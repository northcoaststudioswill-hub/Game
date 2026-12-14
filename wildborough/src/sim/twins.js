// Echo stones: six pairs of old standing stones out in the wilds, each pair carved with the same glowing mark.
// Stand on both stones of a pair at the same moment and they sing, and something tucked between them comes up.
// That's made for two: one of you on each stone. On your own you can still do it: a stone keeps humming for a little
// while after you step off, so you have to run for its twin before it fades.
import * as THREE from 'three';
import { M } from '../render/materials.js';
import { part, group, cyl, roundedBox } from '../gen/geo.js';
import { createRock } from '../gen/nature.js';
import { fmtMoney } from '../core/util.js';
import { groundUnder } from '../world/world.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const PAIRS = {
  marsh: { name: 'Reedwater Stones', x: -110, z: -60, color: 'teal', hint: 'Down in the low reedy ground north-west of town.' },
  summit: { name: 'Summit Stones', x: -20, z: -150, color: 'sky', hint: 'High up on the northern mountain.' },
  bramble: { name: 'Bramble Hill Stones', x: 100, z: -90, color: 'coral', hint: 'On the hills north-east of the forest.' },
  fern: { name: 'Fernreach Stones', x: 170, z: 10, color: 'mint', hint: 'Out at the far eastern edge, past the woods.' },
  westwind: { name: 'Westwind Stones', x: -180, z: -40, color: 'lilac', hint: 'On the windy far west of the valley.' },
  salt: { name: 'Saltmeadow Stones', x: -90, z: 90, color: 'butter', hint: 'In the south-west meadows above the sea.' },
};
const IDS = Object.keys(PAIRS);
const HUM = 25, ON = 1.5;
const SONG = ['The two stones answer each other: a low note, then a high one, and the marks blaze.', 'A hum runs through the ground between the stones and up your legs. The marks flare bright.', 'The stones ring like a struck bell, together, and the grass between them shivers.'];
const FIND = [['seaglass', 'A cluster of sea glass'], ['glowmoss', 'A tuft of glowmoss'], ['glowcap', 'A glowcap'], ['honey', 'A pot of wild honey'], ['wildflower', 'A rare wildflower']];
const DIRS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];

