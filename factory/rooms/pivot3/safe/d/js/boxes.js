// boxes.js (castellan): draws the W.boxes that are not building pieces: dropped packs, loot cases, ferry crates.
// Never changes them. A pack carries a tall marker with a strobe, because somebody is running back for it.
import { G, W, clamp } from './state.js';
import { Builder } from './models-rig.js';
import { define, Item } from './batch.js';

const slab = (B, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) => B.xf(x, y, z, rx, ry, rz).box(w, h, d, 1, 1, .03);
const LOOK = {
  pack(B) {                                                 // a life-support pack lying on its back, straps out, marker up
    B.paint('#efe6cf'); slab(B, .62, .3, .8, 0, .17, 0, 0, 0, 4); B.paint('#23292b'); slab(B, .66, .1, .2, 0, .3, .22); slab(B, .66, .1, .2, 0, .3, -.2);
    B.paint('#3f9aa3'); slab(B, .3, .3, .5, .46, .15, .05, 0, 14); B.paint('#23292b'); slab(B, .12, .05, .7, -.5, .04, .1, 0, 24); slab(B, .12, .05, .6, -.62, .04, -.2, 0, -14);
    B.paint('#d9a62a'); slab(B, .5, .06, .1, 0, .34, 0); B.paint('#6f7c80'); slab(B, .05, 1.7, .05, .18, 1.05, -.3); B.paint('#ff7a2c', 2.4); slab(B, .13, .2, .13, .18, 1.98, -.3); B.paint('#ff7a2c', .8); slab(B, .34, .2, .03, .36, 1.72, -.3);
  },
  loot(B) {                                                 // lost property: a resort suitcase
    B.paint('#c8604f'); slab(B, 1, .5, .62, 0, .28, 0); B.paint('#efe6cf'); slab(B, 1.03, .06, .65, 0, .32, 0); B.paint('#23292b'); for (const x of [-.32, .32]) slab(B, .09, .56, .67, x, .28, 0); slab(B, .3, .05, .06, 0, .58, 0); slab(B, .05, .07, .06, -.14, .55, 0); slab(B, .05, .07, .06, .14, .55, 0);
    B.paint('#d9a62a'); slab(B, .12, .1, .04, 0, .36, .33);
  },
  hold(B) {                                                 // freight: strapped alloy case, lit edge
    B.paint('#6f7c80'); slab(B, 1.5, 1, 1.1, 0, .54, 0); B.paint('#d9a62a'); for (const x of [-.55, .55]) slab(B, .16, 1.06, 1.16, x, .55, 0); B.paint('#23292b'); slab(B, 1.4, .1, 1.14, 0, .08, 0); slab(B, .7, .34, .03, 0, .62, .56); B.paint('#8ff0ea', 1.6); slab(B, .56, .06, .03, 0, .7, .58);
  },
  open(B) { B.paint('#c8604f'); slab(B, 1, .3, .62, 0, .16, 0); B.paint('#23292b'); slab(B, .9, .02, .52, 0, .32, 0); B.paint('#efe6cf'); slab(B, 1, .5, .08, 0, .52, -.34, -18); },
};
let sea = null; import('./sea.js').then((m) => { sea = m; }).catch(() => {});          // tull's swell: how much a spot on a rocking deck is lifted
const V = new Map(); let ready = false;
export function init() { if (ready) return; ready = true; for (const k in LOOK) define('bx_' + k, () => { const B = new Builder(); LOOK[k](B); return B.geometry(); }, null, { range: k === 'pack' ? 150 : 90, lod: 60, shadow: k !== 'open' }); }
const keyOf = (b) => 'bx_' + (b.k === 'loot' && !Object.keys(b.inv || {}).length ? 'open' : LOOK[b.k] ? b.k : 'loot');
export function update(dt) {
  init();
  for (const id in W.boxes) {
    const b = W.boxes[id]; if (W.pieces[id]) continue; let v = V.get(id);
    if (!v) { v = { it: new Item(keyOf(b), b.x, b.y, b.z, b.yaw ?? (b.x * 7.3 + b.z * 3.1) % 6.28), up: b.k === 'pack' && G.mode === 'play' ? 1 : 0 }; V.set(id, v); }
    v.it.use(keyOf(b)); if (v.up > 0) { v.up = Math.max(0, v.up - dt * 3); v.it.move(b.x, b.y + Math.sin(clamp(v.up) * Math.PI) * .7, b.z, b.yaw ?? v.it.yaw); }
    const y = b.y + (b.on != null ? sea?.lift?.(b.on, b.x, b.z) || 0 : 0); if (!(v.up > 0) && (v.it.x !== b.x || v.it.y !== y || v.it.z !== b.z)) v.it.move(b.x, y, b.z, b.yaw ?? v.it.yaw);        // decks ride, crates drift
  }
  for (const [id, v] of V) if (!W.boxes[id]) { v.it.remove(); V.delete(id); }
}
