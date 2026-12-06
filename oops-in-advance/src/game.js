// OOPS IN ADVANCE: the game. States: title, menu, cards, ep, play, pause, dead, bonus, over, clear, nobody, credits.
'use strict';
const G = { st: 'title', stT: 0, ep: 0, lives: 5, pate: 0, pateGot: 0, J: 0, notes: 0, jar: 0, deaths: 0, got: {}, seen: {}, checkOn: {},
  ents: [], shots: [], bshots: [], rings: [], parts: [], words: [], cap: [], capT: 0, cam: { x: 0, y: 0 }, shake: 0, flash: 0, fakeA: 1,
  L: null, p: null, check: null, boss: null, arena: false, hat: null, june: null, cards: null, cardI: 0, cardT: 0,
  cardsDone: null, dead: null, bonus: null, bonusWait: 0, hint: 0, menuSel: 0, credY: 0, glitchT: 0 };
const EP = () => EPISODES[G.ep];

// ---------- the saves: three files, each what you've found in each episode ----------
// localStorage: oia-slot-1..3 hold the files, oia-slot the one in use. The single save from older builds moves into file 1.
const SLOTS = 3;
const blankSave = () => ({ v: 3, eps: EPISODES.map(() => ({})), timeline: 0, made: Date.now(), at: 0, time: 0 });
// v2 added the CAMERA TWO act as act 4 of every episode: things found in acts 4+ move up one, and so does how far you got
function migrateActs(S) {
  for (const e of S.eps) {
    if (e.ids) { const n = {}; for (const k in e.ids) { const m = /^(\d+):(.*)$/.exec(k); n[m && +m[1] >= 3 ? (+m[1] + 1) + ':' + m[2] : k] = e.ids[k]; } e.ids = n; }
    if (e.reached > 3) e.reached++;
  }
  S.v = 2; return S;
}
function migrateCut(S) { // v3: a cutaway act went in before every finale
  S.eps.forEach((e, i) => {
    const fin = ACTS[i].length - 2; // where the finale used to be
    if (e.ids) { const n = {}; for (const k in e.ids) { const m = /^(\d+):(.*)$/.exec(k); n[m && +m[1] >= fin ? (+m[1] + 1) + ':' + m[2] : k] = e.ids[k]; } e.ids = n; }
    if (e.reached > fin) e.reached++;
  });
  S.v = 3; return S;
}
function readSlot(n) {
  try { const s = JSON.parse(localStorage.getItem('oia-slot-' + n)); if (s && s.eps) { const b = Object.assign(blankSave(), s, { v: s.v || 1 }); while (b.eps.length < EPISODES.length) b.eps.push({}); if (b.v < 2) migrateActs(b); if (b.v < 3) migrateCut(b); return b; } } catch (_) {}
  return null;
}
try { if (!localStorage.getItem('oia-slot-1') && localStorage.getItem('oia-save')) { const o = JSON.parse(localStorage.getItem('oia-save')); if (o && o.eps) localStorage.setItem('oia-slot-1', JSON.stringify(Object.assign(blankSave(), o, { at: Date.now() }))); } } catch (_) {}
let SLOT = (() => { try { const n = +localStorage.getItem('oia-slot'); return n >= 1 && n <= SLOTS ? n : 1; } catch (_) { return 1; } })();
let SAVE = readSlot(SLOT) || blankSave();
const LAST = EPISODES.length - 1;
function writeSave() { SAVE.at = Date.now(); try { localStorage.setItem('oia-slot-' + SLOT, JSON.stringify(SAVE)); localStorage.setItem('oia-slot', String(SLOT)); } catch (_) {} }
function useSlot(n) { SLOT = n; const s = readSlot(n); SAVE = s || blankSave(); if (!s) writeSave(); else { try { localStorage.setItem('oia-slot', String(n)); } catch (_) {} } }
function eraseSlot(n) { try { localStorage.removeItem('oia-slot-' + n); } catch (_) {} if (n === SLOT) SAVE = blankSave(); }
function copySlot(a, b) { const s = readSlot(a); if (!s) return; try { localStorage.setItem('oia-slot-' + b, JSON.stringify(Object.assign(s, { at: Date.now() }))); } catch (_) {} if (b === SLOT) SAVE = readSlot(b); }
// an episode is six acts (see ACTS in acts.js; two are runs, in run.js); a thing's save key is its id, prefixed with the act after the first
const gkey = (a, id) => a ? a + ':' + id : id;
const nActs = i => ACTS[i].length;
// every collectible's key and kind, per episode, worked out once
const KEEP = EPISODES.map((_, i) => { const l = []; for (let a = 0; a < nActs(i); a++) { const B = buildAct(i, a); for (const d of B.allEnts || B.ents) if (['pate', 'J', 'note', 'sav'].includes(d.t)) l.push([gkey(a, d.id), d.t]); } return l; });
function epTotals(i) { const c = { pate: 0, J: 0, note: 0, sav: 0 }; for (const [, t] of KEEP[i]) c[t]++; return c; }
const TOTALS = EPISODES.map((_, i) => epTotals(i));
function epFound(i, S = SAVE) {
  const f = { pate: 0, J: 0, note: 0, sav: 0 }, ids = S.eps[i].ids || {};
  for (const [k, t] of KEEP[i]) if (ids[k]) f[t]++;
  return f;
}
// what's been found in one act, from the save: { J: [found, total], note: [...], pate: [...], sav: [...] }
function actFound(i, a, S = SAVE) {
  const r = { pate: [0, 0], J: [0, 0], note: [0, 0], sav: [0, 0] }, ids = S.eps[i].ids || {};
  for (const [k, t] of KEEP[i]) { const m = /^(\d+):/.exec(k); if ((m ? +m[1] : 0) !== a) continue; r[t][1]++; if (ids[k]) r[t][0]++; }
  return r;
}
const actDone = (i, a, S = SAVE) => { const r = actFound(i, a, S); return ['J', 'note', 'sav'].every(k => r[k][0] >= r[k][1]) && r.pate[0] >= r.pate[1]; };
const foundBefore = id => !!(SAVE.eps[G.ep] && (SAVE.eps[G.ep].ids || {})[gkey(G.act, id)]);
function epPct(i, S = SAVE) {
  const s = S.eps[i], f = epFound(i, S), t = TOTALS[i];
  return Math.round((s.clear ? 30 : 0) + 15 * f.J / t.J + 15 * f.note / t.note + 10 * f.sav / Math.max(1, t.sav) + 30 * f.pate / t.pate);
}
const unlocked = (i, S = SAVE) => i === 0 || DEV.unlock || !!S.eps[i - 1].clear;
const totalPct = (S = SAVE) => Math.floor(EPISODES.reduce((a, _, i) => a + epPct(i, S), 0) / EPISODES.length);
// where a file picks up: the first episode not yet aired, at the act you reached
function resumeAt(S = SAVE) { const e = S.eps.findIndex((s, i) => !s.clear && unlocked(i, S)); return e < 0 ? null : { ep: e, act: S.eps[e].reached || 0 }; }
const playTime = S => { const m = Math.floor((S.time || 0) / 3600); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };

