import {lumearQuizReflection,lumearRecordQuizReason} from './adaptive';
import {materialButtons,missionDialog} from '../blueprint/runtime';
import {openStation} from '../activities/ui';
import {locationOf,regionOf,routineLine} from '../routines'
import {active,state,progress,review,currentProgress,reviewLessons} from './repo'
import {destinationLabel,next,complete,solved,answer,freshProgress,locations,type Participant,type Version,type Progress} from './model'
import {artUrl} from '../assets'
import {node,button,sheet} from './ui'
import {reader} from './reader'
export const statusText=()=>{const v=active();if(!v)return 'Explore a floresta no seu tempo.';const p=currentProgress(v.id),ns=v.npcs.filter(n=>n.required);const as=v.blueprint?.lesson.activities.filter(a=>!a.optional)??[];return (review?'Memória · ':'')+next(v,p)+' · '+(ns.filter(n=>complete(p,n)).length+as.filter(a=>p.activities?.[a.id]?.completed).length)+'/'+(ns.length+as.length)}
export function marker(name:string){const bv=active();if(bv?.blueprint){const items=bv.blueprint.lesson.activities.filter(a=>a.station==='npc:'+name);if(items.length)return items.every(a=>currentProgress(bv.id).activities?.[a.id]?.completed)?'✓':'!';if(bv.blueprint.missions.some(m=>m.character===name))return '!';return ''}const v=active(),n=v?.npcs.find(n=>n.name===name);if(!n)return '';const p=currentProgress(v.id);return complete(p,n)?'✓':p.visited.includes(name)?'…':'!'}
type Session={v:Version,get:()=>Progress,save:(fn:(p:Progress)=>void)=>Promise<void>}
const live=(v:Version):Session=>({v,get:()=>currentProgress(v.id),save:fn=>progress(v.id,fn)})
function book(s:Session,close=()=>{}){reader(s.v,s.get().page,(page,confirmed)=>s.save(p=>{p.lastRead=Date.now();p.page=page;if(confirmed)p.studied=true}),close)}
export function study(close:()=>void){const v=active();if(v?.blueprint){const d=sheet('Materiais · '+v.title,close);materialButtons(d.body,v.blueprint)}else if(v)book(live(v),close);else {const d=sheet('Tela Mágica',close);d.body.append(node('p','Ainda não há nada novo para ver aqui. Volte quando houver uma nova descoberta.'))}}
function portrait(body:HTMLElement,name:string,expression:number,text:string){let row=node('div','','speech'),img=node('img');img.src=artUrl('portrait-'+name+expression);img.alt=name;row.append(img,node('p',text));body.append(row)}
function challenge(s:Session,n:Participant,after:()=>void){
 const {v}=s,d=sheet(n.name,()=>{if(review?.version.id===v.id&&review.progress.award)window.dispatchEvent(new Event('lumear-review-completion'));else if(!review&&v.id!=='preview' && state.pending===v.id)window.dispatchEvent(new Event('lumear-completion'));else after()},'conversation');let q,narrated=false
 function say(text:string,exp=n.expression){d.body.replaceChildren();portrait(d.body,n.name,exp,text)}
 function done(){say(n.end,n.faces?.end??2);if(s.get().award){d.body.append(node('p',review?'Memória concluída · seu XP original foi preservado.':'Missão concluída · '+s.get().award.xp+' XP'));if(narrated)portrait(d.body,'Lum',2,v.lesson==='lumear-capitulo-01'?'Hoje, você descobriu que peças e instruções trabalham juntas. A floresta guardará sua primeira luz no diário.':v.lesson==='lumear-capitulo-02'?'Você descobriu como as peças, o sistema operacional e os aplicativos cooperam. Uma segunda luz brilha no seu diário.':'Os conhecimentos que você reuniu acenderam mais uma luz na floresta.')}if(!review&&v.id!=='preview')lumearQuizReflection(d.body,()=>n.questions.map(q=>({id:q.id,title:q.text,attempts:s.get().attempts[q.id]??[]})),async(id,reason)=>{await s.save(p=>{lumearRecordQuizReason(p.attempts[id]??[],reason)})});d.body.append(button('Voltar',d.close))}
 function ask(){q=n.questions.find(item=>!solved(s.get(),item));if(!q){done();return}say(q.text,n.faces?.question??1);for(const o of q.options)d.body.append(button(o.text,async()=>{
 const before=s.get().status;await s.save(p=>answer(v,p,n,q,o.id));narrated=before!=='completed'&&s.get().status==='completed'
 const correct=solved(s.get(),q);say(correct?q.good:q.bad,correct?(n.faces?.good??2):(n.faces?.bad??3));d.body.append(button(correct?'Continuar':'Tentar novamente',ask),button('Consultar PDF',()=>book(s)));
 }))
 if(q.hint)d.body.append(button('Pedir dica',async()=>{await s.save(p=>{p.hints[q.id]=(p.hints[q.id]??0)+1});say(q.hint,n.faces?.hint??3);d.body.append(button('Voltar à questão',ask),button('Consultar PDF',()=>book(s)))}))
 d.body.append(button('Consultar PDF',()=>book(s)))}
 if(complete(s.get(),n)){done();return}
 const begun=s.get().visited.includes(n.name);
 const lines=(begun?n.again||n.intro:n.intro).split(/\r?\n/).filter(Boolean);
 if(!begun&&v.id!=='preview'){const context=routineLine(n.name,regionOf(n.name)||'clearing');if(context)lines.unshift(context)}
 function stage(i:number){say(lines[i],begun?(n.faces?.again??n.expression):n.expression);
 if(i<lines.length-1)d.body.append(button('Continuar',()=>stage(i+1)));
 else d.body.append(button(begun?'Retomar desafio':'Começar desafio',async()=>{await s.save(p=>{if(!p.visited.includes(n.name))p.visited.push(n.name)});ask()}))}
 stage(0)
}
export function guide(after:()=>void){const d=sheet('Lum',after,'conversation'),v=active()
 if(!v){portrait(d.body,'Lum',0,'A próxima descoberta ainda não chegou. Enquanto isso, fique à vontade para passear.');return}
 const p=currentProgress(v.id),wasGuide=p.guide;if(v.blueprint){portrait(d.body,'Lum',p.award?2:0,next(v,p));materialButtons(d.body,v.blueprint);return}portrait(d.body,'Lum',p.award?2:0,p.guide?next(v,p):v.objective+' A Tela Mágica está junto à trilha de entrada, na Clareira.')
 d.body.append(node('p',v.title),button(p.guide?'Consultar material':'Receber missão',async()=>{await progress(v.id,p=>{p.guide=true});if(!wasGuide)d.close();else book(live(v))}))
}
export function meet(name:string,after:()=>void){const v=active(),n=v?.npcs.find(n=>n.name===name)
 if(name==='Lum'&&(!v||!n||!currentProgress(v.id).guide)){guide(after);return true}
 if(!n)return false;challenge(live(v),n,after);return true}
