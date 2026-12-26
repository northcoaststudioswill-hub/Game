// The cut. One red line behind her heel; when she comes close to it again, the shape between closes and comes loose. Owned by Juno.
import { TUNE as T } from './metrics.js';
import { areaOf } from '../ground/index.js';
const CELL = 4, SKIP = 1.6;
export default function create(G) {
  const pts = [], grid = new Map(); let d = 0, lifted = true, near = null, cool = 0, healed = 0, serial = 0, lastTop = null, hard = true;
  const key = (x, z) => (Math.floor(x / CELL) + 2048) * 4096 + Math.floor(z / CELL) + 2048, put = p => { const k = key(p.x, p.z); let c = grid.get(k); if (!c) grid.set(k, c = []); c.push(p); }, take = p => { const c = grid.get(key(p.x, p.z)), i = c ? c.indexOf(p) : -1; if (i >= 0) c.splice(i, 1); };
  const at = p => { let lo = 0, hi = pts.length - 1; while (lo < hi) { const m = lo + hi >> 1; pts[m].n < p.n ? lo = m + 1 : hi = m; } return lo; };   // index of a point; numbers only grow
  const L = {
    points: pts, hold: false, version: 0, closing: 0, preview: null, previewPoly: null, breaks: 0, loops: 0, get length() { return pts.length ? pts[pts.length - 1].d - pts[0].d : 0; }, get head() { return pts[pts.length - 1] || null; }, get tail() { return pts[0] || null; }, get cutting() { return !lifted; },
    // the sister's feet: everything older than d is healed
    heal(to) { if (L.hold) return; let n = 0; while (n < pts.length - 1 && pts[n].d < to) take(pts[n++]); if (n) { pts.splice(0, n); if (pts[0]) pts[0].lift = pts[0].gap = pts[0].hard = true; L.version++; near = null; } healed = to; },
    // rubs out everything within r of a point; the line falls into pieces there
    cutAt(pos, r = 1.5) { let hit = 0; for (let i = pts.length - 1; i >= 0; i--) if (Math.hypot(pts[i].x - pos.x, pts[i].z - pos.z) < r) { take(pts[i]); pts.splice(i, 1); if (pts[i]) pts[i].lift = pts[i].gap = pts[i].hard = true; hit++; } if (hit) { L.version++; L.breaks++; near = null; } return hit; },
    clear() { pts.length = 0; grid.clear(); d = 0; near = null; lifted = true; L.version++; L.preview = L.previewPoly = null; L.closing = 0; lastTop = null; }, break() { lifted = true; },
    // The last ring: with hold on, the line never closes, is never healed and never trimmed. join() draws the missing piece to where the preview points and returns the ring; no shape, no event.
    join() { const pv = L.preview, H = pts[pts.length - 1]; if (!pv || !H) return null; const b = pts[pv.from], n = Math.max(1, Math.ceil(Math.hypot(b.x - H.x, b.z - H.z) / T.point)); for (let i = 1; i <= n; i++) { const x = H.x + (b.x - H.x) * i / n, z = H.z + (b.z - H.z) * i / n; d += T.point; const p = { x, y: G.ground.height(x, z), z, t: G.time.t, d, n: serial++, v: 4 }; pts.push(p); put(p); } L.version++; const ring = pts.slice(pv.from); L.closing = 0; L.preview = L.previewPoly = null; near = null; return ring; },
    levelStart() { L.hold = false; L.clear(); }, step,
  };
  function add(P, flags) { const last = pts[pts.length - 1]; if (last) d += Math.hypot(P.pos.x - last.x, P.pos.z - last.z); const p = { x: P.pos.x, y: P.pos.y, z: P.pos.z, t: G.time.t, d, n: serial++, v: P.speed, ...flags }; pts.push(p); put(p); L.version++; if (!L.hold && d - pts[0].d > T.maxLine) { take(pts.shift()); if (pts[0]) pts[0].lift = pts[0].gap = true; } return p; }
  function step(dt) {
    cool -= dt; const P = G.player, I = G.input; if (!P || G.game.state !== 'playing' || P.state === 'cine' || P.state === 'still') { if (P?.state === 'cine') return; L.closing = 0; L.preview = L.previewPoly = null; return; }
    const up = (I.lift.down && P.canLift !== false) || !G.ground.cutable(P.pos.x, P.pos.z) || P.onProp, top = P.grounded ? G.ground.top(P.pos.x, P.pos.z) : lastTop, last = pts[pts.length - 1];
    if (up) { if (I.lift.down) hard = true; if (!lifted) { lifted = true; L.breaks++; G.events.emit('lift', { on: true, pos: P.pos.clone() }); }  }
    else if (!last || lifted || Math.hypot(P.pos.x - last.x, P.pos.z - last.z) >= T.point) {
      const jump = last && Math.abs(P.pos.y - last.y) > 3.2 && P.grounded && !last.air, begin = lifted || !last || jump; if (begin && P.speed < 1 && !last) { } if (lifted) { lifted = false; if (last) G.events.emit('lift', { on: false, pos: P.pos.clone() }); }
      add(P, { ...(P.grounded ? {} : { air: true }), ...(begin ? { lift: true, gap: true, hard: hard || jump || !last || Math.hypot(P.pos.x - last.x, P.pos.z - last.z) > 6 } : {}) }); hard = false; if (P.grounded) lastTop = top; if (!begin) look(P);
    }
    if (lifted || !pts.length) { L.closing = 0; L.preview = L.previewPoly = null; near = null; }
  }
  // Is she coming back to her own line? Closes at the nearest pass within closeAt, so she never has to hit it exactly.
  function look(P) {
    const H = pts[pts.length - 1], reach = L.hold ? 14 : T.near, R = Math.ceil(reach / CELL), bx = Math.floor(H.x / CELL), bz = Math.floor(H.z / CELL), hold = G.save.data.settings.assistClose || 1, closeAt = T.closeAt * hold; let best = null, bd = reach;
    let first = 0; for (let i = pts.length - 1; i >= 0; i--) if (pts[i].hard) { first = pts[i].n; break; }   // rails and rock only interrupt the drawing; a loop may still close across a short gap
    for (let x = bx - R; x <= bx + R; x++) for (let z = bz - R; z <= bz + R; z++) { const c = grid.get((x + 2048) * 4096 + z + 2048); if (c) for (const p of c) { if (p.n < first || H.d - p.d < T.minLoop || p.air) continue; const q = Math.hypot(p.x - H.x, p.z - H.z), s = q + (H.d - p.d < T.minLoop + 6 ? .5 : 0); if (s < bd && Math.abs(p.y - H.y) < 3.2) { bd = s; best = p; } } }
    if (!best) { L.closing = 0; L.preview = L.previewPoly = null; near = null; return; }
    const i = at(best), poly = pts.slice(i), area = Math.abs(areaOf(poly)), len = H.d - best.d, round = area / (len * len) * 12.57, q = Math.hypot(best.x - H.x, best.z - H.z); const tight = len < T.loopWide || area < 12, shut = tight ? .8 * hold : closeAt; /* a little ring counts too, but only if she really comes round: a sharp turn is not a ring */ if (area < T.minArea || round < (tight ? .45 : .12)) { L.closing = 0; L.preview = L.previewPoly = null; near = null; return; }
    const v = (P.vel.x * (best.x - H.x) + P.vel.z * (best.z - H.z)) / (q || 1); L.closing = Math.max(0, Math.min(1, 1 - (q - closeAt) / (reach - closeAt))) * (v > -2 ? 1 : .5); L.preview = { from: i, to: pts.length - 1, k: L.closing }; L.previewPoly = poly;
    if (cool > 0 || L.hold) return; const was = near; near = { p: best, q }; if (q <= .7 || (q <= shut && was && q > was.q + .02) || (q <= shut && v < .5)) close(i, area, P);
  }
  function close(i, area, P) {
    const run = pts.slice(i), poly = run.filter(p => !p.air || true).map(p => ({ x: p.x, z: p.z })), speed = Math.max(P.speed, run.slice(-8).reduce((a, p) => a + p.v, 0) / Math.min(8, run.length)); for (const p of run) take(p); pts.length = i; near = null; cool = .35; L.closing = 0; L.preview = L.previewPoly = null; L.version++; L.loops++;
    // the stroke goes on from here; what lay before the loop joins up with it
    const p = { x: P.pos.x, y: P.pos.y, z: P.pos.z, t: G.time.t, d: (d = (pts.length ? pts[pts.length - 1].d : run[0].d) + .5), n: serial++, v: P.speed, ...(pts.length ? {} : { lift: true, gap: true }) }; pts.push(p); put(p);
    const st = G.game.stats, first = st.loops === 0 && G.game.levelId === 'plain'; if (first && area < 45) { let x = 0, z = 0; for (const q of poly) { x += q.x; z += q.z; } x /= poly.length; z /= poly.length; const k = Math.min(2.6, Math.sqrt(45 / area)); for (const q of poly) { q.x = x + (q.x - x) * k; q.z = z + (q.z - z) * k; } }   // your first ring, however small, is ground enough to stand on
    const s = G.ground.loose(poly, { speed, by: 'ansa' }); st.loops++; if (first) { s.first = true; P.pay?.(.6); } else P.pay?.(T.cost * Math.max(0, Math.min(1, (9 - s.r) / 5))); st.biggest = Math.max(st.biggest || 0, area); G.events.emit('loop', { shape: s, poly: s.poly, area, centre: s.centre, on: G.ground.inside(s.poly, P.pos.x, P.pos.z), speed }); G.hitstop(first ? .16 : .03); G.cam?.closed?.(s);
  }
  return L;
}
