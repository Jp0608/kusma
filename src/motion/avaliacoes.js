// Avaliações: o baralho. O cartão de cima se arrasta para o lado; passou de ~1/5 da largura (ou saiu com embalo),
// voa para fora e volta por baixo do baralho; senão volta para o lugar. Setas do teclado e os pontos trocam também.
// No toque, o arrasto só começa quando o dedo anda mais para o lado do que para cima (a página segue rolando).
import gsap from 'gsap';

// a pose de cada lugar do baralho: deslocamento, giro, o véu da cor da seção nos de trás e a tinta do conteúdo (as
// cartas de trás ficam lisas: no celular elas têm alturas diferentes e o pé do texto apareceria por baixo da de cima)
const POSES = [
  { x: 0, y: 0, r: -1.6, fundo: 0, tinta: 1, o: 1 },
  { x: 18, y: 20, r: 2.4, fundo: 0.14, tinta: 0, o: 1 },
  { x: -14, y: 34, r: -3.6, fundo: 0.3, tinta: 0, o: 1 },
  { x: 0, y: 40, r: 1, fundo: 0.5, tinta: 0, o: 0 },
];

export function criarAvaliacoes({ reduzido }) {
  const baralho = document.querySelector('[data-baralho]');
  if (!baralho) return;
  const cartas = [...baralho.querySelectorAll('.depo')];
  const pontos = [...document.querySelectorAll('[data-pontos] .ponto')];
  const aviso = document.querySelector('[data-baralho-aviso]');
  let ordem = cartas.map((_, i) => i); // ordem[0] é a carta de cima
  const dur = reduzido ? 0 : 1;

  function arruma(instantaneo = false) {
    ordem.forEach((idx, pos) => {
      const c = cartas[idx];
      const p = POSES[Math.min(pos, POSES.length - 1)];
      c.style.zIndex = String(cartas.length - pos);
      c.classList.toggle('is-topo', pos === 0);
      c.inert = pos !== 0;
      gsap.to(c, {
        x: p.x, y: p.y, rotation: p.r, '--fundo': p.fundo, '--tinta': p.tinta, opacity: p.o,
        duration: instantaneo ? 0 : 0.62 * dur, ease: 'power3.out', overwrite: true,
      });
    });
    pontos.forEach((b, i) => {
      const on = i === ordem[0];
      b.classList.toggle('is-ativo', on);
      if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
  }
  const avisa = () => {
    if (!aviso) return;
    const n = ordem[0] + 1, total = cartas.length;
    aviso.textContent = `Dúvida ${n} de ${total}`;
  };

  // a de cima voa para o lado e o baralho se arruma (ela entra por baixo)
  function voa(carta, lado) {
    gsap.to(carta, {
      x: lado * baralho.offsetWidth * 0.95, y: -18, rotation: lado * 16,
      duration: 0.34 * dur, ease: 'power2.in', overwrite: true,
      onComplete: () => arruma(),
    });
  }
  function proxima(lado = 1) {
    const topo = cartas[ordem[0]];
    ordem.push(ordem.shift());
    // a que voa já vai para baixo na ordem, mas só desce de camada depois de sair
    cartas[ordem[0]].style.zIndex = String(cartas.length);
    topo.style.zIndex = String(cartas.length + 1);
    voa(topo, lado);
    avisa();
  }
  function anterior() {
    // a de baixo vem do lado esquerdo direto para o topo
    ordem.unshift(ordem.pop());
    const c = cartas[ordem[0]];
    c.style.zIndex = String(cartas.length + 1);
    gsap.set(c, { x: -baralho.offsetWidth * 0.95, y: -18, rotation: -16, opacity: 1, '--fundo': 0, '--tinta': 1 });
    arruma();
    avisa();
  }
  function vaiPara(i) {
    if (i === ordem[0]) return;
    const topo = cartas[ordem[0]];
    while (ordem[0] !== i) ordem.push(ordem.shift());
    topo.style.zIndex = String(cartas.length + 1);
    voa(topo, 1);
    avisa();
  }

  pontos.forEach((b, i) => b.addEventListener('click', () => vaiPara(i)));
  baralho.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); proxima(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); anterior(); }
  });

  // ---------- o arrasto ----------
  let arrasto = null;
  baralho.addEventListener('pointerdown', (e) => {
    const c = cartas[ordem[0]];
    if (e.button !== 0 || !c.contains(e.target)) return;
    arrasto = { id: e.pointerId, c, x0: e.clientX, y0: e.clientY, dx: 0, vx: 0, lx: e.clientX, lt: performance.now(), ativo: false };
  });
  addEventListener('pointermove', (e) => {
    if (!arrasto || e.pointerId !== arrasto.id) return;
    const dx = e.clientX - arrasto.x0, dy = e.clientY - arrasto.y0;
    if (!arrasto.ativo) {
      if (Math.hypot(dx, dy) < 6) return;
      if (Math.abs(dy) > Math.abs(dx)) { arrasto = null; return; } // é rolagem
      arrasto.ativo = true;
      arrasto.c.setPointerCapture?.(e.pointerId);
      arrasto.c.classList.add('is-arrastando');
      gsap.killTweensOf(arrasto.c);
    }
    const agora = performance.now();
    arrasto.vx = (e.clientX - arrasto.lx) / Math.max(1, agora - arrasto.lt);
    arrasto.lx = e.clientX; arrasto.lt = agora; arrasto.dx = dx;
    gsap.set(arrasto.c, { x: dx, y: dy * 0.12, rotation: POSES[0].r + dx * 0.035 });
  }, { passive: true });
  const solta = (e) => {
    if (!arrasto || e.pointerId !== arrasto.id) return;
    const { c, dx, vx, ativo } = arrasto;
    arrasto = null;
    c.classList.remove('is-arrastando');
    if (!ativo) return;
    if (Math.abs(dx) > baralho.offsetWidth * 0.2 || Math.abs(vx) > 0.7) proxima(Math.sign(dx || vx));
    else arruma();
  };
  addEventListener('pointerup', solta);
  addEventListener('pointercancel', solta);

  arruma(true);
}
