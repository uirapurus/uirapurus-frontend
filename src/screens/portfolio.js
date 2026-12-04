import '../css/cotas.css';
import { statusBar, island, fundLogo, fig, countUp } from '../ui.js';
import { portfolio as pf, FX, fund } from '../state.js';
import { money, dollars, quotas, signed, hidden, shortDate } from '../format.js';

const COLORS = ['var(--floresta)', 'var(--orvalho)', 'var(--ambar)', 'var(--sol)'];
const R = 44, C = 2 * Math.PI * R;
const donut = (parts) => {
  let off = 0;
  // a máscara circular é revelada no sentido horário (ver .donut-mask no CSS)
  return `<svg viewBox="0 0 108 108" aria-hidden="true"><defs><mask id="donut-m" maskUnits="userSpaceOnUse" x="0" y="0" width="108" height="108"><circle class="donut-mask" cx="54" cy="54" r="${R}" fill="none" stroke="#fff" stroke-width="24" stroke-dasharray="${C} ${C}"/></mask></defs><g mask="url(#donut-m)">${parts.map(({ v, c }) => {
    const gap = parts.length > 1 ? 2 : 0;
    const s = `<circle cx="54" cy="54" r="${R}" fill="none" stroke="${c}" stroke-width="20" stroke-dasharray="${Math.max(0, v * C - gap)} ${C}" stroke-dashoffset="${-off}"/>`;
    off += v * C;
    return s;
  }).join('')}</g></svg>`;
};