export function hub(after:()=>void){const d=sheet('Missão na floresta',after,'lumear-game-menu');function show(){const v=active();d.body.replaceChildren(node('h3','Currículo oficial'));for(const id of state.order){const versions=state.versions.filter(x=>x.lesson===id&&state.released.includes(x.id));const l=versions.at(-1);if(!l||state.versions.some(x=>x.lesson===id&&state.progress[x.id]?.award?.studioTest)&&v?.lesson!==id)continue;const done=state.versions.some(x=>x.lesson===id&&state.progress[x.id]?.award);d.body.append(node('p',(done?'✓ Concluída':v?.lesson===id?'▶ Em andamento':'🔒 Próxima / bloqueada')+' · '+l.title))}if(v){const p=currentProgress(v.id);if(v.blueprint){d.body.append(node('h3',v.title),node('p',statusText()));materialButtons(d.body,v.blueprint);for(const n of [...new Set([...v.blueprint.missions.map(m=>m.character),...v.blueprint.lesson.activities.filter(a=>a.station.startsWith('npc:')).map(a=>a.station.slice(4))])])d.body.append(button('Conversar com '+destinationLabel('npc:'+n),()=>missionDialog(n,show)));for(const st of [...new Set(v.blueprint.lesson.activities.filter(a=>!a.station.startsWith('npc:')).map(a=>a.station))])d.body.append(button('Praticar · '+destinationLabel(st),()=>openStation(st,show)));return}d.body.append(node('h3',v.title),node('p',statusText()),button('Falar com Lum',()=>guide(show)),button('Tela Mágica',()=>book(live(v),show)));for(const n of v.npcs)d.body.append(button(marker(n.name)+' '+destinationLabel('npc:'+n.name)+(n.required?'':' · opcional'),()=>challenge(live(v),n,show)));if(p.award)d.body.append(node('p',review?'Memória concluída · sem XP adicional.':'Recompensa registrada · '+p.award.xp+' XP'))}if(!v)d.body.append(node('p','A próxima visita à floresta começa na saída norte da vila.'))}show()}
export function preview(v:Version){const p=freshProgress(),s:Session={v,get:()=>p,save:async fn=>{fn(p)}};const d=sheet('Prévia da missão');d.body.append(node('p',v.objective),button('Tela Mágica',()=>book(s)));for(const n of v.npcs)d.body.append(button(n.name,()=>challenge(s,n,()=>{})))}


