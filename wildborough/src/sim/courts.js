// Racket courts at the community park: tennis and pickleball share one small engine.
// Talk to the coach (or the court sign) to start. You play the west side, facing east. Run to where the ball will
// land (a ring marks the spot), press Interact to swing when it's in reach, and steer the shot by moving sideways
// as you hit. A point ends when the ball bounces twice, lands out, or drops into the net. First to N wins.
// In co-op you can take the far side from each other, or play doubles together: a ladder of five resident pairs on each court,
// friendly at the bottom and properly good at the top. On your own, the coach is your partner. People come to watch.
import * as THREE from 'three';
import { createCharacter, holdProp } from '../gen/character.js';
import { createProp } from '../gen/props.js';
import { Animator } from '../anim/animator.js';
import { travellerLook } from './travellers.js';
import { M } from '../render/materials.js';
import { part, group, roundedBox, cyl, sphere, torus } from '../gen/geo.js';
import { clamp, dampAngle, fmtMoney } from '../core/util.js';
import { firstName } from '../core/names.js';
import { Crowd, free, keen, borrow, show, giveBack } from './crowd.js';

// the ladder: who, what they call themselves, how good they are (0 gentle, 1 ace) and what they say about it
export const LADDER = {
  tennis: [
    { who: ['agnes', 'bettina'], name: 'The Thermos Club', skill: 0.1, say: 'We stop for tea at three-all, dears.', lose: 'Lovely. Scone?' },
    { who: ['hollis', 'marlo'], name: 'Civic Duty', skill: 0.3, say: 'May the best team win. That\'s a promise.', lose: 'I demand a recount!' },
    { who: ['juno', 'sable'], name: 'Fern and Feather', skill: 0.5, say: 'Mind the ducks on the baseline.', lose: 'The ducks were with you today.' },
    { who: ['oona', 'teddy'], name: 'Grease and Gravy', skill: 0.7, say: 'I tightened my strings with a torque wrench.', lose: 'Right. I\'m rebuilding this racket.' },
    { who: ['dash', 'rosalind'], name: 'Match Point', skill: 0.95, say: 'Rosalind worked out the angles. I just hit them.', lose: 'Nobody beats us! ...Nobody else beats us.' },
  ],
  pickle: [
    { who: ['teddy', 'marlo'], name: 'Seconds, Please', skill: 0.1, say: 'Is it a sport? There was talk of pickles.', lose: 'Still no pickles.' },
    { who: ['ilse', 'hollis'], name: 'The Fine Print', skill: 0.3, say: 'I\'ve written a short speech in case we win.', lose: 'I shall read it anyway.' },
    { who: ['kit', 'agnes'], name: 'Two Generations', skill: 0.5, say: 'I\'m ten and she\'s... experienced!', lose: 'Rematch when I\'m eleven!' },
    { who: ['pim', 'juno'], name: 'Special Delivery', skill: 0.7, say: 'First class. Signed for.', lose: 'Return to sender!' },
    { who: ['bettina', 'oona'], name: 'The Rolling Pins', skill: 0.95, say: 'Forty years of kneading, dear. Feel that forearm.', lose: 'Well! I\'ll put you down for a free loaf.' },
  ],
};
const SIDES = [-1, 1];

export const COURT_TYPES = {
  tennis: { name: 'Tennis', emoji: '🎾', netH: 0.95, grav: 8.5, T: 1.6, reach: 2.6, points: 5, prop: 'racket', ballR: 0.14, ballColor: '#D8E84A', surface: 'terracotta', apron: 'fern', opp: 'Rafe', aiSpeed: 5.2, err: 0.07, pay: 50, bounce: 0.74, service: 6.4,
    look: { outfit: 'casual', primaryColor: 'white', secondaryColor: 'mint', hat: 'cap', hatColor: 'white', accessory: ['headband'] }, seed: 9101 },
  pickle: { name: 'Pickleball', emoji: '🏓', netH: 0.86, grav: 7.5, T: 1.3, reach: 2.3, points: 7, prop: 'paddle', ballR: 0.13, ballColor: '#F6C445', surface: 'sky', apron: 'pine', opp: 'Dot', aiSpeed: 4.0, err: 0.09, pay: 40, bounce: 0.6, service: 2.13,
    look: { outfit: 'casual', primaryColor: 'lilac', secondaryColor: 'butter', hat: 'sunhat', hatColor: 'butter', accessory: ['glasses'], animationPersonality: 'elderly' }, seed: 9202 },
};

