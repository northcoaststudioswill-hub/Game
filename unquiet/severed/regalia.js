// Regalia: what each Cantor carries, and the small gear on Ode, built from simple solids and hung on the skeleton.
// Each set returns a tick(dt) that swings, flickers and turns it, so the Cantors read at a glance in a fight:
// Vell's bells, Mereth's lantern and candles, Orsolo's keys and Hollis's seven-disc halo.
import * as THREE from './three.module.min.js';
import { surfMat } from './si-mat.js';

const V3 = () => new THREE.Vector3();
function attrs(geo, kind = 5, col = [1, 1, 1], hole = 1) {
  const n = geo.attributes.position.count, c = new Float32Array(n * 4), f = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { c.set([col[0], col[1], col[2], 1], i * 4); f[i * 4 + 1] = kind; f[i * 4 + 2] = 9; f[i * 4 + 3] = hole; }
  geo.setAttribute('aCol', new THREE.BufferAttribute(c, 4)); geo.setAttribute('aFx', new THREE.BufferAttribute(f, 4)); return geo;
}
const glowM = (color, op = .9) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false });
const veilM = (color, op) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide });

function kit(a) {
  const U = a.U, M = {
    bronze: surfMat(U, [.78, .55, .28]), verd: surfMat(U, [.36, .55, .46]), iron: surfMat(U, [.2, .19, .18]), dark: surfMat(U, [.12, .11, .1]),
    wood: surfMat(U, [.3, .2, .13]), bone: surfMat(U, [.86, .84, .78]), wax: surfMat(U, [.9, .86, .74]), brass: surfMat(U, [.72, .55, .22]), cord: surfMat(U, [.32, .2, .12])
  };
  const add = (parent, geo, mat, kind, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(attrs(geo, kind), mat); m.position.set(x, y, z); m.frustumCulled = false; parent.add(m); return m; };
  const grp = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  // a point in the actor group's own space, at a bone: for props that hang straight down whatever the arm does
  const at = (bone, out) => { bone.getWorldPosition(out); a.group.worldToLocal(out); return out; };
  // a bell: a flared open cup, a lip ring, a crown loop and a clapper that swings on its own
  const bell = (parent, r, h, mat = M.bronze) => {
    const g = grp(parent), pts = [];
    for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push(new THREE.Vector2(r * (.42 + .58 * Math.pow(t, 2.2)) + (t > .9 ? r * .08 : 0), -t * h)); }
    add(g, new THREE.LatheGeometry(pts, 14), mat, 11).material.side = THREE.DoubleSide;
    add(g, new THREE.TorusGeometry(r * 1.02, r * .07, 5, 16), mat, 11, 0, -h, 0).rotation.x = Math.PI / 2;
    add(g, new THREE.TorusGeometry(r * .22, r * .06, 4, 8), M.iron, 5, 0, r * .12, 0);
    const cl = grp(g, 0, -h * .1, 0); add(cl, new THREE.CylinderGeometry(r * .04, r * .04, h * .7, 4), M.iron, 5, 0, -h * .35, 0); add(cl, new THREE.SphereGeometry(r * .16, 6, 5), M.iron, 5, 0, -h * .74, 0);
    g.clap = cl; return g;
  };
  return { M, add, grp, at, bell };
}

