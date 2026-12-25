/**
 * The Controller section of the settings, whole: `mountPad(node, G)` fills [data-of="controller"] and gives the node `_input(I)`
 * (true if the press was used) and `_shown()`. What needs the whole screen opens on a sheet of its own (sheet.js). It draws
 * with the page's own `.set` rows and colours, and reads and writes only G.input.settings and G.input.bindings.
 */
import { ACTION, ACTIONS, BUTTONS, KEYS, SHORT } from './actions.js';
import { Sheet } from './sheet.js';
import { STICK, TRIGGER, VIB, ONCE, title } from './store.js';
import { shape } from './device.js';
import { controller, show, AT } from './draw.js';
import { setFocus, sideways } from '../ui/nav.js';

const CSS = `.ctl .who { margin: 1.2rem 0 1rem; } .ctl .who b { display: block; font: italic 500 var(--f5)/1.35 var(--serif); } .ctl .who span { display: block; font-size: var(--f2); opacity: .75; margin-top: .3rem; } .ctl h4 { margin: 3rem 0 .2rem; font: italic 500 1.9rem/1.3 var(--serif); }
.pic { display: block; width: 100%; height: auto; } .pic .halo { fill: #ff7d61; stroke: #ff7d61; stroke-width: 6; opacity: 0; transition: opacity .12s; } .pic .fill { fill: #fff; opacity: 0; } .pic .at .halo { opacity: .55; } .pic .down .halo { opacity: 1; } .pic .done { opacity: 1; } .pic.tick [data-b]:not(.done) { opacity: .4; } .pic [data-b] { transition: opacity .2s; }
.pb { min-height: 100%; display: flex; flex-direction: column; gap: 1.6rem; } .pb .lays { display: flex; flex-wrap: wrap; gap: .8rem; } .pb .field { position: relative; flex: 1; display: grid; grid-template-columns: minmax(15rem, 1fr) minmax(26rem, 1.7fr) minmax(15rem, 1fr); gap: 3.4rem; align-items: center; } .pb .side { display: flex; flex-direction: column; } .pb .side button { position: relative; display: flex; align-items: center; gap: 1rem; min-height: 4.4rem; border-bottom: 1px solid #ffffff24; font: 500 1.4rem/1.2 var(--sans); text-align: left; } .pb .side button .gl { width: 3rem; justify-content: center; height: 2.3rem; order: 2; } .pb .side button span { flex: 1; } .pb .side:first-child button { flex-direction: row-reverse; text-align: right; } .pb .side button::before { position: absolute; left: 0; opacity: 0; } body:not(.touch) .pb .side .padfocus { font-weight: 650; } body:not(.touch) .pb .side .padfocus::after { content: ''; position: absolute; left: 0; right: 0; bottom: -1px; height: 1px; background: var(--you); }
.pb svg.lines { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; overflow: visible; } .pb .lines path { fill: none; stroke: #ffffff30; stroke-width: 1; } .pb .lines .at { stroke: var(--you); stroke-width: 1.8; }
.pickl { position: absolute; inset: -9rem 0 0; z-index: 2; display: grid; place-items: center; animation: fade .2s; } #padSheet:has(.pickl) > header, #padSheet:has(.pickl) .pb > :not(.pickl) { opacity: 0; } .pb > * { transition: opacity .16s; } .pickl > div { width: min(62rem, 100%); max-height: 100%; overflow-y: auto; scrollbar-width: none; padding: 0 .4rem 2rem; } .pickl h3 { margin: 0 0 .6rem; font: 600 var(--h3)/1.2 var(--serif); display: flex; gap: .8rem; align-items: center; } .pickl .g { display: grid; grid-template-columns: 1fr 1fr; gap: 0 2.8rem; } .pickl .g button { display: grid; grid-template-columns: 1fr auto; align-items: center; align-content: center; column-gap: 1rem; min-height: 5rem; text-align: left; padding: .6rem 0; border-bottom: 1px solid #ffffff24; } .pickl .g b { font: 600 1.45rem/1.25 var(--sans); } .pickl .g small { grid-column: 1; font: 450 1.2rem/1.35 var(--sans); opacity: .72; } .pickl .g .gl { grid-row: 1 / 3; grid-column: 2; height: 2.2rem; opacity: .8; } .pickl .g .now b { color: var(--you); } body:not(.touch) .pickl .padfocus { border-bottom-color: var(--you); } body:not(.touch) .pickl .padfocus small { opacity: 1; } body:not(.touch) .pickl .g button:not(.padfocus) b { font-weight: 500; }
.feel { display: grid; grid-template-columns: 1fr 1fr; gap: 3rem 5rem; } .feel section { display: grid; grid-template-columns: 16rem 1fr; gap: 0 2.4rem; align-items: start; } .feel h3 { grid-column: 1 / 3; margin: 0 0 .8rem; font: italic 500 1.9rem/1.3 var(--serif); } .feel canvas { width: 16rem; height: 16rem; } .feel .all { grid-column: 1 / 3; } #padSheet .set em { flex: 1 1 7rem; max-width: 12rem; }
.test { display: grid; grid-template-columns: minmax(24rem, 1.35fr) minmax(24rem, 1fr); gap: 3.6rem; align-items: start; } .test .two { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; margin-bottom: 1.4rem; } .test canvas { width: 100%; aspect-ratio: 1; } .test .two b { display: block; font: 500 var(--f2)/1.4 var(--sans); opacity: .8; } .test .bar { position: relative; height: 2.4rem; margin: .2rem 0 .8rem; } .test .bar::before { content: ''; position: absolute; left: 0; right: 0; top: 50%; height: 2px; margin-top: -1px; background: #ffffff40; border-radius: 2px; } .test .bar u { position: absolute; left: 0; top: 50%; height: 4px; margin-top: -2px; border-radius: 2px; background: #fff; } .test .bar u.over { background: var(--you); } .test .bar i { position: absolute; top: .5rem; bottom: .5rem; width: 1.5px; background: #ffffffb0; } .test .jobs { display: flex; flex-wrap: wrap; gap: .9rem; } .test .last { min-height: 3.4rem; font: 600 var(--h3)/1.2 var(--serif); display: flex; align-items: center; gap: .9rem; margin-top: 1rem; }
.keysp { columns: 2; column-gap: 4rem; } .keysp button { display: flex; width: 100%; justify-content: space-between; align-items: center; gap: 1.2rem; min-height: 5rem; padding: .6rem 0; border-bottom: 1px solid #ffffff24; break-inside: avoid; text-align: left; } .keysp button > span b { font: 600 1.45rem/1.25 var(--sans); display: block; } .keysp button > span small { font: 450 1.2rem/1.35 var(--sans); opacity: .72; } #padSheet .keysp .wait { border-bottom-color: var(--you); } #padSheet .keysp .wait b { color: #ffb4a3; } body:not(.touch) .keysp .padfocus { border-bottom-color: var(--you); }
@media (max-aspect-ratio: 1.2) { .feel, .test, .pickl .g { grid-template-columns: 1fr; } .feel .all { grid-column: 1; } .feel section { grid-template-columns: 11rem minmax(0, 1fr); } .feel canvas { width: 11rem; height: 11rem; } #padSheet .feel .rows .set { font-size: 1.35rem; } #padSheet .feel .rows .set em { flex: 0 0 5.4rem; margin-right: 0; } .feel .rows .slide b { width: 4.6rem !important; } .keysp { columns: 1; } .pb .field { grid-template-columns: 1fr 1fr; gap: 0 2.4rem; align-items: start; align-content: start; } .pb .field .mid { grid-column: 1 / 3; grid-row: 1; padding: 0 2rem 1rem; } .pb .lines { display: none; } .pb .side:first-child button { flex-direction: row; text-align: left; } .pb .side:first-child button .gl { order: 2; } }
@media (max-height: 520px) and (min-aspect-ratio: 1.2) { .pb { gap: .8rem; } .pb .field { grid-template-columns: 19rem minmax(0, 1fr) 19rem; gap: 1.6rem; align-items: start; } .pb .side button { min-height: 4rem; font-size: 1.25rem; } .pb .mid { position: sticky; top: 0; } .test { grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr); gap: 2.4rem; } .test .two { gap: 1.2rem; margin-bottom: .6rem; } .test canvas { width: 11rem; display: block; } .feel { gap: 1.4rem 3rem; } .feel section { grid-template-columns: 9rem 1fr; gap: 0 1.6rem; } .feel canvas { width: 9rem; height: 9rem; } #padSheet .feel .set { font-size: 1.25rem; min-height: 4rem; padding: .7rem 0; } #padSheet .feel .set em { flex: 0 0 6rem; } .feel .slide b { width: 4.4rem !important; } #padSheet { padding-top: 4.4rem; } #padSheet h2 { font-size: 2.6rem; } #padSheet > header { display: flex; gap: 1.4rem; align-items: baseline; } #padSheet > header p { margin: 0; } }`;
const LEFT = [6, 4, 10, 8, 12, 14, 15, 13], RIGHT = [7, 5, 9, 3, 1, 2, 0, 11];
const pct = (x) => `${Math.round(x * 100)}%`, el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };

