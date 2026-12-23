/**
 * The map, unfolded in the satchel. The stick moves a brass ring over it, which settles on whatever is near; A ties her
 * thread there. The margin says what the ring is on, what today wants, and what the Stillness wants next.
 *
 * map.js draws the paper and the grey. Everything here is written over them in screen size: names, tokens, the ring.
 */
import { drawBase, Grey, X0, X1, Z0, Z1, PX, SERIF, LANDMARKS } from './map.js';
import { iconCanvas, iconURL } from './icons.js';
import { calm } from './prefs.js';
import { describe, parseActivity } from '../schedule.js';
import { SIDE_NAME, sideOf } from '../sides/nodes.js';
const $ = (s, r) => r.querySelector(s), first = (c) => c.name.split(' ')[0], cap = (t) => t[0].toUpperCase() + t.slice(1), plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const SANS = '"Alegreya Sans","Avenir Next","Segoe UI",system-ui,sans-serif';
/** What a place is for, in her own hand. */
const NOTES = {
  'Rookery Row': 'home, top of the stairs', 'Gearwright Hall': 'Brann’s bench', 'Tallow House': '', 'The Slack Spring': 'soup, and a cellar', 'Weller House': '', 'The Mender': 'knock twice', 'Clockmaker Court': '', 'Hall of Records': 'queue inside', 'Lantern House': '', 'Watch House': 'wipe your feet', Copperleaf: 'mind the step', 'Sundial House': '',
};
const SPOTS = [['the public crank', [4.05, 0.9]], ['the stools', [-4.2, 3.6]]];

export class MapPage {
  constructor(game, satchel) { this.G = game; this.bag = satchel; this.at = null; this.zoom = 0; this.k = 0; this.c = { x: 0, z: 0 }; this.faces = new Map(); }
  html() { return '<div class="sheetmap"><canvas id="mapView"></canvas></div><aside class="margin"><div id="mapOn"></div><div id="mapDay"></div></aside>'; }

  mount(root) {
    const G = this.G; this.root = root; this.cv = $('#mapView', root); this.g = this.cv.getContext('2d'); const low = !!G.low?.open || !!G.low?.joined || G.player.pos.x < -56 && G.player.pos.x > -200;
    if (!this.base || this.low !== low) { this.base = drawBase(G.world, low); this.low = low; } this.grey ||= new Grey(G.still.field);
    const me = this.me = this.door(G.player.pos), go = this.goto; this.goto = null; this.t = calm() ? 9 : 0; this.items(); this.zoom = 0; this.today = -1;
    this.at = go ? { x: go.x, z: go.z } : { x: me.x, z: me.z }; this.on = null; this.fit(); this.k = this.K[0]; this.snapTo(this.at, 3); this.centre(true);
    this.cv.onpointermove = (e) => { const p = this.point(e); if (this.drag) { this.drag.m += Math.abs(e.movementX) + Math.abs(e.movementY); this.c.x -= e.movementX / this.k * this.dpr; this.c.z -= e.movementY / this.k * this.dpr; this.hold(); this.dirty = true; } else { this.at = p; this.on = this.near(p, 26 * this.u / this.k); this.say(); this.dirty = true; } };
    this.cv.onpointerdown = (e) => { this.drag = { m: 0 }; this.cv.setPointerCapture(e.pointerId); }; this.cv.onpointerup = (e) => { const d = this.drag; this.drag = null; if (d && d.m < 6) { this.at = this.point(e); this.on = this.near(this.at, 30 * this.u / this.k); this.say(); this.tie(); } }; this.cv.onwheel = (e) => { e.preventDefault(); this.zoomTo(e.deltaY > 0 ? 1 : 0); };
    this.ro = new ResizeObserver(() => { this.fit(); this.k = this.K[this.zoom]; this.centre(true); this.draw(); }); this.ro.observe(this.cv.parentElement); this.day(); this.say(); this.dirty = true;
  }
  unmount() { this.ro?.disconnect(); this.root = null; }

  /* ------------------------------------------------------------ where things are */

