// padfeel.js (voss): what a controller feels like in the hands. Right stick with weight, aim help for sticks only, flick to switch
// target, a pull towards the seam, and rumble with a character per event. Okafor's pad code fills input.rx, input.ry, input.pad.
import { G, on, clamp, dist, angDiff, yawTo } from './state.js';
import { input } from './input.js';
import { hostile, aimRay, focus, isGun } from './combat.js';
import { sees } from './guns.js';

export const seen = () => prey;                                          // for tests
export const helps = () => !!opt('aimAssist', true);
export const FEEL = {                                                   // every number in one place, tuned by hand
  dead: .13, full: .96, curve: 1.8, yaw: 3.1, pitch: 2.0,               // radians a second at full tilt
  ramp: { at: .94, wait: .1, time: .5, gain: .75 },                     // held at the rim, the turn speeds up
  aimYaw: 1.55, aimPitch: 1.05, scoped: .72, seam: .6,                  // slower with a gun up, a rifle up, a trunk in front
  help: { cone: .16, slow: .6, follow: .62, snap: .16, snapPull: 9, seamCone: .5, seamPull: 2.6 },
  flick: { from: .35, to: .72, within: .17, rest: .28 },
};
const opt = (k, d) => G.opts?.[k] ?? d, isPad = () => input.device === 'pad';
const out = { yaw: 0, pitch: 0, active: false }; let rim = 0, sy = 0, sp = 0, aimed = false, snapT = 0, prey = null, preyT = 0, lastYaw = 0, lastPitch = 0;

/** Stick to camera. Returns radians to add this frame: {yaw, pitch, active}. dt is real time, so hit-stop never freezes the view. */
export function look(dt) {
  out.yaw = out.pitch = 0; out.active = false; if (!isPad() || G.mode !== 'play') { rim = sy = sp = 0; prey = null; return out; }
  const p = G.player, x = input.rx || 0, y = input.ry || 0, raw = Math.hypot(x, y), m = clamp((raw - FEEL.dead) / (FEEL.full - FEEL.dead)), k = m > 0 ? Math.pow(m, FEEL.curve) / raw : 0;
  rim = m >= FEEL.ramp.at && !p.aiming ? rim + dt : 0; const fast = 1 + FEEL.ramp.gain * clamp((rim - FEEL.ramp.wait) / FEEL.ramp.time), sens = opt('padSens', 1) * (p.aiming && p.weapon === 'rifle' ? FEEL.scoped : 1) * (focus.node && focus.near && !p.aiming ? FEEL.seam : 1);
  let vy = x * k * (p.aiming ? FEEL.aimYaw : FEEL.yaw) * fast * sens, vp = y * k * (p.aiming ? FEEL.aimPitch : FEEL.pitch) * sens * (opt('invertY', false) ? -1 : 1);
  if (opt('aimAssist', true) && !p.target) { const h = help(p, dt, m); vy *= h.slow; vp *= h.slow; out.yaw += h.yaw; out.pitch += h.pitch; }
  const up = 1 - Math.exp(-dt * 26); sy = m > 0 ? sy + (vy - sy) * up : 0; sp = m > 0 ? sp + (vp - sp) * up : 0;      // a hair of weight going in, none coming out
  out.yaw -= sy * dt; out.pitch += sp * dt; out.active = m > .02; return out;
}
/** Yaw and pitch from the middle of the screen to a point, in camera terms. */
function off(x, y, z) { const r = aimRay(), dx = x - r.x, dy = y - r.y, dz = z - r.z, L = Math.hypot(dx, dy, dz) || 1; return { bear: Math.atan2(dx, dz), elev: Math.asin(clamp(dy / L, -1, 1)), yaw: angDiff(Math.atan2(r.dx, r.dz), Math.atan2(dx, dz)), pitch: Math.asin(clamp(r.dy, -1, 1)) - Math.asin(clamp(dy / L, -1, 1)), L }; }
const none = { slow: 1, yaw: 0, pitch: 0 };
function help(p, dt, m) {
  const H = FEEL.help, r = { slow: 1, yaw: 0, pitch: 0 };
  if (isGun(p.weapon)) {
    if ((preyT -= dt) <= 0) { preyT = .12; const old = prey; prey = null; let bs = H.cone; for (const e of G.enemies) { if (!hostile(p, e) || e.hidden || dist(p, e) > 70) continue; const o = off(e.x, (e.y || 0) + 1.2, e.z), a = Math.hypot(o.yaw, o.pitch); if (a < bs && sees(p, e, 70)) { bs = a; prey = e; } } if (prey !== old && prey) { const o = off(prey.x, (prey.y || 0) + 1.2, prey.z); lastYaw = o.bear; lastPitch = o.elev; } }
    if (p.aiming && !aimed) snapT = H.snap; aimed = p.aiming; if (!prey || prey.dead) return none;
    const o = off(prey.x, (prey.y || 0) + 1.2, prey.z), a = Math.hypot(o.yaw, o.pitch), wide = Math.max(.022, Math.atan2(.62, o.L)), near = clamp(1 - (a - wide) / (wide * 2.4));
    r.slow = 1 - (1 - H.slow) * near * (p.aiming ? 1 : .6);
    if (p.aiming && snapT > 0) { snapT -= dt; const q = 1 - Math.exp(-H.snapPull * dt); r.yaw += o.yaw * q; r.pitch += o.pitch * q; }                             // raising the gun near somebody settles on them
    else if (near > 0 && (m > .02 || Math.hypot(input.mx, input.my) > .1)) { r.yaw += clamp(angDiff(lastYaw, o.bear), -.06, .06) * H.follow * near; r.pitch -= clamp(o.elev - lastPitch, -.05, .05) * H.follow * near; }   // the view goes along with THEIR movement, never against your thumb, and only while your thumbs are working
    lastYaw = o.bear; lastPitch = o.elev; return r;
  }
  aimed = false; const n = focus.node;
  if (n?.sweet && focus.near) { const o = off(n.sweet.x, n.sweet.y, n.sweet.z), a = Math.hypot(o.yaw, o.pitch); if (a < H.seamCone) { const q = 1 - Math.exp(-H.seamPull * (m > .02 ? 1 : input.hold.light ? .55 : 0) * dt); r.yaw = o.yaw * q; r.pitch = o.pitch * q; if (a < .06) r.slow = .55; } }   // it leans to the seam while you work, but arriving in time is still up to you
  return r;
}

