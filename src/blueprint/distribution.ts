import data from './distribution-data.json';
import {readCurriculumFiles,applyCurriculum} from './package';
import {unzip} from './zip';
import {state,change} from '../missions/repo';
const officialIds=["lumear-capitulo-01","lumear-capitulo-02","lumear-capitulo-03","lumear-capitulo-04","lumear-capitulo-05","lumear-capitulo-06","lumear-capitulo-07"];
const matches=(ids:string[])=>ids.length===officialIds.length&&ids.every((id,i)=>id===officialIds[i]);
export async function installDistribution(){
 const entries=data as {id:string;data:string}[];
 if(entries.length!==1)throw Error('Demo incompleta: incorpore o currículo oficial de sete aulas antes de compilar.');
 const entry=entries[0], key='lumear.distributed.'+entry.id;
 const installed=()=>state.order.filter(id=>state.versions.some(v=>v.lesson===id&&v.blueprint&&state.released.includes(v.id)&&!state.archived?.includes(id)));
 if(!localStorage.getItem(key)||!matches(installed())){
  const bytes=Uint8Array.from(atob(entry.data),c=>c.charCodeAt(0));
  const lessons=await readCurriculumFiles(await unzip(new Blob([bytes]),false));
  if(!matches(lessons.map(b=>b.lesson.id)))throw Error('A demo exige exatamente as sete aulas do primeiro capítulo, na ordem oficial.');
  await applyCurriculum(lessons);
  await change(s=>{
   const latest=officialIds.map(id=>s.versions.filter(v=>v.lesson===id&&v.blueprint&&s.released.includes(v.id)).sort((a,b)=>b.number-a.number)[0]);
   if(latest.some(v=>!v))throw Error('Aula oficial ausente');
   // Retain only the released demo revisions; no legacy or Studio lessons are available.
   s.released=latest.map(v=>v.id);
   s.order=[...officialIds];
   s.archived=[];
  });
  localStorage.setItem(key,'1');
 }
 const ids=state.released.map(id=>state.versions.find(v=>v.id===id)?.lesson??'');
 if(!matches(installed())||!matches(ids))throw Error('Currículo incompatível. Use uma origem exclusiva da demo.');
}
