/**
 * THE LAST HUNDRED DAYS — District slice (Phase B).
 *
 * Heartwell Plaza with a day/night clock, a draining Heartwell reserve over
 * 100 days, eighteen citizens living daily schedules, and a playable courier
 * who can walk, run, sit, draw wind at the Heartwell, read its gauge, talk to
 * people and rest at home. Keyboard + mouse, gamepad and touch.
 */
import * as THREE from 'three';
import { PRESETS, randomCitizen, cloneDNA } from '../character/dna.js';
import { quality } from '../character/materials.js';
import { District } from './world.js';
import { surfaceTexture, pavingTexture } from './city/surfaces.js';
import './look.js'; // shared shader code: before any material compiles
import { Sky } from './sky.js';
import { Post } from './post.js';
import { Ambience } from './ambience.js';
import { Citizen, dressWith } from './citizens.js';
import { Player, FollowCam } from './player.js';
import { prepareBody, setLevel, upload, pose, move, updateScene, sortFrom, nearFirst } from './crowdlod.js';
import { Pace, guessQuality } from './pace.js';
import { Input } from './input.js';
import { Wheel } from './pad/wheel.js';
import { Thumbs } from './pad/touch.js';
import { mountPad } from './pad/section.js';
import { Courier } from './courier.js';
import { Sound } from './audio.js';
import { describe, lineFor, activityAt, parseActivity, memoryLine, nextStory, questions } from './schedule.js';
import { Campaign, BEATS, nextDayAfter } from './campaign.js';
import { castName, personOf } from './cast.js';
import { Events } from './events.js';
import { Quest, PARTS } from './quest.js';
import { Errands } from './errands.js';
import { Projects } from './projects.js';
import { Stories, CHAINS } from './stories.js';
import { Weather } from './weather.js';
import { Rooms } from './rooms/index.js';
import { Action } from './action.js';
import { Fight } from './fight/index.js';
import { Wait } from './wait.js';
import { Low } from './quarter/low.js';
import { ASK } from './still/lines.js';
import { Still } from './still/index.js';
import { Loop } from './loop/index.js';
import { Guide } from './guide.js';
import { Life } from './life/index.js';
import { Strands } from './strands/index.js';
import { Rule } from './rule/index.js';
import { grow, sour } from './trust.js';
import { UI } from './ui/index.js';
import { setRow, words } from './ui/menu.js';
import { Shots } from './ui/shots.js';
import { navigate } from './ui/nav.js';
import { applyPrefs } from './ui/prefs.js';

const $ = (s) => document.querySelector(s);
const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const params = new URLSearchParams(location.search);
const BUILD = 'playtest 14 (C.9)';
const isMobile = matchMedia('(pointer: coarse)').matches || /iPhone|iPad|Android/.test(navigator.userAgent);
const hourSecs = (day, h) => (h > 6 && h < 17.5 ? 10 : day === 50 || day === 100 ? 14 : h >= 22 || h < 5 ? 6 : 10.5); // Lantern Night and the last one take their time; on others there’s nothing after ten but going to bed. Six in the morning till ten at night in under four minutes, talk not counted (and wait.js)
const TITLE_HOUR = 18.8;
const smooth01 = (t) => { const x = Math.max(0, Math.min(1, t || 0)); return x * x * (3 - 2 * x); };
const SAVE_KEY = 'lhd-district-v1';
const ROLE_LABEL = { worker: 'Worker', merchant: 'Merchant', scholar: 'Scholar', soldier: 'Watch', nightwatch: 'Night watch', elder: 'Elder', youth: 'Youth', aristocrat: 'Gentry', outcast: 'Drifter' };

/* ------------------------------------------------------------------ renderer */

const canvas = $('#view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, stencil: false, depth: false, // nothing but the finished picture is ever drawn to it (post.js)
  powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.CustomToneMapping; // the shared curve in look.js, for direct (Low) rendering; post.js applies the same one itself
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
if (isMobile) quality.level = 'low';
renderer.setOpaqueSort(nearFirst);
const scene = new THREE.Scene();
scene.matrixWorldAutoUpdate = false; // see updateScene in crowdlod.js
const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 500);
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setPixelRatio(G.post ? G.post.screenRatio(w, h) : 1);
  renderer.setSize(w, h, false); // post.js resizes its targets to match on the next frame
  camera.aspect = w / h; camera.userData.fov = camera.fov = w < h ? 62 : 50; camera.updateProjectionMatrix();
}
addEventListener('resize', resize);

/* ------------------------------------------------------------------ game state */

const G = {
  scene, camera, renderer,
  day: 1, hour: 7.2, speed: 1, paused: false, frame: 0,
  world: null, sky: null, player: null, citizens: [], cam: null, input: null,
  dialog: null, fade: 0, fadeTo: null, toast: null, ended: false,
  stats: { fps: 60, ms: 0 },
  run: 0, // goes up with every new game or jump, so timers from before it don't fire into it
};
window.__game = G;
resize();
G.toast = (t, o) => toast(t, o);
/** A timeout that is dropped if the player starts over or jumps in the meantime. */
const later = (ms, fn) => { const run = G.run; setTimeout(() => { if (G.run === run) fn(); }, ms); };
G.reserveNow = () => reserve();
G.questHolders = () => PARTS.filter((p) => !G.quest.have.includes(p.id) && !G.quest.given.includes(p.id)).map((p) => G.quest.holder(p));
G.dialogChoice = (opts) => { const d = G.dialog; if (d) showDialog(d.name, d.sub, d.text, opts); };
G.remember = (c, e) => remember(c, e);
G.openPanel = (t, s, h) => openPanel(t, s, h);
// what the campaign needs of the screen
G.later = later; G.fadeOut = (fn) => fadeOut(fn); G.closeDialog = () => closeDialog(); G.save = () => save(); G.sleep = (c) => sleepUntilMorning(c);
G.refreshChat = () => { const d = G.dialog; if (d?.c) { d.speaker = null; renderChat(d.c); } };
G.panel = (title, sub, html, opts) => { openPanel(title, sub, html); showDialog(title, sub, html, opts, true); };
G.wake = (day) => { for (const c of G.citizens) c.recharged = false; startDay('bed'); save(); morningCard(); };
/** One page of a scene: a line by `voice`, or narration, with its choices. */
G.sceneShow = ({ voice, title, sub, text, note, opts }) => {
  const d = G.dialog; if (!d) return;
  if (voice) { if (d.c && voice !== d.c) d.c.body.overlay('listen', 0.4); voice.body.overlay('talk', 0.3); if (voice === d.c) d.talkT = Math.min(5, 1 + text.length * 0.045); G.sound?.voice(voice.dna.seed, Math.min(9, 2 + Math.round(text.length / 14))); if (voice !== d.c) later(Math.min(5000, 1000 + text.length * 45), () => voice.body.anim.overlay?.name === 'talk' && voice.body.overlay(null, 0.4)); }
  if (d.c && !d.name) d.name = d.c.name;
  if (d.c) d.speaker = voice || d.c;
  showDialog(title || d.name || '', sub ?? d.sub ?? '', note ? `<i>${text}</i>` : text, opts, !!note, note && d.c ? 'speech' : '');
};

function reserve() { return Math.max(0, Math.min(1, 1 - ((G.day - 1) + G.hour / 24 - (G.quest?.bonus || 0)) / 100)); }

/* ------------------------------------------------------------------ build */

function makeRoster() {
  const plan = [
    ['worker', 'brann'], ['worker'], ['worker'],
    ['merchant'], ['merchant'], ['merchant'],
    ['scholar'], ['scholar'],
    ['soldier'], ['nightwatch'],
    ['elder'], ['elder'],
    ['youth'], ['youth'], ['youth'],
    ['aristocrat', 'casimir'], ['aristocrat'],
    ['outcast'],
  ];
  return plan.map(([sched, preset], i) => {
    const arch = sched === 'nightwatch' ? 'soldier' : sched;
    const dna = preset ? cloneDNA(PRESETS[preset]) : randomCitizen(4000 + i * 7919, arch);
    dna.name = castName(dna.id) || dna.name;
    return { dna, sched, arch, seed: 900 + i * 31 };
  });
}

