/* TALK: the small things people have in their hands while they talk. Hung on a hand for as long as the scene needs them.
   If a figure already carries its own (the characters department may give Otis a real bowl), nothing is added: figure.carries(kind). */
import * as THREE from 'three';
export function makeProps(game) {
  const { render } = game, on = []; const M = (kind, tone, more) => render.mat({ kind, tone, ...more });
  const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); return o; };
  const KINDS = {
    bowl() { const g = new THREE.Group(), p = [[0.028, 0], [0.036, 0.006], [0.066, 0.03], [0.082, 0.066], [0.077, 0.066], [0.06, 0.032], [0, 0.02]].map(q => new THREE.Vector2(...q)); g.add(new THREE.Mesh(new THREE.LatheGeometry(p, 24), M('paint', 0.86, { double: true }))); const s = new THREE.Mesh(new THREE.CircleGeometry(0.073, 20).rotateX(-Math.PI / 2), M('paint', 0.34)); s.position.y = 0.052; g.add(s); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.15, 6), M('iron', 0.6)); h.rotation.z = 0.9; h.position.set(0.06, 0.085, 0.02); g.add(h); return g; },
    cloth() { const g = new THREE.PlaneGeometry(0.2, 0.3, 5, 7), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * (0.55 + 0.3 * Math.sin(p.getY(i) * 14)), p.getY(i) - 0.1, 0.028 * Math.sin(p.getX(i) * 40 + p.getY(i) * 17)); g.computeVertexNormals(); return new THREE.Mesh(g, M('cloth', 0.82, { double: true })); },
    book() { const g = new THREE.Group(), l = box(0.15, 0.018, 0.22, M('paper', 0.88), -0.078, 0, 0), r = box(0.15, 0.018, 0.22, M('paper', 0.88), 0.078, 0, 0); l.rotation.z = -0.1; r.rotation.z = 0.1; g.add(l, r, box(0.33, 0.008, 0.235, M('leather', 0.1), 0, -0.016, 0)); return g; },
    pen() { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.003, 0.15, 7), M('iron', 0.72)); m.rotation.x = 0.9; return m; },
    paper() { return box(0.14, 0.002, 0.2, M('paper', 0.92)); }, envelope() { const g = new THREE.Group(); g.add(box(0.2, 0.006, 0.14, M('paper', 0.74)), box(0.05, 0.002, 0.03, M('paper', 0.5), 0.06, 0.004, -0.04)); return g; },
    sandwich() { const g = new THREE.Group(); g.add(box(0.13, 0.035, 0.09, M('paper', 0.86)), box(0.12, 0.012, 0.08, M('cloth', 0.45), 0, 0.022, 0)); return g; },
    strap() { const m = box(0.03, 0.34, 0.006, M('leather', 0.2), 0, -0.15, 0); return m; }, handset() { const g = new THREE.Group(); g.add(box(0.035, 0.16, 0.04, M('iron', 0.12)), box(0.05, 0.04, 0.05, M('iron', 0.16), 0, 0.07, 0.01), box(0.05, 0.04, 0.05, M('iron', 0.16), 0, -0.07, 0.01)); return g; }
  };
  const SIT = { bowl: [0, -0.02, 0.07, -0.9], cloth: [0, -0.04, 0.05, 0], book: [0, -0.02, 0.12, -1.1], pen: [0, -0.05, 0.05, 0], paper: [0, -0.04, 0.1, -1], envelope: [0, -0.04, 0.11, -1], sandwich: [0, -0.04, 0.08, -1], strap: [0, 0, 0.05, 0], handset: [0, 0, 0.03, 0.3] };
  const P = {
    KINDS: Object.keys(KINDS),
    give(f, joint, kind, who) { if (!f || !KINDS[kind] || (f.carries && f.carries(kind))) return; P.take(who, joint); const o = KINDS[kind](), s = SIT[kind]; o.position.set(s[0], s[1], s[2]); o.rotation.x += s[3]; o.traverse(q => { if (q.isMesh) q.castShadow = true; }); f.hang(joint, o); on.push({ who, joint, o }); },
    take(who, joint) { for (let i = on.length - 1; i >= 0; i--) if (on[i].who === who && (!joint || on[i].joint === joint)) { drop(on[i]); on.splice(i, 1); } },
    clear() { for (const q of on) drop(q); on.length = 0; }
  };
  const drop = q => { q.o.traverse(m => m.geometry && m.geometry.dispose()); q.o.removeFromParent(); };
  return P;
}
