import type {DifficultyReport} from './adaptive';
import type {Blueprint} from '../blueprint/model';
import type {ActivityProgress} from '../activities/model';
import {regionOf,routineEpoch,layout} from '../routines'
import {maps} from '../world'
import {paintTrails} from '../trails'
import {rooms} from '../interiors/rooms'
import {stationCatalog,worldCatalog} from '../blueprint/catalog'
export const locations={Lum:'Clareira das Perguntas',Mimo:'Clareira das Perguntas',Nilo:'Caminho das Descobertas',Tuli:'Caminho das Descobertas',Brisa:'Caminho das Descobertas',Lia:'Ponte dos Fundamentos',Orvalho:'Lago dos Sussurros'}
export const uid=()=>crypto.randomUUID()
export type Question={id:string,text:string,options:{id:string,text:string}[],correct:string,good:string,bad:string,hint:string,skill:string}
export type Participant={name:string,required:boolean,intro:string,again:string,end:string,expression:number,faces?:Record<string,number>,questions:Question[]}
export type Lesson={lesson:string,title:string,course:string,module:string,objective:string,xp:number,pdf:string,filename:string,npcs:Participant[],blueprint?:Blueprint}
export type Version=Lesson&{id:string,number:number}
export type Attempt={answer:string,correct:boolean,time:number,hints:number,difficulty?:DifficultyReport;evidenceId?:string}
export type Progress={status:'in_progress'|'completed',started:number,guide:boolean,visited:string[],attempts:Record<string,Attempt[]>,hints:Record<string,number>,page:number,lastRead:number,studied:boolean,activities?:Record<string,ActivityProgress>,award?:{key:string,xp:number,time:number,studioTest?:{created:boolean,previousStatus:'in_progress'|'completed'}}}
export const freshProgress=():Progress=>({status:'in_progress',started:Date.now(),guide:false,visited:[],attempts:{},hints:{},page:1,lastRead:0,studied:false})
export function question(text='',options=['',''],index=0,good='Isso mesmo! Vamos guardar essa descoberta.',bad='Tente outra vez. Você pode consultar o caderno.',hint='',skill=''){
 const items=options.map(text=>({id:uid(),text}));return {id:uid(),text,options:items,correct:items[index].id,good,bad,hint,skill}
}
export const participant=(name:string):Participant=>({name,required:true,intro:'Tenho uma pergunta para você.',again:'Podemos continuar de onde paramos.',end:'Obrigado por me ajudar!',expression:0,questions:[question()]})
export const blank=():Lesson=>({lesson:uid(),title:'',course:'',module:'',objective:'',xp:10,pdf:'',filename:'',npcs:[]})
export function duplicate(l:Lesson):Lesson{let n=structuredClone(l);n.lesson=uid();n.title+=' (cópia)';for(const npc of n.npcs)for(const q of npc.questions){q.id=uid();for(const a of q.options){const key=uid();if(a.id===q.correct)q.correct=key;a.id=key}}return n}
export function validate(l:Lesson){let issues:string[]=[];if(![l.course,l.module,l.title,l.objective].every(t=>t.trim()))issues.push('Preencha curso, módulo, título e objetivo.')
 if(!Number.isSafeInteger(l.xp)||l.xp<0)issues.push('Informe uma recompensa inteira de zero ou mais XP.')
 if(l.blueprint)return issues;
 if(!l.pdf)issues.push('Anexe o PDF da aula.')
 if(!l.npcs.some(n=>n.required))issues.push('Escolha pelo menos um personagem obrigatório.')
 const ids=new Set<string>();for(const n of l.npcs){if(!locations[n.name]||ids.has(n.name)||!n.intro.trim()||!n.end.trim()||!n.questions.length)issues.push('Revise participação, falas e questões de '+n.name+'.');ids.add(n.name)
 for(const [i,q] of n.questions.entries()){if(ids.has(q.id)||![q.text,q.good,q.bad].every(t=>t.trim())||q.options.length<2||q.options.some(a=>!a.text.trim())||new Set(q.options.map(a=>a.id)).size!==q.options.length||q.options.filter(a=>a.id===q.correct).length!==1)issues.push(n.name+' · revise a questão '+(i+1)+'.');ids.add(q.id)}}
 return issues}
export const solved=(p:Progress,q:Question)=>p.attempts[q.id]?.some(a=>a.correct)??false
export const complete=(p:Progress,n:Participant)=>n.questions.length>0&&n.questions.every(q=>solved(p,q))
export function answer(v:Lesson&{id:string},p:Progress,n:Participant,q:Question,id:string){if(!q.options.some(o=>o.id===id)||solved(p,q))return;const correct=id===q.correct;(p.attempts[q.id]??=[]).push({answer:id,correct,time:Date.now(),hints:p.hints[q.id]??0})
 checkCompletion(v,p)}
