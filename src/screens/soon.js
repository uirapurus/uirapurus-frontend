import { statusBar, island, header, fig, esc } from '../ui.js';
import { reset } from '../state.js';

// Telas fora do escopo desta entrega (Simular, Metas, Extrato…) — placeholder honesto.
export const soon = {
  title: 'Em breve',
  render(_s, params) {
    const tab = location.hash.startsWith('#/simular');
    const t = tab ? 'Simular' : params.get('t') || 'Em breve';
    return `<main class="screen">
      ${statusBar()}${tab ? '' : header({ title: '' })}
      <div class="body soon${tab ? ' top' : ''}">
        ${fig('icone-relogio')}
        <h1 class="t24">${esc(t)}</h1>
        <p class="sub">Esta tela faz parte do protótipo e entra na próxima entrega do front-end.</p>
        <a class="btn sec" href="#/inicio">Voltar ao início</a>
        ${tab ? '<div class="spacer-island"></div>' : ''}
      </div>
      ${tab ? island('simular') : ''}
    </main>`;
  },
};

export const menu = {
  title: 'Menu',
  render: (s) => `<main class="screen">
    ${statusBar()}
    <div class="body top">
      <h1 class="t26">Menu</h1>
      <div class="row-card" style="margin-top:24px"><span class="lina-av" style="--s:48px;color:var(--nevoa)" aria-hidden="true">${esc(s.user.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase())}</span>
        <div><p class="fi-name">${esc(s.user.name)}</p><p class="fi-sub">${esc(s.user.email)}</p></div></div>
      <ul class="list menu-list">
        ${['Atualizar cadastro', 'Alterar e-mail', 'Acessibilidade', 'Excluir conta'].map((l) =>
          `<li><a href="#/em-breve?t=${encodeURIComponent(l)}"><span>${l}</span>${fig('seta')}</a></li>`).join('')}
      </ul>
      <button class="btn sec" id="reset" style="margin-top:24px">Reiniciar demonstração</button>
      <a class="btn txt" href="#/">Sair</a>
      <div class="spacer-island"></div>
    </div>
    ${island('menu')}
  </main>`,
  mount(root, _s, _p, { go }) {
    root.querySelector('#reset').addEventListener('click', () => {
      if (confirm('Apagar os dados da demonstração e começar do zero?')) { reset(); go('/', true); }
    });
  },
};
