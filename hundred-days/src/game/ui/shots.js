/**
 * Where the camera stands for each page (docs/LOOK.md): the picture is always of something true. People are taken where they are
 * and at what they are doing, if there is anywhere to stand; those who are at home, in the room they lodge in (a small set of its
 * own: a papered wall, a window with the right hour in it, a bed); those who have stopped, with the colour gone.
 */
import * as THREE from 'three';
import { Kit, F, tint } from '../city/kit.js';
import { makeRng } from '../../core/rng.js';
import { SHARED, lookAt } from '../look.js';
import { pose, setLevel } from '../crowdlod.js';
import * as P from '../rooms/parts.js';
import { UNIFORMS } from '../still/glsl.js';
import { edge } from '../still/field.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), col = new THREE.Color(), tall = () => innerHeight > innerWidth;

/* ------------------------------------------------------------ the lodging */

/** One corner of somebody's room. It stands inside Ilse's (a kilometre off, where the lights for indoors are) while hers is put away. */
export class Lodging {
  constructor(G) { this.G = G; }
  build() {
    const G = this.G, M = G.world.mat, k = new Kit(), g = (this.group = new THREE.Group()), A = G.rooms.home, o = (this.o = A.space.o); k.rng = makeRng(77); k.chunk = 'mid'; k.cast = false; k.glow = P.LAMP; g.visible = false; g.matrixAutoUpdate = false; g.name = 'lodging';
    k.at(o.x, 0, o.z, 0, () => {
      P.floor(k, 2.6, 2.4, F.plank, '#7a5a40'); k.at(0, 0, -1.7, 0, () => {
        P.plaster(k, 2.6, 3, [{ x: 0.78, y: 1.05, w: 0.95, h: 1.35 }], { c: '#b7a27c', dado: 0.95, dadoC: '#3b5a55' }); P.windowFrame(k, 0.78, 1.05, 0.95, 1.35, [2, 3], '#ddd2ba', { curtain: '#8c4a3a', d: 0.16 });
        k.use(tint(F.wood, '#6b4a34')); k.rbox(-1.25, 1.62, 0.14, 1.1, 0.045, 0.26, 0.01); for (const s of [-0.42, 0.42]) k.rbox(-1.25 + s, 1.53, 0.1, 0.04, 0.16, 0.16, 0.008); const B = ['#7d3b34', '#2f5148', '#48607a', '#b08a4c', '#5b2b3c', '#c9b78e']; for (let i = 0; i < 9; i++) P.book(k, -1.86 + i * 0.07, 1.645, 0.14, 0, [0.05, 0.2 + ((i * 7) % 4) * 0.018, 0.16], B[(i * 5) % 6]); P.mug(k, -0.86, 1.645, 0.14, { c: '#d8cfb6', a: 1 });
        for (const [x, y, w, h, c] of [[-0.42, 1.92, 0.26, 0.34, '#7f8f86'], [-0.92, 2.1, 0.24, 0.18, '#a08a62']]) { k.use(tint(F.wood, '#54402f')); k.rbox(x, y, 0.03, w + 0.06, h + 0.06, 0.03, 0.008); k.use(tint(F.paint, '#d9cfb5')); k.card(x, y, 0.05, w, h); k.use(tint(F.paint, c)); k.card(x, y + 0.01, 0.052, w * 0.72, h * 0.66); k.use(tint(F.paint, '#3f4a48')); k.at(x, y - h * 0.08, 0.054, 0, () => { k.card(0, 0, 0, w * 0.3, h * 0.36); k.card(0, h * 0.24, 0.001, w * 0.18, h * 0.16); }); }
      });
    }); k.flush(g, M);
    const b = new Kit(); b.rng = makeRng(5); b.chunk = 'mid'; b.cast = false; b.glow = P.LAMP; this.bed = new THREE.Group(); b.at(o.x, 0, o.z, 0, () => { // for somebody asleep
      b.use(tint(F.wood, '#6b4a34')); b.rbox(0, 0.62, -1.12, 1.06, 0.7, 0.06, 0.02); b.rbox(0, 0.3, 0, 1.0, 0.14, 2.1, 0.02, true); b.use(tint(F.cloth, '#d6cbb3')); b.rbox(0, 0.42, -0.02, 0.96, 0.16, 2.04, 0.06); b.use(tint(F.cloth, '#ebe3d0')); b.rbox(0, 0.52, -0.82, 0.7, 0.13, 0.4, 0.06, true);
      const arch = (z0, z1, c, up) => { b.use(tint(F.cloth, c)); const n = 14, pts = []; for (let i = 0; i <= n; i++) { const t = (i / n) * 2 - 1; pts.push([t * 0.5, 0.42 + up * Math.pow(1 - Math.min(1, Math.abs(t) ** 2.6), 0.6)]); } for (let i = 0; i < n; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; b.quad([x0, y0, z1], [x1, y1, z1], [x1, y1, z0], [x0, y0, z0]); } }; arch(-0.34, 1.04, '#48607a', 0.36); arch(-0.44, -0.3, '#e4dac4', 0.375);
    }); b.flush(this.bed, M); this.bed.matrixAutoUpdate = false; g.add(this.bed);
    this.pane = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.35), new THREE.MeshBasicMaterial({ fog: false })); this.pane.position.set(o.x + 0.78, 1.725, o.z - 1.89); this.pane.updateMatrix(); this.pane.matrixAutoUpdate = false; g.add(this.pane); G.scene.add(g); return this;
  }
  /** The light of it, after the room's own has been set (stage.js calls this). dark: they are asleep, or gone. */
  light({ asleep, gone }) {
    const G = this.G, sky = G.sky, L = lookAt(G.hour), day = 1 - sky.night, o = this.o, R = G.rooms.home; R.group.visible = false; this.group.visible = true; this.bed.visible = !!asleep; for (const l of sky.lampLights) l.intensity = 0;
    const set = (l, x, y, z, c, i, r = 7) => { if (!l) return; l.position.set(o.x + x, y, o.z + z); l.color.set(c); l.intensity = i; l.distance = r; l.decay = 1.7; }, h = G.world.heart.light, k = sky.lampLights; h.shadow.intensity = 0;
    if (gone) { set(h, 0.9, 2.3, 1.7, '#c9d2dc', 5); set(k[0], 1.2, 1.7, -1.2, '#aebccb', 4); set(k[1], -1.4, 1.2, 0.8, '#8d98a4', 1.4); } else if (asleep) { set(h, -1.1, 1.5, 0.2, '#ffb871', 3.4, 5); set(k[0], 1.3, 1.9, -1.0, '#8fa9d8', 3.2 + 6 * day); set(k[1], 0.6, 2.2, 1.6, '#7f93bd', 1.5); }
    else { set(h, -1.0, 2.0, 1.6, day > 0.5 ? '#ffe6c4' : '#ffc182', 8.5); set(k[0], 1.35, 1.8, -1.0, day > 0.5 ? '#dfe9f4' : '#6f8fc4', day > 0.5 ? 9 : 3); set(k[1], 1.5, 1.2, 1.4, '#c4a98a', 1.6); set(k[2], -1.5, 1.9, -1.3, '#ffb060', 2.5, 3); }
    sky.hemi.color.set(gone ? '#aab2ba' : '#c4b494'); sky.hemi.groundColor.set('#5a4434'); sky.hemi.intensity = asleep ? 0.34 : 0.72; G.scene.environmentIntensity = asleep ? 0.12 : 0.34; sky.exposure = G.renderer.toneMappingExposure = asleep ? 1.0 : 1.12;
    this.pane.material.color.copy(L.haze).lerp(L.zenith, 0.35).multiplyScalar(0.25 + 1.5 * L.sky * day); if (gone) { SHARED.uGradeA.value.w = 0.12; SHARED.uGradeC.value.x = 0; this.pane.material.color.lerp(col.set('#9aa2aa'), 0.8); }
  }
  put() { this.group.visible = false; this.G.rooms.home.group.visible = this.G.rooms.shown === this.G.rooms.home; }
}

