// FILM: two kinds of scene that happen once each.
//   see(id)   the first time Kip and Moxie come out into a district: two looks at the place, its name, and what they
//             make of it. It waits for a quiet moment (never in a combo, a run or the air) and hands back the board and
//             the speed he had.
//   win(...)  the first time a rival is beaten: Kip gets his moment, the rival takes it their own way, and the prize
//             comes down out of the sky.
// The camera kit (lens, focus, wipes, music) is js/cine.js. `hold` keeps arrivals back (the test harness sets it).
import THREE from './three.js';
import { WHO } from './entrances.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const K = 'Kip', X = 'Moxie';
const COL = [0xff4fa3, 0x3ff2d6, 0xffd23f, 0x6a7df2, 0xff7a2f, 0xffffff];

// shots are [camera from, looking at, camera to, looking at, lens]; home is where he stands if he's somewhere awkward
export const SEE = {
  pier: { name: 'SALTWATER PIER', sub: 'Where the road runs out of road', a: [V3(1034, 1.3, 170), V3(1090, 5, 140), V3(1046, 3.4, 158), V3(1093, 9, 138), 50], b: [V3(961, 11, 192), V3(1056, 1, 116), V3(972, 6.5, 184), V3(1062, 2, 112), 54],
    lines: [[K, 'Is that... the actual SEA?', { pose: 'startle' }], [X, '*boing?*', { t: 1.2, sfx: 'ask' }], [K, 'No. You can\'t bounce on it. ...Probably.', { pose: 'shrug' }]] },
  canyon: { name: 'COYOTE DAM', sub: 'No water. Plenty of dam', a: [V3(1763, 15, -118), V3(1850, 0, -168), V3(1773, 10, -127), V3(1852, 0, -170), 54], b: [V3(1764, 1.5, -148), V3(1769, 3, -170), V3(1774, 2.3, -149), V3(1768, 3, -170), 50],
    lines: [[K, 'A desert. We skated through a hole in a wall to a DESERT.', { pose: 'startle' }], [X, '*vmmm...*', { t: 1.3, sfx: 'sad' }], [K, 'I know it\'s hot. You\'re a metal ball. That\'s what happens.', { pose: 'say' }]] },
  hill: { name: 'MISSION HILL', sub: 'It only goes one way', a: [V3(-966, 5.2, -131), V3(-1060, -13, -112), V3(-984, 2.4, -131), V3(-1062, -12, -108), 52], b: [V3(-1052, 3, -152), V3(-985, -9, -92), V3(-1064, 0, -146), V3(-996, -9, -92), 54],
    lines: [[K, 'So it\'s just... down. The whole place is DOWN.', { pose: 'wary' }], [X, '*boing boing!*', { t: 1.2, sfx: 'boing' }], [K, 'That wasn\'t a complaint.', { pose: 'point' }]] },
  yard: { name: 'JUNCTION YARD', sub: 'All change. Nobody did', a: [V3(-1787, 14, 142), V3(-1858, 0, 92), V3(-1800, 9, 134), V3(-1862, 0, 92), 54], b: [V3(-1795, 2.6, 118), V3(-1860, 3, 105), V3(-1808, 1.9, 117.4), V3(-1862, 3.4, 105), 50],
    lines: [[K, 'No trains. Just everywhere the trains used to go.', { pose: 'read' }], [X, '*vmm?*', { t: 1.1, sfx: 'ask' }], [K, 'They\'re not coming back. So I guess it\'s ours.', { pose: 'shrug' }]] },
  flats: { name: 'RUST FLATS', sub: 'The far side of everything', a: [V3(-2664, 2.4, 56), V3(-2640, 6, 92), V3(-2674, 4.4, 62), V3(-2646, 6, 92), 54], b: [V3(-2806, 2, 40), V3(-2802, 5.4, -6), V3(-2802, 3.2, 26), V3(-2802, 5.6, -6), 50],
    lines: [[K, 'Somebody built half a road, looked at it, and went home.', { pose: 'read' }], [X, '*boing.*', { t: 1.1, sfx: 'boing' }], [K, '...Yeah. I like it here too.', { pose: 'say' }]] },
  // the Ironworks twice: on his own in the story, and again once the old crew has it back (js/shift.js)
  works: { solo: true, mood: 'menace', name: 'THE IRONWORKS', sub: 'Property of Gilt Holdings. For now', a: [V3(3172, 13, 56), V3(3204, 1, -18), V3(3180, 9, 46), V3(3204, 2, -40), 54], b: [V3(3186, 2.2, -8), V3(3212, 0, -30), V3(3196, 2.8, -11), V3(3208, 1, -60), 50],
    lines: [[K, 'It\'s just a factory. It\'s only a factory. It\'s a factory full of LAVA.', { pose: 'startle' }], [K, 'Okay, Moxie. Make a noise. Any noise.', { pose: 'wary' }]] },
  works2: { mood: 'warm', name: 'IRONWORKS No. 9', sub: 'Under old management', a: [V3(3188, 5, -44), V3(3199, 9.5, -64), V3(3192, 3, -47), V3(3200, 9, -64), 50], b: [V3(3222, 10, 54), V3(3192, 1, 34), V3(3212, 6, 56), V3(3190, 1.4, 46), 54],
    lines: [[K, 'They fixed the SIGN.', { pose: 'point' }], [X, '*boing!*', { t: 1.2, sfx: 'boing' }], [K, 'Somebody\'s blowing a whistle at us. I think we\'re late.', { pose: 'wary' }]] },
};

