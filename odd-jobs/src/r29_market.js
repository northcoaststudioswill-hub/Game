// ===== r29_market.js (round 25, market agent): Lamp Market and The Dog Park =====
// Two outdoor places, built after the terrain (hooked on buildCollectibles), each already merged into a few meshes:
//  1. Lamp Market, centre (-5,-27), 30 x 26, by the gate road: arch with the sign, six stalls with awnings, strings of
//     lamps that glow at night (they share LAMP_MAT, which the game's day/night already drives; no lights), stallholders
//     and browsing locals (vignette people, so they bark, get knocked over and are hidden far away like the others).
//     Each stall opens the game's own #panel as a small shop. Nine items, all with a real effect:
//     gifts (bag for giftTake29market), a fritter that repairs the car, a pepper that makes you run faster, two roof
//     lamps for the car (cosmetic, saved), a lucky washer that takes 40% off the next fine, dog treats (longer fetch round).
//  2. The Dog Park, centre (300,-49), fence 283..319 x -57.5..-35.5 on the sloped ground (everything sits on gH21): low
//     fence with two 6.4 m gates (a van fits), benches, water bowls, tunnel, hoops, ramp, ball bin, three dogs that wander and react,
//     two owners. Louie visits when no mission runs and the player is far from both his home and the park.
//     Fetch: ACT at the ball bin starts a timed round; hold ACT to charge (the stick / WASD turns you to aim), let go to
//     throw; a dog brings it back; longer throws score more; over the fence scores nothing.
// Save: S.r29market only (made lazily). Shared hooks: giftTake29market(), giftCount29market(), fineCut29market(amount).
const M29market = { err: 0, firstErr: '', built: 0, tris: { market: 0, dog: 0 }, draws: { market: 0, dog: 0 }, coll: 0, circ: 0, people: 0, dogs: 0,
  buys: 0, rounds: 0, throws: 0, catches: 0, lost: 0, charmUsed: 0, louieHops: 0, lampFits: 0, restocks: 0, notes: [] };
function err29market(where, e) { M29market.err++; if (!M29market.firstErr) M29market.firstErr = where + ': ' + String(e && e.stack || e).slice(0, 400); }

// ---------- saved state ----------
const ITEMS29market = {
  candle: { name: 'Apology Candle', price: 10, max: 3, gift: 10, desc: 'A gift. Smells like "my bad." Burns for one grudge.' },
  shade: { name: 'Second-Best Lampshade', price: 35, max: 1, gift: 35, desc: 'A gift. The best one is not for sale. This one barely was.' },
  jam: { name: 'Jar of Jam?', price: 18, max: 2, gift: 18, desc: 'A gift. The question mark is on the label. It is load-bearing.' },
  pepper: { name: 'Lantern Pepper', price: 8, max: 3, desc: 'Eat it and run. You will want to. 45 seconds of faster feet.' },
  fritter: { name: 'Fender Fritter', price: 15, max: 3, desc: 'Rub it on the dent. Fixes 25% of your car. Do not eat it. Fine, eat half.' },
  rooflamp: { name: 'Roof Lamp', price: 60, lamp: 1, desc: 'A lamp for the top of your car. Does nothing. Glows at night. Looks correct.' },
  roofred: { name: 'Paper Lantern (Roof)', price: 90, lamp: 1, desc: 'Red, round, strapped on with hope. Purely for looks.' },
  washer: { name: 'Lucky Bent Washer', price: 20, max: 2, desc: 'Takes 40% off your next fine. Nobody knows why. Do not straighten it.' },
  treats: { name: 'Bag of Good Boys', price: 6, max: 4, desc: 'Dog treats. 10 more seconds in your next fetch round at the Dog Park.' },
};
const GIFTS29market = ['shade', 'jam', 'candle']; // best first
// stalls: local +z is the front (the side customers stand on)
const STALLS29market = [
  { id: 'candles', name: 'SORRY CANDLES', x: -16.5, z: -21, yaw: Math.PI / 2, a: 0xc8503a, b: 0xf4ead8, items: ['candle', 'shade'], who: 'CANDLE SELLER', pitch: '"Every candle is an apology. Some are also for the smell."', lines: ['Apology candles! Say it with wax!', 'Buy two. You know what you did.'] },
  { id: 'jam', name: 'JAM? JAM.', x: -16.5, z: -30.5, yaw: Math.PI / 2, a: 0x8a3a8a, b: 0xf4ead8, items: ['jam', 'pepper'], who: 'JAM SELLER', pitch: '"It is jam. I am almost sure."', lines: ['Jam! Probably!', "It's a spread. That's all I can legally say."] },
  { id: 'fry', name: 'FRIED THINGS', x: -12, z: -37, yaw: 0, a: 0xe0a020, b: 0xf4ead8, items: ['fritter'], who: 'FRY COOK', pitch: '"If it fits in the fryer, it is food. If it does not, it is a fritter."', lines: ['Fritters! Hot! Structural!', "No, I don't know what's in it. It's fried. That's what's in it."] },
  { id: 'lamps', name: 'LAMPS, MOSTLY', x: -4, z: -37, yaw: 0, a: 0x2f7fc0, b: 0xffe9a0, items: ['rooflamp', 'roofred'], who: 'LAMP SELLER', pitch: '"Lamp Market. I sell lamps. People still ask."', lines: ['Lamps! At the Lamp Market! Who knew!', 'It glows at night. In the day it just sits there, like the rest of us.'] },
  { id: 'luck', name: 'LUCK (USED)', x: 4, z: -37, yaw: 0, a: 0x3a8a5a, b: 0xf4ead8, items: ['washer'], who: 'LUCK SELLER', pitch: '"All luck is pre-owned. Some of it worked once."', lines: ['Used luck! Barely scratched!', 'No refunds. That would be bad luck. For me.'] },
  { id: 'treats', name: 'GOOD BOY SUPPLY', x: 6.5, z: -20.5, yaw: -Math.PI / 2, a: 0xd87a30, b: 0xfff0d8, items: ['treats'], who: 'TREAT SELLER', pitch: '"For dogs. I cannot stop you. But for dogs."', lines: ['Treats! For dogs! I check!', 'The park is east. The dogs know you have these.'] },
];
function st29market() {
  const D = S.r29market = S.r29market || {};
  if (!D.stock) D.stock = {}; if (!D.gifts) D.gifts = {}; if (!Array.isArray(D.lamps)) D.lamps = [];
  for (const id in ITEMS29market) { const it = ITEMS29market[id]; if (it.max && typeof D.stock[id] !== 'number') D.stock[id] = it.max; }
  for (const id of GIFTS29market) if (typeof D.gifts[id] !== 'number') D.gifts[id] = 0;
  D.lamp = typeof D.lamp === 'string' ? D.lamp : ''; D.charms = D.charms | 0; D.treats = D.treats | 0; D.best = D.best | 0; D.rounds = D.rounds | 0; D.day = D.day | 0;
  D.boost = +D.boost > 0 ? +D.boost : 0; D.bought = D.bought | 0;
  return D;
}
// ---------- shared hooks ----------
function giftCount29market() { try { const g = st29market().gifts; let n = 0; for (const id of GIFTS29market) n += g[id] | 0; return n; } catch (e) { err29market('giftCount', e); return 0; } }
// takes one gift out of the bag (the best one first, or the one asked for) and returns { name, value, id }; null when the bag is empty
function giftTake29market(want) {
  try { const D = st29market(), g = D.gifts;
    for (const id of (want && ITEMS29market[want] && ITEMS29market[want].gift ? [want] : GIFTS29market)) if (g[id] > 0) { g[id]--; save(); const it = ITEMS29market[id]; return { name: it.name, value: it.gift, id }; }
  } catch (e) { err29market('giftTake', e); }
  return null;
}
// a lucky washer takes 40% off one fine: returns what is left to pay (and uses up the washer)
function fineCut29market(amount) {
  try { const D = st29market(); amount = +amount || 0; if (D.charms > 0 && amount > 0) { const back = Math.ceil(amount * 0.4); D.charms--; M29market.charmUsed++; M29market.lastCut = back; return amount - back; } } catch (e) { err29market('fineCut', e); }
  return amount;
}

// ---------- geometry: parts are written straight into a few world-space lists, one mesh per material ----------
const GEO29market = { box: new THREE.BoxGeometry(1, 1, 1), cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 7), ico: new THREE.IcosahedronGeometry(0.5, 0), oct: new THREE.OctahedronGeometry(0.5, 0), sph: new THREE.SphereGeometry(0.5, 7, 5), ring: new THREE.TorusGeometry(0.5, 0.055, 5, 12), cone: new THREE.ConeGeometry(0.5, 1, 7) };
const T29market = { m: new THREE.Matrix4(), l: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), p: new THREE.Vector3(), s: new THREE.Vector3(), a: new THREE.Vector3(), b: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0), c: new THREE.Color(), o: { x: 0, z: 0 } };
const LAMPB29market = new THREE.MeshLambertMaterial({ color: 0xff6a4a, emissive: 0xff4020, emissiveIntensity: 0.25 }); // red paper lanterns (brightness follows LAMP_MAT)
function Bld29market() { const B = { solid: [], thin: [], la: [], lb: [], signs: [], base: new THREE.Matrix4(), ox: 0, oy: 0, oz: 0, yaw: 0 };
  B.at = (x, y, z, yaw) => { B.ox = x; B.oy = y; B.oz = z; B.yaw = yaw || 0; B.base.compose(T29market.p.set(x, y, z), T29market.q.setFromEuler(T29market.e.set(0, B.yaw, 0)), T29market.s.set(1, 1, 1)); return B; };
  return B; }
