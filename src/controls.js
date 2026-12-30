const keys = new Map([
  ['ArrowLeft', 'left'], ['ArrowRight', 'right'],
  ['ArrowUp', 'jump'], ['Space', 'jump'],
]);

export function createControls(play, options) {
  const pointers = new Map();
  const keyboard = new Map();
  const buttons = [...play.querySelectorAll('[data-control]')];
  let enabled = false;
  let jumpPressed = false;

  function held(action) {
    return [...pointers.values(), ...keyboard.values()].includes(action);
  }

  function draw() {
    for (const button of buttons) {
      button.classList.toggle('held', held(button.dataset.control));
    }
  }

  function press(owners, id, action) {
    if (action === 'jump' && !held('jump')) jumpPressed = true;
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
    takeJump() {
      const pressed = jumpPressed;
      jumpPressed = false;
      return pressed;
    },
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
      jumpPressed = false;
      draw();
    },
  };
}
