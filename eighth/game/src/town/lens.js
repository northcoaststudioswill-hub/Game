// THE LENS (Moss). It does not guess: it has a list of what must be in the picture, and stands exactly where all of it just fits. Foot, holders, coin and climber belong together; the coin is the cause of everything. When somebody falls, the lens belongs to him: the others fade out of the list one by one, and it is close when he lands.
export default G => {
  const V = G.THREE.Vector3, cam = G.camera, W = new Map(), out = {}, pos = new V(), r = new V(), u = new V(), f = new V(), up0 = new V(0, 1, 0), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  let c = null, yaw = .10, pitch = .13, shake = 0, kick = 0, who = -1, since = 9, list = [], room = 6, want = null;
  // one thing in the picture: its name, middle, half width, how far down and up, how much it counts now
  const need = (id, x, y, z, w = .8, dn = .1, hi = 2, k = 1) => { let o = W.get(id); if (!o) W.set(id, o = { a: 0 }); o.on = k; o.x = x; o.y = y; o.z = z; o.w = w; o.dn = dn; o.hi = hi; };
  function choose(S) {
    const L = S.lad, riders = S.seats.filter(q => q.st === 'climb'), air = S.seats.filter(q => q.st === 'fly'); for (const o of W.values()) o.on = 0;
    // the one who came from the top keeps the lens to the end, whoever else gets kicked over
    let star = who >= 0 && S.seats[who].st === 'fly' ? S.seats[who] : null; if (!star && !(who >= 0 && S.seats[who].st === 'dizzy' && since < 1.5)) star = air.sort((a, b) => b.y - a.y)[0]; if (star) { who = star.i; since = 0; } const lies = who >= 0 && S.seats[who].st === 'dizzy' && since < 1.5 ? S.seats[who] : null;
    if (star) { room = 3.1; need('star', star.x, star.y, star.z, 1.5, 1, 2.3); const h = star.fly?.h; if (h) need('goal', h.x, h.y, h.z, 1.1, .8, 1.1); need('floor', star.x, clamp(star.y - 4.5, 0, 99), star.z, .5, 0, 0); return; }
    if (lies) { room = 2.4; need('star', lies.x, lies.y, lies.z, 1.6, .4, 2.2); const by = S.blame >= 0 && S.blame !== who ? S.seats[S.blame] : null; if (since > .55 && by && Math.abs(by.x - lies.x) < 9 && by.st !== 'climb') need('blame', by.x, by.y, by.z, .9, .1, 2); return; }
    who = -1; room = 2.9;   // faces are the joke: as close as the list allows, and the list is short while nobody is high up
    const lean = Math.hypot(...L.a); if (L.down <= 0) { need('foot', L.x, 0, L.z, 1.9, .35, 2.3); if (!riders.length) { const t = S.top(S.t < 3.5 ? 9 : 4.2); need('rungs', t[0], t[1], t[2], .4, 0, .2); } } else need('foot', L.x, 0, L.z, 2, .3, 2.2);
    for (const q of riders) { need('up' + q.i, q.x, q.y, q.z, 1.2 + Math.min(1, lean * 4), .6, 2.1); if (lean > .22) { const t = S.top(q.s + 1.5), d = Math.sign(L.a[0]) || 1; need('way', q.x + d * 2.2, t[1] - 1, t[2], .4, 0, 0); if (lean > .4 && q.see) need('goal', q.see.x, q.see.y, q.see.z, .9, .6, .8); } }
    // what he wants up there: one lit window, not all
    { const q = riders[0] || { x: L.x, y: 3 }; let b = null, m = riders.length ? 3.6 : S.t < 3.5 ? 7 : 0; for (const w of S.windows) if (w.gold > 0) { const d = Math.hypot(w.x - q.x, (w.y - q.y - 1) * (riders.length ? .8 : .35)); if (d < m) { m = d; b = w; } } if (b && lean < .3) need('gold', b.x, b.y, -2.6, .9, 1.1, 1.2); }
    // the coin that is closest to the hands, and whoever is on his way to it
    { let b = null, m = 6.5; for (const q of S.coins) { if (q.gone || q.y > 2.5) continue; const d = Math.hypot(q.x - L.x, q.z - L.z) + (q === choose.coin ? -1.2 : 0); if (d < m) { m = d; b = q; } } choose.coin = b; if (b) need('coin', b.x, 0, b.z, .7, .45, 1.2); }
    for (const q of S.seats) if (q.st === 'walk' || q.st === 'dizzy') { const d = Math.hypot(q.x - L.x, q.z - L.z); if (!q.hold && (G.human[q.i] ? d < 16 : d < 4.5)) need('man' + q.i, q.x, q.y, q.z, .8, .35, 2); }
  }
  // the one place from which all of it fits, looking along f: exact, no trying. Returns how far right, up and back
  function fit() {
    const tv = Math.tan(cam.fov * Math.PI / 360), th = tv * cam.aspect, tr = th * .93, tt = tv * .87, tb = tv * thumbs(); let A = -1e9, B = -1e9, C = -1e9, D = -1e9, mx = 0, my = 0, mz = 0, n = 0; for (const o of list) { mx += o.x * o.a; my += (o.y + (o.hi - o.dn) / 2) * o.a; mz += o.z * o.a; n += o.a; } if (!n) return; mx /= n; my /= n; mz /= n; out.mx = mx;
    const put = (x, y, z) => { const a = x * r.x + y * r.y + z * r.z, b = x * u.x + y * u.y + z * u.z, d = x * f.x + y * f.y + z * f.z; A = Math.max(A, a - tr * d); B = Math.max(B, -a - tr * d); C = Math.max(C, b - tt * d); D = Math.max(D, -b - tb * d); };
    for (const o of list) { const k = o.a, m = v => v, x = mx + (o.x - mx) * k, y = my + (o.y - my) * k, z = mz + (o.z - mz) * k; for (const s of [-1, 1]) { put(x + s * o.w * k, y - o.dn * k, z); put(x + s * o.w * k, y + o.hi * k, z); } }
    const near = mx * f.x + my * f.y + mz * f.z - room / tv, cf = Math.min(-(A + B) / (2 * tr), -(C + D) / (tt + tb), near), c0 = A + tr * cf, c1 = -B - tr * cf, d0 = C + tt * cf, d1 = -D - tb * cf; out.r = (c0 + c1) / 2; out.u = (d0 + d1) / 2; out.f = cf; return out;
  }
  // upright on a phone the thumbs lie on the lower third: whoever holds must stand above them
  const thumbs = () => { const I = G.input; if (I?.kind !== 'touch' || cam.aspect > 1) return .90; const H = innerHeight, y = Math.min(.70, ...[I.touch?.hold, I.touch?.act].map(h => h?.y ? (h.y - (h.r || 40)) / H + .01 : 1)); return clamp(2 * y - 1, .24, .9); };
  const axes = () => { f.set(-Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)); r.crossVectors(f, up0).normalize(); u.crossVectors(r, f); };
  G.events.on('fresh', () => { c = null; W.clear(); who = -1; since = 9; }); G.events.on('crash', () => { shake = 1; }); G.events.on('hit', () => { shake = Math.max(shake, .55); kick = 1; }); G.events.on('land', () => { shake = Math.max(shake, .6); });
  return { resize() { c = null; }, ready() { G.time.real += 1e-3; this.frame(0, 1e-3); }, shake: v => { shake = Math.max(shake, v); }, get list() { return [...W].filter(([, o]) => o.on).map(([k]) => k); },
    frame(dt, real) {
      const S = G.S; if (!S || !real) return; since += real; choose(S); const hot = who >= 0; list = []; for (const [k, o] of W) { o.a = c ? o.a + ((o.on ? 1 : 0) - o.a) * (1 - Math.exp(-(o.on ? 5 : hot ? 3.2 : 2.4) * real)) : o.on ? 1 : 0; if (o.a > .01) list.push(o); else if (!o.on) W.delete(k); }
      const L = S.lad, wild = Math.hypot(...L.a) > .1 && L.down <= 0, e = v => 1 - Math.exp(-v * real); yaw += ((hot ? .16 : .10) * (hot ? Math.sign(L.a[0]) || 1 : 1) - yaw) * e(1.3); pitch += ((hot ? .06 : .13) - pitch) * e(1.6); axes(); const w = fit(); if (!w) return; if (!c) c = { r: w.r, u: w.u, f: w.f }; const far = w.f < c.f; c.r += (w.r - c.r) * e(hot || wild ? 8 : 4.2); c.u += (w.u - c.u) * e(hot || wild ? 8 : 4.2); c.f += (w.f - c.f) * e(far ? 8 : hot ? 3.4 : 2.4);
      pos.set(0, 0, 0).addScaledVector(r, c.r).addScaledVector(u, c.u).addScaledVector(f, c.f); pos.y = Math.max(pos.y, .9); shake *= Math.exp(-5 * real); kick *= Math.exp(-6 * real); const t = G.time.real, s = shake * shake * .34; pos.addScaledVector(r, Math.sin(t * 61) * s).addScaledVector(u, Math.sin(t * 73 + 1) * s).addScaledVector(f, kick * .5);
      cam.position.copy(pos); cam.lookAt(pos.x + f.x, pos.y + f.y, pos.z + f.z); cam.updateMatrixWorld();
    } };
};
