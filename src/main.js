import './styles.css';
import { state, save } from './state.js';
import welcome from './screens/welcome.js';
import signup from './screens/signup.js';
import code from './screens/code.js';
import home from './screens/home.js';
import invest from './screens/invest.js';
import amount from './screens/amount.js';
import payment from './screens/payment.js';
import review from './screens/review.js';
import pix, { pixExpired } from './screens/pix.js';
import processing from './screens/processing.js';
import receipt from './screens/receipt.js';
import portfolio from './screens/portfolio.js';
import { simHub, simNova, simResultado } from './screens/simular.js';
import { resgatar, autorizar, comprovantes, moeda, meuFundo, resgateOk } from './screens/resgate.js';
import { pagamentoRecusado } from './screens/review.js';
import { atraso } from './screens/processing.js';
import { menu, dados, email, a11y, excluir, meta, extrato, soon, applyA11y } from './screens/conta.js';
import { reduceMotion } from './ui.js';

const routes = {
  '/': welcome,
  '/cadastro': signup,
  '/codigo': code,
  '/inicio': home,
  '/investir': invest,
  '/valor': amount,
  '/pagamento': payment,
  '/resumo': review,
  '/pix': pix,
  '/pix-expirou': pixExpired,
  '/processando': processing,
  '/comprovante': receipt,
  '/cotas': portfolio,
  '/simular': simHub,
  '/simular/nova': simNova,
  '/simular/resultado': simResultado,
  '/menu': menu,
  '/dados': dados,
  '/email': email,
  '/acessibilidade': a11y,
  '/excluir': excluir,
  '/meta': meta,
  '/extrato': extrato,
  '/resgatar': resgatar,
  '/autorizar': autorizar,
  '/comprovantes': comprovantes,
  '/moeda': moeda,
  '/fundo': meuFundo,
  '/resgate-concluido': resgateOk,
  '/pagamento-recusado': pagamentoRecusado,
  '/atraso': atraso,
  '/em-breve': soon,
};

const app = document.getElementById('app');
let cleanup = null;
let nav = 'fade';        // como a próxima tela entra: fwd | back | tab | fade
let replacing = false;   // go(..., true) troca a tela sem empilhar histórico
let prevPath = null;
const TABS = new Set(['/inicio', '/cotas', '/investir', '/simular', '/menu']);

export const go = (path, replace = false) => {
  const h = '#' + path;
  replacing = replace;
  if (replace) location.replace(h);
  else location.hash = h;
};

function parse() {
  const [path, qs] = (location.hash.slice(1) || '/').split('?');
  return { path, params: new URLSearchParams(qs) };
}

// Desliza o fundo da aba ativa da ilha, da aba anterior até a nova.
function slideIsland(a) {
  const on = app.querySelector('.island .tab.on');
  if (!a || !on) return;
  const b = on.getBoundingClientRect();
  const dx = a.left - b.left;
  if (Math.abs(dx) > 1) on.style.setProperty('--from', `${dx}px`);
}

// A barra de progresso parte do ponto onde a tela anterior parou.
function growProgress(from) {
  const bar = app.querySelector('.progress span');
  if (!bar) return;
  const to = bar.style.width;
  bar.style.width = `${from}%`;
  bar.getBoundingClientRect();
  requestAnimationFrame(() => { bar.style.width = to; });
}

function render({ animate = true } = {}) {
  const { path, params } = parse();
  const screen = routes[path] || welcome;
  const redirect = screen.guard?.(state, params);
  if (redirect) return go(redirect, true);

  const mode = !animate ? 'none' : replacing ? 'fade' : TABS.has(path) && TABS.has(prevPath) ? 'tab' : nav;
  const motion = animate && !reduceMotion();
  // medir ANTES de trocar o HTML (depois o elemento antigo sai do DOM e a posição vira 0)
  const fromTab = (app.querySelector('.island .tab.on') || app.querySelector('.island .tab-investir[aria-current]'))?.getBoundingClientRect();
  const fromProgress = Number(app.querySelector('.progress')?.getAttribute('aria-valuenow')) || 0;

  if (typeof cleanup === 'function') cleanup();
  applyA11y(state);
  app.innerHTML = screen.render(state, params);
  app.dataset.nav = mode;
  const root = app.querySelector('.screen');
  root?.classList.toggle('noanim', !motion);
  window.scrollTo(0, 0);
  app.scrollTop = 0;
  if (motion) { slideIsland(fromTab); growProgress(fromProgress); }
  cleanup = screen.mount?.(app, state, params, { go, save, rerender: () => render({ animate: false }), animate: motion }) || null;
  // foco no título para leitores de tela a cada troca de tela
  const h1 = app.querySelector('h1');
  if (h1) { h1.tabIndex = -1; h1.focus({ preventScroll: true }); }
  document.title = `${screen.title || 'Uirapurus'} · Uirapurus`;
  prevPath = path;
  replacing = false;
}

// Navegação delegada: [data-go] avança, [data-back] volta (ou cai no fallback).
app.addEventListener('click', (e) => {
  const el = e.target.closest('[data-go],[data-back]');
  if (!el) return;
  e.preventDefault();
  if (el.dataset.go) return go(el.dataset.go);
  if (history.state?.idx > 0) history.back();
  else go(el.dataset.back || '/inicio');
});

// marca entradas do histórico para saber se dá para voltar
let idx = history.state?.idx ?? 0;
addEventListener('hashchange', () => {
  const cur = history.state?.idx;
  if (cur == null) { history.replaceState({ idx: ++idx }, ''); nav = 'fwd'; }
  else { nav = cur < idx ? 'back' : 'fwd'; idx = cur; }
  render();
});
if (history.state?.idx == null) history.replaceState({ idx: 0 }, '');

render();