/* ------------------------------------------------------------ rows */

/** One thing to choose from a few. vals: [[value, word], ...] */
function choice(label, get, set, vals) {
  const b = el('<button type="button" class="set"></button>'), at = () => Math.max(0, vals.findIndex(([v]) => v === get())); b._draw = () => { b.innerHTML = `<span>${label}<i class="sr">: </i></span><b>${vals[at()][1]}</b>`; };
  const go = (d) => { set(vals[(at() + d + vals.length) % vals.length][0]); b._draw(); }; b._step = go; b.onclick = () => go(1); b._draw(); return b;
}
/** A number, from a to b; word(x) says it. */
function slider(label, get, set, a, z, step, word = pct) {
  const b = el('<button type="button" class="set slide"></button>'), put = (x) => { set(Math.max(a, Math.min(z, Math.round(x / step) * step))); b._draw(); };
  b._draw = () => { b.innerHTML = `<span>${label}<i class="sr">: </i></span><em><u style="width:${(100 * (get() - a)) / (z - a)}%"></u></em><b>${word(get())}</b>`; }; b._step = (d) => put(get() + d * step); b.onclick = () => {};
  const drag = (e) => { const r = b.querySelector('em').getBoundingClientRect(); if (e.clientX > r.left - 12) put(a + ((z - a) * Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)))); };
  b.addEventListener('pointerdown', (e) => { drag(e); b.setPointerCapture(e.pointerId); }); sideways(b); b.addEventListener('pointermove', (e) => { if (e.buttons) drag(e); }); b._draw(); return b;
}
const press = (label, fn, cls = 'bb') => { const b = el(`<button type="button" class="${cls}">${label}</button>`); b.onclick = fn; return b; };

