import Phaser from 'phaser';
import { assets, assetUrl, readAlpha, visibleBounds, warnFallback } from './assets.js';
import { createBoss } from './boss.js';
import { checkpointId, combat } from './config.js';
import { createPatrols, loadEnemies } from './enemies.js';
import { arena, midpointX, roadY, spawns } from './level01.js';

const weapon = (x, y = roadY - 13) => (
  { id: 'projectile-dumbbell', x, y, color: 0xd7e3ef, weapon: true }
);
const steak = (x, y = roadY - 13) => (
  { id: 'item-steak', x, y, color: 0xe47a5f, energy: combat.steakEnergy }
);
const harnas = (x, y = roadY - 13) => (
  { id: 'item-harnas', x, y, color: 0xf3c449, energy: combat.harnasEnergy }
);
const arenaWeapon = { ...weapon(arena.left + 137), renewable: true };
const pickupLayout = [
  weapon(282), harnas(748, 169), steak(1130), weapon(1455), harnas(2050),
  steak(2606, 123), weapon(2950), steak(3225), harnas(4032, 171),
  weapon(4510), steak(4765, 130), harnas(5100), weapon(5670), steak(6020),
  harnas(6180, 166), weapon(6610), steak(6950), harnas(7720, 174),
  weapon(midpointX + 65), steak(8360), harnas(8885, 123), weapon(9050), steak(9210),
  weapon(10005), harnas(10380, 165), steak(10810), weapon(11115),
  harnas(11575), steak(12280, 131), weapon(12455), harnas(13060),
  steak(13425, 166), weapon(13970), steak(14130), harnas(14465, 173),
  weapon(15025), steak(15540), steak(arena.left + 66), arenaWeapon,
  harnas(arena.right - 55),
  { id: 'item-mr-max', x: 16358, y: roadY - 15, color: 0xe4cf7a, reward: true },
];
const projectileSize = { width: 18, height: 10 };
const { Rectangle } = Phaser.Geom;
const intersects = Phaser.Geom.Intersects.RectangleToRectangle;

