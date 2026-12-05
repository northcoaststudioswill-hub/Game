// SOOTBORN: THE ASSAY — GAR vertical slice. The Ford, day nineteen: single combat for the crossing.
import * as THREE from 'three';
import { makeRenderer, QUALITY, tick } from '../render/stage.js';
import { GLOBAL } from '../render/materials.js';
import { buildCharacter } from '../char/builder.js';
import { KAEL, VANT, LUCAN, TEAL_CADET, VIOLET_CADET } from '../char/defs.js';
import { buildFord } from '../world/ford.js';
import { Fighter } from './fighter.js';
import { FightCamera } from './camera.js';
import { DuellistAI } from './ai.js';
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
const G = { mode: 'load', t: 0, timeScale: 1, hitstop: 0, slow: 0, paused: false, kaelHits: 0, ease: 0, secondUsed: false, said: new Set(), started: 0 };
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
  G.kael = new Fighter(kc, { scene, world, fx, pos: [0.6, 0, 6.2], facing: Math.PI, hp: 100, poise: 45, speed: 4.8, team: 'violet' });
  G.vant = new Fighter(vc, { scene, world, fx, pos: [-0.4, 0, -3.4], facing: 0, hp: 180, poise: 55, speed: 3.6, team: 'teal' });
  G.kael.trail = fx.trail(kc.sockets.blade, [1, 0.92, 0.75]);
  G.vant.trail = fx.trail(vc.sockets.blade, [0.8, 0.95, 1]);
  for (const f of [G.kael, G.vant]) { f.update(1 / 60); f.anim.cape?.teleport(); }
  G.ai = new DuellistAI(G.vant, G.kael);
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
  Object.assign(G, { victory, secondWind, lost, resetFight });
  if (Q.get('skip')) startFight(); else runIntro();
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
  G.vant.state = 'idle';
  if (Q.get('skip')) { G.kael.pos.set(0.4, 0, 2.2); G.kael.facing = Math.PI; }
}

async function secondWind() {
  G.mode = 'cine';
  G.secondUsed = true;
  const K = G.kael, V = G.vant;
  ui.hud(false); input.showTouch(false);
  V.move.set(0, 0); V.anim.stop(0.2); V.state = 'cine';
  G.slow = 0;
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
  G.slow = 1.4;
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
  for (const f of [K, V]) { f.hp = f.maxHp; f.poise = f.maxPoise; f.state = 'idle'; f.action = null; f.anim.stop(0.01); f.vel.set(0, 0, 0); f.stats = { hits: 0, taken: 0, parries: 0, maxCombo: 0 }; f.combo = 0; }
  K.fury = 0; K.pos.set(0.4, 0, 2.6); K.facing = Math.PI; V.pos.set(-0.4, 0, -3.4); V.facing = 0;
  if (full) { K.pos.set(0.6, 0, 6.2); G.ease = 0; G.secondUsed = false; G.said.clear(); G.kaelHits = 0; for (const f of [K, V]) { const w = f.c.wear; w.uWet.value = 0; w.uWetLine.value = 0; w.uMud.value = 0; w.uBlood.value = 1; w.uBloodPts.value.forEach(p => p.set(0, -10, 0, 0)); w.uScratch.value = 0.08; w.uDamage.value = 0; w.uDirt.value = 0.12; } }
  G.ai.ease = G.ease; G.ai.taunted = 0;
  G.slow = 0;
  K.anim.cape?.teleport();
}

// ------------------------------------------------------------------------------ the player's moves
function chainName() {
  const a = G.kael.action;
  if (a && G.kael.state === 'action') { if (a.name === 'chain1') return 'chain2'; if (a.name === 'chain2') return 'chain3'; }
  return 'chain1';
}
function doAction(n) {
  const K = G.kael, V = G.vant;
  if (n === 'chain') n = chainName();
  if (n === 'breach' && K.fury < 100) return;
  const toV = V.pos.clone().sub(K.pos).setY(0), d = toV.length();
  let dir = null;
  if (n === 'dodge') {
    const m = G.cam.worldDir(input.move);
    dir = m.lengthSq() > 0.02 ? new THREE.Vector3(m.x, 0, m.y).normalize() : K.forward().negate();
  } else if (d < 5) { K.facing = Math.atan2(toV.x, toV.z); dir = toV.normalize(); }
  const a = K.act(n, { dir });
  if (!a) return;
  if (n === 'breach') K.fury = 0;
  if (V.state === 'action' || true) G.ai.noteFoe(n);
}

