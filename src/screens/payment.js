import { statusBar, header, aviso } from '../ui.js';
import { fund } from '../state.js';
import { money } from '../format.js';

export const PAY_LOGO = {
  pix: '<span class="plogo pix">pix</span>',
  apple: '<span class="plogo apple"> Pay</span>',
  google: '<span class="plogo gw"><span>G<small>Wallet</small></span></span>',
};
const OPTS = [
  ['pix', 'Pix', 'Cai na hora · sem taxa', 'Recomendado'],
  ['apple', 'Apple Pay', 'Cartão da sua Carteira Apple'],
  ['google', 'Google Wallet', 'Cartão da sua Carteira Google'],
];

// 06 · Forma de pagamento (Figma 65:7429)
export default {
  title: 'Forma de pagamento',
  guard: (s) => (s.order.status === 'paid' ? '/investir' : null),
  render(s) {
    const o = s.order;
    return `<main class="screen">
      ${statusBar()}${header({ title: 'Pagamento', back: '/valor', progress: 50 })}
      <div class="body">
        <h1 class="t24" style="margin-top:20px">Como você quer pagar?</h1>
        <p class="sub" style="margin-top:4px;font-weight:500">${money(o.amount)} · ${fund(o.fund).name}</p>
        <fieldset class="pay">
          <legend class="sr-only">Forma de pagamento</legend>
          ${OPTS.map(([k, t, d, tag]) => `<label class="opt">
            <input type="radio" name="m" value="${k}" ${o.method === k ? 'checked' : ''}><span class="radio"></span>
            ${PAY_LOGO[k]}<span><span class="opt-t">${t}${tag ? `<span class="tag">${tag}</span>` : ''}</span><span class="opt-d">${d}</span></span>
          </label>`).join('')}
        </fieldset>
        <div style="margin-top:24px">${aviso('info-2', 'Mostramos só as carteiras', 'disponíveis no seu celular.')}</div>
        <p class="note12 center" style="margin-top:auto;padding-top:24px">Lembramos sua escolha para a próxima vez.</p>
      </div>
      <div class="cta"><button class="btn pri" id="go">Continuar</button></div>
    </main>`;
  },
  mount(root, state, _p, { go, save }) {
    root.querySelector('.pay').addEventListener('change', (e) => { state.order.method = e.target.value; save(); });
    root.querySelector('#go').addEventListener('click', () => go('/resumo'));
  },
};
