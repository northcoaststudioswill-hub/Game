// models-body.js (hollis): poses, locomotion, cloth and hand IK for the jointed humanoid. Its geometry is in models-suit.js.
import * as THREE from 'three';
import { Rig, clamp, D2R } from './models-rig.js';
import { J, BONE, N, Y, LIE, IK, DROP, ch, guard, stand, GUNLOW, ATTACKS, ACTS, attack } from './models-poses.js';
import { PAL, SHAPE, LOOKS, LOOKSHAPE, spec, build } from './models-suit.js';
import { HD, hdMaterial } from './models-hd.js';
import { buildHD } from './models-suit-hd.js';
import { makeHeld, REACH, GRIP, GUN } from './held.js';


const AT = { light1: 'cut1', light2: 'cut2', light3: 'over', heavy: 'over', dash: 'thrust', slash: 'cut1', lunge: 'rake', bash: 'bash', slam: 'over', sweep: 'sweep', throw: 'throw', toss: 'throw', ember: 'throw', gather: 'over', chop: 'cut1' };
const poke = { light1: 'thrust', light2: 'sweep', light3: 'thrust', heavy: 'thrust' }, butt = { light1: 'bash', light2: 'sweep', light3: 'bash', heavy: 'sweep' };
const AW = { pike: poke, spear: poke, pipegun: butt, rifle: butt, maul: { light1: 'sweep', light2: 'cut2', light3: 'over' }, pick: { light1: 'over', light2: 'sweep', light3: 'over' }, rock: { light1: 'over', light2: 'cut1', light3: 'over' } };
const ALIAS = { die: 'death', hit: 'hurt', heal: 'drink', dodge: 'roll', kneel: 'rest', place: 'reach', interact: 'reach' };
const _t = new Float32Array(N), _q = new THREE.Quaternion(), _e = new THREE.Euler(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), v4 = new THREE.Vector3(), DOWN = new THREE.Vector3(0, -1, 0), qa = new THREE.Quaternion(), qb = new THREE.Quaternion();

