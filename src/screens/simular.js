import '../css/simular.css';
import { statusBar, island, header, fundLogo, fig, esc, toast, replay, countUp, reduceMotion } from '../ui.js';
import { FUNDS, fund, project, saveSim, newOrder, MIN, MAX } from '../state.js';
import { money, pct } from '../format.js';

// Telas do modo simulação (moldura tracejada Canto, como no Figma).
const PRESETS = [100, 500, 1000, 5000];
const TERMS = [[0.5, '6 meses'], [1, '1 ano'], [3, '3 anos'], [5, '5 anos']];
const CDI = 10.6;      // % a.a. (dados fictícios da demo)
const POUPANCA = 6.8;  // % a.a.
const RISK = { baixo: 0, 'médio': 1, alto: 2 };

const termLabel = (y) => (TERMS.find(([v]) => v === y) || [0, y === 1 ? '1 ano' : `${y} anos`])[1];
const short = (v) => money(v).replace(/,00$/, '');
const pct1 = (v) => pct(v).replace(/^\+/, '');
const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const validAmount = (a) => a >= MIN && a <= MAX;
const simState = (s) => (s.sim ||= { fund: 'global', amount: 500, years: 1 });

// A moldura tracejada fica parada entre as telas de simulação; só entra com fade ao entrar no modo.
let leftSimAt = -1e9;
const frame = () => `<svg class="sim-frame${performance.now() - leftSimAt < 150 ? ' stay' : ''}" aria-hidden="true"><rect/></svg>`;
const leave = (extra) => () => { leftSimAt = performance.now(); extra?.(); };
let hubLeftAt = -1e9; // 15 → 15.1 (para o "Usar este fundo" voltar no histórico em vez de empilhar)

// ---------------------------------------------------------------------------
// 15 · Simular (Figma 65:8182)
export const simHub = {
  title: 'Simular',
  render(s) {
    const sim = simState(s);
    const f = fund(sim.fund);
    const k = Math.max(0, TERMS.findIndex(([v]) => v === sim.years));
    const step = (n, t) => `<h2 class="sim-step"><span aria-hidden="true">${n}</span>${t}</h2>`;
    return `<main class="screen sim sim-hub">
      ${frame()}
      ${statusBar()}
      <div class="body top">
        <h1 class="t26">Simular</h1>
        <div class="sim-mode">${fig('icone-simulacao')}<p><strong>Modo simulação</strong><span>Nenhum dinheiro é movimentado.</span></p></div>

        <section class="sim-sec" style="--i:0">
          ${step(1, 'Escolha o fundo')}
          <a class="sim-fund" href="#/simular/nova" aria-label="${esc(f.name)}, ${esc(f.cat)}, risco ${f.risk}. Trocar fundo">
            ${fundLogo(f, 40)}
            <span class="sf-txt"><span class="sf-name">${esc(f.name)}</span><span class="sf-sub">${esc(f.cat)} · risco ${f.risk}</span></span>
            <span class="sf-go">Trocar ›</span>
          </a>
        </section>

        <section class="sim-sec" style="--i:1">
          ${step(2, '<label for="sim-amt">Quanto você investiria?</label>')}
          <div class="sim-amt" id="amt-box"><input id="sim-amt" inputmode="numeric" autocomplete="off" enterkeyhint="done" value="${money(sim.amount)}" aria-describedby="sim-err"></div>
          <p class="err sim-err" id="sim-err" role="alert"></p>
          <div class="sim-presets" role="group" aria-label="Valores rápidos">
            ${PRESETS.map((v) => `<button type="button" data-v="${v}" class="${v === sim.amount ? 'on' : ''}" aria-pressed="${v === sim.amount}">${short(v)}</button>`).join('')}
          </div>
        </section>

        <section class="sim-sec" style="--i:2">
          ${step(3, 'Por quanto tempo?')}
          <div class="sim-seg" role="radiogroup" aria-label="Por quanto tempo?" style="--k:${k}">
            <i aria-hidden="true"></i>
            ${TERMS.map(([v, l], i) => `<button type="button" role="radio" data-y="${v}" aria-checked="${i === k}" tabindex="${i === k ? 0 : -1}" class="${i === k ? 'on' : ''}">${l}</button>`).join('')}
          </div>
        </section>

        <button type="button" class="btn sim-btn" id="sim-go">Simular</button>
        <div class="sim-spacer"></div>
      </div>
      ${island('simular')}
    </main>`;
  },
  mount(root, state, _p, { go, save }) {
    const sim = simState(state);
    const input = root.querySelector('#sim-amt');
    const box = root.querySelector('#amt-box');
    const err = root.querySelector('#sim-err');
    const presets = root.querySelectorAll('.sim-presets button');
    const seg = root.querySelector('.sim-seg');
    const segBtns = [...seg.querySelectorAll('[data-y]')];

    const paintPresets = () => presets.forEach((b) => {
      const on = +b.dataset.v === sim.amount;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
    });
    const setErr = (msg) => {
      err.textContent = msg;
      box.classList.toggle('bad', !!msg);
      input.setAttribute('aria-invalid', !!msg);
    };
    const setAmount = (v, bump = false) => {
      sim.amount = v;
      input.value = money(v);
      paintPresets();
      if (err.textContent && validAmount(v)) setErr('');
      if (bump) replay(box, 'bump');
      save();
    };

    // campo no estilo "caixa eletrônico": os dígitos digitados entram pelos centavos
    input.addEventListener('input', () => {
      const digits = input.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 9);
      setAmount(Number(digits || 0) / 100);
      input.setSelectionRange(input.value.length, input.value.length);
    });
    const toEnd = () => requestAnimationFrame(() => input.setSelectionRange(input.value.length, input.value.length));
    input.addEventListener('focus', toEnd);
    input.addEventListener('click', toEnd);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); input.blur(); } });

    root.querySelector('.sim-presets').addEventListener('click', (e) => {
      const b = e.target.closest('[data-v]');
      if (b) setAmount(+b.dataset.v, true);
    });

    // seletor de prazo: o fundo da opção ativa desliza (--k)
    const pick = (b) => {
      sim.years = +b.dataset.y;
      seg.style.setProperty('--k', segBtns.indexOf(b));
      segBtns.forEach((x) => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); x.tabIndex = on ? 0 : -1; });
      save();
    };
    seg.addEventListener('click', (e) => { const b = e.target.closest('[data-y]'); if (b) pick(b); });
    seg.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      const i = segBtns.findIndex((x) => x.classList.contains('on'));
      const n = segBtns[(i + d + segBtns.length) % segBtns.length];
      pick(n); n.focus();
    });

    root.querySelector('#sim-go').addEventListener('click', () => {
      if (!validAmount(sim.amount)) {
        setErr(sim.amount < MIN ? `Valor mínimo: ${money(MIN)}` : `Valor máximo: ${money(MAX)}`);
        replay(box, 'shake');
        return;
      }
      save();
      go('/simular/resultado');
    });

    root.querySelector('.sim-fund').addEventListener('click', () => { hubLeftAt = performance.now(); });
    return leave();
  },
};

