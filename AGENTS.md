# Instruções de desenvolvimento — Lumear

Ao criar ou modificar missões, estações, minijogos, menus ou aplicativos do computador virtual, preserve a compatibilidade integral com gamepad e teclado virtual. Leia `docs/CONTROLE-E-ACESSIBILIDADE.md` antes de implementar e execute o checklist antes de publicar. Use o controlador central `src/controller.js`, botões semânticos, seleção alternativa ao arraste, campos editáveis e foco visível; nunca torne uma ação pedagógica dependente exclusivamente do mouse, teclado físico ou seletor nativo do sistema. Preserve mouse/teclado, ativação automática por conexão e calibração de dispositivos não padrão. Registre testes e limitações. Mantenha código-fonte e versões distribuídas sincronizados.

Menus externos (título, pausa, confirmações e navegação) devem seguir o padrão monocromático do Lumear: fundo preto, contorno branco, texto monoespaçado e seleção invertida. Não aplicar esse tema ao computador virtual. Preserve a devolução explícita do foco ao sair do iframe.

D-pad: em conteúdo rolável, cima/baixo rolam e esquerda/direita alternam áreas de rolagem (ou rolam horizontalmente se houver uma única área com esse eixo); analógico mantém navegação de foco ou cursor. Sem área rolável, o D-pad mantém navegação direcional fora da oficina. Preserve calibração individual para controles não padrão, destaque temporário da área ativa e suporte a movimento reduzido no título.

- Preserve a organização da vila: iluminação nas margens das trilhas, objetos agrupados por função, portas e corredores desimpedidos. Móveis elevados precisam de colisão de base e ordenação de profundidade; teste o acesso e desvio com teclado, joystick e clique. Ver `docs/ORGANIZACAO-DA-VILA.md`.

Coleta pedagógica: registrar cada erro oficial e motivo opcional com contexto, versão, resposta, gabarito e estado da tarefa. Não enviar dados nem adaptar automaticamente nesta fase. Não registrar textos pessoais, não penalizar nem diagnosticar. Excluir testes/revisões do histórico. Ver `docs/APRENDIZAGEM-ADAPTATIVA.md`.

A coleta objetiva ocorre a cada erro; a reflexão opcional só aparece na conclusão da atividade Blueprint ou do quiz completo do NPC legado. Sem erros, não exibir pergunta. Um motivo retrospectivo por desafio/pergunta é associado aos erros ainda sem relato (`scope: quiz-retrospective`); preservar relatos anteriores e permitir sair sem responder. Não interromper a tentativa nem condicionar a progressão ao relato.
