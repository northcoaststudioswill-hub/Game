// A herd's day. They drink at the pool when they wake, graze, lie up through the middle of the day with one of them keeping watch, drink again,
// and let the little one tear about before supper. In rain they stand in under the trees. Little ones grow through the year, and there's a
// new one each spring.
// Trust belongs to the herd, and to each of you separately. Be near them and be calm, on a few different days, and they let you closer and
// closer; charge at them and you lose some of it. Two of you sitting quietly together is best of all.
import * as THREE from 'three';
import { M } from '../render/materials.js';
import { part, group, sphere, cyl } from '../gen/geo.js';
import { ZONES } from '../world/layout.js';
import { rng } from '../core/util.js';

const hyp = Math.hypot, PI = Math.PI, hash = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7) / 997;
const POOLS = ['meadow', 'forest', 'highmeadow'], R = 2.5, PLACE = { mossback: 'meadow', glasshorn: 'mountain', burrowling: 'forest', tidewalker: 'shoreline', driftwing: 'cliff', lantern: 'night' };
export const TRUST = [[8, 'trusting'], [5, 'at ease'], [2, 'used to you'], [0, 'wary']];

export class Herds {
  constructor(game) { this.game = game; this.t = 0; this.pools = {}; this.rest = {}; this.shade = {}; const W = game.world, r = rng(4242); for (const z of POOLS) { const s = this.site(W, ZONES[z], r); if (s) this.build(z, s, r); } }
  /** The flattest open spot near the middle of a habitat. */
  site(W, [cx, cz, zr], r) {
    let best = null, bs = 1e9; for (let i = 0; i < 260; i++) { const a = r() * PI * 2, d = Math.sqrt(r()) * zr * 0.7, x = cx + Math.sin(a) * d, z = cz + Math.cos(a) * d, h = W.height(x, z); if (h < 1 || W.terrain.isRoad(x, z) || W.col.resolve({ x, z }, R + 1.8, h, 3, 'world')) continue; let lo = h, hi = h; for (let k = 0; k < 12; k++) { const b = k / 12 * PI * 2, q = W.height(x + Math.sin(b) * (R + 0.4), z + Math.cos(b) * (R + 0.4)); lo = Math.min(lo, q); hi = Math.max(hi, q); } const s = (hi - lo) * 3 + d / zr * 0.4; if (s < bs) { bs = s; best = { x, z, lo, hi }; } } return best;
  }
  build(id, s, r) {
    const W = this.game.world, y = s.hi + 0.05, G = group(this.game.scene, { p: [s.x, y, s.z], name: 'pool_' + id }); part(G, cyl(R, R * 0.96, Math.max(0.2, s.hi - s.lo + 0.3), 40), M('ceramic', '#7E8F86'), { p: [0, -Math.max(0.2, s.hi - s.lo + 0.3) / 2 - 0.02, 0], cast: false });
    const w = new THREE.Mesh(new THREE.CircleGeometry(R * 0.96, 40), new THREE.MeshStandardMaterial({ color: '#5FB3B0', roughness: 0.08, metalness: 0.1, envMapIntensity: 1.5 })); w.rotation.x = -PI / 2; w.position.y = 0.012; w.receiveShadow = true; G.add(w);
    this.rip = this.rip || []; for (let k = 0; k < 2; k++) { const m = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 36), new THREE.MeshBasicMaterial({ color: '#D9F2EC', transparent: true, opacity: 0.4, depthWrite: false })); m.rotation.x = -PI / 2; m.position.set((r() - 0.5) * 1.6, 0.02, (r() - 0.5) * 1.6); G.add(m); this.rip.push({ m, t: k * 1.7 }); }
    for (let i = 0; i < 22; i++) { const a = i / 22 * PI * 2 + (r() - 0.5) * 0.12, q = R + (r() - 0.5) * 0.16, sz = 0.2 + r() * 0.2, gy = W.height(s.x + Math.sin(a) * q, s.z + Math.cos(a) * q) - y; part(G, sphere(sz, 12, 9), M('stone', i % 3 ? 'stone' : 'sand'), { p: [Math.sin(a) * q, Math.min(-0.02, gy * 0.5), Math.cos(a) * q], s: [1.15, 0.55, 0.95], r: [0, a, 0] }); }
    const a0 = r() * 6; for (let i = 0; i < 13; i++) { const a = a0 + (r() - 0.5) * 1.1, q = R * (0.8 + r() * 0.14), h = 0.7 + r() * 0.6; part(G, cyl(0.012, 0.018, h, 5), M('ceramic', 'fern'), { p: [Math.sin(a) * q, h / 2, Math.cos(a) * q], r: [(r() - 0.5) * 0.2, 0, (r() - 0.5) * 0.2] }); if (i % 2) part(G, cyl(0.034, 0.034, 0.17, 8), M('ceramic', 'clay'), { p: [Math.sin(a) * q, h, Math.cos(a) * q] }); }
    for (const [a, q] of [[a0 + 2.6, 1.5], [a0 + 3.2, 1.75], [a0 + 2.9, 1.1]]) part(G, cyl(0.26, 0.26, 0.02, 18), M('ceramic', 'moss'), { p: [Math.sin(a) * q, 0.03, Math.cos(a) * q], cast: false });
    this.pools[id] = { x: s.x, z: s.z, y, reeds: a0, G }; W.col.add({ type: 'circle', x: s.x, z: s.z, r: R + 0.05, y0: y - 1.5, y1: y + 0.5, noCam: true });
  }
  get D() { const w = this.game.state.wildlife; return w.trust || (w.trust = {}); }
  pool(x, z) { let b = null, bd = 60; for (const p of Object.values(this.pools)) { const d = hyp(p.x - x, p.z - z); if (d < bd) { bd = d; b = p; } } return b; }
  /** What the herd is about at this hour. Each keeps its own time. */
  phase(c, h = this.game.state.hour) { if (c.sp.float || c.sp.hostile || c.sid === 'tidewalker' || !c.herd) return 'graze'; const o = hash(c.herd) * 0.9; h -= o; return h < 7.2 ? 'drink' : h < 11.2 ? 'graze' : h < 13.6 ? 'rest' : h < 15 ? 'drink' : h < 17 ? 'play' : 'graze'; }
  mates(c) { return this.game.wildlife.list.filter((o) => o.herd === c.herd && !o.following && !o.resident); }
  /** A free-ranging creature deciding what to do next. True if the herd has somewhere to be. */
  think(c) {
    if (c.resident || c.injured || !c.herd) return false; const ph = this.phase(c), L = this.mates(c), i = Math.max(0, L.indexOf(c)); c.doing = null;
    if (ph === 'drink') {
      const P = this.pool(c.pos.x, c.pos.z); if (!P || (c.drank === this.key() && Math.random() < 0.8)) return false; const a = P.reeds + PI + (i - (L.length - 1) / 2) * 0.62 + (hash(c.herd) - 0.5) * 2.4, q = R + 0.35 + c.sp.radius * c.scale, x = P.x + Math.sin(a) * q, z = P.z + Math.cos(a) * q;
      if (hyp(x - c.pos.x, z - c.pos.z) > 0.9 && (c.tryT = (c.tryT || 0) + 1) < 40) { c.target = { x, z }; c.mode = 'walk'; c.thinkT = 3; c.haste = 1.5; return true; }
      c.tryT = 0; c.yaw = Math.atan2(P.x - c.pos.x, P.z - c.pos.z); c.mode = 'eat'; c.doing = 'drinking at the pool'; c.thinkT = 9 + Math.random() * 7; c.sips = (c.sips || 0) + 1; if (c.sips >= 2) { c.sips = 0; c.drank = this.key(); } return true;
    }
    if (ph === 'rest') {
      let r = this.rest[c.herd]; if (!r || r.day !== this.game.state.day) { const e = this.game.wildlife.herdC[c.herd]; if (!e || !e.n) return false; const T = this.tree(e.x, e.z, 16); r = this.rest[c.herd] = { day: this.game.state.day, x: T ? T.x : e.x, z: T ? T.z : e.z, out: T ? 1.6 : 0 }; }
      const a = i * 2.4, q = r.out + 0.7 + c.sp.radius * c.scale, x = r.x + Math.sin(a) * q, z = r.z + Math.cos(a) * q; if (hyp(x - c.pos.x, z - c.pos.z) > 1.1 && (c.tryT = (c.tryT || 0) + 1) < 12) { c.target = { x, z }; c.mode = 'walk'; c.thinkT = 3; return true; }
      c.tryT = 0; const up = L.filter((o) => !o.young), watch = c === up[Math.floor(this.game.state.hour * 2) % Math.max(1, up.length)]; c.mode = watch ? 'idle' : 'sleep'; c.doing = watch ? 'keeping watch' : r.out ? 'lying in the shade' : 'lying up at noon'; c.thinkT = 8 + Math.random() * 6; if (watch) c.yaw += (Math.random() - 0.5) * 2; return true;
    }
    return false;
  }
  key() { const s = this.game.state; return s.day + (s.hour > 12 ? 'b' : 'a'); }
  /** The little one lets off steam: round and round its mother, with a skip at the corners. */
  frolic(c, dt) {
    if (!c.mum || this.phase(c) !== 'play' || c.mum.state === 'sleep') return null; c.frT = (c.frT || 0) - dt; if (c.frT < -14) c.frT = 7 + Math.random() * 7; if (c.frT < 0) return null; c.frA = (c.frA || 0) + dt * 1.25 * (hash(c.herd) > 0.5 ? 1 : -1); c.doing = 'racing round its mother'; if (Math.random() < dt * 0.5) c.happyT = 0.5; const q = 2.3 + c.mum.sp.radius + Math.sin(c.frA * 1.7) * 0.7; return { goal: { x: c.mum.pos.x + Math.sin(c.frA) * q, z: c.mum.pos.z + Math.cos(c.frA) * q }, spd: Math.min(4.2, c.sp.speed * 2.4 + 1.2) };
  }
  /** The nearest real tree (not a signpost, and not a column). */
  tree(x, z, max) { const L = this.trunks || (this.trunks = [...this.game.world.col.all].filter((c) => c.tree)); let b = null, bd = max; for (const c of L) { const d = hyp(c.x - x, c.z - z); if (d < bd && this.game.world.height(c.x, c.z) > 0.5) { bd = d; b = c; } } return b; }
  /** Out of the rain: in close round a trunk, all of them together. */
  shelter(c) { const k = c.herd + this.game.state.day; let s = this.shade[k]; if (s === undefined) { const e = this.game.wildlife.herdC[c.herd]; if (!e || !e.n) return null; const T = this.tree(e.x, e.z, 48); s = this.shade[k] = T ? { x: T.x, z: T.z } : null; } if (!s) return null; const L = this.mates(c), a = Math.max(0, L.indexOf(c)) / Math.max(1, L.length) * PI * 2, q = 0.9 + c.sp.radius * c.scale; return { x: s.x + Math.sin(a) * q, z: s.z + Math.cos(a) * q, cx: s.x, cz: s.z }; }
  // ------------------------------------------------------------------ trust
  trust(c, slot) { const T = c.herd && this.D[c.herd]; return T ? T.v[slot] || 0 : 0; }
  level(v) { return TRUST.find(([n]) => v >= n)[1]; }
  /** How much of their shyness is left with this person: all of it, down to next to nothing. */
  ease(c, p) { return p && c.herd ? 1 - Math.min(0.92, this.trust(c, p.slot) * 0.11) : 1; }
  gain(herd, p, n, free) {
    const g = this.game, st = g.state, T = this.D[herd] || (this.D[herd] = { v: [0, 0], day: [-1, -1], got: [0, 0] }), s = p.slot, was = T.v[s] || 0; if (T.day[s] !== st.day) { T.day[s] = st.day; T.got[s] = 0; } if (n > 0 && !free) { n = Math.min(n, 2 - T.got[s]); if (n <= 0) return; T.got[s] += n; } T.v[s] = Math.max(0, Math.min(10, was + n)); const a = this.level(was), b = this.level(T.v[s]); if (a === b || n < 0) return;
    const c = g.wildlife.list.find((o) => o.herd === herd && !o.young); if (!c) return; const N = `The ${PLACE[c.sid] || ''} ${c.sp.name}s`.replace('  ', ' ');
    g.toast(p, b === 'used to you' ? `🌿 ${N} are getting used to you, ${p.name}.` : b === 'at ease' ? `🌿 ${N} graze on as if you weren't there. They're at ease with you.` : `🌿 ${N} trust you, ${p.name}. The little one may come and see you.`, 'big'); g.audio.sfx('chime', c.pos); if (b === 'trusting') { p.rec.journal.unshift({ day: st.day, text: `${N} trust me now. It took days of doing nothing.` }); if (g.chronicle) g.chronicle.note('🌿', `${N} have come to trust ${p.name}.`, true); }
  }
  /** Somebody ran at them. */
  scared(c, p) { if (!c.herd || !p) return; const k = c.herd + p.slot; if ((this.spk || (this.spk = {}))[k] > this.t) return; this.spk[k] = this.t + 20; const v = this.trust(c, p.slot); if (v <= 0) return; this.gain(c.herd, p, -0.7, true); if (v >= 2) this.game.toast(p, `They bolted. They'll remember that for a bit.`); }
  update(dt) {
    const g = this.game; if (!g.started) return; this.t += dt; if (this.rip) for (const r of this.rip) { r.t = (r.t + dt) % 3.6; const k = r.t / 3.6; r.m.scale.setScalar(0.1 + k * 0.8); r.m.material.opacity = 0.4 * (1 - k); }
    this.tick = (this.tick || 0) - dt; if (this.tick > 0) return; const step = 1; this.tick = step; this.grow(); const eyes = g.players.filter((p) => p && p.loc === 'world'); for (const P of Object.values(this.pools)) P.G.visible = eyes.some((p) => hyp(p.pos.x - P.x, p.pos.z - P.z) < 130); const W = g.wildlife; if (!W || !W.herdC) return; const seen = new Set();
    for (const c of W.list) {
      if (!c.herd || c.sp.hostile || !c.visible || c.following || c.resident || c.rider || seen.has(c.herd)) continue; const calm = g.players.filter((p) => p && p.loc === 'world' && p.mode === 'foot' && (p.speed || 0) < 1.6 && !p.dialog && !p.menuOpen && hyp(p.pos.x - c.pos.x, p.pos.z - c.pos.z) < 15); if (!calm.length || c.flee > 0) continue; seen.add(c.herd);
      for (const p of calm) this.gain(c.herd, p, step * 0.016 * (calm.length > 1 ? 1.5 : 1) * (p.emote === 'sit' || p.emote === 'bench' ? 1.4 : 1));
      // the little one, once they trust you: comes right up, and sometimes leaves you something
      const y = W.list.find((o) => o.herd === c.herd && o.young && o.visible && !o.curious), p = calm.find((q) => this.trust(c, q.slot) >= 8 && (q.idleT || 0) > 3); if (y && p && Math.random() < 0.06 && hyp(p.pos.x - y.pos.x, p.pos.z - y.pos.z) < 15) { const a = Math.atan2(y.pos.x - p.pos.x, y.pos.z - p.pos.z); y.curious = { x: p.pos.x + Math.sin(a) * 1.3, z: p.pos.z + Math.cos(a) * 1.3, p }; const k = c.herd + p.slot; this.left = this.left || {}; if (this.left[k] !== g.state.day) { this.left[k] = g.state.day; setTimeout(() => { p.give(c.sid === 'burrowling' ? 'berries' : 'glowmoss', 1); g.toast(p, `🌿 The little ${c.sp.name} drops something at your feet and looks very proud.`); }, 7000); } }
    }
  }
  /** Little ones get bigger through the year. */
  grow() { const day = this.game.state.day; if (this.grown === day || !this.game.wildlife) return; this.grown = day; const k = (((day - 1) % 28) + 28) % 28 / 27; for (const c of this.game.wildlife.list) if (c.young) { const s = 0.46 + 0.4 * k; c.m.root.scale.setScalar(s / 0.5); c.scale = s; } if (k === 0 && day > 1) this.game.log && this.game.log('There are new little ones in the herds this spring.'); }
  rows() { const g = this.game, out = [], names = g.players.filter(Boolean); for (const [h, T] of Object.entries(this.D)) { if (Math.max(...T.v) < 0.5) continue; const c = g.wildlife.list.find((o) => o.herd === h); if (c) out.push({ label: `🌿 ${c.sp.name}s (${PLACE[c.sid] || 'wild'})`, sub: names.map((p) => `${p.name}: ${this.level(T.v[p.slot] || 0)}`).join(' · ') + '. Come back and be calm near them.' }); } return out.slice(0, 5); }
}
