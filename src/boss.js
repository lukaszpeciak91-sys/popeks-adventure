import Phaser from 'phaser';
import { createEnemy } from './enemies.js';
import { arena, roadY } from './level01.js';

const { Rectangle } = Phaser.Geom;
const intersects = Phaser.Geom.Intersects.RectangleToRectangle;
const maxHealth = 5;

export function createBoss(scene, events) {
  const boss = createEnemy(scene, 'zlomiara');
  const gate = scene.add.graphics().setDepth(2);
  const health = scene.add.graphics().setDepth(6);
  const effects = scene.add.graphics().setDepth(5);
  const label = scene.add.text(arena.left + 240, 26, 'ZŁOMIARA', {
    fontFamily: 'monospace', fontSize: '13px', color: '#fff3d4', backgroundColor: '#293a48',
    padding: { x: 5, y: 2 },
  }).setOrigin(0.5).setDepth(6);
  const speech = scene.add.text(arena.left + 240, 68, '', {
    fontFamily: 'monospace', fontSize: '13px', color: '#fff3d4', align: 'center',
    backgroundColor: '#293a48', padding: { x: 8, y: 4 },
    wordWrap: { width: 290 },
  }).setOrigin(0.5).setDepth(6);
  const hazards = [];
  const hazardArea = new Rectangle();
  let active, hp, phase, timer, facing, protection, nextAttack, volley, shotClock;

  function begin(next, duration) {
    phase = next;
    timer = duration;
  }

  function say(line) {
    speech.setText(line).setVisible(Boolean(line));
  }

  function drawHealth() {
    health.clear();
    if (!active) return;
    health.fillStyle(0x293a48).fillRect(arena.left + 173, 38, 134, 11);
    for (let i = 0; i < maxHealth; i++) {
      health.fillStyle(i < hp ? 0xf3a360 : 0x5d6370).fillRect(arena.left + 176 + i * 26, 41, 24, 5);
    }
  }

  function drawGates() {
    gate.clear();
    if (!active) return;
    gate.fillStyle(0xeba45a, 0.8);
    for (const x of [arena.left, arena.right - 5]) {
      gate.fillRect(x, roadY - 92, 5, 92);
      for (let y = roadY - 86; y < roadY; y += 14) gate.fillRect(x - 2, y, 9, 3);
    }
  }

  function addHazard(kind, x, y, vx) {
    hazards.push({ kind, x, y, vx, time: kind === 'wave' ? 2.6 : 3.2 });
  }

  function updateHazards(seconds, damageArea) {
    effects.clear();
    let hitFrom;
    for (let i = hazards.length - 1; i >= 0; i--) {
      const hazard = hazards[i];
      hazard.x += hazard.vx * seconds;
      hazard.time -= seconds;
      if (hazard.time <= 0 || hazard.x < arena.left || hazard.x > arena.right) {
        hazards.splice(i, 1);
        continue;
      }
      const wave = hazard.kind === 'wave';
      const w = wave ? 28 : 18;
      const h = wave ? 10 : 14;
      hazardArea.setTo(hazard.x - w / 2, hazard.y - h / 2, w, h);
      if (intersects(damageArea, hazardArea)) {
        hitFrom = hazard.x - Math.sign(hazard.vx) * 10;
        hazards.splice(i, 1);
        continue;
      }
      effects.fillStyle(wave ? 0xf5c775 : 0xf36c41);
      if (wave) {
        effects.fillTriangle(hazard.x - 15, roadY, hazard.x, roadY - 13, hazard.x + 15, roadY);
      } else {
        effects.fillEllipse(hazard.x, hazard.y, 22, 16);
        effects.fillStyle(0xffda73).fillCircle(hazard.x + Math.sign(hazard.vx) * 3, hazard.y, 5);
      }
    }
    return hitFrom;
  }

  return {
    area: boss.area,
    get active() { return active; },
    get won() { return hp === 0; },
    get targetable() { return active && phase !== 'intro'; },
    reset() {
      active = false;
      hp = maxHealth;
      protection = 0;
      facing = -1;
      nextAttack = 'jump';
      hazards.length = 0;
      effects.clear();
      begin('waiting', 0);
      drawHealth();
      drawGates();
      say('');
      label.setVisible(false);
      boss.show(arena.bossX, roadY, facing, 'idle');
    },
    update(seconds, body, damageArea) {
      if (!active) {
        if (hp === 0 || body.center.x < arena.trigger) return;
        active = true;
        begin('intro', 2.1);
        say('Fszy fszy, tu się odbywa jakaś PALARNIA!!');
        label.setVisible(true);
        drawHealth();
        drawGates();
      }

      protection = Math.max(0, protection - seconds);
      timer -= seconds;
      if (timer <= 0) {
        switch (phase) {
          case 'intro':
          case 'recovery':
            facing = body.center.x < arena.bossX ? -1 : 1;
            begin(nextAttack === 'jump' ? 'jump-warning' : 'fire-warning', 0.95);
            say(nextAttack === 'jump' ? 'Uwaga, skok!' : 'Płonący sex! PŁOOŃŃŃ!');
            break;
          case 'jump-warning':
            say('');
            begin('jump', 0.86);
            break;
          case 'jump':
            addHazard('wave', arena.bossX - 18, roadY - 5, -152);
            addHazard('wave', arena.bossX + 18, roadY - 5, 152);
            nextAttack = 'fire';
            begin('recovery', 1.65);
            break;
          case 'fire-warning':
            say('');
            volley = 0;
            shotClock = 0;
            begin('fire', 1.4);
            break;
          case 'fire':
            nextAttack = 'jump';
            begin('recovery', 1.8);
            break;
        }
      }

      if (phase === 'fire' && volley < 3) {
        shotClock -= seconds;
        if (shotClock <= 0) {
          addHazard('fire', arena.bossX + facing * 25, roadY - (volley === 1 ? 51 : 13), facing * 142);
          volley++;
          shotClock += 0.6;
        }
      }

      const warning = phase.endsWith('-warning');
      const attacking = phase === 'fire' || phase === 'jump';
      const progress = Phaser.Math.Clamp(1 - timer / 0.86, 0, 1);
      const bottom = phase === 'jump' ? roadY - 70 * 4 * progress * (1 - progress) : roadY;
      const pose = protection > 0.44 ? 'hurt' : warning ? 'attack-a' : attacking ? 'attack-b' : 'idle';
      const alpha = protection > 0 && Math.floor(protection * 14) % 2 === 0 ? 0.55 : 1;
      boss.show(arena.bossX, bottom, facing, pose, alpha);
      return updateHazards(seconds, damageArea);
    },
    hit() {
      if (protection > 0 || !this.targetable) return;
      hp--;
      events.sound('hit');
      if (hp > 0) {
        protection = 0.65;
      } else {
        active = false;
        hazards.length = 0;
        effects.clear();
        say('');
        label.setVisible(false);
        boss.show(arena.bossX, roadY, facing, 'defeat');
      }
      drawHealth();
      drawGates();
    },
  };
}