async function build() {
  await status('Cutting the stones…', 0.02);
  surfaceTexture();
  await status('Cutting the stones…', 0.08);
  pavingTexture();
  await status('Laying the plaza…', 0.16);
  G.world = new District(11); dressWith(G.world);
  scene.add(G.world.group);
  G.world.group.matrixAutoUpdate = false;
  G.sky = new Sky(renderer, scene, { shadowSize: isMobile ? 1024 : 2048 });
  G.post = new Post(renderer, scene, camera); G.sky.camera = camera; G.pace = new Pace();
  G.ui = new UI(G);
  G.input = new Input(canvas, { stick: $('#stick'), knob: $('#stick i') });
  mountPad($('[data-of="controller"]'), G); G.input.glyphs.refresh();
  // whose hands these are: anything with a page open wants the menu's buttons, a fight its own
  G.input.where = () => (!G.started || G.paused || G.ended || G.dialog || G.ui.notices.holding || G.ui.satchel.isOpen || !$('#menu').hidden ? 'menu' : G.fight?.busy && G.fight.hands.on ? 'fight' : 'city');
  G.input.onMode = () => { applyPrefs(); G.ui.satchel._resized?.(); }; // a controller means a sofa, and bigger words
  G.input.onPad = (ev, name, used, how) => {
    const playing = !G.ended && G.started && $('#menu').hidden;
    if (ev === 'connected') { toast(how === 'guess' ? 'A controller the game doesn’t know. Settings, Controller, Test can teach it which button is which.' : 'Controller connected. The buttons are in the settings, under Controller.'); G.input.rumble(0.3, 0.5, 180, 'ui'); }
    else if (ev === 'reset') { toast('The buttons are back where they were.'); G.input.rumble(0.4, 0.4, 200, 'ui'); }
    else if (used && playing && G.input.mode === 'pad') openMenu('The controller has gone. Everything’s waiting.');
  };
  // somebody has gone to look at something else: everything waits (a moment later, so that fullscreen coming and going doesn't count)
  addEventListener('blur', () => setTimeout(() => { if (G.input.away && G.input.mode !== 'touch' && G.started && !G.ended && !G.paused && !G.finale && $('#menu').hidden) openMenu(); }, 300));
  syncPadButtons();
  chooseQuality();
  await status('Winding the courier…', 0.34);
  const pdna = cloneDNA(PRESETS.ilse);
  G.player = new Player(G, pdna);
  G.home = G.world.buildings.find((b) => b.name === 'Rookery Row');
  G.cam = new FollowCam(camera, G.world);
  G.courier = new Courier(G);
  G.events = new Events(G);
  G.campaign = new Campaign(G);
  G.campaign.muted = params.has('day') || params.has('h'); // a set-up for a test or a screenshot: no morning pages
  G.loop = new Loop(G); G.quest = new Quest(G);
  G.errands = new Errands(G);
  G.projects = new Projects(G);
  G.stories = new Stories(G);
  G.weather = new Weather(G);
  G.action = new Action(G);
  G.fight = new Fight(G);
  G.wait = new Wait(G);
  G.wheel = new Wheel(G); G.thumbs = new Thumbs(G); G.cam.hands = G.input.settings;
  await status('Opening the doors…');
  G.rooms = new Rooms(G); G.ui.shots = new Shots(G); G.ui.shots.build(); // (built now, so that what it needs is compiled with the rest)
  G.sound = new Sound();
  { const ui = G.sound.ui.bind(G.sound), feel = { move: [0, 0.14, 20], select: [0.12, 0.32, 36], back: [0.16, 0.1, 36], page: [0.05, 0.25, 40], open: [0.1, 0.2, 40] }; G.sound.ui = (k) => { ui(k); if (feel[k]) G.input.rumble(...feel[k], 'ui'); }; } // menus are felt as well as heard
  G.guide = new Guide(G);
  if (innerHeight > innerWidth) { G.cam.dist = 6.4; G.cam.pitch = 0.36; } // portrait phones: see more of the plaza
  const homes = G.world.buildings.filter((b) => b.type === 'home' && b !== G.home);
  const roster = makeRoster();
  for (let i = 0; i < roster.length; i++) {
    const r = roster[i];
    if (i === 1) warm(); // compiles on other threads while the rest are built here
    if (i % 2 === 0) await status('Waking the citizens…', 0.42 + 0.26 * i / roster.length);
    const c = new Citizen(G, r.dna, { home: r.sched === 'outcast' ? null : homes.find((b) => b.name === personOf(r)?.home) || homes[i % homes.length], schedule: r.sched, offset: ((i * 37) % 11) / 10 - 0.5, seed: r.seed });
    c.arch = r.arch;
    G.citizens.push(c);
  }
  // The detailed bodies take a while: with a title to look at they are built behind it (polish), else now.
  G.low = new Low(G);
  G.unpolished = [...G.citizens, ...G.low.people, 0, 1, 2]; // and the three rooms
  const direct = params.has('day') || params.has('h') || params.has('nomenu');
  if (direct) while (G.unpolished.length) { polish(); if (G.unpolished.length % 2 === 0) await status('Polishing faces…', 0.68 + 0.2 * (1 - G.unpolished.length / (G.citizens.length + 3))); }
  prepareBody(G.player.body);
  G.bodies = [G.player, ...G.citizens];
  scene.traverse((o) => { if (o.material?.blending === THREE.AdditiveBlending) o.material.fog = false; });
  G.life = new Life(G);
  G.strands = new Strands(G); G.rule = new Rule(G); G.still = G.world.still = new Still(G); G.ui.hud.listen(G.still);
  G.byDist = G.citizens.map((c) => ({ c, d: 0 }));
  load();
  if (params.has('h')) G.hour = +params.get('h');
  if (params.has('day')) G.day = Math.max(1, Math.min(100, +params.get('day')));
  startDay(false); if (!G.loadedPos) { G.loop.begin(); if (G.loop.again && !params.has('day')) G.rooms.wake(); } // (the page was closed between two lives)
  if (!G.loadedPos && G.day === 1 && !params.has('day') && !G.loop.again) G.guide.start(); // no save: this is someone's first day
  await warmed();
}

function status(text, part) {
  $('#loading p').textContent = text; $('#loading u').style.width = `${Math.round(part * 100)}%`;
  return new Promise((r) => { let done = false; const go = () => { if (!done) { done = true; r(); } }; requestAnimationFrame(() => setTimeout(go)); setTimeout(go, 60); }); // painted first; hidden tabs go on too
}
/** Build one citizen's detailed body and send it to the graphics card. */
let unshow = null;
function polish() {
  unshow?.(); unshow = null; const c = G.unpolished.shift(); if (!c) return;
  if (typeof c === 'number') { unshow = G.rooms.show(c); return; }
  c.body.prepareNear(); prepareBody(c.body); unshow = upload(c.body.near.char);
}
/** Begin was pressed while faces were still being polished: finish that first, with the bar showing. */
async function polishAll(then) {
  if (G.finishing) return; G.finishing = true; $('#loading').hidden = false;
  while (G.unpolished.length) { const left = G.unpolished.length; await status('Polishing faces…', 1 - left / (G.citizens.length + 3)); polish(); }
  await status('', 1); $('#loading').hidden = true; G.finishing = false; then();
}
/** Compile everything that can ever be drawn at this quality: rain, snow, lanterns, conversations, fading props. */
function warm() {
  G.weather.newDay(1); G.sky.update(TITLE_HOUR, new THREE.Vector3(), 0, 0, { world: G.world, reserve: 1, day: 1 });
  const undo = G.weather.sample(), T = G.post.warm();
  G.air ||= new Ambience(scene, G.world);
  G.ui.stage.warm(); scene.traverse((o) => { if (o.material?.blending === THREE.AdditiveBlending) o.material.fog = false; }); // haze over added light would show as a grey patch
  updateScene(scene); renderer.setRenderTarget(T); renderer.compile(scene, camera);
  // the pair of materials that take turns on whatever is fading
  const M = G.world.fadeMeshes, was = M.map((m) => m.material); for (const m of M) m.material = G.world.mat.plain; renderer.compile(scene, camera); M.forEach((m, i) => (m.material = was[i]));
  renderer.setRenderTarget(null); undo();
}
async function warmed() {
  const all = () => renderer.info.programs, ready = () => all().filter((p) => p.isReady()).length, t0 = performance.now();
  for (let n = ready(); n < all().length && performance.now() - t0 < 30000; n = ready()) await status('Lighting the lamps…', 0.88 + 0.12 * n / all().length);
}

/** Put everyone where the clock says (start, load, after resting). */
function startDay(wake) {
  // nothing carries on through the night: races, quarrels, appointments, someone walking behind you
  closeDialog();
  G.errands.cancel(); G.stories.cancel(); G.rule.cancel(); G.wait.stop(); G.low.cancel(); G.fight.cancel();
  for (const c of G.citizens) c.busy = false;
  G.rooms.settle(); G.life.cancel(); G.life.newDay();
  if (G.player.seat) { G.player.seat.occupant = null; G.player.seat = null; }
  G.player.env.targets = {}; G.player.body.overlay(null, 0);
  G.weather.newDay(G.day); // before anyone is placed: rain keeps some indoors
  G.campaign.newDay(G.day); G.low.sync(); G.low.newDay(G.day);
  G.still.sync(!wake); G.still.e = G.still.true; G.strands.newDay(); G.rule.newDay();
  G.events.boostUntil = 0;
  for (const c of G.citizens) c.placeForHour(G.hour);
  G.courier.newDay(G.day);
  G.events.newDay(G.day, reserve());
  G.errands.newDay(G.day); G.errands.restore(); G.events.restore(); G.still.people.restore();
  if (G.quest.newDay(G.day)) setTimeout(() => toast('Brann has finished the hand-winder. It waits on the north side of the Heartwell.'), 1500);
  G.world.winder.group.visible = G.quest.stage >= 3;
  for (const c of G.citizens) updateCitizenEnergy(c);
  const P = G.player, d = G.home.door;
  if (wake || !G.loadedPos) {
    // a few steps out from her door, at the mouth of the east street: the Heartwell straight ahead and room behind
    // for the camera (right at the door a tree stands in the way of both)
    P.body.pos.set(13.3, 0, 2); G.world.resolve(P.body.pos, 0.3); P.body.yaw = Math.atan2(-P.body.pos.x, -P.body.pos.z);
    if (wake === 'bed' && G.day > 1) G.rooms.wake();
    P.energy = wake ? P.cap(reserve()) * (G.collapsed ? 0.6 : 1) : Math.min(P.energy, P.cap(reserve()));
  }
  P.state = 'free'; P.move.reset(); P.body.play('idle', { fade: 0 });
  P.drawn = 0; P.rationed = false; G._rationSaid = false;
  if (!(wake === 'bed' && G.day > 1)) G.cam.yaw = P.body.yaw + Math.PI;
  G.cam.cur = null; G.cam.curDist = undefined;
  G.collapsed = false;
}

function updateCitizenEnergy(c) {
  const R = reserve();
  const tired = Math.max(0, (G.hour - 13) / 11) * 0.25;
  c.dna.condition.energy = Math.max(0.15, Math.min(1, c.base.energy * (0.45 + 0.55 * R) - tired + (c.recharged ? 0.15 : 0)));
  c.body.anim.updateGait();
}

/* ------------------------------------------------------------------ save / load */

