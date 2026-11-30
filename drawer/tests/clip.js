// Clipping test: are any toy surfaces inside solid scenery?
//   node tests/clip.js board            every toy standing on every space (alone and four together), plus every hop between spaces
//   node tests/clip.js mini brawl,fan   CPU minigames: toy surfaces inside cover/walls/props, and feet sinking through the floor
// "Inside" is checked by casting a ray up from sample points on the toy and counting how many times it crosses each solid mesh.
const { chromium } = require('playwright'); const path = require('path');
const mode = process.argv[2] || 'board', ids = (process.argv[3] || 'brawl').split(','), secs = +(process.argv[4] || 40);
const HELPERS = () => {
  window.__clip = {
    // solid scenery: closed meshes that aren't toys, effects, floors, tubes or flat planes
    solids(scene, toyRoots, extraSkip = () => false) {
      scene.updateMatrixWorld(true);                       // nothing has rendered yet, so place everything first
      const owned = new Set(); toyRoots.forEach(r => r.traverse(o => owned.add(o)));
      const out = [];
      scene.traverse(o => {
        if (!o.isMesh || owned.has(o) || !o.visible) return;
        const g = o.geometry, tp = g && g.type;
        if (!g || /Plane|Tube|Circle|Ring/.test(tp) || (g.parameters && g.parameters.openEnded)) return;
        const m = Array.isArray(o.material) ? o.material[0] : o.material;
        if (!m || m.transparent && m.opacity < 0.6 || m.depthWrite === false) return;
        if (extraSkip(o)) return;
        let p = o, vis = true; while (p) { if (!p.visible) vis = false; p = p.parent; } if (!vis) return;
        for (const mm of Array.isArray(o.material) ? o.material : [o.material]) mm.side = THREE.DoubleSide;
        out.push(o);
      });
      return out;
    },
    // sample points on a toy's surface (world space)
    points(root, step = 6) {
      root.updateMatrixWorld(true); const pts = []; const v = new THREE.Vector3();
      root.traverse(o => {
        if (!o.isMesh || !o.visible || !o.geometry || !o.geometry.attributes.position) return;
        const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m && m.transparent && m.opacity < 0.6) return;
        const a = o.geometry.attributes.position, n = a.count, st = Math.max(1, Math.floor(n / 40));
        for (let i = 0; i < n; i += st * step / 6) { v.fromBufferAttribute(a, Math.floor(i)).applyMatrix4(o.matrixWorld); pts.push([v.clone(), o]); }
      });
      return pts;
    },
    inside(p, solids, rc) {
      rc.set(p, new THREE.Vector3(0, 1, 0)); rc.far = 60;
      const hits = rc.intersectObjects(solids, false), count = new Map();
      for (const h of hits) count.set(h.object, (count.get(h.object) || 0) + 1);
      for (const [o, c] of count) if (c % 2 === 1) {
        // how deep: distance to the nearest surface of that mesh in a few directions
        let d = 1e9; for (const dir of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0]]) { rc.set(p, new THREE.Vector3(...dir)); rc.far = 5; const h = rc.intersectObject(o, false)[0]; if (h) d = Math.min(d, h.distance); }
        return { o, depth: d };
      }
      return null;
    },
    part(toy, o) { for (const L of toy.limbs) { let f = ''; L.end.traverse(x => { if (x === o) f = L.kind === 'leg' ? 'foot' : 'hand'; }); [L.s1.g, L.s2.g].forEach(g => g.traverse(x => { if (x === o) f = L.kind; })); if (f) return f; } return 'body'; },
    name(o) { let p = o, n = ''; while (p && !n) { n = p.name || ''; p = p.parent; } const w = new THREE.Vector3(); o.getWorldPosition(w); return n || (o.geometry.type.replace('Geometry', '') + '@' + w.toArray().map(v => v.toFixed(1)).join(',')); },
  };
};
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  if (mode === 'board') {
    const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.goto('file://' + path.resolve(__dirname, '../index.html') + '?test&toys'); await pg.waitForTimeout(1500);
    await pg.evaluate(HELPERS);
    const res = await pg.evaluate(() => {
      const C = window.__clip, rc = new THREE.Raycaster(), report = {}, TOL = 0.05;   // under 0.05 is touching, not clipping
      const note = (key, depth) => { if (depth < TOL) return; if (!report[key] || report[key] < depth) report[key] = +depth.toFixed(3); };
      const ids = CAST.map(c => c.id);
      for (let batch = 0; batch < 3; batch++) {
        SEATS = ids.slice(batch * 4, batch * 4 + 4).map(c => ({ dev: null, cpu: true, char: c, look: { hat: 'none', tint: 0 } }));
        newGame(10); const world = buildBoardWorld(); G.current = -1;
        const toyRoots = G.players.map(p => p.toy.root);
        const solids = C.solids(world.scene, toyRoots, o => o === BW.markRing || BW.dots.includes(o) || o.parent === BW.hand || BW.motes.includes(o));
        const settle = () => { for (let k = 0; k < 40; k++) boardTick(1 / 30); };
        const check = (label) => { for (const p of G.players) { if (p.lane === 'park') continue; for (const [pt] of C.points(p.toy.root)) { const r = C.inside(pt, solids, rc); if (r) note(`${label} · ${p.char} in ${C.name(r.o)}`, r.depth); } } };
        // everyone together on each space
        for (let i = 0; i < LOOP.length; i++) { for (const p of G.players) { p.lane = 'loop'; p.pos = i; p.anim = null; } settle(); check(`space ${i} (4 together)`); }
        // alone on each space (the others parked on the exit path)
        for (const solo of G.players) {
          for (let i = 0; i < LOOP.length; i++) { for (const p of G.players) { if (p === solo) { p.lane = 'loop'; p.pos = i; } else { p.lane = 'exit'; p.pos = G.players.indexOf(p) % EXIT_LEN; } p.anim = null; } settle(); for (const [pt, part] of C.points(solo.toy.root)) { const r = C.inside(pt, solids, rc); if (r) note(`space ${i} (alone) · ${solo.char} ${C.part(solo.toy, part)} in ${C.name(r.o)}`, r.depth); } }
        }
        // hops: the arc between each pair of spaces (also the shortcut jumps)
        const hops = LOOP.map((s, i) => [i, (i + 1) % LOOP.length, 1.1]).concat(LOOP.filter(s => s.short).map(s => [s.i, s.short.to, s.short.lm === 'can' ? 0.3 : 2.4]));
        for (const pl of G.players) {
          for (const [a, c, arc] of hops) {
            // start from where the toy really stands on space a, end where it will stand on space c
            for (const p of G.players) { if (p !== pl) { p.lane = 'exit'; p.pos = G.players.indexOf(p) % EXIT_LEN; } }
            pl.lane = 'loop'; pl.pos = a; settle(); const from = pl.toy.root.position.clone(); pl.pos = c; settle(); const to = pl.toy.root.position.clone();
            for (let k = 0.15; k < 0.9; k += 0.15) { pl.toy.root.position.lerpVectors(from, to, k); pl.toy.root.position.y += Math.sin(Math.PI * k) * arc; pl.toy.yaw = Math.atan2(to.x - from.x, to.z - from.z); toyTick(pl.toy, 1 / 60, { board: true, moving: true, speed: 1, face: pl.toy.yaw }); for (const [pt] of C.points(pl.toy.root, 12)) { const r = C.inside(pt, solids, rc); if (r && !(arc < 0.5 && /Cylinder|Torus/.test(r.o.geometry.type)))   // the Can Tunnel hop goes through the can on purpose
                 note(`hop ${a}→${c} · ${pl.char} in ${C.name(r.o)}`, r.depth); } }
          }
        }
        world.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); });
      }
      return report;
    });
    const keys = Object.keys(res).sort((a, b) => res[b] - res[a]);
    console.log(keys.length ? keys.length + ' clipping spots (deepest first):\n' + keys.slice(0, 60).map(k => `  ${res[k]}  ${k}`).join('\n') : 'board: no clipping', errs.length ? errs : '');
    await b.close(); return;
  }
  // minigames
  await Promise.all(ids.map(async id => {
    const pg = await b.newPage({ viewport: { width: 960, height: 540 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.goto('file://' + path.resolve(__dirname, '../index.html') + '?test&speed=3&mini=' + id);
    await pg.evaluate(HELPERS);
    const report = {}; let floorWorst = 0, samples = 0, underWhat = ''; const t0 = Date.now();
    while (Date.now() - t0 < secs * 1000) {
      const r = await pg.evaluate(() => {
        const g = window.__g; if (!g || !g.us || !g.us[0] || !g.us[0].toy || typeof WORLD === 'undefined' || !WORLD) return null;
        const C = window.__clip, rc = new THREE.Raycaster(), toyRoots = g.us.filter(u => u.toy).map(u => u.toy.root);
        const props = new Set(); for (const p of WORLD.props || []) p.mesh.traverse(o => props.add(o));
        const carried = new Set(); WORLD.scene.traverse(o => { if (o.isGroup && o.children.length === 4 && o.children[0].geometry && o.children[0].geometry.parameters && Math.abs((o.children[0].geometry.parameters.height || 0) - 0.8) < 0.01) o.traverse(x => carried.add(x)); });
        const puffs = new Set((WORLD.puffs && WORLD.puffs.list || []).map(p => p.m || p.mesh || p));
        const solids = C.solids(WORLD.scene, toyRoots, o => props.has(o) || carried.has(o) || puffs.has(o) || o.geometry === GEO.sphereLo || (g.balls || []).some(bl => { let f = false; (bl.mesh || bl.m) && (bl.mesh || bl.m).traverse(x => { if (x === o) f = true; }); return f; }) || (g.items || []).some(it => { let f = false; it.mesh && it.mesh.traverse(x => { if (x === o) f = true; }); return f; }));
        const out = {}; let floor = 0;
        for (const u of g.us) {
          if (!u.toy || !u.alive || u.falling || u.out >= 0 || u.heldBy || u.z > 0 || (u.stun > 0.05 && !(u.hang > 0))) continue;
          const pts = C.points(u.toy.root, 10);
          const st = (u.hang > 0 ? 'hanging' : u.toy.act ? 'act:' + u.toy.act.kind : u.toy.emote ? 'emote:' + u.toy.emote.kind : u.mvx * u.mvx + u.mvy * u.mvy > 900 ? 'moving' : 'standing');
          for (const [pt, part] of pts) { const hit = C.inside(pt, solids, rc); if (hit && hit.depth > 0.04) { const k = `${u.char} ${C.part(u.toy, part)} (${st}) in ${C.name(hit.o)}`; out[k] = Math.max(out[k] || 0, +hit.depth.toFixed(3)); } }
          // feet through the floor: lowest toy point vs where the toy stands
          let low = 1e9, lowWhat = ''; for (const [p, part] of pts) if (p.y < low) { low = p.y; lowWhat = `${u.char} ${C.part(u.toy, part)} (${st})`; }
          if (u.toy.root.position.y - low > floor) { floor = u.toy.root.position.y - low; out['_under'] = lowWhat; }
        }
        return { out, floor };
      });
      if (r) { samples++; for (const k in r.out) if (k !== '_under') report[k] = Math.max(report[k] || 0, r.out[k]); if (r.floor > floorWorst) { floorWorst = r.floor; underWhat = r.out._under; } }
      await pg.waitForTimeout(400);
    }
    const keys = Object.keys(report).sort((a, b) => report[b] - report[a]);
    console.log(id, JSON.stringify({ samples, deepestUnderFloor: +floorWorst.toFixed(3), underWhat, clipping: keys.slice(0, 12).map(k => `${report[k]} ${k}`), errs: errs.slice(0, 2) }));
  }));
  await b.close();
})();
