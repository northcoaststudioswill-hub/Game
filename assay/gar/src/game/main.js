// SOOTBORN: THE ASSAY — GAR vertical slice. The Ford, day nineteen: single combat for the crossing.
import * as THREE from 'three';
import { makeRenderer, QUALITY, tick } from '../render/stage.js';
import { GLOBAL } from '../render/materials.js';
import { buildCharacter } from '../char/builder.js';
import { KAEL, VANT, LUCAN, TEAL_CADET, VIOLET_CADET } from '../char/defs.js';
import { buildFord } from '../world/ford.js';
import { Fighter } from './fighter.js';
import { FightCamera } from './camera.js';
import { DuellistAI, CadetAI } from './ai.js';
import { resolve, feedback, HookLine, hooked } from './combat.js';
import { Input } from './input.js';
import { UI } from './ui.js';
import { FX } from './fx.js';
import { Animator } from '../anim/animator.js';

const Q = new URLSearchParams(location.search);
const touchy = matchMedia('(pointer: coarse)').matches;
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
let qName = Q.get('q') || store.get('gar.quality') || (touchy && Math.min(innerWidth, innerHeight) < 820 ? 'mobile' : 'high');
const PRESET = {
  high: { r: QUALITY.high, world: 1, char: 1, shadow: 2048, watchers: true },
  mobile: { r: { ...QUALITY.mobile, pixelRatio: 1.25 }, world: 0.55, char: 0.72, shadow: 1024, watchers: false },
}[qName] || null;
const P = PRESET || { r: QUALITY.high, world: 1, char: 1, shadow: 2048, watchers: true };

// canon text (sootborn/src/ff.js, the Ford; STORY_BIBLE v0.54 for the second wind)
const TEXT = {
  card: ['FOUR YEARS AFTER THE FURNACE', 'The Assay. Day nineteen.'],
  intro: [['THE FORD', 'THE ASSAY. DAY NINETEEN.'], [null, 'CAPTAIN VANT OFFERED SINGLE COMBAT FOR THE CROSSING. HE HAS NEVER LOST ONE.'], [null, 'NEITHER HAVE I. I HAVE ONLY EVER LOST ONE THING.']],
  taunt: ['WHO TRAINED YOU?', 'YOU FIGHT LIKE A MINER!', 'YIELD, BOY!'],
  voiceAt: [[1, 'VANT IS THE BEST BLADE IN HOUSE TEAL. HE HAS NEVER ONCE BEEN HUNGRY.'], [11, 'MARA USED TO SAY: AIM IT UP, NOT SIDEWAYS. I AM AIMING, MARA.'], [26, 'EVERY NIGHT I WASH THE ACCREDITED OFF MY HANDS AND CHECK THAT THE SOOT IS STILL THERE.']],
  hurt: 'HE HITS LIKE A TALLYMAN. I HAVE BEEN HIT BY TALLYMEN.',
  fury: 'I DO NOT SPEND IT UP HERE. I BROUGHT IT UP THE LIFT WITH ME, AND I BANK IT.',
  half: 'HE IS AFRAID NOW. NOBODY EVER TAUGHT THEM WHAT TO DO WITH THAT.',
  second: 'Every breath I take is hers. So I get up.',
  fin: ['THE CROSSING', 'ELEVEN STEPS ACROSS A RIVER', 'I NEVER LEARNED TO SWIM'],
  win: 'THE FORD IS OURS',
  outro: [[null, 'THEY ALL HAVE HER EYES. I CHECK. EVERY TIME.'], [null, 'ON THE RIDGE, SOMEONE IS WATCHING.'], [null, 'LUCAN AUREL. THE HIGH AUDITOR HAD A SON.'], ['NOT YET.', null]],
};

