// ===== map26_plwest.js (round 22): west half of Pocket Lantern (King Bibi's Dome), polish and detail =====
// Owner: "Operation map overhaul and completion ... This isn't a change but it's a detailing. Polishing.
// Making sure everything looks right on map." Area: inLanternDome(x, z) && x < 175 && !inLake(x, z).
// Fixes: the dome's gold rim was a 1.8 m tube lying across the west gate road, the south gate road and their
// sidewalks, and it ran through houses, yard fences and two tree trunks against the dome wall; the west half of the
// rim is rebuilt with openings at the gates and where buildings and trees meet the wall, an end post wherever the
// tube stops, and a gold threshold across the south gate road (the west gate's threshold is map26_outwest's).
// Sunkeep's 10 m square collision stuck out past the round tower at the corners: it is an octagon now. Billboards that stood on the curb or sideways to the street turn to face it and step
// behind the sidewalk; loose picket rows on the sidewalk go, the rest get rails; sidewalk props leave the walking
// line; the street at x 70 gets barricades where it runs into the dome wall; Will & Erin's and Pappy's get front doors
// (their only doors faced the back yard), steps and front walks.
// Detail: Todd's Dome Guard Booth (windows, door, sign, light bar, raised barrier arm, cones), Will & Erin's yard
// (Louie's doghouse, bowls, ball, mailbox, planters, a path out back to the park), Sunkeep (plinth, steps, arched
// door, stone bands, slit windows, gallery rail, lantern cage, a paved plaza with benches and a plaque, a walk to
// the main drag), Pappy's Porch (porch roof, rail, rocking chairs, bread on the table, a clothesline out back),
// downspouts, bins and AC units on the houses, street name signs, benches, drains, cracks, puddles, weeds,
// and shrubs, rocks, wildflowers and a few trees on the bare lawns.
// Everything static is merged: vertex-coloured parts per 80 m chunk, textured slabs per material, all signs in one
// atlas, trees as instanced meshes. No lights, no per-frame work.
const M26plwest = { err: 0, firstErr: '', fixes: 0, props: 0, tris: 0, draws: 0, coll: 0, moved: 0, pickets: 0, rails: 0, rimCuts: 0, houses: 0, scatter: 0, trees: 0, benches: 0, hidden: 0, signs: 0, steps: {}, stepTris: {}, cur: '', notes: [] };
function err26plwest(e) { M26plwest.err++; if (!M26plwest.firstErr) M26plwest.firstErr = String(e && e.stack || e).slice(0, 300); }
const A26plwest = (x, z) => inLanternDome(x, z) && x < 175 && !inLake(x, z);
function IN26plwest(x, z, m) { m = m ?? 2; for (let a = 0; a < 8; a++) if (!A26plwest(x + Math.cos(a * 0.785) * m, z + Math.sin(a * 0.785) * m)) return false; return A26plwest(x, z); }
const R26plwest = { s: 22091 }; const rnd26plwest = () => (R26plwest.s = (R26plwest.s * 16807) % 2147483647) / 2147483647;
const gy26plwest = (x, z) => typeof gH21 === 'function' ? gH21(x, z) : 0;
function gmax26plwest(x0, x1, z0, z1) { let hi = -1e9; for (const x of [x0, (x0 + x1) / 2, x1]) for (const z of [z0, (z0 + z1) / 2, z1]) hi = Math.max(hi, gy26plwest(x, z)); return hi; }
function gmin26plwest(x0, x1, z0, z1) { let lo = 1e9; for (const x of [x0, (x0 + x1) / 2, x1]) for (const z of [z0, (z0 + z1) / 2, z1]) lo = Math.min(lo, gy26plwest(x, z)); return lo; }

// ---------- batching ----------
const B26plwest = { solid: new Map(), det: new Map(), tex: new Map(), signs: [], m4: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), v: new THREE.Vector3(), s: new THREE.Vector3(), tmp: new THREE.Group(), paved: [] };
// a P23 part list in local coordinates, placed at x, y, z turned by yaw, into the chunk batch (solid ones get thin outlines)
function put26plwest(L, x, y, z, yaw, solid) {
  if (!L || !L.length) return; const g = B26plwest.tmp; g.position.set(x, y, z); g.rotation.set(0, yaw || 0, 0); g.updateMatrix();
  const m = merge23(g, L); if (!m) return; g.remove(m); SC23.det--; m.geometry.applyMatrix4(g.matrix);
  const key = Math.floor(x / 200) + '|' + Math.floor((z + 100) / 200), map = solid ? B26plwest.solid : B26plwest.det;
  if (!map.has(key)) map.set(key, []); map.get(key).push(m.geometry); M26plwest.props++;
  const st = M26plwest.cur || '?'; M26plwest.stepTris[st] = (M26plwest.stepTris[st] || 0) + m.geometry.attributes.position.count / 3;
}
// a flat textured pad that follows the ground (paths, plaza), lift metres above it; remembered so scatter keeps off it
function pad26plwest(kind, color, x0, x1, z0, z1, lift, ts) {
  const nx = Math.max(1, Math.ceil((x1 - x0) / 2)), nz = Math.max(1, Math.ceil((z1 - z0) / 2)), g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const P = g.attributes.position, U = g.attributes.uv; ts = ts || 2;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); P.setY(i, gy26plwest(x, z) + lift); U.setXY(i, x / ts, -z / ts); }
  g.computeVertexNormals(); const k = kind + '|' + color; if (!B26plwest.tex.has(k)) B26plwest.tex.set(k, []); B26plwest.tex.get(k).push(g);
  B26plwest.paved.push([x0, x1, z0, z1]);
}
// a flat textured disc (the Sunkeep plaza), with a ring of segments so it follows the ground
function disc26plwest(kind, color, cx, cz, r, lift, ts) {
  const g = new THREE.CircleGeometry(r, 40, 0, Math.PI * 2); g.rotateX(-Math.PI / 2); const P = g.attributes.position, U = g.attributes.uv; ts = ts || 2;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i) + cx, z = P.getZ(i) + cz; P.setXYZ(i, x, gy26plwest(x, z) + lift, z); U.setXY(i, x / ts, -z / ts); }
  g.computeVertexNormals(); const k = kind + '|' + color; if (!B26plwest.tex.has(k)) B26plwest.tex.set(k, []); B26plwest.tex.get(k).push(g);
  B26plwest.paved.push([cx - r, cx + r, cz - r, cz + r]);
}
// a sign painted into the shared atlas: lines, size in metres, place, yaw; two-sided like signMesh unless opt.one
function sign26plwest(lines, w, h, x, y, z, yaw, opt) { B26plwest.signs.push({ lines: Array.isArray(lines) ? lines : [lines], w, h, x, y, z, yaw: yaw || 0, opt: opt || {}, one: !!(opt && opt.one) }); }
function concat26plwest(list) {
  let n = 0; for (const g of list) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
  for (const g of list) { const c = g.attributes.position.count; pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); col.set(g.attributes.color.array, o * 3); o += c; g.dispose(); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeBoundingSphere(); return geo;
}
function count26plwest(m) { const g = m.geometry, n = g.index ? g.index.count / 3 : g.attributes.position.count / 3; M26plwest.tris += Math.round(n * (m.isInstancedMesh ? m.count : 1)); M26plwest.draws++; }
function flush26plwest() {
  const B = B26plwest;
  for (const [map, solid] of [[B.solid, true], [B.det, false]]) for (const [, list] of map) {
    const m = new THREE.Mesh(concat26plwest(list), vcm23()); m.castShadow = false; m.receiveShadow = true; m.userData.noMerge = true; m.userData.m26plwest = solid ? 'solid' : 'det'; world.add(m); count26plwest(m);
    if (solid) { const o = new THREE.Mesh(m.geometry, OUTLINE_MAT_SM); o.userData.isOutline = true; o.visible = settings.quality > 0; m.add(o); OUTLINES.push(o); M26plwest.draws++; }
  }
  for (const [k, list] of B.tex) { const [kind, cs] = k.split('|'), m = new THREE.Mesh(mergeGeos19(list), mat19(+cs, kind)); m.receiveShadow = true; m.userData.noMerge = true; m.userData.noOutline = true; m.userData.m26plwest = 'tex'; world.add(m); count26plwest(m); }
  B.solid.clear(); B.det.clear(); B.tex.clear();
  if (B.signs.length) signAtlas26plwest(B.signs);
}
// every sign in one canvas, one material, one draw call
function signAtlas26plwest(list) {
  const AW = 1024, cells = list.map(s => { const pw = s.w / s.h > 3 ? 512 : 256, ph = Math.max(64, Math.min(256, Math.round(pw * s.h / s.w / 32) * 32)); return { pw, ph }; });
  let x = 0, y = 0, rowH = 0; for (const c of cells) { if (x + c.pw > AW) { x = 0; y += rowH; rowH = 0; } c.x = x; c.y = y; x += c.pw; rowH = Math.max(rowH, c.ph); }
  const AH = Math.pow(2, Math.ceil(Math.log2(Math.max(64, y + rowH)))), cv = document.createElement('canvas'); cv.width = AW; cv.height = AH; const g = cv.getContext('2d');
  list.forEach((s, i) => { const c = cells[i], o = s.opt, W = c.pw, H = c.ph; g.save(); g.translate(c.x, c.y);
    g.fillStyle = o.bg || '#fff8e0'; g.fillRect(0, 0, W, H);
    if (o.border !== false) { g.strokeStyle = o.bd || o.fg || '#222'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8); }
    g.fillStyle = o.fg || '#222'; g.textAlign = 'center'; g.textBaseline = 'middle'; const L = s.lines, fs = Math.min(64, (H - 16) / L.length * 0.8);
    L.forEach((t, j) => { let f = j === 0 ? fs : fs * (o.sub || 1); g.font = '900 ' + f + 'px "Trebuchet MS", sans-serif'; while (g.measureText && g.measureText(t).width > W - 24 && f > 9) { f -= 2; g.font = '900 ' + f + 'px "Trebuchet MS", sans-serif'; } g.fillText(t, W / 2, H / 2 + (j - (L.length - 1) / 2) * fs * 1.1); });
    g.restore(); });
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const pos = [], uv = [], nor = [], v = new THREE.Vector3(), nv = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler();
  list.forEach((s, i) => { const c = cells[i], u0 = c.x / AW, u1 = (c.x + c.pw) / AW, v1 = 1 - c.y / AH, v0 = 1 - (c.y + c.ph) / AH;
    for (const side of s.one ? [0] : [0, 1]) {
      q.setFromEuler(e.set(0, s.yaw + (side ? Math.PI : 0), 0, 'YXZ')); const off = side ? -0.012 : 0.012;
      const corner = (a, b) => { v.set(a * s.w / 2, b * s.h / 2, off).applyQuaternion(q); return [s.x + v.x, s.y + v.y, s.z + v.z]; };
      const p00 = corner(-1, -1), p10 = corner(1, -1), p11 = corner(1, 1), p01 = corner(-1, 1); nv.set(0, 0, 1).applyQuaternion(q);
      for (const [p, t] of [[p00, [u0, v0]], [p10, [u1, v0]], [p11, [u1, v1]], [p00, [u0, v0]], [p11, [u1, v1]], [p01, [u0, v1]]]) { pos.push(...p); uv.push(...t); nor.push(nv.x, nv.y, nv.z); }
    } });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.computeBoundingSphere();
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, side: THREE.FrontSide, fog: true })); m.userData.noMerge = true; m.userData.noOutline = true; m.userData.m26plwest = 'signs'; world.add(m); count26plwest(m);
  M26plwest.signs = list.length;
}

