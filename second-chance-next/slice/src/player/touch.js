/* PLAYER: the glass. The left thumb has a stick that is wherever it comes down and follows if it wanders; the right thumb turns the
   picture anywhere there is no button, and a thumb that is holding a button may turn it too, without letting go. The buttons are the ones that
   mean something now, and no others: in talk the answers are the buttons, so there are none. The one in reach says what it will do.
   Drawn in ui.layer('touch'); on a computer it is never made. */
const none = () => {};
/* where a thumb rests, counted from the corner in buttons: across, up, size */
const BIG = [0.78, 0.8, 1.22], NEXT = [2.02, 0.56, 0.95], OVER = [0.58, 2.06, 0.95], FAR = [1.86, 1.76, 0.88], OUT = [3.14, 0.52, 0.82];
const SETS = {
  street: [['use', BIG], ['attend', NEXT], ['step', OVER]], ladder: [['use', BIG], ['step', OVER]], hang: [['use', BIG], ['step', OVER]],
  fight: [['hit', BIG], ['step', NEXT], ['attend', OVER, 'touch_square'], ['power', FAR], ['use', OUT]],
  minute: [['putout', BIG, 'putout'], ['eyes', NEXT, 'touch_eyes'], ['name', OVER, 'name'], ['setdown', FAR, 'setdown'], ['leave', OUT, 'leave']], none: []
};
const TOP = [['pause', 0], ['coat', 1], ['nell', 2]], CSS = `
#scn .tp { position: absolute; inset: 0; pointer-events: auto; touch-action: none; }
#scn .tp button { position: absolute; padding: 0; border: 1.5px solid rgba(246,244,238,.5); border-radius: 50%; background: rgba(8,10,14,.5); color: #f6f4ee; font: 600 16px/1.05 "Archivo Narrow","Arial Narrow",Arial,sans-serif; transition: opacity .18s, background .12s; touch-action: none; overflow: hidden; }
#scn .tp button b { position: relative; font-weight: 600; pointer-events: none; padding: 0 .3em; display: block; } #scn .tp button i { position: absolute; inset: 0; border-radius: 50%; transform: scale(0); background: rgba(246,244,238,.4); pointer-events: none; }
#scn .tp button.dn { background: #f6f4ee; color: #0b0e14; } #scn .tp button.dim { opacity: .34; } #scn .tp button.top { font-size: 16px; border-color: rgba(246,244,238,.32); background: rgba(8,10,14,.34); }
#scn .tp .st { position: absolute; left: 0; top: 0; border: 1.5px solid rgba(246,244,238,.34); border-radius: 50%; opacity: 0; transition: opacity .16s; pointer-events: none; } #scn .tp .st.on { opacity: 1; } #scn .tp .st.rest { opacity: .3; }
#scn .tp .st i { position: absolute; left: 50%; top: 50%; border-radius: 50%; background: rgba(246,244,238,.42); } #scn .tp .st.far { border-color: rgba(246,244,238,.8); }
#scn.thumbs .l-minute .hint, #scn.thumbs .l-minute .m-key { display: none !important; } #scn.thumbs .l-minute .col { pointer-events: none; bottom: auto; top: 22%; } #scn.thumbs .l-minute .m-foot { bottom: 48%; max-width: 40%; }`;
export function makeTouch(game, P) {
  const T = { frame: none, buzz: none, layout: () => ({}) }; if (game.headless) return T;
  const { input, data, settings } = game, b = P.body, vis = [], stick = { id: -1, ox: 0, oy: 0, r: 56 }, look = { id: -1, x: 0, y: 0, v: 0 }; let pad = null, st = null, nub = null, set = null, size = 0, w = 0, h = 0, fast = false, on = null, words = 1, k0 = -1; const holds = new Map();
  const el = (tag, cls, to, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; if (to) to.append(e); return e; };
  T.buzz = ms => { try { if (navigator.vibrate && ms > 0) navigator.vibrate(Math.min(60, ms)); } catch (e) { /* no motor */ } };
  /* which set of buttons belongs to this moment */
  const mode = () => { const m = game.mode.now, o = game.flow.opening && game.flow.opening.stage; return o === 'words' || o === 'shot' || o === 'black' ? 'none' : m === 'minute' && (game.minute.reading || game.minute.printing) ? 'none' : m === 'fight' || m === 'minute' ? m : m !== 'street' ? 'none' : b.state === 'climb' ? 'ladder' : b.state === 'hang' ? 'hang' : 'street'; };
  const say = (a, id) => { if (id) return data.line(id); if (a === 'use' && set === 'hang') return data.line('touch_up'); if (a === 'use' && set === 'ladder') return data.line('climb_up'); if (a === 'step' && (set === 'ladder' || set === 'hang')) return data.line('touch_letgo'); return data.line('touch_' + a); };
  function build(m) {
    for (const [id, q] of holds) { input.touch(q.a, false); holds.delete(id); } set = m; size = Math.max(58, Math.min(86, Math.min(w, h) * 0.175)); words = Math.max(1, settings.get('text')); for (const v of vis) v.e.remove(); vis.length = 0; k0 = -1;
    const put = (a, x, y, s, text, cls, corner) => { const e = el('button', cls, pad); e.append(el('i'), el('b', '', null, text)); const d = Math.max(48, s); e.style.width = e.style.height = d + 'px'; e.style.right = `calc(${Math.round(x - d / 2)}px + env(safe-area-inset-right, 0px))`; e.style[corner] = `calc(${Math.round(y - d / 2)}px + env(safe-area-inset-${corner}, 0px))`; e.style.fontSize = Math.round(Math.min(22, Math.max(16, d * 0.22) * Math.min(1.35, words))) + 'px'; e.dataset.a = a; vis.push({ a, e, i: e.firstChild, b: e.lastChild, t: text, dim: false }); };
    for (const [a, p, id] of SETS[m]) put(a, p[0] * size + 10, p[1] * size + 8, p[2] * size, say(a, id), '', 'bottom'); if (m !== 'none') for (const [a, i] of TOP) if (i === 0 || m === 'street') put(a, 36 + i * 62, 34, 50, say(a), 'top', 'top');
    st.classList.toggle('rest', m !== 'none' && stick.id < 0); if (stick.id < 0) rest();
  }
  function rest() { stick.r = Math.max(46, Math.min(72, size * 0.86)); place(stick.r + 34, h - stick.r - 30); nub.style.transform = 'translate(-50%,-50%)'; }
  function place(x, y) { const r = stick.r; st.style.width = st.style.height = r * 2 + 'px'; nub.style.width = nub.style.height = r * 0.84 + 'px'; st.style.transform = `translate(${x - r}px, ${y - r}px)`; }
  function down(e) {
    if (e.pointerType !== 'touch') return; e.preventDefault(); e.stopPropagation(); game.bus.emit('input.gesture'); input.setDevice('touch'); const q = e.target.closest && e.target.closest('button');
    try { pad.setPointerCapture(e.pointerId); } catch (er) { /* a made-up finger */ }
    if (q) { const a = q.dataset.a; input.touch(a, true); q.classList.add('dn'); holds.set(e.pointerId, { a, q, x: e.clientX, y: e.clientY, turning: false }); if (a === 'putout' || a === 'attend') T.buzz(8); return; }
    if (set === 'none') { if (game.mode.is('scene') && !(game.flow.ending && game.flow.ending.page)) { input.touch('use', true); input.touch('use', false); } return; }   /* people are talking: a tap goes on */
    if (e.clientX < w * 0.44 && stick.id < 0) { stick.id = e.pointerId; stick.ox = Math.max(stick.r * 0.8, e.clientX); stick.oy = Math.min(h - stick.r * 0.6, e.clientY); place(stick.ox, stick.oy); st.classList.add('on'); st.classList.remove('rest'); move(e); } else if (look.id < 0) { look.id = e.pointerId; look.x = e.clientX; look.y = e.clientY; look.v = 0; }
  }
  function turn(dx, dy) { const d = Math.sqrt(dx * dx + dy * dy); look.v += (d - look.v) * 0.4; const k = 1.55 * Math.max(1, Math.min(1.7, 640 / Math.max(320, h))) * (0.72 + Math.min(0.5, look.v * 0.035)); input.touchLook(dx * k, dy * k * 0.8); }
  function move(e) {
    if (e.pointerId === stick.id) {
      let x = e.clientX - stick.ox, y = e.clientY - stick.oy, l = Math.sqrt(x * x + y * y); const r = stick.r; if (l > r * 1.3) { const k = 1 - r * 1.3 / l; stick.ox += x * k; stick.oy += y * k; place(stick.ox, stick.oy); x = e.clientX - stick.ox; y = e.clientY - stick.oy; l = r * 1.3; }
      const m = Math.min(1, Math.max(0, l / r - 0.13) / 0.8), c = l > 0 ? m / l : 0; input.touchStick(x * c, -y * c); const n = l > r ? r / l : 1; nub.style.transform = `translate(-50%,-50%) translate(${x * n}px, ${y * n}px)`; return;
    }
    const q = holds.get(e.pointerId); if (q) { const dx = e.clientX - q.x, dy = e.clientY - q.y; const l = Math.sqrt(dx * dx + dy * dy), k = q.turning ? 1 : (l - 16) / (l || 1); if (k <= 0) return; turn(dx * k, dy * k); q.turning = true; q.x = e.clientX; q.y = e.clientY; return; }
    if (e.pointerId === look.id) { turn(e.clientX - look.x, e.clientY - look.y); look.x = e.clientX; look.y = e.clientY; }
  }
  function up(e) { if (e.pointerId === stick.id) { stick.id = -1; input.touchStick(0, 0); st.classList.remove('on', 'far'); fast = false; st.classList.toggle('rest', set !== 'none'); rest(); } if (e.pointerId === look.id) look.id = -1; const q = holds.get(e.pointerId); if (q) { input.touch(q.a, false); q.q.classList.remove('dn'); holds.delete(e.pointerId); } }
  function make() {
    const lay = game.ui.layer && game.ui.layer('touch'); if (!lay) return; for (const e of [...lay.children]) if (e.matches('button, .stick')) e.remove();   /* the stand-in buttons of ui/index.js */ lay.append(el('style', '', null, CSS)); pad = el('div', 'tp', lay); st = el('div', 'st', pad); nub = el('i', '', st); w = innerWidth; h = innerHeight; size = 64; pad.addEventListener('pointerdown', down); pad.addEventListener('pointermove', move); for (const n of ['pointerup', 'pointercancel']) pad.addEventListener(n, up); pad.addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('resize', () => { w = innerWidth; h = innerHeight; if (pad) build(mode()); }); game.bus.on('settings.change', k => { if (k === 'text') build(mode()); }); game.bus.on('input.device', d => root(d)); root(input.device);
  }
  const root = d => { const t = d === 'touch'; if (t !== on) { on = t; document.getElementById('scn').classList.toggle('thumbs', t); } };
  const show = (v, text, dim) => { if (v.t !== text) { v.t = text; v.b.textContent = text; } if (v.dim !== dim) { v.dim = dim; v.e.classList.toggle('dim', dim); } };
  T.frame = () => {
    if (!pad) { if (!game.hooks.ready) return; make(); if (!pad) return; } if (input.device !== 'touch') return; const m = mode(); if (m !== set) build(m); if (P.sprinting !== fast) { fast = P.sprinting; st.classList.toggle('far', fast); }
    const t = game.act.best; if (set === 'street' || set === 'fight') { for (let i = 0; i < vis.length; i++) if (vis[i].a === 'use') show(vis[i], t ? t.verb || t.label : say('use'), !t); }
    else if (set === 'minute') {
      /* in the minute a button that could do nothing just now is a shadow of itself */
      const M = game.minute, may = M.may !== false, lit = !!M.near && M.model.isOn(M.near), k = Math.round((M.progress || 0) * 50) / 50; if (k !== k0) { k0 = k; vis[0].i.style.transform = `scale(${k})`; }
      show(vis[0], data.line(M.near && !lit ? 'undo' : 'putout'), !M.near || !may); show(vis[1], vis[1].t, !lit); show(vis[2], t ? t.verb || t.label : data.line('name'), !t); show(vis[3], vis[3].t, !may || !game.store.cards().length);
    }
  };
  /* for tests: what is on the glass */
  T.layout = () => ({ set, n: vis.length, items: vis.map(v => { const r = v.e.getBoundingClientRect(); return { a: v.a, t: v.b.textContent, x: r.left, y: r.top, w: r.width, h: r.height, fits: v.b.scrollWidth <= r.width + 1 }; }) }); return T;
}
