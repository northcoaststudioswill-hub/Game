import * as THREE from 'three';
import { Sim, DT, ARENA } from './sim.js';
import { GLINT, ENEMIES, MASTERS, TECHS, LESSONS, MUTATIONS, FLOORS, DIFFS, ENDINGS, BLADES, DEEP, SCHOOL } from './data.js';
import { rooms, enterRoom, DOORS, TRAITS, offers, claim, seat, resolve } from './run.js';
import { Wide, WGL } from './wide.js'; // the longer climb: wide*.js
import { isRival } from './widerivals.js';
import { WBLADES } from './widedata.js';
import { ease, widen, bond, terms, heard, hunt, guestLines, beaten } from './run.js';
import { About } from './firstshore.js'; // marks, and a list of where to go, on the shore
import { First, reading } from './firstplay.js'; // the lesson, help, one voice
import { G, FX, ink, part, V, C, clamp, lerp, damp, TAU } from './gfx.js';
import { Squid, RIGS, echoRig, INKCOL, Fist } from './rigs.js';
import { World, PAL, warmed as inFront } from './world.js';
import { Stage, HUSH } from './scenes.js';
import * as D from './deeds.js';
import * as A from './audio.js';
import * as I from './input.js';
import { Shore } from './shore.js';
import { homes } from './shoretalk.js';
import { Frame, DIR } from './frame.js';
import { batch, unbatch, install, gather } from './batch.js';
import { see, seeFight } from './see.js';
import { Pace } from './pace.js';
import { Wet, thrift } from './slime.js';
import { Unfold } from './unfold.js';
import { Payoff } from './payoff.js';
import * as B from './babble.js';
import { dress } from './grow.js';
import * as O from './options.js';
import * as X from './access.js';
import * as Pf from './padfeel.js';
import { mendRun, mendLedger } from './save.js';
import { warm } from './warm.js';
import * as Grow from './growth.js';
import { Home } from './homecoming.js';
import { GLYPH } from './wants.js';
import { Depths, GLY } from './depths.js';
import { Coast } from './coast.js'; // the other way out of the shore: road.js, roadsim.js and the rest
import { tune } from './roadscore.js';
import { off as offLand } from './roadsim.js';
import { name as roadName } from './road.js';
import { isCoast } from './roaddata.js';
import { thrownHat } from './deeprigs.js'; // tides, special rooms, people who come back, and under the bottom step
import * as Fg from './forge.js';
import * as FF from './forgefx.js';
import * as WF from './widefx.js'; // what each sword leaves in the air
import { Hits } from './hitplay.js'; // blows, and what they do to people: hit*.js
import * as GU from './growui.js';
import { wear, dressed } from './growths.js';
import * as Keep from './keepsakes.js';
import { Ringside } from './ringside.js'; // the ring on the shore, trials, replays, pictures
import { Kid } from './kidplay.js'; // the student
import { NOSTEP } from './taletalk.js';
import { Story } from './taleplay.js'; // the shape of the whole, and what is worth doing now
import { Menu } from './menu.js'; // every full screen that is not the game: DESIGN.md, "Menus"
import { Front } from './menufront.js'; // the title, setting out, saves, the first minute, credits
import { OPENING } from './data.js';
import { larder as larderOf } from './menularder.js'; // everybody you have met: menularder*.js
import { bout } from './menubout.js';
import { PadUI } from './menupad.js'; // a pad: its page, being shown what is where, and what happens when it goes away
import { Sets } from './menusets.js'; // options, how to play, the yard, marks, records, the cards in a hunt: menuopts, menuhow, menuyard, menumarks, menurecords, menucards
import { Last } from './menulast.js';
import { Held } from './menuheld.js'; // stopping, yourself, the stair, the shore's menu, falling, results, endings
import { Ship } from './ship.js'; // the title, saves, marks, credits. What it keeps is made before any of this: shipshell.js
import { Upper, CAM } from './upperplay.js'; // above the chair
import { Passing } from './paceplay.js'; // people passing through, and what is said on the way: pace*.js
import { Live } from './liveplay.js'; // weather, hours, what is hidden, evenings, the light: live*.js
import { PellPlay } from './pellplay.js'; // being Pell: another game, from the other side
const $ = (id) => document.getElementById(id),
  shell = window.__ship,
  store = shell.saves.store;
const sv = store.get(),
  opt = O.clean(sv.opt),
  still = () => O.still(opt);
const pace = new Pace(1.5, devicePixelRatio || 1);
const canvas = $('c'),
  R = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: true, powerPreference: 'high-performance' });
// this life of the game is over (shipshell.js). sound: only stop the noise
let gone = false;
shell.bye.push((sound) => (A.bye(), sound || ((gone = true), R.dispose(), R.forceContextLoss())));
R.outputColorSpace = THREE.LinearSRGBColorSpace;
R.toneMapping = THREE.NoToneMapping;
// asking whether a shader compiled makes the page wait until it has. The tests ask; players do not have to
R.debug.checkShaderErrors = !!navigator.webdriver && !window.__asPlayed;
const scene = new THREE.Scene(),
  cam = new THREE.PerspectiveCamera(36, 1, 0.5, 120),
  world = new World(scene),
  fx = new FX(scene);
install(R, scene);
let you = new Squid(scene),
  rigs = new Map(),
  echoes = new Map(),
  sim = new Sim({}),
  run = null,
  mode = 'title',
  panel = null,
  panelT = 0,
  clock = 0,
  slow = 1,
  slowT = 0,
  shake = 0,
  kick = V(),
  focus = V(0, 0, 0),
  cine = null,
  tut = null,
  hudT = 0,
  shotM = [],
  ringM = new Map(),
  zoneM = new Map(),
  afterM = new Map(),
  lampM = new Map(),
  crowns = new Map(),
  paused = false,
  flashA = 0;
const uncrown = (c) => (unbatch(c.userData.b), scene.remove(c));
const crownMat = ink(0xffc400, { shade: 0xc24a2a, gloss: 0.9 }),
  lampMat = ink(0xffc93d, { glow: 1, rim: 0xffffff }),
  lampCap = ink(0xc21d3a);
const S = {
  get p() {
    return sim.p;
  },
};
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let gazeX = 0,
  arr = 0; // seconds left of the look around on entering a room
addEventListener('pointermove', (e) => (gazeX = (e.clientX / innerWidth) * 2 - 1));
const stage = new Stage({
  scene,
  world,
  fx,
  calm,
  play: (k, o) => A.play(k, o),
  cut: () => (cine = { k: 'scene' }),
  you: () => you,
  portrait: () => cam.aspect < 0.8,
  aspect: () => cam.aspect,
  gaze: () => gazeX,
});
const tale = new B.Teller();
const pay = new Payoff({
  scene,
  cam,
  fx,
  world,
  A,
  canvas,
  you: () => you,
  rig: (e) => rigs.get(e.id),
  sim: () => sim,
  tut: () => tut,
  still,
  flash: () => opt.flash,
  slow: (v, t) => ((slow = v), (slowT = t)),
  proj: (x, y, z) => proj(x, y, z),
  float: (...a) => float(...a),
});
// what you leave on the floor, on them and on the glass (slime.js)
const wet = new Wet({
  scene,
  you: () => you,
  rig: (e) => rigs.get(e.id),
  sim: () => sim,
  still,
  ink: (k) => INKCOL[k] ?? 0xff3b2f,
});
// how it looks and sounds to cut, to be cut, to turn one aside and to go down
const hits = new Hits({
  scene,
  fx,
  cam,
  world,
  A,
  pay,
  you: () => you,
  sim: () => sim,
  rig: (e) => rigs.get(e.id),
  tut: () => tut,
  still,
  later: (f, ms) => later(f, ms),
  focus: () => focus,
  sh: (v) => sh(v),
  float: (...a) => float(...a),
  off: (x, z) => (fx.off ? !!fx.off(x, z) : Math.hypot(x / 11.6, z / 8.2) > 1),
  eye: () => Pf.hand.eye,
});
// the first two hours (firstplay.js). It is told: start, next, tick, stop, began, frame, rate, event, step, won
const first = new First({
  led: () => led(), setLed: (p) => setLed(p), opt: () => opt, sim: () => sim, run: () => run, tut: () => tut,
  mode: () => mode, panel: () => panel, proj: (...a) => proj(...a), fx, A, say: (s) => O.say(s), later: (f, ms) => later(f, ms),
  mine: () => !!run && !ring.on && !kid.busy && !pell.on && mode === 'fight', // a fight that is yours, and not a trial or a lesson of somebody else's. Pell has words of its own
}); // prettier-ignore
const timers = [];
const later = (f, ms) => timers.push({ t: clock + ms / 1000, f });
function runTimers() {
  for (let i = 0; i < timers.length; i++)
    if (timers[i].t <= clock) {
      const f = timers.splice(i--, 1)[0].f;
      f();
    }
}
function resize() {
  const w = innerWidth,
    h = innerHeight;
  R.setPixelRatio(pace.fixed ? pace.px : Math.min(devicePixelRatio || 1, pace.px));
  R.setSize(w, h, false);
  cam.aspect = w / h;
  cam.updateProjectionMatrix();
  G.uDot.value = Math.max(3, 4.2 * R.getPixelRatio());
  O.fit();
}
addEventListener('resize', resize);
// the machine can take the picture away: it is busy, or has been asleep. It usually gives it back, and three.js puts everything in it again
let glass = 0;
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  if (gone) return;
  if (mode === 'fight' && !paused && run) pause();
  clearTimeout(glass);
  glass = setTimeout(() => shell.page('glass'), 7000);
});
canvas.addEventListener('webglcontextrestored', () => {
  clearTimeout(glass);
  resize();
  drawn = 0; // a paused picture is only drawn once, and this one is blank
});

// ---------------------------------------------------------------- panels
function show(id, first) {
  if (self1 && id !== 'reward') tryOn(null);
  if (id !== 'talk') tale.stop();
  document.querySelectorAll('.panel').forEach((p) => p.classList.toggle('on', p.id === id));
  panel = id;
  drawn = 0; // a paused picture is only drawn once, and this may be another one
  panelT = performance.now();
  I.settle();
  document.body.dataset.panel = id || '';
  if (id) {
    const b =
      $(id).querySelector(first || (id === 'title' && front.last ? '#' + front.last : '[data-first]')) ||
      $(id).querySelector('button');
    if (b && I.device !== 'touch' && id !== 'menu')
      // menu.js puts you back where you were by itself
      setTimeout(() => {
        if (panel === id) b.focus({ preventScroll: true });
      }, 60);
  } else if (document.activeElement) document.activeElement.blur();
}
function navUI() {
  const P = panel && $(panel === 'menu' && !$('mn-ask').hidden ? 'mn-ask' : panel);
  if (!P || !(I.inp.nav || I.inp.ok)) return; // looking for every button on the page is not cheap
  const F = [...P.querySelectorAll('button,input,textarea,summary')].filter(
    (b) => b.offsetParent && !b.disabled && b.tabIndex >= 0,
  );
  if (!F.length) return;
  const a = document.activeElement,
    i = F.indexOf(a),
    n = I.inp.nav;
  if (n) {
    if (a && a.type === 'range' && (n === 'l' || n === 'r')) {
      n === 'r' ? a.stepUp() : a.stepDown();
      a.dispatchEvent(new Event('input'));
    } else {
      if (i < 0) F[0].focus();
      else {
        const r = a.getBoundingClientRect(),
          cx = r.x + r.width / 2,
          cy = r.y + r.height / 2;
        let b = null,
          bs = 1e9;
        for (const f of F) {
          if (f === a) continue;
          const q = f.getBoundingClientRect(),
            dx = q.x + q.width / 2 - cx,
            dy = q.y + q.height / 2 - cy,
            m = n === 'l' ? -dx : n === 'r' ? dx : n === 'u' ? -dy : dy,
            // how far apart they are across the way we are going: nothing, if they overlap
            o =
              n === 'l' || n === 'r'
                ? Math.max(0, q.top - r.bottom, r.top - q.bottom) * 4 + Math.abs(dy) * 1.6
                : Math.max(0, q.left - r.right, r.left - q.right) * 2 + Math.abs(dx) * 0.1;
          if (m < 6) continue;
          if ((n === 'r' && q.left - r.left < 6) || (n === 'l' && r.left - q.left < 6)) continue; // it is only wider, and under this one
          const s = m + o * 1.6;
          if (s < bs) {
            bs = s;
            b = f;
          }
        }
        if (b) {
          b.focus();
          A.play('ui');
        }
        // nothing to choose that way, but there may be more to read
        const sc = a.closest('.sheet,#mn-b');
        if (sc && (n === 'u' || n === 'd') && (!b || Math.abs(b.getBoundingClientRect().y - r.y) > innerHeight * 0.7))
          sc.scrollBy({ top: (n === 'u' ? -0.4 : 0.4) * innerHeight, behavior: still() ? 'auto' : 'smooth' });
      }
    }
  }
  if (I.inp.ok && panel !== 'cards' && a && ['BUTTON', 'SUMMARY'].includes(a.tagName) && F.includes(a) && !fresh())
    (menu.hand(), a.click());
}
// someone still mashing when a choice appears has not chosen anything
const fresh = () =>
  (['fuse', 'reward', 'doors', 'choice', 'meet', 'cards'].includes(panel) || (panel === 'menu' && menu.d && menu.d.hold)) &&
  performance.now() - panelT < 350;
addEventListener(
  'click',
  (e) => {
    if (e.isTrusted && (mode === 'wipe' || fresh())) {
      e.stopPropagation();
      e.preventDefault();
    }
  },
  true,
);
const tx = (el, s) => {
    el.textContent = s;
  },
  el = (t, c, s) => {
    const e = document.createElement(t);
    if (c) e.className = c;
    if (s != null) e.textContent = s;
    return e;
  };
let cardsDone = null,
  cardL = [],
  cardI = 0,
  cardW = null; // whose words are in the quotes
// one card, written out; what is in quotes is said by whoever said it
const readCard = () => tale.tell([{ el: $('card-p').children[cardI], who: cardW, text: cardL[cardI], all: false }], nod);
function cards(lines, done, title, who) {
  cardL = lines;
  cardW = who || null;
  cardI = 0;
  cardsDone = done;
  mode = 'cards';
  if (!opt.setStory) {
    // somebody who would rather not. What comes after it comes at once, though not before whoever asked for this has finished
    show(null);
    cardsDone = null;
    return void later(() => done && done(), 60);
  }
  tx($('card-t'), title || '');
  $('card-t').hidden = !title;
  $('card-p').replaceChildren(
    ...lines.map((l, i) => {
      const p = el('p', i ? '' : 'on', l);
      return p;
    }),
  );
  $('cards').classList.toggle('one', !!stage.on); // on a staged scene each line gets its own picture
  $('card-p').children[0].classList.add('now');
  show('cards');
  readCard();
}
function nextCard() {
  if (tale.busy) return tale.finish();
  A.play('ui');
  cardI++;
  if (cardI >= cardL.length) {
    const d = cardsDone;
    cardsDone = null;
    show(null);
    d && d();
  } else {
    [...$('card-p').children].forEach((q, j) => q.classList.toggle('now', j === cardI));
    $('card-p').children[cardI].classList.add('on');
    stage.beat(cardI);
    readCard();
  }
}
// what came of it, when there is another page straight afterwards to read it on: it goes on that one, and nothing stops. (Before a master, or
// anywhere there is no such page, it is a card as ever.) sure: there is one
function pass(lines, done, title, who, sure) {
  if (!run || run.road || run.upper || run.below || run.rush || !(sure || run.room + 1 < rooms(run)))
    return cards(lines, done, title, who);
  mode = 'reward'; // nobody is fighting, and there is nothing to press yet
  show(null);
  passing.carry(lines, title);
  if (who || (npc && npc.L[0])) nod(who, 9);
  later(() => mode === 'reward' && done(), 800);
}
let wiping = 0; // a newer change of scene replaces one still on its way
function wipe(f) {
  const id = ++wiping;
  const w = $('wipe');
  w.className = 'in';
  mode = 'wipe';
  first.air.clear('ban');
  first.end();
  later(() => {
    if (id !== wiping) return;
    f();
    w.className = 'out';
    later(() => {
      if (w.className === 'out') w.className = '';
    }, 420);
  }, 380);
}

// ---------------------------------------------------------------- what turns up when (unfold.js)
const unfold = new Unfold({
  get: () => led().pace,
  set: (pace) => setLed({ pace }),
  old: () => ({ taught: sv2().tutDone, hunts: Math.max(D.get(led().deeds, 'hunt'), (sv2().shore || {}).hunts || 0) }),
  about: () => ({
    floor: run ? run.floor : 0,
    room: run ? run.room : 0,
    fell: run ? run.fell || 0 : 0,
    hp: sim.p.hp / sim.p.max,
    muts: Object.keys(sim.p.mut).length,
    arts: sim.p.techs.length,
    ripe: !!(run && Fg.ripe(sim.p)),
    ended: Object.keys(sv2().ends || {}).length > 0,
    led: led(),
    tale: story.due(),
  }),
});
// ---------------------------------------------------------------- run
const newRun = () => ({
  v: 2,
  after: depths.after() ? 1 : 0,
  held0: heldUI.before(), // how things stood, so that at the end somebody can say what is new
  deeds: { hunt: 1, floor: 1 },
  seats: unfold.pace.homes ? seat(Math.random, led().m) : ['reed', ...seat(Math.random, led().m).slice(1)],
  firstW: unfold.pace.homes ? 0 : 1, // the first of all goes a little at a time (firsthand.js)
  terms: {},
  came: {},
  // it does not lie in wait for somebody it lives with
  hunt: story.settled ? { f: 9, n: 0, how: null, done: 1 } : hunt(Math.random, led().pell),
  met: [],
  door: 'hunt',
  pooled: 0,
  blade: led().blade,
  last: null,
  floor: 0,
  room: 0,
  deaths: 0,
  time: 0,
  eaten: [],
  spared: [],
  diff: opt.diff,
  p: null,
});
function snap() {
  const p = sim.p;
  run.p = {
    hp: Math.ceil(p.hp),
    max: p.max,
    meter: p.meter,
    meterMax: p.meterMax,
    tech: p.tech,
    techs: p.techs,
    mut: p.mut,
    lesson: p.lesson,
    saved: p.saved,
    blade: p.blade,
    whet: p.whet,
    ate: p.ate,
    arts: p.arts,
    curse: p.curse,
    fus: p.fus,
    fork: p.fork,
    fed: p.fed,
  };
  run.p.perk = p.perk;
  for (const k of ['bag', 'wcop', 'wend']) if (p[k]) run.p[k] = p[k];
  if (!run.below && !run.ring) store.set({ run });
}
const led = () => mendLedger(store.get().led),
  setLed = (p) => store.set({ led: { ...led(), ...p } });
function load() {
  sim = new Sim({ seed: (Math.random() * 1e9) | 0, diff: run.diff });
  if (!run.kidL && unfold.has('hitclash')) sim.hitduels = 1;
  ring.tape(sim);
  if (run.below) depths.load();
  if (run.p) Object.assign(sim.p, JSON.parse(JSON.stringify(run.p)));
  you.dispose();
  you = new Squid(scene);
  run.eaten.forEach((k) => you.mutate(k));
  dress(you, Object.keys(sim.p.mut));
  if (!run.p) {
    sim.p.blade = run.blade || 'drowned';
    if ((led().pell || {}).n >= 5) sim.p.whet = 1; // Pell sharpened it
  }
  you.setBlade(sim.p.blade);
  grow.arm(run, !run.p);
  wide.loaded(run, !run.p);
  kid.arm(run, !run.p);
  Fg.mend(sim.p);
  sim.p.old = GU.history();
  dressUp();
  wipeRigs();
}
function wipeRigs() {
  pay.clear();
  hits.clear();
  wet.clear();
  stage.stop();
  coast.wipe();
  wide.wipe();
  story.clear();
  upper.wipe();
  live.wipe();
  fx.off = null;
  depths.undress();
  kid.wipe();
  X.clear();
  endMeet();
  endBond();
  FF.wipe();
  WF.wipe();
  rigs.forEach((r) => r.dispose());
  rigs.clear();
  echoes.forEach((r) => r.dispose());
  echoes.clear();
  fx.clear();
  shotM.forEach((m) => scene.remove(m));
  shotM = [];
  ringM.clear();
  zoneM.clear();
  afterM.clear();
  lampM.forEach((m) => scene.remove(m));
  lampM.clear();
  crowns.forEach(uncrown);
  crowns.clear();
}
const F = () =>
  run.road
    ? { ...FLOORS[run.floor], id: tune(world.id) }
    : run.upper
      ? { ...FLOORS[4], ...upper.F() }
      : { ...FLOORS[run.floor], master: (run.seats || FLOORS.map((f) => f.master))[run.floor] };
