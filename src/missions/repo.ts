import {initLearningEvidence,syncLearningEvidence,type EvidenceJournal} from './evidence';
import type {Blueprint} from '../blueprint/model';
import {validateBlueprint} from '../blueprint/model';
import {preserveProfile,recoveryKey} from './recovery';
import {loadPdf} from "./reader";
import {catalogs,selectLines,type Selections} from "../dialogues";
import {validate,blank,participant,question,freshProgress,type Lesson,type Version,type Progress} from './model'
import {installOfficialLessons,officialPdf,officialVersions} from './official-lessons'
export const turma='Turma da Floresta'
export const limitMB=16
type Store={learningEvidence?:EvidenceJournal,archived?:string[],blueprintMigrated?:boolean,officialLessonsInstalled?:boolean,order:string[],visit?:"mission"|"free",pending?:string,villageLines?:Selections,forestLines?:Selections,schema:1,drafts:Record<string,Lesson>,versions:Version[],released:string[],active:string,progress:Record<string,Progress>}
let database:IDBDatabase
export let state:Store
// A review is an isolated, temporary session. Never write it into IndexedDB.
export let review:{version:Version,progress:Progress,epoch:number,seed:number}|undefined;
export function reviewLessons(){
 return state.order.flatMap(lesson=>{
  const versions=state.versions.filter(v=>v.lesson===lesson&&state.progress[v.id]);
  const v=versions.find(v=>state.progress[v.id].award)??versions.find(v=>v.id===state.active)??versions.at(-1);
  return v?[v]:[];
 });
}
export function beginReview(id:string){
 if(review)throw Error('Termine a memória atual primeiro.');
 const version=reviewLessons().find(v=>v.id===id);
 if(!version)throw Error('Esta descoberta ainda não foi visitada.');
 const saved=state.progress[id];
 const earlier=Object.values(state.progress).filter(p=>p.award&&p.award.time<saved.started).length;
 const seed=crypto.getRandomValues(new Uint32Array(1))[0]||1;
 review={version:structuredClone(version),progress:freshProgress(),epoch:earlier,seed};globalThis.window?.dispatchEvent(new Event('lumear-context-changed'));
}
export function endReview(){review=undefined;globalThis.window?.dispatchEvent(new Event('lumear-context-changed'))}
export function currentProgress(id:string){return review?.version.id===id?review.progress:state.progress[id]}

