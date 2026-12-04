import { statusBar, header, fundItem, fundLogo, fig, detail, checkIcon, island } from '../ui.js';
import { fund, priceNow, MIN, confirmRedeem, armRedeem, methodLabel } from '../state.js';
import { money, quotas, dateTime, maskCpf, shortDate } from '../format.js';

const toNum = (t) => Number(String(t).replace(/\./g, '').replace(',', '.')) || 0;
const fromNum = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace('.', ','));
const show = (t) => {
  const [i, d] = t.split(',');
  return `R$ ${Number(i || 0).toLocaleString('pt-BR')},${(d ?? '').padEnd(2, '0')}`;
};

// Escolher valor do resgate
export const resgatar = {
  title: 'Resgatar',
  guard: (s, p) => {
    const id = p.get('id');
    if (!id || !s.holdings[id]) return '/cotas';
    return null;
  },
  render(s, params) {
    const f = fund(params.get('id'));
    const h = s.holdings[f.id];
    const max = h.quotas * priceNow(f);
    const amount = s.redeem?.fund === f.id ? s.redeem.amount : Math.min(200, Math.floor(max));
    const txt = fromNum(amount);
    return `<main class="screen amount">
      ${statusBar()}
      ${header({ title: 'Quanto resgatar?', back: '/cotas' })}
      <div class="body">
        ${fundItem(f, `Disponível ${money(max)}`)}
        <p class="t28" id="val" style="margin-top:16px">${show(txt)}</p>
        <p class="note12" id="hint">Mínimo ${money(MIN)} · cai no Pix em até 2 dias úteis</p>
        <div class="presets" id="presets">
          ${[Math.min(200, max), Math.min(500, max), max]
            .filter((v, i, a) => v >= MIN - 0.01 && a.indexOf(v) === i)
            .map((v) => `<button data-v="${v}" class="${Math.abs(amount - v) < 0.01 ? 'on' : ''}">${v === max ? 'Tudo' : money(v).replace(',00', '')}</button>`)
            .join('')}
        </div>
      </div>
      <div class="cta">
        <button class="btn pri" id="go">Continuar</button>
      </div>
      <div class="keypad" role="group" aria-label="Teclado">${['1','2','3','4','5','6','7','8','9',',','0','del'].map((k) =>
        `<button data-k="${k}" class="${k === 'del' || k === ',' ? 'alt' : ''}" aria-label="${k === 'del' ? 'Apagar' : k}">${k === 'del' ? '⌫' : k}</button>`).join('')}</div>
    </main>`;
  },
  mount(root, state, params, { go, save }) {
    const f = fund(params.get('id'));
    const h = state.holdings[f.id];
    const max = h.quotas * priceNow(f);
    let txt = fromNum(state.redeem?.fund === f.id ? state.redeem.amount : Math.min(200, Math.floor(max)));
    const val = root.querySelector('#val');
    const hint = root.querySelector('#hint');
    const btn = root.querySelector('#go');
    const paint = () => {
      const n = toNum(txt);
      val.textContent = show(txt);
      const high = n > max + 0.01;
      const low = n < MIN;
      hint.textContent = high ? 'Valor maior que o saldo deste fundo.' : `Mínimo ${money(MIN)} · cai no Pix em até 2 dias úteis`;
      hint.classList.toggle('error', high || (low && n > 0));
      btn.disabled = low || high;
      root.querySelectorAll('#presets button').forEach((c) => c.classList.toggle('on', Math.abs(+c.dataset.v - n) < 0.01));
    };
    const press = (k) => {
      if (k === 'del') txt = txt.slice(0, -1) || '0';
      else if (k === ',') { if (!txt.includes(',')) txt += ','; }
      else {
        const [, d] = txt.split(',');
        if (d !== undefined && d.length >= 2) return;
        txt = txt === '0' ? k : txt + k;
      }
      paint();
    };
    root.querySelector('.keypad').addEventListener('click', (e) => {
      const b = e.target.closest('[data-k]');
      if (b) press(b.dataset.k);
    });
    root.querySelector('#presets').addEventListener('click', (e) => {
      const c = e.target.closest('button');
      if (!c) return;
      txt = fromNum(+c.dataset.v);
      paint();
    });
    btn.addEventListener('click', () => {
      armRedeem(f.id, Math.round(toNum(txt) * 100) / 100);
      go('/autorizar');
    });
    paint();
  },
};

export const autorizar = {
  title: 'Confirmar resgate',
  guard: (s) => (s.redeem ? null : '/cotas'),
  render(s) {
    const f = fund(s.redeem.fund);
    const q = s.redeem.amount / priceNow(f);
    return `<main class="screen">
      ${statusBar()}
      ${header({ title: 'Confirmar resgate', back: `/resgatar?id=${f.id}` })}
      <div class="body">
        <p class="sub" style="margin-top:12px">Você vai receber no Pix</p>
        <p class="t28">${money(s.redeem.amount)}</p>
        <div style="margin-top:20px">${fundItem(f, `≈ ${quotas(q)}`)}</div>
        <div style="margin-top:20px" class="lina"><span class="lina-av" style="--s:40px">L</span>
          <div><p class="lina-t">Sem taxa de saída</p><p class="lina-d">O valor usa a cota de hoje. O Pix cai em até 2 dias úteis.</p></div></div>
      </div>
      <div class="cta">
        <button class="btn pri" id="ok">Confirmar com Face ID</button>
        <a class="btn txt" href="#/resgatar?id=${f.id}">Voltar</a>
      </div>
    </main>`;
  },
  mount(root, _s, _p, { go }) {
    root.querySelector('#ok').addEventListener('click', () => {
      const rec = confirmRedeem();
      if (rec) go('/comprovante', true);
    });
  },
};

export const comprovantes = {
  title: 'Comprovantes',
  render(s) {
    const list = s.receipts || [];
    return `<main class="screen">
      ${statusBar()}
      ${header({ title: 'Comprovantes', back: '/inicio' })}
      <div class="body">
        ${!list.length
          ? `<p class="sub" style="margin-top:24px">Quando você investir ou resgatar, o comprovante aparece aqui.</p>`
          : `<ul class="list">${list.map((r) => {
              const f = fund(r.fund);
              return `<li><a class="row-card" href="#/comprovante?n=${encodeURIComponent(r.no)}">
                <span class="mv-ico">${r.kind === 'redeem' ? '↓' : '↑'}</span>
                <div><p class="fi-name">${r.kind === 'redeem' ? 'Resgate' : 'Investimento'} · ${f.short}</p>
                <p class="fi-sub">${shortDate(r.at)} · ${r.no}</p></div>
                <p class="v">${money(r.amount)}</p></a></li>`;
            }).join('')}</ul>`}
      </div>
    </main>`;
  },
};
