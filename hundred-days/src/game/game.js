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
import './look.js'; // shared shader code: before any material compiles
import { Sky } from './sky.js';
import { Post } from './post.js';
import { Ambience } from './ambience.js';
import { Citizen } from './citizens.js';
import { Player, FollowCam } from './player.js';
import { prepareBody, setLevel, pose, move, updateScene } from './crowdlod.js';
import { Input } from './input.js';
import { Courier } from './courier.js';
import { Sound } from './audio.js';
import { describe, lineFor, activityAt, parseActivity, memoryLine, nextStory } from './schedule.js';
import { Events } from './events.js';
import { Quest, PARTS } from './quest.js';
import { Errands } from './errands.js';
import { Projects } from './projects.js';
import { Stories, CHAINS } from './stories.js';
import { Weather } from './weather.js';
import { Action } from './action.js';
import { Guide } from './guide.js';

const $ = (s) => document.querySelector(s);
const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const params = new URLSearchParams(location.search);
const BUILD = 'playtest 2 (B.8)';
const isMobile = matchMedia('(pointer: coarse)').matches || /iPhone|iPad|Android/.test(navigator.userAgent);
const SECONDS_PER_HOUR = 25; // one day ~ 10 minutes
const SAVE_KEY = 'lhd-district-v1';
const ROLE_LABEL = { worker: 'Worker', merchant: 'Merchant', scholar: 'Scholar', soldier: 'Watch', nightwatch: 'Night watch', elder: 'Elder', youth: 'Youth', aristocrat: 'Gentry', outcast: 'Drifter' };

/* ------------------------------------------------------------------ renderer */

const canvas = $('#view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.5 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.CustomToneMapping; // the shared curve in look.js, for direct (Low) rendering; post.js applies the same one itself
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
if (isMobile) quality.level = 'low';
const scene = new THREE.Scene();
scene.matrixWorldAutoUpdate = false; // see updateScene in crowdlod.js
const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 500);
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); // post.js resizes its targets to match on the next frame
  camera.aspect = w / h; camera.userData.fov = camera.fov = w < h ? 62 : 50; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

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
G.toast = (t) => toast(t);
/** A timeout that is dropped if the player starts over or jumps in the meantime. */
const later = (ms, fn) => { const run = G.run; setTimeout(() => { if (G.run === run) fn(); }, ms); };
G.reserveNow = () => reserve();
G.questHolders = () => PARTS.filter((p) => !G.quest.have.includes(p.id) && !G.quest.given.includes(p.id)).map((p) => G.quest.holder(p));
G.dialogChoice = (opts) => { const d = G.dialog; if (d) showDialog(d.name, d.sub, d.text, opts); };
G.remember = (c, e) => remember(c, e);
G.openPanel = (t, s, h) => openPanel(t, s, h);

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
    return { dna, sched, arch, seed: 900 + i * 31 };
  });
}

async function build() {
  const status = (t) => { $('#loading p').textContent = t; return new Promise((r) => setTimeout(r, 0)); };
  await status('Laying the plaza…');
  G.world = new District(11);
  scene.add(G.world.group);
  G.world.group.matrixAutoUpdate = false;
  G.sky = new Sky(renderer, scene, { shadowSize: isMobile ? 1024 : 2048 });
  G.post = new Post(renderer, scene, camera);
  G.input = new Input(canvas, { stick: $('#stick'), knob: $('#stick i') });
  G.input.onPad = (ev) => {
    if (ev === 'connected') { toast('Controller connected. Press Menu for the controls.'); G.input.rumble(0.3, 0.5, 180); }
    else if (!G.ended && $('#menu').hidden && G.input.mode === 'pad') { openMenu(); toast('Controller disconnected. Paused.'); }
  };
  syncPadButtons();
  await status('Winding the courier…');
  const pdna = cloneDNA(PRESETS.ilse);
  G.player = new Player(G, pdna);
  G.home = G.world.buildings.find((b) => b.name === 'Rookery Row');
  G.cam = new FollowCam(camera, G.world);
  G.courier = new Courier(G);
  G.events = new Events(G);
  G.quest = new Quest(G);
  G.errands = new Errands(G);
  G.projects = new Projects(G);
  G.stories = new Stories(G);
  G.weather = new Weather(G);
  G.action = new Action(G);
  G.sound = new Sound();
  G.guide = new Guide(G);
  if (innerHeight > innerWidth) { G.cam.dist = 6.4; G.cam.pitch = 0.36; } // portrait phones: see more of the plaza
  const homes = G.world.buildings.filter((b) => b.type === 'home' && b !== G.home);
  const roster = makeRoster();
  for (let i = 0; i < roster.length; i++) {
    const r = roster[i];
    if (i % 3 === 0) await status(`Waking the citizens… ${i}/${roster.length}`);
    const c = new Citizen(G, r.dna, { home: r.sched === 'outcast' ? null : homes[i % homes.length], schedule: r.sched, offset: ((i * 37) % 11) / 10 - 0.5, seed: r.seed });
    c.arch = r.arch;
    G.citizens.push(c);
  }
  // hero meshes are built now, not when the camera first comes close (100+ ms each)
  for (let i = 0; i < G.citizens.length; i++) {
    if (i % 3 === 0) await status(`Polishing faces… ${i}/${G.citizens.length}`);
    G.citizens[i].body.prepareNear(); prepareBody(G.citizens[i].body);
  }
  prepareBody(G.player.body);
  G.bodies = [G.player, ...G.citizens];
  G.air = new Ambience(scene, G.world);
  scene.traverse((o) => { if (o.material?.blending === THREE.AdditiveBlending) o.material.fog = false; }); // haze over added light would show as a grey patch
  G.byDist = G.citizens.map((c) => ({ c, d: 0 }));
  load();
  if (params.has('h')) G.hour = +params.get('h');
  if (params.has('day')) G.day = Math.max(1, Math.min(100, +params.get('day')));
  startDay(false);
  if (!G.loadedPos && G.day === 1 && !params.has('day')) G.guide.start(); // no save: this is someone's first day
}

