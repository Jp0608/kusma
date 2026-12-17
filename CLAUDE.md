# Guia do projeto — Kusma Energia Solar

(O mesmo conteúdo está em `CLAUDE.md`, para o Claude Code, e em `AGENTS.md`, para o Codex, o Cursor ou outro agente. Mudou um, copie para o outro.)

Site da **Kusma Energia Solar**, de Toledo, PR: instalação de energia solar, com orçamento sem compromisso pelo WhatsApp. Foi montado sobre o kit "Patch" (uma assistência técnica de celular fictícia), que continua intacto em `arquivos/` só como referência; o site de verdade é o que está na raiz (`index.html`, `src/`, `public/`, `fonte/`). Vite sem framework, GSAP com ScrollTrigger, Lenis e fontes livres pelo Fontsource (Anybody, Outfit e, no título do hero, Instrument Serif). A régua é site de premiação: o movimento é o produto, e os tempos, as curvas e as medidas estão acertados. Se algo parece "ok", ainda não está pronto.

**O mascote** é um painel solar 3D: moldura azul, vidro escuro com a grade das células, luva e tênis brancos, e o sol laranja nascendo atrás do canto de cima (o desenho do logo da Kusma). A imagem dele vem com o vidro apagado e a cara é desenhada por cima, em código, então ele olha o cursor, pisca e sorri. Ele aparece no bento, nos benefícios, na faixa "Quanto dá na sua conta?", no orçamento, no rodapé, na fita do topo, no cursor e na abertura.

**O hero** é claro (off-white e bege, com o amarelo do sol) e a peça principal é a casa: uma casa de dois andares com painéis no telhado, gerada por IA (`fonte/originais/casa-hero.png`) e recortada pelo `fonte/render/casa-hero.mjs`. Ela não é uma imagem parada: o `src/motion/casa.js` desenha a foto em WebGL (um shader só, sem biblioteca) por cima do `<img>`, com os mapas de `public/media/casa-hero-mapas.png` (profundidade, painéis e janelas, plantas). Daí saem a profundidade que acompanha o mouse e a rolagem, o brilho que varre os painéis, as janelas que acendem uma a uma, as plantas que balançam e a luz que muda de lado. Sem WebGL ou com movimento reduzido fica o `<img>`. Em volta da casa flutuam quatro peças de interface (`.hud`), cada uma no seu tempo e na sua profundidade (`src/motion/hero.js` + `sections/hero.css`), só com dado publicado pela Kusma: os 25 anos de vida útil, a conta de luz (um desenho, sem número), o arco do dia e o orçamento sem compromisso. **Nada de percentual, prazo, parcela ou valor em reais nessas peças.** A entrada é uma sequência do GSAP (`src/motion/abertura.js`): céu, topo, título palavra a palavra ("luz solar" em serifa, Instrument Serif), subtítulo, casa, janelas e painéis, peças, contadores. Na rolagem, o texto sobe e a cena inteira fecha no cartão da casa no começo dos números (`src/motion/passagem.js`), com as peças sumindo. As cores do hero são só dele (`--h-*` no alto do `sections/hero.css`); o resto do site segue o azul-marinho e o laranja de `styles/tokens.css`. Sobre o hero, a marca e o menu ficam em azul-marinho (`data-claro` no topo).

Depois do hero vêm: os números (o bento), os três compromissos, os benefícios em pílulas, "Como funciona na prática" (quatro passos com o antes e depois virando em ladrilhos), as quatro peças do sistema, "Mito ou verdade?" num baralho, o orçamento que monta a mensagem do WhatsApp, as dúvidas e o rodapé com o nome que se junta.

## O que é da Kusma e o que não se inventa
Confirmado pela Kusma e usado no site:
- Nome: Kusma Energia Solar. Cidade: Toledo, PR.
- Instagram: `@kusma.solar` (`https://www.instagram.com/kusma.solar/`).
- WhatsApp: `5545999828690` (`https://wa.me/5545999828690`; na tela, "45 99982-8690").
- Frases da bio: "Transformando luz solar em energia" e "Qualidade e preço justo". O slogan do logo: "Gerando economia para sua vida".
- Dos posts dela: "Vida útil superior a 25 anos" e "Faça seu orçamento conosco sem compromisso".

