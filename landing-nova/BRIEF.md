# Landing nova do Oravio: rascunho para implementar

Rascunho montado em 21/12/2026 na prévia privada (claude.ai), aprovado pelo Gustavo como
"um bom rascunho". Agora é para virar a página de verdade no repositório `oravio-landing`.
O `index.html` desta pasta é a prévia inteira, em um arquivo só (CSS e JS dentro dele).
Use como referência de composição, texto e movimento. O refino fica com você.

## Regras do repositório (valem sempre)

- **HTML puro.** Sem GSAP, sem Lenis, sem framework. CSS e JS simples, como a landing atual.
- Publica direto da `main` pelo GitHub Pages. **Trabalhe num branch.** Merge na `main` e
  publicação só com o sim do Gustavo.
- **Economize minutos de GitHub Actions e de deploy** (o excedente é pago). Junte as mudanças
  num pacote só, não publique a cada ajuste.
- A landing atual tem outras páginas (`planos.html`, `ajuda.html`, `ordem-de-servico.html`,
  páginas de ofício, `termos.html`, `privacidade.html`, `404.html`). Não apague nada sem combinar.
  Os links reais de conta são `https://app.oravio.com.br/cadastro` e `/login`.
- Antes de trocar o `index.html` atual, combine com o Gustavo se a nova substitui a home inteira
  ou entra aos poucos.

## Identidade (decisões do Gustavo, não mudar em silêncio)

- **Verde monocromático:** `#094836` (ação e títulos fortes), `#128765` (só ícone e gráfico),
  `#18B98A` (detalhe), `#5CEAC1` (luz menta), `#CCEBE2` (tingido), e névoa clara `#ECEEED` de fundo.
  Cor fora do verde vai numa lista para ele decidir.
- **Plus Jakarta Sans** em tudo. "Quanto maior, mais leve": títulos grandes em 300 e 600,
  **nunca 700 ou 800 em número**. Centavos no mesmo tamanho, em tom secundário.
- **Sora** só no nome "oravio" gigante que corre no fundo (é a fonte do logotipo).
- Títulos em **dois pesos**: primeira linha leve (300, texto escuro), segunda forte (600, verde `#094836`).
- **Fundo claro contínuo do topo ao fim** (decisão dele): a faixa diagonal menta atravessa a
  página como um ziguezague (topo: desce para a direita; seção 2: volta para a esquerda;
  fecho: desce para a direita de novo), sem corte visível entre as seções.
- Ícone do app ao lado do logotipo no menu e como favicon (`img/icone-oravio.svg`).

## Texto: proibido e obrigatório

- **Sem valor nenhum na landing.** Nenhum R$ de plano em lugar nenhum (referência dele: a Linear
  só mostra preço na página de planos). Os R$ que aparecem estão dentro das capturas do app, e isso pode.
- Proibido: "grátis", "grátis para sempre", "sem cartão", "sem prazo", "revolucionário",
  "dashboard", "Testar grátis", selo "Mais escolhido".
- O plano de R$ 0 se chama **Básico**.
- **"Criar minha conta"** aparece em dois lugares só: no menu do topo e no fecho.
- Nada visível com a palavra "teste" em dados de exemplo.

## As três partes

### 1. Topo (herói, a pessoa primeiro)

- Menu: logotipo com o ícone, links Início, Como funciona, Recursos, Planos, e o botão
  "Criar minha conta".
- Fundo névoa com a faixa diagonal menta (brilho leve passando nela de tempos em tempos) e o
  nome **"oravio" gigante em Sora**, branco translúcido, **correndo devagar em carrossel** (90 s por volta).
- **Moça** (`img/foto.webp`, recortada, com a tela vazada) segurando o celular. A tela do app
  (`img/tela-inicio.webp`) fica **atrás** da foto, encaixada por homografia (4 cantos → `matrix3d`,
  calculado no JS a partir de `FOTO.tela`). Só uma camada de foto: animar a mão separada criou
  uma mão fantasma, por isso a mão não anima.
- Título entre colchetes: "Seu negócio" (300) / "sob controle." (600 verde). Os colchetes se
  abrem na entrada.
