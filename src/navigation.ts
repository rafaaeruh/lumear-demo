import { footprint, obstructed } from "./footprints";

// Static and moving obstacles share one snapshot for the duration of a command.
function collisionSnapshot(world) {
  const buckets = new Map<number, typeof world.entities>();
  const stride = Math.ceil(world.w / 64) + 2;
  const key = (x,y) => Math.floor(y / 64) * stride + Math.floor(x / 64);
  for (const entity of world.entities) {
    const radius = footprint(entity.kind)[2];
    for(let row=Math.floor((entity.y-48)/64);row<=Math.floor((entity.y+20)/64);row++)
      for(let col=Math.floor((entity.x-radius)/64);col<=Math.floor((entity.x+radius)/64);col++){
        const id=row*stride+col;
        if(!buckets.has(id))buckets.set(id,[]);
        buckets.get(id)!.push(entity);
      }
  }
  const local={...world,entities:[]};
  return (x,y)=>{
    local.entities=buckets.get(key(x,y))??[];
    return obstructed(local,x,y);
  };
}

// A four-connected grid avoids corner cutting. Sampling each edge catches thin fences.
export function route(world, sx:number, sy:number, tx:number, ty:number, reach:number) {
  const blocked=collisionSnapshot(world);
  function clear(x,y,a,b){
    const steps=Math.max(1,Math.ceil(Math.hypot(x-a,y-b)/2));
    for(let i=1;i<=steps;i++)if(blocked(x+(a-x)*i/steps,y+(b-y)*i/steps))return false;
    return true;
  }
  function search(margin:number){
    const cell=8, left=Math.max(3,Math.min(sx,tx)-margin), top=Math.max(3,Math.min(sy,ty)-margin);
    const right=Math.min(world.w-3,Math.max(sx,tx)+margin), bottom=Math.min(world.h-3,Math.max(sy,ty)+margin);
    const cols=Math.ceil((right-left)/cell)+1, rows=Math.ceil((bottom-top)/cell)+1;
    const pos=(i:number)=>[Math.min(right,left+i%cols*cell),Math.min(bottom,top+Math.floor(i/cols)*cell)];
    const start=Math.round((sy-top)/cell)*cols+Math.round((sx-left)/cell);
    const parent=new Int32Array(cols*rows).fill(-1), queue:number[]=[];
    for(const n of [start,start-1,start+1,start-cols,start+cols]){
      if(n<0||n>=parent.length)continue;
      const [a,b]=pos(n);
      if(Math.hypot(a-sx,b-sy)<16&&clear(sx,sy,a,b)){parent[n]=n;queue.push(n)}
    }
    let best=-1,distance=Infinity;
    for(let j=0;j<queue.length;j++){
      const n=queue[j],[x,y]=pos(n),d=Math.hypot(x-tx,y-ty);
      if(d<distance){best=n;distance=d}
      if(d<=reach || (d<=cell && clear(x,y,tx,ty))){best=n;distance=d;break}
      for(const k of [n-cols,n+cols,n-1,n+1]){
        if(k<0||k>=parent.length||parent[k]!==-1)continue;
        const [a,b]=pos(k);
        if(Math.abs(a-x)>cell+0.01||!clear(x,y,a,b))continue;
        parent[k]=n;queue.push(k);
      }
    }
    if(best<0||distance>(reach||48))return [];
    const path:number[][]=[];
    for(let n=best;;n=parent[n]){path.push(pos(n));if(parent[n]===n)break}
    path.reverse();
    const [x,y]=path[path.length-1];
    if(!reach&&clear(x,y,tx,ty))path.push([tx,ty]);
    return path;
  }
  const local=search(180);
  return local.length?local:search(Math.max(world.w,world.h));
}
