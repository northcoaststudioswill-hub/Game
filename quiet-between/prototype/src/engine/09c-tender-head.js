// ---------------------------------------------------------------- Tender's head, built to her reference sheets
// (docs/reference/tender: Front, Side, Back). Everything here is measured off those drawings:
//   the skull    lofted from three curves read off the sheets: the profile (side view), the back of the head, and the
//                width at every height (front view). A tapered jaw to a blunt chin, a small nose, a flat anime face
//   the face     painted in the sheet's own pixel coordinates and projected from the front, so the front view lines up
//                with the drawing: narrow, hard eyes under low straight brows, brown irises half under the lid, a wing
//                at the outer corner, two nostril marks, a short flat mouth, freckles over the nose and cheeks
//   the hair     dark brown, pulled up and back into a loose knot high on the back of her head; parted on her left, a
//                heavy fringe swept across to her right, long strands left hanging in front of both ears, an undercut
//                nape. Every lock is a tapered ribbon along a curve, all merged into one mesh
//   the neck     bare, with the shadow of her jaw across it
const TENDER_LOOK = { skin: '#f3b888', shade: '#b4835c', deep: '#795645', line: '#1e1412', hairCss: '#573e38', hairDark: '#33272a', hairLight: '#84604c' };
const TH_H = .238; // chin to crown, metres
const thTab = pts => t => { let i = 0; while (i < pts.length - 2 && t > pts[i + 1][0]) i++;
  const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)], d = p2[0] - p1[0], k = Math.min(1, Math.max(0, (t - p1[0]) / d));
  const m1 = (p2[1] - p0[1]) / ((p2[0] - p0[0]) || 1), m2 = (p3[1] - p1[1]) / ((p3[0] - p1[0]) || 1), k2 = k * k, k3 = k2 * k;
  return (2 * k3 - 3 * k2 + 1) * p1[1] + (k3 - 2 * k2 + k) * d * m1 + (-2 * k3 + 3 * k2) * p2[1] + (k3 - k2) * d * m2; };
// t runs from the chin (0) to the crown (1)
const TH_W = thTab([[0, .004], [.013, .0075], [.053, .024], [.092, .039], [.132, .052], [.171, .06], [.211, .066], [.25, .0698], [.289, .0726], [.329, .0754], [.368, .0776], [.408, .0798], [.447, .0804], [.487, .081], [.6, .082], [.72, .081], [.85, .07], [.93, .052], [.97, .035], [1, .004]]); // half width, read off Front.png row by row
const TH_F = thTab([[0, .092], [.013, .104], [.053, .106], [.092, .106], [.132, .108], [.171, .112], [.21, .114], [.25, .1175], [.289, .1175], [.33, .116], [.37, .115], [.45, .111], [.49, .108], [.526, .107], [.566, .11], [.605, .112], [.644, .111], [.684, .11], [.72, .106], [.76, .103], [.8, .099], [.842, .0945], [.9, .082], [.95, .06], [1, .004]]); // the profile, read off Side.png
const TH_B = thTab([[0, .07], [.05, .06], [.11, .04], [.19, .012], [.25, -.03], [.3, -.066], [.4, -.097], [.5, -.108], [.7, -.11], [.85, -.095], [.93, -.072], [.97, -.05], [1, -.004]]); // the back of the jaw, then the skull
const TH_N = thTab([[0, 1.9], [.12, 2.3], [.25, 2.7], [.36, 3.1], [.5, 3.2], [.62, 3], [.85, 2.3], [1, 2]]); // how square the front is
const thG = x => Math.exp(-x * x), thS = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
function thSkull(th, t, bumps) { const tc = Math.min(1, Math.max(0, t)), w = TH_W(tc), F = TH_F(tc), B = TH_B(tc), zc = (F + B) / 2, hd = (F - B) / 2, s = Math.sin(th), c = Math.cos(th), e = 2 / (c > 0 ? TH_N(tc) : 2);
  const x = w * Math.sign(s) * Math.pow(Math.abs(s), e); let z = zc + hd * Math.sign(c) * Math.pow(Math.abs(c), e);
  if (bumps && c > 0) { const ax = Math.abs(x);
    const prof = tc < .368 ? thS(.3, .368, tc) : 1 - thS(.368, .5, tc); z += .017 * thG(x / (.0036 + .003 * (1 - thS(.35, .44, tc)))) * prof; // the nose: a sharp tip, a narrow bridge
    z += .0012 * thG(x / .022) * (thG((tc - .262) / .022) + thG((tc - .215) / .022)); // lips, chin
    z -= .002 * thG((ax - .041) / .024) * thG((tc - .5) / .05); // eye sockets, brow
    } // cheekbones
  return [x, (t - .5) * TH_H, z]; }
