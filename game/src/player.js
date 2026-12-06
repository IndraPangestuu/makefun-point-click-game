// player.js: where Pell stands and how he walks. A click sets a target; the arrow keys walk
// directly. When a walk ends, the callback given with it runs (that is how "walk to the crate,
// then open it" works).

const Player = (() => {
  const p = {
    x: 120,
    facing: 1,
    walking: false,
    target: null,
    onArrive: null
  };

  function reset(x) {
    p.x = x;
    p.facing = 1;
    p.walking = false;
    p.target = null;
    p.onArrive = null;
  }

  function walkTo(x, onArrive) {
    p.target = x;
    p.onArrive = onArrive || null;
  }

  function face(x) {
    if (x !== p.x) p.facing = x > p.x ? 1 : -1;
  }

  function stop() {
    p.target = null;
    p.onArrive = null;
    p.walking = false;
  }

  // dir: -1 walking left, 1 walking right, 0 standing still (arrow keys).
  function update(dt, bounds, dir) {
    if (dir !== 0) {
      p.target = null;
      p.onArrive = null;
      p.x += dir * CONFIG.walkSpeed * dt;
      p.facing = dir;
      p.walking = true;
    } else if (p.target !== null) {
      const dx = p.target - p.x;
      const step = CONFIG.walkSpeed * dt;
      if (Math.abs(dx) <= step) {
        p.x = p.target;
        p.walking = false;
        const done = p.onArrive;
        p.target = null;
        p.onArrive = null;
        p.x = Math.min(bounds.maxX, Math.max(bounds.minX, p.x));
        if (done) done();
        return;
      }
      p.x += Math.sign(dx) * step;
      p.facing = Math.sign(dx);
      p.walking = true;
    } else {
      p.walking = false;
    }
    p.x = Math.min(bounds.maxX, Math.max(bounds.minX, p.x));
  }

  return {
    get x() { return p.x; },
    get facing() { return p.facing; },
    get walking() { return p.walking; },
    reset,
    walkTo,
    face,
    stop,
    update
  };
})();
