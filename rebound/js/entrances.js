// ENTRANCES: meeting the rivals for the first time, and the Concrete Crown's line-up, heats and coronation.
//   rival(n, o): they arrive their own way (ARRIVE), a name card slams in, they and Kip have a word, the camera
//                shows the course they mean, and it ends on their question (a normal dialogue: A starts the run).
//   lineUp / heat / coronation: Marquee's show (js/crown.js decides who won).
// A rival on its marks is `staged`: js/entities.js leaves its place and facing to the scene.
import THREE from './three.js';
import { clamp, damp } from './util.js';
import { crownMesh } from './cast.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V3(0, 1, 0);
const ease = (t) => t * t * (3 - 2 * t), K = 'Kip', X = 'Moxie', MQ = 'Marquee';
const CONFETTI = [0xff4fa3, 0x3ff2d6, 0xffd23f, 0x6a7df2, 0xff7a2f, 0xffffff];
// who they are, how they arrive, and what Kip says to that
export const WHO = {
  dot: { name: 'DOT', sub: 'runs the skatepark', how: 'ollie', re: 'Honestly? Depends on the day.', pose: 'shrug' },
  vex: { name: 'VEX', sub: 'collects gaps', how: 'dive', re: '...Egg?', pose: 'wary', mox: ['*grrr.*', 'grr'] },
  penny: { name: 'PENNY', sub: 'mall security, retired', how: 'spin', re: 'You\'ve been guarding this for nine YEARS?', pose: 'startle' },
  gully: { name: 'GULLY', sub: 'dock foreman. Loud', how: 'drop', re: 'We can go around.', pose: 'shrug' },
  bramble: { name: 'BRAMBLE', sub: 'rules the Big Half', how: 'air', re: 'How long have you been up there?', pose: 'wary' },
  gus: { name: 'GUS', sub: 'skates the tide line', how: 'drop', re: 'Is something in your mouth... waving?', pose: 'wary' },
  shelly: { name: 'MYRTLE', sub: 'in no hurry whatsoever', how: 'slow', re: 'No, no. Take your time.', pose: 'shrug' },
  bea: { name: 'BEA', sub: 'does not brake', how: 'bomb', re: 'Are you OKAY?', pose: 'startle' },
  rivet: { name: 'OZZIE', sub: 'conductor. No trains', how: 'steam', re: 'I\'ve got a ball. Does a ball count?', pose: 'shrug' },
  fig: { name: 'FIG', sub: 'flatground purist', how: 'flip', re: 'What did ramps ever do to you?', pose: 'shrug' },
  cal: { name: 'COO-COO CAL', sub: 'the canal\'s own DJ', how: 'beat', re: 'Is it always this LOUD?', pose: 'wary', mox: ['*boing boing boing!*', 'boing'] },
};
const LINE_AT = [['dot', -6.2], ['vex', -4.4], ['penny', -2.6], ['gully', -0.8], ['bramble', 1.0], ['fig', 2.8], ['cal', 4.8]], LINE_Z = 21.5;

export class Entrances {
  constructor(game) { this.g = game; }
  npc(id) { return this.g.entities.npcs.find((n) => n.id === id); }
  ground(p) { return this.g.world.ground(p.x, p.z, p.y + 0.8, { y: 0, col: null, normal: V3() }).y; }

  // the clearest way in to a spot: how far you can go in each direction before a wall or a drop (never straight at Kip)
  lane(at, toKip, max = 8) {
    let best = null; for (const a of [Math.PI / 2, -Math.PI / 2, Math.PI * 0.72, -Math.PI * 0.72, Math.PI]) {
      const d = toKip.clone().applyAxisAngle(UP, a), hit = Math.min(max, (this.g.world.raycast?.(at.clone().add(V3(0, 0.8, 0)), d, max + 1) ?? max) - 0.8); let l = 0; for (; l < hit; l += 0.5) if (Math.abs(this.ground(at.clone().addScaledVector(d, l)) - at.y) > 0.25) break;
      if (!best || l > best.l + 0.6) best = { d, l: Math.max(0, l - 0.3) };
    } return best;
  }

