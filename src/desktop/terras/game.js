const Terras = {
  mount(host, close, isActive) {
    const root = document.createElement('section');
    root.className = 'td-game';
    root.setAttribute('aria-label', 'Terras Desconhecidas');
    host.append(root);
    root.innerHTML =
      '<canvas tabindex="0" aria-label="Vale dos Sinos"></canvas><div class="td-status"></div><div class="td-hot"></div><div class="td-toast" role="status"></div><div class="td-panel"><section class="td-sheet"></section></div>';
    const [canvas, status, hot, toast, panel] = root.children,
      sheet = panel.firstChild,
      sound = TDSound(),
      signal = new AbortController();
    const breath = document.createElement('div');
    breath.className = 'td-breath';
    breath.hidden = true;
    breath.setAttribute('role', 'meter');
    breath.setAttribute('aria-label', 'Fôlego para correr');
    breath.setAttribute('aria-valuemin', '0');
    breath.setAttribute('aria-valuemax', '100');
    breath.innerHTML =
      '<i class="td-bud" aria-hidden="true"></i><span><b>Fôlego</b><i class="td-breath-track"><i></i></i></span>';
    const breathLabel = breath.querySelector('b'),
      breathFill = breath.querySelector('.td-breath-track i');
    root.append(breath);
    function showBreath() {
      breath.hidden = scene !== 'jogo' || s.stamina >= 100;
      if (breath.hidden) return;
      const percent = Math.round(s.stamina),
        label = s.winded ? 'Recuperando' : 'Fôlego';
      if (breathLabel.textContent !== label) breathLabel.textContent = label;
      breath.classList.toggle('td-winded', s.winded);
      if (breath.getAttribute('aria-valuenow') !== String(percent)) {
        breath.setAttribute('aria-valuenow', String(percent));
        breathFill.style.transform = 'scaleX(' + percent / 100 + ')';
      }
      breath.setAttribute('aria-valuetext', label + ' · ' + percent + '%');
    }
    const storage = 'lumear.terras.1.',
      profilesKey = storage + 'perfis',
      defaultKeys = {
        esquerda: 'a',
        direita: 'd',
        pular: ' ',
        correr: 'shift',
        interagir: 'e',
        mochila: 'tab',
        mapa: 'm',
        usar: 'f',
      };
    let profile = '',
      s = TDWorld.create('Vale dos Sinos', 'candeia', 'Aventura'),
      play,
      art,
      scene = '',
      worldLoaded = false,
      disposed = false,
      frame = 0,
      last = 0,
      nextSave = 0,
      musicBeat = -1,
      noticeEnd = 0,
      padX = 0,
      padY = 0,
      toggleRun = false,
      quality = 'Médio',
      slow = 0,
      fast = 0,
      qualitySince = 0;
    let prefs = { quality: 'Automático', music: 25, effects: 50, keys: { ...defaultKeys }, order: [] };
    const keys = new Set(),
      pending = new Map();
    const prefix = () => storage + profile + '.';
    function json(k, fallback) {
      try {
        return JSON.parse(localStorage.getItem(k)) ?? fallback;
      } catch {
        return fallback;
      }
    }
    function read(k) {
      return pending.get(k) ?? localStorage.getItem(k);
    }
    function write(k, v) {
      localStorage.setItem(k, v);
      pending.delete(k);
    }
    function profiles() {
      const value = json(profilesKey, []);
      return Array.isArray(value)
        ? value.filter((p) => p && typeof p.name === 'string' && typeof p.id === 'string')
        : [];
    }
    function worlds() {
      const keys = new Set(
        [...Object.keys(localStorage), ...pending.keys()]
          .filter((k) => k.startsWith(prefix() + 'mundo.'))
          .map((k) => k.replace(/\.reserva$/, '')),
      );
      const list = [];
      for (const k of keys) {
        const a = restore(k);
        if (a) list.push(a);
      }
      return list.sort((a, b) => (b.saved || 0) - (a.saved || 0));
    }
    function restore(k) {
      for (const id of [k, k + '.reserva'])
        try {
          const a = JSON.parse(read(id));
          if (TDWorld.validate(a)) return a;
        } catch {}
      return null;
    }
    function save() {
      if (!worldLoaded) return true;
      let k = prefix() + 'mundo.' + s.id;
      const existing = localStorage.getItem(k);
      if (existing) {
        try {
          const last = JSON.parse(existing);
          if (last.saved > s.saved) {
            s.id = crypto.randomUUID();
            s.name += ' (segunda sessão)';
            k = prefix() + 'mundo.' + s.id;
          }
        } catch {}
      }
      s.saved = Date.now();
      const data = JSON.stringify(s);
      try {
        const old = localStorage.getItem(k);
        if (old && TDWorld.validate(JSON.parse(old))) write(k + '.reserva', old);
      } catch {}
      try {
        write(k, data);
        return true;
      } catch {
        pending.set(k, data);
        message('Sem espaço para salvar. Abra Pausa e escolha Exportar mundo.');
        return false;
      }
    }
    function setPrefs() {
      try {
        write(prefix() + 'opções', JSON.stringify(prefs));
      } catch {
        message('Não foi possível guardar as configurações.');
      }
      sound.volume(prefs.music / 100, prefs.effects / 100);
    }
    function message(text) {
      toast.textContent = text;
      toast.hidden = false;
      noticeEnd = performance.now() + 4600;
    }
    function release() {
      keys.clear();
      padX = padY = 0;

      if (play) play.r.pointer = null;
    }
    function loadEngine() {
      play = TDPlay.session(s, message, (k) => sound.play(k));
      art = TDArt.renderer(canvas, s, play.e);
      size();
    }
    function size() {
      const q = prefs.quality === 'Automático' ? quality : prefs.quality;
      const h = q === 'Baixo' ? 160 : q === 'Alto' ? 234 : 196;
      canvas.height = h;
      canvas.width = Math.max(
        240,
        Math.min(660, Math.round((h * (root.clientWidth || 900)) / (root.clientHeight || 540))),
      );
      paint();
    }
    function paint() {
      if (!art) return;
      const r = play.r;
      showBreath();
      art.draw({
        moving: !!r.vx,
        sprinting: r.sprinting,
        face: r.face,
        swing: r.swing,
        target: scene === 'jogo' && [1, 2].includes(r.mode) ? play.target() : null,
        enemy: r.enemy,
        boss: r.boss,
        bite: r.bite,
        snail: r.snail,
        botanist: play.botanist(),
        particles: r.particles,
        low: canvas.height === 160,
      });
    }
    const obs = new ResizeObserver(size);
    obs.observe(root);
    function elem(tag, txt) {
      const n = document.createElement(tag);
      n.textContent = txt;
      return n;
    }
    function button(label, fn, parent = sheet) {
      const b = elem('button', label);
      b.type = 'button';
      b.onclick = fn;
      parent.append(b);
      return b;
    }
    function field(label, value = '') {
      const l = elem('label', label),
        input = elem('input', '');
      input.value = value;
      input.maxLength = 80;
      l.append(input);
      sheet.append(l);
      return input;
    }
    function open(id, title, kicker) {
      if (scene === 'jogo') save();
      release();
      cancelAnimationFrame(frame);
      sound.pause();
      scene = id;
      panel.hidden = false;
      hot.hidden = status.hidden = toast.hidden = true;
      sheet.replaceChildren();
      sheet.className = 'td-sheet' + (id === 'título' ? ' td-title' : '');
      if (kicker) sheet.append(elem('small', kicker));
      sheet.append(elem(id === 'título' ? 'h1' : 'h2', title));
      sheet.tabIndex = -1;
      sheet.focus();
      paint();
    }
    function text(v) {
      sheet.append(elem('p', v));
    }
    let afterProfile = null;
    function requireProfile(fn) {
      if (profile) return fn();
      afterProfile = fn;
      chooseProfile();
    }
    function chooseProfile() {
      open('perfis', 'Cadernos de viagem', 'Computador compartilhado');
      text('Escolha seu caderno para abrir seus mundos neste computador.');
      for (const p of profiles()) button(p.name, () => selectProfile(p));
      const n = field('Nome de um novo caderno');
      button('Criar caderno', () => {
        const name = n.value.trim();
        if (!name) {
          n.focus();
          return;
        }
        const list = profiles();
        if (list.some((p) => p.name.toLocaleLowerCase() === name.toLocaleLowerCase())) {
          text('Esse caderno já está na lista.');
          return;
        }
        const p = { id: crypto.randomUUID(), name };
        try {
          write(profilesKey, JSON.stringify([...list, p]));
          selectProfile(p);
        } catch {
          text('Não foi possível criar o caderno neste navegador.');
        }
      });
      button('Sair', close);
    }
    function selectProfile(p) {
      profile = p.id;
      prefs = {
        quality: 'Automático',
        music: 25,
        effects: 50,
        order: [],
        ...json(prefix() + 'opções', {}),
        keys: { ...defaultKeys, ...json(prefix() + 'opções', {}).keys },
      };
      sound.volume(prefs.music / 100, prefs.effects / 100);
      const route = afterProfile;
      afterProfile = null;
      if (route) route();
      else title();
    }
    function title() {
      worldLoaded = false;
      s = TDWorld.create('Vale dos Sinos', 'candeia', 'Aventura');
      s.y = 21;
      loadEngine();
      open('título', 'Terras Desconhecidas', 'Lumear   /   Vale dos Sinos');
      const list = profile ? worlds() : [];
      button('Continuar', () =>
        requireProfile(() => {
          const latest = worlds()[0];
          if (latest) enter(latest);
          else newWorld();
        }),
      ).disabled = profile ? !list.length : !profiles().length;
      button('Novo mundo', () => requireProfile(newWorld));
      button('Meus mundos', () => requireProfile(library));
      button('Conquistas', () => requireProfile(awards));
      button('Configurações', () => requireProfile(settings));
      button('Sair', close);
      if (profile)
        button('Trocar caderno', () => {
          profile = '';
          afterProfile = title;
          chooseProfile();
        });
    }
    function newWorld() {
      open('novo', 'Uma nova viagem', 'Vale dos Sinos');
      const name = field('Nome do mundo', 'Meu vale'),
        seed = field('Seed', crypto.randomUUID().slice(0, 8));
      let mode = 'Aventura';
      const modeBtn = button(mode, () => {
        const a = ['Aventura', 'Tranquilo', 'Criativo'];
        mode = a[(a.indexOf(mode) + 1) % 3];
        modeBtn.textContent = mode;
      });
      text(
        'Aventura traz mariposas nas grutas e à noite. Tranquilo prolonga a trégua. Criativo libera materiais e equipamentos.',
      );
      button('Despertar na floresta', () => {
        enter(
          TDWorld.create(
            name.value.trim() || 'Meu vale',
            seed.value.trim() || crypto.randomUUID().slice(0, 8),
            mode,
          ),
        );
        play.note(
          'despertar',
          'Lume espirra uma faísca. “Eu também não lembro de estacionar isso aqui.” E ou Confirmar recolhe os achados da trilha.',
        );
        save();
      });
      button('Voltar', title);
    }
    function library() {
      open('mundos', 'Meus mundos', 'Caderno local');
      for (const a of worlds()) button(a.name + ' · ' + a.seed + ' · ' + a.mode, () => enter(a));
      button('Importar mundo', () => transfer(false));
      button('Voltar', title);
    }
    function enter(a) {
      if (!TDWorld.validate(a)) return;
      s = a;
      toggleRun = false;
      noticeEnd = 0;
      toast.textContent = '';
      worldLoaded = true;
      loadEngine();
      musicBeat = -1;
      nextSave = s.time + 12;
      resume();
    }
    function refreshHot() {
      hot.replaceChildren();
      TDPlay.modes.forEach((m, i) => {
        const b = button(
          i + 1 + ' ' + m,
          () => {
            play.r.mode = i;
            play.r.pointer = null;
            refreshHot();
            canvas.focus();
          },
          hot,
        );
        b.setAttribute('aria-pressed', String(play.r.mode === i));
      });
      if (play.r.mode === 2) button(TDWorld.names[TDPlay.builds[play.r.block]], chooseBuild, hot);
      const runButton = button(
        'Correr',
        () => {
          toggleRun = !toggleRun;
          runButton.setAttribute('aria-pressed', String(toggleRun));
          canvas.focus();
        },
        hot,
      );
      runButton.setAttribute('aria-pressed', String(toggleRun));
      button('Mochila', inventory, hot);
      button('Pausa', pause, hot);
    }
    function resume() {
      release();
      scene = 'jogo';
      panel.hidden = true;
      hot.hidden = status.hidden = false;
      toast.hidden = performance.now() > noticeEnd;
      refreshHot();
      canvas.focus();
      sound.unlock();
      last = performance.now();
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(loop);
    }
    function loop(now) {
      if (disposed || scene !== 'jogo') return;
      if (!isActive() || document.hidden) {
        pause();
        return;
      }
      const elapsed = (now - last) / 1000;
      if (canvas.height === 160 && elapsed < 0.031) {
        frame = requestAnimationFrame(loop);
        return;
      }
      if (prefs.quality === 'Automático' && now - qualitySince > 12000) {
        slow = elapsed > 0.045 ? slow + 1 : Math.max(0, slow - 1);
        fast = elapsed < 0.021 ? fast + 1 : 0;
        if (slow > 30 && quality !== 'Baixo') {
          quality = 'Baixo';
          qualitySince = now;
          slow = 0;
          size();
        } else if (fast > 480 && quality === 'Médio') {
          quality = 'Alto';
          qualitySince = now;
          size();
        }
      }
      last = now;
      const dt = Math.min(0.09, elapsed),
        k = prefs.keys,
        dx = padX || Number(keys.has(k.direita)) - Number(keys.has(k.esquerda)),
        dy = padY || Number(keys.has('arrowdown')) - Number(keys.has('arrowup'));
      const steps = Math.ceil(dt / 0.016);
      for (let i = 0; i < steps; i++) play.step(dt / steps, dx, dy, toggleRun || keys.has(k.correr));
      const region = Math.floor(s.x / 12);
      s.found['map' + region] = 1;
      if (s.time >= nextSave) {
        save();
        nextSave = s.time + 12;
      }
      const beat = Math.floor(s.time / (play.r.boss ? 0.67 : 1.35));
      if (beat !== musicBeat) {
        musicBeat = beat;
        sound.song(beat, s.time % 1440 > 600, s.y > 28, play.r.boss);
        if (beat % 4 === 1)
          sound.ambient(
            s.y > 28
              ? 'eco'
              : TDWorld.weather(play.e.seed, s.time) === 'chuva'
                ? 'chuva'
                : Math.abs(s.x - 19) < 6
                  ? 'água'
                  : 'ave',
          );
      }
      const zone = TDWorld.biome(play.e.seed, s.x);
      if (zone !== 'vale')
        play.note(
          'viagem' + zone,
          zone === 'dunas'
            ? 'Areias Douradas. O vento toca os tubos ocos, sempre na mesma nota.'
            : 'Floresta dos Cogumelos. Lume pisca; os chapéus respondem.',
        );
      const display =
        'Vida ' +
        s.hp +
        '/5   ·   ' +
        (s.time % 1440 < 480
          ? 'Manhã'
          : s.time % 1440 < 620
            ? 'Entardecer'
            : s.time % 1440 < 1040
              ? 'Noite'
              : 'Amanhecer') +
        (TDWorld.weather(play.e.seed, s.time) === 'chuva' ? ' · Chuva' : '') +
        '   /   ' +
        play.context();
      if (status.textContent !== display) status.textContent = display;
      if (now > noticeEnd) toast.hidden = true;
      paint();
      frame = requestAnimationFrame(loop);
    }
    function act() {
      const mode = play.r.mode;
      const result = play.use();
      if (result === true) art.invalidate();
      else if (result === 'baú') return chest();
      else if (result === 'prisma') return prism();
      else if (result === 'plantio') return sow();
      if (mode !== play.r.mode) refreshHot();
      paint();
    }
    function pause() {
      open('pausa', 'Pausa', s.name);
      button('Retomar', resume);
      button('Mochila', inventory);
      button('Mapa', map);
      button('Diário', journal);
      button('Conquistas', awards);
      button('Configurações', settings);
      button('Exportar mundo', () => transfer(true));
      button('Salvar e voltar ao título', () => {
        if (save()) title();
      });
    }
    function inventory() {
      open('mochila', 'Mochila', s.name);
      const list = Object.keys(s.bag)
        .filter((k) => s.bag[k] > 0)
        .sort((a, b) => {
          const i = prefs.order.indexOf(a),
            j = prefs.order.indexOf(b);
          return (i < 0 ? 999 : i) - (j < 0 ? 999 : j) || TDWorld.names[a].localeCompare(TDWorld.names[b]);
        });
      if (!list.length) text('Os primeiros galhos estão aos seus pés. Interaja com as moitas e os seixos.');
      function move(a, b) {
        const next = list.filter((k) => k !== a);
        next.splice(next.indexOf(b), 0, a);
        prefs.order = next;
        setPrefs();
        inventory();
      }
      list.forEach((k, i) => {
        const b = button(TDWorld.names[k] + ' ×' + s.bag[k], () => {
          open('item', TDWorld.names[k], 'Mochila');
          if (i > 0)
            button('Mover para antes de ' + TDWorld.names[list[i - 1]], () => move(k, list[i - 1]));
          if (TDPlay.builds.includes(k))
            button('Equipar construção', () => {
              play.r.mode = 2;
              play.r.block = TDPlay.builds.indexOf(k);
              resume();
            });
          if (k === 'tônico')
            button('Beber tônico', () => {
              play.e.give(k, -1);
              s.hp = 5;
              play.r.immune = 40;
              resume();
              message('Por quarenta segundos, as asas de Lume afastam os golpes.');
            });
          if (k === 'fruto' || k === 'orvalho')
            button('Comer', () => {
              play.e.give(k, -1);
              s.hp = Math.min(5, s.hp + (k === 'orvalho' ? 4 : 2));
              inventory();
            });
          button('Voltar', inventory);
        });
        b.draggable = true;
        b.ondragstart = (ev) => ev.dataTransfer.setData('text/terras', k);
        b.ondragover = (ev) => ev.preventDefault();
        b.ondrop = (ev) => {
          const a = ev.dataTransfer.getData('text/terras');
          if (a !== k && list.includes(a)) move(a, k);
        };
      });
      sheet.append(elem('hr', ''));
      button('Fabricar', () => craft());
      button('Ordenar por nome', () => {
        prefs.order = [];
        setPrefs();
        inventory();
      });
      button('Diário', journal);
      button('Voltar ao vale', resume);
    }
    function prism() {
      const a = play.r.prism;
      if (!a) return resume();
      const notes = ['Gota', 'Folha', 'Asa'],
        sequence = Array.from({ length: 3 }, (_, i) =>
          Math.floor(TDWorld.hash(play.e.seed, a.cell, i) * 3),
        ),
        key = 'eco' + a.cell;
      let index = 0;
      open('prisma', 'Prisma de escuta', 'Arquivo subterrâneo');
      text('Três nomes estão gravados no cristal. Toque suas notas na mesma ordem para abrir a cápsula.');
      text(sequence.map((i) => notes[i]).join(' · '));
      const feedback = elem('p', '');
      sheet.append(feedback);
      notes.forEach((name, i) =>
        button(name, () => {
          sound.unlock();
          sound.note(i);
          if (i !== sequence[index]) {
            index = 0;
            feedback.textContent = 'A última nota se dissolveu. A primeira volta a brilhar.';
            return;
          }
          index++;
          feedback.textContent = '◆'.repeat(index);
          if (index === 3) {
            s.found[key] = 1;
            play.e.give('fóssil');
            if (!s.bag.gancho) play.e.give('gancho');
            resume();
            play.note(
              'prisma',
              'Dentro da cápsula havia uma folha petrificada e garras de escalada. Agora você pode subir paredes usando a direção vertical.',
            );
            save();
          }
        }),
      );
      button('Guardar para depois', resume);
    }
    function sow() {
      const bed = play.r.bed;
      open('plantio', 'O que vai brotar?', 'Canteiro');
      for (const kind of ['semente', 'muda']) {
        const b = button(TDWorld.names[kind], () => {
          resume();
          play.plant(bed, kind);
        });
        b.disabled = !play.e.has({ [kind]: 1 });
      }
      button('Retomar', resume);
    }
    function chest() {
      const f = play.r.chest;
      if (!f) return resume();
      const stock = (f.stock ||= {});
      open('baú', TDWorld.names[f.kind], 'Armazenamento');
      text('Selecione uma pilha para transferi-la inteira.');
      for (const [src, dest, label] of [
        [s.bag, stock, 'Guardar'],
        [stock, s.bag, 'Retirar'],
      ])
        for (const [k, v] of Object.entries(src)) {
          if (v > 0)
            button(label + ' ' + TDWorld.names[k] + ' ×' + v, () => {
              dest[k] = (dest[k] || 0) + src[k];
              delete src[k];
              save();
              chest();
            });
        }
      button('Retomar', resume);
    }
    function craft(category = 'Todas') {
      open('fabricar', 'Fabricação', 'Ferramentas e oficina');
      const categories = ['Todas', 'Equipamento', 'Construção', 'Tecnologia'];
      for (const name of categories) {
        const b = button(name, () => craft(name));
        b.setAttribute('aria-pressed', String(name === category));
      }
      sheet.append(elem('hr', ''));
      for (const r of TDWorld.recipes) {
        const group = [
          'sensor',
          'fio',
          'farol',
          'alavanca',
          'rega',
          'bateria',
          'lingote',
          'ninho',
        ].includes(r[0])
          ? 'Tecnologia'
          : TDPlay.builds.includes(r[0])
            ? 'Construção'
            : 'Equipamento';
        if (categories.includes(category) && category !== 'Todas' && group !== category) continue;
        const cost = Object.entries(r[2])
          .map(([k, n]) => n + ' ' + TDWorld.names[k])
          .join(' + ');
        button(
          TDWorld.names[r[0]] + ' ×' + r[1] + ' · ' + cost + (r[3] ? ' · ' + TDWorld.names[r[3]] : ''),
          () => {
            if (play.e.craft(r)) {
              s.notes['oficina'] = 'Você aprendeu a transformar os achados do vale.';
              sound.unlock();
              sound.play('madeira');
              craft(category);
              text('Fabricado: ' + TDWorld.names[r[0]] + '. Na mochila: ' + s.bag[r[0]]);
            } else text('Confira os materiais e aproxime-se da estação indicada.');
          },
        );
      }
      button('Voltar', inventory);
    }
    function chooseBuild() {
      open('construir', 'Escolha a peça', 'Construção');
      for (const [i, k] of TDPlay.builds.entries())
        button(TDWorld.names[k] + ' · ' + (s.mode === 'Criativo' ? '∞' : s.bag[k] || 0), () => {
          play.r.block = i;
          play.r.mode = 2;
          resume();
        });
      button('Voltar', resume);
    }
    function journal() {
      open('diário', 'Diário de campo', 'Vale dos Sinos');
      for (const v of Object.values(s.notes)) text(v);
      text(
        'Lume rabiscou: dois galhos e dois seixos fazem uma picareta. O lago fica a leste. A oeste, o chão da trilha afunda numa gruta.',
      );
      text('A máquina tem três encaixes. Um cheira a metal, outro a fruta, outro a rio.');
      button('Retomar', resume);
    }
    function map() {
      open('mapa', 'Mapa do vale', 'Trechos percorridos');
      const a = elem('pre', '');
      a.className = 'td-map';
      const region = Math.floor(s.x / 12);
      for (let y = 0; y < 7; y++) {
        for (let i = -13; i <= 13; i++) {
          const x = region + i;
          const h = 2 + Math.round((TDWorld.surface(play.e.seed, x * 12) - 21) / 3);
          a.textContent += !s.found['map' + x]
            ? ' '
            : i === 0 && y === h - 1
              ? '◆'
              : y === h
                ? '▄'
                : y > h
                  ? '▒'
                  : '·';
        }
        a.textContent += '\n';
      }
      sheet.append(a);
      text(
        '◆ Você · trecho ' +
          region +
          ' · profundidade ' +
          Math.max(0, Math.floor(s.y - TDWorld.surface(play.e.seed, Math.floor(s.x)))) +
          ' m',
      );
      if (s.bag.luneta) {
        const spots = [];
        for (let i = 1; i <= 80; i++) {
          const x = Math.floor(s.x) + i;
          if (TDWorld.biome(play.e.seed, x) !== TDWorld.biome(play.e.seed, s.x)) {
            spots.push('Mudança de bioma a ' + i + ' m a leste.');
            break;
          }
        }
        text('Luneta · ' + (spots[0] || 'O horizonte continua no mesmo bioma.'));
      }
      button('Retomar', resume);
    }
    function awards() {
      open('conquistas', 'Conquistas', 'Caderno de viagem');
      const found = new Set((worldLoaded ? [s] : worlds()).flatMap((a) => Object.keys(a.notes)));
      for (const [k, label] of Object.entries({
        despertar: 'Primeira faísca',
        oficina: 'Feito à mão',
        abrigo: 'Um teto para Lume',
        gruta: 'Por baixo das raízes',
        colheita: 'Jardim afinado',
        pescaria: 'Um assobio no anzol',
        perola: 'Nuvem de bolso',
        carona: 'No passo de Mimo',
        asa: 'Dança com mariposas',
        pingo: 'Um jardim em boas asas',
        vizinha: 'Um quarto para Ada',
        pomar: 'De novo no mesmo galho',
        micélio: 'Conversa luminosa',
        vidro: 'Ouvido do deserto',
        prisma: 'Ouvido de cristal',
        enguia: 'Transparência',
        lunar: 'Estrela no anzol',
        raiz: 'O sino das galhadas',
        barqueira: 'Na outra margem',
        estela: 'Nuvem em troca de luz',
        vozbronze: 'Voz de bronze',
        vozfolha: 'Voz de folha',
        vozágua: 'Coro da outra margem',
      }))
        text((found.has(k) ? '◆  ' : '◇  ') + label);
      button('Voltar', worldLoaded ? pause : title);
    }
    function settings() {
      open('opções', 'Configurações', 'Imagem, som e controles');
      const q = ['Automático', 'Baixo', 'Médio', 'Alto'];
      button('Gráficos · ' + prefs.quality, () => {
        prefs.quality = q[(q.indexOf(prefs.quality) + 1) % 4];
        setPrefs();
        size();
        settings();
      });
      for (const [k, label] of [
        ['music', 'Música'],
        ['effects', 'Efeitos'],
      ])
        button(label + ' · ' + prefs[k] + '%', () => {
          prefs[k] = (prefs[k] + 25) % 125;
          setPrefs();
          settings();
        });
      button('Remapear teclas', remap);
      text(
        'Controle: analógico move e mira em altura. Confirmar usa, botão direito pula, teclado abre a mochila e menu pausa. Na mochila, escolha uma peça para construir.',
      );
      if (worldLoaded) {
        button('Derrota · ' + (s.softDefeat ? 'preservar tudo' : 'regra do modo'), () => {
          s.softDefeat = !s.softDefeat;
          settings();
        });
      }
      button('Ações do controle', actions);
      button('Voltar', worldLoaded ? pause : title);
    }
    function remap() {
      open('teclas', 'Teclas', 'Use uma letra ou o nome da tecla');
      const fields = {};
      for (const [a, v] of Object.entries(prefs.keys)) fields[a] = field(a, v === ' ' ? 'espaço' : v);
      button('Guardar teclas', () => {
        const values = Object.fromEntries(
          Object.entries(fields).map(([a, f]) => [
            a,
            f.value.toLowerCase() === 'espaço' ? ' ' : f.value.toLowerCase(),
          ]),
        );
        if (
          Object.values(values).some((v) => !v) ||
          new Set(Object.values(values)).size !== Object.keys(values).length
        ) {
          text('Escolha uma tecla diferente para cada ação.');
          return;
        }
        prefs.keys = values;
        setPrefs();
        settings();
      });
      button('Voltar', settings);
    }
    function actions() {
      open('ações', 'Ações', 'Controles do vale');
      text(
        'A/D caminham, Espaço pula, Shift corre. E interage, F usa, 1–5 escolhem a ação. Setas verticalmente miram ou sobem escadas. Clique no mundo para usar a ação selecionada.',
      );
      if (worldLoaded) {
        button('Mochila', inventory);
        button('Mira precisa', aimMenu);
        button('Mapa', map);
        TDPlay.modes.forEach((m, i) =>
          button(m, () => {
            play.r.mode = i;
            if (i === 2) chooseBuild();
            else resume();
          }),
        );
        button('Correr · ' + (toggleRun ? 'sim' : 'não'), () => {
          toggleRun = !toggleRun;
          resume();
        });
      }
      button('Voltar', worldLoaded ? pause : settings);
    }

    function aimMenu() {
      const r = play.r;
      let x = Math.floor(s.x) + r.face,
        y = Math.floor(s.y - 0.25);
      function choose() {
        open('mira', 'Mira precisa', s.name);
        const base = Math.floor(s.y - 0.25);
        text(
          'Posição em relação aos pés: ' +
            (x - Math.floor(s.x)) +
            ' na horizontal, ' +
            (y - base) +
            ' na vertical.',
        );
        text(
          'Alvo: ' +
            (TDWorld.names[play.e.obj(x, y)?.kind] ||
              TDWorld.names[TDWorld.tiles[play.e.tile(x, y)]] ||
              'Espaço livre') +
            '.',
        );
        for (const [label, dx, dy] of [
          ['Esquerda', -1, 0],
          ['Direita', 1, 0],
          ['Acima', 0, -1],
          ['Abaixo', 0, 1],
        ])
          button(label, () => {
            x = Math.max(Math.floor(s.x) - 3, Math.min(Math.floor(s.x) + 3, x + dx));
            y = Math.max(base - 3, Math.min(base + 3, y + dy));
            choose();
          });
        button('Usar ' + TDPlay.modes[r.mode].toLowerCase(), () => {
          resume();
          r.pointer = [x, y];
          act();
          r.pointer = null;
        });
        button('Retomar', resume);
      }
      choose();
    }
    function transfer(out) {
      open('transferência', out ? 'Exportar mundo' : 'Importar mundo', 'Cópia de viagem');
      text(
        out
          ? 'Copie o conteúdo para guardar este mundo.'
          : 'Cole uma cópia de viagem. Ela será aberta como um novo mundo.',
      );
      const t = elem('textarea', '');
      t.setAttribute('aria-label', 'Cópia do mundo');
      sheet.append(t);
      if (out) {
        t.value = JSON.stringify(s);
        button('Selecionar tudo', () => {
          t.focus();
          t.select();
        });
      } else
        button('Abrir cópia', () => {
          try {
            if (t.value.length > 3000000) throw Error();
            const a = JSON.parse(t.value);
            if (!TDWorld.validate(a)) throw Error();
            a.id = crypto.randomUUID();
            enter(a);
            save();
          } catch {
            text('O conteúdo não é uma cópia de viagem válida.');
          }
        });
      button('Voltar', out ? pause : library);
    }
    function back() {
      if (scene === 'jogo') return pause();
      if (scene === 'perfis') {
        afterProfile = null;
        return title();
      }
      if (scene === 'título') return close();
      if (scene === 'fabricar' || scene === 'item') return inventory();
      if (scene === 'teclas') return settings();
      if (scene === 'pausa') return resume();
      if (worldLoaded) return pause();
      return title();
    }
    canvas.onpointermove = (ev) => {
      if (scene !== 'jogo') return;
      const b = canvas.getBoundingClientRect();
      play.r.pointer = art.aim(
        ((ev.clientX - b.left) * canvas.width) / b.width,
        ((ev.clientY - b.top) * canvas.height) / b.height,
      );
    };
    canvas.onpointerdown = (ev) => {
      if (scene === 'jogo') {
        canvas.focus();
        canvas.onpointermove(ev);
        act();
      }
    };
    window.addEventListener(
      'keydown',
      (ev) => {
        if (!isActive() || ev.target.closest?.('.lumear-pad-keyboard')) return;
        const k = ev.key.toLowerCase();
        if (scene !== 'jogo') {
          if (k === 'escape') {
            ev.preventDefault();
            ev.stopImmediatePropagation();
            back();
          }
          return;
        }
        ev.preventDefault();
        ev.stopImmediatePropagation();
        keys.add(k);
        if (ev.repeat) return;
        play.r.pointer = null;
        const b = prefs.keys;
        if (k === 'escape') pause();
        else if (k === b.mochila) inventory();
        else if (k === b.mapa) map();
        else if (k === b.pular) play.r.buffer = 0.15;
        else if (k === b.interagir) {
          const result = play.interact();
          if (result === 'baú') chest();
          else if (result === 'prisma') prism();
          else if (result === 'plantio') sow();
          else refreshHot();
        } else if (k === b.usar) act();
        else if (/^[1-5]$/.test(k)) {
          play.r.mode = Number(k) - 1;
          refreshHot();
        } else if (k === 'arrowdown' || k === 'arrowup') {
          play.r.pointer = null;
          play.r.aim = k === 'arrowdown' ? 1 : -1;
        }
      },
      { capture: true, signal: signal.signal },
    );
    window.addEventListener('keyup', (ev) => keys.delete(ev.key.toLowerCase()), { signal: signal.signal });
    window.addEventListener('blur', release, { signal: signal.signal });
    function dispose() {
      if (disposed) return;
      disposed = true;
      save();
      release();
      cancelAnimationFrame(frame);
      obs.disconnect();
      signal.abort();
      sound.close();
      root.remove();
      if (window.lumearTerras === bridge) delete window.lumearTerras;
    }
    window.addEventListener('pagehide', dispose, { signal: signal.signal });
    const bridge = {
      get active() {
        return !disposed && isActive();
      },
      get playing() {
        return scene === 'jogo';
      },
      get scope() {
        return sheet;
      },
      release,
      back,
      input(p) {
        padX = Math.abs(p.x) > 0.2 ? p.x : 0;
        padY = Math.abs(p.y) > 0.35 ? p.y : 0;

        play.r.pointer = null;
        play.r.aim = Math.sign(padY);
        if (p.back || p.menu) return pause();
        if (p.inventory) return actions();
        if (p.run) play.r.buffer = 0.15;
        if (p.confirm) act();
      },
    };
    window.lumearTerras = bridge;
    title();
    return { dispose };
  },
};
