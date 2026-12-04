import {maps} from './world';
import {footprint} from './footprints';
export type Activity='picnic'|'fishing'|'reading'|'gardening'|'inventing'|'stargazing'|'boardgame'|'chat'|'rest'|'walking'|'guide';
type Group=[string,Activity,string[],number,number];
// Coordinates are preferred meeting areas (% of map); the layout finds a safe clearing nearby.
const g=(map:string,activity:Activity,names:string,x:number,y:number):Group=>[map,activity,names.split(' '),x,y];
const f=g;
const forest:Group[][]=[
 [f('clearing','picnic','Mimo Tuli',70,52),f('discovery','reading','Nilo',60,76),f('lake','fishing','Orvalho',57,31),f('bridge','walking','Lia',26,72),f('grove','gardening','Brisa',73,54)],
 [f('lake','fishing','Orvalho Mimo Lia',53,29),f('discovery','walking','Brisa',25,52),f('bridge','reading','Nilo',75,27),f('grove','gardening','Tuli',23,44)],
 [f('clearing','reading','Nilo',72,40),f('discovery','gardening','Tuli',71,65),f('lake','rest','Brisa',77,69),f('bridge','walking','Orvalho',27,73),f('grove','reading','Lia Mimo',29,48)],
 [f('clearing','gardening','Orvalho',28,59),f('discovery','gardening','Mimo Brisa Tuli',69,67),f('lake','reading','Nilo',44,26),f('bridge','walking','Lia',76,29)],
 [f('discovery','inventing','Nilo Lia',72,65),f('lake','fishing','Tuli',57,30),f('bridge','gardening','Mimo',27,73),f('grove','rest','Orvalho Brisa',74,53)],
 [f('clearing','reading','Lia',73,42),f('discovery','walking','Orvalho',24,51),f('lake','rest','Mimo',78,65),f('bridge','gardening','Tuli',26,75),f('grove','stargazing','Brisa Nilo',70,54)],
 [f('clearing','picnic','Brisa',71,51),f('discovery','boardgame','Mimo Nilo',70,66),f('lake','reading','Lia',44,26),f('bridge','walking','Tuli',76,28),f('grove','rest','Orvalho',25,45)],
 [f('clearing','picnic','Tuli',70,52),f('discovery','chat','Lia Brisa',25,52),f('lake','rest','Nilo Orvalho',45,29),f('grove','gardening','Mimo',72,54)]
];
const v=(a:Activity,n:string,x:number,y:number)=>g('village',a,n,x,y);
const village:Group[][]=[
 [v('picnic','Luma Bento',57,45),v('reading','Cora Celeste',30,44),v('gardening','Pipo Amora',25,60),v('inventing','Teo',75,53)],
 [v('inventing','Pipo Teo',73,52),v('reading','Cora',31,37),v('gardening','Luma Amora',39,76),v('rest','Bento Celeste',27,56)],
 [v('gardening','Amora Luma',29,64),v('boardgame','Bento Pipo',61,47),v('chat','Cora Teo Celeste',51,35)],
 [v('reading','Cora Celeste Bento',30,44),v('rest','Pipo',55,48),v('inventing','Teo Amora',75,55),v('walking','Luma',48,72)],
 [v('inventing','Teo Pipo',75,52),v('picnic','Luma Cora',35,49),v('rest','Bento',57,42),v('walking','Amora Celeste',49,68)],
 [v('rest','Bento Celeste Luma',22,58),v('gardening','Amora',38,75),v('chat','Cora Pipo',31,44),v('inventing','Teo',72,54)],
 [v('boardgame','Pipo Cora Bento',59,45),v('stargazing','Teo Celeste',78,72),v('gardening','Amora Luma',29,65)],
 [v('picnic','Amora Cora',35,72),v('stargazing','Celeste',77,72),v('chat','Bento Teo',60,43),v('walking','Luma Pipo',31,55)]
];

