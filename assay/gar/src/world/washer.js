// The brass washer from Bank Seven, the one thing that goes from his pocket to her finger to the tin to his neck. A washer is
// a flat ring stamped from sheet, its edges filed off: not a hoop. One shape, used wherever it is seen, at that place's size.
// `out` and `hole` are its two radii and `th` its thickness; it lies in the xy plane, as a torus does.
import * as THREE from 'three';
export function washerGeo(out, hole, th, seg = 40, burnt = null, edge = null) {
  const b = Math.min(th * 0.42, (out - hole) * 0.16), h = th / 2, P = [[hole, -h + b], [hole, h - b], [hole + b, h], [(hole + out) / 2, h], [out - b, h], [out, h - b], [out, -h + b], [out - b, -h], [hole + b, -h], [hole, -h + b]];
  let g = new THREE.LatheGeometry(P.map(p => new THREE.Vector2(p[0], p[1])), seg); g.rotateX(Math.PI / 2);
  g = g.toNonIndexed(); g.computeVertexNormals();   /* flat faces and hard edges: the light catches one side of the bevel at a time */
  g.setIndex([...Array(g.attributes.position.count).keys()]);   /* (what joins pieces together wants them all indexed) */
  if (burnt) {   // burnt: soot on the flats, the brass still showing along the filed edges
    const p = g.attributes.position, c = new Float32Array(p.count * 3), a = new THREE.Color(burnt), e = new THREE.Color(edge), q = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getY(i)), w = Math.atan2(p.getY(i), p.getX(i)), near = Math.min(r - hole, out - r) < b * 0.5 ? 1 : 0; q.lerpColors(a, e, near * Math.max(0, 0.5 + 0.35 * Math.sin(w * 3 + 1) + 0.25 * Math.sin(w * 7.3)) + (1 - near) * 0.1 * Math.max(0, Math.sin(w * 2 + r * 900))); c.set([q.r, q.g, q.b], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  }
  return g;
}
