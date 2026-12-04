import { icon, logo } from '../ui.js';

// 01 · Boas-vindas
export default {
  title: 'Boas-vindas',
  render: () => `<main class="screen welcome">
    <div class="brand">${logo(36)}<span class="wordmark">uirapurus</span></div>
    <div class="hero-art" aria-hidden="true">
      <span class="bar b1"></span><span class="bar b2"></span><span class="bar b3"></span>
      <img src="img/logo-lg.webp" width="240" height="200" alt="" decoding="async" fetchpriority="high">
    </div>
    <h1 class="display">Invista no mundo com a facilidade do Pix.</h1>
    <p class="lead">Fundos no exterior a partir de R$&nbsp;100. Do Pix à cota em menos de 60&nbsp;segundos.</p>
    <p class="muted small row-ico">${icon('lock', 16)} Ambiente seguro · dados fictícios</p>
    <div class="cta">
      <button class="btn primary" id="faceid">${icon('faceid', 22)} Entrar com Face ID</button>
      <button class="btn line" data-go="/codigo">Entrar com e-mail</button>
      <p class="center">Primeira vez aqui? <a class="link" href="#/cadastro">Criar conta</a></p>
    </div>
  </main>`,
  mount(root, state, _p, { go }) {
    const b = root.querySelector('#faceid');
    b.addEventListener('click', () => {
      b.disabled = true;
      b.innerHTML = `<span class="spinner sm" aria-hidden="true"></span> Reconhecendo…`;
      setTimeout(() => go('/inicio'), 700);
    });
  },
};
