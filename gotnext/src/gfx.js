// GOT NEXT — graphics: renderer, cel-shading, the lanky baller rig, drip, animation, set dressing
'use strict';
let renderer, camera, scene;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const _v = new THREE.Vector3(), _v2 = new THREE.Vector3();

function gfxInit() {
  renderer = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, IS_TOUCH ? 1.5 : 2));      /* (0.42) phones 1.75 → 1.5: about a quarter fewer pixels a frame */
  camera = new THREE.PerspectiveCamera(55, 1, 0.1, 400);
  gfxResize(); addEventListener('resize', gfxResize);
}
function gfxResize() {
  const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.fov = w < h ? 74 : 52; camera.updateProjectionMatrix();
}

// ---- cel shading: banded toon ramp + inverted-hull ink lines ----
let _ramp = null;
function ramp() {
  if (_ramp) return _ramp;
  const d = new Uint8Array([92, 92, 92, 255, 148, 148, 148, 255, 205, 205, 205, 255, 255, 255, 255, 255]);      /* four bands (0.38): the shadow side steps down instead of falling off a cliff */
  _ramp = new THREE.DataTexture(d, 4, 1, THREE.RGBAFormat); _ramp.minFilter = _ramp.magFilter = THREE.NearestFilter; _ramp.needsUpdate = true; return _ramp;
}
const _mats = {};
// rim light (0.38): a cool edge on everything cel-shaded, so players lift off the court and buildings off the sky. One shared
// colour (RIM): each scene sets it (blue-violet at night, warmer on the roof).
const RIM = { value: new THREE.Color(0x6f7dff).multiplyScalar(0.36) }, RIM_P = { value: 2.6 };
function rimOn(m) { m.onBeforeCompile = sh => { sh.uniforms.uRim = RIM; sh.uniforms.uRimP = RIM_P; sh.fragmentShader = 'uniform vec3 uRim;\nuniform float uRimP;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', '{ float fr = 1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0); outgoingLight += uRim * pow(fr, uRimP); }\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'rim'; return m; }
function setRim(hex, k) { RIM.value.set(hex).multiplyScalar((k === undefined ? 0.32 : k) * 1.12); }
function toon(c, emissive) {
  const k = c + '|' + (emissive || '');
  if (!_mats[k]) { _mats[k] = rimOn(new THREE.MeshToonMaterial({ color: c, gradientMap: ramp() })); if (emissive) { _mats[k].emissive = new THREE.Color(emissive); _mats[k].emissiveIntensity = 0.9; } }
  return _mats[k];
}
function flat(c, opts) { const k = 'f' + c + JSON.stringify(opts || 0); if (!_mats[k]) _mats[k] = new THREE.MeshBasicMaterial(Object.assign({ color: c }, opts || {})); return _mats[k]; }
const INK = new THREE.MeshBasicMaterial({ color: 0x0b0b12, side: THREE.BackSide });
// a trim colour that reads against the base: lighter on dark cloth, darker on light cloth
function trimOf(c, k) { const col = new THREE.Color(c), l = col.r * 0.3 + col.g * 0.59 + col.b * 0.11; col.offsetHSL(0, 0, k !== undefined ? (l > 0.5 ? -Math.abs(k) : Math.abs(k)) : (l > 0.5 ? -0.28 : 0.3)); return '#' + col.getHexString(); }
function blobTex() { return geoTex('blobTex', () => canvasTex(128, 128, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); })); }
// the shadow stays on the floor when the body leaves it, and shrinks and fades the higher he goes
function shadowStep(R, y) { if (!R || !R.shadow) return; const s = R.shadow, k = clamp(1 - y * 0.55, 0.3, 1); s.position.y = 0.016 - y / (R.root.scale.y || 1); s.scale.setScalar(0.7 + 0.3 * k); s.material.opacity = 0.55 * k; }
// a sky (0.38): a dome that goes from the night up top to a haze at the horizon, instead of one flat colour
function skyDome(sc, top, mid, low) { const g = new THREE.SphereGeometry(190, 24, 14), cs = [], c0 = new THREE.Color(top), c1 = new THREE.Color(mid), c2 = new THREE.Color(low), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 190, c = y > 0.18 ? c1.clone().lerp(c0, Math.min(1, (y - 0.18) / 0.6)) : c2.clone().lerp(c1, Math.max(0, (y + 0.05) / 0.23)); cs.push(c.r, c.g, c.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); m.renderOrder = -10; sc.add(m); return m; }
function ink(mesh, k) { const o = new THREE.Mesh(mesh.geometry, INK); o.scale.setScalar(k || 1.08); mesh.add(o); return mesh; }
const _geo = {};
function geo(k, f) { return _geo[k] || (_geo[k] = f()); }
function capsule(r, len) { return geo('c' + r.toFixed(3) + len.toFixed(3), () => new THREE.CapsuleGeometry(r, Math.max(0.01, len - 2 * r), 3, 8)); }
function box(w, h, d) { return geo('b' + w + ',' + h + ',' + d, () => new THREE.BoxGeometry(w, h, d)); }
function sph(r, ws, hs) { return geo('s' + r + ',' + (ws || 10), () => new THREE.SphereGeometry(r, ws || 10, hs || 8)); }
function cyl(rt, rb, h, n, open) { return geo('y' + rt + ',' + rb + ',' + h + ',' + (n || 10) + (open ? 'o' : ''), () => new THREE.CylinderGeometry(rt, rb, h, n || 10, 1, !!open)); }
function M(g, m, x, y, z, parent) { const o = new THREE.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); if (parent) parent.add(o); return o; }
function grp(parent, x, y, z) { const g = new THREE.Group(); g.position.set(x || 0, y || 0, z || 0); if (parent) parent.add(g); return g; }

function baseLights(sc, sky, ground, sunC, amb) {
  sc.add(new THREE.HemisphereLight(sky, ground, amb || 1.5));
  const d = new THREE.DirectionalLight(sunC || 0xffffff, 2.2); d.position.set(6, 14, 8); sc.add(d);
}

