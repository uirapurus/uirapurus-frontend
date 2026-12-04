import { header, note, esc } from '../ui.js';

const mask = {
  cpf: (v) => v.replace(/\D/g, '').slice(0, 11).replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2'),
  date: (v) => v.replace(/\D/g, '').slice(0, 8).replace(/(\d{2})(\d)/, '$1/$2').replace(/(\d{2})(\d)/, '$1/$2'),
  phone: (v) => v.replace(/\D/g, '').slice(0, 11).replace(/^(\d{2})(\d)/, '($1) $2').replace(/(\d{5})(\d{1,4})$/, '$1-$2'),
};

function validCpf(cpf) {
  const d = cpf.replace(/\D/g, '');
  if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false;
  const dv = (n) => { let s = 0; for (let i = 0; i < n; i++) s += +d[i] * (n + 1 - i); const r = (s * 10) % 11; return r === 10 ? 0 : r; };
  return dv(9) === +d[9] && dv(10) === +d[10];
}

const field = (id, label, attrs, value = '', half = false) => `<div class="field${half ? ' half' : ''}">
  <label for="${id}">${label}</label>
  <input id="${id}" name="${id}" value="${esc(value)}" ${attrs} aria-describedby="${id}-err">
  <p class="err" id="${id}-err" aria-live="polite"></p></div>`;

// 01.1 · Cadastro
export default {
  title: 'Crie sua conta',
  render: (s) => `<main class="screen">
    ${header({ back: '/' })}
    <div class="pad">
      <h1>Crie sua conta</h1>
      <p class="muted">Só o essencial para começar a investir.</p>
      <form id="f" class="form" novalidate>
        ${field('name', 'Nome completo', 'autocomplete="name" required', s.user.name)}
        ${field('cpf', 'CPF', 'inputmode="numeric" autocomplete="off" placeholder="000.000.000-00" required', s.user.cpf)}
        <div class="field-row">
          ${field('birth', 'Data de nascimento', 'inputmode="numeric" autocomplete="bday" placeholder="dd/mm/aaaa" required', '', true)}
          ${field('phone', 'Celular', 'type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="(00) 00000-0000" required', '', true)}
        </div>
        ${field('email', 'E-mail', 'type="email" autocomplete="email" required', s.user.email)}
        ${note('Seu CPF garante', 'que as cotas fiquem registradas no seu nome.', 'shield')}
        <label class="check"><input type="checkbox" id="terms" required><span>Li e aceito os <a class="link" href="#/em-breve?t=Termos de uso">Termos de uso</a> e a <a class="link" href="#/em-breve?t=Política de privacidade">Política de privacidade</a>.</span></label>
        <p class="err" id="terms-err" aria-live="polite"></p>
        <div class="cta"><button class="btn primary" type="submit">Criar conta</button></div>
      </form>
    </div>
  </main>`,
  mount(root, state, _p, { go, save }) {
    const f = root.querySelector('#f');
    for (const k of ['cpf', 'birth', 'phone']) {
      const m = mask[k === 'birth' ? 'date' : k];
      f[k].addEventListener('input', (e) => { e.target.value = m(e.target.value); });
    }
    const checks = {
      name: (v) => v.trim().split(/\s+/).length >= 2 || 'Digite nome e sobrenome.',
      cpf: (v) => validCpf(v) || 'CPF inválido. Confira os números.',
      birth: (v) => /^\d{2}\/\d{2}\/\d{4}$/.test(v) || 'Use o formato dd/mm/aaaa.',
      phone: (v) => v.replace(/\D/g, '').length >= 10 || 'Celular com DDD, por favor.',
      email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'E-mail inválido.',
    };
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      let first = null;
      for (const [k, fn] of Object.entries(checks)) {
        const r = fn(f[k].value);
        const msg = r === true ? '' : r;
        f[k].setAttribute('aria-invalid', msg ? 'true' : 'false');
        root.querySelector(`#${k}-err`).textContent = msg;
        if (msg && !first) first = f[k];
      }
      const terms = f.terms.checked;
      root.querySelector('#terms-err').textContent = terms ? '' : 'Aceite os termos para continuar.';
      if (!terms && !first) first = f.terms;
      if (first) return first.focus();
      state.user = { name: f.name.value.trim(), email: f.email.value.trim(), cpf: f.cpf.value };
      save();
      go('/codigo');
    });
  },
};