function seeds():Store{
 const versions=structuredClone(officialVersions);
 return {officialLessonsInstalled:true,order:versions.map(v=>v.lesson),schema:1,drafts:{},versions,released:versions.map(v=>v.id),active:'',progress:{}};
}
let opening:Promise<void>
export function openStore(){if(!opening)opening=new Promise<void>((resolve,reject)=>{const req=indexedDB.open('lumear-studio-local',1);req.onupgradeneeded=()=>{req.result.createObjectStore('content');req.result.createObjectStore('pdf')};req.onerror=()=>reject(req.error);req.onsuccess=async()=>{database=req.result;try{if(localStorage.getItem(resetKey))await resetPlayerProgress();else await change(()=>{});resolve()}catch(e){reject(e)}}}).catch(e=>{opening=undefined;throw e});return opening}
export function change(fn:(s:Store)=>void,reset=false){return new Promise<void>((resolve,reject)=>{const tx=database.transaction(['content','pdf'],'readwrite'),store=tx.objectStore('content'),req=store.get('profile');let next:Store;req.onsuccess=()=>{try{if(reset)clearRecoveryProgress(store);else preserveProfile(tx,structuredClone(req.result));next=req.result??seeds();normalize(next);fn(next);store.put(next,'profile')}catch(e){tx.abort();reject(e)}};tx.oncomplete=()=>{const before=state?.active;state=next;if(before!==state.active)globalThis.window?.dispatchEvent(new Event('lumear-context-changed'));resolve()};tx.onabort=()=>reject(tx.error??Error('A gravação foi interrompida.'));tx.onerror=()=>reject(tx.error)})}
function normalize(s:Store){
 // Preserve legacy ordering before appending the new content.
 s.order??=[...new Set([...s.versions.map(v=>v.lesson),...Object.keys(s.drafts)])];
 installOfficialLessons(s);
 s.archived??=[];
 if(!s.blueprintMigrated){
  try{const old=JSON.parse(localStorage.getItem('lumear.blueprint.published')||'[]') as Blueprint[];for(const b of old){if(b.lesson.experimental||s.versions.some(v=>v.lesson===b.lesson.id)||validateBlueprint(b,true).length)continue;const v=blueprintVersion(b,1);s.versions.push(v);s.released.push(v.id);s.order.push(v.lesson)}}catch(e){console.warn('Migração Blueprint:',e)}
  s.blueprintMigrated=true;
 }
 initLearningEvidence(s);
 if(!s.active&&!s.visit&&!s.pending&&Object.values(s.progress).some(p=>p.award?.studioTest))s.visit='free';
 if(!s.visit&&!s.pending&&s.progress[s.active]?.award)s.pending=s.active;
 const known=[...new Set([...s.versions.map(v=>v.lesson),...Object.keys(s.drafts)])];
 s.order=[...new Set([...(s.order??[]).filter(id=>known.includes(id)),...known])];
 s.villageLines=selectLines(catalogs.village,completed(s).size,s.villageLines);
 if(s.forestLines)s.forestLines=selectLines(catalogs.forest,s.forestLines.epoch,s.forestLines);
}
function completed(s:Store){
 return new Set(s.versions.filter(v=>s.progress[v.id]?.award).map(v=>v.lesson));
}
export const resetKey='lumear.reset-in-progress';
function clearStudyProgress(s:Store){
 s.active='';s.progress={};
 delete s.pending;delete s.visit;delete s.forestLines;delete s.villageLines;
 delete s.learningEvidence;
}
function resetLocalValue(key:string,value:string):string|null{
 if(key==='lumear.activity-engine.v1'){
   const previous=JSON.parse(value);
   return JSON.stringify({...previous,selection:'',progress:{},awards:{}});
 }
 if(['lumear.journey','lumear.demo-finished','lumear.city-state','lumear.city-active','lumear.city-discovered',
     'lumear.expansion-practice-v1','lumear.expansion-intro-shown','lumear.workshop.desktop.v1',
     'lumear.travessia.1','lumear.last-archive.v1','lumear.0317.plantao.1'].includes(key)
     ||key.startsWith('lumear.material-page.')||key.startsWith('lumear.terras.1.'))return null;
 return value;
}
function clearRecoveryProgress(store:IDBObjectStore){
 const request=store.get(recoveryKey);
 request.onsuccess=()=>{
   const copy=request.result;
   if(!copy)return;
   clearStudyProgress(copy.profile);
   for(const key of Object.keys(copy.local)){
     const value=resetLocalValue(key,copy.local[key]);
     if(value===null)delete copy.local[key];else copy.local[key]=value;
   }
   store.put(copy,recoveryKey);
 };
}
export async function resetPlayerProgress(){
 // Retry an interrupted reset before loading a profile on the next launch.
 localStorage.setItem(resetKey,'1');
 for(const key of Object.keys(localStorage).filter(k=>k.startsWith('lumear.'))){
   const old=localStorage.getItem(key);
   if(old===null)continue;
   const value=resetLocalValue(key,old);
   if(value===null)localStorage.removeItem(key);
   else if(value!==old)localStorage.setItem(key,value);
 }
 await change(s=>{clearStudyProgress(s);normalize(s)},true);
 localStorage.removeItem(resetKey);
}
export function candidate(s=state){
 const finished=completed(s);
 const pinned=s.versions.find(v=>v.id===s.active&&s.released.includes(v.id)&&!finished.has(v.lesson)&&!s.archived?.includes(v.lesson));
 if(pinned)return pinned;
 for(const lesson of s.order){
   if(finished.has(lesson)||s.archived?.includes(lesson))continue;
   const version=s.versions.filter(v=>v.lesson===lesson&&s.released.includes(v.id)).sort((a,b)=>b.number-a.number)[0];
   if(version)return version;
 }
}
// Studio-only completion: unlock progression without fabricating answers or awarding XP.
export function setStudioCompletion(id:string,done:boolean){
 if(review)throw Error('Encerre a revisão antes de alterar o progresso.');
 return change(s=>{
  const versions=s.versions.filter(v=>v.lesson===id);
  if(done){
   const published=versions.filter(v=>s.released.includes(v.id)).sort((a,b)=>b.number-a.number);
   if(s.archived?.includes(id)||!published.length)throw Error('Publique a aula antes de concluí-la para teste.');
   if(versions.some(v=>s.progress[v.id]?.award))return;
   const v=published.find(v=>v.id===s.active)??published[0];
   const created=!s.progress[v.id],p=s.progress[v.id]??=freshProgress();
   p.award={key:'studio-test/'+v.id,xp:0,time:Date.now(),studioTest:{created,previousStatus:p.status}};
   p.status='completed';
  }else{
   let changed=false;
   for(const v of versions){const p=s.progress[v.id],test=p?.award?.studioTest;if(!test)continue;changed=true;
    if(test.created)delete s.progress[v.id];else{p.status=test.previousStatus;delete p.award;}
   }
   if(!changed)return;
  }
  const activeLesson=s.versions.find(v=>v.id===s.active)?.lesson;
  const earlier=!done&&s.order.indexOf(id)>=0&&s.order.indexOf(activeLesson??'')>s.order.indexOf(id);
  if(activeLesson===id||(earlier&&!s.pending)||(!s.active&&!s.pending)){
   if(s.pending&&versions.some(v=>v.id===s.pending))delete s.pending;
   if(!s.pending){s.active='';if(done)s.visit='free';else delete s.visit;} 
  }
  s.villageLines=selectLines(catalogs.village,completed(s).size,s.villageLines);
 });
}
export function reorder(id:string,delta:number){return change(s=>{
 const from=s.order.indexOf(id),to=from+delta;
 if(from>=0 && to>=0 && to<s.order.length)[s.order[from],s.order[to]]=[s.order[to],s.order[from]];
})}
export class MissingPDF extends Error {}
export async function beginVisit(){
 await change(()=>{}); // Refresh publications and releases from other tabs.
 const v=candidate();
 let ready=!!v && !validate(v).length;
 if(ready){
   try{
     const ids=v.blueprint?v.blueprint.materials.filter(m=>m.required||m.pdf).map(m=>m.pdf):[v.pdf];
     for(const id of ids){const blob=await material(id);const pdf=await loadPdf(blob);await pdf.loadingTask.destroy();}
   }catch(e){if(e instanceof MissingPDF || e.name==='InvalidPDFException')ready=false;else throw e}
 }
 await change(s=>{
   if(s.pending || candidate(s)?.id!==v?.id)throw Error('O conteúdo mudou. Tente entrar novamente.');
   s.active=ready?v.id:'';
   s.visit=ready?'mission':'free';
   if(ready)s.progress[v.id]??=freshProgress();
   else s.forestLines=selectLines(catalogs.forest,(s.forestLines?.epoch??0)+1,s.forestLines);
 });
}
export async function finishReturn(id:string){
 await change(s=>{if(s.pending===id){delete s.pending;s.active='';delete s.visit}});
}
export const released=()=>state.versions.filter(v=>state.released.includes(v.id))
export const active=()=>review?.version??released().find(v=>v.id===state.active)
export function progress(id:string,fn:(p:Progress)=>void){
 if(review){if(review.version.id!==id)return Promise.reject(Error('A memória mudou.'));fn(review.progress);return Promise.resolve()}
 const outcomes:{task:string,correct:boolean}[]=[];
 const attempts=(p:Progress):[string,{correct:boolean}[]][]=>[
  ...Object.entries(p.attempts),...Object.entries(p.activities??{}).map(([key,a]):[string,{correct:boolean}[]]=>[key,a.attempts])
 ];
 return change(s=>{if(!s.released.includes(id)||!s.progress[id])throw Error('Aula indisponível.');const p=s.progress[id],awarded=!!p.award;
 if(s.active!==id)throw Error('A visita mudou. Retome a jornada.');
 const lengths=new Map(attempts(p).map(([key,list])=>[key,list.length]));
 fn(p);
 if(!awarded)for(const [task,list] of attempts(p))for(const a of list.slice(lengths.get(task)??0))outcomes.push({task,correct:a.correct});
 const v=s.versions.find(v=>v.id===id);if(v)syncLearningEvidence(s,v,p);
 if(!awarded && p.award){
   s.pending=id;
   s.villageLines=selectLines(catalogs.village,completed(s).size,s.villageLines);
 }}).then(()=>{if(outcomes.length)globalThis.window?.dispatchEvent(new CustomEvent('lumear-practice-results',{detail:{id,outcomes}}))})}