function part29market(B, ch, geo, col, px, py, pz, sx, sy, sz, rx, ry, rz, quat) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone(), t = T29market;
  if (quat) t.q.copy(quat); else t.q.setFromEuler(t.e.set(rx || 0, ry || 0, rz || 0));
  t.l.compose(t.p.set(px, py, pz), t.q, t.s.set(sx, sy, sz)); t.m.multiplyMatrices(B.base, t.l); g.applyMatrix4(t.m);
  const n = g.attributes.position.count, cc = new Float32Array(n * 3); t.c.set(col); for (let i = 0; i < n; i++) { cc[i * 3] = t.c.r; cc[i * 3 + 1] = t.c.g; cc[i * 3 + 2] = t.c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(cc, 3)); if (g.attributes.uv) g.deleteAttribute('uv'); B[ch].push(g);
}
const box29market = (B, w, h, d, col, x, y, z, rx, ry, rz) => part29market(B, 'solid', GEO29market.box, col, x, y, z, w, h, d, rx, ry, rz);
const cyl29market = (B, r, h, col, x, y, z, rx, ry, rz) => part29market(B, 'solid', GEO29market.cyl, col, x, y, z, r * 2, h, r * 2, rx, ry, rz);
const ball29market = (B, rx, ry, rz, col, x, y, z) => part29market(B, 'solid', GEO29market.sph, col, x, y, z, rx * 2, ry * 2, rz * 2);
const bulb29market = (B, red, r, x, y, z) => part29market(B, red ? 'lb' : 'la', GEO29market.oct, 0xffffff, x, y, z, r * 2, r * 2.3, r * 2);
// a thin bar between two local points
function beam29market(B, x0, y0, z0, x1, y1, z1, th, col, ch) {
  const t = T29market; t.a.set(x1 - x0, y1 - y0, z1 - z0); const len = t.a.length(); if (len < 1e-4) return; t.a.multiplyScalar(1 / len); t.q.setFromUnitVectors(t.up, t.a);
  part29market(B, ch || 'thin', GEO29market.box, col, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, th, len, th, 0, 0, 0, t.q);
}
// a sagging string of lamps between two local points
function string29market(B, x0, y0, z0, x1, y1, z1, n, sag, redEvery) {
  let lx = x0, ly = y0, lz = z0;
  for (let i = 1; i <= n + 1; i++) { const u = i / (n + 1), x = lerp(x0, x1, u), y = lerp(y0, y1, u) - 4 * sag * u * (1 - u), z = lerp(z0, z1, u);
    beam29market(B, lx, ly, lz, x, y, z, 0.03, 0x2a2a2e); if (i <= n) bulb29market(B, redEvery && i % redEvery === 0, 0.13, x, y - 0.17, z); lx = x; ly = y; lz = z; }
}
function sign29market(B, lines, w, h, x, y, z, yaw, opt) { const c = Math.cos(B.yaw), s = Math.sin(B.yaw); B.signs.push({ lines, w, h, x: B.ox + x * c + z * s, y: B.oy + y, z: B.oz - x * s + z * c, yaw: B.yaw + (yaw || 0), opt: opt || {} }); }
function concat29market(list) {
  let n = 0; for (const g of list) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
  for (const g of list) { const c = g.attributes.position.count; pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); col.set(g.attributes.color.array, o * 3); o += c; g.dispose(); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeBoundingSphere(); geo.computeBoundingBox(); return geo;
}
// every sign of a place in one canvas, one material, one draw call (each sign readable from both sides)
function signAtlas29market(list) {
  const AW = 1024, cells = list.map(s => { const pw = s.w / s.h > 3 ? 512 : 256, ph = Math.max(64, Math.min(256, Math.round(pw * s.h / s.w / 32) * 32)); return { pw, ph }; });
  let x = 0, y = 0, rowH = 0; for (const c of cells) { if (x + c.pw > AW) { x = 0; y += rowH; rowH = 0; } c.x = x; c.y = y; x += c.pw; rowH = Math.max(rowH, c.ph); }
  const AH = Math.pow(2, Math.ceil(Math.log2(Math.max(64, y + rowH)))), cv = document.createElement('canvas'); cv.width = AW; cv.height = AH; const g = cv.getContext('2d');
  list.forEach((s, i) => { const c = cells[i], o = s.opt, W = c.pw, H = c.ph; g.save(); g.translate(c.x, c.y);
    g.fillStyle = o.bg || '#fff8e0'; g.fillRect(0, 0, W, H);
    if (o.border !== false) { g.strokeStyle = o.fg || '#222'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8); }
    g.fillStyle = o.fg || '#222'; g.textAlign = 'center'; g.textBaseline = 'middle'; const L = s.lines, fs = Math.min(64, (H - 16) / L.length * 0.8);
    L.forEach((t, j) => { let f = j === 0 ? fs : fs * (o.sub || 1); g.font = '900 ' + f + 'px "Trebuchet MS", sans-serif'; while (g.measureText(t).width > W - 24 && f > 9) { f -= 2; g.font = '900 ' + f + 'px "Trebuchet MS", sans-serif'; } g.fillText(t, W / 2, H / 2 + (j - (L.length - 1) / 2) * fs * 1.1); });
    g.restore(); });
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const pos = [], uv = [], nor = [], v = new THREE.Vector3(), nv = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler();
  list.forEach((s, i) => { const c = cells[i], u0 = c.x / AW, u1 = (c.x + c.pw) / AW, v1 = 1 - c.y / AH, v0 = 1 - (c.y + c.ph) / AH;
    for (const side of s.opt.one ? [0] : [0, 1]) {
      q.setFromEuler(e.set(0, s.yaw + (side ? Math.PI : 0), 0)); const off = (s.opt.thick || 0) + 0.014;
      const corner = (a, b) => { v.set(a * s.w / 2, b * s.h / 2, off).applyQuaternion(q); return [s.x + v.x, s.y + v.y, s.z + v.z]; };
      const p00 = corner(-1, -1), p10 = corner(1, -1), p11 = corner(1, 1), p01 = corner(-1, 1); nv.set(0, 0, 1).applyQuaternion(q);
      for (const [p, t] of [[p00, [u0, v0]], [p10, [u1, v0]], [p11, [u1, v1]], [p00, [u0, v0]], [p11, [u1, v1]], [p01, [u0, v1]]]) { pos.push(p[0], p[1], p[2]); uv.push(t[0], t[1]); nor.push(nv.x, nv.y, nv.z); }
    } });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.computeBoundingSphere();
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, side: THREE.FrontSide, fog: true })); m.userData.noMerge = true; m.userData.noOutline = true; return m;
}
function flush29market(B, place) {
  const count = m => { M29market.tris[place] += m.geometry.attributes.position.count / 3; M29market.draws[place]++; };
  const add = (list, mat, outline) => { if (!list.length) return null; const m = new THREE.Mesh(concat29market(list), mat); m.castShadow = false; m.receiveShadow = true; m.userData.noMerge = true; m.userData.noOutline = true; m.userData.r29market = place; world.add(m); count(m);
    if (outline) { const o = new THREE.Mesh(m.geometry, OUTLINE_MAT_SM); o.userData.isOutline = true; o.castShadow = false; o.receiveShadow = false; o.visible = settings.quality > 0; m.add(o); OUTLINES.push(o); count(o); }
    return m; };
  const out = { solid: add(B.solid, vcm23(), true), thin: add(B.thin, vcm23(), false), la: add(B.la, LAMP_MAT, false), lb: add(B.lb, LAMPB29market, false), signs: null };
  if (B.signs.length) { out.signs = signAtlas29market(B.signs); out.signs.userData.r29market = place; world.add(out.signs); count(out.signs); }
  B.solid = []; B.thin = []; B.la = []; B.lb = []; B.signs = []; return out;
}
function few29market() { let full = false; try { full = localStorage.getItem('oj29market_full') === '1'; } catch (e) { } return typeof IS_TOUCH !== 'undefined' && IS_TOUCH && !full; } // phones get fewer people (the key is a test switch)
function coll29market(x0, x1, z0, z1) { COLL.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), r29market: 1 }); M29market.coll++; }
function circ29market(x, z, r) { CIRC.push({ x, z, r, r29market: 1 }); M29market.circ++; }
// vignette people (lore5's VIG: they bark their lines, can be knocked over, are hidden far away by perf6)
function folk29market(x, z, def, spots, names, lookOff) {
  const v = { x, z, def, rigs: [], barkT: 4 + Math.random() * 8, r29market: 1 };
  spots.forEach((sp, i) => { const P0 = PED_LOOKS[(lookOff + i * 3) % PED_LOOKS.length], r = makeRig(Object.assign({}, P0.look)); r.root.position.set(sp[0], sp[3] || 0, sp[1]); r.root.rotation.y = sp[2] || 0; world.add(r.root);
    v.rigs.push({ r, x: sp[0], z: sp[1], name: names[i] || names[0] || P0.name, fly: null, home: [sp[0], sp[1]] }); M29market.people++; });
  VIG.push(v); return v;
}