/* ------------------------------------------------------------ bodies */

const copy = (o) => (o ? { ...o } : o);
/** The state of somebody's movements, to be put back when the picture has been taken. */
function hold(B) {
  const a = B.cur.anim, near = B.isNear, k = { base: copy(a.base), prev: copy(a.prev), overlay: copy(a.overlay), fadeT: a.fadeT, fadeDur: a.fadeDur, time: a.time, speed: a.speed, look: copy(a.look), face: copy(a.face), blink: copy(a.blink), saccade: copy(a.saccade), shift: a.shift, correct: a.correct, ik: a.ik, secondaryOn: a.secondaryOn }, pos = B.pos.clone(), yaw = B.yaw, env = B.env, y = env.surfaceY, seat = env.seatY, targets = env.targets;
  if (!near) B.setNear(true); const A = B.anim, L = A.look; A.correct = A.ik = A.secondaryOn = true;
  return () => { B.pos.copy(pos); B.yaw = yaw; env.surfaceY = y; env.seatY = seat; env.targets = targets; if (!near) B.setNear(false); const q = B.cur.anim; q.look = near ? L : q.look; for (const n in k) if (n === 'look' || n === 'face') Object.assign(q[n], k[n]); else q[n] = k[n]; q.update(0); B.cur.props.sync(q.props); B.sync(); B.char.group.updateMatrixWorld(true); B.char.group.visible = B.visible; };
}
const still = (B, n, from = null) => { const a = B.anim; a.blink = { t: 0, next: 9, v: 0 }; for (let i = 0; i < n; i++) pose(B, 1 / 30); if (from !== null && a.base) a.base.t = from; a.blink.v = 0; };
/** The middle of a face. */
export function faceOf(B, out = V()) { const h = B.char.M.headH, b = B.char.bone('head'), q = new THREE.Quaternion(); b.getWorldPosition(out); b.getWorldQuaternion(q); return out.add(V(0, h * 0.42, 0).applyQuaternion(q)); }

