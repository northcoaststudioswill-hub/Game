// THE LETTER (Echo). One flight as a short text, small enough for a link. Nothing is sent anywhere: it stands behind the # of the address, which no server ever sees, or it is pasted.
//   write(G, name) -> 'DS1.....'  the last flight · read(text) -> letter or null (what comes in is a stranger's text: every value is checked and cut) · points(G, letter) -> [[x, y, z] five times a second] for the glider that flies in front of you
//   letter {name, x, z, day, closest (cm or null), km, marks [{name, cm}], tune, p [[x, y, z] once a second]}
const HZ = 5, U = .5, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), sum = a => a.reduce((s, b) => (s * 31 + b) & 0xffff, 7);
const b64 = a => { let s = ''; for (const b of a) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }, un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
export function write(G, name = '') {
  const f = G.save.data.flights?.at(-1), T = G.run.today, l = G.save.data.line?.at(-1); if (!f || f.p.length < HZ * 8) return null; const o = [], u = v => { v = Math.max(0, Math.round(v)); while (v > 127) { o.push(v & 127 | 128); v = Math.floor(v / 128); } o.push(v); }, s = v => { v = Math.round(v); u(v < 0 ? -2 * v - 1 : 2 * v); };
  const nm = new TextEncoder().encode([...String(name).trim()].slice(0, 16).join('')); u(nm.length); o.push(...nm); s(G.game.start.x); u(-G.game.start.z); u(clamp(G.game.day, 1, 99)); u(l?.closest != null ? l.closest + 1 : 0); u(G.game.distance / 10);
  const M = G.land.marks || [], seen = new Map(); for (const m of T?.marks || []) if (m.cm < 1500 && (!seen.has(m.name) || m.cm < seen.get(m.name))) seen.set(m.name, m.cm); const best = [...seen].sort((a, b) => a[1] - b[1]).slice(0, 5).map(([n, cm]) => [M.findIndex(q => q.name === n), cm]).filter(q => q[0] >= 0); u(best.length); for (const [i, cm] of best) { u(i); u(cm); }
  const t = l?.tune; u(t ? t.n : 0); if (t) { u(t.from); u(t.k); }
  const p = f.p.filter((_, i) => i % HZ === 0).slice(0, 600), q = p.map(r => r.map(v => Math.round(v / U))); u(q.length); for (let a = 0; a < 3; a++) { let v = 0, d = 0; for (const r of q) { const e = r[a] - v; s(e - d); d = e; v = r[a]; } } const c = sum(o); o.push(c & 255, c >> 8); return 'DS1.' + b64(o);
}
export function read(text) {
  try {
    const m = /DS1\.([A-Za-z0-9_-]{20,6000})/.exec(String(text || '')); if (!m) return null; const o = [...un64(m[1])], c = o.splice(-2); if (sum(o) !== c[0] + c[1] * 256) return null; let i = 0; const u = () => { let v = 0, k = 1, b, n = 0; do { if (i >= o.length || n++ > 5) throw 0; b = o[i++]; v += (b & 127) * k; k *= 128; } while (b & 128); return v; }, s = () => { const v = u(); return v & 1 ? -(v + 1) / 2 : v / 2; };
    const n = u(); if (n > 64) return null; const name = new TextDecoder().decode(Uint8Array.from(o.slice(i, i += n))).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069<>&"]/g, '').slice(0, 24), L = { name, x: clamp(s(), -900, 900), z: -clamp(u(), 0, 41000), day: clamp(u(), 1, 99) }; const cl = u(); L.closest = cl ? clamp(cl - 1, 1, 9999) : null; L.km = clamp(u() / 100, 0, 45);
    const k = u(); if (k > 5) return null; L.marks = []; for (let j = 0; j < k; j++) L.marks.push({ i: u(), cm: clamp(u(), 1, 9999) }); const tn = u(); L.tune = tn ? { n: clamp(tn, 1, 8), from: u() % 16, k: clamp(u(), 0, 3) } : null;
    const N = u(); if (N < 6 || N > 600) return null; const q = Array.from({ length: N }, () => [0, 0, 0]); for (let a = 0; a < 3; a++) { let v = 0, d = 0; for (const r of q) { d += s(); v += d; r[a] = v * U; } } for (const r of q) if (Math.abs(r[0]) > 3000 || r[1] < -50 || r[1] > 4000 || r[2] > 500 || r[2] < -48000) return null; L.p = q; return L;
  } catch { return null; }
}
export function points(G, L) {   // a smooth line through one point a second, never inside the ground
  const P = L.p, o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < HZ; k++) { const t = k / HZ, r = [0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)); r[1] = Math.max(r[1], G.land.height(r[0], r[2]) + 1); o.push(r); } } return o;
}
