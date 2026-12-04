import '../css/conta.css';
import { statusBar, header, island, fig, esc, aviso, toast, replay, reduceMotion } from '../ui.js';
import { reset, portfolio, addGoal, fund, FX, MIN, MAX, newOrder } from '../state.js';
import { money, quotas, shortDate, maskCpf, dateTime } from '../format.js';

/* =====================================================================
   Grupo "conta" — 16 Menu, 16.1 Atualizar cadastro, 16.2 Acessibilidade,
   16.3 Excluir conta, 17 Alterar e-mail, 18 Nova meta, 20 Extrato, Em breve.
   ===================================================================== */

/* ---------- helpers do grupo ---------- */
const seta = () => fig('seta', '', 'ct-seta');
const soonUrl = (t) => `/em-breve?t=${encodeURIComponent(t)}`;
const reduced = () => reduceMotion() || document.documentElement.dataset.reduce != null;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** "Confirmado" do Figma (círculo Floresta + V Névoa), com o V que se desenha. */
const okIcon = (size = 24) =>
  `<svg class="chk ct-ok" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#0E2A23"/><path d="M6.6 12L10.2 15.6L17.4 8.4" pathLength="1" stroke="#F6F3EC" stroke-width="${(2.5 * 24) / size}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/** Toggle do Figma (48×28): trilho Floresta/Neblina, bolinha Névoa que desliza. */
const tog = () => '<span class="ct-tog" aria-hidden="true"></span>';

/** Folha de baixo (mesmo componente .sheet-dlg das telas 07/09). */
const sheet = (id, title, body) => `<div class="scrim" id="${id}-scrim" hidden></div>
  <div class="sheet-dlg ct-sheet" id="${id}" role="dialog" aria-modal="true" aria-labelledby="${id}-t" tabindex="-1" hidden>
    <span class="grabber" aria-hidden="true"></span>
    <h2 class="ct-sheet-t" id="${id}-t">${title}</h2>${body}
  </div>`;

function sheetCtl(root, id) {
  const dlg = root.querySelector(`#${id}`);
  const scrim = root.querySelector(`#${id}-scrim`);
  let last = null, t = 0;
  const close = () => new Promise((res) => {
    if (dlg.hidden) return res();
    dlg.classList.add('out'); scrim.classList.add('out');
    clearTimeout(t);
    t = setTimeout(() => {
      dlg.hidden = scrim.hidden = true;
      dlg.classList.remove('out'); scrim.classList.remove('out');
      if (last && document.contains(last)) last.focus({ preventScroll: true });
      res();
    }, reduced() ? 0 : 240);
  });
  const open = () => {
    clearTimeout(t);
    dlg.classList.remove('out'); scrim.classList.remove('out');
    last = document.activeElement;
    dlg.hidden = scrim.hidden = false;
    dlg.focus({ preventScroll: true });
  };
  scrim.addEventListener('click', close);
  dlg.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  dlg.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', close));
  return { open, close, dlg, stop: () => clearTimeout(t) };
}

