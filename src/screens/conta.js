import { statusBar, header, island, fig, esc, fundLogo } from '../ui.js';
import { reset, portfolio, addGoal, removeGoal, fund, save } from '../state.js';
import { money, shortDate } from '../format.js';

export const menu = {
  title: 'Menu',
  render: (s) => {
    const initials = (s.user.name || 'U').split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
    const items = [
      ['Atualizar cadastro', '/dados'],
      ['Alterar e-mail', '/email'],
      ['Acessibilidade', '/acessibilidade'],
      ['Excluir conta', '/excluir'],
    ];
    return `<main class="screen">
      ${statusBar()}
      <div class="body top">
        <h1 class="t26">Menu</h1>
        <div class="row-card" style="margin-top:24px">
          <span class="lina-av" style="--s:48px;color:var(--nevoa)" aria-hidden="true">${esc(initials)}</span>
          <div><p class="fi-name">${esc(s.user.name)}</p><p class="fi-sub">${esc(s.user.email)}</p></div>
        </div>
        <ul class="list menu-list">
          ${items.map(([l, to]) => `<li><a href="#${to}"><span>${l}</span>${fig('seta')}</a></li>`).join('')}
        </ul>
        <button class="btn sec" id="reset" style="margin-top:24px">Reiniciar demonstração</button>
        <a class="btn txt" href="#/">Sair</a>
        <div class="spacer-island"></div>
      </div>
      ${island('menu')}
    </main>`;
  },
  mount(root, _s, _p, { go }) {
    root.querySelector('#reset').addEventListener('click', () => {
      if (confirm('Apagar os dados da demonstração e começar do zero?')) { reset(); go('/', true); }
    });
  },
};

export const dados = {
  title: 'Cadastro',
  render(s) {
    const u = s.user;
    return `<main class="screen">
      ${statusBar()}
      ${header({ title: 'Atualizar cadastro', back: '/menu' })}
      <form class="form body" id="f" style="gap:16px;padding-top:8px">
        <label class="field"><span>Nome completo</span><input name="name" value="${esc(u.name)}" required /></label>
        <label class="field"><span>CPF</span><input name="cpf" value="${esc(u.cpf)}" readonly /></label>
        <label class="field"><span>Nascimento</span><input name="birth" value="${esc(u.birth || '')}" placeholder="DD/MM/AAAA" /></label>
        <label class="field"><span>Celular</span><input name="phone" value="${esc(u.phone || '')}" /></label>
        <button class="btn pri" type="submit">Salvar</button>
      </form>
    </main>`;
  },
  mount(root, state, _p, { go, save: persist }) {
    root.querySelector('#f').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      state.user = {
        ...state.user,
        name: String(fd.get('name') || '').trim(),
        birth: String(fd.get('birth') || '').trim(),
        phone: String(fd.get('phone') || '').trim(),
      };
      persist();
      go('/menu');
    });
  },
};

export const email = {
  title: 'E-mail',
  render(s) {
    return `<main class="screen">
      ${statusBar()}
      ${header({ title: 'Alterar e-mail', back: '/menu' })}
      <form class="form body" id="f" style="gap:16px;padding-top:8px">
        <p class="sub">Atual: <strong>${esc(s.user.email)}</strong></p>
        <label class="field"><span>Novo e-mail</span><input name="email" type="email" required placeholder="voce@email.com" /></label>
        <button class="btn pri" type="submit">Continuar</button>
        <p class="note12">Na demonstração o código de verificação aceita qualquer 6 dígitos.</p>
      </form>
    </main>`;
  },
  mount(root, state, _p, { go, save: persist }) {
    root.querySelector('#f').addEventListener('submit', (e) => {
      e.preventDefault();
      const v = String(new FormData(e.target).get('email') || '').trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return;
      state.user.email = v;
      persist();
      go('/menu');
    });
  },
};