/* ---------- Vell, the Ringer: a hand bell, a yoke of bells on the back, a belt of small ones, a bronze gag ---------- */
function vell(a) {
  let gagF = null;
  const { M, add, grp, at, bell } = kit(a), by = a.rig.by, K = a.K, H = a.def.H;
  // the yoke: a curved bronze beam over the shoulders, five bells hung from it, the middle one largest
  const yk = grp(by.chest, 0, .2 * H + .07, -.16);
  const beam = add(yk, new THREE.TorusGeometry(.62, .035, 6, 20, Math.PI * .9), M.verd, 11); beam.rotation.set(0, 0, Math.PI * .05); beam.position.y = -.5;
  for (const s of [-1, 1]) add(yk, new THREE.BoxGeometry(.08, .42, .06), M.dark, 5, s * .3, .02, .08).rotation.z = s * .4;
  const bells = [];
  for (let i = -2; i <= 2; i++) {
    const an = Math.PI * (.5 + i * .17), x = Math.cos(an) * .62, y = Math.sin(an) * .62 - .5;
    const hang = grp(yk, x, y, 0); add(hang, new THREE.CylinderGeometry(.008, .008, .12, 3), M.cord, 5, 0, -.06, 0);
    const b = bell(hang, i === 0 ? .17 : .12 - Math.abs(i) * .012, i === 0 ? .26 : .19); b.position.y = -.12;
    bells.push({ g: hang, b, ph: i * 1.7, v: 0, o: 0 });
  }
  // the belt: a rope of small bells round the robe
  const belt = grp(by.pelvis), bb = [];
  add(belt, new THREE.TorusGeometry(.25 * H * .62, .018, 5, 24), M.cord, 5, 0, .035 * H, .01).rotation.x = Math.PI / 2;
  for (let i = 0; i < 7; i++) { const an = -Math.PI * .5 + (i - 3) * .42, r = .25 * H * .64; const h = grp(belt, Math.sin(an) * r, .02 * H, Math.cos(an) * r + .01); const b = bell(h, .045, .07); bb.push({ g: h, ph: i * 2.3 }); }
  // a bronze gag over the mouth: a Cantor of bells does not speak, the bells do
  const hd = grp(by.head, K.hc.x - K.J.head.x, K.hc.y - K.J.head.y, K.hc.z - K.J.head.z);
  const gag = add(hd, new THREE.CylinderGeometry(.1 * K.hs, .105 * K.hs, .05 * K.hs, 14, 1, true, -1.3, 2.6), M.bronze, 11, 0, -.05 * K.hs, .002); gag.material.side = THREE.DoubleSide;
  const gring = add(hd, new THREE.TorusGeometry(.012, .005, 4, 8), M.iron, 5, 0, -.05 * K.hs, .1 * K.hs);
  // when he falls the gag cracks down the middle and the two halves drop away
  a.regGag = () => { if (gagF) return; gag.visible = false; gring.visible = false; gagF = [-1, 1].map(s => { const h = add(hd, new THREE.CylinderGeometry(.1 * K.hs, .105 * K.hs, .05 * K.hs, 7, 1, true, s < 0 ? -1.3 : 0, 1.3), M.bronze, 11, 0, -.05 * K.hs, .002); h.material.side = THREE.DoubleSide; return { h, s, vy: .9, t: 0 }; }); };
  // the hand bell: big, carried low, always swinging a little
  const hb = grp(a.group); const big = bell(hb, .22, .38); big.position.y = -.04; add(hb, new THREE.CylinderGeometry(.03, .035, .32, 8), M.wood, 10, 0, .14, 0); add(hb, new THREE.SphereGeometry(.05, 8, 6), M.bronze, 11, 0, .32, 0);
  const p = V3(); let t = 0, px = 0, pz = 0, swing = 0, sv = 0, lastB = 0;
  // as the fight turns he tears bells off his own yoke: the outer two at the second phase, the next two at the third
  a.regPhase = n => { bells.forEach((B, i) => { const k = Math.abs(i - 2); if ((n >= 2 && k === 2) || (n >= 3 && k === 1)) if (!B.fall) { B.fall = { vy: 1.5 + Math.random(), wp: B.b.getWorldPosition(V3()), t: 0 }; if (a.onShed) a.onShed(B.fall.wp); } }); };
  return (dt) => {
    t += dt; const vx = (a.x - px) / Math.max(dt, 1e-3), vz = (a.z - pz) / Math.max(dt, 1e-3); px = a.x; pz = a.z; const sp = Math.min(6, Math.hypot(vx, vz)), seize = a.seize || 0;
    if ((a.burst || 0) > 1 && lastB <= 1) sv += 9; lastB = a.burst || 0;
    if (gagF) for (const F of gagF) { F.t += dt; F.vy -= 7 * dt; F.h.position.x += F.s * .5 * dt; F.h.position.y += F.vy * dt; F.h.position.z += .3 * dt; F.h.rotation.z += F.s * 5 * dt; F.h.rotation.x += 3 * dt; if (F.t > 1.1) F.h.visible = false; }
    for (const B of bells) if (B.fall) { const F = B.fall; if (!F.done) { F.t += dt; F.vy -= 14 * dt; B.g.position.y += F.vy * dt; B.g.rotation.x += dt * 6; if (F.t > .9) { B.g.visible = false; F.done = true; } } }
    for (const B of bells) { if (B.fall) continue; const tgt = Math.sin(t * 2.2 + B.ph) * (.08 + sp * .05) + seize * Math.sin(t * 30 + B.ph) * .3; B.v += (tgt - B.o) * dt * 40; B.v *= 1 - Math.min(1, dt * 5); B.o += B.v * dt; B.g.rotation.x = B.o; B.g.rotation.z = B.o * .5; B.b.clap.rotation.x = -B.o * 1.6; }
    for (const B of bb) B.g.rotation.x = Math.sin(t * 3 + B.ph) * (.1 + sp * .08);
    at(by.handR, p); hb.position.set(p.x, p.y - .06, p.z + .04);
    const tgt = Math.sin(t * 1.6) * .18 + (a.atkT > 0 ? Math.sin(t * 14) * .6 : 0) + seize * Math.sin(t * 25) * .5; sv += (tgt - swing) * dt * 30; sv *= 1 - Math.min(1, dt * 4); swing += sv * dt;
    hb.rotation.set(swing, a.yaw * 0, swing * .4); big.clap.rotation.x = -swing * 2;
  };
}

