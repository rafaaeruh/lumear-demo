import type {Version,Progress} from '../missions/model';
export const FIRST_STONE='magic/first';
export const firstStoneSpot={region:'grove',kind:'first-stone',name:'Clareira das Lembranças',x:1536*.818,y:1152*.268};
type Curriculum={versions:Version[],released:string[],progress:Record<string,Progress>,archived?:string[],pending?:string};
// World progression includes reversible Studio completions.
const chapterLessons = 7;
export function stoneProgress(s:Curriculum|undefined){
 const required=new Set(s?.versions.filter(v=>s.released.includes(v.id)&&!s.archived?.includes(v.lesson)).map(v=>v.lesson)??[]);
 const completed=new Set(s?.versions.filter(v=>required.has(v.lesson)&&s.released.includes(v.id)&&s.progress[v.id]?.award&&!s.progress[v.id]?.award?.studioTest).map(v=>v.lesson)??[]);
 return {total:required.size,done:completed.size,ready:required.size===chapterLessons&&required.size===completed.size&&!s?.pending};
}
// The public path ends at the first control point. The hidden continuation
// uses world pixels so collision, the trail mask and the thicket agree.
export const memoryTrail=[[1105.92,564.48],[1133,551],[1153,524],[1183,511],[1205,480],[1208,449],[1231,424],[1247,394],[1239,373],[1248,347],[1257,331]];
export function inMemoryWood(x:number,y:number){
 if(((x-firstStoneSpot.x)/105)**2+((y-firstStoneSpot.y)/83)**2<1)return true;
 if(x<1109||x>1282||y<305||y>576)return false;
 for(let i=2;i<memoryTrail.length;i++){
  const [bx,by]=memoryTrail[i],[ax,ay]=memoryTrail[i-1],dx=bx-ax,dy=by-ay;
  const u=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));
  if((x-ax-u*dx)**2+(y-ay-u*dy)**2<23**2)return true;
 }
 return false;
}
export function paintStoneGarden(c:CanvasRenderingContext2D,x:number,y:number){
 c.save();c.translate(x,y);
 const glow=c.createRadialGradient(0,0,0,0,0,90);glow.addColorStop(0,'#efe3ac99');glow.addColorStop(1,'#aba78b00');
 c.fillStyle=glow;c.fillRect(-90,-90,180,180);
 for(let i=0;i<19;i++){
  const a=i*.34;if(a>1.04&&a<2.05)continue;
  const xx=Math.round(Math.cos(a)*(48+7*Math.sin(i*3))),yy=Math.round(Math.sin(a)*31+4);
  const w=4+(i*7)%9;c.fillStyle='#89818c';c.fillRect(xx,yy,w,4);
  c.fillStyle='#a7b18c';c.fillRect(xx+1,yy-2,w-2,3);
  if(i%3===0){c.fillStyle='#eddac5';c.fillRect(xx-3,yy-3,2,2)}
 }
 c.restore();
}
export function paintFirstStone(c:CanvasRenderingContext2D,x:number,y:number,ready:boolean,collected:boolean,t:number){
 c.save();c.translate(Math.round(x),Math.round(y));
 const r=(x:number,y:number,w:number,h:number,col:string)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 // Two broken uprights flank a low, weathered lintel.
 r(-33,-35,9,34,'#827b83');r(-34,-36,8,5,'#acb293');r(24,-19,8,18,'#8f8791');
 r(-22,-7,43,9,'#776e79');r(-16,-25,31,18,'#a29899');r(-19,-29,38,6,'#c7bba9');
 r(-18,-29,13,3,'#a5b385');r(6,-26,8,3,'#838a70');r(10,-24,3,11,'#8a796a');r(12,-14,5,8,'#8a796a');
 // Chips, weather stains, lichen and two forked roots break the silhouette.
 r(-15,-23,4,12,'#978b93');r(-12,-25,23,2,'#c1b4af');r(-5,-18,8,1,'#b6a9a7');r(4,-16,3,1,'#b6a9a7');
 r(12,-23,3,12,'#827780');r(-20,-7,36,2,'#c1b5aa');r(-13,-4,24,1,'#a49a9e');
 r(-6,-29,5,2,'#7c8270');r(15,-29,4,2,'#a0a68e');r(-31,-32,2,19,'#a49c9e');
 r(-31,-21,5,2,'#999b88');r(-30,-18,3,2,'#a8b38f');r(16,-9,4,2,'#8b7566');r(19,-7,4,2,'#8b7566');
 r(-30,-9,4,8,'#867260');r(-29,-3,17,3,'#998773');
 if(!collected){
  const dy=ready?Math.round(Math.sin(t*2)*2):0,cy=-51+dy;
  if(ready){for(const [radius,color] of [[28,'#f9d99912'],[21,'#f9d99920'],[15,'#f9d99930']] as const){c.fillStyle=color;c.beginPath();c.arc(0,cy,radius,0,Math.PI*2);c.fill()}}
  c.beginPath();c.moveTo(0,cy-16);c.lineTo(12,cy-3);c.lineTo(9,cy+11);c.lineTo(0,cy+17);c.lineTo(-9,cy+11);c.lineTo(-12,cy-3);c.closePath();c.fillStyle=ready?'#e8bd68':'#777184';c.fill();c.strokeStyle=ready?'#fff0c2':'#a69bb1';c.stroke();
  c.beginPath();c.moveTo(0,cy-16);c.lineTo(0,cy+17);c.lineTo(-12,cy-3);c.closePath();c.fillStyle=ready?'#fff0ba':'#9e93a8';c.fill();
  c.beginPath();c.moveTo(0,cy-16);c.lineTo(12,cy-3);c.lineTo(0,cy+3);c.closePath();c.fillStyle=ready?'#fce19b':'#8d8299';c.fill();
  if(ready)for(let i=0;i<6;i++){const a=i*Math.PI/3+t*.55,px=Math.round(Math.cos(a)*24),py=cy+Math.round(Math.sin(a)*19);r(px,py,2,2,'#fff2bf')}
 }else{r(-6,-32,12,3,'#d5bd86');r(-2,-35,4,3,'#f1dca4')}
 c.restore();
}
