import { header, note } from '../ui.js';
import { fund, methodLabel } from '../state.js';
import { money } from '../format.js';

const OPTS = [
  ['pix', 'Pix', 'Cai na hora · sem taxa', '<span class="pay-logo pix">pix</span>', 'Recomendado'],
  ['apple', 'Apple Pay', 'Cartão da sua Carteira Apple', '<span class="pay-logo apple"><small>Apple</small>Pay</span>'],
  ['google', 'Google Wallet', 'Cartão da sua Carteira Google', '<span class="pay-logo gw">G<small>Wallet</small></span>'],
];

// 06 · Forma de pagamento
export default {
  title: 'Forma de pagamento',
  guard: (s) => (s.order.status === 'paid' ? '/investir' : null),
  render(s) {
    const o = s.order;
    return `<main class="screen">
      ${header({ title: 'Pagamento', back: '/valor', step: 2 })}
      <div class="pad grow">
        <h1>Como você quer pagar?</h1>
        <p class="muted">${money(o.amount)} · ${fund(o.fund).name}</p>
        <fieldset class="pay">
          <legend class="sr-only">Forma de pagamento</legend>
          ${OPTS.map(([k, t, sub, logo, tag]) => `<label class="pay-opt">
            <input type="radio" name="m" value="${k}" ${o.method === k ? 'checked' : ''}>
            ${logo}<span><span class="strong">${t}</span>${tag ? ` <span class="tag">${tag}</span>` : ''}<br><span class="muted small">${sub}</span></span>
          </label>`).join('')}
        </fieldset>
        ${note('Mostramos só as carteiras', 'disponíveis no seu celular.')}
        <p class="muted small center">Lembramos sua escolha para a próxima vez.</p>
      </div>
      <div class="cta"><button class="btn primary" id="go">Continuar com ${methodLabel(o.method)}</button></div>
    </main>`;
  },
  mount(root, state, _p, { go, save }) {
    const btn = root.querySelector('#go');
    root.querySelector('.pay').addEventListener('change', (e) => {
      state.order.method = e.target.value;
      save();
      btn.textContent = `Continuar com ${methodLabel(e.target.value)}`;
    });
    btn.addEventListener('click', () => go('/resumo'));
  },
};