const initials = (name) => {
  const w = String(name || 'U').trim().split(/\s+/);
  return ((w[0]?.[0] || '') + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase();
};
const maskPhone = (p) => String(p || '').replace(/^(\(\d{2}\)\s?\d)\d{4}-?(\d{4})$/, '$1****-$2');
const cityOf = (u) => u.city || 'Campinas · SP';
const fmtPhone = (v) => {
  const d = v.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : '';
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
};

/* =====================================================================
   16 · Menu (Figma 65:8592)
   ===================================================================== */
const GROUPS = [
  ['CONTA', [['menu-pessoa', 'Atualizar cadastro', '/dados'], ['menu-banco', 'Conta para receber resgates', soonUrl('Conta para receber resgates')]]],
  ['SEGURANÇA', [['menu-face-id', 'Face ID e acesso', soonUrl('Face ID e acesso')], ['menu-limite', 'Limite diário', soonUrl('Limite diário')]]],
  ['PREFERÊNCIAS', [['menu-acessibilidade', 'Acessibilidade', '/acessibilidade'], ['menu-sino', 'Notificações', soonUrl('Notificações')]]],
  ['AJUDA', [['menu-atendimento', 'Central de atendimento', soonUrl('Central de atendimento')]]],
];

export const menu = {
  title: 'Menu',
  render: (s) => `<main class="screen ct-menu">
    ${statusBar()}
    <div class="body top">
      <div class="ct-me">
        <span class="ct-av" aria-hidden="true">${esc(initials(s.user.name))}</span>
        <div class="ct-me-t"><h1 class="ct-me-n">${esc(s.user.name)}</h1><p class="ct-me-e op7">${esc(s.user.email)}</p></div>
      </div>
      ${GROUPS.map(([t, items], gi) => `<section class="ct-grp ct-rise" style="--i:${gi}" aria-labelledby="ct-g${gi}">
        <h2 class="ct-sec op7" id="ct-g${gi}">${t}</h2>
        <ul class="ct-card ct-links">${items.map(([ic, label, to]) =>
          `<li><a class="ct-link" href="#${to}">${fig(ic)}<span>${label}</span>${seta()}</a></li>`).join('')}</ul>
      </section>`).join('')}
      <button type="button" class="btn sec ct-b44 ct-rise" id="sair" style="--i:4">Sair da conta</button>
      <a class="btn ct-danger ct-b44 ct-rise" href="#/excluir" style="--i:5">Excluir conta</a>
      <div class="ct-island-gap"></div>
    </div>
    ${island('menu')}
    ${sheet('sh-sair', 'Sair da conta?', `
      <p class="sub ct-sheet-d">Para entrar de novo, é só usar seu e-mail e o código que enviamos.</p>
      <div class="ct-sheet-btns">
        <button type="button" class="btn pri" id="sair-ok">Sair</button>
        <button type="button" class="btn demo" id="sair-reset"><span>Sair e reiniciar a demonstração</span></button>
        <button type="button" class="btn txt" data-close>Cancelar</button>
      </div>`)}
  </main>`,
  mount(root, _s, _p, { go }) {
    const sh = sheetCtl(root, 'sh-sair');
    root.querySelector('#sair').addEventListener('click', sh.open);
    root.querySelector('#sair-ok').addEventListener('click', () => sh.close().then(() => go('/', true)));
    root.querySelector('#sair-reset').addEventListener('click', () => sh.close().then(() => {
      reset();
      toast('Demonstração reiniciada');
      go('/', true);
    }));
    return sh.stop;
  },
};

/* =====================================================================
   16.1 · Atualizar cadastro (Figma 65:8721)
   ===================================================================== */
const row = (k, v, end, dim = false, key = '') => `<li class="ct-row">
  <div><p class="ct-k op7">${k}</p><p class="ct-v${dim ? ' op7' : ''}"${key ? ` data-v="${key}"` : ''}>${esc(v)}</p></div>${end}</li>`;
const lock = fig('cadeado-campo', 'Bloqueado', 'ct-lock');

export const dados = {
  title: 'Atualizar cadastro',
  render(s) {
    const u = s.user;
    return `<main class="screen ct-dados">
      ${statusBar()}
      ${header({ title: 'Atualizar cadastro', back: '/menu' })}
      <div class="body">
        <h1 class="t24 ct-h1">Seus dados</h1>
        <p class="ct-lead op7">Mantenha tudo em dia para receber seus resgates.</p>
        <ul class="ct-card ct-rows ct-rise">
          ${row('Nome completo', u.name, lock, true)}
          ${row('CPF', maskCpf(u.cpf || ''), lock, true)}
          ${row('E-mail', u.email, '<a class="ct-alt" href="#/email" aria-label="Alterar e-mail">Alterar ›</a>', false, 'email')}
          ${row('Telefone', maskPhone(u.phone), '<button type="button" class="ct-alt" data-edit="phone" aria-label="Alterar telefone">Alterar ›</button>', false, 'phone')}
          ${row('Endereço', cityOf(u), '<button type="button" class="ct-alt" data-edit="city" aria-label="Alterar endereço">Alterar ›</button>', false, 'city')}
        </ul>
        <div class="ct-avisos ct-rise" style="--i:2">
          ${aviso('cadeado', 'Nome e CPF só mudam pela', 'Central de atendimento.')}
          ${aviso('face-id-24', 'Toda alteração pede código', 'de verificação e Face ID.')}
        </div>
      </div>
      ${sheet('sh-edit', '<span id="edit-title">Alterar telefone</span>', `
        <form id="edit-f" class="ct-sheet-form" novalidate>
          <div class="field"><label for="edit-in" id="edit-l">Celular</label>
            <div class="box"><input id="edit-in" autocomplete="tel" /></div>
            <p class="err" id="edit-err" aria-live="polite"></p></div>
          <p class="note12" id="edit-note">Vamos confirmar com um código por SMS e Face ID.</p>
          <div class="ct-sheet-btns">
            <button class="btn pri" type="submit">Salvar</button>
            <button class="btn txt" type="button" data-close>Cancelar</button>
          </div>
        </form>`)}
    </main>`;
  },
  mount(root, state, _p, { save }) {
    const sh = sheetCtl(root, 'sh-edit');
    const f = root.querySelector('#edit-f');
    const input = root.querySelector('#edit-in');
    const err = root.querySelector('#edit-err');
    let field = 'phone', focusT = 0;
    const CFG = {
      phone: { title: 'Alterar telefone', label: 'Celular', ph: '(11) 91234-5678', type: 'tel', mode: 'numeric', ac: 'tel', note: 'Vamos confirmar com um código por SMS e Face ID.', value: () => state.user.phone || '' },
      city: { title: 'Alterar endereço', label: 'Cidade e estado', ph: 'Ex.: Campinas · SP', type: 'text', mode: 'text', ac: 'address-level2', note: 'Usamos o endereço só nos comprovantes e no informe de rendimentos.', value: () => cityOf(state.user) },
    };
    root.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => {
      field = b.dataset.edit;
      const c = CFG[field];
      root.querySelector('#edit-title').textContent = c.title;
      root.querySelector('#edit-l').textContent = c.label;
      root.querySelector('#edit-note').textContent = c.note;
      input.type = c.type; input.inputMode = c.mode; input.placeholder = c.ph; input.autocomplete = c.ac;
      input.value = c.value();
      input.removeAttribute('aria-invalid'); err.textContent = '';
      sh.open();
      focusT = setTimeout(() => input.focus({ preventScroll: true }), reduced() ? 0 : 300);
    }));
    input.addEventListener('input', () => {
      if (field === 'phone') input.value = fmtPhone(input.value);
      input.removeAttribute('aria-invalid'); err.textContent = '';
    });
    const fail = (msg) => {
      input.setAttribute('aria-invalid', 'true');
      err.textContent = msg;
      replay(input.closest('.box'), 'shake');
    };
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = input.value.trim();
      let shown;
      if (field === 'phone') {
        if (v.replace(/\D/g, '').length < 10) return fail('Digite o celular com DDD.');
        state.user.phone = v; shown = maskPhone(v);
      } else {
        if (v.length < 3) return fail('Digite a cidade e o estado.');
        state.user.city = v.replace(/\s*[-–,/·]\s*([A-Za-z]{2})$/, (_, uf) => ` · ${uf.toUpperCase()}`);
        shown = state.user.city;
      }
      save();
      sh.close().then(() => {
        const el = root.querySelector(`[data-v="${field}"]`);
        el.textContent = shown;
        replay(el, 'ct-flash');
        toast(field === 'phone' ? 'Telefone atualizado' : 'Endereço atualizado');
      });
    });
    return () => { sh.stop(); clearTimeout(focusT); };
  },
};

/* =====================================================================
   16.2 · Acessibilidade (Figma 65:8769) — as opções funcionam de verdade
   ===================================================================== */