function save() {
  if (!G.started || G.loop.closed) return; // the title only looks on; and a life that is over has been written down (loop/)
  try {
    const known = {};
    for (const c of G.citizens) if (c.trust || c.memory?.length) known[c.dna.id] = { trust: c.trust, bond: c.bond, day: c.talkedDay, grew: c.grewDay, mem: c.memory?.slice(-6), told: c.told || 0 };
    localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 1, lifeNo: G.loop.life, still: G.still.save(), day: G.day, hour: G.hour, energy: G.player.energy, known, courier: G.courier.save(), events: G.events.save(), quest: G.quest.save(), errands: G.errands.save(), projects: G.projects.save(), stories: G.stories.save(), guide: G.guide.save(), campaign: G.campaign.save(), rooms: G.rooms.save(), low: G.low.save(), life: G.life.save(), strands: G.strands.save(), rule: G.rule.save(), sacrifice: !!G.sacrifice, action: G.action.save(), pos: [G.player.pos.x, G.player.pos.z, G.player.body.yaw] }));
  } catch (e) { /* private mode */ }
}
function load(force = false) {
  if (params.has('new') && !force) return;
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (!s || s.v !== 1) return;
    if (!G.loop.accepts(s)) { localStorage.removeItem(SAVE_KEY); return; } // from a life that is over
    G.low.preload(s); // the people over the canal, if they are part of this one
    G.day = Math.min(100, s.day); G.hour = s.day > 100 ? 23.99 : s.hour; G.player.energy = s.energy;
    for (const c of G.citizens) { const k = s.known?.[c.dna.id]; if (k) { c.trust = k.trust; c.bond = k.bond || null; c.talkedDay = k.day; c.grewDay = k.grew || 0; c.memory = k.mem || []; c.told = k.told || 0; } }
    G.courier.load(s.courier);
    G.events.load(s.events);
    G.quest.load(s.quest);
    G.errands.load(s.errands);
    G.projects.load(s.projects);
    G.stories.load(s.stories);
    G.guide.load(s.guide); G.campaign.load(s.campaign); G.rooms.load(s.rooms); G.low.load(s.low); G.life.load(s.life); G.still.load(s.still); G.strands.load(s.strands); G.rule.load(s.rule); G.sacrifice = !!s.sacrifice;
    G.action.load(s.action);
    if (s.pos) { G.player.body.pos.set(s.pos[0], 0, s.pos[1]); G.player.body.yaw = s.pos[2]; G.loadedPos = true; }
  } catch (e) { /* ignore */ }
}
function newGame() {
  try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* */ }
  G.loop.wipe(); G.player.move.lines.forget(); G.ui.faces.forget(); G.fight.forget(); reset(); G.guide.start(); closeMenu();
}
/** Day 1 again, with what she knows (loop/). */
function nextLife() {
  try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* */ }
  reset(); G.loop.begin(); G.rooms.wake(); G.ended = false; closeMenu(); save();
}
G.nextLife = nextLife;
/** Everything as it was on the first morning (the save itself is left alone). */
function reset() {
  G.started = G.progress = false; G.objective(null);
  startOver();
  G.day = 1; G.hour = 7.2; G.loadedPos = false; G.collapsed = false;
  for (const c of G.citizens) { c.trust = 0; c.bond = null; c.talkedDay = 0; c.grewDay = 0; c.askedDay = 0; c.greetDay = 0; c.recharged = false; c.memory = []; c.told = 0; c._memSaid = false; c._waved = undefined; }
  G.events.helped = 0;
  G.quest.load({}); G.quest._thanked = false;
  G.projects.reset(); G.stories.reset(); G.campaign.reset(); G.rooms.reset(); G.low.reset(); G.life.reset(); G.strands.reset(); G.rule.reset(); G.still.reset(); G.campaign.muted = false; G.action.reset(); G.errands.stats = { done: 0, races: 0, quarrels: 0 }; G.errands._loaded = null;
  G.events.stopped = []; for (const c of G.citizens) { c.stopped = false; c.busy = false; }
  G.player.energy = 1;
  G.courier.reset();
  startDay(true);
}
/** Leave whatever was going on, the ending included (a new game, a jump to a day). */
function startOver() {
  G.run++; G.loop.closed = null;
  closeDialog();
  G.ended = false; G.finale = false; G.atVigil = false; G.sacrifice = false;
  G.events.vigilSaid = false; G.events._out = undefined; G.events.ritualDay = 0; G.events._bell = 0; G.events._lampToast = 0;
  G.ui.satchel.close(true); G.ui.marker.clear(); G.ui.notices.log.length = 0; G.weather.clear(); G._lastHour = undefined; G.wait.stop(); G.picked = null;
  G.fadeTo = null;
  const f = $('#fade'); f.classList.remove('on'); f.style.transition = '';
  $('#ending').hidden = true; G.ui.ending?.leave(); G.ui.notices.clear();
}

/* ------------------------------------------------------------------ interaction */

/**
 * What the button would do here. Everything within reach is weighed by how near it is and how squarely
 * the courier faces it; whoever the story wants just now, and whatever was offered a moment ago, get a
 * little extra, so the prompt doesn't flicker in a crowd. When it still isn't what the player means,
 * d-pad left / right (R) goes through the rest (`G.others`).
 */
function findInteractable() {
  const P = G.player, p = P.pos;
  G.others = null;
  const rescue = G.action.rescue.prompt();
  if (rescue) return rescue;
  if (P.state === 'seated') {
    if (G.wait.on) return { label: 'That’s long enough', act: () => G.wait.stop() };
    if (P.seat.group === 'stool') return { label: 'Stop drawing wind', act: () => P.standUp() };
    if (P.seat.group === 'bed') return pickOf([{ label: 'Lie down', act: tryRest }, { label: 'Stand up', act: () => P.standUp() }]);
    return pickOf([{ label: 'Let the time pass', act: () => G.wait.ask() }, { label: 'Stand up', act: () => P.standUp() }]);
  }
  if (P.state !== 'free') return null;
  if (G.action.tower?.hall) return G.action.tower.prompt(P);
  if (P.move.high) return G.strands.high(P) || G.high?.prompt(P) || null; // doors and people are for the street
  const fwd = new THREE.Vector3(Math.sin(P.body.yaw), 0, Math.cos(P.body.yaw));
  const score = (q, maxD) => {
    const v = new THREE.Vector3(q.x - p.x, 0, q.z - p.z), d = v.length();
    if (d > maxD) return -1;
    const facing = d > 0.01 ? v.normalize().dot(fwd) : 1;
    if (facing < -0.2 && d > 0.9) return -1;
    return (1 - d / maxD) + facing * 0.5;
  };
  const list = [];
  const offer = (s, item) => { if (s > 0) { item.s = s + (G.prompt && sameThing(G.prompt, item) ? 0.15 : 0); list.push(item); } };
  const wanted = G.ui.hud.current?.pos;
  for (const c of G.citizens) {
    if (!c.awake || ['door-in', 'enter', 'exit', 'door-out', 'getup'].includes(c.state)) continue;
    if (c.state === 'rundown') { if (!G.action.rescue.holds(c)) offer(score(c.pos, 2.3) + 0.5, { label: `Lend ${c.trust ? c.name.split(' ')[0] : 'them'} a turn of your spring`, act: () => lendWind(c) }); continue; }
    if (G.rule.folk.away(c)) continue; // they've said it once
    offer(score(c.pos, 2.3) + (wanted === c ? 0.55 : G.courier.parcelsFor(c).length ? 0.35 : 0.15), { label: `Talk to ${c.trust || G.loop.knowsName(c) ? c.name.split(' ')[0] : 'the ' + ROLE_LABEL[c.scheduleName].toLowerCase()}`, act: () => openChat(c), who: c });
  }
  for (const s of G.world.stations) {
    if (s.kind !== 'seat' || s.occupant) continue;
    if (s.group === 'stool' && P.rationed) continue;
    if (s.group === 'bed') { offer(score(s.approach, 1.5) + (G.hour > 5 && G.hour < 17.5 ? 0.45 : 0.6), { label: G.hour > 5 && G.hour < 17.5 ? 'Sit on the bed' : 'Go to bed', act: () => G.player.sitOn(s) }); continue; }
    offer(score(s.approach, 1.4) + (s.group === 'stool' && P.energy < 0.35 ? 0.45 : 0.15), { label: s.group === 'stool' ? 'Sit and draw wind' : P.leaks(s) && P.energy < 0.33 ? 'Sit where the warm air comes up' : 'Sit down', act: () => G.player.sitOn(s) });
  }
  offer(score(new THREE.Vector3(0, 0, 3.6), 1.8) + 0.2, { label: 'Read the Heartwell gauge', act: readGauge });
  G.errands.interactables(offer, score);
  G.projects.interactables(offer, score);
  G.stories.interactables(offer, score);
  G.weather.interactables(offer, score);
  G.campaign.interactables(offer, score); G.low.interactables(offer, score);
  G.action.interactables(offer, score);
  if (G.quest.stage === 3) offer(score(G.world.winder.stand, 1.8) + 0.3, { label: 'Turn the hand-winder', act: turnWinder });
  if (G.day >= 100 && G.hour >= 19 && !G.sacrifice) offer(score(new THREE.Vector3(0, 0, 3.6), 1.8) + 0.25, { label: 'Give the Heartwell your own spring', act: offerSpring });
  G.life.interactables(offer, score); G.strands.interactables(offer, score); G.rule.interactables(offer, score); G.still.interactables(offer, score); G.loop.interactables(offer, score);
  G.rooms.interactables(offer, score); // doors, and what there is to do behind them
  offer(score(G.world.noticeBoard.pos, 2.0), { label: 'Read the notice board', act: readNotices });
  return pickOf(list.sort((a, b) => b.s - a.s));
}
const sameThing = (a, b) => a.label === b.label && a.who === b.who;
/** The player's own choice if it is still in reach, or the likeliest; the next one along is shown beside it. */
function pickOf(list) {
  if (G.picked && !list.some((o) => sameThing(o, G.picked))) G.picked = null;
  // two seats, or the same words twice: one is enough to choose from
  const some = list.filter((o, i) => list.findIndex((q) => q.label === o.label && (q.who === o.who || !o.who)) === i);
  const it = (G.picked && some.find((o) => sameThing(o, G.picked))) || some[0] || null;
  G.others = some.length > 1 ? some : null;
  return it;
}
function otherPrompt(step) {
  const l = G.others; if (!l || !G.prompt) return;
  const i = l.findIndex((o) => sameThing(o, G.prompt));
  G.picked = G.prompt = l[(i + step + l.length) % l.length]; G.sound.ui?.('move');
}

/** Give part of the courier's own wind to a citizen who has run down. */
function lendWind(c) {
  const P = G.player;
  if (P.energy < 0.2) { toast('You don’t have enough wind left to share.'); return; }
  P.energy -= 0.15;
  G.rumble(0.35, 0.2, 900);
  P.body.play('exchange', { fade: 0.25 });
  P.state = 'chat';
  P.body.yaw = Math.atan2(c.pos.x - P.pos.x, c.pos.z - P.pos.z);
  P.env.targets = { partner: c.body.char.bone('chest')?.getWorldPosition(new THREE.Vector3()) || c.pos.clone().setY(0.5) };
  G.sound.click();
  setTimeout(() => {
    P.env.targets = {}; P.body.play('idle', { fade: 0.4 }); if (P.state === 'chat' && !G.dialog) P.state = 'free';
    helpUp(c);
  }, 1400);
}
/** Someone who had run down is wound again by the courier (a lent turn, or a rescue). */
function helpUp(c, points = 3, note = '') {
  if (c.state !== 'rundown') return;
  G.events.settle(c);
  c.revive();
  c.talkedDay = G.day;
  remember(c, { kind: 'wound' });
  G.events.helped++;
  G.sound.voice(c.dna.seed, 4, 0.06);
  toast(`${note || `${c.name.split(' ')[0]} shudders, ticks, and sits up.`} You’ve helped ${G.events.helped} citizen${G.events.helped === 1 ? '' : 's'} back to their feet.`);
  bond(c, points, 'wound');
}
G.helpUp = helpUp;
/** Something was done for someone (trust.js). The steps that open new things between them are said aloud. */
const BONDED = { 3: (n) => `${n} is beginning to trust you.`, 5: (n) => `${n} counts you as a friend now.`, 7: (n) => `${n} would do anything for you, and would never say so.` };
function bond(c, points, kind, quiet) {
  if (!c || c.stopped) return;
  const was = c.trust; grow(c, points, kind);
  const step = [7, 5, 3].find((k) => was < k && c.trust >= k);
  if (step && !quiet) toast(BONDED[step](c.name.split(' ')[0]));
  if (G.dialog?.c === c) G.ui.dialogue.pips(c);
}
G.bond = bond; G.sour = sour;
function remember(c, e) { (c.memory ||= []).push({ day: G.day, ...e }); if (c.memory.length > 12) c.memory.shift(); }