  /** Indoors is somewhere else entirely; on paper it is behind its door. */
  door(p) { if (!(p.x > 400)) return p; const r = this.G.rooms.of(p), h = r?.space.house; return h?.door?.outside || h?.pos || this.G.home.door.outside; }
  whereIs(c) { return this.door(this.G.campaign.whereabouts(c)); }
  items() {
    const G = this.G, C = G.campaign, J = G.courier, L = this.list = [], add = (o) => { const p = this.door(o.pos); o.x = p.x; o.z = p.z; L.push(o); return o; }, danger = Object.fromEntries(this.bag.ui.dangers().map((d) => [d.k, d]));
    for (const b of G.world.buildings) if (b.name) { const d = b.door.outside, l = Math.hypot(d.x, d.z) || 1; add({ kind: 'place', id: b.name, pos: d, name: b === G.home ? 'Rookery Row' : b.name, lx: d.x * (1 + 6 / l), lz: d.z * (1 + 6 / l), still: G.still.taken(`house:${b.name}`), house: b, note: b === G.home ? NOTES[b.name] : NOTES[b.name] }); }
    if (this.low) for (const b of Object.values(G.world.quarter.homes || {})) if (b.door) { const d = b.door.outside; add({ kind: 'place', id: b.name, pos: d, name: b.name, lx: d.x, lz: d.z - 5, house: b, still: G.still.at(d) > 0.5 }); }
    add({ kind: 'spot', id: 'heart', pos: { x: 0, z: 0 }, name: 'the Heartwell', note: `${Math.round(G.reserveNow() * 100)} days of wind left` }); add({ kind: 'spot', id: 'board', pos: G.world.noticeBoard.pos, name: 'the notice board' });
    for (const [n, [x, z]] of SPOTS) add({ kind: 'spot', id: n, pos: { x, z }, name: n }); if (G.quest.stage >= 3) add({ kind: 'spot', id: 'winder', pos: G.world.winder.stand, name: 'the hand-winder', note: 'Brann’s, and ours' });
    if (G.still) for (const k in LANDMARKS) { const [x, z] = LANDMARKS[k], p = G.still.by[k]; add({ kind: 'far', id: k, pos: { x, z }, name: p?.name || k, still: G.still.taken(k) }); }
    const plates = G.high?.S?.plates || []; for (const i of plates) { const q = G.high.plates[i]; add({ kind: 'roof', id: `roof${i}`, pos: q.pos, name: `The roof of ${q.name}`.replace('of The Watch', 'of the Watch').replace('roof of The leads', 'leads').replace('The roof of Canal row', 'The roofs on Canal row'), note: 'You’ve been up here. The plate’s wound.', icon: 'cog' }); }
    if (J.table().length) add({ kind: 'job', id: 'table', pos: G.home.door.outside, name: 'Your sorting table', note: `${plural(J.table().length, 'thing')} still to go out`, icon: 'offer' });
    const goal = this.bag.ui.hud.goals.now || this.bag.ui.hud.goals.main || this.bag.ui.hud.goals.guide, gp = goal && this.bag.ui.hud._where(goal.pos), who = goal && goal.pos && !Array.isArray(goal.pos) && goal.pos.dna ? goal.pos : null;
    for (const c of G.citizens) {
      const jobs = J.carrying().filter((j) => j.to === c.dna.id && !j.anon), k = C.key(c), d = danger[k]; if (!c.trust && !jobs.length && who !== c && !d) continue; const caught = G.still.people.S.caught?.find((e) => e.k === k);
      const p = caught ? { x: caught.x, z: caught.z } : this.whereIs(c), known = c.trust || jobs.length || d || caught || who === c || G.loop?.knowsName?.(c); L.push({ kind: 'person', id: c.dna.id, who: c, x: p.x, z: p.z, name: known ? c.name : 'Somebody you haven’t met', short: known ? first(c) : '', jobs, danger: d, caught, stopped: c.stopped, inside: !c.awake || c.state === 'inside' || c.pos.x > 400, offer: !!J.offerFrom(c), goal: who === c });
    }
    for (const j of J.carrying()) if (!j.anon) { const c = J.byId(j.to); if (J.through(j) || c.stopped) { const p = this.door(J.whereTo(j)), line = `${cap(j.item)}, ${c.stopped ? 'to be left for' : 'for'} ${c.name}`, same = L.find((o) => o.kind === 'job' && o.post && Math.hypot(o.x - p.x, o.z - p.z) < 0.5); if (same) { same.post.push(line); same.name = `${same.post.length} things for the door`; same.note = `${same.post.join('. ')}.`; } else L.push({ kind: 'job', id: j.id, x: p.x, z: p.z, name: cap(j.item), note: `${c.stopped ? 'To be left for' : 'Through the door, for'} ${c.name}.`, icon: 'offer', post: [line] }); } }
    if (gp && !who) { const p = this.door(gp); L.push({ kind: 'goal', id: 'goal', x: p.x, z: p.z, name: goal.line, icon: 'goal', goal: true }); }
    const n = G.still.next(); if (n) L.push({ kind: 'next', id: 'next', x: n.pos.x, z: n.pos.z, name: cap(n.name), note: `The Stillness takes it ${n.days <= 1 ? 'tomorrow' : `in ${n.days} days`}, unless somebody winds.`, icon: 'still', days: n.days });
    // nobody stands on anybody else, on paper
    const T = L.filter((o) => ['person', 'job', 'goal', 'next', 'roof'].includes(o.kind)); for (const o of T) { o.px = o.x; o.pz = o.z; } const gap = 3.1;
    for (let n = 0; n < 40; n++) { let moved = false; for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const a = T[i], b = T[j]; let dx = b.px - a.px, dz = b.pz - a.pz, d = Math.hypot(dx, dz); if (d >= gap) continue; if (d < 0.01) { dx = Math.cos(i * 2.4 + j); dz = Math.sin(i * 2.4 + j); d = 1; } const m = (gap - Math.min(d, gap)) / 2 + 0.02; a.px -= dx / d * m; a.pz -= dz / d * m; b.px += dx / d * m; b.pz += dz / d * m; moved = true; } if (!moved) break; }
    for (const o of L) { o.px ??= o.x; o.pz ??= o.z; }
    this.goals = [L.find((o) => o.goal), ...L.filter((o) => (o.jobs?.length || (o.kind === 'job' && o.id !== 'table')) && !o.goal), ...L.filter((o) => o.id === 'table'), ...L.filter((o) => (o.danger || o.caught) && !o.goal && !o.jobs?.length)].filter(Boolean);
  }

  /* ------------------------------------------------------------ looking about */

  fit() {
    const b = this.cv.parentElement, d = (this.dpr = Math.min(2.5, devicePixelRatio || 1)), w = Math.round(b.clientWidth * d), h = Math.round(b.clientHeight * d); if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; }
    this.u = parseFloat(getComputedStyle(document.documentElement).fontSize) / 20 * d; const all = Math.min(w / (X1 - X0), h / (Z1 - Z0)) * 0.985; this.K = [Math.max(all * 1.25, (h / 72) * Math.max(1, Math.min(1.6, (this.u * 24 / h) / 0.0277))), all]; // pixels to the metre: the quarter she is in, and everything
  }
  hold() { const w = this.cv.width / this.k / 2, h = this.cv.height / this.k / 2, q = (v, a, b) => (a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v))); this.c.x = q(this.c.x, X0 + w, X1 - w); this.c.z = q(this.c.z, Z0 + h, Z1 - h); }
  centre(now) {
    const w = this.cv.width / this.k / 2, h = this.cv.height / this.k / 2; if (now) { const p = this.at, plaza = Math.hypot(p.x, p.z) < 22; this.c.x = plaza && !this.zoom ? p.x * 0.25 : p.x; this.c.z = plaza && !this.zoom ? p.z * 0.25 : p.z; this.hold(); return; }
    const ix = w * 0.62, iz = h * 0.56, x = Math.max(this.at.x - ix, Math.min(this.at.x + ix, this.c.x)), z = Math.max(this.at.z - iz, Math.min(this.at.z + iz, this.c.z)); this.c.x += (x - this.c.x) * 0.25; this.c.z += (z - this.c.z) * 0.25; this.hold();
  }
  zoomTo(z) { if (this.zoom === z) return; this.zoom = z; this.G.sound.ui?.('page'); this.dirty = true; if (z === 0) { this.c.x = this.at.x; this.c.z = this.at.z; } }
  point(e) { const r = this.cv.getBoundingClientRect(); return { x: ((e.clientX - r.left) * this.dpr - this.cv.width / 2) / this.k + this.c.x, z: ((e.clientY - r.top) * this.dpr - this.cv.height / 2) / this.k + this.c.z }; }
  near(p, r) { let b = null, d = r; for (const o of this.list) { const big = o.kind === 'far' ? 6 : o.kind === 'place' ? 0.8 : 0; const q = Math.min(Math.hypot(o.px - p.x, o.pz - p.z), o.lx !== undefined ? Math.hypot(o.lx - p.x, o.lz - p.z) - 1.5 : 1e9) - big + (o.kind === 'place' || o.kind === 'spot' ? 0.6 : 0); if (q < d) { d = q; b = o; } } return b; }
  snapTo(p, r = 1e9) { const o = this.near(p, r); if (o) { this.on = o; this.at = { x: o.px, z: o.pz }; } this.say?.(); return o; }
  jump(dx, dz) { let b = null, s = 1e9; for (const o of this.list) { const x = o.px - this.at.x, z = o.pz - this.at.z, a = x * dx + z * dz, c = Math.abs(x * dz - z * dx); if (a < 0.6 || c > a * 1.6 + 1) continue; const q = a + c * 1.8; if (q < s) { s = q; b = o; } } if (b) { this.on = b; this.at = { x: b.px, z: b.pz }; this.G.sound.ui?.('move'); this.say(); this.dirty = true; } }
  /** Her thread: tied to what the ring is on, or taken off it. */
  tie() {
    const M = this.bag.ui.marker, o = this.on; if (M.at && this.marked(o)) { M.clear(); this.G.sound.ui?.('back'); } else if (o) M.set(o.who ? this.whereIs(o.who) : { x: o.x, z: o.z }, o.kind === 'goal' ? 'Your mark' : o.name, o.who || null); else M.set({ x: this.at.x, z: this.at.z }, 'Your mark');
    this.G.rumble(0.1, 0.25, 60, 'ui'); this.say(); this.day(); this.dirty = true;
  }
  marked(o) { const M = this.bag.ui.marker, A = M.at; if (!A) return false; if (o?.who) return A.who === o.who; const p = M.where; return Math.hypot(p.x - (o ? o.x : this.at.x), p.z - (o ? o.z : this.at.z)) < (o ? 0.5 : 2.5); }

  input(I, dt = 1 / 60) {
    const M = $('#mapDay', this.root); if (I.scroll) M.scrollTop += I.scroll; const p = I.pressed, d = I.state?.down, padCross = d && (d[12] || d[13] || d[14] || d[15]); let mx = 0, mz = 0; if (!padCross) { mx = I.move.x; mz = -I.move.y; }
    if (Math.hypot(mx, mz) > 0.12) { const v = Math.hypot(mx, mz), s = (this.zoom ? 62 : 24) * Math.min(0.05, dt); this.at = { x: Math.max(X0 + 2, Math.min(X1 - 2, this.at.x + mx * v * s)), z: Math.max(Z0 + 2, Math.min(Z1 - 2, this.at.z + mz * v * s)) }; const was = this.on; this.on = this.near(this.at, 30 * this.u / this.k); if (this.on !== was) { if (this.on) this.G.sound.ui?.('move'); this.say(); } this.moving = 0; this.dirty = true; }
    else { if ((this.moving = (this.moving || 0) + dt) < 0.4 && this.on) { this.at.x += (this.on.px - this.at.x) * 0.3; this.at.z += (this.on.pz - this.at.z) * 0.3; this.dirty = true; } if (padCross) for (const [k, x, z] of [['left', -1, 0], ['right', 1, 0], ['up', 0, -1], ['down', 0, 1]]) if (p.has(k)) this.jump(x, z); }
    for (const k of ['left', 'right', 'up', 'down']) p.delete(k);
    if (p.has('interact')) this.tie(); if (p.has('alt2')) this.zoomTo(1 - this.zoom);
    if (p.has('alt1') && this.goals.length) { this.today = (this.today + 1) % this.goals.length; const o = this.goals[this.today]; this.on = o; this.at = { x: o.px, z: o.pz }; this.G.sound.ui?.('move'); this.say(); this.dirty = true; }
    return true;
  }
  foot() { const t = this.marked(this.on); return [['confirm', t ? 'Take the thread off' : 'Tie a thread here'], ...(this.goals?.length ? [['alt1', 'Today’s places']] : []), ['alt2', this.zoom ? 'Closer' : 'The whole city'], ...(this.more ? [['scroll', 'Read on']] : [])]; }

  /* ------------------------------------------------------------ the margin */

  /** What the ring is on. */
  say() {
    const el = this.root && $('#mapOn', this.root); if (!el) return; const o = this.on, G = this.G; let h;
    if (!o && Math.hypot(this.at.x - this.me.x, this.at.z - this.me.z) < 2) { const b = this.list.filter((q) => q.kind === 'place' || q.kind === 'spot').map((q) => [Math.hypot(q.x - this.me.x, q.z - this.me.z), q]).sort((a, c) => a[0] - c[0])[0]; h = `<h3>You’re here</h3><p>${G.room ? `Indoors, at ${b[1].name}.` : `Not far from ${b[1].name}.`} The ring moves; what it’s on is written here.</p>`; }
    else if (!o) h = '<h3>Nothing marked here</h3><p>A thread can be tied anywhere. It shows the way until you get there.</p>';
    else if (o.who) {
      const c = o.who, k = G.campaign.key(c), side = c.trust >= 2 && G.day >= 14 ? sideOf(k) : null, f = this.bag.ui.journal._face(c);
      h = `<header>${f}<div><h3>${o.name}</h3><p>${o.caught ? 'Caught in the Stillness' : o.stopped ? 'Stopped' : o.inside ? `Indoors, ${c.home && c.pos.x < 400 ? c.home.name : 'out of the weather'}` : c.state === 'rundown' ? 'Run down. Go now.' : cap(describe(c.act || parseActivity('wander')))}${side ? ` · with ${SIDE_NAME[side]}` : ''}</p></div></header>${o.danger ? `<p class="bad"><b>In danger${o.danger.until > G.day ? `, before day ${o.danger.until + 1}` : ', tonight'}.</b> ${o.danger.text}</p>` : ''}${o.jobs.length ? `<p>You have ${o.jobs.map((j) => `<b>${j.item}</b>${G.courier.state(j) ? ` (${G.courier.state(j)})` : ''}`).join(', ')} for them.</p>` : ''}${o.offer ? '<p>They’ve something for you to carry.</p>' : ''}`;
    } else if (o.kind === 'place') { const live = G.citizens.filter((c) => c.home === o.house && c.trust && !c.stopped).map(first); h = `<h3>${o.name}</h3><p>${o.still ? 'Gone grey. ' : ''}${live.length ? `${live.join(', ').replace(/, ([^,]*)$/, ' and $1')} live${live.length === 1 ? 's' : ''} here.` : o.note ? cap(o.note) + '.' : 'You don’t know anybody here yet.'}</p>`; }
    else h = `<h3>${o.kind === 'goal' ? 'Today' : cap(o.name)}</h3><p>${o.kind === 'goal' ? o.name : o.kind === 'far' ? (o.still ? 'It has stopped. You can see it from the roofs.' : 'Too far to walk. You can hear it from here, some mornings.') : o.note || ''}</p>`;
    el.innerHTML = h;
  }
  /** Today, and the other thing. */
  day() {
    const el = $('#mapDay', this.root), G = this.G, S = G.still, n = S.next(), hud = this.bag.ui.hud, goal = (hud.goals.now || hud.goals.main || hud.goals.guide)?.line, bag = G.courier.carrying(), R = G.reserveNow(), M = this.bag.ui.marker.at, W = G.world;
    const next = G.day >= 90 ? null : Math.ceil((G.day + (G.day % 10 === 0 && G.hour >= 12.5 ? 1 : 0)) / 10) * 10, gone = [...S.took].map((id) => S.by[id]?.name).filter(Boolean), row = (ic, t) => `<li><i class="ic" style="background-image:url(${iconURL(ic)})"></i><span>${t}</span></li>`;
    const danger = this.list.filter((o) => o.danger || o.caught);
    el.innerHTML = `<h4>Today</h4><ul>${goal ? row('goal', goal) : row('goal', 'The day is yours.')}${bag.length ? row('deliver', `${plural(bag.length, 'thing')} in the bag`) : ''}${danger.slice(0, 2).map((o) => row(o.caught ? 'still' : 'key', `${o.name}, ${o.caught ? 'in the grey' : 'in danger'}`)).join('')}${M ? row('mark', M.label === 'Your mark' ? 'Your thread is tied' : `Your thread: ${M.label}`) : ''}</ul>
<h4 class="cold">The Stillness</h4><ul>${n ? row('still', `Wants <b>${n.name}</b>, ${n.days <= 1 ? 'by tomorrow' : `in ${n.days} days`}`) : row('still', 'It has everything but this.')}</ul><p class="small">${gone.length ? `It has ${plural(gone.length, 'place')}. Last, ${gone[gone.length - 1]}. ` : 'It hasn’t come in yet. '}The broken line is ten days from now, if nobody winds.${next ? ` ${next === G.day ? 'The winding is today, at noon.' : `The next winding is on day ${next}, at noon.`}` : ''}${W.lampsOut ? ` ${W.lampsOut} of ${W.lamps.length} lamps are out.` : ''} Your spring winds to ${Math.round(G.player.cap(R) * 100)}% now.</p>`; this.more = el.scrollHeight > el.clientHeight + 8;
  }

  /* ------------------------------------------------------------ drawing */

  update(dt) {
    if (!this.root) return; const was = [this.k, this.c.x, this.c.z]; this.t += dt; const k = this.K[this.zoom]; if (Math.abs(this.k - k) > 0.002) this.k += (k - this.k) * (calm() ? 1 : Math.min(1, dt * 9)); if (!this.drag) this.centre();
    if (this.t < 1.7 || Math.abs(was[0] - this.k) + Math.abs(was[1] - this.c.x) + Math.abs(was[2] - this.c.z) > 0.004) this.dirty = true;
    if (this.dirty) { this.dirty = false; this.draw(); }
  }
  face(c) { const f = this.bag.ui.journal.faces[c.dna.id]; if (!f || !c.trust) return null; let im = this.faces.get(f); if (!im) { im = new Image(); im.onload = () => { this.dirty = true; }; im.src = f; this.faces.set(f, im); } return im.complete && im.naturalWidth ? im : null; }
  draw() {
    const g = this.g, w = this.cv.width, h = this.cv.height, k = this.k, u = this.u, G = this.G, S = G.still, X = (x) => (x - this.c.x) * k + w / 2, Z = (z) => (z - this.c.z) * k + h / 2, near = k > this.K[1] * 1.12 || this.zoom === 0, s = k / PX;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.fillStyle = '#2f1c10'; g.fillRect(0, 0, w, h); g.save(); g.shadowColor = '#000c'; g.shadowBlur = 24 * u; g.shadowOffsetY = 8 * u; g.fillStyle = '#ecdfc1'; g.fillRect(X(X0), Z(Z0), this.base.width * s, this.base.height * s); g.restore(); g.drawImage(this.base, X(X0), Z(Z0), this.base.width * s, this.base.height * s);
    // it comes in over the paper as the map is opened, from where it was to where it is
    const e = S.true, q = Math.min(1, this.t / 1.5), ease = 1 - (1 - q) ** 3, from = Math.min(118, e + 16), now = Math.round((from + (e - from) * ease) * 5) / 5, soon = q < 1 ? null : S.edge(Math.max(0, S.R - 0.1)), grey = this.grey.draw(q < 1 ? now : e, soon);
    g.globalAlpha = 0.88; g.drawImage(grey, X(X0), Z(Z0), this.base.width * s, this.base.height * s); g.globalAlpha = 1;
    g.textBaseline = 'middle'; g.textAlign = 'center'; g.lineJoin = 'round'; const fs = 24 * u, used = [];
    const write = (t, x, y, { font = `600 ${fs}px ${SERIF}`, fill = '#35241a', back = '#f3e8cdd8', key = true, force = false } = {}) => { g.font = font; const m = parseFloat(font.match(/(\d+(\.\d+)?)px/)[1]), tw = g.measureText(t).width; if (x > 0 && x < w) x = Math.max(tw / 2 + 10 * u, Math.min(w - tw / 2 - 10 * u, x)); const b = [x - tw / 2 - 5 * u, y - m * 0.62, x + tw / 2 + 5 * u, y + m * 0.62]; if (b[2] < 0 || b[0] > w || b[3] < 0 || b[1] > h) return false; if (key && !force && used.some((q) => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1])) return false; used.push(b); g.strokeStyle = back; g.lineWidth = 6 * u; g.strokeText(t, x, y); g.fillStyle = fill; g.fillText(t, x, y); return true; };
    // room for the tokens first, so that no name is written under one
    const R = 23 * u, tok = this.list.filter((o) => ['person', 'job', 'goal', 'next', 'roof'].includes(o.kind)); for (const o of tok) if (near || o.goal || o.kind === 'next' || o.danger) { const r = (o === this.on ? 1.16 : o.goal ? 1.08 : o.kind === 'roof' ? 0.62 : o.inside && !o.jobs?.length ? 0.72 : 0.92) * R; o.r = r; used.push([X(o.px) - r, Z(o.pz) - r, X(o.px) + r, Z(o.pz) + r]); }
    const mx = X(this.me.x), mz = Z(this.me.z); used.push([mx - R, mz - R, mx + R, mz + R]);
    // names of places
    const box = (ls, x, y, m, f) => { g.font = f; const tw = Math.max(...ls.map((l) => g.measureText(l).width)); return [x - tw / 2 - 4 * u, y - (ls.length * m) / 2, x + tw / 2 + 4 * u, y + (ls.length * m) / 2]; }, free = (b) => !used.some((q) => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]);
    if (near) for (const o of this.list) if (o.kind === 'place') {
      const w2 = o.name.split(' '), t = o.name.length < 12 || w2.length < 2 || w2[0] === 'The' ? [o.name] : w2.length > 2 ? [w2.slice(0, -1).join(' '), w2[w2.length - 1]] : w2, m = fs * 0.98, f = `600 ${m}px ${SERIF}`, l = Math.hypot(o.lx, o.lz) || 1, ux = o.lx / l, uz = o.lz / l, col = o.still ? '#2c2f33' : o.house === G.home ? '#8c2f1c' : '#35241a', bk = o.still ? '#b9bcbfd8' : '#f3e8cde0'; let at = null;
      for (const d of [0, 1.3, 2.6, -1]) { const x = X(o.lx + ux * d), y = Z(o.lz + uz * d); if (free(box(t, x, y, m, f))) { at = [x, y]; break; } } if (!at) at = [X(o.lx + ux * 1.3), Z(o.lz + uz * 1.3)];
      t.forEach((q, i) => write(q, at[0], at[1] + (i - (t.length - 1) / 2) * m, { font: f, fill: col, back: bk, force: true })); if (o.note && !(this.on && this.zoom)) write(o.note, at[0], at[1] + fs * (0.5 + t.length * 0.5), { font: `italic 500 ${fs * 0.92}px ${SERIF}`, fill: '#7a3a28' });
    }
    if (near) { const it = `italic 500 ${fs}px ${SERIF}`; for (const [t, x, z] of [['the north street', 0, -25], ['the south street', 0, 25.500], ['barricade. shut', 0, -45.500], ['Eastgate', 44, -6.500], ['the Exchange', 0, 46]]) write(t, X(x), Z(z), { font: it, fill: S.at({ x, z }) > 0.5 ? '#303338' : '#6b4a2a' }); if (this.low) for (const [t, x, z] of [['the Low Water', -80, -12.800], ['the Fish Quay', -79, -3.800], ['the basin', -78, 8], ['the lock', -63.500, 16.600], ['Thole’s foundry', -97, 9]]) write(t, X(x), Z(z), { font: it, fill: '#6b4a2a' }); }
    if (!this.low) ['over the canal:', 'not on my round, yet'].forEach((t, i) => write(t, X(-83), Z(3) + i * fs * 1.1, { font: `italic 500 ${fs}px ${SERIF}`, fill: '#6b4a2a', force: i > 0 }));
    { g.save(); g.translate(X(-51.4), Z(near ? -20 : -42)); g.rotate(-Math.PI / 2); g.font = `italic 500 ${fs * 1.1}px ${SERIF}`; g.fillStyle = '#e9efe6'; g.strokeStyle = '#41605f'; g.lineWidth = 4 * u; g.strokeText('the canal', 0, 0); g.fillText('the canal', 0, 0); g.restore(); }
    for (const o of this.list) if (o.kind === 'far') write(o.name, X(o.x), Z(o.z) + 62 * 1.35 * s + fs * 0.3, { font: `italic 500 ${fs}px ${SERIF}`, fill: o.still ? '#33363a' : '#4a3422', back: o.still ? '#aeb1b4d0' : '#f3e8cdd8' });
    if (soon !== null && S.R > 0.02) { this._s = this._sk === soon ? this._s : ((this._sk = soon), this.grey.spot(soon, 26, 40)); if (this._s) write('in ten days', X(this._s[0]), Z(this._s[1]), { font: `italic 600 ${fs}px ${SERIF}`, fill: '#8c2f1c' }); }
    // tokens
    const M = this.bag.ui.marker, disc = (x, y, r, fill, line, lw) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = fill; g.fill(); if (line) { g.strokeStyle = line; g.lineWidth = lw; g.stroke(); } };
    for (const o of tok.sort((a, b) => (a === this.on) - (b === this.on) || !!a.goal - !!b.goal || a.pz - b.pz)) {
      if (!o.r || !(near || o.goal || o.kind === 'next' || o.danger)) continue; const x = X(o.px), y = Z(o.pz), r = o.r; if (x < -r || y < -r || x > w + r || y > h + r) continue;
      g.globalAlpha = 0.3; disc(x + 2 * u, y + 4 * u, r, '#2a1408'); g.globalAlpha = 1;
      if (o.kind === 'person') {
        const im = this.face(o.who), grey = o.stopped || o.caught, rim = o.danger || o.who.state === 'rundown' ? '#b03a20' : grey ? '#6d7277' : o.goal || o.jobs.length ? '#e0a63f' : '#8a6433'; disc(x, y, r, rim); disc(x, y, r - 3.2 * u, grey ? '#c5c8ca' : '#efe0bd'); if (im) { g.save(); g.beginPath(); g.arc(x, y, r - 3.2 * u, 0, 7); g.clip(); if (grey) g.filter = 'grayscale(1)'; g.drawImage(im, x - r, y - r * 1.1, r * 2, r * 2.42); g.restore(); } else { g.fillStyle = grey ? '#55595e' : '#5d4427'; g.font = `600 ${r * 1.15}px ${SERIF}`; g.fillText(o.short ? o.short[0] : '?', x, y + r * 0.06); }
        if (o.inside && !grey) { g.strokeStyle = '#5d4427'; g.lineWidth = 2 * u; g.beginPath(); g.moveTo(x - r * 0.75, y + r * 1.02); g.lineTo(x + r * 0.75, y + r * 1.02); g.stroke(); }
        if (o.jobs.length || o.offer || o.goal) { const q = r * 0.62; g.drawImage(iconCanvas(o.goal ? 'goal' : o.jobs.length ? 'deliver' : 'offer'), x + r * 0.35, y - r * 1.25, q * 2, q * 2); }
      } else { g.drawImage(iconCanvas(o.icon), x - r * 1.15, y - r * 1.15, r * 2.3, r * 2.3); if (o.post?.length > 1) { disc(x + r * 0.85, y - r * 0.8, r * 0.58, '#2a1d13', '#e0a63f', 2 * u); g.fillStyle = '#fff3d8'; g.font = `700 ${r * 0.9}px ${SANS}`; g.fillText(o.post.length, x + r * 0.85, y - r * 0.77); } }
    }
    for (const o of tok) if (o.kind === 'person' && o.short && near && o !== this.on) { const f = `600 ${fs * 0.92}px ${SANS}`, x = X(o.px), y = Z(o.pz), q = o.r + fs * 0.52; g.font = f; const tw = g.measureText(o.short).width / 2 + o.r + 7 * u; for (const [a, b] of [[0, q], [tw, 0], [-tw, 0], [0, -q], [tw * 0.8, q * 0.8], [-tw * 0.8, q * 0.8]]) if (write(o.short, x + a, y + b, { font: f, fill: o.danger ? '#8c2f1c' : '#35241a' })) break; }
    // her: the one coral thing on the paper, looking the way she looks
    { const yaw = G.player.pos.x > 400 ? null : G.player.body.yaw, r = 18 * u, p = calm() ? 0 : (Math.sin(this.t * 3) + 1) / 2; g.globalAlpha = 0.28; disc(mx, mz, r * (1.7 + p * 0.25), '#e2603f'); g.globalAlpha = 1; g.save(); g.translate(mx, mz); if (yaw !== null) { g.rotate(Math.atan2(Math.cos(yaw), Math.sin(yaw)) + Math.PI / 2); g.beginPath(); g.moveTo(0, -r * 1.35); g.lineTo(r, r); g.lineTo(0, r * 0.45); g.lineTo(-r, r); g.closePath(); } else { g.beginPath(); g.arc(0, 0, r * 0.85, 0, 7); } g.fillStyle = '#e2603f'; g.fill(); g.strokeStyle = '#fff4e2'; g.lineWidth = 3 * u; g.stroke(); g.restore(); write('you', mx, mz + R * 1.7, { font: `italic 600 ${fs}px ${SERIF}`, fill: '#a83d20', key: false }); }
    if (M.at) { const p = this.door(M.where), x = X(p.x), y = Z(p.z), r = 21 * u; g.strokeStyle = '#e2603f'; g.lineWidth = 3 * u; g.setLineDash([7 * u, 6 * u]); g.beginPath(); g.moveTo(mx, mz); const cx = (mx + x) / 2, cy = (mz + y) / 2 + Math.hypot(mx - x, mz - y) * 0.16; g.quadraticCurveTo(cx, cy, x, y); g.stroke(); g.setLineDash([]); g.drawImage(iconCanvas('mark'), x - r, y - r * 2.7, r * 2, r * 2); g.beginPath(); g.moveTo(x, y - r * 0.8); g.lineTo(x, y); g.stroke(); disc(x, y, 5 * u, '#e2603f', '#fff4e2', 2 * u); }
    // the ring
    { const x = X(this.at.x), y = Z(this.at.z), r = (this.on ? (this.on.r || R) + 9 * u : 17 * u), p = calm() ? 0 : Math.sin(this.t * 4) * 1.5 * u; g.strokeStyle = '#2a1408'; g.lineWidth = 6.500 * u; g.beginPath(); g.arc(x, y, r + p, 0, 7); g.stroke(); g.strokeStyle = '#ffd98a'; g.lineWidth = 3.200 * u; g.stroke(); if (!this.on) disc(x, y, 3.500 * u, '#2a1408'); else { const n = this.on, t = n.kind === 'goal' ? '' : n.short || n.name; if (t && n.kind !== 'place') { g.font = `650 ${fs * 1.08}px ${SANS}`; const tw = g.measureText(t).width, hh = fs * 1.55, yy = y - r - hh * 0.85 < 0 ? y + r + hh * 0.75 : y - r - hh * 0.75, xx = Math.max(tw / 2 + 18 * u, Math.min(w - tw / 2 - 18 * u, x)); g.fillStyle = '#1a120df0'; g.beginPath(); g.roundRect(xx - tw / 2 - 13 * u, yy - hh / 2, tw + 26 * u, hh, 7 * u); g.fill(); g.strokeStyle = '#c1934c'; g.lineWidth = 1.600 * u; g.stroke(); g.fillStyle = '#fbf1dc'; g.fillText(t, xx, yy + 1 * u); } } }
    if (!calm()) this.dirty = this.t % 0.1 < 0.05 || this.t < 1.7; // the ring breathes, at a quarter of the frames
  }
}
