import type {Version,Lesson,Progress} from './model'
import pdf1 from './material/Lumear_Aula_01_O_Despertar_das_Maquinas.pdf?inline'
import pdf2 from './material/Lumear_Aula_02_O_Guardiao_das_Janelas.pdf?inline'
export const officialPdf:Record<string,string>={'lumear-capitulo-01':pdf1,'lumear-capitulo-02':pdf2}
export const officialVersions:Version[]=[
  {
    "lesson": "lumear-capitulo-01",
    "id": "lumear-capitulo-01-1",
    "number": 1,
    "title": "O despertar das máquinas — Hardware e software",
    "course": "Primeiros passos digitais",
    "module": "Fundamentos da informática",
    "objective": "Descubra as partes físicas e os programas de um computador e como eles trabalham juntos.",
    "xp": 30,
    "pdf": "lumear-capitulo-01",
    "filename": "Lumear_Aula_01_O_Despertar_das_Maquinas.pdf",
    "npcs": [
      {
        "name": "Lum",
        "required": true,
        "intro": "A primeira luz da floresta acaba de despertar!\nNa Tela Mágica, aprendemos que um computador reúne peças e instruções. Vamos guardar a primeira dessas ideias?",
        "again": "A luz continua aqui. Vamos retomar a nossa primeira descoberta? Se precisar, a Tela Mágica está disponível.",
        "end": "Guarde esta luz com carinho. Há outras descobertas esperando por você!",
        "expression": 0,
        "faces": {
          "question": 1,
          "good": 2,
          "bad": 3,
          "hint": 0,
          "again": 0,
          "end": 2
        },
        "questions": [
          {
            "id": "lumear-capitulo-01-lum",
            "text": "O que chamamos de hardware?",
            "options": [
              {
                "id": "lumear-capitulo-01-lum-1",
                "text": "Os programas instalados."
              },
              {
                "id": "lumear-capitulo-01-lum-2",
                "text": "As partes físicas de um dispositivo."
              },
              {
                "id": "lumear-capitulo-01-lum-3",
                "text": "As instruções de um jogo."
              }
            ],
            "correct": "lumear-capitulo-01-lum-2",
            "good": "Isso! Hardware é o conjunto das partes físicas. Uma pequena luz acaba de se acender.",
            "bad": "Pense na diferença entre uma peça do aparelho e um programa que ele executa.",
            "hint": "Na página 2, procure a definição de hardware.",
            "skill": "Definir hardware"
          }
        ]
      },
      {
        "name": "Mimo",
        "required": true,
        "intro": "Eu coleciono pedrinhas, mas hoje encontrei algo diferente: peças de um computador!\nQuero separar as peças dos programas.",
        "again": "Minha coleção ainda espera pela peça certa! Quer tentar outra vez? Se precisar, a Tela Mágica está disponível.",
        "end": "Vou guardar esse mouse na coleção das peças, não na dos programas!",
        "expression": 0,
        "faces": {
          "question": 1,
          "good": 2,
          "bad": 3,
          "hint": 0,
          "again": 0,
          "end": 2
        },
        "questions": [
          {
            "id": "lumear-capitulo-01-mimo",
            "text": "Qual destes itens pertence à minha coleção de hardware?",
            "options": [
              {
                "id": "lumear-capitulo-01-mimo-1",
                "text": "Mouse."
              },
              {
                "id": "lumear-capitulo-01-mimo-2",
                "text": "Minecraft."
              },
              {
                "id": "lumear-capitulo-01-mimo-3",
                "text": "Navegador."
              }
            ],
            "correct": "lumear-capitulo-01-mimo-1",
            "good": "O mouse é uma peça física, mesmo quando o computador está desligado. Bela descoberta!",
            "bad": "Um jogo ou navegador é um programa. Procure algo que seja parte física do aparelho.",
            "hint": "Veja as ilustrações de peças na página 2.",
            "skill": "Reconhecer exemplos de hardware"
          }
        ]
      },
      {
        "name": "Nilo",
        "required": true,
        "intro": "Abri meu caderno de pequenas invenções. As peças estão prontas, mas falta algo que diga à máquina o que fazer.",
        "again": "Deixei a página marcada no meu caderno. Vamos continuar? Se precisar, a Tela Mágica está disponível.",
        "end": "Mais uma anotação preciosa para meu caderno!",
        "expression": 0,
        "faces": {
          "question": 1,
          "good": 2,
          "bad": 3,
          "hint": 0,
          "again": 0,
          "end": 2
        },
        "questions": [
          {
            "id": "lumear-capitulo-01-nilo",
            "text": "O que é software?",
            "options": [
              {
                "id": "lumear-capitulo-01-nilo-1",
                "text": "O conjunto de peças externas."
              },
              {
                "id": "lumear-capitulo-01-nilo-2",
                "text": "A tela física de um aparelho."
              },
              {
                "id": "lumear-capitulo-01-nilo-3",
                "text": "O conjunto de programas e instruções."
              }
            ],
            "correct": "lumear-capitulo-01-nilo-3",
            "good": "Exatamente! Os programas contêm instruções que permitem realizar tarefas.",
            "bad": "Não confunda as peças que existem fisicamente com as instruções executadas pelo aparelho.",
            "hint": "A página 3 explica o que são programas e instruções.",
            "skill": "Definir software"
          }
        ]
      },
      {
        "name": "Lia",
        "required": true,
        "intro": "Estou imaginando uma aventura de blocos, árvores e casinhas. Você conhece Minecraft?\nQuero descobrir onde ele entra nessa história.",
        "again": "Nossa aventura de blocos pode esperar. Vamos descobrir primeiro? Se precisar, a Tela Mágica está disponível.",
        "end": "Agora podemos imaginar nossa aventura sabendo o que faz parte dela!",
        "expression": 0,
        "faces": {
          "question": 1,
          "good": 2,
          "bad": 3,
          "hint": 0,
          "again": 0,
          "end": 2
        },
        "questions": [
          {
            "id": "lumear-capitulo-01-lia",
            "text": "Minecraft, enquanto jogo, é um exemplo de quê?",
            "options": [
              {
                "id": "lumear-capitulo-01-lia-1",
                "text": "Hardware, porque aparece no monitor."
              },
              {
                "id": "lumear-capitulo-01-lia-2",
                "text": "Software, porque é um programa."
              },
              {
                "id": "lumear-capitulo-01-lia-3",
                "text": "Hardware, porque usamos o teclado para jogar."
              }
            ],
            "correct": "lumear-capitulo-01-lia-2",
            "good": "Sim! O jogo é software. O monitor e o teclado usados para jogar são hardware.",
            "bad": "O fato de um jogo usar peças físicas não faz dele uma peça. Observe o que o jogo é.",
            "hint": "Na página 3, veja Minecraft entre os exemplos de software.",
            "skill": "Classificar um jogo como software"
          }
        ]
      },
      {
        "name": "Tuli",
        "required": true,
        "intro": "Quero mandar um desenho para os amigos pelo celular. Olhei para a tela e para o aplicativo e percebi que são coisas diferentes.",
        "again": "O desenho ainda está esperando pelo aplicativo. Vamos retomar? Se precisar, a Tela Mágica está disponível.",
        "end": "Que bom! Agora já sei separar as duas coisas também no celular.",
        "expression": 0,
        "faces": {
          "question": 1,
          "good": 2,
          "bad": 3,
          "hint": 0,
          "again": 0,
          "end": 2
        },
        "questions": [
          {
            "id": "lumear-capitulo-01-tuli",
            "text": "Qual comparação está correta?",
            "options": [
              {
                "id": "lumear-capitulo-01-tuli-1",
                "text": "Tela física: hardware; WhatsApp: software."
              },
              {
                "id": "lumear-capitulo-01-tuli-2",
                "text": "Tela física: software; WhatsApp: hardware."
              },
              {
                "id": "lumear-capitulo-01-tuli-3",
                "text": "Tela física e WhatsApp: hardware."
              }
            ],
            "correct": "lumear-capitulo-01-tuli-1",
            "good": "Perfeito! A tela é uma peça; WhatsApp é um aplicativo. Isso também vale para celulares.",
            "bad": "Separe a parte física do celular do programa que aparece nela.",
            "hint": "A última frase da página 3 compara a tela física com os aplicativos.",
            "skill": "Diferenciar hardware e software no celular"
          }
        ]
      },
      {
        "name": "Brisa",
        "required": true,
        "intro": "Imagine que eu esteja jogando e aperte uma tecla para mover meu personagem.\nQuero entender como essa ação chega à tela.",
        "again": "A flor que imaginei ainda está aqui. Que tal retomar o caminho do comando até a tela? Se precisar, a Tela Mágica está disponível.",
        "end": "As pequenas ações também fazem parte de uma grande descoberta!",
        "expression": 0,
        "faces": {
          "question": 1,
          "good": 2,
          "bad": 3,
          "hint": 0,
          "again": 0,
          "end": 2
        },
        "questions": [
          {
            "id": "lumear-capitulo-01-brisa",
            "text": "Qual descrição combina com o que aprendemos?",
            "options": [
              {
                "id": "lumear-capitulo-01-brisa-1",
                "text": "O monitor cria sozinho todas as instruções do jogo."
              },
              {
                "id": "lumear-capitulo-01-brisa-2",
                "text": "O jogo é uma peça que substitui o teclado."
              },
              {
                "id": "lumear-capitulo-01-brisa-3",
                "text": "O teclado envia o comando; o computador executa as instruções; o monitor mostra o resultado."
              }
            ],
            "correct": "lumear-capitulo-01-brisa-3",
            "good": "Você juntou as três etapas! As peças e o programa cooperam para que a ação apareça na tela.",
            "bad": "O monitor mostra o resultado, mas não é o jogo. Pense em comando, execução e imagem.",
            "hint": "Observe a sequência de três etapas da página 4.",
            "skill": "Relacionar comando, execução e resultado"
          }
        ]
      },
      {
        "name": "Orvalho",
        "required": true,
        "intro": "À beira do lago, gosto de reunir tudo o que aprendi. Hoje tenho um desafio para fechar nosso primeiro capítulo.",
        "again": "O lago guarda nossas lembranças. Vamos reunir as duas ideias? Se precisar, a Tela Mágica está disponível.",
        "end": "Que esta descoberta seja a primeira de muitas. A floresta vai guardar essa lembrança.",
        "expression": 0,
        "faces": {
          "question": 1,
          "good": 2,
          "bad": 3,
          "hint": 0,
          "again": 0,
          "end": 2
        },
        "questions": [
          {
            "id": "lumear-capitulo-01-orvalho",
            "text": "Qual dupla reúne uma parte física e um programa, nessa ordem?",
            "options": [
              {
                "id": "lumear-capitulo-01-orvalho-1",
                "text": "Calculadora digital e navegador."
              },
              {
                "id": "lumear-capitulo-01-orvalho-2",
                "text": "Teclado e aplicativo de desenho."
              },
              {
                "id": "lumear-capitulo-01-orvalho-3",
                "text": "Monitor e mouse."
              }
            ],
            "correct": "lumear-capitulo-01-orvalho-2",
            "good": "Isso! O teclado é hardware e o aplicativo de desenho é software. As duas ideias ficaram bem guardadas.",
            "bad": "Uma dupla precisa conter uma peça física e um programa, e não dois itens do mesmo grupo.",
            "hint": "Compare as duas colunas da página 5.",
            "skill": "Classificar e relacionar hardware e software"
          }
        ]
      }
    ]
  },
  {
    "lesson": "lumear-capitulo-02",
    "id": "lumear-capitulo-02-1",
    "number": 1,
    "title": "O guardião das janelas — Sistemas operacionais e aplicativos",
    "course": "Primeiros passos digitais",
    "module": "Fundamentos da informática",
    "objective": "Descubra o papel do sistema operacional e como os aplicativos ajudam a realizar tarefas.",
    "xp": 30,
    "pdf": "lumear-capitulo-02",
    "filename": "Lumear_Aula_02_O_Guardiao_das_Janelas.pdf",
    "npcs": [
      {
        "name": "Lum",
        "required": true,
        "intro": "Bem-vindo de volta! Na primeira aventura, descobrimos as peças e os programas.\nHoje, a Tela Mágica nos apresenta um programa especial que ajuda a organizar o aparelho.",
        "again": "A segunda luz continua nos esperando. Vamos retomar o papel do guardião? Se precisar, a Tela Mágica está disponível.",
        "end": "Mais uma pequena luz para sua jornada. Explore a floresta no seu ritmo!",
        "expression": 0,
        "faces": {
          "question": 1,
          "good": 2,
          "bad": 3,
          "hint": 0,
          "again": 0,
          "end": 2
        },
        "questions": [
          {
            "id": "lumear-capitulo-02-lum",
            "text": "Qual é a principal função de um sistema operacional?",
            "options": [
              {
                "id": "lumear-capitulo-02-lum-1",
                "text": "Ser apenas um jogo."
              },
              {
                "id": "lumear-capitulo-02-lum-2",
                "text": "Substituir as peças físicas."
              },
              {
                "id": "lumear-capitulo-02-lum-3",
                "text": "Gerenciar o dispositivo e permitir usar outros programas."
              }
            ],
            "correct": "lumear-capitulo-02-lum-3",
            "good": "Exatamente! Ele ajuda a organizar os recursos e a executar outros programas. Uma nova porta se abriu.",
            "bad": "Pense em um software que ajuda o aparelho a funcionar com outros programas, não em uma tarefa única.",
            "hint": "Leia a definição na página 2.",
            "skill": "Compreender a função do sistema operacional"
          }
        ]
      },
      {
        "name": "Mimo",
        "required": true,
        "intro": "Encontrei três nomes escritos em folhas de cores diferentes. Quero guardar os sistemas operacionais na mesma caixinha.",
        "again": "Minha caixinha de nomes está aberta! Vamos escolher o sistema? Se precisar, a Tela Mágica está disponível.",
        "end": "Minha coleção ganhou uma nova categoria!",
        "expression": 0,
        "faces": {
          "question": 1,
          "good": 2,
          "bad": 3,
          "hint": 0,
          "again": 0,
          "end": 2
        },
        "questions": [
          {
            "id": "lumear-capitulo-02-mimo",
            "text": "Qual destes é um sistema operacional usado em computadores?",
            "options": [
              {
                "id": "lumear-capitulo-02-mimo-1",
                "text": "Windows."
              },
              {
                "id": "lumear-capitulo-02-mimo-2",
                "text": "Mouse."
              },
              {
                "id": "lumear-capitulo-02-mimo-3",
                "text": "Minecraft."
              }
            ],
            "correct": "lumear-capitulo-02-mimo-1",
            "good": "Windows é um sistema operacional. O mouse é hardware e Minecraft é um aplicativo de jogo.",
            "bad": "Os três nomes têm funções diferentes. Procure o programa que gerencia o computador.",
            "hint": "Na página 2, observe os exemplos para computadores.",
            "skill": "Identificar sistemas operacionais"
          }
        ]
      },
      {
        "name": "Nilo",
        "required": true,
        "intro": "Meu caderno tem uma seção dedicada aos celulares. Anotei dois nomes que parecem importantes.",
        "again": "Marquei a página dos celulares. Vamos voltar à descoberta? Se precisar, a Tela Mágica está disponível.",
        "end": "Vou colocar essa dupla na página dos celulares!",
        "expression": 0,
        "faces": {
          "question": 1,
          "good": 2,
          "bad": 3,
          "hint": 0,
          "again": 0,
          "end": 2
        },
        "questions": [
          {
            "id": "lumear-capitulo-02-nilo",
            "text": "Qual dupla é formada por sistemas operacionais de celulares?",
            "options": [
              {
                "id": "lumear-capitulo-02-nilo-1",
                "text": "Windows e calculadora."
              },
              {
                "id": "lumear-capitulo-02-nilo-2",
                "text": "Android e iOS."
              },
              {
                "id": "lumear-capitulo-02-nilo-3",
                "text": "WhatsApp e Minecraft."
              }
            ],
            "correct": "lumear-capitulo-02-nilo-2",
            "good": "Android e iOS são sistemas operacionais de celulares, como vimos na Tela Mágica.",
            "bad": "Jogos e aplicativos de conversa realizam tarefas; procure os nomes dos sistemas que ajudam a executá-los.",
            "hint": "Veja os exemplos de celulares na página 2.",
            "skill": "Reconhecer sistemas operacionais de celulares"
          }
        ]
      },
      {
        "name": "Tuli",
        "required": true,
        "intro": "Quero dividir minhas sementes em grupos e descobrir quantas sobraram. Tenho um celular com alguns aplicativos.",
        "again": "As sementes ainda estão aqui. Podemos escolher o aplicativo com calma. Se precisar, a Tela Mágica está disponível.",
        "end": "Agora posso organizar minhas sementes sem me perder nas contas.",
        "expression": 0,
        "faces": {
          "question": 1,
          "good": 2,
          "bad": 3,
          "hint": 0,
          "again": 0,
          "end": 2
        },
        "questions": [
          {
            "id": "lumear-capitulo-02-tuli",
            "text": "Qual aplicativo é mais adequado para fazer uma conta?",
            "options": [
              {
                "id": "lumear-capitulo-02-tuli-1",
                "text": "Minecraft."
              },
              {
                "id": "lumear-capitulo-02-tuli-2",
                "text": "Navegador."
              },
              {
                "id": "lumear-capitulo-02-tuli-3",
                "text": "Calculadora."
              }
            ],
            "correct": "lumear-capitulo-02-tuli-3",
            "good": "A calculadora é um aplicativo feito para calcular. Cada programa tem tarefas para as quais é útil.",
            "bad": "Escolha o aplicativo cuja finalidade corresponde à tarefa de calcular.",
            "hint": "A página 3 mostra o que cada aplicativo permite fazer.",
            "skill": "Selecionar aplicativo pela tarefa"
          }
        ]
      },
      {
        "name": "Brisa",
        "required": true,
        "intro": "Quero desenhar uma flor no computador. Tenho um mouse, um monitor e um aplicativo de desenho.\nMas também preciso do guardião das janelas.",
        "again": "Meu desenho ainda está esperando. Vamos descobrir o papel de cada parte? Se precisar, a Tela Mágica está disponível.",
        "end": "Agora minha flor pode ganhar vida no aplicativo!",
        "expression": 0,
        "faces": {
          "question": 1,
          "good": 2,
          "bad": 3,
          "hint": 0,
          "again": 0,
          "end": 2
        },
        "questions": [
          {
            "id": "lumear-capitulo-02-brisa",
            "text": "O que o sistema operacional faz nessa situação?",
            "options": [
              {
                "id": "lumear-capitulo-02-brisa-1",
                "text": "Ajuda a abrir o aplicativo e a usar os recursos do computador."
              },
              {
                "id": "lumear-capitulo-02-brisa-2",
                "text": "É a peça física que recebe os movimentos do mouse."
              },
              {
                "id": "lumear-capitulo-02-brisa-3",
                "text": "É o próprio desenho que estou criando."
              }
            ],
            "correct": "lumear-capitulo-02-brisa-1",
            "good": "Isso! O sistema operacional permite abrir o aplicativo e usar os recursos; o aplicativo permite desenhar.",
            "bad": "Separe o que é peça, o que organiza o aparelho e o que realiza a tarefa.",
            "hint": "A página 4 mostra as três partes trabalhando juntas.",
            "skill": "Relacionar sistema operacional e aplicativo"
          }
        ]
      },
      {
        "name": "Lia",
        "required": true,
        "intro": "Estou pronta para jogar de novo. Desta vez, quero entender a diferença entre o jogo e o programa que ajuda a abri-lo.",
        "again": "A aventura de blocos não vai fugir! Vamos separar o jogo do sistema? Se precisar, a Tela Mágica está disponível.",
        "end": "Agora nossa brincadeira tem um guardião e um jogo, cada um com seu papel!",
        "expression": 0,
        "faces": {
          "question": 1,
          "good": 2,
          "bad": 3,
          "hint": 0,
          "again": 0,
          "end": 2
        },
        "questions": [
          {
            "id": "lumear-capitulo-02-lia",
            "text": "Windows e Minecraft pertencem a quais grupos?",
            "options": [
              {
                "id": "lumear-capitulo-02-lia-1",
                "text": "Windows é hardware; Minecraft é software."
              },
              {
                "id": "lumear-capitulo-02-lia-2",
                "text": "Windows é sistema operacional; Minecraft é aplicativo."
              },
              {
                "id": "lumear-capitulo-02-lia-3",
                "text": "Windows e Minecraft são peças físicas."
              }
            ],
            "correct": "lumear-capitulo-02-lia-2",
            "good": "Perfeito! Os dois são software, mas têm funções diferentes: Windows é um sistema operacional e Minecraft é um jogo.",
            "bad": "Lembre-se de que um sistema operacional também é software. A diferença está na função.",
            "hint": "Compare as páginas 2, 3 e a frase final da página 4.",
            "skill": "Distinguir dois tipos de software"
          }
        ]
      },
      {
        "name": "Orvalho",
        "required": true,
        "intro": "Antes de voltar para a vila, quero reunir as duas aventuras em uma só lembrança.\nImagine que você deseja conversar pelo celular.",
        "again": "O lago está tranquilo. Vamos juntar as três partes da nossa descoberta? Se precisar, a Tela Mágica está disponível.",
        "end": "A segunda luz está acesa. Leve essas descobertas para o seu diário!",
        "expression": 0,
        "faces": {
          "question": 1,
          "good": 2,
          "bad": 3,
          "hint": 0,
          "again": 0,
          "end": 2
        },
        "questions": [
          {
            "id": "lumear-capitulo-02-orvalho",
            "text": "Qual opção identifica hardware, sistema operacional e aplicativo, nessa ordem?",
            "options": [
              {
                "id": "lumear-capitulo-02-orvalho-1",
                "text": "Android, WhatsApp e tela física."
              },
              {
                "id": "lumear-capitulo-02-orvalho-2",
                "text": "WhatsApp, tela física e Android."
              },
              {
                "id": "lumear-capitulo-02-orvalho-3",
                "text": "Tela física, Android e WhatsApp."
              }
            ],
            "correct": "lumear-capitulo-02-orvalho-3",
            "good": "Você reuniu as três ideias! A tela é hardware, Android é sistema operacional e WhatsApp é aplicativo.",
            "bad": "Procure primeiro a peça física, depois o programa que gerencia o aparelho e por fim o programa de conversa.",
            "hint": "Relembre as páginas 2 a 4 e a revisão da página 5.",
            "skill": "Integrar hardware, sistema operacional e aplicativo"
          }
        ]
      }
    ]
  }
]
// One-time replacement of bundled experimental lessons; preserve teacher-authored content.
const legacy=new Set(['componentes','arquivos','lumear-teste-01','lumear-teste-02','lumear-teste-03']);
export function installOfficialLessons(s:{officialLessonsInstalled?:boolean,versions:Version[],drafts:Record<string,Lesson>,released:string[],order:string[],progress:Record<string,Progress>,active:string,pending?:string,visit?:'mission'|'free'}){
 if(s.officialLessonsInstalled)return;
 const removed=new Set(s.versions.filter(v=>legacy.has(v.lesson)).map(v=>v.id));
 s.versions=s.versions.filter(v=>!legacy.has(v.lesson));
 s.released=s.released.filter(id=>!removed.has(id));
 for(const id of removed)delete s.progress[id];
 for(const id of legacy)delete s.drafts[id];
 if(removed.has(s.active)|| (s.pending&&removed.has(s.pending))){s.active='';delete s.pending;delete s.visit;}
 s.order=(s.order??[]).filter(id=>!legacy.has(id));
 for(const v of officialVersions){
  if(!s.versions.some(old=>old.lesson===v.lesson)&&!s.drafts[v.lesson]){s.versions.push(structuredClone(v));s.released.push(v.id)}
 }
 s.order=[...new Set([...officialVersions.map(v=>v.lesson),...s.order])];
 s.officialLessonsInstalled=true;
}
