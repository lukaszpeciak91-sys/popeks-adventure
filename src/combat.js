import Phaser from 'phaser';
import { assets, assetUrl } from './assets.js';
import { checkpointId, combat, levelEntry } from './config.js';

const spawns = {
  [levelEntry.checkpointId]: { x: 64, y: 210 },
  [checkpointId]: { x: 766, y: 176 },
};
const patrol = { start: 224, left: 178, right: 264, bottom: 226 };
const pickupLayout = [
  { id: 'projectile-dumbbell', x: 116, y: 213, color: 0xd7e3ef, weapon: true },
  { id: 'item-steak', x: 421, y: 181, color: 0xe47a5f, energy: combat.steakEnergy },
  { id: 'projectile-dumbbell', x: 815, y: 179, color: 0xd7e3ef, weapon: true },
  { id: 'item-harnas', x: 1032, y: 211, color: 0xf3c449, energy: combat.harnasEnergy },
];
const projectileSize = { width: 18, height: 10 };
const { Rectangle } = Phaser.Geom;
const intersects = Phaser.Geom.Intersects.RectangleToRectangle;

function drawItem(scene, id, x, y, width, height, color) {
  const shape = scene.add.graphics({ x, y });
  shape.fillStyle(color);
  if (id === 'projectile-dumbbell') {
    shape.fillRect(-width / 2, -2, width, 4);
    for (const edge of [-width / 2, width / 2 - 4]) {
      shape.fillRect(edge, -height / 2, 4, height);
    }
  } else if (id === 'item-steak') {
    shape.fillEllipse(0, 0, width, height * 0.75);
    shape.fillStyle(0xffdfbe).fillCircle(2, 0, 3);
  } else {
    shape.fillRoundedRect(-width / 3, -height / 2, width * 2 / 3, height, 2);
    shape.fillStyle(0x9d522c).fillRect(-width / 3, -2, width * 2 / 3, 5);
  }
  const image = scene.add.image(x, y, '__MISSING').setVisible(false);
  function useTexture() {
    if (image.texture.key === id || !scene.textures.exists(id)) return;
    const texture = scene.textures.get(id);
    image.setTexture(id, texture.has('art') ? 'art' : undefined);
    image.setScale(Math.min(width / image.width, height / image.height));
    image.setVisible(shape.visible);
    shape.setVisible(false);
  }
  useTexture();
  return {
    useTexture,
    setPosition(nextX, nextY) {
      shape.setPosition(nextX, nextY);
      image.setPosition(nextX, nextY);
    },
    setRotation(angle) {
      shape.setRotation(angle);
      image.setRotation(angle);
    },
    setVisible(value) {
      const loaded = image.texture.key === id;
      shape.setVisible(value && !loaded);
      image.setVisible(value && loaded);
    },
    destroy() {
      shape.destroy();
      image.destroy();
    },
  };
}

// Sweep the unrotated hitbox by treating its center as a point and expanding the obstacle.
function impactTime(shot, nextX, nextY, area) {
  const halfWidth = projectileSize.width / 2;
  const halfHeight = projectileSize.height / 2;
  const dx = nextX - shot.x;
  const dy = nextY - shot.y;
  let enter = 0;
  let exit = 1;

  for (const [start, delta, min, max] of [
    [shot.x, dx, area.left - halfWidth, area.right + halfWidth],
    [shot.y, dy, area.top - halfHeight, area.bottom + halfHeight],
  ]) {
    if (delta === 0) {
      if (start < min || start > max) return Infinity;
      continue;
    }
    const first = (min - start) / delta;
    const second = (max - start) / delta;
    enter = Math.max(enter, Math.min(first, second));
    exit = Math.min(exit, Math.max(first, second));
  }
  return enter <= exit ? enter : Infinity;
}

