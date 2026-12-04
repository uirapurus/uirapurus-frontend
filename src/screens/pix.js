import '../css/compra.css';
import { statusBar, header, aviso, lina, spinner, toast, countUp } from '../ui.js';
import { mmss, money } from '../format.js';

const pixCode = (o) => `00020126580014br.gov.bcb.pix0136uirapurus-demo-${o.id.toLowerCase()}5204000053039865406${o.amount.toFixed(2)}5802BR5909UIRAPURUS6009SAO PAULO62070503***6304DEMO`;

// 08 · Pagar com Pix (Figma 65:7536)
export default {
  title: 'Pagar com Pix',
  guard: (s) => (s.order.status === 'paid' ? '/inicio' : !s.order.pixExpires ? '/resumo' : s.order.pixExpires < Date.now() ? '/pix-expirou' : null),
  render: (s) => `<main class="screen pix">
    ${statusBar()}${header({ title: 'Pagar com Pix', back: '/resumo', progress: 90 })}
    <div class="body">
      <h1 class="sr-only">Pague com Pix</h1>
      <p class="pix-val" id="pv">${money(s.order.amount)}</p>
      <p class="exp" aria-live="off">Expira em <span id="left">10:00</span></p>
      <div class="qr"><img src="figma/qr-code-pix.svg" width="160" height="160" alt="QR Code Pix (demonstração)"></div>
      <p class="scan">Abra o app do seu banco e escaneie</p>
      <button class="btn sec" id="copy">Copiar código Pix</button>
      <div class="waiting" role="status">${spinner(24)}<div><p class="t">Aguardando pagamento…</p><p class="s">Esta tela atualiza sozinha</p></div></div>
    </div>
    <div class="cta"><button class="btn demo" id="paid"><span>Simular pagamento (só na demo)</span></button></div>
  </main>`,
  mount(root, state, _p, { go, animate }) {
    const o = state.order;
    if (animate) {
      const pv = root.querySelector('#pv');
      countUp(pv, o.amount, money, 700);
    }
    const left = root.querySelector('#left');
    root.querySelector('#copy').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(pixCode(o)); toast('Código Pix copiado!');
        const b = root.querySelector('#copy');
        b.classList.add('copied'); b.textContent = 'Copiado ✓';
        clearTimeout(b._h); b._h = setTimeout(() => { b.classList.remove('copied'); b.textContent = 'Copiar código Pix'; }, 1800);
      }
      catch { toast('Não foi possível copiar. Tente de novo.'); }
    });
    root.querySelector('#paid').addEventListener('click', () => go('/processando', true));
    const tick = () => {
      const s = Math.round((o.pixExpires - Date.now()) / 1000);
      if (s <= 0) { clearInterval(t); go('/pix-expirou', true); return; }
      left.textContent = mmss(s);
      left.parentElement.classList.toggle('low', s <= 60);
    };
    const t = setInterval(tick, 1000);
    tick();
    return () => clearInterval(t);
  },
};

// E1 · Erro: Pix expirou (Figma 65:7182)
export const pixExpired = {
  title: 'Pagamento não recebido',
  guard: (s) => (s.order.status === 'paid' ? '/inicio' : null),
  render: () => `<main class="screen errs">
    ${statusBar()}${header({ back: '/resumo' })}
    <div class="body">
      <div class="err-ico" aria-hidden="true">!</div>
      <h1 class="t24">Pagamento não recebido</h1>
      <p class="sub">O código Pix expirou antes do pagamento.</p>
      ${aviso('escudo', 'Nenhum valor foi cobrado.')}
      ${lina('Por que o código expira?', 'É para sua segurança. Gere outro.')}
    </div>
    <div class="cta">
      <button class="btn pri" id="renew">Gerar novo Pix</button>
      <a class="btn sec" href="#/pagamento">Escolher outra forma</a>
    </div>
  </main>`,
  mount(root, state, _p, { go, save }) {
    root.querySelector('#renew').addEventListener('click', () => {
      state.order.pixExpires = Date.now() + 10 * 60 * 1000;
      save();
      go('/pix', true);
    });
  },
};