const LEVELS = [['xs', 'Bem menor'], ['sm', 'Menor'], ['base', 'Padrão'], ['lg', 'Maior'], ['xl', 'Bem maior']];
const NOTE_SYS = 'Ajuste manual fica desativado enquanto o<br>tamanho do sistema estiver ligado.';
const NOTE_MAN = 'Arraste para escolher o tamanho do texto.<br>A mudança vale para todas as telas.';

export const a11y = {
  title: 'Acessibilidade',
  render(s) {
    const a = s.a11y || { text: 'system', contrast: false, reduce: false };
    const sys = !a.text || a.text === 'system';
    const found = LEVELS.findIndex(([k]) => k === a.text);
    const i = sys || found < 0 ? 2 : found;
    return `<main class="screen ct-a11y">
      ${statusBar()}
      ${header({ title: 'Acessibilidade', back: '/menu' })}
      <div class="body">
        <h1 class="sr-only">Acessibilidade</h1>
        <h2 class="ct-sec op7 ct-first">TAMANHO DO TEXTO</h2>
        <div class="ct-card ct-rise">
          <button type="button" class="ct-row ct-sw" role="switch" id="tg-sys" aria-checked="${sys}">
            <span class="ct-tx2"><span class="ct-t">Usar tamanho do sistema</span><span class="ct-s op7">Segue o ajuste do seu celular</span></span>${tog()}
          </button>
          <div class="ct-size${sys ? ' off' : ''}" id="size-box">
            <div class="ct-slider">
              <span class="ct-a-sm op7" aria-hidden="true">A</span>
              <input type="range" id="size" min="0" max="4" step="1" value="${i}" ${sys ? 'disabled' : ''} aria-label="Tamanho do texto" aria-valuetext="${LEVELS[i][1]}" />
              <span class="ct-a-lg op7" aria-hidden="true">A</span>
            </div>
            <p class="ct-note op7" id="size-note" aria-live="polite">${sys ? NOTE_SYS : NOTE_MAN}</p>
          </div>
        </div>
        <h2 class="ct-sec op7">LEITOR DE TELA</h2>
        <div class="ct-card ct-rise" style="--i:1">
          <div class="ct-row"><span class="ct-tx2"><span class="ct-t">VoiceOver / TalkBack</span><span class="ct-s op7">Todas as telas têm descrições</span></span>${okIcon(24)}</div>
          <button type="button" class="ct-row ct-row48" id="ajustes"><span class="ct-t14">Abrir ajustes do celular</span>${seta()}</button>
        </div>
        <h2 class="ct-sec op7">CONTRASTE E MOVIMENTO</h2>
        <div class="ct-card ct-rise" style="--i:2">
          <button type="button" class="ct-row ct-sw" role="switch" id="tg-contrast" aria-checked="${!!a.contrast}">
            <span class="ct-tx2"><span class="ct-t">Alto contraste</span><span class="ct-s op7">Cores mais fortes e bordas visíveis</span></span>${tog()}
          </button>
          <button type="button" class="ct-row ct-sw" role="switch" id="tg-reduce" aria-checked="${!!a.reduce}">
            <span class="ct-tx2"><span class="ct-t">Reduzir animações</span><span class="ct-s op7">Menos movimento na tela</span></span>${tog()}
          </button>
        </div>
      </div>
    </main>`;
  },
  mount(root, state, _p, { save }) {
    state.a11y ||= { text: 'system', contrast: false, reduce: false };
    const a = state.a11y;
    const range = root.querySelector('#size');
    const box = root.querySelector('#size-box');
    const note = root.querySelector('#size-note');
    const sys = root.querySelector('#tg-sys');
    // preenchimento até o centro da bolinha (a bolinha de 22 px anda de 11 a 201 px no trilho de 212)
    const fill = () => {
      range.style.setProperty('--p', `${((11 + (range.value / 4) * 190) / 212) * 100}%`);
      range.setAttribute('aria-valuetext', LEVELS[range.value][1]);
    };
    fill();
    const commit = () => { save(); applyA11y(state); };

    sys.addEventListener('click', () => {
      const on = sys.getAttribute('aria-checked') !== 'true';
      sys.setAttribute('aria-checked', on);
      box.classList.toggle('off', on);
      range.disabled = on;
      note.innerHTML = on ? NOTE_SYS : NOTE_MAN;
      a.text = on ? 'system' : LEVELS[range.value][0];
      commit();
    });
    range.addEventListener('input', fill);
    // aplica ao soltar (ou a cada passo do teclado): a tela não muda de escala embaixo do dedo
    range.addEventListener('change', () => { fill(); a.text = LEVELS[range.value][0]; commit(); });

    const flip = (id, key) => {
      const b = root.querySelector(id);
      b.addEventListener('click', () => {
        const on = b.getAttribute('aria-checked') !== 'true';
        b.setAttribute('aria-checked', on);
        a[key] = on;
        commit();
        if (key === 'reduce') toast(on ? 'Animações reduzidas' : 'Animações ligadas');
      });
    };
    flip('#tg-contrast', 'contrast');
    flip('#tg-reduce', 'reduce');
    root.querySelector('#ajustes').addEventListener('click', () => toast('No celular: Ajustes › Acessibilidade'));
  },
};

/** Aplica as preferências de acessibilidade ao app (chamado pelo roteador a cada tela). */
let mmPatched = false;
export function applyA11y(s) {
  const a = s?.a11y || {};
  const app = document.querySelector('.app');
  const html = document.documentElement;
  if (a.reduce) html.dataset.reduce = '1';
  else delete html.dataset.reduce;
  // o roteador e o countUp consultam matchMedia('(prefers-reduced-motion: reduce)'):
  // com "Reduzir animações" ligado, essa consulta também passa a responder "sim".
  if (!mmPatched && typeof window.matchMedia === 'function') {
    mmPatched = true;
    const orig = window.matchMedia.bind(window);
    window.matchMedia = (q) => {
      const mq = orig(q);
      if (/prefers-reduced-motion:\s*reduce/.test(q) && html.dataset.reduce != null && !mq.matches) {
        return { matches: true, media: q, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false };
      }
      return mq;
    };
  }
  if (!app) return;
  if (a.text && a.text !== 'system' && a.text !== 'base') app.dataset.text = a.text;
  else delete app.dataset.text;
  if (a.contrast) app.dataset.contrast = '1';
  else delete app.dataset.contrast;
}