/** The hand-winder: only when the plaza has gathered. Everyone who trusts the courier joins in. */
function turnWinder() {
  if (G.quest.gathered() < 8) { toast('It needs many hands. Wait until the plaza gathers at the Heartwell: the tenth-day winding, or the last night.'); return; }
  const P = G.player, W = G.world.winder;
  P.body.pos.copy(W.stand); P.body.yaw = W.yaw; P.state = 'chat';
  P.body.play('work', { fade: 0.3 });
  const { friends, bonus } = G.quest.turn();
  W.spin = 1.4; G.rumble(0.7, 0.4, 1800);
  G.events.boostUntil = G.hour + 0.6;
  G.sound.bell(3);
  for (const c of friends) { c.body.overlay('laugh', 0.4); setTimeout(() => c.body.overlay(null, 0.6), 3500); }
  toast(friends.length ? `${friends.length} of them step forward and take hold with you. The needle climbs.` : 'You turn it alone. The needle shivers upward, a little.');
  // action moments: the days above are already won; keeping time with the crowd can add one or two more
  if (G.action.enabled) {
    save();
    const playing = G.action.rhythm.play({
      title: 'The hand-winder', hint: friends.length ? 'Everyone pulls together. Turn when a ring closes on the still one.' : 'Turn when a ring meets the brass.',
      bpm: 70, beats: 12, seed: 100, onHit: () => { W.spin = Math.max(W.spin, 0.35); },
    }, (score) => {
      const extra = G.quest.steady(score), total = G.quest.bonus;
      W.spin = 1.4; G.events.boostUntil = G.hour + 0.6;
      if (extra) for (const c of friends) { c.body.overlay('laugh', 0.4); setTimeout(() => c.body.overlay(null, 0.6), 3500); }
      toast(`${extra ? 'They held the beat with you. ' : ''}The Heartwell has ${total} more days of wind than it had this morning.`);
      save();
    });
    if (playing) return;
  }
  setTimeout(() => {
    P.body.play('idle', { fade: 0.4 }); if (P.state === 'chat' && !G.dialog) P.state = 'free';
    toast(`The Heartwell has ${bonus} more day${bonus === 1 ? '' : 's'} of wind than it had this morning.`);
    save();
  }, 5000);
}
/** The last night: Ilse can give the Heartwell her own wind. */
function offerSpring() {
  G.dialog = { panel: true };
  G.player.state = 'chat';
  showDialog('The Heartwell', 'The last night', 'The core is barely a glow now. Your own spring still has some wind in it. It would run down for good, but the Heartwell might turn a little longer for everyone else.', [
    ['Give it your spring', () => { closeDialog(); giveSpring(); }],
    ['Stay with them', () => { closeDialog(); G.player.state = 'free'; }],
  ], true);
}
function giveSpring() {
  const P = G.player;
  G.sacrifice = true;
  P.state = 'collapsed';
  P.body.yaw = Math.atan2(-P.pos.x, -P.pos.z);
  P.body.play('exchange', { fade: 0.3 });
  G.events.boostUntil = G.hour + 0.5;
  later(1600, () => { G.rumble(1, 0.6, 1200); P.body.play('collapse', { fade: 0.3 }); G.quest.bonus += 3 + Math.round(P.energy * 4); P.energy = 0; G.sound.bell(1); });
  for (const c of G.citizens) if (c.trust >= 3 && c.awake) setTimeout(() => c.body.overlay('cry', 0.5), 2200);
  later(7000, finale);
}

function readGauge() {
  G.guide.note('gauge');
  const R = reserve();
  const days = Math.ceil(R * 100);
  openPanel('The Heartwell', 'Gauge, south face', `The needle rests near <b>${days}</b>.${G.quest.bonus ? ` <b>${plural(G.quest.bonus, 'day')}</b> of that ${G.quest.bonus === 1 ? 'was' : 'were'} won at the hand-winder: a fresh scratch on the dial marks where the needle would have been.` : ''} ${days > 70 ? 'The core hums steadily; the rings turn with a confident tick.' : days > 40 ? 'The rings turn a little slower than you remember. The hum has a waver in it.' : days > 15 ? 'The core stutters between beats. People glance at it as they pass, then look away.' : 'The light comes and goes. Every pause feels like it might be the last.'}<br><br>Your own spring can only be wound to <b>${Math.round(G.player.cap(R) * 100)}%</b> now.${R_ration() ? `<br><br>By order of the Watch, the stools are rationed: <b>${Math.round(R_ration() * 100)}%</b> of a winding per citizen per day.` : ''}${G.world.lampsOut ? `<br><br>${G.world.lampsOut} of the district’s ${G.world.lamps.length} lamps have gone dark.` : ''}`);
}
function readNotices() {
  const n = [
    G.day < 22 ? 'THE STOOLS open at six. First come, first wound. The Watch will remind those who forget their manners.' : !G.campaign.S.policy ? 'BY ORDER OF THE WATCH: one share each at the stools, and no more. The Council of Winding sits on the thirtieth.' : { list: 'THE LIST, as carried by the Council of Winding. Seventeen names, and then a ruled line. All others may apply.', shares: 'BY VOTE OF THE COUNCIL: the same share for everyone. The Sergeant’s is weighed in public, on request.', need: 'BY VOTE OF THE COUNCIL: Fen Dunmore has the tap. Worst first. Please don’t limp unless you have to.' }[G.campaign.S.policy],
    ...G.campaign.sideNotices(),
    'LOST: brass key, sentimental value. Return to the Hall of Records. No questions.',
    ...(G.projects.menderOpen ? [] : ['The Mender will see damaged citizens from the eighth hour. Bring your own oil.']),
    `Day ${G.day}. ${100 - G.day} days of wind remain, by the Assessor’s reckoning.${G.quest.bonus ? ` <i>Pencilled underneath: “And ${G.quest.bonus} more. We turned it ourselves.”</i>` : ''}`,
    ...(G.projects.menderOpen ? ['THE MENDER is open to all who run down. Bring them in. No charge.'] : []),
    ...(G.still.notice() ? [G.still.notice()] : []),
    ...G.events.stopped.map((e) => e.still ? `${G.citizens.find((c) => c.dna.id === e.id).name} is in the Stillness, since day ${e.day}. Not stopped for good. Please don’t take the chalk off the step.` : `IN MEMORY: ${G.citizens.find((c) => c.dna.id === e.id).name}, stopped on day ${e.day}.`),
    `THE WINDING: every tenth day at noon, at the Heartwell. ${G.events.isRitualDay(G.day) ? 'Today.' : (G.day >= 90 ? 'There will be no more.' : `Next on day ${Math.ceil((G.day + (G.day % 10 === 0 ? 1 : 0)) / 10) * 10}.`)} All citizens are asked to attend.`,
  ];
  openPanel('Notice board', 'Outside The Slack Spring', n.map((t) => `<p>${t}</p>`).join(''));
}
/** She has sat down on her bed: that is asking how long for. */
G.bed = () => tryRest();
function tryRest() {
  if (G.fadeTo) return;
  if (G.day >= 100 && G.hour > 18.7) { toast('Not tonight. Tonight you stay with them.'); return; }
  G.campaign.rest(); // the letter under the door, how long to sleep, or what the day still wants first
}
function sleepUntilMorning(collapsed) {
  G.collapsed = collapsed;
  fadeOut(() => {
    if (G.day >= 100 && G.hour > 6) { lastDayRest(); return; }
    if (collapsed && !G.campaign.muted && nextDayAfter(G.day) > G.day + 1) { carriedHome(); return; }
    if (G.hour > 6) G.day++;
    G.hour = 6.0;
    for (const c of G.citizens) c.recharged = false;
    G.guide.note('rest');
    startDay('bed');
    save();
    morningCard(collapsed ? 'Someone carried you home. Your spring aches.' : '');
  });
}
/** She ran down, and somebody took her home: it is evening, she's in bed, and the days between can go by. Not a day by itself. */
function carriedHome() {
  const P = G.player; if (G.hour > 5) G.hour = Math.max(G.hour, 21);
  G.errands.cancel(); G.stories.cancel(); G.low.cancel(); G.rooms.settle(); G.life.cancel(); if (P.seat) { P.seat.occupant = null; P.seat = null; }
  for (const c of G.citizens) if (!c.busy && !c.chatWith && c.state !== 'rundown') c.placeForHour(G.hour);
  G.rooms.wake(); P.env.targets = {}; P.move.reset(); P.body.play('idle', { fade: 0 }); P.state = 'free'; P.energy = Math.max(P.energy, P.cap(reserve()) * 0.45);
  toast('Someone carried you home. Your spring aches.'); save(); later(500, () => { if (!G.dialog) G.campaign.rest(true); });
}
/** The card between two days (over the black of the fade). */
function morningCard(note = '') {
  const left = Math.round(reserve() * 100);
  const ch = G.campaign.heading(); // a new chapter is announced by name
  G.dayCard({ title: ch.from === G.day ? ch.title : `Day ${G.day}`, sub: `${ch.from === G.day ? `Day ${G.day} · ` : ''}${plural(left, 'day')} of wind`, note: [ch.from === G.day ? ch.goal : '', note, G.quest.bonus ? `${G.quest.bonus} of them won by hand.` : '', ''].filter(Boolean).join(' '), frac: reserve(), number: left });
}
/** There is no morning after the hundredth day: a rest or a fall by daylight lasts until the vigil. */
function lastDayRest() {
  if (G.hour >= 19) { G.hour = 23.999; endGame(); return; }
  G.hour = 18.75;
  G.errands.load(G.errands.save()); // the same day goes on
  startDay('bed'); save();
  toast('You wake as the light goes. Outside, people are walking to the Heartwell.');
}

/* ---------------- conversation ---------------- */