// ---------- 1. Lamp Market ----------
const MK29market = { cx: -5, cz: -27, x0: -20, x1: 10, z0: -40, z1: -14, door: [-5, -12.4], built: false, spots: [], browse: null, walkers: [], holders: [], meshes: null };
function stallGoods29market(B0, st) {
  const B = Object.create(B0); B.solid = B0.thin; // small things: no ink outline
  const k = st.id, y = 1.04;
  if (k === 'candles') { for (let i = 0; i < 6; i++) { const x = -1.4 + i * 0.5, h = 0.18 + (i % 3) * 0.08; cyl29market(B, 0.07, h, [0xf4ead8, 0xe8b0a0, 0xc8d8a0][i % 3], x, y + h / 2, 0.55); bulb29market(B, false, 0.035, x, y + h + 0.05, 0.55); }
    cyl29market(B, 0.3, 0.4, 0xf0e0b0, 1.2, y + 0.5, 0.5); cyl29market(B, 0.04, 0.3, 0x6a4a2a, 1.2, y + 0.15, 0.5); }
  else if (k === 'jam') { for (let i = 0; i < 7; i++) { const x = -1.5 + i * 0.42; cyl29market(B, 0.11, 0.22, [0x8a2a4a, 0xa8402a, 0x6a2a6a][i % 3], x, y + 0.11, 0.5 + (i % 2) * 0.2); cyl29market(B, 0.12, 0.04, 0xd8c060, x, y + 0.24, 0.5 + (i % 2) * 0.2); }
    for (let i = 0; i < 3; i++) part29market(B, 'solid', GEO29market.cone, 0xd83a20, 1.2 + i * 0.16, y + 0.07, 0.6, 0.1, 0.3, 0.1, 0, 0, 1.4); }
  else if (k === 'fry') { box29market(B, 0.9, 0.35, 0.7, 0x8a8a90, -1.0, y + 0.18, 0.5); box29market(B, 0.8, 0.04, 0.6, 0xd8a030, -1.0, y + 0.34, 0.5);
    for (let i = 0; i < 5; i++) ball29market(B, 0.14, 0.07, 0.11, 0xc88a30, 0.1 + i * 0.32, y + 0.07, 0.45 + (i % 2) * 0.22); box29market(B, 0.5, 0.03, 0.4, 0xf4f0e8, 1.3, y + 0.02, 0.6); }
  else if (k === 'lamps') { for (let i = 0; i < 4; i++) { const x = -1.3 + i * 0.85, h = 0.3 + (i % 2) * 0.18; cyl29market(B, 0.12, 0.05, 0x3a3a40, x, y + 0.03, 0.55); cyl29market(B, 0.025, h, 0x3a3a40, x, y + h / 2, 0.55); part29market(B, i === 2 ? 'lb' : 'la', GEO29market.ico, 0xffffff, x, y + h + 0.12, 0.55, 0.32, 0.3, 0.32); }
    for (let i = 0; i < 3; i++) { beam29market(B, -1.0 + i, 2.55, 0.2, -1.0 + i, 2.2, 0.2, 0.02, 0x2a2a2e); bulb29market(B, i === 1, 0.16, -1.0 + i, 2.05, 0.2); } }
  else if (k === 'luck') { for (let i = 0; i < 6; i++) part29market(B, 'solid', GEO29market.ring, 0xb0b4bc, -1.3 + i * 0.5, y + 0.03, 0.5 + (i % 2) * 0.2, 0.22, 0.22, 0.5, Math.PI / 2 + (i % 3) * 0.2, 0, 0);
    box29market(B, 0.5, 0.3, 0.3, 0x3a8a5a, 1.3, y + 0.15, 0.5); part29market(B, 'solid', GEO29market.ring, 0xd8b040, 1.3, y + 0.5, 0.5, 0.4, 0.4, 0.6, 0, 0, 0); }
  else { for (let i = 0; i < 4; i++) { const x = -1.3 + i * 0.6; box29market(B, 0.34, 0.42, 0.2, [0xd87a30, 0xf0e0c0][i % 2], x, y + 0.21, 0.5, 0, 0.2, 0); }
    for (let i = 0; i < 3; i++) { const x = 0.9 + i * 0.3; box29market(B, 0.2, 0.05, 0.06, 0xf4ead8, x, y + 0.03, 0.62, 0, 0.5, 0); ball29market(B, 0.045, 0.03, 0.05, 0xf4ead8, x - 0.09, y + 0.03, 0.67); ball29market(B, 0.045, 0.03, 0.05, 0xf4ead8, x + 0.09, y + 0.03, 0.57); }
    cyl29market(B, 0.2, 0.08, 0x3a7ad8, 1.3, y + 0.04, 0.3); }
}
function stall29market(B, st) {
  B.at(st.x, 0, st.z, st.yaw); const wood = 0x8a6a40, dk = 0x6a4a2a;
  box29market(B, 3.6, 0.95, 0.9, wood, 0, 0.475, 0.6); box29market(B, 3.8, 0.08, 1.1, 0xb89060, 0, 1.0, 0.6); box29market(B, 3.4, 0.5, 0.04, st.a, 0, 0.55, 1.07); // counter, top, front cloth
  for (const x of [-1.85, 1.85]) for (const z of [-1.0, 1.15]) box29market(B, 0.12, z > 0 ? 2.5 : 2.95, 0.12, dk, x, (z > 0 ? 2.5 : 2.95) / 2, z);
  box29market(B, 3.8, 1.7, 0.08, wood, 0, 1.25, -1.02); box29market(B, 3.4, 0.06, 0.4, 0xb89060, 0, 1.5, -0.8); // back wall, shelf
  for (let i = 0; i < 6; i++) box29market(B, 0.665, 0.05, 2.5, i % 2 ? st.b : st.a, -1.6625 + i * 0.665, 2.75, 0.08, 0.2, 0, 0); // striped awning, sloping to the front
  for (let i = 0; i < 6; i++) part29market(B, 'thin', GEO29market.box, i % 2 ? st.a : st.b, -1.6625 + i * 0.665, 2.36, 1.3, 0.665, 0.26, 0.04);
  string29market(B, -1.85, 2.25, 1.36, 1.85, 2.25, 1.36, 5, 0.16, 3);
  box29market(B, 0.5, 0.5, 0.5, 0xa88050, -1.5, 0.25, -0.5, 0, 0.3, 0); box29market(B, 0.42, 0.4, 0.42, 0x9a7446, -1.45, 0.7, -0.5, 0, -0.2, 0); // crates behind
  stallGoods29market(B, st);
  box29market(B, 2.8, 0.6, 0.06, 0x2a2230, 0, 2.8, 1.27); sign29market(B, [st.name], 2.6, 0.46, 0, 2.8, 1.27, 0, { bg: '#2a2230', fg: '#ffd866', thick: 0.035 });
  const c = Math.cos(st.yaw), s = Math.sin(st.yaw), hx = Math.abs(c) > 0.5 ? 1.95 : 1.2, hz = Math.abs(c) > 0.5 ? 1.2 : 1.95;
  coll29market(st.x - hx, st.x + hx, st.z - hz, st.z + hz);
  st.fx = st.x + s * 2.5; st.fz = st.z + c * 2.5; st.hx = st.x - s * 0.35; st.hz = st.z - c * 0.35; // where the customer stands, where the stallholder stands
}
function buildMarket29market() {
  const K = MK29market, B = Bld29market().at(0, 0, 0, 0);
  // plaza
  box29market(B, 29.4, 0.05, 25.4, 0xcdb892, K.cx, 0.027, K.cz); box29market(B, 28.2, 0.012, 24.2, 0xd8c6a2, K.cx, 0.058, K.cz);
  for (let i = 0; i < 5; i++) box29market(B, 0.18, 0.012, 24.2, 0xbfa882, K.cx - 11.3 + i * 5.65, 0.064, K.cz);
  box29market(B, 5, 0.05, 3.4, 0xcdb892, K.cx, 0.026, -12.5); // path to the sidewalk
  // entrance arch, facing the gate road
  for (const x of [-9, -1]) { cyl29market(B, 0.22, 4.6, 0x5a3a22, x, 2.3, -14.6); box29market(B, 0.7, 0.5, 0.7, 0x6a4a2a, x, 0.25, -14.6); ball29market(B, 0.28, 0.28, 0.28, 0xd8b040, x, 4.75, -14.6); circ29market(x, -14.6, 0.45); }
  box29market(B, 8.9, 0.35, 0.35, 0x5a3a22, -5, 4.45, -14.6); box29market(B, 6.6, 1.5, 0.12, 0x2a2230, -5, 5.45, -14.6);
  sign29market(B, ['LAMP MARKET', 'OPEN TILL THE LAMPS GO OUT'], 6.3, 1.3, -5, 5.45, -14.6, 0, { bg: '#2a2230', fg: '#ffd866', sub: 0.45, thick: 0.075 });
  string29market(B, -8.8, 4.25, -14.6, -1.2, 4.25, -14.6, 7, 0.45, 2);
  // the big pole and the strings of lamps out to the corner poles
  const px = -5, pz = -27.6; cyl29market(B, 0.18, 6.2, 0x3a3a40, px, 3.1, pz); box29market(B, 0.8, 0.4, 0.8, 0x4a4a52, px, 0.2, pz); bulb29market(B, false, 0.3, px, 6.45, pz); circ29market(px, pz, 0.4);
  const poles = [[-19.3, -39.4], [9.3, -39.4], [-19.3, -14.6], [9.3, -14.6], [-19.3, -26], [9.3, -25.4]];
  for (const [x, z] of poles) { cyl29market(B, 0.1, 4.4, 0x3a3a40, x, 2.2, z); ball29market(B, 0.14, 0.14, 0.14, 0xd8b040, x, 4.45, z); circ29market(x, z, 0.25); string29market(B, px, 6.1, pz, x, 4.3, z, 8, 1.0, 2); }
  string29market(B, -19.3, 4.3, -39.4, 9.3, 4.3, -39.4, 9, 0.7, 3);
  // stalls
  for (const st of STALLS29market) stall29market(B, st);
  B.at(0, 0, 0, 0);
  // odds and ends: barrels, a handcart, a notice board that owns up to the porta-john in the corner
  for (const [x, z] of [[-18.6, -35.5], [-17.9, -36.4], [7.6, -14.9]]) { cyl29market(B, 0.42, 0.9, 0x7a5a36, x, 0.45, z); cyl29market(B, 0.44, 0.06, 0x3a3a40, x, 0.25, z); cyl29market(B, 0.44, 0.06, 0x3a3a40, x, 0.7, z); circ29market(x, z, 0.5); }
  { const x = -12.6, z = -15.6; box29market(B, 1.6, 0.12, 0.9, 0x8a6a40, x, 0.62, z); box29market(B, 1.6, 0.3, 0.06, 0x8a6a40, x, 0.82, z - 0.42); box29market(B, 1.6, 0.3, 0.06, 0x8a6a40, x, 0.82, z + 0.42);
    for (const s of [-1, 1]) part29market(B, 'solid', GEO29market.cyl, 0x2a2a2e, x - 0.3, 0.36, z + s * 0.5, 0.72, 0.08, 0.72, Math.PI / 2, 0, 0); beam29market(B, x + 0.8, 0.66, z - 0.3, x + 1.7, 0.95, z - 0.3, 0.05, 0x6a4a2a); beam29market(B, x + 0.8, 0.66, z + 0.3, x + 1.7, 0.95, z + 0.3, 0.05, 0x6a4a2a);
    for (let i = 0; i < 3; i++) ball29market(B, 0.2, 0.18, 0.2, [0xe08030, 0xd8b040, 0xc8503a][i], x - 0.4 + i * 0.4, 0.84, z); coll29market(x - 0.9, x + 0.9, z - 0.55, z + 0.55); }
  { const x = 4.6, z = -29.2; for (const s of [-0.7, 0.7]) cyl29market(B, 0.06, 1.9, 0x6a4a2a, x, 0.95, z + s); box29market(B, 0.08, 1.0, 1.6, 0x8a6a40, x, 1.5, z);
    sign29market(B, ['FACILITIES', 'OUT OF ORDER. SEE CANDLES.'], 1.5, 0.9, x - 0.05, 1.5, z, -Math.PI / 2, { bg: '#f4ead8', fg: '#2a2230', sub: 0.5, one: true }); circ29market(x, z, 0.5); }
  K.meshes = flush29market(B, 'market');
  // people: a stallholder behind some of the counters (fewer on phones), and two locals who browse
  const few = few29market(), staffed = few ? [0, 3, 5] : [0, 2, 3, 5];
  STALLS29market.forEach((st, i) => { st.staffed = staffed.includes(i); if (!st.staffed) return;
    const v = folk29market(st.x, st.z, { act: 'talk', lines: st.lines }, [[st.hx, st.hz, st.yaw]], [st.who], i * 2 + 1); K.holders.push(v); });
  K.spots = [[-13.2, -21], [-13.2, -30.5], [-12, -33.6], [-4, -33.6], [3.4, -33.6], [3.2, -20.5], [-5, -19.5], [-8, -24]];
  const bs = few ? [K.spots[6]] : [K.spots[6], K.spots[3]];
  K.browse = folk29market(K.cx, K.cz, { act: 'point', lines: ['I came for one lamp. I have nine lamps.', "Is this jam? ...Don't tell me.", 'Everything here costs five dollars more than it did a minute ago.', 'They sell lamps at the Lamp Market. I checked twice.'] }, bs.map(p => [p[0], p[1], Math.PI]), ['BROWSER', 'OTHER BROWSER'], 4);
  K.walkers = K.browse.rigs.map((k, i) => ({ k, tx: k.x, tz: k.z, wait: 3 + i * 4, go: false, at: i ? 3 : 6 }));
  landmark('lampmarket', 'Lamp Market', 'MB', K.cx, K.cz, K.door, '#ffcf5a');
  K.built = true;
}
// the browsers stroll from stall to stall (the inner plaza is open, so straight lines are clear)
function browse29market(dt) {
  const K = MK29market, v = K.browse; if (!v || v.far) return;
  const px = P.onFoot ? P.x : car.x, pz = P.onFoot ? P.z : car.z;
  for (const w of K.walkers) { const k = w.k; if (k.fly) { w.go = false; w.wait = 4; continue; }
    if (!w.go) { if ((w.wait -= dt) > 0) continue; let n = (w.at + 1 + ((Math.random() * (K.spots.length - 1)) | 0)) % K.spots.length; if (K.walkers.some(o => o !== w && o.at === n)) n = (n + 1) % K.spots.length; if (n === w.at) { w.wait = 2; continue; } w.at = n; w.tx = K.spots[n][0]; w.tz = K.spots[n][1]; w.go = true; }
    const dx = w.tx - k.x, dz = w.tz - k.z, d = Math.hypot(dx, dz);
    if (d < 0.2) { w.go = false; w.wait = 5 + Math.random() * 8; k.r.root.rotation.y = Math.atan2(K.spots[w.at][0] - K.cx, K.spots[w.at][1] - K.cz); continue; } // face the stall (outward)
    if (dist2(px, pz, k.x, k.z) < 2.6) continue; // you are in the way: wait
    const s = Math.min(d, 1.2 * dt); k.x += dx / d * s; k.z += dz / d * s; k.home[0] = k.x; k.home[1] = k.z; k.r.root.position.set(k.x, 0, k.z); k.r.root.rotation.y = lerpAng(k.r.root.rotation.y, Math.atan2(dx, dz), dt * 8); animRig(k.r, dt, 1.2, T);
  }
}

