import {zip,unzip} from './zip';
import {parseBlueprint,validateBlueprint,fromLegacy,type Blueprint} from './model';
import {material,upload,openStore,state,change,blueprintVersion} from '../missions/repo';
import {loadPdf} from '../missions/reader';
export async function exportPackage(b:Blueprint){const errors=validateBlueprint(b,true);if(errors.length)throw Error(errors.join('\n'));const copy=structuredClone(b),files:Record<string,Uint8Array>={};for(const m of copy.materials){if(m.pdf){files['materials/'+m.pdf+'.pdf']=new Uint8Array(await (await material(m.pdf)).arrayBuffer())}}for(const a of copy.lesson.activities){const walk=async(o:any)=>{if(!o||typeof o!=='object')return;for(const k of Object.keys(o)){if(k==='image'&&typeof o[k]==='string'&&o[k].startsWith('https:')){const response=await fetch(o[k]);if(!response.ok)throw Error('Imagem indisponível');const blob=await response.blob();if(!['image/png','image/jpeg','image/webp'].includes(blob.type)||blob.size>8*1024**2)throw Error('Imagem inválida');o[k]=await new Promise<string>(resolve=>{const r=new FileReader();r.onload=()=>resolve(String(r.result));r.readAsDataURL(blob)})}else await walk(o[k])}};await walk(a)}files['blueprint.json']=new TextEncoder().encode(JSON.stringify(copy));files['manifest.json']=new TextEncoder().encode(JSON.stringify({schema:1,files:Object.keys(files),format:'lumear-zip-store'}));return zip(files)}
export async function importPackage(blob:Blob):Promise<Blueprint>{const files=await unzip(blob),b=parseBlueprint(new TextDecoder().decode(files['blueprint.json']));const pending:{id:string;data:Uint8Array}[]=[];for(const m of b.materials){if(!m.pdf){if(m.required)throw Error('Material obrigatório ausente');continue}const bytes=files['materials/'+m.pdf+'.pdf'];if(!bytes||bytes.length>16*1024**2)throw Error('PDF ausente ou grande: '+m.title);const pdf=await loadPdf(new Blob([bytes as BlobPart]));await pdf.loadingTask.destroy();const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes as BufferSource))).map(v=>v.toString(16).padStart(2,'0')).join('');pending.push({id:hash,data:bytes});m.pdf=hash}await openStore();for(const p of pending)await upload(p.id,new File([p.data as BlobPart],p.id+'.pdf',{type:'application/pdf'}));return b}
export function downloadBlob(name:string,blob:Blob){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}

// Only the latest released revision of each official lesson, in Studio order.
export function curriculumVersions(){return state.order.flatMap(id=>{
 if(state.archived?.includes(id))return [];
 const v=state.versions.filter(v=>v.lesson===id&&state.released.includes(v.id)&&!v.blueprint?.lesson.experimental).sort((a,b)=>b.number-a.number)[0];
 return v?[v]:[];
})}
type CurriculumManifest={schemaVersion:1;format:'lumear-curriculum';lessons:{id:string;title:string;file:string}[]};
export async function exportCurriculum(){
 await openStore();await change(()=>{});
 const versions=structuredClone(curriculumVersions());
 if(!versions.length)throw Error('Nenhuma aula oficial publicada para exportar.');
 const files:Record<string,Uint8Array>=Object.create(null),manifest:CurriculumManifest={schemaVersion:1,format:'lumear-curriculum',lessons:[]};
 for(const [i,v] of versions.entries()){
  const file='lessons/'+String(i+1).padStart(4,'0')+'.zip';
  try{files[file]=new Uint8Array(await (await exportPackage(v.blueprint??fromLegacy(v))).arrayBuffer())}catch(e){throw Error('Aula '+(i+1)+' · '+v.title+': '+e.message)}
  manifest.lessons.push({id:v.lesson,title:v.title,file});
 }
 files['curriculum.json']=new TextEncoder().encode(JSON.stringify(manifest,null,2));
 const blob=zip(files);if(blob.size>128*1024**2)throw Error('Currículo excede 128 MB. Reduza os materiais antes de exportar.');
 return blob;
}
export async function readCurriculum(blob:Blob):Promise<Blueprint[]>{
 const files=await unzip(blob,false);return readCurriculumFiles(files);
}
export async function readCurriculumFiles(files:Record<string,Uint8Array>):Promise<Blueprint[]>{
 if(!files['curriculum.json'])throw Error('Manifesto do currículo ausente.');
 const m=JSON.parse(new TextDecoder().decode(files['curriculum.json'])) as CurriculumManifest;
 if(m.schemaVersion!==1||m.format!=='lumear-curriculum'||!Array.isArray(m.lessons)||!m.lessons.length||m.lessons.length>1000)throw Error('Currículo inválido ou versão não suportada.');
 const ids=new Set<string>(),paths=new Set<string>(),result:Blueprint[]=[];
 for(const entry of m.lessons){
  if(!entry.id||typeof entry.id!=='string'||ids.has(entry.id)||typeof entry.file!=='string'||!/^lessons\/\d{4}\.zip$/.test(entry.file)||paths.has(entry.file)||!files[entry.file])throw Error('Aula ausente ou repetida no currículo.');
  const b=await importPackage(new Blob([files[entry.file] as BlobPart]));
  if(b.lesson.id!==entry.id||b.lesson.experimental||validateBlueprint(b,true).length)throw Error('Aula oficial inválida: '+entry.id);
  ids.add(entry.id);paths.add(entry.file);result.push(b);
 }
 return result;
}
// The PDFs are validated first. Publish the entire sequence in one transaction.
// Existing versions and student progress remain intact; a changed lesson gets a new revision.
export async function applyCurriculum(blueprints:Blueprint[]){
 await openStore();
 await change(s=>{
  const ids=blueprints.map(b=>b.lesson.id);
  for(const b of blueprints){
   const versions=s.versions.filter(v=>v.lesson===b.lesson.id).sort((a,b)=>b.number-a.number);
   const latest=versions[0];
   let v=latest?.blueprint&&JSON.stringify(latest.blueprint)===JSON.stringify(b)?latest:undefined;
   if(!v){v=blueprintVersion(b,1+(latest?.number??0));s.versions.push(v)}
   if(!s.released.includes(v.id))s.released.push(v.id);
   s.archived=s.archived.filter(id=>id!==v.lesson);
  }
  s.order=[...ids,...s.order.filter(id=>!ids.includes(id))];
 });
}