// a woven net: knotted cord you can see through, closing up to a soft haze from far off
let netMat = null;
function netMaterial() {
  if (netMat) return netMat;
  netMat = new THREE.MeshStandardMaterial({ color: '#FAF6EE', transparent: true, opacity: 1, roughness: 0.9, depthWrite: false, side: THREE.DoubleSide });
  netMat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vNet;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvNet = position.zy;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vNet;').replace('#include <color_fragment>', `#include <color_fragment>
      { vec2 q = vNet / 0.075, w = fwidth(q), g = abs(fract(q) - 0.5); vec2 l = smoothstep(0.5 - 0.10 - w, 0.5 - 0.10 + w, g); float cord = max(l.x, l.y), far = smoothstep(0.25, 0.8, max(w.x, w.y)); diffuseColor.a = mix(cord * 0.92, 0.34, far); }`);
  };
  return netMat;
}

export class Court {
  constructor(game, id, site) {
    this.game = game; this.id = id; this.c = { ...COURT_TYPES[id], ...site }; this.match = null;
    const c = this.c, W = game.world, h = W.height(c.x, c.z);
    this.y0 = h + 0.1;
    const root = this.root = group(game.scene, { p: [c.x, h, c.z], name: 'court_' + id });
    // apron + playing surface + lines
    part(root, roundedBox(c.L * 2 + 6.5, 0.14, c.W * 2 + 6.5, 0.06), M('court', c.apron === 'pine' ? '#5C8A66' : '#6F9A64'), { p: [0, 0.0, 0], cast: false });
    part(root, roundedBox(c.L * 2, 0.04, c.W * 2, 0.01), M('court', c.surface), { p: [0, 0.075, 0], cast: false });
    const line = (x, z, lx, lz) => part(root, roundedBox(lx, 0.012, lz, 0.004), M('porcelain', 'white'), { p: [x, 0.1, z], cast: false });
    for (const s of [-1, 1]) { line(s * c.L, 0, 0.09, c.W * 2 + 0.09); line(0, s * c.W, c.L * 2, 0.09); line(s * c.service, 0, 0.07, c.W * 2); }
    if (id === 'tennis') line(0, 0, c.service * 2, 0.07);
    else { for (const s of [-1, 1]) line(s * (c.service + (c.L - c.service) / 2), 0, c.L - c.service, 0.07); part(root, roundedBox(c.service * 2, 0.042, c.W * 2, 0.01), M('court', 'mint'), { p: [0, 0.077, 0], cast: false }); for (const s of [-1, 1]) line(s * c.service, 0, 0.07, c.W * 2); }
    // net
    for (const s of [-1, 1]) part(root, cyl(0.06, 0.07, c.netH + 0.25, 10), M('enamel', 'midnight'), { p: [0, (c.netH + 0.25) / 2 + 0.08, s * (c.W + 0.55)] });
    const netM = netMaterial();
    part(root, roundedBox(0.035, c.netH - 0.02, 0.12, 0.01), M('porcelain', 'white'), { p: [0, 0.08 + c.netH / 2, 0], cast: false }); // centre strap
    for (const s of [-1, 1]) { part(root, sphere(0.085, 12, 8), M('brass'), { p: [0, c.netH + 0.34, s * (c.W + 0.55)], cast: false }); part(root, cyl(0.13, 0.15, 0.06, 14), M('brass'), { p: [0, 0.1, s * (c.W + 0.55)], cast: false }); }
    const net = new THREE.Mesh(roundedBox(0.03, c.netH - 0.1, c.W * 2 + 1.1, 0.01), netM); net.position.set(0, 0.08 + (c.netH - 0.1) / 2, 0); root.add(net);
    part(root, roundedBox(0.06, 0.07, c.W * 2 + 1.1, 0.02), M('porcelain', 'white'), { p: [0, 0.08 + c.netH - 0.03, 0], cast: false });
    // the court is a floor of its own: without this everyone stood ankle-deep in it
    W.col.add({ type: 'box', x: c.x, z: c.z, hx: c.L + 3.2, hz: c.W + 3.2, y0: h - 1, y1: h + 0.07, walkable: true, ghost: true }); W.col.add({ type: 'box', x: c.x, z: c.z, hx: c.L, hz: c.W, y0: h - 1, y1: h + 0.097, walkable: true, ghost: true });
    W.col.add({ type: 'box', x: c.x, z: c.z, hx: 0.08, hz: c.W + 0.6, y0: h - 1, y1: h + c.netH + 0.1 });
    // sign on the west side
    const sign = group(root, { p: [-c.L - 2.3, 0, -c.W - 1.4] });
    part(sign, cyl(0.05, 0.06, 1.5, 8), M('enamel', 'midnight'), { p: [0, 0.75, 0] });
    part(sign, roundedBox(0.9, 0.6, 0.06, 0.08), M('enamel', c.surface), { p: [0, 1.6, 0], r: [0, Math.PI / 2, 0] });
    part(sign, sphere(0.13, 12, 10), M('ceramic', c.ballColor), { p: [0.04, 1.6, 0] });
    this.signPos = { x: c.x - c.L - 2.3, y: h, z: c.z - c.W - 1.4 };
    W.col.add({ type: 'circle', x: this.signPos.x, z: this.signPos.z, r: 0.2, y0: h - 1, y1: h + 2 });
    // ball, shadow, landing ring
    this.ballM = part(game.scene, sphere(c.ballR, 14, 10), M('ceramic', c.ballColor, 'ball'), {}); this.ballM.visible = false;
    this.shadow = new THREE.Mesh(cyl(c.ballR * 1.3, c.ballR * 1.3, 0.01, 14), new THREE.MeshBasicMaterial({ color: '#1C2230', transparent: true, opacity: 0.35, depthWrite: false })); this.shadow.visible = false; game.scene.add(this.shadow);
    this.ring = new THREE.Mesh(torus(0.55, 0.045, 6, 28), new THREE.MeshBasicMaterial({ color: '#FFF3B0', transparent: true, opacity: 0.9, depthWrite: false })); this.ring.rotation.x = Math.PI / 2; this.ring.visible = false; game.scene.add(this.ring);
    this.ball = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, live: false, held: false, last: 0, bounces: 0, dead: 0 };
    // the coach
    const look = { ...travellerLook(c.seed).look, ...c.look, name: c.opp };
    const ch = createCharacter(look); game.scene.add(ch.root); holdProp(ch, createProp(c.prop, {}), 'R');
    this.npc = { ch, anim: new Animator(ch), pos: new THREE.Vector3(c.x + c.L - 0.9, h + 0.1, c.z), yaw: -Math.PI / 2, speed: 0, cd: 0, quirkT: 6 };
    const label = (p) => (this.match ? (this.human(-1) === p || this.human(1) === p ? null : `${c.name}: match in progress`) : `${c.emoji} Play ${c.name.toLowerCase()} with ${c.opp}`);
    game.interactions.add({ id: 'court_' + id, pos: this.signPos, r: 2.4, prio: 0.4, label, act: (p) => this.menu(p) });
    game.interactions.add({ id: 'courtnpc_' + id, pos: () => this.npc.pos, r: 2.6, prio: 0.4, label, act: (p) => this.menu(p) });
    for (const slot of [0, 1]) game.interactions.add({ id: `swing_${id}_${slot}`, pos: () => { const k = this.member(slot); return k ? k.p.pos : null; }, r: 3, prio: 4,
      label: (p) => { const m = this.match, k = this.member(slot); if (!k || k.p !== p) return null; return m.state === 'serve' ? (m.srv === k ? 'Serve' : null) : m.state === 'rally' ? 'Swing' : null; }, act: (p) => this.swing(p) });
  }
  get data() { const st = this.game.state; const d = st.park || (st.park = {}); d.wins = d.wins || {}; d.played = d.played || {}; d.paid = d.paid || {}; d.rung = d.rung || {}; return d; }
  /** Who's playing: every member of both teams. People have p; residents and the coach have ch, anim and a place of their own. */
  all() { return this.match ? [...this.match.team[-1], ...this.match.team[1]] : []; }
  member(slot) { return this.all().find((k) => k.p && k.p.slot === slot) || null; }
  human(s) { return this.match ? this.match.h[s] || null : null; }
  nameOf(s) { const m = this.match; if (!m) return this.c.opp; return m.names[s]; }

  menu(p) {
    const g = this.game, c = this.c; if (this.match) return;
    const q = g.partnerOf && g.partnerOf(p), ok = (o) => o && o.loc === 'world' && o.mode === 'foot' && !o.dialog && !o.menuOpen && !o.court && !(g.park && g.park.golf && g.park.golf.rounds[o.slot]) && !o.fishing && !o.carry && !o.benchAt && !o.photo && Math.hypot(o.pos.x - c.x, o.pos.z - c.z) < 40, near = ok(q);
    const d = this.data, w = d.wins[this.id] || 0, L = LADDER[this.id], rung = Math.min(d.rung[this.id] || 0, L.length), T = L[Math.min(rung, L.length - 1)], who = T.who.map((id) => g.npcs.byId[id]), here = who.every((n) => n && free(g, n)), team = () => { const o = g.partnerOf && g.partnerOf(p); return ok(o) ? [p, o] : [p]; };
    const opts = [{ label: `🪜 ${rung >= L.length ? 'Defend the top' : `Ladder ${rung + 1}/${L.length}`} · ${T.name}`, hint: here ? `Doubles: ${near ? `you and ${q.name}` : `you and ${c.opp}`} against ${who.map((n) => firstName(n.def)).join(' and ')}. Win for ${fmtMoney(this.pay(rung))}.` : `${who.map((n) => firstName(n.def)).join(' and ')} can't both make it just now. Try later.`, disabled: !here, fn: () => { g.dialogue.close(p); this.ladder(team(), Math.min(rung, L.length - 1)); } }];
    const al = g.state.invites && g.state.invites.along; if (al && al.kind === 'match' && al.court === this.id && al.day === g.state.day) { const D2 = L[al.rung], w2 = D2.who.map((id) => g.npcs.byId[id]); if ((D2 !== T || !here) && w2.every((n) => keen(g, n))) opts.unshift({ label: `🎾 ${D2.name} asked you to play`, hint: `Doubles against ${w2.map((n) => firstName(n.def)).join(' and ')}.`, fn: () => { g.dialogue.close(p); this.ladder(team(), al.rung, true); } }); }
    opts.push({ label: `${c.emoji} Play ${c.opp} · first to ${c.points}`, hint: `Win for ${fmtMoney(d.paid[this.id] === g.state.day ? Math.round(c.pay * 0.3) : c.pay)}.`, fn: () => { g.dialogue.close(p); this.start(p, null); } });
    if (near) opts.push({ label: `🤝 Play against ${q.name}`, hint: 'Your partner takes the far side.', fn: () => { g.dialogue.close(p); this.start(p, q); } });
    opts.push({ label: 'Not now', fn: () => g.dialogue.close(p) });
    p.dialog = { kind: 'shop', title: c.opp, sub: `${c.name} · ${w} win${w === 1 ? '' : 's'}${rung >= L.length ? ' · champions' : ''}`, sel: 0, options: opts,
      text: `${this.id === 'tennis' ? '"Fancy a set? I\'ll go easy. Mostly."' : '"Pickleball, dear? It\'s tennis with better manners."'}\nRun to the glowing ring where the ball will land and press Interact to swing. Move sideways as you hit to steer the shot. Two bounces, out, or into the net loses the point. Walk off the court to stop.` };
  }
  pay(rung) { const L = LADDER[this.id].length, k = 'ladder_' + this.id; return Math.round((this.c.pay + 20 * Math.min(rung, L)) * (rung >= L ? 0.7 : 1) * (this.data.paid[k] === this.game.state.day && rung >= L ? 0.3 : 1) / 5) * 5; }
  coach(s, lane) { return { npc: this.npc, ch: this.npc.ch, anim: this.npc.anim, pos: this.npc.pos, name: this.c.opp, s, lane, skill: 0.5, cd: 0, speed: 0, yaw: s > 0 ? -Math.PI / 2 : Math.PI / 2 }; }
  start(p, q) { this.begin([{ p }], [q ? { p: q } : this.coach(1, 0)], { kind: q ? 'friendly' : 'coach' }); }
  /** Doubles up the ladder: whoever's playing (and the coach, if that's one of you) against a pair of residents. */
  ladder(ps, rung, asked) {
    const g = this.game, T = LADDER[this.id][rung], who = T.who.map((id) => g.npcs.byId[id]); if (this.match || !who.every((n) => n && (asked ? keen(g, n) : free(g, n)))) return false;
    const pair = who.map((n, i) => { borrow(g, n); holdProp(n.ch, createProp(this.c.prop, {})); return { n, ch: n.ch, anim: n.anim, pos: n.pos, name: firstName(n.def), s: 1, lane: i ? 1 : -1, skill: T.skill, cd: 0, speed: 0, yaw: -Math.PI / 2 }; });
    this.begin(ps.length > 1 ? [{ p: ps[0] }, { p: ps[1] }] : [{ p: ps[0] }, { ...this.coach(-1, 1), skill: 0.75 }], pair, { kind: 'ladder', rung, T }); if (g.reactions) g.reactions.say(who[0], T.say, 3.6); return true;
  }
  begin(A, B, info) {
    const g = this.game, c = this.c, m = this.match = { ...info, team: { [-1]: A, [1]: B }, h: {}, score: { [-1]: 0, [1]: 0 }, server: -1, serves: { [-1]: 0, [1]: 0 }, srv: null, state: 'serve', t: 0, rally: 0, land: null, to: c.points, names: {} };
    for (const s of SIDES) {
      const T = m.team[s]; T.forEach((k, i) => {
        k.s = s; if (k.lane === undefined) k.lane = T.length > 1 ? (i ? 1 : -1) : 0; k.cd = 0; const z = c.z + k.lane * c.W * 0.5, x = c.x + s * (c.L - 0.6);
        if (k.p) { const pl = k.p; k.name = pl.name; k.pos = pl.pos; if (g.emotes) g.emotes.stop(pl); if (pl.court && pl.court !== this) pl.court.end('left'); pl.teleport(x, this.y0, z, 'world', -s * Math.PI / 2); pl.sportProp = c.prop; pl.court = this; }
        else k.pos.set(x, this.y0, z);
      });
      m.h[s] = (T.find((k) => k.p) || {}).p || null; m.names[s] = info.kind === 'ladder' ? (s > 0 ? info.T.name : T.map((k) => k.name).join(' & ')) : T[0].name;
    }
    m.srv = A[0]; if (!this.all().some((k) => k.npc)) this.npc.pos.set(c.x + c.L + 2.4, this.y0, c.z - c.W - 1.6); // the coach watches from the corner
    this.ball.held = true; this.ball.live = false; this.ballM.visible = true;
    const spots = []; for (const x of [-0.18, 0.22, -0.55, 0.6, 0.0, -0.36, 0.42]) for (const s of [1, -1]) spots.push({ x: c.x + x * c.L, z: c.z + s * (c.W + 4.1 + (Math.abs(x * 50) % 2) * 0.35) }); // along both sides, behind the run-off
    this.crowd = new Crowd(g, spots, () => ({ x: this.ball.x, z: this.ball.z, hot: false }), info.kind === 'ladder' ? 4 + Math.round(info.rung * 0.8) : 3);
    g.audio.sfx('chime'); for (const k of this.all()) if (k.p) g.banner(k.p, `${c.emoji} ${info.kind === 'ladder' ? info.T.name : c.name}`, `${m.names[-1]} vs ${info.kind === 'ladder' ? B.map((o) => o.name).join(' & ') : m.names[1]} · first to ${m.to}.${m.srv === k ? ' You serve – press [act].' : ''} Walk off the court to stop.`);
  }
  end(why) {
    const m = this.match; if (!m) return; const g = this.game, c = this.c, who = this.all(); this.match = null; let i = 0;
    for (const k of who) { if (k.p) { k.p.sportProp = null; k.p.court = null; if (why === 'left') g.toast(k.p, `${c.emoji} Match abandoned.`); } else if (k.n) giveBack(g, k.n, c.x + c.L * 0.4 + 1.6 * i++, c.z + c.W + 4.4); }
    if (this.crowd) { if (why === 'done') this.crowd.all(); const w = this.crowd; this.crowd = null; if (why === 'done') this.leaving = { w, t: 2.5 }; else w.release(); }
    this.ball.live = false; this.ball.held = false; this.ballM.visible = false; this.shadow.visible = false; this.ring.visible = false;
    this.npc.pos.set(c.x + c.L - 0.9, this.y0, c.z);
  }

  // ------------------------------------------------------------------ shots
  launch(s, from, tx, tz, T) {
    const b = this.ball, c = this.c, floor = this.y0 + c.ballR;
    b.x = from.x; b.y = Math.max(from.y, floor + 0.35); b.z = from.z;
    for (let k = 0; k < 8; k++) { // loft the shot until it clears the net (deliberate faults pass T < 0)
      const t = Math.abs(T); b.vx = (tx - b.x) / t; b.vz = (tz - b.z) / t; b.vy = (floor - b.y + 0.5 * c.grav * t * t) / t;
      if (T < 0) break;
      const tn = (c.x - b.x) / (b.vx || 1e-6); if (tn <= 0 || tn >= t) break;
      const yn = b.y + b.vy * tn - 0.5 * c.grav * tn * tn; if (yn > this.y0 + c.netH + 0.3) break;
      T += 0.14;
    }
    b.live = true; b.held = false; b.last = s; b.bounces = 0; b.dead = 0;
    this.match.land = { x: tx, z: tz }; this.match.rally++;
    this.game.audio.sfx('tick', new THREE.Vector3(b.x, b.y, b.z));
  }
  /** The far side's emptiest bit: away from whoever's nearest the net side they're playing to. */
  gap(s, bold = 1) { const c = this.c, T = this.match.team[-s], z = T.length > 1 ? (T[0].pos.z + T[1].pos.z) / 2 : T[0].pos.z; if (T.length > 1 && Math.abs(T[0].pos.z - T[1].pos.z) > c.W * 1.1) return (Math.random() - 0.5) * 0.5 * bold; return (z > c.z ? -1 : 1) * bold; }
  serve(k) {
    const m = this.match, c = this.c, s = k.s; m.state = 'rally'; m.rally = 0; k.anim ? k.anim.play('attack', 0.45) : k.p.anim.play('attack', 0.45);
    const aim = k.p && Math.abs(k.p.vel.z) > 0.8 ? clamp(k.p.vel.z / 3.2, -1, 1) : (Math.random() - 0.5) * 1.4; this.launch(s, { x: k.pos.x + s * -0.3, y: k.pos.y + 1.9, z: k.pos.z }, c.x - s * c.L * (0.45 + Math.random() * 0.3), c.z + aim * c.W * 0.6, c.T * 1.06);
  }
  swing(p) {
    const m = this.match, c = this.c, b = this.ball, k = m && this.member(p.slot); if (!k || k.cd > 0) return; const s = k.s;
    if (m.state === 'serve') { if (m.srv === k) { k.cd = 0.4; this.serve(k); } return; }
    k.cd = 0.4; p.anim.play('attack', 0.45);
    const aimIn = clamp(p.vel.z / 3.2, -1, 1), aim = Math.abs(aimIn) > 0.25 ? aimIn : this.gap(s) * (0.3 + Math.random() * 0.4);
    if (m.state !== 'rally' || !b.live || b.last === s) return;
    const d = Math.hypot(b.x - p.pos.x, b.z - p.pos.z), hgt = b.y - this.y0;
    if (d > c.reach || hgt > 3.1) return; // a swing and a miss
    const q = 1 - d / c.reach, e = (1 - q) * (1 - q) * 1.7;
    const tx = c.x - s * c.L * (0.5 + Math.random() * 0.36) - s * (Math.random() - 0.3) * e, tz = c.z + aim * c.W * 0.82 + (Math.random() - 0.5) * 2 * e;
    this.launch(s, b, tx, tz, c.T * (0.92 + Math.random() * 0.14 + (1 - q) * 0.15));
    this.game.input && this.game.input.rumble && this.game.input.rumble(p.source, 0.3, 60);
  }
  aiHit(k) {
    const m = this.match, c = this.c, b = this.ball, s = k.s;
    k.cd = 0.5; k.anim.play('attack', 0.45);
    const lead = m.score[s] - m.score[-s], easy = s > 0 ? clamp(lead, -2, 4) * 0.045 : 0; // ahead, they relax; behind, they buckle down
    const pErr = clamp((m.kind === 'ladder' ? c.err * (2.9 - 2.6 * k.skill) : c.err) + (m.kind === 'ladder' ? 0.021 - 0.015 * k.skill : 0.02) * m.rally + easy, 0.015, 0.5);
    if (Math.random() < pErr) {
      if (Math.random() < 0.5) this.launch(s, b, c.x + s * (0.5 + Math.random()), b.z + (Math.random() - 0.5), -0.7); // into the net
      else this.launch(s, b, c.x - s * (c.L + 1 + Math.random() * 2), c.z + (Math.random() - 0.5) * c.W * 2.6, c.T); // long or wide
      return;
    }
    const bold = 0.35 + 0.6 * k.skill, aim = Math.random() < 0.35 + 0.5 * k.skill ? this.gap(s) * bold : (Math.random() - 0.5) * 1.3;
    this.launch(s, b, c.x - s * c.L * (0.45 + Math.random() * 0.4), c.z + aim * c.W * 0.85, c.T * (m.kind === 'ladder' ? 1.16 - 0.24 * k.skill + Math.random() * 0.1 : 0.98 + Math.random() * 0.14));
  }
  point(winner, why) {
    const g = this.game, m = this.match, c = this.c; if (!m || m.state === 'point') return;
    m.score[winner]++; m.state = 'point'; m.t = 0; this.ball.live = false; this.ball.dead = 1; this.ring.visible = false;
    const long = m.rally > 6; for (const k of this.all()) { const pl = k.p, s = k.s; if (!pl) { if (s === winner && Math.random() < 0.7) k.anim.play('celebrate', 1.2); continue; } g.toast(pl, `${s === winner ? '✅' : '❌'} ${why} · ${this.nameOf(-1)} ${m.score[-1]} – ${m.score[1]} ${this.nameOf(1)}`); if (s === winner) { pl.ch.face.expression = 'happy'; pl.exprT = 1.5; } }
    if (this.crowd) for (const w of this.crowd.list) if (Math.random() < (long ? 0.95 : 0.4)) this.crowd.cheer(w.n); if (long) for (const k of this.all()) if (k.p) g.toast(k.p, `👏 What a rally! ${m.rally} shots.`);
    g.audio.sfx(m.h[winner] ? 'pickup' : 'tick');
  }
  finish() {
    const g = this.game, m = this.match, c = this.c, d = this.data, winner = m.score[-1] > m.score[1] ? -1 : 1, lad = m.kind === 'ladder', L = LADDER[this.id], people = this.all().filter((k) => k.p);
    d.played[this.id] = (d.played[this.id] || 0) + 1; let extra = '', up = false;
    if (winner < 0 && m.kind !== 'friendly') {
      const rung = d.rung[this.id] || 0, key = lad ? 'ladder_' + this.id : this.id, pay = lad ? this.pay(rung >= L.length ? rung : Math.min(m.rung, rung)) : d.paid[key] === g.state.day ? Math.round(c.pay * 0.3) : c.pay;
      d.paid[key] = g.state.day; d.wins[this.id] = (d.wins[this.id] || 0) + 1; g.state.funds += pay; extra = ` · +${fmtMoney(pay)}`; if (lad && m.rung === rung) { d.rung[this.id] = rung + 1; up = true; }
    }
    for (const k of people) {
      const won = k.s === winner; if (won) k.p.anim.play('celebrate', 1.8); const next = up && L[m.rung + 1];
      g.banner(k.p, `${c.emoji} ${won ? (up && !next ? 'Champions!' : 'You win!') : `${this.nameOf(winner)} win${lad ? '' : 's'}`}`, `${m.score[-1]} – ${m.score[1]}${extra}${won ? (next ? ` · Next: ${next.name}` : up ? ' · Top of the ladder!' : '') : ' · Good game. Rematch any time.'}`);
      if (lad) for (const o of m.team[1]) g.npcs.befriend(o.n.id, k.p.slot, 0.6);
    }
    if (lad) { const o = m.team[1][0].n; if (winner < 0) { g.npcs.remember(o.id, `${people.map((k) => k.p.name).join(' and ')} beat us at ${c.name.toLowerCase()}`, { w: 2 }); if (g.reactions) g.reactions.say(o, m.T.lose, 3.4); } else for (const k of m.team[1]) k.anim.play('celebrate', 1.6); if (people.length > 1 && g.together) g.together.grow(20); }
    g.audio.sfx(people.some((k) => k.s === winner) ? (up ? 'fanfare' : 'discover') : 'chime');
    g.log && g.log(`${c.name}: ${this.nameOf(-1)} ${m.score[-1]} – ${m.score[1]} ${this.nameOf(1)}.`);
    if (g.cozy) g.cozy.tick('match');
    g.bus.emit('matchPlayed', { id: this.id, winner: m.h[winner] || null, name: c.name, ids: lad ? m.T.who : null, slots: people.map((k) => k.p.slot), won: winner < 0 });
    this.end('done');
  }

  // ------------------------------------------------------------------ per frame
  update(dt) {
    const g = this.game, c = this.c, n = this.npc, m = this.match, b = this.ball;
    let near = false; for (const p of g.players) if (p && p.loc === 'world' && Math.hypot(p.pos.x - c.x, p.pos.z - c.z) < 90) near = true;
    n.ch.root.visible = near; if (this.leaving && (this.leaving.t -= dt) < 0) { this.leaving.w.release(); this.leaving = null; } if (this.crowd) this.crowd.update(dt); if (!near && !m) return;
    if (m) {
      m.t += dt; for (const k of this.all()) k.cd = Math.max(0, k.cd - dt);
      // players who wander off end the match
      for (const { p: pl } of this.all()) { if (pl && (!g.players.includes(pl) || pl.loc !== 'world' || pl.mode !== 'foot' || Math.abs(pl.pos.x - c.x) > c.L + 5 || Math.abs(pl.pos.z - c.z) > c.W + 5)) { this.end('left'); return; } }
      if (m.state === 'serve') {
        const sp = m.srv.pos; b.held = true; b.x = sp.x - m.server * -0.35; b.y = sp.y + 1.25; b.z = sp.z + 0.3;
        if (!m.srv.p && m.t > 1.4) this.serve(m.srv);
      } else if (m.state === 'point') {
        if (m.t > 1.7) {
          if (m.score[-1] >= m.to || m.score[1] >= m.to) { this.finish(); return; }
          m.serves[m.server]++; m.server = -m.server; const T = m.team[m.server]; m.srv = T[m.serves[m.server] % T.length]; m.state = 'serve'; m.t = 0; b.held = true; b.dead = 0;
          if (m.srv.p) g.toast(m.srv.p, 'Your serve.');
        }
      }
      for (const k of this.all()) if (!k.p) this.play(k, dt);
      // ball flight
      const floor = this.y0 + c.ballR;
      if (b.live || b.dead) {
        const px = b.x;
        b.vy -= c.grav * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
        if (b.live && (px - c.x) * (b.x - c.x) <= 0 && Math.abs(b.z - c.z) < c.W + 0.6 && b.y - c.ballR < this.y0 + c.netH) { b.x = px; b.vx *= -0.15; b.vz *= 0.3; this.point(-b.last, 'Into the net'); }
        if (b.y <= floor && b.vy < 0) {
          b.y = floor; const sb = b.x > c.x ? 1 : -1, inside = Math.abs(b.x - c.x) <= c.L + 0.2 && Math.abs(b.z - c.z) <= c.W + 0.2;
          b.vy = -b.vy * c.bounce; b.vx *= 0.72; b.vz *= 0.72; if (Math.abs(b.vy) < 0.6) { b.vy = 0; b.vx *= 0.9; b.vz *= 0.9; }
          if (b.live) {
            if (b.bounces === 0) { if (sb === -b.last && inside) { b.bounces = 1; this.ring.visible = false; g.audio.sfx('tick', new THREE.Vector3(b.x, b.y, b.z)); } else this.point(-b.last, sb === b.last ? 'Didn\'t clear the net' : 'Out'); }
            else this.point(b.last, 'Two bounces');
          }
        }
        if (b.live && (Math.abs(b.x - c.x) > c.L + 14 || Math.abs(b.z - c.z) > c.W + 14)) this.point(b.bounces ? b.last : -b.last, b.bounces ? 'Past you' : 'Out');
      }
      this.ballM.position.set(b.x, b.y, b.z); this.ballM.visible = true;
      this.shadow.visible = !b.held; this.shadow.position.set(b.x, this.y0 + 0.02, b.z);
      const recv = b.live && b.bounces === 0 ? m.team[-b.last].some((k) => k.p) : null;
      this.ring.visible = !!recv && !!m.land; if (this.ring.visible) { this.ring.position.set(m.land.x, this.y0 + 0.04, m.land.z); const k = 1 + Math.sin(performance.now() / 110) * 0.08; this.ring.scale.set(k, k, 1); }
    } else {
      // idle coach: faces whoever comes near, fidgets now and then
      let best = null, bd = 9; for (const p of g.players) if (p && p.loc === 'world') { const d = Math.hypot(p.pos.x - n.pos.x, p.pos.z - n.pos.z); if (d < bd) { bd = d; best = p; } }
      n.yaw = dampAngle(n.yaw, best ? Math.atan2(best.pos.x - n.pos.x, best.pos.z - n.pos.z) : -Math.PI / 2, 4, dt);
      n.quirkT -= dt; if (n.quirkT < 0) { n.quirkT = 6 + Math.random() * 8; n.anim.play(Math.random() < 0.5 ? 'stretch' : 'attack', Math.random() < 0.5 ? 2 : 0.5); }
    }
    if (m && this.all().some((k) => k.npc)) return; // (he's playing: see play)
    n.anim.update(dt, { state: 'loco', speed: 0, grounded: true });
    n.ch.root.position.copy(n.pos); n.ch.root.rotation.y = n.yaw;
  }
  /** A resident (or the coach) on court: cover your half, go for what's yours, and leave your partner theirs. */
  play(k, dt) {
    const g = this.game, c = this.c, m = this.match, b = this.ball, s = k.s, T = m.team[s], pairUp = T.length > 1, home = { x: c.x + s * c.L * (m.srv === k && m.state === 'serve' ? 0.94 : pairUp && k.lane > 0 ? 0.6 : 0.74), z: c.z + k.lane * c.W * 0.5 }; let tx = home.x, tz = home.z, busy = false;
    if (m.state === 'rally' && b.live && b.last !== s && m.land) {
      const hv = Math.hypot(b.vx, b.vz) || 1, lx = clamp(m.land.x + b.vx / hv * 1.5, Math.min(c.x + s * 0.8, c.x + s * (c.L + 2.5)), Math.max(c.x + s * 0.8, c.x + s * (c.L + 2.5))), lz = clamp(m.land.z + b.vz / hv * 1.5, c.z - c.W - 1.5, c.z + c.W + 1.5), o = T.find((q) => q !== k);
      // whose is it? The half it lands in, unless your partner's a person: then only what they can't reach
      const mine = !o || (m.land.z - c.z) * k.lane > 0 || (o.p && b.bounces >= 1 && Math.hypot(o.pos.x - b.x, o.pos.z - b.z) > 4); if (mine) { tx = lx; tz = lz; busy = true; }
      const d = Math.hypot(b.x - k.pos.x, b.z - k.pos.z); if (mine && k.cd <= 0 && d < 1.9 + 0.5 * k.skill && b.y - this.y0 < 2.4 && (b.bounces >= 1 || (b.vy < 0 && b.y - this.y0 < 1.6))) this.aiHit(k);
      if (!this.match) return;
    }
    const lead = m.score[s] - m.score[-s], spd = (m.kind === 'ladder' ? c.aiSpeed * (pairUp ? 0.5 + 0.5 * k.skill : 1) : c.aiSpeed) * (s < 0 ? 1.1 : lead >= 2 ? 0.8 : lead <= -2 ? 1.12 : 1), dx = tx - k.pos.x, dz = tz - k.pos.z, d = Math.hypot(dx, dz), go = d > 0.25;
    if (go) { const st = Math.min(d, (busy ? spd : spd * 0.75) * dt); k.pos.x += dx / d * st; k.pos.z += dz / d * st; } k.pos.y = this.y0;
    k.yaw = dampAngle(k.yaw, go && d > 1.2 ? Math.atan2(dx, dz) : b.live || b.held ? Math.atan2(b.x - k.pos.x, b.z - k.pos.z) : -s * Math.PI / 2, 9, dt); if (k.npc) k.npc.yaw = k.yaw;
    if (k.n) { show(k.n); k.n.yaw = k.yaw; if (k.n.exprT !== undefined) { k.n.exprT -= dt; if (k.n.exprT < 0) { k.n.ch.face.expression = 'neutral'; k.n.exprT = undefined; } } }
    k.anim.update(dt, { state: 'loco', speed: go ? (busy ? spd : spd * 0.75) : 0, grounded: true }); k.ch.root.position.copy(k.pos); k.ch.root.rotation.set(0, k.yaw, 0);
  }
  hud(p) {
    const m = this.match, c = this.c; if (!m || p.court !== this) return ''; const k = this.member(p.slot); if (!k) return ''; const one = p.viewShared && this.all().filter((o) => o.p).length > 1; if (one && p.slot) return ''; // one screen between you: one scoreboard
    const recv = m.state === 'rally' && this.ball.last !== k.s, mate = m.team[k.s].find((o) => o !== k), theirs = recv && mate && m.land && (m.land.z - c.z) * k.lane < 0;
    const whose = () => { const T = m.team[-this.ball.last], o = T.length > 1 && m.land ? T.find((q) => (m.land.z - c.z) * q.lane >= 0) || T[0] : T[0]; return `${o.name}'s ball`; };
    const tip = one ? (m.state === 'serve' ? `${m.srv.name} to serve` : m.state === 'rally' ? whose() : '…') : m.state === 'serve' ? (m.srv === k ? 'Your serve – press Interact' : `${m.srv.name} to serve`) : m.state === 'rally' ? (theirs ? `${mate.name}'s ball` : 'Run to the ring · Interact to swing · move sideways to aim') : '…';
    return `<div class="dn-top"><b>${c.emoji} ${m.kind === 'ladder' ? `Ladder ${m.rung + 1}/${LADDER[this.id].length}` : c.name}</b><span>${this.nameOf(-1)} ${m.score[-1]} – ${m.score[1]} ${this.nameOf(1)}</span><span>first to ${m.to}</span></div><div class="dn-row"><span class="dn-tk dim">${tip}</span></div>`;
  }
}