const renderer = makeRenderer(P.r);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(36, innerWidth / innerHeight, 0.1, 400);
const ui = new UI();
const input = new Input(renderer.domElement);
const G = { mode: 'load', t: 0, timeScale: 1, time: { hitstop: 0, slow: 0 }, paused: false, melee: false, felled: 0, hookCool: 0, dashCool: 0, kaelHits: 0, ease: 0, secondUsed: false, said: new Set(), started: 0 };
window.GAME = G; G.input = input; G.ui = ui;
// Kael's lines queue rather than talk over each other
const vq = []; let vBusy = 0;
function say(t, d = 3.2) { if (vBusy > G.t) vq.push([t, d]); else { ui.voice(t, d); vBusy = G.t + d * 0.8; } }
function pumpVoice() { if (vq.length && vBusy <= G.t) { const [t, d] = vq.shift(); ui.voice(t, d); vBusy = G.t + d * 0.8; } }

const yieldFrame = () => new Promise(r => setTimeout(r, 16));
async function boot() {
  ui.progress(0.05, 'the valley');
  await yieldFrame();
  const world = buildFord(renderer, scene, { world: P.world, shadow: P.shadow, shadowSize: 12 });
  G.world = world;
  const fx = new FX(scene, { max: qName === 'mobile' ? 500 : 900 }); fx.ground = (x, z) => Math.max(world.height(x, z), -0.32);
  G.fx = fx;
  ui.progress(0.3, 'Kael'); await yieldFrame();
  const kc = buildCharacter(KAEL, { quality: P.char });
  ui.progress(0.55, 'Captain Vant'); await yieldFrame();
  const vc = buildCharacter(VANT, { quality: P.char });
  G.kael = new Fighter(kc, { scene, world, fx, pos: [0.6, 0, 6.2], facing: Math.PI, hp: 100, poise: 45, speed: 5.4, team: 'violet', player: true });
  G.vant = new Fighter(vc, { scene, world, fx, pos: [-0.4, 0, -3.4], facing: 0, hp: 460, poise: 60, speed: 3.6, team: 'teal', boss: true });
  G.foes = [G.vant]; G.ais = []; G.cadets = [];
  G.line = new HookLine(scene);
  G.kael.trail = fx.trail(kc.sockets.blade, [1, 0.92, 0.75]);
  G.vant.trail = fx.trail(vc.sockets.blade, [0.8, 0.95, 1]);
  for (const f of [G.kael, G.vant]) { f.update(1 / 60); f.anim.cape?.teleport(); }
  G.ai = new DuellistAI(G.vant, G.kael); G.ais = [G.ai];
  G.ai.onTaunt = (i) => ui.taunt(TEXT.taunt[i % 3]);
  G.kael.onQueued = (n) => doAction(n);
  // the watchers in the tree line
  G.watchers = [];
  ui.progress(0.75, 'the watchers'); await yieldFrame();
  const watch = [[LUCAN, [-1.8, -12.6], 0.0, 0.7]];
  if (P.watchers) watch.push([TEAL_CADET, [5.5, -11.2], -0.3, 0.55], [VIOLET_CADET, [-6.2, 8.4], 2.6, 0.55]);
  for (const [def, [x, z], f, q] of watch) {
    const c = buildCharacter(def, { quality: q * P.char });
    c.root.position.set(x, world.height(x, z), z); c.root.rotation.y = Math.atan2(0 - x, 0 - z) + f * 0;
    scene.add(c.root);
    const an = new Animator(c, { scene });
    an.rig.ground = (xx, zz) => world.height(xx, zz);
    if (an.cape) an.cape.ground = (xx, zz) => world.height(xx, zz);
    an.guard = { ...an.guard, R: { p: [-0.2, -0.42, 0.06], aim: [0.1, -0.95, 0.2], up: [0, 0.2, 0.95], blade: true, pole: [-0.6, -0.2, -0.6] }, spine: [0, 0, 0], hipRot: [0, 6, 0] };
    G.watchers.push({ c, an, def });
    await yieldFrame();
  }
  G.lucan = G.watchers[0];
  // a cinematographer's key: in a cut, a soft warm light from over the camera's shoulder, so faces read
  G.key = new THREE.DirectionalLight('#ffe6c4', 0); scene.add(G.key, G.key.target);
  G.cam = new FightCamera(camera, { yaw: -0.22, pitch: 0.72, dist: 9.4 });
  ui.progress(1, 'ready'); await yieldFrame();
  // warm the shaders before the first frame is seen
  renderer.compile(scene, camera);
  ui.loaded();
  window.GAME.ready = true;
  Object.assign(G, { victory, secondWind, lost, resetFight, setMelee });
  if (Q.get('mode') === 'melee') await setMelee(true); else if (Q.get('skip')) startFight(); else runIntro();
  requestAnimationFrame(loop);
}