// the room we are in decides what it looks like; the last one is the master's own
const place = () => world.set(F().id, run.room, run.room >= rooms(run) ? F().master : null, wide.under(sim));
let rushNext = false;
// which sword to take. The page is in menularderswords.js. then: what to do instead of setting out
function pickBlade(rush, then) {
  rushNext = rush;
  if (led().blades.length < 2 && !then) return go();
  menu.open('swords', {
    rush,
    then(k) {
      setLed({ blade: k });
      menu.shut(null);
      then ? then(k) : go();
    },
  });
}
const go = () => (rushNext ? beginRush() : begin());
function beginRush() {
  A.start();
  huntOver(store.get().run, 'left');
  run = newRun();
  run.rush = 1;
  grow.ready(run);
  run.room = rooms(run);
  run.picks = 2;
  store.set({ run: null });
  load();
  shore.began();
  wipeOr(() => {
    place();
    sim.clearField();
    reward();
  });
}
function begin() {
  A.start();
  huntOver(store.get().run, 'left');
  run = newRun();
  grow.ready(run);
  depths.began(run);
  coast.stair(run);
  live.began(run);
  kid.began(run);
  wide.began(run);
  passing.began(run);
  store.set({ run: null });
  load();
  shore.began();
  const gift = shore.takeGift(sim.p),
    way = grow.intro();
  if (way) later(() => run && banner(...way), 3000);
  if (gift) later(() => run && banner(gift.name, gift.desc.replace(' for the next hunt', '')), way ? 5800 : 3000);
  unfold.keep();
  if (sv2().tutDone) return wipeOr(floorIntro);
  wipe(() => {
    world.set('tide');
    sim.clearField();
    stage.start('opening');
    A.music('tide', 0);
    cards(OPENING, () => wipe(startTut));
  });
}
const sv2 = () => store.get();
function cont() {
  A.start();
  run = mendRun(store.get().run);
  if (!run) return begin();
  if (run.road) return (load(), wipeOr(() => coast.map()));
  run.seats = run.seats || FLOORS.map((f) => f.master);
  load();
  soften();
  wipeOr(floorIntro);
}
// ---------------------------------------------------------------- the shore (shore.js, shoretalk.js)
const shore = new Shore({
  scene,
  cam,
  fx,
  audio: A,
  input: I,
  store,
  led,
  setLed: (p) => setLed(p),
  opt,
  show,
  panel: () => panel,
  sim: () => sim,
  you: () => you,
  larder,
  tale,
  setDiff(k) {
    opt.diff = k;
    saveOpt();
    diffUI();
  },
  extra: (S) => (
    depths.build(S),
    ring.build(S),
    coast.build(S),
    kid.build(S),
    upper.build(S),
    live.build(S),
    passing.build(S),
    story.build(S),
    pell.build(S),
    heldUI.build(S)
  ),
  kidHere: () => kid.instead,
  kidName: (old) => (old ? kid.K.last(kid.k).name : kid.name),
  up(k, asked) {
    if (k === 'new' && !asked && depths.ask(() => shore.up(k, 1), shore.askBack)) return;
    if (k === 'new' && asked !== 2 && kid.ask(() => shore.up(k, 2), shore.askBack)) return;
    wipe(() => {
      leaveShore();
      covered = true;
      ({ new: begin, cont, rush: beginRush, road: beginRoad, short: beginShort })[k]();
      covered = false;
    });
  },
});
// ---------------------------------------------------------------- what lasts (growth.js, homecoming.js)
const grow = new Home({
  store,
  led,
  setLed: (p) => setLed(p),
  show,
  panel: () => panel,
  shore: () => shore,
  sim: () => sim,
  you: () => you,
  undress() {
    you.dispose();
    you = new Squid(scene);
    you.setBlade(sim.p.blade);
  },
  audio: A,
  fx,
  float: (...a) => float(...a),
  say: (s) => O.say(s),
  still,
  air: () => first.air,
  has: (k) => unfold.has(k),
  menu: () => menu,
});
shore.kept = grow;
shore.shows = (k) => wide.shows(k);
shore.slowly = () => lean();
// what depths.js may touch. It is told: ask, began, room, master, table, prize, met, won, clear, kneel, event, draw, build, shoreStep
const depths = new Depths({
  scene,
  cam,
  fx,
  stage,
  world,
  A,
  store,
  led,
  opt,
  rigs,
  show,
  cards,
  pass,
  wipe,
  banner,
  float,
  sh: (v) => sh(v),
  load,
  snap,
  wipeRigs,
  startRoom,
  leaveShore,
  setLed: (p) => setLed(p),
  later: (f, ms) => later(f, ms),
  shoreS: () => shore.S,
  shoreStir: () => (shore.S.stir = 1),
  has: (k) => unfold.has(k),
  over: (r, how) => huntOver(r, how),
  end: (a) => heldUI.end({ then: home1, ...a }),
  menu: () => menu,
  floorId: () => F().id,
  device: () => I.device,
  fighting: () => mode === 'fight',
  getMode: () => mode,
  mode: (m) => ((mode = m), hud()),
  cine: (c) => (cine = c),
  setRun: (r) => (run = r),
  endId: (k) => (endId = k),
  slow: (k, t) => ((slow = k), (slowT = t)),
  ask: askThem,
  npc: seatThem,
  intro: introduce,
  next: () => (run.room < rooms(run) ? (endMeet(), doors()) : wipe(startRoom)),
  bareHands: () => (you.sword.visible = you.sword2.visible = false),
  friend: (r, x, z, T, k = 'x', a = 0) =>
    friends.push({ r, T, o: { k, x, z, a, y: 0, st: 'idle', t: 0, spawnT: 0, flash: 0, d: MASTERS[k] || {}, r: 0.7 } }),
  get run() {
    return run;
  },
  get sim() {
    return sim;
  },
});
// ---------------------------------------------------------------- the ring (ringside.js). It is told: tape, build, event, next, tick, over, keys
let held = null; // the moments people were stopped in, so that standing about never changes a fight
const unhold = () => (held = held && held.forEach(([o, t]) => (o.t = t)));
const ring = new Ringside({
  scene, cam, canvas, R, V, A, fx, world, opt, led, show, later, banner, resize, wipe, home, leaveShore,
  setLed: (p) => setLed(p),
  went: (a) => heldUI.open(a),
  menu: () => menu,
  still,
  tale,
  panel: () => panel,
  proj: (...a) => proj(...a),
  sim: () => sim,
  run: () => run,
  say: (s) => O.say(s),
  device: () => I.device,
  slow: (k, t) => ((slow = k), (slowT = t)),
  lives: (k) => homes(shore.S, led()).includes(k),
  shoreDay: () => shore.S.day,
  shown: () => !!news, // something else is already new on the shore today
  shore: () => shore,
  dress: (s) => (depths.dress(s.T, s.goal), wide.dress(s)),
  rest: () => ((cine = null), sitDown()),
  setBlade: (k) => you.setBlade(k),
  wipeRigs,
  rig: (e) => rigs.get(e.id),
  event: (v) => onEvent(v),
  // for a moment, somebody else is you
  as(s, y, f) {
    const a = [sim, you];
    sim = s;
    you = y;
    f();
    [sim, you] = a;
  },
  settle: () => ((arr = 0), (camera.last = null), pay.done()),
  freeze: (v) => ((paused = v), A.hush(v)),
  // everybody where they are, a sixtieth later, with nothing making a noise
  sketch: () => ((sim.ev = []), draw(DT)),
  // somebody else's fight on this stage. like: the same body as before, so it need not be grown again
  stand(s, r, like) {
    unhold();
    wipeRigs();
    sim = s;
    run = r;
    acc = 0;
    fx.off = s.A.id ? (x, z) => offLand(s.A, x, z) > -0.2 : null;
    if (!like && s.pellrun) (you.dispose(), (you = pell.other(s)));
    else if (!like) {
      you.dispose();
      you = new Squid(scene);
      (r.eaten || []).forEach((k) => you.mutate(k));
      dress(you, Object.keys(s.p.mut));
      Object.keys(s.p.fus).forEach((k) => wear(you, k));
    }
    you.setBlade(s.p.blade);
    document.body.dataset.way = r.way || 'plain';
    lastH = progK = '';
  },
  go(m, stay) {
    mode = m;
    slow = 1;
    slowT = 0;
    if (!stay) show(null);
    if (m === 'fight') ((cine = null), (arr = 0), (paused = false));
    if (m === 'end') {
      const e = sim.enemies.find((q) => q.st === 'kneel');
      cine = e ? { k: 'kneel', e } : { k: 'rest' };
    }
    hud();
  },
  // puts what is going on to one side, and brings it back
  freezeFrame: () => (unhold(), { sim, run, mode, panel, cine, paused }),
  unhold,
  thaw(l) {
    ring.on = l.on || null;
    this.stand(l.sim, l.run);
    this.dress(l.sim);
    Object.assign(sim, { ev: [] });
    paused = l.paused;
    show(l.panel);
    mode = l.mode;
    cine = l.cine;
    hud();
  },
}); // prettier-ignore
// what coast.js needs that depths.js did not
const coast = new Coast(depths.c, {
  known: () => unfold.has('road'),
  calm,
  still,
  shore: () => shore,
  up: (k) => shore.up(k, 1),
  stop: () => stoppable() && pause(),
  panel: () => panel,
  tide: () => Math.min(depths.top(), depths.T.set || 0),
  path: (k) => glyph(k).firstChild.getAttribute('d'),
  quiet: () => (tale.stop(), endMeet(), depths.undress()),
  ripen: (...a) => ripen(...a),
  elder: (z) => elderly(z),
  // nobody brings a sword to be talked to
  disarm(z) {
    npc.L.forEach((n) => {
      const q = n.r.q || n.r;
      if (n.o.ez != null) n.o.ez += z;
      n.o.z += z;
      [q.sword, q.sword2, q.s2].forEach((s) => s && s.isObject3D && (s.visible = false));
    });
  },
  fused: (f) => GU.reveals(Fg.fuse(sim.p), f),
  endMeet: () => endMeet(),
  lit: (s) => ((fx.off = s.A.id ? (x, z) => offLand(s.A, x, z) > -0.2 : null), (s.p.old = GU.history())),
  unhurt: () => (run.unhurt = D.get(run.deeds, 'hurt')),
  pan: () => (arr = calm || run.fell ? 0 : ARR),
  finDone: () => pay.done(),
  say: (el, who, text) => tale.tell([{ el, who, text, wait: 0.25 }], nod),
  wear: (id) => dress(you, [id]),
  look: () => grow.look(),
});
// set out along the coast, with whatever you packed
function beginRoad() {
  A.start();
  huntOver(store.get().run, 'left');
  run = newRun();
  grow.ready(run);
  coast.began(run);
  live.began(run);
  store.set({ run: null });
  load();
  coast.loaded();
  shore.began();
  shore.takeGift(sim.p);
  wipeOr(() => coast.setOut());
}
// what upperplay.js needs that depths.js did not: the way on from the chair, and everything above it
const upper = new Upper(depths.c, {
  known: () => story.t.open.door != null || unfold.pace.open.upper != null,
  told: (id) => story.finale().done(id),
  still,
  shore: () => shore,
  depths: () => depths,
  kid: () => kid,
  look: () => grow.look(),
  up: (k) => shore.up(k, 1),
  panel: () => panel,
  home: () => home({ from: 'end', end: endId }),
  short: () => wipe(() => ((covered = true), beginShort(), (covered = false))),
  ending: (ate) => ending(ate),
  climb: (a, b) => climb(a, b),
  grow: () => growCards(),
  doors: () => doors(),
  tick: () => unfold.tick('rooms'),
  decide: (k, eat) => decide(k, eat),
  ripen: (...a) => ripen(...a),
  disarm: (z) => coast.x.disarm(z),
  fused: (f) => GU.reveals(Fg.fuse(sim.p), f),
  endMeet: () => endMeet(),
  lit: (s) => coast.x.lit(s),
  unhurt: () => (run.unhurt = D.get(run.deeds, 'hurt')),
  pan: () => (arr = calm || run.fell ? 0 : ARR),
  finDone: () => pay.done(),
  say: (el, who, text) => tale.tell([{ el, who, text, wait: 0.25 }], nod),
});
// by the back stairs, for somebody who has been to the top
function beginShort() {
  A.start();
  huntOver(store.get().run, 'left');
  run = newRun();
  grow.ready(run);
  upper.beganShort(run);
  live.began(run);
  store.set({ run: null });
  load();
  upper.loadedShort();
  shore.began();
  shore.takeGift(sim.p);
  wipeOr(() => upper.setOutShort());
}
// the student (kid.js, kidplay.js). It is told: began, arm, event, tick, draw, wipe, back, tell, landed, arrived, chose, kneel, beaten
const kid = new Kid({
  scene,
  cam,
  fx,
  stage,
  world,
  A,
  B,
  store,
  led,
  rigs,
  pay,
  tale,
  show,
  cards,
  wipe,
  banner,
  float,
  proj,
  load,
  home,
  newRun,
  leaveShore,
  room: () => !news,
  ask: askThem,
  intro: introduce,
  sh: (v) => sh(v),
  setLed: (p) => setLed(p),
  later: (f, ms) => later(f, ms),
  shore: () => shore,
  sim: () => sim,
  you: () => you,
  panel: () => panel,
  input: () => I.inp,
  device: () => I.device,
  label: () => I.LABEL[I.device],
  worn: () => ((grow.g && grow.g.worn) || []).length,
  fighting: () => mode === 'fight',
  getMode: () => mode,
  getCine: () => cine,
  mode: (m) => ((mode = m), hud()),
  cine: (q) => (cine = q),
  setRun: (r) => (run = r),
  slow: (k, t) => ((slow = k), (slowT = t)),
  get run() {
    return run;
  },
});
const wide = new Wide({
  scene, cam, fx, world, A, led, opt, still, float, cards: pass, banner, snap,
  you: () => you,
  rig: (e) => rigs.get(e.id),
  sh: (v) => sh(v),
  setLed: (p) => setLed(p),
  has: (k) => unfold.has(k),
  later: (f, ms) => later(f, ms),
  floorId: () => F().id,
  fighting: () => mode === 'fight',
  mode: (m) => ((mode = m), hud()),
  cine: (q) => (cine = q),
  getCine: () => cine,
  ask: askThem,
  npc: seatThem,
  prop: (g, id) => npc && errandProps(npc, g, id),
  endMeet: () => endMeet(),
  next: () => (run.room < rooms(run) ? (endMeet(), doors()) : wipe(startRoom)),
  fused: (L, then) => GU.reveals(L, then),
  wear: (ids) => (dress(you, ids), Fg.fuse(sim.p).forEach((f) => wear(you, f.id, true))),
  setBlade(k) {
    sim.p.blade = k;
    you.setBlade(k);
    Fg.arm(sim.p, led().mast);
  },
  // a sword nobody was carrying
  found(k, then) {
    setLed({ blades: [...led().blades, k] });
    A.sting('chain2');
    wipe(() => {
      endMeet();
      wipeRigs();
      stage.start('found', { k });
      cards([BLADES[k].desc], () => (stage.stop(), (cine = null), sim.clearField(), place(), then()), BLADES[k].name);
    });
  },
  get run() {
    return run;
  },
  get sim() {
    return sim;
  },
}); // prettier-ignore
// the story (tale.js, taleplay.js). It is told: due, page, build, hint, heard, room, pause, step, arrived, before, wear, larder
const story = new Story({
  scene, stage, A, store, led, opt, ring, show, cards, wipe, banner, home,
  setLed: (p) => setLed(p),
  later: (f, ms) => later(f, ms),
  has: (k) => unfold.has(k),
  homes: () => unfold.pace.homes,
  shore: () => shore,
  grow: () => grow,
  sim: () => sim,
  you: () => you,
  get run() {
    return run;
  },
}); // prettier-ignore
// the weather, and everything that lives somewhere (live*.js)
const live = new Live({
  scene, cam, fx, world, A, led, opt, store, still, show, float, banner, cards, wipe, tale, story, ring,
  has: (k) => unfold.has(k),
  homes: () => unfold.pace.homes,
  panel: () => panel,
  input: () => I.inp,
  mode: (m) => ((mode = m), hud()),
  cine: (q) => (cine = q),
  ask: askThem,
  npc: seatThem,
  endMeet: () => endMeet(),
  place,
  later: (f, ms) => later(f, ms),
  setLed: (p) => setLed(p),
  fighting: () => mode === 'fight',
  sim: () => sim,
  you: () => you,
  shore: () => shore,
  get run() {
    return run;
  },
}); // prettier-ignore
shore.sky = (L, S) => live.light(L, S);
const passing = new Passing({
  scene, led, banner, show, rooms, A,
  setLed: (p) => setLed(p),
  has: (k) => unfold.has(k),
  homes: () => unfold.pace.homes,
  mode: (m) => ((mode = m), hud()),
  cine: (q) => (cine = q),
  on: () => ((cine = null), endIntro()),
  friend: (r, o, T) => friends.push({ r, o, T }),
  halt: () => coast.hs.splice(0).forEach((h) => h.r.dispose()),
  say: (s) => O.say(s),
  get run() {
    return run;
  },
  get sim() {
    return sim;
  },
}); // prettier-ignore
shore.air0 = (S) => live.side.air(S);
shore.asks = (k) => live.side.asks(k);
shore.story = story;
// being Pell (pell*.js). It is told: build, event, step, hud, dots, word, floor, again, back, chose, skip, shut, home0, sheet, titled
const pell = new PellPlay({
  scene, cam, fx, world, stage, A, opt, led, show, cards, wipe, banner, float, home, leaveShore, wipeRigs, focus,
  has: (k) => unfold.has(k),
  setLed: (p) => setLed(p),
  setRun: (r) => (run = r),
  // from here on this is the fight, and this is who you are
  take(s, y, r) {
    ring.tape(s);
    sim = s;
    run = r;
    if (y) (you.dispose(), (you = y));
    s.assist = opt.parry;
    first.end();
    first.air.clear();
    lastH = progK = '';
  },
  sim: () => sim,
  watching: () => !!ring.on,
  seeAgain: () => seeAgain(),
  sh: (v) => sh(v),
  later: (f, ms) => later(f, ms),
  mode: (m) => ((mode = m), hud()),
  getMode: () => mode,
  cine: (q) => (cine = q),
  getCine: () => cine,
  sit: () => sitDown(),
  held: () => heldUI,
  menu: () => menu,
  panel: () => panel,
  say: (s) => O.say(s),
  tell: (el, who, text) => tale.tell([{ el, who, text, wait: 0.25 }], nod),
  ask: askThem,
  npc: seatThem,
  endMeet: () => endMeet(),
  intro: introduce,
  climb: (a, b) => climb(a, b),
  under: (s) => wide.under(s),
  lit: (s) => coast.x.lit(s),
  seat: (e) => coast.seat(e),
  dress: (s) => (depths.dress(s.T, s.goal), wide.dress(s)),
  pan: () => ((arr = calm || run.fell ? 0 : ARR), (cine = null), (paused = false)),
  freeze: (v) => ((paused = v), A.hush(v)),
  device: () => I.device,
  label: () => I.LABEL[I.device],
  rumble: (...a) => I.rumble(...a),
  slow: (k, t) => ((slow = k), (slowT = t)),
  from: (x) => A.from(x),
  nudge: (a, k) => kick.set(Math.sin(a), 0, Math.cos(a)).multiplyScalar(k),
  ouch: () => (flashA = 0.5 * opt.flash),
  rigKick: (e, k) => rigs.has(e.id) && rigs.get(e.id).kick(k),
  ring: (v) => ring.event(v),
  jolt: (v) => jolt(v),
  pay: (v) => pay.event(v),
  payDone: () => pay.done(),
  dab: () => {},
  clearMarks: () => fx.marks.forEach((m) => (m.userData.kill = 1)),
}); // prettier-ignore
shore.about = new About({ shore: () => shore, show, A, menu: () => menu });
tale.finale = () => story.finale(); // for whoever makes the last ending. See DESIGN.md
// the front of the game (ship.js). It is told: title, over, event, home, tick, back
const ship = new Ship({
  store,
  led,
  show,
  A,
  still,
  glyph,
  screen: (...a) => menu.open(...a),
  setLed: (p) => setLed(p),
  wipe: (f) => wipe(f),
  panel: () => panel,
  run: () => run,
  say: (s) => O.say(s),
  has: (k) => unfold.has(k),
  air: () => first.air,
  // not over anybody's shoulder: a fight, or something being said
  busy: () => (mode === 'fight' && sim.enemies.some((e) => sim.alive(e))) || ['wipe', 'intro', 'climb'].includes(mode) || !!tut,
});
let covered = false; // the screen is already hidden, so a scene change need not hide it again
const wipeOr = (f) => (covered ? f() : wipe(f));
// Home is the shore, once you have been taught the first cut. o: { from, end, rush }
let news = null; // what has just turned up on the shore, if anything
function home(o = {}) {
  if (run && o.from === 'left') first.left(facing(), run.fell);
  const r = o.from === 'ring' ? {} : run || (!sv2().run ? {} : sv2().run.home ? {} : mendRun(sv2().run)) || {}; // a hunt nobody came home from
  if (!sv2().tutDone) return toTitle();
  paused = false;
  tut = null;
  wipe(() => {
    run = null;
    cine = null;
    wipeRigs();
    sim = new Sim({});
    sim.clearField();
    sim.p.blade = led().blade;
    you.dispose();
    you = new Squid(scene);
    news = ['new', 'ring', 'lesson'].includes(o.from)
      ? null
      : (unfold.tick('homes'),
        kid.due(r) && !['night', 'door', 'after', 'after2'].includes(story.due()) ? null : unfold.at('home')); // but not from the end of the story; // the first student has waited long enough to have the shore to itself
    // you come home wearing whoever you ate, or whatever you have chosen
    const back = grow.back(r, o),
      plain = o.from === 'new' || o.from === 'ring';
    if (o.from !== 'ring') {
      const had = kid.k.st;
      kid.back(r, o);
      if (had !== 'asking' && kid.k.st === 'asking') news = 'kid';
      kid.tell(back);
    }
    kid.tidy();
    if (!plain) dress(you, Object.keys((r.p && r.p.mut) || {}));
    you.setBlade(sim.p.blade);
    grow.dress(!plain && o.from !== 'lesson' ? r.eaten || [] : null);
    if (!plain && r.p) sim.p.fus = { ...r.p.fus };
    dressUp();
    const land = () => {
      stage.stop();
      world.set('tide');
      world.g.visible = false;
      mode = 'shore';
      pace.moved();
      show(null);
      shore.enter({ from: o.from, end: o.end, rush: r.rush, deaths: r.deaths, floor: r.floor, student: r.student });
      if (o.yard) [sim.p.x, sim.p.z, sim.p.a] = o.yard;
      else if (o.from === 'ring' && !o.tale) ring.landed(shore);
      if (o.from === 'lesson') kid.landed();
      if (back) grow.arrived(back);
      kid.arrived();
      story.arrived(o);
      ship.home(news === 'marks');
      A.music(story.tune(), 0);
      o.then && o.then();
    };
    // how it went, then a page of the story if there is one, then the shore
    const on = () => (plain || o.from === 'lesson' ? o.from === 'new' && story.missed(land) : story.page(news, land)) || land();
    if (back && heldUI.results(r, back, () => wipe(on))) ((back.seen = 1), stage.stop(), (mode = 'end'));
    else on();
  });
}
function leaveShore() {
  shore.exit();
  if (world.g) world.g.visible = true;
}
let endId = null;
function floorIntro() {
  if (pell.on) return pell.floor();
  if (run.road) return coast.arrived();
  if (run.upper || run.chair) return upper.arrived();
  cine = null;
  place();
  wipeRigs();
  if (run.room === 0 && run.floor < 4) {
    banner(F().name, `Floor ${run.floor + 1} of ${upper.open() ? 8 : 5}`);
    A.music(F().id, 0);
    A.sting('floor');
    run.door = 'hunt';
    run.pooled = 0;
    run.metNow = 0;
  }
  startRoom();
}
function startRoom() {
  soften();
  heldUI.room(run);
  first.began(sim);
  live.room();
  if (run.below) return depths.level();
  if (run.road) return coast.level();
  if (run.upper) return upper.level();
  cine = null;
  if (!run.fell) (unfold.tick('rooms'), run.rush || unfold.at('room'));
  run.shy = unfold.shy('pell', 'early', 'pacefolk');
  run.pacedry = unfold.quiet ? 1 : 0;
  passing.late();
  wide.step(run);
  wipeRigs();
  snap();
  story.room();
  if (run.room < rooms(run)) {
    if (!enterable()) place();
    if (run.door === 'pool') return poolRoom();
    if (run.door === 'stranger') return meet();
    if (wide.door()) return;
    const d = depths.room();
    if (d === true) return;
    if (!d) enterRoom(sim, run, Math.random, Grow.waves);
    if (run.firstW && !run.floor && !run.room && sim.enemies[0]) sim.enemies[0].cool += 1.8; // a moment to see where you are
    place(); // now that it is known what sort of ground it has
    fx.off = sim.A.id ? (x, z) => offLand(sim.A, x, z) > -0.2 : null;
    wide.entered(sim);
    mode = 'fight';
    show(null);
    arr = calm || run.fell ? 0 : ARR;
    A.music(F().id, 1);
  } else (masterIntro(), place());
  hud();
}
// is the next thing a fight, on ground of its own? Then the place is made after it
const enterable = () =>
  !['pool', 'stranger', 'feast'].includes(run.door) && !run.door.startsWith('e_') && !(run.door === 'stake' && !run.stake);
