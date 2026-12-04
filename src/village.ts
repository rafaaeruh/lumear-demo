import {routineEpoch} from "./routines";
import {paintMeeting} from "./routine-art";

function brushes(c:CanvasRenderingContext2D) {
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)};
  const oval=(x,y,rx,ry,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill()};
  const bloom=(x,y,color)=>{
    rect(x,y-6,1,7,"#527b67");rect(x-3,y-3,3,2,"#749664");rect(x+1,y-4,3,2,"#809e70");
    rect(x-3,y-8,7,2,color);rect(x-1,y-10,3,6,color);rect(x,y-8,2,2,"#ffdd86");
  };
  return {rect,oval,bloom};
}
const petals=["#f5aaa8","#fff0cc","#d6b1d4","#ffc678"];
export function landscape(c,entities,art,w,h){
  const {rect,oval,bloom}=brushes(c),epoch=routineEpoch("village");
  function border(x,y,length,style){
    oval(x,y,length,7,"#92a181");
    for(let i=-length+3;i<length;i+=5){
      const fall=Math.round(Math.cos(i/length*1.55)*4);
      oval(x+i,y+fall,3,2,"#b5aa92");rect(x+i-2,y+fall-1,3,1,"#e3cfaa");
      oval(x+i,y+fall-4,4,3,["#829765","#acc18c","#779979"][Math.abs(i)%3]);
    }
    for(let i=-length+4;i<length-2;i+=5){
      const offset=Math.sin(i*.4)*2;
      bloom(x+i,y+offset,petals[(Math.abs(i)+style+epoch)%4]);
    }
  }
  const fountain=entities.find(e=>e.kind==="fonte");
  for(const [dx,dy,n] of [[-48,-14,18],[-54,17,12],[42,-23,16],[32,30,11]])border(fountain.x+dx,fountain.y+dy,n,1);
  for(const home of entities.filter(e=>e.kind.startsWith("casa"))){
    const style=Number(home.kind.slice(4));
    for(let j=0;j<5;j++){
      const x=home.x+Math.sin(j+style)*4,y=home.y+6+j*5;
      oval(x,y,9-j/2,3,"#9f998b");oval(x,y-1,8-j/2,2,"#e3cdb3");
    }
    border(home.x-64,home.y-2,18,style);border(home.x+65,home.y-3,14,style+1);
    const x=home.x+46,y=home.y+3;
    rect(x-4,y-8,9,8,"#986a66");rect(x-5,y-9,11,3,"#e7a27f");bloom(x,y-9,petals[style%4]);
  }
  const x=w*.139,y=h*.557;
  oval(x,y,65,28,"#83957e");oval(x,y-2,63,26,"#d5c9a5");oval(x,y-2,60,24,"#75a9ad");
  for(let i=0;i<17;i++){
    const dx=Math.sin(i*41)*45,dy=Math.cos(i*29)*13;
    rect(x+dx,y+dy,4+i%6,1,"#bbd9cf");
    if(i<5){oval(x+dx,y+dy,4,2,"#91b385");bloom(x+dx,y+dy+2,"#f2c9cb")}
  }
  for(let i=0;i<9;i++)c.drawImage(art["flora"+(i+3)%16],x-60+i*11,y+15+Math.sin(i)*4);
  // Low timber-edged beds beside the western gardening clearing.
  for(let j=0;j<3;j++){
    const gx=421+j%2*7,gy=910+j*15;
    rect(gx-26,gy-5,52,11,"#876e64");rect(gx-24,gy-5,48,8,"#ab8771");
    for(let i=0;i<7;i++)bloom(gx-20+i*7,gy+1-i%2,petals[(i+j+epoch)%4]);
  }
  const fixed=(activity,x,y)=>paintMeeting(c,{activity,x,y,variant:epoch%3});
  fixed("reading",1077,630);fixed("gardening",392,945);
  if(epoch%4===2)fixed("boardgame",1139,627);
}
export function garland(c,x,y,width,t){
  const {rect}=brushes(c);
  for(let i=0;i<=width;i++){
    const drop=8*Math.sin(i/width*Math.PI),cy=y+drop;
    rect(x+i,cy,1,1,"#755c67");
    if(i%13===6){
      const sway=Math.round(Math.sin(t*1.7+i)*1.4);
      for(let row=0;row<6;row++)rect(x+i+row*.5+sway*row/6,cy+1+row,7-row,1,petals[Math.floor(i/13)%4]);
    }
  }
}
export function villageWater(c,x,y,t){
  const {rect,oval}=brushes(c),stone="#827886",edge="#e9d8c0",pool="#63a6b2";
  oval(x,y-2,30,10,stone);oval(x,y-5,30,11,"#c6b5aa");
  for(let i=-24;i<=24;i+=8)rect(x+i,y+1-Math.pow(i/17,2),1,4,"#9f9096");
  oval(x,y-8,30,10,edge);oval(x,y-8,26,7,pool);oval(x,y-7,22,5,"#8dc6c7");
  for(const side of [-1,1]){
    const ripple=1+Math.floor((t*3+side+3)%4);
    oval(x+side*17,y-8,ripple+2,1,"#dfefdb");
    for(let i=0;i<12;i++){
      const h=i*.98;
      rect(x+side*(9+i*.7),y-22+h,2,2,(Math.floor(t*5+i)%4===0)?"#fff0d1":"#aedcda");
    }
  }
  oval(x,y-8,8,3,stone);rect(x-4,y-22,9,14,"#b09f9e");rect(x-3,y-22,3,13,edge);
  oval(x,y-21,12,5,"#b5a4a5");oval(x,y-24,14,4,edge);oval(x,y-25,11,2,pool);
  for(let i=0;i<8;i++){const spread=Math.sin(i/8*Math.PI)*4;for(const side of [-1,1])rect(x+side*spread,y-34+i,2,2,"#d3ece2")}
  rect(x-1,y-39,3,9,"#e2b275");rect(x-4,y-36,9,3,"#f8d78c");rect(x,y-36,2,3,"#fff5cf");
}
export function meadowBreeze(c,ox,oy,t){
  const {rect,oval}=brushes(c);
  // Clusters of tall anemones at the pond, spring and pergola.
  for(const [wx,wy] of [[823,665],[917,628],[410,891],[310,867],[885,151],[1037,151],[775,1250]]){
    const x=wx-ox,y=wy-oy;
    if(x < -16 || x > 660 || y < -8 || y > 376)continue;
    for(let j=0;j<5;j++){
      const bx=x+j*3,by=y+j%2*3,sway=Math.round(Math.sin(t*1.8+wx+j*.4));
      rect(bx,by-5,1,6,"#65806a");rect(bx+sway,by-9,1,5,"#65806a");rect(bx-2,by-4,3,2,"#85a075");
      oval(bx+sway,by-9,2.5,2,petals[j%4]);rect(bx+sway,by-10,1,2,"#fff0b9");
    }
    const bx=x+13+Math.round(Math.sin(t*.85+wx)*12),by=y-17+Math.round(Math.cos(t*1.12+wx)*5);
    rect(bx,by,1,3,"#795c69");rect(bx-2,by-1,2,2,"#f4be87");rect(bx+1,by-2,1+Math.round((1+Math.sin(t*9))/2),3,"#fff1b5");
  }
}
