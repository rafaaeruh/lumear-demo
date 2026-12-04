(() => {
 window.LastArchive.audio=()=>{
  let context=null,music=null,effects=null,next=0,beat=0;
  function start(){if(!context)try{context=new (window.AudioContext||window.webkitAudioContext)();music=context.createGain();effects=context.createGain();music.connect(context.destination);effects.connect(context.destination)}catch{}if(context?.state==='suspended')context.resume().catch(()=>{})}
  function tone(hz,duration=.15,type='sine',bus=effects,volume=.08){if(!context||context.state!=='running'||!bus)return;const o=context.createOscillator(),g=context.createGain();o.type=type;o.frequency.value=hz;g.gain.setValueAtTime(0,context.currentTime);g.gain.linearRampToValueAtTime(volume,context.currentTime+.015);g.gain.exponentialRampToValueAtTime(.0001,context.currentTime+duration);o.connect(g);g.connect(bus);o.start();o.stop(context.currentTime+duration+.03);o.onended=()=>{o.disconnect();g.disconnect()}}
  return {start,step:wood=>tone(wood?115:175,.07,'triangle',effects,.04),signal:n=>tone([196,294,440][n],.4,'sine',effects,.12),tick:(time,settings,chase,night)=>{if(!context)return;music.gain.value=Math.max(0,Math.min(1,settings.music/100));effects.gain.value=Math.max(0,Math.min(1,settings.effects/100));if(time>next){next=time+(chase?.34:night?3:1.4);const melody=chase?[98,104,147,104]:night?[130.81,0,196,0,146.83,0,0,0]:[261.63,329.63,392,293.66,0,329.63,220,0];const f=melody[beat++%melody.length];if(f)tone(f,chase?.3:2,'sine',music,chase?.035:.055)}},pause:()=>context?.suspend().catch(()=>{}),close:()=>context?.close().catch(()=>{})};
 };
})();