let npc = null;
// whoever is speaking moves with every syllable
function nod(who, k) {
  const r = cine && cine.e && rigs.get(cine.e.id),
    q = npc && npc.L[0] ? npc.L[0].r : r;
  if (q && q.kick) q.kick(0.9 * k);
}
// several lines, one after another, in the paragraphs of a panel. all: they are speech from end to end
const other = (who, text, i) =>
  (who === 'thread' && i % 2) || (who === 'puppet' && /dear|higher|up here/i.test(text)) ? who + '2' : who;
const speech = (box, L, who, all = true, wait = 0.3) =>
  tale.tell(
    L.map((text, i) => ({ el: box.children[i], who: other(who, text, i), text, all, wait: i ? 0.32 : wait, hide: 1 })),
    nod,
  );
function meet() {
  const q = depths.who(run.meet);
  run.met = run.met || [];
  D.add(run.deeds, 'met_' + q.id);
  if (!run.met.includes(q.id)) run.met.push(q.id);
  run.metNow = 1;
  run.meet = null;
  sim.clearField();
  const p = sim.p;
  p.x = -1.6;
  p.z = 1.2;
  p.a = Math.PI / 2 - 0.5;
  seatThem(
    !q.k || q.k === 'elder'
      ? []
      : [
          {
            k: q.k,
            x: q.k === 'hand' ? 2.2 : 1.5,
            z: q.k === 'hand' ? 0 : 0.7,
            a: -Math.PI / 2 + (q.k === 'hand' || q.k === 'seller' ? 1.05 : 0.7),
          },
          ...(q.id === 'argument' ? [{ k: q.k, x: 4.2, z: 0.2, a: (q.n || 1) === 2 ? Math.PI * 0.85 : -Math.PI / 2 + 0.2 }] : []),
          ...(q.id === 'student' && q.n === 2 && /Four/.test(q.name)
            ? [1, 2, 3].map((i) => ({ k: q.k, x: 2.2 + i * 1.3, z: 0.6 - i * 0.7, a: -0.9 - i * 0.2 }))
            : []),
        ],
    q,
  );
  if (q.k === 'elder') elderly();
  else if (q.id === 'student' && !q.k) depths.ground(q.text[0].includes('bowl'));
  else if (!q.k) {
    const s = new Squid(scene, {});
    npc.L.push({
      r: {
        update() {},
        dispose() {
          s.dispose();
        },
      },
      o: {},
    });
    s.g.visible = false;
    s.w.children.forEach((c) => {
      c.visible = c === s.sword;
    });
    s.sword.position.set(1.4, 1.45, 0.6);
    s.sword.rotation.set(Math.PI, 0.6, 0.12);
    s.w.visible = true;
  }
  cine = { k: 'kneel', e: { x: 1.4, z: 0.6, k: 'npc' } };
  mode = 'choice';
  hud();
  A.music(F().id, 0);
  askThem(q.name, q.text, q.opts, (o) => {
    A.play('ok');
    const ex = resolve(sim, run, o.fx, Math.random);
    depths.met(q, o);
    wide.spoke(run);
    if (o.fx === 'eatstudent') {
      A.play('bite');
      fx.burst(1.5, 1, 0.7, 34, 0, TAU, 6, INKCOL.skit, { up: 6, s: 0.15, T: 1, spl: 1 });
      npc.L.forEach((n) => n.r.vis(false));
    }
    pass(
      [o.then, ex].filter(Boolean),
      () =>
        wide.finds(() =>
          GU.reveals(Fg.fuse(sim.p), () => {
            run.room++;
            run.door = 'hunt';
            run.fell = 0;
            run.room < rooms(run) ? (endMeet(), doors()) : wipe(startRoom);
          }),
        ),
      q.name,
    );
  });
}
// somebody your own shape, much bigger, facing the other way
function elderly(z = 0) {
  const r = new Squid(scene, {
    size: 1.5,
    c: { skin: 0xf3e6d2, deep: 0x9c7fb0, tip: 0xff2f4e, eye: 0xff2f4e, cloth: 0x1c0a26 },
    rim: 0xffffff,
  });
  npc.L.push({ r, o: { x: 1.6, z: 0.2 + z, a: Math.PI * 0.8, st: 'free', t: 0 } });
}
// somebody says something, and you answer
function askThem(name, text, opts, f) {
  tx($('mt-n'), name);
  $('mt-t').replaceChildren(...text.map((l) => el('p', '', l)));
  $('mt-o').replaceChildren(
    ...opts.map((o, i) => {
      const b = el('button', 'opt');
      if (!i) b.dataset.first = 1;
      b.append(el('b', '', o.t), el('span', '', o.d));
      b.onclick = () => panel === 'meet' && f(o);
      return b;
    }),
  );
  show('meet');
  speech($('mt-t'), text, (npc && npc.L[0] && npc.L[0].o.k) || 'nobody', false); // whoever is sitting there
}
// people who are here to be talked to
function seatThem(L, q) {
  endMeet();
  npc = {
    q,
    L: L.map((p) => ({
      r: RIGS[p.k](scene),
      o: { y: 0, st: 'idle', t: 0, spawnT: 0, flash: 0, d: ENEMIES[p.k] || {}, r: 0.7, ...p },
    })),
  };
}
// what is standing about beside whoever you are talking to
function errandProps(n, g, id) {
  void id;
  scene.add(g);
  n.L.push({ r: { update() {}, dispose: () => scene.remove(g) }, o: {} });
}
function endMeet() {
  depths.tidy();
  if (npc) {
    npc.L.forEach((n) => n.r.dispose());
    npc = null;
  }
}
function poolRoom() {
  sim.clearField();
  sim.p.x = -1;
  cine = { k: 'beach' };
  run.pooled = 1;
  A.music(F().id, 0);
  claim(sim, 'pool');
  if (coast.lodging()) sim.heal(999);
  hud();
  pass(
    passing.pool() || coast.pool() || depths.pool(),
    () =>
      ripen(true, () => {
        run.room++;
        run.door = 'hunt';
        run.room < rooms(run) ? doors() : wipe(startRoom);
      }),
    coast.lodging() ? 'A room to let' : 'A quiet pool',
  );
}
const GL = {
  ...GLY,
  ...WGL,
  hunt: 'M8 34q8-18 16 0t16 0M8 22q8-18 16 0t16 0',
  elite: 'M24 5l5 13 14 1-11 9 4 14-12-8-12 8 4-14L5 19l14-1z',
  whet: 'M8 40L36 6l5 5L14 42zM30 38h12',
  shell: 'M24 42C6 42 6 14 24 6c18 8 18 36 0 36zM24 6v36M14 14l6 26M34 14l-6 26',
  stranger: 'M24 8a7 7 0 1 0 1 0M10 42q2-18 14-18t14 18zM36 8q6 0 6 5t-5 5',
  pool: 'M6 26q9-8 18 0t18 0M10 36q7-6 14 0t14 0M24 6q8 10 0 13-8-3 0-13',
};
const sitDown = () => cine || (cine = { k: 'rest' });
function doors() {
  mode = 'reward';
  sitDown();
  run.first = unfold.at('door');
  run.pacenew = passing.unseen(run);
  run.shy = unfold.shy('elite', 'whet', 'shell', 'pool', 'stranger', 'special');
  const o = run.upper ? upper.offers() : offers(Math.random, run);
  if (o.length < 2) {
    // only one way on is not a question
    run.door = o[0];
    run.sealed = run.fell = 0;
    sim.mercy = 1;
    snap();
    return wipe(startRoom);
  }
  $('dr').replaceChildren(
    ...o.map((k, i) => {
      const sh = depths.door(k, i),
        way = sh || coast.door(k) || DOORS[k],
        b = el('button', 'pick door ' + (sh ? 'shut' : k));
      if (!i) b.dataset.first = 1;
      b.dataset.k = sh ? 'shut' : k;
      b.append(glyph(sh ? 'shut' : k), el('b', '', way.name), el('em', '', way.gives), el('span', '', way.desc));
      b.onclick = () => {
        if (panel !== 'doors') return;
        A.play('ok');
        run.door = k;
        D.add(run.deeds, 'door_' + k);
        run.sealed = sh ? 1 : 0;
        run.fell = 0;
        sim.mercy = 1;
        snap();
        wipe(startRoom);
      };
      return b;
    }),
  );
  tx($('dr-t'), run.room === rooms(run) - 1 ? 'One more room, then the master' : 'Which way?');
  passing.tell('doors');
  show('doors');
}
function masterIntro() {
  if (passing.seat()) return;
  wide.owed('door');
  run.unhurt = D.get(run.deeds, 'hurt');
  const k = F().master,
    M = MASTERS[k],
    B = bond(run),
    e = run.after || run.wide ? depths.master(B) : sim.startMaster(k, run.floor, B);
  e.spawnT = 0;
  e.a = 0;
  sim.p.z = 4.4;
  if (terms(run)) return offerTerms(e, terms(run));
  if (B && B.feed && !run.fed) {
    run.fed = 1;
    sim.heal(999);
  }
  A.music(k, 0);
  const L = story.heard(k, run.floor, depths.heard(heard(run, led().m)));
  introduce(e, M.name, M.epithet, (run.terms || {})[k] && L.length > 1 ? L.slice(1) : L); // the first of it was said over the bowl
}
function introduce(e, name, epithet, lines) {
  // whoever has just got up knows who this is, and has heard it
  // (along the coast, and under the step, a fall is counted for the whole way and not for the one room)
  if (run && run.fell && !run.road && !run.below && !pell.on && !kid.busy) return ((cine = { k: 'master', t: 0, e }), endIntro());
  mode = 'intro';
  cine = { k: 'master', t: 0, e };
  A.play('gong');
  Pf.hum('arrive');
  tx($('mi-n'), name);
  $('mi-n').style.fontSize = /\S{12,}/.test(name) ? 'clamp(28px,4.3vw,60px)' : '';
  tx($('mi-e'), epithet);
  // somebody you have met before says one thing standing there, and the next as they come at you
  const m = (run && !pell.on && led().m[e.k]) || { ate: 0, spared: 0 };
  if (m.ate + m.spared) lines = passing.brief(lines);
  $('mi-l').replaceChildren(...lines.map((l) => el('p', '', l)));
  show('minfo');
  speech($('mi-l'), lines, e.k, true, 0.6);
}
// ---- people who know each other: terms before a fight, and guests in the middle of one
function offerTerms(e, T) {
  cine = { k: 'kneel', e };
  mode = 'choice';
  Object.assign(sim.p, { x: e.x - 2.6 - e.r, z: e.z + 0.6, a: Math.PI / 2 });
  e.a = -0.4;
  A.music(F().id, 0);
  tx($('mt-n'), e.d.name);
  $('mt-t').replaceChildren(...[heard(run, led().m)[0], ...T.text].map((l) => el('p', '', l)));
  $('mt-o').replaceChildren(
    ...T.opts.map((o, i) => {
      const b = el('button', 'opt');
      if (!i) b.dataset.first = 1;
      b.append(el('b', '', o.t), el('span', '', o.d));
      b.onclick = () => {
        if (panel !== 'meet') return;
        A.play('ok');
        run.terms = { ...(run.terms || {}), [e.k]: o.id };
        run.fed = 0;
        snap();
        wipeRigs();
        masterIntro();
      };
      return b;
    }),
  );
  show('meet');
  speech($('mt-t'), [heard(run, led().m)[0], ...T.text], e.k);
}
function guestIntro(e) {
  A.play('guest');
  const L = passing.words(run, e) || guestLines(run, e);
  if (passing.guest(e, L.intro)) return;
  mode = 'intro';
  cine = { k: 'master', t: 0, e };
  tx($('mi-n'), L.name || e.d.name);
  $('mi-n').style.fontSize = /\S{12,}/.test(L.name || e.d.name) ? 'clamp(28px,4.3vw,60px)' : '';
  tx($('mi-e'), L.epithet || e.d.epithet);
  const lines = passing.brief(depths.guest(L.intro)); // nobody who has only walked in keeps you standing about
  $('mi-l').replaceChildren(...lines.map((l) => el('p', '', l)));
  show('minfo');
  speech($('mi-l'), lines, e.k, true, 0.6);
}
let parting = null;
function guestLeft(e, how) {
  const L = passing.words(run, e) || guestLines(run, e),
    lines = L.left,
    M = beaten(run, e, how);
  if (M) setLed({ pell: M });
  if (L.end && e.hunter) sim.p.whet++;
  if (isRival(e.k)) wide.rival(e);
  parting = { lines, name: L.name || e.d.name, end: L.end, who: e.k, ask: L.ask, seat: passing.left(e) === 'seat' };
}
let fist = null;
const friends = [];
// everything that happens in a fight because of who somebody knows
function onBond(v) {
  const p = sim.p,
    e = v.e;
  switch (v.k) {
    case 'guest':
      return guestIntro(e);
    case 'left':
      A.play('left');
      fx.burst(e.x, 1, e.z, 20, 0, TAU, 7, INKCOL[e.k], { up: 5, s: 0.13 });
      return guestLeft(e, v.how);
    case 'cue':
      if (v.c === 'hands') {
        A.play('hands');
        banner('Spare hands', 'Cut one down and he sags', 1);
      }
      if (v.c === 'hand') {
        A.play('gong');
        banner('The Hand comes down', 'It will not mind who it lands on', 1);
      }
      if (v.c === 'walkon') {
        const r = RIGS.puppet(scene),
          o = {
            k: 'puppet',
            x: e.x - 2.2,
            z: e.z + 1,
            a: Math.PI / 2,
            y: 0,
            st: 'idle',
            t: 0,
            spawnT: 0,
            flash: 0,
            d: MASTERS.puppet,
          };
        friends.push({ r, o, T: 2.6 });
        banner('"Hello! I came back!"', 'Little Marrow', 1);
        fx.slash(e.x, 1.4, e.z, 1, 3, 2.6, 1, INKCOL.puppet, { w: 1.4, T: 0.35 });
        A.play('walkon');
      }
      if (v.c === 'ally') {
        fx.slash(e.x, 1.4, e.z, Math.random() * TAU, 3, 2.6, 1, INKCOL[v.who], { w: 1.4, T: 0.35 });
        A.play('ally');
        float(MASTERS[v.who].name, e.x, e.z, 'good');
        sh(0.25);
      }
      break;
    case 'vow':
      float('shaken', e.x, e.z, 'good');
      fx.ring(e.x, e.z, 0.4, 2.6, 0.4, 0xffffff, 0.4, 0.9);
      break;
    case 'told':
      float('she was right', e.x, e.z, 'good');
      break;
    case 'gift':
      float('first cut', e.x, e.z, 'good');
      sh(0.4);
      break;
    case 'bow':
      float('she takes a bow', e.x, e.z, 'good');
      A.play('bow');
      for (let i = 0; i < 26; i++)
        fx.p(
          e.x + (Math.random() - 0.5) * 5,
          4 + Math.random() * 2,
          e.z + (Math.random() - 0.5) * 4,
          0,
          -1.5,
          0,
          i % 2 ? 0xff3f6b : 0xffecd2,
          0.13,
          1.4,
          2,
        );
      break;
    case 'flowers':
      float('flowers', p.x, p.z, 'good');
      A.play('flowers');
      for (let i = 0; i < 14; i++)
        fx.p(
          p.x + (Math.random() - 0.5) * 2,
          3 + Math.random(),
          p.z + (Math.random() - 0.5) * 2,
          0,
          -1,
          0,
          i % 2 ? 0xff5fa8 : 0xffc93d,
          0.13,
          1,
          3,
        );
      break;
    case 'feint':
      A.play('feint');
      break;
    case 'reel':
      A.play('reel');
      fx.burst(p.x, 1, p.z, 10, p.a, 1, 9, INKCOL[e.k], { s: 0.1 });
      break;
    case 'burst':
      A.play('burst');
      fx.ring(e.x, e.z, 0.4, v.r * 1.1, 0.35, 0xffd21f, 0.6);
      fx.burst(e.x, 0.8, e.z, 26, 0, TAU, 9, 0xffd21f, { up: 5, s: 0.13 });
      sh(0.35);
      break;
    case 'poised':
      A.play('poised');
      you.kick(2);
      fx.star(you.sword.position.x, 1.5, you.sword.position.z, 0.8, 0xffc400, 0, 0.5, cam);
      break;
    case 'slam':
      A.play('slam');
      fx.ring(v.x, v.z, 0.4, v.r || 3.4, 0.4, v.r ? 0xffc9a8 : 0x9be04a, 0.7);
      fx.burst(v.x, 0.2, v.z, 26, 0, TAU, 8, PAL[world.id].edge, { up: 6, s: 0.15 });
      sh(0.55);
      you.kick(-8);
      break;
    case 'curtain':
      A.play('curtain');
      fx.ring(v.x, v.z, 0.4, 3.2, 0.4, 0xffecd2, 0.6);
      fx.burst(v.x, 1, v.z, 30, 0, TAU, 7, 0xffecd2, { up: 4, s: 0.16, T: 0.7 });
      break;
    case 'turn':
      A.play('turn');
      break;
    case 'tongue':
      A.play('tongue');
      fx.star(v.x, 1, v.z, 0.7, 0xff5fa8, 0.4, 0.7, cam);
      break;
    case 'hand':
      A.play('hand');
      break;
  }
}
const dustG = new THREE.CircleGeometry(1, 26).rotateX(-Math.PI / 2),
  dustMat = new THREE.MeshBasicMaterial({
    color: 0xffecd2,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    toneMapped: false,
  });
