// Dúvidas: cada pergunta abre e fecha a resposta com a altura animada (a bola "+" vira "×" pelo CSS, no
// aria-expanded). Abrir uma não fecha as outras.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function criarDuvidas({ reduzido }) {
  document.querySelectorAll('.pergunta__botao').forEach((b) => {
    const r = document.getElementById(b.getAttribute('aria-controls'));
    if (!r) return;
    b.addEventListener('click', () => {
      const abre = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', String(abre));
      gsap.killTweensOf(r);
      const fim = () => { r.style.height = ''; ScrollTrigger.refresh(); };
      if (abre) {
        r.hidden = false;
        gsap.fromTo(r, { height: 0 }, { height: 'auto', duration: reduzido ? 0 : 0.5, ease: 'power3.out', onComplete: fim });
      } else {
        gsap.to(r, { height: 0, duration: reduzido ? 0 : 0.36, ease: 'power3.inOut', onComplete: () => { r.hidden = true; fim(); } });
      }
    });
  });
}
