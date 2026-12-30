import { checkpointId, levelEntry } from './config.js';

const keys = {
  save: 'popeks-adventure:save:v1',
  settings: 'popeks-adventure:settings:v1',
};

const defaults = { sfx: 0.5, music: 0.5 };
const validVolume = value => Number.isFinite(value) && value >= 0 && value <= 1;

export function createStorage(getStorage = () => window.localStorage) {
  function read(key, validate) {
    let raw;
    try {
      raw = getStorage().getItem(key);
    } catch {
      return { status: 'unavailable' };
    }
    if (raw === null) return { status: 'empty' };
    try {
      const value = JSON.parse(raw);
      if (validate(value)) return { status: 'valid', value };
    } catch {
      // Invalid JSON and incompatible data are both unusable.
    }
    return { status: 'invalid' };
  }

  function write(key, value) {
    try {
      getStorage().setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  return {
    readSave: () => read(keys.save, value =>
      value?.version === levelEntry.version &&
      value.levelId === levelEntry.levelId &&
      [levelEntry.checkpointId, checkpointId].includes(value.checkpointId)),
    saveCheckpoint: () => write(keys.save, { ...levelEntry, checkpointId }),
    saveEntry: () => write(keys.save, levelEntry),
    readSettings() {
      const result = read(keys.settings, value =>
        value?.version === 1 && validVolume(value.sfx) && validVolume(value.music));
      const { sfx, music } = result.value ?? defaults;
      return { status: result.status, volumes: { sfx, music } };
    },
    saveSettings: ({ sfx, music }) => write(keys.settings, { version: 1, sfx, music }),
  };
}