  rival(id, lines, ask, label, go, course) {
    const g = this.g, S = g.scenes, P = g.player, n = this.npc(id), W = WHO[id], m = n.m, pose = m.pose, at = n.p.clone(); let toKip = P.pos.clone().sub(at).setY(0); if (toKip.lengthSq() < 0.04) toKip.set(Math.sin(n.g.rotation.y), 0, Math.cos(n.g.rotation.y)); toKip.normalize();
    // Kip a couple of metres off, if the ground there is good; otherwise where he is
    let kip = P.pos.clone(); { const w = at.clone().addScaledVector(toKip, 2.7); w.y = P.pos.y; if (Math.abs(this.ground(w) - this.ground(P.pos)) < 0.3 && (g.world.raycast?.(at.clone().add(V3(0, 0.9, 0)), toKip, 3.4) ?? 9) > 3.1) kip = w; }
    const sd = V3(toKip.z, 0, -toKip.x), yaw = Math.atan2(toKip.x, toKip.z), solo = g.moxie.away; if (!solo) S.stage(kip, yaw + Math.PI, kip.clone().addScaledVector(sd, 1.5)); else { P.setMode('foot', true); P.pos.copy(kip); P.vel.set(0, 0, 0); P.yaw = yaw + Math.PI; P.state = 'ground'; }
    n.staged = true; const lane = this.lane(at, toKip), H = { shelly: 0.95, vex: 1.9, gus: 1.75, bea: 2.05, marquee: 2.1 }[id] || 1.65, face = at.clone().add(V3(0, H, 0)); if (id === 'shelly') face.addScaledVector(toKip, 0.6);
    const slow = W.how === 'slow', T = { ollie: 2.5, dive: 2.5, spin: 2.6, drop: 2.2, air: 2.8, slow: 3.4, bomb: 4.0, steam: 2.8, flip: 2.4, beat: 2.8 }[W.how], out = [['~', '', { t: T }]]; if (slow) out.push(['~', '(Four minutes later.)', { t: 1.6 }]);
    out.push(lines[0]); if (W.mox && !solo) out.push([X, W.mox[0], { t: 1.3, sfx: W.mox[1] }]); out.push([K, W.re, { pose: W.pose }], ...lines.slice(1)); const first = slow ? 2 : 1, last = out.length - 1, ev = {}; const once = (k, f) => { if (!ev[k]) { ev[k] = 1; f(); } };
    const land = (hard = 0.35) => once('land', () => { g.audio.tone(120, 60, 0.18, 'sine', 0.2); g.audio.clank?.(); g.fx.dust(at.clone(), 12); g.fx.addShake(hard); g.input.rumble(0.3, 0.4, 140); this.card(W); });
    const from = (l) => at.clone().addScaledVector(lane.d, l), L = Math.max(1.5, lane.l), inYaw = Math.atan2(-lane.d.x, -lane.d.z);
    const place = (p, y = yaw, x = 0, z = 0) => { n.g.position.copy(p); n.g.rotation.set(x, y, z); };
    const arrive = (t, dt) => {
      pose.ride = pose.cheer = pose.point = 0;
      if (W.how === 'ollie' || W.how === 'flip') { // rides in, pops it, lands on the spot
        const u = clamp(t / 1.35, 0, 1), up = clamp((u - 0.42) / 0.58, 0, 1), p = from(L * (1 - u)); p.y = at.y + Math.sin(up * Math.PI) * 1.5; pose.ride = t < 1.45 ? 1 : Math.max(0, 1 - (t - 1.45) * 4); place(p, inYaw + (yaw - inYaw + Math.PI * 2) * ease(up)); if (u > 0.05 && u < 0.42 && Math.random() < 0.4) g.fx.dust(p, 1); if (u > 0.42) once('pop', () => g.audio.tone(300, 620, 0.12, 'square', 0.1)); if (m.board && up > 0 && up < 1) m.board.rotation.z = up * Math.PI * 2; else if (m.board && up >= 1 && W.how === 'flip') m.board.rotation.set(0, 0, 0); if (u >= 1) land(); pose.cheer = t > 1.7 ? Math.min(1, (t - 1.7) * 5) * Math.min(1, Math.max(0, (T - t) * 4)) : 0;
      } else if (W.how === 'dive') { const u = clamp(t / 1.5, 0, 1), k = ease(u), p = at.clone().addScaledVector(lane.d, 9 * (1 - k)); p.y = at.y + 8 * (1 - u) ** 2 + Math.sin(u * Math.PI) * 0.8; pose.ride = 1 - ease(clamp((t - 1.3) / 0.4, 0, 1)); place(p, inYaw + (yaw - inYaw) * k, 0.7 * (1 - k)); if (u > 0.2) once('caw', () => { g.audio.tone(620, 380, 0.22, 'sawtooth', 0.08); g.audio.tone(600, 340, 0.26, 'sawtooth', 0.08, 0.3); }); if (u >= 1) land(0.15); }
      else if (W.how === 'spin') { const u = clamp(t / 1.7, 0, 1), k = 1 - (1 - u) ** 2, p = from(L * (1 - k)); place(p, yaw + Math.PI * 6 * (1 - k), 0, (1 - k) * 0.25); if (t > 0.1 + (ev.n || 0) * 0.3 && (ev.n || 0) < 5) { ev.n = (ev.n || 0) + 1; g.audio.tone(ev.n % 2 ? 880 : 660, ev.n % 2 ? 880 : 660, 0.26, 'square', 0.05); } if (u >= 1) { land(0.2); once('tw', () => g.audio.tone(2600, 2900, 0.5, 'square', 0.05, 0.1)); } pose.point = t > 1.8 ? 1 : 0; }
      else if (W.how === 'drop' || W.how === 'air') { const D = W.how === 'air' ? 1.6 : 1.0, u = clamp(t / D, 0, 1), p = at.clone(); if (W.how === 'air') p.addScaledVector(lane.d, Math.min(L, 5) * (1 - u)); p.y += W.how === 'air' ? Math.sin((0.25 + u * 0.75) * Math.PI) * 6.5 : 9 * (1 - u * u); pose.ride = u < 1 ? 1 : 0; place(p, yaw + (W.how === 'air' ? Math.PI * 3 * (1 - u) : 0)); if (u > 0.25 && W.how === 'drop') once('sq', () => { g.audio.tone(520, 900, 0.3, 'sawtooth', 0.09); }); if (u >= 1) land(0.55); pose.cheer = t > D + 0.35 && t < T - 0.5 ? 0.9 : 0; }
      else if (W.how === 'slow') { const p = at.clone().addScaledVector(lane.d, Math.min(L, 2.6) - t * 0.09); place(p, inYaw); if (t > 1.1) once('tick', () => { for (let i = 0; i < 6; i++) g.audio.tone(1500, 1500, 0.03, 'square', 0.03, i * 0.36); }); }
      else if (W.how === 'bomb') { // straight through the shot, a crash, and back
        if (t < 0.9) { const u = t / 0.9, p = from(L).lerp(at.clone().addScaledVector(lane.d, -10), u); p.y = at.y; pose.ride = 1; place(p, inYaw); g.fx.dust(p, 1); once('whoosh', () => g.audio.noise(0.8, 700, 0.3, 'bandpass')); } else if (t < 2.3) { place(at.clone().addScaledVector(lane.d, -40)); if (t > 1.05) once('crash', () => { g.audio.smash(); g.audio.clank(); g.audio.tone(700, 200, 0.5, 'sine', 0.08, 0.35); g.fx.addShake(0.6); }); } else { const u = clamp((t - 2.3) / 1.2, 0, 1), p = at.clone().addScaledVector(lane.d, -Math.min(6, 8) * (1 - u)); p.y = at.y + Math.abs(Math.sin(u * 12)) * 0.1 * (1 - u); place(p, u < 0.9 ? inYaw + Math.PI : yaw); if (u >= 1) land(0.05); } }
      else if (W.how === 'steam') { const u = clamp(t / 1.9, 0, 1), p = from(L * (1 - ease(u))); place(p, u < 0.95 ? inYaw : yaw); p.y = at.y; if (Math.random() < 0.85) g.fx.spawn(p.clone().add(V3((Math.random() - 0.5) * 1.6, 0.2, (Math.random() - 0.5) * 1.6)), V3((Math.random() - 0.5) * 2, 1.4, (Math.random() - 0.5) * 2), 0xf0e8e4, 1.4, 5, 0.6, 2, 0); once('fwee', () => { g.audio.tone(980, 1010, 0.5, 'square', 0.05); g.audio.tone(1240, 1270, 0.9, 'square', 0.05, 0.6); }); if (u >= 1) land(0.1); pose.cheer = 0; }
      else { const b = Math.floor(t / 0.36); if (b !== ev.b && t < 2.6) { ev.b = b; g.audio.tone(70, 40, 0.18, 'sine', 0.24); if (b % 2) g.audio.noise(0.08, 3000, 0.12, 'highpass'); g.fx.ring(at.clone().add(V3(0, 0.1, 0)), [0xff4fa3, 0x3ff2d6, 0xffd23f][b % 3], 3 + b * 0.3); } place(at.clone().add(V3(0, Math.abs(Math.sin(t / 0.36 * Math.PI)) * 0.35, 0)), yaw + Math.sin(t * 4.4) * 0.5); pose.cheer = b % 4 > 1 ? 1 : 0; if (t > 1.1) once('land', () => this.card(W)); }
      void dt;
    };
    const mid = at.clone().lerp(kip, 0.5), cs = lane.d.dot(sd) > 0 ? -1 : 1; // film from the side they don't come in on
    g.cine.play({ id: 'rv_' + id, marks: [at, kip], lines: out, camera: (dt, i, t) => {
      if (!solo) S.park(out[i][0] === X ? Math.abs(Math.sin(t * 8)) * 0.35 : 0);
      if (i === 0) arrive(t, dt); else { pose.ride = pose.cheer = 0; pose.point = i === last && course ? 1 : 0; if (m.board && id === 'fig') m.board.rotation.set(0, 0, 0); place(at); if (slow && i === 1) once('land', () => this.card(W)); }
      if (i === 0) { const q = S.clear(mid.clone().add(V3(0, 1, 0)), mid.clone().addScaledVector(sd, 4.4 * cs).addScaledVector(toKip, 1.2).add(V3(0, 0.75, 0))), hi = clamp(n.g.position.y - at.y, 0, 5), look = at.clone().lerp(n.g.position, W.how === 'bomb' ? 0 : 0.45).add(V3(0, H * 0.62 + hi * 0.3, 0)); g.cine.glide([q, look, q, look], 1, 1); }
      else if (out[i][0] === K) g.cine.frame(S.head(), toKip.clone().negate().addScaledVector(sd, 0.45 * cs).normalize(), 2.0, 0.05, t); else if (out[i][0] === X) g.cine.frame(S.mox.clone(), toKip.clone().negate().addScaledVector(sd, 0.2).normalize(), 1.7, 0.1, t);
      else if (i === last && course && t > 0.9) { course.on?.(true); g.cine.glide(course.shot, t - 0.9, 5); } else g.cine.frame(face, toKip.clone().addScaledVector(sd, (i % 2 ? -0.35 : 0.4) * cs).normalize(), (i === first ? 2.5 : 2.2) - (id === 'shelly' ? 0.6 : 0), 0.08, t);
    }, onDone: () => { course?.on?.(false); pose.ride = pose.cheer = pose.point = 0; if (m.board && id === 'fig') m.board.rotation.set(0, 0, 0); n.staged = false; n.g.position.copy(at); n.g.rotation.set(0, yaw, 0); if (!solo) S.end(); else g.camRig.snap(P); g.save(); if (ask) g.dialog(ask, go, label); else go?.(); } });
  }
  card(W) { this.g.cine.title(W.name, W.sub, 'who'); }

