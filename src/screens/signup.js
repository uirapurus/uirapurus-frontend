import '../css/entrada.css';
import { statusBar, header, aviso, fig, esc, replay } from '../ui.js';

const mask = {
  cpf: (v) => v.replace(/\D/g, '').slice(0, 11).replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2'),
  birth: (v) => v.replace(/\D/g, '').slice(0, 8).replace(/(\d{2})(\d)/, '$1/$2').replace(/(\d{2})(\d)/, '$1/$2'),
  phone: (v) => v.replace(/\D/g, '').slice(0, 11).replace(/^(\d{2})(\d)/, '($1) $2').replace(/(\d{5})(\d{1,4})$/, '$1-$2'),
};

function validCpf(cpf) {
  const d = cpf.replace(/\D/g, '');
  if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false;
  const dv = (n) => { let s = 0; for (let i = 0; i < n; i++) s += +d[i] * (n + 1 - i); const r = (s * 10) % 11; return r === 10 ? 0 : r; };
  return dv(9) === +d[9] && dv(10) === +d[10];
}

const field = (id, label, attrs, value = '') => `<div class="field">
  <label for="${id}">${label}</label>
  <div class="box"><input id="${id}" name="${id}" value="${esc(value)}" placeholder=" " ${attrs} aria-describedby="${id}-err">${id === 'cpf' ? fig('validado-2', '', 'ok') : ''}</div>
  <p class="err" id="${id}-err" aria-live="polite"></p></div>`;

// 01.1 · Cadastro (Figma 65:6930)
export default {
  title: 'Crie sua conta',
  render: (s) => `<main class="screen signup">
    ${statusBar()}${header({ back: '/' })}
    <form id="f" class="form" novalidate>
      <div class="body">
        <h1 class="t24">Crie sua conta</h1>
        <p class="sub">Só o essencial para começar a investir.</p>
        <div class="fields">
          ${field('name', 'Nome completo', 'autocomplete="name" required', s.user.name)}
          ${field('cpf', 'CPF', 'inputmode="numeric" autocomplete="off" required', s.user.cpf)}
          <div class="row2">
            ${field('birth', 'Data de nascimento', 'inputmode="numeric" autocomplete="bday" required', s.user.birth || '14/03/1971')}
            ${field('phone', 'Celular', 'type="tel" inputmode="numeric" autocomplete="tel-national" required', s.user.phone || '(19) 99876-5432')}
          </div>
          ${field('email', 'E-mail', 'type="email" autocomplete="email" required', s.user.email)}
        </div>
        ${aviso('escudo', 'Seu CPF garante que as cotas', 'fiquem registradas no seu nome.')}
        <label class="check"><input type="checkbox" id="terms" checked><span>Li e aceito os <a href="#/em-breve?t=Termos de uso">Termos de uso</a> e a<br><a href="#/em-breve?t=Política de privacidade">Política de privacidade</a>.</span></label>
        <p class="err" id="terms-err" aria-live="polite"></p>
      </div>
      <div class="cta"><button class="btn pri" type="submit">Criar conta</button></div>
    </form>
  </main>`,
  mount(root, state, _p, { go, save }) {
    const f = root.querySelector('#f');
    const ok = root.querySelector('.ok');
    const paintCpf = () => { ok.hidden = !validCpf(f.cpf.value); };
    for (const k of ['cpf', 'birth', 'phone']) f[k].addEventListener('input', (e) => { e.target.value = mask[k](e.target.value); if (k === 'cpf') paintCpf(); });
    paintCpf();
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
        if (msg) { replay(f[k].closest('.box'), 'shake'); if (!first) first = f[k]; }
      }
      root.querySelector('#terms-err').textContent = f.terms.checked ? '' : 'Aceite os termos para continuar.';
      if (!f.terms.checked && !first) first = f.terms;
      if (first) return first.focus();
      state.user = { name: f.name.value.trim(), email: f.email.value.trim(), cpf: f.cpf.value, birth: f.birth.value, phone: f.phone.value };
      save();
      go('/codigo');
    });
  },
};
