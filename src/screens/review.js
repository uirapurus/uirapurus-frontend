import { statusBar, header, aviso, fundItem, detail, fig, reduceMotion } from '../ui.js';
import { fund, FX, methodLabel } from '../state.js';
import { money, quotas } from '../format.js';

// 07 · Resumo do pedido (Figma 65:7484) + 09 · folha Apple Pay / Google Wallet (Figma 65:7654)
export default {
  title: 'Confira seu pedido',
  guard: (s) => (s.order.status === 'paid' ? '/inicio' : null),
  render(s) {
    const o = s.order, f = fund(o.fund);
    const wallet = o.method !== 'pix';
    const isApple = o.method === 'apple';
    return `<main class="screen">
      ${statusBar()}${header({ title: 'Confira seu pedido', back: '/pagamento', progress: 75 })}
      <div class="body">
        <h1 class="t24" style="margin-top:20px">Está tudo certo?</h1>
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
        <div style="margin-top:24px">${aviso('escudo', 'As cotas ficam no seu nome.', 'Só você autoriza um resgate.')}</div>
        <p class="small-note">Com Apple Pay ou Google Wallet, este botão<br>vira o botão nativo “Pagar com…”.</p>
        <p class="note12 center" style="margin-top:auto;padding-top:24px">Ao confirmar, você concorda com o <a href="#/em-breve?t=Regulamento" style="text-decoration:underline">regulamento</a>.</p>
      </div>
      <div class="cta"><button class="btn ${wallet ? 'black' : 'pri'}" id="go">${wallet ? `Pagar com ${methodLabel(o.method)}` : 'Confirmar operação'}</button></div>
      ${wallet ? `<div class="scrim" id="scrim" hidden></div><div class="sheet-dlg" id="dlg" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="dlg-t" hidden>
        <div class="grabber" aria-hidden="true"></div>
        <div class="dlg-head"><span class="wallet-mark">${isApple ? ' Pay' : 'G Pay'}</span><button id="cancel">Cancelar</button></div>
        <h2 id="dlg-t" class="sr-only">Confirmar pagamento com ${methodLabel(o.method)}</h2>
        <hr>
        <div class="card-row"><span class="mini-card" aria-hidden="true"></span><div><p class="strong" style="font-weight:700">Cartão Visa</p><p class="op7" style="font-size:13px">•••• 4321</p></div>${fig('seta')}</div>
        <hr style="margin:0">
        <dl class="dets">${detail('Pagar a', 'Uirapurus')}${detail('Total', money(o.amount), true)}</dl>
        <button class="bio" id="bio">${fig('face-id')}<span>Confirme com ${isApple ? 'Face ID' : 'biometria'}</span></button>
      </div>` : ''}
    </main>`;
  },
  mount(root, state, _p, { go, save }) {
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
    if (dlg) {
      const scrim = root.querySelector('#scrim'), bio = root.querySelector('#bio'), opener = root.querySelector('#go');
      const onKey = (e) => { if (e.key === 'Escape') open(false); };
      let closing = null;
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
      bio.addEventListener('click', () => {
        bio.classList.add('ok');
        setTimeout(() => go('/processando', true), 650);
      });
      return () => document.removeEventListener('keydown', onKey);
    }
  },
};
