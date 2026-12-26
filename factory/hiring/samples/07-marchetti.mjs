// mergeWorld(a, b): state-based LWW merge.
// Winner per id = max under one total order: v, then tombstone, then `by`, then canonical content.
// A max over a total order is commutative, associative and idempotent.
// - A tombstone wins a tie on v; a strictly higher v may revive the id.
// - Entities that are not objects, or whose v is not a finite number, are dropped
//   (an Infinity would win forever). The id `__proto__` is dropped.
// - Inputs are never written to. Winning records are shared with the input, not copied (copying
//   costs more than the merge): treat records as immutable and replace them to change them.
// - Output ids are sorted, so argument order never shows.
// `data` is expected to be JSON (no cycles).

const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const isPlain = (x) => {
  const p = Object.getPrototypeOf(x);
  return p === null || p === Object.prototype;
};
const keysOf = (o) => Object.keys(o).sort();

function canon(x) {
  if (Array.isArray(x)) return '[' + Array.from(x, canon).join() + ']';
  if (isObj(x) && isPlain(x)) {
    return '{' + keysOf(x).map((k) => JSON.stringify(k) + ':' + canon(x[k])).join() + '}';
  }
  if (typeof x === 'string') return JSON.stringify(x);
  return Object.is(x, -0) ? '-0' : typeof x + ':' + String(x);
}

// Cheap "definitely identical" test, so the common tie (same record on both sides) skips canon.
function same(x, y) {
  if (Object.is(x, y)) return true;
  if (!isObj(x) || !isObj(y) || !isPlain(x) || !isPlain(y)) return false;
  const k = Object.keys(x);
  if (k.length !== Object.keys(y).length) return false;
  for (const i of k) if (!Object.hasOwn(y, i) || !same(x[i], y[i])) return false;
  return true;
}

function beats(x, y) {
  if (x.v !== y.v) return x.v > y.v;
  const xd = x.deleted === true, yd = y.deleted === true;
  if (xd !== yd) return xd;
  const xb = typeof x.by === 'string' ? x.by : '', yb = typeof y.by === 'string' ? y.by : '';
  if (xb !== yb) return xb > yb;
  return !same(x, y) && canon(x) > canon(y);
}

const entitiesOf = (w) => (isObj(w) && isObj(w.entities) ? w.entities : {});
const valid = (id, e) => id !== '__proto__' && isObj(e) && Number.isFinite(e.v);

export function mergeWorld(a, b) {
  const ea = entitiesOf(a), eb = entitiesOf(b);
  const best = new Map();
  for (const id of Object.keys(ea)) {
    if (valid(id, ea[id])) best.set(id, ea[id]);
  }
  for (const id of Object.keys(eb)) {
    const e = eb[id];
    if (!valid(id, e)) continue;
    const cur = best.get(id);
    if (cur === undefined || beats(e, cur)) best.set(id, e);
  }
  const entities = {};
  for (const id of [...best.keys()].sort()) entities[id] = best.get(id);
  return { entities };
}
