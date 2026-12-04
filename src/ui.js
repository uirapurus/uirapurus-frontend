// Componentes compartilhados — espelham a página "Componentes" do Figma.
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Ícone exportado do Figma (public/figma/*.svg), no tamanho original do arquivo. */
export const fig = (name, alt = '', cls = '') => `<img src="figma/${name}.svg" alt="${alt}"${cls ? ` class="${cls}"` : ''} decoding="async">`;

/** Barra de status do aparelho — só aparece na moldura de apresentação (desktop). */
export const statusBar = (dark = false) =>
  `<div class="sb${dark ? ' dark' : ''}" aria-hidden="true"><span>9:41</span>${fig(dark ? 'status-dark' : 'status-light')}</div>`;

/** Cabeçalho (Voltar | Fechar + título) e, opcionalmente, o componente Progresso (25/50/75/90%). */
export function header({ title = '', back = '/inicio', close = false, progress = 0 } = {}) {
  const btn = `<button class="hd-btn" data-back="${back}" aria-label="${close ? 'Fechar' : 'Voltar'}">${fig(close ? 'icone-fechar' : 'voltar')}</button>`;
  const prog = progress
    ? `<div class="progress" role="progressbar" aria-label="Progresso" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}"><span style="width:${progress}%"></span></div>`
    : '';
  return `<header class="hd${close ? ' close' : ''}">${close ? '' : btn}${title ? `<p class="hd-title">${esc(title)}</p>` : ''}${close ? btn : ''}</header>${prog}`;
}

/** Ilha de navegação (5 abas). compact = variante "Investir (compacta)". */
const TABS = [
  ['inicio', 'Início', ['tab-inicio', 'icone-inicio']],
  ['cotas', 'Cotas', ['icone-grafico', 'tab-cotas']],
  ['investir', 'Investir'],
  ['simular', 'Simular', ['icone-calculadora-ativo', 'tab-simular']],
  ['menu', 'Menu', ['icone-menu-ativo', 'tab-menu']],
];
export function island(active, compact = false) {
  return `<nav class="island${compact ? ' compact' : ''}" aria-label="Navegação principal"><div class="island-bar">${TABS.map(([k, label, ic]) => {
    const on = k === active;
    if (k === 'investir') {
      return `<a href="#/investir" class="tab tab-investir"${on ? ' aria-current="page"' : ''}>
        <span class="inv-ring"><span class="inv-dot">${fig(compact ? 'mais-branco-sm' : 'tab-mais')}</span></span><span class="tab-lbl">${label}</span></a>`;
    }
    return `<a href="#/${k}" class="tab${on ? ' on' : ''}"${on ? ' aria-current="page"' : ''}>
      <span class="tab-ico">${fig(ic[on ? 0 : 1])}</span><span class="tab-lbl">${label}</span></a>`;
  }).join('')}</div></nav>`;
}

/** Avatar/Lina — círculo Floresta com "L" Âmbar. */
export const linaAvatar = (size = 40) => `<span class="lina-av" style="--s:${size}px" aria-hidden="true">L</span>`;

/** Card · Dica da Lina (fundo Neblina). */
export const lina = (title, text) =>
  `<aside class="lina">${linaAvatar()}<div><p class="lina-t">${title}</p><p class="lina-d">${text}</p></div></aside>`;

/** Aviso (1 ou 2 linhas) com ícone 24 px. */
export const aviso = (icon, title, desc = '') =>
  `<div class="aviso${desc ? '' : ' one'}">${fig(icon)}<p><strong>${title}</strong>${desc ? `<span>${desc}</span>` : ''}</p></div>`;

/** Logo de fundo 44×44 (ou size). */
export function fundLogo(f, size = 44) {
  const l = f.logo;
  return `<span class="fund-logo" style="--bg:${l.bg};--s:${size}px" aria-hidden="true">${l.icon ? fig(l.icon) : `<b style="font-size:${l.size}px">${l.text}</b>`}</span>`;
}

/** Item de fundo: logo + nome + detalhe. */
export const fundItem = (f, sub) =>
  `<div class="fund-item">${fundLogo(f)}<div><p class="fi-name">${f.name}</p><p class="fi-sub">${sub}</p></div></div>`;

/** Linha de detalhe (rótulo · valor). */
export const detail = (k, v, strong = false) => `<div class="det${strong ? ' strong' : ''}"><dt>${k}</dt><dd>${v}</dd></div>`;

/** Spinner (trilho Neblina + arco Grafite). */
export const spinner = (size = 24) => `<span class="spin" style="--s:${size}px" aria-hidden="true"></span>`;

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

/** Respeita "reduzir movimento" do sistema. */
export const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Check de confirmação inline (mesmos traços do Figma), com o V desenhando sozinho. */
export const checkIcon = (size = 32) => size === 72
  ? `<svg class="chk xl" width="72" height="72" viewBox="0 0 72 72" fill="none" aria-hidden="true"><circle cx="36" cy="36" r="36" fill="#3DDC97"/><path d="M19.8 36L30.6 46.8L52.2 25.2" pathLength="1" stroke="#0E2A23" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  : `<svg class="chk" width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="#0E2A23"/><path d="M8.8 16L13.6 20.8L23.2 11.2" pathLength="1" stroke="#F6F3EC" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/** Faz um número "contar" até o valor final. Escreve o texto inicial na hora (sem piscar). */
export function countUp(el, to, fmt, ms = 800) {
  if (!el) return;
  if (reduceMotion() || !isFinite(to) || to === 0) { el.textContent = fmt(to); return; }
  el.textContent = fmt(0);
  const t0 = performance.now();
  const step = (now) => {
    const k = Math.min(1, (now - t0) / ms);
    el.textContent = fmt(to * (1 - Math.pow(1 - k, 4))); // ease-out
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  // rAF fica pausado em aba oculta: garante o valor final
  setTimeout(() => { if (el.isConnected) el.textContent = fmt(to); }, ms + 150);
}

/** Reinicia uma animação CSS de classe (ex.: bump, shake) no elemento. */
export function replay(el, cls) {
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}
