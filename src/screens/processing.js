import '../css/compra.css';
import { statusBar, lina, spinner, fig, checkIcon, toast } from '../ui.js';
import { settle, fund, methodLabel } from '../state.js';
import { money } from '../format.js';

const hhmm = (d) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

// 10 · Processando (Figma 65:7571) — ponto crítico de ansiedade: cada etapa + tempo real.
// Demo do E3 (atraso na rede): abra #/processando?lento=1 ou toque na faixa "Tempo até aqui"
// (no Figma ela é um link). Sem isso, o caminho feliz segue direto para o 11 em ~3 s.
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
        <a class="timer" href="#/atraso" id="slow">${fig('icone-relogio')}<span>Tempo até aqui: <span id="secs">0 s</span></span></a>
        ${lina('Por que leva alguns segundos?', 'Registramos as cotas no seu CPF.')}
      </div>
    </main>`;
  },
  mount(root, state, params, { go }) {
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
    let timers;
    const slow = () => { timers.forEach(clearTimeout); go('/atraso', true); };
    root.querySelector('#slow').addEventListener('click', (e) => { e.preventDefault(); if (state.order.status !== 'paid') slow(); });
    timers = params?.get?.('lento')
      ? [setTimeout(slow, 2400)]
      : [
        setTimeout(() => { set(2); settle(); show(); }, 1800),
        setTimeout(() => set(3), 2300),
        setTimeout(() => go('/comprovante', true), 2900),
      ];
    return () => { clearInterval(iv); timers.forEach(clearTimeout); };
  },
};

// E3 · Atraso na rede (Figma 65:7213) — o pagamento entrou, o registro das cotas demora;
// quando o registro termina, segue sozinho para o 11 · Comprovante.
export const atraso = {
  title: 'Seu dinheiro está seguro',
  guard: (s) => (s.order.status === 'paid' ? '/comprovante' : null),
  render: (s) => `<main class="screen slow">
    ${statusBar()}
    <div class="body">
      <div class="clock" aria-hidden="true">${fig('relogio-aro-40', '', 'ring')}${fig('relogio-ponteiros', '', 'hands')}</div>
      <h1 class="t24">Seu dinheiro está seguro</h1>
      <p class="sub">Recebemos seu pagamento, mas o registro<br>das cotas está demorando mais que o normal.</p>
      <ul class="slow-card" aria-live="polite">
        <li class="done"><span class="ico-box">${fig('confirmado-20')}</span><span>Pagamento de ${money(s.order.amount)} recebido</span></li>
        <li class="now" id="reg"><span class="ico-box">${fig('etapa-andamento-20')}</span><span>Cotas: registro em andamento</span></li>
        <li class="todo"><span class="ico-box">${fig('etapa-pendente-20')}</span><span>Avisaremos por e-mail</span></li>
      </ul>
      <p class="again">Você não precisa pagar de novo.</p>
    </div>
    <div class="cta"><button class="btn pri" id="ok">Entendi</button></div>
  </main>`,
  mount(root, state, _p, { go, animate }) {
    const reg = root.querySelector('#reg');
    const timers = [];
    // o registro termina depois de alguns segundos: o círculo vira ✓ e seguimos para o comprovante
    timers.push(setTimeout(() => {
      settle();
      reg.className = 'done';
      reg.querySelector('.ico-box').innerHTML = fig('confirmado-20');
      reg.querySelector('span:last-child').textContent = 'Cotas registradas';
      timers.push(setTimeout(() => go('/comprovante', true), animate ? 1100 : 300));
    }, 4600));
    root.querySelector('#ok').addEventListener('click', () => {
      timers.forEach(clearTimeout);
      settle(); // na demo o registro conclui em segundo plano
      toast('Avisaremos por e-mail quando as cotas forem registradas.');
      go('/inicio', true);
    });
    return () => timers.forEach(clearTimeout);
  },
};
