import type {Meeting,Resident} from './routines';
// Ground-level pixel art, using the same muted palette as the existing forest.
const ink='#655268',cream='#f7e7cf',wood='#97766f',leaf='#849e8e';
function pen(c:CanvasRenderingContext2D){
 const r=(x:number,y:number,w:number,h:number,color:string)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)};
 const oval=(x:number,y:number,rx:number,ry:number,color:string)=>{c.fillStyle=color;c.beginPath();c.ellipse(Math.round(x),Math.round(y),rx,ry,0,0,7);c.fill()};
 const line=(a:number,b:number,d:number,e:number,color:string,width=1)=>{c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(Math.round(a)+.5,Math.round(b)+.5);c.lineTo(Math.round(d)+.5,Math.round(e)+.5);c.stroke()};
 const cup=(x:number,y:number)=>{r(x-4,y-5,8,7,ink);r(x-3,y-4,6,5,cream);r(x+3,y-4,3,4,ink);r(x+4,y-3,1,2,cream);r(x-2,y-4,4,1,'#98746b')};
 const book=(x:number,y:number)=>{r(x-9,y-5,18,10,ink);r(x-8,y-4,7,7,cream);r(x+1,y-4,7,7,'#e9d7bb');for(let j=0;j<3;j++){r(x-6,y-3+j*2,4,1,'#af9da0');r(x+2,y-3+j*2,4,1,'#af9da0')}};
 return {r,oval,line,cup,book};
}
export function paintMeeting(c:CanvasRenderingContext2D,m:Meeting,t=0,ox=0,oy=0){
 const x=Math.round(m.x-ox),y=Math.round(m.y-oy);c.save();c.translate(x,y);const {r,oval,line,cup,book}=pen(c);
 const palette=['#ca9bb1','#a7b6cc','#b6b99a'],cloth=palette[m.variant];
 const blanket=()=>{oval(0,5,32,17,'#63556d35');r(-30,-12,60,29,ink);r(-29,-11,58,27,cream);for(let j=0;j<5;j++)for(let i=0;i<10;i++)if((i+j)%2===0)r(-28+i*6,-10+j*5,5,5,cloth);for(let i=-27;i<29;i+=5){r(i,-14,2,2,cream);r(i,17,2,2,cream)}};
 const basket=(a:number,b:number)=>{r(a-8,b-5,16,10,ink);r(a-7,b-4,14,8,'#bd9870');for(let i=-6;i<7;i+=3)r(a+i,b-3,1,7,'#e1bc87');line(a-5,b-5,a-4,b-10,ink);line(a-4,b-10,a+4,b-10,ink);line(a+4,b-10,a+6,b-5,ink);oval(a-2,b-5,3,2,'#dc9a9e');oval(a+3,b-5,3,2,'#e3cc86')};
 if(m.activity==='picnic'){blanket();basket(-16,-4);oval(9,-1,9,5,ink);oval(9,-2,8,4,cream);for(const [a,b] of [[5,-2],[10,-3],[13,0]]){oval(a,b,3,2,'#cba06e');r(a,b-1,1,1,ink)}cup(-1,10);cup(23,8);r(-6,-10,9,7,ink);r(-5,-9,7,5,'#aaadb9');r(-3,-12,3,2,cream);}
 else if(m.activity==='reading'){blanket();book(-11,0);book(14,5);r(12,-9,15,5,ink);r(13,-8,13,3,'#a8b9a5');cup(-23,8);cup(23,-5)}
 else if(m.activity==='boardgame'){blanket();r(-15,-10,30,22,ink);r(-14,-9,28,20,cream);for(let j=0;j<5;j++)for(let i=0;i<7;i++)if((i+j)%2===0)r(-14+i*4,-9+j*4,4,4,'#b49bad');for(const [a,b,color] of [[-9,-5,'#8ba798'],[6,2,'#bf889e'],[10,-5,'#b59469'],[-1,6,'#8a86ac']] as const){oval(a,b,2,2,ink);r(a-1,b-3,3,3,color)}cup(-23,8);r(20,-5,5,5,cream);r(22,-3,1,1,ink)}
 else if(m.activity==='fishing'){oval(0,0,23,10,'#8e849d55');r(-11,-3,12,9,ink);r(-10,-2,10,7,'#a7b9c4');r(-10,-4,10,2,cream);line(-10,-3,-8,-8,ink);line(-8,-8,-2,-8,ink);line(-2,-8,0,-3,ink);r(7,-1,11,4,wood);r(8,0,8,1,cream);oval(15,7,5,2,'#b1a7ba')}
 else if(m.activity==='gardening'){oval(0,3,29,12,'#a49a92');for(let j=0;j<3;j++)for(let i=0;i<5;i++){let a=-20+i*10,b=-3+j*6;line(a,b,a,b-7,leaf,2);oval(a-2,b-3,3,1,leaf);oval(a,b-8,3,2,[cloth,'#e3c783','#e2b8c5'][(i+j)%3]);r(a,b-8,1,1,cream)}r(-28,6,12,8,ink);r(-27,7,10,6,'#b0c3ca');line(-17,9,-11,4,ink,3);r(-13,2,4,2,cream);line(-28,7,-32,8,ink,2)}
 else if(m.activity==='inventing'){oval(0,9,27,9,'#65526840');r(-21,-9,42,17,ink);r(-20,-8,40,12,wood);r(-18,-7,36,2,'#c6a596');r(-16,7,4,6,ink);r(12,7,4,6,ink);book(-10,-2);r(6,-15,13,17,ink);r(7,-14,11,15,'#a5a4ba');r(8,-12,9,5,'#cbd9ca');r(10,-10,4,2,'#f6dfa3');line(8,-15,5,-20,ink,2);r(12,-4,3,3,'#c88e9b');line(-19,2,-3,3,cream,2)}
 else if(m.activity==='stargazing'){blanket();book(14,5);line(-9,9,1,-11,ink,3);line(10,9,1,-11,ink,3);line(1,9,1,-11,wood,2);line(-13,-15,12,-27,ink,10);line(-13,-15,12,-27,'#a7a6c6',7);line(9,-25,13,-27,cream,8);line(-15,-14,-12,-16,cream,6);}
 else if(m.activity==='chat'||m.activity==='rest'){oval(0,6,28,12,'#65526835');for(const a of [-17,17]){oval(a,1,12,6,ink);oval(a,0,11,5,cloth);line(a-8,0,a+8,0,cream)}cup(0,-6);basket(0,9)}
 else if(m.activity==='walking'){for(let j=0;j<3;j++){oval(-12+j*10,j%2*5,5,2,'#a59aaf');oval(-12+j*10,j%2*5-1,4,1,'#d9c7cc')}}
 c.restore();
}
const outfits:Record<string,[string,string]> = {
 Luma:['#b76879','#ebbf9e'],Bento:['#638a85','#ae7965'],Cora:['#b97060','#d39c80'],
 Pipo:['#9283a9','#ebbf9e'],Amora:['#749764','#ae7965'],Teo:['#b68b62','#d39c80'],
 Celeste:['#887aa5','#ebbf9e'],Mimo:['#c8829e','#d9a6c5'],Tuli:['#bd858d','#f4d2ae'],
 Nilo:['#619789','#8ab48c'],Lia:['#92a06c','#f4d4af'],Orvalho:['#829bb3','#acd0ce'],Brisa:['#b3a9c4','#ddd1e4']
};
export function drawResident(c:CanvasRenderingContext2D,e:Resident,img:HTMLImageElement,x:number,y:number,t:number){
 const {r,oval,line,book,cup}=pen(c),a=e.activity;
 const [cloth,skin]=outfits[e.kind]??[leaf,cream];
 const seated=['picnic','reading','boardgame','chat','rest'].includes(a);
 const beat=Math.sin(t*2.4+e.group),lift=Math.round((beat+1)*1.4);
 c.save();c.translate(x,y);c.scale(e.facing,1);
 oval(0,0,11,3,'#65526842');
 const headY=seated?-29:a==='gardening'?-31:-36;
 const torso=headY+18;
 // Legs and boots are drawn separately, so the knees can turn toward the activity.
 for(const side of [-1,1]){
   const stride=a==='walking'?Math.round(beat*2)*side:0;
   if(seated){
     oval(side*5,-4,5,3,ink);r(side*6-3,-5,6,3,cloth);r(side*8-2,-2,5,3,ink);
   }else{r(side*4-2,torso+9,4,8+stride,ink);r(side*4-2,-3+stride,6,3,ink)}
 }
 oval(0,torso+5,7,seated?6:9,ink);oval(0,torso+5,6,seated?5:8,cloth);
 r(-5,torso+3,10,2,'#f0c899');
 const headPixels=Math.round(img.height*(img.width===34?.58:.65));
 c.drawImage(img,0,0,img.width,headPixels,-17+(a==='gardening'?2:0),headY,34,Math.round(headPixels*37/img.height));
 const arm=(side:number,hx:number,hy:number)=>{
   const sx=side*5,sy=torso+3,ex=side*8,ey=sy+4;
   line(sx,sy,ex,ey,ink,5);line(ex,ey,hx,hy,ink,4);
   line(sx,sy,ex,ey,cloth,3);line(ex,ey,hx,hy,skin,2);r(hx-1,hy-1,3,3,skin);
 };
 if(a==='reading'){
   book(1,-7);arm(-1,-6,-7);arm(1,8,-7);r(3,-11,2,4,'#bf7b85');
 }else if(a==='picnic'){
   cup(5,-8-lift);arm(1,9,-9-lift);arm(-1,-3,-5);
 }else if(a==='rest'){arm(-1,-3,-5);arm(1,1,-5)}
 else if(a==='chat'){arm(1,10,-11-lift);arm(-1,-3,-5)}
 else if(a==='boardgame'){oval(11,-5-lift,2,2,'#deaa77');arm(1,9,-5-lift);arm(-1,-5,-6)}
 else if(a==='gardening'){
   r(5,-10,10,7,ink);r(6,-9,8,5,'#7daeb0');line(14,-7,20,-11,ink,3);
   for(let j=0;j<3;j++)r(19+j,-9+j+lift,1,2,'#d0e4d8');
   arm(1,11,-11);arm(-1,4,-8);
 }else if(a==='inventing'){
   line(5,-8,12,-17-lift,wood,2);line(9,-19-lift,16,-15-lift,ink,4);arm(1,8,-12);arm(-1,1,-8);
 }else if(a==='fishing'){
   line(4,-10,25,-32+lift,wood,2);line(25,-32+lift,31,7,'#c5b8b2');oval(31,8,2,2,'#d690a5');arm(1,9,-15);arm(-1,4,-10);
 }else if(a==='stargazing'){arm(1,7,-20);arm(-1,-3,-12)}
 else{arm(-1,-7,-10+lift);arm(1,8,-8-lift)}
 c.restore();
}