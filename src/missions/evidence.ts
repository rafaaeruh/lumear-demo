import type {Version,Progress} from './model';
import type {Activity,ActivityProgress} from '../activities/model';
export type EvidenceJournal={schemaVersion:1,installationId:string,records:Record<string,any>};
type EvidenceStore={learningEvidence?:EvidenceJournal,versions:Version[],progress:Record<string,Progress>};
// Snapshot only task state; never capture arbitrary document text or personal folder names.
export function captureTaskState(a:Activity,p:ActivityProgress){
 const state:Record<string,unknown>={hintsUsed:p.hints,solved:[...p.solved]};
 if(a.type==='investigation')state.examined=[...(p.partial.examined??[])];
 if(a.type==='ordering')state.order=[...(p.partial.order??a.content.items.map(i=>i.id))];
 if(a.type==='simulation'){
  const folder=(name:unknown)=>name===a.expected.folder?'expected-folder':name==null?'desktop':'other-folder';
  state.folders=(p.partial.folders??[]).map(folder);state.locations=Object.fromEntries(a.content.files.map(f=>[f.id,folder(p.partial.locations?.[f.id])]));state.app=p.partial.app??null;state.selected=p.partial.selected??null;
 }
 return state;
}
function taskContent(content:any){
 // Avoid embedded image bytes and unrelated media in telemetry.
 const result:Record<string,unknown>={};for(const k of ['options','items','targets','files','apps','clues'])if(Array.isArray(content?.[k]))result[k]=content[k].map(({id,text,detail,relevant}:any)=>({id,text,...(detail===undefined?{}:{detail}),...(relevant===undefined?{}:{relevant})}));return result;
}
export function initLearningEvidence(s:EvidenceStore){
 if(s.learningEvidence)return;
 s.learningEvidence={schemaVersion:1,installationId:crypto.randomUUID(),records:{}};
 for(const v of s.versions)if(s.progress[v.id])syncLearningEvidence(s,v,s.progress[v.id]);
}
export function syncLearningEvidence(s:EvidenceStore,v:Version,p:Progress){
 const j=s.learningEvidence;if(!j)return;
 const collect=(kind:string,id:string,task:any,attempts:any[])=>{
  for(let index=0;index<attempts.length;index++){
   const a=attempts[index];if(a.correct)continue;
   // Stable across reloads; old attempts can be imported once without inventing snapshots.
   const key=a.evidenceId??=crypto.randomUUID();
   const row=j.records[key]??={id:key,syncStatus:'pending',lesson:{id:v.lesson,versionId:v.id,version:v.number,title:v.title,course:v.course,module:v.module,objective:v.objective},activity:{id,kind,...task},attempt:{number:index+1,at:new Date(a.time).toISOString(),answer:structuredClone(a.answer),item:a.item??null,correct:false,hintsUsed:a.taskState?.hintsUsed??a.hints??null,assisted:a.assisted??null,state:a.taskState?structuredClone(a.taskState):null},difficulty:{status:'not-reported',reason:null,reportedAt:null},nextAttempt:null};
   if(a.difficulty)row.difficulty={status:a.difficulty.reason==='skip'?'skipped':'reported',reason:a.difficulty.reason==='skip'?null:a.difficulty.reason,reportedAt:new Date(a.difficulty.time).toISOString(),scope:a.difficulty.scope??'attempt'};
   const next=attempts[index+1];if(next)row.nextAttempt={number:index+2,at:new Date(next.time).toISOString(),correct:next.correct,answer:structuredClone(next.answer),item:next.item??null};
  }
 };
 for(const a of v.blueprint?.lesson.activities??[])collect(a.type,a.id,{title:a.title,station:a.station,skills:a.skills,instructions:a.instructions,context:a.context,expected:structuredClone(a.expected),content:taskContent(a.content)},p.activities?.[a.id]?.attempts??[]);
 for(const n of v.npcs??[])for(const q of n.questions)collect('legacy-choice',q.id,{title:q.text,station:'npc:'+n.name,skills:[q.skill].filter(Boolean),instructions:q.text,context:n.intro,expected:q.correct,content:taskContent({options:q.options})},p.attempts[q.id]??[]);
}
