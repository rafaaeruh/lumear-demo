(() => {
 const A=window.LastArchive;
 A.fresh=()=>({version:1,chapter:0,room:'workshop',x:170,y:640,flags:{},items:[],docs:[],achievements:[],hints:{},settings:{music:30,effects:45,reduced:true,light:true,subtitles:true,keys:{up:'w',down:'s',left:'a',right:'d',interact:'e',run:'Shift',inventory:'Tab',lamp:'f'}}});
 A.read=()=>{try{const s=JSON.parse(localStorage.getItem('lumear.last-archive.v1'));if(!s)return null;if(s.version!==1||!A.content.rooms[s.room]||![0,1].includes(s.chapter)||!Number.isFinite(s.x)||!Number.isFinite(s.y)||!s.flags||!Array.isArray(s.items)||!Array.isArray(s.docs)||!Array.isArray(s.achievements))return null;const d=A.fresh();return {...d,...s,hints:s.hints||{},settings:{...d.settings,...s.settings,keys:{...d.settings.keys,...s.settings?.keys}}}}catch{return null}};
 A.write=s=>{try{localStorage.setItem('lumear.last-archive.v1',JSON.stringify(s));return true}catch{return false}};
 A.box=o=>['desk','shelf','bench'].includes(o.kind)?{x:o.x-55,y:o.y-10,w:110,h:30}:['crate','locker','panel','terminal','plant','mirror'].includes(o.kind)?{x:o.x-18,y:o.y-8,w:36,h:22}:null;
 A.blocked=(room,x,y)=>x<46||y<130||x>room.size[0]-46||y>room.size[1]-42||room.objects.some(o=>{const b=A.box(o);return b&&x+9>b.x&&x-9<b.x+b.w&&y+5>b.y&&y-5<b.y+b.h});
 A.move=(room,p,dx,dy)=>{const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/2));for(let i=0;i<n;i++){if(!A.blocked(room,p.x+dx/n,p.y))p.x+=dx/n;if(!A.blocked(room,p.x,p.y+dy/n))p.y+=dy/n}};
 A.sight=(room,a,b)=>{const n=Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)/12);for(let i=1;i<n;i++)if(A.blocked(room,a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false;return true};
 // Small navigation grid, recomputed only when the destination changes; same solids as player.
 A.path=(room,a,b)=>{const step=24,w=Math.ceil(room.size[0]/step),h=Math.ceil(room.size[1]/step),cell=p=>[Math.round(p.x/step),Math.round(p.y/step)],start=cell(a),end=cell(b),key=(x,y)=>y*w+x,q=[start],prev=new Map([[key(...start),null]]);let found=null;for(let i=0;i<q.length;i++){const [x,y]=q[i];if(Math.abs(x-end[0])+Math.abs(y-end[1])<2){found=[x,y];break}for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,k=key(nx,ny);if(nx<0||ny<0||nx>=w||ny>=h||prev.has(k)||A.blocked(room,nx*step,ny*step))continue;prev.set(k,[x,y]);q.push([nx,ny])}}const out=[];while(found&&prev.get(key(...found))){out.unshift({x:found[0]*step,y:found[1]*step});found=prev.get(key(...found))}return out};
 A.creature=(o)=>({...o,state:'patrol',timer:0,repath:0,path:[],last:null,home:{x:o.x,y:o.y},target:{x:o.x-160,y:o.y}});
 A.think=(room,c,p,dt,{running,hidden,lamp,reduced})=>{
  const distance=Math.hypot(c.x-p.x,c.y-p.y),sees=c.kind!=='silent'&&!hidden&&distance<(lamp?285:165)&&A.sight(room,c,p),hears=running&&!hidden&&distance<330;
  c.timer-=dt;c.repath-=dt;
  if(sees||hears){c.state=sees?'chase':'investigate';c.last={x:p.x,y:p.y};c.target=c.last;c.timer=4}
  else if(['chase','investigate'].includes(c.state)&&c.timer<=0){c.state='search';c.timer=5}
  else if(c.state==='search'&&c.timer<=0){c.state='patrol';c.target=c.home}
  if(Math.hypot(c.x-c.target.x,c.y-c.target.y)<25&&c.state==='patrol')c.target=c.target===c.home?{x:c.home.x-190,y:c.home.y+50}:c.home;
  if(c.repath<=0){c.path=A.path(room,c,c.target);c.repath=.65}
  const t=c.path[0];if(t){const dx=t.x-c.x,dy=t.y-c.y,d=Math.hypot(dx,dy),speed=(c.state==='chase'?100:55)*(reduced?.65:1);if(d<6)c.path.shift();else A.move(room,c,dx/d*speed*dt,dy/d*speed*dt)}
  return !hidden&&distance<21;
 };
})();
