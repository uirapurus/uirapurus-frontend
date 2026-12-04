import '../css/cotas.css';
import { statusBar, header, fundItem, fundLogo, fig, detail, checkIcon, aviso, spinner, toast, countUp, replay, reduceMotion } from '../ui.js';
import { fund, priceNow, MIN, FX, confirmRedeem, armRedeem, portfolio, newOrder } from '../state.js';
import { money, quotas, dateTime, maskCpf, shortDate, signed, hidden } from '../format.js';

/* ---------- helpers do grupo "cotas" ---------- */
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', 'del'];
const toNum = (t) => Number(String(t).replace(/\./g, '').replace(',', '.')) || 0;
const fromNum = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace('.', ','));
const show = (t) => {
  const [i, d] = t.split(',');
  return `R$ ${Number(i || 0).toLocaleString('pt-BR')},${(d ?? '').padEnd(2, '0')}`;
};
const num2 = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const qNum = (q) => num2.format(Math.floor(q * 100) / 100);
const pct1 = (v) => `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(1).replace('.', ',')}%`;
const cents = (v) => Math.floor(v * 100 + 1e-6) / 100;
const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const pixDest = (s) => `Pix CPF ${maskCpf(s.user.cpf)}`;
const findReceipt = (s, n) => (n ? (s.receipts || []).find((x) => x.no === n) : s.lastReceipt);

/** Saldo disponível (R$) de um fundo na carteira. */
const available = (s, f) => (s.holdings[f.id] ? s.holdings[f.id].quotas * priceNow(f) : 0);

/** Moeda de cada fundo (12.1) e câmbio do dia. */
const CURRENCIES = {
  usd: { name: 'Dólar americano', sym: 'US$', rate: FX, color: 'var(--floresta)' },
  eur: { name: 'Euro', sym: '€', rate: 6.15, color: 'var(--orvalho)' },
  cny: { name: 'Yuan chinês', sym: '¥', rate: 0.74, color: 'var(--ambar)' },
};
const FUND_CCY = { global: 'usd', dolar: 'usd', tech: 'usd', ouro: 'usd', europa: 'eur' };

/** Descrição curta do fundo no topo do 12.2 (texto do Figma para o Global Ações). */
const SHORT_ABOUT = { global: 'Ações do mundo todo', dolar: 'Renda fixa em dólar', tech: 'Tecnologia dos EUA', europa: 'Dividendos na Europa', ouro: 'Ouro em dólar' };