  // ================================================================ the Concrete Crown
  // everyone who's in it, in a row in front of the fountain. Returns a function that sends them home
  gather() {
    const list = LINE_AT.map(([id, x]) => { const n = this.npc(id), b = n.m.base, was = { p: n.p.clone(), r: n.life?.home ?? n.g.rotation.y, bp: b?.position.clone(), br: b?.rotation.y }; n.staged = true; const p = V3(x, 0, LINE_Z + Math.cos(x * 0.35) * -0.6); p.y = this.ground(p); n.g.position.copy(p); n.g.rotation.set(0, 0, 0); if (b) { b.position.copy(p); b.rotation.y = 0; } return { id, n, p, was }; });
    return { list, home: () => { for (const q of list) { q.n.m.pose.cheer = q.n.m.pose.ride = q.n.m.pose.point = 0; q.n.staged = false; q.n.g.position.copy(q.was.p); q.n.g.rotation.set(0, q.was.r, 0); if (q.n.m.base) { q.n.m.base.position.copy(q.was.bp); q.n.m.base.rotation.y = q.was.br; } } } };
  }
  confetti(at, n = 3) { for (let i = 0; i < n; i++) this.g.fx.spawn(at.clone().add(V3((Math.random() - 0.5) * 9, 4 + Math.random() * 2, (Math.random() - 0.5) * 5)), V3((Math.random() - 0.5) * 2, -1.2, (Math.random() - 0.5) * 2), CONFETTI[Math.floor(Math.random() * 6)], 2.6, 1.5, 1.2, 1, 1); }