/* ---------- Mereth: a crook with a hanging lantern, a mourning veil, and three grave candles that keep her company ---------- */
function mereth(a) {
  const { M, add, grp, at } = kit(a), by = a.rig.by, K = a.K, H = a.def.H;
  // the crook: a tall black staff, hooked at the top like a shepherd's, the lantern on a chain from the hook
  const st = grp(a.group);
  add(st, new THREE.CylinderGeometry(.028, .036, 2.7, 7), M.dark, 5, 0, .25, 0);
  for (let i = 0; i < 4; i++) add(st, new THREE.TorusGeometry(.04, .01, 4, 10), M.brass, 6, 0, -.6 + i * .5, 0).rotation.x = Math.PI / 2;
  const hook = add(st, new THREE.TorusGeometry(.2, .028, 6, 16, Math.PI * 1.15), M.dark, 5, .2, 1.58, 0); hook.rotation.z = -.05;
  const chain = grp(st, .4, 1.55, 0); const links = [];
  for (let i = 0; i < 5; i++) { const l = add(chain, new THREE.TorusGeometry(.025, .007, 4, 8), M.iron, 5, 0, -.05 - i * .05, 0); l.rotation.y = i % 2 * Math.PI / 2; links.push(l); }
  const lan = grp(chain, 0, -.33, 0);
  add(lan, new THREE.ConeGeometry(.13, .1, 6), M.brass, 6, 0, .1, 0);
  add(lan, new THREE.CylinderGeometry(.11, .09, .05, 6), M.brass, 6, 0, -.2, 0);
  for (let i = 0; i < 6; i++) { const an = i / 6 * Math.PI * 2; add(lan, new THREE.BoxGeometry(.012, .28, .012), M.brass, 6, Math.cos(an) * .1, -.05, Math.sin(an) * .1); }
  const pane = add(lan, new THREE.CylinderGeometry(.095, .085, .26, 6, 1, true), null, 0, 0, -.05, 0); pane.material = veilM(0xffd9a0, .22);
  const fl = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), glowM(0xffc070, 1)); fl.position.y = -.08; lan.add(fl); fl.scale.set(1, 1.6, 1);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(.24, 12, 8), glowM(0xffb050, .07)); halo.position.y = -.06; lan.add(halo);
  // the veil: a fall of black gauze from the hood's brim down past the chin, with a row of small bone beads
  const hd = grp(by.head, K.hc.x - K.J.head.x, K.hc.y - K.J.head.y, K.hc.z - K.J.head.z), hs = K.hs;
  const veil = new THREE.Mesh(new THREE.CylinderGeometry(.165 * hs, .19 * hs, .3 * hs, 16, 3, true, -1.2, 2.4), veilM(0x0a0908, .72)); veil.position.set(0, -.02 * hs, .05 * hs); veil.frustumCulled = false; hd.add(veil);
  for (let i = 0; i < 9; i++) { const an = -1.1 + i * 2.2 / 8; add(hd, new THREE.SphereGeometry(.011, 5, 4), M.bone, 13, Math.sin(an) * .19 * hs, -.175 * hs, Math.cos(an) * .19 * hs + .05 * hs); }
  // three grave candles, floating, turning slowly round her
  const ring = grp(a.group, 0, 0, 0), cands = [];
  for (let i = 0; i < 3; i++) {
    const c = grp(ring); add(c, new THREE.CylinderGeometry(.045, .05, .2, 8), M.wax, 13, 0, 0, 0); add(c, new THREE.CylinderGeometry(.07, .06, .03, 8), M.brass, 6, 0, -.11, 0);
    const f = new THREE.Mesh(new THREE.SphereGeometry(.03, 6, 5), glowM(0xffd08a, 1)); f.position.y = .14; f.scale.set(1, 1.7, 1); c.add(f);
    const h = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), glowM(0xffb050, .07)); h.position.y = .14; c.add(h);
    cands.push({ c, f, h, ph: i * 2.094 });
  }
  const p = V3(); let t = 0, sw = 0, sv = 0, px = 0, pz = 0, ph = 1, rad = 1.1;
  a.regPhase = n => { ph = n; if (n >= 3) { cands.forEach(C => { C.f.visible = false; C.h.visible = false; }); fl.material.color.setHex(0xff5a30); halo.material.color.setHex(0xff4020); } };
  return (dt) => {
    t += dt; const vx = (a.x - px) / Math.max(dt, 1e-3), vz = (a.z - pz) / Math.max(dt, 1e-3); px = a.x; pz = a.z;
    rad += ((ph === 2 ? 1.7 : ph >= 3 ? .8 : 1.1) - rad) * Math.min(1, dt * 2); ring.rotation.y += dt * (ph === 2 ? 1.1 : .5) - dt * .5;
    at(by.handR, p); st.position.set(p.x + .04, p.y + .1, p.z + .06);
    // the lantern swings against the way she moves, and settles
    const ly = -(vx * Math.cos(a.yaw) - vz * Math.sin(a.yaw)) * .06 + Math.sin(t * 1.3) * .08 + (a.seize || 0) * Math.sin(t * 22) * .3;
    sv += (ly - sw) * dt * 25; sv *= 1 - Math.min(1, dt * 3); sw += sv * dt; chain.rotation.z = sw; chain.rotation.x = Math.sin(t * .9) * .06;
    const fk = .85 + .15 * Math.sin(t * 17) * Math.sin(t * 5.3); fl.scale.set(fk, 1.6 * fk, fk); halo.material.opacity = .05 + .03 * fk;
    ring.rotation.y += dt * .5;
    for (const C of cands) { const an = C.ph; C.c.position.set(Math.cos(an) * rad, 1.35 + Math.sin(t * 1.4 + C.ph) * .12, Math.sin(an) * rad); const k = .8 + .2 * Math.sin(t * 13 + C.ph * 3); C.f.scale.set(k, 1.7 * k, k); C.h.material.opacity = .04 + .03 * k; }
    veil.rotation.x = Math.sin(t * 1.1) * .03 + Math.min(.15, Math.hypot(vx, vz) * .03);
  };
}