export function album(after:()=>void,launch:(id:string)=>void){
 const d=sheet('Álbum das Descobertas',after,'memory-album');
 const visited=new Map(reviewLessons().map(v=>[v.lesson,v]));
 const pages=state.order.flatMap(lesson=>{
   const v=visited.get(lesson)??state.versions.filter(v=>v.lesson===lesson&&state.released.includes(v.id)).sort((a,b)=>b.number-a.number)[0];
   return v?[v]:[];
 });
 const index=node('section','','diary-index'), page=node('section','','diary-page');
 const number=(i:number)=>String(i+1).padStart(2,'0');
 const status=(v:Version)=>!visited.has(v.lesson)?'future':state.progress[v.id]?.award?'complete':'current';
 const labels={complete:'Descoberta concluída',current:'Em andamento',future:'Ainda não vivida'};
 const symbols={complete:'✿',current:'✎',future:'☾'};
 const title=node('h3','Minhas memórias');
 const picture=node('img','','diary-print');picture.src=artUrl('diario-vila');picture.alt='A casa do explorador ao pôr do sol';
 const photo=node('figure','','diary-photo');photo.append(picture,node('figcaption','Vila do Primeiro Brilho'));
 index.append(photo,node('small','CADERNO DO EXPLORADOR','diary-label'),title);
 const list=node('div','','diary-list');list.setAttribute('role','navigation');list.setAttribute('aria-label','Capítulos do diário');
 index.append(list);d.body.append(index,page);
 const buttons:HTMLButtonElement[]=[];
 function selectPage(i:number){
   const v=pages[i],key=status(v);
   buttons.forEach((b,j)=>b.setAttribute('aria-current',i===j?'page':'false'));
   page.replaceChildren();page.dataset.state=key;
   const count=node('small','CAPÍTULO '+number(i),'diary-label');
   const sticker=node('div','','diary-sticker'),img=node('img');
   img.src=artUrl('portrait-'+(key==='future'?'Lum':v.npcs[0]?.name||'Lum')+'0');img.alt='';sticker.append(img);
   const name=node('h3',v.title);page.setAttribute('aria-label',v.title);
   const seal=node('span',symbols[key]+'  '+labels[key],'diary-seal');
   page.append(count,sticker,name,seal,node('p',key==='future'?'Esta página espera pela sua primeira visita à aula.':v.objective,'diary-note'));
   if(key!=='future'){
     page.append(button('Reviver esta aula',()=>{launch(v.id);d.close()}),node('small','A memória recomeça do início. Seu progresso e XP ficam guardados.','diary-hint'));
   }
   const sprig=node('img','','diary-sprig');sprig.src=artUrl('pressed-flowers');sprig.alt='';page.append(sprig);
   page.append(node('footer',number(i)+'  /  '+String(pages.length).padStart(2,'0')));
 }
 pages.forEach((v,i)=>{
   const b=button('',()=>selectPage(i)),key=status(v);
   b.append(node('span',number(i),'diary-num'),node('span',v.title),node('span',symbols[key],'diary-symbol'));
   b.setAttribute('aria-label','Capítulo '+(i+1)+', '+v.title+', '+labels[key]);list.append(b);buttons.push(b);
 });
 if(pages.length)selectPage(Math.max(0,pages.findIndex(v=>v.id===state.active)));
 else page.append(node('h3','A primeira página'),node('p','Visite a floresta para guardar sua primeira descoberta.'));
}