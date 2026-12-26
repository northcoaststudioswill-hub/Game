// THE LENS (Juno). One metre to twelve without a leap. It does not follow his legs, those come and go; it follows how high he is ABOVE THE GROUND, quickly up, slowly down, so that a row of leaps is one calm picture.
//   Short: close behind his shoulder, down in the mist. Standing tall: back and up, so that his boots AND the horizon are in it. In the air: near, just above the mist, he goes up out of it and down into it.
//   As long as he strings leap on leap the lens stays above the mist (gold and dark once a second would make one sick); whoever is short on the ground for more than .35 s is followed down through the top in under .2 s (Pip, Vera)
//   G.lens.dir = where it looks (the stick is seen from there)   G.lens.over = {pos, look, k 0..1} for a scene that needs the picture (never without giving it back)   G.lens.shake(0..1)   G.lens.snap()
export default G => {
  const V = G.THREE.Vector3, pos = new V(), look = new V(), t = new V(), l = new V(), e = (k, r) => 1 - Math.exp(-k * r), cl = (v, a, b) => Math.min(b, Math.max(a, v)), wrap = a => a - Math.PI * 2 * Math.round(a / Math.PI / 2);
  let dir = 0, up = 1, base = 0, mid = 1, near = 1, gone = 0, fov = 58, sh = 0, set = false, ahead = 0, side = 0, fly = 0, wide = 0, small = 0, low = 1; const OVER = 5.3;   /* m above the ground, just over the mist */
  const h = (x, z) => G.land.h(x, z);
  // how much of the way from him to the lens is free (0..1): ground is climbed over, houses, crowns and hedges are not
  const free = (x, y, z, p) => { const dx = p.x - x, dy = p.y - y, dz = p.z - z, n = 9; for (let i = 1; i <= n; i++) { const q = i / n, X = x + dx * q, Y = y + dy * q, Z = z + dz * q; for (const b of G.land.solids?.(X, Z, .5) || []) if (b.kind !== 'plank' && b.kind !== 'post' && b.kind !== 'pole' && b.kind !== 'sheet' && b.kind !== 'trunk' && X > b.x0 - .3 && X < b.x1 + .3 && Z > b.z0 - .3 && Z < b.z1 + .3 && Y > b.y0 - .25 && Y < b.y1 + .25) return (i - 1) / n; } return 1; };
  function place(r, hard) {
    const S = G.S, c = G.camera, tall = c.aspect < 1 ? 1.35 : 1, k = (a, b) => hard ? 1 : e(a, b);
    { const d = wrap(S.dir - dir), w = S.state === 'tree' ? 0 : cl((S.speed - 1) / 5, 0, 1); dir = wrap(dir + (hard ? d : d * e(1.35 * w, r))); }
    const boots = S.ground ? S.y - S.L : S.h, high = Math.max(S.L, S.y - boots); up += (high - up) * k(high > up ? 5.5 : .85, r); base += (boots - base) * k(S.ground ? 5 : 2.2, r);
    fly += ((S.ground || S.state === 'tree' ? 0 : 1) - fly) * k(S.ground ? 3 : 1.8, r);   // in the air his legs are in: the lens comes nearer
    { const s0 = S.ground && S.L < 2 && !S.hold; small = s0 ? small + r : 0; const was = low, go = small > .35 || low > .5 && S.L < 2.6 && S.y - S.h < 3; low += ((go ? 1 : 0) - low) * k(go ? 9 : 11, r); if (low < .002) low = 0; wide += ((S.ground ? S.L : Math.min(wide, 5)) - wide) * k(S.ground && S.L > wide ? 2.2 : 1.6, r); }
    // the middle of the picture: a little below his hip, and lower while he falls
    const m = S.y + low * .25 - Math.min(up, S.L) * .36 - cl(-S.vy * .12, -.6, 2.6); mid += (m - mid) * k(S.vy < -8 ? 9 : 6.5, r); ahead += ((3 + S.speed * .32 + up * .35) - ahead) * k(2, r); side += (cl(wrap(S.dir - dir), -1, 1) * (1 + S.speed * .08) - side) * k(2.5, r);
    const s = Math.sin(dir), z = -Math.cos(dir), stand = 3.7 + wide * .88, D = ((4.1 + S.speed * .02) * low + Math.max(stand, 6.6 + S.speed * .035) * (1 - low)) * tall, H = base + 1.65 * low + Math.max(OVER, 1.25 + wide * .7, OVER + (S.y - base - 6) * .42) * (1 - low);   /* lower than his hip: he stands against the sky */
    t.set(S.x - s * D, H, S.z - z * D); const g = h(t.x, t.z) + .9; if (t.y < g) t.y = g; for (let i = 1; i < 4; i++) { const q = i / 4, y = h(S.x + (t.x - S.x) * q, S.z + (t.z - S.z) * q) + .5, w = (y - S.y * (1 - q)) / q; if (w > t.y && w < S.y + D) t.y = w; }
    // under a roof the lens ducks with him
    { const r0 = G.land.roof?.(S.x, S.z, S.t), r1 = G.land.roof?.(t.x, t.z, S.t); if (r0 != null && S.y < r0) t.y = Math.max(h(t.x, t.z) + .8, Math.min(t.y, r0 - .4)); else if (r1 != null && S.y < r1 && t.y > r1 - .4) t.y = Math.max(h(t.x, t.z) + .8, r1 - .4); }
    // something stands between them: what is gone again after a tenth of a second has not moved the lens; otherwise it glides past it
    { const f = free(S.x, S.y + .4, S.z, t); gone = f < near - .02 ? gone + r : 0; const w = Math.max(.26, f); if (f >= near - .02) near += (w - near) * k(1.6, r); else if (gone > .1 || hard) near += (w - near) * k(9, r); }
    if (near < .995) { t.x = S.x + (t.x - S.x) * near; t.z = S.z + (t.z - S.z) * near; t.y = S.y + .5 + (t.y - S.y - .5) * near; }
    l.set(S.x + s * ahead + z * -side, mid + cl(up * .02, 0, .3), S.z + z * ahead + s * side);
    if (hard) { pos.copy(t); look.copy(l); } else { const q = e(11, r), y = e(low > .02 && low < .98 ? 13 : 7, r); pos.x += (t.x - pos.x) * q; pos.z += (t.z - pos.z) * q; pos.y += (t.y - pos.y) * y; look.x += (l.x - look.x) * e(13, r); look.z += (l.z - look.z) * e(13, r); look.y += (l.y - look.y) * e(12, r); const g = h(pos.x, pos.z) + .6; if (pos.y < g) pos.y = g; }
    c.position.copy(pos); let lk = t.copy(look); const o = L.over; if (o && o.k > 0) { const q = o.k * o.k * (3 - 2 * o.k); c.position.lerp(o.pos, q); lk.lerp(o.look, q); }
    sh *= Math.exp(-8 * r); c.position.y -= sh * .3;
    // the rope: the look never turns further from him than he stays in the picture
    if (!(o && o.k > .5)) { const p = c.position, hx = S.x - p.x, hy = S.y + .3 - p.y, hz = S.z - p.z, a = Math.hypot(hx, hy, hz) || 1, half = c.fov * Math.PI / 360, lim = Math.min(half * .74, Math.atan(Math.tan(half) * c.aspect) * .7), vx = lk.x - p.x, vy = lk.y - p.y, vz = lk.z - p.z, b = Math.hypot(vx, vy, vz) || 1, w = Math.acos(cl((hx * vx + hy * vy + hz * vz) / a / b, -1, 1)); if (w > lim) { const f = Math.sin(lim) / Math.sin(w) / b, u = Math.sin(w - lim) / Math.sin(w) / a; lk.set(p.x + (vx * f + hx * u) * b, p.y + (vy * f + hy * u) * b, p.z + (vz * f + hz * u) * b); } }
    c.up.set(0, 1, 0); c.lookAt(lk); const w = 56 + cl(S.speed * .34, 0, 11) + (c.aspect < 1 ? 10 : 0); fov += (w - fov) * k(2.4, r); if (Math.abs(c.fov - fov) > .01) { c.fov = fov; c.updateProjectionMatrix(); } c.updateMatrixWorld();
  }
  const L = { over: null, get dir() { return dir; }, get high() { return up; }, shake(v = .5) { sh = Math.min(1, sh + v); }, snap() { set = false; }, ready() { set = false; }, frame(dt, real) { place(Math.max(.001, real), !set); set = true; } };
  G.events.on('again', () => { set = false; near = 1; }); G.events.on('land', q => { if (q.into > 9 && !q.soft) L.shake((q.into - 9) * .025); }); G.events.on('fall', () => L.shake(.9)); G.events.on('bump', () => L.shake(.4)); return L;
};
