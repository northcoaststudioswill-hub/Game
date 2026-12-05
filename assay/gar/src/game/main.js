// SOOTBORN: THE ASSAY — GAR. The clerk's desk in the Spire, and the memories he opens from it.
// A run is one memory of the Assay: days of the war, the night before, then a fixed fight (the Ford,
// day nineteen: single combat for the crossing). Win or lose, it is written into the ledger.
import * as THREE from 'three';
import { makeRenderer, QUALITY, tick } from '../render/stage.js';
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
import { buildHub } from './hub.js';
import { MEMORIES, memory, newMods, loadLedger, saveLedger, clearLedger, ARENAS, FOES, newRun, roomTotal, offer, closeRun, CALENDAR, dayWord } from './run.js';

const Q = new URLSearchParams(location.search);
const touchy = matchMedia('(pointer: coarse)').matches;
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
let qName = Q.get('q') || store.get('gar.quality') || (touchy && Math.min(innerWidth, innerHeight) < 820 ? 'mobile' : 'high');
const PRESET = {
  high: { r: QUALITY.high, world: 1, char: 1, shadow: 2048, watchers: true },
  mobile: { r: { ...QUALITY.mobile, pixelRatio: 1.25 }, world: 0.55, char: 0.72, shadow: 1024, watchers: false },
  // headless checks: everything coarse, nothing soft
  test: { r: { pixelRatio: 0.5, shadow: 512, aa: false, shadowType: THREE.BasicShadowMap }, world: 0.3, char: 0.45, shadow: 512, watchers: false, noShadow: true },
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
if (P.noShadow) renderer.shadowMap.enabled = false;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(36, innerWidth / innerHeight, 0.1, 400);
const ui = new UI();
const input = new Input(renderer.domElement);
// mode: load | hub | intro | fight | cine | choice.  view: which scene is drawn.  enc: duel | room | melee.
const G = { mode: 'load', view: 'valley', enc: null, t: 0, timeScale: 1, time: { hitstop: 0, slow: 0 }, paused: false, melee: false, felled: 0, hookCool: 0, dashCool: 0, kaelHits: 0, count: 0, ease: 0, winds: 1, said: new Set(), started: 0,
  run: null, room: null, mods: newMods(), foes: [], ais: [], pool: [], ring: { token: null, all: [] } };
G.ledger = loadLedger();
window.GAME = G; G.input = input; G.ui = ui;
// Kael's lines queue rather than talk over each other
const vq = []; let vBusy = 0;
function say(t, d = 3.2) { if (vBusy > G.t) vq.push([t, d]); else { ui.voice(t, d); vBusy = G.t + d * 0.8; } }
function pumpVoice() { if (vq.length && vBusy <= G.t) { const [t, d] = vq.shift(); ui.voice(t, d); vBusy = G.t + d * 0.8; } }

const yieldFrame = () => new Promise(r => setTimeout(r, 16));
const CADET_DEF = (i) => ({ ...TEAL_CADET, hair: { ...TEAL_CADET.hair, seed: 31 + i * 7 }, gear: { ...TEAL_CADET.gear, sword: { len: 0.84, width: 0.022, guard: 0.15, guardMat: 'steel', gripMat: 'cloth' } } });
async function boot() {
  ui.progress(0.05, 'the valley');
  await yieldFrame();
  const world = buildFord(renderer, scene, { world: P.world, shadow: P.shadow, shadowSize: 12 });
  G.world = world;
  const fx = new FX(scene, { max: qName === 'high' ? 900 : 500 }); fx.ground = (x, z) => Math.max(world.height(x, z), -0.32);
  G.fx = fx;
  ui.progress(0.3, 'Kael'); await yieldFrame();
  const kc = buildCharacter(KAEL, { quality: P.char });
  ui.progress(0.5, 'Captain Vant'); await yieldFrame();
  const vc = buildCharacter(VANT, { quality: P.char });
  G.kael = new Fighter(kc, { scene, world, fx, pos: [0.6, 0, 6.2], facing: Math.PI, hp: 100, poise: 45, speed: 5.4, team: 'violet', player: true });
  G.vant = new Fighter(vc, { scene, world, fx, pos: [-0.4, 0, -3.4], facing: 0, hp: 460, poise: 60, speed: 3.6, team: 'teal', boss: true });
  G.line = new HookLine(scene);
  G.kael.trail = fx.trail(kc.sockets.blade, [1, 0.92, 0.75]);
  G.vant.trail = fx.trail(vc.sockets.blade, [0.8, 0.95, 1]);
  for (const f of [G.kael, G.vant]) { f.update(1 / 60); f.anim.cape?.teleport(); }
  G.ai = new DuellistAI(G.vant, G.kael);
  G.ai.onTaunt = (i) => ui.taunt(TEXT.taunt[i % 3]);
  G.kael.onQueued = (n) => doAction(n);
  // the watchers in the tree line
  G.watchers = [];
  ui.progress(0.66, 'the watchers'); await yieldFrame();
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
  ui.progress(0.84, 'the desk'); await yieldFrame();
  G.hub = buildHub(renderer, { quality: P.char, shadow: Math.min(1024, P.shadow), shadows: !P.noShadow }); G.hub.resize();
  // a cinematographer's key: in a cut, a soft warm light from over the camera's shoulder, so faces read
  G.key = new THREE.DirectionalLight('#ffe6c4', 0); scene.add(G.key, G.key.target);
  G.cam = new FightCamera(camera, { yaw: -0.22, pitch: 0.72, dist: 9.4 });
  ui.progress(1, 'ready'); await yieldFrame();
  // warm the shaders before the first frame is seen
  renderer.compile(scene, camera); renderer.compile(G.hub.scene, G.hub.camera);
  ui.loaded();
  Object.assign(G, { victory, secondWind, lost, resetFight, practice, startRun, enterHub, enterRoom, carry, openBook, endRun });
  window.GAME.ready = true;
  requestAnimationFrame(loop);
  const m = Q.get('mode');
  if (m === 'melee') { G.poolReady = buildPool(); await practice('melee'); }
  else if (m === 'duel' || Q.get('skip')) { await practice('duel'); G.poolReady = buildPool(); }
  else if (m === 'run') { G.poolReady = buildPool(); await startRun(); }
  else { enterHub(); G.poolReady = buildPool(); }
}
// House Teal's line: three bodies, built while he stands at the desk, reused day after day.
async function buildPool() {
  for (let i = 0; i < 3; i++) {
    await new Promise(r => setTimeout(r, 120));
    const c = buildCharacter(CADET_DEF(i), { quality: 0.6 * P.char });
    const f = new Fighter(c, { scene, world: G.world, fx: G.fx, pos: SPAWN[i], facing: 0, hp: 44, poise: 18, speed: 3.6, team: 'teal', name: 'Teal cadet' });
    f.trail = G.fx.trail(c.sockets.blade, [0.8, 0.95, 1]);
    f.update(1 / 60); c.root.visible = false; f.hp = 0;
    G.pool.push(f);
  }
  renderer.compile(scene, camera);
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
// seen before: the card, his salute, and on with it
async function shortIntro() {
  G.mode = 'intro'; ui.hud(false); input.showTouch(false);
  const K = G.kael, V = G.vant;
  K.pos.set(0.4, 0, 3.4); K.facing = Math.PI; K.place(); K.anim.replant();
  G.cam.cut(closeUp(V, 3.0, 1.0, 0.14), closeUp(V, 2.2, 0.6, 0.05), 2.4);
  V.act('salute'); V.state = 'cine';
  ui.card(TEXT.intro[0][0], 'Day nineteen. Single combat for the crossing.', 2.2);
  await wait(2.3);
  startFight();
}
function startFight() {
  G.mode = 'fight'; if (!G.started) G.started = G.t;
  ui.clearCaption(); ui.hideCard(); ui.hud(true); if (touchy && input.touch) input.mode = 'touch'; ui.hint(input.mode); input.showTouch(!!input.touch);
  G.cam.release();
  if (G.enc === 'duel') G.vant.state = 'idle';
  G.kael.anim.replant();
  if (G.enc === 'duel' && Q.get('skip') && !G.run) { G.kael.pos.set(0.4, 0, 2.2); G.kael.facing = Math.PI; }
}
const windsLeft = () => (G.run ? G.run.winds : G.winds);
const showCarried = () => ui.carried(G.run ? G.run.mem.map(id => memory(id).name) : [], G.enc === 'melee' ? 0 : windsLeft());
async function secondWind() {
  G.mode = 'cine';
  if (G.run) G.run.winds--; else G.winds--;
  showCarried();
  const K = G.kael, V = G.vant;
  ui.hud(false); input.showTouch(false);
  for (const f of G.foes) { f.move.set(0, 0); if (f === V) { f.anim.stop(0.2); f.state = 'cine'; } }
  G.time.slow = 0;
  G.cam.cut(closeUp(K, 2.2, 0.8, 0.5), closeUp(K, 1.6, 0.5, 0.25), 3.5);
  await wait(1.2);
  ui.setBloom(true);
  ui.caption(TEXT.second, 3.6);
  await wait(3.2);
  ui.setBloom(false);
  K.hp = K.maxHp * 0.55; K.fury = 100; K.getUp();
  if (G.enc === 'duel') { say(TEXT.fury, 3.4); G.said.add('fury'); }
  await wait(1.0);
  if (G.enc === 'duel') V.state = 'idle';
  G.cam.release(); ui.hud(true); input.showTouch(true);
  G.mode = 'fight';
}
// the duel alone, lost twice: it is reset a little easier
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
// in a memory there is no reset: it breaks, and he is back at the desk
async function memoryBreaks() {
  G.mode = 'cine'; ui.hud(false); input.showTouch(false); G.time.slow = 1.2;
  await wait(1.8); ui.setVeil(true); await wait(0.7);
  ui.card('THE MEMORY BREAKS', 'He is back at the desk. The thread is lost for now.', 0);
  await wait(2.8); ui.hideCard();
  endRun('broken');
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
  // the outro (canon) plays in full the first time it is earned; after that the record is enough
  if (!G.run || !G.ledger.seen.fordTaken) {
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
  } else { ui.setVeil(true); await wait(0.7); }
  if (G.run) return endRun('taken');
  const secs = Math.round(G.endT - G.started);
  ui.record([
    ['Result', 'The crossing taken'], ['Time', `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`],
    ['Strikes landed', K.stats.hits], ['Parries', K.stats.parries], ['Longest chain', K.stats.maxCombo],
    ['Damage taken', Math.round(K.stats.taken)], ['Second wind', G.winds > 0 ? 'Unspent' : 'Spent'], ['Bouts', 1 + G.ease],
  ], TEXT.win, 'NOT ENTERED', () => { ui.setVeil(false); resetFight(true); runIntro(); });
}

// ------------------------------------------------------------------------------ bodies
function freshWear(f) { const w = f.c.wear; w.uWet.value = 0; w.uWetLine.value = 0; w.uMud.value = 0; w.uBlood.value = 1; w.uBloodPts.value.forEach(p => p.set(0, -10, 0, 0)); w.uScratch.value = 0.08; w.uDamage.value = 0; w.uDirt.value = 0.12; w.uTele.value = 0; }
function fresh(f) {
  f.hp = f.maxHp; f.poise = f.maxPoise; f.state = 'idle'; f.t = 0; f.action = null; f.pull = null; f.orbit = null; f.hook = null; f.lying = null; f.struck = 0; f.steadyT = 0; f.invuln = 0; f.riposte = 0; f.guarding = false;
  f.queued = null; f.move.set(0, 0); f.vel.set(0, 0, 0); f.anim.stop(0.01); f.anim.replant(); f.stats = { hits: 0, taken: 0, parries: 0, maxCombo: 0 }; f.combo = 0; if (f.trail) f.trail.on = false;
}
function hideVant() { const V = G.vant; V.c.root.visible = false; V.state = 'cine'; V.trail.on = false; V.c.wear.uTele.value = 0; }
function clearFoes() { for (const f of G.pool) { f.c.root.visible = false; f.trail.on = false; f.hp = 0; } G.foes = []; G.ais = []; G.ring.token = null; G.ring.all = []; }
function resetFight(full) {
  const K = G.kael, V = G.vant;
  for (const f of [K, V, ...G.foes]) fresh(f);
  K.fury = 0; K.pos.set(0.4, 0, 2.6); K.facing = Math.PI; V.pos.set(-0.4, 0, -3.4); V.facing = 0;
  if (full) { K.pos.set(0.6, 0, 6.2); G.ease = 0; G.winds = 1; G.said.clear(); G.kaelHits = 0; G.count = 0; G.started = 0; for (const f of [K, V, ...G.foes]) freshWear(f); }
  G.ai.ease = G.ease; G.ai.taunted = 0;
  G.time.slow = 0; G.time.hitstop = 0;
  if (G.enc === 'melee') { hideVant(); G.foes.forEach((c, i) => { c.pos.set(...SPAWN[i % SPAWN.length]); c.facing = 0; c.place(); }); G.felled = 0; K.pos.set(0.4, 0, 2.6); }
  else V.c.root.visible = true;
  for (const f of [K, V]) { f.place(); f.anim.replant(); }
  K.anim.cape?.teleport(); V.anim.cape?.teleport();
  showCarried();
}

// ------------------------------------------------------------------------------ the desk
function enterHub() {
  G.mode = 'hub'; G.run = null; G.room = null; G.enc = null; G.melee = false; G.mods = newMods(); G.paused = false;
  clearFoes(); if (G.world) G.world.arena = null;
  ui.hud(false); input.showTouch(false); ui.hideCard(); ui.clearCaption(); ui.strip(null); ui.carried([], 0); ui.pause(false);
  G.view = 'hub'; G.hub.enter(); G.bookOpen = false; G.hub.lean(false);
  ui.setVeil(false); ui.desk(true, openBook);
}
function openBook() {
  if (G.mode !== 'hub') return;
  G.bookOpen = true; G.bookAt = G.t; G.hub.lean(true); ui.desk(false);
  const L = G.ledger;
  ui.ledger(true, L, CALENDAR, MEMORIES.map(m => ({ id: m.id, name: m.name, text: m.text, on: L.recalled.includes(m.id) })), {
    open: () => startRun(), duel: () => practice('duel'), melee: () => practice('melee'),
    close: () => { G.bookOpen = false; G.hub.lean(false); ui.ledger(false); ui.desk(true, openBook); },
    forget: () => { G.ledger = clearLedger(); openBook(); },
  });
}
// the page turns: out of the room and into the valley
async function toValley(title, sub) {
  G.mode = 'cine'; ui.ledger(false); ui.desk(false); ui.setVeil(true);
  await wait(0.7);
  G.view = 'valley'; G.bookOpen = false;
  if (title) ui.card(title, sub, 0);
  if (G.poolReady && G.pool.length < 3) await G.poolReady;
}

// ------------------------------------------------------------------------------ not for the record: the duel alone, and the melee
// Teal cadets, one after another, on the Ford's ground: the first style test's fight, a place to feel the pace.
const SPAWN = [[-1.6, 0, -6.4], [1.9, 0, -7.0], [0.2, 0, -8.2]];
async function practice(kind) {
  const K = G.kael, V = G.vant, first = G.mode === 'load';
  if (first) { G.mode = 'cine'; ui.setVeil(true); G.view = 'valley'; if (kind === 'melee' && G.poolReady) { ui.card('TEAL CADETS', 'Calling the line', 0); await G.poolReady; } }
  else await toValley(kind === 'melee' ? 'TEAL CADETS' : 'THE FORD', 'Not for the record');
  G.run = null; G.room = null; G.mods = newMods(); G.world.arena = null; G.world.setTime('noon'); G.cam.yaw = ARENAS.ford.cam;
  clearFoes(); K.maxHp = 100;
  G.enc = kind; G.melee = kind === 'melee';
  if (G.melee) {
    G.foes = [...G.pool];
    G.foes.forEach((f, i) => { const o = FOES.c; f.maxHp = 44; f.maxPoise = o.poise; f.speedMax = o.speed; f.dmgScale = 1; f.kindName = 'Cadet'; f.c.root.scale.setScalar(1); f.c.root.visible = true; f.ai = new CadetAI(f, K, G.ring, i); });
    G.ais = G.foes.map(f => f.ai); G.ring.all = G.ais;
    ui.foe('House Teal', 'Cadets', 'Felled'); ui.place('The Ford', 'Melee · not for the record');
  } else {
    G.foes = [V]; G.ais = [G.ai];
    ui.foe('Captain · House Teal', 'Vant', 'Guard'); ui.place('The Ford', 'Single combat · not for the record');
  }
  ui.strip(null);
  resetFight(true);
  K.place(); K.anim.replant(); K.anim.cape?.teleport();
  await wait(0.3);
  ui.hideCard(); ui.setVeil(false);
  if (G.melee || Q.get('skip')) startFight(); else runIntro();
}
function meleeTick() {
  const K = G.kael;
  for (const c of G.foes) {
    if (c.state === 'down' && c.hp <= 0 && c.t > 2.6) {
      // back across the ford: a fresh cadet from the far bank
      const sp = SPAWN[(G.felled + G.foes.indexOf(c)) % SPAWN.length];
      c.pos.set(sp[0] + (Math.random() - 0.5), 0, sp[2] - 3); c.facing = 0; fresh(c); freshWear(c); c.place();
    } else if (c.state === 'down' && c.hp > 0 && c.t > 1.1) c.getUp();
  }
  if (K.state === 'down' && K.t > 1.5) { K.hp = K.maxHp; K.getUp(); G.felled = 0; }
}

// ------------------------------------------------------------------------------ a memory: the run
async function startRun() {
  const K = G.kael;
  if (G.mode === 'load') { G.mode = 'cine'; ui.setVeil(true); G.view = 'valley'; if (G.poolReady) await G.poolReady; }
  else await toValley('THE ASSAY', 'Four years after the furnace');
  const seed = Q.get('seed') ? +Q.get('seed') : undefined;
  G.run = newRun(G.ledger, seed); G.mods = newMods(); G.enc = 'room'; G.melee = false;
  G.run.started = G.t; G.started = G.t; G.kaelHits = 0; G.count = 0; G.ease = 0; G.felled = 0; G.said.clear();
  K.maxHp = 100; fresh(K); freshWear(K); K.fury = 0;
  fresh(G.vant); freshWear(G.vant);
  await wait(1.1);
  await enterRoom(0);
}
// one of two or three things, on slips of paper
function choose(title, sub, opts) {
  return new Promise(res => { G.mode = 'choice'; input.showTouch(false); ui.choice(title, sub, opts, (i) => { G.mode = 'cine'; res(opts[i]); }); });
}
function carry(m) {
  const K = G.kael, run = G.run, hp0 = G.mods.maxHp;
  run.mem.push(m.id); m.apply(G.mods, run);
  if (G.mods.maxHp !== hp0) { const add = G.mods.maxHp - hp0; K.maxHp += add; K.hp += add; }
  showCarried();
}
function spawnWave(types) {
  const K = G.kael, A = ARENAS[G.room.arena];
  const free = G.pool.filter(f => f.hp <= 0);
  types.forEach((ty, k) => {
    const f = free[k]; if (!f) return;
    if (f.c.root.visible) G.fx.dust(f.pos.clone().setY(f.pos.y + 0.25), 12);
    const o = FOES[ty], ang = A.from + (k - (types.length - 1) / 2) * 0.55 + (Math.random() - 0.5) * 0.2, rr = A.r - 0.7;
    f.pos.set(A.c[0] + Math.sin(ang) * rr, 0, A.c[1] + Math.cos(ang) * rr);
    f.facing = Math.atan2(K.pos.x - f.pos.x, K.pos.z - f.pos.z);
    f.maxHp = o.hp; f.maxPoise = o.poise; f.speedMax = o.speed; f.dmgScale = o.dmg; f.kind = ty; f.kindName = o.name;
    f.c.root.scale.setScalar(o.scale || 1); f.c.root.visible = true;
    fresh(f); freshWear(f); f.place();
    f.ai = new CadetAI(f, K, G.ring, k, o);
    if (!G.foes.includes(f)) G.foes.push(f);
  });
  G.ais = G.foes.map(f => f.ai); G.ring.all = G.ais; G.ring.token = null;
}
async function enterRoom(i) {
  const run = G.run, K = G.kael, V = G.vant;
  run.i = i; const room = run.rooms[i], A = ARENAS[room.arena]; G.room = room;
  G.mode = 'cine'; ui.hud(false); input.showTouch(false); ui.setVeil(true);
  await wait(0.55);
  ui.hideCard(); ui.clearCaption();
  clearFoes(); hideVant();
  G.world.setTime(room.time);
  G.world.arena = A.r ? { x: A.c[0], z: A.c[1], r: A.r } : null;
  G.cam.yaw = A.cam; G.cam.release();
  K.state = 'idle'; K.action = null; K.vel.set(0, 0, 0); K.move.set(0, 0); K.anim.stop(0.01);
  K.pos.set(A.c[0] + A.at[0], 0, A.c[1] + A.at[1]);
  K.facing = Math.atan2(Math.sin(A.from) * 4 - A.at[0], Math.cos(A.from) * 4 - A.at[1]);
  K.place(); K.anim.replant(); K.anim.cape?.teleport();
  G.time.slow = 0; G.time.hitstop = 0;
  ui.strip(run); showCarried();
  const day = `${room.night ? 'NIGHT' : 'DAY'} ${dayWord(room.day).toUpperCase()}`;
  const note = (t) => `<p style="font-style:normal;letter-spacing:.12em;font-size:clamp(11px,1.4vw,15px);opacity:.85">${t}</p>`;
  if (room.kind === 'fight') {
    G.enc = 'room'; room.wave = 0; room.done = false; room.gap = 0; room.felled0 = run.felled;
    spawnWave(room.waves[0]);
    ui.foe('House Teal', 'Cadets', 'Standing'); ui.place(`Day ${dayWord(room.day)}`, A.name);
    await wait(0.25);
    ui.setVeil(false); ui.card(day, `${A.name} · House Teal, ${dayWord(roomTotal(room))}`, 2.3, note(A.note));
    await wait(1.5);
    startFight();
  } else if (room.kind === 'camp') campNight(day, A);
  else fordRoom();
}
function roomTick(dt) {
  const R = G.room; if (!R || R.kind !== 'fight' || R.done) return;
  for (const c of G.foes) if (c.state === 'down' && c.hp > 0 && c.t > 1.1) c.getUp();
  if (G.foes.some(f => f.hp > 0)) { R.gap = 0; return; }
  R.gap += dt;
  if (R.wave + 1 < R.waves.length) { if (R.gap > 1.3) { R.wave++; R.gap = 0; spawnWave(R.waves[R.wave]); } }
  else if (R.gap > 0.8) { R.done = true; roomCleared(); }
}
async function roomCleared() {
  const run = G.run, K = G.kael, A = ARENAS[G.room.arena];
  G.mode = 'cine'; K.move.set(0, 0); input.showTouch(false);
  await wait(0.5);
  ui.hud(false);
  ui.card('RESULT ENTERED', `${A.name}. House Teal, ${dayWord(roomTotal(G.room))}.`, 1.9);
  await wait(1.7);
  const opts = offer(run, G.ledger);
  if (opts.length) carry(await choose('A MEMORY COMES BACK', 'Carry one into the days that are left.', opts));
  await enterRoom(run.i + 1);
}
// the night before: the fire, or the watch
async function campNight(day, A) {
  const run = G.run, K = G.kael;
  G.enc = 'room';
  K.pos.set(2.3, 0, 8.4); K.facing = Math.atan2(3.3 - 2.3, 9.6 - 8.4); K.place(); K.anim.replant(); K.anim.cape?.teleport();
  ui.place('Night eighteen', A.name);
  G.cam.cut(closeUp(K, 4.4, 1.6, 0.7), closeUp(K, 3.3, 1.1, 0.35), 9);
  await wait(0.25);
  ui.setVeil(false); ui.card(day, `${A.name} · House Violet`, 2.4, `<p style="font-style:normal;letter-spacing:.12em;font-size:clamp(11px,1.4vw,15px);opacity:.85">Positions are provisional. Debts are not.</p>`);
  await wait(2.6);
  const pick = await choose('THE NIGHT BEFORE THE FORD', 'One or the other.', [
    { id: 'fire', name: 'Sit at the fire', line: null, text: 'Half his health comes back.' },
    { id: 'watch', name: 'Keep the watch', line: null, text: 'No rest. A memory comes back instead.' },
  ]);
  if (pick.id === 'fire') K.hp = Math.min(K.maxHp, K.hp + K.maxHp * 0.5);
  else { const opts = offer(run, G.ledger); if (opts.length) carry(await choose('A MEMORY COMES BACK', 'Carry one to the Ford.', opts)); }
  await enterRoom(run.i + 1);
}
// day nineteen: always the Ford, always Vant, always single combat
async function fordRoom() {
  const K = G.kael, V = G.vant;
  G.enc = 'duel'; G.foes = [V]; G.ais = [G.ai];
  const hp = K.hp, fury = K.fury;
  fresh(V); freshWear(V); V.c.root.visible = true; V.pos.set(-0.4, 0, -3.4); V.facing = 0; V.place(); V.anim.replant();
  K.pos.set(0.6, 0, 6.2); K.facing = Math.PI; K.place(); K.anim.replant(); K.anim.cape?.teleport();
  K.hp = hp; K.fury = fury; G.kaelHits = 0; G.ai.ease = 0; G.ai.taunted = 0;
  ui.foe('Captain · House Teal', 'Vant', 'Guard'); ui.place('Day nineteen', 'The Ford');
  await wait(0.25);
  ui.setVeil(false);
  if (!G.ledger.seen.fordIntro) { G.ledger.seen.fordIntro = 1; saveLedger(G.ledger); runIntro(); } else shortIntro();
}
// close the memory and write it down; then he is back at the desk
function endRun(result) {
  const run = G.run; if (!run) return;
  const room = run.rooms[Math.max(0, Math.min(run.i, run.rooms.length - 1))], A = ARENAS[room.arena];
  const secs = Math.round(G.t - run.started), taken = result === 'taken';
  const cleared = Math.max(0, run.i + (taken ? 1 : 0));
  const out = closeRun(run, G.ledger, result, A.name, secs);
  G.mode = 'cine'; G.paused = false; ui.pause(false); ui.hud(false); input.showTouch(false); ui.setVeil(true); ui.hideCard(); ui.clearCaption();
  ui.summary({
    n: run.n, title: taken ? TEXT.win : result === 'shut' ? 'THE BOOK SHUT' : 'THE MEMORY BROKE',
    sub: taken ? 'Day nineteen · the Ford · Violet against Teal' : `${room.night ? 'Night' : 'Day'} ${dayWord(room.day)} · ${A.name}`, stamp: taken ? 'ENTERED' : 'UNFINISHED',
    rows: [['Days', `${cleared} of ${run.rooms.length}`], ['House Teal felled', run.felled + (taken ? 1 : 0)], ['Cost', Math.round(run.cost)],
      ['Carried', run.mem.length ? run.mem.map(id => memory(id).name).join(', ') : 'Nothing'], ['Time', `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`], ['Lines written', out.lines]],
    note: out.recalled.length ? `A memory has come back to him: <b>${out.recalled.map(m => m.name).join(', ')}</b>.` : out.toNext ? `${out.toNext} more line${out.toNext === 1 ? '' : 's'} and another memory comes back.` : '',
  }, () => enterHub());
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
  if (n === 'hook') G.hookCool = 2.2 * G.mods.hookCool;
  for (const ai of G.ais) ai.noteFoe?.(n);
}

// ------------------------------------------------------------------------------ combat resolution
const _pv = new THREE.Vector3();
const ENV = {
  get fx() { return G.fx; }, get world() { return G.world; }, get cam() { return G.cam; }, time: G.time,
  // what a blow weighs: the easing of a lost duel, the kind of man, and whatever Kael is carrying
  scale(A, D) {
    const K = G.kael, m = G.mods; let s = A.dmgScale ?? 1;
    if (A === G.vant) s *= 1 - G.ease * 0.18;
    if (A === K) { s *= m.dmg[A.action?.name] || 1; if (K.hp < K.maxHp * 0.5) s *= m.low; }
    if (D === K) s *= m.taken;
    return s;
  },
  launch: (A) => A === G.kael && !!G.mods.launch[A.action?.name],
  pop(text, point, cls) { _pv.copy(point).project(camera); if (_pv.z > 1) return; ui.pop(text, (_pv.x * 0.5 + 0.5) * innerWidth, (-_pv.y * 0.5 + 0.5) * innerHeight, cls); },
};
function strike(A, D) {
  const r = resolve(A, D, ENV); if (!r) return;
  feedback(r, ENV);
  const K = G.kael, V = G.vant, m = G.mods, duel = G.enc === 'duel', { res, dmg } = r;
  if (res === 'evade') return;
  if (res === 'parry') { if (D === K) { K.fury = Math.min(100, K.fury + 18 * m.fury); K.riposte = m.riposte; if (m.turnDash) G.dashCool = 0; } return; }
  if (res === 'block') return;
  if (A === K) {
    K.fury = Math.min(100, K.fury + (res === 'clash' ? 16 : r.clip.big ? 14 : 9) * m.fury);
    G.kaelHits++;
    // he counts: the eleventh lands like a clash
    if (m.eleventh && ++G.count % 11 === 0 && res === 'hit' && D.hp > 0 && !D.steady()) {
      D.stagger(K.pos.clone().sub(D.pos).setY(0).normalize(), 2.4); ENV.pop('ELEVEN', D.chest(), 'gold'); G.time.hitstop = Math.max(G.time.hitstop, 0.12);
    }
    if (duel) {
      for (const [n, t] of TEXT.voiceAt) if (G.kaelHits === n && !G.said.has(t)) { G.said.add(t); say(t, 3.6); }
      if (K.fury >= 100 && !G.said.has('fury')) { G.said.add('fury'); say(TEXT.fury, 3.4); }
      if (D.hp < D.maxHp * 0.5 && !G.said.has('half')) { G.said.add('half'); say(TEXT.half, 3.4); }
    }
  } else if (D === K) {
    K.fury = Math.min(100, K.fury + 6 * m.fury); K.invuln = Math.max(K.invuln, 0.35); ui.hurt();
    if (G.run) G.run.cost += dmg;
    if (duel && dmg >= 12 && !G.said.has('hurt')) { G.said.add('hurt'); say(TEXT.hurt, 3.2); }
  }
  if (res === 'down') {
    if (D === K) { if (G.enc !== 'melee') { if (windsLeft() > 0) secondWind(); else if (G.run) memoryBreaks(); else lost(); } }
    else if (D === V) { G.endT = G.t; victory(); }
    else {
      G.felled++; if (G.run) G.run.felled++;
      if (m.feed) K.hp = Math.min(K.maxHp, K.hp + m.feed);
      G.time.slow = Math.max(G.time.slow, G.foes.some(f => f.hp > 0) ? 0.3 : 0.6);
    }
  }
}

// dev: put down whoever is standing (headless checks walk a whole memory with this)
G.dbg = { kill() { const K = G.kael; for (const f of G.foes) if (f.hp > 0) { f.hp = 0; f.fall(K.pos.clone().sub(f.pos).setY(0).normalize(), false, 3); if (f === G.vant) { G.endT = G.t; victory(); } else { G.felled++; if (G.run) G.run.felled++; } } } };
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
let last = performance.now(), navHeld = false;
function loop(now) {
  requestAnimationFrame(loop);
  let dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (G.fixedDt) dt = G.fixedDt;
  const pressed = input.poll();
  // the desk is its own room: nothing of the valley runs while he stands at it
  if (G.view === 'hub') {
    G.t += dt; tick(dt);
    if (G.mode === 'hub' && !G.bookOpen && (pressed.has('confirm') || pressed.has('chain') || pressed.has('dodge'))) openBook();
    else if (G.mode === 'hub' && G.bookOpen && G.t - G.bookAt > 0.7 && (pressed.has('confirm') || pressed.has('dodge'))) startRun();
    else if (G.mode === 'hub' && G.bookOpen && pressed.has('kick')) { G.bookOpen = false; G.hub.lean(false); ui.ledger(false); ui.desk(true, openBook); }
    G.hub.update(dt);
    renderer.render(G.hub.scene, G.hub.camera);
    return;
  }
  if (pressed.has('pause') && (G.mode === 'fight')) togglePause();
  if (G.paused) { renderer.render(scene, camera); return; }
  if (G.mode === 'intro' && pressed.has('confirm')) G.skipShot = true;
  if (G.mode === 'choice') {
    const mx = input.move.x;
    if (Math.abs(mx) > 0.5) { if (!navHeld) { navHeld = true; ui.choiceSel(ui.choiceI < 0 ? 0 : ui.choiceI + (mx > 0 ? 1 : -1)); } } else navHeld = false;
    if ((pressed.has('confirm') || pressed.has('dodge')) && ui.choiceI >= 0) ui.choicePick(ui.choiceI);
  }
  // time: hitstop freezes the fighters, slow-motion eases out
  let ts = 1; const T = G.time;
  if (T.hitstop > 0) { T.hitstop -= dt; ts = 0.03; }
  else if (T.slow > 0) { T.slow -= dt; ts = 0.3 + 0.7 * (1 - Math.min(1, T.slow / 0.4)); }
  G.t += dt; G.hookCool -= dt * ts; G.dashCool -= dt * ts;
  tick(dt * ts);
  const K = G.kael, V = G.vant;
  const all = [K, ...G.foes];
  if (G.mode === 'fight') {
    const m = G.cam.worldDir(input.move);
    K.move.set(m.x, m.y);
    if (G.bot) bot(pressed);
    K.lockFace = null;
    for (const a of pressed) if (['chain', 'heavy', 'kick', 'ram', 'hook', 'breach', 'dodge', 'parry'].includes(a)) doAction(a);
    for (const ai of G.ais) ai.update(dt * ts);
    if (G.lastMode !== input.mode) { G.lastMode = input.mode; ui.hint(input.mode); input.showTouch(input.mode === 'touch' || (input.touch && input.mode !== 'pad' && touchy)); }
  } else if (G.mode !== 'intro') K.move.set(0, 0);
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
  // the hook line
  { const got = G.line.update(K, G.foes, G.world); if (got) { hooked(K, got); if (G.mods.hookDmg && got.hp > 1) got.hp = Math.max(1, got.hp - G.mods.hookDmg); G.time.hitstop = 0.06; G.cam.shake(0.25); ENV.pop('HOOKED', got.chest(), 'gold'); } }
  // fighters do not pass through each other
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
    const A = all[i], B = all[j]; if (A.state === 'down' || B.state === 'down' || A.orbit || B.orbit) continue;
    const d = A.pos.clone().sub(B.pos).setY(0), l = d.length(), r = 0.72;
    if (l < r && l > 1e-4) { d.multiplyScalar((r - l) / l * 0.5); A.pos.add(d); B.pos.sub(d); A.place(); B.place(); }
  }
  if (G.mode === 'fight') { for (const f of G.foes) { strike(K, f); strike(f, K); } }
  if (G.mode === 'fight') {
    if (G.enc === 'melee') meleeTick();
    else if (G.enc === 'room') roomTick(dt * ts);
    else if (V.state === 'down' && V.hp > 0 && V.t > 1.3) V.getUp();
  }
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
  G.world.focus(camera.position, other ? K.pos.clone().lerp(other, 0.3) : K.pos);
  G.world.update(G.t, dt);
  if (G.mode === 'fight') {
    if (G.enc === 'duel') ui.bars(K, V);
    else {
      const t = near || G.foes.find(f => f.hp > 0) || G.foes[0];
      if (G.enc === 'melee') { ui.bars(K, { hp: t ? t.hp : 0, maxHp: t ? t.maxHp : 1, poise: Math.min(10, G.felled), maxPoise: 10 }); ui.R.querySelector('.nm').textContent = `Cadets · ${G.felled}`; }
      else { const R = G.room, total = roomTotal(R), left = Math.max(0, total - (G.run.felled - R.felled0)); ui.bars(K, { hp: t ? Math.max(0, t.hp) : 0, maxHp: t ? t.maxHp : 1, poise: left, maxPoise: total }); ui.R.querySelector('.nm').textContent = `${t && t.hp > 0 ? t.kindName : 'Cadets'} · ${left} left`; }
    }
  }
  renderer.render(scene, camera);
}
function togglePause() {
  G.paused = !G.paused;
  const run = G.run, room = G.room, toDesk = () => { G.paused = false; ui.pause(false); if (run) endRun('shut'); else { ui.setVeil(true); setTimeout(enterHub, 650); } };
  ui.pause(G.paused, {
    quality: qName, resume: () => togglePause(), desk: toDesk, leave: run ? 'Shut the book' : 'Back to the desk',
    title: run ? `${room.night ? 'Night' : 'Day'} ${dayWord(room.day)} · ${ARENAS[room.arena].name}` : G.enc === 'melee' ? 'The Ford · melee' : 'The Ford',
    about: run ? (G.enc === 'duel' ? 'Take the crossing from House Teal.' : 'House Teal holds this ground today. Put them all down.') : G.enc === 'melee' ? 'Teal cadets, one after another, for as long as you like. Not part of any record.' : 'Take the crossing from House Teal. Not for the record.',
    carried: run ? run.mem.map(id => memory(id)) : [],
    quality2: () => { store.set('gar.quality', qName === 'high' ? 'mobile' : 'high'); location.reload(); },
    restart: run ? null : () => { togglePause(); resetFight(true); if (G.enc === 'melee') startFight(); else runIntro(); },
  });
}
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); G.hub?.resize(); });
renderer.domElement.addEventListener('pointerdown', () => { if (G.mode === 'intro') G.skipShot = true; });
boot().catch(e => { console.error(e); ui.progress(1, 'FAILED: ' + e.message); });
