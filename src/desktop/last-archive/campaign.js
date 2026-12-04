/* Complete 03:17 campaign state, progression and Observer simulation. */
window.ArchiveCampaign=(()=>{
  const VERSION=2;
  const chapters=[
    'Depois da última aula','Os treze segundos','A escola que não dorme',
    'O estudante esquecido','O Observador','03:18'
  ];
  const objectives={
    0:'Salvar a atividade na estação 17.',1:'Encontrar a ficha na gaveta do responsável.',
    2:'Atender o ramal 04 na galeria.',3:'Consultar o livro de plantão depois da curva oeste.',
    4:'Voltar à estação 17 e decidir o destino dos treze segundos.',
    5:'A porta de saída não leva para fora. Verificar o relógio da galeria.',
    6:'A escola está presa em 03:17. Entrar na ala administrativa.',
    7:'Restaurar o circuito de emergência na manutenção.',
    8:'Usar o catálogo da biblioteca para localizar o prontuário de Nilo.',
    9:'Conseguir autorização na secretaria e abrir o arquivo escolar.',
    10:'Reunir a fotografia, a fita e o caderno de Nilo.',
    11:'Reconstruir a gravação na sala de escuta.',
    12:'Encontrar os três fragmentos que o programa separou: voz, silêncio e despedida.',
    13:'Ligue a refrigeração e abra a sala dos servidores.',
    14:'Entre na sala dos servidores e examine o computador central.',
    15:'Escolha o que fazer com a fita no computador central.',
    16:'Executar a sequência no núcleo: voz, silêncio, despedida.',
    17:'O relógio avançou. Percorrer a escola até a saída.',
    18:'A energia de emergência está acabando. Chegar à saída.',
    19:'A estação 17 está esperando a sua voz.'
  };
  const fresh=()=>({v:VERSION,x:8.7,z:6.72,yaw:.68,pitch:-.065,stage:0,chapter:0,
    door:false,drawer:false,power:true,lamp:false,hidden:false,choice:'',elapsed:0,
    inventory:[],documents:[],flags:{},nodes:[],captures:0,ending:'',checkpoint:{x:8.7,z:6.72,yaw:.68,stage:0},
    observer:{x:35.5,z:10,yaw:Math.PI,state:'dormant',target:null,last:null,timer:0,route:0}});
  function migrate(raw){
    const p=Object.assign(fresh(),raw||{});p.inventory=Array.isArray(raw?.inventory)?raw.inventory:[];
    p.documents=Array.isArray(raw?.documents)?raw.documents:[];p.flags=Object.assign({},raw?.flags);
    p.nodes=Array.isArray(raw?.nodes)?raw.nodes:[];p.observer=Object.assign(fresh().observer,raw?.observer);
    p.checkpoint=Object.assign(fresh().checkpoint,raw?.checkpoint);
    if((raw?.v===1||!raw?.v)&&raw?.stage>=5){p.stage=5;p.chapter=1;p.x=8.7;p.z=6.72;p.flags.legacyEndingMigrated=true}
    p.v=VERSION;p.chapter=chapterFor(p.stage);return p
  }
  const chapterFor=stage=>stage<=4?0:stage<=6?1:stage<=9?2:stage<=12?3:stage<=14?4:5;
  const add=(list,id)=>{if(!list.includes(id))list.push(id)};
  const has=(p,id)=>p.inventory.includes(id);
  const take=(p,id)=>{add(p.inventory,id);return id};
  const doc=(p,id)=>{add(p.documents,id);return id};
  const checkpoint=(p,x,z,yaw=p.yaw)=>{p.checkpoint={x,z,yaw,stage:p.stage};p.x=x;p.z=z;p.yaw=yaw};
  function advance(p,stage,spawn){p.stage=Math.max(p.stage,stage);p.chapter=chapterFor(p.stage);if(spawn)checkpoint(p,...spawn)}
  const finalEvidence=['fotografia da mostra','prontuário de Nilo','caderno de Nilo','gravação da avó'];
  const canRelease=p=>finalEvidence.every(id=>p.documents.includes(id));
  function beginProtocol(p,protocol){if(protocol==='release'&&!canRelease(p))return false;p.flags.protocol=protocol;p.nodes=[];advance(p,16);return true}
  function activateConsole(p,value){
    if(p.flags.protocol==='release'){
      const expected=['Voz','Silêncio','Despedida'];
      if(value!==expected[p.nodes.length]){p.nodes=[];return {reset:true,complete:false}}
      p.nodes.push(value);if(p.nodes.length===3){p.ending='dawn';advance(p,17);return {complete:true,ending:'dawn'}}
    }else if(p.flags.protocol==='shutdown'){
      add(p.nodes,value);if(p.nodes.length===3){p.ending='forget';advance(p,18);return {complete:true,ending:'forget'}}
    }
    return {complete:false}
  }
  function recordVoice(p){if(p.flags.protocol!=='preserve')return false;p.ending='next';advance(p,19);return true}
  const patrol=[[35.5,10],[29,10],[29,12],[29,15],[29,12],[22,12],[22,15],[22,12],[19,10],[21,8],[21,5],[21,8],[29,8],[29,5],[29,8],[36,8],[36,5],[36,8]];
  function line(world,a,b){return world.sight?world.sight(a.x,a.z,b.x,b.z):true}
  function move(world,o,tx,tz,speed,dt){
    const dx=tx-o.x,dz=tz-o.z,d=Math.hypot(dx,dz);if(d<.08)return true;
    const vx=dx/d*speed*dt,vz=dz/d*speed*dt;o.yaw=Math.atan2(-vx,-vz);
    if(!world.blocked(o.x+vx,o.z))o.x+=vx;if(!world.blocked(o.x,o.z+vz))o.z+=vz;return d<.25
  }
  function observer(p,world,dt,input){
    const o=p.observer;if(p.stage<10||p.stage>=17||p.ending){o.state='dormant';return {danger:false,caught:false}}
    if(o.state==='dormant'){o.state='patrol';o.x=35.5;o.z=10;o.route=0}
    const dx=p.x-o.x,dz=p.z-o.z,d=Math.hypot(dx,dz),toward=Math.cos(o.yaw)*-dz+Math.sin(o.yaw)*-dx;
    const visible=!p.hidden&&d<(p.lamp?10.5:6.4)&&toward>d*.28&&line(world,o,p);
    const heard=!p.hidden&&input.moving&&d<(input.running?8.5:(p.choice==='intervalo'?1.35:2.8));
    if(visible){o.state='chase';o.last={x:p.x,z:p.z};o.timer=7}
    else if(heard&&o.state!=='chase'){o.state='investigate';o.target={x:p.x,z:p.z};o.timer=6}
    if(o.state==='patrol'){
      const goal=patrol[o.route%patrol.length];if(move(world,o,goal[0],goal[1],1.05,dt))o.route++
    }else if(o.state==='investigate'){
      if(move(world,o,o.target.x,o.target.z,1.35,dt)||(o.timer-=dt)<=0){o.state='search';o.timer=p.choice==='intervalo'?3.5:6;o.last=o.target}
    }else if(o.state==='chase'){
      if(visible)o.last={x:p.x,z:p.z};move(world,o,o.last.x,o.last.z,2.45,dt);o.timer-=dt;
      if(!visible&&o.timer<=0){o.state='search';o.timer=8}
    }else if(o.state==='search'){
      o.timer-=dt;const a=o.timer*1.7,tx=o.last.x+Math.cos(a)*1.8,tz=o.last.z+Math.sin(a)*1.8;move(world,o,tx,tz,1.15,dt);
      if(o.timer<=0)o.state='patrol'
    }
    return {danger:o.state!=='patrol',caught:!p.hidden&&Math.hypot(p.x-o.x,p.z-o.z)<.55}
  }
  return {VERSION,chapters,objectives,finalEvidence,fresh,migrate,chapterFor,advance,checkpoint,add,has,take,doc,canRelease,beginProtocol,activateConsole,recordVoice,observer};
})();