// ---------- small helpers ----------
const tileAt = (tx, ty) => { const L = G.L; if (tx < 0 || tx >= L.w) return '#'; if (ty < 0 || ty >= L.h) return ' '; return L.g[ty][tx]; };
const overlap = (a, b) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 && a.y - a.h < b.y && b.y - b.h < a.y;
const onScreen = (e, m = 0) => e.x > G.cam.x - m && e.x < G.cam.x + VW + m;
function say(who, text, dur) { G.cap.push({ who, text, dur: dur || Math.min(420, 100 + text.length * 2.4) }); if (G.cap.length > 4) G.cap.splice(1, 1); }
function word(s, x, y, c) { G.words.push({ s, x, y, c: c || '#fff', t: 0 }); voltHear(s); }
function part(x, y, o) { G.parts.push(Object.assign({ x, y, vx: 0, vy: 0, life: 40, max: 40, k: 'dust', r: 3, rot: 0, vr: 0, c: '#fff' }, o)); }
function confetti(x, y, n) { const cs = ['#ffd23a', COL.june, COL.cache, '#fff', COL.zeke, '#7a48c8']; for (let i = 0; i < n; i++) part(x, y, { k: 'paper', vx: rand(-2.5, 2.5), vy: rand(-4, -1), life: 50, max: 50, c: pick(cs), vr: rand(-0.3, 0.3), r: rand(1.5, 3) }); }
function dust(x, y, n = 4) { for (let i = 0; i < n; i++) part(x + rand(-4, 4), y, { k: 'dust', vx: rand(-0.8, 0.8), vy: rand(-0.8, -0.1), life: 26, max: 26, r: rand(2, 3.5), c: '#f4e8d0' }); }
function notes(x, y, n) { for (let i = 0; i < n; i++) part(x, y, { k: 'note', vx: rand(-1.5, 1.5), vy: rand(-2.5, -0.5), life: 60, max: 60, vr: rand(-0.1, 0.1), c: pick(['#ff7ad8', '#ffd23a', '#8ff8ff']) }); }
function addPate(n) {
  if (n > 0) n *= pateMul();
  G.pate += n;
  while (G.pate >= 100) { G.pate -= 100; G.lives++; sfx.oneup(); laugh(); if (G.p) word('ONE UP!', G.p.x, G.p.y - 36, '#ffd23a'); say('beef', "Woof. (TRANSLATION: 'Extra life. Don't waste it like the others.')"); }
}

// ---------- physics against the tile map ----------
function moveX(o, dx) {
  o.x += dx; o.hitW = 0;
  const t = o.y - o.h + 0.5, b = o.y - 0.5, ty0 = Math.floor(t / TS), ty1 = Math.floor(b / TS);
  if (dx > 0) { const tx = Math.floor((o.x + o.w / 2) / TS); for (let ty = ty0; ty <= ty1; ty++) if (SOLID(tileAt(tx, ty))) { o.x = tx * TS - o.w / 2 - 0.01; o.vx = 0; o.hitW = 1; break; } }
  else if (dx < 0) { const tx = Math.floor((o.x - o.w / 2) / TS); for (let ty = ty0; ty <= ty1; ty++) if (SOLID(tileAt(tx, ty))) { o.x = (tx + 1) * TS + o.w / 2 + 0.01; o.vx = 0; o.hitW = -1; break; } }
}
function moveY(o, dy) {
  const prevB = o.y; o.y += dy; o.ground = false; o.under = null;
  const tx0 = Math.floor((o.x - o.w / 2 + 0.5) / TS), tx1 = Math.floor((o.x + o.w / 2 - 0.5) / TS);
  if (dy > 0) {
    const ty = Math.floor(o.y / TS);
    for (let tx = tx0; tx <= tx1; tx++) { const c = tileAt(tx, ty); if (SOLID(c) || (c === '=' && prevB <= ty * TS + 0.01)) { o.y = ty * TS; o.vy = 0; o.ground = true; o.under = c; if (c !== 'S' && c !== 'O') break; } }
  } else if (dy < 0) {
    const ty = Math.floor((o.y - o.h) / TS);
    for (let tx = tx0; tx <= tx1; tx++) if (SOLID(tileAt(tx, ty))) { o.y = (ty + 1) * TS + o.h; o.vy = 0; break; }
  }
  return prevB;
}
function boxHas(o, c, inset = 2) {
  const x0 = Math.floor((o.x - o.w / 2 + inset) / TS), x1 = Math.floor((o.x + o.w / 2 - inset) / TS);
  const y0 = Math.floor((o.y - o.h + inset) / TS), y1 = Math.floor((o.y - inset) / TS);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const t = tileAt(x, y); if (c === 'solid' ? SOLID(t) : t === c) return true; }
  return false;
}

// ---------- who's who ----------
const EN = { // size, speed, and whether it's a Reedkin (they eat sound)
  walker: { w: 10, h: 15 }, bzzt: { w: 10, h: 15 }, hopper: { w: 10, h: 14 }, roll: { w: 13, h: 13 },
  picc: { w: 10, h: 14, reed: 1 }, strider: { w: 14, h: 30, reed: 1 }, spring: { w: 10, h: 17, reed: 1 },
  kite: { w: 18, h: 12, reed: 1, fly: 1 }, bellows: { w: 24, h: 30, reed: 1, hp: 3 }, drip: { w: 7, h: 9 } };
function mkEnt(d) {
  const o = Object.assign({}, d, { x: d.x * TS + 8, y: (d.y + 1) * TS, vx: 0, vy: 0, dead: 0, ph: Math.random() * 6 });
  const s = EN[d.t];
  if (s) {
    Object.assign(o, { w: s.w, h: s.h, dir: -1, enemy: 1, reed: s.reed, arm: 0, hp: s.hp || 1, inv: 0, timer: 30 + Math.random() * 50 });
    if (d.t === 'kite') Object.assign(o, { x0: o.x, y0: o.y, st: 'patrol', dir: -1 });
    if (d.t === 'drip') Object.assign(o, { y0: 34 + 9, y: 34 + 9, st: 'hang', dt: 0 });
  }
  else if (d.t === 'wagon') { const w = d.k === 'yukon' ? 64 : d.k === 'car' ? 52 : 48; Object.assign(o, { x: d.x * TS, y: d.y * TS, w, x0: d.x * TS, x1: d.to * TS, ph: d.ph || 0, dx: 0 }); }
  else if (d.t === 'booth') o.x = d.x * TS;
  else if (d.t === 'fan') Object.assign(o, { w: 24, h: (d.h || 8) * TS, fx: 1 });
  else if (d.t === 'steam' || d.t === 'valve') Object.assign(o, { w: 12, h: 12, fx: 1, off: d.off || 0 });
  else Object.assign(o, { w: 12, h: 12 });
  return o;
}
function spawnAll() {
  if (G.crumbs) for (const c of G.crumbs) G.L.g[c.y][c.x] = 'T'; G.crumbs = []; // temporary planks come back on a respawn
  G.ents = []; G.shots = []; G.bshots = []; G.rings = []; G.boss = null; G.arena = false; G.hat = null; G.june = null;
  for (const d of G.L.ents) { if (G.got[gkey(G.act, d.id)]) continue; G.ents.push(mkEnt(d)); }
}
function resetPlayer() {
  const keep = G.p ? { zuc: G.p.zuc, fork: G.p.fork, cool: G.p.cool, btn: G.p.btn, min: G.p.min } : {};
  G.p = { x: G.check.x, y: G.check.y, vx: 0, vy: 0, w: 10, h: 24, f: 1, ground: false, coy: 0, buf: 0, ph: 0, beef: 0, hover: 0,
    zuc: 0, fork: 0, cool: 0, btn: 0, min: 0, inv: 80, dead: 0, on: null, combo: 0, swim: 0, safe: { x: G.check.x, y: G.check.y } };
  if (G.keepItems) Object.assign(G.p, keep);
  if (G.hero) { G.p.dj = 0; G.p.mt = 0; if (G.hero.tank) G.p.cool = Math.max(G.p.cool, G.hero.tank); if (G.hero.minute) G.p.min = 1; }
}

