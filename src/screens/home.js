import { icon, island, lina, esc } from '../ui.js';
import { firstName, portfolio, save } from '../state.js';
import { money, signed, hidden } from '../format.js';

const GRID = [
  ['Investir', 'plus', '/investir'],
  ['Simular', 'calc', '/simular'],
  ['Metas', 'target', '/em-breve?t=Metas'],
  ['Resgatar', 'withdraw', '/em-breve?t=Resgatar'],
  ['Comprovantes', 'receipt', '/comprovante'],
  ['Extrato', 'list', '/em-breve?t=Extrato'],
  ['Aprender', 'book', '/em-breve?t=Aprender'],
  ['Ver mais', 'grid', '/menu'],
];

// 03 · Início
export default {
  title: 'Início',
  render(s) {
    const p = portfolio();
    const has = p.rows.length > 0;
    const initials = s.user.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
    const gainPct = p.invested ? (p.gain / p.invested) * 100 : 0;
    return `<main class="screen tabbed">
      <section class="hero">
        <div class="hero-top">
          <span class="avatar" aria-hidden="true">${esc(initials)}</span>
          <p class="hello">Olá, ${esc(firstName())}</p>
          <a class="icon-btn ghost" href="#/em-breve?t=Ajuda" aria-label="Ajuda">${icon('headset', 22)}</a>
          <button class="icon-btn ghost" id="eye" aria-pressed="${s.hide}" aria-label="${s.hide ? 'Mostrar valores' : 'Esconder valores'}">${icon(s.hide ? 'eyeOff' : 'eye', 22)}</button>
        </div>
        <h1 class="sr-only">Início</h1>
        <p class="hero-label">Patrimônio investido</p>
        <p class="hero-value">${hidden(money(p.value), s.hide)}</p>
        ${has ? `<p class="pill on-dark">${s.hide ? '••••' : `${signed(p.gain)} (${gainPct.toFixed(1).replace('.', ',')}%)`}</p>` : '<p class="pill on-dark">Comece com R$ 100</p>'}
      </section>
      <section class="sheet">
        <h2>Acesso rápido</h2>
        <ul class="quick">${GRID.map(([l, ic, to]) => `<li><a href="#${to}"><span class="quick-ico">${icon(ic)}</span>${l}</a></li>`).join('')}</ul>
        ${has ? `<div class="card cta-card">
            <div><p class="strong">Que tal mais um aporte?</p><p class="muted small">Pelo Pix, cai na hora e sem taxa.</p></div>
            <a class="btn primary sm" href="#/investir">Investir ${icon('chev', 18)}</a></div>`
          : `<div class="card cta-card accent">
            <div><p class="strong">Seu primeiro investimento</p><p class="muted small">R$ 500 no Global Ações ≈ R$ 559 em 1 ano*</p></div>
            <a class="btn primary sm" href="#/investir">Investir ${icon('chev', 18)}</a></div>
            <p class="muted xsmall">*Simulação com base nos últimos 12 meses. Rentabilidade passada não garante futura.</p>`}
        <h2>Aprenda com a Lina</h2>
        <details class="card learn">
          <summary><span class="lina-av" aria-hidden="true"><img src="img/logo.webp" width="26" height="22" alt=""></span><span class="strong">O que é uma cota?</span>${icon('chev', 20)}</summary>
          ${lina('Uma cota é um pedacinho do fundo. Quando você investe R$ 500 num fundo cuja cota vale R$ 102,43, você passa a ter 4,88 cotas — e elas ficam registradas no seu CPF.', 'Pense assim')}
        </details>
      </section>
      ${island('inicio')}
    </main>`;
  },
  mount(root, state, _p, { rerender }) {
    root.querySelector('#eye').addEventListener('click', () => {
      state.hide = !state.hide;
      save();
      rerender();
      root.querySelector('#eye')?.focus();
    });
  },
};
