import { statusBar, lina, spinner, fig, checkIcon } from '../ui.js';
import { settle, fund, methodLabel } from '../state.js';
import { money } from '../format.js';

const hhmm = (d) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

// 10 · Processando (Figma 65:7571) — ponto crítico de ansiedade: cada etapa + tempo real
export default {
  title: 'Processando',
  guard: (s) => (s.order.status === 'paid' ? '/comprovante' : null),
  render: (s) => {
    const o = s.order;
    const steps = [
      ['Pagamento recebido', `${money(o.amount)} via ${methodLabel(o.method)} · ${hhmm(new Date())}`],
      ['Registrando suas cotas', 'Leva menos de 1 minuto'],
      ['Comprovante pronto', `${fund(o.fund).name}`],
    ];
    return `<main class="screen proc">
      ${statusBar()}
      <div class="body">
        <h1 class="t28">Quase lá!</h1>
        <p>Seu investimento está sendo concluído.</p>
        <ol class="steps" aria-live="polite">${steps.map(([t, d], i) => `<li data-i="${i}"><span class="ic"></span><div><p class="t">${t}</p><p class="s">${d}</p></div></li>`).join('')}</ol>
        <p class="timer">${fig('icone-relogio')}<span>Tempo até aqui: <b id="secs">0 s</b></span></p>
        ${lina('Por que leva alguns segundos?', 'Registramos as cotas no seu CPF.')}
      </div>
    </main>`;
  },
  mount(root, state, _p, { go }) {
    const lis = [...root.querySelectorAll('.steps li')];
    const secs = root.querySelector('#secs');
    const t0 = state.order.startedAt || Date.now();
    const show = () => { secs.textContent = `${Math.max(1, Math.round((Date.now() - t0) / 1000))} s`; };
    const set = (n) => lis.forEach((li, i) => {
      const st = i < n ? 'done' : i === n ? 'active' : 'todo';
      if (li.className !== st) { // só mexe no que mudou, para a animação de cada etapa tocar uma vez
        li.className = st;
        li.querySelector('.ic').innerHTML = st === 'done' ? checkIcon(32) : st === 'active' ? spinner(26) : fig('etapa-pendente');
      }
      // a descrição só aparece em etapas já iniciadas, como no Figma
      li.querySelector('.s').hidden = i > n || (i === 2 && n < 3);
    });
    show(); set(1);
    const iv = setInterval(show, 250);
    const timers = [
      setTimeout(() => { set(2); settle(); show(); }, 1800),
      setTimeout(() => set(3), 2300),
      setTimeout(() => go('/comprovante', true), 2900),
    ];
    return () => { clearInterval(iv); timers.forEach(clearTimeout); };
  },
};