// ---------- the season flow ----------
function startEpisode(i, act, quick) { // quick: from the act list, straight to the act's card
  G.ep = i; G.crumbs = []; G.keepItems = false;
  Object.assign(G, { mods: {}, perk: null, volt: null, lives: 5, pate: 0, pateGot: 0, J: 0, Jtot: 0, notes: 0, notesTot: 0, jar: 0, deaths: 0, got: {}, seen: {}, checkOn: {}, cap: [], p: null, savFound: 0, momWins: 0 });
  const sv = SAVE.eps[i]; // pick up where you left off, unless the episode has aired (then it's a rewatch from the top)
  loadAct(act != null ? act : sv.clear ? 0 : Math.min(sv.reached || 0, nActs(i) - 1));
  playSong('title');
  if (quick) { G.st = 'actcard'; G.stT = 0; return; }
  runCards(showOpen(i).concat(EP().cold), () => { G.st = 'ep'; G.stT = 0; sfx.win(); });
}
function loadAct(a, seg) {
  G.act = a; G.seg = 0; G.J = 0; G.notes = 0; G.checkOn = {}; G.crumbs = []; G.cap = []; G.capT = 0; G.runCk = 0; G.run = null;
  G.L = buildAct(G.ep, a); G.a0 = { d: G.deaths, p: G.pateGot, jar: G.jar, t: T };
  { const t = EPISODES[G.ep].acts[a]; G.hero = t && t.hero ? HEROES[t.hero] : null; }
  G.check = { x: G.L.start.x * TS + 8, y: (G.L.start.y + 1) * TS };
  G.p = null; spawnAll(); resetPlayer(); upCam(true);
  if (G.L.run) runInit();
  if (seg && G.L.segs) loadSeg(seg);
}
// ---------- CAMERA TWO: the next piece of a multi-angle act (see camera2.js) ----------
function loadSeg(k) {
  const segs = G.L.segs, keep = G.p ? { zuc: G.p.zuc, fork: G.p.fork, cool: G.p.cool, btn: G.p.btn, min: G.p.min } : null;
  G.L = segs[k]; G.seg = k; G.runCk = 0; G.run = null; G.checkOn = {}; G.crumbs = [];
  G.check = { x: G.L.start.x * TS + 8, y: (G.L.start.y + 1) * TS };
  G.p = null; G.hint = 0; spawnAll(); resetPlayer(); if (keep) Object.assign(G.p, keep); upCam(true);
  if (G.L.run) runInit();
}
function startTurn(to) {
  const n = (G.L.turns || [])[to - 1] || { note: 'New angle.', lines: [] };
  G.turn = { t: 0, to, from: G.L.run ? G.L.run.mode : 'side', note: n.note, lines: n.lines, cam: G.L.segs[to].run ? 'CAMERA TWO' : 'CAMERA ONE' };
  G.st = 'turn'; G.stT = 0; G.cap = []; sfx.rim(); tone(1200, 0.08, { vol: 0.06, at: 0.25 });
}
function upTurn() {
  const u = G.turn; u.t++;
  if (u.t === 48) { loadSeg(u.to); u.to2 = G.L.run ? G.L.run.mode : 'side'; sfx.stamp(); }
  if (u.t >= 110 || (u.t > 60 && (hit.jump || hit.tap || hit.start))) {
    if (u.t < 48) loadSeg(u.to);
    G.st = G.L.run ? 'run' : 'play'; G.stT = 0; if (G.p) G.p.inv = Math.max(G.p.inv, 60);
    for (const [w, t] of u.lines || []) say(w, t);
    G.turn = null;
  }
}
function finishAct() { // the exit door: save what you found, then the next act's card
  const bm = betPay(); makeReceipt();
  const s = SAVE.eps[G.ep]; s.ids = Object.assign(s.ids || {}, G.got); s.reached = Math.max(s.reached || 0, G.act + 1); writeSave();
  const keep = { zuc: G.p.zuc, fork: G.p.fork, cool: G.p.cool, btn: G.p.btn, min: G.p.min };
  const cut = cutNow(); if (cut) Object.assign(keep, { zuc: 0, cool: 0, min: 0 });
  loadAct(G.act + 1); Object.assign(G.p, keep); G.keepItems = true;
  if (bm) say('brick', bm);
  G.st = 'actcard'; G.stT = 0; sfx.win(); playSong('title');
  if (cut) runCards(cutCards(cut.outro), () => { G.st = 'actcard'; G.stT = 0; });
}
function startPlay() {
  spawnAll(); resetPlayer(); upCam(true);
  if (G.L.run) runInit();
  G.st = G.L.run ? 'run' : 'play'; G.stT = 0; playSong(EP().song); applyStock();
  if (!G.seen['start' + G.act]) { G.seen['start' + G.act] = 1; G.hint = G.ep === 0 && G.act === 0 ? 420 : 0; say(EP().acts[G.act].hero || 'zeke', G.act ? EP().acts[G.act].start : EP().start); }
}
function finishEpisode() {
  const s = SAVE.eps[G.ep]; s.clear = 1; s.ids = Object.assign(s.ids || {}, G.got);
  s.best = Math.min(s.best == null ? 999 : s.best, G.deaths); writeSave();
  G.st = 'clear'; G.stT = 0; sfx.win(); playSong('title');
}
function toMenu(sel) {
  // 100% unlocks Mort's garden wherever you get there, not only after the finale's credits
  if (!SAVE.timeline && totalPct() >= 100) { SAVE.timeline = 1; writeSave(); G.L = buildAct(0, 0); runCards(TIMELINE, () => toMenu(sel)); return; }
  G.st = 'menu'; G.stT = 0; G.menuSel = sel == null ? G.menuSel : sel; playSong('title'); G.L = G.L || buildAct(0, 0); }
function runCards(list, done) { G.scene = null; G.mom = null; G.cards = list; G.cardI = 0; G.cardT = 0; G.cardsDone = done; G.st = 'cards'; cardSound(list[0]); }
function cardSound(c) { if (!c) return; if (c.who === 'beef') sfx.bark(); else if (c.who === 'cache') sfx.bzzt(); else if (c.who === 'feed') sfx.glitch(); else if (c.goal) sfx.win(); }