// ------------------------------------------------------------------------------ combat resolution
function resolve(A, D) {
  if (!A.active() || D.hp <= 0 || D.state === 'down') return;
  if (D.inIframes()) return;
  if (A.hitDone.has(D)) return;
  // the strike's authored arc: reach from the attacker's centre and a half-angle about the facing.
  // The visual blade sells the swing; the arc decides it, so a hit reads the same every time.
  const n = A.action.name, s = { kind: n === 'kick' ? 'kick' : (n === 'ram' || n === 'breach') ? 'ram' : 'blade' };
  const ARC = { chain1: [1.75, 75], chain2: [1.75, 75], chain3: [1.9, 55], heavy: [1.95, 70], kick: [1.35, 40], ram: [1.45, 40], breach: [1.75, 45], lunge: [2.1, 35], cut: [1.8, 70] };
  const [reach, half] = ARC[n] || [A.action.clip.reach || 1.7, 60];
  const [c0, c1, cr] = D.hurtCapsule();
  const to = D.pos.clone().sub(A.pos).setY(0), dist = to.length();
  const ang = Math.acos(THREE.MathUtils.clamp(to.clone().normalize().dot(A.forward()), -1, 1)) * 180 / Math.PI;
  const hit = dist - cr <= reach && ang <= half;
  const point = c0.clone().lerp(c1, s.kind === 'kick' ? 0.25 : 0.62).addScaledVector(to.normalize(), -cr * 0.9);
  if (!hit) return;
  A.hitDone.add(D);
  const clip = A.action.clip;
  // parry: the blade meets the line
  if (D.inParry() && s.kind !== 'ram') {
    A.stagger(D.pos.clone().sub(A.pos).setY(0).normalize());
    D.riposte = 1.6; D.stats.parries++;
    G.fx.sparks(point, [0, 1, 0], 34); G.cam.shake(0.35); G.hitstop = 0.14; G.slow = 0.35;
    if (D === G.kael) { D.fury = Math.min(100, D.fury + 18); }
    return;
  }
  let dmg = clip.dmg * (A.riposte > 0 ? A.riposte : 1) * (A === G.vant ? (1 - G.ease * 0.18) : 1);
  A.riposte = 0;
  const res = D.takeHit({ from: A, dmg, poise: clip.poise ?? 10, push: clip.push, guardBreak: clip.guardBreak || A.action.name === 'kick', kind: s.kind, point });
  const dir = point.clone().sub(A.pos).setY(0.4).normalize();
  if (res === 'block') {
    G.fx.sparks(point, dir.toArray(), 16); G.hitstop = 0.05; G.cam.shake(0.12);
  } else {
    if (s.kind === 'blade') { G.fx.sparks(point, dir.toArray(), 10); G.fx.blood(point, dir.toArray(), 8); }
    else { G.fx.dust(point, 6, [0.8, 0.78, 0.72]); if (s.kind === 'ram') G.fx.steam(point, dir.toArray(), 14); }
    const depth = G.world.waterDepth(D.pos.x, D.pos.z);
    if (depth > 0.02) { G.fx.splash(D.pos.clone().setY(-0.32), res === 'down' ? 60 : 24, res === 'down' ? 1.4 : 1); G.world.water.splash(D.pos.x, D.pos.z, 1); }
    G.hitstop = Math.min(0.16, 0.05 + dmg / 220); G.cam.shake(Math.min(0.6, 0.15 + dmg / 60));
    A.stats.hits++; A.combo++; A.comboT = 1.4; A.stats.maxCombo = Math.max(A.stats.maxCombo, A.combo);
    if (A === G.kael) {
      A.fury = Math.min(100, A.fury + 9);
      G.kaelHits++;
      for (const [n, t] of TEXT.voiceAt) if (G.kaelHits === n && !G.said.has(t)) { G.said.add(t); say(t, 3.6); }
      if (A.fury >= 100 && !G.said.has('fury')) { G.said.add('fury'); say(TEXT.fury, 3.4); }
      if (D.hp < D.maxHp * 0.5 && !G.said.has('half')) { G.said.add('half'); say(TEXT.half, 3.4); }
    } else {
      D.fury = Math.min(100, D.fury + 6);
      if (dmg >= 12 && !G.said.has('hurt')) { G.said.add('hurt'); say(TEXT.hurt, 3.2); }
    }
  }
  if (res === 'down') {
    if (D === G.vant) { G.endT = G.t; victory(); }
    else if (!G.secondUsed) secondWind();
    else lost();
  }
}

