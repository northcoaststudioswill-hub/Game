// The seaside. The tide comes and goes twice a day (low at seven, morning and evening, as the Tidebell story always said) and uncovers
// rock pools; a row of painted huts stands along the top of the cove, one of them yours; and on fine days people come down
// to sit on towels, paddle, knock a ball about and, as the sun goes, watch it go. The bonfire is sim/evenings.js.
import * as THREE from 'three';
import { M, glowM } from '../render/materials.js';
import { part, group, roundedBox, cyl, sphere, torus, cone, capsule } from '../gen/geo.js';
import { mergeProp } from '../gen/props.js';
import { holdProp } from '../gen/character.js';
import { WORLD } from '../world/layout.js';
import { lamp } from '../render/groundmaps.js';
import { seasonOf } from './seasons.js';
import { firstName } from '../core/names.js';
import { rng, clamp } from '../core/util.js';

const PI = Math.PI, hyp = Math.hypot, pick = (a) => a[Math.floor(Math.random() * a.length)];
/** Sea level at an hour: 0.64 m down at seven, morning and evening; a hand up at one. */
export const tideAt = (h) => -0.28 + 0.36 * Math.cos((h - 1) / 12 * 2 * PI);
export const lowTide = (h) => (h >= 5 && h < 9) || (h >= 17 && h < 21);

const HX = -6.2, HZ = 105.7, GAP = 2.95, DECK = 1.98;
export const HUTS = [ // whose, body, trim, roof
  ['rosalind', 'sky', 'white', 'midnight'], ['marlo', 'coral', 'cream', 'teal'], ['bettina', 'butter', 'white', 'rose'], ['teddy', 'mint', 'cream', 'terracotta'], ['agnes', 'lilac', 'white', 'plum'], ['juno', 'mustard', 'cream', 'lagoon'], [null, 'teal', 'cream', 'coral'],
];
const PAINTS = [['teal', 'cream', 'coral'], ['coral', 'white', 'midnight'], ['butter', 'white', 'teal'], ['rose', 'cream', 'plum'], ['sky', 'white', 'terracotta'], ['mint', 'white', 'lagoon'], ['lilac', 'cream', 'mustard'], ['ivory', 'teal', 'terracotta']];
const MINE = HUTS.length - 1, hutX = (i) => HX + i * GAP;
// where people settle, well clear of the bonfire, the sandcastle plots and the ball game
const TOWELS = [[-1.5, 121.2], [2.2, 122.6], [6.4, 121.8], [10.4, 119.6], [-5.6, 119.6], [13.2, 116.4]], BALL = [5.2, 115.4], TC = ['coral', 'sky', 'butter', 'mint', 'lilac', 'rose'];
const WATCH = [[-9.6, 119.2], [-10.6, 117.0], [-7.4, 121.4], [0.4, 119.4]];
const POOLS = [[-36.6, 118.4], [-32.4, 116.9], [-40.6, 119.6]]; // the flat shore at the west end
const FINDS = [['🦀', 'a crab the size of a button, squaring up to you'], ['⭐', 'an orange starfish holding on tight'], ['🐚', 'a hermit crab trying on a new shell'], ['🌸', 'a sea anemone that closes when your shadow crosses it'], ['🐟', 'two blennies pretending to be stones'], ['🦐', 'a see-through shrimp, tidying'], ['🐙', 'a very small octopus, who changes colour and leaves'], ['🐌', 'a queue of periwinkles going nowhere']];
const CHAT = { towel: ['Sand gets into everything. Worth it.', 'Five more minutes.', 'I came to read. I haven\'t read a word.', 'Budge up, there\'s room on the towel.', 'Is it lunchtime? It feels like lunchtime.'], paddle: ['Ooh! Cold! Cold!', 'It\'s lovely once you\'re in. Honest.', 'Something touched my foot.', 'The tide\'s got ideas today.'], ball: ['Over here!', 'Mine! No – yours!', 'Good one!'], sunset: ['Look at that.', 'Never the same one twice.', 'Shh. It\'s nearly down.', 'I come down for this whenever I can.'] };

