/* MINUTE: what stands in that street. Still people and what they are holding, the eyes the lights come out of,
   Mr. Tally with his book, the chalk, and whatever you have put down. All of it out of render's materials. */
import * as THREE from 'three';
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';
import { write, wrap } from './chalk.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
export function makeProps(game) {
  const mat = s => game.render.mat(s), mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
  const rod = (a, b, r, m, r2 = r) => { const A = V(...a), B = V(...b), l = A.distanceTo(B), o = mesh(new THREE.CylinderGeometry(r2, r, l, 8), m); o.position.copy(A).add(B).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(UP, B.sub(A).normalize()); return o; };
  const felt = mat({ kind: 'felt', tone: 0.2 }), brass = mat({ kind: 'iron', tone: 0.75 }), black = mat({ kind: 'cloth', tone: 0.12, double: true });
  const MAKE = {
    /* a hard round hat, off, held out flat, crown up */
    hat(p) { const P = [[0.001, 0.125], [0.05, 0.121], [0.085, 0.104], [0.106, 0.07], [0.112, 0.02], [0.115, 0], [0.18, 0.004], [0.2, 0.016], [0.204, 0.01], [0.18, -0.006], [0.1, -0.008]].map(q => new THREE.Vector2(...q)); return [mesh(new THREE.LatheGeometry(P, 28), mat({ kind: 'felt', tone: 0.2, double: true }), ...p.at), mesh(new THREE.CylinderGeometry(0.1165, 0.1165, 0.026, 28, 1, true), mat({ kind: 'cloth', tone: 0.34 }), p.at[0], p.at[1] + 0.016, p.at[2])]; },
    watch(p) { const c = mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.012, 22), brass, ...p.at), f = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.0135, 22), mat({ kind: 'paper', tone: 0.95 }), ...p.at); return [c, f, rod([p.at[0], p.at[1], p.at[2] - 0.036], [p.at[0] + 0.05, p.at[1] - 0.12, p.at[2] - 0.2], 0.003, brass)]; },
    stick(p) { const [a, b] = p.at, w = mat({ kind: 'wood', tone: 0.24 }), h = mesh(new THREE.TorusGeometry(0.055, 0.012, 7, 14, Math.PI), w, b[0], b[1], b[2] + 0.055); h.rotation.y = Math.PI / 2; return [rod(a, b, 0.011, w, 0.013), h]; },
    handset(p) { const o = mesh(new THREE.BoxGeometry(0.055, 0.17, 0.045), mat({ kind: 'leather', tone: 0.1 }), ...p.at); o.rotation.x = -0.25; return [o, rod([p.at[0], p.at[1] + 0.08, p.at[2]], [p.at[0] - 0.02, p.at[1] + 0.27, p.at[2] - 0.05], 0.003, brass)]; },
    shoes(p) {
      const l = p.long, w = p.wide, h = p.heel || 0.02, m = mat(p.white ? { kind: 'paper', tone: 0.98 } : { kind: 'leather', tone: 0.5 }), out = [];
      const S = new THREE.Shape(); S.moveTo(-l * 0.5, 0); S.lineTo(-l * 0.36, 0); S.lineTo(-l * 0.33, h * 0.9); S.quadraticCurveTo(-l * 0.05, h * 0.5, l * 0.12, 0); S.lineTo(l * 0.44, 0); S.quadraticCurveTo(l * 0.56, l * 0.05, l * 0.4, l * 0.16); S.quadraticCurveTo(l * 0.05, l * 0.24 + h, -l * 0.08, l * 0.3 + h); S.quadraticCurveTo(-l * 0.3, l * 0.2 + h, -l * 0.47, l * 0.33 + h); S.quadraticCurveTo(-l * 0.56, l * 0.14 + h, -l * 0.5, 0);
      for (const q of p.at) { const g = new THREE.ExtrudeGeometry(S, { depth: w * 0.72, bevelEnabled: true, bevelThickness: w * 0.14, bevelSize: w * 0.12, bevelSegments: 2, curveSegments: 6 }); g.translate(0, 0.012, -w * 0.36); g.rotateY(-Math.PI / 2); out.push(mesh(g, m, ...q)); } return out;
    },
    tripod(p) { const w = mat({ kind: 'wood', tone: 0.62 }), out = p.feet.map(f => rod(f, p.top, 0.014, w, 0.022)); out.push(mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.05, 12), brass, ...p.top)); return out; },
    camera(p) { const [x, y, z] = p.at, l = mesh(new THREE.CylinderGeometry(0.05, 0.058, 0.12, 18), brass, x, y, z + 0.2), g = mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.122, 18), mat({ kind: 'glass', tone: 0.05 }), x, y, z + 0.203); l.rotation.x = g.rotation.x = Math.PI / 2; return [mesh(new THREE.BoxGeometry(0.24, 0.24, 0.2), mat({ kind: 'wood', tone: 0.3 }), x, y, z + 0.05), l, g]; },
    /* one black cloth, pulled tight over whatever is under it, and hanging from there */
    cloth(p) { const P = []; for (const [x, y, z, r] of p.over) for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) { const a = i / 9 * 6.2832, b = j / 4 * 1.5; P.push(V(x + Math.cos(a) * Math.cos(b) * r, y + Math.sin(b) * r, z + Math.sin(a) * Math.cos(b) * r)); } const g = new ConvexGeometry(P); return [mesh(g, black)]; }
  };
  const flat = mat({ kind: 'flat', tone: 0.9 }), dim = mat({ kind: 'flat', tone: 0.42 });
  return {
    /* hang what they hold on a figure. wet: a drop that had just landed on him */
    dress(f, d) { if (d.black) f.silhouette(true); const g = new THREE.Group(); g.name = 'minute.props'; for (const p of d.with || []) for (const o of MAKE[p.make](p)) { o.userData.what = d.black ? '' : p.make; g.add(o); } for (const w of d.wet || []) { const o = mesh(new THREE.OctahedronGeometry(0.007), flat, ...w); o.scale.y = 1.5; o.castShadow = false; g.add(o); } return g; },
    /* somebody whose body has arrived with his own hat in his hand does not need ours. True once there is nothing more to wait for */
    ours(f, g) { const H = f.holds; if (!H || !H.length) return false; for (const o of g.children) if (o.userData.what && H.includes(o.userData.what)) o.visible = false; return true; },
    /* the two points of light a witness looks out of */
    eyes(l) { const g = new THREE.Group(), d = V(l.look[0] - l.eye[0], l.look[1] - l.eye[1], l.look[2] - l.eye[2]).normalize(), r = V(d.z, 0, -d.x); if (r.lengthSq() < 1e-4) r.set(1, 0, 0); r.normalize(); g.name = 'minute.eyes'; for (const s of [-1, 1]) { const o = mesh(new THREE.SphereGeometry(0.0165, 10, 8), mat({ kind: 'flat', tone: 1 }), l.eye[0] + d.x * 0.15 + r.x * s * 0.034, l.eye[1] + d.y * 0.15, l.eye[2] + d.z * 0.15 + r.z * s * 0.034); o.castShadow = o.receiveShadow = false; g.add(o); } return g; },
    lids(g, k) { for (const o of g.children) { o.scale.set(1, Math.max(0.1, k), 1); o.material = k > 0.5 ? mat({ kind: 'flat', tone: 1 }) : dim; } },
    /* a name on the ground at his feet, to be read by whoever wrote it */
    name(text, f, angle, world) {
      const lines = wrap(text.toUpperCase(), 40), w = write(lines, { size: 0.17, tall: 2, pen: 0.026, seed: 7 + text.length * 31 }), fx = Math.sin(angle), fz = Math.cos(angle), free = world.ray(f.at[0], f.at[1] + 0.3, f.at[2], fx, 0, fz, 2.4), far = Math.min(0.75 + w.h / 2, Math.max(0.4, free - 0.2 - w.h / 2)), P = w.geometry.attributes.position, m = mesh(w.geometry, mat({ kind: 'flat', tone: 0.82, double: true })); m.castShadow = m.receiveShadow = false;
      for (let i = 0; i < P.count; i++) { const u = P.getX(i), v = P.getY(i), x = f.at[0] + fx * (far - v) + fz * u, z = f.at[2] + fz * (far - v) - fx * u, y = world.ground(x, z, f.at[1] + 0.1); P.setXYZ(i, x, (y > -9 ? y : f.at[1]) + 0.012, z); } w.geometry.computeBoundingSphere(); m.name = 'minute.name'; return { mesh: m, strokes: w.strokes };
    },
    /* what you put down: small, and the only thing in the street that is yours */
    thing(id) {
      const g = new THREE.Group(), paper = mat({ kind: 'paper', tone: 0.97, glow: 0.16 }), sheet = (w, h, m = paper) => mesh(new THREE.BoxGeometry(w, 0.004, h), m, 0, 0.005, 0), ink = (lines, size, z = 0) => { const q = write(lines, { size, pen: size * 0.12, shake: 0.1 }), o = mesh(q.geometry, mat({ kind: 'flat', tone: 0.06 })); o.rotation.x = -Math.PI / 2; o.position.set(0, 0.0085, z); o.castShadow = false; g.add(o); };
      if (id === 'bulb') { const b = mesh(new THREE.SphereGeometry(0.036, 18, 14), mat({ kind: 'paper', tone: 0.9, glow: 0.3 }), 0, 0.038, 0); b.scale.z = 1.25; const n = mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.034, 12), brass, 0, 0.026, -0.056); n.rotation.x = 1.25; g.add(b, n); }
      else if (id === 'ticket') { g.add(sheet(0.13, 0.075)); ink(['THE LETHE', 'ONE BOWL'], 0.016); } else if (id === 'slip') { g.add(sheet(0.14, 0.2)); ink(['JOB 4471', 'HALLORAN', 'ALLEY', '11:45'], 0.018); } else { g.add(sheet(0.17, 0.11)); ink(['BY HAND', 'E. HALT'], 0.016); }
      g.scale.setScalar(1.5); g.name = 'minute.thing'; return g;
    },
    /* a big ledger, open on his knees, and a pen */
    book() {
      const g = new THREE.Group(), page = mat({ kind: 'flat', tone: 0.4 }), edge = mat({ kind: 'leather', tone: 0.12 }); for (const s of [-1, 1]) { const o = mesh(new THREE.PlaneGeometry(0.235, 0.35), page, s * 0.119, 0, 0.0055); o.castShadow = false; g.add(o); } g.add(mesh(new THREE.BoxGeometry(0.5, 0.375, 0.008), edge)); const pen = new THREE.Group(); pen.add(rod([0, 0, 0], [-0.03, -0.05, 0.13], 0.0022, edge, 0.0045)); pen.position.set(-0.1, 0, 0.007); g.add(pen); g.name = 'minute.book';
      let y = 0.15; const inked = []; return { root: g, pen, clear() { for (const o of inked) { o.geometry.dispose(); o.removeFromParent(); } inked.length = 0; y = 0.15; },
        /* one entry. The right hand page is his. Gives the strokes, in the book's own space */
        line(text, all) { const L = wrap(text.toUpperCase(), 106), w = write(L, { size: 0.0114, pen: 0.0019, middle: false, lead: 10.5, shake: 0.22, seed: 11 + text.length }), o = mesh(w.geometry, mat({ kind: 'flat', tone: 0 })); o.castShadow = o.receiveShadow = false; o.position.set(0.016, y, 0.0072); if (!all) w.geometry.setDrawRange(0, 0); y -= L.length * 0.0114 / 6 * 10.5 + 0.009; g.add(o); inked.push(o); return { mesh: o, strokes: w.strokes, x: o.position.x, y: o.position.y }; } };
    }
  };
}
export const drop = o => { o.traverse(q => { if (q.geometry) q.geometry.dispose(); }); o.removeFromParent(); };
