// Every grounded piece the running game has put in the valley (outside the baked town props): any whose footprint
// spans a slope so that one side would hang in the air. Footprint = its turned bounding box at floor level.
import { start } from './common.mjs';
const S = await start({}); const g = S.g; g.state.hour = 12; S.step(30);
const THREE = await import('three'); const H = (x, z) => g.world.height(x, z);
const box = new THREE.Box3(), seen = []; const MIN = +(process.env.MIN || 0.25);
let TOP = null; const walk = (o, depth) => { if (!o.visible) return; if (depth > 0 && (o.isMesh || o.isGroup || o.type === 'Object3D')) {
    const wp = new THREE.Vector3(); o.getWorldPosition(wp); const h = H(wp.x, wp.z);
    if (Math.abs(wp.x) < 260 && Math.abs(wp.z) < 260 && Math.abs(wp.y - h) < 0.12 && !o.isInstancedMesh) {
      box.setFromObject(o); const sx = box.max.x - box.min.x, sz = box.max.z - box.min.z;
      if (sx > 0.8 && sz > 0.4 && sx < 12 && sz < 12) { let lo = 1e9, hi = -1e9; const cx = (box.min.x + box.max.x) / 2, cz = (box.min.z + box.max.z) / 2; for (const [x, z] of [...Array(8)].map((_, k) => [cx + Math.sin(k * 0.785) * sx * 0.47, cz + Math.cos(k * 0.785) * sz * 0.47])) { const hh = H(x, z); lo = Math.min(lo, hh); hi = Math.max(hi, hh); }
        if (wp.y - lo > MIN) seen.push([+(wp.y - lo).toFixed(2), (o.name || o.type) + '/' + (o.geometry ? o.geometry.type : '') + '/' + (o.material && o.material.name || '') + ' in ' + (TOP.name || TOP.type) + '#' + g.scene.children.indexOf(TOP) + ' kids ' + TOP.children.length, wp.x.toFixed(1), wp.z.toFixed(1), sx.toFixed(1) + 'x' + sz.toFixed(1), depth]); return; } } }
  if (depth < 3) for (const c of o.children) walk(c, depth + 1); };
for (const c of g.scene.children) { if (c === g.world.root || c.name === 'static') continue; TOP = c; walk(c, 0); }
seen.sort((a, b) => b[0] - a[0]); console.log('found', seen.length); for (const s of seen.slice(0, 40)) console.log(s.join(' '));
process.exit(0);