export async function material(id:string):Promise<Blob>{if(Object.hasOwn(officialPdf,id)){const uri=officialPdf[id];const response=await fetch(uri);if(!response.ok)throw Error('Falha ao ler o material.');return response.blob()}return new Promise((resolve,reject)=>{let r=database.transaction('pdf').objectStore('pdf').get(id);r.onsuccess=()=>r.result?resolve(r.result):reject(new MissingPDF('Arquivo ausente neste navegador.'));r.onerror=()=>reject(r.error)})}
export function upload(id:string,file:File){return new Promise<void>((resolve,reject)=>{const tx=database.transaction('pdf','readwrite');tx.objectStore('pdf').put(file,id);tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error);tx.onerror=()=>reject(tx.error)})}


export function blueprintVersion(b:Blueprint,number:number):Version{return {lesson:b.lesson.id,id:crypto.randomUUID(),number,title:b.lesson.title,course:b.course,module:b.module,objective:b.objectives.join(' · '),pdf:b.materials.find(m=>m.pdf)?.pdf??'',filename:b.materials.find(m=>m.pdf)?.title??'',xp:b.lesson.activities.reduce((n,a)=>n+(a.reward?.xp??0),0),npcs:[],blueprint:structuredClone(b)}}
export async function publishBlueprint(b:Blueprint,allowLegacyRevision=false){const errors=validateBlueprint(b,true);if(errors.length)throw Error(errors.join('\n'));if(b.lesson.experimental)throw Error('Desmarque experimental antes de publicar no currículo oficial.');for(const m of b.materials)if(m.pdf){const doc=await loadPdf(await material(m.pdf));await doc.loadingTask.destroy()}await change(s=>{const legacy=s.versions.find(v=>v.lesson===b.lesson.id&&!v.blueprint);if(legacy&&!allowLegacyRevision&&!s.versions.some(v=>v.lesson===b.lesson.id&&v.blueprint))throw Error('Identificador reservado por aula oficial original. Use a opção de edição na central.');const v=blueprintVersion(b,1+Math.max(0,...s.versions.filter(v=>v.lesson===b.lesson.id).map(v=>v.number)));if(legacy)v.xp=legacy.xp;s.versions.push(v);s.released.push(v.id);if(!s.order.includes(v.lesson))s.order.push(v.lesson);s.archived=s.archived.filter(id=>id!==v.lesson);delete s.drafts[v.lesson]})}
export function archiveLesson(id:string){return change(s=>{if(s.versions.find(v=>v.id===s.active)?.lesson===id)throw Error('Finalize a visita ativa antes de arquivar.');if(!s.archived.includes(id))s.archived.push(id);s.released=s.released.filter(key=>!s.versions.some(v=>v.id===key&&v.lesson===id));delete s.drafts[id]})}
// Clear all versions of one lesson, including legacy questions, Blueprint activities and XP.
// The curriculum and materials are kept unless the teacher explicitly deletes the lesson.
function clearLessonHistory(s:Store,id:string){
 const ids=new Set(s.versions.filter(v=>v.lesson===id).map(v=>v.id));
 const hadHistory=[...ids].some(key=>Object.hasOwn(s.progress,key));
 for(const key of ids)delete s.progress[key];
 const activeLesson=s.versions.find(v=>v.id===s.active)?.lesson;
 const earlier=s.order.indexOf(id)>=0&&s.order.indexOf(activeLesson??'')>s.order.indexOf(id);
 if(ids.has(s.active)||(s.pending&&ids.has(s.pending))||(hadHistory&&earlier&&!s.pending)){
  s.active='';delete s.pending;delete s.visit;
 }
 // Recalculate the village's evolution from the remaining official completions.
 s.villageLines=selectLines(catalogs.village,completed(s).size,s.villageLines);
}
export function resetLessonProgress(id:string){return change(s=>{clearLessonHistory(s,id)})}
export function deleteLesson(id:string){return change(s=>{clearLessonHistory(s,id);s.versions=s.versions.filter(v=>v.lesson!==id);s.released=s.released.filter(key=>s.versions.some(v=>v.id===key));s.order=s.order.filter(key=>key!==id);delete s.drafts[id];s.archived=s.archived.filter(key=>key!==id)})}