// ---------- the player ----------
function upPlayer() {
  const p = G.p;
  if (!p.dead) for (const f of G.ents) if (f.t === 'fan' && Math.abs(p.x - f.x) < 20 && p.y <= f.y + 2 && p.y > f.y - f.h) { // a floor fan: an updraft
    p.vy = Math.max(p.vy - 1.1, -3.6); p.coy = 0; p.fan = 3; if (T % 5 === 0) part(p.x + rand(-6, 6), p.y, { k: 'dust', vx: 0, vy: -2, life: 16, max: 16, r: 1.5, c: 'rgba(200,240,255,.7)' });
  }
  if (p.dead) { p.dead++; p.vy += 0.35; p.y += p.vy; if (p.dead > 75) afterDeath(); return; }
  const beef = p.beef > 0, inW = boxHas(p, 'W', 4), oily = p.ground && p.under === 'O';
  const HR = G.hero, MAX = (inW ? 1.5 : beef ? 2.1 : 2.45) * (HR && HR.spd || 1), ACC = inW ? 0.18 : oily ? 0.11 : p.ground ? 0.38 : 0.26;
  const dir = (held.right ? 1 : 0) - (held.left ? 1 : 0);
  if (dir) { p.vx += dir * ACC; p.f = dir; } else p.vx *= oily ? 0.985 : p.ground ? 0.7 : 0.93;
  p.vx = clamp(p.vx, -MAX * (oily ? 1.25 : 1), MAX * (oily ? 1.25 : 1)); if (Math.abs(p.vx) < 0.05) p.vx = 0;
  if (oily && Math.abs(p.vx) > 1.2 && T % 6 === 0) part(p.x, p.y - 1, { k: 'dust', vx: -p.vx * 0.2, vy: -0.3, life: 18, max: 18, r: 2, c: '#9a8ab8' });
  if (p.on) p.x += p.on.dx;
  if (hit.jump) p.buf = 7; else if (p.buf) p.buf--;
  if (p.ground) { p.coy = 6; p.hover = beef ? 100 : HR && HR.hover || 0; p.dj = HR && HR.dj || 0; p.combo = 0; } else if (p.coy) p.coy--;
  if (HR && HR.zuc) p.zuc = 9;
  if (HR && HR.minute && !p.min && ++p.mt > 420) { p.min = 1; p.mt = 0; word('A MINUTE GREW', p.x, p.y - 34, '#6a58a8'); sfx.power(); }
  if (inW) {
    // swimming: slow sink, a stroke on every jump press, a big hop out at the surface
    if (!p.swim) { p.swim = 1; sfx.splat(); for (let i = 0; i < 6; i++) part(p.x, p.y - 12, { k: 'dust', vx: rand(-1.5, 1.5), vy: rand(-2, -0.5), r: 2, c: '#bfe8f0' }); }
    if (p.buf) { const surf = !boxHas({ x: p.x, y: p.y - 12, w: p.w, h: p.h }, 'W', 4); p.vy = surf ? -6.4 : -3.2; p.buf = 0; sfx.swim(); }
    p.vy = Math.min(p.vy + 0.12, 1.4);
    if (T % 20 === 0) part(p.x + p.f * 4, p.y - p.h, { k: 'bub', vx: 0, vy: -0.6, life: 50, max: 50, r: 1.6, c: 'rgba(255,255,255,.7)' });
  } else {
    if (p.swim) p.swim = 0;
    if (p.buf && !p.coy && p.dj > 0) { p.vy = -6.2; p.dj--; p.buf = 0; sfx.jump(); dust(p.x, p.y, 3); word('LADDER', p.x, p.y - 30, '#a8784a'); }
    if (p.buf && p.coy) { p.vy = beef ? -5.6 : HR && HR.jump || -6.7; p.buf = 0; p.coy = 0; p.on = null; beef ? sfx.beefjump() : sfx.jump(); dust(p.x, p.y, 3); }
    if (!held.jump && p.vy < -2.2 && !p.spring && !p.fan) p.vy *= 0.55;
    if (p.fan) p.fan--;
    p.vy += modIs('floaty') ? 0.3 : 0.42;
  }
  if (HR && HR.hover && held.jump && !p.ground && p.vy > 0 && p.hover > 0 && !inW) { p.vy = Math.min(p.vy, 0.6); p.hover--; if (T % 3 === 0) part(p.x + rand(-3, 3), p.y + 1, { k: 'dust', vx: 0, vy: 1.4, life: 14, max: 14, r: 2, c: '#ffd23a' }); }
  if (beef && held.jump && !p.ground && p.vy > 0 && p.hover > 0 && !inW) {
    p.vy = Math.min(p.vy, 0.55); p.hover--;
    if (T % 4 === 0) part(p.x - p.f * 9, p.y - 6, { k: 'gas', vx: -p.f * 0.4, vy: 0.5, life: 50, max: 50, r: 4, c: '#a8d870' });
    if (T % 14 === 0) sfx.gas();
  }
  p.vy = Math.min(p.vy, 7);
  if (p.spring && p.vy >= 0) p.spring = 0;
  const wasGround = p.ground;
  moveX(p, p.vx);
  const prevB = moveY(p, p.vy); p.on = null;
  if (p.vy >= 0 && !p.ground) for (const w of G.ents) {
    if (w.t !== 'wagon') continue;
    if (p.x + p.w / 2 > w.x + 2 && p.x - p.w / 2 < w.x + w.w - 2 && prevB <= w.y + 1 && p.y >= w.y) { p.y = w.y; p.vy = 0; p.ground = true; p.on = w; if (w.k === 'yukon' && !G.seen.yukon) { G.seen.yukon = 1; sfx.honk(); say('trish', "GET OFF MY ROOF. I'M GONNA #@!% YOU UP."); } break; }
  }
  if (p.ground && p.under === 'S') { // air pumps, ballot boxes, steam valves: all springs
    p.vy = held.jump ? -11 : -10; p.ground = false; p.spring = 1; sfx.boing(); word(G.ep === 1 ? 'AIR IS FREE' : 'BOING', p.x, p.y - 30, '#8ff8ff');
  }
  if (p.ground && !wasGround) dust(p.x, p.y, 3);
  if (p.ground) { // TEMPORARY planks: stand on one and it lets go
    const ty = Math.floor(p.y / TS);
    for (let tx = Math.floor((p.x - p.w / 2 + 0.5) / TS); tx <= Math.floor((p.x + p.w / 2 - 0.5) / TS); tx++)
      if (tileAt(tx, ty) === 'T' && !G.crumbs.some(c => c.x === tx && c.y === ty)) { G.crumbs.push({ x: tx, y: ty, t: 0 }); tone(300, 0.08, { type: 'square', vol: 0.04 }); }
  }
  if (G.arena) { const a = G.L.arena; p.x = clamp(p.x, a.x0 * TS + p.w / 2, a.x1 * TS - p.w / 2); }
  if (p.ground && Math.abs(p.vx) > 0.1) p.ph += Math.abs(p.vx) * 0.22;
  if (inW) p.ph += 0.15;
  if (p.ground && !p.on && p.under !== 'G' && p.under !== 'g' && p.under !== 'T' && !boxHas({ x: p.x, y: p.y + 20, w: 44, h: 22 }, 'C', 0)) p.safe = { x: p.x, y: p.y };
  if (boxHas(p, 'solid', 2.5)) { p.y -= 3; p.vy = Math.min(p.vy, 0); } // a glitch block switched on inside him
  if (p.inv) p.inv--;
  if (boxHas(p, 'C', 3)) return die(EP().hazard);
  if (p.y > G.L.h * TS + 40) return die('fall');
  if (beef) {
    p.beef--;
    if (p.beef === 60 * 9) say('beef', pick(BEEF_SUBS.slice(0, 3)));
    if (p.beef === 60 * 3) say('beef', BEEF_SUBS[3]);
    if (p.beef === 0) { if (!boxHas({ x: p.x, y: p.y, w: 10, h: 24 }, 'solid', 0.5)) toZeke(); else p.beef = 1; }
    if (hit.throw) { sfx.bark(); word('WOOF!', p.x, p.y - 22); }
  } else if (hit.throw) {
    if (p.fork > 0) { p.fork--; G.rings.push({ x: p.x, y: p.y - 14, r: 4, life: 36 }); sfx.ring(); word('HMMMM', p.x, p.y - 34, '#ff7ad8'); }
    else if (p.zuc > 0) { p.zuc--; G.shots.push({ x: p.x + p.f * 6, y: p.y - 16, vx: p.f * 4.2 + p.vx * 0.4, vy: -2.6, rot: 0, life: 140 }); sfx.throw(); }
    else if (!G.seen.nozuc) { G.seen.nozuc = 1; say('zeke', "I don't have anything to throw. I have a laptop. I'm not throwing the laptop."); }
  }
  if (hit.btn) { if (p.btn > 0) pressButton(); else if (!X.talkTo && !G.seen.nobtn) { G.seen.nobtn = 1; say('cache', 'No button yet. Find the big red one. Bzzt.'); } }
}
function toBeef() {
  const p = G.p; p.beef = 60 * 14; p.w = 20; p.h = 15; p.hover = 100;
  sfx.bark(); word('WOOF!', p.x, p.y - 28); confetti(p.x, p.y - 10, 10); laugh();
  say('beef', "Woof. (TRANSLATION: 'Finally. My turn. Hold jump to float.')");
}
function toZeke() {
  const p = G.p; p.w = 10; p.h = 24; p.beef = 0; p.inv = 40; confetti(p.x, p.y - 12, 8); sfx.power();
  say('zeke', "I'm back. Did I miss anything?"); say('beef', "Woof. (TRANSLATION: 'Everything.')");
}
function pressButton() {
  const p = G.p; p.btn = 0; G.flash = 22; G.shake = 9; sfx.boom();
  word('OOPS!', p.x, p.y - 34, '#ff5050'); say('cache', 'Oops in advance.');
  for (const e of G.ents) if (e.enemy && !e.dead && onScreen(e, 20)) kill(e, 'btn');
  G.bshots = [];
  if (G.boss && G.boss.st !== 'dead') bossHit(1, 'btn');
}
function hurt(cause) {
  const p = G.p;
  if (p.inv > 0 || p.dead || DEV.god) return;
  if (p.cool > 0) {
    p.cool--; p.inv = 75; sfx.hurt(); G.shake = 3;
    part(p.x, p.y - 14, { k: 'can', vx: rand(-2, 2), vy: -4, life: 60, max: 60, vr: 0.3 });
    if (!G.seen.coolhit) { G.seen.coolhit = 1; say('gary', '(Gary says nothing. There is one fewer can.)'); }
    return;
  }
  if (p.min > 0) {
    p.min = 0; p.x = p.safe.x; p.y = p.safe.y; p.vx = p.vy = 0; p.inv = 110; G.flash = 10;
    tone(900, 0.5, { to: 200, type: 'triangle', vol: 0.1 }); word('REWIND', p.x, p.y - 30, '#e8c040');
    say('mort', "That'll be a minute. Ten bucks.");
    return;
  }
  die(cause);
}
function die(cause) {
  const p = G.p; if (p.dead) return;
  if (G.hero && G.hero.comeback && G.st === 'play') { // Glenn: he always comes back
    p.x = p.safe.x; p.y = p.safe.y; p.vx = p.vy = 0; p.inv = 90; G.comeback = (G.comeback || 0) + 1; G.jar++; sfx.oneup(); word('I ALWAYS COME BACK', p.x, p.y - 34, '#8a78d8');
    if (G.comeback % 3 === 1) say('glenn', pick(['I always come back!', 'Recount! I am back!', 'You cannot get rid of me! Nobody can! Nobody has!', 'Next question!']));
    return;
  }
  if (DEV.god) { // dev: put him back instead
    if (G.run && G.L.run) { const r = G.run; r.fall = 0; r.y = 30; r.vy = 3; r.ground = 0; r.gap = 4.5; r.z += 1.5; r.key = ''; }
    else { p.x = p.safe.x; p.y = p.safe.y; p.vx = p.vy = 0; p.inv = 60; }
    return;
  }
  p.dead = 1; p.vy = -6; p.vx = 0; p.beef = 0; p.w = 10; p.h = 24;
  G.deaths++; G.jar++; G.shake = 5; G.deathCause = cause; voltDied();
  sfx.die(); boo();
}
function afterDeath() {
  if (SET.assist !== 2) G.lives--; if (DEV.lives) G.lives = Math.max(G.lives, 9);
  const pairs = BOOTH[G.deathCause] || BOOTH.spawn, lines = pick(pairs).slice();
  if (G.deaths % 4 === 0) lines[1] = ['mort', 'Dying is a signature. Yours is on file. In triplicate.'];
  if (G.deaths % 3 === 0) lines.push(['brick', 'Bro. Told you, bro. Expected.']);
  G.dead = { tc: pick(TIMECARDS), lines, t: 0 };
  G.st = 'dead';
}
function respawn() {
  if (G.lives <= 0) { G.st = 'over'; G.stT = 0; playSong(''); return; }
  G.keepItems = false; startPlay();
}