/* ---------- 12.1 · Saldo por moeda (Figma 65:8345) ---------- */
export const moeda = {
  title: 'Saldo por moeda',
  render(s) {
    const p = portfolio();
    const h = s.hide;
    const groups = {};
    p.rows.forEach((r) => {
      const k = FUND_CCY[r.f.id] || 'usd';
      (groups[k] ||= { k, n: 0, brl: 0 }).n += 1;
      groups[k].brl += r.value;
    });
    const list = Object.values(groups).sort((a, b) => b.brl - a.brl);
    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    return `<main class="screen rs-moeda">
      ${statusBar()}
      ${header({ title: 'Saldo por moeda', back: '/cotas' })}
      <div class="body">
        <h1 class="sr-only">Saldo por moeda</h1>
        <p class="mo-lbl">Total em reais</p>
        <p class="mo-total" id="total">${hidden(money(p.value), h)}</p>
        <p class="mo-note">Câmbio de hoje · atualizado às ${hhmm}</p>
        ${list.length ? `<div class="mo-bar" aria-hidden="true">${list.map((g, i) => `<i style="flex:${g.brl.toFixed(2)} 1 0;background:${CURRENCIES[g.k].color};--i:${i}"></i>`).join('')}</div>` : ''}
        <ul class="mo-list cv-cascade">${list.map((g) => {
          const c = CURRENCIES[g.k];
          return `<li class="mo-card">
            <span class="mo-sym" aria-hidden="true">${c.sym}</span>
            <div class="mo-l"><p class="mo-name">${c.name}</p><p class="mo-n"><i style="background:${c.color}"></i><span>${g.n} ${g.n > 1 ? 'fundos' : 'fundo'}</span></p></div>
            <div class="mo-r"><p class="mo-v">${h ? `${c.sym} ••••` : `${c.sym} ${num2.format(g.brl / c.rate)}`}</p><p class="mo-brl">≈ ${hidden(money(g.brl), h)}</p></div>
          </li>`;
        }).join('') || '<li class="empty">Você ainda não tem cotas.</li>'}</ul>
        <div class="mo-aviso">${aviso('cambio', 'Valores em outra moeda sempre', 'mostram o equivalente em reais.')}</div>
      </div>
      <div class="cta"><button class="btn sec" id="export"${list.length ? '' : ' disabled'}>Exportar para o contador</button></div>
    </main>`;
  },
  mount(root, state, _p, { animate }) {
    const p = portfolio();
    if (animate && !state.hide) countUp(root.querySelector('#total'), p.value, money, 900);
    root.querySelector('#export').addEventListener('click', () => {
      const lines = [['Fundo', 'Moeda', 'Cotas', 'Valor na moeda', 'Valor em reais']];
      p.rows.forEach((r) => {
        const c = CURRENCIES[FUND_CCY[r.f.id] || 'usd'];
        lines.push([r.f.name, c.sym, qNum(r.quotas), num2.format(r.value / c.rate), num2.format(r.value)]);
      });
      const csv = lines.map((l) => l.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(';')).join('\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
      a.download = 'uirapurus-saldo-por-moeda.csv';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      toast('Planilha pronta para o contador');
    });
  },
};

/* ---------- 12.2 · Meu fundo (Figma 89:1775) ---------- */
const PERIODS = [['1M', 1], ['6M', 6], ['1A', 12], ['Tudo', 0]];
const MON = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const startLabel = (months) => {
  if (!months) return 'início';
  const d = new Date();
  d.setMonth(d.getMonth() - months);
  return months >= 12 ? `${MON[d.getMonth()]}/${String(d.getFullYear()).slice(2)}` : MON[d.getMonth()];
};

export const meuFundo = {
  title: 'Meu fundo',
  guard: (s, p) => (p.get('id') && s.holdings[p.get('id')] ? null : '/cotas'),
  render(s, params) {
    const f = fund(params.get('id'));
    const hd = s.holdings[f.id];
    const h = s.hide;
    const value = hd.quotas * priceNow(f);
    const gain = value - hd.invested;
    const pc = hd.invested ? (gain / hd.invested) * 100 : 0;
    return `<main class="screen rs-fundo">
      ${statusBar()}
      ${header({ title: f.short, back: '/cotas' })}
      <div class="body">
        <div class="mf-head">${fundLogo(f)}<div><h1 class="mf-name">${f.name}</h1><p class="mf-about">${SHORT_ABOUT[f.id] || f.about} · risco ${f.risk}</p></div></div>
        <p class="mf-lbl">Seu saldo</p>
        <p class="mf-val" id="val">${hidden(money(value), h)}</p>
        <div class="mf-row"><span class="mf-pill">${h ? '••••' : `${signed(gain)} (${Math.abs(pc).toFixed(1).replace('.', ',')}%)`}</span><span class="mf-q">${quotas(hd.quotas)}</span></div>
        <section class="mf-chart" aria-label="Evolução da cota">
          <h2>Evolução da cota</h2>
          <div class="mf-chips" role="radiogroup" aria-label="Período">${PERIODS.map(([l, m]) => `<button class="chip${m === 6 ? ' on' : ''}" role="radio" aria-checked="${m === 6}" data-m="${m}">${l}</button>`).join('')}</div>
          <div class="mf-plot" id="plot">
            <img class="mf-line" src="figma/linha-da-cota.svg" width="306.5" height="52.5003" alt="Linha subindo: a cota se valorizou no período" decoding="async">
            <img class="mf-dot" src="figma/grafico-ponto.svg" width="10" height="10" alt="" decoding="async">
          </div>
          <div class="mf-axis"><span id="from">${startLabel(6)}</span><span>hoje</span></div>
        </section>
        <dl class="mf-det">
          ${detail('Valor da cota hoje', money(priceNow(f)))}
          ${detail('Você comprou a', money(hd.invested / hd.quotas))}
          ${detail('Rendeu em 12 meses', pct1(f.y12))}
        </dl>
      </div>
      <div class="cta">
        <a class="btn sec" href="#/resgatar?id=${f.id}">Resgatar</a>
        <button class="btn pri" id="invest">Investir</button>
      </div>
    </main>`;
  },
  mount(root, state, params, { go, save, animate }) {
    const f = fund(params.get('id'));
    const hd = state.holdings[f.id];
    if (animate && !state.hide) countUp(root.querySelector('#val'), hd.quotas * priceNow(f), money, 900);
    const from = root.querySelector('#from');
    root.querySelector('.mf-chips').addEventListener('click', (e) => {
      const c = e.target.closest('.chip');
      if (!c || c.classList.contains('on')) return;
      root.querySelectorAll('.mf-chips .chip').forEach((x) => { x.classList.toggle('on', x === c); x.setAttribute('aria-checked', x === c); });
      from.textContent = startLabel(+c.dataset.m);
    });
    root.querySelector('#invest').addEventListener('click', () => {
      const keep = state.order.status === 'draft' ? state.order.amount : 500;
      const method = state.order.method;
      state.order = newOrder(f.id, keep);
      state.order.method = method;
      state.order.startedAt = Date.now();
      save();
      go('/valor');
    });
  },
};

/* ---------- 12.3 · Quanto resgatar (Figma 89:1879) ---------- */
const HINT = 'Cai na sua conta Pix em até 2 dias úteis';
const defaultAmount = (s, f) => {
  const max = available(s, f);
  if (s.redeem?.fund === f.id) return Math.min(cents(s.redeem.amount), cents(max));
  return max < 200 ? cents(max) : 200;
};

/** Corpo da tela 12.3 (reaproveitado como fundo da folha 13). */
const amountView = (s, f, amount, under = false) => {
  const max = available(s, f);
  return `${header({ title: 'Quanto resgatar?', back: `/fundo?id=${f.id}` })}
      <div class="body">
        ${fundItem(f, `Disponível: ${money(max)}`)}
        ${under ? '' : '<h1 class="sr-only">Quanto você quer resgatar?</h1>'}
        <output id="val" class="big" aria-live="polite">${show(fromNum(cents(amount)))}</output>
        <p class="conv" id="conv">${quotas(amount / priceNow(f))}</p>
        <div class="presets"><button id="all" class="${Math.abs(cents(amount) - cents(max)) < 0.005 ? 'on' : ''}">Resgatar tudo · ${money(max)}</button></div>
        <p class="min" id="hint">${HINT}</p>
      </div>
      <div class="cta"><button class="btn pri" id="go">Continuar</button></div>
      <div class="keypad" role="group" aria-label="Teclado numérico">${KEYS.map((k) =>
        `<button data-k="${k}" class="${k === 'del' || k === ',' ? 'alt' : ''}" aria-label="${k === 'del' ? 'Apagar' : k === ',' ? 'Vírgula' : k}">${k === 'del' ? '⌫' : k}</button>`).join('')}</div>`;
};

let quietEnter = false; // ao cancelar a folha 13, a 12.3 reaparece sem animar (ela já estava ali embaixo)

export const resgatar = {
  title: 'Quanto resgatar',
  guard: (s, p) => (p.get('id') && s.holdings[p.get('id')] ? null : '/cotas'),
  render(s, params) {
    const f = fund(params.get('id'));
    return `<main class="screen amount rs-amount">${statusBar()}${amountView(s, f, defaultAmount(s, f))}</main>`;
  },
  mount(root, state, params, { go }) {
    if (quietEnter) { root.querySelector('.screen').classList.add('noanim'); quietEnter = false; }
    const f = fund(params.get('id'));
    const max = available(state, f);
    const top = cents(max);
    let txt = fromNum(defaultAmount(state, f));
    const val = root.querySelector('#val'), conv = root.querySelector('#conv'), hint = root.querySelector('#hint');
    const btn = root.querySelector('#go'), all = root.querySelector('#all');
    let lastTxt = txt, wasError = false;
    const paint = () => {
      const n = toNum(txt);
      val.textContent = show(txt);
      conv.textContent = quotas(Math.min(n, max) / priceNow(f));
      const isAll = Math.abs(n - top) < 0.005;
      const high = n > top + 0.005;
      const low = n < MIN && !isAll;
      hint.textContent = high ? 'Valor maior que o seu saldo neste fundo.' : low && n > 0 ? `Mínimo de ${money(MIN)} (ou resgate tudo)` : HINT;
      const err = high || (low && n > 0);
      hint.classList.toggle('error', err);
      if (err && !wasError) replay(hint, 'shake');
      wasError = err;
      if (txt !== lastTxt) replay(val, 'bump');
      lastTxt = txt;
      btn.disabled = n <= 0 || low || high;
      all.classList.toggle('on', isAll);
    };
    const press = (k) => {
      if (k === 'del') txt = txt.slice(0, -1) || '0';
      else if (k === ',') { if (!txt.includes(',')) txt += ','; }
      else {
        const [, d] = txt.split(',');
        if (d !== undefined && d.length >= 2) return;
        if (txt.replace(/\D/g, '').length >= 8) return;
        txt = txt === '0' ? k : txt + k;
      }
      paint();
    };
    root.querySelector('.keypad').addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b) press(b.dataset.k); });
    all.addEventListener('click', () => { txt = fromNum(top); paint(); });
    const onKey = (e) => {
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === ',' || e.key === '.') press(',');
      else if (e.key === 'Backspace') press('del');
      else if (e.key === 'Enter' && !btn.disabled) btn.click();
      else return;
      e.preventDefault();
    };
    document.addEventListener('keydown', onKey);
    btn.addEventListener('click', () => {
      const n = toNum(txt);
      // "Resgatar tudo" vende todas as cotas (sem sobrar fração por arredondamento)
      armRedeem(f.id, Math.abs(n - top) < 0.005 ? max : Math.round(n * 100) / 100);
      go('/autorizar');
    });
    paint();
    return () => document.removeEventListener('keydown', onKey);
  },
};

