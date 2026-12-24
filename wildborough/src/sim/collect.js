// Collecting: the capsule machine at the park, meteor-shower nights, and the Catalogue tab.
//  • Capsule machine (by the park kiosk): ◈20 a turn for an enamel figurine – common, rare or golden. New ones go to
//    Brightwater's storage to display on tables and shelves; duplicates are bought back for ◈8.
//  • Meteor showers: some clear nights from 9 pm to 2 am, stars streak across the sky. Press Interact while one is
//    falling to make a wish and catch a star fragment (up to eight a night). Fragments buy the Starfall collection.
//  • Catalogue (device tab): every piece of furniture you've owned, set progress, figurines and how complete it all is.
import * as THREE from 'three';
import { FIGURINES, RARITY, SETS, SET_IDS, CAPSULE_PRICE, DUP_REFUND } from '../data/collections.js';
import { FURNITURE, FURN_ORDER, CATS } from './homedecor.js';
import { SEASONS, seasonOf } from './seasons.js';
import { M, glowM } from '../render/materials.js';
import { part, group, roundedBox, cyl, sphere, torus } from '../gen/geo.js';
import { rng, pick, fmtMoney } from '../core/util.js';

const CX = 45, CZ = 66.6;
const WISHES = ['for a sunny morning tomorrow', 'that the café never runs out of honey cake', 'for one more perfect evening like this', 'that your pets live forever', 'to see the Spires sing up close', 'for good friends and full plates', 'that Marguerite can see the valley now'];

