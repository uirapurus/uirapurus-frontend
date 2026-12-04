import '../css/compra.css';
import { statusBar, island, fundLogo, fig, esc } from '../ui.js';
import { FUNDS, newOrder } from '../state.js';
import { money } from '../format.js';

const CHIPS = [['todos', 'Todos'], ['baixo', 'Risco baixo'], ['dolar', 'Dólar'], ['acoes', 'Ações']];
const pct = (v) => `+${v.toFixed(1).replace('.', ',')}%`;

const card = (f, sel) => `<li class="fund-card${sel ? ' sel' : ''}" data-tags="${f.tags.join(' ')}" data-name="${esc(f.name.toLowerCase())}">
  <div class="fc-head">${fundLogo(f)}<div><h2 class="fc-name">${f.name}</h2><p class="fc-about">${f.about}</p></div></div>
  <p class="fc-meta"><span class="risk"><span>Risco ${f.risk}</span></span><span>Cota ${money(f.quota)} · ${pct(f.y12)} em 12 meses</span></p>
  <div class="fc-btns">
    <button class="btn sec sm" data-sim="${f.id}" aria-label="Simular o ${f.name}">Simular</button>
    <button class="btn pri sm" data-invest="${f.id}" aria-label="Investir no ${f.name}">Investir</button>
  </div></li>`;

// 04 · Investir — escolher fundo (Figma 65:7241)
// Título, busca e filtros ficam parados; a lista de fundos rola por baixo deles (como no Figma).
export default {
  title: 'Investir',
  render: (s) => `<main class="screen inv">
    ${statusBar()}
    <div class="body top">
      <div class="inv-head">
        <div class="title-row"><h1 class="t26">Investir</h1>
          <details class="pop"><summary>${fig('info-2')} O que é cota?</summary>
            <p class="pop-body">Cota é um pedacinho do fundo. O valor que você investe é dividido pelo preço da cota do dia — e as cotas ficam registradas no seu CPF.</p></details></div>
        <label class="search">${fig('busca')}<span class="sr-only">Buscar fundo</span><input id="q" type="search" placeholder="Buscar fundo pelo nome" autocomplete="off"></label>
        <div class="chips" role="radiogroup" aria-label="Filtrar fundos">${CHIPS.map(([k, l], i) => `<button class="chip${i ? '' : ' on'}" role="radio" aria-checked="${!i}" data-f="${k}">${l}</button>`).join('')}</div>
      </div>
      <ul class="funds">${FUNDS.map((f) => card(f, f.id === s.order.fund)).join('')}</ul>
      <p class="empty" hidden>Nenhum fundo encontrado.</p>
      <div class="spacer-island"></div>
    </div>
    ${island('investir', true)}
  </main>`,
  mount(root, state, _p, { go, save, animate }) {
    let filter = 'todos';
    const q = root.querySelector('#q');
    const lis = [...root.querySelectorAll('.fund-card')];
    const apply = (again) => {
      const term = q.value.trim().toLowerCase();
      let n = 0;
      lis.forEach((li) => {
        const ok = (filter === 'todos' || li.dataset.tags.includes(filter)) && li.dataset.name.includes(term);
        const was = !li.hidden;
        li.hidden = !ok;
        if (!ok) return;
        li.style.setProperty('--i', n++);
        // reinicia a mesma entrada (rise em cascata) já usada pela lista
        if (animate && (again || !was)) { li.style.animation = 'none'; void li.offsetWidth; li.style.animation = ''; }
      });
      root.querySelector('.empty').hidden = n > 0;
    };
    q.addEventListener('input', () => apply(false));
    root.querySelector('.chips').addEventListener('click', (e) => {
      const c = e.target.closest('.chip');
      if (!c || c.classList.contains('on')) return;
      filter = c.dataset.f;
      root.querySelectorAll('.chip').forEach((x) => { x.classList.toggle('on', x === c); x.setAttribute('aria-checked', x === c); });
      apply(true);
    });
    root.querySelector('.funds').addEventListener('click', (e) => {
      const sim = e.target.closest('[data-sim]');
      if (sim) {
        state.sim = { fund: sim.dataset.sim, amount: state.sim?.amount || 500, years: state.sim?.years || 1 };
        save();
        go('/simular/nova');
        return;
      }
      const b = e.target.closest('[data-invest]');
      if (!b) return;
      // a borda de seleção pula para o card tocado antes de avançar
      lis.forEach((li) => li.classList.toggle('sel', li.contains(b)));
      const keep = state.order.status === 'draft' ? state.order.amount : 500;
      const method = state.order.method; // "lembramos sua escolha para a próxima vez"
      state.order = newOrder(b.dataset.invest, keep);
      state.order.method = method;
      state.order.startedAt = Date.now(); // começa a contar os 60 segundos
      save();
      setTimeout(() => go('/valor'), animate ? 140 : 0);
    });
  },
};