  lineUp(rules, then) {
    const g = this.g, S = g.scenes, mq = this.npc('marquee'), M0 = mq.p.clone(), crew = this.gather(), by = Object.fromEntries(crew.list.map((q) => [q.id, q])); let hit = 0; const kip = V3(-5.4, 0, 14.6); S.stage(kip, Math.atan2(M0.x - kip.x, M0.z - kip.z), kip.clone().add(V3(1.2, 0, 0.5))); mq.staged = true;
    const calls = { 1: [['dot', 0.9], ['vex', 2.6], ['penny', 4.4]], 2: [['gully', 0.7], ['bramble', 2.3], ['fig', 4.0], ['cal', 5.6]] };
    g.cine.play({ id: 'crown_line', marks: [M0, kip, ...crew.list.map((q) => q.p)], lines: [[MQ, 'Ladies, gentlemen and assorted vermin... the CONCRETE CROWN!', { t: 4 }], [MQ, 'From the skatepark: DOT! From the rooftops, as ever: VEX! Retired, allegedly: PENNY!', { t: 6 }], [MQ, 'From the docks, GULLY! Off a very tall ramp, BRAMBLE! Off no ramp at all, FIG! And on the boombox... COO-COO CAL!', { t: 7.4 }], [MQ, 'And from behind a soda sign on a roof... some kid. With a ball.', { t: 3.6 }], [K, '...That\'s us.', { t: 1.8, pose: 'point' }], [MQ, rules, { t: 4.6 }]],
      camera: (dt, i, t) => {
        S.park(i === 4 ? Math.abs(Math.sin(t * 8)) * 0.35 : 0); const mp = mq.m.pose; mp.cheer = i === 0 && t > 1.6 ? 1 : 0; mq.g.rotation.y = i === 0 || i === 5 ? Math.PI * 0.75 : 0.5; const cl = calls[i]; for (const q of crew.list) q.n.m.pose.cheer = 0; let cur = null;
        if (cl) { for (const [id, a] of cl) if (t >= a) cur = [id, a]; if (cur) { by[cur[0]].n.m.pose.cheer = clamp((t - cur[1]) * 5, 0, 1); if (hit !== cur[0]) { hit = cur[0]; const W = WHO[cur[0]]; this.card(W); g.audio.tone(196, 98, 0.25, 'square', 0.1); g.audio.noise(0.7, 1800, 0.12, 'bandpass'); g.fx.burst(by[cur[0]].p.clone().add(V3(0, 2.4, 0)), CONFETTI, 14, 4); g.fx.addShake(0.15); } } }
        if (i === 0) { const c = M0.clone().add(V3(0, 1.9, 0)), d = V3(Math.sin(Math.PI * 0.75), 0, Math.cos(Math.PI * 0.75)); g.cine.glide([c.clone().addScaledVector(d, 5.2).add(V3(1.6, -0.9, 0)), c.clone().add(V3(0, 1.1, 0)), c.clone().addScaledVector(d, 3.0).add(V3(0.8, -0.2, 0)), c], t, 3.4); }
        else if (cl) { const x = cur ? by[cur[0]].p.x : cl[0][0] === 'dot' ? -6.2 : -0.8; this.cx = i === 1 && t < 0.05 ? x : damp(this.cx ?? x, x, 7, dt); const c = V3(this.cx, 1.35, LINE_Z), q = c.clone().add(V3(0.9, 0.1, 3.5)); g.cine.glide([q, c, q, c], 1, 1); }
        else if (i === 5) g.cine.glide([M0.clone().add(V3(3.4, 2.4, -1.6)), M0.clone().add(V3(0, 3.2, 0)), M0.clone().add(V3(2.6, 3.0, -1.6)), M0.clone().add(V3(0, 3.3, 0))], t, 4.6); else g.cine.frame(S.head(i === 3 ? 0.95 : 1.12), V3(-0.5, 0.05, -0.85).normalize(), i === 3 ? 3.0 : 2.0, 0.1, t);
      }, onDone: () => { crew.home(); mq.m.pose.cheer = 0; mq.staged = false; S.end(); then(); } });
  }

