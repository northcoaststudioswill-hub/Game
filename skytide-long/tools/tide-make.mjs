// Lays out buoys for HIGH TIDE by itself: it sails from the start at every sea level and drops a buoy wherever new water opens, `gap` metres apart, only where it floats free from there to the top. (Ivo)
// node tools/tide-make.mjs <place> '{"start":[x,z,yaw],"low":..,"top":..,"box":[x0,x1,z0,z1],"gap":14}'      then check with tide-places.mjs
import { rock } from './rock.mjs';
export async function make(id, P) {
  const R = await rock(id), S = 2.5, B = P.box, NEED = 2.1, key = (i, k) => i + ',' + k, out = [], memoF = new Map(), log = [];
  const floats = (x, z, y0) => { for (let y = P.top; y >= y0 - .01; y -= 1) if (R.room(x, z, y, 3) < NEED) return false; return R.room(x, z, y0, 3) >= NEED; }; void memoF;
  for (let y = P.low; y <= P.top - 1; y += 1.5) {
    const memo = new Map(), ok = (i, k) => { const q = key(i, k); let v = memo.get(q); if (v === undefined) memo.set(q, v = i * S >= B[0] && i * S <= B[1] && k * S >= B[2] && k * S <= B[3] && R.room(i * S, k * S, y, 3) >= 1.9); return v; };
    const s = [Math.round(P.start[0] / S), Math.round(P.start[1] / S)], Q = []; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (ok(s[0] + a, s[1] + b)) Q.push([s[0] + a, s[1] + b]); const seen = new Set(Q.map(q => key(...q)));
    for (let h = 0; h < Q.length; h++) { const [i, k] = Q[h]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = key(i + a, k + b); if (!seen.has(q) && ok(i + a, k + b)) { seen.add(q); Q.push([i + a, k + b]); } } }
    let n = 0; for (const [i, k] of Q) { const j = Math.sin(i * 12.9 + k * 78.2) * 43758.5, x = Math.round(i * S + (j - Math.floor(j) - .5) * 2), z = Math.round(k * S + (j * 7 - Math.floor(j * 7) - .5) * 2); if (Math.hypot(x - P.start[0], z - P.start[1]) < 9 || x < B[0] + 4 || x > B[1] - 4 || z < B[2] + 4 || z > B[3] - 4) continue; let d = 1e9; for (const o of out) d = Math.min(d, Math.hypot(o[0] - x, o[1] - z)); if (d < P.gap) continue; if (out.length && d > 22 && Math.hypot(x - P.start[0], z - P.start[1]) > 22) continue; if (floats(x, z, y)) { out.push([x, z, y]); n++; } }
    log.push(`${y}: ${seen.size * S * S | 0} m2, +${n}`);
  }
  return { out, log, gongs: R.gongs };
}
const [id, plan] = process.argv.slice(2); if (plan) { const r = await make(id, JSON.parse(plan)); console.log(r.log.join(' | ')); console.log(r.out.length, JSON.stringify(r.out)); }
