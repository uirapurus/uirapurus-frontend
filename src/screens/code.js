import { header, icon, lina, esc } from '../ui.js';

// 02 · Código do e-mail
export default {
  title: 'Confira seu e-mail',
  render: (s) => `<main class="screen">
    ${header({ back: '/' })}
    <div class="pad">
      <span class="circle-ico">${icon('mail', 26)}</span>
      <h1>Confira seu e-mail</h1>
      <p class="muted">Enviamos um código de 6 dígitos para<br><strong class="ink">${esc(s.user.email)}</strong></p>
      <div class="otp">
        <input id="otp" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="\\d{6}" aria-label="Código de 6 dígitos" aria-describedby="otp-hint">
        <div class="otp-boxes" aria-hidden="true">${'<span></span>'.repeat(6)}</div>
      </div>
      <p class="muted small" id="otp-hint">Na demonstração, qualquer código de 6 dígitos funciona.</p>
      <button class="btn text" id="resend" disabled>Reenviar código em 0:30</button>
      ${lina('Enquanto você confirma, já estamos preparando sua carteira de investimentos.')}
    </div>
    <div class="cta"><button class="btn primary" id="go" disabled>Continuar</button></div>
  </main>`,
  mount(root, _s, _p, { go }) {
    const input = root.querySelector('#otp');
    const boxes = [...root.querySelectorAll('.otp-boxes span')];
    const btn = root.querySelector('#go');
    const paint = () => {
      const v = input.value;
      boxes.forEach((b, i) => {
        b.textContent = v[i] || '';
        b.classList.toggle('active', i === Math.min(v.length, 5) && document.activeElement === input);
      });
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