// ------------------------------------------------------------------------------ shots
const head = (f) => f.c.bones.head.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.08, 0));
function closeUp(f, dist = 1.9, side = 0.6, h = 0.05) {
  const hp = head(f), fw = f.forward ? f.forward() : new THREE.Vector3(Math.sin(f.c.root.rotation.y), 0, Math.cos(f.c.root.rotation.y));
  const sd = new THREE.Vector3(fw.z, 0, -fw.x);
  const pos = hp.clone().addScaledVector(fw, dist).addScaledVector(sd, side).add(new THREE.Vector3(0, h, 0));
  return [pos.toArray(), hp.clone().add(new THREE.Vector3(0, -0.06, 0)).toArray()];
}
const wait = (s) => new Promise(r => { const end = G.t + s; const chk = () => (G.t >= end || G.skipShot ? (G.skipShot = false, r()) : setTimeout(chk, 30)); chk(); });

async function runIntro() {
  G.mode = 'intro'; ui.hud(false); input.showTouch(false);
  const K = G.kael, V = G.vant;
  ui.setVeil(true);
  ui.card(...TEXT.card);
  await wait(3.2);
  ui.hideCard(); ui.setVeil(false);
  // 1: the wide — Teal on the far bank, Vant in the ford
  G.cam.cut([[-9, 6.5, 12], [0, 0.6, -3]], [[-3.5, 4.2, 9.5], [0, 0.9, -2.5]], 3.6);
  K.move.set(0, -0.25);
  ui.card(TEXT.intro[0][0], null, 3.0); ui.caption(TEXT.intro[0][1], 3.2);
  await wait(3.4);
  // 2: Vant, the salute
  G.cam.cut(closeUp(V, 2.6, 0.9, 0.1), closeUp(V, 2.1, 0.55, 0.04), 2.6);
  V.act('salute'); V.state = 'cine';
  ui.caption(TEXT.intro[1][1], 3.4);
  await wait(3.0);
  // 3: Kael, in the water to the shin
  K.move.set(0, 0); K.vel.set(0, 0, 0); K.facing = Math.PI;
  G.cam.cut(closeUp(K, 2.4, -0.7, 0.12), closeUp(K, 1.8, -0.45, 0.02), 2.4);
  ui.flash(); G.cam.shake(0.25);
  ui.caption(TEXT.intro[2][1], 3.0);
  await wait(2.8);
  startFight();
}
function startFight() {
  G.mode = 'fight'; G.started = G.t;
  ui.clearCaption(); ui.hideCard(); ui.hud(true); if (touchy && input.touch) input.mode = 'touch'; ui.hint(input.mode); input.showTouch(!!input.touch);
  G.cam.release();
  G.vant.state = 'idle'; G.kael.anim.replant(); G.vant.anim.replant();
  if (Q.get('skip')) { G.kael.pos.set(0.4, 0, 2.2); G.kael.facing = Math.PI; }
}