let dustM = [],
  standIn = null;
function drawBond(dt) {
  while (dustM.length < sim.dust.length) {
    const m = new THREE.Mesh(dustG, dustMat);
    m.frustumCulled = false;
    scene.add(m);
    dustM.push(m);
  }
  dustM.forEach((m, i) => {
    const q = sim.dust[i];
    m.visible = !!q;
    if (!q) return;
    m.position.set(q.x, 0.035 + i * 0.002, q.z);
    m.scale.setScalar(q.r * Math.min(1, 0.3 + q.t * 4));
    if (Math.random() < 0.12)
      fx.p(
        q.x + (Math.random() - 0.5) * q.r * 1.4,
        0.2,
        q.z + (Math.random() - 0.5) * q.r * 1.4,
        0,
        1,
        0,
        0xffecd2,
        0.1,
        0.8,
        -0.5,
      );
  });
  const z = sim.zones.find((q) => q.hand);
  if (z) {
    fist = fist || new Fist(scene);
    const u = clamp((z.t - z.T + 0.2) / 0.2, 0, 1);
    fist.vis(true);
    fist.g.position.set(z.x, 11 - 1.5 * clamp(z.t, 0, 1) - 9.5 * u * u, z.z);
    fist.up = 0;
  } else if (fist) {
    fist.up += dt;
    fist.g.position.y += dt * (fist.up > 0.35 ? 16 : 0);
    if (fist.up > 1.2) fist.vis(false);
  }
  for (const f of friends) {
    f.T -= dt;
    f.o.t += dt;
    f.o.y = f.T < 0.6 ? (0.6 - f.T) * 14 : 0;
    f.r.update(f.o, dt, GLINT);
  }
  for (let i = friends.length - 1; i >= 0; i--) if (friends[i].T <= 0) friends.splice(i, 1)[0].r.dispose();
  const d = sim.p.decoy;
  if (d) {
    standIn =
      standIn || new Squid(scene, { c: { skin: 0xffecd2, deep: 0xe89a9a, tip: 0xff3f6b, cloth: 0xff3f6b, eye: 0x1c0a26 } });
    standIn.update({ x: d.x, z: d.z, a: d.a, st: Math.floor(d.t * 1.6) % 2 ? 'guard' : 'free', t: d.t }, dt);
  } else if (standIn) {
    standIn.dispose();
    standIn = null;
  }
  for (const e of sim.enemies)
    if (e.atk && e.atk.s.suck && e.st !== 'rec') {
      const a = Math.random() * TAU,
        r = 5 + Math.random() * 3;
      fx.p(
        e.x + Math.sin(a) * r,
        0.5 + Math.random(),
        e.z + Math.cos(a) * r,
        -Math.sin(a) * 9,
        0,
        -Math.cos(a) * 9,
        0xffffff,
        0.12,
        0.5,
        0,
      );
    }
}
function endBond() {
  if (fist) fist.vis(false);
  dustM.forEach((m) => (m.visible = false));
  friends.splice(0).forEach((f) => f.r.dispose());
}
function endIntro() {
  cine = null;
  mode = 'fight';
  show(null);
  const M = sim.enemies.find((e) => e.master);
  if (M) M.cool = Math.max(M.cool, 0.8);
  const who = M || sim.enemies[0];
  if (who) A.music(who.k, 2);
  passing.go();
}
function onClear() {
  const p = sim.p;
  if (tut || kid.busy || ring.over('clear')) return;
  if (run) first.won(sim, run.fell);
  A.sting('win');
  O.say('Quiet again.');
  if (run && run.below) return depths.clear();
  if (run && run.road) coast.cleared();
  mode = 'wait';
  parting = parting || depths.parting();
  if (parting) {
    const P = parting;
    parting = null;
    // somebody who only had something to say has said it by the time you are choosing what to grow. Nothing stops for it
    if (!P.ask && !P.end) passing.carry(P.lines, P.name);
    if (P.seat) return (passing.late('You feel better for that'), later(() => mode === 'wait' && masterIntro(), 3600));
    if (!P.ask && !P.end) return later(() => mode === 'wait' && wide.finds(reward), 900);
    return later(
      () =>
        mode === 'wait' &&
        cards(
          P.lines,
          () =>
            P.ask
              ? wide.ask(P, () => wide.finds(reward))
              : P.end
                ? cards([P.end], () => wide.finds(reward), P.who === 'pell' ? 'The Click' : P.name)
                : wide.finds(reward),
          P.name,
          P.who,
        ),
      500,
    );
  }
  later(() => mode === 'wait' && live.linger(() => wide.finds(reward)), 700);
}
function nextWay() {
  if (run.road) return coast.next();
  if (run.upper) return upper.next();
  if (run.rush) {
    if (run.picks > 0) return reward();
    run.fell = 0;
    sim.mercy = 1;
    return wipe(startRoom);
  }
  run.room++;
  run.fell = 0;
  sim.mercy = 1;
  if (run.room < rooms(run)) doors();
  else wipe(startRoom);
}
// see it take hold before going anywhere
// some ways of setting out grow two things at a time (growth.js)
const grown = () =>
  run.wtwo && !(run.wtwo = 0)
    ? growCards()
    : Grow.twice(run) && run.door === 'hunt' && (run.two = !run.two)
      ? growCards()
      : nextWay();
function takeHold(id, deep) {
  show(null);
  mode = 'grow';
  sim.p.a = -0.1;
  cine = { k: 'grow' };
  Pf.hum('grow');
  pay.takeHold(id, deep, () => {
    if (mode !== 'grow') return;
    mode = 'reward';
    cine = null;
    grown();
  });
}
function reward() {
  if (!run.rush) sim.heal(sim.p.max * Grow.rest(run));
  ripen(false, growCards);
}
function growCards() {
  const p = sim.p;
  const sp = wide.prize() || depths.prize();
  if (sp) {
    if (sp[2] !== 'mut' || run.door !== 'elite') run.door = 'hunt';
    if (!sp[2]) {
      show(null); // whatever was being decided before this has been decided
      A.play('charge');
      later(() => mode === 'reward' && nextWay(), 1700);
      mode = 'reward';
      return;
    }
  } else if (run.sealed) {
    p.meter = Math.min(sim.meterCap, p.meter + 1);
    run.sealed = 0;
  }
  const deep = run.door === 'elite' || (run.rush && run.picks === 1 && run.floor > 0) || upper.deep();
  if (run.rush) run.picks--;
  else if (run.door === 'whet' || run.door === 'shell') {
    claim(sim, run.door);
    banner(DOORS[run.door].gives, '');
    A.play('charge');
    return (
      later(() => {
        if (mode === 'reward') nextWay();
      }, 1100),
      (mode = 'reward'),
      undefined
    );
  }
  unfold.at('grow');
  const kin = unfold.has('kin'),
    from = Grow.pool(run, p, deep ? DEEP : MUTATIONS).filter((m) => kin || !Fg.completes(p, m.id));
  if (!from.length) return nextWay();
  tx($('rw-t'), deep ? 'Something deep' : D.get(led().deeds, 'hunt') ? 'Grow something' : 'Grow something, for this hunt');
  $('reward').classList.toggle('deep', !!deep);
  const pool = Fg.draft(Math.random, p, deep, 3, from);
  mode = 'reward';
  sitDown();
  $('rw').replaceChildren(
    ...pool.map((m, i) => {
      const b = el('button', 'pick');
      if (!i) b.dataset.first = 1;
      b.dataset.k = m.id;
      b.append(glyph(m.id), el('b', '', m.name), el('span', '', m.desc));
      if (kin) GU.dress(b, p, m);
      b.onclick = () => {
        if (panel !== 'reward') return;
        A.play('ok');
        const f = Fg.take(p, m.id);
        coast.grew(m.id);
        f ? GU.reveals([f], grown) : takeHold(m.id, deep);
      };
      return b;
    }),
  );
  passing.tell('reward');
  show('reward');
  A.music(F().id, 0);
}
// ---------------------------------------------------------------- what grows (forge.js, growui.js, growths.js, forgefx.js)
// your body and your hand, brought up to date with what you have become and what your sword has taught you
function dressUp() {
  Object.keys(sim.p.fus).forEach((id) => wear(you, id));
  Fg.arm(sim.p, led().mast);
  story.wear(you);
}
FF.mount({ scene, fx, cam, play: (k, o) => A.play(k, o), you: () => you, float, sh: (v) => sh(v) });
WF.mount({
  scene,
  fx,
  cam,
  later,
  play: (k, o) => A.play(k, o),
  you: () => you,
  float,
  sh: (v) => sh(v),
  rig: (e) => rigs.get(e.id),
  pay: () => pay,
});
GU.init({
  teaches: () => unfold.has('sword'),
  led,
  setLed: (o) => setLed(o),
  run: () => run,
  panel: () => panel,
  show,
  glyph,
  play: (k) => A.play(k),
  // the form was changed: the sword in your hand changes with it
  armed(k) {
    if (sim.p.blade === k) Fg.arm(sim.p, led().mast);
  },
  fused(f, then) {
    mode = 'reward';
    cine = { k: 'fuse' };
    GU.reveal(f, () => {
      cine = null;
      snap();
      then();
    });
    A.sting('chain2');
    later(() => {
      wear(you, f.id, true);
      you.kick(9);
      A.play('bite');
      Pf.hum('burst');
      const p = sim.p;
      fx.burst(p.x, 1.4, p.z, 34, 0, TAU, 7, f.col, { up: 6, s: 0.15, T: 0.9 });
      fx.ring(p.x, p.z, 0.3, 3.2, 0.5, f.col, 0.5);
    }, 420);
  },
});
// an art that has been used enough, or is resting by a pool, turns into one of two things
function ripen(rest, then) {
  const p = sim.p,
    k = run.rush || !(unfold.has('fork') || (Fg.ripe(p, rest) && unfold.at('grow') === 'fork')) ? null : Fg.ripe(p, rest);
  if (!k) return then();
  mode = 'reward';
  sitDown();
  tx($('rw-t'), `${TECHS[k].name} is changing`);
  tx(
    $('rw-s'),
    rest ? 'You turn it over in the quiet. It could go one of two ways.' : 'You have used it so much it has started to be yours.',
  );
  $('rw-s').hidden = false;
  $('reward').classList.remove('deep');
  $('reward').firstElementChild.classList.add('duo');
  $('rw').replaceChildren(
    ...Fg.FORKS[k].map((f, i) => {
      const b = el('button', 'pick');
      if (!i) b.dataset.first = 1;
      b.append(glyph(k), el('b', '', f.name), el('span', '', f.desc));
      b.onclick = () => {
        if (panel !== 'reward') return;
        A.play('ok');
        A.sting('chain');
        Fg.feed(p, k, f.id);
        D.add(run.deeds, `fork_${k}_${f.id}`);
        $('rw-s').hidden = true;
        $('reward').firstElementChild.classList.remove('duo');
        lastH = '';
        then();
      };
      return b;
    }),
  );
  show('reward');
}
// the sword watching you, and the one nobody finished
function studied(v) {
  if (v.k === 'duet') {
    const d = Fg.DUETS.find((q) => q.id === v.id);
    banner(d.name, GU.seen('duet_' + d.id) ? '' : 'One art, straight after another', 1);
    D.add(run.deeds, 'duet_' + d.id);
    A.sting('chain2');
  }
  if (v.k === 'parry' && sim.p.streak >= 8 && !led().blades.includes('stub')) {
    setLed({ blades: [...led().blades, 'stub'] });
    A.sting('chain2');
    banner(BLADES.stub.name, 'Eight in a row. It waits at the shore for you', 1);
  }
  if (v.k !== 'feat' || !unfold.has('sword')) return;
  const m = structuredClone(led().mast || {}),
    n = Fg.study(m, sim, v);
  if (!n) return;
  setLed({ mast: m });
  if (n < 0) return;
  const M = Fg.MAST[sim.p.blade],
    q = M.moves[n - 1],
    len = sim.p.len;
  Fg.arm(sim.p, m);
  sim.p.len = len;
  A.sting('chain2');
  fx.star(you.sword.position.x, 1.6, you.sword.position.z, 1.4, 0xffc400, 0, 0.7, cam);
  banner(q ? q.name : M.form.name, q ? Fg.ON[q.on] : 'A second form. Stop, and look at You, to choose it', 1);
}

// small drawn marks for each mutation
function glyph(id) {
  const D = {
    ...GL,
    ...GLYPH,
    b_drowned: 'M8 42l6-6M11 33l6 6M16 34Q34 28 42 6 40 26 20 38z',
    b_needle: 'M6 42l8-8M10 32l6 6M15 33L43 5 17 35z',
    b_penance: 'M6 42l9-9M9 31l8 8M15 30L32 8l10 2-1 8-22 15z',
    b_pair: 'M8 40Q28 34 34 8M40 40Q20 34 14 8M6 36l6 6M42 36l-6 6',
    b_wick: 'M8 42l8-8M12 32l6 6M17 33L34 14M34 14q-6-6 2-10 8 6 2 12-2 1-4-2z',
    tongue: 'M8 14q16 10 32 0-2 12-10 14v8q-6 12-12 0v-8Q10 26 8 14z',
    knives: 'M24 24L24 4M24 24L43 18M24 24L36 41M24 24L12 41M24 24L5 18',
    memory: 'M38 24a14 14 0 1 1-5-11M34 4v10H24M24 16v9l6 4',
    law: 'M24 6v34M12 40h24M8 14h32M8 14l-4 12h9zM40 14l-5 12h9z',
    hunger: 'M6 24a18 18 0 0 1 34-8L24 24l16 8A18 18 0 0 1 6 24z',
    husk: 'M16 40V20q0-12 8-12t8 12v20l-4-4-4 4-4-4zM6 12l4 4M42 12l-4 4M24 2v2',
    long: 'M8 40Q30 34 42 8',
    stomach: 'M16 12v10q-8 4-6 14t16 6 14-14-12-10V8',
    barbs: 'M8 40L40 8M16 32l-8-6M24 24l-8-6M32 16l-8-6',
    slick: 'M6 30q8-14 18-6t18-6M10 40q8-10 16-4t14-4',
    wake: 'M8 38a4 4 0 1 0 1 0M20 30a5 5 0 1 0 1 0M34 18a7 7 0 1 0 1 0',
    beak: 'M8 20q16-14 34 4-16 2-18 16Q14 36 8 20z',
    eye: 'M4 24q20-20 40 0-20 20-40 0zM24 18a6 6 0 1 0 1 0',
    reverb: 'M24 20a4 4 0 1 0 1 0M24 12a12 12 0 1 0 1 0M24 4a20 20 0 1 0 1 0',
    brittle: 'M10 6h28v36H10zM22 6l6 14-8 8 6 14',
    hot: 'M24 6q14 14 8 26-4 10-14 8-10-6-4-16 4-4 4-8 6 2 6 8 4-8 0-18z',
    hearts: 'M12 20q-8-10 0-10t0 10zM36 20q-8-10 0-10t0 10zM24 42q-10-14 0-14t0 14z',
    twodash: 'M8 12l14 12L8 36M24 12l14 12-14 12',
    splinter: 'M24 42V24L8 6M24 24V4M24 24L40 6',
    slip: 'M8 36L36 8M36 8H20M36 8v16M8 14l8 8M30 34l8 8',
    under: 'M6 10h30q8 6 0 12H14q-6 6 0 12h24M30 28l8 6-8 6',
    streak: 'M6 42V32h8v10M20 42V22h8v20M34 42V8h8v34',
  };
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 48 48');
  const p = document.createElementNS(s.namespaceURI, 'path');
  p.setAttribute('d', D[id] || GU.GLY[id] || 'M8 8h32v32H8z');
  const m = p.cloneNode(); // the second ink never quite lines up
  m.setAttribute('class', 'mis');
  s.append(m, p);
  return s;
}
function onKneel() {
  if (ring.over('kneel')) return;
  if (run.below) return depths.kneel(sim.enemies.find((q) => q.master));
  if (run.road && sim.enemies.some((q) => q.k === 'rest')) return coast.kneel(sim.enemies.find((q) => q.k === 'rest'));
  if (kid.busy) return kid.kneel(sim.enemies.find((q) => q.master));
  first.won(sim, run.fell, facing() || 'other');
  const e = sim.enemies.find((q) => q.master),
    k = e.k,
    M = MASTERS[k];
  if (run.upper && k === 'joiner') return upper.kneel(e);
  mode = 'wait';
  slow = 0.25;
  slowT = 0.9;
  A.music(k, 0);
  later(() => {
    cine = { k: 'kneel', e };
    world.hush(HUSH[world.id][0], 1, HUSH[world.id][1]);
    e.x = clamp(e.x, -5, 6);
    e.z = clamp(e.z, -4, 3);
    coast.seat(e);
    {
      const p = sim.p;
      p.x = e.x - 2.3 - e.r;
      p.z = e.z + 0.5;
      p.a = Math.PI / 2;
      p.st = 'free';
      e.a = -0.5;
    }
    mode = 'choice';
    tx($('ch-n'), M.name);
    tx($('ch-l'), `“${M.down}”`);
    const last = k === 'first';
    tx($('ch-eat-d'), last ? 'Take the last of it. Take the chair.' : `Learn their art: ${TECHS[k].name}. ${TECHS[k].desc}`);
    tx($('ch-sp-d'), last ? 'Put the sword down.' : `They teach you ${LESSONS[k].name}. ${LESSONS[k].desc}`);
    pay.done();
    seeAgain();
    show('choice', '#ch-eat');
    tale.tell([{ el: $('ch-l'), who: k, text: `“${M.down}”`, wait: 0.25 }], nod);
  }, 1850);
  if (D.get(run.deeds, 'hurt') === run.unhurt) later(() => pay.unhurt(), 1000);
}
// the last blow once more, from nearer
function seeAgain() {
  let b = $('ch-see');
  if (!b) {
    b = el('button', 'sb', 'See that again');
    b.id = 'ch-see';
    b.onclick = () => panel === 'choice' && !fresh() && ring.peek();
    $('choice').querySelector('.q').append(b);
  }
  b.hidden = !ring.canPeek();
}
// the walk up: a few seconds the first time, half that afterwards, over the moment anything is pressed
// The first few times up, there is not as much stair as there is going to be. Somebody is still putting it in (upper*.js, a long way from here)
const unbuilt = (r) =>
  !story.mute && !r.rush && !Object.keys(sv2().ends || {}).length && r.floor + 1 > 1 + unfold.pace.homes && r.floor < 4;