/** Where to look at someone: their eyes, not the joint their head turns on. */
function eyes(body, out) { return body.headPos(out).add(_up.set(0, body.char.M.headH * 0.3, 0)); }
const _up = new THREE.Vector3();
function openChat(c) {
  const P = G.player; if (G.rule.folk.refuse(c)) return; // one line, and their back
  G.dialog = { c, n: 0 };
  c.startChat(P);
  P.state = 'chat';
  P.body.play('idle', { fade: 0.3 });
  if (!c.trust) c.metNow = true;
  // talk makes an acquaintance; past that it takes things done, or time
  if (c.talkedDay !== G.day) { G.campaign._spend({ who: c }, 0.3); if (!c.trust) c.trust = 1; else bond(c, 0.35, 'talk'); c.talkedDay = G.day; }
  const mem = c.metNow ? null : G.courier.remark(c) || memoryLine(c, G.day, (id) => G.courier.byId(id)?.name.split(' ')[0] || 'them');
  say(c, G.loop.flicker(c) || lineFor('greet', c, personOf(c), G, mem));
  renderChat(c);
}
function say(c, text) {
  if (!G.dialog) return;
  if (G.dialog.c && c !== G.dialog.c) text = `${c.name.split(' ')[0]}: ${text}`;
  G.dialog.text = text;
  G.dialog.talkT = 1; // the panel keeps this up while the line is being spoken
  if (!$('#dialog').hidden) G.ui.dialogue.speak(text);
  c.body.overlay('talk', 0.3);
}
const courierUI = {
  toast: (t) => toast(t), remember: (c, e) => remember(c, e), close: () => closeDialog(),
  say: (c, t) => say(c, t), refresh: () => { if (G.dialog?.c) renderChat(G.dialog.c); },
  /** One thing or several, into their hands. first: said before the rest. */
  deliver(jobs, first = '') {
    const d = G.dialog; if (!d) return;
    const said = jobs.map((job) => G.courier.thanksLine(job, G.courier.complete(job, true)));
    G.courier.returnJob(jobs[0]);
    d.giving = { t: 0 }; G.rumble(0.15, 0.35, 160);
    G.player.body.play('exchange', { fade: 0.25 });
    say(d.c, `${first ? `${first} ` : ''}${said[0]}${said[1] ? ` …And another! ${said[1]}` : ''}`);
    renderChat(d.c);
    const left = G.courier.carrying().length; if (left || G.courier.delivered === 1) toast(G.courier.delivered === 1 ? 'Delivered. One parcel carried so far.' : `Delivered. ${left} still in the bag.`);
  },
  offer(job) {
    const d = G.dialog; if (!d) return;
    d.n++;
    say(d.c, G.courier.askLine(job));
    const full = !G.courier.fits(job);
    const opts = [
      [full ? 'There’s no room in the bag' : 'I’ll take it', () => {
        if (!full && G.courier.accept(job)) { say(d.c, 'Thank you. Mind it doesn’t rattle.'); G.sound.click(); }
        else say(d.c, 'Another time, then.');
        renderChat(d.c);
      }],
      ['Not today', () => { say(d.c, 'Another time, then.'); renderChat(d.c); }],
    ];
    showDialog(d.name, d.sub, d.text, opts);
  },
};
function renderChat(c) {
  const story = nextStory(c, personOf(c));
  const qui = { say, refresh: () => renderChat(c), toast, remember, close: closeDialog };
  const opts = [...G.campaign.options(c, qui), ...G.loop.options(c, qui), ...G.still.options(c, qui).slice(0, 1), ...G.courier.options(c, courierUI), ...G.quest.options(c, qui), ...G.low.options(c, qui), ...G.errands.options(c, qui), ...G.action.lamprun.options(c, qui), ...G.high.options(c, qui), ...G.projects.options(c, qui), ...G.stories.options(c, qui), ...G.rooms.options(c, qui), ...G.fight.options(c, qui), ['Goodbye', () => { const d = G.dialog; say(c, lineFor('bye', c, personOf(c), G)); setTimeout(() => { if (G.dialog === d) closeDialog(); }, 900); }]];
  const name = c.trust || G.loop.knowsName(c) ? c.name : `A ${ROLE_LABEL[c.scheduleName].toLowerCase()}`;
  const sub = `${ROLE_LABEL[c.scheduleName]} · ${G.life.says(c) || describe(c.act || parseActivity('wander'))}`;
  G.dialog.name = name; G.dialog.sub = sub;
  // what there is to do comes first; what one asks anybody is behind one line of its own, when there's something to do
  const bye = opts.pop(), small = opts.filter((o) => o[0] === ASK), main = opts.filter((o) => o[0] !== ASK).slice(0, 5); small.push(...(story ? [['Tell me about yourself', () => tell(c, story)]] : []), ...questions(c, personOf(c), G).map(([t, q]) => [q, () => ask(t)]));
  if (!small.length || !main.length) G.dialog.more = false; const fold = main.length && small.length > 1;
  showDialog(name, sub, G.dialog.text, fold && G.dialog.more ? [...small.slice(0, 4), ['Back', () => { G.dialog.more = false; renderChat(c); }], bye] : fold ? [...main, ['Ask something else', () => { G.dialog.more = true; renderChat(c); }], bye] : [...main, ...small.slice(0, 4), bye]);
  if (c.trust === 1) G.dialog.introduced = true;
}
function tell(c, story) {
  const d = G.dialog; if (!d) return;
  d.n++;
  c.told = story.idx + 1;
  say(c, story.text);
  renderChat(c);
}
function ask(topic) {
  const d = G.dialog; if (!d) return;
  d.n++;
  say(d.c, lineFor(topic, d.c, personOf(d.c), G));
  renderChat(d.c);
}
function closeDialog() {
  const d = G.dialog;
  G.campaign?.closed();
  $('#dialog').hidden = true; document.body.classList.remove('reading'); G.ui.stage.close('read');
  if (!d) return;
  G.dialog = null; d.screen?.closed();
  if (d.c) { d.c.endChat(); }
  if (G.player.state === 'chat') { G.player.state = 'free'; G.player.body.overlay(null); }
}
function openPanel(title, sub, html) {
  G.dialog = { panel: true };
  G.player.state = G.player.state === 'free' ? 'chat' : G.player.state;
  showDialog(title, sub, html, [['Close', closeDialog]], true);
}
function showDialog(title, sub, text, opts, html = false, kind = '') { G.ui.dialogue.show(G.dialog, { title, sub, text, opts, html, kind }); }

/* ---------------- journal ---------------- */

/* ---------------- controller ---------------- */

G.rumble = (s, w, ms, kind, on) => G.input.rumble(s, w, ms, kind || (G.fight?.busy ? 'fights' : 'city'), on);
G.lendWind = (c) => lendWind(c);
function syncPadButtons() {
  setRow('#actionBtn', 'Rescues and races', G.action?.enabled === false ? 'Off' : 'On');
  setRow('#climbHelp', 'Help with climbing', { off: 'None', some: 'Some', lots: 'A lot' }[G.player?.move.help || 'some']);
  setRow('#fightAssist', 'Fighting', { full: 'Full', easier: 'Easier', story: 'Told' }[G.fight?.assist || 'full']);
  setRow('#mute', 'Sound', G.sound?.muted ? 'Off' : 'On');
  setRow('#guideBtn', 'First-day list', G.guide?.hidden ? 'Hidden' : 'Shown');
  setRow('#fullscreen', 'The whole screen', document.fullscreenElement ? 'On' : 'Off');
}

const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
/** Everything there is to do, and what has been done: for the satchel's pages (ui/today.js and the rest). */
G.pageData = () => {
  const Q = G.quest, tasks = [];
  for (const j of G.courier.carrying()) { const c = G.courier.byId(j.to); if (j.anon) { tasks.push(`Deliver a letter with no name on it: “${j.label}”. Ask whoever you think it means.`); continue; } tasks.push(`Deliver ${j.item} to ${c.name}${c.stopped ? `. ${c.name.split(' ')[0]} has stopped: leave it ${G.courier.restingPlace(c).where}, or take it back to ${G.courier.byId(j.from).name}` : c.state === 'inside' ? ` (at home, ${c.home.name})` : ''}.`); }
  tasks.push(...G.errands.journal());
  if (Q.stage === 1) {
    const left = PARTS.filter((p) => !Q.given.includes(p.id) && !Q.have.includes(p.id)).map((p) => `${p.item.replace(/^an? |^the /, '')} (${Q.whoHas(p)})`);
    tasks.push(`The hand-winder: ${Q.given.length} of 4 parts with Brann.${Q.have.length ? ` ${Q.have.length} in your satchel for him.` : ''}${left.length ? ` Still needed: ${left.join(', ')}.` : ''}`);
  }
  if (Q.stage === 2) tasks.push(`Brann is building the hand-winder. Ready on day ${Q.readyDay}.`);
  if (Q.stage === 3) tasks.push(`Turn the hand-winder when the plaza gathers: the winding at noon on day ${Math.min(90, Math.ceil((G.day + (G.day % 10 === 0 && G.hour >= 12.5 ? 1 : 0)) / 10) * 10)}, or the last night.`);
  if (Q.stage === 4) tasks.push(`The hand-winder has been turned: ${plural(Q.bonus, 'day')} added to the Heartwell. It will turn past the hundredth day.`);
  tasks.push(...G.projects.journal());
  tasks.push(...G.stories.journal()); tasks.push(...G.low.journal());
  tasks.push(...G.action.journal());
  const E = G.errands.stats;
  const record = [[G.courier.delivered, 'parcels carried'], [E.done, 'errands run'], [E.races, 'races won'], [E.quarrels, 'quarrels settled'], [G.events.helped, 'given your wind'], [Q.bonus, 'days won for the Heartwell'], [G.projects.lamps.relit, 'lamps relit']].filter(([n], i) => n || i < 2);
  return { head: G.campaign.heading(), tasks: [...G.campaign.journal(), ...G.still.journal(), ...tasks], record, roles: ROLE_LABEL };
};
function openJournal() { openSatchel('tasks'); }
/** The satchel, unless the screen belongs to something else just now. page: none for whatever matters. */
function openSatchel(page, o) {
  if (!G.started || G.finale || G.ended || G.ui.notices.holding || !$('#ending').hidden) return;
  syncPadButtons(); $('#guideBtn').hidden = !G.guide.available; G.ui.satchel.open(page, o);
}

/* ---------------- misc UI ---------------- */

function toast(t, o) { G.ui.notices.toast(t, o); }
function fadeOut(then) { G.fadeTo = then; $('#fade').classList.add('on'); later(900, () => { then(); G.fadeTo = null; setTimeout(() => G.ui.notices.release(), 300); }); }
/** From day 22 the Watch rations the stools; the share shrinks with the reserve and depends on the council. */
function R_ration() { return G.campaign.ration(reserve()); }

