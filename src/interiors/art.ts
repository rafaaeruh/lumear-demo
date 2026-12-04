import { weave, skyWindow } from "./textiles";
import { wallPieces } from "./wall-art";
import { exitHeight, type Room } from "./rooms";
const ink = "#594858",
  wood = "#9e7269",
  honey = "#d9ad88",
  light = "#ffebc9",
  leaf = "#67957e";
function pen(c: CanvasRenderingContext2D) {
  const rect = (x, y, w, h, color) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const box = (x, y, w, h, color) => {
    rect(x, y, w, h, ink);
    rect(x + 1, y + 1, w - 2, h - 2, color);
  };
  const line = (p, color, width = 1) => {
    c.beginPath();
    c.moveTo(...(p[0] as [number, number]));
    for (const [x, y] of p.slice(1)) c.lineTo(x, y);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  };
  const poly = (p, color) => {
    line([...p, p[0]], ink, 2);
    c.fillStyle = color;
    c.fill();
  };
  const oval = (x, y, rx, ry, color) => {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    c.fill();
  };
  const star = (x, y, n, color) => {
    rect(x - n, y, n * 2 + 1, 1, color);
    rect(x, y - n, 1, n * 2 + 1, color);
    rect(x - 1, y - 1, 3, 3, color);
  };
  return { rect, box, line, poly, oval, star };
}
export function groundArt(r: Room) {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 360;
  const c = canvas.getContext("2d")!,
    { rect, box, poly, line, oval, star } = pen(c);
  const [wall, floor, accent, trim] = r.palette,
    sky = r.door === "casa8";
  const back = c.createRadialGradient(320, 176, 85, 320, 176, 340);
  back.addColorStop(0, trim);
  back.addColorStop(1, "#302b40");
  c.fillStyle = back;
  c.fillRect(0, 0, 640, 360);
  // The raised cutaway follows the actual walkable polygon, including alcoves.
  poly(
    r.floor.map(([x, y]) => [x + 3, y + 13]),
    "#44394a",
  );
  poly(
    r.floor.map(([x, y]) => [x, y + 8]),
    trim,
  );
  poly(r.floor, floor);
  c.save();
  c.clip();
  for (let row = 0; row < 24; row++) {
    let y = row * 13;
    rect(0, y, 640, 1, "#745b682b");
    rect(0, y + 1, 640, 1, "#fff2c145");
    for (let x = ((row * 37) % 73) - 73; x < 640; x += 73) {
      rect(x, y + 1, 1, 12, "#745b6838");
      rect(x + 8, y + 5, 17 + (row % 3) * 5, 1, "#ffefd526");
      rect(x + 43, y + 9, 8, 1, "#735d6c20");
    }
  }
  for (const wx of r.windows) {
    const glow = c.createLinearGradient(wx, 110, wx + 35, 241);
    glow.addColorStop(0, sky ? "#e1d9ff55" : "#fff1c968");
    glow.addColorStop(1, "#fff1c900");
    c.fillStyle = glow;
    c.beginPath();
    c.moveTo(wx - 18, 109);
    c.lineTo(wx + 18, 109);
    c.lineTo(wx + 76, 232);
    c.lineTo(wx + 17, 241);
    c.fill();
  }
  for (const [x, y, w, h] of r.rugs) weave(c, r, x, y, w, h);
  c.restore();
  for (let i = 0; i < r.floor.length; i++) {
    const [x, y] = r.floor[i],
      [a, b] = r.floor[(i + 1) % r.floor.length];
    if (a <= x && (a !== x || b >= y || i === r.floor.length - 1)) continue;
    poly(
      [
        [x, y],
        [x, y - 66],
        [a, b - 66],
        [a, b],
      ],
      wall,
    );
    c.save();
    c.clip();
    for (let col = x + 5; col < a; col += 10) {
      rect(col, 0, 1, 190, "#fff4da35");
      for (let j = 0; j < 10; j++)
        rect(col + 3, j * 12 + (col % 3), 2, 2, "#946d7a21");
    }
    for (const off of [0, 4, 17, 63])
      line(
        [
          [x, y - off],
          [a, b - off],
        ],
        off === 17 ? trim : wood,
        off === 0 ? 5 : 2,
      );
    for (let col = x + 6; col < a; col += 16) {
      const base = y + ((b - y) * (col - x)) / (a - x);
      rect(col, Math.round(base) - 14, 2, 11, "#966c723a");
    }
    c.restore();
  }
  if (sky) skyWindow(c);
  for (const wx of sky ? [] : r.windows) {
    let base = 120;
    for (let i = 0; i < r.floor.length; i++) {
      let [x, y] = r.floor[i],
        [a, b] = r.floor[(i + 1) % r.floor.length];
      if (a > x && wx >= x && wx <= a) {
        base = y + ((b - y) * (wx - x)) / (a - x);
        break;
      }
    }
    c.save();
    c.translate(wx, Math.round(base) - 23);
    box(-23, -36, 46, 37, wood);
    box(-20, -33, 40, 31, sky ? "#54577e" : "#99c6c2");
    {
      oval(9, -25, 5, 5, "#ffdf99");
      for (let i = 0; i < 5; i++)
        oval(
          -13 + i * 7,
          -7 - (i % 2) * 2,
          7,
          4,
          i % 2 ? "#9ab493" : "#86a58d",
        );
    }
    rect(-1, -32, 2, 29, honey);
    rect(-19, -17, 38, 2, honey);
    box(-26, -2, 52, 5, honey);
    for (const sign of [-1, 1]) {
      poly(
        [
          [sign * 22, -37],
          [sign * 10, -37],
          [sign * 17, -21],
          [sign * 21, -20],
          [sign * 16, -4],
          [sign * 23, -4],
        ],
        accent,
      );
      rect(sign * 20 - 1, -21, 4, 2, light);
    }
    c.restore();
  }
  wallPieces(c, r);
  const last = exitHeight(r);
  box(r.exit - 22, last - 2, 44, 9, wood);
  rect(r.exit - 20, last, 40, 2, honey);
  for (let k = 0; k < 3; k++)
    line(
      [
        [r.exit - 5 + k, last - 8],
        [r.exit + k, last - 5],
        [r.exit + 5 + k, last - 8],
      ],
      light,
    );
  return canvas;
}
const sizes: Record<string, number[]> = {
  chair: [22, 30],
  bed: [48, 67],
  shelf: [75, 70],
  diary: [62, 50],
  keepsakes: [57, 40],
  fern: [32, 45],
  pouf: [27, 15],
  loom: [61, 53],
  yarn: [45, 30],
  seedbed: [76, 41],
  blooms: [42, 42],
  seeds: [65, 39],
  stones: [62, 39],
  map: [61, 38],
  cabinet: [39, 46],
  globe: [36, 45],
  piano: [69, 52],
  score: [49, 50],
  sofa: [68, 37],
  counter: [95, 54],
  tea: [44, 36],
  ladder: [23, 49],
  reading: [70, 50],
  computer: [68, 53],
  tools: [80, 53],
  machine: [62, 58],
  scope: [68, 65],
  stars: [60, 52],
};
export function furnishing(type: string, r: Room, earned: number) {
  const [w, h] = sizes[type],
    canvas = document.createElement("canvas");
  canvas.width = w + 10;
  canvas.height = h + 8;
  const c = canvas.getContext("2d")!,
    { rect, box, poly, line, oval, star } = pen(c);
  c.translate(Math.floor(canvas.width / 2), canvas.height - 4);
  const accent = r.palette[2],
    trim = r.palette[3],
    pink = "#de929f",
    blue = "#82aab6",
    gold = "#ecc17d";
  const l = -Math.floor(w / 2);
  oval(2, -1, w / 2, 4, "#56435434");
  const table = (width = w, top = -23) => {
    let x = -Math.floor(width / 2);
    for (const a of [x + 3, -x - 8]) {
      box(a, top + 5, 5, -top - 5, wood);
      rect(a + 1, top + 8, 1, -top - 10, honey);
    }
    box(x, top + 3, width, 9, wood);
    box(x, top - 3, width, 9, honey);
    rect(x + 2, top - 1, width - 4, 1, light);
  };
  const book = (x, y, color) => {
    poly(
      [
        [x - 10, y - 6],
        [x - 2, y - 5],
        [x, y - 3],
        [x + 2, y - 5],
        [x + 10, y - 6],
        [x + 10, y + 2],
        [x + 2, y + 3],
        [x, y + 5],
        [x - 9, y + 2],
      ],
      color,
    );
    rect(x, y - 3, 1, 7, wood);
    for (let i = 0; i < 2; i++) {
      rect(x - 7, y - 3 + i * 2, 4, 1, honey);
      rect(x + 3, y - 3 + i * 2, 5, 1, honey);
    }
  };
  const pot = (x, y) => {
    poly(
      [
        [x - 7, y - 9],
        [x + 7, y - 9],
        [x + 5, y],
        [x - 4, y],
      ],
      "#c58d79",
    );
    box(x - 8, y - 11, 17, 4, honey);
  };
  const plant = (x, y, n, flowers) => {
    for (let j = 0; j < n; j++) {
      let dx = Math.round(Math.sin(j * 2.4) * 11),
        dy = -15 - ((j * 7) % 19);
      line(
        [
          [x, y - 7],
          [x + dx, y + dy],
        ],
        leaf,
        2,
      );
      oval(x + dx - 2, y + dy + 3, 4, 2, j % 2 ? "#91b383" : leaf);
      if (flowers) {
        for (let k = 0; k < 4; k++)
          oval(
            x + dx + Math.round(Math.cos(k * 1.57) * 2),
            y + dy + Math.round(Math.sin(k * 1.57) * 2),
            2,
            2,
            [pink, light, accent][j % 3],
          );
        rect(x + dx, y + dy, 2, 2, gold);
      }
    }
  };
  const lamp = (x, y) => {
    box(x - 3, y - 2, 7, 3, wood);
    rect(x, y - 15, 2, 14, ink);
    poly(
      [
        [x - 4, y - 21],
        [x + 5, y - 21],
        [x + 9, y - 13],
        [x - 8, y - 13],
      ],
      gold,
    );
    rect(x - 3, y - 19, 4, 5, light);
  };
  switch (type) {
    case "chair":
      for (const dx of [-8, 5]) {
        box(dx, -27, 4, 27, wood);
        rect(dx + 1, -3, 2, 3, ink);
      }
      box(-9, -27, 18, 10, honey);
      rect(-6, -24, 12, 2, light);
      box(-10, -13, 21, 9, trim);
      rect(-8, -12, 17, 4, accent);
      break;
    case "bed":
      box(l, -61, w, 59, wood);
      box(l + 3, -57, w - 6, 51, light);
      box(l + 6, -54, w - 12, 15, "#ffeadc");
      rect(l + 8, -52, w - 18, 2, "#fff6de");
      box(l + 1, -37, w - 2, 33, accent);
      rect(l + 3, -34, 2, 27, "#ffffff35");
      rect(-l - 5, -34, 3, 27, "#61475830");
      rect(l + 2, -35, w - 4, 5, trim);
      for (let y = -25; y < -7; y += 10)
        for (let x = l + 8; x < -l - 3; x += 11) star(x, y, 2, light);
      for (const x of [l, -l - 5]) {
        box(x, -61, 5, 9, honey);
        box(x, -12, 5, 12, wood);
      }
      break;
    case "shelf":
      box(l, -65, w, 63, wood);
      box(l + 4, -60, w - 8, 54, "#735762");
      for (let j = 0; j < 3; j++) {
        let y = -46 + j * 18;
        for (let i = 0; i < 11; i++) {
          let x = l + 6 + i * 6,
            bh = 9 + ((i * 7 + j * 3) % 7);
          box(
            x,
            y - bh,
            5,
            bh,
            [accent, blue, honey, pink, leaf][(i + 2 * j) % 5],
          );
          rect(x + 1, y - 4, 3, 1, light);
        }
        box(l + 1, y, w - 2, 4, honey);
      }
      box(l - 1, -68, w + 2, 5, honey);
      break;
    case "fern":
    case "blooms":
      plant(0, -2, 12, type === "blooms");
      pot(0, -1);
      break;
    case "pouf":
      oval(0, -5, 13, 6, trim);
      oval(0, -8, 13, 6, accent);
      line(
        [
          [-9, -9],
          [-4, -11],
          [4, -11],
        ],
        light,
      );
      rect(0, -8, 2, 1, trim);
      for (const dx of [-7, 7])
        line(
          [
            [dx - 1, -7],
            [dx, -8],
            [dx + 1, -7],
          ],
          light,
        );
      break;
    case "sofa":
      box(l, -34, w, 24, trim);
      box(l + 3, -31, w - 6, 17, accent);
      box(l + 3, -16, w - 6, 12, accent);
      for (const dx of [-21, 21]) {
        poly(
          [
            [dx - 7, -22],
            [dx - 4, -31],
            [dx + 6, -29],
            [dx + 5, -20],
          ],
          light,
        );
        rect(dx, -26, 2, 2, accent);
      }
      rect(0, -27, 1, 18, trim);
      for (const x of [l, -l - 8]) {
        box(x, -20, 8, 17, trim);
        rect(x + 2, -3, 4, 3, wood);
      }
      break;
    case "cabinet":
    case "keepsakes":
      box(l, -27, w, 25, wood);
      box(l + 3, -23, w - 6, 8, honey);
      box(l + 3, -14, w - 6, 8, honey);
      rect(-3, -20, 6, 2, ink);
      rect(-3, -11, 6, 2, ink);
      box(l - 1, -30, w + 2, 5, honey);
      if (type === "keepsakes") {
        for (let i = 0; i < Math.min(earned, 4); i++)
          star(l + 8 + i * 12, -34, 4, gold);
      } else {
        book(0, -33, light);
      }
      break;
    case "loom":
      for (const x of [l + 4, -l - 9]) box(x, -49, 5, 49, wood);
      box(l, -47, w, 6, honey);
      box(l, -13, w, 5, honey);
      for (let i = l + 10; i < -l - 6; i += 3) rect(i, -41, 1, 28, light);
      for (let j = 0; j < 13; j++)
        rect(
          l + 9,
          -28 + j,
          w - 18,
          1,
          [accent, trim, light, blue][Math.floor(j / 3) % 4],
        );
      break;
    case "seedbed":
      box(l, -15, w, 14, wood);
      rect(l + 3, -13, w - 6, 7, "#785d5d");
      for (let j = 0; j < 4; j++) plant(l + 11 + j * 18, -7, 4, true);
      box(l, -6, w, 5, honey);
      break;
    case "scope":
      line(
        [
          [-17, -1],
          [0, -39],
          [17, -1],
        ],
        wood,
        4,
      );
      line(
        [
          [0, -37],
          [0, -3],
        ],
        ink,
        3,
      );
      poly(
        [
          [-25, -31],
          [-28, -37],
          [20, -61],
          [26, -51],
        ],
        blue,
      );
      line(
        [
          [-22, -35],
          [19, -55],
        ],
        light,
        2,
      );
      line(
        [
          [17, -61],
          [23, -50],
        ],
        gold,
        5,
      );
      line(
        [
          [-28, -38],
          [-24, -30],
        ],
        trim,
        4,
      );
      for (let i = 0; i < 3; i++)
        line(
          [
            [-10 + i * 8, -46 - i * 4],
            [-7 + i * 8, -39 - i * 4],
          ],
          gold,
          2,
        );
      oval(0, -37, 5, 4, gold);
      break;
    case "ladder":
      for (const x of [-9, 6])
        line(
          [
            [x, -1],
            [x + 4, -46],
          ],
          wood,
          3,
        );
      for (let j = 0; j < 5; j++) rect(-8 + j, -7 - j * 8, 15, 3, honey);
      break;
    case "globe":
      rect(-2, -22, 4, 19, honey);
      box(-10, -4, 21, 4, wood);
      oval(0, -27, 15, 15, gold);
      oval(0, -28, 12, 12, blue);
      poly(
        [
          [-8, -35],
          [-2, -36],
          [3, -32],
          [0, -27],
          [-6, -28],
        ],
        leaf,
      );
      oval(6, -23, 4, 3, leaf);
      break;
    case "stars":
      box(l, -49, w, 39, honey);
      box(l + 3, -46, w - 6, 33, "#555879");
      line(
        [
          [-20, -27],
          [-10, -34],
          [-1, -25],
          [12, -36],
          [19, -32],
        ],
        blue,
      );
      for (const [x, y] of [
        [-20, -27],
        [-10, -34],
        [-1, -25],
        [12, -36],
        [19, -32],
      ])
        star(x, y, 2, light);
      for (const x of [-18, 16]) box(x, -10, 4, 10, wood);
      break;
    case "piano":
      table(w, -17);
      box(l, -47, w, 27, wood);
      box(l + 4, -43, w - 8, 19, honey);
      book(0, -34, light);
      box(l, -22, w, 9, light);
      for (let i = l + 4; i < -l - 3; i += 4) {
        rect(i, -21, 1, 7, ink);
        if (i % 3) rect(i, -21, 2, 4, ink);
      }
      break;
    default:
      table(w, type === "counter" ? -30 : -21);
      switch (type) {
        case "diary":
          book(0, -27, "#fff3ce");
          rect(2, -26, 2, 9, pink);
          lamp(20, -25);
          break;
        case "reading":
        case "score":
          book(-7, -26, light);
          lamp(18, -25);
          break;
        case "computer":
          box(-22, -49, 32, 24, honey);
          box(-19, -46, 26, 17, "#4d706c");
          rect(-16, -42, 12, 2, "#c0e7ab");
          rect(-16, -37, 6, 1, light);
          box(-16, -26, 27, 4, blue);
          rect(16, -31, 8, 7, wood);
          break;
        case "tools":
          box(l + 2, -50, w - 4, 24, wood);
          for (let i = 0; i < 7; i++) {
            let x = l + 8 + i * 10;
            rect(x, -45, 2, 10, light);
            box(x - 1, -38, 4, 8, i % 2 ? blue : gold);
          }
          book(-7, -26, light);
          break;
        case "machine":
          box(-18, -39, 32, 14, blue);
          oval(-5, -39, 10, 8, honey);
          oval(-5, -39, 6, 5, trim);
          rect(11, -49, 3, 23, wood);
          for (let j = 0; j < 4; j++) {
            c.save();
            c.translate(12, -46);
            c.rotate((j * Math.PI) / 2);
            poly(
              [
                [0, 0],
                [2, -11],
                [8, -9],
              ],
              j % 2 ? accent : gold,
            );
            c.restore();
          }
          break;
        case "yarn":
          for (let i = 0; i < 3; i++) {
            let x = -12 + i * 12;
            oval(x, -28, 7, 6, [accent, pink, gold][i]);
            line(
              [
                [x - 4, -31],
                [x, -27],
                [x + 4, -25],
              ],
              light,
            );
          }
          break;
        case "stones":
          for (let i = 0; i < 5; i++) {
            let x = l + 9 + i * 11;
            poly(
              [
                [x - 5, -26],
                [x - 4, -31],
                [x, -36 + (i % 3) * 2],
                [x + 5, -32],
                [x + 4, -26],
              ],
              [blue, accent, gold, pink, leaf][i],
            );
            rect(x - 2, -32, 2, 3, light);
          }
          break;
        case "map":
          poly(
            [
              [-21, -31],
              [-10, -34],
              [1, -30],
              [19, -33],
              [21, -23],
              [7, -21],
              [-9, -24],
              [-20, -21],
            ],
            light,
          );
          line(
            [
              [-16, -27],
              [-10, -29],
              [2, -25],
              [12, -29],
            ],
            leaf,
          );
          rect(10, -30, 4, 2, pink);
          break;
        case "seeds":
          for (let i = 0; i < 3; i++) {
            box(-23 + i * 12, -34, 10, 10, light);
            rect(-20 + i * 12, -32, 4, 4, [pink, leaf, gold][i]);
          }
          pot(22, -24);
          break;
        case "counter":
          box(l, -27, w, 24, honey);
          for (let x = l + 4; x < -l - 4; x += 12) rect(x, -24, 2, 18, wood);
          oval(-13, -34, 15, 4, light);
          box(-26, -44, 27, 10, pink);
          oval(-13, -44, 13, 4, light);
          for (let i = 0; i < 3; i++) oval(-21 + i * 8, -47, 2, 2, pink);
          lamp(31, -33);
          break;
        case "tea":
          oval(-6, -25, 9, 3, light);
          box(-12, -32, 11, 7, accent);
          oval(0, -29, 3, 3, trim);
          rect(-10, -32, 7, 2, wood);
          oval(12, -26, 5, 3, gold);
          break;
      }
  }
  return canvas;
}
