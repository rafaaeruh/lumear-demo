/* Laboratory 17. All geometry, surface painting and lettering are original. */
function* archiveSchoolParts(canvas) {
  const T = window.THREE;
  const renderer = new T.WebGLRenderer({canvas, antialias:false, powerPreference:'low-power'});
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.13;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(67,1,.035,50);
  scene.background = new T.Color(0x1d3241);
  scene.fog = new T.FogExp2(0x32424b,.038);
  let seed = 317;
  const random = () => (seed = (1664525*seed+1013904223)>>>0)/4294967296;
  const mats = [], textures = [], geometries = new Set(), solids = [], sites = [];
  function paint(w,h,draw) {
    const c=document.createElement('canvas'); c.width=w;c.height=h;
    draw(c.getContext('2d'),w,h);
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());textures.push(t);return t;
  }
  function surface(base,kind) {
    const map=paint(512,512,(g,w,h)=>{
      g.fillStyle=base;g.fillRect(0,0,w,h);
      for(let i=0;i<28000;i++){
        g.fillStyle=random()<.55?'rgba(25,20,18,.10)':'rgba(255,249,231,.13)';
        const x=random()*w,y=random()*h;
        g.fillRect(x,y,kind==='wood'?2+random()*42:1+random()*3,kind==='stone'?2:1);
      }
      for(let i=0;i<55;i++){
        const x=random()*w,y=random()*h,r=8+random()*75;
        const stain=g.createRadialGradient(x,y,0,x,y,r);
        stain.addColorStop(0,kind==='ceiling'?'rgba(64,53,35,.018)':'rgba(64,53,35,.043)');stain.addColorStop(1,'rgba(64,53,35,0)');
        g.fillStyle=stain;g.fillRect(x-r,y-r,r*2,r*2);
      }
      if(kind==='stone'||kind==='ceiling'){
        const step=kind==='stone'?128:256;
        for(let x=0;x<w;x+=step){g.fillStyle='#5c686468';g.fillRect(x,0,2,h);g.fillRect(0,x,w,2);g.fillStyle='#f1ebe75c';g.fillRect(x+2,0,1,h);g.fillRect(0,x+2,w,1)}
      }
    });
    map.wrapS=map.wrapT=T.RepeatWrapping;return material(0xffffff,{map});
  }
  function material(color,extra={}){const m=new T.MeshStandardMaterial({color,roughness:.78,...extra});mats.push(m);return m}
  const plaster=surface('#c6c1aa','plaster'), lower=surface('#42736e','paint'), floor=surface('#a59c82','stone'),ceiling=surface('#c7c6b5','ceiling'),wood=surface('#9a6941','wood');
  yield;
  const ink=material(0x26302f), metal=material(0x536464,{metalness:.55,roughness:.42}),cream=material(0xb6aa89),black=material(0x171e21),chair=material(0x384744),rubber=material(0x222321),paper=material(0xcac5a5),brass=material(0x987d4c,{metalness:.6}),red=material(0x8d4436),trim=material(0x8d9986);
  const dynamic=new T.Group();scene.add(dynamic);
  const cube=new T.BoxGeometry(1,1,1), cylinder=new T.CylinderGeometry(1,1,1,14),ball=new T.SphereGeometry(1,16,10);
  function mesh(geo,mat,x,y,z,sx,sy,sz,parent=scene){
    const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);m.castShadow=true;m.receiveShadow=true;geometries.add(geo);return m;
  }
  const box=(x,y,z,w,h,d,mat,parent)=>mesh(cube,mat,x,y,z,w,h,d,parent);
  const rod=(x,y,z,r,h,mat,parent)=>mesh(cylinder,mat,x,y,z,r,h,r,parent);
  function tiled(x,y,z,w,h,d,mat){
    const geo=new T.BoxGeometry(w,h,d),uv=geo.attributes.uv;
    for(let i=0;i<24;i++){const face=i>>2;uv.setXY(i,uv.getX(i)*(face<2?d:w)/2,uv.getY(i)*(face===2||face===3?d:h)/2)}
    return mesh(geo,mat,x,y,z,1,1,1);
  }
  function wire(coords,r,mat,parent=scene){
    const path=new T.CatmullRomCurve3(coords.map(v=>new T.Vector3(...v)));
    return mesh(new T.TubeGeometry(path,Math.max(8,coords.length*3),r,6,false),mat,0,0,0,1,1,1,parent);
  }
  function solid(x,z,w,d){solids.push([x-w/2,z-d/2,x+w/2,z+d/2])}
  function slab(x,z,w,d){tiled(x,-.075,z,w,.15,d,floor);tiled(x,3.22,z,w,.14,d,ceiling)}
  slab(5,4,10,8);slab(4,9.3,20,2.6);slab(-4.7,4.5,2.6,7);
  function wall(x,z,w,d){
    tiled(x,1.575,z,w,3.15,d,plaster);tiled(x,.55,z,w+.014,1.1,d+.014,lower);
    box(x,1.12,z,w+.023,.026,d+.023,trim);box(x,.068,z,w+.035,.135,d+.035,ink);solid(x,z,w,d);
  }
  wall(5,0,10,.16);wall(10,4,.16,8);wall(3.55,8,7.1,.16);wall(9.15,8,1.7,.16);
  box(7.7,2.69,8,1.2,.92,.16,plaster);
  wall(4,10.6,20,.16);wall(14,9.3,.16,2.6);wall(12,8,4,.16);wall(-1.7,8,3.4,.16);
  wall(-6,5.8,.16,9.6);wall(-4.7,1,2.6,.16);wall(-3.4,4.5,.16,7);
  yield;
  // West elevation: continuous sill, separate lintel and masonry piers around three openings.
  tiled(0,.55,4,.17,1.1,8,lower);tiled(0,2.94,4,.18,.42,8,plaster);solid(0,4,.17,8);
  for(const z of [.2,2.76,5.24,7.8])tiled(0,1.91,z,.18,1.65,.42,plaster);
  const night=paint(1024,384,(g,w,h)=>{
    const sky=g.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#192e48');sky.addColorStop(.62,'#597383');sky.addColorStop(1,'#293e3e');g.fillStyle=sky;g.fillRect(0,0,w,h);
    for(let i=0;i<80;i++){let x=random()*w,y=160+random()*70;g.fillStyle='#2f424c';g.fillRect(x,y,24+random()*65,180);for(let j=0;j<5;j++){g.fillStyle=random()<.5?'#938668':'#485863';g.fillRect(x+4+j*6,y+9,3,5)}}
    for(let i=0;i<600;i++){let x=random()*w,y=240+32*Math.sin(x/75)+random()*80;g.fillStyle=random()<.5?'#263a40':'#21333b';g.beginPath();g.arc(x,y,8+random()*14,0,7);g.fill()}
    for(let i=0;i<800;i++){g.fillStyle='rgba(188,213,225,.18)';g.fillRect(random()*w,random()*h,1,2+random()*8)}
  });
  const glass=material(0xffffff,{map:night,emissive:0xb8d2eb,emissiveMap:night,emissiveIntensity:.55});
  for(const z of [1.5,4,6.5]){
    const pane=mesh(new T.PlaneGeometry(2.22,1.64),glass,-.025,1.91,z,1,1,1);pane.rotation.y=Math.PI/2;
    const uv=pane.geometry.attributes.uv;const start=(z-1.5)/7.5;for(let j=0;j<uv.count;j++)uv.setX(j,start+uv.getX(j)/3);
    for(const zz of [z-1.12,z,z+1.12])box(.078,1.91,zz,.105,1.69,.046,metal);
    for(const y of [1.09,2.31,2.73])box(.08,y,z,.11,.044,2.3,metal);
    box(.08,1.085,z,.37,.075,2.32,cream);
    for(let j=0;j<6;j++){const slat=box(.145,2.67-j*.054,z,.056,.019,2.24,trim);slat.rotation.z=-.38}
  }
  // Pack paper labels at a texel density proportional to their size in metres.
  let sheet,inkContext,sheetMat,penX=0,penY=0,rowHeight=0;
  function reserveLabel(w,h){
    if(penX+w>1024){penX=0;penY+=rowHeight;rowHeight=0}
    if(!sheet||penY+h>1024){
      sheet=document.createElement('canvas');sheet.width=sheet.height=1024;inkContext=sheet.getContext('2d');
      const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;textures.push(map);sheetMat=material(0xffffff,{map});penX=penY=rowHeight=0
    }
    const place={x:penX,y:penY};penX+=w;rowHeight=Math.max(rowHeight,h);return place
  }
  function label(text,sub,w,h,x,y,z,angle=0,background='#24484b',color='#f1e7c9'){
    const W=Math.min(768,Math.max(96,Math.ceil(w*330))),H=Math.min(950,Math.max(56,Math.ceil(W*h/w)));
    const {x:px,y:py}=reserveLabel(W+4,H+4),g=inkContext;
    g.fillStyle=background;g.fillRect(px,py,W+4,H+4);g.save();g.translate(px+2,py+2);
    g.beginPath();g.rect(0,0,W,H);g.clip();
      g.fillStyle=background;g.fillRect(0,0,W,H);g.strokeStyle=color;g.globalAlpha=.55;g.strokeRect(8,8,W-16,H-16);g.globalAlpha=1;
      g.fillStyle=color;g.font='bold '+Math.min(H*.36,W/(text.length*.6))+'px Arial';g.textBaseline='middle';g.fillText(text,24,H*.42);
      g.font=Math.min(H*.19,W/(sub.length*.58||1))+'px monospace';g.fillText(sub,25,H*.74);
    g.restore();const shape=new T.PlaneGeometry(w,h),uv=shape.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(px+2+uv.getX(i)*W)/1024,1-(py+2+(1-uv.getY(i))*H)/1024);
    const p=mesh(shape,sheetMat,x,y,z,1,1,1);p.rotation.y=angle;return p;
  }
  // Chalkboard with chalk residue, hand-drawn circuit and lesson notes.
  box(4.1,1.9,.10,4.8,1.34,.09,wood);
  const board=paint(1200,320,(g,w,h)=>{
    g.fillStyle='#24423d';g.fillRect(0,0,w,h);
    for(let i=0;i<3200;i++){g.fillStyle='rgba(196,215,190,.025)';g.fillRect(random()*w,random()*h,2+random()*50,2+random()*5)}
    g.fillStyle='#e4ddbf';g.font='italic 40px Georgia';g.fillText('O que fica depois de salvar?',45,80);g.strokeStyle='#babda3';g.lineWidth=2;g.beginPath();g.moveTo(44,91);g.lineTo(561,88);g.stroke();
    g.font='24px monospace';g.fillText('17 / MARÇO',845,55);g.fillText('entrada',65,190);g.fillText('memória',304,190);g.fillText('saída',545,190);
    g.strokeRect(275,147,154,68);g.fillText('────▶',171,188);g.fillText('────▶',442,188);g.font='italic 22px Georgia';g.fillText('Entregar a ficha antes de sair.',752,258)
  });
  mesh(new T.PlaneGeometry(4.68,1.22),material(0xffffff,{map:board}),4.1,1.9,.151,1,1,1);
  box(4.1,1.22,.16,4.8,.035,.15,metal);box(3.4,1.253,.17,.17,.025,.025,paper);
  label('OFICINA DE INFORMÁTICA','ENSINO TÉCNICO   /   BLOCO B',2.25,.32,4.1,2.88,.091);
  yield;
  function clock(x,y,z){
    const face=paint(256,256,(g)=>{g.fillStyle='#d7d0b6';g.fillRect(0,0,256,256);g.translate(128,128);for(let i=0;i<60;i++){g.rotate(Math.PI/30);g.fillStyle='#31403b';g.fillRect(-1,-116,i%5?2:5,i%5?6:14)}g.fillRect(0,-3,72,5);g.rotate(.21);g.fillRect(-2,0,4,101)});
    const rim=rod(x,y,z,.23,.045,ink);rim.rotation.x=Math.PI/2;mesh(new T.CircleGeometry(.209,48),material(0xffffff,{map:face}),x,y,z+.025,1,1,1)
  }clock(8,2.38,.13);
  const contactMap=paint(128,128,(g,w,h)=>{const v=g.createRadialGradient(64,64,4,64,64,64);v.addColorStop(0,'rgba(14,19,20,.55)');v.addColorStop(.5,'rgba(16,20,20,.28)');v.addColorStop(1,'rgba(16,20,20,0)');g.fillStyle=v;g.fillRect(0,0,w,h)});
  const contact=new T.MeshBasicMaterial({map:contactMap,transparent:true,depthWrite:false});mats.push(contact);
  function footprint(x,z,w,d){const mark=mesh(new T.PlaneGeometry(w,d),contact,x,.004,z,1,1,1);mark.rotation.x=-Math.PI/2;mark.castShadow=false}
  function desk(x,z,w){footprint(x,z,w*1.4,1.58);tiled(x,.76,z,w,.07,.93,wood);box(x,.712,z,w-.035,.032,.90,ink);for(const a of [-1,1])for(const b of [-1,1])box(x+a*(w/2-.10),.355,z+b*.36,.044,.71,.044,metal);solid(x,z,w,.90)}
  function screenTexture(active){return paint(384,272,(g,w,h)=>{
    const glow=g.createRadialGradient(w*.45,h*.48,0,w*.5,h*.5,w*.62);glow.addColorStop(0,active?'#497573':'#26353b');glow.addColorStop(1,'#0b171d');g.fillStyle=glow;g.fillRect(0,0,w,h);
    if(active){g.fillStyle='#c3dbbc';g.font='16px monospace';g.fillText('OFICINA  /  ESTAÇÃO 17',24,45);g.fillRect(24,57,318,1);g.font='13px monospace';g.fillText('AULA_17      21:46',25,96);g.fillText('> 03_17.exe',25,140);g.fillRect(26,150,6,2)}
    for(let y=0;y<h;y+=3){g.fillStyle='#0c121b30';g.fillRect(0,y,w,1)}
  })}
  const screens=[false,true].map(active=>{const map=screenTexture(active);return material(0xffffff,{map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:active?.7:.18,roughness:.26})});
  let unattendedScreen;
  function station(x,z,index){
    box(x,.827,z,.42,.075,.32,ink);box(x,.892,z,.27,.09,.23,cream);
    // CRT shell tapers from the lip to a narrow vented rear cap.
    const profile=new T.Shape();
    profile.moveTo(-.275,-.185);profile.quadraticCurveTo(-.305,-.185,-.305,-.152);profile.lineTo(-.305,.174);profile.quadraticCurveTo(-.305,.204,-.274,.204);profile.lineTo(.274,.204);profile.quadraticCurveTo(.305,.204,.305,.174);profile.lineTo(.305,-.152);profile.quadraticCurveTo(.305,-.185,.274,-.185);profile.closePath();
    const body=new T.ExtrudeGeometry(profile,{depth:.40,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:2,curveSegments:4});
    const pos=body.attributes.position;for(let j=0;j<pos.count;j++){const taper=.64+.36*T.MathUtils.clamp(pos.getZ(j)/.4,0,1);pos.setXY(j,pos.getX(j)*taper,pos.getY(j)*taper)}body.computeVertexNormals();
    mesh(body,cream,x,1.09,z-.205,1,1,1);
    for(let vent=0;vent<12;vent++)box(x-.12+vent*.022,1.25,z-.09,.009,.006,.084,ink);
    box(x,1.076,z+.188,.63,.478,.085,cream);box(x,1.098,z+.235,.555,.387,.015,black);
    const display=mesh(new T.PlaneGeometry(.53,.36),screens[index===17?1:0],x,1.099,z+.246,1,1,1);
    if(index===4)unattendedScreen=display;
    for(let i=0;i<10;i++)box(x-.23+i*.024,.869,z+.237,.012,.014,.007,metal);
    box(x+.23,.869,z+.238,.022,.01,.006,trim);
    const kw=.48;box(x,.814,z+.51,kw,.035,.15,cream);
    for(let j=0;j<4;j++)for(let i=0;i<15;i++)box(x-.215+i*.03,.837,z+.463+j*.029,i===7&&j===3?.06:.023,.012,.021,ink);
    mesh(ball,cream,x+.34,.824,z+.48,.04,.028,.068);
    wire([[x+.34,.824,z+.46],[x+.36,.808,z+.29],[x+.45,.804,z+.18],[x+.39,.80,z-.12]],.006,rubber);
    box(x+.48,.031,z-.08,.21,.062,.39,rubber);box(x+.48,.335,z-.08,.22,.55,.41,cream);
    for(let v=0;v<7;v++)box(x+.48,.18+v*.023,z+.13,.13,.007,.009,ink);
    box(x+.47,.53,z+.134,.142,.043,.012,metal);box(x+.48,.46,z+.132,.17,.028,.012,black);
    wire([[x,1.04,z-.19],[x,.88,z-.29],[x+.22,.73,z-.40],[x+.32,.33,z-.35],[x+.48,.36,z-.27]],.012,rubber);
    placard(x+.28,.802,z+.12,String(index).padStart(2,'0'));
  }
  function placard(x,y,z,txt){const p=label(txt,'PATRIMÔNIO',.15,.08,x,y+.001,z,0,'#d1c5a2','#383d37');p.rotation.x=-Math.PI/2}
  yield;
  function seat(x,z,a){footprint(x,z,.9,.86);
    const g=new T.Group();scene.add(g);g.position.set(x,0,z);g.rotation.y=a;
    rod(0,.26,0,.035,.37,metal,g);for(let i=0;i<5;i++){const phi=i*2*Math.PI/5;const leg=box(.13*Math.sin(phi),.11,.13*Math.cos(phi),.041,.036,.27,ink,g);leg.rotation.y=phi;mesh(ball,rubber,.252*Math.sin(phi),.065,.252*Math.cos(phi),.041,.056,.043,g)}
    mesh(ball,chair,0,.47,0,.267,.062,.23,g);box(0,.65,.185,.04,.37,.045,metal,g);
    const back=mesh(ball,chair,0,.82,.19,.25,.173,.043,g);back.rotation.x=.09;solid(x,z,.40,.40);
  }
  for(const [row,z] of [2.5,4.75].entries())for(const [col,x] of [2.65,6.30].entries()){
    desk(x,z,2.63);for(const [i,offset] of [-.64,.64].entries()){station(x+offset,z-.14,row===1&&col===1&&i===1?17:3+row*4+col*2+i);seat(x+offset+.06,z+.88+(i?.10:0),(.5-random())*.38)}
    const sheet=label('ROTEIRO  /  04','LUMEAR   17 MAR',.27,.20,x,.798,z+.2,0,'#d3cdb5','#394742');sheet.rotation.x=-Math.PI/2;
  }
  yield;
  desk(7.45,.85,2.5);
  const drawer=new T.Group();dynamic.add(drawer);drawer.position.set(7.8,.60,1.06);
  box(0,-.074,0,.68,.035,.52,wood,drawer);box(0,0,.25,.68,.18,.028,wood,drawer);
  for(const edge of [-.321,.321])box(edge,0,0,.025,.16,.50,wood,drawer);
  box(0,-.048,0,.30,.009,.19,paper,drawer);box(.07,-.041,.02,.09,.003,.005,ink,drawer);
  const handle=box(7.8,.6,1.342,.17,.023,.033,metal,dynamic);
  for(let i=0;i<4;i++)box(7.04,.814+i*.03,.83,.35,.028,.27,[ink,paper,lower,cream][i]);
  // Continuous cable trunk and pairs of recessed power outlets on the east wall.
  box(9.88,.80,4,.07,.095,7.7,cream);
  for(const z of [2.4,4.8,6.8]){box(9.83,.80,z,.031,.103,.18,paper);for(const k of [-.045,.045])for(const h of [-.018,.018])box(9.811,.80+h,z+k,.008,.01,.015,black)}
  // Folded curtains hang from the rail, their hems just above the stone sill.
  const linen=surface('#8b9485','plaster');linen.side=T.DoubleSide;
  for(const z of [1.5,4,6.5])for(const side of [-1,1]){
    const cloth=new T.PlaneGeometry(.30,1.49,18,5);
    const pos=cloth.attributes.position;
    for(let i=0;i<pos.count;i++){const u=pos.getX(i),v=pos.getY(i);pos.setXYZ(i,.16+.041*Math.cos(u*78),v+.014*Math.sin(u*68),z+side*(1.01+u*(1.08-v*.22)))}
    cloth.computeVertexNormals();mesh(cloth,linen,0,1.95,0,1,1,1);
  }
  for(const zz of [1.8,5.8]){wire([[.13,2.89,zz],[.35,3.035,zz],[2.55,3.035,zz]],.015,trim)}
  for(const z of [1.65,3.78,6.15]){
    box(9.73,.85,z,.27,.036,1.1,wood);box(9.80,.65,z-.39,.09,.35,.04,metal);box(9.80,.65,z+.39,.09,.35,.04,metal);
    for(let j=0;j<6;j++){const height=.24+random()*.09;box(9.74,.87+height/2,z-.41+j*.092,.19,height,.078,[lower,red,cream,ink][j%4]);box(9.638,1.03,z-.41+j*.092,.008,.063,.052,paper)}
  }
  label('EMPRÉSTIMOS','DEVOLUÇÃO ATÉ 22H',.80,.47,9.88,1.76,4,-Math.PI/2);
  for(let i=0;i<3;i++){const sheet=label(['17 MAR','SEGUNDA VIA','AVISO'][i],['Distribuição de chaves','Nome / horário','Fechar as janelas'][i],.26,.33,8.63+i*.31,1.64+random()*.07,.099,0,'#c7ba90','#383d37');sheet.rotation.z=(random()-.5)*.12}
  yield;
  const hinge=new T.Group();dynamic.add(hinge);hinge.position.set(7.1,0,8);
  box(.58,1.09,0,1.16,2.18,.067,wood,hinge);box(.58,1.57,0,.59,.53,.075,ink,hinge);box(.58,1.57,0,.53,.47,.079,glass,hinge);
  for(const side of [-1,1]){box(.98,1.02,side*.048,.056,.16,.024,metal,hinge);box(.925,1.05,side*.079,.155,.028,.05,brass,hinge)}
  for(const x of [7.08,8.32])box(x,1.13,8,.082,2.26,.22,trim);box(7.70,2.24,8,1.32,.09,.22,trim);
  label('17','LABORATÓRIO',.47,.34,8.69,1.64,7.905,Math.PI);
  function sw(x,z){box(x,1.25,z,.104,.16,.027,paper);box(x,1.26,z-.021,.051,.066,.022,cream)}sw(8.48,7.9);
  // Gallery fixtures, conduits, benches, notice case and phone.
  for(const x of [-4,1.8,7,11]){
    box(x,.48,10.13,1.72,.07,.45,wood);box(x,.72,10.36,1.72,.24,.04,wood);
    for(const off of [-.64,.64])box(x+off,.23,10.12,.045,.46,.36,metal);solid(x,10.13,1.72,.5);
  }
  for(const [i,x] of [-3.1,1.25,5.6,10].entries()){
    const posterMap=paint(384,544,(g,w,h)=>{
      const ground=['#cbb17e','#4b7475','#be765b','#dbd2b6'][i];g.fillStyle=ground;g.fillRect(0,0,w,h);
      g.fillStyle='#254847';g.fillRect(24,24,336,3);g.font='15px monospace';g.fillText('ESCOLA  /  PROGRAMA CULTURAL',24,53);
      g.font='bold 47px Georgia';g.fillText(['Leitura','Sarau','Mostra','Plantão'][i],23,119);
      g.save();g.beginPath();g.rect(24,143,336,236);g.clip();
      g.fillStyle=['#776749','#ddcb9a','#4d534c','#63847c'][i];g.fillRect(24,143,336,236);
      if(i===3){g.strokeStyle='#e1dbc1';g.lineWidth=8;g.beginPath();g.arc(191,264,83,0,7);g.stroke();for(let j=0;j<12;j++){let a=j*Math.PI/6;g.beginPath();g.moveTo(191+Math.sin(a)*68,264+Math.cos(a)*68);g.lineTo(191+Math.sin(a)*75,264+Math.cos(a)*75);g.stroke()}g.beginPath();g.moveTo(191,203);g.lineTo(191,264);g.lineTo(155,288);g.stroke()}
      else for(let j=0;j<16;j++){g.strokeStyle=j%2?'#d7c59c':'#374e49';g.lineWidth=3+i;g.beginPath();g.moveTo(25,220+j*9);g.bezierCurveTo(100,80+j*12,225,420-j*10,360,150+j*10);g.stroke()}
      g.restore();g.fillStyle='#253a35';g.font='bold 21px Arial';g.fillText(['Clube do livro','Vozes da escola','Oficina aberta','Secretaria escolar'][i],24,417);g.font='16px monospace';g.fillText(['Terças  •  Biblioteca','18 março  /  Auditório','Bloco B   17 março','Segunda a sexta'][i],24,451);g.fillRect(24,478,336,2);g.fillText(i===3?'21h — 22h   |   Ramal 04':'INSCRIÇÕES NA SECRETARIA',24,508);
    });
    const poster=mesh(new T.PlaneGeometry(.65,.90),material(0xffffff,{map:posterMap}),x,1.79,10.504,1,1,1);poster.rotation.y=Math.PI;poster.rotation.z=(i-2)*.013;
  }
  for(const [x,destination] of [[-.38,'BIBLIOTECA'],[11.95,'SECRETARIA']]){
    box(x,1.06,8.088,1.08,2.12,.04,wood);for(const edge of [-.56,.56])box(x+edge,1.09,8.118,.06,2.18,.10,trim);box(x,2.17,8.118,1.18,.06,.10,trim);
    box(x,1.62,8.126,.44,.29,.018,ink);box(x+.4,1.02,8.16,.15,.031,.07,brass);
    label(destination,'ATENDIMENTO ENCERRADO',.68,.166,x,1.31,8.12,0,'#455552','#e1dcc6');
  }
  yield;
  const amber=material(0xae6432,{emissive:0xff9f43,emissiveIntensity:1.6});
  box(-4.7,2.44,1.12,.58,.10,.11,ink);box(-4.7,2.40,1.20,.49,.053,.061,amber);
  const pilot=new T.PointLight(0xffad5d,8,6);pilot.position.set(-4.7,2.24,1.44);scene.add(pilot);
  label('SECRETARIA   →','GALERIA SUL     •     BLOCO B',2.15,.36,10.99,2.38,8.095);
  box(13.84,1.43,9.35,.15,.48,.3,ink);box(13.73,1.47,9.37,.10,.33,.076,black);
  wire([[13.7,1.38,9.33],[13.68,1.12,9.31],[13.74,1.04,9.45],[13.82,1.27,9.47]],.013,rubber);
  box(13.866,1.43,9.35,.065,.59,.44,cream);
  for(const end of [-1,1])mesh(ball,black,13.684,1.47+end*.137,9.37,.062,.060,.066);
  for(let row=0;row<4;row++)for(let col=0;col<3;col++)box(13.75,1.48-row*.035,9.24+col*.036,.033,.024,.025,cream);
  label('RAMAL 04','SECRETARIA   /   INTERNO',.53,.18,13.899,1.90,9.35,-Math.PI/2,'#c8b285','#202b2c');
  wire([[13.86,1.20,9.39],[13.88,1.03,9.47],[13.89,.65,9.47],[13.89,.22,9.47]],.016,trim);
  const hotlineLight=new T.PointLight(0xffc894,2.8,3.8);hotlineLight.position.set(13.30,1.98,9.36);scene.add(hotlineLight);
  label('PLANTÃO','ASSINE A DEVOLUÇÃO DA CHAVE',1.56,.54,-4.7,1.73,1.092);
  for(const x of [-4.1,-4.7,-5.24]){box(x,1.13,1.115,.30,.38,.024,wood);box(x,1.13,1.134,.25,.32,.008,paper);box(x,1.29,1.147,.10,.032,.012,metal)}
  const tubes=material(0xe8efdc,{emissive:0xd6efdd,emissiveIntensity:2});
  const fixtures=[];
  function fixture(x,z,lab){
    box(x,3.06,z,1.54,.085,.29,metal);for(const off of [-.075,.075]){const tube=rod(x,3.003,z+off,.021,1.42,tubes);tube.rotation.z=Math.PI/2}
    const light=new T.PointLight(lab?0xdddfd2:0xaed4d7,lab?9:10,8,2);light.position.set(x,2.84,z);scene.add(light);if(lab)fixtures.push(light);
  }
  for(const x of [2.6,7.2])for(const z of [2,5.8])fixture(x,z,true);for(const x of [-4,4,12])fixture(x,9.24,false);
  scene.add(new T.HemisphereLight(0xb2ced6,0x726659,.60));
  const moon=new T.DirectionalLight(0xbbddec,1.35);moon.position.set(-5,3.6,1.4);moon.target.position.set(5,0,5);scene.add(moon,moon.target);moon.castShadow=true;Object.assign(moon.shadow.camera,{left:-12,right:12,top:10,bottom:-10,near:.1,far:35});moon.shadow.mapSize.set(1024,1024);moon.shadow.bias=-.0006;
  const deskKey=new T.SpotLight(0xf0e1c2,15,10,.98,.65,1.6);deskKey.position.set(7.1,2.88,5.7);deskKey.target.position.set(6.2,0,4.2);deskKey.castShadow=true;deskKey.shadow.mapSize.set(512,512);deskKey.shadow.bias=-.001;scene.add(deskKey,deskKey.target);
  const phosphor=new T.PointLight(0x97d8bc,1.7,2.1);phosphor.position.set(6.94,1.14,5.02);scene.add(phosphor);
  const lamp=new T.SpotLight(0xffe4ba,0,13,.48,.66,1.7);scene.add(lamp,lamp.target);
  // A distant caretaker silhouette. Garment profiles are revolved and flattened in depth.
  const figure=new T.Group(),coat=surface('#393e3c','plaster'),skin=material(0x857d70),hair=material(0x33312e);dynamic.add(figure);
  function garment(parent,points,mat,x,y,z,depth){
    const geom=new T.LatheGeometry(points.map(([r,h])=>new T.Vector2(r,h)),18);
    return mesh(geom,mat,x,y,z,1,1,depth,parent);
  }
  garment(figure,[[.16,.76],[.21,.79],[.20,1.06],[.163,1.19],[.211,1.44],[.184,1.49],[.08,1.52]],coat,0,0,0,.66);
  const head=new T.Group();figure.add(head);head.position.set(0,1.48,.045);
  garment(head,[[.053,0],[.057,.063],[.075,.08],[.093,.13],[.098,.205],[.085,.25],[.047,.274],[.001,.28]],skin,0,0,0,.91);
  mesh(ball,hair,0,.22,-.018,.099,.074,.094,head);mesh(ball,skin,0,.15,.078,.025,.036,.033,head);
  const limbs=[];for(const sign of [-1,1]){
    const leg=new T.Group();figure.add(leg);leg.position.set(sign*.09,.82,0);
    garment(leg,[[.054,-.74],[.075,-.69],[.058,-.40],[.084,-.25],[.092,.015]],ink,0,0,0,.88);
    mesh(ball,rubber,0,-.755,.043,.072,.062,.133,leg);
    const arm=new T.Group();figure.add(arm);arm.position.set(sign*.166,1.43,0);
    garment(arm,[[.041,-.536],[.060,-.53],[.066,-.32],[.054,-.25],[.078,-.08],[.074,.018],[.032,.043]],coat,0,0,0,.92);
    mesh(ball,skin,0,-.572,.014,.043,.075,.033,arm);limbs.push([leg,arm])
  }
  figure.visible=false;
  yield;
  // Administrative wing. It is built as one reusable sector and entered through
  // the signed door in the gallery; the short transition masks sector activation.
  slab(28.5,10,21,2.6);
  for(const [x,z,w,d] of [[21.5,5.4,7,6.6],[29,5.4,7.5,6.6],[36.25,5.4,7,6.6],
    [21.5,14.2,7,6.4],[29,14.2,7.5,6.4],[36.25,14.2,7,6.4]])slab(x,z,w,d);
  wall(28.5,2.1,21,.16);wall(28.5,17.4,21,.16);wall(18,9.75,.16,15.5);wall(39,9.75,.16,15.5);
  for(const x of [25,32.5]){wall(x,5.2,.16,6.2);wall(x,14.25,.16,6.3)}
  // Room fronts leave 1.25 m openings onto the central corridor.
  for(const [x,w] of [[19.65,3.3],[23.7,2.6],[26.9,2.5],[30.85,2.05],[34.4,2.55],[38.05,1.75]])wall(x,8.75,w,.16);
  for(const [x,w] of [[19.65,3.3],[23.7,2.6],[26.9,2.5],[30.85,2.05],[34.4,2.55],[38.05,1.75]])wall(x,11.25,w,.16);
  // Library shelves and reading tables.
  for(const x of [19.2,21.2,23.2]){box(x,1.05,3.1,1.35,2.05,.38,wood);box(x,1.05,6.55,1.35,2.05,.38,wood);solid(x,3.1,1.35,.38);solid(x,6.55,1.35,.38)}
  for(const z of [4.25,5.35]){box(21.2,.72,z,2.2,.08,.72,wood);solid(21.2,z,2.2,.72)}
  // Secretariat counters and archive rows.
  box(28.8,.82,6.5,5.2,.10,.75,wood);solid(28.8,6.5,5.2,.75);
  for(const x of [34,36,38])for(const z of [3.2,5.1,7]){box(x,1.12,z,1.45,2.2,.42,metal);solid(x,z,1.45,.42)}
  // Maintenance, listening room and server core have distinct silhouettes.
  for(const [x,z] of [[19.4,13],[23.5,15.5]]){box(x,.92,z,1.4,1.84,.56,metal);solid(x,z,1.4,.56)}
  box(21.6,.78,15.1,2.6,.12,1.0,wood);solid(21.6,15.1,2.6,1.0);
  box(28.8,.76,14.4,3.4,.10,1.0,wood);solid(28.8,14.4,3.4,1.0);
  for(const x of [34.1,36.1,38.1]){box(x,1.25,15.6,1.25,2.5,.72,ink);solid(x,15.6,1.25,.72)}
  box(36.1,.88,12.8,3.8,1.76,.82,metal);solid(36.1,12.8,3.8,.82);
  for(const [text,sub,x,z] of [['BIBLIOTECA','CATÁLOGO',21.5,8.66],['SECRETARIA','RAMAL 04',29,8.66],['ARQUIVO','PRONTUÁRIOS',36.2,8.66],
    ['MANUTENÇÃO','QUADRO GERAL',21.5,11.34],['SALA DE ESCUTA','ACERVO DE VOZES',29,11.34],['SERVIDORES','ACESSO RESTRITO',36.2,11.34]])label(text,sub,1.55,.28,x,2.15,z,z>10?Math.PI:0);
  for(const x of [21,28.5,36])fixture(x,10,false);
  for(const [x,z] of [[21.5,5.3],[29,5.3],[36,5.3],[21.5,14.2],[29,14.2],[36,14.2]])fixture(x,z,false);
  yield;
  const pipeline=prepareSchoolRender(T,scene,dynamic,{geometries,mats,textures,screen:unattendedScreen,screens,ball,cylinder,tubes});
  const dustGeo=new T.BufferGeometry(),points=new Float32Array(96*3);
  for(let i=0;i<points.length;i+=3){points[i]=.2+random()*9.6;points[i+1]=.35+random()*2.45;points[i+2]=random()*7.8}
  dustGeo.setAttribute('position',new T.BufferAttribute(points,3));geometries.add(dustGeo);
  const dustMat=new T.PointsMaterial({color:0xd7d8ba,size:.012,transparent:true,opacity:.31,depthWrite:false});mats.push(dustMat);
  const dust=new T.Points(dustGeo,dustMat);scene.add(dust);
  const forward=new T.Vector3();
  const circuitLights=scene.children.filter(o=>o.isPointLight||o===deskKey);
  const grid=new Map(),cell=(x,z)=>Math.floor(x/2)+64*Math.floor(z/2);
  for(const box of solids)for(let z=Math.floor((box[1]-.16)/2);z<=Math.floor((box[3]+.16)/2);z++)
    for(let x=Math.floor((box[0]-.16)/2);x<=Math.floor((box[2]+.16)/2);x++){const k=x+64*z;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(box)}
  const empty=[];
  yield;
  const add=(id,title,x,z)=>sites.push({id,title,x,z});
  add('pc','Examinar estação 17',6.94,4.97);add('drawer','Abrir gaveta do responsável',7.8,1.47);add('door','Usar a maçaneta',7.67,8);add('switch','Interruptor da oficina',8.48,7.82);add('phone','Atender o telefone',13.68,9.35);add('log','Consultar o plantão',-4.7,1.19);add('hide','Abaixar atrás da bancada',6.52,1.51);
  add('schoolDoor','Entrar na ala administrativa',-.38,8.32);add('returnDoor','Voltar à galeria do Bloco B',18.35,10);
  add('clockHall','Examinar o relógio parado',12,9.2);add('exit','Testar a saída principal',13.25,8.45);
  add('breaker','Abrir o quadro de emergência',19.4,13);add('fuse','Recolher fusível cerâmico',23.5,15.5);
  add('catalog','Usar o catálogo de fichas',21.2,4.25);add('photo','Examinar a fotografia caída',23.2,6.45);
  add('secretaryPc','Acessar o computador da secretaria',28.8,6.0);add('card','Recolher cartão de Nilo',31.6,4.1);
  add('archive','Abrir o prontuário 0317',36,5.1);add('tape','Recolher a fita sem etiqueta',38,7);
  add('listener','Usar a mesa de escuta',28.8,13.75);add('notebook','Ler o caderno sob a mesa',30.4,14.5);
  add('voice','Recuperar fragmento: voz',19.2,3.1);add('silence','Recuperar fragmento: silêncio',34,3.2);add('farewell','Recuperar fragmento: despedida',22.5,15.1);
  add('lockerA','Esconder-se no armário',19.4,13.9);add('lockerB','Esconder-se no arquivo',38,3.2);
  add('coolant','Restaurar refrigeração',21.6,15.1);add('coreDoor','Abrir acesso aos servidores',35.2,11.55);
  add('nodeVoice','Console VOZ',34.1,15.0);add('nodeSilence','Console SILÊNCIO',36.1,15.0);add('nodeFarewell','Console DESPEDIDA',38.1,15.0);
  add('core','Acessar o núcleo 03_17',36.1,12.2);
  let doorAngle=0,drawerSlide=0,quality='';let lastWidth=0,lastHeight=0;
  function inside(x,z){return (x>.17&&x<9.82&&z>.17&&z<8.08)||(x>-5.8&&x<13.8&&z>7.94&&z<10.4)||(x>-5.8&&x< -3.56&&z>1.17&&z<8.2)||(x>18.12&&x<38.88&&z>2.18&&z<17.30)}
  function blocked(x,z){
    if(!inside(x,z)||(grid.get(cell(x,z))||empty).some(([a,b,c,d])=>x>a-.16&&x<c+.16&&z>b-.16&&z<d+.16))return true;
    const dx=x-7.1,dz=z-8,u=dx*Math.cos(doorAngle)-dz*Math.sin(doorAngle),v=dx*Math.sin(doorAngle)+dz*Math.cos(doorAngle);
    return u>-.14&&u<1.30&&Math.abs(v)<.20;
  }
  function step(p,dt){
    doorAngle=T.MathUtils.damp(doorAngle,p.door?1.46:0,8,dt);
    drawerSlide=T.MathUtils.damp(drawerSlide,p.drawer?.31:0,8,dt);
  }
  function sight(ax,az,bx,bz){const d=Math.hypot(bx-ax,bz-az),steps=Math.ceil(d/.22);for(let i=1;i<steps;i++){const t=i/steps;if(blocked(ax+(bx-ax)*t,az+(bz-az)*t))return false}return true}
  let lastDoor=-10,lastDrawer=-10,shadowTime=0,profileKey='',wasInLab=null,shadowFigure=false;
  function draw(p,dt){
    const passage=p.elapsed-(p.apparition??Infinity),campaignFigure=p.observer&&p.stage>=10&&p.stage<17&&!p.ending;
    figure.visible=campaignFigure||passage>=0&&passage<11;
    if(figure.visible){
      const walk=campaignFigure?p.elapsed:Math.max(0,passage-5.5),stride=walk*4.1;
      if(campaignFigure){figure.position.set(p.observer.x,.013*Math.sin(stride*2),p.observer.z);figure.rotation.y=p.observer.yaw}
      else{figure.position.set(-4.65+Math.min(walk,1.6)*.36,walk?.013*Math.sin(stride*2):0,9.15-Math.max(0,walk-1.6)*.94);figure.rotation.y=walk>1.6?Math.PI:1.42}
      head.rotation.y=.30*Math.sin(p.elapsed*.4);
      limbs.forEach(([leg,arm],i)=>{leg.rotation.x=Math.sin(stride+i*Math.PI)*.32;arm.rotation.x=-leg.rotation.x*.65})
    }
    hinge.rotation.y=doorAngle;
    drawer.position.z=1.06+drawerSlide;handle.position.z=1.342+drawerSlide;
    unattendedScreen.material=screens[p.stage>=2?1:0];phosphor.intensity=p.power?.14:.88;deskKey.intensity=p.power?8:0;fixtures.forEach((l,i)=>l.intensity=p.power?9*((p.lightFX&&p.stage>1&&i===2)?(.92+.08*Math.sin(p.elapsed*1.4)):1):0);tubes.emissiveIntensity=p.power?2:.35;
    const width=canvas.clientWidth,height=canvas.clientHeight;
    const tier=p.quality||'Baixo',scale=p.scale??1;
    const shadows=p.shadows==='Perfil'||!p.shadows?tier:p.shadows;
    const texture=p.texture==='Perfil'||!p.texture?tier:p.texture;
    const effects=p.effects==='Perfil'||!p.effects?tier:p.effects;
    const lightingTier=tier==='Baixo'&&shadows!=='Baixo'?'Médio':tier;
    pipeline.configure(lightingTier,texture);
    const low=tier==='Baixo',middle=tier==='Médio';
    const w=low?Math.round(480+160*scale):middle?Math.round(960+320*scale):Math.round(Math.min(2560,width*Math.min(devicePixelRatio,1.75))*(.75+.25*scale));
    const h=low||middle?Math.round(w*9/16):Math.max(1,Math.round(w*height/Math.max(1,width)));
    if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false);
    const far=p.distance==='Curta'?22:p.distance==='Longa'?50:low?24:middle?34:50;
    if(lastWidth!==width||lastHeight!==height||camera.far!==far){camera.aspect=width/Math.max(1,height);camera.far=far;camera.updateProjectionMatrix();lastWidth=width;lastHeight=height}
    const key=tier+shadows;
    if(key!==profileKey){
      renderer.shadowMap.enabled=shadows!=='Baixo';
      renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
      moon.castShadow=shadows==='Alto';deskKey.castShadow=shadows!=='Baixo';
      profileKey=key;
    }
    for(const light of circuitLights){
      const nearLab=p.x>=0&&p.z<8;
      light.visible=lightingTier!=='Baixo'&&(lightingTier==='Alto'||light===phosphor||light===deskKey||((light.position.z<8)===nearLab));
    }
    const inLab=p.z<8&&p.x>=0;
    if(inLab!==wasInLab||shadowFigure!==figure.visible||Math.abs(lastDoor-doorAngle)>.025||Math.abs(lastDrawer-drawerSlide)>.025||figure.visible&&p.elapsed-shadowTime>.08){
      renderer.shadowMap.needsUpdate=true;lastDoor=doorAngle;lastDrawer=drawerSlide;shadowTime=p.elapsed;wasInLab=inLab;shadowFigure=figure.visible
    }
    dust.visible=effects!=='Baixo'&&p.x>=0&&p.z<8;
    if(dust.visible){dustGeo.setDrawRange(0,effects==='Alto'?96:28);dust.position.y=Math.sin(p.elapsed*.23)*.09}
    camera.position.set(p.x,p.hidden?.76:1.58+(p.bob||0),p.z);camera.rotation.order='YXZ';camera.rotation.set(p.pitch,p.yaw,0);
    camera.getWorldDirection(forward);pipeline.update(p,doorAngle,camera,forward);lamp.position.copy(camera.position);lamp.target.position.copy(camera.position).add(forward);lamp.intensity=p.lamp?21:0;
    renderer.render(scene,camera);
  }
  return {sites,blocked,sight,draw,step,restore(){profileKey='';renderer.shadowMap.needsUpdate=true},metrics(){
    let activeObjects=0;scene.traverseVisible(o=>{if(o.isMesh||o.isPoints)activeObjects++});
    return {calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,textures:renderer.info.memory.textures,
      geometries:renderer.info.memory.geometries,activeObjects,creatures:Number(figure.visible),textureMiB:pipeline.bytes/1048576,width:canvas.width,height:canvas.height};
  },dispose(loseContext=true){scene.traverse(o=>{if(o.isInstancedMesh)o.dispose()});geometries.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());deskKey.shadow.dispose();moon.shadow.dispose();renderer.dispose();if(loseContext)renderer.forceContextLoss()}};
};

window.buildArchiveSchool=function(canvas){
  const parts=archiveSchoolParts(canvas);let current;
  do{current=parts.next()}while(!current.done);
  return current.value
};
window.loadArchiveSchool=async function(canvas){
  const parts=archiveSchoolParts(canvas);
  for(;;){const current=parts.next();if(current.done)return current.value;
    await new Promise(resolve=>setTimeout(resolve,0))
  }
};