// ---------- the shop panel (the game's own #panel) ----------
function restock29market() { const D = st29market(); for (const id in ITEMS29market) if (ITEMS29market[id].max) D.stock[id] = ITEMS29market[id].max; M29market.restocks++; }
function canBuy29market(id) {
  const D = st29market(), it = ITEMS29market[id]; if (!it) return 'no';
  if (it.lamp) return D.lamps.includes(id) ? 'own' : S.coins < it.price ? 'poor' : '';
  if ((D.stock[id] | 0) <= 0) return 'out';
  if (id === 'fritter' && car && car.hp >= 100) return 'fine';
  if (id === 'pepper' && D.boost > 20) return 'full';
  if (id === 'washer' && D.charms >= 3) return 'full';
  if (id === 'treats' && D.treats >= 5) return 'full';
  return S.coins < it.price ? 'poor' : '';
}
function buy29market(id) {
  const D = st29market(), it = ITEMS29market[id]; if (canBuy29market(id)) return false;
  S.coins -= it.price; D.bought++; M29market.buys++; if (it.max) D.stock[id]--;
  if (it.gift) { D.gifts[id]++; toast(it.name.toUpperCase() + '\nIn your bag. Give it to somebody.', 1.8); }
  else if (it.lamp) { D.lamps.push(id); D.lamp = id; lampFit29market(true); toast(it.name.toUpperCase() + '\nIt is on your car. It looks correct.', 1.8); }
  else if (id === 'fritter') { car.hp = Math.min(100, car.hp + 25); toast('FENDER FRITTER\nCar health ' + Math.round(car.hp) + '%', 1.8); }
  else if (id === 'pepper') { D.boost = 45; toast('LANTERN PEPPER\nYour feet have opinions now. 45 seconds.', 1.8); }
  else if (id === 'washer') { D.charms++; toast('LUCKY BENT WASHER\n40% off your next fine.', 1.8); }
  else if (id === 'treats') { D.treats++; toast('BAG OF GOOD BOYS\nThe dogs already know.', 1.8); }
  try { SFX.coin(); } catch (e) { } save(); return true;
}
function lampToggle29market(id) { const D = st29market(); if (!D.lamps.includes(id)) return; D.lamp = D.lamp === id ? '' : id; lampFit29market(true); save(); }
function stallPanel29market(si) {
  const st = STALLS29market[si]; if (!st) return; const D = st29market(); MK29market.open = si;
  let h = '<h2>' + st.name + '</h2><p>' + (st.staffed ? st.pitch : 'Nobody is here. There is a jar. The jar trusts you. (' + st.pitch + ' is written on it.)') + '</p><p>Coins: <b>$' + S.coins + '</b> &bull; Gifts in bag: <b>' + giftCount29market() + '</b>' + (D.charms ? ' &bull; Washers: <b>' + D.charms + '</b>' : '') + (D.treats ? ' &bull; Treats: <b>' + D.treats + '</b>' : '') + '</p>';
  for (const id of st.items) { const it = ITEMS29market[id], why = canBuy29market(id); let btn, note;
    if (it.lamp && why === 'own') { btn = '<button class="btn" style="min-height:44px;min-width:92px" data-l29="' + id + '">' + (D.lamp === id ? 'TAKE OFF' : 'PUT ON') + '</button>'; note = D.lamp === id ? 'On your car.' : 'Yours. In the trunk.'; }
    else { btn = '<button class="btn" style="min-height:44px;min-width:92px" data-b29="' + id + '"' + (why ? ' disabled' : '') + '>' + (why === 'out' ? 'SOLD OUT' : '$' + it.price) + '</button>';
      note = it.lamp ? 'One per customer.' : why === 'out' ? 'Back tomorrow.' : why === 'fine' ? 'Your car is fine. Go dent it first.' : why === 'full' ? 'You have plenty.' : (D.stock[id] | 0) + ' left today.' + (it.gift ? ' You have ' + (D.gifts[id] | 0) + '.' : ''); }
    h += '<div class="row"><div><b>' + it.name + '</b><br><small>' + it.desc + '</small><br><small style="opacity:.75">' + note + '</small></div>' + btn + '</div>'; }
  h += '<button class="btn alt" id="pClose">CLOSE</button>';
  openPanel(h); $('pClose').onclick = () => { MK29market.open = -1; closePanel(); };
  document.querySelectorAll('[data-b29]').forEach(b => b.onclick = () => { try { if (buy29market(b.dataset.b29)) stallPanel29market(si); } catch (e) { err29market('buy', e); } });
  document.querySelectorAll('[data-l29]').forEach(b => b.onclick = () => { try { lampToggle29market(b.dataset.l29); stallPanel29market(si); } catch (e) { err29market('lamp', e); } });
}

// ---------- the roof lamp (cosmetic, follows you from car to car) ----------
const LP29market = { t: 0, v: new THREE.Vector3(), m: new THREE.Matrix4() };
function roofTop29market(body) {
  // highest point of the car near the middle of the roof, in the body's own space
  let top = 0; body.updateWorldMatrix(true, true); const inv = LP29market.m.copy(body.matrixWorld).invert(), v = LP29market.v;
  body.traverse(o => { if (!o.isMesh || !o.geometry || o.userData.isOutline || o.userData.lamp29market) return; const pa = o.geometry.attributes.position; if (!pa) return; const st = Math.max(1, (pa.count / 400) | 0);
    for (let i = 0; i < pa.count; i += st) { v.fromBufferAttribute(pa, i).applyMatrix4(o.matrixWorld).applyMatrix4(inv); if (Math.abs(v.x) < 0.4 && Math.abs(v.z + 0.1) < 0.5 && v.y > top && v.y < 4) top = v.y; } });
  return top || 1.5;
}
function lampFit29market(force) {
  if (!car || !car.mesh) return; const D = st29market(), ud = car.mesh.userData, want = D.lamps.includes(D.lamp) ? D.lamp : '';
  if (!force && (ud.lampId29market || '') === want) return;
  if (ud.lampG29market) { ud.lampG29market.parent && ud.lampG29market.parent.remove(ud.lampG29market); ud.lampG29market.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); ud.lampG29market = null; }
  ud.lampId29market = want; if (!want) return;
  const body = ud.body || car.mesh, y = roofTop29market(body), g = new THREE.Group(); g.userData.lamp29market = true; g.position.set(0, y, -0.1);
  const mk = (geo, mat, px, py, pz, sx, sy, sz) => { const m = new THREE.Mesh(geo, mat); m.position.set(px, py, pz); m.scale.set(sx, sy, sz); m.userData.noOutline = true; m.userData.noMerge = true; m.userData.lamp29market = true; m.castShadow = false; g.add(m); return m; };
  const dark = M(0x2a2a2e);
  if (want === 'rooflamp') { mk(GEO29market.cyl, dark, 0, 0.04, 0, 0.42, 0.08, 0.42); mk(GEO29market.cyl, dark, 0, 0.16, 0, 0.07, 0.2, 0.07); mk(GEO29market.sph, LAMP_MAT, 0, 0.36, 0, 0.4, 0.34, 0.4); mk(GEO29market.cone, M(0xd8b040), 0, 0.5, 0, 0.5, 0.16, 0.5); }
  else { mk(GEO29market.box, dark, 0, 0.03, 0, 0.5, 0.06, 0.34); mk(GEO29market.sph, LAMPB29market, 0, 0.36, 0, 0.56, 0.6, 0.56); mk(GEO29market.cyl, M(0xd8b040), 0, 0.08, 0, 0.26, 0.06, 0.26); mk(GEO29market.cyl, M(0xd8b040), 0, 0.65, 0, 0.26, 0.06, 0.26); }
  body.add(g); ud.lampG29market = g; M29market.lampFits++;
}

