import { statusBar, island, header, fundLogo, fig, esc, detail } from '../ui.js';
import { FUNDS, fund, project, lastSim, saveSim, newOrder, MIN, MAX } from '../state.js';
import { money, pct, shortDate } from '../format.js';

const YEARS = [1, 3, 5, 10];
const PRESETS = [500, 1000, 2500, 5000];

const yearsLabel = (y) => (y === 1 ? '1 ano' : `${y} anos`);

const simCard = (sim, { cta = true } = {}) => {
  const f = fund(sim.fund);
  return `<div class="sim-card" data-id="${sim.id}">
    <div>
      <p class="t">${money(sim.amount)} no ${esc(f.short)}</p>
      <p class="s">≈ ${money(sim.projected)} em ${yearsLabel(sim.years)}</p>
    </div>
    ${cta ? `<button class="btn pri md" data-invest="${f.id}" data-amount="${sim.amount}">Investir →</button>` : ''}
  </div>`;
};

// 15 · Hub Simular
export const simHub = {
  title: 'Simular',
  render(s) {
    const sims = s.sims || [];
    const last = sims[0];
    return `<main class="screen">
      ${statusBar()}
      <div class="body top">
        <h1 class="t26">Simular</h1>
        <p class="sub" style="margin-top:8px">Projete quanto seu dinheiro pode render com base no rendimento dos últimos 12 meses.</p>

        <a class="btn pri" href="#/simular/nova" style="margin-top:24px">Nova simulação</a>

        ${last ? `
          <div class="sec-row" style="margin-top:28px">
            <h2 class="h15">Sua última simulação</h2>
            <span class="tag canto">Simulação</span>
          </div>
          ${simCard(last)}
        ` : `
          <div class="empty-sim" style="margin-top:32px;text-align:center">
            ${fig('icone-calculadora-ativo')}
            <p class="sub" style="margin-top:12px">Você ainda não tem simulações salvas.</p>
          </div>
        `}

        ${sims.length > 1 ? `
          <h2 class="h15" style="margin-top:28px">Anteriores</h2>
          <ul class="list sim-list">
            ${sims.slice(1).map((sim) => {
              const f = fund(sim.fund);
              return `<li class="row-card mv" data-open="${sim.id}">
                ${fundLogo(f, 40)}
                <div>
                  <p class="fi-name">${money(sim.amount)} · ${esc(f.short)}</p>
                  <p class="fi-sub">≈ ${money(sim.projected)} em ${yearsLabel(sim.years)} · ${shortDate(sim.at)}</p>
                </div>
                ${fig('seta')}
              </li>`;
            }).join('')}
          </ul>
        ` : ''}

        <p class="note12" style="margin-top:24px;opacity:.6">Rendimentos passados não garantem resultados futuros. Valores apenas ilustrativos.</p>
        <div class="spacer-island"></div>
      </div>
      ${island('simular')}
    </main>`;
  },
  mount(root, state, _p, { go, save }) {
    root.querySelectorAll('[data-invest]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.order = newOrder(btn.dataset.invest, +btn.dataset.amount);
        state.order.startedAt = Date.now();
        save();
        go('/valor');
      });
    });
    root.querySelectorAll('[data-open]').forEach((row) => {
      row.addEventListener('click', () => {
        const sim = (state.sims || []).find((x) => x.id === row.dataset.open);
        if (!sim) return;
        state.sim = { fund: sim.fund, amount: sim.amount, years: sim.years };
        save();
        go('/simular/resultado');
      });
    });
  },
};