// ---------------------------------------------------------------------------
// 15.1 · Simular — escolher fundo (Figma 65:7736)
const CHIPS = [['todos', 'Todos'], ['dolar', 'Dólar'], ['acoes', 'Ações']];
const SORTS = [['rent', 'rentabilidade', 'Maior rentabilidade em 12 meses'], ['nome', 'nome', 'Nome (A–Z)'], ['risco', 'risco', 'Menor risco primeiro']];
const RISKS = [['todos', 'Todos'], ['baixo', 'Baixo'], ['médio', 'Médio'], ['alto', 'Alto']];

const pickRow = (f, on) => `<li data-id="${f.id}" data-tags="${f.tags.join(' ')}" data-q="${esc(norm(`${f.name} ${f.cat}`))}" data-risk="${f.risk}">
  <label class="sim-pick${on ? ' on' : ''}">
    ${fundLogo(f, 40)}
    <span class="sf-txt"><span class="sf-name">${esc(f.name)}</span><span class="sf-sub">${esc(f.cat)} · ${pct(f.y12)} 12m</span></span>
    <input type="radio" name="fund" value="${f.id}"${on ? ' checked' : ''}><span class="sim-radio" aria-hidden="true"></span>
  </label></li>`;

export const simNova = {
  title: 'Escolher fundo',
  render(s) {
    const sim = simState(s);
    return `<main class="screen sim sim-choose">
      ${frame()}
      ${statusBar()}
      ${header({ title: 'Escolher fundo', back: '/simular', close: true })}
      <div class="body">
        <h1 class="sr-only">Escolher fundo para simular</h1>
        <label class="search sim-search">${fig('busca')}<span class="sr-only">Buscar fundo</span><input id="q" type="search" placeholder="Buscar por nome ou categoria" autocomplete="off"></label>
        <div class="sim-filters">
          <button type="button" class="sim-fbtn" id="open-f" aria-haspopup="dialog">${fig('filtros')}<span id="f-lbl">Filtros</span></button>
          <div class="sim-chips" role="radiogroup" aria-label="Categoria">
            ${CHIPS.map(([k, l], i) => `<button type="button" class="chip${i ? '' : ' on'}" role="radio" aria-checked="${!i}" data-f="${k}">${l}</button>`).join('')}
          </div>
        </div>
        <div class="sim-meta"><p id="count" aria-live="polite"></p><button type="button" id="open-s" aria-haspopup="dialog">Ordenar: <span id="s-lbl">rentabilidade</span> ▾</button></div>
        <ul class="sim-list" aria-label="Fundos">${FUNDS.map((f) => pickRow(f, f.id === sim.fund)).join('')}</ul>
        <p class="empty" hidden>Nenhum fundo encontrado.</p>
      </div>
      <div class="cta"><button type="button" class="btn sim-btn" id="use">Usar este fundo</button></div>

      <div class="scrim" id="scrim" hidden></div>
      <div class="sheet-dlg sim-sheet" id="dlg" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="dlg-t" hidden>
        <span class="grabber" aria-hidden="true"></span>
        <h2 class="h15" id="dlg-t">Ordenar por</h2>
        <fieldset class="sim-sorts"><legend class="sr-only">Ordenar por</legend>
          ${SORTS.map(([k, , l], i) => `<label class="sim-sort"><input type="radio" name="sort" value="${k}"${i ? '' : ' checked'}><span class="sim-radio" aria-hidden="true"></span>${l}</label>`).join('')}
        </fieldset>
        <h2 class="h15" style="margin-top:20px">Risco</h2>
        <div class="chips sim-risks" role="radiogroup" aria-label="Risco">
          ${RISKS.map(([k, l], i) => `<button type="button" class="chip${i ? '' : ' on'}" role="radio" aria-checked="${!i}" data-r="${k}">${l}</button>`).join('')}
        </div>
        <button type="button" class="btn pri" id="apply" style="margin-top:24px">Aplicar</button>
      </div>
    </main>`;
  },
  mount(root, state, _p, { go, save }) {
    const sim = simState(state);
    const fromHub = performance.now() - hubLeftAt < 1500;
    let cat = 'todos', sort = 'rent', risk = 'todos';
    const q = root.querySelector('#q');
    const list = root.querySelector('.sim-list');
    const items = [...list.children];
    const dlg = root.querySelector('#dlg'), scrim = root.querySelector('#scrim');

    const apply = () => {
      const term = norm(q.value.trim());
      const y = (li) => fund(li.dataset.id).y12;
      const by = {
        rent: (a, b) => y(b) - y(a),
        nome: (a, b) => fund(a.dataset.id).name.localeCompare(fund(b.dataset.id).name, 'pt-BR'),
        risco: (a, b) => RISK[a.dataset.risk] - RISK[b.dataset.risk] || y(b) - y(a),
      }[sort];
      let n = 0;
      items.sort(by).forEach((li) => {
        const ok = (cat === 'todos' || li.dataset.tags.split(' ').includes(cat))
          && (risk === 'todos' || li.dataset.risk === risk)
          && (!term || li.dataset.q.includes(term));
        li.hidden = !ok;
        if (ok) li.style.setProperty('--i', n++);
        list.append(li);
      });
      root.querySelector('#count').textContent = n === 1 ? '1 fundo' : `${n} fundos`;
      root.querySelector('.empty').hidden = n > 0;
      root.querySelector('#s-lbl').textContent = SORTS.find(([k]) => k === sort)[1];
      root.querySelector('#f-lbl').textContent = risk === 'todos' ? 'Filtros' : 'Filtros · 1';
      root.querySelector('#open-f').classList.toggle('on', risk !== 'todos');
    };
    const reflow = apply;
    apply();

    q.addEventListener('input', apply);
    root.querySelector('.sim-chips').addEventListener('click', (e) => {
      const c = e.target.closest('.chip');
      if (!c) return;
      cat = c.dataset.f;
      root.querySelectorAll('.sim-chips .chip').forEach((x) => { x.classList.toggle('on', x === c); x.setAttribute('aria-checked', x === c); });
      reflow();
    });
    list.addEventListener('change', (e) => {
      list.querySelectorAll('.sim-pick').forEach((l) => l.classList.toggle('on', l.querySelector('input') === e.target));
    });

    // folha de filtros e ordem (sobe e desce animada)
    let closing;
    const open = (on, focusSort) => {
      clearTimeout(closing);
      dlg.classList.remove('out'); scrim.classList.remove('out');
      if (on) {
        dlg.hidden = scrim.hidden = false;
        dlg.querySelector(`input[value="${sort}"]`).checked = true;
        dlg.querySelectorAll('.sim-risks .chip').forEach((x) => { x.classList.toggle('on', x.dataset.r === risk); x.setAttribute('aria-checked', x.dataset.r === risk); });
        (focusSort ? dlg.querySelector('input:checked') : dlg).focus();
      } else {
        dlg.classList.add('out'); scrim.classList.add('out');
        closing = setTimeout(() => { dlg.hidden = scrim.hidden = true; dlg.classList.remove('out'); scrim.classList.remove('out'); }, reduceMotion() ? 0 : 240);
      }
    };
    root.querySelector('#open-f').addEventListener('click', () => open(true));
    root.querySelector('#open-s').addEventListener('click', () => open(true, true));
    scrim.addEventListener('click', () => open(false));
    dlg.addEventListener('keydown', (e) => { if (e.key === 'Escape') open(false); });
    dlg.querySelector('.sim-risks').addEventListener('click', (e) => {
      const c = e.target.closest('.chip');
      if (!c) return;
      dlg.querySelectorAll('.sim-risks .chip').forEach((x) => { x.classList.toggle('on', x === c); x.setAttribute('aria-checked', x === c); });
    });
    root.querySelector('#apply').addEventListener('click', () => {
      sort = dlg.querySelector('input[name="sort"]:checked').value;
      risk = dlg.querySelector('.sim-risks .chip.on').dataset.r;
      reflow();
      open(false);
    });

    root.querySelector('#use').addEventListener('click', () => {
      const picked = list.querySelector('input:checked');
      if (picked) sim.fund = picked.value;
      save();
      // veio do 15? volta no histórico (sem empilhar); senão troca esta tela pelo 15
      if (fromHub && history.state?.idx > 0) history.back();
      else go('/simular', true);
    });

    return leave(() => clearTimeout(closing));
  },
};

