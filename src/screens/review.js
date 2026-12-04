import { header, note, fundBadge, icon } from '../ui.js';
import { fund, FX, methodLabel } from '../state.js';
import { money, quotas } from '../format.js';

const row = (k, v, strong = false) => `<div class="kv${strong ? ' strong' : ''}"><dt>${k}</dt><dd>${v}</dd></div>`;

// 07 · Resumo do pedido (+ 09 · folha Apple Pay / Google Wallet simulada)
export default {
  title: 'Confira seu pedido',
  guard: (s) => (s.order.status === 'paid' ? '/inicio' : null),
  render(s) {
    const o = s.order, f = fund(o.fund);
    const wallet = o.method !== 'pix';
    return `<main class="screen">
      ${header({ title: 'Confira seu pedido', back: '/pagamento', step: 3 })}
      <div class="pad grow">
        <h1>Está tudo certo?</h1>
        <div class="card">
          <div class="fund-row">${fundBadge(f, 40)}<div><p class="strong">${f.name}</p><p class="muted small">${f.cat} · risco ${f.risk.toLowerCase()}</p></div></div>
          <hr>
          <dl class="kvs">
            ${row('Você paga', money(o.amount), true)}
            ${row('Você recebe', quotas(o.amount / f.quota))}
            ${row('Valor da cota', money(f.quota))}
            ${row('Câmbio usado', `US$ 1 = ${money(FX)}`)}
            ${row('Taxas e impostos', money(0))}
            <div class="kv"><dt>Pagamento</dt><dd>${methodLabel(o.method)} <a class="link small" href="#/pagamento">Alterar</a></dd></div>
          </dl>
        </div>
        ${note('As cotas ficam no seu nome.', 'Só você autoriza um resgate.', 'shield')}
        <p class="muted small center">Ao confirmar, você concorda com o <a class="link" href="#/em-breve?t=Regulamento">regulamento do fundo</a>.</p>
      </div>
      <div class="cta"><button class="btn ${wallet ? 'black' : 'primary'}" id="go">${wallet ? `Pagar com ${methodLabel(o.method)}` : 'Confirmar operação'}</button></div>
      ${wallet ? `<dialog class="sheet-dlg" id="dlg" aria-labelledby="dlg-t">
        <div class="grabber" aria-hidden="true"></div>
        <div class="dlg-head"><span class="pay-logo ${o.method === 'apple' ? 'apple' : 'gw'}">${o.method === 'apple' ? '<small>Apple</small>Pay' : 'G<small>Wallet</small>'}</span>
          <button class="link" id="cancel">Cancelar</button></div>
        <h2 id="dlg-t" class="sr-only">Confirmar pagamento</h2>
        <div class="kv"><dt>Cartão Visa</dt><dd>•••• 4321</dd></div>
        <div class="kv"><dt>Pagar a</dt><dd>Uirapurus</dd></div>
        <div class="kv strong"><dt>Total</dt><dd>${money(o.amount)}</dd></div>
        <button class="faceid-btn" id="bio" autofocus>${icon('faceid', 44)}<span>Confirmar com ${o.method === 'apple' ? 'Face ID' : 'biometria'}</span></button>
        <p class="muted xsmall center">Simulação — nenhuma cobrança real.</p>
      </dialog>` : ''}
    </main>`;
  },
  mount(root, state, _p, { go, save }) {
    const dlg = root.querySelector('#dlg');
    root.querySelector('#go').addEventListener('click', () => {
      if (!dlg) {
        state.order.pixExpires = Date.now() + 10 * 60 * 1000;
        save();
        return go('/pix');
      }
      dlg.showModal();
    });
    if (dlg) {
      root.querySelector('#cancel').addEventListener('click', () => dlg.close());
      dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
      root.querySelector('#bio').addEventListener('click', (e) => {
        e.currentTarget.classList.add('ok');
        setTimeout(() => { dlg.close(); go('/processando', true); }, 650);
      });
    }
  },
};
