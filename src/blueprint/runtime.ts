import {active,review,state,progress} from '../missions/repo';
import type {Blueprint} from './model';
import {selectedPack,getProgress,isSandbox} from '../activities/store';
import {reader} from '../missions/reader';
import {button,node,sheet} from '../missions/ui';
import {openStation} from '../activities/ui';
let preview:Blueprint|undefined;
export const setPreview=(b?:Blueprint)=>{preview=b};
export function currentBlueprint():Blueprint|undefined{return isSandbox()?preview:active()?.blueprint}
export function materialButtons(parent:HTMLElement,b=currentBlueprint()){if(!b)return;for(const m of b.materials)if(m.pdf)parent.append(button('Ler '+m.title,()=>{const v=active(),sandbox=isSandbox(),key='lumear.material-page.'+m.pdf;const start=sandbox||review?1:Number(localStorage.getItem(key)||1);reader({title:m.title,pdf:m.pdf} as any,start,async page=>{if(!sandbox&&!review&&active()?.id===v?.id)localStorage.setItem(key,String(page))})}))}
export function missionDialog(character:string,after:()=>void){const b=currentBlueprint(),missions=b?.missions.filter(m=>m.character===character)??[],station='npc:'+character,activities=b?.lesson.activities.filter(a=>a.station===station)??[];if(!b||(!missions.length&&!activities.length))return false;const d=sheet(character,after,'station-practice');for(const m of missions){const done=m.activities.filter(id=>!b.lesson.activities.find(a=>a.id===id)?.optional).every(id=>{const a=b.lesson.activities.find(a=>a.id===id);return a&&!!getProgress(a).completed});d.body.append(node('h3',m.title),node('p',done?m.end:m.intro))}if(activities.length)d.body.append(button('Iniciar desafios de '+character,()=>openStation(station,()=>{})));materialButtons(d.body,b);return true}