/* ---------- Orsolo, keeper of the north gate: a ring of gate keys at the hip, a great key across the back ---------- */
function orsolo(a) {
  const { M, add, grp } = kit(a), by = a.rig.by, H = a.def.H;
  const kr = grp(by.pelvis, .2, -.03 * H, .1);
  add(kr, new THREE.TorusGeometry(.12, .014, 5, 16), M.iron, 5).rotation.y = Math.PI / 2;
  const keys = [];
  for (let i = 0; i < 6; i++) {
    const k = grp(kr, 0, -.12, 0); k.rotation.x = (i - 2.5) * .22;
    add(k, new THREE.BoxGeometry(.018, .2, .018), M.brass, 6, 0, -.1, 0); add(k, new THREE.TorusGeometry(.03, .009, 4, 8), M.brass, 6, 0, 0, 0).rotation.y = Math.PI / 2;
    add(k, new THREE.BoxGeometry(.018, .025, .05), M.brass, 6, 0, -.18, .03); keys.push(k);
  }
  // the gate key: as long as Ode is tall, worn on the back like a sword
  const gk = grp(by.chest, 0, -.05, -.2); gk.rotation.z = .55;
  // its own iron, so it alone can blanch: the shared uniforms (time, lights, sun) stay shared
  const KM = M.iron.clone(); for (const u in M.iron.uniforms) if (u !== 'uTint') KM.uniforms[u] = M.iron.uniforms[u]; const iron0 = KM.uniforms.uTint.value.clone(), WHITE = new THREE.Color(.95, .94, .9);
  add(gk, new THREE.CylinderGeometry(.03, .03, 1.5, 6), KM, 5, 0, 0, 0);
  add(gk, new THREE.TorusGeometry(.14, .03, 6, 16), KM, 5, 0, .82, 0);
  add(gk, new THREE.BoxGeometry(.05, .28, .05), KM, 5, .09, -.62, 0); add(gk, new THREE.BoxGeometry(.05, .12, .05), KM, 5, .09, -.42, 0);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), glowM(0xa24cff, .7)); eye.position.y = .82; gk.add(eye);
  let t = 0;
  let wh = 0;
  return (dt) => { t += dt; keys.forEach((k, i) => k.rotation.z = Math.sin(t * 2.5 + i) * .08);
    wh += ((a.strung ? 1 : 0) - wh) * Math.min(1, dt * (a.strung ? 5 : 1.5)); // strung up, the key goes white as glaze; it takes a while to darken again
    KM.uniforms.uTint.value.copy(iron0).lerp(WHITE, wh); eye.material.color.setHex(wh > .5 ? 0xffffff : 0xa24cff); eye.material.opacity = .45 + .25 * Math.sin(t * 2) + wh * .3; eye.scale.setScalar(1 + wh * .6); };
}

/* ---------- Hollis, the First: a halo of seven porcelain discs. One for each Cantor, dark for the ones Ode has silenced ---------- */
function hollis(a, opt = {}) {
  const { M, add, grp } = kit(a), by = a.rig.by, K = a.K;
  const h = grp(by.head, 0, K.hc.y - K.J.head.y + .08, -.2), discs = [];
  add(h, new THREE.TorusGeometry(.5, .014, 5, 40), M.brass, 6).rotation.z = 0;
  const lit = opt.lit || [1, 1, 1, 1, 1, 1, 1];
  for (let i = 0; i < 7; i++) {
    const an = Math.PI / 2 + (i - 3) * .48, g = grp(h, Math.cos(an) * .5, Math.sin(an) * .5, 0);
    add(g, new THREE.CylinderGeometry(.085, .085, .02, 16), M.bone, 13).rotation.x = Math.PI / 2;
    add(g, new THREE.TorusGeometry(.085, .01, 4, 16), M.brass, 6);
    const gl = new THREE.Mesh(new THREE.CircleGeometry(.05, 12), glowM(lit[i] ? 0xd2b4ff : 0x201828, lit[i] ? .9 : .6)); gl.position.z = .012; g.add(gl);
    discs.push({ g, gl, on: lit[i] });
  }
  let t = 0;
  // as he weakens the discs crack and drop, the outer ones first: one for every eighth of his health
  const order = [0, 6, 1, 5, 2, 4, 3].map(i => discs[i]);
  return (dt) => { t += dt; h.rotation.z = Math.sin(t * .4) * .08;
    const want = a.hpFrac == null ? 0 : Math.min(7, Math.floor((1 - a.hpFrac) * 8));
    for (let i = 0; i < want; i++) { const d = order[i]; if (!d.fall) { d.fall = { t: 0, vy: .6 }; d.gl.material = glowM(0xffffff, 1); } }
    discs.forEach((d, i) => {
      if (d.fall) { const F = d.fall; F.t += dt; if (F.t < .25) { d.g.position.x += Math.sin(F.t * 90) * .004; return; } // the crack: a shiver and a flash
        if (F.t < 1.3) { F.vy -= 6 * dt; d.g.position.y += F.vy * dt; d.g.rotation.x += dt * 7; d.gl.material.opacity = Math.max(0, 1 - (F.t - .25) * 2); } else d.g.visible = false; return; }
      d.g.rotation.y = Math.sin(t * 1.2 + i * .9) * .25; if (d.on) d.gl.material.opacity = .6 + .3 * Math.sin(t * 2 + i); }); };
}