/* ------------------------------------------------------------ the whole section */

export function mountPad(node, G) {
  if (!document.querySelector('#ctlCss')) { const st = el('<style id="ctlCss"></style>'); st.textContent = CSS; document.head.append(st); }
  const I = G.input, S = I.settings, B = I.bindings, sheet = new Sheet(G), save = () => I.saveSettings(); node.classList.add('ctl'); node.innerHTML = '<div class="who"><b></b><span></span></div>';
  const who = node.firstChild, rows = [], add = (r) => { rows.push(r); node.append(r); return r; }, head = (t) => node.append(el(`<h4>${t}</h4>`)), note = el('<p class="note"></p>');
  const lays = () => [['standard', 'Standard'], ['adventure', 'Adventure'], ['left', 'Left-handed'], ...(B.dev.own ? [['own', 'Your own']] : [])];
  const lay = el('<button type="button" class="set"></button>'), step = (d) => { const l = lays(), i = l.findIndex(([k]) => k === B.layout); B.use(l[(i + d + l.length) % l.length][0]); }; lay._step = step; lay.onclick = () => step(1); lay._draw = () => { lay.innerHTML = `<span>Layout<i class="sr">: </i></span><b>${lays().find(([k]) => k === B.layout)[1]}</b>`; note.textContent = B.layouts[B.layout]?.note || 'The one you made. It’s kept if you try another.'; }; add(lay); node.append(note);
  add(press('<span>Change the buttons</span>', () => sheet.open(buttonsPage(G)), 'set go')); add(press('<span>Sticks and triggers</span>', () => sheet.open(feelPage(G)), 'set go')); add(press('<span>Test the controller</span>', () => sheet.open(testPage(G)), 'set go')); add(press('<span>Change the keys</span>', () => sheet.open(keysPage(G)), 'set go'));
  head('Camera'); const speed = (x) => pct(x);
  add(slider('Turning speed', () => S.lookX, (v) => { S.lookX = v; save(); }, 0.3, 2.5, 0.1, speed)); add(slider('Tilting speed', () => S.lookY, (v) => { S.lookY = v; save(); }, 0.3, 2.5, 0.1, speed));
  const onoff = [[false, 'No'], [true, 'Yes']]; add(choice('Left and right turned over', () => S.invertX, (v) => { S.invertX = v; save(); }, onoff)); add(choice('Up and down turned over', () => S.invertY, (v) => { S.invertY = v; save(); }, onoff));
  add(choice('Camera follows her', () => S.assist, (v) => { S.assist = v; save(); }, [['off', 'never'], ['some', 'when left alone'], ['lots', 'closely']])); add(choice('Lock-on help', () => S.lock, (v) => { S.lock = v; save(); }, [['off', 'only while guarding'], ['some', 'some'], ['lots', 'a lot']]));
  head('Holding'); for (const [k, t] of Object.entries(ONCE)) add(choice(t, () => S.once[k], (v) => { S.once[k] = v; save(); }, [[false, 'while held'], [true, 'press once']]));
  node.append(el('<p class="note">Pressed once, it goes on until you press again. A run also stops when she does, and a long press when she walks off.</p>'));
  head('Vibration'); add(choice('Vibration', () => S.rumble, (v) => { S.rumble = v; save(); if (v) I.rumble(0.4, 0.4, 200, 'ui'); }, [[true, 'on'], [false, 'off']]));
  const FEEL = { steps: [0.35, 0.2, 120], fights: [0.7, 0.4, 150], city: [0.4, 0.5, 260], ui: [0.12, 0.32, 40] }; for (const [k, t] of Object.entries(VIB)) add(slider(t, () => S.vib[k], (v) => { S.vib[k] = v; save(); I.rumble(...FEEL[k], k); }, 0, 1.5, 0.25));
  node.append(el('<p class="note">Kept for each controller by itself: the layout, the sticks and the triggers. View and Menu held together for three seconds put the buttons back from anywhere.</p>')); { const p = node.lastChild; p.innerHTML = I.say(p.textContent.replace('View and Menu', '{b:8} and {b:9}')); }

  const draw = () => { const gp = I.pad(); const no = !gp && I.pads.refused; who.querySelector('b').textContent = gp ? title(gp) : no ? 'This page can’t see controllers' : 'No controller yet'; who.querySelector('span').textContent = gp ? '' : no ? 'The app or page it’s shown in doesn’t let it. Open the game’s link in a browser by itself, and it should. Fingers and keys work here as ever.' : 'Connect one by cable or Bluetooth, and press any button on it.'; for (const r of rows) r._draw?.(); };
  node._shown = draw; node._sheet = sheet; let last = performance.now(), had; node._input = (J) => { const t = performance.now(), dt = Math.min(0.1, (t - last) / 1000); last = t; const gp = I.pad()?.id; if (gp !== had) { had = gp; draw(); } return sheet.input(J, dt); };
  sheet.onclose = draw; B.on(draw); draw(); return node;
}

