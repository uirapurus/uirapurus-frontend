const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const usd = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const num2 = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const num1 = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export const money = (v) => brl.format(v).replace(/\u00a0/g, ' ');
export const dollars = (v) => `US$ ${usd.format(v)}`;
export const quotas = (v) => `${num2.format(Math.floor(v * 100) / 100)} cotas`;
export const pct = (v) => `${v >= 0 ? '+' : ''}${num1.format(v)}%`;
export const signed = (v) => `${v >= 0 ? '+ ' : '− '}${money(Math.abs(v))}`;
export const hidden = (s, on) => (on ? 'R$ ••••••' : s);

export const dateTime = (iso) => {
  const d = new Date(iso);
  const p = (n) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} · ${p(d.getHours())}:${p(d.getMinutes())}`;
};
export const shortDate = (iso) => dateTime(iso).replace(/\/\d{4}/, '');
export const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.max(0, s % 60)).padStart(2, '0')}`;
export const maskCpf = (cpf) => cpf.replace(/^(\d{3})\.(\d{3})\.(\d{3})-(\d{2})$/, '***.$2.$3-**');
