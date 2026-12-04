// THE NEON TEST BENCH: inside LUX Lightworks, once the shutter is up. A second searchlight on the back
// wall shines north through a colour wheel (Y turns it: clear, red, green, blue). Three neon tubes each
// light only in their own colour, for a quarter of a second of beam:
//   red   on the north wall, in plain sight of the beam;
//   green in a pocket behind a partition: ride up the beam and turn east into it;
//   blue  on the south wall behind a crate stack: only the sliding mirror can reach it, so time it.
// All three light the LUX sign over the bench; the reward is a Neon Rail for The Playground.
import * as THREE from 'three';
import { Builder } from './builder.js';
import { toon, world as wmat, outline } from './materials.js';
import * as TX from './textures.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const Y = 0.55;
const EMIT = V3(111, Y, -56.3);
export const COLORS = [
  { name: 'clear', hex: 0xfff6d0, glow: 0xffd98a },
  { name: 'red', hex: 0xff4050, glow: 0xff2030 },
  { name: 'green', hex: 0x50ff70, glow: 0x20e040 },
  { name: 'blue', hex: 0x50a0ff, glow: 0x2060ff },
];
// tubes: where they sit, which way they face, which colour lights them
export const TUBES = [
  { c: 1, p: V3(104, Y, -37.4), n: V3(0, 0, -1) },
  { c: 2, p: V3(120.6, Y, -39.5), n: V3(-1, 0, 0) },
  { c: 3, p: V3(104, Y, -56.6), n: V3(0, 0, 1) },
];
const WHEEL = V3(111, 0, -55.1);
const SLIDE = { x0: 102.5, x1: 109.5, z: -46, period: 7 };
const LATCH = 0.25;
const UP = V3(0, 1, 0);
const M = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; };
function ol(mesh, w = 0.02) { mesh.add(new THREE.Mesh(mesh.geometry, outline(w))); return mesh; }

export class NeonBench {
  constructor(game) {
    this.g = game; this.t = 0;
    this.s = { color: 0, lit: [false, false, false], done: false };
    this.charge = [0, 0, 0];
  }
  serialize() { return this.s; }
  load(s) { if (s) { Object.assign(this.s, s); this.s.lit = (s.lit || [false, false, false]).slice(); } this.apply(); }
  get on() { return !!this.g.lux?.s.open; }