// ---------- 2. The Dog Park ----------
const DP29market = { cx: 300, cz: -49, x0: 283, x1: 319, z0: -57.5, z1: -35.5, gw: [-49.2, -42.8], gs: [306.8, 313.2], door: [281.6, -46], bin: [287, -52.4], built: false, dogs: [], meshes: null, owners: null };
const gy29market = (x, z) => (typeof gH21 === 'function' ? gH21(x, z) : 0);
function inField29market(x, z, pad) { const D = DP29market; return x > D.x0 + pad && x < D.x1 - pad && z > D.z0 + pad && z < D.z1 - pad; }
function fenceRun29market(B, ax, az, bx, bz) {
  const len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(len / 2)); let lx = ax, lz = az, ly = gy29market(ax, az);
  for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(ax, bx, u), z = lerp(az, bz, u), y = gy29market(x, z);
    box29market(B, 0.13, 1.0, 0.13, 0xf4efe2, x, y + 0.48, z); box29market(B, 0.17, 0.05, 0.17, 0xd8d0bc, x, y + 1.0, z);
    if (i) { beam29market(B, lx, ly + 0.82, lz, x, y + 0.82, z, 0.07, 0xf4efe2); beam29market(B, lx, ly + 0.42, lz, x, y + 0.42, z, 0.07, 0xf4efe2);
      const mx = (lx + x) / 2, mz = (lz + z) / 2, my = (ly + y) / 2; box29market(B, 0.07, 0.72, 0.07, 0xe8e2d0, mx, my + 0.5, mz); }
    lx = x; lz = z; ly = y; }
  if (Math.abs(bx - ax) > Math.abs(bz - az)) coll29market(ax, bx, az - 0.15, az + 0.15); else coll29market(ax - 0.15, ax + 0.15, az, bz);
}
function gate29market(B, x0, z0, x1, z1, lines, yaw) {
  const pts = [[x0, z0], [x1, z1]], col = 0x3a6a8a;
  for (const [x, z] of pts) { const y = gy29market(x, z); box29market(B, 0.24, 3.0, 0.24, col, x, y + 1.5, z); ball29market(B, 0.2, 0.2, 0.2, 0xd8b040, x, y + 3.1, z); circ29market(x, z, 0.25); }
  const ya = gy29market(x0, z0) + 2.85, yb = gy29market(x1, z1) + 2.85; beam29market(B, x0, ya, z0, x1, yb, z1, 0.18, col);
  const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, my = (ya + yb) / 2 + 0.55;
  if (Math.abs(x1 - x0) > Math.abs(z1 - z0)) box29market(B, 3.1, 0.9, 0.1, 0x2a4a60, mx, my, mz); else box29market(B, 0.1, 0.9, 3.1, 0x2a4a60, mx, my, mz);
  sign29market(B, lines, 2.9, 0.78, mx, my, mz, yaw, { bg: '#f4efe2', fg: '#2a4a60', sub: 0.5, thick: 0.065 });
  bulb29market(B, false, 0.14, x0, ya - 0.3, z0); bulb29market(B, false, 0.14, x1, yb - 0.3, z1);
}
function buildDogPark29market() {
  const K = DP29market, B = Bld29market().at(0, 0, 0, 0), G = gy29market;
  // fence, with a 6.4 m gate on the road side (west) and one on the south side
  fenceRun29market(B, K.x0, K.z0, K.x1, K.z0); fenceRun29market(B, K.x1, K.z0, K.x1, K.z1);
  fenceRun29market(B, K.x0, K.z0, K.x0, K.gw[0]); fenceRun29market(B, K.x0, K.gw[1], K.x0, K.z1);
  fenceRun29market(B, K.x0, K.z1, K.gs[0], K.z1); fenceRun29market(B, K.gs[1], K.z1, K.x1, K.z1);
  gate29market(B, K.x0, K.gw[0], K.x0, K.gw[1], ['THE DOG PARK', 'ALL DOGS GOOD. SOME DOGS LOUD.'], -Math.PI / 2);
  gate29market(B, K.gs[0], K.z1, K.gs[1], K.z1, ['THE DOG PARK', 'BACK WAY. THE DOGS KNOW.'], 0);
  box29market(B, 2.3, 0.05, 5.6, 0xc8c0aa, 281.9, 0.03, -46); // path from the sidewalk to the gate
  // benches
  const GM = (x, z, hx, hz) => Math.max(G(x, z), G(x - hx, z - hz), G(x + hx, z - hz), G(x - hx, z + hz), G(x + hx, z + hz)); // long things sit on the highest ground under them
  const bench = (x, z, yaw) => { B.at(x, Math.abs(Math.cos(yaw)) > 0.5 ? GM(x, z, 0.9, 0.2) : GM(x, z, 0.2, 0.9), z, yaw); box29market(B, 1.9, 0.08, 0.5, 0x8a6a40, 0, 0.5, 0); box29market(B, 1.9, 0.5, 0.07, 0x8a6a40, 0, 0.88, -0.24, -0.15, 0, 0);
    for (const s of [-0.8, 0.8]) { box29market(B, 0.08, 0.5, 0.46, 0x3a3a40, s, 0.25, 0); box29market(B, 0.08, 0.55, 0.08, 0x3a3a40, s, 0.82, -0.26, -0.15, 0, 0); } B.at(0, 0, 0, 0);
    const w = Math.abs(Math.cos(yaw)) > 0.5; coll29market(x - (w ? 1.0 : 0.4), x + (w ? 1.0 : 0.4), z - (w ? 0.4 : 1.0), z + (w ? 0.4 : 1.0)); };
  bench(294, -56.5, 0); bench(302, -56.5, 0); bench(318, -41, -Math.PI / 2);
  // water bowl station
  { const x = 302, z = -37.2, y = GM(x, z, 0.8, 0.8); B.at(x, y, z, 0); cyl29market(B, 0.9, 0.04, 0x9a9488, 0, 0.02, 0); box29market(B, 0.22, 1.0, 0.22, 0x3a6a8a, 0, 0.5, -0.5); box29market(B, 0.08, 0.08, 0.34, 0xb0b4bc, 0, 0.9, -0.28); box29market(B, 0.08, 0.16, 0.08, 0xb0b4bc, 0, 0.82, -0.13);
    for (const [bx, bz, c] of [[-0.45, 0.1, 0xd83a30], [0.05, 0.3, 0x3a7ad8], [0.5, 0.05, 0xe0b030]]) { cyl29market(B, 0.2, 0.12, c, bx, 0.1, bz); cyl29market(B, 0.16, 0.02, 0x7ac0e8, bx, 0.165, bz); }
    sign29market(B, ['WATER', 'SHARE. (THEY WILL NOT.)'], 0.9, 0.5, 0, 1.3, -0.5, 0, { bg: '#f4efe2', fg: '#2a4a60', sub: 0.5 }); box29market(B, 0.06, 0.6, 0.06, 0x3a6a8a, 0, 1.2, -0.52); B.at(0, 0, 0, 0); circ29market(x, z - 0.3, 0.5); }
  // ball bin (the fetch game starts here)
  { const [x, z] = K.bin, y = G(x, z); B.at(x, y, z, 0); for (const s of [-1, 1]) { box29market(B, 0.06, 0.6, 0.9, 0x3a8a5a, s * 0.45, 0.4, 0); box29market(B, 0.96, 0.6, 0.06, 0x3a8a5a, 0, 0.4, s * 0.45); }
    for (const [lx, lz] of [[-0.42, -0.42], [0.42, -0.42], [-0.42, 0.42], [0.42, 0.42]]) box29market(B, 0.08, 0.8, 0.08, 0x2a5a3a, lx, 0.4, lz); box29market(B, 0.9, 0.05, 0.9, 0x2a5a3a, 0, 0.12, 0);
    for (let i = 0; i < 6; i++) ball29market(B, 0.13, 0.13, 0.13, [0xd8e830, 0xe86a30, 0x4aa0e0][i % 3], -0.25 + (i % 3) * 0.25, 0.62 + (i > 2 ? 0.08 : 0), -0.14 + (i > 2 ? 0.28 : 0));
    box29market(B, 0.07, 1.9, 0.07, 0x2a5a3a, 0, 0.95, -0.55); sign29market(B, ['FETCH', 'TAKE A BALL. THROW IT. A DOG HANDLES THE REST.'], 1.5, 0.7, 0, 1.75, -0.55, 0, { bg: '#f4efe2', fg: '#2a5a3a', sub: 0.42, thick: 0.04 }); B.at(0, 0, 0, 0); circ29market(x, z, 0.7); }
  // agility: ring tunnel, three hoops, an A-frame ramp
  { const x = 296.4, z = -38.6; B.at(x, GM(x, z, 1.5, 0.7), z, 0); for (let i = 0; i < 5; i++) part29market(B, 'solid', GEO29market.ring, i % 2 ? 0xe86a30 : 0x3a7ad8, -1.4 + i * 0.7, 0.72, 0, 1.5, 1.5, 3.2, 0, Math.PI / 2, 0);
    for (const s of [-0.72, 0.72]) box29market(B, 3.1, 0.08, 0.1, 0x3a3a40, 0, 0.05, s); box29market(B, 3.0, 0.05, 0.08, 0xd8b040, 0, 1.47, 0); B.at(0, 0, 0, 0); coll29market(x - 1.6, x + 1.6, z - 0.8, z + 0.8); }
  for (const [x, z, c] of [[310, -42.5, 0xd83a30], [313, -45.5, 0xe0b030], [316, -48.5, 0x3a8a5a]]) { B.at(x, G(x, z), z, 0.8); part29market(B, 'solid', GEO29market.ring, c, 0, 1.0, 0, 1.3, 1.3, 2.0, 0, 0, 0);
    for (const s of [-0.72, 0.72]) { box29market(B, 0.08, 1.1, 0.08, 0xf4efe2, s, 0.55, 0); box29market(B, 0.1, 0.06, 0.7, 0x3a3a40, s, 0.03, 0); } B.at(0, 0, 0, 0); }
  { const x = 312, z = -52.6; B.at(x, GM(x, z, 1.6, 0.5), z, 0); box29market(B, 1.9, 0.07, 1.0, 0x3a7ad8, -0.82, 0.55, 0, 0, 0, 0.6); box29market(B, 1.9, 0.07, 1.0, 0xe0b030, 0.82, 0.55, 0, 0, 0, -0.6);
    for (let i = 0; i < 4; i++) { box29market(B, 0.05, 0.04, 1.0, 0xf4efe2, -1.3 + i * 0.3, 0.25 + i * 0.205, 0, 0, 0, 0.6); box29market(B, 0.05, 0.04, 1.0, 0xf4efe2, 1.3 - i * 0.3, 0.25 + i * 0.205, 0, 0, 0, -0.6); }
    box29market(B, 0.1, 1.1, 0.1, 0x3a3a40, 0, 0.55, 0.5); box29market(B, 0.1, 1.1, 0.1, 0x3a3a40, 0, 0.55, -0.5); B.at(0, 0, 0, 0); coll29market(x - 1.6, x + 1.6, z - 0.55, z + 0.55); }
  // the bag post by the back gate
  { const x = 305.6, z = -36.4, y = G(x, z); B.at(x, y, z, 0); box29market(B, 0.1, 1.4, 0.1, 0x3a6a8a, 0, 0.7, 0); box29market(B, 0.34, 0.4, 0.2, 0x3a8a5a, 0, 1.2, -0.12); sign29market(B, ['BAGS', 'OUT SINCE DAY 3'], 0.6, 0.34, 0, 1.62, -0.02, Math.PI, { bg: '#f4efe2', fg: '#2a5a3a', sub: 0.55 }); B.at(0, 0, 0, 0); circ29market(x, z, 0.25); }
  K.meshes = flush29market(B, 'dog');
  // the regulars: three dogs, two owners by the water (flat ground there)
  const few = few29market();
  for (const [name, c, c2, wide, x, z] of [['GRAVY', 0x8a5a30, 0xe8d0a8, false, 300, -47], ['PERMIT', 0x7a7a84, 0xe8e8ee, false, 309, -50], ['TEMPORARY', 0xf4ead8, 0xffffff, true, 293, -42]]) {
    const rig = makeDog(c, c2, wide); rig.root.traverse(o => { o.userData.noMerge = true; }); rig.root.position.set(x, G(x, z), z); world.add(rig.root);
    K.dogs.push({ name, rig, x, z, yaw: Math.random() * 6.28, st: 'idle', tx: x, tz: z, wait: 1 + Math.random() * 4, sp: 0, hop: 0, bark: 3 + Math.random() * 6, say: { name, col: '#e8c890' } }); M29market.dogs++; }
  K.owners = folk29market(287.2, -39.6, { act: 'talk', lines: ["He's friendly. He's also in your pocket.", 'We come every day. He has meetings.', "That one's Permit. He's Temporary's brother.", 'Gravy is not allowed gravy. It is just his name.'] }, few ? [[286.6, -39.6, Math.PI / 2]] : [[286.4, -39.6, Math.PI / 2], [288.2, -39.4, -Math.PI / 2]], ['DOG OWNER', 'OTHER DOG OWNER'], 9);
  landmark('dogpark', 'The Dog Park', 'PL', K.cx, K.cz, K.door, '#8fd16a');
  // fetch props: the ball and the aim arrow (hidden until a round)
  const ball = new THREE.Mesh(GEO29market.sph, M(0xd8e830)); ball.scale.setScalar(0.3); ball.visible = false; ball.userData.noMerge = true; ball.userData.noOutline = true; world.add(ball); FT29market.ball = ball;
  const ar = new THREE.Group(), am = new THREE.MeshBasicMaterial({ color: 0xffd040, fog: false }); const shaft = new THREE.Mesh(GEO29market.box, am); shaft.scale.set(0.22, 0.03, 1); shaft.position.z = 0.5; const head = new THREE.Mesh(GEO29market.cone, am); head.scale.set(0.6, 0.5, 0.05); head.rotation.x = Math.PI / 2; head.position.z = 1.1;
  for (const m of [shaft, head]) { m.userData.noMerge = true; m.userData.noOutline = true; ar.add(m); } ar.visible = false; world.add(ar); FT29market.arrow = ar; FT29market.shaft = shaft; FT29market.head = head;
  K.built = true;
}
// the dogs: wander the park, come over when you are near (more so with treats), keep clear of cars, fetch when asked
function dogs29market(dt) {
  const K = DP29market; if (!K.dogs.length) return;
  const cx = camera.position.x, cz = camera.position.z, vis = Math.abs(cx - K.cx) < 110 && Math.abs(cz - K.cz) < 100;
  if (!vis) { if (K.vis !== false) { K.vis = false; for (const d of K.dogs) d.rig.root.visible = false; } return; }
  if (K.vis !== true) { K.vis = true; for (const d of K.dogs) d.rig.root.visible = true; }
  const px = P.onFoot ? P.x : car.x, pz = P.onFoot ? P.z : car.z, inPark = inField29market(px, pz, -1), treats = (S.r29market && S.r29market.treats) | 0, F = FT29market;
  for (const d of K.dogs) {
    let sp = 0, tx = d.tx, tz = d.tz; const pd = Math.hypot(px - d.x, pz - d.z);
    if (d.st === 'fetch') { sp = 9.5; tx = F.ex; tz = F.ez; }
    else if (d.st === 'return') { sp = 9.5; tx = P.x; tz = P.z; }
    else if (!P.onFoot && pd < 7 && Math.hypot(car.vx, car.vz) > 2) { d.st = 'run'; d.tx = clamp(d.x + (d.x - px) / (pd || 1) * 8, K.x0 + 1.5, K.x1 - 1.5); d.tz = clamp(d.z + (d.z - pz) / (pd || 1) * 8, K.z0 + 1.5, K.z1 - 1.5); d.wait = 2; tx = d.tx; tz = d.tz; sp = 8; }
    else if (d.st === 'run') { sp = d.sp || 4; if (Math.hypot(tx - d.x, tz - d.z) < 0.4) { d.st = 'idle'; d.wait = 1.5 + Math.random() * 5; sp = 0; } }
    else { // idle: watch you if you are close, follow if you carry treats, otherwise pick somewhere new now and then
      const near = P.onFoot && inPark && pd < (treats ? 11 : 5) && mode === 'play';
      if (near && treats && pd > 2.4 && !F.on) { tx = px; tz = pz; sp = 4.5; }
      else if (near) { d.yaw = lerpAng(d.yaw, Math.atan2(px - d.x, pz - d.z), dt * 6); if ((d.bark -= dt) < 0 && pd < 4) { d.bark = 9 + Math.random() * 9; d.hop = 0.35; floatLine(d.name, pick(treats ? ['Woof? (He can smell the bag.)', 'WOOF. (That means "open it.")'] : ['Woof.', 'Bork.', '*sniff*'])); } }
      else if ((d.wait -= dt) < 0) { d.st = 'run'; d.sp = Math.random() < 0.4 ? 6.5 : 2.6; d.tx = K.x0 + 1.5 + Math.random() * (K.x1 - K.x0 - 3); d.tz = K.z0 + 1.5 + Math.random() * (K.z1 - K.z0 - 3); }
    }
    if (sp > 0) { const dx = tx - d.x, dz = tz - d.z, l = Math.hypot(dx, dz); if (l > 0.05) { const s = Math.min(l, sp * dt); d.x += dx / l * s; d.z += dz / l * s; d.yaw = lerpAng(d.yaw, Math.atan2(dx, dz), dt * 10); } }
    if (d.hop > 0) d.hop -= dt;
    const r = d.rig.root; r.position.set(d.x, gy29market(d.x, d.z) + (d.hop > 0 ? Math.sin(d.hop / 0.35 * Math.PI) * 0.35 : 0), d.z); r.rotation.y = d.yaw; animRig(d.rig, dt, sp, T);
  }
}
function petDog29market(d) {
  d.hop = 0.35; d.bark = 8; try { tone(880, 0.06, 'square', 0.07); tone(660, 0.08, 'square', 0.07, 0.08); } catch (e) { }
  say(d.say, pick(['Woof. (' + d.name[0] + d.name.slice(1).toLowerCase() + ' accepts.)', '*tail goes*', 'Bork? (He is asking about snacks.)', '(Leans on your leg with his whole weight. This is the deal now.)']), 2.2);
}