/** Midnight on the hundredth day: the last tick, silence, then the ending. */
function finale() {
  if (G.ended || G.finale) return;
  G.finale = true; G.ended = true;
  closeDialog();
  G.atVigil = G.player.pos.length() < 11;
  toast('The rings slow. The last tick hangs in the air…');
  G.rumble(0.5, 0, 400); later(1100, () => G.rumble(0.25, 0, 300));
  if (G.stories.st({ id: 'bell' }).done) later(1800, () => { G.sound.bell(3); toast('Somewhere behind you, the bell rings. You both knew the pull.'); });
  const f = $('#fade'); f.style.transition = 'opacity 4s'; f.classList.add('on');
  later(4500, () => { endGame(); f.classList.remove('on'); f.style.transition = ''; });
}
function endGame(e, kind = 'midnight', how = '') {
  G.ended = true;
  e ||= G.campaign.ending(); // campaign.js, script.js: title and paragraphs from what was done
  const over = G.loop.close(kind, e, how); // written down first
  try { localStorage.removeItem(SAVE_KEY); } catch (x) { /* */ }
  $('#ending').hidden = false; $('#ending').dataset.ending = e.id;
  $('#ending h2').textContent = e.title;
  G.ui.ending.tell(e, over);
}
/** A life that ends before its time (G.loop.ended). */
G.finishLife = (kind, e, how) => {
  if (G.finale) return; G.finale = G.ended = true; closeDialog(); G.fadeTo = null; const f = $('#fade'); f.style.transition = 'opacity 2.4s'; f.classList.add('on');
  later(2600, () => { endGame(e, kind, how); f.classList.remove('on'); f.style.transition = ''; });
};
/** The title, or, while a day is running, the satchel at its settings. */
function openMenu(note = '') {
  if (G.finale || !$('#ending').hidden) return; // the ending has its own buttons
  if (G.started) { openSatchel('settings', { note: typeof note === 'string' ? note : '' }); return; }
  G.paused = true; syncPadButtons();
  $('#guideBtn').hidden = !G.guide.available;
  const saved = G.loadedPos || G.day > 1 || G.progress; if (G.loop.again) $('#newGame').dataset.lives = G.loop.life;
  G.ui.menu.show({ canErase: saved || G.loop.again, lives: G.loop.again ? G.loop.life : 0, resume: saved ? `Go on from day ${G.day}` : G.loop.again ? 'Wake up' : 'Begin' });
}
/** Leave the day where it is and go back to the title. */
function toTitle() {
  if (!$('#ending').hidden) { reset(); G.loop.begin(); if (G.loop.again) G.rooms.wake(); } else { save(); G.progress = true; }
  G.ui.satchel.close(true); closeDialog(); G.started = false; openMenu();
}
function closeMenu() {
  if (!G.started && G.unpolished.length) { polishAll(closeMenu); return; }
  G.ui.menu.hide(); G.ui.satchel.close(true); G.paused = false; G.sound.start();
  G.input.pressed.clear(); // the press that closed the menu isn't also a press in the plaza
  if (!G.started) {
    G.started = true; G.cam.cur = null;
    if (!$('#fade').classList.contains('on')) morningCard();
    if (G.day > 1 || !G.loop.again) toast(G.input.mode === 'touch' ? 'Your left thumb walks, and runs if you push past the rim. Your right thumb looks about.' : G.input.mode === 'pad' ? '{stick} walks, {look} looks about. {satchel} opens your satchel.' : '{stick} to walk, drag to look about. {satchel} opens your satchel.', { icon: 'goal' });
  }
}
function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen?.();
  else document.documentElement.requestFullscreen?.()?.catch(() => { if (G.input.mode === 'pad') toast('The browser wants a click, a touch or a key for that, not a controller. Once will do.'); });
}
/** Playtest shortcut: start the morning of a given day, keeping relationships and progress. */
function jumpTo(day) {
  startOver(); G.still.people.clear();
  G.day = day; G.hour = 7.0; G.collapsed = false; G.campaign.muted = false; G.campaign.S.dawned = 0;
  G.guide.stop();
  G.started = false; startDay(true); closeMenu(); save();
}