// ---------- the town's spawns, and the Reedkin ----------
function kill(e, how) {
  if (e.dead) return;
  e.dead = 1; e.vy = -3.5; e.vx = how === 'ram' ? G.p.f * 2.5 : rand(-1, 1);
  if (e.reed) { notes(e.x, e.y - e.h / 2, 8); sfx.pipe(); word('SILENCED!', e.x, e.y - e.h - 6, '#ff7ad8'); if (!G.seen.silenced) { G.seen.silenced = 1; say('hal', 'Silenced!'); say('nigel', 'That is the game show call, Hal. We are not the game show.'); } return; }
  confetti(e.x, e.y - 8, 7); sfx.stomp();
  word(how === 'stomp' ? 'POW!' : how === 'gas' ? 'PFFT!' : how === 'zuc' ? 'SPLAT!' : how === 'ring' ? 'HMMM!' : 'BONK!', e.x, e.y - 20, '#ffd23a');
}
function hitEnemy(e, how) { // big ones take more than one
  if (e.hp > 1 && how !== 'btn') { if (e.inv) return; e.hp--; e.inv = 24; sfx.stomp(); notes(e.x, e.y - e.h, 4); word('BWAAMP', e.x, e.y - e.h - 6, '#ff7ad8'); return; }
  kill(e, how);
}
function explode(e) {
  e.dead = 1; e.vy = -2; sfx.boom(); G.shake = 7; word('BOOM!', e.x, e.y - 22, '#ff6a3a');
  for (let i = 0; i < 14; i++) part(e.x, e.y - 8, { k: 'dust', vx: rand(-3, 3), vy: rand(-3, 1), life: 34, max: 34, r: rand(3, 6), c: pick(['#ffb03a', '#ff6a3a', '#5a4a4a']) });
  for (const o of G.ents) if (o !== e && o.enemy && !o.dead && Math.hypot(o.x - e.x, o.y - e.y) < 34) kill(o, 'boom');
  const p = G.p; if (!p.dead && Math.hypot(p.x - e.x, p.y - p.h / 2 - (e.y - 8)) < 30 && !(p.beef > 0)) hurt('boom');
}
function upEnemy(e) {
  const p = G.p;
  if (e.dead) { e.dead++; e.vy += 0.3; e.x += e.vx; e.y += e.vy; return; }
  if (!onScreen(e, 120)) return;
  e.ph += 0.2; if (e.inv) e.inv--;
  const t = e.t;
  if (t === 'kite') return upKite(e);
  if (t === 'drip') return upDrip(e);
  if (t === 'walker') e.vx = e.dir * 0.55;
  else if (t === 'picc') { e.vx = e.dir * 1.25; e.ph += 0.15; if (T % 40 === 0 && Math.abs(p.x - e.x) < 150) sfx.toot(); }
  else if (t === 'strider') { e.vx = e.dir * 0.45; }
  else if (t === 'bellows') { e.vx = e.dir * 0.32; if (e.ground && Math.floor(e.ph / 3.14) !== Math.floor((e.ph - 0.2) / 3.14) && onScreen(e)) { G.shake = Math.max(G.shake, 2); dust(e.x, e.y, 2); } }
  else if (t === 'roll') { const near = Math.abs(p.x - e.x) < 170 && Math.abs(p.y - e.y) < 40; if (near && e.ground) e.dir = p.x < e.x ? -1 : 1; e.vx += (e.dir * (near ? 1.7 : 0.5) - e.vx) * 0.05; e.ph += e.vx * 0.15; }
  else if (t === 'hopper' || t === 'spring') {
    if (e.ground) { e.vx = 0; if (--e.timer <= 0) { e.vy = t === 'spring' ? -6.6 : -5.2; e.vx = (p.x < e.x ? -1 : 1) * (t === 'spring' ? 1.5 : 1.3); e.dir = Math.sign(e.vx); e.timer = t === 'spring' ? 35 + Math.random() * 25 : 55 + Math.random() * 40; if (t === 'spring' && onScreen(e)) sfx.boing(); } }
  } else if (t === 'bzzt') {
    const d = Math.abs(p.x - e.x);
    if (e.arm) { e.vx = 0; if (++e.arm > 48) { explode(e); return; } }
    else if (d < 34 && Math.abs(p.y - e.y) < 30 && !p.dead) { e.arm = 1; sfx.bzzt(); word('BZZT', e.x, e.y - 22, '#ff4040'); }
    else if (d < 130) { e.dir = p.x < e.x ? -1 : 1; e.vx = e.dir * 0.75; } else e.vx = e.dir * 0.4;
  }
  e.vy = Math.min(e.vy + 0.4, 7);
  moveX(e, e.vx); if (e.hitW) { e.dir *= -1; if (t === 'roll') e.vx = -e.vx * 0.5; }
  moveY(e, e.vy);
  if (e.ground && t !== 'hopper' && t !== 'spring') { const ax = e.x + e.dir * (e.w / 2 + 2), c = tileAt(Math.floor(ax / TS), Math.floor((e.y + 2) / TS)); if (!SOLID(c) && c !== '=') { e.dir *= -1; if (t === 'roll') e.vx = 0; } }
  if (G.arena) { const a = G.L.arena; if (e.x < a.x0 * TS + 8) { e.x = a.x0 * TS + 8; e.dir = 1; } if (e.x > a.x1 * TS - 8) { e.x = a.x1 * TS - 8; e.dir = -1; } }
  if (boxHas(e, 'C', 2) || e.y > G.L.h * TS + 20) { e.dead = 1; sfx.splat(); return; }
  touchEnemy(e);
}
function touchEnemy(e) {
  const p = G.p;
  for (const g of G.parts) if (g.k === 'gas' && g.life > 10 && Math.hypot(g.x - e.x, g.y - (e.y - e.h / 2)) < g.r + 7) { kill(e, 'gas'); return; }
  if (p.dead || !overlap(p, e)) return;
  if (p.beef > 0) { kill(e, 'ram'); return; }
  if (e.t !== 'drip' && p.vy > 0 && p.y - p.vy <= e.y - e.h + 6) {
    if (e.arm) { e.dead = 1; confetti(e.x, e.y - 8, 6); sfx.stomp(); word('DEFUSED', e.x, e.y - 22, '#8ff8ff'); } else hitEnemy(e, 'stomp');
    p.vy = held.jump ? -6.4 : -4.2; p.combo++;
    if (p.combo >= 3) { addPate(p.combo); word('x' + p.combo, p.x, p.y - 34, '#ffd23a'); if (p.combo === 3) laugh(); }
    return;
  }
  hurt(e.reed ? 'reed' : e.t === 'drip' ? 'sludge' : 'spawn');
}
function upKite(e) { // Kitehorn: patrols the air, shrieks, folds its wings and drops on you
  const p = G.p;
  if (e.st === 'patrol') {
    e.x += e.dir * 0.6; if (Math.abs(e.x - e.x0) > 56) e.dir = Math.sign(e.x0 - e.x);
    e.y = e.y0 + Math.sin(e.ph * 0.25) * 8;
    if (!p.dead && Math.abs(p.x - e.x) < 26 && p.y > e.y + 10 && p.y - e.y < 140) { e.st = 'shriek'; e.t2 = 0; sfx.toot(); word('SKREE', e.x, e.y - 16, '#8ff8ff'); }
  } else if (e.st === 'shriek') { if (++e.t2 > 26) { e.st = 'dive'; e.vy = 1; } }
  else if (e.st === 'dive') { e.vy = Math.min(e.vy + 0.35, 6); e.y += e.vy; if (SOLID(tileAt(Math.floor(e.x / TS), Math.floor(e.y / TS))) || e.y > e.y0 + 140) { e.st = 'rise'; dust(e.x, e.y, 3); } }
  else if (e.st === 'rise') { e.y -= 1.2; if (e.y <= e.y0) { e.y = e.y0; e.st = 'patrol'; } }
  touchEnemy(e);
}
function upDrip(e) { // sludge drips from the ceiling, falls, splashes, grows back
  const p = G.p; e.dt++;
  if (e.st === 'hang') { e.y = e.y0; if (!p.dead && Math.abs(p.x - e.x) < 30 && p.y > e.y) { e.st = 'wobble'; e.dt = 0; } }
  else if (e.st === 'wobble') { if (e.dt > 22) { e.st = 'fall'; e.vy = 0; } }
  else if (e.st === 'fall') {
    e.vy = Math.min(e.vy + 0.3, 6); e.y += e.vy;
    const c = tileAt(Math.floor(e.x / TS), Math.floor(e.y / TS));
    if (SOLID(c) || c === 'W' || c === 'C' || c === '=') { e.st = 'gone'; e.dt = 0; sfx.splat(); for (let i = 0; i < 5; i++) part(e.x, e.y - 2, { k: 'dust', vx: rand(-1.4, 1.4), vy: rand(-2, -0.4), r: 2, c: '#8aa84a' }); }
  } else if (e.st === 'gone') { if (e.dt > 80) { e.st = 'hang'; e.dt = 0; } return; }
  touchEnemy(e);
}

