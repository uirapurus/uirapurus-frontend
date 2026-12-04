import { icon } from '../ui.js';
import { fund, FX, methodLabel } from '../state.js';
import { money, quotas, dateTime, maskCpf } from '../format.js';

// 11 · Comprovante
export default {
  title: 'Comprovante',
  guard: (s) => (s.lastReceipt ? null : '/inicio'),
  render(s) {
    const r = s.lastReceipt, f = fund(r.fund);
    const rows = [
      ['Você pagou', `${money(r.amount)} · ${methodLabel(r.method)}`],
      ['Fundo', f.name],
      ['Câmbio usado', `US$ 1 = ${money(FX)}`],
      ['Taxas e impostos', money(0)],
      ['Finalidade', 'Investimento no exterior'],
      ['Data', dateTime(r.at)],
      ['CPF', maskCpf(s.user.cpf)],
      ['Comprovante nº', r.no],
    ];
    const fast = r.secs != null && r.secs <= 60;
    return `<main class="screen receipt">
      <div class="pad grow center-col">
        <span class="success" aria-hidden="true">${icon('check', 40)}</span>
        <h1>Investimento concluído!</h1>
        ${r.secs != null ? `<p class="pill ${fast ? 'ok' : ''}">${icon('clock', 16)} Feito em ${r.secs} s${fast ? ' · menos de 1 minuto' : ''}</p>` : ''}
        <section class="card full" aria-label="Comprovante">
          <p class="muted small">Você agora tem</p>
          <p class="big-value sm left">${quotas(r.quotas)}</p>
          <hr class="dashed">
          <dl class="kvs">${rows.map(([k, v], i) => `<div class="kv${i ? '' : ' strong'}"><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
        </section>
        <a class="link" href="#/em-breve?t=Registro público">Ver registro público da operação ${icon('ext', 16)}</a>
      </div>
      <div class="cta">
        <a class="btn primary" href="#/cotas">Ver minhas cotas</a>
        <button class="btn text" id="share">${icon('share', 20)} Compartilhar comprovante</button>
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
