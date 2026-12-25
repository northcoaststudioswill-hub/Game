/**
 * How each of them takes her now: 'warm', 'plain', 'cold' or 'shut'. It comes out of the save every time: how her side
 * and theirs stand, what she did to them in particular, how well they know her, and whether she has done anything about it (BACK, in words.js).
 *
 * `shut` is said once, in one line, and then they turn away. It is never more than four people, never anybody the story or the post
 * can't do without today, never a child, and never somebody who would do anything for her.
 */
import { MEMBERS, SIDES, sideOf } from '../../sides/nodes.js';
import { GREET } from '../../sides/lines.js';
import { KEY_OF, KEYS } from '../../cast.js';
import { CLIPS } from '../../../animation/clips.js';
import { BACK } from './words.js';
import { flat } from './scene.js';

const CHILDREN = ['quill', 'tamsin', 'bastien', 'jory'];
/** What she did to somebody, and how they take it. (`shut` ones all have a way back in BACK.) */
const DID = {
  corra: (S) => (S.corraHome === 'none' ? 'shut' : S.slip3 === 'owned' ? null : null), perrin: (S) => (S.stamp === 'turned' ? 'shut' : null), fen: (S) => (S.ring === 'sold' ? 'shut' : null), nettle: (S) => (S.crumb === 'cut' ? 'shut' : null),
  ulric: (S) => (S.crumb === 'sold' ? 'shut' : S.ulric === 'left' ? 'cold' : null), marrow: (S) => (S.crumb === 'cut' ? 'cold' : null), quill: (S) => (S.feared === 'yes' ? 'cold' : null), vesna: (S) => (S.nightBy === 'key' ? 'cold' : null), casimir: (S) => (S.order === 'sold' ? 'cold' : null),
};
/** One line for whoever has none of their own in sides/lines.js. */
const SHUT = { perrin: 'I’ve nothing to sell you. Write that down. It’s never happened before.', any: 'No. …Not today, courier.' };
const COLD = 2;

export class Moods {
  constructor(folk) { this.folk = folk; this.G = folk.G; this.map = new Map(); this.key = ''; this.t = 0; }
  get S() { return this.G.campaign.S; }
  /** Asked for every frame by a good many; worked out once a second, and whenever the day or the sides change. */
  of(c) { return this.map.get(KEY_OF[c?.dna?.id]) || 'plain'; }
  update(dt) { if ((this.t -= dt) > 0) return; this.t = 1; this.sync(); }
  sync() {
    const G = this.G, C = G.campaign, S = this.S, M = this.map; M.clear(); if (G.day < 31 || !S.policy || S.out) return; const shut = [];
    for (const k of KEYS) {
      const c = C.c(k); if (!c || c.stopped) continue; const s = sideOf(k), n = s ? C.stand(s) : 0, sorry = this.backed(k), did = sorry ? null : DID[k]?.(S);
      let m = did === 'shut' || n <= -4 ? 'shut' : did === 'cold' || n <= -COLD ? 'cold' : (s && S.side === s && n >= 2) || c.trust >= 5 ? 'warm' : 'plain';
      if (did && m === 'warm') m = did;
      if (m === 'cold' && c.trust >= 7) m = 'plain'; if (m === 'shut') { if (c.trust >= 7 || CHILDREN.includes(k) || this.needed(k, c)) m = 'cold'; else shut.push([k, (did ? -10 : 0) + c.trust]); }
      if (m !== 'plain') M.set(k, m);
    }
    shut.sort((a, b) => a[1] - b[1]).slice(4).forEach(([k]) => M.set(k, 'cold')); // (four at most: whoever she wronged herself, then whoever knows her least)
  }
  /** Does the story, or what's in her bag for them to sign, want this person today? Then they talk to her, however little they like it. */
  needed(k, c) {
    const G = this.G, C = G.campaign, day = G.day; if (C.c(k) === undefined || this.S.danger[k] || G.questHolders?.().includes(c) || G.projects.menderC === c && G.projects.mender.stage < 2) return true;
    if (C.beats.some((b) => (C.open(b) || (b.day === day && !this.S.done[b.id] && !this.S.missed[b.id])) && (b.who && C.whoKey(b) === k || b.cast?.[k] || b.stage?.[k]))) return true;
    return G.strands.needs(c) || !!c.doing?.strand || !!c.busy || G.courier.parcelsFor(c).some((j) => j.sign || j.turn || j.quiet || j.piece) || C.lastHeld().includes(k) || C.lastHeld().some((f) => C.lastTo(f) === c);
  }
  /** Has she done something about it, for this person or for all of their side? */
  backed(k) { const M = this.folk.M.back || {}; return BACK.some((b) => b.k === k && M[b.id] !== undefined); }

  /* ------------------------------------------------------------ shut */