// ---------- fetch ----------
const FT29market = { on: false, t: 0, score: 0, catches: 0, ph: 'ready', pw: 0, ct: 0, held: false, lx: 0, lz: 0, sx: 0, sy: 0, sz: 0, ex: 0, ey: 0, ez: 0, u: 0, tf: 1, h: 2, d: 0, dog: null, wait: 0, hk: -1, ball: null, arrow: null, last: null };
function actHeld29market() {
  if (keys.KeyE || keys.Enter || touch.act) return true;
  try { const gp = typeof pad22 === 'function' ? pad22() : null; if (gp && gp.buttons && gp.buttons[3] && (gp.buttons[3].pressed || gp.buttons[3].value > 0.3)) return true; } catch (e) { }
  return false;
}
function fetchOK29market() { return DP29market.built && mode === 'play' && !MS && !HR.chase && !(typeof GIG !== 'undefined' && GIG.on) && P.onFoot && !(typeof IN7 !== 'undefined' && IN7.room); }
function fetchStart29market() {
  const F = FT29market; if (F.on || !fetchOK29market()) return false; const D = st29market();
  F.on = true; F.t = 40; F.score = 0; F.catches = 0; F.ph = 'ready'; F.pw = 0; F.dog = null; F.hk = -1; F.bonus = false;
  if (D.treats > 0) { D.treats--; F.t += 10; F.bonus = true; }
  M29market.rounds++; toast('FETCH! ' + F.t + ' SECONDS' + (F.bonus ? ' (treats: +10)' : '') + '\nTurn to aim. HOLD ' + (typeof PAD22 !== 'undefined' && PAD22.on ? 'Y' : IS_TOUCH ? 'ACT' : 'E') + ', let go to throw.', 3);
  fetchHud29market(); return true;
}
function fetchHud29market() {
  const F = FT29market, sec = Math.ceil(F.t), pi = F.ph === 'ready' ? 0 : F.ph === 'charge' ? 1 : F.ph === 'lost' ? 3 : 2, key = sec * 4000 + F.score * 4 + pi;
  if (F.ph === 'charge') { meter(F.pw * 100, 'THROW POWER'); } if (key === F.hk) return; F.hk = key;
  $('gig').classList.remove('hide'); $('gigname').textContent = 'FETCH'; $('gigtimer').textContent = sec + 's'; $('gigtimer').classList.toggle('low', F.t < 8);
  $('gigobj').textContent = 'Points: ' + F.score + (pi === 0 ? ' \u2022 Hold ACT to throw' : pi === 1 ? ' \u2022 Let go!' : pi === 3 ? ' \u2022 New ball coming' : ' \u2022 Good dog incoming');
  if (pi !== 1) { $('gigmeter').classList.add('hide'); $('gigsub').textContent = ''; }
}
function fetchEnd29market(done, why) {
  const F = FT29market; if (!F.on) return; F.on = false; if (F.ball) F.ball.visible = false; if (F.arrow) F.arrow.visible = false;
  for (const d of DP29market.dogs) if (d.st === 'fetch' || d.st === 'return') { d.st = 'idle'; d.wait = 1; }
  F.dog = null; if (!MS) { $('gig').classList.add('hide'); $('gigmeter').classList.add('hide'); $('gigsub').textContent = ''; }
  const D = st29market(); let pay = 0, best = false;
  if (done) { D.rounds++; pay = Math.min(25, F.score); if (F.score > D.best) { best = D.best > 0 || F.score > 0; D.best = F.score; if (best) pay += 5; }
    if (pay) addCoins(pay);
    if (F.score > 0) { toast('FETCH OVER: ' + F.score + ' POINTS' + (best ? ' (NEW BEST!)' : '') + '\n+$' + pay + ' \u2022 Best ' + D.best, 3); try { SFX.coin(); } catch (e) { } }
    else { toast('FETCH OVER: 0 POINTS\nThe dogs are not angry. They are disappointed.', 3); try { SFX.fail(); } catch (e) { } }
  } else toast('FETCH CALLED OFF' + (why ? '\n' + why : ''), 2);
  F.last = { done: !!done, score: F.score, catches: F.catches, pay, best, why: why || '' }; save();
}
function fetchThrow29market() {
  const F = FT29market, K = DP29market; F.d = 6 + F.pw * 20; const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw);
  F.sx = P.x + fx * 0.5; F.sz = P.z + fz * 0.5; F.sy = P.y + 1.5; F.ex = P.x + fx * F.d; F.ez = P.z + fz * F.d; F.ey = gy29market(F.ex, F.ez) + 0.15; F.u = 0; F.tf = 0.5 + F.d / 22; F.h = 1.2 + F.d * 0.16;
  F.ph = 'fly'; F.arrow.visible = false; M29market.throws++; try { tone(420, 0.12, 'triangle', 0.08); } catch (e) { }
  let best = null, bd = 1e9; for (const d of K.dogs) { const q = dist2(d.x, d.z, F.ex, F.ez); if (q < bd) { bd = q; best = d; } }
  F.dog = best; if (best) best.st = 'fetch';
}
function fetchTick29market(dt) {
  const F = FT29market, K = DP29market; if (!F.on) return;
  if (MS || HR.chase || !P.onFoot || (typeof IN7 !== 'undefined' && IN7.room) || (typeof GIG !== 'undefined' && GIG.on)) { fetchEnd29market(false, 'Something came up.'); return; }
  if (Math.abs(P.x - K.cx) > 34 || Math.abs(P.z - K.cz) > 28) { fetchEnd29market(false, 'You left the park. The dogs noticed.'); return; }
  F.t -= dt; if (F.t <= 0) { F.t = 0; fetchEnd29market(true); return; }
  const b = F.ball;
  if (F.ph === 'ready') { b.visible = true; b.position.set(P.x + Math.sin(P.yaw + 1.2) * 0.4, P.y + 1.05, P.z + Math.cos(P.yaw + 1.2) * 0.4); }
  else if (F.ph === 'charge') {
    F.ct += dt; F.pw = Math.min(1, F.pw + dt / 1.1); P.x = F.lx; P.z = F.lz; if (P.rig) { P.rig.root.position.x = P.x; P.rig.root.position.z = P.z; }
    const held = actHeld29market(); if (held) F.held = true;
    b.position.set(P.x - Math.sin(P.yaw) * 0.3, P.y + 1.7, P.z - Math.cos(P.yaw) * 0.3);
    const a = F.arrow, len = 2 + F.pw * 6; a.visible = true; a.position.set(P.x, gy29market(P.x, P.z) + 0.12, P.z); a.rotation.y = P.yaw; F.shaft.scale.z = len; F.shaft.position.z = 0.6 + len / 2; F.head.position.z = 0.6 + len + 0.2;
    if ((!held && (F.held || F.ct > 0.14)) || F.ct > 2.4) fetchThrow29market();
  }
  else if (F.ph === 'fly') { F.u = Math.min(1, F.u + dt / F.tf); const u = F.u; b.position.set(lerp(F.sx, F.ex, u), lerp(F.sy, F.ey, u) + 4 * F.h * u * (1 - u), lerp(F.sz, F.ez, u)); b.rotation.x += dt * 9;
    if (u >= 1) { if (!inField29market(F.ex, F.ez, 0.4)) { F.ph = 'lost'; F.wait = 1.6; M29market.lost++; if (F.dog) { F.dog.st = 'idle'; F.dog.wait = 1; F.dog = null; } toast('OVER THE FENCE. No points.\nA dog is writing this down.', 1.8); try { SFX.bonk(); } catch (e) { } } else F.ph = 'fetch'; } }
  else if (F.ph === 'fetch') { const d = F.dog; if (!d) { F.ph = 'lost'; F.wait = 0.5; } else if (dist2(d.x, d.z, F.ex, F.ez) < 0.5) { d.st = 'return'; F.ph = 'return'; try { tone(700, 0.05, 'square', 0.05); } catch (e) { } } }
  else if (F.ph === 'return') { const d = F.dog; b.position.set(d.x + Math.sin(d.yaw) * 0.55, gy29market(d.x, d.z) + 0.72, d.z + Math.cos(d.yaw) * 0.55);
    if (dist2(d.x, d.z, P.x, P.z) < 3.2) { const pts = 1 + (F.d >= 13 ? 1 : 0) + (F.d >= 20 ? 1 : 0); F.score += pts; F.catches++; M29market.catches++; d.st = 'idle'; d.wait = 2; d.hop = 0.35; F.dog = null; F.ph = 'ready'; F.pw = 0;
      toast('+' + pts + (pts === 3 ? '  LONG ONE!' : pts === 2 ? '  NICE.' : ''), 0.9); try { SFX.coin(); } catch (e) { }
      const lo = NPCS.louie; if (LOU29market.at === 'park' && lo && Math.random() < 0.35) say('louie', pick(['BORK!', 'MUCH BALL. VERY ROUND.', 'WOOF. (He would have caught it faster. He is letting them learn.)']), 1.8); } }
  else if (F.ph === 'lost') { b.visible = false; if ((F.wait -= dt) <= 0) { F.ph = 'ready'; F.pw = 0; } }
  fetchHud29market();
}
function fetchAct29market() { const F = FT29market; if (!F.on || F.ph !== 'ready') return; F.ph = 'charge'; F.pw = 0; F.ct = 0; F.held = false; F.lx = P.x; F.lz = P.z; }

