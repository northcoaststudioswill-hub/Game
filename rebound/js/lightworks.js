// LUX LIGHTWORKS: the north-east lot. An old searchlight throws a beam along the canal fence.
// Crystal Moxie, ridden into it, bends the beam the way Kip faces; spinning mirrors bounce it.
// Three photocells, each lit by a different kind of shot (straight, by mirror, through a slot),
// power the factory shutter. Flicker, the moth who ran the place, gives you the Crystal form.
//   R1 straight: stand in the beam row and turn to face the photocell past the wall gap.
//   R2 mirror:   turn the mirror (Y) until it bounces the beam west behind the shed.
//   R3 slot:     a 1 m slot in the long wall; hold LT and aim through it at the far photocell.
import * as THREE from 'three';
import { Builder, bakeGroup, railMaterial } from './builder.js';
import { toon, world as wmat, outline } from './materials.js';
import * as TX from './textures.js';
import { damp, clamp } from './util.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const BEAM_Y = 0.55;
const EMIT = V3(56.6, BEAM_Y, -55);
const RECV = [V3(70, BEAM_Y, -36), V3(58, BEAM_Y, -42), V3(97, BEAM_Y, -36)];
const MIRRORS = [{ p: V3(72, 0, -42), a0: Math.PI / 4 }];
const PEDESTAL = V3(111, 0, -43.5);
const FLICKER = V3(64, 0, -37.5);
const UP = V3(0, 1, 0);
function ol(mesh, w = 0.03) { mesh.add(new THREE.Mesh(mesh.geometry, outline(w))); return mesh; }
const M = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; };

// Flicker: a moth in overalls with a hard-hat lamp that won't stay lit
function flickerModel() {
  const g = new THREE.Group();
  const fuzz = toon(0xeadcc0), wing = toon(0xb9a6d8), dark = toon(0x1a1220), overall = toon(0x3a6fb0), hat = toon(0xf2c230);
  const body = ol(M(new THREE.SphereGeometry(0.48, 16, 12), fuzz, 0, 0.95, 0)); body.scale.set(1, 1.25, 0.95); g.add(body);
  const bib = M(new THREE.CylinderGeometry(0.47, 0.5, 0.6, 16), overall, 0, 0.7, 0); g.add(bib);
  const head = ol(M(new THREE.SphereGeometry(0.4, 16, 12), fuzz, 0, 1.75, 0.05)); g.add(head);
  for (const sx of [-1, 1]) {
    const eye = M(new THREE.SphereGeometry(0.17, 12, 10), dark, 0.19 * sx, 1.78, 0.3); eye.scale.set(1, 1.15, 0.7); g.add(eye);
    g.add(M(new THREE.SphereGeometry(0.05, 8, 6), toon(0xffffff), 0.23 * sx, 1.85, 0.42));
    const ant = M(new THREE.CylinderGeometry(0.018, 0.018, 0.55, 5), dark, 0.13 * sx, 2.25, 0.05); ant.rotation.z = -0.35 * sx; g.add(ant);
    g.add(ol(M(new THREE.SphereGeometry(0.07, 8, 6), fuzz, 0.24 * sx, 2.5, 0.05), 0.015));
    const w = ol(M(new THREE.SphereGeometry(0.55, 14, 10), wing, 0.5 * sx, 1.3, -0.35), 0.02); w.scale.set(0.9, 1.25, 0.12); w.rotation.y = 0.5 * sx; g.add(w);
    const arm = ol(M(new THREE.CapsuleGeometry(0.08, 0.42, 4, 8), fuzz, 0.52 * sx, 1.0, 0.1), 0.02); arm.rotation.z = 0.35 * sx; g.add(arm);
    g.add(M(new THREE.CapsuleGeometry(0.1, 0.28, 4, 8), overall, 0.18 * sx, 0.28, 0));
  }
  const helm = ol(M(new THREE.SphereGeometry(0.42, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), hat, 0, 1.92, 0.04), 0.02); g.add(helm);
  const lamp = M(new THREE.CylinderGeometry(0.1, 0.12, 0.12, 12), toon(0xfff3c4, { emissive: 0x806020 }), 0, 2.08, 0.38); lamp.rotation.x = Math.PI / 2; g.add(lamp);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  bakeGroup(g, [lamp]);
  return { g, lamp };
}