/* ---------- 13 · Resgate: autorização (Figma 65:7979) — folha sobre a 12.3 ---------- */
export const autorizar = {
  title: 'Autorizar resgate',
  guard: (s) => (s.redeem && s.holdings[s.redeem.fund] ? null : '/cotas'),
  render(s) {
    const f = fund(s.redeem.fund);
    const q = Math.min(s.redeem.amount / priceNow(f), s.holdings[f.id].quotas);
    return `<main class="screen amount rs-amount rs-auth">
      ${statusBar()}
      <div class="rs-under" aria-hidden="true" inert>${amountView(s, f, s.redeem.amount, true)}</div>
      <div class="scrim" id="scrim"></div>
      <section class="sheet-dlg rs-sheet" role="dialog" aria-modal="true" aria-labelledby="auth-t" tabindex="-1">
        <span class="grabber" aria-hidden="true"></span>
        <span class="au-ico" aria-hidden="true">${fig('escudo-autorizar')}</span>
        <h1 class="au-t" id="auth-t">Você está autorizando</h1>
        <p class="au-s">Leia com atenção antes de confirmar</p>
        <dl class="au-card">
          ${detail('Vender', quotas(q))}
          ${detail('Do fundo', f.short)}
          ${detail('Valor estimado', money(s.redeem.amount), true)}
          ${detail('Para', pixDest(s))}
          ${detail('Prazo', 'até 2 dias úteis')}
        </dl>
        <p class="au-warn" role="note">⚠ Depois de confirmada, não podemos<br>desfazer a operação!</p>
        <button class="btn pri" id="ok">Autorizar com Face ID</button>
        <button class="btn txt" id="cancel">Cancelar</button>
      </section>
    </main>`;
  },
  mount(root, state, _p, { go }) {
    const f = fund(state.redeem.fund);
    const sheet = root.querySelector('.rs-sheet');
    const scrim = root.querySelector('#scrim');
    const ok = root.querySelector('#ok');
    let busy = false;
    const close = (after) => {
      if (reduceMotion() || root.querySelector('.screen.noanim')) return after();
      sheet.classList.add('out'); scrim.classList.add('out');
      setTimeout(after, 240);
    };
    const cancel = () => {
      if (busy) return;
      busy = true;
      close(() => {
        quietEnter = true;
        if (history.state?.idx > 0) history.back();
        else go(`/resgatar?id=${f.id}`, true);
      });
    };
    root.querySelector('#cancel').addEventListener('click', cancel);
    scrim.addEventListener('click', cancel);
    const onKey = (e) => { if (e.key === 'Escape') cancel(); };
    document.addEventListener('keydown', onKey);
    ok.addEventListener('click', () => {
      if (busy) return;
      busy = true;
      ok.innerHTML = `${spinner(20)}Confirmando com Face ID…`;
      ok.setAttribute('aria-busy', 'true');
      setTimeout(() => {
        const rec = confirmRedeem();
        if (!rec) { busy = false; ok.textContent = 'Autorizar com Face ID'; toast('Não foi possível resgatar agora'); return; }
        close(() => go('/resgate-concluido', true));
      }, reduceMotion() ? 200 : 900);
    });
    return () => document.removeEventListener('keydown', onKey);
  },
};