// ---------- where new solid things may go ----------
const KC26plwest = []; // [x, z, r] keep clear: doors, people's spots, mission and lore points, vignettes
function kc26plwest() {
  const K = KC26plwest, add = (x, z, r) => { if (x > 0 && x < 190 && Math.abs(z) < 215) K.push([x, z, r]); };
  for (const k in LANDMARKS) { const L = LANDMARKS[k]; if (L.door) add(L.door.x, L.door.z, 4.5); }
  for (const id in NPCS) { const n = NPCS[id]; if (n && n.home) add(n.home[0], n.home[1], 2.6); else if (n && n.x !== undefined) add(n.x, n.z, 2.6); }
  for (const [x, z] of [[18, 12], [108, 15], [122, 15], [115, 19], [120, 137]]) add(x, z, 2.6); // Todd, Will, Erin, Louie, Pappy
  for (const [x, z] of EXCL20) add(x, z, 3);
  for (const A of [PICKUPS, CARDS, DRONES, GAGS]) for (const p of A) add(p.x, p.z, 3);
  if (typeof EGGS5 !== 'undefined') for (const p of EGGS5) add(p.x, p.z, 2.5);
  if (typeof VIG !== 'undefined') for (const v of VIG) add(v.x, v.z, 4);
  if (typeof BOOTH_POS !== 'undefined') for (const b of BOOTH_POS) add(b[0], b[1], 3);
  for (const r of RAMPS) add(r[0], r[1], r[3] / 2 + 4);
  add(134, 23, 3.5); // the HASBARA desk (cast5) stays exactly as it is, with room around it
  if (typeof GIVER_SPOT !== 'undefined') for (const id in GIVER_SPOT) add(GIVER_SPOT[id][0], GIVER_SPOT[id][1], 3);
}
function kcHit26plwest(x0, x1, z0, z1) { for (const [x, z, r] of KC26plwest) if (Math.hypot(Math.max(0, x0 - x, x - x1), Math.max(0, z0 - z, z - z1)) < r) return true; return false; }
function lotHit26plwest(x0, x1, z0, z1, pad) { pad = pad ?? 0.2; for (const L of T20.lots) if (x1 + pad > L.x0 && x0 - pad < L.x1 && z1 + pad > L.z0 && z0 - pad < L.z1) return true; return false; }
function collHit26plwest(x0, x1, z0, z1, pad) { pad = pad ?? 0.3; for (const c of COLL) if (x1 + pad > c.x0 && x0 - pad < c.x1 && z1 + pad > c.z0 && z0 - pad < c.z1) return true;
  for (const c of CIRC) if (Math.hypot(Math.max(0, x0 - c.x, c.x - x1), Math.max(0, z0 - c.z, c.z - z1)) < c.r + pad) return true; return false; }
const walkband26plwest = (x, z, pad) => onRoad(x, z, 4.8 + (pad ?? 0.3)); // road plus sidewalk (outer edge 10.8 m from the centre line)
function pavedHit26plwest(x0, x1, z0, z1, pad) { pad = pad ?? 0.3; for (const [a0, a1, b0, b1] of B26plwest.paved) if (x1 + pad > a0 && x0 - pad < a1 && z1 + pad > b0 && z0 - pad < b1) return true; return false; }
function free26plwest(x0, x1, z0, z1, o) {
  o = o || {}; const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1], [cx, cz]]) { if (!IN26plwest(x, z, o.edge ?? 2)) return false; if (!o.walk && walkband26plwest(x, z, o.road)) return false; }
  if (!o.lots && lotHit26plwest(x0, x1, z0, z1, o.lotPad)) return false;
  if (!o.coll && collHit26plwest(x0, x1, z0, z1, o.collPad)) return false;
  if (doorBlocked24(x0, x1, z0, z1)) return false;
  if (!o.kc && kcHit26plwest(x0, x1, z0, z1)) return false;
  if (o.paved !== false && pavedHit26plwest(x0, x1, z0, z1, 0.2)) return false;
  return true;
}
// the same test, saying which rule refused (audit only)
function why26plwest(x0, x1, z0, z1, o) {
  o = o || {}; const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, r = [];
  for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1], [cx, cz]]) { if (!IN26plwest(x, z, o.edge ?? 2)) r.push('edge'); if (!o.walk && walkband26plwest(x, z, o.road)) r.push('walk'); }
  if (!o.lots && lotHit26plwest(x0, x1, z0, z1, o.lotPad)) r.push('lot'); if (!o.coll && collHit26plwest(x0, x1, z0, z1, o.collPad)) r.push('coll');
  if (doorBlocked24(x0, x1, z0, z1)) r.push('door'); if (!o.kc && kcHit26plwest(x0, x1, z0, z1)) r.push('kc'); if (o.paved !== false && pavedHit26plwest(x0, x1, z0, z1, 0.2)) r.push('paved');
  return [...new Set(r)].join(',');
}
// a collision box, only where it can never trap anyone: off roads and the walking line, not in a doorway, not in a lot
function coll26plwest(x0, x1, z0, z1, o) {
  o = o || {}; const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  if (onRoad(cx, cz, 0.2) || (!o.walkOK && onRoad(cx, cz, 4.0)) || doorBlocked24(x0, x1, z0, z1) || lotHit26plwest(x0, x1, z0, z1, 0)) { M26plwest.notes.push('coll skipped ' + cx.toFixed(1) + ',' + cz.toFixed(1)); return false; }
  COLL.push({ x0, x1, z0, z1 }); M26plwest.coll++; return true;
}
const P26plwest = () => P23();

