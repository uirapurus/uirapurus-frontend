import { icon, lina } from '../ui.js';
import { settle } from '../state.js';

const STEPS = ['Pagamento recebido', 'Registrando suas cotas', 'Comprovante pronto'];

// 10 · Processando — ponto crítico de ansiedade: mostra cada etapa e o tempo.
export default {
  title: 'Processando',
  guard: (s) => (s.order.status === 'paid' ? '/comprovante' : null),
  render: () => `<main class="screen">
    <div class="pad grow top-space">
      <h1 class="display sm">Quase lá!</h1>
      <p class="muted">Seu investimento está sendo concluído.</p>
      <ol class="steps" aria-live="polite">${STEPS.map((l, i) => `<li data-i="${i}"><span class="dot" aria-hidden="true"></span><span class="lbl">${l}</span></li>`).join('')}</ol>
      <p class="timer">${icon('clock', 20)} Tempo até aqui: <strong id="secs">0 s</strong></p>
      ${lina('Suas cotas são registradas no seu CPF. Se algo atrasar, a gente avisa aqui mesmo — você não precisa pagar de novo.')}
    </div>
  </main>`,
  mount(root, state, _p, { go }) {
    const lis = [...root.querySelectorAll('.steps li')];
    const secs = root.querySelector('#secs');
    const t0 = state.order.startedAt || Date.now();
    const show = () => { secs.textContent = `${Math.max(1, Math.round((Date.now() - t0) / 1000))} s`; };
    const set = (n) => lis.forEach((li, i) => {
      li.className = i < n ? 'done' : i === n ? 'active' : '';
      li.querySelector('.dot').innerHTML = i < n ? icon('check', 16) : '';
    });
    show(); set(0);
    const iv = setInterval(show, 250);
    const timers = [
      setTimeout(() => set(1), 600),
      setTimeout(() => set(2), 1500),
      setTimeout(() => { set(3); settle(); show(); }, 2300),
      setTimeout(() => go('/comprovante', true), 2900),
    ];
    return () => { clearInterval(iv); timers.forEach(clearTimeout); };
  },
};
