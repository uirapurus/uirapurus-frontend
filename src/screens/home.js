import { statusBar, island, linaAvatar, fig, esc } from '../ui.js';
import { firstName, portfolio, fund, newOrder, FX, methodLabel, save } from '../state.js';
import { money, dollars, signed, hidden, shortDate } from '../format.js';

const GRID = [
  ['Investir', 'mais', '/investir'],
  ['Simular', 'calculadora', '/simular'],
  ['Metas', 'meta', '/em-breve?t=Metas'],
  ['Resgatar', 'resgatar', '/em-breve?t=Resgatar'],
  ['Comprovantes', 'comprovante', '/comprovante'],
  ['Extrato', 'extrato', '/em-breve?t=Extrato'],
  ['Aprender', 'aprender', '/em-breve?t=Aprender'],
  ['Ver mais', 'ver-mais', '/menu'],
];

// 03 · Início (Figma 65:7032)
export default {
  title: 'Início',
  render(s) {
    const p = portfolio();
    const h = s.hide;
    const pct = p.invested ? (p.gain / p.invested) * 100 : 0;
    const last = s.tx[0];
    const panels = [
      ['Patrimônio investido', hidden(money(p.value), h), `<span class="pill ok">${h ? '••••' : `${signed(p.gain)} (${pct.toFixed(1).replace('.', ',')}%)`}</span>`],
      ['Em dólar', h ? 'US$ ••••' : dollars(p.value / FX), `<span class="pill">Câmbio de hoje: ${money(FX)}</span>`],
      ['Último investimento', last ? hidden(money(last.amount), h) : '—', `<span class="pill">${last ? `${shortDate(last.at).split(' · ')[0]} · ${methodLabel('pix')} · ${fund(last.fund).short}` : 'Nenhum ainda'}</span>`],
    ];
    return `<main class="screen home">
      <section class="home-top">
        ${statusBar(true)}
        <div class="home-head">
          <span class="round logo" aria-hidden="true"><img src="img/logo.webp" width="30" height="25" alt=""></span>
          <p class="hello">Olá, ${esc(firstName())}</p>
          <a class="round" href="#/em-breve?t=Atendimento" aria-label="Atendimento">${fig('atendimento')}</a>
          <button class="round" id="eye" aria-pressed="${h}" aria-label="${h ? 'Mostrar valores' : 'Esconder valores'}">${fig('olho')}</button>
        </div>
        <h1 class="sr-only">Início</h1>
        <div class="resumo">
          <div class="resumo-track" id="track" tabindex="0" aria-label="Resumo (arraste para o lado)">
            ${panels.map(([l, v, pill]) => `<div><p class="r-lbl">${l}</p><p class="r-val">${v}</p>${pill}</div>`).join('')}
          </div>
          <div class="dots" id="dots">${panels.map((_, i) => `<button aria-label="Painel ${i + 1}" aria-current="${!i}"></button>`).join('')}</div>
        </div>
      </section>
      <section class="panel">
        <h2 class="h15">Acesso rápido</h2>
        <ul class="quick">${GRID.map(([l, ic, to]) => `<li><a href="#${to}"><span class="qi">${fig(ic)}</span>${l}</a></li>`).join('')}</ul>
        <div class="sec-row"><h2 class="h15">Sua última simulação</h2><span class="tag canto">Simulação</span><a class="link" href="#/simular">Ver todas</a></div>
        <div class="sim-card">
          <div><p class="t">R$ 500 no Global Ações</p><p class="s">≈ R$ 559,00 em 1 ano</p></div>
          <button class="btn pri md" id="sim-go">Investir →</button>
        </div>
        <h2 class="h15" style="margin-top:24px">Aprenda com a Lina</h2>
        <details class="learn">
          <summary>${linaAvatar(32)}<div><p class="t">O que é uma cota?</p><p class="s">Entenda em 30 segundos</p></div>${fig('seta')}</summary>
          <p class="learn-body">Uma cota é um pedacinho do fundo. Investindo R$ 500 num fundo cuja cota vale R$ 102,43, você passa a ter 4,88 cotas — registradas no seu CPF. Quando o fundo rende, cada cota vale mais.</p>
        </details>
        <div class="spacer-island"></div>
      </section>
      ${island('inicio')}
    </main>`;
  },
  mount(root, state, _p, { go, rerender }) {
    root.querySelector('#eye').addEventListener('click', () => {
      state.hide = !state.hide; save(); rerender();
    });
    root.querySelector('#sim-go').addEventListener('click', () => {
      state.order = newOrder('global', 500); state.order.startedAt = Date.now(); save(); go('/valor');
    });
    // carrossel do resumo: arrastar ou tocar nos pontinhos
    const track = root.querySelector('#track');
    const dots = [...root.querySelectorAll('#dots button')];
    dots.forEach((d, i) => d.addEventListener('click', () => track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' })));
    track.addEventListener('scroll', () => {
      const i = Math.round(track.scrollLeft / track.clientWidth);
      dots.forEach((d, j) => d.setAttribute('aria-current', String(i === j)));
    }, { passive: true });
  },
};