// ---------- 1. fixes ----------
// the dome rim: a 1.8 m gold tube lay across the west gate and south gate roads and their sidewalks (cars and people
// passed through it), and ran through the houses and yard fences built against the dome wall. The west half of the
// torus is dropped and rebuilt on the same curve with openings at the gates and at those buildings, a gold threshold
// plate in the road, plinths at the gate pillars and an end post wherever the tube stops.
const RIM26plwest = { a: 87 * Math.PI / 180, b: 270 * Math.PI / 180, r: 1.2 / 160 };
const rimPt26plwest = (f, k) => [LD.x + LD.rx * (1 + k) * Math.cos(f), LD.z + LD.rz * (1 + k) * Math.sin(f)];
function fixRim26plwest() {
  const rim = world.children.find(o => o.isMesh && o.geometry && o.geometry.type === 'TorusGeometry' && Math.abs(o.position.x - LD.x) < 0.1 && Math.abs(o.scale.x - LD.rx) < 0.1);
  if (!rim) { M26plwest.notes.push('rim not found'); return; }
  // cut zones: the two gate roads with their sidewalks, and any building or lot the rim's centre line passes through
  const zones = [[8, 23, -11.2, 11.2, 'gate'], [158.8, 181.2, 192, 207, 'gate']];
  const crosses = (x0, x1, z0, z1) => { let lo = 9, hi = 0; for (const x of [x0, x1]) for (const z of [z0, z1]) { const q = Math.hypot((x - LD.x) / LD.rx, (z - LD.z) / LD.rz); lo = Math.min(lo, q); hi = Math.max(hi, q); } return lo < 1 && hi > 1; };
  for (const c of COLL) { const cx = (c.x0 + c.x1) / 2; if (cx < 170 && c.x1 - c.x0 < 30 && crosses(c.x0 - 1, c.x1 + 1, c.z0 - 1, c.z1 + 1) && !(Math.abs(cx - 15) < 2 && Math.abs((c.z0 + c.z1) / 2) < 10) && !(Math.abs(cx - 161.5) < 2 && (c.z0 + c.z1) / 2 > 190)) zones.push([c.x0 - 1, c.x1 + 1, c.z0 - 1, c.z1 + 1, 'coll']); }
  for (const L of T20.lots) { const cx = (L.x0 + L.x1) / 2; if (cx < 170 && crosses(L.x0 - 0.6, L.x1 + 0.6, L.z0 - 0.6, L.z1 + 0.6)) zones.push([L.x0 - 0.6, L.x1 + 0.6, L.z0 - 0.6, L.z1 + 0.6, 'lot']); }
  // trees (and other round solids) standing on the rim line: the tube used to pass through their trunks
  for (const c of CIRC) { if (c.x > 170 || c.r < 0.4 || c.r > 3) continue; const qn = Math.hypot((c.x - LD.x) / LD.rx, (c.z - LD.z) / LD.rz); if (Math.abs(qn - 1) * LD.rx < c.r + 1.4) { const h = c.r + 1.5; zones.push([c.x - h, c.x + h, c.z - h, c.z + h, 'circ']); M26plwest.rimTrees = (M26plwest.rimTrees || 0) + 1; } }
  const inZone = (x, z) => zones.some(([x0, x1, z0, z1]) => x > x0 && x < x1 && z > z0 && z < z1);
  // drop the original triangles of the rebuilt arc (the torus's own segments are 3 degrees, so 87..270 cut cleanly)
  const g = rim.geometry.clone(), P = g.attributes.position, I = g.index, keep = [];
  for (let t = 0; t < I.count; t += 3) { let sx = 0, sy = 0; for (let k = 0; k < 3; k++) { sx += P.getX(I.getX(t + k)); sy += P.getY(I.getX(t + k)); }
    let f = Math.atan2(sy, sx); if (f < 0) f += Math.PI * 2; if (f > RIM26plwest.a && f < RIM26plwest.b) continue; keep.push(I.getX(t), I.getX(t + 1), I.getX(t + 2)); }
  g.setIndex(keep); rim.geometry = g;
  // rebuild the arc as runs of tube between the cuts, 0.6 degree steps (about 2 m)
  const step = 0.6 * Math.PI / 180, runs = []; let cur = null;
  for (let f = RIM26plwest.a; f <= RIM26plwest.b + 1e-6; f += step / 8) { const [x, z] = rimPt26plwest(f, 0), cut = inZone(x, z);
    if (!cut && !cur) cur = [f]; if (cut && cur) { cur.push(f - step / 8); runs.push(cur); cur = null; } }
  if (cur) { cur.push(RIM26plwest.b); runs.push(cur); }
  for (let i = runs.length - 1; i >= 0; i--) { const [a0, b0] = rimPt26plwest(runs[i][0], 0), [a1, b1] = rimPt26plwest(runs[i][1], 0); if (Math.hypot(a1 - a0, b1 - b0) < 6 && runs[i][0] > RIM26plwest.a + 1e-6 && runs[i][1] < RIM26plwest.b - 1e-6) runs.splice(i, 1); } // no stubs between two cuts (a run that joins the kept east half stays, so it gets its end post)
  const pos = [], idx = [], r = RIM26plwest.r, SEG = 6; let base = 0;
  for (const [f0, f1] of runs) { const n = Math.max(1, Math.ceil((f1 - f0) / step));
    for (let i = 0; i <= n; i++) { const f = f0 + (f1 - f0) * i / n; for (let j = 0; j <= SEG; j++) { const p = j / SEG * Math.PI * 2, k = r * Math.cos(p); const [x, z] = rimPt26plwest(f, k); pos.push(x, rim.position.y - LD.rx * r * Math.sin(p), z); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < SEG; j++) { const a = base + i * (SEG + 1) + j, b = a + SEG + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    base += (n + 1) * (SEG + 1); }
  const ng = new THREE.BufferGeometry(); ng.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ng.setIndex(idx); ng.computeVertexNormals();
  // the winding of a torus seen from outside: make sure normals point away from the tube centre
  { const N = ng.attributes.normal, Q = ng.attributes.position; let out = 0; for (let i = 0; i < Math.min(N.count, 70); i++) { const x = Q.getX(i), z = Q.getZ(i), q = Math.hypot((x - LD.x) / LD.rx, (z - LD.z) / LD.rz); const [cx, cz] = rimPt26plwest(Math.atan2((z - LD.z) / LD.rz, (x - LD.x) / LD.rx), 0); out += (x - cx) * N.getX(i) + (Q.getY(i) - rim.position.y) * N.getY(i) + (z - cz) * N.getZ(i); }
    if (out < 0) { const ii = ng.index.array; for (let t = 0; t < ii.length; t += 3) { const s = ii[t + 1]; ii[t + 1] = ii[t + 2]; ii[t + 2] = s; } ng.index.needsUpdate = true; ng.computeVertexNormals(); } }
  ng.computeBoundingSphere(); const tube = new THREE.Mesh(ng, rim.material); tube.userData.noOutline = true; tube.userData.noMerge = true; tube.userData.m26plwest = 'rim'; world.add(tube); count26plwest(tube);
  M26plwest.rimCuts = runs.length - 1; M26plwest.fixes += runs.length - 1;
  // an end post wherever the tube stops (not where it stops inside a building)
  for (const [f0, f1] of runs) for (const [f, d] of [[f0, -1], [f1, 1]]) { if (f <= RIM26plwest.a + 1e-6 || f >= RIM26plwest.b - 1e-6) continue;
    const [x, z] = rimPt26plwest(f, 0), tx = -LD.rx * Math.sin(f), tz = LD.rz * Math.cos(f), tl = Math.hypot(tx, tz), ux = tx / tl * d, uz = tz / tl * d, px = x + ux * 0.35, pz = z + uz * 0.35;
    if (COLL.some(c => px > c.x0 - 0.2 && px < c.x1 + 0.2 && pz > c.z0 - 0.2 && pz < c.z1 + 0.2)) continue;
    const yaw = Math.atan2(ux, uz), gy = gy26plwest(px, pz), L = P23();
    L.box(3.3, 2.3, 0.9, 0xc8a048, 0, 1.15, 0).box(3.6, 0.22, 1.15, 0xb08838, 0, 2.38, 0).box(3.5, 0.18, 1.05, 0x9a7830, 0, 0.09, 0).cyl(0.34, 0.5, 0xf0c030, 0, 2.74, 0).ball(0.26, 0.26, 0.26, 0xffe080, 0, 3.1, 0);
    put26plwest(L, px, gy, pz, yaw, true); if (!onRoad(px, pz, 0.3)) coll26plwest(px - 1.0, px + 1.0, pz - 1.0, pz + 1.0, { walkOK: true }); }
  // gate dressing: a gold threshold plate across the south gate road and sidewalks
  const plate = (L, len, along) => { for (const [a, b, top] of [[-10.8, -6.25, 0.146], [-6.0, 6.0, 0.106], [6.25, 10.8, 0.146]]) { const c = (a + b) / 2, l = b - a;
      if (along) { L.box(l, 0.03, 1.5, 0xd8b050, c, top - 0.015, 0).box(l, 0.032, 0.14, 0x8a6a28, c, top - 0.014, -0.62).box(l, 0.032, 0.14, 0x8a6a28, c, top - 0.014, 0.62); }
      else { L.box(1.5, 0.03, l, 0xd8b050, 0, top - 0.015, c).box(0.14, 0.032, l, 0x8a6a28, -0.62, top - 0.014, c).box(0.14, 0.032, l, 0x8a6a28, 0.62, top - 0.014, c); } } };
  // (the west gate's footings and threshold are map26_outwest's; the south gate gets the gold threshold)
  { const zr = LD.z + LD.rz * Math.sqrt(1 - ((170 - LD.x) / LD.rx) ** 2), L = P23(); plate(L, 0, true); put26plwest(L, 170, 0, zr, 0, false); }
}
// billboards: two stood sideways to the x 70 street (polish3 moved them off the road but kept them edge-on), three had their
// posts on the curb line with the board over the gutter; all five turn to the street and stand just behind the sidewalk
function fixBillboards26plwest() {
  const MOVE = { '82,-70': [84.4, -70, 1], '82,60': [84.4, 60, 1], '100,6': [100, 12.3, 0], '40,-10': [40, -12.3, 0], '140,116': [140, 122.3, 0] };
  for (const b of BILLBOARDS) {
    const [x, z, rot] = b, to = MOVE[x + ',' + z]; if (!to || !A26plwest(x, z)) continue;
    const g = world.children.find(o => o.isGroup && Math.abs(o.position.x - x) < 0.01 && Math.abs(o.position.z - z) < 0.01); if (!g) { M26plwest.notes.push('billboard not found ' + x + ',' + z); continue; }
    const posts = (s, r) => { const al = r ? [0, 1] : [1, 0]; return [[s[0] - al[0] * 3.5, s[1] - al[1] * 3.5], [s[0] + al[0] * 3.5, s[1] + al[1] * 3.5]]; };
    const np = posts(to, to[2]); let ok = true;
    for (const [px, pz] of np) if (walkband26plwest(px, pz, 0.45) || lotHit26plwest(px - 0.55, px + 0.55, pz - 0.55, pz + 0.55, 0.1) || COLL.some(c => px + 0.6 > c.x0 && px - 0.6 < c.x1 && pz + 0.6 > c.z0 && pz - 0.6 < c.z1)) ok = false;
    if (!ok) { M26plwest.notes.push('billboard kept ' + x + ',' + z); continue; }
    for (const [ox, oz] of posts([x, z], rot)) for (let i = CIRC.length - 1; i >= 0; i--) { const c = CIRC[i]; if (c.r === 0.5 && Math.abs(c.x - ox) < 0.01 && Math.abs(c.z - oz) < 0.01) CIRC.splice(i, 1); }
    g.position.set(to[0], 0, to[1]); g.rotation.y = to[2] ? Math.PI / 2 : 0; g.updateMatrixWorld(true);
    for (const [px, pz] of np) CIRC.push({ x: px, z: pz, r: 0.5 }); M26plwest.fixes++; M26plwest.moved++;
  }
}
// the picket yards (lore.js) are rows of loose white posts: drop the ones on the sidewalk, in doorways or inside
// buildings and lots, and give the rest rails and a collision line so they read as fences
function fixPickets26plwest() {
  const pk = world.children.filter(o => o.isMesh && o.geometry === geoBox && Math.abs(o.scale.x - 0.15) < 1e-3 && Math.abs(o.scale.y - 0.9) < 1e-3 && Math.abs(o.scale.z - 0.15) < 1e-3 && o.material && o.material.color && o.material.color.getHex() === 0xfafafa && A26plwest(o.position.x, o.position.z));
  const keep = [];
  for (const o of pk) { const x = o.position.x, z = o.position.z;
    const why = walkband26plwest(x, z, 0.4) ? 'walk' : doorBlocked24(x - 0.1, x + 0.1, z - 0.1, z + 0.1) ? 'door' : lotHit26plwest(x - 0.1, x + 0.1, z - 0.1, z + 0.1, 0) ? 'lot' : COLL.some(c => x + 0.1 > c.x0 && x - 0.1 < c.x1 && z + 0.1 > c.z0 && z - 0.1 < c.z1) ? 'coll' : CIRC.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 0.1) ? 'circ' : '';
    if (why) { world.remove(o); M26plwest.pickets++; M26plwest.fixes++; M26plwest.pkWhy = M26plwest.pkWhy || {}; M26plwest.pkWhy[why] = (M26plwest.pkWhy[why] || 0) + 1; continue; }
    keep.push(o); }
  const used = new Set(), runs = [];
  for (const axis of ['x', 'z']) { const other = axis === 'x' ? 'z' : 'x', by = new Map();
    for (const o of keep) { if (used.has(o)) continue; const k = o.position[other].toFixed(2); if (!by.has(k)) by.set(k, []); by.get(k).push(o); }
    for (const [, list] of by) { list.sort((a, b) => a.position[axis] - b.position[axis]); let cur = [];
      const end = () => { if (cur.length >= 2) { runs.push({ axis, list: cur }); cur.forEach(o => used.add(o)); } cur = []; };
      for (const o of list) { if (cur.length && o.position[axis] - cur[cur.length - 1].position[axis] > 0.76) end(); cur.push(o); } end(); } }
  for (const o of keep) if (!used.has(o)) { world.remove(o); M26plwest.pickets++; M26plwest.fixes++; } // a lone post is not a fence
  for (const R of runs) { const L = P23(), a = R.list[0].position, ax = R.axis;
    for (let i = 0; i + 1 < R.list.length; i++) { const p = R.list[i].position, q = R.list[i + 1].position, len = Math.abs(q[ax] - p[ax]) + 0.15, mx = (p.x + q.x) / 2 - a.x, mz = (p.z + q.z) / 2 - a.z, by = (p.y + q.y) / 2 - a.y;
      for (const h of [0.3, 0.72]) L.box(ax === 'x' ? len : 0.05, 0.07, ax === 'x' ? 0.05 : len, 0xf2eee4, mx, by + h - 0.45, mz); }
    for (const o of R.list) L.box(0.17, 0.05, 0.17, 0xf6f2ea, o.position.x - a.x, o.position.y - a.y + 0.47, o.position.z - a.z);
    put26plwest(L, a.x, a.y, a.z, 0, false); M26plwest.rails++;
    const f = R.list[0].position, l = R.list[R.list.length - 1].position, x0 = Math.min(f.x, l.x) - 0.12, x1 = Math.max(f.x, l.x) + 0.12, z0 = Math.min(f.z, l.z) - 0.12, z1 = Math.max(f.z, l.z) + 0.12;
    if (!doorBlocked24(x0, x1, z0, z1) && !lotHit26plwest(x0, x1, z0, z1, 0) && !kcHit26plwest(x0, x1, z0, z1)) coll26plwest(x0, x1, z0, z1); }
}
// sidewalk props stood in the walking line: lamps, hydrants, bins and cones go to the curb,
// mailboxes, gnomes and fence bits to the yard edge (if there is room); lamps reach out over the street
function fixProps26plwest() {
  const CURB = { lamp: 1, hydrant: 1, trash: 1, cone: 1 }, YARD = { mailbox: 1, gnome: 1, fence: 1 };
  for (const p of PROPS) { if (!p.mesh || !(CURB[p.type] || YARD[p.type])) continue; const x = p.x, z = p.z; if (!A26plwest(x, z)) continue;
    let R = null; for (const r of ROADS) { const v = r[0] === r[2]; if (!v && r[1] !== r[3]) continue; const d = v ? x - r[0] : z - r[1], t = v ? z : x, t0 = v ? Math.min(r[1], r[3]) : Math.min(r[0], r[2]), t1 = v ? Math.max(r[1], r[3]) : Math.max(r[0], r[2]);
      if (Math.abs(Math.abs(d) - 8.2) < 0.05 && t > t0 - 6 && t < t1 + 6) { R = { v, c: v ? r[0] : r[1], sd: Math.sign(d) }; break; } }
    if (!R) continue;
    const at = off => R.v ? [R.c + R.sd * off, z] : [x, R.c + R.sd * off];
    const fits = ([nx, nz], r) => !onRoad(nx, nz, 0.25) && !doorBlocked24(nx - r, nx + r, nz - r, nz + r) && !lotHit26plwest(nx - r, nx + r, nz - r, nz + r, 0.1) && !collHit26plwest(nx - r, nx + r, nz - r, nz + r, 0.05) && walkH23(nx, nz) > 0.1;
    let to = null; const half = p.type === 'fence' ? 1.15 : 0.45;
    if (YARD[p.type]) { const c = at(10.15); if (fits(c, half)) to = c; }
    if (!to) { const c = at(7.0); if (fits(c, CURB[p.type] ? 0.35 : half)) to = c; }
    if (!to) continue;
    p.x = p.x0 = to[0]; p.z = p.z0 = to[1]; p.mesh.position.x = to[0]; p.mesh.position.z = to[1];
    if (p.type === 'lamp') p.mesh.rotation.y = R.v ? (R.sd > 0 ? Math.PI : 0) : R.sd * Math.PI / 2;
    M26plwest.fixes++; M26plwest.moved++; }
}
const CONE26plwest = new THREE.ConeGeometry(0.5, 1, 8), ICO26plwest = new THREE.IcosahedronGeometry(0.5, 0), ICO1_26plwest = new THREE.IcosahedronGeometry(0.5, 1), CONE4_26plwest = new THREE.ConeGeometry(0.5, 1, 5);
// the street at x 70 runs into the dome wall at both ends: barricades with a sign, bollards on the east sidewalk ends
function deadEnds26plwest() {
  // the dome wall crosses the road's west corner obliquely just short of its end; the barricade stands across the
  // rest of the road end, inside the wall, with bollards closing the east sidewalk
  for (const sd of [-1, 1]) {
    const zb = sd * 146.35, x0 = 68.9, x1 = 75.4, cx = (x0 + x1) / 2, hw = (x1 - x0) / 2, L = P23();
    if (!IN26plwest(x0, zb, 2) || !IN26plwest(x1, zb, 2)) { M26plwest.notes.push('dead end skipped ' + sd); continue; }
    for (const px of [-hw + 0.1, 0, hw - 0.1]) L.box(0.16, 1.35, 0.16, 0xe8e4dc, px, 0.675, 0).box(0.36, 0.1, 0.36, 0x8a8a90, px, 0.05, 0);
    L.box(hw * 2, 0.46, 0.1, 0xf8f4ec, 0, 1.0, 0.1).box(hw * 2, 0.18, 0.08, 0xe0e0e0, 0, 0.45, 0.1);
    const n = Math.floor(hw * 2 / 1.04); for (let i = 0; i < n; i++) { const x = -hw + 0.3 + i * 1.04 + 0.22; L.box(0.5, 0.36, 0.03, i % 2 ? 0x222226 : 0xf0b820, x, 1.0, 0.165, 0, 0, i % 2 ? 0.5 : -0.5).box(0.46, 0.12, 0.03, i % 2 ? 0xffffff : 0xd83a2a, x, 0.45, 0.155); }
    for (const px of [-hw - 0.1, hw + 0.1]) L.ball(0.12, 0.12, 0.06, 0xffb020, px, 1.42, 0.12);
    L.box(0.12, 1.1, 0.12, 0x7a7a80, 0, 1.75, -0.06);
    put26plwest(L, cx, 0, zb, sd < 0 ? 0 : Math.PI, true);
    sign26plwest(['DEAD END', 'DOME AHEAD • PLEASE DO NOT HONK AT THE GLASS'], 3.2, 1.0, cx, 2.25, zb - sd * 0.02, sd < 0 ? 0 : Math.PI, { bg: '#ffd23a', fg: '#1a1a1a', sub: 0.42 });
    coll26plwest(x0, x1, zb - 0.25, zb + 0.25, { walkOK: true });
    for (const bx of [77.2, 79.6]) { if (!IN26plwest(bx, sd * 146.6, 2)) continue; const B = P23(); B.cyl(0.16, 0.95, 0xe8e4dc, 0, 0.475, 0, 0, 0, 0, true).cyl(0.17, 0.12, 0xe8902a, 0, 0.78, 0, 0, 0, 0, true).cyl(0.2, 0.06, 0x6a6a70, 0, 0.03, 0, 0, 0, 0, true); put26plwest(B, bx, 0.14, sd * 146.6, 0, true); }
    M26plwest.fixes++;
  }
}
// a front door on a facade (local +z points out of the wall), with frame, panels, knob, lamp, hood and steps up to it
function frontDoor26plwest(x, zw, yaw, y0, col, hood, lamp) {
  const L = P23(), sh = tone23(col, 0.72);
  L.box(1.66, 2.82, 0.14, 0xf4efe4, 0, y0 + 1.41, 0.07).box(1.3, 2.6, 0.1, col, 0, y0 + 1.3, 0.17);
  for (const sx of [-1, 1]) { L.box(0.42, 0.95, 0.03, sh, sx * 0.3, y0 + 1.9, 0.235).box(0.42, 0.75, 0.03, sh, sx * 0.3, y0 + 0.7, 0.235); }
  L.ball(0.07, 0.07, 0.07, 0xd8b040, 0.47, y0 + 1.15, 0.27).box(0.06, 0.18, 0.06, 0xc8a038, 0.47, y0 + 1.15, 0.23).box(1.0, 0.12, 0.03, 0xc8a038, 0, y0 + 0.12, 0.235);
  if (lamp) { L.box(0.08, 0.3, 0.12, 0x2a2a30, 1.08, y0 + 2.05, 0.12).box(0.24, 0.36, 0.24, 0x2a2a30, 1.08, y0 + 2.15, 0.3).box(0.17, 0.26, 0.17, 0xffe8a0, 1.08, y0 + 2.15, 0.3); }
  if (hood) { L.box(2.1, 0.12, 0.95, hood, 0, y0 + 3.02, 0.55).box(2.16, 0.1, 0.06, 0xf4efe4, 0, y0 + 2.93, 1.02); for (const sx of [-0.9, 0.9]) L.box(0.08, 0.5, 0.08, 0xf4efe4, sx, y0 + 2.75, 0.4, 0.8, 0, 0); }
  if (y0 > 0.05) { const n = Math.max(1, Math.round(y0 / 0.18)), sh2 = y0 / n; for (let i = 0; i < n; i++) L.box(2.3, sh2 * (i + 1), 0.4, i % 2 ? 0xc0baae : 0xcac4b8, 0, sh2 * (i + 1) / 2, 0.34 + (n - 1 - i) * 0.4); }
  put26plwest(L, x, 0, zw, yaw, true); M26plwest.fixes++;
}
// ---------- 2. landmarks ----------
// Todd's Dome Guard Booth was a plain green box: windows, a door, a counter, a roof sign and light bar, a camera,
// the barrier arm (raised: the gate is open, temporarily), cones and a stool, on a concrete pad
function booth26plwest() {
  const cx = 18, cz = 18, L = P23(), G = 0x2c3a4c, F = 0xe8eedc;
  const win = (w, h, y, face, off) => { // face: 0 north (-z), 1 east (+x), 2 south (+z), 3 west (-x)
    const nx = [0, 1, 0, -1][face], nz = [-1, 0, 1, 0][face], ax = Math.abs(nz), az = Math.abs(nx), px = nx * 2.03 + ax * off, pz = nz * 2.03 + az * off;
    L.box(ax ? w : 0.05, h, az ? w : 0.05, G, px, y, pz);
    for (const s of [-1, 1]) { L.box(ax ? w + 0.2 : 0.09, 0.11, az ? w + 0.2 : 0.09, F, px + nx * 0.02, y + s * (h / 2 + 0.05), pz + nz * 0.02); L.box(ax ? 0.11 : 0.09, h, az ? 0.11 : 0.09, F, px + nx * 0.02 + ax * s * (w / 2 + 0.05), y, pz + nz * 0.02 + az * s * (w / 2 + 0.05)); }
    L.box(ax ? 0.06 : 0.07, h, az ? 0.06 : 0.07, F, px + nx * 0.03, y, pz + nz * 0.03); };
  win(2.7, 1.55, 2.35, 0, 0); win(1.0, 1.3, 2.45, 1, -1.2); win(2.2, 1.3, 2.45, 2, 0); win(1.8, 1.3, 2.45, 3, 0);
  L.box(3.0, 0.08, 0.42, 0xd8d0b8, 0, 1.5, -2.22).box(0.06, 0.3, 0.06, 0x3a5228, -1.2, 1.35, -2.36).box(0.06, 0.3, 0.06, 0x3a5228, 1.2, 1.35, -2.36);
  L.box(0.06, 2.3, 0.98, 0x3a4a30, 2.04, 1.15, 0.6).box(0.07, 0.07, 0.07, 0xd8b040, 2.09, 1.15, 0.25).box(0.04, 2.4, 1.1, 0xe8eedc, 2.02, 1.2, 0.6);
  L.box(4.64, 0.12, 4.64, 0xe8eedc, 0, 3.88, 0).box(4.2, 0.14, 4.2, 0x6a6a62, 0, 0.07, 0);
  L.box(3.3, 0.86, 0.08, 0x2a3a22, 0, 4.98, -1.9); for (const s of [-1.3, 1.3]) L.box(0.08, 0.4, 0.08, 0x2a3a22, s, 4.55, -1.9);
  L.box(1.2, 0.12, 0.32, 0x2a2a30, 0, 4.51, 0.3).box(0.42, 0.18, 0.28, 0xd82a2a, -0.32, 4.66, 0.3).box(0.42, 0.18, 0.28, 0x2a5ad8, 0.32, 4.66, 0.3);
  L.box(0.07, 0.6, 0.07, 0x3a3a40, -2.05, 4.75, -2.05).box(0.2, 0.18, 0.42, 0xe8e8e8, -2.05, 5.05, -2.2, -0.3, 0, 0).box(0.12, 0.12, 0.06, 0x2a2a30, -2.05, 4.98, -2.42);
  put26plwest(L, cx, 0, cz, 0, true);
  sign26plwest(['DOME GUARD', 'POCKET LANTERN SIDE'], 3.1, 0.76, cx, 4.98, cz - 1.95, Math.PI, { bg: '#d8e8c8', fg: '#2a4a1a', sub: 0.55 });
  pad26plwest('paver', 0xc8c2b6, 16.6, 21.4, 10.9, 15.9, 0.05, 2.4);
  // barrier arm, raised
  { const B = P23(); B.box(0.5, 1.05, 0.5, 0xf0c020, 0, 0.525, 0).box(0.56, 0.08, 0.56, 0x2a2a2a, 0, 0.9, 0).box(0.36, 0.36, 0.5, 0x3a3a40, 0, 1.25, 0.12);
    for (let i = 0; i < 8; i++) B.box(0.13, 0.4, 0.13, i % 2 ? 0xffffff : 0xd83a2a, 0, 1.6 + i * 0.4, 0);
    B.box(0.16, 0.16, 0.16, 0xffb020, 0, 4.85, 0); put26plwest(B, 21.0, 0, 15.7, 0, true); coll26plwest(20.7, 21.3, 15.4, 16.0); }
  for (const [px, pz] of [[21.0, 20.9], [21.75, 20.3]]) { const C = P23(); C.box(0.44, 0.05, 0.44, 0x2a2a2a, 0, 0.025, 0).add(CONE26plwest, 0xff7020, [0, 0.4, 0], [0.38, 0.72, 0.38]).add(CONE26plwest, 0xf4f4f4, [0, 0.42, 0], [0.31, 0.16, 0.31]); put26plwest(C, px, 0, pz, 0, false); }
  { const S = P23(); S.cyl(0.22, 0.06, 0x8a5a3a, 0, 0.62, 0); for (let a = 0; a < 3; a++) S.box(0.04, 0.6, 0.04, 0x3a3a40, Math.cos(a * 2.1) * 0.15, 0.3, Math.sin(a * 2.1) * 0.15); put26plwest(S, 20.75, 0, 18.95, 0, false); }
  { const S = P23(); for (const s of [-1, 1]) S.box(0.75, 0.62, 0.04, 0xf8f4e8, 0, 0.55, s * 0.12, -s * 0.22, 0, 0); put26plwest(S, 21.3, 0, 11.9, 0, false);
    sign26plwest(['PAPERS PLEASE', '(PENDING)'], 0.66, 0.48, 21.3, 0.6, 11.9 - 0.17, Math.PI, { bg: '#fff8e0', fg: '#3a5a2a', one: true }); sign26plwest(['PAPERS PLEASE', '(PENDING)'], 0.66, 0.48, 21.3, 0.6, 11.9 + 0.17, 0, { bg: '#fff8e0', fg: '#3a5a2a', one: true }); }
}
// Will & Erin's: the only door faced the back yard. A front door on the street side, steps, a walk to the sidewalk,
// window boxes, the mailbox (all three of them on it), Louie's own house with his name over the door, his bowls,
// his ball and his rope, a yard sign, and a path out the back door to the park
function house26plwest() {
  frontDoor26plwest(115, 25, Math.PI, 0.3, 0x2f6f66, 0x30a898, true);
  pad26plwest('paver', 0xd8cfbe, 114.3, 115.7, 10.85, 23.95, 0.05, 2.4);
  pad26plwest('paver', 0xd8cfbe, 114.3, 115.7, 39.5, 46.8, 0.05, 2.4); pad26plwest('paver', 0xd8cfbe, 115.7, 123.0, 45.4, 46.8, 0.05, 2.4);
  for (const wx of [108.3, 112.8, 117.3, 121.8]) { const W = P23(); W.box(2.1, 0.42, 0.5, 0x7a4a2a, 0, 0.21, 0).box(2.0, 0.06, 0.42, 0x4a3020, 0, 0.42, 0);
    for (let k = 0; k < 6; k++) { W.ball(0.17, 0.15, 0.17, k % 2 ? 0x4a8a30 : 0x3f7a2c, -0.8 + k * 0.32, 0.5, (k % 2) * 0.08 - 0.04, true); W.ball(0.07, 0.07, 0.07, [0xff7090, 0xffd040, 0xc0a8f0, 0xffffff][k % 4], -0.8 + k * 0.32, 0.63, (k % 2) * 0.08 - 0.04, true); }
    put26plwest(W, wx, 0, 24.66, 0, false); }
  { const B = P23(); B.box(0.1, 1.05, 0.1, 0x5a4a3a, 0, 0.525, 0).box(0.36, 0.32, 0.56, 0x30a898, 0, 1.2, 0).add(G23.cyl, 0x30a898, [0, 1.36, 0], [0.36, 0.56, 0.32], [Math.PI / 2, 0, 0]).box(0.04, 0.26, 0.08, 0xd83a2a, 0.2, 1.38, 0.12).box(0.04, 0.08, 0.2, 0xd83a2a, 0.2, 1.5, 0.05);
    put26plwest(B, 112.4, 0, 11.6, 0, true); sign26plwest(['WILL & ERIN', '+ LOUIE'], 0.5, 0.22, 112.4, 1.17, 11.6 - 0.295, Math.PI, { bg: '#f4f0e0', fg: '#1f5f56', one: true, sub: 0.7 }); }
  // Louie's house
  { const D = P23(), cw = 0xf2e6c8, rf = 0x30a898; D.box(1.5, 1.0, 1.6, cw, 0, 0.6, 0).box(1.62, 0.1, 1.72, 0x8a7a60, 0, 0.05, 0);
    for (const s of [-1, 1]) D.box(0.98, 0.07, 1.86, rf, s * 0.4, 1.35, 0, 0, 0, -s * 0.62);
    D.add(new THREE.CylinderGeometry(0.5, 0.5, 1, 3), cw, [0, 1.25, 0], [1.28, 1.56, 0.5], [Math.PI / 2, 0, 0]);
    D.box(0.56, 0.62, 0.05, 0x2a2020, 0, 0.45, -0.81).add(G23.cyl, 0x2a2020, [0, 0.76, -0.81], [0.56, 0.05, 0.56], [Math.PI / 2, 0, 0]).box(0.1, 0.1, 0.05, 0x30a898, -0.45, 0.9, -0.82).box(1.75, 0.08, 0.08, 0xf4efe4, 0, 1.06, -0.85);
    put26plwest(D, 104.4, 0, 20.4, 0, true); sign26plwest(['LOUIE'], 0.7, 0.2, 104.4, 1.2, 20.4 - 0.87, Math.PI, { bg: '#fff4dc', fg: '#7a4a1a', one: true }); coll26plwest(103.55, 105.25, 19.5, 21.3); }
  { const T = P23(); T.cyl(0.17, 0.08, 0xb8bcc4, 0, 0.04, 0).cyl(0.13, 0.03, 0x8a5a2a, 0, 0.08, 0).cyl(0.17, 0.08, 0xb8bcc4, 0.42, 0.04, 0).cyl(0.13, 0.03, 0x6ab0e8, 0.42, 0.08, 0);
    T.ball(0.12, 0.12, 0.12, 0xd83a2a, 3.4, 0.12, 1.2).cyl(0.03, 0.42, 0x4aa0d8, 2.6, 0.05, 2.0, 0, 0, Math.PI / 2).ball(0.06, 0.06, 0.06, 0xf0e8d8, 2.38, 0.06, 2.0).ball(0.06, 0.06, 0.06, 0xf0e8d8, 2.82, 0.06, 2.0);
    put26plwest(T, 105.5, 0, 18.9, 0, false); }
  { const S = P23(); S.box(0.05, 0.75, 0.05, 0x6a5a4a, -0.35, 0.37, 0).box(0.05, 0.75, 0.05, 0x6a5a4a, 0.35, 0.37, 0); put26plwest(S, 102.6, 0, 12.4, 0, false);
    sign26plwest(['LOUIE LIVES HERE', 'HE WILL LICK YOU'], 1.0, 0.46, 102.6, 0.92, 12.4, Math.PI, { bg: '#fff4dc', fg: '#2f6f66', sub: 0.7 }); }
}
// Sunkeep, the Great Lantern: a smooth 26 m cylinder with a ball on top. Now a stone plinth with steps, an arched door
// on the street side, stone bands and slit windows, a corbel and gallery rail under the lantern, a gold cage around
// the light with a finial, floodlights at the foot, and a paved plaza with benches, a plaque and a walk to the main drag
function sunkeep26plwest() {
  const cx = 120, cz = -42, L = P23(), ST = 0xc4bba8, ST2 = 0xb0a894, GD = 0xd8b040;
  L.cyl(5.75, 0.62, ST2, 0, 0.31, 0).cyl(6.05, 0.14, 0x9a9282, 0, 0.07, 0);
  for (const y of [6.5, 13, 19.5]) L.cyl(5.17, 0.42, ST, 0, y, 0);
  L.cyl(5.45, 0.5, ST, 0, 25.75, 0).cyl(5.3, 0.4, ST2, 0, 25.3, 0);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + 0.26, y = 9.5 + (i % 3) * 6.5, x = Math.sin(a) * 5.0, z = Math.cos(a) * 5.0; if (Math.abs(a - Math.PI * 2) < 0.5 || a < 0.5) continue;
    L.box(0.55, 1.5, 0.3, 0x2a2a35, x, y, z, 0, a, 0).box(0.85, 0.14, 0.42, ST2, Math.sin(a) * 5.08, y - 0.82, Math.cos(a) * 5.08, 0, a, 0).add(G23.cyl, 0x2a2a35, [x, y + 0.75, z], [0.55, 0.3, 0.55], [0, a + Math.PI / 2, Math.PI / 2]); }
  // the door on the south face, up two steps onto the plinth
  L.box(2.7, 3.3, 0.5, ST2, 0, 0.62 + 1.65, 4.92).add(G23.cyl, ST2, [0, 3.92, 4.92], [2.7, 0.5, 2.7], [Math.PI / 2, 0, 0]);
  L.box(2.0, 2.9, 0.4, 0x5a3a22, 0, 0.62 + 1.45, 5.06).add(G23.cyl, 0x5a3a22, [0, 3.52, 5.06], [2.0, 0.4, 2.0], [Math.PI / 2, 0, 0]);
  for (const sx of [-0.5, 0.5]) for (const sy of [1.2, 2.2, 3.0]) L.ball(0.06, 0.06, 0.04, 0x2a2a2a, sx, sy, 5.28, true);
  L.box(0.06, 2.8, 0.05, 0x3a2414, 0, 2.05, 5.27).ball(0.08, 0.08, 0.08, GD, 0.55, 1.95, 5.3);
  for (const sx of [-1.75, 1.75]) L.box(0.12, 0.36, 0.14, 0x2a2a30, sx, 3.1, 5.25).box(0.28, 0.42, 0.28, 0x2a2a30, sx, 3.3, 5.42).box(0.2, 0.32, 0.2, 0xffd060, sx, 3.3, 5.42);
  L.box(3.2, 0.32, 0.55, ST2, 0, 0.16, 6.05).box(3.2, 0.16, 0.5, 0xa8a090, 0, 0.08, 6.55);
  // gallery and lantern cage
  for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, b = (i + 0.5) / 20 * Math.PI * 2; L.box(0.1, 0.9, 0.1, 0x3a3a40, Math.sin(a) * 5.85, 27.65, Math.cos(a) * 5.85).box(1.9, 0.08, 0.1, 0x3a3a40, Math.sin(b) * 5.82, 28.1, Math.cos(b) * 5.82, 0, b, 0); }
  L.cyl(2.5, 0.5, GD, 0, 27.45, 0).cyl(2.9, 0.16, 0xb08838, 0, 27.25, 0);
  const lc = 30.5; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; for (let k = 0; k < 5; k++) { const tm = -0.7 + k * 0.4, R = 3.98, len = 2 * R * Math.sin(0.2) + 0.08;
      L.box(0.12, len, 0.12, GD, Math.sin(a) * Math.cos(tm) * R, lc + Math.sin(tm) * R, Math.cos(a) * Math.cos(tm) * R, 0, a - Math.PI / 2, tm); } }
  for (const tm of [-0.5, 0.5]) for (let i = 0; i < 16; i++) { const b = (i + 0.5) / 16 * Math.PI * 2, rr = Math.cos(tm) * 3.99; L.box(2 * rr * Math.sin(Math.PI / 16) + 0.06, 0.1, 0.1, GD, Math.sin(b) * rr, lc + Math.sin(tm) * 3.99, Math.cos(b) * rr, 0, b, 0); }
  L.add(CONE26plwest, GD, [0, 35.0, 0], [1.1, 1.2, 1.1]).ball(0.3, 0.3, 0.3, 0xffe080, 0, 35.85, 0).cyl(1.6, 0.18, GD, 0, 34.35, 0);
  for (const a of [0.8, 2.35, 3.9, 5.45]) L.box(0.5, 0.36, 0.42, 0x2a2a30, Math.sin(a) * 6.35, 0.2, Math.cos(a) * 6.35, -0.5, a, 0).box(0.36, 0.26, 0.05, 0xfff4c0, Math.sin(a) * 6.55, 0.28, Math.cos(a) * 6.55, -0.5, a, 0);
  put26plwest(L, cx, 0, cz, 0, true);
  // collision: the plinth (an octagon from the old square plus a cross)
  // the old 10 m square stuck out past the round tower at the corners (an invisible wall on the diagonals): an octagon
  for (let i = COLL.length - 1; i >= 0; i--) { const c = COLL[i]; if (Math.abs(c.x0 - (cx - 5)) < 0.01 && Math.abs(c.x1 - (cx + 5)) < 0.01 && Math.abs(c.z0 - (cz - 5)) < 0.01 && Math.abs(c.z1 - (cz + 5)) < 0.01) { COLL.splice(i, 1); M26plwest.fixes++; } }
  COLL.push({ x0: cx - 5.9, x1: cx + 5.9, z0: cz - 2.4, z1: cz + 2.4 }, { x0: cx - 2.4, x1: cx + 2.4, z0: cz - 5.9, z1: cz + 6.1 }, { x0: cx - 4.3, x1: cx + 4.3, z0: cz - 4.3, z1: cz + 4.3 }); M26plwest.coll += 3;
  // the plaza and the walk to the main drag
  disc26plwest('paver', 0xd8cfbe, cx, cz, 10.5, 0.04, 2.4);
  pad26plwest('paver', 0xd8cfbe, cx - 1.3, cx + 1.3, -31.9, -10.85, 0.05, 2.4);
  { const R = P23(); for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, b = (i + 0.5) / 40 * Math.PI * 2; if (Math.abs(Math.sin(b)) < 0.14 && Math.cos(b) > 0) continue; R.box(1.66, 0.1, 0.26, 0xa8a090, Math.sin(b) * 10.55, 0.09, Math.cos(b) * 10.55, 0, b, 0); } put26plwest(R, cx, 0, cz, 0, false); }
  for (const a of [0.78, 2.36, 3.93, 5.5]) { const bx = cx + Math.sin(a) * 8.6, bz = cz + Math.cos(a) * 8.6; if (!free26plwest(bx - 1.1, bx + 1.1, bz - 1.1, bz + 1.1, { kc: true, paved: false, edge: 2 })) { M26plwest.notes.push('plaza bench skipped'); continue; }
    put26plwest(bench26plwest(), bx, gy26plwest(bx, bz) + 0.04, bz, a + Math.PI, true); coll26plwest(bx - 0.75, bx + 0.75, bz - 0.75, bz + 0.75); M26plwest.benches++; }
  { const P = P23(); P.box(0.7, 1.0, 0.5, ST2, 0, 0.5, 0).box(0.9, 0.12, 0.7, ST, 0, 1.04, 0).box(0.82, 0.5, 0.06, 0x8a6a28, 0, 1.36, 0.2); put26plwest(P, 123.6, 0.04, -29.6, 0, true);
    sign26plwest(['SUNKEEP • THE GREAT LANTERN', 'KEEP THE LIGHT. CALL THE LIGHT.'], 0.74, 0.42, 123.6, 1.4, -29.6 + 0.245, 0, { bg: '#3a2a10', fg: '#ffd040', one: true, sub: 0.75 }); coll26plwest(123.2, 124.0, -29.9, -29.3); }
  for (const lx of [118.0, 122.0]) { const P = P23(); P.cyl(0.08, 2.6, 0x2a2a30, 0, 1.3, 0, 0, 0, 0, true).cyl(0.2, 0.2, 0x2a2a30, 0, 0.1, 0, 0, 0, 0, true).ball(0.24, 0.24, 0.24, 0xffe8a0, 0, 2.78, 0).cyl(0.16, 0.08, 0x2a2a30, 0, 3.02, 0, 0, 0, 0, true); put26plwest(P, lx, 0.04, -12.6, 0, true); }
}
function bench26plwest() { const B = P23(); B.box(2.0, 0.08, 0.5, 0x8a6a48, 0, 0.5, 0.02).box(2.0, 0.42, 0.06, 0x8a6a48, 0, 0.83, 0.27, -0.12, 0, 0);
  for (const s of [-0.85, 0.85]) B.box(0.08, 0.5, 0.5, 0x2a2a30, s, 0.25, 0.02).box(0.08, 0.6, 0.06, 0x2a2a30, s, 0.8, 0.28, -0.12, 0, 0); return B; }