/* =====================================================================
   16.3 · Excluir conta (Figma 65:8825)
   ===================================================================== */
export const excluir = {
  title: 'Excluir conta',
  render() {
    const p = portfolio();
    const q = p.rows.reduce((n, r) => n + r.quotas, 0);
    const first = p.rows[0]?.f.id;
    return `<main class="screen ct-excluir">
      ${statusBar()}
      ${header({ back: '/menu' })}
      <div class="body">
        <span class="ct-trash" aria-hidden="true">${fig('lixeira')}</span>
        <h1 class="t24 ct-center ct-x-h">Excluir sua conta?</h1>
        <p class="ct-center ct-x-s op7">Leia antes de continuar.</p>
        ${first ? `<div class="ct-warn ct-rise" role="note">
          <p class="ct-w-b">Você ainda tem ${quotas(q)} (${money(p.value)}).</p>
          <p class="ct-w-m op7">Resgate antes de excluir a conta.</p>
          <a class="ct-w-a" href="#/resgatar?id=${first}">Resgatar agora ›</a>
        </div>` : ''}
        <ul class="ct-box ct-bullets ct-rise" style="--i:1">
          <li>Comprovantes enviados por e-mail.</li>
          <li>Dados apagados conforme a LGPD.</li>
          <li>Essa ação não pode ser desfeita.</li>
        </ul>
      </div>
      <div class="cta ct-cta12">
        <button type="button" class="btn pri" data-back="/menu">Manter minha conta</button>
        <button type="button" class="btn ct-danger" id="del">Excluir conta permanentemente</button>
      </div>
    </main>`;
  },
  mount(root, _s, _p, { go }) {
    const btn = root.querySelector('#del');
    let t = 0;
    btn.addEventListener('click', () => {
      btn.disabled = true;
      btn.innerHTML = '<span class="spin ct-spin-red" aria-hidden="true"></span><span>Excluindo…</span>';
      t = setTimeout(() => {
        reset();
        toast('Conta excluída. Os dados deste aparelho foram apagados.');
        go('/', true);
      }, reduced() ? 150 : 900);
    });
    return () => clearTimeout(t);
  },
};

/* =====================================================================
   17 · Alterar e-mail (Figma 65:8858)
   ===================================================================== */
