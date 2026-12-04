// Dimensions in logical pixels relative to the drawing origin at ground level.
const sizes: Record<string, [number, number, number]> = {
  "atlas":[24,47,17], "gate-inventions":[24,47,17], "gate-connections":[24,47,17], "gate-enigmas":[24,47,17], "gate-stars":[24,47,17],
  "practice-basics":[22,43,12], "practice-order":[22,43,12], "practice-repair":[22,47,12],
  "arbor-left":[31,72,10], "arbor-right":[31,72,10],
  "meeting-table":[25,31,25],
  bookcart:[17,29,17], workbench:[17,25,17], sundial:[10,40,9], mailbox:[11,30,8],
  magic:[24,49,22],
  sign: [12, 26, 8],
  bench: [18, 26, 19],
  station: [18, 32, 19],
  shelter: [29, 51, 29],
  mother: [63, 144, 14],
  twin: [54, 99, 22],
  fence: [24, 15, 24],
  notebook: [8, 8, 7],
  lookout: [21, 13, 21],
  beacon: [7, 24, 6],
  lamp: [8, 34, 6],
  stone: [14, 22, 15],
  "first-stone": [44, 100, 43],
  star: [14, 22, 15],
};
export function footprint(kind: string) {
  if(kind.startsWith("casa")) return [76,141,([50,41,46,54,44,49,65,59,54][Number(kind.slice(4))]??50)+2];
  if(kind==="fonte") return [29,33,27];
  return sizes[kind] ?? (kind.startsWith("tree") ? [34, 85, 8] : [14, 37, 8]);
}
export function obstructed(world, x: number, y: number) {
  if (world.secretBlocked?.(x,y)) return true;
  if (world.water(x, y) && !(world.deck && Math.abs(x - world.w / 2) < 23))
    return true;
  return world.entities.some(
    (e) => e.kind!=="furniture" && e.kind!=="room-exit" && Math.abs(x - e.x) < footprint(e.kind)[2] && (e.kind.startsWith("casa") ? y > e.y-46 && y < e.y+2 : e.kind==="meeting-table" ? y>e.y-14 && y<e.y+18 : ["workbench","bookcart","bench","station","shelter"].includes(e.kind) ? y>e.y-16 && y<e.y+5 : Math.abs(y - e.y) < (e.kind==="fonte"?10:5)),
  );
}
