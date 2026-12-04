import {captureTaskState} from '../missions/evidence';
import {read} from '../save';
import {active,currentProgress,progress,review,state} from '../missions/repo';
import {checkCompletion} from '../missions/model';
import {practicePack,experimentalPack} from './content';
import {importPack,exportPack,type Pack,type Activity,type ActivityProgress} from './model';
const key='lumear.activity-engine.v1';
type Store={schema:1;selection:string;packs:Pack[];progress:Record<string,ActivityProgress>;awards:Record<string,number>;migrated?:boolean};
let sandbox:Store|undefined;
export function beginSandbox(pack:Pack){if(sandbox)throw Error('Feche o teste atual primeiro');sandbox={schema:1,selection:pack.id,packs:[structuredClone(pack)],progress:{},awards:{}}}
export function endSandbox(){sandbox=undefined}
export const isSandbox=()=>!!sandbox;
const persist=(s:Store)=>{if(sandbox)sandbox=structuredClone(s);else localStorage.setItem(key,JSON.stringify(s))};
export function store():Store{if(sandbox)return structuredClone(sandbox);const raw=localStorage.getItem(key);const s:Store=raw?JSON.parse(raw):{schema:1,selection:'',packs:[],progress:{},awards:{}};if(s.schema!==1)throw Error('Versão de progresso não suportada.');return s}
export const packs=()=>[practicePack,experimentalPack,...store().packs];
export function installPack(json:string){const p=importPack(json);if(['practice','experimental-files'].includes(p.id))throw Error('Identificador reservado.');const s=store();s.packs=s.packs.filter(x=>x.id!==p.id);s.packs.push(p);persist(s)}
export {exportPack};
export function selectLesson(id:string){if(!sandbox)throw Error('A seleção de aulas é feita pelo currículo oficial.');if(id!==sandbox.selection)throw Error('Aula inexistente no teste.')}
/** Official lesson/review always wins over legacy experimental selection. */
export function selectedPack(){const s=store();if(isSandbox())return s.packs.find(p=>p.id===s.selection);return active()?.blueprint?.lesson}
export function stationAvailable(station:string){return !!selectedPack()?.activities.some(a=>a.station===station)}
const progressKey=(a:Activity)=>a.lessonId+'/'+a.id;
const fresh=():ActivityProgress=>({started:Date.now(),attempts:[],hints:0,partial:{},solved:[]});
export function getProgress(a:Activity):ActivityProgress{if(!sandbox){const v=active();return (v&&v.lesson===a.lessonId?currentProgress(v.id)?.activities?.[a.id]:undefined)??fresh()}return sandbox.progress[progressKey(a)]??fresh()}
export async function update(a:Activity,fn:(p:ActivityProgress)=>void){if(selectedPack()?.id!==a.lessonId||(!sandbox&&!selectedPack()?.activities.some(x=>x.id===a.id&&JSON.stringify(x)===JSON.stringify(a))))throw Error('A aula mudou. Feche esta atividade.');if(sandbox){const p=sandbox.progress[progressKey(a)]??=fresh();fn(p);return p}const v=active();let result:ActivityProgress;await progress(v.id,p=>{const item=(p.activities??={})[a.id]??=fresh();fn(item);result=structuredClone(item);checkCompletion(v,p)});return result!}
export function attempt(a:Activity,answer:unknown,item?:string){return update(a,p=>{
 let correct=false;
 if(a.type==='choice'||a.type==='investigation')correct=answer===a.expected&&(a.type!=='investigation'||a.content.clues.filter(c=>c.relevant).every(c=>(p.partial.examined??[]).includes(c.id)));
 else if(a.type==='classification'||a.type==='matching')correct=!!item&&a.content.items.some(i=>i.id===item)&&a.expected[item]===answer;
 else if(a.type==='ordering')correct=JSON.stringify(answer)===JSON.stringify(a.expected);
 else if(a.type==='simulation')correct=(p.partial.folders??[]).includes(a.expected.folder)&&a.expected.files.every(id=>p.partial.locations?.[id]===a.expected.folder)&&Object.keys(p.partial.locations??{}).filter(id=>p.partial.locations[id]===a.expected.folder).every(id=>a.expected.files.includes(id))&&p.partial.app===a.expected.app;
 p.attempts.push({answer,correct,item,time:Date.now(),assisted:p.hints>0||p.attempts.some(t=>!t.correct),taskState:!correct?captureTaskState(a,p):undefined});
 if(correct&&item&&!p.solved.includes(item))p.solved.push(item);
 if(correct&&((a.type!=='classification'&&a.type!=='matching')||p.solved.length===a.content.items.length))p.completed??=Date.now();
 })}
export function hint(a:Activity){return update(a,p=>{p.hints++})}
export function available(a:Activity,pack:Pack){return a.prerequisites.every(id=>{const dep=pack.activities.find(x=>x.id===id);return dep&&!!getProgress(dep).completed})}
