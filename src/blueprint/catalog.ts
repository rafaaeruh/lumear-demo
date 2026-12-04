import {maps} from '../world';
export const activityTypes=['choice','classification','ordering','matching','investigation','simulation'] as const;
export function worldCatalog(){return [...Object.entries(maps).map(([id,m])=>({id,name:m.name,description:'Mapa explorável do Lumear',characters:m.actors.map(([name])=>({id:name,name})),objects:m.props.map(([kind,x,y])=>({id:id+'/'+kind,kind:String(kind),name:String(kind),location:{x,y},supported:String(kind).startsWith('practice-')?[...activityTypes]:[]}))}))]}
export function stationCatalog(){return worldCatalog().flatMap(m=>m.objects.filter(o=>o.supported.length).map(o=>({id:o.kind,name:({'practice-basics':'Cesta das Descobertas','practice-order':'Trilha de Instruções','practice-repair':'Oficina de Teo'})[o.kind]??o.kind,map:m.name}))) }
