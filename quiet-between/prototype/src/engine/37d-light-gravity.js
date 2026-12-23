// ---------------------------------------------------------------- light gravity: on her feet, with less and less holding them down
// The ride up Spoke Seven. It starts at the Floor's nine tenths of a g and ends at nothing, and the body has to show it all the way:
//   standing   her heels come up, then she's on her toes, then every breath lifts her off them
//   walking    steps turn into bounds; in the air she can't steer, and on the deck there's not much to stop with
//   striking   whatever goes into him goes into her: she's pushed back off a blow that lands, and carried round by one that doesn't
//   everybody  the same goes for them. A knock that would have staggered a man sends him up the wall
// A level turns it on with G.lite = true and moves G.gravity. k is how much of her weight has gone (0 all there, 1 none left).
const LITE = {
  k: 0, y: 0, v: 0, a: 0, foot: 0, side: 1, pitch: 0, pv: 0, twist: 0, tv: 0, hurt: false, hinted: false,
  full: 8.8, head: 1.85, // the Floor's weight; how much room she needs over her feet
  tick(dt) { const p = player, was = this.k; this.k = G.lite && !ZG.on && !G.zeroG ? clamp(1 - G.gravity / this.full, 0, 1) : 0; if (!this.k) { if (was && !ZG.on) { this.reset(); p.fy = 0; } return; }
    const down = ['down', 'ragdoll', 'getup'].includes(p.state); if (down) { this.y = this.v = 0; p.fy = 0; }
    if (p.state === 'hit') { if (!this.hurt) { this.hurt = true; this.v += this.k * 1.1; this.pv -= this.k * 2.4; } } else this.hurt = false; },
  reset() { this.y = this.v = this.a = this.foot = this.pitch = this.pv = this.twist = this.tv = 0; },
  // how much of a hold her feet have: all of it at full weight, next to none in the air
  grip() { return this.k < .04 ? 1 : this.y > .03 ? .05 : lerp(1, .24, Math.pow(this.k, 1.4)); },
  stride() { return this.y > .05 ? .3 : 1; },
  // up and down. Called once she's been moved across the floor; (bx, bz) is where she was
  rise(dt, bx, bz) { const p = player, k = this.k; if (!k) return; const g = G.gravity, up = !['down', 'ragdoll', 'getup', 'vault'].includes(p.state);
    if (this.y <= 0 && this.v <= 0) { this.y = 0; this.v = 0; this.foot += dt; if (up && k > .12) {
      if (p.speed > .6 && p.wishM > .3 && this.foot > .07 && (p.state === 'idle' || p.state === 'run')) { this.v = this.hop(.7 + .34 * p.speed); this.side = -this.side; }
      else if (k > .72 && this.foot > .5) this.v = (k - .6) * .95; } } // a breath's enough
    if (this.v > 0 || this.y > 0) { this.foot = 0; this.v -= g * dt; this.y += this.v * dt; const top = ceilingAt(p.x, p.z) - this.head; if (this.y > top) { this.y = top; this.v = -Math.abs(this.v) * .3; this.pv += .8; }
      if (this.y <= 0) { if (this.v < -.9) puff(p.x, .05, p.z, DUST, 2, .5, .7, .3); this.y = 0; this.v = 0; } }
    // the wall gives back what it's given
    if (k > .2 && Math.hypot(p.vx, p.vz) > .8) { const ix = p.vx * dt, iz = p.vz * dt; if (Math.abs(ix) > .004 && Math.abs(p.x - bx) < Math.abs(ix) * .3) { p.vx *= -.45 * k; this.pv += .5 * k; } if (Math.abs(iz) > .004 && Math.abs(p.z - bz) < Math.abs(iz) * .3) { p.vz *= -.45 * k; this.pv += .5 * k; } }
    p.fy = this.y; },
  // how hard the deck throws somebody up off an ordinary step: never higher than half a metre, but at a tenth of a g that's two seconds in the air
  hop(v) { return Math.min(Math.pow(this.k, 1.4) * v, Math.sqrt(2 * G.gravity * .5)); },
  // is he at about her height? On an ordinary floor that only means on it
  near(e) { return this.k ? Math.abs(e.y - this.y) < .75 : e.y < .3; },
  // a strike begins: at someone who's further up than she is, she goes up to meet him
  leap(t) { const k = this.k; if (k < .15) return; const dy = t ? (t.y || 0) - this.y : 0; this.v = Math.max(this.v, dy > .25 ? Math.min(3, dy * 1.9 + .4) * k : this.y > .5 ? this.v : this.hop(1.15)); },
  // and lands, or doesn't
  recoil(name, hit) { const k = this.k, room = clamp(1.3 - this.y, 0, 1); /* already up there: it turns her, it doesn't take her any higher */ if (k < .08 || name === 'throw' && !hit) return; const p = player, w = (.45 + (HIT_W[name] || .45)) * Math.pow(k, -.35), // it shows from about half weight
       f = facingVec(p.yaw), s = ['cross', 'heavy', 'elbow', 'roundhouse', 'lowkick'].includes(name) ? 1 : -1;
    if (hit) { p.vx = p.vx * (1 - k) - f[0] * w * k * 3.1; p.vz = p.vz * (1 - k) - f[1] * w * k * 3.1; this.v += this.hop(w * 1.1) * room; this.pv -= k * w * 3.6; this.tv += s * k * w * 1.1; }
    else { p.vx += f[0] * k * 1.1; p.vz += f[1] * k * 1.1; this.v += this.hop(w * .5) * room; this.pv += k * w * 2.4; this.tv += s * k * w * 5; }
    if (!this.hinted && hit && k > .3) { this.hinted = true; hint('Getting light \u00b7 every blow pushes you back as well', 5); } },
  // what a blow adds to somebody who hardly weighs anything
  push() { return 1 + this.k * .55; }, lift() { return this.k * this.k * 1.5; },
  // the car goes over a joint in the rail, and everything in it that isn't held down goes up
  jolt(j) { const k = this.k; if (this.y <= 0 && !['down', 'ragdoll'].includes(player.state)) { this.v = Math.max(this.v, j * Math.pow(k, .8)); this.pv += k * .5; } for (const e of enemies) if (e.y <= 0 && e.alive) e.vy = Math.max(e.vy, j * Math.pow(k, .8));
    if (k > .25) for (const h of ragdolls) if (h.rd && h.rd.on) { h.rd.sleep = false; h.rd.still = 0; for (const q of h.rd.list) q.o.y -= j * .8 / 120; } },
  // her shape: t is the pose about to be drawn
  pose(t, dt) { const k = this.k, p = player; if (!k) return; this.a = damp(this.a, tmS(.015, .16, this.y), 12, dt); const a = this.a, st = p.state, act = !!ACTIONS[st], T = G.t, sw = Math.sin(T * 1.15), sv = Math.cos(T * .83);
    const mix = (key, v, w) => { for (let i = 0; i < 3; i++) t[key][i] = lerp(t[key][i], v[i], w); };
    if (['dodge', 'vault', 'use', 'down', 'ragdoll', 'getup'].includes(st)) return;
    // off it: nothing under them, so they trail. One leads when she's bounding; a kick keeps its own leg
    const go = clamp(p.speed / 4, 0, 1) * (act ? 0 : 1), kick = /kick|teep|knee|house/.test(st), L = this.side > 0;
    const lead = [-.38 - .5 * go + sw * .06, 0, .07], trail = [.16 + .42 * go + sv * .07, 0, -.07], lk = .72 + .1 * go + sw * .06, tk = .86 + sv * .08;
    const legs = (s, v, kn, w) => { mix(s + 'Leg', [v[0], v[1], s === 'l' ? Math.abs(v[2]) : -Math.abs(v[2])], w); t[s + 'Knee'][0] = lerp(t[s + 'Knee'][0], kn, w); t[s + 'Ankle'][0] = lerp(t[s + 'Ankle'][0], .55, w); t[s + 'Toe'][0] = lerp(t[s + 'Toe'][0], .15, w); };
    if (act) { const u = clamp(p.st / (p.dur || .4), 0, 1), e = Math.sin(Math.PI * u); legs('l', [.3 + .25 * e, 0, .09], .7 + .3 * e, a * (kick ? .5 : .85)); if (!kick) legs('r', [.52 + .3 * e, 0, -.1], .85 + .3 * e, a * .85); }
    else { legs(L ? 'l' : 'r', lead, lk, a); legs(L ? 'r' : 'l', trail, tk, a); }
    t.crouch = lerp(t.crouch, 0, a);
    // arms: they come up by themselves, and she uses them to stay level
    const free = tmS(.2, .85, k) * (act ? 0 : 1) * (p.face ? .28 : 1); mix('lArm', [-.28 + sw * .1, 0, .62 + sv * .08], free); mix('rArm', [-.24 + sv * .1, 0, -.62 - sw * .08], free); mix('lFore', [-.62 + sv * .06, 0, 0], free); mix('rFore', [-.56 + sw * .06, 0, 0], free);
    t.spine[0] = lerp(t.spine[0], .05, free * .6); },
  // on the deck: up on the balls of her feet. Comes after the feet are planted (08b), because it's the planted foot that rises
  heels(t) { const k = this.k; this.toe = 0; if (!k || ['dodge', 'vault', 'down', 'ragdoll', 'getup'].includes(player.state)) return; const u = this.toe = tmS(.15, .7, k) * (1 - this.a) * (1 - .5 * clamp(player.speed / 3, 0, 1)); for (const s of ['l', 'r']) { t[s + 'Ankle'][0] += .62 * u; t[s + 'Toe'][0] -= .58 * u; } },
  // and how the whole of her is tipped. About her feet while they're down, about her middle once they're not
  tip(dt) { const k = this.k, p = player; if (!k && !this.a) return; const n = Math.max(1, Math.ceil(dt / .02)), h = dt / n, w = lerp(13, 2.4, k), z = lerp(1, .5, k); for (let i = 0; i < n; i++) { this.pv += (-this.pitch * w * w - 2 * z * w * this.pv) * h; this.pitch += this.pv * h; this.tv += (-this.twist * w * w - 2 * z * w * this.tv) * h; this.twist += this.tv * h; }
    const a = this.a, m = lerp(.16, .62, a); if (Math.abs(this.pitch) > m) { this.pitch = Math.sign(this.pitch) * m; this.pv *= .5; } this.twist = clamp(this.twist, -1.5, 1.5);
    if (['down', 'ragdoll', 'getup', 'dodge'].includes(p.state)) return; const c = .95 / (p.h.scale || 1) * a, T = p.h.tilt; T.rotation.x += this.pitch; T.rotation.y += this.twist * lerp(.25, 1, a); T.position.y += c * (1 - Math.cos(this.pitch)) + (this.toe || 0) * .085; T.position.z -= c * Math.sin(this.pitch); },
  // ---- the other people in the room
  foe(e, dt) { const k = this.k; if (!k || !e.alive) return; if (e.y <= 0 && e.vy <= 0) { e.ltT = (e.ltT || 0) + dt; if (k > .12 && e.state === 'idle' && !(e.wake > 0)) { if ((e.speed || 0) > .6 && e.ltT > .08) e.vy = this.hop(.6 + .28 * e.speed); else if (k > .72 && e.ltT > .7) e.vy = (k - .6) * .8; } } else e.ltT = 0; if (e.vy > 2.6) e.vy = 2.6; },
  foeGrip(e) { return this.k ? lerp(9, 1.6, this.k) : 9; },
  foePose(e, t, dt) { const k = this.k; if (!k) return t; const a = e.lta = damp(e.lta || 0, e.alive ? tmS(.02, .2, e.y) : 0, 10, dt), w = Math.sin(G.t * 1.3 + (e.phase0 || (e.phase0 = Math.random() * 6))); if (a < .02) return t; const hurt = e.state === 'stagger' || e.state === 'float';
    for (const [s, q, kn] of [['l', -.35 + w * .12, .75], ['r', .3 - w * .1, .95]]) { t[s + 'Leg'][0] = lerp(t[s + 'Leg'][0], hurt ? q - .45 : q, a); t[s + 'Knee'][0] = lerp(t[s + 'Knee'][0], kn, a); t[s + 'Ankle'][0] = lerp(t[s + 'Ankle'][0], .5, a); }
    if (hurt) for (const [s, z] of [['l', 1], ['r', -1]]) { t[s + 'Arm'][0] = lerp(t[s + 'Arm'][0], -.9 + w * .3, a * .8); t[s + 'Arm'][2] = lerp(t[s + 'Arm'][2], z * .9, a * .8); t[s + 'Fore'][0] = lerp(t[s + 'Fore'][0], -.5, a * .8); } t.crouch = lerp(t.crouch, 0, a); return t; },
  foeTip(e) { return this.k && e.y > .06 && e.state === 'stagger' ? -clamp(.35 + e.y * .5, 0, 1.15) * this.k : 0; },
};