/* ---------- 14 · Comprovante de resgate (Figma 65:8140) ---------- */
export const resgateOk = {
  title: 'Resgate solicitado',
  guard: (s, p) => (findReceipt(s, p.get('n'))?.kind === 'redeem' ? null : '/cotas'),
  render(s, params) {
    const n = params.get('n');
    const r = findReceipt(s, n);
    const rows = [
      ['Cotas vendidas', qNum(r.quotas)],
      ['Valor estimado', money(r.amount), true],
      ['Câmbio estimado', `US$ 1 = ${money(FX)}`],
      ['Taxas e impostos', money(0)],
      ['Destino', pixDest(s)],
      ['Prazo', 'até 2 dias úteis'],
      ['Data', dateTime(r.at)],
      ['Nº do comprovante', r.no],
    ];
    return `<main class="screen rcpt rs-ok">
      ${statusBar()}
      <div class="body">
        <span class="success-wrap">${checkIcon(72)}</span>
        <h1 class="t24">Resgate solicitado!</h1>
        <p class="ok-sub">O dinheiro cai na sua conta Pix</p>
        <section class="card" aria-label="Comprovante de resgate">
          <dl>${rows.map(([k, v, b]) => detail(k, v, b)).join('')}</dl>
          <p class="sr-only">Fundo: ${fund(r.fund).name}</p>
        </section>
        <a class="pub" href="#/em-breve?t=Registro público">Ver registro público da operação ↗</a>
      </div>
      <div class="cta">${n
        ? '<button class="btn pri" data-back="/comprovantes">Voltar aos comprovantes</button>'
        : '<a class="btn pri" href="#/inicio">Voltar ao início</a>'}</div>
    </main>`;
  },
};