async function secondWind() {
  G.mode = 'cine';
  G.secondUsed = true;
  const K = G.kael, V = G.vant;
  ui.hud(false); input.showTouch(false);
  V.move.set(0, 0); V.anim.stop(0.2); V.state = 'cine';
  G.time.slow = 0;
  G.cam.cut(closeUp(K, 2.2, 0.8, 0.5), closeUp(K, 1.6, 0.5, 0.25), 3.5);
  await wait(1.2);
  ui.setBloom(true);
  ui.caption(TEXT.second, 3.6);
  await wait(3.2);
  ui.setBloom(false);
  K.hp = K.maxHp * 0.55; K.fury = 100; K.getUp();
  say(TEXT.fury, 3.4); G.said.add('fury');
  await wait(1.0);
  V.state = 'idle'; G.cam.release(); ui.hud(true); input.showTouch(true);
  G.mode = 'fight';
}
async function lost() {
  G.mode = 'cine';
  ui.hud(false); input.showTouch(false);
  await wait(1.6);
  ui.setVeil(true);
  ui.card('NO RESULT', 'The bout is reset. The Assayers write it down.', 2.6);
  await wait(2.8);
  G.ease = Math.min(2, G.ease + 1); resetFight(); ui.setVeil(false);
  startFight();
}
async function victory() {
  G.mode = 'cine';
  const K = G.kael, V = G.vant;
  ui.hud(false); input.showTouch(false);
  G.time.slow = 1.4;
  ui.fin(...TEXT.fin);
  await wait(2.2);
  G.cam.cut(closeUp(K, 2.6, 0.9, 0.2), closeUp(K, 2.0, 0.6, 0.06), 3);
  await wait(1.6);
  ui.card(TEXT.win, null, 2.4);
  await wait(2.6);
  // outro (canon)
  ui.caption(TEXT.outro[0][1], 3.0);
  await wait(3.0);
  const L = G.lucan.c.root.position;
  G.cam.cut([[K.pos.x + 2, K.pos.y + 3.5, K.pos.z + 6], [K.pos.x, 1.2, K.pos.z]], [[K.pos.x + 1, 3.5, K.pos.z + 3], [L.x, L.y + 1.4, L.z]], 3);
  ui.caption(TEXT.outro[1][1], 3.0);
  await wait(3.0);
  const lf = { c: G.lucan.c, forward: () => new THREE.Vector3(Math.sin(G.lucan.c.root.rotation.y), 0, Math.cos(G.lucan.c.root.rotation.y)) };
  G.cam.cut(closeUp(lf, 2.4, 0.6, 0.06), closeUp(lf, 1.9, 0.4, 0.02), 3);
  ui.caption(TEXT.outro[2][1], 3.0);
  await wait(3.0);
  ui.clearCaption();
  ui.setVeil(true); ui.card(TEXT.outro[3][0], null, 0);
  await wait(2.4);
  ui.hideCard();
  const secs = Math.round(G.endT - G.started);
  ui.record([
    ['Result', 'The crossing taken'], ['Time', `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`],
    ['Strikes landed', K.stats.hits], ['Parries', K.stats.parries], ['Longest chain', K.stats.maxCombo],
    ['Damage taken', Math.round(K.stats.taken)], ['Second wind', G.secondUsed ? 'Spent' : 'Unspent'], ['Bouts', 1 + G.ease],
  ], TEXT.win, 'ENTERED', () => { ui.setVeil(false); resetFight(true); runIntro(); });
}

function resetFight(full) {
  const K = G.kael, V = G.vant;
  for (const f of [K, V, ...G.cadets]) { f.hp = f.maxHp; f.poise = f.maxPoise; f.state = 'idle'; f.action = null; f.pull = null; f.orbit = null; f.anim.stop(0.01); f.anim.replant(); f.vel.set(0, 0, 0); f.stats = { hits: 0, taken: 0, parries: 0, maxCombo: 0 }; f.combo = 0; }
  K.fury = 0; K.pos.set(0.4, 0, 2.6); K.facing = Math.PI; V.pos.set(-0.4, 0, -3.4); V.facing = 0;
  if (full) { K.pos.set(0.6, 0, 6.2); G.ease = 0; G.secondUsed = false; G.said.clear(); G.kaelHits = 0; for (const f of [K, V]) { const w = f.c.wear; w.uWet.value = 0; w.uWetLine.value = 0; w.uMud.value = 0; w.uBlood.value = 1; w.uBloodPts.value.forEach(p => p.set(0, -10, 0, 0)); w.uScratch.value = 0.08; w.uDamage.value = 0; w.uDirt.value = 0.12; } }
  G.ai.ease = G.ease; G.ai.taunted = 0;
  G.time.slow = 0; G.time.hitstop = 0;
  if (G.melee) { V.pos.set(-4.2, 0, -10.6); V.state = 'cine'; G.cadets.forEach((c, i) => { c.pos.set(...SPAWN[i % SPAWN.length]); c.facing = 0; c.place(); }); G.felled = 0; }
  for (const f of [K, V]) { f.place(); f.anim.replant(); }
  K.anim.cape?.teleport(); V.anim.cape?.teleport();
}

