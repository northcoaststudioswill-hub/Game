// ===== map26_zseams.js (round 22, map overhaul): seams between the six map26 areas, runs after all of them =====
// The Lantern Dome's gold rim ran straight across the Pier deck at the lake (about z -199), so anyone walking the
// Pier had a 1.8 m tube in their path. The rim now stops either side of the deck, with a gold end post on each side
// (the breakwater already leaves the Pier clear).
const M26zseams = { err: 0, firstErr: '', fixes: 0, cut: 0 };
function pierRim26zseams() {
  const rim = world.children.find(o => o.isMesh && o.geometry && o.geometry.type === 'TorusGeometry' && Math.abs(o.position.x - LD.x) < 0.1 && Math.abs(o.scale.x - LD.rx) < 0.1);
  if (!rim || !rim.geometry.index) return;
  const X0 = 184.6, X1 = 195.4; // the Pier deck is x 186..194, plus its rails
  rim.updateMatrixWorld(true);
  const g = rim.geometry, P = g.attributes.position, I = g.index, e = rim.matrixWorld.elements, keep = [];
  const wx = i => e[0] * P.getX(i) + e[4] * P.getY(i) + e[8] * P.getZ(i) + e[12], wz = i => e[2] * P.getX(i) + e[6] * P.getY(i) + e[10] * P.getZ(i) + e[14];
  for (let t = 0; t < I.count; t += 3) { const a = I.getX(t), b = I.getX(t + 1), c = I.getX(t + 2); const cx = (wx(a) + wx(b) + wx(c)) / 3, cz = (wz(a) + wz(b) + wz(c)) / 3;
    if (cz < -150 && cx > X0 && cx < X1) { M26zseams.cut++; continue; } keep.push(a, b, c); }
  if (!M26zseams.cut) return;
  const ng = g.clone(); ng.setIndex(keep); rim.geometry = ng;
  const L = P23();
  for (const x of [X0 - 0.15, X1 + 0.15]) { const z = LD.z - LD.rz * Math.sqrt(Math.max(0, 1 - ((x - LD.x) / LD.rx) ** 2));
    L.cyl(0.55, 1.5, 0xc8a048, x, 0.75, z); L.cyl(0.62, 0.12, 0xb08a38, x, 1.52, z); L.ball(0.32, 0.32, 0.32, 0xd8b058, x, 1.68, z); }
  const grp = new THREE.Group(); merge23(grp, L); world.add(grp);
  M26zseams.fixes++;
}
const _bc26zseams = buildCollectibles; buildCollectibles = function () { const r = _bc26zseams.apply(this, arguments); try { pierRim26zseams(); } catch (e) { M26zseams.err++; M26zseams.firstErr = M26zseams.firstErr || String(e && e.stack || e).slice(0, 300); } return r; };
window.__oj26zseams = { M26zseams };
