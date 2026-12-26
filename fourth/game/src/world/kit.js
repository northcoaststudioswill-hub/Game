// Kit for the town (Moss). Visible meshes collide unless collide:false. hidden:true collides but is never drawn (ramps under steps). bounce:n marks springy cloth.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export const V = (x, y, z) => new THREE.Vector3(x, y, z), lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const strip = g => { for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); return g.index ? g.toNonIndexed() : g; };
const NAME = { rose: 'apricot', tile: 'roof', door: 'wood', pave: 'paving', green: 'leaf', bloom: 'coral', water: 'sky' };   // 'awning:coral:x' = stripes of coral and white along world x
export function createKit(G, seed = 3) {
  const root = new THREE.Group(), rand = rng(seed), groups = new Map(), colliders = [], movers = [], entities = [], updaters = [], places = [], spots = [], paths = [], balconies = [], CELL = 80;
  const mat = n => { const [k, a, axis] = n.split(':'); return k === 'awning' ? G.art.material('awning', { a, b: 'white', width: .6, axis }) : G.art.material(NAME[k] || k); };
  let M = null;
  function add(geo, m, { collide = true, shadow = true, hidden = false, bounce = 0, oneWay = false } = {}) { const g = strip(geo); if (M) g.applyMatrix4(M); g.computeBoundingSphere(); const c = g.boundingSphere.center, k = [m, collide, shadow, hidden, bounce, oneWay, Math.floor(c.x / CELL), Math.floor(c.z / CELL)].join('|'); (groups.get(k) || groups.set(k, { m, collide, shadow, hidden, bounce, oneWay, list: [] }).get(k)).list.push(g); return g; }
  function at(x, y, z, yaw, fn) { const old = M, m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z); M = old ? old.clone().multiply(m) : m; const F = M, r = fn((a, b, c) => V(a, b, c).applyMatrix4(F)); M = old; return r; }
  const w = (a, b, c) => { const p = V(a, b, c); return M ? p.applyMatrix4(M) : p; };
  // x, z = centre, y = underside
  const box = (x, y, z, W, h, d, m, o = {}) => { const g = new THREE.BoxGeometry(W, h, d); if (o.rx) g.rotateX(o.rx); if (o.rz) g.rotateZ(o.rz); if (o.yaw) g.rotateY(o.yaw); return add(g.translate(x, y + h / 2, z), m, o); };
  const cyl = (x, y, z, r0, r1, h, m, o = {}) => add(new THREE.CylinderGeometry(r1, r0, h, o.n || 10).translate(x, y + h / 2, z), m, o);
  function beam(a, b, W, t, m, o = {}) { const A = V(...a), B = V(...b), L = A.distanceTo(B), z = B.clone().sub(A).normalize(), up = Math.abs(z.y) > .95 ? V(1, 0, 0) : V(0, 1, 0), x = up.cross(z).normalize(), y = z.clone().cross(x); return add(new THREE.BoxGeometry(W, t, L).applyMatrix4(new THREE.Matrix4().makeBasis(x, y, z).setPosition(A.lerp(B, .5))), m, o); }
  const place = (name, x, y, z, r = 8, yaw = Math.PI) => places.push({ name, pos: w(x, y, z), r, yaw });
  const spot = (x, y, z, way = 'throw', kind = 'small', first = false) => { const pos = w(x, y, z); spots.push({ pos, kind, way, height: pos.y, first }); };
  function mover(geos, x, y, z, drive, o = {}) { const g = new THREE.Group(), cols = []; for (const [q, m, c = true] of geos) { const e = new THREE.Mesh(strip(q), mat(m)); e.castShadow = e.receiveShadow = true; g.add(e); if (c) cols.push(e); if (o.bounce && m.startsWith(o.bounceOf)) { e.userData.bounce = o.bounce; e.userData.oneWay = true; } } g.position.set(x, y, z); root.add(g); if (cols.length) movers.push({ object: g, colliders: cols, velocity: V(0, 0, 0) }); updaters.push((t, dt) => { drive(g, t, dt); g.updateMatrixWorld(true); }); return g; }
  function bake() { for (const g of groups.values()) { const e = new THREE.Mesh(mergeGeometries(g.list), mat(g.m)); e.name = 'town:' + g.m; e.castShadow = g.shadow; e.receiveShadow = true; e.matrixAutoUpdate = false; e.userData.surface = g.m; if (g.bounce) { e.userData.bounce = g.bounce; e.userData.oneWay = true; } if (g.oneWay) e.userData.oneWay = true; if (!g.collide) e.userData.camIgnore = true; if (!g.hidden) root.add(e); if (g.collide) colliders.push(e); } }
  return { G, root, rand, V, w, add, at, box, cyl, beam, place, spot, mover, bake, colliders, movers, entities, updaters, places, spots, paths, balconies };
}
