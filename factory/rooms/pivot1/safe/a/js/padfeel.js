// padfeel.js (voss): what a controller feels like in the hands. Right stick with weight, aim help for sticks only, flick to switch
// target, and rumble with a character per event. gamepad.js fills input.rx, input.ry and input.play(strong, weak, ms).
import { G, on, clamp, dist, angDiff, yawTo } from './state.js';
import { input } from './input.js';
import { OPT } from './options.js';
import { houses, hostile } from './combat.js';

export const helps = () => OPT.assist;
export const FEEL = {                                                   // every number in one place, tuned by hand
  dead: .13, full: .96, curve: 1.8, yaw: 3.1, pitch: 2.0,               // radians a second at full tilt
  ramp: { at: .94, wait: .1, time: .5, gain: .75 },                     // held at the rim, the turn speeds up
  help: { cone: .3, slow: .62, follow: .6 },
  flick: { from: .35, to: .72, within: .17, rest: .28 },
};
const isPad = () => input.device === 'pad';
const out = { yaw: 0, pitch: 0, active: false }; let rim = 0, sy = 0, sp = 0, last = null, lastBear = 0;

/** Stick to camera. Returns radians to add this frame: {yaw, pitch, active}. dt is real time, so hit-stop never freezes the view. */
export function look(dt) {
  out.yaw = out.pitch = 0; out.active = false; if (!isPad() || G.mode !== 'play') { rim = sy = sp = 0; last = null; return out; }
  const p = G.player, x = input.rx || 0, y = input.ry || 0, raw = Math.hypot(x, y), m = clamp((raw - FEEL.dead) / (FEEL.full - FEEL.dead)), k = m > 0 ? Math.pow(m, FEEL.curve) / raw : 0;
  rim = m >= FEEL.ramp.at ? rim + dt : 0; const fast = 1 + FEEL.ramp.gain * clamp((rim - FEEL.ramp.wait) / FEEL.ramp.time); let vy = x * k * FEEL.yaw * fast * OPT.padSens, vp = y * k * FEEL.pitch * OPT.padSens * (OPT.invert ? -1 : 1);
  if (OPT.assist && !p.target) {                                         // a little drag near a house, and the view goes along with it while your thumbs are working
    let b = null, bs = FEEL.help.cone; for (const h of houses()) if (hostile(p, h) && dist(p, h) < 22) { const a = Math.abs(angDiff(G.camYaw ?? p.yaw, yawTo(p, h))); if (a < bs) { bs = a; b = h; } }
    if (b) { const near = 1 - bs / FEEL.help.cone, bear = yawTo(p, b); vy *= 1 - (1 - FEEL.help.slow) * near; if (b === last && (m > .02 || Math.hypot(input.mx, input.my) > .1)) out.yaw += clamp(angDiff(lastBear, bear), -.06, .06) * FEEL.help.follow * near; lastBear = bear; } last = b;
  }
  const up = 1 - Math.exp(-dt * 26); sy = m > 0 ? sy + (vy - sy) * up : 0; sp = m > 0 ? sp + (vp - sp) * up : 0;      // a hair of weight going in, none coming out
  out.yaw -= sy * dt; out.pitch += sp * dt; out.active = m > .02; return out;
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
  tick: [1, [0, 18, 0, .35]], deny: [2, [0, 36, .35, 0], [80, 36, .35, 0]], foot: [0, [0, 46, .16, .02]], heart: [1, [0, 70, .34, 0], [190, 70, .2, 0]],
  crunch: [4, [0, 75, .7, .45]], crunchHeavy: [6, [0, 170, 1, .8], [170, 130, .4, .1]], broke: [7, [0, 130, 1, .9], [130, 260, .55, .35], [390, 220, .2, .1]], timber: [3, [0, 40, .3, .5]],
  hurt: [8, [0, 180, .9, .35], [190, 140, .4, .05]], hurtHeavy: [9, [0, 360, 1, .8], [360, 260, .45, .1]], knees: [9, [0, 260, .5, .2], [540, 340, 1, .5]], died: [10, [0, 700, 1, .5], [760, 900, .4, 0]],
  grab: [5, [0, 60, .55, .6], [90, 160, .22, .1]], worn: [6, [0, 110, 1, .6], [160, 24, 0, .8], [250, 24, 0, .8], [340, 24, 0, .8]], hurl: [5, [0, 130, .6, .7]], landed: [7, [0, 200, .9, .5]], dodged: [4, [0, 26, 0, .55], [58, 26, 0, .8]], spent: [4, [0, 260, .3, .25]],
  hotel: [10, [0, 1400, .3, .2], [1400, 1200, .7, .3], [3600, 900, 1, .8]], rise: [6, [0, 1700, .25, .18], [1900, 260, .9, .4]], siren: [2, [0, 1200, .18, 0]],
};
let play = null;                                                       // {steps, i, t, pr, k, end}
const motor = (ms, strong, weak) => { if (OPT.rumble && isPad()) input.play?.(clamp(strong), clamp(weak), ms); };
export function rumble(name, k = 1) {
  const r = R[name]; if (!r || k < .05 || !isPad() || !OPT.rumble) return false; if (play && play.pr > r[0]) return false;
  play = { steps: r.slice(1), i: 0, t: 0, pr: r[0], k: Math.min(1, k) }; step(0); return true;
}
export function stop() { if (play) motor(1, 0, 0); play = null; }
function step(ms) { if (!play) return; play.t += ms; while (play.i < play.steps.length && play.t >= play.steps[play.i][0]) { const [, len, s, w, trig] = play.steps[play.i++]; motor(len, s * play.k, w * play.k, trig); play.end = play.t + len; } if (play.i >= play.steps.length && play.t >= play.end) play = null; }

