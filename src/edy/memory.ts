import {artUrl} from '../assets';
import {button,node} from '../missions/ui';
import {FIRST_STONE} from './first-stone';
import {remember} from './personality';
import type {Story} from './story';

type Beat=[portrait:number,description:string,text:string,fragment?:number];
// Negative portraits use the original expression sheet. The other frames
// share one on-demand illustration with the four incomplete memories.
const beats:Beat[]=[
 [0,'Edy vira a pedra na mão.','Pega por aqui. Do outro lado tem uma pontinha.'],
 [0,'O polegar procura a beirada.','Edy corre o polegar pela beirada da pedra. Mais uma vez, bem devagar.'],
 [-3,'Olha para a própria mão.','A pedra já está quieta na palma. O polegar ainda procura alguma coisa. Só as folhas se mexem.'],
 [0,'Reconhece o gesto.','Farpa. Eu tava procurando farpa. Era assim que eu via se o batente precisava de mais lixa. Eu era pedreiro.',8],
 [2,'Olha para a manga.','Às vezes escurecia e eu lá, com a camisa dura de massa. Pra pedir mais um serviço, todo mundo lembrava do meu nome. A diária continuava aquela.'],
 [1,'Um canto da boca se levanta.','Em casa tinha sempre um “olha o que eu já sei fazer”. Eu ainda com aquela roupa e eles já me puxando pela mão.'],
 [1,'Sorri.','Eu pedia: “Mostra de novo.” Tinha visto direitinho da primeira vez. Era orgulho mesmo.'],
 [2,'O sorriso sossega.','Tinha coisa que eu não sabia contar pra ninguém. Eu bebia pra ver se sossegava aqui dentro. E bebia muito.'],
 [3,'Mantém os olhos nas mãos.','Lá em casa eles percebiam. Vinham falar comigo e eu dizia que tava tudo bem. Eu sabia a cor do chão de tanto olhar pra baixo nessas horas.'],
 [0,'Reconhece a porta.','Uns dias antes de eu vir parar aqui, eu tava pintando a nossa casa. Eu queria mesmo ficar bem. Lembro de passar a lixa no batente, até lá embaixo.',11],
 [4,'Baixa a cabeça. Uma lágrima escorre.','Lá embaixo era onde a mãozinha deles pegava. Fazia tempo que já alcançavam mais alto.'],
 [5,'Enxuga o rosto na manga.','Edy encosta a manga no rosto. Quando baixa o braço, a mão fica um instante à altura que ele mostrou.'],
 [7,'Ergue os olhos por um instante.','Se eu soubesse que ia embora tão cedo… Eu tinha pedido… pedido ajuda. Quem queria cuidar de mim já tava ali.']
];
const replies=[
 ['Mostra onde era?','Aqui, olha. Edy encosta a mão no seu joelho, de leve. “Mais ou menos aqui.”'],
 ['Quer ficar mais um pouco?','Quero. Edy se senta na raiz, a pedra solta na mão.'],
 ['A gente pode ir devagar.','Pode. Edy guarda a pedra e dá o primeiro passo com você.'],
 ['Ficar em silêncio.','Ao ver que você ficou, Edy se ajeita na raiz, deixando um lugar ao lado dele.']
];
const fragments=['Mãos e tijolos ao sol','Caderno ao lado da camisa de trabalho','Silhuetas ao entardecer','Duas mãos junto à porta'];
export function playMemory(d,story:Story,save:()=>void,still:boolean,leaves:()=>void){
 const l=story.life,replay=l.memoryState==='seen'||l.memoryState==='skipped';
 let page=replay?0:Math.max(0,Math.min(beats.length+1,l.memoryPage)),reply=replay?-1:l.memoryReply;
 if(reply<0||reply>=replies.length){reply=-1;page=Math.min(page,beats.length)}
 const portrait=node('div','','edy-portrait'),fragment=node('div','','memory-fragment'),frame=node('div','','memory-frame'),words=node('p'),actions=node('div');
 const atlas='url("'+artUrl('edy-memory')+'")';
 frame.append(portrait,fragment);d.body.replaceChildren(frame,words,actions);
 d.root.classList.add('memory-scene');d.root.classList.toggle('still',still);
 d.root.dataset.volume=String(l.sceneVolume/100);
 const volume=button('',()=>{l.sceneVolume=(l.sceneVolume+20)%120;setVolume();save()});
 function setVolume(){d.root.dataset.volume=String(l.sceneVolume/100);volume.textContent='Volume da cena · '+l.sceneVolume+'%'}
 setVolume();d.heading.parentElement.append(volume);
 d.root.dataset.beat='arrival';
 d.heading.textContent='O peso das lembranças';d.root.setAttribute('aria-label',d.heading.textContent);words.setAttribute('aria-live','polite');
 function picture(el:HTMLElement,index:number,alt:string){
  el.style.backgroundImage=index<0?'url("'+artUrl('edy-expressions')+'")':atlas;
  const cell=index<0?-index-1:index;
  el.style.backgroundPosition=(cell%4*100/3)+'% '+(Math.floor(cell/4)*50)+'%';
  el.setAttribute('role','img');el.setAttribute('aria-label',alt);
 }
 function finish(seen:boolean){
  if(seen)remember(story.viewed,FIRST_STONE);
  if(!replay||seen)l.memoryState=seen?'seen':'skipped';
  l.memoryPage=0;l.memoryReply=-1;l.lastComment=l.seconds;save();d.close()
 }
 function show(){
  if(!replay){l.memoryState='playing';l.memoryPage=page;l.memoryReply=reply;save()}
  const [face,desc,text,scene]=beats[Math.min(page,beats.length-1)];
  d.root.dataset.beat=page>=12?'hope':'memory';
  picture(portrait,face,desc);portrait.dataset.tear=String(face===4);
  portrait.dataset.blink=String(face===7&&!still);
  fragment.hidden=scene===undefined;
  if(scene!==undefined){picture(fragment,scene,fragments[scene-8]);if(!still)fragment.animate([{opacity:0},{opacity:.84,offset:.22},{opacity:0}],{duration:4200,fill:'forwards'})}
  const silentReply=page>beats.length&&reply===3;
  d.root.dataset.quiet=String((page>=2&&page<=11)||silentReply);
  words.textContent=page>beats.length?replies[reply][1]:page===beats.length?'':text;
  if(page===2||page===12)leaves();
  actions.replaceChildren();
  if(page===beats.length){
   replies.forEach(([label],i)=>actions.append(button(label,()=>{reply=i;page++;show()})));
  }else actions.append(button(page>beats.length?'Voltar à floresta':'Continuar',()=>{if(page>beats.length)finish(true);else{page++;show()}}));
  actions.append(button('Pular cena',()=>finish(false)));actions.querySelector('button')?.focus();
 }
 show()
}