  // before each heat: a look down the venue, then in behind Kip
  heat(n, name, sec, then) {
    const g = this.g, P = g.player, f = V3(Math.sin(P.yaw), 0, Math.cos(P.yaw)), s = V3(f.z, 0, -f.x), p = P.pos.clone(); let on = 0;
    g.cine.play({ lines: [['~', '', { t: 2.7 }]], skipLabel: 'Go!', camera: (dt, i, t) => { if (!on) { on = 1; g.cine.title(`HEAT ${n}`, `${name} · ${sec} seconds · bank everything`, 'who'); g.audio.tone(220, 220, 0.2, 'square', 0.08); g.audio.tone(330, 330, 0.4, 'square', 0.08, 0.22); } g.cine.glide([p.clone().addScaledVector(f, 16).addScaledVector(s, 10).add(V3(0, 9, 0)), p.clone().addScaledVector(f, 9).add(V3(0, 1, 0)), p.clone().addScaledVector(f, -4.4).add(V3(0, 2.3, 0)), p.clone().addScaledVector(f, 6).add(V3(0, 0.8, 0))], t, 2.6); }, onDone: () => { g.camRig.snap(P); g.camRig.yaw = P.yaw; then(); } });
  }

  // first place, the first time: the crown, the confetti and everyone who's just been beaten by a kid and a ball
  coronation(winLine, cheers, then) {
    const g = this.g, S = g.scenes, mq = this.npc('marquee'), M0 = mq.p.clone(), crew = this.gather(), by = Object.fromEntries(crew.list.map((q) => [q.n.name, q])), kip = V3(-1.2, 0, 24.2), C = crownMesh(0.14); g.scene.add(C); S.stage(kip, 0.15, kip.clone().add(V3(1.25, 0, 0.1))); let set = false; mq.staged = true; mq.g.position.set(-4.3, this.ground(V3(-4.3, 0, 23.6)) - 0.42, 23.6); mq.g.rotation.y = 0.5;
    const lines = [[MQ, winLine, { t: 4.6 }], ['~', '', { t: 3.6 }], [K, 'It\'s a bit big.', { t: 1.8, pose: 'shrug' }], [X, '*boing!*', { t: 1.4, sfx: 'boing' }], ...cheers, ['~', '', { t: 3.2, pose: 'celebrate' }]], end = lines.length - 1;
    g.cine.play({ id: 'crown_win', marks: [mq.g.position, kip, ...crew.list.map((q) => q.p)], lines, camera: (dt, i, t) => {
      S.park(i === 3 || i === end ? Math.abs(Math.sin(t * 8)) * 0.45 : 0); const who = by[lines[i][0]]; for (const q of crew.list) q.n.m.pose.cheer = (i === 1 && t > 2) || i === end ? 1 : 0; mq.m.pose.cheer = i === end ? 1 : 0;
      if (i >= 1) { const k = i === 1 ? ease(clamp(t / 2.0, 0, 1)) : 1, h = S.head(1.78); if (!set) { C.visible = true; C.position.copy(h).add(V3(0, 3.2 * (1 - k), 0)); C.rotation.y += dt * 4 * (1 - k); } if (k >= 1 && !set) { set = true; C.visible = false; g.kip.setCrown(true); g.cine.flash(0xffe9b0, 0.6); g.audio.bigCollect(); g.audio.tone(523, 523, 1.2, 'triangle', 0.1); g.audio.tone(659, 659, 1.2, 'triangle', 0.1, 0.08); g.audio.tone(784, 784, 1.6, 'triangle', 0.1, 0.16); g.fx.addShake(0.4); g.input.rumble(0.7, 1, 400); } } else C.visible = false;
      if (set) this.confetti(kip, 2);
      if (i === 0) g.cine.frame(mq.g.position.clone().add(V3(0, 2.05, 0)), V3(0.35, 0, 1).normalize(), 2.6, 0, t); else if (i === 1) g.cine.glide([kip.clone().add(V3(0.6, 1.0, 3.4)), kip.clone().add(V3(0, 2.6, 0)), kip.clone().add(V3(0.4, 1.2, 2.5)), kip.clone().add(V3(0, 1.5, 0))], t, 2.4); else if (who) g.cine.frame(who.p.clone().add(V3(0, 1.65, 0)), V3(0.3, 0.02, 1).normalize(), 2.5, 0.05, t); else if (i === 3) g.cine.frame(S.mox.clone(), V3(0.2, 0.08, 1).normalize(), 1.8, 0.1, t); else if (i === end) g.cine.glide([kip.clone().add(V3(1.5, 1.6, 5.5)), kip.clone().add(V3(0, 1.4, -1.5)), kip.clone().add(V3(3.5, 4.5, 9.5)), kip.clone().add(V3(0, 1.2, -2.5))], t, 3.2); else g.cine.frame(S.head(1.2), V3(0.25, 0.02, 1).normalize(), 2.0, 0.05, t);
    }, onDone: () => { g.scene.remove(C); g.kip.setCrown(true); crew.home(); mq.m.pose.cheer = 0; mq.staged = false; mq.g.position.copy(M0); mq.g.rotation.set(0, Math.PI * 0.75, 0); S.end(); then(); } });
  }
}