// a point on the head, pushed out from the surface by `off`: th in degrees (0 is her nose, +90 her left ear, 180 the back)
function thP(deg, t, off = 0) { const p = thSkull(deg * Math.PI / 180, t), v = new THREE.Vector3(p[0], p[1], p[2]); if (!off) return v;
  const c = new THREE.Vector3(0, Math.min(.03, Math.max(-.05, p[1] - .02)), 0); return v.add(v.clone().sub(c).normalize().multiplyScalar(off)); }
function tenderSkullGeo() { const NR = 46, NS = 72, P = [], UV = [], idxF = [], idxB = [], back = [];
  for (let i = 0; i <= NR; i++) { const t = Math.pow(i / NR, 1.08);
    for (let j = 0; j <= NS; j++) { const u = -1 + 2 * j / NS, th = Math.PI * Math.sign(u) * Math.pow(Math.abs(u), 1.3), p = thSkull(th, t, true);
      P.push(p[0], p[1], p[2]); UV.push(.5 + p[0] / .2254, (p[1] + .1284) / .2254); back.push(Math.cos(th) < -.12); } }
  for (let i = 0; i < NR; i++) for (let j = 0; j < NS; j++) { const a = i * (NS + 1) + j, b = a + 1, c = a + NS + 1, d = c + 1, tgt = back[a] || back[b] || back[c] || back[d] ? idxB : idxF; tgt.push(a, b, c, b, d, c); }
  const bc = P.length / 3, p0 = thSkull(0, 0), p1 = thSkull(Math.PI, 0); P.push(0, p0[1] - .002, (p0[2] + p1[2]) / 2); UV.push(.5, .02); // under the chin
  for (let j = 0; j < NS; j++) idxF.push(bc, j + 1, j);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
  g.setIndex([...idxF, ...idxB]); g.addGroup(0, idxF.length, 0); g.addGroup(idxF.length, idxB.length, 1); g.computeVertexNormals();
  // the seam down the back: both columns sit on the same line, so give them the same normal
  const N = g.attributes.normal; for (let i = 0; i <= NR; i++) { const a = i * (NS + 1), b = a + NS, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); }
  // an anime face is lit as if it were much simpler than it is: lean every normal toward a plain egg, so light falls across her
  // face in one clean edge and her nose and lips don't throw bands of their own
  { const Pq = g.attributes.position; for (let i = 0; i < Pq.count; i++) { let sx = Pq.getX(i), sy = Pq.getY(i) * .7, sz = Pq.getZ(i) + .012; const sl = Math.hypot(sx, sy, sz) || 1, k = .82;
      const x = N.getX(i) * (1 - k) + sx / sl * k, y = N.getY(i) * (1 - k) + sy / sl * k, z = N.getZ(i) * (1 - k) + sz / sl * k, l = Math.hypot(x, y, z) || 1; N.setXYZ(i, x / l, y / l, z / l); } }
  return g; }
