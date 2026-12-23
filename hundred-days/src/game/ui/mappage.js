/**
 * The map is the city: seen from above, with the air cleared, the grey where it really is, and a dotted line where it will be in
 * ten days if nobody winds anything. Names, people and jobs are worked out from where they truly are, through the same camera
 * that took the picture, so they are always on top of the thing they mean.
 *
 * A finger drags and pinches it, and a tap on a place or a person says what it is; `Guide me` ties her thread there (marker.js).
 * With the pad the stick moves a ring that settles on whatever is near, and the d-pad goes from one thing to the next.
 */
import * as THREE from 'three';
import { ic } from './kit.js';
import { placed } from './rows.js';
import { calm } from './prefs.js';
import { describe, parseActivity } from '../schedule.js';
import { SIDE_NAME, sideOf } from '../sides/nodes.js';
const $ = (s, r) => r.querySelector(s), first = (c) => c.name.split(' ')[0], cap = (t) => t[0].toUpperCase() + t.slice(1), plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, plain = (t) => t.replace(/<[^>]*>/g, '');
const NOTES = { 'Rookery Row': 'home', 'Gearwright Hall': 'Brann’s bench', 'The Slack Spring': 'soup, and a cellar', 'The Mender': 'knock twice', 'Hall of Records': 'queue inside', 'Watch House': 'wipe your feet', Copperleaf: 'mind the step' };
const SPOTS = [['the public crank', [4.05, 0.9]], ['the stools', [-4.2, 3.6]]], LANDMARKS = { observatory: [-37, -66], wheel: [-31, 74], regulator: [21, -72], stacks: [78, 30] };
/** Words over the city that aren't anybody's door: name, x, z. */
const NAMES = [['the north street', 0, -27], ['the south street', 0, 28], ['Eastgate', 40, 0], ['the canal', -50, -16]], LOW = [['the Low Water', -80, -13], ['the Fish Quay', -79, -4], ['the basin', -78, 8], ['the lock', -63.5, 16.6], ['Thole’s foundry', -97, 9]];
const UP = 104, BACK = 35, FOV = 50, BOX = { x0: -108, x1: 44, z0: -46, z1: 46 }, v = new THREE.Vector3(), w = new THREE.Vector3();

export class MapPage {
  constructor(game, satchel) { this.G = game; this.bag = satchel; this.at = null; this.view = { x: 0, z: 0, s: 1 }; this.eye = new THREE.PerspectiveCamera(FOV, 1, 0.05, 500); }
  get ui() { return this.bag.ui; }
  html() { return '<div class="city"><svg><path class="edge"/><path class="way"/></svg><div class="pins"></div></div><h1>The city</h1><p class="grey dim"></p><button type="button" class="fit glass" data-skip aria-label="The whole city, or closer">' + ic('fit', 18) + '</button><div id="mapSheet" class="glass"></div>'; }

  mount(root) {
    const G = this.G; this.root = root; this.box = $('.city', root); this.pins = $('.pins', root); this.sheet = $('#mapSheet', root); const go = this.goto; this.goto = null;
    this.low = !!G.low?.open || !!G.low?.joined || (G.player.pos.x < -56 && G.player.pos.x > -200); this.me = this.door(G.player.pos).clone?.() || { ...this.door(G.player.pos) }; this.items(); this.edge = this._contour(G.still.edge(Math.max(0, G.still.R - 0.1))); this.today = -1; this.cam = null; this.drags = new Map(); this.moved = true;
    this.wide = innerWidth > innerHeight; this.K = this.wide ? [0.62, 0.36, 1.15] : [1, 0.42, 1.75]; // as it opens, the closest, the furthest: times the height it was drawn from
    const at = go || this.me, plaza = Math.hypot(at.x, at.z) < 22 && !go; this.view = { x: plaza ? 0 : at.x, z: plaza ? -1 : at.z, s: go && !plaza ? this.K[0] * 0.72 : this.K[0] }; this.hold(); this.at = { x: at.x, z: at.z }; this.on = go ? this.near(at, 4) : null; this.build(); this.route(); this.say(); this.layout(); this.hands();
  }
  unmount() { this.root = null; this.box = null; }
  resize() { const was = this.wide; this.wide = innerWidth > innerHeight; if (was !== this.wide) { this.K = this.wide ? [0.62, 0.36, 1.15] : [1, 0.42, 1.75]; this.view.s = this.K[0]; } for (const o of [...this.list, ...this.words]) o.w = 0; this.hold(); this.layout(); }
  shot() { const { x, z, s } = this.view; return { key: 'city', pos: new THREE.Vector3(x, UP * s, z + BACK * s), at: new THREE.Vector3(x, 0, z), fov: FOV, clear: true, all: true, her: false, words: 0.33 }; }

