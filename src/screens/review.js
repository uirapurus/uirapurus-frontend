import '../css/compra.css';
import { statusBar, header, aviso, lina, fundItem, detail, fig, reduceMotion } from '../ui.js';
import { fund, FX, methodLabel } from '../state.js';
import { money, quotas } from '../format.js';

let reopen = false;   // E2 "Tentar novamente" → volta ao 07 com a folha aberta
let fromSheet = false; // E2 foi aberto pela folha (dá para voltar no histórico)

// 07 · Resumo do pedido (Figma 65:7484) + 09 · folha Apple Pay / Google Wallet (Figma 65:7654)
export default {
  title: 'Confira seu pedido',
  guard: (s) => (s.order.status === 'paid' ? '/inicio' : null),
  render(s) {
    const o = s.order, f = fund(o.fund);
    const wallet = o.method !== 'pix';
    const isApple = o.method === 'apple';
    return `<main class="screen review">
      ${statusBar()}${header({ title: 'Confira seu pedido', back: '/pagamento', progress: 75 })}
      <div class="body">
        <h1 class="t24">Está tudo certo?</h1>
        <div class="card order-card">
          ${fundItem(f, `Cota ${money(f.quota)}`)}
          <hr>
          <dl>
            ${detail('Você paga', money(o.amount), true)}
            ${detail('Você recebe', quotas(o.amount / f.quota))}
            ${detail('Valor da cota', money(f.quota))}
            ${detail('Câmbio usado', `US$ 1 = ${money(FX)}`)}
            ${detail('Taxas e impostos', money(0))}
            ${detail('Pagamento', `${methodLabel(o.method)}<a class="alterar" href="#/pagamento">Alterar</a>`)}
          </dl>
        </div>
        ${aviso('escudo', 'As cotas ficam no seu nome.', 'Só você autoriza um resgate.')}
        <p class="small-note">Com Apple Pay ou Google Wallet, este botão<br>vira o botão nativo “Pagar com…”.</p>
        <p class="note12 center terms">Ao confirmar, você concorda com o <a href="#/em-breve?t=Regulamento">regulamento</a>.</p>
      </div>
      <div class="cta"><button class="btn ${wallet ? 'black' : 'pri'}" id="go">${wallet ? `Pagar com ${methodLabel(o.method)}` : 'Confirmar operação'}</button></div>
      ${wallet ? `<div class="scrim" id="scrim" hidden></div><div class="sheet-dlg" id="dlg" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="dlg-t" hidden>
        <div class="grabber" aria-hidden="true"></div>
        <div class="dlg-head"><span class="wallet-mark">${isApple ? ' Pay' : 'G Pay'}</span><button id="cancel">Cancelar</button></div>
        <h2 id="dlg-t" class="sr-only">Confirmar pagamento com ${methodLabel(o.method)}</h2>
        <hr>
        <a class="card-row" id="card" href="#/pagamento-recusado" aria-label="Cartão Visa final 4321 (demo: recusado)"><span class="mini-card" aria-hidden="true"></span><span class="cr-txt"><span class="cr-t">Cartão Visa</span><span class="cr-d">•••• 4321</span></span>${fig('seta')}</a>
        <hr>
        <dl class="dets">${detail('Pagar a', 'Uirapurus')}${detail('Total', money(o.amount), true)}</dl>
        <button class="bio" id="bio">${fig('face-id')}<span>Confirme com ${isApple ? 'Face ID' : 'biometria'}</span></button>
      </div>` : ''}
    </main>`;
  },
  mount(root, state, params, { go, save, animate }) {
    const dlg = root.querySelector('#dlg');
    let open = () => {};
    root.querySelector('#go').addEventListener('click', () => {
      if (!dlg) {
        state.order.pixExpires = Date.now() + 10 * 60 * 1000;
        save();
        return go('/pix');
      }
      open(true);
    });
    if (!dlg) return;
    const scrim = root.querySelector('#scrim'), bio = root.querySelector('#bio'), opener = root.querySelector('#go');
    const onKey = (e) => { if (e.key === 'Escape') open(false); };
    let closing = null, timer = null;
    open = (on) => {
      clearTimeout(closing);
      dlg.classList.remove('out'); scrim.classList.remove('out');
      if (on) {
        dlg.hidden = scrim.hidden = false;
        document.addEventListener('keydown', onKey); dlg.focus({ preventScroll: true });
      } else {
        document.removeEventListener('keydown', onKey); opener.focus();
        dlg.classList.add('out'); scrim.classList.add('out');
        closing = setTimeout(() => { dlg.hidden = scrim.hidden = true; dlg.classList.remove('out'); scrim.classList.remove('out'); }, reduceMotion() ? 0 : 240);
      }
    };
    root.querySelector('#cancel').addEventListener('click', () => open(false));
    scrim.addEventListener('click', () => open(false));
    // Área clicável · Cartão (demo: recusado) → E2
    root.querySelector('#card').addEventListener('click', (e) => {
      e.preventDefault();
      document.removeEventListener('keydown', onKey);
      fromSheet = true;
      go('/pagamento-recusado');
    });
    bio.addEventListener('click', () => {
      if (bio.classList.contains('ok')) return;
      bio.classList.add('ok');
      timer = setTimeout(() => go('/processando', true), animate ? 750 : 0);
    });
    // "Tentar novamente" (E2) volta aqui com a folha já aberta
    if (reopen || params?.get?.('pagar')) { reopen = false; open(true); }
    return () => { clearTimeout(timer); clearTimeout(closing); document.removeEventListener('keydown', onKey); };
  },
};

// E2 · Erro: pagamento recusado (Figma 65:7820) — o cartão da carteira não aprovou
export const pagamentoRecusado = {
  title: 'Pagamento não autorizado',
  guard: (s) => (s.order.status === 'paid' ? '/inicio' : null),
  render: () => `<main class="screen errs">
    ${statusBar()}${header({ back: '/resumo' })}
    <div class="body">
      <div class="err-ico" aria-hidden="true">!</div>
      <h1 class="t24">Pagamento não autorizado</h1>
      <p class="sub">O cartão da carteira não aprovou a compra.</p>
      ${aviso('escudo', 'Nenhum valor foi cobrado.')}
      ${lina('Por que foi recusado?', 'Pode ser o limite. O Pix cai na hora.')}
    </div>
    <div class="cta">
      <button class="btn pri" id="retry">Tentar novamente</button>
      <a class="btn sec other" href="#/pagamento">Utilizar outro método de pagamento</a>
    </div>
  </main>`,
  mount(root, _state, _p, { go }) {
    root.querySelector('#retry').addEventListener('click', () => {
      reopen = true;
      if (fromSheet && history.state?.idx > 0) history.back(); else go('/resumo', true);
      fromSheet = false;
    });
  },
};
