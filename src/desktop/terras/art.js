// Original pixel artwork drawn once into reusable, transparent atlas cells.
const TDArt = (() => {
  const { hash, surface } = TDWorld,
    T = 16;
  function box(c, color, x, y, w, h) {
    c.fillStyle = color;
    c.fillRect(Math.floor(x), Math.floor(y), w, h);
  }
  function poly(c, color, points) {
    c.fillStyle = color;
    c.beginPath();
    points.forEach(([x, y], i) =>
      i ? c.lineTo(Math.round(x), Math.round(y)) : c.moveTo(Math.round(x), Math.round(y)),
    );
    c.closePath();
    c.fill();
  }
  function ellipse(c, color, x, y, rx, ry) {
    for (let j = -ry; j <= ry; j++) {
      const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / ry) ** 2)));
      box(c, color, x - w, y + j, 2 * w + 1, 1);
    }
  }
  function sprite(c, rows, p, x, y, flip = false) {
    c.save();
    c.translate(Math.round(x), Math.round(y));
    if (flip) {
      c.translate(rows[0].length, 0);
      c.scale(-1, 1);
    }
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (p[row[i]]) box(c, p[row[i]], i, j, 1, 1);
    });
    c.restore();
  }
  const person = [
      '    hhhhh   ',
      '   hHhhhHH  ',
      '  hhHhhhhhh ',
      '   hfffee   ',
      '    ffFe    ',
      '   rrrrrrr  ',
      '  rRJJJrr r ',
      '  f JjJf   r',
      '    bbbb    ',
      '    kk k    ',
    ],
    coat = {
      h: '#30343e',
      H: '#665047',
      f: '#d69c70',
      F: '#ffdb9a',
      e: '#302c37',
      r: '#bd513d',
      R: '#f18c52',
      J: '#548387',
      j: '#91b4a2',
      b: '#5d483e',
      k: '#283947',
    };
  const traveler = [
      '    ttttt    ',
      '   tTTTTtt   ',
      '  ttHTTTTHt  ',
      ' hhhhhhhtttt ',
      '  hhfFFee    ',
      ' hh fFfFe    ',
      '   rRRRrr    ',
      '  bJJRJjrr   ',
      '  bJJJJf rr  ',
      '  bJJjJf     ',
      '   bbbjb     ',
      '   kk kk     ',
    ],
    travelerPal = { ...coat, t: '#594e47', T: '#a58157' };
  const snail = [
      '        o  o',
      '   sssc i  i',
      '  sSScs iiii',
      ' ssCscs iIIi',
      ' sscSSsiiIi ',
      '  iiiIIIIii ',
      ' iiiiiiiiii ',
    ],
    snailPal = {
      s: '#864f48',
      S: '#ea9a61',
      c: '#b56a4e',
      C: '#ffd896',
      i: '#557f70',
      I: '#b8c78a',
      o: '#252c38',
    };
  const moth = ['a       a', 'Aa  y  aA', 'pAa y aAp', ' pp y pp ', '  ppYpp  ', '   pyp   '],
    mothPal = { a: '#866477', A: '#e3a69e', p: '#a67394', y: '#ffc98e', Y: '#4b3b51' };
  function tree(seed) {
    const cv = document.createElement('canvas');
    cv.width = 80;
    cv.height = 96;
    const c = cv.getContext('2d'),
      r = (n) => hash(seed, n),
      cx = 40;
    poly(c, '#343e3b', [
      [cx - 7, 95],
      [cx - 3, 87],
      [cx - 2, 55],
      [cx - 16, 42],
      [cx - 15, 38],
      [cx, 49],
      [cx + 7, 32],
      [cx + 9, 35],
      [cx + 3, 56],
      [cx + 5, 86],
      [cx + 11, 95],
    ]);
    poly(c, '#886448', [
      [36, 94],
      [39, 85],
      [39, 54],
      [42, 50],
      [42, 87],
      [46, 94],
    ]);
    box(c, '#b18458', 40, 67, 1, 14);
    for (let j = 19; j >= 0; j--) {
      const a = j * 2.4,
        rad = Math.sqrt(j / 20),
        x = 40 + Math.cos(a) * rad * 24,
        y = 28 + Math.sin(a) * rad * 21;
      const rx = 10 + r(j) * 6,
        ry = Math.round(8 + r(j + 50) * 6);
      ellipse(c, '#304d43', x, y + 5, rx, ry);
      ellipse(c, '#476949', x, y + 1, rx, ry);
      ellipse(c, '#698751', x - 2, y - 3, rx * 0.83, ry - 2);
      for (let q = 0; q < 12; q++) {
        const px = x + (r(j * 20 + q) - 0.5) * rx * 1.4,
          py = y - 7 + (r(q * 70 + j) - 0.5) * ry;
        box(c, q % 4 ? '#90a059' : '#bac379', px, py, (2 + r(q) * 2) | 0, 1);
      }
    }
    if (r(11) > 0.53) {
      c.clearRect(0, 0, 80, 96);
      evergreen(c, 40, 94, 83, '#435f49');
      evergreen(c, 38, 83, 67, '#65804f');
      for (let i = 0; i < 55; i++) {
        let y = 17 + r(i + 5) * 58,
          w = (y - 12) * 0.15;
        box(c, i % 3 ? '#839357' : '#a9b068', 38 - w + r(i + 11) * w * 1.7, y, 2, 1);
      }
      box(c, '#86674b', 39, 83, 2, 11);
      return cv;
    }
    for (let j = 0; j < 9; j++) {
      const x = 18 + r(j + 53) * 43,
        y = 32 + r(j + 21) * 14;
      box(c, '#657a49', x, y, 1, (3 + r(j) * 8) | 0);
    }
    return cv;
  }
  const palettes = [
    [],
    ['#735544', '#947057', '#513f38'],
    ['#5a6064', '#798186', '#424951'],
    ['#596169', '#dc9972', '#a6654f'],
    ['#474459', '#aadbc9', '#539ba0'],
    ['#986540', '#ce965c', '#5b4438'],
    ['#ccac77', '#ead098', '#ae885f'],
    ['#515161', '#adb5ba', '#768998'],
    ['#41404e', '#635568', '#31323f'],
  ];
  const atlas = document.createElement('canvas');
  atlas.width = 16 * 8;
  atlas.height = 16 * 9;
  const ac = atlas.getContext('2d');
  for (let id = 1; id <= 8; id++)
    for (let v = 0; v < 8; v++) {
      const x = v * 16,
        y = id * 16,
        p = palettes[id];
      box(ac, p[0], x, y, 16, 16);
      for (let j = 0; j < 11; j++) {
        let a = x + Math.floor(hash(id, v, j) * 13),
          b = y + Math.floor(hash(v, j, id) * 14);
        box(ac, p[(j % 2) + 1], a, b, 2 + (j % 2), 1);
        if (id === 3 || id === 4 || id === 7) box(ac, p[2], a + 1, b + 1, 2, 1);
      }
      if (id === 5)
        for (let j = 0; j < 3; j++) {
          box(ac, p[2], x, y + j * 6, 16, 1);
          box(ac, p[1], x + ((v + j) % 8), y + 1 + j * 6, 6, 1);
        }
    }
  // Distant spires, wind-bent conifers and the fallen carillon share the valley palette.
  function evergreen(c, x, y, h, tint) {
    box(c, tint, x - 1, y - h, 2, h);
    for (let j = 1; j <= 5; j++) {
      const tip = y - h + (j - 1) * h * 0.13,
        half = h * (0.045 + j * 0.026);
      poly(c, tint, [
        [x, tip],
        [x + half * 0.55, tip + h * 0.19],
        [x + half * 0.4, tip + h * 0.19],
        [x + half, tip + h * 0.31],
        [x + half * 0.3, tip + h * 0.29],
        [x, tip + h * 0.31],
        [x - half, tip + h * 0.32],
        [x - half * 0.56, tip + h * 0.22],
        [x - half * 0.75, tip + h * 0.22],
      ]);
    }
  }
  function landscape(c, w, h, camX, camY, seed) {
    const shift = Math.floor(camX * 0.19),
      floor = h * 0.58 - camY * 0.08;
    for (let j = Math.floor(shift / 17) - 2; j < (shift + w) / 17 + 1; j++) {
      const x = j * 17 - shift,
        y = floor + Math.sin(j * 0.41) * 8;
      evergreen(c, x, y, 14 + hash(seed, j, 91) * 23, '#809a87');
    }
    const x = Math.floor(w * 0.76 - camX * 0.12),
      y = Math.floor(floor - 9);
    if (x > -60 && x < w + 80) {
      for (let i = 0; i < 3; i++) {
        const px = x + i * 8;
        box(c, '#8b9c89', px, y - 18, 3, 30);
        poly(c, '#8b9c89', [
          [px, y - 19],
          [px + 10, y - 20],
          [px + 10, y - 16],
          [px + 6, y - 16],
          [px + 3, y - 12],
          [px, y - 11],
        ]);
      }
      box(c, '#899887', x - 4, y - 36, 8, 26);
      poly(c, '#869482', [
        [x - 6, y - 36],
        [x, y - 46],
        [x + 6, y - 36],
      ]);
      box(c, '#d6c6a2', x - 1, y - 32, 2, 5);
    }
    const shift2 = Math.floor(camX * 0.36);
    for (let j = Math.floor(shift2 / 31) - 1; j < (shift2 + w) / 31 + 1; j++)
      evergreen(
        c,
        j * 31 - shift2,
        floor + 20 + Math.sin(j * 0.5) * 8,
        21 + hash(seed, j, 39) * 29,
        '#668574',
      );
  }
  function carillon(c, x, y, voices, t) {
    // Bronze pipes are riveted into a tilted chassis. Each repaired voice lights one tube.
    ellipse(c, '#475647', x, y - 2, 25, 3);
    for (let n = 0; n < 3; n++) {
      const a = x - 15 + n * 8,
        b = y - 32 + n * 4;
      box(c, '#524d43', a, b, 7, y - b - 6);
      box(c, '#976e4f', a + 1, b, 4, y - b - 8);
      box(c, '#dcaa72', a + 2, b, 1, y - b - 10);
      box(c, '#5c5147', a - 2, b - 1, 10, 4);
      box(c, '#d1a477', a - 1, b - 1, 8, 1);
      box(c, '#484648', a + 1, b, 5, 1);
      if (n < voices) {
        box(c, '#ffdf93', a + 2, b - 3 - (Math.floor(t * 3 + n) % 3), 2, 2);
      }
    }
    poly(c, '#4c514b', [
      [x - 24, y - 1],
      [x - 22, y - 13],
      [x - 15, y - 18],
      [x + 5, y - 15],
      [x + 16, y - 11],
      [x + 22, y - 4],
      [x + 20, y],
      [x - 16, y],
    ]);
    poly(c, '#a08b68', [
      [x - 21, y - 12],
      [x - 15, y - 16],
      [x + 3, y - 14],
      [x + 10, y - 11],
      [x - 12, y - 13],
    ]);
    box(c, '#697b71', x - 18, y - 11, 26, 8);
    for (let n = 0; n < 3; n++) {
      box(c, '#344647', x - 16 + n * 7, y - 10, 5, 5);
      box(c, n < voices ? '#ffdb93' : '#ac8560', x - 15 + n * 7, y - 9, 3, 2);
    }
    ellipse(c, '#534b42', x + 12, y - 7, 6, 6);
    ellipse(c, '#b18a61', x + 12, y - 7, 4, 4);
    ellipse(c, '#4d5b52', x + 12, y - 7, 2, 2);
    for (const [i, j] of [
      [-21, -6],
      [-20, -10],
      [5, -5],
      [17, -4],
    ])
      box(c, '#e1bf89', x + i, y + j, 1, 1);
    poly(c, '#677f50', [
      [x - 26, y],
      [x - 23, y - 7],
      [x - 22, y - 3],
      [x - 18, y - 8],
      [x - 18, y - 3],
      [x - 13, y - 4],
      [x - 14, y],
    ]);
  }
  function forage(c, x, y, n, seed) {
    const k = (((n / 3) % 3) + 3) % 3;
    if (k === 0) {
      poly(c, '#72513d', [
        [x - 5, y - 2],
        [x - 2, y - 4],
        [x + 1, y - 4],
        [x + 5, y - 7],
        [x + 6, y - 6],
        [x + 1, y - 2],
        [x - 3, y],
      ]);
      box(c, '#c7a278', x - 4, y - 2, 4, 1);
      box(c, '#81714c', x + 1, y - 7, 1, 3);
    } else if (k === 1) {
      ellipse(c, '#5a605c', x - 2, y - 2, 4, 2);
      box(c, '#bdc0a4', x - 4, y - 4, 4, 1);
      ellipse(c, '#889187', x + 4, y - 2, 2, 1);
    } else {
      for (let i = 0; i < 4; i++) {
        const h = 4 + Math.floor(hash(seed, n, i) * 5);
        box(c, '#627747', x + i * 2 - 4, y - h, 1, h);
        ellipse(c, '#d39368', x + i * 2 - 4, y - h, 2, 2);
        box(c, '#f1d08c', x + i * 2 - 5, y - h - 1, 2, 1);
      }
    }
  }
  function rootKeeper(c, x, y, t, hp) {
    const sway = Math.floor(Math.sin(t * 2) * 2);
    x += sway;
    for (const d of [-1, 1]) {
      poly(c, '#50463c', [
        [x + d * 4, y - 16],
        [x + d * 9, y - 18],
        [x + d * 12, y - 5],
        [x + d * 17, y - 1],
        [x + d * 7, y - 2],
        [x + d * 6, y - 10],
      ]);
      poly(c, '#8a7150', [
        [x + d * 8, y - 17],
        [x + d * 10, y - 15],
        [x + d * 11, y - 5],
        [x + d * 8, y - 7],
      ]);
      poly(c, '#665641', [
        [x + d * 5, y - 25],
        [x + d * 12, y - 31],
        [x + d * 15, y - 42],
        [x + d * 17, y - 43],
        [x + d * 16, y - 34],
        [x + d * 23, y - 37],
        [x + d * 20, y - 33],
        [x + d * 14, y - 30],
        [x + d * 9, y - 22],
      ]);
      ellipse(c, '#8e9c58', x + d * 16, y - 40, 4, 2);
      ellipse(c, '#b1aa64', x + d * 22, y - 36, 3, 1);
    }
    ellipse(c, '#586046', x, y - 18, 9, 11);
    poly(c, '#a18a63', [
      [x - 8, y - 29],
      [x + 7, y - 29],
      [x + 6, y - 20],
      [x, y - 15],
      [x - 6, y - 20],
    ]);
    box(c, hp <= 2 ? '#ff9c68' : '#ffdc91', x - 5, y - 25, 3, 2);
    box(c, '#ffdc91', x + 2, y - 25, 3, 2);
    box(c, '#4e5447', x - 1, y - 21, 2, 3);
    for (let j = 0; j < 3; j++) box(c, '#bfa576', x - 5 + j * 4, y - 13, 1, 6);
  }
  function mushroom(c, x, y, v, lit) {
    const h = 28 + Math.floor(v * 24),
      w = 11 + Math.floor(v * 7);
    poly(c, '#677e73', [
      [x - 5, y],
      [x - 2, y - 8],
      [x, y - h],
      [x + 4, y - h],
      [x + 2, y - 9],
      [x + 6, y],
    ]);
    box(c, '#b2b291', x + 1, y - h + 3, 2, h - 6);
    ellipse(c, '#74596d', x, y - h, w, 5);
    ellipse(c, '#b78285', x, y - h - 3, w - 1, 7);
    ellipse(c, '#c89394', x - 3, y - h - 6, w - 5, 4);
    for (let i = -w + 3; i < w; i += 5) {
      box(c, lit ? '#ffe3ab' : '#d0ac9b', x + i, y - h - 4 - Math.round(Math.cos(i) * 2), 3, 2);
      box(c, '#c49a91', x + i, y - h + 2, 1, 4);
    }
    if (lit)
      for (let j = 0; j < 4; j++) box(c, '#eedbab', x - 8 + j * 5, y - h + 8 + Math.sin(v + j) * 4, 1, 1);
  }
  function duneTube(c, x, y) {
    for (let i = 0; i < 3; i++) {
      const h = 8 + i * 4;
      box(c, '#a67d5b', x + i * 4, y - h, 4, h);
      box(c, '#e5b77e', x + i * 4, y - h, 2, h);
      box(c, '#7b6556', x + i * 4, y - h, 4, 2);
    }
  }
  function renderer(canvas, s, e) {
    const c = canvas.getContext('2d', { alpha: false }),
      trees = Array.from({ length: 6 }, (_, i) => tree(e.seed + i)),
      cache = new Map();
    let camX = 0,
      camY = 0;
    function terrain(cx, cy) {
      const k = cx + ',' + cy;
      if (cache.has(k)) return cache.get(k);
      const a = document.createElement('canvas');
      a.width = a.height = 256;
      const ctx = a.getContext('2d');
      for (let i = 0; i < 16; i++)
        for (let j = 0; j < 16; j++) {
          const x = cx * 16 + i,
            y = cy * 16 + j,
            id = e.tile(x, y);
          if (!id) continue;
          const v = Math.floor(hash(e.seed, x, y) * 8),
            px = i * 16,
            py = j * 16;
          ctx.drawImage(atlas, v * 16, id * 16, 16, 16, px, py, 16, 16);
          if (!e.tile(x, y - 1)) {
            const grass = id === 1 && y === surface(e.seed, x);
            box(ctx, grass ? '#465f44' : '#90918b', px, py, 16, 2);
            if (grass) {
              box(ctx, '#abc470', px, py, 16, 1);
              for (let n = 0; n < 4; n++) box(ctx, '#658153', px + n * 4, py + 2, 3, 1 + ((v + n) % 3));
            }
          }
          if (!e.tile(x - 1, y)) box(ctx, '#969587', px, py + 2, 1, 14);
        }
      if (cache.size >= 24) cache.delete(cache.keys().next().value);
      cache.set(k, a);
      return a;
    }
    function draw(o = {}) {
      const w = canvas.width,
        h = canvas.height,
        t = s.time,
        night = (1 - Math.cos((t * Math.PI * 2) / 1440)) / 2,
        deep = Math.max(0, Math.min(1, (s.y - 25) / 7));
      c.imageSmoothingEnabled = false;
      camX = Math.floor(s.x * 16 - w * 0.44);
      camY = Math.floor(s.y * 16 - h * 0.58);
      const zone = TDWorld.biome(e.seed, s.x),
        sky = c.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, zone === 'cogumelos' ? '#847d9b' : zone === 'dunas' ? '#94b5b1' : '#74a7ac');
      sky.addColorStop(0.62, zone === 'cogumelos' ? '#dfbcac' : zone === 'dunas' ? '#f4cd8a' : '#f7d49c');
      sky.addColorStop(1, '#e3b47e');
      c.fillStyle = sky;
      c.fillRect(0, 0, w, h);
      if (night > 0.72) {
        c.fillStyle = 'rgba(50,62,92,' + night * 0.75 + ')';
        c.fillRect(0, 0, w, h);
        for (let j = 0; j < 24; j++)
          box(c, '#e9debd', hash(e.seed, j, 3) * w, hash(e.seed, j, 41) * h * 0.42, 1, 1);
        ellipse(c, '#e8dfb6', w * 0.72, h * 0.18, 8, 8);
        ellipse(c, '#9babb0', w * 0.72 - 3, h * 0.18 - 3, 6, 6);
      } else ellipse(c, '#fff0bc', w * 0.76, h * 0.17 + night * 17, 12, 12);
      for (let j = -1; j < w / 100 + 2; j++) {
        const x = ((((j * 103 - Math.floor(camX * 0.1 + t * 0.5)) % (w + 120)) + w + 120) % (w + 120)) - 55,
          y = 14 + hash(e.seed, j) * 38;
        ellipse(c, '#f6e2ba', x, y, 21, 3);
        ellipse(c, '#f6e2ba', x + 4, y - 2, 10, 4);
      }
      for (let layer = 0; layer < (o.low ? 2 : 3); layer++) {
        const pts = [[0, h]];
        for (let x = -3; x <= w + 3; x += 3) {
          const z = x + camX * (0.08 + 0.12 * layer);
          pts.push([
            x,
            h * (0.32 + 0.12 * layer) +
              Math.sin(z / 53 + layer) * 12 +
              Math.cos(z / 21 + layer) * 6 +
              Math.sin(z / 9) * 2 -
              camY * 0.08,
          ]);
        }
        pts.push([w, h]);
        poly(c, ['#a9b5a1', '#869d88', '#678a77'][layer], pts);
      }
      if (zone !== 'dunas') landscape(c, w, h, camX, camY, e.seed);
      const left = Math.floor(camX / 16) - 1,
        right = Math.ceil((camX + w) / 16) + 1,
        top = Math.floor(camY / 16) - 1,
        bottom = Math.ceil((camY + h) / 16) + 1;
      for (let x = left - 3; x <= right + 3; x++) {
        let sx = x * 16 - camX,
          sy = surface(e.seed, x) * 16 - camY;
        box(c, '#514752', sx, sy + 10, 16, Math.max(0, h - sy));
        for (let j = Math.max(top, surface(e.seed, x) + 1); j <= bottom; j++) {
          if (e.tile(x, j)) continue;
          let q = hash(e.seed, x, j);
          box(c, q > 0.65 ? '#58505b' : '#484453', sx + q * 6, j * 16 - camY + q * 6, 6, 2);
          if (!e.tile(x, j) && e.tile(x, j - 1)) {
            poly(c, '#777077', [
              [sx, j * 16 - camY],
              [sx + 5, j * 16 - camY],
              [sx + 2, j * 16 - camY + 6 * q + 2],
            ]);
          }
        }
        if ((x >= -3 && x <= 4) || (x >= 10 && x <= 27) || !e.tile(x, surface(e.seed, x))) continue;
        const zone = TDWorld.biome(e.seed, x);
        if (zone === 'cogumelos' && x % 4 === 0) {
          mushroom(c, sx, sy, hash(e.seed, x), !(s.found['sp' + x] > t));
          continue;
        }
        if (zone === 'dunas') {
          if (x % 17 === 0) duneTube(c, sx, sy);
          else if (x % 7 === 0) {
            box(c, '#789277', sx, sy - 15, 3, 15);
            box(c, '#819877', sx - 4, sy - 9, 6, 2);
            box(c, '#819877', sx - 4, sy - 13, 2, 6);
            box(c, '#da916b', sx, sy - 17, 3, 2);
          }
          continue;
        }
        if (TDWorld.forestTree(e.seed, x) && s.found['tree' + x] > t) {
          box(c, '#927352', sx - 3, sy - 4, 8, 4);
          box(c, '#d7ac74', sx - 3, sy - 5, 7, 2);
          box(c, '#92ac67', sx + 1, sy - 7, 3, 2);
        } else if (TDWorld.forestTree(e.seed, x)) {
          const i = Math.floor(hash(e.seed, x) * 6);
          c.drawImage(trees[i], sx - 38, sy - 95);
        } else if (hash(e.seed, x) > 0.42) {
          for (let j = 0; j < 5; j++) {
            let a = sx + j * 3,
              b = sy - 1,
              n = 3 + Math.floor(hash(x, j) * 6);
            poly(c, '#67844d', [
              [a, b],
              [a - 2, b - n],
              [a + 2, b - 2],
              [a + 4, b - n + 1],
            ]);
            if ((x + j) % 4 === 0) box(c, '#edb484', a - 2, b - n, 3, 2);
          }
        }
      }
      for (let i = Math.floor(left / 16); i <= Math.floor(right / 16); i++)
        for (let j = Math.floor(top / 16); j <= Math.floor(bottom / 16); j++)
          c.drawImage(terrain(i, j), i * 256 - camX, j * 256 - camY);
      for (let x = left; x <= right; x++)
        for (let y = top; y <= bottom; y++) {
          const obj = e.obj(x, y);
          if (obj)
            furniture(c, obj, x * 16 - camX, y * 16 - camY, t, obj.kind === 'farol' && e.powered(x, y));
        }
      for (let x = left; x <= right; x++) {
        const h = surface(e.seed, x);
        if (x % 3 === 0 && e.tile(x, h) && !e.wet(x, h - 0.1) && !(s.found['s' + x] > t))
          forage(c, x * 16 - camX, h * 16 - camY, x, e.seed);
      }
      if (left < -31 && right > -40) {
        const x = -36 * 16 - camX,
          y = surface(e.seed, -36) * 16 - camY;
        ellipse(c, '#807d68', x, y - 3, 15, 4);
        box(c, '#7b8274', x - 9, y - 16, 5, 14);
        box(c, '#dbb375', x - 8, y - 14, 3, 5);
        if (!o.boss) rootKeeper(c, x + 2, y, t * 0.12, 6);
      }
      if (o.boss) {
        const b = o.boss;
        rootKeeper(c, b.x * 16 - camX, b.y * 16 - camY, t, b.hp);
        if (b.wave != null) {
          const gap = (t - b.wave) * 54;
          for (const sign of [-1, 1]) {
            const wx = b.origin + (gap / 16) * sign,
              yy = surface(e.seed, Math.floor(wx)) * 16 - camY;
            poly(c, '#ad9364', [
              [wx * 16 - camX - 4, yy],
              [wx * 16 - camX, yy - 8],
              [wx * 16 - camX + 3, yy],
            ]);
          }
        }
      }
      const mx = -2 * 16 - camX,
        my = surface(e.seed, -2) * 16 - camY;
      carillon(c, mx, my, s.voices.length, t);
      for (let x = Math.max(12, left); x < Math.min(26, right); x++) {
        let y = 22 * 16 - camY,
          d = (surface(e.seed, x) - 22) * 16;
        if (d <= 0) continue;
        c.globalAlpha = 0.75;
        box(c, '#57999a', x * 16 - camX, y, 16, d);
        c.globalAlpha = 1;
        box(c, '#b4d5ba', x * 16 - camX, y, 16, 1);
        box(c, '#8bc2b0', x * 16 - camX + ((x + Math.floor(t * 2)) % 9), y + 4, 6, 1);
      }
      for (const x of [13, 14, 23, 24]) {
        const px = x * 16 - camX,
          py = surface(e.seed, x) * 16 - camY;
        for (let j = 0; j < 4; j++) {
          const dx = j * 3,
            h = 4 + hash(x, j) * 9;
          poly(c, '#729c77', [
            [px + dx, py],
            [px + dx - 1, py - h],
            [px + dx + 2, py - h / 2],
            [px + dx + 2, py],
          ]);
        }
      }
      if (left <= 23 && right >= 15) {
        for (let j = 0; j < 3; j++) {
          const px = (17 + j * 2 + Math.sin(t * 0.48 + j) * 1.25) * 16 - camX,
            py = (23.5 + j * 0.17) * 16 - camY;
          ellipse(c, '#78a99f', px, py, 3, 1);
          poly(c, '#83b7a9', [
            [px - 2, py],
            [px - 5, py - 2],
            [px - 5, py + 2],
          ]);
        }
        ellipse(c, '#799669', 20 * 16 - camX, 22 * 16 - camY, 5, 1);
        box(c, '#ebb29b', 20 * 16 - camX, 22 * 16 - camY - 2, 3, 2);
      }
      if (right >= 26 && left <= 30) {
        const bx = 28 * 16 - camX,
          by = surface(e.seed, 28) * 16 - camY;
        poly(c, '#845f46', [
          [bx - 28, by - 2],
          [bx - 23, by - 8],
          [bx - 8, by - 7],
          [bx - 5, by - 12],
          [bx - 4, by - 8],
          [bx - 8, by - 3],
          [bx - 13, by],
        ]);
        box(c, '#cf9f65', bx - 24, by - 8, 14, 2);
        c.save();
        c.translate(bx + 3, by);
        c.scale(2, 2);
        sprite(
          c,
          person,
          { ...coat, h: '#8a674d', H: '#e6bc75', J: '#985c49', r: '#74999a' },
          -5,
          -10,
          true,
        );
        box(c, '#cbaa74', -7, -9, 12, 1);
        c.restore();
      }
      if (o.botanist && o.botanist.x > left && o.botanist.x < right) {
        const x = o.botanist.x * 16 - camX,
          y = o.botanist.y * 16 - camY;
        c.save();
        c.translate(x, y);
        c.scale(1.5, 1.5);
        sprite(c, person, { ...coat, h: '#68463f', H: '#a06a54', J: '#7f9071', r: '#d6b86c' }, -5, -11);
        poly(c, '#718265', [
          [-3, -5],
          [2, -5],
          [4, -1],
          [-5, -1],
        ]);
        box(c, '#a77452', 4, -7, 3, 4);
        box(c, '#a2ae68', 5, -9, 2, 2);
        c.restore();
      }
      if (o.bite) {
        const fx = Math.max(13, Math.min(24, s.x + 2)) * 16 - camX,
          fy = 22 * 16 - camY + (t >= o.bite ? 3 : Math.sin(t * 5));
        c.strokeStyle = '#ceceb0';
        c.lineWidth = 0.6;
        c.beginPath();
        c.moveTo(s.x * 16 - camX + 3, s.y * 16 - camY - 12);
        c.quadraticCurveTo(fx - 4, fy - 3, fx, fy);
        c.stroke();
        box(c, '#d78457', fx, fy - 2, 2, 3);
        box(c, '#ffe4a0', fx, fy - 3, 2, 1);
      }
      if (s.y > 24) {
        for (let cell = Math.floor((left + 15) / 50) - 1; cell <= Math.ceil((right + 15) / 50); cell++) {
          const p = TDWorld.prism(e.seed, cell),
            xx = p.x * 16 - camX,
            yy = (p.y + 1) * 16 - camY;
          for (let j = -1; j <= 1; j++) {
            const x = xx + j * 5,
              y = yy + Math.abs(j) * 3;
            poly(c, '#619f9d', [
              [x - 3, y - 4],
              [x - 2, y - 11],
              [x + 1, y - 16],
              [x + 3, y - 12],
              [x + 2, y - 4],
            ]);
            box(c, '#cde5bd', x, y - 12, 1, 6);
          }
          box(c, '#727770', xx - 9, yy - 3, 19, 4);
        }
      }
      const px = Math.round(s.x * 16 - camX),
        py = Math.round(s.y * 16 - camY),
        step = o.moving ? Math.floor(t * (o.sprinting ? 15 : 9)) % 4 : 0;
      c.save();
      c.translate(px, py);
      if (o.sprinting) c.transform(1, 0, -0.12 * o.face, 1, 0, step === 1 ? -1 : 0);
      c.scale(1.5, 1.5);
      sprite(c, traveler, travelerPal, -6, -14 - (step === 1 ? 1 : 0), o.face < 0);
      box(c, coat.k, -3 - (step % 2), -3, 3, 3);
      box(c, coat.k, 1 + (step % 2), -3, 3, 3);
      c.restore();
      if (o.swing > 0) {
        const f = o.face || 1;
        poly(c, '#b99369', [
          [px + f * 3, py - 10],
          [px + f * 13, py - 19 + o.swing * 15],
          [px + f * 14, py - 17 + o.swing * 15],
        ]);
        box(c, '#a5bac0', px + f * 13 - 3, py - 20 + o.swing * 15, 7, 3);
      }
      const lx = px - 13 * (o.face || 1),
        ly = py - 22 + Math.round(Math.sin(t * 3) * 2);
      ellipse(c, '#f2c776', lx, ly, 3, 3);
      box(c, '#fff1aa', lx - 1, ly - 2, 3, 2);
      box(c, '#fef4cb', lx - 4, ly - 4, 2, 3);
      box(c, '#6f593f', lx + 1, ly, 1, 1);
      if (o.snail) {
        const sx = o.snail.x * 16 - camX,
          sy = o.snail.y * 16 - camY;
        sprite(c, snail, snailPal, sx - 6, sy - 7, Math.cos(t * 0.4) < 0);
      }
      const birdX = 7 + Math.sin(t * 0.19) * 2.5,
        birdY = surface(e.seed, Math.floor(birdX)) - 1 - Math.abs(Math.sin(t * 0.4)) * 1.8;
      if (birdX > left && birdX < right) {
        const x = birdX * 16 - camX,
          y = birdY * 16 - camY;
        ellipse(c, '#566f75', x, y, 4, 2);
        box(c, '#b9cbba', x - 2, y, 4, 2);
        box(c, '#4f6773', x + 2, y - 3, 3, 3);
        box(c, '#e0b879', x + 5, y - 2, 2, 1);
        poly(c, '#6e898c', [
          [x - 2, y],
          [x - 5, y - 1],
          [x - 6, y - (Math.sin(t * 8) > 0 ? 6 : 2)],
          [x + 1, y - 1],
        ]);
      }
      if (o.enemy)
        sprite(c, moth, mothPal, o.enemy.x * 16 - camX - 4, o.enemy.y * 16 - camY + Math.sin(t * 7) * 2);
      if (night + deep > 0.01) {
        const shadow = c.createRadialGradient(px, py - 9, 6, px, py - 9, 48);
        shadow.addColorStop(0, 'rgba(21,24,52,0.03)');
        shadow.addColorStop(1, 'rgba(21,24,52,' + Math.min(0.63, night * 0.53 + deep * 0.34) + ')');
        c.fillStyle = shadow;
        c.fillRect(0, 0, w, h);
        const glow = c.createRadialGradient(lx, ly, 0, lx, ly, 30);
        glow.addColorStop(0, '#ffe79355');
        glow.addColorStop(1, '#ffdc8900');
        c.fillStyle = glow;
        c.fillRect(lx - 30, ly - 30, 60, 60);
      }
      if (!o.low)
        for (let n = 0; n < (h > 210 ? 21 : 12); n++) {
          const x = (hash(e.seed, n) * w + t * 2) % w,
            y = h * 0.38 + hash(n, 39) * h * 0.2 + Math.sin(t + n) * 4;
          box(c, '#f3dc98', x, y, 1, 1);
        }
      if (TDWorld.weather(e.seed, t) === 'chuva' && deep < 0.5) {
        c.fillStyle = '#566d801c';
        c.fillRect(0, 0, w, h);
        for (let n = 0; n < (o.low ? 8 : 34); n++) {
          const rx = (hash(e.seed, n) * w - t * 21) % w,
            ry = (hash(n, 92) * h + t * 69) % h;
          box(c, '#c0d1c5', rx < 0 ? rx + w : rx, ry, 1, 3);
        }
      }
      if (deep > 0.1) {
        for (let x = left; x <= right; x++)
          for (let y = top; y <= bottom; y++) {
            if (
              e.tile(x, y) !== 4 ||
              (e.tile(x, y - 1) && e.tile(x - 1, y) && e.tile(x + 1, y) && e.tile(x, y + 1))
            )
              continue;
            const a = x * 16 - camX + 5,
              b = y * 16 - camY + 7;
            poly(c, '#8fc4bb', [
              [a - 2, b + 3],
              [a - 3, b - 1],
              [a, b - 6],
              [a + 2, b - 3],
              [a + 1, b + 2],
            ]);
            box(c, '#dcf3cf', a - 1, b - 3, 1, 4);
          }
      }
      if (o.target) {
        const { x, y, build, damage } = o.target,
          xx = x * 16 - camX,
          yy = y * 16 - camY;
        c.strokeStyle = '#fff2bc';
        if (build) {
          c.globalAlpha = 0.5;
          furniture(c, { kind: build }, xx, yy, t);
          c.globalAlpha = 1;
        }
        c.strokeRect(xx + 0.5, yy + 0.5, 15, 15);
        if (damage)
          poly(c, '#302f36', [
            [xx + 5, yy],
            [xx + 9, yy + 6],
            [xx + 6, yy + 8],
            [xx + 11, yy + 14],
            [xx + 8, yy + 8],
            [xx + 11, yy + 6],
          ]);
      }
      for (const p of o.particles || [])
        if (p.life > 0) box(c, p.color, p.x * 16 - camX, p.y * 16 - camY, 2, 2);
    }
    return {
      draw,
      aim: (x, y) => [Math.floor((x + camX) / 16), Math.floor((y + camY) / 16)],
      invalidate: () => cache.clear(),
    };
  }
  function furniture(c, o, x, y, t, on = false) {
    let k = o.kind;
    if (k === 'ninho') {
      ellipse(c, '#806546', x + 8, y + 13, 7, 3);
      box(c, '#b69663', x + 2, y + 11, 12, 2);
      const bx = x + 6 + Math.sin(t * 1.5) * 4,
        by = y + 6 + Math.sin(t * 3) * 2;
      ellipse(c, '#b78759', bx, by, 4, 3);
      box(c, '#c4ded0', bx + 1, by - 1, 2, 1);
      box(c, '#8ea8a0', bx - 5, by - 3, 3, 2);
      return;
    }
    if (k === 'fogo') {
      box(c, '#80583c', x + 2, y + 13, 12, 2);
      poly(c, '#d97c4a', [
        [x + 4, y + 13],
        [x + 5, y + 7],
        [x + 7, y + 9],
        [x + 9, y + 3 + (Math.floor(t * 7) % 3)],
        [x + 12, y + 11],
        [x + 11, y + 13],
      ]);
      box(c, '#ffdb81', x + 7, y + 10, 3, 3);
      return;
    }
    if (k === 'cama') {
      for (const i of [1, 14]) box(c, '#986b47', x + i, y + 4, 1, 12);
      poly(c, '#749d96', [
        [x + 1, y + 5],
        [x + 7, y + 8],
        [x + 14, y + 5],
        [x + 12, y + 10],
        [x + 7, y + 12],
        [x + 3, y + 10],
      ]);
      return;
    }
    if (k === 'baú') {
      box(c, '#79543c', x + 1, y + 7, 14, 9);
      box(c, '#bc9568', x + 1, y + 7, 14, 3);
      box(c, '#e1be7c', x + 7, y + 9, 3, 3);
      return;
    }
    if (k === 'porta' || k === 'parede') {
      box(c, k === 'porta' ? '#9b7350' : '#725b4c', x, y, o.open ? 3 : 16, 16);
      for (let i = 1; i < (o.open ? 3 : 16); i += 5) box(c, '#5a493f', x + i, y, 1, 16);
      if (k === 'porta' && !o.open) box(c, '#e1bf7f', x + 12, y + 8, 2, 2);
      return;
    }
    if (k === 'fio') {
      box(c, '#b48058', x, y + 12, 16, 2);
      box(c, '#d6a76c', x, y + 12, 16, 1);
      return;
    }
    if (k === 'alavanca' || k === 'sensor') {
      box(c, '#6e726b', x + 2, y + 11, 12, 5);
      if (k === 'sensor') box(c, '#a1ccc4', x + 4, y + 8, 8, 4);
      else
        poly(c, '#cf9b6a', [
          [x + 6, y + 12],
          [x + (o.open ? 12 : 3), y + 4],
          [x + (o.open ? 14 : 5), y + 4],
          [x + 8, y + 12],
        ]);
      return;
    }
    if (k === 'farol') {
      box(c, '#7d7161', x + 6, y + 3, 4, 13);
      box(c, '#785942', x + 4, y + 1, 8, 2);
      box(c, on ? '#ffe191' : '#8faaa0', x + 5, y + 3, 6, 6);
      if (on) {
        c.globalAlpha = 0.22;
        ellipse(c, '#ffe2a4', x + 8, y + 5, 14, 13);
        c.globalAlpha = 1;
      }
      return;
    }
    if (k === 'escada') {
      for (const a of [2, 12]) box(c, '#92684c', x + a, y, 2, 16);
      for (let j = 2; j < 16; j += 5) box(c, '#d2ac79', x + 3, y + j, 10, 2);
    } else if (k === 'canteiro') {
      box(c, '#815644', x, y + 12, 16, 4);
      box(c, '#c28e60', x, y + 12, 16, 1);
      if (o.planted != null) {
        const h = Math.min(11, 2 + Math.floor((9 * (t - o.planted)) / TDWorld.cropTime(o)));
        if (o.crop === 'muda') {
          box(c, '#826649', x + 7, y + 4, 2, 10);
          ellipse(c, '#719165', x + 8, y + 4, 6, 4);
          if (h >= 10) {
            ellipse(c, '#acd4ae', x + 5, y + 6, 2, 2);
            ellipse(c, '#c9ddb2', x + 10, y + 4, 2, 2);
          }
          return;
        }
        box(c, '#71924d', x + 7, y + 12 - h, 2, h);
        box(c, '#92aa5f', x + 5, y + 8, 3, 2);
        if (h >= 10) ellipse(c, '#edab79', x + 8, y + 3, 4, 3);
      }
    } else if (k === 'lampião') {
      box(c, '#725744', x + 4, y + 2, 2, 14);
      box(c, '#55483d', x + 4, y + 2, 8, 2);
      box(c, '#ffdb84', x + 9, y + 4, 5, 6);
    } else if (k === 'forno') {
      ellipse(c, '#777978', x + 8, y + 12, 8, 5);
      box(c, '#55595c', x + 2, y + 3, 5, 10);
      box(c, '#d7884c', x + 7, y + 10, 6, 4);
    } else if (k === 'janela') {
      box(c, '#906843', x, y, 16, 16);
      box(c, '#acc9b7', x + 2, y + 2, 12, 12);
      box(c, '#876543', x + 7, y + 2, 2, 12);
    } else if (k === 'telha')
      poly(c, '#ad6b4e', [
        [x, y + 16],
        [x + 8, y + 3],
        [x + 16, y + 16],
      ]);
    else if (k === 'rega') {
      box(c, '#768e83', x + 4, y + 4, 7, 12);
      box(c, '#c99d70', x + 8, y + 3, 7, 3);
      box(c, '#a6dfd4', x + 13, y + 7 + (Math.floor(t * 4) % 7), 1, 2);
    } else if (k === 'tábua') c.drawImage(atlas, 0, 80, 16, 16, x, y, 16, 16);
    else {
      box(c, '#b69064', x, y + (k === 'ponte' ? 0 : 6), 16, 3);
      if (k !== 'ponte') {
        box(c, '#715741', x + 2, y + 9, 2, 7);
        box(c, '#715741', x + 12, y + 9, 2, 7);
      }
    }
  }
  return { renderer };
})();
