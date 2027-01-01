import { viewport } from './config.js';

export function fitViewport(width, height) {
  const scale = Math.min(width / viewport.width, height / viewport.height);
  return { width: viewport.width * scale, height: viewport.height * scale };
}

export function observeLifecycle({ area, onChange, win = window, doc = document,
  Observer = ResizeObserver }) {
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  let pageHidden = false;

  function sync(event) {
    const portrait = win.innerHeight > win.innerWidth;
    onChange({
      portrait,
      rotated: event?.type === 'orientationchange',
      active: !portrait && !doc.hidden && !pageHidden && doc.hasFocus(),
      fullscreen: doc.fullscreenElement,
      size: fitViewport(area.clientWidth, area.clientHeight),
    });
  }

  function pageVisibility(event) {
    pageHidden = event.type === 'pagehide';
    sync();
  }

  for (const event of ['resize', 'orientationchange', 'blur', 'focus']) {
    win.addEventListener(event, sync, options);
  }
  for (const event of ['pagehide', 'pageshow']) {
    win.addEventListener(event, pageVisibility, options);
  }
  for (const event of ['fullscreenchange', 'visibilitychange']) {
    doc.addEventListener(event, sync, options);
  }

  const observer = new Observer(sync);
  observer.observe(area);
  sync();

  return {
    sync,
    destroy() {
      listeners.abort();
      observer.disconnect();
    },
  };
}

export async function toggleFullscreen(element, doc = document, screenInfo = screen) {
  try {
    if (doc.fullscreenElement === element) {
      await doc.exitFullscreen();
      return '';
    }
    await element.requestFullscreen();
  } catch {
    return 'Pełny ekran jest niedostępny. Możesz grać w oknie przeglądarki.';
  }

  try {
    await screenInfo.orientation.lock('landscape');
  } catch {
    return 'W razie potrzeby obróć urządzenie ręcznie.';
  }
  return '';
}