/* ---------- 21 · Comprovantes (Figma 89:2011) ---------- */
const PERIOD = [['30', '30 dias'], ['90', '90 dias'], ['ano', 'Este ano'], ['tudo', 'Período']];
const KIND = [['todos', 'Todos'], ['invest', 'Investimentos'], ['redeem', 'Resgates']];
const inPeriod = (r, p) => {
  const d = new Date(r.at), now = new Date();
  if (p === 'tudo') return true;
  if (p === 'ano') return d.getFullYear() === now.getFullYear();
  return now - d <= +p * 864e5;
};

const groupsHtml = (s, period, kind) => {
  const list = (s.receipts || [])
    .filter((r) => (kind === 'todos' || r.kind === kind) && inPeriod(r, period))
    .sort((a, b) => new Date(b.at) - new Date(a.at));
  if (!list.length) return '<p class="cp-empty">Nenhum comprovante neste filtro.</p>';
  const by = [];
  list.forEach((r) => {
    const d = new Date(r.at);
    const k = `${MONTHS[d.getMonth()]} ${d.getFullYear()}`.toUpperCase();
    let g = by.find((x) => x.k === k);
    if (!g) by.push((g = { k, items: [] }));
    g.items.push(r);
  });
  return by.map((g) => `<section class="cp-group"><h2 class="cp-month">${g.k}</h2><ul class="cp-card">${g.items.map((r) => {
    const inv = r.kind !== 'redeem';
    const to = inv ? `/comprovante?n=${encodeURIComponent(r.no)}` : `/resgate-concluido?n=${encodeURIComponent(r.no)}`;
    return `<li><a class="cp-row" href="#${to}" data-no="${r.no}">
      <span class="cp-ico${inv ? '' : ' out'}" aria-hidden="true">${inv ? '+' : '−'}</span>
      <div class="cp-l"><p class="cp-t">${inv ? 'Investimento' : 'Resgate'}</p><p class="cp-s">${fund(r.fund).short} · ${shortDate(r.at)}</p></div>
      <div class="cp-r"><p class="cp-v">${money(r.amount)}</p><p class="cp-s">${r.no.replace(/^UIR-\d{6}-/, 'UIR-')} ›</p></div></a></li>`;
  }).join('')}</ul></section>`).join('');
};