export class Collect {
  constructor(game) {
    this.game = game; this.streaks = []; this.spawnT = 0; this.spin = null;
    // ---- the capsule machine
    const y = game.world.height(CX, CZ), m = this.machine = group(game.scene, { p: [CX, y, CZ], r: [0, Math.PI * 0.9, 0], name: 'capsule' });
    part(m, roundedBox(0.8, 1.0, 0.7, 0.12), M('enamel', 'coral'), { p: [0, 0.5, 0] });
    part(m, roundedBox(0.84, 0.08, 0.74, 0.03), M('brass'), { p: [0, 1.02, 0] });
    part(m, sphere(0.42, 20, 16), M('glass', 'white'), { p: [0, 1.45, 0] });
    part(m, torus(0.42, 0.03, 6, 24), M('brass'), { p: [0, 1.45, 0], r: [Math.PI / 2, 0, 0] });
    part(m, cyl(0.12, 0.14, 0.12, 14), M('enamel', 'butter'), { p: [0, 1.9, 0] });
    const cols = ['teal', 'butter', 'rose', 'mint', 'lilac', 'coral', 'sky'];
    for (let i = 0; i < 16; i++) { const a = i * 2.4, rr = 0.2 + (i % 3) * 0.07; part(m, sphere(0.08, 10, 8), M('enamel', cols[i % cols.length], 'cap'), { p: [Math.cos(a) * rr, 1.22 + (i % 4) * 0.08, Math.sin(a) * rr] }); }
    this.crank = group(m, { p: [0, 0.68, 0.37] }); part(this.crank, cyl(0.1, 0.1, 0.05, 14), M('brass'), { r: [Math.PI / 2, 0, 0] }); part(this.crank, roundedBox(0.04, 0.2, 0.04, 0.01), M('brass'), { p: [0.07, 0.07, 0.04] });
    part(m, roundedBox(0.3, 0.2, 0.06, 0.06), M('ink'), { p: [0, 0.3, 0.36] });
    part(m, roundedBox(0.56, 0.16, 0.02, 0.04), M('porcelain', 'cream'), { p: [0, 0.88, 0.36] });
    this.pop = part(game.scene, sphere(0.1, 12, 10), M('enamel', 'teal', 'capout'), {}); this.pop.visible = false;
    game.world.col.add({ type: 'box', x: CX, z: CZ, hx: 0.45, hz: 0.4, rot: Math.PI * 0.9, y0: y - 1, y1: y + 2 });
    const front = { x: CX + Math.sin(Math.PI * 0.9) * 1.1, y, z: CZ + Math.cos(Math.PI * 0.9) * 1.1 };
    game.interactions.add({ id: 'capsule', pos: front, r: 2.0, prio: 0.4, label: () => (this.spin ? null : `🎁 Capsule machine · ${fmtMoney(CAPSULE_PRICE)} a turn`), act: (p) => this.turn(p) });
    // ---- meteor showers
    const sm = this.starMat = new THREE.MeshBasicMaterial({ color: '#FFF1CC', vertexColors: true, transparent: true, opacity: 1, depthWrite: false, fog: false, blending: THREE.AdditiveBlending });
    this.streakGeo = new THREE.CylinderGeometry(0.0, 0.24, 26, 6, 6, true); this.streakGeo.rotateZ(Math.PI / 2);
    { const p = this.streakGeo.attributes.position, c = new Float32Array(p.count * 3); let lo = 1e9, hi = -1e9; for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getY(i), p.getZ(i)); if (r > 0.2) hi = p.getX(i); if (r < 0.01) lo = p.getX(i); } for (let i = 0; i < p.count; i++) { const k = Math.max(0, (p.getX(i) - lo) / (hi - lo)); c.fill(k * k, i * 3, i * 3 + 3); } this.streakGeo.setAttribute('color', new THREE.BufferAttribute(c, 3)); this.head = hi; }
    for (const slot of [0, 1]) game.interactions.add({ id: 'wish' + slot, pos: () => { const p = game.players[slot]; return this.active() && p && p.loc === 'world' && !p.vehicle ? p.pos : null; }, r: 2, prio: -4, // only when nothing else is in reach: a shower must never take over doors, people or anything else you press Interact on
      label: (p) => (p.slot === slot && this.active() ? (this.streaks.some((s) => s.t < 1.1) ? '🌠 Make a wish!' : '🌠 Watch the sky…') : null), act: (p) => this.wish(p) });
    game.bus.on('newDay', () => { this.announced = false; });
  }
  get data() { const st = this.game.state, d = st.collect || (st.collect = {}); d.figs = d.figs || {}; d.spins = d.spins || 0; d.wishes = d.wishes || 0; d.caught = d.caught || {}; d.owned = d.owned || {}; return d; }
  // ------------------------------------------------------------ meteor showers
  showerOn(day) { const g = this.game, r = rng(day * 389 + 7)(); const w = g.weather && g.weather.plan ? g.weather.plan(day) : null; return r < (g.projects && g.projects.isBuilt('gazebo') ? 0.36 : 0.24) && !(w && (w.kind === 'rain' || w.kind === 'showers' || w.kind === 'storm')); }
  tonight() { const g = this.game; return this.showerOn(g.state.day); }
  active() { const g = this.game, h = g.state.hour; return (h >= 21 && this.showerOn(g.state.day)) || (h < 2 && this.showerOn(g.state.day - 1)); }
  wish(p) {
    const g = this.game, d = this.data, k = g.state.day + ':' + p.slot;
    const s = this.streaks.find((x) => x.t < 1.1);
    if (!s) { const now = performance.now(), W = this.slowT || (this.slowT = {}); if (now - (W[p.slot] || -1e9) > 20000) g.toast(p, 'Too slow – keep watching the sky.'); W[p.slot] = now; return; } // said once, not on every early press
    if ((d.caught[k] || 0) >= 8) { const L = this.lastWish || (this.lastWish = {}), first = L[p.slot] !== k; L[p.slot] = k; g.toast(p, `🌠 You wish ${pick(Math.random, WISHES)}.${first ? ' No more star fragments tonight, but wishing is free.' : ''}`); return; }
    d.caught[k] = (d.caught[k] || 0) + 1; d.wishes++; s.t = 9;
    p.give('starbit', 1); p.anim.play('celebrate', 1); p.ch.face.expression = 'happy'; p.exprT = 2;
    g.audio.sfx('discover', p.pos); if (g.tools && g.tools.ring) g.tools.ring(p, '#F6E3A8', 1.6);
    g.toast(p, `🌠 You wish ${pick(Math.random, WISHES)}… and a star fragment drifts down into your hands. (${p.rec.inv.starbit} ⭐)`);
    if (g.cozy) g.cozy.tick('wish');
  }
  // ------------------------------------------------------------ capsule machine
  turn(p) {
    const g = this.game, d = this.data;
    if (g.state.funds < CAPSULE_PRICE) { g.toast(p, `A turn is ${fmtMoney(CAPSULE_PRICE)}.`); return; }
    g.state.funds -= CAPSULE_PRICE; d.spins++;
    const tot = Object.values(RARITY).reduce((a, r) => a + r.w, 0); let x = Math.random() * tot, rar = 'common';
    for (const [k, r] of Object.entries(RARITY)) { x -= r.w; if (x <= 0) { rar = k; break; } }
    const pool = FIGURINES.filter((f) => f.r === rar), fig = pick(Math.random, pool);
    this.spin = { p, fig, t: 0 }; g.audio.sfx('coin', p.pos); p.anim.play('interact', 0.8);
    this.pop.material = M('enamel', rar === 'golden' ? 'mustard' : rar === 'rare' ? 'sky' : pick(Math.random, ['teal', 'rose', 'mint', 'butter']), 'capout' + rar);
    if (g.cozy) g.cozy.tick('capsule');
  }
  reveal() {
    const g = this.game, d = this.data, S = this.spin, p = S.p, f = S.fig, R = RARITY[f.r]; this.spin = null; this.pop.visible = false;
    if (d.figs[f.id]) { d.figs[f.id]++; g.state.funds += DUP_REFUND; g.toast(p, `${R.icon} ${f.name} – you have this one already. The machine buys it back · +${fmtMoney(DUP_REFUND)}`); g.audio.sfx('pickup'); return; }
    d.figs[f.id] = 1; const H = g.homeDecor.data; H.stored['fig_' + f.id] = (H.stored['fig_' + f.id] || 0) + 1;
    const n = Object.keys(d.figs).length;
    g.audio.sfx(f.r === 'common' ? 'chime' : 'discover'); if (f.r !== 'common' && g.toys && g.toys.confetti) g.toys.confetti(CX, g.world.height(CX, CZ) + 1.6, CZ);
    g.banner(p, `${R.icon} ${f.name}`, `${R.name} figurine! Sent to Brightwater's storage – display it on a table or shelf (decorate › 🗿 Figurines). ${n}/${FIGURINES.length} collected.`);
    if (n === FIGURINES.length) g.toast(null, '🗿 Every figurine collected! The capsule machine plays a little fanfare.', 'big');
  }
  // ------------------------------------------------------------ per frame
  update(dt) {
    const g = this.game, h = g.state.hour;
    if (this.spin) {
      const S = this.spin; S.t += dt; this.crank.rotation.z = -S.t * 6;
      if (S.t > 1.0) { this.pop.visible = true; const k = Math.min(1, (S.t - 1) / 0.6), w = this.machine.position; this.pop.position.set(w.x + Math.sin(Math.PI * 0.9) * (0.4 + k * 0.4), w.y + 0.35 + Math.sin(k * Math.PI) * 0.5, w.z + Math.cos(Math.PI * 0.9) * (0.4 + k * 0.4)); this.pop.rotation.x += dt * 9; }
      if (S.t > 1.8) this.reveal();
    }
    // meteor shower: announce, spawn streaks above whoever is outdoors
    const act = this.active();
    if (act && !this.announced && h >= 21) { this.announced = true; g.toast(null, '🌠 A meteor shower is starting! Stand still outside and look up – press Interact as a star falls to make a wish.', 'big'); }
    const out = g.players.filter((p) => p && p.loc === 'world');
    // stand still under a shower and the camera tilts up to the sky; move and it settles back
    for (const p of out) {
      const idle = act && p.mode === 'foot' && (p.speed || 0) < 0.3 && !p.dialog && !p.menuOpen && !p.photo && Math.hypot(p.input.lx || 0, p.input.ly || 0) < 0.1;
      if (idle) { p.skyT = (p.skyT || 0) + dt; if (p.skyT > 1.2) { p.rig.pitch += (-0.2 - p.rig.pitch) * Math.min(1, dt * 1.4); p.skyLook = true; } }
      else { p.skyT = 0; if (p.skyLook && !act) { p.rig.pitch += (0.32 - p.rig.pitch) * Math.min(1, dt * 2); if (Math.abs(p.rig.pitch - 0.32) < 0.02) p.skyLook = false; } else if (p.skyLook && (p.speed || 0) > 0.5) { p.rig.pitch += (0.32 - p.rig.pitch) * Math.min(1, dt * 2); if (Math.abs(p.rig.pitch - 0.32) < 0.02) p.skyLook = false; } }
    }
    if (act && out.length) {
      this.spawnT -= dt;
      if (this.spawnT <= 0) {
        this.spawnT = 0.9 + Math.random() * 1.6; const p = pick(Math.random, out), cam = p.rig && p.rig.cam;
        // launch it into the part of the sky this player's camera can see
        const fwd = new THREE.Vector3(); if (cam) cam.getWorldDirection(fwd); else fwd.set(0, 0, -1); fwd.y = 0; fwd.normalize();
        const side = new THREE.Vector3(-fwd.z, 0, fwd.x), r = 70 + Math.random() * 40, off = (Math.random() - 0.5) * r * 0.9, base = cam ? cam.position : p.pos;
        const mesh = new THREE.Mesh(this.streakGeo, this.starMat.clone()); const dir = side.clone().multiplyScalar(Math.random() < 0.5 ? 1 : -1).add(new THREE.Vector3(0, -0.4, 0)).normalize();
        mesh.position.set(base.x + fwd.x * r + side.x * off, base.y + r * (0.22 + Math.random() * 0.2), base.z + fwd.z * r + side.z * off);
        mesh.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir); mesh.renderOrder = 2; g.scene.add(mesh);
        const glow = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, depthWrite: false, fog: false })); mesh.add(glow); glow.position.x = this.head;
        this.streaks.push({ mesh, dir, t: 0 }); g.audio.tone(1568, 0.5, { type: 'sine', vol: 0.025, slide: -600 });
      }
    }
    for (const s of this.streaks) { s.t += dt; s.mesh.position.addScaledVector(s.dir, dt * 70); const o = s.t < 1.1 ? 1 : Math.max(0, 1 - (s.t - 1.1) * 3); s.mesh.material.opacity = o; s.mesh.children[0].material.opacity = o; }
    for (const s of this.streaks.filter((x) => x.t > 1.5)) { g.scene.remove(s.mesh); s.mesh.material.dispose(); s.mesh.children[0].material.dispose(); s.mesh.children[0].geometry.dispose(); }
    this.streaks = this.streaks.filter((x) => x.t <= 1.5);
  }
  // ------------------------------------------------------------ catalogue
  ownedTypes() { const g = this.game, s = new Set(); for (const dec of Object.values(g.houses ? g.houses.decors : { home: g.homeDecor })) { for (const r of dec.data.items) s.add(r.t); for (const k of Object.keys(dec.data.stored)) s.add(k); } for (const k of s) this.data.owned[k] = true; return new Set(Object.keys(this.data.owned)); }
  rows(p) {
    const g = this.game, own = this.ownedTypes(), d = this.data, rows = [];
    const furn = FURN_ORDER.filter((t) => !FURNITURE[t].fig && !FURNITURE[t].painted), got = furn.filter((t) => own.has(t)).length, figs = Object.keys(d.figs).length;
    const pct = Math.round(100 * (got + figs) / (furn.length + FIGURINES.length));
    rows.push({ head: `Catalogue · ${pct}% complete`, label: `🛋️ Furniture ${got}/${furn.length} · 🗿 Figurines ${figs}/${FIGURINES.length}`, bar: pct / 100, sub: 'Everything you\'ve ever owned is logged here, even if you sold or stored it.' });
    const si = seasonOf(g.state.day);
    SET_IDS.forEach((k, i) => { const S = SETS[k], n = S.pieces.filter((t) => own.has(t)).length, inSeason = S.season === si, anyDone = Object.values(g.houses ? g.houses.decors : {}).some((dec) => dec.setsHere().includes(k));
      rows.push({ head: i === 0 ? 'Collections' : undefined, label: `${S.icon} ${S.name} ${n}/${S.pieces.length}${anyDone ? ' · set displayed ★' : ''}`, bar: n / S.pieces.length, sub: `${S.pieces.map((t) => (own.has(t) ? '✓ ' : '◻ ') + FURNITURE[t].name).join(' · ')} — ${S.season === null ? 'Borneo › Starfall, with star fragments' : inSeason ? 'on Borneo now, this season only' : `on Borneo in ${SEASONS[S.season].name}`}` }); });
    rows.push({ label: `🗿 Figurines ${figs}/${FIGURINES.length} · ${d.spins} turns`, sub: FIGURINES.map((f) => (d.figs[f.id] ? `${RARITY[f.r].icon} ${f.name}` : '◻ ???')).join(' · ') + ' — the capsule machine by the park kiosk' });
    rows.push({ label: `🌠 ${d.wishes} wishes made · ${p.rec.inv.starbit || 0} star fragments`, sub: this.tonight() ? 'A meteor shower is due tonight, 9 pm – 2 am!' : 'Meteor showers come on some clear nights. The Today tab will tell you.' });
    CATS.filter(([c]) => c !== 'figs').forEach(([c, name], i) => { const list = furn.filter((t) => FURNITURE[t].cat === c), n = list.filter((t) => own.has(t)).length;
      rows.push({ head: i === 0 ? 'By aisle' : undefined, label: `${name} ${n}/${list.length}`, bar: n / list.length, sub: list.map((t) => (own.has(t) ? '✓ ' : '◻ ') + FURNITURE[t].name).join(' · ') }); });
    if (g.galleries) rows.push(...g.galleries.rows());
    return rows;
  }
}
