export const perches:Record<string, number[][]>={
  Lum:[[710,846],[654,809]], Mimo:[[950,441],[913,426]],
  Nilo:[[1047,903],[1019,988]], Tuli:[[1528,840],[1561,766]],
  Brisa:[[429,728],[404,765]], Orvalho:[[598,210],[623,173]], Lia:[[618,696],[661,687]]
};
export function choice(seed:number,name:string){
  let h=seed;
  for(const char of name)h=Math.imul(h^char.charCodeAt(0),16777619);
  return (h^(h>>>16))>>>0;
}
let current=0;
export function setVisit(seed:number){current=seed}
export function costume(name:string,seed=current){
  return seed && perches[name] ? choice(seed,name+'look')%3 : 0;
}

export function placeResidents(entities,water,touchesTrail,visit:number){
  for(const e of entities.filter(e=>perches[e.kind])){
    const options=[[e.x,e.y],...perches[e.kind]], first=choice(visit,e.kind)%options.length;
    for(let i=0;i<options.length;i++){
      const [x,y]=options[(first+i)%options.length];
      if(water(x,y)||touchesTrail(x,y,13,35,1))continue;
      if(entities.some(o=>o!==e&&Math.abs(o.x-x)<23&&Math.abs(o.y-y)<18))continue;
      e.x=x;e.y=y;break;
    }
  }
}
