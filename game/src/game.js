// game.js: the loop and the glue. It draws the scene, routes clicks and keys to hotspots and the
// dialogue, runs walks and scene changes, and shows the ending. The scripts in data.js call the
// small API G defined here; they never touch the canvas.

const Game = (() => {
  const canvas = document.getElementById('screen');
  const ctx = canvas.getContext('2d');
  const W = CONFIG.width;
  const H = CONFIG.height;

  let t = 0;
  let last = 0;
  let hover = null;        // the hotspot under the mouse pointer
  let focus = -1;          // index into the scene's hotspots, set with Tab
  let fadeAlpha = 0;
  let fadeDir = 0;         // 1 fading to black, -1 fading back in, 0 idle
  let pending = null;      // the scene change to run once the screen is black
  let finished = false;
  let finishedAt = 0;
  let endLines = [];
  const held = { left: false, right: false };

  const scene = () => SCENES[World.sceneId];

  // The small API the scene scripts call. Every method is a plain action on World or Dialogue.
  const G = {
    say: (text, speaker) => Dialogue.say(text, speaker),
    choose: (options) => Dialogue.choose(options),
    then: (run) => Dialogue.then(run),
    flag: (name) => World.flag(name),
    setFlag: (name) => World.setFlag(name),
    has: (id) => World.has(id),
    give: (id) => World.give(id),
    take: (id) => World.take(id),
    goto: (sceneId, x) => travel(sceneId, x),
    finish: () => finish()
  };

  function travel(sceneId, x) {
    fadeDir = 1;
    pending = () => {
      World.sceneId = sceneId;
      Player.reset(x);
      focus = -1;
      hover = null;
    };
  }

  function finish() {
    finished = true;
    finishedAt = t;
    endLines = endingLines(World.flags);
    Player.stop();
  }

  function intro() {
    G.say('Vell Harbor, and midnight is coming. The lamp has been cold for three nights, and three boats are somewhere in the fog.', '');
    G.say('Light the lamp before the bell. Somebody has to.', 'Pell');
    G.say('Click to walk, or click a thing to use it. Right-click to look. Keys: arrows walk, Tab picks a thing, Enter acts, L looks, 1 to 5 pick an item.', '');
  }

  function restart() {
    World.reset();
    Dialogue.reset();
    Inventory.clear();
    Player.reset(120);
    finished = false;
    focus = -1;
    hover = null;
    fadeAlpha = 0;
    fadeDir = 0;
    pending = null;
    intro();
  }

  function hotspotAt(x, y) {
    const list = scene().hotspots;
    for (let i = list.length - 1; i >= 0; i--) {
      const r = list[i].rect;
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return list[i];
    }
    return null;
  }

  function focusTarget() {
    if (focus >= 0) return scene().hotspots[focus];
    return hover;
  }

  function clampX(x) {
    const b = scene().bounds;
    return Math.min(b.maxX, Math.max(b.minX, x));
  }

  // Walk to the hotspot's standing point, then do what was asked. mode: 'look', 'act' or 'use:<item>'.
  function perform(h, mode) {
    const cx = h.rect.x + h.rect.w / 2;
    Player.walkTo(h.stand !== undefined ? h.stand : cx, () => {
      Player.face(cx);
      if (mode === 'look') {
        if (h.look) h.look(G);
        return;
      }
      if (mode === 'act') {
        (h.act || h.look)(G);
        return;
      }
      const id = mode.slice(4);
      const use = h.use && h.use[id];
      if (use) {
        use(G);
        return;
      }
      G.say(`The ${ITEMS[id].name} does nothing with ${h.name}.`, '');
    });
  }

  function verbText() {
    const sel = Inventory.selected();
    const target = focusTarget();
    if (sel && target) return `Use ${ITEMS[sel].name} on ${target.name}`;
    if (sel) return `Use ${ITEMS[sel].name} on what?`;
    if (target) return `${target.verb} ${target.name}`;
    return 'Walk here, or click a thing';
  }

  function cursorFor(x, y) {
    if (y >= CONFIG.stripTop) {
      const i = Inventory.slotAt(x, y);
      return i >= 0 && World.inventory[i] ? 'pointer' : 'default';
    }
    const h = hotspotAt(x, y);
    if (h && h.kind === 'exit') return h.rect.x + h.rect.w / 2 < W / 2 ? 'w-resize' : 'e-resize';
    if (h) return Inventory.selected() ? 'crosshair' : 'pointer';
    return Inventory.selected() ? 'crosshair' : 'default';
  }

  const handlers = {
    move(x, y) {
      if (y >= CONFIG.stripTop || Dialogue.active() || finished) {
        hover = null;
      } else {
        const h = hotspotAt(x, y);
        if (h !== hover) focus = -1;
        hover = h;
      }
      canvas.style.cursor = finished ? 'default' : cursorFor(x, y);
    },

    press(x, y, button) {
      if (fadeDir !== 0 || finished) return;
      if (Dialogue.click(x, y)) return;
      if (Dialogue.active()) return;

      if (y >= CONFIG.stripTop) {
        const i = Inventory.slotAt(x, y);
        if (i < 0) return;
        const id = World.inventory[i];
        if (!id) {
          Inventory.clear();
          return;
        }
        if (button === 2) {
          Inventory.clear();
          G.say(ITEMS[id].look, '');
        } else if (Inventory.selected() === id) {
          Inventory.clear();
        } else {
          Inventory.select(id);
        }
        return;
      }

      const sel = Inventory.selected();
      const h = hotspotAt(x, y);
      Inventory.clear();
      if (button === 2) {
        if (h) perform(h, 'look');
        else Player.walkTo(clampX(x));
        return;
      }
      if (h) {
        perform(h, sel ? `use:${sel}` : 'act');
        return;
      }
      if (sel) {
        G.say('There is nothing here to use it on.', '');
        return;
      }
      Player.walkTo(clampX(x));
    },

    key(k, down) {
      if (k === 'ArrowLeft') {
        held.left = down;
        return;
      }
      if (k === 'ArrowRight') {
        held.right = down;
        return;
      }
      if (!down) return;
      if (finished) {
        if (k === 'r' || k === 'R') restart();
        return;
      }
      if (fadeDir !== 0) return;

      if (Dialogue.active()) {
        if (/^[1-9]$/.test(k) && Dialogue.pick(Number(k) - 1)) return;
        if (k === 'Enter' || k === ' ' || k === 'Escape') Dialogue.advance();
        return;
      }

      const list = scene().hotspots;
      if (k === 'Tab') {
        focus = (focus + 1) % list.length;
        return;
      }
      if (k === 'Enter' || k === 'e' || k === 'E') {
        const h = focusTarget();
        if (!h) return;
        const sel = Inventory.selected();
        Inventory.clear();
        perform(h, sel ? `use:${sel}` : 'act');
        return;
      }
      if (k === 'l' || k === 'L') {
        const h = focusTarget();
        if (h) {
          Inventory.clear();
          perform(h, 'look');
        }
        return;
      }
      if (k === 'Escape') {
        Inventory.clear();
        focus = -1;
        return;
      }
      if (/^[1-5]$/.test(k)) {
        const id = World.inventory[Number(k) - 1];
        if (!id) return;
        if (Inventory.selected() === id) Inventory.clear();
        else Inventory.select(id);
      }
    },

    blur() {
      held.left = false;
      held.right = false;
    }
  };

  function update(dt) {
    t += dt;
    if (fadeDir === 1) {
      fadeAlpha = Math.min(1, fadeAlpha + dt * CONFIG.fadeSpeed);
      if (fadeAlpha >= 1) {
        fadeDir = -1;
        const run = pending;
        pending = null;
        if (run) run();
      }
    } else if (fadeDir === -1) {
      fadeAlpha = Math.max(0, fadeAlpha - dt * CONFIG.fadeSpeed);
      if (fadeAlpha <= 0) fadeDir = 0;
    }

    Dialogue.update(dt);
    const frozen = finished || fadeDir !== 0 || Dialogue.active();
    const dir = frozen ? 0 : (held.right ? 1 : 0) - (held.left ? 1 : 0);
    Player.update(dt, scene().bounds, dir);
  }

  function wrapLines(text, maxWidth) {
    const words = text.split(' ');
    const lines = [];
    let line = '';
    for (const word of words) {
      const trial = line === '' ? word : `${line} ${word}`;
      if (ctx.measureText(trial).width > maxWidth && line !== '') {
        lines.push(line);
        line = word;
      } else {
        line = trial;
      }
    }
    if (line !== '') lines.push(line);
    return lines;
  }

  function drawHighlight(h) {
    const r = h.rect;
    const pulse = 0.5 + 0.5 * Math.sin(t * 5);
    ctx.save();
    ctx.fillStyle = `rgba(255, 224, 138, ${0.05 + 0.05 * pulse})`;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = `rgba(255, 224, 138, ${0.5 + 0.35 * pulse})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 5]);
    ctx.strokeRect(r.x, r.y, r.w, r.h);
    ctx.restore();
  }

  function drawStrip() {
    const top = CONFIG.stripTop;
    const grad = ctx.createLinearGradient(0, top, 0, H);
    grad.addColorStop(0, '#2b1d14');
    grad.addColorStop(1, '#130c08');
    ctx.fillStyle = grad;
    ctx.fillRect(0, top, W, H - top);
    ctx.fillStyle = '#c99a4b';
    ctx.fillRect(0, top, W, 2);

    const lit = focusTarget() !== null || Inventory.selected() !== null;
    ctx.font = '600 18px Georgia, serif';
    ctx.fillStyle = lit ? '#f5e7c1' : '#a8957a';
    ctx.fillText(verbText(), 24, top + 40);
    ctx.font = '13px Georgia, serif';
    ctx.fillStyle = '#b9a27c';
    ctx.fillText('Click to walk or act. Right-click to look.', 24, top + 66);
    ctx.fillText('Arrows walk, Tab picks a thing, Enter acts, L looks.', 24, top + 84);
    Inventory.draw(ctx);
  }

  function drawEnding() {
    const k = Math.min(1, (t - finishedAt) / 2.5);
    ctx.fillStyle = `rgba(6, 4, 10, ${0.82 * k})`;
    ctx.fillRect(0, 0, W, H);
    if (k < 0.5) return;
    ctx.save();
    ctx.globalAlpha = Math.min(1, (k - 0.5) * 2);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe08a';
    ctx.font = '700 44px Georgia, serif';
    ctx.fillText('The Tin Lantern', W / 2, 190);
    ctx.fillStyle = '#f5ecd6';
    ctx.font = '21px Georgia, serif';
    let y = 246;
    for (const text of endLines) {
      for (const line of wrapLines(text, 720)) {
        ctx.fillText(line, W / 2, y);
        y += 32;
      }
      y += 10;
    }
    ctx.fillStyle = '#b9a27c';
    ctx.font = '16px Georgia, serif';
    ctx.fillText('Press R to light it again.', W / 2, 520);
    ctx.restore();
  }

  function draw() {
    const s = scene();
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(Art.backdrop(World.sceneId), 0, 0);
    if (s.props) s.props(ctx, t, World.flags);
    for (const actor of s.actors) actor(ctx, t, World.flags);

    const target = focusTarget();
    if (target && !Dialogue.active() && !finished) drawHighlight(target);

    Art.drawPell(ctx, Player.x, CONFIG.floorY, Player.facing, t, Player.walking);
    drawStrip();
    Dialogue.draw(ctx);

    if (fadeAlpha > 0) {
      ctx.fillStyle = `rgba(0, 0, 0, ${fadeAlpha})`;
      ctx.fillRect(0, 0, W, H);
    }
    if (finished) drawEnding();
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  function init() {
    Input.attach(canvas, handlers);
    restart();
    last = performance.now();
    requestAnimationFrame(loop);
  }

  return { init, get finished() { return finished; } };
})();

Game.init();