// what Kip says to the prize, and how the rival takes losing (REACT)
const WIN = {
  dot: { re: 'I can\'t actually spell. She did it.', pose: 'shrug' },
  vex: { re: 'I\'m going to ask whose nest.', pose: 'wary' },
  penny: { re: 'What was it confiscated FOR?', pose: 'wary' },
  gully: { re: 'How do you fall off a ship CAREFULLY?', pose: 'shrug' },
  bramble: { re: 'I don\'t have hooves. ...Moxie, do I have hooves?', pose: 'read' },
  gus: { re: 'Why is it still damp?', pose: 'wary' },
  shelly: { re: 'Look, Moxie. It\'s got your eyes.', pose: 'point' },
  bea: { re: 'What have the alpacas got to do with it?', pose: 'shrug' },
  rivet: { re: 'Does anyone ever come back for the rail?', pose: 'wary' },
  fig: { re: 'You\'re FLOATING. She\'s FLOATING!', pose: 'startle' },
  cal: { re: 'Can you turn it down? ...No, wait. Turn it UP.', pose: 'shrug' },
};
const FACE = { shelly: 0.95, vex: 1.9, gus: 1.75, bea: 2.05 };

export class Film {
  constructor(game) { this.g = game; this.s = { seen: {} }; this.still = 0; this.hold = false; }
  serialize() { return { seen: { ...this.s.seen } }; }
  // a save from before these scenes: wherever he's already been needs no introduction
  load(s) { this.s = { seen: { ...(s?.seen || this.g.districts.visited || {}) } }; this.still = 0; }

  get calm() {
    const g = this.g, P = g.player; return g.state === 'play' && !this.hold && !g.dlg && !g.cine.on && !g.talking && !g.opening?.hush && !g.shopCard?.on && !g.sessions?.active && !g.runs?.active && !g.deliveries?.active && !g.crown?.active && !g.skate?.active && !g.missions.challenge && !g.act3?.chase && !g.act3?.busy
      && (!g.moxie.away || g.districts.current.id === 'works') && !g.combo.active && P.state === 'ground' && !P.locked && !P.carrying && !g.playground?.building;
  }
  update(dt) {
    let id = this.g.districts.current.id; if (id === 'works') { const st = this.g.act3.s; if (st.step === 'done') id = 'works2'; else if (st.step !== 'works' || Object.keys(st.valves || {}).length) return; } const S = SEE[id]; if (!S || this.s.seen[id]) return;
    if (!this.calm || !this.out(id)) { this.still = 0; return; }
    if ((this.still += dt) > 0.35) { this.still = 0; this.see(id); }
  }
  // clear of the tunnel he came in by
  out(id) { const p = this.g.player.pos, x = id.startsWith('works') ? 9 : { pier: p.x - 958, canyon: p.x - 1758, hill: -958 - p.x, yard: -1758 - p.x, flats: -2558 - p.x }[id]; return x > 6; }

