// art.js: every picture in The Tin Lantern, drawn in code with the canvas 2D API.
// Backgrounds are painted once into offscreen canvases. Pell, Miren, the lamp's light and
// the item icons are drawn every frame. No image, sound or font file is loaded.

const Art = (() => {
  const W = CONFIG.width;
  const H = CONFIG.sceneHeight;

  // A small seeded random, so the stars and the brickwork look the same on every run.
  function seeded(seed) {
    let s = seed >>> 0;
    return () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function canvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  function dot(g, x, y, r) {
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }

  function glow(g, x, y, r, color) {
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }

  function polygon(g, points) {
    g.beginPath();
    g.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) g.lineTo(points[i][0], points[i][1]);
    g.closePath();
  }

  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }

  // A range of hills: a wavy top edge, then solid colour down to the bottom of the scene.
  function hills(g, baseY, amp, freq, phase, color) {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(0, H);
    for (let x = 0; x <= W; x += 8) {
      const y = baseY - Math.sin(x * freq + phase) * amp - Math.sin(x * freq * 2.7 + phase * 1.9) * amp * 0.35;
      g.lineTo(x, y);
    }
    g.lineTo(W, H);
    g.closePath();
    g.fill();
  }

  // ---------------------------------------------------------------- the pier at dusk

  function paintPier() {
    const c = canvas(W, H);
    const g = c.getContext('2d');
    const rnd = seeded(7);

    const sky = g.createLinearGradient(0, 0, 0, 280);
    sky.addColorStop(0, '#0e1733');
    sky.addColorStop(0.55, '#34497a');
    sky.addColorStop(1, '#e8a076');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, 280);

    for (let i = 0; i < 110; i++) {
      g.globalAlpha = 0.25 + rnd() * 0.75;
      g.fillStyle = '#fff3d6';
      dot(g, rnd() * W, rnd() * 150, rnd() * 1.3 + 0.3);
    }
    g.globalAlpha = 1;

    glow(g, 170, 90, 96, 'rgba(255, 240, 200, 0.28)');
    g.fillStyle = '#f5ead0';
    dot(g, 170, 90, 32);
    g.fillStyle = 'rgba(160, 140, 110, 0.35)';
    dot(g, 160, 84, 7);
    dot(g, 181, 102, 5);
    dot(g, 175, 74, 3);

    hills(g, 262, 14, 0.011, 0.6, '#1c2a4a');
    hills(g, 270, 10, 0.017, 2.1, '#15213b');

    const sea = g.createLinearGradient(0, 268, 0, 390);
    sea.addColorStop(0, '#2d4f78');
    sea.addColorStop(1, '#17304e');
    g.fillStyle = sea;
    g.fillRect(0, 268, W, 122);

    g.strokeStyle = 'rgba(190, 220, 240, 0.22)';
    g.lineWidth = 1.5;
    for (let i = 0; i < 90; i++) {
      const y = 280 + rnd() * 100;
      const x = rnd() * W;
      const len = 10 + rnd() * 30;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + len, y);
      g.stroke();
    }

    // Light reflected on the water below the lighthouse.
    const refl = g.createLinearGradient(0, 300, 0, 390);
    refl.addColorStop(0, 'rgba(255, 220, 130, 0.35)');
    refl.addColorStop(1, 'rgba(255, 220, 130, 0)');
    g.fillStyle = refl;
    g.fillRect(806, 300, 52, 90);

    // The lighthouse on the point: a striped tower, a lit lamp room, a dark door.
    g.save();
    polygon(g, [[808, 380], [856, 380], [843, 140], [821, 140]]);
    g.clip();
    for (let y = 140; y < 380; y += 40) {
      g.fillStyle = '#f3ecdc';
      g.fillRect(800, y, 70, 20);
      g.fillStyle = '#b8432f';
      g.fillRect(800, y + 20, 70, 20);
    }
    g.restore();
    g.fillStyle = '#2a2d3f';
    g.fillRect(812, 128, 40, 8);
    g.fillStyle = '#2b2233';
    polygon(g, [[812, 100], [852, 100], [832, 80]]);
    g.fill();
    glow(g, 832, 113, 80, 'rgba(255, 215, 120, 0.5)');
    g.fillStyle = '#ffd77a';
    g.fillRect(819, 100, 26, 26);
    g.fillStyle = '#2b1d17';
    g.beginPath();
    g.moveTo(816, 380);
    g.lineTo(816, 344);
    g.arc(832, 344, 16, Math.PI, 0);
    g.lineTo(848, 380);
    g.closePath();
    g.fill();

    // The sea-wall and the deck of the pier, with boards and seams.
    g.fillStyle = '#5b3d28';
    g.fillRect(0, 384, W, H - 384);
    for (let row = 0, y = 384; y < H; row++, y += 17) {
      g.fillStyle = `rgba(20, 10, 4, ${0.14 + rnd() * 0.12})`;
      g.fillRect(0, y, W, 2);
      let x = (row % 2) * 40 - 40;
      while (x < W) {
        g.fillStyle = 'rgba(30, 15, 6, 0.35)';
        g.fillRect(x, y, 2, 17);
        x += 80 + rnd() * 20;
      }
    }
    g.fillStyle = '#8a6444';
    g.fillRect(0, 384, W, 4);

    // A lantern on a post, a bollard and the bench's shadow.
    g.fillStyle = '#3c2817';
    g.fillRect(326, 300, 8, 86);
    g.fillStyle = '#2b1f16';
    g.fillRect(316, 294, 28, 8);
    glow(g, 330, 300, 60, 'rgba(255, 190, 90, 0.35)');
    g.fillStyle = '#ffd27a';
    g.fillRect(324, 282, 12, 14);
    g.fillStyle = '#2a211a';
    dot(g, 60, 438, 9);
    g.fillRect(51, 438, 18, 26);
    dot(g, 900, 446, 8);
    g.fillRect(892, 446, 16, 22);

    // The wooden crate, stencilled and nailed shut.
    g.fillStyle = '#7d5a37';
    g.fillRect(140, 392, 130, 74);
    g.fillStyle = '#5f4128';
    for (let y = 398; y < 466; y += 14) g.fillRect(140, y, 130, 3);
    g.strokeStyle = '#2b1c10';
    g.lineWidth = 2;
    g.strokeRect(140, 392, 130, 74);
    g.fillStyle = '#e9d7a8';
    g.font = 'bold 12px sans-serif';
    g.fillText('VELL SALT CO.', 150, 424);
    g.fillStyle = '#a0822f';
    dot(g, 149, 400, 2.4);
    dot(g, 261, 400, 2.4);

    // The tide board on its post, with chalk writing.
    g.fillStyle = '#4a3320';
    g.fillRect(438, 318, 10, 68);
    g.fillStyle = '#7a5636';
    g.fillRect(396, 218, 96, 104);
    g.fillStyle = '#654628';
    for (let y = 232; y < 322; y += 15) g.fillRect(398, y, 92, 2);
    g.strokeStyle = '#3a2614';
    g.lineWidth = 3;
    g.strokeRect(396, 218, 96, 104);
    g.fillStyle = '#f0ead8';
    g.font = 'bold 11px sans-serif';
    g.fillText('HIGH TIDE', 406, 240);
    g.fillText('00:00', 406, 256);
    g.fillText('LIGHT THE LAMP', 406, 278);
    g.fillText('BEFORE THE BELL', 406, 294);
    g.fillStyle = '#2b1a0c';
    dot(g, 452, 232, 2.2);

    // The bench, with its slats and legs, under the old net-mender.
    g.fillStyle = '#6e4d2e';
    g.fillRect(556, 428, 150, 12);
    g.fillRect(556, 404, 150, 6);
    g.fillRect(556, 416, 150, 4);
    g.fillStyle = '#3c2817';
    g.fillRect(562, 440, 8, 30);
    g.fillRect(690, 440, 8, 30);

    return c;
  }

  // ---------------------------------------------------------------- the lamp room

  function paintLampRoom() {
    const c = canvas(W, H);
    const g = c.getContext('2d');
    const rnd = seeded(31);

    g.fillStyle = '#3a3347';
    g.fillRect(0, 0, W, H);
    for (let row = 0, y = 0; y < 400; row++, y += 22) {
      let x = (row % 2) * 30 - 30;
      while (x < W) {
        const shade = 0.82 + rnd() * 0.3;
        g.fillStyle = `rgb(${Math.round(78 * shade)}, ${Math.round(70 * shade)}, ${Math.round(92 * shade)})`;
        g.fillRect(x + 1, y + 1, 58, 20);
        x += 60;
      }
    }

    // Night outside the window: a cold fog gradient with streaks.
    const fog = g.createLinearGradient(0, 70, 0, 285);
    fog.addColorStop(0, '#7f93ad');
    fog.addColorStop(1, '#3f4f68');
    g.fillStyle = fog;
    g.fillRect(700, 70, 190, 215);
    g.strokeStyle = 'rgba(230, 240, 255, 0.22)';
    g.lineWidth = 3;
    for (let i = 0; i < 9; i++) {
      const y = 90 + rnd() * 180;
      g.beginPath();
      g.moveTo(700, y);
      g.bezierCurveTo(780, y - 12, 820, y + 10, 890, y - 4);
      g.stroke();
    }
    g.fillStyle = '#4a3322';
    g.fillRect(694, 64, 202, 10);
    g.fillRect(694, 285, 202, 10);
    g.fillRect(694, 64, 10, 231);
    g.fillRect(886, 64, 10, 231);
    g.fillRect(790, 74, 6, 211);
    g.fillRect(700, 170, 190, 6);

    // The floor boards, from the wall down to the front edge.
    g.fillStyle = '#5a3e2b';
    g.fillRect(0, 400, W, H - 400);
    for (let row = 0, y = 400; y < H; row++, y += 17) {
      g.fillStyle = 'rgba(20, 10, 4, 0.3)';
      g.fillRect(0, y, W, 2);
      let x = (row % 2) * 50 - 50;
      while (x < W) {
        g.fillStyle = 'rgba(20, 10, 4, 0.3)';
        g.fillRect(x, y, 2, 17);
        x += 110 + rnd() * 30;
      }
    }

    // The keeper's desk on the left, with a candle and the log's open pages.
    g.fillStyle = '#6b4a2e';
    g.fillRect(110, 340, 200, 14);
    g.fillStyle = '#4a3121';
    g.fillRect(118, 354, 12, 88);
    g.fillRect(290, 354, 12, 88);
    g.fillStyle = '#e9e2cd';
    g.beginPath();
    g.moveTo(150, 326);
    g.lineTo(186, 330);
    g.lineTo(186, 340);
    g.lineTo(150, 336);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(186, 330);
    g.lineTo(222, 326);
    g.lineTo(222, 336);
    g.lineTo(186, 340);
    g.closePath();
    g.fill();
    g.fillStyle = '#d8c9a4';
    g.fillRect(246, 300, 8, 40);
    g.fillStyle = '#f3e2b0';
    dot(g, 250, 296, 5);

    // The lamp: a brass pedestal, a housing with struts, and the recess the lens sits in.
    g.fillStyle = '#7a5a2a';
    g.fillRect(412, 430, 136, 10);
    g.fillStyle = '#9c7433';
    g.fillRect(440, 380, 80, 50);
    g.fillStyle = '#b8862f';
    g.fillRect(412, 186, 136, 196);
    g.fillStyle = '#d7a84c';
    g.fillRect(420, 176, 120, 14);
    g.fillRect(420, 380, 120, 10);
    g.fillStyle = '#7d5b1f';
    for (let x = 418; x <= 540; x += 40) g.fillRect(x, 186, 4, 196);
    g.fillStyle = '#2a2330';
    g.fillRect(440, 214, 80, 128);
    g.strokeStyle = '#e6c57a';
    g.lineWidth = 2;
    g.strokeRect(440, 214, 80, 128);
    g.fillStyle = '#e6c57a';
    dot(g, 480, 170, 8);

    // The exit to the harbor steps, left of the desk.
    g.fillStyle = '#2b1d14';
    g.fillRect(0, 300, 58, 170);
    g.fillStyle = '#4a3322';
    g.fillRect(0, 296, 62, 6);
    g.fillRect(56, 300, 6, 170);

    // Vignette: the corners fall into shadow, the lamp stays the brightest thing in the room.
    const vig = g.createRadialGradient(W / 2, 260, 180, W / 2, 260, 620);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.55)');
    g.fillStyle = vig;
    g.fillRect(0, 0, W, H);

    return c;
  }

  // ---------------------------------------------------------------- props that change with the game

  // The chalk-board's nail gets its spectacles once Miren has asked for them.
  function drawSpectacles(g, x, y) {
    g.save();
    g.strokeStyle = '#e9e2cf';
    g.lineWidth = 2.2;
    g.beginPath();
    g.arc(x - 7, y, 6, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.arc(x + 7, y, 6, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.moveTo(x - 1, y - 1);
    g.lineTo(x + 1, y - 1);
    g.moveTo(x - 13, y - 1);
    g.lineTo(x - 19, y - 4);
    g.moveTo(x + 13, y - 1);
    g.lineTo(x + 19, y + 3);
    g.stroke();
    g.restore();
  }

  // A small pulsing star on a thing that still has something to give: it shows what is usable.
  function sparkle(g, x, y, t, phase) {
    const k = 0.5 + 0.5 * Math.sin(t * 3 + phase);
    const s = 4 + 4 * k;
    g.save();
    g.globalAlpha = 0.35 + 0.5 * k;
    g.fillStyle = '#fff3c4';
    g.beginPath();
    g.moveTo(x, y - s);
    g.lineTo(x + 1, y - 1);
    g.lineTo(x + s, y);
    g.lineTo(x + 1, y + 1);
    g.lineTo(x, y + s);
    g.lineTo(x - 1, y + 1);
    g.lineTo(x - s, y);
    g.lineTo(x - 1, y - 1);
    g.closePath();
    g.fill();
    g.restore();
  }

  function pierProps(g, t, flags) {
    if (!flags.crate_open) sparkle(g, 264, 394, t, 0);
    if (!flags.spectacles_found) sparkle(g, 488, 222, t, 1.4);
    if (flags.miren_asked && !flags.spectacles_found) drawSpectacles(g, 452, 236);
    if (!flags.miren_done) sparkle(g, 690, 336, t, 2.8);
  }

  function lampProps(g, t, flags) {
    const lensX = 440;
    const lensY = 214;
    const lensW = 80;
    const lensH = 128;
    const cx = lensX + lensW / 2;
    const cy = lensY + lensH / 2;

    if (!flags.lit) sparkle(g, 560, 184, t, 0.7);

    if (flags.lit) {
      const pulse = 0.85 + 0.15 * Math.sin(t * 3);
      g.save();
      g.globalCompositeOperation = 'lighter';
      glow(g, cx, cy, 320 * pulse, 'rgba(255, 196, 96, 0.22)');
      const sweep = Math.sin(t * 0.9) * 0.22;
      g.fillStyle = 'rgba(255, 236, 170, 0.22)';
      polygon(g, [[cx, cy], [W + 40, cy - 190 + sweep * 260], [W + 40, cy + 230 + sweep * 260]]);
      g.fill();
      g.restore();
    }

    const lens = g.createLinearGradient(lensX, lensY, lensX, lensY + lensH);
    if (flags.lit) {
      lens.addColorStop(0, '#fff9d6');
      lens.addColorStop(1, '#f5a83a');
    } else if (flags.clean) {
      lens.addColorStop(0, '#d7f1ff');
      lens.addColorStop(1, '#6fa3bf');
    } else {
      lens.addColorStop(0, '#7d8f97');
      lens.addColorStop(1, '#4a5a62');
    }
    g.fillStyle = lens;
    g.fillRect(lensX + 4, lensY + 4, lensW - 8, lensH - 8);

    if (!flags.clean) {
      g.strokeStyle = 'rgba(240, 248, 255, 0.55)';
      g.lineWidth = 3;
      for (let i = 0; i < 6; i++) {
        const x = lensX + 12 + i * 12;
        g.beginPath();
        g.moveTo(x, lensY + 12 + (i % 3) * 14);
        g.lineTo(x + 8, lensY + 30 + (i % 3) * 16);
        g.stroke();
      }
    }
  }

  // ---------------------------------------------------------------- the two characters

  function drawPell(g, x, y, facing, t, walking) {
    const swing = walking ? Math.sin(t * 11) : 0;
    const bob = walking ? Math.abs(Math.sin(t * 11)) * 2 : 0;
    g.save();
    g.translate(x, y);
    g.scale(facing, 1);

    g.fillStyle = 'rgba(0, 0, 0, 0.28)';
    g.beginPath();
    g.ellipse(0, 2, 22, 6, 0, 0, Math.PI * 2);
    g.fill();

    g.strokeStyle = '#2a211a';
    g.lineWidth = 7;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-5, -30);
    g.lineTo(-5 + swing * 6, -2);
    g.stroke();
    g.beginPath();
    g.moveTo(5, -30);
    g.lineTo(5 - swing * 6, -2);
    g.stroke();

    g.fillStyle = '#2f7f7a';
    polygon(g, [[-11, -78 - bob], [11, -78 - bob], [15, -30], [-15, -30]]);
    g.fill();
    g.fillStyle = '#1f5f5b';
    polygon(g, [[-12, -78 - bob], [12, -78 - bob], [0, -64 - bob]]);
    g.fill();

    g.fillStyle = '#f2c14e';
    g.fillRect(-9, -76 - bob, 18, 5);
    g.fillRect(4, -72 - bob, 6, 14);

    g.fillStyle = '#f1c9a0';
    dot(g, 0, -88 - bob, 10);
    g.fillStyle = '#1f5f5b';
    g.beginPath();
    g.arc(0, -90 - bob, 12, Math.PI, 0);
    g.fill();
    g.fillStyle = '#20160f';
    dot(g, 4, -88 - bob, 1.6);

    // The tin lantern in the left hand, its glass warm.
    g.fillStyle = '#7b5a2b';
    g.fillRect(-22, -48 - bob + swing, 8, 10);
    g.fillStyle = '#ffd27a';
    g.fillRect(-21, -46 - bob + swing, 6, 6);
    g.restore();
  }

  function drawMiren(g, x, y, t, glasses) {
    g.save();
    g.translate(x, y);
    g.fillStyle = '#6b5a7a';
    polygon(g, [[-18, -44], [18, -44], [24, 0], [-24, 0]]);
    g.fill();
    g.fillStyle = '#e8dcc0';
    polygon(g, [[-20, -44], [20, -44], [12, -20], [-12, -20]]);
    g.fill();
    g.fillStyle = '#d7aa84';
    dot(g, 0, -62, 11);
    g.fillStyle = '#c9c9d1';
    dot(g, 0, -76, 6);
    g.beginPath();
    g.arc(0, -66, 12, Math.PI, 0);
    g.fill();
    g.fillStyle = '#20160f';
    g.fillRect(-6, -62, 3, 1.5);
    g.fillRect(3, -62, 3, 1.5);
    if (glasses) {
      g.strokeStyle = '#d8d2c2';
      g.lineWidth = 1.6;
      g.beginPath();
      g.arc(-4.5, -61.5, 4, 0, Math.PI * 2);
      g.stroke();
      g.beginPath();
      g.arc(4.5, -61.5, 4, 0, Math.PI * 2);
      g.stroke();
    }
    g.restore();
  }

  // ---------------------------------------------------------------- item icons for the strip

  function drawIcon(g, id, cx, cy, size) {
    g.save();
    g.translate(cx, cy);
    g.scale(size / 40, size / 40);
    if (id === 'oil_can') {
      g.fillStyle = '#c0392b';
      roundRect(g, -12, -8, 24, 22, 4);
      g.fill();
      g.strokeStyle = '#8c8c8c';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(12, 6);
      g.lineTo(19, -6);
      g.stroke();
      g.lineWidth = 2.5;
      g.beginPath();
      g.arc(-2, -8, 8, Math.PI, 0);
      g.stroke();
      g.fillStyle = '#f5d76e';
      g.fillRect(-7, 0, 14, 6);
    } else if (id === 'rusty_key') {
      g.fillStyle = '#b5652b';
      dot(g, -9, 0, 7);
      g.fillStyle = '#1f1410';
      dot(g, -9, 0, 2.6);
      g.fillStyle = '#b5652b';
      g.fillRect(-2, -2.5, 22, 5);
      g.fillRect(12, 2, 3, 6);
      g.fillRect(18, 2, 3, 4);
    } else if (id === 'spectacles') {
      drawSpectacles(g, 0, 0);
    } else if (id === 'lens_cloth') {
      g.fillStyle = '#e9e2cf';
      g.save();
      g.rotate(-0.12);
      g.fillRect(-14, -12, 28, 24);
      g.fillStyle = '#4f6fa3';
      g.fillRect(-14, -3, 28, 5);
      g.restore();
    }
    g.restore();
  }

  // ---------------------------------------------------------------- what each scene paints

  const cache = {};
  function backdrop(name) {
    if (!cache[name]) cache[name] = name === 'pier' ? paintPier() : paintLampRoom();
    return cache[name];
  }

  return {
    W,
    H,
    backdrop,
    pierProps,
    lampProps,
    drawPell,
    drawMiren,
    drawIcon,
    drawSpectacles,
    roundRect,
    glow
  };
})();
