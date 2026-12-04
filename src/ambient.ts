import { art } from "./forest";
export function ambient(c, world, id, ox, oy, t) {
  for (const a of world.wildlife) {
    const x = a.x - ox + Math.sin(t * 0.55 + a.y) * 7,
      y = a.y - oy + Math.cos(t * 0.65 + a.x) * 3;
    if (x > -20 && x < 660 && y > -20 && y < 380)
      c.drawImage(
        art["critter" + a.type + (Math.floor(t * 3 + a.x) % 3)],
        Math.round(x),
        Math.round(y),
      );
  }
  if (!["lake", "bridge"].includes(id)) return;
  for (let i = 0; i < 54; i++) {
    const x = Math.floor(ox / 80) * 80 + (i % 9) * 79 + Math.sin(i) * 14,
      y = Math.floor(oy / 70) * 70 + Math.floor(i / 9) * 68 + Math.cos(i) * 17;
    if (
      world.water(x, y) &&
      !(id === "bridge" && Math.abs(x - world.w / 2) < 32)
    ) {
      c.fillStyle = "#c9dbde";
      c.fillRect(
        Math.round(x - ox),
        Math.round(y - oy),
        5 + Math.round(Math.sin(t * 2 + i) * 3),
        1,
      );
    }
  }
  if (id === "lake" && Math.sin(t * 0.6) > 0.15)
    c.drawImage(
      art.critter20,
      world.w * 0.52 - ox,
      world.h * 0.33 - oy + Math.sin(t) * 2,
    );
}
