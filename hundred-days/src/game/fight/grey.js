/**
 * The grey ones: not anybody. When the Stillness takes a street it keeps the last thing everyone was doing, and sometimes
 * a gesture goes on without them. Each has one trick, and one moment when it can be broken.
 *
 *   patient   waiting to be noticed. It can't move while it is looked at, and nothing hurts it then. Turn your back;
 *             listen; turn round while its hand is up.
 *   echo      whatever she did last, a moment later. So: do something, and don't be there.
 *   door      somebody holding a front door that belongs to no house. It opens to reach through.
 *   toller    strikes the ground with a bell that makes no sound. Go through the ring as it comes, not away from it.
 *   file      four in a queue. Knock one down and the queue closes up again; it has to be all of them at once.
 */
import * as THREE from 'three';
import { Character } from '../../character/character.js';
import { DETAIL } from '../../character/geom.js';
import { PRESETS, cloneDNA, randomCitizen } from '../../character/dna.js';
import { Animator } from '../../animation/animator.js';
import { Body } from '../citizens.js';
import { HeldRig } from '../life/held.js';
import { prepareBody } from '../crowdlod.js';
import { use, cutThing } from '../life/cut.js';
import { F as FIN, tint } from '../city/kit.js';
import { CLIPS } from '../../animation/clips.js';
import { Foe } from './foe.js';
import { MOVES as HERS } from './ilse.js';

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), V = () => new THREE.Vector3();

/* ------------------------------------------------------------ what they are made of */