// ---------- Louie visits the park (only while nobody is near either spot, never during a mission) ----------
const LOU29market = { at: 'home', home: null, spot: [288.6, -45.4], t: 25, visits: 0, pets: 0 };
function louieNeeded29market() {
  try { const ns = nextStory(); if (ns && ns.giver === 'louie') return true; const L = LV(); if (L && (L.raceGiver === 'louie' || L.shopGiver === 'louie')) return true; } catch (e) { }
  return false;
}
function louiePut29market(x, z, yaw, at) {
  const n = NPCS.louie; n.x = x; n.z = z; n.yaw = yaw; n.home8 = [x, z]; n.lx8 = x; n.lz8 = z; if (n.w8) { n.w8.go = false; n.w8.wait = 4; } if (n.rig) { n.rig.walk8 = 0; n.rig.root.position.set(x, at === 'park' ? gy29market(x, z) : 0, z); n.rig.root.rotation.y = yaw; }
  LOU29market.at = at; M29market.louieHops++;
}
function louieHome29market() { const L = LOU29market; if (L.at !== 'park' || !NPCS.louie || !L.home) return; louiePut29market(L.home[0], L.home[1], L.home[2], 'home'); L.t = 50 + Math.random() * 70; }
function louieTick29market(dt) {
  const L = LOU29market, n = NPCS.louie; if (!n || !n.rig || !DP29market.built) return;
  if (!L.home) L.home = [n.home ? n.home[0] : n.x, n.home ? n.home[1] : n.z, n.yaw || 0];
  const px = P.onFoot ? P.x : car.x, pz = P.onFoot ? P.z : car.z, room = typeof IN7 !== 'undefined' && IN7.room;
  if (L.at === 'park') {
    if (Math.hypot(n.x - L.spot[0], n.z - L.spot[1]) > 14) { L.at = 'home'; L.t = 60; return; } // someone else moved him (a mission, a scene): he is theirs
    n.rig.root.position.y = gy29market(n.x, n.z);
    const pd = Math.hypot(px - n.x, pz - n.z), hd = Math.hypot(px - L.home[0], pz - L.home[1]); L.t -= dt;
    if (MS || louieNeeded29market() || !n.rig.root.visible) { if (pd > 55 || MS) louieHome29market(); return; }
    if (pd > 55 && (L.t <= 0 || hd < 80 || room)) louieHome29market();
  } else {
    if ((L.t -= dt) > 0) return; L.t = 4;
    if (mode !== 'play' || MS || HR.chase || room || louieZoom > 0 || !n.rig.root.visible || louieNeeded29market()) return;
    if (Math.hypot(n.x - L.home[0], n.z - L.home[1]) > 6) { L.t = 30; return; } // not at his own spot: leave him be
    if (Math.hypot(px - n.x, pz - n.z) < 80 || Math.hypot(px - L.spot[0], pz - L.spot[1]) < 55) return;
    louiePut29market(L.spot[0], L.spot[1], -Math.PI / 2, 'park'); L.visits++; L.t = 60 + Math.random() * 80;
  }
}
function louiePet29market() {
  LOU29market.pets++; const n = NPCS.louie; try { tone(880, 0.06, 'square', 0.07); tone(660, 0.08, 'square', 0.07, 0.08); } catch (e) { }
  talk([['louie', pick(['BORK!', 'IS IT PATE TIME?', 'MUCH PARK. VERY DOGS.', 'WOOF. (He is supervising. Nobody asked him to.)'])],
    ['you', pick(['(Louie is at the Dog Park. He does not fetch. He reviews the fetching.)', '(Nine good boys today. The other dogs got two each. He counted.)', '(He rolls over. He gets up. He looks at the ball bin like it owes him money.)'])]]);
  void n;
}

