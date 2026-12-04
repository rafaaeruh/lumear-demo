/* The night shift and the earlier pixel edition have independent checkpoints. */
(()=>{
  const legacy=LastArchive.mount;
  const saveKey='lumear.0317.plantao.1', optionsKey='lumear.0317.opcoes.1';
  const read=key=>{try{return JSON.parse(localStorage.getItem(key))}catch{return null}};
  const fresh=ArchiveCampaign.fresh;
  LastArchive.mount=function(host,exit,active){
    const root=document.createElement('section');root.className='night-shift';
    root.innerHTML='<style>.night-shift{position:relative;flex:1;min-height:0;overflow:hidden;color:#ece8db;background:#192524;font:14px/1.55 Consolas,monospace}.night-shift canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}.night-shift button{background:#101414;color:#f5f1e6;border:1px solid #bfc4bd;padding:8px 12px;font:inherit;cursor:pointer}.night-shift button:focus,.night-shift button:hover{color:black;background:white;outline:2px solid white;outline-offset:2px}.night-sheet{position:absolute;inset:0;display:grid;place-items:center;background:#06100f70;padding:14px}.night-card{width:min(440px,95%);max-height:100%;overflow:auto;box-sizing:border-box;padding:24px;background:#090b0b;color:white;border:1px solid white}.night-card h1{font:normal 30px Georgia;margin:0}.night-card p{white-space:pre-line}.night-card button{margin:4px}.night-caption,.night-action{position:absolute;left:50%;transform:translateX(-50%);background:#101515d9;text-align:center;max-width:90%;pointer-events:none}.night-caption{bottom:49px;padding:0 8px}.night-action{bottom:16px}.night-dot{pointer-events:none;position:absolute;left:50%;top:50%;width:3px;height:3px;border-radius:50%;background:#eee9}.night-controls{position:absolute;top:8px;right:8px}.night-controls button{font-size:12px;padding:4px 8px;background:#111b}.night-shift [hidden]{display:none!important}</style><canvas tabindex="0" aria-label="Explorar a ala de informática"></canvas><i class="night-dot"></i><div class="night-caption" role="status"></div><button class="night-action"></button><nav class="night-controls"></nav><section class="night-sheet"><div class="night-card" role="dialog" aria-modal="true"></div></section>';
    host.append(root);const extraStyle=document.createElement('style');extraStyle.textContent='.night-card{width:min(520px,95%)}.night-sheet[data-ending="dawn"]{background:linear-gradient(#55768dcc,#e2b778e8)}.night-sheet[data-ending="forget"]{background:linear-gradient(#111a22e8,#3b4148f2)}.night-sheet[data-ending="next"]{background:radial-gradient(circle,#14342de8,#020504fa)}';root.append(extraStyle);
    const canvas=root.querySelector('canvas'),sheet=root.querySelector('.night-sheet'),card=sheet.firstElementChild,cap=root.querySelector('.night-caption'),action=root.querySelector('.night-action'),controls=root.querySelector('nav');
    const defaults={quality:'Baixo',music:2,fx:3,soft:true,bob:!matchMedia('(prefers-reduced-motion: reduce)').matches,lightFX:false,
      fpsCap:30,resolution:'75%',shadows:'Perfil',texture:'Perfil',effects:'Perfil',distance:'Curta',fps:false,diagnostic:false};
    const opts=Object.assign({},defaults,read(optionsKey));
    opts.quality=({Baixa:'Baixo',Média:'Médio',Alta:'Alto'})[opts.quality]||opts.quality;
    const budget=new ArchiveBudget(),view={},noiseBuffers=new Map();
    const monitor=document.createElement('output');monitor.style.cssText='position:absolute;bottom:8px;left:8px;background:#080b0ce8;color:white;font:12px/1.45 monospace;white-space:pre-line;padding:5px;pointer-events:none';
    monitor.hidden=true;root.append(monitor);let nextReport=0,voices=0,loading=false,lost=false;
    function resetBudget(){budget.reset();if(opts.quality!=='Automático')budget.level=2*ArchiveBudget.modes.indexOf(opts.quality)+1}
    resetBudget();
    const old=LastArchive.read();if(!read(optionsKey)&&old){opts.music=Math.round(old.settings.music/20);opts.fx=Math.round(old.settings.effects/20);opts.soft=old.settings.reduced}
    let p=fresh(),world,playing=false,started=false,disposed=false,frame=0,previous=0,lastSaved=0,padX=0,padY=0,padTime=0,run=false,drag=null,selected=null,closeLayer=null,captionEnd=0,legacyGame=null;
    let ac,mix,hum,ambient,sourceGain,phase=0,foot=0;
    const keys=new Set(),abort=new AbortController(),on=(target,type,fn,options={})=>target.addEventListener(type,fn,{...options,signal:abort.signal});
    function persist(key,data){try{localStorage.setItem(key,JSON.stringify(data))}catch{caption('Armazenamento indisponível neste navegador.',9)}}
    function caption(s,t=4){cap.textContent=s;captionEnd=performance.now()+t*1000}
    function save(){if(started&&!disposed)persist(saveKey,p)}
    function clear(){keys.clear();padX=padY=0;run=false;drag=null}
    function sound(){if(!ac){try{ac=new AudioContext();mix=ac.createGain();mix.connect(ac.destination);ambient=ac.createGain();ambient.connect(ac.destination);hum=ac.createOscillator();hum.frequency.value=59.8;sourceGain=ac.createGain();sourceGain.gain.value=.014;hum.connect(sourceGain).connect(ambient);hum.start()}catch{return}}if(ac.state==='suspended')ac.resume().catch(()=>{});volumes()}
    function volumes(){if(ac){mix.gain.value=opts.fx/5;ambient.gain.value=opts.music/5}}
    function cue(freq,duration,level,x=p.x,z=p.z,noise=false){
      if(!ac)return;
      if(!ac||ac.state==='closed'||voices>=8)return;voices++;const dist=Math.hypot(x-p.x,z-p.z),other=(p.z>8)!==(z>8),filter=ac.createBiquadFilter(),g=ac.createGain(),pan=ac.createStereoPanner();
      let src;if(noise){let b=noiseBuffers.get(duration);if(!b){b=ac.createBuffer(1,Math.ceil(ac.sampleRate*duration),ac.sampleRate);const data=b.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;noiseBuffers.set(duration,b)}src=ac.createBufferSource();src.buffer=b}else{src=ac.createOscillator();src.type='triangle';src.frequency.value=freq}
      filter.frequency.value=other&&!p.door?320:noise?freq:2400;pan.pan.value=Math.max(-1,Math.min(1,((x-p.x)*Math.cos(p.yaw)-(z-p.z)*Math.sin(p.yaw))/Math.max(1,dist)));
      g.gain.setValueAtTime(.0001,ac.currentTime);g.gain.linearRampToValueAtTime(level*(opts.soft?.65:1)/(1+.13*dist),ac.currentTime+.018);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+duration);
      src.connect(filter).connect(g).connect(pan).connect(mix);src.start();src.stop(ac.currentTime+duration);src.onended=()=>{voices--;src.disconnect();filter.disconnect();g.disconnect();pan.disconnect()}
    }
    function btn(label,fn,parent=card){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;parent.append(b);return b}
    function panel(title,text,buttons,back){
      clear();playing=false;releaseMouse();cancelAnimationFrame(frame);frame=0;monitor.hidden=true;sheet.hidden=false;controls.hidden=true;action.hidden=true;closeLayer=back;cap.hidden=true;card.replaceChildren();card.setAttribute('aria-label',title);const h=document.createElement('h1'),paragraph=document.createElement('p');h.textContent=title;paragraph.textContent=text;card.append(h,paragraph);
      buttons.forEach(([l,f])=>btn(l,f));card.querySelector('button')?.focus();
      if(ac)ac.suspend().catch(()=>{});
    }
    function resume(){if(!world||lost)return;budget.last=0;budget.deadline=0;clear();sound();sheet.hidden=true;action.textContent="";controls.hidden=false;playing=true;cap.hidden=false;canvas.focus();if(mouseCamera)captureMouse();previous=performance.now();if(!frame)frame=requestAnimationFrame(tick)}
    function options(back,advanced=false){
      const presets=['Automático',...ArchiveBudget.modes],levels=['Perfil',...ArchiveBudget.modes];
      const rows=advanced?[
        ['Resolução interna','resolution',['Adaptativa','75%','100%']],['Limite de FPS','fpsCap',[30,60,0]],['Sombras','shadows',levels],
        ['Texturas','texture',levels],['Efeitos','effects',levels],['Alcance','distance',['Perfil','Curta','Longa']],
        ['Mostrar FPS','fps',[false,true]],['Diagnóstico','diagnostic',[false,true]]
      ]:[['Qualidade gráfica','quality',presets],['Música e ambiência','music',[0,1,2,3,4,5]],['Efeitos sonoros','fx',[0,1,2,3,4,5]],
        ['Redução de sustos','soft',[true,false]],['Oscilação da câmera','bob',[true,false]],['Variação de luz','lightFX',[false,true]]];
      const buttons=rows.map(([name,key,values],index)=>{
        const value=opts[key],label=key==='fpsCap'&&value===0?'Ilimitado':typeof value==='boolean'?(value?'Sim':'Não'):String(value);
        return [name+' · '+label,()=>{opts[key]=values[(values.indexOf(value)+1)%values.length];if(key==='quality'||key==='fpsCap')resetBudget();persist(optionsKey,opts);volumes();options(back,advanced);card.querySelectorAll('button')[index].focus()}]
      });
      if(!advanced)buttons.push(['Gráficos avançados',()=>options(back,true)]);
      buttons.push(['Restaurar padrão',()=>{Object.assign(opts,defaults);persist(optionsKey,opts);resetBudget();volumes();options(back,advanced)}]);
      const leave=advanced?()=>options(back):back;buttons.push(['Voltar',leave]);
      panel(advanced?'Gráficos avançados':'Configurações',advanced?'Perfil acompanha a qualidade gráfica. A resolução altera somente a imagem 3D.':'O modo automático mede os quadros durante a exploração.',buttons,leave)
    }
    function help(back){panel('Controles','W/S ou ↑/↓ para andar. A/D para deslocar de lado. Clique uma vez na cena e mova o mouse para olhar. Esc libera o cursor e pausa. As setas ←/→ também giram a câmera. Shift corre, F alterna a lanterna e E/Enter interage. Esc pausa.\n\nNo controle, empurre o analógico para andar e vire com esquerda/direita. Confirmar usa o objeto indicado. Direito alterna a corrida. Teclado abre a caderneta e a lanterna.\n\nNo toque, arraste para olhar e segure Andar para avançar.',[['Voltar',back]],back)}
    function quit(){save();dispose();exit()}
    function title(){
      delete sheet.dataset.ending;
      const stored=read(saveKey);
      panel('03:17','O ÚLTIMO ARQUIVO\nPlantão do Bloco B',[
        ...(stored?.v>=1?[['Continuar plantão',()=>start(stored)]]:[]),
        ['Novo plantão',()=>panel('Depois da última aula','Você ficou na escola para terminar um trabalho. Ouvem-se três batidas na porta da oficina. Você bate duas vezes de volta. Do outro lado, alguém imita as duas batidas.\n\nSalve seu trabalho no computador 17 e procure a saída.\n\nTerror psicológico com sons distantes e isolamento. O modo reduzido vem ligado. Começar substitui o checkpoint deste plantão.',[['Começar',()=>start(fresh())],['Configurações',()=>options(title)],['Voltar',title]],title)],
        ['Controles',()=>help(title)],['Configurações',()=>options(title)],['Arquivo da edição anterior',()=>{dispose();legacyGame=legacy(host,exit,active)}],['Sair para o Lumear OS',quit]],quit)
    }
    async function start(data){
      if(loading||lost)return;loading=true;panel('Plantão do Bloco B','Abrindo a oficina…',[['Sair',quit]],quit);
      try{world??=await loadArchiveSchool(canvas);loading=false;if(disposed){world.dispose();return}if(lost)return}catch{loading=false;if(disposed)return;panel('Renderização indisponível','Esta região precisa de WebGL. A edição anterior pode ser aberta neste computador.',[['Voltar',title],['Sair',quit]],title);return}
      delete sheet.dataset.ending;p=ArchiveCampaign.migrate(data);started=true;save();resume();caption(p.flags.legacyEndingMigrated?'O antigo fim do plantão foi migrado para o Capítulo II. A história continua.':p.stage===0?'Falta salvar a atividade na estação 17. Clique na cena para usar o mouse.':'Checkpoint recuperado · Capítulo '+(p.chapter+1)+'.',6)
    }
    function pause(){save();panel('Pausa','Plantão do Bloco B',[['Retomar',resume],['Caderneta',notebook],['Configurações',()=>options(pause)],['Controles',()=>help(pause)],['Salvar e sair',quit]],resume)}
    function objective(){
      const has=id=>ArchiveCampaign.has(p,id);
      if(p.stage===7)return has('fusível cerâmico')?'Encaixe o fusível no quadro da manutenção.':'Pegue o fusível no armário da manutenção.';
      if(p.stage===10)return p.flags.record?'Pegue a fita sem etiqueta no arquivo.':'Abra a pasta de Nilo no arquivo com o cartão.';
      if(p.stage===12){
        if(!has('fragmento voz'))return 'Busque o pedaço da voz na biblioteca.';
        if(!has('fragmento silêncio'))return 'Busque o silêncio no arquivo escolar.';
        return 'Busque a despedida na manutenção.';
      }
      if(p.stage===13)return p.flags.coolant?'Na porta dos servidores, digite a hora do relógio: 0, 3, 1, 7.':'Ligue a bomba de refrigeração na manutenção.';
      if(p.stage===16){
        const consoles=['Voz','Silêncio','Despedida'];
        if(p.flags.protocol==='release')return 'Na sala dos servidores, ative o console '+consoles[p.nodes.length]+'.';
        if(p.flags.protocol==='shutdown')return 'Desligue o console '+consoles.find(name=>!p.nodes.includes(name))+' na sala dos servidores.';
        return 'Volte à estação 17 para gravar sua voz.';
      }
      return ArchiveCampaign.objectives[p.stage]||'Encontre a saída.';
    }
    const recap = [
      'Você ficou na escola para entregar um trabalho. Ao salvar, encontrou um programa de Nilo.',
      'A fita guarda a voz da avó de Nilo. Depois da última fala há treze segundos de silêncio. Agora o relógio da escola está preso nesse minuto.',
      'A saída leva de volta ao corredor. Você precisa ligar a energia e descobrir por que o programa mantém a escola aberta.',
      'Nilo sentia falta da avó. Ele guardou a voz dela numa fita. Quando faltava um pedaço, o programa inventava o que vinha depois.',
      'O Observador nasceu desse programa. Ele tenta guardar até as pessoas. Se ele ouvir seus passos, caminhe devagar. Se ele vir você, vire uma esquina e procure um armário.',
      'O programa ouviu sua voz no telefone e tentou guardar você também. Agora você pode mostrar onde a fita termina, cortar a energia ou deixar que ele grave sua voz.'
    ];
    function notebook(){const inv=p.inventory.length?p.inventory.join(' · '):'vazio',docs=p.documents.length?p.documents.join(' · '):'nenhum';panel('Caderneta','Capítulo '+(p.chapter+1)+' · '+ArchiveCampaign.chapters[p.chapter]+'\n\n'+recap[p.chapter]+'\n\nOBJETIVO\n'+objective()+'\n\nINVENTÁRIO\n'+inv+'\n\nREGISTROS\n'+docs+'\n\nTreze segundos: '+(p.choice==='intervalo'?'silêncio preservado':p.choice==='ramal'?'ramal liberado':'decisão pendente')+'.',[['Lanterna · '+(p.lamp?'acesa':'apagada'),()=>{p.lamp=!p.lamp;save();resume()}],['Fechar',resume]],resume)}
    function advance(n,spawn){const chapter=p.chapter;ArchiveCampaign.advance(p,n,spawn);if(p.chapter!==chapter&&!spawn)p.checkpoint={x:p.x,z:p.z,yaw:p.yaw,stage:p.stage};save()}
    function page(t,s,actions=[['Guardar',resume]],back=resume){panel(t,s,actions,back)}
    function take(id,label=id){ArchiveCampaign.take(p,id);caption(label+' foi guardado.');save()}
    function addDocument(id){ArchiveCampaign.doc(p,id);save()}
    function puzzle(title,clue,choices,answer,done){
      const picked=[];
      function draw(message=''){
        const progress=picked.length?'Você já marcou: '+picked.join(' → '):'Escolha por onde começar.';
        const text=[clue,progress,'Passo '+(picked.length+1)+' de '+answer.length+'.',message].filter(Boolean).join('\n\n');
        const buttons=choices.map(value=>[value,()=>{
          if(value!==answer[picked.length]){
            draw('Essa opção não encaixou. Releia a pista ou peça ajuda abaixo.');
            return;
          }
          picked.push(value);
          if(picked.length===answer.length)done();
          else draw();
        }]);
        buttons.push(['Mostrar o próximo passo',()=>page(title,'Agora escolha “'+answer[picked.length]+'”.',[['Voltar ao enigma',()=>draw()]],()=>draw())]);
        buttons.push(['Fechar',resume]);
        page(title,text,buttons);
      }
      draw();
    }
    function travel(x,z,yaw,title){p.x=x;p.z=z;p.yaw=yaw;p.hidden=false;if(title.startsWith('Capítulo'))p.checkpoint={x,z,yaw,stage:p.stage};save();caption(title,5);resume()}
    function interact(){
      if(p.hidden){p.hidden=false;save();return}if(!selected)return;
      const id=selected.id;
      if(id==='door'){p.door=!p.door;cue(145,.43,.11,7.7,8,true);save();return}
      if(id==='switch'){p.power=!p.power;cue(840,.06,.08);save();return}
      if(['hide','lockerA','lockerB'].includes(id)){p.hidden=true;save();caption('Escondido. Interagir para sair.');return}
      if(id==='pc'){
        if(p.stage===0){page('Atividade 17','O arquivo já tem o seu nome. Na linha de baixo, alguém deixou um programa aberto. O cursor pisca depois de uma pergunta incompleta.',[['Salvar e abrir 03_17.exe',()=>{advance(1);page('Você também ficou para trás?','Surge uma frase na tela: “Aqui é Nilo. Guardei uma fita com a voz da minha avó. Se ela ligar, lembre que você está ouvindo uma gravação.”\n\nNo canto do vídeo aparece uma gaveta de madeira. É a mesa junto à lousa.')}],['Fechar',resume]]);return}
        if(p.stage===4){page('Restauração de intervalo','A gravação de Nilo tem duas vozes. Durante treze segundos nenhuma fala. Depois da pausa, o telefone usa a sua voz para dizer “ainda estou aqui”. Você estava de boca fechada. Quer guardar a pausa ou deixar a ligação aberta?',[['Preservar o silêncio',()=>ending('intervalo')],['Liberar o ramal',()=>ending('ramal')],['Pensar mais',resume]]);return}
        if(p.stage===16&&p.flags.protocol==='preserve'){ArchiveCampaign.recordVoice(p);return badEnding()}
        return page('Estação 17',objective())
      }
      if(id==='drawer'){p.drawer=!p.drawer;save();cue(430,.35,.1,p.x,p.z,true);if(!p.drawer)return;if(p.stage===1){advance(2);page('Ficha de devolução','17 de março · Nilo\n\n“Minha avó sempre esperava eu desligar primeiro. Sobrou um intervalo no fim da fita. Guardei também.”\n\nNo verso, um ramal da secretaria. Você ainda está lendo quando ele começa a tocar.',[['Guardar a ficha',()=>{resume();cue(469,.9,.17,13.7,9.35);caption('Telefone na galeria, à direita da porta.',6)}]])}else page('Gaveta de madeira',p.stage===0?'Fichas de empréstimo, um clipe torto e um envelope com o número 17.':'O clipe ficou com o formato da dobra da ficha.');return}
      if(id==='phone'){if(p.stage===2){advance(3);page('Ramal 04','“Aqui é da secretaria. Antes de fechar, olha quem ficou no livro?”\n\nA voz parece cansada. Você diz que sim. Ela diz que sim na mesma hora, com a sua voz. A ligação cai.\n\nO livro fica depois da curva, na outra ponta da galeria.')}else page('Ramal 04',p.stage<2?'Linha ocupada. Um tom longo, depois outro.':'Agora você ouve apenas a chuva.');return}
      if(id==='log'){
        if(p.stage===3)return page('Livro de plantão','21h46 · Nilo deixou a fita na estação 17.\n03h17 · Devolvido: um intervalo. Destinatário: ____\n\nHá duas marcas de pressão sob o papel. Que parte da fita ele pediu para guardar?',[['A primeira palavra',()=>page('Papel carbono','A marca começa onde a última palavra acaba. A ficha da gaveta menciona o que veio depois.',[['Reler',interact],['Fechar',resume]])],['A pausa depois da despedida',()=>{p.power=false;advance(4);page('A segunda via','O carbono revela a letra de Nilo. “Se houver alguém ouvindo o silêncio, pergunte se quer ir embora.”\n\nDo laboratório chega a luz verde da estação 17.')}],['Fechar',resume]]);
        page('Livro de plantão',p.stage<3?'Toda saída de equipamento exige uma segunda via. O carbono está gasto.':'O nome de Nilo ainda está legível.')
      }
      if(id==='clockHall'||id==='exit'){
        if(p.stage===5){advance(6);return page('Capítulo II · Os treze segundos','A saída devolve você à mesma galeria. Todos os relógios marcam 03:17. No vidro, o seu reflexo continua olhando por um instante depois que você se move.\n\nA porta da biblioteca agora está entreaberta.',[['Entrar na ala administrativa',()=>{advance(7);travel(18.8,10,-Math.PI/2,'Capítulo III · Procure a manutenção.')}],['Investigar a galeria',resume]])}
        if(id==='exit'&&p.stage===17)return dawnEnding();
        if(id==='exit'&&p.stage===18)return forgetEnding();
        return page(id==='exit'?'Saída principal':'Relógio da galeria',p.stage<5?'Ainda há chuva do outro lado.':'03:17. O mecanismo funciona, mas o minuto não termina.')
      }
      if(id==='schoolDoor'){
        if(p.stage<6)return page('Biblioteca','ATENDIMENTO ENCERRADO. A maçaneta não cede.');
        if(p.stage===6)advance(7);return travel(18.8,10,-Math.PI/2,'Capítulo III · A escola que não dorme')
      }
      if(id==='returnDoor')return travel(-.2,9.1,Math.PI/2,'Galeria do Bloco B');
      if(id==='fuse'){
        if(p.flags.fuseFound)return page('Armário de manutenção','O encaixe vazio ainda desenha a poeira ao redor do fusível.');
        p.flags.fuseFound=true;take('fusível cerâmico');return page('Fusível cerâmico','Uma etiqueta diz: “Circuito de emergência · não usar no servidor”.')
      }
      if(id==='breaker'){
        if(p.stage<7)return page('Quadro geral','O circuito principal ainda responde.');
        if(!ArchiveCampaign.has(p,'fusível cerâmico'))return page('Quadro de emergência','Falta o fusível do armário de manutenção.');
        return puzzle('Restaurar energia','A etiqueta mostra o caminho da energia. Ela sai da fonte, passa pelo corredor e chega ao arquivo.',['Fonte','Corredor','Arquivo'],['Fonte','Corredor','Arquivo'],()=>{p.inventory=p.inventory.filter(x=>x!=='fusível cerâmico');p.flags.emergency=true;p.power=true;advance(8);page('Circuito restaurado','Luzes acendem uma sala por vez. Na biblioteca, um catálogo elétrico imprime sozinho: NILO · 17/03.\n\nNo fim do corredor, uma porta fecha devagar.')})
      }
      if(id==='catalog'){
        if(p.stage<8)return page('Catálogo','As fichas estão em branco.');
        return puzzle('Catálogo da biblioteca','A bibliotecária deixou um lembrete: procure pelo dia da visita, depois pelo nome do aluno. Por último, consulte o ramal (o número do telefone).',['Nome','Data','Ramal'],['Data','Nome','Ramal'],()=>{take('referência 0317');addDocument('cartão do catálogo');advance(9);page('Referência cruzada','17/03 · Nilo A. · projeto de memória de voz · prontuário no Arquivo Escolar.\n\nNo verso, a letra da avó: “Lembrar não é impedir que o dia termine.”')})
      }
      if(id==='photo'){
        addDocument('fotografia da mostra');take('fotografia');return page('Fotografia da mostra','Nilo, dois colegas e sua avó diante da estação 17. Nilo olha para ela; a câmera registrou a cadeira vazia meses depois, por cima da mesma imagem.')
      }
      if(id==='secretaryPc'){
        if(p.stage<9)return page('Terminal da secretaria','SEM CHAMADAS PENDENTES.');
        const answer=p.choice==='ramal'?['Ramal 04','13 segundos','21:46']:['21:46','13 segundos','Ramal 04'];
        return puzzle('Autorização da secretaria',p.choice==='ramal'?'A ligação ficou aberta. Marque o ramal, a duração da pausa e a hora da chamada.':'Você guardou o silêncio. Marque a hora da chamada, a duração da pausa e o ramal.',['21:46','13 segundos','Ramal 04'],answer,()=>{take('cartão de Nilo');p.flags.secretary=true;advance(10);page('Acesso concedido',p.choice==='ramal'?'O ramal liberado completa a autenticação. Sua própria voz diz: “Eu lembro de você.”':'Os treze segundos preservados ocupam o campo de senha. O terminal aceita o silêncio como resposta.')})
      }
      if(id==='card'){if(!p.flags.secretary)return page('Gaveta da secretaria','Um cartão está preso sob o fecho eletrônico.');take('cartão de Nilo');return page('Cartão escolar','A fotografia perdeu o rosto, mas o nome NILO ainda está gravado.')}
      if(id==='archive'){
        if(!ArchiveCampaign.has(p,'cartão de Nilo'))return page('Arquivo escolar','O leitor exige autorização da secretaria.');
        addDocument('prontuário de Nilo');p.flags.record=true;return page('Prontuário 0317','Nilo faltou depois da morte da avó, voltou para terminar a mostra e pediu acesso noturno ao laboratório.\n\nA última anotação não é disciplinar: “Ele não quer copiar uma pessoa. Quer que a despedida pare de desaparecer.”')
      }
      if(id==='tape'){
        if(!p.flags.record)return page('Caixa sem etiqueta','A caixa pertence ao prontuário 0317.');
        take('fita de treze segundos');advance(11);return page('Fita original','Duas vozes, uma pausa e o clique de alguém que esperou o outro desligar.')
      }
      if(id==='notebook'){
        addDocument('caderno de Nilo');return page('Caderno de Nilo','“Ensinei o programa a completar falhas. Quando a voz dela acabou, ele usou a minha. Quando a minha falhou, inventou alguém que vigiasse tudo.\n\nO Observador não é minha avó. É o medo de que qualquer fim seja perda.”')
      }
      if(id==='listener'){
        if(!ArchiveCampaign.has(p,'fita de treze segundos'))return page('Mesa de escuta','O toca-fitas está vazio.');
        return puzzle('Reconstruir a gravação','Monte a conversa como ela aconteceu. Primeiro alguém fala. Há uma pausa. Só então vem o adeus.',['Voz','Silêncio','Despedida'],['Voz','Silêncio','Despedida'],()=>{addDocument('gravação da avó');advance(12);page('A última gravação','Avó: “Você não precisa me guardar acordada.”\n\nTreze segundos de respiração e chuva.\n\nNilo, muito baixo: “Eu sei. Só ainda não aprendi como.”\n\nO programa confundiu essa pausa com uma tarefa sem fim.')})
      }
      if(['voice','silence','farewell'].includes(id)){
        if(p.stage<12)return page('Ruído residual','O terminal repete um pedaço sem contexto.');
        const names={voice:'fragmento voz',silence:'fragmento silêncio',farewell:'fragmento despedida'},name=names[id];
        if(ArchiveCampaign.has(p,name))return page('Fragmento recuperado','O sinal agora está na caderneta.');
        take(name);if(['fragmento voz','fragmento silêncio','fragmento despedida'].every(x=>ArchiveCampaign.has(p,x))){advance(13);page('Capítulo V · O Observador','Os três fragmentos formam uma instrução: uma voz pode ser lembrada, um silêncio pode existir e uma despedida pode terminar.\n\nA figura no corredor abandona a porta do núcleo. Agora ela procura você.')}return
      }
      if(id==='coolant'){
        if(p.stage<13)return page('Bomba de refrigeração','A pressão está baixa, mas estável.');
        return puzzle('Refrigeração do servidor','Siga as setas no cano. A água entra, passa pela válvula de alívio e volta pelo retorno.',['Entrada','Retorno','Alívio'],['Entrada','Alívio','Retorno'],()=>{p.flags.coolant=true;page('Fluxo restaurado','O servidor reduz o ruído. Pela primeira vez, você escuta passos que não são uma gravação.')})
      }
      if(id==='coreDoor'){
        if(p.stage<13)return page('Servidores','A porta não reconhece você.');
        if(!p.flags.coolant||!ArchiveCampaign.has(p,'cartão de Nilo'))return page('Três travas','Faltam refrigeração estável e o cartão de Nilo.');
        return puzzle('Código do núcleo','A senha tem quatro números. Copie a hora que aparece no relógio parado: 03:17.',['0','1','2','3','7'],['0','3','1','7'],()=>{advance(14);page('Acesso ao núcleo','A porta destrava. Lá dentro, três telas acendem em fila. Atrás de você, uma sola de sapato arrasta no chão. Entre e examine o computador central.',[['Entrar',resume]])})
      }
      if(id==='core'){
        if(p.stage<14)return page('Núcleo 03_17','PROCESSO DE PRESERVAÇÃO ATIVO.');
        if(p.stage===14||p.stage===15){advance(15);return page('Capítulo VI · 03:18','Nilo aparece no monitor como sucessivas versões incompletas. Nenhuma pede para viver para sempre. Todas pedem que a última conversa não seja substituída.\n\nO programa pergunta: “Se eu deixar terminar, ainda aconteceu?”',[['Guardar a fita e libertar as pessoas',()=>{if(!ArchiveCampaign.beginProtocol(p,'release'))return page('Contradição incompleta','Para salvar a fita, encontre o que falta: '+ArchiveCampaign.finalEvidence.filter(id=>!p.documents.includes(id)).map(id=>({'fotografia da mostra':'foto caída na biblioteca','prontuário de Nilo':'pasta de Nilo no arquivo','caderno de Nilo':'caderno sob a mesa de escuta','gravação da avó':'gravação no toca-fitas'})[id]).join(', ')+'.',[['Voltar e investigar',resume],['Desligar mesmo assim',()=>{ArchiveCampaign.beginProtocol(p,'shutdown');save();resume()}]]);save();resume()}],['Desligar tudo e apagar as gravações',()=>{ArchiveCampaign.beginProtocol(p,'shutdown');save();resume()}],['Deixar o programa guardar minha voz',()=>{ArchiveCampaign.beginProtocol(p,'preserve');ArchiveCampaign.checkpoint(p,8.7,6.72,.68);save();page('Registro aberto','A estação 17 aguarda você no laboratório.',[['Ir à estação 17',resume]])}]])}
        return page('Núcleo 03_17',objective())
      }
      if(['nodeVoice','nodeSilence','nodeFarewell'].includes(id)&&p.stage===16){
        const value={nodeVoice:'Voz',nodeSilence:'Silêncio',nodeFarewell:'Despedida'}[id];
        if(p.flags.protocol==='shutdown'){const result=ArchiveCampaign.activateConsole(p,value);save();if(result.complete){p.observer.state='dormant';page('Sistema interrompido','Os monitores apagam antes que Nilo consiga terminar a frase. A porta principal destrava. Você pode sair, mas nenhuma gravação sobreviveu.',[['Correr para a saída',()=>travel(12.8,9.1,Math.PI/2,'A bateria de emergência está acabando.')]])}else caption('Console '+value+' desligado.');return}
        if(p.flags.protocol==='release'){
          const result=ArchiveCampaign.activateConsole(p,value);save();if(result.reset){caption('A ordem se desfez. Comece pela voz.',5);return}
          if(result.complete){p.observer.state='dormant';p.power=true;page('03:18','A despedida termina. O Observador para diante do núcleo, tira do bolso um crachá sem rosto e o deixa no chão.\n\nNo telefone, Nilo escuta a avó dizer “boa noite” sem que o programa invente outra palavra. O ponteiro avança.',[['Voltar à saída',()=>travel(12.8,9.1,Math.PI/2,'A luz antes do amanhecer entra pelas janelas.')]])}else caption(value+' reconhecido.');return
        }
      }
    }
    function ending(choice){p.choice=choice;advance(5);page('Capítulo II · Os treze segundos',choice==='intervalo'?'Você preserva a pausa. O programa aprende que ausência também pode fazer parte de uma lembrança. No restante da noite, o Observador demora mais para investigar sons baixos.\n\nEntão todas as luzes piscam treze vezes. A porta de saída devolve você ao mesmo corredor. 03:17 não muda.':'Você libera o ramal. A linha da secretaria passa a autenticar terminais, mas sua voz fica disponível ao programa. No restante da noite, telefones antecipam suas palavras.\n\nA porta de saída devolve você ao mesmo corredor. 03:17 não muda.',[['Investigar a saída',resume],['Salvar e sair',quit]])}
    function credits(kind,title,text){p.ending=kind;save();sheet.dataset.ending=kind;panel(title,text+'\n\nCRÉDITOS\nConcepção, roteiro, arte procedural e programação · Lumear\nThree.js · licença MIT\n\nObrigado por chegar até 03:18.',[['Rever epílogo',()=>credits(kind,title,text)],['Novo plantão',()=>start(fresh())],['Voltar ao título',title],['Sair para o Lumear OS',quit]],title)}
    function dawnEnding(){credits('dawn','Amanhecer','A porta abre para o pátio real. O céu clareia sobre uma escola comum.\n\nDias depois, Nilo recebe a fita original e uma cópia que termina onde deve. Ele não recupera tudo — recupera o direito de lembrar sem continuar preso àquela noite. Na estação 17, o arquivo 03_17.exe agora contém somente treze segundos de chuva.\n\nFINAL VERDADEIRO · AMANHECER')}
    function forgetEnding(){credits('forget','Esquecimento','Você sai antes que o último monitor apague. À luz da manhã, os documentos estão vazios e ninguém reconhece o nome de Nilo.\n\nVocê sobreviveu porque encerrou o programa, mas destruiu junto a diferença entre a lembrança real e o que ele inventou. Às 03:18, o telefone toca uma única vez. Não há voz do outro lado.\n\nFINAL ALTERNATIVO · ESQUECIMENTO')}
    function badEnding(){p.ending='next';save();credits('next','O próximo estudante','Você diz seu nome. O programa guarda o tom, a hesitação e o ruído depois da última sílaba. A porta nunca volta a reconhecer você.\n\nAlgum tempo depois, outro estudante fica para terminar uma atividade. Na estação 17 há um arquivo criado amanhã. O telefone toca com a sua voz: “Antes de fechar, olha quem ficou no livro?”\n\nFINAL RUIM · O PRÓXIMO ESTUDANTE')}
    function dispose(){if(disposed)return;save();disposed=true;releaseMouse();cancelAnimationFrame(frame);abort.abort();world?.dispose();noiseBuffers.clear();ac?.close().catch(()=>{});clear();if(window.lumearArchive===bridge)delete window.lumearArchive;root.remove()}
    const bridge={get loading(){return loading},get active(){return !disposed&&active()},get playing(){return playing},get scope(){return sheet},input(v){padTime=performance.now();padX=v.x;padY=v.y;if(v.back||v.menu)pause();else if(v.inventory)notebook();else if(v.confirm)interact();else if(v.run)run=!run},back(){if(playing)pause();else closeLayer?.()},release:clear};
    window.lumearArchive=bridge;
    on(document,'keydown',e=>{
      if(!active())return;
      if(loading&&['Enter',' '].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();return}
      if(!playing){if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closeLayer?.()}else if(e.key==='Tab'){const list=[...card.querySelectorAll('button')];e.preventDefault();list[(list.indexOf(document.activeElement)+(e.shiftKey?-1:1)+list.length)%list.length]?.focus()}return}
      const k=e.key.toLowerCase();if(!['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift','e','enter','escape','tab','f',...Object.values(old?.settings?.keys||{}).map(k=>k.toLowerCase())].includes(k))return;
      e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;keys.add(k);
      const bindings=old?.settings?.keys||{};
      if(k==='escape')pause();else if(['tab',bindings.inventory?.toLowerCase()].includes(k))notebook();else if(['enter','e',bindings.interact?.toLowerCase()].includes(k))interact();else if(['f',bindings.lamp?.toLowerCase()].includes(k)){p.lamp=!p.lamp;save()}
    },true);
    on(document,'keyup',e=>keys.delete(e.key.toLowerCase()),true);
    let locked=false,freeLook=false,mouseCamera=false;
    function releaseMouse(){
      locked=false;freeLook=false;
      if(document.pointerLockElement===canvas)document.exitPointerLock();
    }
    function turn(dx,dy){
      p.yaw-=dx*.003;
      p.pitch=Math.max(-.82,Math.min(.75,p.pitch-dy*.003));
    }
    function mouseFallback(){if(playing&&!disposed){freeLook=true;caption('Mova o mouse para olhar. As setas também giram a câmera.')}} 
    function captureMouse(){
      freeLook=true;
      try{if(canvas.requestPointerLock)canvas.requestPointerLock()?.catch(mouseFallback);else mouseFallback()}catch{mouseFallback()}
    }
    on(canvas,'pointerdown',e=>{
      if(!playing||e.button!==0)return;
      if(e.pointerType==='mouse'){
        if(!e.isTrusted)return;
        if(document.pointerLockElement===canvas){interact();return}
        mouseCamera=true;captureMouse();
        return
      }
      mouseCamera=false;drag=[e.clientX,e.clientY];if(e.isTrusted)canvas.setPointerCapture(e.pointerId)
    });
    on(document,'pointerlockchange',()=>{
      if(document.pointerLockElement===canvas){
        if(!playing||disposed){releaseMouse();return}
        locked=true;freeLook=false
      }else if(locked){locked=false;if(playing)pause()}
    });
    on(document,'pointerlockerror',mouseFallback);
    on(document,'mousemove',e=>{if(playing&&document.pointerLockElement===canvas)turn(e.movementX,e.movementY)});
    on(canvas,'pointermove',e=>{
      if(!playing)return;
      if(e.pointerType==='mouse'){if(freeLook&&!locked)turn(e.movementX,e.movementY);return}
      if(drag){turn(e.clientX-drag[0],e.clientY-drag[1]);drag=[e.clientX,e.clientY]}
    });
    on(canvas,'pointerup',()=>drag=null);on(canvas,'pointercancel',()=>drag=null);
    action.style.pointerEvents='auto';action.onclick=interact;
    const walk=btn('Andar',()=>{},controls);on(walk,'pointerdown',e=>{keys.add('w');if(e.isTrusted)walk.setPointerCapture(e.pointerId)});on(walk,'pointerup',()=>keys.delete('w'));on(walk,'pointercancel',()=>keys.delete('w'));
    btn('Caderneta',notebook,controls);btn('Pausa',pause,controls);btn('Sair',quit,controls);
    on(canvas,'webglcontextlost',e=>{e.preventDefault();if(disposed)return;lost=true;save();panel('Vídeo interrompido','Checkpoint preservado. Aguardando o navegador restaurar o vídeo.',[['Sair',quit]],quit)});
    on(canvas,'webglcontextrestored',()=>{if(disposed)return;lost=false;resetBudget();world?.restore();panel('Vídeo restaurado','Retome do checkpoint local.',[['Retomar',()=>start(read(saveKey)||p)],['Sair',quit]],quit)});
    on(window,'pagehide',dispose);on(window,'blur',()=>{if(playing)pause()});on(document,'visibilitychange',()=>{if(document.hidden&&playing)pause()});
    function tick(now){
      if(disposed)return;if(!root.isConnected){dispose();return}frame=requestAnimationFrame(tick);const dt=Math.min(.5,(now-previous)/1000||0);previous=now;
      if(!playing)return;if(!active()){pause();return}
      p.elapsed+=dt;const live=now-padTime<160,held=(defaultKey,id)=>keys.has(defaultKey)||keys.has(old?.settings?.keys?.[id]?.toLowerCase());
      p.yaw-=((+keys.has('arrowright'))-(+keys.has('arrowleft'))+(live?padX:0))*dt*1.85;
      const forward=Number(held('w','up')||keys.has('arrowup'))-Number(held('s','down')||keys.has('arrowdown'))-(live?padY:0),side=Number(held('d','right'))-Number(held('a','left')),len=Math.max(1,Math.hypot(forward,side)),speed=(held('shift','run')||run?3.35:1.85)*dt/len;
      const dx=(-Math.sin(p.yaw)*forward+Math.cos(p.yaw)*side)*speed,dz=(-Math.cos(p.yaw)*forward-Math.sin(p.yaw)*side)*speed;
      if(!p.hidden&&(dx||dz)){
        const steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))/.065)),sx=dx/steps,sz=dz/steps;
        for(let i=0;i<steps;i++){if(!world.blocked(p.x+sx,p.z))p.x+=sx;if(!world.blocked(p.x,p.z+sz))p.z+=sz}
      }
      if(!p.hidden&&Math.abs(dx)+Math.abs(dz)>.0001){phase+=speed*7;foot+=speed;if(foot>.78){foot=0;cue(p.z>8?570:340,.105,.095,p.x,p.z,true)}}
      if(p.elapsed>23&&!p.chair){p.chair=true;cue(490,1.1,.17,2,9);caption('Uma cadeira raspa o piso do outro lado da parede.');save()}
      if(p.stage>=1&&p.z>8.2&&!p.upstairs){p.upstairs=true;cue(139,.65,.16,-4.7,6);caption('Dois passos no forro. Depois, silêncio.');save()}
      if(p.stage>=3&&p.elapsed>=180&&p.z>8.25&&p.x>4&&p.apparition===undefined){p.apparition=p.elapsed;save();if(!opts.soft)cue(180,.65,.072,-4.6,9.15)}
      if(p.stage===2&&Math.floor(p.elapsed/10)!==p.ring){p.ring=Math.floor(p.elapsed/10);cue(469,.75,.15,13.7,9.35)}
      const moving=!p.hidden&&Math.abs(dx)+Math.abs(dz)>.0001,running=held('shift','run')||run;
      const threat=ArchiveCampaign.observer(p,world,dt,{moving,running});
      if(threat.danger&&Math.floor(p.elapsed*2)!==p.dangerBeat){p.dangerBeat=Math.floor(p.elapsed*2);if(p.observer.state==='chase')caption('O Observador viu você. Quebre a linha de visão ou procure um armário.',2)}
      if(threat.caught){
        p.captures++;const cp=p.checkpoint||fresh().checkpoint;p.x=cp.x;p.z=cp.z;p.yaw=cp.yaw;p.hidden=false;p.observer=Object.assign(fresh().observer,{state:'patrol'});save();
        page('Ainda não terminou','O Observador reproduz o som dos seus passos e você desperta no último ponto seguro. Itens e enigmas foram preservados. Ele só conhece o que viu ou ouviu.',[['Continuar',resume]])
        return
      }
      let nearest=1.85*1.85;selected=null;
      const sin=Math.sin(p.yaw),cos=Math.cos(p.yaw);
      for(const site of world.sites){
        const x=site.x-p.x,z=site.z-p.z,d=x*x+z*z;
        if(d>=nearest||site.id!=='door'&&(p.z>8.1)!==(site.z>8.1))continue;
        if(-sin*x-cos*z<=.24*Math.sqrt(d))continue;
        nearest=d;selected=site
      }
      const prompt=p.hidden?'Levantar':selected?.title||'';
      if(action.textContent!==prompt){action.textContent=prompt;action.hidden=!prompt}
      if(now>captionEnd){const hint='Objetivo · '+objective();if(cap.textContent!==hint)cap.textContent=hint}
      world.step(p,dt);
      const auto=opts.quality==='Automático',tier=auto?budget.mode():opts.quality;
      const capFps=opts.fpsCap;
      if(budget.ready(now,capFps)){
        const before=performance.now();
        Object.assign(view,p);view.quality=tier;view.shadows=opts.shadows;view.texture=opts.texture;view.effects=opts.effects;view.distance=opts.distance;
        view.scale=opts.resolution==='Adaptativa'?budget.level%2:opts.resolution==='100%'?1:0;
        view.bob=opts.bob?Math.sin(phase)*.016:0;view.lightFX=opts.lightFX;
        world.draw(view,dt);budget.cpu=budget.cpu*.85+(performance.now()-before)*.15;
        budget.sample(now,auto,capFps,tier)
      }
      if(now>=nextReport){
        nextReport=now+750;monitor.hidden=!opts.fps&&!opts.diagnostic;
        if(!monitor.hidden){const stats=budget.stats();if(stats){const lines=[stats.current.toFixed(1)+' FPS · média '+stats.average.toFixed(1)];
          if(opts.diagnostic){const m=world.metrics();lines.push(opts.quality+' / '+tier+' · '+m.width+' × '+m.height,
            'p95 '+stats.p95.toFixed(1)+' ms · envio CPU '+budget.cpu.toFixed(1)+' ms',
            m.calls+' draws · '+m.triangles+' triângulos · '+m.activeObjects+' objetos nos setores ativos',
            m.textures+' texturas · dados estimados '+m.textureMiB.toFixed(1)+' MiB · criaturas '+m.creatures);
            if(performance.memory)lines.push('Heap JS da página '+(performance.memory.usedJSHeapSize/1048576).toFixed(1)+' MiB')
          }monitor.textContent=lines.join('\n')}}
      }
      if(now-lastSaved>6000){lastSaved=now;save()}
    }
    title();
    return {save(){if(legacyGame)legacyGame.save();else save()},dispose(){if(legacyGame)legacyGame.dispose();else dispose()}};
  };
})();
