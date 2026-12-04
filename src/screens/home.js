import { statusBar, island, fig, esc, countUp } from '../ui.js';
import { firstName, portfolio, fund, newOrder, FX, save, lastSim } from '../state.js';
import { money, dollars, signed, hidden, shortDate } from '../format.js';

/* Grid igual ao Figma 65:7032 — 3º item é Minhas cotas, não Metas */
const GRID = [
  ['Investir', 'mais', '/investir'],
  ['Simular', 'calculadora', '/simular'],
  ['Minhas cotas', 'icone-grafico', '/cotas'],
  ['Resgatar', 'resgatar', '/resgatar?id=global'],
  ['Comprovantes', 'comprovante', '/comprovantes'],
  ['Extrato', 'extrato', '/extrato'],
  ['Aprender', 'aprender', '/em-breve?t=Aprender'],
  ['Ver mais', 'ver-mais', '/menu'],
];

function gainPill(gain, pct, hide) {
  if (hide) return '<span class="pill ok">••••</span>';
  const g = signed(gain).replace('R$', 'R$ ');
  const p = pct.toFixed(1).replace('.', ',');
  return `<span class="pill ok">${g} (${p}%)</span>`;
}

export default {
  title: 'Início',
  render(s) {
    const p = portfolio();
    const h = s.hide;
    const pct = p.invested ? (p.gain / p.invested) * 100 : 0;
    const last = s.tx[0];
    const panels = [
      ['Patrimônio investido', hidden(money(p.value), h), gainPill(p.gain, pct, h)],
      ['Em dólar', h ? 'US$ ••••' : dollars(p.value / FX), `<span class="pill">Câmbio de hoje: ${money(FX)}</span>`],
      [
        'Último investimento',
        last ? hidden(money(last.amount), h) : '—',
        `<span class="pill">${
          last
            ? `${shortDate(last.at).split(' · ')[0]} · ${esc((last.label || '').replace('Investimento via ', '') || 'Pix')} · ${fund(last.fund).short}`
            : 'Nenhum ainda'
        }</span>`,
      ],
    ];
    const sim = lastSim();
    const yearsLabel = !sim ? '' : sim.years === 1 ? '1 ano' : `${sim.years} anos`;
    const simBlock = sim
      ? `<div class="sec-row sim-head">
           <h2 class="h15">Sua última simulação</h2>
           <span class="tag canto">Simulação</span>
           <a class="link muted" href="#/simular">Ver todas</a>
         </div>
         <div class="sim-card">
           <div>
             <p class="t">${money(sim.amount)} no ${esc(fund(sim.fund).short)}</p>
             <p class="s">~ ${money(sim.projected)} em ${yearsLabel}</p>
           </div>
           <button class="btn dark md" id="sim-go" data-fund="${sim.fund}" data-amount="${sim.amount}">Investir →</button>
         </div>`
      : `<div class="sec-row sim-head"><h2 class="h15">Simular um investimento</h2></div>
         <a class="sim-card" href="#/simular/nova">
           <div>
             <p class="t">Quanto pode render?</p>
             <p class="s">Monte uma projeção em segundos</p>
           </div>
           <span class="btn dark md">Simular →</span>
         </a>`;

    return `<main class="screen home">
      <section class="home-top">
        ${statusBar(true)}
        <div class="home-head">
          <span class="avatar-bird" aria-hidden="true">
            <img src="/img/avatar-bird.png" width="40" height="40" alt="" />
          </span>
          <p class="hello">Olá, ${esc(firstName())}</p>
          <a class="round" href="#/em-breve?t=Atendimento" aria-label="Atendimento">${fig('atendimento')}</a>
          <button class="round" id="eye" aria-pressed="${h}" aria-label="${h ? 'Mostrar valores' : 'Esconder valores'}">${fig('olho')}</button>
        </div>
        <h1 class="sr-only">Início</h1>
        <div class="resumo">
          <div class="resumo-track" id="track" tabindex="0" aria-label="Resumo (arraste para o lado)">
            ${panels
              .map(
                ([l, v, pill]) =>
                  `<div><p class="r-lbl">${l}</p><p class="r-val">${v}</p>${pill}</div>`,
              )
              .join('')}
          </div>
          <div class="dots" id="dots">
            ${panels
              .map((_, i) => `<button type="button" aria-label="Painel ${i + 1}" aria-current="${!i}"></button>`)
              .join('')}
          </div>
        </div>
      </section>
      <section class="panel">
        <h2 class="h15">Acesso rápido</h2>
        <ul class="quick">
          ${GRID.map(([l, ic, to]) => `<li><a href="#${to}"><span class="qi">${fig(ic)}</span><span class="ql">${l}</span></a></li>`).join('')}
        </ul>
        ${simBlock}
        <h2 class="h15" style="margin-top:28px">Aprenda com a Lina</h2>
        <details class="learn">
          <summary>
            <span class="lina-badge">Lina</span>
            <p class="t">O que é uma cota?</p>
            ${fig('seta')}
          </summary>
          <p class="learn-body">Uma cota é um pedacinho do fundo. Investindo R$ 500 num fundo cuja cota vale R$ 102,43, você passa a ter 4,88 cotas — registradas no seu CPF. Quando o fundo rende, cada cota vale mais.</p>
        </details>
        <div class="spacer-island"></div>
      </section>
      ${island('inicio')}
    </main>`;
  },
  mount(root, state, _p, { go, rerender, animate }) {
    if (animate && !state.hide) countUp(root.querySelector('.r-val'), portfolio().value, money, 900);
    root.querySelector('#eye').addEventListener('click', () => {
      state.hide = !state.hide;
      save();
      rerender();
    });
    const simGo = root.querySelector('#sim-go');
    if (simGo) {
      simGo.addEventListener('click', () => {
        state.order = newOrder(simGo.dataset.fund || 'global', +(simGo.dataset.amount || 500));
        state.order.startedAt = Date.now();
        save();
        go('/valor');
      });
    }
    const track = root.querySelector('#track');
    const dots = [...root.querySelectorAll('#dots button')];
    dots.forEach((d, i) =>
      d.addEventListener('click', () => track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' })),
    );
    track.addEventListener(
      'scroll',
      () => {
        const i = Math.round(track.scrollLeft / track.clientWidth);
        dots.forEach((d, j) => d.setAttribute('aria-current', String(i === j)));
      },
      { passive: true },
    );
  },
};