- Cartão "Falou, mandou, **FECHOU!**" com três pontos que acendem em sequência e um sublinhado.
  ("Mandou, enviou" foi trocado: dizia "enviou" duas vezes.)
- **Círculo Conhecer** com um **+**: um anel começa atrás do +, percorre o círculo **uma vez**
  (como a página carregando) e para. Depois o círculo **pulsa como radar** (cresce e volta, com
  uma onda saindo), em laço, por pedido explícito dele.
- **Tocar no +** vira ×, o pulso para, e abre uma caixa no estilo do menu + do app com
  **Aceite um orçamento de exemplo** (`/exemplo-aceite.html`) e **Como funciona a OS** (`/ordem-de-servico.html`).
  Esc e clique fora fecham; setas navegam. Mudou em 21/12: antes os dois itens rolavam para a seção 2.
- Seta "descer" no pé. A "espiada" do computador no pé do topo **foi retirada** (ele achou que
  parecia mesclada no topo).
- Profundidade leve com o mouse (só computador, sem "reduzir movimento").
- **Entrada:** a moça vem do fundo, esmaecida e crescendo, enquanto os elementos aparecem em sequência.

### 2. Orçamento e OS (tela sobre tela)

- Título: "Organize seus orçamentos," (300) / "monte suas ordens de serviço." (600 verde) /
  "Tudo num só lugar." (menor, secundário). Explicação breve, porque é ferramenta de trabalho.
- **Mudou em 21/12 (composição do Gustavo, vale esta):** título no meio; computador grande com
  quatro telas passando (orçamento, PDF, aceito, OS); por cima no canto, um painel do mesmo
  acabamento, parado, com o faturamento e o gráfico. Sem moldura de celular. Os dois esmaecem
  juntos no pé. **Na tela estreita** aparecem só as capturas do celular (4 passos: orçamentos, serviços, OS aberta e Início), sem
  computador nem painel. Orçamentos, serviços e OS são prints do celular do Gustavo (nome do Samuel: ele liberou).
  O texto abaixo descreve a versão anterior.
- Um **computador** (moldura clara) com telas claras do app e, por cima no canto inferior
  direito, um **celular** branco. Pé do computador esmaece no fundo.
- **As telas passam juntas**, uma sai para a esquerda esmaecendo e a próxima entra pela direita,
  a cada 4,2 s; o celular troca 0,12 s depois. Para com o mouse em cima; clique avança; só roda
  com a seção na tela.
  - Computador: orçamento aberto, PDF, orçamento aceito com Abrir OS, OS em serviço, Início.
  - Celular: orçamento pronto, link do cliente, cliente aceitou, aceito no app, Início.
- **Entrada** igual à moça: título, depois o computador esmaecido crescendo do fundo, depois o celular.
- Celular (tela pequena): a captura fica maior e cortada nas bordas para mostrar o orçamento, não o menu.
- Ele aprovou: "falta refino, mas isso o code cuida".

### 3. Fecho

- Título: "Do pedido ao recebido," (300) / "tudo sob controle." (600 verde). Mudou em 21/12: o anterior
  citava o plano Básico sem mostrar os planos; este fecha o ciclo com o topo ("sob controle").
- Botão "Criar minha conta" e um link discreto "Ver planos" (hoje aponta para `#planos`, vazio;
  ligar ao `planos.html`).
- **12 recursos em pílulas** (ícone + nome, sem explicação), entrando em sequência. Todos conferidos
  nas capturas do app: Orçamento por voz, Leitura de print, PDF com a sua marca, Link com aceite e PIX,
  OS do aceite à entrega, Fotos de entrada, Etiqueta da OS, Caderno de fiado, Calculadora de preço,
  Catálogo de itens, Lembretes, Fechar o mês.
- O nome "oravio" correndo no pé da página.

## Movimento

- Curvas do app (`src/lib/motion-presets.ts` no repo do app): `cubic-bezier(.23,1,.32,1)` e
  `cubic-bezier(.33,1,.68,1)`.
- O design system do app diz "anima só posição e transparência, nada em laço". As exceções
  aqui foram pedidas por ele: o pulso de radar, o nome correndo e o crescer na entrada.
- **"Reduzir movimento"** respeitado em tudo: sem laços, sem trocas sozinhas, tudo já no lugar.