const away = (o, r) => (o && G.player ? clamp(1 - Math.hypot(o.x - G.player.x, o.z - G.player.z) / r) : 0); let beat = 0, wired = false;
function wire() {
  wired = true; const me = (a) => a === G.player;
  on('punched', ({ heavy, broke }) => rumble(broke ? 'broke' : heavy ? 'crunchHeavy' : 'crunch')); on('hit', ({ attacker, target, heavy, broke }) => { if (me(target)) rumble(heavy ? 'hurtHeavy' : 'hurt'); else if (me(attacker)) rumble(broke ? 'broke' : heavy ? 'crunchHeavy' : 'crunch'); });
  on('footfall', ({ house: h, f = 1 }) => { if (me(h)) rumble('foot', .5 + f * .5); else rumble('foot', away(h, 14)); }); on('trunkDown', ({ by }) => me(by) && rumble('timber')); on('knees', ({ house: h }) => me(h) && rumble('knees')); on('felled', ({ house: h }) => rumble(me(h) ? 'died' : 'landed', me(h) ? 1 : away(h, 30)));
  on('grabbed', ({ house: h }) => me(h) && rumble('grab')); on('worn', ({ house: h }) => me(h) && rumble('worn')); on('hurled', ({ house: h }) => me(h) && rumble('hurl')); on('hurlHit', () => rumble('landed')); on('dodged', ({ by }) => me(by) && rumble('dodged')); on('spent', () => rumble('spent')); on('denied', () => rumble('deny')); on('hotelWakes', () => rumble('hotel')); on('risen', ({ house: h }) => me(h) && rumble('rise')); on('tide', ({ rising }) => rising && rumble('siren'));
  globalThis.addEventListener?.('blur', stop); globalThis.document?.addEventListener?.('visibilitychange', () => document.hidden && stop());
}
export function update(dt) {                                            // called by camera.js with real time
  if (!wired) wire(); step(dt * 1000); const p = G.player;
  if (p && !p.dead && G.mode === 'play' && p.hp < p.maxHp * .35) { if ((beat -= dt) <= 0) { beat = .75 + p.hp / p.maxHp * 1.6; rumble('heart'); } } else beat = 0;
  if (!OPT.rumble && play) stop();
}
