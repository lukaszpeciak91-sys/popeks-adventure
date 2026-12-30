import test from 'node:test';
import assert from 'node:assert/strict';
import { levelEntry } from '../src/config.js';
import { fitViewport, observeLifecycle, toggleFullscreen } from '../src/lifecycle.js';
import { createStorage } from '../src/storage.js';

function memoryStorage() {
  const values = new Map();
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    values,
  };
}

test('save and independent volume settings survive a fresh storage wrapper', () => {
  const local = memoryStorage();
  const storage = createStorage(() => local);
  assert.equal(storage.readSave().status, 'empty');
  assert.equal(storage.saveEntry(), true);
  assert.equal(storage.saveSettings({ sfx: 0.15, music: 0.8 }), true);
  const reopened = createStorage(() => local);
  assert.deepEqual(reopened.readSave(), { status: 'valid', value: levelEntry });
  assert.deepEqual(reopened.readSettings().volumes, { sfx: 0.15, music: 0.8 });
});

test('rejects malformed, incompatible and unknown checkpoint saves without removing them', () => {
  const local = memoryStorage();
  const storage = createStorage(() => local);
  storage.saveEntry();
  const [key] = local.values.keys();
  for (const raw of ['{', 'null', JSON.stringify({ ...levelEntry, version: 2 }),
    JSON.stringify({ ...levelEntry, checkpointId: 'unknown' })]) {
    local.setItem(key, raw);
    assert.equal(storage.readSave().status, 'invalid');
    assert.equal(local.getItem(key), raw);
  }
});

test('blocked storage and failed writes are safe and preserve the previous save', () => {
  const blocked = createStorage(() => { throw new Error('Access denied'); });
  assert.equal(blocked.readSave().status, 'unavailable');
  assert.deepEqual(blocked.readSettings().volumes, { sfx: 0.5, music: 0.5 });
  assert.equal(blocked.saveEntry(), false);
  assert.equal(blocked.saveSettings({ sfx: 0, music: 1 }), false);

  const local = memoryStorage();
  const storage = createStorage(() => local);
  storage.saveEntry();
  local.setItem = () => { throw new Error('Quota exceeded'); };
  assert.equal(storage.saveEntry(), false);
  assert.deepEqual(storage.readSave().value, levelEntry);
});

test('viewport fits the available safe area without stretching', () => {
  assert.deepEqual(fitViewport(1000, 270), { width: 480, height: 270 });
  assert.deepEqual(fitViewport(240, 400), { width: 240, height: 135 });
});

test('lifecycle combines interruption conditions and removes observers and listeners', () => {
  const win = Object.assign(new EventTarget(), { innerWidth: 800, innerHeight: 450 });
  let focused = true;
  const doc = Object.assign(new EventTarget(), { hidden: false, hasFocus: () => focused });
  const snapshots = [];
  let disconnected = false;
  class Observer {
    observe() {}
    disconnect() { disconnected = true; }
  }
  const fire = (target, type) => target.dispatchEvent(new Event(type));
  const latest = () => snapshots.at(-1);
  const area = { clientWidth: 800, clientHeight: 450 };
  const lifecycle = observeLifecycle({ area, win, doc, Observer,
    onChange: state => snapshots.push(state) });
  assert.equal(latest().active, true);
  focused = false;
  fire(win, 'blur');
  assert.equal(latest().active, false);
  focused = true;
  fire(win, 'focus');
  assert.equal(latest().active, true);
  fire(win, 'pagehide');
  win.innerHeight = 900;
  fire(win, 'orientationchange');
  assert.equal(latest().portrait, true);
  win.innerHeight = 400;
  area.clientHeight = 400;
  fire(doc, 'fullscreenchange');
  assert.equal(latest().active, false);
  assert.equal(latest().size.height, 400);
  doc.hidden = true;
  fire(win, 'pageshow');
  assert.equal(latest().active, false);
  doc.hidden = false;
  fire(doc, 'visibilitychange');
  assert.equal(latest().active, true);
  lifecycle.destroy();
  const count = snapshots.length;
  fire(win, 'resize');
  fire(doc, 'fullscreenchange');
  assert.equal(snapshots.length, count);
  assert.equal(disconnected, true);
});

test('fullscreen handles unsupported API, rejected orientation lock and exiting', async () => {
  const doc = {};
  assert.match(await toggleFullscreen({}, doc, {}), /unavailable/);
  const element = { requestFullscreen: async () => { doc.fullscreenElement = element; } };
  const failingScreen = { orientation: { lock: async () => { throw new Error('Denied'); } } };
  assert.match(await toggleFullscreen(element, doc, failingScreen), /manually/);
  doc.exitFullscreen = async () => { doc.fullscreenElement = null; };
  assert.equal(await toggleFullscreen(element, doc, {}), '');
  const screen = { orientation: { lock: async value => assert.equal(value, 'landscape') } };
  assert.equal(await toggleFullscreen(element, doc, screen), '');
});

test('midpoint saves survive reopening and New Game replaces them with the legacy entry', () => {
  const local = memoryStorage();
  const storage = createStorage(() => local);
  assert.equal(storage.saveCheckpoint(), true);
  assert.deepEqual(createStorage(() => local).readSave(), {
    status: 'valid',
    value: { ...levelEntry, checkpointId: 'midpoint' },
  });
  assert.equal(storage.saveEntry(), true);
  assert.deepEqual(storage.readSave().value, levelEntry);
});