function drawItem(scene, id, x, y, width, height, color) {
  const shape = scene.add.graphics({ x, y }).setDepth(4);
  shape.fillStyle(color);
  if (id === 'projectile-dumbbell') {
    shape.fillRect(-width / 2, -2, width, 4);
    for (const edge of [-width / 2, width / 2 - 4]) {
      shape.fillRect(edge, -height / 2, 4, height);
    }
  } else if (id === 'item-steak') {
    shape.fillEllipse(0, 0, width, height * 0.75);
    shape.fillStyle(0xffdfbe).fillCircle(2, 0, 3);
  } else if (id === 'item-mr-max') {
    shape.fillRoundedRect(-width / 2, -height / 3, width, height * 2 / 3, 3);
    shape.fillStyle(0x754350).fillRect(-width / 2 + 3, -height / 3 + 3, width - 6, height * 2 / 3 - 6);
    shape.fillStyle(0xffefd0).fillRect(-5, -2, 10, 4);
  } else {
    shape.fillRoundedRect(-width / 3, -height / 2, width * 2 / 3, height, 2);
    shape.fillStyle(0x9d522c).fillRect(-width / 3, -2, width * 2 / 3, 5);
  }
  const image = scene.add.image(x, y, '__MISSING').setDepth(4).setVisible(false);
  function useTexture() {
    if (image.texture.key === id || !scene.textures.exists(id)) return;
    const texture = scene.textures.get(id);
    if (!texture.has('art')) return;
    image.setTexture(id, 'art');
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
  const patrols = createPatrols(scene);
  const boss = createBoss(scene, events);
  const reward = pickups.find(item => item.reward);
  const reserve = pickups.find(item => item.renewable);
  const rewardLabel = scene.add.text(reward.x, roadY - 47, 'Mr Max', {
    fontFamily: 'monospace', fontSize: '13px', backgroundColor: '#293a48',
    padding: { x: 5, y: 3 },
  }).setOrigin(0.5).setDepth(4);
  const marker = scene.add.text(midpointX, roadY - 54, 'ZAPIS', { fontFamily: 'monospace', fontSize: '12px' })
    .setOrigin(0.5).setDepth(4).setBackgroundColor('#293a48').setPadding(3, 2);
  const checkpointArea = new Rectangle(midpointX - 72, roadY - 40, 174, 42);
  const playerArea = new Rectangle();
  const damageArea = new Rectangle();
  const bounds = scene.physics.world.bounds;
  const projectiles = [];
  let checkpoint;
  let energy;
  let armed;
  let protection;
  let cooldown;
  let displayedEnergy;
  let displayedWeapon;

  const itemIds = new Set(pickups.map(item => item.id));
  scene.load.once('complete', () => {
    for (const id of itemIds) {
      const texture = scene.textures.get(id);
      const source = texture.getSourceImage();
      if (scene.textures.exists(id) && source.width === 64 && source.height === 64) {
        const bounds = assets[id].art?.bounds ?? visibleBounds(readAlpha(source), 64, 0, 0, 64, 64);
        if (bounds) {
          texture.add('art', 0, ...bounds);
          continue;
        }
      }
      warnFallback(id);
    }
    for (const item of pickups) item.art.useTexture();
    for (const projectile of projectiles) projectile.art.useTexture();
  });
  for (const id of itemIds) {
    scene.load.image(id, assetUrl(id));
  }

  loadEnemies(scene);
  const arenaBounds = new Rectangle(arena.left, 0, arena.right - arena.left, bounds.height);

  function publish() {
    const percent = Math.ceil(energy / combat.energyMax * 100);
    if (percent === displayedEnergy && armed === displayedWeapon) return;
    displayedEnergy = percent;
    displayedWeapon = armed;
    events.status(percent, armed);
  }

  return {
    get arenaActive() { return boss.active; },
    reset(id, body) {
      body.setBoundsRectangle(null);
      checkpoint = id;
      marker.setColor(id === checkpointId ? '#b9f4ad' : '#fff3d4');
      energy = combat.energyMax;
      armed = false;
      protection = cooldown = 0;
      for (const enemy of patrols) enemy.reset();
      boss.reset();
      rewardLabel.setVisible(false);
      for (const projectile of projectiles) projectile.art.destroy();
      projectiles.length = 0;
      for (const item of pickups) {
        item.available = !item.reward;
        item.art.setVisible(item.available);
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
        if (item.reward) {
          rewardLabel.setVisible(false);
          events.sound('pickup');
          return 'finish';
        }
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

      for (const enemy of patrols) enemy.update(seconds, body.center.x);
      let hitFrom = boss.update(seconds, body, damageArea);
      body.setBoundsRectangle(boss.active ? arenaBounds : null);

      for (let index = projectiles.length - 1; index >= 0; index--) {
        const shot = projectiles[index];
        const elapsed = Math.min(seconds, shot.time);
        const nextX = shot.x + shot.vx * elapsed;
        const nextY = shot.y + (shot.vy + combat.projectileGravity * elapsed / 2) * elapsed;
        let terrainImpact = Infinity;
        for (const block of terrain.getChildren()) {
          terrainImpact = Math.min(terrainImpact, impactTime(shot, nextX, nextY, block.body));
        }
        let firstImpact = terrainImpact;
        let target;
        for (const enemy of patrols) {
          if (!enemy.alive) continue;
          const time = impactTime(shot, nextX, nextY, enemy.area);
          if (time < firstImpact) {
            firstImpact = time;
            target = enemy;
          }
        }
        if (boss.targetable) {
          const time = impactTime(shot, nextX, nextY, boss.area);
          if (time < firstImpact) {
            firstImpact = time;
            target = boss;
          }
        }
        if (target) {
          target.hit();
          if (target !== boss) events.sound('hit');
        }

        shot.time -= elapsed;
        if (firstImpact <= 1 || shot.time <= 0 ||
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

      if (boss.won && !reward.available) {
        reward.available = true;
        reward.art.setVisible(true);
        rewardLabel.setVisible(true);
        body.setBoundsRectangle(null);
        hitFrom = undefined;
      }
      for (const enemy of patrols) {
        if (enemy.alive && intersects(damageArea, enemy.area)) hitFrom ??= enemy.area.centerX;
      }
      if (boss.targetable && intersects(damageArea, boss.area)) hitFrom ??= boss.area.centerX;

      if (hitFrom !== undefined && protection === 0) {
        if (!armed) return 'defeat';
        armed = false;
        protection = combat.protectionTime;
        if (boss.active) {
          reserve.available = true;
          reserve.art.setVisible(true);
        }
        const away = body.center.x <= hitFrom ? -1 : 1;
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
    },
  };
}
