// The sandcastle plots: how far the rim of each wet-sand disc sits above or below the sand, all round.
import { start } from './common.mjs';
const S = await start({}); const g = S.g; S.step(5); const THREE = await import('three'); const H = (x, z) => g.world.height(x, z);
for (const o of g.scene.children.filter((c) => /^castle_plot/.test(c.name))) { o.updateMatrixWorld(true); let up = 0, dn = 0;
  for (let k = 0; k < 16; k++) { const v = new THREE.Vector3(Math.sin(k * 0.39) * 1.2, 0.03, Math.cos(k * 0.39) * 1.2).applyMatrix4(o.matrixWorld); const d = v.y - H(v.x, v.z); up = Math.max(up, d); dn = Math.min(dn, d); }
  console.log(o.name, 'rim above sand', up.toFixed(2), 'below', dn.toFixed(2)); }
process.exit(0);
