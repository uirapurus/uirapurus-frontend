// Componentes compartilhados: ícones (SVG inline, sem libs), cabeçalho, ilha de navegação.
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const P = {
  home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
  bars: 'M5 20v-8M12 20V5M19 20v-5M3 20h18',
  plus: 'M12 5v14M5 12h14',
  calc: 'M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01',
  menu: 'M4 6h16M4 12h16M4 18h16',
  back: 'M15 18l-6-6 6-6',
  chev: 'M9 18l6-6-6-6',
  close: 'M18 6 6 18M6 6l12 12',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  eyeOff: 'M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2',
  headset: 'M4 15v-3a8 8 0 0 1 16 0v3M4 15a2 2 0 0 0 2 2h1v-6H6a2 2 0 0 0-2 2zM20 15a2 2 0 0 1-2 2h-1v-6h1a2 2 0 0 1 2 2zM18 17v1a3 3 0 0 1-3 3h-3',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
  withdraw: 'M12 3v12M7 10l5 5 5-5M4 21h16',
  receipt: 'M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2zM9 8h6M9 12h6M9 16h3',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  book: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
  info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4',
  check: 'M20 6 9 17l-5-5',
  clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
  share: 'M12 3v13M7 8l5-5 5 5M5 14v6h14v-6',
  ext: 'M7 17 17 7M8 7h9v9',
  faceid: 'M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M9 9v1M15 9v1M12 9v4h-1M9 16a4 4 0 0 0 6 0',
  lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
  del: 'M21 5H9l-6 7 6 7h12zM17 9l-6 6M11 9l6 6',
  alert: 'M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
  refresh: 'M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5',
};
export const icon = (n, s = 24) => `<svg class="i" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;

export const logo = (h = 32) => `<img src="img/logo.webp" width="${Math.round(h * 1.2)}" height="${h}" alt="" decoding="async">`;

/** Cabeçalho com voltar/fechar, título e barra de progresso (etapa n de total). */
export function header({ title = '', back = '/inicio', close = false, step = 0, total = 4 } = {}) {
  const prog = step
    ? `<div class="progress" role="progressbar" aria-label="Etapa ${step} de ${total}" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${step}"><span style="width:${(step / total) * 100}%"></span></div>`
    : '';
  return `<header class="topbar">
    <button class="icon-btn" data-back="${back}" aria-label="${close ? 'Fechar' : 'Voltar'}">${icon(close ? 'close' : 'back')}</button>
    ${title ? `<p class="topbar-title">${esc(title)}</p>` : '<span></span>'}
    <span class="icon-btn-spacer"></span>
  </header>${prog}`;
}

const TABS = [
  ['inicio', 'Início', 'home'],
  ['cotas', 'Cotas', 'bars'],
  ['investir', 'Investir', 'plus'],
  ['simular', 'Simular', 'calc'],
  ['menu', 'Menu', 'menu'],
];
/** Ilha flutuante com 5 abas; "Investir" é o botão central em destaque. */
export function island(active) {
  return `<nav class="island" aria-label="Navegação principal">${TABS.map(([k, label, ic]) =>
    `<a href="#/${k}" class="tab${k === 'investir' ? ' tab-main' : ''}${k === active ? ' on' : ''}"${k === active ? ' aria-current="page"' : ''}>
      <span class="tab-ico">${icon(ic, k === 'investir' ? 26 : 22)}</span><span class="tab-lbl">${label}</span></a>`).join('')}</nav>`;
}

export const lina = (text, title = 'Dica da Lina') => `<aside class="lina">
  <span class="lina-av" aria-hidden="true">${logo(22)}</span>
  <div><p class="lina-t">${title}</p><p>${text}</p></div></aside>`;

export const note = (strong, text, ic = 'info') => `<div class="note">${icon(ic, 20)}<p><strong>${strong}</strong> ${text}</p></div>`;

export const fundBadge = (f, size = 44) =>
  `<span class="fund-badge" style="--c:${f.color};width:${size}px;height:${size}px" aria-hidden="true">${f.name.split(' ')[1][0]}</span>`;

export function toast(msg) {
  let t = document.getElementById('toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status');
    document.body.append(t);
  }
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove('show'), 2200);
}
