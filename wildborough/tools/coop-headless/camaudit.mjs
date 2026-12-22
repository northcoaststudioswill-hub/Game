// Where does something solid hide the player from their own camera? Stands a player at points round every building and
// looks from eight ways, lets the camera settle, then casts rays from it to the player's head, chest and hips against what is drawn.
// node --import ./reg.mjs camaudit.mjs [building ids...]   (env YAWS, VERBOSE=1, PROPS=cafeTable,stall)
import { start } from './common.mjs';
const THREE = await import('three');
const S = await start({}); const g = S.g, out = S.out; g.state.hour = 10; S.step(5);
const only = process.argv.slice(2), YAWS = +(process.env.YAWS || 8), p = S.P(0), ray = new THREE.Raycaster();
const { CameraRig } = await import('../../src/game/camera.js');
const a = new THREE.Vector3(), d = new THREE.Vector3(); let n = 0, bad = 0; const by = {}, worst = {};
// everything drawn that isn't alive, a sprite or see-through
const skip = new Set(); for (const o of [...g.npcs.list.map((x) => x.ch.root), ...g.players.filter(Boolean).map((x) => x.ch.root)]) skip.add(o);
g.scene.updateMatrixWorld(true);
const meshes = []; (function walk(o) { if (skip.has(o) || !o.visible) return; if (o.isMesh && !o.isInstancedMesh && o.geometry && !(o.material && o.material.transparent)) { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); meshes.push(o); } for (const c of o.children) walk(c); })(g.scene);
const c = new THREE.Vector3();
// PROPS=cafeTable,stall … looks round those props in town instead of round buildings
const { PROPS } = await import('../../src/world/layout.js');
const spots = process.env.PROPS ? PROPS.map(([t, x, z, rot], i) => [t + i, { t, collider: { x, z, hx: 0.8, hz: 0.8, cos: Math.cos(rot || 0), sin: Math.sin(rot || 0) } }]).filter(([, b]) => process.env.PROPS.split(',').includes(b.t)) : Object.entries(g.world.buildings);
for (const [id, b] of spots) {
  if (only.length && !only.includes(id)) continue; let bn = 0, bb = 0;
  const col = b.collider, near = meshes.filter((m) => { const s = m.geometry.boundingSphere; c.copy(s.center).applyMatrix4(m.matrixWorld); return Math.hypot(c.x - col.x, c.z - col.z) < s.radius * m.matrixWorld.getMaxScaleOnAxis() + 26 && m !== g.world.ground; });
  const pts = []; for (const off of [0.8, 2.2]) for (const [ux, uz] of [[0, 1], [0.55, 1], [-0.55, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1]]) {
    const lx = ux * col.hx + Math.sign(ux) * off * (Math.abs(ux) === 1 ? 1 : 0), lz = uz * col.hz + Math.sign(uz) * off;
    pts.push([col.x + lx * col.cos + lz * col.sin, col.z - lx * col.sin + lz * col.cos]); }
  for (const [x, z] of pts) {
    const q = { x, z }; if (g.world.col.resolve(q, 0.35, g.world.height(x, z), 1.7, 'world') && Math.hypot(q.x - x, q.z - z) > 0.4) continue;
    const y = g.world.height(q.x, q.z);
    for (let k = 0; k < YAWS; k++) {
      const rig = new CameraRig(); rig.yaw = k / YAWS * Math.PI * 2; const f = new THREE.Vector3(q.x, y + 1.15, q.z);
      for (let i = 0; i < 90; i++) rig.update(1 / 30, null, f, g.world, 'world', {});
      let hid = 0, what = null;
      for (const h of [1.5, 1.1, 0.7]) { a.set(q.x, y + h, q.z); d.copy(a).sub(rig.cam.position); const L = d.length(); ray.set(rig.cam.position, d.normalize()); ray.far = L - 0.3; ray.near = 0.05;
        const hit = ray.intersectObjects(near, false)[0]; if (hit) { hid++; what = hit; } }
      n++; bn++; if (hid === 3) { bad++; bb++; let o = what.object; const nm = o.name || (o.parent && o.parent.name) || o.geometry.type; by[nm] = (by[nm] || 0) + 1; if (process.env.VERBOSE) out(`  ${id} at ${q.x.toFixed(1)},${q.z.toFixed(1)} yaw ${k} hidden by ${nm} at ${what.point.toArray().map((v) => v.toFixed(1))} (ground ${y.toFixed(1)}) cam ${rig.cam.position.distanceTo(f).toFixed(1)}`); }
    }
  }
  if (bb) worst[id] = `${bb}/${bn}`;
}
out(`hidden ${bad} of ${n} views (${(bad / n * 100).toFixed(1)}%)`); out(JSON.stringify(worst)); out(JSON.stringify(by)); process.exit(0);