**Não confirmado, não usar** (a Kusma pediu assim): endereço, ano de fundação, quantidade de projetos, avaliação no Google, economia em porcentagem, prazo, financiamento. Também não há e-mail, horário nem depoimentos de clientes. Dado que falta fica `[preencher]` (nunca num título) ou sai da página; nunca se inventa.

O resto do texto é explicação que vale para qualquer sistema solar ligado à rede (o painel gera de dia, a sobra vira crédito na conta, à noite a energia vem da rede, gera menos com chuva, não faz barulho, pede pouca manutenção, dá para acompanhar pelo celular). Os segmentos "casa, comércio, indústria e campo" são provisórios até a Kusma confirmar o que atende.

## Arquitetura
- **Uma seção por arquivo.** O `index.html` só tem o `<head>` e a ordem das seções (`<!-- @secao hero -->` etc.); o plugin `secoes` do `vite.config.js` troca cada marca pelo `src/sections/<nome>.html` no dev e no build. Os textos estão nesses HTML.
- **O CSS é uma folha só**, `src/styles/site.css` (por `@import`: as fontes, `tokens.css`, `mascote.css`, `base.css`, `cursor.css` e uma folha por seção), ligada por `<link>` no `<head>`. Antes dela, inline: o script que marca `js`, `reduzido` e `toque` no `<html>` (com a trava que tira o `js` em 4 s se o JS não subir), o fundo e a abertura. Nunca importe CSS pelo JS: no dev do Vite ele chega depois dos módulos e a página pinta crua por um instante.
- **Os nomes das seções no código são os do kit**; o conteúdo é o da Kusma:

  | no código (`src/sections/`) | na página |
  |---|---|
  | `icones` | os ícones de traço, como `<symbol>` (`<use href="#i-...">`) |
  | `carregando` | a abertura: o nome "kusma" com o sol, que esmaece antes do clarão |
  | `topo` | a nav, a fita "Chama no zap" e o menu de tela cheia |
  | `hero` | o começo da página (ver acima) |
  | `numeros` | o lugar do cartão, o título "Gerando economia para sua vida" e o bento (25 anos+, Zero, 1 foto, 24 h, Toledo) |
  | `bancada` | "Qualidade e preço justo": os três compromissos |
  | `servicos` | "Do telhado à tomada": os benefícios em pílulas e a faixa de palavras |
  | `consertos` | "Como funciona na prática": painéis, créditos, noite e chuva, com antes e depois |
  | `precos` | "O que vai no seu telhado": as quatro peças do sistema (sem preço) e a faixa "Quanto dá na sua conta?" |
  | `avaliacoes` | "Mito ou verdade?": cinco dúvidas num baralho (não são depoimentos) |
  | `orcamento` | "Seu orçamento começa aqui": imóvel e faixa da conta, sem preço na tela |
  | `duvidas` | seis perguntas |
  | `rodape` | links, quatro cartões e o nome gigante |
- **Módulos** (`src/motion/`, cada um explica o que faz no cabeçalho): `main.js` liga tudo; `carregando.js` (a abertura que acompanha o download de verdade e o `adianta()`, que aquece as imagens do resto da página no tempo ocioso), `abertura.js` (a entrada do hero), `hud.js` (as quatro peças em volta da casa e o passo do passeio), `passagem.js` (a cena do hero fecha até virar o cartão dos números), `rosto.js` (a cara do mascote; o desenho da cara mora nele) com `telas.js` (os cantos da tela de cada pose, escrito pelo `fonte/imagens.mjs`), `entradas.js` (texto por marco), `adesivos.js`, `servicos.js` (o mascote espiando, as pílulas e o evento `patch:defeito`, que leva o tipo de imóvel ao orçamento), `consertos.js` (o filtro, a pilha presa e os ladrilhos), `avaliacoes.js` (o baralho), `orcamento.js` (a mensagem do WhatsApp), `duvidas.js`, `rodape.js` (o nome que se junta e o sol que nasce no último a), `topo.js`, `cursor.js` (o mascote chapado, só com mouse), `smooth.js` e `guia.js` (o Lenis, só na roda do mouse, e o freio dele), `scrollbar.js`, `rolando.js`.
- **As medidas do mascote** moram em dois arquivos escritos pelo `npm run imagens`, nunca à mão: `src/styles/mascote.css` (a proporção de cada pose e a caixa da tela da pose `oi`, que a fita do topo usa) e `src/motion/telas.js`.

