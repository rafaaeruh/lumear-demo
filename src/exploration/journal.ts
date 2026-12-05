import {active,currentProgress,state} from '../missions/repo';
import {next,complete,destinationResidents,destinationReference,destinationLabel} from '../missions/model';
import {sheet,node,button} from '../missions/ui';
import {maps} from '../world';
import {regionOf,routineEpoch} from '../routines';
import {byId,rooms} from '../interiors/rooms';
import {art,names,prop} from '../forest';
import {artUrl} from '../assets';
import {paintLearningStation} from '../station-art';

export function journalEntry(){
 const v=active();if(!v)return;
 const p=currentProgress(v.id),activities=v.blueprint?.lesson.activities;
 const activity=activities?.find(a=>!a.optional&&!p.activities?.[a.id]?.completed&&a.prerequisites.every(id=>p.activities?.[id]?.completed));
 const npc=v.npcs.find(n=>n.required&&!complete(p,n));
 const station=p.status==='completed'?'':activities?activity?.station:!p.guide?'npc:Lum':!p.lastRead?'magic':npc?'npc:'+npc.name:'';
 const steps=activities?activities.map(a=>({name:a.title+(a.optional?' · opcional':''),done:!!p.activities?.[a.id]?.completed})):
 [{name:'Receber a missão de Lum',done:p.guide},{name:'Consultar a Tela Mágica',done:!!p.lastRead},...v.npcs.map(n=>({name:n.name+(n.required?'':' · opcional'),done:complete(p,n)}))];
 return {v,p,station,steps,activity};
}
type Spot={region:string;kind:string;x:number;y:number;name:string};
// Resolving a region must not generate a map or calculate resident coordinates.
function stationLocation(station:string|undefined){
 if(!station)return;
 const kind=station.replace(/^npc:/,''),person=station.startsWith('npc:');
 const room=person?rooms.find(r=>r.guests.some(([n,,,,slot])=>n===kind&&routineEpoch('village')%3===slot)):undefined;
 const region=room?.id||(person?(regionOf(kind)||(maps.village.actors.some(([name])=>name===kind)?'village':undefined)):Object.keys(maps).find(k=>maps[k].props.some(([n])=>n===kind)));
 return {kind,person,room,region};
}
export function findSpot(station:string,here:string,world):Spot|undefined{
 const location=stationLocation(station);if(!location)return;
 const {kind,person,room,region}=location;
 if(!region)return;
 const live=here===region&&world?.entities.find(e=>e.kind===kind);
 const m=maps[region],row=m?.props.find(([n])=>n===kind);
 const guest=room?.guests.find(([n])=>n===kind);
 const pos=live||(guest?{x:guest[1],y:guest[2]}:person&&m?destinationResidents(region).find(e=>e.kind===kind):row?{x:row[1]*m.size[0]/100,y:row[2]*m.size[1]/100}:null);
 if(!pos)return;
 return {region,kind,x:pos.x,y:pos.y,name:person?kind:kind==='magic'?'Tela Mágica':destinationLabel(kind).split(' · ')[0]};
}
const regionName=id=>maps[id]?.name||byId[id]?.name||id;
export function missionRegion(station:string,here:string,world){
 const region=stationLocation(station)?.region;
 if(!region)return '';
 return byId[region]?maps.village.name:regionName(region);
}
const directions={north:'norte',south:'sul',east:'leste',west:'oeste'};
function regionRoute(start,end){
 const queue=[[start]],seen=new Set([start]);
 for(const path of queue){const last=path.at(-1);if(last===end)return path;
 for(const k of Object.keys(directions)){const n=maps[last]?.[k];if(n&&!seen.has(n)){seen.add(n);queue.push([...path,n])}}}
 return [];
}
export function waypoint(here,world,spot:Spot){
 if(here===spot.region)return world.entities.find(e=>e.kind===spot.kind)||spot;
 if(byId[here])return world.entities.find(e=>e.kind==='room-exit');
 const goal=byId[spot.region]?'village':spot.region;
 if(here===goal){const kind=byId[spot.region]?.door||'Guardião';return world.entities.find(e=>e.kind===kind)}
 const route=regionRoute(here,goal),map=maps[here];if(!map||route.length<2)return;
 const d=Object.keys(directions).find(k=>map[k]===route[1]);
 const end=map.paths.flat().find(([x,y])=>d==='north'?y===0:d==='south'?y===100:d==='west'?x===0:x===100);
 return end?{x:end[0]*world.w/100,y:end[1]*world.h/100}:undefined;
}
function destinationPicture(world,spot){
 const cv=node('canvas');cv.width=180;cv.height=98;cv.setAttribute('aria-label',spot.name);cv.setAttribute('role','img');
 const c=cv.getContext('2d')!;c.translate(90-spot.x,68-spot.y);c.drawImage(world.ground,0,0);
 for(const e of world.entities.filter(e=>Math.abs(e.x-spot.x)<145&&Math.abs(e.y-spot.y)<125).sort((a,b)=>a.y-b.y)){
  if(e.sprite&&typeof e.sprite!=='string'){const w=e.w||e.sprite.width,h=e.h||e.sprite.height;c.drawImage(e.sprite,e.x-w/2,e.y-h+4,w,h)}
  else if(art[e.kind])c.drawImage(art[e.kind],e.x-48,e.y-108);
  else if(names.includes(e.kind)&&art[e.kind+'0'])c.drawImage(art[e.kind+'0'],e.x-17,e.y-36,34,37);
  else if(e.kind.startsWith('practice-')||e.kind==='magic')paintLearningStation(c,e.kind,e.x,e.y);
  else if(e.kind!=='room-exit')prop(c,e.kind,e.x,e.y,false);
 }
 return cv;
}
export function openJournal(player,world,getWorld,onMark,close){
 const entry=journalEntry();if(!entry){close();return}
 const {v,p,station,steps,activity}=entry,location=stationLocation(station);
 const d=sheet('Diário da missão',close,'field-journal');
 d.body.append(node('small','CAPÍTULO '+(state.order.indexOf(v.lesson)+1)+' · '+v.module),node('h3',v.title),node('p',v.objective),node('h4','O próximo passo'),node('p',next(v,p)));
 if(activity)d.body.append(node('p',activity.instructions));
 if(location?.region){
   d.body.append(node('p','Região: '+regionName(location.region)));
   // The illustration is optional. Never construct another world from the journal.
   try{
     const {kind,region,person}=location;
     if(person&&art[kind+'0']){
       const pic=node('img');
       pic.src=artUrl('portrait-'+kind+'0');
       pic.alt=kind;pic.className='journal-face';d.body.prepend(pic);
     }else{
       const local=region===player.id?world:getWorld(region);
       const entity=local?.entities?.find(e=>e.kind===kind);
       if(local?.ground&&entity)d.body.prepend(destinationPicture(local,{region,kind,x:entity.x,y:entity.y,name:destinationLabel(station)}));
     }
   }catch(error){console.warn('Lumear: ilustração do diário indisponível',error)}
 }
 d.body.append(node('h4','Etapas · '+steps.filter(t=>t.done).length+' de '+steps.length));
 const list=node('ul');for(const t of steps)list.append(node('li',(t.done?'✓ ':'○ ')+t.name));d.body.append(list);
 if(v.xp)d.body.append(node('p',(p.award?'Recompensa registrada':'Recompensa da missão')+' · '+v.xp+' XP'));
}