/* ---------- Ode: a bedroll and a lamp-oil flask on the belt, a lit wick tucked in the satchel strap ---------- */
function ode(a) {
  const { M, add, grp } = kit(a), by = a.rig.by, H = a.def.H;
  const fl = grp(by.pelvis, .15, -.03 * H, .06); add(fl, new THREE.CylinderGeometry(.035, .04, .12, 8), M.brass, 6); add(fl, new THREE.CylinderGeometry(.015, .02, .04, 6), M.cord, 5, 0, .08, 0);
  const roll = grp(by.chest, 0, .02, -.17); const r = add(roll, new THREE.CylinderGeometry(.075, .075, .42, 10), M.cord, 3); r.rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) add(roll, new THREE.TorusGeometry(.078, .01, 4, 10), M.dark, 5, s * .13, 0, 0).rotation.y = Math.PI / 2;
  const wk = new THREE.Mesh(new THREE.SphereGeometry(.018, 6, 5), glowM(0x3fd6c8, .95)); wk.position.set(.07, .17, .1); by.chest.add(wk); wk.scale.set(1, 1.6, 1);
  // the wraps at the knees and wrists come loose as a run goes on: a.fray runs 0 (fresh, at camp) to 1 (the Spire)
  const tails = [];
  for (const [bone, x, y, z, len, ph] of [['shinL', .045, .02, .0, .2, 0], ['shinR', -.045, -.01, .0, .24, 1.9], ['shinL', -.03, .0, -.035, .15, 3.1], ['shinR', .03, .03, -.035, .17, 4.4], ['farmR', 0, -.2, -.03, .16, 5.2], ['farmL', 0, -.17, -.03, .13, 2.5]]) {
    if (!by[bone]) continue; const g = grp(by[bone], x, y, z), geo = new THREE.PlaneGeometry(.022, len, 1, 3); geo.translate(0, -len / 2, 0);
    const m = add(g, geo, M.cord, 2); m.material.side = THREE.DoubleSide; g.visible = false; tails.push({ g, ph, at: tails.length / 6 });
  }
  let t = 0;
  return (dt) => { t += dt; const k = .8 + .2 * Math.sin(t * 15) * Math.sin(t * 4.1); wk.scale.set(k, 1.6 * k, k);
    roll.visible = !a.atCamp; // at camp the bedroll lies by the fire
    const fr = a.fray || 0, sp = Math.min(6, Math.hypot(a.vx || 0, a.vz || 0));
    for (const T of tails) { const s = Math.min(1, Math.max(0, (fr - T.at * .8) * 4)); T.g.visible = s > .02; if (!T.g.visible) continue; T.g.scale.set(1, s, 1);
      T.g.rotation.x = -.25 - sp * .14 + Math.sin(t * 5.3 + T.ph) * (.12 + sp * .06); T.g.rotation.z = Math.sin(t * 3.7 + T.ph * 2) * (.15 + sp * .04); } fl.rotation.x = Math.sin(t * 3) * .05 + Math.min(.4, Math.hypot(a.vx, a.vz) * .04) * Math.sin(a.phase || 0); };
}

