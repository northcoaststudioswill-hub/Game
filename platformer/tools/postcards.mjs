// Photographs every place for the Places cards: 640x400 jpg, no UI. node tools/postcards.mjs [level,level]
import { openGame } from './lib.mjs'; import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process'; import { fileURLToPath } from 'url';
const out = path.join(path.dirname(fileURLToPath(import.meta.url)), '../game/assets/ui'); fs.mkdirSync(out, { recursive: true });
const S = { // tp: where Tolly stands, cam/look absolute, lamps for the deep
  mesas: { rel: 1, cam: [-7, 5, 12], look: [9, 14, -50] },
  wrecks: { tp: [108, 40, 14], cam: [24, 30, 40], look: [120, 24, 0] },
  deep: { tp: [6, 49, -15], rel: 1, cam: [1.5, 6.6, 12], look: [-4, 3.5, -20], ring: 45 },
  cathedral: { tp: [-7.6, 11.2, -13], cam: [5.5, 22, 20], look: [-3, 14.5, -40] },
  hermit: { cam: [-4.5, 4.6, 34], look: [1, 7.5, -10], tp: [-1.5, .3, 25] },
};
const want = process.argv[2]?.split(',') || Object.keys(S);
for (const id of want) { const s = S[id], g = await openGame({ level: id, q: 'high', w: 1280, h: 800 }); await g.run(.4);
  await g.eval(s => { document.getElementById('ui').style.display = 'none'; const V = (a) => new G.THREE.Vector3(...a); if (s.tp) G.player.teleport(V(s.tp), Math.PI); for (const l of s.lamps || []) G.art.light(V(l).add(G.player.pos), 17, 99, '#ffcf8a'); if (s.ring) for (const t of [...G.targets.list]) if (t.pos.distanceTo(G.player.pos) < s.ring && t.kind !== 'enemy') t.onRing?.({ pos: t.pos, radius: 3, power: 1, chain: 1, kind: 'zip', dir: new G.THREE.Vector3(0, 1, 0) }); }, s);
  await g.run(1.2); await g.eval(s => { const p = G.player.pos, o = s.rel ? p : { x: 0, y: 0, z: 0 }, c = s.cam, l = s.look; G.camera.position.set(o.x + c[0], o.y + c[1], o.z + c[2]); G.camera.lookAt(o.x + l[0], o.y + l[1], o.z + l[2]); G.camera.updateMatrixWorld(); }, s);
  const f = await g.shot('Vera-card-' + id), j = path.join(out, id + '.jpg'); let q = 88; do { execFileSync('convert', [f, '-resize', '640x400!', '-strip', '-interlace', 'Plane', '-quality', String(q), j]); q -= 5; } while (fs.statSync(j).size > 60000 && q > 40); console.log(id, fs.statSync(j).size, 'q', q + 5); await g.close(); }
