import { Room } from "./rooms";
// Decorations sit on the back wall above each room's furnishings.
export function wallPieces(c: CanvasRenderingContext2D, r: Room) {
  const gold = "#e3b875",
    wood = "#87696a",
    paper = "#f9e8ca",
    ink = "#615263";
  function rect(x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(x | 0, y | 0, w, h);
  }
  function line(points, color, width = 1) {
    c.beginPath();
    c.moveTo(points[0][0], points[0][1]);
    for (const [x, y] of points.slice(1)) c.lineTo(x, y);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
  function oval(x, y, a, b, color) {
    c.beginPath();
    c.ellipse(x, y, a, b, 0, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
  }
  function frame(x, y, w, h, color) {
    rect(x + 2, y + 2, w, h, "#73586638");
    rect(x, y, w, h, wood);
    rect(x + 2, y + 2, w - 4, h - 4, gold);
    rect(x + 3, y + 3, w - 6, h - 6, color);
  }
  function print(x, y, w, h) {
    frame(x, y, w, h, "#98b6ad");
    oval(x + w * 0.68, y + 7, 3, 3, paper);
    for (let i = 3; i < w - 3; i++) {
      const top = Math.round(h * 0.52 + 3 * Math.sin(i / 4));
      rect(x + i, y + top, 1, h - 3 - top, "#95a989");
      const fore = Math.round(h * 0.72 + 2 * Math.cos(i / 5));
      rect(x + i, y + fore, 1, h - 3 - fore, "#728e82");
    }
  }
  function vine(x, y, length) {
    for (let j = 0; j < length; j += 3) {
      let xx = x + Math.round(Math.sin(j * 0.21) * 2);
      rect(xx, y + j, 1, 4, "#648673");
      oval(xx + (j % 2 ? 2 : -2), y + j, 3, 2, j % 2 ? "#94b283" : "#78a18a");
      if (j % 4 === 2) oval(xx + 1, y + j + 2, 2, 2, "#e7b0ab");
    }
  }
  const i = Number(r.door.slice(4));
  if (i === 0) {
    print(145, 60, 28, 21);
    print(181, 64, 17, 15);
    line(
      [
        [362, 60],
        [381, 65],
        [410, 68],
        [440, 64],
        [465, 58],
      ],
      wood,
    );
    for (let j = 0; j < 5; j++) {
      let x = 374 + j * 19,
        y = 63 + Math.round(4 * Math.sin(j * 0.8));
      rect(x, y, 9, 11, paper);
      rect(x + 1, y + 2, 7, 6, [r.palette[2], "#9cb8ac", "#aba4bf"][j % 3]);
      rect(x + 3, y - 2, 2, 4, wood);
    }
    vine(512, 48, 30);
  }
  if (i === 1) {
    print(305, 43, 23, 18);
    for (let j = 0; j < 7; j++) {
      rect(
        346 + j * 5,
        42,
        4,
        16 + (j % 3) * 3,
        [r.palette[2], gold, paper][j % 3],
      );
    }
    rect(341, 40, 44, 3, wood);
    vine(482, 37, 32);
  }
  if (i === 2) {
    for (let x = 118; x <= 520; x += 14) {
      const y = 48 + Math.round(5 * Math.sin(x / 21));
      oval(x, y, 11, 3, "#7e9d80");
      if (x % 3 === 1) vine(x, y, 18 + (x % 15));
    }
    for (const x of [242, 392]) {
      line(
        [
          [x, 38],
          [x - 8, 65],
          [x + 8, 65],
          [x, 38],
        ],
        wood,
      );
      oval(x, 65, 9, 5, "#bd967c");
      vine(x - 5, 61, 22);
      vine(x + 3, 61, 14);
    }
  }
  if (i === 3) {
    frame(156, 53, 68, 29, paper);
    for (let j = 0; j < 4; j++) {
      let x = 165 + 15 * j;
      oval(x, 65, 4, 3, [gold, r.palette[2], "#8eaba7", "#cb98a0"][j]);
      rect(x - 3, 73, 7, 1, wood);
    }
    print(375, 55, 23, 17);
  }
  if (i === 4) {
    frame(294, 46, 59, 27, paper);
    for (let j = 0; j < 5; j++) rect(300, 53 + j * 3, 47, 1, "#cab999");
    for (let j = 0; j < 6; j++) {
      let x = 304 + j * 7,
        y = 62 - (j % 3) * 2;
      oval(x, y, 2, 1, ink);
      rect(x + 1, y - 7, 1, 7, ink);
    }
  }
  if (i === 5) {
    frame(267, 59, 79, 29, "#5e7771");
    for (let j = 0; j < 3; j++) {
      rect(276, 67 + j * 5, 15 - j * 3, 1, paper);
      rect(295, 67 + j * 5, 4, 1, gold);
    }
    oval(327, 73, 9, 7, paper);
    oval(327, 72, 7, 5, "#bc8b76");
    vine(512, 37, 26);
  }
  if (i === 6) {
    rect(369, 48, 56, 2, wood);
    for (let j = 0; j < 5; j++) {
      const x = 373 + j * 11,
        y = 51 + (j % 3) * 4;
      line(
        [
          [x, 49],
          [x, y + 8],
        ],
        gold,
      );
      oval(x, y + 10, 3, 3, [gold, paper, r.palette[2]][j % 3]);
    }
    print(112, 44, 21, 17);
  }
  if (i === 7) {
    frame(253, 50, 72, 34, "#809ba8");
    line(
      [
        [260, 74],
        [269, 58],
        [292, 70],
        [303, 59],
        [317, 62],
      ],
      paper,
    );
    for (const x of [267, 291, 303]) oval(x, 66, 3, 3, gold);
    rect(369, 54, 39, 3, wood);
    for (let j = 0; j < 4; j++) {
      rect(371 + j * 9, 48, 7, 6, [gold, r.palette[2], paper][j % 3]);
    }
  }
  if (i === 8) {
    for (let j = 0; j < 2; j++) {
      let x = 172 + 278 * j,
        y = 65;
      line(
        [
          [x - 10, y + 11],
          [x, y],
          [x + 7, y + 5],
          [x + 15, y - 4],
        ],
        "#e6d4da",
      );
      for (const [dx, dy] of [
        [-10, 11],
        [0, 0],
        [7, 5],
        [15, -4],
      ]) {
        rect(x + dx - 2, y + dy, 5, 1, paper);
        rect(x + dx, y + dy - 2, 1, 5, paper);
      }
    }
  }
}
