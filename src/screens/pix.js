import { header, icon, toast } from '../ui.js';
import { mmss, money } from '../format.js';

// QR "de mentira" (determinístico pelo id do pedido) — só visual, sem lib de QR.
function fakeQR(seed, n = 29) {
  let x = [...seed].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;
  const rnd = () => ((x = (x * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  const finder = (r, c) => {
    for (const [fr, fc] of [[0, 0], [0, n - 7], [n - 7, 0]]) {
      const i = r - fr, j = c - fc;
      if (i >= 0 && i < 7 && j >= 0 && j < 7) return i % 6 === 0 || j % 6 === 0 || (i > 1 && i < 5 && j > 1 && j < 5) ? 1 : 0;
      if (i >= -1 && i <= 7 && j >= -1 && j <= 7) return 0;
    }
    return -1;
  };
  let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    const f = finder(r, c);
    if (f === 1 || (f === -1 && rnd() < 0.5)) d += `M${c} ${r}h1v1h-1z`;
  }
  return `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" width="200" height="200" role="img" aria-label="QR Code Pix (demonstração)" shape-rendering="crispEdges"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><path d="${d}" fill="#1B1F1D"/></svg>`;
}

const pixCode = (o) => `00020126580014br.gov.bcb.pix0136uirapurus-demo-${o.id.toLowerCase()}5204000053039865406${o.amount.toFixed(2)}5802BR5909UIRAPURUS6009SAO PAULO62070503***6304DEMO`;

// 08 · Pagar com Pix (+ E1 · Pix expirou)
export default {
  title: 'Pagar com Pix',
  guard: (s) => (s.order.status === 'paid' ? '/inicio' : !s.order.pixExpires ? '/resumo' : null),
  render(s) {
    const o = s.order;
    return `<main class="screen">
      ${header({ title: 'Pagar com Pix', back: '/resumo', step: 4 })}
      <div class="pad grow center-col" id="body">
        <h1 class="sr-only">Pague com Pix</h1>
        <p class="big-value sm">${money(o.amount)}</p>
        <p class="pill" id="exp" aria-live="off">${icon('clock', 16)} Expira em <span id="left">10:00</span></p>
        <div class="qr">${fakeQR(o.id)}</div>
        <p class="muted small center">Abra o app do seu banco e escaneie,<br>ou copie o código abaixo.</p>
        <button class="btn line" id="copy">${icon('copy', 20)} Copiar código Pix</button>
        <div class="waiting" role="status">
          <span class="spinner" aria-hidden="true"></span>
          <div><p class="strong">Aguardando pagamento…</p><p class="muted small">Esta tela atualiza sozinha.</p></div>
        </div>
      </div>
      <div class="cta"><button class="btn dashed" id="paid">Simular pagamento (só na demo)</button></div>
    </main>`;
  },
  mount(root, state, _p, { go, save, rerender }) {
    const o = state.order;
    const left = root.querySelector('#left');
    root.querySelector('#copy').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(pixCode(o)); toast('Código Pix copiado!'); }
      catch { toast('Não foi possível copiar. Tente de novo.'); }
    });
    root.querySelector('#paid').addEventListener('click', () => go('/processando', true));

    const expired = () => {
      root.querySelector('#body').innerHTML = `
        <span class="circle-ico warn">${icon('alert', 28)}</span>
        <h1 tabindex="-1">O código Pix expirou</h1>
        <p class="muted center">Por segurança, cada código vale 10 minutos. Nenhum valor foi cobrado.</p>`;
      const cta = root.querySelector('.cta');
      cta.innerHTML = `<button class="btn primary" id="renew">${icon('refresh', 20)} Gerar novo código</button>`;
      cta.querySelector('#renew').addEventListener('click', () => { o.pixExpires = Date.now() + 600000; save(); rerender(); });
      root.querySelector('h1').focus();
    };
    const tick = () => {
      const s = Math.round((o.pixExpires - Date.now()) / 1000);
      if (s <= 0) { clearInterval(t); expired(); return; }
      left.textContent = mmss(s);
    };
    const t = setInterval(tick, 1000);
    tick();
    return () => clearInterval(t);
  },
};
