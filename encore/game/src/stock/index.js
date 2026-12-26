// The stock: thousands of breakable things, one instanced mesh per type and floor, a grid to find them, and what happens when they meet a bull. (Knox)
// Contract: bus #33. Rest pieces cost nothing per frame; only pieces that fall, slide or topple are stepped.
import * as THREE from 'three';
import { STOCK, dress } from './types.js'; import { createShatter } from './fracture.js'; import { createWayHome } from './wayhome.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), CELL = 2, MAXR = 1.75, G0 = 26, PI = Math.PI, clamp = THREE.MathUtils.clamp;
const Y = V(0, 1, 0), ONE = V(1, 1, 1), ZERO = new THREE.Matrix4().makeScale(0, 0, 0), m4 = new THREE.Matrix4(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), v1 = V(), v2 = V(), v3 = V(), v4 = V();

export default function create(G) {
  let items = [], byId = new Map(), grid = new Map(), active = new Set(), rocking = new Set(), pulls = [], groups = new Map(), dirty = new Set(), geos = new Map(), stamp = 0, floorsY = [0], chainN = 0, chainV = 0, chainT = 0, fxLeft = 12, paintLeft = 6, inStep = 0;
  const push = V(), normal = V(), hit = [], root = new THREE.Group(); root.name = 'stock'; G.scene.add(root);
  const S = { STOCK, dress, missiles: new Set(), get items() { return items; }, get count() { return items.length; }, add, collide, blast, topple: (id, dir, o) => { const i = get(id); if (i) topple(i, dir, o); }, drop: id => { const i = get(id); if (i) drop(i); }, smash: (id, o) => { const i = get(id); if (i) breakIt(i, o || {}); }, litterAt, state, restore, near, left, get: id => typeof id === "object" ? id : byId.get(id), step, frame, levelStart, levelEnd, ground, spill, restock, clearRing, moved: it => { move(it); draw(it); } };
  const get = S.get;
  const floorOf = y => { let f = 0; for (let i = 0; i < floorsY.length; i++) if (y > floorsY[i] - 1.5) f = i; return f; };
  const key = (f, x, z) => f * 1048576 + (Math.floor(x / CELL) + 512) * 1024 + Math.floor(z / CELL) + 512;

  const pieces = createShatter(G, STOCK); S.pieces = pieces;
  // ---------- setting up
  function levelStart(level) { levelEnd(); floorsY = (level.floors || []).map(f => f.y); if (!floorsY.length) floorsY = [0]; litter.reset(); add(level.stock || []); const t0 = performance.now(), here = Object.keys(STOCK), beasts = {}; for (const t of G.chars.creatureTypes || []) { try { const c = G.chars.creature(t); c.object.traverse(o => { if (o.isSkinnedMesh && !beasts[t]) beasts[t] = o.geometry; }); c.dispose?.(); } catch (e) { console.warn('shatter', t, e.message); } } pieces.prepare(here, geometry, beasts); S.cutMs = performance.now() - t0; }
  function levelEnd() { for (const g of groups.values()) { root.remove(g.mesh); g.mesh.dispose(); if (g.far) { root.remove(g.far); g.far.dispose(); } } items = []; byId.clear(); grid.clear(); active.clear(); rocking.clear(); pulls.length = 0; groups.clear(); dirty.clear(); pieces.dispose(); S.missiles.clear(); chainN = 0; litter.reset(); }
  function add(defs) {
    const touched = new Set(), fresh = [];
    for (const d of defs) {
      const D = STOCK[d.type]; if (!D) { console.warn('stock: no type', d.type); continue; }
      const it = { i: items.length, def: d, type: d.type, D, id: d.id, tag: d.tag, pos: d.pos.isVector3 ? d.pos.clone() : V(...d.pos), yaw: d.yaw || 0, s: d.scale || 1, alive: true, st: 0, vel: null, kids: null, on: null, hits: 0, knocks: 0, cd: 0, tilt: 0, dir: null, w: 0, stamp: 0 };
      it.floor = it.floor0 = floorOf(it.pos.y); it.home = it.pos.clone(); it.r = D.rad * it.s; it.h = D.h * it.s; items.push(it); fresh.push(it); if (d.id != null) byId.set(d.id, it); place(it); const k = it.type + '|' + it.floor; let g = groups.get(k); if (!g) groups.set(k, g = { type: it.type, floor: it.floor, list: [], mesh: null }); it.g = g; it.slot = g.list.length; g.list.push(it); touched.add(g);
    }
    for (const it of fresh) if (it.def.on != null) { const p = byId.get(it.def.on); if (p) { it.on = p; (p.kids ??= []).push(it); } }
    for (const g of touched) build(g);
    return fresh;
  }
  // Far version of small ware: read the outline and the blue of the near model at six heights and turn a six-sided copy of it. 64 triangles.
  const fars = new Map(), LOD = G.quality === 'low' ? 13 : 17;
  function farGeometry(type) {
    if (fars.has(type)) return fars.get(type); const g = geometry(type), p = g.attributes.position, c = g.attributes.color, h = STOCK[type].h, lv = G.quality === 'low' ? [0, .42, .84, 1] : [0, .16, .42, .68, .84, 1], N = G.quality === 'low' ? 4 : 6, rr = [], cc = [];
    for (let k = 0; k < lv.length; k++) { let r = .02, best = null, bd = 9; for (let i = 0; i < p.count; i++) { const d = Math.abs(p.getY(i) / h - lv[k]); if (d < bd - .02) { bd = d; } } for (let i = 0; i < p.count; i++) if (Math.abs(p.getY(i) / h - lv[k]) <= bd + .05) r = Math.max(r, Math.hypot(p.getX(i), p.getZ(i))); rr.push(r * .9); void best; }
    // colour of a band = blue if a fair share of it is blue. An average would turn cobalt on white into grey.
    for (let k = 0; k < lv.length - 1; k++) { const blue = [0, 0, 0], pale = [0, 0, 0]; let nb = 0, np = 0; if (c) for (let i = 0; i < p.count; i++) { const y = p.getY(i) / h; if (y < lv[k] - .02 || y > lv[k + 1] + .02) continue; const R = c.getX(i), Gc = c.getY(i), B = c.getZ(i); if (B > R * 1.35) { nb++; blue[0] += R; blue[1] += Gc; blue[2] += B; } else { np++; pale[0] += R; pale[1] += Gc; pale[2] += B; } } const b = nb ? blue.map(v => v / nb) : [.1, .2, .7], w = np ? pale.map(v => v / np) : [.93, .92, .88]; cc.push([b, w, nb / (nb + np || 1)]); }
    const P = [], C = [], pt = (k, i) => { const a = i / N * 6.2832; return [Math.cos(a) * rr[k], lv[k] * h, Math.sin(a) * rr[k]]; }, tri = (a, b, d, col) => { P.push(...a, ...b, ...d); for (let i = 0; i < 3; i++) C.push(...col); };
    for (let k = 0; k < lv.length - 1; k++) for (let i = 0; i < N; i++) { const [b, w, share] = cc[k], col = share > .55 ? b : share > .22 ? (i % 2 ? b : w) : w, a = pt(k, i), a2 = pt(k, i + 1), d = pt(k + 1, i), e = pt(k + 1, i + 1); tri(a, d, a2, col); tri(a2, d, e, col); } for (let i = 1; i < N - 1; i++) tri(pt(lv.length - 1, 0), pt(lv.length - 1, i + 1), pt(lv.length - 1, i), cc[cc.length - 1][1]);
    if (STOCK[type].box) { const [bx, bz] = STOCK[type].box, b = new THREE.BoxGeometry(bx * 1.9, h, bz * 1.9).toNonIndexed().translate(0, h / 2, 0); P.length = C.length = 0; P.push(...b.attributes.position.array); const [bl, wh] = cc[2]; for (let i = 0; i < 36; i++) C.push(...(i % 6 < 3 ? bl : wh)); }   // square things stay square: 12 triangles
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); for (const [k, a] of Object.entries(g.attributes)) if (!['position', 'normal', 'color', 'uv'].includes(k)) { const v = new Float32Array(P.length / 3 * a.itemSize); for (let i = 0; i < v.length; i++) v[i] = a.array[i % a.itemSize]; o.setAttribute(k, new THREE.BufferAttribute(v, a.itemSize)); }
    o.computeVertexNormals(); fars.set(type, o); return o;
  }
  const small = D => D.h <= 1.6 && D.w === 0 && !D.hang && !D.loose;
  // every quarter second the ware near the camera gets the good model and the rest the simple one; both lists stay packed
  let lodT = 0; const lodP = V(1e9, 0, 0);
  function relod(force) { const c = G.camera.position; if (!force && c.distanceToSquared(lodP) < 4) return; lodP.copy(c); for (const g of groups.values()) if (g.far && (force || g.mesh.visible)) sortLod(g, c); }
  function sortLod(g, c) { let a = 0, b = 0; for (const it of g.list) { if (!it.alive) continue; const near = it.st || it.pos.distanceToSquared(c) < LOD * LOD; it.m = near ? g.mesh : g.far; it.slot = near ? a++ : b++; put(it); } g.mesh.count = a; g.far.count = b; dirty.add(g); }
  function geometry(type) {
    if (geos.has(type)) return geos.get(type); let g = null; const M = STOCK[type]; try { g = G.chars.stockGeometry?.(M.model && !G.chars.stockGeometry(type)?.geometry ? M.model : type)?.geometry || null; if (g && M.model && M.ms && !G.chars.stockGeometry(type)?.geometry) g = g.clone().scale(M.ms, M.ms, M.ms); } catch (e) { console.warn('stockGeometry', type, e); }
    if (g) { geos.set(type, g); return g; } const D = STOCK[type]; g = D.box ? new THREE.BoxGeometry(D.box[0] * 2, D.h, D.box[1] * 2) : new THREE.CylinderGeometry(D.r * .92, D.r * .7, D.h, 9); g.translate(0, D.h / 2, 0); return g;   // grey box until Pip's model lands
  }
  let near2 = null; const mat = n => { try { return G.art.material(n); } catch { return null; } };
  function material() { const m = near2 ??= G.art.material('stock', { near: 2.4 }); return m && m.color?.getHex?.() !== 0xff00ff ? m : mat('china'); }
  function build(g) {
    if (g.mesh) { root.remove(g.mesh); g.mesh.dispose(); }
    const m = g.mesh = new THREE.InstancedMesh(geometry(g.type), material(), g.list.length); m.name = 'stock:' + g.type; m.castShadow = STOCK[g.type].h > .7; m.receiveShadow = true; for (const it of g.list) { it.m = m; if (it.alive) draw(it); else m.setMatrixAt(it.slot, ZERO); }
    if (small(STOCK[g.type]) && g.list.length > 6) { if (g.far) { root.remove(g.far); g.far.dispose(); } g.far = new THREE.InstancedMesh(farGeometry(g.type), material(), g.list.length); g.far.name = 'far:' + g.type; g.far.castShadow = false; g.far.receiveShadow = true; g.far.count = 0; g.far.visible = m.visible; } else for (const it of g.list) it.m = m;
    m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); m.boundingSphere.radius += 6; root.add(m); m.userData.stock = true; seenF = -1; if (g.far) { g.far.boundingSphere = m.boundingSphere.clone(); root.add(g.far); sortLod(g, G.camera.position); }
  }
  function refreshModels() { geos.clear(); fars.clear(); for (const g of groups.values()) build(g); }
  S.refreshModels = refreshModels;
  function draw(it) { put(it); dirty.add(it.g); }
  function put(it) {
    q1.setFromAxisAngle(Y, it.yaw); if (it.tilt) { v1.set(it.dir.z, 0, -it.dir.x); q2.setFromAxisAngle(v1, it.tilt); q1.premultiply(q2); }
    m4.compose(it.pos, q1, v2.setScalar(it.s)); (it.m || it.g.mesh)?.setMatrixAt(it.slot, m4);
  }
  function hide(it) { (it.m || it.g.mesh)?.setMatrixAt(it.slot, ZERO); dirty.add(it.g); }
  function place(it) { it.key = key(it.floor, it.pos.x, it.pos.z); let c = grid.get(it.key); if (!c) grid.set(it.key, c = []); c.push(it); }
  function lift(it) { const c = grid.get(it.key); if (c) { const i = c.indexOf(it); if (i >= 0) { c[i] = c[c.length - 1]; c.pop(); } } it.key = -1; }
  function move(it) { it.floor2 = floorOf(it.pos.y); const k = key(it.floor2, it.pos.x, it.pos.z); if (k !== it.key) { lift(it); it.key = k; let c = grid.get(k); if (!c) grid.set(k, c = []); c.push(it); } }
  // everything whose centre is within reach of x,z on the floor(s) around y
  function query(pos, r, out = []) { out.length = 0; const f = floorOf(pos.y + .3), R = r + MAXR; for (let ff = Math.max(0, f - (pos.y < floorsY[f] - .5 ? 1 : 0)); ff <= f; ff++) for (let x = Math.floor((pos.x - R) / CELL); x <= Math.floor((pos.x + R) / CELL); x++) for (let z = Math.floor((pos.z - R) / CELL); z <= Math.floor((pos.z + R) / CELL); z++) { const c = grid.get(ff * 1048576 + (x + 512) * 1024 + z + 512); if (c) for (const it of c) if (it.alive) out.push(it); } return out; }
  function near(pos, r) { return query(pos, r, []).filter(i => Math.hypot(i.pos.x - pos.x, i.pos.z - pos.z) < r + i.r); }
  // signed gap between a circle and a piece, seen from above; n = direction out of the piece
  function gap(it, x, z, r, n) {
    let dx = x - it.pos.x, dz = z - it.pos.z; const D = it.D;
    if (D.box) { const s = Math.sin(it.yaw), c = Math.cos(it.yaw), lx = dx * c - dz * s, lz = dx * s + dz * c, hx = D.box[0] * it.s, hz = D.box[1] * it.s, cx = clamp(lx, -hx, hx), cz = clamp(lz, -hz, hz); let ox = lx - cx, oz = lz - cz, d = Math.hypot(ox, oz);
      if (d < 1e-5) { const px = hx - Math.abs(lx), pz = hz - Math.abs(lz); if (px < pz) { ox = Math.sign(lx) || 1; oz = 0; d = -px; } else { ox = 0; oz = Math.sign(lz) || 1; d = -pz; } } else { ox /= d; oz /= d; }
      n.set(ox * c + oz * s, 0, -ox * s + oz * c); return d - r; }
    const d = Math.hypot(dx, dz); if (d < 1e-5) n.set(1, 0, 0); else n.set(dx / d, 0, dz / d); return d - r - it.r;
  }
  function ground(x, y, z) { const g = G.physics.groundAt(x, y + .3, z, 60); return g ? g.point.y : null; }

  // ---------- breaking
  function breakIt(it, { dir = null, speed = 6, src = 'bull', quiet = false, hit = null } = {}) {
    if (!it.alive) return 0; it.alive = false; lift(it); active.delete(it); S.missiles.delete(it); hide(it); const D = it.D, d = dir || v4.set(0, 0, 0);
    if (it.kids) for (const k of it.kids) if (k.alive && k.on === it) spill(k, d, speed);
    if (it.on) { const a = it.on.kids, i = a ? a.indexOf(it) : -1; if (i >= 0) a.splice(i, 1); it.on = null; }
    if (quiet) return D.value; const p = v3.copy(it.pos); p.y += it.h * .5; const gy = ground(it.pos.x, it.pos.y, it.pos.z) ?? it.pos.y;
    if (it.def.pull) pullOn(it); G.game.ring(it.type, D.value); chainN++; chainV += D.value; chainT = 1.2;
    const real = pieces.burst(it, { dir: d.lengthSq?.() > .1 ? d : null, speed, hit, gy }); if (fxLeft > 0) { fxLeft--; G.fx.shards?.(p.clone(), { colour: D.colour, n: real ? Math.ceil(D.n * .4) : D.n, dir: d.lengthSq?.() ? d.clone() : null, speed, size: clamp(it.h * .25, .1, .5) * (real ? .5 : 1), h: it.h, r: it.r }); }
    if (paintLeft > 0 && (D.w > 0 || it.h > .4) && !(D.fast && it.i % 3)) { paintLeft--; G.art.paint?.(v1.set(it.pos.x, gy, it.pos.z).clone(), .5 + it.r * 1.3 + (D.w ? .5 : 0), D.colour); }
    litter.scatter(it.pos.x, gy, it.pos.z, D, d, speed);
    G.events.emit('smash', { type: it.type, pos: it.pos.clone(), value: D.value, weight: D.w, mat: D.mat, dir: dir ? d.clone() : null, speed, src, tag: it.tag, id: it.id });
    if (src !== 'bull' && D.w >= 11) G.cam?.shake?.(D.w >= 16 ? .4 : .18, .25);   // for the bull's own hits Juno does hit-stop and shake
    return D.value;
  }
  // a piece loses its support: it tumbles off and breaks where it lands, which may be four floors down
  function spill(it, dir, speed) {
    if (!it.alive || it.st) return; if (it.on) { const a = it.on.kids, i = a ? a.indexOf(it) : -1; if (i >= 0 && it.on.alive) a.splice(i, 1); } it.on = null; lift(it); it.st = 1; if (it.kids) for (const c of [...it.kids]) spill(c, dir, speed); const k = Math.min(5, 1 + speed * .22), j = (it.i * .618) % 1;
    it.vel = V((dir?.x || 0) * k + (j - .5) * 2, 1.2 + j * 1.6, (dir?.z || 0) * k + ((it.i * .37) % 1 - .5) * 2); it.dir = V(Math.cos(it.i), 0, Math.sin(it.i)); it.w = 3 + j * 5; it.gy = undefined; it.t = 0; active.add(it);
  }
  // skittles: soldiers, blocks and gnomes do not burst where they stand. They fly ahead of the horns, knock over the next and break where they land. gen: how often the hit was handed on
  function fling(it, dir, speed, gen = 0) {
    if (!it.alive || it.st) return; const a = (it.i * .618) % 1, b = (it.i * .37 + G.time.t) % 1, sp = Math.min(23, speed); spill(it, dir, 3); it.flung = gen + 1; it.vel.set(dir.x * sp * (1 + a * .5) - dir.z * (b - .5) * sp * .55, 2.6 + a * 3.6 + sp * .12, dir.z * sp * (1 + a * .5) + dir.x * (b - .5) * sp * .55); it.w = 6 + b * 9; it.dir.set(dir.x, 0, dir.z);
    if (!gen) G.events.emit('fling', { type: it.type, pos: it.pos.clone(), speed: sp, mat: it.D.mat });
  }
  function stepFling(it, dt) {        // true: it broke on something
    const sp = Math.hypot(it.vel.x, it.vel.z); if (sp < 2.5 || !(it.odd = !it.odd)) return false; const d = v4.set(it.vel.x / sp, 0, it.vel.z / sp).clone(), y = it.pos.y + it.h * .5;
    if ((it.t * 10 | 0) !== ((it.t - dt * 2) * 10 | 0)) { v3.copy(it.pos).y = y; const w = G.physics.raycast(v3, d, it.r + sp * .11); if (w && w.normal.y < .5) { breakIt(it, { dir: w.normal.clone(), speed: sp * .6, src: 'flung' }); return true; } }
    query(it.pos, it.r, hit); for (const o of hit) { if (o === it || !o.alive || o.st || o.D.hang || o.pos.y > it.pos.y + it.h || o.pos.y + o.h < it.pos.y + .06 || gap(o, it.pos.x, it.pos.z, it.r + .08, v3) > 0) continue;
      if (o.D.skit) { if (it.flung < 5) fling(o, d, sp * .82, it.flung); it.vel.x *= .72; it.vel.z *= .72; it.vel.y = Math.max(it.vel.y, 1.5); return false; }
      if (o.D.w === 0 && !o.D.loose) { if (o.D.topple) topple(o, d, { speed: sp }); else breakIt(o, { dir: d, speed: sp * .8, src: 'flung' }); it.vel.x *= o.type === 'pane' ? .92 : .6; it.vel.z *= o.type === 'pane' ? .92 : .6; if (o.type !== 'pane') { breakIt(it, { dir: d, speed: sp * .7, src: 'flung' }); return true; } return false; }
      if (o.D.w < 16) shake(o, d, sp * .6); breakIt(it, { dir: d.clone().negate(), speed: sp * .5, src: 'flung' }); return true; }
    return false;
  }
  // def.pull = [ids], def.gap = seconds between them: what hangs on the same rope comes down one after the other
  function pullOn(it) { const p = it.def.pull; it.def.gap ??= .35; p.forEach((id, i) => { if (!pulls.some(q => q.id === id)) pulls.push({ id, t: .05 + i * it.def.gap, dir: it.dir?.clone?.() }); }); }
  // too heavy this time: it rocks on its foot, stays a little crooked, and the next knock is its last
  function rock(it, dir, sp) { it.rk = { t: 0, a: Math.min(.2, .05 + sp * .011) * (it.D.w > 90 ? .2 : 1), rest: it.D.w > 90 ? 0 : .045 }; it.dir = V(dir.x, 0, dir.z).normalize(); rocking.add(it); G.events.emit('rock', { type: it.type, pos: it.pos.clone(), weight: it.D.w, speed: sp }); }
  function stepRock(dt) { for (const it of rocking) { const k = it.rk; if (!it.alive || it.st) { rocking.delete(it); continue; } k.t += dt; const e = Math.exp(-k.t * 4.2); it.tilt = k.rest * (1 - e) + k.a * e * Math.sin(k.t * 15); if (e < .02) { it.tilt = k.rest; rocking.delete(it); } draw(it); } }
  function shake(it, dir, speed) { if (it.kids) for (const k of [...it.kids]) spill(k, dir, speed); }
  function shove(it, dir, speed) {                                // loose furniture: yours to aim
    if (!it.alive) return; shake(it, dir, speed * .6); it.st = 3; it.vel = V(dir.x * speed, 0, dir.z * speed); it.w = ((it.i % 2) ? 1 : -1) * Math.min(5, speed * .3); it.cd = .3; it.t = 0; active.add(it); S.missiles.add(it); G.events.emit('shove', { type: it.type, pos: it.pos.clone(), speed });
  }
  function topple(it, dir, { speed = 6 } = {}) {
    if (!it?.alive || it.st) return; if (!it.D.topple) return void breakIt(it, { dir, speed }); shake(it, dir, 3); it.st = 2; it.dir = V(dir.x, 0, dir.z).normalize(); const am = it.def.aim; if (am && it.dir.x * am[0] + it.dir.z * am[1] > .1) it.dir.set(am[0], 0, am[1]).normalize();   // set pieces lean the way they were stood up to fall
    if (it.dir.lengthSq() < .5) it.dir.set(0, 0, 1); it.tilt = .02; it.w = .5 + Math.min(2.2, speed * .1) + (it.D.fast || 0); it.t = 0; it.line = new Set(); active.add(it); if (it.def.pull) pullOn(it); G.events.emit('topple', { type: it.type, pos: it.pos.clone(), id: it.id });
  }
  function drop(it) { if (!it.alive || it.st) return; it.st = 4; it.vel = V(0, -.5, 0); it.gy = undefined; active.add(it); lift(it); G.events.emit('topple', { type: it.type, pos: it.pos.clone(), id: it.id }); }

  // ---------- the bull (and anything else round) moving through it. Called every step.
  const res = { push, normal, n: { light: 0, medium: 0, heavy: 0 }, broke: 0, value: 0, weight: 0, blocked: false, clonk: false }, dirN = V(), nn = V();
  const bank = (it, v) => { res.broke++; res.value += v; res.weight = Math.max(res.weight, it.D.w); res.n[it.D.w >= 16 ? 'heavy' : it.D.w >= 11 ? 'medium' : 'light']++; };
  // Juno's contract (#35): pos/radius is the body, nose/noseR the horns. clonk = too heavy, horns first. blocked = held any other way.
  function collide(o) {
    push.set(0, 0, 0); normal.set(0, 0, 0); res.broke = res.value = res.weight = res.n.light = res.n.medium = res.n.heavy = 0; res.blocked = res.clonk = false;
    const flat = Math.hypot(o.vel.x, o.vel.z), butt = o.state === 'butt', sp = Math.max(o.speed ?? flat, butt ? 9.5 : 0); if (flat > .5 && !butt) dirN.set(o.vel.x / flat, 0, o.vel.z / flat); else dirN.copy(o.facing || Y).setY(0); const dir = dirN.lengthSq() > .1 ? dirN.normalize().clone() : V(0, 0, 1);
    if (o.nose) touch(o, o.nose, o.noseR ?? .7, dir, sp, butt, true); touch(o, o.pos, o.radius, dir, sp, butt, false); return res;
  }
  function touch(o, c, r, dir, sp, butt, nose) {
    const n = nn; query(c, r, hit); const sp0 = sp;
    for (const it of hit) { sp = sp0; if (it.mv) sp = Math.hypot(dir.x * sp0 - it.mv.x, dir.z * sp0 - it.mv.z);   // a moving piece: what counts is how fast you meet
      if (!it.alive || it.st === 1 || it.st === 2 || it.st === 4 || it.pos.y > o.pos.y + o.height || it.pos.y + it.h < o.pos.y + .12) continue;
      const g = gap(it, c.x + push.x, c.z + push.z, r, n); if (g > 0) continue; const D = it.D, into = -(n.x * dir.x + n.z * dir.z);
      if (it.st === 3) { if (it.cd <= 0 && into > .2 && sp > 2) shove(it, aimOff(dir, n), Math.max(sp * 1.25, 7)); continue; }   // chase it down and hit it again
      if (D.hang) { drop(it); continue; }
      if (D.loose) { if (sp >= 16) { bank(it, breakIt(it, { dir, speed: sp, hit: v1.set(c.x, o.pos.y + 1.05, c.z).clone() })); continue; } if ((sp > 2.5 && into > .1) || butt) { shove(it, aimOff(dir, n), butt ? 15 : Math.max(sp * 1.3, 6)); continue; } }
      else if (D.skit && sp > 5.5 && it.pos.y - o.pos.y < 2) { bank(it, D.value); fling(it, aimOff(dir, n), Math.max(sp * 1.12, 9)); continue; }
      else if (D.w === 0 || sp >= D.w) { if (D.w && into < -.2) continue; if (D.topple) { bank(it, 0); topple(it, dir, { speed: sp }); } else bank(it, breakIt(it, { dir, speed: Math.max(sp, 3), hit: v1.set(c.x, o.pos.y + 1.05, c.z).clone() })); continue; }
      if (into > 0 && (G.time.t - (it.last || -9)) > .3) {        // it holds. The goods on it do not.
        it.last = G.time.t; if (butt && D.w < 16 && ++it.hits >= 3) { if (D.topple) { bank(it, 0); topple(it, dir, { speed: 8 }); } else bank(it, breakIt(it, { dir, speed: 8 })); continue; } if (sp > 4.5) { shake(it, dir, sp); if (nose && into > .45 && D.w < 90 && ++it.knocks >= 2) { bank(it, D.topple ? 0 : breakIt(it, { dir, speed: Math.max(9, sp), hit: v1.set(c.x, o.pos.y + 1.05, c.z).clone() })); if (D.topple) topple(it, dir, { speed: 7 }); continue; } rock(it, dir, sp); G.fx.shards?.(v1.set(c.x, o.pos.y + 1.1, c.z).clone(), { colour: D.colour, n: 6, dir: n.clone(), speed: 5, size: .16 }); }   // the first knock cracks it, the second honest one and even marble gives way
      }
      push.x -= n.x * g; push.z -= n.z * g; normal.copy(n); if (nose && into > .45) res.clonk = true; else res.blocked = true;
    }
  }
  // where a shoved piece goes: mostly where the bull is going, a little out of the way of the contact, so an off-centre hit curves
  const aimOff = (dir, n) => v3.set(dir.x - n.x * .22, 0, dir.z - n.z * .22).normalize().clone();
  // a shock: stomp, chandelier, falling statue, dragon. power is compared with weight like speed is.
  function blast({ pos, radius = 4, power = 12, dir = null, source = 'blast' }) {
    if (power <= 1) power = 4 + power * 10;                       // Juno sends 0..1: a full stomp is worth 14 m/s, a rear kick 10
    let broke = 0, value = 0; const list = near(pos, radius).filter(i => !i.st && Math.abs(i.pos.y + i.h * .5 - pos.y) < 3.4);
    for (const it of list) { if (!it.alive || it.st) continue; const dx = it.pos.x - pos.x, dz = it.pos.z - pos.z, d = Math.hypot(dx, dz) || 1, o = dir ? V(dir.x, 0, dir.z) : V(dx / d, 0, dz / d), pw = power * (1 - .35 * d / (radius + 1));
      if (it.D.hang) { if (pw > 9) drop(it); } else if (it.D.loose && power < 16) shove(it, o, pw * .7); else if (pw >= it.D.w) { if (it.D.topple) topple(it, o, { speed: pw * .6 }); else value += breakIt(it, { dir: o, speed: pw * .5, src: source }); broke++; } else shake(it, o, 3); }
    G.foes?.hit?.({ pos, radius, power, dir, source }); return { broke, value };
  }

  // ---------- moving pieces
  function step(dt) {
    fxLeft = Math.min(12, fxLeft + 12); paintLeft = 6;
    if (chainT > 0 && (chainT -= dt) <= 0) { if (chainN > 1) G.events.emit('chain', { count: chainN, value: chainV }); chainN = chainV = 0; }
    if (rocking.size) stepRock(dt); for (let i = pulls.length - 1; i >= 0; i--) if ((pulls[i].t -= dt) <= 0) { const o = get(pulls[i].id), d = pulls[i].dir; pulls.splice(i, 1); if (o?.alive && !o.st) { if (o.D.hang) drop(o); else topple(o, o.def.aim ? V(o.def.aim[0], 0, o.def.aim[1]) : d || V(0, 0, 1)); } }
    for (const it of active) {
      it.t = (it.t || 0) + dt;
      if (it.st === 1 || it.st === 4) {                           // falling
        if (it.flung && it.st === 1 && stepFling(it, dt)) continue;
        it.vel.y -= G0 * dt; it.pos.addScaledVector(it.vel, dt); if (it.st === 1) it.tilt += it.w * dt; if (it.gy === undefined || (it.t * 8 | 0) !== ((it.t - dt) * 8 | 0)) it.gy = ground(it.pos.x, it.pos.y + .2, it.pos.z) ?? -99;
        if (it.pos.y <= it.gy + .03) { it.pos.y = it.gy; it.floor = floorOf(it.gy); const hang = it.st === 4, p = it.pos.clone(); breakIt(it, { speed: Math.abs(it.vel.y) * .5, dir: v4.copy(it.vel).setY(0).multiplyScalar(.15).clone(), src: hang ? 'chandelier' : 'fall' }); if (hang) { G.cam?.shake?.(.7, .5); G.hitstop(.06); blast({ pos: p, radius: 3.6, power: 18, source: 'chandelier' }); } else G.foes?.hit?.({ pos: p, radius: .5, power: 4, source: 'fall' }); continue; }
        if (it.pos.y < -60) { it.alive = false; active.delete(it); hide(it); continue; } draw(it);
      } else if (it.st === 2) stepTopple(it, dt);
      else if (it.st === 3) stepSlide(it, dt);
    }
    pieces.step(dt);
  }
  function stepTopple(it, dt) {
    const h = it.h; it.w += (Math.sin(it.tilt) * 9 / Math.sqrt(h) + .35) * dt * 1.6; it.tilt = Math.min(PI / 2, it.tilt + it.w * dt); const s = Math.sin(it.tilt), c = Math.cos(it.tilt);
    for (let k = .35; k <= 1.01; k += .325) { const x = it.pos.x + it.dir.x * h * k * s, z = it.pos.z + it.dir.z * h * k * s, y = it.pos.y + h * k * c; v2.set(x, it.pos.y, z); query(v2, .35, hit);   // dominoes: whatever its body sweeps into goes too
      for (const o of hit) { if (o === it || it.line.has(o) || !o.alive || o.st || o.pos.y > y + .2 || o.pos.y + o.h < y - .15 || gap(o, x, z, .3, v3) > 0) continue; it.line.add(o); if (o.D.topple) topple(o, it.dir, { speed: 5 + it.w * 2 }); else if (o.D.loose) shove(o, it.dir, 6); else if (o.D.w <= 11 || it.D.w >= 16) breakIt(o, { dir: it.dir, speed: 6, src: 'topple' }); } }
    if (it.tilt >= PI / 2) { const p = it.pos.clone(), dir = it.dir.clone(), heavy = it.D.w >= 16; breakIt(it, { dir, speed: it.D.fast ? 5 : 8, src: 'topple' }); if (it.D.fast) return; for (let d = .8; d <= h; d += 1) { v2.set(p.x + dir.x * d, p.y + .3, p.z + dir.z * d); blast({ pos: v2.clone(), radius: .75, power: heavy ? 19 : 12.5, dir, source: 'topple' }); } if (heavy) G.cam?.shake?.(.55, .35); return; }
    draw(it);
  }
  function stepSlide(it, dt) {
    it.cd -= dt; const sp = Math.hypot(it.vel.x, it.vel.z), n = v2; if (sp < .5) { it.st = 0; S.missiles.delete(it); active.delete(it); move(it); draw(it); return; }
    const dir = V(it.vel.x / sp, 0, it.vel.z / sp); v3.copy(it.pos).y += .4; const w = G.physics.raycast(v3, dir, it.r * .7 + sp * dt + .05);
    if (w && w.normal.y < .6) { if (sp > 5) return void breakIt(it, { dir: w.normal.clone(), speed: sp, src: 'missile' }); const d = it.vel.dot(w.normal); it.vel.addScaledVector(w.normal, -1.5 * d); it.vel.y = 0; }
    it.pos.addScaledVector(it.vel, dt); it.yaw += it.w * dt * Math.min(1, sp / 6); const slow = Math.max(0, sp - 5.5 * dt) / sp; it.vel.multiplyScalar(slow);
    if ((it.t * 15 | 0) !== ((it.t - dt) * 15 | 0)) { const g = ground(it.pos.x, it.pos.y, it.pos.z); if (g === null || g < it.pos.y - .5) { it.st = 1; it.dir = dir; it.w = 2.5; it.gy = undefined; S.missiles.delete(it); lift(it); return; } it.pos.y = g; }   // over the balustrade it goes
    query(it.pos, it.r * .8, hit);
    for (const o of hit) { if (o === it || !o.alive || o.st === 1 || o.st === 2 || o.pos.y > it.pos.y + it.h || o.pos.y + o.h < it.pos.y + .1 || gap(o, it.pos.x, it.pos.z, it.r * .8, n) > 0) continue; const into = -(n.x * dir.x + n.z * dir.z); if (into < .1) continue;
      if (o.D.loose) { if (o.st !== 3 || o.cd <= 0) shove(o, dir, sp * .85); it.vel.multiplyScalar(.45); } else if (sp * 1.1 >= o.D.w) { if (o.D.topple) topple(o, dir, { speed: sp }); else breakIt(o, { dir, speed: sp, src: 'missile' }); it.vel.multiplyScalar(o.D.w ? .7 : .97); if (o.D.w >= 11) return void breakIt(it, { dir, speed: sp, src: 'missile' }); }
      else { shake(o, dir, sp); if (sp > 5) return void breakIt(it, { dir, speed: sp, src: 'missile' }); it.vel.multiplyScalar(-.3); } }
    move(it); draw(it);
  }
  // only the floors you can see through the atrium: yours, one up and one down
  let seenF = -1; function cull() { const f = floorOf((G.player?.pos.y ?? 0) + .5); if (f === seenF) return; seenF = f; pieces.see(f); for (const g of groups.values()) if (g.mesh) { g.mesh.visible = Math.abs(g.floor - f) <= 1; if (g.far) g.far.visible = g.mesh.visible; } relod(true); }
  function frame() { cull(); if ((lodT += G.time.dt || .016) > .25) { lodT = 0; relod(); } for (const g of dirty) if (g.mesh) { g.mesh.instanceMatrix.needsUpdate = true; if (g.far) g.far.instanceMatrix.needsUpdate = true; } dirty.clear(); litter.frame(); }

  // ---------- shards that stay on the floor. Colour is what was inside, so you can read your own path on the way back.
  const litter = (() => {
    const N = { low: 1400, medium: 2600, high: 4200 }[G.quality] || 2600, geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([.5, 0, -.42, -.5, 0, -.3, .1, .12, .05, .16, 0, .55, .5, 0, -.42, .1, .12, .05, -.5, 0, -.3, .16, 0, .55, .1, .12, .05], 3)); geo.computeVertexNormals();
    const m = new THREE.InstancedMesh(geo, mat('litter') && mat('litter').color?.getHex?.() !== 0xff00ff ? mat('litter') : new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), N), col = new THREE.Color(), e = new THREE.Euler(), W = 90, HH = 70; let head = 0, used = 0, chg = false; const amount = new Map(); m.frustumCulled = false; m.count = 0; m.receiveShadow = true; m.name = 'litter'; for (let i = 0; i < 1; i++) m.setColorAt(0, col.setHex(0xffffff)); G.scene.add(m);
    const cell = (x, z, y) => floorOf(y + .3) * 100000 + Math.floor(x + W / 2) * 200 + Math.floor(z + HH / 2);
    return { mesh: m,
      scatter(x, y, z, D, dir, speed) {
        const n = Math.min(D.n, G.quality === 'low' ? 7 : 14), R = .35 + D.rad * 1.1 + Math.min(1.4, speed * .06), dx = (dir?.x || 0) * speed * .09, dz = (dir?.z || 0) * speed * .09, k = cell(x + dx, z + dz, y); amount.set(k, (amount.get(k) || 0) + D.n);
        for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * R, sz = (.1 + Math.random() * .2) * (D.h > 1.2 ? 1.6 : 1); q1.setFromEuler(e.set((Math.random() - .5) * .3, Math.random() * 6.28, (Math.random() - .5) * .3)); m4.compose(v1.set(x + dx + Math.cos(a) * r, y + .015, z + dz + Math.sin(a) * r), q1, v2.setScalar(sz)); m.setMatrixAt(head, m4); m.setColorAt(head, col.setHex(i % 5 < 2 ? 0xf4f1e8 : D.colour)); head = (head + 1) % N; used = Math.min(N, used + 1); }
        m.count = used; chg = true;
      },
      at(x, z, y) { return Math.min(1, (amount.get(cell(x, z, y)) || 0) / 24); }, frame() { if (!chg) return; chg = false; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }, reset() { head = used = 0; m.count = 0; amount.clear(); chg = true; } };
  })();
  function litterAt(x, z, y = 0) { return litter.at(x, z, y); }
  S.litterMesh = litter.mesh;

  // ---------- remembering. Broken stays broken, on the way down and in the save.
  function state() { const b = new Uint8Array(Math.ceil(items.length / 8)); for (const i of items) if (!i.alive && !i.gone) b[i.i >> 3] |= 1 << (i.i & 7); let s = ''; for (const x of b) s += String.fromCharCode(x); return { n: items.length, broken: btoa(s) }; }
  function restore(st) { if (!st || st.n !== items.length) return false; const s = atob(st.broken); for (const it of items) if (it.alive && s.charCodeAt(it.i >> 3) & (1 << (it.i & 7))) { it.kids = null; breakIt(it, { quiet: true }); if (it.D.w || it.i % 3 === 0) litter.scatter(it.pos.x, ground(it.pos.x, it.pos.y, it.pos.z) ?? it.pos.y, it.pos.z, it.D, null, 4); } return true; }
  // Taken out before opening time: no noise, no bill, never restocked. Used by encounters for a floor you can read.
  function clearRing(pos, r, keep) { for (const it of near(pos, r)) { if (it.gone || keep?.(it) || Math.abs(it.home.y - pos.y) > 3) continue; const out = [it, ...(it.kids || [])]; for (const o of out) { if (!o.alive) continue; o.gone = true; o.alive = false; lift(o); active.delete(o); hide(o); } } for (const g of groups.values()) if (g.far) sortLod(g, G.camera.position); }
  // the sale: put back what is broken on a floor, out of the bull's way. Furniture first, then what stands on it.
  function restock(floor, clear = 7) {
    const P = G.player.pos, list = items.filter(i => i.floor0 === floor && !i.gone && (!i.alive || (i.D.loose && !i.st)) && Math.hypot(i.home.x - P.x, i.home.z - P.z) > clear).sort((a, b) => (a.def.on != null) - (b.def.on != null)); let n = 0; const gs = new Set();
    for (const it of list) { if (it.alive) { if (it.pos.distanceToSquared(it.home) < .1) continue; lift(it); } else { const p = it.def.on != null ? byId.get(it.def.on) : null; if (it.def.on != null && (!p || !p.alive || p.st)) continue; if (p) { it.on = p; (p.kids ??= []).push(it); } n++; }
      it.alive = true; it.st = 0; it.vel = null; it.tilt = 0; it.dir = null; it.hits = it.knocks = it.flung = 0; it.line = null; it.pos.copy(it.home); it.yaw = it.def.yaw || 0; it.floor = it.floor0; place(it); gs.add(it.g); }
    for (const g of gs) { if (g.far) sortLod(g, G.camera.position); else for (const it of g.list) if (it.alive) draw(it); dirty.add(g); } return n;
  }
  // the way home (Knox): one thing whole again in its old place, and a storey whose china shows its seams of gold
  S.mend = it => { if (it.alive) return; it.alive = true; it.st = 0; it.vel = null; it.tilt = 0; it.dir = null; it.hits = it.knocks = it.flung = 0; it.line = null; it.kids = null; it.pos.copy(it.home); it.yaw = it.def.yaw || 0; it.floor = it.floor0; place(it); if (it.g.far) sortLod(it.g, G.camera.position); else draw(it); dirty.add(it.g); };
  S.gild = f => { const m = G.art.material('stock', { mended: .42 }); for (const g of groups.values()) if (g.floor === f) { g.mesh.material = m; if (g.far) g.far.material = m; } }; S.home = createWayHome(G, S);
  function left(tag) { let n = 0; for (const i of items) if (i.alive && i.tag === tag) n++; return n; }
  return S;
}
