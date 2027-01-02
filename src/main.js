import './style.css';
import { levelEntry } from './config.js';
import { assetUrl } from './assets.js';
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
const newGame = byId('new-game');
const confirmation = byId('new-game-confirmation');
const confirmationMessage = byId('confirmation-message');
const worldStatus = byId('world-status');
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
const weaponIcon = byId('weapon-icon');
weaponIcon.src = assetUrl('projectile-dumbbell');
const bossHud = byId('boss-hud');
const bossHealth = byId('boss-health');
let bossPresent = false;
let playing = false;
let active = false;
let interrupted = false;
let run = 'empty';
let worldReady = false;
let checkpoint = levelEntry.checkpointId;

const world = createWorld(byId('world'), controls, {
  ready() {
    worldReady = true;
    worldStatus.textContent = '';
    refreshSave();
  },
  failed() {
    worldStatus.textContent = 'Nie udało się uruchomić gry. Odśwież stronę, aby spróbować ponownie.';
  },
  status(percent, armed) {
    energy.value = percent;
    energy.parentElement.style.setProperty('--fill', `${percent}%`);
    energy.parentElement.dataset.energy = percent > 50 ? 'high' : percent > 20 ? 'medium' : 'low';
    weaponIcon.classList.toggle('armed', armed);
    const weaponText = armed ? 'Uzbrojony' : 'Bez broni';
    if (weapon.textContent !== weaponText) weapon.textContent = weaponText;
  },
  bossHealth(hp) {
    bossPresent = hp !== null;
    bossHealth.value = hp ?? 0;
    bossHud.style.setProperty('--fill', `${bossHealth.position * 100}%`);
    bossHud.hidden = !bossPresent || byId('play-controls').hidden;
  },
  checkpoint(id) {
    checkpoint = id;
    saveStatus.textContent = storage.saveCheckpoint() ? '' : 'Nie udało się zapisać postępu.';
  },
  sound: name => audio.play(name),
  terminal(result) {
    audio.play(result);
    run = 'terminal';
    byId('terminal-title').textContent = result === 'finish' ? 'Poziom ukończony' : 'Koniec gry';
    syncPlay();
    restart.focus({ preventScroll: true });
  },
});

function syncPlay() {
  const running = playing && active && !interrupted && run === 'live';
  controls.setEnabled(running);
  byId('play-controls').hidden = !running;
  bossHud.hidden = !running || !bossPresent;
  paused.hidden = !playing || !interrupted || run !== 'live';
  terminalPanel.hidden = !playing || run !== 'terminal';
  resume.disabled = !active;
  world.setActive(running);
  audio.setActive(active && (!playing || !interrupted));
}

const lifecycle = observeLifecycle({
  area,
  onChange({ portrait, active: available, rotated, fullscreen: element, size }) {
    active = available;
    if (playing && run === 'live' && (!active || rotated)) interrupted = true;
    if (portrait && confirmation.open) confirmation.close();
    stage.hidden = portrait;
    rotate.hidden = !portrait;
    if (!portrait) {
      stage.style.width = `${size.width}px`;
      stage.style.height = `${size.height}px`;
      world.resize();
    }
    const expanded = element === app;
    fullscreen.setAttribute('aria-pressed', String(expanded));
    fullscreen.title = expanded ? 'Wyłącz pełny ekran' : 'Włącz pełny ekran';
    syncPlay();
  },
});

function refreshSave() {
  const save = storage.readSave();
  newGame.disabled = !worldReady;
  continueButton.disabled = !worldReady || (run !== 'live' && save.status !== 'valid');
  menuStatus.textContent = {
    unavailable: 'Zapisywanie gry jest niedostępne.',
    invalid: 'Nie można odczytać zapisu gry.',
  }[save.status] ?? '';
  return save;
}

function show(name) {
  panels.forEach(panel => { panel.hidden = panel.id !== name; });
  playing = name === 'play';
  if (playing && !active) interrupted = true;
  syncPlay();
  audio.setTrack(name === 'play' ? 'music-test' : 'music-menu');
  if (name === 'menu') refreshSave();
  const focus = playing ? play : byId(name).querySelector('button, input');
  focus?.focus({ preventScroll: true });
}

function resetRun(id) {
  checkpoint = id;
  run = 'live';
  interrupted = !active;
  world.reset(checkpoint);
}

function startNewGame() {
  resetRun(levelEntry.checkpointId);
  const saved = storage.readSave().status !== 'unavailable' && storage.saveEntry();
  saveStatus.textContent = saved ? '' : 'Nie udało się zapisać postępu.';
  show('play');
}

newGame.addEventListener('click', () => {
  if (!worldReady || confirmation.open || stage.hidden) return;
  const { status, value } = refreshSave();
  let warning;
  if (run === 'live') {
    warning = 'Utracisz postęp w bieżącej rozgrywce. Rozpocząć od nowa?';
  } else if (status === 'invalid') {
    warning = 'Zapis jest nieczytelny. Zastąpić go nową grą?';
  } else if (status === 'valid' && value.checkpointId !== levelEntry.checkpointId) {
    warning = 'Utracisz zapisany punkt kontrolny. Rozpocząć od nowa?';
  }
  if (!warning) {
    startNewGame();
    return;
  }
  confirmationMessage.textContent = warning;
  confirmation.showModal();
}, options);

byId('cancel-new-game').addEventListener('click', () => confirmation.close(), options);
byId('confirm-new-game').addEventListener('click', () => {
  if (!confirmation.open || !active) return;
  confirmation.close();
  startNewGame();
}, options);

continueButton.addEventListener('click', () => {
  if (!worldReady) return;
  if (run !== 'live') {
    const save = refreshSave();
    if (save.status !== 'valid') return;
    saveStatus.textContent = '';
    resetRun(save.value.checkpointId);
  }
  show('play');
}, options);

byId('options-button').addEventListener('click', () => show('options'), options);
for (const button of app.querySelectorAll('[data-menu]')) {
  button.addEventListener('click', () => show('menu'), options);
}

restart.addEventListener('click', () => {
  if (!playing || run !== 'terminal' || !active) return;
  resetRun(checkpoint);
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
if (settings.status === 'unavailable') settingsStatus.textContent = 'Zapisywanie ustawień jest niedostępne.';
for (const channel of ['sfx', 'music']) {
  const slider = byId(channel);
  slider.value = settings.volumes[channel];
  slider.addEventListener('input', () => {
    settings.volumes[channel] = slider.valueAsNumber;
    audio.setVolumes(settings.volumes);
    settingsStatus.textContent = storage.saveSettings(settings.volumes) ? '' : 'Nie udało się zapisać ustawień.';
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
  confirmation.close();
  controls.setEnabled(false);
  listeners.abort();
  audio.destroy();
  world.destroy();
}

window.addEventListener('pagehide', event => {
  if (!event.persisted) destroy();
}, options);

if (import.meta.hot) import.meta.hot.dispose(destroy);
