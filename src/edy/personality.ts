import {voices,type Group} from './voices';
import type {Story} from './story';
import {chooseFragment,heavy} from './fragments';
import {FIRST_STONE} from './first-stone';

export type Topic='hardware'|'sistemas'|'ram'|'arquivos'|'planilhas'|'programacao';
export type Mood='gentileza'|'curiosidade'|'timidez'|'saudade'|'orgulho'|'alivio'|'cansaço';
export const acting:Record<Mood,{start:number,end:number,gesture:string,pace:number}> = {
 gentileza:{start:7,end:8,gesture:'acenar',pace:25},
 curiosidade:{start:2,end:8,gesture:'observar',pace:22},
 timidez:{start:4,end:5,gesture:'manga',pace:32},
 saudade:{start:3,end:0,gesture:'caderno',pace:34},
 orgulho:{start:7,end:9,gesture:'sorrir',pace:25},
 alivio:{start:11,end:6,gesture:'respirar',pace:28},
 cansaço:{start:7,end:0,gesture:'alongar',pace:31}
};
export function newLife(){
 return {seconds:0,regions:[] as string[],lessons:[] as string[],topics:[] as Topic[],taught:[] as Topic[],
  firstStone:'',firstConversation:false,visits:0,company:false,recovered:false,celebrate:false,lastComment:-90,
  recent:[] as {id:string,at:number}[],once:[] as string[],
  sceneVolume:60,passage:false,discovered:false,approach:0,memoryVersion:2,memoryPage:0,memoryReply:-1,memoryState:'unseen' as 'unseen'|'playing'|'seen'|'skipped',returnWalk:0,returned:false,afterLine:0,
  fragmentsHeard:[] as string[], fragmentsReserved:[] as string[], lastFragment:-240,
  frequency:'Equilibrado' as 'Silencioso'|'Equilibrado'|'Comunicativo',tips:true,ambient:true,sensitive:true,reduce:false};
}
export function remember<T>(items:T[],value:T){if(!items.includes(value))items.push(value)}
export const topicLabels:Record<Topic,string>={hardware:'peças e programas',sistemas:'sistemas e aplicativos',ram:'memória RAM',arquivos:'arquivos e pastas',planilhas:'planilhas',programacao:'programação'};
export function topicFor(title:string,objective:string):Topic|undefined{
 const text=(title+' '+objective).toLocaleLowerCase('pt-BR');
 if(/\bram\b|memória volátil/.test(text))return 'ram';
 if(/planilha/.test(text))return 'planilhas';
 if(/programação|algoritmo/.test(text))return 'programacao';
 if(/sistema.s? opera|sistema operacional|sistemas operacionais/.test(text))return 'sistemas';
 if(/pasta|arquivos/.test(text))return 'arquivos';
 if(/hardware|partes físicas/.test(text))return 'hardware';
}
export type Context={region:string,chapter:number,topic?:Topic,lesson?:string,studied?:boolean,errors?:number,streak?:number,
 idle?:number,travel?:number,near?:string,arrival?:boolean,surprise?:boolean,shore?:boolean};