/* ---------- the Stilled and those the Cantors made of them. Small things, so you can tell them apart across a room ---------- */
const headOf = (a, grp) => { const K = a.K, by = a.rig.by; return grp(by.head, K.hc.x - K.J.head.x, K.hc.y - K.J.head.y, K.hc.z - K.J.head.z); };
// a Stilled: a porcelain collar fired shut round the throat, and one of three things they were still holding when they stopped
function stilled(a) {
  const { M, add, grp } = kit(a), by = a.rig.by, H = a.def.H, K = a.K, hd = headOf(a, grp), v = Math.floor(Math.random() * 3);
  const col = add(hd, new THREE.CylinderGeometry(.075 * K.hs, .09 * K.hs, .06, 10, 1, true), M.bone, 13, 0, -.118 * K.hs, 0); col.material.side = THREE.DoubleSide;
  let sw = null;
  if (v === 0) { // a house lamp, gone out, still on its cord
    sw = grp(by.pelvis, -.17, -.02 * H, .08); add(sw, new THREE.CylinderGeometry(.004, .004, .16, 3), M.cord, 5, 0, -.08, 0); add(sw, new THREE.CylinderGeometry(.04, .05, .1, 6), M.iron, 11, 0, -.2, 0); add(sw, new THREE.ConeGeometry(.055, .04, 6), M.iron, 11, 0, -.135, 0);
  } else if (v === 1) { // a notice from the Cantors, pinned to the chest and never taken off
    const n = add(by.chest, new THREE.PlaneGeometry(.1, .13), M.wax, 2, .05, .1, .125); n.rotation.set(-.12, 0, .06); n.material.side = THREE.DoubleSide; add(by.chest, new THREE.SphereGeometry(.008, 5, 4), M.iron, 5, .05, .16, .128);
  } else { // a hand bell with the clapper taken out, tied to the belt
    sw = grp(by.pelvis, .16, -.02 * H, .09); add(sw, new THREE.CylinderGeometry(.004, .004, .1, 3), M.cord, 5, 0, -.05, 0); const b = add(sw, new THREE.CylinderGeometry(.02, .05, .08, 8, 1, true), M.bronze, 11, 0, -.14, 0); b.material.side = THREE.DoubleSide; }
  let t = Math.random() * 9;
  return dt => { if (!sw) return; t += dt; sw.rotation.x = Math.sin(t * 3.1) * (.06 + Math.min(.3, Math.hypot(a.vx || 0, a.vz || 0) * .08)); };
}
// a Glazer: a crock of wet glaze on the back, slopping over, and the ladle it is thrown with
function glazer(a) {
  const { M, add, grp } = kit(a), by = a.rig.by, H = a.def.H;
  const pot = grp(by.chest, 0, .0, -.2); add(pot, new THREE.CylinderGeometry(.11, .085, .3, 10), M.wood, 10); add(pot, new THREE.TorusGeometry(.105, .012, 4, 12), M.iron, 11, 0, .1, 0).rotation.x = Math.PI / 2; add(pot, new THREE.TorusGeometry(.092, .012, 4, 12), M.iron, 11, 0, -.08, 0).rotation.x = Math.PI / 2;
  const top = add(pot, new THREE.CylinderGeometry(.1, .1, .03, 10), M.bone, 13, 0, .15, 0);
  for (const [x, z, l] of [[.09, .05, .16], [-.07, .08, .1], [.02, -.1, .2]]) add(pot, new THREE.CylinderGeometry(.014, .008, l, 5), M.bone, 13, x, .15 - l / 2, z);
  for (const s of [-1, 1]) add(by.chest, new THREE.BoxGeometry(.025, .3, .012), M.cord, 5, s * .09, .05, .11).rotation.z = s * .18; // the straps
  const ld = grp(by.handR, 0, -.06, .03); add(ld, new THREE.CylinderGeometry(.012, .012, .42, 5), M.wood, 10, 0, 0, .16).rotation.x = Math.PI / 2; const cup = add(ld, new THREE.SphereGeometry(.05, 8, 6, 0, 6.283, 1.57, 1.57), M.iron, 11, 0, 0, .4); cup.material.side = THREE.DoubleSide; add(ld, new THREE.SphereGeometry(.04, 8, 5), M.bone, 13, 0, -.01, .4).scale.y = .5;
  let t = 0; return dt => { t += dt; top.scale.set(1 + Math.sin(t * 4) * .03, 1, 1 + Math.cos(t * 3.3) * .03); pot.rotation.z = Math.sin(t * 2.6) * .04; };
}
// a Penitent: a rope round the neck with the stone it was told to carry, wrists bound, a tally of apologies down the back
function penitent(a) {
  const { M, add, grp } = kit(a), by = a.rig.by, H = a.def.H, K = a.K, hd = headOf(a, grp);
  add(hd, new THREE.TorusGeometry(.085 * K.hs, .014, 5, 12), M.cord, 5, 0, -.12 * K.hs, 0).rotation.x = Math.PI / 2;
  const hang = grp(by.chest, 0, .2, .12); add(hang, new THREE.CylinderGeometry(.008, .008, .22, 4), M.cord, 5, 0, -.11, 0); add(hang, new THREE.DodecahedronGeometry(.075), M.iron, 9, 0, -.27, 0).scale.set(1, 1.25, .8); add(hang, new THREE.TorusGeometry(.05, .008, 4, 10), M.cord, 5, 0, -.27, 0);
  for (const b of ['farmL', 'farmR']) if (by[b]) add(by[b], new THREE.CylinderGeometry(.034, .03, .07, 8), M.bone, 2, 0, -.2, 0);
  for (let i = 0; i < 5; i++) add(by.chest, new THREE.BoxGeometry(.012, .07, .004), M.dark, 5, -.06 + i * .03, .08, -.135).rotation.z = i === 4 ? 1.2 : .05 * (i - 2);
  let t = Math.random() * 5, sw = 0, sv = 0;
  return dt => { t += dt; const sp = Math.hypot(a.vx || 0, a.vz || 0), tgt = -Math.min(.9, sp * .1) + Math.sin(t * 3) * .05; sv += (tgt - sw) * dt * 30; sv *= 1 - Math.min(1, dt * 4); sw += sv * dt; hang.rotation.x = sw; };
}
// a Snuffer (it already carries its pole): a rack of lamps it has put out across the back, and the last smoke off the cup
function snuffer(a) {
  const { M, add, grp } = kit(a), by = a.rig.by;
  const rack = grp(by.chest, 0, .12, -.16); add(rack, new THREE.BoxGeometry(.5, .025, .025), M.wood, 10); const L = [];
  for (let i = -1; i <= 1; i++) { const h = grp(rack, i * .19, 0, 0); add(h, new THREE.CylinderGeometry(.003, .003, .1, 3), M.cord, 5, 0, -.05, 0); add(h, new THREE.CylinderGeometry(.035, .042, .09, 6), M.iron, 11, 0, -.15, 0); add(h, new THREE.ConeGeometry(.048, .035, 6), M.brass, 6, 0, -.09, 0); L.push({ h, ph: i * 2.1 }); }
  const sm = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.SphereGeometry(.05, 6, 5), veilM(0x8a80a0, .3)); a.group.add(m); return { m, ph: i / 3 }; });
  let t = 0; return dt => { t += dt; for (const l of L) l.h.rotation.x = Math.sin(t * 3.4 + l.ph) * (.08 + Math.min(.3, Math.hypot(a.vx || 0, a.vz || 0) * .08));
    for (const s of sm) { const u = (t * .5 + s.ph) % 1; s.m.position.set(.42 + Math.sin(u * 5 + s.ph * 9) * .06, 2.42 + u * .5, .12); s.m.scale.setScalar(.6 + u * 1.6); s.m.material.opacity = .3 * (1 - u); } };
}
// a Bellwarden: an iron yoke across the shoulders, a cracked bell chained to the chest, the chain it would be led by
function warden(a) {
  const { M, add, grp, bell } = kit(a), by = a.rig.by, H = a.def.H;
  add(by.chest, new THREE.BoxGeometry(.78, .07, .11), M.iron, 11, 0, .26, -.04); for (const s of [-1, 1]) { add(by.chest, new THREE.BoxGeometry(.2, .05, .22), M.iron, 11, s * .32, .23, 0).rotation.z = -s * .25; add(by.chest, new THREE.TorusGeometry(.04, .012, 4, 8), M.iron, 11, s * .39, .2, .1); }
  const hang = grp(by.chest, 0, .17, .2); for (let i = 0; i < 3; i++) add(hang, new THREE.TorusGeometry(.022, .007, 4, 8), M.iron, 11, 0, -.03 - i * .04, 0).rotation.y = i % 2 ? Math.PI / 2 : 0;
  const b = bell(hang, .15, .24, M.verd); b.position.y = -.15; add(b, new THREE.BoxGeometry(.012, .2, .01), M.dark, 5, .1, -.12, .1).rotation.z = .3; // the crack
  const lead = grp(by.pelvis, -.26, 0, .08), links = []; for (let i = 0; i < 6; i++) { const l = add(lead, new THREE.TorusGeometry(.026, .008, 4, 8), M.iron, 11, 0, -i * .05, 0); l.rotation.y = i % 2 ? Math.PI / 2 : 0; links.push(l); }
  let t = 0, sw = 0, sv = 0;
  return dt => { t += dt; const sp = Math.hypot(a.vx || 0, a.vz || 0), tgt = -Math.min(.6, sp * .15) + Math.sin(t * 2.2) * .06 + (a.seize || 0) * Math.sin(t * 26) * .25; sv += (tgt - sw) * dt * 26; sv *= 1 - Math.min(1, dt * 3.5); sw += sv * dt; hang.rotation.x = sw; b.clap.rotation.x = -sw * 1.7; lead.rotation.x = sw * .7; lead.rotation.z = Math.sin(t * 1.7) * .08; };
}

