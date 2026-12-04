/** Original pixel-art furniture, in logical world pixels. Decorative ground is walkable. */
export function paintLearningStation(c:CanvasRenderingContext2D,k:string,x:number,y:number,t=0,enabled=true){
 c.save();c.translate(x,y);
 const box=(x:number,y:number,w:number,h:number,color:string)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 const dark='#514b50',wood='#94765d',light='#d7b98a',leaf='#749078';
 c.fillStyle='#b8ae8740';c.beginPath();c.ellipse(0,1,31,12,0,0,Math.PI*2);c.fill();
 for(const [a,b] of [[-26,3],[23,5],[-23,-9],[25,-12]]){box(a,b,5,2,'#92988a');box(a+1,b-2,3,2,'#bdc0a5')}
 for(const a of [-29,27]){box(a,-5,2,8,leaf);box(a-3,-3,4,2,leaf);box(a+1,-7,3,3,'#d9c6a3');box(a+2,-6,1,1,'#b38c70')}
 c.fillStyle='#40384b35';c.beginPath();c.ellipse(0,0,22,5,0,0,7);c.fill();
 box(-17,-18,5,18,dark);box(12,-18,5,18,dark);box(-15,-17,2,15,wood);box(13,-17,2,15,wood);
 box(-22,-20,44,5,dark);box(-22,-21,44,3,light);box(-18,-13,35,2,wood);
 if(k==='practice-basics'){
 box(-16,-34,30,13,dark);box(-14,-34,26,12,'#bd9666');
 for(let a=-13;a<13;a+=5)box(a,-33,2,11,'#e0be86');box(-15,-29,28,2,wood);box(-15,-24,28,2,wood);
 box(-11,-42,20,3,wood);box(-14,-39,3,6,wood);box(9,-39,3,6,wood);
 box(-7,-36,10,6,'#839c8c');box(2,-39,7,8,'#dfd6b1');
 }else if(k==='practice-order'){
 box(-19,-37,38,15,wood);box(-17,-36,16,12,'#e7dabb');box(1,-36,16,12,'#f5e9cb');box(-1,-37,2,15,dark);
 for(let j=0;j<3;j++){box(-13,-33+j*3,10-j*2,1,'#a99a7f');box(4,-33+j*3,9,1,'#a99a7f')}
 box(12,-35,2,16,'#a97978');
 }else{
 box(-17,-47,32,25,dark);box(-15,-45,28,21,'#c1b9a0');box(-12,-42,21,14,'#526e69');box(-10,-40,17,10,'#8aa99a');
 box(-7,-38,7,1,'#d5e4c1');box(-7,-36,11,1,'#bfd3b3');box(-7,-34,9,1,'#bfd3b3');box(10,-29,2,2,'#e2c58a');box(-5,-23,10,2,wood);
 box(-13,-19,24,2,'#e5d5ab');for(let j=-10;j<10;j+=4)box(j,-19,2,1,'#8e8a79');
 }
 box(19,-33,3,12,wood);box(17,-36,7,3,dark);box(18,-33,5,7,'#c5b37e');box(19,-32,3,4,enabled?(Math.sin(t*2)>0?'#f2dfa3':'#dfc88e'):'#77786d');
 box(-22,-43,3,15,leaf);box(-24,-42,5,3,leaf);box(-21,-36,5,3,'#91a081');
 c.restore();
}