/** Put everyone where the clock says (start, load, after resting). */
function startDay(wake) {
  // nothing carries on through the night: races, quarrels, appointments, someone walking behind you
  closeDialog();
  G.errands.cancel(); G.stories.cancel();
  for (const c of G.citizens) c.busy = false;
  if (G.player.seat) { G.player.seat.occupant = null; G.player.seat = null; }
  G.player.env.targets = {}; G.player.body.overlay(null, 0);
  G.weather.newDay(G.day); // before anyone is placed: rain keeps some indoors
  G.events.boostUntil = 0;
  for (const c of G.citizens) c.placeForHour(G.hour);
  G.courier.newDay(G.day);
  G.events.newDay(G.day, reserve());
  G.errands.newDay(G.day); G.errands.restore();
  if (G.quest.newDay(G.day)) setTimeout(() => toast('Brann has finished the hand-winder. It waits on the north side of the Heartwell.'), 1500);
  G.world.winder.group.visible = G.quest.stage >= 3;
  for (const c of G.citizens) updateCitizenEnergy(c);
  const P = G.player, d = G.home.door;
  if (wake || !G.loadedPos) {
    P.body.pos.copy(d.outside); P.body.yaw = d.yaw + Math.PI;
    P.energy = wake ? P.cap(reserve()) * (G.collapsed ? 0.6 : 1) : Math.min(P.energy, P.cap(reserve()));
  }
  P.state = 'free'; P.body.play('idle', { fade: 0 });
  P.drawn = 0; P.rationed = false; G._rationSaid = false;
  G.cam.yaw = P.body.yaw + Math.PI; G.cam.cur = null; G.cam.curDist = undefined;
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
  try {
    const known = {};
    for (const c of G.citizens) if (c.trust || c.memory?.length) known[c.dna.id] = { trust: c.trust, day: c.talkedDay, mem: c.memory?.slice(-6), told: c.told || 0 };
    localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 1, day: G.day, hour: G.hour, energy: G.player.energy, known, courier: G.courier.save(), events: G.events.save(), quest: G.quest.save(), errands: G.errands.save(), projects: G.projects.save(), stories: G.stories.save(), guide: G.guide.save(), sacrifice: !!G.sacrifice, action: G.action.save(), pos: [G.player.pos.x, G.player.pos.z, G.player.body.yaw] }));
  } catch (e) { /* private mode */ }
}
function load(force = false) {
  if (params.has('new') && !force) return;
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (!s || s.v !== 1) return;
    G.day = Math.min(100, s.day); G.hour = s.day > 100 ? 23.99 : s.hour; G.player.energy = s.energy;
    for (const c of G.citizens) { const k = s.known?.[c.dna.id]; if (k) { c.trust = k.trust; c.talkedDay = k.day; c.memory = k.mem || []; c.told = k.told || 0; } }
    G.courier.load(s.courier);
    G.events.load(s.events);
    G.quest.load(s.quest);
    G.errands.load(s.errands);
    G.projects.load(s.projects);
    G.stories.load(s.stories);
    G.guide.load(s.guide); G.sacrifice = !!s.sacrifice;
    G.action.load(s.action);
    if (s.pos) { G.player.body.pos.set(s.pos[0], 0, s.pos[1]); G.player.body.yaw = s.pos[2]; G.loadedPos = true; }
  } catch (e) { /* ignore */ }
}
function newGame() {
  try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* */ }
  startOver();
  G.day = 1; G.hour = 7.2; G.loadedPos = false; G.collapsed = false;
  for (const c of G.citizens) { c.trust = 0; c.talkedDay = 0; c.recharged = false; c.memory = []; c.told = 0; c._memSaid = false; c._waved = undefined; }
  G.events.helped = 0;
  G.quest.load({}); G.quest._thanked = false;
  G.projects.reset(); G.stories.reset(); G.action.reset(); G.errands.stats = { done: 0, races: 0, quarrels: 0 }; G.errands._loaded = null;
  G.events.stopped = []; for (const c of G.citizens) { c.stopped = false; c.busy = false; }
  G.player.energy = 1;
  G.courier.reset();
  startDay(true); closeMenu();
  G.guide.start();
}
/** Leave whatever was going on, the ending included (a new game, a jump to a day). */
function startOver() {
  G.run++;
  closeDialog();
  G.ended = false; G.finale = false; G.atVigil = false; G.sacrifice = false;
  G.events.vigilSaid = false; G.events._out = undefined; G.events.ritualDay = 0; G.events._bell = 0; G.events._lampToast = 0;
  G.weather.clear(); G._lastHour = undefined;
  G.fadeTo = null;
  const f = $('#fade'); f.classList.remove('on'); f.style.transition = '';
  $('#ending').hidden = true;
}

/* ------------------------------------------------------------------ interaction */

