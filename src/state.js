// Estado da demo: um objeto simples persistido em localStorage. Sem libs.
const KEY = 'uirapurus:v2';

export const FX = 5.31;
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
export const priceNow = (f) => f.quota * 1.00594;

export const project = (amount, y12, years) =>
  Math.round(amount * Math.pow(1 + y12 / 100, years) * 100) / 100;

const seedSim = () => ({
  id: 'SEED01', fund: 'global', amount: 500, years: 1,
  projected: project(500, 11.8, 1), at: '2026-12-01T10:00:00-03:00',
});

const seedReceipt = () => ({
  no: 'UIR-261130-48217', kind: 'invest', at: '2026-11-30T14:32:00-03:00',
  fund: 'global', amount: 500, quotas: 500 / 102.43, method: 'pix', secs: 42,
});

export function newOrder(fundId, amount = 500) {
  return { id: Math.random().toString(36).slice(2, 8).toUpperCase(), fund: fundId, amount, method: 'pix', status: 'draft', startedAt: null, pixExpires: null, receipt: null };
}

const fresh = () => ({
  user: { name: 'Márcia Souza', email: 'marcia.souza@email.com', cpf: '123.456.789-09', birth: '14/03/1971', phone: '(19) 99876-5432' },
  hide: false,
  holdings: { global: { quotas: 500 / 102.43, invested: 500 } },
  tx: [{ at: '2026-11-30T14:32:00-03:00', label: 'Investimento via Pix', fund: 'global', amount: 500, kind: 'invest', receiptNo: 'UIR-261130-48217' }],
  order: newOrder('global'),
  sims: [seedSim()],
  sim: { fund: 'global', amount: 500, years: 1 },
  receipts: [seedReceipt()],
  lastReceipt: seedReceipt(),
  redeem: null,
  goals: [{ id: 'g1', name: 'Viagem', target: 15000, by: '2027-06' }],
  a11y: { text: 'system', contrast: false, reduce: false },
});

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.order) {
      if (!Array.isArray(s.sims)) s.sims = [seedSim()];
      if (!s.sim) s.sim = { fund: 'global', amount: 500, years: 1 };
      if (!Array.isArray(s.receipts)) s.receipts = s.lastReceipt ? [s.lastReceipt] : [seedReceipt()];
      if (!s.goals) s.goals = [{ id: 'g1', name: 'Viagem', target: 15000, by: '2027-06' }];
      if (!s.a11y) s.a11y = { text: 'system', contrast: false, reduce: false };
      if (!s.user.birth) s.user.birth = '14/03/1971';
      if (!s.user.phone) s.user.phone = '(19) 99876-5432';
      return s;
    }
  } catch {}
  return fresh();
}

export const state = load();
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} };
export function reset() { localStorage.removeItem(KEY); Object.assign(state, fresh()); }

export const lastSim = () => (state.sims && state.sims[0]) || null;

export function saveSim() {
  const f = fund(state.sim.fund);
  const entry = {
    id: Math.random().toString(36).slice(2, 8).toUpperCase(),
    fund: f.id, amount: state.sim.amount, years: state.sim.years,
    projected: project(state.sim.amount, f.y12, state.sim.years),
    at: new Date().toISOString(),
  };
  state.sims = [entry, ...(state.sims || []).filter((x) => !(x.fund === entry.fund && x.amount === entry.amount && x.years === entry.years))].slice(0, 8);
  save();
  return entry;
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

export function settle() {
  const o = state.order;
  if (o.status === 'paid') return o.receipt || state.lastReceipt;
  const f = fund(o.fund);
  const quotas = o.amount / f.quota;
  const h = (state.holdings[f.id] ||= { quotas: 0, invested: 0 });
  h.quotas += quotas;
  h.invested += o.amount;
  const now = new Date();
  const secs = o.startedAt ? Math.max(1, Math.round((Date.now() - o.startedAt) / 1000)) : null;
  const receipt = {
    no: `UIR-${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${o.id}`,
    kind: 'invest', at: now.toISOString(), quotas, secs, fund: f.id, amount: o.amount, method: o.method,
  };
  o.receipt = receipt;
  o.status = 'paid';
  state.lastReceipt = receipt;
  state.receipts = [receipt, ...(state.receipts || [])];
  state.tx.unshift({ at: now.toISOString(), label: `Investimento via ${methodLabel(o.method)}`, fund: f.id, amount: o.amount, kind: 'invest', receiptNo: receipt.no });
  save();
  return receipt;
}

export function armRedeem(fundId, amount) {
  state.redeem = { fund: fundId, amount };
  save();
}

export function confirmRedeem() {
  const r = state.redeem;
  if (!r) return null;
  const f = fund(r.fund);
  const h = state.holdings[f.id];
  if (!h) return null;
  const price = priceNow(f);
  let q = r.amount / price;
  if (q >= h.quotas - 0.0001) {
    q = h.quotas;
    delete state.holdings[f.id];
  } else {
    h.invested = h.invested * Math.max(0, 1 - q / h.quotas);
    h.quotas -= q;
  }
  const now = new Date();
  const receipt = {
    no: `UIR-${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    kind: 'redeem', at: now.toISOString(), fund: f.id, amount: r.amount, quotas: q, method: 'pix', secs: null,
  };
  state.receipts = [receipt, ...(state.receipts || [])];
  state.lastReceipt = receipt;
  state.tx.unshift({ at: now.toISOString(), label: 'Resgate via Pix', fund: f.id, amount: r.amount, kind: 'redeem', receiptNo: receipt.no });
  state.redeem = null;
  save();
  return receipt;
}

export function addGoal(g) {
  state.goals = [{ id: Math.random().toString(36).slice(2, 8), ...g }, ...(state.goals || [])].slice(0, 6);
  save();
}

export function removeGoal(id) {
  state.goals = (state.goals || []).filter((g) => g.id !== id);
  save();
}

export const methodLabel = (m) => ({ pix: 'Pix', apple: 'Apple Pay', google: 'Google Wallet' })[m] || 'Pix';