// 15.1 · Configurar simulação
export const simNova = {
  title: 'Nova simulação',
  render(s) {
    const sim = s.sim || { fund: 'global', amount: 500, years: 1 };
    const f = fund(sim.fund);
    const projected = project(sim.amount, f.y12, sim.years);
    const gain = projected - sim.amount;
    return `<main class="screen">
      ${statusBar()}
      ${header({ title: 'Nova simulação', back: '/simular' })}
      <div class="body">
        <h2 class="h15">Fundo</h2>
        <div class="chips" id="funds" role="listbox" aria-label="Escolher fundo">
          ${FUNDS.map((x) => `<button class="chip${x.id === sim.fund ? ' on' : ''}" data-fund="${x.id}" role="option" aria-selected="${x.id === sim.fund}">${esc(x.short)}</button>`).join('')}
        </div>

        <div class="fund-item" style="margin-top:16px" id="fund-row">
          ${fundLogo(f)}
          <div>
            <p class="fi-name">${esc(f.name)}</p>
            <p class="fi-sub">${pct(f.y12)} em 12 meses · risco ${f.risk}</p>
          </div>
        </div>

        <h2 class="h15" style="margin-top:24px">Valor</h2>
        <p class="t28" id="val" style="margin-top:8px">${money(sim.amount)}</p>
        <p class="note12" id="hint">Mínimo ${money(MIN)} · máximo ${money(MAX)}</p>
        <div class="presets" id="presets">
          ${PRESETS.map((v) => `<button data-v="${v}" class="${v === sim.amount ? 'on' : ''}">${money(v).replace('R$\u00a0', 'R$ ').replace(',00', '')}</button>`).join('')}
        </div>

        <h2 class="h15" style="margin-top:24px">Prazo</h2>
        <div class="chips" id="years" role="listbox" aria-label="Prazo">
          ${YEARS.map((y) => `<button class="chip${y === sim.years ? ' on' : ''}" data-y="${y}" role="option" aria-selected="${y === sim.years}">${yearsLabel(y)}</button>`).join('')}
        </div>

        <section class="card" style="margin-top:24px" aria-live="polite">
          <p class="have">Projeção estimada</p>
          <p class="t28" id="proj">${money(projected)}</p>
          <div class="dash" aria-hidden="true"></div>
          <dl>
            ${detail('Você investe', money(sim.amount))}
            ${detail('Rendimento estimado', `+ ${money(gain)} (${pct((gain / sim.amount) * 100)})`)}
            ${detail('Taxa usada', `${pct(f.y12)} a.a. (últimos 12 meses)`, true)}
          </dl>
        </section>
        <p class="note12" style="margin-top:12px;opacity:.6">Cálculo ilustrativo com juros compostos anuais. Não é garantia de rentabilidade.</p>
      </div>
      <div class="cta">
        <button class="btn pri" id="go">Ver resultado</button>
      </div>
    </main>`;
  },
  mount(root, state, _p, { go, save, rerender }) {
    if (!state.sim) state.sim = { fund: 'global', amount: 500, years: 1 };

    const paint = () => {
      // re-render completo para manter UI simples e sincronizada
      save();
      rerender();
    };

    root.querySelector('#funds')?.addEventListener('click', (e) => {
      const b = e.target.closest('[data-fund]');
      if (!b) return;
      state.sim.fund = b.dataset.fund;
      paint();
    });
    root.querySelector('#years')?.addEventListener('click', (e) => {
      const b = e.target.closest('[data-y]');
      if (!b) return;
      state.sim.years = +b.dataset.y;
      paint();
    });
    root.querySelector('#presets')?.addEventListener('click', (e) => {
      const b = e.target.closest('[data-v]');
      if (!b) return;
      state.sim.amount = +b.dataset.v;
      paint();
    });
    root.querySelector('#go')?.addEventListener('click', () => {
      const a = state.sim.amount;
      if (a < MIN || a > MAX) return;
      save();
      go('/simular/resultado');
    });

    // back button from header
    root.querySelector('[data-back]')?.addEventListener('click', () => go('/simular'));
  },
};

// 15.2 · Resultado da simulação
export const simResultado = {
  title: 'Resultado',
  guard: (s) => (s.sim ? null : '/simular'),
  render(s) {
    const sim = s.sim;
    const f = fund(sim.fund);
    const projected = project(sim.amount, f.y12, sim.years);
    const gain = projected - sim.amount;
    const already = (s.sims || []).some(
      (x) => x.fund === sim.fund && x.amount === sim.amount && x.years === sim.years,
    );
    return `<main class="screen">
      ${statusBar()}
      ${header({ title: 'Resultado', back: '/simular/nova' })}
      <div class="body">
        <p class="sub" style="margin-top:8px">Se você investir hoje</p>
        <p class="t28" style="margin-top:4px">${money(sim.amount)}</p>
        <p class="sub" style="margin-top:16px">em ${yearsLabel(sim.years)} pode chegar a</p>
        <p class="t28" style="margin-top:4px;color:var(--floresta)">${money(projected)}</p>
        <p class="note12" style="margin-top:8px">Rendimento estimado de ${money(gain)} (${pct((gain / sim.amount) * 100)})</p>

        <div class="fund-item" style="margin-top:24px">
          ${fundLogo(f)}
          <div>
            <p class="fi-name">${esc(f.name)}</p>
            <p class="fi-sub">${pct(f.y12)} em 12 meses · risco ${f.risk}</p>
          </div>
        </div>

        <section class="card" style="margin-top:20px">
          <dl>
            ${detail('Valor investido', money(sim.amount))}
            ${detail('Prazo', yearsLabel(sim.years))}
            ${detail('Taxa usada', `${pct(f.y12)} a.a.`, true)}
            ${detail('Projeção', money(projected), true)}
          </dl>
        </section>

        <aside class="aviso" style="margin-top:16px">
          ${fig('info-2')}
          <p><strong>Só uma estimativa</strong><span>Usamos o rendimento dos últimos 12 meses. O futuro pode ser diferente — para mais ou para menos.</span></p>
        </aside>
      </div>
      <div class="cta">
        <button class="btn pri" id="invest">Investir ${money(sim.amount)} →</button>
        <button class="btn sec" id="save"${already ? ' disabled' : ''}>${already ? 'Já salva' : 'Salvar simulação'}</button>
        <a class="btn txt" href="#/simular/nova">Nova simulação</a>
      </div>
    </main>`;
  },
  mount(root, state, _p, { go, save, rerender }) {
    root.querySelector('[data-back]')?.addEventListener('click', () => go('/simular/nova'));
    root.querySelector('#invest')?.addEventListener('click', () => {
      state.order = newOrder(state.sim.fund, state.sim.amount);
      state.order.startedAt = Date.now();
      save();
      go('/valor');
    });
    root.querySelector('#save')?.addEventListener('click', (e) => {
      if (e.currentTarget.disabled) return;
      saveSim();
      rerender();
    });
  },
};

export default simHub;
