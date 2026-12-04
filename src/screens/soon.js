import { island, header, icon, esc } from '../ui.js';
import { reset } from '../state.js';

// Telas fora do escopo desta entrega (Simular, Menu, Extrato…) — placeholder honesto.
export const soon = {
  title: 'Em breve',
  render(_s, params) {
    const tab = location.hash.startsWith('#/simular') ? 'simular' : null;
    const t = tab ? 'Simular' : params.get('t') || 'Em breve';
    return `<main class="screen${tab ? ' tabbed' : ''}">
      ${tab ? '' : header({ title: '' })}
      <div class="pad grow center-col top-space">
        <span class="circle-ico">${icon('clock', 28)}</span>
        <h1>${esc(t)}</h1>
        <p class="muted center">Esta tela faz parte do wireflow e entra na próxima entrega do front-end.</p>
        <a class="btn line" href="#/inicio">Voltar ao início</a>
      </div>
      ${tab ? island(tab) : ''}
    </main>`;
  },
};

export const menu = {
  title: 'Menu',
  render: (s) => `<main class="screen tabbed soft">
    <div class="pad">
      <h1>Menu</h1>
      <div class="card profile"><span class="avatar dark" aria-hidden="true">${esc(s.user.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase())}</span>
        <div><p class="strong">${esc(s.user.name)}</p><p class="muted small">${esc(s.user.email)}</p></div></div>
      <ul class="list menu-list">
        ${['Atualizar cadastro', 'Alterar e-mail', 'Acessibilidade', 'Ajuda e atendimento', 'Termos e privacidade'].map((l) =>
          `<li><a class="card item" href="#/em-breve?t=${encodeURIComponent(l)}"><span>${l}</span>${icon('chev', 20)}</a></li>`).join('')}
      </ul>
      <button class="btn line" id="reset">${icon('refresh', 20)} Reiniciar demonstração</button>
      <a class="btn text" href="#/">Sair</a>
    </div>
    ${island('menu')}
  </main>`,
  mount(root, _s, _p, { go }) {
    root.querySelector('#reset').addEventListener('click', () => {
      if (confirm('Apagar os dados da demonstração e começar do zero?')) { reset(); go('/', true); }
    });
  },
};