const fmtHour = (h) => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}`;
const partOfDay = (h) => (h < 5 ? 'Night' : h < 8 ? 'Dawn' : h < 12 ? 'Morning' : h < 14 ? 'Midday' : h < 18 ? 'Afternoon' : h < 21 ? 'Evening' : 'Night');

function updateHud(it) {
  const R = reserve(), P = G.player;
  G.guide.update();
  const J = G.courier, nx = J.next(), bag = J.carrying(), C = nx && J.byId(nx.to), h = G.hour, soon = bag.filter((j) => j.by && j.day === G.day && h < j.by && j.by - h < 1.25).sort((a, b) => a.by - b.by)[0];
  G.ui.hud.draw({
    day: G.day, hour: h, speed: G.speed, reserve: R, energy: P.energy, cap: P.cap(R), prompt: it?.label, other: G.others && it ? G.others[(G.others.findIndex((o) => o.label === it.label && o.who === it.who) + 1) % G.others.length]?.label : '',
    bag: { n: bag.length, cap: J.cap, used: J.used, stride: J.round.stride, next: nx ? (nx.anon ? 'a letter with no name on it' : `${nx.item}, for ${C.name.split(' ')[0]}`) : '', sub: nx && !nx.anon ? [J.through(nx) && C.home ? C.home.name : '', J.state(nx)].filter(Boolean).join(' · ') : '' },
    late: soon ? { item: soon.item, to: soon.anon ? '' : `to ${J.byId(soon.to).name.split(' ')[0]}`, left: `by ${Math.floor(soon.by) % 12 || 12}${soon.by % 1 ? `:${String(Math.round((soon.by % 1) * 60)).padStart(2, '0')}` : ''}`, frac: Math.max(0, Math.min(1, (soon.by - h) / 1.25)) } : null,
    known: `${G.citizens.filter((c) => c.trust).length}/${G.citizens.length} known`,
  });
  if (params.has('debug')) $('#debug').textContent = `${G.stats.fps.toFixed(0)} fps · ${renderer.info.render.calls} draws · ${(renderer.info.render.triangles / 1000).toFixed(0)}K tris · sim ${G.stats.ms.toFixed(1)} ms · heroes ${G.citizens.filter((c) => c.body.isNear).length} · ${G.quality} ${G.post.w}×${G.post.h} of ${canvas.width}×${canvas.height} · ${G.pace.state}`;
}

/* ------------------------------------------------------------------ main loop */

let last = performance.now(), due = 0, lodBudget = 0;
const nearer = (a, b) => a.k - b.k; // k: distance, with a head start for whoever already has the detailed body, so two people side by side don't take turns
const frustum = new THREE.Frustum(), viewProj = new THREE.Matrix4(), sph = new THREE.Sphere(new THREE.Vector3(), 1.2), focus = new THREE.Vector3();
function tick(now) {
  requestAnimationFrame(tick);
  if (picture.limit) { const step = 1000 / picture.limit; if (now < due - 2) return; due = Math.max(due + step, now); } // skipped refreshes: nothing is read or drawn
  const gap = now - last; let rawDt = Math.min(0.1, gap / 1000); last = now;
  G.stats.fps = G.stats.fps * 0.95 + (1 / Math.max(1e-3, rawDt)) * 0.05;
  const t0 = performance.now();
  const I = G.input;
  I.poll(rawDt);
  G.wheel.update(rawDt, I); rawDt *= G.wheel.rate; // a fifth of the pace while it is open
  if (I.mode === 'pad' && I.pressed.size && G.sound.ctx?.state !== 'running') G.sound.start();
  // menu / time controls
  // controller navigation of the menu and ending sheets
  if (G.ui.satchel.isOpen) { G.ui.satchel.update(rawDt, I); G.ui.menu.check(); }
  else if (!$('#menu').hidden) G.ui.menu.input(I);
  else if (!$('#ending').hidden) { G.ui.ending.update(rawDt, I); navigate($('#ending'), I, (k) => G.sound.ui(k)); }
  G.ui.notices.update(rawDt, I);
  if (!G.paused && !G.fadeTo && !G.wheel?.on) { const page = I.pressed.has('menu') ? null : I.pressed.has('map') ? 'map' : I.pressed.has('journal') ? 'tasks' : undefined; if (page !== undefined && (page === null || !G.dialog?.screen)) { openSatchel(page); I.pressed.clear(); } }
  if (G.ui.stage.on) { offstage(rawDt, I, gap); return; }
  const paused = G.paused || G.ended;
  const title = G.ui.menu.title; // behind the title the plaza goes on, at lamp-lighting, and no time passes
  const dt = paused && !title ? 0 : rawDt;
  G.wait.update(I);
  const fast = G.wait.on ? G.wait.rate(rawDt) : I.fastHeld ? 30 : G.speed;
  const gameDt = paused || G.dialog || G.fight.busy || G.action.tower?.hall ? 0 /* (nothing passes in a stopped clock) */ : (rawDt * fast) / hourSecs(G.day, G.hour) * (G.strands?.kept && fast < 2 ? 0.5 : 1); // (half a minute of somebody else's business isn't half the afternoon)
  if (!paused) {
    G.hour += gameDt;
    if (G.hour >= 24) {
      if (G.day >= 100) { G.hour = 23.999; finale(); }
      else { G.hour -= 24; G.day++; G.campaign.newDay(G.day); G.low.newDay(G.day); G.courier.newDay(G.day); G.events.newDay(G.day, reserve()); G.errands.newDay(G.day); G.weather.newDay(G.day); G.events.boostUntil = 0; if (G.quest.newDay(G.day)) { G.world.winder.group.visible = true; toast('Brann has finished the hand-winder. It waits on the north side of the Heartwell.'); } }
    }
  }
  const R = reserve();
  const ctx = { ration: R_ration(), hour: G.hour, day: G.day, absHour: (G.day - 1) * 24 + G.hour, reserve: R, gameDt, fast, dt, frame: G.frame, player: G.player, bodies: G.bodies };
  if (!paused && !G.fight.busy) { G.events.update(ctx); G.errands.update(dt, ctx, camera); G.projects.update(dt, ctx); G.stories.update(dt, ctx); G.action.update(dt, ctx, camera); G.campaign.update(dt, ctx); G.low.update(dt, ctx); }
  if (title) G.ui.menu.scene.stage(); // she is up on the roof while it is there
  G.rooms.update(paused ? 0 : dt, ctx);
  G.life.update(paused && !title ? 0 : dt, ctx); if (!title) G.strands.update(paused ? 0 : dt, ctx);
  G.weather.update(paused ? 0 : rawDt, ctx, camera);

  // dialogue input
  if (G.dialog && !paused) {
    const d = G.dialog;
    if (d.screen) { d.screen.update(rawDt); d.screen.input(I); } else G.ui.dialogue.input(I, closeDialog);
    if (G.dialog?.c) {
      G.dialog.talkT -= dt;
      if (G.dialog.talkT <= 0) G.dialog.c.body.overlay('listen', 0.5);
      if (G.dialog && G.dialog.c.pos.distanceTo(G.player.pos) > 4) closeDialog();
    }
  }

  // player
  const P = G.player;
  if (!paused) {
    P.update(dt, G.dialog || G.action.busy ? { move: { x: 0, y: 0 }, run: false } : I, G.cam.yaw, ctx);
    if (P.rationed && P.state === 'seated' && !G._rationSaid) { G._rationSaid = true; toast('A watchman taps the stool. “That’s your share for today, courier.”'); P.standUp(); }
    if (P.energy > 0 && P.energy < 0.15 && P.state === 'free' && !G.dialog && !G.action.busy && G.lowDay !== G.day) { // said once a day, while there's still time to do something about it
      G.lowDay = G.day; G.toast(P.pos.x < -35 ? 'Your spring is getting low. The seats over here have warm air under them: it’s slow, but it’s wind.' : 'Your spring is getting low. The stools are round the Heartwell.');
    }
    if (P.energy <= 0 && P.state === 'free' && !G.fadeTo) {
      P.state = 'collapsed'; P.body.play('collapse', { fade: 0.2 }); G.rumble(0.8, 0.3, 600);
      toast('Your spring runs down…');
      later(2600, () => sleepUntilMorning(true));
      G.fadeTo = true;
    }
  }
  G.rule.update(paused || title ? 0 : dt, ctx); G.still.update(paused ? 0 : dt, ctx, camera); if (!paused) G.loop.update(dt);
  if (!paused) { G.high.tick(dt); G.fight.update(dt, ctx); }
  // the prompt is looked up every third frame, and always afresh when the button goes down
  const act = I.pressed.has('interact');
  if (paused || G.dialog || G.action.busy || G.fadeTo) G.prompt = null;
  else if (act || G.frame % 3 === 0) {
    const shown = G.prompt, now = findInteractable();
    // what was on the screen when the button went down is what happens, even if they have just walked on
    G.prompt = act && shown?.who && !(now && sameThing(now, shown)) && P.state === 'free' && shown.who.awake && shown.who.state !== 'rundown' && shown.who.pos.distanceTo(P.pos) < 3.2 ? shown : now;
  }
  if (G.prompt && !G.dialog && (I.pressed.has('altL') || I.pressed.has('altR'))) otherPrompt(I.pressed.has('altL') ? -1 : 1);
  const it = G.prompt;
  if (it && act) { it.act(); G.prompt = G.picked = null; }
  // up from a seat: B, or simply walking off
  if (P.state === 'seated' && !G.dialog && !paused) { G._off = Math.hypot(I.move.x, I.move.y) > 0.5 ? (G._off || 0) + dt : 0; if (G._off > 0.15) { G.wait.stop(); P.standUp(); G._off = 0; } }
  if (I.pressed.has('cancel') && P.state === 'seated') P.standUp();
  else if (I.pressed.has('cancel') && !G.dialog && P.state === 'free' && I.mode === 'keyboard' && !paused && !G.ui.satchel.isOpen) openMenu();
  if (!paused && !G.dialog && !G.fight.busy) { if (I.hit('behind') || I.hit('guard')) G.cam.behind(); if (I.hit('strike') && G.fight.armed) { const w = G.wheel.why(G.wheel.items.blade); if (!w && P.state === 'free' && !G.action.busy) G.wheel.blade(!G.wheel.drawn); } }
  if (I.pressed.has('fullscreen')) toggleFullscreen();
  if (I.pressed.has('guide') && !paused && G.guide.available) G.guide.setHidden(!G.guide.hidden);

  // citizens: behaviour every frame, animation with distance LOD, hero meshes near the camera
  const camPos = camera.position;
  lodBudget -= rawDt;
  const byDist = G.byDist;
  for (const e of byDist) { e.d = e.c.pos.distanceTo(camPos); e.k = e.d - (e.c.body.isNear ? 1.5 : 0) - (G.dialog?.c === e.c ? 9 : 0); }
  byDist.sort(nearer);
  let heroes = 0;
  const px = 2 * Math.tan(camera.fov * Math.PI / 360) / G.post.h; // metres a pixel covers at one metre
  setLevel(P.body, P.pos.distanceTo(camPos), px);
  frustum.setFromProjectionMatrix(viewProj.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  for (const { c, d } of byDist) {
    if (!paused || title) {
      c.update(dt, ctx);
      const eh = Math.floor(G.hour * 2);
      if (eh !== c._eh) { c._eh = eh; updateCitizenEnergy(c); }
    }
    if (!c.awake) continue;
    const B = c.body, wantNear = heroes < (G.heroCap || 4) && (B.isNear ? d < G.heroReach + 2.5 : d < G.heroReach);
    if (wantNear) heroes++;
    if (wantNear !== B.isNear && (!wantNear || lodBudget <= 0)) { if (B.setNear(wantNear)) lodBudget = 0.35; }
    setLevel(B, d, px);
    sph.center.set(c.pos.x, c.pos.y + 0.9, c.pos.z);
    const visible = frustum.intersectsSphere(sph);
    const interval = !visible ? 0.25 : d < 8 ? 0 : d < 18 ? 1 / 24 : 1 / 10;
    B.anim.correct = d < 8; B.anim.ik = d < 14; B.anim.secondaryOn = d < 12;
    B.lodTimer += dt;
    if (B.lodTimer >= interval) { pose(B, B.lodTimer); B.lodTimer = 0; }
    else move(B);
  }
  // hand-over: the player's hand reaches for the recipient's hand (exchange clip IK)
  if (G.dialog?.giving) {
    const gv = G.dialog.giving;
    gv.t += dt;
    P.env.targets = { partner: G.dialog.c.body.char.bone('hand_R').getWorldPosition(P.env.targets.partner || new THREE.Vector3()) };
    if (gv.t > 2.6) { P.body.play('idle', { fade: 0.3 }); P.env.targets = {}; G.dialog.giving = null; }
  }
  P.body.anim.look.target = G.fight.busy ? G.fight.gaze : G.dialog?.c ? eyes(G.dialog.c.body, P.body.anim.look.target || new THREE.Vector3()) : G.life.ilse.target; // (or whatever has caught her eye)
  P.body.anim.look.weight = G.fight.busy ? G.fight.gazeW : G.dialog?.c ? 1 : G.life.ilse.w;
  pose(P.body, dt);

  // world, sky, camera
  if (G.rooms.outdoors || G.frame % 12 === 0) G.world.update(G.rooms.outdoors ? dt : dt * 12, { reserve: R, night: G.sky.night, hour: title ? TITLE_HOUR : G.hour, day: G.day, rain: G.weather.level });
  P.body.char.bone('hips').getWorldPosition(focus).y += 0.45;
  if (P.state === 'seated' || P.state === 'sitdown') focus.y += 0.15;
  G.cam.quiet = !!G.dialog?.c || title; // someone else decides what fades
  const FV = G.fight.view(paused ? 0 : rawDt, focus, I); // a fight has a camera of its own, through the same rig (fight/cam.js)
  G.cam.update(rawDt, focus, I, FV ? FV : P.move.owns && !G.dialog ? P.move.view(P.moving) : { moving: G.dialog || P.state !== 'free' ? 0 : P.moving, yaw: P.body.yaw, flow: G.dialog ? 0 : P.move.flow, watch: G.dialog || G.fight.busy ? null : G.strands.view });
  G.fight.after(camera, paused ? 0 : rawDt);
  if (title) G.ui.menu.camera(G.unpolished.length ? 0 : rawDt, /* holds still until the faces are done */ camera, G.world, !G._title); else G.ui.talkcam.update(rawDt, camera);
  if (G._title !== title) { G._title = title; if (!title) G.cam.cur = null; }
  const T = G.ui.talkcam;
  G.rule.look.camera(camera, rawDt); G.ui.frame(rawDt, camera);
  // anyone standing right against the lens is hidden for the frame (they'd fill the screen)
  const cp = camera.position;
  for (const c of G.citizens) if (c.awake) { const g = c.body.cur.char.group; const near = Math.hypot(cp.x - c.pos.x, cp.z - c.pos.z) < 0.7 && cp.y < c.pos.y + c.body.H + 0.3; g.visible = c.body.visible && !G.world.quarter.hides(cp.x, c.pos.x) && !T.blockers.has(c) && !(G.dialog?.c === c ? T.hideThem : near); }
  P.body.char.group.visible = !(G.dialog?.c && T.hideSelf);
  const hour = title ? TITLE_HOUR : G.hour;
  G.sky.update(hour, G.rooms.focus(P.pos), Math.max(0, 0.6 - R) * 1.2, G.weather.snowing ? 0 : G.weather.level, { world: G.world.lit(P.pos), reserve: R, day: G.day, ...G.weather.look });
  G.air.update({ sky: G.sky, camera, bodies: G.bodies, day: G.day, hour, rain: G.weather.level, snow: G.weather.snow, reserve: R, low: G.quality === 'low', indoors: !!G.rooms.shown, px: G.post.h });
  G.rooms.dress(camera, { hour, reserve: R, day: G.day });
  G.courier.update(camera);
  // sound: Heartwell, beds, footsteps on gait contacts, bells at dawn and dusk
  let talkers = 0;
  for (const c of G.citizens) if (c.awake && c.body.anim.overlay?.name === 'talk' && c.pos.distanceTo(P.pos) < 12) talkers++;
  G.sound.update(rawDt, { game: G, listener: P.pos, listenerYaw: G.cam.yaw + Math.PI, heart: G.rooms.heard(G.world.heart.pos), reserve: R, night: G.sky.night, talkers, paused, rain: G.weather.snowing ? 0 : G.weather.level, music: G.danceMusic || (G.projects.musicOn ? { pos: G.room?.id === 'tavern' ? G.rooms.tavern.music : G.world.gatherings.find((g) => g.id === 'tavern').center, level: G.hour >= 18 || G.hour < 1 ? 1 : 0 } : null) });
  const gait = P.body.anim.lastRecord?.gait;
  if (gait) { const ph = gait.phase, prev = G._ph ?? ph; if ((prev < 0.5 && ph >= 0.5) || ph < prev) G.sound.step(P.moving === 2); G._ph = ph; } else G._ph = undefined;
  if (!paused) { for (const bh of [6, 18]) if (G._lastHour !== undefined && G._lastHour < bh && G.hour >= bh) G.sound.bell(bh === 6 ? 2 : 3); G._lastHour = G.hour; }
  G.world.quarter.dress(camera); updateScene(scene); sortFrom(camera);
  G.stats.ms = G.stats.ms * 0.9 + (performance.now() - t0) * 0.1;
  const keep = G.ui.stage.grab(); G.post.render(G.sky, { out: keep, talk: T.on?.plan ? smooth01(T.in) : 0, focus: T.on?.plan ? T.face.distanceTo(camera.position) : 3.5, mist: Math.max(G.weather.level, 1 - Math.min(1, Math.abs(hour - 5.8) / 1.6)) });
  if (keep) G.ui.stage.grabbed(rawDt); G.world.fadeLevels = G.post.samples > 3 ? 4 : 2;
  if (unshow || G.unpolished.length) if (!G.finishing && G.frame % 3 === 0) polish();
  autoQuality(gap, performance.now() - t0, paused);
  if (++G.frame % 6 === 0) updateHud(it);
  if (G.frame % 600 === 0) save();
  I.endFrame();
}

/** A menu has the picture (ui/stage.js): nothing of the game goes on but the sound and the buttons, and nothing is drawn twice. */
function offstage(dt, I, gap) {
  const S = G.dialog?.screen; if (S && !G.paused) { S.update(dt); if (G.dialog?.screen === S) S.input(I); } else if (G.dialog && !G.paused && !S) G.ui.dialogue.input(I, closeDialog);
  if (G.ui.stage.on) G.ui.stage.frame(dt); G.ui.frame(dt, camera); // (unless that press was the way out) if (I.pressed.has('fullscreen')) toggleFullscreen();
  G.sound.update(dt, { game: G, listener: G.player.pos, listenerYaw: G.cam.yaw + Math.PI, heart: G.rooms.heard(G.world.heart.pos), reserve: reserve(), night: G.sky.night, talkers: 0, paused: true, rain: G.weather.snowing ? 0 : G.weather.level, music: null });
  autoQuality(gap, 0, true); if (++G.frame % 6 === 0) updateHud(null); if (G.frame % 600 === 0) save(); I.endFrame();
}

/* ------------------------------------------------------------------ quality */

const QUALITY = {
  high: { label: 'High', shadow: 2048, heroes: 4, reach: 8.5, lamps: 4, heartShadows: true, turns: true },
  balanced: { label: 'Balanced', shadow: 1024, heroes: 3, reach: 7.5, lamps: 4, turns: true }, // turns: the sun's shadows are redrawn every other frame
  low: { label: 'Low', shadow: 1024, heroes: 2, reach: 6.5, lamps: 2, still: true }, // still: a shadow map for the city alone, redrawn twice a second
};
/** by: 'player' (menu) or 'auto' (the fallback below) is remembered; a plain default is not. */
function setQuality(name, by = null, first = 1) {
  if (!QUALITY[name]) name = 'balanced';
  const q = QUALITY[name];
  G.quality = name; G.heroCap = q.heroes; G.heroReach = q.reach;
  if (by) {
    G.qualityBy = by;
    try { localStorage.setItem('lhd-quality', name); localStorage.setItem('lhd-quality-by', by); } catch (e) { /* */ }
  }
  G.sky?.setQuality(q); G.post?.setLevel(name);
  G.pace?.setRange(G.post?.q.min ?? 1, first); if (G.post && G.pace) G.post.scale = G.pace.scale;
  resize();
  document.querySelectorAll('[data-quality]').forEach((b) => b.classList.toggle('on', b.dataset.quality === name));
}

/**
 * Pace.js holds the frame rate by drawing fewer pixels. If the smallest size this quality allows is still too slow for
 * some six seconds, quality goes one step down, once, and says so. Never for a level the player picked (menu or
 * URL), and never twice on the same device.
 */
const slow = { played: 0, t: 0 };
function autoQuality(gap, cpu, paused) {
  const gpu = G.post.timer.read();
  if (document.hidden || paused && !G.ui.menu.title) return;
  if (G.pace.frame(gap, cpu, gpu)) G.post.scale = G.pace.scale;
  slow.played += gap / 1000; slow.t = G.pace.floor || (!G.pace.auto && G.pace.missed > 0.6) ? slow.t + gap / 1000 : 0;
  if (G.qualityBy || G.quality === 'low' || slow.played < 8 || slow.t < 6 || G.stats.ms > 26) return;
  const next = G.quality === 'high' ? 'balanced' : 'low'; slow.t = 0;
  setQuality(next, 'auto', 0.8);
  toast(`Running slowly, so picture quality is now ${QUALITY[next].label}. You can change it in the menu.`);
}
/** Kept with the quality: a frame-rate limit (0: none) and whether the resolution may adjust itself. */
const picture = { limit: 0, sharp: 'auto' };
try { Object.assign(picture, JSON.parse(localStorage.getItem('lhd-picture') || '{}')); } catch (e) { /* */ }
function applyPicture(save) {
  if (save) try { localStorage.setItem('lhd-picture', JSON.stringify(picture)); } catch (e) { /* */ }
  G.pace.limit = picture.limit; G.pace.auto = picture.sharp !== 'full' && !params.has('fullres'); G.pace.reset(); G.post.scale = G.pace.scale;
  setRow('#frameLimit', 'Pictures a second', picture.limit ? `At most ${picture.limit}` : 'As many as it can');
  setRow('#resMode', 'Sharpness', picture.sharp === 'full' ? 'Always full' : 'Keeps up');
}

/* ------------------------------------------------------------------ UI wiring */

$('#actionBtn').onclick = () => { G.action.setEnabled(!G.action.enabled); syncPadButtons(); };
$('#climbHelp').onclick = () => { const M = G.player.move; M.setHelp({ off: 'some', some: 'lots', lots: 'off' }[M.help] || 'some'); syncPadButtons(); };
$('#fightAssist').onclick = () => { G.fight.setAssist({ full: 'easier', easier: 'story', story: 'full' }[G.fight.assist] || 'full'); syncPadButtons(); };
// corner buttons drop the focus, or Enter would press them again
$('#menuBtn').onclick = () => { $('#menuBtn').blur(); openSatchel(); };
$('#guideBtn').onclick = () => { G.guide.setHidden(!G.guide.hidden); syncPadButtons(); };
$('#endTitle').onclick = toTitle; $('#toTitle').onclick = () => { const b = $('#toTitle'), t = 'Save, and go to the title'; if (b.dataset.armed) { delete b.dataset.armed; b.textContent = t; toTitle(); return; } b.dataset.armed = '1'; b.textContent = 'Saved. Press again to go'; save(); setTimeout(() => { delete b.dataset.armed; b.textContent = t; }, 4000); };
addEventListener('fullscreenchange', syncPadButtons);
$('#resume').onclick = closeMenu;
$('#newGame').onclick = () => {
  const b = $('#newGame');
  if (b.dataset.armed) { delete b.dataset.armed; words(b, 'Start over'); newGame(); return; }
  b.dataset.armed = '1'; words(b, G.loop.again ? `Again, and all ${G.loop.life} lives are forgotten` : `Again, and day ${G.day} is forgotten`);
  setTimeout(() => { if (b.dataset.armed) { delete b.dataset.armed; words(b, 'Start over'); } }, 4000);
};
$('#fullscreen').onclick = toggleFullscreen;
$('#frameLimit').onclick = () => { picture.limit = { 0: 60, 60: 30, 30: 0 }[picture.limit] ?? 0; applyPicture(true); };
$('#resMode').onclick = () => { picture.sharp = picture.sharp === 'full' ? 'auto' : 'full'; applyPicture(true); };
document.querySelectorAll('[data-jump]').forEach((b) => (b.onclick = () => jumpTo(+b.dataset.jump)));
$('#restart').onclick = () => { if (G.loop.closed?.out) { const b = $('#restart'); if (!b.dataset.armed) { b.dataset.armed = '1'; words(b, 'Again, to forget all of it'); setTimeout(() => { delete b.dataset.armed; words(b, 'Begin again'); }, 4000); return; } delete b.dataset.armed; newGame(); } else nextLife(); };
document.querySelectorAll('[data-speed]').forEach((b) => (b.onclick = () => { G.speed = +b.dataset.speed; document.querySelectorAll('[data-speed]').forEach((x) => x.classList.toggle('on', x === b)); }));
document.querySelectorAll('[data-quality]').forEach((b) => (b.onclick = () => setQuality(b.dataset.quality, 'player')));
$('#mute').onclick = () => { G.sound.setMuted(!G.sound.muted); syncPadButtons(); };
addEventListener('visibilitychange', () => { if (document.hidden) save(); });
addEventListener('pagehide', save);

window.__api = { G, BEATS, CHAINS, PARTS, load, reserve, lendWind, turnWinder, giveSpring, jumpTo, finale, startDay, sleepUntilMorning, tryRest, openChat, openJournal, openMenu, openSatchel, endGame, morningCard, findInteractable, save, newGame, THREE };

/** What the player chose, what an earlier slow run settled on, or a first guess. */
function chooseQuality() {
  let q = null, by = null; try { q = localStorage.getItem('lhd-quality'); by = localStorage.getItem('lhd-quality-by'); } catch (e) { /* */ }
  const normal = isMobile ? 'balanced' : 'high';
  // first time here: a guess from the graphics card's name. Under ?debug always the full picture, so tests agree
  const guess = guessQuality(renderer.getContext()), big = innerWidth * innerHeight * Math.min(devicePixelRatio, 2) ** 2 > 5e6;
  let first = isMobile ? 'balanced' : params.has('debug') ? 'high' : guess.level; if (first === 'balanced' && big && /intel|vega|radeon\(tm\) graphics/i.test(guess.name)) first = 'low';
  G.gpuName = guess.name; setQuality(params.get('quality') || q || first); G.pace.i = 0; applyPicture();
  // older builds saved the default too, so an unsigned saved level only counts as a choice if it differs
  G.qualityBy = params.get('quality') || (params.has('debug') && !params.has('autoq')) ? 'url' : by || (q && q !== normal ? 'player' : null);
}

build().then(() => {
  syncPadButtons();
  $('#loading').hidden = true; // its fonts and mark are the title's, so nothing jumps
 
  $('#buildInfo').textContent = `Build ${BUILD} · ${navigator.getGamepads?.()?.some((g) => g) ? 'controller detected' : 'connect a controller any time'}`;
  if (!params.has('day') && !params.has('h') && !params.has('nomenu')) openMenu(); else G.started = true;
  window.__done = true;
  requestAnimationFrame((t) => { last = t; tick(t); });
}).catch((e) => { $('#loading').hidden = false; $('#loading p').textContent = 'Error: ' + e.message; console.error(e); });
