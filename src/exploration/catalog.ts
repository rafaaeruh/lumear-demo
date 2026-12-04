export type Place='trail'|'tree'|'shore'|'resident'|'house';
export type Rarity='comum'|'incomum'|'raro'|'excepcional';
export type Pose=[number,number,number?]; // Local ground coordinates and height above the ground.
export type Track={sprite:string,poses:Pose[]};
const actor=(sprite:string,...poses:Pose[]):Track=>({sprite,poses});
const cat=(...p:Pose[])=>actor('cat',...p), bird=(...p:Pose[])=>actor('bird',...p);
const wing=(...p:Pose[])=>actor('wing',...p), leaf=(...p:Pose[])=>actor('leaf',...p);
const guest=(...p:Pose[])=>actor('guest',...p), item=(...p:Pose[])=>actor('parcel',...p);
export interface EventSpec {id:string;districts?:string[];requiresCompanion?:boolean;site:Place;rarity:Rarity;seconds:number;tracks:Track[];words?:string[];touch?:[string,string];react?:'follow'|'flee'|'hide'|'offscreen';sway?:boolean;sound?:boolean}
const E=(id:string,site:Place,rarity:Rarity,seconds:number,tracks:Track[],extra:Partial<EventSpec>={}):EventSpec=>({id,site,rarity,seconds,tracks,...extra});
export const events:EventSpec[]=[
 E('gatos-em-guarda','trail','incomum',8,[cat([-24,4],[-6,0],[-4,0,5],[-36,9]),cat([22,0],[6,0],[7,0,4],[39,-6])]),
 E('caça-à-borboleta','trail','comum',9,[wing([-12,1,12],[0,-4,19],[26,2,29]),cat([-32,2],[-10,1],[12,0,6],[20,1])]),
 E('cão-e-pardal','trail','incomum',7,[actor('dog',[-35,3],[-18,0],[14,0],[22,0]),bird([-8,0],[0,0],[17,0,18],[37,-2,36])]),
 E('revoada','tree','comum',10,[0,1,2].map(i=>bird([-20+i*12,0,35],[i*8,0,21],[i*8,0,21],[30+i*9,-4,50]))),
 E('travessia-da-lebre','trail','comum',4,[actor('hare',[-38,4],[-15,0,6],[0,0],[19,-4,7],[40,-7])]),
 E('asa-companheira','trail','incomum',14,[wing([0,0,20],[7,0,14],[-5,0,18])],{react:'follow'}),
 E('gato-curioso','trail','incomum',10,[cat([-20,0],[0,0],[0,0],[22,-8])],{react:'follow'}),
 E('sesta-na-varanda','house','comum',19,[cat([0,0],[0,0],[1,0])],{words:['','z z','']}),
 E('pardal-ladrão','house','incomum',9,[bird([-22,0,16],[0,0],[0,0],[24,-4,22]),item([0,0],[0,0],[0,0],[24,-4,19])]),
 E('lebre-assustada','tree','comum',9,[actor('hare',[0,0],[0,0],[8,0,3],[21,0])],{react:'flee'}),
 E('galho-inquieto','tree','incomum',8,[leaf([0,0,30],[2,0,27],[12,0,10])],{sway:true}),
 E('chuva-de-folhas','tree','comum',8,[0,1,2].map(i=>leaf([i*6,0,38+i*3],[8-i*5,0,18],[15+i*4,0,1]))),
 E('vento-leste','trail','comum',5,[0,1,2].map(i=>leaf([-35-i*6,i*3,4],[0,i*3,11],[35+i*5,i*3,5]))),
 E('onda-de-flores','trail','comum',7,[0,1,2].map(i=>actor('flower',[i*7,0],[i*7,0,i%2*3],[i*7+2,0],[i*7,0]))),
 E('luzes-no-musgo','tree','incomum',12,[0,1,2].map(i=>actor('spark',[i*9,0,2],[i*7-4,0,14+i],[i*8+2,0,7]))),
 E('asas-em-roda','trail','comum',9,[wing([-12,0,12],[0,3,18],[13,0,12]),wing([12,0,17],[0,-3,10],[-12,0,17])]),
 E('fruto-maduro','tree','comum',7,[actor('fruit',[0,0,38],[0,0,38],[0,0],[4,0,5],[7,0])]),
 E('fio-de-luz','tree','raro',8,[0,1,2].map(i=>actor('spark',[-22-i*5,0,9],[0,0,16+i*2],[23-i*5,0,25]))),
 E('passos-no-mato','tree','incomum',6,[0,1,2].map(i=>actor('grass',[i*6,0],[i*6+2,0,2],[i*6,0])),{sway:true}),
 E('espelho-da-água','shore','comum',8,[0,1].map(i=>actor('glint',[i*13,0],[i*13+3,0],[i*13+7,0]))),
 E('vulto-entre-troncos','tree','raro',5,[actor('shade',[-17,0],[0,0,3],[21,0])]),
 E('vigia-da-mata','tree','excepcional',10,[actor('shade',[0,0],[0,0],[0,-6])],{react:'hide'}),
 E('olhos-na-moita','tree','raro',7,[actor('eyes',[0,0,8],[1,0,8],[0,0,6])],{react:'hide'}),
 E('sombra-contrária','tree','raro',7,[actor('shadow',[0,0],[-10,0],[-24,0])]),
 E('visitante-distante','tree','raro',12,[actor('guest',[0,0],[0,0],[0,-5])],{react:'hide'}),
 E('encomenda-andarilha','trail','excepcional',20,[item([0,0],[0,0])],{react:'offscreen'}),
 E('árvore-que-responde','tree','raro',8,[bird([-12,0,12],[0,0,23],[12,0,33])],{sway:true,sound:true}),
 E('rastro-sem-dono','tree','raro',8,[0,1,2].map(i=>actor('print',[i*7,i*2],[i*7,i*2]))),
 E('centelha-escondida','tree','excepcional',12,[actor('spark',[0,0,3],[1,0,15],[0,0,4])],{react:'hide'}),
 E('chamado-distante','tree','raro',6,[bird([0,0,23],[8,0,26],[20,0,34])],{sound:true}),
 E('conversa-de-caminho','resident','comum',13,[guest([-22,4],[-6,2],[-6,2],[-22,6])],{words:['Bom dia!','A ponte já secou?','Já dá para passar.']}),
 E('embrulho-caído','resident','comum',9,[item([0,0,12],[3,0],[6,0],[6,0])],{words:['','Ih, meu embrulho!','']}),
 E('atraso-no-encontro','resident','incomum',5,[guest([-32,0],[-3,0],[28,0])],{words:['Já começaram?','Vou correndo!']}),
 E('desacordo','resident','incomum',12,[guest([-14,0],[-6,0],[-12,0],[-23,0])],{words:['Foi por aqui.','Pela ponte, eu vi!','Vamos conferir.']}),
 E('varrer-a-soleira','house','comum',12,[guest([0,0],[4,0],[0,0]),actor('broom',[5,0],[13,0],[6,0],[14,0]),leaf([9,0],[16,0],[21,0])]),
 E('aceno','resident','comum',6,[guest([-18,0],[-9,0],[1,0],[15,0])],{words:['Ei!','Até logo!']}),
 E('testemunha','resident','incomum',10,[actor('eyes',[13,0,4],[13,0,4],[14,0,2])],{words:['Viu aquilo?','Ali, rente ao chão.','Sumiu.']}),
 E('lembrança-recente','resident','incomum',10,[guest([-8,0],[-8,0],[-23,0])],{words:['Você também viu?','Ainda penso nisso.']}),
 E('roda-de-vizinhos','resident','incomum',13,[guest([-28,0],[-7,0],[-7,0],[-26,3]),guest([24,6],[7,6],[7,6],[22,7])],{words:['Chegue mais.','Até amanhã!']}),
 E('busca-no-chão','resident','comum',10,[guest([-14,2],[8,2],[-4,3]),actor('button',[3,5],[3,5])],{words:['Perdi meu botão.','Achei!']}),
 E('devolver-o-pacote','resident','incomum',24,[item([0,0],[0,0])],{touch:['Recolher o embrulho','O morador reconhece o laço. “É o pão da minha irmã! Obrigado.”']}),
 E('seguir-o-coelho','trail','incomum',22,[actor('hare',[-10,0],[0,0],[12,0],[12,0])],{touch:['Seguir o coelho','Junto às raízes, três filhotes esperam. Você deixa a família descansar.']}),
 E('ler-as-pegadas','tree','incomum',22,[0,1,2].map(i=>actor('print',[i*6,i*3],[i*6,i*3])),{touch:['Investigar pegadas','As marcas pequenas cabem dentro das grandes. Dois animais passaram juntos.']}),
 E('caixa-do-eco','trail','raro',24,[item([0,0],[0,0])],{touch:['Examinar a caixa','Dentro há uma concha. Ao aproximá-la do ouvido, você escuta água corrente.']}),
 E('bilhete-dobrado','house','incomum',24,[actor('paper',[0,0],[0,0])],{touch:['Ler o bilhete','“Reguei suas flores enquanto você viajava.” Há uma pétala entre as dobras.']}),
 E('fresta-nas-folhas','tree','raro',22,[actor('grass',[0,0],[2,0],[0,0])],{touch:['Examinar a fresta','Atrás das folhas, uma toca atravessa as raízes. Na outra ponta aparece um focinho.']}),
 E('sino-de-vento','tree','incomum',24,[actor('bell',[0,0,12],[2,0,12],[0,0,12])],{touch:['Tocar o sino','O badalo de madeira soa baixo. Um pássaro responde do outro lado da trilha.'],sound:true}),
 E('pena-de-cobre','trail','raro',24,[leaf([0,0,4],[2,0],[2,0])],{touch:['Guardar a pena','Você guarda a pena cor de cobre entre as recordações desta caminhada.']})
];

