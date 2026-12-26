// THE CRAB WHO WANTS TO BE LIKE HIM (Lou). One of Nia's crabs under a red bottle cap that is too big for him, too. He does what Tolly does, one beat later. Only in the scenes, never while one plays, never in the way.
// It listens and nobody has to call it: 'cine:beat' {id, n: 2} = Tolly's face is in the picture (cine/arrive.js), n 3 = it is over. Any skip and he is gone in the same picture.
import * as THREE from 'three';
import { part, merge, sph, cyl, cone, tor, taper, charMaterial } from '../chars/build.js';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = t => { t = clamp(t); return t * t * (3 - 2 * t); }, seg = (t, a, b) => clamp((t - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k, bump = (t, a, b) => Math.sin(seg(t, a, b) * Math.PI), PI = Math.PI, SIZE = 1.08, SIT = .512, OVER = -.078;      // where the cap sits, and how far it slips over his eyes
const stand = () => ({ x: 0, y: 0, roll: 0, pitch: 0, sq: 1, cap: 0, capRoll: 0, claw: 0, kick: 0, blink: 0, up: 0, side: 0, dig: 0, wide: 1 });
// s = seconds since Tolly's face. x along the picture away from Tolly, everything else on the spot
const DO = {
  mesas(s, S) { S.up = .5 * ss(s / .3); const h = bump(s, .68, .92), h2 = bump(s, 1.0, 1.22); S.y = h * .42 + h2 * .26; S.claw = clamp(ss(s / .5) * .3 + h + h2); S.sq = 1 - bump(s, .58, .68) * .25 - bump(s, .92, 1.0) * .2; S.cap = (h + h2) * .12 - (s > 1.22 ? -OVER * ss(seg(s, 1.22, 1.32)) : 0); S.wide = 1.15; },
  // he is what falls on his head at .45
  wrecks(s, S) { if (s < .45) { const k = s / .45; S.x = -1; S.y = lerp(5.6, 1.5, k * k); S.pitch = k * 9; S.kick = 1; S.claw = 1; return; } const k = seg(s, .45, .82); S.x = lerp(-1, 0, k); S.y = (1 - k) * 1.5 + bump(s, .45, .82) * .5; S.roll = PI * ss(k); S.kick = s < 1.12 ? 1 : 0; S.claw = .8; if (s > .82) { S.y = .30; S.sq = 1 - bump(s, .82, .94) * .3; } const f = seg(s, 1.12, 1.3); if (f > 0) { S.roll = PI * (1 - ss(f)); S.y = .30 * (1 - f) + Math.sin(f * PI) * .35; S.claw = .3; S.cap = OVER * ss(seg(s, 1.3, 1.36)); } },
  deep(s, S) { S.blink = s < .5 || (s > .66 && s < .74) ? 1 : 0; const d = seg(s, .82, 1.45); S.side = Math.sin(d * PI * 2) * .5; S.cap = -.05 * ss(d); S.roll = s > .9 ? Math.sin(s * 60) * .03 : 0; S.wide = s > .8 ? 1.25 : 1; S.x = -.32 * ss(seg(s, .95, 1.3)); },      // and moves up closer to Tolly
  cathedral(s, S) { const up = ss(seg(s, .2, .85)), f = seg(s, .95, 1.2); S.up = up; S.pitch = -.35 * up - 1.3 * f * f; S.y = .16 * f; S.wide = lerp(1, 1.3, up); S.kick = f > .3 ? 1 : 0; S.claw = f > 0 ? .9 : .1; S.sq = 1 - bump(s, 1.2, 1.32) * .2; },
  // the sea is home: he digs himself out beside Tolly, and for the first time the cap FITS (Pip). He sways, then he waves
  home(s, S) { S.dig = 1 - ss(seg(s, 1.0, 1.35)); S.cap = .02 + bump(s, 1.35, 1.6) * .06; S.up = .55 * ss(seg(s, 1.5, 1.8)); S.side = -.35 * ss(seg(s, 1.5, 1.8)); S.y = s > 3 ? Math.abs(Math.sin((s - 3) * 3.2)) * .07 : 0; S.claw = s > 3 ? .5 + Math.sin(s * 3.2) * .25 : .1; S.roll = s > 3 ? Math.sin(s * 3.2) * .09 : 0; S.wide = 1.08; },
  wave(s, S) { S.cap = .02; S.up = ss(s / .6); S.claw = 1 + Math.sin(s * 11) * .22; S.y = Math.abs(Math.sin(s * 5.5)) * .1; S.wide = 1.2; },
  hermit(s, S) { S.up = .8 * ss(s / .3); S.wide = 1 + .3 * ss(s / .4); S.dig = ss(seg(s, .75, 1.05)); S.cap = 0; S.claw = .15; },
};
DO.peal = DO.hermit;
export function makeNip(G) {
  let o = null, id = null, s = 0, t = 0, out = 0; const at = new THREE.Vector3(), right = new THREE.Vector3(), d = new THREE.Vector3();
  function build() {
    const root = new THREE.Group(), tilt = new THREE.Group(), mat = charMaterial(G, { rough: .5, env: .45, rim: .5 }), add = (g, p = tilt) => { const m = new THREE.Mesh(g, mat); m.castShadow = true; p.add(m); return m; }; root.name = 'nip'; root.add(tilt); root.scale.setScalar(SIZE);
    const RED = 0xc4482f, legs = [-1, 1].map(q => add(merge([0, 1, 2].map(i => part(taper([[q * .17, .15, (i - 1) * .11], [q * .34, .22, (i - 1) * .16], [q * .42, 0, (i - 1) * .22]], () => .024, 6, 5), 0xa83a28)))));
    const body = add(merge([part(sph(.2, 14, 9), (c, x, y, z) => c.set(Math.sin(x * 40) * Math.sin(z * 40) > .4 ? 0xe8a878 : RED), { p: [0, .17, 0], s: [1.25, .66, .95] }), ...[-1, 1].map(q => part(cyl(.013, .018, .14, 5), RED, { p: [q * .078, .32, .11] }))]));
    const eyes = add(merge([-1, 1].flatMap(q => [part(sph(.05, 10, 8), 0xfff0d8, { p: [q * .078, 0, 0] }), part(sph(.028, 8, 6), 0x120a18, { p: [q * .078, .004, .032] }), part(sph(.009, 5, 4), 0xffffff, { p: [q * .078 + .012, .018, .056] })]))); eyes.position.set(0, .4, .11);
    const claws = [-1, 1].map(q => { const m = add(merge([part(sph(.09, 10, 8), 0xe06a44, { p: [q * .05, .02, .08], s: [.8, .8, 1.3] }), part(cone(.042, .15, 6), 0xf2d8b0, { p: [q * .02, .05, .22], r: [PI / 2, 0, 0] }), part(cone(.034, .13, 6), 0xf2d8b0, { p: [q * .075, .015, .21], r: [PI / 2, 0, 0] })])); m.position.set(q * .2, .18, .1); return m; });
    const teeth = []; for (let i = 0; i < 15; i++) { const a = i / 15 * PI * 2; teeth.push(part(cyl(.021, .026, .085, 5), 0xd62a22, { p: [Math.sin(a) * .182, -.04, Math.cos(a) * .182] })); }
    const cap = add(merge([part(cyl(.165, .185, .03, 20), 0xff3b2f), part(cyl(.186, .19, .06, 20, true), 0xe0322a, { p: [0, -.035, 0] }), ...teeth, part(cyl(.1, .1, .008, 16), 0xfff0d2, { p: [0, .019, 0] }), part(tor(.06, .012, 5, 14), 0xff3b2f, { p: [0, .026, 0], r: [PI / 2, 0, 0] })])); G.scene.add(root); return { root, tilt, body, legs, eyes, claws, cap, mat };
  }
  function place() { // beside him in the picture, on whichever side there is ground, a little nearer to the lens
    const P = G.player.pos, c = G.camera; right.set(1, 0, 0).applyQuaternion(c.quaternion).setY(0).normalize(); d.subVectors(c.position, P).setY(0).normalize(); let ok = null; o.root.scale.setScalar(id !== 'home' && c.aspect < 1 ? SIZE * .72 : SIZE); if (id === 'home') { o.q = -1; o.gx = P.x - right.x * .82 + d.x * .5; o.gy = P.y; o.gz = P.z - right.z * .82 + d.z * .5; o.root.rotation.y = Math.atan2(d.x, d.z) + .45; return true; } const up = c.aspect < 1; o.w = up ? .36 : .98; o.f = up ? .80 : id === 'hermit' || id === 'peal' ? -.35 : .30;      /* upright there is no room beside him: then half before him (Gil), and smaller, or the edge cuts him in half (Lou) */ const free = up && at.set(1, 0, 0).applyQuaternion(c.quaternion).dot(o.root.position.subVectors(P, c.position)) > .06 ? -1 : 1;      /* upright on the side where the picture has room (Lou) */ for (const q of [free, -free]) { at.copy(P).addScaledVector(right, q * o.w).addScaledVector(d, o.f);      /* before the Hermit further back, so that one sees the cap lie there */ const g = G.physics.groundAt(at.x, P.y + 1.2, at.z, 2.4); if (g && Math.abs(g.point.y - P.y) < .45) { at.y = g.point.y; ok = q; break; } } if (!ok) return false; o.q = ok; o.gx = at.x; o.gy = at.y; o.gz = at.z; o.root.rotation.y = Math.atan2(d.x, d.z) - ok * .35; return true;
  }
  G.events.on('cine:beat', e => { if (e.n === 2 && DO[e.id]) { id = e.id; s = 0; out = 0; o ??= build(); o.fresh = true; api.frame(0); } else if (e.n === 3 && id) out = .001; else if (e.n < 2) hide(); });
  G.events.on('story', e => { if (e.step === 'rest') { id = 'home'; s = 0; out = 0; o ??= build(); o.fresh = true; } else if (e.step === 'bridge' && id === 'home') { id = 'wave'; s = 0; } else if (e.step === 'end' || e.step === 'calm') hide(); });
  function hide() { id = null; if (o) o.root.visible = false; }
  G.events.on('level:unload', hide);
  const api = {
    get on() { return !!id; }, get object() { return o?.root; }, hide,
    frame(real) {
      if (!id) return; t += real; s += real; if (id === 'home' || id === 'wave' ? !G.chars.storyOn : G.game.state !== 'cutscene' && !out) return hide(); if (o.fresh) { o.fresh = false; if (!place()) return hide(); } o.root.visible = true; const S = stand(); DO[id](s, S);
      if (out) { out += real; S.dig = Math.max(S.dig, ss(out / .35)); if (out > .45) return hide(); }         // he is Tolly's now: the crab digs himself in
      const w = S.kick ? Math.sin(t * 38) * .5 : 0; o.root.position.set(o.gx + right.x * o.q * S.x * (o.w ?? .98) * (S.x < 0 ? 1 : 0), o.gy, o.gz + right.z * o.q * S.x * (o.w ?? .98) * (S.x < 0 ? 1 : 0)); if (S.x < 0) o.root.position.addScaledVector(d, (o.f ?? .30) * S.x);
      o.tilt.position.y = (S.y - S.dig * .75) / SIZE; o.tilt.rotation.set(S.pitch, 0, S.roll); const y = S.sq * (1 + Math.sin(t * 3) * .02); o.tilt.scale.set(1 / Math.sqrt(y), y, 1 / Math.sqrt(y)); o.eyes.scale.set(S.wide, S.blink ? .08 : S.wide, S.wide); o.eyes.rotation.set(-S.up * .7, S.side, 0); for (const i of [0, 1]) { const q = i ? 1 : -1; o.legs[i].rotation.z = q * w * .8; o.claws[i].rotation.set(-S.claw * 1.5, q * .25, q * S.claw * .3); o.claws[i].position.y = .18 + S.claw * .1; }
      o.cap.position.set(0, SIT + S.cap + S.dig * .245, .05); o.cap.rotation.set(.06 - S.up * .12, t * .0, -.05 + Math.sin(t * 2.1) * .02);
    },
  };
  return api;
}
