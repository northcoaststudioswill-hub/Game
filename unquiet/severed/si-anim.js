// Severed Identity: the actor. Four layers on one skeleton:
// Self (body, head, hands), Identity (garments), Control (wires + pigment), Echo (delayed rigs + their shadows).
import * as THREE from './three.module.min.js';
import { makeRig, BN, ARM_A, clamp, gripGeo } from './si-build.js';
import { surfMat, echoMat, shadowMat, G } from './si-mat.js';
const BLOB_G = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); let BLOB_M = null;
function blobMat() { if (BLOB_M) return BLOB_M; const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(8,8,14,.62)'); gr.addColorStop(.45, 'rgba(8,8,14,.32)'); gr.addColorStop(1, 'rgba(8,8,14,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  return BLOB_M = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false }); }
import { CLIPS, sampleClip } from './si-clips.js';

const fr = x => x - Math.floor(x), h1 = x => fr(Math.sin(x * 91.7) * 43758.5);
const nz = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return h1(i) + (h1(i + 1) - h1(i)) * u; };
const wrap = a => { while (a > Math.PI) a -= 6.2832; while (a < -Math.PI) a += 6.2832; return a; };
const HIST = 90, ID = new THREE.Matrix4();

function dress(built, rig, group, mats, flame) {
  const { geo, def, K } = built, out = {};
  for (const k of ['body', 'head', 'garment', 'wires']) {
    if (!mats[k]) continue; const m = new THREE.SkinnedMesh(geo[k], mats[k]); m.frustumCulled = false; group.add(m); m.bind(rig.skeleton, ID); out[k] = m;
  }
  const hsz = (def.hand || 1) * def.H / 1.75;
  for (let i = 0; i < (mats.hand ? 2 : 0); i++) {
    const m = new THREE.Mesh(geo.hand, mats.hand); m.scale.set(i ? -hsz : hsz, hsz, hsz); m.rotation.z = (i ? -1 : 1) * ARM_A; m.frustumCulled = false;
    rig.by[i ? 'handR' : 'handL'].add(m); out['hand' + i] = m;
  }
  if (def.prop === 'lamp' && flame !== false) {
    // a hand lantern: a bail through the fist and the lamp hanging from it. It always hangs straight down, whatever the arm is doing
    const lg = new THREE.Group(); lg.position.set(-.022, -.092, 0); rig.by.handR.add(lg); out.lantern = lg;
    const st = new THREE.Mesh(new THREE.TorusGeometry(.04, .006, 5, 14), mats.prop || mats.hand); st.position.y = -.04; st.frustumCulled = false; lg.add(st); out.prop = st;
    const brass = new THREE.MeshBasicMaterial({ color: 0x6a4c1c }), dark = new THREE.MeshBasicMaterial({ color: 0x1c1610 }), add = (g, m, y) => { const o = new THREE.Mesh(g, m); o.position.y = y; o.frustumCulled = false; lg.add(o); return o; };
    add(new THREE.ConeGeometry(.058, .05, 8), brass, -.1); add(new THREE.CylinderGeometry(.012, .012, .03, 6), brass, -.07); add(new THREE.CylinderGeometry(.056, .062, .022, 8), brass, -.262);
    for (let i = 0; i < 4; i++) { const b = add(new THREE.CylinderGeometry(.004, .004, .14, 4), dark, -.19); b.position.x = Math.cos(i * 1.571 + .785) * .05; b.position.z = Math.sin(i * 1.571 + .785) * .05; }
    add(new THREE.CylinderGeometry(.044, .044, .13, 8, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(...(def.lampCol || [1, .7, .2])), transparent: true, opacity: .28, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), -.19);
  }
  if (def.prop === 'rattle') {
    // Ode's weapons: the Torch, the Wick Pike, the Wire Hooks, the Bellbreaker and Kesh's antlers. All are built; one shows at a time.
    const m = mats.prop || mats.hand, brass = mats.brass || m;
    const mk = (hand, pos, rot) => { const g = new THREE.Group(); g.position.set(...pos); g.rotation.set(...rot); rig.by[hand].add(g); return g; };
    const add = (g, geo, y, mat = m) => { const o = new THREE.Mesh(geo, mat); o.position.y = y; o.frustumCulled = false; g.add(o); return o; };
    const pts = (g, ty, my) => { const tip = new THREE.Object3D(); tip.position.y = ty; g.add(tip); const mid = new THREE.Object3D(); mid.position.y = my; g.add(mid); return { tip, mid }; };
    const glow = (col, op = .9) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: flame === false ? op * .12 : op, blending: THREE.AdditiveBlending, depthWrite: false });
    const wood = mats.wood || m, salt = mats.salt || m;
    // the Torch: a wrapped haft of salt-pine, a brass cage at the head, and a teal flame the hush can't put out
    const r = mk('handR', [-.01, -.07, .03], [1.35, 0, -ARM_A]);
    add(r, new THREE.CylinderGeometry(.022, .028, .86, 7), .3, wood);
    for (let i = 0; i < 6; i++) add(r, new THREE.TorusGeometry(.03, .008, 4, 8), .0 + i * .05).rotation.x = Math.PI / 2;
    add(r, new THREE.CylinderGeometry(.06, .035, .1, 8), .72, brass);
    for (let i = 0; i < 4; i++) { const bar = add(r, new THREE.BoxGeometry(.008, .16, .008), .84, brass); const a = i * Math.PI / 2; bar.position.x = Math.cos(a) * .055; bar.position.z = Math.sin(a) * .055; }
    const fl = add(r, new THREE.SphereGeometry(.06, 10, 8), .86, glow(0x3fd6c8)); fl.scale.set(1, 1.6, 1); add(r, new THREE.SphereGeometry(.03, 8, 6), .85, glow(0xe8fffb, 1));
    // the Wick Pike: an iron pike with a burning wick lashed behind the blade
    const mic = mk('handR', [-.01, -.07, .03], [1.42, 0, -ARM_A]);
    add(mic, new THREE.CylinderGeometry(.016, .019, 1.5, 6), .35, wood);
    add(mic, new THREE.ConeGeometry(.04, .26, 4), 1.2); add(mic, new THREE.BoxGeometry(.16, .025, .02), 1.06);
    for (let i = 0; i < 3; i++) add(mic, new THREE.TorusGeometry(.022, .006, 4, 8), .92 + i * .04).rotation.x = Math.PI / 2;
    const wk = add(mic, new THREE.SphereGeometry(.035, 8, 6), 1.0, glow(0xffb347)); wk.scale.set(1, 1.7, 1); wk.position.x = .04;
    add(mic, new THREE.CylinderGeometry(.03, .022, .08, 6), -.42, brass);
    // the Wire Hooks: two salt-iron hooks on lengths of signal wire, one in each hand
    const hook = g => { const h = add(g, new THREE.TorusGeometry(.12, .018, 6, 14, Math.PI * 1.35), .2); h.rotation.z = -.5; add(g, new THREE.CylinderGeometry(.016, .016, .2, 6), .05, wood); add(g, new THREE.ConeGeometry(.022, .07, 4), .3).rotation.z = 1.9; for (let i = 0; i < 3; i++) add(g, new THREE.TorusGeometry(.02, .005, 4, 8), -.02 + i * .04).rotation.x = Math.PI / 2; return h; };
    const cR = mk('handR', [.02, -.08, .04], [1.2, 0, -ARM_A]), cL = mk('handL', [-.02, -.08, .04], [1.2, 0, ARM_A]);
    hook(cR); hook(cL);
    // the Bellbreaker: a clapper torn out of a Bellyard bell, on a haft of wagon axle
    const bass = mk('handR', [-.01, -.07, .03], [1.38, 0, -ARM_A]);
    add(bass, new THREE.CylinderGeometry(.024, .028, .95, 7), .38, wood);
    const hd = add(bass, new THREE.SphereGeometry(.13, 12, 10), .95, brass); hd.scale.set(1, 1.25, 1); add(bass, new THREE.CylinderGeometry(.05, .09, .12, 10), .8, brass);
    add(bass, new THREE.TorusGeometry(.11, .015, 4, 14), .95, brass).rotation.x = Math.PI / 2;
    // Kesh's antlers: salt-crystal antlers Kesh broke off for Ode, one in each hand, glowing where they snapped
    const ant = g => { add(g, new THREE.CylinderGeometry(.02, .028, .5, 6), .2, salt); const tines = [[.32, .5, .18], [.42, -.45, .16], [.5, .3, .14]];
      for (const [y, a, l] of tines) { const t = add(g, new THREE.ConeGeometry(.014, l, 5), y + l / 2 * Math.cos(a), salt); t.rotation.z = -a; t.position.x = Math.sin(a) * l / 2; }
      add(g, new THREE.ConeGeometry(.02, .18, 5), .52, salt); add(g, new THREE.SphereGeometry(.03, 8, 6), -.05, glow(0x9ffcf2)); };
    const hR = mk('handR', [.0, -.07, .04], [1.3, 0, -ARM_A]), hL = mk('handL', [.0, -.07, .04], [1.3, 0, ARM_A]);
    ant(hR); ant(hL);
    out.props = { rattle: [r], mic: [mic], cym: [cR, cL], bass: [bass], horns: [hR, hL] };
    out.pts = { rattle: pts(r, .9, .45), mic: pts(mic, 1.3, .65), cym: pts(cR, .3, .1), bass: pts(bass, 1.1, .55), horns: pts(hR, .6, .3) };
    out.prop = r; out.tip = out.pts.rattle.tip; out.mid = out.pts.rattle.mid; mic.visible = cR.visible = cL.visible = bass.visible = hR.visible = hL.visible = false;
    for (const g of [r, mic, cR, cL, bass, hR, hL]) g.traverse(o => { if (o.geometry && !o.geometry.attributes.aCol) {
      const n = o.geometry.attributes.position.count; o.geometry.setAttribute('aCol', new THREE.BufferAttribute(new Float32Array(n * 4).fill(1), 4));
      o.geometry.setAttribute('aFx', new THREE.BufferAttribute(new Float32Array(n * 4).map((v, i) => i % 4 === 1 ? 5 : i % 4 === 2 ? 9 : 0), 4)); } });
  }
  group.add(rig.root); return out;
}

