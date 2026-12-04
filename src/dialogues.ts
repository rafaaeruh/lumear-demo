import village from './village-lines.json';
import forest from './forest-lines.json';

export const catalogs = {village,forest};
type Line = {id:string,category:string,text:string};
type Bag = {current:string,used:string[]};
export type Selections = {epoch:number,bags:Record<string,Bag>};

export function selectLines(catalog:Record<string,Line[]>, epoch:number, previous?:Selections):Selections {
  const bags:Record<string,Bag>={};
  for(const [name, lines] of Object.entries(catalog)){
    const ids=lines.map(line=>line.id), old=previous?.bags[name];
    let used=old?.used.filter(id=>ids.includes(id))??[];
    if(previous?.epoch===epoch && old && ids.includes(old.current)){
      bags[name]={current:old.current,used};
      continue;
    }
    let choices=ids.filter(id=>!used.includes(id));
    if(!choices.length){used=[];choices=ids.filter(id=>id!==old?.current || ids.length===1)}
    const current=choices[Math.floor(Math.random()*choices.length)];
    bags[name]={current,used:[...used,current]};
  }
  return {epoch,bags};
}
export function selectedText(region:keyof typeof catalogs, name:string, selection?:Selections){
  return catalogs[region][name]?.find(line=>line.id===selection?.bags[name]?.current)?.text;
}