// Pappy's Porch was a bare deck in front of a house whose only door faced the back. Now the porch has a roof on
// posts, a rail with a gap for the steps, two rocking chairs and a table with a loaf on it, a hanging sign, a
// front door onto the porch, a walk to Hearthside St, a mailbox, and a clothesline out back
function pappy26plwest() {
  const W = 0xf2ede0, Y0 = 0.6, RT = 3.35;
  frontDoor26plwest(117.65, 142, Math.PI, Y0, 0x5a6a48, null, false);
  const L = P23();
  for (const px of [115.25, 119.6, 124.75]) L.box(0.2, RT - Y0, 0.2, W, px, Y0 + (RT - Y0) / 2, 139.72).box(0.3, 0.12, 0.3, W, px, Y0 + 0.06, 139.72);
  L.box(10.3, 0.22, 0.22, W, 120, RT - 0.11, 139.72).box(10.6, 0.14, 3.1, 0x7a6048, 120, RT + 0.12, 140.95, -0.1, 0, 0).box(10.7, 0.18, 0.08, W, 120, RT + 0.05, 139.42);
  // rails: front (gap 116.6..118.7 for the steps) and both sides
  for (const [a, b] of [[115.35, 116.6], [118.7, 124.65]]) { const c = (a + b) / 2, l = b - a; L.box(l, 0.08, 0.1, W, c, Y0 + 0.88, 139.72).box(l, 0.06, 0.06, W, c, Y0 + 0.18, 139.72); for (let x = a + 0.15; x < b; x += 0.3) L.box(0.05, 0.7, 0.05, W, x, Y0 + 0.53, 139.72); }
  for (const sx of [115.25, 124.75]) { L.box(0.1, 0.08, 2.2, W, sx, Y0 + 0.88, 140.85).box(0.06, 0.06, 2.2, W, sx, Y0 + 0.18, 140.85); for (let z = 139.95; z < 141.95; z += 0.3) L.box(0.05, 0.7, 0.05, W, sx, Y0 + 0.53, z); }
  for (const sx of [116.62, 118.68]) L.box(0.14, 1.05, 0.14, W, sx, Y0 + 0.52, 139.72).box(0.2, 0.08, 0.2, W, sx, Y0 + 1.08, 139.72);
  // steps down to the walk
  for (let i = 0; i < 3; i++) L.box(2.0, Y0 - i * 0.2, 0.36, i % 2 ? 0x8a6c4c : 0x947656, 117.65, (Y0 - i * 0.2) / 2, 139.32 - i * 0.36);
  put26plwest(L, 0, 0, 0, 0, true);
  // rocking chairs and the bread table
  const chair = () => { const C = P23(), wd = 0x8a5a34; C.box(0.62, 0.06, 0.55, wd, 0, 0.46, 0).box(0.62, 0.7, 0.06, wd, 0, 0.86, 0.27, -0.15, 0, 0);
    for (const s of [-0.3, 0.3]) { C.box(0.05, 0.05, 0.6, wd, s, 0.66, 0.0).box(0.05, 0.42, 0.05, wd, s, 0.25, -0.22).box(0.05, 0.42, 0.05, wd, s, 0.25, 0.22).add(G23.cyl, wd, [s, 0.04, 0], [0.9, 0.04, 0.9], [0, 0, Math.PI / 2]); }
    C.box(0.5, 0.06, 0.45, 0xc84838, 0, 0.5, 0); return C; };
  put26plwest(chair(), 121.3, Y0, 140.75, Math.PI + 0.25, false); put26plwest(chair(), 123.6, Y0, 140.75, Math.PI - 0.2, false);
  { const T = P23(); T.cyl(0.32, 0.05, 0x8a5a34, 0, 0.58, 0).cyl(0.04, 0.56, 0x6a4a2a, 0, 0.28, 0).cyl(0.2, 0.03, 0x6a4a2a, 0, 0.015, 0).ball(0.2, 0.09, 0.11, 0xc8904a, 0, 0.66, 0).box(0.03, 0.02, 0.18, 0xe8c890, -0.06, 0.73, 0).box(0.03, 0.02, 0.18, 0xe8c890, 0.06, 0.73, 0).cyl(0.06, 0.12, 0xf4f4f4, 0.18, 0.66, 0.1);
    put26plwest(T, 122.45, Y0, 140.55, 0, false); }
  { const H = P23(); for (const sx of [-0.6, 0.6]) H.box(0.03, 0.34, 0.03, 0x2a2a2a, sx, RT - 0.39, 0); put26plwest(H, 121.6, 0, 139.72, 0, false);
    sign26plwest(["PAPPY'S PORCH", 'BREAD. HOME.'], 1.5, 0.42, 121.6, RT - 0.78, 139.72, Math.PI, { bg: '#f2ead8', fg: '#5a4028', sub: 0.6 }); }
  coll26plwest(115.15, 116.65, 139.55, 139.9, { walkOK: true }); coll26plwest(118.65, 124.85, 139.55, 139.9, { walkOK: true });
  pad26plwest('paver', 0xd8cfbe, 116.95, 118.35, 120.85, 138.2, 0.05, 2.4);
  { const B = P23(); B.box(0.1, 1.05, 0.1, 0x5a4a3a, 0, 0.525, 0).box(0.36, 0.32, 0.56, 0x7a6048, 0, 1.2, 0).add(G23.cyl, 0x7a6048, [0, 1.36, 0], [0.36, 0.56, 0.32], [Math.PI / 2, 0, 0]).box(0.04, 0.26, 0.08, 0xd83a2a, 0.2, 1.38, 0.12);
    put26plwest(B, 120.3, gy26plwest(120.3, 121.6), 121.6, 0, true); sign26plwest(['PAPPY'], 0.46, 0.18, 120.3, gy26plwest(120.3, 121.6) + 1.17, 121.6 - 0.295, Math.PI, { bg: '#f2ead8', fg: '#5a4028', one: true }); }
  // clothesline behind the house
  { const x = 128.6, z0 = 156.5, z1 = 163.5; if (free26plwest(x - 0.3, x + 0.3, z0 - 0.3, z1 + 0.3, { kc: false })) { const C = P23(), y0 = gmin26plwest(x, x, z0, z1);
      for (const z of [z0, z1]) C.box(0.1, 2.4 + gy26plwest(x, z) - y0, 0.1, 0x8a8a8a, 0, (2.4 + gy26plwest(x, z) - y0) / 2, z - z0).box(0.9, 0.07, 0.07, 0x8a8a8a, 0, 2.3 + gy26plwest(x, z) - y0, z - z0);
      const ya = gy26plwest(x, z0) - y0, yb = gy26plwest(x, z1) - y0, len = z1 - z0;
      for (const sx of [-0.4, 0.4]) { C.box(0.02, 0.02, len, 0xf0f0f0, sx, 2.28 + (ya + yb) / 2, len / 2, Math.atan2(ya - yb, len), 0, 0); }
      const cl = [0xd8e8f8, 0xc84838, 0xf4f0e0, 0x4a7ab8, 0xf0c040, 0xf4f0e0];
      for (let i = 0; i < 6; i++) { const zz = 0.9 + i * 1.0, sx = i % 2 ? 0.4 : -0.4, yy = 2.28 + ya + (yb - ya) * zz / len; if (i % 3 === 1) C.box(0.04, 0.55, 0.42, cl[i], sx, yy - 0.3, zz).box(0.04, 0.14, 0.62, cl[i], sx, yy - 0.06, zz); else C.box(0.04, 0.7, 0.3, cl[i], sx, yy - 0.36, zz); }
      put26plwest(C, x, y0, z0, 0, false); } else M26plwest.notes.push('clothesline skipped'); }
}

