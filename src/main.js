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
import { soon, menu } from './screens/soon.js';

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
  '/simular': soon,
  '/menu': menu,
  '/em-breve': soon,
};

const app = document.getElementById('app');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let cleanup = null;

export const go = (path, replace = false) => {
  const h = '#' + path;
  if (replace) location.replace(h);
  else location.hash = h;
};

function parse() {
  const [path, qs] = (location.hash.slice(1) || '/').split('?');
  return { path, params: new URLSearchParams(qs) };
}

function render() {
  const { path, params } = parse();
  const screen = routes[path] || welcome;
  const redirect = screen.guard?.(state, params);
  if (redirect) return go(redirect, true);

  const update = () => {
    if (typeof cleanup === 'function') cleanup();
    app.innerHTML = screen.render(state, params);
    window.scrollTo(0, 0);
    app.scrollTop = 0;
    cleanup = screen.mount?.(app, state, params, { go, save, rerender: render }) || null;
    // foco no título para leitores de tela a cada troca de tela
    const h1 = app.querySelector('h1');
    if (h1) { h1.tabIndex = -1; h1.focus({ preventScroll: true }); }
    document.title = `${screen.title || 'Uirapurus'} · Uirapurus`;
  };
  if (document.startViewTransition && !reduce.matches) document.startViewTransition(update);
  else update();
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
  if (history.state?.idx == null) history.replaceState({ idx: ++idx }, '');
  render();
});
if (history.state?.idx == null) history.replaceState({ idx: 0 }, '');

render();