  see(id) {
    const g = this.g, Q = SEE[id], S = g.scenes, P = g.player, was = { mode: P.mode, pos: P.pos.clone(), vel: P.vel.clone(), yaw: P.yaw }, f = V3(Math.sin(P.yaw), 0, Math.cos(P.yaw)), sd = V3(f.z, 0, -f.x); this.s.seen[id] = true; let said = false;
    // whichever side of him has room for her, and for the camera in front
    const roomy = (d, n) => (g.world.raycast?.(was.pos.clone().add(V3(0, 0.8, 0)), d, n + 0.5) ?? 9) > n; const m = roomy(sd, 1.8) ? 1 : -1; let front = f.clone(); for (const a of [0.45, -0.45, 1.2, -1.2, 2.2, -2.2]) { const d = f.clone().applyAxisAngle(V3(0, 1, 0), a); if (roomy(d, 3.6)) { front = d; break; } }
    const solo = g.moxie.away; if (solo) { P.setMode('foot', true); P.pos.copy(was.pos); P.vel.set(0, 0, 0); P.yaw = Math.atan2(front.x, front.z) - 0.35; P.state = 'ground'; } else S.stage(was.pos, Math.atan2(front.x, front.z) - 0.35, was.pos.clone().addScaledVector(sd, 1.35 * m));
    const lines = [['~', '', { t: 3.5 }], ['~', '', { t: 3.3 }], ...Q.lines.map(([w, t, o]) => [w, t, { ...o }])];
    g.cine.play({ id: 'see_' + id, mood: Q.mood || 'wonder', lines, camera: (dt, i, t) => {
      if (!solo) S.park(lines[i][0] === X ? Math.abs(Math.sin(t * 8)) * 0.4 : 0);
      if (i === 0) { if (!said) { said = true; g.cine.title(Q.name, Q.sub, 'who place'); } g.cine.glide(Q.a, t, 4.2); } else if (i === 1) g.cine.glide(Q.b, t, 4);
      else if (lines[i][0] === X) g.cine.frame(S.mox.clone().add(V3(0, 0.1, 0)), front, 1.8, 0.1, t); else g.cine.frame(S.head(i === 2 ? 1.0 : 1.12), front.clone().addScaledVector(sd, (i === 2 ? 0.25 : -0.3) * m).normalize(), i === 2 ? 2.7 : 2.0, 0.05, t);
    }, onDone: () => { if (!solo) S.end(); P.pos.copy(was.pos); P.yaw = was.yaw; if (was.mode !== 'foot' && was.mode !== P.mode) P.setMode(was.mode, true); P.vel.copy(was.vel).multiplyScalar(0.85); g.camRig.snap(P); g.save(); } });
  }

  confetti(at, n) { for (let i = 0; i < n; i++) this.g.fx.spawn(at.clone().add(V3((Math.random() - 0.5) * 5, 3 + Math.random() * 2, (Math.random() - 0.5) * 5)), V3((Math.random() - 0.5) * 1.5, -0.6 - Math.random(), (Math.random() - 0.5) * 1.5), COL[Math.floor(Math.random() * 6)], 2.4, 1.6, 0.8, 1); }