// ---------- 3. houses, streets, lawns ----------
// downspouts on the corners of the houses, an AC unit and a pair of bins at the side where there is room
function houses26plwest() {
  const v = new THREE.Vector3();
  for (const g of doorList24()) {
    const e = g.matrixWorld.elements, gx = e[12], gz = e[14]; if (!IN26plwest(gx, gz, 0)) continue;
    const cc = COLL.find(c => gx > c.x0 && gx < c.x1 && gz > c.z0 && gz < c.z1 && c.x1 - c.x0 < 30 && c.z1 - c.z0 < 30); if (!cc) continue;
    const sw = Math.abs(Math.sin(g.rotation.y)) > 0.5, w = sw ? cc.z1 - cc.z0 : cc.x1 - cc.x0, d = sw ? cc.x1 - cc.x0 : cc.z1 - cc.z0;
    const wall = g.children.find(m => m.isMesh && m.geometry && m.geometry.type === 'BoxGeometry' && Math.abs(m.scale.x - w) < 0.8 && Math.abs(m.scale.z - d) < 0.8 && m.scale.y > 2.5);
    if (!wall) { M26plwest.notes.push('house wall not found ' + gx.toFixed(0) + ',' + gz.toFixed(0)); continue; }
    const h = wall.position.y + wall.scale.y / 2; if (w > 26 || d > 26 || h > 14) continue;
    const yaw = g.rotation.y, L = P23(), C = 0xd8d8d0;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const lx = sx * (w / 2 - 0.12), lz = sz * (d / 2 + 0.09); v.set(lx, 0, lz).applyMatrix4(g.matrixWorld); if (!IN26plwest(v.x, v.z, 0.5)) continue; const gy = gy26plwest(v.x, v.z);
      L.box(0.12, h - 0.15 - gy, 0.12, C, lx, gy + (h - 0.15 - gy) / 2, lz).box(0.12, 0.12, 0.4, C, lx, gy + 0.12, lz + sz * 0.14) }
    put26plwest(L, gx, 0, gz, yaw, false);
    // AC and bins on one side wall
    let done = false;
    for (const sx of [1, -1]) { if (done) break; const lx = sx * (w / 2 + 0.55), lz = -d / 4; v.set(lx, 0, lz).applyMatrix4(g.matrixWorld); const ax = v.x, az = v.z;
      if (!free26plwest(ax - 0.45, ax + 0.45, az - 0.45, az + 0.45, { collPad: 0, lots: true, kc: false })) continue;
      const A = P23(), gy = gy26plwest(ax, az); A.box(0.8, 0.12, 0.8, 0x9a9a92, 0, gy + 0.06, 0).box(0.7, 0.62, 0.7, 0xc8ccc8, 0, gy + 0.43, 0).cyl(0.26, 0.03, 0x3a3a3a, 0, gy + 0.75, 0).box(0.06, 0.5, 0.6, 0x8a8e8a, 0.36, gy + 0.43, 0);
      put26plwest(A, ax, 0, az, yaw, false); done = true;
      v.set(sx * (w / 2 + 0.55), 0, d / 4).applyMatrix4(g.matrixWorld); const bx = v.x, bz = v.z;
      if (free26plwest(bx - 0.75, bx + 0.75, bz - 0.45, bz + 0.45, { collPad: 0, lots: true, kc: false })) { const B = P23(), gb = gy26plwest(bx, bz);
        for (const [o, c] of [[-0.36, 0x3a6a3a], [0.36, 0x3a4a6a]]) B.box(0.6, 0.95, 0.66, c, 0, gb + 0.5, o).box(0.66, 0.08, 0.72, tone23(c, 0.8), 0, gb + 1.0, o).box(0.08, 0.08, 0.4, 0x2a2a2a, 0.34, gb + 0.92, o);
        put26plwest(B, bx, 0, bz, yaw, false); } }
    M26plwest.houses++;
  }
}
// street furniture: benches and bins at the back of the sidewalk (with collision), drains in the gutter,
// cracks in the sidewalk, puddles at the road edge, weeds along the sidewalk edges, name signs at the corners
function street26plwest() {
  const segs = []; for (const r of ROADS) { const v = r[0] === r[2]; if (!v && r[1] !== r[3]) continue; segs.push({ v, c: v ? r[0] : r[1], t0: v ? Math.min(r[1], r[3]) : Math.min(r[0], r[2]), t1: v ? Math.max(r[1], r[3]) : Math.max(r[0], r[2]) }); }
  const at = (s, t, off) => s.v ? [s.c + off, t] : [t, s.c + off];
  const near = (x, z, r) => PROPS.some(p => Math.hypot(p.x - x, p.z - z) < r);
  const det = P23(), D0 = [0, 0, 0]; let nb = 0;
  for (const s of segs) {
    if (!s.v && !(s.c > -205 && s.c < 205)) continue;
    for (let t = Math.ceil(s.t0 / 2) * 2 + 1; t < s.t1; t += 2) {
      const r = rnd26plwest();
      for (const sd of [-1, 1]) {
        // drains in the gutter every ~30 m
        if ((t + 1000) % 30 === 1 && sd > 0) { const [x, z] = at(s, t, sd * 5.55); if (A26plwest(x, z) && IN26plwest(x, z, 2) && onRoad(x, z, 0) && !onRoad(x, z, -0.6)) { const G = P23(); G.box(s.v ? 0.5 : 0.95, 0.012, s.v ? 0.95 : 0.5, 0x2a2a2c, 0, 0.104, 0); for (let k = -2; k <= 2; k += 1) G.box(s.v ? 0.36 : 0.05, 0.014, s.v ? 0.05 : 0.36, 0x101012, s.v ? 0 : k * 0.12, 0.106, s.v ? k * 0.12 : 0); put26plwest(G, x, 0, z, 0, false); } }
        // puddles at the road edge now and then
        if (r < 0.05) { const [x, z] = at(s, t, sd * 4.6); if (IN26plwest(x, z, 2.5) && onRoad(x, z, -1)) { const P = P23(); P.add(G23.cyl, 0x5a6a78, [0, 0.104, 0], [1.6 + rnd26plwest(), 0.006, 1.0 + rnd26plwest() * 0.6]).add(G23.cyl, 0x7a8a98, [0.2, 0.106, 0.1], [0.6, 0.004, 0.4]); put26plwest(P, x, 0, z, rnd26plwest() * 3, false); } }
        // cracks in the sidewalk
        if (r > 0.9) { const [x, z] = at(s, t, sd * (7.0 + rnd26plwest() * 3.2)); if (IN26plwest(x, z, 2) && walkH23(x, z) > 0.1 && !near(x, z, 1)) { const P = P23(), a = rnd26plwest() * 3; P.box(0.9, 0.006, 0.035, 0x6a665e, 0, 0.144, 0, 0, a, 0).box(0.5, 0.006, 0.03, 0x6a665e, 0.35, 0.144, 0.15, 0, a + 0.7, 0); put26plwest(P, x, 0, z, 0, false); } }
        // weeds along the back edge of the sidewalk
        if (r > 0.55 && r < 0.66) { const [x, z] = at(s, t, sd * 10.95); if (IN26plwest(x, z, 2) && !onRoad(x, z, 4.6) && !doorBlocked24(x - 0.3, x + 0.3, z - 0.3, z + 0.3) && !pavedHit26plwest(x - 0.3, x + 0.3, z - 0.3, z + 0.3, 0.2) && !collHit26plwest(x - 0.3, x + 0.3, z - 0.3, z + 0.3, 0.1)) { const P = P23(), gy = gy26plwest(x, z);
          for (let k = 0; k < 3; k++) P.add(CONE4_26plwest, k % 2 ? 0x5a8a34 : 0x4a7a2c, [(k - 1) * 0.12, gy + 0.14, (k % 2) * 0.1], [0.12, 0.3 + (k % 3) * 0.08, 0.12], [0, 0, (k - 1) * 0.25]); put26plwest(P, x, 0, z, 0, false); } }
      }
      // benches with a bin, every ~38 m on alternating sides
      if ((t + 1000) % 38 === 1) { const sd = (t / 38 | 0) % 2 ? 1 : -1;
        for (const side of [sd, -sd]) { const off = side * 11.7, [x, z] = at(s, t, off), bw = s.v ? [0.4, 1.1] : [1.1, 0.4];
          if (!free26plwest(x - bw[0] - 0.3, x + bw[0] + 0.3, z - bw[1] - 0.3, z + bw[1] + 0.3, { collPad: 0.6, road: 0.05 }) || !free26plwest(x - bw[0] - 1.2, x + bw[0] + 1.2, z - bw[1] - 1.2, z + bw[1] + 1.2, { collPad: 0.6, road: -2, walk: true }) || near(x, z, 3)) continue;
          const yaw = s.v ? (side > 0 ? Math.PI / 2 : -Math.PI / 2) : (side > 0 ? 0 : Math.PI), gy = gmax26plwest(x - 1, x + 1, z - 1, z + 1);
          const B = bench26plwest(); B.box(2.3, 0.08, 0.9, 0xb8b2a6, 0, -0.03, 0.05); put26plwest(B, x, gy, z, yaw, true);
          coll26plwest(x - bw[0] - 0.05, x + bw[0] + 0.05, z - bw[1] - 0.05, z + bw[1] + 0.05);
          const [bx, bz] = s.v ? [x, z + 1.6] : [x + 1.6, z]; const T = P23(); T.cyl(0.3, 0.85, 0x3a5a3a, 0, 0.425, 0).cyl(0.33, 0.08, 0x2a3a2a, 0, 0.86, 0).cyl(0.18, 0.05, 0x1a1a1a, 0, 0.9, 0); put26plwest(T, bx, gy26plwest(bx, bz), bz, 0, true);
          nb++; M26plwest.benches++; break; } }
    }
  }
  // corner signs on the two streets that have names already (the Main Drag, Hearthside St)
  for (const [cx, cz, name] of [[70, 0, 'THE MAIN DRAG'], [170, 0, 'THE MAIN DRAG'], [70, 110, 'HEARTHSIDE ST'], [170, 110, 'HEARTHSIDE ST']]) {
    let placed = false;
    for (const [ox, oz] of [[7.1, 7.1], [-7.1, 7.1], [7.1, -7.1], [-7.1, -7.1]]) { const x = cx + ox, z = cz + oz;
      if (placed || !IN26plwest(x, z, 2) || onRoad(x, z, 0.3) || near(x, z, 1.5) || collHit26plwest(x - 0.2, x + 0.2, z - 0.2, z + 0.2, 0.2) || doorBlocked24(x - 0.2, x + 0.2, z - 0.2, z + 0.2)) continue;
      const P = P23(); P.cyl(0.06, 3.1, 0x5a6a5a, 0, 1.55, 0, 0, 0, 0, true).cyl(0.14, 0.12, 0x4a5a4a, 0, 0.06, 0, 0, 0, 0, true).ball(0.08, 0.08, 0.08, 0x4a5a4a, 0, 3.15, 0, true).box(2.2, 0.36, 0.05, 0x2f6a4a, 0, 2.85, 0);
      put26plwest(P, x, 0.14, z, 0, false); sign26plwest([name], 2.12, 0.3, x, 0.14 + 2.85, z, 0, { bg: '#2f6a4a', fg: '#ffffff', bd: '#ffffff' }); placed = true; }
  }
}
// the bare lawns: shrubs, wildflower clumps, a few rocks and some trees (trees get a trunk-sized collision circle)
function scatter26plwest() {
  const near = (x, z, r) => PROPS.some(p => Math.hypot(p.x - x, p.z - z) < r) || (typeof TREES20 !== 'undefined' && TREES20.some(t => Math.hypot(t[0] - x, t[1] - z) < r + 1.5));
  const ok = (x, z, r, pad) => free26plwest(x - r, x + r, z - r, z + r, { edge: 2.5, road: 0.6, collPad: pad ?? 0.6 }) && !near(x, z, r + 1) && Math.abs(gy26plwest(x, z) - gy26plwest(x + r, z + r)) < 0.5;
  const pts = [];
  const spaced = (x, z, d) => pts.every(([a, b]) => Math.hypot(a - x, b - z) > d);
  let tries = 0, trees = 0, shrubs = 0, flowers = 0, rocks = 0;
  while (tries++ < 9000 && (trees < 16 || shrubs < 90 || flowers < 80 || rocks < 30)) {
    const x = 16 + rnd26plwest() * 158, z = -198 + rnd26plwest() * 396, k = rnd26plwest();
    if (!A26plwest(x, z)) continue; const gy = gy26plwest(x, z);
    if (k < 0.12 && trees < 16) { if (!ok(x, z, 2.4, 1.0) || !spaced(x, z, 9)) continue;
      const T = P23(), s = 0.85 + rnd26plwest() * 0.4, c = [0x3f7a2c, 0x4a8a30, 0x356a28][trees % 3];
      T.cyl(0.24 * s, 2.6 * s, 0x6a4a2a, 0, 1.3 * s, 0, 0, 0, 0, true).add(ICO1_26plwest, c, [0, 3.4 * s, 0], [3.4 * s, 2.8 * s, 3.4 * s]).add(ICO1_26plwest, tone23(c, 1.12), [0.5 * s, 4.4 * s, 0.3 * s], [2.2 * s, 1.9 * s, 2.2 * s], [0, rnd26plwest() * 3, 0]);
      put26plwest(T, x, gy - 0.05, z, rnd26plwest() * 6, false); CIRC.push({ x, z, r: 0.45 }); pts.push([x, z]); trees++; M26plwest.trees++; continue; }
    if (k < 0.45 && shrubs < 90) { if (!ok(x, z, 0.9) || !spaced(x, z, 3)) continue;
      const S = P23(), n = 1 + (rnd26plwest() * 3 | 0), c = [0x4a7a2c, 0x3f6e2a, 0x5a8a34][shrubs % 3];
      for (let i = 0; i < n; i++) { const a = rnd26plwest() * 6.3, r = i ? 0.55 : 0, sc = 0.8 + rnd26plwest() * 0.6; S.add(ICO26plwest, i % 2 ? tone23(c, 1.1) : c, [Math.cos(a) * r, 0.36 * sc, Math.sin(a) * r], [1.3 * sc, 0.95 * sc, 1.3 * sc]); }
      put26plwest(S, x, gy - 0.05, z, 0, false); pts.push([x, z]); shrubs++; M26plwest.scatter++; continue; }
    if (k < 0.85 && flowers < 80) { if (!ok(x, z, 0.6, 0.2) || !spaced(x, z, 2)) continue;
      const F = P23(), c = [0xff7090, 0xffd040, 0xc0a8f0, 0xffffff, 0xff9040][flowers % 5];
      F.add(ICO26plwest, 0x4a8a30, [0, 0.1, 0], [0.8, 0.22, 0.7]);
      for (let i = 0; i < 4; i++) { const a = i * 1.7 + rnd26plwest(), r = 0.12 + rnd26plwest() * 0.22; F.add(CONE4_26plwest, c, [Math.cos(a) * r, 0.25, Math.sin(a) * r], [0.17, -0.12, 0.17]); }
      put26plwest(F, x, gy, z, 0, false); pts.push([x, z]); flowers++; M26plwest.scatter++; continue; }
    if (rocks < 30) { if (!ok(x, z, 0.6, 0.3) || !spaced(x, z, 4)) continue;
      const R = P23(), s = 0.4 + rnd26plwest() * 0.5; R.add(ICO26plwest, 0x8a8478, [0, 0.12 * s, 0], [1.1 * s, 0.6 * s, 0.9 * s], [0, rnd26plwest() * 3, 0.2]); if (rnd26plwest() < 0.5) R.add(ICO26plwest, 0x9a9488, [0.45 * s, 0.05, 0.2 * s], [0.5 * s, 0.3 * s, 0.45 * s]);
      put26plwest(R, x, gy - 0.04, z, 0, false); pts.push([x, z]); rocks++; M26plwest.scatter++; }
  }
  M26plwest.notes.push('scatter trees ' + trees + ' shrubs ' + shrubs + ' flowers ' + flowers + ' rocks ' + rocks);
}