// ---- her face, painted in the reference sheet's pixel space (an 8x crop of Front.png: the chin is at y 770, eyes at 372)
function tenderFaceTex(FR) { const K = TENDER_LOOK, S = FR / 720;
  return canvasTex(FR * 4, FR * 2, g => {
    const one = (ox, oy, f) => { g.save(); g.beginPath(); g.rect(ox, oy, FR, FR); g.clip(); g.setTransform(S, 0, 0, S, ox - 102 * S, oy - 80 * S);
      const CX = 462, look = f === 1 ? -10 : f === 2 ? 10 : 0, shut = f === 3, wince = f === 6;
      g.fillStyle = K.skin; g.fillRect(102, 80, 720, 720);
      for (const s of [-1, 1]) { const b = g.createRadialGradient(CX + s * 160, 462, 10, CX + s * 160, 462, 105); b.addColorStop(0, 'rgba(232,128,96,.2)'); b.addColorStop(1, 'rgba(232,128,96,0)'); g.fillStyle = b; g.fillRect(102, 330, 720, 280); } // warmth in the cheeks
      { const b = g.createLinearGradient(0, 640, 0, 800); b.addColorStop(0, 'rgba(180,131,92,0)'); b.addColorStop(1, 'rgba(180,131,92,.3)'); g.fillStyle = b; g.fillRect(102, 640, 720, 160); } // the jaw turning under
      // where her hair grows from: the part on her left, the fringe side dark down to the temple
      g.fillStyle = K.hairDark; g.beginPath(); for (const [x, y] of [[102, 80], [520, 80], [506, 106], [418, 158], [338, 230], [266, 298], [226, 346], [102, 360]]) g.lineTo(x, y); g.fill();
      g.beginPath(); for (const [x, y] of [[520, 80], [566, 88], [640, 110], [702, 170], [740, 250], [754, 332], [822, 336], [822, 80]]) g.lineTo(x, y); g.fill();
      // freckles: over the bridge of her nose and out across both cheeks
      { let sd = 7; const rn = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }, gs = () => (rn() + rn() + rn() - 1.5) / 1.5;
        for (let i = 0; i < 64; i++) { const c = i % 3, x = CX + (c === 0 ? gs() * 46 : (c === 1 ? -1 : 1) * (150 + gs() * 78)), y = 446 + gs() * 30 - (c === 0 ? 6 : 0);
          g.fillStyle = `rgba(190,128,88,${.5 + rn() * .4})`; g.beginPath(); g.arc(x, y, 2 + rn() * 2.1, 0, 7); g.fill(); } }
      for (const s of [-1, 1]) { const X = d => CX + s * d;
        // the shade between brow and lid
        g.fillStyle = 'rgba(180,131,92,.88)'; g.beginPath(); g.moveTo(X(80), 334); g.quadraticCurveTo(X(150), 302, X(238), 296); g.lineTo(X(244), 340); g.quadraticCurveTo(X(170), 326, X(86), 376); g.fill();
        if (!shut && !wince) {
          const eye = () => { g.beginPath(); g.moveTo(X(86), 383); g.bezierCurveTo(X(106), 356, X(150), 346, X(188), 346); g.lineTo(X(230), 350); g.bezierCurveTo(X(228), 374, X(208), 391, X(172), 393); g.bezierCurveTo(X(140), 394, X(108), 390, X(86), 383); g.closePath(); };
          g.fillStyle = '#f7f0e8'; eye(); g.fill(); g.save(); eye(); g.clip();
          { const b = g.createLinearGradient(0, 344, 0, 372); b.addColorStop(0, 'rgba(96,70,62,.6)'); b.addColorStop(1, 'rgba(96,70,62,0)'); g.fillStyle = b; g.fillRect(CX - 300, 340, 600, 34); } // the lid's shadow on the white
          const ix = X(158) + look, iy = 372, ir = g.createLinearGradient(0, iy - 28, 0, iy + 28); ir.addColorStop(0, '#34231b'); ir.addColorStop(.45, '#6a4832'); ir.addColorStop(1, '#a3744a');
          g.fillStyle = ir; g.beginPath(); g.ellipse(ix, iy, 27, 29, 0, 0, 7); g.fill(); g.strokeStyle = '#231712'; g.lineWidth = 3.5; g.stroke();
          g.fillStyle = '#17100d'; g.beginPath(); g.ellipse(ix, iy - 1, 10.5, 12, 0, 0, 7); g.fill();
          g.fillStyle = 'rgba(214,160,104,.55)'; g.beginPath(); g.ellipse(ix, iy + 17, 15, 6, 0, 0, 7); g.fill(); // light coming up through the iris
          g.fillStyle = '#fff'; g.beginPath(); g.arc(ix - 10, iy - 11, 5.5, 0, 7); g.fill(); g.beginPath(); g.arc(ix + 9, iy + 9, 2.4, 0, 7); g.fill();
          g.restore();
          // the upper lid: heavy, straight, low at the nose, a wing at the outer corner
          g.fillStyle = K.line; g.beginPath(); g.moveTo(X(82), 386); g.bezierCurveTo(X(104), 352, X(150), 339, X(190), 339); g.lineTo(X(230), 343); g.lineTo(X(258), 330); g.lineTo(X(238), 356); g.bezierCurveTo(X(200), 351, X(150), 352, X(118), 365); g.quadraticCurveTo(X(100), 373, X(82), 386); g.fill();
          g.strokeStyle = 'rgba(58,38,32,.9)'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(X(233), 354); g.quadraticCurveTo(X(228), 384, X(190), 392); g.lineTo(X(150), 394); g.stroke(); // lower lid, outer half only
          g.strokeStyle = 'rgba(122,82,58,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(X(112), 348); g.quadraticCurveTo(X(165), 327, X(234), 332); g.stroke(); // the crease
        } else { g.strokeStyle = K.line; g.lineWidth = 7.5; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
          if (shut) { g.moveTo(X(86), 380); g.quadraticCurveTo(X(160), 398, X(232), 372); g.lineTo(X(254), 358); } else { g.moveTo(X(88), 374); g.lineTo(X(166), 390); g.lineTo(X(240), 366); }
          g.stroke(); }
        // the brow: thick and low at the nose, thinning as it climbs
        const bi = wince ? 12 : 0; g.fillStyle = '#221613'; g.beginPath(); g.moveTo(X(76), 310 + bi); g.bezierCurveTo(X(110), 291 + bi * .6, X(160), 279, X(244), 264); g.lineTo(X(246), 270); g.bezierCurveTo(X(172), 291, X(126), 307 + bi * .6, X(86), 329 + bi); g.quadraticCurveTo(X(71), 323 + bi, X(76), 310 + bi); g.fill(); }
      for (const s of [-1, 1]) { g.fillStyle = '#bd8058'; g.save(); g.translate(CX + s * 23, 497); g.rotate(s * -.3); g.beginPath(); g.ellipse(0, 0, 7.5, 4.6, 0, 0, 7); g.fill(); g.restore(); } // nostrils
      g.lineCap = 'round'; g.lineJoin = 'round';
      if (f === 4 || f === 5) { const d = f === 4 ? 632 : 612, lips = () => { g.beginPath(); g.moveTo(398, 593); g.quadraticCurveTo(CX, 582, 526, 593); g.quadraticCurveTo(504, d, CX, d + 2); g.quadraticCurveTo(420, d, 398, 593); g.closePath(); };
        lips(); g.fillStyle = '#4a1f1c'; g.fill(); g.save(); g.clip(); g.fillStyle = '#efe6dc'; g.fillRect(398, 578, 130, f === 4 ? 20 : 17); g.fillStyle = '#a8544a'; g.beginPath(); g.ellipse(CX, d + 6, 36, 13, 0, 0, 7); g.fill(); g.restore(); lips(); g.strokeStyle = '#3a1f18'; g.lineWidth = 3.5; g.stroke(); }
      else { g.strokeStyle = '#5e3628'; g.lineWidth = 4.6; g.beginPath(); if (wince) { g.moveTo(386, 606); g.quadraticCurveTo(CX, 586, 538, 606); } else { g.moveTo(382, 598); g.quadraticCurveTo(424, 588, CX, 585); g.quadraticCurveTo(500, 588, 541, 599); } g.stroke(); }
      g.strokeStyle = 'rgba(180,131,92,.6)'; g.lineWidth = 4; g.beginPath(); g.moveTo(438, 624 + (f === 4 ? 22 : 0)); g.quadraticCurveTo(CX, 629 + (f === 4 ? 22 : 0), 488, 624 + (f === 4 ? 22 : 0)); g.stroke(); // under the lower lip
      g.restore(); };
    for (let f = 0; f < 8; f++) one((f % 4) * FR, (f < 4 ? 0 : 1) * FR, f === 7 ? 0 : f); }, false); }
