function buildCrossing(canvas) {
  const T=window.THREE;
  const renderer=new T.WebGLRenderer({canvas,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(62,1,.04,90);
  scene.background=new T.Color(0x263748); scene.fog=new T.FogExp2(0x344453,.046);
  const materials=new Map(), cube=new T.BoxGeometry(), sphere=new T.SphereGeometry(.5,20,16);
  function mesh(geometry,color,x,y,z,w,h,d,parent=scene){
    if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.78}));
    const m=new T.Mesh(geometry,materials.get(color));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;
  }
  const box=(...args)=>mesh(cube,...args),round=(...args)=>mesh(sphere,...args);
  const sky=new T.HemisphereLight(0xcde0ed,0x58504c,1.35);scene.add(sky);
  function light(color,power,x,y,z){const l=new T.PointLight(color,power,18);l.position.set(x,y,z);scene.add(l);return l}
  light(0xffcc8b,23,0,2.7,.6);const shore=light(0xffda97,0,2,3,-5);
  // Cabin interior, front bulkhead with a window and a working door.
  for(let i=0;i<16;i++)box(i%3===0?0x594a3d:0x675646,-3.75+i*.5,-.1,0,.49,.2,6);
  box(0x414c49,0,3.2,0,8,.18,6);box(0x364d50,0,1.55,3,8,3.1,.14);
  for(const x of [-4,4])box(0x425657,x,1.55,0,.15,3.1,6);
  const wall=0x48605c;
  box(wall,-2,0.49,-3,4,.98,.18);box(wall,-2,2.85,-3,4,.7,.18);
  for(const x of [-3.82,-.18])box(wall,x,1.75,-3,.36,1.55,.18);
  box(wall,.44,1.55,-3,.88,3.1,.18);box(wall,3.23,1.55,-3,1.54,3.1,.18);box(wall,1.67,2.84,-3,1.58,.62,.18);
  for(const x of [-3.63,-2,-.37])box(0x283538,x,1.75,-3,.07,1.52,.21);
  for(const y of [1,2.5])box(0x957658,-2,y,-3,3.38,.09,.28);
  const hinge=new T.Group();hinge.position.set(.88,0,-3);scene.add(hinge);
  box(0x876444,.78,.65,0,1.53,1.3,.13,hinge);
  for(const x of [.1,1.45])box(0x795940,x,1.85,0,.19,1.16,.13,hinge);
  box(0x795940,.78,2.43,0,1.53,.19,.13,hinge);
  const handle=box(0xd3bb84,1.31,1.06,.14,.29,.07,.12,hinge);
  // Fixed helm against the port bulkhead. The walking area ends before it.
  box(0x3e504e,-2.9,.53,-2.46,1.6,1.06,.7);
  box(0x796c55,-2.9,1.09,-2.46,1.76,.12,.83);
  for(const x of [-3.23,-2.84])round(0xbbd4bf,x,1.17,-2.47,.24,.07,.24);
  box(0x262e31,-2.42,1.29,-2.46,.065,.36,.065);round(0xa24031,-2.42,1.49,-2.46,.15,.14,.15);
  box(0x173743,0,-.65,-19,90,.2,90);
  const pier=new T.Group();scene.add(pier);
  for(let i=0;i<27;i++)box(i%2?0x656159:0x746b59,1.65,-.12,-3.26-i*.42,2,.18,.40,pier);
  for(let i=0;i<5;i++){box(0x414239,2.7,.5,-4-i*2,.17,2,.17,pier);box(0x333c39,-8+i*5,.8,-20-i,4,3+i%2,4,pier)}
  const lamp=box(0xfde0a3,2.7,2.68,-6,.38,.44,.38,pier);box(0x414239,2.7,1.28,-6,.11,2.56,.11,pier);
  function figure(coat,skin){
    const g=new T.Group();scene.add(g);
    for(const x of [-.14,.14]){box(0x272b2a,x,.34,0,.18,.68,.2,g);round(coat,x*2.35,1.02,0,.18,.66,.2,g)}
    round(coat,0,1.02,0,.68,.92,.45,g);round(coat,0,1.64,0,.46,.53,.44,g);round(skin,0,1.63,.14,.32,.35,.23,g);
    return g;
  }
  const rosa=figure(0xbf8b30,0xaf8166), thing=figure(0x1a2325,0x81908b);
  for(const x of [-.077,.077])round(0x0a1012,x,1.67,.246,.075,.056,.04,thing);
  round(0x152122,0,1.55,.25,.095,.12,.025,thing);
  const wetPrint=new T.Group();scene.add(wetPrint);
  round(0x85a7a4,-1.32,1.5,-3.02,.16,.22,.025,wetPrint);
  for(let i=0;i<4;i++)round(0x85a7a4,-1.39+i*.046,1.66,-3.02,.026,.14,.025,wetPrint);
  const radioLight=round(0xe9a03c,-3.02,1.17,-2.4,.09,.07,.09);
  const spareCoat=figure(0xab853e,0x263537);
  spareCoat.position.set(2.28,-.12,-6);
  const rope=box(0xb49765,-1.3,.48,-4.1,.045,2.25,.045);
  rope.rotation.z=-.55;
  camera.position.set(.1,1.52,1.6);
  const stops=[[-1.7,-1.62],[1.65,-1.62],[-2.76,-1.26],[1.65,-1.62],[1.65,-1.62],[-2.76,-1.26],[0,1]];
  let yaw=0,stage=0,age=0,door=0,entry=0,guide=false,padX=0,padY=0,padAt=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const keys=new Set();
  function clear(){keys.clear();guide=false;padX=padY=0}
  let target=null,teaching=false,event=null;
  function step(n,restore=false){target=null;teaching=false;event=null;stage=n;age=0;clear();if(restore){camera.position.set(.1,1.52,1.6);yaw=0;door=n===4?1:0;entry=n>=4?1:0}}
  function near(){const [x,z]=target||stops[stage];return Math.hypot(camera.position.x-x,camera.position.z-z)<1}
  function tick(dt,moving){
    if(moving)age+=dt;
    const pos=camera.position,[tx,tz]=target||stops[stage];
    if(moving && guide){
      if(reduced.matches){pos.x=tx;pos.z=tz;yaw=0;guide=false}
      const dx=tx-pos.x,dz=tz-pos.z,dist=Math.hypot(dx,dz),f=Math.min(1,dt*2.5/Math.max(.001,dist));
      pos.x+=dx*f;pos.z+=dz*f;yaw*=Math.exp(-5*dt);if(dist<.05)guide=false;
    }else if(moving){
      const live=performance.now()-padAt<200;
      yaw-=dt*1.9*((live?padX:0)+Number(keys.has('arrowright'))-Number(keys.has('arrowleft')));
      const v=(live?-padY:0)+Number(keys.has('w')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown'));
      const strafe=Number(keys.has('d'))-Number(keys.has('a'));
      pos.x+=dt*2*(strafe*Math.cos(yaw)-v*Math.sin(yaw));pos.z-=dt*2*(v*Math.cos(yaw)+strafe*Math.sin(yaw));
    }
    pos.x=T.MathUtils.clamp(pos.x,-3.55,3.55);pos.z=T.MathUtils.clamp(pos.z,pos.x< -1.88?-1.82:-2.53,2.58);
    camera.rotation.y=yaw;
    if(moving){door=T.MathUtils.damp(door,stage===4&&event===null?1:0,3.3,dt);if(stage===4&&door>.65)entry=Math.min(1,entry+dt*.65)}
    if(reduced.matches){door=stage===4&&event===null?1:0;entry=stage>=4?1:0}
    hinge.rotation.y=door*1.48;handle.rotation.z=stage===1?-.34*Math.max(0,Math.sin(age*5)):0;
    rosa.visible=teaching||stage>=3;rosa.position.set(teaching?-.85:1.64+entry*.95,0,teaching?-.85:-3.85+entry*2.48);
    wetPrint.visible=stage===0&&event===0;
    spareCoat.visible=stage===2&&event===0;
    rope.visible=stage===4&&event===0;
    radioLight.visible=stage===0&&event===1;
    if(stage===2&&event!==null){rosa.visible=true;rosa.position.set(1.6,0,-4.5)}
    thing.visible=stage===1||stage===2||stage===5;
    thing.position.set(stage===5?1.64:-1.15,stage===2?-Math.min(age*1.6,3):.23,-3.38);
    thing.rotation.z=stage===1?.15*Math.min(age,1):0;
    lamp.visible=stage>=3||(stage===2&&event!==null);shore.intensity=lamp.visible?48:0;
    if(stage===6){scene.background.setHex(0xb4a797);scene.fog.color.copy(scene.background);pier.position.z=reduced.matches?-6:-Math.min(age,5)*1.2}
    else {scene.background.setHex(0x263748);scene.fog.color.setHex(0x344453);pier.position.z=0}
    const w=canvas.clientWidth||1,h=canvas.clientHeight||1;
    if(renderer.domElement.width!==Math.floor(w*renderer.getPixelRatio())||renderer.domElement.height!==Math.floor(h*renderer.getPixelRatio()))renderer.setSize(w,h,false);
    camera.aspect=w/h;camera.updateProjectionMatrix();renderer.render(scene,camera);
  }
  return {incident(id){event=id},teaching(on){teaching=on},destination(place){target=stops[{Janela:0,Porta:1,Painel:2}[place]]},step,tick,near,clear,keys,guide(){guide=true},turn(dx){guide=false;yaw-=dx*.005},pad(x,y){padX=x;padY=y;padAt=performance.now();if(Math.abs(x)+Math.abs(y)>.25)guide=false},ready(){return stage!==4||entry>=.99},dispose(){cube.dispose();sphere.dispose();for(const m of materials.values())m.dispose();renderer.dispose();renderer.forceContextLoss()}};
}