export function createCombat(scene, events, terrain) {
  const pickups = pickupLayout.map(item => ({
    ...item,
    area: new Rectangle(item.x - 10, item.y - 13, 20, 26),
    art: drawItem(scene, item.id, item.x, item.y, 26, 24, item.color),
  }));
  const mob = scene.add.rectangle(patrol.start, patrol.bottom - 12, 26, 24, 0xbc6caa)
    .setStrokeStyle(2, 0x65375f);
  const marker = scene.add.text(752, 139, 'ZAPIS', { fontFamily: 'monospace', fontSize: '12px' })
    .setBackgroundColor('#293a48').setPadding(3, 2);
  const checkpointArea = new Rectangle(744, 156, 100, 36);
  const finishArea = new Rectangle(1394, 136, 24, 52);
  const playerArea = new Rectangle();
  const damageArea = new Rectangle();
  const mobArea = new Rectangle();
  const bounds = scene.physics.world.bounds;
  const projectiles = [];
  let checkpoint;
  let energy;
  let armed;
  let protection;
  let cooldown;
  let patrolDirection;
  let displayedEnergy;
  let displayedWeapon;

  const itemIds = new Set(pickups.map(item => item.id));
  scene.load.once('complete', () => {
    for (const id of itemIds) {
      if (!scene.textures.exists(id)) continue;
      const texture = scene.textures.get(id);
      const { width, height, bounds } = assets[id].art;
      const source = texture.getSourceImage();
      if (source.width === width && source.height === height) texture.add('art', 0, ...bounds);
    }
    for (const item of pickups) item.art.useTexture();
    for (const projectile of projectiles) projectile.art.useTexture();
  });
  for (const id of itemIds) {
    scene.load.image(id, assetUrl(id));
  }

  function publish() {
    const percent = Math.ceil(energy / combat.energyMax * 100);
    if (percent === displayedEnergy && armed === displayedWeapon) return;
    displayedEnergy = percent;
    displayedWeapon = armed;
    events.status(percent, armed);
  }

  return {
    reset(id) {
      checkpoint = id;
      marker.setColor(id === checkpointId ? '#b9f4ad' : '#fff3d4');
      energy = combat.energyMax;
      armed = false;
      protection = cooldown = 0;
      patrolDirection = 1;
      mob.setX(patrol.start).setVisible(true);
      for (const projectile of projectiles) projectile.art.destroy();
      projectiles.length = 0;
      for (const item of pickups) {
        item.available = true;
        item.art.setVisible(true);
      }
      publish();
      return spawns[id];
    },
    get pose() {
      if (protection > combat.protectionTime - 0.24) return 'hurt';
      if (cooldown > combat.throwCooldown - 0.16) return 'throw';
    },
    get playerAlpha() {
      if (protection === 0) return 1;
      const elapsed = combat.protectionTime - protection;
      return Math.floor(elapsed * 4) % 2 === 0 ? 1 : 0.55;
    },
    update(body, facing, attack, seconds) {
      energy = Math.max(0, energy - combat.energyDrain * seconds);
      protection = Math.max(0, protection - seconds);
      cooldown = Math.max(0, cooldown - seconds);
      playerArea.setTo(body.left, body.top, body.width, body.height);
      damageArea.setTo(body.left + 2, body.top + 4, body.width - 4, body.height - 6);

      for (const item of pickups) {
        if (!item.available || !intersects(playerArea, item.area) || (item.weapon && armed)) continue;
        item.available = false;
        item.art.setVisible(false);
        if (item.weapon) armed = true;
        else energy = Math.min(combat.energyMax, energy + item.energy);
        events.sound('pickup');
      }
      publish();
      if (energy === 0) return 'defeat';

      if (attack && armed && cooldown === 0) {
        const x = body.center.x + facing * body.halfWidth;
        const y = body.center.y - 4;
        const { width, height } = projectileSize;
        const art = drawItem(scene, 'projectile-dumbbell', x, y, width + 4, height + 4, 0xd7e3ef);
        projectiles.push({
          art, x, y,
          vx: facing * combat.projectileSpeed,
          vy: -combat.projectileLiftSpeed,
          spin: facing * combat.projectileSpin,
          angle: 0,
          time: combat.projectileLifetime,
        });
        cooldown = combat.throwCooldown;
        events.sound('throw');
      }

      if (mob.visible) {
        const nextX = mob.x + patrolDirection * combat.patrolSpeed * seconds;
        mob.x = Phaser.Math.Clamp(nextX, patrol.left, patrol.right);
        if (nextX >= patrol.right) patrolDirection = -1;
        if (nextX <= patrol.left) patrolDirection = 1;
        mobArea.setTo(mob.x - 10, mob.y - 9, 20, 21);
      }

      for (let index = projectiles.length - 1; index >= 0; index--) {
        const shot = projectiles[index];
        const elapsed = Math.min(seconds, shot.time);
        const nextX = shot.x + shot.vx * elapsed;
        const nextY = shot.y + (shot.vy + combat.projectileGravity * elapsed / 2) * elapsed;
        let terrainImpact = Infinity;
        for (const block of terrain.getChildren()) {
          terrainImpact = Math.min(terrainImpact, impactTime(shot, nextX, nextY, block.body));
        }
        const mobImpact = mob.visible ? impactTime(shot, nextX, nextY, mobArea) : Infinity;
        if (mobImpact < terrainImpact) {
          mob.setVisible(false);
          events.sound('hit');
        }

        shot.time -= elapsed;
        if (Math.min(terrainImpact, mobImpact) <= 1 || shot.time <= 0 ||
            !bounds.contains(nextX, nextY)) {
          shot.art.destroy();
          projectiles.splice(index, 1);
        } else {
          shot.x = nextX;
          shot.y = nextY;
          shot.vy += combat.projectileGravity * elapsed;
          shot.angle += shot.spin * elapsed;
          shot.art.setPosition(nextX, nextY);
          shot.art.setRotation(shot.angle);
        }
      }

      const touching = mob.visible && intersects(damageArea, mobArea);
      if (touching && protection === 0) {
        if (!armed) return 'defeat';
        armed = false;
        protection = combat.protectionTime;
        const away = body.center.x <= mob.x ? -1 : 1;
        body.setAccelerationX(0);
        body.setVelocity(away * combat.recoilSpeed, Math.min(body.velocity.y, -combat.recoilHopSpeed));
        publish();
        events.sound('hurt');
      }

      if (checkpoint !== checkpointId && body.blocked.down && intersects(playerArea, checkpointArea)) {
        checkpoint = checkpointId;
        marker.setColor('#b9f4ad');
        events.checkpoint(checkpoint);
      }
      if (intersects(playerArea, finishArea)) return 'finish';
    },
  };
}