export const email = {
  title: 'Alterar e-mail',
  render(s) {
    return `<main class="screen ct-email">
      ${statusBar()}
      ${header({ title: 'Alterar e-mail', back: '/dados' })}
      <form class="body" id="ef" novalidate>
        <h1 class="t24 ct-h1">Qual o seu novo e-mail?</h1>
        <div class="field ct-e1"><p class="ct-lbl op7" id="cur-l">E-mail atual</p><p class="ct-ro" aria-labelledby="cur-l"><span class="op7">${esc(s.user.email)}</span></p></div>
        <div class="field ct-e2"><label for="em1">Novo e-mail</label><div class="box"><input id="em1" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" placeholder="nome@email.com" /></div></div>
        <div class="field ct-e3"><label for="em2">Confirme o novo e-mail</label><div class="box"><input id="em2" type="email" inputmode="email" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="nome@email.com" /></div></div>
        <p class="ct-match" id="match" aria-live="polite"></p>
        <div class="ct-hr" aria-hidden="true"></div>
        <section class="ct-code off" id="code" aria-labelledby="code-t">
          <h2 class="ct-h15" id="code-t">Código de verificação</h2>
          <p class="ct-s12 op7" id="sent">Vamos enviar um código para o novo e-mail.</p>
          <div class="otp ct-otp">
            <input id="otp" inputmode="numeric" autocomplete="one-time-code" maxlength="6" disabled aria-label="Código de 6 dígitos (na demo, qualquer código serve)" />
            <div class="otp-boxes" aria-hidden="true">${'<span></span>'.repeat(6)}</div>
          </div>
          <button type="button" class="resend" id="resend" disabled>Reenviar código em 0:30</button>
        </section>
        <div class="ct-e-aviso">${aviso('face-id-24', 'Ao atualizar, vamos pedir seu Face ID.')}</div>
      </form>
      <div class="cta"><button class="btn pri" id="go" type="submit" form="ef" disabled>Atualizar informação</button></div>
      ${sheet('sh-face', 'Confirme com Face ID', `
        <p class="sub ct-sheet-d">Olhe para a tela para autorizar a troca do e-mail.</p>
        <div class="bio" id="bio">${fig('face-id', '')}<span id="bio-t">Face ID</span></div>
        <div class="ct-sheet-btns"><button type="button" class="btn txt" data-close>Cancelar</button></div>`)}
    </main>`;
  },
  mount(root, state, _p, { go, save }) {
    const em1 = root.querySelector('#em1'), em2 = root.querySelector('#em2');
    const match = root.querySelector('#match');
    const code = root.querySelector('#code'), sent = root.querySelector('#sent');
    const otp = root.querySelector('#otp');
    const boxes = [...root.querySelectorAll('.otp-boxes span')];
    const resend = root.querySelector('#resend');
    const btn = root.querySelector('#go');
    const sh = sheetCtl(root, 'sh-face');
    let target = '', timer = 0, prev = 0, bioT = 0;

    const paintOtp = () => {
      const v = otp.value;
      const focused = document.activeElement === otp;
      boxes.forEach((b, i) => { b.textContent = v[i] || ''; b.classList.toggle('active', focused && i === Math.min(v.length, 5)); });
      if (v.length > prev && boxes[v.length - 1]) replay(boxes[v.length - 1], 'typed');
      prev = v.length;
      btn.disabled = !(target && v.length === 6);
    };
    const countdown = () => {
      let left = 30;
      resend.disabled = true;
      resend.textContent = 'Reenviar código em 0:30';
      clearInterval(timer);
      timer = setInterval(() => {
        left--;
        if (left <= 0) { clearInterval(timer); resend.disabled = false; resend.textContent = 'Reenviar código'; }
        else resend.textContent = `Reenviar código em 0:${String(left).padStart(2, '0')}`;
      }, 1000);
    };
    const check = () => {
      const a = em1.value.trim().toLowerCase(), b = em2.value.trim().toLowerCase();
      let ok = false, msg = '';
      if (a && b) {
        if (!EMAIL_RE.test(a)) msg = 'Confira o formato do e-mail.';
        else if (a !== b) msg = 'Os e-mails não conferem';
        else if (a === String(state.user.email).toLowerCase()) msg = 'Esse já é o seu e-mail atual.';
        else ok = true;
      }
      const cls = `ct-match${ok ? ' ok' : msg ? ' bad' : ''}`;
      const html = ok ? `${okIcon(16)}<span>Os e-mails conferem</span>` : msg ? `<span>${msg}</span>` : '';
      if (match.className !== cls || (msg && match.textContent !== msg)) { match.className = cls; match.innerHTML = html; }
      if (msg && a !== b) em2.setAttribute('aria-invalid', 'true'); else em2.removeAttribute('aria-invalid');
      const next = ok ? a : '';
      if (next !== target) {
        target = next;
        otp.value = ''; prev = 0;
        code.classList.toggle('off', !ok);
        otp.disabled = !ok;
        if (ok) {
          sent.textContent = `Enviado para ${a}`;
          replay(code, 'ct-sent');
          countdown();
        } else {
          sent.textContent = 'Vamos enviar um código para o novo e-mail.';
          clearInterval(timer); resend.disabled = true; resend.textContent = 'Reenviar código em 0:30';
        }
      }
      paintOtp();
    };
    em1.addEventListener('input', check);
    em2.addEventListener('input', check);
    em2.addEventListener('keydown', (e) => { if (e.key === 'Enter' && target) { e.preventDefault(); otp.focus(); } });
    otp.addEventListener('input', () => { otp.value = otp.value.replace(/\D/g, '').slice(0, 6); paintOtp(); });
    otp.addEventListener('focus', paintOtp);
    otp.addEventListener('blur', paintOtp);
    resend.addEventListener('click', () => { toast('Enviamos um novo código'); countdown(); otp.focus({ preventScroll: true }); });

    root.querySelector('#ef').addEventListener('submit', (e) => {
      e.preventDefault();
      if (!target) { replay(em2.closest('.box'), 'shake'); return; }
      if (otp.value.length !== 6) { replay(root.querySelector('.otp-boxes'), 'shake'); otp.focus(); return; }
      const bio = root.querySelector('#bio');
      bio.classList.remove('ok');
      root.querySelector('#bio-t').textContent = 'Face ID';
      sh.open();
      clearTimeout(bioT);
      bioT = setTimeout(() => {
        bio.classList.add('ok');
        root.querySelector('#bio-t').textContent = 'Pronto!';
        bioT = setTimeout(() => {
          state.user.email = target;
          save();
          sh.close().then(() => {
            toast('E-mail atualizado');
            if (history.state?.idx > 0) history.back();
            else go('/dados', true);
          });
        }, reduced() ? 100 : 600);
      }, reduced() ? 200 : 1200);
    });
    paintOtp();
    return () => { clearInterval(timer); clearTimeout(bioT); sh.stop(); };
  },
};

/* =====================================================================
   18 · Nova meta (Figma 65:8393) — atalho "1º aporte" → #/valor
   ===================================================================== */
const CUR = {
  'R$': { rate: 1, fund: 'global', note: 'O valor fica em cotas dos seus fundos.' },
  'US$': { rate: FX, fund: 'dolar', note: 'O valor fica em cotas de fundos em dólar.' },
  '€': { rate: 6.15, fund: 'europa', note: 'O valor fica em cotas de fundos em euro.' },
  '¥': { rate: 0.74, fund: 'global', note: 'O valor fica em cotas de fundos globais.' },
};
const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const nf0 = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
const nf2 = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const curVal = (cur, cents) => `${cur} ${nf2.format(cents / 100)}`;
const draft = { name: 'Adubo da safra 2027/28', cur: 'US$', cents: 4000000, by: 'Set/2027' };