/** Right stick flicked while locked on: the next one that way. Returns the new target or null. */
let quiet = 0, swung = 0;
export function flick(dt, cands) {
  if (!isPad()) return null; const x = input.rx || 0, y = input.ry || 0, m = Math.hypot(x, y); swung -= dt; if (m < FEEL.flick.from) { quiet = FEEL.flick.within; return null; } quiet -= dt;
  if (m < FEEL.flick.to || quiet <= 0 || swung > 0 || Math.abs(x) < Math.abs(y) * .7) return null; quiet = 0; swung = FEEL.flick.rest;
  const p = G.player, cur = yawTo(p, p.target), side = Math.sign(x); let b = null, bs = 2.4; for (const e of cands) { if (e === p.target) continue; const a = -angDiff(cur, yawTo(p, e)) * side, s = a + dist(p, e) * .02; if (a > .03 && s < bs) { bs = s; b = e; } } if (b) rumble('tick'); return b;
}

// ---- rumble. [start ms, length ms, heavy motor 0..1, light motor 0..1, right trigger 0..1]. A louder event is never cut short by a quieter one.
const R = {
  tick: [1, [0, 18, 0, .35]], deny: [1, [0, 30, .3, 0], [60, 30, .3, 0]], dry: [2, [0, 16, 0, .7]], step: [0, [0, 12, .05, .06]],
  chop: [3, [0, 42, .32, .45]], mine: [3, [0, 30, .18, .85]], clank: [3, [0, 26, .5, .3], [48, 70, .06, .4]], rustle: [2, [0, 36, 0, .22]], sweet: [4, [0, 55, .8, .9], [82, 46, 0, .65]], timber: [6, [0, 90, .55, .7], [780, 260, 1, .5], [1040, 160, .3, .1]],
  hit: [4, [0, 48, .45, .4]], hitHeavy: [5, [0, 110, .95, .6]], kill: [6, [0, 130, 1, .7], [170, 60, .3, 0]], block: [5, [0, 24, .1, 1], [40, 60, .4, .5]], dodged: [4, [0, 26, 0, .55], [58, 26, 0, .8]],
  hurt: [7, [0, 130, .8, .3], [160, 100, .32, .05]], hurtHeavy: [8, [0, 300, 1, .75], [300, 200, .35, .1]], died: [9, [0, 500, 1, .5], [560, 700, .3, 0]], spent: [4, [0, 180, .22, .25], [230, 180, .14, .12]], heart: [1, [0, 55, .3, 0], [170, 55, .18, 0]],
  pipegun: [7, [0, 140, 1, 1, 1], [140, 150, .35, .06]], rifle: [6, [0, 62, .75, 1, .7], [62, 50, .2, 0]], reload: [2, [0, 14, .1, .5]], fuse: [2, [0, 22, 0, .3]], blast: [9, [0, 380, 1, 1], [380, 520, .5, .12]],
  hook: [5, [0, 60, .7, .9], [90, 40, .3, .4]], taut: [2, [0, 90, .16, .3]], wave: [9, [0, 900, 1, 1], [900, 700, .45, .2]], knock: [7, [0, 170, 1, .4], [190, 120, .35, .1]], parted: [6, [0, 40, .2, 1]],
  horn: [3, [0, 900, .22, 0]], ferry: [8, [0, 900, .4, .3], [900, 320, 1, .7], [1220, 900, .28, .05]], door: [2, [0, 26, .25, .2]], built: [3, [0, 40, .5, .25], [70, 24, .1, .4]],
};
const motorOn = () => !!(input.pad && input.pad.on !== false && (input.pad.vibrationActuator || input.pad.hapticActuators?.length));
let play = null;                                                       // {steps, i, t, pr, k, end}
const motor = (ms, strong, weak, trig = 0) => {                       // one effect at a time per pad, so the trigger kick rides in the same call
  const p = input.pad, a = p?.vibrationActuator, o = { duration: ms, startDelay: 0, strongMagnitude: clamp(strong), weakMagnitude: clamp(weak) };
  try { if (a?.playEffect) { const t = trig > 0 && a.effects?.includes?.('trigger-rumble'); a.playEffect(t ? 'trigger-rumble' : 'dual-rumble', t ? { ...o, leftTrigger: 0, rightTrigger: trig } : o)?.catch?.(() => {}); } else p?.hapticActuators?.[0]?.pulse?.(clamp(Math.max(strong, weak)), ms)?.catch?.(() => {}); } catch { /* not this pad */ }
};
export function rumble(name, k = 1) {
  const r = R[name]; if (!r || k < .05 || !isPad() || !motorOn() || !opt('rumble', true)) return false; if (play && play.pr > r[0]) return false;
  play = { steps: r.slice(1), i: 0, t: 0, pr: r[0], k: Math.min(1, k) }; step(0); return true;
}
export function stop() { if (play) motor(1, 0, 0); play = null; input.pad?.vibrationActuator?.reset?.()?.catch?.(() => {}); }
function step(ms) { if (!play) return; play.t += ms; while (play.i < play.steps.length && play.t >= play.steps[play.i][0]) { const [, len, s, w, trig] = play.steps[play.i++]; motor(len, s * play.k, w * play.k, trig); play.end = play.t + len; } if (play.i >= play.steps.length && play.t >= play.end) play = null; }

