import desktopSource from './desktop.html?raw';
import threeRuntime from '../../node_modules/three/build/three.min.js?raw';
import threeLicense from '../../node_modules/three/LICENSE?raw';
import crossingScene from './travessia/scene.js?raw';
import crossing from './travessia/game.js?raw';
import crossingStyle from './travessia/game.css?raw';
import terrasWorld from './terras/world.js?raw';
import terrasArt from './terras/art.js?raw';
import terrasPlay from './terras/play.js?raw';
import terrasAudio from './terras/audio.js?raw';
import terrasGame from './terras/game.js?raw';
import terrasStyle from './terras/game.css?raw';
// Create the atlas, renderer and game state only when its OS window is opened.
const terrasSource = [
  'function createTerrasGame() {',
  terrasWorld, terrasArt, terrasPlay, terrasAudio, terrasGame,
  'return Terras; }',
].join('\n');
const inlineScript = (source: string) => '<script>' + source.replace(/<\/script/gi, '<\\/script') + '</script>';
const desktopDocument = desktopSource
  .replace('<!-- TERRAS -->', () => '<style>' + terrasStyle + '</style>' + inlineScript(terrasSource))
  .replace('<!-- LAST_ARCHIVE -->', () => '<style>' + crossingStyle + '</style>' + inlineScript(['/*'+threeLicense+'*/',threeRuntime,crossingScene,crossing].join('\n')));

/** Isolated training desktop: never accesses host files or marks a lesson complete. */
export function openWorkshopDesktop(after:()=>void, practice?: (done:()=>void)=>void){
 const dialog=document.createElement('dialog');
 dialog.setAttribute('aria-label','Computador da Oficina das Ideias');
 dialog.style.cssText='padding:0;border:1px solid #59788b;border-radius:9px;background:#172d3f;color:#e7f3fd;width:min(98vw,1440px);height:min(96dvh,920px);max-width:none;max-height:none;overflow:hidden;box-shadow:0 15px 70px #0009;';
 const shell=document.createElement('div');shell.style.cssText='height:100%;display:flex;flex-direction:column;';
 const bar=document.createElement('header');bar.style.cssText='display:flex;align-items:center;gap:8px;padding:7px 12px;background:#172d3f;font:13px Segoe UI,Arial,sans-serif;flex-wrap:wrap;';
 const title=document.createElement('strong');title.textContent='✦  Oficina das Ideias · Computador virtual';title.style.cssText='flex:1;font-weight:600;';bar.append(title);
 const frame=document.createElement('iframe');frame.title='Lumear OS 7 — computador de prática';frame.style.cssText='flex:1;width:100%;min-height:0;border:0;display:block;background:#174b77;';frame.srcdoc=desktopDocument;
 const normalStyle=dialog.style.cssText;
 let immersive=false, ownsFullscreen=false, transition=0;
 function layout(expanded:boolean){
  immersive=expanded;
  dialog.style.cssText=normalStyle+(expanded?'position:fixed;inset:0;margin:0;width:100vw;height:100dvh;border:0;border-radius:0;':'');
  bar.style.display=expanded?'none':'flex';
  const toggle=frame.contentDocument?.getElementById('os-fullscreen');
  if(toggle){
   const label=expanded?'Sair da tela cheia':'Entrar em tela cheia';
   toggle.title=label;toggle.setAttribute('aria-label',label);toggle.setAttribute('aria-pressed',String(expanded));
  }
  frame.focus();
 }
 async function toggleFullscreen(){
  const token=++transition;
  if(immersive){
   layout(false);
   if(ownsFullscreen&&document.fullscreenElement===document.documentElement){
    ownsFullscreen=false;await document.exitFullscreen().catch(()=>{});
   }
   return;
  }
  layout(true);
  // The modal stays in the top layer. A controller click can lack native user activation.
  if(!document.fullscreenElement&&document.documentElement.requestFullscreen){
   try{
    await document.documentElement.requestFullscreen();
    if(ended||token!==transition){if(document.fullscreenElement===document.documentElement)await document.exitFullscreen();return}
    ownsFullscreen=true;
   }catch{/* The OS still fills the available browser viewport. */}
  }
 }
 function fullscreenChanged(){if(!document.fullscreenElement&&immersive){ownsFullscreen=false;layout(false)}}
 document.addEventListener('fullscreenchange',fullscreenChanged);
 frame.addEventListener('workshop-fullscreen',toggleFullscreen);
 let ended=false;function finish(next=after){
  if(ended)return;ended=true;transition++;
  document.removeEventListener('fullscreenchange',fullscreenChanged);
  if(ownsFullscreen&&document.fullscreenElement===document.documentElement)void document.exitFullscreen().catch(()=>{});

  const controller=(globalThis as any).lumearController;
  (frame.contentWindow as any)?.lumearArchive?.release();
  frame.contentWindow?.dispatchEvent(new Event('pagehide'));
  controller?.prepareWorkshopExit();dialog.close();dialog.remove();
  try{next()}finally{controller?.restoreWorkshopInput()}
 }
 function action(label:string,fn:()=>void){const b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText='font:inherit;color:#e8f4ff;background:#34546d;border:1px solid #68889f;padding:7px 11px;border-radius:4px;cursor:pointer;';b.onclick=fn;bar.append(b)}
 if(practice)action('Atividade oficial de reparo',()=>finish(()=>practice(after)));
 action('Tela cheia',toggleFullscreen);
 action('Voltar ao Lumear',()=>finish());
 dialog.addEventListener('cancel',e=>{e.preventDefault();if(immersive)void toggleFullscreen();else finish()});
 shell.append(bar,frame);dialog.append(shell);document.body.append(dialog);dialog.showModal();frame.addEventListener('load',()=>{if(!ended&&dialog.open)frame.focus()});
}