/* ------------------------------------------------------------ the buttons, on the controller itself */

function buttonsPage(G) {
  const I = G.input, B = I.bindings; let root, lines, pick = null, at = -1; const P = { title: 'The buttons', sub: 'Choose a button, then what it should do. In menus they never change.' };
  const name = (b) => ACTION[B.action(b)].name, row = (b) => { const r = press('', () => open(b), ''); r.dataset.btn = b; r._draw = () => { r.innerHTML = `${I.glyph('b:' + b)}<span>${name(b)}</span>`; }; return r; };
  const refresh = () => { root.querySelectorAll('[data-btn]').forEach((r) => r._draw()); root.querySelectorAll('[data-lay]').forEach((b) => b.classList.toggle('on', b.dataset.lay === B.layout)); };
  function wires() {
    const f = root.querySelector('.field'), pic = f.querySelector('.pic'), R = f.getBoundingClientRect(), Q = pic?.getBoundingClientRect(); if (!Q?.width) return; const k = Q.width / 560;
    lines.innerHTML = [...f.querySelectorAll('[data-btn]')].map((r) => { const b = +r.dataset.btn, q = r.getBoundingClientRect(), L = LEFT.includes(b), x = (L ? q.right : q.left) - R.left, y = q.top + q.height / 2 - R.top, [ax, ay] = AT[b], X = Q.left - R.left + (ax - 20) * k, Y = Q.top - R.top + (ay + 4) * k, m = x + (L ? 1 : -1) * 34; return `<path data-l="${b}" class="${b === at ? 'at' : ''}" d="M${x} ${y}H${m}L${X} ${Y}"/>`; }).join('');
  }
  function light(b) { at = b; root.querySelectorAll('.pic [data-b]').forEach((g) => g.classList.toggle('at', +g.dataset.b === b)); lines.querySelectorAll('path').forEach((l) => l.classList.toggle('at', +l.dataset.l === b)); }
  function open(b) {
    light(b); const now = B.action(b); pick = el(`<div class="pickl" data-device="pad"><div><h3>${I.glyph('b:' + b)} should…</h3><div class="g"></div></div></div>`); const g = pick.querySelector('.g');
    for (const a of ACTIONS) { const r = press(`<b>${a.name}</b><small>${a.does}${a.fight && a.fight !== a.does ? `. In a fight: ${a.fight[0].toLowerCase()}${a.fight.slice(1)}` : ''}</small>${I.glyph('b:' + B.button(a.id))}`, () => { const res = B.set(a.id, b); shut(); refresh(); P.sheet.say(res.text); G.sound.ui?.('open'); }, a.id === now ? 'now' : ''); g.append(r); if (a.id === now) r.setAttribute('data-first', ''); }
    root.append(pick); P.root = pick; setFocus(pick, g.querySelector('.now'));
  }
  function shut() { if (!pick) return false; pick.remove(); pick = null; P.root = null; setFocus(P.sheet.el, root.querySelector(`[data-btn="${at}"]`)); return true; }
  P.build = (m) => {
    root = el('<div class="pb"><div class="lays"></div><div class="field" data-device="pad"><div class="side"></div><div class="mid"></div><div class="side"></div><svg class="lines"></svg></div></div>'); m.append(root); lines = root.querySelector('.lines'); const L = root.querySelector('.lays');
    for (const [k, l] of Object.entries(B.layouts)) { const b = press(l.name, () => { B.use(k); refresh(); P.sheet.say(l.note); }); b.dataset.lay = k; L.append(b); }
    const sw = press('', () => { B.setSwap(!B.dev.swap); sw._t(); refresh(); P.sheet.say(B.dev.swap ? 'The right stick walks now, and the left one looks.' : 'The left stick walks, and the right one looks.'); }); sw._t = () => { sw.textContent = B.dev.swap ? 'Sticks: swapped' : 'Sticks: as usual'; }; sw._t(); L.append(sw); L.append(press('Put everything back', () => { B.reset(); refresh(); sw._t(); P.sheet.say('Everything is where it was to begin with.'); }));
    P.off = B.on(() => { sw._t(); refresh(); }); const [a, , c] = root.querySelectorAll('.side, .mid'); LEFT.forEach((b) => a.append(row(b))); RIGHT.forEach((b) => c.append(row(b))); root.querySelector('.mid').innerHTML = controller(); refresh(); requestAnimationFrame(wires); setTimeout(wires, 80); P.ro = new ResizeObserver(wires); P.ro.observe(root); a.firstChild.setAttribute('data-first', '');
  };
  P.focus = (e) => { if (!pick) light(e?.dataset.btn !== undefined ? +e.dataset.btn : -1); };
  // a button with no work in a menu shows where it is when it's pressed
  P.listen = (kind, b) => { if (kind !== 'pad' || pick || ![2, 3, 6, 7, 10, 11].includes(b)) return undefined; const r = root.querySelector(`[data-btn="${b}"]`); setFocus(P.sheet.el, r); light(b); P.sheet.say(`${SHORT[b]}: ${ACTION[B.action(b)].does.toLowerCase()}. {confirm} to change it.`); return true; };
  P.back = shut; P.close = () => { P.off?.(); P.ro?.disconnect(); }; return P;
}

