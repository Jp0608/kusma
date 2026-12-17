// Consertos da semana: o filtro, a pilha presa (o cartão de trás encolhe e escurece enquanto o seguinte chega) e o
// antes e depois em ladrilhos. Quando um cartão assenta no topo, a foto vira ladrilho por ladrilho, numa onda que
// sai do canto, do antes para o depois (por marco, com duração fixa); rolando de volta, desvira. O botão
// Antes/Depois vira na mão. Os ladrilhos só nascem com as duas fotos baixadas; até lá fica a imagem do antes. Eles
// só aparecem durante a virada: no repouso a foto de base mostra o lado certo, inteira (ladrilho parado deixa junta).
// Por cima de um dos lados pode haver uma camada viva (.caso__vivo, data-vivo diz o lado: as moedas, a chuva, as
// estrelas, o brilho nos painéis): ela só aparece com esse lado assentado, fora da virada (.is-vivo), e só anda com a
// foto na tela (.is-vista); o CSS faz o resto. A conta da pilha (quadro) só roda com a seção perto da tela.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const COLS = 6, LINHAS = 4; // a foto é 3 × 2: ladrilhos quadrados
// os caminhos de data-antes e data-depois (/media/...) passam pela base do site: o Vite só reescreve os src e srcset
// do HTML, e o dist/ numa subpasta da hospedagem pediria as fotos na raiz do domínio
const caminho = (c) => import.meta.env.BASE_URL + c.replace(/^\//, '');
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

function criarLadrilhos(foto, { reduzido }) {
  const botoes = [...foto.querySelectorAll('[data-lado]')];
  const ladrilhos = [];
  const base = foto.querySelector('.caso__img');
  const ladoVivo = foto.querySelector('[data-vivo]')?.dataset.vivo;
  new IntersectionObserver(([e]) => foto.classList.toggle('is-vista', e.isIntersecting)).observe(foto);
  let src = null, pronto = false, carregando = null, lado = 'antes', camada = null, fim = null;

  function pinta(t, l) {
    t._lado = l;
    t.style.backgroundImage = `url(${src[l]})`;
  }
  function mede() {
    const W = foto.clientWidth, H = foto.clientHeight;
    if (!W || !H) return;
    // bordas em px inteiros: ladrilho encostado em ladrilho, sem fresta
    const xs = Array.from({ length: COLS + 1 }, (_, i) => Math.round((i * W) / COLS));
    const ys = Array.from({ length: LINHAS + 1 }, (_, i) => Math.round((i * H) / LINHAS));
    ladrilhos.forEach((t) => {
      const x = xs[t._c], y = ys[t._l];
      t.style.cssText += `;left:${x}px;top:${y}px;width:${xs[t._c + 1] - x}px;height:${ys[t._l + 1] - y}px;`
        + `background-size:${W}px ${H}px;background-position:${-x}px ${-y}px`;
    });
  }
  function monta() {
    camada = document.createElement('div');
    camada.className = 'ladrilhos';
    camada.setAttribute('aria-hidden', 'true');
    for (let l = 0; l < LINHAS; l++) {
      for (let c = 0; c < COLS; c++) {
        const t = document.createElement('div');
        t.className = 'ladrilho';
        t._c = c; t._l = l;
        pinta(t, lado);
        camada.append(t);
        ladrilhos.push(t);
      }
    }
    gsap.set(ladrilhos, { transformPerspective: 640, rotationY: 0 });
    foto.insertBefore(camada, foto.querySelector('.caso__troca'));
    mede();
    new ResizeObserver(mede).observe(foto);
  }
  // baixa as duas fotos na largura do quadro (720 ou 1080) e só então monta os ladrilhos
  function prepara() {
    if (carregando) return carregando;
    const w = foto.clientWidth * Math.min(2, devicePixelRatio || 1) > 760 ? 1080 : 720;
    src = { antes: `${caminho(foto.dataset.antes)}-${w}.webp`, depois: `${caminho(foto.dataset.depois)}-${w}.webp` };
    carregando = Promise.all(Object.values(src).map((u) => {
      const i = new Image();
      i.src = u;
      return i.decode().catch(() => {});
    })).then(() => {
      monta();
      pronto = true;
      if (lado !== 'antes') mostra(lado);
    });
    return carregando;
  }

  // fim da virada: a foto de base passa para o lado novo e, decodificada, os ladrilhos saem de cena
  function assenta(alvo) {
    const b = caminho(foto.dataset[alvo]);
    base.srcset = `${b}-720.webp 720w, ${b}-1080.webp 1080w`;
    base.src = `${b}-720.webp`;
    base.decode().catch(() => {}).then(() => {
      if (lado !== alvo || fim) return;
      camada.classList.remove('is-virando');
      foto.classList.toggle('is-vivo', ladoVivo === alvo);
    });
  }

  function mostra(alvo, { instantaneo = false } = {}) {
    lado = alvo;
    foto.classList.remove('is-vivo'); // a camada viva sai antes de a foto virar
    botoes.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lado === alvo)));
    if (!pronto) { prepara(); return; }
    fim?.kill();
    fim = null;
    if (instantaneo || reduzido) {
      ladrilhos.forEach((t) => { t._tl?.kill(); pinta(t, alvo); gsap.set(t, { rotationY: 0, '--s': 0 }); });
      assenta(alvo);
      return;
    }
    camada.classList.add('is-virando');
    const ida = alvo === 'depois';
    ladrilhos.forEach((t) => {
      t._tl?.kill();
      // a onda sai do canto de cima à esquerda na ida e do canto oposto na volta
      const passo = ida ? t._c + t._l : COLS - 1 - t._c + (LINHAS - 1 - t._l);
      const atraso = passo * 0.05;
      if (t._lado === alvo) {
        // já mostra o lado certo (estava na primeira metade do giro): só endireita
        t._tl = gsap.to(t, { rotationY: 0, '--s': 0, duration: 0.2, ease: 'power2.out' });
        return;
      }
      const giro = ida ? 90 : -90;
      t._tl = gsap.timeline({ delay: atraso })
        .to(t, { rotationY: giro, '--s': 0.55, duration: 0.24, ease: 'power1.in' })
        .call(() => pinta(t, alvo))
        .set(t, { rotationY: -giro })
        .to(t, { rotationY: 0, '--s': 0, duration: 0.34, ease: 'power2.out' });
    });
    // a onda inteira: o último ladrilho sai (COLS + LINHAS - 2) passos depois do primeiro
    fim = gsap.delayedCall((COLS + LINHAS - 2) * 0.05 + 0.24 + 0.34 + 0.04, () => { fim = null; assenta(alvo); });
  }

  botoes.forEach((b) => b.addEventListener('click', () => mostra(b.dataset.lado)));
  return { prepara, mostra };
}

