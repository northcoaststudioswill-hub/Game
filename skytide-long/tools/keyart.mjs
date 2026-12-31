// Cover picture: node tools/keyart.mjs [name] [w] [h]. Tolly leaping off a mesa, clapper out, whale overhead, no HUD.
import { openGame } from './lib.mjs';
const [name = 'Vera-keyart', w = 1600, h = 900, only] = process.argv.slice(2);
const g = await openGame({ level: 'mesas', q: 'high', w: +w, h: +h }); await g.run(.3);
await g.eval(() => { document.getElementById('ui').style.display = 'none'; const V = G.THREE.Vector3, d = new V(0, -1, 0), hit = G.physics.raycast(new V(0, 60, 22.5), d, 80); G.player.teleport(hit.point.clone().add(new V(0, .1, 0)), Math.PI); G.player.maxHealth = 9; G.player.heal(9); });
await g.run(.6); const S = +(only || 0);
await g.run(.30, { world: { x: .25, z: -1 }, jump: true }); await g.run([.17, .1, .24][S], { world: { x: .3, z: -1 }, jump: true, throw: true });
console.log(JSON.stringify(await g.state()));
await g.eval(S => { const p = G.player.pos, c = G.camera, C = [[-3.4, -1.5, 6.6, 1.6, 3.4, -10, 50], [-2.2, -1.2, 5.4, 1.2, 3.6, -10, 56], [3.6, -1.7, 6.2, -1.2, 3.6, -10, 52]][S];
  c.fov = C[6]; c.position.set(p.x + C[0], p.y + C[1], p.z + C[2]); c.lookAt(p.x + C[3], p.y + C[4], p.z + C[5]); c.updateProjectionMatrix(); c.updateMatrixWorld();
  const W = []; G.scene.traverse(o => { if (o.name === 'whale') W.push(o); }); const sea = G.art.seaY; W[0].position.set(p.x + 26, sea - 9, p.z - 92); W[0].rotation.set(.12, -2.05, Math.PI - .1, 'YXZ'); W[0].scale.setScalar(3.4); if (W[1]) { W[1].position.set(p.x - 74, sea - 2, p.z - 150); W[1].rotation.set(0, -2.2, Math.PI, 'YXZ'); W[1].scale.setScalar(2.2); } }, S);
console.log(await g.shot(name)); console.log((await g.eval(() => G.errors.slice(0, 2))).join('\n')); await g.close();