// ------------------------------------------------------------------------------ melee: the first style test's fight
// Teal cadets, one after another, on the same ground. Not part of the day's record; a place to feel the pace.
const SPAWN = [[-1.6, 0, -6.4], [1.9, 0, -7.0], [0.2, 0, -8.2]];
async function setMelee(on) {
  const K = G.kael, V = G.vant;
  G.mode = 'cine'; ui.hud(false); ui.setVeil(true);
  await new Promise(r => setTimeout(r, 650));
  if (on && !G.cadets.length) {
    const n = qName === 'mobile' ? 2 : 3;
    for (let i = 0; i < n; i++) {
      ui.card('TEAL CADETS', `Calling the line: ${i + 1} of ${n}`, 0);
      await yieldFrame(); await yieldFrame();
      const c = buildCharacter({ ...TEAL_CADET, hair: { ...TEAL_CADET.hair, seed: 31 + i * 7 }, gear: { ...TEAL_CADET.gear, sword: { len: 0.84, width: 0.022, guard: 0.15, guardMat: 'steel', gripMat: 'cloth' } } }, { quality: 0.6 * P.char });
      const f = new Fighter(c, { scene, world: G.world, fx: G.fx, pos: SPAWN[i], facing: 0, hp: 44, poise: 18, speed: 3.1, team: 'teal', name: 'Teal cadet' });
      f.trail = G.fx.trail(c.sockets.blade, [0.8, 0.95, 1]);
      G.cadets.push(f);
    }
    renderer.compile(scene, camera);
    ui.hideCard();
  }
  G.melee = on;
  for (const c of G.cadets) c.c.root.visible = on;
  if (on) {
    const ring = { token: null, all: [] };
    ring.all = G.cadets.map((c, i) => new CadetAI(c, K, ring, i));
    G.ais = ring.all; G.foes = G.cadets;
    ui.foe('House Teal', 'Cadets', 'Felled'); ui.place('The Ford', 'Melee · not for the record');
  } else {
    G.ais = [G.ai]; G.foes = [V];
    ui.foe('Captain · House Teal', 'Vant', 'Guard'); ui.place('The Ford', 'Single combat for the crossing');
  }
  resetFight(true);
  if (on) K.pos.set(0.4, 0, 2.6);
  K.place(); K.anim.replant(); K.anim.cape?.teleport();
  ui.setVeil(false);
  if (on || Q.get('skip')) startFight(); else runIntro();
}
function meleeTick() {
  const K = G.kael;
  for (const c of G.cadets) {
    if (c.state === 'down' && c.hp <= 0 && c.t > 2.6) {
      // back across the ford: a fresh cadet from the far bank
      const sp = SPAWN[(G.felled + G.cadets.indexOf(c)) % SPAWN.length];
      c.pos.set(sp[0] + (Math.random() - 0.5), 0, sp[2] - 3); c.facing = 0; c.hp = c.maxHp; c.poise = c.maxPoise; c.state = 'idle'; c.vel.set(0, 0, 0);
      c.anim.stop(0.01); c.anim.replant(); c.place();
      const w = c.c.wear; w.uBloodPts.value.forEach(p => p.set(0, -10, 0, 0)); w.uDamage.value = 0; w.uScratch.value = 0.08;
    } else if (c.state === 'down' && c.hp > 0 && c.t > 1.1) c.getUp();
  }
  if (K.state === 'down' && K.t > 1.5) { K.hp = K.maxHp; K.getUp(); G.felled = 0; }
}