  build() {
    const g = this.g, S = g.scene, cw = g.world;
    const B = new Builder(S, cw);
    const dark = toon(0x2a2530), crate = wmat(TX.get('crate')), metal = wmat(TX.get('metal'));
    // the partition that hides the green tube's pocket, and the crate stack in front of the blue tube
    B.aabb(113, 121, 0, 2.4, -42.4, -41.8, metal, { uv: 2 });
    for (const [x, z] of [[106.4, -54], [108.2, -54], [106.4, -51.8], [108.2, -51.8]]) B.box(x, 0, z, 1.8, 2.4, 2.2, crate, { uv: 1 });
    // the second searchlight, on the back wall, and the mirror track
    B.box(111, 0, -56.6, 1.4, 0.3, 0.8, dark, { collide: false });
    B.add(new THREE.CylinderGeometry(0.42, 0.36, 0.9, 16).rotateX(Math.PI / 2), metal, 111, Y, -56.6);
    B.add(new THREE.BoxGeometry(SLIDE.x1 - SLIDE.x0 + 1.4, 0.06, 0.5), toon(0x6a6470), (SLIDE.x0 + SLIDE.x1) / 2, 0.08, SLIDE.z);
    // the LUX sign over the bench: three neon letters that light as their tubes do
    this.letters = ['L', 'U', 'X'].map((ch, i) => {
      const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
      x.font = '900 112px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 10;
      x.strokeStyle = '#ffffff'; x.strokeText(ch, 64, 70);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
      const m = M(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshBasicMaterial({ map: t, transparent: true, color: 0x302838, depthWrite: false }), 114.4 - i * 2.4, 6.2, -37.05);
      m.rotation.y = Math.PI; S.add(m); return m;
    });
    // tubes: a glass tube on a bracket, dark until lit
    this.tubes = TUBES.map((tb, i) => {
      const grp = new THREE.Group(); grp.position.copy(tb.p); grp.lookAt(tb.p.clone().add(tb.n)); S.add(grp);
      grp.add(ol(M(new THREE.BoxGeometry(1.5, 0.5, 0.15), dark, 0, 0, -0.12)));
      const glass = M(new THREE.CylinderGeometry(0.16, 0.16, 1.3, 12), new THREE.MeshBasicMaterial({ color: 0x3a3440 }), 0, 0, 0.08); glass.rotation.z = Math.PI / 2; grp.add(glass);
      const cap = M(new THREE.SphereGeometry(0.12, 10, 8), new THREE.MeshBasicMaterial({ color: COLORS[tb.c].hex }), 0, 0.38, 0); grp.add(cap); // tells you its colour
      return { ...tb, i, grp, glass };
    });
    // the colour wheel: four panes on a hub, the one in the beam is the beam's colour
    const wheel = new THREE.Group(); wheel.position.set(WHEEL.x, Y, WHEEL.z); S.add(wheel);
    wheel.add(ol(M(new THREE.CylinderGeometry(0.12, 0.12, 0.3, 10).rotateX(Math.PI / 2), dark, 0, 0, 0)));
    this.panes = COLORS.map((c, i) => {
      const a = (i / 4) * Math.PI * 2;
      const p = M(new THREE.CircleGeometry(0.42, 18), new THREE.MeshBasicMaterial({ color: i ? c.hex : 0xe8f4ff, transparent: true, opacity: i ? 0.6 : 0.25, side: THREE.DoubleSide }), Math.sin(a) * 0.62, Math.cos(a) * 0.62, 0);
      wheel.add(p); return p;
    });
    const post = M(new THREE.CylinderGeometry(0.06, 0.06, 1.2, 8), dark, 0, -0.55, 0); wheel.add(post);
    this.wheel = wheel; this.wheelA = 0;
    // the sliding mirror: glass on a carriage, 45° so it turns a westward beam south
    const mir = new THREE.Group(); S.add(mir);
    mir.add(ol(M(new THREE.BoxGeometry(0.9, 0.25, 0.7), dark, 0, 0.13, 0)));
    const head = new THREE.Group(); head.position.y = Y; head.rotation.y = Math.PI * 3 / 4; mir.add(head);
    head.add(ol(M(new THREE.TorusGeometry(0.5, 0.06, 8, 22), toon(0xff4fa3), 0, 0, 0), 0.015));
    head.add(M(new THREE.CircleGeometry(0.47, 22), new THREE.MeshStandardMaterial({ color: 0xdff6ff, roughness: 0.05, metalness: 0.9 }), 0, 0, 0.01));
    head.add(M(new THREE.CircleGeometry(0.47, 22).rotateY(Math.PI), dark, 0, 0, -0.01));
    this.mirror = { grp: mir, a: Math.PI * 3 / 4, p: V3(SLIDE.x0, 0, SLIDE.z) };
    this.mirrorCol = cw.add({ type: 'cyl', x: SLIDE.x0, z: SLIDE.z, y0: 0, y1: 1.1, r: 0.45, tags: { noCam: true }, ref: { neonMirror: true } });
    B.finish(true);
    // beam meshes
    const geo = new THREE.CylinderGeometry(1, 1, 1, 10, 1, true); geo.translate(0, 0.5, 0);
    const mat = (o) => new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false });
    this.segs = Array.from({ length: 6 }, () => { const a = new THREE.Mesh(geo, mat(1)), b = new THREE.Mesh(geo, mat(0.35)); a.frustumCulled = b.frustumCulled = false; a.visible = b.visible = false; S.add(a); S.add(b); return [a, b]; });
    this.apply();
  }

  apply() {
    if (!this.tubes) return;
    this.tubes.forEach((tb, i) => tb.glass.material.color.setHex(this.s.lit[i] ? COLORS[tb.c].hex : 0x3a3440));
    this.letters.forEach((l, i) => l.material.color.setHex(this.s.lit[i] ? COLORS[TUBES[i].c].hex : 0x302838));
  }
  turnWheel() {
    this.s.color = (this.s.color + 1) % COLORS.length;
    this.g.audio.clank(); this.g.audio.tone(500 + this.s.color * 120, 700 + this.s.color * 120, 0.12, 'triangle', 0.08);
    if (!this.hinted) { this.hinted = true; this.g.hud.toast('The filter wheel tints the beam. Each tube only lights in its own colour.'); }
    this.g.save();
  }

  trace() {
    const g = this.g, W = g.world, mox = g.moxie, pl = g.player;
    const o = EMIT.clone(), d = V3(0, 0, 1), segs = [], hits = [];
    let last = null;
    for (let n = 0; n < 6; n++) {
      let best = W.raycast(o, d, 40, false), kind = 'wall', obj = null;
      if (last !== mox) { const t = raySphere(o, d, mox.pos, mox.radius * 0.95); if (t !== null && t < best) { best = t; kind = 'mox'; } }
      if (last !== this.mirror && Math.abs(o.y - Y) < 0.6) { const t = rayCyl(o, d, this.mirror.p, 0.45); if (t !== null && t < best) { best = t; kind = 'mirror'; } }
      for (const tb of this.tubes) { const t = rayCyl(o, d, tb.p, 0.55); if (t !== null && t < best && Math.abs(o.y - Y) < 0.55) { best = t; kind = 'tube'; obj = tb; } }
      const end = o.clone().addScaledVector(d, best);
      segs.push([o.clone(), end]);
      if (kind === 'mox') {
        if (mox.form !== 'crystal') break;
        last = mox;
        if (mox.state === 'ridden' && pl.mode === 'crystal') { o.copy(mox.pos); d.set(Math.sin(pl.yaw), 0, Math.cos(pl.yaw)); } else o.copy(end);
        continue;
      }
      if (kind === 'mirror') {
        const nm = V3(Math.sin(this.mirror.a), 0, Math.cos(this.mirror.a)), dn = d.dot(nm);
        if (dn >= 0) break;
        d.addScaledVector(nm, -2 * dn); d.y = 0; d.normalize(); o.copy(end); last = this.mirror;
        continue;
      }
      if (kind === 'tube') hits.push(obj.i);
      break;
    }
    return { segs, hits };
  }

  update(dt) {
    if (!this.tubes) return;
    const g = this.g, pl = g.player;
    this.t += dt;
    // mirror slides on its track all the time
    const k = (Math.sin(this.t * Math.PI * 2 / SLIDE.period) + 1) / 2;
    this.mirror.p.x = SLIDE.x0 + (SLIDE.x1 - SLIDE.x0) * k;
    this.mirror.grp.position.set(this.mirror.p.x, 0, SLIDE.z); this.mirrorCol.x = this.mirror.p.x;
    // wheel turns to the chosen pane
    const want = -this.s.color * Math.PI / 2;
    this.wheelA += (want - this.wheelA) * Math.min(1, dt * 8); this.wheel.rotation.z = this.wheelA;
    const inside = pl.pos.x > 100 && pl.pos.x < 122 && pl.pos.z > -58 && pl.pos.z < -36;
    if (!this.on || !inside) { this.segs.forEach(([a, b]) => { a.visible = b.visible = false; }); return; }
    if (Math.hypot(pl.pos.x - WHEEL.x, pl.pos.z - WHEEL.z) < 2 && pl.pos.y < 1.5) g.prompt(true, `Turn the filter (${COLORS[(this.s.color + 1) % 4].name} next)`, () => this.turnWheel());
    const col = COLORS[this.s.color], tr = this.trace();
    this.segs.forEach(([a, b], i) => {
      const s = tr.segs[i]; a.visible = b.visible = !!s; if (!s) return;
      a.material.color.setHex(col.hex); b.material.color.setHex(col.glow);
      const dir = s[1].clone().sub(s[0]), len = dir.length(); dir.normalize();
      for (const [m, r] of [[a, 0.07], [b, 0.26]]) { m.position.copy(s[0]); m.quaternion.setFromUnitVectors(UP, dir); m.scale.set(r, len, r); }
    });
    // tubes: a quarter second of the right colour lights one for good; the wrong colour just flickers it
    this.tubes.forEach((tb, i) => {
      if (this.s.lit[i]) return;
      if (tr.hits.includes(i)) {
        if (this.s.color === tb.c) { this.charge[i] += dt; if (this.charge[i] >= LATCH) this.light(i); }
        else { tb.glass.material.color.setHex(Math.sin(this.t * 40) > 0 ? COLORS[this.s.color].hex : 0x3a3440); if (!this.wrongHint && this.s.color) { this.wrongHint = true; g.hud.toast('Wrong colour! Match the dot above the tube.'); } }
      } else { this.charge[i] = 0; tb.glass.material.color.setHex(0x3a3440); }
    });
  }
  light(i) {
    const g = this.g;
    this.s.lit[i] = true; this.apply();
    g.audio.beam(true); g.fx.burst(this.tubes[i].p, [COLORS[TUBES[i].c].hex, 0xffffff], 22, 4); g.combo.add('Neon', 350);
    const n = this.s.lit.filter(Boolean).length;
    if (n < 3) g.hud.toast(`Neon tube ${n}/3!`, 'good');
    else if (!this.s.done) {
      this.s.done = true; g.celebrate(); g.audio.bigCollect();
      g.playground.give('neon'); g.addBolts(40, this.tubes[i].p.clone());
      g.hud.toast('L-U-X! The sign is lit. New playground piece: Neon Rail (+40 bolts)', 'good');
    }
    g.save();
  }
  objective() {
    if (!this.on || this.s.done || !this.g.lux.s.got) return null;
    const n = this.s.lit.filter(Boolean).length;
    return { text: `Optional: light the Neon Test Bench inside LUX Lightworks (${n}/3 tubes)`, at: V3(111, 2, -47) };
  }
}

function raySphere(o, d, c, r) {
  const ox = o.x - c.x, oy = o.y - c.y, oz = o.z - c.z;
  const b = ox * d.x + oy * d.y + oz * d.z, cc = ox * ox + oy * oy + oz * oz - r * r;
  const disc = b * b - cc; if (disc < 0) return null;
  const t = -b - Math.sqrt(disc);
  return t > 0.05 ? t : null;
}
function rayCyl(o, d, c, r) {
  const ox = o.x - c.x, oz = o.z - c.z, a = d.x * d.x + d.z * d.z; if (a < 1e-6) return null;
  const b = ox * d.x + oz * d.z, cc = ox * ox + oz * oz - r * r;
  const disc = b * b - a * cc; if (disc < 0) return null;
  const t = (-b - Math.sqrt(disc)) / a;
  return t > 0.05 ? t : null;
}
