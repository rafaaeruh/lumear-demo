import {placeEdySpeech,type SpeechCorner} from './speech-placement';
import {artUrl} from '../assets';
import {home,type Story} from './story';
import {acting,choose,remember,type Context,type Mood} from './personality';
type Point={x:number,y:number};
type Block=(x:number,y:number)=>boolean;
type Route=(x:number,y:number,tx:number,ty:number)=>number[][];
export class Companion{
 actor={kind:'Edy',name:'Edy',x:0,y:0};visible=false;region='';behavior='IDLE';dir=0;stride=0;
 private trail:number[][]=[];private detour:number[][]=[];private delay=0;private still=0;private clock=0;private restAt=6;private sprite?:HTMLImageElement;private previous='';
 private failures=0;private gesture='caderno';private nextGesture=8;private nextRemark=35;private remarkUntil=0;
 private portrait?:HTMLImageElement;
 private speechFace=8;
 private speechCorner?:SpeechCorner;
 private caption:string[]=[];private reflection=false;private arrival=false;private travel=0;private idle=0;private lastX=0;private lastY=0;private approachUntil=0;
 private lastContext:Partial<Context>={};private nextLook=0;private reduced=false;
 context?:()=>Context;
 announced?:(text:string)=>void;
 get speaking(){return this.clock<this.remarkUntil&&this.caption.length>0}
 storyQuiet=false;
 remark(text:string,gesture:string,face=8){
  this.speechFace=face;
  this.caption=wrap(text);this.reflection=true;this.gesture=gesture;
  this.remarkUntil=this.clock+Math.max(12,6+text.length/7);
  this.approachUntil=this.remarkUntil;this.announced?.(text)
 }
 clearSpeech(){this.speechCorner=undefined;this.caption=[];this.remarkUntil=0;this.reflection=false}
 reset(){this.region='';this.visible=false;this.trail.length=0;this.detour.length=0;this.clearSpeech();this.arrival=false;this.approachUntil=0;this.nextLook=0;this.lastContext={};this.nextRemark=this.clock+35}
 surroundings(){return {...this.lastContext,idle:this.idle,travel:this.travel,arrival:this.arrival}}
 update(s:Story,region:string,p:Point,dt:number,blocked:Block,route:Route,entities?:PointKind[],event?:string,water?:Block,residents?:PointKind[]){
  const following=s.mode==='follow',base=following?p:s.waiting;
  this.visible=s.mode!=='disabled'&&(following||region===s.waiting.region);
  if(!this.visible){if(this.region)this.reset();return}
  const a=this.actor;
  if(this.region!==region||this.previous!==s.mode){
   const keep=this.region===region&&following;
   this.trail=[];this.detour=[];this.delay=0;this.failures=0;this.region=region;this.previous=s.mode;
   this.lastX=p.x;this.lastY=p.y;this.travel=0;this.idle=0;this.nextLook=0;this.clearSpeech();this.approachUntil=0;
   this.arrival=following&&!s.life.regions.includes(region);
   if(following)remember(s.life.regions,region);
   this.nextRemark=this.clock+(this.arrival?7:32);
   if(!keep){let found=false;
    for(const r of following?[32,22,12,0]:[0,8,16,32,48]){for(let i=0;i<8;i++){const x=base.x+r*Math.cos(i*Math.PI/4),y=base.y+r*Math.sin(i*Math.PI/4);if(!blocked(x,y)){a.x=x;a.y=y;found=true;break}}if(found)break}
    if(!found){this.reset();return}
   }
  }
  this.clock+=dt;this.delay-=dt;this.still+=dt;
  this.reduced=s.life.reduce;
  if(following){
   s.life.seconds+=dt;
   const step=Math.hypot(p.x-this.lastX,p.y-this.lastY);this.lastX=p.x;this.lastY=p.y;
   if(step>.02){this.travel+=step;this.idle=0}else{this.idle+=dt;if(this.idle>12)this.travel=0}
   if(this.clock>=this.nextLook){
    this.nextLook=this.clock+2;
    let nearest:PointKind,range=78;
    for(const list of [entities,residents])for(const e of list??[]){
     if(e.scene&&region!=='cidade/'+e.scene)continue;
     const d=Math.hypot(e.x-a.x,e.y-a.y);if(d<range&&scenery(e)){range=d;nearest=e}
    }
    const surprise=['passos-no-mato','olhos-na-moita','vulto-entre-troncos'].includes(event);
    if(surprise)this.approachUntil=this.clock+3;
    this.lastContext={near:nearest?scenery(nearest):'',surprise,shore:water&&[[0,0],[55,0],[-55,0],[0,55],[0,-55]].some(([dx,dy])=>water(p.x+dx,p.y+dy))};
   }
   if(!this.storyQuiet&&!this.speaking&&this.clock>=this.nextRemark&&this.context&&(!event||this.lastContext.surprise)){
    const c={...this.context(),...this.surroundings(),region};
    this.nextRemark=this.clock+(s.life.frequency==='Comunicativo'?20:48)+Math.random()*26;
    this.arrival=false;
    if(s.life.celebrate||Math.random()<(s.life.frequency==='Comunicativo'?.9:.65)){
     const v=choose(s,c,'ambient');
     if(v){this.speechFace=speechFaces[v.mood];this.caption=wrap(v.text);this.reflection=v.group==='fragment';this.remarkUntil=this.clock+(this.reflection?Math.max(12,6+v.text.length/7):Math.max(7,3+v.text.length/10));this.gesture=acting[v.mood].gesture;this.announced?.(v.text)}
    }
   }
  }
  if(this.clock>this.nextGesture&&this.clock>=this.remarkUntil){
   const choices=['manga','coçar','chão','céu','respirar','mãos','alongar','bocejar','caderno'];
   if(this.lastContext.near==='resident')choices.push('acenar','acenar');
   if(this.lastContext.near)choices.push('observar');
   this.gesture=choices[Math.floor(Math.random()*choices.length)];this.nextGesture=this.clock+8+Math.random()*12
  }
  const distance=Math.hypot(a.x-p.x,a.y-p.y);
  this.behavior=following?'FOLLOW':s.mode==='wait'?'WAIT':'IDLE';
  if(following){
   const last=this.trail.at(-1);
   if(!last||Math.hypot(last[0]-p.x,last[1]-p.y)>5){this.trail.push([p.x,p.y]);if(this.trail.length>96)this.trail.shift()}
   if(distance<16){
    // The player has doubled back to Edy. Old waypoints would pull him
    // back into the player as soon as the two feet are separated.
    this.trail.length=0;this.detour.length=0;
    // A reversal can leave both feet at exactly the same point. At a wall,
    // step sideways if there is no room to keep moving directly away.
    const dx=distance?(a.x-p.x)/distance:1,dy=distance?(a.y-p.y)/distance:0;
    for(const [x,y] of [[dx,dy],[-dy,dx],[dy,-dx],[-dx,-dy]]){
     if(x*dx+y*dy<0&&distance>0)continue;
     if(this.walk([a.x+16*x,a.y+16*y],dt*55,blocked))break
    }
   }else if(distance>(this.clock<this.approachUntil?23:33)||this.trail.length>9){
    const points=this.detour.length?this.detour:this.trail,t=points[0];
    if(t){const moved=this.walk(t,dt*(distance>84?125:this.storyQuiet?88:98),blocked);
     if(Math.hypot(a.x-t[0],a.y-t[1])<2)points.shift();
     else if(!moved&&this.delay<=0){this.delay=1.3;this.detour=route(a.x,a.y,p.x,p.y);this.trail=[];
      if(++this.failures>=3&&distance>760)this.reset()
     }else if(moved)this.failures=0
    }
   }
  }else if(s.mode==='new'&&distance>48){this.behavior='AUTO_WALK';this.walk([home.x+Math.sin(this.clock*.55)*9,home.y],dt*12,blocked)}
  if(this.still>this.restAt)this.behavior='REST';
  if(this.still>.2&&distance<48)this.face(p.x-a.x,p.y-a.y)
 }
 private face(dx:number,dy:number){this.dir=Math.abs(dx)>Math.abs(dy)?dx>0?2:1:dy>0?0:3}
 private walk(t:number[],budget:number,blocked:Block){
  const a=this.actor,dx=t[0]-a.x,dy=t[1]-a.y,d=Math.hypot(dx,dy);if(d<.1)return false;
  let moved=false;for(let amount=Math.min(d,budget);amount>.001;){const step=Math.min(1.5,amount),x=a.x+step*dx/d,y=a.y+step*dy/d;if(blocked(x,y))break;a.x=x;a.y=y;this.stride+=step;amount-=step;moved=true}
  if(moved){this.still=0;this.face(dx,dy)}return moved
 }
 draw(c:CanvasRenderingContext2D,x:number,y:number,reduce:boolean,speech=true){
  if(!this.sprite){this.sprite=new Image();this.sprite.src=artUrl('edy-walk')}
  if(!this.sprite.naturalWidth)return;
  reduce=reduce||this.reduced;
  const resting=this.behavior==='REST'||(this.storyQuiet&&this.still>.2),pose=resting&&!reduce;
  const frame=this.still<.12?Math.floor(this.stride/6)%4:resting?2:0;
  const dir=pose&&this.gesture==='observar'?1:pose&&this.gesture==='céu'?3:this.dir;
  const breath=reduce||this.still<.12?0:Math.sin(this.clock*1.9)*(resting?.85:.45);
  const dip=pose&&['chão','bocejar','sorrir'].includes(this.gesture)?1:0;
  c.drawImage(this.sprite,frame*48,dir*48,48,48,Math.round(x)-21,Math.round(y)-36+breath+dip,42,38-breath-dip);
  if(resting&&this.gesture==='caderno'){
   c.fillStyle='#c2aa84';c.fillRect(x-7,y-15,14,6);c.fillStyle='#685849';c.fillRect(x,y-15,1,6);
   c.fillRect(x-5,y-13,3,1);c.fillRect(x+2,y-12,3,1);
   if(!reduce)c.fillRect(x+Math.round(Math.sin(this.clock*4)*2),y-15,1,3)
  }
  if(pose)hands(c,x,y,this.gesture,this.clock);
  if(speech)this.drawSpeech(c,x,y);
 }
 drawSpeech(c:CanvasRenderingContext2D,x:number,y:number,player?:Point){
  if(this.speaking&&x>=-12&&x<=c.canvas.width+12&&y>=0&&y<=c.canvas.height+35){
   c.save();c.font='10px monospace';c.textAlign='left';
   const portraitSize=44,textOffset=portraitSize+10;
   const w=textOffset+Math.ceil(Math.max(...this.caption.map(t=>c.measureText(t).width)))+6;
   const h=Math.max(portraitSize+8,this.caption.length*13+8);
   const pos=placeEdySpeech(x,y,w,h,c.canvas.width,c.canvas.height,player,this.speechCorner),left=pos.x,top=pos.y;
   this.speechCorner=pos.corner;
   c.fillStyle='#191719';c.fillRect(left,top,w,h);
   if(this.reflection){c.strokeStyle='#b4a6bc';c.strokeRect(left+.5,top+.5,w-1,h-1)}
   if(!this.portrait){this.portrait=new Image();this.portrait.src=artUrl('edy-expressions')}
   if(this.portrait.naturalWidth){
    const fw=this.portrait.naturalWidth/4,fh=this.portrait.naturalHeight/3;
    c.imageSmoothingEnabled=false;
    c.drawImage(this.portrait,this.speechFace%4*fw,Math.floor(this.speechFace/4)*fh,fw,fh,left+4,top+Math.floor((h-portraitSize)/2),portraitSize,portraitSize);
   }
   c.fillStyle='#fff';
   const baseline=top+Math.floor((h-this.caption.length*13)/2)+10;
   this.caption.forEach((t,i)=>c.fillText(t,left+textOffset,baseline+i*13));c.restore();
   return pos;
  }
 }
}
// Frames of the same expression sheet used in Edy's conversations.
const speechFaces:Record<Mood,number>={gentileza:8,curiosidade:2,timidez:4,saudade:3,orgulho:9,alivio:6,cansaço:7};
type PointKind=Point&{kind:string,type?:string,activity?:string,scene?:string};
function scenery(e:PointKind){
 if(e.kind.startsWith('tree')||e.kind==='mother'||e.kind==='twin')return 'tree';
 if(e.kind.startsWith('casa')||e.kind==='building')return 'building';
 if(['table','workbench','meeting-table','counter'].includes(e.kind)||['computer','tools','reading'].includes(e.type))return 'table';
 return e.kind==='npc'||e.activity?'resident':''
}
function wrap(text:string){
 const lines=[''];for(const word of text.split(' ')){const i=lines.length-1;if(lines[i].length+word.length>38)lines.push(word);else lines[i]+=(lines[i]?' ':'')+word}return lines
}
function hands(c:CanvasRenderingContext2D,x:number,y:number,gesture:string,t:number){
 const wave=Math.round(Math.sin(t*4)),poses:Record<string,number[]>={acenar:[9,-25+wave],coçar:[5+wave,-27],manga:[-4,-16],mãos:[wave,-13],alongar:[10,-20],bocejar:[1,-23],respirar:[2,-17]};
 const tip=poses[gesture];if(!tip)return;
 c.save();c.strokeStyle='#55483e';c.lineWidth=2;c.beginPath();c.moveTo(x+4,y-19);c.lineTo(x+7,y-15);c.lineTo(x+tip[0],y+tip[1]);c.stroke();c.fillStyle='#b69e89';c.fillRect(x+tip[0]-1,y+tip[1],2,2);c.restore()
}
