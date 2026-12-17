// Orçamento: com o tipo de imóvel e a faixa da conta de luz marcados, monta a mensagem do WhatsApp da Kusma (o número
// vem do data-zap do formulário). Não mostra preço: o sistema é calculado pela conta de cada um, e quem passa o valor é
// a Kusma. O mascote de mãos na cintura sorri quando as duas respostas estão marcadas. As pílulas com data-defeito
// (casa, comercio, industria, rural) no resto da página chegam aqui pelo evento patch:defeito e marcam o imóvel.
import gsap from 'gsap';
import { criarRosto } from './rosto.js';

// no resultado ("Orçamento para …") e na mensagem ("… energia solar para …")
const IMOVEIS = {
  casa: { tela: 'sua casa', msg: 'minha casa' },
  comercio: { tela: 'seu comércio', msg: 'meu comércio' },
  industria: { tela: 'sua indústria', msg: 'minha indústria' },
  rural: { tela: 'o campo', msg: 'minha propriedade rural' },
};
const CONTAS = {
  ate300: { tela: 'Conta de até R$ 300 por mês.', msg: 'Minha conta de luz fica em até R$ 300 por mês.' },
  '300a600': { tela: 'Conta de R$ 300 a 600 por mês.', msg: 'Minha conta de luz fica entre R$ 300 e R$ 600 por mês.' },
  '600a1000': { tela: 'Conta de R$ 600 a 1.000 por mês.', msg: 'Minha conta de luz fica entre R$ 600 e R$ 1.000 por mês.' },
  mais1000: { tela: 'Conta acima de R$ 1.000 por mês.', msg: 'Minha conta de luz passa de R$ 1.000 por mês.' },
  naosei: { tela: 'Sem a conta em mãos, tudo bem.', msg: 'Ainda não sei quanto vem na minha conta de luz.' },
};
const SEM_COMPROMISSO = 'O orçamento é sem compromisso e sai pelo WhatsApp.';

export function criarOrcamento({ reduzido }) {
  const form = document.querySelector('[data-calc]');
  if (!form) return;
  const numero = form.dataset.zap;
  const valor = form.querySelector('[data-valor]');
  const nota = form.querySelector('[data-nota]');
  const mandar = form.querySelector('[data-mandar]');
  const figura = document.querySelector('[data-mascote-cintura]');
  const cara = figura ? criarRosto(figura, { tela: 'cintura', reduzido }) : null;

  function atualiza(anima = true) {
    const imovel = IMOVEIS[form.elements.imovel.value];
    const conta = CONTAS[form.elements.conta.value];
    let linha, apoio;
    if (imovel && conta) {
      linha = `Orçamento para <strong>${imovel.tela}</strong>`;
      apoio = `${conta.tela} Manda uma foto da conta no zap que a Kusma calcula o seu sistema, sem compromisso.`;
    } else if (imovel) {
      linha = 'Agora, quanto vem na conta de luz?';
      apoio = SEM_COMPROMISSO;
    } else if (conta) {
      linha = 'Agora, onde vai o sistema?';
      apoio = SEM_COMPROMISSO;
    } else {
      linha = 'Escolha o imóvel e a faixa da conta.';
      apoio = SEM_COMPROMISSO;
    }
    cara?.expressao(imovel && conta ? 'feliz' : 'normal');
    valor.innerHTML = linha;
    nota.textContent = apoio;
    const msg = ['Oi, Kusma! Quero um orçamento de energia solar' + (imovel ? ` para ${imovel.msg}.` : '.'), conta?.msg]
      .filter(Boolean).join(' ');
    mandar.href = `https://wa.me/${numero}?text=${encodeURIComponent(msg)}`;
    if (anima && !reduzido) {
      gsap.fromTo([valor, nota], { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'power3.out', stagger: 0.05, overwrite: true });
    }
  }

  form.addEventListener('change', () => atualiza());
  form.addEventListener('submit', (e) => e.preventDefault());
  document.addEventListener('patch:defeito', (e) => {
    const r = form.querySelector(`input[name="imovel"][value="${e.detail}"]`);
    if (!r) return;
    r.checked = true;
    atualiza();
  });
  atualiza(false);
}