export class Seaside {
  constructor(game) {
    this.game = game; this.t = 0; this.tick = 0; this.talkT = 6; this.guests = []; this.joined = [false, false]; this.rally = 0; this.mallow = [null, null]; this.root = group(game.scene, { name: 'seaside' }); WORLD.seaLevel = 0;
    const H = game.world.height, col = game.world.col;
    this.huts = HUTS.map((h, i) => { const o = { i, who: h[0], open: 0, want: 0, x: hutX(i), g: null }; col.add({ type: 'box', x: o.x, z: HZ, hx: 1.12, hz: 1.2, rot: 0, y0: 0, y1: DECK + 3.1 }); this.build(o); return o; });
    // one long deck in front, and steps down to the sand
    const L = (HUTS.length - 1) * GAP + 2.7, cx = HX + (HUTS.length - 1) * GAP / 2, dk = group(this.root, { p: [cx, 0, 0] }); for (let k = 0; k < 6; k++) part(dk, roundedBox(L, 0.07, 0.27, 0.02), M('wood', k % 2 ? 'sand' : 'honey'), { p: [0, DECK - 0.035, HZ + 1.33 + k * 0.29] });
    part(dk, roundedBox(L, 0.16, 0.08, 0.02), M('wood', 'clay'), { p: [0, DECK - 0.13, HZ + 2.92] }); for (let x = -L / 2 + 0.2; x <= L / 2; x += 2.05) for (const z of [HZ + 1.4, HZ + 2.8]) { const y = H(cx + x, z); if (DECK - y > 0.1) part(dk, cyl(0.07, 0.08, DECK - y + 0.25, 8), M('wood', 'clay'), { p: [x, (DECK + y - 0.25) / 2 - 0.05, z] }); }
    this.steps = [0, 3, 6]; for (const i of this.steps) for (let k = 0; k < 3; k++) part(dk, roundedBox(1.5, 0.08, 0.43, 0.02), M('wood', 'honey'), { p: [hutX(i) - cx, DECK - 0.2 - k * 0.2, HZ + 3.17 + k * 0.42] }); mergeProp(dk);
    col.add({ type: 'box', x: cx, z: HZ + 2.05, hx: L / 2, hz: 0.9, rot: 0, y0: 0, y1: DECK, walkable: true }); for (const i of this.steps) for (let k = 0; k < 3; k++) col.add({ type: 'box', x: hutX(i), z: HZ + 3.17 + k * 0.42, hx: 0.75, hz: 0.22, rot: 0, y0: 0, y1: DECK - 0.16 - k * 0.2, walkable: true });
    // little lamps strung from roof to roof
    const sg = group(this.root); for (let i = 0; i < HUTS.length - 1; i++) for (let k = 0; k <= 6; k++) { const t = k / 6, x = hutX(i) + GAP * t, y = DECK + 2.62 - 0.34 * 4 * t * (1 - t); if (k) part(sg, sphere(0.065, 8, 6), glowM(['butter', 'ember', 'coral'][(i + k) % 3], 'hutlamps'), { p: [x, y - 0.07, HZ + 1.42], cast: false }); if (k < 6) { const t2 = (k + 1) / 6, y2 = DECK + 2.62 - 0.34 * 4 * t2 * (1 - t2), dx = GAP / 6; part(sg, cyl(0.009, 0.009, hyp(dx, y2 - y), 4), M('darkMetal'), { p: [x + dx / 2, (y + y2) / 2, HZ + 1.42], r: [0, 0, PI / 2 + Math.atan2(y2 - y, dx)], cast: false }); } } mergeProp(sg);
    for (let i = 0; i < HUTS.length; i += 2) lamp('hut' + i, hutX(i), HZ + 2.4, 6, 0.62);
    this.pools = POOLS.map(([x, z], i) => this.pool(x, z, i));
    game.interactions.add({ id: 'beach_hut', pos: { x: hutX(MINE), y: DECK, z: HZ + 1.75 }, r: 1.5, prio: 0.6, label: () => 'Your beach hut', act: (p) => this.menu(p) });
    for (const o of this.huts) if (o.who) game.interactions.add({ id: 'hut_' + o.who, pos: { x: o.x, y: DECK, z: HZ + 1.6 }, r: 1.1, prio: 0.2, label: () => `${firstName(game.npcs.byId[o.who].def)}'s hut`, act: (p) => { game.audio.sfx('door', p.pos); const n = game.npcs.byId[o.who]; game.toast(p, n.beach ? `Open! ${firstName(n.def)} is on the beach.` : `Nobody in. ${pick(['A towel is drying on the hook.', 'Somebody has painted a very small crab by the lock.', 'There\'s sand on the step, swept into a neat pile.', 'It smells of varnish and salt.'])}`); } });
    // (once you're playing, the ball comes before whoever's standing next to you)
    for (const slot of [0, 1]) for (const on of [false, true]) game.interactions.add({ id: 'beachball' + slot + (on ? 'in' : ''), r: 2.6, prio: on ? 3 : 0.9, noAnim: true, pos: () => { const p = game.players[slot]; return this.ball && p && p.loc === 'world' && p.mode === 'foot' && this.joined[slot] === on && (on || hyp(p.pos.x - BALL[0], p.pos.z - BALL[1]) < 4.6) ? p.pos : null; }, label: (p) => (p.slot !== slot ? null : !this.joined[slot] ? '🏐 Join in' : this.coming(p) ? '🏐 Knock it back!' : `🏐 Rally: ${this.rally}`), act: (p) => { if (p.slot === slot) this.bat(p); } });
    game.interactions.add({ id: 'mallow', r: 3.4, prio: 0.85, noAnim: true, pos: () => { const E = game.evenings; return E && E.fire ? E.spot : null; }, label: (p) => { const E = game.evenings; if (this.mallow[p.slot]) return null; return E.welcomed[p.slot] || !E.ring.some((n) => n.evening && n.evening.arrived) ? '🍡 Toast a marshmallow' : null; }, act: (p) => this.toast(p) });
    for (const slot of [0, 1]) game.interactions.add({ id: 'mallow' + slot, r: 2.5, prio: 3, noAnim: true, pos: () => (this.mallow[slot] && game.players[slot] ? game.players[slot].pos : null), label: (p) => (p.slot === slot && this.mallow[slot] ? `🍡 ${this.done(this.mallow[slot])}: take it off the fire` : null), act: (p) => { if (p.slot === slot) this.toast(p); } });
  }
  get data() { const st = this.game.state, d = st.seaside || (st.seaside = {}); d.paint ??= 0; d.rally ??= 0; d.finds ||= {}; d.pool ||= {}; d.gold ??= 0; return d; }
  // ------------------------------------------------------------------ huts
  /** A tall narrow hut on a stone foot: boards up and down, a steep roof, two half doors that really open, and something of its owner's inside. */
  build(o) {
    if (o.g) this.root.remove(o.g); const [who, b0, t0, r0] = HUTS[o.i], [b, t, r] = who ? [b0, t0, r0] : PAINTS[this.game.state ? this.data.paint % PAINTS.length : 0], g = o.g = group(this.root, { p: [o.x, DECK, HZ] }), W = 2.1, D = 2.3, H = 2.15, body = M('enamel', b), trim = M('enamel', t), roof = M('enamel', r), S = group(g);
    part(S, roundedBox(W + 0.1, 0.8, D + 0.06, 0.05), M('stone', 'stone'), { p: [0, -0.38, 0] }); part(S, roundedBox(W, 0.06, D, 0.02), M('wood', 'honey'), { p: [0, 0.03, 0] });
    for (let k = 0; k < 9; k++) { const x = -W / 2 + (k + 0.5) * W / 9, m = k % 2 ? trim : body; part(S, roundedBox(W / 9 - 0.012, H, 0.07, 0.02), m, { p: [x, H / 2, -D / 2] }); }
    for (const s of [-1, 1]) for (let k = 0; k < 10; k++) part(S, roundedBox(0.07, H, D / 10 - 0.012, 0.02), k % 2 ? trim : body, { p: [s * W / 2, H / 2, -D / 2 + (k + 0.5) * D / 10] });
    for (const s of [-1, 1]) { part(S, roundedBox(0.34, H, 0.08, 0.02), body, { p: [s * (W / 2 - 0.14), H / 2, D / 2] }); part(S, roundedBox(0.09, H + 0.02, 0.14, 0.02), trim, { p: [s * (W / 2 - 0.34), H / 2, D / 2] }); part(S, roundedBox(0.12, H + 0.1, 0.12, 0.03), trim, { p: [s * W / 2, H / 2, D / 2] }); }
    // gables and roof
    const pitch = Math.atan2(0.95, W / 2 + 0.2), run = hyp(0.95, W / 2 + 0.2); for (const z of [D / 2, -D / 2]) { const sh = new THREE.Shape(); sh.moveTo(-W / 2, 0); sh.lineTo(W / 2, 0); sh.lineTo(0, 0.86); sh.lineTo(-W / 2, 0); const gg = new THREE.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: false }); part(S, gg, body, { p: [0, H, z - 0.035] }); }
    for (const s of [-1, 1]) { part(S, roundedBox(run + 0.12, 0.09, D + 0.5, 0.03), roof, { p: [s * (W / 4 + 0.05), H + 0.46, 0.06], r: [0, 0, -s * pitch] }); part(S, roundedBox(run + 0.14, 0.17, 0.06, 0.02), trim, { p: [s * (W / 4 + 0.05), H + 0.42, D / 2 + 0.32], r: [0, 0, -s * pitch] }); }
    part(S, cyl(0.055, 0.055, D + 0.54, 10), trim, { p: [0, H + 0.98, 0.06], r: [PI / 2, 0, 0] }); part(S, sphere(0.1, 12, 8), M('brass'), { p: [0, H + 1.0, D / 2 + 0.36] }); part(S, torus(0.15, 0.035, 8, 20), M('brass'), { p: [0, H + 0.36, D / 2 + 0.05] }); part(S, cyl(0.14, 0.14, 0.03, 18), M('glass', 'sky'), { p: [0, H + 0.36, D / 2 + 0.05], r: [PI / 2, 0, 0] });
    part(S, roundedBox(W - 0.6, 0.1, 0.12, 0.02), trim, { p: [0, H - 0.05, D / 2] }); const num = part(S, cyl(0.12, 0.12, 0.03, 18), M('porcelain', 'white'), { p: [W / 2 - 0.14, 1.55, D / 2 + 0.06], r: [PI / 2, 0, 0] }); num.castShadow = false; for (let k = 0; k <= o.i % 4; k++) part(S, sphere(0.018, 6, 5), M('enamel', r), { p: [W / 2 - 0.2 + k * 0.04, 1.55, D / 2 + 0.08], cast: false });
    // inside: a bench, a shelf with cups, a hook, and what they came for
    part(S, roundedBox(W - 0.2, 0.08, 0.5, 0.03), M('wood', 'clay'), { p: [0, 0.5, -D / 2 + 0.34] }); part(S, roundedBox(W - 0.4, 0.06, 0.24, 0.02), M('wood', 'clay'), { p: [0, 1.45, -D / 2 + 0.18] }); for (let k = 0; k < 4; k++) part(S, cyl(0.06, 0.045, 0.1, 10), M('ceramic', ['white', b, 'butter', t][k]), { p: [-0.55 + k * 0.3, 1.53, -D / 2 + 0.2], cast: false });
    part(S, roundedBox(0.42, 0.14, 0.4, 0.07), M('ceramic', r), { p: [-0.5, 0.6, -D / 2 + 0.36] }); part(S, sphere(0.09, 12, 8), glowM('butter', 'hutlamps'), { p: [0, 1.95, -0.2], cast: false });
    const X = 0.62, Z = -0.2; if (who === 'rosalind') { part(S, cyl(0.02, 0.03, 1.7, 6), M('wood', 'rust'), { p: [X, 0.9, Z], r: [0.12, 0, 0.08] }); part(S, cyl(0.16, 0.13, 0.26, 12), M('wicker', 'honey'), { p: [X - 0.2, 0.2, Z + 0.4] }); } else if (who === 'marlo') { part(S, roundedBox(0.34, 0.5, 0.1, 0.05), M('wood', 'rust'), { p: [X, 0.4, Z], r: [-0.2, -0.5, 0] }); part(S, roundedBox(0.07, 0.6, 0.05, 0.02), M('wood', 'clay'), { p: [X - 0.06, 0.9, Z - 0.1], r: [-0.2, -0.5, 0] }); } else if (who === 'bettina') { part(S, roundedBox(0.44, 0.24, 0.32, 0.05), M('wicker', 'honey'), { p: [X - 0.1, 0.2, Z + 0.3] }); part(S, sphere(0.13, 12, 8), M('ceramic', 'honey'), { p: [X - 0.1, 0.36, Z + 0.3], s: [1.2, 0.7, 0.8] }); } else if (who === 'juno') { part(S, capsule(0.2, 1.0, 6, 14), M('enamel', 'coral'), { p: [X + 0.05, 0.9, Z - 0.1], s: [1, 1, 0.25], r: [-0.12, -0.5, 0] }); } else if (who === 'agnes') { part(S, sphere(0.14, 12, 8), M('ceramic', 'rose'), { p: [X, 0.62, -D / 2 + 0.4] }); for (const s of [-1, 1]) part(S, cyl(0.008, 0.008, 0.36, 5), M('wood', 'honey'), { p: [X, 0.72, -D / 2 + 0.4], r: [0.3, 0, s * 0.7] }); } else { part(S, torus(0.24, 0.075, 10, 24), M('enamel', 'coral'), { p: [X + 0.24, 1.2, Z], r: [0, PI / 2, 0] }); part(S, cyl(0.13, 0.1, 0.22, 12), M('enamel', 'mustard'), { p: [X - 0.1, 0.17, Z + 0.5] }); }
    mergeProp(S);
    o.doors = [-1, 1].map((s) => { const d = group(g, { p: [s * (W / 2 - 0.3), 0, D / 2 + 0.02], name: 'door' }), w = W / 2 - 0.32; part(d, roundedBox(w, H - 0.18, 0.06, 0.02), M('enamel', t), { p: [-s * w / 2, H / 2 - 0.02, 0] }); part(d, roundedBox(w - 0.16, 0.7, 0.05, 0.03), M('enamel', b), { p: [-s * w / 2, 0.52, 0.025] }); part(d, roundedBox(w - 0.16, 0.86, 0.05, 0.03), M('enamel', b), { p: [-s * w / 2, 1.45, 0.025] }); part(d, sphere(0.035, 8, 6), M('brass'), { p: [-s * (w - 0.08), 1.02, 0.07] }); return { d, s }; });
  }
  menu(p, sel = 0) {
    const g = this.game, d = this.data, o = this.huts[MINE], h = g.state.hour, next = [7, 13, 19, 25, 31].find((x) => x > h), low = next % 12 === 7, n = Math.max(1, Math.round(next - h)), tea = d.tea === g.state.day;
    p.dialog = { kind: 'shop', title: 'Your beach hut', sub: `${low ? 'Low' : 'High'} tide in about ${n} hour${n > 1 ? 's' : ''}`, sel, text: low ? 'The water\'s on its way out.' : 'The water\'s on its way in.', options: [
      { label: o.want ? 'Close the doors' : 'Open the doors', fn: () => { o.want = o.want ? 0 : 1; g.audio.sfx('door', p.pos); g.dialogue.close(p); } },
      { label: tea ? '☕ The kettle\'s had enough for today' : '☕ Put the kettle on', hint: 'Tea on the step, for anyone who\'s here with you.', disabled: tea, fn: () => { d.tea = g.state.day; o.want = 1; g.dialogue.close(p); const q = g.partnerOf(p), both = [p, q].filter((a) => a && a.loc === 'world' && hyp(a.pos.x - p.pos.x, a.pos.z - p.pos.z) < 8); for (const a of both) { a.rec.health = a.rec.maxHealth; a.anim.play('sip', 3); a.ch.face.expression = 'happy'; a.exprT = 4; } g.audio.sfx('pickup', p.pos); g.toast(null, both.length > 1 ? '☕ Tea for two on the step, looking at the sea. Hearts full.' : '☕ Tea on the step, looking at the sea. Hearts full.'); } },
      { label: '🎨 Paint it another colour', hint: 'Eight to choose from. Free: it\'s your hut.', fn: () => { d.paint = (d.paint + 1) % PAINTS.length; this.build(o); g.audio.sfx('pickup', p.pos); this.menu(p, 2); } },
      { label: 'Done', fn: () => g.dialogue.close(p) }] };
  }
  // ------------------------------------------------------------------ tide and rock pools
  pool(x, z, i) {
    // walk down the shore to where low water leaves the ground just bare
    const H = this.game.world.height; let bx = x, bz = z; for (let k = -30; k <= 40; k++) { const zz = z + k * 0.1, h = H(x, zz); if (h < -0.24 && h > -0.4) { bz = zz; break; } }
    const y = H(bx, bz), g = group(this.root, { p: [bx, y, bz] }), r = rng(i * 7 + 3), S = group(g);
    for (let k = 0; k < 11; k++) { const a = k / 11 * 2 * PI, R = 0.95 + r() * 0.22, gx = Math.cos(a) * R, gz = Math.sin(a) * R * 0.85; part(S, sphere(0.3 + r() * 0.16, 9, 7), M('stone', ['slate', 'stone', 'charcoal'][k % 3]), { p: [gx, clamp(H(bx + gx, bz + gz) - y, -0.3, 0.3) + 0.02, gz], s: [1.1, 0.62, 0.9], r: [r(), r() * 3, r()] }); if (k % 3 === 0) part(S, sphere(0.14, 8, 5), M('vegetation', 'pine'), { p: [gx * 0.94, 0.2, gz * 0.94], s: [1.3, 0.4, 1], cast: false }); }
    part(S, cyl(0.92, 0.6, 0.3, 20), M('stone', 'sand'), { p: [0, -0.02, 0], s: [1, 1, 0.85] });
    for (let k = 0; k < 5; k++) { const a = r() * 6, R = 0.25 + r() * 0.4, px = Math.cos(a) * R, pz = Math.sin(a) * R * 0.8; if (k < 3) { part(S, sphere(0.07, 10, 6), M('ceramic', ['coral', 'rose', 'plum'][k]), { p: [px, 0.15, pz], s: [1, 0.7, 1], cast: false }); for (let q = 0; q < 6; q++) part(S, capsule(0.012, 0.05, 2, 5), M('ceramic', ['blush', 'butter', 'lilac'][k]), { p: [px + Math.cos(q) * 0.05, 0.2, pz + Math.sin(q) * 0.05], cast: false }); } else for (let q = 0; q < 5; q++) part(S, capsule(0.028, 0.1, 3, 6), M('ceramic', k === 3 ? 'mustard' : 'coral'), { p: [px + Math.cos(q * 1.257) * 0.07, 0.15, pz + Math.sin(q * 1.257) * 0.07], r: [PI / 2, 0, PI / 2 - q * 1.257], cast: false }); }
    mergeProp(S); const w = part(g, cyl(0.88, 0.88, 0.02, 24), M('glass', 'lagoon'), { p: [0, 0.225, 0], s: [1, 1, 0.85], cast: false }); w.userData.keep = true;
    const at = { x: bx, y, z: bz }, dry = () => WORLD.seaLevel < y + 0.02;
    this.game.interactions.add({ id: 'rockpool' + i, pos: () => (dry() ? at : null), r: 2.1, prio: 0.5, label: (p) => { const d = this.data; return d.pool[i + ':' + p.slot] === this.stamp() ? null : '🦀 Look in the rock pool'; }, act: (p) => this.peer(p, i) }); return { ...at, dry };
  }
  stamp() { const s = this.game.state; return s.day * 2 + (s.hour > 13 ? 1 : 0); }
  peer(p, i) {
    const g = this.game, d = this.data; d.pool[i + ':' + p.slot] = this.stamp(); const r = Math.floor(rng(this.stamp() * 13 + i * 5 + p.slot)() * FINDS.length), [ic, tx] = FINDS[r], fresh = !d.finds[r]; d.finds[r] = 1; p.anim.play('scan', 2); p.ch.face.expression = 'surprised'; p.exprT = 2.4; g.audio.sfx('splash', p.pos);
    const n = Object.keys(d.finds).length, all = fresh && n === FINDS.length; let extra = ''; if (Math.random() < 0.45) { const k = Math.random() < 0.3 ? 'seaglass' : 'seashell'; p.give(k, 1); extra = k === 'seaglass' ? ' And a piece of sea glass.' : ' And a good shell.'; } g.toast(p, `${ic} In the pool: ${tx}.${extra}${fresh ? ` (${n} of ${FINDS.length} seen)` : ''}`); if (all) { g.state.funds += 120; g.toast(null, '🦀 You\'ve seen everything the rock pools have to show. Rosalind stands you both a fish supper: +◈120.', 'big'); }
  }
  // ------------------------------------------------------------------ who's on the beach
  /** How many people a day like this brings down, now. */
  crowd() { const g = this.game, h = g.state.hour, w = g.weather.now, s = seasonOf(g.state.day); if (w.rain > 0.1 || w.fog > 0.5 || h < 10 || h > 17.4 || s === 3) return 0; const top = [4, 7, 3][s] - (w.cloud > 0.6 ? 2 : 0) + (g.state.day % 7 === 6 || g.state.day % 7 === 0 ? 1 : 0); return Math.round(top * clamp(Math.min(h - 9.6, 17.6 - h) / 1.6, 0, 1)); }
  sunset() { const g = this.game, h = g.state.hour, w = g.weather.now; return h > 17.5 && h < 19.4 && w.rain < 0.1 && w.cloud < 0.7 && seasonOf(g.state.day) !== 3 ? 4 : 0; }
  invite(role) {
    const g = this.game, L = g.lives, used = new Set(this.guests.filter((q) => q.role === role).map((q) => q.i)), slots = role === 'towel' ? TOWELS : role === 'sunset' ? WATCH : role === 'ball' ? [0, 1, 2] : [0, 1]; const i = slots.findIndex((_, k) => !used.has(k)); if (i < 0) return;
    const own = (n) => (HUTS.some((h) => h[0] === n.id) ? 25 : 0), c = g.npcs.list.filter((n) => L.free(n) && !n.evening && !n.beach && !n.job && !n.poi && !(g.moods && g.moods.D.blue && g.moods.D.blue.id === n.id) /* not in the mood */ && !(g.gatherings && g.gatherings.busy(n)) && !(g.squabbles && this.guests.some((q) => g.bonds && g.bonds.rivals(n.id, q.n.id)))); if (!c.length) return;
    const n = c.map((q) => [own(q) + Math.random() * 40 - hyp(q.pos.x - 2, q.pos.z - 112) * 0.15, q]).sort((a, b) => b[0] - a[0])[0][1], q = { n, role, i, t: 0, here: false, stay: role === 'sunset' ? 1e9 : 90 + Math.random() * 120, x: 0, z: 0, yaw: 0 }; this.place(q); n.beach = role; L.send(n, q.x, q.z, q.yaw, 'beach'); this.guests.push(q);
    if (!g.players.some((p) => p && p.loc === 'world' && (hyp(p.pos.x - n.pos.x, p.pos.z - n.pos.z) < 40 || hyp(p.pos.x - q.x, p.pos.z - q.z) < 45))) n.pos.set(q.x, g.world.height(q.x, q.z), q.z); // nobody saw them come down
  }
  place(q) {
    const H = this.game.world.height; if (q.role === 'towel') { [q.x, q.z] = TOWELS[q.i]; q.yaw = (q.i % 3 - 1) * 0.25; } else if (q.role === 'sunset') { [q.x, q.z] = WATCH[q.i]; q.yaw = -1.05; } else if (q.role === 'ball') { const a = q.i * 2.094 + 0.5; q.x = BALL[0] + Math.sin(a) * 2.7; q.z = BALL[1] + Math.cos(a) * 2.7; q.yaw = a + PI; }
    else { q.x = q.i ? 3.6 : -3.4; let z = 121; while (z < 131 && H(q.x, z) > WORLD.seaLevel - 0.1) z += 0.2; q.z = z; q.yaw = q.i ? -1.3 : 1.3; } // ankle deep, wherever the tide's put that
  }
  towel(q) {
    const g = group(this.root, { p: [q.x, this.game.world.height(q.x, q.z) + 0.02, q.z], r: [0, q.yaw, 0] }), c = TC[q.i]; q.prop = g; for (let k = 0; k < 7; k++) part(g, roundedBox(1.15, 0.03, 0.3, 0.012), M('weave', k % 2 ? 'white' : c), { p: [0, 0, -0.9 + k * 0.3] });
    if (q.i % 2 === 0) { const u = group(g, { p: [0.95, 0, -0.5], r: [0.1, 0, -0.14] }); part(u, cyl(0.03, 0.03, 2.3, 8), M('wood', 'honey'), { p: [0, 1.1, 0] }); for (let k = 0; k < 8; k++) part(u, new THREE.ConeGeometry(1.25, 0.42, 3, 1, true, k * PI / 4, PI / 4), k % 2 ? M('enamel', 'white', 'brolly') : M('enamel', c, 'brolly'), { p: [0, 2.2, 0] }); for (const m of ['white', c]) M('enamel', m, 'brolly').side = THREE.DoubleSide; part(u, sphere(0.05, 8, 6), M('brass'), { p: [0, 2.44, 0] }); }
    const b = group(g, { p: [-0.85, 0, 0.1] }); if (q.i % 3 === 0) { part(b, roundedBox(0.4, 0.24, 0.28, 0.05), M('wicker', 'honey'), { p: [0, 0.13, 0] }); part(b, torus(0.15, 0.02, 6, 14, PI), M('wood', 'clay'), { p: [0, 0.24, 0] }); } else { part(b, cyl(0.11, 0.08, 0.17, 12), M('enamel', 'mustard'), { p: [0, 0.09, 0] }); part(b, capsule(0.02, 0.2, 3, 6), M('enamel', 'coral'), { p: [0.05, 0.2, 0], r: [0, 0, -0.5] }); } mergeProp(g);
  }
  leave(q) { const n = q.n; n.beach = null; if (q.prop) this.root.remove(q.prop); if (n.ch.held === q.held) holdProp(n.ch, null); this.game.lives.release(n, 'beach'); this.guests.splice(this.guests.indexOf(q), 1); }
  // ------------------------------------------------------------------ the ball
  players() { return this.game.players.filter((p) => p && this.joined[p.slot]); }
  team() { return [...this.guests.filter((q) => q.role === 'ball' && q.here).map((q) => ({ q, id: q.n.id, pos: q.n.pos })), ...this.players().map((p) => ({ p, id: 'p' + p.slot, pos: p.pos }))]; }
  coming(p) { const B = this.ball; return !!B && B.to && B.to.p === p && B.t > B.dur - 0.55; }
  serve(from, to) { const B = this.ball, a = from.pos, d = hyp(to.pos.x - a.x, to.pos.z - a.z); B.from = { x: a.x, y: a.y + 1.75, z: a.z }; B.to = to; B.t = 0; B.dur = 1.15 + d * 0.05; B.hit = false; if (to.q) to.q.n.eventDest && (to.q.n.eventDest.faceYaw = Math.atan2(a.x - to.pos.x, a.z - to.pos.z)); }
  bat(p) {
    const g = this.game, B = this.ball; if (!B) return; if (!this.joined[p.slot]) { this.joined[p.slot] = true; p.anim.play('wave', 1); for (const q of this.guests) if (q.role === 'ball' && q.here) { g.npcs.befriend(q.n.id, p.slot, 0.12); q.n.ch.face.expression = 'happy'; q.n.exprT = 2; } g.toast(p, '🏐 You\'re in. Knock it back as it comes down to you.'); return; }
    if (this.coming(p) && !B.hit) { B.hit = true; p.anim.play('celebrate', 0.5); } else if (B.to && B.to.p === p && !B.hit) B.early = true;
  }
  game_(dt) {
    const g = this.game, T = this.team(), n = this.guests.filter((q) => q.role === 'ball' && q.here).length; if (n < 2) { if (this.ball) { this.root.remove(this.ball.m); this.ball = null; this.joined = [false, false]; this.rally = 0; } return; }
    if (!this.ball) { const m = group(this.root); for (let k = 0; k < 6; k++) part(m, new THREE.SphereGeometry(0.27, 6, 14, k * PI / 3, PI / 3), M('enamel', ['coral', 'white', 'sky', 'white', 'butter', 'white'][k])); this.ball = { m, t: 9, dur: 1, to: null, rest: 0.5 }; }
    for (const p of this.players()) if (p.loc !== 'world' || p.mode !== 'foot' || hyp(p.pos.x - BALL[0], p.pos.z - BALL[1]) > 6.5) { this.joined[p.slot] = false; if (this.ball.to && this.ball.to.p === p) this.ball.to = null; }
    const B = this.ball; B.t += dt; B.m.rotation.x += dt * 3; B.m.rotation.z += dt * 2;
    if (!B.to) { B.rest -= dt; if (B.rest > 0) return; const a = pick(T), o = pick(T.filter((x) => x.id !== a.id)); this.serve(a, o); if (a.q) a.q.n.anim.play('celebrate', 0.5); return; }
    const k = clamp(B.t / B.dur, 0, 1.25), to = B.to.pos, y1 = to.y + 1.75; B.m.position.set(B.from.x + (to.x - B.from.x) * Math.min(1, k), k <= 1 ? B.from.y + (y1 - B.from.y) * k + 4 * 1.9 * k * (1 - k) : Math.max(g.world.height(to.x, to.z) + 0.27, y1 - (k - 1) * 9), B.from.z + (to.z - B.from.z) * Math.min(1, k));
    if (B.to.q && k >= 1) { const q = B.to.q; if (!this.guests.includes(q)) { B.to = null; B.rest = 0.6; return; } q.n.anim.play('celebrate', 0.5); this.count(); this.pass(); } else if (B.to.p && B.hit && k >= 1) { this.count(); this.pass(); } else if (B.to.p && k >= 1.2) { this.drop(B.to.p); }
  }
  pass() { const B = this.ball, me = B.to, T = this.team().filter((x) => x.id !== me.id), P = T.filter((x) => x.p); this.game.audio.sfx('pickup', me.pos); if (!T.length) { B.to = null; B.rest = 1; return; } this.serve(me, P.length && Math.random() < 0.5 ? pick(P) : pick(T)); }
  count() { this.rally++; if (!this.players().length) return; const d = this.data, r = this.rally; if (r % 10 === 0) for (const p of this.players()) { this.game.toast(p, `🏐 ${r} in a row!`); for (const q of this.guests) if (q.role === 'ball') this.game.npcs.befriend(q.n.id, p.slot, 0.08); } if (r > d.rally) d.rally = r; }
  drop(p) { const g = this.game, B = this.ball; if (this.rally > 3) g.toast(p, `🏐 Dropped! ${this.rally} that time. Best ever: ${this.data.rally}.`); this.rally = 0; B.to = null; B.rest = 1.4; for (const q of this.guests) if (q.role === 'ball' && q.here) { q.n.ch.face.expression = 'laugh'; q.n.exprT = 1.6; } }
  // ------------------------------------------------------------------ marshmallows
  done(m) { return m.t < 3 ? 'Pale' : m.t < 5.5 ? 'Warming up' : m.t < 8 ? 'Golden!' : m.t < 10 ? 'Going brown' : 'On fire'; }
  toast(p) {
    const g = this.game, s = p.slot, m = this.mallow[s], d = this.data; if (!m) { const st = new THREE.Group(); part(st, cyl(0.012, 0.015, 0.9, 6), M('wood', 'clay'), { p: [0, 0.4, 0] }); const w = part(st, capsule(0.06, 0.05, 5, 12), M('porcelain', 'white').clone(), { p: [0, 0.86, 0] }); this.mallow[s] = { t: 0, w, st, x: p.pos.x, z: p.pos.z }; holdProp(p.ch, st); const f = g.evenings.spot; p.yaw = Math.atan2(f.x - p.pos.x, f.z - p.pos.z); p.anim.play('warm', 14); return; }
    this.mallow[s] = null; holdProp(p.ch, null); if (p.refreshHeld) p.refreshHeld(); p.anim.stopAction('warm'); const k = this.done(m); if (k === 'Golden!') { d.gold++; p.rec.health = Math.min(p.rec.maxHealth, p.rec.health + 2); p.ch.face.expression = 'happy'; p.exprT = 3; p.anim.play('sip', 1.6); const E = g.evenings, n = E.ring.find((x) => x.evening && x.evening.arrived); if (n) { g.npcs.befriend(n.id, s, 0.06); if (g.reactions) g.reactions.say(n, pick(['Now that is a marshmallow.', 'Perfect. How do you do that?', 'Do me one!']), 2.6); } g.toast(p, `🍡 Golden all over, soft in the middle. (${d.gold} perfect so far)`); }
    else if (k === 'On fire' || k === 'Going brown') { p.ch.face.expression = 'surprised'; p.exprT = 2; g.toast(p, k === 'On fire' ? '🍡 It\'s a torch. You blow it out and eat it anyway. Crunchy.' : '🍡 A bit far gone, but nobody\'s complaining.'); } else g.toast(p, '🍡 Still cold in the middle. It wanted longer.');
  }
  // ------------------------------------------------------------------ per frame
  update(dt) {
    const g = this.game; if (!g.started) return; this.t += dt; WORLD.seaLevel = tideAt(g.state.hour); if (this.painted === undefined) { this.painted = 1; if (this.data.paint) this.build(this.huts[MINE]); }
    for (const o of this.huts) { const n = o.who && g.npcs.byId[o.who], want = o.who ? (n && n.beach && this.guests.some((q) => q.n === n && q.here) ? 1 : 0) : o.want; if (Math.abs(o.open - want) > 0.004) { o.open += (want - o.open) * Math.min(1, dt * 2.6); for (const { d, s } of o.doors) d.rotation.y = s * o.open * 2.05; } }
    for (const p of g.players) { const m = p && this.mallow[p.slot]; if (!m) continue; m.t += dt; const c = clamp((m.t - 2.5) / 7, 0, 1); m.w.material.color.setRGB(0.95 - c * 0.62, 0.92 - c * 0.76, 0.86 - c * 0.80); p.anim.keep('warm', 1); if (!g.evenings.fire || hyp(p.pos.x - m.x, p.pos.z - m.z) > 1.6 || p.mode !== 'foot') { this.mallow[p.slot] = null; holdProp(p.ch, null); if (p.refreshHeld) p.refreshHeld(); p.anim.stopAction('warm'); } }
    for (const q of this.guests.slice()) {
      const n = q.n; if (!n.eventDest || !n.eventDest.beach || !n.visible || n.away) { this.leave(q); continue; } if (!q.here) { // still on the way: if they've stopped getting any nearer (hemmed in behind a house), they turn up at the top of the beach if nobody's looking, or give it up
        const d = hyp(n.pos.x - q.x, n.pos.z - q.z); if (d < (q.near ?? 1e9) - 1) { q.near = d; q.stall = 0; } else q.stall = (q.stall || 0) + dt;
        if (q.stall > 14) { const seen = (x, z) => g.players.some((p) => p && p.loc === 'world' && hyp(p.pos.x - x, p.pos.z - z) < 32); if (!q.moved && !n.talkingTo && !seen(n.pos.x, n.pos.z) && !seen(-12, 106)) { q.moved = true; q.stall = 0; q.near = 1e9; n.pos.set(-12, g.world.height(-12, 106), 106); n.way = null; n.detour = null; } else { this.leave(q); continue; } }
      }
      if (!q.here && hyp(n.pos.x - q.x, n.pos.z - q.z) < 1.3) { q.here = true; if (q.role === 'towel') this.towel(q); if (q.role === 'towel' || q.role === 'sunset') n.eventDest.sit = true; } if (q.here) { q.t += dt; if (q.role === 'paddle' && Math.floor(q.t / 5) !== Math.floor((q.t - dt) / 5)) { this.place(q); n.eventDest.x = q.x; n.eventDest.z = q.z; if (n.lod === 0 && Math.random() < 0.6) { n.anim.play(pick(['celebrate', 'stretch', 'hips']), 1); g.audio.sfx('splash', n.pos); } } } if (q.t > q.stay && !(q.role === 'ball' && this.players().length)) this.leave(q);
    }
    this.game_(dt); this.tick -= dt; if (this.tick > 0) return; this.tick = 1.2; if (!g.lives) return;
    const day = this.guests.filter((q) => q.role !== 'sunset'), want = this.crowd(), S = this.sunset(); if (!want) for (const q of day) if (!(q.role === 'ball' && this.players().length && g.weather.now.rain < 0.1)) this.leave(q); if (!S) for (const q of this.guests.filter((x) => x.role === 'sunset')) this.leave(q);
    if (day.length < want) { const c = (r) => day.filter((q) => q.role === r).length, r = c('towel') < 1 ? 'towel' : c('ball') < 2 && want >= 3 ? 'ball' : c('paddle') < 1 ? 'paddle' : c('towel') < want * 0.55 ? 'towel' : c('ball') < 3 && want >= 6 ? 'ball' : c('paddle') < 2 ? 'paddle' : 'towel'; this.invite(r); } else if (S && this.guests.length < S) this.invite('sunset');
    this.talkT -= 1.2; if (this.talkT > 0) return; this.talkT = 5 + Math.random() * 6; const near = this.guests.filter((q) => q.here && q.n.lod === 0); if (!near.length) return; const q = pick(near), p = g.players.find((a) => a && a.loc === 'world' && hyp(a.pos.x - q.x, a.pos.z - q.z) < 9);
    if (p && g.reactions && Math.random() < 0.6) g.reactions.say(q.n, pick(CHAT[q.role]), 2.8); else g.lives.bubble(q.n, pick(q.role === 'towel' ? ['😎', '📖', '🥪', '💤', '🍦'] : q.role === 'sunset' ? ['🌅', '🧡', '💛'] : q.role === 'ball' ? ['🏐', '😄'] : ['🌊', '🐚', '🦶']), 2.4);
  }
  /** For the Today page. */
  rows() { const g = this.game, h = g.state.hour, c = this.crowd(), low = lowTide(h), at = [7, 19, 31].find((x) => x > h), hr = at % 24, t = `${hr % 12} ${hr < 12 ? 'am' : 'pm'}`; return [{ label: low ? '🌊 Low tide now' : `🌊 Next low tide around ${t}`, sub: `Rock pools show at the water's edge when the tide's out${c > 2 ? '. It\'s a beach day: people are down there now' : this.sunset() ? '. A few people are down there watching the sun set' : ''}.` }]; }
}
