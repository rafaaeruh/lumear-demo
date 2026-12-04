/* Terras Desconhecidas • Vale dos Sinos. All units in tiles, time in seconds. */
const TDWorld = (() => {
  const W = 24,
    H = 76;
  const tiles = ['ar', 'terra', 'pedra', 'cobre', 'cristal', 'tábua', 'areia', 'ferro', 'basalto'];
  const names = {
    ninho: 'Ninho do Pingo',
    muda: 'Muda de orvalho',
    orvalho: 'Figo de orvalho',
    esporo: 'Esporo-lanterna',
    tônico: 'Tônico de esporos',
    vidro: 'Vidro de duna',
    luneta: 'Luneta de âmbar',
    fóssil: 'Folha fossilizada',
    enguia: 'Enguia de vidro',
    lunar: 'Lambari-da-lua',
    gancho: 'Garras de escalada',
    parede: 'Parede de casca',
    porta: 'Porta de ramos',
    cama: 'Rede de linho',
    baú: 'Baú de viagem',
    fogo: 'Fogueira',
    sensor: 'Fotocélula',
    fio: 'Fio de cobre',
    farol: 'Farol de margem',
    alavanca: 'Chave manual',
    terra: 'Terra',
    pedra: 'Seixo',
    cobre: 'Cobre',
    cristal: 'Cristal de eco',
    madeira: 'Galho',
    tábua: 'Tábua',
    areia: 'Areia',
    ferro: 'Ferro',
    basalto: 'Basalto',
    semente: 'Semente de campânula',
    fruto: 'Campânula madura',
    peixe: 'Peixe-assobio',
    perola: 'Pérola de chuva',
    pá: 'Picareta de seixo',
    broca: 'Picareta de cobre',
    vara: 'Vara de junco',
    lança: 'Lança de cobre',
    banco: 'Bancada',
    lampião: 'Lampião de eco',
    escada: 'Escada',
    telha: 'Telha de casca',
    janela: 'Janela de âmbar',
    canteiro: 'Canteiro',
    ponte: 'Passarela',
    forno: 'Fornalha',
    lingote: 'Lingote',
    bateria: 'Pilha de eco',
    rega: 'Irrigador de orvalho',
  };
  const recipes = [
    ['pá', 1, { madeira: 2, pedra: 2 }],
    ['tábua', 4, { madeira: 1 }],
    ['banco', 1, { tábua: 4 }],
    ['escada', 4, { madeira: 1 }],
    ['canteiro', 2, { terra: 2, madeira: 1 }],
    ['vara', 1, { madeira: 3 }, 'banco'],
    ['lampião', 2, { cristal: 1, madeira: 1 }, 'banco'],
    ['ponte', 4, { tábua: 2 }],
    ['telha', 4, { madeira: 2 }],
    ['janela', 2, { areia: 2, madeira: 1 }, 'banco'],
    ['forno', 1, { pedra: 6, terra: 3 }, 'banco'],
    ['lingote', 1, { cobre: 2, madeira: 1 }, 'forno'],
    ['broca', 1, { lingote: 2, madeira: 2 }, 'banco'],
    ['lança', 1, { lingote: 1, madeira: 3 }, 'banco'],
    ['bateria', 1, { cristal: 2, ferro: 1 }, 'forno'],
    ['rega', 1, { bateria: 1, lingote: 1 }, 'banco'],
    ['parede', 6, { madeira: 1 }],
    ['porta', 1, { tábua: 2 }],
    ['cama', 1, { tábua: 3, semente: 1 }, 'banco'],
    ['baú', 1, { tábua: 4 }, 'banco'],
    ['fogo', 1, { pedra: 2, madeira: 2 }],
    ['fio', 6, { cobre: 1 }, 'banco'],
    ['alavanca', 1, { cobre: 1, tábua: 1 }, 'banco'],
    ['sensor', 1, { cristal: 1, lingote: 1 }, 'banco'],
    ['farol', 1, { bateria: 1, areia: 2 }, 'banco'],
    ['tônico', 2, { esporo: 1, fruto: 1 }, 'banco'],
    ['luneta', 1, { vidro: 2, lingote: 1 }, 'banco'],
    ['ninho', 1, { bateria: 1, fóssil: 1, lingote: 2 }, 'banco'],
  ];
  function hash(seed, x, y = 0) {
    let n = Math.imul(seed ^ Math.imul(x, 374761393) ^ Math.imul(y, 668265263), 1274126177);
    n = Math.imul(n ^ (n >>> 13), 2246822519);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function seedOf(str) {
    let n = 2166136261;
    for (const ch of str) n = Math.imul(n ^ ch.charCodeAt(0), 16777619);
    return n >>> 0;
  }
  function surface(s, x) {
    if (x >= -7 && x <= 8) return 21;
    if (x >= 9 && x <= 28) return 21 + Math.round(4 * Math.sin(((x - 9) * Math.PI) / 19) ** 2);
    const t = x < 0 ? x + 7 : x - 28;
    return (
      21 +
      Math.round(
        3 * Math.sin(t / 12) +
          2 * Math.sin(t / 6 + (s % 7)) * Math.min(1, Math.abs(t) / 10) +
          3 * Math.sin(t / 34),
      )
    );
  }
  function biome(s, x) {
    const z = x + Math.sin(x / 39 + (s % 7)) * 5;
    if (Math.abs(z) < 55) return 'vale';
    return ['cogumelos', 'dunas', 'vale'][(Math.floor((Math.abs(z) - 55) / 72) + (z < 0 ? 0 : 1)) % 3];
  }
  function forestTree(s, x) {
    return (
      biome(s, x) === 'vale' && !(x >= -3 && x <= 4) && !(x >= 10 && x <= 28) && ((x % 5) + 5) % 5 === 2
    );
  }
  function cave(s, x, y) {
    const d = y - surface(s, x);
    if (x >= -20 && x <= -10 && d >= 0 && Math.abs(y - (surface(s, -10) + (-10 - x) * 0.75)) < 2.2)
      return true;
    if (d < 5) return false;
    return (
      Math.abs(y - (32 + 4 * Math.sin(x / 11 + (s % 5)))) < 2.7 ||
      Math.abs(y - (47 + 6 * Math.sin(x / 17 + (s % 11)))) < 3.2 ||
      (d > 9 && Math.sin(x / 7 + y / 8 + (s % 8)) + Math.cos(x / 9 - y / 5) > 1.18)
    );
  }
  function prism(s, cell) {
    const x = cell * 50 - 15 + Math.floor(hash(s, cell, 82) * 5);
    let y = Math.round(32 + 4 * Math.sin(x / 11 + (s % 5)));
    while (y < H - 1 && cave(s, x, y)) y++;
    return { x, y: y - 1 };
  }
  function weather(s, t) {
    const day = Math.floor(t / 1440),
      hour = t % 1440;
    if (hour < 110 || hour > 1160) return 'brisa';
    return hash(s, day, Math.floor(hour / 180)) > 0.61 ? 'chuva' : 'brisa';
  }
  function cropTime(bed, wet = bed.water) {
    return bed.crop === 'muda' ? (wet ? 95 : 180) : wet ? 63 : 144;
  }
  function gardenHouse(e, x, y) {
    return (
      !!e.obj(x, y) &&
      e.obj(x, y).kind === 'cama' &&
      ['porta', 'lampião', 'parede'].every((k) => e.near(k, x, y))
    );
  }
  function generate(s, c) {
    const a = new Uint8Array(W * H);
    for (let i = 0; i < W; i++) {
      const x = c * W + i,
        h = surface(s, x),
        sand = biome(s, x) === 'dunas';
      for (let y = h; y < H; y++) {
        if (y < H - 1 && cave(s, x, y)) continue;
        const d = y - h,
          n = hash(s, Math.floor(x / 2), Math.floor(y / 2));
        a[y * W + i] =
          y === H - 1
            ? 8
            : d < 3
              ? sand || (x >= 13 && x <= 25)
                ? 6
                : 1
              : d > 19 && n > 0.87
                ? 7
                : d > 6 && n < 0.09
                  ? 4
                  : n > 0.78
                    ? 3
                    : 2;
      }
    }
    return a;
  }
  function create(name, seed, mode) {
    return {
      version: 1,
      id: crypto.randomUUID(),
      name,
      seed,
      mode,
      x: 1,
      y: 19,
      time: 0,
      hp: 5,
      stamina: 100,
      winded: false,
      bag: {},
      edits: {},
      objects: {},
      found: {},
      notes: {},
      voices: [],
      hits: 0,
      friend: false,
    };
  }
  function validate(s) {
    const record = (v) => v && typeof v === 'object' && !Array.isArray(v);
    const stock = (v) =>
      record(v) &&
      Object.entries(v).every(([k, n]) => Object.hasOwn(names, k) && Number.isSafeInteger(n) && n >= 0);
    const coord = (k) => /^-?\d{1,8},-?\d{1,3}$/.test(k);
    return (
      record(s) &&
      s.version === 1 &&
      typeof s.id === 'string' &&
      typeof s.name === 'string' &&
      typeof s.seed === 'string' &&
      ['Aventura', 'Criativo', 'Tranquilo'].includes(s.mode) &&
      ['x', 'y', 'time', 'hp'].every((k) => Number.isFinite(s[k])) &&
      Math.abs(s.x) < 1e7 &&
      s.y >= -100 &&
      s.y < H &&
      s.time >= 0 &&
      s.hp >= 0 &&
      s.hp <= 5 &&
      (s.stamina === undefined || (Number.isFinite(s.stamina) && s.stamina >= 0 && s.stamina <= 100)) &&
      (s.winded === undefined || typeof s.winded === 'boolean') &&
      stock(s.bag) &&
      ['edits', 'objects', 'found', 'notes'].every((k) => record(s[k])) &&
      Object.entries(s.notes).every(([k, v]) => typeof v === 'string' && k !== '__proto__') &&
      Object.values(s.found).every(Number.isFinite) &&
      Object.entries(s.edits).every(
        ([k, v]) => coord(k) && Number.isInteger(v) && v >= 0 && v < tiles.length,
      ) &&
      Object.entries(s.objects).every(
        ([k, o]) =>
          coord(k) &&
          record(o) &&
          Object.hasOwn(names, o.kind) &&
          (o.stock == null || stock(o.stock)) &&
          (o.planted == null || Number.isFinite(o.planted)),
      ) &&
      Array.isArray(s.voices) &&
      s.voices.length <= 3 &&
      s.voices.every((v, i) => v === ['bronze', 'folha', 'água'][i])
    );
  }
  function engine(s) {
    const seed = seedOf(s.seed),
      chunks = new Map(),
      key = (x, y) => x + ',' + y;
    function tile(x, y) {
      x = Math.floor(x);
      y = Math.floor(y);
      if (y < 0) return 0;
      if (y >= H) return 8;
      const k = key(x, y);
      if (Object.hasOwn(s.edits, k)) return s.edits[k];
      const c = Math.floor(x / W);
      if (!chunks.has(c)) {
        if (chunks.size >= 10) chunks.delete(chunks.keys().next().value);
        chunks.set(c, generate(seed, c));
      }
      return chunks.get(c)[y * W + x - c * W];
    }
    const obj = (x, y) => s.objects[key(Math.floor(x), Math.floor(y))];
    function near(kind, x = s.x, y = s.y) {
      for (let j = Math.floor(y) - 3; j <= y + 3; j++)
        for (let i = Math.floor(x) - 3; i <= x + 3; i++) if (obj(i, j)?.kind === kind) return true;
      return false;
    }
    const give = (k, n = 1) => (s.bag[k] = (s.bag[k] || 0) + n);
    const has = (cost) => s.mode === 'Criativo' || Object.entries(cost).every(([k, n]) => s.bag[k] >= n);
    function pay(cost) {
      if (s.mode !== 'Criativo') for (const [k, n] of Object.entries(cost)) give(k, -n);
    }
    function craft(r) {
      if (!has(r[2]) || (r[3] && !near(r[3]) && s.mode !== 'Criativo')) return false;
      pay(r[2]);
      give(r[0], r[1]);
      return true;
    }
    function solid(x, y) {
      const o = obj(x, y);
      return tile(x, y) > 0 || o?.kind === 'ponte' || (o?.kind === 'porta' && !o.open);
    }
    // A short horizontal bus lets a switch or photocell power a lamp through visible wire.
    function tend(x, y) {
      const n = obj(x, y);
      if (n?.kind !== 'ninho') return 0;
      n.stock ||= {};
      let gathered = 0;
      for (let j = y - 2; j <= y + 2; j++)
        for (let i = x - 3; i <= x + 3; i++) {
          const bed = obj(i, j);
          if (bed?.kind !== 'canteiro' || bed.planted == null) continue;
          const cycle = cropTime(bed, bed.water || near('rega', i, j));
          const harvests = Math.max(0, Math.floor((s.time - Math.max(bed.planted, n.since || 0)) / cycle));
          if (harvests) {
            bed.planted = s.time - ((s.time - Math.max(bed.planted, n.since || 0)) % cycle);
            const crop = bed.crop === 'muda' ? 'orvalho' : 'fruto';
            n.stock[crop] = (n.stock[crop] || 0) + 2 * harvests;
            gathered += 2 * harvests;
          }
        }

      return gathered;
    }
    function settleGarden(x, y, radiusX = 3, radiusY = 2) {
      for (let j = Math.floor(y) - radiusY; j <= Math.floor(y) + radiusY; j++)
        for (let i = Math.floor(x) - radiusX; i <= Math.floor(x) + radiusX; i++)
          if (obj(i, j)?.kind === 'ninho') tend(i, j);
    }
    function powered(x, y) {
      for (const dir of [-1, 1])
        for (let n = 1; n <= 12; n++) {
          const o = obj(x + n * dir, y);
          if (
            (o?.kind === 'alavanca' && o.open) ||
            (o?.kind === 'sensor' && s.time % 1440 >= 600 && s.time % 1440 < 1040)
          )
            return true;
          if (o?.kind !== 'fio') break;
        }
      return false;
    }
    const wet = (x, y) => x >= 12 && x < 26 && y >= 22 && y < surface(seed, Math.floor(x)) && !tile(x, y);
    return {
      seed,
      chunks,
      tile,
      obj,
      near,
      has,
      pay,
      give,
      craft,
      solid,
      wet,
      key,
      powered,
      tend,
      settleGarden,
    };
  }
  return {
    W,
    H,
    tiles,
    names,
    recipes,
    hash,
    seedOf,
    surface,
    cave,
    create,
    validate,
    engine,
    prism,
    weather,
    biome,
    forestTree,
    cropTime,
    gardenHouse,
  };
})();
