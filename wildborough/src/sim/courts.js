// Racket courts at the community park: tennis and pickleball share one small engine.
// Talk to the coach (or the court sign) to start. You play the west side, facing east. Run to where the ball will
// land (a ring marks the spot), press Interact to swing when it's in reach, and steer the shot by moving sideways
// as you hit. A point ends when the ball bounces twice, lands out, or drops into the net. First to N wins.
// In co-op the second player can take the far side instead of the coach.
import * as THREE from 'three';
import { createCharacter, holdProp } from '../gen/character.js';
import { createProp } from '../gen/props.js';
import { Animator } from '../anim/animator.js';
import { travellerLook } from './travellers.js';
import { M } from '../render/materials.js';
import { part, group, roundedBox, cyl, sphere, torus } from '../gen/geo.js';
import { clamp, dampAngle, fmtMoney } from '../core/util.js';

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
    for (const s of [-1, 1]) game.interactions.add({ id: `swing_${id}_${s}`, pos: () => { const hmn = this.human(s); return hmn ? hmn.pos : null; }, r: 3, prio: 4,
      label: (p) => { const m = this.match; if (!m || this.human(s) !== p) return null; return m.state === 'serve' ? (m.server === s ? 'Serve' : null) : m.state === 'rally' ? 'Swing' : null; }, act: (p) => this.swing(p, s) });
  }
  get data() { const st = this.game.state; const d = st.park || (st.park = {}); d.wins = d.wins || {}; d.played = d.played || {}; d.paid = d.paid || {}; return d; }
  human(s) { return this.match ? this.match.h[s] || null : null; }
  nameOf(s) { const hmn = this.human(s); return hmn ? hmn.name : this.c.opp; }
  posOf(s) { const hmn = this.human(s); return hmn ? hmn.pos : this.npc.pos; }

  menu(p) {
    const g = this.game, c = this.c; if (this.match) return;
    const q = g.partnerOf && g.partnerOf(p), near = q && q.loc === 'world' && q.mode === 'foot' && !q.dialog && !q.menuOpen && !q.court && !(g.park && g.park.golf && g.park.golf.rounds[q.slot]) && !q.fishing && !q.carry && !q.benchAt && !q.photo && Math.hypot(q.pos.x - c.x, q.pos.z - c.z) < 40;
    const w = this.data.wins[this.id] || 0, opts = [{ label: `${c.emoji} Play ${c.opp} · first to ${c.points}`, hint: `Win for ${fmtMoney(this.data.paid[this.id] === g.state.day ? Math.round(c.pay * 0.3) : c.pay)}.`, fn: () => { g.dialogue.close(p); this.start(p, null); } }];
    if (near) opts.push({ label: `🤝 Play against ${q.name}`, hint: 'Your partner takes the far side.', fn: () => { g.dialogue.close(p); this.start(p, q); } });
    opts.push({ label: 'Not now', fn: () => g.dialogue.close(p) });
    p.dialog = { kind: 'shop', title: c.opp, sub: `${c.name} · ${w} win${w === 1 ? '' : 's'}`, sel: 0, options: opts,
      text: `${this.id === 'tennis' ? '"Fancy a set? I\'ll go easy. Mostly."' : '"Pickleball, dear? It\'s tennis with better manners."'}\nRun to the glowing ring where the ball will land and press Interact to swing. Move sideways as you hit to steer the shot. Two bounces, out, or into the net loses the point. Walk off the court to stop.` };
  }
  start(p, q) {
    const g = this.game, c = this.c;
    for (const pl of [p, q]) if (pl) { if (g.emotes) g.emotes.stop(pl); if (pl.court && pl.court !== this) pl.court.end('left'); }
    this.match = { h: { [-1]: p, [1]: q || null }, score: { [-1]: 0, [1]: 0 }, server: -1, state: 'serve', t: 0, rally: 0, cd: { [-1]: 0, [1]: 0 }, land: null };
    p.teleport(c.x - c.L + 0.6, this.y0, c.z, 'world', Math.PI / 2); p.sportProp = c.prop; p.court = this;
    if (q) { q.teleport(c.x + c.L - 0.6, this.y0, c.z, 'world', -Math.PI / 2); q.sportProp = c.prop; q.court = this; }
    this.npc.pos.set(q ? c.x + c.L + 2.4 : c.x + c.L - 0.9, this.y0, q ? c.z - c.W - 1.6 : c.z);
    this.ball.held = true; this.ball.live = false; this.ballM.visible = true;
    g.audio.sfx('chime'); g.banner(p, `${c.emoji} ${c.name}`, `${this.nameOf(-1)} vs ${this.nameOf(1)} · first to ${c.points}. You serve – press [act]. Walk off the court to stop.`);
    if (q) g.banner(q, `${c.emoji} ${c.name}`, `${this.nameOf(-1)} vs ${this.nameOf(1)} · first to ${c.points}.`);
  }
  end(why) {
    const m = this.match; if (!m) return; this.match = null;
    for (const s of [-1, 1]) { const pl = m.h[s]; if (pl) { pl.sportProp = null; pl.court = null; if (why === 'left') this.game.toast(pl, `${this.c.emoji} Match abandoned.`); } }
    this.ball.live = false; this.ball.held = false; this.ballM.visible = false; this.shadow.visible = false; this.ring.visible = false;
    this.npc.pos.set(this.c.x + this.c.L - 0.9, this.y0, this.c.z);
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
  swing(p, s) {
    const m = this.match, c = this.c, b = this.ball; if (!m || m.cd[s] > 0) return;
    m.cd[s] = 0.4; p.anim.play('attack', 0.45);
    const aimIn = clamp(p.vel.z / 3.2, -1, 1), o = this.posOf(-s);
    const aim = Math.abs(aimIn) > 0.25 ? aimIn : (o.z > c.z ? -1 : 1) * (0.3 + Math.random() * 0.4);
    if (m.state === 'serve' && m.server === s) {
      m.state = 'rally'; m.rally = 0;
      this.launch(s, { x: p.pos.x + s * -0.3, y: p.pos.y + 1.9, z: p.pos.z }, c.x - s * c.L * (0.45 + Math.random() * 0.3), c.z + aim * c.W * 0.6, c.T * 1.05);
      return;
    }
    if (m.state !== 'rally' || !b.live || b.last === s) return;
    const d = Math.hypot(b.x - p.pos.x, b.z - p.pos.z), hgt = b.y - this.y0;
    if (d > c.reach || hgt > 3.1) return; // a swing and a miss
    const q = 1 - d / c.reach, e = (1 - q) * (1 - q) * 1.7;
    const tx = c.x - s * c.L * (0.5 + Math.random() * 0.36) - s * (Math.random() - 0.3) * e, tz = c.z + aim * c.W * 0.82 + (Math.random() - 0.5) * 2 * e;
    this.launch(s, b, tx, tz, c.T * (0.92 + Math.random() * 0.14 + (1 - q) * 0.15));
    this.game.input && this.game.input.rumble && this.game.input.rumble(p.source, 0.3, 60);
  }
  aiHit(s) {
    const m = this.match, c = this.c, b = this.ball, n = this.npc;
    n.cd = 0.5; n.anim.play('attack', 0.45);
    const lead = m.score[s] - m.score[-s];
    const pErr = clamp(c.err + 0.022 * m.rally + lead * 0.05, 0.03, 0.5);
    const o = this.posOf(-s), away = o.z > c.z ? -1 : 1;
    if (Math.random() < pErr) {
      if (Math.random() < 0.5) this.launch(s, b, c.x + s * (0.5 + Math.random()), b.z + (Math.random() - 0.5), -0.7); // into the net
      else this.launch(s, b, c.x - s * (c.L + 1 + Math.random() * 2), c.z + (Math.random() - 0.5) * c.W * 2.6, c.T); // long or wide
      return;
    }
    this.launch(s, b, c.x - s * c.L * (0.45 + Math.random() * 0.4), c.z + (Math.random() < 0.6 ? away : -away) * Math.random() * c.W * 0.8, c.T * (0.98 + Math.random() * 0.14));
  }
  point(winner, why) {
    const g = this.game, m = this.match, c = this.c; if (!m || m.state === 'point') return;
    m.score[winner]++; m.state = 'point'; m.t = 0; this.ball.live = false; this.ball.dead = 1; this.ring.visible = false;
    for (const s of [-1, 1]) { const pl = m.h[s]; if (!pl) continue; g.toast(pl, `${s === winner ? '✅' : '❌'} ${why} · ${this.nameOf(-1)} ${m.score[-1]} – ${m.score[1]} ${this.nameOf(1)}`); if (s === winner) { pl.ch.face.expression = 'happy'; pl.exprT = 1.5; } }
    if (!m.h[winner]) this.npc.anim.play('celebrate', 1.2);
    g.audio.sfx(m.h[winner] ? 'pickup' : 'tick');
  }
  finish() {
    const g = this.game, m = this.match, c = this.c, d = this.data;
    const winner = m.score[-1] > m.score[1] ? -1 : 1, vsNpc = !m.h[1];
    d.played[this.id] = (d.played[this.id] || 0) + 1;
    for (const s of [-1, 1]) {
      const pl = m.h[s]; if (!pl) continue;
      const won = s === winner; let extra = '';
      if (won && vsNpc) { const pay = d.paid[this.id] === g.state.day ? Math.round(c.pay * 0.3) : c.pay; d.paid[this.id] = g.state.day; d.wins[this.id] = (d.wins[this.id] || 0) + 1; g.state.funds += pay; extra = ` · +${fmtMoney(pay)}`; }
      if (won) pl.anim.play('celebrate', 1.8);
      g.banner(pl, `${c.emoji} ${won ? 'You win!' : `${this.nameOf(winner)} wins`}`, `${this.nameOf(-1)} ${m.score[-1]} – ${m.score[1]} ${this.nameOf(1)}${extra}${won ? '' : ' · Good game. Rematch any time.'}`);
    }
    g.audio.sfx(m.h[winner] ? 'discover' : 'chime');
    g.log && g.log(`${c.name}: ${this.nameOf(-1)} ${m.score[-1]} – ${m.score[1]} ${this.nameOf(1)}.`);
    if (g.cozy) g.cozy.tick('match');
    g.bus.emit('matchPlayed', { id: this.id, winner: m.h[winner] || null });
    this.end('done');
  }

  // ------------------------------------------------------------------ per frame
  update(dt) {
    const g = this.game, c = this.c, n = this.npc, m = this.match, b = this.ball;
    let near = false; for (const p of g.players) if (p && p.loc === 'world' && Math.hypot(p.pos.x - c.x, p.pos.z - c.z) < 90) near = true;
    n.ch.root.visible = near; if (!near && !m) return;
    let moving = false;
    if (m) {
      m.t += dt; for (const s of [-1, 1]) m.cd[s] = Math.max(0, m.cd[s] - dt); n.cd = Math.max(0, n.cd - dt);
      // players who wander off end the match
      for (const s of [-1, 1]) { const pl = m.h[s]; if (pl && (pl.loc !== 'world' || pl.mode !== 'foot' || Math.abs(pl.pos.x - c.x) > c.L + 5 || Math.abs(pl.pos.z - c.z) > c.W + 5)) { this.end('left'); return; } }
      if (m.state === 'serve') {
        const sp = this.posOf(m.server); b.held = true; b.x = sp.x - m.server * -0.35; b.y = sp.y + 1.25; b.z = sp.z + 0.3;
        if (!m.h[m.server] && m.t > 1.4) { m.state = 'rally'; m.rally = 0; n.anim.play('attack', 0.45); this.launch(m.server, { x: n.pos.x, y: n.pos.y + 1.9, z: n.pos.z }, c.x - m.server * c.L * (0.45 + Math.random() * 0.3), c.z + (Math.random() - 0.5) * c.W, c.T * 1.08); }
      } else if (m.state === 'point') {
        if (m.t > 1.7) {
          if (m.score[-1] >= c.points || m.score[1] >= c.points) { this.finish(); return; }
          m.server = -m.server; m.state = 'serve'; m.t = 0; b.held = true; b.dead = 0;
          const hs = m.h[m.server]; if (hs) g.toast(hs, 'Your serve.');
        }
      }
      // the coach plays the east side when no partner does
      if (!m.h[1]) {
        const s = 1; let tx = c.x + c.L * 0.72, tz = c.z;
        if (m.state === 'rally' && b.live && b.last !== s && m.land) {
          const hv = Math.hypot(b.vx, b.vz) || 1; tx = clamp(m.land.x + b.vx / hv * 1.5, c.x + 0.8, c.x + c.L + 2.5); tz = clamp(m.land.z + b.vz / hv * 1.5, c.z - c.W - 1.5, c.z + c.W + 1.5);
          const d = Math.hypot(b.x - n.pos.x, b.z - n.pos.z);
          if (n.cd <= 0 && d < 2.3 && b.y - this.y0 < 2.4 && (b.bounces >= 1 || (b.vy < 0 && b.y - this.y0 < 1.6))) this.aiHit(s);
        }
        const dx = tx - n.pos.x, dz = tz - n.pos.z, d = Math.hypot(dx, dz);
        const lead = m.score[1] - m.score[-1], spd = c.aiSpeed * (lead >= 2 ? 0.8 : lead <= -2 ? 1.12 : 1);
        if (d > 0.25) { moving = true; const st = Math.min(d, spd * dt); n.pos.x += dx / d * st; n.pos.z += dz / d * st; }
        n.yaw = dampAngle(n.yaw, moving && d > 1.2 ? Math.atan2(dx, dz) : -Math.PI / 2, 9, dt);
      }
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
      const recv = b.live && b.bounces === 0 ? m.h[-b.last] : null;
      this.ring.visible = !!recv && !!m.land; if (this.ring.visible) { this.ring.position.set(m.land.x, this.y0 + 0.04, m.land.z); const k = 1 + Math.sin(performance.now() / 110) * 0.08; this.ring.scale.set(k, k, 1); }
    } else {
      // idle coach: faces whoever comes near, fidgets now and then
      let best = null, bd = 9; for (const p of g.players) if (p && p.loc === 'world') { const d = Math.hypot(p.pos.x - n.pos.x, p.pos.z - n.pos.z); if (d < bd) { bd = d; best = p; } }
      n.yaw = dampAngle(n.yaw, best ? Math.atan2(best.pos.x - n.pos.x, best.pos.z - n.pos.z) : -Math.PI / 2, 4, dt);
      n.quirkT -= dt; if (n.quirkT < 0) { n.quirkT = 6 + Math.random() * 8; n.anim.play(Math.random() < 0.5 ? 'stretch' : 'attack', Math.random() < 0.5 ? 2 : 0.5); }
    }
    n.anim.update(dt, { state: 'loco', speed: moving ? c.aiSpeed : 0, grounded: true });
    n.ch.root.position.copy(n.pos); n.ch.root.rotation.y = n.yaw;
  }
  hud(p) {
    const m = this.match, c = this.c; if (!m || p.court !== this) return '';
    const s = m.h[-1] === p ? -1 : 1;
    const tip = m.state === 'serve' ? (m.server === s ? 'Your serve – press Interact' : `${this.nameOf(-s)} to serve`) : m.state === 'rally' ? 'Run to the ring · Interact to swing · move sideways to aim' : '…';
    return `<div class="dn-top"><b>${c.emoji} ${c.name}</b><span>${this.nameOf(-1)} ${m.score[-1]} – ${m.score[1]} ${this.nameOf(1)}</span><span>first to ${c.points}</span></div><div class="dn-row"><span class="dn-tk dim">${tip}</span></div>`;
  }
}
