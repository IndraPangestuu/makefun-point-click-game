// input.js: turns mouse and keyboard events into canvas coordinates and game calls.
// Nothing here decides what happens; game.js decides that.

const Input = (() => {
  function toCanvas(canvas, event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (CONFIG.width / rect.width),
      y: (event.clientY - rect.top) * (CONFIG.height / rect.height)
    };
  }

  function attach(canvas, handlers) {
    canvas.addEventListener('mousemove', (e) => {
      const p = toCanvas(canvas, e);
      handlers.move(p.x, p.y);
    });
    canvas.addEventListener('mouseleave', () => handlers.move(-100, -100));
    canvas.addEventListener('mousedown', (e) => {
      e.preventDefault();
      canvas.focus();
      const p = toCanvas(canvas, e);
      handlers.press(p.x, p.y, e.button);
    });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', ' ', 'Tab'].includes(e.key)) e.preventDefault();
      handlers.key(e.key, true);
    });
    window.addEventListener('keyup', (e) => handlers.key(e.key, false));
    window.addEventListener('blur', () => handlers.blur());
  }

  return { attach };
})();
