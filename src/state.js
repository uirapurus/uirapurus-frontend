// Estado da demo: um objeto simples persistido em localStorage. Sem libs.
const KEY = 'uirapurus:v2';

export const FX = 5.31; // US$ 1 = R$ 5,31 (câmbio fictício da demo)
export const MIN = 100;
export const MAX = 50000;

export const FUNDS = [
  { id: 'global', name: 'Fundo Global Ações', short: 'Global Ações', about: 'Ações de empresas do mundo todo', cat: 'Ações exterior', risk: 'médio', quota: 102.43, y12: 11.8, tags: ['acoes'], logo: { bg: 'var(--floresta)', icon: 'globo' } },
  { id: 'dolar', name: 'Fundo Renda Dólar', short: 'Renda Dólar', about: 'Títulos de renda fixa em dólar', cat: 'Renda fixa US$', risk: 'baixo', quota: 51.2, y12: 5.2, tags: ['dolar', 'baixo'], logo: { bg: 'var(--orvalho)', text: 'US$', size: 13 } },
  { id: 'tech', name: 'Fundo Tech EUA', short: 'Tech EUA', about: 'Empresas de tecnologia dos EUA', cat: 'Ações exterior', risk: 'alto', quota: 87.65, y12: 18.4, tags: ['acoes', 'dolar'], logo: { bg: 'var(--grafite)', icon: 'chip' } },
  { id: 'europa', name: 'Fundo Europa Dividendos', short: 'Europa Dividendos', about: 'Empresas europeias que pagam dividendos', cat: 'Ações exterior', risk: 'médio', quota: 64.1, y12: 9.1, tags: ['acoes'], logo: { bg: 'var(--sol)', text: '€', size: 20 } },
  { id: 'ouro', name: 'Fundo Ouro Global', short: 'Ouro Global', about: 'Acompanha o preço do ouro em dólar', cat: 'Ouro', risk: 'médio', quota: 120.55, y12: 7.6, tags: ['dolar'], logo: { bg: 'var(--ambar)', icon: 'ouro' } },
];
export const fund = (id) => FUNDS.find((f) => f.id === id) || FUNDS[0];
// preço "de hoje" levemente acima do de compra, para a demo mostrar rendimento
export const priceNow = (f) => f.quota * 1.00594;

const fresh = () => ({
  user: { name: 'Márcia Souza', email: 'marcia.souza@email.com', cpf: '123.456.789-09' },
  hide: false,
  // carteira inicial da Márcia, igual ao protótipo do Figma (R$ 500 em 30/11)
  holdings: { global: { quotas: 500 / 102.43, invested: 500 } }, // { fundId: { quotas, invested } }
  tx: [{ at: '2026-11-30T14:32:00-03:00', label: 'Investimento via Pix', fund: 'global', amount: 500 }],
  order: newOrder('global'),
});

export function newOrder(fundId, amount = 500) {
  return { id: Math.random().toString(36).slice(2, 8).toUpperCase(), fund: fundId, amount, method: 'pix', status: 'draft', startedAt: null, pixExpires: null, receipt: null };
}

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.order) return s;
  } catch {}
  return fresh();
}

export const state = load();
export const save = () => {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
};
export function reset() {
  localStorage.removeItem(KEY);
  Object.assign(state, fresh());
}

export const firstName = () => (state.user.name || '').trim().split(/\s+/)[0] || 'você';

export function portfolio() {
  let value = 0, invested = 0;
  const rows = Object.entries(state.holdings).map(([id, h]) => {
    const f = fund(id);
    const v = h.quotas * priceNow(f);
    value += v; invested += h.invested;
    return { f, quotas: h.quotas, value: v };
  });
  return { rows, value, invested, gain: value - invested };
}

// Conclui o pedido (idempotente): registra cotas, movimentação e comprovante.
export function settle() {
  const o = state.order;
  if (o.status === 'paid') return o.receipt;
  const f = fund(o.fund);
  const quotas = o.amount / f.quota;
  const h = (state.holdings[f.id] ||= { quotas: 0, invested: 0 });
  h.quotas += quotas;
  h.invested += o.amount;
  const now = new Date();
  const secs = o.startedAt ? Math.max(1, Math.round((Date.now() - o.startedAt) / 1000)) : null;
  o.receipt = {
    no: `UIR-${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${o.id}`,
    at: now.toISOString(), quotas, secs, fund: f.id, amount: o.amount, method: o.method,
  };
  o.status = 'paid';
  state.lastReceipt = o.receipt;
  state.tx.unshift({ at: now.toISOString(), label: `Investimento via ${methodLabel(o.method)}`, fund: f.id, amount: o.amount });
  save();
  return o.receipt;
}

export const methodLabel = (m) => ({ pix: 'Pix', apple: 'Apple Pay', google: 'Google Wallet' })[m] || 'Pix';
