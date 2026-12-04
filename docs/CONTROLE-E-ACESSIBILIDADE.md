# Controle e acessibilidade — requisito permanente

Todo conteúdo jogável deve ser concluível sem mouse ou teclado físico. O `src/controller.js` é o adaptador central. Não crie um segundo leitor de gamepad por missão; mantenha o mapeamento, zona morta, sensibilidade e ativação automática. Preserve a entrada de mouse/teclado e o progresso existente.

## Padrão de interação
- Exploração: analógico/direcional, confirmar interage, voltar/menu abre menu; na cidade o botão direito abre o atlas.
- Menus, diálogos de missão, atividades e minijogos: foco pelo analógico visível (D-pad navega quando não houver rolagem), confirmar aciona o elemento, voltar fecha somente a camada ativa. As atividades que recriam DOM devem manter uma seleção válida.
- Classificação e associação: selecionar item, selecionar destino; arrastar nunca é obrigatório. Ordenação: botões Subir/Descer. Investigação: pistas selecionáveis. Simulação: campos de texto, seleção de pasta, arquivos e aplicativos navegáveis.
- Leitor: analógico horizontal passa páginas; D-pad controla a rolagem e troca áreas, assim como o eixo de rolagem ou botão de clique direito + vertical permite rolar. Confirme nos botões de consulta e zoom.
- Computador virtual: cursor pelo analógico, confirmar (clique, duplo clique, arraste), botão direito (menu contextual), rolagem pelo D-pad, eixo configurado ou direito + vertical. Selecione um campo para abrir teclado virtual; botão de teclado/atalhos abre edição ou painel de atalhos. Ações de seleção, cor e valor têm interface alternativa. O teclado possui caracteres portugueses, números, símbolos, espaço, apagar, seleção, deslocamento do cursor, copiar/colar local e enviar.
- Use HTML semântico (`button`, `input`, `textarea`, `select`, `summary`), nomes acessíveis e botões equivalentes para ações de arraste; elementos interativos customizados devem ter `tabindex=0`, nome e ativação por clique. O foco deve permanecer na camada superior e não avançar a história ao mesmo tempo que confirma um item.
- Não crie atividades que dependam de diálogos nativos bloqueantes, seletor de arquivo do sistema, clipboard externo ou gesto físico real. Ferramentas administrativas do Studio podem exigir teclado/mouse. Não prometa compatibilidade com todos os controles sem teste físico; modelos não padrão precisam de calibração.

## Checklist obrigatório antes de publicar
1. Teste conectar/desconectar, mapear analógicos e botões, retornar à exploração sem tecla presa.
2. Conclua cada atividade com joystick; teste erro, pista, recuperação de foco, pausa e retomada. Teste escolhas, classificação, associação, ordenação, investigação e simulação.
3. Teste todos os campos de texto (inclusive acentos, apagar, enviar, cancelar), seleção de opções, leitor PDF e minijogos. Teste terminal, Paint, Explorador e editor da oficina.
4. Teste controle padrão e um não padrão calibrado; teste teclado/mouse em paralelo. Verifique navegadores e controles físicos na escola. Documente limitações reais.

O molde gerado pelo Studio também contém a regra de compatibilidade. Novas mecânicas precisam implementar alternativas acessíveis antes de publicação. Não altere as aulas ou o progresso para contornar problemas de controle.

## Validação desta versão

O aviso **Nova missão disponível** apresenta o título e a orientação durante nove segundos de exploração. O aviso usa uma região de status e mantém o foco no jogo. A jornada registra as missões anunciadas, inclusive a primeira pedra com Edy.

Na primeira aparição do livro de missão, uma dica de sete segundos indica como usá-lo. O livro abre o resumo por clique ou toque. A tecla **J** ou o botão do controle mapeado para clique direito abre diretamente a missão durante a exploração. Com movimento reduzido, a dica aparece estática. No Edge, o teste portátil verificou a animação, a preferência do sistema por movimento reduzido, o atalho de teclado, a abertura por clique e por controle padrão simulado, além da recarga da jornada. Verificações complementares cobriram toque simulado em 740 × 360 e um controle simulado com botão remapeado. O teste físico desses dispositivos continua pendente.

