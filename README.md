# Lumear — Demo · Capítulo I

> Aprender também pode ser uma aventura.

Lumear é meu primeiro projeto de jogo: um RPG educacional que combina exploração, narrativa e atividades de informática. A demo foi planejada para apresentar a Vila do Primeiro Brilho, a Floresta dos Primeiros Passos e o primeiro arco de Edy.

**Autor e desenvolvimento:** [rafaaeruh](https://github.com/rafaaeruh)  
**Estado:** preparação privada para publicação; currículo oficial integrado, auditoria de recursos e testes de jogo pendentes.

## Experiência

- Sete aulas sequenciais de informática, com sete PDFs e 105 atividades (98 obrigatórias e 7 opcionais).
- Exploração, diálogos, personagens, interiores e computador virtual.
- Trilha de dez composições sintetizadas para o projeto.
- Edy: narrativa opcional e descoberta da primeira pedra após as sete aulas.
- Encerramento da demo com possibilidade de continuar explorando.
- Teclado, mouse, toque e suporte a controles, sujeitos a testes.

## As sete aulas

| Aula | Nome | Atividades |
| --- | --- | ---: |
| 01 | O Despertar das Máquinas | 9 |
| 02 | O Guardião das Janelas | 12 |
| 03 | O Mistério dos Arquivos Perdidos | 15 |
| 04 | A Máquina Desajustada | 19 |
| 05 | A Oficina de Ferramentas Digitais | 18 |
| 06 | O Pequeno Detetive Digital | 15 |
| 07 | O Segredo da Agilidade | 17 |

## Tecnologias

TypeScript, JavaScript, Phaser 3, Vite, PDF.js, Three.js e IndexedDB. O progresso fica no navegador; não é necessário criar conta.

## Executar localmente

Use Node.js compatível com as dependências travadas em package-lock.json.

1. Execute `npm ci`.
2. Execute `npm run dev`. A demo usa a porta 5175, separada da versão completa.
3. Execute `npm test` e `npm run build`. A pasta dist contém a distribuição, inclusive Jogar.html.

O currículo oficial já está incluído em `distribution/curriculo-demo.zip`; não é necessário importá-lo manualmente pelo Studio.

A compilação falha se o currículo oficial não estiver presente ou não contiver exatamente sete aulas. A publicação exige testar uma jornada completa em navegador limpo e revisar autoria e licenças das artes, PDFs, efeitos sonoros e dependências.

## Escopo

A segunda cidade e seus recursos não fazem parte desta demo. O jogo completo continua em desenvolvimento em um repositório privado. Esta versão de preparação não deve ser tornada pública diretamente: use uma exportação limpa sem histórico Git anterior.

## Créditos e direitos

Trilha sonora do primeiro capítulo sintetizada para o Lumear. As bibliotecas externas mantêm suas próprias licenças. Os recursos visuais, materiais pedagógicos e contribuições devem ter autoria e autorização registradas antes da publicação. Nenhuma licença de distribuição do código ou dos recursos próprios é concedida implicitamente por este README.
