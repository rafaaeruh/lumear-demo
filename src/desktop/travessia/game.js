window.LastArchive = {
  mount(host, exit, active) {
    const key='lumear.travessia.1';
    const story=[
      ['A última balsa','Você é Lia. Sua mãe, Rosa, desceu para soltar a corda da balsa. Antes de sair, ela disse: “Só abra se eu bater duas vezes, esperar e bater mais uma.”','Janela','Olhar o cais'],
      ['Uma batida','TOC. Um rosto encosta no vidro. Tem a boca da sua mãe. O resto da cara parece ter ficado debaixo da água. A maçaneta começa a baixar.','Porta','Segurar a maçaneta'],
      ['A voz no rio','Você segura a porta. O rosto afunda. Do lado de fora, na escuridão, duas vozes iguais chamam: “Lia!” O interruptor do cais fica junto ao motor.','Painel','Acender o cais'],
      ['O sinal','A luz revela a capa amarela de Rosa. TOC, TOC. Uma pausa. TOC. Sua mãe dá o sinal combinado. Pelo vidro da janela, a outra voz continua pedindo para entrar.','Porta','Abrir para Rosa'],
      ['Ela entrou','Rosa passa pela porta. Atrás dela, alguma coisa raspa as tábuas do cais. Feche a porta antes que alcance a cabine.','Porta','Fechar a porta'],
      ['Partida','Do lado de fora, a coisa tenta espiar pela porta. Rosa aponta para a alavanca: “Soltei a corda. Liga o motor!”','Painel','Ligar o motor'],
      ['Margem segura','O motor pega. O cais se afasta e a voz fica para trás. Ao amanhecer, Rosa aperta a sua mão duas vezes, espera e aperta mais uma. Vocês atravessaram juntas.','','Voltar ao título']
    ];
    let stage=-1,screen='title',frame=0,last=0,world,audio,disposed=false,drag=null;
    // Each response sends Lia to a real station in the cabin.
    const incidents={
      0:[
        ['Pegadas no vidro','Marcas de dedos sobem pelo vidro. A última tem o tamanho da sua mão.',[
          ['Janela','Examinar a marca','O vidro está seco do seu lado. Os dedos se afastam quando você chega perto.'],
          ['Painel','Testar o farol','O facho corta a névoa. Há uma mão no vidro, mas nenhum braço atrás dela.']]],
        ['Um chamado no rádio','O rádio chama Lia pelo apelido que só Rosa conhece.',[
          ['Painel','Baixar o volume','Você gira o botão até o fim. A voz continua, agora do lado de fora.'],
          ['Porta','Escutar pela porta','A mesma frase chega pelo vão da porta meio segundo antes de sair do rádio.']]]
      ],
      1:[
        ['O trinco salta','Você segura a porta. O trinco pula como se alguém o puxasse com uma linha.',[
          ['Porta','Firmar o trinco','O trinco encaixa. Do outro lado, alguém solta um suspiro comprido.'],
          ['Janela','Procurar a linha','Você acompanha um fio brilhante até o rio. Ele afrouxa e a maçaneta para.']]],
        ['A segunda maçaneta','Você solta a maçaneta. O rangido continua, agora do outro lado da cabine.',[
          ['Painel','Conferir a alavanca','A alavanca está parada. O som atravessa o painel e cai na água.'],
          ['Porta','Encostar o ouvido','O rangido vem de baixo do piso. Alguma coisa está copiando a porta.']]]
      ],
      2:[
        ['Duas capas','O farol acende. Duas capas amarelas aparecem na névoa. Só uma deixa pegadas.',[
          ['Janela','Seguir as pegadas','As pegadas terminam na porta. A outra capa se desfaz em espuma.'],
          ['Painel','Ajustar o farol','A luz atravessa a capa vazia. Rosa faz sombra no cais.']]],
        ['Silêncio no cais','O farol acende. Uma boca desenhada no vidro pede silêncio. Você precisa localizar Rosa.',[
          ['Porta','Ouvir os passos','Uma sola pesada range na madeira. A outra coisa se move sem pisar.'],
          ['Janela','Procurar a capa','Uma manga amarela roça o poste do cais. Rosa está chegando.']]]
      ],
      4:[
        ['Corda esticada','A porta fecha. Lá fora, uma corda sobe da água e fica esticada como uma corda de violão.',[
          ['Janela','Seguir a corda','A ponta está solta. É a água que tenta puxar o cais para perto.'],
          ['Painel','Acionar a buzina','O apito corta o silêncio. A corda cai na água.']]],
        ['Outra Lia','Com a porta fechada, uma voz de menina chama Rosa pelo lado de fora. É a sua voz.',[
          ['Porta','Responder pelo trinco','Você bate uma vez no metal. A outra Lia responde antes de você terminar.'],
          ['Janela','Ver quem chamou','Seu reflexo abre a boca. Você prende a respiração. Ele continua falando.']]]
      ]
    };
    let taught=false, variant=null, response=null, aftermath='';
    try {
      const raw=JSON.parse(localStorage.getItem(key));
      const n=typeof raw==='number'?raw:raw?.stage;
      if(Number.isInteger(n)&&story[n]){
        stage=n;taught=raw?.taught===true||n>0;
        if(incidents[n]?.[raw?.variant]){
          variant=raw.variant;
          if([0,1].includes(raw.response))response=raw.response;
        }
        aftermath=typeof raw?.aftermath==='string'?raw.aftermath:'';
      }
    }catch{}
    const root=document.createElement('section');root.className='crossing';
    root.innerHTML='<canvas tabindex="0" aria-label="Cabine da balsa em primeira pessoa"></canvas><section class="ferry-panel"><h2></h2><p></p><nav></nav><small role="status"></small></section>';
    host.append(root);
    const canvas=root.querySelector('canvas'),panel=root.querySelector('section'),nav=root.querySelector('nav'),status=root.querySelector('small');
    const abort=new AbortController();
    function listen(el,type,fn){el.addEventListener(type,fn,{signal:abort.signal})}
    function show(name,title,body,buttons){
      screen=name;world?.clear();root.querySelector('h2').textContent=title;root.querySelector('p').textContent=body;
      nav.replaceChildren();status.textContent='';
      for(const [label,fn] of buttons){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;nav.append(b)}
      nav.firstElementChild?.focus();
    }
    function save(){if(stage>=0)try{localStorage.setItem(key,JSON.stringify({stage,taught,variant,response,aftermath}))}catch{status.textContent='Não foi possível salvar neste navegador.'}}
    function title(){show('title','Última Travessia','Você está na cabine de uma balsa. Sua mãe está lá fora. Alguma coisa no rio sabe imitar a voz dela.',[
      [stage<0?'Embarcar':'Continuar',()=>start(Math.max(stage,0))],...(stage===6?[['Jogar de novo',()=>{taught=false;variant=response=null;aftermath='';start(0)}]]:[]),['Sair',exit]])}
    function sound(times,freq){
      try{
        audio??=new AudioContext();audio.resume().catch(()=>{});
        for(const delay of times){const at=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();
          o.frequency.setValueAtTime(freq,at);o.frequency.exponentialRampToValueAtTime(freq*.34,at+.22);
          g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.16,at+.012);g.gain.exponentialRampToValueAtTime(.0001,at+.26);
          o.connect(g).connect(audio.destination);o.start(at);o.stop(at+.28);o.onended=()=>{o.disconnect();g.disconnect()}
        }
      }catch{}
    }
    function start(n){
      try{world??=buildCrossing(canvas)}catch{show('error','A cabine precisa de WebGL','Ative a aceleração gráfica do navegador para abrir o cenário 3D.',[['Voltar',title],['Sair',exit]]);return}
      stage=n;world.step(stage,true);restore();save();if(!frame)frame=requestAnimationFrame(draw);
    }
    function restore(){
      if(!taught){
        world.teaching(true);
        show('tutorial','Rosa, a barqueira','Rosa aponta para a janela à esquerda. “Lia, sua primeira tarefa é olhar o cais. Caminhe até a janela ou escolha Ir até Janela. Quando estiver perto, escolha Olhar o cais. No controle, confirmar aproxima você; confirme de novo para olhar.” Ela bate no batente: toc, toc… toc. “Só abra para mim se ouvir isso.”',[
          ['Entendi. Vou até a janela',()=>{world.teaching(false);taught=true;storyPanel();save()}]]);
      }else if(variant!==null && response===null)encounter();
      else if(variant!==null)task();
      else storyPanel();
    }
    function encounter(){
      world.incident(variant);
      const [name,body,options]=incidents[stage][variant];
      show('encounter',name,body,options.map(([place,label],index)=>[label+' · '+place,()=>{
        response=index;task();save();
      }]));
    }
    function current(){return variant!==null?incidents[stage][variant][2][response]:[story[stage][2],story[stage][3]]}
    function task(){
      const [place,action]=current();
      world.incident(variant);world.destination(place);
      show('story',incidents[stage][variant][0],incidents[stage][variant][1]+' Vá até '+place+' para '+action.toLowerCase()+'.',[[action,use],['Ir até '+place,()=>world.guide()],['Pausa',pause]]);
    }
    function storyPanel(){
      const [name,body,place,action]=story[stage];
      show('story',name,(aftermath?aftermath+' ':'')+body,stage===6?[[action,title]]:[[action,use],['Ir até '+place,()=>world.guide()],['Pausa',pause]]);
    }
    function use(){
      if(stage===6)return title();
      if(!world.near()){world.guide();status.textContent='Aproximando da área: '+current()[0]+'.';return}
      if(!world.ready()){status.textContent='Espere Rosa passar pela porta.';return}
      if(incidents[stage] && variant===null){
        variant=Math.floor(Math.random()*incidents[stage].length);response=null;aftermath='';
        encounter();save();return;
      }
      aftermath=variant===null?'':current()[2];
      variant=response=null;
      stage++;world.step(stage);storyPanel();save();
      if(stage===1)sound([0],160);
      if(stage===3)sound([0,.32,1.5],178);
      if(stage===5||stage===6)sound([0],85);
    }
    function draw(now){
      if(disposed)return;
      const dt=Math.min(.06,(now-last)/1000);last=now;
      if(active()){
        world.tick(dt,screen==='story');
        if(screen==='story'&&stage<6){
          const msg=world.near()?(world.ready()?'Ao alcance: '+current()[1]+'.':'Rosa está atravessando a porta.'):'Destino: '+current()[0]+'. Caminhe ou use “Ir até”.';
          if(status.textContent!==msg)status.textContent=msg;
        }
      }else world.clear();
      frame=requestAnimationFrame(draw);
    }
    function pause(){show('pause','Pausa','Ande com W/S ou ↑/↓. Vire com ←/→ ou arraste a cena. Use E para agir. No controle, use o analógico e confirme para se aproximar ou agir.',[['Retomar',restore],['Salvar e sair',exit]])}
    function back(){if(screen==='story')pause();else if(screen==='pause')restore();else if(screen==='encounter'||screen==='tutorial')pause();else if(screen==='error')title();else exit()}
    listen(document,'keydown',e=>{
      if(!active())return;const k=e.key.toLowerCase();
      if(k==='escape'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)back();return}
      if(screen!=='story')return;
      if(['w','s','a','d','arrowleft','arrowright','arrowup','arrowdown'].includes(k)){e.preventDefault();world.keys.add(k)}
      if(k==='e'){e.preventDefault();if(!e.repeat)use()}
    });
    listen(document,'keyup',e=>world?.keys.delete(e.key.toLowerCase()));listen(window,'blur',()=>world?.clear());
    listen(canvas,'pointerdown',e=>{if(screen==='story'){drag=e.clientX;canvas.setPointerCapture(e.pointerId)}});
    listen(canvas,'pointermove',e=>{if(drag!==null){world.turn(e.clientX-drag);drag=e.clientX}});
    listen(canvas,'lostpointercapture',()=>{drag=null});
    const bridge={get active(){return !disposed&&active()},get playing(){return screen==='story'},scope:panel,
      input(v){world.pad(v.x,v.y);if(v.menu||v.back)pause();else if(v.confirm)use()},back,release(){world?.clear()}};
    window.lumearArchive=bridge;title();
    return {save,dispose(){disposed=true;cancelAnimationFrame(frame);abort.abort();world?.dispose();audio?.close().catch(()=>{});if(window.lumearArchive===bridge)delete window.lumearArchive;root.remove()}};
  }
};
