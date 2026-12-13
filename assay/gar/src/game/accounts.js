// Accounts: who is keeping the ledger. Each account is its own save (run.js): its runs, the memories back, the
// roster, the ring and a run left open. Shown after the welcome note and from the ledger. Keyboard, pad and touch:
// up and down walk the buttons, Enter or A takes one, Esc or B goes back. Names are typed; a pad keeps the default.
import { accounts, makeAccount, renameAccount, deleteAccount, useAccount } from './run.js';

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ago = (t) => { if (!t) return 'not played yet'; const d = (Date.now() - t) / 60000; return d < 2 ? 'just now' : d < 60 ? `${Math.round(d)} minutes ago` : d < 60 * 36 ? `${Math.round(d / 60)} hours ago` : new Date(t).toLocaleDateString(); };
const furthest = (a) => a.pinned ? `the sun pinned${a.pinned > 1 ? ' ×' + a.pinned : ''}` : a.best ? `furthest: day ${a.best}` : 'no runs yet';

export function accountsMenu(ui, { onDone, first = false }) {
  let el = document.getElementById('acc');
  if (!el) {
    const st = document.createElement('style');
    st.textContent = `
      #acc{position:fixed;inset:0;z-index:41;display:none;place-items:center;background:radial-gradient(ellipse at 50% 40%,rgba(20,16,12,.55),rgba(10,8,6,.9));opacity:0;transition:opacity .35s;pointer-events:auto}
      #acc.show{opacity:1}
      #acc .wc{width:min(620px,94vw);max-height:90vh;display:grid;grid-template-rows:auto 1fr auto;box-sizing:border-box;border:1px solid #8d7f62;background:linear-gradient(180deg,var(--paper),var(--paper2));color:var(--ink);box-shadow:0 18px 60px rgba(0,0,0,.7);transform:rotate(.2deg)}
      #acc header{padding:18px 24px 8px}#acc h2{margin:2px 0 0;font-weight:500;letter-spacing:.18em;font-size:clamp(17px,2.4vw,22px)}
      #acc .lbl{font:600 11px ui-monospace,monospace;letter-spacing:.16em;text-transform:uppercase;opacity:.7}
      #acc .list{overflow:auto;padding:4px 24px 8px}
      #acc .row{display:grid;grid-template-columns:1fr auto auto;gap:6px;align-items:stretch;margin:0 0 8px}
      #acc .row .pick{text-align:left;margin:0;padding:9px 12px;text-transform:none;letter-spacing:.02em;font:500 14px/1.35 Georgia,serif}
      #acc .row .pick b{font:700 13px ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase;display:block}
      #acc .row .pick small{display:block;font:500 11.5px/1.5 ui-monospace,monospace;letter-spacing:.03em;opacity:.75}
      #acc .row.cur .pick{border-width:2px;background:rgba(201,162,74,.14)}
      #acc .row .pick .now{float:right;font:700 10px ui-monospace,monospace;letter-spacing:.16em;color:var(--red)}
      #acc .row .side{margin:0;font-size:10.5px;padding:6px 9px}
      #acc .row input{font:600 14px ui-monospace,monospace;letter-spacing:.06em;padding:8px 10px;border:2px solid var(--gilt);background:#fffaf0;color:var(--ink);width:100%;box-sizing:border-box}
      #acc .btn.sel{outline:2px solid var(--gilt);outline-offset:2px}
      #acc footer{display:flex;gap:10px;align-items:center;padding:10px 24px 16px;border-top:1px solid rgba(29,24,18,.35);flex-wrap:wrap}
      #acc footer .nav{font:500 11px ui-monospace,monospace;letter-spacing:.06em;opacity:.7;margin-left:auto}`;
    document.head.appendChild(st);
    el = document.createElement('div'); el.id = 'acc'; document.body.appendChild(el);
  }
  const M = { el, open: true, i: 0, btns: [], editing: null, sure: null };
  const draw = (focusId) => {
    const list = accounts(), pad = ui.mode === 'pad', touch = ui.mode === 'touch';
    el.innerHTML = `<div class="wc">
      <header><div class="lbl">${first ? 'Before the desk' : 'The ledger'} · accounts on this device</div><h2>Who is keeping the ledger?</h2></header>
      <div class="list">${list.map(a => `<div class="row${a.cur ? ' cur' : ''}" data-id="${a.id}">
        ${M.editing === a.id ? `<input maxlength="24" value="${esc(a.name)}" aria-label="Account name" spellcheck="false"><button class="btn side" data-act="save">Save</button><button class="btn side" data-act="cancel">Cancel</button>`
          : `<button class="btn pick" data-act="pick">${a.cur ? '<span class="now">IN USE</span>' : ''}<b>${esc(a.name)}</b><small>${a.runs ? `${a.runs} run${a.runs === 1 ? '' : 's'} · ${furthest(a)}` : 'No runs yet'} · ${a.mems} memories back · ${a.before} from before</small><small>${a.cont ? `A run left open: ${esc(a.cont.place)}. ` : ''}Last kept ${ago(a.last)}.</small></button>
             <button class="btn side" data-act="rename">Rename</button><button class="btn side${M.sure === a.id ? ' warn' : ''}" data-act="del">${M.sure === a.id ? 'Delete for good?' : 'Delete'}</button>`}
        </div>`).join('')}</div>
      <footer><button class="btn" data-act="new">New account</button><button class="btn" data-act="close">${first ? 'Keep this one' : 'Back'}</button>
        <span class="nav">${pad ? 'Stick: move · A: take · B: back' : touch ? 'Tap an account to use it' : 'W S or arrows: move · Enter: take · Esc: back'}</span></footer></div>`;
    M.btns = [...el.querySelectorAll('.btn, input')];
    for (const b of el.querySelectorAll('[data-act]')) b.onclick = (e) => { e.stopPropagation(); act(b.dataset.act, b.closest('.row')?.dataset.id); };
    const inp = el.querySelector('input');
    if (inp) { inp.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Enter') act('save', M.editing); else if (e.key === 'Escape') act('cancel'); }; setTimeout(() => { inp.focus(); inp.select(); }, 30); }
    let k = 0; if (focusId) { const f = M.btns.findIndex(b => b.closest('.row')?.dataset.id === focusId && (b.dataset.act === 'pick' || b.tagName === 'INPUT')); if (f >= 0) k = f; } else k = Math.max(0, M.btns.findIndex(b => b.closest('.row.cur') && b.dataset.act === 'pick'));
    M.sel(k, true);
  };
  M.sel = (i, quiet) => { const n = M.btns.length; if (!n) return; i = ((i % n) + n) % n; if (!quiet && i !== M.i) ui.sfx?.('move'); M.i = i; M.btns.forEach((b, k) => b.classList.toggle('sel', k === i)); M.btns[i].scrollIntoView?.({ block: 'nearest' });
 };
  M.move = (d) => { if (M.editing) return; M.sel(M.i + d);
    if (M.sure && M.btns[M.i].dataset.act !== 'del') { M.sure = null; const w = el.querySelector('.btn.warn'); if (w) { w.classList.remove('warn'); w.textContent = 'Delete'; } } };
  M.take = () => { const b = M.btns[M.i]; if (b && b.tagName !== 'INPUT') b.click(); };
  M.back = () => { if (M.editing) return act('cancel'); act('close'); };
  M.redraw = () => draw(M.btns[M.i]?.closest('.row')?.dataset.id);
  M.typing = () => !!M.editing;
  let changed = false;
  function act(a, id) {
    if (a === 'pick') { ui.sfx?.('ok'); useAccount(id); changed = true; return close(); }
    if (a === 'rename') { ui.sfx?.('page'); M.sure = null; M.editing = id; return draw(id); }
    if (a === 'save') { const v = el.querySelector('input')?.value; renameAccount(M.editing, v); ui.sfx?.('ok'); const was = M.editing; M.editing = null; return draw(was); }
    if (a === 'cancel') { const was = M.editing; M.editing = null; ui.sfx?.('back'); return draw(was); }
    if (a === 'del') { if (M.sure !== id) { M.sure = id; ui.sfx?.('move'); return draw(id), M.sel(M.btns.findIndex(b => b.closest('.row')?.dataset.id === id && b.dataset.act === 'del'), true); }
      M.sure = null; deleteAccount(id); changed = true; ui.sfx?.('back'); return draw(); }
    if (a === 'new') { makeAccount(); changed = true; ui.sfx?.('page'); const cur = accounts().find(x => x.cur); M.editing = cur.id; return draw(cur.id); }
    if (a === 'close') { ui.sfx?.('back'); return close(); }
  }
  function close() { if (!M.open) return; M.open = false; el.classList.remove('show'); setTimeout(() => { el.style.display = 'none'; }, 350); onDone?.(changed); }
  draw(); el.style.display = 'grid'; requestAnimationFrame(() => el.classList.add('show'));
  return M;
}