/* ------------------------------------------------------------ the sticks and the triggers */

/** One stick, live: what it says (a white ring), and what the game makes of it (hers). */
function dial(cv, raw, D, trail) {
  const d = Math.min(2, devicePixelRatio || 1), n = Math.round((cv.clientWidth || 200) * d); if (cv.width !== n || cv.height !== n) cv.width = cv.height = n; const g = cv.getContext('2d'), R = n * 0.45, m = Math.min(1, Math.hypot(...raw)); g.setTransform(1, 0, 0, 1, n / 2, n / 2); g.clearRect(-n, -n, 2 * n, 2 * n); g.lineCap = 'round';
  g.fillStyle = '#0b141c40'; g.beginPath(); g.arc(0, 0, R * 1.08, 0, 7); g.fill(); g.strokeStyle = '#fff'; for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2, b = i % 6 === 0, r = R * (b ? 0.93 : 0.96); g.globalAlpha = b ? 0.9 : 0.4; g.lineWidth = (b ? 1.5 : 1.1) * d; g.beginPath(); g.moveTo(Math.cos(a) * r, Math.sin(a) * r); g.lineTo(Math.cos(a) * R, Math.sin(a) * R); g.stroke(); } g.globalAlpha = 1;
  const c = (r, col, w, fill) => { g.beginPath(); g.arc(0, 0, r, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } if (col) { g.strokeStyle = col; g.lineWidth = w * d; g.stroke(); } }; c(R * D.outer * 0.93, '#ffffff50', 1); c(R * D.inner * 0.93, '#ffffffa0', 1, '#ffffff1c');
  if (trail) { g.fillStyle = '#ffffff70'; for (const [x, y] of trail) g.fillRect(x * R - d / 2, y * R - d / 2, d, d); } else { g.strokeStyle = '#ffffff70'; g.lineWidth = 1.2 * d; g.beginPath(); for (let i = 0; i <= 40; i++) { const x = i / 40, y = shape(x, 0, D)[0]; g.lineTo((x * 2 - 1) * R * 0.62, (0.5 - y) * 2 * R * 0.62); } g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc((m * 2 - 1) * R * 0.62, (0.5 - shape(m, 0, D)[0]) * 2 * R * 0.62, 2.6 * d, 0, 7); g.fill(); }
  const [x, y] = shape(raw[0], raw[1], D); g.lineWidth = 1.5 * d; g.strokeStyle = '#fff'; g.beginPath(); g.arc(raw[0] * R * 0.93, raw[1] * R * 0.93, 8 * d, 0, 7); g.stroke(); g.fillStyle = '#ff7d61'; g.beginPath(); g.arc(x * R * 0.93, y * R * 0.93, 5 * d, 0, 7); g.fill();
}
function feelPage(G) {
  const I = G.input, B = I.bindings, P = { title: 'Sticks and triggers', sub: 'The ring is the stick. The dot is what she does with it.' }, cvs = {}; let bars; const all = [];
  P.build = (m) => {
    const root = el('<div class="feel"></div>'); m.append(root); const keep = () => I.saveSettings();
    for (const [k, t] of [['left', 'Left stick'], ['right', 'Right stick']]) {
      const s = el(`<section><h3>${t}</h3><canvas></canvas><div class="rows"></div></section>`), r = s.querySelector('.rows'), D = () => B.dev[k]; cvs[k] = s.querySelector('canvas'); root.append(s);
      const l = [slider('Ignore the first', () => D().inner, (v) => { D().inner = v; keep(); }, 0, 0.5, 0.02), slider('All the way at', () => D().outer, (v) => { D().outer = v; keep(); }, 0.62, 1, 0.02), slider('Gentle at first', () => D().curve, (v) => { D().curve = v; keep(); }, 0.6, 3, 0.1, (v) => (v < 0.95 ? 'sharper' : v < 1.15 ? 'no' : v < 1.6 ? 'a little' : v < 2.2 ? 'yes' : 'very'))]; r.append(...l); all.push(...l);
    }
    const a = el('<section class="all test" style="display:block"><h3>Triggers</h3><div class="two"><div><b>LT</b><div class="bar"><u></u><i></i></div></div><div><b>RT</b><div class="bar"><u></u><i></i></div></div></div></section>'); root.append(a); bars = a.querySelectorAll('.bar'); const t = slider('Counts as pressed at', () => B.dev.trigger, (v) => { B.dev.trigger = v; keep(); }, 0.06, 0.9, 0.04); all.push(t); a.append(t); const back = press('Back to the ordinary feel', () => { Object.assign(B.dev, { left: { ...STICK.left }, right: { ...STICK.right }, trigger: TRIGGER }); keep(); all.forEach((x) => x._draw()); P.sheet.say('As it was to begin with.'); }); back.style.marginTop = '.9rem'; a.append(back);
  };
  P.frame = () => { const s = I.state; for (const [k, i] of [['left', 0], ['right', 2]]) dial(cvs[k], s ? [s.axes[i], s.axes[i + 1]] : [0, 0], B.dev[k]); bars.forEach((b, i) => { b.firstChild.style.width = pct(s ? s.value[6 + i] : 0); b.lastChild.style.left = pct(B.dev.trigger); b.firstChild.className = s?.down[6 + i] ? 'over' : ''; }); };
  return P;
}