const away = (o, r) => (o && G.player ? clamp(1 - Math.hypot(o.x - G.player.x, o.z - G.player.z) / r) : 0); let beat = 0, wired = false;
function wire() {
  wired = true; const me = (a) => a === G.player, W = { trunk: 'chop', ore: 'mine', scrapore: 'mine', barrel: 'clank', fibre: 'rustle' };
  on('worked', ({ node, sweet, streak, done }) => rumble(done && node.kind === 'trunk' ? 'timber' : sweet ? 'sweet' : W[node.kind] || 'chop', sweet && !done ? .7 + Math.min(.3, streak * .06) : 1));
  on('hit', ({ attacker, target, heavy, blocked, dmg }) => { if (me(target)) rumble(heavy ? 'hurtHeavy' : 'hurt', .55 + Math.min(.45, dmg / 40)); else if (me(attacker) && !isGun(G.player.weapon)) rumble(blocked ? 'block' : target.dead ? 'kill' : heavy ? 'hitHeavy' : 'hit'); });
  on('hitmark', ({ kill, head }) => { if (kill) rumble('kill', .8); else if (head) rumble('hit', .7); }); on('dodged', ({ by }) => me(by) && rumble('dodged')); on('playerDied', () => rumble('died')); on('spent', () => rumble('spent')); on('dry', () => rumble('dry')); on('denied', () => rumble('deny'));
  on('shot', ({ by, gun }) => { if (me(by)) rumble(gun); }); on('reload', () => rumble('reload')); on('beep', (c) => rumble('fuse', away(c, 14))); on('blast', (c) => rumble('blast', Math.sqrt(away(c, 60))));
  on('lineBit', ({ line: l }) => { if (me(l.by)) rumble('hook'); else if (l.to.plot !== undefined && l.to.plot === G.player.deck) rumble('knock', .8); }); on('doorOff', ({ by }) => me(by) && rumble('wave', .7)); on('lineCut', ({ line: l }) => me(l.by) && rumble('parted')); on('waveHit', () => rumble('wave')); on('bump', ({ a, b, speed }) => { const d = G.player.deck; if (d != null && (a?.plot === d || b?.plot === d)) rumble('knock', clamp(speed / 3, .3, 1)); }); on('lineTaut', ({ line: l }) => me(l.by) && rumble('taut'));
  on('horn', () => rumble('horn')); on('ferryDown', () => { const q = G.ferryAt || null; rumble('ferry', q ? Math.max(.25, away(q, 160)) : .6); }); on('placed', ({ actor }) => me(actor) && rumble('built')); on('door', ({ piece }) => away(piece, 5) > 0 && rumble('door', .8));
  globalThis.addEventListener?.('blur', stop); globalThis.document?.addEventListener?.('visibilitychange', () => document.hidden && stop());
}
export function update(dt) {                                            // called by camera.js with real time
  if (!wired) wire(); if (play && !motorOn()) play = null; step(dt * 1000); const p = G.player;
  if (p && !p.dead && G.mode === 'play' && p.hp < p.maxHp * .25) { if ((beat -= dt) <= 0) { beat = .75 + p.hp / p.maxHp * 1.6; rumble('heart'); } } else beat = 0;
  if (!opt('rumble', true) && play) stop();
}