// ---------- the update loop ----------
function upPlay() {
  if (hit.start) { pauseGame(); return; }
  G.stT++;
  for (const w of G.ents) if (w.t === 'wagon') { w.ph += w.k === 'yukon' ? 0.009 : 0.012; const nx = w.x0 + (w.x1 - w.x0) * (0.5 - 0.5 * Math.cos(w.ph)); w.dx = nx - w.x; w.x = nx; }
  upPlayer(); upExtras(); upXT(); upDrive();
  const p = G.p;
  for (const c of G.crumbs) {
    c.t++;
    if (c.t === 34) { G.L.g[c.y][c.x] = 't'; sfx.splat(); for (let i = 0; i < 4; i++) part(c.x * TS + 8, c.y * TS + 4, { k: 'paper', vx: rand(-1, 1), vy: rand(-1, 1), life: 40, max: 40, c: '#c8a060', vr: rand(-0.3, 0.3), r: 2.5 }); }
    if (c.t > 300 && !(Math.abs(p.x - (c.x * TS + 8)) < 14 && p.y > c.y * TS - 8 && p.y - p.h < c.y * TS + 16)) { G.L.g[c.y][c.x] = 'T'; c.done = 1; }
  }
  G.crumbs = G.crumbs.filter(c => !c.done);
  let near = 0;
  for (const e of G.ents) {
    if (e.enemy) { upEnemy(e); if (e.reed && !e.dead) near = Math.max(near, 1 - Math.hypot(e.x - p.x, e.y - p.y) / 160); }
    else if (!p.dead && e.t === 'booth') { if (p.x > e.x && !G.seen['b' + e.id]) { G.seen['b' + e.id] = 1; for (const [w, s] of e.lines) say(w, s); } }
    else if (!p.dead && e.t === 'sign') { if (Math.abs(p.x - e.x) < 22 && Math.abs(p.y - e.y) < 30 && !G.seen['s' + e.id]) { G.seen['s' + e.id] = 1; say(e.who, e.text, 320); if (e.who === 'beef') sfx.bark(); } }
    else if (e.t === 'fan') { /* handled in upPlayer */ }
    else if (e.t === 'steam') {
      const ph = (T + e.off) % 150; e.on = !e.shut && ph < 45; e.warn = !e.shut && ph >= 118;
      if (e.on && onScreen(e) && T % 3 === 0) part(e.x + rand(-4, 4), e.y - rand(4, 40), { k: 'dust', vx: rand(-0.4, 0.4), vy: -1.5, life: 20, max: 20, r: rand(3, 5), c: 'rgba(240,240,250,.75)' });
      if (e.on && !p.dead && Math.abs(p.x - e.x) < 6 + p.w / 2 && p.y > e.y - 50 && p.y - p.h < e.y) hurt('steam');
    }
    else if (e.t === 'valve') {
      if (!p.dead && !e.turned && Math.abs(p.x - e.x) < 14 && Math.abs(p.y - e.y) < 26) {
        e.turned = 1; sfx.pipe(); word('VALVE SHUT', e.x, e.y - 30, '#8ff8ff'); for (const v of G.ents) if (v.t === 'steam' && v.g === e.g) v.shut = 1;
        if (!G.seen.valve) { G.seen.valve = 1; say('kael', 'Somebody has to fix the valves. Thank you. I counted that one.'); }
      }
    }
    else if (e.t === 'exit') { if (!p.dead && Math.abs(p.x - e.x) < 12 && Math.abs(p.y - e.y) < 30) { finishAct(); return; } }
    else if (e.t === 'turn') { if (!p.dead && Math.abs(p.x - e.x) < 12 && Math.abs(p.y - e.y) < 30) { startTurn(e.to); return; } }
    else if (!p.dead && e.t === 'check') { if (Math.abs(p.x - e.x) < 14 && Math.abs(p.y - e.y) < 30 && !G.checkOn[e.id]) touchCheck(e); }
    else if (!p.dead && !e.dead && e.t !== 'wagon') { if (Math.abs(p.x - e.x) < p.w / 2 + 7 && p.y - p.h < e.y - 1 && p.y > e.y - 17) collect(e); }
  }
  if (G.boss && G.boss.reed && G.boss.st !== 'dead') near = Math.max(near, 0.55);
  setMuffle(clamp(near, 0, 1));
  G.ents = G.ents.filter(e => !(e.dead && (e.dead > 60 || !e.enemy)));
  for (const s of G.shots) {
    s.vy += 0.22; s.x += s.vx; s.y += s.vy; s.rot += 0.3; s.life--;
    const c = tileAt(Math.floor(s.x / TS), Math.floor(s.y / TS));
    if (SOLID(c) || c === 'W' || s.life <= 0) { s.life = 0; sfx.splat(); for (let i = 0; i < 5; i++) part(s.x, s.y, { k: 'dust', vx: rand(-1.5, 1.5), vy: rand(-2, 0), r: 2, c: '#5aa84a' }); continue; }
    for (const e of G.ents) if (e.enemy && !e.dead && Math.abs(e.x - s.x) < e.w / 2 + 3 && s.y > e.y - e.h && s.y < e.y) { hitEnemy(e, 'zuc'); s.life = 0; break; }
    const b = G.boss; if (s.life && b && b.st !== 'dead' && Math.abs(b.x - s.x) < b.w / 2 && s.y > b.y - b.h && s.y < b.y) { bossHit(1, 'zuc'); s.life = 0; }
  }
  G.shots = G.shots.filter(s => s.life > 0);
  for (const r of G.rings) { // the Keynote's hum, out of a pocket-sized fork
    r.r += 4.2; r.life--;
    for (const e of G.ents) if (e.enemy && !e.dead && Math.abs(Math.hypot(e.x - r.x, e.y - e.h / 2 - r.y) - r.r) < 10) { e.reed ? kill(e, 'ring') : hitEnemy(e, 'ring'); }
    const b = G.boss; if (b && b.st !== 'dead' && !r.hitB && Math.hypot(b.x - r.x, b.y - b.h / 2 - r.y) < r.r + b.w / 2) { r.hitB = 1; bossHit(1, 'ring'); }
    for (const q of G.bshots) if (Math.hypot(q.x - r.x, q.y - r.y) < r.r + 4) q.life = 0;
  }
  G.rings = G.rings.filter(r => r.life > 0);
  upBShots();
  if (G.L.arena && !G.arena && !G.boss && p.x > G.L.arena.trigger * TS && !p.dead) startArena();
  upBoss();
  if (G.bonusWait && --G.bonusWait === 0) startBonus();
  upFx(); upCam(false);
  G.fakeA += ((boxHas(p, 'F', 0) ? 0.35 : 1) - G.fakeA) * 0.15;
  if (G.hint) G.hint--;
}
function touchCheck(e) {
  G.checkOn[e.id] = 1; G.check = { x: e.x, y: e.y };
  sfx.stamp(); word(EP().stamp || 'FILED!', e.x, e.y - 46, '#ff5050'); confetti(e.x, e.y - 30, 6);
  if (!G.seen.check) { G.seen.check = 1; say(EP().check[0], EP().check[1]); }
}
function collect(e) {
  const p = G.p; e.dead = 1;
  const first = !G.seen['p' + e.t]; G.seen['p' + e.t] = 1;
  switch (e.t) {
    case 'pate': G.got[gkey(G.act, e.id)] = 1; G.pateGot++; addPate(1); sfx.pate(); if (G.pateGot === 1 && G.ep === 0) say('beef', "Woof. (TRANSLATION: 'Pate. A hundred of those is a life. Leave none.')"); break;
    case 'J': { // still counts toward Brick's bonus round; the token itself goes to the bank, or to Brick if you owe him
      const bk = bankJ(gkey(G.act, e.id)); G.got[gkey(G.act, e.id)] = 1; G.J++; G.Jtot++; sfx.power();
      word(bk === 'owed' ? 'INVOICED' : 'J!', e.x, e.y - 20, bk === 'owed' ? '#ff9a7a' : '#ffd23a');
      if (bk === 'owed' && G.J < 3) say('brick', `That one's mine, bro. Invoiced. ${SAVE.owed ? SAVE.owed + ' to go.' : 'Paid off. Pleasure.'}`);
      else say('brick', G.J < 3 ? `That's a J, bro. ${G.J} of 3.` : "Three Js. Bro. Come on the show.");
      if (G.J === 3) G.bonusWait = 70; break;
    }
    case 'note': G.got[gkey(G.act, e.id)] = 1; G.notes++; G.notesTot++; sfx.power(); say('patch', e.text, 240); break;
    case 'sav': {
      G.got[gkey(G.act, e.id)] = 1; G.savFound = 1; G.lives++; sfx.oneup(); G.flash = 8;
      const n = { deaths: G.deaths, jar: G.jar, elections: 4 + G.ep * 3 };
      word('ONE UP!', p.x, p.y - 36, '#ffd23a'); say('diane', DIANE_NOTES[G.ep % DIANE_NOTES.length](n), 400); break;
    }
    case 'zuc': p.zuc = Math.min(15, p.zuc + 8); sfx.power(); if (first) say('june', 'County zucchini. Won county. Twice. Throw them.'); break;
    case 'fork': p.fork = 3; sfx.ring(); if (first) say('beef', "Woof. (TRANSLATION: 'Tuning fork. From the game show. THROW to hum. Three hums.')"); break;
    case 'cool': p.cool = 3; sfx.power(); if (first) say('gary', '(Gary hands you the cooler. Gary says nothing.)'); break;
    case 'btn': p.btn = 1; sfx.power(); if (first) say('cache', "That's the big red button. Press it when it's bad. Oops in advance."); break;
    case 'min': p.min = 1; sfx.power(); if (first) say('mort', "One minute. If you die, I take you back. Ten bucks. You'll need it, meat."); break;
    case 'sock': toBeef(); break;
  }
}
function upFx() {
  for (const q of G.parts) { q.life--; q.x += q.vx; q.y += q.vy; q.rot += q.vr; if (q.k === 'paper' || q.k === 'can' || q.k === 'bit') q.vy += 0.15; if (q.k === 'note') q.vy += 0.04; if (q.k === 'gas') { q.r += 0.25; q.vx *= 0.96; q.vy *= 0.9; } if (q.k === 'dust') { q.vx *= 0.94; q.vy *= 0.94; } }
  G.parts = G.parts.filter(q => q.life > 0); if (G.parts.length > 260) G.parts.splice(0, G.parts.length - 260);
  for (const w of G.words) { w.t++; w.y -= 0.35; } G.words = G.words.filter(w => w.t < 55);
  if (G.cap.length) { if (++G.capT > G.cap[0].dur) { G.cap.shift(); G.capT = 0; } }
  if (G.shake) G.shake = Math.max(0, G.shake - 0.4); if (G.flash) G.flash--;
}
// the camera: a close shot by default; it pulls out to a wide shot for speed, long drops, tall rooms, the boss, or when you hold down to look
const CAM_ZOOM = [1, 1.3, 1.5]; // Wide, Normal, Close (Options)
function camZoomTarget() {
  const p = G.p, L = G.L, base = CAM_ZOOM[SET.cam] || 1.3;
  if (G.arena || G.boss || base <= 1) return 1;
  G.look = held.down && p.ground && Math.abs(p.vx) < 0.4 && !p.dead ? (G.look || 0) + 1 : 0;
  if (G.look > 12) return 1;
  let z = base;
  z -= clamp((Math.abs(p.vx) - 1.9) * 0.15, 0, 0.12);
  if (!p.ground && p.vy > 2.5) z -= 0.12;
  // how far is the floor under him? a long way means a wide shot, so you can see where you're landing
  const tx = Math.floor(p.x / TS); let d = 0;
  for (let y = Math.floor(p.y / TS); y < L.h && d < 9; y++, d++) { const c = tileAt(tx, y); if (c !== ' ' && c !== '~' && c !== 'w') break; }
  if (d >= 7) z -= 0.14;
  if (p.beef > 0) z -= 0.08;
  return Math.max(1, z);
}
const viewW = () => VW / (G.zoom || 1), viewH = () => VH / (G.zoom || 1);
function upCam(snap) {
  const p = G.p, L = G.L;
  const zt = camZoomTarget();
  G.zoom = snap || !G.zoom ? zt : G.zoom + (zt - G.zoom) * (zt < G.zoom ? 0.06 : 0.025);
  const vw = viewW(), vh = viewH();
  const tx = G.arena ? L.arena.x0 * TS : clamp(p.x - vw / 2 + p.f * 30 / G.zoom, 0, Math.max(0, L.w * TS - vw));
  const ty = clamp(p.y - vh * 0.56, 0, Math.max(0, L.h * TS - vh));
  if (snap) { G.cam.x = tx; G.cam.y = ty; } else { G.cam.x += (tx - G.cam.x) * 0.12; G.cam.y += (ty - G.cam.y) * 0.1; }
}
function camApply() { cx.scale(G.zoom || 1, G.zoom || 1); cx.translate(-G.cam.x, -G.cam.y); }

