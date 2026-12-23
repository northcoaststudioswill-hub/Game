// ---------------------------------------------------------------- ragdolls (ported from Greybox)
// Point masses at the main joints, held together at bone length and braced across the chest and hips, tumbling under
// whatever gravity the scene has (so bodies float in the engine trick and drift in the spoke lift). Same integrator as
// Greybox: Verlet steps at 1/120 s, six constraint passes with collisions on alternate passes, friction on the floor.
const RD_BONES = [['pel', 'chest'], ['chest', 'head'], ['chest', 'lSh'], ['chest', 'rSh'], ['lSh', 'lEl'], ['lEl', 'lHa'], ['rSh', 'rEl'], ['rEl', 'rHa'], ['pel', 'lHip'], ['pel', 'rHip'], ['lHip', 'lKn'], ['lKn', 'lFt'], ['rHip', 'rKn'], ['rKn', 'rFt']];
const RD_BRACES = [['lSh', 'rSh'], ['lHip', 'rHip'], ['lSh', 'lHip'], ['rSh', 'rHip'], ['lSh', 'rHip'], ['rSh', 'lHip'], ['head', 'lSh'], ['head', 'rSh'], ['chest', 'lHip'], ['chest', 'rHip']];
const RD_SEGS = [['pel', 'chest', .2], ['lSh', 'lEl', .075], ['lEl', 'lHa', .065], ['rSh', 'rEl', .075], ['rEl', 'rHa', .065], ['lHip', 'lKn', .095], ['lKn', 'lFt', .08], ['rHip', 'rKn', .095], ['rKn', 'rFt', .08], ['lSh', 'rSh', .1]];
const ragdolls = [], _rv = new THREE.Vector3(), _rq = new THREE.Quaternion(), RD_UP = new THREE.Vector3(0, 1, 0);
function rdStart(h, vx, vy, vz, spin = 2) {
  if (h.rd && h.rd.on) return;
  h.root.updateMatrixWorld(true);
  const P = h.parts, wp = (o, x = 0, y = 0, z = 0) => o.localToWorld(new THREE.Vector3(x, y, z));
  const pts = { pel: wp(h.hips), chest: wp(P.spine, 0, .55, 0), head: wp(P.head, 0, .12, 0), lSh: wp(P.lArm), rSh: wp(P.rArm), lEl: wp(P.lFore), rEl: wp(P.rFore),
    lHa: wp(P.lFore, 0, -.33, 0), rHa: wp(P.rFore, 0, -.33, 0), lHip: wp(P.lLeg), rHip: wp(P.rLeg), lKn: wp(P.lKnee), rKn: wp(P.rKnee), lFt: wp(P.lKnee, 0, -.45, 0), rFt: wp(P.rKnee, 0, -.45, 0) };
  const H = 1 / 120, R = {}, l = Math.hypot(vx, vz) || 1, upper = ['head', 'chest', 'lSh', 'rSh', 'lEl', 'rEl', 'lHa', 'rHa'];
  for (const [n, p] of Object.entries(pts)) { const ex = upper.includes(n) ? vx / l * spin : 0, ez = upper.includes(n) ? vz / l * spin : 0;
    R[n] = { p, o: p.clone().sub(_rv.set(vx + ex, vy, vz + ez).multiplyScalar(H)), r: (n === 'head' ? .15 : n === 'pel' || n === 'chest' ? .17 : .07) * h.scale }; }
  const cons = [...RD_BONES.map(c => [c[0], c[1], 1]), ...RD_BRACES.map(c => [c[0], c[1], .5])].map(([a, b, k]) => ({ a: R[a], b: R[b], k, L: R[a].p.distanceTo(R[b].p) }));
  if (!h.rdMesh && h.figRd) { const g = h.figRd(); scene.add(g); h.rdMesh = caster(g); }
  if (!h.rdMesh) { // the body as capsules, in its own suit
    const g = new THREE.Group(); g.segs = [];
    for (const [a, b, r] of RD_SEGS) { const L = R[a].p.distanceTo(R[b].p); const m = new THREE.Mesh(new THREE.CapsuleGeometry(r * h.scale, Math.max(.01, L - r * h.scale), 4, 8), h.suitMat); g.add(m); g.segs.push({ m, a, b }); }
    g.helm = new THREE.Mesh(new THREE.SphereGeometry((h.bare ? .125 : .17) * h.scale, 14, 10), h.bare ? h.hairMat : h.trimMat); g.add(g.helm);
    g.vis = h.bare ? new THREE.Mesh(faceUV(new THREE.SphereGeometry(.118 * h.scale, 16, 12), .24 * h.scale, true), h.faceMat) : new THREE.Mesh(h.visGeo().scale(h.scale, h.scale, h.scale), h.visorMat); g.add(g.vis);
    scene.add(g); h.rdMesh = caster(g);
  }
  h.rd = { R, list: Object.values(R), cons, t: 0, still: 0, on: true, sleep: false };
  h.root.visible = false; h.rdMesh.visible = true; if (!ragdolls.includes(h)) ragdolls.push(h);
}
function rdCollide(q) {
  if (ZG.on) { ZG.rd(q); return; }
  const p = q.p;
  if (p.y < q.r) { p.y = q.r; q.o.x = lerp(q.o.x, p.x, .35); q.o.z = lerp(q.o.z, p.z, .35); }
  const c = ceilingAt(p.x, p.z) - q.r; if (p.y > c) p.y = c;
  if (!inWalk(p.x, p.z, q.r * .6)) { if (inWalk(q.o.x, p.z, q.r * .6)) p.x = q.o.x; else if (inWalk(p.x, q.o.z, q.r * .6)) p.z = q.o.z; else { p.x = q.o.x; p.z = q.o.z; } }
}
function rdStep(h, dt) {
  const rd = h.rd, H = 1 / 120, steps = Math.min(6, Math.max(1, Math.round(dt / H))), g = G.gravity * 1.6, DR = ZG.on ? .9988 : .996; // no air to speak of slows a body on the Spine
  rd.t += dt; let fastest = 0;
  for (let k = 0; k < steps; k++) {
    for (const q of rd.list) { const vx = (q.p.x - q.o.x) * DR, vy = (q.p.y - q.o.y) * DR, vz = (q.p.z - q.o.z) * DR; q.o.copy(q.p); q.p.x += vx + SPINC * vy * H; q.p.y += vy - g * H * H - SPINC * vx * H; q.p.z += vz; }
    for (let it = 0; it < 6; it++) {
      for (const c of rd.cons) { _rv.subVectors(c.b.p, c.a.p); const d = _rv.length() || 1e-6, diff = (d - c.L) / d * .5 * c.k; c.a.p.addScaledVector(_rv, diff); c.b.p.addScaledVector(_rv, -diff); }
      if (it % 2 === 1) for (const q of rd.list) rdCollide(q);
    }
  }
  for (const q of rd.list) fastest = Math.max(fastest, q.p.distanceTo(q.o) / H);
  { const pl = rd.R.pel.p, vy = (pl.y - (rd.py ?? pl.y)) / Math.max(dt, 1e-3); if (rd.pvy < -2.2 && vy > -.6 && pl.y < .45 && G.gravity > 3) { puff(pl.x, .05, pl.z, DUST, 6, 1, 1.1, .5); if (rd.pvy < -5) debris(pl.x, .1, pl.z, 3, DUST); } rd.pvy = vy; rd.py = pl.y; }
  rd.still = fastest < .4 ? rd.still + dt : 0;
  if (rd.still > 1.5 && rd.t > 2 && G.gravity > 0) rd.sleep = true;
  // draw it
  if (h.rdMesh.fig) { h.rdMesh.fig(rd.R); return; }
  for (const s of h.rdMesh.segs) { const a = rd.R[s.a].p, b = rd.R[s.b].p; s.m.position.addVectors(a, b).multiplyScalar(.5); _rv.subVectors(b, a).normalize(); s.m.quaternion.setFromUnitVectors(RD_UP, _rv); }
  const hd = rd.R.head.p, ch = rd.R.chest.p; h.rdMesh.helm.position.copy(hd); h.rdMesh.vis.position.copy(hd);
  _rv.subVectors(hd, ch).normalize(); h.rdMesh.helm.quaternion.setFromUnitVectors(RD_UP, _rv); h.rdMesh.vis.quaternion.copy(h.rdMesh.helm.quaternion);
}
function rdEnd(h) { if (!h.rd) return; h.rd.on = false; h.rdMesh.visible = false; h.root.visible = true; const i = ragdolls.indexOf(h); if (i >= 0) ragdolls.splice(i, 1); }
function rdRemove(h) { if (h.rdMesh) scene.remove(h.rdMesh); const i = ragdolls.indexOf(h); if (i >= 0) ragdolls.splice(i, 1); }
function rdFacingUp(h) { const R = h.rd.R; const x = _rv.subVectors(R.lSh.p, R.rSh.p), y = new THREE.Vector3().subVectors(R.chest.p, R.pel.p); return new THREE.Vector3().crossVectors(x, y).y > 0; }