## O que pede refino

- Tudo foi conferido por montagens em imagem (1920, 1440 e celular). **Nada foi testado num
  navegador de verdade por mim**; o Gustavo olhou a prévia. Teste cada animação e o encaixe da
  tela do celular na foto (homografia) em vários tamanhos.
- Links: "Criar minha conta" aponta para `#criar` (trocar por `https://app.oravio.com.br/cadastro`),
  "Ver planos" para `#planos`, e "Como funciona" e "Recursos" vão os dois para a seção 2.
- O + leva às duas páginas acima (mudou em 21/12; antes ia para a seção 2, sem diferença entre os itens).
- No celular, as duas telas curtas (orçamento pronto, cliente aceitou) deixam o pé do celular vazio.
- No celular, as pílulas quebram em linhas de tamanhos diferentes.
- Só tema claro. A landing atual tem claro e escuro; combinar com ele.
- Pesar as imagens (a pasta inteira tem ~0,9 MB) e pôr `loading`/`fetchpriority` onde fizer sentido.
- Os scripts em `fonte-das-imagens/` mostram como cada imagem foi feita (caminhos da máquina
  onde rodaram; servem de registro, não rodam no repo).

## Versões descartadas (não voltar a elas)

Seção 2:
- Etapas grudadas com pílula Orçamentos | Serviços e pontinhos ("muito detalhe").
- Tela dividida ao meio, lado do mouse abre.
- Dois cartões no fundo escuro que se abrem; depois com eletricista e técnica recortados atrás
  (as fotos ficaram guardadas fora da página, não usar agora).
- Computador que girava em perspectiva com cartão de 5 benefícios.
- Cartão do faturamento sobreposto ("só uma tela").

Fecho:
- Cartões de plano com preço (Básico e Pro). Ele decidiu: sem valor nenhum.

Topo:
- Animação da mão para frente e para trás (mão fantasma).
- Espiada do computador no pé do topo.

## Acrescentado em 21/12 (pedido do Gustavo)

- **Movimento que conta a história:** aviso "Camila aceitou" no celular do topo (o faturamento sobe o
  mesmo valor), barras e valor na seção 2, sublinhado sob "sob controle".
- **Microinterações:** menu (um traço só: o contorno do Início se desenrola e escorre por baixo
  das palavras até a opção; a versão que deformava a forma cortava o texto e foi descartada), botão, cartão FECHOU
  (clicar repete o aceite), recursos (nome vira explicação e o ícone faz um gesto), "Ver planos",
  logo, e o **Conhecer**, em que o próprio círculo vira a caixa (o título sobe, o + vai para o
  canto e vira ×).
- **Rodapé:** Termos, Privacidade, Ajuda e Entrar, por cima do pé da seção 3.
- Tudo respeita "reduzir movimento"; no toque não há apontar, então é toque.

## Onde parou (21/12)

- **Conferido:** Chrome e WebKit (no lugar do Safari) em 11 tamanhos, sem erro no console e sem
  rolagem de lado. Ferramentas do borghei: botões 75/100, conversão 71%, velocidade 100/100. O que
  elas ainda pedem (depoimentos, selos, "sem cartão", perguntas frequentes) depende de material
  real ou contraria as regras de texto daqui.
- **Falta:** testar num celular de verdade (e num iPhone); tema escuro (a página atual tem os dois).
- **Em aberto com o Gustavo:** os gestos dos ícones dos 12 recursos.
- Imagens que vieram no rascunho e não são mais usadas: `cel-aceito-app`, `cel-aceito-cliente`,
  `cel-link`, `cel-pronto` e `tela-inicio-desktop` (em `img/s2/`). Não carregam na página.

## Ícones dos recursos (21/12)

- Os 9 que se mexem por dentro (microfone, print, PDF, link, câmera, caderno, calculadora, catálogo,
  mês) fazem o gesto do que o recurso faz, uma vez, em onda, quando a lista aparece; apontar, teclado
  e toque repetem. Chave, etiqueta e sino continuam mexendo o ícone inteiro, porque já diziam bem.
- Ícones de 18 para 22 px, para o detalhe aparecer.
- Movimento reduzido: tudo parado, no desenho de sempre.
