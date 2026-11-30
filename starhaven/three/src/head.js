'use strict';
// Starhaven (3D): the sculpted head and its face bones. Instead of a sphere with a face painted on it, a head built
// the way a face is built: a skull with a jaw that angles back to the neck and turns in to a soft chin, a brow
// ridge, eye sockets, high cheekbones, a nose with a bridge, a tip and the wings of the nostrils, an upper lip with
// a philtrum, a fuller lower lip, a chin. Real eyes sit in the sockets: whites, an iris that turns to look, lids that
// close over them, a lash line with a wing. Brows lie on the brow bone.
// The face bones bend the skin: the jaw (it hinges below the ears, and the mouth opens because the skin between the
// lips stretches and that band is coloured as the inside of a mouth), the corners of the mouth, the cheeks, the
// brows. Expressions are poses of the bones. Freckles and blush are painted on the skin itself, so they move with it.
// All in head radii (r) about the middle of the head; the face looks down +z.
(function (S) {
  const HD = S.head = {};
  const V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0);
  const G = (d, w) => Math.exp(-(d * d) / (2 * w * w));                  // a gaussian bump
  const G2 = (dx, dy, w) => Math.exp(-(dx * dx + dy * dy) / (2 * w * w));
  const sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

  // ---- the proportions of a face (the heroine: Wren and, later, the women)
  HD.PROTO = {
    heroine: { w: 0.83, d: 0.95, lower: 0.22, jawW: 0.92, chinW: 0.34, chinY: -1.16, chinZ: 0.1, jawBackY: -0.72, flat: 0.82,
      eyeX: 0.335, eyeY: -0.12, eyeR: 0.152, sock: 0.14, cheek: 0.048, brow: 0.035,
      noseTip: 0.21, noseY: -0.43, noseW: 0.08, lipY: -0.66, lipU: 0.05, lipL: 0.066, mouthW: 0.14, part: 0.022 },
  };

  // ---- the shape: a point on the unit sphere to a point on the head
  function sculpt(d, P, out) {
    let x = d.x * P.w, y = d.y, z = d.z * P.d;
    if (y < 0) {   // the lower face: longer, and the jaw holding its width before it turns in to the chin
      const t = -y; y *= 1 + P.lower * t;
      const u = Math.max(0, Math.min(1, (-y - 0.4) / (-P.chinY - 0.4))), s = sm(u), cw = P.chinW / P.jawW;
      const f = (1 - 0.06 * Math.min(1, t)) * (cw + (1 - cw) * Math.sqrt(Math.max(0, 1 - Math.pow(u, 2.4))));   // a U, not a V: the jaw keeps its width past the mouth, then curves round into a small, rounded chin
      x *= f * (z < 0 ? 1 + 0.12 * s * Math.min(1, -z * 2) : 1);            // the back of the jaw stays wider: it runs back to the neck
      const floor = P.jawBackY - (P.chinY - P.jawBackY) * -sm((z + 0.1) / 0.75);   // under the jaw: a slope from the chin back to the neck
      if (y < floor) y = floor + (y - floor) * 0.12;
    }
    if (z > 0.5) z = 0.5 + (z - 0.5) * P.flat;                                 // the face itself, a little flatter
    const front = sm((z - 0.25) / 0.35), ax = Math.abs(x);
    z += P.chinZ * G(y - (P.chinY + 0.12), 0.16) * G(x, 0.22) * front;          // the chin comes forward
    z += P.brow * G(y - 0.08, 0.07) * G(x, 0.42) * front;                       // the brow ridge
    z -= P.sock * G2(ax - P.eyeX, y - P.eyeY, 0.12) * front;                    // the eye sockets
    const ck = P.cheek * G2(ax - 0.52, y + 0.36, 0.13); z += ck * front; x += Math.sign(x) * ck * 0.6;   // cheekbones
    z -= 0.028 * G2(ax - 0.42, y + 0.64, 0.12) * front;                         // the soft hollow under them
    x -= Math.sign(x) * 0.02 * G2(ax - 0.62, y + 0.62, 0.14);                   // which sharpens the jaw below the cheekbone
    z += 0.03 * G2(x, y - (P.noseY + 0.01), 0.04) * front;                      // a round, slightly upturned tip
    // the nose: a bridge from between the eyes, rising to the tip, then tucking back under to the lip
    const ny = y, prof = ny > 0.02 ? 0 : ny > P.noseY ? 0.025 + (P.noseTip - 0.025) * Math.pow((0.02 - ny) / (0.02 - P.noseY), 1.6) : P.noseTip * sm(1 - (P.noseY - ny) / 0.08);
    const nw = 0.045 + (P.noseW - 0.045) * sm((0.02 - ny) / (0.02 - P.noseY));
    z += prof * G(x, nw) * front;
    z += 0.04 * G2(ax - 0.075, y - (P.noseY - 0.03), 0.035) * front;           // the wings of the nostrils
    z += 0.012 * G(x, 0.025) * G(y - (P.lipY + 0.09), 0.04) * front;           // the philtrum
    z += P.lipU * G(y - (P.lipY + 0.035), 0.028) * G(x, P.mouthW) * front;      // the upper lip
    z -= 0.022 * G(y - P.lipY, 0.012) * G(x, P.mouthW * 1.05) * front;          // the line between the lips
    z += P.lipL * G(y - (P.lipY - 0.05), 0.035) * G(x, P.mouthW * 0.9) * front; // the lower lip, fuller
    z -= 0.025 * G(y - (P.lipY - 0.13), 0.03) * G(x, 0.12) * front;             // the crease under it
    return out.set(x, y, z);
  }

  // ---- the iris, painted: dark at the top under the lid, the colour, a bright lower crescent, streaks, a rim, the pupil
  function irisTex(col) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), R = 64;
    let gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, S.shade(col, 0.35)); gr.addColorStop(0.45, S.shade(col, 0.78)); gr.addColorStop(0.8, S.shade(col, 1.08)); gr.addColorStop(1, S.shade(col, 1.25));   /* muted, grey-green, not bright */
    g.fillStyle = gr; g.beginPath(); g.arc(R, R, 62, 0, 6.3); g.fill();
    g.strokeStyle = S.shade(col, 1.6); g.globalAlpha = 0.4; g.lineWidth = 1.6; for (let k = 0; k < 22; k++) { const a = k / 22 * Math.PI * 2; g.beginPath(); g.moveTo(R + Math.cos(a) * 22, R + Math.sin(a) * 22); g.lineTo(R + Math.cos(a) * 54, R + Math.sin(a) * 54); g.stroke(); } g.globalAlpha = 1;
    g.lineWidth = 6; g.strokeStyle = S.shade(col, 0.28); g.beginPath(); g.arc(R, R, 59, 0, 6.3); g.stroke();
    g.fillStyle = '#120a14'; g.beginPath(); g.arc(R, R + 2, 22, 0, 6.3); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(R - 20, R - 20, 15, 12, -0.4, 0, 6.3); g.fill(); g.beginPath(); g.arc(R + 22, R + 22, 6, 0, 6.3); g.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  // ---- the skin's own paint: freckles over the nose and cheeks, a blush, a little warmth on the tip of the nose
  function skinTex(L) {
    const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, N, N);
    const X = x => N / 2 + x * N / 2, Y = y => N / 2 - y * N / 2.6, U = d => d * N / 2;
    for (const sd of [-1, 1]) { const cx = X(sd * 0.46), cy = Y(-0.4), gr = g.createRadialGradient(cx, cy, 2, cx, cy, U(0.22)); gr.addColorStop(0, 'rgba(244,150,150,0.32)'); gr.addColorStop(1, 'rgba(244,150,150,0)'); g.fillStyle = gr; g.fillRect(cx - U(0.25), cy - U(0.25), U(0.5), U(0.5)); }
    { const gr = g.createRadialGradient(X(0), Y(-0.36), 2, X(0), Y(-0.36), U(0.16)); gr.addColorStop(0, 'rgba(240,150,150,0.24)'); gr.addColorStop(1, 'rgba(240,150,150,0)'); g.fillStyle = gr; g.fillRect(X(-0.2), Y(-0.16), U(0.4), U(0.4)); }
    g.strokeStyle = 'rgba(150,72,72,0.55)'; g.lineWidth = 2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(X(0.07), Y(-0.24)); g.quadraticCurveTo(X(0.09), Y(-0.36), X(0.085), Y(-0.43)); g.stroke();   // the shadowed side of the nose
    for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(X(sd * 0.05), Y(-0.47)); g.quadraticCurveTo(X(sd * 0.075), Y(-0.48), X(sd * 0.085), Y(-0.455)); g.stroke(); }   // the nostrils
    g.strokeStyle = 'rgba(150,72,72,0.4)'; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(X(sd * 0.135), Y(-0.655)); g.lineTo(X(sd * 0.155), Y(-0.67)); g.stroke(); }   // the corners of the mouth
    if (L.freckles) { g.fillStyle = 'rgba(176,100,74,0.5)'; for (let i = 0; i < 70; i++) { const a = i * 2.39996, rr = Math.sqrt(i / 70); const fx = Math.cos(a) * rr * 0.62, fy = -0.34 + Math.sin(a) * rr * 0.13; g.beginPath(); g.arc(X(fx), Y(fy), 1.6 + (i % 3) * 0.7, 0, 6.3); g.fill(); } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }

  // ---- build a head into J.head. Returns its rig: update() poses it for an expression, a blink, a mouth, a glance
  HD.build = function (J, L, r, style) {
    const P = HD.PROTO[style] || HD.PROTO.heroine, root = new THREE.Group(); root.position.y = r * 0.95; J.head.add(root);
    // the skin: a dense grid, denser where the face is
    const NU = 116, NV = 112, n = (NU + 1) * (NV + 1), pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), col = new Float32Array(n * 3), idx = [];
    const d = V(), o = V();
    const thetaOf = (() => { const M = 2000, cdf = [0]; for (let m = 1; m <= M; m++) { const th = m / M * Math.PI; cdf.push(cdf[m - 1] + 1 + 2.6 * Math.exp(-Math.pow((th - 2.05) / 0.55, 2))); }   // three times denser from the brow to the chin
      return t => { const v = t * cdf[M]; let lo = 0, hi = M; while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (cdf[mid] < v) lo = mid; else hi = mid; } return hi / M * Math.PI; }; })();
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
      const u = i / NU * 2 - 1, th = thetaOf(j / NV), ph = Math.PI * (0.34 * u + 0.66 * u * Math.abs(u)), k = j * (NU + 1) + i;   // and denser toward the front
      d.set(Math.sin(th) * Math.sin(ph), Math.cos(th), Math.sin(th) * Math.cos(ph)); sculpt(d, P, o);
      pos.set([o.x, o.y, o.z], k * 3); uv.set([0.5 + o.x / 2, 0.5 + o.y / 2.6], k * 2);
    }
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, e = c + 1; idx.push(a, c, b, b, c, e); }
    const rest = pos.slice();
    // colour on the skin: the lips, the inside of the mouth (the band between the lips, seen only when it opens)
    const skin = new THREE.Color(L.skin), lip = new THREE.Color(L.lips || '#bc5462'), lipL = new THREE.Color(L.lipsL || '#cc6672'), inside = new THREE.Color('#3a1218');
    for (let k = 0; k < n; k++) {
      const x = rest[k * 3], y = rest[k * 3 + 1], z = rest[k * 3 + 2], front = sm((z - 0.4) / 0.3); let c = [1, 1, 1];
      const ax = Math.abs(x), bow = 0.012 * G(ax, 0.03) - 0.006 * G(ax - 0.045, 0.02), ut = P.lipY + 0.042 - bow;   // the top edge of the upper lip dips at the middle, rises either side
      const eU = 1 - Math.pow(ax / P.mouthW, 2) - Math.pow((y - (P.lipY + ut) / 2 - (ut - P.lipY) * 0) / ((ut - P.lipY) / 2 + 0.004), 2), wU = sm(eU / 0.35) * front;
      const eL = 1 - Math.pow(ax / (P.mouthW * 0.86), 2) - Math.pow((y - (P.lipY - 0.036)) / 0.04, 2), wL = sm(eL / 0.35) * front;
      const mix = (t, cc) => { c = [c[0] + (cc.r / skin.r - c[0]) * t, c[1] + (cc.g / skin.g - c[1]) * t, c[2] + (cc.b / skin.b - c[2]) * t]; };
      mix(wU, lip); mix(wL, lipL);
      mix(G(y - P.lipY, 0.006) * sm((P.mouthW * 0.98 - Math.abs(x)) / 0.025) * front, inside);
      col.set(c, k * 3);
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setIndex(idx);
    geo.scale(r, r, r); for (let k = 0; k < rest.length; k++) rest[k] *= r; geo.computeVertexNormals();
    const mat = new THREE.MeshToonMaterial({ color: L.skin, map: skinTex(L), vertexColors: true, gradientMap: S.gfx.gmapSkin }); S.gfx.rimify(mat, 0.35);
    // the face is shaded as if it were a smooth oval (the anime way: light crosses it in one clean shape, and the
    // nose and the lips never throw ugly 3D shadows); the sides and back of the head keep their own shading
    { const fw = new Float32Array(n); for (let k = 0; k < n; k++) { const x = rest[k * 3] / r, y = rest[k * 3 + 1] / r, z = rest[k * 3 + 2] / r; fw[k] = sm((z - 0.1) / 0.4) * sm((0.95 - Math.abs(x)) / 0.35) * sm((y + 1.3) / 0.2); }
      geo.setAttribute('fw', new THREE.BufferAttribute(fw, 1));
      const prev = mat.onBeforeCompile; mat.onBeforeCompile = (sh, rr) => { prev(sh, rr); sh.uniforms.uHC = { value: V(0, -0.1 * r, -0.18 * r) };
        sh.vertexShader = sh.vertexShader.replace('void main() {', 'attribute float fw; uniform vec3 uHC;\nvoid main() {').replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normalize(mix(vec3(normal), normalize((position - uHC) * vec3(1.35, 0.9, 1.1)), fw));\n#ifdef USE_TANGENT\nvec3 objectTangent = vec3(tangent.xyz);\n#endif'); }; }
    const head = new THREE.Mesh(geo, mat); head.receiveShadow = false; head.castShadow = true; head.userData.dyn = true; S.gfx.ink(head, 0.6); root.add(head);
    // ears, set into the side of the skull
    const earMat = new THREE.MeshToonMaterial({ color: L.skin, gradientMap: S.gfx.gmapSkin }); S.gfx.rimify(earMat, 0.35);
    for (const sd of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(r * 0.2, 10, 8), earMat); e.scale.set(0.42, 1, 0.72); e.position.set(sd * r * P.w * 0.98, -r * 0.12, -r * 0.08); e.rotation.y = sd * 0.25; e.receiveShadow = false; root.add(e); }
    if (L.earring) for (const sd of [-1, 1]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.05, r * 0.008, 6, 16), new THREE.MeshToonMaterial({ color: '#d8dce8', gradientMap: S.gfx.gmap })); ring.position.set(sd * r * P.w * 1.0, -r * 0.3, -r * 0.05); ring.rotation.y = Math.PI / 2; root.add(ring); }   // small silver hoops
    // where on the surface a point of the face is (for the eyes and the brows)
    const surf = (x, y) => { let best = 0, bz = -9; for (let k = 0; k < n; k++) { const px = rest[k * 3] / r, py = rest[k * 3 + 1] / r, pz = rest[k * 3 + 2] / r; if (pz > 0 && Math.abs(px - x) < 0.03 && Math.abs(py - y) < 0.03 && pz > bz) { bz = pz; best = k; } } return bz > -9 ? bz : 0.8; };
    // ---- the face bones: each a region of skin with a weight per point
    const W = name => new Float32Array(n), w = { jaw: W(), cL: W(), cR: W(), kL: W(), kR: W(), bL: W(), bR: W() };
    const pivot = V(0, -0.2 * r, -0.35 * r);
    for (let k = 0; k < n; k++) {
      const x = rest[k * 3] / r, y = rest[k * 3 + 1] / r, z = rest[k * 3 + 2] / r, ax = Math.abs(x), front = sm((z - 0.1) / 0.3);
      w.jaw[k] = sm((P.lipY - 0.004 - y) / 0.014) * sm((0.7 - ax) / 0.3) * (y < -0.5 || z > 0.2 ? 1 : 0);   // everything below the lips: chin, lower lip, jaw
      const c = G2(ax - P.mouthW * 0.95, y - P.lipY, 0.07) * front; (x < 0 ? w.cR : w.cL)[k] = c;     // the corners of the mouth (her right is -x)
      const ck = G2(ax - 0.38, y + 0.4, 0.13) * front; (x < 0 ? w.kR : w.kL)[k] = ck;              // the cheeks
      const b = G2(ax - 0.32, y - 0.06, 0.12) * front * 0.6; (x < 0 ? w.bR : w.bL)[k] = b;            // the skin of the brow
    }
    // ---- the eyes: whites, an iris that turns, lids that close, a lash line with a wing
    const eyes = [], irisT = irisTex(L.eye || '#6f978c'), lidMat = earMat, lashMat = new THREE.MeshBasicMaterial({ color: '#24121a' });
    for (const sd of [-1, 1]) {
      const ex = sd * P.eyeX, ey = P.eyeY, zs = surf(ex, ey), er = P.eyeR, ctr = V(ex * r, ey * r, (zs - er * 0.05) * r);
      const eg = new THREE.Group(); eg.position.copy(ctr); eg.rotation.z = sd * 0.1; root.add(eg);   // the whole eye tilts a little: outer corner up
      const ball = new THREE.Group(); eg.add(ball);
      ball.add(new THREE.Mesh(new THREE.SphereGeometry(er * r, 20, 14), new THREE.MeshToonMaterial({ color: '#fbf6ee', gradientMap: S.gfx.gmapSkin })));
      const ig = new THREE.SphereGeometry(er * r * 1.004, 24, 10, 0, Math.PI * 2, 0, 0.66); ig.rotateX(Math.PI / 2);
      { const p = ig.attributes.position, u = ig.attributes.uv, R0 = er * r * Math.sin(0.66); for (let i = 0; i < p.count; i++) u.setXY(i, 0.5 + p.getX(i) / (2 * R0), 0.5 + p.getY(i) / (2 * R0)); }
      const iris = new THREE.Mesh(ig, new THREE.MeshBasicMaterial({ map: irisT })); iris.scale.y = 1.08; ball.add(iris);
      const lr = er * 1.07 * r;
      const up = new THREE.Group(), lo = new THREE.Group(); eg.add(up, lo);
      const ul = new THREE.Mesh(new THREE.SphereGeometry(lr, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2), lidMat); ul.receiveShadow = false; up.add(ul);
      const ll = new THREE.Mesh(new THREE.SphereGeometry(lr * 0.995, 22, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), lidMat); ll.receiveShadow = false; lo.add(ll);
      // the lash line on the upper lid's edge, heavier at the outer corner, and a wing
      const lp = []; for (let i = 0; i <= 18; i++) { const a = -1.35 + i / 18 * 2.75; lp.push(V(Math.sin(a) * lr * 1.01, 0, Math.cos(a) * lr * 1.01)); }
      const outer = sd > 0 ? lp[lp.length - 1] : lp[0]; void outer;
      const pts = sd > 0 ? lp : lp.map(p => V(-p.x, p.y, p.z)).reverse();
      const last = pts[pts.length - 1]; pts.push(V(last.x + sd * lr * 0.22, lr * 0.12, last.z - lr * 0.1), V(last.x + sd * lr * 0.4, lr * 0.3, last.z - lr * 0.2));
      const lash = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, r * 0.019, 6), lashMat); up.add(lash);
      const lpL = []; for (let i = 0; i <= 10; i++) { const a = (sd > 0 ? 0.2 : -1.45) + i / 10 * 1.25; lpL.push(V(Math.sin(a) * lr * 1.005, 0, Math.cos(a) * lr * 1.005)); }
      lo.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(lpL), 16, r * 0.0075, 4), lashMat));
      // the brow: a strip on the brow bone, thick at the head, tapering to a fine tail; its pivot at the tail
      const bp = [], N = 14; for (let i = 0; i <= N; i++) { const t = i / N, x = sd * (0.12 + t * 0.36), y = ey + 0.16 + 0.045 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.85) - t * 0.04; bp.push([x, y, surf(x, y) + 0.012, (0.042 - t * 0.032)]); }
      const bt = bp[N], bpos = [], bix = []; bp.forEach(([x, y, z, wd], i) => { bpos.push((x - bt[0]) * r, (y + wd / 2 - bt[1]) * r, (z - bt[2]) * r, (x - bt[0]) * r, (y - wd / 2 - bt[1]) * r, (z - bt[2]) * r); if (i) { const a = (i - 1) * 2; bix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
      const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(bpos, 3)); bg.setIndex(bix);
      const brow = new THREE.Group(); brow.position.set(bt[0] * r, bt[1] * r, bt[2] * r); brow.add(new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ color: S.shade(L.hairD || '#6a3020', 0.8), side: THREE.DoubleSide }))); root.add(brow);
      eyes.push({ sd, eg, ball, up, lo, brow, rest: brow.position.clone() });
    }
    // ---- posing: bone targets for each expression; eased toward each frame; the skin rebuilt only when it changes
    const cur = { jaw: 0, cy: 0, cx: 0, cz: 0, cyR: 0, cyL: 0, ky: 0, bIn: 0, bOut: 0, lidU: 0, lidL: 0, wink: 0, happy: 0, lx: 0, ly: 0 };
    let lastKey = '';
    const rig = { root, head, eyes, P, r };
    let dartT = 0, dx = 0, dy = 0;
    rig.update = function (E, blink, mouth, lx, ly, dt, vis, talking) {
      E = E || {}; const k = Math.min(1, (dt || 0.016) * 14);
      dartT -= dt || 0.016; if (dartT < 0) { dartT = talking ? 0.35 + Math.random() * 0.6 : 0.9 + Math.random() * 1.8; dx = (Math.random() - 0.5) * (talking ? 0.22 : 0.12); dy = (Math.random() - 0.5) * 0.08; }   // small darts of the eyes, quicker in conversation
      lx = (lx || 0) + dx; ly = (ly || 0) + dy; vis = vis || 0;
      const tgt = {
        jaw: (P.part || 0) + (E.mouth === 'o' ? 0.16 : E.mouth === 'grin' && mouth > 0 ? 0.1 : 0) + mouth * 0.11 + (E.hurt ? 0.04 : 0),   /* speech: how open, syllable by syllable */
        cy: E.mouth === 'grin' ? 0.03 : E.mouth === 'frown' ? -0.022 : E.joy ? 0.035 : E.mouth === 'grit' ? -0.008 : E.down ? 0.008 : 0,
        cx: (E.mouth === 'grin' || E.joy ? 0.014 : E.mouth === 'o' ? -0.02 : E.mouth === 'grit' ? 0.02 : 0) + vis * 0.014 * Math.min(1, mouth * 3),   /* and the lips round (oo) or widen (ee) as she talks */
        ky: E.mouth === 'grin' || E.joy ? 0.018 : 0,
        bIn: (E.browUp || 0) * 0.07 + (E.browIn || 0) * 0.06, bOut: (E.browUp || 0) * 0.05 - (E.browIn || 0) * 0.015,
        lidU: E.joy ? -0.42 : E.hurt ? -0.55 : Math.min((1 - (E.open || 1)) * -1.1 + (E.down ? -0.25 : 0) - Math.max(0, -ly) * 0.18, -0.85 * blink), lidL: E.joy ? 0.5 : E.hurt ? 0.4 : Math.max(0.45 * blink, E.mouth === 'grin' ? 0.1 : 0),   /* a blink, and the upper lid follows a downward glance */
        wink: E.wink ? 1 : 0, lx: S.clamp(lx || 0, -1, 1), ly: S.clamp(ly || 0, -1, 1) };
      for (const q in tgt) cur[q] += (tgt[q] - cur[q]) * (q === 'lidU' || q === 'lidL' ? Math.min(1, k * 2.2) : k);
      // the eyes: glance, lids (her left eye shuts for a wink, sighting down an arrow)
      for (const e of eyes) {
        e.ball.rotation.set(-cur.ly * 0.22, cur.lx * 0.32 * 1, 0);
        const wk = e.sd > 0 ? cur.wink : 0;
        e.up.rotation.x = -(0.7 + cur.lidU) * (1 - wk) + 0.32 * wk; e.lo.rotation.x = 0.74 - cur.lidL - 0.4 * wk;
        e.brow.position.set(e.rest.x, e.rest.y + (cur.bOut) * r, e.rest.z); e.brow.rotation.z = -e.sd * (cur.bIn - cur.bOut) * 1.6;
      }
      // the skin, only when the bones have moved enough to show
      const key = [cur.jaw, cur.cy, cur.cx, cur.ky, cur.bIn, cur.bOut].map(v => Math.round(v * 400)).join(',');
      if (key === lastKey) return; lastKey = key;
      const p = geo.attributes.position.array, ca = Math.cos(cur.jaw), sa = Math.sin(cur.jaw);
      for (let i = 0; i < n; i++) {
        let x = rest[i * 3], y = rest[i * 3 + 1], z = rest[i * 3 + 2];
        const wj = w.jaw[i]; if (wj > 0) { const py = y - pivot.y, pz = z - pivot.z, ny = py * ca - pz * sa, nz = py * sa + pz * ca; y += (ny + pivot.y - y) * wj; z += (nz + pivot.z - z) * wj; }
        const wc = w.cL[i] + w.cR[i]; if (wc > 0) { x += (w.cL[i] - w.cR[i]) * cur.cx * r; y += wc * cur.cy * r; z -= wc * Math.abs(cur.cy) * 0.3 * r; }
        const wk = w.kL[i] + w.kR[i]; if (wk > 0) { y += wk * cur.ky * r; z += wk * cur.ky * 0.4 * r; }
        const wb = w.bL[i] + w.bR[i]; if (wb > 0) y += wb * (cur.bIn + cur.bOut) * 0.5 * r;
        p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z;
      }
      geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
    };
    rig.update({}, 0, 0, 0, 0, 1);
    return rig;
  };

  // ---- the hair, for a sculpted head: a scalp that follows the skull, with a soft, curving hairline (no hard
  // edge: the clumps start at it and lie over it), and layered clumps of strands combed from the hairline and the
  // crown back to where her braid is tied at the nape. Each clump is tapered and a little flattened, carries the
  // strand texture and its band of shine along its length, and is shaded a touch lighter or darker than the next.
  // All of it is one mesh (one draw, one outline). The fringe, the strands by her face and the braid stay simulated.
  HD.surf = (d, style) => sculpt(d, HD.PROTO[style] || HD.PROTO.heroine, V());
  HD.hair = function (J, L, r, style, mat, colA, colB, colC) {
    const P = HD.PROTO[style] || HD.PROTO.heroine, root = new THREE.Group(); root.position.y = r * 0.95; J.head.add(root);
    const out = (d, lift) => { const p = sculpt(d.clone().normalize(), P, V()); return p.addScaledVector(p.clone().normalize(), lift).multiplyScalar(r); };
    const hairline = (d) => { const x = d.x; return d.z > 0 ? 0.36 + 0.06 * Math.cos(x * 3) - 0.16 * x * x : -2; };   // high in the middle, dipping at the temples
    // the scalp: everything above the hairline (and the whole back), lifted a little off the skull
    const sg = new THREE.SphereGeometry(1, 40, 30), sp = sg.attributes.position, d = V();
    for (let i = 0; i < sp.count; i++) { d.fromBufferAttribute(sp, i); let lift = 0.045; if (d.z > 0.1 && d.y < hairline(d)) lift = -0.25; else if (d.y < -0.15 && d.z > -0.2) lift = -0.25; else if (d.y < -0.6 + 0.25 * Math.abs(d.x)) lift = -0.25;   /* the nape hairline, low at the back */   // tucked inside where there is no hair
      const p = out(d, Math.max(0, lift)); if (lift < 0) p.multiplyScalar(0.8); sp.setXYZ(i, p.x, p.y, p.z); }
    sg.computeVertexNormals();
    const scalp = new THREE.Mesh(sg, mat(colA)); root.add(scalp);
    // the clumps
    const root2 = V(0, -0.2, -0.95).normalize(), parts = [], cols = [];
    const add = (a, k, w0, lift, cs, end, tip) => {   // a clump from scalp direction a toward the braid's tie (or toward end), k of the way
      const n = 14, ring = 6, pts = [], to = end || root2;
      for (let i = 0; i <= n; i++) { const t = i / n * k, dd = a.clone().lerp(to, t).normalize(); pts.push(out(dd, lift * (1 + 0.5 * Math.sin(t / k * Math.PI)) + (tip ? 0.04 * Math.sin(t * Math.PI) : 0))); }
      const base = parts.length ? parts.reduce((m, q) => m + q.length / 3, 0) : 0; void base;
      const pos = [], uv = [], ix = [];
      for (let i = 0; i <= n; i++) {
        const p = pts[i], T = (i < n ? pts[i + 1].clone().sub(p) : p.clone().sub(pts[i - 1])).normalize(), N = p.clone().normalize(), B = T.clone().cross(N).normalize(), Nn = B.clone().cross(T).normalize();
        const tt = i / n, w = w0 * r * (1 - (tip ? 0.95 : 0.75) * Math.pow(tt, tip ? 1.2 : 1.6)) * (tt < 0.08 ? 0.6 + tt * 5 : 1), th = w * (tip ? 0.28 : 0.38);
        for (let j = 0; j <= ring; j++) { const a2 = j / ring * Math.PI * 2; pos.push(p.x + B.x * Math.cos(a2) * w + Nn.x * Math.sin(a2) * th, p.y + B.y * Math.cos(a2) * w + Nn.y * Math.sin(a2) * th, p.z + B.z * Math.cos(a2) * w + Nn.z * Math.sin(a2) * th); uv.push(j / ring, 1 - tt); }
      }
      for (let i = 0; i < n; i++) for (let j = 0; j < ring; j++) { const a0 = i * (ring + 1) + j, b0 = a0 + 1, c0 = a0 + ring + 1, e0 = c0 + 1; ix.push(a0, c0, b0, b0, c0, e0); }
      parts.push({ pos, uv, ix }); cols.push(cs);
    };
    // along the hairline, from the side parting, combed up and back; then the crown in rows; then the sides over the ears
    const part = -0.18;
    for (let i = 0; i <= 12; i++) { const x = -0.78 + i / 12 * 1.56; if (Math.abs(x - part) < 0.05) continue; const z = Math.sqrt(Math.max(0.05, 1 - x * x - 0.16)); const a = V(x, hairline(V(x, 0, z)) + 0.04, z * 0.95); add(a, 0.98, 0.15, 0.06, i % 3 === 0 ? 'b' : i % 3 === 1 ? 'a' : 'c'); }
    for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) { const th = 0.35 + row * 0.32, ph = -1.2 + i / 8 * 2.4, a = V(Math.sin(th) * Math.sin(ph), Math.cos(th), Math.sin(th) * Math.cos(ph)); if (a.z < 0.1 && row === 0) continue; add(a, 0.92, 0.17, 0.075 + row * 0.01, (i + row) % 3 === 0 ? 'b' : (i + row) % 3 === 1 ? 'a' : 'c'); }
    for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) { const a = V(sd * 0.95, 0.3 - i * 0.16, 0.3 - i * 0.12); add(a, 0.95, 0.15, 0.06, i % 2 ? 'a' : 'b'); }
    if (L.bangs !== false) for (let i = 0; i < 7; i++) { const x0 = -0.2 + i * 0.12, a = V(x0, 0.62 - Math.abs(x0) * 0.2, 0.75), end = V(x0 * 0.85 + 0.14 + (i - 3) * 0.02, -0.02 + Math.abs(x0) * 0.12 - (i % 2) * 0.04, 0.95);   // the bangs: layered points over her forehead, swept from the parting, the tips resting above her brows
      add(a, 1, 0.13 - Math.abs(i - 3) * 0.008, 0.05, i % 3 === 0 ? 'c' : i % 3 === 1 ? 'a' : 'b', end, true); }
    for (let i = 0; i < 9; i++) { const ph = Math.PI + (-1.1 + i / 8 * 2.2), a = V(Math.sin(ph) * 0.85, -0.52 + 0.18 * Math.abs(Math.sin(ph)), Math.cos(ph) * 0.85); add(a, 0.95, 0.15, 0.05, i % 3 === 0 ? 'b' : 'a'); }   // the nape, gathered up to the tie
    // merge into one mesh, each clump shaded
    const CA = new THREE.Color(colA), CB = CA.clone().lerp(new THREE.Color(colB), 0.35), CC = CA.clone().lerp(new THREE.Color(colC), 0.3);   /* close shades of one colour: depth, not stripes */ let total = 0; for (const q of parts) total += q.pos.length / 3;
    const P3 = new Float32Array(total * 3), U2 = new Float32Array(total * 2), C3 = new Float32Array(total * 3), IX = []; let off = 0;
    parts.forEach((q, k) => { const c = cols[k] === 'a' ? CA : cols[k] === 'b' ? CB : CC; P3.set(q.pos, off * 3); U2.set(q.uv, off * 2); for (let i = 0; i < q.pos.length / 3; i++) C3.set([c.r / CA.r, c.g / CA.g, c.b / CA.b], (off + i) * 3); for (const i of q.ix) IX.push(i + off); off += q.pos.length / 3; });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P3, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U2, 2)); g.setAttribute('color', new THREE.BufferAttribute(C3, 3)); g.setIndex(IX); g.computeVertexNormals();
    const m = mat(colA).clone(); m.vertexColors = true; const clumps = new THREE.Mesh(g, m); S.gfx.ink(clumps, 0.3); root.add(clumps);
    return { scalp, clumps, tie: root2.clone().multiplyScalar(r * 1.0).add(V(0, r * 0.95, 0)) };
  };
  // ---- the neck: a real one, longer and slimmer, wider where it meets the shoulders, a soft throat in front and the
  // two long muscles from behind the ears down to the notch between the collarbones; it rises into the head under the jaw
  HD.neck = function (J, L, H, len) {
    const rings = 10, seg = 20, pts = [], ix = [];
    for (let j = 0; j <= rings; j++) { const t = j / rings, y = -H * 0.012 + t * len;
      const rx = H * (0.043 - 0.008 * sm(t * 1.6) + 0.001 * t), rz = H * (0.037 - 0.006 * sm(t * 1.6));
      for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, s = Math.sin(a), c = Math.cos(a);
        let x = s * rx, z = c * rz;
        z += H * 0.003 * G(a, 0.35) * G(t - 0.45, 0.2);                       // the throat
        const scm = G(Math.abs(s) - 0.82, 0.18) * (c > -0.3 ? 1 : 0.3); x += Math.sign(s) * H * 0.002 * scm; z += H * 0.002 * scm * (0.6 - t);   // the long muscles of the neck
        pts.push(x, y, z); } }
    for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, b = a + 1, c = a + seg + 1, e = c + 1; ix.push(a, b, c, b, e, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.setIndex(ix); g.computeVertexNormals();
    const m = new THREE.Mesh(g, S.gfx.mat(L.skin, { skin: true })); m.receiveShadow = false; S.gfx.ink(m, 0.5); J.neck.add(m); return m;
  };
  // ---- collarbones and the slope of the shoulders: the trapezius from the neck down to each shoulder; the
  // collarbones show where the neckline is open
  HD.shoulders = function (J, L, H, shW, torsoLen) {
    for (const sd of [-1, 1]) {
      const tr = S.gfx.mesh(new THREE.SphereGeometry(H * 0.05, 12, 8), L.top, { ink: false }); tr.scale.set(1.5, 0.42, 0.85); tr.position.set(sd * shW * 0.42, torsoLen * 0.97, -H * 0.006); tr.rotation.z = -sd * 0.28; J.spine.add(tr);   // the trapezius, under the tunic
      if (L.open) { const cb = S.gfx.mesh(new THREE.CapsuleGeometry(H * 0.006, shW * 0.55, 4, 8), L.skin, { ink: false, skin: true }); cb.rotation.z = Math.PI / 2 - sd * 0.12; cb.position.set(sd * shW * 0.33, torsoLen * 0.93, H * 0.046); J.spine.add(cb); }
    }
  };
})(window.SH);