function findInteractable() {
  const P = G.player, p = P.pos;
  const rescue = G.action.rescue.prompt();
  if (rescue) return rescue;
  if (P.state === 'seated') return { label: P.seat.group === 'stool' ? 'Stop drawing wind' : 'Stand up', act: () => P.standUp() };
  if (P.state !== 'free') return null;
  const fwd = new THREE.Vector3(Math.sin(P.body.yaw), 0, Math.cos(P.body.yaw));
  const score = (q, maxD) => {
    const v = new THREE.Vector3(q.x - p.x, 0, q.z - p.z), d = v.length();
    if (d > maxD) return -1;
    const facing = d > 0.01 ? v.normalize().dot(fwd) : 1;
    if (facing < -0.2 && d > 0.9) return -1;
    return (1 - d / maxD) + facing * 0.5;
  };
  let best = null, bs = 0;
  const offer = (s, item) => { if (s > bs) { bs = s; best = item; } };
  for (const c of G.citizens) {
    if (!c.awake || ['door-in', 'enter', 'exit', 'door-out', 'getup'].includes(c.state)) continue;
    if (c.state === 'rundown') { if (!G.action.rescue.holds(c)) offer(score(c.pos, 2.3) + 0.5, { label: `Lend ${c.trust ? c.name.split(' ')[0] : 'them'} a turn of your spring`, act: () => lendWind(c) }); continue; }
    offer(score(c.pos, 2.3) + 0.3, { label: `Talk to ${c.trust ? c.name : 'the ' + ROLE_LABEL[c.scheduleName].toLowerCase()}`, act: () => openChat(c) });
  }
  for (const s of G.world.stations) {
    if (s.kind !== 'seat' || s.occupant) continue;
    if (s.group === 'stool' && P.rationed) continue;
    offer(score(s.approach, 1.3), { label: s.group === 'stool' ? 'Sit and draw wind' : 'Sit down', act: () => G.player.sitOn(s) });
  }
  offer(score(new THREE.Vector3(0, 0, 3.6), 1.8) + 0.2, { label: 'Read the Heartwell gauge', act: readGauge });
  G.errands.interactables(offer, score);
  G.projects.interactables(offer, score);
  G.stories.interactables(offer, score);
  G.weather.interactables(offer, score);
  G.action.interactables(offer, score);
  if (G.quest.stage === 3) offer(score(G.world.winder.stand, 1.8) + 0.3, { label: 'Turn the hand-winder', act: turnWinder });
  if (G.day >= 100 && G.hour >= 19 && !G.sacrifice) offer(score(new THREE.Vector3(0, 0, 3.6), 1.8) + 0.25, { label: 'Give the Heartwell your own spring', act: offerSpring });
  offer(score(G.home.door.stand, 1.6) + 0.2, { label: 'Go home and rest', act: tryRest });
  offer(score(G.world.noticeBoard.pos, 2.0), { label: 'Read the notice board', act: readNotices });
  for (const { job, c } of G.courier.doorDrops()) {
    offer(score(c.home.door.stand, 1.6) + 0.35, { label: `Leave ${job.item} at ${c.name}’s door`, act: () => { G.courier.complete(job, false); const f = G.courier.byId(job.from); if (f) remember(f, { kind: 'sent', who: job.to, item: job.item }); G.sound.click(); toast(`Left at ${c.home.name}. ${c.name.split(' ')[0]} will find it in the morning.`); } });
  }
  return best;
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
function helpUp(c, trust = 3, note = '') {
  if (c.state !== 'rundown') return;
  G.events.settle(c);
  c.revive();
  c.trust = Math.max(c.trust, 1) + trust; c.talkedDay = G.day;
  remember(c, { kind: 'wound' });
  G.events.helped++;
  G.sound.voice(c.dna.seed, 4, 0.06);
  toast(`${note || `${c.name.split(' ')[0]} shudders, ticks, and sits up.`} You’ve helped ${G.events.helped} citizen${G.events.helped === 1 ? '' : 's'} back to their feet.`);
}
G.helpUp = helpUp;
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
      title: 'The hand-winder', hint: friends.length ? 'Everyone pulls together. Turn when a ring meets the brass.' : 'Turn when a ring meets the brass.',
      bpm: 70, beats: 16, seed: 100, onHit: () => { W.spin = Math.max(W.spin, 0.35); },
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
    'WINDING ORDER: one turn per citizen per day at the stools. The Watch will remind those who forget their manners.',
    'LOST: brass key, sentimental value. Return to the Hall of Records. No questions.',
    'The Mender will see damaged citizens from the eighth hour. Bring your own oil.',
    `Day ${G.day}. ${100 - G.day} days of wind remain, by the Assessor’s reckoning.${G.quest.bonus ? ` <i>Pencilled underneath: “And ${G.quest.bonus} more. We turned it ourselves.”</i>` : ''}`,
    ...(G.projects.menderOpen ? ['THE MENDER is open to all who run down. Bring them in. No charge.'] : []),
    ...G.events.stopped.map((e) => `IN MEMORY: ${G.citizens.find((c) => c.dna.id === e.id).name}, stopped on day ${e.day}.`),
    `THE WINDING: every tenth day at noon, at the Heartwell. ${G.events.isRitualDay(G.day) ? 'Today.' : (G.day >= 90 ? 'There will be no more.' : `Next on day ${Math.ceil((G.day + (G.day % 10 === 0 ? 1 : 0)) / 10) * 10}.`)} All citizens are asked to attend.`,
  ];
  openPanel('Notice board', 'Outside The Slack Spring', n.map((t) => `<p>${t}</p>`).join(''));
}
function tryRest() {
  if (G.fadeTo) return;
  if (G.day >= 100 && G.hour > 17) { toast('Not tonight. Tonight you stay with them.'); return; }
  if (G.hour > 5 && G.hour < 17.5 && G.player.energy > 0.3) { toast('It’s too early to rest. The day still needs you.'); return; }
  sleepUntilMorning(false);
}
function sleepUntilMorning(collapsed) {
  G.collapsed = collapsed;
  fadeOut(() => {
    if (G.day >= 100 && G.hour > 6) { lastDayRest(); return; }
    if (G.hour > 6) G.day++;
    G.hour = 6.0;
    for (const c of G.citizens) c.recharged = false;
    G.guide.note('rest');
    startDay(true);
    save();
    toast(collapsed ? `Day ${G.day}. Someone carried you home. Your spring aches.` : `Day ${G.day}. ${plural(100 - G.day + 1, 'day')} of wind left${G.quest.bonus ? `, and ${G.quest.bonus} more that you won` : ''}.`);
  });
}
/** There is no morning after the hundredth day: a rest or a fall by daylight lasts until the vigil. */
function lastDayRest() {
  if (G.hour >= 19) { G.hour = 23.999; endGame(); return; }
  G.hour = 18.75;
  G.errands.load(G.errands.save()); // the same day goes on
  startDay(true); save();
  toast('You wake as the light goes. Outside, people are walking to the Heartwell.');
}

/* ---------------- conversation ---------------- */