const LQ = new THREE.Quaternion(), LS = new THREE.Quaternion(), LE = new THREE.Euler();
export class Actor {
  constructor(built, scene) {
    const d = built.def; this.built = built; this.def = d; this.P = d.pers; this.K = built.K; this.name = d.name;
    this.U = { uControl: { value: d.control || 0 }, uSeize: { value: 0 }, uDesat: { value: 0 } };
    this.group = new THREE.Group(); scene.add(this.group); this.rig = makeRig(built.K.J);
    const dark = d.tintFace || 1, sm = surfMat(this.U), hm = surfMat(this.U, [dark, dark, dark]);
    this.mesh = dress(built, this.rig, this.group, { body: sm, head: hm, garment: sm, wires: sm, hand: surfMat(this.U, d.skin), prop: surfMat(this.U, d.prop === 'rattle' ? [.34, .3, .26] : [.22, .15, .09]), brass: surfMat(this.U, [.66, .5, .2]), wood: surfMat(this.U, [.42, .17, .07]), salt: surfMat(this.U, [.9, .93, .92]) });
    if (this.mesh.prop && d.prop === 'lamp') { // flame
      const f = new THREE.Mesh(new THREE.SphereGeometry(.06, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(...(d.lampCol || [1, .7, .2])), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
      f.position.y = -.19; f.scale.setScalar(.7); (this.mesh.lantern || this.mesh.prop).add(f); this.flame = f;
      const pg = new Float32Array(f.geometry.attributes.position.count * 4).fill(1); this.mesh.prop.geometry.setAttribute('aCol', new THREE.BufferAttribute(new Float32Array(this.mesh.prop.geometry.attributes.position.count * 4).fill(1), 4));
      this.mesh.prop.geometry.setAttribute('aFx', new THREE.BufferAttribute(new Float32Array(this.mesh.prop.geometry.attributes.position.count * 4).map((v, i) => i % 4 === 1 ? 5 : i % 4 === 2 ? 9 : 0), 4));
    }
    // physical shadow: the real anatomy, flattened along the light
    const shm = shadowMat([.03, .035, .07, .5]); this.shadow = this.clones(this.rig, this.group, shm, 1);
    // contact shade: a soft dark pool right under the feet, so the body sits on the floor even where the long shadow is faint
    this.blob = new THREE.Mesh(BLOB_G, blobMat()); this.blob.position.y = .014; this.blob.scale.setScalar(.95 * d.H / 1.8); this.blob.renderOrder = -1; this.group.add(this.blob);
    // echoes: complete second and third bodies driven from this body's own past
    this.echo = [];
    for (let i = 0; i < 2; i++) {
      const g = new THREE.Group(); scene.add(g); const rig = makeRig(built.K.J), mat = echoMat(d.echo.cols[i], d.echo.add);
      const mesh = built.geo.hull ? dress({ ...built, geo: { ...built.geo, body: built.geo.hull, hand: built.geo.hullHand } }, rig, g, { body: mat }, false) // a hull echo is one mesh: no hands of its own
        : dress(built, rig, g, { body: mat, head: mat, garment: mat, hand: ECHO_Q.hands ? mat : null, prop: mat }, false);
      const e = { g, rig, mat, mesh, delay: i ? .34 : .16, off: new THREE.Vector3(), frozen: 0, snap: null, seed: 10 + i * 7.3 + d.H * 3 };
      Object.values(mesh).forEach(m => m.renderOrder = d.echo.add ? 3 : -1);
      if (i === 0 && ECHO_Q.shadow) { e.shMat = shadowMat(d.cantor ? [.07, .02, .12, .5] : [.02, .03, .08, .38], 1.15); e.sh = this.clones(rig, g, e.shMat, 2); }
      this.echo.push(e);
    }
    this.x = 0; this.z = 0; this.yaw = 0; this.vx = 0; this.vz = 0; this.phase = Math.random() * 6; this.amp = 0; this.lean = 0; this.snapT = 0;
    this.seed = d.H * 13.7; this.control = d.pers.k || 0; this.seize = 0; this.echoAmt = 0; this.burst = 0; this.dashT = 0; this.atkT = -1; this.sz = new Float32Array(8); this.szT = new Float32Array(8); this.szC = 0;
    this.fab = {}; for (const n of ['hemF', 'hemB', 'hemL', 'hemR', 'hood', 'cowl', 'scarf1', 'scarf2', 'hair']) this.fab[n] = { x: 0, z: 0, vx: 0, vz: 0 };
    this.slots = []; this.co = {}; this.dashW = 0; this.accL = 0; this.pvf = 0; this.idleT = 0; this.wasDash = false; this.stepS = 0;
    if (this.mesh.tip) this.trail = new Trail(scene, d.echo.cols[0]);
    this.hist = []; this.hi = 0; this.layers = { self: true, identity: true, control: true, echo: true };
  }
  clones(rig, group, mat, order) {
    const out = [];
    const G0 = this.built.geo;
    for (const k of G0.hull ? ['hull'] : G0.shadowHull ? ['shadowHull'] : ['body', 'head', 'garment']) { const m = new THREE.SkinnedMesh(G0[k], mat); m.frustumCulled = false; m.renderOrder = order; group.add(m); m.bind(rig.skeleton, ID); out.push(m); }
    const hsz = (this.def.hand || 1) * this.def.H / 1.75;
    for (let i = 0; i < (G0.hull ? 0 : 2); i++) { const m = new THREE.Mesh(G0.hullHand || G0.hand, mat); m.scale.set(i ? -hsz : hsz, hsz, hsz); m.rotation.z = (i ? -1 : 1) * ARM_A; m.frustumCulled = false; m.renderOrder = order; rig.by[i ? 'handR' : 'handL'].add(m); out.push(m); }
    return out;
  }
  // both echoes stop in this exact pose and hang there, fading: a finisher, a deflect, a shatter
  afterimage(hold = .5) { const cur = (this.hi - 1 + HIST) % HIST; if (!this.hist[cur]) return; this.echo.forEach((e, i) => { e.frozen = hold * (i ? .8 : 1); e.snap = cur; }); this.burst = Math.max(this.burst, 1.1); }
  dash() { if (this.dashT > 0) return; this.dashT = .2; this.burst = Math.max(this.burst, .6); this.freeze = [.0, .07]; }
  // play an authored clip on top of everything the body is already doing.
  // o.react layers it over the current action instead of replacing it; o.speed scales time; o.onHit fires at the clip's contact frame.
  play(name, o = {}) {
    const c = CLIPS[name]; if (!c) return null;
    if (!o.react) for (const sl of this.slots) if (!sl.react && !sl.out) sl.out = .07;
    const sl = { c, name, t: o.t || 0, sp: o.speed || 1, onHit: o.onHit, hitDone: false, react: !!o.react, f0: 0, w: o.snap ? 1 : 0, fin: o.fade || .05, trail: !!o.trail, out: 0 };
    this.slots.push(sl); this.idleT = 0; return sl;
  }
  busy() { return this.slots.some(s => !s.react && !s.out); }
  // performance: a looping move locked to a tempo. A clip with `beats` is authored at 120 BPM; at any other tempo it is
  // played faster or slower so every beat still lands on the beat. `at` is the song time, so a loop started late starts in step
  perform(name, bpm = 120, at = 0, fade = .25) {
    const c = CLIPS[name]; if (!c) return null; const sp = c.beats ? bpm / 120 : 1, len = c.dur / sp;
    return this.play(name, { speed: sp, t: c.loop ? ((at % len) + len) % len * sp : 0, fade });
  }
  setTempo(bpm) { for (const sl of this.slots) if (sl.c.beats) sl.sp = bpm / 120; }
  stopMoves(fade = .25) { for (const sl of this.slots) if (!sl.out) sl.out = fade; }
  // which of Ode's weapons is in hand
  setWeapon(w) {
    const sets = [this.mesh, ...this.echo.map(e => e.mesh)];
    for (const ms of sets) if (ms.props) for (const k in ms.props) if (Array.isArray(ms.props[k])) for (const g of ms.props[k]) g.visible = k === w;
    if (this.mesh.pts && this.mesh.pts[w]) { this.mesh.tip = this.mesh.pts[w].tip; this.mesh.mid = this.mesh.pts[w].mid; }
    this.weapon = w;
  }
  strike(n = 0) { return this.play(['slash1', 'slash2', 'slam'][n % 3], { onHit: () => { this.burst = 1; this.onHit && this.onHit(); }, trail: true }); }

  update(dt, t) {
    const c = this, P = c.P, b = c.rig.by, k = clamp(c.control, 0, 1), s = clamp(c.seize, 0, 1), H = c.def.H;
    if (c.dashT > 0) { c.dashT -= dt; const sp = 9.5; c.vx = Math.sin(c.yaw) * sp; c.vz = Math.cos(c.yaw) * sp; }
    const sp = Math.hypot(c.vx, c.vz), moving = sp > .05;
    if (moving && c.dashT <= 0) {
      const dy = wrap(Math.atan2(c.vx, c.vz) - c.yaw);
      if (k > .5) { c.snapT -= dt; if (c.snapT <= 0 && Math.abs(dy) > .2) { c.yaw += Math.sign(dy) * Math.min(Math.abs(dy), Math.PI / 4); c.snapT = .16; } }
      else c.yaw += dy * Math.min(1, dt * P.turn);
      c.lean += (clamp(dy, -1, 1) * .18 * (1 - k) - c.lean) * Math.min(1, dt * 6);
    } else c.lean *= 1 - Math.min(1, dt * 6);
    c.x += c.vx * dt; c.z += c.vz * dt;
    const sn = Math.min(sp / P.walk, 2), run = clamp(sn - 1, 0, 1);
    c.amp += ((moving ? 1 : 0) - c.amp) * Math.min(1, dt * 9);
    if (moving) c.phase += dt * P.cad * (.55 + .45 * sn) * 6.2832;
    let ph = c.phase; if (k > 0) { const q = 6.2832 / 8; ph += (Math.round(ph / q) * q - ph) * k * .85; }
    const A = c.amp, sw = Math.sin(ph), cw = Math.cos(ph), str = P.stride * .8 * (.6 + .4 * Math.min(sn, 1)) * A * (1 - .25 * k), free = (1 - k) * (1 - s * .8), R = run * A * (1 - k);
    for (let i = 0; i < c.rig.bones.length; i++) { const bn = c.rig.bones[i]; bn.rotation.set(0, 0, 0); bn.position.copy(c.rig.rest[i]); }
    // legs and pelvis
    // a step, not a scissor: the leg reaches further forward than back, the knee folds as the foot leaves the ground (and the heel
    // kicks up behind at a run), straightens to land, and gives a little under the weight
    for (const [th, sh, ft, f] of [[b.thighL, b.shinL, b.footL, ph], [b.thighR, b.shinR, b.footR, ph + Math.PI]]) {
      const sf = Math.sin(f), sc = Math.max(0, Math.cos(f + .3 * R)), lift = Math.pow(sc, 1.4);
      th.rotation.x = -(sf * str * (1 - .3 * R) + R * .18);
      sh.rotation.x = lift * ((1 - R) * 1.2 * str + R * 1.1) + .06 * A + R * .2 * Math.max(0, -Math.cos(f));
      ft.rotation.x = -(th.rotation.x + sh.rotation.x) * .62 + R * .3 * lift;
    }
    const br = Math.sin(t * P.breath * 6.2832 + c.seed) * (1 - .8 * k) * (1 - s);
    // walking rides highest as the legs pass; running sinks as the legs pass and floats as they part
    b.pelvis.position.y += ((Math.cos(ph * 2) * .014 - .012) * str * (1 - R) - (Math.cos(ph * 2) * .5 + .5) * .028 * R) * H + br * .0015;
    b.pelvis.rotation.y = sw * .14 * str * free; b.pelvis.rotation.z = cw * .045 * str * free - c.lean * .5;
    // idle weight shift: never quite symmetrical, never quite still
    const ws = (nz(t * .13 + c.seed * 3) - .5) * 2 * (1 - A) * free * (P.restless * .6 + .4);
    b.pelvis.rotation.z += ws * .05; b.pelvis.position.x += ws * .022; b.spine1.rotation.z = -ws * .06 - c.lean * .4; b.thighL.rotation.z = -ws * .05; b.thighR.rotation.z = -ws * .05;
    // spine
    const sl = P.slouch * (1 - k * .7);
    b.spine1.rotation.x = sl + .05 * A + R * .26 + (c.dashT > 0 ? .45 : 0); b.spine2.rotation.x = sl * .7 - br * .012; b.chest.rotation.x = sl * .5 - br * .02;
    b.chest.rotation.y = -sw * .13 * str * P.arm * free; b.spine2.rotation.y = -sw * .08 * str * free;
    // arms
    const rest = P.armRest, as = P.arm * A * (.3 + .06 * R) * (1 - .25 * k);
    b.uarmL.rotation.z = -rest * (1 - .2 * R) + k * .05; b.uarmR.rotation.z = rest * (1 - .2 * R) - k * .05; // a runner's elbows come in to the ribs
    b.uarmL.rotation.x = sw * as * (1 + P.asym) + sl * .5 + R * .08; b.uarmR.rotation.x = (-sw * (1 - k * .5) + sw * k * .5) * as * (1 - P.asym) + sl * .5 + R * .08;
    b.farmL.rotation.x = -(P.elbow + Math.max(0, -sw) * as * .35 + R * .5 + A * .1 + k * .1); b.farmR.rotation.x = -(P.elbow + Math.max(0, sw) * as * .35 + R * .5 + A * .1 + k * .1);
    b.clavL.rotation.z = br * .03 + k * .1 + P.asym * .1; b.clavR.rotation.z = -(br * .03 + k * .1 - P.asym * .1);
    if (P.clasp) { for (const [u, f, sg] of [[b.uarmL, b.farmL, 1], [b.uarmR, b.farmR, -1]]) { u.rotation.x = -.22; u.rotation.z = -sg * (rest - .05); f.rotation.x = -1.25; f.rotation.y = -sg * .9; } }
    if (P.hold) { b.uarmR.rotation.x = -.22 + sw * as * .2; b.farmR.rotation.x = -1.5; b.uarmR.rotation.z = rest * .82; b.handR.rotation.x = .15; } // a lamp carried close, at the chest, the way you'd carry one through the dark
    // carrying: whatever is in hand is held upright, forearm level, the swing kept small; clips take the arm back when they play
    if (c.def.prop === 'rattle') {
      let ov = 0; for (const q of c.slots) if (!q.react && !q.out) ov = Math.max(ov, q.w); else if (!q.react) ov = Math.max(ov, q.w * .999);
      const w = (1 - ov) * (1 - c.dashW), L = (a, v) => a + (v - a) * w, two = c.weapon === 'cym' || c.weapon === 'horns', heavy = c.weapon === 'bass';
      b.uarmR.rotation.x = L(b.uarmR.rotation.x, (heavy ? -.15 : -.38) + sw * as * .12 + R * .1); b.farmR.rotation.x = L(b.farmR.rotation.x, (heavy ? -1.45 : -1.2) - R * .12);
      b.uarmR.rotation.z = L(b.uarmR.rotation.z, rest * .78); b.handR.rotation.x = L(b.handR.rotation.x, heavy ? -.25 : .08);
      if (two) { b.uarmL.rotation.x = L(b.uarmL.rotation.x, -.38 - sw * as * .12 + R * .1); b.farmL.rotation.x = L(b.farmL.rotation.x, -1.2 - R * .12); b.uarmL.rotation.z = L(b.uarmL.rotation.z, -rest * .78); }
    }
    // restless hands and head: the small human adjustments
    const g1 = (nz(t * .4 + c.seed) - .5) * P.restless * free * (1 - A);
    b.farmL.rotation.x -= Math.max(0, g1) * .5; b.handL.rotation.x = -g1 * .5; b.handR.rotation.z = g1 * .3;
    // wrists turned in a touch, so a raised hand reads as a hand and not an open tray (the hand holding something is left alone)
    { const pr = -.38; b.handL.rotation.y += pr; if (c.def.prop !== 'rattle' && c.def.prop !== 'lamp') b.handR.rotation.y -= pr; }
    const look = (nz(t * .22 + c.seed * 5) - .5) * 1.5 * P.head * free * (1 - A * .6), nod = (nz(t * .31 + c.seed * 2) - .5) * .35 * P.head * free;
    b.neck.rotation.y = look * .35 - b.chest.rotation.y * .4; b.head.rotation.y = look * .65 - b.chest.rotation.y * .4 - b.pelvis.rotation.y;
    b.head.rotation.x = -sl * 1.6 - run * .15 + nod + (P.headDown || 0) * (1 - s) + (c.dashT > 0 ? -.3 : 0); b.head.rotation.z = P.tilt * free + ws * .04;
    b.eyeL.rotation.y = b.eyeR.rotation.y = look * .3 + (nz(t * 1.7 + c.seed) - .5) * .5 * free; b.eyeL.rotation.x = b.eyeR.rotation.x = -nod * .5 + .05;
    const worry = (nz(t * .25 + c.seed * 9) - .3) * P.restless * free + s; b.browL.position.y += worry * .004; b.browR.position.y += worry * .003; b.browL.rotation.z = -worry * .12; b.browR.rotation.z = worry * .12;
    b.jaw.rotation.x = Math.max(0, br) * .03 + s * .22;
    // dash: body thrown forward, arms trailing, one knee tucked
    c.dashW += ((c.dashT > 0 ? 1 : 0) - c.dashW) * Math.min(1, dt * (c.dashT > 0 ? 30 : 10));
    if (c.dashW > .01) {
      const w = c.dashW; b.spine2.rotation.x += .15 * w; b.uarmL.rotation.x += .9 * w; b.uarmR.rotation.x += .9 * w; b.uarmL.rotation.z -= .25 * w; b.uarmR.rotation.z += .25 * w;
      b.farmL.rotation.x -= .5 * w; b.farmR.rotation.x -= .5 * w; b.thighL.rotation.x = b.thighL.rotation.x * (1 - w) - .85 * w; b.shinL.rotation.x = b.shinL.rotation.x * (1 - w) + 1.3 * w;
      b.thighR.rotation.x = b.thighR.rotation.x * (1 - w) + .45 * w; b.shinR.rotation.x = b.shinR.rotation.x * (1 - w) + .35 * w; b.footR.rotation.x += .4 * w; b.pelvis.position.y += .05 * w * H / 1.75;
    }
    if (c.wasDash && c.dashT <= 0) { c.play('brake', { react: true, snap: true }); c.onStep && c.onStep(c.x, c.z, 2); }
    c.wasDash = c.dashT > 0;
    // momentum: starting leans into the step, stopping rocks back onto the heels
    const vfw = c.vx * Math.sin(c.yaw) + c.vz * Math.cos(c.yaw), acc = (vfw - c.pvf) / Math.max(dt, .001); c.pvf = vfw;
    c.accL += (clamp(acc * .012, -.35, .35) * (1 - k * .6) * (c.dashT > 0 ? 0 : 1) - c.accL) * Math.min(1, dt * 8);
    b.spine1.rotation.x += c.accL * .6; b.chest.rotation.x += c.accL * .3; b.head.rotation.x -= c.accL * .4;
    // footfalls
    const sg = sw > 0 ? 1 : -1; if (sg !== c.stepS && A > .6 && sp > .8) { c.stepS = sg; c.onStep && c.onStep(c.x + Math.cos(c.yaw) * .12 * sg, c.z - Math.sin(c.yaw) * .12 * sg, sp); }
    // idle habits
    if (!moving && !c.slots.length && s < .05 && c.def.fidget && c.dashT <= 0) { c.idleT += dt; const F = c.def.fidget, many = Array.isArray(F); if (c.idleT > (many ? 4.5 : 7 + (c.seed % 5))) { let f = F; if (many) { do f = F[Math.floor(Math.random() * F.length)]; while (f === c.lastFid); c.lastFid = f; } c.play(c.mood || f); c.idleT = -(many ? 3.5 : 6) * Math.random(); } } else if (moving) c.idleT = 0;
    // authored clips, layered additively
    let trailOn = 0;
    for (const sl of c.slots) {
      sl.t += dt * sl.sp; const cl = sl.c;
      sl.w = sl.out ? Math.max(0, sl.w - dt / sl.out * (sl.w > 0 ? 1 : 0) * 1) : Math.min(1, sl.w + dt / (sl.fin || .05));
      if (!cl.hold && !cl.loop && sl.t > cl.dur) sl.done = true; if (sl.out && sl.w <= 0) sl.done = true;
      const o = sampleClip(cl, cl.loop ? sl.t % cl.dur : sl.t, c.co), w = sl.w;
      for (const n of cl.bones) { const r = b[n].rotation, q = o[n]; r.x += q[0] * w; r.y += q[1] * w; r.z += q[2] * w; }
      b.pelvis.position.y += o.py * w * H / 1.75;
      const df = (o.f - sl.f0) * w * H / 1.75; sl.f0 = o.f; c.x += Math.sin(c.yaw) * df; c.z += Math.cos(c.yaw) * df;
      if (cl.hit != null && !sl.hitDone && sl.t >= cl.hit) { sl.hitDone = true; sl.onHit && sl.onHit(0); }
      if (cl.hits) { sl.hn = sl.hn || 0; while (sl.hn < cl.hits.length && sl.t >= cl.hits[sl.hn]) { sl.hn++; sl.onHit && sl.onHit(sl.hn); } } // extra contact frames: a flurry lands several times
      if (sl.trail && cl.hit != null && sl.t > cl.hit - .1 && sl.t < cl.hit + .13) trailOn = 1; // the whole cutting part of the swing, not just the instant of contact
    }
    c.slots = c.slots.filter(sl => !sl.done);
    // the shoulder goes with the arm: lift or reach and the collarbone rises with it, so the joint doesn't fold in on itself
    for (const [cv, ua, sg] of [[b.clavL, b.uarmL, 1], [b.clavR, b.uarmR, -1]]) { const lift = clamp(Math.max(0, -ua.rotation.x - .55) * .5 + Math.max(0, sg * ua.rotation.z) * .6, 0, 1.1), th = lift * .3;
      cv.rotation.z += sg * th; ua.rotation.z -= sg * th * .65; cv.rotation.y += sg * clamp(-ua.rotation.x - .9, 0, 1.4) * -.1; }
    // fingers: the hand that holds the torch stays closed on it; clips can open or clench either hand as they play
    if (c.mesh.lantern) { c.rig.by.handR.getWorldQuaternion(LQ).invert(); c.mesh.lantern.quaternion.copy(LQ).multiply(LS.setFromEuler(LE.set(Math.sin(t * 1.7 + c.seed) * .06 + c.vx * .03, 0, Math.sin(t * 2.3 + c.seed * 2) * .05))); }
    if (c.autoGrip) { let gR = (c.weapon && c.weapon !== 'none') || c.def.prop === 'lamp' ? 1 : 0, gL = c.weapon === 'cym' || c.weapon === 'horns' ? 1 : 0;
      for (const sl of c.slots) { const cl = sl.c, u = Math.min(1, sl.t / cl.dur); if (cl.gripR) gR += (cl.gripR(u) - gR) * sl.w; if (cl.gripL) gL += (cl.gripL(u) - gL) * sl.w; }
      const cell = c.def.fineHands ? .0032 : .0048; c.gripLv = c.gripLv || [-1, -1];
      [gL, gR].forEach((g, i) => { const lv = Math.round(clamp(g, 0, 1) * 3); if (lv !== c.gripLv[i]) { c.gripLv[i] = lv; const geo = gripGeo(lv / 3, cell); c.mesh['hand' + i].geometry = geo; if (c.shadow && c.shadow[3 + i] && !c.built.geo.hull && !c.built.geo.shadowHull) c.shadow[3 + i].geometry = geo; } }); }
    // soft elbows: an arm thrown out by a clip never locks straight; the further it goes, the more the elbow gives
    for (const [u, f, sg] of [[b.uarmL, b.farmL, 1], [b.uarmR, b.farmR, -1]]) {
      const out = Math.abs(u.rotation.x) + Math.max(0, sg * u.rotation.z + P.armRest) * .8;
      if (f.rotation.x > -.2 - out * .32) f.rotation.x += ((-.2 - out * .32) - f.rotation.x) * .7;
    }
    if (c.trail) c.trail.on = trailOn || c.dashT > 0 ? 1 : 0;
    // stilling (seize): the body is arranged from somewhere else, one decision at a time
    if (s > 0) {
      c.szC -= dt; if (c.szC <= 0) { c.szC = .18 + Math.random() * .55; for (let i = 0; i < 8; i++) if (Math.random() < .5) c.szT[i] = Math.random() * 2 - 1; }
      for (let i = 0; i < 8; i++) c.sz[i] += (c.szT[i] - c.sz[i]) * Math.min(1, dt * 22);
      const z = c.sz;
      b.spine2.rotation.x -= .26 * s; b.chest.rotation.x -= .16 * s; b.chest.rotation.z += z[6] * .12 * s;
      b.head.rotation.x += (-.5 + z[0] * .25) * s; b.head.rotation.z += z[1] * .45 * s; b.head.rotation.y += z[2] * .35 * s; b.neck.rotation.z += z[1] * .15 * s;
      b.uarmL.rotation.z += (.45 + z[3] * .35) * s; b.uarmR.rotation.z -= (.45 + z[4] * .35) * s; b.uarmL.rotation.x += z[5] * .3 * s; b.uarmR.rotation.x -= z[5] * .3 * s;
      b.farmL.rotation.x -= (.5 + z[4] * .4) * s; b.farmR.rotation.x -= (.5 + z[3] * .4) * s; b.handL.rotation.x = -(.7 + z[7] * .3) * s; b.handR.rotation.x = -(.7 - z[7] * .3) * s;
      b.clavL.rotation.z += Math.max(0, z[6]) * .3 * s; b.clavR.rotation.z -= Math.max(0, -z[6]) * .3 * s;
      b.pelvis.position.y += .035 * s * H / 1.75; b.footL.rotation.x += .32 * s; b.footR.rotation.x += .32 * s; b.thighL.rotation.x -= .05 * s; b.shinL.rotation.x += .1 * s;
      b.eyeL.rotation.x = b.eyeR.rotation.x = -.5 * s; b.eyeL.rotation.y = z[2] * .4; b.eyeR.rotation.y = -z[2] * .2;
    }
    // living fabric: each piece trails the body with its own weight
    const cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), vf = c.vx * sy + c.vz * cy, vs = c.vx * cy - c.vz * sy, heavy = c.def.cantor ? 1 : 0;
    const F = (n, stiff, damp, drag, lim) => {
      const f = c.fab[n], tx = clamp(vf * drag, -lim, lim), tz = clamp(-vs * drag, -lim, lim);
      f.vx += ((tx - f.x) * stiff - f.vx * damp) * dt; f.vz += ((tz - f.z) * stiff - f.vz * damp) * dt; f.x += f.vx * dt; f.z += f.vz * dt; return f;
    };
    const st = heavy ? 14 : 60, dm = heavy ? 3.5 : 7, pull = k * .06;
    let f = F('hemB', st, dm, .09, .6); b.hemB.rotation.x = Math.max(-.05, f.x) + Math.max(0, sw, -sw) * str * .25 - pull; b.hemB.rotation.z = f.z;
    f = F('hemF', st, dm, .05, .4); b.hemF.rotation.x = Math.min(.08, f.x) - Math.max(0, -b.thighL.rotation.x, -b.thighR.rotation.x) * .75 + pull; b.hemF.rotation.z = f.z;
    f = F('hemL', st, dm, .07, .5); b.hemL.rotation.x = f.x * .6 - b.thighL.rotation.x * -.3; b.hemL.rotation.z = Math.max(-.05, f.z) - pull;
    f = F('hemR', st, dm, .07, .5); b.hemR.rotation.x = f.x * .6 - b.thighR.rotation.x * -.3; b.hemR.rotation.z = Math.min(.05, f.z) + pull;
    f = F('hood', 50, 6, .04, .4); b.hood.rotation.x = f.x - b.head.rotation.x * .2; b.hood.rotation.z = f.z;
    f = F('cowl', 70, 6, .05, .4); b.cowl.rotation.x = f.x + Math.abs(sw) * str * .1; b.cowl.rotation.z = f.z;
    f = F('scarf1', 40, 4, .06, .7); b.scarf1.rotation.x = f.x + sw * str * .2; b.scarf1.rotation.z = f.z; f = F('scarf2', 25, 3, .1, 1); b.scarf2.rotation.x = f.x; b.scarf2.rotation.z = f.z + cw * str * .2;
    f = F('hair', 45, 5, .05, .5); b.hair.rotation.x = Math.max(-.05, f.x - b.head.rotation.x * .5); b.hair.rotation.z = f.z - b.head.rotation.z * .5;
    c.group.position.set(c.x, -(c.sink || 0), c.z); c.group.rotation.y = c.yaw;
    if (c.trail) { c.group.updateMatrixWorld(true); c.trail.push(c.mesh.tip, c.mesh.mid, dt, c.layers.self && c.group.visible); }
    if (c.regTick) { c.group.updateMatrixWorld(true); c.regTick(dt); }

    // record this pose, then drive the Echo from the past
    let h = c.hist[c.hi]; if (!h) h = c.hist[c.hi] = { q: new Float32Array(BN.length * 3), p: new Float32Array(3), x: 0, z: 0, yaw: 0 };
    for (let i = 0; i < BN.length; i++) { const r = c.rig.bones[i].rotation; h.q[i * 3] = r.x; h.q[i * 3 + 1] = r.y; h.q[i * 3 + 2] = r.z; }
    h.p[0] = b.pelvis.position.x; h.p[1] = b.pelvis.position.y; h.p[2] = b.pelvis.position.z; h.x = c.x; h.z = c.z; h.yaw = c.yaw; h.dt = dt;
    const cur = c.hi; c.hi = (c.hi + 1) % HIST;
    c.burst *= Math.pow(.02, dt);
    const E = c.def.echo, sep = clamp(E.base + c.echoAmt + s * .9 + k * .25 + run * .18 + c.burst + (c.dashT > 0 ? .8 : 0), 0, 1.6) * (1 - (E.stable || 0));
    c.U.uSeize.value = c.layers.control ? s : 0; c.U.uDesat.value = clamp(s * .7 + k * .35, 0, .85);
    c.sep = sep;
    for (let ei = 0; ei < 2; ei++) {
      const e = c.echo[ei], on = sep > .03 && c.layers.echo && (ei === 0 || ECHO_Q.second || c.hero); e.g.visible = on; if (!on) continue; if (e.mesh.garment) e.mesh.garment.visible = ECHO_Q.garment || !!c.hero;
      if (c.freeze && c.dashT > 0 && .2 - c.dashT >= c.freeze[ei] && !e.frozen) { e.frozen = .42; e.snap = cur; }
      let src;
      if (e.frozen > 0) { e.frozen -= dt; src = c.hist[e.snap]; if (e.frozen <= 0 && ei === 1) c.freeze = null; }
      else { let back = Math.round(e.delay * Math.min(sep, 1.2) / Math.max(dt, .008)); back = Math.min(back, c.hist.length - 1, HIST - 2); src = c.hist[(cur - back + HIST * 2) % HIST] || h; }
      for (let i = 0; i < BN.length; i++) e.rig.bones[i].rotation.set(src.q[i * 3], src.q[i * 3 + 1], src.q[i * 3 + 2]);
      const eb = e.rig.by; eb.pelvis.position.set(src.p[0], src.p[1], src.p[2]);
      // independence: the echo keeps some intentions of its own
      const ind = clamp(E.base * .8 + s * 1.1 + c.echoAmt * .5, 0, 1.3) * (e.frozen > 0 ? 0 : 1), tt = t * (.35 + ei * .17) + e.seed;
      eb.head.rotation.y += (nz(tt) - .5) * 1.4 * ind; eb.head.rotation.x += (nz(tt + 5) - .6) * .7 * ind; eb.spine2.rotation.z += (nz(tt + 9) - .5) * .35 * ind; eb.spine1.rotation.x += (nz(tt + 2) - .5) * .3 * ind;
      eb.uarmL.rotation.z += (nz(tt + 13) - .3) * .7 * ind; eb.uarmR.rotation.z -= (nz(tt + 17) - .3) * .7 * ind; eb.farmL.rotation.x -= nz(tt + 21) * .8 * ind; eb.farmR.rotation.x -= nz(tt + 25) * .8 * ind;
      const side = ei ? -1 : 1, drift = (E.base * .16 + s * .2 + c.echoAmt * .14) * (e.frozen > 0 ? 0 : 1), bx = Math.cos(c.yaw) * side, bz = -Math.sin(c.yaw) * side;
      const spr = (c.spread || 0) * (ei ? 1.25 : 1); e.g.position.set(src.x + bx * (drift + spr + c.burst * .3) + (nz(tt * .6) - .5) * drift, 0, src.z + bz * (drift + spr + c.burst * .3) + (nz(tt * .6 + 40) - .5) * drift);
      e.g.rotation.y = src.yaw + (nz(tt + 31) - .5) * .5 * ind; const tall = 1 + ((E.tall || 1) - 1 + s * .05) * (ei + 1); e.g.scale.set(1, tall, 1);
      e.mat.uniforms.uEchoA.value = clamp(sep * (E.add ? .5 : .6) * (e.frozen > 0 ? Math.min(1.4, e.frozen / .42 * 1.4) : 1) * (ei ? .7 : 1), 0, E.add ? .38 : .32) * Math.min(1, .4 + .6 * FX.k); // smooth washes read stronger than the old stipple did, so they sit lower
      if (e.sh) { e.shMat.uniforms.uStretch.value = 1.3 + sep * .5 + s * .6; e.shMat.uniforms.uSkew.value.set(Math.sin(tt) * .3 * ind, Math.cos(tt * .8) * .3 * ind); e.shMat.uniforms.uShCol.value.w = clamp(sep * .5, 0, .42); }
    }
    if (c.flame) { c.flame.scale.set(.8 + nz(t * 9) * .3, 1.5 + nz(t * 7 + 3) * .8, .8 + nz(t * 8 + 5) * .3); c.flame.getWorldPosition(G.uTorchPos.value); G.uTorchCol.value.setRGB(...(c.def.lampCol || [1, .6, .22])).multiplyScalar(.75 + nz(t * 11) * .5); }
    // layer switches
    const L = c.layers; c.mesh.body.visible = c.mesh.head.visible = c.mesh.hand0.visible = c.mesh.hand1.visible = L.self; c.mesh.garment.visible = L.identity; c.mesh.wires.visible = L.control;
    c.U.uControl.value = L.control ? clamp(((c.def.control || 0) + (c.control - (c.P.k || 0)) * .5) * (c.wakeK ?? 1) + s * .35, 0, 1.2) : -1; // wakeK: the glaze thinning as a Stilled is woken
  }
}

// The Rattle's streak: a ribbon between the pipe's tip and its middle, a few frames long, fading from the newest edge
const TN = 30;
export const FX = { k: 1 }; // the player's effects-strength setting
// how much of each body's ghosts gets drawn. The game turns these down on phones and lower detail; the Stage keeps them all
export const ECHO_Q = { hands: true, shadow: true, second: true, garment: true };
// Catmull-Rom between B and C, with A before and C's own continuation after
const cr = (A, B, C, u) => { const D = C.clone().multiplyScalar(2).sub(B), u2 = u * u, u3 = u2 * u, o = new THREE.Vector3();
  for (const k of ['x', 'y', 'z']) o[k] = .5 * (2 * B[k] + (-A[k] + C[k]) * u + (2 * A[k] - 5 * B[k] + 4 * C[k] - D[k]) * u2 + (-A[k] + 3 * B[k] - 3 * C[k] + D[k]) * u3); return o; };
class Trail {
  constructor(scene, col) {
    const g = new THREE.BufferGeometry(), pos = new Float32Array(TN * 2 * 3), a = new Float32Array(TN * 2), idx = [];
    for (let i = 0; i < TN - 1; i++) { const p = i * 2; idx.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aA', new THREE.BufferAttribute(a, 1)); g.setIndex(idx);
    this.mat = new THREE.ShaderMaterial({
      uniforms: { uCol: { value: new THREE.Color(...col).multiplyScalar(1.25) } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute float aA; varying float vA; void main(){ vA=aA; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'uniform vec3 uCol; varying float vA; void main(){ gl_FragColor=vec4(uCol*vA*1.1+vec3(vA*vA*vA)*.55, 1.); }' // a white-hot leading edge over the coloured smear
    });
    this.m = new THREE.Mesh(g, this.mat); this.m.frustumCulled = false; this.m.renderOrder = 4; scene.add(this.m);
    this.g = g; this.pts = []; this.on = 0; this.k = 0; this.v = new THREE.Vector3();
  }
  push(tip, mid, dt, vis) {
    this.k += ((this.on ? 1 : 0) - this.k) * Math.min(1, dt * (this.on ? 40 : 9));
    const a = tip.getWorldPosition(new THREE.Vector3()), b = mid.getWorldPosition(new THREE.Vector3());
    // fill the gap since last frame with a curve through the last two samples, so a fast swing draws an arc, not a fan of straight blades
    const p0 = this.pts[0], p1 = this.pts[1];
    if (p0 && this.k > .02) { const n = Math.min(4, Math.ceil(a.distanceTo(p0[0]) / .12));
      for (let i = 1; i < n; i++) { const u = i / n; this.pts.unshift([cr(p1 ? p1[0] : p0[0], p0[0], a, u), cr(p1 ? p1[1] : p0[1], p0[1], b, u)]); } }
    this.pts.unshift([a, b]); if (this.pts.length > TN) this.pts.length = TN;
    const P = this.g.attributes.position.array, A = this.g.attributes.aA.array;
    for (let i = 0; i < TN; i++) {
      const q = this.pts[Math.min(i, this.pts.length - 1)];
      P.set([q[0].x, q[0].y, q[0].z], i * 6); P.set([q[1].x, q[1].y, q[1].z], i * 6 + 3);
      const f = (1 - i / (TN - 1)) ** 1.3 * this.k; A[i * 2] = f * .75 * FX.k; A[i * 2 + 1] = 0;
    }
    this.g.attributes.position.needsUpdate = true; this.g.attributes.aA.needsUpdate = true; this.m.visible = vis && this.k > .02;
  }
  dispose(scene) { scene.remove(this.m); }
}
