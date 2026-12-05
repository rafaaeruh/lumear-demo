import {Companion} from './edy/companion';
import {edyDialogue} from './edy/dialogue';
import {remember,topicFor,type Context} from './edy/personality';
import {PracticeSignals} from './edy/learning';
import {recordStone} from './edy/story';
import {FIRST_STONE,firstStoneSpot,inMemoryWood,stoneProgress,paintFirstStone} from './edy/first-stone';
import {Encounters,encounterSettings} from './exploration/events';
import {events as ambientCatalog} from './exploration/catalog';
import {openJournal,waypoint,journalEntry,missionRegion} from './exploration/journal';
import './exploration/journal.css';
import "./controller.js";
import {openWorkshopDesktop} from "./desktop";
import {stationAvailable} from './activities/store';
import {installDistribution} from './blueprint/distribution';
import {currentBlueprint,missionDialog,materialButtons} from './blueprint/runtime';
import {paintLearningStation} from './station-art';
import {atlas, gates, library, practice, prologue, observatory, paintStation} from "./expansion";
import {byDoor,byId,doorstep,indoors,roomSpawn} from "./interiors/rooms";
import {interior} from "./interiors/world";
import {garland,villageWater,meadowBreeze} from "./village";
import "./missions/style.css";
import {selectedText} from "./dialogues";
import {setVisit,costume} from "./visit";
import {setRoutines,routineEpoch,routineLine} from "./routines";
import {drawResident} from "./routine-art";
import { maps } from "./world";
import {route} from "./navigation";
import {openStore,state,active,change,beginVisit,finishReturn,candidate,review,beginReview,endReview,resetPlayerProgress,resetKey} from "./missions/repo";
import {statusText,meet,study,hub,marker,album} from "./missions/journey";
import {sheet,button as action,node} from "./missions/ui";
import { obstructed } from "./footprints";
import { paintMeeting } from "./routine-art";
import { artUrl } from "./assets";
import { music, musicScene, initMusic } from "./music";
import { ambient } from "./ambient";
import Phaser from "phaser";
import { forest, loadArt, art, names, prop } from "./forest";
import { words } from "./world";
import { fresh, saved, read, write, objective } from "./save";
import "./interface-contrast.css";


// const painel = document.createElement("div");

// painel.textContent = `Nivel ${nivel_atual}  | ${xp} XP`

// painel.style.position = "fixed";
// painel.style.top = "20px";
// painel.style.left = "20px";
// painel.style.zIndex = "9999";
// painel.style.color = "white";
// painel.style.backgroundColor = "black";
// painel.style.padding = "12px";

// document.body.appendChild(painel);

const el = (id) => document.getElementById(id)!,
  title = el("title"),
  overlay = el("overlay"),
  stage = el("stage"),
  keys = new Set<string>(),
  cache = {};
const isTouchDevice = matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;
const touchVector = { x: 0, y: 0, active: false };
stage.classList.toggle("touch-device", isTouchDevice);
let path:number[][]=[], interaction, retries=0, missed:number[]|null=null;
function planWalk(x:number,y:number){
  const points=route(world,s.x,s.y,x,y,interaction?32:0);
  // Keep corners while removing intermediate stops on straight grid segments.
  return points.filter(([px,py],i)=>{
    if(!i||i===points.length-1)return true;
    const [ax,ay]=points[i-1],[bx,by]=points[i+1];
    return !((ax===px&&px===bx)||(ay===py&&py===by));
  });
}
function cancelRoute(){path=[];interaction=null;missed=null;retries=0}
function setupJoystick() {
  const joystick = document.getElementById("joystick") as HTMLElement | null;
  const thumb = document.getElementById("joystick-thumb") as HTMLElement | null;
  if (!joystick || !thumb || !isTouchDevice) return;
  let pointerId = -1,
    radius = 0,
    cx = 0,
    cy = 0;
  const reset = () => {
    pointerId = -1;
    touchVector.x = touchVector.y = 0;
    touchVector.active = false;
    joystick.classList.remove("active");
    thumb.style.transform = "translate(-50%, -50%)";
  };
  const measure = () => {
    const rect = joystick.getBoundingClientRect();
    cx = rect.left + rect.width / 2;
    cy = rect.top + rect.height / 2;
    radius = rect.width * 0.32;
  };
  const moveThumb = (clientX: number, clientY: number) => {
    measure();
    const dx = clientX - cx,
      dy = clientY - cy,
      dist = Math.hypot(dx, dy) || 1,
      limited = Math.min(radius, dist),
      px = (dx / dist) * limited,
      py = (dy / dist) * limited;
    thumb.style.transform = `translate(calc(-50% + ${px}px), calc(-50% + ${py}px))`;
    touchVector.x = radius ? px / radius : 0;
    touchVector.y = radius ? py / radius : 0;
    touchVector.active = Math.hypot(touchVector.x, touchVector.y) > 0.16;
  };
  joystick.onpointerdown = (e) => {
    if (pointerId !== -1 || phase !== "world") return;
    e.preventDefault();
    cancelRoute();
    pointerId = e.pointerId;
    joystick.setPointerCapture(pointerId);
    joystick.classList.add("active");
    moveThumb(e.clientX, e.clientY);
  };
  joystick.onpointermove = (e) => {
    if (e.pointerId !== pointerId) return;
    e.preventDefault();
    moveThumb(e.clientX, e.clientY);
  };
  joystick.onpointerup = joystick.onpointercancel = joystick.onlostpointercapture = (e) => {if(e.pointerId===pointerId)reset();};
  new MutationObserver(()=>{if(el("touch").hidden)reset()}).observe(el("touch"),{attributes:true,attributeFilter:["hidden"]});
  document.addEventListener("visibilitychange",()=>{if(document.hidden)reset()});
  window.addEventListener("resize", () => touchVector.active && measure());
  window.addEventListener("blur", reset);
}
let returnFromReview:ReturnType<typeof fresh>|undefined;
let s = fresh(),
  opt = read("options", { sound: true, reduce: false, large: false }),
  world,
  cx = 0,
  cy = 0,
  face = "down",
  phase = "title",
  time = 0,
  near,
  timer,
  lock = 0,
  step = 0,
  walking = false,
  audio,
  advance = () => {};