// dev: a crude sparring partner plays Kael (?bot=1), for soak tests
G.bot = !!Q.get('bot');
function bot(pressed) {
  const K = G.kael, V = G.vant, d = K.pos.distanceTo(V.pos);
  const to = V.pos.clone().sub(K.pos).setY(0).normalize();
  if (d > 1.9) K.move.set(to.x, to.z); else K.move.set(0, 0);
  G.botT = (G.botT || 0) - 1;
  const va = V.action, vh = va?.clip.hit;
  if (va && vh && V.state === 'action' && va.t > vh[0] - 0.2 && va.t < vh[0] && Math.random() < 0.08) pressed.add(Math.random() < 0.5 ? 'parry' : 'dodge');
  if (d < 2.4 && G.botT < 0) { G.botT = 6 + Math.random() * 10; const r = Math.random(); pressed.add(K.fury >= 100 ? 'breach' : r < 0.6 ? 'chain' : r < 0.75 ? 'kick' : r < 0.9 ? 'heavy' : 'ram'); }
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
  let ts = 1;
  if (G.hitstop > 0) { G.hitstop -= dt; ts = 0.04; }
  else if (G.slow > 0) { G.slow -= dt; ts = 0.35 + 0.65 * (1 - Math.min(1, G.slow / 0.4)); }
  G.t += dt;
  tick(dt * ts);
  const K = G.kael, V = G.vant;
  if (G.mode === 'fight') {
    const m = G.cam.worldDir(input.move);
    K.move.set(m.x, m.y);
    if (G.bot) bot(pressed);
    K.lockFace = null;
    for (const a of pressed) if (['chain', 'heavy', 'kick', 'ram', 'breach', 'dodge', 'parry'].includes(a)) doAction(a);
    G.ai.update(dt * ts);
    if (G.lastMode !== input.mode) { G.lastMode = input.mode; ui.hint(input.mode); input.showTouch(input.mode === 'touch' || (input.touch && input.mode !== 'pad' && touchy)); }
  }
  if (G.mode === 'intro' && K.move.lengthSq() > 0) { K.facing = Math.PI; }
  for (const f of [K, V]) {
    if (f.blade) { f.prevTip.copy(f.blade.tip.getWorldPosition(new THREE.Vector3())); f.prevBase.copy(f.blade.base.getWorldPosition(new THREE.Vector3())); }
    f.update(dt, ts);
    f.trail.on = f.state === 'action' && f.action && f.action.clip.hit && f.action.t > f.action.clip.hit[0] - 0.06 && f.action.t < f.action.clip.hit[1] + 0.05 && !['kick', 'ram', 'breach'].includes(f.action.name);
    // the ram vents when it fires
    if (f === K && f.anim.piston > 0.6 && !f.vented) { f.vented = true; const r = f.c.ram; const p = r.housing.localToWorld(new THREE.Vector3(0.02, 0.1, -0.02)); G.fx.steam(p, [0, 1, -0.3], 16); }
    if (f.anim.piston < 0.2) f.vented = false;
  }
  // fighters do not pass through each other
  { const d = K.pos.clone().sub(V.pos).setY(0), l = d.length(), r = 0.7; if (l < r && l > 1e-4) { d.multiplyScalar((r - l) / l * 0.5); K.pos.add(d); V.pos.sub(d); K.place(); V.place(); } }
  if (G.mode === 'fight') { resolve(K, V); resolve(V, K); }
  if (G.mode === 'fight' && V.state === 'down' && !V.anim.action) { /* stays down */ }
  if (V.state === 'down' && G.mode === 'fight' && V.hp > 0 && V.t > 1.6) V.getUp();
  // watchers: they breathe and watch
  for (const w of G.watchers) { w.an.update(dt); const hp = K.pos; w.c.root.rotation.y += (Math.atan2(hp.x - w.c.root.position.x, hp.z - w.c.root.position.z) - w.c.root.rotation.y) * Math.min(1, dt * 0.8); }
  pumpVoice();
  G.fx.update(dt * ts);
  G.cam.update(dt, K.pos, G.mode === 'fight' ? V.pos : null);
  { const on = G.cam.shot ? 1 : 0, k = G.key; k.intensity += (on * 1.5 - k.intensity) * Math.min(1, dt * 4);
    if (on) { const f = G.cam.focus, c = camera.position, side = new THREE.Vector3(c.z - f.z, 0, f.x - c.x).normalize(); k.position.copy(c).addScaledVector(side, 1.5).add(new THREE.Vector3(0, 2.5, 0)); k.target.position.copy(f); } }
  G.world.focus(camera.position, K.pos.clone().lerp(V.pos, 0.3));
  G.world.update(G.t, dt);
  if (G.mode === 'fight') ui.bars(K, V);
  renderer.render(scene, camera);
}
function togglePause() {
  G.paused = !G.paused;
  ui.pause(G.paused, {
    quality: qName, resume: () => togglePause(),
    quality2: () => { store.set('gar.quality', qName === 'high' ? 'mobile' : 'high'); qName = qName === 'high' ? 'mobile' : 'high'; location.reload(); },
    restart: () => { togglePause(); resetFight(true); runIntro(); },
  });
}
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });
renderer.domElement.addEventListener('pointerdown', () => { if (G.mode === 'intro') G.skipShot = true; });
boot().catch(e => { console.error(e); ui.progress(1, 'FAILED: ' + e.message); });