/* ------------------------------------------------------------ the test */

const HOW = { standard: 'The browser knows this one, and so does the game.', known: 'The browser doesn’t name its buttons, but the game knows this kind.', taught: 'You’ve shown the game which button is which.', guess: 'Neither the browser nor the game knows this one. If the wrong button lights up, show it which is which.' };
function testPage(G) {
  const I = G.input, B = I.bindings, P = { title: 'Test the controller', sub: '' }; let root, pic, cl, cr, bars, last, acts, job = null, trail = [[], []], seen = new Set(), how = null, idle = 0, offer = null;
  const say = (t) => P.sheet.say(t), end = (t) => { job = null; pic.classList.remove('tick'); pic.querySelectorAll('[data-b]').forEach((g) => g.classList.remove('done', 'at')); P.sheet.hold(false); P.sheet.way(); if (t !== undefined) say(t); buttons(); };
  const start = (j) => { job = { t: 0, ...j }; P.sheet.hold(true); offer = null; buttons(); };
  function buttons() {
    const list = job ? [] : [...(offer ? [[offer.text, offer.go]] : []), ['Try every button', every], ['Do the sticks rest?', drift], ['Shake it', shake], ['Show it which button is which', teach], ...(B.dev.wiring ? [['Forget which button is which', () => { B.dev.wiring = null; I.pads.rewire(); I.saveSettings(); how = null; end('Forgotten. It goes by what the browser says again.'); }]] : [])];
    acts.innerHTML = ''; for (const [t, f] of list) acts.append(press(t, f)); if (list.length) setFocus(P.sheet.el, acts.firstChild);
  }
  /* every button, once */
  function every() { seen = new Set(); pic.classList.add('tick'); start({ kind: 'every' }); P.sheet.way('{b:1} Hold to stop'); say('Press them all, in any order.'); }
  /* the sticks, let go of */
  function drift() { start({ kind: 'drift', n: 0, max: [0, 0, 0, 0], lo: [1, 1], hi: [0, 0] }); trail = [[], []]; P.sheet.way('Listening…'); say('Let go of everything, and leave it alone for a moment.'); }
  function drifted() {
    const s = job.max, D = B.dev, rest = [s[0], s[1]], word = (x) => x.toFixed(2).replace(/^0/, ''); if (Math.max(job.hi[0] - job.lo[0], job.hi[1] - job.lo[1]) > 0.25) { end('That was somebody moving it. Put it down flat and try again.'); return; }
    const want = rest.map((r, i) => Math.min(0.5, Math.max([STICK.left, STICK.right][i].inner, Math.ceil((r + 0.05) * 50) / 50))), bad = [0, 1].filter((i) => rest[i] > [D.left, D.right][i].inner - 0.02), pull = Math.max(s[2], s[3]), stiff = pull > B.dev.trigger * 0.7;
    if (bad.length || stiff) offer = { text: 'Set it so that it does nothing by itself', go: () => { if (bad.includes(0)) D.left.inner = want[0]; if (bad.includes(1)) D.right.inner = want[1]; if (stiff) D.trigger = Math.min(0.8, Math.ceil((pull * 1.5 + 0.05) * 25) / 25); I.saveSettings(); offer = null; end(`Done. The left stick ignores its first ${word(D.left.inner)}, the right its first ${word(D.right.inner)}${stiff ? `, and a trigger counts from ${word(D.trigger)}` : ''}.`); } };
    end(bad.length ? `The ${bad.length > 1 ? 'sticks drift' : `${bad[0] ? 'right' : 'left'} stick drifts`}: ${bad.map((i) => word(rest[i])).join(' and ')} with nobody touching ${bad.length > 1 ? 'them' : 'it'}.` : stiff ? `The sticks are fine. A trigger never quite lets go: ${word(pull)}.` : `They rest at ${word(rest[0])} and ${word(rest[1])}. That’s well inside what the game ignores.`);
  }
  /* the motors, one at a time */
  function shake() {
    const v = I.pad()?.vibrationActuator; if (!v?.playEffect) { end('This browser can’t shake this controller.'); return; } const can = v.effects?.includes('trigger-rumble');
    start({ kind: 'shake', n: 0, list: [['The heavy one, on the left.', 'dual-rumble', { strongMagnitude: 1, weakMagnitude: 0 }], ['The light one, on the right.', 'dual-rumble', { strongMagnitude: 0, weakMagnitude: 1 }], ...(can ? [['The left trigger.', 'trigger-rumble', { strongMagnitude: 0, weakMagnitude: 0, leftTrigger: 1, rightTrigger: 0 }], ['The right trigger.', 'trigger-rumble', { strongMagnitude: 0, weakMagnitude: 0, leftTrigger: 0, rightTrigger: 1 }]] : [])] }); P.sheet.way('Shaking…');
  }
  /* which button is which: 16 presses and four pushes, for a controller nobody knows */
  const ASK = [...BUTTONS.map((b, i) => [`Press ${b}.`, i]), ['Push the left stick to the right.', 'lx'], ['Push the left stick down.', 'ly'], ['Push the right stick to the right.', 'rx'], ['Push the right stick down.', 'ry']];
  function teach() { const gp = I.pad(); if (!gp) { end('Plug a controller in first.'); return; } start({ kind: 'teach', i: 0, b: [], a: [], miss: 0, rest: { a: [...gp.axes], b: gp.buttons.map((x) => x.value || +x.pressed) }, free: false }); P.sheet.way('Esc or wait: stop'); ask(); }
  function ask() { const [t, k] = ASK[job.i]; job.t = 0; pic.querySelectorAll('[data-b]').forEach((g) => g.classList.toggle('at', +g.dataset.b === (typeof k === 'number' ? k : k[0] === 'l' ? 10 : 11))); say(`${t} <small>If it hasn’t got one, wait.</small>`); }
  function taught(dt) {
    const gp = I.pad(); if (!gp) { end('It’s gone. Nothing was changed.'); return; } const j = job, st = typeof ASK[j.i][1] === 'string', b = gp.buttons.findIndex((x, i) => (x.value || +x.pressed) > 0.5 && j.rest.b[i] < 0.5), a = gp.axes.map((x, i) => Math.abs(x - j.rest.a[i])), ai = a.indexOf(Math.max(...a, 0)), moved = a[ai] > 0.6; j.t += dt;
    if (!j.free) { if (b < 0 && !(a[ai] > 0.3)) j.free = true; else return; }
    let got; if (st) { if (moved) got = ai; } else if (b >= 0) got = b; else if (moved) { const r = j.rest.a[ai], v = gp.axes[ai]; got = r < -0.8 ? `a${ai}` : Math.abs(r) > 1.1 ? `h${ai}` : `a${ai}${v > 0 ? '+' : '-'}`; }
    if (got === undefined && j.t < 7) return; if (got === undefined && ++j.miss >= 3) { end('Nobody’s answering, so nothing was changed.'); return; } if (got !== undefined) { j.miss = 0; G.sound.ui?.('select'); } const k = ASK[j.i][1]; if (st) j.a.push(got ?? { lx: 0, ly: 1, rx: 2, ry: 3 }[k]); else j.b[k] = got ?? null; j.free = false; j.i++;
    if (j.i < ASK.length) { ask(); return; } j.b[16] = null; B.dev.wiring = { b: Array.from(j.b, (x) => x ?? null), a: j.a }; I.pads.rewire(); I.saveSettings(); how = null; end('That’s all of them. It’ll be remembered for this controller.');
  }
  P.build = (m) => {
    root = el(`<div class="test"><div><div class="p"></div><div class="last"></div></div><div><div class="two"><div><b>Left stick</b><canvas></canvas></div><div><b>Right stick</b><canvas></canvas></div></div><div class="two"><div><b>LT</b><div class="bar"><u></u><i></i></div></div><div><b>RT</b><div class="bar"><u></u><i></i></div></div></div><div class="jobs"></div></div></div>`); m.append(root);
    root.querySelector('.p').innerHTML = controller(); pic = root.querySelector('.pic'); [cl, cr] = root.querySelectorAll('canvas'); bars = root.querySelectorAll('.bar'); last = root.querySelector('.last'); acts = root.querySelector('.jobs'); buttons();
  };
  P.listen = (kind, b) => {
    if (kind === 'key') { if (job && b === 'Escape') { end(job.kind === 'teach' ? 'Stopped. Nothing was changed.' : ''); return true; } return job ? true : undefined; }
    if (job?.kind === 'every') { seen.add(b); pic.querySelector(`[data-b="${b}"]`)?.classList.add('done'); G.sound.ui?.('move'); if (seen.size >= 16) end('All sixteen. Nothing wrong with those.'); else say(`${seen.size} of 16.`); } if (!job) return b === 8 || b === 9 ? undefined : false; return true;
  };
  P.frame = (dt) => {
    const s = I.state, gp = s?.gp || I.pad(); if (how !== (gp ? gp.id + gp.mapping + (s?.w.how || '') : '')) { how = gp ? gp.id + gp.mapping + (s?.w.how || '') : ''; P.sheet.el.querySelector('header p').textContent = gp ? `${title(gp)}. ${HOW[s?.w.how || 'standard']}` : 'Nothing is plugged in. Press any button on a controller.'; }
    const on = s ? s.down.map((d, i) => (d ? i : -1)).filter((i) => i >= 0 && i < 16) : []; show(pic, { on, sticks: s ? s.axes : [0, 0, 0, 0], pulls: s ? [s.value[6], s.value[7]] : [0, 0] });
    if (s) for (const k of [0, 1]) { trail[k].push([s.axes[k * 2], s.axes[k * 2 + 1]]); if (trail[k].length > 160) trail[k].shift(); } dial(cl, s ? [s.axes[0], s.axes[1]] : [0, 0], B.dev.left, trail[0]); dial(cr, s ? [s.axes[2], s.axes[3]] : [0, 0], B.dev.right, trail[1]);
    bars.forEach((b, i) => { b.firstChild.style.width = pct(s ? s.value[6 + i] : 0); b.lastChild.style.left = pct(B.dev.trigger); });
    if (on.length) { const b = on.at(-1); if (P.lit !== b) { P.lit = b; last.innerHTML = `${I.glyph('b:' + b)} ${ACTION[B.action(b)].name}`; } }
    if (!job) return; job.t += dt; if (!gp) { end('It’s gone.'); return; }
    if (job.kind === 'every') { idle = s?.down[1] ? idle + dt : 0; if (idle > 1 || job.t > 90) end(seen.size ? `${seen.size} of 16 answered. ${16 - seen.size > 5 ? '' : `Not: ${SHORT.filter((_, i) => !seen.has(i)).join(', ')}.`}` : ''); }
    else if (job.kind === 'drift' && s && job.t > 0.8) { job.n++; const r = [Math.hypot(s.axes[0], s.axes[1]), Math.hypot(s.axes[2], s.axes[3]), s.value[6], s.value[7]]; r.forEach((x, i) => (job.max[i] = Math.max(job.max[i], x))); for (const k of [0, 1]) { job.lo[k] = Math.min(job.lo[k], r[k]); job.hi[k] = Math.max(job.hi[k], r[k]); } if (job.t > 3) drifted(); }
    else if (job.kind === 'shake' && job.t > job.n * 0.9) { const x = job.list[job.n++]; if (!x) { end('That was all of them.'); return; } say(x[0]); try { gp.vibrationActuator.playEffect(x[1], { duration: 550, ...x[2] })?.catch?.(() => {}); } catch (e) { /* */ } }
    else if (job.kind === 'teach') { job.t -= dt; taught(dt); }
  };
  P.back = () => { if (job) { if (job.kind !== 'every') end(job.kind === 'teach' ? 'Stopped. Nothing was changed.' : ''); return true; } return false; }; return P;
}