export class Shots {
  constructor(G) { this.G = G; this.lodging = new Lodging(G); this.tmp = V(); }
  build() { this.lodging.build(); }

  /** From here, how clear is the view of a face? As the camera in a conversation reckons it. */
  _clear(from, yaw, pitch, dist, skip) {
    const r = this.G.ui.talkcam._score(from, yaw, pitch, dist, skip), W = this.G.world, Q = W.quarter; if (!this._odd(from)) return r;
    // on the bridge and the quays both sides of the water have things to stand behind, and each side only knows its own
    const dx = Math.sin(yaw), dz = Math.cos(yaw); r.room = Math.min(r.room, Q.rayLimit(from, dx, Math.sin(pitch), dz, dist, 0.22)); for (const l of [W.obstacles, Q.obstacles]) for (const o of l) { const x = o.x - from.x, z = o.z - from.z, t = x * dx + z * dz, off = Math.abs(x * dz - z * dx) - (o.r || 0); if (t > 0.1 && t < dist + 0.4 && off < 0.3) r.pen += o.bench ? 0.3 : 1.2; } return r;
  }
  /** Round the canal there is a good deal of ironwork that nobody has to walk round, so nothing knows about it. There a shot is looked at before it is used. */
  _odd(p) { return p.x < -34 && p.x > -400; }
  /** Whoever stands between the lens and the one being looked at. */
  _between(a, b, who) { const out = new Set(), x0 = a.x, z0 = a.z, len = Math.hypot(b.x - x0, b.z - z0) || 1, ux = (b.x - x0) / len, uz = (b.z - z0) / len; for (const o of this.G.citizens) { if (o === who) continue; const x = o.pos.x - x0, z = o.pos.z - z0, t = x * ux + z * uz; if (t > -0.6 && t < len + 0.05 && Math.abs(x * uz - z * ux) < 0.5) out.add(o); } return out; }
  /** Somebody framed: the face at `at` on the screen (-1 to 1), and so large. */
  _frame(B, F, yaw, pitch, { size = 0.15, fov = 36, at = [-0.05, 0.13], most = 2.7, least = 0.8, room = null }) {
    const h = B.char.M.headH; let d = h / (2 * Math.tan((fov * Math.PI) / 360) * size), f = fov; const lim = Math.max(least, Math.min(most, room ?? d, d)); if (lim < d) { f = Math.min(64, (2 * Math.atan(Math.tan((fov * Math.PI) / 360) * (d / lim)) * 180) / Math.PI); d = lim; }
    const cp = Math.cos(pitch); return { pos: V(F.x + Math.sin(yaw) * cp * d, Math.max(this.G.world.floor(F.x, F.z) + 0.3, F.y + Math.sin(pitch) * d), F.z + Math.cos(yaw) * cp * d), at: F, fov: f, off: at };
  }

