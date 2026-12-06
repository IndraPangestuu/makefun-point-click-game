// dialogue.js: the line box at the top of the screen. Lines are typed out letter by letter.
// Lines, choices and callbacks run in the order they were queued. A click, Enter or Escape
// finishes the line on screen, then moves on. A choice waits for a click or the keys 1 to 9.

const Dialogue = (() => {
  const BOX = { x: 60, y: 18, w: 840, h: 104 };
  const queue = [];
  let current = null;   // { speaker, text, shown } while a line is typing or waiting
  let options = null;   // [{ label, run }] while a choice waits
  let optionRects = [];

  function say(text, speaker) {
    queue.push({ kind: 'line', speaker: speaker || '', text });
  }

  function choose(list) {
    queue.push({ kind: 'choice', options: list });
  }

  function then(run) {
    queue.push({ kind: 'call', run });
  }

  function active() {
    return current !== null || options !== null || queue.length > 0;
  }

  function reset() {
    queue.length = 0;
    current = null;
    options = null;
    optionRects = [];
  }

  // Start the next queued item when nothing is on screen; callbacks run at once.
  function pump() {
    while (current === null && options === null && queue.length > 0) {
      const item = queue.shift();
      if (item.kind === 'line') {
        current = { speaker: item.speaker, text: item.text, shown: 0 };
      } else if (item.kind === 'choice') {
        options = item.options;
      } else {
        item.run();
      }
    }
  }

  function update(dt) {
    pump();
    if (current !== null) {
      current.shown = Math.min(current.text.length, current.shown + dt * CONFIG.typeSpeed);
    }
  }

  // Finish the line being typed; a second call moves on to the next line.
  function advance() {
    if (current === null) return false;
    if (current.shown < current.text.length) {
      current.shown = current.text.length;
    } else {
      current = null;
    }
    return true;
  }

  function pick(index) {
    if (options === null || index < 0 || index >= options.length) return false;
    const run = options[index].run;
    options = null;
    run();
    return true;
  }

  // Click handling: returns true when the click was used by the dialogue.
  function click(x, y) {
    if (!active()) return false;
    if (options !== null) {
      for (let i = 0; i < optionRects.length; i++) {
        const r = optionRects[i];
        if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return pick(i);
      }
      return true;
    }
    return advance();
  }

  function wrap(g, text, maxWidth) {
    const words = text.split(' ');
    const lines = [];
    let line = '';
    for (const word of words) {
      const trial = line === '' ? word : line + ' ' + word;
      if (g.measureText(trial).width > maxWidth && line !== '') {
        lines.push(line);
        line = word;
      } else {
        line = trial;
      }
    }
    if (line !== '') lines.push(line);
    return lines;
  }

  function draw(g) {
    pump();
    if (!active()) return;
    g.save();
    g.fillStyle = 'rgba(14, 9, 6, 0.9)';
    Art.roundRect(g, BOX.x, BOX.y, BOX.w, BOX.h, 10);
    g.fill();
    g.strokeStyle = '#c99a4b';
    g.lineWidth = 2;
    g.stroke();

    if (options !== null) {
      g.font = 'bold 16px Georgia, serif';
      g.fillStyle = '#e9d9b0';
      g.textBaseline = 'alphabetic';
      g.fillText('What do you say?', BOX.x + 22, BOX.y + 30);
      optionRects = [];
      options.forEach((opt, i) => {
        const r = { x: BOX.x + 22, y: BOX.y + 40 + i * 26, w: BOX.w - 44, h: 24 };
        optionRects.push(r);
        g.fillStyle = 'rgba(201, 154, 75, 0.14)';
        g.fillRect(r.x, r.y, r.w, r.h);
        g.font = '17px Georgia, serif';
        g.fillStyle = '#f5e7c1';
        g.fillText(`${i + 1}  ${opt.label}`, r.x + 10, r.y + 17);
      });
      g.restore();
      return;
    }

    const line = current;
    if (line.speaker) {
      g.font = 'bold 15px Georgia, serif';
      g.fillStyle = '#f2c14e';
      g.fillText(line.speaker.toUpperCase(), BOX.x + 22, BOX.y + 26);
    }
    g.font = '19px Georgia, serif';
    g.fillStyle = '#f5ecd6';
    const shown = line.text.slice(0, Math.floor(line.shown));
    const lines = wrap(g, shown, BOX.w - 44);
    lines.forEach((ln, i) => {
      g.fillText(ln, BOX.x + 22, BOX.y + (line.speaker ? 52 : 36) + i * 26);
    });
    if (line.shown >= line.text.length) {
      g.fillStyle = '#c99a4b';
      g.beginPath();
      g.moveTo(BOX.x + BOX.w - 26, BOX.y + BOX.h - 22);
      g.lineTo(BOX.x + BOX.w - 14, BOX.y + BOX.h - 22);
      g.lineTo(BOX.x + BOX.w - 20, BOX.y + BOX.h - 12);
      g.closePath();
      g.fill();
    }
    g.restore();
  }

  return { say, choose, then, active, reset, update, advance, pick, click, draw };
})();