// ---- hair: a sculpted cap for the mass, ribbons along curves for the locks, all in one geometry
function tenderHairGeo() { const P = [], U = [], C = [], I = []; let sd = 20261203; const rn = () => { sd |= 0; sd = sd + 0x6D2B79F5 | 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const V = (x, y, z) => new THREE.Vector3(x, y, z), CEN = V(0, .01, -.005), TIE = V(0, .102, -.108), BC = V(0, .074, -.162), BR = V(.064, .074, .052);
  // a lock: `pts` root to tip, `r` half width, o: { flat, tp (tip sharpness), root (taper the root too), tint, seg, cen }
  const lock = (pts, r, o = {}) => { const cv = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', .5), L = o.seg || 16, R = 7, base = P.length / 3, tint = (o.tint || 1) * (.9 + rn() * .2), u0 = rn(), cen = o.cen || CEN, flat = o.flat || .42;
    for (let i = 0; i <= L; i++) { const s = i / L, p = cv.getPoint(s), tan = cv.getTangent(s); let n = p.clone().sub(cen); n.addScaledVector(tan, -n.dot(tan)); if (n.lengthSq() < 1e-8) n.set(0, 1, 0); n.normalize(); const b = tan.clone().cross(n).normalize();
      const rr = r * (o.root ? thS(0, .14, s) : .7 + .3 * thS(0, .2, s)) * Math.pow(Math.max(0, 1 - Math.pow(s, o.tp || 2.4)), .75);
      for (let k = 0; k <= R; k++) { const a = k / R * Math.PI * 2, q = p.clone().addScaledVector(b, Math.cos(a) * rr).addScaledVector(n, Math.sin(a) * rr * flat + rr * flat * .4);
        P.push(q.x, q.y, q.z); U.push(u0 + k / R * .5, s); const sh = tint * (.8 + .2 * thS(0, .3, s)) * (.84 + .16 * Math.max(0, Math.sin(a))); C.push(sh, sh, sh); } }
    for (let i = 0; i < L; i++) for (let k = 0; k < R; k++) { const a = base + i * (R + 1) + k, b = a + 1, c = a + R + 1, d = c + 1; I.push(a, b, c, b, d, c); } };
  // the hairline, by angle: how far down the hair grows (the part is on her left; the fringe side grows from higher up)
  const lineL = thTab([[12, .9], [30, .89], [50, .84], [65, .74], [75, .63], [85, .57], [100, .53], [115, .37], [130, .3], [180, .29]]), lineR = thTab([[-12, .9], [18, .78], [35, .67], [52, .57], [70, .56], [85, .56], [100, .53], [115, .37], [130, .3], [180, .29]]);
  const hairline = deg => deg >= 12 ? lineL(deg) : lineR(-deg);
  const dirOf = v => v.clone().sub(CEN).normalize(), solve = dir => { const deg = Math.atan2(dir.x, dir.z) * 180 / Math.PI; let lo = 0, hi = 1; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2, p = thP(deg, m).sub(CEN); if (p.y / p.length() < dir.y) lo = m; else hi = m; } return [deg, (lo + hi) / 2]; }, onSkull = (dir, off) => { const [deg, t] = solve(dir); return thP(deg, t, off); };
  // how far the hair stands off her head: e runs from the hairline (0) to the tie (1)
  const vol = (deg, t, e) => { const ad = Math.abs(deg), ramp = Math.pow(thS(0, .16, e), .7), side = Math.pow(Math.abs(Math.sin(deg * Math.PI / 180)), 1.5) * thS(.5, .66, t) * (1 - thS(.84, .97, t)), top = thS(.78, .97, t), /* no side volume at the very crown: the angle means nothing there and it stood up in a ridge */ backness = thS(115, 150, ad) * (1 - thS(.8, .95, t));
    let off = .004 + ramp * (.014 + .028 * side + .021 * top) * (1 - .55 * backness); if (ad > 104 && t < .5) off = .004 + (off - .004) * thS(.42, .5, t); return off + (.016 - off) * thS(.8, 1, e); };
  // the cap: every line of it runs from the hairline back to the tie, so its ridges are her hair pulled back
  { const a = dirOf(TIE), u = V(1, 0, 0), w = a.clone().cross(u).normalize(), NA = 112, NB = 15, B0 = .2, base = P.length / 3;
    const dir = (al, be) => a.clone().multiplyScalar(Math.cos(be)).addScaledVector(u, Math.cos(al) * Math.sin(be)).addScaledVector(w, Math.sin(al) * Math.sin(be));
    const inside = (al, be) => { const [deg, t] = solve(dir(al, be)); return t > hairline(deg); };
    for (let j = 0; j <= NA; j++) { const al = j / NA * Math.PI * 2; let lo = B0, hi = B0; while (hi < 3.1 && inside(al, hi)) { lo = hi; hi += .06; } for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (inside(al, m)) lo = m; else hi = m; }
      const rdg = .5 + .5 * Math.sin(al * 11 + 1.5 * Math.sin(al * 4 + .7));
      for (let i = 0; i <= NB; i++) { const be = B0 + (lo - B0) * i / NB, e = 1 - i / NB, [deg, t] = solve(dir(al, be)), under = Math.abs(deg) > 104 && t < .5 ? 1 - thS(.42, .5, t) : 0, rd = (1 - under) * thS(0, .2, e) * (1 - thS(.7, 1, e));
        const p = thP(deg, t, vol(deg, t, e) + .0065 * (rdg - .5) * 2 * rd); P.push(p.x, p.y, p.z); U.push(j / NA * 9, i / NB * 2); const sh = (.72 + .28 * rdg * rd + .1 * (1 - rd)) * (1 - .8 * under); C.push(sh, sh, sh); } }
    for (let j = 0; j < NA; j++) for (let i = 0; i < NB; i++) { const p = base + j * (NB + 1) + i, q = p + NB + 1; I.push(p, q, p + 1, p + 1, q, q + 1); }
    const c = P.length / 3, p0 = onSkull(a, .018); P.push(p0.x, p0.y, p0.z); U.push(0, 0); C.push(.6, .6, .6); for (let j = 0; j < NA; j++) I.push(c, base + j * (NB + 1), base + (j + 1) * (NB + 1)); }
  // the nape: the undercut carries on down the back of her neck to a ragged point
  { const base = P.length / 3, NS = 18, NR = 6; for (let i = 0; i <= NR; i++) for (let j = 0; j <= NS; j++) { const ph = (-62 + 124 * j / NS) * Math.PI / 180, yb = -.1 + .014 * Math.abs(Math.sin(ph * 4.1)) - .024 * thG(ph / .12) + .034 * thS(.55, 1.08, Math.abs(ph)), y = -.03 + (yb + .03) * i / NR, R = .062 - .004 * thS(0, .6, i / NR);
      P.push(Math.sin(ph) * R, y, -.014 - Math.cos(ph) * R); U.push(j / NS * 3, i / NR); C.push(.13, .13, .13); }
    for (let i = 0; i < NR; i++) for (let j = 0; j < NS; j++) { const p = base + i * (NS + 1) + j, q = p + NS + 1; I.push(p, q, p + 1, p + 1, q, q + 1); } }
  // ribbons over the cap, pulled back to the tie: the sides, and the back combed up from the undercut line
  const swept = (deg, r, off, o = {}) => { const A = thP(deg, hairline(deg) + (o.up || .012), .008), dA = dirOf(A), dE = dirOf(TIE), pts = [A];
    for (let i = 1; i <= 5; i++) { const s = i / 6, d = dA.clone().lerp(dE, s).normalize(), [dg, t] = solve(d); pts.push(thP(dg, t, vol(dg, t, s) * .8 + off)); } pts.push(TIE.clone()); lock(pts, r, { flat: .3, tp: 6, seg: 18, tint: o.tint }); };
  for (const deg of [70, 88, 106, -72, -90, -108]) swept(deg, .024, .006);
  for (const deg of [126, 146, 166, -174, -154, -134]) swept(deg, .023, .006, { up: .2, tint: .95 });
  // the fringe: it lifts off the part, then falls across her forehead to her right, each lock longer and further out than the last
  lock([V(.02, .108, .086), V(.004, .13, .104), V(-.03, .088, .116), V(-.055, .046, .108), V(-.072, .012, .093), V(-.08, -.022, .08)], .022, { tp: 2.3, seg: 20 });
  lock([V(.022, .124, .07), V(-.005, .15, .088), V(-.052, .116, .102), V(-.092, .06, .087), V(-.11, .008, .062), V(-.114, -.034, .046)], .025, { tp: 2.4, seg: 20 });
  lock([V(.024, .116, .078), V(.0, .14, .097), V(-.042, .102, .11), V(-.074, .054, .098), V(-.092, .012, .078), V(-.098, -.026, .064)], .02, { tp: 2.3, seg: 20 });
  lock([V(.015, .136, .045), V(-.02, .156, .052), V(-.076, .138, .052), V(-.126, .086, .036), V(-.149, .03, .02), V(-.152, -.02, .015), V(-.171, -.046, .02)], .026, { tp: 2.1, seg: 22 });
  lock([V(.018, .13, .058), V(-.012, .151, .07), V(-.064, .13, .078), V(-.11, .074, .062), V(-.132, .02, .04), V(-.136, -.03, .03)], .023, { tp: 2.3, seg: 20 }); // the one that kicks out sideways
  lock([V(-.02, .152, .0), V(-.07, .15, .004), V(-.118, .11, .0), V(-.144, .045, -.01), V(-.15, -.018, -.006), V(-.142, -.06, .0), V(-.15, -.086, .004)], .022, { tp: 2.2, seg: 22 }); // down the side of her face, past her jaw
  lock([thP(14, 1.0, .03), thP(-28, .97, .036), thP(-58, .84, .03), thP(-77, .64, .024), V(-.1, -.02, .016), V(-.108, -.07, .024), V(-.1, -.125, .038), V(-.086, -.17, .044)], .0085, { tp: 2.6, seg: 22 });
  lock([V(-.11, .06, .04), V(-.124, 0, .035), V(-.12, -.066, .035), V(-.104, -.122, .042)], .008, { tp: 2, seg: 14 });
  lock([V(-.1, .09, -.03), V(-.13, .03, -.04), V(-.132, -.03, -.036), V(-.122, -.076, -.03), V(-.13, -.094, -.028)], .012, { tp: 2.4 });
  lock([thP(8, .92, .012), thP(-6, .86, .015), thP(-18, .78, .012), thP(-24, .7, .009)], .0085, { tp: 2 }); // a short one loose over her brow
  lock([thP(-30, .9, .03), thP(-52, .7, .034), V(-.096, .012, .074), V(-.104, -.03, .07)], .0045, { tp: 1.6, flat: .8 }); // a wisp
  // her left: rolled back off her face, with long strands left out in front of the ear
  lock([V(.03, .104, .088), V(.056, .137, .07), V(.096, .122, .03), V(.12, .084, -.02), V(.106, .075, -.07), V(.05, .1, -.106)], .03, { tp: 5, seg: 20, flat: .2 });
  lock([thP(50, .85, .01), V(.106, .086, .04), V(.132, .05, 0), V(.123, .046, -.05), V(.08, .082, -.1)], .028, { tp: 5, seg: 20, flat: .2 });
  lock([thP(44, .9, .014), thP(64, .79, .022), thP(79, .62, .021), V(.094, -.02, .012), V(.1, -.07, .02), V(.092, -.13, .034), V(.076, -.178, .04)], .0085, { tp: 2.6, seg: 22 });
  lock([thP(70, .86, .02), V(.118, .062, .012), V(.135, -.008, .008), V(.128, -.058, .014), V(.113, -.086, .02)], .0105, { tp: 2.2, seg: 18 }); // bowing out past the ear
  lock([thP(60, .8, .022), thP(78, .56, .024), V(.094, -.062, .05), V(.086, -.108, .054)], .0048, { tp: 1.6, flat: .8 });
  lock([thP(96, .7, .026), thP(110, .5, .026), V(.104, -.04, -.03), V(.11, -.082, -.024)], .01, { tp: 2.4 });
  // the top: three broad locks from the part, up over her crown and down into the tie
  lock([V(.02, .118, .072), V(.016, .147, .03), V(.01, .15, -.03), V(.004, .135, -.1)], .031, { tp: 6, flat: .22 });
  lock([V(-.012, .128, .06), V(-.034, .147, .02), V(-.034, .147, -.04), V(-.016, .13, -.102)], .03, { tp: 6, flat: .22 });
  lock([V(.046, .114, .06), V(.062, .139, .02), V(.056, .141, -.04), V(.03, .128, -.102)], .029, { tp: 6, flat: .22 });
  lock([V(-.018, .16, .0), V(-.004, .186, -.03), V(.018, .182, -.062), V(.02, .158, -.092)], .004, { tp: 1.4, flat: .8, root: true }); // loose loops that never lay flat
  lock([V(.026, .156, .01), V(.046, .178, -.024), V(.05, .17, -.064), V(.034, .15, -.094)], .0038, { tp: 1.4, flat: .8, root: true });
  // the tie, and the knot behind it: loose, heavy, falling back off the crown
  { const base = P.length / 3, g = new THREE.TorusGeometry(.03, .008, 6, 16), gp = g.attributes.position, gi = g.index, q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), BC.clone().sub(TIE).normalize()); for (let i = 0; i < gp.count; i++) { const p = V(gp.getX(i), gp.getY(i), gp.getZ(i)).applyQuaternion(q).add(TIE).add(V(0, -.004, -.012)); P.push(p.x, p.y, p.z); U.push(.02, .5); C.push(.4, .4, .4); } for (let i = 0; i < gi.count; i++) I.push(base + gi.getX(i)); }
  { const base = P.length / 3, g = new THREE.SphereGeometry(1, 16, 12), gp = g.attributes.position, gi = g.index; for (let i = 0; i < gp.count; i++) { P.push(gp.getX(i) * BR.x * .84 + BC.x, gp.getY(i) * BR.y * .84 + BC.y, gp.getZ(i) * BR.z * .84 + BC.z); U.push(i * .13, i * .07); C.push(.46, .46, .46); } for (let i = 0; i < gi.count; i++) I.push(base + gi.getX(i)); }
  const onBun = (d, k = 1) => BC.clone().add(V(d.x * BR.x * k, d.y * BR.y * k, d.z * BR.z * k));
  for (let k = 0; k < 18; k++) { const ax = V(rn() - .5, (rn() - .5) * .9, rn() - .5).normalize(), u = V(.3, 1, .2).cross(ax).normalize(), w = ax.clone().cross(u), d = (rn() - .5) * .7, rr = Math.sqrt(1 - d * d), a0 = rn() * 7, span = 2.0 + rn() * 1.5, pts = [];
    for (let i = 0; i <= 7; i++) { const a = a0 + span * i / 7; pts.push(onBun(ax.clone().multiplyScalar(d).addScaledVector(u, Math.cos(a) * rr).addScaledVector(w, Math.sin(a) * rr), 1 + .04 * Math.sin(i * 1.3 + k))); }
    lock(pts, .022 + rn() * .011, { flat: .5, tp: 3.2, root: true, cen: BC, seg: 16 }); }
  // curl ends: they lie round the knot and only lift off it at the tip, so it reads as rolled hair rather than spikes
  for (let k = 0; k < 16; k++) { const d = V((rn() - .5) * 2, rn() * 1.75 - .9, -rn() * .8 + .1).normalize(), ax = V(rn() - .5, rn() - .5, rn() - .5).cross(d).normalize(), turn = .3 + rn() * .16, lift = .2 + rn() * .26, pts = [];
    for (let i = 0; i <= 4; i++) { const s = i / 4; pts.push(onBun(d.clone().applyAxisAngle(ax, turn * i), .96 + .08 * s + lift * s * s * s)); }
    lock(pts, .011 + rn() * .007, { flat: .5, tp: 2.2, cen: BC, seg: 14 }); }
  // the ends of it: the knot is a tail doubled over, and the ends spray out of it, up off the top, straight back, and hanging under
  for (const [x, y, z, r] of [[-.034, -.082, -.15, .015], [.028, -.07, -.172, .014], [-.052, -.04, -.214, .014], [.046, -.03, -.222, .013], [0, -.048, -.232, .012], [-.04, .03, -.24, .012], [.05, .042, -.234, .013],
    [-.03, .15, -.192, .011], [.03, .154, -.186, .012], [.004, .166, -.168, .009], [-.094, .0, -.172, .012], [.092, .012, -.166, .012], [-.086, .096, -.156, .011], [.088, .1, -.152, .011]]) {
    const tip = V(x, y, z), d = tip.clone().sub(BC), dn = d.clone().normalize(), root = onBun(dn, .55), sw = V(rn() - .5, rn() - .5, rn() - .5).cross(dn).normalize().multiplyScalar(.024 + rn() * .014);
    lock([root, onBun(dn, 1).addScaledVector(sw, .7), BC.clone().addScaledVector(d, .8).add(sw), tip], r * 1.25, { flat: .34, tp: 1.9, root: true, cen: BC, seg: 14 }); }
  // and a few fine flyaways arcing off the top of it
  for (let k = 0; k < 5; k++) { const d = V((rn() - .5) * 1.4, .5 + rn() * .5, -rn() * .5).normalize(), ax = V(rn() - .5, rn() - .5, rn() - .5).cross(d).normalize(), pts = [];
    for (let i = 0; i <= 4; i++) { const s = i / 4; pts.push(onBun(d.clone().applyAxisAngle(ax, .34 * i), .95 + .34 * Math.sin(s * 2.4))); }
    lock(pts, .0032 + rn() * .0012, { flat: .8, tp: 1.5, cen: BC, seg: 12 }); }
  // thin strands that slipped the knot, down the back of her neck
  for (const sx of [-1, 1]) { lock([thP(sx * 138, .42, .014), thP(sx * 140, .3, .016), V(sx * .068, -.095, -.06), V(sx * .084, -.132, -.056)], .0048, { tp: 1.6, flat: .8 }); lock([thP(sx * 122, .46, .014), V(sx * .09, -.04, -.05), V(sx * .104, -.088, -.046)], .004, { tp: 1.6, flat: .8 }); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }
