import type {Blueprint} from './model';
import {validateBlueprint} from './model';
import {publishBlueprint,archiveLesson} from '../missions/repo';
export type Draft={id:string;status:'draft'|'published'|'archived';blueprint:Blueprint;legacyRevision?:boolean};
const key='lumear.blueprint.v1';
export const drafts=():Draft[]=>JSON.parse(localStorage.getItem(key)||'[]');
export function saveDraft(d:Draft){const all=drafts(),i=all.findIndex(x=>x.id===d.id);if(i<0)all.push(d);else all[i]=d;localStorage.setItem(key,JSON.stringify(all))}
export async function publish(d:Draft){await publishBlueprint(d.blueprint,!!d.legacyRevision);d.status='published';saveDraft(d)}
export function remove(id:string){localStorage.setItem(key,JSON.stringify(drafts().filter(d=>d.id!==id)))}