  /** Speaking to somebody who won't. True if that was all of it (no page). */
  refuse(c) {
    if (this.of(c) !== 'shut' || c.doing?.strand || this.needed(KEY_OF[c.dna.id], c)) return false; const G = this.G, k = KEY_OF[c.dna.id]; if (c._shutDay !== G.day) { c._shutDay = G.day; const line = GREET[k]?.shut || SHUT[k] || SHUT.any; this.folk.say(c, line, { low: true }); }
    this.turn(c); return true;
  }
  /** They've said it. There's no asking them again today. */
  away(c) { return c._shutDay === this.G.day && this.of(c) === 'shut' && !c.doing?.strand; }
  /** Somebody turns their back, and goes and does it somewhere else. */
  turn(c) {
    const G = this.G, P = G.player.pos, a = Math.atan2(c.pos.x - P.x, c.pos.z - P.z); c.eye = { at: c.pos.clone().set(c.pos.x + Math.sin(a) * 6, 1.5, c.pos.z + Math.cos(a) * 6), t: 5, w: 0.9 };
    if (!['idle', 'walk', 'social', 'station'].includes(c.state) || c.busy || G.world.roomAt(c.pos.x, c.pos.z)) return; const working = c.state === 'station' && c.act?.kind === 'stand';
    if (!working) for (const da of [0, 0.7, -0.7, 1.3, -1.3]) { const p = c.pos.clone(); p.x += Math.sin(a + da) * 3.6; p.z += Math.cos(a + da) * 3.6; if (!G.world.inWalkable(p.x, p.z, 0.4) || G.world.obstacles.some((o) => Math.hypot(o.x - p.x, o.z - p.z) < o.r + 0.4)) continue; G.life.start(c, { name: 'away', a: { say: 'looking at a lamp-post', trip: [] }, stops: [{ pos: p, yaw: yawAway(p, P), t: 9, over: CLIPS.folded ? 'folded' : null }] }); return; }
    c.body.yaw = a; if (working) c.body.overlay('folded', 0.4);
  }

  /* ------------------------------------------------------------ the ways back */

  /** Those there is a use for now: whose side has finished with her, or who she has wronged. */
  open() {
    const S = this.S, C = this.G.campaign, B = this.folk.M.back || {}; if (this.G.day < 31 || !S.policy || S.out || this.G.day >= 100) return [];
    return BACK.filter((b) => { const last = B[b.id]; if (b.k) { const c = C.c(b.k); return last === undefined && b.when(S) && c && !c.stopped; } return C.stand(b.side) <= -COLD && (last === undefined || this.G.day - last >= 5) && MEMBERS[b.side].some((k) => { const c = C.c(k); return c && !c.stopped; }); });
  }
  offer(offer, score) {
    if (this.folk.scene) return; const G = this.G; for (const b of (this.ways ||= this.open())) { const p = G.campaign.spot(b.at)?.pos; if (!p || (b.cost && G.player.energy < b.cost + 0.12) || G.still.at(p) > 0.4) continue; const s = score(p, 2); if (s > 0) offer(s + 0.3, { label: b.label, act: () => this.do(b, p) }); }
  }
  do(b, p) {
    const G = this.G, P = G.player; if (P.state !== 'free') return; P.moving = 0; if (flat(P.pos, p) > 0.3) P.body.yaw = Math.atan2(p.x - P.pos.x, p.z - P.pos.z); const t0 = G.life.t;
    G.life.ilse.perform(b.clip, b.secs, () => { if (G.life.t - t0 < b.secs * 0.55) return; const M = this.folk.M; (M.back ||= {})[b.id] = G.day; if (b.cost) P.energy = Math.max(0.1, P.energy - b.cost); if (b.side) G.campaign.stand(b.side, 2); else { const c = G.campaign.c(b.k); G.bond(c, 2, 'scene', true); } G.toast(b.note); this.ways = null; this.sync(); G.save(); });
  }
  /** In ordinary talk: what they thought of it, or from somebody else, what might be done about it. One a day. */
  tell(c) {
    const G = this.G, M = this.folk.M, k = KEY_OF[c.dna.id], T = (M.told ||= {}), s = sideOf(k), last = M.back || {}; if (G.day < 31 || this.S.out) return null;
    for (const b of BACK) if (last[b.id] !== undefined && !T[`${b.id}!`] && (b.k ? b.k === k : b.side === s)) { T[`${b.id}!`] = G.day; return b.they; }
    if (T.day === G.day || this.of(c) === 'cold' || this.of(c) === 'shut') return null;
    for (const b of this.open()) { if (b.k === k || (b.side && b.side === s) || (T[b.id] && G.day - T[b.id] < 8)) continue; if (b.k ? this.map.get(b.k) !== 'shut' && this.map.get(b.k) !== 'cold' : ![...this.map.keys()].some((q) => sideOf(q) === b.side)) continue; T[b.id] = T.day = G.day; return b.told; }
    return null;
  }
}
const yawAway = (p, P) => Math.atan2(p.x - P.x, p.z - P.z);
export { SIDES };
