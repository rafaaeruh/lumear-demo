import { maps } from "../world";
type Item = [string, number, number, string?];
type Guest = [
  name: string,
  x: number,
  y: number,
  line: string,
  phase: number,
  activity: string,
];
export interface Room {
  id: string;
  name: string;
  door: string;
  offset: number;
  exit: number;
  floor: number[][];
  palette: string[];
  windows: number[];
  rugs: number[][];
  items: Item[];
  guests: Guest[];
  feature: string;
}
function room(
  index: number,
  offset: number,
  name: string,
  exit: number,
  floor: number[][],
  palette: string,
  windows: number[],
  rugs: number[][],
  items: Item[],
  guests: Guest[],
  feature: string,
): Room {
  return {
    id: "interior-" + index,
    door: "casa" + index,
    offset,
    name,
    exit,
    floor,
    palette: palette.split(" "),
    windows,
    rugs,
    items,
    guests,
    feature,
  };
}
export const rooms = [
  room(
    0,
    -3,
    "Casa do Explorador",
    321,
    [
      [110, 111],
      [528, 111],
      [528, 238],
      [486, 238],
      [486, 295],
      [110, 295],
    ],
    "#efcfba #cf9b85 #efb4bc #976878",
    [310],
    [[298, 210, 124, 70]],
    [
      [
        "bed",
        160,
        194,
        "Na dobra do cobertor há um bolso. Cabe uma lanterna e, com sorte, um sonho.",
      ],
      ["shelf", 236, 129],
      ["diary", 409, 153, "album"],
      ["fern", 497, 143],
      [
        "keepsakes",
        170,
        263,
        "A prateleira tem marcas a lápis para as lembranças que ainda vão chegar.",
      ],
      ["chair", 445, 180],
      ["pouf", 390, 235],
    ],
    [],
    "album",
  ),
  room(
    1,
    -12,
    "Casa de Luma",
    385,
    [
      [137, 124],
      [282, 124],
      [282, 99],
      [501, 99],
      [501, 289],
      [137, 289],
    ],
    "#ead7b6 #c9ac8c #92c7b5 #527d80",
    [215, 401],
    [[210, 229, 99, 48]],
    [
      [
        "loom",
        341,
        157,
        "Luma passou uma fita verde pela trama. Vista de perto, a colina que ela teceu é feita de caminhos.",
      ],
      ["bed", 465, 195],
      [
        "yarn",
        187,
        177,
        "Do novelo escapa um fio que termina num laço. Luma sempre guarda a ponta para a próxima visita.",
      ],
      ["pouf", 258, 248],
      ["fern", 163, 265],
      ["shelf", 290, 127],
    ],
    [
      [
        "Luma",
        291,
        181,
        "Separei um retalho da cor da sua janela. Quer sentir como é macio?",
        1,
        "rest",
      ],
    ],
    "tecelagem",
  ),
  room(
    2,
    13,
    "Casa das Flores",
    290,
    [
      [107, 125],
      [175, 100],
      [463, 100],
      [528, 125],
      [528, 282],
      [447, 282],
      [447, 301],
      [107, 301],
    ],
    "#d3dec2 #bea891 #e7a9b2 #678e76",
    [193, 320, 441],
    [[301, 230, 102, 56]],
    [
      [
        "seedbed",
        170,
        182,
        "Há um graveto ao lado de cada broto. Amora mede o crescimento pela sombra que fazem juntos.",
      ],
      ["blooms", 309, 140],
      ["seedbed", 455, 177],
      [
        "seeds",
        440,
        248,
        "Os envelopes fazem um som de chuva miúda. Dentro de cada um, um jardim por começar.",
      ],
      ["fern", 151, 264],
      ["blooms", 236, 155],
      ["pouf", 350, 259],
    ],
    [
      [
        "Amora",
        224,
        191,
        "A primeira folha costuma sair tortinha. Eu gosto de ver para que lado ela escolhe ir.",
        0,
        "gardening",
      ],
    ],
    "cultivo",
  ),
  room(
    3,
    0,
    "Gabinete de Achados de Pipo",
    260,
    [
      [127, 111],
      [459, 111],
      [459, 149],
      [514, 149],
      [514, 280],
      [127, 280],
    ],
    "#e0c9cc #b59aaa #bba8d4 #806990",
    [316],
    [[306, 212, 120, 55]],
    [
      [
        "stones",
        193,
        161,
        "Pipo classificou os seixos pelo som que fazem ao cair no bolso. Falta encontrar um que diga plim.",
      ],
      [
        "map",
        410,
        139,
        "O mapa tem uma trilha pontilhada até debaixo da cama. No fim, um botão desenhado em tamanho natural.",
      ],
      ["bed", 466, 239],
      ["cabinet", 164, 244],
      ["globe", 342, 157],
      ["pouf", 365, 247],
    ],
    [
      [
        "Pipo",
        242,
        177,
        "Marquei o lugar onde achei o mapa. Agora posso voltar lá e procurar o começo.",
        1,
        "rest",
      ],
    ],
    "colecoes",
  ),
  room(
    4,
    9,
    "Casa de Bento",
    385,
    [
      [137, 103],
      [493, 103],
      [493, 288],
      [263, 288],
      [263, 259],
      [137, 259],
    ],
    "#e9cfa5 #c39470 #bab974 #85764f",
    [238, 412],
    [[393, 210, 129, 65]],
    [
      [
        "piano",
        211,
        154,
        "Duas teclas têm a mesma marca de dedo. A canção de Bento começa sempre com a fonte respondendo da praça.",
      ],
      ["bed", 462, 187],
      [
        "score",
        330,
        139,
        "Em vez de pausa, a partitura tem o desenho de uma xícara. Dá tempo de tomar um gole.",
      ],
      ["sofa", 210, 226],
      ["fern", 305, 246],
      ["pouf", 418, 254],
    ],
    [
      [
        "Bento",
        270,
        172,
        "Ouvi uma gota cair na chaleira. Passei a manhã tentando achar a nota.",
        2,
        "rest",
      ],
    ],
    "musica",
  ),
  room(
    5,
    -6,
    "Cafeteria das Pequenas Pausas",
    314,
    [
      [94, 119],
      [399, 119],
      [399, 97],
      [541, 97],
      [541, 290],
      [94, 290],
    ],
    "#f2d3a6 #c69b7f #df998e #ab6e67",
    [174, 456],
    [
      [177, 217, 114, 55],
      [453, 230, 108, 52],
    ],
    [
      [
        "counter",
        315,
        150,
        "A fatia mais alta ficou meio torta. No pratinho, um bilhete diz que é a fatia de aniversário de quem aparecer.",
      ],
      ["sofa", 149, 179],
      [
        "tea",
        199,
        224,
        "A borda da xícara guarda um pontinho de canela. Por um instante, a vila inteira cheira a bolo.",
      ],
      ["chair", 148, 244],
      ["tea", 442, 219],
      ["chair", 480, 241],
      ["blooms", 502, 143],
      ["cabinet", 118, 258],
    ],
    [
      [
        "Bento",
        355,
        174,
        "A receita pedia um minuto de descanso. Sentei junto com a massa.",
        0,
        "picnic",
      ],
      [
        "Luma",
        390,
        208,
        "Deixei a cadeira perto da janela para quem vier da floresta.",
        0,
        "chat",
      ],
    ],
    "convivencia",
  ),
  room(
    6,
    -5,
    "Biblioteca dos Ecos",
    354,
    [
      [87, 106],
      [549, 106],
      [549, 268],
      [453, 268],
      [453, 303],
      [87, 303],
    ],
    "#d9c9c9 #af9096 #adabc9 #72668a",
    [323],
    [
      [227, 225, 157, 65],
      [421, 200, 84, 43],
    ],
    [
      [
        "shelf",
        145,
        145,
        "Um livro está aberto de trás para a frente. A dedicatória diz que também se pode começar pela saudade.",
      ],
      ["shelf", 226, 145],
      ["shelf", 491, 143],
      ["ladder", 459, 160],
      [
        "reading",
        233,
        220,
        "library",
      ],
      ["pouf", 170, 246],
      ["pouf", 284, 245],
      ["cabinet", 511, 234],
      ["fern", 117, 277],
    ],
    [
      [
        "Cora",
        310,
        197,
        "O marcador caiu e encontrei uma frase de que já tinha esquecido. Vou deixá-lo cair mais vezes.",
        0,
        "reading",
      ],
    ],
    "materiais",
  ),
  room(
    7,
    8,
    "Oficina das Ideias",
    248,
    [
      [101, 110],
      [531, 110],
      [531, 300],
      [331, 300],
      [331, 274],
      [101, 274],
    ],
    "#d4ddd7 #a99e91 #8bbab9 #607e91",
    [191, 461],
    [[263, 211, 130, 53]],
    [
      [
        "computer",
        174,
        155,
        "workshop",
      ],
      ["tools", 360, 146],
      [
        "machine",
        460,
        225,
        "A engenhoca sopra um moinho de papel. No caderno, a primeira tentativa ainda tem manchas de chá.",
      ],
      ["map", 159, 237],
      ["chair", 223, 179],
      ["pouf", 289, 236],
      ["cabinet", 502, 273],
    ],
    [
      [
        "Teo",
        251,
        158,
        "Hoje consegui fazer a hélice parar. Ligar era a parte fácil.",
        1,
        "inventing",
      ],
    ],
    "projetos",
  ),
  room(
    8,
    -3,
    "Observatório da Evolução",
    320,
    [
      [98, 148],
      [151, 105],
      [218, 89],
      [422, 89],
      [489, 105],
      [542, 148],
      [542, 247],
      [473, 290],
      [167, 290],
      [98, 247],
    ],
    "#a9aaca #8986a1 #bda6d1 #69658d",
    [260, 320, 380],
    [[322, 216, 173, 77]],
    [
      [
        "scope",
        323,
        164,
        "observatory",
      ],
      [
        "globe",
        459,
        165,
        "Celeste marcou o primeiro passeio com um alfinete dourado. No globo inteiro, esse pontinho é sua casa.",
      ],
      ["stars", 173, 177],
      ["stones", 460, 250],
      ["pouf", 253, 231],
      ["pouf", 385, 242],
    ],
    [
      [
        "Celeste",
        369,
        179,
        "Desenhei o intervalo entre duas estrelas. Coube outra constelação lá dentro.",
        2,
        "stargazing",
      ],
    ],
    "trajetoria",
  ),
];
export const byId = Object.fromEntries(rooms.map((r) => [r.id, r]));
export const byDoor = Object.fromEntries(rooms.map((r) => [r.door, r]));
export function doorstep(r: Room) {
  const [, x, y] = maps.village.props.find((p) => p[0] === r.door)!;
  const [width, height] = maps.village.size;
  return [
    (width * Number(x)) / 100 + r.offset,
    (height * Number(y)) / 100 + 10,
  ];
}
export function indoors(name: string, epoch: number) {
  return rooms.some((r) =>
    r.guests.some(([n, , , , slot]) => n === name && epoch % 3 === slot),
  );
}

export function exitHeight(r: Room) {
  // Locate the south-facing polygon edge containing the door.
  return Math.max(
    ...r.floor.map(([x, y], i) => {
      const [nextX, nextY] = r.floor[(i + 1) % r.floor.length];
      return x > nextX && nextX <= r.exit && r.exit <= x
        ? y + ((nextY - y) * (x - r.exit)) / (x - nextX)
        : -Infinity;
    }),
  );
}
export const roomSpawn = (r: Room) => [r.exit, exitHeight(r) - 29];