// strands painted along the length of every lock: mostly mid brown, dark lines between, a few lit ones
const tenderHairTex = () => canvasTex(256, 64, (g, w, h) => { const K = TENDER_LOOK; g.fillStyle = K.hairCss; g.fillRect(0, 0, w, h); let sd = 11; const rn = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  for (let i = 0; i < 20; i++) { const x = rn() * w, lit = rn() < .35, lw = lit ? 3 + rn() * 9 : 1 + rn() * 2.5; g.fillStyle = lit ? K.hairLight : K.hairDark; g.globalAlpha = lit ? .4 : .75; g.fillRect(x, 0, lw, h); if (x + lw > w) g.fillRect(x - w, 0, lw, h); } g.globalAlpha = 1; });
const TENDER_HEAD = {};
// builds her head: returns { head (a group: skull, ears, hair), neck (a mesh), tex (the face atlas, cloned for this figure) }
function tenderHead() { const K = TENDER_LOOK, T = TENDER_HEAD;
  if (!T.skull) { T.skull = tenderSkullGeo(); T.hair = tenderHairGeo(); T.faceTex = tenderFaceTex(typeof COARSE !== 'undefined' && COARSE ? 256 : 512); T.hairTex = tenderHairTex();
    T.neckTex = canvasTex(256, 128, (g, w, h) => { g.fillStyle = K.skin; g.fillRect(0, 0, w, h); g.fillStyle = K.deep; g.beginPath(); g.moveTo(w * .5 - 66, 0); g.lineTo(w * .5 + 66, 0); g.lineTo(w * .5 + 58, 30); g.quadraticCurveTo(w * .5 + 30, 52, w * .5, 72); g.quadraticCurveTo(w * .5 - 30, 52, w * .5 - 58, 30); g.fill(); }, false); }
  const tex = T.faceTex.clone(); tex.needsUpdate = true; tex.repeat.set(.25, .5); tex.offset.set(0, .5); tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  const faceM = new THREE.MeshStandardMaterial({ map: tex, color: 0xa2a2a2, roughness: .78, metalness: 0, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .4 }); // no rim light on skin: in profile it burned her face out
  const skinM = new THREE.MeshStandardMaterial({ color: new THREE.Color(K.skin).multiplyScalar(.635), roughness: .78, metalness: 0, emissive: K.skin, emissiveIntensity: .4 }); // no rim on the back of her head: from behind it only ever read as glare
  const shadeM = new THREE.MeshStandardMaterial({ color: K.shade, roughness: .8, emissive: K.shade, emissiveIntensity: .4 });
  const hairM = new THREE.MeshStandardMaterial({ map: T.hairTex, vertexColors: true, roughness: .62, metalness: 0, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: T.hairTex, emissiveIntensity: .2 });
  const head = new THREE.Group(); head.add(new THREE.Mesh(T.skull, [faceM, skinM]));
  for (const sd of [-1, 1]) { const ear = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), skinM); ear.scale.set(.007, .033, .02); ear.position.set(sd * .081, -.005, -.025); ear.rotation.set(-.2, sd * -.25, sd * -.12); head.add(ear);
    const inner = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), shadeM); inner.scale.set(.0035, .02, .01); inner.position.set(sd * .0862, -.003, -.023); inner.rotation.copy(ear.rotation); head.add(inner); }
  head.add(new THREE.Mesh(T.hair, hairM));
  // the neck: leaning forward a little, as wide as the sheet draws it, the jaw's shadow across the top
  const ng = new THREE.CylinderGeometry(.046, .051, .18, 20, 4, true); ng.rotateY(Math.PI); ng.scale(1.04, 1, .98); ng.translate(0, .008, -.016); // the mesh sits at y .03 in neck space; its top is up inside her jaw
  ng.computeVertexNormals();
  const nT = T.neckTex.clone(); nT.needsUpdate = true; const neck = new THREE.Mesh(ng, new THREE.MeshStandardMaterial({ map: nT, color: 0x8e8e8e, roughness: .85, emissive: 0xffffff, emissiveMap: nT, emissiveIntensity: .4 }));
  return { head, neck, tex, faceM, hairM }; }
