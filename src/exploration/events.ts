import {events,type EventSpec} from './catalog';
import {vignetteSprite} from './art';
import {obstructed} from '../footprints';
import {names} from '../forest';

const weight={comum:8,incomum:3,raro:.7,excepcional:.18};
const rest={comum:100,incomum:150,raro:280,excepcional:480};
const solid=(w,x,y)=>w.blocked?w.blocked(x,y):obstructed(w,x,y);
const grounded=new Set(['cat','dog','hare','guest','shade','shadow']);
export const encounterSettings={minWait:15,maxWait:45,maxActive:1,silence:.12};
type Actor={kind:'ambient-actor';x:number;y:number;z:number;index:number};
export class Encounters{
 age=0;wait=20;recent:string[]=[];cooldown=new Map<string,number>();keepsakes=new Set<string>();
 sectors=new Set<string>();private sector='';private lastRare=-Infinity;
 current?:{spec:EventSpec;x:number;y:number;sign:number;scale:number;t:number;duration:number;actors:Actor[];anchor:any;local:any;moved:boolean};
 constructor(private random=Math.random,private catalog:EventSpec[]=events){}
 delay(){this.wait=encounterSettings.minWait+this.random()*(encounterSettings.maxWait-encounterSettings.minWait)}
 leave(){this.current=undefined;this.delay()}
 finish(){this.current=undefined;this.wait=Math.max(5,this.wait)}
 start(ctx,id?:string){
   if(!ctx||this.current||encounterSettings.maxActive<1)return false;
   const {world,ox,oy,player}=ctx;
   const width=ctx.width??640,height=ctx.height??360;
   const visible=e=>e.x>ox+12&&e.x<ox+width-12&&e.y>oy+20&&e.y<oy+height-10;
   const visibleEntities=world.entities.filter(visible);
   const sites={tree:visibleEntities.filter(e=>e.kind.startsWith('tree')),resident:visibleEntities.filter(e=>(names.includes(e.kind)||e.kind==="npc")),house:visibleEntities.filter(e=>(e.kind.startsWith('casa')||e.kind==='building'))};
   const available=this.catalog.filter(e=>(!e.districts||e.districts.includes(ctx.player.scene))&&(!e.requiresCompanion||ctx.companion)&&(!id||id===e.id)&&(!sites[e.site]||sites[e.site].length)&&
     (e.site!=='shore'||(world.hasWater||['village','bridge','lake'].includes(player.id)))&&
     (id||((e.rarity!=='excepcional'&&e.rarity!=='raro'||this.age-this.lastRare>=95)&&
       (e.id!=='luzes-no-musgo'||ctx.moisture===undefined||ctx.moisture>.25)&&!this.recent.includes(e.id)&&(this.cooldown.get(e.id)??0)<=this.age&&!this.keepsakes.has(e.id))));
   let draw=this.random()*available.reduce((v,e)=>v+weight[e.rarity],0);
   const spec=available.find(e=>(draw-=weight[e.rarity])<=0);if(!spec)return false;
   const local={...world,entities:world.entities.filter(e=>e.x>ox-130&&e.x<ox+width+130&&e.y>oy-100&&e.y<oy+height+150)};
   for(let i=0;i<26;i++){
     const anchors=sites[spec.site],anchor=anchors?.[Math.floor(this.random()*anchors.length)];
     const x=anchor?anchor.x+(this.random()-.5)*22:ox+24+this.random()*(width-48);
     const y=anchor?anchor.y+(anchor.kind==='building'?12:7)+this.random()*15:oy+22+this.random()*(height-49);
     const distance=Math.hypot(x-player.x,y-player.y);
     if(spec.id==='centelha-escondida'&&!id&&this.sectors.has(player.id+':'+Math.floor(x/160)+':'+Math.floor(y/160)))continue;
     if(distance<25||distance>330||!visible({x,y})||x<42||x>world.w-42||y<20||y>world.h-24)continue;
     if(spec.site==='shore'?!world.water(x,y):solid(local,x,y))continue;
     if(spec.site==='trail'&&!world.touchesTrail(x,y))continue;
     const sign=this.random()<.5?-1:1,scale=.72+this.random()*.45;
     const valid=spec.tracks.every(tr=>!grounded.has(tr.sprite)||tr.poses.every(([a,b],j)=>{
       const [c,d]=tr.poses[Math.max(0,j-1)],steps=Math.max(1,Math.ceil(Math.hypot(a-c,b-d)/3));
       for(let k=0;k<=steps;k++)if(solid(local,x+(c+(a-c)*k/steps)*sign*scale,y+(d+(b-d)*k/steps)*scale))return false;
       return true;
     }));
     if(!valid)continue;
     this.current={spec,x,y,sign,scale,t:0,duration:spec.seconds*(.85+this.random()*.35),anchor,local,moved:false,
       actors:spec.tracks.map((_,index)=>({kind:'ambient-actor',x,y,z:0,index}))};
     if(spec.rarity==='raro'||spec.rarity==='excepcional')this.lastRare=this.age;
     this.cooldown.set(spec.id,this.age+rest[spec.rarity]);this.recent.push(spec.id);if(this.recent.length>7)this.recent.shift();
     if(spec.sound)ctx.sound?.(260);return true;
   }
   return false;
 }
 tick(dt,ctx){
   this.age+=dt;this.wait-=dt;const a=this.current;
   if(!a){if(this.wait<=0){
     const sector=ctx.player.id+':'+Math.floor(ctx.player.x/160)+':'+Math.floor(ctx.player.y/160);
     if(this.sector!==sector){this.sector=sector;this.sectors.add(sector);if(this.sectors.size>80)this.sectors.delete(this.sectors.values().next().value)}
     this.delay();if(this.random()>=encounterSettings.silence&&!this.start(ctx))this.wait=5+this.random()*8;
   }return}
   a.t+=dt;if(a.t>=a.duration){this.finish();return}
   const {player,ox,oy}=ctx,d=Math.hypot(player.x-a.x,player.y-a.y);
   if(a.spec.react==='hide'&&d<56)a.t=Math.max(a.t,a.duration-.65);
   if(a.spec.react==='offscreen'&&!a.moved&&(a.x<ox-25||a.x>ox+(ctx.width??640)+25||a.y<oy-25||a.y>oy+(ctx.height??360)+25)){
     if(!solid(a.local,a.x+12,a.y)){a.x+=12;a.moved=true}
   }
   if((a.spec.react==='follow'||a.spec.react==='flee')&&d>1&&d<120){
     const speed=a.spec.react==='flee'?-18:d>26?12:0;
     const x=a.x+(player.x-a.x)/d*dt*speed,y=a.y+(player.y-a.y)/d*dt*speed;
     if(x>45&&x<ctx.world.w-45&&y>25&&y<ctx.world.h-25&&!solid(a.local,x,y)){a.x=x;a.y=y}
   }
   for(const actor of a.actors){
     const poses=a.spec.tracks[actor.index].poses,u=a.t/a.duration*(poses.length-1),i=Math.floor(u),f=u-i;
     const p=poses[i],q=poses[Math.min(i+1,poses.length-1)],ease=f*f*(3-2*f);
     const x=a.x+(p[0]+(q[0]-p[0])*ease)*a.scale*a.sign,y=a.y+(p[1]+(q[1]-p[1])*ease)*a.scale;
     if(!a.spec.react||!grounded.has(a.spec.tracks[actor.index].sprite)||!solid(a.local,x,y)){actor.x=x;actor.y=y}
     actor.z=(p[2]||0)+((q[2]||0)-(p[2]||0))*ease;
   }
 }
 optional(player){const a=this.current;if(!a?.spec.touch)return;const actor=a.actors[0];if(Math.hypot(player.x-actor.x,player.y-actor.y)<40)return {kind:'ambient-action',x:actor.x,y:actor.y,label:a.spec.touch[0]}}
 examine(){const a=this.current;if(!a?.spec.touch)return;if(a.spec.id==='pena-de-cobre')this.keepsakes.add(a.spec.id);const result=a.spec.touch;this.finish();return result}
 paint(c,actor:Actor,x,y,reduced){
   const a=this.current;if(!a)return;
   const kind=a.spec.tracks[actor.index].sprite,img=vignetteSprite(kind,reduced?0:Math.floor(a.t*5));if(!img)return;
   if(reduced&&actor.index>0&&a.spec.tracks.every(t=>t.sprite===kind)&&!grounded.has(kind))return;
   c.save();c.globalAlpha=Math.max(0,Math.min(1,a.t/.8,(a.duration-a.t)/.8));
   const w=kind==='guest'?30:img.width,h=kind==='guest'?34:img.height;
   c.fillStyle='#47324633';c.beginPath();c.ellipse(x,y-1,Math.max(2,w*.28),2,0,0,7);c.fill();
   c.drawImage(img,Math.round(x-w/2),Math.round(y-h-actor.z),w,h);
   if(actor.index===0&&a.spec.words){const words=a.spec.words;let msg=words[Math.min(words.length-1,Math.floor(a.t/a.duration*words.length))];
     if(a.spec.id==='lembrança-recente'&&a.t>a.duration/2&&this.recent.length>1)msg='Ainda me lembro: '+this.recent.at(-2).replaceAll('-',' ')+'.';
     if(msg){c.font='10px monospace';c.fillStyle='#352e38';c.fillRect(x-5,y-h-16,c.measureText(msg).width+8,13);c.fillStyle='#fff1d6';c.fillText(msg,x-1,y-h-6)}}
   c.restore();
 }
}