  /** What is there to see of somebody just now? */
  how(c) {
    const G = this.G; if (c.caught) return 'caught'; if (c.stopped) return 'gone'; if (c.state === 'rundown') return 'down'; if (c.state === 'bed') return 'cot'; if (c.awake) return 'here'; return G.hour >= 22 || G.hour < 6 ? 'asleep' : 'home';
  }
  /** The person, wherever they are and whatever they are at. */
  person(c, { at = null, size = 0.19, small = false } = {}) {
    const G = this.G, B = c.body, how = this.how(c), o = this.lodging.o, wide = !tall(), off = at || (wide ? [0.42, 0.16] : [-0.05, 0.24]), S = { key: `p:${c.dna.id}`, who: c, her: false, soft: 1 };
    if (small || ['home', 'asleep', 'gone'].includes(how)) {
      const asleep = !small && how === 'asleep', gone = !small && how === 'gone'; let undo;
      const frame = { size: small ? 0.76 : size, fov: small ? 22 : 36, at: small ? [0, -0.02] : off, most: 9, least: 0.5 };
      // stood where she can be looked at (or laid), before the camera is placed: it wants to know how tall they are
      const set = () => { undo = hold(B); B.env.targets = {}; B.pos.set(o.x, 0, o.z); const A = B.anim; A.overlay = null; if (asleep) { B.env.surfaceY = 0.5; B.yaw = 0; A.play('sleep', { fade: 0, from: 1 }); } else { B.yaw = small ? 0.1 : 0.32; A.play('idle', { fade: 0, from: 1.2 }); } A.look = { target: asleep || gone ? null : V(o.x + 0.25, 1.62, o.z + 2.4), weight: asleep || gone ? 0 : 0.85, yaw: 0, pitch: 0 }; still(B, small ? 5 : 14); setLevel(B, 0.9, 0.0008); return faceOf(B); };
      const f = set(); undo(); const shot = asleep ? this._frame(B, f, 0.62, 0.82, { ...frame, size: size * 1.15, room: 1.9 }) : this._frame(B, f, small ? 0.34 : 0.05, 0.02, frame);
      return { ...S, ...shot, room: G.rooms.home, focus: G.home.door.outside, prepare: () => { set(); return () => { undo(); this.lodging.put(); }; }, light: () => this.lodging.light({ asleep, gone }) };
    }
    const room = G.rooms.of(B.pos), low = how === 'down' || how === 'cot'; let F = faceOf(B); const was = B.isNear; if (!was) { const u = hold(B); still(B, 1); F = faceOf(B); u(); }
    const face = how === 'down' ? B.yaw + 0.5 : B.yaw, pitch = low ? 0.62 : 0.03, fov = 36, want = (B.near.char.M.headH || 0.24) / (2 * Math.tan((fov * Math.PI) / 360) * size), dist = Math.min(low ? 1.9 : 2.6, want), l = [];
    for (const [i, a] of [0.22, -0.22, 0.5, -0.5, 0, 0.8, -0.8, 1.15, -1.15, 1.6, -1.6].entries()) { const yaw = face + a, r = this._clear(F, yaw, pitch, dist, [c]); const pen = r.pen + i * 0.05 + Math.abs(a) * 0.35 + (r.room < 0.9 ? 3 : 0); l.push({ pen, room: r.room, yaw }); }
    const make = (best) => { const shot = this._frame(B, F, best.yaw, pitch, { size: low ? size * 0.9 : size, fov, at: off, most: Math.max(0.8, best.room), room: best.room }); let undo;
    return { ...S, ...shot, room, focus: B.pos.clone(), hide: this._between(shot.pos, F, c), prepare: () => { undo = hold(B); if (!low) { const A = B.anim; A.look = { target: shot.pos.clone().lerp(F, 0.1), weight: how === 'caught' ? 0 : 0.9, yaw: 0, pitch: 0 }; } still(B, how === 'caught' ? 1 : 12); setLevel(B, 1, 0.0008); return () => { undo(); if (c.caught) G.still.people.stand(c); }; } }; };
    l.sort((a, b) => a.pen - b.pen); if (!room && (this._odd(B.pos) || l[0].pen > 0.9)) for (const q of l.slice(0, 3)) { const s = make(q); if (G.ui.faces.clear(s, { ...s, who: null, hide: new Set([...s.hide, c]) })) return s; } return make(l[0]);
  }