opt.music ??= true;
const edy=new Companion();
const edyMotion=matchMedia('(prefers-reduced-motion: reduce)');
const signals=new PracticeSignals();
function edyContext():Context{
 const v=active(),p=v&&state.progress[v.id];
 const completed=new Set(state.versions.filter(v=>state.progress[v.id]?.award&&!state.progress[v.id].award.studioTest).map(v=>v.lesson));
 return {...edy.surroundings(),region:edy.region||s.id,chapter:v?Math.max(1,state.order.indexOf(v.lesson)+1):completed.size+1,
  topic:v?topicFor(v.title,v.objective):undefined,lesson:v?.id,studied:!!(p?.studied||p?.lastRead),...signals.read(v?.id)}
}
edy.context=edyContext;
const edyCaption=node('div','','edy-announcement');edyCaption.setAttribute('role','status');document.body.append(edyCaption);
edy.announced=text=>{edyCaption.textContent='Edy: '+text;persist()};
window.addEventListener('lumear-practice-results',(event:CustomEvent)=>{
 if(review||s.edy.mode!=='follow'||active()?.id!==event.detail.id)return;
 for(const result of event.detail.outcomes)signals.observe(s.edy,event.detail.id,result.task,result.correct)
});
function edyTalk(close:()=>void,revealFirst=false){
 edy.clearSpeech();
 edy.behavior='TALK';
 edyDialogue(s.edy,{region:edy.region,x:edy.actor.x,y:edy.actor.y},persist,()=>{if(s.edy.mode!=='follow')signals.clear();close()},opt.reduce,edyContext(),()=>tone(420),revealFirst,()=>woodSound('leaves',s.edy.life.sceneVolume));
}
const approachBeats=[
 [188,'Espera... você viu aquilo? Tem alguma coisa diferente entre aquelas árvores.','observar',2],
 [152,'Não sei explicar, mas acho que precisamos ir até lá.','céu',5],
 [121,'Espera um pouquinho... Tem alguma coisa diferente aqui.','mãos',2],
 [99,'Engraçado... meu peito ficou apertado de repente. Não sei por quê.','respirar',1],
 [78,'É como se eu já estivesse procurando por este lugar há muito tempo.','chão',3],
 [61,'Vamos continuar. Acho que estamos perto.','observar',5]
] as const;
function discoverGlade(){
 const l=s.edy.life;l.discovered=true;edy.clearSpeech();edy.dir=3;persist();
 if(!l.sensitive)return;
 external(close=>{
  const d=sheet('Clareira das Lembranças',close,'edy-dialog discovery');
  const portrait=node('div','','edy-portrait'),words=node('p'),controls=node('div');
  const pages=['Então era verdade... Elas realmente existem. Eu procurei tanto por uma dessas. Será que agora vou conseguir lembrar?',
   'Não sei por que estou com tanto medo. Eu queria tanto chegar até aqui... Mas agora que chegamos...', 'Bom... vamos descobrir.'];
  let index=-1;
  portrait.style.backgroundImage='url("'+artUrl('edy-expressions')+'")';
  portrait.style.backgroundPosition='66.666% 0';words.textContent='Edy para diante da pedra.';
  words.setAttribute('aria-live','polite');d.body.append(portrait,words,controls);
  const next=action('Continuar',()=>{clearTimeout(delay);advance()});
  function advance(){
   index++;if(index>=pages.length){d.close();return}
   words.textContent=pages[index];portrait.style.backgroundPosition=['66.666% 0','0 50%','33.333% 50%'][index];
  }
  const delay=window.setTimeout(advance,2400);
  d.root.addEventListener('close',()=>clearTimeout(delay),{once:true});controls.append(next,action('Pular falas',d.close));next.focus()
 })
}
function tickEdy(dt:number){
 if(review){edy.reset();return}
 const l=s.edy.life,distance=Math.hypot(s.x-firstStoneSpot.x,s.y-firstStoneSpot.y);
 const approaching=s.id==='grove'&&world.memoryOpen&&!l.discovered;
 const returning=s.edy.mode==='follow'&&s.edy.stones.includes(FIRST_STONE)&&l.discovered&&
  (l.memoryState==='seen'||l.memoryState==='skipped')&&!l.returned;
 edy.storyQuiet=approaching&&distance<340||returning;
 edy.update(s.edy,s.id,s,dt,(x,y)=>x<3||y<3||x>world.w-3||y>world.h-3||blocked(x,y),(x,y,tx,ty)=>route(world,x,y,tx,ty,8),world.entities,encounters.current?.spec.id,byId[s.id]?undefined:world.water);
 if(s.edy.mode!=='follow')return;
 if(approaching){
  if(!l.passage){l.passage=true;persist()}
  if(distance<49){discoverGlade();return}
  const beat=approachBeats[l.approach];
  if(beat&&l.sensitive&&l.frequency!=='Silencioso'&&l.ambient&&!edy.speaking&&walking&&distance<beat[0]+135){
   if(opt.sound)woodSound('leaves',l.sceneVolume);
   l.approach++;edy.remark(beat[1],beat[2],beat[3])
  }
 }else if(returning&&walking){
  l.returnWalk+=dt;
  if(l.returnWalk>=16&&(s.id!=='grove'||distance>112)&&!edy.speaking){
   l.returned=true;if(l.memoryState==='seen'&&l.ambient&&l.frequency!=='Silencioso'&&l.sensitive)edy.remark('Edy corre o polegar pela beirada lisa da pedra e volta a guardá-la.','respirar',6);persist()
  }
 }

}
let welcomeAccepted = false;
function showExperimentalWelcome(){
  if(welcomeAccepted)return;
  const notice=el("experimental-welcome") as HTMLDialogElement;
  const enter=el("welcome-enter") as HTMLButtonElement;
  if(notice.open)return;
  notice.addEventListener("cancel",e=>e.preventDefault());
  enter.addEventListener("click",()=>{
    if(welcomeAccepted)return;
    welcomeAccepted=true;
    // The trusted click (or keyboard activation) must reach AudioContext.resume synchronously.
    notice.close();
    initMusic(opt.music);
    el("choices").querySelector<HTMLButtonElement>("button:enabled")?.focus();
  },{once:true});
  notice.showModal();
}
stage.classList.toggle("large", opt.large);
stage.classList.toggle("reduced", opt.reduce);
function tone(freq = 380) {
  if (!opt.sound) return;
  try {
    audio ??= new AudioContext();
    audio.resume();
    let a = audio.createOscillator(),
      g = audio.createGain();
    a.frequency.value = freq;
    a.connect(g);
    g.connect(audio.destination);
    g.gain.setValueAtTime(0.04, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.12);
    a.start();
    a.stop(audio.currentTime + 0.13);
  } catch {}
}
// Short original cues. Nodes disconnect when their envelopes finish.
function woodSound(kind:'leaves'|'crystal'|'return',volume:number){
 if(!opt.sound||!volume||document.hidden)return;
 try{
  audio??=new AudioContext();void audio.resume().catch(()=>{});
  const ctx=audio,now=ctx.currentTime;
  if(kind==='leaves'){
   const buffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*1.8),ctx.sampleRate),samples=buffer.getChannelData(0);
   let last=0;for(let i=0;i<samples.length;i++){last=.96*last+.04*(Math.random()*2-1);samples[i]=last}
   const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buffer;source.connect(gain);gain.connect(ctx.destination);
   gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(volume*.0012,now+.6);gain.gain.linearRampToValueAtTime(0,now+1.8);
   source.onended=()=>{source.disconnect();gain.disconnect()};source.start();return
  }
  const notes=kind==='crystal'?[523.25,783.99]:[293.66,349.23,392];
  notes.forEach((hz,i)=>{
   const at=now+i*(kind==='crystal'?.24:.48),osc=ctx.createOscillator(),gain=ctx.createGain();
   osc.frequency.value=hz;osc.connect(gain);gain.connect(ctx.destination);
   gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(volume*.00019,at+.14);gain.gain.exponentialRampToValueAtTime(.00005,at+1.4);
   osc.onended=()=>{osc.disconnect();gain.disconnect()};osc.start(at);osc.stop(at+1.42)
  })
 }catch{}
}
function buttons(root, items) {
  for (const [label, fn] of items) {
    const b = document.createElement("button");
    b.textContent = label;
    b.setAttribute("aria-label", label);
    b.disabled = !fn;
    b.onclick = () => {
      tone();
      fn();
    };
    root.append(b);
  }
  root.querySelector("button:enabled")?.focus();
}
function titleScreen() {
  musicScene("title");
  phase = "title";
  setMissionExpanded(false);el("mission-hud").hidden=true;
  (el("title-logo") as HTMLImageElement).src=artUrl("title-logo");
  (el("title-explorer") as HTMLImageElement).src=artUrl("title-explorer");
  title.hidden = false;
  title.inert = false;
  el("menu").hidden = overlay.hidden = el("touch").hidden = true;
  el("choices").replaceChildren();
  buttons(el("choices"), [
    ["Nova jornada",()=>panel("Apagar todo o progresso e começar?",
      "Você voltará ao início. Isso apaga a jornada com Edy, as missões, o histórico das aulas, o XP, os minijogos e os arquivos do computador virtual neste navegador. Essa ação é definitiva.",
      [["Cancelar",titleScreen],["Apagar progresso e começar",newJourney]])],
    ["Continuar", saved() ? () => start(saved()) : null],
    ["Opções", () => settings("title")],
  ]);
}
async function newJourney(){
  if(phase!=="panel")return;
  phase="loading";
  overlay.querySelectorAll("button").forEach(b=>b.disabled=true);
  try{
    await openStore();
    await resetPlayerProgress();
    marked=null;markedWorld=null;face="down";lock=0;cancelRoute();
    phase="title";
    await start(fresh());
  }catch(error){
    panel("Não foi possível começar",String(error.message),[["Voltar ao título",titleScreen],["Tentar novamente",newJourney]]);
  }
}
function panel(head, msg, items) {
  phase = "panel";
  if(!title.hidden)title.inert=true;
  keys.clear();
  overlay.hidden = false;
  el("touch").hidden = true;
  overlay.innerHTML = '<section class="panel"><h2></h2><p></p></section>';
  const div = overlay.firstElementChild as HTMLElement;
  div.querySelector("h2").textContent = head;
  div.querySelector("p").textContent = msg;
  buttons(div, items);
}
// Fullscreen the document, not just the canvas: PDF/Studio/diary dialogs stay available.
function fullscreenActive(){
  return Boolean(document.fullscreenElement || (document as any).webkitFullscreenElement);
}
function syncFullscreen(){
  const on=fullscreenActive(), label=on?"Sair da tela cheia":"Entrar em tela cheia";
  const shortcut=el("fullscreen-short");
  shortcut.setAttribute("aria-label",label);shortcut.setAttribute("aria-pressed",String(on));shortcut.title=label;
  shortcut.querySelector("path")?.setAttribute("d",on?"M4 9h5V4 M20 9h-5V4 M15 20v-5h5 M4 15h5v5":"M9 4H4v5 M15 4h5v5 M20 15v5h-5 M9 20H4v-5");
  const setting=document.querySelector<HTMLButtonElement>("#overlay [data-fullscreen-setting]");
  if(setting){setting.textContent="Tela cheia · "+(on?"Ativada":"Desativada");setting.setAttribute("aria-label",label);setting.setAttribute("aria-pressed",String(on));}
}
let fullscreenNoticeTimer:ReturnType<typeof setTimeout>;
function fullscreenNotice(text:string){
  const notice=el("fullscreen-notice");notice.textContent=text;notice.hidden=false;
  clearTimeout(fullscreenNoticeTimer);fullscreenNoticeTimer=setTimeout(()=>{notice.hidden=true},5500);
}
async function toggleFullscreen(){
  // Keep the request in the user gesture (required by mobile browsers).
  try{
    if(fullscreenActive()){
      const exit=document.exitFullscreen || (document as any).webkitExitFullscreen;
      if(!exit)throw Error("Fullscreen exit unavailable");
      await exit.call(document);
    }else{
      const root=document.documentElement;
      const enter=root.requestFullscreen || (root as any).webkitRequestFullscreen;
      if(!enter)throw Error("Fullscreen unavailable");
      await enter.call(root);
      if(fullscreenActive() && isTouchDevice && matchMedia("(orientation: portrait)").matches)
        fullscreenNotice("Gire o celular para a horizontal para aproveitar a tela.");
    }
  }catch{
    fullscreenNotice(isTouchDevice?"O navegador não permite tela cheia aqui. Tente abrir o jogo no navegador ou adicionar à tela inicial.":"Tela cheia indisponível aqui. Tente F11 ou abra o jogo diretamente no navegador.");
  }finally{syncFullscreen()}
}
function settings(from) {
  const toggle = (k) => {
    opt[k] = !opt[k];
    if (k === "music") music(opt.music);
    write("options", opt);
    stage.classList.toggle("large", opt.large);
    stage.classList.toggle("reduced", opt.reduce);
    settings(from);
  };
  panel(
    "Configurações",
    "WASD ou setas para caminhar. E ou Enter para conversar. Esc abre o Início.",
    [
      ["Tela cheia · " + (fullscreenActive()?"Ativada":"Desativada"), toggleFullscreen],
      [
        "Música · " + (opt.music ? "Ligada" : "Desligada"),
        () => toggle("music"),
      ],
      [
        "Texto instantâneo · " + (opt.progressive ? "Não" : "Sim"),
        () => toggle("progressive"),
      ],
      [
        "Efeitos sonoros · " + (opt.sound ? "Ligados" : "Desligados"),
        () => toggle("sound"),
      ],
      [
        "Reduzir movimento · " + (opt.reduce ? "Sim" : "Não"),
        () => toggle("reduce"),
      ],
      [
        "Texto ampliado · " + (opt.large ? "Sim" : "Não"),
        () => toggle("large"),
      ],
      ["Efeitos do bosque · "+(opt.lowEffects?"Reduzidos":"Completos"),()=>toggle("lowEffects")],
      ["Voltar", from === "title" ? titleScreen : pause],
    ],
  );
  overlay.querySelector(".panel button")?.setAttribute("data-fullscreen-setting", "");
  syncFullscreen();
  (globalThis as any).lumearController.enhance(overlay,from);
}
function passageOpen(){return !review&&s.edy.mode==='follow'&&s.edy.accepted&&stoneProgress(state).ready}
function stoneAvailable(){return !s.edy.stones.includes(FIRST_STONE)&&passageOpen()}
const demoMissionTitle='Capítulo I concluído';
const demoTotal=7;
function demoCount(){
 return new Set(state.versions.filter(v=>state.released.includes(v.id)&&!state.archived?.includes(v.lesson)&&state.progress[v.id]?.award&&!state.progress[v.id]?.award?.studioTest).map(v=>v.lesson)).size;
}
function demoReady(){return !review&&!state.pending&&new Set(state.versions.filter(v=>state.released.includes(v.id)&&!state.archived?.includes(v.lesson)).map(v=>v.lesson)).size===demoTotal&&demoCount()===demoTotal&&!candidate()}
function demoMission(){return demoReady()&&!read('demo-finished',false)}
function demoEnding(){
 if(!demoReady())return;
 write('demo-finished',true);persist();
 external(close=>{
  const d=sheet('LUMEAR · Fim do Capítulo I',()=>{musicScene(s.id);close()},'lumear-game-menu demo-ending');
  musicScene('ending');
  d.body.append(node('p','✦','demo-ending-star'),node('small','DEMO · CAPÍTULO I'),node('h3','Toda luz começa com uma descoberta.'),node('p','Você concluiu as sete aulas da Floresta dos Primeiros Passos. O que aprendeu agora faz parte da sua própria jornada.'));
  if(s.edy.stones.includes(FIRST_STONE)){
   d.body.append(node('strong','Edy'),node('p','Obrigado por caminhar comigo. Ainda tenho tanto a aprender… mas hoje não parece tão impossível.'));
  }else{
   d.body.append(node('p','Há segredos que esperam por quem decide olhar um pouco mais de perto.'));
  }
  d.body.append(node('p','O mundo de Lumear continua além destas trilhas. Obrigado por experimentar meu primeiro projeto de jogo.','demo-ending-note'),node('small','7 / 7 aulas concluídas · progresso salvo neste navegador'),action('Continuar explorando',d.close),action('Voltar ao menu principal',()=>{d.root.addEventListener('close',titleScreen,{once:true});d.close()}));
  if(stoneAvailable())d.body.append(action('Procurar a primeira pedra',()=>{d.root.addEventListener('close',stoneDirections,{once:true});d.close()}));
 });
}
function demoInvitation(){
 if(!demoReady())return;
 if(!stoneAvailable()){demoEnding();return}
 external(close=>{
  const d=sheet('Uma última descoberta',close);
  d.body.append(node('h3','7 de 7 aulas concluídas'),node('p','O Guardião reconhece as descobertas que você reuniu. As estradas além da vila ainda não fazem parte desta demo.'),node('strong','Edy'),node('p','Acho que existe algo no bosque… você quer procurar comigo?'));
  d.body.append(action('Localizar a primeira pedra',()=>{d.root.addEventListener('close',stoneDirections,{once:true});d.close()}),action('Ver encerramento da demo',()=>{d.root.addEventListener('close',demoEnding,{once:true});d.close()}),action('Continuar explorando',d.close));
 });
}
function offerDemoInvitation(){
 if(!demoMission()||s.announcedMissions.includes('demo/chapter-one'))return false;
 s.announcedMissions.push('demo/chapter-one');persist();demoInvitation();return true;
}
function journeyStatus(){return stoneAvailable()?'A primeira pedra está escondida no Bosque das Pequenas Conquistas.':demoReady()?'Capítulo I concluído · 7 de 7 aulas.':statusText()}
function stoneDirections(){
 external(close=>{const d=sheet('Clareira das Lembranças',close);d.body.append(node('p','Todas as aulas com PDF da floresta foram concluídas. Siga pela trilha da floresta até o Bosque das Pequenas Conquistas. Quando chegar lá, procure a passagem discreta à direita do caminho principal. Ela leva a uma clareira escondida com o cristal dourado.'),action('Continuar exploração',d.close));});
}
function claimFirstStone(){
 if(!passageOpen()||s.id!=='grove'||Math.hypot(s.x-firstStoneSpot.x,s.y-firstStoneSpot.y)>60)return;
 const life=s.edy.life;
 if(!life.discovered){discoverGlade();return}
 if(!s.edy.stones.includes(FIRST_STONE)){
  if(!recordStone(s.edy,FIRST_STONE))return;
  edy.clearSpeech();if(opt.sound)woodSound('crystal',life.sceneVolume);life.lastComment=life.seconds;
 }
 if(life.sensitive&&!s.edy.viewed.includes(FIRST_STONE)&&life.memoryState!=='skipped'){
  persist();external(close=>edyTalk(()=>{close();if(demoReady())demoEnding()},true));return
 }
 if(!life.sensitive&&life.memoryState==='unseen')life.memoryState='skipped';
 persist();if(demoReady()){demoEnding();return}external(close=>{const d=sheet('Clareira das Lembranças',close);d.body.append(node('p','A primeira pedra está guardada no caderno de Edy.'),action('Voltar',d.close))});
}
function resume() {
  if(s.id==='grove'&&world&&world.memoryOpen!==passageOpen()){
    if(s.edy.waiting.region==='grove'&&inMemoryWood(s.edy.waiting.x,s.edy.waiting.y))s.edy.waiting={region:'grove',x:1106,y:564};
    enter(s.id,s.x,s.y);edy.reset()
  }
  if(marked&&markedStation!==journalEntry()?.station)marked=null;
  if(phase==="ending" || phase==="loading")return;
  el("mission-hud").hidden=!active()&&!stoneAvailable()&&!demoMission();el("mission-summary").textContent=journeyStatus();el("study-short").hidden=!active();
  phase = "world";
  checkMissionNotice=true;
  overlay.hidden = true;
  el("touch").hidden = false;
  keys.clear();
}
function pause() {cancelRoute();
  persist();
  panel(review?"Memória":"Início", journeyStatus(), [...(demoReady()?[["Encerramento da demo",()=>{resume();demoEnding()}]]:[]),...(stoneAvailable()?[["Localizar a primeira pedra",()=>{resume();stoneDirections()}]]:[]),...(active()?[["Diário da missão",()=>{resume();journal()}]]:[]),["Mapa do Lumear",()=>openAtlas()], ["Primeiros movimentos",()=>external(prologue)], ...(active()?[["Missão e personagens",()=>external(hub)]]:[]),
    ...(review?[["Voltar à jornada principal",()=>leaveReviewConfirm()]]:[]),
    ...(!review&&s.edy.mode==="disabled"?[["Reativar a hist\u00f3ria de Edy",()=>{resume();external(edyTalk)}]]:[]),
    ...(!review&&edy.visible&&edy.region===s.id&&Math.hypot(edy.actor.x-s.x,edy.actor.y-s.y)<55?[["Conversar com Edy",()=>{resume();external(edyTalk)}]]:[]),
    ["Retomar jornada", resume],
    [
      "Ver orientação",
      () => panel("Orientação", journeyStatus(), [["Voltar", pause]]),
    ],

    ["Configurações", () => settings("world")],
    ["Voltar ao título", review?()=>leaveReviewConfirm(true):titleScreen],
  ]);
}
function persist() {
  if(phase==="ending"||review)return;
  if (world && title.hidden) write("journey", s);
}
function external(open){cancelRoute();touchVector.active=false;touchVector.x=touchVector.y=0;phase="lesson";keys.clear();el("touch").hidden=true;open(()=>{if(phase==="lesson")resume()})}
function demoGuard(){
 const pending=candidate();
 if(pending){talk('Guardião',['O horizonte guarda novas aventuras, mas esta demo termina na floresta.','Sua próxima descoberta: '+pending.title+'.']);return}
 if(demoReady()){demoInvitation();return}
 talk('Guardião',['Por enquanto, explore as trilhas da floresta.']);
}
function openAtlas(focus?:string){external(close=>atlas(s.id,(id,x,y)=>{
 if(review)return;
 if(id==='inventions'){resume();return}
 if(id==="clearing" && (s.id==="village"||byId[s.id])){void forestGate();return}
 if(id==="village" || (!byId[s.id]&&s.id!=="village")){enter(id,x,y);face="down";lock=opt.reduce?0:.32;resume()}
},close,focus))}
function openAlbum(){external(close=>album(close,launchReview))}
function launchReview(id:string){
 const checkpoint=structuredClone(s);
 // Save the normal journey before changing context. A reload returns to this point.
 writeReturn(checkpoint);
 beginReview(id);
 returnFromReview=checkpoint;
 s={...fresh(),forestSeed:review.seed,id:'clearing'};
 enter('clearing',640,894);face='up';lock=opt.reduce?0:.32;resume();
}
function leaveReview(toTitle=false){
 if(!review||!returnFromReview)return;
 phase='loading';cancelRoute();keys.clear();
 for(const d of document.querySelectorAll<HTMLDialogElement>('dialog[open]'))d.close();
 const checkpoint=returnFromReview;
 endReview();returnFromReview=undefined;s=checkpoint;
 enter(s.id,s.x,s.y);face='down';lock=opt.reduce?0:.32;
 phase='world';resume();if(toTitle)titleScreen();
}
function leaveReviewConfirm(toTitle=false){
 panel('Voltar à jornada?', 'A memória será encerrada. Seu progresso principal está guardado.', [['Continuar memória',resume],['Voltar à jornada',()=>leaveReview(toTitle)]]);
}
window.addEventListener('lumear-review-completion',()=>{
 if(!review)return;
 for(const d of document.querySelectorAll<HTMLDialogElement>('dialog[open]'))d.close();
 panel('✦ Memória revivida','Você redescobriu esta aula. Sua jornada principal e seus XP continuam intactos.',[['Voltar à jornada principal',()=>leaveReview()]]);
});
async function start(journey) {
  let recovered=false;
  try{await openStore();await change(()=>{});
    if(state.pending){Object.assign(journey,{id:"village",x:960,y:32});writeReturn(journey);await finishReturn(state.pending);recovered=true}
    else if(!state.visit && journey.id!=="village" && !byId[journey.id])await beginVisit()}catch(e){const d=sheet("Armazenamento indisponível");d.body.append(node("p","A jornada precisa de armazenamento local para registrar as respostas."),action("Tentar novamente",()=>{d.close();return start(journey)}));return}

  for(const id of Object.keys(cache))delete cache[id];
  edy.reset();
  signals.clear();
  s = journey;
  hideBookHint();
  missionNotice.replaceChildren();
  noticeSeconds=0;
  title.hidden = true;
  el("menu").hidden = false;
  resume();
  enter(s.id, s.x, s.y);
  if(s.id==='grove'&&passageOpen()&&s.edy.life.memoryState==='playing'&&s.edy.life.sensitive){
    external(close=>edyTalk(()=>{close();if(demoReady())demoEnding()},true));return
  }
  if(recovered)face="down";
  persist();
  if(s.id==="village"&&offerDemoInvitation())return;
  if(!recovered && !read("expansion-intro-shown",false)){write("expansion-intro-shown",true);if(!state.visit && journey.id==="village")external(prologue)}
}
async function forestGate(){
  phase="loading";cancelRoute();keys.clear();walking=false;
  try{if(!review)await beginVisit();enter("clearing",640,1001);face="up";phase="world";resume();lock=.32}
  catch(error){
    s.y=24;persist();
    const d=sheet("Não foi possível carregar a próxima visita",()=>{phase="world";resume()});
    d.body.append(node("p",error.message),action("Tentar novamente",()=>{d.root.addEventListener("close",()=>void forestGate(),{once:true});d.close()}));
  }
}
function writeReturn(journey){
  // A failed map write must leave the durable IndexedDB recovery marker in place.
  localStorage.setItem("lumear.journey",JSON.stringify(journey));
}
let sceneTime=0,returning=false;
const curtain=node("button","","completion");
curtain.hidden=true;stage.append(curtain);
function startEnding(){
  if(phase==="ending" || !state.pending)return;
  const v=state.versions.find(v=>v.id===state.pending),award=state.progress[state.pending]?.award;
  if(!review&&s.edy.mode==='follow'&&v&&award&&!award.studioTest&&!s.edy.life.lessons.includes(v.lesson)){
   remember(s.edy.life.lessons,v.lesson);s.edy.life.celebrate=true;
   const topic=topicFor(v.title,v.objective);if(topic)remember(s.edy.life.topics,topic);persist()
  }
  phase="ending";cancelRoute();keys.clear();walking=false;near=null;sceneTime=0;
  document.querySelectorAll<HTMLDialogElement>("dialog[open]").forEach(d=>d.close());
  overlay.hidden=true;setMissionExpanded(false);el("mission-hud").hidden=true;el("touch").hidden=true;
  curtain.hidden=false;curtain.textContent="✦  Mais uma descoberta.";curtain.setAttribute("aria-label","Pular cena de conclusão");curtain.focus();
  if(opt.sound)tone(480);
}
async function endScene(){
  if(returning || phase!=="ending")return;
  returning=true;
  try{
    enter("village",960,32);face="down";walking=false;writeReturn(s);
    await finishReturn(state.pending);
    curtain.hidden=true;phase="world";resume();lock=opt.reduce?0:.32;
    el("region").textContent=demoMission()?demoMissionTitle:stoneAvailable()?"✦ Primeira pedra disponível — clareira escondida no bosque.":candidate()?"Quando quiser, siga pela trilha ao norte.":"Vila do Primeiro Brilho";
    offerDemoInvitation();
  }catch(error){
    const d=sheet("Não foi possível guardar o retorno");d.body.append(node("p",error.message),action("Tentar novamente",()=>{d.close();void endScene()}));
  }finally{returning=false}
}
function endingFrame(dt){
  if(returning || document.querySelector("dialog[open]"))return;
  const before=sceneTime;sceneTime+=dt;
  curtain.style.opacity=String(Math.min(1,sceneTime/.65));
  if(!opt.reduce && sceneTime>=2){
    if(before<2){enter("clearing",640,916);el("region").style.opacity="0";face="down";curtain.textContent=""}
    curtain.style.opacity=String(Math.max(0,1-(sceneTime-2)/.65,(sceneTime-4.2)/.65));
    if(sceneTime>2.6 && sceneTime<4.3){const y=s.y+dt*43;if(!blocked(s.x,y)){s.y=y;walking=true;step+=dt}}
  }
  if(sceneTime>(opt.reduce?2.5:5))void endScene();
}
curtain.onclick=()=>void endScene();
window.addEventListener("lumear-completion",startEnding);
const encounters=new Encounters();
let marked,markedStation,markedWorld,markedHop;
function eventContext(){return {world,ox:cx,oy:cy,player:s,sound:tone}}
function exploring(){return phase==='world'&&lock<=0&&!document.hidden&&!document.querySelector('dialog[open]')&&maps[s.id]}
function journal(){
 if(phase!=='world'||!active()||document.querySelector('dialog[open]'))return;
 external(close=>{
   const existing=new Set(document.querySelectorAll('dialog'));
   try{
     openJournal(s,world,id=>{
       if(id===s.id)return world;
       // Use only already-loaded maps; opening the book must not render a new region.
       if(maps[id]){
         const key=id+":"+routineEpoch(id)+":"+(id==="village"?0:s.forestSeed)+':'+(id==='grove'&&passageOpen());
         return cache[key];
       }
     },spot=>{markedWorld=null;marked=spot;markedStation=journalEntry()?.station},close);
   }catch(error){
     console.error('Lumear: falha ao abrir o diário da missão',error);
     for(const dialog of document.querySelectorAll<HTMLDialogElement>('dialog')){
       if(!existing.has(dialog)){if(dialog.open)dialog.close();else dialog.remove()}
     }
     close();
     // Report the error without blocking movement or losing saved progress.
     const notice=el("mission-notice");
     notice.replaceChildren(node("span","Não foi possível abrir o diário. Tente novamente."));
     notice.hidden=false;noticeSeconds=5;
   }
 });
}
if(import.meta.env.DEV)(window as any).lumearAmbient={
 ids:ambientCatalog.map(e=>e.id),settings:encounterSettings,
 trigger:(id:string)=>!!exploring()&&encounters.start(eventContext(),id),
 inspect:()=>({region:s.id,player:[s.x,s.y],age:encounters.age,active:encounters.current?.spec.id,actors:encounters.current?.actors.length??0,time:encounters.current?.t,wait:encounters.wait,recent:[...encounters.recent]}),
 clear:()=>encounters.leave()
};
function enter(id, x, y) {cancelRoute();encounters.leave();near=null;
  near = null;
  const room=byId[id], villageSide=!!room || id==="village";
  if(review&&!villageSide)s.forestSeed=review.seed;
  else if(!villageSide && (!s.forestSeed || s.id==="village")){
    const seed=crypto.getRandomValues(new Uint32Array(1))[0]||1;
    s.forestSeed=seed===s.forestSeed?(seed%4294967294)+1:seed;
    for(const key of Object.keys(cache))if(!key.startsWith("village:"))delete cache[key];
  }
  const epoch=state.villageLines?.epoch??0;
  setRoutines(epoch,review?review.epoch:state.visit==="free"?(state.forestLines?.epoch??0)+epoch:Math.max(0,epoch-(state.pending?1:0)));
  setVisit(villageSide?0:s.forestSeed);
  if(room){
    world=interior(room,epoch,epoch);
  }else{
    const open=id==='grove'&&passageOpen();
    const key=id+":"+routineEpoch(id)+":"+(id==="village"?0:s.forestSeed)+':'+open;
    if(!cache[key]){
      for(const old of Object.keys(cache))if(old.startsWith(id+":"))delete cache[old];
      const map=forest(id,s.forestSeed,open);
      if(id==="village")map.entities=map.entities.filter(e=>!indoors(e.kind,epoch));
      cache[key]=map;
    }
    world=cache[key];
  }
  el("mission-summary").textContent=journeyStatus();
  let { w, h, m } = world;
  s.id = id;
  if(id==="village")checkMissionNotice=true;
  musicScene(id);
  if(id==='grove'&&!world.memoryOpen&&s.edy.waiting.region===id&&inMemoryWood(s.edy.waiting.x,s.edy.waiting.y))s.edy.waiting={region:id,x:1106,y:564};
  if(id==='grove'&&!world.memoryOpen&&inMemoryWood(x,y)){x=1105.92;y=564.48}
  s.x = x;
  s.y = y;
  if (
    !Number.isFinite(x) ||
    !Number.isFinite(y) ||
    x < 4 ||
    y < 4 ||
    x > w - 4 ||
    y > h - 4 ||
    blocked(x, y)
  ) {
    s.x = room ? world.spawn[0] : id === "village" ? 838 : id === "lake" ? w * 0.94 : w * 0.5;
    s.y = room ? world.spawn[1] : id === "village" ? 1290 : id === "lake" ? h * 0.5 : id === "clearing" ? h * 0.87 : h - 24;
  }
  cx = s.x - 320;
  cy = s.y - 180;
  el("region").textContent = m.name;
  el("region").style.opacity = "1";
  clearTimeout(timer);
  timer = setTimeout(() => (el("region").style.opacity = "0"), 2200);
  persist();
  if(room)window.dispatchEvent(new CustomEvent("lumear-interior-enter",{detail:{id,feature:room.feature}}));
}
function talk(n, pages, finish = resume) {cancelRoute();
  phase = "dialog";
  keys.clear();
  el("touch").hidden = true;
  let i = 0,
    typing = 0,
    message = "",
    line;
  advance = () => {
    if (typing) {
      clearInterval(typing);
      typing = 0;
      line.textContent = message;
      return;
    }
    if (i === pages.length) {
      overlay.hidden = true;
      finish();
      return;
    }
    overlay.hidden = false;
    overlay.innerHTML =
      '<div class="panel dialog" role="button" tabindex="0"><img><div><strong></strong><p></p></div><small>▼</small></div>';
    let box = overlay.firstElementChild as HTMLElement;
    box.querySelector<HTMLImageElement>("img").src = artUrl(
      "portrait-" + n + ((s.done ? 2 : s.seen[n] ? 3 : i) % 4),
    );
    box.querySelector("strong").textContent = n;
    line = box.querySelector("p");
    message = pages[i++];
    line.textContent = opt.progressive ? "" : message;
    if (opt.progressive) {
      let letters = 0;
      typing = window.setInterval(() => {
        line.textContent = message.slice(0, ++letters);
        if (letters >= message.length || phase !== "dialog") {
          clearInterval(typing);
          typing = 0;
        }
      }, 22);
    }
    // A conversation can only advance after a NEW press that started on this bubble.
    let pressed=false;
    box.onpointerdown=()=>{pressed=true};
    box.onpointercancel=()=>{pressed=false};
    box.onclick=(e)=>{if(!pressed && e.detail!==0)return;pressed=false;advance()};
    box.focus();
  };
  advance();
}
async function crossDoor(room,leaving=false){
  phase="loading";keys.clear();cancelRoute();walking=false;near=null;
  const shade=el("door-fade");
  const ms=opt.reduce?0:150;
  const fade=(from,to)=>shade.animate([{opacity:from},{opacity:to}],{duration:ms,fill:"forwards"});
  const out=fade(0,1);await out.finished;
  const [x,y]=leaving?doorstep(room):roomSpawn(room);
  enter(leaving?"village":room.id,x,y);face=leaving?"down":"up";step=0;
  const reveal=fade(1,0);await reveal.finished;out.cancel();reveal.cancel();
  phase="world";resume();
}
function actionable(e){if(e.kind==='first-stone')return !review;if(e.kind.startsWith("practice-")&&!stationAvailable(e.kind))return false;return e.kind==="furniture"?!!e.line:!e.kind.startsWith("tree") && !["mother","twin","fence","meeting-table"].includes(e.kind)}
function interact() {
  if (phase !== "world" || !near) return;
  cancelRoute();
  let n = near.kind;
  if(n==='first-stone'){claimFirstStone();return}
  if(n==="Edy"){external(edyTalk);return}
  if(n==='ambient-action'){const found=encounters.optional(s)&&encounters.examine();near=null;if(found)external(close=>{const d=sheet(found[0],close);d.body.append(node('p',found[1]))});return}
  if(currentBlueprint()?.missions.some(m=>m.character===n)||currentBlueprint()?.lesson.activities.some(a=>a.station==='npc:'+n)){external(close=>{missionDialog(n,close)});return}
  if(n==="magic"&&currentBlueprint()){external(close=>{const d=sheet("Materiais da aula",close);materialButtons(d.body)});return}
  if(n==="Guardião"){demoGuard();return}
  if(n==="atlas" || gates[n]){openAtlas(gates[n]);return}
  if(n.startsWith("practice-")){external(close=>practice(n.slice(9) as "basics"|"order"|"repair",close));return}
  if(near.line==="library"){external(library);return}
  if(near.line==="workshop"){external(close=>openWorkshopDesktop(close,stationAvailable("practice-repair")?done=>practice("repair",done):undefined));return}
  if(near.line==="observatory"){external(observatory);return}
  if(byDoor[n]){void crossDoor(byDoor[n]);return}
  if(n==="room-exit"){void crossDoor(byId[s.id],true);return}
  if(near.line==="album"){if(review)leaveReviewConfirm();else openAlbum();return}
  if(near.line){talk(n==="furniture"?"Explorador":n,[near.line]);return}
  const villageLine=s.id==="village" && selectedText("village",n,state.villageLines);
  if(villageLine){talk(n,[routineLine(n,s.id),villageLine].filter(Boolean));return}
  if(s.id!=="village" && !review && state.visit==="free"){
    const line=selectedText("forest",n,state.forestLines);
    if(line){talk(n,n==="Lum"?["Ainda não chegou uma aula nova. "+line]:[routineLine(n,s.id),line].filter(Boolean));return}
  }
  if(n==="magic"){external(study);return}
  if((n==="Lum"&&!active()?.blueprint)||active()?.npcs.some(p=>p.name===n)){external(close=>meet(n,close));return}
  if(names.includes(n)){talk(n,[routineLine(n,s.id)||"Que bom encontrar você por aqui."]);return}
  if(n==="station" && !review && state.visit==="free"){talk("Lia",["Os cadernos estão guardados. Hoje vim ouvir a ponte."]);return}
  if (n === "station") {talk("Lum",["A estação guarda cadernos de antigas descobertas."]);return;}
  talk("Lum", [
    {
      sundial: "Além das Estrelas. A pequena estrela de latão aponta para o céu de inverno.",
      bookcart: "Um livro espera aberto na página em que a leitora encontrou uma flor.",
      workbench: "Teo deixou uma chaleira e uma chave de boca lado a lado.",
      mailbox: "Há um bilhete na caixa: “A praça fica ao norte. Boa caminhada!”",
      fonte: "Uma moeda dourada descansa sob a água da Praça da Luz.",
      notebook:
        "Nilo desenhou duas trilhas na mesma página. Elas se encontram mais adiante.",
      lookout:
        "O vento risca a água. Podemos ficar até o último círculo sumir.",
      star: s.done
        ? "A estrela acordou. Olha como a pedra guarda a luz!"
        : "A estrela dorme na pedra.",
      bench: "Vamos ficar aqui um instante? Até as folhas parecem escutar.",
      stone: "Alguém gravou na pedra: “Toda pergunta abre uma trilha.”",
      sign:
        s.id === "village" ? (near.y < 300 ? "Norte · Floresta dos Primeiros Passos" : "Casa do Explorador · A praça fica ao norte.") : s.id === "discovery"
          ? "A oeste, Lago dos Sussurros. Ao norte, Ponte dos Fundamentos."
          : "Ao norte, Caminho das Descobertas.",
      lamp: s.id==="village" || s.done ? "A lanterna está acesa." : "A lanterna está dormindo.",
    }[n] || "Aqui o vento fica quietinho.",
  ]);
}
function activity(i = 0, hint = "") {cancelRoute();
  if (s.done) {
    talk("Lum", [
      "Agora sabemos onde procurar. Uma pequena descoberta mudou este lugar.",
    ]);
    return;
  }
  const files = ["foto.png", "atividade.pdf", "projeto.py"],
    dest = ["Imagens", "Documentos", "Projetos"];
  if (i === 4) {
    s.done = true;
    persist();
    activity();
    return;
  }
  const ans =
    i === 3
      ? [
          "Pela matéria, com um nome que descreva o trabalho",
          "Tudo junto em uma pasta sem nome",
        ]
      : dest;
  panel(
    "A ponte desorganizada",
    hint ||
      (i === 3
        ? "No próximo semestre, como você encontraria um relatório de ciências?"
        : "Onde você guardaria " + files[i] + "?"),
    [
      ...ans.map((a, j) => [
        a,
        () =>
          j === (i === 3 ? 0 : i)
            ? panel(
                "A ponte desorganizada",
                i === 3
                  ? "A matéria indica a pasta e o nome identifica o relatório."
                  : files[i] +
                      " fica em " +
                      dest[j] +
                      ". Assim Lia sabe onde procurar.",
                [["Continuar", () => activity(i + 1)]],
              )
            : activity(
                i,
                [
                  "PNG guarda uma imagem. Onde Lia procuraria uma foto?",
                  "PDF é um documento de leitura. Qual pasta reúne esses textos?",
                  "PY guarda código Python. Onde ficaria um projeto de programação?",
                  "Pense em como distinguir esse relatório dos outros.",
                ][i],
              ),
      ]),
      ["Voltar à exploração", resume],
    ],
  );
}
function blocked(x, y) {
  return obstructed(world, x, y);
}
const input = (k) => keys.has(k);
function update(dt) {
  const { m, w, h } = world;
  let dx =
      Number(input("d") || input("arrowright")) -
      Number(input("a") || input("arrowleft")),
    dy =
      Number(input("s") || input("arrowdown")) -
      Number(input("w") || input("arrowup"));
  if (touchVector.active) {
    dx += touchVector.x;
    dy += touchVector.y;
  }
  dx = Phaser.Math.Clamp(dx, -1, 1);
  dy = Phaser.Math.Clamp(dy, -1, 1);
  if(dx || dy) cancelRoute();
  else if(path.length){
    const [x,y]=path[0], d=Math.hypot(x-s.x,y-s.y);
    if(d<0.01)path.shift();
    else { dx=(x-s.x)/d;dy=(y-s.y)/d;dt=Math.min(dt,d/98); }
  }
  let speed = (98 * dt) / (Math.hypot(dx, dy) || 1);
  walking = false;
  if(!dx && !dy && !path.length)step=0;
  if (dx || dy) {
    const oldX = s.x,
      oldY = s.y;
    face = Math.abs(dx)>Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up";

    const slices=Math.max(1,Math.ceil(Math.hypot(dx*speed,dy*speed)/2));
    for(let i=0;i<slices;i++){
      if (!blocked(s.x + dx * speed/slices, s.y)) s.x += dx * speed/slices;
      if (!blocked(s.x, s.y + dy * speed/slices)) s.y += dy * speed/slices;
    }
    walking = oldX !== s.x || oldY !== s.y;
    if (walking) step += dt;
    else if(path.length && retries++<2){
      const [x,y]=path[path.length-1];
      path=planWalk(interaction?.x??x,interaction?.y??y);
    } else cancelRoute();
  }
  let dest =
    (s.y < 4 && m.north) ||
    (s.y > h - 4 && m.south) ||
    (s.x < 4 && m.west) ||
    (s.x > w - 4 && m.east);
  if (
    dest &&
    world.touchesTrail(
      Phaser.Math.Clamp(s.x, 0, w - 1),
      Phaser.Math.Clamp(s.y, 0, h - 1),
    )
  ) {
    if(s.id==="village" && dest==="clearing"){void forestGate();return}
    const [width,height]=maps[dest].size;
    enter(
      dest,
      s.x < 4 ? width - 23 : s.x > w - 4 ? 23 : width / 2,
      s.y < 4 ? height - 23 : s.y > h - 4 ? 23 : height / 2,
    );
    lock = 0.32;
    return;
  }
  s.x = Phaser.Math.Clamp(s.x, 3, w - 3);
  s.y = Phaser.Math.Clamp(s.y, 3, h - 3);
  tickEdy(dt);
  if(phase!=="world")return;
  if(!review&&s.edy.mode==='new'&&!s.edy.introduced&&edy.visible&&Math.hypot(edy.actor.x-s.x,edy.actor.y-s.y)<48){
    s.edy.introduced=true;persist();external(edyTalk);return;
  }
  const targetDistance = (e) => {
    const dx = e.x - s.x,
      dy = e.y - s.y;
    const facing =
      face === "up" ? -dy : face === "down" ? dy : face === "left" ? -dx : dx;
    return Math.hypot(dx, dy) - facing * 0.15;
  };
  if(interaction && Math.hypot(interaction.x-s.x,interaction.y-s.y)<40){near=interaction;cancelRoute();interact();return}
  if(!path.length && interaction){
    if(retries++<2 && world.entities.includes(interaction))path=planWalk(interaction.x,interaction.y);
    if(!path.length)interaction=null;
  }
  near = world.entities
    .filter(
      (e) =>
        actionable(e) &&
        Math.hypot(e.x - s.x, e.y - s.y) < 43,
    )
    .sort((a, b) => targetDistance(a) - targetDistance(b))[0] ?? encounters.optional(s) ?? (edy.visible&&Math.hypot(edy.actor.x-s.x,edy.actor.y-s.y)<43?edy.actor:null);
}
function draw(c, dt) {
  const { w, h, ground, entities } = world;
  let smooth = opt.reduce ? 1 : Math.min(1, dt * 9);
  const follow = (delta, zone) =>
    Math.sign(delta) * Math.max(0, Math.abs(delta) - zone);
  cx = Phaser.Math.Clamp(cx + follow(s.x - 320 - cx, 8) * smooth, 0, w - 640);
  cy = Phaser.Math.Clamp(cy + follow(s.y - 180 - cy, 6) * smooth, 0, h - 360);
  let ox = Math.round(cx),
    oy = Math.round(cy);
  const drawPlaque = (px, py, text) => {
    if (!text) return;
    c.save();
    c.font = "10px monospace";
    const w = Math.ceil(c.measureText(text).width) + 10;
    c.fillStyle = "#4a372c";
    c.fillRect(Math.round(px - w / 2), Math.round(py - 13), w, 16);
    c.strokeStyle = "#c9b496";
    c.strokeRect(Math.round(px - w / 2) + .5, Math.round(py - 13) + .5, w - 1, 15);
    c.fillStyle = "#f7e9cf";
    c.fillText(text, Math.round(px - w / 2) + 5, Math.round(py - 2));
    c.restore();
  };
  c.imageSmoothingEnabled = false;
  c.drawImage(ground, ox, oy, 640, 360, 0, 0, 640, 360);
  let t = opt.reduce ? 0 : time,
    player = { kind: "player", x: s.x, y: s.y };
  if(path.length){const [x,y]=path[path.length-1];c.strokeStyle="#fff0b8";c.beginPath();c.ellipse(x-ox,y-oy,6,3,0,0,7);c.stroke()}
  if(missed && time<missed[2]){c.fillStyle="#997b88";c.fillRect(missed[0]-ox-3,missed[1]-oy,7,1)}
  ambient(c, world, s.id, ox, oy, t);
  if(world.memoryOpen && firstStoneSpot.x>ox-90 && firstStoneSpot.x<ox+730 && firstStoneSpot.y>oy-70 && firstStoneSpot.y<oy+430){
    const tx=firstStoneSpot.x-ox,ty=firstStoneSpot.y-oy,still=opt.reduce||edyMotion.matches||s.edy.life.reduce;
    const count=opt.lowEffects?2:7;
    for(let i=0;i<count;i++){
      const a=i*2.4+(still?0:t*.22);
      c.fillStyle=i%2?'#f1ddaa':'#fff1c5';c.fillRect(tx+Math.cos(a)*(37+i*6),ty-16+Math.sin(a)*29,2,1);
    }
  }
  if(s.id==="village")meadowBreeze(c,ox,oy,t);
  for (let e of [
    ...(edy.visible&&edy.region===s.id&&!review?[edy.actor]:[]),
    ...entities.filter(
      (e) => e.x > ox - 80 && e.x < ox + 720 && e.y > oy - 10 && e.y < oy + 505,
    ),
    ...(phase==="world"&&encounters.current?encounters.current.actors:[]),player,
  ].sort((a, b) => a.y - b.y)) {
    let x = Math.round(e.x - ox),
      y = Math.round(e.y - oy),
      k = e.kind;
    if(k==='first-stone'){if(!review)paintFirstStone(c,x,y,world.memoryOpen,s.edy.stones.includes(FIRST_STONE),opt.lowEffects||edyMotion.matches||s.edy.life.reduce?0:t);continue}
    if(k==='Edy'){edy.draw(c,x,y,opt.reduce||edyMotion.matches,false);continue}
    if(k==='ambient-actor'){encounters.paint(c,e,x,y,opt.reduce);continue}
    if(phase==='world'&&!opt.reduce&&encounters.current?.spec.sway&&encounters.current.anchor===e)x+=Math.round(Math.sin(encounters.current.t*4)*2);
    if(k==="room-exit")continue;
    if(k==="meeting-table"){paintMeeting(c,{activity:"inventing",x,y,variant:0});continue}
    if(e.sprite){c.drawImage(e.sprite,x-Math.floor(e.sprite.width/2),y-e.sprite.height+4);continue}
    c.fillStyle = "#54435e30";
    c.beginPath();
    c.ellipse(x, y - 2, k.startsWith("tree") ? 24 : 10, 4, 0, 0, 7);
    c.fill();
    if(k.startsWith("practice-")||k==="magic"||k==="atlas"||gates[k])paintLearningStation(c,k,x,y,opt.reduce?0:t,!k.startsWith("practice-")||stationAvailable(k));
    else if(k==="atlas"||gates[k])paintStation(c,k,x,y);
    else if(k.startsWith("casa")) {
      c.drawImage(art[k],x-80,y-141);
      const roomLabel = byDoor[k]?.name;
      if(roomLabel && Math.hypot(s.x - e.x, s.y - e.y) < 230) drawPlaque(x, y - 120, roomLabel);
    }
    else if(k==="fonte")villageWater(c,x,y,t);
    else if(s.id==="village" && k.startsWith("tree"))c.drawImage(art["vila-"+k],x-48,y-108);
    else if(k.startsWith("arbor-")){
      c.drawImage(art[k],x-28,y-71);
      if(k==="arbor-left")garland(c,x+29,y-59,Math.round(world.w*.06)-57,t);
    }
    else if (art[k]) c.drawImage(art[k], x - 48, y - 108);
    else if (k === "player" || names.includes(k)) {
      let p = k === "player",
        f = p
          ? (phase === "world" || phase === "ending") && walking
            ? Math.floor(step * 8) % 4
            : 0
          : Math.floor(t * 2) % 4,
        bob = p ? 0 : Math.round(Math.sin(t * 3) * (k === "Lum" ? 3 : 1));
      if (!p) {
        c.save();
        const left =
          phase === "dialog" && near === e
            ? s.x < e.x
            : e.origin !== undefined && Math.cos(t * 0.44) < 0;
        if (left && !e.activity) {
          c.translate(x * 2, 0);
          c.scale(-1, 1);
        }
        if (phase === "dialog" && near === e) f = 1;
      }
      if(!p && e.activity && e.activity!=="guide")drawResident(c,e,art[k+(costume(k)?"-v"+costume(k)+"-":"")+f],x,y,t);
      else if(p){
        const sprite=art["walk"+face+f];
        c.drawImage(sprite,x-17,y-36,34,37);
        if(!walking && !opt.reduce && Math.sin(t*2)>.8){
          // Lift only the coat hem by a pixel, keeping face and soles still.
          c.drawImage(sprite,10,25,15,5,x-7,y-12,15,5);
        }
      }
      else c.drawImage(
        art[k + (costume(k)?"-v"+costume(k)+"-":"") + f],
        x - 17,
        y - 36 + bob,
        34,
        37,
      );
      if (!p){c.restore();const badge=marker(k);if(badge&&near!==e){c.fillStyle="#34283f";c.fillRect(x-5,y-47,12,11);c.font="10px sans-serif";c.fillStyle="#ffdfaa";c.fillText(badge,x-3,y-38)}}
    } else prop(c, k, x, y, s.done || (s.id==="village" && k==="lamp"));
    if (s.id === "grove" && k.startsWith("tree") && Math.floor(e.x) % 3 === 0) {
      c.fillStyle = "#f8dcac";
      c.fillRect(x - 4, y - 50, 2, 3);
      c.fillRect(x - 5, y - 49, 4, 1);
    }
  }
  for (let i = 0; i < 7; i++) {
    let x = (i * 107 + Math.sin(t * 0.45 + i) * 9 - cx * 0.14 + 640) % 640,
      y = (i * 69 + Math.cos(t * 0.5 + i) * 8 - cy * 0.12 + 360) % 360;
    c.fillStyle = "#fff1ba";
    c.fillRect(x, y, 2, 2);
  }
  if(marked&&phase==='world'){
    if(markedWorld!==world){markedHop=waypoint(s.id,world,marked);markedWorld=world}
    const target=markedHop;
    if(target){const x=Math.max(14,Math.min(626,target.x-ox)),y=Math.max(16,Math.min(343,target.y-oy-16));drawPlaque(x,y,'◆ '+(marked.region===s.id?'Destino':'Saída'))}
  }
  if(edy.visible&&edy.region===s.id&&!review&&phase==='world'&&!encounters.current?.spec.words)edy.drawSpeech(c,edy.actor.x-ox,edy.actor.y-oy,{x:s.x-ox,y:s.y-oy});
  if (near && phase === "world" && (!edy.speaking||near.kind==='first-stone')) {
    let x = near.x - ox,
      y = near.y - oy + (near.kind==="room-exit"?24:near.kind==="first-stone"?21:-47);
    c.fillStyle = "#382d47";
    const label=near.kind==='first-stone'?'E · Pedra':near.kind==='ambient-action'?'E · '+near.label:byDoor[near.kind]?"E · Entrar":near.kind==="room-exit"?"E · Sair":near.line==="album"?"E · Álbum":near.kind==="magic"?"E · Estudar":near.kind==="Guardião"?"E · Conversar":near.kind==="atlas"||gates[near.kind]?"E · Mapa":near.kind.startsWith("practice-")?"E · Praticar":"E";
    c.fillRect(x-7,y-10,label.length*7+7,14);
    c.fillStyle = "#ffebcb";
    c.font = "11px monospace";
    c.fillText(label, x - 3, y);
  }
  if (lock > 0) {
    c.fillStyle = "rgba(41,31,53," + lock / 0.32 + ")";
    c.fillRect(0, 0, 640, 360);
    lock -= dt;
  }
}
el("menu").onclick = () => phase === "world" && pause();
el("fullscreen-short").onclick=()=>{if(phase==="world")void toggleFullscreen()};
document.addEventListener("fullscreenchange",syncFullscreen);
document.addEventListener("webkitfullscreenchange",syncFullscreen);
syncFullscreen();

