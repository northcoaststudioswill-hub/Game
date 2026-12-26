// Last-writer-wins world merge.
// Total order: higher v > tombstone > higher `by` > canonical JSON of the entity.
// Output is freshly built, in canonical key order, so replicas converge byte-for-byte.

const MAX_DEPTH = 64; // payloads nested deeper than this (or cyclic) are dropped

const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const byOf = (e) => (typeof e.by === 'string' ? e.by : '');
// Non-finite v is rejected: Infinity would win forever.
const isEntity = (e) => isObj(e) && Number.isFinite(e.v);

// Own keys in canonical order. Already-sorted objects are iterated without allocating.
function eachKey(o, fn) {
  let prev = '', sorted = true;
  for (const k in o) {
    if (k < prev || !Object.hasOwn(o, k)) { sorted = false; break; }
    prev = k;
  }
  if (sorted) for (const k in o) fn(k);
  else for (const k of Object.keys(o).sort()) fn(k);
}

// Deep copy to normalised JSON; undefined means "omit".
function clean(x, depth) {
  if (x === null || typeof x === 'string' || typeof x === 'boolean') return x;
  if (typeof x === 'number') return Number.isFinite(x) ? x + 0 : null; // -0 -> 0
  if (typeof x !== 'object') return undefined;
  if (depth > MAX_DEPTH) throw new RangeError('too deep');
  if (Array.isArray(x)) return Array.from(x, (e) => clean(e, depth + 1) ?? null);
  const out = {};
  eachKey(x, (k) => {
    if (k === '__proto__') return;
    const val = x[k];
    const c = Number.isFinite(val) ? val + 0 : clean(val, depth + 1);
    if (c !== undefined) out[k] = c;
  });
  return out;
}

function cleanEntity(e) {
  const out = { v: e.v + 0 };
  if (typeof e.by === 'string') out.by = e.by;
  if (e.deleted === true) out.deleted = true;
  eachKey(e, (k) => {
    if (e[k] === undefined || k === 'v' || k === 'by' || k === 'deleted' || k === '__proto__') return;
    try {
      const c = clean(e[k], 1);
      if (c !== undefined) out[k] = c;
    } catch { /* cyclic or absurdly deep payload: keep the entity, drop the field */ }
  });
  return out;
}

// Cheap structural check so identical replicas skip the canonical-JSON tiebreak.
function same(x, y, depth) {
  if (x === y) return true;
  if (!isObj(x) || !isObj(y) || depth > MAX_DEPTH) return false;
  const kx = Object.keys(x), ky = Object.keys(y);
  if (kx.length !== ky.length) return false;
  for (let i = 0; i < kx.length; i++) {
    if (kx[i] !== ky[i] || !same(x[kx[i]], y[kx[i]], depth + 1)) return false;
  }
  return true;
}

function pick(x, y) {
  if (x === y) return x;
  if (x.v !== y.v) return x.v > y.v ? x : y;
  const dx = x.deleted === true, dy = y.deleted === true;
  if (dx !== dy) return dx ? x : y;
  const bx = byOf(x), by = byOf(y);
  if (bx !== by) return bx > by ? x : y;
  if (same(x, y, 0)) return x;
  return JSON.stringify(cleanEntity(x)) >= JSON.stringify(cleanEntity(y)) ? x : y;
}

const entitiesOf = (w) => (isObj(w) && isObj(w.entities) ? w.entities : {});

export function mergeWorld(a, b) {
  const ea = entitiesOf(a), eb = entitiesOf(b);
  const ids = Object.keys(ea);
  for (const id of Object.keys(eb)) if (!Object.hasOwn(ea, id)) ids.push(id);
  const entities = {};
  for (const id of ids.sort()) {
    if (id === '__proto__') continue;
    const x = ea[id], y = eb[id]; // inherited members (constructor...) are functions: isEntity rejects them
    const win = !isEntity(x) ? y : !isEntity(y) ? x : pick(x, y);
    if (isEntity(win)) entities[id] = cleanEntity(win);
  }
  return { entities };
}