const HDG = new Map(), NOHD = { drifter: 1, hauler: 1, firsthome: 1 }; let glassM = null;
export class Body extends Rig {
  constructor(kind, look = 0, plot = 0) {
    const bot = kind === 'bot' || kind === 'peer', S = bot ? LOOKSHAPE[look % 8] : SHAPE[kind] || SHAPE.player; super(spec(S), build(kind, bot ? (plot ? { ...LOOKS[look % 8], num: String(plot).padStart(2, '0') } : LOOKS[look % 8]) : PAL[kind] || PAL.player, S), S[5]);
    this.kind = kind; this.S = S; this.pal = bot ? (plot ? { ...LOOKS[look % 8], num: String(plot).padStart(2, '0') } : LOOKS[look % 8]) : PAL[kind] || PAL.player; this.hdKey = `${kind}${look}_${plot}`; this.cur = Float32Array.from(stand); this.phase = Math.random() * 6; this.sp = 0; this.fw = 1; this.sd = 0; this.lag = [0, 0, 0]; this.last = ''; this.w = null; this.weapon = '';
    this.base = Float32Array.from(guard); if (kind === 'drifter') { const b = this.base; b[ch('sp', 0)] = 26; b[ch('ch', 0)] = 20; b[ch('hd', 0)] = -30; b[ch('aL', 0)] = -44; b[ch('aR', 0)] = -40; b[ch('fL', 0)] = -40; b[ch('fR', 0)] = -44; b[DROP] = .05; }
    if (kind === 'hauler') { const b = this.base; b.set(ACTS_SHIELD); }
    this.calm = Float32Array.from(kind === 'drifter' || kind === 'hauler' ? this.base : stand); if (kind === 'husk' || kind === 'firsthome') { const c = this.calm; c[ch('sp', 0)] = 12; c[ch('ch', 0)] = 10; c[ch('hd', 0)] = -20; c[ch('aL', 0)] = -4; c[ch('fL', 0)] = -6; c[ch('fR', 0)] = -8; c[ch('hR', 0)] = 58; }
    this.setWeapon(kind === 'hauler' ? 'hook' : kind === 'drifter' ? '' : 'cutter');
  }
  get canDetail() { return !NOHD[this.kind]; }
  get cached() { return HDG.has(this.hdKey); }
  /** build (or fetch) the high-detail skin; false for kinds that have none */
  detail() { if (this.hd) return true; if (NOHD[this.kind]) return false; let g = HDG.get(this.hdKey); if (!g) { const q = buildHD(this.kind, this.pal, this.S), B = new HD(); if (this.kind !== 'player') B.q = .8; q.build(B, this.rest, this.idx); const G2 = q.glassOf(this.rest, this.idx); HDG.set(this.hdKey, g = [B.geometry(), G2 && G2.geometry()]); } const u = this.mat.userData.u; glassM ||= new THREE.MeshPhysicalMaterial({ color: '#0d1c20', roughness: .05, metalness: 0, transparent: true, opacity: .1, envMapIntensity: .55, depthWrite: false }); this.addDetail(g, [hdMaterial({ actor: true, uniforms: u }), glassM.clone()]); return true; }
  setWeapon(k) { if (k === this.weapon) return; this.weapon = k; if (this.w) this.w.removeFromParent(); this.w = null; if (!k || !REACH[k]) return; this.w = makeHeld(k); this.w.position.set(0, -.055, .03); this.bone.handR.add(this.w); }
  tipWorld(out) { return this.w ? this.world('handR', out, 0, -.055, REACH[this.weapon]) : this.world('handR', out, 0, -.38, .17); }
  midWorld(out) { return this.w ? this.world('handR', out, 0, -.055, REACH[this.weapon] * .35) : this.world('handR', out, 0, -.1, .02); }
  /** a: actor fields; dt seconds; vx,vz measured world velocity */
  apply(a, dt, vx, vz) {
    this.tick(dt); const k = this.scale, yaw = a.yaw || 0, cy = Math.cos(yaw), sy = Math.sin(yaw), T = _t, c = this.cur, time = this.time;
    const f = (vx * sy + vz * cy) / k, s = (vx * cy - vz * sy) / k, spd = Math.min(8, Math.hypot(f, s)), q = 1 - Math.exp(-10 * dt); this.sp += (spd - this.sp) * q; this.fw += (f - this.fw) * q; this.sd += (s - this.sd) * q;
    if (a.weapon && this.kind !== 'drifter' && this.kind !== 'hauler') this.setWeapon(a.weapon);
    let [name, ph] = (a.pose || 'idle').split('.'), p = clamp(+a.p || 0, 0, 1); name = ALIAS[name] || name; const alert = a.lock || a.alert || (a.state && a.state !== 'idle' && a.state !== 'loiter' && a.state !== 'wander');
    const loco = name === 'idle' || name === 'walk' || name === 'run' || name === 'guard' || name === 'walkhome', base = GUN[this.weapon] && loco ? GUNLOW : name === 'guard' || (alert && this.kind !== 'player') || this.kind === 'drifter' || this.kind === 'hauler' ? this.base : this.armed > 0 ? this.base : this.calm; let rate = 13, gait = 0;
    this.armed = AT[name] ? 4 : (this.armed || 0) - dt;
    const key = AT[name] && ((AW[this.weapon] || {})[name] || (this.kind === 'drifter' && name === 'light1' ? 'cut1' : AT[name]));
    if (key) { let phase = ph, pp = p; if (!ph) { if (p < .4) { phase = 'wind'; pp = p / .4; } else if (p < .6) { phase = 'strike'; pp = (p - .4) / .2; } else { phase = 'recover'; pp = (p - .6) / .4; } } rate = attack(T, key, phase, pp, base, time); this.strike = phase === 'strike'; }
    else if (ACTS[name]) { rate = ACTS[name](T, p, name === 'roll' || name === 'backstep' ? this.base : base); this.strike = false; }
    else { T.set(base); gait = 1; this.strike = false; }
    if (!ACTS[name] || name === 'shield' || name === 'aim' || name === 'fire') { const b = Math.sin(time * 1.7), mv = clamp(this.sp / 1.2, 0, 1); T[ch('ch', 0)] += b * 1.8; T[ch('aL', 2)] += b * 1.2; T[ch('aR', 2)] -= b * 1.2; if (!gait) gait = ACTS[name] ? 1 : 0; if (gait && mv > .02) this.gait(T, mv, dt); else this.phase += (Math.round(this.phase / Math.PI) * Math.PI - this.phase) * q; }
    if (GRIP[this.weapon] != null && this.weapon !== 'cutter') { if ((!ACTS[name] && (this.sp < 5 || GUN[this.weapon])) || name === 'aim' || name === 'fire') T[IK] = 1; } else if (key && ATTACKS[key][2]) T[IK] = 1;
    if (this.last !== name) { this.last = name; if (c[0] > 200) c[0] -= 360; }
    const r = name === 'roll' ? 1 : 1 - Math.exp(-rate * dt); for (let i = 0; i < N; i++) c[i] += (T[i] - c[i]) * r;
    for (let i = 0; i < J.length; i++) this.bone[BONE[J[i]]].rotation.set(c[i * 3] * D2R, c[i * 3 + 1] * D2R, c[i * 3 + 2] * D2R);
    // stand on the lowest foot, unless lying
    const h = c[0], leg = n => { const t = (c[ch('t' + n, 0)] + h) * D2R, u = t + c[ch('s' + n, 0)] * D2R; return .04 * Math.cos(h * D2R) + .44 * Math.cos(t) + .42 * Math.cos(u) + .055; }, lie = clamp(c[LIE], 0, 1);
    this.bone.hips.position.y = (Math.max(leg('L'), leg('R')) - c[DROP]) * (1 - lie) + c[Y] * lie;
    for (const n of ['L', 'R']) this.bone['foot' + n].rotation.x = clamp(-(h + c[ch('t' + n, 0)] + c[ch('s' + n, 0)]), -50, 40) * D2R * (1 - lie) + lie * .7;
    // cloth: lags behind motion, never cuts through the thighs
    const L = this.lag, w1 = Math.sin(time * 2.1) * 3 + Math.sin(time * 5.3) * 1.5; L[0] += ((clamp(this.fw * 8, -14, 52) + w1) - L[0]) * (1 - Math.exp(-7 * dt)); L[1] += (L[0] - L[1]) * (1 - Math.exp(-6 * dt)); L[2] += (this.sd * 5 - L[2]) * q;
    const hp = h % 360, up = lie > .5 ? 0 : -(hp > 180 ? hp - 360 : hp), tb = Math.max(L[0] + up, c[ch('tL', 0)] * .5, c[ch('tR', 0)] * .5, -4); this.bone.tail.rotation.set(tb * D2R, 0, -L[2] * D2R); this.bone.tail2.rotation.x = (L[1] * .5 + w1) * D2R;
    this.bone.flapL.rotation.set((Math.min(L[0] * .4 + up, c[ch('tL', 0)] * .72 + 6)) * D2R, 0, (7 - L[2] + w1 * .4) * D2R); this.bone.flapR.rotation.set((Math.min(L[0] * .4 + up, c[ch('tR', 0)] * .72 + 6)) * D2R, 0, (-7 - L[2] - w1 * .4) * D2R);
    const lean = -(c[ch('sp', 0)] + c[ch('ch', 0)]); this.bone.scarf.rotation.set(clamp(L[0] * 1.3 + lean * .8 + 8, -10, 95) * D2R, 0, w1 * 2 * D2R); this.bone.scarf2.rotation.set((L[1] * .5 + w1 * 2.4) * D2R, 0, w1 * 2 * D2R);
    if (c[IK] > .05 && this.w) this.twoHand(c[IK]);
  }
  gait(T, mv, dt) {
    const sp = this.sp, run = clamp((sp - 2.4) / 2.6, 0, 1), step = .62 + .17 * Math.min(sp, 6), d = clamp(this.fw / Math.max(.3, sp), -1, 1), sd = clamp(this.sd / Math.max(.3, sp), -1, 1); this.phase += dt * sp * Math.PI / step;
    const s = Math.sin(this.phase), c = Math.cos(this.phase), A = (18 + 24 * run + sp * 1.4) * mv, K = (34 + 56 * run) * mv, drift = this.kind === 'drifter', limp = this.kind === 'husk' || this.kind === 'firsthome' ? .72 : 1;
    const S = (j, v, w = mv) => { const i = ch(j, 0); T[i] += (v - T[i]) * w; };
    S('tL', -A * s * d - 8 * run - 5); S('tR', A * s * d * limp - 8 * run - 5); S('sL', 8 + K * Math.max(0, c * (d < -.2 ? -1 : 1)) + 14 * run * Math.max(0, -c)); S('sR', 8 + K * limp * Math.max(0, -c * (d < -.2 ? -1 : 1)) + 14 * run * Math.max(0, c));
    T[ch('tL', 2)] += sd * 16 * s * mv; T[ch('tR', 2)] += sd * 16 * -s * mv; T[ch('hp', 1)] = T[ch('hp', 1)] * (1 - mv * .6) + s * 7 * d * mv; T[ch('hp', 2)] += c * 2.5 * mv; T[ch('hp', 0)] += (3 + 9 * run) * d * mv; T[ch('ch', 1)] = T[ch('ch', 1)] * (1 - run) - s * 11 * d * mv; T[ch('hd', 1)] = T[ch('hd', 1)] * (1 - mv * .6); T[ch('hd', 0)] -= 8 * run;
    if (this.kind === 'hauler') return; const h = drift ? .5 : 1; T[ch('aL', 0)] += (A * .85 * s * d - 4) * h; T[ch('fL', 0)] += (-46 * run - 8) * h; T[ch('aR', 0)] += (-A * .5 * s * d + 14 * run) * h; T[ch('fR', 0)] += -14 * run; T[ch('hR', 0)] += 26 * run; T[ch('aR', 2)] -= 8 * run;
  }
  twoHand(w) { // two-bone IK: left hand to the haft
    const grip = GRIP[this.weapon] ?? -.09, B = this.bone; B.chest.updateWorldMatrix(true, false); this.world('handR', v1, 0, -.055, grip); B.chest.worldToLocal(v1); const sh = B.armL.position; v2.copy(v1).sub(sh); const a = this.S[3], b = this.S[4] + .05, d = clamp(v2.length(), .08, a + b - .004); v2.normalize();
    const cosA = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1), sinA = Math.sqrt(1 - cosA * cosA); v3.set(.75, -.8, -.35).addScaledVector(v2, -v3.dot(v2)).normalize(); v4.copy(v2).multiplyScalar(cosA).addScaledVector(v3, sinA); // upper arm direction
    qa.setFromUnitVectors(DOWN, v4); B.armL.quaternion.slerp(qa, w); v2.multiplyScalar(d).addScaledVector(v4, -a).normalize().applyQuaternion(qb.copy(B.armL.quaternion).invert()); qa.setFromUnitVectors(DOWN, v2); B.foreL.quaternion.slerp(qa, w);
  }
}
const ACTS_SHIELD = (() => { const o = new Float32Array(N); ACTS.shield(o); return o; })();
