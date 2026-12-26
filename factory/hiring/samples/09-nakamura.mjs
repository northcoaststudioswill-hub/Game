// mergeWorld: state-based CRDT join. Each id keeps the maximum record under a
// TOTAL order, which is what makes the merge commutative, associative and idempotent:
//   v, then tombstone over live, then `by`, then the serialized record.
// Records without a finite numeric `v` cannot be ordered and are dropped.
// The id/key `__proto__` is dropped everywhere. Output shares no references with inputs.

const MAX_DEPTH = 64;
const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);

const needsWork = (c) => (typeof c === 'object' && c !== null) || typeof c === 'function' || typeof c === 'symbol';

// Deep copy as plain data. Cycles and absurd nesting become null.
// Spread first, then recurse only into nested values: far cheaper than key-by-key copying.
function clean(x, path = []) {
  if (typeof x === 'function' || typeof x === 'symbol') return undefined;
  if (x === null || typeof x !== 'object') return x;
  if (path.length >= MAX_DEPTH || path.includes(x)) return null;
  if (x instanceof Date) return Number.isNaN(x.getTime()) ? null : x.toISOString();
  path.push(x);
  let out;
  if (Array.isArray(x)) {
    out = [...x];
    for (let i = 0; i < out.length; i++) if (needsWork(out[i])) out[i] = clean(out[i], path);
  } else {
    out = { ...x };
    if (Object.hasOwn(out, '__proto__')) delete out['__proto__'];
    for (const k in out) if (needsWork(out[k])) out[k] = clean(out[k], path);
  }
  path.pop();
  return out;
}

// Unambiguous string for cleaned data (JSON would conflate NaN/null/undefined).
function repr(x) {
  if (typeof x === 'string') return JSON.stringify(x);
  if (Object.is(x, -0)) return '-0';
  if (typeof x === 'bigint') return x + 'n';
  if (x === null || typeof x !== 'object') return String(x);
  if (Array.isArray(x)) return '[' + x.map(repr).join() + ']';
  let s = '{';
  for (const k of Object.keys(x)) s += JSON.stringify(k) + ':' + repr(x[k]) + ',';
  return s + '}';
}

// Fast path for the common tie: both sides already hold the same record.
// May say false for equal data (the slow path settles it), never true for different data.
function same(x, y, depth = 0) {
  if (Object.is(x, y)) return true;
  if (x === null || y === null || typeof x !== 'object' || typeof y !== 'object') return false;
  if (depth > MAX_DEPTH || x instanceof Date || y instanceof Date) return false;
  if (Array.isArray(x) !== Array.isArray(y) || x.length !== y.length) return false;
  if (Array.isArray(x)) {
    for (let i = 0; i < x.length; i++) if (!same(x[i], y[i], depth + 1)) return false;
    return true;
  }
  const kx = Object.keys(x), ky = Object.keys(y);
  if (kx.length !== ky.length) return false;
  for (let i = 0; i < kx.length; i++) {
    if (kx[i] !== ky[i] || !same(x[kx[i]], y[ky[i]], depth + 1)) return false;
  }
  return true;
}

function wins(x, y) {
  if (x === y) return false;
  if (x.v !== y.v) return x.v > y.v;
  const dx = x.deleted === true, dy = y.deleted === true;
  if (dx !== dy) return dx;
  const bx = typeof x.by === 'string' ? x.by : '', by = typeof y.by === 'string' ? y.by : '';
  if (bx !== by) return bx > by;
  if (same(x, y)) return false;
  return repr(clean(x)) > repr(clean(y));
}

export function mergeWorld(a, b) {
  const best = new Map();
  for (const world of [a, b]) {
    const src = isObj(world) && isObj(world.entities) ? world.entities : {};
    for (const id of Object.keys(src)) {
      const e = src[id];
      if (id === '__proto__' || !isObj(e) || !Number.isFinite(e.v)) continue;
      const cur = best.get(id);
      if (cur === undefined || wins(e, cur)) best.set(id, e);
    }
  }
  const entities = {};
  const path = []; // shared across calls; always empty between them
  // Sorted so both argument orders serialize byte-identically.
  for (const id of [...best.keys()].sort()) entities[id] = clean(best.get(id), path);
  return { entities };
}