/** Matte, silent, the colour of ash. Hairline cracks; where it can be broken the last of somebody's warmth shows through. */
export function greyMaterial(skinned = true) {
  const m = new THREE.MeshStandardMaterial({ color: '#9b9d9b', roughness: 1, metalness: 0, side: THREE.DoubleSide }); m.userData.u = { uOpen: { value: 0 }, uFade: { value: 0 } };
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, m.userData.u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGp;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vGp = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vGp; uniform float uOpen, uFade;
vec3 gh(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
float gcrack(vec3 p, out float cell) { vec3 i = floor(p), f = fract(p); float a = 9.0, b = 9.0; cell = 0.0; for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { vec3 g = vec3(x, y, z), h = gh(i + g), d = g + h - f; float q = dot(d, d); if (q < a) { b = a; a = q; cell = h.x; } else if (q < b) b = q; } return sqrt(b) - sqrt(a); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float gc; float gk = gcrack(vGp * 7.0 + 3.0, gc), gl = 1.0 - smoothstep(0.0, 0.07 + 0.05 * uOpen, gk); if (gc < uFade) discard;
diffuseColor.rgb *= (0.86 + 0.2 * gc) * (1.0 - 0.45 * gl);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
totalEmissiveRadiance += vec3(1.0, 0.52, 0.18) * uOpen * (gl * 1.7 + 0.05); if (gc < uFade + 0.12 && uFade > 0.0) totalEmissiveRadiance += vec3(0.9, 0.5, 0.2) * 0.5;`); };
  m.customProgramCacheKey = () => 'grey' + skinned; return m;
}
class GreyChar extends Character { constructor(dna) { super(dna, { lod: 1 }); } build(dna) { DETAIL.k = 0.72; try { return this._build(dna); } finally { DETAIL.k = 1; } } }
/** A body in one grey piece. */
export function greyBody(scene, dna, env, mat) {
  const b = Object.create(Body.prototype), char = new GreyChar(dna); Object.assign(b, { scene, dna, env, pos: V(), yaw: 0, visible: true, lodTimer: 0, far: null, near: { char, anim: new Animator(char, { env }), props: new HeldRig(char) } }); b.cur = b.near; scene.add(char.group); char.group.visible = false;
  char.meshes[0].material = mat; prepareBody(b); return b;
}
const LOOKS = {
  patient: () => { const d = randomCitizen(5113, 'aristocrat'); d.body.height = 1.86; d.body.build = 0.16; d.outfit = d.outfit.filter((g) => g.type !== 'hat').concat([{ type: 'hat', style: 'top', color: '#444444', trim: '#444444' }]); return d; },
  echo: () => cloneDNA(PRESETS.ilse), door: () => { const d = randomCitizen(6007, 'merchant'); d.body.height = 1.74; return d; },
  toller: () => { const d = randomCitizen(7019, 'worker'); d.body.height = 1.94; d.body.build = 1; d.body.shoulders = 1.24; d.body.posture = -0.8; d.outfit = d.outfit.filter((g) => g.type !== 'hat' && g.type !== 'glasses'); d.hair.style = 'none'; return d; },
  file: (i) => { const d = randomCitizen(8111 + i * 131, ['worker', 'scholar', 'merchant', 'worker'][i % 4]); d.body.build = Math.min(0.4, d.body.build); d.body.height = 1.66 + 0.06 * (i % 3); return d; },
};
export const greyDna = (kind, i = 0) => cloneDNA({ ...LOOKS[kind](i), condition: { energy: 1, legDamage: 0, armDamage: 0, wear: 0 }, persona: { confidence: 0.5, vigor: 0.5, anxiety: 0, discipline: 0.5, grace: 0.4, age: 0.3 } });
/** The bell where its head was. */
export function bellHead(body, mat) { const m = use(cutThing('grey:bell', (k) => { k.use(tint(FIN.paint, '#999999', { r: 1 })); k.lathe([[0.27, -0.12], [0.285, -0.1], [0.24, 0.0], [0.19, 0.16], [0.165, 0.3], [0.12, 0.38], [0.03, 0.41], [0, 0.41]], 18); k.lathe([[0.23, 0.0], [0.26, -0.12]], 18); k.at(0, 0.44, 0, 0, () => k.ring(0.045, 0.014, 12, 5)); })); m.material = mat; m.position.set(0, -0.02, 0.01); body.char.rig.bones.head.add(m); m.updateMatrixWorld(true); return m; }

/* ------------------------------------------------------------ what they all do */

const atk = (name, clip, reach, arc, dmg, o = {}) => ({ name, clip, reach, arc, dmg, parry: true, ...o });
export const GREY = {
  patient: { grey: true, name: 'The one who waits', stance: 'wait', arms: [], hp: 7, speed: 2.7, dist: 1.2, guard: 0, attacks: [atk('hand', 'foeGesture', 1.7, 40, 1.5, { parry: false, sure: true, dash: 0.6, after: 0.5 })], trick: 'It only moves when you aren’t looking.' },
  echo: { grey: true, name: 'The one who was you', stance: 'ilse', arms: ['keyblade'], hp: 9, speed: 2.3, dist: 2.5, guard: 1, attacks: [], trick: 'It does what you did, a moment later. Do something, and don’t be there.' },
  door: { grey: true, name: 'Somebody’s front door', stance: 'hold', arms: ['door'], hp: 9, speed: 1.25, dist: 1.9, guard: 1, shield: true, firm: true, wide: 82, cool: 1.1, weight: 0.4, attacks: [atk('reach', 'foeOpenDoor', 1.75, 30, 1, { parry: false, sure: true, dash: 0.7, after: 0.35, w: 1.4 }), atk('slam', 'foeSlam', 1.5, 45, 1, { dash: 1.0, push: 5 })], trick: 'Nothing gets through a shut door. Watch the handle.' },
  toller: { grey: true, name: 'The bell that isn’t rung', stance: 'toll', arms: ['maul'], hp: 13, speed: 1.0, dist: 3.4, guard: 0, armor: true, cool: 1.5, weight: 0.2, stands: 9, attacks: [atk('toll', 'foeToll', 0, 0, 1, { parry: false, harmless: true, toll: true, w: 1.6 }), atk('sweep', 'foeSide', 2.0, 85, 1.25, { dash: 0.3 })], trick: 'Go through the ring as it reaches you. Then it’s only a tired man with a bell.' },
  file: { grey: true, name: 'The queue', stance: 'file', arms: [], hp: 1, speed: 1.5, dist: 1.15, guard: 0, cool: 1.4, attacks: [atk('press', 'foePress', 1.35, 50, 0.75, { dash: 0.3, slow: 1.35 })], trick: 'One at a time, they only close up. Wind up, and take all of them.' },
};
class Grey extends Foe {
  constructor(F, K, o) { super(F, K, o); this.mat = o.mat; this.warm = 0; }
  update(dt) { super.update(dt); const o = this.opened && this.live ? 1 : 0; this.warm += (o - this.warm) * Math.min(1, dt * 14); this.mat.userData.u.uOpen.value = this.warm * (0.8 + 0.2 * Math.sin(this.F.time * 14)); if (this.live && Math.random() < dt * 1.5) this.F.fx.puff(this.chest(_c), 1, { col: [0.62, 0.62, 0.6], r: 0.16, a: 0.25, v: 0.15, up: -0.3, T: 1.4 }); }
  fall(from) { const F = this.F; F.done(this); this.swinging = false; this.shoved(from, 1.2, 0.3); this.set('beaten'); F.sfx('fCrumble', { at: this, gain: 0.7 }); F.beat(this); }
  _beaten() { const u = clamp((this.t - 0.12) / 0.9, 0, 1); this.mat.userData.u.uFade.value = u * 1.02; this.mat.userData.u.uOpen.value = 1 - u; if (this.F.G.frame % 3 === 0 && u < 0.8) { this.chest(_c).y += (Math.random() - 0.6) * 0.9; this.F.fx.puff(_c, 2, { col: [0.6, 0.6, 0.58], r: 0.3, a: 0.35, v: 0.5, up: 0.2, T: 1.1 }); this.F.fx.chips(_c, 2, GREYC); } if (u >= 1) { this.body.setVisible(false); for (const g of this.grips) g.put('none'); this.set('gone'); } }
  _gone() {}
}
const GREYC = new THREE.Color('#9b9d9b'), _c = V();

/* ------------------------------------------------------------ one trick each */

class Patient extends Grey {
  get opened() { return this.brittle > 0 || super.opened; }
  update(dt) {
    const F = this.F, seen = (this.seen = F.looking(this)); this.brittle = Math.max(0, (this.brittle || 0) - dt);
    if (this.live && this.s === 'stance' && seen) { this.stoneT = 0.05; this.v.set(0, 0, 0); this.push = null; for (const g of this.grips) g.sync(); this.body.anim.base.speed = 0; this.warm *= 0.8; this.mat.userData.u.uOpen.value = this.warm; return; }
    // caught with its hand up
    if (this.live && this.s === 'attack' && seen && !this.brittle && this.t > this.tHit * 0.18 && this.t < this.tEnd) { this.brittle = 2.6 * (F.kind.tell > 1.2 ? 1.3 : 1); this.frozen = true; F.sfx('fTell', { at: this, gain: 0.6, rate: 0.7 }); F.say('Caught it. Now.', 1); F.learnt('patient'); }
    if (this.frozen) { if (this.brittle > 0 && this.live) { this.warm = 1; this.mat.userData.u.uOpen.value = 0.8; this.swinging = false; return; } this.frozen = false; if (this.live) this.over(); }
    super.update(dt);
  }
  _stance(dt) { // nobody is looking
    const F = this.F, I = F.ilse, d = F.reach(this); this.cool -= dt; this.face(this.yawTo(I.pos), 9, dt); const sp = this.K.speed * (this.level > 2 ? 1.25 : 1); if (d > 1.25) { const y = this.yawTo(I.pos); this.v.set(Math.sin(y) * sp, 0, Math.cos(y) * sp); if ((this.stepT = (this.stepT || 0) - dt) < 0) { this.stepT = 0.42; F.sfx('fScrape', { at: this, gain: 0.55 }); F.G.rumble(0.08, 0.05, 60); } this.walk(sp); } else { this.walk(0); if (this.cool <= 0) this.attack(this.K.attacks[0]); }
  }
  take(m, from) { if (!this.opened) { return 'stone'; } return this.wound(m.dmg * 1.3, m, from); }
  wound(dmg, m, from) { this.hp = Math.max(0, this.hp - dmg); this.F.stats.hits++; if (this.hp <= 0) { this.frozen = false; this.fall(from); } return 'hit'; }
}
class Echo extends Grey {
  constructor(...a) { super(...a); this.line = []; this.calm = 3; }
  heard(x) { const w = this.level > 2 ? 0.72 : 0.92; this.line.push({ name: x.name, at: this.F.time + w * this.F.kind.tell }); if (this.line.length > 3) this.line.shift(); this.calm = 3.2; }
  wards() { return !this.opened; }
  _stance(dt) { const F = this.F, q = this.line[0]; this.calm -= dt; if (q && F.time > q.at - 0.42 && F.free(this)) { this.line.shift(); return this.answer(q.name); } if (this.calm < 0 && F.turn(this)) { this.calm = 2.6; return this.answer('cut1'); } this.cool = 1; super._stance(dt); }
  answer(name) { const H = HERS[name] || HERS.cut1, C = CLIPS[H.clip]; if (!C.tell) C.tell = C.hit[0] - 0.02; this.name_ = name; this.attack(atk('as you were', H.clip, H.reach + 0.05, H.arc, name === 'cut3' || H.heavy ? 1.5 : 1, { dash: H.go[2] * 0.9, slow: 0.42 / C.tell, after: 0.95, round: H.round })); if (this.F.stats.answers === undefined) this.F.stats.answers = 0; this.F.stats.answers++; }
  _attack(dt) { if (this.a.round) { const u = clamp((this.t - this.tHit) / 0.4, 0, 1); if (u > 0 && u < 1) this.body.yaw += dt * Math.PI * 2 / 0.4; } super._attack(dt); }
}
class Door extends Grey {
  get opened() { if (this.s === 'attack' && this.a.name === 'reach') return this.t > this.tHit * 0.72; return super.opened; }
  began(a) { if (a.name === 'reach') this.F.sfx('latch', { at: this, gain: 0.9 }); }
  take(m, from) { const r = super.take(m, from); if (r === 'hit' && this.live && this.s === 'attack') { this.open(1.4); } if (r === 'hit') this.F.learnt('door'); return r; }
  struck(a) { if (a.name === 'slam') this.F.sfx('doorShut', { at: this, gain: 0.8 }); else this.F.sfx('creak', { at: this, gain: 0.5 }); }
}
class Toller extends Grey {
  constructor(...a) { super(...a); this.bell = bellHead(this.body, this.mat); this.r = -1; }
  struck(a) { if (!a.toll) return; const F = this.F; this.r = 0.3; this.from = this.pos.clone().add(_c.set(Math.sin(this.body.yaw) * 0.8, 0, Math.cos(this.body.yaw) * 0.8)); F.sfx('fToll', { at: this, gain: 1 }); F.fx.kick(0.7); F.G.rumble(0.9, 0.3, 380); F.fx.puff(this.from, 8, { r: 0.5, v: 1.6 }); this.rung = false; this.gone = 1; }
  update(dt) {
    super.update(dt); const F = this.F; if (this.r > 0) {
      this.r += dt * 5.2; const d = Math.hypot(F.ilse.pos.x - this.from.x, F.ilse.pos.z - this.from.z); F.fx.ring(0, this.from, this.r, clamp((7 - this.r) / 2.5, 0, 0.85), { w: 0.5, fill: 0.12 });
      if (!this.rung && Math.abs(d - this.r) < 0.32) { const I = F.ilse; if (I.safe > 0 || I.h > 0.2 || (I.s === 'strike' && I.m?.safe)) { this.rung = true; F.stats.through = (F.stats.through || 0) + 1; F.learnt('toller'); } else if (I.s !== 'down') { this.rung = true; I.lose(F.kind.harm); F.met(this, { ...this.K.attacks[0], dmg: 1 }, 'hit'); I.freeze((F.knows('hush') ? 0.5 : 1.0) * F.kind.harm); F.stats.stiff = (F.stats.stiff || 0) + 1; F.say('The ring goes through you, and you stop. Step through it as it comes.', 1); } }
      if (this.r > 7) { this.r = -1; F.fx.ring(0, this.from, 0, 0); }
    }
  }
  fall(f) { this.r = -1; this.F.fx.rings[0].visible = false; super.fall(f); }
  wound(dmg, m, from) { return super.wound(this.opened ? dmg : dmg * 0.5, m, from); }
}
class File extends Grey {
  _stance(dt) { // they close up round her, evenly
    const F = this.F, I = F.ilse, all = F.foes.filter((f) => f.kind === 'file'), n = all.length, i = all.indexOf(this), a = (F.time * 0.16) + (i / n) * 6.283, R = F.fileR ?? 2.6, x = I.pos.x + Math.sin(a) * R, z = I.pos.z + Math.cos(a) * R; this.cool -= dt; this.face(this.yawTo(I.pos), 7, dt); const dx = x - this.pos.x, dz = z - this.pos.z, d = Math.hypot(dx, dz), v = Math.min(this.K.speed, d * 2.4); if (d > 0.08) this.v.set((dx / d) * v, 0, (dz / d) * v); this.walk(v);
    if (i === 0 || !all[0].live) { F.fileR = Math.max(1.2, (F.fileR ?? 2.6) - dt * 0.32); if (F.fileR < 1.3 && all.filter((f) => f.live).every((f) => f.s === 'stance' && F.reach(f) < 1.7) && this.cool <= 0) { for (const f of all) if (f.live) { f.attack(f.K.attacks[0]); f.cool = 2; } F.fileR = 3.0; } }
  }
  fall(from) { const others = this.F.foes.filter((f) => f.kind === 'file' && f !== this); super.fall(from); if (others.some((f) => f.live)) this.back = 5.5 * (this.F.kind.tell > 1.2 ? 1.6 : 1) - (this.level - 1) * 0.6; }
  _gone(dt) { if (!this.back) return; const alive = this.F.foes.some((f) => f.kind === 'file' && f.live); if (!alive) { this.back = 0; return; } this.back -= this.F.dt; void dt; if (this.back <= 0) { this.back = 0; this.hp = this.max; this.mat.userData.u.uFade.value = 0; this.body.setVisible(true); this.set('stance'); this.cool = 1.5; this.play('fg_file', 0.0); const a = Math.random() * 6.283; this.pos.set(this.F.ilse.pos.x + Math.sin(a) * 3.2, 0, this.F.ilse.pos.z + Math.cos(a) * 3.2); this.F.world.resolve(this.pos, 0.3); this.F.sfx('fScrape', { at: this, gain: 0.7 }); this.F.fx.puff(this.pos, 4); this.F.say('The queue closes up again. All of them, at once.', 1); } }
}
export const GREYS = { patient: Patient, echo: Echo, door: Door, toller: Toller, file: File };
export { Grey, wrap, clamp };
