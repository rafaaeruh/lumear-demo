import { groundArt, furnishing } from "./art";
import { exitHeight, roomSpawn, type Room } from "./rooms";
function inside(points: number[][], x: number, y: number) {
  let hit = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [a, b] = points[i],
      [p, q] = points[j];
    if (b > y !== q > y && x < ((p - a) * (y - b)) / (q - b) + a) hit = !hit;
  }
  return hit;
}
export function interior(r: Room, epoch: number, earned: number) {
  const stamps = new Map<string, HTMLCanvasElement>();
  const furniture = r.items.map(([type, x, y, line]) => {
    if (!stamps.has(type)) stamps.set(type, furnishing(type, r, earned));
    const sprite = stamps.get(type)!;
    const depth =
      ({bed:58,seedbed:25,pouf:12,tea:25,reading:29,computer:28,tools:28,counter:30,loom:27,yarn:25,seeds:26,stones:26,map:25,piano:26,score:22,sofa:24,chair:17,cabinet:23,keepsakes:23,shelf:18,diary:25,machine:30,scope:25,stars:25,globe:18,ladder:15,fern:12,blooms:12}[type]??20);
    return {
      kind: "furniture",
      type,
      x,
      y,
      line,
      sprite,
      half: (sprite.width - 10) / 2,
      depth,
    };
  });
  const residents = r.guests
    .filter((g) => epoch % 3 === g[4])
    .map(([kind, x, y, line, , activity], group) => ({
      kind,
      x,
      y,
      line,
      activity,
      group,
      facing: group === 0 ? 1 : -1,
    }));
  return {
    m: { name: r.name },
    w: 640,
    h: 360,
    ground: groundArt(r),
    spawn: roomSpawn(r),
    wildlife: [],
    entities: [
      ...furniture,
      ...residents,
      { kind: "room-exit", x: r.exit, y: exitHeight(r) - 4 },
    ],
    water: (x, y) =>
      !inside(r.floor, x - 5, y) ||
      !inside(r.floor, x + 5, y) ||
      !inside(r.floor, x, y + 2) ||
      !inside(r.floor, x, y - 2) ||
      furniture.some(
        (f) =>
          Math.abs(x - f.x) < f.half + 6 &&
          y > f.y - f.depth - 2 &&
          y < f.y + 6,
      ),
  };
}