window.addEventListener("keydown", (e) => {
  if(phase==="ending"){if(["Enter","Escape"," ","e"].includes(e.key)){e.preventDefault();void endScene()}return}
  if(document.querySelector("dialog[open]")||phase==="lesson"||phase==="loading")return;
  let k = e.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k))
    e.preventDefault();
  if (e.repeat && phase !== "world") return;
  if (phase === "world") {
    if (k === "escape") pause();
    else if(k==="j"&&!e.repeat&&!missionHud.hidden&&!e.ctrlKey&&!e.altKey&&!e.metaKey){e.preventDefault();openBookMission()}
    else if((k==="enter"||k===" ")&&e.target instanceof HTMLButtonElement&&missionHud.contains(e.target)){e.preventDefault();if(!e.repeat)e.target.click()}
    else if ((k === "e" || k === "enter") && !e.repeat) {e.preventDefault();interact();}
    else {if(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"].includes(k))cancelRoute();keys.add(k)}
  } else if (phase === "dialog") {
    if (["enter", " ", "e"].includes(k)) {
      e.preventDefault();
      advance();
    }
    if (k === "escape") resume();
  } else {
    if (k === "escape") {
      title.hidden ? resume() : titleScreen();
      return;
    }
    if ((phase === "title" ? ["arrowup","arrowdown","arrowleft","arrowright"] : ["arrowup", "arrowdown"]).includes(k)) {
      let opts = [
        ...(phase === "title"
          ? el("choices")
          : overlay
        ).querySelectorAll<HTMLButtonElement>("button:enabled"),
      ];
      opts[
        (opts.indexOf(document.activeElement as HTMLButtonElement) +
          (k === "arrowup" || k === "arrowleft" ? -1 : 1) +
          opts.length) %
          opts.length
      ]?.focus();
    }
  }
});
window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
window.addEventListener("blur", () => {
  keys.clear();cancelRoute();
  persist();
});
window.addEventListener("pagehide", persist);
window.addEventListener("storage",event=>{
  if(event.key!==resetKey)return;
  // An older tab must not autosave its journey over the new one.
  title.hidden=false;
  stage.inert=true;
  phase="loading";
  if(event.newValue===null)location.reload();
});
document.addEventListener("visibilitychange",()=>{if(document.hidden)cancelRoute()});
setInterval(persist, 1200);
function targetAt(x:number,y:number){
  if(edy.visible&&Math.abs(edy.actor.x-x)<16&&y>=edy.actor.y-36&&y<=edy.actor.y+4)return edy.actor;
  const optional=encounters.optional(s);
  if(optional&&Math.hypot(x-optional.x,y-optional.y)<14)return optional;

  return world.entities.filter(e=>actionable(e) && Math.abs(x-e.x)<(e.half??(e.kind.startsWith("casa")?46:gates[e.kind]?25:18))
    && y>=e.y-(e.sprite?.height??(e.kind.startsWith("casa")?110:e.kind==="first-stone"?100:e.kind==="room-exit"?13:37)) && y<=e.y+5).sort((a,b)=>b.y-a.y)[0];
}
function pointerPosition(event:PointerEvent){
  if(phase!=="world" || !(event.target instanceof HTMLCanvasElement))return;
  const rect=event.target.getBoundingClientRect();
  return [
    Phaser.Math.Clamp(Math.round(cx)+(event.clientX-rect.left)*640/rect.width,1,world.w-1),
    Phaser.Math.Clamp(Math.round(cy)+(event.clientY-rect.top)*360/rect.height,1,world.h-1)
  ];
}
el("game").onpointermove=event=>{
  const point=pointerPosition(event);
  if(point && event.target instanceof HTMLCanvasElement)
    event.target.style.cursor=targetAt(point[0],point[1])?"pointer":"default";
};
el("game").onpointerdown = event => {
  const point=pointerPosition(event);
  if(!point || event.button!==0)return;
  cancelRoute();
  let [x,y]=point;
  interaction=targetAt(x,y);
  if(interaction?.kind==="sign" && s.id==="village" && interaction.y<300){
    interaction=null;x=world.w/2;y=1;
  }
  path=planWalk(interaction?.x??x,interaction?.y??y);
  if(!path.length)missed=[x,y,time+0.5];
};
// Start interactions on release, not pointerdown. The opening tap is consumed
// by this button before any dialog is inserted into the DOM.
const interactButton=document.querySelector<HTMLButtonElement>("#touch [data-key=e]")!;
interactButton.onclick=(e)=>{e.preventDefault();e.stopPropagation();if(phase==="world")interact()};
setupJoystick();
const missionHud=el("mission-hud");
const missionNotice=el("mission-notice");
let checkMissionNotice=false,noticeSeconds=0;
function updateMissionNotice(dt:number){
  const visible=phase==="world"&&title.hidden&&!review&&!document.hidden;
  if(missionNotice.hidden===visible)missionNotice.hidden=!visible;
  if(!visible){if(bookHintSeconds>0)hideBookHint();return}
  if(!missionHud.hidden&&!s.missionBookIntroduced){
    const pad=(globalThis as any).lumearController.missionButtonLabel();
    bookHint.textContent=pad?pad+" abre a missão":isTouchDevice?"Toque no livro e escolha a missão":"Clique no livro ou pressione J";
    missionHud.classList.add("introduce-book");
    missionIcon.setAttribute("aria-describedby",bookHint.id);
    s.missionBookIntroduced=true;
    bookHintSeconds=7;
    persist();
  }else if(bookHintSeconds>0){
    bookHintSeconds-=dt;
    if(bookHintSeconds<=0)hideBookHint();
  }
  if(checkMissionNotice){
    checkMissionNotice=false;
    if(s.id==="village"&&offerDemoInvitation())return;
    const stone=stoneAvailable()&&(!s.announcedMissions.includes(FIRST_STONE)||noticeSeconds>0&&missionNotice.dataset.mission===FIRST_STONE);
    const lesson=active()??(s.id==="village"?candidate():undefined);
    const key=stone?FIRST_STONE:lesson?"lesson/"+lesson.lesson:"";
    if(missionNotice.dataset.mission!==key){
      missionNotice.replaceChildren();
      noticeSeconds=0;
    }
    if(key&&!s.announcedMissions.includes(key)){
      const name=stone?"A primeira pedra":lesson.title;
      const hint=stone?"Com Edy, procure a clareira no Bosque das Pequenas Conquistas.":active()?statusText():"Saia da vila pela trilha ao norte para começar.";
      missionNotice.replaceChildren(node("span",stone?"Missão opcional de Edy":"Nova missão disponível"),node("strong",name),node("span",hint));
      missionNotice.dataset.mission=key;
      s.announcedMissions.push(key);
      persist();
      noticeSeconds=9;
    }
  }
  if(noticeSeconds>0){
    noticeSeconds-=dt;
    if(noticeSeconds<=0){
      missionNotice.replaceChildren();
      checkMissionNotice=true;
    }
  }
}
const missionIcon=el("objective");
const missionDetails=el("mission-details");
const bookHint=node("span","","book-hint");
bookHint.id="mission-book-hint";
bookHint.setAttribute("role","status");
missionIcon.after(bookHint);
let bookHintSeconds=0;
function hideBookHint(){
  bookHintSeconds=0;
  missionHud.classList.remove("introduce-book");
  missionIcon.removeAttribute("aria-describedby");
  bookHint.textContent="";
}
let missionHideTimer=0;
function setMissionExpanded(expanded:boolean){
  window.clearTimeout(missionHideTimer);
  if(expanded){
    const station=journalEntry()?.station;
    const region=station?missionRegion(station,s.id,world):"";
    const line=el("mission-region");
    line.textContent=demoMission()?"Capítulo I · 7 de 7 aulas":stoneAvailable()?"Região: Bosque das Pequenas Conquistas · clareira escondida":region?"Região: "+region:"";
    line.hidden=!region&&!stoneAvailable()&&!demoMission();
  }
  missionDetails.hidden=!expanded;
  missionIcon.setAttribute("aria-expanded",String(expanded));
}
function scheduleMissionHide(){
  window.clearTimeout(missionHideTimer);
  missionHideTimer=window.setTimeout(()=>setMissionExpanded(false),3000);
}
missionIcon.onclick=()=>{
 if(phase!=="world"||document.querySelector("dialog[open]"))return;
 hideBookHint();
 setMissionExpanded(Boolean(missionDetails.hidden));
};
missionHud.onpointerenter=()=>window.clearTimeout(missionHideTimer);
missionHud.onpointerleave=()=>{
  if(!missionHud.querySelector(":focus-visible"))scheduleMissionHide();
};
missionHud.addEventListener("focusin",()=>window.clearTimeout(missionHideTimer));
missionHud.addEventListener("focusout",event=>{
  if(!missionHud.contains(event.relatedTarget as Node)&&!missionHud.matches(":hover"))scheduleMissionHide();
});
function openBookMission(){
 if(phase!=="world"||missionHud.hidden||document.querySelector("dialog[open]"))return;
 hideBookHint();setMissionExpanded(false);missionIcon.focus();
 if(stoneAvailable())stoneDirections();else if(demoMission())demoInvitation();else journal();
}
el("mission-journal").onclick=openBookMission;
el("study-short").onclick=()=>{if(phase==="world")external(study)};
(el("title-logo") as HTMLImageElement).src=artUrl("title-logo");
(el("title-explorer") as HTMLImageElement).src=artUrl("title-explorer");
const loading=node("p","Preparando o Lumear…","startup-message");title.append(loading);
try{await Promise.all([loadArt(),openStore().then(()=>installDistribution())]);loading.remove()}catch(error){loading.textContent="Não foi possível iniciar. "+String(error);const retry=action("Tentar novamente",()=>location.reload());loading.append(retry);throw error}
class WorldScene extends Phaser.Scene {
  surface;
  create() {
    this.surface = this.textures.createCanvas("view", 640, 360);
    this.add.image(0, 0, "view").setOrigin(0);
    titleScreen();
    showExperimentalWelcome();
  }
  update(_, ms) {
    updateMissionNotice(Math.min(ms/1000,.05));
    if (title.hidden && world) {
      let dt = Math.min(ms / 1000, 0.05);
      if(phase==="ending")endingFrame(dt);
      if (phase === "world") {
        time += dt;
        if (!opt.reduce)
          for (const e of world.entities) {
            if (e.activity==="walking" || (!e.activity && ["Tuli", "Mimo", "Brisa"].includes(e.kind))) {
              e.origin ??= e.x;
              if(e.activity==="walking")e.facing=Math.cos(time*.44)>0?1:-1;
              e.x =
                e.origin +
                Math.max(-0.75, Math.min(0.75, Math.sin(time * 0.44))) * 10;
            }
          }
        if(exploring()&&!edy.storyQuiet)encounters.tick(dt,eventContext());
        update(dt);
      }
      draw(this.surface.context, dt);
      this.surface.refresh();
    }
  }
}
new Phaser.Game({
  type: Phaser.CANVAS,
  width: 640,
  height: 360,
  parent: "game",
  pixelArt: true,
  banner: false,
  scene: WorldScene,
});