## Design system
- **Cores em papéis** (`src/styles/tokens.css`), nunca pelo nome solto no CSS das seções. Os nomes são os do kit: `--preto` é o **azul-marinho** `#08193a` (fundo das seções escuras); os cartões no escuro vão de `--cartao` `#050f26` a `--cartao-fim` `#17366f`, com fio `--fio` `#2c4783`; texto `--texto` `#e9f0ff` e apoio `--apoio` `#a3b5d8`. A marca é o **laranja** do sol: `--marca` `#f47a0a`, com `--marca-funda` `#1170f2` (o azul do logo e do mascote, nos cartões sobre o laranja), `--marca-fio`, `--marca-texto` e `--marca-apoio`. `--mascote` `#1170f2` é o corpo do mascote nos desenhos chapados e `--sol` `#ffc21a` o sol sobre o azul-marinho. A cara: `--tela-luz` e `--tela-halo`. O azul-marinho também está no estilo inline e no `theme-color` do `index.html`: mudou um, mude os outros.
- **Contraste sobre o laranja**: texto pequeno em azul-marinho (`--preto`), nunca branco (o branco sobre `#f47a0a` não chega a 3 : 1). É assim no rodapé, na fita, na faixa de palavras e no sol do logo. Os títulos grandes das seções laranja usam branco com o destaque em azul-marinho.
- **Tipo**: Anybody variável, peso 900 e largura 125% (150% no logo), em caixa alta nos títulos e nos números; Outfit variável no texto, na nav e nos botões.
- **Escala**: `--su` é 1 px de verdade até 1280 de largura e só encolhe abaixo. O texto corrido, a nav e os botões vão em px fixos (nada abaixo de 12 px).
- **Forma**: cartões com raio de 25 px, pílulas e botões de 100 px; adesivos 3D (o sol, o painel, o raio) colados nos títulos; o sol pequeno no canto do último a do logo "kusma".
- **Tom**: direto e simpático, frases curtas, sem tecniquês nem exclamação; o humor fica no mascote. Nada de promessa em número.

## Regras do mascote
- **A cara não está na imagem.** As poses têm o vidro apagado, e a cara (`rosto.js`) é uma camada SVG encaixada nos quatro cantos da tela de cada pose por uma matriz afim. Não troque por uma imagem do mascote com cara: some o olhar, a piscada e o sorriso.
- **Calmo de propósito**: os olhos seguem o cursor numa curva só, ele pisca uma vez a cada 3,6 a 7,2 s e a única expressão é a feliz. No toque, olha para a frente.
- **Quando ele sorri**: no hover do cartão "1 foto", com o cursor numa pílula de benefício e com o imóvel e a conta marcados no orçamento. Sorriso por hover só com o mouse andando.
- **As cinco poses**: `frente` (o cartão "1 foto" e o último cartão do rodapé), `oi` (a borda direita dos benefícios e a fita do topo), `heroi` (a borda esquerda dos benefícios, com o raio na mão), `pulo` (a faixa "Quanto dá na sua conta?") e `cintura` (o orçamento).
- **O sol fica em cima do corpo**, então a tela começa uns 17% abaixo do topo da imagem: onde ele espia do pé de um cartão (`.bento__mascote`, `.rodape__mascote`), o `bottom` já conta com isso.

