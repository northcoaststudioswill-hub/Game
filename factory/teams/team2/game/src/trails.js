// The path a weapon takes through the air. Drawn over the painter's frame. Owner: Doyle.
import { G, clamp } from './state.js';
import { project } from './paint.js';
const live = new Map();
function crescent(ctx, t, a0, a1, z, r0, r1, alpha, rgb) {
  if (Math.abs(a1 - a0) < 0.03) return; const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) * 7)), outer = [], inner = [];
  for (let i = 0; i <= n; i++) { const k = i / n, a = a0 + (a1 - a0) * k, w = r1 - (r1 - r0) * Math.sin(k * Math.PI * 0.62 + 0.05); outer.push(project(t.x + Math.cos(a) * r1, t.y + Math.sin(a) * r1, z)); inner.push(project(t.x + Math.cos(a) * w, t.y + Math.sin(a) * w, z)); }
  ctx.beginPath(); outer.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); for (let i = n; i >= 0; i--) ctx.lineTo(inner[i][0], inner[i][1]); ctx.closePath(); ctx.fillStyle = `rgba(${rgb},${alpha * 0.55})`; ctx.fill();
  ctx.beginPath(); const from = Math.floor(n * 0.35); for (let i = from; i <= n; i++) i > from ? ctx.lineTo(outer[i][0], outer[i][1]) : ctx.moveTo(outer[i][0], outer[i][1]); ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.strokeStyle = `rgba(255,255,255,${alpha})`; ctx.stroke();
}
export function drawTrails(ctx, dt) {
  for (const a of [G.player, ...G.enemies]) {
    if (!a || a.act !== 'attack' || a.ph !== 'active') continue; const m = a === G.player ? a.atk : a.m; if (!m?.reach) continue; let t = live.get(a);
    if (!t || t.done) { const back = a === G.player ? a.combo === 1 : /2|jab/.test(a.move || ''); live.set(a, t = { mine: a === G.player, big: !!(a.boss || m.heavy), arc: Math.min(m.arc, 6.28), off: m.off || 0, dir: (m.off ? Math.sign(m.off) : 1) * (back ? -1 : 1), reach: m.reach, hot: a.shade || a !== G.player, age: 0 }); }
    t.x = a.x; t.y = a.y; t.face = a.face; t.p = clamp(a.p * 1.15); t.age = 0; t.touched = true;
  }
  ctx.save(); ctx.setTransform(ctx.canvas.width / innerWidth, 0, 0, ctx.canvas.height / innerHeight, 0, 0); ctx.lineJoin = 'round';
  for (const [a, t] of live) {
    if (!t.touched) { t.done = true; t.age += dt; } t.touched = false; const life = t.big ? 0.22 : 0.13; if (t.age > life) { live.delete(a); continue; }
    const f = 1 - t.age / life, thrust = t.arc < 1.2, half = thrust ? 0.34 : t.arc / 2, s = t.face + t.off - half * t.dir, e = s + half * 2 * t.dir * t.p, tail = s + half * 2 * t.dir * Math.max(0, t.p - (thrust ? 1 : 0.85)) * (1 - f * 0.3);
    crescent(ctx, t, tail, e, t.big ? 1.1 : 0.9, t.reach * (thrust ? 0.15 : t.big ? 0.55 : 0.62), t.reach, f * (t.mine ? (t.hot ? 0.9 : 0.4) : 0.95), t.mine ? (t.hot ? '190,255,248' : '214,196,150') : '255,46,90');
  }
  const b = G.ui.boss; if (b?.mirror && b.act === 'attack' && b.move === 'sear' && b.ph !== 'recover' && b.beam) sear(ctx, b);
  ctx.restore();
}
// The Heliostat's burning line: thin and pink while it warms, white while it hurts. It ends where a pylon stands.
function sear(ctx, b) {
  const hot = b.ph === 'active', a = b.aim, w = hot ? 0.75 + Math.random() * 0.25 : 0.05 + b.p * 0.12, c = Math.cos(a), s = Math.sin(a), at = (f, r) => project(b.x + c * f - s * r, b.y + s * f + c * r, 0.05), L = b.reach || 17;
  for (const [k, col] of hot ? [[1.35, 'rgba(255,46,90,.45)'], [1, 'rgba(255,214,120,.85)'], [0.5, 'rgba(255,255,255,.95)']] : [[1, 'rgba(255,46,90,.9)']]) { ctx.beginPath(); [[1, -w * k * 0.5], [L, -w * k], [L, w * k], [1, w * k * 0.5]].forEach(([f, r], i) => { const q = at(f, r); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
  if (hot) { const q = at(L, 0); ctx.beginPath(); ctx.arc(q[0], q[1], 16 + Math.random() * 10, 0, 7); ctx.fillStyle = 'rgba(255,240,190,.8)'; ctx.fill(); }
}