export function checkCompletion(v:Lesson&{id:string},p:Progress){const required=v.npcs.filter(n=>n.required),activities=v.blueprint?.lesson.activities.filter(a=>!a.optional)??[];if(!p.award&&(required.length+activities.length)>0&&required.every(n=>complete(p,n))&&activities.every(a=>p.activities?.[a.id]?.completed)){p.status='completed';p.award={key:'turma-demo/'+v.id,xp:v.xp,time:Date.now()}}}
const destinationPositions = new Map();
export function destinationResidents(region){
 const m=maps[region], epoch=routineEpoch(region), previous=destinationPositions.get(region);
 if(previous?.epoch===epoch)return previous.residents;
 const [w,h]=m.size, canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const paths=m.paths.map(path=>path.map(([x,y])=>[x*w/100,y*h/100]));
 const touches=paintTrails(canvas.getContext('2d'),paths,m.trailWidths,region==='village');
 const water=(x,y)=>region==='village'?((x-w*.139)/60)**2+((y-h*.557+2)/24)**2<1:region==='lake'?((x-w*.51)/(w*.252))**2+((y-h*.5)/(h*.19))**2<1+.06*Math.sin(y/33):region==='bridge'&&Math.abs(y-(h*.5+Math.sin(x/120)*14))<42;
 const props=m.props.map(([kind,x,y])=>({kind,x:w*x/100,y:h*y/100}));
 const residents=layout(region,props,water,touches,epoch).residents;
 destinationPositions.set(region,{epoch,residents});return residents;
}
const destinationLandmarks={fonte:'da fonte',bookcart:'do carrinho de livros',workbench:'da bancada de ferramentas',atlas:'do Atlas',sundial:'do relógio de sol',mailbox:'da caixa de correio',magic:'da Tela Mágica',mother:'da árvore central',twin:'das árvores gêmeas',shelter:'do abrigo',notebook:'do caderno',lookout:'do mirante',station:'da estação',beacon:'do farol',star:'da estrela', 'practice-basics':'da Cesta das Descobertas','practice-repair':'da Oficina de Teo','practice-order':'da Trilha de Instruções','gate-inventions':'do portão da Cidade das Invenções','gate-connections':'do portão das Conexões','gate-enigmas':'do portão dos Enigmas','gate-stars':'do portão das Estrelas'};
export function destinationReference(region,x,y){
 const m=maps[region],[w,h]=m.size;
 const points=m.props.flatMap(([kind,px,py])=>{const room=region==='village'?rooms.find(r=>r.door===kind):undefined;const name=room?'de '+room.name:destinationLandmarks[kind];return name?[{name,x:w*px/100,y:h*py/100}]:[];});
 if(region==='lake')points.push({name:'do lago',x:w*.51,y:h*.5});
 if(region==='bridge')points.push({name:'da ponte',x:w*.5,y:h*.5});
 const spot=points.sort((a,b)=>Math.hypot(x-a.x,y-a.y)-Math.hypot(x-b.x,y-b.y))[0];
 if(!spot)return 'Na parte '+(y<h*.5?'superior':'inferior')+' '+(x<w*.5?'esquerda':'direita')+' do mapa';
 const dx=x-spot.x,dy=y-spot.y,dist=Math.hypot(dx,dy);
 if(dist<55)return 'Ao lado '+spot.name;
 const horizontal=Math.abs(dx)>Math.abs(dy)*.55?(dx>0?'à direita':'à esquerda'):'';
 const vertical=Math.abs(dy)>Math.abs(dx)*.55?(dy>0?'abaixo':'acima'):'';
 const direction=[vertical,horizontal].filter(Boolean).join(' e ');
 return direction.charAt(0).toUpperCase()+direction.slice(1)+' '+spot.name;
}
export function destinationLabel(station){
 if(station.startsWith('npc:')){
  const id=station.slice(4);
  return worldCatalog().flatMap(map=>map.characters).find(c=>c.id===id||c.name===id)?.name??id;
 }
 return stationCatalog().find(s=>s.id===station)?.name??station;
}
export function next(v:Lesson,p:Progress){
 if(p.status==='completed')return 'Missão concluída. A vila espera por você.';
 if(v.blueprint){const a=v.blueprint.lesson.activities.find(a=>!a.optional&&!p.activities?.[a.id]?.completed&&a.prerequisites.every(id=>p.activities?.[id]?.completed));return a?'Próxima descoberta: '+a.title+' · '+destinationLabel(a.station):'Consulte os objetivos da aula.'}
 if(!p.guide)return 'Receba a missão de '+destinationLabel('npc:Lum')+'.';
 if(!p.lastRead)return 'Consulte a Tela Mágica na Clareira das Perguntas.';
 const n=v.npcs.find(n=>n.required&&!complete(p,n));return n?'Converse com '+destinationLabel('npc:'+n.name)+'.':'Consulte os objetivos da aula.';
}

