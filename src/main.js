import './style.css';
import { createAudio } from './audio.js';
import { observeLifecycle, toggleFullscreen } from './lifecycle.js';
import { createStorage } from './storage.js';
import { createWorld } from './world.js';

const byId = id => document.getElementById(id);
const app = byId('app');
const area = byId('safe-area');
const stage = byId('stage');
const rotate = byId('rotate');
const continueButton = byId('continue');
const fullscreen = byId('fullscreen');
const menuStatus = byId('menu-status');
const panels = ['menu', 'options', 'play'].map(byId);
const storage = createStorage();
const settings = storage.readSettings();
const audio = createAudio(settings.volumes);
const world = createWorld(byId('world'));
const listeners = new AbortController();
const options = { signal: listeners.signal };

const lifecycle = observeLifecycle({
  area,
  onChange({ portrait, active, fullscreen: element, size }) {
    stage.hidden = portrait;
    rotate.hidden = !portrait;
    if (!portrait) {
      stage.style.width = `${size.width}px`;
      stage.style.height = `${size.height}px`;
      world.resize();
    }
    const expanded = element === app;
    fullscreen.textContent = expanded ? 'Exit Fullscreen' : 'Fullscreen';
    world.setActive(active);
    audio.setActive(active);
  },
});

function refreshSave() {
  const save = storage.readSave();
  continueButton.disabled = save.status !== 'valid';
  menuStatus.textContent = {
    unavailable: 'Save storage is unavailable.',
    invalid: 'Saved progress cannot be restored.',
  }[save.status] ?? '';
  return save;
}

function show(name) {
  panels.forEach(panel => { panel.hidden = panel.id !== name; });
  world.setPlaying(name === 'play');
  audio.setTrack(name === 'play' ? 'music-test' : 'music-menu');
  if (name === 'menu') refreshSave();
  byId(name).querySelector('button, input')?.focus({ preventScroll: true });
}

byId('new-game').addEventListener('click', () => {
  const { status } = refreshSave();
  if (status === 'valid' && !window.confirm('Replace your saved progress with a new game?')) return;
  if (status === 'invalid' && !window.confirm('Replace the unreadable save with a new game?')) return;
  const saved = status !== 'unavailable' && storage.saveEntry();
  byId('save-status').textContent = saved ? '' : 'Progress could not be saved.';
  show('play');
}, options);

continueButton.addEventListener('click', () => {
  if (refreshSave().status !== 'valid') return;
  byId('save-status').textContent = '';
  show('play');
}, options);

byId('options-button').addEventListener('click', () => show('options'), options);
for (const button of app.querySelectorAll('[data-menu]')) {
  button.addEventListener('click', () => show('menu'), options);
}

fullscreen.addEventListener('click', async () => {
  fullscreen.disabled = true;
  try {
    const message = await toggleFullscreen(app);
    byId('fullscreen-status').textContent = message;
  } finally {
    fullscreen.disabled = false;
  }
}, options);

const settingsStatus = byId('settings-status');
if (settings.status === 'unavailable') settingsStatus.textContent = 'Settings storage is unavailable.';
for (const channel of ['sfx', 'music']) {
  const slider = byId(channel);
  slider.value = settings.volumes[channel];
  slider.addEventListener('input', () => {
    settings.volumes[channel] = slider.valueAsNumber;
    audio.setVolumes(settings.volumes);
    settingsStatus.textContent = storage.saveSettings(settings.volumes) ? '' : 'Settings could not be saved.';
  }, options);
  slider.addEventListener('change', () => audio.click(), options);
}

app.addEventListener('click', event => {
  if (event.target.closest('button')) audio.click();
}, { ...options, capture: true });
window.addEventListener('storage', () => {
  if (!byId('menu').hidden) refreshSave();
}, options);

show('menu');

function destroy() {
  lifecycle.destroy();
  listeners.abort();
  audio.destroy();
  world.destroy();
}

window.addEventListener('pagehide', event => {
  if (!event.persisted) destroy();
}, options);

if (import.meta.hot) import.meta.hot.dispose(destroy);
