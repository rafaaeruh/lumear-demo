import type {DifficultyReport} from '../missions/adaptive';
import {stationCatalog,worldCatalog} from '../blueprint/catalog';
export type Item={id:string;text:string;image?:string};
export type Base={id:string;lessonId:string;title:string;context:string;instructions:string;hints:string[];example:string;feedback:{correct:string;incorrect:string};skills:string[];difficulty:1|2|3;support:'guided'|'regular';station:string;optional?:boolean;prerequisites:string[];completion:'all';reward?:{id:string;xp:number}};
export type Activity=Base&(
 |{type:'choice';content:{options:Item[];image?:string};expected:string}
 |{type:'classification'|'matching';content:{items:Item[];targets:Item[]};expected:Record<string,string>}
 |{type:'ordering';content:{items:Item[]};expected:string[]}
 |{type:'investigation';content:{clues:(Item&{detail:string;relevant:boolean})[];options:Item[]};expected:string}
 |{type:'simulation';content:{files:Item[];apps:Item[]};expected:{folder:string;files:string[];app:string}}
);
export type Pack={schema:1;id:string;title:string;experimental:boolean;activities:Activity[]};
export type Attempt={answer:unknown;correct:boolean;assisted:boolean;time:number;item?:string;difficulty?:DifficultyReport;taskState?:Record<string,unknown>;evidenceId?:string};
export type ActivityProgress={started:number;completed?:number;attempts:Attempt[];hints:number;partial:Record<string,any>;solved:string[];reward?:{id:string;xp:number}};
export const stations=[...stationCatalog().map(s=>s.id),...new Set(worldCatalog().flatMap(m=>m.characters.map(c=>"npc:"+c.id)))];
export function validatePack(value:unknown):string[]{
 const errors:string[]=[];const p=value as Pack;
 if(!p||p.schema!==1||!p.id||!p.title||typeof p.experimental!=='boolean'||!Array.isArray(p.activities))return ['Pacote inválido ou versão não suportada.'];
 const ids=new Set<string>();
 for(const a of p.activities){try{
 if(!a.id||ids.has(a.id))throw Error('Identificador ausente ou repetido');ids.add(a.id);
 if(a.lessonId!==p.id||!a.title?.trim()||!a.instructions?.trim()||!stations.includes(a.station)||a.completion!=='all')throw Error('Revise aula, título, instruções, estação e conclusão');
 if(a.optional!==undefined&&typeof a.optional!=='boolean')throw Error('optional deve ser booleano');
 if(!Array.isArray(a.hints)||!a.hints.every(h=>typeof h==='string')||!Array.isArray(a.skills)||!Array.isArray(a.prerequisites)||!a.feedback?.correct||!a.feedback?.incorrect||!a.example||![1,2,3].includes(a.difficulty)||!['guided','regular'].includes(a.support))throw Error('Apoio pedagógico incompleto');
 const list=(items:Item[])=>{if(!Array.isArray(items)||!items.length||new Set(items.map(i=>i.id)).size!==items.length||items.some(i=>!i.id||!i.text||i.image&&!/^(data:image\/(png|jpeg|webp);base64,|https:\/\/)/.test(i.image)))throw Error('Itens ou imagens inválidos');return items.map(i=>i.id)};
 if(a.type==='choice'||a.type==='investigation'){if(!list(a.content.options).includes(a.expected))throw Error('Resposta ausente');if(a.type==='investigation'){list(a.content.clues);if(a.content.clues.some(c=>!c.detail||typeof c.relevant!=='boolean'))throw Error('Pistas incompletas')}}
 else if(a.type==='classification'||a.type==='matching'){const items=list(a.content.items),targets=list(a.content.targets);if(items.some(id=>!targets.includes(a.expected[id]))||Object.keys(a.expected).length!==items.length)throw Error('Correspondências inválidas')}
 else if(a.type==='ordering'){const items=list(a.content.items);if(!Array.isArray(a.expected)||a.expected.length!==items.length||new Set(a.expected).size!==items.length||a.expected.some(id=>!items.includes(id)))throw Error('Sequência inválida')}
 else if(a.type==='simulation'){const files=list(a.content.files),apps=list(a.content.apps);if(!a.expected.folder.trim()||!a.expected.files.length||a.expected.files.some(id=>!files.includes(id))||!apps.includes(a.expected.app))throw Error('Objetivo da simulação inválido')}
 else throw Error('Tipo desconhecido');
 if(a.reward&&(!a.reward.id||!Number.isSafeInteger(a.reward.xp)||a.reward.xp<0))throw Error('Recompensa inválida');
 }catch(e){errors.push(`${a?.id??'?'}: ${e.message}`)}}
 if(errors.length)return errors;
 for(const a of p.activities.filter(a=>!a.optional))if(a.prerequisites.some(id=>p.activities.find(x=>x.id===id)?.optional))errors.push('Atividade obrigatória depende de opcional: '+a.id);
 if(!p.activities.some(a=>!a.optional))errors.push('Cadastre ao menos uma atividade obrigatória.');
 const visiting=new Set<string>(),visited=new Set<string>();const visit=(id:string)=>{if(visiting.has(id)){errors.push('Pré-requisitos cíclicos');return}if(visited.has(id))return;visiting.add(id);for(const dep of p.activities.find(a=>a.id===id)?.prerequisites??[]){if(!ids.has(dep))errors.push('Pré-requisito inexistente: '+dep);else visit(dep)}visiting.delete(id);visited.add(id)};for(const id of ids)visit(id);
 return errors;
}
export function importPack(json:string):Pack{const value=JSON.parse(json),errors=validatePack(value);if(errors.length)throw Error(errors.join('\n'));return value}
export function exportPack(pack:Pack){return JSON.stringify(importPack(JSON.stringify(pack)),null,2)}