## Regras de movimento
- **Presos à rolagem só imagem e forma**: a cena do hero fechando até o cartão, o mascote espiando nos benefícios, a pilha de "Como funciona" e as metades do nome no rodapé. **Texto entra por marco**, nunca revelado pela rolagem.
- **A passagem** (`passagem.js`): o palco do hero fica preso; depois de `--hero-texto` de rolagem, a cena (`.hero__cena`) fecha por `clip-path: inset()` em linha reta até o lugar do cartão (`.numeros__cartao`, invisível e medido) e o laranja aparece em volta. As três medidas (`--tela`, `--hero-texto`, `--passagem`) ficam no alto de `sections/hero.css`. Serve a qualquer peça: uma imagem de fundo transparente numa caixa, com a pose de repouso em `--repouso-*`.
- **Os ladrilhos** (`consertos.js`) viram por marco, com duração fixa; parada, a foto é uma imagem só.
- **A abertura** (`carregando.js`): o nome "kusma" entra letra a letra com o sol no último a, um fio acompanha o download de verdade (só das imagens do hero e do topo, das fontes e da casa em WebGL; curva mínima de 1,6 s, teto de 8 s), as letras esmaecem, o sol vai para o centro e um disco creme toma a tela; aí entra o hero. O resto das imagens carrega depois, sob demanda. Não troque por vídeo, por contador nem por uma frase.
- **O passeio do hero** (`passagem.js` + `hud.js`): antes de a cena fechar, o palco fica preso por `--hero-texto` (170svh; 175svh no celular). O texto sobe, a casa vai para o centro e cresce até caber, e as quatro peças têm cada uma o seu marco (`MARCOS`), com a casa reagindo (o brilho varre os painéis, a luz muda de lado, as janelas esquentam). Acima de 1100 px as peças já entram na abertura e o marco só põe uma em destaque (`foco`); abaixo, elas nascem escondidas e aparecem uma a uma, duas acima e duas abaixo da casa (`revela`). Só depois de `SOLTA` começa o fechamento.
- **A rolagem**: Lenis só na roda do mouse (`lerp` 0,11), com freio (`FOLGA` 0,7); no toque, a nativa. As âncoras viajam com duração proporcional à distância. Hover só com mouse, travado enquanto a página rola sob o cursor parado.
- **60 quadros**: o que anda a cada quadro anda só por `transform` e `opacity` escritos direto no elemento. Nada de variável CSS trocada a cada quadro numa peça com muitos filhos, de `backdrop-filter`, de máscara ou `mix-blend-mode` em camada grande, de animação infinita em camada de tela cheia, nem de `offset-path`. O shader da casa faz quatro leituras de textura e baixa a resolução sozinho se os quadros atrasarem.
- `prefers-reduced-motion`: sem Lenis, abertura sem animação, a passagem pulando da tela cheia para o cartão, os ladrilhos trocando sem virar, os marcos instantâneos, a faixa parada.

## Desempenho e celular
- Primeira pintura nunca crua: a página nasce na cor do fundo (inline no `<head>`), a folha vem por `<link>`.
- Imagens em WebP, com versão menor no `srcset` (mascote) e em 720 e 1080 (como funciona).
- Nada de `backdrop-filter`, `filter: blur` ou `drop-shadow` em peça que anda com a rolagem.
- Nunca rolar para o lado. Alturas em `svh`, nunca `100vh` sozinho nem `dvh`. Alvos de toque de 40 px ou mais. Sem cursor próprio no toque.
- Conferir em 1440 × 900, 1440 × 810, 1280 × 720 e 1920 × 1080; no celular em 390 × 844, 393 × 659, 375 × 553 e 360 × 640; e num tablet em pé (768 × 1024).

## As imagens: de onde vêm
Nenhuma imagem do site é foto da Kusma. Tudo foi feito para este site e pode ser trocado:
- **O mascote e os adesivos** são modelos 3D feitos em código (`fonte/render/mascote.html`, Three.js) e renderizados no Chromium sem tela: `node fonte/render/mascote.mjs [pose…]` grava `fonte/originais/mascote-<pose>.png` e `-recorte.png` (e os adesivos do sol e do painel direto em `public/media/`). Depois, `npm run imagens`.
- **As oito imagens de "Como funciona"** são quatro cenas diferentes (a ilha inteira, a conta de luz com as moedas, o close ao anoitecer, o telhado visto de cima) e saem de `fonte/render/casa.html`; por cima do lado "depois" há uma camada viva em CSS (`.caso__vivo`: as moedas caindo, o brilho, as estrelas, a chuva), ligada só com a foto parada e à vista: `node fonte/render/casa.mjs` grava `fonte/originais/conserto-{painel,credito,noite,chuva}-{antes,depois}.png`. Depois, `npm run imagens`.
- **`npm run imagens`** (`fonte/imagens.mjs`) transforma o que estiver em `fonte/originais/` nos WebP de `public/media/`, mede a tela do mascote e acerta `telas.js`, `mascote.css` e os `<img>` das seções. Os tipos de "Como funciona" estão em `CONSERTOS`, no começo do arquivo.
- Os renders precisam do `three` (dependência de desenvolvimento) e de um Playwright com Chromium (`PLAYWRIGHT=/caminho`, se não achar sozinho). Detalhes em `fonte/LEIA.md`.
- Fotos de instalações de verdade da Kusma entram melhor em "Como funciona" (antes e depois do telhado, 3 : 2): salvar como `fonte/originais/conserto-<tipo>-antes.jpg` e `-depois.jpg` e rodar `npm run imagens`.

