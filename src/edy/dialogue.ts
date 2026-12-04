import {sheet,node,button} from '../missions/ui';
import './style.css';
import {playMemory} from './memory';
import {FIRST_STONE} from './first-stone';
import {artUrl} from '../assets';
import {acting,choose,remember,topicLabels,type Context,type Mood} from './personality';
import {examples} from './learning';
import {home,introduction,thanks,farewell,expressions,memories,type Line,type Story,type Position} from './story';
export function edyDialogue(s:Story,at:Position,save:()=>void,close:()=>void,reduced:boolean,context:Context,chime:()=>void,revealFirst=false,leaves=()=>{}){
 const d=sheet('Edy',close,'edy-dialog'),portrait=node('div','','edy-portrait'),words=node('p'),actions=node('div');
 const systemStill=reduced||matchMedia('(prefers-reduced-motion: reduce)').matches;
 let still=systemStill||s.life.reduce;
 let timer=0;
 d.root.addEventListener('close',()=>clearTimeout(timer),{once:true});
 portrait.style.backgroundImage='url("'+artUrl('edy-expressions')+'")';
 portrait.setAttribute('role','img');
 if(still)portrait.style.animation='none';
 let blinking=0;
 if(!still){
  const blink=()=>{
   if(!still&&portrait.dataset.expression==='edy_neutro'){
    portrait.style.backgroundPosition='100% 100%';
    blinking=window.setTimeout(()=>{if(portrait.dataset.expression==='edy_neutro')face(0);blinking=window.setTimeout(blink,4200+Math.random()*2300)},145);
   }else blinking=window.setTimeout(blink,3800);
  };
  blinking=window.setTimeout(blink,4200);
  d.root.addEventListener('close',()=>clearTimeout(blinking),{once:true});
 }
 d.body.append(portrait,words,actions);
 function face(i:number){
  const changed=portrait.dataset.expression!=='edy_'+expressions[i];
  portrait.dataset.expression='edy_'+expressions[i];portrait.setAttribute('aria-label','Edy, '+expressions[i].replaceAll('_',' '));portrait.style.backgroundPosition=(i%4*100/3)+'% '+(Math.floor(i/4)*50)+'%';
  if(changed&&!still)portrait.animate([{opacity:.72},{opacity:1}],{duration:180})
 }
 function choices(message:string,items:[string,()=>void][]){clearTimeout(timer);words.textContent=message;words.removeAttribute('aria-label');actions.replaceChildren(...items.map(([label,fn])=>button(label,fn)));actions.querySelector('button')?.focus()}
 function lines(sequence:Line[],end:()=>void,mood?:Mood){
  let page=0;
  function show(){const [i,text]=sequence[page],performance=mood&&acting[mood];face(i);let n=still?text.length:0;words.textContent=text.slice(0,n);words.setAttribute('aria-label',text);
   if(performance&&!still)portrait.animate([{transform:'translateY(1px) rotate(-.6deg)'},{transform:'none'}],{duration:performance.pace*20,easing:'ease-out'});
   function settle(){if(performance)face(performance.end)}
   if(still)settle();
   function tick(){
    const ellipsis=text.startsWith('...',n);
    n+=ellipsis?3:1;
    words.textContent=text.slice(0,n);
    if(n<text.length)timer=window.setTimeout(tick,ellipsis?350:/[.,?!]/.test(text[n-1])?150:performance?.pace??23);else settle()
   }
   if(n<text.length)timer=window.setTimeout(tick,150);
   const next=button('Continuar',()=>{clearTimeout(timer);if(n<text.length){n=text.length;words.textContent=text;settle();return}if(++page===sequence.length)end();else show()});
   actions.replaceChildren(next);if(sequence.length>1)actions.append(button('Pular falas',()=>{clearTimeout(timer);end()}));next.focus();
  }show()
 }
 function accept(){s.mode='follow';s.accepted=true;s.introduced=true;save();chime();lines(thanks,()=>choices('Edy acompanha você.',[['Continuar',d.close]]))}
 function alone(){s.mode='alone';s.accepted=false;s.introduced=true;s.waiting={...home};save();lines(farewell,d.close)}
 function decision(){s.life.firstConversation=true;save();face(5);choices('Você poderia me ajudar?',[['Sim. Eu vou te ajudar.',accept],['Prefiro seguir sozinho por enquanto.',alone]])}
 function invite(){face(1);choices(s.life.sensitive?'A história opcional de Edy aborda família, bebida, saudade e luto.':'Edy gostaria de caminhar com você.',[[s.life.sensitive?'Ouvir Edy':'Conversar sobre a companhia',()=>s.life.sensitive?lines(introduction,decision):decision()],['Prefiro seguir sozinho por enquanto.',alone],['Preferências de Edy',()=>settings(invite)]])}
 function settings(back:()=>void,focusIndex=0){
  const l=s.life,frequencies=['Silencioso','Equilibrado','Comunicativo'] as const;
  const items:[string,()=>void][]=[['Frequência · '+l.frequency,()=>{l.frequency=frequencies[(frequencies.indexOf(l.frequency)+1)%3];save();settings(back)}]];
  for(const [key,label] of [['tips','Dicas'],['ambient','Comentários espontâneos'],['sensitive','Conteúdo sensível'],['reduce','Reduzir animações']] as const){
   const index=items.length;
   items.push([label+' · '+(l[key]?'sim':'não'),()=>{l[key]=!l[key];still=systemStill||l.reduce;portrait.style.animation=still?'none':'';save();settings(back,index)}])
  }
  items.push(['Voltar',back]);choices('Preferências da companhia',items);
  (actions.children[focusIndex] as HTMLElement).focus()
 }
 function say(use:Parameters<typeof choose>[2]){
  const v=choose(s,context,use);
  if(!v){lines([[8,'Vamos abrir o material da aula e procurar um exemplo juntos?']],menu);return}
  save();lines([[acting[v.mood].start,v.text]],menu,v.mood)
 }
 function reveal(){clearTimeout(blinking);playMemory(d,s,save,still,leaves)}
 function menu(){
 const items:[string,()=>void][]=[['Como você está?',()=>say('feeling')],['Conversar',()=>say('chat')],['Ficar um pouco com Edy',()=>{s.life.company=true;say('company')}],['Preferências de Edy',()=>settings(menu)]];
 if(s.accepted&&context.lesson&&s.life.tips)items.push(['Pensar na aula com Edy',()=>say('help')]);
 const topic=context.topic;
 if(s.accepted&&context.studied&&topic)items.push(['Mostrar um exemplo de '+topicLabels[topic],()=>{
  const [question,demo,reply]=examples[topic];face(2);
  choices(question,[[demo,()=>{remember(s.life.taught,topic);save();lines([[5,reply]],()=>say('teach'))}],['Agora não',menu]])
 }]);
 if(s.mode==='follow')items.push(['Espere aqui',()=>{s.mode='wait';s.waiting={...at};save();d.close()}]);
 else items.push(['Venha comigo',s.accepted?()=>{s.mode='follow';save();d.close()}:invite]);
 if(s.mode==='follow'&&s.accepted&&s.life.sensitive&&s.stones.includes(FIRST_STONE)&&!s.viewed.includes(FIRST_STONE))items.push(['Conversar sobre a primeira pedra',reveal]);
 if(s.accepted){if(s.life.sensitive&&s.mode==='follow')items.push(['Ver lembranças',()=>{const ids=s.stones.slice(0,memories.length);choices(ids.length?'Caderno de Edy':'As próximas lembranças serão guardadas neste caderno.',[...ids.map((id,index):[string,()=>void]=>[memories[index],()=>{if(id===FIRST_STONE){reveal();return}if(!s.viewed.includes(id))s.viewed.push(id);save();lines([[0,memories[index]]],menu)}]),['Voltar',menu]])}]);items.push(['Prefiro continuar sozinho',alone])}
 items.push(['Desativar a história de Edy',()=>{s.mode='disabled';s.accepted=false;s.waiting={...home};save();d.close()}],['Retomar a jornada',d.close]);face(0);choices('Edy fecha o caderno e olha para você.',items)
 }
 if(revealFirst&&s.accepted&&s.life.sensitive&&!s.viewed.includes(FIRST_STONE))reveal();
 else if(!s.introduced||s.mode==='new'||s.mode==='disabled')invite();else {s.life.visits++;save();menu()}
}
