import './style.css';
import { levelEntry } from './config.js';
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
const terminalPanel = byId('play-terminal');
const restart = byId('restart');
const saveStatus = byId('save-status');
const energy = byId('energy');
const weapon = byId('weapon');
let playing = false;
let active = false;
let interrupted = false;
let terminal = false;
let checkpoint = levelEntry.checkpointId;

const world = createWorld(byId('world'), controls, {
  status(percent, armed) {
    energy.value = percent;
    weapon.textContent = armed ? 'Armed' : 'Unarmed';
  },
  checkpoint(id) {
    checkpoint = id;
    saveStatus.textContent = storage.saveCheckpoint() ? '' : 'Progress could not be saved.';
  },
  sound: name => audio.play(name),
  terminal(result) {
    audio.play(result);
    terminal = true;
    byId('terminal-title').textContent = result === 'finish' ? 'Level Complete' : 'Defeated';
    syncPlay();
    restart.focus({ preventScroll: true });
  },
});

function syncPlay() {
  const running = playing && active && !interrupted && !terminal;
  controls.setEnabled(running);
  byId('play-controls').hidden = !running;
  paused.hidden = !playing || !interrupted || terminal;
  terminalPanel.hidden = !playing || !terminal;
  resume.disabled = !active;
  world.setActive(running);
  audio.setActive(active && !interrupted);
}

const lifecycle = observeLifecycle({
  area,
  onChange({ portrait, active: available, rotated, fullscreen: element, size }) {
    active = available;
    if (playing && !terminal && (!active || rotated)) interrupted = true;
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
  terminal = false;
  if (playing) world.reset(checkpoint);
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
  checkpoint = levelEntry.checkpointId;
  saveStatus.textContent = saved ? '' : 'Progress could not be saved.';
  show('play');
}, options);

continueButton.addEventListener('click', () => {
  const save = refreshSave();
  if (save.status !== 'valid') return;
  checkpoint = save.value.checkpointId;
  saveStatus.textContent = '';
  show('play');
}, options);

byId('options-button').addEventListener('click', () => show('options'), options);
for (const button of app.querySelectorAll('[data-menu]')) {
  button.addEventListener('click', () => show('menu'), options);
}

restart.addEventListener('click', () => {
  if (!playing || !terminal || !active) return;
  terminal = false;
  interrupted = false;
  world.reset(checkpoint);
  syncPlay();
  play.focus({ preventScroll: true });
}, options);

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