## O que muda e onde
Os caminhos são de `src/` salvo quando escrito.

| o quê | onde |
|---|---|
| WhatsApp | o `data-zap` e o `href` do "Mandar no zap" (`sections/orcamento.html`), "Mandar a conta no zap" (`sections/precos.html`) e os links do rodapé (`sections/rodape.html`): só dígitos, `55` + DDD + número |
| Instagram | `sections/numeros.html`, `sections/duvidas.html` e `sections/rodape.html` |
| A mensagem do WhatsApp | `motion/orcamento.js` (`IMOVEIS` e `CONTAS`) |
| Tipos de imóvel | as pílulas "Para casa…" de `sections/servicos.html` (`data-defeito`: `casa`, `comercio`, `industria`, `rural`) e as opções de `sections/orcamento.html`, com os nomes em `motion/orcamento.js` |
| Números do bento e do rodapé | `sections/numeros.html` e `sections/rodape.html` (só o que a Kusma publicou) |
| Como funciona | os quatro cartões de `sections/consertos.html` e as imagens (acima) |
| As peças do sistema | `sections/precos.html` (marcas e modelos de equipamento: só os que a Kusma informar) |
| Mito ou verdade | `sections/avaliacoes.html` (um ponto por cartão, com o `aria-label` "Dúvida n de N") |
| Dúvidas | `sections/duvidas.html` (cada resposta tem um `id` ligado ao botão) |
| Logo | "kusm" + o último a com o sol (`sections/topo.html`) e as metades "kus" + "ma" do rodapé (`sections/rodape.html`); o ícone da aba é `public/marca.svg` |
| O nome da abertura | `sections/carregando.html`: uma letra por `span`, o sol dentro do último a |
| Cores | `styles/tokens.css` (e o azul-marinho no `index.html`) |

## Como checar
- `npm run build` sem erro e sem aviso; `npx vite preview` com o console limpo.
- A abertura, o hero, a passagem até o cartão; o mascote olhando o cursor no bento, nos benefícios, no orçamento e no rodapé; a fita "Chama no zap" mostrando o mascote no hover; o cursor próprio sumindo nos campos de digitar.
- As pílulas "Para casa…" (levam ao orçamento com o imóvel marcado), o filtro e o antes e depois de "Como funciona", o baralho (arrasto, setas, pontos), o orçamento (a mensagem do "Mandar no zap" para `wa.me/5545999828690`), as dúvidas, o menu (Esc fecha) e "Voltar ao topo"; o nome do rodapé se junta e o sol nasce no último a.
- Celular nos tamanhos acima, sem rolar para o lado, e o `dist/` numa subpasta com um servidor estático de verdade: sem 404.

## Regras ao mexer
- Nada de dado inventado como se fosse da Kusma (ver a lista lá em cima). Depoimento só de cliente real, com autorização: enquanto não houver, a seção do baralho segue como "Mito ou verdade?".
- Mantenha o que dá o efeito: a cara em código sobre a tela apagada, a cena que fecha até o cartão presa à rolagem, texto por marco e imagem presa à rolagem, os ladrilhos só durante a virada, o freio da rolagem, a primeira pintura sem página crua, CSS só por `<link>`, imagens pedidas pelo HTML em `/media/...`.
- Ainda falta a Kusma mandar: o logo em alta resolução, fotos de instalações de verdade, depoimentos de clientes, horário de atendimento, a região que atende (e o endereço, se quiser mostrar), e-mail, a confirmação dos segmentos (casa, comércio, indústria, campo), as marcas dos equipamentos e do aplicativo de monitoramento, e qualquer número que queira publicar.