function parseBy(txt) {
  const t = String(txt || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  let m = t.match(/^(\d{1,2})\s*[/\-. ]\s*(\d{2}|\d{4})$/), mo, y;
  if (m) { mo = Number(m[1]); y = Number(m[2]); }
  else if ((m = t.match(/^([a-z]{3})[a-z]*\.?\s*(?:de\s*)?[/\-. ]?\s*(\d{2}|\d{4})$/))) { mo = MONTHS.indexOf(m[1]) + 1; y = Number(m[2]); }
  else return null;
  if (y < 100) y += 2000;
  if (!(mo >= 1 && mo <= 12) || y < 2000 || y > 2100) return null;
  const now = new Date();
  const months = (y * 12 + mo) - (now.getFullYear() * 12 + now.getMonth() + 1) + 1;
  const label = `${MONTHS[mo - 1][0].toUpperCase()}${MONTHS[mo - 1].slice(1)}/${y}`;
  return { mo, y, months, label, iso: `${y}-${String(mo).padStart(2, '0')}` };
}

export const meta = {
  title: 'Nova meta',
  render() {
    const d = draft;
    return `<main class="screen ct-meta">
      ${statusBar()}
      ${header({ title: 'Nova meta', back: '/inicio' })}
      <form class="body" id="gf" novalidate>
        <h1 class="t24 ct-h1">Para que é a meta?</h1>
        <div class="field ct-mt24"><label for="g-name">Nome da meta</label>
          <div class="box"><input id="g-name" maxlength="40" autocomplete="off" placeholder="Ex.: Reforma da casa" value="${esc(d.name)}" /></div>
          <p class="err" id="e-name" aria-live="polite"></p></div>
        <p class="ct-lbl op7 ct-mt24" id="cur-l">Moeda do compromisso</p>
        <div class="chips ct-cur" role="radiogroup" aria-labelledby="cur-l">${Object.keys(CUR).map((c) =>
          `<button type="button" class="chip${c === d.cur ? ' on' : ''}" role="radio" aria-checked="${c === d.cur}" data-c="${c}">${c}</button>`).join('')}</div>
        <div class="ct-row2 ct-mt24">
          <div class="field"><label for="g-val">Valor</label>
            <div class="box"><input id="g-val" inputmode="numeric" autocomplete="off" value="${curVal(d.cur, d.cents)}" /></div>
            <p class="err" id="e-val" aria-live="polite"></p></div>
          <div class="field"><label for="g-by">Até quando</label>
            <div class="box"><input id="g-by" autocomplete="off" placeholder="Mês/Ano" value="${esc(d.by)}" /></div>
            <p class="err" id="e-by" aria-live="polite"></p></div>
        </div>
        <section class="ct-plan ct-rise" aria-live="polite" aria-label="Para chegar lá">
          <p class="ct-plan-k op7">Para chegar lá</p>
          <p class="ct-plan-v" id="pl-v"></p>
          <p class="ct-plan-s op7" id="pl-s"></p>
          <p class="ct-plan-n" id="pl-n"></p>
        </section>
        <div class="ct-fx ct-rise" id="fx" style="--i:1">${aviso('sino', 'Avisamos se o câmbio mudar', 'o valor da meta em reais.')}</div>
      </form>
      <div class="cta"><button class="btn pri" type="submit" form="gf" id="go">Criar meta e fazer o 1º aporte</button></div>
    </main>`;
  },
  mount(root, state, _p, { go, save }) {
    const name = root.querySelector('#g-name'), val = root.querySelector('#g-val'), by = root.querySelector('#g-by');
    const plV = root.querySelector('#pl-v'), plS = root.querySelector('#pl-s'), plN = root.querySelector('#pl-n');
    const fx = root.querySelector('#fx');
    let lastV = '';

    const plan = () => {
      const c = CUR[draft.cur];
      const when = parseBy(by.value);
      plN.textContent = c.note;
      if (!draft.cents || !when || when.months < 1) {
        plV.textContent = 'Guarde ≈ — por mês';
        plS.textContent = !draft.cents ? 'Informe o valor da meta.' : !when ? 'Informe até quando (mês/ano).' : 'Escolha um mês a partir de agora.';
        lastV = '';
        return null;
      }
      const monthly = draft.cents / 100 / when.months;
      const brl = monthly * c.rate;
      const v = `Guarde ≈ ${draft.cur} ${nf0.format(Math.round(monthly))} por mês`;
      const meses = `${when.months} ${when.months === 1 ? 'mês' : 'meses'}`;
      plV.textContent = v;
      plS.textContent = draft.cur === 'R$' ? `${meses} · até ${when.label}` : `≈ R$ ${nf0.format(Math.round(brl))} por mês · ${meses}`;
      if (lastV && v !== lastV) replay(plV, 'bump');
      lastV = v;
      return { monthly, brl, when };
    };
    const setErr = (input, id, msg) => {
      root.querySelector(id).textContent = msg;
      if (msg) { input.setAttribute('aria-invalid', 'true'); replay(input.closest('.box'), 'shake'); }
      else input.removeAttribute('aria-invalid');
    };

    root.querySelector('.ct-cur').addEventListener('click', (e) => {
      const b = e.target.closest('[data-c]');
      if (!b || b.dataset.c === draft.cur) return;
      draft.cur = b.dataset.c;
      root.querySelectorAll('.ct-cur .chip').forEach((x) => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); });
      val.value = curVal(draft.cur, draft.cents);
      fx.hidden = draft.cur === 'R$';
      plan();
    });
    val.addEventListener('input', () => {
      const digits = val.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 10);
      draft.cents = Number(digits) || 0;
      val.value = curVal(draft.cur, draft.cents);
      val.setSelectionRange(val.value.length, val.value.length);
      setErr(val, '#e-val', '');
      plan();
    });
    val.addEventListener('focus', () => requestAnimationFrame(() => val.setSelectionRange(val.value.length, val.value.length)));
    by.addEventListener('input', () => { draft.by = by.value; setErr(by, '#e-by', ''); plan(); });
    by.addEventListener('blur', () => { const w = parseBy(by.value); if (w) { by.value = draft.by = w.label; plan(); } });
    name.addEventListener('input', () => { draft.name = name.value; setErr(name, '#e-name', ''); });

    root.querySelector('#gf').addEventListener('submit', (e) => {
      e.preventDefault();
      const n = name.value.trim();
      const w = parseBy(by.value);
      let bad = false;
      if (!n) { setErr(name, '#e-name', 'Dê um nome para a meta.'); bad = true; }
      if (!draft.cents) { setErr(val, '#e-val', 'Informe o valor.'); bad = true; }
      if (!w) { setErr(by, '#e-by', 'Use mês/ano, ex.: Set/2027.'); bad = true; }
      else if (w.months < 1) { setErr(by, '#e-by', 'Escolha uma data futura.'); bad = true; }
      if (bad) return;
      const p = plan();
      const c = CUR[draft.cur];
      addGoal({ name: n, target: draft.cents / 100, currency: draft.cur, by: w.iso, monthly: Math.round(p.monthly), createdAt: new Date().toISOString() });
      const goal = state.goals[0];
      // 1º aporte: pedido novo já com o valor do mês (em reais), dentro dos limites do app
      const amount = Math.min(MAX, Math.max(MIN, Math.round(p.brl)));
      state.order = { ...newOrder(c.fund, amount), startedAt: Date.now(), goal: goal.id };
      save();
      toast(`Meta “${n}” criada`);
      go('/valor');
    });

    fx.hidden = draft.cur === 'R$';
    plan();
  },
};

