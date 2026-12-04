import { header, fundBadge, icon } from '../ui.js';
import { fund, FX, MIN, MAX } from '../state.js';
import { money, dollars, quotas } from '../format.js';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', 'del'];

// Texto digitado ⇄ número (ex.: "1500,5" → 1500.5)
const toNum = (t) => Number(t.replace(',', '.')) || 0;
const fromNum = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace('.', ','));
const show = (t) => {
  const [i, d] = t.split(',');
  const int = Number(i || 0).toLocaleString('pt-BR');
  return `R$ ${int}${d !== undefined ? ',' + d : ''}`;
};

// 05 · Quanto investir
export default {
  title: 'Quanto investir',
  render(s) {
    const f = fund(s.order.fund);
    return `<main class="screen amount">
      ${header({ title: 'Quanto investir?', back: '/investir', step: 1 })}
      <div class="pad grow">
        <div class="fund-row">${fundBadge(f, 40)}<div><p class="strong">${f.name}</p><p class="muted small">Cota ${money(f.quota)}</p></div></div>
        <h1 class="sr-only">Quanto você quer investir?</h1>
        <output id="val" class="big-value" aria-live="polite"></output>
        <p class="pill center-pill" id="conv"></p>
        <div class="presets">${[100, 500, 1000].map((v) => `<button class="chip" data-v="${v}">${money(v).replace(',00', '')}</button>`).join('')}</div>
        <p class="muted small center" id="hint">Mínimo ${money(MIN).replace(',00', '')} · sem taxa de entrada</p>
      </div>
      <div class="cta tight"><button class="btn primary" id="go">Continuar</button></div>
      <div class="keypad" role="group" aria-label="Teclado numérico">${KEYS.map((k) =>
        `<button data-k="${k}" class="${k === 'del' || k === ',' ? 'alt' : ''}" aria-label="${k === 'del' ? 'Apagar' : k === ',' ? 'Vírgula' : k}">${k === 'del' ? icon('del', 24) : k}</button>`).join('')}</div>
    </main>`;
  },
  guard: (s) => (s.order.status === 'paid' ? '/investir' : null),
  mount(root, state, _p, { go, save }) {
    const f = fund(state.order.fund);
    let txt = fromNum(state.order.amount);
    const val = root.querySelector('#val'), conv = root.querySelector('#conv'), hint = root.querySelector('#hint'), btn = root.querySelector('#go');
    if (!state.order.startedAt) { state.order.startedAt = Date.now(); save(); }

    const paint = () => {
      const n = toNum(txt);
      val.textContent = show(txt);
      conv.textContent = `≈ ${quotas(n / f.quota)} · ${dollars(n / FX)}`;
      const low = n < MIN, high = n > MAX;
      hint.textContent = high ? `Máximo de ${money(MAX)} por operação Pix.` : `Mínimo ${money(MIN).replace(',00', '')} · sem taxa de entrada`;
      hint.classList.toggle('error', (low && n > 0) || high);
      btn.disabled = low || high;
      root.querySelectorAll('.presets .chip').forEach((c) => c.classList.toggle('on', +c.dataset.v === n));
    };
    const press = (k) => {
      if (k === 'del') txt = txt.slice(0, -1) || '0';
      else if (k === ',') { if (!txt.includes(',')) txt += ','; }
      else {
        const [, d] = txt.split(',');
        if (d !== undefined && d.length >= 2) return;
        if (txt.replace(/\D/g, '').length >= 7) return;
        txt = txt === '0' ? k : txt + k;
      }
      paint();
    };
    root.querySelector('.keypad').addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b) press(b.dataset.k); });
    root.querySelector('.presets').addEventListener('click', (e) => { const c = e.target.closest('.chip'); if (c) { txt = c.dataset.v; paint(); } });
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
      state.order.amount = Math.round(toNum(txt) * 100) / 100;
      save();
      go('/pagamento');
    });
    paint();
    return () => document.removeEventListener('keydown', onKey);
  },
};