/* ------------------------------------------------------------ the keys */

function keysPage(G) {
  const I = G.input, B = I.bindings, P = { title: 'The keys', sub: 'Choose a line, then press a key or a mouse button. Esc, Enter, Space and the arrows always work as they do now.' }; let wait = null, root;
  const draw = () => root.querySelectorAll('[data-key]').forEach((b) => b._draw()), stop = (t) => { wait?.classList.remove('wait'); wait = null; P.sheet.way(); P.sheet.say(t || ''); draw(); };
  const take = (c) => { if (c === 'Escape') { stop(); return; } const r = B.setKey(wait.dataset.key, c); if (r.ok) { stop(r.text); G.sound.ui?.('open'); } else { P.sheet.say(r.text); G.sound.ui?.('back'); } };
  P.build = (m) => {
    root = el('<div class="keysp" data-device="keyboard"></div>'); m.append(root);
    for (const k of KEYS) { const b = press('', () => { if (wait) return; wait = b; b.classList.add('wait'); P.sheet.way('{back} Leave it as it is'); P.sheet.say(`Press a key for ${k.name.toLowerCase()}.`); }, ''); b.dataset.key = k.id; b._draw = () => { b.innerHTML = `<span><b>${k.name}</b>${k.does || k.fight ? `<small>${k.where === 'fight' ? k.fight : k.does || ''}</small>` : ''}</span><i data-glyph="${k.id}"></i>`; I.glyphs.refresh(b); }; root.append(b); }
    draw(); const b = press('Put the keys back', () => { B.resetKeys(); draw(); P.sheet.say('The keys are where they were.'); }); m.append(b); b.style.marginTop = '1rem';
  };
  P.listen = (kind, c) => { if (!wait) return undefined; if (kind === 'key') { if (c.startsWith('Mouse')) return true; take(c); return true; } if (c === 1) stop(); return true; };
  P.mouse = (b, e) => { if (!wait || e.target.closest?.('.bk')) return false; take('Mouse' + b); return true; }; P.back = () => { if (!wait) return false; stop(); return true; }; return P;
}