function noStep() {
  const L = NOSTEP[clamp(run.floor - 1, 0, NOSTEP.length - 1)];
  huntOver(run, 'left');
  store.set({ run: null });
  wipe(() => {
    wipeRigs();
    sim.clearField();
    place();
    cine = null;
    Object.assign(sim.p, { x: 0, z: -2.6, a: Math.PI, vx: 0, vz: 0 }); // looking up at where it would have been
    A.music(world.id, 0);
    cards(passing.nail(L), () => home({ from: 'left' }), 'That is as far as it goes');
  });
}
function climb(from, to) {
  if (calm) return wipe(floorIntro);
  const seen = store.get().climbed || {};
  store.set({ climbed: { ...seen, [to]: 1 } });
  wipe(() => {
    wipeRigs();
    sim.clearField();
    mode = 'climb';
    stage.start('climb', { from, to, T: seen[to] ? 1.8 : 3.4 });
  });
}
function learn(k, eat) {
  const L = led(),
    r = L.m[k] || { ate: 0, spared: 0 };
  r[eat ? 'ate' : 'spared']++;
  L.m[k] = r;
  const home = { cook: 'abbot', puppet: 'thread', toad: 'reed', moth: 'lamp' }[k] || k,
    b = Object.keys(BLADES).find((q) => BLADES[q].from === home);
  let got = null; // which sword, if it is a new one
  if (b && !L.blades.includes(b)) {
    L.blades.push(b);
    got = b;
  }
  setLed(L);
  return got;
}
// teeth close over the whole picture; f happens in the dark
function maw(f) {
  const m = $('maw');
  m.className = 'shut';
  later(() => {
    f();
    m.className = 'open';
    later(() => (m.className = ''), 420);
  }, 230);
}
// written down, for good
function decide(k, eat) {
  const moved = shore.note(k, eat),
    found = learn(k, eat),
    d = run.deeds;
  run.last = eat ? 'ate' : 'spared';
  D.add(d, 'master_' + k);
  D.add(d, (eat ? 'ate_' : 'spared_') + k);
  D.add(d, 'blade_' + sim.p.blade);
  if (D.get(d, 'hurt') === run.unhurt) D.add(d, 'clean_' + k);
  D.add(d, 'floor', run.floor + 1 + (run.upper ? run.upper.f + 1 : 0));
  grow.chose(k, eat);
  live.chose(k, eat);
  kid.chose(k, eat);
  return { moved, found };
}
function choose(eat) {
  if (mode !== 'choice') return;
  Pf.hum(eat ? 'take' : 'let');
  if (pell.on) return pell.chose(eat);
  const { moved, found } = decide(cine.e.k, eat);
  const fnd = [
    // somebody who lived there is always worth saying. Where people go when you let them is said once
    moved &&
      (eat
        ? 'There will be an empty place on the shore.'
        : Object.values(led().m).reduce((n, r) => n + r.spared, 0) < 2 && 'They go down to the shore, to see what it is like.'),
  ].filter(Boolean);
  const e = cine.e,
    k = e.k,
    M = MASTERS[k],
    p = sim.p;
  mode = 'wait';
  show(null);
  let shown = 0;
  const after = () => {
    if (k === 'first') return upper.chair(eat) || ending(eat);
    if (found && !shown) {
      // their sword, before you go on up
      shown = 1;
      return wipe(() => {
        stage.start('found', { k: found });
        cards(
          [BLADES[found].desc, led().blades.length < 3 && 'It will be waiting on the shore, for your next hunt.'].filter(Boolean),
          after,
          BLADES[found].name,
        );
      });
    }
    if (depths.mends()) p.hp = p.max;
    p.saved = 0;
    if (run.road) return coast.after(k, eat);
    if (run.upper) return upper.after(k, eat);
    if (unbuilt(run)) return noStep();
    run.floor++;
    run.room = 0;
    run.fell = 0;
    sim.mercy = 1;
    if (run.rush) {
      run.room = rooms(run);
      run.picks = 2;
      cine = null;
      return wipe(() => {
        wipeRigs();
        place();
        sim.clearField();
        reward();
      });
    }
    snap();
    climb(FLOORS[run.floor - 1].id, F().id);
  };
  if (eat) {
    run.eaten.push(k);
    A.play('eat');
    A.sting('eat');
    you.fake = { t: 0, e };
    later(() => {
      A.play('bite');
      fx.burst(e.x, 1.2, e.z, 46, 0, TAU, 7, INKCOL[k], { up: 7, s: 0.16, T: 1, spl: 1 });
      const r = rigs.get(e.id);
      if (r) r.vis(false);
      const c = echoes.get(e.id);
      if (c) c.vis(false);
      you.fake = null;
      p.st = 'free';
      you.kick(6);
      if (k !== 'first') {
        you.mutate(k);
        p.techs.push(k);
        p.tech = k;
      }
      shake = 0.6;
      if (k === 'first') return later(after, 900);
      maw(() => stage.start('grown', { k }));
      later(() => cards([M.eat, ...fnd], after, TECHS[k].name, k), 620);
    }, 700);
  } else {
    run.spared.push(k);
    A.sting('spare');
    if (k !== 'first') {
      p.lesson[k] = 1;
      if (k === 'abbot') p.max += 40;
      if (k === 'lamp') p.meter = Math.min(sim.meterCap, p.meter + 1);
      wipe(() => {
        stage.start('shore', { e });
        cards([M.spare, ...fnd], after, LESSONS[k].name, k);
      });
    } else after();
  }
}
function clockS(t) {
  return `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
}
function ending(ate) {
  endId = null;
  if (run.rush) huntOver(run, 'rush');
  if (run.rush) {
    const L = led(),
      best = !L.rush || run.time < L.rush;
    if (best) setLed({ rush: run.time });
    store.set({ run: null });
    A.play('win');
    mode = 'end';
    // there is no story in it, only how it went, and that is the next page
    return home({ from: 'end', end: null });
  }
  {
    const L = led();
    if (!L.best || run.time < L.best) setLed({ best: run.time });
  }
  const id = run.eaten.length >= 4 && ate ? 'eater' : run.spared.length >= 4 && !ate ? 'school' : 'between',
    E = ENDINGS[id],
    s = store.get();
  const got = { ...(s.ends || {}), [id]: 1 },
    R0 = run;
  endId = id;
  D.add(run.deeds, 'end_' + id);
  huntOver(run, 'won');
  store.set({ run: null, ends: got });
  A.sting(id);
  wipe(() => {
    A.music('ending_' + id, 0);
    wipeRigs();
    sim.clearField();
    const T = depths.won(R0, id, endText(id, E));
    stage.start(id, { n: T.length, eaten: run.eaten.slice(), spared: run.spared.filter((k) => k !== 'first') });
    cards(T, () => {
      mode = 'end';
      heldUI.end({
        title: E.title,
        facts: [[run.eaten.length, 'eaten'], [run.spared.length, 'spared'], [clockS(run.time), `on ${DIFFS[run.diff].name.toLowerCase()}`]],
        lines: [depths.after2(run)],
        found: [Object.keys(got).filter((k) => k !== 'tide').length, got.supper ? 4 : 3],
        then: home1,
      }); // prettier-ignore
    });
  });
}
const home1 = () => home({ from: 'end', end: endId });
function endText(id, E) {
  const n = run.spared.filter((k) => SCHOOL[k]).map((k) => SCHOOL[k]),
    T = E.text.map((l) =>
      l.replace('{who}', n.length > 1 ? n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1] : n[0] || 'nobody yet'),
    );
  if (run.student === 'taught')
    T.splice(
      T.length - 1,
      0,
      id === 'eater'
        ? 'Far below, somebody is practising the same wrong cut. You find that you are glad of it.'
        : 'The reedling is there too, making its cut. It is still wrong. It is entirely its own.',
    );
  if ((led().pell || {}).n >= 5)
    T.splice(T.length - 1, 0, 'Pell is on the bottom step with the door open, listening to the weather.');
  if (run.student === 'eaten')
    T.splice(T.length - 1, 0, 'Now and then your arm makes a small mistake, always the same one. You remember whose it was.');
  return T;
}
// written down, whoever's idea it was
function fell1() {
  wide.dead();
  passing.fell(sim, run);
  heldUI.down(run);
  run.deaths++;
  run.fell = (run.fell || 0) + 1;
  if (run.hunt && sim.enemies.some((e) => e.hunter)) run.hunt.fell = (run.hunt.fell || 0) + 1;
}
function onDead() {
  if (ring.over('dead')) return;
  if (kid.busy) return kid.beaten();
  mode = 'dead';
  fell1();
  slow = 0.3;
  slowT = 1;
  A.music(world.id, 0);
  A.sting('death');
  if (run.road) return later(() => mode === 'dead' && coast.carried(), 1500);
  later(() => {
    if (mode !== 'dead') return;
    // it says what dying is once, and after that it only asks. Whoever is stuck is offered a hand
    const easy = run.fell >= 3 && run.diff !== 'tide';
    const died = D.get(led().deeds, 'died') + D.get(run.deeds, 'died'),
      hint = !easy && died > 1 && died < 40 && run.fell > 1 ? first.why() : '';
    heldUI.fell({
      who: run.by || (sim.foe && sim.foe.k),
      n: run.deaths,
      easy,
      why: easy
        ? 'It could be gentler. Nobody up there would know.'
        : hint ||
          coast.dead() ||
          (died > 1 ? '' : 'It always does. You wake at the edge of the same room, with everything you had.'),
    });
  }, 1200);
}
// somebody who has a name, and has had the better of you before, is remembered (firstplay.js)
const facing = () => (run && !run.road && !run.below && !run.upper && run.room >= rooms(run) ? F().master : null),
  fallen = () => (run.fell || 0) + first.by(facing()),
  // how much of a name you have goes with you up the stair, and nowhere else (hardhand.js)
  soften = () => {
    ease(sim, fallen(), opt.parry, first.carry, first.stair() ? first.name : null, (run && run.tide) || 0);
    if (run) run.hardH = sim.hardH;
  };
function retry() {
  if (pell.on) return pell.again();
  if (ring.on) return ring.again();
  if ((run.rush || run.below) && !run.p) snap();
  const p = run.p;
  p.hp = p.max;
  p.saved = 0;
  load();
  soften();
  wipe(startRoom);
}
function toTitle() {
  paused = false;
  A.hush(false);
  tut = null;
  first.stop();
  $('skip').hidden = true;
  run = null;
  wipe(title);
}
function title() {
  story.noted();
  leaveShore();
  mode = 'title';
  world.set('tide');
  sim = new Sim({});
  sim.clearField();
  sim.p.z = 0;
  sim.p.a = 0;
  wipeRigs();
  you.dispose();
  you = new Squid(scene);
  const s = { ...store.get() };
  s.run = mendRun(s.run);
  you.setBlade(led().blade);
  {
    const m = led().m,
      of = (w) => Object.keys(m).filter((k) => k !== 'first' && RIGS[k] && m[k][w]);
    grow.quiet();
    grow.dress(null);
    stage.start('title', { spared: of('spared'), front });
  }
  pell.titled();
  show('title', front.titled(s));
  A.music('title', 0);
  $('hud').classList.remove('on');
}

// every full screen (menu.js). Each has a file of its own: menu*.js
const menu = new Menu({
  R, A, I, show, still, glyph,
  panel: () => panel,
  opt: () => opt,
  led,
  store,
  has: (k) => unfold.has(k),
  run: () => run,
  sim: () => sim,
  // half way between you and whoever is nearest: that is what somebody who has stopped wants to look at
  aim() {
    if (shore.on || stage.on || !sim.p || mode === 'climb') return null;
    const p = sim.p,
      e = sim.enemies.filter((q) => q.st !== 'dead' && !q.off).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0] || p; // prettier-ignore
    if (cam.view && cam.view.enabled) cam.clearViewOffset();
    cam.updateMatrixWorld();
    const q = [p, e].map((o) => (_pv.set(o.x, 1.1, o.z).project(cam), [_pv.x * 0.5 + 0.5, 0.5 - _pv.y * 0.5]));
    return [(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2, Math.abs(q[0][0] - q[1][0]), Math.abs(q[0][1] - q[1][1])];
  },
  dress: (q, v) => heldUI.dress(q, v) || dressAs(q, led(), run),
}); // prettier-ignore
// what menuheld.js and the three beside it may touch. It is told: pause, resume, shore, fell, end, results, began
const heldUI = new Held(menu, {
  A, I, opt, still, led, store, glyph, show, ring, pell, kid, coast, depths, upper, story, grow, ship, first, shore, home, cam, opts, lesson, toTitle, wipe, unfold,
  freeze: (v) => freeze(v),
  setLed: (p) => setLed(p),
  has: (k) => unfold.has(k),
  run: () => run,
  sim: () => sim,
  mode: () => mode,
  setMode: (m) => ((mode = m), hud()),
  panel: () => panel,
  tut: () => tut,
  sv: () => sv2(),
  F: () => F(),
  gulp: () => ((I.inp.atk = I.inp.dash = I.inp.tech = I.inp.guardP = I.inp.any = I.inp.ok = false), (I.inp.swap = 0)),
  // the art was changed, or the form of the sword
  swapped: () => ((lastH = ''), A.play('charge')),
  form(k) {
    GU.turnForm(k);
    lastH = '';
  },
  stop: () => stoppable() && pause(),
  foe() {
    const e = sim.enemies.find((q) => q.st !== 'dead' && MASTERS[q.k]);
    return e && unfold.has('ring') && sets.yard.c.able() && sets.yard.masters().includes(e.k) ? e.k : null;
  },
  practise: (k) => sets.yard.open(k),
  pick: () => pickHere(),
  leave: () => (freeze(false), pell.on ? pell.back('left') : ring.on ? ring.leave() : home({ from: 'left' })),
  // from the page you fall on to
  retry,
  quit: () => (pell.on ? pell.back('fell') : home({ from: 'left' })),
  gentler() {
    run.diff = opt.diff = 'tide';
    saveOpt();
    diffUI();
    retry();
  },
  // the same room from its door. On the stair that is a fall
  again() {
    if (ring.on) return ring.again();
    if (pell.on) return pell.restart();
    D.add(run.deeds, 'died');
    fell1();
    retry();
  },
}); // prettier-ignore
new Last(menu, heldUI); // and the rest of them: menulast.js
// the title and everything it leads to (menufront.js). It is told: titled, frame
const front = new Front(menu, {
  R, A, I, shell, store, led, opt, still, wipe, home, begin, stage, world, shore, ship, ring, pell, depths, coast, upper, kid, grow, unfold, mendRun, tx, glyph, leaveShore, wide, tale,
  setLed: (p) => setLed(p),
  has: (k) => unfold.has(k),
  homes: () => unfold.pace.homes,
  panel: () => panel,
  mode: () => mode,
  say: (s) => O.say(s),
  saveOpt: () => (saveOpt(), O.apply(), O.redraw(), diffUI()),
  cont: () => story.before(cont),
  dressAs: (q, L, r) => dressAs(q, L, r),
  title: () => ((run = null), first.air.clear(), title()),
  // the hero on the title cuts what you cut
  swing: () => stage.strike(),
  uncover: () => (wiping++, ($('wipe').className = '')),
}); // prettier-ignore
// the larder and the swords: menularder*.js
const lard = larderOf(
  menu,
  Object.assign(Object.create(menu.c), {
    setLed: (p) => setLed(p),
    coast,
    upper,
    depths,
    kid,
    shore,
    story,
    live,
    pell,
    world,
    title,
    carry,
  }),
);
const padUI = new PadUI(menu, { A, opt, ring, held: heldUI, mode: () => mode, panel: () => panel, stoppable: () => stoppable(), pause: () => pause() }); // prettier-ignore
const sets = new Sets(menu, {
  opt, A, I, led, ring, show, later, still, glyph, ship, store,
  setLed: (p) => setLed(p),
  panel: () => panel,
  sim: () => sim,
  run: () => run,
  try: tryOn,
  paused: () => paused,
  has: (k) => unfold.has(k),
  title: () => diffUI(),
  gone: () => (lastH = ''),
  taught: () => !!sv2().tutDone,
  homes: () => unfold.pace.homes,
  // the practice yard. Can it be got to from here? Not from somewhere that has no way of being put back as it was
  able: () => mode === 'title' || mode === 'shore' || (!!run && mode === 'fight' && !tut && !ring.on && !pell.on && !kid.busy && !run.road && !run.below && !run.upper && !run.kidL), // prettier-ignore
  stop: (v) => ((paused = v), A.hush(v)),
  out() {
    const p = sim.p,
      k = { mode, from: menu.from, at: [p.x, p.z, p.a], live: mode === 'fight' && run ? ring.c.freezeFrame() : null, world: world.args, tune: A.now(), clock }; // prettier-ignore
    paused = false;
    A.hush(false);
    menu.shut(null);
    return k;
  },
  back(k, then) {
    ring.close();
    if (!k || k.mode === 'shore') return home({ from: 'ring', yard: k ? k.at : null, then });
    wipe(() => {
      if (!k.live) return (run = null), title(), then(); // prettier-ignore
      ring.c.thaw({ ...k.live, on: null, panel: k.from });
      world.set(...k.world);
      A.music(k.tune.id, k.tune.l);
      A.hush(true);
      heldUI.still(k.from);
      then();
    });
  },
}); // prettier-ignore
// what you would be if you had grown it. Made when somebody points at it and kept until they have chosen; null is yourself again
let self1 = null;
const tried = new Map();
function tryOn(id) {
  if (!id && !self1) return;
  self1 = self1 || you;
  let q = self1;
  // somebody has come back as somebody else in the meantime (load)
  if (!id && you !== self1 && ![...tried.values()].includes(you)) (self1.dispose(), (q = you));
  if (id) {
    q = tried.get(id);
    if (!q) {
      const p = { ...sim.p, mut: { ...sim.p.mut }, fus: { ...sim.p.fus } },
        f = Fg.take(p, id);
      q = new Squid(scene);
      if (!pell.on) run.eaten.forEach((k) => q.mutate(k));
      dress(q, Object.keys(p.mut));
      Object.keys(p.fus).forEach((k) => wear(q, k, f && f.id === k));
      q.setBlade(sim.p.blade);
      story.wear(q);
      tried.set(id, q);
    }
  }
  if (q !== you) {
    you.vis(false);
    you = q;
    you.vis(true);
    if (id)
      (you.kick(7), A.play('hitplop'), fx.burst(sim.p.x, 1.3, sim.p.z, 12, 0, TAU, 5, 0xff6fd0, { up: 4, s: 0.11, T: 0.5 }));
  }
  if (id) return;
  self1 = null;
  tried.forEach((r) => r.dispose());
  tried.clear();
}
// whoever this is, wearing whatever they had on
function dressAs(q, L, r) {
  const eaten = r ? r.eaten : (L.lastHunt || {}).eaten || [];
  eaten.forEach((k) => MASTERS[k] && k !== 'first' && q.mutate(k));
  if (r && r.p) (dress(q, Object.keys(r.p.mut)), Object.keys(r.p.fus || {}).forEach((k) => wear(q, k)));
  if (L.grow) for (const k of Grow.wearing(L.grow, L, eaten)) Keep.wear(q, k, (L.grow.turn || {})[k] || 0);
  q.setBlade(r && r.p ? r.p.blade : L.blade);
}

// ---------------------------------------------------------------- the lesson (firstplay.js has what is in it)
function startTut() {
  cine = null;
  world.set('tide');
  wipeRigs();
  sim.clearField();
  sim.state = 'tut';
  tut = first.start();
  mode = 'fight';
  show(null);
  $('skip').hidden = false;
  A.music('tide', 1);
  first.next();
  hud();
}
function endTut() {
  if (!tut || !run) return; // a second press, or one that comes after you have left
  const back = tut && tut.back;
  tut = null;
  first.stop();
  $('skip').hidden = true;
  store.set({ tutDone: 1 });
  sim.p.hp = sim.p.max;
  sim.p.meter = 1;
  sim.diff = DIFFS[run.diff];
  A.play('win');
  if (back) return home({ from: 'left' });
  wipe(floorIntro);
}
// it can always be taken again, from the menu on the shore
function lesson() {
  wipe(() => {
    leaveShore();
    run = newRun();
    load();
    startTut();
    tut.back = 1;
  });
}

// ---------------------------------------------------------------- turning simulation events into feel
// pri: it is happening now, and cannot wait for whatever is being said
function banner(a, b, pri = 0) {
  first.air.put(
    'ban',
    a || b,
    reading(`${a} ${b || ''}`),
    () => {
      tx($('ban-a'), a);
      tx($('ban-b'), b || '');
      $('ban').classList.toggle('pacesay', !a); // something said by whoever has their name up already
      $('ban').classList.toggle(
        'low',
        sim.enemies.some((e) => e.master),
      );
      O.say([a, b].filter(Boolean).join('. '));
      $('ban').classList.add('on');
    },
    () => $('ban').classList.remove('on'),
    pri,
  );
}
function float(s, x, z, c) {
  const e = el('i', 'fl ' + (c || ''), s),
    q = proj(x, 2.6, z);
  e.style.left = q[0] + 'px';
  e.style.top = q[1] + 'px';
  $('floats').append(e);
  setTimeout(() => e.remove(), 750);
}
const _pv = V();
function proj(x, y, z) {
  _pv.set(x, y, z).project(cam);
  return [(_pv.x * 0.5 + 0.5) * innerWidth, (-_pv.y * 0.5 + 0.5) * innerHeight];
}
const sh = (v) => {
  shake = still() ? 0 : Math.min(1, Math.max(shake, v * opt.shake));
};
// how hard the room feels each thing: ripples, leaning reeds, startled birds
function jolt(v) {
  const e = v.e || sim.p,
    s =
      { break: 0.6, kill: 0.35, phase: 0.9, kneel: 1, boom: 0.45, husk: 0.4, dead: 0.9, bite: 0.5 }[v.k] ||
      (v.k === 'hit' && (v.how === 'heavy' || v.how === 'tech') ? 0.28 : 0) ||
      (v.k === 'strike' && v.shape && v.shape.t === 'disc' ? 0.42 : 0) ||
      (v.k === 'tech' ? (v.id === 'abbot' ? 0.8 : 0.3) : 0);
  if (s) world.impact(v.x ?? (v.shape ? v.shape.x : e.x), v.z ?? (v.shape ? v.shape.z : e.z), s);
  if (v.k === 'phase') world.phase(e.phase);
}
// What this hunt has come to. how: 'won' | 'rush' | 'left'. Folds its deeds into the lifetime record, once.
function huntOver(r, how) {
  if (!r || r.over || !r.deeds) return;
  r.over = how;
  if (how !== 'left') D.add(r.deeds, how);
  grow.over(r, how);
  ship.over(r, how);
  sets.over(r, how);
  setLed({
    deeds: D.fold(led().deeds, r.deeds),
    lastHunt: { how, deeds: r.deeds, eaten: r.eaten, spared: r.spared, time: r.time, diff: r.diff },
  });
}
const ringIs = (k) => !!ring.on && ring.on.k === k;
function onEvent(v) {
  if (!front.att && !ringIs('watch')) Pf.event(v, sim, ringIs('two') ? ring.duo.hands(sim) : undefined);
  if (sim.pellrun && pell.event(v)) return;
  const rung = !sim.pellrun && ring.event(v);
  if (run && !tut && !rung && !run.kidL && !pell.on) {
    D.tally(run.deeds, v, sim.p);
    grow.event(v);
    sets.event(v, sim);
    studied(v);
    lard.notes.event(v, sim);
  }
  if (!shore.on) hits.event(v); // before the rest: it finds out where on them it was
  FF.event(v, sim);
  WF.event(v, sim);
  jolt(v);
  if (!shore.on) pay.event(v);
  wet.event(v);
  first.event(v);
  const p = sim.p,
    e = v.e,
    col = e && INKCOL[e.k];
  A.from((v.x ?? (e ? e.x : p.x)) - focus.x);
  if (!rung || (v.k !== 'guest' && v.k !== 'left')) onBond(v);
  depths.event(v);
  coast.event(v);
  wide.event(v, sim, !rung && !tut);
  kid.event(v);
  if (!tut && !front.att && !sets.yard.on) ship.event(v); // and what the title is showing nobody is not something you did
  upper.event(v);
  passing.event(v);
  live.event(v);
  switch (v.k) {
    case 'swing': {
      const c = v.c,
        hv = c.heavy,
        r = Fg.reach(p, c),
        bc = { stub: 0xe8ffd0, drowned: 0x7de3ff, needle: 0xffd9a0, penance: 0xff9a5c, pair: 0xff9ad0, wick: 0xffd23d }[p.blade];
      A.play('swing', { n: hv ? 2 : p.combo % 2, w: p.blade, r: p.wspin, pre: c.pre });
      you.kick(hv ? 3 : 1.5);
      if (hits.swing(v)) break;
      if (WF.swing(v, sim)) break;
      later(() => {
        if (p.st !== 'atk' && p.st !== 'free') return;
        if (c.thrust)
          fx.pierce(
            p.x + Math.sin(p.a) * 0.5,
            1,
            p.z + Math.cos(p.a) * 0.5,
            p.a,
            r - 0.3,
            hv ? 0xff5fa8 : bc,
            hv ? 0.5 : 0.3,
            hv ? 0.3 : 0.2,
          );
        else
          fx.slash(p.x, hv ? 1.0 : 0.95, p.z, p.a, r, Math.min(c.a, 5), c.flip ? -1 : 1, hv ? 0xff5fa8 : bc, {
            w: (hv ? 1.3 : 0.9) * (p.blade === 'penance' ? 1.3 : p.blade === 'pair' ? 0.8 : 1),
            T: hv ? 0.34 : 0.25,
            tilt: hv ? -0.5 : 0.25,
          });
      }, c.pre * 800);
      break;
    }
    case 'hit': {
      const hv = v.how === 'heavy' || v.how === 'tech';
      A.play(hv ? 'heavy' : 'hit', { k: e.k, w: p.blade, n: p.combo % 2 });
      fx.burst(v.x, 1.0, v.z, hv ? 16 : 8, v.a + WF.along(v, p), 1.5, hv ? 10 : 7, col, { spl: 1, s: hv ? 0.15 : 0.1, up: 4 });
      {
        const ro = e.r + 0.15,
          M = hits.met ? hits.at : null, // on them, and not near them
          hx = M ? M.x - Math.sin(v.a) * 0.12 : v.x - Math.sin(v.a) * ro,
          hz = M ? M.z - Math.cos(v.a) * 0.12 : v.z - Math.cos(v.a) * ro;
        if (v.how !== 'ink')
          fx.star(
            hx,
            M ? M.y : 1.25,
            hz,
            hv ? 1.15 : 0.72,
            hv ? 0xffc400 : WF.INK_OF[p.blade],
            WF.lineOf(v, p), // through them the way the blade went
            hv ? 1.15 : 0.62,
            cam,
          );
      }
      fx.burst(v.x - Math.sin(v.a) * 0.3, 1.1, v.z - Math.cos(v.a) * 0.3, 4, v.a, 2.4, 13, 0xffffff, {
        s: 0.07,
        T: 0.18,
        g: 0,
        up: 1,
      });
      sh(hv ? 0.3 : 0.12);
      const r = rigs.get(e.id);
      r && r.kick(hv ? -5 : -3);
      kick.set(Math.sin(v.a), 0, Math.cos(v.a)).multiplyScalar(hv ? 0.35 : 0.14);
      if (opt.setDmg && v.dmg) float(v.dmg, v.x, v.z, hv ? '' : 'dim');
      break;
    }
    case 'hardseen': {
      // it has seen you do that three times. The ring is the colour of what is coming
      const c = v.how === 'parry' ? 0xff3b2f : 0xffc400;
      fx.ring(e.x, e.z, 3, 0.6, 0.5, c, 0.6);
      break;
    }
    case 'ward':
      A.play('ward');
      fx.burst(e.x - Math.sin(v.a) * 0.7, 1.2, e.z - Math.cos(v.a) * 0.7, 7, v.a + Math.PI, 1.6, 9, 0xffffff, {
        s: 0.06,
        T: 0.22,
        g: 4,
      });
      break;
    case 'parry':
      A.play('parry', { n: p.streak, w: p.blade });
      if (p.streak > 2 && p.streak % 5 === 3) A.sting(p.streak > 3 ? 'chain2' : 'chain');
      fx.burst(v.x, v.y ?? 1.1, v.z, 18, v.a, 2.8, 12, 0xffe45c, { s: 0.09, T: 0.35, g: 6 });
      fx.burst(v.x, v.y ?? 1.1, v.z, 8, v.a, 6, 7, 0xffffff, { s: 0.08, T: 0.2, g: 0 });
      fx.star(v.x, v.y ?? 1.2, v.z, 1.35, 0xffc400, 0, 0, cam);
      fx.ring(v.x, v.z, 0.5, 2.0, 0.26, 0xffffff, 0.1, v.y ?? 1.0);
      sh(0.3);
      you.kick(-4);
      kick.set(Math.sin(v.a), 0, Math.cos(v.a)).multiplyScalar(-0.25);
      if (p.mut.streak && p.streak > 1) float(`x${Math.min(5, p.streak)}`, p.x, p.z, 'good');
      break;
    case 'block':
      A.play('block');
      fx.burst(p.x + Math.sin(v.a) * 0.8, 1, p.z + Math.cos(v.a) * 0.8, 6, v.a, 2, 6, 0xffffff, { s: 0.06, T: 0.2 });
      sh(0.18);
      float('early', p.x, p.z, 'dim');
      break;
    case 'hurt':
      A.play('hurt');
      fx.burst(p.x, 1, p.z, 14, v.a + Math.PI, 2.2, 7, 0x7a3bd0, { spl: 1, s: 0.13 });
      sh(0.55);
      you.kick(-6);
      flashA = 0.5 * opt.flash;
      break;
    case 'glint': {
      if (!e.atk) break; // cut short in the same step it began
      A.play(v.red ? 'red' : 'glint', { x: (v.echo ? e.ex : e.x) - focus.x });
      X.warn(
        v.echo
          ? {
              get x() {
                return e.ex;
              },
              get z() {
                return e.ez;
              },
            }
          : e,
        v.red,
        sim.glint,
      );
      const s = e.atk.s,
        q = s.echo ? [e.ex, e.ez] : [e.x, e.z];
      glint(e, v.red, v.echo);
      if (e.atk.shape) {
        const m = fx.mark(e.atk.shape, v.red, sim.glint, e.id);
      }
      break;
    }
    case 'strike': {
      const s = v.s,
        c = v.shape;
      if (c && c.t === 'arc') {
        fx.slash(c.x, 1.05, c.z, c.a0, c.r, c.a, s.flip ? -1 : 1, s.red ? 0xff1f3d : col, { w: 1.15, T: 0.3 });
        A.play('swing', { n: 0, k: e.k });
      }
      if (c && c.t === 'line') {
        A.play('swing', { n: 2, k: e.k });
        fx.pierce(c.x, 1, c.z, c.a0, c.len, s.red ? 0xff1f3d : col, Math.min(0.9, c.w * 0.5), 0.26);
        fx.burst(c.x + Math.sin(c.a0) * c.len * 0.8, 1, c.z + Math.cos(c.a0) * c.len * 0.8, 6, c.a0, 0.5, 9, 0xffffff, {
          s: 0.06,
          T: 0.2,
          g: 0,
          up: 1,
        });
      }
      if (c && c.t === 'disc') {
        A.play('boom');
        fx.ring(c.x, c.z, 0.4, c.r * 1.15, 0.35, s.red ? 0xff1f3d : 0xffc400, 0.5);
        fx.burst(c.x, 0.2, c.z, 16, 0, TAU, 7, PAL[world.id].edge, { up: 5, s: 0.13 });
        sh(0.35);
      }
      if (s.proj) A.play('shot');
      if (s.ring) {
        A.play('gong');
        sh(0.15);
      }
      break;
    }
    case 'dash':
      A.play('dash');
      fx.burst(v.x, 0.3, v.z, 9, v.a + Math.PI, 1, 5, 0x5b2a9d, { spl: 1, s: 0.14, up: 2 });
      you.kick(-3);
      break;
    case 'slip':
      A.play('slip');
      float('slip', p.x, p.z, 'good');
      slow = 0.45;
      slowT = 0.12;
      break;
    case 'break':
      A.play('break');
      A.sting('break');
      fx.ring(e.x, e.z, 0.4, 3, 0.4, 0xffffff, 0.5, 0.9);
      fx.burst(e.x, 1.3, e.z, 24, 0, TAU, 9, 0xffe45c, { s: 0.1, up: 5 });
      sh(0.5);
      slow = 0.3;
      slowT = 0.28;
      break;
    case 'eat':
      A.play('eat');
      break;
    case 'bite':
      A.play('bite', { k: e && e.k });
      fx.burst(e.x, 1.1, e.z, 30, p.a, 4, 8, col, { spl: 1, s: 0.17, up: 6 });
      sh(0.5);
      you.kick(6);
      break;
    case 'kill':
      A.play('kill', { k: e.k });
      fx.burst(e.x, 1, e.z, 22, v.a, 2.4, 9, col, { spl: 1, s: 0.17, up: 5 });
      fx.splat(e.x, e.z, 0.9, col);
      break;
    case 'spawn':
      fx.ring(e.x, e.z, 0.2, e.d.r * 2.4, 0.6, INKCOL[e.k], 0.3);
      break;
    case 'phase':
      A.play('gong');
      A.music(e.k, 3);
      fx.ring(e.x, e.z, 0.5, 6, 0.7, INKCOL[e.k], 0.7);
      sh(0.5);
      banner(upper.phaseName(e) || depths.phaseName(e), '', 2);
      break;
    case 'tech':
      A.play('tech', { id: v.id });
      if (v.id === 'abbot') {
        fx.ring(p.x, p.z, 0.4, 5, 0.45, 0x7de3ff, 0.9);
        fx.ring(p.x, p.z, 0.2, 3.4, 0.5, 0xffffff, 0.4, 1);
        sh(0.45);
      }
      if (v.id === 'reed') {
        fx.burst(p.x, 1, p.z, 20, v.a, 0.4, 16, 0x7de3ff, { g: 0, T: 0.3, up: 0.5 });
        sh(0.3);
      }
      if (v.id === 'cook') {
        fx.ring(p.x, p.z, 0.3, 3.4, 0.5, 0xffc93d, 0.6);
        sh(0.25);
      }
      if (v.id === 'puppet') {
        fx.ring(p.x, p.z, 9, 1.5, 0.35, 0xff7fb4, 0.4);
        sh(0.4);
      }
      if (v.id === 'thread') fx.ring(p.x, p.z, 0.3, 2.4, 0.5, 0xff5fa8, 0.4);
      you.kick(4);
      break;
    case 'selfcut':
      fx.slash(v.x, 1.05, v.z, v.a, 2.3, 2.4, Math.random() < 0.5 ? 1 : -1, 0xff5fa8, { T: 0.22 });
      self.x = v.x;
      self.z = v.z;
      self.a = v.a;
      self.t = 0.4;
      A.play('swing', { n: 1 });
      break;
    case 'reverb':
      fx.ring(v.x, v.z, 0.4, 3, 0.35, 0x7de3ff, 0.4);
      break;
    case 'pop':
      fx.burst(v.x, 1, v.z, 8, 0, TAU, 5, 0xffe45c, { s: 0.08 });
      break;
    case 'boom':
      A.play('boom');
      fx.ring(v.x, v.z, 0.3, v.r * 1.2, 0.35, 0xff1f3d, 0.5);
      fx.burst(v.x, 0.3, v.z, 14, 0, TAU, 4, 0xffc93d, { up: 9, s: 0.14, T: 0.6 });
      sh(0.2);
      break;
    case 'tele':
      fx.burst(v.x, 1.4, v.z, 16, 0, TAU, 5, INKCOL.lamp, { g: -3, T: 0.5 });
      break;
    case 'again': {
      const c = v.shape;
      if (c.t === 'arc') {
        fx.slash(c.x, 1.05, c.z, c.a0, c.r, c.a, 1, 0xffffff, { w: 1, T: 0.3 });
        A.play('swing', { n: 1 });
      } else if (c.t === 'line') {
        fx.pierce(c.x, 0.9, c.z, c.a0, c.len, c.len > 20 ? 0xff7fb4 : 0xffffff, c.len > 20 ? 0.4 : 0.6, 0.3);
        A.play('heavy');
        sh(0.2);
      } else {
        fx.ring(c.x, c.z, 0.3, c.r * 1.1, 0.3, 0xffffff, 0.4);
        A.play('boom');
      }
      break;
    }
    case 'taut':
      A.play('red');
      break;
    case 'lampfire':
      A.play('shot');
      if (v.x != null) {
        fx.star(v.x, 1.1, v.z, 1, 0xffc400, 0, 0.6, cam);
        A.play('hit');
      }
      break;
    case 'husk':
      fx.ring(v.x, v.z, 0.3, 2.4, 0.32, 0x9a5bff, 0.5);
      fx.burst(v.x, 1, v.z, 20, 0, TAU, 7, 0x5b2a9d, { spl: 1, s: 0.14 });
      A.play('boom');
      break;
    case 'charge':
      A.play('charge');
      break;
    case 'empty':
      A.play('empty');
      $('pips').classList.remove('no');
      void $('pips').offsetWidth;
      $('pips').classList.add('no');
      break;
    case 'heal':
      A.play('heal');
      float('+' + v.n, p.x, p.z, 'good');
      break;
    case 'hearts':
      banner('Another heart starts', '', 1);
      A.play('gong');
      break;
    case 'clear':
      onClear();
      break;
    case 'kneel':
      A.play('break');
      fx.ring(e.x, e.z, 0.4, 7, 0.9, 0xffffff, 0.9);
      sh(0.8);
      fx.marks.forEach((m) => (m.userData.kill = 1));
      onKneel();
      break;
    case 'dead':
      A.play('break');
      fx.burst(p.x, 0.8, p.z, 50, 0, TAU, 8, 0x7a3bd0, { spl: 1, s: 0.18, up: 6 });
      onDead();
      break;
  }
}
// star that flashes on the weapon at the start of every glint
const starG = (() => {
    const s = new THREE.Shape(),
      n = 4;
    for (let i = 0; i < n * 2; i++) {
      const a = (i / (n * 2)) * TAU,
        r = i % 2 ? 0.12 : 1;
      s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
    return new THREE.ShapeGeometry(s);
  })(),
  stars = Array.from({ length: 5 }, () => {
    const m = new THREE.Mesh(
      starG,
      new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false, transparent: true, toneMapped: false }),
    );
    m.visible = false;
    m.renderOrder = 9;
    m.frustumCulled = false;
    scene.add(m);
    return { m, t: 9 };
  });
// with patterned marks a red warning is a different shape as well
const triG = new THREE.CircleGeometry(0.85, 3, Math.PI / 2);
let si = 0;
function glint(e, red, echo) {
  const s = stars[(si = (si + 1) % 5)];
  s.t = 0;
  s.e = e;
  s.echo = echo;
  s.m.geometry = red && opt.marks ? triG : starG;
  s.m.material.color.set(red ? 0xff1f3d : 0xffffff);
}
const self = { x: 0, z: 0, a: 0, t: 0 };
let selfRig = null;

// ---------------------------------------------------------------- hud
const bars = new Map();
let lastH = '',
  progK = '';
function hud() {
  const on = !!run && ['fight', 'wait', 'dead', 'reward'].includes(mode) && panel !== 'fuse';
  $('hud').classList.toggle('on', on);
}
const danger = () => !!run && mode === 'fight' && sim.p.hp < sim.p.max * 0.3 && sim.p.st !== 'dead';
function tickHud() {
  const p = sim.p;
  hud();
  $('hp-f').style.transform = `scaleX(${clamp(p.hp / p.max, 0, 1)})`;
  $('hp-g').style.transform = `scaleX(${clamp(p.hp / p.max, 0, 1)})`;
  $('hp').style.width = `${Math.min(270, p.max * 1.7)}px`;
  $('hud').classList.toggle('low', danger());
  const key = [
    Math.ceil(p.hp),
    p.max,
    sim.meterCap,
    p.tech,
    Object.keys(p.fork).length,
    p.techs.length,
    I.device,
    tut ? 1 : 0,
  ].join();
  if (key !== lastH) {
    lastH = key;
    tx($('hp-n'), `${Math.ceil(p.hp)}`);
    $('pips').replaceChildren(
      ...Array.from({ length: sim.meterCap }, () => {
        const b = el('b');
        b.append(el('i'));
        return b;
      }),
    );
    const art = Fg.artName(p, p.tech) + p.techs.length,
      n = $('tech-n');
    if (n.dataset.k !== art) {
      n.dataset.k = art;
      tx(n, p.techs.length > 1 || tut ? Fg.artName(p, p.tech) : ''); // the only one there is needs no name
      n.style.animation = 'none';
      void n.offsetWidth;
      n.style.animation = '';
    }
    const L = I.LABEL[I.device];
    tx($('tech-k'), I.device === 'touch' ? '' : L.tech + (p.techs.length > 1 ? ` · ${L.swap}` : ''));
  }
  [...$('pips').children].forEach((b, i) => {
    const v = clamp(p.meter - i, 0, 1);
    b.firstChild.style.transform = `scaleY(${v})`;
    b.classList.toggle('full', v >= 1);
  });
  {
    const pk = run ? [run.floor, run.room, run.rush, rooms(run), run.upper && run.upper.f].join() : '';
    if (pk !== progK) {
      progK = pk;
      $('prog').replaceChildren(
        ...(pell.on
          ? pell.dots()
          : !run || run.rush || run.below || run.road || tut
            ? []
            : run.upper
              ? [0, 1, 2, 3].map((i) => el('i', (i < run.room ? 'done' : i === run.room ? 'now' : '') + (i === 3 ? ' m' : '')))
              : run.floor < 4
                ? wide.dots(run)
                : []),
      );
    }
  }
  const M = sim.enemies.find((e) => e.master);
  $('boss').classList.toggle('on', !!M && mode === 'fight');
  if (M) {
    tx($('boss-n'), M.d.name);
    $('boss-f').style.transform = `scaleX(${clamp(M.hp / M.max, 0, 1)})`;
    $('boss-p').style.transform = `scaleX(${clamp(M.post / M.postMax, 0, 1)})`;
    $('boss').classList.toggle('brk', M.st === 'broken');
  }
  const seen = new Set();
  for (const e of sim.enemies) {
    if (e.st === 'dead' || e.st === 'kneel' || e.spawnT > 0 || e.y < -1) continue;
    const br = e.st === 'broken' && !e.bit;
    if (e.master && !br && (e === M || !ring.on)) continue;
    seen.add(e.id);
    let b = bars.get(e.id);
    if (!b) {
      b = el('div', 'eb');
      b.append(el('i'), el('u'), el('em', '', pell.word(e) || depths.eatWord(e) || (e.hunter || e.k === 'kid' ? 'BITE' : 'EAT')));
      if (e.elite) b.append(el('s', '', `${TRAITS[e.elite]} ${e.d.name}`));
      $('floats').append(b);
      bars.set(e.id, b);
    }
    const q = proj(
      e.x,
      e.elite ? 3.3 : e.k === 'spear' ? 3 : e.master ? 3.6 : e.k === 'clam' ? 1.7 : e.k === 'nurse' ? 3 : 2.3,
      e.z,
    );
    b.style.transform = `translate(${q[0]}px,${q[1]}px)`;
    b.children[0].style.setProperty('--v', clamp(e.hp / e.max, 0, 1));
    b.children[1].style.setProperty('--v', clamp(e.post / e.postMax, 0, 1));
    b.classList.toggle('br', br);
    b.classList.toggle('ms', !!e.master);
  }
  bars.forEach((b, k) => {
    if (!seen.has(k)) {
      b.remove();
      bars.delete(k);
    }
  });
  flashA = Math.max(0, flashA - 0.03);
  $('ouch').style.opacity = flashA + (danger() ? 0.22 + (still() ? 0 : 0.08) * Math.sin(clock * 5) : 0);
  A.low(danger());
  I.touchState(
    p.dash > 0,
    p.meter >= 1,
    sim.enemies.some((e) => e.st === 'broken' && !e.bit && Math.hypot(e.x - p.x, e.z - p.z) < 3.4 + e.r),
  );
  pell.hud();
}

// ---------------------------------------------------------------- frame
const ray = new THREE.Raycaster(),
  pl = new THREE.Plane(V(0, 1, 0), 0),
  hitv = V(),
  ndc = new THREE.Vector2();
function aimAt(x, y) {
  ndc.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, cam);
  if (!ray.ray.intersectPlane(pl, hitv)) return null;
  return Math.atan2(hitv.x - sim.p.x, hitv.z - sim.p.z);
}
const ARR = 1.3;
const cp = V(0, 12, 11),
  cl = V(),
  ap = V(),
  aq = V();
const frm = new Frame(),
  view = () => ({
    w: innerWidth,
    h: innerHeight,
    touch: document.body.dataset.dev === 'touch',
    left: opt.hand === 'left',
    one: opt.hand === 'one',
    size: opt.btn,
    boss: sim.enemies.some((e) => e.master),
    tip: !!tut,
  });
function camera(dt) {
  if (ring.camera(dt, cam)) return void (camera.last = null);
  if (shore.on) {
    shake = Math.max(0, shake - dt * 2.4);
    kick.multiplyScalar(Math.exp(-12 * dt));
    camera.last = null;
    return shore.camera(dt, kick, shake);
  }
  const p = sim.p,
    pt = cam.aspect < 0.8;
  let tp,
    tl,
    k = 5;
  if (cine && cine.k === 'scene') {
    tp = stage.tp.clone();
    tl = stage.tl.clone();
    k = 14;
  } else if (cine && cine.k === 'rest' && panel === 'reward') {
    p.a = 0.25 + 0.45 * Math.sin(clock * 0.7);
    tp = V(p.x, 2.5, p.z + (pt ? (passing.loud ? 23 : 15) : 9));
    tl = V(p.x, 1.25, p.z);
    k = 7;
  } else if (cine && cine.k === 'rest') {
    // between fights the camera sits down and looks at the place
    tp = V(p.x * 0.6 + 0.8 * Math.sin(clock * 0.1), pt ? 3 : 2.3, p.z + (pt ? 13 : 8.5));
    tl = V(p.x * 0.6, pt ? 4.4 : 2.6, p.z - 9);
    k = 2.6;
  } else if (cine && cine.k === 'grow') {
    tp = V(p.x - 1.1, 2.1, p.z + (pt ? 8.4 : 5.6));
    tl = V(p.x, pt ? 1.0 : 1.15, p.z);
    k = 9;
  } else if (cine && cine.k === 'fuse') {
    // close, and a little below you, with room for the words underneath
    // while you turn round once to be looked at
    p.a = 0.35 + clock * 0.9 - (cine.t0 ??= clock) * 0.9;
    tp = V(p.x + 0.6, 4.1, p.z + (pt ? 9.4 : 7.4));
    tl = V(p.x, pt ? 0.1 : 0.5, p.z);
    k = 5;
  } else if (cine && cine.k === 'beach') {
    tp = V(p.x + 2.6 * Math.sin(clock * 0.1), 1.6, p.z + 7.5);
    tl = V(p.x, pt ? 0.2 : 0.75, p.z);
    k = 2;
  } else if (cine && (cine.k === 'master' || cine.k === 'kneel')) {
    cine.t = (cine.t || 0) + dt;
    const e = cine.e,
      s = Math.sin(cine.t * 0.12) * 1.5;
    const bg =
        {
          abbot: 1.5,
          first: 1.25,
          lamp: 1.12,
          reed: 1.15,
          cook: 1.35,
          puppet: 1.35,
          toad: 1.3,
          moth: 1.3,
          pell: 0.85,
          nobody: 1.5,
          horse: 1.5,
          pen: 1.4,
          house: 2.15,
          rest: 1.75,
          ...CAM.bg,
        }[e.k] || 1,
      hh =
        {
          abbot: 2.0,
          reed: 2.0,
          lamp: 2.1,
          first: 1.8,
          puppet: 2.7,
          cook: 1.8,
          toad: 1.7,
          moth: 2.2,
          pell: 1.35,
          nobody: 2.5,
          horse: 2.3,
          pen: 1.9,
          house: 3.3,
          rest: 2.5,
          ...CAM.hh,
        }[e.k] || 1.8;
    if (cine.k === 'kneel') {
      const far = cine.far || { ...CAM.far, horse: 1.18, pen: 1.12, house: 1.5 }[e.k] || 1;
      tp = V(e.x - 1.3 + s, 2.0, e.z + 9.2 * (pt ? 2.25 : 1) * far);
      tl = V(
        e.x - 1.3,
        (panel === 'choice' ? (pt ? -3.1 : innerHeight < 480 ? 0 : -0.9) : pt ? -1.4 : 0.35) * far + (cine.up || 0),
        e.z,
      );
      k = 4;
    } else {
      tp = V(e.x + (pt ? 0 : -1.4 * bg) + s, 1.5 * bg, e.z + 7.6 * bg * (pt ? 1.62 : 1));
      tl = V(e.x - (pt ? 0 : 1.75 * bg), pt ? hh - 0.72 * bg : hh, e.z);
      k = 4;
    }
  } else {
    frm.update(sim, dt, view());
    focus.set(frm.x, 0, frm.z);
    tp = V(frm.x + DIR[0] * frm.L, 0.6 + DIR[1] * frm.L, frm.z + DIR[2] * frm.L);
    tl = V(frm.x, 0.6, frm.z);
    k = 40; // it has already been smoothed
    if (pay.fin && pay.fin.t > 0.09 && !still()) (pay.finCam(tp, tl, pt), (k = 30));
    else pay.camera(tp, tl, dt);
    if (arr > 0) {
      // come in low, see where you are, then rise to the fight
      if (arr === ARR) camera.last = 0;
      arr -= dt;
      const u = clamp(arr / (ARR - 0.35), 0, 1),
        e = u * u * (3 - 2 * u);
      tp.lerp(ap.set(p.x * 0.3, pt ? 3.4 : 2.7, pt ? 15 : 10.6), e);
      tl.lerp(aq.set(0, pt ? 4.6 : 3.9, -12), e);
      k = 60;
    }
  }
  if (cine !== camera.last) {
    cp.copy(tp);
    cl.copy(tl);
    camera.last = cine;
  }
  const r = 1 - Math.exp(-k * dt);
  cp.lerp(tp, r);
  cl.lerp(tl, r);
  shake = Math.max(0, shake - dt * 2.4);
  const q = shake * shake * 0.9;
  kick.multiplyScalar(Math.exp(-12 * dt));
  if (still()) kick.set(0, 0, 0);
  cam.position.copy(cp).add(kick);
  cam.position.x += (Math.random() - 0.5) * q;
  cam.position.y += (Math.random() - 0.5) * q;
  cam.lookAt(cl.x + kick.x, cl.y, cl.z + kick.z);
  if (coast.roll && !shore.on && mode !== 'climb') cam.rotateZ(coast.roll);
  // tip down so the picture sits above the words
  const low = innerHeight < 480;
  if (cine && cine.k === 'scene' && (panel === 'cards' || panel === 'ending')) cam.rotateX(low ? -0.12 : -0.075);
  if (cine && cine.k === 'kneel' && panel && low) cam.rotateX(-0.1);
}
// what to grow: you stand where there is no paper (menucards.js), and turn a little to be looked at
const off = [0, 0];
function aside(dt) {
  const on = panel === 'reward' && cine && cine.k === 'rest',
    pt = cam.aspect < 0.9,
    k = 1 - Math.exp(-(still() ? 99 : 7) * dt);
  off[0] += ((on && !pt ? 0.325 : 0) - off[0]) * k;
  off[1] += ((on ? (pt ? (passing.loud ? -0.4 : -0.31) : 0.02) : 0) - off[1]) * k;
  if (Math.hypot(...off) < 0.002) return void (cam.view && cam.view.enabled && cam.clearViewOffset());
  cam.setViewOffset(innerWidth, innerHeight, -off[0] * innerWidth, -off[1] * innerHeight, innerWidth, innerHeight);
}
const orbM = (() => {
  const g = new THREE.SphereGeometry(0.32, 12, 10);
  return (own) => {
    const m = new THREE.Group();
    m.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: own ? 0x7de3ff : 0xffc400, toneMapped: false })));
    const o = new THREE.Mesh(
      g,
      new THREE.MeshBasicMaterial({ color: own ? 0x1c0a56 : 0xa8102e, side: THREE.BackSide, toneMapped: false }),
    );
    o.scale.setScalar(1.4);
    m.add(o);
    const c = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }));
    c.scale.setScalar(0.5);
    c.position.y = 0.2;
    m.add(c);
    return m;
  };
})();
const waveG = (() => {
  const g = new THREE.RingGeometry(1.0, 1.6, 24, 1, -Math.PI * 0.5 - 1.1, 2.2);
  g.rotateX(-Math.PI / 2);
  g.rotateY(Math.PI);
  return g;
})();
function field(dt) {
  // shots, rings and falling lamps
  const L = sim.shots;
  while (shotM.length < L.length) {
    shotM.push(null);
  }
  for (let i = 0; i < shotM.length; i++) {
    const s = L[i];
    let m = shotM[i];
    const ty = s
      ? s.rally || s.mail
        ? 'l'
        : s.wave
          ? 'w'
          : s.own
            ? FF.kindOf(s) || 'o'
            : s.back && s.e.k === 'nobody'
              ? 'h'
              : 'e'
      : null;
    if (m && m.userData.ty !== ty) {
      scene.remove(m);
      m = shotM[i] = null;
    }
    if (!s) continue;
    if (!m) {
      m = s.wave
        ? new THREE.Mesh(waveG, new THREE.MeshBasicMaterial({ color: 0x7de3ff, side: THREE.DoubleSide, toneMapped: false }))
        : ty === 'l'
          ? coast.letter()
          : ty === 'h'
            ? thrownHat()
            : ty.length && 'GKNS'.includes(ty)
              ? FF.shotMesh(ty)
              : orbM(s.own);
      m.userData.ty = ty;
      m.traverse((o) => {
        o.frustumCulled = false;
      });
      scene.add(m);
      shotM[i] = m;
    }
    m.position.set(s.x, s.wave ? 0.8 : 1, s.z);
    m.rotation.y = s.a;
    if (ty === 'l') {
      coast.pose(m, s, clock, s.own ? 0x7de3ff : 0xffc400);
      continue;
    }
    if (s.wave) m.scale.setScalar(s.r / 1.25);
    if (s.back) m.scale.set(1.9, 0.5, 1.9);
    else if (!s.wave) m.scale.setScalar(1 + 0.12 * Math.sin(clock * 30));
    if (Math.random() < 0.4) fx.p(s.x, 1, s.z, 0, 0.5, 0, s.own ? 0x7de3ff : 0xffc400, 0.1, 0.3, 0);
  }
  shotM.length = L.length;
  for (const r of sim.rings) {
    let m = ringM.get(r);
    if (!m) {
      m = fx.ring(r.x, r.z, 0.4, r.max, 9, r.red ? 0xff1f3d : 0xffc400, 0.24, 0.08);
      m.userData.live = 1;
      m.material.uniforms.uRed.value = r.red ? 1 : 0;
      ringM.set(r, m);
    }
    m.material.uniforms.uR.value = r.R;
  }
  ringM.forEach((m, r) => {
    if (!sim.rings.includes(r)) {
      m.userData.dead = 1;
      ringM.delete(r);
    }
  });
  for (const z of sim.zones)
    if (!zoneM.has(z)) {
      zoneM.set(z, fx.mark({ t: 'disc', x: z.x, z: z.z, r: z.r, a0: 0 }, true, z.T, 'z'));
    }
  for (const q of sim.after) if (!afterM.has(q)) afterM.set(q, fx.mark(q.shape, q.red, q.T, 'z'));
  afterM.forEach((m, q) => {
    if (!sim.after.includes(q)) afterM.delete(q);
  });
  for (const l of sim.lamps) {
    let m = lampM.get(l);
    if (!m) {
      m = new THREE.Group();
      m.add(
        part(new THREE.SphereGeometry(0.42, 14, 10), lampMat, {}),
        part(new THREE.ConeGeometry(0.42, 0.3, 10), lampCap, { p: [0, 0.48, 0] }),
      );
      scene.add(m);
      lampM.set(l, m);
    }
    m.position.set(l.x, 1 + 0.15 * Math.sin(clock * 2 + l.a), l.z);
  }
  lampM.forEach((m, l) => {
    if (!sim.lamps.includes(l)) {
      scene.remove(m);
      lampM.delete(l);
    }
  });
  if (sim.husks.length && Math.random() < 0.6) {
    const h = sim.husks[0];
    fx.p(h.x + Math.random() - 0.5, 1, h.z + Math.random() - 0.5, 0, 1.5, 0, 0x5b2a9d, 0.28, 0.25, 0);
  }
  zoneM.forEach((m, z) => {
    if (!sim.zones.includes(z)) zoneM.delete(z);
  });
  if (sim.inks.length && Math.random() < 0.5) {
    const k = sim.inks[(Math.random() * sim.inks.length) | 0];
    fx.splat(k.x, k.z, 0.5, 0x3b1a78);
  }
  if (sim.p.lamps)
    for (let i = 0; i < sim.p.lamps; i++) {
      const a = sim.t * 4 + (i * TAU) / 5;
      fx.p(sim.p.x + Math.sin(a) * 1.3, 1.1, sim.p.z + Math.cos(a) * 1.3, 0, 0.4, 0, 0xffd23d, 0.2, 0.16, 0);
    }
}
const yq = {};
function draw(dt) {
  const p = sim.p;
  Object.assign(yq, {
    x: p.x,
    z: p.z,
    a: p.a,
    st: p.st,
    t: p.t,
    combo: p.combo,
    c: p.c,
    eatPos: p.eat,
    flash: p.gone > 0.03 ? 0.55 : p.frenzy > 0 ? 0.25 + 0.2 * Math.sin(clock * 14) : 0,
    y: p.y || 0,
    low: 0,
    sag: run && !stage.on ? clamp(0.75 - (p.hp / p.max) * 1.5, 0, 0.6) : 0, // you hang when there is not much of you left
  });
  if (stage.on) {
    stage.update(dt);
    Object.assign(yq, stage.q);
  }
  if (you.fake) {
    you.fake.t += dt;
    yq.st = 'eat';
    yq.t = you.fake.t * 0.6;
    yq.eatPos = you.fake.e;
    yq.a = Math.atan2(you.fake.e.x - p.x, you.fake.e.z - p.z);
  }
  if (you.bt) you.bt.solid = 1; // you never open up for anybody
  yq.low = shore.low;
  hits.before(dt, !stage.on && !shore.on && ['fight', 'wait', 'dead'].includes(mode));
  if (p.st === 'dead') yq.low = Math.min(0.9, p.t * 3);
  you.vis(
    !(
      p.st !== 'dash' &&
      p.st !== 'dead' &&
      p.inv > 0.3 &&
      p.st !== 'eat' &&
      p.st !== 'cast' &&
      mode === 'fight' &&
      !still() &&
      Math.floor(clock * 22) % 2 === 0
    ) && !(cine && cine.k === 'master'),
  );
  you.update(yq, dt);
  if (p.self > 0 || self.t > 0) {
    if (!selfRig) {
      selfRig = new Squid(scene, { c: { skin: 0xff5fa8, deep: 0xa8206e, tip: 0xffffff, cloth: 0x5b2a9d } });
      selfRig.k = { x: p.x, z: p.z };
    }
    self.t -= dt;
    const k = selfRig.k,
      tx0 = self.t > 0 ? self.x : p.x - Math.sin(p.a) * 1.6,
      tz = self.t > 0 ? self.z : p.z - Math.cos(p.a) * 1.6;
    k.x = damp(k.x, tx0, 16, dt);
    k.z = damp(k.z, tz, 16, dt);
    selfRig.update(
      {
        x: k.x,
        z: k.z,
        a: self.t > 0 ? self.a : p.a,
        st: self.t > 0 ? 'atk' : 'free',
        t: 0.4 - self.t,
        combo: 0,
        c: { pre: 0.05, act: 0.1, a: 2.4 },
      },
      dt,
    );
  } else if (selfRig) {
    selfRig.dispose();
    selfRig = null;
  }
  let made = 0;
  for (const e of sim.enemies) {
    let r = rigs.get(e.id);
    if (!r) {
      // while they are still coming up through the floor there is time to make them one a frame
      if (made && e.spawnT > 0.3) continue;
      made = 1;
      r = RIGS[e.k](scene);
      rigs.set(e.id, r);
    }
    // held in the moment a blade is in them, they shiver
    const jx = sim.stop > 0 && e.flash > 0.05 && !still() ? Math.sin(clock * 190) * 0.075 : 0;
    const x0 = e.x;
    e.x += jx;
    if (e.k === 'thread' && e.atk && e.atk.s.echo) {
      yq2.assign(e);
      r.update(yq2.o, dt, sim.glint);
    } else r.update(e, dt, sim.glint);
    e.x = x0; // exactly: taking it away again is not the same number
    if (e.hasEcho || (e.d.echo && !e.guest)) {
      let q = echoes.get(e.id);
      if (!q) {
        q =
          e.k === 'first'
            ? new Squid(scene, {
                size: 1.3,
                c: { skin: 0x1c0a26, deep: 0x05030f, tip: 0xff2f4e, eye: 0xffffff, cloth: 0xff2f4e },
              })
            : echoRig(scene);
        echoes.set(e.id, q);
      }
      const on = e.atk && (e.atk.s.echo || e.atk.s.both),
        o = q.o || (q.o = {});
      Object.assign(o, {
        x: e.ex,
        z: e.ez,
        y: 0,
        a: e.ea,
        st: on ? e.st : e.st === 'broken' || e.st === 'kneel' ? e.st : 'idle',
        t: e.t,
        atk: on ? e.atk : null,
        flash: 0,
        spawnT: 0,
        d: e.d,
      });
      if (e.k === 'first') {
        o.e = { st: o.st, t: o.t, atk: o.atk };
        o.st = 'x';
        o.gl = sim.glint;
        q.update(o, dt);
      } else q.update(o, dt, sim.glint);
    }
  }
  for (const e of sim.enemies)
    if (e.elite) {
      let c = crowns.get(e.id);
      if (!c) {
        c = new THREE.Group();
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * TAU;
          c.add(
            part(new THREE.ConeGeometry(0.1, 0.55, 4), crownMat, {
              p: [Math.sin(a) * 0.36, 0, Math.cos(a) * 0.36],
              r: [Math.cos(a) * 0.3, 0, -Math.sin(a) * 0.3],
            }),
          );
        }
        c.userData.b = batch({ g: c });
        scene.add(c);
        crowns.set(e.id, c);
      }
      c.visible = e.st !== 'dead';
      c.position.set(e.x, { spear: 2.9, shell: 2.5, jelly: 2.5, eel: 1.9 }[e.k] || 2.35, e.z);
      c.position.y += 0.08 * Math.sin(clock * 3);
      c.rotation.y = clock;
      if (e.st !== 'dead' && Math.random() < 0.35)
        fx.p(e.x + (Math.random() - 0.5), 0.2, e.z + (Math.random() - 0.5), 0, 2, 0, 0xffc400, 0.09, 0.6, -2);
    }
  crowns.forEach((c, id) => {
    if (!sim.enemies.some((e) => e.id === id)) {
      uncrown(c);
      crowns.delete(id);
    }
  });
  rigs.forEach((r, id) => {
    if (!sim.enemies.some((e) => e.id === id)) {
      r.dispose();
      rigs.delete(id);
      const q = echoes.get(id);
      if (q) {
        q.dispose();
        echoes.delete(id);
      }
    }
  });
  if (npc)
    for (const n of npc.L) {
      n.o.t += dt;
      n.r.update(n.o, dt, GLINT);
    }
  for (const e of sim.enemies)
    if (e.d.nurse) {
      const r = rigs.get(e.id);
      if (r) r.mate = sim.enemies.find((o) => o.id === e.link);
    }
  if (p.boil > 0 && Math.random() < 0.7) {
    const a = Math.random() * TAU,
      q = Math.random() * 2.8;
    fx.p(p.x + Math.sin(a) * q, 0.4, p.z + Math.cos(a) * q, 0, 3, 0, 0xffffff, 0.26, 0.6, -1);
  }
  for (const e of sim.enemies)
    if (e.k === 'cook' && e.st !== 'dead' && Math.random() < 0.4)
      fx.p(
        e.x + (Math.random() - 0.5) * 1.6,
        2.9,
        e.z + (Math.random() - 0.5) * 1.6,
        0,
        1.6,
        0,
        Math.random() < 0.5 ? 0xffffff : 0xffc93d,
        0.18,
        0.8,
        -1,
      );
  for (const e of sim.enemies)
    if (e.k === 'clam' && e.y < -0.8 && Math.random() < 0.7)
      fx.burst(e.x, 0.1, e.z, 3, 0, TAU, 2, PAL[world.id].edge, { up: 3, s: 0.12, T: 0.4 });
  wet.mouth(dt);
  wet.update(dt, { on: !stage.on && (mode === 'shore' || !!run), foes: sim.enemies });
  drawBond(dt);
  depths.draw(dt, clock);
  ring.draw(dt);
  coast.draw(dt, clock);
  wide.draw(dt, clock, sim, mode === 'fight' && !!run);
  kid.draw(dt, clock);
  upper.draw(dt, clock);
  live.draw(dt, clock);
  field(dt);
  WF.draw(dt, sim);
  FF.draw(dt, sim, clock, !!run && ['fight', 'wait', 'dead'].includes(mode));
  dressed(you, dt, clock, p.fus.big ? 1.12 + Math.min(0.2, p.ate * 0.007) : 1);
  if (shore.on) (shore.draw(dt), story.draw());
  pay.update(dt);
  hits.after(dt);
  fx.update(dt * first.rate()); // while a moment is held, the mark on the ground holds with it
  for (const s of stars) {
    s.t += dt;
    const k = s.t / 0.26;
    s.m.visible = k < 1 && s.e && s.e.st !== 'dead';
    if (!s.m.visible) continue;
    const r = s.echo ? echoes.get(s.e.id) : rigs.get(s.e.id),
      q = r && (r.q || r),
      sw = q && q.sword;
    if (sw) {
      s.m.position.set(0, 0.9, 0).applyQuaternion(sw.quaternion).add(sw.position);
    } else s.m.position.set(s.e.x, s.e.y + 1.9, s.e.z);
    s.m.quaternion.copy(cam.quaternion);
    s.m.rotateZ(k * 1.2);
    s.m.scale.setScalar(Math.sin(Math.min(1, k * 1.3) * Math.PI) * 1.25);
  }
  for (const m of fx.marks)
    if (m.userData.key !== 'z') {
      const e = sim.enemies.find((q) => q.id === m.userData.key);
      if (!e || (m.userData.t < m.userData.T - 0.03 && !(e.st === 'glint'))) m.userData.kill = 1;
    }
}
const yq2 = {
  o: {},
  assign(e) {
    Object.assign(this.o, e, { st: 'idle', atk: null });
  },
};
let foot = 0;
function footfall() {
  const p = sim.p;
  for (const e of sim.enemies)
    if ((e.master || e.d.heavy) && e.st === 'idle' && e.mv > 0.6 && (e.tr = (e.tr || 0) + e.mv * DT) > 1.7) {
      e.tr = 0;
      A.play('tread', { k: e.k, x: e.x - focus.x });
    }
  if (p.st !== 'free' && p.st !== 'guard') return;
  if ((foot += Math.hypot(p.vx, p.vz) * DT) > 1.15) {
    foot = 0;
    A.play('step', { x: p.x - focus.x });
  }
}
let acc = 0,
  last = 0;
function sims(dt) {
  if (mode === 'shore') {
    if (!panel) {
      if (I.inp.smart) I.inp.atk = true;
      ring.shoreStep();
      const E = shore.step(I.inp, dt);
      E.forEach(onEvent);
      if (mode === 'shore') depths.shoreStep(E, dt);
      if (mode === 'shore') kid.shoreStep(E, dt);
      if (mode === 'shore') story.step(E);
      if (mode === 'shore') live.shoreStep(E, dt);
    }
    return;
  }
  if (
    paused ||
    mode === 'intro' ||
    mode === 'choice' ||
    mode === 'reward' ||
    mode === 'cards' ||
    mode === 'title' ||
    mode === 'wipe' ||
    mode === 'climb' ||
    mode === 'grow' ||
    mode === 'end'
  ) {
    held = held || [sim.p, ...sim.enemies].map((o) => [o, o.t]);
    sim.p.t += dt;
    for (const e of sim.enemies) e.t += dt;
    return;
  }
  unhold();
  if (slowT > 0) {
    slowT -= dt;
    if (slowT <= 0) slow = 1;
  }
  acc += Math.min(dt, 0.1) * slow * (ring.rate ?? opt.speed) * first.rate();
  if (!ring.on) sim.assist = run && !tut ? widen(sim, fallen(), opt.parry) : opt.parry;
  let n = 0;
  while (acc >= DT && n++ < 6) {
    acc -= DT;
    const i = ring.next(I.inp);
    if (!i) break;
    if (mode !== 'fight') {
      i.atk = i.dash = i.tech = i.guardP = false;
      i.mx = i.mz = 0;
    }
    if (i.cpArt != null) {
      const T = sim.p.techs;
      if (T[i.cpArt]) i.swap = (i.cpArt - T.indexOf(sim.p.tech) + T.length) % T.length;
      i.cpArt = null;
    }
    if (i.swap && sim.p.techs.length > 1) {
      const T = sim.p.techs;
      sim.p.tech = T[(T.indexOf(sim.p.tech) + i.swap + T.length) % T.length];
      A.play('ui');
      Pf.hum('tick');
    }
    i.swap = 0;
    const own = run && !tut && !ring.on && !run.kidL && !pell.on;
    if (own) grow.gate(i);
    sim.step(i);
    if (ring.on) ring.tick();
    else if (own) grow.tick(DT);
    X.listen(sim);
    if (!ringIs('two') && !ringIs('watch')) Pf.warned(sim);
    footfall();
    i.atk = i.dash = i.tech = i.guardP = false;
    if (run && mode === 'fight' && !pell.on) run.time += DT / opt.speed; // the clock on the wall, so slowing the game does not flatter a record
    const E = sim.ev;
    sim.ev = [];
    for (const v of E) onEvent(v);
    first.step(sim, i);
    if (tut && first.tick(DT)) endTut();
    kid.tick();
    live.tick();
    pell.step();
    if (mode !== 'fight' && mode !== 'wait' && mode !== 'dead') break;
  }
}
// what a frame is worth. The fight moves in sixtieths, so a screen that asks for more than that only gets hotter; a paused picture is
// drawn once; and a menu nobody has touched for a while is worked out half as often (frame, below)
let napped = 0, // frames, counted, and the time that went by in the ones that were slept through
  owed = 0;
let drawn = 0, // how many frames in a row have left the picture alone
  quietT = 0;
const worth = () => {
  if (paused && !(ring.on && ring.on.k === 'watch') && panel !== 'ph') return drawn++ < 2; // a replay or a picture being made moves by itself
  drawn = 0;
  return true;
};
const woke = () => (quietT = drawn = 0);
for (const k of ['pointerdown', 'pointermove', 'keydown', 'resize']) addEventListener(k, woke, { passive: true });
let busyT = 3, // milliseconds of work in a frame, lately
  busyN = 0,
  heavy = 0;
const lean = () => Math.max(heavy, pace.px < pace.top * 0.9 ? 1 : 0);
function frame(now) {
  requestAnimationFrame(frame);
  if (I.peek()) woke(); // a pad is looked at every time, whatever is slept through below
  const raw = (now - last) / 1000;
  if (raw < (opt.setFps === 30 ? 0.0303 : 0.0101)) return;
  last = now;
  quietT += raw;
  // most of a battery goes on frames in which nothing happens. While nobody has touched anything, only some of them are worked out at all:
  // one in five while it is paused, one in three once a menu or the shore has been left alone for a while, one in two before that
  const nap =
    ring.on || (menu.on && quietT < 20)
      ? 1
      : paused
        ? drawn > 2 && quietT > 0.4
          ? 5
          : 1
        : mode === 'fight'
          ? 1
          : quietT > 30
            ? 3
            : panel && quietT > 4
              ? 2
              : 1;
  napped = (napped + 1) % 60;
  if (napped % nap) {
    owed += raw;
    return; // and it is not a frame that went well: only one that was worked out can say that (shipshell.js)
  }
  const dt = Math.min(0.05, Math.max(0.001, raw + owed)),
    now0 = performance.now();
  owed = 0;
  step(dt, !worth());
  if (document.visibilityState === 'visible' && pace.frame(opt.setFps === 30 ? raw / 2 : raw)) {
    resize();
    A.lite(pace.px < pace.top * 0.9);
    thrift(lean());
  }
  // a slow machine is not always slow at the picture. When it is the working out that takes too long, work out less
  busyT = busyT * 0.98 + (performance.now() - now0) * 0.02;
  if (++busyN > 150) {
    const was = heavy;
    heavy = busyT > 13 ? 2 : busyT > 8.5 ? Math.max(1, heavy) : busyT < 4 ? 0 : heavy;
    if (heavy !== was) (thrift(lean()), A.lite(!!heavy), (busyN = 60));
  }
  ship.tick(raw, document.visibilityState === 'visible' && mode !== 'title' && !paused && quietT < 120 && !sets.yard.on);
  shell.beat(); // it got to the end of a frame
}
// rest: leave the picture as it is
function step(dt, rest = false) {
  if (!paused) {
    clock += dt;
    runTimers();
    tale.update(dt);
  }
  const i = I.poll(aimAt);
  if (I.device === 'pad') Pf.hand.read(i, dt, I.feel.stick);
  else Pf.hand.eye = null;
  if (i.any) woke();
  front.frame(dt, i);
  if (mode === 'wipe' && menu.on) ((i.back = i.pause = i.ok = false), (i.nav = null)); // it is on its way out
  menu.frame(dt, i);
  lard.tick(world.id);
  if (window.__etsBot && mode === 'fight' && !panel) Object.assign(i, window.__etsBot(sim));
  if (ring.keys(i, dt));
  else if (i.pause && stoppable()) {
    pause();
    i.pause = i.back = i.ok = false;
  }
  padUI.frame(i);
  if (O.busy()) I.clear();
  if (mode === 'shore') {
    if (panel === 'talk') {
      if (shore.say0.ask) {
        if (I.device === 'kb' && (i.atk || i.dash)) document.activeElement.click();
      } else if (i.ok || i.enter || i.atk || i.dash || i.tech) shore.next();
      if (panel === 'talk' && (i.pause || i.back)) shore.skip();
    } else if (!panel && i.swap && !i.wheel && shore.about.useful) shore.about.open();
    else if (!panel && i.pause) heldUI.shore();
    i.pause = false;
  }
  if (panel) {
    navUI();
    // Enter on the button is already a click
    if (panel === 'cards' && !fresh() && (i.ok || i.atk || i.dash || (i.enter && document.activeElement !== $('card-b'))))
      nextCard();
    if (panel === 'came' && (i.ok || i.atk || i.dash || i.back || (i.enter && document.activeElement !== $('cm-go'))))
      grow.skip();
    if (panel === 'minfo' && cine && cine.t > 0.5 && i.any) endIntro();
  }
  // they finish what they were saying, and you have a moment to take it in
  if (mode === 'intro' && !paused && cine && !tale.busy && cine.t > 2.6 && (cine.rest = (cine.rest || 0) + dt) > 0.9) endIntro();
  if (mode === 'grow' && i.any) pay.hurry();
  if (mode === 'climb' && (stage.t > stage.d.T || (stage.t > 0.15 && i.any))) wipe(floorIntro);
  first.frame(i, paused ? 0 : dt);
  if (panel || (mode !== 'fight' && mode !== 'shore')) {
    i.atk = i.dash = i.tech = i.guardP = false;
    i.swap = 0;
    i.cpArt = null;
  }
  sims(dt);
  Pf.frame(dt, { sim, mode, paused, panel, two: ringIs('two'), low: danger() });
  if (menu.on && !menu.world) {
    // somebody is standing beside the page, and nothing else is drawn
    menu.draw3(dt, quietT);
    A.tick();
    return I.clear();
  }
  sets.frame(dt);
  if (sets.cards.stands) {
    // which way? You are looking through a door, and nothing else is drawn (menucards.js)
    menu.stand.frame(dt, innerWidth, innerHeight);
    menu.stand.render(R);
    if (++hudT % 2 === 0) tickHud();
    A.tick();
    return I.clear();
  }
  // the tests step through hours of this with nobody looking. The picture never moves a fight, so they draw one frame in so many
  if (window.__etsDry > 1 && ['fight', 'wait', 'dead'].includes(mode) && !panel && ++hudT % window.__etsDry) return I.clear();
  if (!paused || ring.redraw()) {
    world.update(clock);
    draw(paused ? 0.001 : dt);
  }
  camera(dt);
  if (menu.world) menu.aside(cam);
  else aside(dt);
  cam.updateMatrixWorld();
  if (mode === 'fight' || mode === 'wait') seeFight(R, cam, sim, dt);
  else if (shore.on) see(R, cam, sim.p, shore.bulk(), [], dt);
  else see(R, cam, null, [], [], 1);
  world.frame(cam, mode === 'fight' && I.device !== 'touch', [sim.p, ...sim.enemies], focus.x, dt);
  if (!rest) (R.render(scene, cam), ring.ui.photoFrame());
  pay.after();
  if (++hudT % 2 === 0) tickHud();
  X.frame(paused ? 0 : dt, sim, proj);
  if (mode === 'fight' && !paused) A.follow(sim, dt);
  A.tick();
  I.clear();
}
// stopping it. Anywhere on the way up where nothing has just been decided: what has been is not to be done twice
const stoppable = () =>
  !!run && !paused && !run.over && (mode === 'fight' ? !panel : ['road', 'reward', 'doors', 'meet', 'choice', 'minfo'].includes(menu.on ? menu.top.id : panel) && !run.kidL && mode !== 'wipe' && mode !== 'wait'); // prettier-ignore
function pause() {
  if (!ring.hold()) heldUI.pause();
}
const freeze = (v) => ((paused = v), A.hush(v));
function opts() {
  menu.open('options');
}
function larder() {
  menu.open('larder');
}
function diffUI() {
  document.querySelectorAll('[data-diff]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.diff === opt.diff));
}
const saveOpt = () => store.set({ opt });
// ---------------------------------------------------------------- wiring
I.init(canvas, () => !panel && (!!run || mode === 'shore'));
const dev = (d) => {
  O.redraw();
  document.body.dataset.dev = d;
  lastH = '';
};
I.onDevice(dev);
dev(matchMedia('(pointer: coarse)').matches ? 'touch' : 'kb');
const on = (id, f) => {
  $(id).onclick = (e) => {
    A.start();
    A.play('ok');
    f(e);
    e.currentTarget && e.currentTarget.blur && e.currentTarget.blur();
  };
};
on('b-lard', larder);
on('b-marks', () => ship.marks());
on('b-opt', opts);
// from now on it is this one, and if you are on the shore it is in your hand
function carry(k) {
  setLed({ blade: k });
  if (mode !== 'shore') return;
  sim.p.blade = k;
  you.setBlade(k);
  Fg.arm(sim.p, led().mast);
  shore.build();
}
// a different one, from the menu on the shore
const pickHere = () => pickBlade(false, (k) => (carry(k), show(null)));
// a stray click at the edge of a fight must not throw the lesson away
let skipT = -9;
on('skip', () => {
  if (pell.skip() || kid.skip()) return;
  if (clock - skipT < 3) return (tx($('skip'), 'Skip lesson'), (skipT = -9), endTut());
  skipT = clock;
  tx($('skip'), 'Sure? Press again');
  later(() => tx($('skip'), 'Skip lesson'), 3000);
});
on('ch-eat', () => choose(true));
on('ch-sp', () => choose(false));
on('t-pause', () => {
  if (mode === 'shore') heldUI.shore();
  else if (stoppable()) pause();
});
on('tech', () => {
  I.inp.swap = 1;
});
for (const id of ['meet', 'choice'])
  $(id).addEventListener('click', (e) => !e.target.closest('button') && tale.busy && tale.finish());
$('card-b').onclick = nextCard;
$('cards').addEventListener('click', (e) => {
  if (e.target.id !== 'card-b') nextCard();
});
document.querySelectorAll('[data-diff]').forEach((b) => {
  b.onclick = () => {
    opt.diff = b.dataset.diff;
    saveOpt();
    diffUI();
    A.start();
    A.play('ui');
  };
});
O.mount(opt, () => (saveOpt(), (tale.plain = !opt.said)), { pace, resize });
tale.plain = !opt.said;
X.init(opt);
addEventListener('pointerdown', () => A.start());
addEventListener('keydown', () => A.start());
// they have clicked on something else, and can still see us
addEventListener('blur', () => opt.setLeave && mode === 'fight' && !panel && !paused && run && pause());
addEventListener('visibilitychange', () => {
  A.away(document.hidden);
  if (document.hidden && mode === 'fight' && !paused && run) pause();
  if (document.hidden) ship.flush();
});
self0();
function self0() {
  resize();
  title();
  // draw every effect once out of sight and keep its shader, so nothing compiles mid-fight
  warm(
    scene,
    fx,
    (g) => {
      for (const t of ['arc', 'line', 'disc']) fx.mark({ t, x: 0, z: 0, r: 1, a: 1, a0: 0, len: 1, w: 1 }, false, 1, -1);
      fx.slash(0, 0, 0, 0, 1, 1, 1, 0xffffff);
      fx.ring(0, 0, 0.1, 1, 0.3, 0xffffff, 0.2);
      fx.star(0, 0, 0, 1, 0xffffff, 0, 1, cam);
      fx.pierce(0, 0, 0, 0, 1, 0xffffff);
      FF.warmed(g);
      wet.warmed(g);
      hits.warmed(g);
      inFront(g);
      g.add(orbM(1), new THREE.Mesh(waveG, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false })));
    },
    later,
  );
  // where the browser can put its shaders together to one side, let it: the title is already up, and nothing is held still meanwhile
  let gone = 0;
  const start = () => {
    if (gone++) return;
    last = performance.now();
    requestAnimationFrame(frame);
  };
  if (!R.extensions.has('KHR_parallel_shader_compile')) return start();
  draw(0.016);
  gather();
  R.compileAsync(scene, cam).then(start, start);
  setTimeout(start, 4000);
}
window.__ets = {
  bout,
  sets,
  options: O,
  menu,
  front,
  lard,
  held: heldUI,
  // which screen is up, whichever kind it is
  get at() {
    return menu.on ? menu.top.id : panel;
  },
  wide,
  live,
  passing,
  first,
  cam,
  scene,
  get sim() {
    return sim;
  },
  get run() {
    return run;
  },
  get mode() {
    return mode;
  },
  get panel() {
    return panel;
  },
  get px() {
    return pace.px;
  },
  R,
  fx,
  frm,
  feel: Pf,
  masters: { ...ENEMIES, ...MASTERS },
  pay,
  hits,
  tale,
  babble: B,
  rigs,
  I,
  meet(id) {
    run.door = 'stranger';
    run.meet = id;
    startRoom();
  },
  audio: A,
  goto(f, r, eat = [], seats) {
    leaveShore();
    run = newRun();
    if (seats) run.seats = seats;
    run.floor = f;
    run.room = r;
    run.eaten = eat.slice();
    load();
    eat.forEach((k) => sim.p.techs.push(k));
    floorIntro();
  },
  setBlade(k) {
    sim.p.blade = k;
    you.setBlade(k);
    Fg.arm(sim.p, led().mast);
  },
  // for tests: grow these here and now. forge.grow(['root', 'long'])
  forge: {
    ...Fg,
    grow(L, pop) {
      L.forEach((id) => {
        const f = Fg.take(sim.p, id);
        if (f) wear(you, f.id, pop);
      });
    },
    reveal: (id) => GU.reveals([Fg.FUSE[id]], () => show(null)),
    ripen,
    reward,
  },
  get you() {
    return you;
  },
  doors,
  redo: startRoom,
  takeHold,
  shore,
  grow,
  depths,
  ring,
  coast,
  kid,
  story,
  // for tests: another day
  unfoldTick: () => unfold.tick('homes'),
  ship,
  unfold,
  upper,
  home,
  larder,
  pickBlade,
  setLed,
  store,
  endIntro,
  step,
  stage,
  world,
  climb,
  toTitle,
  ending,
  pell,
  get cine() {
    return cine;
  },
};