export class Twins {
  constructor(game) { this.game = game; this.pairs = {}; this.ready = false; this.t = 0; }
  get D() { const st = this.game.state, D = st.twins || (st.twins = { pos: {}, sung: {}, near: {} }); D.pos = D.pos || {}; D.sung = D.sung || {}; D.near = D.near || {}; return D; }
  /** Two flat, open spots 12–18m apart near the pair's anchor. Saved, so they never move. */
  spots(id) {
    const D = this.D; if (D.pos[id]) return D.pos[id];
    const W = this.game.world, H = (x, z) => W.height(x, z), P = PAIRS[id];
    const ok = (x, z) => { if (W.terrain.isRoad(x, z)) return false; const h = H(x, z); if (h < 0.8) return false; for (const [ox, oz] of [[1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]]) if (Math.abs(H(x + ox, z + oz) - h) > 0.7) return false; return !W.col.near(x, z, 2.2, 'world').some((c) => !c.walkable); };
    for (let k = 0; k < 200; k++) {
      const a = k * 2.39996, rr = Math.sqrt(k / 200) * 30, x = P.x + Math.cos(a) * rr, z = P.z + Math.sin(a) * rr;
      if (!ok(x, z)) continue;
      for (let j = 0; j < 12; j++) { const b = a + j * 0.52, d = 12 + (j % 3) * 3, x2 = x + Math.cos(b) * d, z2 = z + Math.sin(b) * d; if (ok(x2, z2) && Math.abs(H(x2, z2) - H(x, z)) < 4) return (D.pos[id] = [[+x.toFixed(1), +z.toFixed(1)], [+x2.toFixed(1), +z2.toFixed(1)]]); }
    }
    return (D.pos[id] = [[P.x, P.z], [P.x + 14, P.z]]);
  }
  init() {
    this.ready = true;
    const g = this.game, W = g.world, H = (x, z) => W.height(x, z);
    for (const id of IDS) {
      const P = PAIRS[id], sp = this.spots(id), stones = [];
      for (const [i, [x, z]] of sp.entries()) {
        const y = H(x, z), o = group(g.scene, { p: [x, groundUnder(H, x, z, 1.2, 0.7) - 0.06, z] }), other = sp[1 - i]; // the plinth's low edge rests on the slope
        o.rotation.y = Math.atan2(other[0] - x, other[1] - z);
        part(o, roundedBox(0.9, 2.1, 0.55, 0.22), M('stone', 'stone'), { p: [0, 1.0, 0], r: [0.04, 0, 0.05] });
        part(o, cyl(1.25, 1.35, 0.12, 14), M('stone', 'ivory'), { p: [0, 0.06, 0], cast: false });
        const rock = createRock({ seed: id.length * 7 + i, size: 0.45 }); rock.position.set(0.9, 0, -0.5); o.add(rock);
        const mark = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 6, 16), M('emissive', P.color, 'twin_' + id)); mark.position.set(0, 1.45, 0.29); o.add(mark);
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), mark.material); dot.position.set(0, 1.45, 0.3); o.add(dot);
        W.col.add({ type: 'box', x, z, hx: 0.45, hz: 0.28, rot: o.rotation.y, y0: y - 1, y1: y + 2.1, loc: 'world' });
        // you stand on the plinth in front of the stone, facing its twin
        const fx = x + Math.sin(o.rotation.y) * 0.75, fz = z + Math.cos(o.rotation.y) * 0.75;
        stones.push({ x: fx, z: fz, o, mark, hum: 0 });
      }
      const mat = stones[0].mark.material;
      this.pairs[id] = { id, stones, mat, flare: 0 };
    }
  }
  /** Who is standing on which stone. */
  on(st) { return this.game.players.filter((p) => p && p.loc === 'world' && p.mode === 'foot' && Math.hypot(p.pos.x - st.x, p.pos.z - st.z) < ON); }
  sing(id, who) {
    const g = this.game, D = this.D, P = PAIRS[id], A = this.pairs[id], day = g.state.day; D.sung[id] = day;
    const two = who.length > 1, n = Object.keys(D.sung).length;
    A.flare = 4; g.audio.sfx('chime', who[0].pos); g.audio.sfx('discover', who[0].pos);
    g.banner(null, `🪨 ${P.name}`, pick(SONG));
    const coins = two ? 120 : 60; g.addFunds(coins);
    for (const p of who) { const [k, label] = pick(FIND); p.give(k, 1); g.toast(p, `✨ ${label} was tucked between the stones · +${fmtMoney(coins)} shared`); p.rec.journal.unshift({ day, text: `Woke the ${P.name}${two ? ' together' : ''}.` }); p.anim.play('celebrate', 1.4); }
    if (g.skills) for (const p of who) g.skills.gain(p, 'explorer', 4);
    if (two && g.together) g.together.grow(80);
    if (g.chronicle) g.chronicle.note('🪨', `${who.map((p) => p.name).join(' and ')} woke the ${P.name}.`, true);
    if (n >= IDS.length) { g.state.flags.allTwins = true; g.addFunds(400); g.banner(null, '🪨 Every pair of echo stones is singing', 'All six, all over the valley. The marks glow a little every night now. +◈400'); }
    else { const next = this.nearest(who[0]); if (next) setTimeout(() => g.toast(null, `🪨 ${n}/${IDS.length} echo stones. The mark points ${next.dir}: ${PAIRS[next.id].hint}`), 2500); }
  }
  nearest(p) {
    let best = null;
    for (const id of IDS) { if (this.D.sung[id] !== undefined) continue; const [[x, z]] = this.spots(id), d = Math.hypot(x - p.pos.x, z - p.pos.z); if (!best || d < best.d) best = { id, d, dir: DIRS[Math.round(((Math.atan2(x - p.pos.x, -(z - p.pos.z)) / (Math.PI * 2)) * 8 + 8)) % 8] }; }
    return best;
  }
  update(dt) {
    const g = this.game; if (!g.started) return;
    if (!this.ready) this.init();
    this.t += dt; const D = this.D, night = g.state.hour >= 19 || g.state.hour < 6;
    for (const id of IDS) {
      const A = this.pairs[id], sung = D.sung[id] !== undefined;
      // cheap distance gate: nobody within 60m, nothing to do but keep the glow steady
      const far = !g.players.some((p) => p && p.loc === 'world' && Math.hypot(p.pos.x - A.stones[0].x, p.pos.z - A.stones[0].z) < 60);
      if (far && A.flare <= 0) continue;
      let lit = 0;
      const who = [];
      for (const st of A.stones) { const here = this.on(st); if (here.length) { st.hum = HUM; for (const p of here) if (!who.includes(p)) who.push(p); } else st.hum = Math.max(0, st.hum - dt); if (st.hum > 0) lit++; }
      if (!sung && lit === 2 && who.length) this.sing(id, who.length > 1 ? who : [who[0]].concat(g.players.filter((q) => q && q !== who[0] && A.stones.some((s) => Math.hypot(q.pos.x - s.x, q.pos.z - s.z) < 3))));
      // first look: one note per pair
      if (!sung && !D.near[id]) { const p = g.players.find((q) => q && q.loc === 'world' && A.stones.some((s) => Math.hypot(q.pos.x - s.x, q.pos.z - s.z) < 18)); if (p) { D.near[id] = true; g.toast(null, `🪨 An old standing stone with a glowing mark. There's another just like it nearby. ${g.players.filter(Boolean).length > 1 ? 'Stand on one each.' : 'Stand by one, then run to the other.'}`); } }
      A.flare = Math.max(0, A.flare - dt);
      const want = A.flare > 0 ? 3 + Math.sin(this.t * 12) : sung ? (night ? 1.6 : 0.8) : lit ? 1.2 + Math.sin(this.t * 6) * 0.4 : 0.35;
      if (A.mat.emissiveIntensity !== undefined) A.mat.emissiveIntensity += (want - A.mat.emissiveIntensity) * Math.min(1, dt * 4);
      for (const st of A.stones) st.mark.rotation.z += dt * (st.hum > 0 || A.flare > 0 ? 2.5 : 0.3);
    }
  }
  rows(p) {
    const D = this.D, n = Object.keys(D.sung).length; if (!n && !Object.keys(D.near).length) return [];
    const next = p && this.nearest(p);
    return [{ label: `🪨 Echo stones · ${n}/${IDS.length} singing`, bar: n / IDS.length, sub: next ? `Nearest quiet pair: ${PAIRS[next.id].name}, ${Math.round(next.d)}m ${next.dir}. ${PAIRS[next.id].hint}` : 'All of them sing now.' }];
  }
}
