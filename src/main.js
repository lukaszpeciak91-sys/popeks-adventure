import './style.css';
import { createAudio } from './audio.js';
import { observeLifecycle, toggleFullscreen } from './lifecycle.js';
import { createStorage } from './storage.js';
import { createControls } from './controls.js';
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
const listeners = new AbortController();
const options = { signal: listeners.signal };
const play = byId('play');
const paused = byId('play-paused');
const resume = byId('resume');
const controls = createControls(play, options);
const world = createWorld(byId('world'), controls);
let playing = false;
let active = false;
let interrupted = false;

function syncPlay() {
  const running = playing && active && !interrupted;
  controls.setEnabled(running);
  byId('play-controls').hidden = !running;
  paused.hidden = !interrupted;
  resume.disabled = !active;
  world.setActive(running);
  audio.setActive(active && !interrupted);
}

const lifecycle = observeLifecycle({
  area,
  onChange({ portrait, active: available, rotated, fullscreen: element, size }) {
    active = available;
    if (playing && (!active || rotated)) interrupted = true;
    stage.hidden = portrait;
    rotate.hidden = !portrait;
    if (!portrait) {
      stage.style.width = `${size.width}px`;
      stage.style.height = `${size.height}px`;
      world.resize();
    }
    const expanded = element === app;
    fullscreen.textContent = expanded ? 'Exit Fullscreen' : 'Fullscreen';
    syncPlay();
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
  playing = name === 'play';
  interrupted = playing && !active;
  world.setPlaying(playing);
  syncPlay();
  audio.setTrack(name === 'play' ? 'music-test' : 'music-menu');
  if (name === 'menu') refreshSave();
  const focus = playing ? play : byId(name).querySelector('button, input');
  focus?.focus({ preventScroll: true });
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

resume.addEventListener('click', () => {
  if (!playing || !active) return;
  interrupted = false;
  syncPlay();
  audio.click();
  play.focus({ preventScroll: true });
}, options);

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
  if (event.target.closest('button:not([data-control], #resume)')) audio.click();
}, { ...options, capture: true });
window.addEventListener('storage', () => {
  if (!byId('menu').hidden) refreshSave();
}, options);

show('menu');

function destroy() {
  lifecycle.destroy();
  controls.setEnabled(false);
  listeners.abort();
  audio.destroy();
  world.destroy();
}

window.addEventListener('pagehide', event => {
  if (!event.persisted) destroy();
}, options);

if (import.meta.hot) import.meta.hot.dispose(destroy);
