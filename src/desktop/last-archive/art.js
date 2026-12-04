(() => {
 const A=window.LastArchive;
 // Hand-authored pixel silhouettes, painted at integer coordinates; no external assets.
 const human=['....hhhh....','...hhhhhh...','...hsssssh..','...hsekskh..','....ssss....','.....ss.....','...ccbbcc...','..scccbbcs..','..scccbbcs..','...ccccc....','...ppppp....','...pp.pp....','...pp.pp....','...kk.kk....'];
 const ghost=['....wwww....','..wwwwwwww..','.wwwwwwwwww.','.wwwkwwkwww.','.wwwwwwwwww.','..wwwkkwww..','..wwwwwwww..','..wwwwwwww..','.wwwwwwwwww.','.ww.wwww.ww.','....w..w....'];
 const watcher=['.....hhh.....','....hhhhh....','....hwwwh....','....hhhhh....','.....hhh.....','...hhhhhhh...','..hhhhhhhhh..','..hhhhhhhhh..','.hhhhhahhhhh.','.hhhhhahhhhh.','.hhhhhahhhhh.','..hhhhahhhh..','..hhhhhhhhh..','...hhh.hhh...','...hhh.hhh...','...hhh.hhh...','...kkk.kkk...'];
 function pixels(ctx,rows,x,y,palette,scale=2){rows.forEach((r,j)=>[...r].forEach((v,i)=>{if(palette[v]){ctx.fillStyle=palette[v];ctx.fillRect(Math.round(x+i*scale),Math.round(y+j*scale),scale,scale)}}))}
 A.portrait=(g,kind,x,y,t=0,moving=false)=>{
  g.fillStyle='#070e1890';g.beginPath();g.ellipse(x,y+3,14,5,0,0,7);g.fill();
  const bob=moving?Math.round(Math.sin(t*12)):0,rows=kind==='ghost'?ghost:['watcher','silent'].includes(kind)?watcher:human;
  const palette={h:kind==='lia'?'#94544f':kind==='rui'?'#494a70':'#282934',s:'#d6b093',e:'#f0d7b6',k:'#172330',c:kind==='player'?'#c09254':kind==='lia'?'#88a9a6':kind==='forgotten'?'#777985':'#6a7da1',b:'#c0b998',p:'#344554',w:kind==='silent'?'#7c929b':'#d4ded0',a:'#78565e'};
  pixels(g,rows,x-rows[0].length,y-rows.length*2+bob,palette);
  if(moving){g.fillStyle=palette.k;g.fillRect(x-7,y+Math.round(Math.sin(t*12)*2),5,3);g.fillRect(x+3,y-Math.round(Math.sin(t*12)*2),5,3)}
 };
 const rect=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
 function prop(g,o,t,flags){const {x,y,kind}=o;
  if(['lia','rui','forgotten','ghost','watcher','silent','player'].includes(kind))return A.portrait(g,kind,x,y,t,o.moving);
  if(kind==='desk'||kind==='bench'){
   rect(g,'#111b25',x-58,y-10,119,41);rect(g,'#584333',x-53,y-6,8,32);rect(g,'#584333',x+46,y-6,8,32);
   rect(g,'#9b7c56',x-58,y-26,116,29);rect(g,'#c0a071',x-58,y-26,116,3);rect(g,'#6a543e',x-58,y+3,116,6);
   for(let i=0;i<5;i++)rect(g,'#846748',x-54,y-20+i*4,108,1);
   if(kind==='desk'){rect(g,'#253c48',x-24,y-69,48,34);rect(g,'#68828a',x-23,y-68,46,2);rect(g,'#142a34',x-19,y-64,38,22);rect(g,flags.night?'#699990':'#acd3c0',x-16,y-60,30,2);rect(g,'#475c62',x-5,y-35,10,9);rect(g,'#30424b',x-15,y-27,30,4);rect(g,'#293b44',x-23,y-17,43,11);for(let k=0;k<9;k++)rect(g,'#647479',x-21+k*4,y-14,2,5);rect(g,'#b5b39c',x+36,y-23,11,15);rect(g,'#544c44',x+38,y-23,7,3)}return;
  }
  if(kind==='shelf'||kind==='locker'){
   const width=kind==='shelf'?110:42;rect(g,'#111a24',x-width/2-4,y-70,width+8,90);rect(g,'#68594c',x-width/2,y-76,width,90);rect(g,'#a18b68',x-width/2,y-76,width,3);
   if(kind==='shelf')for(let row=0;row<3;row++){rect(g,'#2c2e30',x-49,y-68+row*26,98,23);for(let j=0;j<14;j++){const h=12+(j*7+row*3)%9;rect(g,['#85785e','#536d71','#a07661','#716379'][j%4],x-46+j*7,y-46+row*26-h,5,h);rect(g,'#bbb394',x-46+j*7,y-44+row*26-h,4,1)}}
   else{rect(g,'#384b54',x-17,y-68,34,77);rect(g,'#71848a',x-17,y-68,2,77);for(let i=0;i<4;i++)rect(g,'#182e38',x-11,y-59+i*5,22,2);rect(g,'#c0b087',x+8,y-20,3,9)}return;
  }
  if(kind==='door'){rect(g,'#111c29',x-26,y-66,52,82);rect(g,'#7d7770',x-27,y-67,54,4);rect(g,'#68635b',x-27,y-64,4,80);rect(g,'#68635b',x+23,y-64,4,80);rect(g,'#303c46',x-21,y-60,42,72);rect(g,'#b5a16f',x+13,y-19,4,4);rect(g,'#90aaa4',x-12,y-52,24,9);rect(g,'#1e343d',x-9,y-49,18,3);return}
  if(kind==='plant'){rect(g,'#8d6551',x-12,y-12,24,23);rect(g,'#b08b6c',x-15,y-15,30,6);rect(g,'#5e8073',x-2,y-56,4,42);for(let i=0;i<7;i++){const side=i%2?1:-1;rect(g,i%2?'#527d71':'#7e9b7d',x+side*9-7,y-55+i*5,15,5);rect(g,'#365b58',x+side*7-5,y-52+i*5,11,3)}return}
  if(kind==='clock'){rect(g,'#a0a997',x-19,y-25,38,26);rect(g,'#192c35',x-16,y-22,32,20);g.fillStyle='#bcd4b1';g.font='9px monospace';g.fillText(flags.night?'03:17':'17:03',x-14,y-9);return}
  if(kind==='mirror'){rect(g,'#7e6e62',x-22,y-72,44,85);rect(g,'#203541',x-18,y-68,36,76);rect(g,'#789495',x-16,y-66,2,71);rect(g,'#56737a',x-12,y-58,4,39);if(flags.night)rect(g,'#bdc1ac',x+4,y-36,4,3);return}
  if(kind==='crate'){rect(g,'#896d4e',x-20,y-32,40,44);for(let i=0;i<5;i++)rect(g,'#584b3b',x-18+i*8,y-29,2,38);rect(g,'#b59665',x-20,y-30,40,4);rect(g,'#b59665',x-20,y+4,40,4);return}
  if(kind==='terminal'||kind==='panel'){rect(g,'#172b36',x-22,y-42,44,53);rect(g,'#7b8d8c',x-21,y-42,42,3);rect(g,'#3b555d',x-18,y-36,36,26);rect(g,'#91bcaa',x-14,y-31,28,3);rect(g,'#91bcaa',x-14,y-23,18,2);for(let i=0;i<5;i++)rect(g,'#bcb49a',x-15+i*7,y-2,3,4);return}
  if(kind==='paper'){rect(g,'#162634',x-9,y-14,21,17);rect(g,'#d6c9a6',x-10,y-17,20,17);for(let i=0;i<4;i++)rect(g,'#857e6a',x-7,y-13+i*3,12-(i%2)*3,1);return}
  if(kind==='item'){rect(g,'#162634',x-10,y-5,22,9);rect(g,'#bcb492',x-8,y-12,15,12);rect(g,'#ece0ab',x-6,y-12,4,4);if(Math.sin(t*2)>0)rect(g,'#e5d6a3',x+11,y-20,2,5)}
 }
 A.renderer=canvas=>{
  const g=canvas.getContext('2d',{alpha:false});canvas.width=640;canvas.height=360;g.imageSmoothingEnabled=false;
  let cached=null,bg=null;
  return (room,state,creatures,time,hidden,lamp,near)=>{
   if(cached!==room){cached=room;bg=document.createElement('canvas');bg.width=room.size[0];bg.height=room.size[1];const b=bg.getContext('2d');
    rect(b,'#101d2b',0,0,...room.size);for(let y=112;y<room.size[1];y+=32)for(let x=32;x<room.size[0]-32;x+=32){const n=(x*17+y*31)%13;rect(b,room.floor==='wood'?['#44433e','#49473e','#41413c'][n%3]:['#394951','#3d4d55','#35464f'][n%3],x,y,31,31);rect(b,room.floor==='wood'?'#545044':'#4c5b60',x+2,y+2,28,1);if(n<4)rect(b,'#283b43',x+12,y+14,8,1)}
    rect(b,'#293f4c',32,35,room.size[0]-64,77);rect(b,'#53666a',32,107,room.size[0]-64,5);for(let x=40;x<room.size[0]-40;x+=64){rect(b,'#3b535d',x,43,60,2);rect(b,'#1e3544',x+60,43,2,61)}
    for(let x=180;x<room.size[0]-100;x+=300){rect(b,'#182d3a',x,48,90,46);rect(b,'#60777d',x,48,90,3);rect(b,'#465f6a',x+5,54,80,33);rect(b,'#273e49',x+43,50,4,44);rect(b,'#273e49',x,72,90,3)}
    rect(b,'#121f2c',0,112,32,room.size[1]);rect(b,'#121f2c',room.size[0]-32,112,32,room.size[1]);rect(b,'#172733',0,room.size[1]-25,room.size[0],25);
   }
   const cx=Math.max(0,Math.min(room.size[0]-640,state.x-320)),cy=Math.max(0,Math.min(room.size[1]-360,state.y-180));
   g.save();g.translate(-Math.round(cx),-Math.round(cy));g.drawImage(bg,0,0);
   const objects=room.objects.filter(o=>!['watcher','silent'].includes(o.kind)&&!(o.kind==='item'&&state.flags[o.id])&&!(state.chapter&&['lia','rui'].includes(o.id)));
   if(!hidden)objects.push({kind:'player',x:state.x,y:state.y,moving:state.moving});objects.push(...creatures);
   objects.sort((a,b)=>a.y-b.y).forEach(o=>prop(g,o,time,{...state.flags,night:state.chapter>0}));
   if(near){g.fillStyle='#ecdfac';g.font='10px monospace';g.textAlign='center';g.fillText(near.label,near.x,near.y-85);g.textAlign='left'}
   g.restore();
   if(state.chapter){const gradient=g.createRadialGradient(state.x-cx,state.y-cy,24,state.x-cx,state.y-cy,lamp?260:135);gradient.addColorStop(0,'#06101c15');gradient.addColorStop(.6,'#06101c55');gradient.addColorStop(1,state.settings.reduced?'#06101ca8':'#030914eb');g.fillStyle=gradient;g.fillRect(0,0,640,360)}
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches){g.fillStyle='#b0c7c31c';for(let i=0;i<22;i++){const x=(i*97+time*(i%3+1)*2)%640,y=(i*61+Math.sin(time*.2+i)*13)%360;g.fillRect(x,y,1,1)}}
   if(hidden){g.fillStyle='#0009';g.fillRect(0,0,640,360);g.fillStyle='#d3d6ca';g.font='12px monospace';g.fillText('À couvert. Interagir para sair.',22,330)}
  };
 };
})();