  // o: { id, name (of the run), lines (the rival's, the last of them about the prize), prize: a playground piece or null, prizeName, sub }
  win(o, done) {
    const g = this.g, S = g.scenes, P = g.player, n = g.entities.npcs.find((q) => q.id === o.id), W = WIN[o.id], T = WHO[o.id]; if (!n?.m?.pose || !W || g.moxie.away) { g.dialog(o.lines, done); return; }
    const pose = n.m.pose, at = n.p.clone(), home = n.g.rotation.y, E = g.entrances; let to = V3(Math.sin(home), 0, Math.cos(home)), best = -1;
    // the clearest side of them to stand on, the way they're facing if there's a choice
    for (const a of [0, 0.6, -0.6, 1.2, -1.2, 2, -2]) { const d = V3(Math.sin(home + a), 0, Math.cos(home + a)), room = Math.min(6, g.world.raycast?.(at.clone().add(V3(0, 0.9, 0)), d, 7) ?? 7), flat = Math.abs(E.ground(at.clone().addScaledVector(d, 2.7)) - at.y) < 0.35, v = room + (flat ? 6 : 0) - Math.abs(a) * 0.8; if (v > best) { best = v; to = d; } }
    const sd = V3(to.z, 0, -to.x), yaw = Math.atan2(to.x, to.z), kip = at.clone().addScaledVector(to, 2.7), H = FACE[o.id] || 1.65, face = at.clone().add(V3(0, H, 0)); if (o.id === 'shelly') face.addScaledVector(to, 0.6); kip.y = at.y + 0.3;
    const cs = (g.world.raycast?.(at.clone().add(V3(0, 1, 0)).addScaledVector(to, 1.3), sd, 6) ?? 6) >= (g.world.raycast?.(at.clone().add(V3(0, 1, 0)).addScaledVector(to, 1.3), sd.clone().negate(), 6) ?? 6) ? 1 : -1;
    S.stage(kip, yaw + Math.PI, kip.clone().addScaledVector(sd, -1.4 * cs).addScaledVector(to, 0.3)); n.staged = true;
    // the prize, small enough to stand between them
    let gift = null, size = 1; const spot = at.clone().addScaledVector(to, 1.4).addScaledVector(sd, -1.5 * cs); spot.y = Math.min(at.y, E.ground(spot) || at.y);
    if (o.prize) { gift = g.playground.makePiece(o.prize, 0, 0, 0, 'show').grp; const b = new THREE.Box3().setFromObject(gift), z = b.getSize(V3()); size = (z.y < 0.28 * Math.max(z.x, z.z) ? 2.9 : 1.9) / Math.max(z.x, z.y, z.z, 0.5); gift.scale.setScalar(size); gift.visible = false; }
    // a shaft of light on it: some of these are only a pole
    const beam = this.beam ||= new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.25, 5, 28, 1, true).translate(0, 2.5, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 } }, vertexShader: 'varying float h, e; void main(){ h = uv.y; vec4 v = modelViewMatrix * vec4(position, 1.0); e = abs(dot(normalize(normalMatrix * normal), normalize(v.xyz))); gl_Position = projectionMatrix * v; }', fragmentShader: 'varying float h, e; uniform float k; void main(){ gl_FragColor = vec4(vec3(1.0, 0.72, 0.3) * (1.0 - h) * (1.0 - h) * e * e * k, 1.0); }' })); beam.visible = false; beam.position.copy(spot); g.scene.add(beam);
    const re = [K, W.re, { pose: W.pose }], lines = [['~', '', { t: 2.6, pose: 'celebrate' }], ...o.lines.map(([w, t], i) => [w, t, i === 0 ? { v: '' } : {}]), ['~', '', { t: 2.5, pose: 'startle' }], re, ['~', '', { t: 2.3, pose: 'celebrate' }]], drop = lines.length - 3, ev = {}, once = (k, f) => { if (!ev[k]) { ev[k] = 1; f(); } };
    g.cine.play({ id: 'win_' + o.id, marks: [at, kip], lines, camera: (dt, i, t) => {
      S.park(i === 0 || i >= drop + 2 ? Math.abs(Math.sin(t * 7)) * 0.5 : 0); pose.cheer = pose.point = pose.ride = 0; n.g.position.copy(at); n.g.rotation.set(0, yaw, 0);
      if (i > 0 && i < drop) { if (i === 1) this.react(o.id, n, t, at, yaw, once); else pose.point = t < 1.6 ? 1 : 0; }
      if (gift) {
        const u = i < drop ? -1 : i === drop ? t / 0.55 : 9; gift.visible = u >= 0; const k = Math.min(1, u), q = u > 1 && i === drop ? Math.exp(-(t - 0.55) * 7) * Math.cos((t - 0.55) * 24) * 0.3 : 0; gift.position.set(spot.x, spot.y + 7 * (1 - k * k), spot.z); gift.scale.set(size * (1 + q * 0.5), size * (1 - q), size * (1 + q * 0.5)); if (u >= 0) gift.rotation.y = 0.5 + Math.max(0, t - 0.55) * 0.35 * (i === drop ? 1 : 0) + (i > drop ? 0.7 : 0);
      } else if (i === drop && o.id === 'fig') { S.park(0.25 + Math.sin(t * 2.4) * 0.12); if (Math.random() < 0.5) g.fx.spawn(S.mox.clone().add(V3((Math.random() - 0.5) * 0.8, -0.3, (Math.random() - 0.5) * 0.8)), V3(0, -1.6, 0), 0x3ff2d6, 0.5, 1.4, 0, 1); }
      beam.visible = i >= drop; beam.material.uniforms.k.value = i === drop ? Math.min(0.2, Math.max(0, t - 0.5) * 0.6) : 0.12;
      if (i === drop && t > 0.55) once('thud', () => { if (gift) { g.audio.smash?.(); g.fx.addShake(0.4); g.fx.dust(spot.clone(), 16); g.input.rumble(0.6, 0.6, 180); } else g.audio.transform?.('crystal'); g.fx.ring?.(spot.clone().add(V3(0, 0.06, 0)), 0xffd23f, 4); g.audio.bigCollect(); g.cine.title(o.prizeName.toUpperCase(), o.sub || 'for the Playground', 'who prize'); });
      if (i === 0) { once('t0', () => { g.cine.title('BEATEN', `${T.name} · ${o.name}`, 'who'); g.audio.bigCollect(); }); if (Math.random() < 0.5) this.confetti(kip, 1);
        const shot = (w) => { const a = yaw + Math.PI + (0.75 - t * 0.16) * w; return S.clear(S.head(1.0), kip.clone().add(V3(Math.sin(a) * 3, -0.35, Math.cos(a) * 3))); }; once('side', () => { /* the roomier side; she's on the far one */ ev.w = shot(cs).distanceTo(kip) > 2.6 ? cs : shot(-cs).distanceTo(kip) > shot(cs).distanceTo(kip) + 0.4 ? -cs : cs; }); const q = shot(ev.w), l = S.head(0.85); g.cine.glide([q, l, q, l, 46], 1, 1); }
      else if (i < drop) g.cine.frame(face, to.clone().addScaledVector(sd, (i % 2 ? 0.45 : 0.1) * cs).normalize(), 2.4 - (o.id === 'shelly' ? 0.6 : 0), 0.06, t);
      else if (i === drop) { const L = gift ? spot.clone().add(V3(0, 0.75, 0)) : S.mox.clone(); g.cine.frame(L, to.clone().multiplyScalar(gift ? 0 : 0.6).addScaledVector(sd, cs).normalize(), gift ? 3.3 : 2, 0.25, t, 0.03); }
      else if (i === drop + 1) g.cine.frame(S.head(), to.clone().negate().addScaledVector(sd, 0.45 * cs).normalize(), 2.0, 0.05, t);
      else { pose.cheer = Math.min(1, t * 3); n.g.position.y = at.y + (o.id === 'shelly' ? 0 : Math.abs(Math.sin(t * 7 + 1)) * 0.16); if (Math.random() < 0.5) this.confetti(at.clone().lerp(kip, 0.5), 1); const mid = at.clone().lerp(kip, 0.5).add(V3(0, 1.0, 0)); g.cine.frame(mid, sd.clone().multiplyScalar(cs).add(V3(0, 0.05, 0)).normalize(), 3.7, 0.1, t, 0.03); }
    }, onDone: () => { g.scene.remove(beam); if (gift) g.scene.remove(gift); pose.cheer = pose.point = pose.ride = 0; if (n.m.board && o.id === 'fig') n.m.board.rotation.set(0, 0, 0); n.staged = false; n.g.position.copy(at); n.g.rotation.set(0, home, 0); S.end(); g.save(); done?.(); } });
  }

  // how they take it
  react(id, n, t, at, yaw, once) {
    const g = this.g, G = n.g, p = n.m.pose, hop = (r, h) => { G.position.y = at.y + Math.abs(Math.sin(t * r)) * h; };
    if (id === 'dot') { hop(8, t < 1.6 ? 0.35 : 0); p.cheer = t < 1.8 ? 1 : 0; } // delighted
    else if (id === 'vex') { G.rotation.x = 0.42 * Math.sin(Math.min(1, t / 1.6) * Math.PI); p.ride = t < 1.6 ? 0.8 : 0; } // a deep bow, wings out
    else if (id === 'penny') { G.rotation.y = yaw + Math.min(1, t / 0.8) * Math.PI * 2; p.point = t > 0.9 && t < 2.4 ? 1 : 0; once('tw', () => g.audio.tone(2600, 2900, 0.5, 'square', 0.05)); }
    else if (id === 'gully') { const k = Math.floor(t / 0.45); hop(7, t < 1.4 ? 0.14 : 0); p.cheer = t < 1.5 ? 1 : 0; if (t < 1.4) once('st' + k, () => { g.fx.addShake(0.18); g.audio.tone(80, 40, 0.15, 'sine', 0.2); g.fx.dust(at.clone(), 4); }); }
    else if (id === 'bramble') { G.rotation.x = 0.2 * Math.max(0, Math.sin(t * 3)) * (t < 2 ? 1 : 0); } // slow nods: high praise
    else if (id === 'gus') { p.cheer = t < 2 ? 0.5 + 0.5 * Math.sin(t * 16) : 0; G.rotation.z = Math.sin(t * 5) * 0.06; } // applause, flippers
    else if (id === 'shelly') { p.cheer = Math.min(1, t * 0.18); } // she's getting there
    else if (id === 'bea') { G.rotation.y = yaw + (t < 1.1 ? t / 1.1 * Math.PI * 4 : 0); hop(10, t < 1.1 ? 0.2 : 0); }
    else if (id === 'rivet') { p.cheer = t < 1.4 ? 1 : 0; once('fw', () => { g.audio.tone(980, 1010, 0.4, 'square', 0.05); g.audio.tone(1240, 1270, 0.8, 'square', 0.05, 0.5); }); if (t < 1.6) g.fx.spawn(at.clone().add(V3((Math.random() - 0.5) * 1.4, 0.2, (Math.random() - 0.5) * 1.4)), V3(0, 1.6, 0), 0xf0e8e4, 1.2, 4, 0.6, 2, 0); }
    else if (id === 'fig') { hop(3.6, t < 0.87 ? 0.7 : 0); if (n.m.board) n.m.board.rotation.z = t < 0.87 ? t / 0.87 * Math.PI * 2 : 0; }
    else { const b = Math.floor(t / 0.36); if (t < 2.4) once('b' + b, () => { g.audio.tone(70, 40, 0.18, 'sine', 0.24); if (b % 2) g.audio.noise(0.08, 3000, 0.12, 'highpass'); g.fx.ring(at.clone().add(V3(0, 0.1, 0)), COL[b % 3], 3); }); hop(8.7, t < 2.4 ? 0.25 : 0); p.cheer = b % 4 > 1 ? 1 : 0; }
  }
}