/* =====================================================================
   20 · Extrato (Figma 65:8516)
   ===================================================================== */
const PERIODS = [['30', '30 dias'], ['90', '90 dias'], ['ano', 'Este ano'], ['per', 'Período']];
const CURS = [['all', 'Todas as moedas'], ['US$', 'US$'], ['€', '€'], ['¥', '¥'], ['R$', 'R$']];
const MONTH_FULL = ['JANEIRO', 'FEVEREIRO', 'MARÇO', 'ABRIL', 'MAIO', 'JUNHO', 'JULHO', 'AGOSTO', 'SETEMBRO', 'OUTUBRO', 'NOVEMBRO', 'DEZEMBRO'];
const xf = { period: '30', cur: 'all', from: '', to: '' };
const fundCur = (id) => (id === 'europa' ? '€' : 'US$');
const fx2 = FX.toFixed(2).replace('.', ',');

function txFiltered(s) {
  const now = Date.now();
  return (s.tx || []).filter((t) => {
    const at = new Date(t.at).getTime();
    if (xf.period === '30' && at < now - 30 * 864e5) return false;
    if (xf.period === '90' && at < now - 90 * 864e5) return false;
    if (xf.period === 'ano' && new Date(t.at).getFullYear() !== new Date().getFullYear()) return false;
    if (xf.period === 'per') {
      if (xf.from && at < new Date(`${xf.from}T00:00:00`).getTime()) return false;
      if (xf.to && at > new Date(`${xf.to}T23:59:59`).getTime()) return false;
    }
    // moedas envolvidas: o Pix em reais + a moeda do fundo
    if (xf.cur !== 'all' && !['R$', fundCur(t.fund)].includes(xf.cur)) return false;
    return true;
  }).sort((a, b) => new Date(b.at) - new Date(a.at));
}

function txHtml(s) {
  const rows = txFiltered(s);
  if (!rows.length) return '<p class="empty ct-empty">Nenhuma movimentação nesse filtro.</p>';
  const groups = [];
  rows.forEach((t) => {
    const d = new Date(t.at);
    const key = `${MONTH_FULL[d.getMonth()]} ${d.getFullYear()}`;
    let g = groups.find((x) => x.key === key);
    if (!g) groups.push((g = { key, list: [] }));
    g.list.push(t);
  });
  const receipts = new Set((s.receipts || []).map((r) => r.no));
  return groups.map((g) => `<h2 class="ct-sec op7">${g.key}</h2>
    <ul class="ct-card ct-tx">${g.list.map((t, i) => {
      const redeem = t.kind === 'redeem';
      const kind = redeem ? 'Resgate' : 'Investimento';
      const inner = `<span class="ct-sign" aria-hidden="true">${redeem ? '−' : '+'}</span>
        <span class="ct-tx-l"><span class="ct-tx-t">${kind}</span><span class="ct-tx-s op7">${esc(fund(t.fund).short)} · ${shortDate(t.at).split(' · ')[0]}</span></span>
        <span class="ct-tx-r"><span class="ct-tx-v">${redeem ? '+' : '−'} ${money(t.amount)}</span><span class="ct-tx-s op7">câmbio ${fx2}</span></span>`;
      return `<li style="--i:${Math.min(i, 7)}">${t.receiptNo && receipts.has(t.receiptNo)
        ? `<a class="ct-txr" href="#/comprovante?n=${encodeURIComponent(t.receiptNo)}" aria-label="${kind} de ${money(t.amount)} em ${dateTime(t.at)}, ${esc(fund(t.fund).short)}. Abrir comprovante">${inner}</a>`
        : `<div class="ct-txr">${inner}</div>`}</li>`;
    }).join('')}</ul>`).join('');
}