  /** Ilse, as she stands: from in front, far enough to one side to see the key on her back. In a tight place, or half way up a wall, in her own room. */
  ilse() {
    const G = this.G, P0 = G.player, B = P0.body, wide = !tall(), free = !['collapsed', 'door'].includes(P0.state) && !P0.move.high && !P0.move.owns, room = G.rooms.of(B.pos), lens = (F, yaw, d, fov) => ({ pos: V(F.x + Math.sin(yaw) * d, F.y - 0.1, F.z + Math.cos(yaw) * d), at: V(F.x, F.y - 0.2, F.z), fov, off: wide ? [-0.3, 0.1] : [-0.36, 0.13] }); let undo;
    const set = (away) => { undo = hold(B); B.env.targets = {}; const A = B.anim; if (away) { const o = this.lodging.o; B.pos.set(o.x, 0, o.z); B.yaw = 0; } if (P0.state !== 'seated' || away) { A.overlay = null; A.play('idle', { fade: 0, from: 1.1 }); } still(B, 12); return faceOf(B); };
    if (free) {
      const F = set(false), l = []; undo(); for (const [i, a] of [0.42, -0.42, 0.2, -0.2, 0.7, -0.7, 1.0, -1.0, 1.5, -1.5, 2.2, -2.2, 3.1].entries()) { const yaw = B.yaw + Math.min(0.42, Math.abs(a)) * Math.sign(a), turn = a - (yaw - B.yaw), r = this._clear(F, yaw + turn, 0, 2.4, [P0]); l.push({ pen: r.pen + i * 0.12, yaw: yaw + turn, turn, room: r.room }); } l.sort((a, b) => a.pen - b.pen);
      const make = (b) => { const d = Math.min(2.4, b.room), s = lens(F, b.yaw, d, Math.min(62, (2 * Math.atan(Math.tan((32 * Math.PI) / 360) * (2.4 / d)) * 180) / Math.PI)); return { key: 'ilse', ...s, room, focus: B.pos.clone(), hide: this._between(s.pos, F, null), soft: 0.7, prepare: () => { set(false); if (b.turn) { B.yaw += b.turn; still(B, 8); } return undo; } }; };
      const roomy = l.filter((b) => b.room > 1.5); if (roomy.length && (room || !this._odd(B.pos) && roomy[0].pen < 0.9)) return make(roomy[0]); for (const b of roomy.slice(0, 4)) { const s = make(b); if (G.ui.faces.clear(s, { ...s, her: false })) return s; }
    }
    const F = set(true); undo(); return { key: 'ilse', ...lens(F, 0.42, 2.4, 32), room: G.rooms.home, focus: G.home.door.outside, soft: 0.7, prepare: () => { set(true); return () => { undo(); this.lodging.put(); }; }, light: () => this.lodging.light({}) };
  }

  /** Over the roofs, to the Heartwell and the far grey: from the ridge the title is taken from. */
  roof() { const G = this.G, W = G.world, a = (248 * Math.PI) / 180, s = Math.sin(a), k = Math.cos(a), R = 21.5, y = Math.max(W.field?.floor(s * R, k * R, 40) || 0, 6.5) + 2.4; return { key: 'roof', pos: V(s * R, y, k * R), at: V(-s * 9, y - 5.2, -k * 9), fov: tall() ? 56 : 42, all: false, blur: 8, focus: V() }; }
  /** The last picture of a life: the city she made, from the roofs, with whatever stands in it and whoever is out. out: the hundred and first morning, with the grey gone back. */
  city(out = false) {
    const G = this.G, who = G.rule?.who, t = tall(), [deg, R, y, d] = { watch: [73, 19, 13, 3], share: [38, 18.5, 13, 4], mend: [72, 19, 13, 3] }[who] || [72, 19, 13, 3], a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), wind = out ? 1 : Math.max(0.17, G.reserveNow());
    return { key: 'city', pos: V(c * R, y, s * R), at: V(-c * d, t ? -3 : 0.8, -s * d), fov: t ? 62 : 44, hour: out ? 8.4 : 19.3, her: false, all: false, focus: V(), wind, light: () => { SHARED.uSurface.value.w *= 0.3; } /* somebody has swept */, prepare: () => { const u = UNIFORMS.uStill.value, x = u.x; u.x = Math.max(x, edge(wind)); return () => { u.x = x; }; } }; // (the plaza itself is always left)
  }
  /** The Heartwell, close, with its rings. */
  heart() { return { key: 'heart', pos: V(5.4, 1.5, 9.4), at: V(0, 3.1, 0), fov: tall() ? 52 : 38, blur: 5, her: false, focus: V(0, 0, 3) }; }
}
