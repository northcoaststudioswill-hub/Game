/**
 * Getting dressed: puts an outfit together from the DNA, inner layers first.
 *
 * The garments themselves live in wardrobe-pieces.js (cut and sewn with garments.js and tailor.js);
 * hats are rigid parts and stay here. All of a person's clothes end up in one skinned mesh.
 *
 * Deformation: cloth is skinned to the skeleton; skirts and coat tails ride eight sprung columns, and
 * scarf tails, bags and canes have bones of their own (see physics/secondary.js).
 * Hiding: body parts wholly inside opaque clothes are dropped, and so is cloth under other cloth.
 */
import * as THREE from 'three';
import { cyl, torus } from './geom.js';
import { Outfit, holeNorm, wrapPi, seatOn, finish, V } from './garments.js';
import { buildHat, buildGlasses } from './headwear.js';
import { PIECES } from './wardrobe-pieces.js';

const PI = Math.PI;
const ORDER = ['shirt', 'trousers', 'stockings', 'skirt', 'boots', 'bib', 'braces', 'waistcoat', 'sash', 'belt', 'jacket', 'robe', 'armor', 'apron', 'cape', 'cravat', 'scarf', 'wraps', 'gloves', 'bag', 'cane'];

/**
 * Build all garments for a character.
 * Returns { geo, hidden:Set<tag>, cloth:{bone: thickness}, skirt, lens: {matrix, w}, scarf, cane, bag }
 */
export function buildClothing(pb, rig, dna) {
  const { M } = rig;
  const H = M.H;
  const O = new Outfit(rig, dna);
  const has = (t) => dna.outfit.find((g) => g.type === t);
  const coat = has('jacket'), robe = has('robe'), vest = has('waistcoat'), cape = has('cape'), apron = has('apron');
  // belts and sashes go outside a coat that is worn closed
  const order = ORDER.slice(), late = (t) => { order.splice(order.indexOf(t), 1); order.splice(order.indexOf('apron') + 1, 0, t); };
  const closed = (coat && coat.worn !== 'open') || (robe && robe.cut !== 'open') || apron || has('armor');
  if (closed) { late('belt'); late('sash'); }
  const shut = coat && coat.worn !== 'open' && coat.cut !== 'tunic';
  // which parts of an inner layer nobody will ever see: those are not sewn at all
  const outer = (th, h) => (coat || robe) && Math.abs(wrapPi(th)) > (shut ? (h < -1.45 ? 0.86 : 0.32 + 0.9 * Math.min(1, Math.max(0, (h + 0.8) / 1.2))) : h < -0.7 ? 0.86 : 1.22) && h < 0.72 && h > (coat && coat.cut === 'cropped' ? -0.85 : -9);
  const ctx = {
    has, boots: has('boots'), over: coat || robe, sleeveless: has('shirt')?.sleeve === 'none', capeForm: null,
    cover: (layer) => {
      if (!coat && !robe && !(layer === 'shirt' && vest)) return null;
      return (th, h) => outer(th, h) || (layer === 'shirt' && vest && h > -0.85 && h < (vest.cut === 'bodice' ? 0.05 : -0.3) + 0.5 * Math.min(1, Math.abs(wrapPi(th))) && holeNorm(th, h) > 1.45);
    },
  };
  for (const type of order) {
    const item = has(type);
    if (!item || !PIECES[type]) continue;
    PIECES[type](O, item, ctx);
    if (type === 'cape') ctx.capeForm = O.capeForm;
  }
  const out = { hidden: O.hidden, cloth: O.cloth, skirt: O.skirt, scarf: O.scarfTails || null, cane: !!O.cane, bag: !!O.bagged || has('belt')?.lantern === 'yes' };
  // the Heartwell's spark: a glass set in the clothes over the breastbone
  {
    const T = O.lens || O.mid || O.inner, S = T.S, a = has('scarf') ? 0.62 : 0, h = has('cravat') ? -0.12 : has('armor') ? -0.1 : cape && cape.style === 'shawl' ? 0.3 : 0.22;
    out.lens = { matrix: seatOn(S, a, h, 0.0035 + (a ? 0.001 : 0.002)), w: S.w(a, h, S.at(a, h, V())) };
    const ring = torus(0.0115 * H, 0.0026 * H, 6, 20), back = cyl(0.0115 * H, 0.0135 * H, 0.004 * H, 18); back.rotateX(PI / 2);
    O.C.solid(ring, O.metal, out.lens.w, out.lens.matrix); O.C.solid(back, O.metal, out.lens.w, out.lens.matrix);
  }
  out.geo = O.C.geometry();
  for (const item of dna.outfit) {
    switch (item.type) {
      case 'hat': buildHat(pb, M, dna, item); break;
      case 'glasses': buildGlasses(pb, M, dna, item); break;
    }
  }
  return out;
}
