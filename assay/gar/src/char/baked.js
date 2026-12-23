// Bodies sculpted ahead of time. A figure is a field turned into a mesh, and that sum is the same every time and everywhere: done
// on the player's machine it was most of a minute of the load. tools/bake.mjs does it once and writes what came of it to bodies/,
// a small file each; here a figure being built is handed its meshes in the order it asks for them. Where there is no file (a new
// figure, sculpting code changed since, an old browser) it is sculpted on the spot as it always was, and looks the same.
import * as THREE from 'three';
import { unpack } from './pack.js';

/* global __BODIES__ */
const LIST = typeof __BODIES__ === 'undefined' ? {} : __BODIES__;
const got = new Map();   // key -> a promise of what is in its file, then what is in it
let cur = null;

export const keyOf = (def, opts = {}) => {
  const { expressive, ...d } = def, s = JSON.stringify([d, +(opts.quality ?? 1).toFixed(4), opts.coarse || 1]); let a = 0x811c9dc5, b = 0x1b873593;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193); b = Math.imul(b ^ c, 0x5bd1e995) ^ (b >>> 13); }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36);
};
export const Baked = {
  miss: [], hits: 0, rec: null,
  // fetch a figure's file (again and again is one fetch); resolves when it is there, or known not to be
  want(def, opts) {
    const k = keyOf(def, opts), f = LIST[k]; if (got.has(k)) return got.get(k);
    if (!f || typeof fetch === 'undefined') return Promise.resolve(null);
    const stop = new AbortController(), slow = setTimeout(() => stop.abort(), 20000);   // a line that has gone dead: sculpt, sooner than wait on it
    const p = fetch('bodies/' + f + '.json', { signal: stop.signal }).then(r => (r.ok ? r.json() : null)).catch(() => null).then(b => { clearTimeout(slow); got.set(k, b); return b; });
    got.set(k, p); return p;
  },
  // a build begins: its meshes, if they are here
  open(def, opts) {
    const k = keyOf(def, opts), b = got.get(k); let list = null;
    if (Array.isArray(b)) { got.delete(k); try { list = unpack(b); this.hits++; } catch (e) { console.warn('body', def.name, e); } }
    if (!list) { const who = def.name + ' q' + (opts.quality ?? 1).toFixed(3); this.miss.push(who); if (!this.rec && Object.keys(LIST).length) console.warn('no body for', who + ': sculpted here, slowly' + (LIST[k] ? '' : ' (run tools/bake.mjs)')); }
    return { list, at: 0, name: def.name, rec: this.rec ? [] : null };
  },
  turn(c) { const was = cur; cur = c; return was; },
  get playing() { return !!cur?.list; },
  geo(tag, make) {
    if (cur?.list) { const g = cur.list[cur.at++]; if (g?.tag === tag) return geometry(g); console.warn('body', cur.name, 'has no', tag); cur.list = null; }
    const g = make(); if (cur?.rec) cur.rec.push([tag, snap(g)]); return g;
  },
};
const snap = (g) => ({ groups: g.groups.map(x => [x.start, x.count, x.materialIndex]), index: g.index.array.slice(), attrs: Object.entries(g.attributes).map(([n, a]) => [n, a.itemSize, a.array.slice()]) });

function geometry({ groups, index, attrs }) {
  const g = new THREE.BufferGeometry(); for (const [n, k, a] of attrs) g.setAttribute(n, new THREE.BufferAttribute(a, k));
  g.setIndex(new THREE.BufferAttribute(index, 1)); for (const x of groups) g.addGroup(...x); return g;
}