// ---------- WHO'S THAT J? ----------
const J_OPTS = ['zeke', 'mort', 'glenn'];
function startBonus() {
  const pool = J_CLUES.slice(), q = [];
  while (q.length < 3) q.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  G.bonus = { q, i: 0, sel: 0, res: null, t: 0, score: 0 }; G.st = 'bonus'; playSong('title'); sfx.win();
}
function upBonus() {
  const b = G.bonus; b.t++;
  if (!b.res) {
    if (hit.left) { b.sel = (b.sel + 2) % 3; sfx.select(); }
    if (hit.right) { b.sel = (b.sel + 1) % 3; sfx.select(); }
    let ch = hit.n1 ? 0 : hit.n2 ? 1 : hit.n3 ? 2 : -1;
    if (hit.tap && TAP) for (let i = 0; i < 3; i++) { const x = 45 + i * 135; if (TAP.x > x && TAP.x < x + 120 && TAP.y > 168 && TAP.y < 232) ch = i; }
    if (ch < 0 && b.t > 20 && (hit.jump || hit.throw)) ch = b.sel;
    if (ch >= 0) {
      b.sel = ch; const who = b.q[b.i][1], ok = J_OPTS[ch] === who;
      b.res = { ok, who }; b.t = 0;
      if (ok) { b.score++; addPate(25); laugh(); sfx.win(); } else { sfx.wrong(); boo(); }
    }
  } else if (b.t > 30 && (hit.jump || hit.throw || hit.tap || hit.start)) {
    b.i++; b.res = null; b.t = 0;
    if (b.i >= 3) {
      G.st = G.L.run ? 'run' : 'play'; playSong(G.arena ? 'boss' : EP().song);
      if (b.score === 3) { G.lives++; sfx.oneup(); say('brick', "Three for three. Bro. Prize is a slightly used visor. And a life. Don't ask where I got it."); }
      else say('brick', `${b.score} of 3. That's the show, bro. Nobody knows what a J is.`);
    }
  }
}