function openChat(c) {
  const P = G.player;
  G.dialog = { c, n: 0 };
  c.startChat(P);
  P.state = 'chat';
  P.body.play('idle', { fade: 0.3 });
  const first = c.talkedDay !== G.day;
  if (first) { c.trust++; c.talkedDay = G.day; }
  const mem = first || !c._memSaid ? memoryLine(c, G.day, (id) => G.courier.byId(id)?.name.split(' ')[0] || 'them') : null;
  if (mem) c._memSaid = true;
  const RAIN = ['Rain gets into the joints. Mind your hinges, courier.', 'Wet day for walking. You’ll rust.', 'I like the rain. It sounds like ticking.', 'Get under an awning, you’ll spot.'];
  const SNOW = ['Snow gets in the hinges. Keep moving.', 'It’s quiet, isn’t it? Snow does that.', 'I’d forgotten the city could look clean.', 'Brush your shoulders off, courier. It melts, and then it freezes.'];
  if (!mem && G.weather.raining && c.dna.seed % 2 === G.day % 2) { const W = G.weather.snowing ? SNOW : RAIN; say(c, W[(c.dna.seed + G.day) % W.length]); renderChat(c); return; }
  say(c, mem || lineFor('greet', c.dna, ctxFor(c)));
  renderChat(c);
}
function ctxFor(c) { return { day: G.day, reserve: reserve(), act: c.act || parseActivity(activityAt(c.schedule, G.hour, c.offset)), n: G.dialog?.n || 0, arch: c.arch }; }
function say(c, text) {
  if (!G.dialog) return;
  if (G.dialog.c && c !== G.dialog.c) text = `${c.name.split(' ')[0]}: ${text}`;
  G.dialog.text = text;
  if (!$('#dialog').hidden) $('#dlgText').textContent = `“${text}”`;
  G.dialog.talkT = Math.min(5, 1 + text.length * 0.045);
  c.body.overlay('talk', 0.3);
  G.sound?.voice(c.dna.seed, Math.min(9, 2 + Math.round(text.length / 14)));
}
const courierUI = {
  say: (c, t) => say(c, t), refresh: () => { if (G.dialog?.c) renderChat(G.dialog.c); },
  deliver(job) {
    const d = G.dialog; if (!d) return;
    G.courier.complete(job, true);
    remember(d.c, { kind: 'got', who: job.from, item: job.item });
    const from = G.courier.byId(job.from); if (from) remember(from, { kind: 'sent', who: job.to, item: job.item });
    G.courier.returnJob(job);
    d.giving = { t: 0 }; G.rumble(0.15, 0.35, 160);
    G.player.body.play('exchange', { fade: 0.25 });
    say(d.c, G.courier.thanksLine(job));
    renderChat(d.c);
    toast(`Delivered: ${job.item}. ${G.courier.delivered} parcel${G.courier.delivered === 1 ? '' : 's'} carried so far.`);
  },
  offer(job) {
    const d = G.dialog; if (!d) return;
    d.n++;
    say(d.c, G.courier.askLine(job));
    const full = G.courier.carrying().length >= 3;
    const opts = [
      [full ? 'My satchel is full' : 'I’ll take it', () => {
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
  const story = nextStory(c);
  const qui = { say, refresh: () => renderChat(c), toast, remember, close: closeDialog };
  const opts = [...G.courier.options(c, courierUI), ...G.quest.options(c, qui), ...G.errands.options(c, qui), ...G.action.lamprun.options(c, qui), ...G.projects.options(c, qui), ...G.stories.options(c, qui), ...(story ? [['Tell me about yourself', () => tell(c, story)]] : []), ['Ask about the Heartwell', () => ask('heart')], ['What are you up to?', () => ask('doing')], ['Goodbye', () => { const d = G.dialog; say(c, lineFor('bye', c.dna, ctxFor(c))); setTimeout(() => { if (G.dialog === d) closeDialog(); }, 900); }]];
  const name = c.trust ? c.name : `A ${ROLE_LABEL[c.scheduleName].toLowerCase()}`;
  const sub = `${ROLE_LABEL[c.scheduleName]} · ${describe(c.act || parseActivity('wander'))}${c.trust > 1 ? ' · knows you' : ''}`;
  G.dialog.name = name; G.dialog.sub = sub;
  showDialog(name, sub, G.dialog.text, opts.length > 7 ? [...opts.slice(0, 6), opts[opts.length - 1]] : opts);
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
  G.player.body.overlay('talk', 0.25);
  setTimeout(() => G.player.body.overlay(null, 0.4), 900);
  say(d.c, lineFor(topic, d.c.dna, ctxFor(d.c)));
  renderChat(d.c);
}
function closeDialog() {
  const d = G.dialog;
  $('#dialog').hidden = true;
  if (!d) return;
  G.dialog = null;
  if (d.c) { d.c.endChat(); }
  if (G.player.state === 'chat') { G.player.state = 'free'; G.player.body.overlay(null); }
}
function openPanel(title, sub, html) {
  G.dialog = { panel: true };
  G.player.state = G.player.state === 'free' ? 'chat' : G.player.state;
  showDialog(title, sub, html, [['Close', closeDialog]], true);
}
function showDialog(title, sub, text, opts, html = false) {
  const el = $('#dialog');
  el.hidden = false;
  $('#dlgName').textContent = title;
  $('#dlgSub').textContent = sub;
  if (html) $('#dlgText').innerHTML = text; else $('#dlgText').textContent = `“${text}”`;
  const box = $('#dlgOpts'); box.innerHTML = '';
  opts.forEach(([label, fn], i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.innerHTML = `<kbd>${i + 1}</kbd> ${label}`; b.onclick = fn;
    box.append(b);
  });
  G.dialog.sel = 0; G.dialog.opts = opts;
  markSel();
}
function markSel() { [...$('#dlgOpts').children].forEach((b, i) => b.classList.toggle('sel', i === G.dialog?.sel)); }

/* ---------------- journal ---------------- */

/* ---------------- controller ---------------- */

/** Spatial focus for a sheet: d-pad / stick moves to the nearest button in that direction, A presses it. */
function padNav(sheet, I) {
  const els = [...sheet.querySelectorAll('button, a.btn')].filter((e) => e.offsetParent);
  if (!els.length) return;
  let cur = els.find((e) => e.classList.contains('padfocus'));
  const dirs = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  let moved = false;
  for (const [k, [dx, dy]] of Object.entries(dirs)) {
    if (!I.pressed.has(k)) continue;
    if (!cur) { cur = els[0]; moved = true; break; }
    const a = cur.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2;
    let best = null, bs = 1e9;
    for (const e of els) {
      if (e === cur) continue;
      const b = e.getBoundingClientRect(), vx = b.left + b.width / 2 - ax, vy = b.top + b.height / 2 - ay;
      const along = vx * dx + vy * dy;
      if (along <= 4) continue;
      const score = along + Math.abs(vx * dy + vy * dx) * 2.5;
      if (score < bs) { bs = score; best = e; }
    }
    if (best) { cur = best; moved = true; }
  }
  if (moved || (!cur && I.mode === 'pad')) {
    cur ||= els[0];
    els.forEach((e) => e.classList.toggle('padfocus', e === cur));
    cur.scrollIntoView({ block: 'nearest' });
    if (moved) G.sound.click();
  }
  if (cur && I.pressed.has('interact') && I.mode === 'pad') { cur.click(); I.pressed.delete('interact'); }
}
G.rumble = (s, w, ms) => G.input.rumble(s, w, ms);
function syncPadButtons() {
  const S = G.input.settings;
  $('#invertY').textContent = `Invert camera: ${S.invertY ? 'on' : 'off'}`;
  $('#lookSpeed').textContent = `Camera speed: ${S.sensitivity < 0.8 ? 'slow' : S.sensitivity > 1.2 ? 'fast' : 'normal'}`;
  $('#actionBtn').textContent = `Action moments: ${G.action?.enabled === false ? 'off' : 'on'}`;
  $('#rumbleBtn').textContent = `Rumble: ${S.rumble ? 'on' : 'off'}`;
}

const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const pips = (n) => '●'.repeat(Math.min(8, n)) + '○'.repeat(Math.max(0, 8 - Math.min(8, n)));
function openJournal() {
  if (G.dialog) return;
  const Q = G.quest, tasks = [];
  for (const j of G.courier.carrying()) { const c = G.courier.byId(j.to); tasks.push(`Deliver ${j.item} to ${c.name}${c.stopped ? `. ${c.name.split(' ')[0]} has stopped: leave it ${G.courier.restingPlace(c).where}, or take it back to ${G.courier.byId(j.from).name}` : c.state === 'inside' ? ` (at home, ${c.home.name})` : ''}.`); }
  tasks.push(...G.errands.journal());
  if (Q.stage === 1) {
    const where = { steel: 'a merchant', gaskets: 'a worker other than Brann', drawings: 'a scholar', key: 'someone who keeps to the corners' };
    const left = PARTS.filter((p) => !Q.given.includes(p.id) && !Q.have.includes(p.id)).map((p) => `${p.item.replace(/^an? |^the /, '')} (${where[p.id]})`);
    tasks.push(`The hand-winder: ${Q.given.length} of 4 parts with Brann.${Q.have.length ? ` ${Q.have.length} in your satchel for him.` : ''}${left.length ? ` Still needed: ${left.join(', ')}.` : ''}`);
  }
  if (Q.stage === 2) tasks.push(`Brann is building the hand-winder. Ready on day ${Q.readyDay}.`);
  if (Q.stage === 3) tasks.push(`Turn the hand-winder when the plaza gathers: the winding at noon on day ${Math.min(90, Math.ceil((G.day + (G.day % 10 === 0 && G.hour >= 12.5 ? 1 : 0)) / 10) * 10)}, or the last night.`);
  if (Q.stage === 4) tasks.push(`The hand-winder has been turned: ${plural(Q.bonus, 'day')} added to the Heartwell. It will turn past the hundredth day.`);
  tasks.push(...G.projects.journal());
  tasks.push(...G.stories.journal());
  tasks.push(...G.action.journal());
  const people = G.citizens.filter((c) => c.trust || c.stopped).sort((a, b) => b.trust - a.trust).map((c) => {
    const st = G.events.stopped.find((e) => e.id === c.dna.id);
    return `<li><b>${c.trust ? c.name : 'Someone you never met'}</b> <small>${ROLE_LABEL[c.scheduleName]}</small><br><span class="pips">${pips(c.trust)}</span>${c.told ? ` <small>· ${c.told} of 3 stories</small>` : ''}${st ? ` <small>· stopped on day ${st.day}</small>` : ''}</li>`;
  }).join('');
  const E = G.errands.stats, P = G.projects;
  const record = [
    `${G.courier.delivered} parcel${G.courier.delivered === 1 ? '' : 's'} carried`,
    `${E.done} errand${E.done === 1 ? '' : 's'} run`,
    E.races ? `${E.races} race${E.races === 1 ? '' : 's'} won` : '',
    E.quarrels ? `${E.quarrels} quarrel${E.quarrels === 1 ? '' : 's'} settled` : '',
    G.events.helped ? `${G.events.helped} citizen${G.events.helped === 1 ? '' : 's'} given your wind` : '',
    Q.bonus ? `${plural(Q.bonus, 'day')} won for the Heartwell` : '',
    P.lamps.relit ? `${P.lamps.relit} lamp${P.lamps.relit === 1 ? '' : 's'} relit` : '',
  ].filter(Boolean).join(' · ');
  const html = `<div class="journal"><h4>In hand</h4>${tasks.length ? `<ul>${tasks.map((t) => `<li>${t}</li>`).join('')}</ul>` : '<p><i>Nothing at the moment. Look for envelopes and speech bubbles over people’s heads.</i></p>'}
<h4>People</h4>${people ? `<ul class="people">${people}</ul>` : '<p><i>You haven’t met anyone yet.</i></p>'}
${G.stories.keepsakes.length ? `<h4>Keepsakes</h4><ul>${G.stories.keepsakes.map((k) => `<li>${k.text} <small>from ${k.who}</small></li>`).join('')}</ul>` : ''}
<h4>Your record</h4><p>${record}</p></div>`;
  openPanel('Journal', `Day ${G.day} · ${Math.max(0, Math.round(reserve() * 100))} days of wind left`, html);
  G.dialog.journal = true;
}

/* ---------------- misc UI ---------------- */

function toast(t) {
  const el = $('#toast');
  el.textContent = t; el.classList.add('on');
  clearTimeout(G.toastT); G.toastT = setTimeout(() => el.classList.remove('on'), 4200);
}
function fadeOut(then) { G.fadeTo = then; $('#fade').classList.add('on'); later(900, () => { then(); G.fadeTo = null; setTimeout(() => $('#fade').classList.remove('on'), 300); }); }
/** From reserve 40% the Watch rations the stools; the share shrinks with the reserve. */
function R_ration() { const R = reserve(); return R < 0.4 ? 0.2 + R : 0; }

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
function endGame() {
  G.ended = true;
  const met = G.citizens.filter((c) => c.trust).length;
  $('#ending').hidden = false;
  const more = Math.round(reserve() * 100);
  $('#ending h2').textContent = more || G.sacrifice ? 'The Heartwell turns' : 'The Heartwell is silent';
  const opening = G.sacrifice
    ? `You gave the Heartwell the last of your own wind. They say the core flared as you fell, and that it was still turning at dawn${more ? `, and for ${more} days after` : ''}.${G.quest.helpers ? ` Some of those days were won at the crank, by ${G.quest.helpers + 1} pairs of hands.` : ''}`
    : more
      ? `Midnight came, and the Heartwell did not stop. ${G.quest.helpers ? `Wound by ${G.quest.helpers + 1} pairs of hands at the crank, it` : 'It'} turned on, slow and uneven, for ${more} more day${more === 1 ? '' : 's'}. Not forever. Long enough to say goodbye properly.`
      : `The Heartwell turned its last ring at midnight.${G.atVigil ? ' You were there, standing among them, when it stopped.' : ''}`;
  $('#endText').textContent = `${opening} You knew ${met} of the ${G.citizens.length} citizens of the plaza by name${G.events.helped ? ',' : ' and'} carried ${G.courier.delivered} parcel${G.courier.delivered === 1 ? '' : 's'} between them${G.events.helped ? `, and lent your own wind to ${G.events.helped} who had run down` : ''}.${G.citizens.some((c) => (c.told || 0) >= 3) ? ' Some of them told you everything.' : ''}${G.errands.stats.done ? ` You ran ${G.errands.stats.done} errand${G.errands.stats.done === 1 ? '' : 's'}${G.errands.stats.races ? ` and won ${G.errands.stats.races} race${G.errands.stats.races === 1 ? '' : 's'}` : ''}.` : ''}${G.projects.menderOpen ? ' Thanks to you, the Mender kept its door open to the end.' : ''}${G.projects.lamps.relit ? ` ${G.projects.lamps.relit} lamp${G.projects.lamps.relit === 1 ? '' : 's'} burned on oil you carried.` : ''}${G.action.lamprun.stats.nights ? ` On ${G.action.lamprun.stats.nights} night${G.action.lamprun.stats.nights === 1 ? '' : 's'} you carried a flame around the street lamps.` : ''}${G.projects.musicOn ? ' And every evening, at The Slack Spring, the music box played.' : ''}${G.events.stopped.length ? ` ${G.events.stopped.length} of the plaza stopped before the end.` : ''}${G.stories.endings().length ? ` ${G.stories.endings().join(' ')}` : ''}`;
}
function openMenu() {
  if (G.finale || !$('#ending').hidden) return; // the ending has its own buttons
  $('#menu').hidden = false; G.paused = true;
  $('#guideBtn').hidden = !G.guide.available;
  $('#guideBtn').textContent = `First-day guide: ${G.guide.hidden ? 'hidden' : 'shown'}`;
  $('#resume').textContent = G.started ? 'Resume' : G.loadedPos || G.day > 1 ? `Continue (day ${G.day})` : 'Begin';
  document.querySelectorAll('#menu .padfocus').forEach((e) => e.classList.remove('padfocus'));
  if (G.input.mode === 'pad') $('#resume').classList.add('padfocus');
}
function closeMenu() {
  $('#menu').hidden = true; G.paused = false; G.sound.start();
  G.input.pressed.clear(); // the press that closed the menu isn't also a press in the plaza
  if (!G.started) {
    G.started = true;
    toast(G.input.mode === 'pad' ? 'Left stick to walk, A to talk, X for your journal, Menu for everything else.' : 'WASD to walk, drag to look, E to talk, J for your journal, Esc for the menu.');
  }
}
function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen?.();
  else document.documentElement.requestFullscreen?.().catch(() => {});
}
/** Playtest shortcut: start the morning of a given day, keeping relationships and progress. */
function jumpTo(day) {
  startOver();
  G.day = day; G.hour = 7.0; G.collapsed = false;
  G.guide.stop();
  startDay(true); save(); closeMenu();
  toast(`Jumped to day ${day}.`);
}

const fmtHour = (h) => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}`;
const partOfDay = (h) => (h < 5 ? 'Night' : h < 8 ? 'Dawn' : h < 12 ? 'Morning' : h < 14 ? 'Midday' : h < 18 ? 'Afternoon' : h < 21 ? 'Evening' : 'Night');

function updateHud(it) {
  const R = reserve(), P = G.player;
  $('#day').textContent = `Day ${G.day} of 100`;
  $('#runBadge').hidden = !(G.input.runToggle && G.input.mode === 'pad');
  $('#clock').textContent = `${fmtHour(G.hour)} · ${partOfDay(G.hour)}${G.speed > 1 ? ` · ×${G.speed}` : ''}`;
  $('#won').textContent = G.quest.bonus ? `+${plural(G.quest.bonus, 'day')} won` : '';
  $('#soundHint').hidden = !(G.input.mode === 'pad' && G.sound.waiting);
  G.guide.update();
  $('#reserve i').style.width = `${R * 100}%`;
  $('#energy i').style.width = `${P.energy * 100}%`;
  $('#energy b').style.left = `${P.cap(R) * 100}%`;
  $('#energy').classList.toggle('low', P.energy < 0.2);
  const pr = $('#prompt');
  if (it && !G.dialog) { pr.hidden = false; $('#promptKey').textContent = G.input.mode === 'pad' ? 'A' : G.input.mode === 'touch' ? 'Tap' : 'E'; $('#promptText').textContent = it.label; }
  else pr.hidden = true;
  $('#actBtn').hidden = !(it && !G.dialog);
  $('#actBtn').textContent = it?.label || '';
  const sat = G.courier.carrying().map((j) => { const c = G.courier.byId(j.to); return `<li><b>${j.item}</b> for ${c.name}<small>${c.stopped ? G.courier.restingPlace(c).sub : c.state === 'inside' ? `at home, ${c.home.name}` : describe(c.act || parseActivity('wander'))}</small></li>`; }).join('');
  const satAll = sat + G.quest.satchel() + G.errands.carried() + G.projects.carried() + G.stories.carried() + G.action.carried();
  if (satAll !== G._sat) { G._sat = satAll; $('#satchel').innerHTML = satAll ? `<div class="lbl">Satchel</div><ul>${satAll}</ul>` : ''; }
  const known = G.citizens.filter((c) => c.trust).length;
  $('#known').textContent = `${known}/${G.citizens.length} known`;
  if (params.has('debug')) $('#debug').textContent = `${G.stats.fps.toFixed(0)} fps · ${renderer.info.render.calls} draws · ${(renderer.info.render.triangles / 1000).toFixed(0)}K tris · sim ${G.stats.ms.toFixed(1)} ms · heroes ${G.citizens.filter((c) => c.body.isNear).length}`;
}

/* ------------------------------------------------------------------ main loop */

let last = performance.now(), lodBudget = 0;
const nearer = (a, b) => a.d - b.d;
const frustum = new THREE.Frustum(), viewProj = new THREE.Matrix4(), sph = new THREE.Sphere(new THREE.Vector3(), 1.2), focus = new THREE.Vector3();
function tick(now) {
  requestAnimationFrame(tick);
  const rawDt = Math.min(0.1, (now - last) / 1000); last = now;
  G.stats.fps = G.stats.fps * 0.95 + (1 / Math.max(1e-3, rawDt)) * 0.05;
  const t0 = performance.now();
  const I = G.input;
  I.poll(rawDt);
  if (I.mode === 'pad' && I.pressed.size && G.sound.ctx?.state !== 'running') G.sound.start();
  // menu / time controls
  if (I.pressed.has('menu')) { $('#menu').hidden ? openMenu() : closeMenu(); }
  // controller navigation of the menu and ending sheets
  if (!$('#menu').hidden) { padNav($('#menu'), I); if (I.pressed.has('cancel')) closeMenu(); }
  else if (!$('#ending').hidden) padNav($('#ending'), I);
  if (G.dialog && I.scroll) $('#dlgText').scrollTop += I.scroll;
  if (I.pressed.has('journal') && !G.paused) { if (G.dialog?.journal) closeDialog(); else if (!G.dialog && !G.fadeTo && ['free', 'seated'].includes(G.player.state)) openJournal(); }
  const paused = G.paused || G.ended;
  const dt = paused ? 0 : rawDt;
  const fast = I.fastHeld ? 30 : G.speed;
  const gameDt = paused || G.dialog ? 0 : (rawDt * fast) / SECONDS_PER_HOUR;
  if (!paused) {
    G.hour += gameDt;
    if (G.hour >= 24) {
      if (G.day >= 100) { G.hour = 23.999; finale(); }
      else { G.hour -= 24; G.day++; G.courier.newDay(G.day); G.events.newDay(G.day, reserve()); G.errands.newDay(G.day); G.weather.newDay(G.day); G.events.boostUntil = 0; if (G.quest.newDay(G.day)) { G.world.winder.group.visible = true; toast('Brann has finished the hand-winder. It waits on the north side of the Heartwell.'); } }
    }
  }
  const R = reserve();
  const ctx = { ration: R_ration(), hour: G.hour, day: G.day, absHour: (G.day - 1) * 24 + G.hour, reserve: R, gameDt, fast, dt, frame: G.frame, player: G.player, bodies: G.bodies };
  if (!paused) { G.events.update(ctx); G.errands.update(dt, ctx, camera); G.projects.update(dt, ctx); G.stories.update(dt, ctx); G.action.update(dt, ctx, camera); }
  G.weather.update(paused ? 0 : rawDt, ctx, camera);

  // dialogue input
  if (G.dialog && !paused) {
    const d = G.dialog;
    if (I.pressed.has('cancel')) { closeDialog(); I.pressed.delete('cancel'); }
    else {
      for (let i = 0; i < 9; i++) if (I.pressed.has('choice' + (i + 1)) && d.opts?.[i]) { d.opts[i][1](); G.sound.click(); break; }
      if (G.dialog && ['up', 'down', 'left', 'right'].some((k) => I.pressed.has(k))) { d.sel = (d.sel + (I.pressed.has('up') || I.pressed.has('left') ? -1 : 1) + d.opts.length) % d.opts.length; markSel(); G.sound.click(); }
      else if (G.dialog && I.pressed.has('interact')) d.opts[d.sel][1]();
      I.pressed.delete('interact'); // or the same press would start the next conversation
    }
    if (G.dialog?.c) {
      G.dialog.talkT -= dt;
      if (G.dialog.talkT > 0.4 && Math.random() < dt * 2.2) G.sound.voice(G.dialog.c.dna.seed, 3, 0.045);
      if (G.dialog.talkT <= 0) G.dialog.c.body.overlay('listen', 0.5);
      if (G.dialog && G.dialog.c.pos.distanceTo(G.player.pos) > 4) closeDialog();
    }
  }

  // player
  const P = G.player;
  if (!paused) {
    P.update(dt, G.dialog || G.action.busy ? { move: { x: 0, y: 0 }, run: false } : I, G.cam.yaw, ctx);
    if (P.rationed && P.state === 'seated' && !G._rationSaid) { G._rationSaid = true; toast('A watchman taps the stool. “That’s your share for today, courier.”'); P.standUp(); }
    if (P.energy <= 0 && P.state === 'free' && !G.fadeTo) {
      P.state = 'collapsed'; P.body.play('collapse', { fade: 0.2 }); G.rumble(0.8, 0.3, 600);
      toast('Your spring runs down…');
      later(2600, () => sleepUntilMorning(true));
      G.fadeTo = true;
    }
  }
  // the prompt is looked up every third frame, and always afresh when the button goes down
  const act = I.pressed.has('interact');
  if (paused || G.dialog || G.action.busy || G.fadeTo) G.prompt = null;
  else if (act || G.frame % 3 === 0) G.prompt = findInteractable();
  const it = G.prompt;
  if (it && act) { it.act(); G.prompt = null; }
  if (I.pressed.has('cancel') && P.state === 'seated') P.standUp();
  else if (I.pressed.has('cancel') && !G.dialog && P.state === 'free' && I.mode === 'keyboard' && !paused) openMenu();
  if (I.pressed.has('fullscreen')) toggleFullscreen();
  if (I.pressed.has('guide') && !paused && G.guide.available) G.guide.setHidden(!G.guide.hidden);

  // citizens: behaviour every frame, animation with distance LOD, hero meshes near the camera
  const camPos = camera.position;
  lodBudget -= rawDt;
  const byDist = G.byDist;
  for (const e of byDist) e.d = e.c.pos.distanceTo(camPos);
  byDist.sort(nearer);
  let heroes = 0;
  frustum.setFromProjectionMatrix(viewProj.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  for (const { c, d } of byDist) {
    if (!paused) {
      c.update(dt, ctx);
      const eh = Math.floor(G.hour * 2);
      if (eh !== c._eh) { c._eh = eh; updateCitizenEnergy(c); }
    }
    if (!c.awake) continue;
    const B = c.body, wantNear = heroes < (G.heroCap || 4) && (B.isNear ? d < 9 : d < 6.5);
    if (wantNear) heroes++;
    if (wantNear !== B.isNear && (!wantNear || lodBudget <= 0)) { if (B.setNear(wantNear)) lodBudget = 0.35; }
    setLevel(B, d);
    sph.center.set(c.pos.x, 0.9, c.pos.z);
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
  P.body.anim.look.target = G.dialog?.c ? G.dialog.c.body.headPos(P.body.anim.look.target || new THREE.Vector3()) : null;
  P.body.anim.look.weight = G.dialog?.c ? 1 : 0;
  pose(P.body, dt);

  // world, sky, camera
  G.world.update(dt, { reserve: R, night: G.sky.night, hour: G.hour });
  P.body.char.bone('hips').getWorldPosition(focus).y += 0.45;
  if (P.state === 'seated' || P.state === 'sitdown') focus.y += 0.15;
  // conversations: a side-on two-shot of both faces
  let shot = null;
  if (G.dialog?.c) {
    const a = P.body.headPos(new THREE.Vector3()), b = G.dialog.c.body.headPos(new THREE.Vector3());
    const mid = a.clone().lerp(b, 0.5); mid.y -= 0.42;
    const side = Math.atan2(b.x - a.x, b.z - a.z) + Math.PI / 2;
    const dist = 2.2 + a.distanceTo(b) * 1.3;
    // pick the side (and slight angle) whose line of sight no bystander blocks; keep it for the conversation
    if (G.dialog.shotYaw === undefined) {
      const blocked = (yaw) => {
        const dir = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
        let pen = 0;
        for (const o of G.citizens) {
          if (o === G.dialog.c || !o.awake) continue;
          const v = o.pos.clone().sub(mid).setY(0), t = v.dot(dir);
          if (t > 0.2 && t < dist + 0.5) pen += Math.max(0, 0.75 - v.sub(dir.clone().multiplyScalar(t)).length());
        }
        const cp = mid.clone().addScaledVector(dir, dist);
        if (!G.world.inWalkable(cp.x, cp.z, 0.2)) pen += 1;
        if (!G.world.los(mid, cp, 0.12)) pen += 0.8; // lamps, trees, stalls, the Heartwell
        return pen;
      };
      const cands = [side - 0.35, side + Math.PI + 0.35, side + 0.35, side + Math.PI - 0.35, side - 0.9, side + Math.PI + 0.9];
      cands.sort((x, y) => blocked(x) - blocked(y) || Math.abs(wrapA(x - G.cam.yaw)) - Math.abs(wrapA(y - G.cam.yaw)));
      G.dialog.shotYaw = cands[0];
    }
    shot = { focus: mid, yaw: G.dialog.shotYaw, dist, pitch: 0.12 };
  }
  G.cam.update(rawDt, focus, I, { moving: G.dialog || P.state !== 'free' ? 0 : P.moving, yaw: P.body.yaw }, shot);
  // anyone standing right against the lens is hidden for the frame (they'd fill the screen)
  const cp = camera.position;
  for (const c of G.citizens) if (c.awake) { const g = c.body.cur.char.group; const near = Math.hypot(cp.x - c.pos.x, cp.z - c.pos.z) < 0.7 && cp.y < c.body.H + 0.3; g.visible = c.body.visible && !near; }
  G.sky.update(G.hour, P.pos, Math.max(0, 0.6 - R) * 1.2, G.weather.snowing ? 0 : G.weather.level, { world: G.world, reserve: R, day: G.day, ...G.weather.look });
  G.air.update({ sky: G.sky, camera, bodies: G.bodies, day: G.day, hour: G.hour, rain: G.weather.level, snow: G.weather.snow, reserve: R, low: !renderer.shadowMap.enabled });
  G.courier.update(camera, $('#arrows'));
  // sound: Heartwell, beds, footsteps on gait contacts, bells at dawn and dusk
  let talkers = 0;
  for (const c of G.citizens) if (c.awake && c.body.anim.overlay?.name === 'talk' && c.pos.distanceTo(P.pos) < 12) talkers++;
  G.sound.update(rawDt, { listener: P.pos, listenerYaw: G.cam.yaw + Math.PI, heart: G.world.heart.pos, reserve: R, night: G.sky.night, talkers, paused, rain: G.weather.snowing ? 0 : G.weather.level, music: G.danceMusic || (G.projects.musicOn ? { pos: G.world.gatherings.find((g) => g.id === 'tavern').center, level: G.hour >= 18 || G.hour < 1 ? 1 : 0 } : null) });
  const gait = P.body.anim.lastRecord?.gait;
  if (gait) { const ph = gait.phase, prev = G._ph ?? ph; if ((prev < 0.5 && ph >= 0.5) || ph < prev) G.sound.step(P.moving === 2); G._ph = ph; } else G._ph = undefined;
  if (!paused) { for (const bh of [6, 18]) if (G._lastHour !== undefined && G._lastHour < bh && G.hour >= bh) G.sound.bell(bh === 6 ? 2 : 3); G._lastHour = G.hour; }
  updateScene(scene);
  G.stats.ms = G.stats.ms * 0.9 + (performance.now() - t0) * 0.1;
  G.post.render(G.sky, { talk: G.cam.shot ? G.cam.blend : 0, focus: shot ? shot.dist : 3.5, mist: Math.max(G.weather.level, 1 - Math.min(1, Math.abs(G.hour - 5.8) / 1.6)) });
  autoQuality(now, rawDt, paused);
  if (++G.frame % 6 === 0) updateHud(it);
  if (G.frame % 600 === 0) save();
  I.endFrame();
}

/* ------------------------------------------------------------------ quality */

const QUALITY = {
  high: { label: 'High', dpr: 2, shadow: 2048, heroes: 4, lamps: 4, heartShadows: true },
  balanced: { label: 'Balanced', dpr: 1.5, shadow: 1024, heroes: 3, lamps: 3 },
  low: { label: 'Low', dpr: 1, shadow: 0, heroes: 2, lamps: 2 },
};
/** by: 'player' (menu) or 'auto' (the fallback below) is remembered; a plain default is not. */
function setQuality(name, by = null) {
  if (!QUALITY[name]) name = 'balanced';
  const q = QUALITY[name];
  G.quality = name; G.heroCap = q.heroes;
  if (by) {
    G.qualityBy = by;
    try { localStorage.setItem('lhd-quality', name); localStorage.setItem('lhd-quality-by', by); } catch (e) { /* */ }
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, q.dpr));
  resize();
  const wasOn = renderer.shadowMap.enabled;
  renderer.shadowMap.enabled = q.shadow > 0;
  G.sky?.setQuality(q); G.post?.setLevel(name);
  // turning shadows on or off changes shader programs: recompile every material
  if (wasOn !== renderer.shadowMap.enabled) {
    scene.traverse((o) => { if (o.material) [].concat(o.material).forEach((m) => (m.needsUpdate = true)); });
    if (G.world) G.world.mat.plain.needsUpdate = G.world.mat.plainFade.needsUpdate = true; // only one of the pair is in use
  }
  document.querySelectorAll('[data-quality]').forEach((b) => b.classList.toggle('on', b.dataset.quality === name));
}

/**
 * One step down, once, if the game stays slow: after 8 s of play, 6 s in a row under 32 frames a
 * second. Never for a level the player picked (menu or URL), and never twice on the same device.
 */
const slow = { played: 0, t: 0, frames: 0, prev: 0 };
function autoQuality(now, dt, paused) {
  const gap = now - slow.prev; slow.prev = now;
  if (G.qualityBy || paused || G.quality === 'low' || document.hidden || gap > 1500) { slow.t = slow.frames = 0; return; }
  slow.played += dt;
  if (slow.played < 8) return;
  slow.t += gap / 1000; slow.frames++;
  if (slow.t < 2) return;
  // judged in 2 s windows, so one hitch doesn't count: three slow windows in a row
  slow.run = slow.frames / slow.t < 32 ? (slow.run || 0) + 1 : 0;
  slow.t = slow.frames = 0;
  if (slow.run < 3) return;
  const next = G.quality === 'high' ? 'balanced' : 'low';
  setQuality(next, 'auto');
  toast(`Running slowly, so picture quality is now ${QUALITY[next].label}. You can change it in the menu.`);
}

/* ------------------------------------------------------------------ UI wiring */

$('#invertY').onclick = () => { G.input.settings.invertY = !G.input.settings.invertY; G.input.saveSettings(); syncPadButtons(); };
$('#lookSpeed').onclick = () => { const S = G.input.settings; S.sensitivity = S.sensitivity < 0.8 ? 1 : S.sensitivity > 1.2 ? 0.6 : 1.5; G.input.saveSettings(); syncPadButtons(); };
$('#rumbleBtn').onclick = () => { const S = G.input.settings; S.rumble = !S.rumble; G.input.saveSettings(); syncPadButtons(); if (S.rumble) G.input.rumble(0.4, 0.4, 200); };
$('#actionBtn').onclick = () => { G.action.setEnabled(!G.action.enabled); syncPadButtons(); };
// corner buttons drop the focus, or Enter would press them again
$('#menuBtn').onclick = () => { $('#menuBtn').blur(); if ($('#menu').hidden) openMenu(); else closeMenu(); };
$('#journalBtn').onclick = () => { $('#journalBtn').blur(); if (G.dialog?.journal) closeDialog(); else openJournal(); };
$('#guideBtn').onclick = () => { G.guide.setHidden(!G.guide.hidden); $('#guideBtn').textContent = `First-day guide: ${G.guide.hidden ? 'hidden' : 'shown'}`; };
$('#resume').onclick = closeMenu;
$('#newGame').onclick = () => {
  const b = $('#newGame');
  if (b.dataset.armed) { delete b.dataset.armed; b.textContent = 'New game'; newGame(); return; }
  b.dataset.armed = '1'; b.textContent = 'Press again to erase progress';
  setTimeout(() => { if (b.dataset.armed) { delete b.dataset.armed; b.textContent = 'New game'; } }, 4000);
};
$('#fullscreen').onclick = toggleFullscreen;
document.querySelectorAll('[data-jump]').forEach((b) => (b.onclick = () => jumpTo(+b.dataset.jump)));
$('#restart').onclick = newGame;
document.querySelectorAll('[data-speed]').forEach((b) => (b.onclick = () => { G.speed = +b.dataset.speed; document.querySelectorAll('[data-speed]').forEach((x) => x.classList.toggle('on', x === b)); }));
document.querySelectorAll('[data-quality]').forEach((b) => (b.onclick = () => setQuality(b.dataset.quality, 'player')));
$('#mute').onclick = () => { G.sound.setMuted(!G.sound.muted); $('#mute').textContent = G.sound.muted ? 'Sound: off' : 'Sound: on'; };
$('#actBtn').onclick = () => { if (G.paused || G.ended || G.dialog || G.fadeTo || G.action.busy) return; const it = findInteractable(); it?.act(); };
for (const [ev, on] of [['pointerdown', true], ['pointerup', false], ['pointercancel', false], ['pointerleave', false]]) $('#actBtn').addEventListener(ev, () => { G.input.touchHold = on; });
$('#runBtn').onclick = () => { G.input.runToggle = !G.input.runToggle; $('#runBtn').classList.toggle('on', G.input.runToggle); };
addEventListener('visibilitychange', () => { if (document.hidden) save(); });
addEventListener('pagehide', save);

window.__api = { G, CHAINS, PARTS, load, reserve, lendWind, turnWinder, giveSpring, jumpTo, finale, startDay, sleepUntilMorning, openChat, findInteractable, save, newGame, THREE };

build().then(() => {
  let q = null, by = null; try { q = localStorage.getItem('lhd-quality'); by = localStorage.getItem('lhd-quality-by'); } catch (e) { /* */ }
  const normal = isMobile ? 'balanced' : 'high';
  setQuality(params.get('quality') || q || normal);
  // older builds saved the default too, so an unsigned saved level only counts as a choice if it differs
  G.qualityBy = params.get('quality') || (params.has('debug') && !params.has('autoq')) ? 'url' : by || (q && q !== normal ? 'player' : null);
  syncPadButtons();
  $('#mute').textContent = G.sound.muted ? 'Sound: off' : 'Sound: on';
  $('#loading').remove();
  $('#buildInfo').textContent = `Build ${BUILD} · ${navigator.getGamepads?.()?.some((g) => g) ? 'controller detected' : 'connect an Xbox controller any time'}`;
  if (!params.has('day') && !params.has('h') && !params.has('nomenu')) openMenu(); else G.started = true;
  window.__done = true;
  requestAnimationFrame((t) => { last = t; tick(t); });
}).catch((e) => { $('#loading p').textContent = 'Error: ' + e.message; console.error(e); });