No título, **Começar** abre a confirmação de exclusão com foco inicial em **Cancelar**. O teste `scripts/check-first-stone-portable.mjs` usa um perfil descartável no Edge para verificar o cancelamento por teclado, o reinício confirmado, a preservação do currículo, os avisos de missão e a persistência após recarga. Essa verificação foi automatizada em Windows.
- `scripts/check-gamepad-keyboard.py`: gamepad não padrão simulado (0079:0006), navegação direcional e restauração de foco após recriação de elementos, teclado em modal e terminal em Shadow DOM, Bloco de Notas do OS 7 real, seleção de pasta, nome do arquivo e salvamento, desconexão sem entradas presas.
- `scripts/check-gamepad-activities.py`: seis mecânicas do motor real em sandbox isolado (classificação, ordenação, escolha, associação, investigação, simulação), incluindo digitação de Cartas no teclado virtual. O teste organiza o foco por automação para acionar cada controle; o teste anterior verifica a navegação pelo analógico. Não equivale a jogar todas as aulas completas nem a testar os quatro minijogos da cidade ponta a ponta.
- Para repetir: Python com Playwright, Chromium disponível (variável `CHROMIUM_PATH` se necessário); para o segundo teste, dependências Node/TypeScript instaladas. Execute os scripts a partir do projeto. Testes anteriores de mouse virtual (Paint e arraste de janela) foram preservados, mas a validação integral no hardware físico permanece pendente.
- A distribuição da Primeira Pedra foi gerada com a compilação integral (`npm run build`).

### Retorno do computador virtual
Antes de fechar a janela da Oficina, `prepareWorkshopExit()` libera teclas, arraste, teclado virtual e cursor. Depois de remover o iframe e executar o callback, `restoreWorkshopInput()` restaura o foco ao stage e sincroniza o estado atual dos botões, sem transformar START em uma segunda ação. Se houver uma atividade oficial aberta, não rouba o foco do diálogo. Regresso validado com `python scripts/check-workshop-return.py` (Chromium, joystick simulado 0079:0006; teste isolado).

### D-pad e rolagem contextual
- Cima/baixo rolam a área ativa; esquerda/direita alternam áreas roláveis na ordem da interface, uma troca por pressionamento. Com uma única área, esquerda/direita rolam horizontalmente se possível. Contorno amarelo tracejado temporário identifica a área. O analógico continua navegando no foco ou movendo o cursor; o eixo de rolagem já existente continua disponível.
- No leitor, use o analógico horizontal para trocar páginas; D-pad alterna áreas de rolagem quando houver overflow. Sem conteúdo rolável, D-pad navega normalmente fora da oficina. No teclado virtual, continua navegando pelas teclas.
- O controle padrão usa botões 12–15; o reconhecimento de hat HID procura todos os eixos com repouso fora de [-1,1]; também reconhece um par de eixos direcionais separados (índices 4 e 5) quando não estão reservados a analógicos. A tela Controles mostra setas reconhecidas, eixos e botões em tempo real. Para outras representações, abra Configurações > Controles e calibre cada seta (botão ou valor de eixo). Se o hardware compartilhar os mesmos eixos entre analógico e D-pad, a distinção física pode ser impossível.
- Teste `python scripts/check-dpad-scroll.py`: controle padrão, USB hat simulado, calibração por botão, múltiplas áreas, cursor independente no iframe e título. Teste de regressão `python scripts/check-workshop-return.py` também executado. A validação com dispositivos físicos permanece pendente.

- Regressão de rolagem: `scripts/check-dpad-scroll.py` e `scripts/check-dpad-real-workshop.py` exercitam representações HID distintas e a janela real de Programas e Recursos. Teste físico ainda necessário.


### Tela cheia do computador da oficina

O botão **Tela cheia** no cabeçalho e o botão de expansão na barra de tarefas do OS ampliam o computador inteiro. A barra de tarefas continua acessível pelo cursor do controle e pelo teclado. Use seu botão **Sair da tela cheia** para voltar à janela. Na área de trabalho, Esc fecha primeiro o menu aberto. Se o navegador recusar tela cheia nativa, o computador ocupa a área disponível da página. O comando **Voltar ao Lumear** continua devolvendo o foco ao stage.

O teste offline `scripts/check-terras-browser.mjs` verifica o tamanho do iframe em tela cheia nativa e com recusa simulada da API, instalação, cancelamento, remoção e reinstalação com o mundo preservado. A validação física com os controles da escola permanece pendente.

### Encerramento do primeiro capítulo

Após o retorno da última aula, o Guardião apresenta o convite para o Bairro dos Moinhos. O livro de missão, o atalho J e o menu permitem reler a rota. O convite usa o diálogo do jogo, com botões semânticos e avanço manual. A trilha da primeira pedra continua disponível separadamente para quem escolheu a companhia de Edy.

Em `node scripts/check-first-stone-portable.mjs --chapter`, o Edge abre o portátil em perfil descartável. O teste cobre a recuperação do último retorno pendente, convite com Edy e pedra já recolhida, saída independente, preferências sensíveis, consulta pelo livro e chegada ao bairro por teclado com recarga na estrada. O teste usa saves preparados junto às saídas e não mede o percurso inteiro em controle físico.
O balão de Edy na exploração usa um retrato estático de 44 pixels lógicos. A expressão acompanha o tom da fala. O texto continua anunciado pela região de leitura existente. O teste de posição inclui a largura do retrato e 2.520 colocações, além do movimento diagonal. No portátil, o teste da primeira pedra verifica o quadro de alívio desenhado no retorno. Controle físico e avaliação de legibilidade em aparelho pequeno continuam pendentes.