export function criarConsertos({ lenis, reduzido }) {
  const secao = document.querySelector('.consertos');
  if (!secao) return;
  const filtro = secao.querySelector('.filtro');
  const lista = secao.querySelector('[data-casos]');
  const itens = [...lista.querySelectorAll('.caso')];
  const fotos = new Map(itens.map((li) => [li, criarLadrilhos(li.querySelector('[data-ladrilhos]'), { reduzido })]));
  const assentado = new Map();

  // as fotos começam a baixar quando a seção chega perto
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    fotos.get(e.target).prepara();
    io.unobserve(e.target);
  }), { rootMargin: '700px 0px' });
  itens.forEach((li) => io.observe(li));

  // ---------- a pilha ----------
  let visiveis = itens, topos = [], presos = true, perto = false;
  function mede() {
    visiveis.forEach((li, i) => li.style.setProperty('--i', i));
    presos = getComputedStyle(itens[0]).position === 'sticky';
    topos = visiveis.map((li) => parseFloat(getComputedStyle(li).top) || 0);
    quadro();
  }
  function quadro() {
    if (!perto) return; // longe da tela, nada aqui muda
    const vh = innerHeight;
    visiveis.forEach((li, i) => {
      const r = li.getBoundingClientRect();
      // marco: o cartão assentou no topo (ou, sem pilha, a foto passou da metade de cima da tela)
      const chegou = presos ? r.top <= topos[i] + 40 : r.top < vh * 0.42;
      const saiu = presos ? r.top > topos[i] + 140 : r.top > vh * 0.62;
      if (!assentado.get(li) && chegou && r.bottom > 0) { assentado.set(li, true); fotos.get(li).mostra('depois'); }
      else if (assentado.get(li) && saiu) { assentado.set(li, false); fotos.get(li).mostra('antes'); }
      // o de trás encolhe e escurece enquanto o seguinte sobe até ele
      let p = 0;
      const prox = visiveis[i + 1];
      if (presos && prox) {
        const rp = prox.getBoundingClientRect();
        p = lim((vh - rp.top) / Math.max(1, vh - topos[i + 1]));
      }
      p = Math.round(p * 1000) / 1000;
      if (p !== li._p) {
        li._p = p;
        const cartao = li.firstElementChild;
        cartao.style.transform = p ? `scale(${(1 - 0.05 * p).toFixed(4)})` : '';
        cartao.style.setProperty('--escuro', (0.6 * p).toFixed(3));
      }
    });
  }
  new IntersectionObserver(([e]) => { perto = e.isIntersecting; quadro(); }, { rootMargin: '100% 0px' }).observe(secao);
  if (lenis) lenis.on('scroll', quadro); else addEventListener('scroll', quadro, { passive: true });
  addEventListener('resize', () => requestAnimationFrame(mede));
  ScrollTrigger.addEventListener('refresh', mede);
  mede();

  // ---------- o filtro ----------
  const botoes = [...filtro.querySelectorAll('[data-filtro]')];
  botoes.forEach((b) => b.addEventListener('click', () => {
    if (b.classList.contains('is-ativa')) return;
    botoes.forEach((x) => {
      const on = x === b;
      x.classList.toggle('is-ativa', on);
      x.setAttribute('aria-pressed', String(on));
    });
    const tipo = b.dataset.filtro;
    gsap.to(lista, {
      opacity: 0, y: 14, duration: reduzido ? 0 : 0.22, ease: 'power2.in', overwrite: true,
      onComplete: () => {
        itens.forEach((li) => {
          li.hidden = tipo !== 'todos' && li.dataset.tipo !== tipo;
          if (li.hidden) {
            assentado.set(li, false);
            fotos.get(li).mostra('antes', { instantaneo: true });
            li._p = 0;
            li.firstElementChild.style.transform = '';
            li.firstElementChild.style.setProperty('--escuro', '0');
          }
        });
        visiveis = itens.filter((li) => !li.hidden);
        ScrollTrigger.refresh();
        // se a página já passou do filtro, volta até ele: a lista recomeça do primeiro cartão
        const alto = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--topo-alto')) || 96;
        if (filtro.getBoundingClientRect().top < alto) {
          if (lenis) lenis.scrollTo(filtro, { offset: -alto - 24, duration: 0.9 });
          else filtro.scrollIntoView({ block: 'start' });
        }
        gsap.fromTo(lista, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: reduzido ? 0 : 0.5, ease: 'power3.out' });
        mede();
      },
    });
  }));
}