// ---------------------------------------------------------------------------
// 15.2 · Simular — resultado (Figma 65:8298) → atalho para investir (06 pagamento)
const BAR = 128; // largura da maior barra no Figma

export const simResultado = {
  title: 'Resultado da simulação',
  guard: (s) => (s.sim && validAmount(s.sim.amount) ? null : '/simular'),
  render(s) {
    const sim = s.sim;
    const f = fund(sim.fund);
    const term = termLabel(sim.years);
    const total = project(sim.amount, f.y12, sim.years);
    const gain = total - sim.amount;
    const rows = [
      ['Sua carteira', total, true],
      ['CDI', project(sim.amount, CDI, sim.years)],
      ['Poupança', project(sim.amount, POUPANCA, sim.years)],
    ];
    const maxGain = Math.max(...rows.map(([, v]) => v - sim.amount));
    return `<main class="screen sim sim-result">
      ${frame()}
      ${statusBar()}
      ${header({ title: 'Resultado da simulação', back: '/simular' })}
      <div class="body">
        <p class="sim-tag">${fig('icone-simulacao')}Simulação · valores estimados</p>
        <h1 class="sim-lead">Se você investisse ${money(sim.amount)} no ${esc(f.short)} por ${term}, teria cerca de</h1>
        <div class="sim-total">
          <p class="sim-big${money(total).length > 10 ? ' long' : ''}" id="total">${money(total)}</p>
          <span class="sim-gain">+ ${money(gain)} (${pct1((gain / sim.amount) * 100)})</span>
        </div>

        <section class="card sim-cmp" aria-labelledby="cmp-t">
          <h2 id="cmp-t">Comparativo em ${term}</h2>
          <p class="s">Mesmo valor e mesmo prazo</p>
          <dl>${rows.map(([k, v, mine], i) => `<div class="${mine ? 'me' : ''}" style="--i:${i}">
            <dt>${k}</dt>
            <dd class="bar" aria-hidden="true"><i style="width:${Math.max(12, (BAR * (v - sim.amount)) / maxGain).toFixed(2)}px"></i></dd>
            <dd class="v">${money(v)}</dd></div>`).join('')}</dl>
        </section>
        <p class="note12 sim-disc">Estimativa com dados passados e fictícios.<br>Rentabilidade passada não garante resultado futuro.</p>

        <section class="sim-go" aria-labelledby="go-t">
          <h2 id="go-t">Gostou do resultado?</h2>
          <p class="s">Invista com fundo e valor já preenchidos.</p>
          <button type="button" class="btn pri" id="invest">Investir ${short(sim.amount)} agora →</button>
          <div class="sim-links">
            <button type="button" id="save">Salvar simulação</button>
            <i aria-hidden="true"></i>
            <button type="button" data-back="/simular">Refazer</button>
          </div>
        </section>
      </div>
    </main>`;
  },
  mount(root, state, _p, { go, save, animate }) {
    const sim = state.sim;
    const total = project(sim.amount, fund(sim.fund).y12, sim.years);
    if (animate) countUp(root.querySelector('#total'), total, money, 900);

    root.querySelector('#invest').addEventListener('click', () => {
      const method = state.order?.method; // "Lembramos sua escolha para a próxima vez" (06)
      state.order = newOrder(sim.fund, sim.amount);
      if (method) state.order.method = method;
      state.order.startedAt = Date.now();
      save();
      go('/pagamento');
    });
    const btn = root.querySelector('#save');
    btn.addEventListener('click', () => {
      saveSim();
      btn.textContent = 'Simulação salva ✓';
      btn.disabled = true;
      replay(btn, 'bump');
      toast('Simulação salva');
    });
    return leave();
  },
};

export default simHub;
