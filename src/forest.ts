import {firstStoneSpot,paintStoneGarden,memoryTrail,inMemoryWood} from './edy/first-stone';
import {landscape} from "./village";
import { paintTrails } from "./trails";
import { artUrl } from "./assets";
import {choice,perches} from "./visit";
import { maps } from "./world";
import {layout} from "./routines";
import {paintMeeting} from "./routine-art";
export const art: Record<string, HTMLImageElement> = {},
  names = ["Lum", "Nilo", "Mimo", "Lia", "Orvalho", "Tuli", "Brisa", "Luma", "Bento", "Cora", "Pipo", "Amora", "Teo", "Celeste", "Guardião"];
export async function loadArt() {
  const assets = [
      ...Array.from({ length: 16 }, (_, i) => "flora" + i),
      ...Array.from(
        { length: 9 },
        (_, i) => "critter" + Math.floor(i / 3) + (i % 3),
      ),
      "arbor-left","arbor-right","vila-tree-orchard0","vila-tree-orchard1",
      ...Array.from({length:6}, (_,i)=>"vila-tree"+i),
      ...maps.village.props.map(([kind])=>String(kind)).filter(kind=>kind.startsWith("casa")),
      ...Object.keys(perches).flatMap(n=>[1,2].flatMap(v=>[0,1,2,3].map(f=>n+"-v"+v+"-"+f))),
      ...names.flatMap((n) => [0, 1, 2, 3].map((i) => n + i)),
      ...["up", "down", "left", "right"].flatMap((n) =>
        [0, 1, 2, 3].map((i) => "walk" + n + i),
      ),
      ...Array.from({ length: 6 }, (_, i) => "tree" + i),
    ];
  for(let i=0;i<assets.length;i+=12){await Promise.all(assets.slice(i,i+12).map(n=>new Promise<void>((resolve,reject)=>{
    const img=new Image();img.onload=()=>{art[n]=img;resolve()};img.onerror=()=>reject(Error("Imagem indisponível: "+n));img.src=artUrl(n);
  })))}
}
export function forest(id, visit=0, memoryOpen=false) {
  const m = maps[id],
    [w, h] = m.size,
    ground = document.createElement("canvas");
  ground.width = w;
  ground.height = h;
  let c = ground.getContext("2d")!,
    seed = w + h + id.length;
  const rand = () =>
    ((seed = (Math.imul(seed, 1664525) + 1013904223) | 0) >>> 0) / 4294967296;
  const rect = (x, y, a, b, color) => {
    c.fillStyle = color;
    c.fillRect(x | 0, y | 0, a, b);
  };
  const ellipse = (x, y, a, b, color) => {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, a, b, 0, 0, 7);
    c.fill();
  };
  const paths = m.paths.map((p) =>
    p.map(([x, y]) => [(x * w) / 100, (y * h) / 100]),
  );
  rect(0, 0, w, h, id === "village" ? "#b6c792" : id === "grove" ? "#a399bd" : "#b9b0ce");
  for (let i = 0; i < (w * h) / 450; i++) {
    let x = rand() * w,
      y = rand() * h;
    ellipse(
      x,
      y,
      4 + rand() * 19,
      2 + rand() * 5,
      (id==="village"?["#afc392","#baca99","#b9cc9d","#b2c690","#c1cf9e"]:["#b0a7c6", "#c4b9d3", "#bfb5d0", "#b4abc7", "#c7bcd5"])[i % 5],
    );
  }
  const grove=id===firstStoneSpot.region;
  if(grove&&memoryOpen)paths.push(memoryTrail);
  const touchesTrail = paintTrails(c, paths, grove?[...m.trailWidths,24]:m.trailWidths,id==="village",grove&&memoryOpen?paths.length-1:-1);
  for (let i = 0; i < (w * h) / 65; i++) {
    let x = rand() * w,
      y = rand() * h,
      on = touchesTrail(x, y);
    rect(x, y, 2 + rand() * 3, 1, on ? "#cdb8bd" : id==="village"?"#9db382":"#9e94b8");
    if (!on && i % 3 === 0) {
      rect(x + 1, y - 2, 1, 3, id==="village"?"#92ac7e":"#988bad");
      rect(x + 4, y - 1, 1, 2, id==="village"?"#a2b982":"#a498b6");
    }
    if (!on && i % 27 === 0 && !touchesTrail(x + 8, y, 11, 3, 15))
      for (let j = 0; j < 4; j++) {
        let a = x + rand() * 15,
          b = y + rand() * 10;
        rect(a, b, 1, 4, "#82948f");
        rect(
          a - 1,
          b - 1,
          4,
          2,
          ["#f5dee4", "#e3adc9", "#fbebce", "#c8dfd9", "#c2b8df"][i % 5],
        );
        rect(a, b - 2, 2, 4, "#f8decc");
      }
  }
  const river = (x) => h * 0.5 + Math.sin(x / 120) * 14;
  const water = (x, y) =>
    id === "village" ? ((x-w*.139)/60)**2+((y-h*.557+2)/24)**2<1 : id === "lake"
      ? ((x - w * 0.51) / (w * 0.252)) ** 2 +
          ((y - h * 0.5) / (h * 0.19)) ** 2 <
        1 + 0.06 * Math.sin(y / 33)
      : id === "bridge" && Math.abs(y - river(x)) < 42;
  if (id === "bridge" || id === "lake") {
    for (let x = 0; x < w; x += 2)
      for (let y = id === "lake" ? h * 0.29 : h * 0.43; y < h * 0.71; y += 2)
        if (water(x, y))
          rect(
            x,
            y,
            2,
            2,
            !water(x, y - 4) || !water(x, y + 4)
              ? "#e2dfdc"
              : !water(x, y - 9)
                ? "#8294b5"
                : "#9cb6cf",
          );
    for (let i = 0; i < 6000; i++) {
      let x = rand() * w,
        y = rand() * h;
      if (water(x, y)) rect(x, y, 3 + rand() * 10, 1, "#b7cfd9");
    }
    if (id === "bridge")
      for (let y = river(w / 2) - 49; y < river(w / 2) + 53; y += 6) {
        rect(w / 2 - 28, y, 56, 6, "#705669");
        rect(w / 2 - 27, y, 54, 5, "#c59e93");
        rect(w / 2 - 27, y, 53, 1, "#e0bfab");
      }
  }
  const entities = m.props.filter(([kind])=>kind!=="first-stone"||memoryOpen).map(([kind, x, y]) => ({
    kind,
    x: (w * x) / 100,
    y: (h * y) / 100,
  }));
  const scene=layout(id,entities,water,touchesTrail);
  entities.push(...scene.residents);
  // Raised tables are entities, not ground decoration. Blankets stay walkable.
  entities.push(...scene.meetings.filter(m=>m.activity==="inventing").map(m=>({kind:"meeting-table",x:m.x,y:m.y})));
  for (let i = 0; i < (w * h) / (id==="village"?3900:1100); i++) {
    let x = rand() * w,
      y = rand() * h;
    if (id==="village" && (entities.some(e=>Math.abs(x-e.x)<44 && Math.abs(y-e.y)<36) || scene.meetings.some(m=>Math.abs(x-m.x)<65 && Math.abs(y-m.y)<40)))continue;
    if (!(grove&&memoryOpen&&Math.hypot(x-firstStoneSpot.x,y-firstStoneSpot.y)<66) && !touchesTrail(x, y, 16, 28) && !water(x, y))
      c.drawImage(art["flora" + Math.floor(rand() * 16)], x - 16, y - 28);
  }
  for (let i = 0; i < (w * h) / 1350; i++) {
    let x = rand() * w,
      y = rand() * h;
    if (
      (grove && (inMemoryWood(x,y)||memoryOpen&&Math.abs(x-firstStoneSpot.x)<107&&y>firstStoneSpot.y-45&&y<firstStoneSpot.y+132)) ||
      scene.meetings.some(p=>Math.abs(x-p.x)<136 && y>p.y-118 && y<p.y+148) ||
      scene.residents.some(p=>Math.abs(x-p.x)<72 && y>p.y-118 && y<p.y+128) ||
      (id === "village" && m.props.some(([_,a,b])=>Math.abs(x-w*a/100)<124 && Math.abs(y-h*b/100)<164)) ||
      (id === "clearing" &&
        (x - w * 0.5) ** 2 / 130 ** 2 + (y - h * 0.84) ** 2 / 95 ** 2 < 1) ||
      [...m.actors, ...m.props].some(
        ([_, a, b]) =>
          Math.abs((a * w) / 100 - x) < 62 &&
          y > (b * h) / 100 - 82 &&
          y < (b * h) / 100 + 116,
      ) ||
      (id === "discovery" &&
        ((x - w * 0.58) / 148) ** 2 + ((y - h * 0.74) / 96) ** 2 < 1) ||
      (id === "grove" &&
        ((x - w * 0.52) / 140) ** 2 + ((y - h * 0.31) / 110) ** 2 < 1) ||
      (id === "clearing" &&
        ((x - w * 0.49) / 156) ** 2 + ((y - h * 0.53) / 110) ** 2 < 1) ||
      touchesTrail(x, y, 34, 85, 4) ||
      water(x, y) ||
      entities.some((e) => Math.abs(e.x - x) < 24 && Math.abs(e.y - y) < 21)
    )
      continue;
    let k = Math.floor(rand() * 6);
    entities.push({ kind: "tree" + k, x, y });
  }
  if(id==="village") landscape(c,entities,art,w,h);
  if(grove){
    const {x,y}=firstStoneSpot;
    for(const [dx,dy] of [[-85,-36],[-48,-66],[24,-73],[83,-51],[102,7],[-111,22],[120,57]])
      entities.push({kind:"mother",x:x+dx,y:y+dy});
    if(memoryOpen){
      // Light through the break in the canopy, baked once per map.
      for(const [xx,yy,length] of [[x-99,y-83,80],[x-82,y-85,52],[x+11,y-68,38]]){
        c.fillStyle='#fff4c610';c.beginPath();c.moveTo(xx,yy);c.lineTo(xx+5,yy);c.lineTo(xx+length*.6+13,yy+length);c.lineTo(xx+length*.6,yy+length);c.fill();
      }
      paintStoneGarden(c,x,y);
      for(let i=1;i<memoryTrail.length-1;i++){
        const [px,py]=memoryTrail[i];
        for(let j=0;j<17;j++){
          const side=j%2?1:-1,xx=px+side*(9+rand()*17),yy=py-12+24*rand();
          rect(xx,yy,2+rand()*4,2,j%4?"#aea4ac":"#9eac8c");
          if(j%8===0)rect(xx,yy-2,2,2,"#ecdbca");
        }
      }
    }else{
      for(let yy=y-84;yy<566;yy+=9)for(let xx=1107;xx<x+110;xx+=11){
        if(!inMemoryWood(xx,yy))continue;
        c.drawImage(art["flora"+Math.floor(rand()*16)],xx-12,yy-20,26,25);
        if(rand()<.07)entities.push({kind:"tree"+Math.floor(rand()*6),x:xx,y:yy});
      }
    }
  }
  if(id!=="village" && visit){

    seed=choice(visit,id);
    for(let i=0;i<450;i++){const x=rand()*w,y=rand()*h;if(!(grove&&memoryOpen&&Math.hypot(x-firstStoneSpot.x,y-firstStoneSpot.y)<65)&&!water(x,y)&&!touchesTrail(x,y,13,20))c.drawImage(art["flora"+Math.floor(rand()*16)],x-16,y-26)}
  }
  for(const meeting of scene.meetings)if(meeting.activity!=="inventing")paintMeeting(c,meeting);
  const wildlife = paths.flatMap((path, i) =>
    path
      .slice(1, -1)
      .map(([x, y], j) => ({ x: x + 25, y: y - 12, type: (i + j) % 3 })),
  );
  return {
    memoryOpen,secretBlocked:grove&&!memoryOpen?inMemoryWood:undefined,
    wildlife,
    meetings:scene.meetings,
    ground,
    entities,
    w,
    h,
    water,
    river,
    m,
    deck: id === "bridge",
    touchesTrail,
  };
}
export function prop(c, k, x, y, done) {
  const box = (a, b, w, h, color) => {
      c.fillStyle = color;
      c.fillRect(x + a, y + b, w, h);
    },
    wood = "#73586c",
    light = "#cfac9d",
    dark = "#48394f";
  if(k==="bookcart" || k==="workbench"){
    box(-17,-14,34,4,dark);box(-15,-10,4,10,wood);box(11,-10,4,10,wood);
    box(-15,-17,30,3,light);
    if(k==="bookcart"){
      for(let j=0;j<5;j++){box(-14+j*4,-28+j%2,3,11,["#82908f","#b78d91","#847a94"][j%3]);box(-14+j*4,-26,3,1,"#efcf9e")}
      box(-12,-5,22,3,light);box(8,-23,6,6,"#dcc9a8");
    }else{
      box(-13,-23,8,6,"#8998a0");box(-11,-25,4,2,dark);box(-5,-22,3,3,dark);
      box(5,-20,9,2,dark);box(12,-23,3,6,"#70818b");
    }return
  }
  if(k==="sundial"){
    box(-9,-3,18,3,wood);box(-3,-24,6,22,"#baaaa9");box(-10,-26,20,4,light);
    box(-1,-40,3,16,"#b49b72");box(-5,-35,11,4,"#d9b875");box(-2,-38,5,9,"#f1d89e");return
  }
  if(k==="mailbox"){
    box(-2,-17,4,17,wood);box(-10,-25,21,13,dark);box(-9,-24,18,10,"#b7818d");
    box(-7,-21,10,2,dark);box(7,-29,2,11,light);box(8,-29,6,4,"#e8be91");return
  }
  if(k==="magic"){
    box(-19,-5,38,5,wood);box(-16,-36,4,33,wood);box(12,-36,4,33,wood);
    box(-23,-46,46,34,dark);box(-21,-44,42,30,"#bba0b8");box(-18,-41,36,24,"#777294");
    box(-14,-37,27,2,"#9e92af");box(-5,-30,11,1,"#fff0c5");box(0,-35,1,11,"#fff0c5");box(-1,-31,3,3,"#fff2c8");box(11,-35,2,2,"#e9dbb3");
    return
  }
  if (k === "twin") {
    c.drawImage(art.tree0, x - 46, y - 98, 75, 98);
    c.drawImage(art.tree1, x - 17, y - 84, 70, 84);
    return;
  }
  if (k === "fence") {
    box(-22,-11,44,3,wood);box(-22,-6,44,2,wood);
    for(let i=-20;i<=20;i+=10){box(i,-14,5,14,"#ae8477");box(i,-14,2,12,"#e2c5a5");box(i+1,-16,3,2,"#d6b398");}
    
    return;
  }
  if (k === "notebook") {
    box(-7, -4, 14, 5, dark);
    box(-6, -6, 6, 6, "#eddbc2");
    box(1, -7, 6, 6, "#f3e4d4");
    return;
  }
  if (k === "lookout") {
    box(-20, -10, 40, 5, wood);
    box(-18, -5, 4, 5, dark);
    box(14, -5, 4, 5, dark);
    box(-19, -12, 39, 3, light);
    return;
  }
  if (k === "beacon") {
    box(-6, -3, 12, 4, wood);
    box(-4, -21, 8, 19, dark);
    box(-3, -18, 6, 11, done ? "#ffe7a3" : "#a49bad");
    box(-5, -23, 10, 3, wood);
    return;
  }
  if (k === "mother") {
    c.drawImage(art.tree1, x - 62, y - 143, 124, 143);
    return;
  }
  if (k === "sign") {
    box(-3, -31, 6, 31, dark); box(-2,-29,3,28,wood);
    box(-13, -33, 26, 11, dark);
    box(-11, -31, 22, 7, "#ead8c6");
    box(-9, -29, 18, 1, "#907863");
    box(-9, -26, 14, 1, "#907863");
    box(6, -35, 2, 4, "#f2e5a8");
    return;
  }
  if (k === "bench") {
    box(-15, -14, 30, 4, dark);
    box(-14, -13, 28, 2, light);
    box(-16, -20, 32, 4, dark);
    box(-15, -19, 30, 2, "#d8b7a0");
    box(-17,-11,34,5,dark);box(-16,-11,32,3,"#d7a779");box(-14,-9,28,1,"#af836c");box(-13, -6, 4, 6, wood);
    box(9, -10, 4, 10, wood);
    box(-12, -22, 4, 8, wood);
    box(8, -22, 4, 8, wood);
    return;
  }
  if (k === "station" || k === "shelter") {
    let w = k === "shelter" ? 56 : 35;
    box(-w / 2 + 3, -21, 4, 21, wood);
    box(w / 2 - 7, -21, 4, 21, wood);
    for (let i = 0; i < 2; i++) {
      box(-w / 2, -25 + i * 6, w, 6, dark);
      box(-w / 2 + 1, -24 + i * 6, w - 2, 4, light);
    }
    if (k === "station") {
      box(-12, -28, 14, 4, "#f7e6d3");
      box(4, -31, 8, 7, "#9ba89c");
    }
    if (k === "shelter") {
      for (let i = 0; i < 15; i++) box(-i * 2, -50 + i, i * 4 + 2, 3, wood);
    }
    return;
  }
  if (k === "lamp") {
    box(-5,-4,10,5,dark);box(-3,-28,6,25,dark);box(-2,-26,2,22,"#b38c77");
    box(-6, -32, 12, 13, dark);
    box(-4, -30, 8, 8, done ? "#ffdc93" : "#ad9bb3");
    box(-7,-33,14,3,wood);box(-5,-35,10,2,dark);box(-2,-37,4,2,wood);box(-1,-30,2,8,"#ffefc4");
    return;
  }
  box(-13, -6, 26, 6, "#857991");
  box(-10, -17, 20, 12, "#998ea6");
  box(-7, -21, 14, 6, "#ad9eb4");
  c.fillStyle = done && k === "star" ? "#ffdc93" : "#675b78";
  c.font = "14px serif";
  c.fillText(k === "star" ? "✦" : "≈", x - 6, y - 6);
}