// 12 · Minhas cotas (Figma 65:7853)
export default {
  title: 'Minhas cotas',
  render(s) {
    const p = pf();
    const h = s.hide;
    if (!p.rows.length) {
      return `<main class="screen">${statusBar()}<div class="body top soon">
        <h1 class="t26">Você ainda não tem cotas</h1>
        <p class="sub">Seu primeiro investimento leva menos de 1 minuto, direto pelo Pix.</p>
        <a class="btn pri" href="#/investir">Investir agora</a>
        <div class="spacer-island"></div></div>${island('cotas')}</main>`;
    }
    const byCat = {};
    p.rows.forEach((r) => { byCat[r.f.cat] = (byCat[r.f.cat] || 0) + r.value; });
    const cats = Object.entries(byCat).sort((a, b) => b[1] - a[1]).map(([k, v], i) => ({ k, v: v / p.value, c: COLORS[i % COLORS.length] }));
    const first = s.tx[s.tx.length - 1];
    const main = p.rows[0].f;
    return `<main class="screen">
      ${statusBar()}
      <div class="body top">
        <h1 class="t26">Minhas cotas</h1>
        <p style="margin-top:24px;font-size:13px;font-weight:500" class="op7">Patrimônio total</p>
        <div class="total-row"><p class="total" id="total">${hidden(money(p.value), h)}</p><span class="gain">${h ? '••••' : signed(p.gain)}</span></div>
        <p class="note12" style="font-weight:500">≈ ${h ? 'US$ ••••' : dollars(p.value / FX)} · câmbio de hoje</p>

        <div class="charts" id="charts" tabindex="0" aria-label="Gráficos (arraste para o lado)">
          <section class="chart">
            <h2>Distribuição por categoria</h2>
            <div class="donut">${donut(cats)}<p><b>${cats.length}</b><small>${cats.length > 1 ? 'categorias' : 'categoria'}</small></p></div>
            <ul class="legend">${cats.map((c) => `<li><i style="background:${c.c}"></i>${c.k}<b>${Math.round(c.v * 100)}%</b></li>`).join('')}</ul>
          </section>
          <section class="chart evo">
            <h2>Evolução do patrimônio</h2>
            <p class="s">Desde ${first ? shortDate(first.at).split(' · ')[0] : 'hoje'} · ${h ? '••••' : signed(p.gain)}</p>
            <img src="figma/linha-do-patrimonio.svg" style="left:15px;top:65px" alt="Linha subindo: patrimônio cresceu desde o primeiro aporte">
            <img src="figma/grafico-ponto.svg" style="left:278px;top:60px" alt="">
            <div class="axis"><span>${first ? shortDate(first.at).split(' · ')[0] : ''}</span><span>Hoje</span></div>
          </section>
          <section class="chart">
            <h2>Comparado ao CDI</h2>
            <p class="s">Últimos 12 meses do seu fundo</p>
            <ul class="cdi">
              <li><p class="lbl"><b>${main.short}</b><b style="font-weight:800">+${main.y12.toFixed(1).replace('.', ',')}%</b></p><i style="width:${Math.min(100, (main.y12 / 12) * 100)}%;background:var(--floresta)"></i></li>
              <li><p class="lbl"><span class="op7">CDI</span><b>+10,6%</b></p><i style="width:${(10.6 / 12) * 100}%;background:var(--ambar)"></i></li>
              <li><p class="lbl"><span class="op7">Poupança</span><b>+6,8%</b></p><i style="width:${(6.8 / 12) * 100}%;background:var(--neblina)"></i></li>
            </ul>
          </section>
        </div>
        <div class="dots dark" id="dots">${[0, 1, 2].map((i) => `<button aria-label="Gráfico ${i + 1}" aria-current="${!i}"></button>`).join('')}</div>
        <p class="swipe">Arraste para o lado: distribuição · evolução · vs. CDI</p>

        <div class="sec-row" style="margin-top:20px"><h2 class="h15">Seus fundos</h2><a class="link" href="#/moeda">Ver por moeda ›</a></div>
        <ul class="list">${p.rows.map((r) => `<li><a class="row-card" href="#/fundo?id=${r.f.id}" aria-label="${r.f.name}: ${hidden(money(r.value), h)}">${fundLogo(r.f)}
          <div><p class="fi-name">${r.f.name}</p><p class="fi-sub">${quotas(r.quotas)}</p></div>
          <p class="v">${hidden(money(r.value), h)}</p>${fig('seta')}</a></li>`).join('')}</ul>

        <h2 class="h15" style="margin-top:24px">Últimas movimentações</h2>
        <ul class="list">${s.tx.slice(0, 5).map((t) => {
          const out = t.kind === 'redeem';
          const to = !t.receiptNo ? '' : out ? `#/resgate-concluido?n=${encodeURIComponent(t.receiptNo)}` : `#/comprovante?n=${encodeURIComponent(t.receiptNo)}`;
          const inner = `<span class="mv-ico${out ? ' out' : ''}" aria-hidden="true">${out ? '−' : '+'}</span>
          <div><p class="t">${t.label}</p><p class="s">${shortDate(t.at)}</p></div>
          <p class="v">${hidden(money(t.amount), h)}</p>`;
          return `<li>${to ? `<a class="row-card mv" href="${to}" data-no="${t.receiptNo}">${inner}</a>` : `<div class="row-card mv">${inner}</div>`}</li>`;
        }).join('')}</ul>
        <div class="spacer-island"></div>
      </div>
      ${island('cotas')}
    </main>`;
  },
  mount(root, state, _p, { animate, save }) {
    const track = root.querySelector('#charts');
    if (!track) return;
    // movimentação → comprovante (o 11 usa state.lastReceipt para compartilhar)
    root.querySelectorAll('a.mv[data-no]').forEach((a) => a.addEventListener('click', () => {
      const r = (state.receipts || []).find((x) => x.no === a.dataset.no);
      if (r) { state.lastReceipt = r; save(); }
    }));
    if (animate && !state.hide) countUp(root.querySelector('#total'), pf().value, money, 900);
    // cada gráfico se desenha quando aparece (o primeiro já na entrada; os outros ao arrastar)
    const charts = [...root.querySelectorAll('.chart')];
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      }), { root: track, threshold: 0.6 });
      charts.forEach((c) => io.observe(c));
    } else charts.forEach((c) => c.classList.add('in'));
    const dots = [...root.querySelectorAll('#dots button')];
    const step = 326; // card 300 + gap 26
    dots.forEach((d, i) => d.addEventListener('click', () => track.scrollTo({ left: i * step, behavior: 'smooth' })));
    track.addEventListener('scroll', () => {
      const i = Math.min(2, Math.round(track.scrollLeft / step));
      dots.forEach((d, j) => d.setAttribute('aria-current', String(i === j)));
    }, { passive: true });
  },
};