// ------------------------------------------------------------------------------ the player's moves
// Aim: the nearest man, leaning toward where the stick points.
function pickTarget(range = 4.4) {
  const K = G.kael, m = G.cam.worldDir(input.move);
  const want = m.lengthSq() > 0.05 ? new THREE.Vector3(m.x, 0, m.y).normalize() : K.forward();
  let best = null, bs = 1e9;
  for (const f of G.foes) {
    if (!f.alive() || f.state === 'cine') continue;
    const to = f.pos.clone().sub(K.pos).setY(0), d = to.length(); if (d > range) continue;
    const sc = d - to.normalize().dot(want) * 1.6 + (f.state === 'down' ? 3 : 0);
    if (sc < bs) { bs = sc; best = f; }
  }
  return best;
}
function doAction(n) {
  const K = G.kael;
  if (G.mode !== 'fight') return;
  const a = K.state === 'action' ? K.action : null;
  if (n === 'chain') {
    if (a?.clip.dash && a.t > 0.07) n = 'dashcut';
    else n = a?.name === 'chain1' ? 'chain2' : a?.name === 'chain2' ? 'chain3' : 'chain1';
  }
  if (n === 'breach' && K.fury < 100) return;
  if (n === 'hook' && G.hookCool > 0) return;
  const m = G.cam.worldDir(input.move), moving = m.lengthSq() > 0.05;
  let dir = null, target = null, force = n === 'dashcut';
  if (n === 'dodge') {
    if (G.dashCool > 0) { K.queued = 'dodge'; K.queuedT = 0.2; return; }
    dir = moving ? new THREE.Vector3(m.x, 0, m.y).normalize() : K.forward();
    // the dash cuts a strike short once the blow is on its way, as in the first test
    force = !!a && !a.clip.dash && (!a.clip.hit || a.t >= a.clip.hit[0]);
  } else {
    target = pickTarget(n === 'hook' ? 8 : 4.4);
    if (n === 'kick' && target && target.pos.distanceTo(K.pos) < 1.2) n = 'butt';
  }
  const act = K.act(n, { dir, target, force });
  if (!act) return;
  if (n === 'dodge') { K.facing = Math.atan2(dir.x, dir.z); G.dashCool = 0.42; }
  else if (target) { K.facing = Math.atan2(target.pos.x - K.pos.x, target.pos.z - K.pos.z); K.actDir = K.forward(); }
  else if (moving) { K.facing = Math.atan2(m.x, m.y); K.actDir = K.forward(); }
  if (n === 'breach') K.fury = 0;
  if (n === 'hook') G.hookCool = 2.2;
  for (const ai of G.ais) ai.noteFoe?.(n);
}

// ------------------------------------------------------------------------------ combat resolution
const _pv = new THREE.Vector3();
const ENV = {
  get fx() { return G.fx; }, get world() { return G.world; }, get cam() { return G.cam; }, time: G.time,
  scale: (A) => (A === G.vant ? 1 - G.ease * 0.18 : 1),
  pop(text, point, cls) { _pv.copy(point).project(camera); if (_pv.z > 1) return; ui.pop(text, (_pv.x * 0.5 + 0.5) * innerWidth, (-_pv.y * 0.5 + 0.5) * innerHeight, cls); },
};
function strike(A, D) {
  const r = resolve(A, D, ENV); if (!r) return;
  feedback(r, ENV);
  const K = G.kael, V = G.vant, { res, dmg } = r;
  if (res === 'evade') return;
  if (res === 'parry') { if (D === K) K.fury = Math.min(100, K.fury + 18); return; }
  if (res === 'block') return;
  if (A === K) {
    K.fury = Math.min(100, K.fury + (res === 'clash' ? 16 : r.clip.big ? 14 : 9));
    G.kaelHits++;
    if (!G.melee) {
      for (const [n, t] of TEXT.voiceAt) if (G.kaelHits === n && !G.said.has(t)) { G.said.add(t); say(t, 3.6); }
      if (K.fury >= 100 && !G.said.has('fury')) { G.said.add('fury'); say(TEXT.fury, 3.4); }
      if (D.hp < D.maxHp * 0.5 && !G.said.has('half')) { G.said.add('half'); say(TEXT.half, 3.4); }
    }
  } else if (D === K) {
    K.fury = Math.min(100, K.fury + 6); K.invuln = Math.max(K.invuln, 0.35); ui.hurt();
    if (!G.melee && dmg >= 12 && !G.said.has('hurt')) { G.said.add('hurt'); say(TEXT.hurt, 3.2); }
  }
  if (res === 'down') {
    if (G.melee) { if (D !== K) { G.felled++; G.time.slow = Math.max(G.time.slow, 0.3); } }
    else if (D === V) { G.endT = G.t; victory(); }
    else if (!G.secondUsed) secondWind();
    else lost();
  }
}