  /* ------------------------------------------------------------ where things are */

  /** Indoors is somewhere else entirely; on the map it is behind its door. */
  door(p) { if (!(p.x > 400)) return p; const r = this.G.rooms.of(p), h = r?.space.house; return h?.door?.outside || h?.pos || this.G.home.door.outside; }
  whereIs(c) { return this.door(this.G.campaign.whereabouts(c)); }
  items() {
    const G = this.G, C = G.campaign, J = G.courier, L = (this.list = []), add = (o) => { const p = this.door(o.pos); o.x = p.x; o.z = p.z; o.y ??= p.y || 0; L.push(o); return o; }, danger = Object.fromEntries(this.ui.dangers().map((d) => [d.k, d]));
    // a house is written over its roof, not at its door
    const roof = (b) => { const d = (b.depth || 6) * 0.5; return { nx: b.pos.x - Math.sin(b.yaw) * d, nz: b.pos.z - Math.cos(b.yaw) * d, ny: 6 }; };
    for (const b of G.world.buildings) if (b.name) add({ kind: 'place', id: b.name, pos: b.door.outside, name: b === G.home ? 'Rookery Row' : b.name, ...roof(b), still: G.still.taken(`house:${b.name}`), house: b, note: NOTES[b.name], sub: b === G.home ? 'home' : '' });
    if (this.low) for (const b of Object.values(G.world.quarter.homes || {})) if (b.door) { const d = b.door.outside; add({ kind: 'place', id: b.name, pos: d, name: b.name, nx: d.x, nz: d.z - 4, ny: 5, house: b, still: G.still.at(d) > 0.5 }); }
    add({ kind: 'spot', id: 'heart', pos: { x: 0, z: 0 }, name: 'the Heartwell', note: `${Math.round(G.reserveNow() * 100)} days of wind left` }); add({ kind: 'spot', id: 'board', pos: G.world.noticeBoard.pos, name: 'the notice board' });
    for (const [n, [x, z]] of SPOTS) add({ kind: 'spot', id: n, pos: { x, z }, name: n }); if (G.quest.stage >= 3) add({ kind: 'spot', id: 'winder', pos: G.world.winder.stand, name: 'the hand-winder', note: 'Brann’s, and ours' });
    for (const k in LANDMARKS) { const [x, z] = LANDMARKS[k], p = G.still.by[k]; add({ kind: 'far', id: k, pos: { x, z }, name: p?.name || k, still: G.still.taken(k) }); }
    for (const i of G.high?.S?.plates || []) { const q = G.high.plates[i]; add({ kind: 'roof', id: `roof${i}`, pos: q.pos, y: q.pos.y, name: `The roof of ${q.name}`.replace('of The Watch', 'of the Watch').replace('roof of The leads', 'leads').replace('The roof of Canal row', 'The roofs on Canal row'), note: 'You’ve been up here. The plate’s wound.' }); }
    if (J.table().length) add({ kind: 'job', id: 'table', pos: G.home.door.outside, name: 'Your sorting table', note: `${plural(J.table().length, 'thing')} still to go out`, icon: 'post' });
    const goal = (this.goal = this.ui.hud.current), gp = goal && this.ui.hud._where(goal.pos), who = goal && goal.pos && !Array.isArray(goal.pos) && goal.pos.dna ? goal.pos : null;
    for (const c of G.citizens) {
      const jobs = J.carrying().filter((j) => j.to === c.dna.id && !j.anon), k = C.key(c), d = danger[k]; if (!c.trust && !jobs.length && who !== c && !d) continue; const caught = G.still.people.S.caught?.find((e) => e.k === k);
      const p = caught ? { x: caught.x, z: caught.z } : this.whereIs(c), known = c.trust || jobs.length || d || caught || who === c || G.loop?.knowsName?.(c); L.push({ kind: 'person', id: c.dna.id, who: c, x: p.x, z: p.z, y: p.y || 0, name: known ? c.name : 'Somebody you haven’t met', short: known ? first(c) : '', jobs, danger: d, caught, stopped: c.stopped, inside: !c.awake || c.state === 'inside' || c.pos.x > 400, offer: !!J.offerFrom(c), goal: who === c });
    }
    for (const j of J.carrying()) if (!j.anon) { const c = J.byId(j.to); if (J.through(j) || c.stopped) { const p = this.door(J.whereTo(j)), line = `${cap(j.item)}, ${c.stopped ? 'to be left for' : 'for'} ${c.name}`, same = L.find((o) => o.kind === 'job' && o.post && Math.hypot(o.x - p.x, o.z - p.z) < 0.5); if (same) { same.post.push(line); same.name = `${same.post.length} things for the door`; same.note = `${same.post.join('. ')}.`; } else L.push({ kind: 'job', id: j.id, x: p.x, z: p.z, y: 0, name: cap(j.item), note: `${c.stopped ? 'To be left for' : 'Through the door, for'} ${c.name}.`, icon: 'post', post: [line] }); } }
    if (gp && !who) { const p = this.door(gp); L.push({ kind: 'goal', id: 'goal', x: p.x, z: p.z, y: p.y || 0, name: goal.short, goal: true }); }
    const n = G.still.next(); this.next = n; if (n) L.push({ kind: 'next', id: 'next', x: n.pos.x, z: n.pos.z, y: 0, name: cap(n.name), note: `The Stillness takes it ${n.days <= 1 ? 'tomorrow' : `in ${n.days} days`}, unless somebody winds.`, days: n.days });
    this.goals = [L.find((o) => o.goal), ...L.filter((o) => (o.jobs?.length || (o.kind === 'job' && o.id !== 'table')) && !o.goal), ...L.filter((o) => o.id === 'table'), ...L.filter((o) => (o.danger || o.caught) && !o.goal && !o.jobs?.length)].filter(Boolean);
  }
  /** Where the edge will have come to: the outline of one height of the field, as lines on the ground. */
  _contour(e) {
    const S = this.G.still, st = 2.5, X0 = -130, Z0 = -110, nx = 100, nz = 88, h = new Float32Array((nx + 1) * (nz + 1)), at = (i, j) => h[j * (nx + 1) + i]; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) h[j * (nx + 1) + i] = S.field.metres(X0 + i * st, Z0 + j * st) - e;
    const seg = new Map(), key = (i, j, d) => (j * 1000 + i) * 2 + d, pt = (k) => { const d = k & 1, q = k >> 1, i = q % 1000, j = (q / 1000) | 0, a = at(i, j), b = d ? at(i, j + 1) : at(i + 1, j), t = a / (a - b || 1e-6); return [X0 + (i + (d ? 0 : t)) * st, Z0 + (j + (d ? t : 0)) * st]; }, link = (a, b) => { for (const [p, q] of [[a, b], [b, a]]) (seg.get(p) || seg.set(p, []).get(p)).push(q); };
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const c = [at(i, j) > 0, at(i + 1, j) > 0, at(i + 1, j + 1) > 0, at(i, j + 1) > 0], E = []; if (c[0] !== c[1]) E.push(key(i, j, 0)); if (c[1] !== c[2]) E.push(key(i + 1, j, 1)); if (c[2] !== c[3]) E.push(key(i, j + 1, 0)); if (c[3] !== c[0]) E.push(key(i, j, 1)); for (let q = 0; q + 1 < E.length; q += 2) link(E[q], E[q + 1]); }
    const out = [], done = new Set(); for (const s of [...seg.keys()].sort((a, b) => seg.get(a).length - seg.get(b).length)) { if (done.has(s)) continue; const l = []; for (let k = s; k !== undefined && !done.has(k); k = seg.get(k).find((q) => !done.has(q))) { done.add(k); l.push(pt(k)); } if (seg.get(s).length > 1) l.push(l[0]); if (l.length > 6) out.push(l); }
    return out;
  }

  /* ------------------------------------------------------------ writing it over the picture */

  build() {
    const pin = (o) => {
      const e = document.createElement('div'); e.className = `pin ${o.kind} ${o.inside ? 'inside' : ''} ${o.danger || o.who?.state === 'rundown' ? 'care' : ''} ${o.stopped || o.caught ? 'gone' : ''}`;
      e.innerHTML = o.kind === 'place' ? `<div class="nm">${this._break(o.name)}${o.sub ? `<small>${o.sub}</small>` : ''}</div>` : o.kind === 'far' || o.kind === 'word' ? `<div class="nm">${o.name}</div>` : o.kind === 'goal' ? '<i></i>' : o.kind === 'person' ? `<div class="who">${o.short ? o.short[0] : '?'}</div>` : o.kind === 'job' ? `<div class="who">${ic(o.icon, 14)}</div>` : '<div class="who"></div>'; this.pins.append(e); o.el = e; return o;
    };
    this.pins.innerHTML = ''; this.words = [...NAMES, ...(this.low ? LOW : [])].map(([name, x, z]) => pin({ kind: 'word', name, x, z, nx: x, nz: z, ny: 0 })); for (const o of this.words) o.el.classList.add('far'); for (const o of this.list) pin(o);
    this.ring = document.createElement('div'); this.ring.className = 'pin ring off'; this.ring.innerHTML = '<i></i>'; const me = (this.meEl = document.createElement('div')); me.className = 'pin me'; me.innerHTML = '<i></i>'; this.pins.append(me, this.ring);
  }
  _break(n) { const l = n.split(' '); return n.length > 13 && l.length > 1 ? `${l.slice(0, -1).join(' ')}<br>${l.at(-1)}` : n; }
  _px(x, y, z, o = {}) { v.set(x, y, z).project(this.eye); o.x = (v.x * 0.5 + 0.5) * this.W; o.y = (0.5 - v.y * 0.5) * this.H; return o; }
  /** Everything to where it is through this camera. Names step aside for each other, and tokens for tokens. */
  layout() {
    const G = this.G, E = this.eye, rem = (this.rem = parseFloat(getComputedStyle(document.documentElement).fontSize)); this.W = innerWidth; this.H = innerHeight; E.aspect = this.W / this.H; this.ui.stage.aim(this.shot(), E); E.updateMatrixWorld(); const near = this.view.s < this.K[0] * 0.8, far = this.view.s > this.K[0] * 1.3, put = (e, x, y) => { e.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; }, show = (o, on) => { if (o.shown !== on) { o.shown = on; o.el.style.visibility = on ? '' : 'hidden'; } };
    // people and jobs: apart, but never far from where they are
    const T = this.list.filter((o) => ['person', 'job', 'goal'].includes(o.kind)), me = this._px(this.me.x, 0.5, this.me.z); for (const o of T) { this._px(o.x, o.y + 0.8, o.z, (o.p = {})); const tiny = far && o.kind === 'person' && !o.goal && !o.jobs.length && !o.danger && o !== this.on; if (o.tiny !== tiny) { o.tiny = tiny; o.el.classList.toggle('tiny', tiny); } o.r = (tiny ? 0.42 : o.inside && !o.jobs?.length ? 0.95 : 1.25) * rem; o.px = o.p.x; o.py = o.p.y; }
    const fixed = { px: me.x, py: me.y, r: 1.3 * rem }; for (let n = 0; n < 30; n++) { let moved = false; for (let i = 0; i < T.length; i++) for (let j = -1; j < i; j++) { const a = T[i], b = j < 0 ? fixed : T[j]; let dx = a.px - b.px, dy = a.py - b.py, d = Math.hypot(dx, dy); const gap = a.r + b.r; if (d >= gap) continue; if (d < 0.1) { dx = Math.cos(i * 2.4); dy = Math.sin(i * 2.4); d = 1; } const m = (gap - Math.min(d, gap)) * (j < 0 ? 1 : 0.5) + 0.1; a.px += dx / d * m; a.py += dy / d * m; if (j >= 0) { b.px -= dx / d * m; b.py -= dy / d * m; } moved = true; } if (!moved) break; }
    const used = [[me.x - fixed.r, me.y - fixed.r, me.x + fixed.r, me.y + fixed.r]]; for (const o of T) { put(o.el, o.px, o.py); show(o, true); const r = o.r * 0.9; used.push([o.px - r, o.py - r, o.px + r, o.py + r]); } put(this.meEl, me.x, me.y);
    // then the names, the ones that matter first; none of them under the words of the page itself
    for (const s of ['h1', '.grey', '#mapSheet', '.fit']) { const b = $(s, this.root).getBoundingClientRect(); used.push([b.left - 4, b.top - 12, b.right + 4, b.bottom + 4]); } { const b = document.querySelector('#satchelTabs').getBoundingClientRect(); used.push([b.left, b.top - 10, b.right, this.H]); used.push([0, 0, 15 * rem, 5 * rem]); }
    const free = (b) => !used.some((q) => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]), rank = (o) => (o === this.on ? 0 : o.sub ? 1 : o.kind === 'place' ? 2 : o.kind === 'far' ? 3 : 4);
    for (const o of [...this.list, ...this.words].filter((q) => ['place', 'far', 'word'].includes(q.kind)).sort((a, b) => rank(a) - rank(b))) {
      const p = this._px(o.nx ?? o.x, o.ny ?? 8, o.nz ?? o.z); if (p.x < -90 || p.x > this.W + 90 || p.y < 0 || p.y > this.H + 20) { show(o, false); o.px = p.x; o.py = p.y; continue; } if (!o.w) { const r = o.el.firstChild.getBoundingClientRect(); o.w = r.width / 2 + 3; o.h = r.height / 2 + 1; } let ok = false; const x = Math.max(o.w + 4, Math.min(this.W - o.w - 4, p.x)), off = Math.abs(x - p.x) > o.w; for (const dy of [0, 1.6, -1.6, 3, -3]) { const y = p.y + dy * rem, b = [x - o.w, y - o.h, x + o.w, y + o.h]; if (off || y < 9.5 * rem && o.kind !== 'place' || !free(b)) continue; used.push(b); put(o.el, x, y); o.px = x; o.py = y; ok = true; break; } if (!ok) { o.px = p.x; o.py = p.y; } show(o, ok);
    }
    for (const o of this.list) if (o.kind === 'spot' || o.kind === 'roof' || o.kind === 'next') { this._px(o.x, o.y + 0.5, o.z, (o.p = {})); o.px = o.p.x; o.py = o.p.y; put(o.el, o.px, o.py); show(o, o === this.on || (near && o.kind !== 'next')); }
    if (this.on && !this.ring.classList.contains('off') && this.on.kind !== 'place') put(this.ring, this.on.px, this.on.py); else { const p = this._px(this.at.x, 0, this.at.z); put(this.ring, p.x, p.y); }
    // the line of ten days from now, and the way to where she is going
    let within = 0; const d = (l, y) => { let s = '', pen = false; for (const [x, z] of l) { w.set(x, y, z).project(E); const X = (w.x * 0.5 + 0.5) * this.W, Y = (0.5 - w.y * 0.5) * this.H, on = X > -60 && X < this.W + 60 && Y > -60 && Y < this.H + 60; if (X > 0 && X < this.W && Y > this.H * 0.02 && Y < this.H) within++; if (on) s += `${pen ? 'L' : 'M'}${X.toFixed(1)} ${Y.toFixed(1)}`; pen = on; } return s; };
    const line = G.still.R > 0.02 ? this.edge.map((l) => d(l, 2)).join('') : ''; this._in = within; $('.edge', this.box).setAttribute('d', line); $('.way', this.box).setAttribute('d', this.way ? d(this.way, 0.2) : '');
    const seen = this._in > 3, g = $('.grey', this.root), t = seen ? 'The Stillness<br>here in 10 days' : `The Stillness<br>${this.next ? `takes ${placed(this.next.name)} ${this.next.days <= 1 ? 'tomorrow' : `in ${this.next.days} days`}` : 'has the rest of it'}`; if (this._g !== t) { this._g = t; g.innerHTML = t; }
  }
  /** The way there, along the streets. */
  route() { const G = this.G, M = this.ui.marker.at ? this.door(this.ui.marker.where) : null, o = this.list.find((q) => q.goal), to = M || (o && { x: o.x, z: o.z }); this.way = null; if (!to) return; const a = new THREE.Vector3(this.me.x, 0, this.me.z), b = new THREE.Vector3(to.x, 0, to.z); let l; try { l = G.world.path(a, b); } catch (e) { l = null; } this.way = [[a.x, a.z], ...(l || [b]).filter((p) => p.x < 400).map((p) => [p.x, p.z])]; }

  /* ------------------------------------------------------------ looking about */

  hold() { const V = this.view, B = BOX, K = this.K; V.s = Math.max(K[1], Math.min(K[2], V.s)); const lx = this.low ? B.x0 : -58; V.x = Math.max(lx, Math.min(B.x1, V.x)); V.z = Math.max(B.z0, Math.min(B.z1, V.z)); }
  /** The spot of ground under a point on the screen. */
  ground(x, y) { v.set((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2, 0.5).unproject(this.eye).sub(this.eye.position); const t = -this.eye.position.y / v.y; return { x: this.eye.position.x + v.x * t, z: this.eye.position.z + v.z * t }; }
  hit(x, y, r = 22) { let b = null, d = r; for (const o of this.list) { if (o.shown === false && o.kind !== 'place') continue; const q = ['place', 'far'].includes(o.kind) ? Math.max(Math.abs(o.px - x) - (o.w || 20), Math.abs(o.py - y) - (o.h || 8), 0) + 6 : Math.hypot(o.px - x, o.py - y); if (q < d) { d = q; b = o; } } return b; }
  near(p, r) { let b = null, d = r; for (const o of this.list) { const q = Math.hypot(o.x - p.x, o.z - p.z) + (o.kind === 'place' || o.kind === 'spot' ? 0.6 : 0); if (q < d) { d = q; b = o; } } return b; }
  go() { this.hold(); this.moved = true; }
  hands() {
    const b = this.box, D = this.drags; b.onpointerdown = (e) => { b.setPointerCapture(e.pointerId); D.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY }); this.far = D.size > 1 ? 99 : 0; this.ring.classList.add('off'); this.vel = null; b.classList.add('drag'); };
    b.onpointermove = (e) => {
      const f = D.get(e.pointerId); if (!f) { if (e.pointerType === 'mouse') { const o = this.hit(e.clientX, e.clientY); b.style.cursor = o ? 'pointer' : ''; } return; } const l = [...D.values()];
      if (D.size === 1) { const a = this.ground(f.x, f.y), c = this.ground(e.clientX, e.clientY); this.far += Math.hypot(e.clientX - f.x, e.clientY - f.y); if (this.far > 6) { this.view.x += a.x - c.x; this.view.z += a.z - c.z; this.vel = [a.x - c.x, a.z - c.z, performance.now()]; this.go(); this.ui.stage.aim(this.shot(), this.eye); } }
      else { const o = l.find((q) => q !== f), was = Math.hypot(f.x - o.x, f.y - o.y), is = Math.hypot(e.clientX - o.x, e.clientY - o.y), mx = (e.clientX + o.x) / 2, my = (e.clientY + o.y) / 2; this.zoomBy(was / Math.max(20, is), mx, my, (f.x + o.x) / 2, (f.y + o.y) / 2); }
      f.x = e.clientX; f.y = e.clientY;
    };
    const up = (e) => { const f = D.get(e.pointerId); D.delete(e.pointerId); if (!D.size) b.classList.remove('drag'); if (f && this.far < 7 && e.type === 'pointerup') { const o = this.hit(e.clientX, e.clientY, e.pointerType === 'mouse' ? 18 : 30), g = this.ground(e.clientX, e.clientY); this.at = o ? { x: o.x, z: o.z } : g; this.pick(o, !o); } else if (this.vel && performance.now() - this.vel[2] > 60) this.vel = null; }; b.onpointerup = up; b.onpointercancel = up;
    b.onwheel = (e) => { e.preventDefault(); this.zoomBy(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.004), e.clientX, e.clientY); };
    this.root.onclick = (e) => { if (e.target.closest('.fit')) this.zoomTo(); const a = e.target.closest('#mapSheet [data-do]'); if (a) this.tie(); };
  }
  zoomBy(k, x = innerWidth / 2, y = innerHeight / 2, x0 = x, y0 = y) { const a = this.ground(x0, y0); this.view.s *= k; this.hold(); this.ui.stage.aim(this.shot(), this.eye); const c = this.ground(x, y); this.view.x += a.x - c.x; this.view.z += a.z - c.z; this.go(); this.ui.stage.aim(this.shot(), this.eye); }
  /** Closer to what is chosen, or all of it. */
  zoomTo() { const V = this.view, K = this.K, all = V.s < K[2] * 0.9; this.G.sound.ui?.('page'); this.glide = all ? { x: this.low ? -28 : 0, z: 0, s: K[2] } : { x: this.at.x, z: this.at.z, s: K[0] * 0.72 }; if (calm()) { Object.assign(V, this.glide); this.glide = null; this.go(); } }
  get zoom() { return this.view.s > this.K[2] * 0.9 ? 1 : 0; }

  pick(o, bare) { this.on = o; this.bare = bare; for (const q of this.list) q.el.classList.toggle('on', q === o); this.ring.classList.toggle('off', !!o && this.G.input.mode !== 'pad'); if (o) this.G.sound.ui?.('move'); this.say(); this.layout(); this.bag.footing(); }
  jump(dx, dy) { const f = this.on ? { px: this.on.px, py: this.on.py } : this._px(this.at.x, 0, this.at.z, {}), X = f.px ?? f.x, Y = f.py ?? f.y; let b = null, s = 1e9; for (const o of this.list) { const x = o.px - X, y = o.py - Y, a = x * dx + y * dy, c = Math.abs(x * dy - y * dx); if (o === this.on || o.kind === 'next' || a < 5 || c > a * 1.6 + 8) continue; const q = a + c * 1.8 + (o.shown ? 0 : 60); if (q < s) { s = q; b = o; } } if (b) { this.at = { x: b.x, z: b.z }; this.pick(b); this.follow(); } }
  /** The picture comes along when the ring nears the side of it. */
  follow() { const p = this._px(this.at.x, 0, this.at.z), mx = this.W * 0.2, t = this.H * 0.2, b = this.H * 0.36, dx = p.x < mx ? p.x - mx : p.x > this.W - mx ? p.x - this.W + mx : 0, dy = p.y < t ? p.y - t : p.y > this.H - b ? p.y - this.H + b : 0; if (!dx && !dy) return; const a = this.ground(this.W / 2, this.H / 2), c = this.ground(this.W / 2 + dx, this.H / 2 + dy); this.view.x += c.x - a.x; this.view.z += c.z - a.z; this.go(); this.ui.stage.aim(this.shot(), this.eye); }

  /** Her thread: tied to what is chosen, or taken off it. */
  tie() {
    const M = this.ui.marker, o = this.on || (this.bare ? null : this.list.find((q) => q.goal)); if (M.at && this.marked(o)) { M.clear(); this.G.sound.ui?.('back'); } else if (o) M.set(o.who ? this.whereIs(o.who) : { x: o.x, z: o.z }, o.kind === 'goal' ? 'Your mark' : o.name, o.who || null); else M.set({ x: this.at.x, z: this.at.z }, 'Your mark');
    this.G.rumble(0.1, 0.25, 60, 'ui'); this.route(); this.say(); this.layout(); this.bag.footing(true);
  }
  marked(o) { const M = this.ui.marker, A = M.at; if (!A) return false; if (o?.who) return A.who === o.who; const p = M.where; return Math.hypot(p.x - (o ? o.x : this.at.x), p.z - (o ? o.z : this.at.z)) < (o ? 0.5 : 2.5); }

  input(I, dt = 1 / 60) {
    const p = I.pressed, d = I.state?.down, cross = d && (d[12] || d[13] || d[14] || d[15]), keys = I.mode === 'keyboard', mx = cross ? 0 : I.move.x, my = cross ? 0 : -I.move.y, m = Math.hypot(mx, my);
    if (m > 0.12 && !(keys && ['left', 'right', 'up', 'down'].some((k) => p.has(k)))) {
      this.ring.classList.remove('off'); const q = this._px(this.at.x, 0, this.at.z, {}), s = this.H * 0.62 * Math.min(0.05, dt) * m, g = this.ground(q.x + mx * s, q.y + my * s); this.at = { x: Math.max(BOX.x0, Math.min(BOX.x1 + 8, g.x)), z: Math.max(BOX.z0 - 14, Math.min(BOX.z1 + 14, g.z)) }; const n = this._px(this.at.x, 0, this.at.z, {}), was = this.on, o = this.hit(n.x, n.y, 2.6 * this.rem); this.rest = 0; if (o !== was) this.pick(o, !o); this.follow(); this.layout();
    } else { if (this.on && !this.ring.classList.contains('off') && (this.rest = (this.rest || 0) + dt) < 0.4) { this.at = { x: this.on.x, z: this.on.z }; } for (const [k, x, y] of [['left', -1, 0], ['right', 1, 0], ['up', 0, -1], ['down', 0, 1]]) if (p.has(k)) { if (cross || keys) { this.ring.classList.remove('off'); this.jump(x, y); } } }
    for (const k of ['left', 'right', 'up', 'down']) p.delete(k); if (I.scroll) this.zoomBy(Math.exp(Math.max(-40, Math.min(40, I.scroll)) * 0.006));
    if (p.has('interact')) { this.tie(); p.delete('interact'); } if (p.has('alt2')) this.zoomTo();
    if (p.has('alt1') && this.goals.length) { this.today = (this.today + 1) % this.goals.length; const o = this.goals[this.today]; this.at = { x: o.x, z: o.z }; this.pick(o); this.follow(); }
    return true;
  }
  foot() { const o = this.on, any = o || this.bare || this.goals?.some((q) => q.goal), t = this.marked(o || (this.bare ? null : this.list.find((q) => q.goal))); return [...(any ? [['confirm', t ? 'Stop guiding me' : 'Guide me']] : []), ...(this.goals?.length ? [['alt1', 'Today’s places']] : []), ['alt2', this.zoom ? 'Closer' : 'The whole city']]; }
  /** Something has been drawn: the camera glides, or runs on after a finger; then the picture is taken again. */
  update(dt) {
    if (!this.root) return; const V = this.view, g = this.glide; if (g) { const k = Math.min(1, dt * 9); for (const q of ['x', 'z', 's']) V[q] += (g[q] - V[q]) * k; if (Math.abs(V.s - g.s) < 0.006 && Math.hypot(V.x - g.x, V.z - g.z) < 0.15) { Object.assign(V, g); this.glide = null; } this.go(); }
    if (this.vel && !this.drags.size) { V.x += this.vel[0]; V.z += this.vel[1]; this.vel[0] *= 0.9; this.vel[1] *= 0.9; if (Math.hypot(this.vel[0], this.vel[1]) < 0.03) this.vel = null; this.go(); }
    if (this.stage !== this.ui.stage.on) { this.stage = this.ui.stage.on; return; }
    if (this.moved && this.ui.stage.on) { this.moved = false; if (this.first) { this.layout(); this.ui.stage.move(this.shot()); } this.first = true; }
  }

  /* ------------------------------------------------------------ what it is */

  _far(p) { const G = this.G, d = G.gap ? G.gap(G.player.pos, new THREE.Vector3(p.x, 0, p.z)) : Math.hypot(p.x - this.me.x, p.z - this.me.z); return d > 3 ? `${Math.round(d)} m. ` : ''; }
  say() {
    const el = this.sheet, G = this.G, o = this.on || (this.bare ? null : this.list.find((q) => q.goal)); if (!el) return; let t, s = '', can = true, care = '';
    if (!o) { const free = this.bare; t = free ? 'Just there' : 'The day is yours'; s = free ? `${this._far(this.at)}Nothing in particular. You can still be shown the way.` : 'Touch a place, or somebody.'; can = free; if (G.input.mode !== 'touch' && !free) s = 'Choose a place, or somebody.'; }
    else if (o.who && !(o.goal && !this.on)) { const c = o.who, k = G.campaign.key(c), side = c.trust >= 2 && G.day >= 14 ? sideOf(k) : null; t = o.name; care = o.danger ? `${o.danger.until > G.day ? `In danger, until day ${o.danger.until}. ` : 'In danger tonight. '}` : ''; s = `${o.caught ? 'Caught in the Stillness.' : o.stopped ? 'Stopped.' : c.state === 'rundown' ? 'Run down. Go now.' : o.inside ? `Indoors${c.home && c.pos.x < 400 ? `, at ${c.home.name}` : ''}.` : `${this._far(o)}${cap(describe(c.act || parseActivity('wander')))}.`}${o.jobs.length ? ` You have ${o.jobs.map((j) => j.item).join(', ')} for them.` : o.offer ? ' They’ve something for you to carry.' : side && !care ? ` With ${SIDE_NAME[side]}.` : ''}`; }
    else if (o.goal) { t = this.goal.short; const l = plain(this.goal.line); s = `${this._far(o)}${this.goal.when ? `${cap(this.goal.when)}. ` : ''}${((s) => (s.length > 78 || s.toLowerCase().replace(/\.$/, '') === t.toLowerCase() ? '' : s))(this.bag.pages.tasks.rest(l, t))}`; }
    else if (o.kind === 'place') { const live = G.citizens.filter((c) => c.home === o.house && c.trust && !c.stopped).map(first); t = o.name; s = `${o.still ? 'Gone grey. ' : this._far(o)}${live.length ? `${live.join(', ').replace(/, ([^,]*)$/, ' and $1')} live${live.length === 1 ? 's' : ''} here.` : o.note ? `${cap(o.note)}.` : 'You don’t know anybody here yet.'}`; }
    else { t = cap(o.name); s = o.kind === 'far' ? (o.still ? 'It has stopped. You can see it from the roofs.' : 'Too far to walk. You can hear it, some mornings.') : `${this._far(o)}${o.note || ''}`; can = o.kind !== 'far'; }
    const on = this.marked(o); el.innerHTML = `<div><h3>${t}</h3><p class="dim">${care ? `<b class="care">${care}</b>` : ''}${s || '&nbsp;'}</p></div>${can ? `<button type="button" class="pill ${on ? 'line' : ''}" data-do="tie" data-skip>${on ? 'Stop' : 'Guide me'}</button>` : ''}`; this.root.style.setProperty('--sheet', `${el.offsetHeight}px`);
  }
}