// ---------- the other states ----------
function upCards() {
  const c = G.cards[G.cardI]; G.cardT++; sceneStep();
  if (c.moment) { if (hit.start) { G.mom = null; G.st = ''; G.cardsDone(); return; } upMoment(c); return; }
  const full = c.text ? c.text.length : 0, shown = Math.floor(G.cardT * TSPD());
  if (c.text && shown < full && G.cardT % 3 === 0) sfx.blip();
  if (hit.start) { G.st = ''; G.cardsDone(); return; }
  if (hit.jump || hit.throw || hit.tap) {
    if (c.text && shown < full) G.cardT = Math.ceil(full / TSPD()) + 1;
    else if (++G.cardI >= G.cards.length) { G.st = ''; G.cardsDone(); }
    else { G.cardT = 0; cardSound(G.cards[G.cardI]); }
  }
}
// seven cards on a strip that slides to keep the picked one in view
const MENU_X = i => 18 + i * 113 - (G.menuScroll || 0);
function upMenu() {
  const N = EPISODES.length;
  if (nav('left') || hit.lb) { G.menuSel = (G.menuSel + N - 1) % N; sfx.select(); }
  if (nav('right') || hit.rb) { G.menuSel = (G.menuSel + 1) % N; sfx.select(); }
  const want = clamp(G.menuSel * 113 - 188, 0, N * 113 + 18 - VW + 9);
  G.menuScroll = G.menuScroll == null ? want : G.menuScroll + (want - G.menuScroll) * 0.2;
  let go = G.stT > 15 && (hit.ok || (hit.start && !hit.back)) ? G.menuSel : -1;
  if (hit.back && G.stT > 5) { sfx.blip(); openMain(); return; }
  if (hit.tap && TAP) {
    for (let i = 0; i < N; i++) if (TAP.x > MENU_X(i) && TAP.x < MENU_X(i) + 104 && TAP.y > 62 && TAP.y < 232) { if (G.menuSel === i) go = i; else { G.menuSel = i; sfx.select(); } }
    if (TAP.y > 246 || (TAP.x < 70 && TAP.y < 22)) { sfx.blip(); openMain(); return; }
  }
  if (go >= 0) { if (unlocked(go)) { const sv = SAVE.eps[go]; if (sv.clear || (sv.reached || 0) > 0) { sfx.select(); openActs(go); } else { sfx.win(); startEpisode(go); } } else { sfx.wrong(); say('glenn', 'That episode is temporarily unavailable. Next question.'); } }
  if (G.cap.length && ++G.capT > G.cap[0].dur) { G.cap.shift(); G.capT = 0; }
}
function startCredits() { G.st = 'credits'; G.stT = 0; G.credY = 0; playSong('credits'); }
function afterNobody() {
  if (G.ep === LAST) { startCredits(); return; }
  toMenu(Math.min(LAST, G.ep + 1));
}
function afterCredits() {
  if (POSTCREDITS.length && !G.postDone) { G.postDone = 1; runCards(POSTCREDITS, afterCredits); return; }
  G.postDone = 0;
  if (totalPct() >= 100 && !SAVE.timeline) { SAVE.timeline = 1; writeSave(); G.L = buildAct(0, 0); runCards(TIMELINE, () => toMenu(0)); return; }
  toMenu(G.menuSel);
}
function step() {
  pollPad(); mouseHover(); ctlTap(); deckInfo(); T++; BF = Math.floor(T / 8); upGlitch(); devStep();
  if (hit.mute) setMute(!muted);
  G.stT++;
  if (G.st === 'play' || G.st === 'run' || G.st === 'turn') { SAVE.time = (SAVE.time || 0) + 1; if (SAVE.time % 1800 === 0) writeSave(); }
  if (G.st !== 'play') setMuffle(0);
  switch (G.st) {
    case 'title': if (G.stT > 10 && (hit.ok || hit.tap || hit.start)) { audioInit(); sfx.select(); openFiles(); } else playSong('title'); break;
    case 'ui': upUI(); break;
    case 'menu': upMenu(); break;
    case 'cards': upCards(); break;
    case 'ep': if (G.stT > 150 || ((hit.jump || hit.tap || hit.start) && G.stT > 20)) startPlay(); break;
    case 'play': upPlay(); break;
    case 'run': upRun(); break;
    case 'turn': upTurn(); break;
    case 'dev': upDev(); break;
    case 'pause': upUI(); break;
    case 'dead': G.dead.t++; if (G.dead.t === 34) sfx.bleep(); if (G.dead.t > 270 || ((hit.jump || hit.tap || hit.start) && G.dead.t > 40)) respawn(); break;
    case 'bonus': upBonus(); break;
    case 'over': if (G.stT > 40 && (hit.jump || hit.tap || hit.start)) { G.lives = 5; loadAct(G.act, G.seg); G.st = 'actcard'; G.stT = 0; } break; // re-shoot this act, not the episode
    case 'actcard': if (G.stT > 170 || ((hit.jump || hit.tap || hit.start) && G.stT > 20)) actGo(); break;
    case 'couch': upCouch(); break;
    case 'wheel': upWheel(); break;
    case 'clear': if (G.stT > 40 && (hit.jump || hit.tap || hit.start)) { G.st = 'nobody'; G.stT = 0; bark2(); } break;
    case 'nobody': if (G.stT > 40 && (hit.jump || hit.tap || hit.start)) channelSix(afterNobody); break;
    case 'credits': G.credY += held.jump || held.throw ? 2.2 : 0.55; if ((G.stT > 60 && (hit.start || hit.tap)) || G.credY > CREDITS.length * 22 + 300) afterCredits(); break;
  }
  clearHits();
}
function bark2() { sfx.bark(); laugh(); }