type Use='ambient'|'chat'|'feeling'|'company'|'help'|'teach';
type Rule={mood:Mood,priority?:number,minChapter?:number,when?:(s:Story,c:Context)=>boolean,uses?:Use[],sensitive?:boolean,topic?:Topic,once?:boolean};
const setting=(mood:Mood,when:Rule['when']):Rule=>({mood,when,priority:3});
const subject=(topic:Topic):Rule=>({mood:'curiosidade',uses:['help','chat','ambient'],priority:3,topic,when:(s,c)=>s.life.tips&&!!c.lesson&&c.topic===topic});
const rules:Record<Group,Rule>={
 conversa:{mood:'curiosidade'},cuidado:{mood:'gentileza'},sentimento:{mood:'cansaço',uses:['feeling']},
 companhia:{mood:'alivio',uses:['company']},inseguro:{mood:'timidez',when:(s,c)=>c.chapter<=2&&s.life.lessons.length===0},
 confianca:{mood:'curiosidade',uses:['feeling','ambient','chat'],when:s=>s.life.lessons.length>0||s.life.seconds>=900},
 saudade:{mood:'saudade',uses:['feeling','chat'],minChapter:3,sensitive:true,when:s=>s.viewed.length>0},
 esperanca:{mood:'alivio',uses:['feeling','ambient','chat'],minChapter:5,when:s=>s.life.lessons.length>=2},
 chegada:{mood:'timidez',priority:5,when:(_,c)=>!!c.arrival},
 vila:setting('gentileza',(_,c)=>c.region==='village'),
 arvore:setting('cansaço',(_,c)=>c.near==='tree'),
 construcao:setting('curiosidade',(_,c)=>c.near==='building'),
 interior:setting('curiosidade',(_,c)=>/^(interior-|cidade\/room-)/.test(c.region)),
 cidade:setting('curiosidade',(_,c)=>c.region.startsWith('cidade/')),
 agua:setting('alivio',(_,c)=>!!c.shore),
 bancada:setting('curiosidade',(_,c)=>c.near==='table'),
 parada:setting('cansaço',(_,c)=>(c.idle??0)>12),
 caminhada:setting('cansaço',(_,c)=>(c.travel??0)>600),
 surpresa:{mood:'timidez',priority:8,when:(_,c)=>!!c.surprise},
 apoio:{mood:'gentileza',priority:7,uses:['ambient','help'],when:(s,c)=>s.life.tips&&!!c.lesson&&(c.errors??0)>=2},
 missao:{mood:'curiosidade',uses:['help','chat'],when:(s,c)=>s.life.tips&&!!c.lesson},
 familia:{mood:'saudade',uses:['feeling','chat'],minChapter:3,sensitive:true,when:s=>!!s.stones[2]&&s.viewed.includes(s.stones[2])},
 acertos:{mood:'orgulho',priority:6,when:(_,c)=>(c.streak??0)>=3},
 conquista:{mood:'orgulho',priority:9,when:s=>s.life.celebrate},
 pedra:{mood:'curiosidade',priority:3,when:s=>!!s.life.firstStone},
 memoria:{mood:'saudade',priority:3,sensitive:true,when:s=>s.viewed.length>0},
 ensino:{mood:'alivio',uses:['teach']},
 retomada:{mood:'orgulho',when:s=>s.life.recovered},
 primeiraAula:{mood:'alivio',when:s=>s.life.lessons.length>0},
 reencontro:{mood:'gentileza',when:s=>s.life.company&&s.life.visits>1},
 aprendido:{mood:'orgulho',when:s=>s.life.taught.length>0},
 hardware:subject('hardware'),sistemas:subject('sistemas'),ram:subject('ram'),arquivos:subject('arquivos'),planilhas:subject('planilhas'),programacao:subject('programacao')
};
const accents:Record<string,Mood>={
 'sentimento/2':'timidez','sentimento/3':'gentileza','sentimento/6':'curiosidade','sentimento/8':'saudade',
 'sentimento/10':'orgulho','cuidado/4':'alivio','apoio/5':'curiosidade','apoio/12':'gentileza',
 'conquista/4':'curiosidade','conquista/7':'timidez','ensino/5':'timidez','saudade/8':'gentileza',
 'esperanca/2':'orgulho','conversa/7':'timidez','companhia/7':'timidez','cidade/5':'orgulho'
};
type Voice={id:string,text:string,group:Group|'fragment',mood:Mood,priority:number,weight:number,cooldown:number,repeat:boolean};
export const bank=(Object.keys(voices) as Group[]).flatMap(group=>voices[group].map((text,i):Voice=>({
 id:group+'/'+(i+1),text,group,mood:accents[group+'/'+(i+1)]??rules[group].mood,priority:rules[group].priority??1,
 weight:accents[group+'/'+(i+1)]?.length?0.8:1,cooldown:group==='conquista'?600:240,repeat:!(group==='conquista'&&i===0)
})));
export function choose(s:Story,c:Context,use:Use,random=Math.random):Voice|undefined{
 const l=s.life,automatic=use==='ambient';
 if(automatic&&(!l.ambient||s.mode!=='follow'||(l.frequency==='Silencioso'&&!l.celebrate)))return;
 if(automatic&&l.seconds-l.lastComment<(l.frequency==='Comunicativo'?20:45))return;
 // Short, non-blocking thoughts only while accompanying, before the actual first stone.
 if(automatic&&s.accepted&&l.sensitive&&!s.stones.includes(FIRST_STONE)&&!l.celebrate&&!c.surprise&&(c.errors??0)<2&&l.seconds-l.lastFragment>=95&&random()<.55){
  const f=chooseFragment(l.fragmentsHeard,random);
  if(f){remember(l.fragmentsHeard,f.id);l.lastFragment=l.seconds;l.lastComment=l.seconds;
   l.recent=l.recent.slice(-47);l.recent.push({id:f.id,at:l.seconds});
   return {id:f.id,text:f.text,group:'fragment',mood:heavy(f.category)||f.category==='filhos'?'saudade':'cansaço',priority:1,weight:1,cooldown:Infinity,repeat:false};
  }
 }
 if(automatic&&s.accepted&&s.stones.includes(FIRST_STONE)&&l.sensitive&&!l.celebrate&&!c.surprise&&(c.errors??0)<2&&random()<.55){
  const lines=['Agora entendo por que minhas mãos conhecem tanta coisa.','Acho que passei muito tempo construindo coisas para os outros.',
   'Será que conseguiram ter a vida que eu desejava?','Eu levantava paredes. Você está aprendendo a construir outras coisas.',
   'Talvez eu não fosse tão incapaz quanto pensava.','Queria conseguir lembrar de um rosto.',
   'Se encontrarmos outra pedra, será que vou conseguir lembrar de um nome?','Você está aprendendo bastante. Continue assim.',
   'Engraçado... acho que tenho mais vontade de continuar agora.','Não se preocupe comigo. Vamos cuidar da sua próxima missão.'];
  const i=l.afterLine++%lines.length;l.lastComment=l.seconds;
  return {id:'lembranca/'+i,text:lines[i],group:'memoria',mood:'gentileza',priority:1,weight:1,cooldown:240,repeat:true}
 }
 const options=bank.filter(v=>{
  const r=rules[v.group as Group];
  if(!(r.uses??['ambient','chat']).includes(use)||c.chapter<(r.minChapter??1)||r.sensitive&&!l.sensitive||r.when&&!r.when(s,c))return false;
  if(!s.accepted&&!['sentimento','conversa','cuidado','inseguro','companhia'].includes(v.group))return false;
  if(automatic&&l.frequency==='Silencioso'&&v.group!=='conquista')return false;
  if(!v.repeat&&l.once.includes(v.id))return false;
  return true
 });
 const fresh=options.filter(v=>!l.recent.some(h=>h.id===v.id&&l.seconds-h.at<v.cooldown));
 // Repeated explicit questions cycle through the least recently heard answer.
 if(!fresh.length&&!automatic){
  const oldest=l.recent.find(h=>options.some(v=>v.id===h.id));
  if(oldest)fresh.push(options.find(v=>v.id===oldest.id)!);
 }
 if(!fresh.length)return;
 const score=(v:Voice)=>v.priority-(l.recent.slice(-2).some(h=>h.id.startsWith(v.group+'/'))?2:0);
 const top=Math.max(...fresh.map(score)),pool=fresh.filter(v=>score(v)===top);
 let ticket=random()*pool.reduce((n,v)=>n+v.weight,0);
 const line=pool.find(v=>(ticket-=v.weight)<0)??pool[0];
 l.recent=l.recent.filter(h=>h.id!==line.id).slice(-47);
 l.recent.push({id:line.id,at:l.seconds});
 if(!line.repeat)remember(l.once,line.id);
 if(line.group==='conquista')l.celebrate=false;
 if(automatic)l.lastComment=l.seconds;
 return line
}
