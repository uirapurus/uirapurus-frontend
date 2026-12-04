import { island, fundBadge, icon } from '../ui.js';
import { portfolio as pf, FX, fund } from '../state.js';
import { money, dollars, quotas, signed, hidden, shortDate } from '../format.js';

const R = 44, C = 2 * Math.PI * R;
function donut(parts) {
  let off = 0;
  return `<svg viewBox="0 0 120 120" width="112" height="112" aria-hidden="true">${parts.map(({ v, c }) => {
    const len = Math.max(0, v * C - (parts.length > 1 ? 3 : 0));
    const s = `<circle cx="60" cy="60" r="${R}" fill="none" stroke="${c}" stroke-width="18" stroke-dasharray="${len} ${C}" stroke-dashoffset="${-off}" transform="rotate(-90 60 60)"/>`;
    off += v * C;
    return s;
  }).join('')}</svg>`;
}

// 12 · Minhas cotas
export default {
  title: 'Minhas cotas',
  render(s) {
    const p = pf();
    if (!p.rows.length) {
      return `<main class="screen tabbed soft"><div class="pad grow center-col top-space">
        <span class="circle-ico">${icon('bars', 28)}</span>
        <h1>Você ainda não tem cotas</h1>
        <p class="muted center">Seu primeiro investimento leva menos de 1 minuto, direto pelo Pix.</p>
        <a class="btn primary" href="#/investir">Investir agora</a>
      </div>${island('cotas')}</main>`;
    }
    const byCat = {};
    p.rows.forEach((r) => { byCat[r.f.cat] = (byCat[r.f.cat] || 0) + r.value; });
    const cats = Object.entries(byCat).map(([k, v], i) => ({ k, v: v / p.value, c: ['var(--floresta)', 'var(--canto)', 'var(--ambar)'][i % 3] }));
    const h = s.hide;
    return `<main class="screen tabbed soft">
      <div class="pad">
        <h1>Minhas cotas</h1>
        <p class="muted small">Patrimônio total</p>
        <div class="total-row"><p class="big-value left">${hidden(money(p.value), h)}</p>
          <span class="pill ${p.gain >= 0 ? 'ok' : ''}">${h ? '••••' : signed(p.gain)}</span></div>
        <p class="muted small">≈ ${h ? 'US$ ••••' : dollars(p.value / FX)} · câmbio de hoje</p>

        <div class="carousel" tabindex="0" aria-label="Gráficos do patrimônio (role para o lado)">
          <section class="card slide">
            <h2 class="h3">Distribuição por categoria</h2>
            <div class="dist">${donut(cats)}
              <ul class="legend">${cats.map((c) => `<li><span style="background:${c.c}"></span>${c.k}<strong>${Math.round(c.v * 100)}%</strong></li>`).join('')}</ul></div>
          </section>
          <section class="card slide">
            <h2 class="h3">Evolução do patrimônio</h2>
            <svg viewBox="0 0 260 100" class="spark" aria-label="Linha subindo: patrimônio cresceu desde o primeiro aporte" role="img">
              <path d="M0 90 C40 86 70 80 100 70 S160 52 190 40 S240 18 260 12" fill="none" stroke="var(--canto)" stroke-width="3" stroke-linecap="round"/>
              <path d="M0 90 C40 86 70 80 100 70 S160 52 190 40 S240 18 260 12 V100 H0Z" fill="var(--canto)" opacity=".12"/></svg>
            <p class="muted small">Desde o primeiro aporte · ${h ? '••••' : signed(p.gain)}</p>
          </section>
        </div>
        <p class="muted xsmall center">Deslize: distribuição · evolução</p>

        <div class="title-row"><h2>Seus fundos</h2><a class="link small" href="#/em-breve?t=Saldo por moeda">Ver por moeda ›</a></div>
        <ul class="list">${p.rows.map((r) => `<li class="card item">${fundBadge(r.f, 40)}
          <div><p class="strong">${r.f.name}</p><p class="muted small">${quotas(r.quotas)}</p></div>
          <p class="strong right">${hidden(money(r.value), h)}</p></li>`).join('')}</ul>

        <h2>Últimas movimentações</h2>
        <ul class="list">${s.tx.slice(0, 5).map((t) => `<li class="card item">
          <span class="circle-ico sm">${icon('plus', 18)}</span>
          <div><p class="strong">${t.label}</p><p class="muted small">${fund(t.fund).name} · ${shortDate(t.at)}</p></div>
          <p class="strong right">${hidden(money(t.amount), h)}</p></li>`).join('')}</ul>
      </div>
      ${island('cotas')}
    </main>`;
  },
};