export const comprovantes = {
  title: 'Comprovantes',
  render(s) {
    const f = (s.cpFilter ||= { period: '90', kind: 'todos' });
    return `<main class="screen rs-list">
      ${statusBar()}
      ${header({ title: 'Comprovantes', back: '/inicio' })}
      <div class="body">
        <h1 class="sr-only">Comprovantes</h1>
        <div class="chips" role="radiogroup" aria-label="Período" data-f="period">${PERIOD.map(([k, l]) => `<button class="chip${f.period === k ? ' on' : ''}" role="radio" aria-checked="${f.period === k}" data-v="${k}">${l}</button>`).join('')}</div>
        <div class="chips" role="radiogroup" aria-label="Tipo" data-f="kind">${KIND.map(([k, l]) => `<button class="chip${f.kind === k ? ' on' : ''}" role="radio" aria-checked="${f.kind === k}" data-v="${k}">${l}</button>`).join('')}</div>
        <div class="cp-groups cv-cascade" id="groups">${groupsHtml(s, f.period, f.kind)}</div>
        <div class="cp-aviso">${aviso('documento', 'Guardados por 5 anos', 'Toque num item para abrir.')}</div>
      </div>
      <div class="cta">
        <p class="cp-send">Envie para você ou para o seu contador.</p>
        <button class="btn pri" id="pdf">Baixar comprovantes (PDF)</button>
      </div>
    </main>`;
  },
  mount(root, state, _p, { save }) {
    const groups = root.querySelector('#groups');
    root.querySelectorAll('.chips').forEach((row) => row.addEventListener('click', (e) => {
      const c = e.target.closest('.chip');
      if (!c || c.classList.contains('on')) return;
      row.querySelectorAll('.chip').forEach((x) => { x.classList.toggle('on', x === c); x.setAttribute('aria-checked', x === c); });
      state.cpFilter[row.dataset.f] = c.dataset.v;
      save();
      groups.innerHTML = groupsHtml(state, state.cpFilter.period, state.cpFilter.kind);
    }));
    // investimento abre o comprovante 11 (#/comprovante), que usa state.lastReceipt para compartilhar
    groups.addEventListener('click', (e) => {
      const a = e.target.closest('.cp-row');
      if (!a) return;
      const r = (state.receipts || []).find((x) => x.no === a.dataset.no);
      if (r) { state.lastReceipt = r; save(); }
    });
    root.querySelector('#pdf').addEventListener('click', () => window.print());
  },
};
