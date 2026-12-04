import { icon, island, fundBadge, esc } from '../ui.js';
import { FUNDS, newOrder } from '../state.js';
import { money, pct } from '../format.js';

const CHIPS = [['todos', 'Todos'], ['baixo', 'Risco baixo'], ['dolar', 'Dólar'], ['acoes', 'Ações']];

const card = (f) => `<li class="card fund" data-id="${f.id}" data-tags="${f.tags.join(' ')}" data-name="${esc(f.name.toLowerCase())}">
  <div class="fund-head">${fundBadge(f)}<div><h2 class="fund-name">${f.name}</h2><p class="muted small">${f.about}</p></div></div>
  <p class="fund-meta"><span class="risk risk-${f.risk.toLowerCase()}">Risco ${f.risk.toLowerCase()}</span>
    <span>Cota ${money(f.quota)}</span><span class="up">${pct(f.y12)} em 12 meses</span></p>
  <div class="two">
    <a class="btn line sm" href="#/simular">Simular</a>
    <button class="btn primary sm" data-invest="${f.id}" aria-label="Investir no ${f.name}">Investir</button>
  </div></li>`;

// 04 · Investir — escolher fundo
export default {
  title: 'Investir',
  render: () => `<main class="screen tabbed soft">
    <div class="pad">
      <div class="title-row"><h1>Investir</h1>
        <details class="pop"><summary class="link small">${icon('info', 18)} O que é cota?</summary>
          <p class="pop-body">Cota é um pedacinho do fundo. O valor que você investe é dividido pelo preço da cota do dia — e as cotas ficam no seu CPF.</p></details></div>
      <label class="search">${icon('search', 20)}<span class="sr-only">Buscar fundo</span><input id="q" type="search" placeholder="Buscar fundo pelo nome" autocomplete="off"></label>
      <div class="chips" role="radiogroup" aria-label="Filtrar fundos">${CHIPS.map(([k, l], i) => `<button class="chip${i ? '' : ' on'}" role="radio" aria-checked="${!i}" data-f="${k}">${l}</button>`).join('')}</div>
      <ul class="funds">${FUNDS.map(card).join('')}</ul>
      <p class="empty muted" hidden>Nenhum fundo encontrado.</p>
    </div>
    ${island('investir')}
  </main>`,
  mount(root, state, _p, { go, save }) {
    let filter = 'todos';
    const q = root.querySelector('#q');
    const apply = () => {
      const term = q.value.trim().toLowerCase();
      let n = 0;
      root.querySelectorAll('.fund').forEach((li) => {
        const ok = (filter === 'todos' || li.dataset.tags.includes(filter)) && li.dataset.name.includes(term);
        li.hidden = !ok; n += ok;
      });
      root.querySelector('.empty').hidden = n > 0;
    };
    q.addEventListener('input', apply);
    root.querySelector('.chips').addEventListener('click', (e) => {
      const c = e.target.closest('.chip');
      if (!c) return;
      filter = c.dataset.f;
      root.querySelectorAll('.chip').forEach((x) => { x.classList.toggle('on', x === c); x.setAttribute('aria-checked', x === c); });
      apply();
    });
    root.querySelector('.funds').addEventListener('click', (e) => {
      const b = e.target.closest('[data-invest]');
      if (!b) return;
      const keep = state.order.status === 'draft' ? state.order.amount : 500;
      const method = state.order.method; // "lembramos sua escolha para a próxima vez"
      state.order = newOrder(b.dataset.invest, keep);
      state.order.method = method;
      state.order.startedAt = Date.now(); // começa a contar os 60 segundos
      save();
      go('/valor');
    });
  },
};
