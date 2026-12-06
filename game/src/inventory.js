// inventory.js: the strip of five slots at the bottom right. A click picks an item up to use;
// the next click on a thing in the scene uses it there. Right click reads what it says.

const Inventory = (() => {
  let selected = null;

  function slotRect(i) {
    return {
      x: CONFIG.slotLeft + i * CONFIG.slotGap,
      y: CONFIG.stripTop + 10,
      w: CONFIG.slotSize,
      h: 76
    };
  }

  function slotAt(x, y) {
    for (let i = 0; i < CONFIG.slotCount; i++) {
      const r = slotRect(i);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
    }
    return -1;
  }

  function select(id) {
    selected = id;
  }

  function clear() {
    selected = null;
  }

  function draw(g) {
    for (let i = 0; i < CONFIG.slotCount; i++) {
      const r = slotRect(i);
      const id = World.inventory[i];
      g.fillStyle = 'rgba(0, 0, 0, 0.35)';
      Art.roundRect(g, r.x, r.y, r.w, r.h, 8);
      g.fill();
      g.strokeStyle = id && id === selected ? '#ffe08a' : 'rgba(201, 154, 75, 0.55)';
      g.lineWidth = id && id === selected ? 3 : 1.5;
      g.stroke();
      if (id) {
        Art.drawIcon(g, id, r.x + r.w / 2, r.y + r.h / 2 - 2, 52);
      }
      g.font = '11px Georgia, serif';
      g.fillStyle = '#b9a27c';
      g.fillText(String(i + 1), r.x + 5, r.y + 13);
    }
  }

  return {
    slotRect,
    slotAt,
    select,
    clear,
    draw,
    selected: () => selected
  };
})();
