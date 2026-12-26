// The eye (Ada): low behind the hill, so that the riders are the picture and the slope in front of them can be read. It turns after the way the hill runs, never fast.
import * as THREE from 'three';
import { base, height } from '../hill/shape.js';
const wrap = a => a - Math.PI * 2 * Math.round(a / (Math.PI * 2)), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export default function create(G) {
  const at = new THREE.Vector3(), c = new THREE.Vector3(), mid = new THREE.Vector3(), look = new THREE.Vector3(); let yaw = 0, dist = 12, up = 5, fov = 58, sh = 0, shT = 0, first = true, idle = 9, kick = 0, nf = 0, na = 0; let room = 0; const pj = new THREE.Vector3(), nc = new THREE.Vector3(), nl = new THREE.Vector3(), ease = x => x * x * (3 - 2 * x);
  G.events.on('land', e => { shT = Math.min(1, shT + .3 * Math.min(1, (e?.v || 0) / 14)); }); G.events.on('throw', () => { kick = 1; });
  const eye = {
    get yaw() { return yaw; }, set yaw(v) { yaw = v; first = true; }, lookFrom({ x, z }) { const H = G.hill; yaw = Math.atan2(x - (H.H?.x ?? H.pos.x), z - (H.H?.z ?? H.pos.z)); idle = -2.5; first = true; }, get night() { return nf; }, shake(k = .4) { shT = Math.min(1, shT + k); },
    frame(dt, real) {
      const H = G.hill, e = r => 1 - Math.exp(-r * real), sp = Math.hypot(H.vel.x, H.vel.z), man = G.input.look; if (man) { yaw -= man * real * 2.6; idle = 0; } else idle += real;
      if (sp > 3 && idle > .8) { const d = wrap(Math.atan2(H.vel.x, H.vel.z) - yaw), a = Math.abs(d); yaw += Math.sin(Math.min(a, 1.57)) * Math.sign(d) * (a > 2.5 ? .35 : 1) * 1.5 * clamp(sp / 14, .2, 1.3) * real; }
      // riders near the hill pull the picture towards them, those high in the air pull it up and back
      let n = 0, top = 0; mid.set(0, 0, 0); for (const t of G.things.list || []) { const dx = t.pos.x - H.pos.x, dz = t.pos.z - H.pos.z, d = Math.hypot(dx, dz); if (d > 16 || t.lost) continue; const w = 1 - d / 16; mid.x += dx * w; mid.z += dz * w; top = Math.max(top, t.pos.y - base(t.pos.x, t.pos.z)); n += w; } if (n) mid.multiplyScalar(1 / Math.max(1, n));
      const asp = G.camera.aspect, tall = clamp((1.25 - asp) / .7, 0, 1), gy = base(H.pos.x, H.pos.z), low = clamp((.8 - H.h) / 2.4, 0, 1), wantD = 11.4 - low * 1.6 + tall * 2.2 + clamp((G.things.riding || 0) - 3, 0, 9) * .62 + sp * .12 + clamp(top - 4, 0, 16) * .8, wantU = 8.2 + low * 2.2 + clamp((G.things.riding || 0) - 3, 0, 9) * .36 + sp * .05 + clamp(top - 5, 0, 14) * .25; dist += (wantD - dist) * e(wantD > dist ? 5 : 2); up += (wantU - up) * e(2.5); kick *= Math.exp(-3 * real); fov += (56 + clamp(sp - 12, 0, 20) * .65 + kick * 5 - fov) * e(4);
      mid.multiplyScalar(1 - tall * .7); at.set(H.pos.x + mid.x * .3 + H.vel.x * .06 * (1 - tall), gy + 2.6 - low * 3.4 + clamp(top - 3.6, 0, 18) * .5, H.pos.z + mid.z * .3 + H.vel.z * .06 * (1 - tall)); if (first) { look.copy(at); first = false; } look.x += (at.x - look.x) * e(14); look.z += (at.z - look.z) * e(14); look.y += (at.y - look.y) * e(at.y > look.y ? 9 : 7);
      const s = Math.sin(yaw), k = Math.cos(yaw); const far = dist + room; c.set(look.x - s * far, 0, look.z - k * far); c.y = Math.max(look.y - 2.6 + up + room * .34, height(c.x, c.z) + 1.5, base(c.x + s * 4, c.z + k * 4) + 1.6);
      G.camera.position.copy(c); shT = Math.max(0, shT - real * 2.2); sh = shT * shT; const t = G.time.real; if (sh > 0) { G.camera.position.x += Math.sin(t * 71) * sh * .35; G.camera.position.y += Math.sin(t * 83 + 1) * sh * .35; } nl.set(look.x + s * (5.5 - low * 4), look.y + room * .3, look.z + k * (5.5 - low * 4));
      // lying down, the eye rises and stays over him for the whole night, turning slowly; in the morning it comes down to him again
      const D = G.day, L = D?.last, go = D && D.phase !== 'day' && D.phase !== 'dawn' ? 1 : 0; nf += (go - nf) * (1 - Math.exp(-(go ? 1.1 : 1.5) * real)); if (go > nf && nf > .995) nf = 1; if (!go && nf < .004) nf = 0;
      if (nf > 0 && L) { if (!na) { const bed = G.world?.bedNear?.(L.x, L.z, 90); na = bed ? Math.atan2(bed.dx, bed.dz) - .35 : yaw + Math.PI; } na += real * .085; const w8 = D.phase === 'night' ? ease(clamp(((D.k || 0) - .22) / .3, 0, 1)) : 0, big = L.w * (L.len > 1 ? 1.4 : 1), r = big * (1.75 + 2.3 * w8), q = ease(nf), by = base(L.x, L.z); nc.set(L.x + Math.sin(na) * r, by + big * (.42 + 1.9 * w8) + 6, L.z + Math.cos(na) * r); nc.y = Math.max(nc.y, base(nc.x, nc.z) + 7 + 20 * w8); G.camera.position.lerp(nc, q); nl.lerp(c.set(L.x, by + 4, L.z), q); } else na = 0;
      G.title?.camera?.(G.camera.position, nl, base);
      G.camera.lookAt(nl); const fv = tall > 0 ? Math.min(84, Math.max(fov, 2 * Math.atan(Math.tan(23.5 * Math.PI / 180) / asp) * 180 / Math.PI)) : fov; if (Math.abs(G.camera.fov - fv) > .05) { G.camera.fov = fv; G.camera.updateProjectionMatrix(); } G.camera.updateMatrixWorld();
      // whoever flies stays in the picture: if one leaves it, the eye goes back and up until he is in it again
      let out = 0; if (!nf) for (const t of G.things.list) { if (!(t.air > .1) || Math.hypot(t.pos.x - H.pos.x, t.pos.z - H.pos.z) > 22) continue; pj.copy(t.pos); pj.y += (t.r || 1) * 1.5; pj.project(G.camera); out = Math.max(out, pj.y - .8, Math.abs(pj.x) - .86); } room += (out > 0 ? Math.min(out * 60, 30) : -room * 1.6) * real; room = clamp(room, 0, 16);
    },
  };
  eye.ready = () => eye.frame(0, 1 / 60); return eye;
}
