// mergeWorld(a, b): join of two worlds under a TOTAL order on entity versions.
// Total order (not "a wins ties") is what makes it commutative and associative:
//   1. higher v   2. tombstone beats live   3. higher `by`   4. serialized content
// Entries that cannot be ordered safely (non-object, non-finite v, cyclic or absurdly
// deep) are dropped by a rule that looks only at the entry, so order never matters.
// Output shares no references with the inputs. Ids are sorted, so peers agree byte for byte.

const MAX_DEPTH = 200;
const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);

// Plain assignment to `__proto__` would swap the prototype; define it as an own key.
function put(o, k, value) {
  if (k === '__proto__') {
    Object.defineProperty(o, k, { value, enumerable: true, configurable: true, writable: true });
  } else o[k] = value;
}

function clone(x, depth = 0) {
  if (x === null || typeof x !== 'object') return x;
  if (depth > MAX_DEPTH) throw new RangeError('entity too deep or cyclic');
  if (Array.isArray(x)) {
    const arr = [];
    for (let i = 0; i < x.length; i++) arr.push(clone(x[i], depth + 1));
    return arr;
  }
  if (typeof x.toJSON === 'function') return clone(x.toJSON(), depth + 1);
  const out = {};
  const keys = Object.keys(x);
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i], val = x[k];
    put(out, k, val !== null && typeof val === 'object' ? clone(val, depth + 1) : val);
  }
  return out;
}

// Fast path for the common tie: both peers hold the same entity. false only means "ask serial".
function same(x, y) {
  if (Object.is(x, y)) return true;
  if (x === null || y === null || typeof x !== 'object' || typeof y !== 'object') return false;
  if (typeof x.toJSON === 'function' || typeof y.toJSON === 'function') return false;
  if (Array.isArray(x) !== Array.isArray(y)) return false;
  const kx = Object.keys(x), ky = Object.keys(y);
  if (kx.length !== ky.length || x.length !== y.length) return false;
  for (let i = 0; i < kx.length; i++) {
    const k = kx[i];
    if (k !== ky[i]) return false;
    const p = x[k], q = y[k];
    if (p !== q && !same(p, q)) return false;
    if (p === 0 && !Object.is(p, q)) return false; // 0 vs -0
  }
  return true;
}

// Like JSON, but keeps undefined / NaN / -0 / bigint distinct so ties are only true ties.
function serial(x) {
  if (typeof x === 'string') return JSON.stringify(x);
  if (Object.is(x, -0)) return '-0';
  if (x === null || typeof x !== 'object') return typeof x + ':' + String(x);
  if (typeof x.toJSON === 'function') return serial(x.toJSON());
  if (Array.isArray(x)) return '[' + Array.from(x, (e) => serial(e)).join(',') + ']';
  return '{' + Object.keys(x).map((k) => JSON.stringify(k) + ':' + serial(x[k])).join(',') + '}';
}

function beats(x, y) {
  if (x.v !== y.v) return x.v > y.v;
  const dx = x.deleted === true, dy = y.deleted === true;
  if (dx !== dy) return dx;
  const bx = typeof x.by === 'string' ? x.by : '', by = typeof y.by === 'string' ? y.by : '';
  if (bx !== by) return bx > by;
  return !same(x, y) && serial(x) > serial(y);
}

function entitiesOf(world) {
  try { return isObj(world?.entities) ? world.entities : {}; } catch { return {}; }
}

// Raw entry if it is orderable, else undefined.
function read(src, id) {
  try {
    if (!Object.hasOwn(src, id)) return undefined;
    let e = src[id];
    if (isObj(e) && typeof e.toJSON === 'function') e = clone(e);
    return isObj(e) && Number.isFinite(e.v) ? e : undefined;
  } catch { return undefined; }
}

function tryClone(e) {
  if (e === undefined) return undefined;
  try { return clone(e); } catch { return undefined; } // cyclic or too deep
}

function pick(x, y) {
  if (x === undefined) return tryClone(y);
  if (y === undefined) return tryClone(x);
  let win = x, lose = y;
  try {
    if (beats(y, x)) { win = y; lose = x; }
  } catch { // one side is cyclic; it fails to clone, the other survives
    return tryClone(x) ?? tryClone(y);
  }
  return tryClone(win) ?? tryClone(lose); // an invalid entry never displaces a valid one
}

export function mergeWorld(a, b) {
  const ea = entitiesOf(a), eb = entitiesOf(b);
  const ids = Object.keys(ea);
  for (const id of Object.keys(eb)) if (!Object.hasOwn(ea, id)) ids.push(id);
  ids.sort();
  const entities = {};
  for (const id of ids) {
    const e = pick(read(ea, id), read(eb, id));
    if (e !== undefined) put(entities, id, e);
  }
  return { entities };
}

export default mergeWorld;
