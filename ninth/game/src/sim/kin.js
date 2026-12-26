// HER OWN KIND (MOSS's idea, the rule by Esme). One sleeps on every stone, pale as ash. No foot gets up there. THE SONG WAKES THEM (HANA): not whoever comes by. Hand closed, the line sings, and it reddens; HAND OPEN, THE NOTE FLIES UP TO IT and wakes it (TESS: a stranger sees 'I let go, it wakes', so let that be the rule). No height is asked: he who wants the one up there stands at the foot of its stone.
// Whoever is awake stays awake for ever and flies with her from the first moment of every later way (sim/day.js). Nothing is counted on the screen: one sees them, and one sees the one on the far stone who still sleeps. Plain numbers, no three.
//   S.kin [{i (number of the stone in this way, -1 = came along), x, y, z, home {x, y, z, r}, song 0..1 (how far the song has woken it), awake 0..1, row (place in the flight, -1 = asleep), t, yaw, bank, pitch, wing 0..1 (0 = folded), flap, stir 0..1 (its head is up, it listens), size}]
//   S.wants: for her look   S.song: the line sings now   k.note {t, in, x, y, z}: a note is on its way to it   event 'note' {i, in}   events 'stir' {i} 'sigh' {i} (it has listened, nothing sang, it lies down again) 'wake' {i, n, x, y, z}: n = all who are awake
import { keyOf } from './day.js';
export const KIN = { hug: 3.3, near: 27, stir: 75, wakes: .55, first: .16, gap: .06, side: 2.8, step: 1.6, up: .5, lead: 3, turn: 3.5, clear: 6, fan: 1.7, apart: 3, voice: .15, rest: 1.1, hears: .3, far: 78, half: .6, quiet: 1.1, listens: 1.5, call: .3, over: .6, on: 6, more: .06, most: 2 };
const H = Math.hypot, cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), wr = a => Math.atan2(Math.sin(a), Math.cos(a));
// the place in the flight: a wedge open to the front, eight to a wedge, the next one above it and between
const place = (r, o, g = 1) => { const l = r >> 3, k = (r & 7) >> 1; o.sd = r % 2 ? 1 : -1; o.k = k; o.w = o.sd * (KIN.side + KIN.step * k + (l % 2) * .8) * g; o.up = .8 + (KIN.up * k + KIN.over * l) * g; o.lead = (KIN.lead * k + KIN.on * l) * g; o.late = KIN.first + KIN.gap * k; return o; };
export function createKin(S, stones) {
  const trail = [], q = {}, o = {}, had = S.day?.woken || [], mine = i => S.day ? keyOf(S.day, i) : (S.way | 0) + ':' + i; let n = 0, tT = 0, scare = 0, born = 0, way = null, held = 0, still = 9, clear = true;
  const one = (i, s) => ({ i, x: s.x, y: s.y + .55, z: s.z, home: { x: s.x, y: s.y, z: s.z, r: s.r || 5 }, song: 0, awake: 0, row: -1, t: 0, yaw: i * 2.1, bank: 0, pitch: 0, wing: 0, flap: i * 1.7, stir: 0, size: 2.6 });
  S.kin = stones.map((s, i) => one(i, s)).filter(k => !had.includes(mine(k.i))); S.wants = S.kin.map(k => ({ x: k.home.x, y: k.home.y + 1, z: k.home.z, i: k.i, done: false })); for (const id of had) { const p = S.body.p, k = one(-1, p); k.id = id; k.row = n++; k.flap = n * 1.7; k.t = 9; k.awake = 1; S.kin.push(k); } S.song = false;
  // along the trail she has drawn: where was she, s seconds ago
  const back = s => { let k = trail.length - 1; const want = tT - s; while (k > 0 && trail[k - 1][0] > want) k--; const b = trail[k] || [0, 0, 0, 0], a = trail[Math.max(0, k - 1)] || b, f = cl((want - a[0]) / Math.max(1e-4, b[0] - a[0])); o.x = a[1] + (b[1] - a[1]) * f; o.y = a[2] + (b[2] - a[2]) * f; o.z = a[3] + (b[3] - a[3]) * f; return o; };
  // the more they are, the wider they fly: thirty as close as eight are a bush, not a flight
  const wide = () => Math.min(KIN.most, 1 + Math.max(0, n - 6) * KIN.more); let g0 = wide();
  const K = { get awake() { return n; },
    // set down somewhere else: she and all who are awake are there at once
    gather() { const b = S.body, l = S.her?.show?.p || S.her.p; trail.length = 0; way = b.face; scare = 0; const s = Math.sin(way), c = Math.cos(way); for (const k of S.kin) { if (k.row < 0) continue; place(k.row, q, g0); k.t = Math.max(k.t, 9); k.awake = 1; k.wing = 1; k.yaw = way; k.bank = k.pitch = 0; k.x = l.x + c * q.w + s * q.lead; k.y = l.y + q.up; k.z = l.z - s * q.w + c * q.lead; } },
    step(dt) {
      const b = S.body, p = b.p, me = S.her?.show, lead = me?.p || S.her.p; g0 += (wide() - g0) * (1 - Math.exp(-dt)); if (!born) K.gather(); tT += dt; born += dt; if (!trail.length || tT - trail[trail.length - 1][0] > .03) { trail.push([tT, lead.x, lead.y, lead.z]); if (trail.length > 60) trail.shift(); } scare = b.tumble > 0 ? 1 : Math.max(0, scare - dt * .8);
      // THE SONG: the line has to have hung quiet for a breath before it sings again; a twitching hand makes no song
      /* he stands beside one, on its stone: closing the hand is enough, he need not hang on her (TESS: the moment of greatest wanting, and it gave nothing) */ const beside = S.hold && !S.her.planted && S.kin.some(k => k.row < 0 && H(p.x - k.home.x, p.y - k.home.y, p.z - k.home.z) < 5 + k.home.r); if (beside) clear = true;
      if (S.her.planted || beside) { if (!held) clear = beside || still >= KIN.rest; held += dt; still = 0; } else { held = 0; still += dt; } const sang = S.song; S.song = born > 1 && S.last !== 'gone' && held > KIN.voice && clear && (beside || S.her.planted && (S.her.T > 0 || sang)); const let0 = sang && !S.song;
      // the row hangs on the WAY, not on her nose: when she braces or looks round, nobody whirls about. On the last evening it is she who has the way
      { const v = S.last && me ? me.v : b.v, sp = H(v.x, v.z), a = sp > 2 ? Math.atan2(v.x, v.z) : S.last ? way ?? Math.PI : b.face; way = way === null ? a : way + wr(a - way) * (1 - Math.exp(-(S.last ? 1.2 : KIN.turn) * dt)); }
      const s = Math.sin(way), c = Math.cos(way), sea = S.sea > 0 && S.end && !(S.last && me?.mood === 'gone'), hx = Math.sin(S.homeward ?? Math.PI), hz = Math.cos(S.homeward ?? Math.PI);
      for (const k of S.kin) {
        if (k.row < 0) { const dx = p.x - k.home.x, dz = p.z - k.home.z, d = H(dx, dz), st = d < KIN.stir && born > 1 ? cl(1 - (d - KIN.near) / (KIN.stir - KIN.near)) : 0; if (k.stir > .2) k.yaw += wr(Math.atan2(dx, dz) - k.yaw) * (1 - Math.exp(-3 * dt));
          /* WHAT THE HAND DOES, THE STONE SHOWS AT ONCE: the song reaches it from afar and it begins to redden, wakes only when he is near and high enough, and grows pale again when the line falls silent */
          const loud = S.song || !!k.note, R = KIN.near + k.home.r, by = loud && d < R, to = by ? 1 : loud ? KIN.half * cl((KIN.far + k.home.r - d) / (KIN.far - KIN.near)) : 0; k.song = k.song < to ? Math.min(to, k.song + dt / KIN.hears) : Math.max(to, k.song - dt / KIN.quiet);
          /* somebody comes: it lifts its head and listens. If nothing sings it sighs and lays it down again, while one can still see it: something was missing */
          if (st > .2) { if (!k.heard) { k.heard = 1; k.wait = 0; S.emit('stir', { i: k.i }); } if (loud) { k.wait = 0; k.heard = 1; } else if (k.heard === 1 && (k.wait += dt) > KIN.listens) { k.heard = 2; k.puff = 0; S.emit('sigh', { i: k.i }); } } else if (st <= 0) k.heard = 0;
          if (k.puff >= 0 && (k.puff += dt) > 1.6) k.puff = -1;
          k.stir += ((k.heard === 1 ? 1 : 0) - k.stir) * (1 - Math.exp(-(k.heard === 1 ? 6 : 2.6) * dt));
          if (let0 && k.song >= KIN.call && !k.note) { k.note = { t: 0, in: .25 + d / 70, x: p.x, y: p.y + 1.2, z: p.z }; S.emit('note', { i: k.i, in: k.note.in }); }
          if (k.note && (k.note.t += dt) >= k.note.in) { k.note = null; k.row = n++; k.t = 0; const w = S.wants.find(w => w.i === k.i); if (w) w.done = true; k.from = { x: k.x, y: k.y, z: k.z }; S.emit('wake', { i: k.i, n, x: k.x, y: k.y, z: k.z }); } continue; }
        // awake: a stretch, a jump off the stone, and then its place in the row, on the way she has flown
        k.t += dt; k.awake = cl(k.t / KIN.wakes); k.stir = 0; const e = cl((k.t - .25) / 1.5), go = e * e * (3 - 2 * e), r = k.row, w = Math.sin(tT * 1.9 + r * 2.4), sc = scare * 2.6; place(r, q, g0); back(q.late);
        let tx = o.x + c * q.w + s * q.lead + Math.sin(tT * 5 + r) * sc, ty = o.y + q.up + w * .35 + Math.cos(tT * 4 + r * 2) * sc * .5, tz = o.z - s * q.w + c * q.lead + Math.cos(tT * 5 + r) * sc;
        // THE SEA: he lies in the water; they circle over it before the sun. Flying away belongs to the last night alone, and then they simply go where she goes (leave.js)
        if (sea) { const a = tT * .55 * (r >> 3 & 1 ? -1 : 1) + r * 2.4, R = 9 + (r & 7) * .9 + (r >> 3) * 4, m = cl(S.sea / 2), u = m * m * (3 - 2 * m); tx += (p.x + hx * 24 + Math.sin(a) * R - tx) * u; tz += (p.z + hz * 24 + Math.cos(a) * R - tz) * u; ty += (6 + (r % 5) * 1.1 + (r >> 3) * 2 + w * .5 - ty) * u; }
        // never between him and the eye that looks at him: whoever is level with him or behind him keeps wide, each at a place of his own
        else if (!S.last) { const dx = tx - p.x, dz = tz - p.z, al = dx * s + dz * c, la = dx * c - dz * s, m = (KIN.clear + KIN.fan * q.k) * cl((5 - al) / 6); if (m > Math.abs(la)) { const f = q.sd * m - la; tx += c * f; tz -= s * f; } }
        const g = Math.max(1.2, S.land.height(tx, tz) + 1.2); if (ty < g) ty = g;
        const ox = k.x, oy = k.y, oz = k.z;
        // WHO IS WOKEN COMES TO HIM FIRST (Leader's fresh eyes, Lou): over from the stone, once round him, low before him, higher behind him, and only then up to its place with the others
        const A = k.from ? k.from.A ??= .75 + H(k.from.x - p.x, k.from.y - p.y, k.from.z - p.z) / 42 : 0; k.busy = !!k.from && k.t < A + KIN.hug && !sea && !S.last;
        if (k.busy) { const f = k.from, sm = v => { v = cl(v); return v * v * (3 - 2 * v); }, to = sm((k.t - .2) / A), off = sm((k.t - A - 1.7) / (KIN.hug - 1.7)), th = k.th0 ??= ((f.x - p.x) * c - (f.z - p.z) * s >= 0 ? 1 : -1) * 1.4, a = th - Math.sign(th) * 6.283 * cl((k.t - A * .75) / 1.75), R = 3.9 + (r % 3) * .7, up = 2.5 + 1.3 * (1 - Math.cos(a)); let hx1 = p.x + (s * Math.cos(a) + c * Math.sin(a)) * R, hz1 = p.z + (c * Math.cos(a) - s * Math.sin(a)) * R, hy1 = Math.max(p.y + up, S.land.height(hx1, hz1) + 1.4); hx1 = f.x + (hx1 - f.x) * to; hy1 = f.y + (hy1 - f.y) * to + Math.sin(to * Math.PI) * 2.2; hz1 = f.z + (hz1 - f.z) * to; const T = f.T ||= { x: tx, y: ty, z: tz }, g9 = 1 - Math.exp(-9 * dt); T.x += (tx - T.x) * g9; T.y += (ty - T.y) * g9; T.z += (tz - T.z) * g9;      // its place in the row, as softly as the row itself takes it
          k.x = hx1 + (T.x - hx1) * off; k.y = hy1 + (T.y - hy1) * off; k.z = hz1 + (T.z - hz1) * off; k.y = Math.max(k.y, S.land.height(k.x, k.z) + .55 + .85 * cl(to * 6)); }
        else if (go < 1) { const f = k.from, u = Math.sin(go * Math.PI) * 5 + cl(k.t * 2, 0, 1) * .8; k.x = f.x + (tx - f.x) * go; k.y = f.y + (ty - f.y) * go + u; k.z = f.z + (tz - f.z) * go; } else { const f = 1 - Math.exp(-(sea ? 2.2 : 9) * dt); k.x += (tx - k.x) * f; k.y += (ty - k.y) * f; k.z += (tz - k.z) * f; }
        const vx = (k.x - ox) / dt, vy = (k.y - oy) / dt, vz = (k.z - oz) / dt, V = H(vx, vz); if (V > 1.5) { const d = wr(Math.atan2(vx, vz) - k.yaw); k.yaw += d * (1 - Math.exp(-7 * dt)); k.bank += (cl(d * 2.4, -1, 1) - k.bank) * (1 - Math.exp(-6 * dt)); } k.pitch += (cl(vy / Math.max(6, V), -1, 1) * .7 - k.pitch) * (1 - Math.exp(-8 * dt)); k.wing += (1 - k.wing) * (1 - Math.exp(-6 * dt)); k.flap += dt * cl(9 + vy * .7, 5, 17);
      }
      // and whoever comes too near to another gives way, softly
      const L = S.kin; for (let i = 0; i < L.length; i++) if (L[i].row >= 0 && !L[i].busy && L[i].t > 1.8) for (let j = i + 1; j < L.length; j++) { const a = L[i], u = L[j]; if (u.row < 0 || u.busy || u.t < 1.8) continue; let dx = u.x - a.x, dy = u.y - a.y, dz = u.z - a.z, d = H(dx, dy, dz); if (d >= KIN.apart * g0) continue; if (d < .05) { dx = i % 2 ? 1 : -1; dy = .5; dz = 0; d = 1.1; } const f = (KIN.apart * g0 - d) / d * Math.min(.5, 7 * dt); a.x -= dx * f; a.y -= dy * f; a.z -= dz * f; u.x += dx * f; u.y += dy * f; u.z += dz * f; }
    } };
  return K;
}
