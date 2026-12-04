import '../css/compra.css';
import { statusBar, header, fundItem, replay } from '../ui.js';
import { fund, FX, MIN, MAX } from '../state.js';
import { money, dollars, quotas } from '../format.js';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', 'del'];
const toNum = (t) => Number(t.replace(',', '.')) || 0;
const fromNum = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace('.', ','));
const show = (t) => {
  const [i, d] = t.split(',');
  return `R$ ${Number(i || 0).toLocaleString('pt-BR')},${(d ?? '').padEnd(2, '0')}`;
};
const short = (v) => money(v).replace(',00', '');

// 05 · Quanto investir (Figma 65:7376)
export default {
  title: 'Quanto investir',
  guard: (s) => (s.order.status === 'paid' ? '/investir' : null),
  render(s) {
    const f = fund(s.order.fund);
    return `<main class="screen amount">
      ${statusBar()}${header({ title: 'Quanto investir?', back: '/investir', progress: 25 })}
      <div class="body">
        ${fundItem(f, `Cota ${money(f.quota)}`)}
        <h1 class="sr-only">Quanto você quer investir?</h1>
        <output id="val" class="big" aria-live="polite"></output>
        <p class="conv" id="conv"></p>
        <div class="presets">${[100, 500, 1000].map((v) => `<button data-v="${v}">${short(v)}</button>`).join('')}</div>
        <p class="min" id="hint"></p>
      </div>
      <div class="cta"><button class="btn pri" id="go">Continuar</button></div>
      <div class="keypad" role="group" aria-label="Teclado numérico">${KEYS.map((k) =>
        `<button data-k="${k}" class="${k === 'del' || k === ',' ? 'alt' : ''}" aria-label="${k === 'del' ? 'Apagar' : k === ',' ? 'Vírgula' : k}">${k === 'del' ? '⌫' : k}</button>`).join('')}</div>
    </main>`;
  },
  mount(root, state, _p, { go, save }) {
    const f = fund(state.order.fund);
    let txt = fromNum(state.order.amount);
    const val = root.querySelector('#val'), conv = root.querySelector('#conv'), hint = root.querySelector('#hint'), btn = root.querySelector('#go');
    if (!state.order.startedAt) { state.order.startedAt = Date.now(); save(); }

    let lastTxt = txt, wasError = false, picked = null; // pílula só fica marcada quando foi tocada
    const paint = () => {
      const n = toNum(txt);
      val.textContent = show(txt);
      conv.textContent = `≈ ${quotas(n / f.quota)} · ${dollars(n / FX)}`;
      const high = n > MAX, low = n < MIN;
      hint.textContent = high ? `Máximo de ${money(MAX)} por operação Pix.` : `Mínimo ${short(MIN)} · sem taxa de entrada`;
      const err = (low && n > 0) || high;
      hint.classList.toggle('error', err);
      if (err && !wasError) replay(hint, 'shake');
      wasError = err;
      if (txt !== lastTxt) replay(val, 'bump');
      lastTxt = txt;
      btn.disabled = low || high;
      if (picked !== null && picked !== n) picked = null;
      root.querySelectorAll('.presets button').forEach((c) => c.classList.toggle('on', +c.dataset.v === picked));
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
    // tecla "acende" ao ser usada (também pelo teclado físico)
    const flash = (k) => { const b = root.querySelector(`.keypad [data-k="${k}"]`); if (b) replay(b, 'hit'); };
    root.querySelector('.keypad').addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b) { flash(b.dataset.k); press(b.dataset.k); } });
    root.querySelector('.presets').addEventListener('click', (e) => { const c = e.target.closest('button'); if (c) { txt = c.dataset.v; picked = +c.dataset.v; paint(); } });
    const onKey = (e) => {
      if (/^\d$/.test(e.key)) { flash(e.key); press(e.key); }
      else if (e.key === ',' || e.key === '.') { flash(','); press(','); }
      else if (e.key === 'Backspace') { flash('del'); press('del'); }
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
