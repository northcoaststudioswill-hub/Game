// Home (Pip): the beach of the title fills up as you play. Every great bell you rang hangs from the arch, every relic lies on the ledge,
// and animals from finished places come to stay. Bells and relics are always there in the first level; the visitors only come out on the title.
import * as THREE from 'three';
import { fishGeo, turtleGeo } from './life.js';
import { charMaterial, clamp, damp } from './build.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), DOWN = V(0, -1, 0), ORDER = ['mesas', 'wrecks', 'deep', 'cathedral', 'hermit'];
const TINT = { mesas: 0xffffff, wrecks: 0xffb48a, deep: 0x9fd0ff, cathedral: 0xfff0b8, hermit: 0x9fe8cc };
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = V(1, 1, 1), a = V(), b = V(), sc = V(), col = new THREE.Color();
export function makeHome(G) {
  let root = null, bells = [], sets = [], mover = null, zoo = null, zooRoot = null, kill = [], t = 0;
  // turn a small model into instanced copies: one draw call per part, however many there are
  function copies(model, n) { model.updateMatrixWorld(true); const inv = model.matrixWorld.clone().invert(), out = []; model.traverse(o => { if (!o.isMesh) return; const im = new THREE.InstancedMesh(o.geometry, o.material, n); im.userData.local = inv.clone().multiply(o.matrixWorld); im.castShadow = o.castShadow; im.frustumCulled = false; out.push(im); }); return out; }
  const place = (list, i, M) => { for (const im of list) { im.setMatrixAt(i, a4.multiplyMatrices(M, im.userData.local)); im.instanceMatrix.needsUpdate = true; } }, a4 = new THREE.Matrix4();
  function clear() { if (!root) return; G.scene.remove(root); if (zooRoot) G.scene.remove(zooRoot); if (mover) G.physics.removeMover(mover); if (zoo?.hermit) G.scene.remove(...zoo.hermit.parts); for (const f of kill) f(); kill = []; for (const s of sets) s.dispose(); sets = []; bells = []; root = zooRoot = zoo = mover = null; }
  function build() {
    clear(); const level = G.game.level; if (level?.id !== 'mesas') return; const L = G.save.data.levels || {}, sp = level.spawn.pos, S0 = Array.isArray(sp) ? V(...sp) : sp, gy = (x, z, d = 6) => G.physics.groundAt(x, S0.y + 6, z, 30)?.point.y ?? S0.y; root = new THREE.Group(); root.name = 'home'; G.scene.add(root);
    // five ropes under the arch, a bell on each one you have earned
    const rope = [], rungs = ORDER.map((id, i) => ({ id, i, x: (i - 2) * 3.5, drop: [18.6, 20, 19, 20.4, 18.8][i], done: !!L[id]?.done })), up = r => { let best = null; for (let z = 111; z <= 121; z += 1) { a.set(r.x, S0.y + 3, z); const h = G.physics.raycast(a, UP, 26); if (h && h.point.y > 17 && (!best || Math.abs(z - 116) < Math.abs(best.z - 116))) best = h.point.clone(); } return best; };
    const got = rungs.filter(r => (r.top = up(r))); for (const r of got) { r.y = Math.min(r.top.y - .8, r.drop); rope.push(new THREE.CylinderGeometry(.07, .07, r.top.y - r.y + .4, 6).translate(r.top.x, (r.top.y + r.y) / 2 + .2, r.top.z)); if (!r.done) rope.push(new THREE.SphereGeometry(.17, 8, 6).translate(r.top.x, r.y, r.top.z)); }
    if (rope.length) { const m = new THREE.Mesh(join(rope), G.art.material('rope')); m.castShadow = true; root.add(m); kill.push(() => m.geometry.dispose()); }
    rungsNow = got; bells = got.filter(r => r.done).map((r, k) => Object.assign(r, { k, a: 0, w: 0, next: 2 + k * 2.3 }));
    if (bells.length) { const model = G.chars.finishBell({ r: 1.25, level: 'mesas', headstock: false, lo: true }); const set = copies(model.object, bells.length); for (const im of set) { for (const r of bells) im.setColorAt(r.k, col.set(TINT[r.id])); root.add(im); sets.push(im); } bells.set = set; bells.mat = model.material; kill.push(() => model.dispose()); }
    // the ledge: two low curved shelves either side of the path, fifteen little cups
    const spots = [], slab = [], cup = []; for (let i = 0; i < 15; i++) { const s = i < 8 ? -1 : 1, k = i % 8, row = k < 4 ? 0 : 1, n = s < 0 ? 3 - k % 4 : k % 4, x = s * (2.5 + n * .92 + row * .2), z = 133.4 - row * 1.15 + n * .12, y = gy(x, 133.4 + n * .12) + row * .5; spots.push(V(x, y + .34, z)); const w = new THREE.CylinderGeometry(.56, .66, 1.3, 9).translate(x, y - .3, z); slab.push(w); cup.push(new THREE.TorusGeometry(.3, .055, 6, 16).rotateX(Math.PI / 2).translate(x, y + .36, z)); }
    const ledge = new THREE.Mesh(join(slab), G.art.material('stone')), cups = new THREE.Mesh(join(cup), G.art.material('stone_trim')); ledge.userData.surface = 'stone'; ledge.castShadow = ledge.receiveShadow = true; root.add(ledge, cups); kill.push(() => { ledge.geometry.dispose(); cups.geometry.dispose(); });
    root.updateMatrixWorld(true); mover = G.physics.addMover({ object: ledge, colliders: [ledge], velocity: V() });
    for (let c = 0; c < 3; c++) { const mine = ORDER.map((id, l) => L[id]?.relics?.[c] ? spots[l * 3 + c] : null).filter(Boolean); if (!mine.length) continue; const model = G.chars.relic({ index: c }), set = copies(model.object, mine.length); set.spots = mine; for (const im of set) { root.add(im); sets.push(im); } relics.push(set); kill.push(() => { relics.length = 0; model.dispose(); }); }
    zoo = { want: { crabs: !!L.mesas?.done, turtle: !!L.mesas?.done, manta: !!L.wrecks?.done, angler: !!L.deep?.done, fish: !!L.cathedral?.done, hermit: !!L.hermit?.done } };
  }
  let rungsNow = []; const relics = [];
  function join(l) { let n = 0; l = l.map(g => g.index ? g.toNonIndexed() : g); for (const g of l) n += g.attributes.position.count; const p = new Float32Array(n * 3), m = new Float32Array(n * 3); let i = 0; for (const g of l) { p.set(g.attributes.position.array, i); m.set(g.attributes.normal.array, i); i += g.attributes.position.array.length; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(m, 3)); return g; }
  // ---- visitors, built the first time the title shows
  function visitors() {
    const w = zoo.want, mk = o => { const m = charMaterial(G, o); kill.push(() => m.dispose()); return m; }; zooRoot = new THREE.Group(); G.scene.add(zooRoot); zoo.ready = true;
    if (w.turtle) { zoo.turtle = new THREE.Mesh(turtleGeo(), mk({ rough: .5, env: .4, rim: .45, move: [0, .1, 1.1] })); zoo.turtle.scale.setScalar(.72); zoo.turtle.position.set(-7.4, (G.physics.groundAt(-7.4, 20, 134, 30)?.point.y ?? 8) + .3, 134); zoo.turtle.rotation.y = 2.5; zoo.turtle.castShadow = true; zooRoot.add(zoo.turtle); }
    if (w.fish) { zoo.fish = new THREE.InstancedMesh(fishGeo(0xd9b04a, 0x7a4fc0), mk({ rough: .35, env: .5, rim: .4, move: [.32, 0, 13] }), 26); zoo.fish.frustumCulled = false; zooRoot.add(zoo.fish); kill.push(() => zoo?.fish?.dispose()); }
    if (w.angler) { zoo.angler = G.chars.angler(); zoo.angler.object.scale.setScalar(.085); zoo.lamp = new THREE.Mesh(new THREE.SphereGeometry(1.5, 12, 9).translate(0, 4.4, -10.5), new THREE.MeshBasicMaterial({ color: 0xffe7a0 })); const st = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, -.4, -6), V(0, 4.5, -6.4), V(0, 6.4, -8.8), V(0, 5, -10.4)]), 14, .3, 6), G.art.material('kelp')); zoo.angler.object.add(zoo.lamp, st); zooRoot.add(zoo.angler.object); kill.push(() => zoo.angler?.dispose()); }
    if (w.hermit) { zoo.hermit = G.chars.hermit(); const o = zoo.hermit.object; o.position.set(-20, (G.physics.groundAt(-20, 40, 62, 60)?.point.y ?? 11) - .3, 62); o.rotation.y = .3; zooRoot.add(o); kill.push(() => zoo.hermit?.dispose()); }
  }
  return {
    build, clear, rungs: () => root ? rungsNow : [], ring(id) { const r = bells.find(b => b.id === id); if (r) { r.w += 2.6; r.next = 8; } return !!r; }, state: () => ({ bells: bells.map(b => [b.id, b.top.x, b.y]), relics: relics.reduce((s, r) => s + r.spots.length, 0), zoo: zoo && Object.keys(zoo.want).filter(k => zoo.want[k]) }),
    frame(dt) {
      if (!root || dt <= 0) return; t += dt; const P = G.player.pos, near = P.z > 60;
      if (bells.length && near) { for (const r of bells) { r.next -= dt; if (r.next < 0) { r.next = 9 + Math.random() * 9; r.w += 1.5; r.glow = 1; } r.w += (-r.a * 9 - r.w * .5) * dt; r.a += r.w * dt; q.setFromEuler(e.set(r.a * .8, Math.sin(r.i * 2.1) * .4, Math.sin(t * .7 + r.i) * .03)); place(bells.set, r.k, m4.compose(a.set(r.top.x, r.y, r.top.z), q, one)); } bells.mat.emissiveIntensity = .6 + .15 * Math.sin(t * 2); }
      if (near) for (const set of relics) set.spots.forEach((p, i) => place(set, i, m4.compose(a.set(p.x, p.y + .62 + Math.sin(t * 1.5 + p.x) * .05, p.z), q.setFromEuler(e.set(0, t * .5 + p.x, 0)), sc.setScalar(.8))));
      const title = G.game.state === 'title' && !G.chars.storyOn; if (title && zoo && !zoo.ready) visitors(); if (!zooRoot) return; zooRoot.visible = title; if (zoo.hermit) for (const o of zoo.hermit.parts) o.visible = title; if (!title) return;
      if (zoo.turtle) { zoo.turtle.material.userData.u.uTime.value = t; zoo.turtle.rotation.z = Math.sin(t * .9) * .03; }
      if (zoo.fish) { zoo.fish.material.userData.u.uTime.value = t; for (let i = 0; i < 26; i++) { const w = t * .5 + i * .16, R = 6.4 + (i % 4) * .55; a.set(Math.cos(w) * R + 1, 15.6 + Math.sin(w * 2 + i) * .8 + (i % 3) * .5, 105 + Math.sin(w) * R * .7); /* behind the ropes (z 116): the lens of Places stands at 125 and they swam right through it */ zoo.fish.setMatrixAt(i, m4.compose(a, q.setFromEuler(e.set(0, Math.atan2(-Math.sin(w), Math.cos(w) * .7), 0)), sc.setScalar(1 + (i % 3) * .2))); } zoo.fish.instanceMatrix.needsUpdate = true; }
      if (zoo.angler) { const o = zoo.angler.object; o.position.set(6.4 + Math.sin(t * .23) * 1.6, 11.6 + Math.sin(t * .8) * .35, 130 + Math.cos(t * .23) * 1.2); a.copy(G.camera.position).sub(o.position); o.rotation.y = Math.atan2(-a.x, -a.z) + .75 + Math.sin(t * .3) * .3; zoo.angler.set({ wake: 1, t }); }
      if (zoo.hermit) { const o = zoo.hermit.object, s = Math.sin(o.rotation.y), c = Math.cos(o.rotation.y), cl = (sd, y, f) => V(o.position.x + c * sd * 8 + s * f, o.position.y + y, o.position.z - s * sd * 8 + c * f), k = Math.max(0, Math.sin(t * .35)); zoo.hermit.set({ anim: 'idle', t, open: 0, crack: 0, look: P, clawL: { pos: cl(-1, 1.6, 6), open: 0 }, clawR: { pos: cl(1, 1.8 + k * 7 + Math.sin(t * 3.4) * .5 * k, 5.4), open: 0 } }); }
    },
  };
}