function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function exportCsv(s, rows) {
  const cpf = maskCpf(s.user.cpf || '');
  const lines = [['Data', 'Tipo', 'Fundo', 'Valor (R$)', 'Câmbio US$', 'Taxas (R$)', 'Finalidade', 'CPF', 'Comprovante']];
  rows.forEach((t) => lines.push([dateTime(t.at), t.kind === 'redeem' ? 'Resgate' : 'Investimento', fund(t.fund).name,
    (t.kind === 'redeem' ? '' : '-') + t.amount.toFixed(2).replace('.', ','), fx2, '0,00', 'Investimento no exterior', cpf, t.receiptNo || '']));
  return '\ufeff' + lines.map((l) => l.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\r\n');
}

function exportOfx(rows) {
  const d = (iso) => new Date(iso).toISOString().replace(/[-:T]/g, '').slice(0, 14);
  const tr = rows.map((t) => `<STMTTRN><TRNTYPE>${t.kind === 'redeem' ? 'CREDIT' : 'DEBIT'}<DTPOSTED>${d(t.at)}<TRNAMT>${(t.kind === 'redeem' ? '' : '-') + t.amount.toFixed(2)}<FITID>${t.receiptNo || d(t.at)}<MEMO>${t.kind === 'redeem' ? 'Resgate' : 'Investimento'} ${fund(t.fund).name}</STMTTRN>`).join('\n');
  return `OFXHEADER:100\nDATA:OFXSGML\nVERSION:102\nENCODING:UTF-8\n\n<OFX><BANKMSGSRSV1><STMTTRNRS><STMTRS><CURDEF>BRL<BANKTRANLIST>\n${tr}\n</BANKTRANLIST></STMTRS></STMTTRNRS></BANKMSGSRSV1></OFX>\n`;
}

export const extrato = {
  title: 'Extrato',
  render(s) {
    const chip = (group, [k, l], on) => `<button type="button" class="chip${on ? ' on' : ''}" role="radio" aria-checked="${on}" data-${group}="${k}">${l}</button>`;
    return `<main class="screen ct-extrato">
      ${statusBar()}
      ${header({ title: 'Extrato', back: '/inicio' })}
      <div class="body">
        <h1 class="sr-only">Extrato</h1>
        <div class="chips ct-chips1" role="radiogroup" aria-label="Período">${PERIODS.map((p) => chip('p', p, p[0] === xf.period)).join('')}</div>
        <div class="chips ct-chips2" role="radiogroup" aria-label="Moeda">${CURS.map((c) => chip('c', c, c[0] === xf.cur)).join('')}</div>
        <div id="tx" class="ct-txwrap" aria-live="polite">${txHtml(s)}</div>
        <div class="ct-tx-aviso">${aviso('documento', 'Cada linha traz data, taxa, câmbio,', 'finalidade e CPF/CNPJ.')}</div>
      </div>
      <div class="cta">
        <p class="ct-exp-note op7">PDF, CSV ou OFX — aceitos por sistemas contábeis</p>
        <button type="button" class="btn pri" id="exp">Exportar para o contador</button>
      </div>
      ${sheet('sh-exp', 'Exportar para o contador', `
        <p class="sub ct-sheet-d">Vai o extrato do filtro escolhido, com data, taxa, câmbio, finalidade e CPF/CNPJ.</p>
        <div class="ct-fmt">
          <button type="button" class="row-card" data-fmt="pdf"><span class="ct-fmt-b">PDF</span><span class="ct-fmt-l"><span class="fi-name">PDF</span><span class="fi-sub">Para ler, imprimir ou enviar</span></span>${seta()}</button>
          <button type="button" class="row-card" data-fmt="csv"><span class="ct-fmt-b">CSV</span><span class="ct-fmt-l"><span class="fi-name">CSV</span><span class="fi-sub">Planilhas e sistemas contábeis</span></span>${seta()}</button>
          <button type="button" class="row-card" data-fmt="ofx"><span class="ct-fmt-b">OFX</span><span class="ct-fmt-l"><span class="fi-name">OFX</span><span class="fi-sub">Importa direto no sistema do contador</span></span>${seta()}</button>
        </div>
        <button type="button" class="btn txt" data-close>Cancelar</button>`)}
      ${sheet('sh-per', 'Escolha o período', `
        <form id="per-f" class="ct-sheet-form" novalidate>
          <div class="ct-row2">
            <div class="field"><label for="per-de">De</label><div class="box"><input type="date" id="per-de" value="${xf.from}" /></div></div>
            <div class="field"><label for="per-ate">Até</label><div class="box"><input type="date" id="per-ate" value="${xf.to}" /></div></div>
          </div>
          <p class="err" id="per-err" aria-live="polite"></p>
          <div class="ct-sheet-btns">
            <button class="btn pri" type="submit">Aplicar</button>
            <button class="btn txt" type="button" data-close>Cancelar</button>
          </div>
        </form>`)}
    </main>`;
  },
  mount(root, state) {
    const box = root.querySelector('#tx');
    const exp = sheetCtl(root, 'sh-exp');
    const per = sheetCtl(root, 'sh-per');
    const paint = () => { box.innerHTML = txHtml(state); };
    const setOn = (sel, el) => root.querySelectorAll(sel).forEach((x) => { const on = x === el; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); });

    root.querySelector('.ct-chips1').addEventListener('click', (e) => {
      const b = e.target.closest('[data-p]');
      if (!b) return;
      if (b.dataset.p === 'per') { per.open(); return; }
      xf.period = b.dataset.p; setOn('.ct-chips1 .chip', b); paint();
    });
    root.querySelector('.ct-chips2').addEventListener('click', (e) => {
      const b = e.target.closest('[data-c]');
      if (!b) return;
      xf.cur = b.dataset.c; setOn('.ct-chips2 .chip', b); paint();
    });
    root.querySelector('#per-f').addEventListener('submit', (e) => {
      e.preventDefault();
      const de = root.querySelector('#per-de').value, ate = root.querySelector('#per-ate').value;
      const err = root.querySelector('#per-err');
      if (!de && !ate) { err.textContent = 'Escolha ao menos uma data.'; return; }
      if (de && ate && de > ate) { err.textContent = 'A data inicial vem antes da final.'; return; }
      err.textContent = '';
      xf.period = 'per'; xf.from = de; xf.to = ate;
      setOn('.ct-chips1 .chip', root.querySelector('[data-p="per"]'));
      per.close().then(paint);
    });

    root.querySelector('#exp').addEventListener('click', exp.open);
    root.querySelector('.ct-fmt').addEventListener('click', (e) => {
      const b = e.target.closest('[data-fmt]');
      if (!b) return;
      const rows = txFiltered(state);
      const stamp = new Date().toISOString().slice(0, 10);
      exp.close().then(() => {
        if (b.dataset.fmt === 'pdf') { window.print(); return; }
        if (b.dataset.fmt === 'csv') download(`extrato-uirapurus-${stamp}.csv`, exportCsv(state, rows), 'text/csv;charset=utf-8');
        else download(`extrato-uirapurus-${stamp}.ofx`, exportOfx(rows), 'application/x-ofx');
        toast(`Extrato em ${b.dataset.fmt.toUpperCase()} baixado`);
      });
    });
    return () => { exp.stop(); per.stop(); };
  },
};

/* =====================================================================
   Em breve (tela genérica, sem frame no Figma)
   ===================================================================== */
export const soon = {
  title: 'Em breve',
  render(_s, params) {
    const t = params.get('t') || 'Em breve';
    return `<main class="screen ct-soon">
      ${statusBar()}
      ${header({ title: '', back: '/inicio' })}
      <div class="body">
        <span class="ct-soon-ic" aria-hidden="true">${fig('icone-relogio')}</span>
        <h1 class="t24">${esc(t)}</h1>
        <p class="sub">Essa parte do app ainda está sendo preparada.<br>Por enquanto, explore o restante do protótipo.</p>
      </div>
      <div class="cta">
        <button type="button" class="btn pri" data-back="/inicio">Voltar</button>
        <a class="btn txt" href="#/inicio">Ir para o início</a>
      </div>
    </main>`;
  },
};
