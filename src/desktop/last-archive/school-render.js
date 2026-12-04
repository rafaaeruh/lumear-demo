/* Bake the room luminaires once into a small horizontal irradiance map.
   Red = lab circuit; green = emergency/exterior circuit. Lantern stays camera-relative. */
window.prepareSchoolRender=function(T,scene,dynamic,resources) {
  const {geometries,mats,textures,screen,screens,ball,cylinder,tubes}=resources;
  const width=128,height=64,data=new Uint8Array(width*height*4);
  const bulbs=[[2.6,2],[2.6,5.8],[7.2,2],[7.2,5.8]];
  const gallery=[[-4,9.24],[4,9.24],[12,9.24],[-4.7,1.5],[13.4,9.3]];
  const flux=(lights,x,z)=>lights.reduce((sum,[lx,lz])=>sum+.65/(1+.31*((lx-x)**2+(lz-z)**2)),0);
  for(let j=0;j<height;j++)for(let i=0;i<width;i++){
    const x=(i+.5)/width*21-6.5,z=(j+.5)/height*12-.5,lab=x>-.06&&x<10.1&&z<8;
    const n=(j*width+i)*4;
    data[n]=255*Math.min(1,lab?.21+flux(bulbs,x,z):0);
    data[n+1]=255*Math.min(1,lab?.07+.14*Math.exp(-Math.abs(x)*.7):.16+flux(gallery,x,z));
    const sources=lab?bulbs:gallery;
    data[n+2]=255*Math.max(...sources.map(([lx,lz])=>Math.exp(-((lx-x)**2*.95+(lz-z)**2*2.2))));
    data[n+3]=255;
  }
  const atlas=new T.DataTexture(data,width,height);atlas.minFilter=atlas.magFilter=T.LinearFilter;atlas.needsUpdate=true;textures.push(atlas);
  const uniforms={roomMap:{value:atlas},circuit:{value:1},torch:{value:0},eye:{value:new T.Vector3()},gaze:{value:new T.Vector3()}};
  const reduced=new Map();
  function baked(source){
    if(!source.isMeshStandardMaterial)return source;
    if(reduced.has(source))return reduced.get(source);
    const m=new T.MeshBasicMaterial({color:source.color,map:source.map,side:source.side});
    const glow=source.emissive.getHex()!==0,constantGlow=glow&&source!==tubes;
    m.onBeforeCompile=s=>{
      Object.assign(s.uniforms,uniforms);
      s.vertexShader='varying vec3 archivePos;varying float faceLight;\n'+s.vertexShader.replace('#include <project_vertex>',`
        vec4 local=vec4(transformed,1.0);
        vec3 normalWorld=normal;
        #ifdef USE_INSTANCING
        local=instanceMatrix*local; normalWorld=mat3(instanceMatrix)*normalWorld;
        #endif
        archivePos=(modelMatrix*local).xyz;
        faceLight=.64+.36*dot(normalize(mat3(modelMatrix)*normalWorld),normalize(vec3(-.4,.8,.3)));
        #include <project_vertex>`);
      s.fragmentShader='varying vec3 archivePos;varying float faceLight;uniform sampler2D roomMap;uniform float circuit,torch;uniform vec3 eye,gaze;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 field=texture2D(roomMap,(archivePos.xz+vec2(6.5,.5))/vec2(21.,12.)).rgb;
        vec3 ray=archivePos-eye;
        float beam=smoothstep(.86,.98,dot(normalize(ray),gaze))/(1.+.20*dot(ray,ray));
        outgoingLight*=faceLight*(vec3(.073,.085,.102)+field.g*vec3(.64,.78,.81)+field.r*circuit*vec3(.86,.85,.78)+field.b*smoothstep(2.72,3.13,archivePos.y)*mix(1.,circuit,step(.01,field.r))*1.6+torch*beam*vec3(2.7,2.42,1.94))${constantGlow?'+vec3(.80)':glow?'+vec3(mix(.05,1.2,circuit))':''};
        #include <opaque_fragment>`);
    };
    m.customProgramCacheKey=()=>constantGlow?'baked-emissive':glow?'baked-tube':'baked-diffuse';
    reduced.set(source,m);mats.push(m);return m;
  }
  // Sector bounds are conservative: structural pieces touching a portal stay shared.
  const common=new T.Group(),lab=new T.Group(),hall=new T.Group(),wing=new T.Group();scene.add(common,lab,hall,wing);
  const batches=new Map(),bounds=new T.Box3();
  scene.updateMatrixWorld(true);
  scene.traverse(o=>{
    if(!o.isMesh||o===screen)return;
    for(let p=o;p;p=p.parent)if(p===dynamic)return;
    bounds.setFromObject(o);
    const sector=bounds.min.x>17.7?wing:bounds.max.z<7.89&&bounds.min.x>-.3?lab:bounds.min.z>8.1||bounds.max.x<-.31?hall:common;
    const key=sector.id+':'+o.material.id;
    if(!batches.has(key))batches.set(key,{sector,parts:[]});
    batches.get(key).parts.push(o);
  });
  const transforms=[],lod=[],smallBall=new T.SphereGeometry(1,8,5),smallCylinder=new T.CylinderGeometry(1,1,1,8);
  geometries.add(smallBall);geometries.add(smallCylinder);
  function register(o){if(o.material.isMeshStandardMaterial)transforms.push([o,o.material,baked(o.material)])}
  for(const {sector,parts} of batches.values()){
    const repeated=new Map();
    for(const o of parts){if(!repeated.has(o.geometry))repeated.set(o.geometry,[]);repeated.get(o.geometry).push(o)}
    const rest=[];
    for(const [g,group] of repeated){
      if(group.length<5){rest.push(...group);continue}
      const inst=new T.InstancedMesh(g,group[0].material,group.length);
      group.forEach((o,i)=>{inst.setMatrixAt(i,o.matrixWorld);o.removeFromParent()});
      inst.castShadow=group[0].castShadow;inst.receiveShadow=true;sector.add(inst);inst.computeBoundingSphere();register(inst);
      if(g===ball||g===cylinder)lod.push([inst,g,g===ball?smallBall:smallCylinder]);
    }
    if(!rest.length)continue;
    const pos=[],uv=[],norm=[],idx=[];
    for(const o of rest){
      const g=o.geometry.clone().applyMatrix4(o.matrixWorld),base=pos.length/3;
      for(const value of g.attributes.position.array)pos.push(value);
      for(const value of g.attributes.normal.array)norm.push(value);
      for(const value of g.attributes.uv.array)uv.push(value);
      if(g.index)for(const index of g.index.array)idx.push(base+index);else for(let i=0;i<g.attributes.position.count;i++)idx.push(base+i);
      o.removeFromParent();g.dispose()
    }
    const g=new T.BufferGeometry();
    for(const [name,values,size] of [['position',pos,3],['normal',norm,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(values,size));
    g.setIndex(idx);g.computeBoundingSphere();geometries.add(g);
    const batch=new T.Mesh(g,rest[0].material);batch.castShadow=rest[0].castShadow;batch.receiveShadow=true;sector.add(batch);register(batch)
  }
  dynamic.traverse(o=>{if(o.isMesh)register(o)});
  // Drop source vertex arrays once a static part has been baked into its sector.
  const retained=new Set([smallBall,smallCylinder,...lod.flatMap(entry=>entry.slice(1))]);
  scene.traverse(o=>{if(o.geometry)retained.add(o.geometry)});
  for(const geo of geometries)if(!retained.has(geo)){geo.dispose();geometries.delete(geo)}
  batches.clear();
  const cachedScreens=screens.map(baked);
  const originals=textures.filter(t=>t.isCanvasTexture).map(t=>[t,t.image]);
  let currentTextures='',bytes=0;
  function texturesAt(level){
    if(level===currentTextures)return;currentTextures=level;bytes=data.byteLength;
    const factor={Baixo:.5,Médio:.75,Alto:1}[level];
    for(const [t,original] of originals){
      let c=original;
      if(factor<1){c=document.createElement('canvas');c.width=Math.max(1,Math.round(original.width*factor));c.height=Math.max(1,Math.round(original.height*factor));c.getContext('2d').drawImage(original,0,0,c.width,c.height)}
      t.dispose();t.image=c;t.needsUpdate=true;bytes+=c.width*c.height*4*4/3;
    }
  }
  const portal=new T.Box3(new T.Vector3(7.04,0,7.86),new T.Vector3(8.36,2.28,8.15));
  const frustum=new T.Frustum(),clip=new T.Matrix4();
  let mode='';
  return {configure(tier,textureLevel){
    texturesAt(textureLevel);
    if(mode===tier)return;mode=tier;
    for(const [o,original,simple] of transforms)o.material=tier==='Baixo'?simple:original;
    for(const [o,original,simple] of lod)o.geometry=tier==='Baixo'?simple:original;
  },update(p,door,camera,direction){
    const doorway=Math.abs(p.z-8)<.50&&Math.abs(p.x-7.7)<1.4;
    let opening=doorway;
    if(!doorway&&door>.012){
      camera.updateMatrixWorld();clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      opening=frustum.setFromProjectionMatrix(clip).intersectsBox(portal);
    }
    const inWing=p.x>17;
    const inside=p.z<8&&p.x>=0&&!inWing;
    wing.visible=inWing;lab.visible=!inWing&&(inside||opening);hall.visible=!inWing&&(!inside||opening);
    screen.visible=lab.visible;screen.material=(mode==='Baixo'?cachedScreens:screens)[p.stage>=2?1:0];
    uniforms.circuit.value=p.power?(p.lightFX&&p.stage>1?.98+.02*Math.sin(p.elapsed*1.4):1):0;uniforms.torch.value=p.lamp?1:0;uniforms.eye.value.copy(camera.position);uniforms.gaze.value.copy(direction);
  },get bytes(){return bytes}};
};
