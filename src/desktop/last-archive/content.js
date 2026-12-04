/* Original fiction. No curriculum, telemetry, network or host filesystem access. */
window.LastArchive = { content: (() => {
 const object=(id,kind,x,y,label,extra={})=>({id,kind,x,y,label,...extra});
 const door=(id,x,y,label,to,extra={})=>object(id,'door',x,y,label,{to,...extra});
 const furniture=(kind,x,y)=>object(`${kind}-${x}-${y}`,kind,x,y,'');
 const rooms={
  workshop:{title:'Oficina das Ideias',floor:'tile',size:[1152,768],spawn:[170,640],objects:[
   ...[300,540,780].flatMap(x=>[290,490].map(y=>furniture('desk',x,y))),
   furniture('shelf',130,150),furniture('shelf',980,160),furniture('plant',1020,620),
   object('clock','clock',570,105,'Relógio'),object('lia','lia',380,660,'Lia'),object('rui','rui',850,660,'Rui'),
   object('computer','terminal',780,260,'Computador 17'),object('note','paper',300,260,'Recado de manutenção'),
   door('toHall',1060,390,'Porta da oficina','hall',{lock:'power'}),
   door('toStore',95,390,'Depósito','store'),object('hideWorkshop','locker',980,300,'Armário de limpeza')
  ]},
  store:{title:'Depósito de pequenos consertos',floor:'wood',size:[832,704],spawn:[730,530],objects:[
   door('backWorkshop',755,560,'Oficina','workshop'),furniture('shelf',155,150),furniture('shelf',350,150),furniture('shelf',560,150),
   furniture('crate',250,320),furniture('crate',290,350),furniture('desk',470,440),
   object('flashlight','item',470,405,'Lanterna sem pilha'),object('battery','item',160,300,'Pilha recarregável'),
   object('fuse','item',580,270,'Fusível cerâmico'),object('circuit','panel',100,510,'Quadro de energia'),
   object('circuitNote','paper',370,120,'Esquema de manutenção'),object('pipo','ghost',600,570,'Pipo'),
   object('hideStore','locker',90,260,'Armário vazio')
  ]},
  hall:{title:'Corredor dos trabalhos expostos',floor:'tile',size:[1408,640],spawn:[125,420],objects:[
   door('backHall',80,440,'Oficina','workshop'),door('toArchive',510,115,'Arquivo de projetos','archive'),
   door('toSound',970,115,'Sala de escuta','sound'),door('exit',1320,420,'Saída de emergência','threshold',{lock:'exit'}),
   furniture('bench',350,400),furniture('bench',880,420),furniture('plant',680,170),
   object('hideHall','locker',720,500,'Armário de casacos'),object('poster','paper',360,125,'Cartaz da mostra'),
   object('mirror','mirror',1110,150,'Espelho'),object('forgotten','forgotten',1160,500,'O Esquecido'),
   object('exitPanel','panel',1260,280,'Fechadura de emergência'),object('watcher','watcher',1050,350,'O Observador')
  ]},
  archive:{title:'Arquivo de projetos',floor:'wood',size:[1088,864],spawn:[530,740],objects:[
   door('backArchive',530,780,'Corredor','hall'),
   ...[180,450,750].flatMap(x=>[220,460].map(y=>furniture('shelf',x,y))),
   object('register','paper',180,190,'Livro de presença'),object('photo','item',450,190,'Fotografia rasgada'),
   object('letter','paper',750,190,'Carta nunca enviada'),object('cabinet','panel',930,420,'Gaveta com três discos'),
   object('chalk','item',180,620,'Giz azul'),object('archiveHide','locker',920,650,'Arquivo deslizante'),
   object('secretDoor','door',80,600,'Parede com uma marca azul',{to:'secret',lock:'secret'}),
   object('impostor','lia',650,650,'Lia?')
  ]},
  sound:{title:'Sala de escuta',floor:'wood',size:[960,704],spawn:[470,580],objects:[
   door('backSound',470,630,'Corredor','hall'),furniture('desk',250,250),furniture('desk',650,250),
   object('tape','terminal',250,215,'Gravador de depoimentos'),object('bells','panel',650,215,'Caixa de ressonância'),
   object('soundNote','paper',470,140,'Legenda da partitura'),object('soundHide','locker',100,480,'Cabine acústica'),
   object('silent','silent',750,440,'O Silencioso'),object('pipo2','ghost',320,490,'Pipo')
  ]},
  secret:{title:'A sala que ficou de fora',floor:'wood',size:[768,640],spawn:[630,470],objects:[
   door('backSecret',680,500,'Arquivo','archive'),furniture('desk',330,260),furniture('plant',160,400),
   object('memory','paper',330,225,'Caderno de Nilo'),object('star','item',160,140,'Estrela de papel'),
   object('tea','ghost',480,430,'Pipo'),object('window','mirror',420,110,'Janela para um céu imóvel')
  ]},
  threshold:{title:'O lado de fora da porta',floor:'tile',size:[960,640],spawn:[150,400],objects:[
   furniture('bench',350,440),object('last','terminal',720,300,'Terminal de saída'),object('pipoEnd','ghost',500,370,'Pipo'),
   object('finalNote','paper',340,130,'Placa de saída')
  ]}
 };
 const documents={
  note:['Recado de manutenção','Rui, a lanterna está no depósito. Pilha fora para não vazar. O fusível novo também chegou. Se a porta elétrica emperrar, nada de chutar. Da última vez a porta venceu. — Lia'],
  circuitNote:['Energia de emergência','Antes de ligar: encaixar o FUSÍVEL. Depois conectar, nesta ordem: FONTE → FILTRO → PORTA. Não é preciso tocar em fios reais. Os três seletores são isolados.'],
  poster:['Mostra de projetos • 17 de março','Nilo apresenta: “Um lugar para guardar o que a gente esquece”. Ao lado, alguém escreveu: não era para guardar a gente. Embaixo, três desenhos: LUA, SEMENTE, CASA. “Primeiro sonhar; depois plantar; por fim, voltar.”'],
  register:['Livro de presença','17/03. Lia, Rui, Nilo. O quarto nome foi raspado até furar a folha. No rodapé: gaveta de lembranças — sonho, semente, abrigo. Não use a ordem alfabética; use a ordem do cartaz.'],
  letter:['Carta nunca enviada','Lia, terminei o programa. Queria guardar a voz da minha avó dizendo meu nome. Funcionou. Mas ontem ouvi alguém respirando no arquivo vazio. Hoje ele perguntou se eu também ficaria. Não respondi. — N.'],
  soundNote:['Legenda da partitura','O gravador registra três sinais: GRAVE (uma barra), MÉDIO (duas barras), AGUDO (três barras). Copie a sequência que aparece no visor. Você não precisa ouvir para resolver. Caminhe devagar perto da cabine: há alguém escutando o piso.'],
  memory:['Caderno de Nilo • folha 1','Não estou copiando pessoas. Estou copiando o medo de perdê-las. Cada vez que peço que o programa lembre, ele inventa o que falta. Hoje apareceu um vigia. Ele guarda a porta por dentro. Talvez tenha aprendido isso comigo.\n\nSe alguém encontrar este caderno: meu nome é Nilo. Não sou o Observador. Ainda.'],
  finalNote:['Saída','A seta foi desenhada dos dois lados da placa. Uma aponta para casa. A outra aponta para a mesma casa, vista de costas.']
 };
 const hints={
  power:['A porta depende do quadro no depósito.','Encontre lanterna, pilha e fusível no depósito. Combine a pilha no inventário.','No quadro: usar fusível; Fonte, Filtro, Porta.'],
  seal:['O cartaz e o livro de presença falam da gaveta.','O sonho vem antes de plantar; o abrigo vem depois.','Na gaveta do arquivo: Lua, Semente, Casa.'],
  sound:['Uma segunda peça está na sala de escuta.','Leia a legenda e reproduza o gravador. O visor mostra tudo.','Na caixa de ressonância: Grave, Agudo, Médio, Grave.'],
  exit:['Duas peças alimentam a fechadura do corredor.','Use o selo da gaveta e a fita da sala de escuta na fechadura.','O registro da gaveta diz 0317. Insira os quatro dígitos na fechadura.']
 };
 return {rooms,documents,hints};
})() };
