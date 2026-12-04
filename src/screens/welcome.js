import '../css/entrada.css';
import { statusBar, spinner } from '../ui.js';

// 01 · Boas-vindas (Figma 65:6904)
export default {
  title: 'Boas-vindas',
  render: () => `<main class="screen welcome">
    ${statusBar(true)}
    <h1>Invista no mundo<br>com a facilidade<br>do Pix.</h1>
    <div class="cta">
      <button class="btn pri" id="entrar">Entrar</button>
      <a class="btn sec" href="#/cadastro">Cadastro com e-mail</a>
    </div>
  </main>`,
  mount(root, _s, _p, { go }) {
    const b = root.querySelector('#entrar');
    b.addEventListener('click', () => {
      b.disabled = true;
      b.innerHTML = `${spinner(20)}Entrando…`;
      setTimeout(() => go('/inicio'), 500); // Face ID pula a tela 02
    });
  },
};