// Corra's ladle: a long iron handle with a deep bowl of glaze that never cools, steaming
function corra(a) {
  const { M, add, grp, at } = kit(a), by = a.rig.by;
  const ld = grp(a.group); add(ld, new THREE.CylinderGeometry(.026, .032, 1.8, 7), M.iron, 5, 0, .15, 0); add(ld, new THREE.CylinderGeometry(.04, .04, .34, 7), M.wood, 5, 0, -.45, 0);
  const bowl = add(ld, new THREE.SphereGeometry(.18, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M.iron, 5, 0, 1.08, 0); bowl.material.side = THREE.DoubleSide;
  const gl = new THREE.Mesh(new THREE.CircleGeometry(.16, 14), glowM(0xfff0d8, .95)); gl.rotation.x = -Math.PI / 2; gl.position.y = 1.05; ld.add(gl);
  const steam = new THREE.Mesh(new THREE.SphereGeometry(.28, 10, 8), glowM(0xffa060, .1)); steam.position.y = 1.12; ld.add(steam);
  // fired cups on a cord round her hips, chinking as she walks
  const belt = grp(by.pelvis, 0, -.02, 0), cups = [];
  for (let i = 0; i < 5; i++) { const an = -1 + i * .5, c = grp(belt, Math.sin(an) * .24, -.06, Math.cos(an) * .2 + .02); add(c, new THREE.CylinderGeometry(.045, .032, .08, 8), M.bone, 13, 0, -.06, 0); cups.push(c); }
  const p = new THREE.Vector3(); let t = 0;
  return dt => { t += dt; at(by.handR, p); ld.position.set(p.x + .03, p.y - .25, p.z + .05); ld.rotation.z = -.12 + (a.seize || 0) * Math.sin(t * 24) * .1;
    const k = .8 + .2 * Math.sin(t * 7) * Math.sin(t * 2.3); steam.scale.setScalar(k); steam.material.opacity = .06 + .05 * k; gl.material.opacity = .8 + .15 * k;
    cups.forEach((c, i) => { c.rotation.x = Math.sin(t * 5 + i) * .12 * (1 + (a.seize || 0) * 3); }); };
}

// Aurel's bandage, his brass ear-horn, and the porcelain ears sewn round his collar. When he listens, they all turn toward the sound
function aurel(a) {
  const { M, add, grp, at } = kit(a), K = a.K, by = a.rig.by, hs = K.hs || 1;
  const hd = grp(by.head, K.hc.x - K.J.head.x, K.hc.y - K.J.head.y, K.hc.z - K.J.head.z);
  const linen = surfMat(a.U, [.88, .86, .8]), porc = surfMat(a.U, [.92, .9, .88]);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(.155 * hs, .16 * hs, .06 * hs, 18, 1, true), linen); band.position.set(0, .02 * hs, .01 * hs); band.material.side = THREE.DoubleSide; band.frustumCulled = false; hd.add(band);
  const tail = add(hd, new THREE.BoxGeometry(.04, .16, .006), linen, 2, .02, -.06 * hs, -.16 * hs); tail.rotation.z = .2;
  const horn = grp(hd, .15 * hs, 0, 0); horn.rotation.z = -1.35;
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(.012, .1, .3, 14, 1, true), M.brass); cone.material.side = THREE.DoubleSide; cone.position.y = .17; cone.frustumCulled = false; horn.add(cone);
  add(horn, new THREE.TorusGeometry(.1, .012, 6, 18), M.brass, 6, 0, .32, 0).rotation.x = Math.PI / 2;
  const col = grp(by.chest, 0, .17, 0), ears = [];
  for (let i = 0; i < 8; i++) { const an = -1.9 + i * 3.8 / 7, eg = grp(col, Math.sin(an) * .2, 0, Math.cos(an) * .17); eg.rotation.y = an;
    add(eg, new THREE.TorusGeometry(.035, .011, 5, 10, Math.PI * 1.6), porc, 13).rotation.z = .5; ears.push(eg); }
  let t = 0;
  return dt => { t += dt; const L = a.listen || 0; horn.rotation.x = Math.sin(t * 1.3) * .08 + L * .2; ears.forEach((g, i) => { g.rotation.z = L * Math.sin(t * 9 + i) * .25; }); tail.rotation.z = .2 + Math.sin(t * 2.1) * .1; band.visible = tail.visible = !a.blind; };
}