// ---------- build ----------
function build26plwest() {
  const t0 = performance.now();
  const step = (name, fn) => { const t = performance.now(); M26plwest.cur = name; try { fn(); } catch (e) { err26plwest(e); M26plwest.notes.push('step failed: ' + name); } M26plwest.steps[name] = Math.round(performance.now() - t); };
  step('kc', kc26plwest);
  step('rim', fixRim26plwest); step('billboards', fixBillboards26plwest); step('pickets', fixPickets26plwest); step('props', fixProps26plwest); step('deadEnds', deadEnds26plwest);
  step('booth', booth26plwest); step('house', house26plwest); step('sunkeep', sunkeep26plwest); step('pappy', pappy26plwest);
  step('houses', houses26plwest); step('street', street26plwest); step('scatter', scatter26plwest);
  step('flush', flush26plwest);
  M26plwest.ms = Math.round(performance.now() - t0);
}
const _bc26plwest = buildCollectibles; buildCollectibles = function () { const r = _bc26plwest.apply(this, arguments); try { build26plwest(); } catch (e) { M26plwest.err++; M26plwest.firstErr = M26plwest.firstErr || String(e && e.stack || e).slice(0, 300); } return r; };
window.__oj26plwest = { M26plwest, KC26plwest, B26plwest, build26plwest, A26plwest, why: why26plwest, free: free26plwest };
