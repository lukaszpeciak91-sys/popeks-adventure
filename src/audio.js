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

  function applyVolumes() {
    if (!context) return;
    sfxGain.gain.value = active ? volumes.sfx : 0;
    musicGain.gain.value = active ? volumes.music : 0;
  }

  function syncMusic() {
    if (!musicElement) return;
    if (active && volumes.music > 0) {
      void musicElement.play().catch(() => {});
    } else {
      musicElement.pause();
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
      if (!active && tone) {
        tone.stop();
        tone = undefined;
      }
      applyVolumes();
      syncMusic();
    },
    setTrack(id) {
      if (track === id) return;
      track = id;
      if (musicElement) {
        musicElement.src = assetUrl(track);
        syncMusic();
      }
    },
    click() {
      if (!active) return;
      try {
        if (!context) {
          const AudioContext = window.AudioContext ?? window.webkitAudioContext;
          if (!AudioContext) return;
          context = new AudioContext();
          sfxGain = context.createGain();
          musicGain = context.createGain();
          sfxGain.connect(context.destination);
          musicGain.connect(context.destination);
          const element = new Audio();
          element.loop = true;
          context.createMediaElementSource(element).connect(musicGain);
          musicElement = element;
          musicElement.src = assetUrl(track);
          applyVolumes();
        }
        // Request both from the trusted gesture, including after an OS interruption.
        const resumed = context.resume();
        syncMusic();
        void resumed.catch(() => {});
        this.play('click');
      } catch {
        // Audio availability does not affect navigation.
      }
    },
    play(name) {
      if (!active || !context || (context.state !== 'running' && name !== 'click') || volumes.sfx === 0) return;
      const [start, end, duration, type] = effects[name];
      tone?.stop();
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      const now = context.currentTime;
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(start, now);
      oscillator.frequency.exponentialRampToValueAtTime(end, now + duration);
      envelope.gain.setValueAtTime(0.16, now);
      envelope.gain.exponentialRampToValueAtTime(0.001, now + duration);
      oscillator.connect(envelope).connect(sfxGain);
      oscillator.onended = () => {
        oscillator.disconnect();
        envelope.disconnect();
        if (tone === oscillator) tone = undefined;
      };
      tone = oscillator;
      oscillator.start(now);
      oscillator.stop(now + duration);
    },
    destroy() {
      this.setActive(false);
      if (musicElement) {
        musicElement.removeAttribute('src');
        musicElement.load();
      }
      if (context) void context.close().catch(() => {});
    },
  };
}
