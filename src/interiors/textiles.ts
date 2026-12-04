import type { Room } from "./rooms";
export function weave(
  c: CanvasRenderingContext2D,
  r: Room,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const accent = r.palette[2],
    trim = r.palette[3],
    cream = "#ffecd2",
    id = r.door;
  function line(points: number[][], color: string, width = 1) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(points[0][0], points[0][1]);
    for (const [a, b] of points.slice(1)) c.lineTo(a, b);
    c.stroke();
  }
  function oval(dx, dy, rx, ry, color) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x + dx, y + dy, rx, ry, 0, 0, Math.PI * 2);
    c.fill();
  }
  function band(n, color) {
    c.fillStyle = color;
    c.fillRect(x - w / 2 + n, y - h / 2 + n, w - 2 * n, h - 2 * n);
  }
  function diamond(px, py, n, color) {
    line(
      [
        [px - n, py],
        [px, py - n / 2],
        [px + n, py],
        [px, py + n / 2],
        [px - n, py],
      ],
      color,
    );
  }
  if (["casa1", "casa3", "casa6", "casa7"].includes(id)) {
    for (let a = -w / 2 + 3; a < w / 2; a += 4) {
      line(
        [
          [x + a, y - h / 2 - 3],
          [x + a, y + h / 2 + 3],
        ],
        cream,
      );
    }
    band(0, trim);
    band(2, cream);
    band(3, accent);
    for (const sign of [-1, 1]) {
      let dy = y + sign * (h / 2 - 7);
      line(
        [
          [x - w / 2 + 5, dy],
          [x + w / 2 - 5, dy],
        ],
        trim,
      );
      for (let dx = -w / 2 + 8; dx < w / 2 - 5; dx += 7)
        line(
          [
            [x + dx - 2, dy + sign * 2],
            [x + dx, dy],
            [x + dx + 2, dy + sign * 2],
          ],
          cream,
        );
    }
    if (id === "casa7") {
      for (let k = -1; k <= 1; k++) {
        let a = x + k * 29;
        line(
          [
            [a - 12, y + 4],
            [a - 5, y + 4],
            [a + 2, y - 3],
            [a + 12, y - 3],
          ],
          cream,
        );
        oval(k * 29 + 12, -3, 2, 2, trim);
      }
    } else
      for (let i = -1; i <= 1; i++) {
        diamond(x + (i * w) / 4, y, i === 0 ? 12 : 6, trim);
        diamond(x + (i * w) / 4, y, 3, cream);
      }
    return;
  }
  oval(1, 2, w / 2 + 2, h / 2 + 2, "#66556a55");
  oval(0, 0, w / 2, h / 2, trim);
  oval(0, 0, w / 2 - 3, h / 2 - 2, cream);
  oval(0, 0, w / 2 - 5, h / 2 - 4, accent);
  for (let n = 0; n < 48; n++) {
    let a = (n * Math.PI) / 24;
    c.fillStyle = trim;
    c.fillRect(
      Math.round(x + Math.cos(a) * (w / 2 - 9)),
      Math.round(y + Math.sin(a) * (h / 2 - 7)),
      2,
      1,
    );
  }
  if (id === "casa8") {
    for (let ring = 1; ring <= 2; ring++) {
      c.strokeStyle = ring === 1 ? cream : "#d9c3dc";
      c.beginPath();
      c.ellipse(x, y, ring * 23, ring * 10, -0.12, 0, 2 * Math.PI);
      c.stroke();
    }
    oval(0, 0, 6, 4, "#e9c496");
    oval(-27, 1, 3, 2, "#887d9f");
    oval(40, -10, 4, 3, cream);
    for (let j = 0; j < 8; j++) {
      let a = (j * Math.PI) / 4;
      let dx = Math.cos(a) * (w / 2 - 14),
        dy = Math.sin(a) * (h / 2 - 10);
      line(
        [
          [x + dx - 2, y + dy],
          [x + dx + 2, y + dy],
        ],
        cream,
      );
      line(
        [
          [x + dx, y + dy - 2],
          [x + dx, y + dy + 2],
        ],
        cream,
      );
    }
  } else if (id === "casa2" || id === "casa0") {
    for (let j = -1; j <= 1; j++) {
      let dx = j * 22;
      for (let n = 0; n < 5; n++) {
        let a = n * Math.PI * 0.4;
        oval(dx + Math.cos(a) * 4, Math.sin(a) * 2.8, 2.5, 1.9, cream);
      }
      oval(dx, 0, 2, 1.5, "#bd8d68");
    }
  } else if (id === "casa4") {
    for (let j = -1; j <= 1; j++) {
      let dx = j * 21;
      oval(dx - 3, 3, 4, 2, cream);
      line(
        [
          [x + dx, y + 3],
          [x + dx, y - 6],
          [x + dx + 5, y - 4],
        ],
        cream,
        2,
      );
    }
  } else {
    for (let n = -2; n <= 2; n++) diamond(x + n * 12, y, 4, cream);
  }
}
export function skyWindow(c: CanvasRenderingContext2D) {
  c.save();
  c.translate(320, 68);
  const points = [
    [-86, 0],
    [-86, -20],
    [-62, -32],
    [-32, -36],
    [32, -36],
    [62, -32],
    [86, -20],
    [86, 0],
  ];
  c.beginPath();
  c.moveTo(...(points[0] as [number, number]));
  for (const [x, y] of points.slice(1)) c.lineTo(x, y);
  c.closePath();
  c.strokeStyle = "#6c5877";
  c.lineWidth = 6;
  c.stroke();
  c.clip();
  const sky = c.createLinearGradient(0, -38, 0, 0);
  sky.addColorStop(0, "#46466d");
  sky.addColorStop(1, "#998bb2");
  c.fillStyle = sky;
  c.fillRect(-88, -40, 176, 45);
  for (let j = 0; j < 43; j++) {
    c.fillStyle = j % 3 ? "#d5c9de" : "#fff1c9";
    c.fillRect(-82 + ((j * 41) % 163), -33 + ((j * 19) % 30), j % 4 ? 1 : 2, 1);
  }
  c.fillStyle = "#fae6b9";
  c.beginPath();
  c.arc(39, -21, 6, 0, 7);
  c.fill();
  c.fillStyle = "#676187";
  c.beginPath();
  c.arc(42, -23, 6, 0, 7);
  c.fill();
  for (let j = 0; j < 2; j++) {
    c.fillStyle = j ? "#706981" : "#817c97";
    c.beginPath();
    c.moveTo(-87, 3);
    for (let x = -87; x < 89; x += 2)
      c.lineTo(
        x,
        -4 +
          j * 2 +
          Math.round(Math.sin(x * 0.05 + j) * 2 + Math.cos(x * 0.15) * 2),
      );
    c.lineTo(88, 4);
    c.fill();
  }
  c.strokeStyle = "#c3a894";
  c.lineWidth = 2;
  for (const x of [-59, -24, 25, 60]) {
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x * 0.86, -36);
    c.stroke();
  }
  c.fillStyle = "#d4bca8";
  c.fillRect(-90, -2, 180, 3);
  c.restore();
}
