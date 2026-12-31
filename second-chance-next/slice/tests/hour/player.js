/* Somebody who plays the hour in the page itself, from Start to the last press, with whatever is in his hand: 'keys' (a keyboard and a mouse), 'pad' (a
   controller) or 'touch' (fingers on what is really on the glass). Everything he does goes through the page's own events, so what a hand could not do he
   cannot do either. He does not know where the story is: he reads the step of the night and walks there.
   play.mjs runs him, takes the pictures he asks for (window.SHOT), and loads the page again wherever the game says it kept the place. */
const S = window.SCN, g = S.game, F = g.flow, I = g.input, b = () => g.player.body, V = () => g.player.view, st = n => g.store.get(n), O = F.opening;
const el = q => [...document.querySelectorAll('#scn ' + q)].filter(e => e.offsetParent !== null || e.closest('svg'));
const scn = document.getElementById('scn'), canvas = g.render.canvas, log = [], problems = []; let steps = 0, kept = '', limit = 2400, shots = true, draw = null, done = new Set();
const trouble = m => { if (!problems.includes(m)) problems.push(m); };
/* ---------- hands */
const KEY = { use: 'KeyE', power: 'KeyR', step: 'Space', nell: 'KeyQ', coat: 'Tab', pause: 'Escape', hit: 'KeyJ', attend: 'KeyF' }, PAD = { hit: 2, power: 3, use: 0, step: 1, attend: 6, nell: 5, coat: 8, pause: 9 };
const MEANS = { press: 'hit', putout: 'hit', show: 'power', setdown: 'power', climb: 'use', talk: 'use', joke: 'use', name: 'use', ok: 'use', letlie: 'step', leave: 'step', back: 'step', eyes: 'attend' };
const pe = (e, type, o) => e.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, ...o }));
/* somewhere on an element that a finger would land on, or null if something lies over it */
const spot = e => { const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, h = document.elementFromPoint(x, y); return h && (e.contains(h) || h.contains(e)) ? { x, y, h } : null; };
const HANDS = {
  keys: {
    act(a, on) { const m = MEANS[a] || a; if ((m === 'hit' || m === 'attend') && !g.mode.is('talk') && !g.mode.is('menu') && !g.mode.is('scene')) { const o = { pointerType: 'mouse', button: m === 'hit' ? 0 : 2, pointerId: 1, clientX: innerWidth / 2, clientY: innerHeight / 2 }; pe(on ? canvas : window, on ? 'pointerdown' : 'pointerup', o); held[a] = on && 'mouse'; return; } if (!on && held[a] === 'mouse') { pe(window, 'pointerup', { pointerType: 'mouse', button: m === 'hit' ? 0 : 2 }); held[a] = 0; return; } window.dispatchEvent(Object.assign(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: KEY[m], key: KEY[m], bubbles: true, cancelable: true }))); },
    /* forward is W, and the mouse does the steering. Close to a place: short taps */
    go(a, k) { this.look(a); const w = Math.abs(a) < 0.5 && k > 0 && (k > 0.7 || steps % 10 < 3 + k * 8); if (w !== this.w) { this.w = w; window.dispatchEvent(new KeyboardEvent(w ? 'keydown' : 'keyup', { code: 'KeyW', bubbles: true, cancelable: true })); } },
    look(a) { const d = Math.max(-0.09, Math.min(0.09, a * 0.2)); if (Math.abs(d) > 0.004) pe(window, 'pointermove', { pointerType: 'mouse', movementX: -d / 0.0022, movementY: 0, clientX: innerWidth / 2, clientY: innerHeight / 2 }); },
    menu(d) { const c = d > 0 ? 'ArrowDown' : 'ArrowUp'; window.dispatchEvent(new KeyboardEvent('keydown', { code: c, bubbles: true })); return () => window.dispatchEvent(new KeyboardEvent('keyup', { code: c, bubbles: true })); }
  },
  pad: {
    act(a, on) { const q = window.PAD.buttons[PAD[MEANS[a] || a]]; q.pressed = on; q.value = on ? 1 : 0; }, go(a, k) { const f = k ? 0.12 + 0.88 * k : 0; window.PAD.axes[0] = -Math.sin(a) * f; window.PAD.axes[1] = -Math.cos(a) * f; this.look(k > 0.8 && Math.abs(a) > 0.25 ? a : 0); }, look(a) { window.PAD.axes[2] = Math.max(-0.8, Math.min(0.8, -a)); },
    menu(d) { window.PAD.axes[1] = d > 0 ? 1 : -1; return () => { window.PAD.axes[1] = 0; }; }
  },
  touch: {
    act(a, on) {
      const m = MEANS[a] || a; if (!on) { const h = held[a]; if (h && h.e) { pe(h.e, 'pointerup', { pointerType: 'touch', pointerId: h.id, clientX: h.x, clientY: h.y }); if (h.click) h.e.click(); } held[a] = 0; return; }
      const names = [a, m], e = el('.tp button').find(q => names.includes(q.dataset.a) || (MEANS[q.dataset.a] || q.dataset.a) === m); let t = e, click = false;
      if (!t) { t = this.slip(a); click = !!t; } if (!t) { trouble(`touch: nothing on the glass for "${a}" in ${g.mode.now} (${F.state().step || ''})`); I.sim(a, 1); setTimeout(() => {}, 0); held[a] = { sim: 1 }; simmed.push(a); return; }
      const p = spot(t); if (!p) trouble(`touch: something lies over "${a}" (${t.textContent.slice(0, 20)}) in ${g.mode.now}`); const r = t.getBoundingClientRect(), id = 20 + (++fingers % 9), h = { e: p ? p.h : t, x: r.left + r.width / 2, y: r.top + r.height / 2, id, click }; held[a] = h; pe(h.e, 'pointerdown', { pointerType: 'touch', pointerId: id, clientX: h.x, clientY: h.y });
    },
    slip(a) { const say = { ok: ['.catch', '.fl-card', '.fl-print', '.tp'], letlie: ['.sign'] }[a] || []; for (const q of say) { const e = el(q)[0]; if (e) return e; } const by = el('[data-v="' + a + '"], [data-act="' + a + '"]')[0]; return by || null; },
    go(a, k) { const T = this; if (k > 0 && !T.on) { T.on = true; T.x = 90; T.y = innerHeight - 90; const e = el('.tp')[0]; if (!e) { trouble('touch: there is no stick'); T.on = false; return; } T.e = e; pe(e, 'pointerdown', { pointerType: 'touch', pointerId: 11, clientX: T.x, clientY: T.y }); } if (!T.on) return; if (!(k > 0)) { T.on = false; pe(T.e, 'pointerup', { pointerType: 'touch', pointerId: 11, clientX: T.x, clientY: T.y }); return; } const r = Math.max(46, Math.min(72, Math.max(58, Math.min(86, Math.min(innerWidth, innerHeight) * 0.175)) * 0.86)) * (0.13 + 0.8 * Math.max(0.3, k)); pe(T.e, 'pointermove', { pointerType: 'touch', pointerId: 11, clientX: T.x - Math.sin(a) * r, clientY: T.y - Math.cos(a) * r }); },
    look() {}, menu: null
  }
};
let dev = 'keys', H = HANDS.keys, fingers = 0; const held = {}, simmed = [];
/* ---------- time */
const plain = g.render.frame; let blind = false;
async function step() { if (steps % 3 === 0 || blind) { if (!blind) g.render.frame = () => {}; } g.loop.step(1 / 60, steps % 3 === 0); g.render.frame = plain; steps++; { const p = g.sound.band && g.sound.band.playing; if (p !== band) { band = p; if (p) log.push('[' + p + ']'); } } if (steps % 240 === 0) await new Promise(r => setTimeout(r, 0)); if (g.errors.length) throw new Error('the game: ' + g.errors[0]); if (steps / 60 > limit) throw new Error('still going after ' + limit + ' s ' + JSON.stringify([F.state(), g.mode.now, b().x, b().y, b().z, log.slice(-14)])); }
async function wait(s) { for (let t = 0; t < s; t += 1 / 60) await step(); }
async function tap(a, s = 0.06) { H.act(a, true); await wait(s); H.act(a, false); for (const q of simmed.splice(0)) I.sim(q, 0); await wait(0.05); }
async function until(f, s = 30) { for (let t = 0; t < s; t += 1 / 60) { if (f()) return true; await step(); } return !!f(); }
/* a picture, drawn properly, a few frames so that nothing is half way */
let band = ''; let count = 0; export const setCount = n => { count = n; };
async function shot(name, once = true) { if (!shots || once && done.has(name)) return; done.add(name); for (let i = 0; i < 2; i++) { g.loop.step(1 / 60, true); steps++; } const n = String(++count).padStart(2, '0') + '_' + name; await window.SHOT(n); }
/* ---------- the feet */
const turnTo = (a, q) => { let d = (q - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; }, stop = () => H.go(0, 0), free = () => g.mode.is('street') || g.mode.is('minute') || g.mode.is('fight');
async function walk(x, z, near = 0.35, secs = 14) {
  let still = 0; for (let t = 0; t < secs; t += 1 / 60) { if (O.stage === 'held' || O.stage === 'shot' || !free() || F.falls.on) { stop(); return false; } const dx = x - b().x, dz = z - b().z, d = Math.hypot(dx, dz); if (d < near) { stop(); await wait(0.12); return true; } const v = g.player.figure.speed; still = v < 0.2 ? still + 1 : 0; const w = still > 50 ? 1.1 : 0; if (still > 110) still = 0; H.go(turnTo(V().yaw, Math.atan2(dx, dz)) + w, Math.min(1, 0.3 + d * 0.5)); await step(); }
  stop(); return false;
}
const roof = () => b().y > 5.5, alley = z => z > 11.5;
async function to(x, z) { if (b().y > 1.5) await down(); if (alley(b().z) !== alley(z)) { if (alley(b().z)) { await walk(0.2, 14, 0.7, 14); if (!await walk(0, 8.2, 0.7, 9)) return false; } else { if (Math.abs(b().x) > 2) { await walk(b().x, 6.6, 0.8, 9); if (!await walk(0, 7.4, 0.8, 24)) return false; } if (!await walk(0.2, 14, 0.7, 9)) return false; } } if (!alley(z) && Math.abs(b().x - x) > 4 && (z < 3 || z > 8 || b().z < 3 || b().z > 8)) { if (!await walk(b().x, 6.4, 0.6, 6)) return false; if (!await walk(x, 6.4, 0.7, 24)) return false; } return walk(x, z, 0.4, 16); }
async function climb(y, dir = 1) { if (b().state !== 'climb') { await tap('use'); await until(() => b().state === 'climb', 1); } if (b().state !== 'climb') return false; let n = 0; await until(() => { if (n++ === 40 && dir > 0) want = true; if (b().state === 'climb') H.go(turnTo(V().yaw, V().yaw) + (dir > 0 ? 0 : Math.PI), 1); return b().state !== 'climb' || !free(); }, 12); stop(); await wait(0.4); return true; }
let want = false;
async function up() { for (let i = 0; i < 6 && !roof(); i++) { if (!free()) return; if (b().y < 2.5) { if (!await to(0, 19)) continue; await walk(0.75, 20.2, 0.2, 5); await shot('ladder_from_below'); await climb(3.1); await shot('landing'); } if (b().y > 2.8 && b().y < 4) { await walk(2.2, 21.95, 0.22, 5); await climb(6.3); } } if (!roof()) trouble('could not get up on the roof'); }
async function down() { if (roof()) { log.push('off the edge'); await walk(8.2, 12.4, 0.3, 12); await walk(8.2, 10.6, 0.3, 4); } for (let i = 0; i < 500 && b().y > 1 && !F.falls.on && free(); i++) { H.go(turnTo(V().yaw, Math.PI), 1); if (i % 40 === 20) await tap('step'); await step(); if (b().state === 'fall') await shot('drop_to_the_street'); } stop(); await wait(0.5); }
/* ---------- a talk */
const tried = new Map(), seen = k => tried.get(k) || 0, did = k => tried.set(k, seen(k) + 1);
async function talk() {
  const id = g.talk.now.id, from = steps; log.push('talk ' + id); let n = 0, frames = new Set(); await wait(0.8);
  while (g.talk.now) {
    const T = g.talk.now; if (steps - from > 60 * 240) throw new Error('talk without end ' + id); const look = T.choosing ? 'choice' : g.talk.shots.name; if (!frames.has(look) && frames.size < 7) { frames.add(look); await wait(T.choosing ? 0.4 : 0.7); if (g.talk.now === T) await shot(`${id}_${++n}_${look}`); if (!g.talk.now) break; }
    if (!T.choosing) { await wait(0.62); if (g.talk.now === T && !T.choosing) await tap('ok'); continue; } await wait(0.4); if (!T.choosing || g.talk.now !== T) continue;
    const L = T.options.filter(v => !(v === 'press' && T.stop) && !(id === 'teddy_car' && v === 'letlie' && T.options.length > 1)); let v = L[0], best = 1e9; const rank = { press: 0, letlie: 1, show: 2, joke: 3 }; for (const o of L) { const c = seen(`${id}#${T.node}.${o}`) * 10 + (rank[o] ?? 5); if (c < best) { best = c; v = o; } } if (id === 'terms' && L.includes('letlie') && seen('terms') > 0) v = 'letlie'; if (id === 'terms') did('terms'); did(`${id}#${T.node}.${v}`);
    await say(v, T, id);
  }
  await wait(0.2);
}
async function say(v, T, id) {
  if (dev === 'touch') { const label = T.label(v) || g.data.line(v), e = v === 'letlie' && el('.sign')[0] || el('.tk-list .tk-slip, .tk-list button').find(q => q.textContent.includes(label)); if (!e) { trouble(`touch: no "${label}" on the glass in ${id}`); g.talk.answer(v); return; } await press(e, v === 'letlie' ? 1.1 : 0.05); if (v === 'show' && g.talk.picking) { await wait(0.3); await shot('things_to_show'); const q = el('.shows .verbs button')[0]; if (q) await press(q); else trouble('touch: nothing to show with'); } await wait(0.1); return; }
  if (v === 'letlie') { H.act('letlie', true); await until(() => !T.choosing || g.talk.now !== T, 3); H.act('letlie', false); await wait(0.05); } else if (v === 'show') { await tap('show'); if (!g.talk.picking) return; await wait(0.3); await shot('things_to_show'); const cards = g.talk.picking.cards, i = seen('card.' + id) % cards.length; did('card.' + id); for (let k = 0; k < i; k++) { const off = H.menu(1); await wait(0.05); off(); await wait(0.1); } await tap('ok'); } else await tap(v);
}
/* a finger on an element: down, held, up, and the click a browser makes of it */
async function press(e, secs = 0.05) { const p = spot(e), r = e.getBoundingClientRect(); if (!p) trouble(`something lies over "${e.textContent.trim().slice(0, 24)}"`); if (r.height < 43 || r.width < 43) trouble(`a small target: "${e.textContent.trim().slice(0, 24)}" ${r.width | 0}x${r.height | 0}`); if (r.left < -1 || r.top < -1 || r.right > innerWidth + 28 /* it is still sliding in */ || r.bottom > innerHeight + 1) trouble(`off the glass: "${e.textContent.trim().slice(0, 24)}"`); const h = p ? p.h : e, o = { pointerType: dev === 'touch' ? 'touch' : 'mouse', pointerId: 31, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }; pe(h, 'pointerdown', o); await wait(secs); const t = h.isConnected ? h : e; pe(t, 'pointerup', o); t.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1, clientX: o.clientX, clientY: o.clientY })); await wait(0.1); }
/* a list: go to a row by its words and run it */
async function row(text) { const M = g.ui.open; if (!M) return false; const list = (M.beside ? M.items.concat(M.beside) : M.items), i = list.findIndex(q => q.label.includes(text)); if (i < 0) { trouble(`no "${text}" in the list ${list.map(q => q.label)}`); return false; } if (dev === 'touch') { const e = el('.l-menu button, .l-menu [role=button]').find(q => q.textContent.includes(text)); if (!e) { trouble(`touch: "${text}" is not on the glass`); g.ui.run(i); return true; } await press(e); if (g.ui.asked) { const f = el('.l-menu button, .l-menu [role=button]').find(q => q.textContent.includes(text)) || e; await press(f); } return true; } for (let k = 0; k < 30 && g.ui.open === M && M.i !== i; k++) { const off = H.menu(M.i < i ? 1 : -1); await wait(0.05); off(); await wait(0.08); } await tap('ok'); if (g.ui.open === M && g.ui.asked) await tap('ok'); return true; }
/* ---------- a fight: not a good one */
async function fight() {
  const id = g.fight.on; log.push('fight ' + id); const from = steps; let sw = 0; while (g.fight.on && steps - from < 60 * 200) {
    if (g.talk.now) { stop(); await talk(); continue; } if (F.falls.on) { stop(); await fall(); continue; } if (!g.fight.men.length) { await step(); continue; } if (steps - from === 60 * 2) await shot('fight_lamp'); const p = b(); let m = null, d = 1e9; for (const q of g.fight.men) { if (q.state === 'down' || !q.body) continue; const e = Math.hypot(q.body.x - p.x, q.body.z - p.z); if (e < d) { d = e; m = q; } } if (!m || !free()) { stop(); await step(); continue; }
    if (m.state === 'windup') { await shot('fight_windup'); if (sw++ % 2) { H.go(turnTo(V().yaw, Math.atan2(m.body.x - p.x, m.body.z - p.z)) + 1.5, 1); await tap('step'); continue; } } const a = turnTo(V().yaw, Math.atan2(m.body.x - p.x, m.body.z - p.z)); H.go(a, d > 1.1 ? 1 : 0.2); if (d < 1.6 && steps % 14 === 0) await tap('hit'); else await step(); if (steps - from > 60 * 8) await shot('fight_middle');
  } stop(); if (g.fight.on) { trouble('the fight did not end: ' + id); g.fight.stop(true); } log.push('fight over ' + ((steps - from) / 60 | 0) + ' s'); await wait(0.6);
}
async function fall() { log.push('down'); await wait(1.5); await shot('knocked_flat'); await until(() => !F.falls.on || g.talk.now, 90); await shot('getting_up'); }
/* ---------- the first two minutes */
async function first() {
  await wait(0.6); await shot('first_page'); const t0 = steps; if (dev === 'touch') { const e = el('.l-menu button').find(q => /start/i.test(q.textContent)); await press(e); } else await tap('ok'); await wait(1.2); await shot('first_words'); if (!await until(() => O.stage === 'run', 8)) throw new Error('the stick never came alive: ' + O.stage); log.push('stick after ' + ((steps - t0) / 60).toFixed(1) + ' s'); if ((steps - t0) / 60 > 5) trouble('more than five seconds from Start to the stick: ' + ((steps - t0) / 60).toFixed(1));
  for (let i = 0; i < 9 && O.stage === 'run'; i++) { const w = walk(0, 6.6, 0.8, 9); await w; } if (O.stage !== 'held') throw new Error('nobody took hold of his coat: ' + O.stage); await wait(0.9); await shot('hand_on_the_coat'); for (let t = 0; t < 20 && O.stage === 'held'; t += 0.15) { if (dev === 'touch' && !el('.tp button').some(q => q.dataset.a === 'hit')) { await step(); continue; } await tap('hit'); await wait(0.04); } if (O.stage !== 'loose') throw new Error('he did not get loose: ' + O.stage); await wait(0.5); await shot('loose'); await until(() => free(), 6);
  for (let i = 0; i < 8 && O.stage === 'loose'; i++) { if (b().z < 11) await walk(0, 8, 0.8, 9); await shot('up_the_street'); await walk(0, 19, 0.3, 14); await shot('into_the_alley'); await walk(0, 34, 0.3, 14); } if (O.stage !== 'shot') await until(() => O.stage === 'shot', 6); await wait(0.5); await shot('the_shot'); await wait(1.6); await shot('colour_going'); if (!await until(() => O.stage === 'own', 12)) throw new Error('no shot: ' + O.stage); await wait(2.2); await shot('own_light'); await until(() => g.cam.id === 'minute', 9); await walk(0.6, 24.2, 0.5, 4); await shot('beside_yourself'); if (!await until(() => g.talk.now, 40)) throw new Error('Mr. Tally did not come'); await talk(); await wait(1.4); await shot('the_name_goes_by'); await until(() => !O.on, 9); if (!st('signed')) throw new Error('not signed');
}
/* ---------- that minute */
async function lookThrough() { const N = g.minute; if (!N.near) return; H.act('attend', true); await until(() => N.eyesOf, 2); await wait(1.4); await shot('through_eyes_' + N.near); H.act('attend', false); await wait(0.5); }
async function minute() {
  const N = g.minute, M = N.model, last = !M.S.entered && M.S.won.length > 2; log.push('in ' + M.S.won.join(' ')); await wait(1.2); await shot(last ? 'minute_three_lights' : 'minute_two_lights');
  const P = { own: [0.4, 24.4], otis: [-1.2, 16.4], iggy: () => M.light('iggy').eye[1] > 3 ? [8.2, 8.3] : [4.2, 1] };
  if (!last) { if (await to(-1.2, 16.4)) { await wait(0.5); await shot('minute_otis_light'); await lookThrough(); } }
  else {
    for (const who of ['otis', 'iggy']) { const p = typeof P[who] === 'function' ? P[who]() : P[who]; await to(p[0], p[1]); const e = M.light(who).eye; if (e[1] < 3) await walk(p[0] + (e[0] - p[0]) * 0.4, p[1] + (e[2] - p[1]) * 0.4, 0.3, 4); await until(() => N.near === who, 2); await shot('minute_light_' + who); if (N.near !== who) { trouble(`stood where ${who} stood and was not near his light (${N.near})`); continue; } await lookThrough(); if (who === 'iggy' && !M.S.out.length) { H.act('putout', true); await wait(0.5); await shot('putting_out'); await until(() => M.S.out.length, 3); H.act('putout', false); await wait(0.7); await shot('put_out'); } }
    /* name whoever stands nearest, and leave him something */
    const f = M.def.figures.slice().sort((p, q) => Math.hypot(p.at[0] - b().x, p.at[2] - b().z) - Math.hypot(q.at[0] - b().x, q.at[2] - b().z)); for (const q of f.slice(0, 6)) { if (Object.keys(M.S.named).length) break; if (q.at[1] > 1) continue; await to(q.at[0], q.at[2] + (q.at[2] > 5 ? -1 : 1)); await walk(q.at[0], q.at[2], 1.0, 3); await wait(0.2); if (!g.act.best) continue; await tap('use'); await wait(0.5); if (!g.ui.open) { if (g.talk.now) await talk(); continue; } await shot('minute_name'); if (dev === 'touch') { const r = el('.l-menu button')[1]; if (r) await press(r); } else { const off = H.menu(1); await wait(0.05); off(); await wait(0.1); await tap('ok'); } await wait(1.6); await shot('minute_chalk'); }
    if (!Object.keys(M.S.named).length) trouble('could not name anybody'); await tap('setdown'); await wait(0.5); if (g.ui.open) { await shot('minute_set_down'); if (dev === 'touch') { const r = el('.l-menu button')[0]; if (r) await press(r); } else await tap('ok'); await wait(0.6); } if (!Object.keys(M.S.put).length) trouble('could not set anything down');
    for (let i = 0; i < 8 && !M.S.entered; i++) { await to(-22, 3.2); await walk(-22.1, 2.2, 0.5, 6); await wait(0.3); await shot('minute_clerk'); await tap('use'); await wait(0.5); if (g.talk.now) await talk(); if (g.mode.is('menu')) { await tap('back'); await wait(0.3); } } if (!M.S.entered) throw new Error('Mr. Tally would not enter it: ' + JSON.stringify([M.S, b().x, b().z, g.act.best && g.act.best.id])); await wait(3); await shot('entry_written'); await until(() => !N.reading, 60); log.push('entered without ' + M.S.out); await shot('rain_falls');
  }
  for (let i = 0; i < 12 && g.layers.now === 'minute'; i++) { await until(() => g.mode.is('minute'), 8); await tap('leave'); await wait(1.4); }
}
async function water() { if (!await to(0, 8.5)) return; for (let i = 0; i < 4 && g.layers.now === 'tonight'; i++) { H.act('attend', true); await wait(0.9); await shot('looking_into_the_road'); await until(() => g.layers.now === 'minute' || !g.mode.is('street'), 5); H.act('attend', false); await wait(0.6); } if (g.layers.now !== 'minute') trouble('the water would not open'); }
/* ---------- where next */
/* turn to look at it, and see that the word on the picture is the word we want */
async function face(id) { const t = () => g.act.things().find(q => q.id === id); for (let i = 0; i < 90; i++) { const q = t(), p = q && g.act.pos(q); if (!p) break; const a = turnTo(V().yaw, Math.atan2(p.x - b().x, p.z - b().z)); if (Math.abs(a) < 0.08) break; H.look(a); await step(); } H.look(0); await wait(0.15); if (!g.act.best || g.act.best.id !== id) trouble(`standing before ${id}, and what is offered is ${g.act.best && g.act.best.id}`); }
const use = async (x, z, name) => { if (!await to(x, z)) return; await wait(0.3); if (name) await shot(name); await tap('use'); await wait(0.3); };
async function next() {
  const q = F.state().step; log.push(q); if (q === 'satchel') { if (!st('fought')) { await shot('awake'); await to(0.2, 28.4); await wait(0.5); return; } const t = g.act.things().find(z => z.id === 'satchel'), p = t && g.act.pos(t); if (p) { await to(p.x, p.z - 0.5); await wait(0.3); await shot('satchel'); await tap('use'); await wait(0.6); } return; }
  if (q === 'otis' || q === 'bowl') return use(-0.9, 16.6, q + '_door'); if (q === 'water' || q === 'enter') return water(); if (q === 'iggy') { if (!roof()) await up(); if (!roof()) return; await shot('roof'); await walk(9, 21.6, 0.6, 9); if (st('iggy_shut') && !st('teddy_asked')) { await use(24.9, 6.6, 'long_car'); return; } if (await walk(12.4, 21.2, 0.45, 9)) { if (g.talk.now) return; if (g.talk.now) return; if (st('teddy_asked') && !st('iggy_told')) { await until(() => g.talk.now, 6); return; } await face('talk:iggy'); if (g.act.best) await shot('iggy_roof_door'); await tap('use'); await wait(0.4); } return; }
  if (q === 'ledge') { if (!roof()) await up(); await walk(8.2, 14, 0.5, 14); await shot('towards_the_ledge'); await walk(8.2, 12.3, 0.3, 6); await walk(8.2, 10.55, 0.25, 6); await wait(1.6); await shot('on_the_ledge'); await wait(2); return; } if (q === 'road') return use(4.6, 0.9, 'cold_store'); if (q === 'envelope') return use(-0.9, 16.6, 'otis_again_door'); await wait(1);
}
/* she asks: answer the first time, say nothing the second */
let call = '', calls = 0; async function radio() { const R = g.talk.radio.now; if (!R || g.talk.now) { call = ''; return; } if (!R.choosing) return; const k = R.id + R.model.node; if (k === call) return; call = k; if (calls === 0) { await wait(0.3); await shot('nell_asks'); } if (calls++ % 2 === 0) { if (dev === 'touch') { const e = el('.tk-reply')[0]; if (e) await press(e); else trouble('touch: no way to answer her'); } else await tap('nell'); } }
g.bus.on('save.ok', r => { if (r.label !== 'code') kept = r.label; }); g.bus.on('save.failed', r => trouble('a place was not kept: ' + r.why));
/* play on from here. Comes back when the game has kept a place ('kept'), or when it is over ('over') */
export async function play(o = {}) {
  dev = o.dev || 'keys'; H = HANDS[dev]; shots = o.shots !== false; limit = o.limit || 1500; count = o.count || 0; done = new Set(o.done || []); const out = why => ({ why, kept, count, done: [...done], secs: steps / 60, log: log.splice(0), problems: problems.splice(0), state: S.state() });
  if (g.ui.open && g.ui.open.front) { if (O.stage === 'front') await first(); else { await wait(0.5); await shot('come_back'); await row(g.data.line('go_on')); await wait(0.8); if (o.step && F.state().step !== o.step) trouble(`the step changed over a load: ${o.step} -> ${F.state().step}`); await shot('back_in_place'); } if (o.reload !== false && kept) { await until(() => !F.state().beat && g.mode.is('street'), 5); kept = ''; } }
  let n = 0; kept = ''; for (;;) {
    if (++n > 120) throw new Error('going round in circles ' + JSON.stringify([F.state(), S.state().player, g.mode.now, g.cam.id, S.state().best, S.state().fight, Object.keys(S.state().flags).join(' '), g.people.all().map(f => [f.id, +f.mover.x.toFixed(1), +f.mover.y.toFixed(1), +f.mover.z.toFixed(1)].join()), log.slice(-8), problems])); if (st('hour_done') && !F.ending.page) { await wait(1.5); await shot('the_hour_is_done'); return out('over'); }
    if (kept && o.reload !== false && g.mode.is('street') && !F.ending.page && !g.talk.now) { stop(); return out('kept'); }
    if (F.ending.page) { const p = F.ending.page; await wait(1.3); await shot('last_' + (p.side || 'card_' + (p.question ? 'question' : 'time'))); if (dev === 'touch') { const e = p.side === 'back' ? el('.fl-turn')[0] : p.kind === 'card' ? el('.fl-card')[0] : el('.fl-print')[0]; if (e && F.ending.page === p) await press(e); } else if (F.ending.page === p) await tap(p.side === 'back' ? 'press' : 'ok'); await wait(0.9); continue; }
    await radio(); if (g.talk.now) { await talk(); continue; } if (F.falls.on) { await fall(); continue; } if (g.fight.on && !g.fight.rest) { await fight(); continue; } if (F.state().beat) { await wait(0.7); await shot('scene_' + F.state().beat); await tap('ok'); await wait(0.3); continue; } if (g.layers.now === 'minute') { await minute(); continue; } if (!g.mode.is('street')) { if (g.ui.open && !g.ui.open.front) await tap('back'); await wait(0.3); continue; } if (g.talk.radio.now) { let t = 0; while (g.talk.radio.now && t++ < 1500 && !F.falls.on && g.mode.is('street')) { await radio(); await step(); } if (t > 1500) trouble('a call that never ended'); continue; } await next();
  }
}
window.HOUR = { play };
