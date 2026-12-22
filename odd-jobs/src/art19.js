// ===== art19.js (pass 19): a real overhaul of how the world looks, after the owner said it still looked cheap. =====
// Rounds 9 to 12 drew brick, siding and shingles inside the shader, which is subtle at best and lost entirely if the shader
// falls back. This pass paints real textures on canvases (brick, clapboard siding, stucco, shingles, asphalt, paving slabs,
// grass, dirt, roof gravel) and puts them on the surfaces with proper world-scale UVs, using the stock toon material, so it
// does not depend on any custom shader code. Houses get real gable roofs with overhanging eaves, fascia boards, a ridge cap
// and siding-clad gable ends; flat-roofed blocks get a cornice, a parapet with coping and a gravel deck; the ground, roads
// and sidewalks get painted surfaces; the boxy cars get rounded, extruded bodies with wheel arches and a glass cabin.
// No new content: same buildings, same places, same cars, same colours (the colours now tint the textures).
const ART19 = { walls: 0, gables: 0, flats: 0, roads: 0, walks: 0, curbs: 0, ground: 0, cars: 0, err: 0, tex: {}, mats: 0 };
let s19 = 7719; const r19 = () => { s19 = (s19 * 16807) % 2147483647; return (s19 - 1) / 2147483646; };
function paint19(name, size, fn) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
  try { fn(g, size); } catch (e) { ART19.err++; }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  ART19.tex[name] = t; return t;
}
// grey dots that wrap around the tile edges, so the texture repeats with no seams
function speck19(g, S, n, lo, hi, a0, a1, sz) {
  for (let i = 0; i < n; i++) {
    const v = (lo + r19() * (hi - lo)) | 0, a = a0 + r19() * (a1 - a0), x = r19() * S, y = r19() * S, s = sz * (0.5 + r19());
    g.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',' + a.toFixed(2) + ')';
    for (const dx of [0, -S]) for (const dy of [0, -S]) if (x + dx + s > 0 && y + dy + s > 0) g.fillRect(x + dx, y + dy, s, s);
  }
}
const grey19 = (v, a) => 'rgba(' + (v | 0) + ',' + (v | 0) + ',' + (v | 0) + ',' + (a === undefined ? 1 : a) + ')';
const TEX19 = {
  // 16 courses of staggered bricks; bright mortar so the wall colour reads as the brick colour
  brick: paint19('brick', 512, (g, S) => {
    g.fillStyle = '#f2eee8'; g.fillRect(0, 0, S, S); const bh = 32, bw = 64;
    for (let r = 0; r < 16; r++) for (let k = -1; k < 9; k++) {
      const x = k * bw + (r % 2 ? bw / 2 : 0), y = r * bh, v = 196 + r19() * 44;
      g.fillStyle = 'rgb(' + (v | 0) + ',' + ((v - 8) | 0) + ',' + ((v - 14) | 0) + ')'; g.fillRect(x + 3, y + 3, bw - 6, bh - 6);
      g.fillStyle = grey19(255, 0.22); g.fillRect(x + 3, y + 3, bw - 6, 4);
      g.fillStyle = grey19(0, 0.1); g.fillRect(x + 3, y + bh - 8, bw - 6, 5);
    }
    speck19(g, S, 900, 70, 150, 0.05, 0.16, 3);
  }),
  // eight clapboard boards: light face fading down to a dark drip edge, faint grain
  siding: paint19('siding', 512, (g, S) => {
    for (let r = 0; r < 8; r++) {
      const y = r * 64, gr = g.createLinearGradient(0, y, 0, y + 64);
      gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.75, '#ebe7e2'); gr.addColorStop(0.93, '#c9c3bc'); gr.addColorStop(1, '#8e8780');
      g.fillStyle = gr; g.fillRect(0, y, S, 64);
      for (let k = 0; k < 6; k++) { g.fillStyle = grey19(150, 0.08 + r19() * 0.06); g.fillRect(0, y + 8 + r19() * 44, S, 1.5); }
    }
    speck19(g, S, 400, 120, 200, 0.04, 0.1, 2);
  }),
  stucco: paint19('stucco', 512, (g, S) => {
    g.fillStyle = '#f2efea'; g.fillRect(0, 0, S, S);
    speck19(g, S, 5200, 150, 255, 0.06, 0.18, 4); speck19(g, S, 500, 90, 150, 0.05, 0.12, 7); speck19(g, S, 60, 200, 230, 0.12, 0.2, 40);
  }),
  // overlapping shingle rows with rounded bottoms and a shadow under each row
  shingle: paint19('shingle', 512, (g, S) => {
    g.fillStyle = '#5c5652'; g.fillRect(0, 0, S, S); const rh = 51.2, sw = 51.2;
    for (let r = 0; r < 10; r++) for (let k = -1; k < 11; k++) {
      const x = k * sw + (r % 2 ? sw / 2 : 0), y = r * rh, v = 186 + r19() * 64;
      g.fillStyle = grey19(v); g.beginPath(); g.moveTo(x + 2, y); g.lineTo(x + sw - 2, y); g.lineTo(x + sw - 2, y + rh - 12);
      g.quadraticCurveTo(x + sw / 2, y + rh + 4, x + 2, y + rh - 12); g.closePath(); g.fill();
      g.fillStyle = grey19(0, 0.14); g.fillRect(x + 2, y + rh - 18, sw - 4, 6); g.fillStyle = grey19(255, 0.16); g.fillRect(x + 2, y, sw - 4, 3);
    }
    speck19(g, S, 900, 60, 200, 0.06, 0.16, 2);
  }),
  asphalt: paint19('asphalt', 512, (g, S) => {
    g.fillStyle = '#d0d0d0'; g.fillRect(0, 0, S, S);
    speck19(g, S, 9000, 120, 255, 0.12, 0.35, 3); speck19(g, S, 30, 150, 170, 0.18, 0.3, 70);
    g.strokeStyle = grey19(70, 0.55); g.lineWidth = 2;
    for (let k = 0; k < 4; k++) { let x = r19() * S, y = r19() * S; g.beginPath(); g.moveTo(x, y); for (let i = 0; i < 8; i++) { x += (r19() - 0.5) * 50; y += r19() * 26; g.lineTo(x, y); } g.stroke(); }
  }),
  // square paving slabs with dark joints (sidewalks)
  paver: paint19('paver', 512, (g, S) => {
    g.fillStyle = '#efede8'; g.fillRect(0, 0, S, S); speck19(g, S, 2600, 150, 245, 0.06, 0.16, 3);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = grey19(232 + r19() * 23, 0.35); g.fillRect(i * 128 + 4, j * 128 + 4, 120, 120); }
    g.fillStyle = grey19(120, 0.75); for (let i = 0; i < 4; i++) { g.fillRect(i * 128, 0, 4, S); g.fillRect(0, i * 128, S, 4); }
    g.fillStyle = grey19(255, 0.5); for (let i = 0; i < 4; i++) { g.fillRect(i * 128 + 4, 0, 2, S); g.fillRect(0, i * 128 + 4, S, 2); }
  }),
  // short blades of grass in light and dark strokes, plus darker clumps
  grass: paint19('grass', 512, (g, S) => {
    g.fillStyle = '#d6d6d0'; g.fillRect(0, 0, S, S); speck19(g, S, 40, 150, 185, 0.12, 0.22, 60);
    g.lineWidth = 2;
    for (let i = 0; i < 7000; i++) {
      const v = 150 + r19() * 105, x = r19() * S, y = r19() * S, h = 5 + r19() * 9;
      g.strokeStyle = 'rgba(' + (v | 0) + ',' + (v | 0) + ',' + ((v - 25) | 0) + ',0.7)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r19() - 0.5) * 5, y - h); g.stroke();
    }
  }),
  dirt: paint19('dirt', 512, (g, S) => {
    g.fillStyle = '#e6e0d6'; g.fillRect(0, 0, S, S); speck19(g, S, 6000, 140, 255, 0.08, 0.22, 3); speck19(g, S, 40, 170, 200, 0.12, 0.22, 50);
    for (let i = 0; i < 160; i++) { const v = 150 + r19() * 90, x = r19() * S, y = r19() * S, rr = 2 + r19() * 4; g.fillStyle = grey19(v, 0.6); g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.fill(); }
  }),
  tar: paint19('tar', 256, (g, S) => { g.fillStyle = '#c8c6c2'; g.fillRect(0, 0, S, S); speck19(g, S, 5000, 100, 255, 0.15, 0.4, 2); }),
};
const MAT19 = {};
function mat19(color, kind) {
  const k = kind + ':' + color; if (MAT19[k]) return MAT19[k];
  ART19.mats++; return (MAT19[k] = new THREE.MeshToonMaterial({ color, map: TEX19[kind], gradientMap: TOON_RAMP }));
}
// unit box whose UVs are already scaled to the box's real size, so the texture keeps its size on every face.
// rot swaps u and v on the top and bottom faces (roof panels: shingle rows run along the ridge)
const UVB19 = new Map();
function uvBox19(sx, sy, sz, ts, rot) {
  const key = sx.toFixed(2) + '|' + sy.toFixed(2) + '|' + sz.toFixed(2) + '|' + ts + (rot ? 'r' : '');
  let g = UVB19.get(key); if (g) return g;
  g = new THREE.BoxGeometry(1, 1, 1); const uv = g.attributes.uv, dims = [[sz, sy], [sz, sy], [sx, sz], [sx, sz], [sx, sy], [sx, sy]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) {
    const j = f * 4 + i; let u = uv.getX(j) * dims[f][0] / ts, v = uv.getY(j) * dims[f][1] / ts;
    if (rot && (f === 2 || f === 3)) { const t = u; u = v; v = t; }
    uv.setXY(j, u, v);
  }
  UVB19.set(key, g); return g;
}
function skin19(m, kind, ts, color, rot) {
  if (!m || !m.isMesh) return m; const s = m.scale;
  m.geometry = uvBox19(Math.abs(s.x), Math.abs(s.y), Math.abs(s.z), ts, rot); m.material = mat19(color, kind); return m;
}
function tbox19(w, h, d, color, kind, ts, x, y, z, parent, rot) { const m = box(w, h, d, color, x, y, z, parent); return skin19(m, kind, ts, color, rot); }
const hash19 = (x, z) => { const v = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return v - Math.floor(v); };
const tint19 = (c, k) => { const r = Math.min(255, ((c >> 16) & 255) * k) | 0, g = Math.min(255, ((c >> 8) & 255) * k) | 0, b = Math.min(255, (c & 255) * k) | 0; return (r << 16) | (g << 8) | b; };
const mix19 = (a, b, k) => { const f = (c, s) => (c >> s) & 255; return (Math.round(f(a, 16) * (1 - k) + f(b, 16) * k) << 16) | (Math.round(f(a, 8) * (1 - k) + f(b, 8) * k) << 8) | Math.round(f(a, 0) * (1 - k) + f(b, 0) * k); };
const near19 = (a, b, e) => Math.abs(a - b) < (e || 0.02);
// ---------------- buildings ----------------
function wallKind19(x, z, o) {
  if (o.pitched) return ['siding', 2.6];
  const k = hash19(x, z), mb = inDome(x, z);
  return (mb ? k < 0.55 : k < 0.4) ? ['brick', 2.6] : ['stucco', 3.2];
}
function gable19(g, w, d, h, wall, roof, wk) {
  const along = w >= d, span = along ? d : w, len = along ? w : d, ov = 0.65;
  const rh = Math.min(3.6, span * 0.36), t = rh / (span / 2), ang = Math.atan(t), a = span / 2 + ov, L = len + 1.1;
  const R = new THREE.Group(); R.position.y = h; if (along) R.rotation.y = Math.PI / 2; g.add(R);
  const eY = -ov * t, sl = Math.hypot(a, rh - eY);
  for (const s of [-1, 1]) {
    const p = tbox19(sl + 0.12, 0.24, L, roof, 'shingle', 1.9, s * a / 2, (eY + rh) / 2 + 0.12 / Math.cos(ang), 0, R, true);
    p.rotation.z = -s * ang;
    const f = box(0.16, 0.34, L + 0.05, 0xf4efe4, s * (a + 0.02), eY - 0.08, 0, R); f.userData.noOutline = true; // fascia board
  }
  tbox19(0.42, 0.28, L + 0.1, tint19(roof, 0.7), 'shingle', 1.2, 0, rh + 0.16, 0, R); // ridge cap
  // gable ends: siding-clad triangles closing the roof
  const sh = new THREE.Shape(); sh.moveTo(-span / 2, 0); sh.lineTo(span / 2, 0); sh.lineTo(0, rh); sh.lineTo(-span / 2, 0);
  const tg = new THREE.ShapeGeometry(sh); const uv = tg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / wk[1], uv.getY(i) / wk[1]);
  for (const s of [-1, 1]) { const m = new THREE.Mesh(tg, mat19(wall, wk[0])); m.position.z = s * (len / 2 + 0.01); if (s < 0) m.rotation.y = Math.PI; m.castShadow = m.receiveShadow = true; m.userData.noOutline = true; R.add(m);
    const vent = box(0.9, 0.9, 0.12, 0xf4efe4, 0, rh * 0.42, s * (len / 2 + 0.06), R); vent.userData.noOutline = true; }
  ART19.gables++; return { along, span, rh };
}
function flat19(g, w, d, h, wall, roof, wk, r) {
  // the old 0.8 m slab becomes a slim cornice band; a parapet with coping and a gravel deck sit on top
  r.scale.set(w + 0.5, 0.42, d + 0.5); r.position.y = h + 0.21; skin19(r, 'stucco', 2, tint19(wall, 1.16));
  tbox19(w - 0.3, 0.3, d - 0.3, mix19(roof, 0xa29e96, 0.55), 'tar', 2.5, 0, h + 0.45, 0, g);
  const pt = 0.34, ph = 0.8, py = h + 0.42 + ph / 2, cop = tint19(wall, 1.24);
  for (const s of [-1, 1]) {
    tbox19(w + 0.1, ph, pt, wall, wk[0], wk[1], 0, py, s * (d / 2 - pt / 2 + 0.05), g);
    tbox19(pt, ph, d + 0.1 - 2 * pt, wall, wk[0], wk[1], s * (w / 2 - pt / 2 + 0.05), py, 0, g);
    const c1 = box(w + 0.3, 0.14, pt + 0.2, cop, 0, h + 0.42 + ph + 0.07, s * (d / 2 - pt / 2 + 0.05), g); c1.userData.noOutline = true;
    const c2 = box(pt + 0.2, 0.14, d + 0.3, cop, s * (w / 2 - pt / 2 + 0.05), h + 0.42 + ph + 0.07, 0, g); c2.userData.noOutline = true;
  }
  ART19.flats++;
}
function dress19(g, x, z, w, d, h, wall, roof, o) {
  if (typeof wall !== 'number') return;
  const wm = g.children[0]; if (!(wm && wm.isMesh && near19(wm.scale.y, h, 0.01) && near19(wm.scale.x, w, 0.01))) return;
  const wk = wallKind19(x, z, o); skin19(wm, wk[0], wk[1], wall); ART19.walls++;
  const r = g.children[1], kids = g.children.slice(2);
  for (const c of kids) {
    if (!c.isMesh || c.userData.isOutline) continue; const s = c.scale;
    if (near19(s.y, 0.7) && near19(c.position.y, 0.35) && near19(s.x, w + 0.3, 0.05)) skin19(c, 'stucco', 1.6, c.material.color.getHex()); // plinth
    else if (near19(s.x, 0.45) && near19(s.z, 0.45) && near19(s.y, h, 0.05)) skin19(c, 'stucco', 1.6, c.material.color.getHex()); // corner trims
  }
  if (o.pitched && r && r.isMesh) {
    g.remove(r); const G = gable19(g, w, d, h, wall, typeof roof === 'number' ? roof : 0x8a4a3a, wk);
    for (const c of kids) { // move the chimney so it rises out of the new roof
      if (!c.isMesh || !near19(c.scale.x, 1) || !near19(c.scale.y, 2.4) || !near19(c.scale.z, 1)) continue;
      const off = Math.abs(G.along ? c.position.z : c.position.x), top = h + G.rh * Math.max(0, 1 - off / (G.span / 2)) + 1.3, bot = h + 0.3;
      c.scale.y = Math.max(1.2, top - bot); c.position.y = (top + bot) / 2; skin19(c, 'brick', 1.4, 0x9a5444);
    }
  } else if (r && r.isMesh && near19(r.scale.y, 0.8)) {
    flat19(g, w, d, h, wall, typeof roof === 'number' ? roof : 0x5a5a62, wk, r);
    for (const c of kids) { // rooftop units stand on the new deck
      if (!c.isMesh) continue;
      if (near19(c.scale.y, 1.1) && near19(c.scale.x, 2)) c.position.y = h + 0.6 + 0.55;
      else if (near19(c.scale.y, 1.4) && near19(c.scale.x, 0.7)) c.position.y = h + 0.6 + 0.7;
    }
  }
}
{
  const _bld = building;
  building = function (x, z, w, d, h, wall, roof, o = {}) {
    const g = _bld(x, z, w, d, h, wall, roof, o);
    try { dress19(g, x, z, w, d, h, wall, roof, o); } catch (e) { ART19.err++; if (!ART19.firstErr) ART19.firstErr = String(e && e.stack || e).slice(0, 300); }
    return g;
  };
}
// ---------------- ground, roads, sidewalks ----------------
function scaleUv19(geo, kx, ky) { const g = geo.clone(), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * kx, uv.getY(i) * ky); return g; }
function mergeGeos19(list) {
  let n = 0; const parts = list.map(g => { const q = g.index ? g.toNonIndexed() : g; n += q.attributes.position.count; return q; });
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2); let o = 0;
  for (const q of parts) { const c = q.attributes.position.count; pos.set(q.attributes.position.array, o * 3); nor.set(q.attributes.normal.array, o * 3); uv.set(q.attributes.uv.array, o * 2); o += c; q.dispose(); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.computeBoundingSphere(); return geo;
}
// one instanced batch of slabs becomes one textured mesh, each slab with UVs at its real size
function unInstance19(im, kind, ts, color) {
  const m4 = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), list = [];
  for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, m4); m4.decompose(p, q, s); const g = uvBox19(Math.abs(s.x), Math.abs(s.y), Math.abs(s.z), ts).clone(); g.applyMatrix4(m4); list.push(g); }
  if (!list.length) return null;
  const mesh = new THREE.Mesh(mergeGeos19(list), mat19(color, kind)); mesh.receiveShadow = true; mesh.castShadow = false; mesh.userData.noOutline = true; mesh.userData.noMerge = true; mesh.userData.art19 = kind;
  im.parent.add(mesh); im.parent.remove(im); return mesh;
}
function ground19() {
  const rm = M(0x3a3d44);
  for (const o of world.children.slice()) {
    if (!o.isMesh || o.isInstancedMesh) continue;
    if (o.material === rm && near19(o.scale.y, 0.1)) { skin19(o, 'asphalt', 7, 0x5a5d66); ART19.roads++; continue; }
    const pg = o.geometry && o.geometry.parameters;
    if (o.geometry.type === 'PlaneGeometry' && pg && pg.width === 760) { o.geometry = scaleUv19(o.geometry, 760 / 7, 560 / 7); o.material = mat19(0x7ab352, 'grass'); ART19.ground++; }
    else if (o.geometry.type === 'PlaneGeometry' && pg && pg.width === 340 && pg.height === 560) { o.geometry = scaleUv19(o.geometry, 340 / 7, 560 / 7); o.material = mat19(0xc6b682, 'dirt'); ART19.ground++; }
    else if (o.geometry.type === 'CircleGeometry' && pg && pg.radius === DR) { o.geometry = scaleUv19(o.geometry, DR * 2 / 7, DR * 2 / 7); o.material = mat19(0x96bd60, 'grass'); ART19.ground++; }
  }
  for (const o of scene.children) { const pg = o.geometry && o.geometry.parameters; if (o.isMesh && o.geometry.type === 'PlaneGeometry' && pg && pg.width === 3000) { o.geometry = scaleUv19(o.geometry, 3000 / 10, 3000 / 10); o.material = mat19(0x74a84e, 'grass'); ART19.ground++; } }
  // sidewalks and curbs: the two instanced batches pass 12 made (same count; the walk slabs are 0.14 high, curbs 0.18)
  const m4 = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), found = [];
  world.traverse(o => { if (o.isInstancedMesh && o.count && o.count === P12.walks && o.geometry === geoBox) found.push(o); });
  for (const im of found) {
    im.getMatrixAt(0, m4); m4.decompose(p, q, s);
    if (near19(s.y, 0.14) && !ART19.walks) { if (unInstance19(im, 'paver', 4.6, 0xdcd5c6)) ART19.walks = im.count; }
    else if (near19(s.y, 0.18) && !ART19.curbs) { if (unInstance19(im, 'stucco', 1.2, 0xb8b2a8)) ART19.curbs = im.count; }
  }
}
{ const _bw = buildWorld; buildWorld = function () { const r = _bw.apply(this, arguments); try { ground19(); } catch (e) { ART19.err++; if (!ART19.firstErr) ART19.firstErr = String(e && e.stack || e).slice(0, 300); } return r; }; }
// ---------------- cars: rounded extruded bodies ----------------
function sideGeo19(shape, width, bevel) {
  const depth = Math.max(0.01, width - 2 * bevel);
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 10 });
  geo.translate(0, 0, -depth / 2); geo.rotateY(-Math.PI / 2); geo.computeVertexNormals(); return geo;
}
const CARGEO19 = {};
function carGeo19(kind) {
  if (CARGEO19[kind]) return CARGEO19[kind]; let s, c = null;
  if (kind === 'sedan') {
    const y0 = 0.5; s = new THREE.Shape(); s.moveTo(-2.06, y0); s.lineTo(-2.03, y0); s.absarc(-1.35, y0, 0.68, Math.PI, 0, true); s.lineTo(0.67, y0); s.absarc(1.35, y0, 0.68, Math.PI, 0, true);
    s.lineTo(2.1, y0); s.quadraticCurveTo(2.24, 0.92, 2.12, 1.24); s.lineTo(1.0, 1.46); s.lineTo(-1.7, 1.5); s.quadraticCurveTo(-2.08, 1.5, -2.08, 1.18); s.lineTo(-2.06, y0);
    c = new THREE.Shape(); c.moveTo(-1.62, 1.4); c.lineTo(0.98, 1.4); c.quadraticCurveTo(0.6, 2.02, 0.32, 2.3); c.lineTo(-1.22, 2.31); c.quadraticCurveTo(-1.56, 2.22, -1.62, 1.4);
    CARGEO19[kind] = { body: sideGeo19(s, 2.1, 0.13), cabin: sideGeo19(c, 1.8, 0.08) };
  } else if (kind === 'van') {
    const y0 = 0.6; s = new THREE.Shape(); s.moveTo(-2.8, y0); s.lineTo(-2.42, y0); s.absarc(-1.7, y0, 0.72, Math.PI, 0, true); s.lineTo(0.98, y0); s.absarc(1.7, y0, 0.72, Math.PI, 0, true);
    s.lineTo(2.78, y0); s.quadraticCurveTo(2.86, 1.0, 2.8, 1.5); s.lineTo(2.8, 2.5); s.quadraticCurveTo(2.8, 2.8, 2.5, 2.8); s.lineTo(-2.5, 2.8); s.quadraticCurveTo(-2.8, 2.8, -2.8, 2.5); s.lineTo(-2.8, y0);
    CARGEO19[kind] = { body: sideGeo19(s, 2.3, 0.14) };
  } else { // yukon / tow: lower body, the cab box stays
    const y0 = 0.55; s = new THREE.Shape(); s.moveTo(-2.5, y0); s.lineTo(-2.42, y0); s.absarc(-1.7, y0, 0.72, Math.PI, 0, true); s.lineTo(0.98, y0); s.absarc(1.7, y0, 0.72, Math.PI, 0, true);
    s.lineTo(2.46, y0); s.quadraticCurveTo(2.6, 1.2, 2.44, 1.85); s.lineTo(-2.3, 1.85); s.quadraticCurveTo(-2.52, 1.85, -2.52, 1.6); s.lineTo(-2.5, y0);
    CARGEO19[kind] = { body: sideGeo19(s, 2.3, 0.14) };
  }
  return CARGEO19[kind];
}
function reshapeCar19(g, otype) {
  const type = (VEH[otype] && VEH[otype].mesh) || otype, body = g.userData.body; if (!body) return;
  const kind = (type === 'hatch' || type === 'cruiser' || type === 'traffic') ? 'sedan' : type === 'van' ? 'van' : (type === 'yukon' || type === 'tow') ? 'truck' : null; if (!kind) return;
  const geo = carGeo19(kind), b0 = body.children[0]; if (!b0 || !b0.isMesh) return;
  b0.geometry = geo.body; b0.scale.set(1, 1, 1); b0.position.set(0, 0, 0); b0.rotation.set(0, 0, 0);
  if (geo.cabin) { const c1 = body.children[1]; if (c1 && c1.isMesh && near19(c1.scale.x, 1.8) && near19(c1.scale.z, 2.2)) { c1.geometry = geo.cabin; c1.scale.set(1, 1, 1); c1.position.set(0, 0, 0); c1.rotation.set(0, 0, 0); } }
  if (kind === 'sedan') g.traverse(o => { if (o.isMesh && near19(o.scale.x, 1.86) && near19(o.scale.z, 2.0) && near19(o.position.y, 2.36)) { o.scale.set(1.62, 0.1, 1.5); o.position.y = 2.33; o.position.z = -0.45; } });
  ART19.cars++;
}
{
  const _bcm = buildCarMesh;
  buildCarMesh = function (otype, color) {
    const g = _bcm(otype, color);
    try { reshapeCar19(g, otype); } catch (e) { ART19.err++; if (!ART19.firstErr) ART19.firstErr = String(e && e.stack || e).slice(0, 300); }
    return g;
  };
}
// ---------------- finish: a soft vignette frames the picture ----------------
{
  try {
    const st = document.createElement('style');
    st.textContent = '#vig19{position:fixed;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 46%,rgba(0,0,0,0) 60%,rgba(28,14,40,.32) 100%)}';
    document.head.appendChild(st); const v = document.createElement('div'); v.id = 'vig19'; if (canvas.after) canvas.after(v); else document.body.appendChild(v);
  } catch (e) { ART19.err++; }
}
window.__oj19 = { ART19, TEX19, MAT19, uvBox19, carGeo19 };
