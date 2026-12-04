import { statusBar, header, lina, fig, esc, replay } from '../ui.js';

// 02 · Código do e-mail (Figma 65:6995)
export default {
  title: 'Confira seu e-mail',
  render: (s) => `<main class="screen">
    ${statusBar()}${header({ back: '/cadastro' })}
    <div class="body">
      <span class="mail-ico" style="margin-top:24px">${fig('circulo-email')}${fig('email')}</span>
      <h1 class="t24" style="margin-top:24px">Confira seu e-mail</h1>
      <p style="margin-top:8px;font-size:15px;line-height:22px"><span class="op7">Enviamos um código para</span><br><strong style="font-weight:600">${esc(s.user.email)}</strong></p>
      <div class="otp" style="margin-top:24px">
        <input id="otp" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-label="Código de 6 dígitos (na demo, qualquer código serve)">
        <div class="otp-boxes" aria-hidden="true">${'<span></span>'.repeat(6)}</div>
      </div>
      <button class="resend" id="resend" disabled style="margin-top:16px">Reenviar código em 0:30</button>
      <div style="margin-top:32px">${lina('Não chegou o código?', 'Olhe o spam ou espere para reenviar.')}</div>
    </div>
    <div class="cta"><button class="btn pri" id="go" disabled>Continuar</button></div>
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
      btn.disabled = v.length !== 6;
    };
    input.addEventListener('input', () => {
      input.value = input.value.replace(/\D/g, '').slice(0, 6);
      paint();
      if (input.value.length === 6) setTimeout(() => go('/inicio'), 250);
    });
    input.addEventListener('focus', paint);
    input.addEventListener('blur', paint);
    btn.addEventListener('click', () => go('/inicio'));
    input.focus({ preventScroll: true });
    paint();

    const resend = root.querySelector('#resend');
    let left = 30;
    const t = setInterval(() => {
      left--;
      if (left <= 0) { clearInterval(t); resend.disabled = false; resend.textContent = 'Reenviar código'; }
      else resend.textContent = `Reenviar código em 0:${String(left).padStart(2, '0')}`;
    }, 1000);
    resend.addEventListener('click', () => { resend.disabled = true; resend.textContent = 'Código reenviado ✓'; });
    return () => clearInterval(t);
  },
};
