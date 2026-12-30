import { assetUrl } from './assets.js';

const effects = {
  click: [420, 180, 0.075, 'triangle'],
  jump: [160, 560, 0.12, 'triangle'],
  throw: [320, 95, 0.13, 'sawtooth'],
  hit: [105, 50, 0.11, 'square'],
  pickup: [380, 830, 0.17, 'sine'],
  hurt: [240, 66, 0.23, 'triangle'],
  defeat: [150, 42, 0.42, 'triangle'],
  finish: [265, 980, 0.38, 'triangle'],
};

export function createAudio(initialVolumes) {
  let volumes = initialVolumes;
  let active = false;
  let context;
  let sfxGain;
  let musicGain;
  let musicElement;
  let track;
  let tone;

  function ignoreAudioFailure(action) {
    try {
      void action()?.catch(() => {});
    } catch {
      // Audio is optional, including when a browser rejects an operation synchronously.
    }
  }

  function applyVolumes() {
    if (!context) return;
    ignoreAudioFailure(() => {
      sfxGain.gain.value = active ? volumes.sfx : 0;
      musicGain.gain.value = active ? volumes.music : 0;
    });
  }

  function syncMusic() {
    if (!musicElement) return;
    ignoreAudioFailure(() => active && volumes.music > 0
      ? musicElement.play()
      : musicElement.pause());
  }

  function stopTone() {
    const previous = tone;
    tone = undefined;
    if (previous) ignoreAudioFailure(() => previous.stop());
  }

  function initialize() {
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContext) return;

    const candidate = new AudioContext();
    try {
      const nextSfxGain = candidate.createGain();
      const nextMusicGain = candidate.createGain();
      nextSfxGain.connect(candidate.destination);
      nextMusicGain.connect(candidate.destination);
      const element = new Audio();
      element.loop = true;
      candidate.createMediaElementSource(element).connect(nextMusicGain);
      element.src = assetUrl(track);
      sfxGain = nextSfxGain;
      musicGain = nextMusicGain;
      musicElement = element;
      context = candidate;
      applyVolumes();
    } catch {
      // A later gesture can retry with a fresh context.
      ignoreAudioFailure(() => candidate.close());
    }
  }

  return {
    setVolumes(next) {
      volumes = next;
      applyVolumes();
      syncMusic();
    },
    setActive(next) {
      if (active === next) return;
      active = next;
      if (!active) stopTone();
      applyVolumes();
      syncMusic();
    },
    setTrack(id) {
      if (track === id) return;
      track = id;
      if (musicElement) {
        ignoreAudioFailure(() => { musicElement.src = assetUrl(track); });
        syncMusic();
      }
    },
    click() {
      if (!active) return;
      if (!context) ignoreAudioFailure(initialize);
      if (!context) return;
      // Request both from the trusted gesture, including after an OS interruption.
      ignoreAudioFailure(() => context.resume());
      syncMusic();
      this.play('click');
    },
    play(name) {
      let oscillator;
      let envelope;
      function disconnect() {
        if (tone === oscillator) tone = undefined;
        if (oscillator) ignoreAudioFailure(() => oscillator.disconnect());
        if (envelope) ignoreAudioFailure(() => envelope.disconnect());
      }

      try {
        if (!active || !context || (context.state !== 'running' && name !== 'click') || volumes.sfx === 0) return;
        const [start, end, duration, type] = effects[name];
        stopTone();
        oscillator = context.createOscillator();
        envelope = context.createGain();
        const now = context.currentTime;
        oscillator.type = type;
        oscillator.frequency.setValueAtTime(start, now);
        oscillator.frequency.exponentialRampToValueAtTime(end, now + duration);
        envelope.gain.setValueAtTime(0.16, now);
        envelope.gain.exponentialRampToValueAtTime(0.001, now + duration);
        oscillator.connect(envelope).connect(sfxGain);
        oscillator.onended = disconnect;
        oscillator.start(now);
        oscillator.stop(now + duration);
        tone = oscillator;
      } catch {
        if (oscillator) ignoreAudioFailure(() => oscillator.stop());
        disconnect();
      }
    },
    destroy() {
      this.setActive(false);
      if (musicElement) {
        ignoreAudioFailure(() => {
          musicElement.removeAttribute('src');
          musicElement.load();
        });
      }
      if (context) ignoreAudioFailure(() => context.close());
    },
  };
}