type ScenicSpot=[number,number,(Activity|'*')[]];
const scenic:Record<string,ScenicSpot[]>= {
 village:[
  [57,44,['picnic','chat','rest']], [30,43,['reading','chat']], [24,60,['gardening','walking']], [76,52,['inventing']], [77,71,['stargazing','rest']], [59,46,['boardgame','chat']], [49,71,['walking','rest']], [35,72,['picnic','walking']]
 ],
 clearing:[
  [69,52,['picnic','chat','rest']], [74,41,['reading','rest']], [29,58,['gardening','walking']], [51,56,['chat','walking']], [70,33,['rest','reading']]
 ],
 discovery:[
  [72,65,['boardgame','inventing','gardening']], [59,76,['reading','rest']], [24,52,['walking','chat']], [80,62,['rest','reading']], [48,33,['walking','chat']]
 ],
 lake:[
  [56,30,['fishing']], [45,27,['reading','rest']], [76,66,['rest','chat']], [33,23,['stargazing','rest']], [59,78,['walking','chat']]
 ],
 bridge:[
  [27,72,['walking','gardening','chat']], [76,28,['reading','walking','rest']], [50,59,['chat','rest']], [84,31,['reading','stargazing']]
 ],
 grove:[
  [72,54,['stargazing','rest','gardening']], [26,45,['rest','reading']], [51,28,['stargazing','chat']], [35,53,['walking','chat']]
 ]
};
export const sceneCount=8;
let villageEpoch=0,forestEpoch=0;
export function setRoutines(v:number,f:number){villageEpoch=Math.max(0,v|0);forestEpoch=Math.max(0,f|0)}
export function routineEpoch(id:string){return id==='village'?villageEpoch:forestEpoch}
export function groups(id:string,epoch=routineEpoch(id)){return (id==='village'?village:forest)[epoch%sceneCount].filter(a=>a[0]===id)}
export function regionOf(name:string,epoch=forestEpoch){if(name==='Lum')return 'clearing';return forest[epoch%sceneCount].find(a=>a[2].includes(name))?.[0]}
export function locationOf(name:string){const id=regionOf(name);return id?maps[id].name:''}
export type Resident={kind:string,x:number,y:number,activity:Activity,facing:number,group:number};
export type Meeting={activity:Activity,x:number,y:number,variant:number};
export function layout(id:string,props:{kind:string,x:number,y:number}[],water:(x:number,y:number)=>boolean,touches:Function,epoch=routineEpoch(id)){
 const [w,h]=maps[id].size, residents:Resident[]=[], meetings:Meeting[]=[];
 if(id==='clearing'){const [,px,py]=maps.clearing.actors[0];residents.push({kind:'Lum',x:w*Number(px)/100,y:h*Number(py)/100,activity:'guide',facing:1,group:-1})}
 for(const [index,[,activity,names,px,py]] of groups(id,epoch).entries()){
  const tx=w*px/100,ty=h*py/100;
  const options:number[][]=[];
  const scenicOptions=(scenic[id]||[]).filter(([, , acts])=>acts.includes(activity)||acts.includes('*'));
  // Prefer scenic pockets tuned for the current activity, then fall back to the broader search.
  for(const [sx,sy] of scenicOptions){
   const ax=w*sx/100,ay=h*sy/100;
   for(let dy=-96;dy<=96;dy+=16)for(let dx=-96;dx<=96;dx+=16)options.push([Math.round(ax+dx),Math.round(ay+dy)]);
  }
  // A short walk from a trail, away from houses, bridges, entrances and existing fixtures.
  for(let dy=-256;dy<=256;dy+=16)for(let dx=-256;dx<=256;dx+=16)options.push([Math.round(tx+dx),Math.round(ty+dy)]);
  for(const path of maps[id].paths)for(const [a,b] of path)for(const dx of [-85,85])for(const dy of [-65,65])options.push([w*a/100+dx,h*b/100+dy]);
  const seen=new Set<string>();
  const dedup=options.filter(([x,y])=>{const key=x+','+y;if(seen.has(key))return false;seen.add(key);return true});
  dedup.sort((a,b)=>Math.hypot(a[0]-tx,a[1]-ty)-Math.hypot(b[0]-tx,b[1]-ty));
  const offsets=names.length===1?[[0,22]]:names.length===2?[[-30,14],[30,16]]:[[-43,14],[0,35],[43,14]];
  const valid=(x:number,y:number)=>{
   if(x<95||y<110||x>w-95||y>h-65||water(x,y)||touches(x,y,18,25,12))return false;
   if(!touches(x,y,115,115,115))return false;
   if(props.some(p=>{
    const [fw,fh]=footprint(p.kind),dx=Math.abs(x-p.x),dy=y-p.y;
    if(p.kind.startsWith('tree'))return dx<fw+58&&dy>-fh-42&&dy<74;
    if(p.kind.startsWith('casa')||['mother','twin','shelter'].includes(p.kind))return dx<fw+48&&dy>-fh-28&&dy<76;
    return dx<fw+38&&dy>-fh-22&&dy<60;
   }))return false;
   if(residents.some(p=>Math.hypot(x-p.x,y-p.y)<65))return false;
   return true;
  };
  const center=dedup.find(([x,y])=>!water(x,y)&&!touches(x,y,24,15,12)&&offsets.every(([dx,dy])=>valid(x+dx,y+dy))&&meetings.every(p=>Math.hypot(x-p.x,y-p.y)>118));
  if(!center)throw Error('Sem clareira segura para '+id+' / '+activity);
  const [x,y]=center; meetings.push({activity,x,y,variant:(epoch+index)%3});
  names.forEach((kind,i)=>residents.push({kind,x:x+offsets[i][0],y:y+offsets[i][1],activity,facing:activity==='fishing'&&id==='lake'?(x<w*.51?1:-1):i===0?1:-1,group:index}));
 }
 return {residents,meetings};
}
const phrases:Record<Activity,string[]>={
 picnic:['Trouxe três biscoitos. Um deles desapareceu em circunstâncias misteriosas.','Comer ao ar livre faz até a migalha parecer importante.','A cesta parece menor a cada conversa. Suspeito de magia.','A toalha tem espaço para mais uma pessoa.','O chá esfriou, mas a conversa ainda está quentinha.'],
 fishing:['A boia piscou! Ou foi a minha imaginação?','Não peguei nenhum peixe. Mas descobri que gosto de esperar.','Talvez os peixes estejam fazendo um piquenique lá embaixo.','O lago guarda o céu sem pedir nada em troca.','Hoje a minha pescaria rendeu três pensamentos e uma folha.'],
 reading:['Coloquei uma folha entre as páginas. Agora o livro tem um pouquinho de floresta.','Tem palavras que parecem abrir uma janela.','Li a mesma página duas vezes. A segunda foi mais bonita.','O marcador de página está vivendo uma longa aventura.','Tem livros que cabem no bolso e deixam o mundo maior.'],
 gardening:['Reguei esta flor. Ela ainda não agradeceu, mas vou esperar.','Uma sementinha é um segredo que a terra sabe guardar.','Este cogumelo tem cara de quem conhece todos os caminhos.','A flor mais pequena não precisa ser a mais rápida.','Acho que as plantas conversam quando a gente vai embora.'],
 inventing:['A máquina faz chá. Também faz barulho. Ainda estou decidindo qual é a função principal.','Sobrou um parafuso. Talvez seja a parte mais inteligente da invenção.','O meu projeto de hoje chama-se quase pronto.','Se uma ideia pudesse usar sapatos, esta já teria saído correndo.','A invenção funcionou! Agora precisamos descobrir o que ela faz.'],
 stargazing:['Talvez algumas estrelas sejam coisas que ainda não aprendemos a perguntar.','A luneta aponta para cima, mas meus pensamentos foram para todos os lados.','O céu parece um caderno que ninguém terminou de escrever.','Encontrei uma constelação em forma de pão. Estou com fome.','Será que a luz também gosta de passear?'],
 boardgame:['Tenho uma estratégia excelente. Só não contei para as peças.','O dado caiu de lado. Acho que ele precisava descansar.','A melhor parte de perder é descobrir um jeito novo de jogar.','Esta peça tem cara de quem quer mudar de profissão.','O tabuleiro é pequeno, mas as possibilidades parecem imensas.'],
 chat:['A conversa começou com uma flor e terminou na Lua.','Estávamos discutindo se o vento tem um caminho favorito.','Descobri que às vezes uma boa pergunta é uma ótima companhia.','Ficamos em silêncio por um instante. Também foi uma conversa.','A história era pequena. As risadas foram enormes.'],
 rest:['Gosto daqui quando ninguém está com pressa.','Hoje minha grande tarefa é observar uma nuvem.','O descanso também faz parte da caminhada.','O vento passa por aqui como se estivesse visitando um amigo.','Não precisamos preencher todos os minutos do dia.'],
 walking:['Vim por este caminho e encontrei um pensamento novo.','Às vezes dou uma volta maior só para ver as flores.','A trilha parece diferente quando a gente olha para ela devagar.','Meu destino era ali. Mas este lugar também é bonito.','Encontrei uma pedrinha que parece um mapa de um lugar distante.'],
 guide:['Hoje os caminhos estão cheios de amigos. Explore no seu ritmo.']
};
const voices:Record<string,Partial<Record<Activity,string>>>={
 Lum:{guide:'Hoje os caminhos estão cheios de amigos. Vá descobrindo as coisas no seu ritmo.'},
 Mimo:{picnic:'Trouxe três biscoitos. Agora tenho dois biscoitos e uma investigação em andamento.',fishing:'Se eu jogar um biscoito no lago, será que pesco um peixe ou um amigo?',reading:'O livro tem um dragão. Estou esperando ele chegar na parte do lanche.',gardening:'Este cogumelo parece um guarda-chuva para uma minhoca.',boardgame:'Ganhei uma partida imaginária. O adversário imaginário pediu revanche.'},
 Tuli:{picnic:'Se eu sentar bem quietinho, talvez o próximo lanche apareça sozinho.',gardening:'Dei nomes aos cogumelos. Este aqui parece um Alfredo.',fishing:'O barquinho de folha já é capitão. Falta decidir o nome do oceano.',walking:'Estou colecionando caminhos que ainda não conheço.'},
 Nilo:{reading:'Anotei uma pergunta no caderno. Ela acabou virando mais três.',inventing:'A máquina funciona perfeitamente, desde que ninguém pergunte para que ela serve.',stargazing:'Se ligarmos todos os pontos do céu, talvez apareça um desenho que ainda ninguém viu.',boardgame:'Observei todas as jogadas possíveis. Esqueci que era a minha vez.',rest:'Hoje não vou medir o lago. Vou só olhar para ele.'},
 Lia:{reading:'Coloquei uma folha entre as páginas. Agora o livro tem um pouquinho de floresta.',walking:'A ponte parece a mesma, mas cada pessoa traz uma história diferente.',fishing:'Anotei as ondas do lago. Nenhuma delas quis ficar no papel.',inventing:'Organizei as peças. Nilo está tentando descobrir o que elas querem ser.',chat:'Conversar também é uma maneira de guardar uma descoberta.'},
 Orvalho:{fishing:'Não peguei nenhum peixe. Mas descobri que gosto bastante de esperar.',gardening:'O orvalho não precisa de regador. Ainda assim, as flores gostam de companhia.',rest:'O lago não tem pressa de chegar a lugar nenhum.',walking:'Às vezes mudo de caminho só para encontrar o vento de outro lado.'},
 Brisa:{gardening:'A menor flor do jardim abriu hoje. Ninguém avisou a ela que era pequena.',stargazing:'Talvez algumas estrelas sejam coisas que ainda não aprendemos a perguntar.',rest:'Hoje o lago parece estar pensando.',walking:'Segui uma folha pelo caminho até descobrir que ela não tinha destino.',chat:'A conversa com Lia foi tão longa que uma borboleta resolveu escutar.'},
 Luma:{picnic:'Deixei uma xícara a mais. Talvez alguém apareça querendo companhia.',gardening:'Regar uma flor é um jeito bem pequeno de cuidar do mundo.',walking:'Passei perto da sua casa. A janela estava cheia de luz.',rest:'Você pode ficar por aqui um pouco, mesmo quando não tem nada para fazer.'},
 Bento:{picnic:'A primeira fatia de bolo é para a visita. A segunda é para a ciência.',boardgame:'Minha peça favorita é a que ainda não descobriu como perder.',rest:'A fonte repete a mesma música e nunca parece enjoar.',chat:'Teo explicou uma invenção. Eu entendi o chá.'},
 Cora:{reading:'Tem livros que cabem no bolso e deixam o mundo maior.',picnic:'A receita do bolo veio de um livro que não era de receitas.',chat:'Gosto de ouvir histórias que ainda não foram escritas.',boardgame:'A melhor história do tabuleiro começa quando alguém inventa uma jogada.'},
 Pipo:{inventing:'Vendo pedras imaginárias. A entrega é imediata, mas o estoque é um mistério.',gardening:'Plantei um biscoito ontem. Estou aguardando os resultados da pesquisa.',boardgame:'O dado me deve uma explicação.',walking:'Vou ali procurar algo que perdi antes de encontrar.',chat:'Contei uma piada para a fonte. Ela ficou fazendo barulho.'},
 Amora:{gardening:'Reguei aquela flor três vezes. Acho que ela vai precisar de férias.',picnic:'Trouxe geleia de uma fruta que tem gosto de manhã.',inventing:'Teo fez um regador automático. Ele regou a própria bota.',walking:'As flores parecem mudar de lugar quando a gente não olha.'},
 Teo:{inventing:'Meu aparelho faz chá. Também faz barulho. Ainda estou decidindo qual é a função principal.',stargazing:'A luneta está calibrada para encontrar estrelas e eventualmente uma ideia.',chat:'Bento sugeriu uma máquina que descansa. Acho que ele inventou a cadeira.'},
 Celeste:{reading:'Algumas palavras têm a mesma cor das estrelas.',rest:'Se o céu cabe no reflexo do lago, talvez a gente não precise de tanto espaço para sonhar.',stargazing:'Aquela estrela ali pisca quando eu perco a conta.',chat:'Acho bonito que duas pessoas possam olhar para o mesmo céu e imaginar coisas diferentes.',walking:'Hoje vou caminhar até encontrar uma pergunta bonita.'}
};
export function routineLine(name:string,id:string){const a=name==='Lum'?'guide':groups(id).find(g=>g[2].includes(name))?.[1];if(!a)return '';const special=voices[name]?.[a],list=special?[special,...phrases[a].filter(p=>p!==special)]:phrases[a];const hash=[...name].reduce((n,c)=>n+c.charCodeAt(0),0);return list[(routineEpoch(id)+hash)%list.length]}