// ---------- the map ----------
function mapDraw29market() {
  if (!MAPIMG) return; const g = MAPIMG.getContext('2d'), X = MAP_X0, Z = MAP_Z0;
  if (MK29market.built) { const K = MK29market; g.fillStyle = '#cdb892'; g.fillRect(K.x0 - X, K.z0 - Z, K.x1 - K.x0, K.z1 - K.z0); g.fillStyle = '#b0563a';
    for (const st of STALLS29market) g.fillRect(st.x - 2 - X, st.z - 2 - Z, 4, 4); g.fillStyle = LANDMARKS.lampmarket ? LANDMARKS.lampmarket.color : '#ffcf5a'; g.beginPath(); g.arc(K.cx - X, K.cz - Z, 6, 0, 7); g.fill(); }
  if (DP29market.built) { const K = DP29market; g.fillStyle = '#86b860'; g.fillRect(K.x0 - X, K.z0 - Z, K.x1 - K.x0, K.z1 - K.z0); g.strokeStyle = '#f4efe2'; g.lineWidth = 1.5; g.strokeRect(K.x0 - X, K.z0 - Z, K.x1 - K.x0, K.z1 - K.z0);
    g.fillStyle = LANDMARKS.dogpark ? LANDMARKS.dogpark.color : '#8fd16a'; g.beginPath(); g.arc(K.cx - X, K.cz - Z, 6, 0, 7); g.fill(); }
  M29market.mapDrawn = (M29market.mapDrawn | 0) + 1;
}

// ---------- per frame ----------
const TK29market = { sec: 0, lastTime: -1 };
function tick29market(dt) {
  const D = st29market();
  LAMPB29market.emissiveIntensity = 0.25 + LAMP_MAT.emissiveIntensity * 0.85;
  if ((TK29market.sec -= dt) <= 0) { TK29market.sec = 0.5;
    if (TK29market.lastTime >= 0 && S.time < TK29market.lastTime - 6) { D.day++; restock29market(); } TK29market.lastTime = S.time; // midnight went by: a new day of stock
    lampFit29market(false);
  }
  if (D.boost > 0) { D.boost -= dt; if (D.boost <= 0) { D.boost = 0; toast('The pepper wears off. Your feet apologise.', 1.6); } }
  if (MK29market.built) browse29market(dt);
  if (DP29market.built) { fetchTick29market(dt); dogs29market(dt); louieTick29market(dt); }
}

// ---------- hooks (all inside one try: a missing function leaves the game as it was) ----------
try {
{ const _bc29market = buildCollectibles; buildCollectibles = function () { const r = _bc29market.apply(this, arguments);
  try { buildMarket29market(); } catch (e) { err29market('market', e); }
  try { buildDogPark29market(); } catch (e) { err29market('dogpark', e); }
  try { mapDraw29market(); M29market.built = (MK29market.built ? 1 : 0) + (DP29market.built ? 1 : 0); } catch (e) { err29market('map', e); }
  return r; }; }
{ const _bmi29market = buildMapImage; buildMapImage = function () { const r = _bmi29market.apply(this, arguments); try { mapDraw29market(); } catch (e) { err29market('map2', e); } return r; }; }
{ const _uhr29market = updateHR; updateHR = function (dt) { _uhr29market.apply(this, arguments); try { tick29market(dt); } catch (e) { err29market('tick', e); } }; }
{ const _ia29market = interactables; interactables = function () {
  const L = _ia29market.apply(this, arguments);
  try {
    const F = FT29market;
    if (F.on) { if (F.ph === 'ready' && P.onFoot) { const it = F.it || (F.it = { x: 0, z: 0, r: 3, label: 'HOLD TO THROW (turn to aim)', go: fetchAct29market }); it.x = P.x; it.z = P.z; L.push(it); } return L; }
    if (MS || HR.chase) return L;
    const px = P.onFoot ? P.x : car.x, pz = P.onFoot ? P.z : car.z;
    if (MK29market.built && Math.abs(px - MK29market.cx) < 26 && Math.abs(pz - MK29market.cz) < 24) for (let i = 0; i < STALLS29market.length; i++) { const st = STALLS29market[i]; L.push(st.it || (st.it = { x: st.fx, z: st.fz, r: 2.7, label: 'LAMP MARKET: ' + st.name, go: () => stallPanel29market(i) })); }
    if (DP29market.built && P.onFoot && Math.abs(px - DP29market.cx) < 30 && Math.abs(pz - DP29market.cz) < 24) { const K = DP29market, best = (S.r29market && S.r29market.best) | 0;
      if (!K.binIt || K.binBest !== best) { K.binBest = best; K.binIt = { x: K.bin[0], z: K.bin[1] + 1.3, r: 2.8, label: 'DOG PARK: PLAY FETCH' + (best ? ' (BEST ' + best + ')' : ''), go: fetchStart29market }; }
      if (!(typeof GIG !== 'undefined' && GIG.on)) L.push(K.binIt);
      for (const d of K.dogs) if (d.st === 'idle') { const it = d.it || (d.it = { x: 0, z: 0, r: 2.2, label: 'PET: ' + d.name, go: () => petDog29market(d) }); it.x = d.x; it.z = d.z; L.push(it); }
      const lo = NPCS.louie; if (LOU29market.at === 'park' && lo && lo.rig.root.visible) { const it = LOU29market.it || (LOU29market.it = { x: 0, z: 0, r: 3, label: 'PET: LOUIE', npc: lo, go: louiePet29market }); it.x = lo.x; it.z = lo.z; L.push(it); }
    }
  } catch (e) { err29market('interact', e); }
  return L; }; }
// a lucky washer takes 40% off a bust fine
{ const _ec29market = endChase; endChase = function (busted) {
  const b0 = S.busts, c0 = S.coins, r = _ec29market.apply(this, arguments);
  try { if (busted && S.busts > b0) { const fine = c0 - S.coins; if (fine > 0 && S.r29market && S.r29market.charms > 0) { const left = fineCut29market(fine), back = fine - left; if (back > 0) { S.coins += back; toast('BUSTED!\nFined $' + left + ' (the lucky washer took $' + back + ' off)', 2.8); save(); } } } } catch (e) { err29market('endChase', e); }
  return r; }; }
// the civic agent's fines get the same discount, when that file is in the build (it loads before this one)
try { if (typeof fine29civic === 'function') { const _f29market = fine29civic; fine29civic = function (amount, reason) { let a = amount; try { a = fineCut29market(amount); } catch (e) { } return _f29market.call(this, a, reason); }; M29market.civicWrapped = true; } } catch (e) { err29market('civic', e); }
// a mission is starting: Louie is home, the fetch round is over
{ const _sm29market = startMission; startMission = function (m) { try { if (FT29market.on) fetchEnd29market(false, 'A job came up.'); louieHome29market(); } catch (e) { err29market('startMission', e); } return _sm29market.apply(this, arguments); }; }
// the lantern pepper: 45% more ground covered on foot
{ const _uf29market = updateFoot; updateFoot = function (dt, t) {
  const x0 = P.x, z0 = P.z, r = _uf29market.apply(this, arguments);
  try { const D = S.r29market; if (D && D.boost > 0 && mode === 'play' && !FT29market.on && !(typeof IN7 !== 'undefined' && IN7.room)) { const dx = P.x - x0, dz = P.z - z0, l = Math.hypot(dx, dz);
    if (l > 1e-4 && l < 1) { const o = T29market.o; o.x = P.x + dx * 0.45; o.z = P.z + dz * 0.45; collideStatic(o, 0.5); P.x = o.x; P.z = o.z; if (P.rig) { P.rig.root.position.x = P.x; P.rig.root.position.z = P.z; } } } } catch (e) { err29market('boost', e); }
  return r; }; }
{ const _zn29market = zoneName; zoneName = function (x, z) {
  try { const A = MK29market, B = DP29market; if (A.built && x > A.x0 && x < A.x1 && z > A.z0 && z < A.z1 + 1.5) return 'Lamp Market'; if (B.built && x > B.x0 && x < B.x1 && z > B.z0 && z < B.z1) return 'The Dog Park'; } catch (e) { }
  return _zn29market.apply(this, arguments); }; }
} catch (e) { err29market('setup', e); }
window.__oj29market = { M29market, ITEMS29market, STALLS29market, MK29market, DP29market, FT29market, LOU29market, TK29market, st: () => st29market(), stallPanel: i => stallPanel29market(i), buy: id => buy29market(id), canBuy: id => canBuy29market(id),
  lampToggle: id => lampToggle29market(id), lampFit: f => lampFit29market(f), restock: () => restock29market(), fetchStart: () => fetchStart29market(), fetchEnd: (d, w) => fetchEnd29market(d, w), fetchAct: () => fetchAct29market(), actHeld: () => actHeld29market(),
  louieTick: dt => louieTick29market(dt), louieHome: () => louieHome29market(), louiePut: (x, z, y, a) => louiePut29market(x, z, y, a), louiePet: () => louiePet29market(), petDog: d => petDog29market(d), mapDraw: () => mapDraw29market(),
  giftTake29market, giftCount29market, fineCut29market, gy: (x, z) => gy29market(x, z), inField: (x, z, p) => inField29market(x, z, p), endChase: b => endChase(b), keys: () => keys, touch: () => touch, zone: (x, z) => zoneName(x, z) };
