const TDPlay = (() => {
  const { surface, names } = TDWorld;
  const modes = ['Explorar', 'Minerar', 'Construir', 'Pescar', 'Defender'];
  const builds = [
    'tábua',
    'ponte',
    'escada',
    'banco',
    'canteiro',
    'lampião',
    'forno',
    'janela',
    'telha',
    'rega',
    'parede',
    'porta',
    'cama',
    'baú',
    'fogo',
    'fio',
    'sensor',
    'alavanca',
    'farol',
    'ninho',
  ];
  function session(s, notify, chime) {
    s.stamina ??= 100;
    s.winded ??= s.stamina === 0;
    const e = TDWorld.engine(s),
      r = {
        vx: 0,
        sprinting: false,
        recoveryDelay: 0,
        vy: 0,
        face: 1,
        aim: 0,
        coyote: 0,
        buffer: 0,
        swing: 0,
        mode: 0,
        block: 0,
        charge: 0,
        last: '',
        immune: 0,
        bite: null,
        enemy: null,
        quiet: 0,
        particles: Array.from({ length: 20 }, () => ({ life: 0 })),
        snail: { x: 5, y: 21 },
        pointer: null,
      };
    const creative = s.mode === 'Criativo',
      height = (x) => surface(e.seed, Math.floor(x));
    function note(id, msg) {
      if (!Object.hasOwn(s.notes, id)) {
        s.notes[id] = msg;
        notify(msg);
        chime('descoberta');
      }
    }
    function burst(x, y, color) {
      for (let n = 0; n < 5; n++) {
        const p = r.particles.find((v) => v.life <= 0);
        if (p)
          Object.assign(p, {
            x,
            y,
            vx: (Math.random() - 0.5) * 2,
            vy: -Math.random() * 2,
            life: 0.35,
            color,
          });
      }
    }
    function collides(x, y) {
      return [x - 0.29, x + 0.29].some((a) => [y - 0.02, y - 0.55, y - 1.02].some((b) => e.solid(a, b)));
    }
    function step(dt, dx, dy, run) {
      s.time += dt;
      r.swing = Math.max(0, r.swing - dt);
      r.immune = Math.max(0, r.immune - dt);
      r.quiet = Math.max(0, r.quiet - dt);
      const swim = e.wet(s.x, s.y - 0.3),
        climb =
          e.obj(s.x, s.y - 0.4)?.kind === 'escada' ||
          (s.bag.gancho && (e.solid(s.x - 0.4, s.y - 0.5) || e.solid(s.x + 0.4, s.y - 0.5))),
        ground = collides(s.x, s.y + 0.05);
      r.buffer -= dt;
      r.coyote = ground ? 0.12 : r.coyote - dt;
      if (dx) r.face = Math.sign(dx);
      const sprint = run && !s.winded && s.stamina > 0;
      r.vx = dx * (sprint ? 6.3 : 3.8) * (swim ? 0.65 : 1);
      if (r.buffer > 0 && (r.coyote > 0 || swim || climb || creative)) {
        r.vy = swim ? -5 : -8.7;
        r.buffer = 0;
        r.coyote = 0;
        chime('pulo');
      }
      r.vy = climb && dy ? dy * 3 : Math.min(swim ? 2.4 : 13, r.vy + (swim ? 8 : 22) * dt);
      const previousX = s.x;
      const nx = s.x + r.vx * dt;
      if (!collides(nx, s.y)) {
        s.x = nx;
      } else if (ground && !collides(nx, s.y - 1) && !collides(s.x, s.y - 1)) {
        s.x = nx;
        s.y -= 1;
      }
      r.sprinting = sprint && s.x !== previousX;
      if (r.sprinting) {
        s.stamina = Math.max(0, s.stamina - 16 * Math.abs(dx) * dt);
        r.recoveryDelay = 0.65;
        if (s.stamina === 0) s.winded = true;
      } else {
        r.recoveryDelay = Math.max(0, r.recoveryDelay - dt);
        if (r.recoveryDelay === 0) s.stamina = Math.min(100, s.stamina + 22 * dt);
        if (s.stamina >= 35) s.winded = false;
      }
      const ny = s.y + r.vy * dt;
      if (collides(s.x, ny)) {
        if (r.vy > 0) s.y = Math.round(s.y * 1e5) / 1e5;
        r.vy = 0;
      } else s.y = ny;
      const cadence = r.sprinting ? 4.4 : 2.8;
      if (
        s.x !== previousX &&
        ground &&
        Math.floor(s.time * cadence) !== Math.floor((s.time - dt) * cadence)
      )
        chime(swim ? 'gota' : 'passo');
      const snail = r.snail,
        goal = s.friend ? s.x - 1.5 : 5 + Math.sin(s.time * 0.19) * 1.5;
      if (Math.abs(goal - snail.x) > 0.45) snail.x += Math.sign(goal - snail.x) * dt * 0.73;
      snail.y = height(snail.x);
      const boss = r.boss;
      if (boss) {
        const age = s.time - boss.start,
          period = boss.hp <= 2 ? 3.6 : 5,
          beat = Math.floor(age / period);
        boss.x += Math.sign(s.x - boss.x) * dt * (age % period > period - 1 ? 0.1 : 0.7);
        boss.y = height(boss.x);
        if (age % period > period - 0.65 && boss.warn !== beat) {
          boss.warn = beat;
          chime('madeira');
          notify('O guardião recolhe as raízes…');
        }
        if (beat !== boss.beat) {
          boss.beat = beat;
          boss.wave = s.time;
          boss.origin = boss.x;
          chime('pedra');
        }
        if (boss.wave != null) {
          const radius = (s.time - boss.wave) * 3.375;
          if (radius > 10) boss.wave = null;
          else if (
            !r.immune &&
            !creative &&
            Math.abs(Math.abs(s.x - boss.origin) - radius) < 0.47 &&
            s.y > height(s.x) - 0.55
          ) {
            s.hp--;
            r.immune = 2;
            notify('Salte sobre a raiz quando ela romper a terra.');
            if (s.hp <= 0) {
              s.hp = 5;
              s.x = 1;
              s.y = 20;
              r.boss = null;
              notify('Lume encontrou a trilha de volta. O bosque voltou a dormir.');
            }
          }
        }
        if (Math.abs(s.x + 36) > 14) {
          r.boss = null;
          notify('O guardião se curva e volta a criar raízes.');
        }
      }
      const hostile = (s.time % 1440 > 600 && s.time % 1440 < 1040) || s.y > height(s.x) + 6;
      if (!r.boss && !creative && hostile && !e.near('fogo') && !r.quiet && !r.enemy) {
        r.enemy = { x: s.x + 7, y: s.y - 2, phase: 0, home: s.y - 2 };
      }
      const m = r.enemy;
      if (m) {
        m.phase += dt;
        const dash = m.phase % 4.5 > 3.45;
        m.x += Math.sign(s.x - m.x) * dt * (dash ? 3.5 : 0.65);
        m.y += (s.y - (dash ? 0.6 : 2.1) + Math.sin(m.phase * 2) * 0.6 - m.y) * dt * 2;
        if (!hostile || Math.abs(s.x - m.x) > 14 || e.near('fogo')) {
          r.enemy = null;
          r.quiet = 6;
        } else if (!r.immune && Math.hypot(m.x - s.x, m.y - s.y + 0.6) < 0.72) {
          s.hp--;
          r.immune = 3;
          chime('pedra');
          notify('A mariposa recolhe as asas antes de mergulhar.');
          if (s.hp <= 0) {
            s.x = 1;
            s.y = 20;
            s.hp = 5;
            r.enemy = null;
            r.quiet = 30;
            if (!s.softDefeat && s.mode === 'Aventura' && s.bag.fruto) e.give('fruto', -1);
            notify('Lume trouxe você de volta aos destroços.');
          }
        }
      }
      for (const p of r.particles)
        if (p.life > 0) {
          p.life -= dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 7 * dt;
        }
      if (r.bite && s.time > r.bite + 2) {
        r.bite = null;
        notify('O peixe soltou a linha. Lume jura que era enorme.');
      }
      if (s.y > height(s.x) + 5)
        note('gruta', 'Nas paredes, três sulcos repetem a ordem das vozes: bronze, folha e água.');
    }
    function target() {
      let [x, y] = r.pointer || [Math.floor(s.x) + r.face, Math.floor(s.y - 0.25) + r.aim];
      return {
        x,
        y,
        build: r.mode === 2 ? builds[r.block] : null,
        damage: r.charge > 0 && r.last === e.key(x, y),
      };
    }
    function reachable(x, y) {
      return Math.hypot(x + 0.5 - s.x, y + 0.5 - s.y + 0.55) <= 3.45;
    }
    function work(x, y) {
      if (!reachable(x, y)) return notify('Chegue mais perto.');
      const k = e.key(x, y),
        o = e.obj(x, y),
        id = e.tile(x, y),
        above = e.obj(x, y - 1);
      if (
        [
          [-2, 2],
          [-36, 1],
          [28, 1],
        ].some(
          ([a, w]) =>
            Math.abs(x - a) <= w &&
            ((y === height(x) && r.mode === 1) || (y === height(x) - 1 && r.mode === 2)),
        )
      )
        return notify('A fundação antiga sustenta este lugar.');
      if (
        r.mode === 1 &&
        !o &&
        !id &&
        y === height(x) - 1 &&
        TDWorld.forestTree(e.seed, x) &&
        !(s.found['tree' + x] > s.time)
      ) {
        r.charge = r.last === k ? r.charge + 1 : 1;
        r.last = k;
        burst(x + 0.4, y + 0.5, '#ae915e');
        chime('madeira');
        if (r.charge >= 2) {
          r.charge = 0;
          e.give('madeira', 4);
          s.found['tree' + x] = s.time + 360;
          noteOrSay('lenha', 'Quatro galhos de uma vez. Um broto ficou junto ao toco.');
          return true;
        }
        return notify('A casca estala. Bata mais uma vez.');
      }
      if (r.mode === 2) {
        const b = builds[r.block];
        if (id || o || !e.has({ [b]: 1 }))
          return notify(id || o ? 'Esse espaço já está ocupado.' : 'Fabrique ' + names[b] + ' na mochila.');
        if (
          !e.solid(x, y + 1) &&
          !(b === 'escada' && e.obj(x, y + 1)?.kind === 'escada') &&
          !(
            ['tábua', 'ponte', 'telha', 'janela', 'parede', 'fio'].includes(b) &&
            [
              [-1, 0],
              [1, 0],
              [0, -1],
            ].some(([i, j]) => e.solid(x + i, y + j) || e.obj(x + i, y + j))
          )
        )
          return notify('Falta apoio para construir aqui.');
        if (
          ['tábua', 'ponte', 'porta'].includes(b) &&
          Math.abs(s.x - x - 0.5) < 0.8 &&
          y < s.y &&
          y + 1 > s.y - 1.05
        )
          return notify('Dê um passo para o lado.');
        if (b === 'rega') e.settleGarden(x, y, 6, 5);
        e.pay({ [b]: 1 });
        if (b === 'tábua') s.edits[k] = 5;
        else s.objects[k] = { kind: b, ...(b === 'ninho' ? { since: s.time } : {}) };
        chime('madeira');
        note('abrigo', 'Primeira construção. Até Lume quer uma janela.');
        return true;
      }
      if (above && !['escada', 'janela', 'telha'].includes(above.kind))
        return notify('Recolha primeiro o objeto apoiado aqui.');
      if (o) {
        if (o.kind === 'rega') e.settleGarden(x, y, 6, 5);
        if (o.kind === 'canteiro') e.settleGarden(x, y);
        if (o.kind === 'ninho') e.tend(x, y);
        if (['baú', 'ninho'].includes(o.kind) && Object.values(o.stock || {}).some((n) => n > 0))
          return notify('Esvazie o baú antes de recolhê-lo.');
        e.give(o.kind);
        delete s.objects[k];
        chime('madeira');
        return true;
      }
      if (!id || id === 8) return notify(id ? 'A rocha-mãe não cede.' : 'Mire um bloco ao alcance.');
      if (id !== 1 && id !== 6 && id !== 5 && !creative && !s.bag.pá && !s.bag.broca)
        return notify('Uma picareta de seixo abre essa rocha.');
      if (id === 7 && !creative && !s.bag.broca) return notify('Para o ferro, use a picareta de cobre.');
      r.charge = r.last === k ? r.charge + 1 : 1;
      r.last = k;
      chime(id === 1 ? 'passo' : 'pedra');
      burst(x + 0.5, y + 0.5, id === 4 ? '#b3dfcd' : '#d0a681');
      if (r.charge >= (creative || s.bag.broca || [1, 5, 6].includes(id) ? 1 : 2)) {
        s.edits[k] = 0;
        e.give(TDWorld.tiles[id]);
        r.charge = 0;
        notify('+1 ' + names[TDWorld.tiles[id]]);
        return true;
      }
    }
    function botanist() {
      const home = s.home;
      if (home && TDWorld.gardenHouse(e, home.x, home.y)) {
        for (const dx of [2, -2, 1, -1]) {
          const x = home.x + dx;
          if (!e.obj(x, home.y) && !e.solid(x, home.y) && e.solid(x, home.y + 1))
            return { x: x + 0.5, y: home.y + 1 };
        }
      }
      return { x: -73, y: height(-73) };
    }
    function plant(b, kind) {
      if (!e.has({ [kind]: 1 })) return false;
      e.pay({ [kind]: 1 });
      b.crop = kind;
      b.planted = s.time;
      b.water = e.near('rega');
      chime('gota');
      notify(
        kind === 'muda'
          ? 'Muda plantada. Os figos voltam a brotar depois da colheita.'
          : 'Campânula plantada. Interaja outra vez para regar.',
      );
      return true;
    }
    function site() {
      const x = Math.round(s.x),
        cell = Math.round((x + 15) / 50),
        p = TDWorld.prism(e.seed, cell);
      if (Math.abs(x - p.x) <= 1 && Math.abs(s.y - p.y) <= 2.5) return { kind: 'prisma', x: p.x, cell };
      if (s.y < height(x) - 2 || s.y > height(x) + 1.2) return null;
      for (const n of [x, x - 1, x + 1]) {
        const zone = TDWorld.biome(e.seed, n);
        if (zone === 'cogumelos' && n % 4 === 0 && e.tile(n, height(n))) return { kind: 'cogumelo', x: n };
        if (zone === 'dunas' && n % 17 === 0 && e.tile(n, height(n))) return { kind: 'sopro', x: n };
        if (n === -36) return { kind: 'guardião', x: n };
        if (n === 28) return { kind: 'barqueira', x: n };
        if (n === -2) return { kind: 'máquina', x: n };
        if (n % 3 === 0 && !e.wet(n, height(n) - 0.1) && e.tile(n, height(n))) {
          const type = ['madeira', 'pedra', 'semente'][(((n / 3) % 3) + 3) % 3];
          return { kind: type, x: n };
        }
      }
      return null;
    }
    function bed() {
      for (let i = -1; i <= 1; i++)
        for (let j = -1; j <= 1; j++) {
          const o = e.obj(s.x + i, s.y - 0.3 + j);
          if (o?.kind === 'canteiro') return o;
        }
    }
    function fixture() {
      const a = target(),
        cells = [
          [a.x, a.y],
          [Math.floor(s.x), Math.floor(s.y - 0.2)],
          [Math.floor(s.x) - r.face, Math.floor(s.y - 0.2)],
        ];
      for (const [x, y] of cells) {
        if (!reachable(x, y)) continue;
        const o = e.obj(x, y);
        if (['porta', 'cama', 'baú', 'alavanca', 'farol', 'ninho'].includes(o?.kind)) {
          if (o.kind === 'ninho') r.nest = [x, y];
          return o;
        }
      }
    }
    function interact() {
      const f = fixture();
      if (f) {
        if (f.kind === 'porta' || f.kind === 'alavanca') {
          if (f.kind === 'porta' && f.open && e.obj(s.x, s.y - 0.3) === f)
            return notify('Saia do vão para fechar a porta.');
          f.open = !f.open;
          chime('madeira');
          return notify(
            f.kind === 'porta'
              ? f.open
                ? 'Porta aberta.'
                : 'Porta fechada.'
              : f.open
                ? 'Circuito ligado.'
                : 'Circuito desligado.',
          );
        }
        if (f.kind === 'cama') {
          if (s.notes.botânica && (!s.home || !TDWorld.gardenHouse(e, s.home.x, s.home.y))) {
            for (let y = Math.floor(s.y) - 3; y <= s.y + 3; y++)
              for (let x = Math.floor(s.x) - 3; x <= s.x + 3; x++)
                if (e.obj(x, y) === f && TDWorld.gardenHouse(e, x, y)) {
                  s.home = { x, y };
                  note(
                    'vizinha',
                    'Ada encontrou a rede com porta, parede e lampião. Amanhã ela quer mostrar o que brotou.',
                  );
                  return;
                }
          }

          s.time += s.time % 1440 < 600 ? 620 - (s.time % 1440) : 1440 - (s.time % 1440);
          s.hp = 5;
          r.enemy = null;
          r.bite = null;
          return notify('Você descansou. O vale mudou de luz.');
        }
        if (f.kind === 'baú' || f.kind === 'ninho') {
          if (f.kind === 'ninho') {
            e.tend(...r.nest);
            note(
              'pingo',
              'Pingo cuida dos canteiros plantados até três passos de seu ninho. Ele guarda os frutos e replanta as sementes.',
            );
          }
          r.chest = f;
          return 'baú';
        }
        return notify(
          'O farol recebe energia pela lateral. Ligue uma chave ou fotocélula usando até onze fios.',
        );
      }
      const ada = botanist();
      if (Math.abs(s.x - ada.x) < 1.1 && Math.abs(s.y - ada.y) < 1.6) {
        if (!s.notes.botânica)
          return note(
            'botânica',
            'Ada coleciona sementes que fazem barulho. “Troco uma muda por dois esporos. Se tiver uma rede perto de porta, parede e lampião, adoro visitas!”',
          );
        if (e.has({ esporo: 2 })) {
          e.pay({ esporo: 2 });
          e.give('muda');
          chime('gota');
          return notify(
            'Ada embrulhou a muda de orvalho numa folha. Depois de colher, deixe as raízes no canteiro.',
          );
        }
        return notify(
          'Ada está anotando o sotaque de uma semente. Traga dois esporos para trocar por uma muda.',
        );
      }
      const b = bed();
      if (b) {
        e.settleGarden(s.x, s.y - 0.3, 4, 3);
        if (b.planted == null) {
          if (s.bag.muda) {
            r.bed = b;
            return 'plantio';
          }
          if (!plant(b, 'semente')) return notify('Procure sementes nas moitas.');
          return;
        }
        if (e.near('rega') || TDWorld.weather(e.seed, s.time) === 'chuva') b.water = true;
        if (s.time - b.planted >= TDWorld.cropTime(b)) {
          if (b.crop === 'muda') {
            b.planted = s.time;
            e.give('orvalho', 2);
            return noteOrSay(
              'pomar',
              'Os figos ficaram translúcidos. Você colheu dois e o pé vai produzir outra vez.',
            );
          }
          delete b.planted;
          delete b.water;
          e.give('fruto', 2);
          e.give('semente', 2);
          return noteOrSay(
            'colheita',
            'As campânulas tilintam quando maduras. Colheita: dois frutos e duas sementes.',
          );
        }
        b.water = true;
        chime('gota');
        return notify(
          'Solo úmido. Faltam ' +
            Math.max(1, Math.ceil(TDWorld.cropTime(b, true) - s.time + b.planted)) +
            ' s para a flor abrir.',
        );
      }
      const a = site();
      if (a?.kind === 'cogumelo') {
        const k = 'sp' + a.x;
        if (s.found[k] > s.time) return notify('O chapéu está recarregando sua luz.');
        s.found[k] = s.time + 95;
        e.give('esporo', 2);
        chime('gota');
        return noteOrSay(
          'micélio',
          'Dois esporos acenderam seu bolso. Com campânula viram tônico na bancada.',
        );
      }
      if (a?.kind === 'sopro') {
        const k = 'duna' + a.x;
        if (s.found[k]) return notify('A concha de pedra ainda assobia com o vento.');
        s.found[k] = 1;
        e.give('vidro', 2);
        chime('descoberta');
        return noteOrSay('vidro', 'A areia cantou. Dentro do tubo havia vidro de duna, polido pelo vento.');
      }
      if (a?.kind === 'prisma') {
        const key = 'eco' + a.cell;
        if (s.found[key]) return notify('O prisma repete bem baixinho a sua última canção.');
        r.prism = a;
        return 'prisma';
      }
      if (a?.kind === 'guardião') {
        if (s.notes['raiz']) return notify('O guardião deixa Mimo dormir entre as galhadas.');
        if (r.boss)
          return notify('O chão estala antes de cada onda. Salte e aproxime-se entre as batidas.');
        if (!creative && !s.bag.lança)
          return notify(
            'Uma inscrição mostra uma lança tocando a pedra. Uma lança de cobre deve acordá-la.',
          );
        r.boss = { x: -36, y: height(-36), hp: 5, start: s.time, beat: 0, wave: null };
        r.enemy = null;
        r.mode = 4;
        chime('descoberta');
        return notify(
          'O Guardião das Raízes ergue as galhadas. Salte as ondas e toque seu sino com a lança.',
        );
      }
      if (a?.kind === 'barqueira') {
        if (s.bag.perola && !s.notes['estela']) {
          e.give('perola', -1);
          e.give('bateria');
          return note(
            'estela',
            'Iara reconheceu a nuvem na pérola. Em troca, deu a você a pilha que acendia o farol.',
          );
        }
        const lines = [
          '“Quando a boia some, puxe. Se ela falar com você, me chame primeiro.”',
          '“O cobre dorme sob as raízes. Às vezes escuto ele sonhando.”',
          '“Meu barco está secando. Já faz três gerações, mas não quero apressar.”',
        ];
        const count = s.found.iara || 0;
        s.found.iara = count + 1;
        return noteOrSay(
          'barqueira',
          'Iara, a barqueira: ' +
            (s.voices.length === 3
              ? '“Também ouvi a gravação. Amanhã vou remendar o barco.”'
              : lines[count % lines.length]),
        );
      }
      if (a?.kind === 'máquina') {
        const voices = [
            ['bronze', 'lingote'],
            ['folha', 'fruto'],
            ['água', 'peixe'],
          ],
          next = voices[s.voices.length];
        if (!next)
          return notify(
            'O coro toca de novo. A gravação diz: “Partimos seguindo o rio. Deixamos a luz acesa.”',
          );
        if (next[1] === 'peixe' && !s.bag.peixe)
          next[1] = s.bag.enguia ? 'enguia' : s.bag.lunar ? 'lunar' : 'peixe';
        if (!e.has({ [next[1]]: 1 }))
          return notify('Encaixe da voz de ' + next[0] + ' · traga ' + names[next[1]] + '.');
        e.pay({ [next[1]]: 1 });
        s.voices.push(next[0]);
        chime('descoberta');
        return note(
          'voz' + next[0],
          s.voices.length === 3
            ? 'O coro acordou. De dentro da máquina veio a voz de alguém que ainda espera na outra margem.'
            : 'A voz de ' + next[0] + ' voltou a cantar.',
        );
      }
      if (
        Math.abs(s.x - r.snail.x) < 1.6 &&
        Math.abs(s.y - r.snail.y) < 1.8 &&
        (!a || (s.bag.fruto && !s.friend))
      ) {
        if (s.bag.fruto && !s.friend) {
          e.give('fruto', -1);
          s.friend = true;
          return note(
            'carona',
            'Mimo aceitou uma campânula. Agora segue suas pegadas, com a urgência de uma alface.',
          );
        }
        chime('gota');
        return notify('Mimo recolhe os olhos. Um deles volta para espiar.');
      }
      if (a) {
        const k = 's' + a.x;
        if (s.found[k] > s.time)
          return notify('A moita volta a dar recursos em ' + Math.ceil(s.found[k] - s.time) + ' s.');
        s.found[k] = s.time + 45;
        e.give(a.kind, 2);
        chime('madeira');
        return notify('+2 ' + names[a.kind] + ' · guardados na mochila.');
      }
      if (s.bag.fruto && s.hp < 5) {
        e.give('fruto', -1);
        s.hp = Math.min(5, s.hp + 2);
        return notify('A campânula recuperou dois pontos de vida.');
      }
      return notify('Lume fareja os galhos, seixos e sementes da trilha.');
    }
    function noteOrSay(id, msg) {
      if (s.notes[id]) notify(msg);
      else note(id, msg);
    }
    function fish() {
      if (!creative && !s.bag.vara) return notify('Fabrique uma vara na bancada.');
      if (Math.abs(s.x - 19) > 8 || Math.abs(s.y - 22) > 4) return notify('Aproxime-se do lago a leste.');
      if (!r.bite) {
        r.bite = s.time + 1.8 + TDWorld.hash(e.seed, Math.floor(s.time)) * 2;
        chime('gota');
        return notify('Linha na água. Espere a boia afundar.');
      }
      if (s.time < r.bite) {
        r.bite = null;
        return notify('Cedo demais: a isca ainda estava descendo.');
      }
      r.bite = null;
      const rare = TDWorld.hash(e.seed, Math.floor(s.time)) > (s.time % 1440 > 600 ? 0.65 : 0.88);
      const fish = rare
        ? 'perola'
        : TDWorld.weather(e.seed, s.time) === 'chuva'
          ? 'enguia'
          : s.time % 1440 > 600 && s.time % 1440 < 1040
            ? 'lunar'
            : 'peixe';
      e.give(fish);
      noteOrSay(
        fish === 'peixe' ? 'pescaria' : fish,
        {
          peixe: 'O peixe-assobio canta uma nota quando salta da água.',
          enguia: 'Com a chuva vem a enguia de vidro. Dá para ver a última bolha que engoliu.',
          lunar: 'O lambari-da-lua tem uma estrela desenhada em cada escama.',
          perola: 'Uma pérola de chuva! Há uma nuvem minúscula presa nela.',
        }[fish],
      );
      chime('descoberta');
    }
    function use() {
      const a = target();
      r.swing = 0.32;
      if (r.mode === 0) return interact();
      if (r.mode === 1 || r.mode === 2) return work(a.x, a.y);
      if (r.mode === 3) return fish();
      chime('pulo');
      const b = r.boss;
      if (b && Math.abs(b.x - s.x) < 3.4 && Math.abs(b.y - s.y) < 2.5 && s.time >= (b.nextHit || 0)) {
        b.hp--;
        b.nextHit = s.time + 0.8;
        burst(b.x, b.y - 1, '#f1c98b');
        chime('pedra');
        if (!b.hp) {
          r.boss = null;
          e.give('cristal', 5);
          e.give('bateria');
          note(
            'raiz',
            'A última nota desfez o nó das raízes. Você encontrou uma pilha de eco e cinco cristais no antigo sino.',
          );
        } else notify('O sino respondeu. Restam ' + b.hp + ' notas.');
        return;
      }
      const m = r.enemy;
      if (m && Math.hypot(s.x - m.x, s.y - m.y) < (s.bag.lança ? 3.8 : 2.2)) {
        burst(m.x, m.y, '#efc7a2');
        r.enemy = null;
        r.quiet = s.mode === 'Tranquilo' ? 120 : 32;
        s.hits++;
        e.give('cristal');
        noteOrSay('asa', 'A mariposa bate em retirada. Uma escama cristalina ficou para trás.');
      }
    }
    function context() {
      const npc = botanist();
      if (r.mode === 0 && Math.abs(s.x - npc.x) < 1.1 && Math.abs(s.y - npc.y) < 1.6 && !fixture())
        return 'Ada · conversar';
      const f = fixture(),
        b = bed(),
        a = site();
      if (a?.kind === 'cogumelo') return 'Cogumelo-lanterna · recolher esporos';
      if (a?.kind === 'sopro') return 'Tubo de vento · escutar';
      if (r.mode === 0 && f) return names[f.kind] + ' · interagir';
      if (r.boss) return 'Guardião das Raízes · ' + r.boss.hp + '/5';
      if (a?.kind === 'prisma') return 'Prisma de escuta · afinar';
      if (a?.kind === 'guardião') return 'Pedra do guardião · escutar';
      if (a?.kind === 'barqueira') return 'Iara · conversar';
      if (r.bite) return s.time >= r.bite ? 'A boia afundou! Puxe agora.' : 'A boia dança na água…';
      if (r.mode === 2) return 'Construir · ' + names[builds[r.block]];
      if (r.mode !== 0) return modes[r.mode];
      if (b) return 'Canteiro · cuidar';
      if (a)
        return a.kind === 'máquina'
          ? 'Coro de bronze · examinar'
          : 'Recolher ' + names[a.kind].toLowerCase();
      if (Math.abs(s.x - r.snail.x) < 1.7) return 'Mimo · cumprimentar';
      return 'Explorar';
    }
    return { e, r, step, target, context, use, interact, note, plant, botanist };
  }
  return { session, modes, builds };
})();