// dev: a crude sparring partner plays Kael (?bot=1), for soak tests
G.bot = !!Q.get('bot');
function bot(pressed) {
  const K = G.kael, V = pickTarget(30) || G.vant, d = K.pos.distanceTo(V.pos);
  const to = V.pos.clone().sub(K.pos).setY(0).normalize();
  if (d > 1.7) K.move.set(to.x, to.z); else K.move.set(0, 0);
  G.botT = (G.botT || 0) - 1;
  const va = V.action, vh = va?.clip.hit;
  if (va && vh && V.state === 'action' && va.t > vh[0] - 0.2 && va.t < vh[0] && Math.random() < 0.1) pressed.add(Math.random() < 0.5 ? 'parry' : 'dodge');
  if (d < 2.6 && G.botT < 0) { G.botT = 3 + Math.random() * 8; const r = Math.random(); pressed.add(K.fury >= 100 ? 'breach' : r < 0.62 ? 'chain' : r < 0.72 ? 'kick' : r < 0.82 ? 'heavy' : r < 0.92 ? 'ram' : 'hook'); }
  else if (d > 4 && Math.random() < 0.02) pressed.add('hook');
}

// ------------------------------------------------------------------------------ the loop
let last = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  let dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (G.fixedDt) dt = G.fixedDt;
  const pressed = input.poll();
  if (pressed.has('pause') && (G.mode === 'fight')) togglePause();
  if (G.paused) { renderer.render(scene, camera); return; }
  if ((pressed.has('confirm') || pressed.size) && G.mode === 'intro' && pressed.has('confirm')) G.skipShot = true;
  // time: hitstop freezes the fighters, slow-motion eases out
  let ts = 1; const T = G.time;
  if (T.hitstop > 0) { T.hitstop -= dt; ts = 0.03; }
  else if (T.slow > 0) { T.slow -= dt; ts = 0.3 + 0.7 * (1 - Math.min(1, T.slow / 0.4)); }
  G.t += dt; G.hookCool -= dt * ts; G.dashCool -= dt * ts;
  tick(dt * ts);
  const K = G.kael, V = G.vant;
  const all = G.melee ? [K, ...G.cadets] : [K, V];
  if (G.mode === 'fight') {
    const m = G.cam.worldDir(input.move);
    K.move.set(m.x, m.y);
    if (G.bot) bot(pressed);
    K.lockFace = null;
    for (const a of pressed) if (['chain', 'heavy', 'kick', 'ram', 'hook', 'breach', 'dodge', 'parry'].includes(a)) doAction(a);
    for (const ai of G.ais) ai.update(dt * ts);
    if (G.lastMode !== input.mode) { G.lastMode = input.mode; ui.hint(input.mode); input.showTouch(input.mode === 'touch' || (input.touch && input.mode !== 'pad' && touchy)); }
  }
  if (G.mode === 'intro' && K.move.lengthSq() > 0) { K.facing = Math.PI; }
  // eyes: Kael on the nearest man, every man on Kael
  const near = G.mode === 'fight' ? pickTarget(9) : null;
  K.anim.look = near ? near.headPos() : null;
  for (const f of G.foes) f.anim.look = G.mode === 'fight' || G.mode === 'intro' ? K.headPos() : null;
  for (const f of all) {
    if (f.blade) { f.prevTip.copy(f.blade.tip.getWorldPosition(new THREE.Vector3())); f.prevBase.copy(f.blade.base.getWorldPosition(new THREE.Vector3())); }
    f.update(dt, ts);
    const c = f.action?.clip;
    f.trail.on = f.state === 'action' && c && c.hit && f.action.t > c.hit[0] - 0.07 && f.action.t < c.hit[1] + 0.06 && (c.kind || 'blade') === 'blade';
    // the ram vents when it fires
    if (f === K && f.anim.piston > 0.6 && !f.vented) { f.vented = true; const r = f.c.ram; const p = r.housing.localToWorld(new THREE.Vector3(0.02, 0.1, -0.02)); G.fx.steam(p, [0, 1, -0.3], 16); }
    if (f.anim.piston < 0.2) f.vented = false;
  }
  if (G.melee && !all.includes(V)) V.update(dt, ts);
  // the hook line
  { const got = G.line.update(K, G.foes, G.world); if (got) { hooked(K, got); G.time.hitstop = 0.06; G.cam.shake(0.25); ENV.pop('HOOKED', got.chest(), 'gold'); } }
  // fighters do not pass through each other
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
    const A = all[i], B = all[j]; if (A.state === 'down' || B.state === 'down' || A.orbit || B.orbit) continue;
    const d = A.pos.clone().sub(B.pos).setY(0), l = d.length(), r = 0.72;
    if (l < r && l > 1e-4) { d.multiplyScalar((r - l) / l * 0.5); A.pos.add(d); B.pos.sub(d); A.place(); B.place(); }
  }
  if (G.mode === 'fight') { for (const f of G.foes) { strike(K, f); strike(f, K); } }
  if (G.melee) { if (G.mode === 'fight') meleeTick(); }
  else if (V.state === 'down' && G.mode === 'fight' && V.hp > 0 && V.t > 1.3) V.getUp();
  // watchers: they breathe and watch
  for (const w of G.watchers) { w.an.update(dt); const hp = K.pos; w.c.root.rotation.y += (Math.atan2(hp.x - w.c.root.position.x, hp.z - w.c.root.position.z) - w.c.root.rotation.y) * Math.min(1, dt * 0.8); }
  pumpVoice();
  G.fx.update(dt * ts);
  // the camera holds Kael and whoever he is fighting
  let other = null;
  if (G.mode === 'fight') { const t = pickTarget(12); other = t ? t.pos : null; }
  G.cam.update(dt, K.pos, other);
  { const on = G.cam.shot ? 1 : 0, k = G.key; k.intensity += (on * 1.5 - k.intensity) * Math.min(1, dt * 4);
    if (on) { const f = G.cam.focus, c = camera.position, side = new THREE.Vector3(c.z - f.z, 0, f.x - c.x).normalize(); k.position.copy(c).addScaledVector(side, 1.5).add(new THREE.Vector3(0, 2.5, 0)); k.target.position.copy(f); } }
  G.world.focus(camera.position, K.pos.clone().lerp(other || V.pos, 0.3));
  G.world.update(G.t, dt);
  if (G.mode === 'fight') {
    if (G.melee) { const t = near || G.cadets[0]; ui.bars(K, { hp: t.hp, maxHp: t.maxHp, poise: Math.min(10, G.felled), maxPoise: 10 }); ui.R.querySelector('.nm').textContent = `Cadets · ${G.felled}`; }
    else ui.bars(K, V);
  }
  renderer.render(scene, camera);
}
function togglePause() {
  G.paused = !G.paused;
  ui.pause(G.paused, {
    quality: qName, melee: G.melee, resume: () => togglePause(),
    quality2: () => { store.set('gar.quality', qName === 'high' ? 'mobile' : 'high'); qName = qName === 'high' ? 'mobile' : 'high'; location.reload(); },
    restart: () => { togglePause(); resetFight(true); if (G.melee) startFight(); else runIntro(); },
    toggleMelee: () => { togglePause(); setMelee(!G.melee); },
  });
}
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });
renderer.domElement.addEventListener('pointerdown', () => { if (G.mode === 'intro') G.skipShot = true; });
boot().catch(e => { console.error(e); ui.progress(1, 'FAILED: ' + e.message); });
