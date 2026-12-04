// Contextual music director: one active cue, crossfades, bounded decode cache.
import {worldMusic,cueMusic} from './music-catalog';
type Playing={track:string,source:AudioBufferSourceNode,gain:GainNode,started:number,offset:number,duration:number};
let ctx:AudioContext|undefined,master:GainNode|undefined,current:Playing|undefined;
let scene='title',desired='title',enabled=true,unlocked=false,revision=0,loading:string|undefined,lastVolume=-1,initialized=false;
const decoded=new Map<string,Promise<AudioBuffer>>(), positions=new Map<string,number>();
const embedded=()=> (window as Window & {lumearMusic?:Record<string,string>}).lumearMusic;
function select(){
 if(document.querySelector('.memory-scene[open]'))return 'stone';
 if(scene==='title')return 'title';
 if(document.querySelector('.edy-dialog[open]'))return 'edy';
 if(document.querySelector('.completion:not([hidden])'))return cueMusic.completion;
 if(document.querySelector('dialog[open][aria-label="Computador da Oficina das Ideias"]'))return cueMusic.workshop;
 if(document.querySelector('.reader[open]'))return cueMusic.reading;
 if(document.querySelector('.activity-engine[open]'))return cueMusic.activity;
 if(document.querySelector('#overlay:not([hidden]) .dialog strong')?.textContent==='Guardião')return cueMusic.guard;
 return worldMusic[scene]??'forest';
}
function volume(){
 const workshop=document.querySelector<HTMLIFrameElement>('iframe[title^="Lumear OS 7"]');
 // The optional game owns its mix while active; the workshop cue resumes on exit/minimize.
 if((workshop?.contentWindow as any)?.lumearArchive?.active)return 0;
 const memory=document.querySelector<HTMLElement>('.memory-scene[open]');
 if(memory?.dataset.beat==='arrival')return 0;
 if(memory&&!document.hidden)return memory.dataset.quiet==='true'?0:.21*Number(memory.dataset.volume??1);
 if(document.querySelector('.discovery[open]'))return document.hidden?0:.05;
 return document.hidden?0:document.querySelector('.reader[open]')?.12:document.querySelector('dialog[open], #overlay:not([hidden])')?.21:.36;
}
function prompt(){const b=document.getElementById('music-start');if(!b)return;const show=enabled&&scene==='title'&&(current?.track!=='title'||ctx?.state!=='running');if(b.hidden===show)b.hidden=!show;}
function level(){if(!ctx||!master)return;const v=enabled?volume():0;if(v===lastVolume)return;lastVolume=v;master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setTargetAtTime(v,ctx.currentTime,.12);}
function stop(p:Playing,seconds=.9){if(!ctx)return;const t=ctx.currentTime;positions.set(p.track,(p.offset+Math.max(0,t-p.started))%p.duration);p.gain.gain.cancelScheduledValues(t);p.gain.gain.setValueAtTime(p.gain.gain.value,t);p.gain.gain.linearRampToValueAtTime(0,t+seconds);try{p.source.stop(t+seconds+.03)}catch{}}
function buffer(track:string){let cached=decoded.get(track);if(cached){decoded.delete(track);decoded.set(track,cached);return cached}cached=fetch(embedded()?.[track]??`./audio/${track}.mp3`).then(r=>{if(!r.ok)throw Error('Áudio indisponível');return r.arrayBuffer()}).then(b=>ctx!.decodeAudioData(b));decoded.set(track,cached);const promise=cached;cached.catch(()=>{if(decoded.get(track)===promise)decoded.delete(track)});while(decoded.size>3){const key=decoded.keys().next().value;if(key===undefined)break;decoded.delete(key)}return cached;}
async function sync(){level();if(!enabled||!unlocked||!ctx||!master||ctx.state!=='running'||document.hidden)return;if(current?.track===desired){if(loading){revision++;loading=undefined}return}if(loading===desired)return;const track=desired,version=++revision;loading=track;try{const data=await buffer(track);if(version!==revision||!enabled||track!==desired||document.hidden||ctx.state!=='running')return;const source=ctx.createBufferSource(),gain=ctx.createGain(),t=ctx.currentTime,offset=(positions.get(track)??0)%data.duration;source.buffer=data;source.loop=true;source.connect(gain);gain.connect(master);gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(1,t+.9);source.onended=()=>{source.disconnect();gain.disconnect()};source.start(t,offset);if(current)stop(current);current={track,source,gain,started:t,offset,duration:data.duration};}catch(error){console.warn('Lumear: não foi possível carregar a música',track,error)}finally{if(version===revision)loading=undefined;prompt()}}
function refresh(){const next=select();if(next!==desired){desired=next;revision++;loading=undefined;void sync();}else level();prompt();}
function unlock(){if(!enabled||document.hidden)return;try{if(!ctx){const Audio=window.AudioContext||(window as any).webkitAudioContext;if(!Audio)return;ctx=new Audio();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);ctx.onstatechange=()=>{prompt();if(ctx?.state==='running')void sync()}}unlocked=true;refresh();if(ctx.state==='running')void sync();else void ctx.resume().then(()=>sync()).catch(()=>prompt());prompt()}catch(error){prompt();console.warn('Lumear: áudio indisponível',error)}}
export function music(on:boolean){enabled=on;if(!on){revision++;loading=undefined;level();if(current){stop(current,.15);current=undefined}prompt();return}unlock()}
export function musicScene(next:string){scene=next;refresh();void sync()}
export function initMusic(on:boolean){enabled=on;if(!initialized){initialized=true;for(const event of ['pointerdown','pointerup','click','keydown','touchend'])window.addEventListener(event,unlock,{capture:true,passive:true});document.getElementById('music-start')?.addEventListener('click',unlock);document.addEventListener('visibilitychange',()=>{level();if(document.hidden){revision++;loading=undefined;void ctx?.suspend().catch(()=>{})}else if(unlocked&&enabled)unlock()});window.setInterval(refresh,180);}prompt();if(enabled)unlock();}