// ---- text / signs ----
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function sign(text, w, h, fg, bg, opts) {
  opts = opts || {};
  const tex = canvasTex(512, Math.round(512 * h / w), (x, W, H) => {
    x.fillStyle = bg || '#0c0c16'; x.fillRect(0, 0, W, H);
    if (opts.border !== false) { x.strokeStyle = fg; x.lineWidth = 10; x.strokeRect(9, 9, W - 18, H - 18); }
    const lines = text.split('\n'); let fs = Math.min(H / (lines.length * 1.25), 120);
    x.font = `900 expanded ${fs}px Archivo, Impact, 'Arial Black', sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    let mw = 0; for (const l of lines) mw = Math.max(mw, x.measureText(l).width);
    if (mw > W - 50) { fs *= (W - 50) / mw; x.font = `900 expanded ${fs}px Archivo, Impact, 'Arial Black', sans-serif`; }
    x.shadowColor = fg; x.shadowBlur = 18; x.fillStyle = fg;
    lines.forEach((l, i) => x.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * fs * 1.1));
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
  return m;
}

// printed graphics on drip: a wordmark on a chest or a cap. Two lines with \n. Fitted to the width, cached per text and colour.
function printTex(text, fg, wide) {
  return geoTex('prt' + text + fg + (wide ? 'w' : ''), () => canvasTex(wide ? 256 : 128, 128, (x, w, h) => { x.clearRect(0, 0, w, h); const lines = String(text).split('\n'); let fs = lines.length > 1 ? 54 : 92;
    x.font = `900 ${fs}px Archivo, "Arial Black", Impact, sans-serif`; let mw = 0; for (const l of lines) mw = Math.max(mw, x.measureText(l).width); if (mw > w - 14) fs *= (w - 14) / mw;
    x.font = `900 ${fs}px Archivo, "Arial Black", Impact, sans-serif`; x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
    lines.forEach((l, i) => x.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * fs * 1.02)); }));
}
const _prtGeo = () => geo('numPlane', () => new THREE.PlaneGeometry(1, 1));
function printOn(parent, text, fg, x, y, z, sw, sh, back) { const m = M(_prtGeo(), new THREE.MeshBasicMaterial({ map: printTex(text, fg, sw / sh > 1.5), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), x, y, z, parent); m.scale.set(sw, sh, 1); if (back) m.rotation.y = Math.PI; return m; }

// Body proportions, all 1 (or the default share) in the game. The model lab edits these live; numbers that look right
// there get copied back here. leg/torso/arm scale lengths; thighShare/upperArm split a limb between its two bones.
const PROP_DEFAULT = { leg: 1, thighShare: 0.5, torso: 1, arm: 1, upperArm: 0.5, shoulder: 1, hips: 1, head: 1, neck: 1, limb: 1, hand: 1, foot: 1 };
const PROP = Object.assign({}, PROP_DEFAULT);
// =====================================================================
//  THE RIG — thin, long-limbed, built out of joints so drip snaps on
// =====================================================================
function makeRig(spec, lowDetail) {
  const b = spec.build.body, worn = spec.worn || {};
  const P = PROP, H = b.h * 0.0254, wS = 1 + b.w * 0.2, aS = 1 + b.s * 0.07, lW = wS * P.limb;
  const skin = toon(SKINS[spec.build.skin || 0]);
  const hero = !lowDetail && (spec.mine || (typeof MT !== 'undefined' && !!MT) || (typeof W === 'undefined' || !W || W.kind !== 'hub'));      /* (0.41) shorts stripes and shoe detail: players in a game and you; not the thirty people standing round the Block */
  const D = s => DRIPS[worn[s]] || null;
  const R = { H, joints: {}, cur: {}, spec, extraYaw: 0, prof: typeof animProfile === 'function' ? animProfile(spec) : null };
  const legLen = H * 0.5 * P.leg, thigh = legLen * P.thighShare, shin = legLen * (1 - P.thighShare), torso = H * 0.29 * P.torso, armLen = H * 0.39 * aS * P.arm, up = armLen * P.upperArm, fore = armLen * (1 - P.upperArm);
  const shW = 0.21 * (0.92 + 0.08 * wS) * (H / 1.95) * P.shoulder, hipW = 0.095 * wS * P.hips;
  const root = new THREE.Group(); R.root = root;
  const out = lowDetail ? (m => m) : ink;
  const hips = grp(root, 0, legLen, 0); R.legLen = legLen;
  const spine = grp(hips, 0, 0, 0);
  const top = D('top') || DRIPS.t_tank, bot = D('bottom') || DRIPS.b_basic;
  // torso: shoulders wider than waist, flattened front to back
  const loH = torso * 0.46, upH = torso * 0.54, midR = lerp(0.115 * wS, shW * 0.98, 0.42);
  const tgLo = geo('torsoLo' + shW.toFixed(3) + wS.toFixed(2) + torso.toFixed(3), () => { const g = new THREE.CylinderGeometry(midR, 0.115 * wS, loH + 0.03, 10); g.scale(1, 1, 0.6); return g; });
  const tgUp = geo('torsoUp' + shW.toFixed(3) + wS.toFixed(2) + torso.toFixed(3), () => { const g = new THREE.CylinderGeometry(shW * 0.98, midR, upH + 0.02, 10); g.scale(1, 1, 0.58); return g; });
  out(M(tgLo, toon(top.c), 0, loH / 2, 0, spine), 1.06);
  const chestJ = grp(spine, 0, loH, 0); out(M(tgUp, toon(top.c), 0, upH / 2, 0, chestJ), 1.06);
  M(cyl(0.118 * wS, 0.118 * wS, 0.03, 10), toon(top.c2 || top.c), 0, 0.03, 0, spine).scale.z = 0.62;       // hem
  if (!lowDetail && top.kind !== 'suit' && top.kind !== 'armor') { const ct = toon(top.c2 && top.c2 !== top.c ? top.c2 : trimOf(top.c)); M(cyl(shW * 0.36, shW * 0.4, 0.024, 12), ct, 0, upH + 0.004, 0.006, chestJ).scale.z = 0.72;      /* collar trim (0.39) */
    if (top.kind === 'hoodie') { M(box(shW * 0.95, upH * 0.22, 0.02), toon(trimOf(top.c, -0.08)), 0, -loH * 0.25, 0.116 * wS * 0.62 + 0.012, chestJ); for (const s3 of [-1, 1]) M(box(0.008, upH * 0.3, 0.008), toon('#f1eee6'), s3 * 0.035, upH * 0.78, 0.11 * wS * 0.6 + 0.02, chestJ); } }
  if (top.kind === 'jersey') { const st = M(geo('jstripe' + shW.toFixed(3) + midR.toFixed(3), () => { const r = lerp(midR, shW * 0.98, 0.3) + 0.004, g = new THREE.CylinderGeometry(r, r, 0.05, 14, 1, true, -1.0, 2.0); g.scale(1, 1, 0.585); return g; }), toon(top.c2), 0, upH * 0.3, 0, chestJ); st.material.side = THREE.DoubleSide; }      /* the stripe wraps the chest instead of a flat bar floating off it */
  // a number on the back (and a small one on the chest) of jerseys, tees and tanks: the same number every time for the same name
  if (!lowDetail && (top.kind === 'jersey' || top.kind === 'tee' || top.kind === 'tank' || top.kind === 'pads') && spec.name) {
    let hsh = 0; for (const ch of String(spec.name)) hsh = (hsh * 31 + ch.charCodeAt(0)) >>> 0; const num = String(hsh % 100), lum = c => { const v = new THREE.Color(c); return v.r * 0.3 + v.g * 0.59 + v.b * 0.11; }, ink0 = top.kind === 'jersey' && top.c2 ? top.c2 : (lum(top.c) > 0.45 ? '#16181c' : '#f4f1ea');
    const tex = geoTex('num' + num + ink0, () => canvasTex(128, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = ink0; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 96px Archivo, "Arial Black", Impact, sans-serif'; x.fillText(num, w / 2, h / 2 + 6); }));
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const back = M(geo('numPlane', () => new THREE.PlaneGeometry(1, 1)), mat, 0, upH * 0.5, -(0.118 * wS + 0.012), chestJ); back.rotation.y = Math.PI; back.scale.set(shW * 1.05, shW * 1.05, 1);
    if (!top.print) { const front = M(geo('numPlane', () => new THREE.PlaneGeometry(1, 1)), mat, shW * 0.38, upH * 0.66, 0.106 * wS + 0.012, chestJ); front.scale.set(shW * 0.42, shW * 0.42, 1); front.rotation.x = -0.1; }
    else back.position.y = upH * (top.kind === 'pads' ? 0.38 : 0.42);
  }
  if (!lowDetail && top.print) { const pc = top.pc || (top.c2 && top.c2 !== top.c ? top.c2 : '#f4f1ea'), fz = 0.106 * wS + (top.kind === 'puffer' ? 0.05 : top.kind === 'pads' ? 0.03 : 0.016);
    const two = top.print.includes('\n'); printOn(chestJ, top.print, pc, 0, upH * (two ? 0.52 : 0.56), fz, shW * (two ? 1.35 : 1.55), shW * (two ? 0.68 : 0.78)).rotation.x = -0.1;
    if (top.back) { const numbered = top.kind === 'jersey' || top.kind === 'tee' || top.kind === 'tank' || top.kind === 'pads'; printOn(chestJ, top.back, pc, 0, upH * (top.kind === 'pads' ? 0.74 : numbered ? 0.86 : 0.55), -(0.118 * wS + (top.kind === 'puffer' ? 0.05 : 0.016)), shW * 1.2, shW * (numbered ? 0.26 : 0.5), true); } }
  // rare tops show it (0.34): a star on the chest from EXCLUSIVE up, a glint on a GRAIL, a faint glow round a 1 OF 1
  if (!lowDetail && top.r >= 2 && top.src !== 'start' && top.kind !== 'none') { const pc2 = top.c2 && top.c2 !== top.c ? top.c2 : (top.r >= 4 ? '#ff2d78' : top.r >= 3 ? '#f2c14e' : '#c8b8ff'), fz2 = 0.106 * wS + (top.kind === 'puffer' ? 0.05 : top.kind === 'pads' ? 0.03 : 0.016), hx2 = new THREE.Color(pc2).getHex();
    if (!top.print) { const em = printOn(chestJ, '★', pc2, -shW * 0.36, upH * 0.68, fz2, shW * 0.3, shW * 0.3); if (em) em.rotation.x = -0.1; }
    if (top.r >= 3 && typeof glow === 'function') glow(top.print ? -shW * 0.5 : -shW * 0.36, top.print ? upH * 0.9 : upH * 0.68, fz2 + 0.02, hx2, 0.16, chestJ, 0.6);
    if (top.r >= 4 && typeof glow === 'function') glow(0, upH * 0.4, 0, hx2, 1.2, chestJ, 0.12); }
  // a human back instead of two stacked cans: rounded shoulder blades, the slope of the traps into the neck, a chest,
  // the small of the back and a seat. With the rest curve below (R.rest) the spine reads as an S from the side.
  { const tc = toon(top.c), bc = toon(bot.c);
    M(sph(shW * 0.6, 10, 8), tc, 0, upH * 0.52, -0.05 * wS, chestJ).scale.set(1.3, 0.95, 0.5);            // upper back
    M(sph(shW * 0.5, 10, 8), tc, 0, upH * 0.58, 0.05 * wS, chestJ).scale.set(1.45, 0.72, 0.45);          // chest
    // traps: the slope from the neck to the shoulder. Under a shirt it is shirt; in a tank it is bare
    const tank = top.kind === 'tank';
    for (const sx of [-1, 1]) { const t = M(cyl(0.028 * lW, 0.05 * lW, shW * 0.62, 6), tank ? skin : tc, sx * shW * 0.42, upH + 0.012, -0.012, chestJ); t.rotation.z = sx * 1.12; }
    M(sph(0.105 * wS, 10, 8), tc, 0, loH * 0.5, 0.018, spine).scale.set(1.02, 1.5, 0.62);               // belly / small of the back fill
    for (const sx of [-1, 1]) M(sph(0.072 * wS, 8, 6), bc, sx * 0.052 * wS, -0.045, -0.055, hips).scale.set(1, 1.05, 0.9);      // seat
  }
  // the heavier tops: plate armour (a breastplate over the chest, a backplate, a trimmed belt), a suit (a shirt and a tie
  // under the jacket front), football pads (a wide yoke across the shoulders)
  if (top.kind === 'armor') { const pc = toon(top.c), tc = toon(top.c2 || top.c);
    out(M(sph(shW * 0.62, 10, 8), pc, 0, upH * 0.52, 0.045 * wS, chestJ), 1.05).scale.set(1.5, 1.05, 0.62);
    out(M(sph(shW * 0.62, 10, 8), pc, 0, upH * 0.5, -0.05 * wS, chestJ), 1.05).scale.set(1.45, 1.0, 0.55);
    M(box(0.03, upH * 0.8, 0.02), tc, 0, upH * 0.5, 0.045 * wS + shW * 0.39, chestJ);      /* the ridge down the middle */
    out(M(cyl(0.128 * wS, 0.13 * wS, 0.06, 10), tc, 0, 0.04, 0, spine), 1.04).scale.z = 0.66;
    out(M(cyl(0.075, 0.1, 0.06, 10), tc, 0, upH + 0.005, 0.004, chestJ), 1.05).scale.z = 0.8;      /* a gorget round the neck */
    for (const sy of [0.3, 0.62]) M(box(shW * 1.25, 0.014, 0.012), tc, 0, upH * sy, 0.045 * wS + shW * 0.35 - Math.abs(sy - 0.5) * 0.06, chestJ);      /* plate seams across the chest */
    for (let i = 0; i < 2; i++) M(cyl(0.122 * wS - i * 0.004, 0.124 * wS, 0.045, 10), pc, 0, loH * (0.38 + i * 0.3), 0.004, spine).scale.z = 0.64; }      /* banded plates over the belly */
  if (top.kind === 'suit') { const fz = 0.106 * wS + 0.014;
    M(box(0.085, upH * 0.78, 0.012), toon('#f4f1e8'), 0, upH * 0.56, fz, chestJ).rotation.x = -0.12;      /* the shirt */
    M(box(0.028, upH * 0.66, 0.012), toon(top.c2 || '#c8102e'), 0, upH * 0.52, fz + 0.006, chestJ).rotation.x = -0.12;      /* the tie */
    for (const sx of [-1, 1]) { const l = M(box(0.04, upH * 0.62, 0.014), toon(top.c), sx * 0.05, upH * 0.6, fz + 0.002, chestJ); l.rotation.z = sx * 0.28; l.rotation.x = -0.12; } }      /* lapels */
  if (top.kind === 'puffer') { const pc = toon(top.c), sm = toon(top.c2 || '#16181c');      /* a padded jacket: a smooth shell over the torso, quilted channels, a zip */
    out(M(geo('pufLo' + wS.toFixed(2) + loH.toFixed(3), () => { const g = new THREE.CylinderGeometry(0.138 * wS, 0.132 * wS, loH + 0.04, 12); g.scale(1, 1, 0.74); return g; }), pc, 0, loH / 2, 0, spine), 1.04);
    out(M(geo('pufUp' + wS.toFixed(2) + upH.toFixed(3) + shW.toFixed(3), () => { const g = new THREE.CylinderGeometry(shW * 1.04, 0.14 * wS, upH + 0.03, 12); g.scale(1, 1, 0.66); return g; }), pc, 0, upH / 2, 0, chestJ), 1.04);
    for (const [y, p, r] of [[loH * 0.45, spine, 0.14], [upH * 0.3, chestJ, shW * 0.84], [upH * 0.72, chestJ, shW * 0.98]]) { const q = M(geo('pufSeam' + r.toFixed(3), () => new THREE.TorusGeometry(r * (p === spine ? wS : 1), 0.004, 4, 22)), sm, 0, y, 0, p); q.rotation.x = Math.PI / 2; q.scale.set(1.02, 0.7, 1); }
    if (!top.print) M(box(0.01, upH + loH * 0.9, 0.012), sm, 0, upH / 2 - loH * 0.4, 0.116 * wS + 0.012, chestJ);      /* the zip (a printed chest has none) */
    out(M(cyl(0.07, 0.09, 0.07, 10), toon(top.c2 || top.c), 0, upH + 0.01, 0, chestJ), 1.05).scale.z = 0.85; }      /* a standing collar */
  if (top.kind === 'pads') { const yk = out(M(box(shW * 2.25, 0.075, 0.27 * wS), toon(top.c), 0, upH * 0.96, 0, chestJ), 1.05); yk.rotation.x = 0.04;
    for (const sx of [-1, 1]) out(M(sph(0.085, 8, 6), toon(top.c), sx * shW * 0.95, upH * 0.92, 0, chestJ), 1.05).scale.set(1.2, 0.7, 1.4); }
  R.rest = { spine: -0.07, chest: 0.13, neck: -0.09, head: 0.03 };      /* lumbar curve in, upper back out, head carried over the shoulders */
  const chest = grp(chestJ, 0, upH, 0);
  // neck + head
  const neck = grp(chest, 0, 0, 0); M(cyl(0.045 * P.limb, 0.05 * P.limb, 0.1 * P.neck, 8), skin, 0, 0.04 * P.neck, 0, neck);
  const head = grp(neck, 0, 0.09 * P.neck, 0);
  const hr = 0.108 * P.head;
  const fx = faceOf(spec.build), hsc = [[0.92, 1.12, 0.98], [0.87, 1.22, 0.97], [0.97, 1.1, 1.0]][fx.sh];
  const hm = out(M(sph(hr, 12, 10), skin, 0, hr * 1.05, 0.01, head), 1.07); hm.scale.set(hsc[0], hsc[1], hsc[2]);
  if (fx.sh === 2) { const jw = M(box(hr * 1.3, hr * 0.36, hr * 1.2), skin, 0, hr * 0.64, 0.02, head); jw.rotation.x = 0.1; }      /* square: a jaw with corners */
  const fz = y => 0.01 + hr * hsc[2] * Math.sqrt(Math.max(0, 1 - Math.pow((y - hr * 1.05) / (hr * hsc[1]), 2)));      /* the front of the head at height y: features sit on it, not in it */
  if (!lowDetail) {
    // eyes and brows (the brows move with the expression), ears, a nose, a mouth that grins and grimaces
    const dk = flat(0x101014), fzE = fz(hr * 1.12) + 0.001, br = [];
    for (const sx of [-1, 1]) {
      M(box(0.026, 0.034, 0.01), dk, sx * 0.04, hr * 1.12, fzE, head);
      const bw = [0.042, 0.044, 0.046, 0.046][fx.br], bh = [0.011, 0.011, 0.019, 0.014][fx.br], by = hr * (fx.sh === 1 ? 1.47 : 1.42), b = M(box(bw, bh, 0.01), dk, sx * 0.04, by, fz(by) + 0.002, head);
      b.userData.r0 = sx * [-0.04, -0.3, -0.12, 0.28][fx.br]; b.userData.y0 = b.position.y; b.userData.sx = sx; b.rotation.z = b.userData.r0; br.push(b);
      const ear = M(sph(0.024, 7, 6), skin, sx * hr * hsc[0] * 0.98, hr * 1.06, 0.0, head); ear.scale.set(0.45, 1.05, 0.8);
    }
    const nz = fz(hr * 0.97) + 0.008;
    if (fx.no === 0) M(sph(0.015, 7, 6), skin, 0, hr * 0.97, nz, head);
    else if (fx.no === 1) { const n = M(box(0.017, 0.045, 0.026), skin, 0, hr * 0.99, nz - 0.004, head); n.rotation.x = -0.25; }
    else { const n = M(box(0.034, 0.028, 0.026), skin, 0, hr * 0.94, nz - 0.004, head); n.rotation.x = -0.15; }
    const my = hr * (fx.sh === 1 ? 0.76 : 0.8), mz = fz(my) + 0.003, mg = grp(head, 0, my, mz);
    const mc = M(box(0.034, 0.009, 0.008), dk, 0, 0, 0, mg), ml = M(box(0.015, 0.009, 0.008), dk, -0.022, 0, -0.002, mg), mr = M(box(0.015, 0.009, 0.008), dk, 0.022, 0, -0.002, mg);
    R.face = { br, mc, ml, mr, ex: null, w: 0 };
    // facial hair, in the hair's colour (dark when bald)
    if (fx.fh) {
      const hh = D('hair'), fcol = hh && hh.kind !== 'bald' ? hh.c : '#1d1612', fm = fx.fh === 1 ? toon(fcol) : toon(fcol), at = (g, y, z) => M(g, fm, 0, y, z, head);
      const shell = (r, t0, tl, p) => { const m = at(geo('beard' + [r, t0, tl, p].map(v => v.toFixed(3)).join('_'), () => new THREE.SphereGeometry(r, 12, 6, Math.PI / 2 - p, p * 2, t0, tl)), hr * 1.05, 0.01); m.scale.set(hsc[0], hsc[1], hsc[2]); return m; };
      if (fx.fh === 1) { const m = shell(hr * 1.006, 1.72, 1.15, 1.25); m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = 0.45; m.renderOrder = 2; }      // stubble: a shadow on the jaw
      if (fx.fh === 2 || fx.fh === 3) M(box(0.056, 0.014, 0.014), fm, 0, my + 0.018, fz(my + 0.018) + 0.004, head);                                        // mustache (the goatee has one too)
      if (fx.fh === 2) { M(box(0.034, 0.038, 0.02), fm, 0, hr * 0.6, fz(hr * 0.6) - 0.002, head); }                                               // goatee
      if (fx.fh === 4) { shell(hr * 1.045, 1.95, 1.0, 1.45); M(box(0.058, 0.015, 0.014), fm, 0, my + 0.018, fz(my + 0.018) + 0.005, head); }       // full beard: jaw, chin, mustache
      if (fx.fh === 5) shell(hr * 1.02, 2.3, 0.32, 1.5);                                                                                // chin strap: a line along the jaw
    }
  }
  // hair
  const hair = D('hair'), hc = hair ? toon(hair.c) : null, hy = hr * 1.05;
  if (hair) switch (hair.kind) {
    case 'buzz': { const m = M(geo('buzz', () => new THREE.SphereGeometry(hr * 1.03, 12, 8, 0, 6.3, 0, 1.35)), hc, 0, hy + 0.012, 0, head); m.scale.set(0.93, 1.1, 1); m.rotation.x = -0.25; break; }
    case 'fro': out(M(sph(hr * 1.42, 12, 10), hc, 0, hy + 0.07, -0.02, head), 1.05); break;
    case 'hightop': out(M(cyl(hr * 0.98, hr * 0.9, 0.15, 10), hc, 0, hy + 0.14, -0.005, head), 1.06); break;
    case 'mohawk': out(M(box(0.035, 0.11, 0.2), hc, 0, hy + 0.13, -0.02, head), 1.1); break;
    case 'bun': M(geo('buzz', () => new THREE.SphereGeometry(hr * 1.03, 12, 8, 0, 6.3, 0, 1.35)), hc, 0, hy + 0.012, 0, head).rotation.x = -0.3; out(M(sph(0.05), hc, 0, hy + 0.12, -0.07, head)); break;
    case 'waves': { const m = M(geo('buzz', () => new THREE.SphereGeometry(hr * 1.03, 12, 8, 0, 6.3, 0, 1.35)), hc, 0, hy + 0.014, 0, head); m.scale.set(0.95, 1.12, 1.02); m.rotation.x = -0.25; for (let i = 0; i < 3; i++) { const rg = M(geo('wv' + i, () => new THREE.TorusGeometry(hr * (0.34 + i * 0.24), 0.006, 4, 16)), toon('#2c231b'), 0, hy + 0.105 - i * 0.03, -0.012, head); rg.rotation.x = Math.PI / 2 - 0.25; } break; }
    case 'cornrows': { M(geo('buzz', () => new THREE.SphereGeometry(hr * 1.03, 12, 8, 0, 6.3, 0, 1.35)), toon('#3a2a1e'), 0, hy + 0.008, 0, head).rotation.x = -0.25; for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 0.034, rw = M(geo('row', () => new THREE.TorusGeometry(hr * 1.0, 0.011, 5, 12, Math.PI * 0.9)), hc, x, hy - 0.005, -0.005, head); rw.rotation.set(0.25, Math.PI / 2, 0); rw.scale.setScalar(Math.cos(x / hr * 1.1)); } break; }
    case 'curly': { M(geo('buzz', () => new THREE.SphereGeometry(hr * 1.03, 12, 8, 0, 6.3, 0, 1.35)), hc, 0, hy + 0.005, 0, head).rotation.x = -0.3; for (let i = 0; i < 9; i++) { const a = i * 2.4, rr = 0.02 + 0.045 * ((i * 7) % 5) / 4; M(sph(0.034, 6, 5), hc, Math.cos(a) * rr, hy + 0.115 + ((i * 3) % 4) * 0.008, Math.sin(a) * rr - 0.01, head); } break; }
    case 'twists': { M(geo('buzz', () => new THREE.SphereGeometry(hr * 1.03, 12, 8, 0, 6.3, 0, 1.35)), hc, 0, hy + 0.005, 0, head).rotation.x = -0.3; const c2 = hair.c2 ? toon(hair.c2, hair.c2) : hc; for (let i = 0; i < 14; i++) { const a = i * 2.4, rr = 0.025 + 0.06 * ((i * 5) % 7) / 6, tw = M(capsule(0.011, 0.05), i % 2 ? c2 : hc, Math.cos(a) * rr, hy + 0.12, Math.sin(a) * rr - 0.01, head); tw.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); } break; }
    case 'flattop': out(M(box(hr * 1.75, 0.1, hr * 1.7), hc, 0, hy + 0.115, -0.008, head), 1.05); M(geo('buzz', () => new THREE.SphereGeometry(hr * 1.03, 12, 8, 0, 6.3, 0, 1.35)), hc, 0, hy + 0.005, 0, head).rotation.x = -0.3; break;
    case 'ponytail': { M(geo('buzz', () => new THREE.SphereGeometry(hr * 1.03, 12, 8, 0, 6.3, 0, 1.35)), hc, 0, hy + 0.012, 0, head).rotation.x = -0.3; const t = M(capsule(0.024, 0.16), hc, 0, hy - 0.03, -hr * 1.05, head); t.rotation.x = 0.55; out(t); M(sph(0.03, 6, 5), hc, 0, hy + 0.06, -hr * 0.95, head); break; }
    case 'dreads': { M(geo('buzz', () => new THREE.SphereGeometry(hr * 1.03, 12, 8, 0, 6.3, 0, 1.35)), hc, 0, hy + 0.012, 0, head).rotation.x = -0.3; for (let i = 0; i < 11; i++) { const a = Math.PI * (0.08 + 0.84 * i / 10), x = Math.cos(a) * hr * 1.02, z = -Math.sin(a) * hr * 0.98, d = M(capsule(0.014, 0.17 + ((i * 3) % 4) * 0.015), hc, x, hy - 0.09, z, head); d.rotation.set(-0.12 * Math.sin(a), 0, -0.14 * Math.cos(a)); } break; }
    case 'puffs': M(geo('buzz', () => new THREE.SphereGeometry(hr * 1.03, 12, 8, 0, 6.3, 0, 1.35)), hc, 0, hy + 0.008, 0, head).rotation.x = -0.3; for (const sx of [-1, 1]) out(M(sph(0.062, 9, 7), hc, sx * hr * 0.92, hy + 0.1, -0.03, head), 1.06); break;
    case 'pineapple': { M(geo('buzz', () => new THREE.SphereGeometry(hr * 1.03, 12, 8, 0, 6.3, 0, 1.35)), hc, 0, hy + 0.008, 0, head).rotation.x = -0.3; M(cyl(0.04, 0.045, 0.03, 8), toon('#c8482c'), 0, hy + 0.115, -0.01, head); for (let i = 0; i < 10; i++) { const a = i * 0.628, d = M(capsule(0.013, 0.1), hc, Math.cos(a) * 0.04, hy + 0.18, Math.sin(a) * 0.04 - 0.01, head); d.rotation.set(Math.sin(a) * 0.75, 0, -Math.cos(a) * 0.75); } break; }
    case 'mullet': { const m = M(geo('buzz', () => new THREE.SphereGeometry(hr * 1.03, 12, 8, 0, 6.3, 0, 1.35)), hc, 0, hy + 0.02, 0, head); m.rotation.x = -0.3; m.scale.set(1, 1.15, 1); for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.033, d = M(capsule(0.017, 0.14), hc, x, hy - 0.07, -hr * 0.98 + Math.abs(i - 2) * 0.012, head); d.rotation.x = 0.2; } break; }
    case 'braids': {
      M(geo('buzz', () => new THREE.SphereGeometry(hr * 1.03, 12, 8, 0, 6.3, 0, 1.35)), hc, 0, hy + 0.012, 0, head).rotation.x = -0.3;
      for (let i = 0; i < 7; i++) { const a = Math.PI * (0.15 + 0.7 * i / 6) + Math.PI / 2 * 0; const br = M(capsule(0.014, 0.2), i % 2 ? toon(hair.c2 || hair.c, hair.c2) : hc, Math.cos(a + Math.PI) * hr * 0.9 * (i < 3.5 ? 1 : 1), hy - 0.07, -Math.abs(Math.sin(a)) * hr * 0.85, head); br.position.x = (i - 3) * 0.03; }
      break;
    }
  }
  // headwear
  const hd = D('head');
  if (hd && hd.kind !== 'none') {
    const c = toon(hd.c, hd.kind === 'halo' ? hd.c : null), c2 = toon(hd.c2 || hd.c);
    switch (hd.kind) {
      case 'band': { const m = M(geo('band', () => new THREE.TorusGeometry(hr * 0.97, 0.016, 6, 16)), c, 0, hy + 0.055, 0.005, head); m.rotation.x = Math.PI / 2 - 0.12; break; }
      case 'cap': { const m = out(M(geo('cap', () => new THREE.SphereGeometry(hr * 1.1, 12, 8, 0, 6.3, 0, 1.5)), c, 0, hy + 0.03, 0, head), 1.05); m.scale.set(0.95, 1.05, 1.02); M(box(0.15, 0.012, 0.11), c2, 0, hy + 0.045, -hr - 0.03, head); break; }
      case 'halo': { const m = M(geo('halo', () => new THREE.TorusGeometry(0.1, 0.012, 6, 20)), flat(hd.c), 0, hy + 0.24, 0, head); m.rotation.x = Math.PI / 2; break; }
      case 'crown': { M(cyl(hr * 0.9, hr * 0.85, 0.05, 10, true), c, 0, hy + 0.11, 0, head).material.side = THREE.DoubleSide; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; M(geo('cpt', () => new THREE.ConeGeometry(0.025, 0.07, 4)), i % 2 ? c2 : c, Math.cos(a) * hr * 0.86, hy + 0.165, Math.sin(a) * hr * 0.86, head); } break; }
      case 'helm': { const m = out(M(geo('helm', () => new THREE.SphereGeometry(hr * 1.16, 12, 8, 0, 6.3, 0, 1.75)), c, 0, hy, -0.005, head), 1.05); m.scale.set(1, 1.08, 1.04);
        M(box(0.03, 0.07, hr * 2.0), c2, 0, hy + hr * 1.2, -0.01, head);      /* the crest */
        M(cyl(hr * 1.17, hr * 1.17, 0.03, 12), c2, 0, hy + 0.015, -0.005, head);      /* the brow band */
        M(box(0.024, 0.1, 0.022), c, 0, hr * 0.98, hr * 1.06, head);      /* the nose guard */
        for (const sx of [-1, 1]) { const ck = M(box(0.05, 0.09, 0.02), c, sx * hr * 0.72, hr * 0.85, hr * 0.78, head); ck.rotation.y = sx * 0.7; } break; }      /* cheek guards */
      case 'lid': { const m = out(M(geo('lid', () => new THREE.SphereGeometry(hr * 1.24, 14, 9, 0, 6.3, 0, 1.95)), c, 0, hy - 0.005, -0.012, head), 1.05); m.scale.set(1, 1.06, 1.08);
        M(box(0.045, 0.012, hr * 2.2), c2, 0, hy + hr * 1.29, -0.02, head).rotation.x = 0.06;      /* the stripe */
        const fm = toon(hd.c3 || '#d8dce2'); for (const yy of [0.62, 0.86]) M(box(hr * 1.5, 0.014, 0.014), fm, 0, hr * yy, hr * 1.2, head);      /* the facemask */
        for (const sx of [-1, 0, 1]) M(box(0.014, hr * 0.42, 0.014), fm, sx * hr * 0.32, hr * 0.74, hr * 1.2 - Math.abs(sx) * 0.02, head);
        for (const sx of [-1, 1]) M(cyl(0.028, 0.028, 0.01, 8), toon(hd.c2), sx * hr * 1.2, hr * 1.0, 0, head).rotation.z = Math.PI / 2; break; }      /* ear holes */
      case 'hood': { const m = out(M(geo('hood', () => new THREE.SphereGeometry(hr * 1.3, 12, 9, Math.PI / 2 + 0.75, Math.PI * 2 - 1.5, 0, 2.2)), c, 0, hy - 0.01, -0.03, head), 1.04); m.material.side = THREE.DoubleSide; m.scale.set(1, 1.1, 1.05); break; }
      case 'captain': { M(cyl(hr * 1.55, hr * 1.55, 0.02, 3), c, 0, hy + 0.1, -0.01, head).rotation.y = Math.PI / 6; out(M(cyl(hr * 0.88, hr * 0.98, 0.1, 10), c, 0, hy + 0.15, -0.01, head), 1.05); M(cyl(hr * 0.99, hr * 0.99, 0.022, 10), c2, 0, hy + 0.115, -0.01, head); break; }      /* a tricorn: the brim is a triangle */
      case 'beanie': { const m = out(M(geo('beanie', () => new THREE.SphereGeometry(hr * 1.1, 12, 8, 0, 6.3, 0, 1.45)), c, 0, hy + 0.035, -0.005, head), 1.05); m.scale.set(0.96, 1.18, 1.02); M(cyl(hr * 1.07, hr * 1.07, 0.04, 12), c2, 0, hy + 0.05, -0.005, head); out(M(sph(0.032, 7, 6), c2, 0, hy + hr * 1.35, -0.01, head)); break; }
      case 'antenna': { M(cyl(0.006, 0.006, 0.26, 5), c, 0.05, hy + 0.2, -0.02, head); M(sph(0.022), flat(hd.c2), 0.05, hy + 0.34, -0.02, head); break; }
      case 'eagle': { out(M(sph(hr * 1.22, 12, 10), c, 0, hy + 0.03, -0.01, head), 1.05); const bk = M(geo('beak', () => new THREE.ConeGeometry(0.045, 0.14, 6)), c2, 0, hy + 0.0, hr + 0.07, head); bk.rotation.x = Math.PI / 2 + 0.25; for (const sx of [-1, 1]) M(sph(0.02), flat(0x101014), sx * 0.06, hy + 0.07, hr * 1.02, head); break; }
    }
  }
  if (!lowDetail && hd && hd.print && (hd.kind === 'cap' || hd.kind === 'beanie')) printOn(head, hd.print, hd.pc || hd.c2 || '#f4f1ea', 0, hy + (hd.kind === 'cap' ? 0.08 : 0.06), hr * (hd.kind === 'cap' ? 1.1 : 1.09), 0.12, 0.06).rotation.x = -0.25;
  const fc = D('face');
  if (fc && fc.kind !== 'none' && !(hd && hd.kind === 'eagle')) {
    const ey = hr * 1.12, fz = hr + 0.008;
    switch (fc.kind) {
      case 'shades': for (const sx of [-1, 1]) M(box(0.058, 0.036, 0.016), toon(fc.c), sx * 0.042, ey, fz, head); M(box(0.03, 0.008, 0.012), toon(fc.c), 0, ey + 0.008, fz, head); break;
      case 'visor': M(box(0.17, 0.04, 0.03), flat(fc.c, { transparent: true, opacity: 0.85 }), 0, ey, fz - 0.004, head); break;
      case 'mask': M(box(0.13, 0.065, 0.045), toon(fc.c), 0, ey - 0.065, fz - 0.018, head); break;
      case 'eyeblack': for (const sx of [-1, 1]) M(box(0.04, 0.014, 0.01), toon(fc.c), sx * 0.045, ey - 0.035, fz - 0.006, head); break;
      case 'patch': M(cyl(0.032, 0.032, 0.012, 10), toon(fc.c), 0.042, ey, fz + 0.002, head).rotation.x = Math.PI / 2; M(geo('band', () => new THREE.TorusGeometry(hr * 0.97, 0.008, 6, 16)), toon(fc.c), 0, ey + 0.01, 0.005, head).rotation.set(Math.PI / 2 - 0.2, 0.25, 0); break;
      case 'goggles': for (const sx of [-1, 1]) M(cyl(0.03, 0.03, 0.02, 10), toon(fc.c), sx * 0.042, ey, fz, head).rotation.x = Math.PI / 2; M(box(0.2, 0.014, 0.19), toon(fc.c2 || fc.c), 0, ey, 0, head); break;
    }
  }
  if (top.kind === 'hoodie') out(M(sph(0.1), toon(top.c), 0, 0.03, -0.09, chest), 1.06).scale.set(1.2, 0.8, 0.8);
  // arms. character faces +z, so its right arm is on -x
  const arm = D('arm');
  for (const side of ['R', 'L']) {
    const sx = side === 'R' ? -1 : 1;
    // the shoulder joint sits inside the edge of the chest, a little below its top: the arm comes out of the body instead of
    // hanging off a ball stuck on the outside of it (which read as shoulders popping out of every shirt)
    const sh = grp(chest, sx * shW * 0.86, -0.065, 0);
    out(M(capsule(0.043 * lW, up), skin, 0, -up / 2 + 0.004, 0, sh), 1.12);
    M(sph(0.05 * lW), top.kind === 'tank' ? skin : toon(top.c), 0, -0.004, 0, sh).scale.set(1, 0.92, 0.9);
    if (top.kind === 'tee' || top.kind === 'jersey' || top.kind === 'pads') M(capsule(0.052 * lW, up * (top.kind === 'tee' ? 0.55 : 0.3)), toon(top.c), 0, -up * 0.16, 0, sh);
    const longS = top.kind === 'suit' || top.kind === 'longsleeve' || top.kind === 'puffer';
    if (longS) out(M(capsule((top.kind === 'puffer' ? 0.064 : 0.05) * lW, up * 0.9), toon(top.c), 0, -up / 2 + 0.01, 0, sh), 1.06);
    if (top.kind === 'armor') { for (let i = 0; i < 2; i++) { const pd = out(M(geo('pauld', () => new THREE.SphereGeometry(0.08, 10, 6, 0, 6.3, 0, 1.5)), toon(i ? top.c2 || top.c : top.c), sx * 0.012, 0.035 - i * 0.045, 0, sh), 1.07); pd.scale.set(1.35 * lW - i * 0.08, 0.8, 1.3 * lW - i * 0.08); pd.rotation.z = sx * 0.2; } }      /* layered shoulder plates sitting on top of the shoulder */
    const el = grp(sh, 0, -up + 0.03, 0);
    out(M(capsule(0.036 * lW, fore), skin, 0, -fore / 2 + 0.02, 0, el), 1.13);
    if (longS) { out(M(capsule(0.043 * lW, fore * 0.82), toon(top.c), 0, -fore / 2 + 0.03, 0, el), 1.07); M(cyl(0.046 * lW, 0.046 * lW, 0.03, 8), toon(top.kind === 'suit' ? '#f4f1e8' : (top.c2 || top.c)), 0, -fore + 0.085, 0, el); }
    if (top.kind === 'armor') out(M(cyl(0.047 * lW, 0.042 * lW, fore * 0.45, 8), toon(top.c2 || top.c), 0, -fore * 0.68, 0, el), 1.06);      /* bracers */
    const wr = grp(el, 0, -fore + 0.045, 0); const hand = out(M(sph(0.046), skin, 0, -0.045, 0, wr), 1.1); hand.scale.set(0.85 * P.hand, 1.35 * P.hand, 0.5 * P.hand); R.joints['wr' + side] = wr;
    if (arm && arm.kind !== 'none') {
      const ac = toon(arm.c);
      if (arm.kind === 'wrist') M(cyl(0.041 * lW, 0.041 * lW, 0.045, 8), ac, 0, -fore + 0.09, 0, el);
      if ((arm.kind === 'sleeve' && side === 'R') || arm.kind === 'sleeves') { M(capsule(0.041 * lW, fore * 0.85), ac, 0, -fore / 2 + 0.04, 0, el); M(capsule(0.048 * lW, up * 0.5), ac, 0, -up * 0.7, 0, sh); if (arm.c2) M(cyl(0.043 * lW, 0.043 * lW, 0.02, 8), flat(arm.c2), 0, -fore * 0.5, 0, el); }
    }
    R.joints['sh' + side] = sh; R.joints['el' + side] = el; R['hand' + side] = hand;
  }
  // shorts
  const sc = toon(bot.c), baggy = bot.kind === 'baggy';
  const pg = geo('pelvis' + wS.toFixed(2), () => { const g = new THREE.CylinderGeometry(0.122 * wS, 0.14 * wS, 0.16, 10); g.scale(1, 1, 0.66); return g; });
  out(M(pg, sc, 0, -0.045, 0, hips), 1.06);
  M(cyl(0.124 * wS, 0.124 * wS, 0.025, 10), toon(bot.c2 || bot.c), 0, 0.03, 0, hips).scale.z = 0.66;
  // legs
  const socks = D('socks') || DRIPS.s_low, shoes = D('shoes') || DRIPS.k_beat;
  for (const side of ['R', 'L']) {
    const sx = side === 'R' ? -1 : 1;
    const hp = grp(hips, sx * hipW, -0.04, 0);
    out(M(capsule(0.062 * lW, thigh), skin, 0, -thigh / 2 + 0.03, 0, hp), 1.1);
    const pants = bot.kind === 'pants', sl = thigh * (baggy || pants ? 0.98 : 0.62);
    out(M(geo('short' + wS.toFixed(2) + sl.toFixed(3), () => new THREE.CylinderGeometry(0.074 * lW, 0.086 * lW, sl, 8)), sc, 0, -sl / 2 + 0.03, 0, hp), 1.07);
    if (hero) { const tc = toon(bot.c2 && bot.c2 !== bot.c ? bot.c2 : trimOf(bot.c)); M(box(0.014, sl * 0.94, 0.03), tc, sx * 0.081 * lW, -sl / 2 + 0.03, 0, hp); if (!pants) M(cyl(0.0875 * lW, 0.0875 * lW, 0.018, 8), tc, 0, -sl + 0.04, 0, hp); }      /* side stripe and hem (0.39) */
    const kn = grp(hp, 0, -thigh + 0.03, 0);
    out(M(capsule(0.045 * lW, shin), skin, 0, -shin / 2 + 0.02, 0, kn), 1.12);
    if (pants) { out(M(cyl(0.064 * lW, 0.055 * lW, shin * 0.84, 8), sc, 0, -shin * 0.42 + 0.03, 0, kn), 1.06); if (bot.c2) M(cyl(0.057 * lW, 0.057 * lW, 0.02, 8), toon(bot.c2), 0, -shin * 0.84 + 0.035, 0, kn); }
    const sockH = socks.kind === 'high' ? shin * 0.62 : shin * 0.2;
    M(cyl(0.047 * lW, 0.043 * lW, sockH, 8), toon(socks.c), 0, -shin + 0.06 + sockH / 2, 0, kn);
    if (socks.c2 && socks.kind === 'high') M(cyl(0.049 * lW, 0.049 * lW, 0.025, 8), toon(socks.c2), 0, -shin + 0.04 + sockH, 0, kn);
    const foot = grp(kn, 0, -shin + 0.05, 0); R.joints['an' + side] = foot; foot.scale.setScalar(P.foot);
    out(M(box(0.095, 0.075, 0.25), toon(shoes.c), 0, -0.01, 0.055, foot), 1.1);
    M(box(0.1, 0.022, 0.26), toon(shoes.c2 || '#fff'), 0, -0.045, 0.055, foot);
    if (hero) { const t2 = toon(shoes.c2 && shoes.c2 !== shoes.c ? shoes.c2 : trimOf(shoes.c)); M(box(0.1, 0.05, 0.06), toon(trimOf(shoes.c, 0.12)), 0, -0.018, 0.16, foot); for (const s2 of [-1, 1]) M(box(0.006, 0.026, 0.13), t2, s2 * 0.049, -0.008, 0.07, foot).rotation.x = -0.22; for (let i = 0; i < 3; i++) M(box(0.05, 0.006, 0.012), toon('#f1eee6'), 0, 0.028 - i * 0.004, 0.11 - i * 0.03, foot); if (shoes.kind !== 'boot') M(box(0.098, 0.016, 0.07), t2, 0, 0.03, -0.045, foot); }      /* toe cap, swoosh stripes, laces, collar (0.39) */
    if (shoes.kind === 'high') M(cyl(0.052, 0.05, 0.08, 8), toon(shoes.c), 0, 0.045, 0, foot);
    if (shoes.kind === 'boot') { out(M(cyl(0.056, 0.054, 0.17, 8), toon(shoes.c), 0, 0.09, 0, foot), 1.06); M(cyl(0.058, 0.058, 0.02, 8), toon(shoes.c2 || shoes.c), 0, 0.17, 0, foot); }
    R.joints['hp' + side] = hp; R.joints['kn' + side] = kn; R.thigh = thigh; R.shin = shin; R.hipW = hipW;
  }
  // back
  const bk = D('back');
  if (bk && bk.kind !== 'none') {
    const c = toon(bk.c), c2 = toon(bk.c2 || bk.c);
    switch (bk.kind) {
      case 'towel': M(box(0.09, 0.2, 0.03), c, -0.07, -0.13, 0.11, hips).rotation.z = 0.1; break;
      case 'cape': { const g = grp(chest, 0, -0.02, -0.09); const m = M(box(shW * 1.9, torso * 1.6, 0.012), c, 0, -torso * 0.8, 0, g); M(box(shW * 1.9, 0.08, 0.016), c2, 0, -0.06, 0, g); g.rotation.x = 0.12; R.cape = g; m.material.side = THREE.DoubleSide; break; }
      case 'chain': { const g = grp(chest, 0, 0.0, 0.0); const ch = M(geo('chainT', () => new THREE.TorusGeometry(0.095, 0.009, 5, 22)), flat(bk.c), 0, -0.02, 0.025, g); ch.rotation.x = Math.PI / 2 - 0.55; ch.scale.set(1.05, 1.25, 1);
        const pd = M(bk.pend === 'clover' ? geo('clover', () => { const sh = new THREE.Shape(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; sh.absarc(Math.cos(a) * 0.022, Math.sin(a) * 0.022, 0.02, 0, Math.PI * 2, false); } return new THREE.ShapeGeometry(sh); }) : box(0.05, 0.06, 0.015), flat(bk.c2 || bk.c), 0, -0.115, 0.12 * wS, g); pd.rotation.x = -0.15;
        if (bk.print) printOn(g, bk.print, bk.pc || '#16181c', 0, -0.115, 0.12 * wS + 0.009, 0.045, 0.045).rotation.x = -0.15; break; }      /* a chain with a pendant on the chest */
      case 'sword': { const g = grp(chest, 0, -0.14, -0.13); g.rotation.z = 0.7; M(box(0.035, 0.62, 0.012), flat(bk.c), 0, 0.05, 0, g); M(box(0.05, 0.62, 0.03), c2, 0, 0.0, -0.012, g); M(box(0.16, 0.025, 0.035), c2, 0, 0.36, 0, g); M(cyl(0.014, 0.014, 0.13, 6), toon('#3a2a1c'), 0, 0.44, 0, g); M(sph(0.022, 6, 5), c2, 0, 0.51, 0, g); break; }      /* a sheathed blade across the back, the hilt over the right shoulder */
      case 'shield': { const g = grp(chest, 0, -0.17, -0.15); const d = out(M(cyl(0.2, 0.2, 0.035, 14), c, 0, 0, 0, g), 1.05); d.rotation.x = Math.PI / 2; M(geo('shRim', () => new THREE.TorusGeometry(0.2, 0.014, 5, 18)), c2, 0, 0, -0.019, g); M(sph(0.045, 8, 6), c2, 0, 0, -0.03, g); break; }
      case 'pack': out(M(box(0.2, 0.26, 0.09), c, 0, -0.16, -0.14, chest), 1.06); for (const sx of [-1, 1]) { M(cyl(0.035, 0.045, 0.12, 8), c2, sx * 0.06, -0.33, -0.14, chest); } break;
      case 'wings': for (const sx of [-1, 1]) { const g = grp(chest, sx * 0.06, -0.08, -0.1); const w = M(geo('wing', () => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.55, 0.3); s.lineTo(0.5, 0.05); s.lineTo(0.42, -0.1); s.lineTo(0.28, -0.22); s.lineTo(0.1, -0.3); s.lineTo(0, -0.12); return new THREE.ShapeGeometry(s); }), toon(bk.c), 0, 0, 0, g); w.material.side = THREE.DoubleSide; g.scale.x = sx; g.rotation.y = sx * 0.5; (R.wings = R.wings || []).push(g); } break;
    }
  }
  Object.assign(R.joints, { hips, spine, chest: chestJ, neck, head });
  for (const k in R.joints) R.cur[k] = [0, 0, 0];
  R.yOff = 0;
  // blob shadow
  R.shadow = M(geo('blobSoft', () => new THREE.PlaneGeometry(0.95, 0.95)), new THREE.MeshBasicMaterial({ map: blobTex(), color: 0x000000, transparent: true, opacity: lowDetail ? 0.4 : 0.55, depthWrite: false }), 0, 0.016, 0, root); R.shadow.rotation.x = -Math.PI / 2; R.shadow.renderOrder = -1;      /* soft (0.38): a gradient, not a disc */
  if (spec.bot && typeof botLook === 'function') botLook(R, skin, hr);      /* Lil Bottie: chrome, dreads, puffer (vice.js) */
  return R;
}
function handPos(R, side, out) { return R['hand' + (side || 'R')].getWorldPosition(out); }

// ---- poses. Angles in radians; x<0 swings a limb forward. Unlisted joints relax to zero. ----
const POSE = {};
function setP(p, k, x, y, z) { p[k] = [x || 0, y || 0, z || 0]; }
// ---- a real walk: joint angles through one stride, from normative gait-lab data (sagittal plane, degrees) ----
// 0 = heel strike, 0.6 = toe off (stance 60%, swing 40%). Hip: + flexion (leg in front). Knee: + flexion. Ankle: + dorsiflexion.
const GAIT_HIP = [[0, 30], [0.1, 27], [0.3, 11], [0.5, -9], [0.6, -3], [0.7, 14], [0.85, 32], [1, 30]];
const GAIT_KNEE = [[0, 4], [0.12, 17], [0.3, 8], [0.42, 5], [0.55, 22], [0.62, 40], [0.72, 60], [0.82, 46], [0.92, 14], [1, 4]];
const GAIT_ANKLE = [[0, 0], [0.08, -6], [0.3, 6], [0.45, 10], [0.55, 0], [0.62, -17], [0.72, -6], [0.85, 2], [1, 0]];
function gcurve(K, u) {           // smooth (Catmull-Rom) through the keyframes, wrapping round the cycle
  u = ((u % 1) + 1) % 1; let i = 0; while (i < K.length - 2 && K[i + 1][0] <= u) i++;
  const a = K[i], b = K[i + 1], p0 = K[i - 1] || [K[K.length - 2][0] - 1, K[K.length - 2][1]], p3 = K[i + 2] || [1 + K[1][0], K[1][1]];
  const t = (u - a[0]) / (b[0] - a[0]), t2 = t * t, t3 = t2 * t, m1 = (b[1] - p0[1]) / (b[0] - p0[0]) * (b[0] - a[0]) * 0.5, m2 = (p3[1] - a[1]) / (p3[0] - a[0]) * (b[0] - a[0]) * 0.5;
  return (2 * t3 - 3 * t2 + 1) * a[1] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * b[1] + (t3 - t2) * m2;
}
const D2R = Math.PI / 180;
function walkPose(p, o) {
  const S_ = (k, x, y, z) => { p[k] = [x || 0, y || 0, z || 0]; };
  const a = o.amp === undefined ? 1 : o.amp, ah = o.hipA === undefined ? a : o.hipA, ps = o.psi || 0, sw = o.swag || 0, th = o.thigh || 0.48, sh = o.shin || 0.48;
  let lowest = 0;
  for (const [side, off] of [['R', 0], ['L', 0.5]]) {
    const u = ps + off, hip = (11 + (gcurve(GAIT_HIP, u) - 11) * ah) * D2R, kn = (4 + (gcurve(GAIT_KNEE, u) - 4) * (0.45 + 0.55 * a)) * D2R, an = gcurve(GAIT_ANKLE, u) * a * D2R;
    S_('hp' + side, -hip, 0, side === 'R' ? -0.03 : 0.03); S_('kn' + side, kn); S_('an' + side, -(-hip + kn) - an);
    lowest = Math.max(lowest, th * Math.cos(hip) + sh * Math.cos(-hip + kn));           // the standing leg reaches the ground
  }
  p.y = (lowest - (th + sh)) * 0.78;                 /* a real walker's knees and ankles smooth the bob a little more */
  // pelvis: turns with the forward leg, the swing side drops a little; trunk counter-turns; head steady
  const c = Math.cos(2 * Math.PI * ps), s2 = Math.sin(4 * Math.PI * ps), pz = -0.04 * Math.sin(2 * Math.PI * ps) * a, py = 0.07 * c * a;
  S_('hips', 0.02, py, pz);
  for (const s of ['R', 'L']) { const h = p['hp' + s]; h[1] -= py; h[2] -= pz; }       /* the hips turn and tilt; the legs (and feet) do not go with them */
  S_('spine', 0.04, -0.03 * c * a, 0.015 * sw);
  S_('chest', 0.01 + 0.01 * s2 * a, -0.06 * c * a - 0.02 * sw, -0.03 * Math.sin(2 * Math.PI * ps) * sw * a);
  S_('neck', -0.05, 0.08 * c * a, 0); S_('head', -0.02 + 0.015 * sw * Math.abs(s2));
  // arms swing opposite the legs: the right arm is furthest forward when the left heel strikes
  for (const [side, off, k] of [['R', 0.5, 1 + 0.12 * sw], ['L', 0, 1 - 0.18 * sw]]) {
    const f = Math.cos(2 * Math.PI * (ps - off)), flex = (6 + 16 * f * k) * a * D2R, lag = Math.cos(2 * Math.PI * (ps - off) - 0.6);
    S_('sh' + side, -flex, 0, side === 'R' ? -0.09 : 0.09); S_('el' + side, -(0.28 + 0.22 * Math.max(0, lag) * a)); S_('wr' + side, -0.12 - 0.05 * sw);
  }
  p.rate = 32;
}
// ---- a real run: joint angles through one running stride (degrees), from running-biomechanics data ----
// 0 = foot strike, toe-off at 0.38 in these reference curves (re-timed below: the faster the run, the shorter the
// stance and the longer the flight). The knee folds to ~95-125 degrees in the swing; the hip drives to ~45-60.
const RUN_HIP = [[0, 28], [0.1, 22], [0.25, 6], [0.38, -12], [0.46, -8], [0.6, 20], [0.75, 44], [0.86, 48], [0.95, 36], [1, 28]];
const RUN_KNEE = [[0, 18], [0.12, 34], [0.2, 36], [0.38, 20], [0.5, 62], [0.62, 96], [0.7, 100], [0.82, 62], [0.93, 24], [1, 18]];
const RUN_ANKLE = [[0, 6], [0.12, 20], [0.2, 22], [0.38, -24], [0.5, -14], [0.7, 0], [1, 6]];
// o.psi stride phase, o.duty stance share of the stride (0.42 jog .. 0.28 sprint), o.k 0 jog .. 1 sprint,
// o.flight seconds in the air between steps, o.hipA stance hip-swing scale
// each run style's swing leg (only the leg in the air, so a planted foot never slides): extra thigh lift, extra knee fold
const RUN_LEGS = { highstep: [0.42, 0.5], bouncy: [0.1, 0.28], glide: [-0.1, -0.32], heavy: [-0.08, -0.24], low: [0.05, 0.26], lean: [0.12, 0.1], pump: [0.16, 0.16], shifty: [0.04, 0.12] };
function runPose(p, o) {
  const S_ = (k, x, y, z) => { p[k] = [x || 0, y || 0, z || 0]; };
  const ps = ((o.psi || 0) % 1 + 1) % 1, d = o.duty || 0.38, k = o.k || 0, ah = o.hipA === undefined ? 1 : o.hipA, th = o.thigh || 0.48, sh = o.shin || 0.48, full = th + sh;
  const warp = u => u < d ? u / d * 0.38 : 0.38 + (u - d) / (1 - d) * 0.62;       // stance and swing re-timed for this speed
  const leg = u => { const w = warp(((u % 1) + 1) % 1), st = w < 0.38; const sw = st ? 0 : (w - 0.38) / 0.62, land = clamp((sw - 0.8) / 0.2, 0, 1), c0 = 3 + 20 * ah;       /* the swing ends where the stance begins: no snap at foot strike */
    const hipS = gcurve(RUN_HIP, w) * (1 + 0.32 * k), hip = (st ? 3 + (gcurve(RUN_HIP, w) - 8) * ah : lerp(hipS, c0, land * land)) * D2R, kn = gcurve(RUN_KNEE, w) * (st ? 1 : 1 + 0.32 * k) * D2R, an = gcurve(RUN_ANKLE, w) * (st && w < 0.1 ? 0.4 : 1) * D2R; const lg = RUN_LEGS[o.rs], hs = !st && lg ? Math.sin(Math.PI * sw) * (0.6 + 0.4 * k) : 0, tb = !st ? Math.sin(Math.PI * sw) * (o.turbo || 0) : 0; return { hip: hip + hs * (lg ? lg[0] : 0) + tb * 0.22, kn: kn + hs * (lg ? lg[1] : 0) + tb * 0.28, an,      /* turbo drives the knee through higher */ reach: th * Math.cos(hip) + sh * Math.cos(-hip + kn) }; };
  let low = 0, stance = false;
  for (const [side, off] of [['R', 0], ['L', 0.5]]) {
    const u = ((ps + off) % 1 + 1) % 1, L = leg(u);
    S_('hp' + side, -L.hip, 0, side === 'R' ? -0.02 : 0.02); S_('kn' + side, L.kn); S_('an' + side, -(-L.hip + L.kn) - L.an);
    if (u < d) { stance = true; low = Math.max(low, L.reach); }
  }
  if (stance) p.y = low - full;
  else {      // both feet off: a short ballistic hop from the toe-off height to the next foot-strike height
    const u = ps < 0.5 ? ps : ps - 0.5, a = clamp((u - d) / (0.5 - d), 0, 1), y0 = leg(d - 0.001).reach, y1 = leg(0).reach, tf = o.flight || 0.1;
    p.y = lerp(y0, y1, a) - full + 4 * (9.8 * tf * tf / 8) * a * (1 - a);
  }
  p.y *= 0.72;          /* a runner's joints soak up some of the rise and fall: a glide, not a pogo */
  // trunk leans into the run; pelvis and shoulders counter-rotate; the head stays level
  const tbo = o.turbo || 0, c = Math.cos(2 * Math.PI * ps), lean = 0.05 + 0.2 * k + 0.12 * tbo, py = (0.06 + 0.04 * k) * c, pz = -0.05 * Math.sin(2 * Math.PI * ps);
  S_('hips', lean * 0.35, py, pz); for (const s of ['R', 'L']) { const h = p['hp' + s]; h[0] += lean * 0.35; h[1] -= py; h[2] -= pz; }
  S_('spine', lean * 0.4, -0.05 * c, 0); S_('chest', lean * 0.25, -0.13 * c, 0); S_('neck', -lean * 0.8, 0.12 * c, 0); S_('head', -0.03);
  // arms: elbows near a right angle, driven from the shoulder, opposite the legs; the hand comes up toward the chin
  for (const [side, off] of [['R', 0.5], ['L', 0]]) {
    // the upper arm swings mostly BEHIND the body (about 40 degrees back, 15-20 forward); the elbow closes as the hand
    // comes up in front and opens as it passes the hip going back
    const f = Math.cos(2 * Math.PI * (ps - off) + 0.5), fl = (-11 + (19 + 34 * k) * f) * D2R * (0.82 + 0.18 * k + 0.4 * tbo);      /* a plain run swings loose; turbo pumps */      /* a jog swings the arms loosely; a sprint pumps them */
    S_('sh' + side, -fl, 0, side === 'R' ? -0.07 : 0.07); S_('el' + side, -(1.3 + (0.25 + 0.3 * k) * Math.max(0, f) - (0.2 + 0.2 * k) * Math.max(0, -f)) * (0.85 + 0.15 * k)); S_('wr' + side, -0.05);
  }
  // run styles (the player's profile): the legs stay the measured stride, the trunk, head and arms carry the character
  const rs = o.rs; if (rs) { const sw = Math.sin(2 * Math.PI * ps), ad = (k2, x, y, z) => { const v = p[k2]; v[0] += x || 0; v[1] += y || 0; v[2] += z || 0; };
    if (rs === 'upright') { ad('spine', -lean * 0.3); ad('chest', -lean * 0.2); ad('neck', lean * 0.5); ad('elR', -0.28); ad('elL', -0.28); }      /* tall, chest up, hands high */
    else if (rs === 'lean') { ad('spine', 0.12); ad('chest', 0.06); ad('neck', -0.14); ad('shR', 0.12); ad('shL', 0.12); }      /* a sprinter's forward lean, arms driving back */
    else if (rs === 'pump') { p.shR[0] *= 1.45; p.shL[0] *= 1.45; p.elR[0] = -1.55; p.elL[0] = -1.55; ad('chest', 0, -0.1 * c, 0); }      /* big arm pump, elbows locked at ninety */
    else if (rs === 'glide') { p.shR[0] *= 0.5; p.shL[0] *= 0.5; p.elR[0] *= 0.62; p.elL[0] *= 0.62; p.chest[1] *= 0.4; p.y *= 0.88; }      /* quiet arms carried low, hardly any bounce */
    else if (rs === 'heavy') { ad('shR', 0, 0, -0.22); ad('shL', 0, 0, 0.22); ad('spine', 0.04, 0, 0.07 * sw); ad('chest', 0, 0, 0.05 * sw); p.y *= 1.1; }      /* arms wide, the trunk rocks side to side */
    else if (rs === 'bouncy') { p.y *= 1.2; ad('neck', 0.05); p.shR[0] *= 1.15; p.shL[0] *= 1.15; ad('wrR', 0.3); ad('wrL', 0.3); }      /* up on the toes, loose wrists */
    else if (rs === 'highstep') { ad('spine', -lean * 0.5); ad('chest', -0.06); ad('neck', 0.06); p.shR[0] = p.shR[0] * 1.2 - 0.25; p.shL[0] = p.shL[0] * 1.2 - 0.25; ad('elR', -0.3); ad('elL', -0.3); p.y = p.y * 1.25 + 0.012; }      /* from ON TWO: tall, chest out, hands up by the chest, prancing */
    else if (rs === 'shifty') { ad('hips', 0, 0.16 * sw, 0.05 * sw); ad('spine', 0.05, -0.1 * sw, 0); ad('chest', 0, -0.22 * sw, 0); ad('neck', 0, 0.2 * sw, 0); p.shR[0] *= 0.85; p.shL[0] *= 0.85; ad('shR', 0, 0, -0.1); ad('shL', 0, 0, 0.1); }      /* from ON TWO: hips and shoulders going, the head stays still */
    else if (rs === 'low') { ad('spine', 0.11); ad('chest', 0.05); ad('neck', -0.12); p.shR[0] *= 0.8; p.shL[0] *= 0.8; ad('elR', -0.2); ad('elL', -0.2); }      /* hunched and tight, eyes up */
  }
  p.rate = 40;
}
function blendPose(A, B, t) { const o = { y: lerp(A.y || 0, B.y || 0, t), rate: Math.max(A.rate || 16, B.rate || 16) }; const z = POSE.zero; for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) { if (k === 'y' || k === 'rate') continue; const a = A[k] || z, b = B[k] || z; o[k] = [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; } return o; }
function poseOfRaw(anim, t, o) {
  const p = { y: 0, rate: 16 }; o = o || {};
  const S_ = (k, x, y, z) => { p[k] = [x || 0, y || 0, z || 0]; };
  const armsDown = () => { S_('shR', 0.05, 0, -0.1); S_('shL', 0.05, 0, 0.1); S_('elR', -0.25); S_('elL', -0.25); S_('wrR', -0.1); S_('wrL', -0.1); };
  const legs = (hr, kr, hl, kl, spread) => { S_('hpR', hr, 0, -(spread || 0)); S_('knR', kr); S_('hpL', hl, 0, spread || 0); S_('knL', kl); S_('anR', -(hr + kr) * 0.55); S_('anL', -(hl + kl) * 0.55); };
  switch (anim) {
    case 'idle': if (o.prof) { Object.assign(p, idlePose(o.prof, t, o)); break; } { const b = Math.sin(t * 2); armsDown(); p.y = b * 0.006; S_('spine', 0.03); S_('chest', 0.02 + b * 0.02); S_('neck', -0.03); S_('hips', 0, 0, 0.03); S_('hpR', 0, 0, -0.06); S_('hpL', 0, 0, 0.1); break; }
    case 'walk': case 'run': case 'dribble': case 'slide': {
      const a = clamp(o.sp || 0, 0, 1), ph = o.ph || 0, s = Math.sin(ph), c = Math.cos(ph), amp = anim === 'slide' ? 0.35 : 0.25 + a * 0.75;
      // legs: thigh swings, knee folds on the recovery, ankle pushes off behind and dorsiflexes in front
      S_('hpR', -s * amp); S_('hpL', s * amp); S_('knR', 0.15 + amp * 1.25 * Math.max(0, -c)); S_('knL', 0.15 + amp * 1.25 * Math.max(0, c));
      S_('anR', s * amp * 0.55 + 0.1); S_('anL', -s * amp * 0.55 + 0.1);
      // trunk: lean, counter-rotate chest against hips, keep the head level
      S_('hips', 0, -s * 0.1 * amp, 0); S_('spine', 0.05 + a * 0.14); S_('chest', 0.03 + a * 0.08, s * 0.24 * amp, 0); S_('neck', -0.06 - a * 0.14, -s * 0.12 * amp, 0);
      p.y = -0.02 + 0.04 * Math.abs(s) * amp;
      S_('shR', s * amp * 0.85, 0, -0.12); S_('shL', -s * amp * 0.85, 0, 0.12); S_('elR', -0.5 - a * 1.0 - Math.max(0, -s) * 0.3); S_('elL', -0.5 - a * 1.0 - Math.max(0, s) * 0.3); S_('wrR', -0.15); S_('wrL', -0.15);
      if (anim === 'dribble') {
        const d = o.dr || 0, hand = o.hand === 'L' ? 'L' : 'R', sg = hand === 'R' ? -1 : 1, off = hand === 'R' ? 'L' : 'R';
        // a dribbling stance, not a man standing over a ball: standing still the hips sit back and the knees bend (less on the run, where the stride does it)
        const low = 1 - a * 0.6; p.y -= 0.08 + 0.1 * low; S_('spine', 0.2 + a * 0.1 + 0.1 * low); S_('chest', 0.1, s * 0.12 * amp + sg * -0.12, 0); S_('neck', -0.28 - 0.1 * low, 0, 0);
        p.knR[0] += 0.28 + 0.3 * low; p.knL[0] += 0.28 + 0.3 * low; p.hpR[0] -= 0.24 + 0.24 * low; p.hpL[0] -= 0.24 + 0.24 * low; p.hpR[2] -= 0.06 * low; p.hpL[2] += 0.06 * low;
        S_('sh' + hand, -0.5 - d * 0.22, 0, sg * 0.24); S_('el' + hand, -0.55 - d * 0.75); S_('wr' + hand, 0.5 - d * 1.0);     // the wrist snaps the ball down
        S_('sh' + off, -0.8, 0, sg * 0.12); S_('el' + off, -1.4); S_('wr' + off, -0.2); p.rate = 22;                     // off arm bent across in front, shielding the ball
      }
      if (anim === 'slide') { const up = o.up ? 1 : 0; p.y = -0.16; S_('hips', 0.05, 0, 0); legs(-0.6 - s * 0.16, 1.0, -0.6 + s * 0.16, 1.0, 0.36); S_('spine', 0.14); S_('chest', 0.1); S_('neck', -0.22);
        S_('shR', up ? -2.9 : -0.35, 0, up ? -0.15 : -1.05); S_('shL', -0.35, 0, 1.05); S_('elR', up ? -0.2 : -0.45); S_('elL', -0.55); S_('wrR', up ? 0.3 : -0.4); S_('wrL', -0.4);
        // the hands the right stick picked: both high (a wall), one high with the other low for the drive, or both low and digging
        const hs = o.hs, w = Math.sin((o.ph || 0) * 2) * 0.12;      /* the hands stay alive, small stabs with the slide */
        if (hs === 'B') { S_('shR', -2.85, 0, -0.2); S_('shL', -2.85, 0, 0.2); S_('elR', -0.25); S_('elL', -0.25); S_('wrR', 0.3); S_('wrL', 0.3); S_('neck', -0.3); }
        else if (hs === 'R' || hs === 'L') { const h = hs, l = h === 'R' ? 'L' : 'R', sg = h === 'R' ? -1 : 1;
          S_('sh' + h, -2.9 + w * 0.5, 0, sg * 0.3); S_('el' + h, -0.15); S_('wr' + h, 0.35); S_('sh' + l, -0.55 + w, 0, -sg * 0.95); S_('el' + l, -0.4); S_('wr' + l, -0.35); S_('chest', 0.1, -sg * 0.12, 0); }
        else if (hs === 'lowR' || hs === 'lowL') { const h = hs.slice(3), l = h === 'R' ? 'L' : 'R', sg = h === 'R' ? -1 : 1; p.y = -0.2; S_('spine', 0.3); S_('neck', -0.35);
          S_('sh' + h, -1.0 + w * 1.5, 0, sg * 0.25); S_('el' + h, -0.2); S_('wr' + h, -0.5); S_('sh' + l, -0.75 - w, 0, -sg * 0.55); S_('el' + l, -0.35); S_('wr' + l, -0.4); S_('chest', 0.15, -sg * 0.18, 0); } }
      break;
    }
    case 'shoot': case 'fake': {
      const u = clamp(t / (o.rel || 0.6), 0, 1.6), k = o.kick ? 1 : 0, lefty = o.prof && o.prof.hand === 'L';
      Object.assign(p, shotPose(o.prof, u, o.n, true));       /* traditional / high / quick, blended by the player's profile (anim.js) */
      if (k && u >= 0.45) { if (u < 1) { S_('hpL', -0.9, 0, 0.04); S_('knL', 0.62); } else { S_('hpL', -1.1, 0, 0.03); S_('knL', 0.3); } }      /* The Lawsuit: the leg kick */
      if (o.fadeA && u >= 0.45) {        // fadeaway: hips back, shoulders back, the off leg kicks out front for balance
        const a = o.fadeA, fs = o.fadeS || 0; if (fs) { S_('hips', -0.1, 0, fs * 0.2); S_('spine', -0.16, 0, fs * 0.22); S_('chest', -0.14, 0, fs * 0.16); }      /* a drift fade leans to the side it is going */
        if (!fs) S_('hips', -0.14 * a); S_('spine', -0.24 * a); S_('chest', -0.2 * a); S_('neck', 0.16 * a); S_('hpR', 0.12, 0, -0.04); S_('knR', 0.12); S_('hpL', -1.0 * a, 0, 0.08); S_('knL', 0.75 * a); S_('anL', 0.45); S_('anR', 0.85);
      }
      if (o.sideS && u < 0.45) { const d = o.sideS; S_('hips', 0, 0, -d * 0.18); S_('spine', 0.1, 0, d * 0.12); legs(-0.45, 0.8, -0.45, 0.8, 0.26); }   // side-step: wide and low, the body follows the hips
      if (anim === 'shoot' && !o.fadeA && !o.sideS) {      // variant pools: the same jumper does not look identical twice running
        const ad = (k2, x, y, z) => { const v = p[k2] || (p[k2] = [0, 0, 0]); v[0] += x || 0; v[1] += y || 0; v[2] += z || 0; };
        if (u < 0.42) { const g = 1 - u / 0.42;      // the gather: 1 a one-two step in, 2 a hop onto both feet, 3 a turn into it
          if (o.gf === 1) { ad('hpR', -0.35 * g); ad('knR', 0.3 * g); ad('hpL', 0.22 * g); ad('chest', 0, 0.12 * g, 0); }
          else if (o.gf === 2) { ad('knR', 0.25 * g); ad('knL', 0.25 * g); ad('hpR', -0.16 * g); ad('hpL', -0.16 * g); p.y = (p.y || 0) - 0.05 * g; }
          else if (o.gf === 3) { ad('hips', 0, 0.4 * g, 0); ad('chest', 0, 0.25 * g, 0); ad('hpL', 0, 0, 0.1 * g); } }
        if (u > 1.05) { const f = clamp((u - 1.05) / 0.25, 0, 1);      // the follow-through: 1 the arm drops early, 2 held high while the guide hand falls, 3 pointing after it
          if (o.ft === 1) { ad('shR', 1.5 * f); ad('elR', -0.5 * f); ad('wrR', 0.6 * f); }
          else if (o.ft === 2) { ad('wrR', -0.25 * f); ad('neck', -0.12 * f); ad('shL', 1.0 * f); ad('elL', 0.3 * f); }
          else if (o.ft === 3) { ad('shR', 0.35 * f); ad('wrR', 0.9 * f); ad('shL', 1.2 * f); ad('chest', 0, -0.1 * f, 0); } }
        if (u > 1.3) { const l2 = clamp((u - 1.3) / 0.2, 0, 1);      // the landing: 1 one foot and a step, 2 soft and deep
          if (o.ld === 1) { ad('hpR', -0.25 * l2); ad('knR', 0.3 * l2); ad('hpL', 0.15 * l2); }
          else if (o.ld === 2) { ad('knR', 0.3 * l2); ad('knL', 0.3 * l2); ad('hpR', -0.2 * l2); ad('hpL', -0.2 * l2); ad('spine', 0.08 * l2); } }
      }
      p.rate = anim === 'fake' ? 30 : 24; if (lefty) Object.assign(p, mirrorPose(p)); break;
    }
    case 'floater': legs(-1.2, 1.4, 0.25, 0.25); S_('anL', 0.8); S_('spine', 0.05); S_('chest', -0.08); S_('neck', -0.15); S_('shR', -2.7, 0, 0.1); S_('elR', -0.5); S_('wrR', t > 0.2 ? -1.1 : 0.8); S_('shL', -0.5, 0, 0.5); S_('elL', -1.1); p.rate = 22; break;
    case 'layup': {
      const eu = o.euro || 0, u = o.u || 0, k = o.kind || 'lay', rel = u > 0.7;
      legs(0.3, 0.3, -1.3, 1.5); S_('anR', 0.9); S_('hips', 0, 0, -eu * 0.25); S_('spine', 0.08, 0, -eu * 0.15); S_('chest', -0.05, -eu * 0.3, 0); S_('neck', -0.2); S_('shR', -2.95, 0, 0.1 + eu * 0.2); S_('elR', -0.18); S_('wrR', rel ? -0.9 : 0.6); S_('shL', -0.5, 0, 0.45); S_('elL', -1.1); p.rate = 18;
      if (k === 'finger') {          // long reach out in front, the ball rolls off the fingertips, palm up
        legs(0.35, 0.2, -1.45, 1.2); S_('spine', -0.02); S_('chest', -0.1); S_('neck', -0.3); S_('shR', -2.35, 0, 0.05); S_('elR', -0.04); S_('wrR', rel ? 1.1 : 0.2, rel ? 1.2 : 0, 0); S_('shL', -0.3, 0, 0.6); S_('elL', -0.7);
      } else if (k === 'reverse') {  // back to the rim: arch, look up over the shoulder, reach back over the head
        legs(0.2, 0.45, -1.15, 1.45); S_('spine', -0.12); S_('chest', -0.28, 0.25, 0); S_('neck', -0.6, 0.35, 0); S_('shR', -3.45, 0, -0.15); S_('elR', -0.25); S_('wrR', rel ? -1.0 : 0.3); S_('shL', -0.7, 0, 0.7); S_('elL', -0.9);
      } else if (k === 'scoop') {    // underhand from low, under the shot-blocker's arm
        const sw = clamp((u - 0.25) / 0.5, 0, 1); legs(0.3, 0.35, -1.2, 1.55); S_('spine', 0.28); S_('chest', 0.12); S_('neck', -0.35); S_('shR', -0.25 - sw * 1.95, 0, 0.15); S_('elR', -0.12); S_('wrR', 1.25); S_('shL', -0.9, 0, 0.75); S_('elL', -1.35); p.rate = 22;
      } else if (k === 'hang') {     // hang and adjust: up, tuck, pull the ball down while the blocker goes by, then reach and release late
        if (u < 0.28) { legs(0.2, 0.4, -1.2, 1.5); S_('shR', -1.9, 0, 0.15); S_('shL', -1.7, 0, -0.15); S_('elR', -1.0); S_('elL', -1.0); }
        else if (u < 0.68) { legs(-1.3, 1.85, -1.15, 1.75, 0.1); S_('spine', 0.28); S_('chest', 0.12); S_('neck', -0.45); S_('shR', -0.45, 0, 0.2); S_('shL', -0.5, 0, -0.2); S_('elR', -1.6); S_('elL', -1.6); S_('wrR', 0.5); S_('wrL', 0.5); }
        else { legs(-0.2, 0.35, -0.5, 0.6); S_('spine', -0.05); S_('chest', -0.15); S_('neck', -0.35); S_('shR', -2.85, 0, 0.1); S_('elR', -0.12); S_('wrR', u > 0.86 ? -0.9 : 0.5); S_('shL', -1.2, 0, 0.7); S_('elL', -1.5); }
        p.rate = 22;
      } else if (k === 'switch') {   // switch hands in the air: right hand high, both meet in front, the left finishes away from the defender
        legs(0.25, 0.35, -1.25, 1.5);
        if (u < 0.42) { S_('shR', -2.3, 0, -0.35); S_('elR', -0.4); S_('wrR', 0.4); S_('shL', -0.8, 0, 0.5); S_('elL', -1.2); S_('chest', -0.05, 0.25, 0); }
        else if (u < 0.6) { S_('shR', -1.4, 0, 0.2); S_('shL', -1.4, 0, -0.2); S_('elR', -1.3); S_('elL', -1.3); S_('chest', 0, 0, 0); }
        else { S_('shL', -2.95, 0, 0.1); S_('elL', -0.15); S_('wrL', u > 0.8 ? -0.9 : 0.5); S_('shR', -1.35, 0, -0.85); S_('elR', -1.6); S_('chest', -0.08, -0.35, 0); S_('hips', 0, -0.15, 0); }
        S_('neck', -0.3); p.rate = 24;
      } else if (k === 'under') {    // up and under: shown high, pulled down under the blocker's arm, laid in underhand on the far side
        if (u < 0.36) { legs(0.25, 0.35, -1.25, 1.5); S_('shR', -2.7, 0, 0.12); S_('elR', -0.5); S_('wrR', 0.6); S_('shL', -2.2, 0, -0.2); S_('elL', -1.0); S_('chest', -0.1); }
        else if (u < 0.66) { legs(-0.7, 1.4, -0.9, 1.5, 0.08); S_('spine', 0.34, 0.2, 0); S_('chest', 0.16, 0.25, 0); S_('neck', -0.45); S_('shR', -0.5, 0, 0.3); S_('shL', -0.6, 0, -0.3); S_('elR', -1.5); S_('elL', -1.5); S_('wrR', 0.6); S_('wrL', 0.6); }
        else { legs(0.3, 0.3, -0.7, 0.9); S_('spine', 0.1, -0.2, 0); S_('chest', 0, -0.3, 0); S_('neck', -0.4); S_('shR', -2.35, 0, 0.45); S_('elR', -0.1); S_('wrR', 1.25); S_('shL', -0.9, 0, 0.8); S_('elL', -1.3); }
        p.rate = 24;
      } else if (k === 'over') {     // over the top: leaning away, arm all the way up, a high soft one over his hand
        legs(0.15, 0.25, -1.0, 1.3); S_('hips', -0.08); S_('spine', -0.2); S_('chest', -0.22); S_('neck', -0.45); S_('shR', -3.25, 0, 0.08); S_('elR', -0.06); S_('wrR', rel ? -1.3 : 0.9); S_('shL', -1.4, 0, 0.7); S_('elL', -1.6); S_('wrL', 0.2); p.rate = 20;
      } else if (k === 'quick') {    // early, off the wrong foot: short arm, flicked up before the blocker loads
        legs(-1.25, 1.45, 0.3, 0.3); S_('anL', 0.9); S_('spine', 0.12); S_('chest', 0.02); S_('neck', -0.3); S_('shR', -2.3, 0, 0.2); S_('elR', -0.75); S_('wrR', rel ? -1.0 : 0.7); S_('shL', -0.7, 0, 0.5); S_('elL', -1.3); p.rate = 28;
      } else if (k === 'spin') {     // spin in the air: tucked through the turn, then a long reach on the far side
        if (u < 0.6) { legs(-0.9, 1.5, -0.8, 1.4, 0.08); S_('spine', 0.2); S_('chest', 0.1); S_('neck', -0.3); S_('shR', -1.0, 0, 0.25); S_('shL', -1.0, 0, -0.25); S_('elR', -1.6); S_('elL', -1.6); }
        else { legs(0.3, 0.3, -0.9, 1.1); S_('spine', -0.04); S_('chest', -0.14); S_('neck', -0.35); S_('shR', -2.9, 0, 0.12); S_('elR', -0.14); S_('wrR', u > 0.82 ? -0.9 : 0.5); S_('shL', -0.8, 0, 0.7); S_('elL', -1.1); }
        p.rate = 26;
      } else if (k === 'power') {    // two feet, two hands, square to the glass
        legs(-0.35, 0.75, -0.35, 0.75, 0.1); S_('anR', 0.7); S_('anL', 0.7); S_('spine', 0.04); S_('chest', -0.12); S_('neck', -0.3); S_('shR', -2.85, 0, 0.18); S_('shL', -2.85, 0, -0.18); S_('elR', -0.35); S_('elL', -0.35); S_('wrR', rel ? -0.7 : 0.5); S_('wrL', rel ? -0.7 : 0.5); p.rate = 20;
      }
      // contested: the off arm comes up and out to keep the defender off the ball (one-handed finishes only)
      if (o.cont && k !== 'scoop' && k !== 'hang' && k !== 'switch' && u > 0.15) {      // in traffic (the photos at the rim): the off forearm comes up as a shield, the body leans away, the ball goes up on the far side
        const w = clamp((u - 0.15) / 0.15, 0, 1), to = (k2, v3) => { const v = p[k2] || (p[k2] = [0, 0, 0]); for (let i = 0; i < 3; i++) v[i] = lerp(v[i], v3[i], w); };
        to('shL', [-1.35, 0, 0.75]); to('elL', [-1.75, 0, 0]); to('wrL', [0.2, 0, 0]); const sp = p.spine || (p.spine = [0, 0, 0]); sp[2] += 0.1 * w; const ch = p.chest || (p.chest = [0, 0, 0]); ch[1] -= 0.18 * w;
        if (k === 'power' || k === 'over' || k === 'quick' || k === 'under' || k === 'spin') { const r = p.shR || (p.shR = [0, 0, 0]); r[0] = Math.min(r[0], -2.7 * w + r[0] * (1 - w)); r[2] += 0.12 * w; const e = p.elR || (p.elR = [0, 0, 0]); e[0] = lerp(e[0], -0.25, w); } }      /* two hands on the way up, but at the top it is one arm, long, away from him */
      if (o.blocked) { S_('shR', -1.5, 0, -0.55); S_('elR', -0.5); S_('wrR', 0.6); S_('spine', -0.2); S_('chest', -0.25); S_('neck', 0.15); p.rate = 30; }
      break;
    }
    case 'hop': {                    // the hop step: gather to the chest, both feet off, land together low
      const u = clamp(o.u || 0, 0, 1);
      if (u < 0.72) { const e = Math.sin(Math.PI * u / 0.72); legs(-0.5 - e * 0.25, 0.75 + e * 0.35, -0.4 - e * 0.2, 0.7 + e * 0.3, 0.1); S_('anR', 0.6); S_('anL', 0.6); }
      else { p.y = -0.09; legs(-0.62, 1.05, -0.62, 1.05, 0.16); }
      S_('spine', 0.32); S_('chest', 0.14); S_('neck', -0.4); S_('shR', -0.85, 0, 0.25); S_('shL', -0.85, 0, -0.25); S_('elR', -1.65); S_('elL', -1.65); S_('wrR', 0.45); S_('wrL', 0.45); p.rate = 26; break;
    }
    case 'dunk': {
      const u = o.u || 0, st = o.style || 'twohand', slam = u > 0.72, hang = u > 0.8 || !!o.onRim;
      // one-hand dunks leave off one foot: the drive knee comes up, the take-off leg trails straight with the toe pointed.
      // two-hand dunks jump off both, knees tucked. Hanging after the slam, the legs dangle.
      const oneFoot = st !== 'twohand' && st !== 'clutch' && st !== 'reverse' && st !== 'squat' && st !== 'hangtwo';
      if (hang && st === 'squat') legs(-1.45, 1.7, -1.35, 1.65, 0.15);
      else if (hang && st === 'hangtwo') legs(-0.75, 1.15, -0.65, 1.05, 0.1);
      else if (st === 'hammer' && !hang) { legs(0.45, 0.9, 0.3, 0.7, 0.08); S_('anR', 0.6); S_('anL', 0.6); }      /* both feet kicked back, body like a bow */
      else if (hang) legs(-0.3, 0.45, -0.12, 0.3, 0.06);
      else if (st === 'contact') { legs(0.15, 0.35, -1.75, 2.0, 0.06); S_('anR', 0.65); }        // the knee goes up into the defender
      else if (st === 'scratch') { legs(0.35, 1.5, 0.2, 1.35, 0.1); S_('anR', 0.6); S_('anL', 0.6); }   // feet kicked up behind
      else if (oneFoot) { legs(0.18, 0.4, -1.35, 1.75, 0.06); S_('anR', 0.65); }
      else legs(-0.75, 1.1, -0.6, 1.0, 0.12);
      S_('spine', slam ? 0.22 : -0.1); S_('chest', slam ? 0.3 : -0.18); S_('neck', slam ? 0.2 : -0.22);      /* a slight arch on the way up, not a back bend */
      if (st === 'twohand') { const a = slam ? -1.95 : -2.9; S_('shR', a, 0, 0.12); S_('shL', a, 0, -0.12); S_('elR', slam ? -0.2 : -1.2); S_('elL', slam ? -0.2 : -1.2); S_('wrR', slam ? -0.9 : 0.5); S_('wrL', slam ? -0.9 : 0.5); }
      else if (st === 'hammer') {    // basic: arm locked straight overhead, then the whole body snaps down with it
        S_('shR', slam ? -1.75 : -3.3, 0, 0.02); S_('elR', slam ? -0.05 : -0.1); S_('wrR', slam ? -1.1 : 0.3); S_('shL', slam ? -0.2 : -1.1, 0, 0.8); S_('elL', -0.6); S_('spine', slam ? 0.45 : -0.32); S_('chest', slam ? 0.4 : -0.3); S_('neck', slam ? 0.25 : -0.35); p.rate = 30; }
      else if (st === 'lean') {      // basic: coming across the rim, the body laid out sideways, one hand
        S_('hips', 0, 0, slam ? 0.06 : 0.17); S_('spine', slam ? 0.2 : -0.1, 0, slam ? 0.05 : 0.16); S_('chest', slam ? 0.25 : -0.2, 0.2, slam ? 0 : 0.12); S_('shR', slam ? -1.9 : -3.05, 0, -0.25); S_('elR', slam ? -0.15 : -0.4); S_('wrR', slam ? -1.0 : 0.5); S_('shL', 0.2, 0, 0.75); S_('elL', -0.4); }
      else if (st === 'hangtwo') {   // basic: two hands, then pull up and hang a beat
        const a = slam ? (hang ? -2.9 : -2.0) : -3.3; S_('shR', a, 0, 0.14); S_('shL', a, 0, -0.14); S_('elR', slam ? (hang ? -0.9 : -0.25) : -0.95); S_('elL', slam ? (hang ? -0.9 : -0.25) : -0.95); S_('wrR', slam ? -0.6 : 0.5); S_('wrL', slam ? -0.6 : 0.5); if (hang) { S_('spine', 0.1); S_('neck', -0.35); } }
      else if (st === 'tip') {       // basic putback: one long arm, caught at the top and pushed straight back down
        S_('shR', slam ? -2.2 : -3.2, 0, 0.05); S_('elR', slam ? -0.1 : -0.15); S_('wrR', slam ? -1.1 : 0.9); S_('shL', -1.4, 0, 0.6); S_('elL', -0.9); S_('spine', slam ? 0.1 : -0.15); S_('chest', slam ? 0.15 : -0.2); p.rate = 32; }
      else if (st === 'onehand') {   // basic, off the run: one arm straight up, the other out for balance
        S_('shR', slam ? -1.95 : -3.15, 0, 0.05); S_('elR', slam ? -0.15 : -0.3); S_('wrR', slam ? -1.0 : 0.5); S_('shL', -0.55, 0, 0.85); S_('elL', -0.75); S_('chest', slam ? 0.3 : -0.3, slam ? 0 : 0.2, 0); }
      else if (st === 'cock') {      // basic, with lift: ball cocked behind the ear, chest open, then thrown
        S_('shR', slam ? -1.9 : -3.35, 0, -0.3); S_('elR', slam ? -0.12 : -1.5); S_('wrR', slam ? -1.0 : 0.7); S_('shL', -0.9, 0, 0.7); S_('elL', -1.2); if (!slam) { S_('spine', -0.26); S_('chest', -0.38, 0.22, 0); } p.rate = 26; }
      else if (st === 'windmill') { const a = slam ? -1.95 : (0.4 - u / 0.72 * 4.4); S_('shR', a, 0, -0.1); S_('elR', -0.1); S_('wrR', slam ? -0.9 : 0); S_('shL', -0.6, 0, 0.75); S_('elL', -0.8); p.rate = 30; }
      else if (st === 'contact') {   // posterizer: ball cocked way back, forearm into the defender's chest, then through
        S_('shR', slam ? -1.8 : -3.7, 0, -0.08); S_('elR', slam ? -0.1 : -1.45); S_('wrR', slam ? -1.0 : 0.6); S_('shL', -1.35, 0, 0.45); S_('elL', -1.85); S_('wrL', 0.2);
        S_('spine', slam ? 0.38 : 0.1); S_('chest', slam ? 0.4 : 0.08); S_('neck', slam ? 0.1 : -0.45); p.rate = 26;
      }
      else if (st === 'scratch') {   // back scratcher: the ball goes behind the head until it touches the back, body arched
        S_('shR', slam ? -1.95 : -3.95, 0, -0.05); S_('elR', slam ? -0.15 : -2.45); S_('wrR', slam ? -1.0 : 0.9); S_('shL', -0.7, 0, 0.9); S_('elL', -0.8);
        if (!slam) { S_('spine', -0.3); S_('chest', -0.4); S_('neck', -0.25); }
      }
      else if (st === 'gavel') {     // the gavel: arm straight out to the side, swung up and over like a hammer
        const w = clamp(u / 0.72, 0, 1); S_('shR', slam ? -1.95 : lerp(-1.25, -3.35, w), 0, slam ? -0.1 : lerp(-1.35, -0.2, w)); S_('elR', slam ? -0.15 : -0.05); S_('wrR', slam ? -1.0 : 0.2);
        S_('shL', -0.5, 0, 0.9); S_('elL', -0.7); S_('chest', slam ? 0.3 : -0.2, 0, slam ? 0 : 0.18); S_('spine', slam ? 0.22 : -0.15, 0, slam ? 0 : 0.12); p.rate = 24;
      }
      else if (st === 'squat') {     // rim squatter: two hands, then hang on with the knees up
        const a = slam ? (hang ? -2.95 : -2.0) : -3.3; S_('shR', a, 0, 0.14); S_('shL', a, 0, -0.14); S_('elR', slam ? -0.25 : -0.95); S_('elL', slam ? -0.25 : -0.95); S_('wrR', slam ? -0.6 : 0.5); S_('wrL', slam ? -0.6 : 0.5);
        if (hang) { S_('spine', 0.15); S_('chest', 0.1); S_('neck', -0.4); }
      }
      else if (st === 'reverse') {   // back to the rim, both hands go up and back over the head, then down behind
        const a = slam ? -3.75 : -2.9; S_('shR', a, 0, 0.15); S_('shL', a, 0, -0.15); S_('elR', slam ? -0.1 : -0.7); S_('elL', slam ? -0.1 : -0.7); S_('wrR', slam ? -0.8 : 0.4); S_('wrL', slam ? -0.8 : 0.4); S_('spine', slam ? -0.3 : -0.12); S_('chest', slam ? -0.35 : -0.15); S_('neck', -0.55);
      }
      else if (st === 'cradle') {    // ball rocked on the forearm by the hip, swung up behind and over, thrown down
        const w = clamp((u - 0.42) / 0.3, 0, 1), a = slam ? -1.95 : u < 0.42 ? 0.35 : lerp(0.35, -3.7, w);
        S_('shR', a, 0, u < 0.42 ? -0.25 : -0.05); S_('elR', slam ? -0.15 : u < 0.42 ? -1.7 : -0.4); S_('wrR', slam ? -1.0 : 0.6); S_('shL', -0.7, 0, 0.8); S_('elL', -0.8); S_('chest', slam ? 0.3 : -0.25, u < 0.42 ? -0.35 : 0.1, 0); p.rate = 26;
      }
      else if (st === 'clutch') {    // up, down to the waist with the knees tucked, back up, through
        const down = u > 0.3 && u < 0.52, a = slam ? -1.95 : down ? -0.55 : -3.1;
        if (down) legs(-1.35, 1.9, -1.2, 1.8, 0.12);
        S_('shR', a, 0, 0.12); S_('shL', a, 0, -0.12); S_('elR', slam ? -0.2 : down ? -1.5 : -0.6); S_('elL', slam ? -0.2 : down ? -1.5 : -0.6); S_('wrR', slam ? -0.9 : 0.5); S_('wrL', slam ? -0.9 : 0.5); if (down) { S_('spine', 0.25); S_('chest', 0.15); S_('neck', -0.4); } p.rate = 30;
      }
      else if (st === 'legs') {      // between the legs in the air: right hand under the right thigh, left hand takes it and finishes
        const under = u > 0.22 && u < 0.56;
        if (under) { legs(-1.55, 1.25, 0.35, 1.1, 0.18); S_('spine', 0.3); S_('chest', 0.2); S_('neck', -0.35); S_('shR', -0.15, 0, 0.35); S_('elR', -0.35); S_('wrR', 0.4); S_('shL', 0.05, 0, -0.5); S_('elL', -0.3); S_('wrL', 0.5); }
        else if (u <= 0.22) { S_('shR', -1.4, 0, 0.1); S_('shL', -1.4, 0, -0.1); S_('elR', -1.1); S_('elL', -1.1); }
        else { S_('shL', slam ? -1.95 : -3.6, 0, 0.1); S_('elL', slam ? -0.15 : -1.0); S_('wrL', slam ? -1.0 : 0.6); S_('shR', -0.5, 0, -0.85); S_('elR', -0.9); }
        p.rate = 32;
      }
      else { S_('shR', slam ? -1.95 : -3.75, 0, -0.1); S_('elR', slam ? -0.15 : -1.25); S_('wrR', slam ? -1.0 : 0.6); S_('shL', -0.5, 0, 0.85); S_('elL', -0.9); }
      if (o.blocked) { S_('shR', -1.4, 0, -0.6); S_('elR', -0.6); S_('wrR', 0.6); S_('spine', -0.25); S_('chest', -0.3); S_('neck', 0.15); legs(-0.4, 0.7, -0.2, 0.5, 0.1); }   // stuffed
      p.rate = Math.max(p.rate, 22); break;
    }
    case 'jump': legs(0.05, 0.25, 0.02, 0.15, 0.05); S_('anR', 0.8); S_('anL', 0.8); S_('spine', -0.04); S_('chest', -0.1); S_('neck', -0.25); S_('shR', -3.0, 0, 0.12); S_('shL', -2.9, 0, -0.12); S_('elR', -0.1); S_('elL', -0.15); S_('wrR', 0.4); S_('wrL', 0.4); p.rate = 22;
      if (o.v === 1) { S_('shL', -0.9, 0, 0.7); S_('elL', -0.7); S_('chest', -0.1, 0.25, 0); }      /* contest variants: right hand only */
      else if (o.v === 2) { S_('shR', -0.9, 0, -0.7); S_('elR', -0.7); S_('chest', -0.1, -0.25, 0); }      /* left hand only */
      else if (o.v === 3) { S_('spine', 0.14); S_('chest', 0.05); S_('shR', -2.55, 0, 0.1); S_('shL', -2.55, 0, -0.1); legs(0.25, 0.3, 0.2, 0.25, 0.05); }      /* flying at him, both hands out front */
      else if (o.v === 4 || o.v === 5) {      /* closeout: chop steps, one hand stabbing up at the ball, the other out low for balance, body still coming forward */
        const r = o.v === 4 ? 'R' : 'L', l = r === 'R' ? 'L' : 'R', sg = r === 'R' ? 1 : -1; legs(-0.55, 0.85, 0.35, 0.55, 0.12); S_('an' + (r === 'R' ? 'L' : 'R'), 0.5);
        S_('spine', 0.22); S_('chest', 0.1, 0.18 * sg, 0); S_('neck', -0.45); S_('sh' + r, -3.05, 0, sg * 0.05); S_('el' + r, -0.08); S_('wr' + r, 0.5); S_('sh' + l, -0.55, 0, -sg * 0.85); S_('el' + l, -0.55); S_('wr' + l, 0.2); }
      break;
    case 'swat': legs(0.1, 0.3, -0.3, 0.5, 0.08); S_('anR', 0.8); S_('spine', 0.1); S_('chest', 0.15, 0.5, 0); S_('neck', -0.1); S_('shR', -1.7, 0, 0.5); S_('elR', -0.05); S_('wrR', -0.9); S_('shL', -0.4, 0, 0.6); S_('elL', -0.8); p.rate = 34; break;
    case 'steal': { const u = clamp(t / 0.3, 0, 1); p.y = -0.17; legs(-0.95, 1.05, 0.2, 0.5, 0.1); S_('spine', 0.38); S_('chest', 0.18, 0.5 - u * 1.0, 0); S_('neck', -0.4); S_('shR', -1.3, 0, -0.9 + u * 1.6); S_('elR', -0.2); S_('wrR', -0.5); S_('shL', 0.4, 0, 0.5); p.rate = 28;
      if (o.v === 1) { S_('chest', 0.18, -0.5 + u * 1.0, 0); S_('shL', -1.3, 0, 0.9 - u * 1.6); S_('elL', -0.2); S_('wrL', -0.5); S_('shR', 0.4, 0, -0.5); S_('elR', 0); }      /* the other hand */
      else if (o.v === 2) { S_('spine', 0.52); S_('chest', 0.2); S_('shR', -0.9 - u * 0.5, 0, 0.15); S_('shL', -0.9 - u * 0.5, 0, -0.15); S_('elR', -0.4); S_('elL', -0.4); }      /* both hands digging down at it */
      break; }
    case 'punch': { const u = clamp(t / 0.45, 0, 1); p.y = -0.06; legs(-0.5, 0.6, 0.25, 0.25, 0.12); S_('spine', 0.12);      // haymaker: load the right hand back, then throw it through
      if (u < 0.3) { S_('chest', 0, 0.5, 0); S_('shR', 0.55, 0, -0.35); S_('elR', -2.0); S_('shL', -1.0, 0, 0.2); S_('elL', -1.8); }
      else { S_('chest', 0.05, -0.5, 0); S_('neck', 0, 0.3, 0); S_('shR', -1.55, 0, 0.05); S_('elR', -0.08); S_('wrR', 0.1); S_('shL', -0.5, 0, 0.35); S_('elL', -1.9); }
      p.rate = 34; break; }
    case 'clothes': { Object.assign(p, poseOf('run', t, o)); S_('shR', -0.15, 0, -1.5); S_('elR', -0.08); S_('wrR', 0); S_('chest', 0.02, 0.35, 0); p.rate = 30; break; }      /* clothesline: running, the right arm straight out */
    case 'shove': p.y = -0.08; legs(-0.75, 0.75, 0.4, 0.2); S_('spine', 0.3); S_('chest', 0.15); S_('neck', -0.3); S_('shR', -1.5, 0, 0.1); S_('shL', -1.5, 0, -0.1); S_('elR', -0.1); S_('elL', -0.1); S_('wrR', 0.9); S_('wrL', 0.9); p.rate = 30; break;
    case 'pass': { const f = o.flashy; legs(-0.55, 0.55, 0.1, 0.2); S_('spine', 0.14); S_('chest', 0.1, f ? 0.6 : 0, 0); S_('neck', -0.1, f ? -0.7 : 0, 0);
      if (o.nl) { S_('chest', 0.1, -o.nl * 0.55, 0); S_('neck', -0.05, o.nl * 0.75, 0); }      /* no look: the body turned off the target, the eyes further off it */
      const k = o.pk || 'chest', u = clamp(t / 0.2, 0, 1), snap = u < 0.35 ? 0 : 1;     // load, then snap the wrists through
      if (f) { S_('shR', 0.7, 0, -0.3); S_('elR', -1.3); S_('wrR', -0.8); S_('shL', -0.4, 0, 0.5); S_('elL', -0.9); }
      else if (k === 'overhead' || k === 'lob' || k === 'skip' || k === 'entry') { S_('shR', snap ? -2.3 : -2.9, 0, 0.2); S_('shL', snap ? -2.3 : -2.9, 0, -0.2); S_('elR', snap ? -0.2 : -1.3); S_('elL', snap ? -0.2 : -1.3); S_('wrR', snap ? -0.9 : 0.6); S_('wrL', snap ? -0.9 : 0.6); S_('chest', snap ? 0.15 : -0.2); }
      else if (k === 'bounce') { S_('shR', snap ? -0.9 : -0.5, 0, 0.2); S_('shL', snap ? -0.9 : -0.5, 0, -0.2); S_('elR', snap ? -0.1 : -1.4); S_('elL', snap ? -0.1 : -1.4); S_('wrR', snap ? -1.0 : 0.5); S_('wrL', snap ? -1.0 : 0.5); S_('spine', 0.3); }
      else if (k === 'one') { S_('shR', snap ? -1.4 : -0.6, 0, 0.1); S_('elR', snap ? -0.1 : -1.6); S_('wrR', snap ? -0.9 : 0.6); S_('shL', -0.5, 0, 0.4); S_('elL', -1.0); }
      else if (!snap) { S_('shR', -0.9, 0, 0.3); S_('shL', -0.9, 0, -0.3); S_('elR', -1.8); S_('elL', -1.8); S_('wrR', 0.5); S_('wrL', 0.5); }
      else { S_('shR', -1.5, 0, 0.2); S_('shL', -1.5, 0, -0.2); S_('elR', -0.12); S_('elL', -0.12); S_('wrR', -0.7); S_('wrL', -0.7); } p.rate = 30; break; }
    case 'boxout': legs(-0.55, 0.75, -0.55, 0.75, 0.45); p.y = -0.14; S_('hips', 0.25); S_('spine', 0.22); S_('chest', 0.05); S_('neck', -0.35); S_('shR', -0.4, 0, -1.2); S_('shL', -0.4, 0, 1.2); S_('elR', -1.2); S_('elL', -1.2); S_('wrR', 0.3); S_('wrL', 0.3); p.rate = 18; break;
    case 'catch': S_('shR', -1.2, 0, 0.2); S_('shL', -1.2, 0, -0.2); S_('elR', -1.2); S_('elL', -1.2); S_('wrR', 0.5); S_('wrL', 0.5); S_('neck', -0.1);
      if (o.v === 1) { S_('shR', -2.4, 0, 0.18); S_('shL', -2.4, 0, -0.18); S_('elR', -0.6); S_('elL', -0.6); S_('neck', -0.3); }      /* reaching up for a high one */
      else if (o.v === 2) { S_('shR', -1.3, 0, -0.75); S_('elR', -0.4); S_('shL', -0.7, 0, -0.1); S_('elL', -1.4); S_('chest', 0, -0.3, 0); }      /* one hand, out to the side */
      break;
    case 'call': armsDown(); S_('shR', -2.85, 0, -0.2); S_('elR', -0.3); S_('wrR', 0.4 + Math.sin(t * 14) * 0.4); S_('neck', -0.1); break;
    case 'move': {   // each dribble move has its own shape
      const s = o.side || 0, k = o.kind || 'cross', u = clamp(o.u || 0, 0, 1), e = Math.sin(u * Math.PI);
      // a crossover in two beats. SET (first 30%): stay over the feet, dip a shoulder toward the ball side to sell it while
      // the ball hand pushes the ball low across the front. GO: the shoulders turn and the body leans into the new
      // direction, the receiving hand waits low by the lead knee, the other arm comes up to shield.
      const dS = s < 0 ? -1 : 1, set = u < 0.3, a = clamp(u / 0.3, 0, 1), b0 = clamp((u - 0.3) / 0.4, 0, 1), bb = b0 * b0 * (3 - 2 * b0);
      const hz = dS * (set ? 0.08 * a : lerp(0.08, -0.16, bb)), cy = dS * (set ? 0.22 * a : lerp(0.22, -0.32, bb)), out = h => h === 'L' ? 1 : -1, recv = dS > 0 ? 'L' : 'R', old = dS > 0 ? 'R' : 'L';
      p.y = -0.06 - 0.07 * Math.sin(Math.PI * Math.min(1, u * 1.3)); S_('hips', 0.06, 0, hz); S_('spine', 0.26, 0, hz * 0.5); S_('chest', 0.1, cy, 0); S_('neck', -0.3, -cy * 0.6, 0); legs(-0.6, 0.95, -0.6, 0.95, 0.28);
      S_('sh' + recv, -0.55, 0, out(recv) * 0.3); S_('el' + recv, -0.8); S_('wr' + recv, -0.35);
      S_('sh' + old, set ? -0.55 : -0.85, 0, -out(old) * (set ? 0.35 * a : 0.1)); S_('el' + old, set ? -0.6 : -1.3); S_('wr' + old, -0.3);
      if (k === 'tween') { legs(s > 0 ? -1.15 : -0.3, 1.0, s > 0 ? -0.3 : -1.15, 1.0, 0.3); p.y = -0.2; S_('spine', 0.4); }
      else if (k === 'behind') { S_('spine', 0.12); S_('chest', -0.05, -s * 0.5, 0); S_('shR', 0.75 * (s > 0 ? 1 : 0.2), 0, -0.35); S_('elR', -1.2); S_('shL', 0.75 * (s < 0 ? 1 : 0.2), 0, 0.35); S_('elL', -1.2); }
      else if (k === 'shammgod') {     // push the ball out with one hand (a long reach, selling that side), then the other hand rakes it back across
        p.y -= 0.04; if (set) { S_('sh' + old, -1.15, 0, out(old) * 0.45 * a); S_('el' + old, -0.25); S_('hips', 0.06, 0, dS * 0.14 * a); S_('spine', 0.3, 0, dS * 0.08 * a); }
        else S_('sh' + recv, -0.9 + 0.35 * bb, 0, out(recv) * lerp(-0.35, 0.3, bb));
      }
      else if (k === 'stepback' || k === 'moonwalk') { p.y = -0.1 + e * 0.12; legs(-0.3 - e * 0.5, 0.5 + e * 0.7, 0.35, 0.4, 0.18); S_('spine', -0.08); S_('chest', -0.1); S_('neck', -0.05); S_('hips', -0.12, 0, 0); }
      else if (k === 'hesi') { p.y = -0.04 + e * 0.05; legs(-0.2, 0.3, 0.1, 0.25, 0.14); S_('spine', 0.0); S_('chest', -0.05); S_('neck', 0.05); S_('shR', -1.3, 0, 0.1); S_('elR', -1.7); S_('shL', -1.1, 0, -0.2); S_('elL', -1.6); }
      else if (k === 'inout') {        // shoulders and the ball hand sell the cross, then come straight back
        const d = s > 0 ? 1 : -1; p.y = -0.15; legs(-0.7, 1.1, -0.7, 1.1, 0.3 + e * 0.1); S_('hips', 0.06, 0, -d * 0.2 * e); S_('chest', 0.12, -d * 0.55 * e, 0); S_('neck', -0.3, -d * 0.3 * e, 0); const h = o.hand === 'L' ? 'L' : 'R'; S_('sh' + h, -0.75, 0, -d * 0.7 * e); S_('el' + h, -0.9);
      }
      else if (k === 'killer') {       // the killer: low and wide, the whole upper body dips the wrong way first, then swings through
        const sw = set ? -a : lerp(-1, 1, bb); p.y = -0.15; legs(-0.8, 1.2, -0.8, 1.2, 0.4); S_('hips', 0.1, 0, -dS * 0.2 * sw); S_('spine', 0.34, 0, -dS * 0.1 * sw); S_('chest', 0.14, -dS * 0.35 * sw, 0); S_('neck', -0.4, dS * 0.2, 0);
      }
      else if (k === 'snatch') {       // snatch-back: a hop away while one arm yanks the ball home to the hip
        p.y = -0.08 + e * 0.15; legs(-0.25 - e * 0.35, 0.5 + e * 0.5, 0.25 + e * 0.15, 0.5 + e * 0.4, 0.16); S_('spine', -0.1); S_('chest', -0.12); S_('hips', -0.1); const h = o.hand === 'L' ? 'L' : 'R'; S_('sh' + h, 0.55 * e - 0.4 * (1 - e), 0, 0); S_('el' + h, -1.6);
      }
      else if (k === 'spin' || k === 'halfspin') { p.y = -0.15; legs(-0.6, 1.0, -0.2, 0.6, 0.15); S_('shR', -0.5, 0, 0.3); S_('elR', -1.8); S_('shL', -0.5, 0, -0.3); S_('elL', -1.8); S_('spine', 0.25); }
      p.rate = 26; break;
    }
    case 'stagger': {
      // sd: which way he bit (+1 his right, -1 his left), from the move that beat him; 0 = straight back (posterized, shoved)
      const D = o.dur || 1, sd = o.side === undefined ? 1 : o.side, sm = x => x * x * (3 - 2 * x), L = o.leg || 0.95;
      if (!o.fall) {
        // ANKLES, kept his feet: the weight goes to the outside leg, the inside knee buckles, the arms go out for balance,
        // then he turns back and scrambles to recover
        const e = sm(clamp(t / 0.18, 0, 1)) * (1 - sm(clamp((t - 0.3) / Math.max(0.2, D - 0.35), 0, 1))), r = sm(clamp((t - 0.2) / 0.35, 0, 1)) * (1 - sm(clamp((t - D + 0.25) / 0.25, 0, 1)));
        const out = sd > 0 ? 'R' : 'L', inn = sd > 0 ? 'L' : 'R', so = sd > 0 ? -1 : 1;
        p.y = -0.05 - 0.27 * e;
        S_('hips', 0.15 * e, -sd * 0.35 * r, -sd * 0.3 * e);
        S_('hp' + out, -0.3 * e, 0, so * 0.55 * e); S_('kn' + out, 0.35 * e + 0.2); S_('an' + out, 0.25 * e);
        S_('hp' + inn, -0.95 * e, 0, -so * 0.3 * e); S_('kn' + inn, 1.75 * e + 0.2); S_('an' + inn, 0.6 * e);    /* the inside knee caves in toward the other leg */
        S_('spine', 0.3 * e, 0, sd * 0.32 * e); S_('chest', 0.05, -sd * 0.45 * r, sd * 0.1 * e); S_('neck', -0.2, -sd * 0.55 * r, 0);
        S_('sh' + out, -0.5 * e, 0, so * 1.25 * e); S_('el' + out, -0.3); S_('wr' + out, 0.3 * e);
        S_('sh' + inn, -1.6 * e, 0, -so * 0.5 * e); S_('el' + inn, -0.6 * e - 0.2); S_('wr' + inn, 0.4 * e);
        p.rate = 24; break;
      }
      if (o.fall && o.kind && o.kind !== 'sit') {      // other ways to go down: 'face' (forward onto the hands and chest), 'spin' (twisted round onto a hip), 'flat' (laid out on the back, arms wide), 'knee' (to one knee, a hand down)
        const fT2 = 0.32, gT2 = Math.min(0.6, D * 0.4), f2 = sm(clamp(t / fT2, 0, 1)), g2 = sm(clamp((t - (D - gT2)) / gT2, 0, 1)), fl = -(L - 0.14), Q = { rate: 22 }; const Zq = (k, x, y, z) => { Q[k] = [x || 0, y || 0, z || 0]; };
        if (o.kind === 'face') { Q.y = fl + 0.06; Zq('hips', 1.35); Zq('spine', 0.12); Zq('chest', -0.1); Zq('neck', -0.55); Zq('hpR', 0.15, 0, -0.12); Zq('hpL', 0.05, 0, 0.14); Zq('knR', 0.25); Zq('knL', 0.6); Zq('shR', -2.5, 0, -0.5); Zq('shL', -2.3, 0, 0.6); Zq('elR', -1.2); Zq('elL', -1.0); }
        else if (o.kind === 'flat') { Q.y = fl + 0.02; Zq('hips', -1.45); Zq('spine', -0.05); Zq('neck', 0.2); Zq('hpR', 0.1, 0, -0.25); Zq('hpL', -0.25, 0, 0.3); Zq('knR', 0.2); Zq('knL', 0.9); Zq('shR', -0.3, 0, -1.35); Zq('shL', -0.2, 0, 1.4); Zq('elR', -0.3); Zq('elL', -0.5); }
        else if (o.kind === 'spin') { Q.y = fl + 0.05; Zq('hips', -0.35, 1.2 * (sd || 1), 0.75 * (sd || 1)); Zq('spine', 0.25, 0.3 * (sd || 1), 0); Zq('neck', 0, -0.6 * (sd || 1), 0); Zq('hpR', -1.1, 0, -0.2); Zq('hpL', -0.5, 0, 0.3); Zq('knR', 1.5); Zq('knL', 0.9); Zq('shR', -0.9, 0, -0.9); Zq('shL', 0.6, 0, 0.5); Zq('elR', -0.7); Zq('elL', -0.3); }
        else { Q.y = -0.42; Zq('hips', 0.25); Zq('spine', 0.4); Zq('chest', 0.15); Zq('neck', -0.35); Zq('hpR', -1.45); Zq('knR', 1.6); Zq('hpL', 0.05); Zq('knL', 1.75); Zq('anL', 0.5); Zq('shR', -0.9, 0, -0.2); Zq('elR', -0.4); Zq('shL', -0.4, 0, 0.3); Zq('elL', -1.0); }
        const dr = {}; for (const k in Q) dr[k] = Array.isArray(Q[k]) ? Q[k].map(v => v * f2) : Q[k]; dr.y = Q.y * f2 * f2; dr.rate = 22;
        const cr = { y: -0.38, rate: 22, hips: [0.2, 0, 0], hpR: [-1.3, 0, -0.1], hpL: [-1.3, 0, 0.1], knR: [1.9, 0, 0], knL: [1.9, 0, 0], anR: [-0.6, 0, 0], anL: [-0.6, 0, 0], spine: [0.45, 0, 0], chest: [0.15, 0, 0], neck: [-0.4, 0, 0], shR: [-0.6, 0, -0.2], shL: [-0.6, 0, 0.2], elR: [-0.8, 0, 0], elL: [-0.8, 0, 0] };
        const A0 = t < fT2 ? dr : Q, A1 = g2 < 0.5 ? blendPose(A0, cr, g2 * 2) : blendPose(cr, poseOf('idle', t, {}), (g2 - 0.5) * 2); for (const k in A1) p[k] = A1[k]; p.rate = 22; break;
      }
      // DOWN: legs go, he sits down hard on the side he bit to, posts a hand behind, watches the play, then gets up
      const fT = 0.3, gT = Math.min(0.55, D * 0.42), f = sm(clamp(t / fT, 0, 1)), g = sm(clamp((t - (D - gT)) / gT, 0, 1)), floor = -(L - 0.13);
      const post = sd === 0 ? 'both' : sd > 0 ? 'R' : 'L', other = sd > 0 ? 'L' : 'R';
      const sit = {}; const Z = (k, x, y, z) => { sit[k] = [x || 0, y || 0, z || 0]; };
      sit.y = floor; Z('hips', -0.05, 0, sd * 0.16); Z('hpR', -1.35, 0, -0.18); Z('hpL', -1.25, 0, 0.18); Z('knR', sd > 0 ? 0.35 : 0.9); Z('knL', sd > 0 ? 0.9 : 0.35); Z('anR', 0.35); Z('anL', 0.35);
      Z('spine', -0.3); Z('chest', -0.12, -sd * 0.3, 0); Z('neck', 0.15, sd * 0.6, 0);
      if (post === 'both') { Z('shR', 0.95, 0, -0.35); Z('shL', 0.95, 0, 0.35); Z('elR', -0.15); Z('elL', -0.15); Z('wrR', 1.0); Z('wrL', 1.0); }
      else { const so = post === 'R' ? -1 : 1; Z('sh' + post, 1.0, 0, so * 0.4); Z('el' + post, -0.12); Z('wr' + post, 1.0); Z('sh' + other, -0.65, 0, -so * 0.25); Z('el' + other, -1.0); Z('wr' + other, 0.2); }
      sit.rate = 22;
      // falling: the knees give first, the body goes down and back, the arms reach for the floor
      const drop = {}; for (const k in sit) drop[k] = Array.isArray(sit[k]) ? sit[k].map(v => v * f) : sit[k];
      drop.y = floor * f * f + (-0.12 * Math.sin(Math.PI * clamp(t / fT, 0, 1))); drop.knR = [1.3 * Math.sin(Math.PI * clamp(t / fT, 0, 1)) + sit.knR[0] * f]; drop.knL = [1.3 * Math.sin(Math.PI * clamp(t / fT, 0, 1)) + sit.knL[0] * f];
      // getting up: roll forward onto the feet into a crouch, then stand
      const crouch = { y: -0.38, rate: 22, hips: [0.2, 0, 0], hpR: [-1.3, 0, -0.1], hpL: [-1.3, 0, 0.1], knR: [1.9], knL: [1.9], anR: [-0.6], anL: [-0.6], spine: [0.45], chest: [0.15], neck: [-0.4], shR: [-0.6, 0, -0.2], shL: [-0.6, 0, 0.2], elR: [-0.8], elL: [-0.8] };
      for (const Q of [drop, crouch]) for (const k in Q) if (Array.isArray(Q[k])) Q[k] = [Q[k][0] || 0, Q[k][1] || 0, Q[k][2] || 0];
      const P0 = t < fT ? drop : sit, P1 = g < 0.5 ? blendPose(P0, crouch, g * 2) : blendPose(crouch, poseOf('idle', t, {}), (g - 0.5) * 2);
      for (const k in P1) p[k] = P1[k]; p.rate = 22; break;
    }
    case 'celeb': {
      const s = Math.sin(t * 9);
      switch (o.style) {
        case 'flexdown': legs(-0.9, 1.3, -0.9, 1.3, 0.38); p.y = -0.3; S_('spine', 0.4); S_('chest', 0.1); S_('neck', -0.3); S_('shR', -0.6, 0, -0.9); S_('elR', -2.0 + s * 0.1); S_('shL', -0.6, 0, 0.9); S_('elL', -2.0 - s * 0.1); S_('wrR', -0.5); S_('wrL', -0.5); break;      /* crab flex, low, screaming at the floor */
        case 'toosmall': legs(-0.8, 1.1, -0.6, 0.9, 0.16); p.y = -0.24; S_('spine', 0.7); S_('neck', -0.55); S_('shR', -0.75, 0, -0.1); S_('elR', -0.1); S_('wrR', 1.3 + s * 0.15); S_('shL', 0.1, 0, 0.2); S_('elL', -0.4); break;      /* hand flat by the knee: too small */
        case 'stare': armsDown(); S_('spine', 0.1); S_('chest', 0.12); S_('neck', 0.45); S_('shR', 0.15, 0, -0.25); S_('shL', 0.15, 0, 0.25); S_('elR', -0.1); S_('elL', -0.1); S_('hpR', 0, 0, -0.12); S_('hpL', 0, 0, 0.12); break;      /* stands over him and looks down */
        case 'pout': S_('shR', -0.25, 0, 0.5); S_('elR', -1.55); S_('shL', -0.25, 0, -0.5); S_('elL', -1.55); S_('spine', -0.1); S_('chest', -0.12); S_('neck', -0.2 + s * 0.04, 0.35, 0); S_('hpR', 0, 0, -0.1); S_('hpL', 0, 0, 0.14); break;      /* arms crossed, chin up, looking off */
        case 'shh': armsDown(); S_('shR', -1.3, 0, 0.35); S_('elR', -2.3); S_('wrR', 0.2); S_('neck', -0.05, s * 0.25, 0); S_('chest', -0.05); break;      /* finger to the lips, to the crowd */
        case 'rock': S_('shR', -0.9, 0, 0.5); S_('elR', -1.5); S_('shL', -0.9, 0, -0.5); S_('elL', -1.5); S_('chest', 0, s * 0.3, s * 0.1); S_('spine', 0, s * 0.12, 0); S_('neck', 0.3); break;      /* rock the baby */
        case 'nightnight': S_('shR', -1.5, 0, 0.6); S_('elR', -2.2); S_('shL', -1.4, 0, -0.5); S_('elL', -2.2); S_('neck', 0, 0, 0.45); S_('chest', 0, 0, 0.12); S_('spine', 0.05); break;      /* hands together by the cheek */
        case 'pound': { const b2 = Math.max(0, Math.sin(t * 12)); S_('shR', -0.9, 0, 0.5 - b2 * 0.2); S_('elR', -2.0 - b2 * 0.3); S_('shL', -0.2, 0, 1.2); S_('elL', -0.4); S_('chest', -0.2); S_('neck', -0.4); legs(-0.2, 0.3, -0.2, 0.3, 0.15); break; }      /* chest pound, head back */
        case 'shrug': S_('shR', -0.5, 0, -0.9); S_('elR', -1.6); S_('wrR', -1.0); S_('shL', -0.5, 0, 0.9); S_('elL', -1.6); S_('wrL', -1.0); S_('neck', 0, 0, s * 0.1); S_('chest', -0.05); break;
        case 'floor': { const b2 = Math.max(0, Math.sin(t * 10)); legs(-0.9, 1.2, -0.9, 1.2, 0.2); p.y = -0.3; S_('spine', 0.6); S_('neck', -0.5); S_('shR', -0.9 - b2 * 0.2, 0, -0.2); S_('shL', -0.9 - b2 * 0.2, 0, 0.2); S_('elR', -0.3); S_('elL', -0.3); S_('wrR', 0.8); S_('wrL', 0.8); break; }      /* slaps the floor */
        case 'shimmy': { const w2 = Math.sin(t * 15); armsDown(); S_('shR', -0.45, 0, -0.45); S_('elR', -1.5); S_('shL', -0.45, 0, 0.45); S_('elL', -1.5); S_('chest', 0.05, w2 * 0.38, 0); S_('spine', 0.12, -w2 * 0.1, 0); S_('neck', -0.1, -w2 * 0.22, 0); legs(-0.25, 0.4, -0.25, 0.4, 0.16); p.y = -0.06; break; }      /* shoulders shake */
        case 'wag': armsDown(); S_('shR', -1.9, 0, -0.1); S_('elR', -1.2); S_('wrR', 0, 0, s * 0.7); S_('neck', 0, s * 0.2, 0); S_('chest', -0.06); break;      /* finger wag: not in here */
        case 'airflex': S_('shR', -0.2, 0, -1.55); S_('elR', -2.3); S_('shL', -0.2, 0, 1.55); S_('elL', -2.3); S_('wrR', -0.6); S_('wrL', -0.6); S_('chest', -0.25); S_('neck', -0.35); S_('hpR', -0.9, 0, -0.15); S_('knR', 1.5); S_('hpL', -0.5, 0, 0.15); S_('knL', 1.2); break;      /* double bicep in the air, knees tucked */
        case 'greenbean': { const w2 = Math.sin(t * 6); S_('shR', -3.0, 0, 0.18); S_('shL', -3.0, 0, -0.18); S_('elR', -0.15); S_('elL', -0.15); S_('hips', 0, 0, w2 * 0.2); S_('spine', 0, 0, -w2 * 0.28); S_('chest', 0, 0, w2 * 0.2); S_('neck', 0, 0, -w2 * 0.15); S_('hpR', 0, 0, -0.02); S_('hpL', 0, 0, 0.02); p.y = 0.02 * Math.abs(w2); break; }      /* long and thin, hands together overhead, swaying like a stalk */
        case 'greengiant': { const st2 = Math.max(0, Math.sin(t * 4)); S_('shR', -0.25, 0, -0.75); S_('elR', -1.75); S_('wrR', 0.4); S_('shL', -0.25, 0, 0.75); S_('elL', -1.75); S_('wrL', 0.4); S_('spine', -0.16); S_('chest', -0.2); S_('neck', -0.25); S_('hpR', -0.5 * st2, 0, -0.28); S_('knR', 0.9 * st2); S_('hpL', 0, 0, 0.28); p.y = 0.02; break; }      /* fists on the hips, chest out, a slow stomp */
        case 'iceveins': armsDown(); S_('shL', -1.35, 0, 0.1); S_('elL', -0.15); S_('wrL', 0.2); S_('shR', -1.15, 0, 0.75); S_('elR', -1.35 + 0.12 * Math.max(0, s)); S_('wrR', 0.5); S_('neck', 0.3, 0.2, 0); S_('chest', 0.05, 0.12, 0); break;      /* one arm out, two fingers tapping the forearm */
        case 'fentlean': legs(-0.15, 0.55, -0.1, 0.5, 0.12); p.y = -0.06; S_('hips', 0.5); S_('spine', 0.75); S_('chest', 0.45); S_('neck', 0.6 + 0.03 * s); S_('shR', -1.3, 0, -0.08); S_('elR', -0.12); S_('shL', -1.25, 0, 0.08); S_('elL', -0.12); S_('wrR', 0.2); S_('wrL', 0.2); p.rate = 8; break;      /* folded at the waist, arms hanging, frozen there */
        case 'goggles': armsDown(); S_('shR', -1.75, 0, -0.5); S_('elR', -2.3); S_('wrR', 0.2); S_('shL', -1.75, 0, 0.5); S_('elL', -2.3); S_('wrL', 0.2); S_('neck', 0, 0.35 * Math.sin(t * 3), 0); S_('spine', -0.06); legs(-0.1, 0.2, -0.1, 0.2, 0.14); break;      /* three goggles: circles over both eyes, looking round at everybody */
        case 'bow': { const b2 = clamp(Math.sin(t * 2.6), 0, 1); armsDown(); S_('hips', 0.15 + b2 * 0.5); S_('spine', 0.2 + b2 * 0.55); S_('neck', -0.2 + b2 * 0.3); S_('shR', -0.4 - b2 * 0.3, 0, -0.9 + b2 * 0.5); S_('elR', -0.6 - b2 * 0.9); S_('shL', 0.5, 0, 0.7); S_('elL', -0.3); break; }      /* take a bow: one arm sweeps across, the other out behind */
        case 'callme': armsDown(); S_('shR', -1.5, 0, -0.6); S_('elR', -2.35); S_('wrR', 0, 0, 0.5 + s * 0.12); S_('neck', 0, 0, -0.22); S_('shL', -0.3, 0, 0.9); S_('elL', -0.2); S_('wrL', 1.2); S_('hips', 0, 0.15, 0); break;      /* phone to the ear, other hand waving them off */
        case 'pour40': armsDown(); S_('shR', -1.2, 0, -0.75); S_('elR', -0.5); S_('wrR', 0, 0, 1.3 + 0.1 * s); S_('neck', 0.5, -0.25, 0); S_('chest', 0.12, 0, 0.08); S_('spine', 0.1); S_('shL', -0.5, 0, -0.45); S_('elL', -1.6); break;      /* arm out, wrist tipped over, head down, the other hand on the heart */
        case 'salute': S_('shR', -0.7, 0, -1.25); S_('elR', -2.3); S_('wrR', 0.2); S_('shL', 0.05, 0, 0.08); S_('spine', -0.05); S_('chest', -0.08); S_('neck', -0.05); break;
        case 'count': S_('shR', -1.0, 0, 0.3); S_('elR', -1.4 + s * 0.3); S_('wrR', s * 0.8); S_('shL', -1.0, 0, -0.3); S_('elL', -1.4 - s * 0.3); S_('wrL', -s * 0.8); S_('chest', -0.1); S_('neck', 0.25); break;
        case 'eagle': S_('shR', 0, 0, -1.4 + s * 0.5); S_('shL', 0, 0, 1.4 - s * 0.5); S_('wrR', s * 0.5); S_('wrL', s * 0.5); S_('hpL', -1.2); S_('knL', 1.6); S_('chest', -0.2); S_('neck', -0.3); p.y = 0.03 * s; break;
        default: S_('shR', -0.2, 0, -1.55); S_('elR', -2.2 + s * 0.15); S_('wrR', -0.6); S_('shL', -0.2, 0, 1.55); S_('elL', -2.2 - s * 0.15); S_('wrL', -0.6); S_('spine', -0.08); S_('chest', -0.15); S_('neck', -0.3);
      }
      break;
    }
    case 'sulk': armsDown(); S_('spine', 0.12); S_('chest', 0.18); S_('neck', 0.55); S_('shR', 0.1, 0, -0.05); S_('shL', 0.1, 0, 0.05); S_('hpR', 0, 0, -0.05); break;
    case 'cheer': { const s = Math.sin(t * 8 + (o.ph || 0)); S_('shR', -2.7, 0, -0.3 + s * 0.2); S_('shL', -2.7, 0, 0.3 - s * 0.2); S_('elR', -0.5); S_('elL', -0.5); S_('wrR', s * 0.6); S_('wrL', -s * 0.6); S_('chest', -0.1); S_('neck', -0.2); p.y = 0.04 * Math.max(0, s); S_('anR', Math.max(0, s) * 0.6); S_('anL', Math.max(0, s) * 0.6); break; }
    case 'beg': { const s = Math.sin(t * 3 + (o.ph || 0)); S_('shR', -1.1, 0, 0.1); S_('elR', -0.9 + s * 0.15); S_('wrR', 1.0); S_('shL', 0.1, 0, 0.15); S_('spine', 0.2); S_('chest', 0.15); S_('neck', -0.05 + s * 0.05); p.y = -0.05; legs(-0.25, 0.3, -0.25, 0.3); break; }
    case 'dance': { const b = t * 5.7 + (o.ph || 0), s = Math.sin(b), c = Math.cos(b), s2 = Math.sin(b * 2); p.y = -0.07 + 0.05 * Math.abs(s2); S_('hips', 0, s * 0.35, s * 0.14); S_('spine', 0.05, -s * 0.15, -s * 0.06); S_('chest', 0.06, -s * 0.3, -s * 0.1); S_('neck', 0.1 * s2, s * 0.25, 0);
      S_('shR', -1.2 - c * 0.9, 0, -0.5 + s * 0.3); S_('elR', -1.3 + s * 0.5); S_('wrR', s2 * 0.6); S_('shL', -1.2 + c * 0.9, 0, 0.5 + s * 0.3); S_('elL', -1.3 - s * 0.5); S_('wrL', -s2 * 0.6);
      S_('hpR', -0.25 - Math.max(0, s) * 0.5, 0, -0.15); S_('knR', 0.4 + Math.max(0, s) * 0.8); S_('anR', Math.max(0, s) * 0.5); S_('hpL', -0.25 - Math.max(0, -s) * 0.5, 0, 0.15); S_('knL', 0.4 + Math.max(0, -s) * 0.8); S_('anL', Math.max(0, -s) * 0.5); p.rate = 20; break; }
    case 'warm': { const s = Math.sin(t * 2 + (o.ph || 0)); S_('shR', -1.25, 0, 0.15); S_('shL', -1.25, 0, -0.15); S_('elR', -0.5 + s * 0.08); S_('elL', -0.5 - s * 0.08); S_('wrR', 0.9); S_('wrL', 0.9); S_('spine', 0.1); S_('chest', 0.1); p.y = -0.03; legs(-0.15, 0.2, -0.15, 0.2); break; }
    case 'loco': {
      // walking around: one motion that blends walk → jog → sprint by real speed (o.v, m/s); legs come from the IK layer.
      // o.swag (0..1) turns the walk into a street walk: laid back with a slight constant side lean, shoulders that roll,
      // a head that leads and nods on the beat, loose arms that drag (shoulder → elbow → wrist), low bounce, hips that drop
      const v = o.v || 0, k = clamp((v - 1.4) / 4.6, 0, 1), still = clamp(v / 1.0, 0, 1), ph = o.ph || 0, s = Math.sin(ph), c = Math.cos(ph);
      const sw = (o.swag || 0) * (1 - clamp((v - 2.6) / 1.6, 0, 1)) * still;            // swag fades out as he breaks into a run
      const amp = (0.32 + 0.7 * k) * still * (1 - 0.35 * sw), lag1 = Math.sin(ph - 0.45 * sw), lag2 = Math.sin(ph - 0.9 * sw);
      const armR = 1 + 0.25 * sw, armL = 1 - 0.4 * sw;                                    // one arm swings, the other mostly hangs
      S_('shR', s * amp * armR, 0, -(0.07 + 0.06 * k) - 0.12 * sw); S_('shL', -s * amp * armL, 0, 0.07 + 0.06 * k + 0.1 * sw);
      S_('elR', -(0.18 + 1.25 * k) - 0.2 * sw - Math.max(0, -lag1) * (0.15 + 0.3 * k + 0.25 * sw) * still); S_('elL', -(0.18 + 1.25 * k) - 0.3 * sw - Math.max(0, lag1) * (0.15 + 0.3 * k) * still);
      S_('wrR', -0.12 - 0.15 * k - 0.25 * sw + lag2 * 0.3 * sw, 0, 0); S_('wrL', -0.12 - 0.15 * k - 0.35 * sw);
      const lean = (0.03 + 0.24 * k) * still - 0.09 * sw, tw = s * (0.1 + 0.12 * k + 0.12 * sw) * still, nod = Math.max(0, Math.cos(2 * ph)) * 0.07 * sw;
      S_('hips', 0, -tw * (0.7 + 0.4 * sw), s * 0.07 * sw);                              // hips turn more and drop on the swinging side
      S_('spine', lean * 0.6, 0, -0.035 * sw);                                            // a little back, a little to one side, the whole time
      S_('chest', lean * 0.4, tw, -s * 0.06 * sw);                                        // shoulders roll with the step
      S_('neck', -lean * 0.9 - 0.06 * sw + nod, -tw * 0.8, 0.03 * sw); S_('head', -0.02 - 0.05 * sw);
      p.y = (-0.012 - 0.03 * k + (0.028 * (1 - 0.6 * sw)) * Math.abs(c) * (0.5 + 0.5 * k)) * still;
      S_('hpR', -s * 0.5 * still); S_('hpL', s * 0.5 * still); S_('knR', 0.2 + 0.6 * Math.max(0, -c) * still); S_('knL', 0.2 + 0.6 * Math.max(0, c) * still);
      p.rate = 14; break;
    }
    case 'gait': walkPose(p, o); break;
    case 'hold': p.y = -0.1; legs(-0.45, 0.7, -0.35, 0.6, 0.14); S_('spine', 0.2); S_('chest', 0.08); S_('neck', -0.15); S_('shR', -0.55, 0, 0.12); S_('elR', -1.7); S_('wrR', 0.3); S_('shL', -0.65, 0, -0.28); S_('elL', -1.5); S_('wrL', 0.3); p.rate = 18; break;   /* triple threat: ball at the hip, both hands on it */
    case 'knees': { const br = Math.sin(t * 4.2), up = (t % 7) < 1.4 ? Math.sin(Math.PI * (t % 7) / 1.4) : 0;      /* gassed at a dead ball: bent over, hands on the knees, breathing hard, now and then a look up the floor */
      legs(-0.42, 0.42, -0.42, 0.42, 0.12); p.y = -0.07; S_('hips', 0.5); S_('spine', 0.42 + br * 0.04); S_('chest', 0.16 + br * 0.03); S_('neck', -0.15 - 0.55 * up);
      S_('shR', -0.62, 0, 0.08); S_('elR', -0.12); S_('wrR', 0.5); S_('shL', -0.62, 0, -0.08); S_('elL', -0.12); S_('wrL', 0.5); p.rate = 10; break; }
    case 'sprint': runPose(p, o); break;
    case 'clip': { const w = Math.sin(t * 18); S_('spine', 0.16); S_('chest', 0.06); S_('neck', 0.22, 0.25, 0);      /* the barber: clippers at the head in front of him, the other hand steadying it */
      S_('shR', -1.15, 0.2, -0.15); S_('elR', -1.35); S_('wrR', 0.25 + w * 0.22); S_('shL', -0.95, -0.2, 0.25); S_('elL', -1.0); S_('wrL', -0.2); S_('hpR', -0.05, 0, -0.08); S_('hpL', 0.05, 0, 0.08); break; }
    case 'fitlean': { const b = Math.sin(t * 1.6) * 0.015; S_('hips', 0, 0.1, 0.09); S_('spine', 0.02, 0, -0.07); S_('chest', 0.04 + b, 0.06, -0.04); S_('neck', -0.04, 0.18, 0.1);
      S_('hpR', 0.02, 0, -0.14); S_('knR', 0.04); S_('anR', -0.04); S_('hpL', -0.22, 0, 0.02); S_('knL', 0.42); S_('anL', -0.12, 0, 0);
      S_('shR', 0.25, 0, -0.32); S_('elR', -0.85); S_('wrR', 0.2); S_('shL', 0.05, 0, 0.12); S_('elL', -0.2); S_('wrL', -0.1); break; }
    case 'fitcross': { const b = Math.sin(t * 1.6) * 0.012; S_('hpR', 0, 0, -0.13); S_('hpL', 0, 0, 0.13); S_('anR', 0, 0, 0.13); S_('anL', 0, 0, -0.13); S_('spine', -0.02); S_('chest', -0.06 + b); S_('neck', -0.14);
      S_('shR', -0.7, 0.8, 0.1); S_('elR', -1.75); S_('wrR', 0.1); S_('shL', -0.65, -0.8, -0.1); S_('elL', -1.75); S_('wrL', -0.1); break; }
    case 'fithips': { const b = Math.sin(t * 1.6) * 0.012; S_('hpR', 0, 0, -0.16); S_('hpL', 0, 0, 0.16); S_('anR', 0, 0, 0.16); S_('anL', 0, 0, -0.16); S_('chest', -0.05 + b); S_('neck', -0.1);
      S_('shR', 0.35, 0.6, -0.7); S_('elR', -1.5); S_('wrR', 0.2); S_('shL', 0.35, -0.6, 0.7); S_('elL', -1.5); S_('wrL', -0.2); break; }
    case 'sit': p.y = -0.42 * (o.leg || 1); S_('hpR', -1.5, 0, -0.1); S_('hpL', -1.5, 0, 0.1); S_('knR', 1.5); S_('knL', 1.5); S_('shR', -0.4); S_('shL', -0.4); S_('elR', -0.9); S_('elL', -0.9); S_('spine', 0.05); S_('chest', 0.06); break;
  }
  // LT on defense: body up. Lower, wider, the lead hand on his hip, the other arm out for the ball
  if (o.screen) {      // a set screen: feet wide, knees bent, arms crossed tight on the chest
    const ad = (k, x, y, z) => { const v = p[k] || (p[k] = [0, 0, 0]); v[0] += x || 0; v[1] += y || 0; v[2] += z || 0; };
    ad('knR', 0.3); ad('knL', 0.3); ad('hpR', -0.2, 0, -0.16); ad('hpL', -0.2, 0, 0.16); ad('spine', 0.1); p.y = (p.y || 0) - 0.07;
    p.shR = [-0.75, 0, 0.55]; p.elR = [-1.75, 0, 0]; p.wrR = [0, 0, 0]; p.shL = [-0.75, 0, -0.55]; p.elL = [-1.75, 0, 0]; p.wrL = [0, 0, 0]; p.rate = Math.max(p.rate || 16, 20);
    if (o.screen === 2) { ad('knR', 0.22); ad('knL', 0.22); ad('hpR', -0.16); ad('hpL', -0.16); ad('spine', 0.2, 0.35, 0); ad('neck', -0.15, -0.3, 0); p.y -= 0.07; p.shR = [-1.05, 0, 0.35]; p.elR = [-1.9, 0, 0]; p.shL = [-0.35, 0, -0.3]; p.elL = [-1.5, 0, 0]; }      /* hard: lower, a shoulder turned into him, forearm braced */
    else if (o.screen === 3) { ad('knR', -0.18); ad('knL', -0.18); ad('spine', -0.08, -0.3, 0); p.y += 0.05; p.shR = [-0.25, 0, 0.3]; p.elR = [-1.2, 0, 0]; p.shL = [-1.6, 0, -0.5]; p.elL = [-0.7, 0, 0]; }      /* soft: tall, half open to the rim, a hand already up for the slip */
  }
  if (o.scrR) {      // the defender on a screen: fighting over, sliding under, or stuck on it
    const ad = (k, x, y, z) => { const v = p[k] || (p[k] = [0, 0, 0]); v[0] += x || 0; v[1] += y || 0; v[2] += z || 0; };
    if (o.scrR === 'fight') { ad('spine', 0.3, 0.5, 0); ad('chest', 0.1, 0.25, 0); ad('neck', -0.2, -0.45, 0); ad('knR', 0.2); ad('knL', 0.2); p.shR = [-2.2, 0, 0.3]; p.elR = [-0.9, 0, 0]; p.wrR = [0.5, 0, 0]; p.shL = [0.5, 0, 0.5]; p.elL = [-0.6, 0, 0]; }      /* shoulder down, arm swims over the top */
    else if (o.scrR === 'under') { ad('knR', 0.35); ad('knL', 0.35); ad('hpR', -0.3); ad('hpL', -0.3); ad('spine', 0.22, -0.3, 0); p.y = (p.y || 0) - 0.08; p.shL = [-1.1, 0, 0.9]; p.elL = [-0.4, 0, 0]; p.shR = [-0.4, 0, -0.5]; p.elR = [-1.0, 0, 0]; }      /* low, a hand out feeling for the screen */
    else { ad('spine', -0.22); ad('chest', -0.15); ad('neck', 0.2); p.shR = [-1.3, 0, -0.5]; p.elR = [-1.6, 0, 0]; p.shL = [-1.3, 0, 0.5]; p.elL = [-1.6, 0, 0]; }      /* stuck: rocked back, arms up between them */
    p.rate = Math.max(p.rate || 16, 24); }
  if (o.jolt) {      // contact: the same idea as the hit layer, small and short. The trunk takes it, the head lags, the knees give a little; the feet stay where they are
    const J = o.jolt, jt = J.t || 0, sm = x => x * x * (3 - 2 * x), e = sm(clamp(jt / 0.07, 0, 1)) * (1 - sm(clamp((jt - 0.1) / 0.38, 0, 1))), pw = (J.pw || 1) * 0.55, ad = (k, x, y, z) => { const v = p[k] || (p[k] = [0, 0, 0]); v[0] += x || 0; v[1] += y || 0; v[2] += z || 0; };
    ad('chest', J.fb * 0.3 * pw * e, J.tw * 0.55 * pw * e, 0); ad('spine', J.fb * 0.14 * pw * e, J.tw * 0.25 * pw * e, -J.tw * 0.1 * pw * e); ad('neck', -J.fb * 0.3 * pw * e, -J.tw * 0.4 * pw * e, 0); ad('hips', 0, J.tw * 0.2 * pw * e, 0); ad('knR', 0.12 * pw * e); ad('knL', 0.12 * pw * e); p.y = (p.y || 0) - 0.02 * pw * e; }
  if (anim === 'stagger' && o.hit) {
    // HIT LAYER: the same stumble or fall, driven by where and how hard he was hit. The chest turns with the push first,
    // the head lags the other way, the hips follow a beat later, each leg goes its own way, and on the floor he bounces
    // once and settles instead of freezing. tw: sideways part of the push (+ = toward his left), fb: + pushed from behind,
    // pw: how hard, s1 / s2: this fall's own randomness (which leg kicks, which knee drops).
    const H = o.hit, D = o.dur || 1, sm = x => x * x * (3 - 2 * x), ad = (k, x, y, z) => { const v = p[k] || (p[k] = [0, 0, 0]); v[0] += x || 0; v[1] += y || 0; v[2] += z || 0; };
    const e1 = sm(clamp(t / 0.1, 0, 1)) * (1 - sm(clamp((t - 0.16) / 0.5, 0, 1))), e2 = sm(clamp((t - 0.09) / 0.16, 0, 1)) * (1 - sm(clamp((t - 0.34) / 0.55, 0, 1))), pw = H.pw || 1, tw = H.tw || 0, fb = H.fb || 0;
    ad('chest', fb * 0.26 * pw * e1, tw * 0.62 * pw * e1, 0); ad('spine', fb * 0.12 * pw * e1, tw * 0.3 * pw * e1, -tw * 0.1 * pw * e1); ad('neck', -fb * 0.34 * pw * e1, -tw * 0.5 * pw * e1 + tw * 0.4 * pw * e2, 0);
    ad('hips', 0, tw * 0.5 * pw * e2, tw * 0.08 * pw * e2);
    // arms: the one on the side he was hit from is thrown across the body, the other flies up and out
    { const near = tw > 0 ? 'R' : 'L', far = tw > 0 ? 'L' : 'R', sn = tw > 0 ? -1 : 1, m = Math.max(Math.abs(tw), Math.abs(fb) * 0.6) * pw; ad('sh' + near, -0.35 * m * e1, 0, -sn * 0.55 * m * e1); ad('el' + near, -0.4 * m * e1); ad('sh' + far, -0.75 * m * e1, 0, sn * 0.45 * m * e1); ad('wr' + far, 0.4 * m * e1); }
    // legs, each by itself: one catches the weight out to the side, the other comes off the floor
    { const lead = tw > 0 ? 'L' : 'R', trail = tw > 0 ? 'R' : 'L', sl = lead === 'L' ? 1 : -1, s1 = H.s1 || 0; ad('hp' + lead, -0.12 * pw * e2, 0, sl * 0.3 * Math.abs(tw) * pw * e2); ad('kn' + lead, 0.25 * pw * e2); ad('hp' + trail, (-0.3 - 0.25 * Math.abs(s1)) * pw * e2 * (fb < 0 ? 1 : -0.6), 0, 0); ad('kn' + trail, (0.35 + 0.3 * Math.abs(s1)) * pw * e2); }
    if (o.fall) {      // on the floor: one bounce, then the loose bits settle (until he starts to get up)
      const gT = Math.min(0.6, D * 0.4), up = sm(clamp((t - (D - gT)) / gT, 0, 1)), tg = t - 0.32, grd = tg > 0 ? sm(clamp(tg / 0.3, 0, 1)) * (1 - up) : 0, s1 = H.s1 || 0, s2 = H.s2 || 0;
      if (tg > 0 && tg < 0.6) p.y = (p.y || 0) + 0.07 * pw * Math.abs(Math.sin(tg * 13)) * Math.exp(-tg * 7) * (1 - up);
      const kd = s2 > 0 ? 'R' : 'L'; ad('kn' + kd, 0.3 * Math.abs(s2) * grd); ad('hp' + kd, 0, 0, (kd === 'R' ? -1 : 1) * 0.22 * Math.abs(s2) * grd); ad('neck', 0, 0.3 * s1 * grd, 0.12 * s2 * grd);
      ad('shR', 0, 0, -0.14 * s1 * grd); ad('shL', 0, 0, 0.14 * s2 * grd); ad('hips', 0, tw * 0.18 * grd, 0); ad('spine', 0, tw * 0.12 * grd, 0);
      const br = Math.sin(t * 5.5) * 0.03 * grd; ad('chest', br); ad('spine', br * 0.5);      /* winded */
    }
  }
  if (o.dv || o.ov || o.jab) {      // small upper-body and footwork pools so standing players are not all doing the same thing
    const to = (k2, x, y, z, w) => { const v = p[k2] || (p[k2] = [0, 0, 0]); v[0] = lerp(v[0], x, w); v[1] = lerp(v[1], y, w); v[2] = lerp(v[2], z, w); };
    if (o.dv && anim === 'slide') {      // off-ball defensive hands: 1 one high one low, 2 both wide and low, 3 an arm in the passing lane
      if (o.dv === 1) { to('shR', -2.2, 0, -0.2, 0.8); to('elR', -0.4, 0, 0, 0.8); to('shL', -0.5, 0, 0.9, 0.8); to('elL', -0.6, 0, 0, 0.8); }
      else if (o.dv === 2) { to('shR', -0.7, 0, -1.1, 0.8); to('shL', -0.7, 0, 1.1, 0.8); to('elR', -0.5, 0, 0, 0.8); to('elL', -0.5, 0, 0, 0.8); to('wrR', 0.6, 0, 0, 0.8); to('wrL', 0.6, 0, 0, 0.8); }
      else if (o.dv === 3) { to('shL', -1.45, 0, 1.35, 0.8); to('elL', -0.1, 0, 0, 0.8); to('shR', -0.9, 0, -0.3, 0.8); to('elR', -1.3, 0, 0, 0.8); to('chest', 0.1, 0.25, 0, 0.6); } }
    if (o.ov && anim === 'idle') { const w = clamp(Math.min((o.ovT || 0) / 0.3, (2.4 - (o.ovT || 0)) / 0.3), 0, 1);      // off the ball: 1 a hand up for it, 2 clapping for it, 3 pointing where to go
      if (w > 0) { if (o.ov === 1) { to('shR', -2.8, 0, -0.2, w); to('elR', -0.3, 0, 0, w); to('wrR', 0.4 + Math.sin(t * 12) * 0.3, 0, 0, w); }
        else if (o.ov === 2) { const c2 = Math.abs(Math.sin(t * 9)) * 0.35; to('shR', -1.1, 0, 0.45 - c2, w); to('shL', -1.1, 0, -0.45 + c2, w); to('elR', -1.3, 0, 0, w); to('elL', -1.3, 0, 0, w); }
        else { to('shR', -1.5, 0, -0.55, w); to('elR', -0.1, 0, 0, w); to('neck', 0, -0.3, 0, w * 0.6); } } }
    if (o.jab && anim === 'hold') { const j = Math.abs(o.jab), sd = o.jab > 0 ? 'R' : 'L', sg = o.jab > 0 ? 1 : -1, hv = p['hp' + sd] || (p['hp' + sd] = [0, 0, 0]), kv = p['kn' + sd] || (p['kn' + sd] = [0, 0, 0]);      // triple threat: a jab step, alternating feet
      hv[0] -= 0.55 * j; kv[0] += 0.35 * j; const sp2 = p.spine || (p.spine = [0, 0, 0]); sp2[0] += 0.12 * j; const ch = p.chest || (p.chest = [0, 0, 0]); ch[1] -= 0.2 * sg * j; p.y = (p.y || 0) - 0.04 * j; }
  }
  // getting a hand on a loose ball. reachL: closing on it, down and reaching with the hand on its side. grab: the moment
  // he has it: a scoop off the floor (knees, both hands down, then up to the chest), a two-hand catch, or a board up high
  // pulled down to the chin
  if (o.reachL && !o.dive) { const k = o.reachL.k, sd = o.reachL.side > 0 ? 'R' : 'L', ad = (k2, x, y, z) => { const v = p[k2] || (p[k2] = [0, 0, 0]); v[0] += (x || 0) * k; v[1] += (y || 0) * k; v[2] += (z || 0) * k; };
    ad('spine', 0.3 + 0.2 * o.reachL.low); ad('chest', 0.1); ad('neck', -0.25); ad('knR', 0.3 * o.reachL.low); ad('knL', 0.3 * o.reachL.low); p.y = (p.y || 0) - 0.08 * k * o.reachL.low;
    const v = p['sh' + sd] || (p['sh' + sd] = [0, 0, 0]); v[0] = lerp(v[0], -1.15 + 0.35 * o.reachL.low, k); v[2] = lerp(v[2], (sd === 'R' ? -0.25 : 0.25), k); const e = p['el' + sd] || (p['el' + sd] = [0, 0, 0]); e[0] = lerp(e[0], -0.15, k); }
  if (o.grab) { const u = o.grab.u, h = o.grab.h, set = (k2, x, y, z, w) => { const v = p[k2] || (p[k2] = [0, 0, 0]); v[0] = lerp(v[0], x, w); v[1] = lerp(v[1], y, w); v[2] = lerp(v[2], z, w); };
    if (h < 0.38) { const w = 1 - u * u, sg = o.grab.side;      /* the scoop */
      set('spine', 0.75, 0, 0, w); set('chest', 0.2, 0.15 * sg, 0, w); set('neck', -0.5, 0, 0, w); set('hpR', -0.9, 0, -0.1, w); set('hpL', -0.9, 0, 0.1, w); set('knR', 1.3, 0, 0, w); set('knL', 1.3, 0, 0, w); p.y = lerp(p.y || 0, -0.3, w);
      set('shR', -0.95 + 0.6 * u, 0, 0.35, w * 1); set('shL', -0.95 + 0.6 * u, 0, -0.35, w); set('elR', -0.2 - 1.3 * u, 0, 0, Math.max(w, 0.5)); set('elL', -0.2 - 1.3 * u, 0, 0, Math.max(w, 0.5)); }
    else if (h > 0.95) { const w = 1 - Math.max(0, u - 0.7) / 0.3;      /* the board: both hands up, then down to the chin */
      set('shR', lerp(-2.85, -1.0, u), 0, 0.3, w); set('shL', lerp(-2.85, -1.0, u), 0, -0.3, w); set('elR', lerp(-0.25, -2.1, u), 0, 0, w); set('elL', lerp(-0.25, -2.1, u), 0, 0, w); set('neck', lerp(-0.35, 0.1, u), 0, 0, w); set('spine', lerp(-0.1, 0.18, u), 0, 0, w); }
    else { const w = 1 - u;      /* a catch at the chest */
      set('shR', -1.25, 0, 0.25, w); set('shL', -1.25, 0, -0.25, w); set('elR', -1.1, 0, 0, w); set('elL', -1.1, 0, 0, w); set('wrR', 0.5, 0, 0, w); set('wrL', 0.5, 0, 0, w); set('spine', 0.18, 0, 0, w); } }
  if (o.dive) {      // on the floor after a loose ball: laid out, both arms reaching
    const ad = (k, x, y, z) => { const v = p[k] || (p[k] = [0, 0, 0]); v[0] += x || 0; v[1] += y || 0; v[2] += z || 0; };
    p.hips = [1.15, 0, 0]; p.spine = [0.15, 0, 0]; p.neck = [-0.6, 0, 0]; p.shR = [-2.7, 0, 0.2]; p.shL = [-2.7, 0, -0.2]; p.elR = [-0.2, 0, 0]; p.elL = [-0.2, 0, 0]; p.hpR = [0.25, 0, -0.1]; p.hpL = [0.1, 0, 0.1]; p.knR = [0.3, 0, 0]; p.knL = [0.7, 0, 0]; p.y = -0.55; p.rate = 30; void ad; }
  if (o.box) {      // boxing out: sit into him, arms out wide and back to hold the space
    const ad = (k, x, y, z) => { const v = p[k] || (p[k] = [0, 0, 0]); v[0] += x || 0; v[1] += y || 0; v[2] += z || 0; };
    ad('knR', 0.42); ad('knL', 0.42); ad('hpR', -0.36, 0, -0.14); ad('hpL', -0.36, 0, 0.14); ad('spine', 0.26); ad('neck', -0.3); p.y = (p.y || 0) - 0.1;
    p.shR = [0.25, 0, -1.05]; p.elR = [-0.5, 0, 0]; p.wrR = [0, 0, 0]; p.shL = [0.25, 0, 1.05]; p.elL = [-0.5, 0, 0]; p.wrL = [0, 0, 0]; p.rate = Math.max(p.rate || 16, 22); }
  if (o.bodyUp) { const ad = (k, x, y, z) => { const v = p[k] || (p[k] = [0, 0, 0]); v[0] += x || 0; v[1] += y || 0; v[2] += z || 0; };
    ad('knR', 0.22); ad('knL', 0.22); ad('hpR', -0.16, 0, -0.05); ad('hpL', -0.16, 0, 0.05); ad('spine', 0.14); p.y = (p.y || 0) - 0.05;
    p.shR = [-1.2, 0, 0.12]; p.elR = [-0.35, 0, 0]; p.wrR = [0.45, 0, 0]; p.shL = [-0.85, 0, 0.8]; p.elL = [-0.55, 0, 0]; p.wrL = [0.2, 0, 0]; p.rate = Math.max(p.rate || 16, 22); }
  // LT on offense: posting up. Low and wide, the back into the defender, the off arm barred behind to hold him
  if (o.post) { const off = o.hand === 'L' ? 'R' : 'L', sg = off === 'R' ? -1 : 1; p.y = (p.y || 0) - 0.1;
    p.hpR = [-0.55, 0, -0.24]; p.knR = [0.95, 0, 0]; p.anR = [-0.3, 0, 0.1]; p.hpL = [-0.55, 0, 0.24]; p.knL = [0.95, 0, 0]; p.anL = [-0.3, 0, -0.1];
    p.spine = [0.36, 0, 0]; p.chest = [0.1, 0.22 * sg, 0]; p.neck = [-0.3, -0.5 * sg, 0];
    p['sh' + off] = [0.5, 0, 0.65 * sg]; p['el' + off] = [-1.4, 0, 0]; p['wr' + off] = [0.1, 0, 0]; p.rate = Math.max(p.rate || 16, 20);
    // backing him down has a beat: on each push the hips drop and drive back into him, the off arm swings to hold him off,
    // the shoulders rock, the head checks the rim over the shoulder
    const ph = o.postPh || 0, bmp = Math.pow(Math.max(0, Math.sin(ph * 2 * Math.PI)), 2), rk = Math.sin(ph * Math.PI);
    p.y -= 0.035 * bmp; p.spine[0] -= 0.14 * bmp; p.spine[2] = 0.08 * rk; p.chest[1] += 0.12 * rk; p.hpR[0] -= 0.12 * bmp; p.hpL[0] -= 0.12 * bmp; p.knR[0] += 0.12 * bmp; p.knL[0] += 0.12 * bmp;
    p['sh' + off][0] += 0.35 * bmp; p['sh' + off][2] += 0.15 * sg * bmp; p['el' + off][0] += 0.3 * bmp; p.neck[1] = -0.5 * sg + 0.25 * sg * Math.max(0, -rk); }
  // room to work: show-off dribbles on top of the standing dribble
  if (o.swag) { const ad = (k, x, y, z) => { const v = p[k] || (p[k] = [0, 0, 0]); v[0] += x || 0; v[1] += y || 0; v[2] += z || 0; }, tt = o.swT || 0, off = o.hand === 'L' ? 'R' : 'L', sg = off === 'R' ? -1 : 1, w = Math.sin(tt * 2.4), q = Math.sin(tt * 7);
    if (o.swag === 'rock') { p.y = (p.y || 0) + 0.04; ad('hips', 0, 0, w * 0.13); ad('spine', -0.1, 0, -w * 0.09); ad('chest', 0, w * 0.16, 0); ad('neck', 0.06 * Math.abs(w), 0, w * 0.06); p['sh' + off] = [-0.45, 0, sg * 0.36]; p['el' + off] = [-1.25 - 0.15 * w, 0, 0]; p['wr' + off] = [0.2, 0, 0]; }
    else if (o.swag === 'tween') { ad('hpR', -0.25, 0, -0.26); ad('hpL', -0.25, 0, 0.26); ad('knR', 0.45); ad('knL', 0.45); p.y = (p.y || 0) - 0.11; ad('spine', 0.22); ad('neck', -0.25); p['sh' + off] = [-0.5, 0, sg * 0.35]; p['el' + off] = [-0.9, 0, 0]; }
    else if (o.swag === 'behind') { p.y = (p.y || 0) + 0.03; ad('hips', -0.08); ad('spine', -0.16); ad('chest', -0.08, q * 0.08, 0); ad('neck', 0.05); p['sh' + off] = [0.35, 0, sg * 0.3]; p['el' + off] = [-0.7, 0, 0]; }
    else if (o.swag === 'yoyo') { ad('hips', 0, 0, -sg * 0.1); ad('spine', 0, 0, -sg * 0.14); ad('chest', 0, q * 0.16, 0); ad('neck', 0, -sg * 0.2, 0); p['sh' + off] = [0.1, 0, sg * 0.75]; p['el' + off] = [-1.7, 0, 0]; p['wr' + off] = [0.3, 0, 0]; }      /* off hand on the hip, shoulders shimmy */
    else if (o.swag === 'sizeup') { p.y = (p.y || 0) - 0.13; ad('knR', 0.5 + 0.14 * Math.max(0, q)); ad('knL', 0.5 + 0.14 * Math.max(0, -q)); ad('hpR', -0.35, 0, -0.14); ad('hpL', -0.35, 0, 0.14); ad('spine', 0.3); ad('neck', -0.3 + 0.07 * q); p['sh' + off] = [-1.0, 0, sg * 0.3]; p['el' + off] = [-0.9, 0, 0]; }
    else if (o.swag === 'wave') { p.y = (p.y || 0) + 0.04; ad('spine', -0.08); ad('neck', -0.12); p['sh' + off] = [-1.25, 0, sg * 0.25]; p['el' + off] = [-1.2 + 0.45 * Math.max(0, q), 0, 0]; p['wr' + off] = [0.9 * Math.max(0, q), 0, 0]; }      /* come on, guard me */
    p.rate = Math.max(p.rate || 16, 18); }
  // guarding the ball: sagging off (upright, a hand toward the ball, a hand in the lane, on the toes) or up close (a hand digging at the ball, a hand in his face)
  if (o.defMode) { const tt = o.swT || 0, bs = o.ballSide > 0 ? 'R' : 'L', os = bs === 'R' ? 'L' : 'R', sg = bs === 'R' ? -1 : 1, q = Math.sin(tt * 6), talk = (tt % 5.5) < 1.1;
    if (o.defMode === 'sag') { p.y = (p.y || 0) + 0.07 + 0.012 * q; const sp = p.spine || (p.spine = [0, 0, 0]); sp[0] -= 0.1; p['sh' + bs] = [-0.85, 0, sg * 0.25]; p['el' + bs] = [-0.25, 0, 0]; p['wr' + bs] = [0.5, 0, 0];
      p['sh' + os] = talk ? [-1.7, 0, -sg * 0.5] : [-0.2, 0, -sg * 1.15]; p['el' + os] = [talk ? -0.15 : -0.35, 0, 0]; }      /* now and then he points and calls it out */
    else { p.y = (p.y || 0) - 0.05; const sp = p.spine || (p.spine = [0, 0, 0]); sp[0] += 0.12; p['sh' + bs] = [-0.75 - 0.12 * Math.max(0, q), 0, sg * 0.15]; p['el' + bs] = [-0.45, 0, 0]; p['wr' + bs] = [0.7, 0, 0];
      p['sh' + os] = [-2.25, 0, -sg * 0.2]; p['el' + os] = [-0.85, 0, 0]; p['wr' + os] = [0.3, 0, 0]; }
    p.rate = Math.max(p.rate || 16, 20); }
  // off-ball defence by where your man is (FIBA: body low, hand and foot in the passing lane; help side: ball-you-man, pistols)
  if (o.offD) { const ad = (k, x, y, z) => { const v = p[k] || (p[k] = [0, 0, 0]); v[0] += x || 0; v[1] += y || 0; v[2] += z || 0; };
    const arm = (side, a, w) => { const sg = side === 'L' ? 1 : -1, k = clamp(Math.abs(a) / 1.57, 0, 1.3), out = clamp(sg * a / 1.57, -0.25, 1.2);      /* straight arm toward a heading: forward, then out to its own side */
      const tgt = [-1.45 * (1 - Math.min(1, k)) + (k > 1 ? 0.35 * (k - 1) / 0.3 : 0), 0, sg * 1.45 * Math.max(0, out)]; const v = p['sh' + side] || (p['sh' + side] = [0, 0, 0]); for (let i = 0; i < 3; i++) v[i] = lerp(v[i], tgt[i], w);
      const e = p['el' + side] || (p['el' + side] = [0, 0, 0]); e[0] = lerp(e[0], -0.42, w); const wv = p['wr' + side] || (p['wr' + side] = [0, 0, 0]); wv[0] = lerp(wv[0], 0.45, w); };
    const bs = o.ballA > 0 ? 'L' : 'R', ms = bs === 'L' ? 'R' : 'L';
    if (o.offD === 'deny') { ad('knR', 0.18); ad('knL', 0.18); ad('hpR', -0.14); ad('hpL', -0.14); ad('spine', 0.12); p.y = (p.y || 0) - 0.05; ad('chest', 0, clamp(o.manA, -0.8, 0.8) * 0.25, 0);
      arm(bs, o.ballA * 0.75, 0.9); const v = p['sh' + ms] || (p['sh' + ms] = [0, 0, 0]); p['sh' + ms] = [lerp(v[0], -0.55, 0.8), 0, (ms === 'L' ? 1 : -1) * 0.5]; p['el' + ms] = [-0.9, 0, 0]; }      /* lead hand in the lane, the other feeling for his man */
    else { ad('hips', 0, clamp((o.ballA + o.manA) / 2, -0.9, 0.9) * 0.35, 0); ad('knR', 0.08); ad('knL', 0.08); arm(bs, o.ballA, 0.85); arm(ms, o.manA, 0.85); p.y = (p.y || 0) + 0.02; }      /* opened up: one finger on the ball, one on his man */
    p.rate = Math.max(p.rate || 16, 14); }
  // the closeout: last few steps chopped short, hips down so a drive does not blow by, high hand to the shooting hand, low hand for the drive
  if (o.close) { const w = o.close, c = Math.sin(o.closePh || 0), ad = (k, x, y, z) => { const v = p[k] || (p[k] = [0, 0, 0]); v[0] += (x || 0) * w; v[1] += (y || 0) * w; v[2] += (z || 0) * w; };
    ad('knR', 0.3 + 0.12 * Math.max(0, c)); ad('knL', 0.3 + 0.12 * Math.max(0, -c)); ad('hpR', -0.22); ad('hpL', -0.22); ad('spine', -0.06); p.y = (p.y || 0) - 0.08 * w;
    const hi = o.shootR ? 'L' : 'R', lo = hi === 'L' ? 'R' : 'L', sh = hi === 'L' ? 1 : -1, to = (k2, v3) => { const v = p[k2] || (p[k2] = [0, 0, 0]); for (let i = 0; i < 3; i++) v[i] = lerp(v[i], v3[i], w); };
    to('sh' + hi, [-2.65, 0, sh * 0.12]); to('el' + hi, [-0.2, 0, 0]); to('wr' + hi, [0.3, 0, 0]); to('sh' + lo, [-0.55, 0, -sh * 0.65]); to('el' + lo, [-0.35, 0, 0]); to('wr' + lo, [0.6, 0, 0]); p.rate = Math.max(p.rate || 16, 26); }
  // chin it: came down with it in traffic. Ball under the chin, elbows out wide, hips back
  if (o.chin && anim === 'hold') { p.shR = [-1.05, 0, -0.62]; p.elR = [-2.15, 0, 0]; p.wrR = [0.55, 0, 0]; p.shL = [-1.05, 0, 0.62]; p.elL = [-2.15, 0, 0]; p.wrL = [0.55, 0, 0];
    const n = p.neck || (p.neck = [0, 0, 0]); n[0] -= 0.12; const sp = p.spine || (p.spine = [0, 0, 0]); sp[0] += 0.08; p.rate = Math.max(p.rate || 16, 22); }
  // open off the ball: sit down a little, hands up at the chest showing the passer where he wants it
  if (o.target && anim === 'idle') { const w = o.target, to = (k2, v3) => { const v = p[k2] || (p[k2] = [0, 0, 0]); for (let i = 0; i < 3; i++) v[i] = lerp(v[i], v3[i], w); }, ad = (k, x) => { const v = p[k] || (p[k] = [0, 0, 0]); v[0] += x * w; };
    ad('knR', 0.3); ad('knL', 0.3); ad('hpR', -0.22); ad('hpL', -0.22); ad('spine', 0.14); p.y = (p.y || 0) - 0.06 * w;
    to('shR', [-1.25, 0, 0.18]); to('elR', [-1.0, 0, 0]); to('wrR', [0.75, 0, 0]); to('shL', [-1.25, 0, -0.18]); to('elL', [-1.0, 0, 0]); to('wrL', [0.75, 0, 0]); }
  // that was you: a point back at the man who found him
  if (o.point !== undefined && o.pointW > 0) { const a = Math.atan2(Math.sin(o.point), Math.cos(o.point)), sd = a > 0 ? 'L' : 'R', sg = sd === 'L' ? 1 : -1, k = clamp(Math.abs(a) / 1.57, 0, 1), w = clamp(o.pointW, 0, 1);
    const tg = [-1.75 * (1 - k) - 0.55, 0, sg * 1.25 * k], v = p['sh' + sd] || (p['sh' + sd] = [0, 0, 0]); for (let i = 0; i < 3; i++) v[i] = lerp(v[i], tg[i], w); const e = p['el' + sd] || (p['el' + sd] = [0, 0, 0]); e[0] = lerp(e[0], -0.05, w); const n = p.neck || (p.neck = [0, 0, 0]); n[1] += clamp(a, -1, 1) * 0.4 * w; }
  // dribbling body language: the burst out of a slow dribble, the shoulder into the defender, sitting low when he is close, tall when probing
  if (anim === 'dribble' && (o.yank || o.callW)) { const off = o.hand === 'L' ? 'R' : 'L', sg = off === 'R' ? -1 : 1;
    if (o.yank) { const w = o.yank, s = o.yankS || 1, ad = (k, x, y, z) => { const v = p[k] || (p[k] = [0, 0, 0]); v[0] += x * w; v[1] += y * w; v[2] += z * w; }; ad('chest', 0.05, -0.45 * s, 0); ad('spine', 0.1, -0.2 * s, -0.08 * s); ad('neck', 0, 0.35 * s, 0); ad('knR', 0.15, 0, 0); ad('knL', 0.15, 0, 0);
      const v = p['sh' + off] || (p['sh' + off] = [0, 0, 0]), e = p['el' + off] || (p['el' + off] = [0, 0, 0]); v[0] = lerp(v[0], -1.15, w); v[2] = lerp(v[2], sg * 0.45, w); e[0] = lerp(e[0], -1.6, w); }      /* turn the shoulder into him, the free forearm up as a bar */
    if (o.callW) { const w = clamp(o.callW, 0, 1), a = Math.atan2(Math.sin(o.callPt), Math.cos(o.callPt)), k = clamp(Math.abs(a) / 1.57, 0, 1), sd = (a > 0) === (off === 'L') ? 1 : 0.4;      /* the free hand points (across the body if it has to) */
      const tg = [-1.6 * (1 - k) - 0.5, 0, sg * 1.1 * k * sd], v = p['sh' + off] || (p['sh' + off] = [0, 0, 0]); for (let i = 0; i < 3; i++) v[i] = lerp(v[i], tg[i], w); const e = p['el' + off] || (p['el' + off] = [0, 0, 0]); e[0] = lerp(e[0], -0.12, w); const n = p.neck || (p.neck = [0, 0, 0]); n[1] += clamp(a, -1, 1) * 0.35 * w; }
    p.rate = Math.max(p.rate || 16, 22); }
  if (anim === 'dribble' && (o.burst || o.dip || o.atk || o.probe)) { const ad = (k, x, y, z) => { const v = p[k] || (p[k] = [0, 0, 0]); v[0] += x || 0; v[1] += y || 0; v[2] += z || 0; };
    if (o.burst) { const w = o.burst; ad('spine', 0.28 * w); ad('chest', 0.1 * w); ad('neck', -0.3 * w); ad('knR', 0.22 * w); ad('knL', 0.22 * w); ad('hpR', -0.16 * w); ad('hpL', -0.16 * w); p.y = (p.y || 0) - 0.06 * w; }
    if (o.dip) { const w = o.dip, s = o.dipS || 1, off = o.hand === 'L' ? 'R' : 'L', sg = off === 'R' ? -1 : 1; ad('spine', 0.14 * w, 0, -0.16 * s * w); ad('chest', 0.06 * w, 0.18 * s * w, -0.1 * s * w); ad('neck', -0.1 * w, -0.15 * s * w, 0.12 * s * w); p.y = (p.y || 0) - 0.03 * w;
      const v = p['sh' + off] || (p['sh' + off] = [0, 0, 0]), e = p['el' + off] || (p['el' + off] = [0, 0, 0]); v[0] = lerp(v[0], -1.05, w); v[2] = lerp(v[2], sg * 0.35, w); e[0] = lerp(e[0], -1.55, w); }      /* the off arm comes up as a bar */
    if (o.atk) { const w = o.atk; ad('knR', 0.2 * w); ad('knL', 0.2 * w); ad('hpR', -0.15 * w); ad('hpL', -0.15 * w); ad('spine', 0.1 * w); p.y = (p.y || 0) - 0.05 * w; }
    if (o.probe) { const w = o.probe; ad('knR', -0.18 * w); ad('knL', -0.18 * w); ad('hpR', 0.12 * w); ad('hpL', 0.12 * w); ad('spine', -0.12 * w); ad('neck', 0.12 * w); p.y = (p.y || 0) + 0.04 * w; }
    p.rate = Math.max(p.rate || 16, 22); }
  // layered on top of every pose: eyes on the ball, lean into the turn
  if (o.look) { const n = p.neck || (p.neck = [0, 0, 0]); n[1] += clamp(o.look, -1.1, 1.1) * 0.7; const c = p.chest || (p.chest = [0, 0, 0]); c[1] += clamp(o.look, -1.1, 1.1) * 0.2; }
  if (o.bank) { const h = p.hips || (p.hips = [0, 0, 0]); h[2] += clamp(o.bank, -0.35, 0.35); }
  // lean into acceleration and braking; hips turn toward where the body is going while the shoulders stay square
  if (o.leanF) { const sp = p.spine || (p.spine = [0, 0, 0]); sp[0] += o.leanF; }
  if (o.hipYaw) { const h = p.hips || (p.hips = [0, 0, 0]); h[1] += o.hipYaw; const c = p.chest || (p.chest = [0, 0, 0]); c[1] -= o.hipYaw * 0.8; }
  if (o.bump) { const c = p.chest || (p.chest = [0, 0, 0]); c[0] += o.bump[0]; c[2] += o.bump[1]; }
  if (o.plant) {      // plant and go: hips drop (the legs bend to keep the feet down), the trunk leans back against the way he was going, arms out for balance
    const e = o.plant.e, ad = (k, x, y, z) => { const v = p[k] || (p[k] = [0, 0, 0]); v[0] += x; v[1] += y || 0; v[2] += z || 0; };
    p.y = (p.y || 0) - 0.1 * e; ad('spine', -0.32 * o.plant.fb * e, 0, 0.25 * o.plant.lat * e); ad('chest', -0.12 * o.plant.fb * e, 0, 0.1 * o.plant.lat * e); ad('neck', 0.2 * o.plant.fb * e);
    ad('shR', -0.25 * e, 0, -0.35 * e); ad('shL', -0.25 * e, 0, 0.35 * e); p.rate = Math.max(p.rate || 16, 26); }
  // a contested or moving shot fades back / drifts; a pass on its way in gets the hands up whatever the feet are doing
  if (o.fade) { const c = p.chest || (p.chest = [0, 0, 0]); c[0] -= o.fade * 0.35; const sp = p.spine || (p.spine = [0, 0, 0]); sp[0] -= o.fade * 0.15; }
  if (o.drift) { const h = p.hips || (p.hips = [0, 0, 0]); h[2] += clamp(o.drift, -0.3, 0.3); }
  if (o.catchArms) {      // blend from whatever the arms were doing into a soft target: elbows bent, hands at chest height, a little apart
    const e = o.catchArms === true ? 1 : o.catchArms, e2 = e * e * (3 - 2 * e), bl = (k, t) => { const v = p[k] || [0, 0, 0]; p[k] = [lerp(v[0], t[0], e2), lerp(v[1], t[1], e2), lerp(v[2], t[2], e2)]; };
    bl('shR', [-1.05, 0, 0.28]); bl('shL', [-1.05, 0, -0.28]); bl('elR', [-1.25, 0, 0]); bl('elL', [-1.25, 0, 0]); bl('wrR', [0.35, 0, 0]); bl('wrL', [0.35, 0, 0]); p.rate = Math.max(p.rate || 16, 18); }
  return p;
}
function R_fallY(o) { return (o.leg || 0.95) * 0.82; }
function applyPose(R, p, dt) {
  const k = 1 - Math.exp(-(p.rate || 16) * dt), J = R.joints, C = R.cur;
  for (const n in J) {
    const tg = p[n] || POSE.zero, c = C[n];
    // ease toward the pose, but no joint turns faster than a body can: a big change (an arm coming down from over the rim) used to cover half of it in one frame
    const mx = (n === 'wrR' || n === 'wrL' ? 30 : n === 'hips' || n === 'spine' || n === 'chest' ? 14 : 20) * dt * (p.rate > 60 ? 2 : 1);
    for (let a = 0; a < 3; a++) { let d = (tg[a] - c[a]) * k; if (d > mx) d = mx; else if (d < -mx) d = -mx; c[a] += d; }
    J[n].rotation.set(c[0] + (R.rest && R.rest[n] || 0), c[1], c[2]);
  }
  R.yOff += ((p.y || 0) - R.yOff) * k; J.hips.position.y = R.legLen + R.yOff;
  if (R.cape) {      // a cape hangs from the shoulders: it follows the way he faces and swings back with speed, but not the bends and twists of the trunk
    const g = R.cape, par = g.parent; R.root.updateWorldMatrix(true, true); par.getWorldQuaternion(_capeQ); R.root.getWorldQuaternion(_capeR);
    _capeE.set(0.12 + Math.min(0.75, R.capeSwing || 0), 0, 0); _capeS.setFromEuler(_capeE); _capeR.multiply(_capeS); g.quaternion.copy(_capeQ.invert().multiply(_capeR)); }
  if (R.wings) { const f = Math.sin(performance.now() / 180) * 0.25; R.wings[0].rotation.y = -0.5 - f; R.wings[1].rotation.y = 0.5 + f; }
}
POSE.zero = [0, 0, 0];
const _capeQ = new THREE.Quaternion(), _capeR = new THREE.Quaternion(), _capeS = new THREE.Quaternion(), _capeE = new THREE.Euler();

// random streetballer for AI / hub NPCs
// no two built-in players alike: a look is its hair, top, shorts and skin. Called for every AI in a game and on the Block.
function uniqLook(b, used, tier) {
  const sig = x => [x.worn.hair, x.worn.top, x.worn.bottom, x.build.skin].join('|'), tops = () => used.tops || (used.tops = new Set());
  for (let k = 0; k < 24 && (used.has(sig(b)) || tops().has(b.worn.top + '|' + b.build.skin)); k++) { const w = randomWorn(tier === undefined ? 2 : tier); b.worn.top = w.top; b.worn.bottom = w.bottom; b.worn.hair = w.hair; b.worn.head = w.head; b.worn.shoes = w.shoes; b.worn.socks = w.socks; if (k > 10) b.build.skin = Math.floor(Math.random() * SKINS.length); }
  used.add(sig(b)); tops().add(b.worn.top + '|' + b.build.skin); return b;
}
function randomWorn(tier, ragged) {
  const pool = s => DRIP.filter(d => d.slot === s && d.r <= tier && d.kind !== 'eagle' && d.src !== 'deed' && d.src !== 'nexx');
  const w = {}; for (const [s] of SLOTS) { const p = pool(s); w[s] = p.length ? pick(p).id : null; }
  if (ragged) { w.top = 't_tank'; w.bottom = 'b_camo'; w.shoes = 'k_beat'; w.head = RNG() < 0.3 ? 'hd_crown' : 'hd_none'; w.back = 'bk_none'; w.arm = 'a_none'; }
  return w;
}
function aiBuild(ovr, role) {
  const styles = ['sniper', 'slasher', 'general', 'lockdown', 'glass', 'showman'];
  const style = role || pick(styles);
  const hBase = { sniper: 77, slasher: 78, general: 74, lockdown: 78, glass: 83, showman: 76 }[style];
  const build = { style, origin: 'rustbelt', body: { h: clamp(Math.round(hBase + rnd(-2, 2)), H_MIN, H_MAX), w: style === 'glass' ? rnd(0.2, 0.9) : rnd(-0.6, 0.3), s: rnd(-0.3, 0.8) }, skin: Math.floor(RNG() * SKINS.length), face: { sh: Math.floor(RNG() * 3), no: Math.floor(RNG() * 3), br: Math.floor(RNG() * 4), fh: RNG() < 0.4 ? 0 : 1 + Math.floor(RNG() * 5) } };
  const caps = capsFor(build), attrs = {};
  for (const a of ATTRS) attrs[a.id] = clamp(Math.round(caps[a.id] * (0.52 + (ovr - 55) / 45 * 0.48) + rnd(-3, 3)), 30, 99);
  const badges = {}; const bt = ovr > 88 ? 3 : ovr > 78 ? 2 : ovr > 66 ? 1 : 0;
  if (bt) for (const b of BADGES) if (attrs[b.req[0]] >= b.req[bt] - 6 && RNG() < 0.6) badges[b.id] = bt;
  const mv = { side: pick(MOVES.filter(m => m.slot === 'side' && m.need <= attrs.handle)).id, back: 'stepback', diag: 'spin', jumper: pick(JUMPERS).id, dunk: pick(DUNKS.filter(d => d.need <= attrs.dunk)).id, celeb: pick(CELEBS).id };
  return { name: pick(NPC_NAMES), build, attrs, badges, worn: randomWorn(ovr > 85 ? 3 : ovr > 72 ? 2 : ovr > 62 ? 1 : 0), moves: mv };
}

// ---- the ball ----
function makeBall(id) {
  const d = DRIPS[id] || DRIPS.bl_std;
  const tex = canvasTex(256, 128, (x, W, H) => {
    x.fillStyle = d.c; x.fillRect(0, 0, W, H); x.strokeStyle = d.c2; x.lineWidth = 5;
    x.beginPath(); x.moveTo(0, H / 2); x.lineTo(W, H / 2); x.stroke();
    for (const u of [0, 0.5, 1]) { x.beginPath(); x.moveTo(W * u, 0); x.lineTo(W * u, H); x.stroke(); }
    for (const u of [0.25, 0.75]) { x.beginPath(); x.ellipse(W * u, H / 2, W * 0.13, H * 0.5, 0, 0, 6.3); x.stroke(); }
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 10), new THREE.MeshToonMaterial({ map: tex, gradientMap: ramp() }));
  ink(m, 1.1); return m;
}

// ---- set pieces ----
function hoopMesh(tier, style) {
  // rim centre is at local (0,3.05,0); backboard sits behind it at z=-0.38
  const g = new THREE.Group(), neon = style === 'arcade';
  const poleC = toon(neon ? '#2a1a4a' : '#3a3f4a');
  ink(M(cyl(0.09, 0.11, 3.6, 8), poleC, 0, 1.8, -1.9, g), 1.15);
  const armM = M(box(0.12, 0.12, 1.5), poleC, 0, 3.45, -1.15, g); ink(armM, 1.1);
  if (tier === 0) {   // milk crate
    ink(M(box(0.9, 0.7, 0.06), toon('#7a5a3a'), 0, 3.4, -0.4, g), 1.05);
    const cr = M(cyl(0.26, 0.2, 0.3, 4, true), new THREE.MeshToonMaterial({ color: '#e04848', gradientMap: ramp(), side: THREE.DoubleSide, wireframe: false }), 0, 2.95, 0, g); cr.rotation.y = Math.PI / 4;
  } else {
    const glass = tier >= 2;
    const bb = M(box(1.8, 1.08, 0.05), glass ? flat(neon ? 0x66ffff : 0xcfe8ff, { transparent: true, opacity: 0.35 }) : toon('#e8e8e8'), 0, 3.5, -0.4, g);
    const fr = M(box(1.86, 1.14, 0.04), toon(neon ? '#ff4fd8' : '#20242c', neon ? '#ff4fd8' : null), 0, 3.5, -0.43, g); ink(fr, 1.03);
    M(box(0.62, 0.05, 0.02), flat(neon ? 0xff4fd8 : 0xff5a1f), 0, 3.52, -0.365, g); M(box(0.62, 0.05, 0.02), flat(neon ? 0xff4fd8 : 0xff5a1f), 0, 3.08, -0.365, g);
    for (const sx of [-1, 1]) M(box(0.05, 0.49, 0.02), flat(neon ? 0xff4fd8 : 0xff5a1f), sx * 0.31, 3.3, -0.365, g);
    void bb;
  }
  const rimC = tier >= 3 || neon ? flat(0x66ffff) : toon('#ff5a1f');
  const rimG = grp(g, 0, 3.05, -0.3); g.userData.rimG = rimG;      /* (0.40) the rim hangs from a hinge at the bracket, so a dunk bends it */
  const rim = M(geo('rim', () => new THREE.TorusGeometry(0.235, 0.022, 6, 20)), rimC, 0, 0, 0.3, rimG); rim.rotation.x = Math.PI / 2;
  M(box(0.1, 0.03, 0.18), toon('#ff5a1f'), 0, 3.04, -0.31, g);
  if (tier > 0) { const net = M(geo('net', () => new THREE.CylinderGeometry(0.23, 0.14, 0.42, 12, 3, true)), new THREE.MeshBasicMaterial({ color: tier === 1 && !neon ? 0xb0b6c0 : 0xffffff, wireframe: true }), 0, -0.21, 0.3, rimG); g.userData.net = net; }
  return g;
}
function courtTex(style) {
  // canvas covers x -9..9 (18m), z -3..15 (18m)
  return canvasTex(1024, 1024, (x, W) => {
    const s = W / 18, X = v => (v + 9) * s, Z = v => (v + 3) * s;
    const P = { street: ['#3b4252', '#333a48', '#f2c230', '#c8482c'], arcade: ['#1a1030', '#140a26', '#33e0ff', '#ff4fd8'], drive: ['#6a6a66', '#5c5c58', '#d8d8d0', '#888880'], black: ['#2a2d34', '#25282e', '#f4f4f4', '#3a6ea8'], show: ['#2a5a8a', '#244e78', '#ffffff', '#e0452c'], wood: ['#c8915a', '#b9834e', '#ffffff', '#33e0ff'] }[style] || [];
    x.fillStyle = P[1]; x.fillRect(0, 0, W, W); x.fillStyle = P[0]; x.fillRect(X(-8), Z(-1.6), 16 * s, 14.6 * s);
    if (style === 'wood') { x.strokeStyle = 'rgba(0,0,0,.12)'; x.lineWidth = 1; for (let i = 0; i < 60; i++) { x.beginPath(); x.moveTo(X(-8), Z(-1.6) + i * 14.6 * s / 60); x.lineTo(X(8), Z(-1.6) + i * 14.6 * s / 60); x.stroke(); } }
    if (style === 'street' || style === 'drive' || style === 'black') { x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 2; for (let i = 0; i < (style === 'drive' ? 16 : 7); i++) { let px = rnd(0, W), pz = rnd(0, W); x.beginPath(); x.moveTo(px, pz); for (let j = 0; j < 6; j++) { px += rnd(-50, 50); pz += rnd(-50, 50); x.lineTo(px, pz); } x.stroke(); } }
    x.fillStyle = P[3]; x.globalAlpha = style === 'arcade' ? 0.35 : 0.85; x.fillRect(X(-2.45), Z(-1.6), 4.9 * s, 7.4 * s); x.globalAlpha = 1;
    if (style !== 'drive') {
      x.strokeStyle = P[2]; x.lineWidth = 7; if (style === 'arcade') { x.shadowColor = P[2]; x.shadowBlur = 16; }
      x.strokeRect(X(-8), Z(-1.6), 16 * s, 14.6 * s); x.strokeRect(X(-2.45), Z(-1.6), 4.9 * s, 7.4 * s);
      x.beginPath(); x.arc(X(0), Z(5.8), 1.8 * s, 0, 6.3); x.stroke();
      // arc: radius 6.75 around the rim, straight in the corners at x=±6.6
      const a0 = Math.acos(6.6 / 6.75);
      x.beginPath(); x.moveTo(X(6.6), Z(-1.6)); x.lineTo(X(6.6), Z(6.75 * Math.sin(a0))); x.arc(X(0), Z(0), 6.75 * s, a0, Math.PI - a0); x.lineTo(X(-6.6), Z(-1.6)); x.stroke();
      x.beginPath(); x.arc(X(0), Z(13), 1.8 * s, Math.PI, 0); x.stroke();
      x.beginPath(); x.arc(X(0), Z(0), 1.25 * s, 0, Math.PI); x.stroke();
    } else { x.strokeStyle = P[2]; x.lineWidth = 5; x.setLineDash([18, 14]); x.beginPath(); x.arc(X(0), Z(0), 6.75 * s, 0.2, Math.PI - 0.2); x.stroke(); x.setLineDash([]); }
    x.shadowBlur = 0; x.fillStyle = style === 'arcade' ? 'rgba(255,79,216,.5)' : 'rgba(255,255,255,.16)'; x.font = '900 expanded 84px Archivo, Impact, sans-serif'; x.textAlign = 'center';
    x.save(); x.translate(X(0), Z(10.2)); x.fillText(style === 'arcade' ? 'RUCKUS' : style === 'street' ? BRAND.name : 'HOME', 0, 0); x.restore();
  });
}
function addCourt(sc, style, hoopTier) {
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), style === 'arcade' ? new THREE.MeshBasicMaterial({ map: courtTex(style) }) : new THREE.MeshToonMaterial({ map: courtTex(style), gradientMap: ramp() }));
  fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, 6); sc.add(fl);
  const h = hoopMesh(hoopTier, style === 'arcade' ? 'arcade' : 'street'); sc.add(h); return h;
}
function fenceTex() {
  const t = canvasTex(128, 128, (x, W) => { x.clearRect(0, 0, W, W); x.strokeStyle = 'rgba(170,180,195,.85)'; x.lineWidth = 3; for (let i = -W; i < W * 2; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + W, W); x.stroke(); x.beginPath(); x.moveTo(i + W, 0); x.lineTo(i, W); x.stroke(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function addFence(sc, x0, x1, z0, z1, h, col) {
  const mk = (w) => { const t = fenceTex(); t.repeat.set(w / 1.2, h / 1.2); return new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide, depthWrite: false, color: col || 0xffffff }); };
  const add = (w, x, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mk(w)); m.position.set(x, h / 2, z); m.rotation.y = ry; sc.add(m); M(box(w, 0.08, 0.08), toon('#59606c'), x, h, z, sc).rotation.y = ry; };
  add(x1 - x0, (x0 + x1) / 2, z0, 0); add(z1 - z0, x0, (z0 + z1) / 2, Math.PI / 2); add(z1 - z0, x1, (z0 + z1) / 2, Math.PI / 2);
  for (const x of [x0, x1]) for (let z = z0; z <= z1 + 0.1; z += (z1 - z0) / 3) M(cyl(0.05, 0.05, h, 6), toon('#59606c'), x, h / 2, z, sc);
}
function skyline(sc, n, rad, pal, zMin) {
  const winTex = canvasTex(64, 128, (x, W, H) => { x.fillStyle = '#0e1020'; x.fillRect(0, 0, W, H); for (let i = 0; i < 6; i++) for (let j = 0; j < 14; j++) if (Math.random() < 0.45) { x.fillStyle = pick(pal); x.fillRect(4 + i * 10, 4 + j * 9, 6, 5); } });
  const mat = new THREE.MeshBasicMaterial({ map: winTex });
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.283 + rnd(-0.1, 0.1), r = rad + rnd(0, 25), h = rnd(14, 60), w = rnd(7, 14);
    const z = Math.sin(a) * r, x = Math.cos(a) * r; if (zMin !== undefined && z > zMin) continue;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), mat); m.position.set(x, h / 2 - 1, z); sc.add(m);
  }
}
function billboard(sc, text, x, y, z, ry, w, h, fg) {
  const s = sign(text, w, h, fg || pick(['#ff4fd8', '#33e0ff', '#ffc531', '#33ff88', '#ff5a3c']), '#0a0a14'); s.position.set(x, y, z); s.rotation.y = ry; sc.add(s);
  const back = M(box(w + 0.3, h + 0.3, 0.2), toon('#20242c'), x, y, z, sc); back.rotation.y = ry; back.translateZ(-0.12);
  const post = M(cyl(0.12, 0.12, y, 6), toon('#20242c'), x, y / 2 - h / 2, z, sc); post.translateZ(-0.2); return s;
}
// brick and concrete for the block: one tinted, tiling texture each
let _brick = null;
function brickMat(col, w, h) {
  if (!_brick) _brick = canvasTex(256, 256, (x, S_) => {
    x.fillStyle = '#b9b9b9'; x.fillRect(0, 0, S_, S_);
    for (let r = 0; r < 16; r++) for (let c = -1; c < 8; c++) { const v = 150 + Math.floor(Math.random() * 90); x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(c * 32 + (r % 2 ? 16 : 0) + 1, r * 16 + 1, 30, 14); }
  });
  const t = _brick.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 4, h / 4);
  return new THREE.MeshToonMaterial({ map: t, color: col, gradientMap: ramp() });
}
// wheat-pasted brand posters
function poster(sc, x, y, z, ry, inv) {
  const tex = geoTex('poster' + (inv ? 1 : 0), () => canvasTex(256, 360, (c, W, H) => {
    c.fillStyle = inv ? '#08080a' : '#ece9e2'; c.fillRect(0, 0, W, H); c.fillStyle = inv ? '#ece9e2' : '#08080a';
    c.save(); c.transform(1, 0, -0.12, 1, 20, 0); c.font = '900 expanded 62px Archivo, Impact, sans-serif'; c.fillText(BRAND.a, 14, 210); c.fillStyle = '#ff2d78'; c.fillText(BRAND.b, 14, 268); c.restore();
    c.fillStyle = inv ? '#ece9e2' : '#08080a'; c.font = '500 13px "JetBrains Mono", monospace'; c.fillText('HALF COURT // WINNERS STAY', 16, 320); c.fillText('RUN ' + String(BRAND.season.no).padStart(2, '0'), 16, 34); c.fillRect(16, 44, 224, 3);
  }));
  const m = new THREE.Mesh(geo('posterG', () => new THREE.PlaneGeometry(1.5, 2.1)), flat(0xffffff, { map: tex })); m.position.set(x, y, z); m.rotation.y = ry; m.rotation.z = rnd(-0.03, 0.03); sc.add(m);
}
const _texCache = {};
function geoTex(k, f) { return _texCache[k] || (_texCache[k] = f()); }
// =====================================================================
//  LOCOMOTION LAYER — feet are planted on the court in world space and step when the body has moved on;
//  each leg is then solved with two-bone IK to reach its foot. The pose layer still drives everything above
//  the hips (and the legs whenever the player is in the air).
// =====================================================================
const _g1 = new THREE.Vector3(), _g2 = new THREE.Vector3();
function gaitFoot() { return { p: new THREE.Vector3(), a: new THREE.Vector3(), sw: false, t: 0, T: 0.2, lift: 0 }; }
// c: { x, z, yaw, vx, vz, grounded, wide 0..1, want 0..1, dt }
function gaitStep(R, c) {
  const G = R.gait || (R.gait = { w: 0, ph: 0, drop: 0, land: 0, air: true, ft: { R: gaitFoot(), L: gaitFoot() }, steps: 0 });
  const dt = c.dt, v = Math.hypot(c.vx, c.vz), vn = clamp(v / 7, 0, 1);
  G.w += ((c.grounded ? c.want : 0) - G.w) * (1 - Math.exp(-16 * dt));
  const cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), wide = c.wide || 0;
  const home = (s, out) => { const lx = (s === 'R' ? -1 : 1) * (R.hipW + 0.045 + 0.15 * wide + 0.035 * (G.sw || 0)); return out.set(c.x + lx * cy, 0, c.z - lx * sy); };
  if (!c.grounded) {                       // airborne: the pose owns the legs; remember where the feet are for the landing
    G.air = true; for (const s of ['R', 'L']) { const f = G.ft[s]; R.joints['an' + s].getWorldPosition(f.p); f.lift = Math.max(0, f.p.y - 0.04); f.p.y = 0; f.sw = false; }   /* the fading IK aims where the pose has the foot, not at the floor */
  } else {
    if (G.air) { G.air = false; G.land = 0.17; G.ft.R.lift = G.ft.L.lift = 0; }
    // a wide, low stance (defense) takes short quick steps instead of long strides
    // stride grows with speed; a foot lands a reachable distance ahead (never further than the leg can reach), and
    // the swing takes as long as a real one (~0.3 s), so a sprint gets a short flight phase instead of frantic steps
    const q = c.quick || 0, reach = (0.42 + 0.2 * q) * (R.thigh + R.shin); G.maxDrop = q ? 0.09 : 0.22;       /* an explosive move: quicker, longer steps, and no sitting down to reach */
    const sw = (c.swag || 0) * (1 - clamp((v - 2.6) / 1.6, 0, 1));    // the street walk: fewer, longer, lower, softer steps
    const thr = Math.min(0.85 * (R.thigh + R.shin), 0.08 + 0.12 * v * (1 - 0.55 * wide) + 0.08 * sw * Math.min(1, v)), T = clamp(0.36 - 0.013 * v, 0.24, 0.36) * (1 - 0.35 * wide) * (1 + 0.3 * sw) * (1 - 0.42 * q), lead = Math.min(T * 0.55, reach / Math.max(v, 0.01));
    G.sw = sw;
    for (const s of ['R', 'L']) {
      const f = G.ft[s], o = G.ft[s === 'R' ? 'L' : 'R']; home(s, _g1);
      if (f.sw) {
        f.t += dt; const u = Math.min(1, f.t / f.T), rem = f.T * (1 - u) + lead;
        _g2.set(_g1.x + c.vx * rem, 0, _g1.z + c.vz * rem);
        const e = u * u * u * (u * (u * 6 - 15) + 10); f.p.set(lerp(f.a.x, _g2.x, e), 0, lerp(f.a.z, _g2.z, e)); f.lift = Math.sin(Math.PI * Math.pow(u, 0.8)) * (0.045 + 0.1 * vn) * (1 - 0.55 * (G.sw || 0));   /* glide the foot down, don't drop it */
        if (u >= 1) { f.sw = false; f.lift = 0; G.steps++; }
      } else {
        const ex = _g1.x + c.vx * lead - f.p.x, ez = _g1.z + c.vz * lead - f.p.z, err = Math.hypot(ex, ez);
        if (err > 1.8) f.p.copy(_g1);
        else if ((err > thr || f.over > 0.015) && (!o.sw || o.t > o.T * 0.6 || err > thr * 1.8 || f.over > 0.06)) { f.sw = true; f.off = true; f.t = 0; f.T = T; f.a.copy(f.p); f.over = 0; }     // also step when the leg can no longer reach it
      }
    }
  }
  // a continuous phase for the arms and trunk (right foot swinging = 0..π, left = π..2π). It runs at the measured
  // step rate and is nudged toward the swinging foot, so the arms never freeze while both feet are down
  const fr = G.ft.R, fl = G.ft.L; G.clock = (G.clock || 0) + dt;
  for (const s of ['R', 'L']) { const f = G.ft[s]; if (f.off) { f.off = false; if (G.lastOff) G.rate = lerp(G.rate || 0, Math.PI / clamp(G.clock - G.lastOff, 0.12, 0.8), 0.5); G.lastOff = G.clock; } }
  if (v < 0.25 && !fr.sw && !fl.sw) G.rate = (G.rate || 0) * Math.exp(-4 * dt);
  G.ph = (G.ph || 0) + (G.rate || 0) * dt;
  const want = fr.sw ? Math.PI * fr.t / fr.T : fl.sw ? Math.PI + Math.PI * fl.t / fl.T : null;
  if (want !== null) { let e = want - G.ph; e = Math.atan2(Math.sin(e), Math.cos(e)); G.ph += e * Math.min(1, 10 * dt); }
  if (G.land > 0) G.land -= dt;
  return G;
}
// solve both legs to their feet; blend with the pose by the gait weight; drop the hips when a foot is out of reach
function legIK(R, dt) {
  const G = R.gait; if (!G || G.w < 0.01) return;
  const J = R.joints, hips = J.hips, L1 = R.thigh - 0.03, L2 = R.shin - 0.05, maxL = (L1 + L2) * 0.995, w = G.w;
  // pass 1: how far is the farther foot out of reach? Lower the hips first (at once going down, eased coming up),
  // so the legs never have to stretch past what they can reach and the planted foot stays put
  R.root.updateMatrixWorld(true); let need = 0;
  for (const s of ['R', 'L']) { const f = G.ft[s]; _g1.set(f.p.x, 0.04 + f.lift, f.p.z); hips.worldToLocal(_g1); _g1.sub(J['hp' + s].position); need = Math.max(need, _g1.length() - maxL); }
  const tgt = clamp(need + 0.008, 0, G.maxDrop || 0.22); G.drop += (tgt - G.drop) * (1 - Math.exp(-(tgt > G.drop ? (G.sw ? 18 : 60) : 10) * dt));
  const landDip = G.land > 0 ? Math.sin(Math.PI * (1 - G.land / 0.17)) * 0.075 : 0;        // soak up the landing
  hips.position.y -= (G.drop + landDip) * w; hips.updateMatrixWorld(true);
  // pass 2: two-bone IK for each leg, blended with the pose by the gait weight
  for (const s of ['R', 'L']) {
    const f = G.ft[s], hp = J['hp' + s];
    _g1.set(f.p.x, 0.04 + f.lift, f.p.z); hips.worldToLocal(_g1); _g1.sub(hp.position);
    const D0 = Math.max(0.05, _g1.length()); f.over = D0 - maxL;
    const D = Math.min(D0, maxL);
    const k = Math.PI - Math.acos(clamp((L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2), -1, 1));
    // exact for the rig's Euler order (X·Y·Z): the bent leg lies in the hip's YZ plane, is rolled by Z, then pitched by X
    const A = L1 + L2 * Math.cos(k), hz = Math.asin(clamp(_g1.x / A, -1, 1)), y0 = -A * Math.cos(hz), z0 = -L2 * Math.sin(k);
    let hx = Math.atan2(_g1.z, _g1.y) - Math.atan2(z0, y0);
    const h = hp.rotation;
    // the difference of two angles can land a full turn away (5.77 instead of -0.51): blended with the pose that swings the
    // leg the long way round, a backward kick through the floor while the IK fades out on take-off. Keep it the near way.
    while (hx - h.x > Math.PI) hx -= 6.283185307; while (hx - h.x < -Math.PI) hx += 6.283185307;
    const kn = J['kn' + s].rotation, an = J['an' + s].rotation;
    h.x = lerp(h.x, hx, w); h.y = lerp(h.y, 0, w); h.z = lerp(h.z, hz, w); kn.x = lerp(kn.x, k, w); kn.y = lerp(kn.y, 0, w); kn.z = lerp(kn.z, 0, w);
    const toe = f.sw ? 0.35 * Math.sin(Math.PI * Math.min(1, f.t / f.T)) : 0;              // toe-off during the swing, flat foot when planted
    an.x = lerp(an.x, -(hips.rotation.x + hx + k) + toe * (1 - 0.5 * (G.sw || 0)), w); an.y = lerp(an.y, (s === 'R' ? -1 : 1) * 0.16 * (G.sw || 0), w);
  }
}
// the legs are written last (pose, then foot planting): no hip, knee or ankle may turn faster than a leg can between two frames.
// A foot plant fading in or out at the start of a dribble move used to fold a knee 50 degrees in one frame
function legCap(R, dt) {
  const J = R.joints, P = R.legOut || (R.legOut = {}), mx = 24 * dt, rp = R.root.position, lp = R.legPos || (R.legPos = rp.clone()); if (Math.hypot(rp.x - lp.x, rp.z - lp.z) > 0.6) R.legSkip = true; lp.copy(rp);      /* placed somewhere new (a check, a replay): no catching up */
  for (const n of ['hpR', 'hpL', 'knR', 'knL', 'anR', 'anL']) { const r = J[n].rotation, q = P[n]; if (!q || R.legSkip) { P[n] = [r.x, r.y, r.z]; continue; }
    r.x = q[0] + clamp(r.x - q[0], -mx, mx); r.y = q[1] + clamp(r.y - q[1], -mx, mx); r.z = q[2] + clamp(r.z - q[2], -mx, mx); q[0] = r.x; q[1] = r.y; q[2] = r.z; }
  R.legSkip = false;
}
// FOOT PIN — the last word on the legs in a game. A foot on the floor stays where it landed, whatever drove the leg that frame:
// the running curves, a dribble move's pose, or the hand-over between those and the stepping layer (that hand-over is where
// feet used to skate on cuts and spins). The leg is bent to reach the spot (hip pitch and roll, knee), the ankle keeps the foot
// as it was; when the pose lifts the foot, or the leg cannot reach any more, the pin lets go over a few frames (a step).
// Solved on the leg's real joint positions (a few damped Gauss-Newton steps), so pinning starts exactly where the foot is.
const _fpA = new THREE.Vector3(), _fpB = new THREE.Vector3();
function footPin(R, dt, on) {
  const J = R.joints, P = R.pin || (R.pin = {}); if (!J.anR) return; if (window.__pinMode === 'off') on = false;
  if (!on) { P.R = P.L = null; return; }
  R.root.updateMatrixWorld(true);
  for (const s of ['R', 'L']) {
    const hp = J['hp' + s], kn = J['kn' + s], an = J['an' + s]; an.getWorldPosition(_fpA);
    const down = _fpA.y < 0.085, px = _fpA.x, py = _fpA.y, pz = _fpA.z; let q = P[s];
    if (!q) { if (down) P[s] = { x: px, z: pz, k: 1 }; continue; }
    let tx = q.x, ty = py, tz = q.z, w = 1;
    if (q.st) {                                                                               // a quick step to where the pose wants the foot: up, over, down
      q.st.t += dt; const u = Math.min(1, q.st.t / q.st.T), e = u * u * (3 - 2 * u);
      tx = lerp(q.st.ax, px, e); tz = lerp(q.st.az, pz, e); ty = py + Math.sin(Math.PI * u) * 0.07;
      if (u >= 1) { P[s] = down ? { x: px, z: pz, k: 1 } : null; continue; }
    } else if (!down) {                                                                       // the pose is lifting it: let go over a few frames
      q.k -= dt * 14; if (q.k <= 0) { P[s] = null; continue; } w = q.k;
    } else if (Math.hypot(tx - px, tz - pz) > 0.55) { q.st = { ax: q.x, az: q.z, t: 0, T: 0.13 }; tx = q.x; tz = q.z; }   // far behind: step
    const h0x = hp.rotation.x, h0z = hp.rotation.z, k0 = kn.rotation.x, prm = [h0x, h0z, k0];
    const ev = v => { hp.rotation.x = v[0]; hp.rotation.z = v[1]; kn.rotation.x = v[2]; hp.updateMatrixWorld(true); an.getWorldPosition(_fpB); return [tx - _fpB.x, ty - _fpB.y, tz - _fpB.z]; };
    for (let it = 0; it < 3; it++) {
      const e = ev(prm); if (Math.hypot(e[0], e[1], e[2]) < 0.002) break;
      const Jc = [0, 1, 2].map(i => { const v = prm.slice(); v[i] += 0.01; const f = ev(v); return [(e[0] - f[0]) / 0.01, (e[1] - f[1]) / 0.01, (e[2] - f[2]) / 0.01]; });   // d(ankle)/d(param)
      const A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], b = [0, 0, 0], lam = 0.02;                // (JᵀJ + λI) Δ = Jᵀ e
      for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) A[i][j] = Jc[i][0] * Jc[j][0] + Jc[i][1] * Jc[j][1] + Jc[i][2] * Jc[j][2] + (i === j ? lam : 0); b[i] = Jc[i][0] * e[0] + Jc[i][1] * e[1] + Jc[i][2] * e[2]; }
      const det = M3det(A); if (Math.abs(det) < 1e-9) break;
      for (let i = 0; i < 3; i++) { const Ai = A.map((r, ri) => r.map((c, ci) => ci === i ? b[ri] : c)); prm[i] += clamp(M3det(Ai) / det, -0.35, 0.35); }
      prm[2] = clamp(prm[2], 0.02, 2.4);                                                    // a knee only bends one way
    }
    const res = ev(prm);
    hp.rotation.x = lerp(h0x, prm[0], w); hp.rotation.z = lerp(h0z, prm[1], w); kn.rotation.x = lerp(k0, prm[2], w);
    an.rotation.x -= (hp.rotation.x - h0x) + (kn.rotation.x - k0);                          // the foot keeps its angle to the floor
    hp.updateMatrixWorld(true);
    if (down && !q.st && w >= 1 && Math.hypot(res[0], res[2]) > 0.04) q.st = { ax: q.x, az: q.z, t: 0, T: 0.13 };   // out of reach: step
  }
}
// faces: an expression for a while (grin after a bucket, grimace on a miss, a mean mug on the ball on defense), eased in and out
function faceExpr(R, k, dur) { if (R && R.face) R.face.ex = { k, t: dur }; }
function faceTick(R, dt, base) {
  const F = R && R.face; if (!F) return; if (F.ex) { F.ex.t -= dt; if (F.ex.t <= 0) F.ex = null; }
  const k = F.ex ? F.ex.k : base || '', g = 1 - Math.exp(-12 * dt), want = { grin: [0.55, 1.05, 1, 0.006], grimace: [-0.45, 0.85, 2.6, -0.004], mean: [-0.12, 0.8, 1, -0.006] }[k] || [0, 1, 1, 0];
  F.cr = lerp(F.cr || 0, want[0], g); F.cw = lerp(F.cw || 1, want[1], g); F.co = lerp(F.co || 1, want[2], g); F.bd = lerp(F.bd || 0, want[3], g);
  F.ml.rotation.z = -F.cr; F.mr.rotation.z = F.cr; F.ml.position.set(-0.022 * F.cw, F.cr * 0.008, -0.002); F.mr.position.set(0.022 * F.cw, F.cr * 0.008, -0.002); F.mc.scale.set(F.cw, F.co, 1);
  for (const b of F.br) { b.position.y = b.userData.y0 + F.bd; b.rotation.z = b.userData.r0 + b.userData.sx * (k === 'mean' || k === 'grimace' ? 0.25 : 0) * Math.min(1, Math.abs(F.bd) / 0.004); }
}
function M3det(m) { return m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]); }
function disposeScene(sc) {
  if (!sc) return;
  sc.traverse(o => { if (o.isMesh) { const g = o.geometry; if (g && !Object.values(_geo).includes(g)) g.dispose(); const m = o.material; if (m && m.map && !Object.values(_mats).includes(m) && !Object.values(_texCache).includes(m.map)) { if (m.map.source !== (_brick && _brick.source)) m.map.dispose(); m.dispose(); } } });
}