export const a11y = {
  title: 'Acessibilidade',
  render(s) {
    const a = s.a11y || { text: 'system', contrast: false, reduce: false };
    return `<main class="screen">
      ${statusBar()}
      ${header({ title: 'Acessibilidade', back: '/menu' })}
      <div class="body">
        <h2 class="h15" style="margin-top:16px">Tamanho do texto</h2>
        <div class="chips" id="text" style="margin-top:8px">
          ${[['system','Padrão'],['sm','Menor'],['md','Maior'],['lg','Grande']].map(([k,l]) =>
            `<button class="chip${a.text === k ? ' on' : ''}" data-t="${k}">${l}</button>`).join('')}
        </div>
        <ul class="list" style="margin-top:24px">
          <li><button class="row-card" type="button" id="contrast" style="width:100%">
            <div><p class="fi-name">Mais contraste</p><p class="fi-sub">${a.contrast ? 'Ligado' : 'Desligado'}</p></div>
          </button></li>
          <li><button class="row-card" type="button" id="reduce" style="width:100%">
            <div><p class="fi-name">Reduzir movimento</p><p class="fi-sub">${a.reduce ? 'Ligado' : 'Desligado'}</p></div>
          </button></li>
        </ul>
      </div>
    </main>`;
  },
  mount(root, state, _p, { save: persist, rerender }) {
    if (!state.a11y) state.a11y = { text: 'system', contrast: false, reduce: false };
    root.querySelector('#text').addEventListener('click', (e) => {
      const b = e.target.closest('[data-t]');
      if (!b) return;
      state.a11y.text = b.dataset.t;
      persist();
      applyA11y(state);
      rerender();
    });
    root.querySelector('#contrast').addEventListener('click', () => {
      state.a11y.contrast = !state.a11y.contrast;
      persist();
      applyA11y(state);
      rerender();
    });
    root.querySelector('#reduce').addEventListener('click', () => {
      state.a11y.reduce = !state.a11y.reduce;
      persist();
      applyA11y(state);
      rerender();
    });
  },
};

export function applyA11y(s) {
  const a = s?.a11y || {};
  const app = document.querySelector('.app');
  if (!app) return;
  if (a.text && a.text !== 'system') app.dataset.text = a.text;
  else delete app.dataset.text;
  if (a.contrast) app.dataset.contrast = '1';
  else delete app.dataset.contrast;
  if (a.reduce) document.documentElement.dataset.reduce = '1';
  else delete document.documentElement.dataset.reduce;
}

export const excluir = {
  title: 'Excluir conta',
  render() {
    return `<main class="screen">
      ${statusBar()}
      ${header({ title: 'Excluir conta', back: '/menu' })}
      <div class="body">
        <h1 class="t24" style="margin-top:16px">Tem certeza?</h1>
        <p class="sub" style="margin-top:8px">Na demonstração isso apaga os dados deste aparelho e volta à tela inicial. Não há cobrança real.</p>
        <label class="field" style="margin-top:24px"><span>Digite EXCLUIR para confirmar</span>
          <input id="confirm" autocomplete="off" /></label>
      </div>
      <div class="cta">
        <button class="btn pri" id="go" disabled style="background:var(--vermelho)">Excluir conta</button>
        <a class="btn txt" href="#/menu">Cancelar</a>
      </div>
    </main>`;
  },
  mount(root, _s, _p, { go }) {
    const input = root.querySelector('#confirm');
    const btn = root.querySelector('#go');
    input.addEventListener('input', () => { btn.disabled = input.value.trim().toUpperCase() !== 'EXCLUIR'; });
    btn.addEventListener('click', () => { reset(); go('/', true); });
  },
};

