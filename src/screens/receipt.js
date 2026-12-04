import { statusBar, detail } from '../ui.js';
import { fund, FX, methodLabel } from '../state.js';
import { money, quotas, dateTime, maskCpf } from '../format.js';

// 11 · Comprovante (Figma 65:7605)
export default {
  title: 'Comprovante',
  guard: (s) => (s.lastReceipt ? null : '/inicio'),
  render(s) {
    const r = s.lastReceipt;
    const rows = [
      ['Você pagou', `${money(r.amount)} · ${methodLabel(r.method)}`, true],
      ['Câmbio usado', `US$ 1 = ${money(FX)}`],
      ['Taxas e impostos', money(0)],
      ['Finalidade', 'Investimento no exterior'],
      ['Data', dateTime(r.at)],
      ['CPF', maskCpf(s.user.cpf)],
      ['Nº do comprovante', r.no],
    ];
    return `<main class="screen rcpt">
      ${statusBar()}
      <div class="body">
        <img class="success" src="figma/confirmado-72.svg" width="72" height="72" alt="">
        <h1 class="t24">Investimento concluído!</h1>
        ${r.secs != null ? `<p class="done-pill">Feito em ${r.secs} s</p>` : ''}
        <section class="card" aria-label="Comprovante">
          <p class="have">Você agora tem</p>
          <p>${quotas(r.quotas)}</p>
          <div class="dash" aria-hidden="true"></div>
          <dl>${rows.map(([k, v, b]) => detail(k, v, b)).join('')}</dl>
          <p class="sr-only">Fundo: ${fund(r.fund).name}</p>
        </section>
        <a class="pub" href="#/em-breve?t=Registro público">Ver registro público da operação ↗</a>
      </div>
      <div class="cta">
        <a class="btn pri" href="#/cotas">Ver minhas cotas</a>
        <button class="btn txt" id="share">Compartilhar comprovante (PDF)</button>
      </div>
    </main>`;
  },
  mount(root, state) {
    root.querySelector('#share').addEventListener('click', async () => {
      const r = state.lastReceipt;
      const text = `Comprovante Uirapurus ${r.no}: ${quotas(r.quotas)} do ${fund(r.fund).name} por ${money(r.amount)} em ${dateTime(r.at)}.`;
      if (navigator.share) { try { await navigator.share({ title: 'Comprovante Uirapurus', text }); } catch {} }
      else window.print(); // "Salvar como PDF" no diálogo de impressão
    });
  },
};
