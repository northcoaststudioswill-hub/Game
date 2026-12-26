// First picture of the poster: a crowded stand-in square, both players on it. node tools/poster.mjs [q] [distance] [name]   env SUN, W, H, CROWD (Vera)
import { openGame } from './lib.mjs';
const q = process.argv[2] || 'low', dist = +(process.argv[3] || 40), name = process.argv[4] || 'Vera-square';
const g = await openGame({ level: 'gym', q, sun: +(process.env.SUN || 0), w: +(process.env.W || 960), h: +(process.env.H || 540) });
await g.eval(([dist, n]) => {
  const T = G.THREE, M = G.art.material, root = G.game.level.root, C = new T.Color(), m4 = new T.Matrix4(), rnd = i => { const x = Math.sin(i * 91.7) * 4375.8; return x - Math.floor(x); };
  document.getElementById('ui').style.display = 'none';
  root.clear();
  const box = (x, y, z, w, h, d, mat) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), M(mat)); o.position.set(x, y + h / 2, z); o.castShadow = o.receiveShadow = true; root.add(o); return o; };
  box(0, -3, 0, 70, 3, 44, 'paving'); box(0, -3.4, 27, 70, 3, 10, 'stone');
  const walls = ['yellow', 'white', 'coral', 'mint', 'apricot', 'sky', 'white', 'yellow'];
  for (let i = 0; i < 8; i++) {
    const x = -30 + i * 8.6, h = 8 + rnd(i) * 8, z = -20 - rnd(i + 5) * 2;
    box(x, 0, z, 8.4, h, 9, walls[i]);
    const roof = new T.Mesh(new T.ConeGeometry(6.6, 2.4, 4, 1).rotateY(Math.PI / 4), M('roof'));
    roof.position.set(x, h + 1.2, z); roof.castShadow = roof.receiveShadow = true; root.add(roof);
    for (let f = 0; f < Math.floor(h / 3.4); f++) for (let k = -1; k < 2; k++) { box(x + k * 2.4, 1.6 + f * 3.4, z + 4.5, 1.1, 1.8, .12, 'navy'); box(x + k * 2.4 - .85, 1.6 + f * 3.4, z + 4.55, .5, 1.8, .16, 'shutter'); box(x + k * 2.4 + .85, 1.6 + f * 3.4, z + 4.55, .5, 1.8, .16, 'shutter'); }
    const a = new T.Mesh(new T.BoxGeometry(6, .15, 2.6), M('awning', { a: ['coral', 'yellow', 'mint'][i % 3] })); a.position.set(x, 3.4, z + 5.6); a.rotation.x = .3; a.castShadow = a.receiveShadow = true; root.add(a);
  }
  box(-34, 0, 2, 7, 13, 22, 'apricot'); box(34, 0, 4, 7, 9, 20, 'mint');
  for (let i = 0; i < 5; i++) { box(-20 + i * 10, 0, 18, .5, 6, .5, 'wood'); const p = new T.Mesh(new T.ConeGeometry(2.6, 2, 7), M('palm')); p.position.set(-20 + i * 10, 6.6, 18); p.castShadow = p.receiveShadow = true; root.add(p); }
  const body = new T.InstancedMesh(new T.CapsuleGeometry(.32, .9, 4, 10), M('cloth'), n), head = new T.InstancedMesh(new T.SphereGeometry(.24, 10, 8), M('apricot'), n);
  for (let i = 0; i < n; i++) { const x = -28 + rnd(i * 3) * 56, z = -13 + rnd(i * 3 + 1) * 34; m4.makeTranslation(x, .78, z); body.setMatrixAt(i, m4); body.setColorAt(i, C.set(G.art.TOWN[i % 8])); m4.makeTranslation(x, 1.75, z); head.setMatrixAt(i, m4); }
  for (const o of [body, head]) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; root.add(o); }
  root.updateMatrixWorld(true);
  if (!G.scene.getObjectByProperty('name', 'figure-stand')) {
    const mk = (geo, i, y) => { const o = new T.Mesh(geo, M('p' + i)); o.userData.duo = i; o.castShadow = o.receiveShadow = true; G.scene.add(o); o.position.copy(G.duo.both[i].pos); o.position.y += y; return o; };
    G.duo.a.pos.set(9, 4.5, 3); G.duo.b.pos.set(3, 0, 6); G.duo.mid.set(6, 2, 4.5);
    window.mine = [mk(new T.SphereGeometry(.62, 16, 12), 0, .7), mk(new T.CapsuleGeometry(.22, 1.8, 4, 10), 1, 1.15)];
    for (let k = 0; k < 2; k++) { const a = G.duo.a.pos.clone().setY(5.4), b = G.duo.b.pos.clone().setY(1.5), c = a.clone().lerp(b, .5); c.y -= .6; const pts = (k ? [c, c.clone().lerp(b, .5).setY(c.y * .5 + b.y * .5 - .15), b] : [a, a.clone().lerp(c, .5).setY(a.y * .5 + c.y * .5 - .15), c]); const o = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 20, .13, 8), M('p' + k)); o.userData.duo = k; o.castShadow = o.receiveShadow = true; G.scene.add(o); }
  }
  G.scene.children.forEach(o => { if (o.isMesh && o.material.type === 'MeshStandardMaterial' || o.isLine) o.visible = false; });
  G.camera.fov = 50; G.camera.position.set(6, 2 + dist * .62, 4.5 + dist * .78); G.camera.lookAt(6, 1, 1); G.camera.updateProjectionMatrix();
  G.art.levelStart(G.game.level);
}, [dist, +(process.env.CROWD || 220)]);
await g.shot(name);
console.log(JSON.stringify(await g.eval(() => { G.test.draw(); return { ...G.art.info, programs: G.renderer.info.programs.length, bad: G.renderer.info.programs.filter(p => p.diagnostics && !p.diagnostics.runnable).length, errors: G.errors.map(e => e.slice(0, 900)).slice(0, 3) }; })));
await g.close();