export const meta = {
  title: 'Metas',
  render(s) {
    const p = portfolio();
    const goals = s.goals || [];
    return `<main class="screen">
      ${statusBar()}
      ${header({ title: 'Metas', back: '/inicio' })}
      <div class="body">
        <p class="sub" style="margin-top:8px">Patrimônio atual: <strong>${money(p.value)}</strong></p>
        ${!goals.length
          ? `<p class="sub" style="margin-top:24px">Nenhuma meta ainda. Crie a primeira abaixo.</p>`
          : `<ul class="list" style="margin-top:16px">${goals.map((g) => {
              const pct = Math.min(100, Math.round((p.value / g.target) * 100));
              return `<li class="card" style="padding:14px">
                <div class="sec-row"><p class="fi-name">${esc(g.name)}</p>
                  <button type="button" class="btn txt" data-del="${g.id}" style="width:auto;padding:0">Remover</button></div>
                <p class="t24" style="margin-top:8px">${money(g.target)}</p>
                <p class="note12">Até ${esc(g.by)} · ${pct}% do caminho</p>
                <div style="height:8px;border-radius:4px;background:var(--neblina);margin-top:10px;overflow:hidden">
                  <i style="display:block;height:100%;width:${pct}%;background:var(--orvalho);border-radius:4px"></i>
                </div>
              </li>`;
            }).join('')}</ul>`}
        <h2 class="h15" style="margin-top:28px">Nova meta</h2>
        <form id="ng" class="form" style="gap:12px;margin-top:12px">
          <label class="field"><span>Nome</span><input name="name" required placeholder="Ex.: Reserva" /></label>
          <label class="field"><span>Valor (R$)</span><input name="target" inputmode="numeric" required placeholder="15000" /></label>
          <label class="field"><span>Até (AAAA-MM)</span><input name="by" required placeholder="2027-06" /></label>
          <button class="btn pri" type="submit">Salvar meta</button>
        </form>
      </div>
    </main>`;
  },
  mount(root, state, _p, { save: persist, rerender }) {
    root.querySelector('#ng').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const target = Number(String(fd.get('target')).replace(/\D/g, '')) || 0;
      if (target < 100) return;
      addGoal({ name: String(fd.get('name')).trim(), target, by: String(fd.get('by')).trim() });
      rerender();
    });
    root.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
      removeGoal(b.dataset.del);
      rerender();
    }));
  },
};

export const extrato = {
  title: 'Extrato',
  render(s) {
    const rows = s.tx || [];
    const groups = {};
    rows.forEach((t) => {
      const d = new Date(t.at);
      const key = d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }).toUpperCase();
      (groups[key] ||= []).push(t);
    });
    return `<main class="screen">
      ${statusBar()}
      ${header({ title: 'Extrato', back: '/inicio' })}
      <div class="body">
        ${!rows.length
          ? `<p class="sub" style="margin-top:24px">Sem movimentações ainda.</p>`
          : Object.entries(groups).map(([month, list]) => `
            <h2 class="h15" style="margin-top:20px">${esc(month)}</h2>
            <ul class="list">${list.map((t) => {
              const f = fund(t.fund);
              const sign = t.kind === 'redeem' ? '+' : '−';
              return `<li class="row-card mv">
                <span class="mv-ico">${t.kind === 'redeem' ? '↓' : '↑'}</span>
                <div><p class="t">${esc(t.label)}</p><p class="s">${f.short} · ${shortDate(t.at)}</p></div>
                <p class="v">${sign}${money(t.amount).replace('R$ ', '')}</p>
              </li>`;
            }).join('')}</ul>`).join('')}
      </div>
    </main>`;
  },
};

export const soon = {
  title: 'Em breve',
  render(_s, params) {
    const t = params.get('t') || 'Em breve';
    return `<main class="screen">
      ${statusBar()}
      ${header({ title: '', back: '/inicio' })}
      <div class="body soon">
        ${fig('icone-relogio')}
        <h1 class="t24">${esc(t)}</h1>
        <p class="sub">Esta tela ainda não faz parte desta entrega.</p>
        <a class="btn sec" href="#/inicio">Voltar ao início</a>
      </div>
    </main>`;
  },
};
