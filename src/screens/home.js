import '../css/entrada.css';
import { statusBar, island, fig, esc, countUp, linaAvatar } from '../ui.js';
import { firstName, portfolio, fund, newOrder, FX, save, lastSim } from '../state.js';
import { money, dollars, signed, hidden, shortDate } from '../format.js';

/* Acesso rápido — mesma ordem e ícones do Figma 65:7032 */
const GRID = [
  ['Investir', 'mais', '/investir'],
  ['Simular', 'calculadora', '/simular'],
  ['Metas', 'meta', '/meta'],
  ['Resgatar', 'resgatar', '/cotas'],
  ['Comprovantes', 'comprovante', '/comprovantes'],
  ['Extrato', 'extrato', '/extrato'],
  ['Aprender', 'aprender', '/em-breve?t=Aprender'],
  ['Ver mais', 'ver-mais', '/menu'],
];

/* "R$ 500" quando o valor é redondo (como no Figma), senão "R$ 512,50" */
const moneyShort = (v) => (Number.isInteger(v) ? `R$ ${v.toLocaleString('pt-BR')}` : money(v));
const pctBR = (v) => v.toFixed(1).replace('.', ',');

function panels(s) {
  const p = portfolio();
  const h = s.hide;
  const pct = p.invested ? (p.gain / p.invested) * 100 : 0;
  const last = (s.tx || []).find((t) => t.kind === 'invest');
  const lastPill = last
    ? `${shortDate(last.at).split(' · ')[0]} · ${esc((last.label || '').replace(/^Investimento via /, '') || 'Pix')} · ${esc(fund(last.fund).short)}`
    : 'Nenhum ainda';
  return [
    { lbl: 'Patrimônio investido', val: hidden(money(p.value), h), pill: h ? '••••' : `${signed(p.gain)} (${pctBR(pct)}%)`, ok: true },
    { lbl: 'Em dólar', val: h ? 'US$ ••••••' : dollars(p.value / FX), pill: `Câmbio de hoje: ${money(FX)}` },
    { lbl: 'Último investimento', val: last ? hidden(money(last.amount), h) : '—', pill: lastPill },
  ];
}

function simBlock() {
  const sim = lastSim();
  if (!sim) {
    return `<div class="sim-head"><h2 class="h15">Simular um investimento</h2></div>
      <div class="sim-card">
        <div><p class="t">Quanto pode render?</p><p class="s">Monte uma projeção em segundos</p></div>
        <a class="btn pri md" href="#/simular/nova">Simular →</a>
      </div>`;
  }
  const years = sim.years === 1 ? '1 ano' : `${sim.years} anos`;
  return `<div class="sim-head">
      <h2 class="h15">Sua última simulação</h2>
      <span class="tag canto">Simulação</span>
      <a class="link" href="#/simular">Ver todas</a>
    </div>
    <div class="sim-card">
      <div>
        <p class="t">${moneyShort(sim.amount)} no ${esc(fund(sim.fund).short)}</p>
        <p class="s">≈ ${money(sim.projected)} em ${years}</p>
      </div>
      <button type="button" class="btn pri md" id="sim-go" data-fund="${esc(sim.fund)}" data-amount="${sim.amount}">Investir →</button>
    </div>`;
}

// 03 · Início (Figma 65:7032)
export default {
  title: 'Início',
  render(s) {
    const h = s.hide;
    const ps = panels(s);
    return `<main class="screen home">
      <section class="home-top">
        ${statusBar(true)}
        <div class="home-head">
          <span class="avatar-bird" aria-hidden="true"><img src="img/avatar-bird.png" width="40" height="40" alt=""></span>
          <p class="hello">Olá, ${esc(firstName())}</p>
          <a class="round" href="#/em-breve?t=Atendimento" aria-label="Atendimento">${fig('atendimento')}</a>
          <button type="button" class="round" id="eye" aria-pressed="${h}" aria-label="${h ? 'Mostrar valores' : 'Esconder valores'}">${fig('olho')}</button>
        </div>
        <h1 class="sr-only">Início</h1>
        <div class="resumo" role="region" aria-roledescription="carrossel" aria-label="Resumo">
          <div class="resumo-track" id="track" tabindex="0" aria-label="Resumo (arraste para o lado)">
            ${ps.map((p, i) => `<div class="r-pane" role="group" aria-label="${i + 1} de ${ps.length}"><p class="r-lbl">${p.lbl}</p><p class="r-val">${p.val}</p><span class="pill${p.ok ? ' ok' : ''}">${p.pill}</span></div>`).join('')}
          </div>
          <div class="dots" id="dots">
            ${ps.map((_, i) => `<button type="button" aria-label="Painel ${i + 1}" aria-current="${!i}"></button>`).join('')}
          </div>
        </div>
      </section>
      <section class="panel">
        <h2 class="h15">Acesso rápido</h2>
        <ul class="quick">
          ${GRID.map(([l, ic, to]) => `<li><a href="#${to}"><span class="qi">${fig(ic)}</span><span class="ql">${l}</span></a></li>`).join('')}
        </ul>
        ${simBlock()}
        <h2 class="h15 learn-h">Aprenda com a Lina</h2>
        <details class="learn">
          <summary>
            ${linaAvatar(32)}
            <span class="learn-txt"><span class="t">O que é uma cota?</span><span class="s">Entenda em 30 segundos</span></span>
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
    simGo?.addEventListener('click', () => {
      state.order = newOrder(simGo.dataset.fund || 'global', +(simGo.dataset.amount || 500));
      state.order.startedAt = Date.now();
      save();
      go('/valor');
    });

    // Carrossel: arrastar (scroll-snap), tocar nos pontinhos ou setas do teclado.
    const track = root.querySelector('#track');
    const dots = [...root.querySelectorAll('#dots button')];
    const at = () => Math.round(track.scrollLeft / track.clientWidth);
    const goTo = (i) => track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' });
    dots.forEach((d, i) => d.addEventListener('click', () => goTo(i)));
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(Math.min(dots.length - 1, at() + 1)); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(Math.max(0, at() - 1)); }
    });
    let raf = 0;
    track.addEventListener('scroll', () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const i = at();
        dots.forEach((d, j) => d.setAttribute('aria-current', String(i === j)));
      });
    }, { passive: true });
    return () => cancelAnimationFrame(raf);
  },
};
