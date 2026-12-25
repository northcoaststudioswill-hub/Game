// Building kit (Moss). Everything here is STRUCTURE: dark wood, brass, marble, carpet. It never breaks. Visible meshes are the colliders,
// except stairs, which collide as a smooth ramp under the drawn steps so a galloping bull does not rattle.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { STOCK, dress } from '../stock/types.js';
export const V = (x, y, z) => new THREE.Vector3(x, y, z), lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const SURF = { wood: 'wood', wood_light: 'wood', parquet: 'wood', marble: 'marble', tile: 'marble', carpet: 'carpet', brass: 'metal', iron: 'metal', glass: 'glass', grass: 'grass', plaster: 'marble', panel: 'wood', cobble: 'marble', facade: 'marble' };
export const strip = g => { for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); const o = g.index ? g.toNonIndexed() : g; return o; };
export const merge = l => mergeGeometries(l.map(strip));

export function createKit(G, seed = 5) {
  const root = new THREE.Group(), rand = rng(seed), groups = new Map(), colliders = [], movers = [], entities = [], stock = [], windows = [], cameraZones = [], updaters = [], solids = []; let floor = 0, Y = 0;
  function add(geo, mat, { collide = true, surface = SURF[mat] || 'wood', shadow = true, hidden = false, camIgnore = false } = {}) {
    const k = [floor, mat, collide, surface, shadow, hidden, camIgnore].join('|'); let g = groups.get(k); if (!g) groups.set(k, g = { floor, mat, collide, surface, shadow, hidden, camIgnore, geos: [] }); g.geos.push(strip(geo)); return geo;
  }
  // box by its base centre
  function box(x, y, z, w, h, d, mat, o = {}) { const g = new THREE.BoxGeometry(w, h, d); if (o.yaw) g.rotateY(o.yaw); g.translate(x, Y + y + h / 2, z); if (o.solid !== false && y < 1.6 && h > .3 && o.collide !== false) solids.push({ floor, x, z, w, d, yaw: o.yaw || 0, h: y + h }); return add(g, mat, o); }
  const cyl = (x, y, z, r0, r1, h, mat, o = {}) => add(new THREE.CylinderGeometry(r1, r0, h, o.n || 16).translate(x, Y + y + h / 2, z), mat, o);
  // rectangle minus holes -> list of rects [x0,z0,x1,z1]
  function cut(rects, h) { const out = []; for (const [x0, z0, x1, z1] of rects) { const a = Math.max(x0, h[0]), b = Math.max(z0, h[1]), c = Math.min(x1, h[2]), d = Math.min(z1, h[3]); if (a >= c || b >= d) { out.push([x0, z0, x1, z1]); continue; } if (z0 < b) out.push([x0, z0, x1, b]); if (d < z1) out.push([x0, d, x1, z1]); if (x0 < a) out.push([x0, b, a, d]); if (c < x1) out.push([c, b, x1, d]); } return out; }
  function slab(rect, holes, { top = 'parquet', under = 'plaster', th = .9 } = {}) {
    let r = [rect]; for (const h of holes) r = cut(r, h); for (const [x0, z0, x1, z1] of r) { const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; add(new THREE.BoxGeometry(w + .03, .22, d + .03).translate(cx, Y - .11, cz), top); if (under) add(new THREE.BoxGeometry(w + .04, th - .22, d + .04).translate(cx, Y - .22 - (th - .22) / 2, cz), under, { shadow: false }); }
    for (const [x0, z0, x1, z1] of holes) for (const [a, b, w, d] of [[(x0 + x1) / 2, z0, x1 - x0 + .3, .3], [(x0 + x1) / 2, z1, x1 - x0 + .3, .3], [x0, (z0 + z1) / 2, .3, z1 - z0 + .3], [x1, (z0 + z1) / 2, .3, z1 - z0 + .3]]) add(new THREE.BoxGeometry(w, th + .1, d).translate(a, Y - th / 2 - .05, b), 'wood', { shadow: false });
    return r;
  }
  // straight wall with tall windows. from (x0,z0) to (x1,z1); wins = [centre along wall, width]; doors likewise with no sill
  function wall(x0, z0, x1, z1, { h = 10.1, wins = [], sill = 1, head = 8.6, door = null, mat = 'plaster', th = .6, out = 1 } = {}) {
    const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, yaw = -Math.atan2(uz, ux), seg = (a, b, y, hh, m, t = th, o) => { if (b - a > .01) { const c = (a + b) / 2; const g = new THREE.BoxGeometry(b - a, hh, t); g.rotateY(yaw); g.translate(x0 + ux * c, Y + y + hh / 2, z0 + uz * c); add(g, m, o); } };
    const cuts = [...wins.map(w => ({ a: w[0] - w[1] / 2, b: w[0] + w[1] / 2, s: sill, e: head })), ...(door ? [{ a: door[0] - door[1] / 2, b: door[0] + door[1] / 2, s: 0, e: door[2] || 6, door: true }] : [])].sort((p, q) => p.a - q.a); let at = 0;
    for (const c of cuts) { seg(at, c.a, 0, h, mat); if (c.s > 0) seg(c.a, c.b, 0, c.s, 'wood', th + .1); seg(c.a, c.b, c.e, h - c.e, mat); const m = (c.a + c.b) / 2, w = c.b - c.a, px = x0 + ux * m, pz = z0 + uz * m;
      if (!c.door) { const pane = new THREE.BoxGeometry(w, c.e - c.s, .06); pane.rotateY(yaw); pane.translate(px, Y + (c.s + c.e) / 2, pz); add(pane, 'glass', { shadow: false }); windows.push({ pos: V(px, Y + (c.s + c.e) / 2, pz), w, h: c.e - c.s, yaw: yaw + (out < 0 ? Math.PI : 0), floor }); for (const k of [-1, 0, 1]) seg(m + k * w / 2 - .07, m + k * w / 2 + .07, c.s, c.e - c.s, 'wood', .22, { collide: false }); seg(c.a, c.b, c.s + (c.e - c.s) * .68, .14, 'wood', .2, { collide: false }); }
      else for (const k of [-1, 1]) seg(m + k * w / 2 - .2, m + k * w / 2 + .2, 0, c.e + .2, 'wood', th + .3);
      at = c.b; }
    seg(at, L, 0, h, mat); seg(0, L, 0, .5, 'wood', th + .14, { collide: false }); seg(0, L, h - .5, .5, 'wood', th + .2, { collide: false, shadow: false });
  }
  function column(x, z, h = 10.1) { box(x, 0, z, 1.5, .6, 1.5, 'wood'); cyl(x, .6, z, .5, .44, h - 1.3, 'marble', { n: 18 }); cyl(x, .6, z, .6, .55, .25, 'brass', { collide: false, n: 18 }); box(x, h - .7, z, 1.3, .7, 1.3, 'wood', { solid: false, shadow: false }); cyl(x, h - 1.1, z, .5, .68, .4, 'brass', { collide: false, n: 18 }); }
  // balustrade along points [[x,z]...]: solid dark rail, brass balls; you see through it, the bull does not fall through it
  function balustrade(pts, { h = 1.15, gap = [] } = {}) {
    for (let i = 0; i < pts.length - 1; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], L = Math.hypot(x1 - x0, z1 - z0), yaw = -Math.atan2(z1 - z0, x1 - x0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, n = Math.max(1, Math.round(L / .62)), bar = (y, hh, t, m, o) => { const g = new THREE.BoxGeometry(L, hh, t); g.rotateY(yaw); g.translate(cx, Y + y + hh / 2, cz); add(g, m, o); };
      bar(0, .16, .34, 'wood'); bar(h - .14, .16, .34, 'wood'); bar(.16, h - .3, .1, 'glass', { hidden: true, camIgnore: true }); for (let k = 0; k < n; k++) { const t = (k + .5) / n; add(new THREE.CylinderGeometry(.06, .09, h - .3, 6).translate(lerp(x0, x1, t), Y + h / 2, lerp(z0, z1, t)), 'wood', { collide: false }); }
      for (const [x, z] of [pts[i], pts[i + 1]]) { box(x, 0, z, .42, h + .12, .42, 'wood', { solid: false }); add(new THREE.SphereGeometry(.23, 12, 8).translate(x, Y + h + .3, z), 'brass', { collide: false }); } }
  }
  // staircase rising along z from z0 (bottom) to z1 (top), centred on x
  function stairs(x, z0, z1, w, rise = 11) {
    const n = 34, dz = (z1 - z0) / n, dy = rise / n, L = Math.abs(z1 - z0), s = Math.sign(z1 - z0);
    for (let i = 0; i < n; i++) { const z = z0 + dz * (i + .5), y = dy * (i + 1); add(new THREE.BoxGeometry(w, .3, Math.abs(dz) + .05).translate(x, Y + y - .15, z), 'wood', { collide: false }); add(new THREE.BoxGeometry(w * .62, .05, Math.abs(dz) + .09).translate(x, Y + y + .02, z), 'carpet', { collide: false }); add(new THREE.BoxGeometry(w * .62, dy, .04).translate(x, Y + y - dy / 2, z - dz / 2 - s * .02), 'carpet', { collide: false }); }
    // the collider is a solid wedge just under the drawn steps: smooth to gallop on, and nobody can get stuck underneath
    const a = Math.atan2(rise, L), len = Math.hypot(rise, L) + .3, sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(L, 0); sh.lineTo(L, rise); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: w + .3, bevelEnabled: false }); g.translate(0, 0, -(w + .3) / 2); g.rotateY(s > 0 ? -Math.PI / 2 : Math.PI / 2); g.translate(x, Y, z0); add(g, 'panel', { surface: 'carpet' });
    for (const k of [-1, 1]) { const b = new THREE.BoxGeometry(.4, .9, len); b.rotateX(s > 0 ? -a : a); b.translate(x + k * (w / 2 + .1), Y + rise / 2 - .55, (z0 + z1) / 2); add(b, 'wood'); const r = new THREE.BoxGeometry(.3, .18, len); r.rotateX(s > 0 ? -a : a); r.translate(x + k * (w / 2 + .1), Y + rise / 2 + 1.1, (z0 + z1) / 2); add(r, 'brass', { collide: false }); const pn = new THREE.BoxGeometry(.12, 1.2, len); pn.rotateX(s > 0 ? -a : a); pn.translate(x + k * (w / 2 + .1), Y + rise / 2 + .5, (z0 + z1) / 2); add(pn, 'glass', { hidden: true, camIgnore: true }); for (let i = 0; i <= 8; i++) { const t = i / 8; add(new THREE.BoxGeometry(.16, 1.25, .16).translate(x + k * (w / 2 + .1), Y + rise * t + .5, lerp(z0, z1, t)), 'wood', { collide: false }); } }
  }
  // plain wooden ramp along z from z0 (floor) up to z1 (height h): a solid wedge
  function ramp(x, z0, z1, w, h, mat = 'wood') { const L = Math.abs(z1 - z0), s = Math.sign(z1 - z0), sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(L, 0); sh.lineTo(L, h); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false }); g.translate(0, 0, -w / 2); g.rotateY(s > 0 ? -Math.PI / 2 : Math.PI / 2); g.translate(x, Y, z0); solids.push({ floor, x, z: (z0 + z1) / 2, w, d: L, yaw: 0, h }); add(g, mat); }
  // counter: dark wood, marble top, brass rail. Structure: it guides you, you can leap on it. Stock sits on top.
  function counter(x, z, len, { yaw = 0, h = 1.05, w = 1.5, top = 'marble' } = {}) { box(x, 0, z, len, h - .12, w, 'wood', { yaw }); box(x, h - .12, z, len + .24, .12, w + .24, top, { yaw, solid: false }); box(x, .22, z, len + .06, .1, w + .1, 'brass', { yaw, collide: false }); return Y + h; }
  const podium = (x, z, w, d, h = .5, mat = 'wood') => { box(x, 0, z, w, h, d, mat); box(x, h - .14, z, w + .16, .1, d + .16, 'brass', { collide: false }); return Y + h; };
  // window seat across an outer corner: concave quarter circle, so a bull who runs into the corner is carried round it. sx, sz = which corner, X, Z = inner wall faces
  function corner(sx, sz, X, Z, R = 4.6, h = 1.05) {
    const N = 16, arc = r => Array.from({ length: N + 1 }, (_, i) => { const a = i / N * Math.PI / 2; return [Math.cos(a) * r, Math.sin(a) * r]; }), solid = (r, y0, hh, mat, o) => { const s = new THREE.Shape(), p = arc(r); s.moveTo(R, R); s.lineTo(R, p[0][1]); for (const q of p) s.lineTo(...q); s.lineTo(p[N][0], R); s.closePath(); let g = new THREE.ExtrudeGeometry(s, { depth: hh, bevelEnabled: false, curveSegments: 1 }); g.rotateX(Math.PI / 2); g.translate(0, hh, 0); g.scale(sx, 1, sz); if (sx * sz < 0) { g = g.index ? g.toNonIndexed() : g; const a = g.attributes.position.array; for (let i = 0; i < a.length; i += 9) for (let k = 0; k < 3; k++) { const t = a[i + 3 + k]; a[i + 3 + k] = a[i + 6 + k]; a[i + 6 + k] = t; } g.computeVertexNormals(); } g.translate(sx * (X - R), Y + y0, sz * (Z - R)); add(g, mat, o); };
    solid(R, 0, h - .1, 'panel'); solid(R - .1, h - .1, .1, 'carpet', { surface: 'carpet' }); solid(R - .05, .2, .1, 'brass', { collide: false });
  }
  const dropStock = fn => { for (let i = stock.length - 1; i >= 0; i--) if (stock[i].floor === floor && fn(stock[i])) stock.splice(i, 1); };
  // red carpet. checkpoint:true makes it the safe place you come back to
  function carpet(x, z, w, d, { checkpoint = false, yaw = Math.PI, name } = {}) { add(new THREE.BoxGeometry(w, .05, d).translate(x, Y + .025, z), 'carpet', { shadow: false }); for (const k of [-1, 1]) add(w > d ? new THREE.BoxGeometry(w, .055, .14).translate(x, Y + .028, z + k * (d / 2 - .22)) : new THREE.BoxGeometry(.14, .055, d).translate(x + k * (w / 2 - .22), Y + .028, z), 'brass', { shadow: false, collide: false }); if (checkpoint) entity({ type: 'carpet', pos: V(x, Y, z), size: [w, d], yaw, floor, name }); }
  const entity = d => { entities.push(d); return d; };
  const put = (type, x, z, o = {}) => { const d = { type, pos: V(x, o.abs ?? Y + (o.y || 0), z), yaw: o.yaw ?? 0, floor, ...o }; delete d.y; delete d.abs; stock.push(d); return d; };
  // furniture with goods on it, placed on this floor. yaw 0 faces +z
  function furn(type, x, z, yaw, wares, o = {}) { for (const d of dress({ type, pos: [x, Y + (o.y || 0), z], yaw, ...(o.id && { id: o.id }), ...(o.tag && { tag: o.tag }) }, wares, rand, o.fill ?? .92)) { d.pos = Array.isArray(d.pos) ? V(...d.pos) : d.pos; d.floor = floor; stock.push(d); } }
  // fill a strip with a repeating pattern of types
  function row(types, x0, z0, x1, z1, n, o = {}) { for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : .5; put(types[i % types.length], lerp(x0, x1, t) + (rand() - .5) * (o.jit || 0), lerp(z0, z1, t) + (rand() - .5) * (o.jit || 0), { ...o, yaw: (o.yaw ?? 0) + (rand() - .5) * (o.turn || 0) }); } }
  // tower: pieces stacked on each other, each resting on the one below
  let auto = 0; function tower(type, x, z, n, o = {}) { let on = o.on, y = o.y || 0; const h = STOCK[type].h * (o.scale || 1) * .98; for (let i = 0; i < n; i++) { const id = 't' + auto++; put(type, x, z, { ...o, y, id, ...(on && { on }), yaw: rand() * 6 }); on = id; y += h; } }
  // fill: crowd a rectangle [x0,z0,x1,z1] with little displays, keeping `gap` between things and clear of structure and of `keep` [[x,z,r]...]
  function fill(rect, n, makers, { gap = .55, keep = [] } = {}) {
    let made = 0; for (let k = 0; k < n * 14 && made < n; k++) { const m = makers[Math.floor(rand() * makers.length)], r = m.r, x = lerp(rect[0] + r, rect[2] - r, rand()), z = lerp(rect[1] + r, rect[3] - r, rand()); if (keep.some(q => q.length > 3 ? x > q[0] - r && z > q[1] - r && x < q[2] + r && z < q[3] + r : Math.hypot(x - q[0], z - q[1]) < q[2] + r)) continue;
      if (solids.some(s => s.floor === floor && Math.abs(Math.cos(s.yaw) * (x - s.x) - Math.sin(s.yaw) * (z - s.z)) < s.w / 2 + r + .2 && Math.abs(Math.sin(s.yaw) * (x - s.x) + Math.cos(s.yaw) * (z - s.z)) < s.d / 2 + r + .2)) continue;
      if (stock.some(s => s.floor === floor && s.pos.y < Y + 1 && Math.hypot(s.pos.x - x, s.pos.z - z) < r + gap + (STOCK[s.type]?.rad || .3))) continue; m.make(x, z, rand() * 6.283); made++; } return made;
  }
  function mover(geos, drive) { const object = new THREE.Group(), cols = []; for (const [g, m, o = {}] of geos) { const q = new THREE.Mesh(strip(g), G.art.material(m)); q.castShadow = q.receiveShadow = true; q.userData.surface = SURF[m]; object.add(q); if (o.collide !== false) cols.push(q); } root.add(object); const mv = { object, colliders: cols, velocity: V(0, 0, 0) }; movers.push(mv); if (drive) { drive(0, object); updaters.push(t => { drive(t, object); object.updateMatrixWorld(true); }); } object.updateMatrixWorld(true); return mv; }
  function bake() {
    const floorRoots = []; for (const g of groups.values()) {
      const fr = floorRoots[g.floor] ??= (() => { const o = new THREE.Group(); o.name = 'floor' + g.floor; root.add(o); return o; })(), m = new THREE.Mesh(mergeGeometries(g.geos), g.hidden ? (G.art.material('glass')) : G.art.material(g.mat)); m.visible = !g.hidden; m.castShadow = g.shadow && !g.hidden; m.receiveShadow = true; m.matrixAutoUpdate = false; Object.assign(m.userData, { surface: g.surface, floor: g.floor, mat: g.mat, camIgnore: g.camIgnore }); fr.add(m); if (g.collide) colliders.push(m);
    } return floorRoots;
  }
  return { G, root, rand, V, add, box, cyl, slab, wall, column, balustrade, stairs, ramp, counter, podium, corner, dropStock, carpet, entity, put, tower, fill, furn, row, STOCK, mover, bake, colliders, movers, entities, stock, windows, cameraZones, updaters, solids, get Y() { return Y; }, get floor() { return floor; }, on(f, y) { floor = f; Y = y; } };
}