export class Lightworks {
  constructor(game) {
    this.g = game;
    this.s = { met: false, lit: [false, false, false], mirrors: MIRRORS.map((m) => m.a0), open: false, got: false };
    this.charge = [0, 0, 0]; this.t = 0;
  }
  load(s) { if (s) { Object.assign(this.s, s); this.s.lit = (s.lit || [false, false, false]).slice(); this.s.mirrors = (s.mirrors || MIRRORS.map((m) => m.a0)).slice(); } this.apply(); }
  serialize() { return this.s; }
  get litCount() { return this.s.lit.filter(Boolean).length; }

  build() {
    const g = this.g, S = g.scene, cw = g.world;
    const B = new Builder(S, cw); B.railMat = railMaterial();
    const brick = wmat(TX.get('brick')), conc = wmat(TX.get('concrete')), metal = wmat(TX.get('metal')), roof = wmat(TX.get('asphalt'), 0x8a8088);
    const hazard = wmat(TX.get('hazard')), dark = toon(0x2a2530);
    // the factory: walls around a hollow floor, a doorway in the west face (z -46..-41)
    const fx0 = 100, fx1 = 122, fz0 = -58, fz1 = -36, fh = 10;
    B.aabb(fx0, fx0 + 1, 0, fh, fz0, -46, brick, { uv: 4 }); B.aabb(fx0, fx0 + 1, 0, fh, -41, fz1, brick, { uv: 4 });
    B.aabb(fx0, fx0 + 1, 4.5, fh, -46, -41, brick, { uv: 2 });
    B.aabb(fx1 - 1, fx1, 0, fh, fz0, fz1, brick, { uv: 4 });
    B.aabb(fx0 + 1, fx1 - 1, 0, fh, fz0, fz0 + 1, brick, { uv: 4 }); B.aabb(fx0 + 1, fx1 - 1, 0, fh, fz1 - 1, fz1, brick, { uv: 4 });
    B.aabb(fx0, fx1, fh, fh + 0.5, fz0, fz1, roof);
    B.add(new THREE.PlaneGeometry(20, 20).rotateX(-Math.PI / 2), conc, 111, 0.045, -47);
    B.add(new THREE.PlaneGeometry(46, 22).rotateX(-Math.PI / 2), wmat(TX.get('concrete'), 0xb0a898), 77, 0.025, -47); // the yard
    // yard walls: the long wall with its slot, the short west wall, the shed screen
    const wh = 2.4;
    B.aabb(74, 87.6, 0, wh, -48.3, -47.7, conc, { uv: 3 }); B.aabb(88.6, fx0, 0, wh, -48.3, -47.7, conc, { uv: 3 });
    B.aabb(54, 69, 0, wh, -48.3, -47.7, conc, { uv: 3 });
    B.aabb(60, 68, 0, wh, -45.3, -44.7, metal, { uv: 2 });
    for (const x of [87.6, 88.7]) B.aabb(x - 0.1, x, wh - 0.02, wh + 0.03, -48.35, -47.65, hazard, { uv: 1, collide: false }); // marks the slot
    // searchlight: drum lamp on a yoke on a plinth, aimed east along the beam row
    B.box(55.2, 0, -55, 1.6, 0.5, 1.6, conc, { uv: 1, tags: { noCam: true } });
    B.add(new THREE.CylinderGeometry(0.07, 0.07, 0.9, 8), dark, 54.9, 0.95, -55.55); B.add(new THREE.CylinderGeometry(0.07, 0.07, 0.9, 8), dark, 54.9, 0.95, -54.45);
    B.add(new THREE.CylinderGeometry(0.5, 0.42, 1.1, 16).rotateZ(Math.PI / 2), metal, 55.6, BEAM_Y + 0.05, -55);
    B.add(new THREE.CircleGeometry(0.44, 18).rotateY(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xfff6d0 }), 56.16, BEAM_Y + 0.05, -55);
    // photocells: glass domes on short posts, each with a lamp that latches on
    this.cells = RECV.map((p, i) => {
      B.cyl(p.x, 0, p.z, 0.22, BEAM_Y - 0.2, dark, { seg: 10, collide: false });
      cw.add({ type: 'cyl', x: p.x, z: p.z, y0: 0, y1: BEAM_Y + 0.5, r: 0.5, tags: { noCam: true }, ref: { cell: i } });
      const dome = M(new THREE.SphereGeometry(0.5, 18, 12), new THREE.MeshStandardMaterial({ color: 0x9adfff, roughness: 0.1, metalness: 0.2, emissive: 0x000000 }), p.x, BEAM_Y, p.z);
      S.add(ol(dome, 0.02));
      return { p, dome, i };
    });
    // the mirror: a round mirror on a turntable post; Y turns it 45°
    this.mirrors = MIRRORS.map((m, i) => {
      const grp = new THREE.Group(); grp.position.copy(m.p); S.add(grp);
      grp.add(ol(M(new THREE.CylinderGeometry(0.55, 0.65, 0.2, 16), dark, 0, 0.1, 0), 0.02));
      grp.add(M(new THREE.CylinderGeometry(0.06, 0.06, 1.1, 8), toon(0x9aa3ad), 0, 0.55, 0));
      const head = new THREE.Group(); head.position.y = BEAM_Y; grp.add(head);
      const frame = ol(M(new THREE.TorusGeometry(0.55, 0.07, 8, 24), toon(0xf2c230), 0, 0, 0), 0.015); head.add(frame);
      const glass = M(new THREE.CircleGeometry(0.52, 24), new THREE.MeshStandardMaterial({ color: 0xdff6ff, roughness: 0.05, metalness: 0.9 }), 0, 0, 0.01); head.add(glass);
      const back = M(new THREE.CircleGeometry(0.52, 24).rotateY(Math.PI), dark, 0, 0, -0.01); head.add(back);
      const col = cw.add({ type: 'cyl', x: m.p.x, z: m.p.z, y0: 0, y1: 1.2, r: 0.4, tags: { noCam: true }, ref: { mirror: i } });
      return { i, grp, head, col, p: m.p, a: this.s.mirrors[i], shown: this.s.mirrors[i] };
    });
    // sign and the three indicator bulbs over the door
    const t = TX.signTexture('LUX LIGHTWORKS', '#1a1030', '#fff3c4', 512, 74);
    this.signMat = new THREE.MeshBasicMaterial({ map: t, color: 0x555555 });
    const sign = M(new THREE.PlaneGeometry(14, 2), this.signMat, fx0 - 0.05, 7.4, -47); sign.rotation.y = -Math.PI / 2; S.add(sign);
    this.bulbs = [-45, -43.5, -42].map((z) => { const b = M(new THREE.SphereGeometry(0.28, 12, 8), new THREE.MeshBasicMaterial({ color: 0x3a3440 }), fx0 - 0.25, 5.3, z); S.add(b); return b; });
    // the shutter (slides up when all three photocells are lit)
    this.shutterM = M(new THREE.BoxGeometry(0.4, 4.5, 5), wmat(TX.get('shutter')), fx0 + 0.5, 2.25, -43.5); this.shutterM.castShadow = true; S.add(this.shutterM);
    this.shutter = cw.add({ type: 'box', x: fx0 + 0.5, z: -43.5, y0: 0, y1: 4.5, hx: 0.2, hz: 2.5, ref: { shutter: true } });
    this.open = 0;
    // the prize: a crate with a goo hook painted on it, glowing on a pallet
    const prize = new THREE.Group(); prize.position.copy(PEDESTAL); S.add(prize);
    prize.add(ol(M(new THREE.BoxGeometry(1.6, 0.25, 1.6), toon(0x8a5a3a), 0, 0.12, 0), 0.02));
    prize.add(ol(M(new THREE.BoxGeometry(1.1, 1.1, 1.1), toon(0x9be22d, { emissive: 0x1f4a08 }), 0, 0.8, 0), 0.03));
    prize.add(M(new THREE.TorusGeometry(0.3, 0.07, 8, 18), toon(0x2a2530), 0, 0.85, 0.56));
    this.prize = prize;
    // Flicker
    const fm = flickerModel(); fm.g.position.copy(FLICKER); fm.g.rotation.y = -Math.PI / 2; S.add(fm.g); this.fm = fm;
    g.entities.npcs.push({ id: 'flicker', name: 'Flicker', g: fm.g, p: FLICKER.clone(), r: 3, pitch: 2.2 });
    B.finish(true);
    // the beam: a bright core and a soft glow per segment, plus a flare where it ends
    const geo = new THREE.CylinderGeometry(1, 1, 1, 10, 1, true); geo.translate(0, 0.5, 0);
    const core = new THREE.MeshBasicMaterial({ color: 0xffe680, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false });
    const glow = new THREE.MeshBasicMaterial({ color: 0xffb838, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false });
    this.segs = [];
    for (let i = 0; i < 8; i++) {
      const a = new THREE.Mesh(geo, core), b = new THREE.Mesh(geo, glow); a.frustumCulled = b.frustumCulled = false; a.visible = b.visible = false;
      S.add(a); S.add(b); this.segs.push([a, b]);
    }
    this.flare = M(new THREE.SphereGeometry(0.35, 12, 8), glow.clone(), 0, 0, 0); this.flare.material.opacity = 0.6; S.add(this.flare);
    this.apply();
  }

  // reflect save state in the world (bulbs, mirror angle, shutter, prize)
  apply() {
    if (!this.cells) return;
    this.cells.forEach((c, i) => { c.dome.material.emissive.setHex(this.s.lit[i] ? 0xffd060 : 0x000000); this.bulbs[i].material.color.setHex(this.s.lit[i] ? 0xffe14a : 0x3a3440); });
    this.mirrors.forEach((m, i) => { m.a = this.s.mirrors[i]; });
    if (this.s.open) this.open = 1;
    this.prize.visible = !this.s.got;
    this.signMat.color.setHex(this.s.open ? 0xffffff : 0x555555);
  }

  // ------------------------------------------------------------ beam tracing
  trace() {
    const g = this.g, W = g.world, mox = g.moxie, pl = g.player;
    const o = EMIT.clone(), d = V3(1, 0, 0), segs = [], hits = new Set();
    let last = null, prism = false;
    const tmp = new THREE.Vector3();
    for (let n = 0; n < 8; n++) {
      let best = W.raycast(o, d, 140, false), kind = 'wall', obj = null;
      // Moxie (any form blocks it; crystal bends or passes it)
      if (last !== mox) {
        const t = raySphere(o, d, mox.pos, mox.radius * 0.95);
        if (t !== null && t < best) { best = t; kind = 'mox'; obj = mox; }
      }
      for (const m of this.mirrors) if (last !== m && Math.abs(o.y - BEAM_Y) < 0.6) { const t = rayCyl(o, d, m.p, 0.5); if (t !== null && t < best) { best = t; kind = 'mirror'; obj = m; } }
      for (const c of this.cells) if (Math.abs(o.y - c.p.y) < 0.55) { const t = rayCyl(o, d, c.p, 0.6); if (t !== null && t < best) { best = t; kind = 'cell'; obj = c; } }
      const end = tmp.copy(o).addScaledVector(d, best);
      segs.push([o.clone(), end.clone()]);
      if (kind === 'mox') {
        if (mox.form !== 'crystal') break;
        last = mox;
        if (mox.state === 'ridden' && pl.mode === 'crystal') { // bend it the way Kip faces
          o.copy(mox.pos); d.set(Math.sin(pl.yaw), 0, Math.cos(pl.yaw)); prism = true;
        } else o.copy(end); // loose crystal: light passes straight through
        continue;
      }
      if (kind === 'mirror') {
        const nrm = V3(Math.sin(obj.shown), 0, Math.cos(obj.shown)), dn = d.dot(nrm);
        if (dn >= 0) break; // the painted back
        d.addScaledVector(nrm, -2 * dn); d.y = 0; d.normalize(); o.copy(end); last = obj;
        continue;
      }
      if (kind === 'cell') hits.add(obj.i);
      break;
    }
    return { segs, hits, prism };
  }

  update(dt) {
    if (!this.cells) return;
    const g = this.g, pl = g.player;
    this.t += dt;
    const near = Math.hypot(pl.pos.x - 85, pl.pos.z + 46) < 80;
    // mirrors: Y beside one turns it 45°, and it swings round smoothly
    for (const m of this.mirrors) {
      m.shown = m.shown + clamp(m.a - m.shown, -dt * 5, dt * 5);
      m.head.rotation.y = m.shown;
      if (Math.hypot(pl.pos.x - m.p.x, pl.pos.z - m.p.z) < 2.2 && Math.abs(pl.pos.y) < 1.5 && Math.abs(m.a - m.shown) < 0.01) {
        g.prompt(true, 'Turn the mirror', () => {
          m.a += Math.PI / 4; this.s.mirrors[m.i] = m.a; g.audio.clank(); g.save();
          if (!this.mirrorHint) { this.mirrorHint = true; g.hud.toast('The mirror turns 45°. Light bounces off the shiny side.'); }
        });
      }
    }
    // the beam
    const tr = near ? this.trace() : { segs: [], hits: new Set(), prism: false };
    this.segs.forEach(([a, b], i) => {
      const s = tr.segs[i];
      a.visible = b.visible = !!s;
      if (!s) return;
      const dir = s[1].clone().sub(s[0]), len = dir.length();
      for (const [m, r] of [[a, 0.08], [b, 0.3 + Math.sin(this.t * 9 + i) * 0.03]]) {
        m.position.copy(s[0]); m.quaternion.setFromUnitVectors(UP, dir.clone().normalize()); m.scale.set(r, len, r);
      }
    });
    const lastSeg = tr.segs[tr.segs.length - 1];
    this.flare.visible = !!lastSeg; if (lastSeg) { this.flare.position.copy(lastSeg[1]); this.flare.scale.setScalar(1 + Math.sin(this.t * 20) * 0.15); }
    // a prism shot scores once per combo; the first time also explains itself
    if (tr.prism && !this._prismCombo && g.combo) {
      g.combo.add('Prism', 120, 0.5); this._prismCombo = true;
      if (!this.prismHint) { this.prismHint = true; g.hud.toast('The gem bends the beam! Turn to aim it. Hold {manual} to stand still and aim finely.'); }
    }
    if (!g.combo.active) this._prismCombo = false;
    // photocells: a second and a half in the beam lights one for good
    for (const c of this.cells) {
      const i = c.i;
      if (this.s.lit[i]) continue;
      if (tr.hits.has(i)) {
        this.charge[i] += dt;
        c.dome.material.emissive.setRGB(this.charge[i] * 0.6, this.charge[i] * 0.45, 0);
        if (this.charge[i] >= 1.2) this.light(i);
      } else if (this.charge[i] > 0) { this.charge[i] = Math.max(0, this.charge[i] - dt * 2); c.dome.material.emissive.setRGB(this.charge[i] * 0.6, this.charge[i] * 0.45, 0); }
    }
    // shutter and prize
    const want = this.s.open ? 1 : 0;
    this.open = damp(this.open, want, 2.5, dt);
    this.shutterM.position.y = 2.25 + this.open * 4.2;
    this.shutter.enabled = this.open < 0.6;
    if (this.s.open && !this.s.got) {
      this.prize.rotation.y += dt;
      this.prize.position.y = PEDESTAL.y + Math.abs(Math.sin(this.t * 2)) * 0.08;
      if (Math.hypot(pl.pos.x - PEDESTAL.x, pl.pos.z - PEDESTAL.z) < 1.9 && pl.pos.y < 2) this.claim();
    }
    // Flicker's hard-hat lamp: flickers until the Lightworks runs again
    const on = this.s.open || (Math.sin(this.t * 13) > -0.2 && Math.sin(this.t * 3.1) > -0.6);
    this.fm.lamp.material.emissive.setHex(on ? 0xffe08a : 0x201808);
    this.fm.g.position.y = FLICKER.y + Math.sin(this.t * 2.4) * 0.05;
  }

  light(i) {
    const g = this.g, c = this.cells[i];
    this.s.lit[i] = true; this.charge[i] = 0;
    g.audio.beam(true); g.fx.burst(c.p, [0xffe14a, 0xfff6d0], 24, 4); g.combo.add('Photocell', 400);
    this.apply();
    const n = this.litCount;
    if (n < 3) g.hud.toast(`Photocell ${n}/3 lit!`, 'good');
    else { this.s.open = true; this.apply(); g.audio.bigCollect(); g.celebrate(); g.hud.toast('All three lit! The Lightworks shutter is rising!', 'good'); }
    g.save();
  }
  claim() {
    const g = this.g;
    this.s.got = true; this.apply();
    g.playground.give('hook'); g.addBolts(25, PEDESTAL);
    g.celebrate(); g.audio.bigCollect(); g.fx.burst(PEDESTAL.clone().setY(1), [0x9be22d, 0xffe14a], 36, 6);
    g.dialog([
      ['Flicker', 'The Lightworks hums again! Every neon sign in the city just blinked. Did you see? Did you SEE?'],
      ['Flicker', 'That crate is a GOO HOOK GANTRY. We built them for hanging signs. You... hang yourself from them, I suppose. Gooily.'],
      ['Kip', 'Gooily.'],
      ['Flicker', 'Oh! And the neon test bench at the back is warm again. Three tubes, three colours. The filter wheel by the lamp sets the colour.'],
      ['Flicker', 'One more thing. Even with the Lightworks running, the street lamps keep dimming. Something in the dirt lot south of the construction site is drinking the power. Something BIG.'],
    ], () => { g.hud.toast('New playground piece: Goo Hook Gantry (+25 bolts)'); g.save(); });
  }
  onShatter() { if (!this.shatterHint && this.s.met) { this.shatterHint = true; this.g.hud.toast('Moxie reforms as a ball. Cycle back to Crystal any time.'); } }

  objective() {
    const s = this.s;
    if (!s.met) return { text: 'The lights are dying: meet Flicker at LUX Lightworks (north-east lot)', at: FLICKER.clone().setY(2) };
    if (!s.open) {
      const i = s.lit.findIndex((x) => !x);
      return { text: `Relight LUX Lightworks: photocells ${this.litCount}/3 (ride Crystal into the searchlight beam)`, at: RECV[i].clone().setY(2) };
    }
    return { text: 'Grab the prize inside LUX Lightworks', at: PEDESTAL.clone().setY(2) };
  }

  talk(id) {
    if (id !== 'flicker') return false;
    const g = this.g, s = this.s;
    if (!s.met) {
      g.dialog([
        ['Flicker', 'Eep! A visitor. Sorry, I startle. Moth thing. Also the dark. Mostly the dark.'],
        ['Flicker', 'This is LUX Lightworks. We made every neon sign in Scrap City. Then the power died and the shutter locked with the good stuff inside.'],
        ['Flicker', 'The old searchlight by the canal fence still burns. Bend that beam into the three photocells and the doors open.'],
        ['Kip', 'Bend light. With what?'],
        ['Flicker', 'With THIS: the prism lens from the lighthouse lamp. Cracked, but... oh. Oh no. Your ball ate it.'],
        ['Moxie', '*tink!* (Moxie goes clear and glassy. Light wobbles through it.)'],
        ['Flicker', 'Ride it into the beam and the beam goes where you face. Hold {manual} to stand still and aim. Mirrors turn with {grab}. And please don\'t drop it from anywhere high.'],
      ], () => { s.met = true; g.unlock('crystal'); });
      return true;
    }
    if (!s.open) {
      g.dialog([['Flicker', `${this.litCount} of 3 photocells. One you can see straight from the beam, one needs the mirror to look behind the shed, and one hides past the slot in the long wall. Aim with {manual}, gently.`]]);
      return true;
    }
    g.dialog([['Flicker', s.got ? 'Every sign in the city, glowing. I may cry. Moths cry. Look it up.' : 'Go in, go in! The crate on the pallet is yours.']]);
    return true;
  }
}

// ray helpers (direction normalised; horizontal cylinder test ignores y)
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
