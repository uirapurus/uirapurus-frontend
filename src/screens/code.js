import '../css/entrada.css';
import { statusBar, header, lina, fig, esc, replay, toast } from '../ui.js';

// 02 · Código do e-mail (Figma 65:6995)
export default {
  title: 'Confira seu e-mail',
  render: (s) => `<main class="screen code">
    ${statusBar()}${header({ back: '/cadastro' })}
    <div class="body">
      <span class="mail-ico">${fig('circulo-email')}${fig('email')}</span>
      <h1 class="t24">Confira seu e-mail</h1>
      <p class="sent"><span class="op7">Enviamos um código para</span><br><strong>${esc(s.user.email)}</strong></p>
      <div class="otp">
        <input id="otp" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-label="Código de 6 dígitos (na demo, qualquer código serve)">
        <div class="otp-boxes" aria-hidden="true">${'<span></span>'.repeat(6)}</div>
      </div>
      <button type="button" class="resend" id="resend" disabled>Reenviar código em 0:30</button>
      ${lina('Não chegou o código?', 'Olhe o spam ou espere para reenviar.')}
    </div>
    <div class="cta"><button class="btn pri" id="go">Continuar</button></div>
  </main>`,
  mount(root, _s, _p, { go }) {
    const input = root.querySelector('#otp');
    const boxes = [...root.querySelectorAll('.otp-boxes span')];
    const btn = root.querySelector('#go');
    let prev = 0;
    const paint = () => {
      const v = input.value;
      const focused = document.activeElement === input;
      boxes.forEach((b, i) => { b.textContent = v[i] || ''; b.classList.toggle('active', focused && i === Math.min(v.length, 5)); });
      if (v.length > prev) replay(boxes[v.length - 1], 'typed');
      prev = v.length;
    };
    let auto = 0;
    input.addEventListener('input', () => {
      input.value = input.value.replace(/\D/g, '').slice(0, 6);
      paint();
      clearTimeout(auto);
      if (input.value.length === 6) auto = setTimeout(() => go('/inicio'), 250);
    });
    input.addEventListener('focus', paint);
    input.addEventListener('blur', paint);
    // Figma mostra "Continuar" sempre ativo: com código incompleto, as caixas tremem e o campo volta ao foco
    btn.addEventListener('click', () => {
      if (input.value.length === 6) return go('/inicio');
      replay(root.querySelector('.otp-boxes'), 'shake');
      input.focus({ preventScroll: true });
    });
    // o roteador foca o <h1> depois do mount — o campo recebe o foco logo em seguida
    const f = requestAnimationFrame(() => { input.focus({ preventScroll: true }); paint(); });
    paint();

    const resend = root.querySelector('#resend');
    let t = 0;
    const countdown = () => {
      let left = 30;
      resend.disabled = true;
      resend.textContent = 'Reenviar código em 0:30';
      clearInterval(t);
      t = setInterval(() => {
        left--;
        if (left <= 0) { clearInterval(t); resend.disabled = false; resend.textContent = 'Reenviar código'; }
        else resend.textContent = `Reenviar código em 0:${String(left).padStart(2, '0')}`;
      }, 1000);
    };
    countdown();
    resend.addEventListener('click', () => { toast('Enviamos um novo código'); countdown(); input.focus({ preventScroll: true }); });
    return () => { clearInterval(t); clearTimeout(auto); cancelAnimationFrame(f); };
  },
};