// Ismay's pointer, and the seven rules pinned down her front on paper slips. Every rule Ode breaks tears one off
function ismay(a) {
  const { M, add, grp, at } = kit(a), by = a.rig.by;
  const pt = grp(a.group); add(pt, new THREE.CylinderGeometry(.012, .02, 1.5, 6), M.bone, 13, 0, .2, 0); add(pt, new THREE.SphereGeometry(.03, 8, 6), M.brass, 6, 0, .96, 0);
  const paper = surfMat(a.U, [.92, .9, .82]), col = grp(by.chest, 0, 0, .17), slips = [];
  for (let i = 0; i < 7; i++) { const s = add(col, new THREE.BoxGeometry(.085, .045, .004), paper, 2, (i % 2 ? .025 : -.025), .14 - i * .07, 0); s.rotation.z = (i % 2 ? .08 : -.08); slips.push(s); add(col, new THREE.SphereGeometry(.008, 4, 3), M.brass, 6, (i % 2 ? .025 : -.025), .16 - i * .07, .004); }
  const p = new THREE.Vector3(); let t = 0;
  return dt => { t += dt; at(by.handR, p); pt.position.set(p.x + .02, p.y - .2, p.z + .08); pt.rotation.x = .35 + (a.seize || 0) * Math.sin(t * 20) * .1;
    const n = a.slips ?? 7; slips.forEach((s, i) => { s.visible = i < n; s.rotation.y = Math.sin(t * 3 + i) * .15; }); };
}

const SETS = { aurel, ismay, corra, vell, mereth, orsolo, hollis, ode, stilled, glazer, penitent, snuffer, warden };
// hang a set on an actor; the actor calls a.regTick each frame
export function regalia(a, kind, opt) { const f = SETS[kind]; if (!f) return; const prev = a.regTick, tick = f(a, opt); a.regTick = prev ? dt => { prev(dt); tick(dt); } : tick; return a; }
