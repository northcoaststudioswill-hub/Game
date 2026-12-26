// flesh.js: volume. Limbs, joints and domes are baked once as bristle-lit little paintings (per material, light side,
// proportion) and the rig then turns and stretches them. Idea lifted from Vance's style target.
import { clamp, lerp, noise, canvas, TAU } from './brush.js';
const ASP = [0, .5, 1, 1.7, 2.6, 4, 6.5, 11, 20], TAP = [.3, .55, .78, 1, 1.3, 1.7], PX = 17, SIDES = 10, cache = new Map();
const pick = (L, v) => { let b = 0, d = 1e9; for (let i = 0; i < L.length; i++) { const e = Math.abs(Math.log((L[i] + .08) / (v + .08))); if (e < d) { d = e; b = i; } } return b; };
const hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)], mixc = (a, b, t) => [0, 1, 2].map(i => lerp(a[i], b[i], t));
function ramp(day, night, s) { const D = day.map(hex), N = night.map(hex), deep = [14, 11, 40], sun = [mixc(N[0], D[2], .25), mixc(N[0], D[2], .72), D[0], mixc(D[0], D[1], .8), mixc(D[1], [255, 252, 238], .6)], dark = [mixc(N[2], deep, .55), N[2], N[0], N[1], mixc(N[3] || N[1], [205, 240, 255], .3)]; return sun.map((c, i) => mixc(c, dark[i], s)); }
const RING = [.5, .26, .15]; // ink round the edge, as a share of the radius: thin things keep a line you can see
function bake(day, night, s, side, asp, tap, tex, ring) {
  const L = ASP[asp] * PX * 2, ra = tap > 3 ? PX / TAP[tap] : PX, rb = tap > 3 ? PX : PX * TAP[tap], pad = Math.ceil(PX * ring) + 2, w = (PX + pad) * 2, h = Math.ceil(L + ra + rb + pad * 2), c = canvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), D = im.data, C = ramp(day, night, s), a = side / SIDES * TAU, lx = Math.cos(a) * .78, ly = Math.sin(a) * .78, lz = .62, seed = asp * 7 + day[0].charCodeAt(2);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const px = x + .5 - w / 2, py = y + .5 - pad - ra, t = L ? clamp(py / L) : 0, r = lerp(ra, rb, t), dy = py - t * L, d = Math.hypot(px, dy) / r, edge = 1 + ring * PX / r; if (d > edge + .05) continue; if (d > 1.02) { const o = (y * w + x) * 4; D[o] = 18; D[o + 1] = 15; D[o + 2] = 38; D[o + 3] = 255 * clamp((edge - d) * r + .5); continue; }
    const nx = px / r, ny = dy / r, nz = Math.sqrt(Math.max(0, 1 - Math.min(1, d * d))); let v = (nx * lx + ny * ly + nz * lz) * .5 + .3;
    const hair = noise(x * .62 + seed, y * .1, 9) - .5, fleck = noise(x * .24, y * .3 + seed, 11) - .5; v += hair * .3 + fleck * .16;
    if (tex === 1 && L) { const k = Math.abs(((py / PX * 2.3) % 1 + 1) % 1 - .5); v += k < .1 ? -.2 : k < .2 ? .12 : 0; } // soft joint rings
    if (tex === 2) { const k = noise(x * .19 + seed, y * .13, 13); v += k > .66 ? .22 : k < .3 ? -.16 : 0; } // crumpled film
    if (tex === 3 && noise(x * .3, y * .3 + seed, 17) > .7) v -= .3; // chipped paint
    if (d > .8) v -= (d - .8) * 1.1; if (d > .74 && nx * lx + ny * ly < -.45) v += s ? .3 : .13; // light that got round the back
    const q = clamp(v) * 4, i = Math.min(3, q | 0), f = clamp((q - i - .5) * 2.4 + .5), o = (y * w + x) * 4; for (let k = 0; k < 3; k++) D[o + k] = lerp(C[i][k], C[i + 1][k], f); { const e = clamp((1.02 - d) * r * .9); D[o] = lerp(18, D[o], e); D[o + 1] = lerp(15, D[o + 1], e); D[o + 2] = lerp(38, D[o + 2], e); D[o + 3] = 255; }
  }
  g.putImageData(im, 0, 0); return { c, L, ra, rb, pad };
}
// draw one limb (or a ball, when both ends meet) between two screen points
export function limbSprite(g, id, day, night, tex, sh, sun, a, b, ra, rb) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), rot = L > .5 ? Math.atan2(dy, dx) - Math.PI / 2 : 0, R = Math.max(ra, rb, .5), asp = pick(ASP, L / (2 * R)), tap = pick(TAP, clamp(rb / Math.max(.5, ra), .3, 1.7)), s = sh > .66 ? 1 : sh > .33 ? .5 : 0;
  const la = Math.atan2(-sun.y * .7 - .55, -sun.x) - rot, side = ((Math.round(la / TAU * SIDES) % SIDES) + SIDES) % SIDES, thick = R < 4.5 ? 0 : R < 9 ? 1 : 2, k = id + '|' + s + side + asp + tap + thick; let e = cache.get(k); if (!e) { if (cache.size > 1400) cache.clear(); cache.set(k, e = bake(day, night, s, side, asp, tap, tex, RING[thick])); }
  const kx = R / PX, ky = (L + ra + rb) / (e.L + e.ra + e.rb), c = Math.cos(rot), n = Math.sin(rot); g.save(); g.transform(c * kx, n * kx, -n * ky, c * ky, a[0], a[1]); g.drawImage(e.c, -e.c.width / 2, -e.pad - ra / ky); g.restore();
}
