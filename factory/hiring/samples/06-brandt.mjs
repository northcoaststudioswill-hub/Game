// State-based LWW map. For each id, invalid entities are discarded and the maximum of a
// total order is kept, so the merge is commutative, associative and idempotent.
// Order: higher v, then tombstone over live, then higher `by`, then canonical content.
// Tombstones stay in the output; only a strictly higher v can resurrect an id.
const MAX_DEPTH = 64; // also stops cycles
const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const hasOwn = Object.hasOwn;

// Plain `o['__proto__'] = x` would swap the prototype; define an own property instead.
function put(o, k, value) {
  if (k === '__proto__') {
    Object.defineProperty(o, k, { value, enumerable: true, configurable: true, writable: true });
  } else o[k] = value;
}

// Deep copy of plain data; throws on anything that is not plain data.
function clone(x, depth) {
  if (x === null || typeof x !== 'object') {
    if (typeof x === 'function' || typeof x === 'symbol') throw new TypeError('not data');
    return x;
  }
  if (depth >= MAX_DEPTH) throw new RangeError('too deep');
  if (Array.isArray(x)) {
    const out = [];
    for (let i = 0; i < x.length; i++) out.push(clone(x[i], depth + 1));
    return out;
  }
  if (Object.getPrototypeOf(x) !== Object.prototype &&
      Object.prototype.toString.call(x) !== '[object Object]') throw new TypeError('not data');
  const out = {};
  for (const k of Object.keys(x)) put(out, k, clone(x[k], depth + 1));
  return out;
}

function copyOrNull(e) {
  try {
    return clone(e, 0);
  } catch {
    return null;
  }
}

// Non-finite v is rejected: Infinity could never be beaten.
const stamped = (e) => isObj(e) && hasOwn(e, 'v') && Number.isFinite(e.v);
const author = (e) => (hasOwn(e, 'by') && typeof e.by === 'string' ? e.by : '');
const dead = (e) => hasOwn(e, 'deleted') && e.deleted === true;

function compareStamp(x, y) {
  if (x.v !== y.v) return x.v > y.v ? 1 : -1;
  if (dead(x) !== dead(y)) return dead(x) ? 1 : -1;
  const bx = author(x), by = author(y);
  return bx === by ? 0 : bx > by ? 1 : -1;
}

// Cheap equality so identical replicas skip the canonical-string tiebreak.
function same(x, y) {
  if (Object.is(x, y)) return true;
  if (x === null || y === null || typeof x !== 'object' || typeof y !== 'object') return false;
  const arr = Array.isArray(x);
  if (arr !== Array.isArray(y)) return false;
  const kx = Object.keys(x);
  if (kx.length !== Object.keys(y).length) return false;
  for (const k of kx) if (!hasOwn(y, k) || !same(x[k], y[k])) return false;
  return true;
}

function canon(x) {
  if (typeof x === 'string') return JSON.stringify(x);
  if (typeof x === 'bigint') return `${x}n`;
  if (Object.is(x, -0)) return '-0';
  if (x === null || typeof x !== 'object') return String(x);
  if (Array.isArray(x)) return `[${x.map(canon).join()}]`;
  return `{${Object.keys(x).sort().map((k) => `${JSON.stringify(k)}:${canon(x[k])}`).join()}}`;
}

// Returns a private copy of the winner, or null if neither side is valid.
function pick(x, y) {
  if (!stamped(x)) return stamped(y) ? copyOrNull(y) : null;
  if (x === y || !stamped(y)) return copyOrNull(x);
  const c = compareStamp(x, y);
  if (c > 0) return copyOrNull(x) ?? copyOrNull(y);
  if (c < 0) return copyOrNull(y) ?? copyOrNull(x);
  const cx = copyOrNull(x);
  if (cx && same(x, y)) return cx;
  const cy = copyOrNull(y);
  if (!cx || !cy) return cx ?? cy;
  return canon(cx) >= canon(cy) ? cx : cy;
}

const entitiesOf = (w) => (isObj(w) && isObj(w.entities) ? w.entities : {});

export function mergeWorld(a, b) {
  const ea = entitiesOf(a), eb = entitiesOf(b);
  const ids = Object.keys(ea);
  for (const id of Object.keys(eb)) if (!hasOwn(ea, id)) ids.push(id);
  // Sorted ids: replicas serialise to the same key order whatever the merge order.
  ids.sort();
  const entities = {};
  for (const id of ids) {
    const e = pick(hasOwn(ea, id) ? ea[id] : null, hasOwn(eb, id) ? eb[id] : null);
    if (e) put(entities, id, e);
  }
  return { entities };
}
