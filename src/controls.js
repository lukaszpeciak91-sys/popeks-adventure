const keys = new Map([
  ['ArrowLeft', 'left'], ['ArrowRight', 'right'],
  ['ArrowUp', 'jump'], ['Space', 'jump'], ['KeyX', 'attack'],
]);

export function createControls(play, options) {
  const pointers = new Map();
  const keyboard = new Map();
  const buttons = [...play.querySelectorAll('[data-control]')];
  let enabled = false;
  const pressedActions = new Set();

  function held(action) {
    return [...pointers.values(), ...keyboard.values()].includes(action);
  }

  function draw() {
    for (const button of buttons) {
      button.classList.toggle('held', held(button.dataset.control));
    }
  }

  function press(owners, id, action) {
    if ((action === 'jump' || action === 'attack') && !held(action)) pressedActions.add(action);
    owners.set(id, action);
    draw();
  }

  for (const button of buttons) {
    button.addEventListener('pointerdown', event => {
      if (!enabled || event.button !== 0) return;
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      press(pointers, event.pointerId, button.dataset.control);
    }, options);

    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      button.addEventListener(event, ({ pointerId }) => {
        if (pointers.delete(pointerId)) draw();
      }, options);
    }
  }

  window.addEventListener('keydown', event => {
    const action = keys.get(event.code);
    if (!enabled || !action || event.target.closest?.('button, input')) return;
    event.preventDefault();
    if (!event.repeat) press(keyboard, event.code, action);
  }, options);

  window.addEventListener('keyup', event => {
    if (keyboard.delete(event.code)) draw();
  }, options);

  return {
    held,
    takePress: action => pressedActions.delete(action),
    setEnabled(value) {
      enabled = value;
      if (value) return;
      for (const button of buttons) {
        for (const id of pointers.keys()) {
          if (button.hasPointerCapture(id)) button.releasePointerCapture(id);
        }
      }
      pointers.clear();
      keyboard.clear();
      pressedActions.clear();
      draw();
    },
  };
}
