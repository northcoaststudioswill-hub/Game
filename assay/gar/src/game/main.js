// SOOTBORN: THE ASSAY — GAR. The clerk's desk in the Spire, and the memories he opens from it.
// A run is one memory of the Assay: days of the war, the night before, then a fixed fight (the Ford,
// day nineteen: single combat for the crossing). Win or lose, it is written into the ledger.
import * as THREE from 'three';
import { faceFor } from '../char/expression.js';
import { makeRenderer, QUALITY, tick } from '../render/stage.js';
import { buildCharacter, buildCharacterAsync } from '../char/builder.js';
import { setFaceRes } from '../char/face.js';
import { setFaceCap, setMouth } from '../char/expression.js';
import { lighten, join, cloneCharacter, headOf } from '../char/crowd.js';
import { sift, figure, makeRanks, also, drift } from '../char/ranks.js';
import { makeFallen } from '../char/fallen.js';
import { KAEL, VANT, CAPTAIN, LUCAN, TEAL_CADET, VIOLET_CADET, DORIAN, CLERK } from '../char/defs.js';
import { RING_CAST, BEFORE } from '../char/before.js';
import { Baked, keyOf } from '../char/baked.js';
import { squares, facing, oct, N1, unpack, runs } from '../char/pack.js';
import { buildFord } from '../world/ford.js';
import { bakeStill } from '../world/surfaces.js';
import { Fighter } from './fighter.js';
import { FightCamera } from './camera.js';
import { DuellistAI, CadetAI, FistAI } from './ai.js';
import { resolve, feedback, HookLine, hooked } from './combat.js';
import { Input } from './input.js';
import { UI } from './ui.js';
import { FX } from './fx.js';
import { Audio } from './audio.js';
import { Voice } from './voice.js';
import { welcome } from './welcome.js';
import { accountsMenu } from './accounts.js';
import { makeRing, ringTally, ringDone } from './ringplay.js';
import { Animator } from '../anim/animator.js';
import { runPose, idleLayer } from '../anim/moves.js';
import { lerpPose, addPose } from '../anim/rig.js';
import { FIGHT, CALLS } from './fightlines.js';
import { lieOf } from './lying.js';
import { Cape } from '../anim/cloth.js';
import { buildHub } from './hub.js';
import { makeInserts, loaf } from '../world/inserts.js';
import { CARRIED } from './glimpse.js';
import { galleryFigures, bearing, easy, restless } from '../char/gallery.js';
import { waits, turned, heeds, mutters, starts, temperOf, TEMPERS } from '../char/manners.js';
import { makeRecall, posesFor, BEFORE_MEMORIES, EXTRAS } from './recall.js';
import { BOSSES, PART2 } from './bosses.js';
import { STACKDAY } from './stackday.js';
import { LOD } from '../char/lod.js';
import { lean as leanScene } from '../render/lean.js';
import { note as bookNote, story as bookStory, scene as bookScene, roster as bookRoster, nightWhere as bookWhere } from './book.js';
const rosterOf = (L) => { bookHubScenes(); return bookRoster(L); };
import { STACK } from '../world/stack.js';
import { ISLE, RIVER } from '../world/terrain.js';
import { ISLAND } from '../world/isle.js';
import { CAMP } from '../world/campsite.js';
import { tread, treadClear, treadTick } from '../world/trample.js';
import { NIGHTS } from './nights.js';
import { KEEP } from '../world/keep.js';
import { ASSAYER, ASSAY2, FOLK_OWN, AUDITOR, WARDEN_POST, KESTREL_STACK } from '../char/assay2.js';
import { kitFor } from '../char/kit.js';
import { MEMORIES, memory, newMods, loadLedger, saveLedger, clearLedger, checkpoint, dropCheckpoint, resumeRun, accounts, currentAccount, useAccount, makeAccount, renameAccount, deleteAccount, ARENAS, FOES, ALLY, allyOf, newRun, roomTotal, offer, closeRun, recallBefore, howLocked, CALENDAR, dayWord, HOUR_WORD } from './run.js';

const Q = new URLSearchParams(location.search);
const touchy = matchMedia('(pointer: coarse)').matches;
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
let qName = Q.get('q') || store.get('gar.quality') || (touchy && Math.min(innerWidth, innerHeight) < 820 ? 'mobile' : 'high');
if (qName === 'mobile') LOD.from = 1;   // the finest of the lighter lists is as long as the body: a phone has not the room
setFaceRes(qName === 'mobile' || qName === 'test' ? 512 : 1024);   // see char/face.js
setFaceCap(qName === 'mobile' ? 10 : Infinity);   // a phone keeps ten painted faces a person (Kael keeps all of his)
const PRESET = {
  high: { r: QUALITY.high, world: 1, char: 0.75, shadow: 2048, watchers: true, line: [8, 3], crowd: 0.36 },
  mobile: { r: { ...QUALITY.mobile, pixelRatio: 1.25 }, world: 0.55, char: 0.55, shadow: 1024, watchers: false, line: [6, 2], crowd: 0.38 },
  // headless checks: everything coarse, nothing soft
  test: { r: { pixelRatio: 0.5, shadow: 512, aa: false, shadowType: THREE.BasicShadowMap }, world: 0.3, char: 0.45, shadow: 512, watchers: false, noShadow: true, line: [6, 2], crowd: 0.6 },
}[qName] || null;
const P = PRESET || { r: QUALITY.high, world: 1, char: 0.75, shadow: 2048, watchers: true, line: [8, 3], crowd: 0.36 };

// canon text (sootborn/src/ff.js, the Ford; STORY_BIBLE v0.54 for the second wind)
const TEXT = {
  card: ['FOUR YEARS AFTER THE FURNACE', 'The Assay. Day nineteen.'],
  intro: [['THE FORD', 'THE ASSAY. DAY NINETEEN.'], [null, 'CAPTAIN VANT OFFERED SINGLE COMBAT FOR THE CROSSING. HE HAS NEVER LOST ONE.'], [null, 'NEITHER HAVE I. I HAVE ONLY EVER LOST ONE THING.']],
  taunt: ['WHO TRAINED YOU?', 'YOU FIGHT LIKE A MINER!', 'YIELD, BOY!'],
  voiceAt: [[1, 'VANT IS THE BEST BLADE IN HOUSE TEAL. HE HAS NEVER ONCE BEEN HUNGRY.'], [11, 'MARA USED TO SAY: AIM IT UP, NOT SIDEWAYS. I AM AIMING, MARA.'], [26, 'EVERY NIGHT I WASH THE ACCREDITED OFF MY HANDS AND CHECK THAT THE SOOT IS STILL THERE.']],
  hurt: 'HE HITS LIKE A TALLYMAN. I HAVE BEEN HIT BY TALLYMEN.',
  fury: 'I DO NOT SPEND IT UP HERE. I BROUGHT IT UP THE LIFT WITH ME, AND I BANK IT.',
  half: 'HE IS AFRAID NOW. NOBODY EVER TAUGHT THEM WHAT TO DO WITH THAT.',
  second: 'Every breath I take is hers. So I get up.', second2: 'They opened my bones so that I could stand here. So I stand.',
  fin: ['THE CROSSING', 'ELEVEN STEPS ACROSS A RIVER', 'I NEVER LEARNED TO SWIM'],
  win: 'THE FORD IS OURS',
  outro: [[null, 'THEY ALL HAVE HER EYES. I CHECK. EVERY TIME.'], [null, 'ON THE RIDGE, SOMEONE IS WATCHING.'], [null, 'LUCAN AUREL. THE HIGH AUDITOR HAD A SON.'], ['NOT YET.', null]],
};
// The Pairing, quoted from the canon fight; nothing here is new in Kael's voice.
const PAIRING = {
  intro: ['THE ASSAY. THE FIRST NIGHT. THEY SEAL THE ONES NOBODY PAID FOR IN BY TWOS.', 'DORIAN ALDANE. HE SHARED HIS BREAD ON THE LIFT UP. HE IS THE YOUNGEST ONE HERE.', 'A VOICE FROM THE GALLERY: ONE OF YOU LEAVES THIS ROOM A CADET.', 'I DID NOT COME UP HERE TO BE KIND.'],
  taunt: ['I DO NOT WANT TO.', 'PLEASE.', 'WHO IS THIS FOR?'],
  voiceAt: [[1, 'HE SHARED HIS BREAD ON THE LIFT UP. HE ASKED ABOUT MY FAMILY. I LIED WELL.'], [13, 'HE IS NOT BAD AT THIS. SOMEBODY LOVED HIM ENOUGH TO PAY FOR LESSONS.'], [26, 'UP IN THE GALLERY THEY ARE KEEPING SCORE.']],
  hurt: 'GOOD. MAKE IT EASIER FOR ME.', fury: 'I SAID HER NAME UNTIL IT WAS THE ONLY THING IN THE ROOM.', half: 'HE HAS STOPPED TRYING TO WIN. HE IS ONLY TRYING TO LAST.',
  win: 'ONE COMES OUT',
  outro: ['HE SAID: I HOPE SHE WAS WORTH IT. I HAD NOT TOLD HIM THERE WAS A SHE.', 'THEY CARRIED HIM OUT BY THE OTHER DOOR. NOBODY SAYS WHERE IT GOES.', 'SEREN WOULD NOT HAVE KNOWN ME. THAT WAS THE PRICE OF THE DOOR.'],
};
// The opening: what the Assay is and where he is. Kael's own narration from the canon opening, quoted; the plates are place names from the bible.
const PLATES = ['home', 'seren', 'furnace', 'kael', 'table', 'auditor', 'auditor2', 'invoice'];   /* the stills (plates/), fetched behind the card */
const OPENING = [
  { cap: 'MY NAME IS KAEL BRENNICK. UP HERE THEY KNOW ME BY ANOTHER.', where: ['The valley', 'Above the rock · the Assay'], shot: [[[12, 9, 20], [-8, 1.5, 0]], [[6.4, 4.4, 15.2], [-1.2, 1.4, 4.6]]] },   // and down to him, standing in it (OURS)
  { cap: 'THE ACCREDITED RULE THE AIR. ONCE A YEAR THEY SEND THEIR CHILDREN INTO A VALLEY TO LEARN WHICH OF THEM DESERVE TO.', where: ['Teal\'s island', 'The vent stack · drawn from Riser Nine'], shot: [[[-14, 6, 10], [-26, 5.5, 0]], [[-14.8, 6.6, 10], [-26, 7.2, 0]]] },
  { cap: 'TWELVE HOUSES. REAL STEEL. ASSAYERS ON THE DAIS WRITE DOWN WHO IS WORTH KEEPING. THEY CALL IT THE ASSAY.', where: ['The board', 'Positions are provisional. Debts are not.'], shot: [[[3.6, 1.5, 11.2], [6.6, 1.95, 7.6]], [[4.0, 1.55, 10.6], [6.6, 1.9, 7.6]]] },
  { cap: 'I WAS NOT BORN ONE OF THEM. I WAS BORN SIX TIERS UNDER THEIR FEET. THEY BURNED MY WIFE FOR A CRIME THAT WAS MINE.', where: ['House Violet', 'Forty on the roll · no patron'], kael: [3.0, 1.0] },
  { cap: 'SO I LET MYSELF BE CUT INTO THEIR SHAPE AND CAME UP THE LIFT TO TAKE THEIR WORLD APART FROM INSIDE IT.', kael: [2.2, -0.5] },
  { cap: 'THEY THINK I AM ONE OF THEM.', kael: [1.35, 0.3] },
];
// Lines he says once a fight, the first time he uses the move (canon: the old game's voice for the roar and the ram)
const CANON_VOICE = { roar: 'THEY TAUGHT ME TO KNEEL QUIETLY. I UNLEARNED IT.', ram: 'A VALVE RAM. IT WAS BUILT TO MOVE IRON. PEOPLE ARE EASIER.' };
// How the forms are taught on the first night. These are instructions on the screen, not lines of his.
const LESSONS = [
  { id: 'move', t: 'Move', a: ['move'], s: 'Walk the room.', ai: 'hold' },
  { id: 'cut', t: 'Cut', a: ['strike'], s: 'Three cuts in a row chain into one another.', ai: 'hold' },
  { id: 'dash', t: 'Dash', a: ['dodge'], s: 'Through a blow you cannot turn. A cut out of a dash lands at once.', ai: 'hold' },
  { id: 'parry', t: 'Parry', a: ['parry'], s: 'Tap guard as his blade comes. The Turn puts you behind him, and the next cut rises. Held, the guard takes three blows.', ai: 'parry' },
  { id: 'break', t: 'Through a guard', a: ['kick', 'ram', 'heavy'], s: 'He has set his guard. A kick {kick}, the ram {ram} (hook, up close) and the Wide Cut {heavy} go through it.', ai: 'guard' },
  { id: 'breach', t: 'Breach', a: ['breach'], s: 'Blows fill the reserve. Half of it buys a Breach: guard and jump together.', ai: 'hold' },
  { id: 'fight', t: 'Now', a: null, s: 'A full reserve and the cut held {eleven} is ELEVEN. One of you leaves this room a cadet.', ai: null },
];
let renderer;
try { renderer = makeRenderer(P.r); } catch (e) { document.body.insertAdjacentHTML('beforeend', '<div style="position:fixed;inset:0;display:grid;place-items:center;padding:24px;text-align:center;color:#f2ead6;font:16px/1.6 Georgia,serif">This game needs WebGL, and this browser could not start it. Turn on hardware acceleration or try another browser.</div>'); throw e; }
if (P.noShadow) renderer.shadowMap.enabled = false;
const scene = leanScene(new THREE.Scene());
const camera = new THREE.PerspectiveCamera(36, innerWidth / innerHeight, 0.1, 400);
const ui = new UI(); ui.attach(renderer.domElement);
ui.has = (id) => !!G.ledger?.before?.includes(id); ui.fighting = () => G.mode === 'fight';   /* which memories may flash in his thoughts, and when to keep them off the fight */
// the hour of the day, and the grade that goes with it. ?hour=noon holds one hour everywhere, to compare.
const GRADE = { dawn: 'assay', morning: 'assay', noon: 'assay', overcast: 'grey', dusk: 'ford', ford: 'ford', night: 'night', golden: 'ford', mist: 'grey', rain: 'grey', thunder: 'storm' };
function setHour(name) { const h = Q.get('hour') || name; G.hour = h; G.world.setTime(h); ui.grade(GRADE[h] || 'assay'); }
const input = new Input(renderer.domElement);
// mode: load | hub | intro | fight | cine | choice.  view: which scene is drawn.  enc: duel | room | melee.
const G = { mode: 'load', view: 'valley', enc: null, t: 0, timeScale: 1, time: { hitstop: 0, slow: 0 }, paused: false, melee: false, felled: 0, hookCool: 0, dashCool: 0, cool: { wide: 0, butt: 0, ram: 0, roar: 0 }, kickN: 0, kickT: 0, kaelHits: 0, ease: 0, winds: 1, said: new Set(), started: 0,
  run: null, room: null, mods: newMods(), foes: [], ais: [], pool: [], ring: { token: null, all: [], tokens: new Set(), max: 1 },
  allies: [], vpool: [], vring: { token: null, all: [], tokens: new Set(), max: 1 }, el: null, imp: { t: 0, d: 1, two: false } };
// impact frames flash the whole picture: off for anyone who has asked their system for less motion, and switchable
G.flashes = store.get('gar.flash') ? store.get('gar.flash') === '1' : !matchMedia('(prefers-reduced-motion: reduce)').matches;
G.ledger = loadLedger();
setMouth(() => Voice.mouth());   // mouths move on the recorded voices
// a boot on the grass or in the water, by how near the lens it lands; Kael's own a little nearer than a stranger's
{ let at = 0; Fighter.heard = (kind, x, z, h, f) => { const now = performance.now(); if (h < 0.045 || now - at < 80 || G.mode === 'recall') return; const d = Math.hypot(x - camera.position.x, z - camera.position.z), k = (f === G.kael ? 0.85 : 0.6) * (1 - d / 14); if (k < 0.05) return; at = now; Audio.play(kind, k); }; }
window.GAME = G; G.audio = Audio; G.mouth = () => Voice.mouth(); G.input = input; G.ui = ui; G.say = (t, d) => say(t, d); G.foeSays = (f, t, w) => foeSays(f, t, w);
// Kael's lines queue rather than talk over each other
const vq = []; let vBusy = 0;
// ------------------------------------------------------------------------------ Kael's face
// Which face goes with each line of his (the lines are canon; which face is ours, read from who canon
// says he is: see char/expression.js). A line he narrates holds its face while it is on the screen.
const LINE_FACE = {
  'MY NAME IS KAEL BRENNICK. UP HERE THEY KNOW ME BY ANOTHER.': 'mask',
  'I WAS NOT BORN ONE OF THEM. I WAS BORN SIX TIERS UNDER THEIR FEET. THEY BURNED MY WIFE FOR A CRIME THAT WAS MINE.': 'grief',
  'SO I LET MYSELF BE CUT INTO THEIR SHAPE AND CAME UP THE LIFT TO TAKE THEIR WORLD APART FROM INSIDE IT.': 'fury',
  'THEY THINK I AM ONE OF THEM.': 'smirk',
  'I DID NOT COME UP HERE TO BE KIND.': 'set',
  'HE SHARED HIS BREAD ON THE LIFT UP. HE ASKED ABOUT MY FAMILY. I LIED WELL.': 'mask',
  'HE IS NOT BAD AT THIS. SOMEBODY LOVED HIM ENOUGH TO PAY FOR LESSONS.': 'grief',
  'UP IN THE GALLERY THEY ARE KEEPING SCORE.': 'set',
  'GOOD. MAKE IT EASIER FOR ME.': 'set',
  'I SAID HER NAME UNTIL IT WAS THE ONLY THING IN THE ROOM.': 'fury',
  'HE HAS STOPPED TRYING TO WIN. HE IS ONLY TRYING TO LAST.': 'grief',
  'HE SAID: I HOPE SHE WAS WORTH IT. I HAD NOT TOLD HIM THERE WAS A SHE.': 'grief',
  'THEY CARRIED HIM OUT BY THE OTHER DOOR. NOBODY SAYS WHERE IT GOES.': 'grief',
  'SEREN WOULD NOT HAVE KNOWN ME. THAT WAS THE PRICE OF THE DOOR.': 'mask',
  'NEITHER HAVE I. I HAVE ONLY EVER LOST ONE THING.': 'grief',
  'VANT IS THE BEST BLADE IN HOUSE TEAL. HE HAS NEVER ONCE BEEN HUNGRY.': 'set',
  'MARA USED TO SAY: AIM IT UP, NOT SIDEWAYS. I AM AIMING, MARA.': 'smirk',
  'EVERY NIGHT I WASH THE ACCREDITED OFF MY HANDS AND CHECK THAT THE SOOT IS STILL THERE.': 'set',
  'HE HITS LIKE A TALLYMAN. I HAVE BEEN HIT BY TALLYMEN.': 'smirk',
  'I DO NOT SPEND IT UP HERE. I BROUGHT IT UP THE LIFT WITH ME, AND I BANK IT.': 'fury',
  'HE IS AFRAID NOW. NOBODY EVER TAUGHT THEM WHAT TO DO WITH THAT.': 'set',
  'Every breath I take is hers. So I get up.': 'grief', 'They opened my bones so that I could stand here. So I stand.': 'strain',
  'THEY ALL HAVE HER EYES. I CHECK. EVERY TIME.': 'grief',
  'ON THE RIDGE, SOMEONE IS WATCHING.': 'set',
  'LUCAN AUREL. THE HIGH AUDITOR HAD A SON.': 'set',
  'NOT YET.': 'fury',
  'A VALVE RAM. IT WAS BUILT TO MOVE IRON. PEOPLE ARE EASIER.': 'set',
  'A ring of stones somebody laid for them. Cold.': 'mask',
};
G.lineFace = null;   // { face, until }
// A line with a thought that turns in it: the face changes on the word it turns on (OURS). [the words, the face from there]
const TURN = {
  'I WAS NOT BORN ONE OF THEM. I WAS BORN SIX TIERS UNDER THEIR FEET. THEY BURNED MY WIFE FOR A CRIME THAT WAS MINE.': [['', 'mask'], ['I WAS BORN SIX', 'set'], ['THEY BURNED', 'grief'], ['THAT WAS MINE', 'shut']],
  'SO I LET MYSELF BE CUT INTO THEIR SHAPE AND CAME UP THE LIFT TO TAKE THEIR WORLD APART FROM INSIDE IT.': [['', 'mask'], ['AND CAME UP', 'set'], ['TAKE THEIR WORLD', 'fury']],
  'THEY THINK I AM ONE OF THEM.': [['', 'smirk'], ['OF THEM', 'mask']],
  'I DID NOT COME UP HERE TO BE KIND.': [['', 'grief'], ['UP HERE', 'set']],
  'HE SHARED HIS BREAD ON THE LIFT UP. HE ASKED ABOUT MY FAMILY. I LIED WELL.': [['', 'grief'], ['I LIED', 'mask']],
  'HE SAID: I HOPE SHE WAS WORTH IT. I HAD NOT TOLD HIM THERE WAS A SHE.': [['', 'mask'], ['I HAD NOT', 'worry'], ['THERE WAS A SHE', 'grief']],
  'SEREN WOULD NOT HAVE KNOWN ME. THAT WAS THE PRICE OF THE DOOR.': [['', 'grief'], ['THAT WAS', 'mask']],
  'NEITHER HAVE I. I HAVE ONLY EVER LOST ONE THING.': [['', 'smirk'], ['I HAVE ONLY', 'mask'], ['LOST ONE', 'grief']],
  'MARA USED TO SAY: AIM IT UP, NOT SIDEWAYS. I AM AIMING, MARA.': [['', 'smirk'], ['I AM AIMING', 'set']],
  'I DO NOT SPEND IT UP HERE. I BROUGHT IT UP THE LIFT WITH ME, AND I BANK IT.': [['', 'set'], ['I BROUGHT', 'fury']],
  'Every breath I take is hers. So I get up.': [['', 'shut'], ['So I get', 'set']], 'They opened my bones so that I could stand here. So I stand.': [['', 'shut'], ['So I', 'set']],
  'THEY ALL HAVE HER EYES. I CHECK. EVERY TIME.': [['', 'grief'], ['EVERY TIME', 'mask']],
};
// when a line comes to a word of it, in seconds from its start: by the recording's length where there is one
const onWord = (t, w, d = t.length * 0.045) => Math.max(0, t.indexOf(w)) / t.length * (Voice.len(null, t) || d);
const lineFaceNow = () => { const L = G.lineFace; if (!L || L.until <= G.t) return null; let f = L.face; if (L.turn) for (const [at, x] of L.turn) if (G.t - L.t0 >= at) f = x; return f; };
function lineFace(t, d) { const f = LINE_FACE[t] || (t && t === String(t).toUpperCase() ? faceFor(t) : null);   /* his own lines are in capitals; one with no face written for it is read for one */ G.lineFace = f ? { face: f, until: d ? G.t + d : 1e9, t0: G.t, turn: TURN[t]?.map(([w, x]) => [onWord(t, w), x]) } : null; }
{ const cap = ui.caption.bind(ui), clr = ui.clearCaption.bind(ui), voice = ui.voice.bind(ui);
  ui.caption = (t, d, ...r) => { lineFace(t, d); return cap(t, d, ...r); };
  ui.clearCaption = () => { if (G.lineFace?.until >= 1e9) G.lineFace = null; return clr(); };
  ui.voice = (t, d = 3.2, ...r) => { lineFace(t, d); return voice(t, d, ...r); }; }
// what this moment asks of his face
function kaelFace() {
  const K = G.kael, a = K.state === 'action' ? K.action : null, c = a?.clip;
  if (G.el) return G.el.i >= 10 ? 'roar' : 'rage';                        // ELEVEN: the banked thing let out
  if (K.state === 'down') return (G.mode !== 'fight' && lineFaceNow()) || 'shut';   /* down, he is only his own voice: his eyes open on it */
  if (K.state === 'hit' || K.state === 'stagger') return 'hurt';
  if (K.state === 'getup') return 'strain';
  if (c) {
    if (c.name === 'Roar') return 'roar';
    const h = c.hit, heavy = c.big || c.guardBreak || c.launch;
    if (h && a.t > h[0] - 0.14 && a.t < h[1] + 0.12) return heavy ? 'shout' : 'strike';
    if (c.parry || a.name === 'turn' || (h && a.t <= h[0] - 0.14)) return 'strike';
    if (a.name === 'plunge' || a.name === 'divekick') return 'shout';
  }
  if (G.mode === 'fight' && G.ours) { let f = null; for (const [t, x] of OURS_DOWN) if (G.ours.t >= t) f = x; if (f) return f; }
  if (G.mode === 'fight') { const D = watching(); if (D) { let f = null; for (const [t, x] of WATCHED) if (D.bt >= t) f = x; if (f) return f; } }   /* they are running, and he is not glad of it */
  const L = lineFaceNow();
  if (G.mode !== 'fight') return L || 'mask';                             // among them, he wears their face
  if (L) return L;
  if (K.guarding) return 'strike';
  if (K.fury >= 100) return 'fury';
  if (K.hp < K.maxHp * 0.3) return 'strain';
  return 'set';
}
// the faces of the two men he fights who are someone (ours, read from canon): Vant has never once been hungry and
// never lost a single combat, so he fights amused until he is hurt; Dorian is sixteen, and frightened, and by the end
// "HE HAS STOPPED TRYING TO WIN. HE IS ONLY TRYING TO LAST."
// who is saying a taunt aloud, so that his mouth moves on it
const tauntBy = (f, d = 1.7, o = null) => { G.talker = { f, until: G.t + d, ...o }; };
// the face a foe says a fight line with (OURS), and the one he says it with once he is hurt: Vant is laughing until he is not;
// Dorian means every word of his. A line with no face here is read for one.
const SAY_FACE = {
  'WHO TRAINED YOU?': ['laugh', 'shaken'], 'YOU FIGHT LIKE A MINER!': ['jeer', 'stern'], 'YIELD, BOY!': ['laugh', 'fury'],
  'I DO NOT WANT TO.': ['plead'], 'PLEASE.': ['plead'], 'WHO IS THIS FOR?': ['grief'],
};
const sayFace = (f, t) => { const b = SAY_BY[f.who === 'ansa' || f.who === 'oria' ? 'vey' : f.who]?.[t]; if (b) return b; const s = SAY_FACE[t]; return s ? s[f.hp < f.maxHp * 0.5 ? s.length - 1 : 0] : faceFor(t); };
const talking = (f) => !!G.talker && G.talker.f === f && G.talker.until > G.t;
// Direction for the moments between fights (OURS): where a man looks, the face he wears, while a scene holds him.
// A cue outlasts nothing: each scene clears its own, and a fight starting clears them all.
G.cue = new Map();   // fighter -> { look: Vector3 | () => Vector3, face }
const cueOf = (f) => G.cue.get(f);
function cue(f, o) { if (!f) return; if (o === null) G.cue.delete(f); else G.cue.set(f, { ...(G.cue.get(f) || {}), ...o }); }
// a head, nodding a little on its words while it talks
const nodAt = (to, by) => { const p = to.headPos ? to.headPos() : to.clone(); if (by && talking(by)) p.y += Math.sin(G.t * 6.3) * 0.05 + Math.sin(G.t * 2.1) * 0.03; return p; };
// the faces the people after the Ford rest in and wear when they are worn down (OURS)
// The Veys share one face (cool, near bored); Lucan is his mother's smile with none of her in it; the Blade gives nothing away.
const BOSS_FACE = { ansa: ['cool', 'strain'], oria: ['cool', 'strain'], corin: ['worry', 'grief'], voss: ['cool', 'stern'], lucan: ['gentle', 'strain'], blade: ['mask', 'stern'] };
// the face each fight line is said with, read from how it is spoken (voice/cast-voices.md)
const SAY_BY = {
  vey: { 'HE IS SLOW ON THE LEFT.': 'mask', 'I HAVE HIM.': 'set', 'TOGETHER.': 'stern', 'NOW.': 'fury' },
  corin: { 'IT IS ONLY ARITHMETIC.': 'worry', 'YOU WOULD HAVE DONE THE SAME.': 'fear', 'MY FATHER OWES THEM.': 'grief' },
  voss: { 'I GRADE YOU, BOY.': 'cool', 'YOU WILL BE UNMADE FOR THIS.': 'fury', 'WHAT ARE YOU?': 'stern', 'THERE IS NO COLUMN FOR THIS.': 'aghast', 'YOU WILL BE STRUCK FROM EVERY BOOK.': 'rage', 'I AM AN ASSAYER.': 'aghast' },
  lucan: { 'YOU ARE ANGRY AT SOMEONE.': 'wonder', 'MOTHER WOULD LIKE YOU.': 'gentle', 'WHAT ARE YOU?': 'wonder', 'WHO WAS SHE?': 'wonder' },
  blade: { 'YOU WERE NOT RAISED TO THIS.': 'stern', 'I CAN SMELL THE EFFORT.': 'cool', 'WHO TAUGHT YOU THAT?': 'set' },
};
const GALLERY = new THREE.Vector3(0, 3.3, 83.8);   // the sealed room's gallery, for the two men under it to look up at
const FOE_FACES = { vant: ['cool', 'laugh', 'laugh_t', 'jeer', 'jeer_t', 'stern', 'strike', 'shout', 'hurt', 'strain'], dorian: ['worry', 'plead', 'plead_t', 'fear', 'flinch', 'hurt', 'grief', 'strain'] };
// How the two of them stand between blows (OURS: a look, not a rule; the guard under it is the same guard). Vant is easy and
// open until it stops being a game, then there is a hand on his ribs. Dorian holds what he was taught too close, puts a hand up
// when he asks, and by the end is down behind the blade.
function carriage(f) {
  const h = f.hp / f.maxHp, t = talking(f), v = f === G.vant;
  const n = v ? (h > 0.75 ? (t ? 'easyTalk' : 'easy') : h > 0.5 ? null : 'nursed') : t ? 'beg' : h > 0.5 ? 'dread' : 'last';
  f.pose = f.composed() ? n : null;   /* a blow, a parry, a fall: his own, untouched */
  if (f.stood === n) return; f.stood = n;
  const S = f.anim.moves.stances, g = S.guard0 || (S.guard0 = S.guardHigh);
  S.guardHigh = !n ? g : v ? { ...S[n], R: g.R } : S[n];
}
function foeFace(f, rest, worn) {
  const a = f.state === 'action' ? f.action : null, c = a?.clip;
  if (f.state === 'down') return 'shut';
  if (f.state === 'hit' || f.state === 'stagger') return 'hurt';
  if (f.state === 'getup') return 'strain';
  if (talking(f) && G.talker.face) return G.talker.face;   /* what he is saying is on his face, even with the blade going */
  if (c?.hit && a.t > c.hit[0] - 0.14 && a.t < c.hit[1] + 0.12) return f === G.dorian ? 'flinch' : c.big || c.guardBreak || c.launch ? 'shout' : 'strike';
  if (f.sayF && f.sayF.until > G.t) return f.sayF.face;   /* a look at her sister wears its own face while it lasts */
  if (G.mode !== 'fight') return rest;
  if (f === G.vant && f.hp < f.maxHp * 0.5 && f.hp >= f.maxHp * 0.35) return 'shaken';   /* "HE IS AFRAID NOW." */
  if (f === G.dorian && f.hp < f.maxHp * 0.5) return f.hp < f.maxHp * 0.25 ? worn : 'fear';
  return f.hp < f.maxHp * 0.35 ? worn : rest === 'cool' ? (f.hp < f.maxHp * 0.7 ? 'stern' : 'cool') : rest;
}
// one line at a time in a fight: each waits for the last to finish, with a breath between (VGAP). The audio itself
// is asked too, since a line can start late while its bundle loads; vHard keeps a stuck sound from silencing the fight
const VGAP = 0.9; let vHard = 0;
const vTalk = () => vBusy > G.t || (G.t < vHard && Voice.busy(VGAP));
function speak(t, d) { ui.voice(t, d); const v = Voice.len(null, t); vBusy = G.t + Math.max(d * 0.8, v + VGAP); vHard = vBusy + 6; }
function say(t, d = 3.2, first) { d = Math.max(d, Voice.len(null, t) + 0.3); if (vTalk()) { if (first) vq.unshift([t, d]); else if (vq.length < 2) vq.push([t, d]); } else speak(t, d); }
function pumpVoice() { if (vq.length && !vTalk()) { const [t, d] = vq.shift(); speak(t, d); } }
// What he thinks in a fight, in its order, and what is said back (OURS: when; the words are the fight's own). The first comes as the
// blades go up; the next as soon as there has been a breath since the last, and sooner the faster the other man is going down, so
// that nobody wins before he has finished a thought. Between two of his the man in front of him gets one of his own in.
function think(list, left = 1, o = {}) {
  const T = G.thoughts || (G.thoughts = { quiet: G.t - 1.6, foe: 0, f: 0 }), n = list.length, due = list.find(t => !G.said.has(t)), i = due ? list.indexOf(due) : n;
  if (vq.length || vTalk()) { T.quiet = G.t; return; }
  const fast = left < 1 - i / (n + 1), gap = (o.gap ?? 1.8) * (fast ? 0.1 : 1);   /* on top of VGAP */
  if (G.t - T.quiet < gap) return;
  if (T.foe > 0 && !(fast && left < 0.2)) { const F = G.foes.filter(f => f.hp > 0 && f.state !== 'down' && f.ai?.onTaunt && f.ai.taunted < (o.taunts ?? 3)), f = F[T.f % (F.length || 1)]; T.foe--;
    if (f) { T.f++; if (f.ai.onTaunt(f.ai.taunted) !== false) f.ai.taunted++; if (vTalk()) return; } }
  if (due) { G.said.add(due); say(due, 3.6); T.foe = 1; }
  else if (G.t - T.quiet > 5) { T.foe = 1; T.quiet = G.t - gap; }   /* nothing left to think: the other man goes on talking, now and then */
}
// and he is not put down in the middle of one: with lines still to come, what Kael lands on him past this share of his strength
// counts for a quarter, and well past it for next to nothing. He is holding on
// a story fight with something of its own still to say: the lines he has for a move wait for a fight that has not
const toSay = () => !!G.walk?.foe || (G.enc === 'duel' ? TEXT.voiceAt : G.room?.kind === 'pairing' && !G.room.spar ? PAIRING.voiceAt : G.room?.set && BOSSES[G.room.set] ? BOSSES[G.room.set].voice.at : []).some(v => !G.said.has(v[1]));
const PACE = [0.88, 0.6, 0.3];
function pace(D) {
  if (G.walk?.foe && D === G.walk.foe) { const n = G.walk.said, fl = [0.85, 0.7, 0.6, 0.48, 0.4, 0.34, 0.27, 0.2][n] ?? 0, h = D.hp / D.maxHp; return h > fl + 0.1 ? 1 : h > fl ? 0.35 + 6.5 * (h - fl) : Math.max(0.08, 0.35 - 2 * (fl - h)); }   /* nor Thorne before it has all been said */
  const L = D === G.dorian && G.room?.kind === 'pairing' && !G.room.spar ? [PAIRING, 'phalf'] : D === G.vant && G.enc === 'duel' ? [TEXT, 'half'] : null; if (!L) return 1;
  const i = L[0].voiceAt.filter(v => G.said.has(v[1])).length, fl = PACE[i] ?? (vq.length ? 0.16 : 0), h = D.hp / D.maxHp; return !fl ? 1 : h > fl + 0.12 ? 1 : h > fl ? 0.3 + 0.7 * (h - fl) / 0.12 : Math.max(0.05, 0.3 - 2.1 * (fl - h));   /* by degrees, not a wall */
}
// The fights with no story of their own had only steel in them. Now he thinks in those too (OURS: when. Whose words: game/fightlines.js):
// something as it begins, something for a man down, a blow turned, a guard broken, his own blood; and where nothing happens to say
// it for him, something he sees. One at a time, a breath between, none of it twice in a run, and never over a fight that has its own lines.
const warOn = () => G.mode === 'fight' && G.run && !G.walk && !G.tut && !G.el && G.kael.hp > 0 && (G.room || G.enc === 'duel') && G.room?.kind !== 'pairing' && !toSay();
const warOf = () => { if (G.war?.room !== (G.room || G.enc)) G.war = { room: G.room || G.enc, quiet: G.t, t0: G.t, n: 0, calls: {}, up: 0, last: '' }; return G.war; };
const lot = (t) => { let h = (G.run?.seed | 0) ^ 0x9e37; for (let i = 0; i < t.length; i += 3) h = Math.imul(h ^ t.charCodeAt(i), 0x01000193); return h >>> 0; };
function remark(kind, gap = 2.6, odds = 1) {
  if (!warOn()) return false; const W = warOf(); if (vq.length || vTalk() || G.t - W.quiet < gap || Math.random() > odds) return false;
  const t = FIGHT[kind].filter(x => !G.said.has(x)).sort((a, b) => lot(a) - lot(b))[0]; if (!t) return false;
  G.said.add(t); W.n++; W.last = kind; speak(t, Math.max(3, Voice.len(null, t) + 0.3)); return true;
}
function call(k) {   /* out loud, to his House: once a fight each */
  const W = warOf(), t = CALLS[k], K = G.kael; if (G.mode !== 'fight' || !G.allies.some(f => f.alive()) || W.calls[k] || vq.length || vTalk()) return false; W.calls[k] = 1;
  const v = Voice.len('Kael', t); tauntBy(K, Math.max(1.2, v), { face: 'shout' }); ui.voice(t, Math.max(1.8, v), 'Kael'); vBusy = G.t + Math.max(1.2, v) + 0.5; vHard = vBusy + 6; return true;
}
function warTick() {
  const R = G.room, W = warOf(); if (vq.length || vTalk()) { W.quiet = G.t; return; }
  const big = R.type === 'battle', up = standing(), left = R.roster.length - R.spawned, q = G.t - W.quiet, on = G.t - W.t0, mates = G.allies.filter(f => f.alive()).length; if (R.set) W.open = true;
  if (W.mates !== undefined && mates < W.mates) W.lost = G.t; W.mates = mates;
  if (big && !W.calls.with && on > 0.5) { if (call('with')) return; }
  if (!W.open && on > (big ? 1.2 : 0.8)) { if (remark(R.type, 0.35)) { W.open = true; return; } if (!FIGHT[R.type]?.some(t => !G.said.has(t))) W.open = true; }
  if (W.lost && G.t - W.lost < 5) { if (q > 0.6 && (remark('allydown', 0.6) || call('up'))) { W.lost = 0; return; } }
  if (big && W.seen !== undefined && R.spawned > W.seen && R.spawned >= R.roster.length * 0.5) { if (q > 0.8 && (call('hold') || (!R.set && remark('wave', 1.2)))) { W.seen = R.spawned; return; } } else W.seen ??= R.spawned;
  if (left <= 0 && up > 0 && up <= 2 && on > 8 && remark('few', 1.6)) return;
  if (q > (big ? 4.2 : 6)) { if (big && mates && on > 14 && remark('ally', 0)) return; remark(G.felled && W.last !== 'kill' && Math.random() < 0.3 ? 'kill' : 'mid', 0) || remark('kill', 0); }
}
// a foe's line: only into a gap, never over Kael or another foe; false says it was not said, so it is kept for later
function foeSays(f, t, who) { if (vTalk()) return false; const v = Voice.len(who, t); tauntBy(f, Math.max(1.7, v), { face: sayFace(f, t), look: t === 'WHO IS THIS FOR?' ? GALLERY : null }); ui.taunt(t, undefined, who); vBusy = G.t + Math.max(1.7, v) + VGAP; vHard = vBusy + 6; return true; }
// the fight is over: drop what is waiting and let the line in the air finish before the ending speaks
async function hush(max = 6) { vq.length = 0; const end = G.t + max; while (G.t < end && vTalk()) await wait(0.1); vBusy = 0; vHard = 0; }

const yieldFrame = () => new Promise(r => setTimeout(r, 16));
// how long a figure is built for between frames: short while the desk is being looked at, long while a card waits on it
// how long a figure being built may hold the page before it lets a frame through: all it wants while a card says
// to wait, a sliver per frame while the room is being walked (40 ms bites back to back left the desk at a crawl)
// Some steps (a head) cannot be cut finer than a few hundred milliseconds, so while he is being walked about the
// room nothing is built at all; it goes on when he stands, when the ledger is open, and behind the welcome note.
const SLICE = () => (G.waiting ? 250 : G.view !== 'hub' || G.mode === 'welcome' ? 40 : G.mode === 'hub' && !G.bookOpen && G.t - (G.movedT ?? -9) < 1.5 ? -1 : 8);
// Four of House Teal to make the rest from, not the same face forty times (OURS; the first is who they all were)
const TEALS = [{},
  { height: 1.74, skin: '#c08d68', lip: '#9a5f50', hair: { style: 'pinned', color: '#2a211c' }, gear: { tabard: false, sash: { len: 0.27, w: 0.08 }, gorget: { high: 0.02 }, pauldron: { side: 'R', size: 0.95, lames: 1, mat: 'accent' } }, face: { jaw: 0.95, chin: 0.94, cheek: 1.1, narrow: 0.96, faceLen: 0.98, eyeSize: 1.1, eyeTilt: 6, eyeSharp: 0.6, lidOpen: 0.78, nose: 0.9, mouth: 0.98, brow: 0, browAngle: 0.6, browArch: 1.1, browThick: 0.95, smile: 0, lash: 1.15, iris: '#7a5a34', browCol: '#241a14' } },
  { height: 1.84, skin: '#e0b797', lip: '#b47a6a', build: { ...TEAL_CADET.build, shoulders: (TEAL_CADET.build.shoulders ?? 0.2) * 1.05, neckW: 1.06 }, hair: { style: 'swept', color: '#8a5f34' }, gear: { fauld: 2, pauldron: { size: 1.02, lames: 1, mat: 'accent' } }, face: { jaw: 1.1, chin: 1.08, cheek: 0.96, narrow: 0.98, faceLen: 1.06, eyeSize: 0.96, eyeTilt: -3, eyeSharp: 0.45, lidOpen: 0.66, nose: 1.12, mouth: 1.06, brow: 0.002, browAngle: -1.2, browArch: 0.7, browThick: 1.45, smile: -0.1, iris: '#5b7488', browCol: '#5c3f24' } },
  { height: 1.79, skin: '#8a5a3e', lip: '#7a463c', hair: { style: 'crop', color: '#17120f' }, gear: { tabard: false, scarf: true, sash: { len: 0.2, w: 0.06 }, belt: true }, face: { jaw: 1.02, chin: 1.04, cheek: 1.08, narrow: 1.03, faceLen: 1.0, eyeSize: 1.02, eyeTilt: 2, eyeSharp: 0.35, lidOpen: 0.74, nose: 1.02, mouth: 1.16, brow: 0.001, browAngle: 0.2, browArch: 0.9, browThick: 1.25, smile: 0.05, iris: '#3f2c1e', browCol: '#15100d' } }];
const CADET_DEF = (i) => { const T = TEALS[i] || {}; return { ...TEAL_CADET, ...T, face: { ...TEAL_CADET.face, ...T.face }, expressive: true, hair: { ...TEAL_CADET.hair, ...T.hair, seed: 31 + i * 7 }, palette: { ...TEAL_CADET.palette, scarf: '#1f7f78' }, gear: { ...TEAL_CADET.gear, ...T.gear, sword: { len: 0.84, width: 0.022, guard: 0.15, guardMat: 'steel', gripMat: 'cloth' } } }; };
const KIN = P.line[0] >= 8 ? 4 : 2;
// where boot time goes, for ?prof=1 and window.GAME.bootT
const bootT = [], bt0 = performance.now(); let btl = bt0;
const mark = (n) => { const t = performance.now(); bootT.push([n, Math.round(t - btl)]); btl = t; };
// everybody the game builds, at the detail this setting builds them: what tools/bake.mjs sculpts ahead of time (see char/baked.js).
// Someone left out of here is still built, only slowly; Baked.miss names them
const bodies = () => { const q = P.char, L = [[CLERK, { quality: q * 0.56 }], [KAEL, { quality: q }], [CAPTAIN, { quality: q }], [LUCAN, { quality: 0.36 * q }], [DORIAN, { quality: q * 0.85 }]];
  if (P.watchers) L.push([TEAL_CADET, { quality: 0.3 * q }], [VIOLET_CADET, { quality: 0.3 * q }]);
  for (let i = 0; i < KIN; i++) L.push([CADET_DEF(i), { quality: P.crowd * q, coarse: 1.45 }]); for (const i of KIN > 2 ? [0, 1, 2] : [0, 1]) L.push([VIOLET_LINE(i), { quality: P.crowd * q, coarse: 1.45 }]);
  L.push([WARDEN_POST, { quality: q * 0.7 }], [KESTREL_STACK, { quality: q * 0.75 }], [AUDITOR, { quality: q * 0.7 }], [LUCAN_KEEP, { quality: q * 0.8 }]);
  for (const d of VIOLET_MORE) L.push([d, { quality: P.crowd * q, coarse: 1.45 }]);
  L.push([ASSAYER, { quality: q * 0.6, coarse: 1.3 }]);
  for (const k in FOLK_OWN) L.push([FOLK_OWN[k], { quality: q * 0.75 }]); for (const k in ASSAY2) L.push([ASSAY2[k], { quality: q * 0.8 }]);
  for (const k in RING_CAST) L.push([RING_CAST[k], { quality: q * 0.56 }]); for (const k in BEFORE) L.push([BEFORE[k], { quality: 0.6 * q * (EXTRAS.has(k) ? 0.75 : 1) }]);
  return L; };
async function boot() {
  if (Q.get('bake')) { window.BAKE = { bodies: bodies(), buildCharacter, Baked, keyOf, kit: { squares, facing, oct, N1, unpack, runs } }; return; }
  G.bootT = bootT; G.bodies = Baked;
  ui.progress(0.1, 'the desk'); await Baked.want(CLERK, { quality: P.char * 0.56 }); mark('fetch');
  Promise.all([KAEL, CAPTAIN].map(d => Baked.want(d, { quality: P.char }))).then(sendAhead);   // on their way while the room is built
  ui.progress(0.35, 'the desk'); await yieldFrame();
  G.hub = buildHub(renderer, { quality: P.char, shadow: Math.min(1024, P.shadow), shadows: !P.noShadow }); G.hub.resize(); mark('hub');
  // a cinematographer's key: in a cut, a soft warm light from over the camera's shoulder, so faces read
  G.key = new THREE.DirectionalLight('#ffe6c4', 0); scene.add(G.key, G.key.target);
  G.cam = new FightCamera(camera, { yaw: -0.22, pitch: 0.72, dist: 9.4 });
  // in a shot the camera is pushed out of the valley's solid things (tents, trunks, the pump house) and out of anyone
  // standing between it and the face it is on (the conversations at the camp)
  G.cam.solid = (p, at) => {
    if (G.view !== 'valley' || !G.world || G.world.inside) return;
    const out = (x, z, r) => { const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz); if (d < r && d > 1e-4) { p.x = x + dx / d * r; p.z = z + dz / d * r; } };
    if (p.y < 2.6) for (const b of G.world.blockers || []) out(b[0], b[1], b[2] + 0.3);
    if (p.y < 2.1) for (const f of [G.kael, ...(G.walk?.folk || []).map(o => o.f), ...G.foes, ...G.allies]) {
      if (!f?.c?.root.visible || Math.hypot(f.pos.x - at.x, f.pos.z - at.z) < 0.6) continue;   /* not the one the shot is on */
      out(f.pos.x, f.pos.z, 0.45);
    }
    p.y = Math.max(p.y, G.world.ground(p.x, p.z) + 0.24, RIVER.level + 0.16);   /* nor under the hill he is fighting on, nor in the river */
  };
  // the desk first. The valley is not wanted there, so it is built behind it, a part at a time (it kept the desk waiting two seconds and more)
  ui.progress(0.6, 'the lamps'); await yieldFrame();
  mark('misc'); warmAll(G.hub.scene, G.hub.camera); mark('compile'); await linked(); mark('linked'); ui.progress(1, 'ready');
  ui.loaded(); if (Q.get('prof')) console.log('boot', JSON.stringify(bootT), Math.round(performance.now() - bt0));
  Object.assign(G, { victory, secondWind, lost, resetFight, practice, startRun, enterHub, enterRoom, carry, openBook, endRun, startEleven, impact });
  window.GAME.ready = true;
  requestAnimationFrame(loop);
  const m = Q.get('mode');
  G.waiting = !!(m || Q.get('skip'));   // a dev start mode waits on the cast: build it flat out
  G.castReady = (async () => { await yieldFrame(); await yieldFrame(); await buildValley(); await buildCast(); })();
  G.poolReady = G.castReady.then(() => buildPool());
  if (m === 'melee') { await G.castReady; await practice('melee'); }
  else if (m === 'duel' || Q.get('skip')) { await G.castReady; await practice('duel'); }
  else if (m === 'run') { await G.castReady; await startRun(); }
  else { enterHub(); if (Q.get('welcome') === '1' || (!navigator.webdriver && Q.get('welcome') !== '0')) openWelcome(false); }
}
// the valley: nothing at the desk needs it. Two pictures between one part of it and the next, and none of it while he is walking about the room
async function buildValley() {
  btl = performance.now(); const world = await buildFord(renderer, scene, { world: P.world, shadow: P.shadow, shadowSize: 12 }, async () => { do await yieldFrame(); while (SLICE() < 0); if (!G.waiting) await yieldFrame(); });
  G.world = world; mark('world');
  const fx = new FX(scene, { max: qName === 'high' ? 900 : 500 }); fx.ground = (x, z) => Math.max(world.height(x, z), -0.32);
  G.fx = fx;
  // a strike: the light on the screen, the thunder after it (sooner the nearer), and a close one felt in the ground
  world.onBolt = ({ near, dist, at }) => {
    if (G.view !== 'valley') return;
    ui.bolt(near ? 0.55 : Math.max(0.12, 0.34 - dist * 0.003));
    const d = near ? 0.04 : Math.min(2.6, 0.35 + dist * 0.028), r = G.room;
    setTimeout(() => { if (G.view === 'valley' && G.room === r) { Audio.play('thunder', near ? 1 : Math.max(0, 1 - dist / 95)); if (!near && dist < 50) G.cam.shake(0.08); } }, d * 1000);
    if (near || dist < 45) { G.jumped = { t: G.t + (near ? 0.02 : 0.12), k: near ? 1 : 0.55 }; RANKS?.jolt(near ? 1 : 0.5); }   /* and every one of them who is standing there feels it */
    if (near) { tread(at.x, at.z, 1.3, 1, 1); G.cam.shake(0.32); const p = at.clone().setY(at.y + 0.1); fx.sparks(p, [0, 1, 0], 40); fx.dust(p, 16, [0.35, 0.33, 0.32]); fx.steam(p, [0, 1, 0], 14); }
  };
}
// The cast: Kael, Vant and the watchers in the tree line. Built after the desk is showing, a figure at a
// time, since nothing at the desk needs them; leaving the desk waits for them (see toValley).
async function buildCast() {
  await yieldFrame(); btl = performance.now();
  const kc = join(await buildCharacterAsync(KAEL, { quality: P.char }, SLICE)); mark('kael');
  await yieldFrame();
  const vc = join(await buildCharacterAsync(CAPTAIN, { quality: P.char }, SLICE)); mark('vant');
  G.kael = new Fighter(kc, { scene, world: G.world, fx: G.fx, pos: [0.6, 0, 6.2], facing: Math.PI, hp: 100, poise: 45, speed: 5.4, team: 'violet', player: true, guardBlocks: 3 });
  G.kael.onLand = (how) => { if (how === 'plunge' && G.mode === 'fight') plungeLand(); };
  G.kael.fuelSec = 6; G.kael.liftCap = 3.0;   /* his boots: a longer burn and a higher ceiling than the jump ever gave */
  G.vant = new Fighter(vc, { scene, world: G.world, fx: G.fx, pos: [-0.4, 0, -3.4], facing: 0, hp: 460, poise: 60, speed: 3.6, team: 'teal', boss: true });
  G.line = new HookLine(scene);
  G.kael.trail = G.fx.trail(kc.sockets.blade, [1, 0.92, 0.75]);
  G.vant.trail = G.fx.trail(vc.sockets.blade, [0.8, 0.95, 1]);
  for (const f of [G.kael, G.vant]) { f.update(1 / 60); f.anim.cape?.teleport(); chalked(f); }
  G.ai = new DuellistAI(G.vant, G.kael);
  G.ai.onTaunt = (i) => foeSays(G.vant, TEXT.taunt[i % 3], 'Vant'); Voice.prime('Vant', TEXT.taunt[0]);
  G.kael.onQueued = (n) => doAction(n);
  // the watchers in the tree line
  G.watchers = [];
  await yieldFrame();
  const watch = [[{ ...LUCAN, expressive: true }, [-1.8, -12.6], 0.0, 0.36]];   // figures in the tree line, a thumb high: they were 700,000 triangles between them
  if (P.watchers) watch.push([TEAL_CADET, [5.5, -11.2], -0.3, 0.3], [VIOLET_CADET, [-6.2, 8.4], 2.6, 0.3]);
  for (const [def, [x, z], f, q] of watch) {
    const c = join(await buildCharacterAsync(def, { quality: q * P.char }, SLICE));
    c.root.position.set(x, G.world.height(x, z), z); c.root.rotation.y = Math.atan2(0 - x, 0 - z) + f * 0;
    scene.add(c.root);
    const an = new Animator(c, { scene });
    an.rig.ground = (xx, zz) => G.world.height(xx, zz);
    if (an.cape) an.cape.ground = (xx, zz) => G.world.height(xx, zz);
    an.guard = { ...an.guard, R: { p: [-0.2, -0.42, 0.06], aim: [0.1, -0.95, 0.2], up: [0, 0.2, 0.95], blade: true, pole: [-0.6, -0.2, -0.6] }, spine: [0, 0, 0], hipRot: [0, 6, 0], hips: [0, -0.02, 0], ...((def.move?.formal ?? 0) > 0.6 ? {} : { L: { p: [0.25, -0.52, 0.06], aim: [0.05, -0.98, 0.2], up: [-1, 0, 0.1], pole: [0.75, -0.3, -0.6] }, gripL: 0.4 }), fL: { p: [0.11, 0.086, 0.06], yaw: 8 }, fR: { p: [-0.12, 0.086, -0.05], yaw: -16 } };   /* standing and watching, not on guard */
    an.replant?.();
    G.watchers.push({ c, an, def });
    await yieldFrame();
  }
  G.lucan = G.watchers[0]; mark('watchers');
  // his faces, painted a few at a time between frames, once the cast is whole
  if (kc.expr) kc.expr.cap = Infinity;
  if (kc.expr) for (const _ of kc.expr.warm(renderer)) await new Promise(r => setTimeout(r, 0));
  if (G.lucan.c.expr) for (const _ of G.lucan.c.expr.warmSome(['curious'], renderer)) await new Promise(r => setTimeout(r, 0));
  if (vc.expr) vc.expr.cap = Math.max(vc.expr.cap, 14);   /* the two men with the most to say keep a few more faces than the rest */
  if (vc.expr) for (const _ of vc.expr.warmSome(FOE_FACES.vant, renderer)) await new Promise(r => setTimeout(r, 0));
  warmAll(); mark('compile cast');
  if (Q.get('prof')) console.log('cast', JSON.stringify(bootT), Math.round(performance.now() - bt0));
}
// the bodies an impact frame draws: flat chalk on soot
function chalked(f) { f.c.root.traverse(o => o.layers.enable(1)); f.anim.cape?.mesh.layers.enable(1); }
// The two lines. Two cadets are sculpted for each House and the rest are copies of them (char/crowd.js),
// built while he stands at the desk and reused day after day. Hair and skin vary so a file does not read as one man.
const HAIR = ['#3a2a1e', '#5a3a26', '#2a211c', '#7a5a34', '#4a3324', '#8a6a3c', '#2f2622', '#6a4a2c'];
// the second of them is nobody's brother (OURS; he had her face, her skin and her hair cut short): sallow, dark, heavy in the brow, his hair in his
// eyes; the House's colour round his neck and one shoulder of plate, because one is what there was
const VIOLET_BOY = { hair: { style: 'crop', cut: 'rough', color: '#241d1c' }, look: { skin: '#d8b08a', lip: '#a8705e', palette: { ...VIOLET_CADET.palette, scarf: '#6a46b4' }, face: { ...VIOLET_CADET.face, jaw: 1.08, chin: 1.04, cheek: 0.98, narrow: 1.02, faceLen: 1.04, eyeSize: 0.92, eyeTilt: -1, eyeSharp: 0.45, lidOpen: 0.6, nose: 1.1, noseW: 1.06, mouth: 1.04, browAngle: 0.2, browArch: 0.6, browThick: 1.45, lash: 0.8, iris: '#4e5a4a', browCol: '#1e1816' } },
  gear: { tabard: false, scarf: true, sash: { len: 0.24, w: 0.07 }, pauldron: { side: 'R', size: 0.95, lames: 1 } } };
const VIOLET_LINE = (i) => i === 2 ? { ...VIOLET_MORE[1], gear: { ...VIOLET_MORE[1].gear, sword: { len: 0.84, width: 0.022, guard: 0.15 } } } : ({   /* the third of them is the big sandy one (below) */  ...VIOLET_CADET, expressive: true, name: 'Violet cadet', hair: { ...VIOLET_CADET.hair, style: i ? 'crop' : 'pinned', seed: 52 + i * 9, ...(i ? VIOLET_BOY.hair : {}) }, height: 1.72 + i * 0.06, ...(i ? VIOLET_BOY.look : {}),
  gear: { ...VIOLET_CADET.gear, ...(i ? VIOLET_BOY.gear : { belt: true }), sword: { len: 0.84, width: 0.022, guard: 0.15 }, cape: i ? null : { w: 0.36, len: 0.92, color: '#4a2f8c', hem: '#e0b452', lining: '#2c2058' } }, move: { ...VANT.move, nerves: 0.2, confidence: 0.8 } });   /* the fine cloak: only lent out in the camp (campCloak) */
// Two more of the House, for the ones who stand at his back (OURS): a girl with her hair down her back and a pauldron on one arm only,
// and the biggest of them, sandy and freckled, buttoned up to the chin. They are never fought beside, so nothing else has to know them
const VIOLET_MORE = [
  { ...VIOLET_CADET, name: 'Violet cadet', height: 1.69, skin: '#8a5a40', lip: '#8a4a40', build: { ...VIOLET_CADET.build, shoulders: 0.18, waist: 0.88, neckW: 0.86 }, face: { ...VIOLET_CADET.face, jaw: 0.9, chin: 0.94, cheek: 1.02, eyeSize: 1.1, nose: 0.9, noseW: 1.12, lips: 1.35, mouth: 1.02, browThick: 0.8, browArch: 1.2, iris: '#4a2c1a', browCol: '#1c1212', lidOpen: 0.7 },
    hair: { style: 'tail', color: '#1e1516', seed: 71 }, gear: { ...VIOLET_CADET.gear, pauldron: { side: 'L', size: 0.95, lames: 1 }, tabard: false, fauld: 2, tassetLen: 0.18 } },
  { ...VIOLET_CADET, name: 'Violet cadet', height: 1.86, skin: '#e6bd9c', lip: '#b4786a', build: { ...VIOLET_CADET.build, shoulders: 0.215, chest: 1.08, waist: 1.04, muscle: 1.05, neckW: 1.12 }, face: { ...VIOLET_CADET.face, jaw: 1.14, chin: 1.08, cheek: 1.06, narrow: 1.05, faceLen: 1.05, eyeSize: 0.92, eyeTilt: 0, nose: 1, noseW: 1.05, browThick: 1.35, browArch: 0.6, freckles: 0.4, iris: '#5f7a86', browCol: '#8a5f34' },
    hair: { style: 'swept', color: '#a8743e', seed: 74 }, gear: { ...VIOLET_CADET.gear, gorget: { high: 0.02 }, pauldron: { size: 1.05, lames: 2 }, tabard: false } }].map(d => ({ ...d, expressive: true, move: { ...VANT.move, nerves: 0.2, confidence: 0.8 } }));
// the files of everybody who is built after the two of them, sent for in that order, one behind another, so that each is here when his turn comes and
// nobody's building waits on the line. Not on a phone: it has no room to keep them
async function sendAhead() {
  if (qName === 'mobile') return; const L = [[{ ...LUCAN, expressive: true }, 0.36], ...(P.watchers ? [[TEAL_CADET, 0.3], [VIOLET_CADET, 0.3]] : []), [DORIAN, 0.85], [ASSAYER, 0.6, 1.3]], all = Math.max(2, KIN);
  for (let i = 0; i < all; i++) L.push([CADET_DEF(i), P.crowd, 1.45]); for (let i = 0; i < (KIN > 2 ? 3 : 2); i++) L.push([VIOLET_LINE(i), P.crowd, 1.45]); for (const d of VIOLET_MORE) L.push([d, P.crowd, 1.45]);
  for (const [d, q, coarse] of L) await Baked.want(d, { quality: q * P.char, ...(coarse ? { coarse } : {}) });
}
async function buildPool() {
  const [nt, nv] = P.line, pause = () => new Promise(r => setTimeout(r, 90));
  if (!G.dorian) {
    const dc = join(await buildCharacterAsync(DORIAN, { quality: P.char * 0.85 }, SLICE));
    G.dorian = new Fighter(dc, { scene, world: G.world, fx: G.fx, pos: [2, 0, 90], facing: -Math.PI / 2, hp: 150, poise: 34, speed: 3.6, team: 'none', name: 'Dorian' });
    G.dorian.trail = G.fx.trail(dc.sockets.blade, [0.9, 0.95, 1]); G.dorian.update(1 / 60); chalked(G.dorian); dc.root.visible = false;
    if (dc.expr) dc.expr.cap = Math.max(dc.expr.cap, 14);
    if (dc.expr) for (const _ of dc.expr.warmSome(FOE_FACES.dorian, renderer)) await new Promise(r => setTimeout(r, 0));
    G.dai = new DuellistAI(G.dorian, G.kael); G.dai.onTaunt = (i) => foeSays(G.dorian, PAIRING.taunt[i % 3], 'Dorian'); Voice.prime('Dorian', PAIRING.taunt[0]);
  }
  if (!G.bearers) {   /* the Assayers in the gallery of that room, and the two who come down out of it */
    const c = lighten(await buildCharacterAsync(ASSAYER, { quality: P.char * 0.6, coarse: 1.3 }, SLICE)), men = [c, cloneCharacter(c)].map((c, i) => { scene.add(c.root); const an = new Animator(c, { scene, cape: false }); an.rig.ground = () => 0; c.root.visible = false; return { c, an }; });
    G.world.chamber.people(galleryFigures(c, men[0].an, posesFor(c), { cell: qName === 'mobile' ? 0.046 : 0.028 })); men.forEach((q, i) => { q.an.guard = bearing(posesFor(q.c), i); }); G.bearers = men;
    await pause();
  }
  const side = async (n, defOf, team, name, pool, trail, kin = 2) => {
    const base = [];
    for (let i = 0; i < n; i++) {
      await pause();
      let c;
      if (i < kin) { c = lighten(await buildCharacterAsync(defOf(i), { quality: P.crowd * P.char, coarse: 1.45 }, SLICE)); if (team === 'violet' && c.cape) { c.cloak = c.cape; c.cape = null; } base.push(c); }
      else {
        c = cloneCharacter(base[i % base.length]);
        // not the same man twice: his own hair, a shade of skin, a little height
        const hc = new THREE.Color(HAIR[(i * 3 + (team === 'teal' ? 0 : 4)) % HAIR.length]);
        dye(c, hc);
        ownHead(c, base, i);
      }
      c.build = 0.97 + ((i * 5) % 4) * 0.02;
      const f = new Fighter(c, { scene, world: G.world, fx: G.fx, pos: SPAWN[i % 3], facing: 0, hp: 24, poise: 12, speed: 3.6, team, name });
      f.trail = G.fx.trail(c.sockets.blade, trail);
      f.kit = kitFor(c, team); f.folkFalls = true;
      f.anim.waits = { temper: temperOf(i * 5 + (team === 'teal' ? 1 : 0)), ph: (i * 0.618 + (team === 'teal' ? 0.21 : 0.55)) % 1 }; f.anim.tempo = 0.9 + ((i * 7) % 5) * 0.05; f.anim.late = i * 2.3;   /* nobody breathes when the next man does */
      if (KIN > 2 && c.expr) { c.expr.cap = Math.max(c.expr.cap, 9); for (const _ of c.expr.warmSome(['stern', team === 'teal' ? 'fear' : 'worry', 'strike', 'hurt', 'strain', 'shut', 'shout'], renderer)) await new Promise(r => setTimeout(r, 0)); }
      f.update(1 / 60); chalked(f); c.root.visible = false; f.hp = 0;
      pool.push(f);
    }
  };
  await side(nt, CADET_DEF, 'teal', 'Teal cadet', G.pool, [0.8, 0.95, 1], KIN);
  await side(nv, VIOLET_LINE, 'violet', 'Violet cadet', G.vpool, [1, 0.9, 0.8], KIN > 2 ? 3 : 2);
  if (!G.vmore) { const L = []; for (const d of VIOLET_MORE) { await pause(); const c = lighten(await buildCharacterAsync(d, { quality: P.crowd * P.char, coarse: 1.45 }, SLICE)); c.root.visible = false; if (c.cape) c.cape = null; L.push(c); } G.vmore = L; }
  warmAll();
}

// ------------------------------------------------------------------------------ shots
const head = (f) => f.c.bones.head.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.08, 0));
function closeUp(f, dist = 1.9, side = 0.6, h = 0.05) {
  const hp = head(f), fw = f.forward ? f.forward() : new THREE.Vector3(Math.sin(f.c.root.rotation.y), 0, Math.cos(f.c.root.rotation.y));
  const sd = new THREE.Vector3(fw.z, 0, -fw.x);
  const pos = hp.clone().addScaledVector(fw, dist).addScaledVector(sd, side).add(new THREE.Vector3(0, h, 0));
  return [pos.toArray(), hp.clone().add(new THREE.Vector3(0, -0.06, 0)).toArray()];
}
// three compiles only what is visible: everything built hidden (the pools, the bosses, the named folk) would compile
// its shaders the first time it is drawn, a stall in the middle of a fight. Shown for the compile, then put back.
// But no light that is out may come on with them (a lamp inside a hidden thing): one more light is a different program for everything
// lit, and what was warmed would be thrown away and made again in the first frame.
function warmAll(sc = scene, cam = camera) {
  const flip = [], dark = []; (function out(o, hid) { if (o.isLight && hid && o.visible) dark.push(o); for (const k of o.children) out(k, hid || !k.visible); })(sc, false);
  sc.traverse(o => { if (!o.visible && !o.isLight) { flip.push(o); o.visible = true; } }); for (const o of dark) o.visible = false;
  try { renderer.compile(sc, cam); } catch (e) { console.warn('compile', e); } finally { for (const o of flip) o.visible = false; for (const o of dark) o.visible = true; }
}
// until they are all made (where the browser can say so; where it cannot, the first frame waits)
async function linked() {
  if (!renderer.extensions.has('KHR_parallel_shader_compile')) return;
  for (const t = performance.now(); performance.now() - t < 20000; await yieldFrame()) if (renderer.info.programs.every(p => p.isReady())) return;
}
const wait = (s) => new Promise(r => { const end = G.t + s; const chk = () => ((G.t >= end && !G.dev?.hold) || G.skipShot ? (G.skipShot = false, r()) : setTimeout(chk, 30)); chk(); });
// how long a line stays up: long enough to be read, and any button moves it on
const readT = (t, min = 2.6) => Math.max(min, t.length * 0.045 + 0.7, Voice.len(null, t) + 0.4);   /* long enough for him to say it, where it is recorded */
// a stretch of a scene with things that happen inside it: [seconds in, what]. Moved on early, what was left still happens
const hold = (s, ...bs) => { const t0 = G.t; let on = true; const chk = () => { while (bs.length && G.t - t0 >= bs[0][0]) bs.shift()[1](); if (on && bs.length) setTimeout(chk, 30); }; chk(); return wait(s).then(() => { on = false; for (const b of bs.splice(0)) b[1](); }); };
// a caption held for its time, or for as long as his recording of it runs if that is longer
const capW = (t, d, w) => { const v = Voice.len(null, t); ui.caption(t, v ? Math.max(d, v + 0.3) : d); return wait(v ? Math.max(w, v + 0.25) : w); };
async function runIntro() {
  G.mode = 'intro'; ui.hud(false); input.showTouch(false);
  const K = G.kael, V = G.vant;
  ui.setVeil(true);
  ui.card(...TEXT.card, 0, ui.cal(19), G.run ? '' : 'strip');
  if (G.run) await downToIt(3.2); else await wait(3.2);
  ui.hideCard(); ui.setVeil(false);
  // 1: the wide — Teal on the far bank, Vant in the ford
  G.cam.cut([[-9, 6.5, 12], [0, 0.6, -3]], [[-3.5, 4.2, 9.5], [0, 0.9, -2.5]], 3.6);
  K.move.set(0, -0.25);
  ui.card(TEXT.intro[0][0], null, 3.0); await capW(TEXT.intro[0][1], 3.2, 3.4);
  K.move.set(0, 0); K.vel.set(0, 0, 0); K.pos.set(0.5, 0, 1.6); K.facing = Math.PI; K.place(); K.anim.replant(); K.anim.cape?.teleport();   /* he stops short of him: with the lines spoken he was wading on past Vant's shoulder */
  // 2: Vant, the salute
  G.cam.cut(closeUp(V, 2.6, -0.9, 0.1), closeUp(V, 1.45, -0.4, 0.0), 5);   /* from his other side: the watcher on the far bank was standing out of the top of his head */
  V.act('salute'); V.state = 'cine'; cue(V, { look: () => K.headPos(), face: 'cool' });
  // (OURS) the courtesy first, and then himself: the hand goes to the hip and he is laughing before the line is over
  { const t = TEXT.intro[1][1]; ui.caption(t, readT(t) + 0.2); await hold(readT(t), [1.9, () => { V.pose = 'easy'; }], [Math.max(2.4, onWord(t, 'HE HAS NEVER')), () => cue(V, { face: 'laugh' })]); }
  // 3: Kael, in the water to the shin
  K.move.set(0, 0); K.vel.set(0, 0, 0); K.facing = Math.PI;
  G.cam.cut(closeUp(K, 2.1, -0.6, 0.1), closeUp(K, 1.35, -0.34, 0.0), 3.6); cue(K, { look: () => V.headPos() });
  ui.flash(); G.cam.shake(0.25);
  await capW(TEXT.intro[2][1], 3.0, 2.8);
  startFight();
}
// down out of the camp to the water, through the ones who will stand and watch it (OURS), with the card over it
async function downToIt(T) {
  const K = G.kael, v = 1.35, z = 5.4; K.pos.set(0.6, 0, z); K.facing = Math.PI; const y = G.world.height(0.6, 6), stop = walksUp(K, v * T + 0.1, v); cue(K, { look: () => G.vant.headPos(), face: 'mask' });
  G.cam.cut([[-0.9, y + 0.9, z - 3.6], [0.7, y + 2.75, 9]], [[-0.7, y + 0.8, z - 3.2], [0.65, y + 2.2, 7.5]], T + 0.2);   /* he comes on under the words */ ui.setVeil(false); await wait(T); stop(); cue(K, null);
}
// seen before: the card, his salute, and on with it
async function shortIntro() {
  G.mode = 'intro'; ui.hud(false); input.showTouch(false);
  const K = G.kael, V = G.vant;
  ui.card(TEXT.intro[0][0], 'Day nineteen. Single combat for the crossing.', 2.2, ui.cal(19));
  await downToIt(2.3);
  K.pos.set(0.4, 0, 3.4); K.facing = Math.PI; K.place(); K.anim.replant(); K.anim.cape?.teleport();
  G.cam.cut(closeUp(V, 3.0, -1.0, 0.14), closeUp(V, 2.2, -0.6, 0.05), 2.4);
  V.act('salute'); V.state = 'cine'; V.pose = 'easy'; cue(V, { look: () => K.headPos(), face: 'cool' }); setTimeout(() => { if (G.mode === 'intro') cue(V, { face: 'laugh' }); }, 1300);
  await wait(2.0);
  startFight();
}
function startFight() {
  G.mode = 'fight'; if (!G.started) G.started = G.t; G.cue.clear(); G.talker = null; G.thoughts = null;
  ui.clearCaption(); ui.hideCard(); ui.hud(true); if (touchy && input.touch) input.mode = 'touch'; ui.hint(input.mode); input.showTouch(!!input.touch && (input.mode === 'touch' || touchy));
  G.cam.release();
  if (G.enc === 'duel') { G.vant.state = 'idle'; if (BANK.length && qName === 'mobile') banks(true, false, true); }
  G.kael.anim.replant();
  if (G.kael.boots && !G.said.has('bootsHint')) { G.said.add('bootsHint'); const r = G.room; setTimeout(() => { if (G.room === r && G.mode === 'fight') { ui.sub(null, BOOTS_HINT, { hint: true }); setTimeout(() => ui.sub(null), 5200); } }, 6500); }
  if (G.enc === 'duel' && Q.get('skip') && !G.run) { G.kael.pos.set(0.4, 0, 2.2); G.kael.facing = Math.PI; }
}
const windsLeft = () => (G.run ? G.run.winds : G.winds);
const showCarried = () => ui.carried(G.run ? G.run.mem.map(id => memory(id).name) : [], G.enc === 'melee' ? 0 : windsLeft());
// someone on the ground: from their side, the face nearest, or from past the head looking back down the length of them; whichever place nobody is standing in
function downShot(F) {
  const hp = head(F), v = new THREE.Vector3(hp.x - F.pos.x, 0, hp.z - F.pos.z);
  if (v.lengthSq() < 0.01) v.set(Math.sin(F.facing), 0, Math.cos(F.facing)); v.normalize();
  const sd = new THREE.Vector3(v.z, 0, -v.x); if (sd.x * Math.sin(G.cam.yaw) + sd.z * Math.cos(G.cam.yaw) < 0) sd.negate();
  const gy = G.world.height(hp.x, hp.z), at = (d, h, f) => { const c = hp.clone().addScaledVector(sd, d).addScaledVector(v, f); return c.setY(Math.max(gy, G.world.height(c.x, c.z)) + h).toArray(); }, look = hp.clone().addScaledVector(v, -0.35).setY(gy + 0.3).toArray();
  const opts = [[at(3.5, 2.5, 0.7), at(2.7, 1.75, 0.4)], [at(-3.5, 2.5, 0.7), at(-2.7, 1.75, 0.4)], [at(0.9, 2.7, 3.4), at(0.6, 1.95, 2.6)]];
  const clear = ([a]) => { let m = 9; for (const f of [G.kael, ...G.foes, ...G.allies]) { if (f === F || !f.c.root.visible) continue; const ax = a[0] - hp.x, az = a[2] - hp.z, t = Math.max(0, Math.min(1, ((f.pos.x - hp.x) * ax + (f.pos.z - hp.z) * az) / (ax * ax + az * az))); m = Math.min(m, Math.hypot(f.pos.x - hp.x - ax * t, f.pos.z - hp.z - az * t)); } return m; };
  let best = opts[0], bs = clear(opts[0]) + 0.3; for (const o of opts.slice(1)) { const c = clear(o); if (c > bs) { best = o; bs = c; } }
  return { from: best[0], to: best[1], look, hp: hp.toArray(), gy };
}
// whoever was about to strike when it stopped: the light that warns of it goes off him
const unlit = () => { for (const f of [...G.foes, ...G.allies]) { if (f.ai) f.ai.tele = 0; f.c.wear.uTele.value = 0; } };
// until he is on the ground, however he went down
async function tillDown(least) { const K = G.kael; await wait(least); for (let i = 0; i < 12 && (K.air || head(K).y - G.world.height(K.pos.x, K.pos.z) > 0.62); i++) await wait(0.1); }
// He thinks it is over (OURS: staging only). Each of them turns away from him in his own way; what is given back turns them round again as he comes up
function thinksOver(O) {
  const { K, W, n, set, kind, foes, ours, boss, at, beats, put, off } = O, first = foes[0], away = (f, a = 2.4, d = 4) => { const q = at(a, d, 0); f.lockFace = new THREE.Vector3(q[0], 0, q[2]); cue(f, { look: null }); }, back = [];
  const round = (f, face, pose = null) => back.push(() => { f.move.set(0, 0); f.vel.set(0, 0, 0); f.atEase = false; f.pose = pose; f.lockFace = K.pos.clone(); f.anim.force = true; cue(f, { look: () => head(K), face }); });
  if (kind === 'pairing' && G.dorian) { put(G.dorian, 0.75, 1.5, { face: 'grief' }); beats.push([0.7, () => away(G.dorian, 3)]); round(G.dorian, 'worry', 'shrink'); }   /* he cannot stand there and look at it */
  else if (boss && first) {
    if (set === 'standard') { const [A, B] = foes; put(A, 1.05, 1.5); round(A, 'set'); if (B) { put(B, 0.3, 1.6); round(B, 'shaken'); beats.push([0.45, () => { cue(A, { look: () => head(B) }); cue(B, { look: () => head(A) }); }]); } beats.push([0.95, () => off(foes.slice(0, 2), 0.8)]); }
    else if (set === 'lamp') { put(first, 0.75, 1.7, { pose: 'hug', face: 'grief' }); beats.push([0.6, () => away(first)]); round(first, 'aghast'); }
    else if (set === 'keep') { const her = W.keep?.court, chair = her && new THREE.Vector3(her.seat[0], her.y + 1.25, her.seat[1]); put(first, 0.75, 1.5); if (chair) beats.push([0.5, () => cue(first, { look: () => chair, face: null })]); round(first, 'worry'); }
    else if (set === 'pinning') { put(first, 0.75, 1.6, { pose: 'easy', face: 'mask' }); round(first, 'mask'); }   /* the only one of them who never took his eyes off him */
    else { put(first, 0.75, 1.5, { pose: set ? null : 'easy' }); beats.push([0.5, () => off([first], 0.8)]); round(first, set === 'assayer' ? 'aghast' : 'shaken'); } }
  else { const go = foes.slice(0, 3); go.forEach((f, i) => { put(f, [0.9, 0.2, 1.7][i], [1.8, 2.7, 2.6][i]); round(f, i ? 'worry' : 'shaken'); }); if (go.length) beats.push([0.55, () => off(go, 0.9)]); }
  const show = O.rest(); if (ours) cue(ours, { look: () => head(K), face: 'grief' });
  return { turn: () => { for (const f of back) f(); if (ours) cue(ours, { face: 'fury' }); }, show };
}
// Beaten down, and he gets up. What he sees is Seren in the furnace doors (canon: the bible, v0.54). The second time in a run it is the Table (canon: v0.56 takes them in turn)
async function secondWind() {
  G.mode = 'cine'; unlit(); G.time.slow = 0;
  if (G.run) G.run.winds--; else G.winds--;
  showCarried();
  const K = G.kael, W = G.world, hers = !G.run || !((G.run.ups = (G.run.ups || 0) + 1) % 2 === 0), line = hers ? TEXT.second : TEXT.second2, arena = W.arena, two = hers && ui.has('lastbell');
  ui.hud(false); input.showTouch(false); ui.sub(null); vq.length = 0; vBusy = 0; ui.voiceEl.classList.remove('show'); Voice.stop('bark'); ui.loadPlates(hers ? ['furnace', 'too'] : ['table']); cue(K, { face: 'shut' });
  for (const f of [...G.foes, ...G.allies]) f.move.set(0, 0);
  await tillDown(0.6);
  for (const f of [...G.foes, ...G.allies]) { if (!f.alive() || f.state === 'down' || f.state === 'idle') continue; f.action = null; f.state = 'idle'; f.t = 0; f.move.set(0, 0); f.anim.override = null; f.anim.stop(0.2); }
  { /* if he fell against the edge of the ground, draw him in so his head is not in the wall */
    const a = W.arena, h = head(K);
    if (a) { const rx = (a.rx || a.r) - 0.9, rz = (a.rz || a.r) - 0.9, dx = h.x - a.x, dz = h.z - a.z, n = Math.hypot(dx / rx, dz / rz);
      if (n > 1) { K.pos.x -= dx * (1 - 1 / n); K.pos.z -= dz * (1 - 1 / n); K.place(); K.c.root.updateMatrixWorld(true); } } }
  // the same low place the losing is seen from: it looks like the end of it, to them and to whoever is playing
  const O = overShot(), T = thinksOver(O), { v, n, gy, hp, cam, see } = O, wide = [[cam[0], cam[1], cam[2]], see];
  G.cam.cut(wide, [[cam[0] + n[0] * 0.22, cam[1], cam[2] + n[1] * 0.22], see], 2.0);
  await hold(1.5, ...O.beats);
  // what he sees, on the words; and on the last of them his own face, and his eyes open
  Audio.play('heart'); cue(K, null);
  const L = Voice.len(null, line) || 3.6, up = onWord(line, 'So I', L), t0 = G.t; ui.caption(line, L + 0.3);
  ui.glimpse(hers ? 'furnace' : 'table', 90);   /* gone again on the cut */
  await hold(up, [0.5, () => { G.mode = 'intro'; G.skipShot = false; for (const f of O.cast) f.move.set(0, 0); }], ...(two ? [[onWord(line, 'is hers', L), () => ui.glimpse('too', 90)]] : []));
  { const f = K.lying === 'front', p = (a, s, h) => [hp.x + v[0] * a - n[0] * s, gy + h, hp.z + v[1] * a - n[1] * s], l = [hp.x, hp.y - 0.06, hp.z]; ui.forget(); ui.setBloom(hers); G.mode = 'intro'; if (!W.inside) for (const a of [-0.5, 0.1, 0.7]) { const q = p(a, 0.35, 0); tread(q[0], q[2], 1.1, 1, 0.3); }
    G.cam.cut([f ? p(0.95, 0.75, 0.42) : p(0.02, 0.72, 1.0), l], [f ? p(0.8, 0.62, 0.4) : p(-0.02, 0.58, 0.86), l], 1.8); }
  await wait(Math.max(0.9, L + 0.15 - (G.t - t0))); if (G.t - t0 < L) ui.clearCaption();   /* pressed past */
  ui.setBloom(false);
  // and up, with them past him: they hear it, and turn round
  K.hp = K.maxHp * (G.mods.windFull ? 1 : 0.55); K.fury = 100; K.getUp(); K.invuln = Math.max(K.invuln, 1.6); cue(K, { face: 'set' });
  if (G.enc === 'duel') { say(TEXT.fury, 3.4); G.said.add('fury'); }
  const eye = [cam[0] - n[0] * 0.3 + v[0] * 0.25, cam[1] + 0.2, cam[2] - n[1] * 0.3 + v[1] * 0.25]; G.cam.cut([eye, see], [[eye[0], eye[1] + 0.35, eye[2]], [see[0], gy + 1.12, see[2]]], 1.5);
  await hold(1.8, [0.3, T.turn], [1.1, () => { if (O.cast[0]) K.lockFace = O.cast[0].pos.clone(); }], [1.3, () => { /* into a crowd: whoever is standing nearest is thrown back a step */
    if (G.enc === 'room' && !O.boss) for (const f of G.foes) { const d = f.pos.clone().sub(K.pos).setY(0), l = d.length(); if (f.alive() && f.state !== 'down' && l < 3.2) f.stagger(d.normalize().negate(), 2.4); } }]);
  T.show(); W.arena = arena; K.lockFace = null; for (const f of [...G.foes, ...G.allies, G.dorian, G.vant]) if (f) { f.move.set(0, 0); f.atEase = false; f.lockFace = null; f.pose = null; if (f.state === 'cine' && f.hp > 0 && f.c.root.visible) f.state = 'idle'; cue(f, null); } cue(K, null);
  K.invuln = Math.max(K.invuln, 0.9); G.cam.release(); ui.hud(true); input.showTouch(!!input.touch && (input.mode === 'touch' || touchy));
  G.mode = 'fight';
}
// the duel alone, lost twice: it is reset a little easier
async function lost() {
  G.mode = 'cine'; Audio.play('lose');
  ui.hud(false); input.showTouch(false);
  await wait(1.6);
  ui.setVeil(true);
  ui.card('NO RESULT', 'The bout is reset. The Assayers write it down.', 2.6);
  await wait(2.8);
  if (G.room?.spar) { fresh(G.kael); sparSet(); } else { G.ease = Math.min(2, G.ease + 1); resetFight(); } ui.setVeil(false);
  startFight();
}
// Lost: what the one who put him down does about it (OURS: staging only, not a word in it). He lies across the front of the shot, and past him is whoever is left
// standing. Vant goes home; the Sisters turn together; Corin cannot look; the Assayer does not trouble to; her son looks past him, to her. Dorian comes down to him,
// and in the war one of his own does. Nobody cheers
function overShot() {
  const K = G.kael, W = G.world, hp = head(K), set = G.room?.set, kind = G.room?.kind, up = (f) => f && f.c.root.visible && f.hp > 0 && f.state !== 'down';
  let v = [hp.x - K.pos.x, hp.z - K.pos.z], l = Math.hypot(...v); v = l > 0.1 ? [v[0] / l, v[1] / l] : [Math.sin(K.facing), Math.cos(K.facing)];
  const near = (L) => L.filter(up).sort((a, b) => a.pos.distanceTo(K.pos) - b.pos.distanceTo(K.pos)), foes = near(G.foes), ours = near(G.allies)[0], boss = !!set && !BOSSES[set].battle || kind === 'pairing' || kind === 'ford';
  const m = [hp.x - v[0] * 0.8, hp.z - v[1] * 0.8], A = W.arena, inA = (x, z) => !A || !W.inside && A.r > 50 ? 0 : Math.max(0, Math.hypot((x - A.x) / ((A.rx || A.r) + 0.6), (z - A.z) / ((A.rz || A.r) + 0.6)) - 1) * (W.inside ? 9 : 1.5);
  // which side of him they stand on, and the lens on the other: the clearer of the two, and how far round toward his head it looks from
  let best = null, bs = -99; for (const s of [1, -1]) for (const k of [0.5, 0.05, 0.95]) for (const d of set === 'assayer' ? [3.7, 3.0] : [3.0, 2.4]) {
    const n = [v[1] * s, -v[0] * s], c = [m[0] - n[0] * d + v[0] * k, 0, m[1] - n[1] * d + v[1] * k], q = [m[0] + n[0] * 1.15, m[1] + n[1] * 1.15], gy = W.height(m[0], m[1]);
    const e = Math.min(1, seen(c, q)) * 2 - Math.abs(W.height(c[0], c[2]) - gy) - Math.abs(W.height(q[0], q[1]) - gy) - W.waterDepth(c[0], c[2]) * 0.6 - W.waterDepth(q[0], q[1]) - inA(c[0], c[2]) - inA(q[0], q[1]) + (d - 2) * 0.35 - (W.lying || []).filter(o => Math.hypot(o.x - q[0], o.z - q[1]) < 0.9).length * 0.5;
    if (e > bs) { bs = e; best = { n, c, gy }; } }
  const { n, c, gy } = best, at = (f, s, h = 0) => [m[0] + v[0] * f + n[0] * s, gy + h, m[1] + v[1] * f + n[1] * s], cast = [], beats = [], cam = [c[0], Math.max(gy, W.height(c[0], c[2])) + 0.7, c[2]], sy = Math.max(gy, W.height(m[0] + n[0] * 1.25, m[1] + n[1] * 1.25)), see = [m[0] + n[0] * 0.7, gy + 0.82 + (sy - gy) * 0.5 + (set === 'assayer' ? 0.24 : 0), m[1] + n[1] * 0.7];
  const put = (f, a, s, o = {}) => { const q = at(a, s); f.action = null; f.air = f.hover = f.hovering = false; f.lift = 0; f.vy = f.spin = f.tiltP = f.tiltR = 0; f.state = 'idle'; f.t = 0; f.guarding = false; f.sit = f.kneel = false; f.move.set(0, 0); f.vel.set(0, 0, 0); f.anim.override = null; f.anim.stop(0.01); f.pos.set(q[0], 0, q[2]); f.pose = o.pose || null; f.atEase = !o.pose; f.lockFace = null; turnedTo(f, ...(o.to || m)); f.c.root.visible = true; cue(f, { look: o.look === undefined ? () => head(K) : o.look, face: o.face || 'cool' }); cast.push(f); };
  // off: away from him, the way they came in, wherever there is ground to go on
  const off = (L, v0 = 1.05) => { const a0 = Math.atan2(n[0], n[1]); let way = a0, top = -9; for (const t of [0.35, -0.35, 0.75, -0.75, 0, 1.2, -1.2]) { const r = wayOut(L[0].pos.x, L[0].pos.z, a0 + t, 5, false) - Math.abs(t) * 0.4; if (r > top) { top = r; way = a0 + t; } } for (const f of L) { cue(f, { look: null }); f.pose = null; } if (top > 0.8) { W.arena = OPEN; strollers(L, [Math.sin(way), Math.cos(way)], v0); } };
  // down on one knee beside him, a hand on the plate over his heart
  const kneelBy = (f, a, face) => { put(f, a, 0.5, { face }); f.poses = f.poses || posesFor(f.c); f.state = 'cine'; f.atEase = false; const g = f.c.sockets.blade?.group, b = at(a - 0.75, 0.95); if (g?.visible) layBlade(f, b[0], b[2], Math.atan2(v[0], v[1])); const sh = f.kit?.shield(); if (sh) putBy(f, sh, -0.7, -0.4);
    const down = { ...f.poses.bowed1, spine: [50, 0, 0], neck: [2, 0, 0], head: [2, 0, 0] }; f.anim.override = down; f.anim.force = true; const P = new THREE.Vector3(); G.drive = () => { K.c.bones.chest.getWorldPosition(P); P.y = Math.max(P.y, gy + 0.2) + 0.13; const q = f.c.bones.chest.worldToLocal(P.clone()), k = Math.hypot(q.x, q.y, q.z), r = Math.min(1, 0.62 / k); f.anim.override = { ...down, R: handAt([q.x * r, q.y * r, q.z * r], [0.1, -0.5, 0.85], [0, 0.85, 0.5], [-0.8, -0.2, -0.3]), gripR: 0.05 }; }; };
  // whoever is left stands where he was, if that is not in front of the lens
  const rest = () => { const hid = []; for (const f of [...G.foes, ...G.allies]) { if (cast.includes(f) || !up(f)) continue; f.pose = null; f.guarding = false; cue(f, { look: () => head(K), face: 'cool' }); if (offLine(f.pos.x, f.pos.z, [c[0], c[2]], [m[0], m[1]]) < 0.9 || cast.some(o => o.pos.distanceTo(f.pos) < 0.8)) { f.c.root.visible = false; hid.push(f); } }
    if (!W.inside) for (const [x, z, r] of [[c[0], c[2], 1.2], [(c[0] * 2 + m[0]) / 3, (c[2] * 2 + m[1]) / 3, 1.2], [(c[0] + m[0] * 2) / 3, (c[2] + m[1] * 2) / 3, 1.2], [hp.x, hp.z, 0.9], [...at(-0.7, 0).filter((_, i) => i !== 1), 0.9]]) tread(x, z, r, 1, 0.3);   /* the grass down in front of him */
    const crowd = CROWD ? [...CROWD.v, ...CROWD.t].filter(q => q.c.root.visible) : [], ranks = RANKS?.on ? RANKS.who() : null;
    partCrowd(at(1.5, 0), at(-1.5, 0), at(0, 0), 1.0); partCrowd([c[0], 0, c[2]], [m[0] - n[0] * 5, 0, m[1] - n[1] * 5], [m[0] + n[0] * 1.2, 0, m[1] + n[1] * 1.2], 1.25);
    return () => { for (const f of hid) f.c.root.visible = true; for (const q of crowd) q.c.root.visible = true; if (ranks) RANKS.set(ranks, G.t); }; };
  return { K, W, hp, v, m, n, c, gy, set, kind, foes, ours, boss, at, cast, beats, cam, see, put, off, kneelBy, rest };
}
function overHim() {
  const { W, v, m, n, c, gy, set, kind, foes, ours, boss, at, beats, cam, see, put, off, kneelBy, rest } = overShot();
  if (kind === 'pairing' && G.dorian) kneelBy(G.dorian, 0.5, 'grief');   /* he did not want to win it either */
  else if (boss && foes.length) { const [F, F2] = foes;
    if (set === 'standard') { put(F, 0.42, 1.2); if (F2) put(F2, -0.42, 1.25); beats.push([1.5, () => off(foes.slice(0, 2))]); }   /* on the one breath */
    else if (set === 'lamp') { put(F, -0.1, 1.5, { pose: 'hug', face: 'grief', look: null, to: at(2.2, 3.4).filter((_, i) => i !== 1) }); const b = at(-0.95, 1.0); layBlade(F, b[0], b[2], Math.atan2(v[0], v[1]) + 0.4); }
    else if (set === 'assayer') { { const q = at(6, 5, 1.7), away = new THREE.Vector3(...q); put(F, 0.1, 1.3, { look: () => away, face: 'mask', to: at(3, 1.6).filter((_, i) => i !== 1) }); } beats.push([1.3, () => off([F], 0.9)]); }
    else if (set === 'keep') { const her = W.keep?.court, chair = her && new THREE.Vector3(her.seat[0], her.y + 1.25, her.seat[1]); put(F, 0.1, 1.25); if (chair) beats.push([1.25, () => cue(F, { look: () => chair, face: 'worry' })]); }
    else if (set === 'pinning') put(F, 0.1, 1.35, { pose: 'easy', face: 'mask' });
    else { put(F, 0.1, 1.25, { pose: 'easy' }); beats.push([1.35, () => off([F])]); } }
  else { const go = foes.slice(0, 3); go.forEach((f, i) => put(f, [-0.5, 0.75, 0.1][i], [1.9, 2.3, 3.1][i])); if (go.length) beats.push([0.9, () => off(go, 1.2)]); if (ours) { kneelBy(ours, 0.42, 'grief'); } }
  rest();
  const far = [m[0] + (c[0] - m[0]) * 1.9, gy + 4.9, m[1] + (c[2] - m[1]) * 2.0], in1 = [cam[0] + n[0] * 0.18, cam[1] + 0.06, cam[2] + n[1] * 0.18];
  return { cam, in1, see, far, low: [m[0] + n[0] * 0.9, gy + 0.35, m[1] + n[1] * 0.9], beats };
}
// everybody as he was found, once it is dark: the next run takes them up again
function overDone() {
  const K = G.kael; G.drive = null; for (const f of [K, ...G.foes, ...G.allies, G.dorian, G.vant]) { if (!f) continue; mend(f); if (f.kit) f.kit.show(); f.kneel = false; f.atEase = false; f.pose = null; f.move.set(0, 0); f.vel.set(0, 0, 0); if (f !== K) f.anim.override = null; cue(f, null); }
}
// in a memory there is no reset: it breaks, and he is back at the desk. A press goes past any of it
async function memoryBreaks() {
  Audio.play('lose'); G.mode = 'cine'; ui.hud(false); input.showTouch(false); ui.sub(null); vq.length = 0; vBusy = 0; G.time.slow = 1.2;   /* and nothing said over it that was waiting its turn */
  const K = G.kael; cue(K, { face: 'shut' });
  for (const f of [...G.foes, ...G.allies]) { if (!f.alive() || f.state === 'down') continue; f.move.set(0, 0); cue(f, { look: head(K), face: 'cool' }); }
  unlit(); await tillDown(0.8);
  // under the cut, any swing still in the air is let go: they stand, blades down
  for (const f of [...G.foes, ...G.allies]) { if (!f.alive() || f.state === 'down' || f.state === 'idle') continue; f.action = null; f.state = 'idle'; f.t = 0; f.move.set(0, 0); if (f.anim) { f.anim.override = null; f.anim.stop(0.35); } }
  G.time.slow = 0; ui.clearCaption(); ui.voiceEl.classList.remove('show'); Voice.stop('bark'); const o = overHim();
  G.cam.cut([o.cam, o.see], [o.in1, o.see], 2.4); await hold(2.2, ...o.beats, [0.6, () => { G.mode = 'intro'; G.skipShot = false; }], [1.0, () => ui.drain(true)]);
  // then up and away from him, the colour going out of it: the memory letting go
  G.cam.cut([o.in1, o.see], [o.far, o.low], 3.6);
  await wait(2.0); ui.setVeil(true); await wait(0.9); G.mode = 'cine'; overDone();
  ui.card('THE MEMORY BREAKS', 'He is back at the desk. The thread is lost for now.', 0, ui.life(5));
  await wait(2.6); ui.hideCard(); G.woke = true;
  endRun('broken');
}
async function victory() {
  G.mode = 'cine'; Audio.play('win');
  const K = G.kael, V = G.vant;
  ui.hud(false); input.showTouch(false);
  G.time.slow = 1.4;
  V.pose = null; G.talker = null; const eyes = () => head(V).lerp(head(K), 0.45);   /* down at him, but not so far that there is only hair to see */ cue(K, { look: eyes });
  await hush(3); ui.fin(...TEXT.fin);
  await wait(2.2);
  K.facing = Math.atan2(V.pos.x - K.pos.x, V.pos.z - K.pos.z) + 0.6; K.place(); K.anim.replant(); K.anim.cape?.teleport();   /* whichever way the last blow left him, he is turned to the man he has beaten */
  K.pose = 'low'; G.cam.cut(closeUp(K, 2.6, 0.9, 0.2), closeUp(K, 2.0, 0.6, 0.06), 3);
  await wait(1.6);
  bookStory(G.ledger, 'ford', TEXT.intro[0][0], TEXT.card[1], TEXT.outro.slice(0, 3).map(x => x[1])); saveLedger(G.ledger);
  if (BANK.length) banks(true, true);   /* theirs go up; Teal's do not */
  ui.card(TEXT.win, null, 2.4);
  await wait(2.6);
  // the outro (canon) plays in full the first time it is earned; after that the record is enough
  if (!G.run || !G.ledger.seen.fordTaken) {
    // (OURS) Vant's eyes, looking up out of the river at the man who put him there; then Kael, checking
    const turn = (x, z) => { K.facing = Math.atan2(x - K.pos.x, z - K.pos.z); K.place(); K.anim.replant(); K.anim.cape?.teleport(); };
    { const t = TEXT.outro[0][1]; faceOnFloor(V, K.pos.x, K.pos.z, 3.4); cue(V, { face: 'shaken', look: () => camera.position });
      ui.caption(t, readT(t) + 0.2); await hold(readT(t), [onWord(t, 'I CHECK') - 0.1, () => { turn(V.pos.x, V.pos.z); cue(K, { look: () => head(V).lerp(head(K), 0.72) }); G.cam.cut(closeUp(K, 2.0, 0.5, -0.2), closeUp(K, 1.4, 0.34, -0.12), 2.6); }]); }
    // over his shoulder, up to the trees
    const L = G.lucan.c.root.position, eye = () => G.lucan.c.bones.head.getWorldPosition(new THREE.Vector3());
    turn(L.x, L.z); cue(V, null); cue(K, { look: eye });
    { const l = Math.hypot(L.x - K.pos.x, L.z - K.pos.z) || 1, ux = (L.x - K.pos.x) / l, uz = (L.z - K.pos.z) / l, y = K.pos.y, at = (b, s, h) => [[K.pos.x - ux * b - uz * s, y + h, K.pos.z - uz * b + ux * s], [L.x, L.y + 1.5, L.z]];
      G.cam.cut(at(3.0, 0.95, 2.05), at(1.9, 0.8, 1.95), 3.2); }
    await capW(TEXT.outro[1][1], 3.0, 3.0);
    const lf = { c: G.lucan.c, forward: () => new THREE.Vector3(Math.sin(G.lucan.c.root.rotation.y), 0, Math.cos(G.lucan.c.root.rotation.y)) };
    G.cam.cut(closeUp(lf, 2.4, -0.75, 0.06), closeUp(lf, 1.5, -0.45, 0.02), 4);   /* from his left: on the other side the standard's pole stood across his face */
    { const t = TEXT.outro[2][1], L = Math.max(3.4, Voice.len(null, t) + 0.4); ui.caption(t, L); await hold(L, [onWord(t, 'THE HIGH AUDITOR') - 0.1, () => ui.plate('auditor')], [onWord(t, 'HAD A SON'), () => ui.plate(null)]); }   /* who she is, for whoever has not yet opened the memory she is in; and then her son again */
    ui.clearCaption();
    // and what Kael looks back at him with
    G.cam.cut(closeUp(K, 1.7, -0.5, -0.05), closeUp(K, 1.35, -0.38, -0.05), 2); cue(K, { face: 'set' });
    await hold(1.7, [0.7, () => cue(K, { face: 'fury' })]);
    ui.setVeil(true); ui.card(TEXT.outro[3][0], null, 0); Voice.play(null, TEXT.outro[3][0], 'fin');
    await wait(2.4);
    ui.hideCard();
  } else { ui.setVeil(true); await wait(0.7); }
  if (G.run) { ui.hideCard(); await fordGoes(); } K.pose = null; cue(K, null); cue(V, null);
  if (G.run) {
    G.ledger.seen.fordTaken = (G.ledger.seen.fordTaken || 0) + 1; saveLedger(G.ledger); G.run.felled += 1;   /* Vant */
    if (G.run.i >= G.run.rooms.length - 1) return endRun('taken');
    // the run goes on past the Ford: a second wind for the back half, then the choice between the days
    G.run.winds += 1; ui.hideCard(); ui.hud(false); showCarried();
    return betweenDays('AFTER THE FORD', 'The crossing is Violet\'s. A second wind for what is left, and one or the other.');
  }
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
  f.coming = null; f.lift = 0; f.spin = 0; f.flash = 0; f.jolt = 0; f.atEase = false; f.sit = false; f.pose = null;
  f.queued = null; f.move.set(0, 0); f.vel.set(0, 0, 0); f.anim.stop(0.01); f.anim.replant(); f.stats = { hits: 0, taken: 0, parries: 0, maxCombo: 0 }; f.combo = 0; if (f.trail) f.trail.on = false;
}
function hideVant() { const V = G.vant; V.c.root.visible = false; V.state = 'cine'; V.trail.on = false; V.c.wear.uTele.value = 0; }
// a copy's own hair. The locks carry the colour they were made in, so what is laid over them is the difference between that and this
// a copy's own head: the hair of one of the others, a skull of his own, and a skin that is not only the same one lighter (OURS)
const TAN = [[0.9, 0.86, 0.82], [1.03, 1.02, 1.0], [0.82, 0.75, 0.7], [0.96, 0.93, 0.9], [1.0, 0.95, 0.88], [0.88, 0.8, 0.74]], SKULL = [[1.035, 0.985], [0.97, 1.03], [1.0, 0.975], [0.98, 1.015], [1.045, 1.01]];
function ownHead(c, base, i) { const t = TAN[i % TAN.length], k = SKULL[i % SKULL.length]; for (const n of ['skin', 'face']) { const m = c.mat[n]?.color; if (m) m.setRGB(m.r * t[0], m.g * t[1], m.b * t[2]); } headOf(c, base[(i + 1 + (i / base.length | 0)) % base.length], ...k); }
function dye(c, hc) {
  const b = new THREE.Color(c.def.hair?.color || '#ffffff'), k = (x, y) => Math.min(8, x / Math.max(0.012, y)), M = c.mat;
  for (const n of ['hair', 'hairS']) M[n]?.color.copy(hc); M.hairM?.color.setRGB(k(hc.r, b.r), k(hc.g, b.g), k(hc.b, b.b)); M.hairCap?.color.copy(hc).multiplyScalar(0.9); M.face?.userData.face?.uHlC?.value.copy(hc).multiplyScalar(0.72);
}
// a cadet again, and nothing on him but what he was made in
function plain(f) { f.kit.show(); f.shieldOff = true; f.pose = null; if (f.guard0) { f.anim.guard = f.guard0; f.anim.moves.stances.guardHigh = f.high0; f.anim.def = f.def; f.anim.force = true; } }
// come to rest on the ground as the ground is: a shield face up on the slope of it, a pole along it
function layFlat(q, turn) { const H = G.world.height, p = q.o.position, e = 0.3; _lz.set(H(p.x - e, p.z) - H(p.x + e, p.z), 2 * e, H(p.x, p.z - e) - H(p.x, p.z + e)).normalize(); FLAT.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, turn)); q.o.quaternion.copy(FLAT).premultiply(_qd.setFromUnitVectors(_ly.set(0, 1, 0), _lz)); p.y = H(p.x, p.z) + 0.045; q.s = 0; }
function layLong(q, yaw) {
  const H = G.world.height, p = q.o.position, s = Math.sin(yaw), c = Math.cos(yaw), k = q.o.scale.z, a = -0.8 * k, b = 1.2 * k, ha = H(p.x + s * a, p.z + c * a), hb = H(p.x + s * b, p.z + c * b), up = (hb - ha) / (b - a);
  let lift = 0; for (const u of [a, a / 2, 0, b / 2, b]) lift = Math.max(lift, H(p.x + s * u, p.z + c * u) - (ha + up * (u - a)));
  q.o.quaternion.setFromEuler(new THREE.Euler(-Math.atan(up), yaw, 0, 'YXZ')); p.y = ha - up * a + lift + 0.022; q.s = 0;
}
// a thing somebody had, in the world on its own from where it was
function loose(f, s) {
  s.updateWorldMatrix(true, true); const L = G.flung || (G.flung = []); let q = L.find(x => x.part === s); if (!q) { q = { f, part: s, o: s.clone() }; scene.add(q.o); L.push(q); }
  s.visible = false; s.matrixWorld.decompose(q.o.position, q.o.quaternion, q.o.scale); q.o.visible = true; q.long = 0; q.soft = false; q.t = 0; return q;
}
// and nobody goes down with a pole or a shield through him: whatever is on his arm or in both his hands, he lets go of (OURS)
function letGo(f) {
  const P = f.kit.parts, s = f.kit.shield(), p = P.lance?.visible ? P.lance : P.tentpole?.visible ? P.tentpole : null, u = f.forward();
  if (s) { f.shieldOff = true; const q = loose(f, s); q.v = new THREE.Vector3(u.z * 1.5 + u.x * 0.3, 0.9, -u.x * 1.5 + u.z * 0.3); q.w = new THREE.Vector3(u.x, 0, u.z); q.s = -3.5; q.soft = true; }
  if (p) { const q = loose(f, p); q.v = new THREE.Vector3(-u.z * 1.2 + u.x * 0.5, 0.7, u.x * 1.2 + u.z * 0.5); q.w = new THREE.Vector3(0, 1, 0); q.s = 0.8; q.soft = true; q.long = 1; }
}
// put down beside him, flat
function putBy(f, s, d, w) { const u = f.forward(), q = loose(f, s), x = f.pos.x + u.x * d + u.z * w, z = f.pos.z + u.z * d - u.x * w; q.o.position.set(x, 0, z); layFlat(q, f.facing + 0.5); }
// the shield struck off a man's arm: it goes over his shoulder, comes down on its rim, and lies there
function flingShield(f) {
  const s = f.kit?.shield(); if (!s) return; f.shieldOff = true; f.guarding = false; const q = loose(f, s), away = f.pos.clone().sub(G.kael.pos).setY(0).normalize();
  q.v = new THREE.Vector3(away.x * 2.6 - away.z * 1.6, 3.4, away.z * 2.6 + away.x * 1.6); q.w = new THREE.Vector3(away.z, 0.3, -away.x).normalize(); q.s = 11; q.t = 0;
  G.fx.sparks(q.o.position.clone(), [0, 1, 0], 18); G.fx.dust(q.o.position.clone(), 8, [0.62, 0.5, 0.36]);
}
const FLAT = new THREE.Quaternion(), _qd = new THREE.Quaternion(), _lz = new THREE.Vector3(), _ly = new THREE.Vector3();
function flungTick(dt) {
  fallenTick();
  for (const L of [G.foes, G.allies || []]) for (const f of L) if (f.hp <= 0 && f.kit && !f.gaveUp && f.state === 'down' && f.t > 0.1 && f.c.root.visible) letGo(f);
  for (const q of G.flung || []) { if (!q.o.visible || q.s === 0) continue; q.t += dt; q.v.y -= 12 * dt; q.o.position.addScaledVector(q.v, dt); q.o.quaternion.premultiply(_qd.setFromAxisAngle(q.w, q.s * dt)); if (q.long) { _lz.set(0, 0, 1).applyQuaternion(q.o.quaternion); _ly.copy(_lz).setY(0).normalize(); q.o.quaternion.premultiply(_qd.setFromUnitVectors(_lz, _lz.clone().lerp(_ly, Math.min(1, dt * 7)).normalize())); }   /* a pole comes down along its length */
    const y = G.world.height(q.o.position.x, q.o.position.z) + 0.03;
    if (q.o.position.y < y + 0.2 && q.v.y < 0) { if (q.v.y < -2.2) { q.v.set(q.v.x * 0.4, -q.v.y * 0.34, q.v.z * 0.4); q.s *= 0.5; G.fx.dust(q.o.position.clone(), q.soft ? 2 : 5); Audio.play('laid', q.soft ? 0.3 : 0.6); } else if (q.long) { _lz.set(0, 0, 1).applyQuaternion(q.o.quaternion).setY(0).normalize(); layLong(q, Math.atan2(_lz.x, _lz.z)); } else { layFlat(q, q.t * 5); } } }
}
// The one they looked to is down (OURS): the rest of them give ground, and what was holding them up goes out of them
function leaderDown(D, by) {
  const K = G.kael, L = G.foes.filter(f => f !== D && f.hp > 0); if (!L.length) return;
  for (const f of L) if (f.ai && f.pos.distanceTo(D.pos) < 12) { f.ai.scare = 1.8 + Math.random() * 0.8; f.ai.cool = Math.max(f.ai.cool, 1.6); f.poise = Math.min(f.poise, f.maxPoise * 0.5); }
  if (by === K) K.fury = Math.min(100, K.fury + 12); G.ring.callTill = 0; ENV.pop('THEIR LEADER IS DOWN', head(D), 'gold');
}
// What to do about each of them, said once in a run's fighting and once only (OURS): a line at the foot of the screen, when he is near enough to be looked at
const KNOW = { n: 'A green cadet swings too soon. Let it miss, and cut in on the stumble.', s: 'A steady hand waits for a cut, and answers it. Kick, or let them go first.', p: 'The shield turns a light cut. Kick it, or keep at it until it breaks.', f: 'The one with the pennon sends the others in. Take that one first.' };
function knowTick() {
  const S = G.ledger.seen; if (G.t < (G.knowAt || 0) || vTalk() || G.tut || G.mode !== 'fight') return;
  const f = G.foes.find(q => q.hp > 0 && KNOW[q.kind] && !S['met_' + q.kind] && q.pos.distanceTo(G.kael.pos) < 6.5); if (!f) return;
  S['met_' + f.kind] = 1; G.knowAt = G.t + 9; saveLedger(G.ledger); ENV.pop(f.kindName.toUpperCase(), head(f), 'gold'); const r = G.room; ui.sub(null, KNOW[f.kind], { hint: true }); setTimeout(() => { if (G.room === r && G.mode === 'fight') ui.sub(null); }, 4600);
}
function clearFoes() {
  if (G.unlook) { const u = G.unlook; G.unlook = null; u(); }
  for (const f of [...G.pool, ...G.vpool]) { f.c.root.visible = false; f.trail.on = false; f.hp = 0; f.ai?.drop(); f._att = null; cue(f, null); }
  hideBosses(); if (GUARDS && !G.walk) for (const f of GUARDS) { f.c.root.visible = false; f.trail.on = false; }
  for (const f of G.pool) if (f.gaveUp) rise(f); roundOver();
  for (const f of [...G.pool, ...G.vpool]) if (f.kit) plain(f); if (G.flung) for (const s of G.flung) s.o.visible = false;
  G.foes = []; G.ais = []; G.allies = []; lampCrowd(false); if (G.ring) G.ring.day = null;
  for (const R of [G.ring, G.vring]) { R.token = null; R.all = []; R.tokens.clear(); R.max = 1; }
  if (G.kael) G.kael._att = null; FALLEN?.clear();
}
function resetFight(full) {
  const K = G.kael, V = G.vant;
  for (const f of [K, V, ...G.foes]) fresh(f);
  K.fury = 0; K.pos.set(0.4, 0, 2.6); K.facing = Math.PI; V.pos.set(-0.4, 0, -3.4); V.facing = 0;
  if (full) { K.pos.set(0.6, 0, 6.2); G.ease = 0; G.winds = 1; G.said.clear(); G.kaelHits = 0; G.started = 0; for (const f of [K, V, ...G.foes]) freshWear(f); }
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
  G.mode = 'hub'; ui.sub(null); G.run = null; G.room = null; G.enc = null; G.melee = false; G.mods = newMods(); G.paused = false;
  clearFoes(); housePool(null); cloak(false); if (G.world) { G.world.arena = null; G.world.setInterior(false); G.world.storm(false); courtShow(false); } if (G.kael) G.kael.boots = false; if (G.dorian) { G.dorian.c.root.visible = false; G.dorian.trail.on = false; } G.tut = null; ui.lesson(null);
  ui.hud(false); input.showTouch(false); ui.hideCard(); ui.clearCaption(); ui.strip(null); ui.carried([], 0); ui.pause(false); ui.drain(false);
  G.view = 'hub'; G.hubT = G.t; G.hub.enter(G.hubAt); G.hubAt = null; G.bookOpen = false; G.hub.lean(false); ui.grade('spire'); if (G.woke) { G.woke = false; G.hub.wake(); Audio.play('breath', 0.7); }
  ui.setVeil(false); if (touchy && input.touch) input.mode = 'touch'; ui.mode = input.mode; G.hubRoom = undefined; ui.desk(true, false); input.showTouch(!!input.touch && (input.mode === 'touch' || touchy), true);
}
// the playtest note, before the desk takes any input: what this is, what is in it, what is broken, what is next
function openWelcome(again) {
  if (G.mode !== 'hub') return;
  G.mode = 'welcome'; ui.desk(false); ui.hubPrompt(null); input.showTouch(false); ui.mode = input.mode;
  G.wel = welcome(ui, { again, onSound: () => Audio.toggle(), onBegin: () => { G.wel = null; G.mode = 'hub'; G.hubT = G.t; if (!again) return openAccounts(true); ui.desk(true); input.showTouch(!!input.touch && (input.mode === 'touch' || touchy), true); } });
}
// who is keeping the ledger: after the welcome note, and from the ledger's own page
function openAccounts(first, toBook = false) {
  if (G.mode !== 'hub') return;
  if (G.bookOpen) closeBook();
  G.mode = 'accounts'; ui.desk(false); ui.hubPrompt(null); input.showTouch(false); ui.mode = input.mode;
  G.acc = accountsMenu(ui, { first, onDone: (changed) => {
    G.acc = null; G.mode = 'hub'; G.hubT = G.t;
    if (changed) { G.ledger = loadLedger(); G.hub.reseen(G.ledger.before); const a = currentAccount(); if (a) ui.pop(`${a.name.toUpperCase()}`, innerWidth / 2, innerHeight * 0.2, 'dim'); }
    if (toBook) openBook(); else { ui.desk(true); input.showTouch(!!input.touch && (input.mode === 'touch' || touchy), true); }
  } });
}
G.accounts = () => openAccounts(false);
G.welcome = () => openWelcome(true); G.audio = Audio;
// the fourth ring as he remembers it, the landing behind the painted line, and the book (ringplay.js)
const ringT = makeRing({ G, ui, input, Audio, wait: (s) => wait(s), save: () => saveLedger(G.ledger), note: (ctx, who, text) => bookNote(G.ledger, ctx, who, text),
  near: { get I() { return G.ins || (G.ins = makeInserts({ shadows: !P.noShadow })); }, show(k, n, d) { if (/manifest|sorrel/.test(k) && !this.is(k, n)) Audio.play('page'); this.I.show(k, n, d); }, is: (k, n) => G.ins?.key === k && G.ins.n === n, hide: () => G.ins?.hide(), drop: () => G.ins?.drop(), warm(ks) { this.I.warm(ks); renderer.compile(this.I.scene, this.I.cam); } } }); G.fourth = ringT;
// he has stopped by something in the room: the ledger, or a thing that opens a memory from before
function hubAct(spot) {
  if (!spot || G.mode !== 'hub' || G.bookOpen) return;
  if (spot.id === 'desk') return openBook();
  if (spot.ring) return ringT.scene(spot);
  if (spot.svc) return ringT.service(spot);
  if (spot.book) return ringT.openBook();
  if (spot.memory) return recall(spot.memory, spot.id);
}
// a memory from before the Spire, opened from a thing in the room; back to that thing after
async function recall(id, spotId) {
  if (G.mode !== 'hub' || G.bookOpen) return;
  G.mode = 'recall'; ui.desk(false); ui.hubPrompt(null); ui.clearCaption(); input.showTouch(false); G.hub.stop(); ui.setVeil(true);
  { const m = BEFORE_MEMORIES.find(x => x.id === id); if (m) ui.card(m.name.toUpperCase(), m.when, 0, ui.life(m.at)); }   /* the name is up before the first memory's engine is built, not a black wait */
  await wait(0.6);
  if (!G.recall) G.recall = makeRecall(renderer, ui, { quality: 0.6 * P.char, shadow: P.shadow, shadows: !P.noShadow, note: (who, text) => bookNote(G.ledger, G.bookCtx, who, text) });
  { const m = BEFORE_MEMORIES.find(x => x.id === id); G.bookCtx = m ? { key: 'mem:' + id, kind: 'mem', label: m.name, where: m.name } : null; }
  G.view = 'recall';
  const done = await G.recall.play(id); G.bookCtx = null; saveLedger(G.ledger);
  let brought = null;
  if (done) { Audio.play('remember'); G.ledger.before = G.ledger.before || []; brought = recallBefore(G.ledger, id); saveLedger(G.ledger); G.hub.mark(id); }
  ui.setVeil(true); await wait(0.7);
  G.hubAt = spotId; enterHub();
  if (qName === 'mobile') { G.recall.dispose(); G.recall = null; }   // a phone does not carry a memory's people and rooms back into the runs
  // what it brings into the runs, said once, the first time
  if (brought) { await wait(1.2); ui.caption(`Brought back for the runs: ${brought.name}. ${brought.text}`, 6); }
}
// dev: stop at a thing in the room as if walked there (headless checks)
G.act = (id) => hubAct(G.hub.spots.find(q => q.id === id)); G.openBook = () => openBook();
G.carryId = (id) => { if (G.run && memory(id) && !G.run.mem.includes(id)) carry(memory(id)); };   // dev: carry a memory into the run
let bookHub = false;   /* the ring's things and the service landing, counted in the roster once the room is built */
function bookHubScenes() { if (bookHub || !G.hub?.spots) return; bookHub = true;
  bookScene('ring', 'The fourth ring', [], G.hub.spots.filter(q => q.ring).map(q => ({ id: q.ring, label: q.label, lines: [1] })));
  bookScene('svc', 'Behind the painted line', [], G.hub.spots.filter(q => q.svc && q.svc !== 'back').map(q => ({ id: q.svc, label: q.label, lines: [1] }))); }
function closeBook() { G.bookOpen = false; G.hub.lean(false); ui.ledger(false); ui.desk(true); input.showTouch(!!input.touch && (input.mode === 'touch' || touchy), true); }
function openBook() {
  if (G.mode !== 'hub') return;
  G.bookOpen = true; G.bookAt = G.t; G.hub.lean(true); ui.desk(false); input.showTouch(false); ui.mode = input.mode;   // its buttons wear the face of the device in hand
  const L = G.ledger;
  ui.ledger(true, L, CALENDAR, MEMORIES.map(m => { const sp = m.from && G.hub.spots.find(q => q.memory === m.from); return { id: m.id, name: m.name, text: m.text, on: L.recalled.includes(m.id), how: howLocked(L, m.id, sp && `Remember “${sp.label}”, ${sp.at[0] < 2.6 ? 'in his room' : 'out on the ring'}.`) }; }), {
    about: () => { closeBook(); openWelcome(true); }, ring: ringTally(L),
    roster: () => { Audio.play('page'); G.rosterDesk = true; ui.roster(rosterOf(G.ledger), () => { Audio.play('back'); G.rosterDesk = false; ui.roster(null); }); },
    open: () => startRun(), cont: () => startRun(1, true), accounts: () => openAccounts(false, true), account: currentAccount(), duel: () => practice('duel'), melee: () => practice('melee'), spar: () => spar(),
    close: closeBook,
    forget: () => { G.ledger = clearLedger(); openBook(); },
  });
}
// the page turns: out of the room and into the valley
async function toValley(title, sub) {
  G.mode = 'cine'; ui.ledger(false); ui.desk(false); ui.setVeil(true);
  await wait(0.7);
  G.view = 'valley'; G.bookOpen = false;
  ui.loadPlates(PLATES);
  const life = title === 'THE ASSAY' ? ui.life(3) : '';
  if (title) ui.card(title, sub, 0, life);
  if (G.poolReady && G.vpool.length < P.line[1]) { ui.card(title || 'THE ASSAY', 'Calling the line', 0, life); G.waiting = true; G.blind = true; await G.poolReady; G.waiting = false; G.blind = false; if (title) ui.card(title, sub, 0, life); }
}

// ------------------------------------------------------------------------------ not for the record: the duel alone, and the melee
// Teal cadets, one after another, on the Ford's ground: the first style test's fight, a place to feel the pace.
const SPAWN = [[-1.6, 0, -6.4], [1.9, 0, -7.0], [0.2, 0, -8.2]];
async function practice(kind) {
  const first = G.mode === 'load';
  if (first) { G.mode = 'cine'; ui.setVeil(true); G.view = 'valley'; if (kind === 'melee' && G.poolReady) { ui.card('TEAL CADETS', 'Calling the line', 0); await G.poolReady; } }
  else await toValley(kind === 'melee' ? 'TEAL CADETS' : 'THE FORD', 'Not for the record');
  const K = G.kael, V = G.vant;
  G.world.setInterior(false); G.world.storm(false); G.kael.boots = false; if (G.dorian) G.dorian.c.root.visible = false;
  G.run = null; G.room = null; G.mods = newMods(); G.world.arena = null; setHour(kind === 'melee' ? 'noon' : 'ford'); G.cam.yaw = ARENAS.ford.cam; G.cam.zoom = 1;
  clearFoes(); K.maxHp = 100; K.gdMax = 3; K.maxPoise = 45;
  G.enc = kind; G.melee = kind === 'melee';
  if (G.melee) {
    G.foes = G.pool.slice(0, 3);
    G.foes.forEach((f, i) => { dress(f, { name: 'Cadet', hp: 44, poise: 18, speed: 3.6, dmg: 1 }); f.c.root.visible = true; f.ai = new CadetAI(f, K, G.ring, i); });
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
async function startRun(part = 1, resume = false) {
  const back = resume ? resumeRun(G.ledger) : null; if (resume && !back) resume = false;
  if (G.mode === 'load') { G.mode = 'cine'; ui.setVeil(true); G.view = 'valley'; if (G.poolReady) await G.poolReady; }
  else await toValley('THE ASSAY', back ? `Taken up again · ${G.ledger.cont.place}` : part === 2 ? 'Four years after the furnace · after the Ford' : 'Four years after the furnace');
  const K = G.kael;
  const seed = Q.get('seed') ? +Q.get('seed') : undefined;
  if (!back) dropCheckpoint(G.ledger);   /* a new run gives up the one left open */
  G.run = back ? back.run : newRun(G.ledger, seed, Q.get('room') ? { type: Q.get('room'), at: +(Q.get('at') || 0) } : null, part); G.mods = newMods(); G.enc = 'room'; G.melee = false;
  G.run.started = G.t - (G.run.secs || 0); G.started = G.t; G.kaelHits = 0; G.ease = 0; G.felled = 0; G.said.clear();
  K.maxHp = 100; K.gdMax = 3; K.maxPoise = 45; fresh(K); freshWear(K); K.fury = 0;
  fresh(G.vant); freshWear(G.vant);
  if (back) {
    // what he carried, carried again; the second winds and the health he had when the day began
    const mem = G.run.mem, winds = G.run.winds; G.run.mem = []; for (const id of mem) carry(memory(id)); G.run.winds = winds; showCarried();
    if (back.hp) { K.maxHp = Math.max(K.maxHp, back.hp.max || 0); K.hp = Math.max(1, Math.min(K.maxHp, back.hp.hp || K.maxHp)); }
    await wait(1.1); ui.hideCard();
    return enterRoom(G.run.i, true);
  }
  await wait(1.1);
  if (part === 2) {
    // he comes to day twenty-six with what the first half gave him: two memories, if any have come back
    ui.hideCard();
    for (let k = 0; k < 2; k++) { const opts = offer(G.run, G.ledger); if (opts.length) carry(await choose('WHAT HE CARRIES', k ? 'And one more.' : 'Twenty-five days are behind him. Carry two memories into the rest.', opts)); }
    // dev: ?at=N opens on the Nth set piece, ?night=dais (or cloak) on that night
    const at = Q.get('night') ? G.run.rooms.findIndex(r => r.id === Q.get('night')) : G.run.rooms.findIndex(r => r.set === PART2[Math.max(0, Math.min(PART2.length - 1, +(Q.get('at') || 0)))]);
    return enterRoom(Math.max(0, at));
  }
  if (!G.ledger.seen.opening || Q.get('opening')) await opening();
  await enterRoom(Q.get('eve') ? G.run.rooms.findIndex(r => r.kind === 'camp') : Q.get('day3') ? 1 : 0);   // dev: ?day3=1 opens on the camp, ?eve=1 on the night before the Ford
}
// the first time: the valley, what the Assay is, and who he is. Any button moves it on.
async function opening() {
  const K = G.kael;
  G.mode = 'intro'; ui.hud(false); input.showTouch(false); clearFoes(); hideVant();
  G.world.setInterior(false); G.world.storm(false); G.kael.boots = false; G.world.arena = null; setHour('morning');
  K.state = 'idle'; K.action = null; K.vel.set(0, 0, 0); K.move.set(0, 0); G.ease = true;
  K.pos.set(1.4, 0, 7.6); K.facing = Math.atan2(6.2 - 1.4, 7.6 - 7.6) * 0 + 2.4; K.place(); K.anim.replant(); K.anim.cape?.teleport();
  ui.loadPlates(PLATES);   /* what he says of himself, seen: stills of his own memories (OURS: which, and on which words) */
  ui.card('FOUR YEARS AFTER THE FURNACE', 'The Assay', 0, ui.cal(1, true), 'strip');
  if (G.vpool?.length && G.pool?.length) setTimeout(() => { buildRanks(); }, 500);   /* behind the card */
  await wait(3.2);
  ui.hideCard(); ui.setVeil(false);
  for (const o of OPENING) {
    if (OPENING.indexOf(o) === 3 && G.vpool?.length) muster({ n: 26, teal: 0, near: 2.4, wide: 9 });   /* his House at his back, for the three things he says about being one of them (OURS) */
    if (o.kael) { const to = closeUp(K, o.kael[0] * 0.8, o.kael[1] * 0.7, 0.05); G.cam.cut(closeUp(K, o.kael[0], o.kael[1], 0.15), to, 6);
      // where his eyes go on each of his lines (OURS): out over the valley; up, the way the lift came; and, last, at us
      const fw = new THREE.Vector3(Math.sin(K.facing), 0, Math.cos(K.facing)), n = OPENING.indexOf(o) - 3;
      cue(K, { look: n === 0 ? K.pos.clone().addScaledVector(fw, 9).setY(1.1) : n === 1 ? K.pos.clone().addScaledVector(fw, 6).setY(4.2) : new THREE.Vector3(...to[0]) }); }
    else G.cam.cut(o.shot[0], o.shot[1], 6);
    ui.where(o.where?.[0], o.where?.[1]);
    ui.caption(o.cap, 0);
    const at = (w) => onWord(o.cap, w), L = Math.max(3.2, o.cap.length * 0.045, Voice.len(null, o.cap) + 0.35);
    const seen = o.cap.startsWith('I WAS NOT') ? [[at('I WAS BORN SIX') - 0.1, () => { ui.plate('home'); ui.where('Cinderwell', 'Tier Six · before the furnace'); }], [at('THEY BURNED') - 0.1, () => { ui.plate('seren'); ui.where('Seren', 'His wife'); }], [at('FOR A CRIME') - 0.35, () => { ui.plate('furnace'); ui.where('The heart-furnace', 'Four years ago'); }], [at('THAT WAS') + 0.1, () => { ui.plate(null); ui.where(null); K.pose = 'washer'; }]]
      : o.cap.startsWith('SO I LET') ? [[0.05, () => { ui.plate('kael'); ui.where('Kael Brennick', 'As he was'); }], [at('INTO THEIR SHAPE') - 0.15, () => { ui.plate('table'); ui.where('The Table', 'Half a year after the furnace'); }], [at('AND CAME UP') - 0.1, () => { ui.plate(null); ui.where('Edric Sorrel', 'As they know him'); }]] : null;
    if (seen) { await hold(L + (o.cap.startsWith('I WAS NOT') ? 0.5 : 0), ...seen); ui.plate(null); K.pose = null; continue; }
    // (OURS) her washer, when he comes to her; his hand is down again before the next line, and he is one of them
    const burned = o.cap.indexOf('THEY BURNED MY WIFE') > 0; K.pose = null;
    await hold(Math.max(3.2, o.cap.length * 0.045, Voice.len(null, o.cap) + 0.35), ...(burned ? [[onWord(o.cap, 'THEY BURNED') - 0.3, () => { K.pose = 'washer'; }]] : []));
  }
  K.pose = null; ui.where(null); ui.clearCaption(); cue(K, null);
  G.ledger.seen.opening = 1; saveLedger(G.ledger);
  ui.setVeil(true); await wait(0.7); lampCrowd(false);
}
// one of two or three things, on slips of paper
function choose(title, sub, opts, onSel = null, look = null) {
  ui.loadPlates(opts.filter(o => o.apply && CARRIED[o.id]).map(o => CARRIED[o.id]));
  return new Promise(res => { G.mode = 'choice'; input.showTouch(false); ui.choice(title, sub, opts, (i) => { G.mode = 'cine'; const o = opts[i], v = Voice.len('Kael', o.name);
    if (o.apply && CARRIED[o.id]) { ui.glimpse(CARRIED[o.id], 1.7); return setTimeout(() => { ui.forget(); res(o); }, 1900); }   /* a memory taken up: he sees it */
    if (!v) return res(o);
    ui.sub('Kael', o.name); setTimeout(() => { ui.sub(null); res(o); }, (v + 0.45) * 1000); }, look || /MEMORY/.test(title), onSel); });   /* a picked line he says aloud */
}
function carry(m) {
  const K = G.kael, run = G.run, hp0 = G.mods.maxHp;
  run.mem.push(m.id); m.apply(G.mods, run);
  if (G.mods.maxHp !== hp0) { const add = G.mods.maxHp - hp0; K.maxHp += add; K.hp += add; }
  K.gdMax = 3 + G.mods.guard; K.maxPoise = 45 * G.mods.poise;
  showCarried();
}
// what kind of man a pooled body is today: his health, his reach, how he is told apart
const GILT = new THREE.Color('#d9b45a');
function dress(f, o) {
  if (f.kit) {   /* House Teal's own; a man with a name keeps the stance he has */
    f.kit.show(o.kit); f.faces = KIN > 2 && f.c.expr ? o.faces || (o.way === 'early' ? ['fear', 'fear'] : ['stern', 'strain']) : null; f.shieldOff = !(o.kit || []).includes('shield'); f.pose = null;
  { const W = o.way ? WAYS[o.way] : null, A = f.anim, S = A.moves.stances; f.guard0 = f.guard0 || A.guard; f.high0 = f.high0 || S.guardHigh; A.guard = W ? { ...f.guard0, ...W } : f.guard0; S.guardHigh = o.way === 'wall' ? { ...f.guard0, ...WAYS.wallUp } : f.high0; A.force = true;
    if (A.waits) A.waits.temper = { early: 'nervous', lead: 'steady', wall: 'drilled', duel: 'drilled', quick: 'restless', wait: 'steady' }[o.way] || A.waits.own || (A.waits.own = A.waits.temper);
    A.def = o.way === 'early' ? (f.def0 || (f.def0 = { ...f.def, move: { ...f.def.move, nerves: 0.5, tremble: 0.75 } })) : f.def; }
  }
  f.maxHp = o.hp; f.maxPoise = o.poise; f.speedMax = o.speed; f.dmgScale = o.dmg ?? 1; f.kindName = o.name; f.reach = o.reach || 0; f.stepK = o.step ?? 1; f.draws = o.draws || 0; f.after = o.after || null; f.sitAs = o.sits || null;
  f.c.root.scale.setScalar((o.scale || 1) * (f.c.build || 1));
  const bl = f.c.sockets.blade; if (bl) bl.group.scale.set(1, 1, o.blade || 1);          // a lancer's blade is half as long again
  // a trained blade wears gilt at the shoulder, where a cadet wears his House's colour
  for (const k in f.c.mat) if (k === 'accent' || k.startsWith('accent+')) { const acc = f.c.mat[k]; if (!f.c.own?.has(acc)) continue; if (!acc.userData.c0) acc.userData.c0 = acc.color.clone(); acc.color.copy(o.gilt && k !== 'accent+kit' ? GILT : acc.userData.c0); }
}
// where the other House comes onto the field: one of the arena's approaches, on its edge
function edge(A, ang, back = 0.7) {
  const rx = (A.rx || A.r) - back, rz = (A.rz || A.r) - back;
  return [A.c[0] + Math.sin(ang) * rx, A.c[1] + Math.cos(ang) * rz];
}
// the fallen stay where they fell (char/fallen.js). Not on a phone, which has not the memory to spare for it
let FALLEN = null; const dropped = (f) => (G.flung || []).filter(q => q.f === f && q.o.visible).map(q => q.o);
// everybody who is lying there today, for the feet of the rest (lying.js)
function lyingTick(dt) {
  const L = G.world.lying || (G.world.lying = []); L.length = 0; if (G.enc !== 'room' || !G.room?.type || G.room.set) { G.world.falling = null; return; }
  G.world.falling = (G.world.falling || []).filter(q => q.f.state === 'down' && q.f.t < 0.8 && q.f.c.root.visible);
  for (const f of [...G.foes, ...G.allies]) { if (f.hp > 0 || f.state !== 'down' || f.t < 0.8 || !f.c.root.visible) { f.lie = null; continue; } const q = f.lie; if (!q || f.t < 2.2 || Math.hypot(q.px - f.pos.x, q.pz - f.pos.z) > 0.03) { const w = q ? q.w : 0; Object.assign(f.lie = lieOf(f), { w, px: f.pos.x, pz: f.pos.z }); } f.lie.w = Math.min(1, f.lie.w + dt * 3); L.push(f.lie); }
  for (const q of FALLEN?.list || []) L.push(q.lie); for (const f of G.foes) if (f.round && f.c.root.visible) L.push(roundAt(f));
}
// The line has gone, and he has seen it done before anybody else there has (OURS). If he is let stand (nothing is asked of him), the blade comes down
// and his eyes go along them, one back after another; for a moment it is not a soldier's face. The first thing asked of him ends it
const WATCHED = [[0.12, 'bare'], [1.15, 'lowered'], [1.95, null]], _seen = new THREE.Vector3();
function kaelWatches(dt, pressed) {
  const K = G.kael, D = G.ring.day; if (!D?.broke || (D.bt >= 2.35 && !D.low)) return;
  if ((D.bt > 0.35 && pressed.size) || K.guarding || K.state === 'hit' || K.state === 'stagger' || K.state === 'down') D.acted = true;
  D.still = K.state === 'idle' && !K.air && K.move.lengthSq() < 0.02 ? (D.still || 0) + dt : 0;
  const low = !!watching() && D.still > 0.12; if (low === !!D.low) return; D.low = low; if (low) K.pose = 'low'; else if (K.pose === 'low') K.pose = null;
}
const watching = () => { const D = G.ring.day; return D?.broke && D.bt < 2.35 && !D.acted ? D : null; };
function watched(K) {   /* the one he is looking at: from the left of them to the right, a little over half a second each */
  const D = watching(); if (!D) return null; if (!D.eyes) { const s = Math.sin(K.facing), c = Math.cos(K.facing); D.eyes = G.foes.filter(f => f.hp > 0 && !f.coming && f.pos.distanceTo(K.pos) < 14).map(f => ({ f, a: Math.atan2((f.pos.x - K.pos.x) * c - (f.pos.z - K.pos.z) * s, (f.pos.x - K.pos.x) * s + (f.pos.z - K.pos.z) * c) })).filter(q => Math.abs(q.a) < 1.5).sort((a, b) => b.a - a.a).map(q => q.f); if (D.eyes.length > 4) D.eyes = [0, 1, 2, 3].map(i => D.eyes[Math.round(i * (D.eyes.length - 1) / 3)]); }
  const f = D.eyes[Math.min(D.eyes.length - 1, Math.floor(D.bt / 2.35 * D.eyes.length))]; if (!f) return null; const h = f.headPos(); if (!D.eye) D.eye = h.clone(); return _seen.copy(D.eye.lerp(h, 0.14));
}
function fallenTick() {   /* one copy at a time, once he has come to rest, before anybody wants the body */
  if (!FALLEN || G.mode !== 'fight' || !G.room || !(G.room.spawned < G.room.roster?.length) || G.t < (FALLEN.next || 0)) return;
  { const f = G.foes.find(q => FALLEN.owed(q)); if (f) { FALLEN.rest(FALLEN.owed(f), dropped(f)); FALLEN.next = G.t + 0.12; return; } }
  const f = G.foes.filter(q => q.hp <= 0 && q.c.root.visible && q.state === 'down' && q.t > 1.9 && !FALLEN.has(q) && !(G.flung || []).some(s => s.f === q && s.o.visible && s.s !== 0)).sort((a, b) => b.t - a.t)[0]; if (!f) return;
  FALLEN.copy(f, dropped(f)); FALLEN.next = G.t + 0.12;
}
// how a file comes on once the fight has begun (OURS): along the open way nearest its own approach, from far enough out that nobody sees it start. Never out of Violet's own camp, nor through the two hosts where they stand
function wayIn(A, ang) {
  const H = G.world.height, wet = G.world.waterDepth, solid = [...G.world.blockers.map(b => [b[0], b[1], b[2] + 0.6]), ...G.world.bushes.map(b => [b[0], b[1], b[2] * 0.7 + 0.3])]; let best = null, least = 1e9;
  for (const o of [0, 0.3, -0.3, 0.6, -0.6, 0.9, -0.9]) {
    const [ex, ez] = edge(A, ang + o), l = Math.hypot(ex - A.c[0], ez - A.c[1]);
    for (const w of [0, 0.4, -0.4, 0.8, -0.8]) {
      const b = Math.atan2(ex - A.c[0], ez - A.c[1]) + w, ux = Math.sin(b), uz = Math.cos(b); let h = H(ex, ez);
      for (let d = 0.4; d <= 12; d += 0.4) {
        const x = ex + ux * d, z = ez + uz * d, y = H(x, z); if (Math.abs(y - h) > 0.34 || wet(x, z) > 0.4 || (G.room.set ? z < -8.2 : Math.hypot(x - CAMP.fire[0], z - CAMP.fire[1]) < 7) || solid.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2])) break; h = y;
        if (d < 3) continue; _way.set(x, y + 1, z).project(camera); const seen = _way.z < 1 && Math.abs(_way.x) < 1.15 && _way.y > -1.2 && _way.y < 1.12, c = d * 0.35 + Math.abs(o) * 3 + Math.abs(w) * 0.8 + (seen ? 14 - d * 0.7 : 0);
        if (c < least) { least = c; best = { o, d, ux, uz, seen }; }
      } } }
  return best;
}
const _way = new THREE.Vector3();
const dryRun = (x, z, tx, tz) => { const n = Math.ceil(Math.hypot(tx - x, tz - z) / 0.35); for (let i = 0; i <= n; i++) { const px = x + (tx - x) * i / n, pz = z + (tz - z) * i / n; if (G.world.waterDepth(px, pz) > 0.44 || G.world.blockers.some(b => Math.hypot(b[0] - px, b[1] - pz) < b[2] + 0.4)) return false; } return true; };
// one who put his blade down is given it back, and is on his feet again
function rise(f) { f.gaveUp = false; f.kit?.show(); mend(f); f.anim.override = null; f.state = 'idle'; G.cue.delete(f); }
function spawnFoe(ty, k = 0, n = 1) {
  const K = G.kael, R = G.room, A = ARENAS[R.arena];
  // the body that has lain longest
  const free = G.pool.filter(f => f.hp <= 0 && !(f.c.root.visible && f.state === 'down' && f.t < 1.6)).sort((a, b) => (b.c.root.visible ? b.t : 99) - (a.c.root.visible ? a.t : 99));
  const f = free[0]; if (!f) return false;
  if (f.c.root.visible && !(FALLEN && f.hp <= 0 && FALLEN.leave(f, dropped(f), K.pos))) G.fx.dust(f.pos.clone().setY(f.pos.y + 0.2), 6);
  if (FALLEN) { FALLEN.forget(f); for (const q of G.flung || []) if (q.f === f) q.o.visible = false; }
  const o = FOES[ty], side = A.from[R.side % A.from.length], run = G.mode === 'fight' && R.kind === 'fight' && !G.world.inside;
  if (!k) R.way = run ? wayIn(A, side) : null;
  const W = R.way, ang = side + (W ? W.o : 0) + (k - (n - 1) / 2) * 0.3 + (Math.random() - 0.5) * 0.12, to = edge(A, ang); let [x, z] = to;
  if (W) { const d = W.d + (k % 2) * 0.9 + Math.random() * 0.4, s = (k - (n - 1) / 2) * 0.85, [cx, cz] = edge(A, side + W.o); x = cx + W.ux * d + W.uz * s; z = cz + W.uz * d - W.ux * s;
    if (!dryRun(x, z, ...to)) { to[0] = cx; to[1] = cz; x = cx + W.ux * (W.d - k * 0.8); z = cz + W.uz * (W.d - k * 0.8); } }   /* a hole or a trunk in his own way: down the middle, after the others */
  f.pos.set(x, 0, z); f.facing = Math.atan2(K.pos.x - x, K.pos.z - z);
  if (R.set === 'valley') f.second = R.spawned >= R.roster.length * 0.5;   /* the first House, and then the other */
  if (G.house) housePool(G.house);
  f.kind = ty; dress(f, o); f.c.root.visible = true; if (f.gaveUp) rise(f);
  fresh(f); freshWear(f); f.place(); f.anim.replant(); f.anim.cape?.teleport();
  if (W) { f.coming = { x: to[0], z: to[1], t: 0, speed: f.speedMax, on: !R.set, near: () => f.pos.distanceTo(K.pos) }; f.speedMax = Math.max(4.7, f.speedMax); }
  f.ai?.drop();
  f.ai = new CadetAI(f, () => [K, ...G.allies], G.ring, R.spawned, o);
  if (G.ring.day?.broke && G.ring.day.room === R) shaken(f);   /* he has seen what he is running into */
  if (!G.foes.includes(f)) G.foes.push(f);
  G.ais = [...G.foes.map(a => a.ai), ...G.allies.map(a => a.ai)]; G.ring.all = G.foes.map(a => a.ai);
  R.spawned++;
  return true;
}
// House Violet stands with him
function spawnAllies(n) {
  const K = G.kael, A = ARENAS[G.room.arena], at = A.ally || A.at;
  G.allies = G.vpool.slice(0, n);
  G.allies.forEach((f, k) => {
    const a = (k - (n - 1) / 2) * 1.5, toC = Math.atan2(-at[0], -at[1]);
    f.pos.set(A.c[0] + at[0] + Math.cos(toC) * a, 0, A.c[1] + at[1] - Math.sin(toC) * a); f.facing = toC;
    const o = allyOf(k, n, G.room.day || 0); if (o.by) o.by = K;
    dress(f, o); f.c.root.visible = true; fresh(f); freshWear(f); f.place(); f.anim.replant();
    f.ai?.drop(); f.ai = new CadetAI(f, () => G.foes, G.vring, k, o);
  });
  G.vring.all = G.allies.map(a => a.ai);
}
const standing = () => G.foes.reduce((n, f) => n + (f.hp > 0 ? 1 : 0), 0);
const kindWords = (room) => { const c = {}; for (const t of room.roster) c[t] = (c[t] || 0) + 1; return c; };
// what a door shows before it is opened: the day, the ground, who is there and what the day brings back
function doorCard(room) {
  const A = ARENAS[room.arena], c = kindWords(room), n = room.roster.length;
  const who = [c.f ? `${dayWord(c.f)} file leader${c.f > 1 ? 's' : ''}` : '', c.l ? `${dayWord(c.l)} lancer${c.l > 1 ? 's' : ''}` : '', c.p ? `${dayWord(c.p)} picket${c.p > 1 ? 's' : ''}` : '', c.d ? 'a trained blade' : ''].filter(Boolean).join(', ');
  return { room, tag: `Day ${dayWord(room.day)} · ${A.name}${HOUR_WORD[room.time] ? ' · ' + HOUR_WORD[room.time] : ''}`, name: room.name,
    line: null,
    text: `House Teal, ${dayWord(n)}${who ? ` (${who})` : ''}.${room.allies ? ' House Violet stands with him.' : ' He goes alone.'}<br><b>${room.reward === 'bread' ? 'Bread and water: a third of his health back.' : 'A memory comes back.'}</b>` };
}
async function enterRoom(i, resumed = false) {
  const run = G.run, K = G.kael, V = G.vant;
  run.i = i; if (run.rooms[i].kind !== 'pairing' && G.tut) { G.tut = null; ui.lesson(null); }   // the Pairing's lessons never follow him out of it
  // two doors: he chooses the day
  let seen = false;
  if (run.rooms[i].doors) {
    ui.strip(run); ui.hud(false);
    await wait(0.45);   // a beat, so the last choice is not carried into this one
    G.rise?.();
    const pick = await choose('THE NEXT DAY', 'Two ways the war can go. He remembers one of them.', run.rooms[i].doors.map(doorCard), (k) => preview(run.rooms[i].doors[k]), 'stage');
    G.preview = null; seen = true;
    run.rooms[i] = pick.room;
  }
  G.rise?.();
  // written down at the start of every day: a run shut here, or a tab closed, is taken up again from this day
  run.secs = G.t - run.started; checkpoint(G.ledger, run, { hp: K.hp, max: K.maxHp });
  if (Q.get('arena') && run.rooms[i].kind === 'fight' && ARENAS[Q.get('arena')]) run.rooms[i].arena = Q.get('arena');   /* dev: ?arena=bend */
  if (Q.get('hour') && run.rooms[i].kind === 'fight') run.rooms[i].time = Q.get('hour');
  const room = run.rooms[i], A = ARENAS[room.arena]; G.room = room; G.bookCtx = null; ui.sub(null);   /* a fight's hint does not follow him out of it */
  G.mode = 'cine'; ui.hud(false); input.showTouch(false); ui.setVeil(true);
  await wait(0.55); atRest(); cue(K, null);
  ui.hideCard(); ui.clearCaption();
  if (G.walk) campDone();   /* whatever way a night was left, it is put away */
  if (seen) RANKS?.clear();   /* they stood there until it was dark */
  clearFoes(); hideVant(); if (G.dorian) { G.dorian.c.root.visible = false; G.dorian.trail.on = false; }
  const SET = room.set ? BOSSES[room.set] : null, NIGHT = room.kind === 'night' ? NIGHTS[room.id] : null;
  if ((SET || room.kind === 'ford' || room.kind === 'stack' || room.kind === 'campday') && !RANKS) { buildRanks(); warmAll(); }   /* behind the dark, not in the middle of a line */
  housePool(SET?.sash || null); cloak(!!(run.cloak || SET?.cloakOn || NIGHT?.cloakOn));
  G.world.setInterior(room.kind === 'pairing' ? 'pairing' : SET?.keep || NIGHT?.keep ? 'keep' : false);
  treadClear(...(A.c || [0, 0]));
  setHour(room.time); G.world.campFire(null); G.world.camp.theirs(room.day < 28); if (room.day >= 26) G.world.camp.stands(room.day); twoHouses(null); sunOn(false);
  G.world.storm(!!SET?.storm || room.time === 'rain' || room.time === 'thunder', !!SET?.storm || room.time === 'thunder', room.time === 'dusk' && room.day % 3 !== 1);   /* a dry dusk, most days: lightning far off in the cloud */ courtShow(false); G.world.keep.night(!!NIGHT?.keep); G.world.island.lamps(true, !!NIGHT?.isle); G.world.island.sleepers(false); G.world.moon(1); G.world.island.standard(true);
  G.kael.boots = !!SET?.boots; G.kael.fuel = 1; G.said.delete('boots'); G.said.delete('bootsHint');
  G.world.arena = A.r ? { x: A.c[0], z: A.c[1], r: A.r, rx: A.rx, rz: A.rz } : null;
  G.cam.yaw = A.cam; G.cam.zoom = room.type === 'battle' ? 1.14 : 1; G.cam.release();
  K.state = 'idle'; K.action = null; K.vel.set(0, 0, 0); K.move.set(0, 0); K.anim.stop(0.01); G.ease = false; K.kneel = false; K.sit = false;
  K.pos.set(A.c[0] + A.at[0], 0, A.c[1] + A.at[1]);
  { const [fx, fz] = edge(A, A.from[0]); K.facing = Math.atan2(fx - K.pos.x, fz - K.pos.z); }
  K.place(); K.anim.replant(); K.anim.cape?.teleport();
  G.time.slow = 0; G.time.hitstop = 0;
  ui.strip(run); showCarried();
  const day = SET ? SET.cardDay : `${room.night ? 'NIGHT' : 'DAY'} ${dayWord(room.day).toUpperCase()}`;
  const note = (t) => `<p style="font-style:normal;letter-spacing:.12em;font-size:clamp(11px,1.4vw,15px);opacity:.85">${t}</p>`;
  if (room.kind === 'fight') {
    G.enc = 'room'; room.done = false; room.gap = 0; room.next = 0; room.spawned = 0; room.side = 0; room.felled0 = run.felled; room.shout = 0; G.last = null; G.ours = null; room.zoom0 = null;
    G.ring.max = room.pressure || 1;
    room.began = G.t; room.hp0 = K.hp;
    if (G.mods.dawnFury) K.fury = Math.max(K.fury, G.mods.dawnFury);
    if (room.allies) spawnAllies(Math.min(room.allies, G.vpool.length));
    const first = Math.min(room.type === 'battle' ? room.field - 1 : room.group + 1, room.field, G.pool.length, room.roster.length);
    if ((room.type === 'battle' || room.allies) && K.c.expr) for (const _ of K.c.expr.warmSome(['bare', 'lowered'], renderer)) await yieldFrame();   /* for when their line goes (kaelWatches) */
    if (qName !== 'mobile' && qName !== 'test' && room.roster.length > first) { if (!FALLEN) { FALLEN = makeFallen(scene); warmAll(); } for (const f of G.pool) if (!f.sifted) { f.sifted = true; const was = f.c.root.visible; f.c.root.visible = true; { const t = performance.now(); FALLEN.ready(f.c); FALLEN.took = (FALLEN.took || 0) + performance.now() - t; } f.c.root.visible = was; await yieldFrame(); } }
    for (let k = 0; k < first; k++) spawnFoe(room.roster[room.spawned], k, first);
    room.side = 1; if (room.type === 'battle' && !SET) formUp();
    if (SET) { ui.foe(...SET.foe); ui.place(...SET.place); room.t0 = null; room.vi = 0; room.waved = false; for (const k of ['bfury', 'bhalf', 'bhurt']) G.said.delete(k); }
    else { ui.foe('House Teal', 'Cadets', 'Still standing'); ui.place(`Day ${dayWord(room.day)}`, A.name); }
    await wait(0.25);
    if (SET) {
      // a set battle: its own card and the lines that open it
      G.mode = 'intro'; twoHouses('all'); for (const f of G.foes) f.c.root.visible = false; ui.setVeil(false); ui.card(SET.title, SET.sub, 2.6, ui.cal(room.day));
      K.facing = Math.atan2(-0.8 - K.pos.x, -9.5 - K.pos.z); K.place(); K.anim.replant(); K.anim.cape?.teleport(); let back = null;
      {   /* down through his own, who have left him the width of a man, and out in front of them; and over their heads the river, and who is on the other side of it (OURS) */
        const back0 = K.pos.clone(), face0 = K.facing; K.pos.set(-3.1, 0, 8.0); K.facing = Math.atan2(-1.6 + 3.1, -9.5 - 8.0); K.place();   /* where there is no tent in the way of it */
        const u = K.forward(), s = [u.z, -u.x], p = (b, w, h) => { const x = K.pos.x - u.x * b + s[0] * w, z = K.pos.z - u.z * b + s[1] * w; return [x, G.world.height(x, z) + h, z]; }, m = K.pos.clone(), far = [-1.2, 0.9, -9];
        back = partAllies(); let k = 0; const all = CROWD ? [...CROWD.v.map((q, i) => [q, CROWD.t[i]]).flat().filter(Boolean)] : [];
        for (let r = 0; r < 5; r++) for (const w of [-1.0, 1.0, -1.95, 1.95]) { const q = all[k]; if (!q) break; const j = ((k * 7) % 5) / 5 - 0.4, [x, , z] = p(0.9 + r * 1.05 + j * 0.3, w + j * 0.16, 0); if (!dry(x, z)) continue; k++; stood(q, x, z, K.facing + j * 0.2); }
        const a = p(6.0, 0.1, 1.75), b = p(4.4, 0.3, 2.6), stop = walksUp(K, 3.6, 1.5); G.cam.cut([a, [m.x + u.x, m.y + 1.35, m.z + u.z]], [b, [m.x * 0.4 + far[0] * 0.6, 0.8, m.z * 0.4 + far[2] * 0.6]], 3.0);
        await wait(2.6); stop(); K.pos.copy(back0); K.facing = face0; K.place(); K.anim.replant(); K.anim.cape?.teleport(); if (CROWD) for (const q of all) q.c.root.visible = false; }
      bookStory(G.ledger, room.set, SET.title, SET.sub, SET.intro); saveLedger(G.ledger);
      for (const t of SET.intro) { const T = readT(t, 3.0);
        if (t === SET.intro[0]) G.cam.cut([[-9.0, 1.15, -3.2], [-4.8, 1.25, -10]], [[7.2, 1.45, -3.0], [2.8, 1.3, -10]], T + 0.3);   /* along the front of the one House, and then the other */
        if (t === SET.intro[1]) { back?.(); twoHouses(null); K.facing = Math.atan2(A.c[0] - K.pos.x, A.c[1] - 4 - K.pos.z); K.place(); K.anim.replant(); K.anim.cape?.teleport(); muster({ n: 70, near: 2.2 }); const a = closeUp(K, 5.4, 1.9, 0.9), b = closeUp(K, 2.0, 0.5, 0); back = partAllies(); G.cam.cut(a, b, T + 0.4); }   /* "not one of them knows what I am": his face, and them behind it (OURS) */
        ui.caption(t, T); await wait(T); }
      lampCrowd(false); back?.(); for (const f of G.foes) f.c.root.visible = true; twoHouses('wait'); ui.flash(); G.cam.shake(0.3);
      startFight(); room.t0 = G.t; return;
    }
    const card = () => ui.card(day, `${A.name} · ${room.name}`, 2.3, note(`House Teal, ${dayWord(roomTotal(room))}${HOUR_WORD[room.time] ? ', ' + HOUR_WORD[room.time] : ''}.${room.allies ? ' House Violet stands with him.' : ''}`) + ui.cal(room.day), i === 0 ? 'strip' : '');
    const came = !resumed && i > 0 && await comes(room, i, card);   /* he has walked there: the card was up over that */
    Audio.play(room.time === 'dawn' ? 'dawn' : 'horn', room.type === 'battle' ? 0 : 3); if (room.time === 'thunder') setTimeout(() => G.world.lightning({ near: false }), 900);
    G.mode = 'intro'; G.skipShot = false;   /* and a press goes straight in */ ui.setVeil(false); if (!came) card();
    const found = foundAt(room), held = !found && room.type === 'battle' && stake(room); let cutAt = held ? 2.0 : 1.35;
    {   /* a breath before the day starts: who has come, by what kind of day it is; and then over his shoulder, toward them (OURS). Heights are off the ground under each of them: the banks slope */
      let fx = 0, fz = 0; for (const f of G.foes) { fx += f.pos.x; fz += f.pos.z; } const n = G.foes.length || 1; fx /= n; fz /= n;
      let dx = fx - K.pos.x, dz = fz - K.pos.z; const l = Math.hypot(dx, dz) || 1, H = (x, z) => G.world.height(x, z); dx /= l; dz /= l;
      const from = (ox, oz, b, s, h, low = 0.45) => { const x = ox - dx * b - dz * s, z = oz - dz * b + dx * s; return [x, Math.max(H(ox, oz) + h, H(x, z) + low), z]; };
      const open = (p, q) => { let m = 9; for (const u of [0, 0.35, 0.7]) for (const t of G.world.blockers) if (!t[3]) m = Math.min(m, Math.hypot(t[0] - p[0] - (q[0] - p[0]) * u, t[1] - p[2] - (q[2] - p[2]) * u) - t[2]); return m; };
      const best = (mk, q) => (open(mk(1), q) >= open(mk(-1), q) - 0.3 ? 1 : -1), lead = room.type === 'blade' && G.foes.find(f => f.kind === 'd');
      if (found) cutAt = found.shot(lead);
      else if (held) G.cam.cut(...held, 2.4);
      else if (lead) { const w = best(k => closeUp(lead, 2.9, k * 0.9, 0)[0], lead.pos.toArray()); G.cam.cut(closeUp(lead, 2.9, w * 0.9, -0.05), closeUp(lead, 2.2, w * 0.55, 0), 1.6); cue(lead, { look: () => K.headPos(), face: 'cool' }); }
      else { const q = [fx, H(fx, fz) + (room.type === 'battle' ? 1.2 : 1.05), fz], mk = room.type === 'battle' ? (k) => from(fx, fz, 2.4, k * 7.4, 2.3, 1.2) : (k) => from(fx, fz, 5.6, k * 1.3, 0.6), w = best(mk, q), a = mk(w); G.cam.cut([a, q], [a.map((v, i) => v + (q[i] - v) * (i === 1 ? 0 : 0.14)), q], 1.6); }
      const onWay = () => { for (const f of G.foes) if (f !== lead) f.move.set(-dx * 0.45, -dz * 0.45);
        const halt = () => { if (G.room !== room || G.mode !== 'intro') return; for (const f of G.foes) if (f.move.lengthSq() && [K, ...G.allies].some(o => Math.hypot(o.pos.x - f.pos.x, o.pos.z - f.pos.z) < 3.7)) f.move.set(0, 0); setTimeout(halt, 30); }; halt(); };   /* and no nearer than that before it has begun */ if (held) after(cutAt - 1.35, room, onWay); else if (!found) onWay(); K.pose = 'low'; for (const f of G.allies) f.pose = f.after;   /* they are already on their way; the one who has been taught stands */
      const ky = H(K.pos.x, K.pos.z), mx = K.pos.x + dx * l * 0.6, mz = K.pos.z + dz * l * 0.6, look = [mx, (ky + H(mx, mz)) / 2 + 1.25, mz];
      after(cutAt, room, () => { { if (found) { found.back(); onWay(); } const v = (k) => from(K.pos.x, K.pos.z, 5.4, k * 2.0, 2.3, 1.3), w = best(v, look); G.cam.cut([v(w), look], [from(K.pos.x, K.pos.z, 4.4, w * 1.6, 2.05, 1.2), look], 2.0); squareUp(room, dx, dz); } });
    }
    await wait((room.type === 'battle' ? 3.15 : 1.65) + cutAt); found?.back();
    for (const f of G.foes) { f.move.set(0, 0); G.cue.delete(f); if (f.kind === 'f') { f.pose = null; f.anim.altRate = 0; } } for (const f of [K, ...G.allies]) f.pose = null;
    startFight();
  } else if (room.kind === 'camp') campNight(day, A);
  else if (room.kind === 'pairing') pairingRoom(day, A, i === 0);
  else if (room.kind === 'campday') campDay(day, A);
  else if (room.kind === 'boss') bossRoom(room, A);
  else if (room.kind === 'night') nightRoom(room);
  else if (room.kind === 'stack') stackRoom(room);
  else fordRoom();
}
// something a little later in the same opening, unless it has been pressed past
const after = (s, room, fn) => { const e = G.t + s, k = () => { if (G.room !== room || G.mode !== 'intro' || G.trek) return; if (G.t >= e) fn(); else setTimeout(k, 30); }; k(); };
// What they were doing there (OURS: staging, no words). A patrol, or a blade and his file, is come upon at something, and what it is goes by the ground: stood round
// the Assayers' cache that nobody may touch; at the cut wood; down at the water; under their own standard, half asleep; at their bread. Or it is coming over the
// river, and the one in front puts a hand up. One of them looks round, and then all of them. Where a thing is: world/campsite.js
const AT_IT = {
  ribbon:   { at: () => [-9.5, 6.5, 0.95], r: 1.35, do: ['crane', 'fold', 'hug2'], face: ['wonder', 'uneasy', 'worry'] },
  wood:     { at: () => [31.6, 12.2, 0.4], r: 1.25, do: ['kneel', 'sitKnee', 'hug2'], face: ['strain', 'plain', 'plain'] },
  bank:     { at: () => shore(), row: true, do: ['kneel', 'sitBack', 'sitKnee'], face: ['plain', 'warm', 'plain'] },
  farbank:  { at: () => [4.5, -11.5, 1.1], r: 1.05, turns: [0.5, 1.5, -0.7], do: ['sitHug', 'sitBack', 'sitKnee'], face: ['shut', 'plain', 'plain'] },
  bend:     { at: () => mid(), r: 0.95, do: ['bread', 'breadChew', 'sitKnee'], face: ['plain', 'warm', 'plain'], bread: true },
  meadow:   { file: true, front: 'order', to: [3.3, 9.6] },
  shallows: { file: true, front: 'hush' },
};
const mid = () => { let x = 0, z = 0; for (const f of G.foes) { x += f.pos.x / G.foes.length; z += f.pos.z / G.foes.length; } return [x, z, 0.3]; };
// the nearest of the river to where they are, and which way it lies
function shore() { const [x, z] = mid(), W = G.world; for (let d = 0.4; d < 7; d += 0.3) for (let j = 0; j < 24; j++) { const a = j * 0.262, p = x + Math.sin(a) * d, q = z + Math.cos(a) * d; if (W.waterDepth(p, q) > 0.03) return [p - Math.sin(a) * 0.55, q - Math.cos(a) * 0.55, 0.1, a]; } return null; }
function foundAt(room) {
  const S = AT_IT[room.arena], K = G.kael, W = G.world; if (!S || room.type === 'battle' || G.foes.length < 2) return null;
  const home = G.foes.map(f => [f, f.pos.x, f.pos.z, f.facing]), arena = W.arena, H = (x, z) => W.height(x, z), bits = [];
  const put = (f, x, z, yaw) => { f.pos.set(x, 0, z); f.facing = yaw; f.vel.set(0, 0, 0); f.place(); f.anim.replant(); f.anim.cape?.teleport(); };
  const ok = (x, z, w = 0.3) => W.waterDepth(x, z) < w && !W.blockers.some(b => Math.hypot(b[0] - x, b[1] - z) < b[2] + 0.36) && !W.trees.some(b => Math.hypot(b[0] - x, b[1] - z) < b[2] + 0.35) && !home.some(([f]) => f.set1 && Math.hypot(f.pos.x - x, f.pos.z - z) < 0.8);
  let on = true;
  const back = () => { if (!on) return; on = false; W.arena = arena; for (const m of bits) m.removeFromParent(); for (const [f, x, z, yaw] of home) { mend(f); f.kit?.show?.(); f.sit = f.kneel = false; f.sitAs = f.sits1; f.pose = null; f.atEase = false; f.anim.altRate = 0; f.move.set(0, 0); cue(f, null); f.c.root.visible = true; put(f, x, z, yaw); settled(f); f.set1 = false; } };
  for (const [f] of home) { f.sits1 = f.sitAs; f.set1 = false; }
  W.arena = OPEN;
  const notice = (f, s, up, face) => { after(s, room, () => { if (on) cue(f, { look: () => K.headPos(), face }); }); after(up, room, () => { if (!on) return; f.sit = f.kneel = false; f.anim.force = true; const g = f.c.sockets.blade?.group; if (!g?.userData.home) { if (f.kind !== 'd' && f.kind !== 'l') f.pose = null; f.anim.altRate = 4.5; return; }
    const T = f.anim.moves.stances; T.snatch = SNATCH; T.risen = T.guardHigh || { ...f.anim.guard }; f.pose = 'snatch'; f.anim.altRate = 4.2;   /* down for his blade, and up with it in his hand, held high: in front of him there is a box, or the logs */
    for (const b of bits) if (b.userData.of === f) { scene.attach(b); b.position.y = H(b.position.x, b.position.z) + 0.04; }   /* the bread stays where it was dropped */
    after(0.36, room, () => { if (!on) return; mend(f); f.pose = 'risen'; f.anim.altRate = 3.6; f.anim.force = true; Audio.play('laid', 0.55); }); }); };
  const scared = (f, k) => f.kind === 'd' ? 'cool' : f.kind === 'n' ? 'fear' : f.kind === 's' ? 'stern' : ['aghast', 'worry', 'uneasy'][k % 3];
  const folk = home.map(([f]) => f).sort((a, b) => (a.kind === 'd') - (b.kind === 'd')), kp = [K.pos.x, K.pos.z];
  if (S.file) {   /* one behind another, over the river toward him */
    const [x, z] = mid(), l = Math.hypot(kp[0] - x, kp[1] - z), d = [(kp[0] - x) / l, (kp[1] - z) / l], v = 1.15; let n = 0; folk.reverse();
    folk.forEach((f, k) => { for (const b of [0, 0.6, -0.6]) for (const s of [(k % 2 ? 0.45 : -0.3), 0, 1, -1]) { const p = x - d[0] * (0.7 + k * 1.35 + b) - d[1] * s, q = z - d[1] * (0.7 + k * 1.35 + b) + d[0] * s; if (!f.set1 && ok(p, q, 0.5)) { put(f, p, q, Math.atan2(d[0], d[1])); f.set1 = true; n++; } } });
    if (n < folk.length) { back(); return null; }
    strollers(folk, d, v); const F = folk[0];
    after(1.0, room, () => { if (!on) return; F.move.set(0, 0); F.atEase = false; F.pose = F.kind === 'l' ? 'leanPole' : S.front; F.anim.altRate = 6; if (S.to) F.lockFace = null; cue(F, { look: () => K.headPos(), face: scared(F, 1) }); });
    folk.slice(1).forEach((f, k) => after(1.3 + k * 0.28, room, () => { if (!on) return; f.move.set(0, 0); f.atEase = false; f.anim.force = true; cue(f, { look: () => K.headPos(), face: scared(f, k) }); }));
    return { back, shot: (lead) => { const e = [x - d[0] * 0.6, z - d[1] * 0.6]; let best = null, m = -9; for (const t of [0.5, -0.5, 0.8, -0.8, 0.25, -0.25]) { const a = Math.atan2(d[0], d[1]) + t, p = [e[0] + Math.sin(a) * 4.6, 0, e[1] + Math.cos(a) * 4.6], u = Math.min(1, seen(p, [e[0], e[1]])) - Math.abs(Math.abs(t) - 0.5) * 0.3; if (u > m) { m = u; best = p; } }
      const gy = H(...e), c = [best[0], Math.max(gy + 1.0, H(best[0], best[2]) + 0.7), best[2]], q = [e[0], gy + 1.05, e[1]]; tread(c[0], c[2], 1.2, 1, 0.3); G.cam.cut([c, q], [c.map((o, i) => o + (q[i] - o) * (i === 1 ? 0 : 0.12)), q], 2.8); return 2.35; } };
  }
  const A = S.at(); if (!A) { back(); return null; }
  // the lens first, on his side of it; and they on the far side of the thing, so it is their faces
  const aK = Math.atan2(kp[0] - A[0], kp[1] - A[1]), D = S.row ? 4.7 : 4.1; let La = aK, m = -9;
  for (const t of S.row ? [0.75, -0.75, 0.5, -0.5, 1.05, -1.05, 1.4, -1.4] : [0.3, -0.3, 0.7, -0.7, 1.1, -1.1, 1.5, -1.5]) { const a = (S.row ? A[3] : aK) + t, p = [A[0] + Math.sin(a) * D, 0, A[1] + Math.cos(a) * D], q = [A[0] - Math.sin(a) * 0.9, A[1] - Math.cos(a) * 0.9], u = Math.min(1.1, seen(p, q)) - Math.abs(t) * 0.12 - Math.max(0, H(p[0], p[2]) - H(...q) - 0.7) * 0.6;   /* a row at the water is looked at from over the water */ if (u > m) { m = u; La = a; } }
  let n = 0; folk.forEach((f, k) => { const d = f.kind === 'd';
    const tries = S.row ? [0, 0.5, -0.5].map(e => { const w = (k - 1) * 1.25 + e, b = d ? 1.5 : 0; return [A[0] + Math.cos(A[3]) * w - Math.sin(A[3]) * b, A[1] - Math.sin(A[3]) * w - Math.cos(A[3]) * b, A[3]]; })
      : [0, 0.3, -0.3, 0.6, -0.6, 0.95, -0.95].map(e => { const a = La + Math.PI + (d ? -0.75 : (S.turns || [0.15, 1.15, -0.95])[k % 3]) + e, R = d ? S.r + 1.25 : S.r; return [A[0] + Math.sin(a) * R, A[1] + Math.cos(a) * R, a + Math.PI]; });
    for (const [x, z, yaw] of tries) if (!f.set1 && ok(x, z)) { put(f, x, z, yaw); f.set1 = true; n++; } });
  if (n < folk.length) { back(); return null; }
  const thing = new THREE.Vector3(A[0] + (S.row ? Math.sin(A[3]) * 1.5 : 0), H(A[0], A[1]) + A[2], A[1] + (S.row ? Math.cos(A[3]) * 1.5 : 0));
  folk.forEach((f, k) => { const w = f.kind === 'l' ? 'leanPole' : f.kind === 'd' ? 'easy' : S.do[k % 3]; f.move.set(0, 0); f.guarding = false;
    if (w.startsWith('sit') || w.startsWith('bread')) { f.sit = true; f.sitAs = w; } else if (w === 'kneel') { f.kneel = true; f.anim.moves.stances.kneel = f.anim.moves.stances.kneel || K.anim.moves.stances.kneelBy; } else f.pose = w;
    if (f.kind !== 'l' && f.kind !== 'd') { const u = f.facing; layBlade(f, f.pos.x + Math.sin(u) * 0.4 - Math.cos(u) * 0.44, f.pos.z + Math.cos(u) * 0.4 + Math.sin(u) * 0.44, u - 1.1, 0.06); }   /* where SNATCH puts the hand, and pointing away from what they are at */
    if (S.bread && f.sit && w.startsWith('bread')) for (const h of ['gripR', 'gripL']) { const b = mealThings(G.kael).a.clone(); b.visible = true; b.position.set(0, 0, 0); b.userData.of = f; f.c.sockets[h].add(b); bits.push(b); }
    settled(f); cue(f, { look: f.kind === 'd' ? null : () => thing, face: f.kind === 'd' ? 'cool' : S.face[k % 3] }); f.anim.replant(); });
  return { back, shot: (lead) => {
    const q = [A[0] - Math.sin(La) * 0.5, H(A[0], A[1]) + 0.8, A[1] - Math.cos(La) * 0.5], at = (d, h, t = 0) => { const x = A[0] + Math.sin(La + t) * d, z = A[1] + Math.cos(La + t) * d; return [x, Math.max(q[1] - 0.8 + h, H(x, z) + 0.6), z]; }, a = at(D, 1.25), b = at(D - 0.5, 1.15, 0.05);
    for (const u of [0, 0.3, 0.6]) tread(a[0] + (q[0] - a[0]) * u, a[2] + (q[2] - a[2]) * u, 1.2, 1, 0.3);
    G.cam.cut([a, q], [b, q], 3.0);
    const first = lead || folk[0]; notice(first, 0.95, 1.3, scared(first, 0)); folk.filter(f => f !== first).forEach((f, k) => notice(f, (lead ? 1.4 : 1.2) + k * 0.2, 1.52 + k * 0.22, scared(f, k + 1)));
    if (!lead) return 2.7;
    after(2.45, room, () => { if (!on) return; lead.facing = Math.atan2(kp[0] - lead.pos.x, kp[1] - lead.pos.z); lead.place(); lead.anim.replant(); lead.c.root.updateMatrixWorld(true);
      const [c, l] = closeUp(lead, 2.3, 0.6, -0.04); for (const f of folk) if (f !== lead && offLine(f.pos.x, f.pos.z, [c[0], c[2]], [l[0], l[2]]) < 0.75) f.c.root.visible = false;   /* nobody's hair in front of him */
      G.cam.cut([c, l], closeUp(lead, 1.9, 0.4, 0), 1.6); });
    return 3.6; } };
}
// What a battle is over (OURS): seen first from beside the thing itself, with the two lines beyond it. Violet's standard, or Teal's, or the wood
const STAKES = { meadow: [7.6, 11.2, 1.7], farbank: [4.5, -11.5, 1.6], wood: [31.6, 12.2, 0.75] };
function stake(room) {
  const S = STAKES[room.arena], K = G.kael; if (!S) return null; const [x, z] = mid(), H = (a, b) => G.world.height(a, b), m = [(x + K.pos.x) / 2, (z + K.pos.z) / 2], l = Math.hypot(S[0] - m[0], S[1] - m[1]) || 1, d = [(S[0] - m[0]) / l, (S[1] - m[1]) / l]; let best = null, u = 0.05;
  for (const s of [0.8, -0.8, 1.2, -1.2]) { const p = [S[0] + d[0] * 1.9 - d[1] * s, 0, S[1] + d[1] * 1.9 + d[0] * s], e = seen(p, m); if (e > u) { u = e; best = p; } }
  if (!best) return null; const y = Math.max(H(best[0], best[2]) + 0.9, H(S[0], S[1]) + S[2]), q = [m[0], H(...m) + 1.1, m[1]]; tread(best[0], best[2], 1.2, 1, 0.3);
  return [[[best[0], y, best[2]], q], [[best[0] - d[0] * 0.5, y - 0.08, best[2] - d[1] * 0.5], q]];
}
// drawn up behind the dark: Teal in a file across the way they came, whoever leads them a step back; Violet either side of Kael, with ground between the two
function formUp() {
  const K = G.kael, W = G.world, n = G.foes.length; if (!n) return; let x = 0, z = 0; for (const f of G.foes) { x += f.pos.x / n; z += f.pos.z / n; }
  const l = Math.hypot(x - K.pos.x, z - K.pos.z) || 1, dx = (x - K.pos.x) / l, dz = (z - K.pos.z) / l, ok = (a, b) => W.walkable(a, b) && W.waterDepth(a, b) < 0.5 && !W.blockers.some(t => Math.hypot(t[0] - a, t[1] - b) < t[2] + 0.4);
  for (let k = l; k < 7.6 && ok(x + dx * 0.4, z + dz * 0.4); k += 0.4) { x += dx * 0.4; z += dz * 0.4; }
  const put = (f, a, b) => { f.pos.set(a, 0, b); f.facing = Math.atan2(K.pos.x - x, K.pos.z - z) + (f.team === 'teal' ? 0 : Math.PI); f.place(); f.anim.replant(); f.anim.cape?.teleport(); }, taken = [K.pos], room = (a, b) => ok(a, b) && !taken.some(p => Math.hypot(p.x - a, p.z - b) < 0.95);
  const side = (f) => (f.pos.x - x) * -dz + (f.pos.z - z) * dx;
  G.allies.forEach((f, i) => { for (const s of [[1.4, -1.4, 2.7][i % 3], 1.4, -1.4, 2.7, -2.7, 3.8, -3.8]) { const a = K.pos.x - dz * s - dx * 0.35, b = K.pos.z + dx * s - dz * 0.35; if (room(a, b)) { put(f, a, b); break; } } taken.push(f.pos); });
  G.foes.slice().sort((a, b) => side(a) - side(b)).forEach((f, i) => { const s0 = (i - (n - 1) / 2) * 1.25, back = f.kind === 'f' ? 1.0 : (i % 2) * 0.35; for (const k of [1, 0.75, 0.5, 1.25, 0.25]) for (const e of [0, 0.7, -0.7]) { const a = x - dz * s0 * k + dx * (back + e), b = z + dx * s0 * k + dz * (back + e); if (room(a, b) && Math.hypot(a - K.pos.x, b - K.pos.z) > 4.4) { put(f, a, b); taken.push(f.pos); return; } }
    for (let r = 0.9; r < 4.5; r += 0.5) for (let j = 0; j < 14; j++) { const a = x + Math.sin(j * 0.449) * r, b = z + Math.cos(j * 0.449) * r; if (room(a, b) && Math.hypot(a - K.pos.x, b - K.pos.z) > 4.4) { put(f, a, b); taken.push(f.pos); return; } }   /* wherever there is room near the rest of them */ taken.push(f.pos); });
}
// The two sides, before it (OURS). Violet has been standing about in the way each of them stands about; the blades come up one after another. Teal, who had been
// walking, stops, not all at once. In a battle there is then one look from the side at the ground there still is between them; and Kael's comes up last
function squareUp(room, dx, dz) {
  const K = G.kael, big = room.type === 'battle', c = G.cam.shot, on = (s, fn) => { const e = G.t + s, k = () => { if (G.room !== room || G.mode === 'fight' || G.mode === 'hub') return; if (G.t >= e) fn(); else setTimeout(k, 30); }; k(); };
  G.allies.forEach((f, i) => on(0.2 + i * 0.27, () => { f.pose = null; Audio.play('laid', 0.5); }));
  G.foes.forEach((f, i) => on((big ? 0.95 : 0.8) + ((i * 5) % 7) * 0.08, () => f.move.set(0, 0)));
  if (big) for (const f of G.foes) if (f.kind === 'f') { on(1.45, () => { f.anim.altRate = 5; f.pose = 'orderUp'; }); on(2.2, () => { f.pose = 'order'; }); on(2.95, () => { f.pose = null; f.anim.altRate = 0; }); }   /* somebody has to tell them to */
  on(big ? 2.35 : 1.0, () => { K.pose = null; Audio.play('laid', 0.9); });
  if (big) beat(1.35, () => { if (G.cam.shot !== c || G.room !== room) return;
    const H = (x, z) => G.world.height(x, z), all = [K, ...G.allies, ...G.foes].filter(f => f.c.root.visible), u = all.map(f => (f.pos.x - K.pos.x) * dx + (f.pos.z - K.pos.z) * dz), lo = Math.min(...u), hi = Math.max(...u), mid = (lo + hi) / 2, half = (hi - lo) / 2, T = Math.tan(camera.fov * Math.PI / 360) * camera.aspect;
    const mx = K.pos.x + dx * mid, mz = K.pos.z + dz * mid, far = (s) => all.reduce((m, f, i) => Math.max(m, (Math.abs(u[i] - mid) + 0.75) / T + ((f.pos.x - mx) * -dz + (f.pos.z - mz) * dx) * s), 5), D = { 1: far(1), [-1]: far(-1) }, y0 = Math.max(H(mx, mz), (H(K.pos.x, K.pos.z) + H(mx + dx * half, mz + dz * half)) / 2);
    const at = (s, a, k) => { const c = Math.cos(a), q = Math.sin(a), x = mx + (-dz * c + dx * q) * s * D[s] * k, z = mz + (dx * c + dz * q) * s * D[s] * k; return [x, Math.max(y0 + 1.25, H(x, z) + 0.8), z]; };
    let way = [1, 0], most = -99; for (const s of [1, -1]) for (const a of [0, 0.35, -0.35, 0.65, -0.65]) { const p = at(s, a, 1); let m = 2.5; for (const t of G.world.blockers) if (!t[3]) m = Math.min(m, offLine(t[0], t[1], [p[0], p[2]], [mx, mz]) - t[2] - 0.3); for (const t of G.world.trees) m = Math.min(m, offLine(t[0], t[1], [p[0], p[2]], [mx, mz]) - 0.8); for (const t of G.world.bushes) m = Math.min(m, offLine(t[0], t[1], [p[0], p[2]], [mx, mz]) - t[2]);
      for (const f of all) m = Math.min(m, Math.hypot(f.pos.x - p[0], f.pos.z - p[2]) - 1.9);   /* nor in among them */
      m -= Math.abs(a) * 1.2 + Math.max(0, H(p[0], p[2]) - y0 - 0.6) * 2; if (m > most) { most = m; way = [s, a]; } }
    const q = [mx, y0 + 1.5, mz]; G.cam.cut([at(...way, 1.1), q], [at(...way, 1.0), q], 1.9); });
}
// Each kind of day fought in its own way, as he says of them in it (OURS). A patrol darts in and out, and the last of it puts his blade down: 'the last one always
// looks behind him'. A line keeps its line and strikes by twos until half of it is down, and then it goes: 'they will run for the same reason'. A trained
// blade is left to it by the ones standing near him, and when he is down they have to find out what they are without him
// what is left standing of it is not what it was: back on the heels, the blade held in close, and it shows in the face (OURS)
function shaken(f) {
  const g = f.anim.guard, S = f.anim.moves.stances, a = (v, d) => [0, 1, 2].map(i => (v?.[i] || 0) + d[i]), long = f.ai?.o.long || f.kit?.shield();
  S.wary = { ...g, hips: a(g.hips, [0, -0.045, -0.08]), spine: a(g.spine, [-9, 0, 0]), neck: a(g.neck, [6, 0, 0]), head: a(g.head, [3, 0, 0]), clavR: a(g.clavR, [0, 0, -9]), clavL: a(g.clavL, [0, 0, 9]), ...(long || !g.R?.p ? {} : { R: { ...g.R, p: [g.R.p[0] * 0.75, g.R.p[1] + 0.05, g.R.p[2] - 0.09] } }) };
  if (f.faces) f.faces = f.ai?.way === 'lead' || f.ai?.way === 'wall' ? ['worry', 'strain'] : ['fear', 'aghast']; if (f.ai) f.ai.mood = 'wary'; f.pose = 'wary';
}
function dayTick(dt) {
  const R = G.room, K = G.kael; if (R.set || !R.type) { G.ring.day = null; return; }
  let D = G.ring.day; if (!D || D.room !== R) D = G.ring.day = { room: R, type: R.type, broke: false, lead: null, shy: 0, end: 0 };
  D.shy = Math.max(0, D.shy - dt);
  if (D.type === 'battle' && !D.broke) {
    let x = 0, z = 0, n = 0; for (const f of G.foes) if (f.hp > 0 && !f.coming) { x += f.pos.x; z += f.pos.z; n++; }
    if (n) { x /= n; z /= n; const l = Math.hypot(K.pos.x - x, K.pos.z - z) || 1; D.c = { x, z }; D.ax = { x: (K.pos.x - x) / l, z: (K.pos.z - z) / l }; }
    if (R.spawned - standing() >= R.roster.length * 0.5) { D.broke = true; D.shy = 1.7; G.ring.max = 1; Audio.play('horn', 3); G.cam.shake(0.18); K.fury = Math.min(100, K.fury + 20); ui.foe('House Teal', 'The line is broken', 'Still standing'); G.allies.filter(a => a.hp > 0 && a.ai).forEach((a, i) => { a.ai.lifts(K, i); if (a.faces) a.faces = ['stern', 'strain']; }); D.bt = 0;   /* his own see it too, and then they go in after them */ G.time.slow = Math.max(G.time.slow, 0.45); G.foes.filter(f => f.hp > 0 && f.ai && !f.coming).forEach((f, i) => { shaken(f); f.ai.breaks(K, i); }); }
  } else if (D.bt < 2.4) { D.bt += dt; G.cam.zoom = 1.14 + 0.16 * Math.sin(Math.PI * Math.min(1, D.bt / 2.4)) ** 2; }   /* and the lens gives them room to do it in */
  else if (D.type === 'blade') {
    if (!D.lead) D.lead = G.foes.find(f => f.kind === 'd' && f.hp > 0) || null; else if (D.lead.hp <= 0 && !D.end) { D.end = 1; D.shy = 1.9; }
  } else if (D.type === 'skirmish' && R.spawned >= R.roster.length && R.roster.length > 3) {
    const f = G.foes.find(q => q.hp > 0); if (standing() !== 1 || !'cns'.includes(f.kind) || f.state === 'down') { D.end = 0; return; }
    D.shy = 0.2; D.end += dt; const at = f.pos, dx = at.x - K.pos.x, dz = at.z - K.pos.z;
    cue(f, D.end < 0.95 ? { face: 'aghast', look: () => new THREE.Vector3(at.x + dx * 3, at.y + 1.4, at.z + dz * 3) } : { face: 'aghast', look: () => K.headPos() });   /* behind him; and there is nobody there */
    if (D.end > 1.5 && (f.state === 'idle' || f.state === 'move') && (K.state !== 'action' || Math.hypot(dx, dz) > 2.6)) {
      f.ai?.drop(); f.gaveUp = true; const yaw = Math.atan2(-dx, -dz), fx = Math.sin(yaw), fz = Math.cos(yaw); onKnees(f, f.pos.clone(), yaw); layBlade(f, at.x + fx * 0.62 + fz * 0.1, at.z + fz * 0.62 - fx * 0.1, yaw + 1.4); G.time.slow = Math.max(G.time.slow, 0.35); }
  }
}
// More of them (OURS). They are heard running before they are seen. Whoever is still up looks round, and gives ground to them so as not to be the only one;
// one of his own sees it, and then another; he looks; and the picture leans that way, far enough to have them in it, and comes back when they are in
function moreOf(R) {
  const who = G.foes.filter(f => f.coming && f.hp > 0); if (!who.length) return; const K = G.kael, D = G.ring.day, on = G.more = { room: R, who, t: 0, foot: 0, u: G.more?.u || 0 };
  if (D && !D.broke) D.shy = Math.max(D.shy, 1.5);
  G.foes.filter(f => f.hp > 0 && !f.coming && f.ai).forEach((f, i) => { f.glance = { at: who[i % who.length], from: G.t + 0.12 + i * 0.16, until: G.t + 0.95 + i * 0.16 }; });
  const at = who[0].pos; G.allies.filter(a => a.alive() && a.state !== 'down').sort((a, b) => a.pos.distanceTo(at) - b.pos.distanceTo(at)).slice(0, 2).forEach((a, i) => { a.glance = { at: who[i % who.length], from: G.t + 0.2 + i * 0.35, until: G.t + 1.25 + i * 0.35 }; a.sayF = { face: i ? 'stern' : 'worry', until: G.t + 1.6 + i * 0.35 }; });
  on.eye = K.pos.distanceTo(at) < 26;
}
const _lean = new THREE.Vector3();
const moreOver = () => { G.more = null; G.cam.lean = null; G.cam.wide = 1; };
function moreTick(dt) {
  const M = G.more; if (!M) return; const K = G.kael, up = M.who.filter(f => f.hp > 0); M.t += dt;
  if (!up.length && !M.in) M.in = M.t;
  const run = up.filter(f => f.coming && f.coming.halt == null); if (run.length) M.foot -= dt; if (run.length && M.foot <= 0) { M.foot = 0.29 / run.length + Math.random() * 0.03; const d = Math.min(...run.map(f => f.pos.distanceTo(K.pos))); if (d < 18) Audio.play('step', 0.85 * (1 - d / 20)); }
  if (!run.length && !M.in) M.in = M.t; M.u += ((M.in && M.t > M.in + 0.15 || M.t > 4.5 ? 0 : 1) - M.u) * Math.min(1, dt * 4); const u = M.u; if (u < 0.01 && M.in) return moreOver(); if (!up.length) { G.cam.lean?.multiplyScalar(Math.max(0, 1 - dt * 4)); G.cam.wide = 1 + 0.13 * u; return; }
  _lean.set(0, 0, 0); for (const f of up) _lean.add(f.pos); _lean.multiplyScalar(1 / up.length).sub(K.pos).setY(0); const l = _lean.length() || 1; G.cam.lean = _lean.multiplyScalar(Math.min(2.4, l * 0.3) / l * u); G.cam.wide = 1 + 0.13 * u;
}
function seesMore(K) { const M = G.more; if (!M?.eye || M.t < 0.3 || M.t > 1.2 || !K.composed()) return null; const f = M.who.find(q => q.hp > 0); return f ? _seen.copy(f.headPos()) : null; }
// the day goes on: Teal keeps coming until its file is spent
function roomTick(dt) {
  const R = G.room; if (!R || R.done) return;
  if (R.kind === 'pairing') { tutorTick(); if (!R.spar && !G.el && G.dorian.hp > 0) think(PAIRING.voiceAt.slice(0, G.tut ? 2 : 3).map(v => v[1]), G.tut ? 1 : G.dorian.hp / G.dorian.maxHp, G.tut ? { gap: 3.4, taunts: 2 } : { gap: 1.2 }); const D = G.dorian; if (D.state === 'down' && D.hp > 0 && D.t > 1.2) D.getUp(); if (G.dorian.hp <= 0 && G.dorian.state === 'down' && G.mode === 'fight') { R.done = true; pairingOut(); } return; }
  if (R.kind === 'boss') return bossTick(dt);
  if (R.kind === 'stack') return stackTick(dt);
  if (R.kind !== 'fight') return;
  if (R.set && R.t0 != null) {   // a set battle: his lines by the clock, and one as each new file comes on
    const B = BOSSES[R.set]; think(B.voice.at.map(v => v[1]), 1 - (R.spawned - G.foes.filter(f => f.hp > 0).length) / Math.max(1, R.roster.length), { gap: 3.6 });
    if (B.voice.wave && !R.waved && R.spawned >= R.roster.length * 0.5) { R.waved = true; if (R.set === 'valley') { Audio.play('horn', 3); twoHouses('second'); } say(B.voice.wave, 3.2); G.kael.fury = 100; }   // canon: the second wave fills the reserve
  }
  warTick(); dayTick(dt); moreTick(dt);
  for (const c of [...G.foes, ...G.allies]) if (c.state === 'down' && c.hp > 0 && c.t > 1.1) c.getUp();
  const up = standing(), left = R.roster.length - R.spawned;
  if (left > 0) {
    R.next -= dt;
    const cap = Math.min(R.field, G.pool.length);
    if (cap - up >= Math.min(R.type === 'battle' ? 2 : R.group, left) && (R.next <= 0 || up === 0)) {
      const n = Math.min(R.group, left, cap - up), was = R.spawned; let made = 0;
      for (let k = 0; k < n; k++) if (spawnFoe(R.roster[R.spawned], k, n)) made++;
      if (made) { if (was && !R.set) moreOf(R); R.side++; R.next = (R.type === 'battle' ? 1.1 : 1.8) + Math.random() * 1.2; } else R.next = 0.4;
    }
    R.gap = 0; return;
  }
  if (up > 0) { R.gap = 0; return; }
  R.gap += dt; if (!R.set) stillness(R);
  if (R.gap > (R.set ? 0.8 : 1.25) && (!vTalk() || R.gap > 5)) { vq.length = 0; R.done = true; roomCleared(); }   /* he finishes what he was thinking */
}
// The last of them is down (OURS). Nobody says so: the lens draws in on Kael while there is nothing left to do, he looks at the one on the ground, and
// each of his own finds out it is over in their own time. Then one look from beside whoever it was, up at the one who did it; and only then the clerk
function stillness(R) {
  const K = G.kael, t = R.gap; if (R.zoom0 == null) R.zoom0 = G.cam.zoom; const u = Math.min(1, t / 1.25); G.cam.zoom = R.zoom0 * (1 - 0.34 * u * u * (3 - 2 * u));
  G.allies.forEach((f, i) => { if (t > 0.35 + i * 0.28 && f.alive() && f.composed() && f.state !== 'down') { f.guarding = false; f.move.set(0, 0); f.pose = f.after; if (f.ai) f.ai.lift = null; f.anim.look = G.last && t < 1 + i * 0.28 ? head(G.last.f) : K.headPos(); } });
}
// his own stand clear of the lens (moved on the cut, so nobody sees it): P, where it is at the start and the end of the shot, looking to q
function clearOf(P, q, not) {
  for (const f of G.allies) { if (f === not || !f.alive() || f.state === 'down') continue; let moved = false;
    for (let n = 0; n < 3; n++) for (const p of P) { if (offLine(f.pos.x, f.pos.z, p, q) >= 1.0) continue; const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = (q[1] - p[1]) / l, nz = -(q[0] - p[0]) / l, s = (f.pos.x - p[0]) * nx + (f.pos.z - p[1]) * nz, m = (s < 0 ? -1.15 : 1.15) - s; f.pos.x += nx * m; f.pos.z += nz * m; moved = true; }
    if (moved) for (let n = 0; n < 4 && G.allies.some(o => o !== f && o.alive() && o.pos.distanceTo(f.pos) < 0.85); n++) { const p = P[0], l = Math.hypot(f.pos.x - p[0], f.pos.z - p[1]) || 1; f.pos.x += (f.pos.x - p[0]) / l * 0.5; f.pos.z += (f.pos.z - p[1]) / l * 0.5; }   /* nor into one another: further back */
    if (moved) { f.place(); f.anim.replant(); f.anim.cape?.teleport(); } }
}
async function lastDown(R) {
  const K = G.kael, L = G.last, F = L?.f; G.last = null; if (!F || F.gaveUp || F.hp > 0 || !F.c.root.visible) return;
  const near = (f) => f.pos.distanceTo(F.pos), H = L.by && L.by !== K && L.by.alive?.() && L.by.state !== 'down' && near(L.by) < 7 ? L.by : K; if (near(H) > 9 || H.state === 'down' || H.air) return;
  const B = F.c.bones, c = B.chest.getWorldPosition(new THREE.Vector3()), ux0 = c.x - H.pos.x, uz0 = c.z - H.pos.z, l = Math.hypot(ux0, uz0) || 1, ux = ux0 / l, uz = uz0 / l, gy = G.world.height(c.x, c.z), eye = H.headPos();
  let best = null, most = -9; for (const a of [0.35, -0.35, 0.7, -0.7, 0, 1.05, -1.05]) for (const r of [2.6, 3.2]) { const s = Math.sin(a), q = Math.cos(a), x = c.x + (ux * q - uz * s) * r, z = c.z + (ux * s + uz * q) * r; let m = 1.2;
    for (const o of [...G.foes, ...G.allies, K]) if (o !== F && o !== H && o.c.root.visible) m = Math.min(m, offLine(o.pos.x, o.pos.z, [x, z], [H.pos.x, H.pos.z]) - (o.state === 'down' ? 0.35 : 0.5)); for (const o of G.world.lying || []) if (o !== F.lie) m = Math.min(m, Math.hypot(o.x - x, o.z - z) - 0.9);
    for (const b of G.world.blockers) m = Math.min(m, offLine(b[0], b[1], [x, z], [H.pos.x, H.pos.z]) - b[2] - 0.25); m -= Math.abs(a) * 0.12 + (r > 3 ? 0.1 : 0) + Math.max(0, Math.abs(G.world.height(x, z) - gy) - 0.3); if (G.world.waterDepth(x, z) > 0.35) m -= 0.6; if (m > most) { most = m; best = [x, z]; } }
  if (most < -0.35) return;
  { const q = lieOf(F); q.w = 1; for (let n = 0; n < 6 && Math.min(...q.segs.map(s => offLine(H.pos.x, H.pos.z, [s[0], s[1]], [s[2], s[3]]) - s[4])) < 0.26 && G.world.walkable(H.pos.x - ux * 0.16, H.pos.z - uz * 0.16); n++) { H.pos.x -= ux * 0.16; H.pos.z -= uz * 0.16; } }   /* not with a foot on them */
  H.facing = Math.atan2(ux, uz); H.vel.set(0, 0, 0); H.place(); H.anim.replant(); H.anim.cape?.teleport(); if (H === K) { K.pose = 'low'; cue(K, { face: 'lowered', look: () => head(F) }); } else H.anim.look = head(F);
  const [x, z] = best, k = 0.88, x1 = c.x + (x - c.x) * k, z1 = c.z + (z - c.z) * k; tread(x, z, 1.3, 1, 0.5); tread((x + c.x) / 2, (z + c.z) / 2, 1.2, 1, 0.5);
  clearOf([[x, z], [x1, z1]], [H.pos.x, H.pos.z], H);
  const lens = (px, pz, h) => { const y = Math.max(gy, G.world.height(px, pz)) + h, d = Math.hypot(H.pos.x - px, H.pos.z - pz), p = Math.atan2(eye.y + 0.24 - y, d) - camera.fov * Math.PI / 360 * 0.88, tx = c.x + (H.pos.x - c.x) * 0.62, tz = c.z + (H.pos.z - c.z) * 0.62; return [[px, y, pz], [tx, y + Math.hypot(tx - px, tz - pz) * Math.tan(p), tz]]; };   /* the top of the frame is the top of his head; the one on the ground has the bottom of it */
  G.cam.cut(lens(x, z, 0.62), lens(x1, z1, 0.52), 2.3);
  await wait(1.15); if (H === K && K.alive()) { K.pose = null; K.act('flick', { force: true }); } await wait(0.95); if (H === K) cue(K, null); return true;
}
async function roomCleared() {
  const run = G.run, K = G.kael, R = G.room, A = ARENAS[R.arena];
  G.mode = 'cine'; K.move.set(0, 0); input.showTouch(false);
  for (const f of G.allies) f.move.set(0, 0);
  await wait(R.set ? 0.5 : 0.15); ui.hud(false); if (ui.tip) ui.sub(null); K.guarding = false; if (R.zoom0 != null) G.cam.zoom = R.zoom0;
  if (!(R.set ? false : await lastDown(R)) && K.alive() && K.state !== 'down') K.act('flick', { force: true });
  const SET = R.set ? BOSSES[R.set] : null;
  if (SET) { bookStory(G.ledger, R.set, SET.title, SET.sub, SET.outro); saveLedger(G.ledger); Audio.play('win'); twoHouses('go');
    { const gy = G.world.height(K.pos.x, K.pos.z); K.facing = Math.atan2(-0.8 - K.pos.x, -12 - K.pos.z); K.place(); K.anim.replant(); K.anim.cape?.teleport(); const u = K.forward(), at = (b, s, h) => [K.pos.x - u.x * b + u.z * s, gy + h, K.pos.z - u.z * b - u.x * s], a = [at(3.0, 1.1, 2.1), [-0.9, 0.9, -11]], b = [at(3.9, 1.5, 2.7), [-0.9, 0.9, -11]], put = partAllies(a, b); G.cam.cut(a, b, 3.4); ui.card(SET.win, null, 2.4); await wait(3.0); put(); }   /* they are going */ await valleyUp();
    twoHouses(null); lampCrowd(false); K.facing = Math.atan2(A.c[0] - K.pos.x, A.c[1] - 4 - K.pos.z); K.place(); K.anim.replant(); K.anim.cape?.teleport();
    for (const t of SET.outro) { let put = null;
      if (t === SET.outro[0]) { const h = head(K), u = K.forward(), s = new THREE.Vector3(u.z, 0, -u.x), p = (d, w, y) => [h.x + u.x * d + s.x * w, h.y + y, h.z + u.z * d + s.z * w], a = [p(1.15, 0.75, -0.12), p(0, 0.04, -0.36)], b = [p(1.05, 0.35, -0.2), p(0, 0, -0.33)], T = readT(t, 3.2), at1 = onWord(t, 'WHAT IS', T) - 0.1; put = partAllies(a, b); G.cam.cut(a, b, at1 + 0.3); beat(at1, () => { cue(K, { face: 'mask' }); G.cam.cut(closeUp(K, 1.5, -0.3, 0.02), closeUp(K, 1.15, -0.16, 0), T - at1 + 0.4); }); }   /* the gilt in the sun; and then what it is on */
      if (t === SET.outro[1]) { cue(K, null); muster({ n: 70, up: true, near: 1.9 }); const a = closeUp(K, 5.0, -1.5, 1.0), b = closeUp(K, 1.5, -0.4, 0); put = partAllies(); G.cam.cut(a, b, readT(t, 3.2) + 0.3); }   /* the name he bought: every fist up behind him, and then the face that goes with it (OURS) */ await capW(t, 3.2, 3.2); put?.(); } ui.clearCaption(); lampCrowd(false); G.cam.release(); }
  else await aftermath(R, A);
  if (R.reward === 'bread') await bread(0.34, 'A third of his health comes back.');
  else {
    const opts = offer(run, G.ledger);
    if (opts.length) carry(await remembers(opts));
    else { K.hp = Math.min(K.maxHp, K.hp + Math.round(K.maxHp * 0.2)); }
  }
  if (!R.set) await leaves(run.rooms[run.i + 1]);
  await enterRoom(run.i + 1);
}
// ------------------------------------------------------------------------------ the moments between (ours: shots, cards, sound; no new words of his)
// The day is over: low on him with the field behind, then up and back over everything lying on it, while the
// clerk's entry for the day is written up and stamped.
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
// how near (x, z) comes to the line a lens at p looks down to q
const offLine = (x, z, p, q) => { const dx = q[0] - p[0], dz = q[1] - p[1], u = Math.max(0, Math.min(1, ((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - p[0] - dx * u, z - p[1] - dz * u); };
// One of his own is still on the ground when it is over (OURS: staging, no words). He goes back to them: the blade put by, and down on a knee; and
// they open their eyes, and are sat up, with his hand on their shoulder. The blades of the Assay are blunt. Whoever is nearest stands by; if there is another one down, somebody kneels to that one too
async function goesBack(R) {
  const K = G.kael, down = G.allies.filter(f => f.hp <= 0 && f.state === 'down' && !f.air && f.c.root.visible), W = G.world, H = (x, z) => W.height(x, z); if (R.set || !down.length || !K.alive() || K.state === 'down' || K.air) return false;
  const V = new THREE.Vector3(), by = (F) => { const B = F.c.bones, c = B.chest.getWorldPosition(new THREE.Vector3()), h = (B.hips || B.pelvis).getWorldPosition(new THREE.Vector3()), t = B.head.getWorldPosition(V), l = Math.hypot(t.x - h.x, t.z - h.z) || 1; return { F, c, h, ax: (t.x - h.x) / l, az: (t.z - h.z) / l }; };
  const free = (x, z, not, r = 0.5) => firm(x, z, 0.25) && !W.blockers.some(b => Math.hypot(b[0] - x, b[1] - z) < b[2] + 0.35) && !(W.lying || []).some(o => o !== not.lie && o.segs.some(s => offLine(x, z, [s[0], s[1]], [s[2], s[3]]) < s[4] + r - 0.2));
  // which side of them to kneel on, and the lens across them from it: low, with nothing in the way
  let best = null, most = -1.4; for (const F of down) { const q = by(F), gy = H(q.c.x, q.c.z); for (const s of [1, -1]) { const nx = -q.az * s, nz = q.ax * s, x = q.c.x + nx * 0.56, z = q.c.z + nz * 0.56; if (!free(x, z, F)) continue;
    for (const a of [0.3, -0.3, 0.75, -0.75]) for (const r of [3.3, 2.7]) { const px = q.c.x - nx * r * Math.cos(a) - q.ax * r * Math.sin(a), pz = q.c.z - nz * r * Math.cos(a) - q.az * r * Math.sin(a); let m = 1.2;
      for (const b of W.blockers) m = Math.min(m, offLine(b[0], b[1], [px, pz], [x, z]) - b[2] - 0.25); for (const b of W.bushes) m = Math.min(m, offLine(b[0], b[1], [px, pz], [x, z]) - b[2]); for (const o of W.lying || []) if (o !== F.lie) m = Math.min(m, Math.hypot(o.x - px, o.z - pz) - 0.8);
      m -= Math.abs(H(px, pz) - gy) * 0.8 + F.pos.distanceTo(K.pos) * 0.05 + (a > 0 ? 0 : 0.08) + (r < 3 ? 0.05 : 0); if (m > most) { most = m; best = { ...q, x, z, nx, nz, px, pz, gy }; } } } }
  if (!best) return false; const { F, c, x, z, nx, nz, px, pz, gy } = best;
  W.arena = OPEN;   /* (they may have been thrown out past the edge of the fight, and he would be drawn back in from there) */
  G.mode = 'intro'; K.guarding = false; K.action = null; K.state = 'idle'; K.anim.stop(0.01); K.move.set(0, 0); K.vel.set(0, 0, 0); K.pose = 'low'; K.still = true; K.pos.set(x, 0, z); K.facing = Math.atan2(-nx, -nz); K.place(); K.anim.replant(); K.anim.cape?.teleport();
  layBlade(K, x + nx * 0.3 - best.ax * 0.4, z + nz * 0.3 - best.az * 0.4, Math.atan2(-best.ax, -best.az) + 0.15);
  // the rest of them: one down beside each of the others, and one to stand by if there is one left
  const up = G.allies.filter(f => f.alive() && f.state !== 'down').sort((a, b) => a.pos.distanceTo(F.pos) - b.pos.distanceTo(F.pos)), set = (f, a, b, at) => { f.move.set(0, 0); f.vel.set(0, 0, 0); f.guarding = false; f.pos.set(a, 0, b); f.facing = Math.atan2(at.x - a, at.z - b); f.place(); f.anim.replant(); f.anim.cape?.teleport(); cue(f, { look: () => at.clone().setY(at.y + 0.1), face: 'worry' }); };
  for (const o of down) if (o !== F) { const q = by(o), f = up.filter(f => !f.kneel).sort((a, b) => a.pos.distanceTo(o.pos) - b.pos.distanceTo(o.pos))[0]; if (!f) break; for (const s of [1, -1]) { const a = q.c.x - q.az * s * 0.55, b = q.c.z + q.ax * s * 0.55; if (free(a, b, o) && Math.hypot(a - K.pos.x, b - K.pos.z) > 1) { set(f, a, b, q.c); layBlade(f, a - q.az * s * 0.3 - q.ax * 0.4, b + q.ax * s * 0.3 - q.az * 0.4, Math.atan2(-q.ax, -q.az) + 0.15); f.kneel = 'kneelBy'; settled(f); { const k = f.kit?.shield(); if (k) putBy(f, k, 0.1, 0.8); } break; } } }
  const mate = up.find(f => !f.kneel); if (mate) for (const [b, w] of [[2.3, 0.8], [2.3, -0.8], [2.6, 0.2], [1.6, 1.0], [1.6, -1.0]]) { const a = c.x + nx * b + best.ax * w, d = c.z + nz * b + best.az * w; if (free(a, d, F, 0.3)) { set(mate, a, d, c); mate.pose = 'low'; mate.still = true; break; } }
  clearOf([[px, pz]], [x, z], mate); tread(px, pz, 1.2, 1, 0.3); tread((px + c.x) / 2, (pz + c.z) / 2, 1.1, 1, 0.4); tread(c.x, c.z, 1.0, 1, 0.5);
  cue(K, { look: () => head(F), face: 'lowered' }); cue(F, { face: 'shut' }); const y = Math.max(gy, H(px, pz)) + 0.8, l = [c.x + nx * 0.2 + best.ax * 0.15, gy + 0.6, c.z + nz * 0.2 + best.az * 0.15]; G.cam.cut([[px, y + 0.2, pz], [l[0], l[1] + 0.32, l[2]]], [[px + (c.x - px) * 0.12, y, pz + (c.z - pz) * 0.12], l], 2.0);
  await wait(0.15); K.pose = null; K.kneel = 'kneelBy'; K.anim.altRate = 4; Audio.play('laid', 0.4); await wait(0.95); cue(K, { face: 'bare' }); await wait(0.45);
  cue(F, { face: 'worry', look: () => head(K) }); Audio.play('breath', 0.5); await wait(1.25);
  // and sat up, behind the cut: the field, with him still down beside them
  comeRound(F); F.pos.set(best.h.x, 0, best.h.z); F.facing = Math.atan2(-best.ax, -best.az); F.sit = true; F.pose = null; F.lie = null; settled(F); F.place(); F.anim.replant(); F.anim.cape?.teleport(); cue(F, { look: () => head(K), face: null });
  K.kneel = 'kneelUp'; K.facing = Math.atan2(best.h.x - best.ax * -0.06 - K.pos.x, best.h.z + best.az * 0.06 - K.pos.z); K.place(); K.anim.replant(); K.anim.cape?.teleport(); settled(K); cue(K, { face: 'lowered' }); if (mate) cue(mate, { face: null });
  {   /* the three of them, from a little further off */
    const o = [best.h.x + nx * 0.25, best.h.z + nz * 0.25]; let p = null, m = -9; for (const a of [0.9, 0.5, -0.5, 0.1, -0.9]) for (const r of [3.7, 3.1]) { const x = o[0] - nx * r * Math.cos(a) - best.ax * r * Math.sin(a), z = o[1] - nz * r * Math.cos(a) - best.az * r * Math.sin(a), e = Math.min(1, seen([x, 0, z], o)) - Math.abs(H(x, z) - gy) * 0.8 - (r < 3.5 ? 0.1 : 0) - Math.abs(a - 0.5) * 0.1; if (e > m) { m = e; p = [x, Math.max(gy, H(x, z)) + 1.25, z]; } }
    tread(p[0], p[2], 1.2, 1, 0.3); const q = [o[0], gy + 0.78, o[1]]; G.cam.cut([p, q], [[p[0] + (o[0] - p[0]) * 0.08, p[1] + 0.08, p[2] + (o[1] - p[2]) * 0.08], q], 2.2); await wait(1.7); }
  return mate || true;
}
function comeRound(f) { f.hp = Math.max(1, Math.round(f.maxHp * 0.25)); f.state = 'idle'; f.action = null; f.t = 0; f.lie = null; f.anim.stop(0.01); f.vel.set(0, 0, 0); }
// The blades of the Assay are blunt (canon), and nobody Teal left lying ever so much as moved an arm (OURS: staging, no words). By the time it is written
// down the first of them are sitting where they fell, the blade beside them, seeing what still bends; and when he goes there is one on his feet,
// holding the arm that took it, and one gone down on a knee by the next man. Some do not get up yet. None of them says anything: they watch him go
const SITS = ['sitHug', 'sitLeg', 'sitKnee', 'sitBack'], SORE = ['worry', 'shut', 'lowered', 'uneasy'];
function comesTo(f, how, face) {
  const W = G.world, B = f.c.bones, h = (B.hips || B.pelvis).getWorldPosition(new THREE.Vector3()), t = B.head.getWorldPosition(new THREE.Vector3()), l = Math.hypot(t.x - h.x, t.z - h.z) || 1, ax = (t.x - h.x) / l, az = (t.z - h.z) / l, x = h.x, z = h.z;
  if (!firm(x, z, 0.3) || !firm(x - ax * 0.6, z - az * 0.6, 0.3) || Math.abs(W.height(x - ax * 0.6, z - az * 0.6) - W.height(x, z)) > 0.16) return false;
  for (const b of W.blockers) if (Math.hypot(b[0] - x + ax * 0.3, b[1] - z + az * 0.3) < b[2] + 0.5) return false;
  for (const o of W.lying || []) if (o !== f.lie && o.segs.some(q => offLine(x - ax * 0.3, z - az * 0.3, [q[0], q[1]], [q[2], q[3]]) < q[4] + 0.42)) return false;
  for (const o of [G.kael, ...G.allies, ...G.foes]) if (o !== f && o.c.root.visible && o.state !== 'down' && Math.hypot(o.pos.x - x, o.pos.z - z) < 0.95) return false;
  if (!f.round) f.sits1 = f.sitAs; f.round = how; comeRound(f); f.guarding = false; f.move.set(0, 0); f.pos.set(x, 0, z); f.facing = Math.atan2(-ax, -az); f.pose = null; f.kneel = false; f.sit = how.startsWith('sit'); if (f.sit) f.sitAs = how; else f.pose = how;
  f.place(); layBlade(f, x - ax * 0.25 - az * 0.62, z - az * 0.25 + ax * 0.62, f.facing + 0.5); { const s = f.kit?.shield?.(); if (s && f.sit) putBy(f, s, 0.35, -0.62); }
  settled(f); f.anim.replant(); f.anim.cape?.teleport(); cue(f, { look: () => head(G.kael), face }); (W.lying || (W.lying = [])).push(roundAt(f)); return true;
}
// where he sits, for the feet of the rest
const roundAt = (f) => { const s = Math.sin(f.facing) * 0.55, c = Math.cos(f.facing) * 0.55; return { x: f.pos.x, z: f.pos.z, w: 0, segs: [[f.pos.x, f.pos.z, f.pos.x + s, f.pos.z + c, 0.3, 0]] }; };
const floored = () => G.foes.filter(f => f.hp <= 0 && f.state === 'down' && !f.air && !f.gaveUp && f.c.root.visible);
function theyStir(going) {
  const R = G.room, K = G.kael, D = floored().sort((a, b) => a.pos.distanceTo(K.pos) - b.pos.distanceTo(K.pos)); if (!R?.type || R.set || G.world.inside || !D.length) return;
  if (!going) { D.forEach((f, i) => { if (i % 2 === 0 && i < 6) comesTo(f, SITS[(i / 2 + (R.day || 0)) % 4], SORE[(i / 2 + (R.day || 0)) % 4]); }); return; }
  // on his feet, if he can be
  const sat = G.foes.filter(f => f.round && f.sit); let up = 0;
  if (sat.length > 1 || D.length) for (const f of sat.slice().reverse()) if (Math.hypot(f.pos.x - K.pos.x, f.pos.z - K.pos.z) > 1.5) { mend(f); f.sit = false; f.round = f.pose = 'favour'; settled(f); f.facing = Math.atan2(K.pos.x - f.pos.x, K.pos.z - f.pos.z); f.place(); f.anim.replant(); f.anim.cape?.teleport(); cue(f, { look: () => head(K), face: 'worry' }); up++; break; }
  // and down again by somebody who is not
  const F = sat.find(f => f.sit && D.some(o => o.pos.distanceTo(f.pos) < 5)); if (!F) return;
  for (const o of D.slice().sort((a, b) => a.pos.distanceTo(F.pos) - b.pos.distanceTo(F.pos)).slice(0, 2)) { const B = o.c.bones, c = B.chest.getWorldPosition(new THREE.Vector3()), t = head(o), h = (B.hips || B.pelvis).getWorldPosition(new THREE.Vector3()), l = Math.hypot(t.x - h.x, t.z - h.z) || 1, ax = (t.x - h.x) / l, az = (t.z - h.z) / l;
    for (const k of [1, -1]) { const x = c.x - az * k * 0.58, z = c.z + ax * k * 0.58; if (!firm(x, z, 0.3) || G.world.blockers.some(b => Math.hypot(b[0] - x, b[1] - z) < b[2] + 0.4) || [K, ...G.allies, ...G.foes].some(q => q !== F && q !== o && q.c.root.visible && q.state !== 'down' && Math.hypot(q.pos.x - x, q.pos.z - z) < 0.9) || (G.world.lying || []).some(q => q !== o.lie && q.segs.some(g => offLine(x, z, [g[0], g[1]], [g[2], g[3]]) < g[4] + 0.2 && Math.hypot(q.x - F.pos.x, q.z - F.pos.z) > 0.1))) continue;
      F.sit = false; F.anim.moves.stances.kneelBy = F.anim.moves.stances.kneelBy || G.kael.anim.moves.stances.kneelBy; F.kneel = F.round = 'kneelBy'; F.pos.set(x, 0, z); F.facing = Math.atan2(c.x - x, c.z - z); F.place(); settled(F); F.anim.replant(); F.anim.cape?.teleport(); cue(F, { look: () => head(o), face: 'worry' }); return; } }
}
// put back as they were before the next day has them
function roundOver() { for (const f of G.pool) if (f.round) { mend(f); f.kit?.show?.(); f.sitAs = f.sits1; f.round = null; f.sit = f.kneel = false; f.pose = null; f.anim.altRate = 0; f.anim.force = true; cue(f, null); } }
// already in it on the cut, and not seen getting there
function settled(f) { const a = f.anim, S = a.moves.stances, p = (f.sit ? S[f.sitAs] || S.sit : f.kneel ? S[f.kneel] || S.kneel : S[f.pose]) || null; a.alt = a.altPose = a.altCur = p; a.altFrom = null; a.altW = p ? 1 : 0; a.force = true; }
// everybody up off the ground again, whatever they were doing there; done on a cut
function offKnees() {
  const K = G.kael; if (G.room?.type && !G.room.set) for (const f of G.allies) if (f.hp <= 0 && f.state === 'down') { comeRound(f); f.sit = true; }   /* and nobody is left lying there when the rest go */
  for (const f of [K, ...G.allies]) { f.still = false; if (!f.kneel && !f.sit && !f.c.sockets.blade?.group.userData.home) { if (f !== K) cue(f, null); continue; } f.kneel = f.sit = false; if (f.pose === 'low') f.pose = null; f.anim.altRate = 0; settled(f); mend(f); cue(f, null); f.anim.replant(); }
  cue(K, null);
}
// ground to stand on, with no fight going to keep to (a fight's own ground is a circle: G.world.arena)
const OPEN = { x: 0, z: 0, r: 60 }, firm = (x, z, d) => Math.abs(x) < 36 && Math.abs(z) < 19 && G.world.waterDepth(x, z) < d;
// how far somebody could walk from there that way, dry, with nothing in it, not over anybody and up no bank
function wayOut(x, z, a, len, bodies = true) {
  const W = G.world, s = Math.sin(a), c = Math.cos(a); let n = 0, h = W.height(x, z);
  for (let d = 0.3; d <= len; d += 0.3) { const p = x + s * d, q = z + c * d, y = W.height(p, q); if (!firm(p, q, 0.28) || Math.abs(y - h) > 0.17) break; h = y;
    if (W.blockers.some(b => Math.hypot(b[0] - p, b[1] - q) < b[2] + 0.42) || W.trees.some(b => Math.hypot(b[0] - p, b[1] - q) < b[2] + 0.4) || W.bushes.some(b => Math.hypot(b[0] - p, b[1] - q) < b[2] * 0.7)) break;
    if (bodies && (W.lying || []).some(o => o.segs.some(g => offLine(p, q, [g[0], g[1]], [g[2], g[3]]) < g[4] + 0.2))) break; n = d; }
  return n;
}
// how much of the sun is on the front of somebody facing that way: 1 all of it, -1 none; nothing under cloud
const sunny = (a) => { const d = G.world.light?.sunDir; if (!d || G.world.light.sun.intensity < 2) return 0; return (Math.sin(a) * d.x + Math.cos(a) * d.z) / (Math.hypot(d.x, d.z) || 1); };
// how far a lens there is from the nearest cloth on a pole: nothing else knows where the flags are
let CLOTHS = null; const _cl = new THREE.Vector3();
function clothOff(p) { if (!CLOTHS) { CLOTHS = []; scene.traverse(o => { if (o.userData?.banner) CLOTHS.push(o.userData.banner); }); } let m = 9; for (const c of CLOTHS) { let on = true; for (let o = c; o; o = o.parent) if (!o.visible) { on = false; break; } if (!on) continue; c.getWorldPosition(_cl); m = Math.min(m, Math.hypot(_cl.x - p[0], _cl.z - p[2]) - 1.5); } return m; }
// how clear it is between a lens there and whoever it is on
function seen(p, q) { let m = 1.5; const W = G.world, a = [p[0], p[2]]; for (const b of W.blockers) if (!b[3]) m = Math.min(m, offLine(b[0], b[1], a, q) - b[2] - 0.2); for (const b of W.trees) m = Math.min(m, offLine(b[0], b[1], a, q) - b[2] - 0.35, Math.hypot(b[0] - p[0], b[1] - p[2]) - b[2] * 6); for (const b of W.bushes) m = Math.min(m, offLine(b[0], b[1], a, q) - b[2]); return m; }
const strollers = (L, d, v) => { for (const f of L) { f.atEase = true; f.guarding = false; f.lockFace = null; f.move.set(d[0] * v / f.speedMax, d[1] * v / f.speedMax); f.anim.force = true; } };
// He does not wait for the dark to come down on him: the day is entered, and he goes, toward where the next one is, and whoever is left with him goes too (OURS)
async function leaves(next) {
  const K = G.kael, A = next && ARENAS[(next.doors ? next.doors[0] : next).arena]; G.rise?.(); offKnees(); if (!K.alive() || K.state === 'down' || K.air || G.world.inside) return; theyStir(true); lyingTick(0);
  const a0 = A?.c && Math.hypot(A.c[0] - K.pos.x, A.c[1] - K.pos.z) > 6 && Math.abs(A.c[1]) < 40 ? Math.atan2(A.c[0] - K.pos.x, A.c[1] - K.pos.z) : K.facing; let way = null, most = 1.9;
  for (const t of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.7, -1.7, 2.3, -2.3, Math.PI]) { const n = wayOut(K.pos.x, K.pos.z, a0 + t, 4.2), m = n - Math.abs(t) * 0.45; if (n > 2.6 && m > most) { most = m; way = a0 + t; } } if (way === null) return;
  const d = [Math.sin(way), Math.cos(way)], up = G.allies.filter(f => f.alive() && f.state !== 'down'), v = K.hp < K.maxHp * 0.35 ? 1.15 : 1.45;
  const turn = (f) => { f.action = null; f.state = 'idle'; f.anim.stop(0.01); f.facing = way; f.pose = null; f.place(); f.anim.replant(); f.anim.cape?.teleport(); }; G.mode = 'intro'; G.skipShot = false; G.trek = true; G.world.arena = OPEN; turn(K); cue(K, { face: 'mask', look: null });
  const go = [K]; for (const f of up) if (wayOut(f.pos.x, f.pos.z, way, 2.4, false) > 1.7 && Math.hypot(f.pos.x - K.pos.x, f.pos.z - K.pos.z) > 0.8) { turn(f); go.push(f); } else { f.pose = f.after; cue(f, { look: () => head(K) }); }
  // from behind him, a little above, and it does not go with him
  const y = G.world.height(K.pos.x, K.pos.z), cam = (k, b) => { const x = K.pos.x - d[0] * b + d[1] * k, z = K.pos.z - d[1] * b - d[0] * k; return [x, Math.max(y + 1.2, G.world.height(x, z) + 0.8), z]; }; let p = null, m = -9; for (const k of [1.0, -1.0, 1.7, -1.7]) for (const b of [2.7, 3.4]) { const q = cam(k, b), e = Math.min(seen(q, [K.pos.x + d[0] * 2, K.pos.z + d[1] * 2]), ...G.foes.filter(f => f.round).map(f => offLine(f.pos.x, f.pos.z, [q[0], q[2]], [K.pos.x, K.pos.z]) - 0.6 + (Math.hypot(f.pos.x - q[0], f.pos.z - q[2]) > 1.3 ? 0.2 : -0.6)), clothOff(q)) - Math.abs(k) * 0.05; if (e > m) { m = e; p = q; } }
  clearOf([[p[0], p[2]]], [K.pos.x + d[0] * 2, K.pos.z + d[1] * 2], K); const at = (u, h) => [K.pos.x + d[0] * u, y + h, K.pos.z + d[1] * u]; const far = (u, h) => { const q = at(u, h); q[1] = p[1] + h; return q; }; G.cam.cut([p, far(3, 0.02)], [[p[0] + d[0] * 0.25, p[1] + 0.12, p[2] + d[1] * 0.25], far(5, 0.16)], 2.3);
  K.going = go; strollers(go, d, v); await wait(1.55); if (next?.doors) atRest();
}
function atRest() { const K = G.kael; if (!G.trek) return; G.trek = false; K.going = null; for (const f of [K, ...G.allies]) { f.move.set(0, 0); f.vel.set(0, 0, 0); f.atEase = false; f.pose = null; f.anim.force = true; } }
// The way there (OURS: a shot, and the day's own card over it). The last of the ground he crosses to get to it, with Violet strung out behind him if they are with him:
// from ahead of him, from the side with the valley going by, or from behind with where he is going in front of him. The horn finds him walking
async function comes(room, i, card) {
  const K = G.kael, W = G.world, all = [K, ...G.allies], home = all.map(f => [f, f.pos.x, f.pos.z, f.facing]), T0 = 3.1, v = K.hp < K.maxHp * 0.35 ? 1.2 : 1.5; let best = null, most = -9;
  for (const t of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.6, -1.6, 2.1, -2.1]) { const a = K.facing + Math.PI + t, n = wayOut(K.pos.x, K.pos.z, a, 6.6, false), m = Math.min(n, 6.6) - Math.abs(t) * 0.5; if (n > 3.4 && m > most) { most = m; best = [a, n]; } } if (!best) return false;
  const [back, room0] = best, d = [-Math.sin(back), -Math.cos(back)], T = Math.min(T0, (room0 - 0.2) / v), len = v * T, X = K.pos.x, Z = K.pos.z, x0 = X - d[0] * len, z0 = Z - d[1] * len, H = (x, z) => W.height(x, z);
  const put = (f, x, z, yaw) => { f.pos.set(x, 0, z); f.facing = yaw; f.vel.set(0, 0, 0); f.place(); f.anim.replant(); f.anim.cape?.teleport(); }, yaw = Math.atan2(d[0], d[1]);
  const ok = (x, z) => firm(x, z, 0.4) && !W.blockers.some(b => Math.hypot(b[0] - x, b[1] - z) < b[2] + 0.4), late = [];
  put(K, x0, z0, yaw); const go = [K]; G.allies.forEach((f, k) => { for (const s of [[0.85, -0.7, 0.35][k % 3], [-0.6, 0.6, -0.4][k % 3], 0]) { const b = 1.25 + k * 0.95, x = x0 - d[0] * b + d[1] * s, z = z0 - d[1] * b - d[0] * s; if (ok(x, z) && ok(x + d[0] * 0.8, z + d[1] * 0.8)) { put(f, x, z, yaw); go.push(f); return; } } late.push(f); f.c.root.visible = false; });
  // the lens
  const n = go.length - 1, SH = [(k) => [[4.0, 1.0 * k, 1.05], [3.0, 0.75 * k, 1.2], 0.2, 1.2], (k) => [[0.9, 4.7 * k, 0.95], [0.1 - n * 0.35, 4.3 * k, 1.05], -n * 0.35, 1.05], (k) => [[-3.1 - n * 0.9, 1.5 * k, 2.1], [-2.9 - n * 0.9, 1.1 * k, 1.95], 2.6, 1.1]];
  let shot = null, m = -9; const at = (u, [f, s, h]) => { const cx = x0 + d[0] * len * u, cz = z0 + d[1] * len * u, x = cx + d[0] * f + d[1] * s, z = cz + d[1] * f - d[0] * s; return [x, Math.max(H(cx, cz) + h, H(x, z) + 0.55), z]; };
  SH.forEach((mk, j) => { for (const k of [1, -1]) { const [a, b, u, h] = mk(k), p = at(0, a), q = at(1, b), e = Math.min(seen(p, [x0, z0]), seen(q, [X, Z]), seen(p.map((o, r) => (o + q[r]) / 2), [(x0 + X) / 2, (z0 + Z) / 2])) + (j === i % 3 ? 0.55 : 0) - (W.waterDepth(p[0], p[2]) > 0 ? 0.1 : 0); if (e > m) { m = e; const L = (w) => { const cx = x0 + d[0] * len * w, cz = z0 + d[1] * len * w; return [cx + d[0] * u, H(cx, cz) + h, cz + d[1] * u]; }; shot = [[p, L(0)], [q, L(1)]]; } } });
  const arena = W.arena, vis = G.foes.map(f => f.c.root.visible); G.foes.forEach(f => { f.c.root.visible = false; }); W.arena = OPEN; for (const [p] of shot) tread(p[0], p[2], 1.2, 1, 0.3);
  G.mode = 'intro'; G.skipShot = false; G.trek = true; cue(K, { face: 'mask', look: null }); K.going = go; for (const f of go) f.pose = null; strollers(go, d, v); G.cam.cut(...shot, T * 1.25); G.cam.shot.t = T * 0.12; card(); ui.setVeil(false);
  await wait(T); atRest(); W.arena = arena; G.foes.forEach((f, k) => { f.c.root.visible = vis[k]; }); for (const f of late) f.c.root.visible = true; for (const [f, x, z, a] of home) put(f, x, z, a); cue(K, null); return true;
}
// The big days have their own way in (OURS: staging; it goes under the card that was already there). Somebody walks the last of the ground to
// where he is to stand: put back `len` behind it, easing up as he gets there. What it returns stands him on it, and is called on the cut
function walksUp(f, len, v = 1.45) {
  const K = G.kael, W = G.world, room = G.room, arena = W.arena, to = f.pos.clone(), yaw = f.facing, dx = Math.sin(yaw), dz = Math.cos(yaw); let on = true;
  const stop = () => { if (!on) return; on = false; if (G.drive === step) G.drive = null; if (f === K) atRest(); else { f.move.set(0, 0); f.vel.set(0, 0, 0); f.atEase = false; f.anim.force = true; } if (G.room !== room) return; W.arena = arena; f.pos.copy(to); f.facing = yaw; f.place(); };
  const step = () => { if (G.room !== room || G.mode === 'fight' || G.mode === 'hub') return stop(); if ((to.x - f.pos.x) * dx + (to.z - f.pos.z) * dz < 0.2) f.move.set(0, 0); };
  f.pos.set(to.x - dx * len, 0, to.z - dz * len); f.vel.set(0, 0, 0); f.place(); f.anim.replant(); f.anim.cape?.teleport();
  if (!W.inside) W.arena = OPEN; if (f === K) { G.trek = true; K.going = [K]; } strollers([f], [dx, dz], v); G.drive = step; return stop;
}
// The last day (OURS). Lucan holds the keep and he comes up the ridge to it (canon), and since day thirty-one he has had the boots: over the east wall
// on them, down on to her floor, and the last few steps on foot
function overTheWall(T = 1.25) {
  const K = G.kael, room = G.room, to = K.pos.clone(), yaw = K.facing, d = K.forward(), t0 = G.t, down = 1.5, far = 5.6; let on = true, walk = null, puff = 0;
  const at = (u) => { const e = u * (2 - u); K.pos.set(to.x - d.x * (down + far * (1 - e)), 0, to.z - d.z * (down + far * (1 - e))); K.lift = 2.7 * (1 - u * u) + 0.25 * Math.sin(u * Math.PI); K.place(); };
  const land = () => { K.lift = 0; K.state = 'idle'; K.anim.stop(0.12); K.place(); K.anim.replant(); };
  const stop = () => { if (!on) return; on = false; if (G.drive === step) G.drive = null; walk?.(); K.lift = 0; if (G.room !== room) return; if (K.state === 'cine') land(); K.pos.copy(to); K.facing = yaw; K.place(); };
  const step = () => { if (G.room !== room || G.mode !== 'intro') return stop(); const u = Math.min(1, (G.t - t0) / T); at(u);
    if (G.t > puff && u < 0.96) { puff = G.t + 0.05; jetPlume(K, new THREE.Vector3(0, -1, 0), 1); }
    if (u >= 1) { land(); Audio.play('land'); G.cam.shake(0.1); G.fx.dust?.(K.pos.clone(), 5); K.pos.copy(to); K.facing = yaw; walk = walksUp(K, down, 1.5); } };
  K.state = 'cine'; K.anim.play('hover', { fade: 0.01 }); at(0); K.anim.replant(); K.anim.cape?.teleport(); G.drive = step; return stop;
}
async function aftermath(R, A) {
  const back = await goesBack(R);
  for (const f of G.allies) if (f.alive() && f.state !== 'down' && !f.sit && !f.kneel) { f.guarding = false; f.pose = f.after; }   /* and each of his own comes down off it in their own way */
  const K = G.kael, run = G.run;
  G.mode = 'intro';
  const felled = Math.max(0, run.felled - (R.felled0 ?? run.felled)), secs = Math.max(1, G.t - (R.began ?? G.t)), lost = Math.max(0, Math.round((R.hp0 ?? K.hp) - K.hp));
  const yaw = A.cam, bx = Math.sin(yaw), bz = Math.cos(yaw), gy = G.world.height(K.pos.x, K.pos.z), cy = G.world.height(A.c[0], A.c[1]);
  { const f = G.foes.find(q => q.gaveUp);   /* the last of a patrol, on his knees with the blade down in front of him: from low, and Kael's length of ground behind the lens */
    if (f) { cue(f, { face: 'aghast', look: () => camera.position }); const y = f.pos.y, u = f.forward(), at = (d, w, h) => [f.pos.x + u.x * d + u.z * w, y + h, f.pos.z + u.z * d - u.x * w]; G.cam.cut([at(2.5, 0.8, 0.62), at(0.2, 0, 0.72)], [at(2.1, 0.55, 0.7), at(0.1, 0, 0.78)], 1.9); await wait(1.7); } }
  // his own stand clear of the lens (moved on the cut, so nobody sees it)
  if (!back) { const a = closeUp(K, 2.7, 0.95, -0.62)[0], b = closeUp(K, 2.1, 0.6, -0.5)[0]; clearOf([[a[0], a[2]], [b[0], b[2]]], [K.pos.x, K.pos.z], K); }
  if (!back) G.cam.cut(closeUp(K, 2.5, 0.9, -0.62), closeUp(K, 2.1, 0.6, -0.5), 2.2);
  if (R.time === 'thunder') G.world.lightning({ near: false });
  if (!back) await wait(1.5);
  const far = Math.max(A.rx || A.r, A.rz || A.r);
  // up and back over the ground of it, by whichever way has no tree standing in it
  { const from = (() => { let b = null, m = -9; for (const [d, w] of [[3.2, 1.2], [3.2, -1.2], [2.4, 1.0], [2.4, -1.0], [3.2, 0]]) { const p = [K.pos.x + bx * d + bz * w, gy + 1.9, K.pos.z + bz * d - bx * w], e = Math.min(0.5, seen(p, [K.pos.x, K.pos.z]), clothOff(p), ...G.allies.filter(f => f.c.root.visible).map(f => offLine(f.pos.x, f.pos.z, [p[0], p[2]], [K.pos.x, K.pos.z]) - 0.7)); if (e > m + 0.05) { m = e; b = p; } } return b; })(), room = (p) => { let m = 9; for (const u of [0.45, 0.7, 1]) { const x = from[0] + (p[0] - from[0]) * u, z = from[2] + (p[2] - from[2]) * u; for (const t of G.world.trees) m = Math.min(m, Math.hypot(t[0] - x, t[1] - z) - t[2] * 7.5); }
    // nor a pump house between the lens and the ones on the ground
    const ex = p[0] - A.c[0], ez = p[2] - A.c[1], L = Math.hypot(ex, ez); for (const t of G.world.blockers) if (!t[3] && t[2] > 0.4) { const x = t[0] - A.c[0], z = t[1] - A.c[1], u = (x * ex + z * ez) / L; if (u > 0.5 && u < L) m = Math.min(m, Math.abs(x * ez - z * ex) / L - t[2] - 0.35 - ((x * ez - z * ex) > 0 ? 1.2 : 0));
      const cx = t[0] - p[0], cz = t[1] - p[2], d = Math.hypot(cx, cz); if (d < L * 0.8) m = Math.min(m, (Math.acos(Math.max(-1, Math.min(1, -(cx * ex + cz * ez) / (d * L || 1)))) - 0.5) * d - t[2]); }   /* and nothing of that size in the front of the picture at all */
    // nor one of them behind a wall
    for (const f of [K, ...G.allies, ...G.foes]) if (f.c.root.visible) for (const t of G.world.blockers) if (!t[3] && t[2] > 0.6 && Math.hypot(t[0] - f.pos.x, t[1] - f.pos.z) < t[2] + 3 && offLine(t[0], t[1], [p[0], p[2]], [f.pos.x, f.pos.z]) < t[2] + 0.1) { m -= f === K ? 1 : 0.5; break; }
    // nor a bush in the near half of it
    for (const t of G.world.bushes) { const cx = t[0] - p[0], cz = t[1] - p[2], d = Math.hypot(cx, cz); if (d < L * 0.8) m = Math.min(m, (Math.acos(Math.max(-1, Math.min(1, -(cx * ex + cz * ez) / (d * L || 1)))) - 0.45) * d - t[2] * 0.7); }
    return m; };
    let best = null, most = -99; for (const [d, w] of [[8, 0], [6, 0], [8, 0.35], [8, -0.35], [5, 0.3], [5, -0.3], [3, 0], [6, 0.7], [6, -0.7], [3, 0.8], [3, -0.8], [6, 1], [6, -1], [5, 1.4], [5, -1.4], [5, 1.8], [5, -1.8], [5, 2.3], [5, -2.3]]) { const p = [A.c[0] + Math.sin(yaw + w) * (far + d), cy + 6.2 + d * 0.29, A.c[1] + Math.cos(yaw + w) * (far + d)], r = room(p); if (r > most) { most = r; best = p; } if (r > 0.4) break; }
    if (back) from.forEach((v, i) => { from[i] = v + (best[i] - v) * 0.42; });   /* already up: they have been seen from near */
    G.cam.cut([from, [K.pos.x, gy + 1.3, K.pos.z]], [best, (([fx, fz], l) => [A.c[0] - fz / l * 2.6, cy + 0.4, A.c[1] + fx / l * 2.6])([A.c[0] - best[0], A.c[1] - best[2]], Math.hypot(A.c[0] - best[0], A.c[1] - best[2]))], 4.2); }   /* a little to the right of it: the slip is on that side */
  gather(back, [Math.sin(yaw), Math.cos(yaw)]); ui.tally({ title: 'RESULT ENTERED', day: `Day ${dayWord(R.day)}`, place: A.name, hour: HOUR_WORD[R.time] || '', rows: [['House Teal', dayWord(roomTotal(R))], ['Felled', String(felled)], ['The day took', clock(secs)], ['Blood given', lost ? String(lost) : 'none']] });
  for (let i = 0; i < 4; i++) { await wait(0.22); Audio.play('tally', i * 2); }
  await wait(0.35); ui.tallyStamp(); Audio.play('stamp'); G.cam.shake(0.06);
  await wait(1.9); offKnees(); theyStir(false);
  if (!G.world.inside && LATER[G.hour] && !Q.get('hour')) setHour(LATER[G.hour]);   /* it was entered, and he ate, and the sun did not stand still for it (OURS) */
  ui.tally(null); G.mode = 'cine';
}
const LATER = { dawn: 'morning', morning: 'noon', noon: 'golden', golden: 'dusk', mist: 'overcast' };
// While it is written down they come in to him, each from wherever it left him, and stop short of him (OURS)
function gather(back, b) {
  const K = G.kael, R = G.room, v = 1.25; if (R.set || G.world.inside) return; { const f = floored()[0]; if (!back && f) cue(K, { look: () => head(f), face: 'lowered' }); }
  G.allies.forEach((f, i) => { if (!f.alive() || f.state === 'down' || f.sit || f.kneel || f.still) return; const dx = K.pos.x - f.pos.x, dz = K.pos.z - f.pos.z, l = Math.hypot(dx, dz), go = Math.min(l - 1.7 - (i % 2) * 0.5, 4); if (go < 0.7 || (dx * b[0] + dz * b[1] < 0 && Math.abs(dx * b[1] - dz * b[0]) < 1.6) || wayOut(f.pos.x, f.pos.z, Math.atan2(dx, dz), go) < go - 0.3) return;
    after(0.1 + i * 0.45, R, () => { f.facing = Math.atan2(dx, dz); f.pose = null; strollers([f], [dx / l, dz / l], v); cue(f, { look: () => head(K) });
      after(go / v, R, () => { f.move.set(0, 0); f.vel.set(0, 0, 0); f.atEase = false; f.pose = f.after; f.anim.force = true; }); }); });
}
// Bread and water, where the day left him (OURS: staging; not a word of his). He sits down in the grass with the blade beside him, pulls
// a camp roll in two, eats, and drinks; the clerk's slip fills in as it goes into him. Never the half loaf: that one he does not eat.
let MEAL = null;
function mealThings(K) {
  if (!MEAL) {
    const half = () => { const g = loaf(0.7), o = new THREE.Group(); g.children[0].material = g.children[0].material.clone(); g.children[0].material.color.set('#a47c4c'); g.traverse(m => { m.castShadow = false; }); o.add(g); return o; }, tin = new THREE.MeshStandardMaterial({ color: '#8f9296', metalness: 0.65, roughness: 0.42 }), fl = new THREE.Group();
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.13, 18), tin); b.scale.z = 0.52; fl.add(b); const nk = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.02, 0.03, 12), tin); nk.position.y = 0.078; fl.add(nk);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.0512, 0.0512, 0.022, 18, 1, true), new THREE.MeshStandardMaterial({ color: '#4b3222', roughness: 0.85 })); st.scale.z = 0.54; fl.add(st);
    MEAL = { a: half(), b: half(), fl }; MEAL.a.rotation.y = -Math.PI / 2; MEAL.b.rotation.y = Math.PI / 2;   /* the torn sides to each other */
  }
  return MEAL;
}
// somewhere near him to sit: out of the water, off the bodies, clear of the trees and walls
function dryPlace(K) {
  const A = G.world.arena, ok = (x, z) => { const h = G.world.height(x, z); let s = 0; for (const [a, b] of [[0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]]) s = Math.max(s, Math.abs(G.world.height(x + a, z + b) - h)); if (s > 0.16) return false;
    if (!dry(x, z, 0.85)) return false; if (A && Math.hypot((x - A.x) / ((A.rx || A.r) - 0.6), (z - A.z) / ((A.rz || A.r) - 0.6)) > 1) return false;
    for (const f of [...G.foes, ...G.allies]) if (f.c.root.visible && Math.hypot(f.pos.x - x, f.pos.z - z) < 1.7) return false; for (const q of FALLEN?.list || []) if (Math.hypot(q.x - x, q.z - z) < 1.7) return false; return true; };
  for (let r = 0; r < 8; r += 0.7) for (let i = 0; i < (r ? 12 : 1); i++) { const x = K.pos.x + Math.sin(i / 12 * 6.283) * r, z = K.pos.z + Math.cos(i / 12 * 6.283) * r; if (ok(x, z)) return [x, z]; }
  return [K.pos.x, K.pos.z];
}
async function bread(frac, sub) {
  const K = G.kael, from = K.hp / K.maxHp, M = mealThings(K);
  G.mode = 'intro'; K.guarding = false; K.atEase = false; K.action = null; K.state = 'idle'; K.anim.stop(0.01); K.move.set(0, 0); K.vel.set(0, 0, 0); K.kneel = false;
  { const [x, z] = dryPlace(K); K.pos.set(x, K.pos.y, z);
    // and he sits facing whichever way has nothing between him and the lens: no cairn, no tent, nobody lying there
    const solid = [...G.world.blockers.map(b => [b[0], b[1], b[2]]), ...[...G.foes, ...G.allies].filter(f => f.c.root.visible).flatMap(f => { const h = head(f); return [[f.pos.x, f.pos.z, 0.35], [h.x, h.z, 0.35], [(f.pos.x + h.x) / 2, (f.pos.z + h.z) / 2, 0.35]]; })].filter(b => Math.hypot(b[0] - x, b[1] - z) < 5 + b[2]);
    let best = K.facing, most = -9; for (const t of [0, 0.4, -0.4, 0.8, -0.8, 1.3, -1.3, 1.9, -1.9, 2.5, -2.5, Math.PI]) { const a = K.facing + t, s = Math.sin(a), c = Math.cos(a), p = [x + s * 2.2 + c * 1.15, z + c * 2.2 - s * 1.15], q = [x + s * 0.5, z + c * 0.5]; let m = 9; for (const b of solid) m = Math.min(m, offLine(b[0], b[1], p, q) - b[2]); m = Math.min(m, 0.4, clothOff([p[0], 0, p[1]])) + sunny(a) * 0.3 - Math.abs(t) * 0.02; if (m > most) { most = m; best = a; } }   /* and with the light on his face, if he can have both */
    K.facing = best; K.place(); } K.pose = 'bread'; K.anim.altRate = 5; K.anim.force = true; K.anim.replant(); K.anim.cape?.teleport(); cue(K, { face: 'mask', look: null });
  const fw = K.forward(), sd = new THREE.Vector3(fw.z, 0, -fw.x), gy = G.world.height(K.pos.x, K.pos.z), at = (d, sx, h) => K.pos.clone().addScaledVector(fw, d).addScaledVector(sd, sx).setY(gy + h).toArray();
  tread(K.pos.x + fw.x * 0.3, K.pos.z + fw.z * 0.3, 1.1, 1, 0.2); { const p = at(0.35, -0.62, 0); layBlade(K, p[0], p[2], K.facing + 0.5); }
  if (CROWD && !G.world.inside) partCrowd(at(2.2, 1.15, 0), at(-2.6, -0.7, 0), K.pos.toArray(), 2.3);   /* the ones who stood behind him at the end of a big day are not stood on top of his supper */
  const S = K.c.sockets; S.gripR.add(M.a); S.gripL.add(M.b); M.a.visible = M.b.visible = true; M.fl.visible = false; S.gripR.add(M.fl); M.a.position.set(0, 0, 0); M.b.position.set(0, 0, 0);
  for (const [d, w] of [[1.95, 0.95], [2.2, 1.15], [1.3, 0.6]]) { const p = at(d, w, 0); tread(p[0], p[2], 0.8, 1, 0.2); }   /* no grass up in front of the lens */
  // whoever stood with him sits down too
  const sat = []; for (const f of G.allies) if (f.alive() && f.c.root.visible && f.state !== 'down') { f.move.set(0, 0); f.guarding = false; f.sit = true; f.pose = null; f.anim.force = true; { const u = f.facing, x = f.pos.x + Math.sin(u) * 0.3 - Math.cos(u) * 0.55, z = f.pos.z + Math.cos(u) * 0.3 + Math.sin(u) * 0.55; layBlade(f, x, z, u + 0.4); } { const s = f.kit?.shield(); if (s) putBy(f, s, 0.35, 0.62); } sat.push(f); }
  // and each has something of his own to do with it: a roll, a drink, or nothing at all
  const theirs = []; sat.forEach((f, i) => { f.sits0 = f.sitAs; const w = (i + (G.room?.day || 0)) % 3, own = (m, h) => { const o = m.clone(); o.visible = true; o.position.set(0, 0, 0); f.c.sockets[h].add(o); theirs.push(o); return o; }, then = (s, p) => after(s + i * 0.17, G.room, () => { if (f.sit) { f.sitAs = p; f.anim.force = true; } });
    f.anim.altRate = 4; if (w === 0) { own(M.a, 'gripR'); own(M.b, 'gripL'); f.sitAs = 'bread'; then(1.2, 'breadTear'); then(2.1, 'breadBite'); then(2.9, 'breadChew'); then(4.6, 'breadBite'); then(5.3, 'breadChew'); }
    else if (w === 1) { own(M.fl, 'gripR'); f.sitAs = 'breadChew'; then(1.5, 'drink'); then(3.0, 'breadChew'); then(5.4, 'drink'); cue(f, { look: null }); } else cue(f, { look: () => head(K) }); settled(f); });
  const hp0 = Math.round(K.hp), hp1 = Math.min(K.maxHp, K.hp + K.maxHp * frac), face = (o) => cue(K, o);
  try {
    // the roll in both hands, and pulled apart
    { const l = at(0.2, 0.06, 0.74); G.cam.cut([at(1.95, 0.95, 0.92), l], [at(1.65, 0.8, 0.88), l], 2.6); }
    await wait(0.8); K.pose = 'breadTear'; Audio.play('page', 0.6);
    { const p = S.gripR.getWorldPosition(new THREE.Vector3()).add(S.gripL.getWorldPosition(new THREE.Vector3())).multiplyScalar(0.5); G.fx.dust(p, 3, [0.78, 0.6, 0.36]); }
    await wait(0.75); K.pose = 'breadBite'; await wait(0.55);
    // close: he has not eaten since the morning
    { const h = head(K), c = h.clone().addScaledVector(fw, 0.92).addScaledVector(sd, -0.5).setY(h.y - 0.05), l = h.clone().addScaledVector(fw, 0.06).setY(h.y - 0.1).toArray(); G.cam.cut([c.toArray(), l], [c.clone().addScaledVector(fw, -0.1).toArray(), l], 2.4); }
    face({ face: 'shut' }); await wait(0.45); K.pose = 'breadChew'; G.talker = { f: K, until: G.t + 1.35 }; await wait(0.7); face({ face: 'mask' }); await wait(0.75);
    // and the flask: from low, the sky over him; him on the left of it and the slip on the right, filling in as it goes into him
    K.hp = hp1; M.a.visible = false; M.fl.visible = true; K.pose = 'drink'; Audio.play('water');
    { const l = at(0, 0.62, 0.72); G.cam.cut([at(2.2, 1.15, 0.5), l], [at(2.05, 1.0, 0.54), l], 3.2); }
    ui.tally({ title: 'BREAD AND WATER', day: `Day ${dayWord(G.room?.day || 0)}`, place: sub, rows: [['Health', `${hp0} → ${Math.round(hp1)}`]], bar: [from, hp1 / K.maxHp], seal: false });
    face({ face: 'shut' }); await wait(1.5); K.pose = 'breadChew'; face({ face: 'set' }); await wait(1.1);
  } finally {
    K.hp = hp1; ui.tally(null); G.mode = 'cine';
    // he is left sitting there until the next day takes him up
    G.rise = () => { G.rise = null; for (const k of ['a', 'b', 'fl']) M[k].removeFromParent(); mend(K); cue(K, null); K.pose = null; K.anim.altRate = 0; K.anim.force = true; for (const o of theirs) o.removeFromParent(); for (const f of sat) { mend(f); f.sit = false; f.sitAs = f.sits0; f.anim.altRate = 0; cue(f, null); f.anim.force = true; } };
  }
}
// a memory comes back: in on his face, the colour going to the colour of before, then the slips
async function remembers(opts) {
  const K = G.kael, g0 = ui.gradeName;
  G.mode = 'intro'; ui.grade('before'); Audio.play('remember');
  { const a = closeUp(K, 2.3, 0.75, 0.06), b = closeUp(K, 1.15, 0.3, 0.02); if (!G.world.inside) clearOf([[a[0][0], a[0][2]], [b[0][0], b[0][2]]], [K.pos.x, K.pos.z], K); G.cam.cut(a, b, 4.5); }   /* nobody of his own in front of his face */
  await wait(1.4);
  // while he is over a slip, what it is of is there behind it, faintly (OURS)
  const m = await choose('A MEMORY COMES BACK', 'Carry one into the days that are left.', opts, (i) => { ui.forget(); const p = CARRIED[opts[i]?.id]; if (p) ui.glimpse(p, 90, 8, 'lit'); });
  ui.grade(g0);
  return m;
}
// who is there already, as many as the slip says: a patrol strung out, a file in its rows, or the one who has been taught with the rest behind him; and
// Kael, and his own if they are with him, on this side of it (OURS). The front of them are who they are, in what they carry; the rows behind
// are the light figures of the ranks: two dozen for a few calls
function waiting(room, A) {
  const K = G.kael, P = K.pos.clone(), H = (x, z) => G.world.height(x, z), n = room.roster.length, dx = Math.sin(K.facing), dz = Math.cos(K.facing), l = Math.hypot(A.c[0] - K.pos.x, A.c[1] - K.pos.z), sx = dz, sz = -dx;
  const at = (b, s) => [P.x + dx * b + sx * s, P.z + dz * b + sz * s], free = (x, z) => !G.world.blockers.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + 0.45), out = [], far = l + 4.2, yaw = Math.atan2(-dx, -dz);
  // a place to stand, as near to that far out as the walls leave room for
  const place = (b, w, k) => { for (let d = 0; d <= 3; d += 0.3) { const p = at(b, -k * (w - d)); if (free(...p)) return [p, d]; } return [null, 3]; };
  // from behind him and to the side, him at the edge of the picture and them across the top of it, clear of the slips
  const ky = H(P.x, P.z), cam = (k, b, s, h) => { const [x, z] = at(-b, s * k); return [x, Math.max(ky + h, H(x, z) + 1.9), z]; };
  // how open it is from there to him and to them: walls, trunks, bushes, and the leaves of a tree the lens would be in
  const open = (k, b, s) => { const p = cam(k, b, s, 2.9), c = [p[0], p[2]], t = [A.c[0], A.c[1]], u = at(0.2, -1.35 * k), e1 = at(far - 1, 2.4), e2 = at(far - 1, -2.4); let m = 2; const see = (q, r) => { m = Math.min(m, offLine(q[0], q[1], c, t) - r, offLine(q[0], q[1], c, u) - r, offLine(q[0], q[1], c, e1) - r + 0.2, offLine(q[0], q[1], c, e2) - r + 0.2); };   /* (and to either end of their line) */
    for (const q of G.world.blockers) if (!q[3]) see(q, q[2]); for (const q of G.world.bushes) see(q, q[2]); for (const q of G.world.trees) m = Math.min(m, Math.hypot(q[0] - c[0], q[1] - c[1]) - q[2] * 7);
    for (const [b, w] of [[0.2, 1.35], [2.0, 1.0], [3.7, 3.0], [5.2, 1.5]].slice(0, room.allies ? 4 : 1)) m -= place(b, w, k)[1] * 0.25; return m; };   /* and somewhere for him and his to stand */
  let shot = null, most = -99; for (const [b, s] of [[6.6, 3.2], [5.6, 2.8], [6.2, 2.2], [4.6, 2.4], [5.2, 1.6]]) for (const k of [1, -1]) { const m = open(k, b, s); if (m > most + 0.25) { most = m; shot = [k, b, s]; } }
  const side = shot[0]; { const [x, z] = place(0.2, 1.35, side)[0] || at(0.2, 0); K.pos.set(x, 0, z); K.place(); K.anim.replant(); K.anim.cape?.teleport(); }   /* clear of the slips */
  // the full bodies, stood there: nobody thinks and nobody is hit until the day has begun
  const real = (f, o, x, z, yaw, L, kind) => { if (kind) f.kind = kind; dress(f, o); fresh(f); freshWear(f); f.c.root.visible = true; f.pos.set(x, 0, z); f.facing = yaw; f.place(); f.anim.replant(); f.anim.cape?.teleport(); L.push(f); };
  const kinds = [...room.roster]; if (room.type === 'blade' && kinds.includes('d')) { kinds.splice(kinds.indexOf('d'), 1); kinds.unshift('d'); }
  buildRanks(); if (RANKS) {
    const wide = room.type === 'battle' ? 7 : 4, gap = room.type === 'battle' ? 1.15 : 1.75;
    for (let i = 0, k = 0; k < n && i < n * 3; i++) {
      const lead = room.type === 'blade' && !k, r = Math.floor(i / wide), c = i % wide, h = Math.sin(i * 12.9 + room.day * 7.1) * 43758.5, j = h - Math.floor(h), loose = room.type === 'battle' ? 0.2 : 0.95;
      const [x, z] = lead ? at(far - 2.0, 0) : at(far + r * (gap + 0.1) + (j - 0.5) * loose, (c - (wide - 1) / 2) * gap + (r % 2) * gap * 0.4 + (((j * 7) % 1) - 0.5) * loose); if (!lead && !free(x, z)) continue; k++;
      if (G.pool[k - 1] && FOES[kinds[k - 1]]) { real(G.pool[k - 1], FOES[kinds[k - 1]], x, z, yaw + (j - 0.5) * 0.3, G.foes, kinds[k - 1]); continue; }
      out.push({ ...rankOf('t', k), x, z, yaw: yaw + (j - 0.5) * 0.3 }); }
    for (let i = 0; i < (room.allies || 0); i++) { const [q] = place(...[[2.0, 1.0], [3.7, 3.0], [5.2, 1.5]][i % 3], side); if (!q) continue; const [x, z] = q; if (G.vpool[i]) real(G.vpool[i], allyOf(i, Math.min(room.allies, G.vpool.length), room.day || 0), x, z, K.facing, G.allies); else out.push({ ...rankOf('v', i + 2), x, z, yaw: K.facing }); }
    for (const q of [...CROWD.v, ...CROWD.t]) q.c.root.visible = false; RANKS.set(out, G.t);
    atTheirEase(room, [sx, sz], free);
  }
  const k = side; let [lx, lz] = at(far, 1.1 * k);
  {   /* turned as far his way as it takes to have the whole of him in it */
    const p = cam(k, shot[1] - 0.7, shot[2], 2.9), aK = Math.atan2(K.pos.x - p[0], K.pos.z - p[2]), aF = Math.atan2(lx - p[0], lz - p[2]), d = Math.atan2(Math.sin(aK - aF), Math.cos(aK - aF)), L = Math.hypot(lx - p[0], lz - p[2]);
    if (Math.abs(d) > 0.44) { const a = aK - Math.sign(d) * 0.44; lx = p[0] + Math.sin(a) * L; lz = p[2] + Math.cos(a) * L; } }
  if (G.unlook) {   /* they are where the thing is, not where a line would stand: back until both ends of it are in, and between the two */
    const turn = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), ends = (b) => { const p = cam(k, b, shot[2], 2.9), to = (q) => Math.atan2(q.x - p[0], q.z - p[2]), aK = to(K.pos), D = G.foes.slice(0, 3).map(f => turn(to(f.pos), aK)); return [p, aK, Math.min(0, ...D), Math.max(0, ...D)]; };
    const b0 = shot[1], was = open(k, b0, shot[2]); let e = ends(b0 - 0.7); for (let b = 0.7; e[3] - e[2] > 0.92 && b < 3; b += 0.7) { const n = ends(b0 - 0.7 + b); if (n[3] - n[2] >= e[3] - e[2] || open(k, b0 + b, shot[2]) < Math.min(was, 0) - 0.3) break; shot[1] = b0 + b; e = n; }
    const [p, aK, lo, hi] = e, now = turn(Math.atan2(lx - p[0], lz - p[2]), aK), a = aK + Math.max(hi - 0.47, Math.min(lo + 0.47, now)), L = Math.hypot(lx - p[0], lz - p[2]), mid = hi - 0.47 > lo + 0.47 ? aK + (lo + hi) / 2 : a; lx = p[0] + Math.sin(mid) * L; lz = p[2] + Math.cos(mid) * L; }
  const look = [lx, H(...at(far, 1.1 * k)) - 1.1, lz];
  const [, b, s] = shot; for (const e of [0, 0.7]) { const p = cam(k, b - e, s, 0); for (const u of [0.9, 2.1]) { const l2 = Math.hypot(lx - p[0], lz - p[2]); tread(p[0] + (lx - p[0]) / l2 * u, p[2] + (lz - p[2]) / l2 * u, 1.1, 1, 0.2); } }   /* no grass up against the glass */
  G.cam.cut([cam(k, b, s, 2.9), look], [cam(k, b - 0.7, s, 2.6), look], 10);
}
// Nobody in the picture behind the slips knows he is being looked at (OURS: staging, no words). A patrol, or a blade and his file, is at whatever that ground has them
// at (AT_IT); a line stands easy with somebody walking up and down in front of it; and Kael and his own only look. He has the blade down: it has not happened yet
function atTheirEase(room, s, free) {
  const K = G.kael, big = room.type === 'battle', all = G.foes; G.ease = true; K.pose = null; K.anim.altRate = 0; const eyes = all.length ? [all[0], all[Math.min(all.length - 1, 2)]] : [];
  if (eyes.length) cue(K, { face: 'mask', look: () => head(eyes[Math.floor(G.t / 3.4) % 2]) });
  G.allies.forEach((f, i) => { f.atEase = true; f.pose = f.after === 'spent' ? 'ease' : f.after || null; /* (nobody is out of breath yet) */ settled(f); cue(f, { look: i % 2 ? () => head(K) : eyes.length ? () => head(eyes[0]) : null }); });
  let found = null; if (!big && !AT_IT[room.arena]?.file && all.length > 1) { G.foes = all.slice(0, 3); try { found = foundAt(room); } finally { G.foes = all; } if (found) G.unlook = found.back; }
  const rest = found ? all.slice(3) : all, OWN = { l: 'leanPole', d: 'easy' }, HOW = [null, 'lowered', 'ease', null, 'slump', 'ease'];
  rest.forEach((f, i) => { f.atEase = true; f.guarding = false; const n = rest[i + 1] || rest[i - 1], q = Math.floor(i / 2) % 2 ? null : n; f.pose = OWN[f.kind] ?? HOW[(i * 5 + room.day) % 6]; if (!big && q) f.facing += Math.sign(Math.atan2(Math.sin(Math.atan2(q.pos.x - f.pos.x, q.pos.z - f.pos.z) - f.facing), Math.cos(Math.atan2(q.pos.x - f.pos.x, q.pos.z - f.pos.z) - f.facing))) * 0.7;
    f.place(); settled(f); f.anim.replant(); f.anim.cape?.teleport(); cue(f, { look: q ? () => head(q) : null }); });
  if (!big || rest.length < 4) return;
  // up and down in front of them
  const f = rest[0], yaw = f.facing, dx = Math.sin(yaw), dz = Math.cos(yaw), X = f.pos.x + dx * 1.5, Z = f.pos.z + dz * 1.5, ok = (u) => free(X + s[0] * u, Z + s[1] * u) && firm(X + s[0] * u, Z + s[1] * u, 0.3); let a = 0, b = 0; while (a > -3 && ok(a - 0.4)) a -= 0.4; while (b < 6 && ok(b + 0.4)) b += 0.4; if (b - a < 2.4) return;
  { const m = rest.map(q => (q.pos.x - X) * s[0] + (q.pos.z - Z) * s[1]); a = Math.max(a, Math.min(...m)); b = Math.min(b, Math.max(...m)); } if (b - a < 2.4) return;
  f.pos.set(X, 0, Z); f.pose = null; f.place(); settled(f); f.anim.replant(); f.anim.cape?.teleport(); cue(f, { look: null }); let way = Math.abs(b) > Math.abs(a) ? 1 : -1, hold = G.t + 0.8;
  const step = () => { if (G.preview !== room) { if (G.drive === step) G.drive = null; f.move.set(0, 0); f.atEase = false; return; }
    const u = (f.pos.x - X) * s[0] + (f.pos.z - Z) * s[1]; if (G.t < hold) { f.move.set(0, 0); return; } if (way > 0 ? u >= b : u <= a) { way = -way; hold = G.t + 1.1; f.move.set(0, 0); f.anim.force = true; return; } strollers([f], [s[0] * way, s[1] * way], 0.85); };
  G.drive = step;
}
// two doors: each one shown as it would be, the ground and the hour, while it is looked at
function preview(room) {
  if (!room || G.preview === room) return; G.preview = room;
  const A = ARENAS[room.arena], K = G.kael;
  clearFoes(); hideVant(); G.world.setInterior(false); G.world.campFire(null); courtShow(false);
  setHour(room.time);
  G.world.storm(room.time === 'rain' || room.time === 'thunder', room.time === 'thunder', room.time === 'dusk' && room.day % 3 !== 1);
  K.state = 'idle'; K.action = null; K.vel.set(0, 0, 0); K.move.set(0, 0); K.kneel = false; K.sit = false; K.boots = false;
  K.pos.set(A.c[0] + A.at[0], 0, A.c[1] + A.at[1]); K.facing = Math.atan2(A.c[0] - K.pos.x, A.c[1] - K.pos.z); K.place(); K.anim.replant(); K.anim.cape?.teleport();
  G.world.arena = A.r ? { x: A.c[0], z: A.c[1], r: A.r, rx: A.rx, rz: A.rz } : null;   /* or the last place he was still holds him, out of the picture */
  waiting(room, A);
  if (room.time === 'thunder') setTimeout(() => { if (G.preview === room) G.world.lightning({ near: false }); }, 700);
}
// Sparring, not for the record: the sealed room, Dorian, and the forms one at a time, as often as wanted.
async function spar() {
  await toValley('THE FORMS', 'Not for the record');
  if (G.poolReady) await G.poolReady;
  const K = G.kael, D = G.dorian, A = ARENAS.pairing;
  G.run = null; G.mods = newMods(); G.room = { kind: 'pairing', spar: true, done: false, roster: [], spawned: 0, felled0: 0 };
  clearFoes(); hideVant(); K.maxHp = 100; K.gdMax = 3; K.maxPoise = 45; fresh(K); freshWear(K); K.fury = 0;
  G.world.setInterior(true); setHour('night'); G.world.arena = { x: A.c[0], z: A.c[1], r: A.r };
  G.cam.yaw = A.cam; G.cam.zoom = 1; G.cam.release();
  sparSet();
  ui.strip(null); showCarried();
  ui.foe('Sparring · not for the record', 'Dorian Aldane', 'Guard'); ui.place('The forms', 'The sealed room');
  ui.setVeil(false); ui.card('THE FORMS', 'Not for the record', 1.8);
  await wait(1.6);
  G.tut = { i: -1 }; nextLesson();
  startFight();
}
function sparSet() {
  const K = G.kael, D = G.dorian, [cx, cz] = ARENAS.pairing.c;
  K.state = 'idle'; K.action = null; K.vel.set(0, 0, 0); K.pos.set(cx - 2.1, 0, cz + 0.4); K.facing = Math.PI / 2; K.place(); K.anim.replant(); K.anim.cape?.teleport();
  fresh(D); freshWear(D); D.hp = D.maxHp = 150; D.dmgScale = 0.55; D.c.root.visible = true; D.pos.set(cx + 2.1, 0, cz + 0.4); D.facing = -Math.PI / 2; D.place(); D.anim.replant(); D.state = 'idle';
  G.foes = [D]; G.allies = []; G.ais = [G.dai]; D.ai = G.dai; G.dai.taunted = 0; G.dai.ease = 0.6; G.dai.teach = null; G.enc = 'room';
}

// ------------------------------------------------------------------------------ night one: the Pairing
async function pairingRoom(day, A, first) {
  const K = G.kael, D = G.dorian, run = G.run;
  G.enc = 'room'; const R = G.room; R.done = false; R.felled0 = run.felled; R.spawned = 0; R.roster = [];
  const [cx, cz] = A.c;
  K.pos.set(cx - 2.1, 0, cz + 0.4); K.facing = Math.PI / 2; K.place(); K.anim.replant(); K.anim.cape?.teleport();
  fresh(D); freshWear(D); D.hp = D.maxHp = 150; D.dmgScale = 0.55; D.c.root.visible = true; D.pos.set(cx + 2.1, 0, cz + 0.4); D.facing = -Math.PI / 2; D.place(); D.anim.replant();
  G.foes = [D]; G.allies = []; G.ais = [G.dai]; D.ai = G.dai; G.dai.taunted = 0; G.dai.ease = 0.6; G.dai.teach = null;
  ui.foe('The Pairing · unsorted', 'Dorian Aldane', 'Guard'); ui.place('Night one', 'The sealed room');
  G.mode = 'intro'; D.state = 'cine';
  // (OURS) he holds the blade low and does not raise it until he has to; the two of them on each other's face, and up
  // at the gallery when the voice comes down from it
  const gal = new THREE.Vector3(cx, 3.1, cz - 6.2);
  D.pose = 'shrink'; cue(D, { face: 'worry' }); K.pose = 'low'; cue(K, { look: () => D.headPos() });   /* neither of them has raised a blade yet */
  // from the end of the rail first: a row of them leaned out over it, and what they are looking at. Then from the floor, with all of
  // them over it, on what is being said of who gets sealed in (OURS: every angle here)
  G.cam.cut([[cx - 5.75, 4.5, cz - 1.5], [cx + 0.9, 2.5, cz - 2.1]], [[cx - 5.5, 4.35, cz - 1.75], [cx + 0.7, 2.6, cz - 2.2]], 4.6);
  await wait(0.25);
  ui.setVeil(false); ui.card('NIGHT ONE', 'The Pairing', 2.6, ui.cal(1, true), first ? 'strip' : '');
  await wait(2.6);
  { const t = PAIRING.intro[0], on = onWord(t, 'THEY SEAL'); ui.caption(t, readT(t) + 0.2); await hold(readT(t), [Math.max(0.2, on - 0.15), () => G.cam.cut([[cx, 1.75, cz + 6.7], [cx, 1.95, cz - 2]], [[cx, 1.6, cz + 5.7], [cx, 1.98, cz - 2]], readT(t) - on + 0.6)]); }
  G.cam.cut(under(D, 1.9, 1.5, -0.5, 0.2), under(D, 1.35, 1.06, -0.4, 0.12), 5.4);   /* from a little below, so that the end of the gallery is over his shoulder */
  // he knows him: he tries a smile across the room at the man he gave half his bread to, and it does not hold
  { const t = PAIRING.intro[1]; ui.caption(t, readT(t) + 0.2); await hold(readT(t), [onWord(t, 'HE SHARED') + 0.2, () => cue(D, { face: 'warm' })],
      // the half of it he gave away: torn, on a lift ticket, inside the door they were sealed in by
      [onWord(t, 'HIS BREAD') - 0.1, () => G.cam.cut([[cx + 0.75, 0.62, cz + 4.75], [cx + 1.6, 0.12, cz + 6.2]], [[cx + 1.05, 0.42, cz + 5.2], [cx + 1.62, 0.1, cz + 6.18]], 2.6)],
      [onWord(t, 'HE IS THE') - 0.05, () => { cue(D, { face: 'worry' }); G.cam.cut(under(D, 1.2, 0.95, -0.36, 0.1), under(D, 1.05, 0.83, -0.32, 0.08), 2.6); }], [onWord(t, 'YOUNGEST') + 0.5, () => cue(D, { face: 'plead' })]); }
  // the gallery, seen from between the two of them
  G.cam.cut([[cx, 1.5, cz + 1.7], [cx, 3.35, cz - 6.2]], [[cx, 1.7, cz + 0.6], [cx, 3.5, cz - 6.2]], 3.6);
  setTimeout(() => { cue(D, { look: gal, face: 'fear' }); cue(K, { look: gal }); }, 500);
  { const t = PAIRING.intro[2], on = onWord(t, 'ONE OF YOU'); ui.caption(t, readT(t) + 0.2); await hold(readT(t), [Math.max(0.6, on - 0.1), () => G.cam.cut([[cx - 0.75, 3.55, cz - 3.3], [cx + 0.05, 3.95, cz - 6.3]], [[cx - 0.5, 3.6, cz - 3.9], [cx + 0.03, 3.98, cz - 6.3]], readT(t) - on + 0.4)]); }   /* and close on the one with the book, who does not look up from it to say so */
  // Dorian's face when it has sunk in; then Kael's, and the blade coming up on the word
  cue(K, { look: () => D.headPos() }); cue(D, { look: () => K.headPos(), face: 'plead' }); ui.clearCaption();
  G.cam.cut(under(D, 1.1, 0.86, -0.34, 0.09), under(D, 1.0, 0.78, -0.31, 0.08), 1.2); await wait(1.1);
  G.cam.cut(under(K, 1.8, -1.46, -0.5, 0.2), under(K, 1.25, -1.0, -0.4, 0.12), 2.8);
  ui.flash(); G.cam.shake(0.2); { const t = PAIRING.intro[3]; ui.caption(t, readT(t) + 0.2); await hold(readT(t), [onWord(t, 'UP HERE'), () => { K.pose = null; }]); }
  D.state = 'idle'; D.pose = K.pose = null; G.cue.clear();
  if (!G.ledger.seen.taught || Q.get('teach')) { G.tut = { i: -1, t: 0, n: 0, x0: K.pos.clone() }; nextLesson(); }
  K.fury = Math.max(K.fury, 10);   // canon: the Pairing opens with a tenth of the reserve
  startFight();
}
function nextLesson() {
  const T = G.tut; T.i++; T.t = 0; T.n = 0; T.did = null; T.x0 = G.kael.pos.clone();
  const L = LESSONS[T.i];
  if (!L) { G.tut = null; return; }
  G.dai.teach = L.ai; G.dai.cool = 1.2;
  if (L.id === 'breach') G.kael.fury = Math.max(G.kael.fury, 52);
  const key = L.a ? L.a.map(a => ui.btn(a, input.mode)).join(' ') : '';
  ui.lesson(L.t, key, L.s, T.i, LESSONS.length);
  if (L.id === 'fight') { G.ledger.seen.taught = 1; saveLedger(G.ledger); setTimeout(() => { ui.lesson(null); }, 4200); G.tut = null; G.dai.teach = null; }
}
// what each lesson waits for
function lessonNote(r) {
  const T = G.tut, L = LESSONS[T.i], K = G.kael; if (!L) return;
  if (L.id === 'parry' && r.res === 'parry' && r.D === K) T.n++;
  if (L.id === 'break' && r.A === K && (r.res === 'break' || (r.clip.guardBreak && r.res !== 'evade' && r.res !== 'parry'))) T.n++;
  if (L.id === 'breach' && r.A === K && r.clip === K.anim.moves.breach) T.n++;
}
function tutorTick() {
  const T = G.tut; if (!T || G.mode !== 'fight') return;
  const L = LESSONS[T.i], K = G.kael, a = K.state === 'action' ? K.action : null; T.t += 1 / 60;
  let done = false;
  if (L.id === 'move') done = K.pos.distanceTo(T.x0) > 2.2;
  else if (L.id === 'cut') { if (a?.name === 'chain3') done = true; }
  else if (L.id === 'dash') { if (a?.clip.dash || T.did === 'dodge' || T.did === 'dashcut') T.n = 1; done = T.n >= 1 && !a?.clip.dash; }
  else if (L.id === 'parry') {
    // his blade, read for the player: the card flares in the beat to press
    const D = G.dorian, da = D.state === 'action' ? D.action : null, h = da?.clip.hit;
    const left = h ? (h[0] - da.t) / (da.speed || 1) : -1;
    ui.lessonCue(!T.ok && h && left > -0.02 && left < 0.38);
    done = T.n >= 1;
  }
  else if (L.id === 'break') done = T.n >= 1;
  else if (L.id === 'breach') { if (a?.name === 'breach' || T.did === 'breach') T.n = 1; done = T.n >= 1 && a?.name !== 'breach'; }
  if (done && !T.ok) { T.ok = G.t; ui.lessonDone(); }
  if (T.ok && G.t - T.ok > 0.9) { T.ok = 0; nextLesson(); }
}
// a face from below, set low in the picture, so that whatever is over his shoulder and above him is in it too
const under = (F, d, side, h, up) => { const [a, b] = closeUp(F, d, side, h); b[1] += up; return [a, b]; };
// the face of a man on his back: from over his chest, a little to the side (x, z) is on; the other side if Kael is standing there
function faceOnFloor(F, x, z, d) {
  const hp = head(F), v = new THREE.Vector3(hp.x - F.pos.x, 0, hp.z - F.pos.z), K = G.kael.pos;
  if (v.lengthSq() < 0.01) v.set(Math.sin(F.facing), 0, Math.cos(F.facing)); v.normalize();
  const sd = new THREE.Vector3(v.z, 0, -v.x); if (sd.x * (x - hp.x) + sd.z * (z - hp.z) < 0) sd.negate();
  const c = hp.clone().addScaledVector(sd, 0.85).addScaledVector(v, -0.5); if (Math.hypot(c.x - K.x, c.z - K.z) < 1.0) sd.negate();
  const at = (a, h, f) => [hp.clone().addScaledVector(sd, a).addScaledVector(v, f).setY(hp.y + h).toArray(), hp.clone().addScaledVector(v, -0.1).toArray()];
  G.cam.cut(at(1.05, 1.4, -0.6), at(0.55, 0.85, -0.38), d);
}
async function pairingOut() {
  const K = G.kael, D = G.dorian, run = G.run;
  if (G.room.spar) {
    G.mode = 'cine'; K.move.set(0, 0); ui.card(PAIRING.win, 'Again, or back to the desk from the pause sheet.', 2.0); await wait(2.2);
    ui.setVeil(true); await wait(0.6); sparSet(); G.room.done = false; ui.setVeil(false); startFight(); return;
  }
  G.mode = 'cine'; K.move.set(0, 0); input.showTouch(false); ui.lesson(null); G.tut = null; const [cx, cz] = ARENAS.pairing.c, CH = G.world.chamber;
  await hush(); await wait(1.0);
  ui.hud(false);
  // the count, over the two of them from where it is kept; and only when it has gone, his face
  { const mx = (D.pos.x + K.pos.x) / 2, mz = (D.pos.z + K.pos.z) / 2, s = mx > cx ? -1 : 1; G.cam.cut([[cx + s * 5.75, 4.6, cz - 1.5], [mx, 0.9, mz]], [[cx + s * 5.45, 4.4, cz - 1.7], [mx, 0.75, mz]], 3.4); }
  ui.card(PAIRING.win, null, 2.0);
  await wait(2.5); ui.hideCard();
  D.pose = null; faceOnFloor(D, ...ARENAS.pairing.c, 5);
  // (OURS) he says it from the floor, to the man standing over him; Kael's blade goes down, and his eyes stay on him
  K.pose = 'low'; cue(K, { look: () => D.headPos() }); cue(D, { face: 'plead', look: () => K.headPos() });
  // his half of the line on his face; then, from the floor, Kael's, when he hears what was said
  { const t = PAIRING.outro[0], said = onWord(t, 'I HAD NOT'); ui.caption(t, readT(t) + 0.8);
    await hold(readT(t) + 0.6, [onWord(t, 'I HOPE'), () => tauntBy(D, said - onWord(t, 'I HOPE') - 0.15)], [said - 0.1, () => cue(D, { face: 'shut' })],
      [said + 0.15, () => { K.facing = Math.atan2(D.pos.x - K.pos.x, D.pos.z - K.pos.z); K.place(); K.anim.replant(); K.anim.cape?.teleport(); G.cam.cut(closeUp(K, 1.9, 0.45, -0.5), closeUp(K, 1.45, 0.3, -0.34), 3.4); }]); }
  G.talker = null; K.pose = null; cue(D, null);
  ui.setVeil(true); await wait(0.7);
  // (OURS: the staging) the other door stands open on nothing. Two of them have come down for him with a litter, and it goes by Kael
  // near enough to touch: from the floor, with the hand that broke the bread hanging out of it; then his face, going away under the
  // gallery; then the words, and Kael's back while it goes in at the door; and on "nobody says" the door goes to
  { G.foes = []; G.ais = []; D.trail.on = false; D.state = 'cine'; G.ease = true;
    const Ps = posesFor(D.c), rig = D.anim.rig, was = [rig.flat, rig.ground, D.anim.override], bl = D.c.sockets.blade?.group;
    D.anim.stop(0); D.anim.look = null; D.c.root.position.set(0, 0, 0); D.c.root.rotation.set(0, 0, 0); rig.flat = true; rig.ground = () => 0;
    D.anim.override = { ...Ps.rest, hips: [0, Ps.rest.hips[1], -0.1], neck: [4, -12, -4], head: [6, -26, -8], R: { p: [-0.43, -0.2, -0.3], aim: [-0.12, -0.35, -0.93], up: [1, 0, 0], pole: [-1, 0.2, 0.1] }, gripR: 0.28, fR: { p: [-0.1, 0.1, 0.8], yaw: -14, pitch: -64, knee: [-0.1, 1, 0.3] }, fL: { p: [0.12, 0.1, 0.79], yaw: 16, pitch: -62, knee: [0.1, 1, 0.3] } };   /* laid out straight, but for the one arm, and his head has gone over to that side */
    D.anim.force = true; D.anim.replant?.(); for (let i = 0; i < 4; i++) D.anim.update(1 / 60); D.c.expr?.update(1, 'shut'); if (bl) bl.visible = false;
    const t = PAIRING.outro[1], shut = onWord(t, 'NOBODY'), L = Math.max(readT(t), shut + 2.4), A = 3.2, B = 3.0, from = 1.8, t0 = G.t, end = A + B + shut, v = 0.86, by = (d) => CH.along(from + v * d);   /* A, B: the two shots before he says it */
    K.pos.set(cx - 0.95, 0, cz - 0.5); K.facing = Math.PI / 2 - 0.1; K.place(); K.anim.replant(); K.anim.cape?.teleport(); K.pose = 'low';
    CH.carry({ t0, from, v, shut: t0 + end + 0.1, body: D.c.root, lift: -0.075, off: 0, men: G.bearers }); D.c.root.visible = true;
    const him = new THREE.Vector3(); cue(K, { look: () => (D.c.root.visible ? D.c.root.getWorldPosition(him).setY(1.1) : him.set(cx, 1.5, cz - 6.8)) });
    cue(D, { face: 'shut' });
    // a place beside the litter: s to its right (where the arm hangs; Kael is on the other side of it), up, and f ahead of its middle
    const off = (o, s, y, f) => [o.x - Math.cos(o.ry) * s + Math.sin(o.ry) * f, y, o.z + Math.sin(o.ry) * s + Math.cos(o.ry) * f];
    { const o = by(A * 0.6); G.cam.cut([off(o, 2.5, 0.8, 0.5), off(o, 0, 1.05, -0.35)], [off(o, 2.1, 0.95, 0.45), off(o, 0, 1.1, 0.1)], A + 0.1); }
    ui.setVeil(false); Audio.quiet(0.55, 0.8); await wait(A);
    { const a = by(A), b = by(A + B); G.cam.cut([off(a, 0.95, 1.5, -0.1), off(a, 0.0, 0.92, -0.5)], [off(b, 0.8, 1.42, -0.2), off(b, 0.0, 0.92, -0.52)], B + 0.05); }
    await wait(B); CH.carry({ t0: G.t, from: 12.15 - 1.0 * shut, v: 1.0, shut: G.t + shut + 0.1, body: D.c.root, lift: -0.075, off: 0, men: G.bearers });   /* a little further on: nobody misses three steps between two shots */
    K.facing = Math.PI - 0.1; K.place(); K.anim.replant(); K.anim.cape?.teleport();
    G.cam.cut([[cx + 3.3, 2.7, cz - 1.5], [cx - 0.35, 0.95, cz - 4.9]], [[cx + 2.7, 2.55, cz - 2.2], [cx - 0.2, 1.05, cz - 6.0]], shut + 0.35);   /* from above and to the side, or the man at the back is all there is of it */
    ui.caption(t, L + 0.2);
    // the door; and then the ones who could say
    await hold(L + 1.5, [shut - 0.05, () => G.cam.cut([[cx - 0.25, 1.3, cz - 2.0], [cx, 1.75, cz - 7]], [[cx - 0.15, 1.35, cz - 2.7], [cx, 1.8, cz - 7]], 2.2)], [shut + 0.8, () => { Audio.play('shut', 0.8); G.cam.shake(0.05); }],
      [shut + 1.75, () => G.cam.cut([[cx + 0.9, 3.5, cz - 3.0], [cx - 0.05, 3.85, cz - 6.3]], [[cx + 0.7, 3.55, cz - 3.4], [cx - 0.03, 3.9, cz - 6.3]], L + 1.5 - shut - 1.6)]);
    CH.carry(null); D.c.root.visible = false; [rig.flat, rig.ground, D.anim.override] = was; if (bl) bl.visible = true; K.pose = null; Audio.quiet(1, 1.2); }
  G.cam.cut(closeUp(K, 2.2, 0.72, -0.32), closeUp(K, 1.4, 0.44, -0.2), 4.4); K.pose = 'washer';   /* from below his eyeline, so the gallery stands behind him, not the dark */
  { const fw = new THREE.Vector3(Math.sin(K.facing), 0, Math.cos(K.facing)); cue(K, { look: K.pos.clone().addScaledVector(fw, 2.6).setY(0.85) }); }   /* and then at nothing, at the floor */
  { const t = PAIRING.outro[2]; ui.caption(t, readT(t) + 0.6); await hold(readT(t) + 0.6, [0.05, () => ui.plate('seren')], [Math.max(1.3, onWord(t, 'THAT WAS') - 0.5), () => ui.plate(null)], [onWord(t, 'THAT WAS') + 0.8, () => { K.pose = null; const fw = K.forward(); cue(K, { look: K.pos.clone().addScaledVector(fw, 6).setY(1.6) }); }]); }   /* the hand comes off her washer, his head comes up, and the face he wears here goes on */
  ui.clearCaption(); G.cue.clear();
  const opts = offer(run, G.ledger);
  if (opts.length) carry(await choose('A MEMORY COMES BACK', 'Carry one into the Assay.', opts));
  await enterRoom(run.i + 1);
}
// ------------------------------------------------------------------------------ day three, walked
// House Violet by daylight (canon, the camp mission and the daytime walk). Why they follow him is not the
// Pairing; it is a fire. He walks the camp, takes the wood off Thorne, makes the pump draw, and lights it.
// Every line here is quoted from the story; the order of the day and who stands where are ours.
const sayL = (who, text) => [who, text], narrL = (text) => [null, text];
const VEY = [narrL('Two cadets in teal, come up from the river to read our bar. Nobody stops them. A board is there to be read.'), sayL('Vey', 'Eleventh.'), sayL('Vey', 'One had heard twelfth. One is almost disappointed.'), narrL('They have the same face and the same way of standing, a hand apart. They do not look at me. They look at where I would have to put my feet to reach them both.')];
const DAY3_WHERE = 'Day three · House Violet';
const CAMP_FOLK = [
  { id: 'petra', name: 'Petra Lune', body: 'petra', at: [1.5, 10.7], face: [3.3, 9.6], lines: [
    [sayL('Petra', 'Forty on the roll. One keeps the column because nobody else will, and because sooner or later somebody will ask.'), narrL('At the foot of her slate, apart from the forty, one more name with a box drawn round it. Aldane, D. She has not written what became of him. Nobody has told her. Nobody has told me, and I was in the room.')],
    [sayL('Petra', 'Sorrel. You are the one who walked out of the Pairing with bread in your pack. Aldane\'s bread.'), sayL('Kael', 'One has not eaten it.'), sayL('Petra', 'No. Nobody could. ...There are forty in this House and a valley full of deer, and not one has ever lit a fire. At home one rings.'), sayL('Petra', 'The Assayers will not come down. They hover up there on their boots and write. A House that cannot feed itself is a result, to them. They note it and price it.'), narrL('Forty heirs of the people who ration my tier\'s air, and they are three days from starving beside a river. I ought to enjoy it more than I do.')],
    [sayL('Petra', 'One is watching you do it. One is not too proud to watch.')]] },
  { id: 'oswin', name: 'Oswin Hale', body: 'oswin', at: [-0.8, 9.6], face: [0.6, 8.6], lines: [
    [sayL('Oswin', 'Father finished ninth at his Assay. He has been ninth for thirty years. One is not to finish ninth. That was the whole of the advice.'), narrL('He is trying to split wet wood with a practice blade. They are issued blunt, four for forty, on purpose. He has not worked out yet that it is on purpose.')],
    [sayL('Oswin', 'You know what this is for? The Assay. My father told me the night before the lift.'), sayL('Oswin', 'Twelve Houses send their heirs the year they come of age. One wins. The winner is given a post on the Spire. The rest go home and are told for the rest of their time exactly where they finished.'), sayL('Kael', 'And the ones who do not walk out of the Pairing?'), sayL('Oswin', '...One does not ask. Their lines are closed. There is a word for it. Balanced.'), narrL('The same word. They use it on their own children. I had thought it was only ours.')],
    [sayL('Oswin', 'If you get that pump to draw, I shall carry the water myself. Do not tell my mother.')]] },
  { id: 'corin', name: 'Corin Ashby', body: 'corin', at: [-2.4, 10.9], face: [-0.8, 9.6], lines: [
    [sayL('Corin', 'One has counted the lamp oil. Twelve flasks, for forty, for a season. It is only arithmetic, Sorrel, but somebody ought to be doing it.'), narrL('He is right. He is also pleased to be right. I do not know yet which of those is going to matter.')]] },
  { id: 'cadv2', name: 'A cadet who has not slept', body: 'v0', at: [-0.4, 6.4], face: [-2.6, 4.0], lines: [
    [sayL('A cadet', 'They took the losers out by the other door. One watched for it to open again. It has not opened again.'), narrL('Nobody up here says where that door goes. They say a pairing "balanced". I have heard the word used that way before.')],
    [sayL('A cadet', 'One was told there would be servants. One was told a great many things. One was told the Assay is where a House learns what its heir is worth.'), sayL('A cadet', 'It is where the heir learns what the House is worth. Mine sent one cloak. It has the crest on it.'), narrL('She is wearing it. She has not taken it off in three days. It is very fine, and it is not warm.')]] },
  { id: 'thorne', name: 'Thorne', body: 'thorne', at: [7.9, 7.3], face: [3.3, 9.6], lines: [
    [sayL('Thorne', 'That is the captain\'s wood. One was elected captain on the lift. By acclaim.'), sayL('Thorne', 'One is keeping it dry until one has decided what it is for.')]], after: [sayL('Thorne', '...Where does one put the pickets, Sorrel.'), narrL('He asks it to the ground. It is the bravest thing he has done in three days.')] },
  { id: 'vey1', name: 'The Sisters Vey', body: 'ansa', at: [5.6, 8.9], face: [6.2, 7.6], lines: [VEY] },
  { id: 'vey2', name: 'The Sisters Vey', body: 'oria', at: [6.4, 8.7], face: [6.2, 7.6], lines: [VEY] },
];
// how each of them stands about and the face each rests in, when nobody is talking to them (OURS, read from their lines):
// Petra keeps the column and waits to be asked; Oswin is anxious to do it right; Corin is pleased to be right;
// Thorne guards the wood he has not decided what to do with; the cadet who has not slept has nothing left in the shoulders.
const FOLK_REST = { petra: ['mask', 'fold'], oswin: ['worry', null], corin: ['cool', 'fold'], thorne: ['stern', 'fold'], cadv2: [null, 'slump'], vey1: ['stern', 'fold'], vey2: ['stern', 'fold'] };   /* the same face and the same way of standing */
// ---- how each of them says a thing, and how they hear one (OURS: staging, each read from that person's own lines and from
// voice/cast-voices.md). say: the stances their lines go through; hear: [stance, face, eyes] while Kael answers or thinks;
// face: what they say a line with when nothing below says otherwise. `id@day` is the same person on that night.
const MANNER = {
  petra: { say: ['slateUp', 'slateTap'], hear: ['slate', 'mask', 'slate'], face: 'mask', look: 'level' },              // exact: the chalk makes the point; while he answers, she writes it down
  'petra@28': { say: ['slateHug', 'slateHug'], hear: ['slateHug', 'stern', 'level'], face: 'stern', look: 'level' },    // the slate shut against her: four people, and he is one
  'petra@49': { say: ['slateHug', 'slateHug'], hear: ['slateHug', 'mask', 'fire'], face: 'mask', look: 'level' },
  oswin: { say: ['openLow', 'wring'], hear: ['wring', 'worry', 'kael'], face: 'warm', look: 'kael' },                   // warm, both hands out; then he does not know where to put them
  'oswin@28': { say: ['favourSay', 'favour'], hear: ['favour', 'worry', 'kael'], face: 'worry', look: 'kael' },
  'oswin@31': { say: ['favour'], hear: ['favour', 'worry', 'kael'], face: 'worry', look: 'kael' },
  'oswin@49': { say: ['sitLegSay', 'sitLeg'], hear: ['sitLeg', 'worry', 'fire'], face: 'worry', look: 'kael' },
  corin: { say: ['tally', 'tally2'], hear: ['shrunk', 'worry', 'shift'], face: 'cool', look: 'shift' },                 // he counts it on his fingers, and cannot keep his eyes on you
  'corin@28': { say: ['slateLow'], hear: ['slateLow', 'cool', 'slate'], face: 'cool', look: 'slate', low: true },                  // "He does not look up from his slate."
  thorne: { say: ['lofty', 'loftyBar'], hear: ['lofty', 'haughty', 'past'], face: 'haughty', look: 'level' },           // he does not turn his head to be spoken to
  merrow: { say: ['fold', 'loungeSay'], hear: ['lounge', 'sly', 'level'], face: 'sly', look: 'level' },                 // no nod, no hurry
  cadv2: { say: ['hug'], hear: ['hug', 'worry', 'cairn'], face: 'worry', look: 'down' },
  cadv1: { say: ['ashamed', 'hug'], hear: ['ashamed', 'worry', 'shift'], face: 'worry', look: 'kael' },
  cadt1: { say: ['ashamed'], hear: ['ashamed', 'ashamed', 'down'], face: 'ashamed', look: 'shift' },                    // alone, and quiet about it
  kestrel: { say: ['musing', 'crane'], hear: ['musing', 'keen', 'hands'], face: 'keen', look: 'kael' },                 // she turns her head to whoever is speaking; nobody has cured her of it
  vey1: { say: ['fold'], hear: ['fold', 'stern', null], face: 'cool', look: null, low: true }, vey2: { say: ['fold'], hear: ['fold', 'stern', null], face: 'cool', look: null, low: true },
  lucan: { say: ['talk', 'fold'], hear: ['fold', 'mask', 'level'], face: 'mask', look: 'level' },
};
const PERCHED = { lofty: 'perchUp', loftyBar: 'perchBar', perch: 'perch', perchUp: 'perchUp', perchBar: 'perchBar', sitLeg: 'sitLeg', sitLegSay: 'sitLegSay' };   /* one sat down keeps his seat */
// the lines that want more than that, by their exact words: beats of [how far into the line, face, stance, eyes]. A beat
// leaves out what it does not change. On a line he only thinks, the beats are for the one he is talking to.
const ACT = {
  // Petra, day three
  'Forty on the roll. One keeps the column because nobody else will, and because sooner or later somebody will ask.': [[0, 'mask', 'slateTap', 'slate'], [0.28, 'dry', 'slateUp', 'level']],
  'At the foot of her slate, apart from the forty, one more name with a box drawn round it. Aldane, D. She has not written what became of him. Nobody has told her. Nobody has told me, and I was in the room.': [[0, 'mask', 'slateTap', 'slate'], [0.55, 'worry', 'slateUp', 'level']],
  'Sorrel. You are the one who walked out of the Pairing with bread in your pack. Aldane\'s bread.': [[0, 'stern', 'slateUp', 'level'], [0.72, 'stern', 'slateTap', 'slate']],
  'No. Nobody could. ...There are forty in this House and a valley full of deer, and not one has ever lit a fire. At home one rings.': [[0, 'grief', 'slateUp', 'level'], [0.24, 'stern', 'slateTap', 'level'], [0.82, 'dry', 'slateUp', 'down']],
  'The Assayers will not come down. They hover up there on their boots and write. A House that cannot feed itself is a result, to them. They note it and price it.': [[0, 'stern', 'slateUp', 'up'], [0.45, 'stern', 'slateTap', 'level']],
  'One is watching you do it. One is not too proud to watch.': [[0, 'mask', 'slateDown', 'level'], [0.55, 'dry', 'slateDown', 'level']],
  'House Violet appears to have a new captain. He is the one bleeding less.': [[0, 'mask', 'slateTap', 'slate'], [0.55, 'dry', 'slateUp', 'level']],
  '...It is lit. He has lit it.': [[0, 'fear', 'slateDown', 'fire'], [0.55, 'grief', 'slateDown', 'fire']],
  'Nobody is cold. It is not... Well. One supposes somebody must be.': [[0, 'stern', 'slateHug', 'level'], [0.4, 'worry', 'slateHug', 'down'], [0.65, 'worry', 'slateDown', 'fire']],
  'She looked at the fire as if it had said something rude.': [[0, 'dry', 'slateHug', 'fire']],
  'You may sit. You may not read over one\'s shoulder.': [[0, 'mask'], [0.42, 'dry']],
  // the night of the lamp
  'Three nights. Each time they came where the line was thinnest. One set those pickets oneself, and told nobody but the council. That is four people, Sorrel. You are one of them.': [[0, 'stern', 'slateHug', 'level'], [0.3, 'worry', 'slateTap', 'slate'], [0.7, 'stern', 'slateHug', 'level']],
  'I stood the ford with Merrow from dusk until the second watch. He will say so. One dislikes needing a Teal to say so.': [[0, 'mask', 'slateHug', 'merrow'], [0.6, 'dry', 'slateHug', 'down']],
  'She shifts her slate so that I can read it over her shoulder. She has not done that for anybody else in twenty-five days.': [[0, 'mask', 'slateTap', 'slate'], [0.6, 'warm', 'slateTap', 'level']],
  'Forty of Violet, and nobody has sat down. One has seen that once before: the morning they read the pairings.': [[0, 'worry', 'slateDown', 'them'], [0.5, 'grief', 'slateDown', 'down']],
  'She has her slate under her arm. She is the only one here who looked at the fire before she looked at me.': [[0, 'worry', 'slateDown', 'fire'], [0.65, 'mask', 'slateDown', 'level']],
  'He was on the ford with me, Sorrel. From dusk. One said so.': [[0, 'stern', 'slateDown', 'level'], [0.68, 'set', 'slateDown', 'level']],
  // the cloak, and the last night
  'One had you down as lost. One had ruled the line and everything.': [[0, 'grief', 'slateUp', 'level'], [0.5, 'dry', 'slateTap', 'slate']],
  'She rubbed something off her slate with her thumb. Then she put the slate under her arm and fell in a pace behind me, without being asked.': [[0, 'warm', 'slate', 'slate'], [0.4, 'mask', 'slateDown', 'level']],
  'Pickets are set. Two on the ford, four on the ridge path. One checked them oneself.': [[0, 'mask', 'slateTap', 'slate'], [0.6, 'mask', 'slateHug', 'level']],
  'Forty-six days ago I could not light a fire. I have killed two people since. One notes the order in which one learned things.': [[0, 'mask', 'slateHug', 'fire'], [0.32, 'grief', 'slateHug', 'down'], [0.62, 'ashamed', 'slateHug', 'level']],
  '...The fire. One could have stopped there, and been somebody who knew how to make a fire.': [[0, 'grief', 'slateHug', 'fire'], [0.5, 'warm', 'slateHug', 'fire']],
  // Oswin, day three
  'Father finished ninth at his Assay. He has been ninth for thirty years. One is not to finish ninth. That was the whole of the advice.': [[0, 'worry', 'wring', 'down'], [0.5, 'worry', 'openLow', 'kael'], [0.72, 'sheepish', 'openLow', 'kael']],
  'You know what this is for? The Assay. My father told me the night before the lift.': [[0, 'warm', 'openLow', 'kael'], [0.5, 'worry', 'wring', 'kael']],
  'Twelve Houses send their heirs the year they come of age. One wins. The winner is given a post on the Spire. The rest go home and are told for the rest of their time exactly where they finished.': [[0, 'worry', 'openLow', 'kael'], [0.55, 'ashamed', 'wring', 'down'], [0.85, 'grief', 'wring', 'kael']],
  '...One does not ask. Their lines are closed. There is a word for it. Balanced.': [[0, 'worry', 'wring', 'down'], [0.45, 'worry', 'wring', 'cairn'], [0.8, 'grief', 'wring', 'down']],
  'If you get that pump to draw, I shall carry the water myself. Do not tell my mother.': [[0, 'warm', 'openLow', 'kael'], [0.65, 'sheepish', 'rubNeck', 'kael']],
  'He is trying to split wet wood with a practice blade. They are issued blunt, four for forty, on purpose. He has not worked out yet that it is on purpose.': [[0, 'sheepish', 'rubNeck', 'log'], [0.45, 'worry', 'chopLook', 'blade']],
  'One had rather hoped nobody would.': [[0, 'sheepish', null, 'down'], [0.6, 'sheepish', null, 'kael']],
  'How did you learn that, Sorrel?': [[0, 'keen', 'openLow', 'kael']],
  'Then I should like to have met them.': [[0, 'warm', 'wring', 'kael'], [0.6, 'warm', 'wring', 'fire']],
  // the bad leg
  'If you are looking at prints, it is not my leg you want. The Vey girl opened the right one, two days ago. I have been dragging the right ever since, and I should be obliged if you did not stare.': [[0, 'worry', 'favour', 'leg'], [0.3, 'strain', 'favour2', 'leg'], [0.6, 'sheepish', 'favourSay', 'kael'], [0.85, 'sheepish', 'favour', 'down']],
  'I was on the council when the pickets were set. I know how that sounds. I have known you twenty-five days and it has been the best-fed month of my time. One does not sell that.': [[0, 'worry', 'favour', 'kael'], [0.4, 'warm', 'favourSay', 'kael'], [0.8, 'grief', 'favourSay', 'kael']],
  'He gives me the smallest nod there is. I showed him where the grain runs, on day three.': [[0, 'warm', 'favour', 'kael']],
  'One brought the water up before anybody asked. It seemed the night for it.': [[0, 'worry', 'openLow', 'fire'], [0.55, 'sheepish', 'openLow', 'kael']],
  'He is standing on the leg. He will not let any of them see him favour it.': [[0, 'strain', 'wring', 'them']],
  'The right, Sorrel. I told you. The right.': [[0, 'grief', 'favourSay', 'kael'], [0.6, 'grief', 'favour2', 'leg']],
  'He said it quietly. He pulled the dressing off in front of all of them, and it was the right, and I have not forgotten his face.': [[0, 'ashamed', 'favour2', 'leg'], [0.65, 'grief', 'favour', 'kael']],
  'Is that... one is not permitted to touch them. It is the only rule they have.': [[0, 'fear', null, 'cloak'], [0.35, 'fear', null, 'kael']],
  'He looked at the hem, and at the blood on it, and then he got up off his log. He had not stood up for anybody in thirty-one days. I do not think he knew he had done it.': [[0, 'fear', null, 'cloak'], [0.3, 'worry', 'stand:favour', 'cloak'], [0.6, 'worry', 'favour', 'kael']],
  'Do not look at the leg. The Assayers have a salve. They will bring it down when the Assay is over and not before. It would not be a result otherwise.': [[0, 'strain', 'sitLeg', 'kael'], [0.2, 'strain', 'sitLeg', 'leg'], [0.75, 'dry', 'sitLegSay', 'kael']],
  'My father finished ninth. If you take the keep tomorrow I shall have finished second, behind a man who lit a fire. He will never recover from it.': [[0, 'sheepish', 'sitLeg', 'fire'], [0.3, 'warm', 'sitLegSay', 'kael'], [0.8, 'smirk', 'sitLegSay', 'kael']],
  '...Noted, Sorrel. That is the word, is it not. I have said it all my time. I do not think I ever meant it before.': [[0, 'warm', 'sitLeg', 'kael'], [0.35, 'grief', 'sitLeg', 'fire'], [0.75, 'warm', 'sitLeg', 'kael']],
  // Corin
  'One has counted the lamp oil. Twelve flasks, for forty, for a season. It is only arithmetic, Sorrel, but somebody ought to be doing it.': [[0, 'cool', 'tally', 'hands'], [0.2, 'cool', 'tally2', 'hands'], [0.35, 'cool', 'tally', 'hands'], [0.5, 'cool', 'fold', 'kael'], [0.85, 'smirk', 'fold', 'shift']],
  'He is right. He is also pleased to be right. I do not know yet which of those is going to matter.': [[0, 'cool', 'fold', 'cache'], [0.6, 'worry', 'shrunk', 'shift']],
  'Sit, then. Tell one whether twelve is enough.': [[0, 'cool', null, 'kael'], [0.45, 'worry', null, 'kael']],
  'Stores are in order. One counts them twice a day. Lamp oil, eleven flasks. Salve, none. Bread, four days. Write it down if you like.': [[0, 'cool', 'slateLow', 'slate'], [0.42, 'worry', 'slate', 'slate'], [0.6, 'cool', 'slateLow', 'slate']],
  'It will be one of the Teal. It is always the ones who came over. A man who changes his House once has learned how.': [[0, 'cool', 'slateLow', 'slate'], [0.55, 'smirk', 'slate', 'slate']],
  'He does not quite look at me. On day three I did his sum for him and he wrote it down as his own.': [[0, 'worry', 'slateClutch', 'shift']],
  'One has the tally here, should it be wanted. Eleven flasks.': [[0, 'cool', 'slateUp', 'kael'], [0.7, 'worry', 'slateClutch', 'shift']],
  'Eleven. He says it the way a man says his own name.': [[0, 'worry', 'slateClutch', 'down']],
  '...Nine flasks. You counted. Nobody counts.': [[0, 'fear', 'slateClutch', 'kael'], [0.65, 'ashamed', 'slateClutch', 'down']],
  'My father owes an Assayer. One does not say which. The debt is struck if Violet finishes below Teal\'s patron. It is only arithmetic, Sorrel.': [[0, 'ashamed', 'slateClutch', 'down'], [0.35, 'worry', 'slateClutch', 'shift'], [0.8, 'grief', 'slateDown', 'kael']],
  'He stood up, and he drew. I had not thought he would. He had been afraid for twenty-five days, and it had made him quick.': [[0, 'fear', 'slateDown', 'kael'], [0.35, 'strain', 'draw:low', 'level']],
  // Thorne
  'That is the captain\'s wood. One was elected captain on the lift. By acclaim.': [[0, 'haughty', 'lofty', 'past'], [0.72, 'smirk', 'lofty', 'level']],
  'One is keeping it dry until one has decided what it is for.': [[0, 'haughty', 'loftyBar', 'level'], [0.6, 'worry', 'lofty', 'past']],
  'Hands off, Sorrel. A minor House does not help itself. One was elected captain. One will say when there is to be a fire.': [[0, 'stern', 'loftyBar', 'level'], [0.35, 'haughty', 'lofty', 'past'], [0.75, 'stern', 'lofty', 'level']],
  '...Blades down. The Assayers mark a drawn blade inside one\'s own camp. I shall do this the other way.': [[0, 'hurt', 'perch', 'down'], [0.12, 'stern', 'loftyBar', 'level'], [0.6, 'set', 'lofty', 'level']],
  'Forty of them have come out to watch. He takes off his cloak and folds it. He has had a fencing master since he was six. Nobody has ever hit him in the mouth.': [[0, 'haughty', 'lofty', 'them'], [0.6, 'stern', 'lofty', 'level']],
  '...Where does one put the pickets, Sorrel.': [[0, 'ashamed', 'slump', 'down']],
  'He asks it to the ground. It is the bravest thing he has done in three days.': [[0, 'ashamed', 'slump', 'down'], [0.6, 'worry', 'slump', 'kael']],
  // Merrow
  'You will want it to be one of the Teal. Thirty of them asleep under a Violet standard. Who else? One would think it too.': [[0, 'sly', 'fold', 'level'], [0.62, 'cool', 'loungeSay', 'level']],
  'I stood the ford with Lune from dusk to the second watch. Ask her. Then ask yourself who gains if Violet turns on its Teal three weeks before the keep.': [[0, 'mask', 'lounge', 'petra'], [0.42, 'stern', 'fold', 'level'], [0.8, 'sly', 'fold', 'level']],
  'Thirty of Teal at the edge of your light, Sorrel. Notice that nobody has asked us to come nearer.': [[0, 'sly', 'fold', 'them'], [0.5, 'stern', 'fold', 'level']],
  'There it is. One wondered how long a Violet standard would stay kind.': [[0, 'smirk', 'fold', 'level'], [0.35, 'stern', 'lounge', 'level'], [0.8, 'grief', 'lounge', 'them']],
  // the cadets
  'They took the losers out by the other door. One watched for it to open again. It has not opened again.': [[0, 'worry', 'hug', 'cairn'], [0.7, 'grief', 'hug', 'down']],
  'One was told there would be servants. One was told a great many things. One was told the Assay is where a House learns what its heir is worth.': [[0, 'ashamed', 'hug', 'down'], [0.5, 'grief', 'hug', 'kael']],
  'It is where the heir learns what the House is worth. Mine sent one cloak. It has the crest on it.': [[0, 'stern', 'hug', 'kael'], [0.5, 'grief', 'hug2', 'hands']],
  'Is it true that below the rock they burn their dead? One heard it from a porter. One did not believe it.': [[0, 'worry', 'hug', 'fire'], [0.5, 'fear', 'hug', 'kael']],
  'HOLD. WHO IS THAT?': [[0, 'shout', 'accuseBlade', 'level']], 'VIOLET! ON THE ISLAND!': [[0, 'shout', 'accuseBlade', 'them']], 'THERE. BY THE WATER.': [[0, 'shout', 'accuseBlade', 'level']],
  'You are on Teal\'s side of the fire, Violet.': [[0, 'stern', 'accuse', 'level'], [0.75, 'fear', 'accuse', 'cloak']],
  'Then she saw the white, and the rest of it went out of her mouth unfinished. She had been told since she could walk what to do when that colour came toward her. Nobody had told her what to do about who was inside it.': [[0, 'fear', 'accuse', 'cloak'], [0.12, 'fear', 'ashamed', 'cloak'], [0.6, 'worry', 'ashamed', 'kael']],
  'You are wondering why thirty of Teal sleep under a Violet standard. One\'s House was bought before the first day. Three standards credited. The captain said so, to hearten one.': [[0, 'worry', 'ashamed', 'kael'], [0.3, 'ashamed', 'ashamed', 'down'], [0.8, 'stern', 'ashamed', 'them']],
  'One found one did not want to win something already paid for. Yours was only hungry. Hungry is at least one\'s own.': [[0, 'ashamed', 'ashamed', 'down'], [0.45, 'worry', 'openLow', 'kael'], [0.75, 'warm', 'ashamed', 'kael']],
  // the apprentice at the stack
  'Do not turn round.': [[0, 'stern', 'hush', 'kael']],
  'One is not supposed to be here either. Junior on the Array board. They give the stack to whoever is newest, while the heirs are playing.': [[0, 'worry', 'hush', 'kael'], [0.28, 'keen', 'musing', 'kael'], [0.65, 'smirk', 'musing', 'gauge']],
  'You put your hand on the pipe first. Before the wheel. I have only ever seen one person do that.': [[0, 'keen', 'crane', 'hands'], [0.55, 'worry', 'musing', 'kael']],
  'He was a technician from below. He fell in a furnace, they said. ...Forgive me. One does not say that. One does not say any of this.': [[0, 'grief', 'musing', 'gauge'], [0.42, 'fear', 'caught', 'kael'], [0.7, 'ashamed', 'caught', 'down']],
  'She said "forgive me." Nobody up here says it. I kept my face to the wall. It was a new face, and I did not yet trust it not to answer her.': [[0, 'worry', 'caught', 'kael']],
  'If you close that valve their lamps go out for an hour. I ought to call an Assayer. I find I should like to see whether it works.': [[0, 'worry', 'musing', 'gauge'], [0.42, 'dry', 'musing', 'lamps'], [0.65, 'keen', 'crane', 'gauge']],
  'I close it. The needle falls to two, shivers, and holds.': [[0, 'keen', 'crane', 'gauge']], 'I close it. The needle falls to two and holds.': [[0, 'keen', 'crane', 'gauge']],
  '...Two. It held. How did you know it would hold?': [[0, 'keen', 'crane', 'gauge'], [0.45, 'warm', 'crane', 'kael']],
  'I heard her write that down.': [[0, 'keen', 'slate', 'hands']],
  'Granted. One is very good at seeing nothing. It is most of the training.': [[0, 'dry', 'musing', 'gauge'], [0.4, 'smirk', 'musing', 'kael']],
  'Go on. One saw nothing. One is watching a gauge.': [[0, 'smirk', 'crane', 'gauge']],
  // the ford, under a white cloth
  'I asked for the truce. The Assayers are annoyed. They cannot grade a conversation.': [[0, 'mask', 'fold', 'level'], [0.4, 'cool', 'talk', 'up']],
  'Tomorrow I hold the keep and you come up the ridge, and my mother watches. I should like, once, to have spoken to you where it does not count.': [[0, 'mask', 'fold', 'level'], [0.4, 'grief', 'fold', 'down'], [0.6, 'worry', 'talk', 'level']],
  'You fight as if you hate the ground you are standing on. Nobody taught one that. Where does one learn it?': [[0, 'mask', 'fold', 'level'], [0.6, 'keen', 'fold', 'level']],
  '...I do not understand that.': [[0, 'worry', 'fold', 'level']],
  'I should like to. I think that is the difference between you and me, and I think it is not to my credit.': [[0, 'worry', 'talk', 'level'], [0.6, 'ashamed', 'fold', 'down']],
  'Mine told me the first cut is a question and the second is the answer. Yours seems to have skipped the question.': [[0, 'cool', 'talk', 'level'], [0.6, 'warm', 'fold', 'level']],
  'She says I am kind. She says it the way one reports a fault in a casting. Until the morning, Sorrel.': [[0, 'grief', 'fold', 'up'], [0.7, 'mask', 'fold', 'level']],
  // the Sisters Vey
  'Eleventh.': [[0, 'cool', 'fold']], 'One had heard twelfth. One is almost disappointed.': [[0, 'cool', 'fold'], [0.5, 'smirk', 'fold']],
};
// Kael's side of the same talks: the face he answers or thinks it with (nothing here: LINE_FACE, then faceFor, then the mask).
// A trailing > turns the lens on him for a line he only thinks.
const KAEL_ACT = {
  'One has not eaten it.': 'grief', 'And the ones who do not walk out of the Pairing?': 'mask', 'You do not know how to make one.': 'set', 'One was taught by a careful man.': 'grief', 'Somebody has to care whether it does.': 'set',
  'It is always only arithmetic.': 'grief', 'One added a line.': 'set', 'Which do you wish you had learned first?': 'grief', 'No.': 'mask',
  'Forty heirs of the people who ration my tier\'s air, and they are three days from starving beside a river. I ought to enjoy it more than I do.': 'set>',
  'The same word. They use it on their own children. I had thought it was only ours.': 'grief>',
  'Nobody up here says where that door goes. They say a pairing "balanced". I have heard the word used that way before.': 'set>',
  'No. You would have had her kneel.': 'fury>',
  'He is right, and he knows I know it. That is the cleverest part of the whole thing. Whoever lit that lamp lit it knowing where everybody would look.': 'set>',
  'Four people. Petra, Oswin, Corin who keeps the stores, and me. And thirty of House Teal under our standard, who were told nothing and hear everything.': 'set>',
  'They burn more than their dead. I told her I had heard the same.': 'fury>',
  'Nobody has. That is mine to mend, and it will not be mended tonight.': 'grief>',
  'She is eighteen. By winter she will keep a column of the Count, and she will be good at it, and I will sit two rows behind her and never once say I remember this.': 'grief>',
  'He has no idea how close that is to something Mara would say. I do not tell him. He would have to be told who Mara is, and then what a tier is, and then why.': 'grief>',
  'He is eighteen and he meant it. It is the most dangerous thing anybody said to me in fifty days. It is very hard to hate somebody who would like to understand.': 'grief>',
  'It is the same cloth that hangs over Ashgate Square. I have knelt under it with everyone I knew.': 'fury', 'Somebody up here does the rounds. Somebody up here knows what a seal is.': 'smirk',
  'Voss had been selling them our positions. An Assayer is paid to find for a House. He was paid by two.': 'set', 'Nine floors under this grass somebody is turning a wheel so that an Assayer need not touch the ground.': 'fury',
  'A result must be earned. One winter cloak, packed for four hundred and eighty.': 'set', 'It is our air. They have been flying on our air.': 'fury',
};
const manner = (o, W) => (o ? (W.night && MANNER[`${o.id}@${W.night.day}`]) || MANNER[o.id] || null : null);
// where a look goes while somebody talks
function eyesOn(kind, f, o) {
  const K = G.kael, W = G.walk || {}, at = new THREE.Vector3(), side = Math.sin(f.pos.x * 7 + f.pos.z) > 0 ? 1 : -1;
  const by = (fw, sd, h, from = f) => at.set(from.pos.x + Math.sin(f.facing) * fw + Math.cos(f.facing) * sd, from.pos.y + h, from.pos.z + Math.cos(f.facing) * fw - Math.sin(f.facing) * sd);
  if (kind === 'level') return () => K.headPos();                                   // on him, and no nodding
  if (kind === 'past') return () => by(3, side * 1.9, 1.95);                          // over his shoulder, at nothing
  if (kind === 'down') return () => by(1.9, side * 0.5, 0.75);
  if (kind === 'up') return () => by(4, side * 2.2, 3.1);                            // the Assayers, on their boots
  if (kind === 'slate' && f.slate) return () => by(0.75, 0.2, 1.12);                  // what is on it: the head bent to it, the face still to be seen
  if (kind === 'leg') return () => by(0.9, -0.2, 0.5);
  if (kind === 'them') return () => at.set(1.5, 1.4, 9.2);                            // the rest of the camp
  if (kind === 'fire') return () => at.set(3.3, 0.5, 9.6);
  if (kind === 'hands') return () => (o?.id === 'kestrel' ? at.copy(K.pos).add(tmpHand.set(Math.sin(K.facing) * 0.4, 1.15, Math.cos(K.facing) * 0.4)) : by(0.8, 0, 1.2));   // his on the wheel; or one's own
  if (kind === 'cloak') return () => at.copy(K.pos).setY(K.pos.y + 0.35);             // the hem, and what is on it
  if (kind === 'gauge' || kind === 'lamps') { const I = G.world.island, v = kind === 'gauge' ? I.pumpAt : I.at; return () => at.set(v[0], f.pos.y + (kind === 'gauge' ? 1.35 : 2.4), v[1]); }
  if (kind === 'shift') return () => (Math.sin(G.t * 2.1) + Math.sin(G.t * 3.7) > -0.35 ? K.headPos() : by(1.6, side * 1.3, 0.9));   // to him, off him, back
  const who = W.folk?.find(x => x.id === kind); if (who) return () => who.f.headPos();
  if (o && (kind === 'slate' || kind === 'leg' || kind === 'log' || kind === 'blade' || BIZ_AT[kind])) return () => bizLook(o, kind, K) || K.headPos();
  return () => nodAt(K, f);
}
const tmpHand = new THREE.Vector3();
// what they were busy with is put down for the length of the talk
function bizStop(o) { o.bz = null; o.f.anim.altRate = 0; o.bizFace = null; o.mutter = false; o.acting = true; }
function play(f, o, face, pose, look) {
  if (face) cue(f, { face });
  if (look) cue(f, { look: eyesOn(look, f, o) });
  if (!pose) return;
  if (pose.startsWith('stand:')) { pose = pose.slice(6); if (f.sit) { f.sit = false; f.atEase = true; o.pose1 = pose; } }
  if (pose.startsWith('draw:')) { pose = pose.slice(5); if (f.c.sockets.blade) f.c.sockets.blade.group.visible = true; }
  if (f.sit) return;
  f.pose = f.perch ? PERCHED[pose] || o?.pose1 || 'perch' : pose;
}
// "Mine sent one cloak. It has the crest on it." "She is wearing it." The one cadet who wears one (day three; and round the
// fire on night twenty-eight, borrowed). The House's line goes without: a cloth each is more than a phone should carry
function campCloak(f) { if (f?.c.cloak && !f.anim.cape) { f.c.cape = f.c.cloak; f.anim.cape = new Cape(f.c, scene); f.anim.cape.ground = (x, z) => G.world.height(x, z); f.anim.cape.mesh.layers.enable(1); f.lent = true; } }
// what each of them does with the day while nobody is talking to them (OURS: staging only, each read from that person's
// own lines). A step: [stance, seconds, face, how fast it is reached, what they look at, what it does]
const BUSINESS = {
  // "trying to split wet wood with a practice blade": up, down on it, and a look at the log that has not split
  oswin: { rest: 'chopLook', steps: [['chopUp', 0.8, 'strain', 4, 'log'], ['chopDown', 0.5, 'strain', 13, 'log', 'thunk'], ['chopLook', 1.4, 'worry', 3, 'log'], ['chopLook', 1.0, 'worry', 3, 'blade']] },
  // "keeps the column": written on, and "one is watching you do it": the head comes up to him
  petra: { rest: 'slate', steps: [['slate', 3.4, 'mask', 2.6, 'slate'], ['slateUp', 2.2, 'mask', 3, 'kael']] },
  // "one has counted the lamp oil": the count, under his breath, with a look at where the oil is kept
  corin: { rest: 'fold', steps: [['fold', 2.8, 'cool', 2.6], ['count', 3.2, 'cool', 3, 'cache', 'mutter']] },
  // "watched for it to open again": the eyes on one place; the fine cloak that is not warm
  cadv2: { rest: 'hug', steps: [['hug', 2.8, 'worry', 2.6, 'cairn'], ['hug2', 0.12, 'worry', 16, 'cairn'], ['hug', 0.12, 'worry', 16, 'cairn'], ['hug2', 0.12, 'worry', 16, 'cairn'], ['hug', 3.2, 'worry', 6, 'cairn']] },
};
// the night of the lamp (night twenty-eight): what the story shows of the four who knew where the pickets were
const NIGHT_BIZ = {
  corin: { keep: true, rest: 'slateLow', slate: true, steps: [['slateLow', 4.5, 'cool', 2.6, 'slate', 'mutter'], ['slate', 1.4, 'cool', 2.6, 'slate']] },
  oswin: { rest: 'favour', steps: [['favour', 5.0, 'worry', 2.2], ['favour2', 1.4, 'strain', 3], ['favour', 4.0, 'worry', 2.2, 'leg']] },
  petra: { slate: true, rest: 'slateHug', steps: [['slateHug', 5, 'stern', 2.6, 'ridge'], ['slateTap', 2.2, 'worry', 2.6, 'slate']] },   /* four people knew */
  merrow: { keep: true, rest: 'fold', steps: [['fold', 9, 'sly', 2.6, 'kael'], ['lounge', 7, 'sly', 2.2, 'kael']] },   /* he knows I know it: he watches me know it */
};
// after dark on day thirty-one: she has already ruled the line under his name. The last night: pickets set, a blade oiled, a letter
// written that somebody else will read first (each from the lines of that night, nights.js)
const CLOAK_BIZ = {
  petra: { slate: true, rest: 'slate', steps: [['slate', 4.0, 'mask', 2.6, 'slate'], ['slateDown', 1.8, 'worry', 2.6]] },
};
const LAST_BIZ = {
  petra: { slate: true, rest: 'slateHug', steps: [['slateHug', 4.5, 'mask', 2.6, 'ridge'], ['slateTap', 1.6, 'mask', 2.6, 'slate']] },
  oswin: { rest: 'sitLeg', steps: [['sitLeg', 5, 'worry', 2.2, 'fire'], ['sitLeg', 2, 'strain', 2.2, 'leg']] },
  cadt1: { rest: 'ashamed', steps: [['ashamed', 9, 'ashamed', 2.2, 'fire']] },
  cadv1: { rest: 'oil', blade: true, steps: [['oil', 0.7, 'mask', 4, 'blade', 'mutter'], ['oil2', 0.8, 'mask', 4, 'blade', 'mutter']] },   /* she hums it */
  cadv2: { rest: 'sitWrite', letter: true, steps: [['sitWrite', 6, 'worry', 2.2, 'letter']] },
};
// how two of them walk, which is what the prints on the ridge come down to. Corin: the left heel, worn through, drags; he does not
// favour it and nobody has remarked on it. Oswin: the right, opened two days ago, and he drops onto it. Seen from day three on (Corin)
// and from night twenty-eight (Oswin), so that whoever watches them walk already knows. Each walks a few paces and back between
// jobs, and stops when Kael comes up. The legs are the words'; the pacing is OURS
const LAME = { corin: { side: 'L', drag: 0.95, dip: 0.12 }, oswin: { side: 'R', drag: 0.7, dip: 1 } };
const BEAT = { corin: [[-4.2, 10.0], 7, 3], oswin: [[4.7, 8.9], 8, 4] };
function beatWalk(W, dt) {
  for (const o of W.folk) {
    if (!o.beat || o.fol ) continue; const f = o.f, b = o.bt || (o.bt = { home: [f.pos.x, f.pos.z], face: f.facing, i: 0, t: o.beat[1] * 0.5 }), K = G.kael;
    if (G.mode !== 'fight' || W.busy || W.circle || o.acting || W.foe === f || Math.hypot(K.pos.x - f.pos.x, K.pos.z - f.pos.z) < 2.4) { if (f.move.lengthSq()) f.move.set(0, 0); if (W.circle || W.foe) o.beat = null; continue; }
    const to = b.i ? o.beat[0] : b.home, dx = to[0] - f.pos.x, dz = to[1] - f.pos.z, d = Math.hypot(dx, dz);
    if (d > 0.12) { const m = Math.min(0.4, 0.14 + d * 0.4); f.move.set(dx / d * m, dz / d * m); b.on = true; }
    else { f.move.set(0, 0); if (b.on) { b.on = false; b.t = o.beat[1 + b.i]; if (!b.i) f.spin = Math.atan2(Math.sin(b.face - f.facing), Math.cos(b.face - f.facing)); } b.t -= dt; if (b.t <= 0) b.i = 1 - b.i, b.t = 1e9; }
  }
}
const bizTable = (N) => (!N ? BUSINESS : { 28: NIGHT_BIZ, 31: N.camp && CLOAK_BIZ, 49: LAST_BIZ, 18: EVE_BIZ }[N.day] || null);
const BIZ_AT = { fire: new THREE.Vector3(3.3, 0.5, 9.6), ridge: new THREE.Vector3(10.2, 1.6, 10.4),  cache: new THREE.Vector3(-8.7, 0.8, 7.0), cairn: new THREE.Vector3(-2.6, 0.5, 4.0), board: new THREE.Vector3(5.75, 1.7, 8.35) };
// Thorne on the captain's wood: sat on the pile's lower step, on its south side (the pile is turned half a radian)
const THORNE_SEAT = (() => { const a = 0.5, r = 0.56; return { x: 8.8 + Math.sin(a) * r, z: 6.4 + Math.cos(a) * r, facing: a }; })();
function bizLook(o, at, K) {
  const f = o.f;
  if (at === 'kael') return K.headPos();
  if (at === 'leg') return f.pos.clone().add(new THREE.Vector3(Math.sin(f.facing) * 0.25, 0.25, Math.cos(f.facing) * 0.25));
  if (at === 'log') return o.block ? o.block.clone().setY(0.42) : null;
  if (at === 'blade') { const b = f.c.sockets.blade?.group; return b ? b.getWorldPosition(new THREE.Vector3()) : null; }
  if (at === 'letter') return f.letter ? f.letter.getWorldPosition(new THREE.Vector3()) : null;
  if (at === 'slate') return f.slate ? f.slate.getWorldPosition(new THREE.Vector3()) : null;
  return BIZ_AT[at] || null;
}
function bizAll() {
  for (const g of G.walk?.guards || []) lampTick(g);
  { const k = G.walk?.night?.isle && G.walk.folk.find(o => o.still); if (k && !k.acting) { const v = G.world.island.pumpAt; k.f.anim.look = (k.eye = k.eye || new THREE.Vector3()).set(v[0], k.f.pos.y + 1.35, v[1]); } }
  const W = G.walk, K = G.kael; if (!W || W.done) return;
  const cine = G.mode === 'cine', TABLE = bizTable(W.night); if (!TABLE) return;
  for (const o of W.folk) {
    const f = o.f; if (o.gone || !f.c.root.visible || f === W.foe || W.round) continue;
    // the Sisters Vey: they do not look at him. They look at where he would have to put his feet to reach them both. Together.
    if (!W.night && (o.id === 'vey1' || o.id === 'vey2')) {
      const S = W.vey || (W.vey = { next: 0, at: null });
      if (G.t > S.next) { S.next = G.t + 2.5 + Math.random() * 3; const d = Math.hypot(K.pos.x - f.pos.x, K.pos.z - f.pos.z); S.at = d < 10 ? 'feet' : Math.random() < 0.6 ? 'board' : 'river'; }
      f.anim.look = S.at === 'feet' ? K.pos.clone().setY(0.05) : S.at === 'board' ? BIZ_AT.board : new THREE.Vector3(f.pos.x - 6, 0.4, f.pos.z - 4);
      continue;
    }
    const B = TABLE[o.id]; if (!B || o.guard || o.acting || o.fol || W.circle) continue;   /* in a talk he is played by it; fallen in behind him, or stood round the fire, he has nothing in hand */
    const talk = !B.keep && (W.with === o || G.talkSp === f);
    if (talk) { if (o.bz) { o.bz = null; f.pose = o.pose1; f.anim.altRate = 0; o.bizFace = null; o.mutter = false; } continue; }
    const z = o.bz || (o.bz = { i: -1, until: 0, at: null });
    if (G.t >= z.until) {
      z.i = (z.i + 1) % B.steps.length; const [pose, dur, face, rate, at, fx] = B.steps[z.i];
      z.until = G.t + dur * (0.8 + Math.random() * 0.4); f.pose = pose; f.anim.altRate = rate; o.bizFace = face; o.mutter = fx === 'mutter'; z.at = at || null;
      if (fx === 'thunk') { const d = Math.hypot(K.pos.x - f.pos.x, K.pos.z - f.pos.z); if (d < 14) setTimeout(() => { if (G.walk === W) Audio.play('thud', 0.3 * (1 - d / 14)); }, 90); }
    }
    if (z.at && (!cine || B.keep || Math.hypot(K.pos.x - f.pos.x, K.pos.z - f.pos.z) > 4.5 || z.at === 'kael')) { const v = bizLook(o, z.at, K); if (v) f.anim.look = v; }
  }
}
// their things: Oswin's practice blade and the log he cannot split, Petra's slate (built once, kept by the body)
function bizProps(folk, table = BUSINESS) {
  for (const o of folk) {
    const f = o.f; o.slate = !!table[o.id]?.slate || (table === BUSINESS && o.id === 'petra');
    if (table[o.id]?.blade && f.c.sockets.blade) f.c.sockets.blade.group.visible = true;
    if (table[o.id]?.letter && f.c.sockets.gripL) { if (!f.letter) { f.letter = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.18), new THREE.MeshStandardMaterial({ color: '#e9e0c8', roughness: 0.95, side: THREE.DoubleSide })); f.letter.rotation.set(0, Math.PI / 2, 0); f.letter.position.set(0.02, -0.03, 0.12); f.c.sockets.gripL.add(f.letter); } f.letter.visible = true; }
    if (o.id === 'oswin' && table !== BUSINESS) continue;
    if (o.id === 'oswin') {
      if (f.c.sockets.blade) f.c.sockets.blade.group.visible = true;   /* one of the four practice blades */
      const fw = f.forward(); o.block = f.pos.clone().addScaledVector(fw, 0.62);
      if (!G.chopBlock) {
        const g = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: '#5a4030', roughness: 0.85 }), wet = new THREE.MeshStandardMaterial({ color: '#3e3226', roughness: 0.55 });
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.21, 0.36, 12), wood); b.position.y = 0.18; g.add(b);
        const top = new THREE.Mesh(new THREE.CircleGeometry(0.185, 12), new THREE.MeshStandardMaterial({ color: '#b89a74', roughness: 0.9 })); top.rotation.x = -Math.PI / 2; top.position.y = 0.361; g.add(top);
        const l = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.08, 0.34, 9), wet); l.position.set(0.02, 0.53, 0); g.add(l);   /* stood on end, dark with the wet, and not split */
        const nick = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.05, 0.12), new THREE.MeshStandardMaterial({ color: '#c8b08a' })); nick.position.set(0.02, 0.69, 0); g.add(nick);
        g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); G.chopBlock = g; scene.add(g);
      }
      G.chopBlock.position.set(o.block.x, G.world.height(o.block.x, o.block.z), o.block.z); G.chopBlock.visible = true;
    }
    if (o.slate && f.c.sockets.gripL) {
      slateFor(f);
      f.slate.visible = true;
    }
  }
}
function bizClear(W) {
  for (const o of W.folk) { const f = o.f; if (f.lent) { f.anim.cape.dispose(); f.anim.cape.mat.dispose(); f.anim.cape = null; f.c.cape = null; f.lent = false; } o.bz = null; o.bizFace = null; o.mutter = false; f.anim.altRate = 0; o.acting = false; f.spin = 0; f.perch = false; if (f.slate) f.slate.visible = false; if (f.letter) f.letter.visible = false; if (f.c.expr) f.c.expr.show('base'); }   /* the drawn face goes back to rest: a cadet is somebody else tomorrow */
  if (G.chopBlock) G.chopBlock.visible = false;
}
const CAMP_SPOTS = [
  { id: 'pack', at: [0.9, 7.3], label: 'My pack', verb: 'Look', lines: [narrL('Half a loaf, wrapped in a lift ticket. He tore it down the middle on the way up and held this half out before I had said a word to him.'), narrL('Dorian Aldane. Sixteen. I have not eaten it. I am not going to think about why.')] },
  { id: 'board', at: [5.75, 8.35], label: 'The Assayers\' board', verb: 'Read', lines: [narrL('Twelve bars, repainted from the air each dawn. Violet is eleventh. Under the bars, in small clean letters: POSITIONS ARE PROVISIONAL. DEBTS ARE NOT.'), narrL('It is the shift rota. I would know it anywhere. They have only put Houses where we put hands.')] },
  { id: 'cairn', at: [-2.2, 4.9], label: 'Two cairns', verb: 'Look', lines: [narrL('Two cairns. The heirs do not bury their dead; servants bury. So they piled stones the way a picture book once showed them, and tied a ribbon on.'), narrL('Somebody has scratched BALANCED into the top stone. Somebody else has scratched it out with a knife, and then given up halfway.')] },
  { id: 'tentA', at: [1.75, 11.55], label: 'A tent', verb: 'Look', lines: [narrL('A campaign chest with a House crest on the lid. Eleven changes of linen, a silver comb, a book of forms. No tinder. No pot. Somebody packed this for him, and nobody who packed it had ever been cold.')] },
  { id: 'tentB', at: [4.95, 11.8], label: 'A tent', verb: 'Look', lines: [narrL('A slate propped on a bedroll, in a small child\'s hand: "MOTHER SAYS YOU ARE TO FINISH FIRST OR NOT COME HOME. BRING ME A STANDARD."'), narrL('There is a sun drawn in the corner. A circle, and rays. They draw them too. I do not know why that should be the thing that gets under the wire.')] },
  { id: 'vstd', at: [7.0, 10.5], label: 'House Violet\'s standard', verb: 'Look', lines: [narrL('House Violet\'s standard. A pole, a square of cloth, a gold boss. Lose it and the House is struck from the Assay. They guard it better than they feed themselves.')] },
  { id: 'cache', at: [-8.7, 7.0], label: 'The Assayers\' cache', verb: 'Look', lines: [narrL('Not a tent. The Assayers\' cache: salve, bread, lamp oil, under a white ribbon and a card. "NOT TO BE OPENED BY CADETS. A RESULT MUST BE EARNED."'), narrL('It is forty paces from forty hungry children. Nobody has touched the ribbon. They would sooner starve than be marked down.')] },
  { id: 'wood', at: [8.05, 6.75], label: 'The woodpile', verb: 'Take wood', task: true },
  { id: 'pump', at: [-5.0, 11.4], label: 'The pump house', verb: 'Work the pump', task: true },
  { id: 'fire', at: [3.3, 8.75], label: 'The fire ring', verb: 'Light it', task: true },
];
bookScene('day3', DAY3_WHERE, CAMP_FOLK, CAMP_SPOTS);
bookScene('ford', 'Day nineteen · The Ford', [{ id: 'vant', name: 'Vant', lines: 1 }], []);
const CAMP_SAT = [
  { id: 'oswin', name: 'Sit by Oswin and the wet wood.', tag: 'Oswin Hale', line: null, text: '<b>Ten more health for the rest of the Assay.</b>', then: [sayL('Oswin', 'One had rather hoped nobody would.'), narrL('We do not talk. I take the blunt blade off him and show him where the grain runs. Below, a child knows that. He watches my hands and not the wood, and says nothing about what he sees on them.')] },
  { id: 'petra', name: 'Sit by Petra and her slate.', tag: 'Petra Lune', line: null, text: '<b>A memory comes back.</b>', then: [sayL('Petra', 'You may sit. You may not read over one\'s shoulder.'), narrL('I read over her shoulder. Forty names, a column for bread, a column for water, and a third she has not headed yet. Below we would have headed it OWED.')] },
  { id: 'corin', name: 'Sit by Corin and his count.', tag: 'Corin Ashby', line: null, text: '<b>He starts each day with a quarter of the reserve.</b>', then: [sayL('Corin', 'Sit, then. Tell one whether twelve is enough.'), narrL('It is not enough. A flask every four days is twelve, and the season is fifty. I say so. He writes it down as if it had been his.')] },
];
const THORNE = { name: 'Thorne', hp: 150, poise: 46, speed: 3.2, dmg: 0.42, atk: 0.82, cool: 1.7 };
// what goes through his head while they fight, and what Thorne finds to say to it (OURS, but for two of Thorne's, which are the old game's)
const FISTS = { mind: ['NO BLADES. GOOD. THIS ONE I LEARNED AT HOME.', 'THERE. THAT IS WHAT IT TASTES LIKE.', 'HE IS WAITING FOR SOMEBODY TO CALL THE POINT.', 'NOBODY IS TEACHING HIM NOW. HE IS ONLY ANGRY. IT SUITS HIM BETTER.'], his: ['THAT IS NOT FORM.', 'YOU STRUCK ONE. IN THE MOUTH.', 'ONE EXPECTED MORE.', 'AGAIN! ONE IS NOT FINISHED!'] };
// the bodies: House Violet's line, and two more cut from it; two of Teal's for the sisters, the same face twice
function campBodies() {
  for (const f of G.vpool) if (f.kit) plain(f);
  const v = G.vpool, want = { v0: [], v1: [] };
  v.forEach((f, i) => want['v' + (i % 2)].push(f));
  G.vextra = G.vextra || [];
  const need = { v0: 2, v1: 3 };
  for (const k of ['v0', 'v1']) {
    for (const f of G.vextra) if (f.base === k && want[k].length < need[k]) want[k].push(f);
    while (want[k].length < need[k]) {
      const src = v[k === 'v0' ? 0 : 1].c, c = cloneCharacter(src), n = G.vextra.length + v.length;
      const hc = new THREE.Color(HAIR[(n * 3 + 4) % HAIR.length]); dye(c, hc);
      c.build = 0.97 + ((n * 5) % 4) * 0.02;
      const f = new Fighter(c, { scene, world: G.world, fx: G.fx, pos: [0, 0, 60], facing: 0, hp: 24, poise: 12, speed: 3.6, team: 'violet', name: 'Violet cadet' });
      f.trail = G.fx.trail(c.sockets.blade, [1, 0.9, 0.8]); f.base = k; f.update(1 / 60); chalked(f); c.root.visible = false;
      G.vextra.push(f); want[k].push(f);
    }
  }
  const t0 = G.pool[0], t0b = G.pool.find((f, i) => i > 0 && i % 2 === 0) || G.pool[1];
  return { v0: want.v0, v1: want.v1, t0, t0b };
}
// who says a line in a scene: Kael, one of the people standing about, or the one he is talking to
function speakerOf(who, f) {
  if (!who) return null; const K = G.kael; if (who === 'Kael') return K;
  const is = (x) => x.name && x.f.c.root.visible && (x.name === who || x.name.startsWith(who + ' ') || x.name.split(' ').includes(who)), folk = G.walk?.folk;   /* (a Warden or a picket on his round has no name) */
  const o = folk && ((f && folk.find(x => x.f === f && is(x))) || folk.find(is));
  return o ? o.f : f && f !== K ? f : null;
}
// how high a person's eyes are when he is stood up straight, whatever he was bent over when the talk began
const eyeOf = (f) => { const v = head(f); if (!f.sit && !f.perch && f.c.J?.head) v.set(f.pos.x + Math.sin(f.facing) * 0.04, f.pos.y + (f.c.J.head[1] + 0.02) * f.c.root.scale.y, f.pos.z + Math.cos(f.facing) * 0.04); return v; };
const turnTo = (f, p) => { const d = Math.atan2(p.x - f.pos.x, p.z - f.pos.z) - f.facing; return Math.atan2(Math.sin(d), Math.cos(d)); };
// ---- the thing itself (src/world/inserts.js). Which of his lines goes to which close set, and to which of its shots. OURS:
// the lines are the story's; that the picture goes there on them is staging. A line starts with the words given here.
const CLOSE = [
  ['Half a loaf, wrapped in a lift ticket', 'bread', 0], ['Dorian Aldane. Sixteen.', 'bread', 1],
  ['At the foot of her slate', 'slateP', 1], ['A slate propped on a bedroll', 'childslate', 0], ['There is a sun drawn in the corner', 'childslate', 1],
  ['Two cairns. The heirs do not bury', 'cairn', 0], ['Somebody has scratched BALANCED', 'cairn', 1],
  ['Twelve bars, repainted', 'board3', 0], ['It is the shift rota.', 'board3', 1], ['Their board faces the ford', 'board25', 0], ['Violet: fourth.', 'board28', 0], ['Somebody is reading this board', 'board28', 1], ['The board. Violet is first.', 'board49', 0], ['POSITIONS ARE PROVISIONAL. After tomorrow', 'board49', 1],
  ['The stores, under an oilcloth', 'stores', 0], ['I count nine flasks.', 'stores', 1], ['The top of the ridge path', 'ridge', 0], ['Beside them, a ring in the grass', 'lampring', 0],
  ['The quartermaster\'s tent. Everything squared.', 'tent', 0], ['They are our picket counts.', 'tent', 1], ['And a boot, set to dry', 'tent', 2],
  ['The grading book. Every cut', 'gradebook', 0], ['House Teal: three standards credited', 'gradebook', 1], ['House Violet: nothing.', 'gradebook', 2], ['It is the Count. A smaller book', 'gradebook', 3],
  ['A viewing glass, warm from use', 'glass', 0], ['There is a note pinned to the frame', 'glass', 1], ['"My son is to reach the last day.', 'glass', 2],
  ['SORREL, E. House Violet.', 'roster', 0], ['"Origin unverified.', 'roster', 1], ['Removal. They have a furnace word', 'roster', 2],
  ['A strongbox, not locked.', 'wagers', 0], ['A column for each Assayer', 'wagers', 1], ['They are not grading the Assay. They are delivering it.', 'wagers', 2],
  ['Tucked under the top log', 'gauge', 0], ['"Stack pressure, two. It has held', 'gauge', 1], ['I put it in my collar with the page and the washer', 'collar', 0], ['Dorian Aldane\'s bread. Half a heel', 'heel', 0],
  ['I close it. The needle falls to two', 'needle', 0], ['Shut, and holding at two.', 'needle', 1], ['A low whistle from the pump house', 'needle', 2],
  ['A white crate on a gilt cord', 'drop', 0], ['Lamp oil. A second cook-pot.', 'drop', 1], ['Their captain\'s tent.', 'ranks', 0], ['A cadet asleep with her boots on', 'letter', 0], ['Their cook-fire is an Assayer\'s lamp', 'lampfire', 0], ['House Teal\'s dead, behind', 'tcairns', 0], ['It is the same sum below.', 'tcairns', 1],
  ['He does not look up from his slate.', 'corin', 0], ['Six cairns. Two of them', 'cairns28', 0], ['Whoever is selling the watch', 'cairns28', 1],
  ['Four pairs of boots on a rack', 'rack', 0], ['Thirty days they have hung over us', 'rack', 1], ['The Assayers\' own standard.', 'eyecloth', 0], ['Crates, counted and sealed.', 'victor', 0], ['Four hundred and eighty cadets came out', 'victor', 1], ['I tear the page out', 'collar30', 0],
  ['The cache. A white ribbon', 'cache', 0], ['AUTHORITY VENT. SEALED', 'vent', 0], ['A slate tag wired', 'tag', 0], ['A gilt plate riveted', 'riser', 0], ['The Assayers\' board, at the edge', 'board31', 0], ['Nine of ours now', 'cairns49', 0], ['Not one has BALANCED', 'cairns49', 1],
];
const SIGHT = [
  ['There is a note pinned to the frame', 'I have a tin', 'invoice'], ['So she is watching.', 'She watched the furnace', 'auditor2'],
  ['Two standards, and a gap for a third.', 'They called us to a furnace', 'furnace'], ['Tomorrow I take the keep, and they pin the sun', 'I go to work for', 'auditor2', 'That was always'],
];
const PAPER = new Set(['ranks', 'letter', 'collar30', 'gradebook', 'roster', 'wagers', 'gauge', 'glass']);
// a thing he has seen before, brought up by a line that speaks of it: [words, the word it comes on, still, seconds]
const nearShow = (k, n, d) => { if (!G.ins) G.ins = makeInserts({ shadows: !P.noShadow }); G.ins.show(k, n, d); };
function closeTo(text) {
  const c = text && !Array.isArray(text) && CLOSE.find(x => text.startsWith(x[0]));
  if (!c) { G.ins?.hide(); return; }
  if (!G.ins) G.ins = makeInserts({ shadows: !P.noShadow });
  if (PAPER.has(c[1]) && G.ins.key !== c[1]) Audio.play('page');
  G.ins.show(c[1], c[2], Math.max(5, Voice.len(null, text) || text.length * 0.055));
}
async function talkLines(lines, f, shots) {
  const K = G.kael, W = G.walk || {};
  G.mode = 'cine'; K.move.set(0, 0); input.showTouch(false); ui.hubPrompt(null); ui.where(null); W.talks = (W.talks || 0) + 1;   /* a talk inside a talk (what a choice leads to) leaves the putting back to the outer one */
  if (W.mark) W.mark.visible = false;
  if (W.night) { if (W.pebF) { W.pebF = null; W.peb.visible = false; } for (const g of W.guards) { g.f.move.set(0, 0); g.cone.visible = false; } for (const o of W.folk) o.f.move.set(0, 0); }   // nobody walks on while he reads
  const folkOf = (g) => g && W.folk?.find(x => x.f === g), fo = folkOf(f), FM = manner(fo, W), turned = W.turned || (W.turned = new Map()), touched = new Set();
  // the two shots of a conversation, both from the same side of the line between them: over his shoulder onto the
  // face he is talking to, and over theirs onto his (OURS). A narrated line holds whichever is up.
  let shot = null, side = 1;
  // onto one face, from beside the other's shoulder. b: how far back; the lens sits a medium close-up away, near enough to read the face
  const onto = (on, off, b, d6, up) => {
    const p0 = eyeOf(on), q0 = eyeOf(off), d = p0.clone().sub(q0).setY(0).normalize(), sd = new THREE.Vector3(d.z, 0, -d.x).multiplyScalar(on === K ? -side : side);
    const p = p0.clone().addScaledVector(d, -1.75).addScaledVector(sd, 0.95).setY(q0.y + 0.04 - (manner(folkOf(on), W)?.low && !W.circle ? 0.42 : 0)), at = p0.clone().addScaledVector(sd, 0.12).setY(p0.y - 0.16);
    G.cam.cut(up ? [camera.position.toArray(), G.cam.focus.toArray()] : [p.toArray(), at.toArray()], [p.clone().addScaledVector(d, b).toArray(), at.toArray()], d6);
  };
  const onHim = () => onto(K, f, 0.25, 5), onThem = (sp = f) => {
    if (folkOf(sp)?.still) {   /* she keeps her face to the gauge: the lens goes round to the side of it, and he is behind her */
      const h = eyeOf(sp), w = Math.sin(sp.facing), c = Math.cos(sp.facing), s2 = (K.pos.x - sp.pos.x) * c - (K.pos.z - sp.pos.z) * w > 0 ? -1 : 1, p = [h.x + w * 0.75 + c * s2 * 1.45, h.y + 0.02, h.z + c * 0.75 - w * s2 * 1.45], at = [h.x, h.y - 0.14, h.z];
      return G.cam.cut([p, at], [[p[0] - c * s2 * 0.2, p[1], p[2] + w * s2 * 0.2], at], 6);
    }
    onto(sp, K, 0.3, 6);
  };
  // which side of the line between them is the open one: a tent, the board or somebody's back in the way counts against it
  const shut = (sg) => { let n = 0; for (const [on, off] of [[f, K], [K, f]]) {
    const d = on.pos.clone().sub(off.pos).setY(0).normalize(), k = on === K ? -sg : sg, x = on.pos.x - d.x * 1.75 + d.z * k * 0.95, z = on.pos.z - d.z * 1.75 - d.x * k * 0.95;
    for (let u = 0; u < 0.75; u += 0.15) { const px = x + (on.pos.x - x) * u, pz = z + (on.pos.z - z) * u; for (const b of G.world.blockers || []) if (Math.hypot(px - b[0], pz - b[1]) < b[2] + (u ? 0 : 0.3)) n += 2; for (const o of W.folk || []) if (o.f !== on && o.f !== off && o.f.c.root.visible && Math.hypot(px - o.f.pos.x, pz - o.f.pos.z) < 0.4) n++; }
  } return n; };
  if (f) {
    if (!G.world.inside) side = shut(1) > shut(-1) ? -1 : 1;
    if (fo && !turned.has(fo)) turned.set(fo, f.facing);
    const both = f.sit && K.sit;   /* side by side at the fire: each turns a little on the ground, and the head does the rest */
    if (both) { const t = turnTo(K, f.pos); K.facing += Math.sign(t) * Math.min(Math.abs(t), 0.7); } else K.facing = Math.atan2(f.pos.x - K.pos.x, f.pos.z - K.pos.z);
    K.place();
    if (!fo?.still && !(f.perch && fo?.id === 'thorne')) {   /* one sat down stays sat: he turns no further than he must, and the head does the rest */
      const t = turnTo(f, K.pos); f.facing += both ? Math.sign(t) * Math.min(Math.abs(t), 0.7) : f.perch ? Math.sign(t) * Math.max(0, Math.abs(t) - 0.7) : t; f.place();
    }
    if (both) { const d = f.pos.clone().sub(K.pos), fa = G.world.camp.fireAt; side = d.z * (fa.x - K.pos.x) - d.x * (fa.z - K.pos.z) > 0 ? 1 : -1; }   /* from the fire's side of them */
    cue(f, { look: fo && !FM ? () => nodAt(K, f) : eyesOn(FM ? FM.look : 'kael', f, fo) });
    if (FM) { bizStop(fo); touched.add(fo); }
    if (!shots && !W.shotOf) { onThem(); shot = f; }
  }
  for (const L of lines) {
    closeTo(L[1]);
    if (L.choice) {
      if (FM) play(f, fo, FM.hear[1], FM.hear[0], 'level');   /* waiting on his answer */
      const pick = await choose(L.title || 'DAY THREE', L.sub || '', L.choice); pick.fx?.(W, G.run); if (pick.then) await talkLines(pick.then, W.night?.stay ? W.folk?.find(o => o.id === pick.id)?.f || f : undefined); shot = null; if (FM) { bizStop(fo); touched.add(fo); } continue;
    }
    const [who, text] = L, i = lines.indexOf(L);
    if (bookNote(G.ledger, G.bookCtx, who, text)) G.bookNew = (G.bookNew || 0) + 1;
    const own = shots?.[i] || W.shotOf?.[text] || G.saidOver?.[text]; own?.();   /* a line can bring its own shot */
    const t0 = G.t, dur = Math.max(Math.min(9, Math.max(2.6, 1.0 + text.length * 0.055)), Voice.len(who, text) + 0.6);
    // who says it: the mouth moves on it, the others turn to it, and the face goes with the words
    const sp = speakerOf(who, f), o = sp && folkOf(sp), KA = KAEL_ACT[text], M = sp !== K && manner(o, W);
    G.talkSp = sp; G.talker = sp ? { f: sp, until: G.t + (Voice.len(who, text) ? dur : Math.min(dur - 0.25, 0.5 + text.length * 0.048)) } : null;
    if (!who || sp === K) G.lineFace = { face: LINE_FACE[text] || KA?.replace('>', '') || faceFor(text) || 'mask', until: G.t + dur };   /* his own line, or his own thought */
    // the beats of the line, played on whoever says it, or on the one he is talking to while he thinks it. What the
    // line does not write is the person's own manner (MANNER), and a person with none keeps the old open hand
    const who1 = sp && sp !== K ? sp : !sp ? f : null, o1 = who1 && folkOf(who1), beats = who1 ? ACT[text] : null; let bi = 0;
    if (sp && sp !== K) {
      if (o && !o.guard && !turned.has(o)) { turned.set(o, sp.facing); if (sp !== f && !sp.sit && !sp.perch) sp.spin = turnTo(sp, K.pos); }   /* somebody else speaks up: he turns to him */
      if (M) { bizStop(o); touched.add(o); }
      play(sp, o, beats?.[0][1] || faceFor(text) || M?.face, M ? beats?.[0][2] || M.say[i % M.say.length] : beats?.[0][2], beats?.[0][3] || M?.look);
      if (!beats?.[0][1] && !faceFor(text) && !M?.face) cue(sp, { face: undefined });
      if (o && !M && !o.guard && o.pose1 !== 'sit' && !sp.sit && !sp.perch && (text.length > 70 || i % 2)) sp.pose = 'talk';   /* a hand out on the longer lines */
    } else if (f && FM) play(f, fo, beats?.[0][1] || FM.hear[1], beats?.[0][2] || FM.hear[0], beats?.[0][3] || (sp === K ? 'level' : FM.hear[2]));   /* he answers, or thinks: how this one listens */
    { const at = sp && sp !== K ? sp : f; cue(K, { look: at ? () => nodAt(at, sp === K ? K : null) : undefined }); }   /* he looks at whoever is talking, or at the one he came to */
    if (!own && !shots && !W.shotOf) { const want = !sp ? (f && KA?.endsWith('>') ? K : shot) : sp === K ? (f ? K : shot) : o || sp === f ? sp : shot; if (want !== shot) { want === K ? onHim() : onThem(want); shot = want; } }
    if (own) shot = null;
    ui.sub(who, text); W.tap = false;
    const sg = SIGHT.find(x => text.startsWith(x[0])), sOn = sg ? onWord(text, sg[1], dur) : 0, sOff = sg?.[3] ? onWord(text, sg[3], dur) : 1e9; if (sg) ui.loadPlates([sg[2]]); let sN = 0;
    await new Promise(res => { const k = () => {
      if (sg && !sN && G.t - t0 > sOn) { sN = 1; ui.plate(sg[2]); } else if (sN === 1 && G.t - t0 > sOff) { sN = 2; ui.plate(null); }
      if (beats && bi + 1 < beats.length && G.t - t0 > beats[bi + 1][0] * dur) { bi++; const sat = who1.sit; play(who1, o1, beats[bi][1], beats[bi][2], beats[bi][3]); if (sat && !who1.sit && shot === who1) onto(who1, K, 0.3, 1.8, true); }   /* he gets up, and the lens with him */
      if ((W.tap && G.t - t0 > 0.35) || (G.tapAt || 0) > t0 + 0.35 || G.t - t0 > dur) { for (const b of beats?.slice(bi + 1) || []) if (b[2]?.startsWith('stand:')) play(who1, o1, null, b[2]); res(); }   /* tapped on before he was up: he is up */
      else setTimeout(k, 30); }; k(); });
    if (sp && sp !== K && !M) { cue(sp, { face: undefined }); if (o && !o.guard) sp.pose = o.pose1 || null; }
    if (o?.guard) sp.pose = null;
    G.talker = null; ui.sub(null); if (sg) ui.plate(null); await wait(0.12);
  }
  closeTo(null);
  G.talkSp = null; G.lineFace = null; cue(K, null); if (f) cue(f, null);
  for (const o of touched) { cue(o.f, null); o.acting = false; if (!o.f.sit) o.f.pose = o.pose1 || null; }
  if (!--W.talks) { for (const [o, a] of turned) if (!o.guard && !o.still && !o.f.sit && !(W.night && !W.night.stay)) o.f.spin = Math.atan2(Math.sin(a - o.f.facing), Math.cos(a - o.f.facing)); W.turned = null; }   /* and back to what he was doing, the way he was facing */
}
const walkObj = () => { const W = G.walk; if (W.night) return nightObj(W); return !W.wood ? 'Fetch wood from the pile (east). Somebody is sitting on it' : !W.pump ? 'Raise water at the pump house (south-west)' : 'Light the fire'; };
function walkOn() {
  const W = G.walk; if (!W) return; G.mode = 'fight'; W.busy = false; G.cam.zoom = W.night?.stealth ? 1.3 : 0.85; G.cam.yaw = W.night?.keep || W.night?.isle ? 0 : Math.PI - 0.22; G.cam.release(); ui.hud(false);   // the camera from the river side: open water behind the lens, the wood behind the tents
  if (touchy && input.touch) input.mode = 'touch'; input.showTouch(!!input.touch && (input.mode === 'touch' || touchy));
  ui.where(walkObj(), W.night ? W.night.where : 'Day three · House Violet');
  if (G.bookNew) { G.bookNew = 0; saveLedger(G.ledger); ui.pop('ENTERED IN THE ROSTER', innerWidth / 2, innerHeight * 0.3, 'dim'); }
}
async function campDay(day, A) {
  const run = G.run, K = G.kael;
  G.enc = 'walk'; G.foes = []; G.ais = []; G.allies = [];
  G.world.arena = { x: 0, z: 8.2, rx: 11, rz: 4.8 };   // the camp, kept off the tree line
  G.world.campFire('cold'); G.world.camp.day(3); G.world.camp.woodTaken(false); G.world.camp.pump(0, 0);
  // the day's card goes up before the camp's people are built, not after (that was ten seconds of black)
  const dayCard = `<p style="font-style:normal;letter-spacing:.12em;font-size:clamp(11px,1.4vw,15px);opacity:.85">House Violet has not eaten in three days.</p>` + ui.cal(3);
  ui.card(day, `${A.name} · House Violet`, 0, dayCard);
  const B = campBodies(), use = { v0: 0, v1: 0 }, own = await ownBodies(CAMP_FOLK);
  const folk = CAMP_FOLK.map(o => {
    let f; if (own[o.body]) f = own[o.body]; else if (o.body === 't0') f = B.t0; else if (o.body === 't0b') f = B.t0b; else f = B[o.body][use[o.body]++];
    dress(f, ALLY); fresh(f); freshWear(f); f.ai?.drop(); f.ai = null; f.state = 'idle';
    f.pos.set(o.at[0], 0, o.at[1]); f.facing = Math.atan2(o.face[0] - o.at[0], o.face[1] - o.at[1]); f.c.root.visible = true; f.place(); f.anim.replant();
    f.atEase = true; f.folk = true; if (f.c.sockets.blade) f.c.sockets.blade.group.visible = false;   // four practice blades for forty: the camp stands about empty-handed
    const [face1, pose1] = FOLK_REST[o.id] || []; f.pose = pose1 || null;
    f.anim.lame = o.id === 'corin' ? LAME.corin : null;   /* the heel, for anybody who is watching him walk (night twenty-eight) */
    return { ...o, f, n: 0, face1, pose1: BUSINESS[o.id]?.rest || pose1, beat: o.id === 'corin' ? BEAT.corin : null };
  });
  // Thorne is sitting on the wood, as the story finds him
  { const T = folk.find(o => o.id === 'thorne'); if (T) { const f = T.f; f.pos.set(THORNE_SEAT.x, 0, THORNE_SEAT.z); f.facing = THORNE_SEAT.facing; f.place(); f.anim.replant(); f.pose = T.pose1 = 'perch'; f.perch = true; } }
  bizProps(folk); campCloak(folk.find(o => o.id === 'cadv2')?.f);
  /* the twins are built as twins now (Ansa and Oria, char/assay2.js): one face, one dark hair */
  G.walk = { folk, spots: CAMP_SPOTS.map(s => ({ ...s })), wood: false, pump: false, lit: false, near: null, tap: false, busy: true, foe: null, bare: false, undo: () => {} };
  K.pos.set(0.4, 0, 7.6); K.facing = Math.atan2(3.3 - 0.4, 9.6 - 7.6); K.place(); K.anim.replant(); K.anim.cape?.teleport();
  ui.place('Day three', A.name); ui.foe('House Violet', 'Thorne', 'Guard');
  G.cam.cut(closeUp(K, 4.6, 1.8, 0.5), closeUp(K, 3.3, 1.2, 0.2), 9);   /* on him, the river behind: the old shot had a tent across the lens */
  await wait(0.25);
  ui.setVeil(false); await wait(2.8); ui.hideCard(); await wait(0.2);
  { const open = [narrL('I wake with my hand on half a loaf of bread, and for a moment he is still holding out the other half.'), narrL('Forty of us in one House, and every one of them was sent by somebody.')];
    bookStory(G.ledger, 'day3', day, `${A.name} · House Violet`, open); saveLedger(G.ledger); await talkLines(open); }
  walkOn();
}
// where the day wants him next: a gold mark over it, as the story's map marked WOOD, PUMP, FIRE
function walkMark(dt) {
  const W = G.walk;
  if (!W.mark) { W.mark = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), new THREE.MeshBasicMaterial({ color: '#e8c25a', transparent: true, opacity: 0.9, depthTest: false })); W.mark.scale.y = 1.6; W.mark.renderOrder = 5; scene.add(W.mark); }
  const id = W.night ? nightMark(W) : !W.wood ? 'wood' : !W.pump ? 'pump' : 'fire', s = W.spots.find(x => x.id === id), K = G.kael;
  if (!s) { W.mark.visible = false; return; }
  const d = Math.hypot(s.at[0] - K.pos.x, s.at[1] - K.pos.z);
  W.mark.visible = G.mode === 'fight' && !W.foe && d > 1.6;
  W.mark.position.set(s.at[0], G.world.ground(s.at[0], s.at[1]) + 2.3 + Math.sin(G.t * 2.4) * 0.12, s.at[1]); W.mark.rotation.y += dt * 1.6;
}
// what is near him: the nearest of the people and the things, inside arm's length and a step
function walkNear() {
  const W = G.walk, K = G.kael; let best = null, bd = 1e9;
  if (W.run) return null;   // the pole is in both hands
  for (const o of W.folk) { if (o.gone) continue; const d = Math.hypot(o.f.pos.x - K.pos.x, o.f.pos.z - K.pos.z); if (d < 1.7 && d < bd) { bd = d; best = { kind: 'folk', o, label: o.name, verb: 'Talk' }; } }
  for (const s of W.spots) { if (s.hidden) continue; if (s.task && ((s.id === 'wood' && W.wood) || (s.id === 'pump' && W.pump))) continue; const d = Math.hypot(s.at[0] - K.pos.x, s.at[1] - K.pos.z); if (d < 1.5 && d - 0.25 < bd) { bd = d - 0.25; best = { kind: 'spot', o: s, label: s.label, verb: s.verb }; } }
  return best;
}
function walkTick(dt, pressed) {
  const W = G.walk, K = G.kael; if (!W) return;
  beatWalk(W, dt);
  // people stand where they are; he goes round them
  for (const o of W.folk) {
    if (!o.f.c.root.visible || o.f === W.foe) continue;
    const d = K.pos.clone().sub(o.f.pos).setY(0), l = d.length();
    if (l < 0.66 && l > 1e-4) { K.pos.addScaledVector(d, (0.66 - l) / l); K.place(); }
    const near = l < 4.5, sp = G.mode === 'cine' && G.talkSp && G.talkSp !== o.f ? G.talkSp : K; o.f.anim.look = near && !o.guard ? nodAt(sp, o.f) : null;   /* each turns to whoever is talking, and nods on his own words */
    if (!near && !o.guard && !W.foe) {   // out of his reach the camp is not a tableau: a look at a neighbour, at him passing, at nothing (OURS)
      const A = o.amb || (o.amb = { next: G.t + 0.5 + Math.random() * 4, until: 0, at: null });
      if (G.t > A.next) {
        A.next = G.t + 3 + Math.random() * 5; A.until = G.t + 1.2 + Math.random() * 2.4; A.at = null;
        const nb = W.folk.filter(x => x !== o && !x.gone && x.f.c.root.visible && Math.hypot(x.f.pos.x - o.f.pos.x, x.f.pos.z - o.f.pos.z) < 5), r = Math.random();
        if (l < 9 && r < 0.3) A.at = K; else if (nb.length && r < 0.8) A.at = nb[Math.floor(Math.random() * nb.length)].f;
        else A.at = o.f.pos.clone().add(new THREE.Vector3(Math.sin(o.f.facing + (Math.random() - 0.5) * 2.2) * 4, 1.0 + Math.random() * 0.6, Math.cos(o.f.facing + (Math.random() - 0.5) * 2.2) * 4));
      }
      if (G.t < A.until && A.at) o.f.anim.look = A.at.headPos ? A.at.headPos() : A.at;
    }
  }
  if (W.night) nightTick(dt, W.busy || G.mode !== 'fight');
  if (G.walk === W && !W.busy && !W.foe && G.mode === 'fight' && (!W.night || W.night.camp)) G.cam.yaw += (roundBoard(W, G.kael) - G.cam.yaw) * Math.min(1, dt * 2.6);
  if (W.foe) {   // Thorne: blades down, the other way
    const T = W.foe;
    if (T.hp <= 0 && T.state === 'down' && T.t > 1.0 && !W.busy) { W.busy = true; thorneDown(); }
    // knocked down but not out: up again, as in any fight (the camp is not a battle room, so nobody else does this)
    for (const c of [T, K]) if (c.state === 'down' && c.hp > 0 && c.t > 1.1) c.getUp();
    if (K.hp < K.maxHp * 0.25) K.hp = K.maxHp * 0.25;   // a fist fight in his own camp, not the end of him
    if (!W.busy && T.hp > 0) fistTalk(W, T);
    { const [cx, cz] = ROUND.c; for (const c of [T, K]) { const dx = c.pos.x - cx, dz = c.pos.z - cz, d = Math.hypot(dx, dz), v = c.vel; if (d > ROUND.r) { c.pos.x = cx + dx / d * ROUND.r; c.pos.z = cz + dz / d * ROUND.r; const o = (v.x * dx + v.z * dz) / d; if (o > 0) { v.x -= dx / d * o; v.z -= dz / d * o; } } } }   /* the ring of them: nobody backs out of it */
    if (W.round) for (const { o } of W.round) if (o.f !== T) o.f.anim.look = (o.f.pos.x + G.t * 0.35 & 1 ? T : K).headPos();
    return;
  }
  if (W.busy || G.mode !== 'fight') return;
  const n = walkNear(); W.near = n;
  // one prompt object per thing and device, so the button is drawn once and shows the pad's face when a pad is in hand
  const key = n ? n.label + '|' + input.mode + (W.dark ? 'd' : '') + (W.read?.size || 0) : '';
  if (key !== W.pk) { W.pk = key; ui.mode = input.mode; W.prompt = n ? { label: n.label, verb: n.kind === 'spot' && n.o.hold && !n.o.done?.(W) && (!n.o.need || n.o.need(W)) ? 'Hold · ' + n.verb : n.verb } : null; }
  ui.hubPrompt(W.prompt, () => walkAct(W.near));
  if (W.night?.stealth && !W.run && W.pebT <= 0 && pressed.has('kick')) throwPebble();
  // a thing that takes both hands is held, not pressed: the wheel, the pole, the page (the old game's "hold A to work")
  const hs = n && n.kind === 'spot' && n.o.hold && !n.o.done?.(W) && (!n.o.need || n.o.need(W)) ? n.o : null;
  if (hs) {
    const down = input.held('strike') || input.keys.has('Enter') || (input.mode === 'pad' && input.held('jump'));
    pressed.delete('jump'); pressed.delete('strike'); pressed.delete('confirm');
    W.hold = down && W.holdId === hs.id ? W.hold + dt : down ? dt : Math.max(0, W.hold - dt * 2); W.holdId = hs.id;
    if (!W.bar) { W.bar = document.createElement('div'); W.bar.style.cssText = 'position:absolute;left:0;right:0;bottom:0;height:3px;background:rgba(232,194,90,.18);pointer-events:none'; W.bar.innerHTML = '<i style="display:block;height:100%;width:0;background:#e8c25a"></i>'; }
    { const hb = document.getElementById('hubAct'); if (hb && W.bar.parentNode !== hb) { hb.style.position = 'relative'; hb.appendChild(W.bar); } }
    W.bar.style.display = W.hold > 0 ? 'block' : 'none'; W.bar.firstChild.style.width = Math.min(100, W.hold / 1.0 * 100) + '%';
    if (W.hold >= 1.0) { W.hold = 0; W.bar.style.display = 'none'; walkAct(n); }
    walkMark(dt); return;
  }
  W.hold = 0; if (W.bar) W.bar.style.display = 'none';
  // X (or E) acts; A (or Enter) acts too, and then it is not also a jump
  if (n && (pressed.has('strike') || pressed.has('confirm'))) { pressed.delete('jump'); walkAct(n); }
  walkMark(dt);
}
async function walkAct(n) {
  const W = G.walk; if (!n || W.busy) return; W.busy = true;
  const K = G.kael;
  if (W.night) return nightAct(n);
  G.bookCtx = { key: `day3/${n.o.id}`, kind: n.kind === 'folk' ? 'folk' : 'spot', label: n.kind === 'folk' ? n.o.name : n.o.label, where: DAY3_WHERE };
  if (n.kind === 'folk') {
    const o = n.o, set = o.id === 'thorne' && W.wood ? o.after : o.lines[Math.min(o.n, o.lines.length - 1)]; o.n++;
    W.with = o; await talkLines(set, o.f); W.with = null;
    if (o.id.startsWith('vey')) for (const x of W.folk) if (x.id.startsWith('vey')) x.n = o.n;
    return walkOn();
  }
  const s = n.o;
  if (s.id === 'wood') return woodScene();
  if (s.id === 'pump') return pumpScene();
  if (s.id === 'fire') return fireScene();
  const look = new THREE.Vector3(s.at[0], 0, s.at[1]);
  K.facing = Math.atan2(look.x - K.pos.x, look.z - K.pos.z); K.place();
  await talkLines(s.lines);
  walkOn();
}
// the wood, and the boy sitting on it
async function woodScene() {
  const W = G.walk, K = G.kael, T = W.folk.find(o => o.id === 'thorne').f;
  await talkLines([narrL('Somebody cut this before the Assay began and stacked it where the cadets would find it. They have walked past it for three days. One of them is sitting on it.'), sayL('Thorne', 'Hands off, Sorrel. A minor House does not help itself. One was elected captain. One will say when there is to be a fire.'), sayL('Kael', 'You do not know how to make one.'), sayL('Thorne', '...Blades down. The Assayers mark a drawn blade inside one\'s own camp. I shall do this the other way.'), narrL('Forty of them have come out to watch. He takes off his cloak and folds it. He has had a fencing master since he was six. Nobody has ever hit him in the mouth.')], T);
  // he gets up off the wood: a step down from the pile, and he is stood in front of it. His cloak is off, and folded on it
  if (T.anim.cape) {
    T.anim.cape.mesh.layers.disableAll();   /* (the cloth shows whenever its wearer does: its layers are what hides it) */
    if (!T.folded) {   // his cloak, folded in three and dropped: it lies over the logs as cloth does, the gold hem of it uppermost
      const f = T.folded = new THREE.Group(), cl = new THREE.MeshStandardMaterial({ color: '#45308a', roughness: 0.92 }), go = new THREE.MeshStandardMaterial({ color: '#c79a45', roughness: 0.5, metalness: 0.5 });
      const lay = (m, w, h, d, y, z, ry) => { const g = new THREE.BoxGeometry(w, h, d, 16, 1, 18), q = g.attributes.position.array; for (let i = 0; i < q.length; i += 3) { const u = q[i] / w * 2, v = q[i + 2] + z; q[i + 1] += Math.sin(v * 26 + 0.6) * 0.022 + Math.sin(u * 5 + v * 4) * 0.008 - Math.abs(u) ** 4 * 0.035; q[i] += Math.sin(v * 9 + y * 60) * 0.012; } g.computeVertexNormals(); const o = new THREE.Mesh(g, m); o.position.set(0, y, z); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; f.add(o); };
      lay(cl, 0.42, 0.026, 0.5, 0, 0.02, 0.03); lay(cl, 0.38, 0.026, 0.42, 0.028, -0.02, -0.05); lay(cl, 0.34, 0.026, 0.34, 0.055, -0.05, 0.06); lay(go, 0.335, 0.012, 0.028, 0.069, 0.105, 0.06); lay(go, 0.41, 0.012, 0.026, 0.014, 0.255, 0.03); scene.add(f); }
    const w = G.world.camp.woodAt; T.folded.visible = true; const q = CAMP.wood[2], lx = -0.42, lz = 0.6; T.folded.position.set(w[0] + Math.cos(q) * lx + Math.sin(q) * lz, G.world.ground(w[0], w[1]) + 0.47, w[1] - Math.sin(q) * lx + Math.cos(q) * lz); T.folded.rotation.set(1.0, q, 0, 'YXZ');   /* laid down the slope of the pile, beside where he sat */
  }
  if (T.perch) {
    T.perch = false; T.pose = null; T.anim.altRate = 4; const o = W.folk.find(x => x.id === 'thorne'); o.pose1 = 'fold';
    const fw = T.forward(), from = T.pos.clone(), to = from.clone().addScaledVector(fw, 0.55);
    for (let k = 1; k <= 12; k++) { T.pos.lerpVectors(from, to, k / 12); T.place(); await wait(0.035); }
    T.facing = Math.atan2(K.pos.x - T.pos.x, K.pos.z - T.pos.z); T.place(); T.anim.replant(); T.anim.altRate = 0;
  }
  // blades down: both hands empty
  W.bare = true; for (const f of [K, T]) f.bareHands(true);
  dress(T, THORNE); fresh(T); T.ai?.drop();
  T.ai = new FistAI(T, K, THORNE); K.fury = Math.min(K.fury, 60);
  G.foes = [T]; G.ais = [T.ai]; G.ring.all = [T.ai]; G.ring.max = 1; W.foe = T; T.folk = false; T.atEase = false; T.faces = ['stern', 'strain']; G.cue.clear();
  W.felled0 = G.run.felled;   // he is House Violet: not one of Teal's felled
  // the camp comes round to watch; the two of them square up in the middle of it, seen from beside, low
  standRound(true); const [cx, cz] = ROUND.c, sx = Math.cos(CAMP_YAW), sz = -Math.sin(CAMP_YAW);
  for (const [f, s] of [[K, -1], [T, 1]]) { f.pos.set(cx + sx * s * 0.95, 0, cz + sz * s * 0.95); f.facing = Math.atan2(-sx * s, -sz * s); f.state = 'idle'; f.place(); f.anim.replant(); }
  { const p = (b, r, y) => [cx + Math.sin(CAMP_YAW) * b + sx * r, y, cz + Math.cos(CAMP_YAW) * b + sz * r]; ui.sub(null); G.cam.cut([p(4.1, -1.1, 1.15), p(0, 0, 1.12)], [p(3.3, 0.5, 1.0), p(0, 0.05, 1.14)], 2.3); await wait(2.1); if (G.walk !== W) return; }
  ui.where(null); ui.foe('House Violet · elected captain', 'Thorne', 'Guard'); W.said = 0; W.hits = 0;
  ui.sub(null); G.cam.zoom = 0.7; G.cam.pitch = 0.44; G.cam.yaw = CAMP_YAW; startFight(); W.busy = false;
}
// "Forty of them have come out to watch." They stand round it: the ones with names in front, on the camp's side, and the House behind them.
// (OURS: where. On the open ground by the river, away from the board and the tents.) It is also as far as the two of them may go
const ROUND = { c: [3.3, 5.0], r: 2.55 };
function standRound(on) {
  const W = G.walk, [cx, cz] = ROUND.c; if (!W) return;
  if (!on) { if (!W.round) return; for (const q of W.round) { const f = q.o.f; if (q.o.id !== 'thorne') { f.pos.set(q.x, 0, q.z); f.facing = q.a; } f.pose = q.pose; f.anim.altRate = 0; f.anim.look = null; f.place(); f.anim.replant(); } W.round = null; RANKS?.clear(); if (G.chopBlock) G.chopBlock.visible = true; for (const o of W.folk) if (o.id === 'oswin' && o.f.c.sockets.blade) o.f.c.sockets.blade.group.visible = true; return; }
  if (G.chopBlock) G.chopBlock.visible = false; for (const o of W.folk) if (o.id === 'oswin' && o.f.c.sockets.blade) o.f.c.sockets.blade.group.visible = false;   /* he has put it down to come and look */
  const P = ['fold', 'easy', 'fold', 'hug', 'easy', 'fold'], F = W.folk.filter(o => o.f !== W.foe && o.f.c.root.visible && !o.gone), out = []; W.round = W.folk.map(o => ({ o, x: o.f.pos.x, z: o.f.pos.z, a: o.f.facing, pose: o.f.pose }));
  F.forEach((o, i) => { const a = CAMP_YAW + Math.PI + (i - (F.length - 1) / 2) * (3.5 / Math.max(1, F.length - 1)), r = 3.75 + (i % 2) * 0.25, f = o.f; o.bz = null; o.bizFace = null; f.pos.set(cx + Math.sin(a) * r, 0, cz + Math.cos(a) * r); f.facing = Math.atan2(cx - f.pos.x, cz - f.pos.z); f.pose = o.id === 'petra' ? 'slateUp' : o.id === 'cadv2' ? 'hug' : P[i % P.length]; f.place(); f.anim.replant(); });
  buildRanks(); if (RANKS) { for (const q of [...CROWD.v, ...CROWD.t]) q.c.root.visible = false;
    for (let row = 0, n = 0; row < 3; row++) for (let i = 0; i < 13; i++) { const h = Math.sin(row * 7.7 + i * 91.3) * 9731.7, j = h - Math.floor(h), a = CAMP_YAW + Math.PI + (i - 6 + (row % 2) * 0.5 + (j - 0.5) * 0.3) * 0.31, r = 4.65 + row * 0.85 + (j - 0.5) * 0.25, x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r; if (!dry(x, z) || n >= 32) continue; n++; out.push({ ...rankOf('v', n + 2), x, z, yaw: Math.atan2(cx - x, cz - z) + (j - 0.5) * 0.24 }); }
    RANKS.set(out, G.t); }
}
// one of his thoughts for each third of it, the second when he first gets one through, and Thorne answering in the gaps
function fistTalk(W, T) {
  const k = W.said, hp = T.hp / T.maxHp, q = G.t - (W.saidT ?? -9); if (vTalk() || vq.length || q < 0.8 || W.busy) return;
  const mind = [true, W.hits > 0, hp < 0.62, hp < 0.36], his = [hp < 0.9, W.hits > 2, hp < 0.6, hp < 0.36], i = k >> 1;
  if (i > 3 || !(k & 1 ? his : mind)[i]) return;
  if (k & 1) { if (T.state === 'down' || !foeSays(T, FISTS.his[i], 'Thorne')) return; } else say(FISTS.mind[i], 3);
  W.said++; W.saidT = G.t + (k & 1 ? 0.6 : 0.2);
}
// the ones watching: a good one goes through them, the nearest first
function wince(at, big) {
  const W = G.walk; if (!W) return;
  for (const o of W.folk) { if (o.f === W.foe || !o.f.c.root.visible || o.f.sit) continue; const d = o.f.pos.distanceTo(at); setTimeout(() => { if (G.walk === W && W.foe) o.f.anim.hitReact(Math.random() < 0.5 ? 1 : -1, (big ? 0.42 : 0.18) * (0.6 + Math.random() * 0.6)); }, 60 + d * 45); }
  RANKS?.jolt?.(big ? 1 : 0.4); G.jumped = { t: G.t, k: big ? 0.8 : 0.3 };
}
async function thorneDown() {
  const W = G.walk, K = G.kael, T = W.foe;
  G.mode = 'cine'; K.move.set(0, 0); ui.hud(false);
  G.foes = []; G.ais = []; G.ring.all = []; T.ai?.drop(); T.ai = null; W.foe = null; T.folk = true; T.atEase = true; G.run.felled = W.felled0;
  await wait(0.8);
  G.cam.cut(closeUp(T, 2.6, 1.0, 0.6), closeUp(T, 2.2, 0.8, 0.5), 4);
  await talkLines([narrL('He stays down. Not because he has to. Because nobody he knows has ever been knocked down, and he does not know what one does next.'), sayL('Petra', 'House Violet appears to have a new captain. He is the one bleeding less.')]);
  // an armful, off the top
  G.world.camp.woodTaken(true); W.wood = true; K.bareHands(false); K.c.sockets.blade.group.visible = false; K.pos.set(7.95, 0, 6.95);
  const wa = G.world.camp.woodAt; K.facing = Math.atan2(wa[0] - K.pos.x, wa[1] - K.pos.z); K.place();
  G.cam.cut(closeUp(K, 2.4, 0.9, 0.3), closeUp(K, 2.0, 0.7, 0.2), 4);
  await talkLines([narrL('I take an armful of the wood. It smells like nothing in Cinderwell. It smells like the inside of the leaf.')]);
  ui.setVeil(true); await wait(0.6);
  // he gets up, in the end, and stands with the rest; the blades go back on
  W.bare = false; K.bareHands(false); T.bareHands(false); T.c.sockets.blade.group.visible = false; G.cam.zoom = 1; G.cam.pitch = 0.82; standRound(false);
  fresh(T); T.hp = T.maxHp = ALLY.hp; T.state = 'idle'; T.anim.stop?.(0.01);
  const o = W.folk.find(x => x.id === 'thorne'); T.pos.set(5.6, 0, 10.2); T.facing = Math.atan2(3.3 - 5.6, 9.6 - 10.2); T.place(); T.anim.replant();
  o.pose1 = 'slump'; o.face1 = 'worry'; T.pose = 'slump';   /* beaten, he stands with them with the weight gone out of him, and asks the ground (OURS) */
  G.world.campFire('laid');
  ui.setVeil(false);
  walkOn();
}
// the pump house: the only thing in the valley built like home
async function pumpScene() {
  const W = G.walk, K = G.kael, cam = G.world.camp, [px, pz] = cam.pumpAt;
  if (!W.wood) { /* the order of the day is the wood first; the pump will wait */ }
  K.pos.set(-5.08, 0, 11.59); K.facing = Math.atan2(-5.54 - K.pos.x, 11.08 - K.pos.z); K.place(); K.anim.replant();
  G.mode = 'cine';
  // square on the door, wide of him: the lintel and the wheel
  G.cam.cut([[-1.2, 2.1, 14.9], [-5.5, 1.15, 11.2]], [[-1.6, 1.95, 14.4], [-5.5, 1.15, 11.2]], 8);   /* from the river side: the old place for the lens is where Corin stands */
  await talkLines([narrL('A pump house. Dressed stone, a wheel, a gauge. It is the only thing in this valley built like home.'), narrL('Names are cut into the lintel, a row for every Assay. Hundreds. A few have a small gold nail beside them. Most have a line scored through. They keep a Count even here.'), narrL('My hand is flat on the pipe before I think about it.')]);
  // work the wheel: held, it turns and the needle climbs; let go and it falls back
  G.cam.cut([[-2.0, 1.8, 12.6], [-5.4, 1.3, 11.0]], [[-2.3, 1.7, 12.4], [-5.4, 1.3, 11.0]], 4);   /* in on the wheel and the gauge, where the work shows */
  let hm = '';
  const hint = () => { if (hm === input.mode) return; hm = input.mode; ui.sub(null, `Hold ${ui.keys('{strike}', input.mode)} to work the wheel.`, { hint: true }); };
  hint(); input.showTouch(!!input.touch && (input.mode === 'touch' || touchy)); W.work = 0; let turn = 0, lt = G.t;
  // by the clock, not by the tick: about two and a half seconds of holding, whatever the frame rate. X (or E) holds it; A held does too
  await new Promise(res => { const k = () => {
    const dt = Math.min(0.1, G.t - lt); lt = G.t;
    hint(); const on = input.held('strike') || input.held('jump') || W.autoWork; W.work = Math.max(0, Math.min(1, W.work + (on ? 0.4 : -0.2) * dt)); turn += (on ? 5.5 : 0.4) * dt;
    cam.pump(turn, W.work); if (on && (W.cl = (W.cl || 0) + dt) > 0.28) { W.cl = 0; Audio.play('wheel'); } if (on && Math.random() < 0.1) G.fx.steam(new THREE.Vector3(px + 0.5, G.world.ground(px, pz) + 1.4, pz + 0.2), [0, 1, 0], 3);
    if (W.work >= 1) return res(); setTimeout(k, 16); }; k(); });
  ui.sub(null); cam.pump(turn, 1); W.pump = true; Audio.play('water');
  await talkLines([narrL('It draws. The water comes up warm.'), narrL('Warm. There is only one thing under this rock that makes water warm. I know the line. I have bled it.'), narrL('The Assay valley is the roof of Cinderwell. Their children are playing at war on top of Tier Four, and the pump they cannot work is fed off the same Array my tier is rationed from.'), narrL('I stand there with my hand on the pipe and listen. Eleven hundred people, nine floors down. I cannot hear one of them.')]);
  // the rest of the day goes by
  ui.setVeil(true); await wait(0.7); setHour('dusk'); await wait(0.3); ui.setVeil(false);
  walkOn();
}
// the fire: flint off the pump housing, a curl of bark. Strike, strike, and breathe.
async function fireScene() {
  const W = G.walk, K = G.kael, fa = G.world.camp.fireAt;
  if (!(W.wood && W.pump)) { await talkLines([narrL(W.wood ? 'Wood, and no water to cook with. The pump first.' : 'Nine stones and no ash. Nobody here has ever had to light anything.')]); return walkOn(); }
  K.pos.set(2.35, 0, 9.5); K.facing = Math.PI / 2; K.place(); K.anim.replant();
  G.mode = 'cine';
  K.kneel = true; W.bare = true; if (K.c.sockets.blade) K.c.sockets.blade.group.visible = false;   /* down on one knee to it, both hands free */
  G.cam.cut([[4.1, 1.5, 6.0], [2.85, 0.72, 9.6]], [[3.9, 1.35, 6.5], [2.85, 0.68, 9.6]], 7);
  await talkLines([narrL('Flint off the pump housing. A curl of bark. Strike, strike, and breathe.')]);
  const SEQ = 'AABAAB', key = { A: 'strike', B: 'guard' };
  const show = (i) => ui.sub(null, `${[...SEQ].map((c, j) => `<span style="opacity:${j < i ? 1 : 0.4}">${ui.keys('{' + key[c] + '}', input.mode)}</span>`).join(' ')}<br><span style="font-size:.8em;letter-spacing:.2em">STRIKE · STRIKE · BREATHE</span>`, { hint: true });
  W.seq = 0; show(0); input.showTouch(!!input.touch && (input.mode === 'touch' || touchy)); W.reshow = () => show(W.seq);
  await new Promise(res => { W.onKey = (a) => {
    const want = key[SEQ[W.seq]];
    if (a !== 'strike' && a !== 'guard') return;
    if (a === want) { W.seq++; Audio.play(a === 'strike' ? 'flint' : 'breath'); if (a === 'strike') G.fx.sparks(fa.clone().setY(fa.y + 0.15), [0, 1, 0], 10); else G.fx.steam(fa.clone().setY(fa.y + 0.1), [0, 0.6, 0], 4); }
    else W.seq = a === 'strike' ? 1 : 0;   // the breath went out of it: start again
    show(W.seq);
    if (W.seq >= SEQ.length) { W.onKey = null; W.reshow = null; res(); }
  }; });
  ui.sub(null);
  G.world.campFire('lit'); W.lit = true; Audio.play('catch'); ui.flash(); G.fx.sparks(fa.clone().setY(fa.y + 0.3), [0, 1, 0], 30);
  await wait(0.9);
  K.kneel = false; W.bare = false; if (K.c.sockets.blade) K.c.sockets.blade.group.visible = true;
  const P = W.folk.find(o => o.id === 'petra').f, O = W.folk.find(o => o.id === 'oswin').f;
  // they come to it
  for (const [o, at] of [[P, [1.7, 10.4]], [O, [4.9, 10.4]]]) { o.pos.set(at[0], 0, at[1]); o.facing = Math.atan2(fa.x - at[0], fa.z - at[1]); o.place(); o.anim.replant(); }
  await talkLines([narrL('It catches. Seren taught me on a valve block, with ration fuel, when we were nine.'), sayL('Petra', '...It is lit. He has lit it.'), sayL('Oswin', 'How did you learn that, Sorrel?'),
    { title: 'THE FIRE', sub: 'How did you learn that, Sorrel?', choice: [
      { id: 'better', name: 'One was taught by somebody better.', line: null, text: '', then: [sayL('Oswin', 'Then I should like to have met them.'), narrL('No. You would have had her kneel.')] },
      { id: 'cold', name: 'One was cold once.', line: null, text: '', then: [sayL('Petra', 'Nobody is cold. It is not... Well. One supposes somebody must be.'), narrL('She looked at the fire as if it had said something rude.')] }] }], O);
  // forty of them, one at a time: everybody in the camp comes and stands at the fire
  ui.setVeil(true); await wait(0.6);
  const ring = W.folk.filter(o => !o.id.startsWith('vey'));
  for (const o of W.folk) { o.f.spin = 0; o.bz = null; if (o.f.slate && o.id !== 'petra') o.f.slate.visible = false; }
  ring.forEach((o, k) => { const a = Math.PI * 0.15 + (k / ring.length) * Math.PI * 1.7, r = 2.0; o.f.pos.set(fa.x + Math.sin(a) * r, 0, fa.z + Math.cos(a) * r); o.f.facing = a + Math.PI; o.f.sit = true; o.f.place(); o.f.anim.replant(); });   /* and they sit, as the line says */
  for (const o of W.folk) if (o.id.startsWith('vey')) { o.f.c.root.visible = false; o.gone = true; }
  K.pos.set(fa.x + Math.sin(-0.35) * 2, 0, fa.z - 2); K.facing = Math.atan2(fa.x - K.pos.x, fa.z - K.pos.z); K.sit = true; if (K.c.sockets.blade) K.c.sockets.blade.group.visible = false; K.place(); K.anim.replant(); K.anim.cape?.teleport();
  G.cam.cut([[fa.x + 0.4, 3.4, fa.z - 6.6], [fa.x, 0.6, fa.z]], [[fa.x + 0.2, 2.6, fa.z - 5.4], [fa.x, 0.6, fa.z]], 9);   /* a step west, so the back of the board is out of it */
  await wait(0.2); ui.setVeil(false);
  await talkLines([narrL('They came out of the tents one at a time and sat down. Forty of them. Nobody gave an order. By morning they were asking me where to put the pickets.'), narrL('I have thought about it since. They did not follow me because I walked out of the Pairing, or because I put Thorne on the grass. They followed me because I could light a fire. It is the cheapest thing I ever sold them.')]);
  // who he sat down with, after
  const run = G.run; ui.where(null); if (G.walk !== W) return;
  const pick = await choose('DAY THREE', 'He sits down with somebody.', CAMP_SAT);
  run.sat = pick.id; G.ledger.sat = pick.id; saveLedger(G.ledger);   /* remembered at the fire on night twenty-eight */
  // and he does: over to the place beside them, in the gap in the ring (OURS)
  const by = W.folk.find(o => o.id === pick.id)?.f;
  if (by) { ui.setVeil(true); await wait(0.45); const a = Math.atan2(by.pos.x - fa.x, by.pos.z - fa.z) + 0.5; K.pos.set(fa.x + Math.sin(a) * 2, 0, fa.z + Math.cos(a) * 2); K.facing = a + Math.PI; K.place(); K.anim.replant(); K.anim.cape?.teleport(); setTimeout(() => ui.setVeil(false), 120); }
  await talkLines(pick.then, by);
  if (pick.id === 'oswin') { G.mods.maxHp += 10; K.maxHp += 10; K.hp += 10; }
  else if (pick.id === 'petra') { const opts = offer(run, G.ledger); if (opts.length) carry(await choose('A MEMORY COMES BACK', 'Carry one into the war.', opts)); }
  else G.mods.dawnFury = 25;
  campDone();
  await enterRoom(run.i + 1);
}
function campDone() {
  const W = G.walk; if (!W) return;
  G.ins?.drop(); ui.plate(null); G.world.camp.day(0); for (const o of W.folk) if (o.f.anim) o.f.anim.lame = null;
  for (const o of W.folk) { o.f.c.root.visible = false; o.f.anim.look = null; o.f.hp = 0; o.f.folk = false; o.f.sit = false; o.f.pose = null; }
  G.cue.clear(); G.talkSp = null;
  G.kael.sit = false;
  bizClear(W);
  { const T = FOLKF.thorne; if (T?.folded) { T.folded.visible = false; T.anim.cape?.mesh.layers.enable(0); T.anim.cape?.mesh.layers.enable(1); } }   /* and his cloak is his again */
  for (const f of [G.kael, ...W.folk.map(o => o.f)]) f.bareHands(false);
  if (W.round) { standRound(false); G.cam.pitch = 0.82; }
  W.undo(); for (const f of [G.kael]) if (f.c.sockets.blade) f.c.sockets.blade.group.visible = true;
  for (const o of W.folk) if (o.f.c.sockets.blade) o.f.c.sockets.blade.group.visible = true;
  G.world.campFire(null); G.world.camp.woodTaken(false); G.world.camp.pump(0, 0);
  if (W.mark) { scene.remove(W.mark); W.mark.geometry.dispose(); W.mark.material.dispose(); }
  for (const g of W.guards || []) { lampOff(g); scene.remove(g.cone); g.cone.geometry.dispose(); g.cone.material.dispose(); g.f.lockFace = null; g.f.move.set(0, 0); g.f.anim.guard = g.guard0; g.f.c.root.visible = false; }
  if (W.pole) scene.remove(W.pole); if (W.peb) scene.remove(W.peb); W.bar?.remove();
  G.world.moon(1); if (W.night?.isle) { G.world.island.lamps(true); G.world.island.standard(true); G.world.island.sleepers(false); G.world.moon(1); }
  ui.hubPrompt(null); ui.where(null); ui.sub(null);
  G.walk = null; G.foes = []; G.ais = [];
}
// the night before: the fire, or the watch. The two choices, their words and what each gives are as they were; OURS is what is seen:
// who is up, each with his own way of not sleeping, a place left at the fire, the far bank with its lamps, and him in the one or the other
const EVE = { day: 18, camp: true, folk: [
  { id: 'petra', name: 'Petra Lune', body: 'petra', at: [0.95, 8.95], face: [3.3, 9.6], lines: [] },
  { id: 'oswin', name: 'Oswin Hale', body: 'oswin', sit: true, at: [5.3, 10.15], face: [3.3, 9.6], lines: [] },
  { id: 'cadv2', name: 'A cadet', body: 'v1', sit: true, at: [1.35, 10.6], face: [3.3, 9.6], lines: [] },
  { id: 'thorne', name: 'Cassel Thorne', body: 'thorne', at: [6.2, 9.2], face: [3.3, 9.6], lines: [] },
  { id: 'corin', name: 'Corin Ashby', body: 'corin', at: [-1.6, 11.3], face: [2.4, 9.9], lines: [] },
  { id: 'cadv1', name: 'A cadet', body: 'v0', at: [-2.9, 9.6], face: [0.4, 8.8], lines: [] },
] };
const EVE_BIZ = {
  petra: { slate: true, rest: 'slateHug', steps: [['slateHug', 4, 'mask', 2.6, 'fire'], ['slateTap', 1.4, 'mask', 2.6, 'slate']] },
  oswin: { rest: 'sit', steps: [['sit', 5, 'worry', 2.2, 'fire']] },
  thorne: { rest: 'fold', steps: [['fold', 6, 'cool', 2.2, 'fire'], ['fold', 2.4, 'cool', 2.2, 'kael']] },
  corin: { rest: 'fold', steps: [['fold', 3.4, 'cool', 2.6, 'ridge'], ['count', 3, 'cool', 3, 'cache', 'mutter']] },
  cadv1: { rest: 'oil', blade: true, steps: [['oil', 0.7, 'mask', 4, 'blade'], ['oil2', 0.8, 'mask', 4, 'blade']] },
};
async function campNight(day, A) {
  const run = G.run, K = G.kael, FX = 3.3, FZ = 9.6, bd = K.c.sockets.blade;
  G.enc = 'walk'; G.foes = []; G.ais = []; G.allies = [];
  G.world.arena = { x: 0, z: 8.2, rx: 11, rz: 4.8 }; G.world.campFire('lit'); G.world.camp.day(18); G.world.moon(1.7);
  ui.card(day, `${A.name} · House Violet`, 0);
  const folk = await nightFolk(EVE), W = G.walk = { night: EVE, room: G.room, folk, guards: [], spots: [], blocks: [], spawn: [0, 0], look: [FX, FZ], cover: [], read: new Set(), trail: [], busy: true, grace: 1e9, clock: 0, joined: 0, foe: null, tap: false, undo() {} };
  const stand = (x, z, tx, tz) => { K.pos.set(x, 0, z); K.facing = Math.atan2(tx - x, tz - z); K.move.set(0, 0); K.vel.set(0, 0, 0); K.place(); K.anim.replant(); K.anim.cape?.teleport(); }, up = (x, z, h) => [x, G.world.height(x, z) + h, z];
  stand(0.95, 6.2, FX, FZ); G.ease = true; cue(K, { face: 'mask', look: () => BIZ_AT.fire });
  ui.place('Night eighteen', A.name);
  // outside the light, and all of them in it
  G.cam.cut([up(-3.5, 4.6, 2.5), up(2.4, 9.3, 0.95)], [up(-2.7, 5.0, 2.15), up(2.5, 9.3, 0.95)], 8);
  await wait(0.25);
  const inTo = walksUp(K, 2.5, 1.2);   /* he comes up to the edge of the light, and stops there (OURS) */
  ui.setVeil(false); ui.card(day, `${A.name} · House Violet`, 2.4, `<p style="font-style:normal;letter-spacing:.12em;font-size:clamp(11px,1.4vw,15px);opacity:.85">Positions are provisional. Debts are not.</p>` + ui.cal(18, true));
  await wait(3.6); inTo(); G.ease = true;
  // each slip shows what it is: the place they have left at the fire, or the bank and what is on the other side of it
  const views = [
    () => { cue(K, { face: 'mask', look: () => BIZ_AT.fire }); stand(0.6, 6.6, FX, FZ); G.cam.cut([up(6.4, 12.2, 2.0), up(2.7, 8.7, 0.6)], [up(6.0, 11.9, 1.85), up(2.7, 8.7, 0.6)], 9); },
    () => { cue(K, { face: 'set', look: null }); stand(0.1, 6.3, -0.6, -6); G.cam.cut([up(1.9, 9.6, 2.1), up(-0.7, 0, 1.3)], [up(1.5, 9.0, 1.95), up(-0.7, 0, 1.3)], 9); }];
  let seen = -1; const pick = await choose('THE NIGHT BEFORE THE FORD', 'One or the other.', [
    { id: 'fire', name: 'Sit at the fire', line: null, text: 'Half his health comes back.' },
    { id: 'watch', name: 'Keep the watch', line: null, text: 'No rest. A memory comes back instead.' },
  ], (i) => { if (i !== seen && views[i]) { seen = i; views[i](); } }, 'stage');
  ui.setVeil(true); await wait(0.45);
  const v0 = bd?.group.visible;
  if (pick.id === 'fire') {
    // he sits. Nobody says anything; the one next to him moves up
    stand(2.3, 8.15, FX, FZ); K.sit = true; K.anim.altRate = 9; K.anim.force = true; if (bd) bd.group.visible = false; cue(K, { face: 'plain', look: () => BIZ_AT.fire });
    const h0 = Math.round(K.hp), from = K.hp / K.maxHp; K.hp = Math.min(K.maxHp, K.hp + K.maxHp * 0.5);
    G.cam.cut([up(3.7, 12.6, 1.5), up(3.75, 8.4, 0.75)], [up(3.55, 12.1, 1.35), up(3.7, 8.4, 0.75)], 6); await wait(0.5); ui.setVeil(false);
    for (const id of ['oswin', 'petra']) { const o = folk.find(q => q.id === id); if (o) cue(o.f, { look: () => K.headPos() }); }
    await wait(1.5); ui.tally({ title: 'THE NIGHT BEFORE THE FORD', day: `Day ${dayWord(18)}`, place: A.name, rows: [['Health', `${h0} → ${Math.round(K.hp)}`]], bar: [from, K.hp / K.maxHp], seal: false });
    await wait(1.9); G.cam.cut([up(2.25, 10.45, 1.2), up(2.85, 8.15, 0.78)], [up(2.25, 10.2, 1.12), up(2.8, 8.15, 0.8)], 4); cue(K, { face: 'shut' }); await wait(0.7); cue(K, { face: 'soft' }); await wait(1.7); ui.tally(null);
  } else {
    stand(0.1, 6.3, -0.6, -6); cue(K, { face: 'set', look: null });
    G.cam.cut([up(-0.7, 3.2, 1.35), up(1.2, 7.4, 1.3)], [up(-0.5, 3.5, 1.4), up(1.15, 7.4, 1.3)], 7); ui.setVeil(false); await wait(2.4);   /* from the water: his face, and their fire small behind him */
    const opts = offer(run, G.ledger); if (opts.length) carry(await choose('A MEMORY COMES BACK', 'Carry one to the Ford.', opts));
    G.cam.cut([up(1.9, 9.6, 2.1), up(-0.7, 0, 1.3)], [up(2.3, 10.4, 2.5), up(-0.7, 0, 1.4)], 5); await wait(2.2);
  }
  ui.setVeil(true); await wait(0.6);
  K.sit = false; K.anim.altRate = 0; K.anim.force = true; if (bd) bd.group.visible = v0; cue(K, null); if (G.walk === W) campDone(); G.world.camp.day(0); G.world.moon(1);
  await enterRoom(run.i + 1);
}
// ------------------------------------------------------------------------------ the nights between (nights.js)
// He walks, as on day three: only the feet answer, and a press near a thing is a look at it. On the dais two
// Wardens walk their rounds, and what they see they send back to the edge.
const SEE = 3.3, SEE_HALF = 0.62;   // how far a Warden sees, and the half-angle of it (ours)
let GUARDS = null;
async function nightGuards(n) {
  if (!GUARDS) {
    G.waiting = true; const c0 = join(await buildCharacterAsync(WARDEN_POST, { quality: P.char * 0.7 }, SLICE)); G.waiting = false;
    GUARDS = [c0, cloneCharacter(c0)].map(c => {
      const f = new Fighter(c, { scene, world: G.world, fx: G.fx, pos: [0, 0, 60], facing: 0, hp: 100, poise: 40, speed: 3.4, team: 'none', name: 'A Warden' });
      f.trail = G.fx.trail(c.sockets.blade, [1, 1, 1]); f.anim.guard = posesFor(c).post; f.update(1 / 60); chalked(f); c.root.visible = false; return f; });
    warmAll();
  }
  return GUARDS.slice(0, n);
}
const nightObj = (W) => W.night.obj(W), nightMark = (W) => W.night.mark(W);
let KESTREL_F = null;
const NIGHT_FACE = { petra: 'mask', oswin: 'worry', corin: 'cool', merrow: 'sly', cadt1: 'stern', cadv1: 'worry', cadv2: 'worry', lucan: 'mask' };   /* the face each of them waits with */
// a hand lamp: a cage, a cap, a ring to carry it by; it hangs from his fist and swings a little behind his step
const LAMP_ARM = { p: [0.2, -0.2, 0.36], aim: [0.05, -0.25, 0.97], up: [-0.98, 0.1, 0.05], pole: [0.7, -0.7, -0.2] };
function handLamp() {
  const g = new THREE.Group(), br = new THREE.MeshStandardMaterial({ color: '#8e6235', metalness: 0.7, roughness: 0.45 }), add = (geo, m, y, x = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
  add(new THREE.TorusGeometry(0.045, 0.006, 5, 14), br, -0.045); add(new THREE.ConeGeometry(0.075, 0.06, 10), br, -0.115); add(new THREE.CylinderGeometry(0.062, 0.07, 0.025, 10), br, -0.29);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; add(new THREE.CylinderGeometry(0.005, 0.005, 0.15, 4), br, -0.21, Math.cos(a) * 0.056, Math.sin(a) * 0.056); }
  add(new THREE.SphereGeometry(0.043, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffe2a0' }), -0.21); return bakeStill(g);
}
const _lh = new THREE.Vector3();
function lampTick(g) { g.lamp.visible = g.f.c.root.visible; if (!g.lamp.visible) return; g.f.c.bones.handL.getWorldPosition(_lh); const y = g.f.facing, sp = Math.min(1, g.f.anim.speed / 1.5), s = Math.sin(G.t * 6.5 + g.i) * 0.1 * sp; g.lamp.position.set(_lh.x + Math.sin(y) * 0.05, _lh.y - 0.02, _lh.z + Math.cos(y) * 0.05); g.lamp.rotation.set(s, y, 0, 'YXZ'); }
const lampOff = (g) => { scene.remove(g.lamp); g.lamp.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); };
// the people of a night in the camp: each on his mark, with the thing he does there
async function nightFolk(N) {
  const B = campBodies(), use = { v0: 0, v1: 0 };
  const own = await ownBodies(N.folk);   /* those with a face of their own */
  const folk = N.folk.map(o => {
    const f = own[o.body] ? own[o.body] : o.body === 't0' ? B.t0 : o.body === 't0b' ? B.t0b : B[o.body][use[o.body]++];
    dress(f, ALLY); fresh(f); freshWear(f); f.ai?.drop?.(); f.ai = null; f.state = 'idle'; f.anim.override = null;
    f.pos.set(o.at[0], 0, o.at[1]); f.facing = Math.atan2(o.face[0] - o.at[0], o.face[1] - o.at[1]); f.c.root.visible = true; f.place(); f.anim.replant();
    f.anim.lame = o.id === 'oswin' ? LAME.oswin : o.id === 'corin' ? LAME.corin : null; o.beat = N.day === 28 ? BEAT[o.id] : null;
    f.atEase = !o.sit; f.sit = !!o.sit; f.folk = true; f.pose = null; if (f.c.sockets.blade) f.c.sockets.blade.group.visible = false;
    return { ...o, f, n: 0, gone: !o.lines, fol: 0 };
  });
  { const T = bizTable(N); if (T) { for (const o of folk) { o.face1 = NIGHT_FACE[o.id]; const B = T[o.id]; if (B) { o.pose1 = B.rest; o.f.pose = B.rest; if (B.rest.startsWith('sit')) { o.f.sit = false; o.f.perch = true; } } } bizProps(folk, T); } if (N.day === 28) campCloak(folk.find(o => o.id === 'cadv1')?.f); }
  return folk;
}
async function nightRoom(room) {
  const N = NIGHTS[room.id], K = G.kael, [ox, oz] = N.keep ? [KEEP.x, KEEP.z] : N.isle ? G.world.island.at : [0, 0], at = ([x, z]) => [x + ox, z + oz];
  G.enc = 'walk'; G.foes = []; G.ais = []; G.allies = [];
  ui.card(N.card[0], 'Calling them up', 0);
  let folk = [], guards = [];
  if (N.camp) {
    G.world.arena = { x: 0, z: 8.2, rx: 11, rz: 4.8 }; G.world.campFire('lit'); G.world.camp.day(N.day); G.world.moon(1.7);
    folk = await nightFolk(N);
  }
  if (N.isle) { G.world.island.sleepers(!!N.sleepers); G.world.moon(2.3); }
  if (N.arena) G.world.arena = { x: ox + N.arena[0], z: oz + N.arena[1], rx: N.arena[2], rz: N.arena[3] };
  if (N.kestrel) {
    if (!KESTREL_F) {
      G.waiting = true; const c = join(await buildCharacterAsync(KESTREL_STACK, { quality: P.char * 0.75 }, SLICE)); G.waiting = false;
      const f = KESTREL_F = new Fighter(c, { scene, world: G.world, fx: G.fx, pos: [0, 0, 60], facing: 0, hp: 100, poise: 40, speed: 3, team: 'none', name: 'The apprentice' });
      f.trail = { on: false }; f.anim.guard = posesFor(c).stand; f.update(1 / 60); chalked(f); c.root.visible = false; warmAll();
    }
    const f = KESTREL_F; fresh(f); f.ai = null; f.state = 'idle'; f.folk = true; f.c.root.visible = false;
    folk.push({ id: 'kestrel', name: 'The apprentice', f, gone: true, lines: N.kestrel.after });
  }
  if (N.guards) {
    const fs = N.guardsFrom === 'teal' ? G.pool.slice(0, N.guards.length) : await nightGuards(N.guards.length);
    guards = N.guards.map((g, i) => {
      const f = fs[i], route = g.route.map(([x, z, w]) => [x + ox, z + oz, w]);
      if (N.guardsFrom === 'teal') { dress(f, ALLY); freshWear(f); f.ai?.drop(); f.speedMax = 3.4; }
      fresh(f); f.ai = null; f.state = 'idle'; f.folk = true; f.c.root.visible = true;
      const guard0 = f.anim.guard; if (N.guardsFrom === 'teal') f.anim.guard = posesFor(f.c).post || guard0;
      const geo = new THREE.BufferGeometry(), v = [0, 0, 0], ix = [], S = 14;
      for (let k = 0; k <= S; k++) { const a = -SEE_HALF + (k / S) * SEE_HALF * 2; v.push(Math.sin(a) * SEE, 0, Math.cos(a) * SEE); if (k) ix.push(0, k, k + 1); }
      geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.setIndex(ix);
      const cone = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#ffd08a', transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide })); cone.renderOrder = 4; scene.add(cone);
      const lamp = handLamp(); scene.add(lamp);   // the lamp he carries, held out ahead of him: what it lights is what he sees
      f.anim.guard = { ...f.anim.guard, L: LAMP_ARM, gripL: 1 };
      return { f, route, i: 1, wait: 0, alert: 0, cone, lamp, guard0 };
    });
    folk.push(...guards.map((g, i) => ({ id: 'warden' + i, f: g.f, guard: true, gone: true })));
  }
  ui.hideCard();
  G.walk = { night: N, room, folk, guards, spots: N.spots.map(s => ({ ...s, at: at(s.at) })), blocks: (N.blocks || []).map(([x, z, r, low]) => [x + ox, z + oz, r, low]), spawn: at(N.spawn), look: at(N.face),
    cover: [...(N.blocks || []).map(([x, z, r, low]) => [x + ox, z + oz, r, low]), ...(N.keep ? [] : G.world.blockers.filter(b => Math.hypot(b[0] - ox, b[1] - oz) < 22))].filter(b => b[2] >= 0.5 && !b[3]),
    pebT: 0, peb: null, hold: 0, holdId: null,
    read: new Set(), joined: 0, caught: 0, grace: 1.5, trail: [], dark: false, run: false, clock: 0, tries: 0, at, near: null, tap: false, busy: true, foe: null, bare: false, undo() {} };
  nightPlace();
  ui.place(...N.place);
  const sp = G.walk.spawn, lk = G.walk.look, dx = lk[0] - sp[0], dz = lk[1] - sp[1], dl = Math.hypot(dx, dz) || 1;
  { /* behind him and off his shoulder, far enough back that all of him is in it and the place he is looking at is beyond */
    const from = (b, s, h) => [sp[0] - dx / dl * b + dz / dl * s, h, sp[1] - dz / dl * b - dx / dl * s];
    G.cam.cut([from(9.5, 2.4, 5.2), [lk[0], 1.2, lk[1]]], [from(7.4, 1.9, 3.9), [lk[0], 1.2, lk[1]]], 13); }
  const keeper = (v) => { const f = KESTREL_F, [px, pz] = ISLAND.riser, l = Math.hypot(px, pz), ux = px / l, uz = pz / l; if (!f || (!v && !f.c.root.visible)) return; f.c.root.visible = v; if (!v) { f.pose = null; f.anim.guard = posesFor(f.c).stand; return; }
    f.pos.set(ox + px + ux * 0.46 - uz * 0.12, 0, oz + pz + uz * 0.46 + ux * 0.12); f.facing = Math.atan2(-ux, -uz); f.anim.guard = { ...posesFor(f.c).stand, spine: [7, 0, 0], neck: [6, 0, 0], head: [10, 0, 8], R: { p: [-0.1, -0.1, 0.36], aim: [0.1, 1, 0.15], up: [0, -0.12, 0.99], pole: [-0.7, -0.6, 0] }, gripR: 0.04 }; f.anim.look = null; f.place(); f.anim.replant(); };
  // the island: the stack as he speaks of who keeps it, then his own face
  const shots = room.id === 'island' ? [null,
    () => { keeper(true); G.cam.cut([[ox + 1.2, 2.3, oz + 8.2], [ox - 1.6, 2.2, oz]], [[ox - 0.6, 1.9, oz + 5.6], [ox - 2.3, 1.75, oz + 0.8]], 9); },   /* the apprentice at the pipe, one hand flat on it, as he says it */
    () => { keeper(false); G.cam.cut(closeUp(K, 2.5, 0.85, 0.12), closeUp(K, 1.9, 0.5, 0.04), 5); }] : null;
  await wait(0.25);
  let inTo = null; { const n = G.world.inside ? 0 : wayOut(K.pos.x, K.pos.z, K.facing + Math.PI, 3.2, false); if (n > 1.4) inTo = walksUp(K, Math.min(n, 3.0), 1.3); }   /* the last of the way to where he can see it from (OURS) */
  ui.setVeil(false); ui.card(N.card[0], N.card[1], 2.8, ui.cal(N.day, true));
  await wait(3.0); inTo?.();
  bookStory(G.ledger, 'n:' + room.id, N.card[0], N.card[1], N.open); saveLedger(G.ledger);
  if (N.open.length) await talkLines(N.open, null, shots);
  if (N.kestrel) keeper(false);
  walkOn();
  if (N.toast) { const W = G.walk, off = (ms) => setTimeout(() => { if (G.walk === W && G.mode === 'fight') ui.sub(null); }, ms); ui.sub(null, N.toast, { hint: true }); off(5200);
    if (N.hint) setTimeout(() => { if (G.walk === W && G.mode === 'fight' && !W.busy) { ui.sub(null, N.hint, { hint: true }); off(6000); } }, 5600);
    if (N.stealth) setTimeout(() => { if (G.walk === W && G.mode === 'fight' && !W.busy) { ui.mode = input.mode; ui.sub(null, `${ui.btn('kick')} throw a pebble · hold ${ui.btn('strike')} to work · watch the lamps turn`, { hint: true }); off(6500); } }, 5600); }
}
// him at the edge, and the Wardens at the head of their rounds
function nightPlace() {
  const W = G.walk, K = G.kael;
  K.state = 'idle'; K.action = null; K.vel.set(0, 0, 0); K.move.set(0, 0);
  K.pos.set(W.spawn[0], 0, W.spawn[1]); K.facing = Math.atan2(W.look[0] - W.spawn[0], W.look[1] - W.spawn[1]); K.place(); K.anim.replant(); K.anim.cape?.teleport();
  for (const g of W.guards) { const r = g.route; g.i = 1; g.wait = 0; g.alert = 0; g.lure = null; g.f.lockFace = null; g.f.vel.set(0, 0, 0); g.f.pos.set(r[0][0], 0, r[0][1]); g.f.facing = Math.atan2(r[1][0] - r[0][0], r[1][1] - r[0][1]); g.f.place(); g.f.anim.replant(); }
}
// something solid between the lamp and him: a tent, a crate, the stack
function covered(W, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1e-6;
  for (const [cx, cz, r] of W.cover) { const t = Math.max(0, Math.min(1, ((cx - ax) * dx + (cz - az) * dz) / l2)); if (t > 0.05 && t < 0.95 && Math.hypot(ax + dx * t - cx, az + dz * t - cz) < r * 0.8) return true; }
  return false;
}
// a pebble, thrown the way he is facing: whoever is near where it lands goes to look
function throwPebble() {
  const W = G.walk, K = G.kael, fw = [Math.sin(K.facing), Math.cos(K.facing)];
  if (!W.peb) { W.peb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.045, 0), new THREE.MeshStandardMaterial({ color: '#8d877a', roughness: 0.9 })); scene.add(W.peb); }
  const y0 = K.pos.y + 1.3, tx = K.pos.x + fw[0] * 5.5, tz = K.pos.z + fw[1] * 5.5, ty = G.world.inside ? 0 : G.world.ground(tx, tz);
  W.pebT = 2.5; W.pebF = { t: 0, from: [K.pos.x + fw[0] * 0.3, y0, K.pos.z + fw[1] * 0.3], to: [tx, ty + 0.04, tz] }; W.peb.visible = true; Audio.play('jump', 0.4);
}
function pebbleTick(dt) {
  const W = G.walk, F = W.pebF; W.pebT -= dt; if (!F) return;
  F.t += dt; const u = Math.min(1, F.t / 0.55);
  W.peb.position.set(F.from[0] + (F.to[0] - F.from[0]) * u, F.from[1] + (F.to[1] - F.from[1]) * u + Math.sin(u * Math.PI) * 1.1, F.from[2] + (F.to[2] - F.from[2]) * u);
  if (u >= 1) { W.pebF = null; Audio.play('hit', 0.35); G.fx.sparks(new THREE.Vector3(...F.to), [0, 1, 0], 4);
    for (const g of W.guards) if (Math.hypot(g.f.pos.x - F.to[0], g.f.pos.z - F.to[2]) < 7.5) g.lure = { x: F.to[0], z: F.to[2], t: 0 }; }
}
// the lens stands south of him; when the stack comes between them it goes round, to whichever side he is on, and comes back
// and in the camp, round the Assayers' board: the lens is on its blind side, and it hid whoever stood reading it
const CAMP_YAW = Math.PI - 0.22;
function roundBoard(W, K) {
  const dx = CAMP.board[0] - K.pos.x, dz = CAMP.board[1] - K.pos.z, d = Math.hypot(dx, dz); if (d > 3) { W.bside = 0; return CAMP_YAW; }
  let to = Math.atan2(dx, dz) - CAMP_YAW; to = Math.atan2(Math.sin(to), Math.cos(to)); const off = Math.asin(Math.min(0.95, 1.35 / Math.max(1.4, d)));
  if (Math.abs(to) >= off) return CAMP_YAW;
  W.bside = W.bside || (to <= 0 ? 1 : -1); return CAMP_YAW + Math.max(-1, Math.min(1, to + W.bside * off)) * Math.min(1, 3 - d);
}
function roundStack(W, K) {
  const [ox, oz] = G.world.island.at, x = K.pos.x - ox, z = K.pos.z - oz;
  if (z > -0.6) { W.side = 0; return 0; }
  if (!W.side || Math.abs(x) > 1.6) W.side = x >= 0 ? 1 : -1;
  const d = Math.hypot(x, z), to = Math.atan2(-x, -z), off = Math.asin(Math.min(0.95, 2.5 / Math.max(2.6, d)));   /* the bearing of the stack from him, and how wide it is */
  const y = W.side > 0 ? Math.max(0, to + off) : Math.min(0, to - off);
  return Math.max(-1.1, Math.min(1.1, y)) * Math.min(1, (-z - 0.6) / 1.2);
}
function nightTick(dt, paused) {
  const W = G.walk, N = W.night, K = G.kael;
  for (const b of W.blocks) { const dx = K.pos.x - b[0], dz = K.pos.z - b[1], l = Math.hypot(dx, dz), r = b[2] + 0.28; if (l < r && l > 1e-4) { K.pos.x += dx / l * (r - l); K.pos.z += dz / l * (r - l); K.place(); } }
  W.grace -= dt; if (!paused) pebbleTick(dt);
  if (W.charged && !paused && Math.hypot(K.pos.x - STACK.x, K.pos.z - STACK.z) > STACK.edge - 0.45) return stackEnd();
  if (W.run && !paused) {   // the standard in his hands, and the stack relighting
    const c0 = Math.ceil(W.clock); W.clock -= dt;
    if (Math.ceil(W.clock) !== c0) { ui.where(N.obj(W), N.where); if (W.clock < 3) Audio.play('heart'); }
    if (N.home(K.pos.x - W.at([0, 0])[0], K.pos.z - W.at([0, 0])[1])) return nightHome();
    if (W.clock <= 0) return nightLate();
  }
  if (W.pole) { W.pole.position.set(K.pos.x + Math.sin(K.facing + 1.3) * 0.32, K.pos.y, K.pos.z + Math.cos(K.facing + 1.3) * 0.32); W.pole.rotation.y = K.facing + 1.6; }
  if (N.isle && W.room?.kind !== 'stack') G.cam.yaw += (roundStack(W, K) - G.cam.yaw) * Math.min(1, dt * 2.6);
  for (const g of W.guards) {
    const f = g.f, c = g.cone;
    c.visible = !paused; c.position.set(f.pos.x, f.pos.y + 0.04, f.pos.z); c.rotation.y = f.facing;
    if (paused) { f.move.set(0, 0); continue; }
    if (g.lure) {   // a pebble: he goes to see, stands over it a while, and goes back to his round
      const L = g.lure, lx = L.x - f.pos.x, lz = L.z - f.pos.z, ld = Math.hypot(lx, lz); L.t += dt;
      if (ld > 0.9 && L.t < 5 && !L.at) { f.lockFace = null; f.move.set(lx / ld * 0.5, lz / ld * 0.5); }
      else { L.at = (L.at || 0) + dt; f.move.set(0, 0); f.lockFace = (f.lockFace || new THREE.Vector3()).set(L.x, 0, L.z); if (L.at > 2.4) { g.lure = null; f.lockFace = null; } }
    }
    const [tx, tz, hold] = g.route[g.i], dx = tx - f.pos.x, dz = tz - f.pos.z, d = Math.hypot(dx, dz);
    if (g.lure) { /* his round waits */ }
    else if (d < 0.25) {   // at a corner: a breath, already turning to the next leg
      f.move.set(0, 0); g.wait += dt; const nx = g.route[(g.i + 1) % g.route.length];
      f.lockFace = (f.lockFace || new THREE.Vector3()).set(nx[0], 0, nx[1]);
      if (g.wait > hold) { g.wait = 0; g.i = (g.i + 1) % g.route.length; f.lockFace = null; }
    } else { f.move.set(dx / d * 0.42, dz / d * 0.42); g.stuck = Math.hypot(f.pos.x - (g.px ?? 1e9), f.pos.z - (g.pz ?? 1e9)) < dt * 0.3 ? (g.stuck || 0) + dt : 0; g.px = f.pos.x; g.pz = f.pos.z; if (g.stuck > 1.5) { g.stuck = 0; g.i = (g.i + 1) % g.route.length; } }
    const kx = K.pos.x - f.pos.x, kz = K.pos.z - f.pos.z, kd = Math.hypot(kx, kz) || 1e-4;
    const seen = W.grace < 0 && (kd < 0.85 || (kd < SEE && (kx * Math.sin(f.facing) + kz * Math.cos(f.facing)) / kd > Math.cos(SEE_HALF) && !covered(W, f.pos.x, f.pos.z, K.pos.x, K.pos.z)));
    g.alert = seen ? g.alert + dt : Math.max(0, g.alert - dt * 2);
    c.material.color.set(g.alert > 0 ? '#ff7a4a' : '#ffd08a'); c.material.opacity = g.alert > 0 ? 0.34 : 0.16;
    if (g.alert > 0.3) return nightCaught(g);
  }
  if (N.camp) {
    // those who have fallen in walk where he walked
    const t = W.trail, l = t[t.length - 1];
    if (!l || Math.hypot(K.pos.x - l[0], K.pos.z - l[1]) > 0.4) { t.push([K.pos.x, K.pos.z]); if (t.length > 200) t.shift(); }
    for (const o of W.folk) {
      if (!o.fol || paused) { if (!o.beat || paused) o.f.move.set(0, 0); continue; }
      const p = t[Math.max(0, t.length - 1 - o.fol * 3)], dx = p[0] - o.f.pos.x, dz = p[1] - o.f.pos.z, d = Math.hypot(dx, dz);
      if (d > 0.45 && Math.hypot(K.pos.x - o.f.pos.x, K.pos.z - o.f.pos.z) > 1.1) { const m = Math.min(1, 0.3 + d * 0.35); o.f.speedMax = K.speedMax * 0.98; o.f.move.set(dx / d * m, dz / d * m); } else o.f.move.set(0, 0);
    }
  }
}
async function nightCaught(g) {
  const W = G.walk, N = W.night, k = W.caught++;
  W.busy = true; for (const q of W.guards) { q.f.move.set(0, 0); q.cone.visible = false; }
  Audio.play('hit'); ui.flash(); G.cam.shake(0.25);
  if (N.guardsFrom === 'teal') for (const q of W.guards) if (q !== g) q.f.spin = turnTo(q.f, G.kael.pos);   /* one shouts and they all come round */
  await talkLines([sayL(N.who, N.caught[k % N.caught.length]), narrL(N.caughtNarr[k >= 2 ? 1 : 0])], g.f);
  if (G.walk !== W) return;
  ui.setVeil(true); await wait(0.5);
  for (const q of W.guards) q.f.spin = 0;
  nightPlace(); W.grace = 1.5;
  ui.setVeil(false); walkOn();
}
// him, stood at a thing and thinking about it: from beside him, off the shoulder that is not against a wall (the stack day)
function thinkShot(f) {
  const h = eyeOf(f), c = [f.pos.x - STACK.x, f.pos.z - STACK.z], fx = Math.sin(f.facing), fz = Math.cos(f.facing), s = G.world.inside === 'stack' && c[0] * fz - c[1] * fx > 0 ? -1 : 1;
  const at = (b, sd, dy) => [h.x + fx * b + fz * sd * s, h.y + dy, h.z + fz * b - fx * sd * s];
  return [[at(0.55, 1.75, 0.04), at(0.05, 0, -0.1)], [at(0.5, 1.45, 0.02), at(0.05, 0, -0.08)], 6];
}
async function nightAct(n) {
  const W = G.walk, N = W.night, K = G.kael;
  { const o = n.o, sc = W.room.kind === 'stack' ? 'stack' : W.room.id; G.bookCtx = { key: `${sc}/${o.id}`, kind: n.kind === 'folk' ? 'folk' : 'spot', label: n.kind === 'folk' ? o.name : o.label, where: sc === 'stack' ? STACKDAY.place.join(' · ') : bookWhere(N) }; }
  if (n.kind === 'folk') {
    const o = n.o; await talkLines(o.lines, o.f); if (G.walk !== W) return;
    o.gone = true; W.read.add(o.id); if (W.circle) W.circled = true;
    if (!N.stay && !o.fol) { o.fol = ++W.joined; o.pose1 = o.f.pose = o.id === 'petra' ? 'slateDown' : null; }   // spoken to, they fall in behind him (not on a night where they keep their places)
    return walkOn();
  }
  const s = n.o, back = () => G.walk === W && walkOn();
  K.facing = Math.atan2(s.at[0] - K.pos.x, s.at[1] - K.pos.z); K.place();
  if (s.done?.(W)) { if (s.doneLines.length) await talkLines(s.doneLines); return back(); }
  if (s.need && !s.need(W)) { await talkLines(s.early); return back(); }
  if (s.then === 'charge') return stackCharge(s);
  if (s.heart) Audio.play('heart');
  if (s.sit) {   /* he sits down at it: the fire between him and the lens, the camp behind */
    K.pos.set(s.at[0], 0, s.at[1] - 0.25); K.facing = Math.atan2(3.3 - K.pos.x, 9.6 - K.pos.z); K.sit = true; K.place(); K.anim.replant(); if (K.c.sockets.blade) K.c.sockets.blade.group.visible = false;
    G.cam.cut([[3.1, 2.3, 12.9], [K.pos.x, 0.75, K.pos.z]], [[3.2, 1.5, 12.0], [K.pos.x, 0.8, K.pos.z]], 30);   /* from between the two tents */
  }
  if (W.room.kind === 'stack') stackSights(s);
  if (s.scene === 'valve') valveScene(s); if (s.scene === 'pole') poleScene(s);
  await talkLines(s.lines, null, W.room.kind === 'stack' && s.id !== 'camp' ? [null, () => G.cam.cut(...thinkShot(K))] : undefined); if (G.walk !== W) return;
  W.shotOf = null; W.after1?.(); W.after1 = null; W.read.add(s.id);
  if (s.then === 'dark') { nightDark(); await wait(1.4); await talkLines(s.after); if (G.walk !== W) return; }
  if (s.then === 'run') nightRun();
  if (s.then === 'climb') return stackClimb();
  if (s.then === 'circle') return lampCircle();
  if (s.then === 'name') return lampName();
  if (s.exit) return nightOut(s);
  walkOn();
  if (s.then === 'run') { ui.sub(null, 'RUN. The ford.', { hint: true }); setTimeout(() => { if (G.walk === W && G.mode === 'fight') ui.sub(null); }, 2600); }
}
const RING_STANCE = { petra: 'slateDown', oswin: null, corin: 'slateClutch', merrow: 'fold', cadv1: 'hug' };   /* round the fire: her slate under her arm, him standing on the leg, him holding on to his tally (OURS, from what is said there) */
// night twenty-eight: he has seen enough, and calls them to the fire. All of them, standing
async function lampCircle() {
  const W = G.walk, N = W.night, K = G.kael, sat = G.run.sat ?? G.ledger.sat, FX = 3.3, FZ = 9.6;
  G.mode = 'cine'; ui.where(null); ui.hubPrompt(null); ui.setVeil(true); await wait(0.6); if (G.walk !== W) return;
  W.circle = true;
  for (const o of W.folk) {
    if (o.ring) { o.f.move.set(0, 0); o.f.vel.set(0, 0, 0); o.f.pos.set(o.ring[0], 0, o.ring[1]); o.f.facing = Math.atan2(FX - o.ring[0], FZ - o.ring[1]); o.f.place(); o.f.anim.replant(); }
    const L = N.ring[o.id]; o.lines = L ? L(sat) : null; o.gone = !L;
    if (o.id in RING_STANCE) { o.bz = null; o.mutter = false; o.bizFace = null; o.pose1 = o.f.pose = RING_STANCE[o.id]; o.f.anim.altRate = 0; }
  }
  for (const s of W.spots) { if (s.id === 'fire') { s.then = 'name'; s.verb = 'Say the name'; s.need = null; } else if (s.ringLines) s.lines = s.ringLines; else s.hidden = true; }
  lampCrowd(true, { c: [FX, FZ], r: [5.1, 6.6], taken: W.folk.filter(o => o.ring && !o.gone).map(o => o.ring).concat([N.ringSpawn]) });
  const [sx, sz] = N.ringSpawn; K.pos.set(sx, 0, sz); K.facing = Math.atan2(FX - sx, FZ - sz); K.place(); K.anim.replant(); K.anim.cape?.teleport();
  // from behind him, wide: the fire, and everybody round it on their feet
  const dx = FX - sx, dz = FZ - sz, l = Math.hypot(dx, dz), from = (b, sd, h) => [sx - dx / l * b + dz / l * sd, h, sz - dz / l * b - dx / l * sd];
  G.cam.cut([from(6.6, 2.2, 4.6), [FX, 1.2, FZ]], [from(5.2, 1.8, 3.6), [FX, 1.2, FZ]], 8);
  await wait(0.2); ui.setVeil(false); await wait(3.2); if (G.walk !== W) return;
  walkOn();
}
// "Forty of them round the fire. Thirty Teal at the edge of the light, not sitting." The rest of House Violet stand round
// it behind the ones he can speak to, and Teal stands further out. Clones of the cadet lines, posed once and left standing
// (a draw each, nothing per frame). Ours: how many, and where; canon is the forty and the thirty, on their feet.
let CROWD = null;
function buildCrowd() {
  if (CROWD) return; const n = qName === 'mobile' ? 5 : 10;
  CROWD = { v: [], t: [] }; const sash = G.house; if (sash) housePool(null);   /* the crowd is Violet and Teal, whoever has come for the valley that day */
  for (const [key, pool, off] of [['v', G.vpool, 2], ['t', G.pool, 5]]) {
    const cut = () => {   /* (cut from them with nothing of the day's on them) */
    const base = [...(key === 'v' ? G.vmore || [] : []), ...pool.slice(0, 2).map(f => f.c)].filter(Boolean); if (!base.length) return;
    for (let i = 0; i < n; i++) {
      const c = cloneCharacter(base[i % base.length]), hc = i < base.length && key === 'v' ? null : new THREE.Color(HAIR[(i * 5 + off) % HAIR.length]);
      if (hc) dye(c, hc);
      if (i >= base.length) ownHead(c, base, i + off);
      if (c.sockets.blade) c.sockets.blade.group.visible = false;
      if (qName === 'mobile') c.root.traverse(o => { o.castShadow = false; });   /* phones: the ones at the back of the ring cast no shadow */
      scene.add(c.root); c.root.visible = false; const an = new Animator(c, { scene, cape: false }); const Ps = posesFor(c);
      { const E = easy(Ps), O = key === 'v' ? ['folded', 'behind', 'hip', 'belt', 'shift', 'hip', 'clasped'] : ['belt', 'shift', 'folded', 'clasped', 'hip', 'behind']; const p = E[O[i % O.length]]; CROWD[key].push({ c, an, pose: p, more: restless(p, i % 2 ? 1 : -1), ph: (i * 0.618 + (key === 'v' ? 0 : 0.37)) % 1, due: i * 0.013, temper: (key === 'v' ? ['steady', 'drilled', 'restless', 'nervous', 'curious', 'tired', 'nervous'] : ['restless', 'curious', 'steady', 'nervous', 'tired', 'drilled'])[i % O.length] }); }
    }
    }; const [q0, q1] = pool; const one = () => q1?.kit ? q1.kit.bare(cut) : cut(); if (q0?.kit) q0.kit.bare(one); else one();
  }
  if (sash) housePool(sash);
}
// the ranks behind them (char/ranks.js): each figure is a cadet of the crowd, stood in a pose and gathered into one still body
let RANKS = null;
function buildRanks() {
  buildCrowd(); if (RANKS || !CROWD.v.length || !CROWD.t.length) return; const figs = {}, cell = qName === 'mobile' ? 0.0405 : 0.028;
  for (const [key, list] of [['v', CROWD.v], ['t', CROWD.t]]) for (const [j, q] of list.slice(0, key === 'v' ? 4 : 2).entries()) {
    const was = q.c.root.visible; q.c.root.visible = true; const parts = sift(q.c, { skip: q.c.sockets.blade?.group, cell }), Ps = posesFor(q.c), stand = (pose) => { q.an.override = pose; q.an.force = true; q.an.replant?.(); q.an.update(1 / 60); q.an.update(1 / 60); },
      take = (k, pose, more) => { stand(pose); const g = figs[k] = figure(q.c, parts); more?.forEach((o, i) => { stand(o); also(g, i ? 'posC' : 'posB', q.c, parts); }); return g; };
    q.c.root.position.set(0, -50, 0); q.c.root.rotation.set(0, 0, 0); q.an.rig.ground = () => -50;
    { const E = easy(Ps), O = key === 'v' ? [['shift', 'folded'], ['behind', 'hip'], ['belt', 'folded'], ['clasped', 'shift']][j] : j ? ['clasped', 'belt'] : ['shift', 'folded']; O.forEach((o, i) => take(key + (j + i * (key === 'v' ? 4 : 2)), E[o], restless(E[o], (i + j) % 2 ? 1 : -1)).userData.side = (i + j) % 2 ? 1 : -1); }
    if (j < 2)
    take(key + 'r' + j, { ...Ps.stand, spine: [-4, j ? 6 : -4, 0], head: [-10, 0, 0], R: handAt([-0.13, 0.56, 0.1], [0.05, 1, 0.05], [0, 0, 1], [-1, 0.1, 0.1]), gripR: 1 });   /* a fist up */
    if (key === 't' && !j) for (let i = 0; i < 4; i++) take('tw' + i, { ...runPose(q.c.def, i / 4, 1.5), spine: [7, 0, 0], neck: [-2, 0, 0], head: [-3, 0, 0], R: handAt([-0.2, -0.5, [0.18, 0, -0.18, 0][i]], [0.05, -1, 0.3], [1, 0, 0], [-0.4, 0, -0.9]), L: handAt([0.2, -0.5, [-0.18, 0, 0.18, 0][i]], [-0.05, -1, 0.3], [-1, 0, 0], [0.4, 0, -0.9]), gripR: 0.5, gripL: 0.5 });
    q.an.override = q.pose; q.c.root.visible = was;
  }
  RANKS = makeRanks(scene, figs, { max: 80, shadows: qName !== 'mobile', height: (x, z) => G.world.height(x, z),
    sun: (x, z) => { const l = G.world.light, f = G.world.fire, d = f && f.I > 5 && l.sun.intensity < 1 ? Math.hypot(x - f.x, z - f.z) : 99;
      if (d < 13) return { x: (f.x - x) / d, y: 0.5, z: (f.z - z) / d, I: 2.2 - d * 0.12 };   /* at night round a fire, away from the fire */ return { x: l.sunDir.x, y: l.sunDir.y, z: l.sunDir.z, I: l.sun.intensity }; },
    also: () => qName === 'mobile' ? [...CROWD.v, ...CROWD.t].filter(q => q.c.root.visible).map(q => q.c.root.position) : [],   /* the full bodies in front of them, which throw none of their own on a phone */
    room: (x, z, dx, dz, L) => G.world.inside === 'keep' ? Math.min(L, ((dx > 0 ? KEEP.x + KEEP.hw + 1.0 - x : x - KEEP.x + KEEP.hw + 1.0)) / Math.max(0.01, Math.abs(dx))) : L });   /* up on the keep a shadow stops at the wall */
}
// somewhere a person can stand: out of the water, and not in a tent or a tree
const dry = (x, z, pad = 0.36) => G.world.inside ? G.world.walkable(x, z) : G.world.waterDepth(x, z) < 0.02 && !G.world.blockers.some(b => Math.hypot(b[0] - x, b[1] - z) < b[2] + pad);
const rankOf = (team, i, up) => ({ k: team + (up && i % 4 ? 'r' + (i % 2) : (i * 7 + (i >> 2)) % (team === 'v' ? 8 : 4)), s: 0.95 + ((i * 37) % 11) * 0.009, w: 0.97 + ((i * 13) % 7) * 0.01, shade: 0.82 + ((i * 29) % 9) * 0.03, ph: ((i * 61) % 97) / 97, lift: up ? 5.2 : 0 });
// one of the full bodies of the crowd, stood somewhere
const stood = (q, x, z, yaw) => { CROWD.pairs = null; q.w = 0; q.on = q.to0 = null; q.c.root.visible = true; q.c.root.position.set(x, G.world.height(x, z), z); q.c.root.rotation.y = yaw; q.an.override = q.pose; q.an.force = true; q.an.replant?.(); q.an.update(1 / 60); q.an.update(1 / 60); };
// Whoever is talking, for the ones who are only standing there to turn to (OURS). One thing for as long as it is the same person; when
// nobody is, and he walks by in front of them, it is him
const HEARD = { f: null, at: null }, WALKED = { at: new THREE.Vector3(), d: 0 };
function heard() {
  const f = G.talkSp || (G.talker && G.talker.until > G.t ? G.talker.f : null), on = f && f.c?.root.visible && f.pos ? f : null;
  if (on !== HEARD.f) { HEARD.f = on; HEARD.at = on ? new THREE.Vector3() : null; HEARD.t = G.t; }
  if (on) HEARD.at.copy(on.headPos ? on.headPos() : on.pos); return HEARD.at;
}
// and they do not stand there like the ones carved on the dais. Each waits in his own way (char/manners.js), looks round at who is
// speaking when he gets to it, and says something low to the one beside him when nobody is; ten times a second and never all on the one frame
function crowdTick(dt) {
  if (!CROWD || dt <= 0) return; let all = null; const sp = heard(), K = G.kael, by = !sp && G.walk && G.mode === 'fight' && K.vel.lengthSq() > 0.5; WALKED.at.copy(K.pos).y += 1.6;
  for (const q of [...CROWD.v, ...CROWD.t]) {
    if (!q.c.root.visible || (q.an.override !== q.now && q.an.override !== q.pose)) continue; q.due -= dt; if (q.due > 0) continue; q.due += 0.1; if (q.due < 0) q.due = 0.1;
    if (!CROWD.pairs) {   /* who stands beside whom */
      all = [...CROWD.v, ...CROWD.t].filter(o => o.c.root.visible); CROWD.pairs = 1; for (const o of all) o.mate = null;
      all.forEach((o, i) => { if (o.mate) return; let best = null, d0 = 1.55; const P = o.c.root.position; for (const m of all) { if (m === o || m.mate) continue; const M = m.c.root.position, d = Math.hypot(M.x - P.x, M.z - P.z), a = Math.atan2(M.x - P.x, M.z - P.z), side = (v) => Math.abs(Math.sin(a - v)); if (d < d0 && side(o.c.root.rotation.y) > 0.6 && side(m.c.root.rotation.y) > 0.6) { d0 = d; best = m; } } if (best) { o.mate = best; best.mate = o; o.pair = best.pair = i + 1; o.first = true; best.first = false; } });
    }
    const T = Math.floor(G.t * 12) / 12, R = q.c.root, eye = _eye.copy(R.position); eye.y += 1.6; const near = by && q.temper !== 'drilled' && Math.hypot(K.pos.x - eye.x, K.pos.z - eye.z) < 3.8;
    heeds(q, sp && HEARD.f.c !== q.c ? sp : near ? WALKED.at : null, eye, R.rotation.y, G.t, 0.1);
    const [a, b] = drift(T, q.ph), hush = sp ? 1 : 0; let p = a > 0.002 ? lerpPose(q.pose, q.more[0], a * (1 - q.w)) : b > 0.002 ? lerpPose(q.pose, q.more[1], b) : q.pose;
    p = waits(p, q, T, { hush, free: q.w < 0.25 }); if (q.w > 0.004) p = turned(p, q.y, q.p, q.w);
    const m = !hush && q.w < 0.1 && q.mate?.c.root.visible ? mutters(q.pair, q.first, T) : null;
    if (m) { const M = q.mate.c.root.position, y = Math.atan2(M.x - R.position.x, M.z - R.position.z) - R.rotation.y, d = Math.atan2(Math.sin(y), Math.cos(y)) * 57.3, s = d < 0 ? -1 : 1; p = addPose(turned(p, d, 5, m.w), { spine: [0, 0, -m.lean * s], neck: [m.nod * 0.4, 0, -m.lean * 0.4 * s], head: [m.nod, 0, 0] }, 1); }
    if (G.jumped && G.t - G.jumped.t < 1.7) p = starts(p, q, G.t - G.jumped.t, G.jumped.k);
    q.now = q.an.override = p; q.an.force = true; q.an.update(0.1);
  }
}
const _eye = new THREE.Vector3();
// Called out behind him: n of them in ranks at his back (or anywhere `at` says), facing `yaw`. The first few are the full bodies
function muster({ n = 70, teal = 0.43, at = G.kael.pos, yaw = G.kael.facing, near = 2.6, wide = 11, gap = 0, up = false, front = true, face = null, ok = null } = {}) {
  buildRanks(); if (!RANKS) return; const fx = Math.sin(yaw), fz = Math.cos(yaw), sx = fz, sz = -fx, out = [], use = { v: 0, t: 0 }; let made = 0;
  for (let r = 0; r < 14 && made < n; r++) { const cols = Math.floor((wide * (0.62 + r * 0.09)) / 1.02);
    for (let c = 0; c <= cols && made < n; c++) {
      const h = Math.sin(r * 12.9 + c * 78.2) * 43758.5, j = h - Math.floor(h), u = (c - cols / 2) * 1.02 + (r % 2) * 0.5 + (j - 0.5) * 0.34, b = near + r * 1.12 + Math.abs(u) * 0.05 + ((j * 7) % 1) * 0.3;
      if (gap && Math.abs(u) < gap) continue; const x = at.x - fx * b + sx * u, z = at.z - fz * b + sz * u; if (!dry(x, z) || (ok && !ok(x, z))) continue;
      const team = ((made * 0.618) % 1) < teal ? 't' : 'v', way = (face ? Math.atan2(face.x - x, face.z - z) : yaw) + (j - 0.5) * 0.3, q = front && !up && r < 2 && CROWD[team][use[team]]; made++;
      if (q) { use[team]++; stood(q, x, z, way); continue; }
      out.push({ ...rankOf(team, made, up), x, z, yaw: way });
    } }
  for (const key of ['v', 't']) for (let k = use[key]; k < CROWD[key].length; k++) CROWD[key][k].c.root.visible = false;
  RANKS.set(out, G.t); return out.length;
}
// Day forty (OURS: where they stand, their banners): two Houses drawn up on the far bank with the river in front of them, a gap between the two.
// 'all': both, in full. 'wait': what is seen of them while it is fought. 'second': the other House has come over. 'go': what is left of them walks off
let HOSTS = null;
function hostBanner(col) {
  const g = new THREE.Group(), pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 3.7, 6), new THREE.MeshStandardMaterial({ color: '#3c2d20', roughness: 0.9 })); pole.position.y = 1.85; g.add(pole);
  const geo = new THREE.PlaneGeometry(0.95, 1.5, 6, 6), P = geo.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i) / 0.95 + 0.5, v = 0.5 - P.getY(i) / 1.5; P.setZ(i, Math.sin(u * 4.2 + v * 2.2) * 0.09 * u); if (v > 0.99) P.setY(i, P.getY(i) + (Math.abs(u - 0.5) < 0.2 ? 0.22 : 0)); } geo.computeVertexNormals();
  const cl = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, roughness: 0.85, side: THREE.DoubleSide })); cl.position.set(0.5, 2.85, 0); g.add(cl);
  const bar = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.12), new THREE.MeshStandardMaterial({ color: '#d8b04a', roughness: 0.6, metalness: 0.3, side: THREE.DoubleSide })); bar.position.set(0.5, 3.52, 0.012); g.add(bar); g.traverse(m => { m.castShadow = true; }); return g;
}
function twoHouses(how) {
  buildRanks(); if (!RANKS) return;
  if (!how) { if (HOSTS) for (const b of HOSTS) b.visible = false; return; }
  if (!HOSTS) {
    const red = new THREE.Color('#a8343a'), blue = new THREE.Color(SECOND), lum = (c) => Math.max(c.r, c.g, c.b);
    const dye = (sh) => (r, g, b, x, y) => { const arm = Math.abs(x) > 0.165 && Math.abs(x) < 0.34 && y > 1.27 && y < 1.53; if (arm && Math.min(r, g, b) > 0.35) { const k = Math.max(r, g, b) * 0.62 / lum(sh); return [sh.r * k, sh.g * k, sh.b * k]; } if (!(g > r * 1.25 && b > r * 1.15)) return null; const c = red, k = Math.max(g, b) / lum(c) * 0.72; return [c.r * k, c.g * k, c.b * k]; };
    RANKS.dye('t', 'h', dye(red)); RANKS.dye('t', 'i', dye(blue));
    HOSTS = [['#a8343a', -7.4], ['#a8343a', -3.6], [SECOND, 2.0], [SECOND, 5.6]].map(([c, x]) => { const b = hostBanner(c); b.position.set(x, G.world.height(x, -10.2), -10.2); b.userData.second = c === SECOND; scene.add(b); return b; });
  }
  for (const q of [...CROWD.v, ...CROWD.t]) q.c.root.visible = false;
  const out = [], n = how === 'all' ? 36 : qName === 'mobile' && how !== 'go' ? 0 : 13;   /* a phone does not draw them while it is fought: the camera looks down, and hardly ever sees that bank */
  for (const [team, cx] of [['h', -5.4], ['i', 3.9]]) { if (team === 'i' && how === 'second') continue; let made = 0;
    for (let r = 0; r < 6 && made < n; r++) for (let c = 0; c < 8 && made < n; c++) { const h = Math.sin(r * 12.9 + c * 78.2 + cx) * 43758.5, j = h - Math.floor(h), u = (c - 3.5) * 0.98, x = cx + u + (r % 2) * 0.45 + (j - 0.5) * 0.26, z = -9.0 - r * 1.1 - ((j * 7) % 1) * 0.3; if (!dry(x, z)) continue; made++;
      const p = { ...rankOf('t', made), x, z, yaw: Math.atan2(-x * 0.4, 9) + (j - 0.5) * 0.24, walk: team + 'w' }; p.k = team + p.k.slice(1); if (how === 'go') p.to = [x + (cx < 0 ? -1.5 : 1.5), z - 12, 1.15 + j * 0.2, j * 1.4 + (5 - r) * 0.3]; out.push(p); } }
  for (const b of HOSTS) b.visible = how !== 'go' && !(b.userData.second && how === 'second');
  if (out.length) RANKS.set(out, G.t); else RANKS.clear();
}
// his own, out of the way of the lens while it looks at him (with no lens named, all of them); put back by what it returns
function partAllies(...cuts) {
  const gone = G.allies.filter(f => f.c.root.visible && (!cuts.length || cuts.some(([p, l]) => { const dx = l[0] - p[0], dz = l[2] - p[2], L = dx * dx + dz * dz || 1, u = Math.max(-0.1, Math.min(0.9, ((f.pos.x - p[0]) * dx + (f.pos.z - p[2]) * dz) / L)); return Math.hypot(f.pos.x - p[0] - dx * u, f.pos.z - p[2] - dz * u) < 1.15; })));
  for (const f of gone) f.c.root.visible = false; return () => { for (const f of gone) f.c.root.visible = true; };
}
// Teal's people, over the ford and up into the camp after their standard
function crossing(n = 30) {
  buildRanks(); if (!RANKS) return; for (const q of [...CROWD.v, ...CROWD.t]) q.c.root.visible = false;
  const out = []; for (let i = 0; i < n; i++) { const r = rankOf('t', i), c = i % 5, w = Math.floor(i / 5), h = Math.sin(i * 12.9) * 43758.5, j = h - Math.floor(h), x = -3.4 + c * 1.55 + (j - 0.5) * 0.7, z = 0.6 - w * 1.75 - ((j * 7) % 1) * 0.9; out.push({ ...r, x, z, yaw: 0, to: [x * 0.8 + 1.4, 5.6 - w * 0.2, 0.9 + j * 0.15, 0] }); }
  RANKS.set(out, G.t);
}
// nobody of the crowd in the way of a lens that goes from a to b looking at c
function partCrowd(a, b, c, r = 0.75) {
  const near = (x, z) => [a, b].some(p => { const dx = c[0] - p[0], dz = c[2] - p[2], L = dx * dx + dz * dz, u = Math.max(-0.1, Math.min(0.8, ((x - p[0]) * dx + (z - p[2]) * dz) / L)); return Math.hypot(x - p[0] - dx * u, z - p[2] - dz * u) < r; });
  if (CROWD) for (const q of [...CROWD.v, ...CROWD.t]) if (q.c.root.visible && near(q.c.root.position.x, q.c.root.position.z)) q.c.root.visible = false;
  if (RANKS?.on) RANKS.set(RANKS.who().filter(q => !near(q.x, q.z)), G.t);
}
function lampCrowd(on, ring) {
  if (!on) { banks(false); if (CROWD) for (const q of [...CROWD.v, ...CROWD.t]) q.c.root.visible = false; if (RANKS?.on) { RANKS.clear(); G.world.camp.taken('teal', false); } return; }
  buildRanks();
  const [FX, FZ] = ring.c, use = { v: 0, t: 0 };
  for (let i = 0; i < 48; i++) {
    const row = i % 2, key = row ? 't' : 'v'; if (use[key] >= CROWD[key].length) continue;
    const a = (i / 24) * Math.PI * 2 + row * 0.13 + Math.sin(i * 2.3) * 0.05, r = ring.r[row] + Math.sin(i * 1.7) * 0.25;
    const x = FX + Math.sin(a) * r, z = FZ + Math.cos(a) * r;
    if (ring.taken.some(t => Math.hypot(t[0] - x, t[1] - z) < 1.3) || (ring.edge ? !dry(x, z) : !G.world.walkable(x, z))) continue;
    const q = CROWD[key][use[key]++]; CROWD.pairs = null; q.w = 0; q.on = q.to0 = null; q.c.root.visible = true;
    q.c.root.position.set(x, G.world.height(x, z), z); q.c.root.rotation.y = Math.atan2(FX - x, FZ - z) + Math.sin(i * 3.1) * 0.2;
    q.an.override = q.pose; q.an.force = true; q.an.replant?.(); q.an.update(1 / 60); q.an.update(1 / 60);
  }
  for (const key of ['v', 't']) for (let k = use[key]; k < CROWD[key].length; k++) CROWD[key][k].c.root.visible = false;
  // and the rest of the count: forty of Violet round it, thirty of Teal behind them at the edge of the light
  if (RANKS) { const more = [], want = { v: 40 - use.v - ring.taken.length, t: 30 - use.t }, r0 = Math.max(...ring.r) + 0.8;
    for (let row = 0; row < 5; row++) { const r = r0 + row * 0.95, m = Math.floor(r * 6.28 / 0.98); for (let i = 0; i < m; i++) { const key = want.v > 0 ? 'v' : 't'; if (want[key] <= 0) break; const h = Math.sin(row * 7.7 + i * 91.3) * 9731.7, j = h - Math.floor(h), a = (i * 0.618 % 1) * Math.PI * 2 + row * 0.4, R = r + (j - 0.5) * 0.35, x = FX + Math.sin(a) * R, z = FZ + Math.cos(a) * R;
      if (!dry(x, z) || more.some(q => Math.hypot(q.x - x, q.z - z) < 0.72)) continue; want[key]--; more.push({ ...rankOf(key, more.length + 3), x, z, yaw: Math.atan2(FX - x, FZ - z) + (j - 0.5) * 0.3 }); } }
    RANKS.set(more, G.t); }
}
// the name, said at the fire. The right one is fought there; a wrong one is fought on the ridge, against three
async function lampName() {
  const W = G.walk, N = W.night, K = G.kael, run = G.run, FX = 3.3, FZ = 9.6;
  K.facing = Math.atan2(FX - K.pos.x, FZ - K.pos.z); K.place();
  { const fw = K.forward(), sd = new THREE.Vector3(fw.z, 0, -fw.x), at = (b, s2, h) => [K.pos.x - fw.x * b + sd.x * s2, h, K.pos.z - fw.z * b + sd.z * s2];
    G.cam.cut([at(5.2, 1.3, 3.9), [FX, 1.1, FZ]], [at(4.4, 1.1, 3.4), [FX, 1.1, FZ]], 14); }   /* over the heads of whoever stands behind him */
  await talkLines(N.name); if (G.walk !== W) return;
  run.lamp = W.named || 'corin';
  const wrong = run.lamp !== 'corin', nx = run.rooms[run.i + 1];
  if (wrong && nx?.set === 'lamp') nx.arena = BOSSES.lamp.wrong.arena;
  Audio.play(wrong ? 'lose' : 'heart');
  ui.sub(null, wrong ? N.named.wrong : N.named.right, { hint: true }); await wait(3.4); ui.sub(null);
  nightOut({});
}
// the wheel: his hand on the pipe first, and a voice behind him. He does not turn round
function valveScene(s) {
  const W = G.walk, N = W.night, K = G.kael, o = W.folk.find(x => x.id === 'kestrel'), v = G.world.island.pumpAt;
  K.pos.set(s.at[0], 0, s.at[1]); K.facing = Math.atan2(v[0] - s.at[0], v[1] - s.at[1]); K.place(); K.anim.replant();
  const fw = [Math.sin(K.facing), Math.cos(K.facing)], b = N.kestrel.behind, sd = [fw[1], -fw[0]];
  o.f.pos.set(K.pos.x - fw[0] * b + sd[0] * 0.9, 0, K.pos.z - fw[1] * b + sd[1] * 0.9); o.f.facing = K.facing; o.f.c.root.visible = true; o.f.place(); o.f.anim.replant(); o.f.anim.look = K.headPos();
  // the round is elsewhere while they talk: no picket stood at her back, hearing every word (OURS)
  for (const g of W.guards) if (Math.hypot(g.f.pos.x - K.pos.x, g.f.pos.z - K.pos.z) < 9) g.f.c.root.visible = false;
  // over her shoulder, on his back and the wheel: he does not turn round
  const y = K.pos.y, p = (d, w, h) => [K.pos.x - fw[0] * d + sd[0] * w, y + h, K.pos.z - fw[1] * d + sd[1] * w], at = [K.pos.x + fw[0] * 0.3, y + 1.2, K.pos.z + fw[1] * 0.3];
  const back = () => G.cam.cut([p(3.9, 0.15, 2.25), at], [p(3.5, 0.1, 2.1), at], 30); back();
  // from the wheel, looking back: his face to the wall near the lens, hers behind him, and she is the one who can see nothing of it;
  // then her alone, and his hand (OURS)
  const tall = camera.aspect < 0.8, w2 = tall ? 0.86 : 0.42, d2 = tall ? 1.3 : 0.75;   /* on a phone held upright there is room for one of them: her */
  const two = () => G.cam.cut([p(-0.25, -1.5, 1.72), p(d2, w2, 1.5)], [p(-0.2, -1.3, 1.7), p(d2, w2 + 0.03, 1.5)], 14);
  const her = () => G.cam.cut([p(0.2, -0.32, 1.62), p(1.5, 0.94, 1.5)], [p(0.3, -0.2, 1.6), p(1.5, 0.94, 1.5)], 12);   /* from by his shoulder: from the other side a tread of the stack's stair stood out of her mouth */
  const him = () => G.cam.cut([p(-0.55, -1.15, 1.7), p(0, 0, 1.62)], [p(-0.5, -1.0, 1.7), p(0, 0, 1.62)], 8);
  const L = s.lines, T = L.find(x => x.choice).choice, say = (k) => L[k][1]; W.shotOf = {};
  const put = (fn, ...t) => { for (const x of t) W.shotOf[x] = fn; };
  put(two, say(2), say(3), say(6)); put(her, say(4), say(8)); put(him, say(5), say(7));
  put(her, T[0].then[1][1], T[1].then[1][1]); put(back, T[0].then[0][1], T[1].then[0][1]); put(him, T[0].then[2][1]); put(two, T[0].then[3][1]);
}
// their standard: both hands on the pole; then down among the ones asleep, all of them breathing together (the words are the
// scene's; that the picture goes there on them is OURS)
function poleScene(s) {
  const W = G.walk, K = G.kael, I = G.world.island, st = I.stdAt, bd = K.c.sockets.blade, b0 = bd?.group.visible;
  const d = Math.hypot(st[0] - s.at[0], st[1] - s.at[1]) || 1, f = [(st[0] - s.at[0]) / d, (st[1] - s.at[1]) / d], r = [f[1], -f[0]];
  K.pos.set(st[0] - f[0] * 0.47, 0, st[1] - f[1] * 0.47); K.facing = Math.atan2(f[0], f[1]); K.place(); K.anim.replant(); K.pose = 'pole'; K.holding = true; if (bd) bd.group.visible = false;
  const y = K.pos.y, p = (a, b, h) => [st[0] + f[0] * a + r[0] * b, y + h, st[1] + f[1] * a + r[1] * b], q = (x, h, z) => [I.at[0] + x, y + h, I.at[1] + z];
  W.shotOf = { [s.lines[0][1]]: () => G.cam.cut([p(0.75, 1.25, 1.18), p(-0.18, 0, 1.36)], [p(0.62, 1.02, 1.3), p(-0.18, 0, 1.42)], 5),
    [s.lines[1][1]]: () => { W.breath = G.t; G.cam.cut([q(12.3, 1.7, -1.5), q(10.3, 0.1, 2.6)], [q(12.0, 1.35, -1.0), q(10.3, 0.1, 2.5)], 9); } };
  for (const g of W.guards) if (Math.hypot(g.f.pos.x - st[0], g.f.pos.z - st[1]) < 9) g.f.c.root.visible = false;
  // he stands where his two hands are on it, whatever the pose makes of his reach
  const hp = new THREE.Vector3(), hq = new THREE.Vector3(), B = K.c.bones, grip = () => { if (G.t - t0 > 1.6) return; B.fI2R ? B.fI2R.getWorldPosition(hp) : B.handR.getWorldPosition(hp); (B.fI2L || B.handL).getWorldPosition(hq); hp.add(hq).multiplyScalar(0.5); K.pos.x += (st[0] - hp.x) * 0.3; K.pos.z += (st[1] - hp.z) * 0.3; K.place(); }, t0 = G.t;
  const t = setInterval(() => { if (G.walk !== W) { K.holding = false; K.pose = null; I.breathe(0); if (bd) bd.group.visible = b0; return clearInterval(t); } grip(); I.breathe(W.breath ? 0.5 - 0.5 * Math.cos((G.t - W.breath) * 1.75) : 0); }, 30);
  W.after1 = () => { clearInterval(t); I.breathe(0); for (const g of W.guards) g.f.c.root.visible = true; K.pose = null; K.holding = false; if (bd) bd.group.visible = b0; };
}
// the lamps go out, one after another. The picket at the standard goes to see why; the others are tired
function nightDark() {
  const W = G.walk, K = G.kael, I = G.world.island;
  for (const g of W.guards) g.f.c.root.visible = true;   /* (valveScene sent the near ones off) */
  W.dark = true; I.lamps(false); Audio.play('wheel'); W.grace = 3; W.spawn = W.at(W.night.respawn);
  const g = W.guards.pop(); if (g) { lampOff(g); g.f.c.root.visible = false; g.f.move.set(0, 0); g.f.anim.guard = g.guard0; scene.remove(g.cone); W.folk = W.folk.filter(o => o.f !== g.f); g.f.folk = false; g.f.hp = 0; }
  for (const q of W.guards) q.route = q.route.map(([x, z, w]) => [x, z, w * 1.6]);
  const o = W.folk.find(x => x.id === 'kestrel');
  if (o) {   /* she takes the wheel he has left, with her face to the gauge, and does not turn round to him: "One is watching a gauge." */
    o.gone = false; o.still = true; o.pose1 = o.f.pose = 'crane'; o.face1 = 'keen'; const v = I.pumpAt, a = K.facing; o.f.pos.set(K.pos.x + Math.cos(a) * 0.8, 0, K.pos.z - Math.sin(a) * 0.8); o.f.facing = Math.atan2(v[0] - o.f.pos.x, v[1] - o.f.pos.z); o.f.place(); o.f.anim.replant(); }
  const c = I.at;
  G.cam.cut([[c[0] + 9, K.pos.y + 9, c[1] + 12], [c[0], 1, c[1]]], [[c[0] + 7, K.pos.y + 7.5, c[1] + 10], [c[0], 1, c[1]]], 9);
}
// the pole in both hands, and a quarter of a minute
function nightRun() {
  const W = G.walk, N = W.night;
  W.run = true; W.clock = N.clock(W.tries); W.grace = 1e9;
  for (const g of W.guards.splice(0)) { lampOff(g); g.f.c.root.visible = false; g.f.move.set(0, 0); g.f.anim.guard = g.guard0; scene.remove(g.cone); W.folk = W.folk.filter(o => o.f !== g.f); g.f.folk = false; g.f.hp = 0; }
  G.world.island.standard(false);
  if (!W.pole) {
    const g = new THREE.Group(), pm = new THREE.MeshStandardMaterial({ color: '#3c2d20', roughness: 0.9 });
    const po = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 3.0, 6), pm); po.position.y = 1.6; po.castShadow = true; g.add(po);
    const cl = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), new THREE.MeshStandardMaterial({ color: '#23807a', side: THREE.DoubleSide, roughness: 0.85 })); cl.position.set(0.42, 2.6, 0); g.add(cl);
    const bs = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshStandardMaterial({ color: '#e8c25a', metalness: 0.8, roughness: 0.35 })); bs.position.y = 3.14; g.add(bs);
    g.rotation.z = 0.12; scene.add(g); W.pole = g;
  }
}
async function nightLate() {
  const W = G.walk, N = W.night, K = G.kael, n = ++W.tries, s = W.spots.find(x => x.id === 'std');
  W.busy = true; Audio.play('lose'); ui.flash(); G.world.island.lamps(true, true);
  await talkLines([narrL(N.late[0]), narrL(N.late[n > 1 ? 2 : 1])]); if (G.walk !== W) return;
  ui.setVeil(true); await wait(0.4);
  G.world.island.lamps(false); K.state = 'idle'; K.vel.set(0, 0, 0); K.pos.set(s.at[0], 0, s.at[1]); K.facing = Math.atan2(W.spawn[0] - K.pos.x, W.spawn[1] - K.pos.z) ; K.place(); K.anim.replant(); K.anim.cape?.teleport();
  W.clock = N.clock(n); ui.setVeil(false); walkOn();
}
async function nightHome() {
  const W = G.walk, N = W.night, K = G.kael;
  W.run = false; W.busy = true; K.move.set(0, 0);
  G.world.island.lamps(true, true); Audio.play('water');
  const c = G.world.island.at;
  G.cam.cut([[K.pos.x + 2.6, K.pos.y + 2.0, K.pos.z + 3.4], [c[0] + 2, 1.4, c[1]]], [[K.pos.x + 2.0, K.pos.y + 1.8, K.pos.z + 2.8], [c[0] + 2, 1.4, c[1]]], 9);
  await talkLines(N.homeLines); if (G.walk !== W) return;
  nightOut({});
}
async function nightOut(s) {
  const W = G.walk, N = W.night, K = G.kael, run = G.run;
  G.mode = 'cine'; ui.where(null); ui.hubPrompt(null);
  if (s.turn) {
    // he turns round: all of them, behind him
    ui.setVeil(true); await wait(0.5);
    const back = Math.atan2(3.3 - K.pos.x, 8.75 - K.pos.z); K.facing = back; K.place(); K.anim.replant();
    W.folk.forEach((o, k) => { const n = W.folk.length, row = k < 4 ? 0 : 1, a = ((row ? k - 4 : k) - (row ? (n - 5) / 2 : 1.5)) * 0.95, d = 2.4 + row * 1.1;
      const x = K.pos.x + Math.sin(back) * d + Math.cos(back) * a, z = K.pos.z + Math.cos(back) * d - Math.sin(back) * a;
      o.fol = o.fol || 1; o.f.move.set(0, 0); o.f.vel.set(0, 0, 0); o.f.pos.set(x, 0, z); o.f.facing = Math.atan2(K.pos.x - x, K.pos.z - z); o.f.place(); o.f.anim.replant(); o.f.anim.look = K.headPos(); });
    W.trail.length = 0;
    const b = [Math.sin(back), Math.cos(back)];
    G.cam.cut([[K.pos.x - b[0] * 3.4 - b[1] * 1.6, 2.5, K.pos.z - b[1] * 3.4 + b[0] * 1.6], [K.pos.x + b[0] * 2.4, 1.2, K.pos.z + b[1] * 2.4]], [[K.pos.x - b[0] * 2.6 - b[1] * 1.2, 2.1, K.pos.z - b[1] * 2.6 + b[0] * 1.2], [K.pos.x + b[0] * 2.4, 1.2, K.pos.z + b[1] * 2.4]], 9);
    await wait(0.2); ui.setVeil(false);
    await talkLines(s.turn); if (G.walk !== W) return;
  }
  ui.setVeil(true); await wait(0.6);
  campDone();
  if (N.after) { ui.card(N.after[0], N.after[1], 2.6, ui.cal(N.day + 1)); await wait(2.8); }
  await enterRoom(run.i + 1);
}
// ------------------------------------------------------------------------------ day thirty-one: the vent stack
// Canon: the old game's level (see stackday.js). The foot of the stack is the island as it stands; the two
// turns of the stair and the crown are a set of their own (world/stack.js), like the keep.
ARENAS.foot = { name: 'The foot of the stack', note: 'Teal\'s island. The stair is behind them.', c: [ISLE.x - 1.1, ISLE.z + 5.0], r: 4.1, rx: 4.1, rz: 2.5, cam: 0, at: [2.7, -0.9], from: [4.71, 4.5, 4.9] };   /* the open ground south of it, between the lamps: the island is narrow */
ARENAS.turn = { name: 'A turn of the keeper\'s stair', note: 'A platform against the stack.', c: [STACK.x, STACK.z + 0.3], r: STACK.turn, cam: 0, at: [-2.3, 1.6], from: [1.25, 1.75] };
ARENAS.crown = { name: 'The crown', note: 'Thirty-six metres.', c: [STACK.x, STACK.z], r: STACK.crown, cam: 0, at: [-3.2, -2.2], from: [0] };
const stackSay = (t, d = 3.8) => { const R = G.room; setTimeout(() => { if (G.room === R && G.mode === 'fight') say(t, d); }, 900); };
async function stackRoom(room) {
  const K = G.kael, S = STACKDAY, [ix, iz] = G.world.island.at;
  room.stage = 0; room.done = true; room.roster = []; room.spawned = 0; G.enc = 'room';
  ui.place(...S.place);
  stackSet(room); G.world.stack.level(1); warmAll();   /* the turns of the stair dressed, and their shaders made, behind the dark */
  G.mode = 'intro';
  G.cam.cut([[ix + 1.6, 2.6, iz + 22], [ix, 6.6, iz]], [[ix + 1.0, 2.3, iz + 19], [ix, 7.6, iz]], 14);   /* the whole of it, from the far end of the island */
  await wait(0.25); ui.setVeil(false); ui.card(S.card[0], S.card[1], 2.8, ui.cal(room.day)); await wait(3.0);
  const shots = [null,
    () => {   /* what runs off it, as it is named: a lamp of theirs, the pump, and up the pipe to where the boots are stood */
      const t = S.intro[1], I = G.world.island, l = I.lampAt.reduce((a, b) => Math.hypot(b[0] - ix, b[1] - iz) < Math.hypot(a[0] - ix, a[1] - iz) ? b : a), gy = (x, z) => G.world.height(x, z);
      const by = (q, r, w, h, lh, d) => { const a = Math.atan2(q[0] - ix, q[1] - iz), f = (r, w) => [q[0] + Math.sin(a + w) * r, gy(...q) + h, q[1] + Math.cos(a + w) * r], at = [q[0], gy(...q) + lh, q[1]]; G.cam.cut([f(r, w), at], [f(r * 0.9, w * 0.8), at], d); };
      const a = Math.max(0.6, onWord(t, 'THE LAMPS') - 0.1), b = Math.max(a + 1.0, onWord(t, 'AND THE PUMP') - 0.05), c = Math.max(b + 1.0, onWord(t, 'AND THE BOOTS') - 0.05);
      beat(a, () => { by(l, 3.4, 0.5, 1.5, 2.1, 4); beat(b - a, () => { by(I.pumpAt, 3.6, Math.PI - 0.55, 1.6, 0.95, 4);
        beat(c - b, () => G.cam.cut([[ix + 5.4, gy(ix, iz) + 1.2, iz + 7.2], [ix, 7.5, iz]], [[ix + 5.0, gy(ix, iz) + 1.1, iz + 6.7], [ix, 10.5, iz]], 6)); }); }); },
    () => { const t = S.intro[2], a = onWord(t, 'AN ASSAYER') - 0.1; nearShow('deadboots', 0, a + 0.4); beat(a, () => { G.ins?.hide(); G.cam.cut(closeUp(K, 2.4, 0.8, 0.12), closeUp(K, 2.0, 0.55, 0.05), 5); }); },   /* them, and then him, looking at where they are charged */
    () => { const d = new THREE.Vector3(ix - K.pos.x, 0, iz - K.pos.z).normalize(), at = (b, sd, h) => [K.pos.x - d.x * b - d.z * sd, G.world.height(K.pos.x, K.pos.z) + h, K.pos.z - d.z * b + d.x * sd], look = [ix, 3.4, iz];
      G.cam.cut([at(5.6, 2.2, 2.4), look], [at(4.4, 1.7, 2.0), look], 9); },
    () => { const d = new THREE.Vector3(K.pos.x - ix, 0, K.pos.z - iz).normalize(), y = G.world.height(K.pos.x, K.pos.z), at = (r, w, h) => [ix + d.x * r + d.z * w, y + h, iz + d.z * r - d.x * w];   /* from up the stair, down on whoever is at the bottom of it */
      G.cam.cut([at(3.6, 0.9, 8.6), [K.pos.x, y + 0.6, K.pos.z]], [at(3.4, 0.5, 7.6), [K.pos.x, y + 0.7, K.pos.z]], 9); }];
  bookStory(G.ledger, 'stack', S.card[0], S.card[1], S.intro); saveLedger(G.ledger);
  for (let i = 0; i < S.intro.length; i++) { G.ins?.hide(); shots[i]?.(); const T = readT(S.intro[i], 3.0); ui.caption(S.intro[i], T); await wait(T); }
  ui.clearCaption(); G.ins?.hide();
  startFight(); stackSay(S.start, 3.2);
}
// a fight on the way up: who is standing on this stage of it
function stackSet(R) {
  const S = STACKDAY.stages[R.stage];
  G.enc = 'room'; R.done = false; R.wave = 0; R.gap = 0; R.spawned = 0; R.side = 0; R.felled0 = G.run.felled; R.shout = 0;
  R.roster = S.waves.join('').split(''); G.ring.max = 1;
  ui.foe(...S.foe); ui.place(STACKDAY.place[0], S.name);
  stackWave(R);
}
function stackWave(R) {
  const S = STACKDAY.stages[R.stage], w = S.waves[R.wave], K = G.kael, A = ARENAS[R.arena];
  if (w === 'W') {   /* a Warden of the dais, as he stands his post on the nights: one of them, with a blade out */
    const f = GUARDS[0], o = STACKDAY.warden, [x, z] = edge(A, A.from[0]);
    f.pos.set(x, 0, z); f.facing = Math.atan2(K.pos.x - x, K.pos.z - z); f.kind = 'W'; dress(f, o); f.c.root.visible = true; fresh(f); freshWear(f); f.anim.override = null; f.lockFace = null; f.folk = false; f.place(); f.anim.replant();
    if (f.c.sockets.blade) f.c.sockets.blade.group.visible = true;
    f.ai?.drop?.(); f.ai = new CadetAI(f, () => [K], G.ring, R.spawned, o);
    G.foes.push(f); G.ais = G.foes.map(a => a.ai); G.ring.all = G.foes.map(a => a.ai); R.spawned++;
    return;
  }
  const ty = w.split(''); ty.forEach((t, i) => spawnFoe(t, i, ty.length)); R.side++;
}
function stackTick(dt) {
  const R = G.room; if (R.done) return;
  for (const c of G.foes) if (c.state === 'down' && c.hp > 0 && c.t > 1.1) c.getUp();
  if (standing() > 0) { R.gap = 0; return; }
  R.gap += dt; if (R.gap < 0.8) return;
  if (R.wave + 1 < STACKDAY.stages[R.stage].waves.length) { R.wave++; R.gap = 0; stackWave(R); return; }
  R.done = true; stackCleared();
}
async function stackCleared() {
  const K = G.kael, R = G.room;
  G.mode = 'cine'; K.move.set(0, 0); input.showTouch(false);
  await wait(0.5);
  if (K.alive() && K.state !== 'down') K.act('flick', { force: true });
  ui.hud(false); await wait(1.1); if (G.room !== R) return;
  stackWalk(R);
}
// nobody left on this stage: he looks about him, and the stair is open
function stackWalk(R) {
  const S = STACKDAY.stages[R.stage], [ox, oz] = R.stage ? [STACK.x, STACK.z] : G.world.island.at, at = ([x, z]) => [x + ox, z + oz];
  const N = { day: 31, stay: true, isle: true, where: S.where, obj: (W) => (W.charged ? STACKDAY.edge : S.obj), mark: (W) => (W.charged ? null : R.stage === 3 ? 'collar' : 'stair') };
  for (const f of G.foes) { f.ai?.drop?.(); f.ai = null; }
  G.enc = 'walk'; G.foes = []; G.ais = [];
  if (!R.stage) { const a = NIGHTS.island.arena; G.world.arena = { x: ox + a[0], z: oz + a[1], rx: a[2], rz: a[3] }; }   /* the island, as on the night he came for the standard */
  const blocks = (S.blocks || []).map(([x, z, r]) => [x + ox, z + oz, r]);
  G.walk = { night: N, room: R, folk: [], guards: [], spots: S.spots.map(s => ({ ...s, at: at(s.at) })), blocks, spawn: at(S.spawn), look: at(S.face), cover: [],
    pebT: 0, peb: null, hold: 0, holdId: null, read: new Set(), joined: 0, caught: 0, grace: 1.5, trail: [], dark: false, run: false, clock: 0, tries: 0, at, near: null, tap: false, busy: true, foe: null, bare: false, undo() {} };
  walkOn();
  const W = G.walk;
  if (S.clear) { say(S.clear, 3.8); setTimeout(() => { if (G.walk === W && G.mode === 'fight' && !W.busy) say(S.murmur, 5.5); }, 9000); }
}
// What he sees from the rail, seen (OURS: the two shots). West, over the ford: the fire, with the count of heads the words give, from
// the air on the stack's side of it; and under the white banner across the river, what is kept there.
function stackSights(s) {
  if (s.id !== 'dais' && s.id !== 'camp') return;
  const W = G.walk, on = W.shotOf = {};
  if (s.id === 'dais') on[s.lines[0][1]] = () => { const t = s.lines[0][1], a = onWord(t, 'Under it') - 0.1, K = G.kael, h = eyeOf(K), fx = Math.sin(K.facing), fz = Math.cos(K.facing), at = (b, sd, dy) => [h.x + fx * b + fz * sd, h.y + dy, h.z + fz * b - fx * sd];
    G.cam.cut([at(-2.3, 0.95, 0.35), at(9, -0.6, -1.3)], [at(-1.8, 0.8, 0.28), at(9, -0.6, -1.1)], 7); beat(a, () => nearShow('cache', 0, 7)); };
  if (s.id === 'dais') return;
  const lv = G.room.stage, ar = G.world.arena, home = () => { if (G.world.inside || G.walk !== W) return; lampCrowd(false); G.world.campFire(null); G.world.setInterior('stack'); G.world.stack.level(lv); };
  on[s.lines[0][1]] = () => {
    G.world.setInterior(false); G.world.arena = null; lampCrowd(true, { c: CAMP.fire, r: [2.5, 3.5], taken: [] }); G.world.arena = ar;
    if (RANKS) { const more = []; for (const [k, L] of Object.entries(CROWD)) L.forEach((q, i) => { const r = q.c.root; if (r.visible) { more.push({ ...rankOf(k, i * 3 + 1), x: r.position.x, z: r.position.z, yaw: r.rotation.y }); r.visible = false; } }); RANKS.set([...RANKS.who(), ...more], G.t); }   /* so high up they are all of a kind */
    G.world.camp.taken('teal', true); G.world.campFire('kept');
    G.cam.cut([[-7.5, 9.5, -2.5], [2.6, 0.6, 9.2]], [[-4.2, 6.6, 1.6], [3.3, 0.7, 9.8]], 11); };
  on[s.lines[1][1]] = () => { home(); G.kael.place(); G.kael.c.root.updateMatrixWorld(true); G.cam.cut(...thinkShot(G.kael)); };
  const was = W.after1; W.after1 = () => { was?.(); home(); };
}
// up the keeper's stair to the next turn of it
// on the stair itself, walked: a point to be at, and how fast (OURS). The platform is flat; the steps are under him where the stair is (world/stack.js, step)
async function stairWalk(pts, v = 0.5, most = 4) {
  const K = G.kael, e = G.t + most, me = K.going = {}; for (const [x, z] of pts) for (;;) { const dx = STACK.x + x - K.pos.x, dz = STACK.z + z - K.pos.z, d = Math.hypot(dx, dz); if (d < 0.14 || G.t > e || K.going !== me) break; K.move.set(dx / d * v, dz / d * v); await yieldFrame(); }
  if (K.going === me) { K.going = null; K.move.set(0, 0); }
}
async function stackClimb() {
  const R = G.room, K = G.kael;
  G.mode = 'cine'; ui.where(null); ui.hubPrompt(null); K.move.set(0, 0); ui.hud(false);
  if (R.stage === 1 || R.stage === 2) {   /* he goes up it, seen from the platform he is leaving */
    G.world.arena = null; K.pos.set(STACK.x + 4.75, 0, STACK.z + 2.6); K.facing = Math.PI; K.place(); K.anim.replant(); K.anim.cape?.teleport();
    const at = (x, y, z) => [STACK.x + x, y, STACK.z + z]; G.cam.cut([at(1.6, 0.95, 3.7), at(5.0, 1.5, 0.6)], [at(1.9, 1.05, 3.5), at(5.05, 2.7, -0.6)], 2.6);
    stairWalk([[5.05, 2.0], [5.05, -3.0]], 0.55, 2.8); await wait(1.7);
  }
  ui.setVeil(true); await wait(0.6); K.going = null; K.move.set(0, 0);
  campDone(); clearFoes();
  R.stage++; const S = STACKDAY.stages[R.stage], A = ARENAS[S.arena]; R.arena = S.arena;
  G.world.setInterior('stack'); G.world.stack.level(R.stage); G.world.island.lamps(true);
  G.world.arena = { x: A.c[0], z: A.c[1], r: A.r };
  G.cam.yaw = A.cam; G.cam.zoom = 1; G.cam.release();
  K.state = 'idle'; K.action = null; K.vel.set(0, 0, 0); K.anim.stop(0.01);
  K.pos.set(A.c[0] + A.at[0], 0, A.c[1] + A.at[1]);
  { const [fx, fz] = S.waves ? edge(A, A.from[0]) : [STACK.x, STACK.z + 3.0]; K.facing = Math.atan2(fx - K.pos.x, fz - K.pos.z); }
  K.place(); K.anim.replant(); K.anim.cape?.teleport();
  if (!S.waves) {   /* the crown: nobody on it */
    G.cam.cut([[STACK.x - 7.5, 3.4, STACK.z - 6.5], [STACK.x + 0.6, 0.9, STACK.z + 1.4]], [[STACK.x - 6.4, 2.6, STACK.z - 5.4], [STACK.x + 0.6, 0.9, STACK.z + 1.6]], 4.2);
    await wait(0.3); ui.setVeil(false); ui.card(S.name.toUpperCase(), 'Thirty-six metres.', 2.4); await wait(3.4);
    return stackWalk(R);
  }
  if (S.waves.includes('W')) { ui.card(S.name.toUpperCase(), 'Calling them up', 0); await nightGuards(1); ui.hideCard(); }
  stackSet(R);
  { const at = (x, y, z) => [STACK.x + x, y, STACK.z + z], end = [A.at[0], A.at[1] + 0.3];   /* up the last of the stair on to it, the valley under him; and then who is there */
    G.world.arena = null; K.pos.set(STACK.x - 5.05, 0, STACK.z - 1.7); K.facing = 0; K.place(); K.anim.replant(); K.anim.cape?.teleport(); for (const f of G.foes) f.c.root.visible = f.kind === 'W';
    G.cam.cut([at(-7.9, -0.9, 3.9), at(-5.0, -1.7, -0.6)], [at(-7.9, 1.5, 5.6), at(-4.6, 0.8, 2.0)], 2.7);
    await wait(0.3); ui.setVeil(false); ui.card(S.name.toUpperCase(), R.stage === 1 ? 'Twelve metres.' : 'Twenty-four metres.', 2.2);
    await Promise.all([stairWalk([[-5.05, 2.35], [-4.0, 2.45]], 0.55, 3.4), wait(2.6)]);
    K.going = null; K.move.set(0, 0); K.vel.set(0, 0, 0); K.pos.set(A.c[0] + end[0], 0, A.c[1] + end[1] - 0.3); K.place(); for (const f of G.foes) f.c.root.visible = true; G.world.arena = { x: A.c[0], z: A.c[1], r: A.r };
    const [fx, fz] = edge(A, A.from[0]); K.facing = Math.atan2(fx - K.pos.x, fz - K.pos.z); K.place(); K.anim.replant(); K.anim.cape?.teleport(); }
  { let fx = 0, fz = 0; for (const f of G.foes) { fx += f.pos.x; fz += f.pos.z; } const n = G.foes.length || 1; fx /= n; fz /= n;
    let dx = fx - K.pos.x, dz = fz - K.pos.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    const at = (b, sd, h) => [K.pos.x - dx * b - dz * sd, h, K.pos.z - dz * b + dx * sd], look = [K.pos.x + dx * l * 0.6, 1.25, K.pos.z + dz * l * 0.6];
    G.cam.cut([at(4.6, -2.2, 2.4), look], [at(3.8, -1.8, 2.05), look], 3.0); }
  await wait(1.9);
  startFight(); stackSay(S.fight, 3.8);
}
// the collar: the dead boots, and his own weight on them
async function stackCharge(s) {
  const W = G.walk, K = G.kael, [cx, cz] = s.at;
  K.pos.set(cx, 0, cz); K.facing = 0; K.place(); K.anim.replant();
  const shots = [
    () => G.cam.cut([[cx + 1.7, 0.75, cz + 1.9], [cx, 0.16, cz]], [[cx + 1.2, 0.55, cz + 1.4], [cx, 0.02, cz]], 9),   /* inside the chain, down at the boots */
    () => {   /* the breath first, close on them; on the word they light, where it can be seen; and then all of him, stood on it */
      const t = s.lines[1][1], T = Math.max(readT(t), 3.6), a = Math.max(0.9, onWord(t, 'Then they', T) - 0.05), p = K.pos.clone(), up = new THREE.Vector3(0, 1, 0); p.y += 0.1; G.fx.steam(p, up, 5); G.cam.shake(0.08);
      G.cam.cut([[cx + 0.75, 0.5, cz + 1.45], [cx, -0.06, cz]], [[cx + 0.62, 0.42, cz + 1.2], [cx, -0.05, cz]], a + 0.4);
      beat(a, () => {
        G.world.stack.charged(true); ui.flash(); G.cam.shake(0.4); Audio.play('heart'); G.fx.sparks(p, up, 26); G.fx.steam(p, up, 6);
        const c = [[cx - 0.8, 0.44, cz + 1.4], [cx, -0.04, cz]], e = G.t + 2.6, q = new THREE.Vector3(); G.cam.cut(c, [[cx - 0.95, 0.55, cz + 1.75], [cx, 0.0, cz]], 1.7);
        const burn = () => {   /* a painted blue, not a glow: light added to a white floor is only white */
          if (G.walk !== W || G.t > e) return; const k = Math.min(1, (e - G.t) / 0.8);
          for (const n of ['footR', 'footL']) { K.c.bones[n].getWorldPosition(q); q.y = 0.05; G.fx.emit('dust', q, 5, { dir: [0, 0.12, 0], spread: 1, speed: 1.5, life: 0.3, color: [0.1, 0.42, 1], size: 0.1 * k, alpha: 0.75, gravity: -1.5, drag: 3, jitter: 0.12 }); G.fx.emit('dust', q, 3, { dir: [0, 0.2, 0], spread: 1, speed: 0.7, life: 0.2, color: [0.75, 0.92, 1], size: 0.08 * k, alpha: 0.9, gravity: -1, drag: 3, jitter: 0.1 }); }
          setTimeout(burn, 40); }; burn();
        beat(1.5, () => G.cam.cut([[cx - 1.4, 1.0, cz + 4.6], [cx, 0.62, cz]], [[cx - 1.1, 1.2, cz + 3.8], [cx, 0.72, cz]], 8)); }); },
    () => G.cam.cut(closeUp(K, 2.3, -0.7, 0.12), closeUp(K, 1.8, -0.45, 0.04), 6)];
  await talkLines(s.lines, null, shots); if (G.walk !== W) return;
  K.boots = true; K.fuel = 1; G.run.boots = true; W.charged = true; G.world.arena.r = STACK.edge;
  for (const q of W.spots) q.hidden = true;
  walkOn(); say(STACKDAY.live, 3.6);
  ui.sub(null, BOOTS_HINT, { hint: true }); setTimeout(() => { if (G.walk === W && G.mode === 'fight') ui.sub(null); }, 5200);
}
// the edge
async function stackEnd() {
  const W = G.walk, K = G.kael, R = G.room, E = STACKDAY.end, cx = STACK.x, cz = STACK.z;
  W.busy = true; W.charged = false; G.mode = 'cine'; ui.where(null); ui.hubPrompt(null); ui.sub(null); K.move.set(0, 0); input.showTouch(false);
  const d = new THREE.Vector3(K.pos.x - cx, 0, K.pos.z - cz).normalize(), p = new THREE.Vector3(d.z, 0, -d.x);
  K.vel.set(0, 0, 0); K.facing = Math.atan2(d.x, d.z);
  const off = (o, sd, h) => [K.pos.x + d.x * o + p.x * sd, h, K.pos.z + d.z * o + p.z * sd];
  const cap = async (t) => { const T = readT(t, 3.0); ui.caption(t, T); await wait(T); };
  /* at the edge, the valley under him */
  G.cam.cut([off(4.4, 1.9, 1.6), [K.pos.x, 1.25, K.pos.z]], [off(3.5, 1.4, 1.45), [K.pos.x, 1.3, K.pos.z]], 8);
  bookStory(G.ledger, 'stack', STACKDAY.card[0], STACKDAY.card[1], E); saveLedger(G.ledger);
  await cap(E[0]); await cap(E[1]);
  /* off it */
  G.world.arena.r = 60; R.fly = true;
  const hold = setInterval(() => { if (!R.fly) return clearInterval(hold); K.fuel = 1; K.hover = true; if (K.state !== 'action' || K.air) K.move.set(d.x * 0.4, d.z * 0.4); }, 30);
  K.jump(true); K.hover = true;
  G.cam.cut([[cx - d.x * 1.5, 6.5, cz - d.z * 1.5], [K.pos.x + d.x * 3, 1.6, K.pos.z + d.z * 3]], [[cx, 5.5, cz], [K.pos.x + d.x * 6, 2.2, K.pos.z + d.z * 6]], 4);
  await cap(E[2]);
  { const k = K.pos; G.cam.cut([[k.x + d.x * 9 + p.x * 15, -5, k.z + d.z * 9 + p.z * 15], [k.x + d.x * 2, 2.4, k.z + d.z * 2]], [[k.x + d.x * 10 + p.x * 13, -4, k.z + d.z * 10 + p.z * 13], [k.x + d.x * 6, 2.6, k.z + d.z * 6]], 8); }
  await cap(E[3]); await cap(E[4]);
  ui.setVeil(true); await wait(0.7);
  R.fly = false; clearInterval(hold); K.hover = false; K.air = false; K.lift = 0; K.vy = 0; K.move.set(0, 0); K.state = 'idle'; K.action = null; K.anim.stop(0.01); ui.clearCaption();
  campDone();
  await enterRoom(G.run.i + 1);
}
// day nineteen: always the Ford, always Vant, always single combat
// "Single combat for the crossing": both Houses come down to the water to see who gets it (OURS: where they stand). Violet's forty on
// the near bank, Teal's thirty on theirs, a way left up the middle for whoever is on the ridge. In the fight a phone draws every other one.
const BANK = [];
function banks(on = true, up = false, thin = false) {
  if (BANK.length) { G.world.blockers.splice(G.world.blockers.indexOf(BANK[0]), BANK.length); BANK.length = 0; }
  if (!on) return; buildRanks(); if (!RANKS) return; const out = [];
  for (const [team, n, z0, back, face, gap] of [['v', 40, 8.7, 1, Math.PI, [0.6, 1.3]], ['t', 30, -9.4, -1, 0, [-1.8, 1.6]]]) {
    let made = 0; for (let r = 0; r < 5 && made < n; r++) for (let c = 0; c < 15 && made < n; c++) {
      const h = Math.sin(r * 12.9 + c * 78.2 + face) * 43758.5, j = h - Math.floor(h), u = (c % 2 ? 1 : -1) * Math.ceil(c / 2), x = gap[0] + u * 1.12 + (r % 2) * 0.5 + (j - 0.5) * 0.4, z = z0 + back * (r * 1.15 + ((j * 7) % 1) * 0.35 + Math.abs(u) * 0.05);
      if (Math.abs(x - gap[0]) < gap[1] || !dry(x, z)) continue; made++; if (thin && made % 2) continue;
      out.push({ ...rankOf(team, made, up && team === 'v'), x, z, yaw: Math.atan2(-x * 0.55, -1.5 - z) + (j - 0.5) * 0.25 }); } }
  for (const q of out) BANK.push([q.x, q.z, 0.3]); G.world.blockers.push(...BANK); RANKS.set(out, G.t);
}
async function fordRoom() {
  const K = G.kael, V = G.vant;
  G.enc = 'duel'; G.foes = [V]; G.ais = [G.ai];
  const hp = K.hp, fury = K.fury;
  fresh(V); freshWear(V); V.c.root.visible = true; V.pos.set(-0.4, 0, -3.4); V.facing = 0; V.place(); V.anim.replant();
  K.pos.set(0.6, 0, 6.2); K.facing = Math.PI; K.place(); K.anim.replant(); K.anim.cape?.teleport();
  K.hp = hp; K.fury = fury; G.kaelHits = 0; G.ai.ease = 0; G.ai.taunted = 0;
  ui.foe('Captain · House Teal', 'Vant', 'Guard'); ui.place('Day nineteen', 'The Ford');
  banks();
  await wait(0.25);
  ui.setVeil(false);
  bookStory(G.ledger, 'ford', TEXT.intro[0][0], TEXT.card[1], [TEXT.intro[1][1], TEXT.intro[2][1]]);
  bookNote(G.ledger, { key: 'ford/vant', kind: 'folk', label: 'Vant', where: 'Day nineteen · The Ford' }, '', TEXT.intro[1][1]); saveLedger(G.ledger);
  if (!G.ledger.seen.fordIntro) { G.ledger.seen.fordIntro = 1; saveLedger(G.ledger); runIntro(); } else shortIntro();
}
// close the memory and write it down; then he is back at the desk
function endRun(result, open = false) {   /* open: the last shot stays behind the page */
  G.rise?.();
  const run = G.run; if (!run) return; vq.length = 0; vBusy = 0;
  campDone(); delete G.ledger.cont;   /* closed: nothing left open to take up */
  let room = run.rooms[Math.max(0, Math.min(run.i, run.rooms.length - 1))]; if (room.doors) room = room.doors[0];
  const A = ARENAS[room.arena];
  const secs = Math.round(G.t - run.started), taken = result === 'taken';
  const cleared = Math.max(0, run.i + (taken ? 1 : 0));
  const out = closeRun(run, G.ledger, result, A.name, secs);
  G.mode = 'cine'; G.paused = false; ui.pause(false); ui.hud(false); input.showTouch(false); ui.setVeil(!open); ui.hideCard(); ui.clearCaption();
  ui.summary({ aside: open,
    n: run.n, title: taken ? 'THE SUN IS PINNED' : result === 'shut' ? 'THE BOOK SHUT' : 'THE MEMORY BROKE',
    sub: taken ? 'The last day · the keep · her sun on his collar' : `${room.dayName || (room.night ? 'Night' : 'Day') + ' ' + dayWord(room.day)} · ${A.name}`, stamp: taken ? 'ENTERED' : 'UNFINISHED',
    rows: [['Days', `${cleared} of ${run.rooms.length}`], ['Felled', run.felled], ['Cost', Math.round(run.cost)],
      ['Carried', run.mem.length ? run.mem.map(id => memory(id).name).join(', ') : 'Nothing'], ['Time', `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`], ['Lines written', out.lines]],
    note: out.recalled.length ? `A memory has come back to him: <b>${out.recalled.map(m => m.name).join(', ')}</b>.` : out.toNext ? `${out.toNext} more line${out.toNext === 1 ? '' : 's'} and another memory comes back.` : '',
  }, async () => { if (open) { ui.setVeil(true); await wait(0.6); sunOn(false); } enterHub(); });
}

// ------------------------------------------------------------------------------ the player's moves
// Aim: the nearest man, leaning toward where the stick points.
function pickTarget(range = 4.4, standing = false) {
  const K = G.kael, m = G.cam.worldDir(input.move);
  const want = m.lengthSq() > 0.05 ? new THREE.Vector3(m.x, 0, m.y).normalize() : K.forward();
  let best = null, bs = 1e9;
  for (const f of G.foes) {
    if (!f.alive() || f.state === 'cine' || (standing && (f.state === 'down' || f.state === 'getup'))) continue;
    const to = f.pos.clone().sub(K.pos).setY(0), d = to.length(); if (d > range) continue;
    const sc = d - to.normalize().dot(want) * 1.6 + (f.state === 'down' ? 3 : 0);
    if (sc < bs) { bs = sc; best = f; }
  }
  return best;
}
// Six buttons (strike, kick, jump, dodge, guard, hook), their holds, and guard held with each of the others.
// The list is the old game's (canon) for this point of the story; see the README.
const BUTTON = new Set(['strike', 'kick', 'jump', 'dodge', 'guard', 'hook', 'eleven', 'launch', 'boot']);
const HEAVY_MAN = (f) => f.boss || f.maxPoise >= 40;     // too heavy to throw: he takes the headbutt
function doAction(b) {
  const K = G.kael;
  if (G.mode !== 'fight' || K.state === 'cine') return;
  const a = K.state === 'action' ? K.action : null, air = K.air, C = G.cool;
  const guard = (input.held('guard') || G.botGuard) && b !== 'guard';
  let n = BUTTON.has(b) ? null : b, force = false, target = null, dir = null;
  const m = G.cam.worldDir(input.move), moving = m.lengthSq() > 0.05;
  const near = (r) => { const t = pickTarget(r, true); return t && t.pos.distanceTo(K.pos) < r ? t : null; };
  if (b === 'eleven' && K.fisted) { if (K.fury < 100 || air || !(K.composed() || a?.name === 'chain1')) return; n = 'heavy'; force = true; K.fury = 0; K.riposte = 1.8; }   /* a full reserve goes into one overhand */
  else if (b === 'eleven') { if (K.fury < 100 || K.state === 'down' || K.state === 'getup') return; const t = pickTarget(6, true); if (t) startEleven(t); return; }
  if (b === 'launch') {   // the strike held, below a full reserve: the heavy
    if (K.fury >= 100 || air) return;
    if (!(K.composed() || a?.name === 'chain1' || a?.name === 'upcut')) return;
    n = 'launch'; force = true;
  } else if (b === 'boot') {   // the kick held
    if (air || !(K.composed() || a?.name === 'kick1' || a?.name === 'kick2')) return;
    n = 'boot'; force = true;
  } else if (air) {
    if (b === 'strike') { if (K.airN >= 3) return; K.airN++; n = K.boots && Math.hypot(K.vel.x, K.vel.z) > 4.6 ? 'passcut' : 'aircut'; force = true; }
    else if (b === 'kick') { n = 'divekick'; force = true; }
    else if (b === 'dodge' && K.boots && moving && K.fuel > 0.12 && (C.burst || 0) <= 0 && !K.plunging) { bootBurst(m); return; }
    else if (b === 'dodge') { if (K.plunging) return; n = 'plunge'; force = true; }
    else if (b === 'hook') { if (G.hookCool > 0) return; n = 'hook'; force = true; }
    else return;
  } else if (guard && b === 'strike' && C.wide <= 0) { n = 'heavy'; force = true; }
  else if (guard && b === 'kick' && C.butt <= 0 && near(1.6)) { const t = near(1.6); n = HEAVY_MAN(t) ? 'butt' : 'throw'; target = t; force = true; }
  else if (guard && b === 'jump' && K.fury >= 50) { n = 'breach'; force = true; }
  else if (guard && b === 'hook' && C.roar <= 0 && K.fury < 100) { n = 'roar'; force = true; }
  else if (b === 'strike') {
    if (a?.clip.dash && a.t > 0.07) { n = 'dashcut'; force = true; }
    // out of the Turn the first cut is the rising one, from behind him
    else n = a?.name === 'chain1' || a?.name === 'upcut' ? 'chain2' : a?.name === 'chain2' ? 'chain3' : K.riposte > 0 ? 'upcut' : 'chain1';
  } else if (b === 'kick') {
    if (a?.clip.dash && a.t > 0.07) { n = 'flykick'; force = true; }
    else { G.kickN = G.kickT > 0 ? G.kickN % 3 + 1 : 1; G.kickT = 0.7; n = ['kick1', 'kick2', 'roundhouse'][G.kickN - 1]; }
  } else if (b === 'jump') {
    if (!K.jump()) return;   // queued, or he is down
    Audio.play('jump');
    if (G.tut) G.tut.did = 'jump';
    if (moving) { K.facing = Math.atan2(m.x, m.y); }
    for (const ai of G.ais) ai.noteFoe?.('jump');
    return;
  } else if (b === 'hook') {
    const t = near(1.5);
    if (t && C.ram <= 0) n = 'ram';
    else if (G.hookCool > 0) return;
    else n = 'hook';
  } else if (b === 'guard') n = 'parry';      // tapped as his blow comes, the guard is the Turn
  else if (b === 'dodge') n = 'dodge';
  if (!n) return;
  if (K.fisted && (n === 'breach' || n === 'plunge')) return;   // blades down: nothing that needs steel or the ram's full charge
  if (n === 'dodge') {
    if (G.dashCool > 0) { K.queued = 'dodge'; K.queuedT = 0.2; return; }
    dir = moving ? new THREE.Vector3(m.x, 0, m.y).normalize() : K.forward();
    // the dash cuts a strike short once the blow is on its way, as in the first test
    force = !!a && !a.clip.dash && (!a.clip.hit || a.t >= a.clip.hit[0]);
  } else if (!target && n !== 'parry' && n !== 'roar' && n !== 'plunge') target = pickTarget(n === 'hook' ? 8 : 4.4);
  // the first night's parry lesson holds the parry open twice as long
  const speed = n === 'parry' && G.tut && LESSONS[G.tut.i]?.id === 'parry' ? 0.5 : undefined;
  const act = K.act(n, { dir, target, force, speed });
  if (!act) return;
  if (G.tut) G.tut.did = n;
  if (n === 'dodge') { K.facing = Math.atan2(dir.x, dir.z); G.dashCool = G.mods.dashFast ? 0.21 : 0.42; Audio.play('dash', 0.7); }
  else if (n === 'hook' && !K.fisted) Audio.play('hook');
  else if (n === 'ram' || n === 'breach') Audio.play('ram');
  else if (n === 'roar') Audio.play('fury', 0.6);
  else if (target) { K.facing = Math.atan2(target.pos.x - K.pos.x, target.pos.z - K.pos.z); K.actDir = K.forward(); }
  else if (moving) { K.facing = Math.atan2(m.x, m.y); K.actDir = K.forward(); }
  if (n === 'breach') K.fury -= 50;
  if (n === 'hook') G.hookCool = K.fisted ? 0.5 : 2.6 * G.mods.hookCool;
  if (n === 'heavy') C.wide = 2;
  if (n === 'butt' || n === 'throw') C.butt = 2;
  if (n === 'ram') C.ram = 3;
  if (n === 'roar') roar();
  if (n === 'divekick') K.vy = Math.min(K.vy, -2.5);
  if (n === 'plunge') { K.plunging = true; K.vy = Math.min(K.vy, -2); K.vel.multiplyScalar(0.3); if (K.lift > 0.6) G.time.slow = Math.max(G.time.slow, 0.14); }
  for (const ai of G.ais) ai.noteFoe?.(n);
}
// Guard + hook (canon): what he brought up the lift, let out. The small ones stagger back; a big man is
// knocked out of his wind-up and off his guard. Nine seconds between, a fifth of the reserve, and Violet answers.
function roar() {
  const K = G.kael; G.cool.roar = 9; K.invuln = Math.max(K.invuln, 0.4);
  K.fury = Math.min(100, K.fury + 20);
  G.cam.shake(0.5); G.fx.dust(K.pos.clone().setY(K.pos.y + 0.1), 16); tread(K.pos.x, K.pos.z, 2.3, 1, 0.75);
  ENV.pop('HE ROARS', K.headPos().add(new THREE.Vector3(0, 0.3, 0)), 'gold');
  if (!G.said.has('roar') && !toSay()) { G.said.add('roar'); say(CANON_VOICE.roar, 3.2); }
  for (const f of G.foes) {
    if (!f.alive() || f.state === 'down' || f.state === 'cine') continue;
    const to = f.pos.clone().sub(K.pos).setY(0), d = to.length(); if (d > 3.5) continue; to.normalize();
    f.guarding = false;
    if (!HEAVY_MAN(f)) { f.stagger(to.clone().negate(), 3.2); }
    else { if (f.state === 'action' && f.action?.clip.hit && f.action.t < f.action.clip.hit[1]) f.stagger(to.clone().negate(), 1.2); else f.vel.addScaledVector(to, 1.5); f.poise = Math.min(f.poise, f.maxPoise * 0.5); if (f.ai) f.ai.cool = Math.max(f.ai.cool || 0, 1.1); }
  }
  for (const f of G.allies) if (f.alive()) ENV.pop('WITH HIM!', head(f), '');
}
// The plunge lands: everyone within a stride and a half, heavy, through a guard
// The boots, one hard shove: a burst along the stick, the body laid flat behind it. It spends charge, and for a breath
// nothing touches him.
function bootBurst(m) {
  const K = G.kael, d = new THREE.Vector3(m.x, 0, m.y).normalize();
  K.facing = Math.atan2(d.x, d.z);
  const a = K.act('burst', { force: true, dir: d }); if (!a) return;
  K.vel.copy(d).multiplyScalar(13.5); K.vy = Math.max(K.vy, 0.8); K.fuel = Math.max(0, K.fuel - 0.18); K.invuln = Math.max(K.invuln, 0.22);
  G.cool.burst = 0.42; Audio.play('dash', 1.1); G.cam.kick?.(0.5);
  jetPlume(K, d.clone().negate(), 26);
  for (const ai of G.ais) ai.noteFoe?.('dodge');
}
// the burn at both soles: blue-white, thrown down when he hangs, back when he flies
function jetPlume(f, dir, n) {
  for (const s of ['footR', 'footL']) {
    const b = f.c.bones[s]; if (!b) continue; const p = b.getWorldPosition(new THREE.Vector3());
    G.fx.emit('spark', p, n, { dir: [dir.x, dir.y, dir.z], spread: 0.28, speed: 5.5, life: 0.22, color: [0.6, 0.85, 1], size: 0.04, glow: true, gravity: 0, drag: 2 });
    G.fx.emit('flash', p, 1, { speed: 0, life: 0.06, color: [0.7, 0.9, 1], size: 0.22, glow: true, gravity: 0 });
  }
}
function bootJets(dt) {
  G.jetT = (G.jetT || 0) - dt; if (G.jetT > 0) return; G.jetT = 0.04;
  for (const f of [G.kael, ...G.foes]) {
    if (!f?.boots || !f.air || !f.c.root.visible) continue;
    const burst = f.action?.name === 'burst' && f.action.t < 0.2; if (!f.hovering && !burst) continue;
    const hs = Math.hypot(f.vel.x, f.vel.z), back = hs > 0.5 ? new THREE.Vector3(-f.vel.x / hs, 0, -f.vel.z / hs) : new THREE.Vector3();
    const w = Math.min(1, hs / 7), dir = new THREE.Vector3(0, -1, 0).lerp(back, w * 0.8).normalize();
    jetPlume(f, dir, burst ? 6 : 2 + Math.round(w * 2));
    if (hs > 6 && Math.random() < 0.5) G.fx.steam(f.chest(), back, 1);   /* the air he leaves behind */
  }
}
// Down out of the air with the blade first. The higher he came from, the harder it lands and the wider it throws them.
function plungeLand() {
  const K = G.kael, h = Math.max(0.6, Math.min(3.2, K.landPeak || 1)), big = h > 1.6;
  G.cam.shake(0.45 + h * 0.18); G.cam.kick?.(0.6 + h * 0.2); G.time.hitstop = Math.max(G.time.hitstop, 0.08 + h * 0.03);
  G.fx.dust(K.pos.clone().setY(K.pos.y + 0.05), 24);
  if (big) {   /* the ring of it, thrown out across the ground */
    const o = K.pos.clone().setY(K.pos.y + 0.08);
    for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; G.fx.emit('dust', o, 2, { dir: [Math.cos(a), 0.1, Math.sin(a)], spread: 0.05, speed: 5 + h * 1.5, life: 0.9, color: [0.62, 0.56, 0.46], size: 0.34, alpha: 0.6, gravity: -0.3, drag: 2.6, grow: 1.4, jitter: 0.1 }); }
    G.fx.emit('flash', o, 1, { speed: 0, life: 0.12, color: [0.75, 0.9, 1], size: 1.6 + h * 0.4, glow: true, gravity: 0 });
    G.fx.sparks(o, new THREE.Vector3(0, 1, 0), 30); Audio.play('break', 0.8);
  } if (G.world.waterDepth(K.pos.x, K.pos.z) > 0.02) { G.fx.splash(K.pos.clone(), 40, 1.2); G.world.water?.splash(K.pos.x, K.pos.z, 1); }
  ENV.pop('PLUNGE', K.chest(), 'gold'); remark('drop', 1);
  for (const f of G.foes) {
    if (!f.alive() || f.state === 'down' || f.state === 'cine' || f.inIframes()) continue;
    const to = f.pos.clone().sub(K.pos).setY(0), d = to.length(), R = 1.3 + h * 0.45; if (d > R) continue;
    f.guarding = false; const near = d < 1.4;
    const res = f.takeHit({ from: K, dmg: (near ? 14 : 7) * (0.8 + h * 0.22) * ENV.scale(K, f), poise: near ? 50 + h * 10 : 30 + h * 12, push: 5 + h * 1.5, kind: near ? 'blade' : 'blunt', point: f.chest(), big: true, high: true, dir: to.normalize().setY(0.3) });
    K.fury = Math.min(100, K.fury + 9 * G.mods.fury); K.stats.hits++;
    if (res === 'down') putDown(f);
  }
}
// ------------------------------------------------------------------------------ combat resolution
const _pv = new THREE.Vector3();
const ENV = {
  get fx() { return G.fx; }, get world() { return G.world; }, get cam() { return G.cam; }, time: G.time,
  // what a blow weighs: the easing of a lost duel, the kind of man, and whatever Kael is carrying
  scale(A, D) {
    const K = G.kael, m = G.mods; let s = A.dmgScale ?? 1;
    if (A === G.vant) s *= 1 - G.ease * 0.18;
    if (A === K) { s *= (m.dmg[A.action?.name] || 1) * pace(D); if (K.hp < K.maxHp * 0.5) s *= m.low; if (K.fury >= 100) s *= m.full; }
    if (D === K) s *= m.taken;
    // Somebody who knew: House Violet beside him
    if (m.ally && D !== K && D.team === 'violet') s *= 0.5;
    if (m.ally && A !== K && A.team === 'violet') s *= 1.5;
    return s;
  },
  launch: (A) => A === G.kael && !!G.mods.launch[A.action?.name],
  pop(text, point, cls) { _pv.copy(point).project(camera); if (_pv.z > 1) return; ui.pop(text, (_pv.x * 0.5 + 0.5) * innerWidth, (-_pv.y * 0.5 + 0.5) * innerHeight, cls); },
};
// men sent flying (the boot, the flying kick, the throw) knock down whoever they land among
function bowling(dt) {
  for (const f of G.foes) {
    if (!(f.bowl > 0)) continue; f.bowl -= dt;
    for (const g of G.foes) {
      if (g === f || !g.alive() || g.state === 'down' || g.state === 'cine' || g.pos.distanceTo(f.pos) > 0.95) continue;
      const to = g.pos.clone().sub(f.pos).setY(0).normalize();
      g.hp = Math.max(0, g.hp - 4 * ENV.scale(G.kael, g)); g.knockDown(to.negate()); G.fx.dust(g.pos.clone().setY(g.pos.y + 0.1), 10);
      if (g.hp <= 0) putDown(g); else g.bowl = 0.35;
    }
  }
}
function strike(A, D) {
  const now = A.action, wall = D.guarding && D.kit?.shield(), r = resolve(A, D, ENV); if (!r) return; if (now && r.res !== 'evade') now.landed = true;
  if (wall && (r.res === 'break' || (r.clip.guardBreak && r.res !== 'evade' && r.res !== 'parry'))) { flingShield(D); if (r.res === 'hit' || r.res === 'stagger') { D.stagger(A.pos.clone().sub(D.pos).setY(0).normalize(), 1.6, 'broken'); r.res = 'break'; } }   /* a boot in the middle of it, or one cut too many */
  feedback(r, ENV); hitSound(r, D === G.kael || A === G.kael || D === G.vant || D === G.dorian ? 1 : 0.7);
  if (G.tut) lessonNote(r);
  const K = G.kael, V = G.vant, m = G.mods, duel = G.enc === 'duel', { res, dmg } = r;
  if (res === 'evade') { if (D === K && m.dashFury) K.fury = Math.min(100, K.fury + m.dashFury); return; }
  // the hardest moments get a frame of chalk on soot
  const hard = res === 'parry' ? 0.8 : res === 'clash' ? 0.9 : res === 'break' ? 0.7 : res === 'thrown' ? 0.9 : res === 'stagger' ? 0.6 : res === 'down' ? (D === V ? 1.6 : D === K ? 1.2 : D.kind === 'd' ? 1 : G.room && G.room.type === 'battle' ? 0.45 : 0.8) : D === K && dmg >= 15 ? 0.7 : 0;
  if (hard) impact(r.point, hard);
  if (res === 'parry' && r.turned && !G.said.has('turned')) { G.said.add('turned'); ui.sub(null, BOSSES.assayer.how, { hint: true }); setTimeout(() => ui.sub(null), 4200); }
  if (res === 'parry') { if (D === K) { K.fury = Math.min(100, K.fury + 14 * m.fury); K.riposte = m.riposte; if (m.turnDash) G.dashCool = 0; remark('parry', 2.2, 0.7); } return; }
  if (res === 'block') return;
  if (r.kind === 'fist' && G.walk) { if (A === K) G.walk.hits = (G.walk.hits || 0) + 1; if (r.clip.big || hard) wince(r.point, !!r.clip.big); }
  if (A === K) {
    K.fury = Math.min(100, K.fury + (res === 'clash' ? 12 : r.clip.big ? 9 : 6) * m.fury);
    G.kaelHits++;
    const nm = A.action?.name;
    // the dive kick bounces him back up off the man it lands on
    if (nm === 'divekick' && K.air) { K.vy = 5; K.airN = 0; K.vel.copy(K.forward()).multiplyScalar(-2); K.act('jump', { force: true, at: 0.1 }); }
    // the ram's shockwave: the man in front is thrown, the ones behind him in its line are shoved and stung
    if ((nm === 'ram' || nm === 'breach') && !A.action.wave) {
      A.action.wave = true; if (!G.said.has('ram') && nm === 'ram' && !toSay()) { G.said.add('ram'); say(CANON_VOICE.ram, 3.4); }
      for (const f of G.foes) {
        if (f === D || !f.alive() || f.state === 'down' || f.state === 'cine') continue;
        const to = f.pos.clone().sub(K.pos).setY(0), d = to.length(); to.normalize();
        if (d > 3 || to.dot(K.forward()) < 0.5) continue;
        f.hp = Math.max(f.hp > 3 ? 1 : 0, f.hp - 3); f.guarding = false; f.vel.addScaledVector(to, 4); f.anim.hitReact(0, 0.6);
        if (f.hp <= 0) { f.knockDown(to.clone().negate()); putDown(f); }
      }
    }
    // a man sent flying takes down whoever he is sent into
    if (res === 'thrown' && (nm === 'boot' || nm === 'flykick' || nm === 'throw' || nm === 'ram' || nm === 'roundhouse')) D.bowl = 0.7;
    if (G.room?.kind === 'pairing' && D === G.dorian && !G.tut) {
      if (K.fury >= 100 && !G.said.has('pfury')) { G.said.add('pfury'); say(PAIRING.fury, 3.4); }
      if (D.hp < D.maxHp * 0.5 && !G.said.has('phalf') && G.said.has(PAIRING.voiceAt[1][1])) { G.said.add('phalf'); say(PAIRING.half, 3.4, true); }
    }
    const BS = G.room?.set ? BOSSES[G.room.set] : null;
    if (BS) {
      if (K.fury >= 100 && !G.said.has('bfury')) { G.said.add('bfury'); say(BS.voice.fury, 3.4); }
      if (BS.voice.half && D.boss && D.hp < D.maxHp * 0.5 && !G.said.has('bhalf')) { G.said.add('bhalf'); say(BS.voice.half, 3.4, true); }
      // a kick (or anything that breaks a guard) opens the planted halberd for a moment
      if (D.ai?.o?.stance && (r.kind !== 'blade' || r.clip.guardBreak) && D.openT <= 0) { D.openT = 2.6; D.stance = false; ENV.pop('OPEN', r.point, 'gold'); }
    }
    if (duel) {
      if (K.fury >= 100 && !G.said.has('fury')) { G.said.add('fury'); say(TEXT.fury, 3.4); }
      if (D.hp < D.maxHp * 0.5 && !G.said.has('half') && G.said.has(TEXT.voiceAt[1][1])) { G.said.add('half'); say(TEXT.half, 3.4, true); }
    }
    if (res === 'break') remark('break', 1.6); if (K.fury >= 100) remark('full', 1.6);
  } else if (D === K) {
    if (K.hp < K.maxHp * 0.35 && K.hp > 0) remark('low', 0.8);
    K.fury = Math.min(100, K.fury + 4 * m.fury * m.hurtFury); K.invuln = Math.max(K.invuln, 0.35); ui.hurt(); G.hurtT = G.t;
    if (G.run) G.run.cost += dmg;
    if (duel && dmg >= 12 && !G.said.has('hurt')) { G.said.add('hurt'); say(TEXT.hurt, 3.2); }
    if (G.room?.set && dmg >= 10 && !G.said.has('bhurt')) { G.said.add('bhurt'); say(BOSSES[G.room.set].voice.hurt, 3.2); }
    if (G.room?.kind === 'pairing' && !G.tut && dmg >= 8 && !G.said.has('phurt')) { G.said.add('phurt'); say(PAIRING.hurt, 3.2); }
  }
  if (D.breaks && !D.broken && D.hp < D.maxHp * 0.2) { D.hp = D.maxHp * 0.2; if (!G.said.has('floor')) { G.said.add('floor'); ui.sub(null, BOSSES.keep.how, { hint: true }); setTimeout(() => ui.sub(null), 5000); } }
  if (G.tut && D === G.dorian && D.hp < D.maxHp * 0.6) D.hp = D.maxHp * 0.6;
  if (G.tut && D === K && K.hp < K.maxHp * 0.5) K.hp = K.maxHp * 0.5;
  if (res === 'down') {
    if (D === K && G.walk) { K.hp = Math.max(K.hp, Math.ceil(K.maxHp * 0.25)); }   // a fist fight in his own camp: he gets up
    else if (D === K) { if (G.enc !== 'melee') { if (windsLeft() > 0) secondWind(); else if (G.run) memoryBreaks(); else lost(); } }
    else putDown(D);
  }
}
// Cadet against cadet, beside the fight the camera is on: it lands, with a little steel and no ceremony.
const SHOUTS = ['PUSH!', 'FOR VIOLET!', 'WITH HIM!'];   // canon: House Violet's shouts in the Valley
function skirmish(A, D) {
  const wall = D.guarding && D.kit?.shield(), r = resolve(A, D, ENV); if (!r || r.res === 'evade') return; if (wall && r.res === 'break') flingShield(D);
  hitSound(r, 0.3);
  const d = r.dir.toArray();
  if (r.res === 'parry' || r.res === 'block' || r.res === 'break') { G.fx.sparks(r.point, [0, 1, 0], 8); return; }
  G.fx.sparks(r.point, d, 6); if (r.kind === 'blade') G.fx.blood(r.point, d, 4);
  if (r.res !== 'down') return;
  G.fx.dust(D.pos.clone().setY(G.world.height(D.pos.x, D.pos.z) + 0.1), 8);
  if (D.team !== 'teal') return oursDown(D, A);
  if (D.team === 'teal') { putDown(D, A); const R = G.room; if (R && G.t - (R.shout || 0) > 5) { R.shout = G.t; ENV.pop(SHOUTS[Math.floor(Math.random() * SHOUTS.length)], head(A), ''); } }
}
// One of his own is down (OURS: looks and staging; what is said is the line he already had for it, warTick). The fight holds for half a breath. His head goes
// round to them and for that long it is his own face; whoever is nearest goes and stands over them; the rest see it; and the cadet who did it had not known what it would be like
function oursDown(D, A) {
  const K = G.kael; if (G.mode !== 'fight' || G.room?.kind !== 'fight') return; Audio.play('down', 0.9);
  if (K.alive() && D.pos.distanceTo(K.pos) < 14) { G.ours = { f: D, t: 0 }; G.time.slow = Math.max(G.time.slow, 0.32); }
  if (A?.ai && A.hp > 0 && A.team === 'teal') { A.ai.scare = Math.max(A.ai.scare, 1.1); A.sayF = { face: 'fear', until: G.t + 1.3 }; }
  const near = G.allies.filter(f => f !== D && f.alive() && f.state !== 'down' && f.ai).sort((a, b) => a.pos.distanceTo(D.pos) - b.pos.distanceTo(D.pos)); let went = false;
  for (const f of near) { f.sayF = { face: 'worry', until: G.t + 1.5 }; if (!went && f.pos.distanceTo(D.pos) < 9) went = f.ai.tends(D); }
}
const OURS_DOWN = [[0, 'bare'], [0.8, 'strike'], [1.5, null]];
function seesOurs(K) { const o = G.ours; return o && o.t < 0.95 && o.f.state === 'down' ? _seen.copy(o.f.headPos()) : null; }
// what a blow sounds like, by what came of it
function hitSound(r, k = 1) {
  const res = r.res, blade = (r.kind || 'blade') === 'blade';
  if (res === 'evade') return;
  if (r.kind === 'fist') {   // knuckles: no steel in any of it
    if (res === 'parry') return Audio.play('slap', k); if (res === 'block' || res === 'break') { Audio.play('slap', k * 0.8); if (res === 'break') Audio.play('punch', k); return; }
    Audio.play(r.clip.big || res === 'down' || res === 'thrown' ? 'punchBig' : 'punch', k); if (res === 'down' || res === 'thrown') Audio.play('down', k * 0.8); return; }
  if (res === 'parry') return Audio.play('parry', k);
  if (res === 'clash') { Audio.play('parry', k * 0.9); return Audio.play('heavy', k * 0.6); }
  if (res === 'block') return Audio.play('block', k);
  if (res === 'break') return Audio.play('break', k);
  if (res === 'down' || res === 'thrown') { Audio.play('heavy', k); Audio.play('down', k * 0.8); }
  else Audio.play(blade ? 'cut' : 'thud', k * (res === 'stagger' ? 1.1 : 0.9));
  if (r.D === G.kael) Audio.play('hurt', k);
}
// the score and the bed under each place: the desk, a memory, the Pairing, the camp, the battles, the Ford
function soundScene() {
  const v = G.view, R = G.room;
  let m = 'spire', a = 'hum';
  if (v === 'hub' && G.hub?.inLand) { m = 'memory'; a = 'furnace'; }
  if (v === 'recall') { m = 'memory'; a = G.recall?.where || 'furnace'; }
  else if (v === 'valley') {
    if (!R) { m = G.enc === 'melee' ? 'battle' : 'ford'; a = 'river'; }
    else if (R.kind === 'pairing') { m = 'pairing'; a = null; }
    else if (R.kind === 'campday') { const lit = G.walk?.lit; m = lit ? 'fire' : 'valley'; a = lit ? 'fire' : 'river'; }
    else if (R.kind === 'stack') { m = G.walk ? 'valley' : 'battle'; a = R.stage ? null : 'river'; }
    else if (R.kind === 'night') { m = 'night'; a = R.id === 'dais' ? null : 'fire'; }
    else if (R.kind === 'boss') { m = R.night ? 'night' : 'ford'; a = R.set === 'lamp' ? 'fire' : R.set === 'keep' || R.set === 'pinning' ? null : 'river'; }
    else if (R.kind === 'camp' || R.night) { m = 'night'; a = 'fire'; }
    else if (R.kind === 'ford' || G.enc === 'duel') { m = 'ford'; a = 'river'; }
    else { m = 'battle'; a = 'river'; }
  }
  const dark = !!(R && (R.night || R.kind === 'night' || R.kind === 'camp')) || /night|dusk/.test(G.hour || '');
  Audio.music(m); Audio.ambient(a, dark); Audio.tick();
}
// a man of the other House is down for good
function putDown(D, by = G.kael) {
  const K = G.kael, m = G.mods;
  if (D === G.vant) { G.endT = G.t; victory(); return; }
  if (D === G.dorian) { D.ai?.drop?.(); G.time.slow = Math.max(G.time.slow, 1.0); return; }
  if (D.breaks && !D.broken) return;   // he cannot be beaten down
  if (D.boss && G.room?.kind === 'boss') { G.felled++; if (G.run) G.run.felled++; G.time.slow = Math.max(G.time.slow, G.foes.some(f => f.hp > 0) ? 0.5 : 1.2); return; }
  G.felled++; if (G.run) G.run.felled++;
  D.ai?.drop(); if (D.kind === 'f') leaderDown(D, by);
  const over = !!G.room && G.room.kind === 'fight' && G.room.spawned >= roomTotal(G.room) && !G.foes.some(f => f.hp > 0); if (over) { G.last = { f: D, by }; G.time.slow = Math.max(G.time.slow, 0.8); }   /* whoever it was that did it */
  if (by !== K) return;
  remark('kill', 3, 0.5);
  if (m.feed) K.hp = Math.min(K.maxHp, K.hp + m.feed);
  if (m.felledFury) K.fury = Math.min(100, K.fury + m.felledFury);
  if (m.climb) { K.maxHp += m.climb; K.hp += m.climb; }
  // the last man of the day falls slowly; in the press of a battle the fight does not stop for each one
  const last = G.room ? G.room.spawned >= roomTotal(G.room) && !G.foes.some(f => f.hp > 0) : !G.foes.some(f => f.hp > 0);
  G.time.slow = Math.max(G.time.slow, last ? 0.6 : G.room && G.room.type === 'battle' ? 0.12 : 0.3);
}

// ------------------------------------------------------------------------------ impact frames
// One or two frames of high contrast on the hardest hits: the fighters flat chalk on soot, then soot on
// chalk, with line work thrown out from the blow. The world is not drawn at all.
const CHALK = new THREE.Color('#efe8d8'), SOOT = new THREE.Color('#12100e');
const chalkMat = new THREE.MeshBasicMaterial({ color: CHALK, fog: false, toneMapped: false, side: THREE.DoubleSide });
function impact(point, k = 1) {
  if (!G.flashes) return;
  const I = G.imp; I.d = I.t = 0.045 + 0.035 * Math.min(1.6, k); I.two = k >= 1;
  _pv.copy(point).project(camera);
  ui.impact((_pv.x * 0.5 + 0.5) * innerWidth, (-_pv.y * 0.5 + 0.5) * innerHeight, k);
}
function draw(dt) {
  const I = G.imp;
  if (G.ins?.key) { G.ins.update(dt); G.ins.render(renderer, innerWidth / innerHeight); return; }   /* the thing he is looking at, close to, in place of the valley */
  if (I.t <= 0) { renderer.render(scene, camera); return; }
  I.t -= dt;
  const inv = I.two && I.t < I.d * 0.42, bg = scene.background, auto = renderer.shadowMap.autoUpdate;
  scene.background = inv ? CHALK : SOOT; chalkMat.color.copy(inv ? SOOT : CHALK); ui.countInk(inv);
  scene.overrideMaterial = chalkMat; camera.layers.set(1); renderer.shadowMap.autoUpdate = false;
  renderer.render(scene, camera);
  scene.overrideMaterial = null; camera.layers.set(0); renderer.shadowMap.autoUpdate = auto; scene.background = bg;
  if (I.t <= 0) { ui.impactOff(); ui.countInk(false); }
}

// who is on the grass, and how (world/trample.js): a step lays it over, a fight wears it down to the earth, a man lying in it lays more
const treadOne = (f, dt) => {
  if (!f?.c?.root.visible || f.lift > 0.25 || f.air) return; const p = f.pos;
  if (f.state === 'down' || f.hp <= 0) { const s = Math.sin(f.facing), c = Math.cos(f.facing); for (const k of [-0.6, 0.1, 0.7]) tread(p.x + s * k, p.z + c * k, 0.6, 1, dt * 0.3); return; }
  const v = Math.hypot(f.vel.x, f.vel.z); tread(p.x, p.z, v > 0.4 ? 0.66 : 0.52, v > 0.4 ? 1 : 0.8, dt * (v > 0.4 ? 1.5 : 0.05));
};
function treadAll(dt) { treadOne(G.kael, dt); if (G.enc === 'ford' || G.vant?.c.root.visible) treadOne(G.vant, dt); for (const f of G.foes) treadOne(f, dt); for (const f of G.allies || []) treadOne(f, dt); { const L = FALLEN?.list || [], q = L.length && L[Math.floor(G.t * 30) % L.length]; if (q) for (const k of [-0.6, 0.1, 0.7]) tread(q.x + Math.sin(q.yaw) * k, q.z + Math.cos(q.yaw) * k, 0.6, 1, dt * 0.3 * L.length); } if (G.walk) for (const o of G.walk.folk) treadOne(o.f, dt); }

// ------------------------------------------------------------------------------ ELEVEN
// A full reserve, the cut held: eleven blows, one for each second the furnace doors stood open. Each is
// its own shot, counted in chalk, and the cuts come faster as the number climbs. The first is full length;
// after that the same shots run at a tighter pace. Any button skips to the eleventh.
const COUNT = ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE', 'TEN', 'ELEVEN'];
// the move, how the other man takes it, the gap between them, what it costs him, and where the camera is:
// p [toward Kael, to the side, height] from the other man; l [how far toward Kael it looks, height]
const BLOWS = [
  { clip: 'chain1', react: 'hitR', gap: 1.25, dmg: 7, p: [0.6, 3.3, 1.3], l: [0.5, 1.15] },
  { clip: 'chain2', react: 'hitL', gap: 1.25, dmg: 7, p: [0.9, -2.5, 0.8], l: [0.4, 1.2] },
  { clip: 'kick', react: 'hitGut', gap: 1.42, dmg: 8, p: [-1.7, 1.2, 0.5], l: [0.5, 0.9] },
  { clip: 'ram', react: 'hitGut', gap: 1.3, dmg: 8, p: [0.75, 2.3, 1.3], l: [0.3, 1.1] },
  { clip: 'butt', react: 'hitFace', gap: 0.85, dmg: 8, p: [0.42, -2.0, 1.7], l: [0.5, 1.5] },
  { clip: 'dashcut', react: 'hitR', gap: 1.25, dmg: 8, p: [2.2, 1.9, 1.85], l: [0.2, 1.4] },
  { clip: 'chain2', react: 'hitL', gap: 1.25, dmg: 9, p: [-0.6, -2.0, 0.35], l: [0.35, 1.3] },
  { clip: 'chain1', react: 'hitR', gap: 1.25, dmg: 9, p: [-1.5, -1.5, 1.7], l: [0.9, 1.45] },
  { clip: 'heavy', react: 'reel', gap: 1.45, dmg: 12, p: [1.0, 3.0, 3.6], l: [0.4, 0.9] },
  { clip: 'upcut', react: 'lifted', gap: 1.2, dmg: 10, lift: 0.7, p: [2.2, -2.6, 0.4], l: [0.2, 1.75] },
  { clip: 'chain3', react: 'thrown', gap: 1.4, dmg: 34, p: [-0.9, 2.7, 0.55], l: [0.4, 1.5] },
];
const LEAD = [0.26, 0.23, 0.21, 0.19, 0.17, 0.15, 0.14, 0.13, 0.13, 0.13, 0];
const HOLD = [0.52, 0.46, 0.4, 0.35, 0.31, 0.27, 0.23, 0.2, 0.21, 0.28, 1.2];
function startEleven(D) {
  const K = G.kael, seen = G.ledger.seen.eleven || 0;
  G.ledger.seen.eleven = seen + 1; saveLedger(G.ledger);
  const ax = K.pos.clone().sub(D.pos).setY(0); if (ax.lengthSq() < 1e-4) ax.set(0, 0, 1); ax.normalize();
  const E = G.el = { D, half: D.hp <= D.maxHp * 0.5, i: -1, phase: 'open', t: 0, until: 0.85, pace: seen ? 0.55 : 1, skip: false, t0: G.t, ax, sd: new THREE.Vector3(ax.z, 0, -ax.x), kts: 1, dts: 0, trail: false };
  E.until *= E.pace;
  G.mode = 'cine'; ui.hud(false); input.showTouch(false); G.time.hitstop = 0; G.time.slow = 0; Audio.play('fury');
  K.fury = 0; K.state = 'cine'; K.action = null; K.queued = null; K.air = false; K.vy = 0; K.lift = 0; K.plunging = false; K.hover = false; K.vel.set(0, 0, 0); K.move.set(0, 0); K.invuln = 99; K.orbit = null;
  K.facing = Math.atan2(-ax.x, -ax.z);
  D.state = 'cine'; D.action = null; D.pull = null; D.orbit = null; D.hook = null; D.vel.set(0, 0, 0); D.move.set(0, 0); D.guarding = false; D.anim.stop(0.02);
  D.facing = Math.atan2(ax.x, ax.z); D.c.wear.uTele.value = 0;
  for (const f of G.foes) if (f.trail) f.trail.on = false;
  if (G.ring.token && G.ring.token.me !== D) G.ring.token = null;
  K.anim.play('roar', { fade: 0 });
  ui.eleven(true);
  // the opening: up at him from below, the furnace coming up under the picture
  const h = head(K), o = K.pos, c = (a, s, y) => [o.x - ax.x * a + E.sd.x * s, Math.max(G.world.height(o.x - ax.x * a + E.sd.x * s, o.z - ax.z * a + E.sd.z * s) + 0.25, o.y + y), o.z - ax.z * a + E.sd.z * s];
  G.cam.cut([c(2.3, 1.0, 0.7), [h.x, h.y - 0.25, h.z]], [c(1.7, 0.7, 0.55), [h.x, h.y - 0.12, h.z]], E.until + 0.3);
  G.cam.shake(0.35);
  impact(K.chest(), 0.8);   // the first frame of it is soot and chalk
}
function elevenShot(i, dur) {
  const E = G.el, D = E.D, B = BLOWS[i], o = D.pos, { ax, sd } = E;
  const P = (k) => { const x = o.x + ax.x * B.p[0] * k + sd.x * B.p[1] * k, z = o.z + ax.z * B.p[0] * k + sd.z * B.p[1] * k; return [x, Math.max(G.world.height(x, z) + 0.28, o.y + B.p[2]), z]; };
  const L = [o.x + ax.x * B.gap * B.l[0], o.y + B.l[1], o.z + ax.z * B.gap * B.l[0]];
  G.cam.cut([P(1), L], [P(0.86), L], dur + 0.4);
}
function elevenNext() {
  const E = G.el, K = G.kael, D = E.D;
  E.i++;
  while (E.skip && E.i < 10) { elevenLand(E.i, true); E.i++; }
  const i = E.i, B = BLOWS[i], clip = K.anim.moves[B.clip];
  // he is wherever the blow needs him
  const nx = D.pos.x + E.ax.x * B.gap, nz = D.pos.z + E.ax.z * B.gap;
  if (G.world.walkable(nx, nz)) { K.pos.x = nx; K.pos.z = nz; }
  K.facing = Math.atan2(D.pos.x - K.pos.x, D.pos.z - K.pos.z); K.lift = 0; K.place(); K.anim.replant();
  const lead = Math.max(0.09, LEAD[i] * E.pace);
  if (i < 10) K.anim.play(B.clip, { fade: 0, at: clip.pre, speed: Math.max(0.15, (clip.contact - clip.pre) / lead) });
  else { K.anim.play(B.clip, { fade: 0 }); E.hang = 0; }
  E.tc = clip.contact; E.air = clip.pre;
  E.phase = 'wind'; E.t = 0; E.kts = 1; E.dts = 0; E.trail = true;
  elevenShot(i, (i < 10 ? lead : 0.9 * E.pace) + HOLD[i] * E.pace);
}
// the blow arrives
function elevenLand(i, quiet) {
  const E = G.el, K = G.kael, D = E.D, B = BLOWS[i], last = i === 10, clip = K.anim.moves[B.clip], kind = clip.kind || 'blade';
  D.hp = last ? Math.max(0, D.hp - B.dmg) : Math.max(1, D.hp - B.dmg);
  if (!quiet) { Audio.play('count', i + 1); Audio.play(last ? 'heavy' : kind === 'blade' ? 'cut' : 'thud', last ? 1.2 : 0.8); }
  D.stats.taken += B.dmg; K.stats.hits++; G.kaelHits++;
  const w = D.c.wear; w.uScratch.value = Math.min(0.8, w.uScratch.value + 0.04); w.uDamage.value = Math.min(0.7, w.uDamage.value + 0.03); w.uDirt.value = Math.min(0.7, w.uDirt.value + 0.02);
  if (quiet) return;
  const to = D.pos.clone().sub(K.pos).setY(0).normalize();
  const point = (kind === 'butt' ? D.headPos() : D.chest()).addScaledVector(to, -0.22); if (kind === 'kick' || kind === 'ram') point.y -= 0.18;
  if (kind === 'blade') D.bleed(point);
  feedback({ A: K, D, clip: { big: last || B.react === 'reel' }, kind, point, dir: to.clone().setY(0.35).normalize(), res: last ? 'thrown' : 'hit', dmg: B.dmg }, ENV);
  G.time.hitstop = 0; G.time.slow = 0;
  D.flash = 1; D.jolt = 0.045;
  if (!last) { D.anim.play(B.react, { fade: 0 }); D.lift = B.lift || 0; }
  ui.count(COUNT[i], i, last);
  impact(point, last ? 1.6 : i === 9 ? 1.1 : 0.55 + i * 0.03);
  G.cam.shake(last ? 1 : 0.3 + i * 0.03);
}
function elevenTick(dt) {
  const E = G.el, K = G.kael, D = E.D; E.t += dt;
  if (E.phase === 'open') { if (E.t >= E.until || E.skip) elevenNext(); return; }
  const a = K.anim.action, i = E.i, last = i === 10;
  if (E.phase === 'wind') {
    // the eleventh: he goes up, and hangs there
    if (last && a && E.hang === 0 && a.t >= E.air) { E.hang = E.skip ? 0.05 : 0.55 * E.pace; a.speed = 0; K.lift = D.lift * 0.55 + 0.25; }
    if (last && E.hang > 0 && a && a.speed === 0) { E.hang -= dt; if (E.hang <= 0) { a.speed = 1; E.hang = -1; } return; }
    if (!a || a.t >= E.tc) {
      elevenLand(i);
      E.phase = 'hold'; E.t = 0; E.until = HOLD[i] * E.pace;
      if (last) {
        // down through him: he is thrown, and anyone standing close goes back
        K.lift = 0; D.lift = 0; E.kts = E.dts = 0.3; E.trail = false;
        const toward = K.pos.clone().sub(D.pos).setY(0).normalize();
        if (D.breaks && !D.broken && E.half) breakBlade(D); else { D.state = 'idle'; D.fall(toward, true, 6.5); }
        G.fx.dust(D.pos.clone().setY(D.pos.y + 0.1), 26);
        for (const f of G.foes) if (f !== D && f.alive() && f.state !== 'down' && f.pos.distanceTo(D.pos) < 3.4) { f.stagger(D.pos.clone().sub(f.pos).setY(0).normalize(), 4.5); }
      } else E.kts = E.dts = 0;
    }
    return;
  }
  // hold: the frame stands, the chalk on it
  if (E.skip && !last) E.until = Math.min(E.until, 0.04);
  if (E.t >= E.until) { if (!last) elevenNext(); else elevenEnd(); }
}
function elevenEnd() {
  const E = G.el, K = G.kael, D = E.D;
  G.el = null; ui.eleven(false);
  K.lift = 0; D.lift = 0; K.invuln = 0.8; K.state = 'idle'; K.anim.stop(0.2); K.anim.replant();
  G.cam.release(); G.mode = 'fight'; ui.hud(true); input.showTouch(!!input.touch && (input.mode === 'touch' || touchy));
  G.time.slow = 0.5;
  if (D.breaks && !D.broken) D.hp = Math.max(D.hp, D.maxHp * 0.2);
  if (D.broken) { D.hp = 0; D.state = 'cine'; }
  else if (D.hp <= 0) putDown(D); else if (D.boss) D.steadyT = 0;
  { const v = G.room?.set && BOSSES[G.room.set]?.voice?.eleven; if (v && !G.said.has('beleven')) { G.said.add('beleven'); setTimeout(() => say(v, 3.8), 700); } }
}
// the eleventh comes down on his blade: it breaks a hand above the hilt, and he is on his knees
function breakBlade(D) {
  D.broken = true; D.hp = 0; D.state = 'cine'; D.action = null; D.vel.set(0, 0, 0); D.move.set(0, 0);
  const bl = D.c.sockets.blade; if (bl) { bl.group.scale.set(1, 1, 0.16); G.fx.sparks(D.blade ? D.blade.tip.getWorldPosition(new THREE.Vector3()) : D.chest(), [0, 1, 0], 60); }
  D.poses = D.poses || posesFor(D.c); D.anim.stop(0.05); D.anim.override = D.poses.kneel; D.anim.force = true; if (D.trail) D.trail.on = false;
  Audio.play('break', 1.2); Audio.play('parry', 1);
}

// ------------------------------------------------------------------------------ the set pieces after the Ford
// Each of them is built the first time he is met.
const BOSSF = {};
// The named of the camp wear their own faces (char/assay2.js, all provisional). Those who are also fought (the Sisters
// Vey, Corin, Lucan) share the one fighter with their fight; the rest are built once, plainly, the first time they are met.
const FOLKF = {}, OWN_BODY = new Set(['petra', 'oswin', 'thorne', 'merrow', 'ansa', 'oria', 'corin', 'lucan']);
async function folkFighter(id, name) {
  if (id === 'lucan' || ASSAY2[id]) return bossFighter(id, ASSAY2[id]?.name || name);
  if (FOLKF[id]) return FOLKF[id];
  G.waiting = true; const c = join(await buildCharacterAsync({ ...FOLK_OWN[id], expressive: true }, { quality: P.char * 0.75 }, SLICE));   /* a face that moves when they speak (char/expression.js) */
  if (c.expr) for (const _ of c.expr.warmSome(qName === 'mobile' ? ['mask', 'stern'] : ['mask', 'stern', 'worry', 'set', 'grief', 'smirk', 'fury'], renderer)) await new Promise(r => setTimeout(r, 0));
  G.waiting = false;
  const f = new Fighter(c, { scene, world: G.world, fx: G.fx, pos: [0, 0, 60], facing: 0, hp: 24, poise: 12, speed: 3.6, team: id === 'merrow' ? 'teal' : 'violet', name });
  f.trail = G.fx.trail(c.sockets.blade, [1, 0.9, 0.8]); f.update(1 / 60); chalked(f); c.root.visible = false; warmAll();
  return FOLKF[id] = f;
}
async function ownBodies(list) { const own = {}; for (const o of list) if (OWN_BODY.has(o.body) && !own[o.body]) own[o.body] = await folkFighter(o.body, o.name); return own; }
// ---- how each of the set-piece people holds himself (OURS): `meet` while he is introduced, `guard` in the fight, `ground`
// when Voss has come down. Laid over the school's guard, so whatever a pose does not name stays the school's.
const nv3 = (v) => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
const bladeAt = (p, aim, up, pole = [-0.7, -0.4, -0.4]) => ({ p, aim: nv3(aim), up: nv3(up), blade: true, pole }), handAt = (p, aim, up, pole = [0.75, -0.3, -0.5]) => ({ p, aim: nv3(aim), up: nv3(up), pole });
// How each kind stands between blows (OURS)
const WAYS = {
  // both hands on it, the shoulders up round his ears, and he cannot keep the point still
  early: { hips: [0, -0.07, -0.06], hipRot: [0, 20, 0], spine: [10, -12, 0], neck: [2, -4, 0], head: [-4, -4, 0], clavR: [0, 0, -15], clavL: [0, 0, 15], R: bladeAt([-0.08, -0.16, 0.34], [0.12, 0.66, 0.74], [0, 0.74, -0.66], [-0.75, -0.6, 0]), L: handAt([-0.02, -0.22, 0.31], [-0.95, 0.1, 0.1], [0, 0.6, 0.8], [0.75, -0.5, 0]), gripR: 1, gripL: 0.85 },
  // upright, his weight on the back foot, the point down in front of him: come on, then
  wait: { hips: [0, -0.06, -0.06], hipRot: [0, 30, 0], spine: [0, -20, 0], neck: [0, -4, 0], head: [2, -6, 0], R: bladeAt([-0.2, -0.36, 0.34], [0.16, -0.42, 0.89], [0, 0.9, 0.42], [-0.7, -0.6, -0.1]), L: handAt([0.24, -0.3, 0.2], [-0.1, -0.2, 0.97], [0, 1, 0.2], [0.8, -0.5, -0.2]), gripL: 0.15, fR: { p: [-0.07, 0.086, 0.22], yaw: -4 }, fL: { p: [0.13, 0.086, -0.26], yaw: 72 } },
  // the blade carried up at the shoulder, on parade, the other hand on his hip
  lead: { hips: [0, -0.02, 0], hipRot: [0, 16, 0], spine: [-2, -12, 0], neck: [0, -2, 0], head: [-3, -2, 0], R: bladeAt([-0.2, -0.3, 0.24], [-0.05, 0.97, 0.12], [0, -0.12, 0.97], [-0.8, -0.5, -0.2]), L: handAt([0.24, -0.37, -0.02], [-0.45, -0.35, -0.8], [-0.6, 0.6, 0.2], [1, -0.1, -0.35]), gripL: 0.5 },
  // side on, the lance level at the hip in both hands and the point of it on you
  long: { hips: [0, -0.07, -0.03], hipRot: [0, -28, 0], spine: [6, -12, 0], neck: [0, 12, 0], head: [-2, 22, 0], R: bladeAt([-0.22, -0.26, 0.12], [0.6, 0.1, 0.79], [0, 0.99, -0.13], [-0.8, -0.1, -0.6]), L: { ...handAt([-0.06, -0.23, 0.42], [-0.95, 0.15, 0.2], [0, 0.9, 0.4], [0.8, -0.5, 0]), hold: 1, at: 0.42 }, gripR: 1, gripL: 0.85, fL: { p: [0.12, 0.086, 0.26], yaw: 6 }, fR: { p: [-0.14, 0.086, -0.22], yaw: -50 } },
  // taught: side on and tall, the point out at arm's length and the other fist at his belt
  duel: { hips: [0, -0.05, -0.02], hipRot: [0, 34, 0], spine: [0, 6, 0], neck: [0, -14, 0], head: [-3, -20, 0], R: bladeAt([-0.18, -0.13, 0.42], [-0.6, 0.2, 0.78], [0, 0.97, -0.2], [-0.7, -0.6, 0]), L: handAt([0.13, -0.33, 0.17], [-0.85, 0.1, 0.35], [0, 0.2, 0.97], [0.95, -0.1, -0.3]), gripR: 1, gripL: 0.8, fR: { p: [-0.06, 0.086, 0.24], yaw: -4 }, fL: { p: [0.12, 0.086, -0.24], yaw: 74 } },
  // low and quick, the blade trailed behind where it cannot be watched, the free hand out in front
  quick: { hips: [0, -0.1, 0.02], hipRot: [0, -14, 0], spine: [16, 14, 0], neck: [-2, -2, 0], head: [-10, -4, 0], R: bladeAt([-0.04, -0.25, 0.2], [-0.5, -0.22, -0.84], [0, 0.9, -0.3], [-0.85, -0.1, -0.5]), L: handAt([0.2, -0.2, 0.34], [-0.15, 0.35, 0.92], [0.35, -0.85, 0.3]), gripR: 1, gripL: 0.2, fL: { p: [0.13, 0.086, 0.24], yaw: 10 }, fR: { p: [-0.14, 0.086, -0.2], yaw: -44 } },
  // the shield in front of all of him, and the blade back over his shoulder with his weight behind it
  wall: { hips: [0, -0.09, 0], hipRot: [0, -24, 0], spine: [10, 10, 0], neck: [0, 4, 0], head: [0, 6, 0], R: bladeAt([-0.27, -0.02, 0.1], [-0.12, 0.86, -0.42], [0, 0.42, 0.86], [-0.85, -0.3, -0.35]), L: handAt([0.0, -0.17, 0.36], [-0.97, 0.12, 0.05], [-0.05, 0.1, -1], [0.9, -0.42, 0.1]), gripL: 1, fL: { p: [0.13, 0.086, 0.24], yaw: 8 }, fR: { p: [-0.16, 0.086, -0.2], yaw: -44 } },
};
WAYS.wallUp = { ...WAYS.wall, hips: [0, -0.12, 0.02], spine: [14, 8, 0], L: handAt([0.0, -0.06, 0.38], [-0.97, 0.12, 0.05], [-0.05, 0.1, -1], [0.9, -0.42, 0.1]) };
const STANCE = {
  // one guard cut in two and shared between them: Ansa's right side leads and her point is low, Oria's left leads and hers is high
  ansa: { guard: { hipRot: [0, 32, 0], spine: [4, -24, 0], R: bladeAt([-0.14, -0.32, 0.38], [0.14, 0.22, 0.96], [0, 0.97, -0.22], [-0.7, -0.6, 0]) } },
  oria: { guard: { hipRot: [0, -30, 0], spine: [4, 20, 0], neck: [0, 6, 0], head: [-2, 4, 0], R: bladeAt([-0.24, 0.1, 0.18], [0.2, 0.06, 0.98], [0, 1, -0.06], [-0.9, 0.1, -0.3]),
    fL: { p: [0.07, 0.086, 0.24], yaw: 4 }, fR: { p: [-0.13, 0.086, -0.2], yaw: -72 } } },
  // he does not want this: the weight back, the shoulders up round the ears, an open hand between them
  corin: { guard: { hips: [0, -0.075, -0.04], hipRot: [0, 22, 0], spine: [13, -16, 0], neck: [6, -4, 0], head: [2, -4, 4], R: bladeAt([-0.2, -0.3, 0.24], [0.22, 0.6, 0.77], [0, 0.79, -0.61], [-0.7, -0.6, -0.1]),
    L: handAt([0.16, -0.08, 0.36], [-0.1, 0.92, 0.35], [-0.1, -0.35, 0.92], [0.7, -0.7, 0]), gripL: 0.12 } },
  // the halberd stood on its butt beside him, the chin up, the free hand behind his back: a man who is read out, not fought
  voss: { guard: { hips: [0, -0.01, 0], hipRot: [0, 10, 0], spine: [-4, -6, 0], neck: [0, -2, 0], head: [-6, -2, 0], R: bladeAt([-0.3, -0.36, 0.14], [0.02, 1, 0.05], [0, -0.05, 1]), fR: { p: [-0.12, 0.086, 0.05], yaw: -14 }, fL: { p: [0.12, 0.086, -0.05], yaw: 14 } },
    // and in the mud: bent, wide, both hands on the shaft
    ground: { hips: [0, -0.15, 0.02], hipRot: [0, 30, 0], spine: [22, -18, 5], neck: [-4, 0, 0], head: [-8, -6, -6], R: bladeAt([-0.22, -0.3, 0.26], [0.22, 0.12, 0.97], [0, 0.99, -0.12], [-0.8, -0.4, -0.2]),
      L: handAt([0.0, -0.26, 0.46], [-0.9, -0.1, 0.3], [0, 1, 0], [0.8, -0.5, 0]), gripL: 0.9, fR: { p: [-0.16, 0.086, 0.28], yaw: -14 }, fL: { p: [0.2, 0.086, -0.26], yaw: 52 } } },
  // the point low and out to the side, the other hand open: he would sooner ask
  lucan: { guard: { hipRot: [0, 22, 0], spine: [0, -16, 0], neck: [0, -2, 2], head: [0, -4, 5], R: bladeAt([-0.26, -0.42, 0.26], [-0.18, -0.4, 0.9], [-0.05, 0.91, 0.4], [-0.7, -0.5, -0.2]),
    L: handAt([0.27, -0.4, 0.16], [0.15, -0.45, 0.88], [0.1, 0.88, 0.45], [0.8, -0.4, -0.2]), gripL: 0.1 } },
  // thirty years behind a chair: both hands on the pommel, the point on the stone. In the fight it only comes up to his side
  blade: { meet: { hips: [0, -0.004, 0], hipRot: [0, 0, 0], spine: [-2, 0, 0], neck: [0, 0, 0], head: [1, 0, 0], R: bladeAt([-0.02, -0.09, 0.3], [0, -1, 0.05], [0, 0.05, 1], [-0.95, -0.2, 0]), L: handAt([0.045, -0.05, 0.29], [-0.9, -0.3, 0.15], [0, -0.3, -0.95], [0.95, -0.2, 0]), gripL: 0.7,
      fR: { p: [-0.13, 0.086, 0], yaw: -14 }, fL: { p: [0.13, 0.086, 0], yaw: 14 } },
    guard: { hips: [0, -0.01, 0], hipRot: [0, 12, 0], spine: [-1, -8, 0], neck: [0, -2, 0], head: [0, -2, 0], R: bladeAt([-0.27, -0.46, 0.08], [0.02, -0.5, 0.86], [0, 0.86, 0.5], [-0.7, -0.3, -0.6]), fR: { p: [-0.12, 0.086, 0.08], yaw: -8 }, fL: { p: [0.12, 0.086, -0.06], yaw: 26 } } },
};
// bent low and to the right, the hand down on the hilt, the face up: he does not take his eyes off Kael to do it
const SNATCH = { hips: [-0.12, -0.55, 0], hipRot: [36, 4, -14], spine: [62, 8, -30], neck: [-10, 0, 0], head: [-16, 0, 0], R: bladeAt([-0.4, -0.12, 0.68], [-0.97, -0.2, 0.1], [-0.2, 0.97, 0], [-0.8, -0.3, -0.4]), gripR: 0.8,
  L: handAt([0.24, -0.34, 0.24], [-0.3, -0.5, 0.8], [-0.3, 0.8, 0.5], [0.9, -0.2, -0.3]), gripL: 0.4, fL: { p: [0.15, 0.086, 0.2], yaw: 10 }, fR: { p: [-0.15, 0.11, -0.24], yaw: -26, pitch: 24 } };
function stand(f, k = 'guard') { const P = STANCE[f.who]; if (!P) return; f.guard0 = f.guard0 || f.anim.guard; const s = k && (P[k] || P.guard); f.anim.guard = s ? { ...f.guard0, ...s } : f.guard0; f.anim.force = true; }
// a blade out of the hand and lying on the ground, and put back in it (OURS). The socket itself is moved: nothing is built
function layBlade(f, x, z, yaw, up = 0.035) {
  const g = f.c.sockets.blade?.group; if (!g || g.userData.home) return;
  g.userData.home = { to: g.parent, p: g.position.clone(), q: g.quaternion.clone(), s: g.scale.clone() };
  const k = f.c.root.scale.x; scene.add(g); g.position.set(x, G.world.height(x, z) + up, z); g.rotation.set(0, yaw, 0); g.scale.multiplyScalar(k); f.trail.on = false; G.fx.dust(g.position.clone(), 4); if (G.mode === 'cine') Audio.play('laid', 0.9);
}
const crownOn = (f, on) => f.c.root.traverse(o => { if (/^crown/.test(o.name)) o.visible = on; });
// everything a scene took off him, put back: his blade, his cloak, his crown, his face and the way he stands
function mend(f) {
  const g = f.c.sockets.blade?.group, h = g?.userData.home; if (h) { h.to.add(g); g.position.copy(h.p); g.quaternion.copy(h.q); g.scale.copy(h.s); g.userData.home = null; }
  if (f.bare) { scene.add(f.anim.cape.mesh); f.bare = false; }
  if (f.who === 'lucan') crownOn(f, true);
  if (RING) RING.visible = false;
  f.faces = BOSS_FACE[f.who] || f.faces; f.sayF = f.glance = null; stand(f, null);
}
let RING = null;   // Lucan's circlet, once it is on the stone
const UPRIGHT = { spine: [4, 0, 0], neck: [0, 0, 0], head: [2, 0, 0] };   // knelt, but with the face up where the shot can read it
// down on his knees where the ending wants him, whatever the fight left him doing
// the slate somebody keeps the column on, in the left hand
function slateFor(f) {
  if (f.slate) return;
  const g = new THREE.Group(), fr = new THREE.MeshStandardMaterial({ color: '#6a4a32', roughness: 0.7 }), sl = new THREE.MeshStandardMaterial({ color: '#2a2c2e', roughness: 0.6 });
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.014, 0.27), fr); g.add(frame);
  const face = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.016, 0.24), sl); g.add(face);
  // the column in chalk, and one more name below it with a box drawn round it
  const ch = new THREE.MeshBasicMaterial({ color: '#cfcac0' });
  for (let k = 0; k < 10; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.06 + (k * 37 % 5) * 0.012, 0.002, 0.004), ch); m.position.set(-0.03, 0.0095, -0.1 + k * 0.017); g.add(m); }
  const bx = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.002, 0.024), ch); bx.position.set(-0.02, 0.0095, 0.085); g.add(bx);
  const bi = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.0025, 0.016), sl); bi.position.set(-0.02, 0.0098, 0.085); g.add(bi);
  const nm = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.0028, 0.004), ch); nm.position.set(-0.02, 0.0102, 0.085); g.add(nm);
  g.rotation.set(0.7, 0, Math.PI / 2); g.position.set(0, -0.02, 0.1);   /* tipped back toward her, to be written on */
  f.c.sockets.gripL.add(g); f.slate = g;
}
function onKnees(f, pos, facing, pose = 'kneel') {
  f.hp = 0; f.lift = 0; f.air = f.hover = f.hovering = false; f.vy = f.spin = f.tiltP = f.tiltR = 0; f.state = 'cine'; f.action = null; f.pull = null; f.vel.set(0, 0, 0); f.move.set(0, 0);
  if (pos) f.pos.copy(pos); f.facing = facing; f.poses = f.poses || posesFor(f.c); f.anim.stop(0.01);
  f.anim.override = pose === 'kneel' ? { ...f.poses.kneel, ...UPRIGHT } : f.poses[pose]; f.anim.force = true; f.place(); f.anim.replant(); f.anim.cape?.teleport();
}
// something that happens part way through a shot, and only while that shot is still up
function beat(s, fn) { const c = G.cam.shot, e = G.t + s, k = () => { if (G.cam.shot !== c) return; if (G.t >= e) fn(); else setTimeout(k, 30); }; k(); }
// what the circlet is, for the last day: five points and a blue stone (canon: STORY_BIBLE, what Lucan Aurel looks like)
const LUCAN_KEEP = { ...LUCAN, hair: { ...LUCAN.hair, crown: { rays: 5, span: 1.15, stone: '#3f6fd0' } } };
Object.assign(LINE_FACE, {
  'I MET THEM ALONE. I DID NOT WANT ANYBODY BEHIND ME WHO COULD BE USED.': 'mask',
  'THE PEOPLE WHO LOVED ME HELD ME DOWN WHILE THE DOORS CLOSED. THAT WAS LOVE. THIS IS ONLY A DEBT.': 'grief',
  'NOBODY TOUCHES AN ASSAYER. IT IS THE FIRST RULE THEY TEACH YOU.': 'set',
  'SEVENTY CADETS BEHIND ME. NOT ONE OF THEM KNOWS WHAT I AM.': 'mask',
  'ONE MORE. FOR HER CURIOSITY. I HAVE BEEN THE OBJECT OF HER CURIOSITY BEFORE.': 'fury',
  'TEAL\'S STANDARD STAYED IN OUR CAMP. THIRTY CADETS CAME ACROSS THE RIVER AFTER IT.': 'mask',
  'I HAD AN ARMY NOW. I HAD NOT ASKED WHAT I WOULD OWE IT.': 'worry',
  'I TOOK HIS WHITE CLOAK OFF HIM AND WORE IT BACK TO CAMP.': 'set',
  'THE GILDING ON ME SHINES. WHAT IS UNDER IT DOES NOT.': 'mask',
  'THEY CHANT A NAME I BOUGHT. NOT THE ONE I WAS BORN WITH.': 'grief',
  'THE SUN IS ROUNDER THAN SHE PAINTED IT. AND NOT HALF AS WARM.': 'grief',
  'ONE CANDLE-HOUR, SEREN. WATCH HOW LONG I BURN.': 'fury',
  'SHE CAME DOWN THE STEPS HERSELF AND PINNED THE GOLD SUN TO MY COLLAR. HER HANDS WERE COLD. SHE LOOKED STRAIGHT INTO THE FACE ILSE MADE.': 'mask',
  'SHE SAID: YOU REMIND ME OF SOMEONE. THEN: NO. AND SHE GAVE ME A POST ON THE SPIRE, COUNTING WHO BREATHES.': 'mask',
  'THE KEYS. HANDED OVER, IN FRONT OF EVERYONE, BY THE WOMAN WHO BURNED MY WIFE.': 'mask',
});
const BOSSP = {};   // builds under way: asked for twice before the first is done, it is still one person, not a twin left standing in the yard
function bossFighter(id, name) { return BOSSF[id] ? Promise.resolve(BOSSF[id]) : BOSSP[id] ||= buildBoss(id, name).finally(() => { delete BOSSP[id]; }); }
async function buildBoss(id, name) {
  G.waiting = true;
  const c = join(await buildCharacterAsync({ ...(id === 'lucan' ? LUCAN_KEEP : ASSAY2[id]), expressive: true }, { quality: P.char * 0.8 }, SLICE));
  if (c.expr) for (const _ of c.expr.warmSome(qName === 'mobile' ? (BOSS_FACE[id] || ['stern', 'strain']) : [...new Set([...(BOSS_FACE[id] || ['stern', 'strain']), 'strike', 'shout', 'hurt', 'shut', 'strain', ...Object.values(SAY_BY[id === 'ansa' || id === 'oria' ? 'vey' : id] || {})])], renderer)) await new Promise(r => setTimeout(r, 0));
  G.waiting = false;
  const f = new Fighter(c, { scene, world: G.world, fx: G.fx, pos: [0, 0, 60], facing: 0, hp: 100, poise: 40, speed: 3.6, team: id === 'corin' ? 'none' : 'teal', boss: true, name });
  f.who = id; f.faces = BOSS_FACE[id] || ['stern', 'strain']; if (id === 'corin') f.anim.lame = LAME.corin;
  f.trail = G.fx.trail(c.sockets.blade, [0.85, 0.95, 1]); f.update(1 / 60); chalked(f); c.root.visible = false;
  warmAll();
  return BOSSF[id] = f;
}
// The court on the dais (the Keep): the High Auditor in her chair, a Warden with a halberd either side. They watch;
// nobody fights them. Built the first time the keep is reached, and put away with it.
let COURT = null;
async function court() {
  const ct = G.world.keep.court, nv = (v) => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
  if (!COURT) {
    G.waiting = true;
    const q = P.char * 0.7;
    const her = join(await buildCharacterAsync(AUDITOR, { quality: q }, SLICE)), w1 = join(await buildCharacterAsync(WARDEN_POST, { quality: q }, SLICE)), w2 = cloneCharacter(w1);
    G.waiting = false;
    COURT = [her, w1, w2].map((c, i) => {
      scene.add(c.root); const an = new Animator(c, { scene, cape: false }); an.rig.ground = () => ct.y;
      const Ps = posesFor(c);
      if (i === 0) {
        // seated: the hips at the seat, the feet set down in front, a hand on each arm of the chair
        an.override = { ...Ps.stand, hips: [0, -(c.J.pelvis[1] - (ct.seatH + 0.1)), -0.03], hipRot: [-3, 0, 0], spine: [-2, 0, 0], neck: [0, 0, 0], head: [5, 0, 0],
          R: { p: [-0.29, -0.4, 0.2], aim: nv([0.1, -0.25, 1]), up: nv([0, 1, 0.2]), pole: [-0.7, -0.5, -0.3] }, L: { p: [0.29, -0.4, 0.2], aim: nv([-0.1, -0.25, 1]), up: nv([0, 1, 0.2]), pole: [0.7, -0.5, -0.3] }, gripR: 0.3, gripL: 0.3,
          fR: { p: [-0.11, 0.086, 0.43], yaw: -5 }, fL: { p: [0.11, 0.086, 0.41], yaw: 5 } };
        c.root.position.set(ct.seat[0], ct.y, ct.seat[1]);
        an.seated = an.override;
      } else { an.guard = Ps.post; an.pose = Ps.post; c.root.position.set(ct.posts[i - 1][0], ct.y, ct.posts[i - 1][1]); }
      c.expr?.ready([c.def.rest || 'mask']); an.force = true; an.replant?.(); an.update(1 / 60);
      return { c, an };
    });
    warmAll();
  }
  { const q = COURT[0], ct = G.world.keep.court; if (q.an.seated && q.an.override !== q.an.seated) { q.an.override = q.an.seated; q.an.rig.ground = () => ct.y; q.c.root.position.set(ct.seat[0], ct.y, ct.seat[1]); q.c.root.rotation.y = 0; q.an.force = true; q.an.replant?.(); } }
  courtShow(true);
}
function courtShow(on) { if (!COURT) { G.world?.keep.court.real(false); return; } for (const q of COURT) q.c.root.visible = on; G.world.keep.court.real(on); if (on) for (const q of COURT) { q.an.look = null; q.an.update(1 / 60); } }
function hideBosses() { for (const k in BOSSF) { const f = BOSSF[k]; mend(f); f.c.root.visible = false; f.trail.on = false; f.state = 'cine'; f.c.wear.uTele.value = 0; f.anim.override = null; f.stance = false; } }
// the other Houses wear their own colour: the line that comes on day forty is not Teal's
// Canon (the Keep's card, and what he says of them): the boots are his from day forty.
const BOOTS_LINE = 'THEY BUILT THESE TO KEEP THEIR FEET OUT OF THE DIRT.', BOOTS_HINT = 'New: the boots. Hold jump to fly and steer. In the air: dodge with a direction bursts, a cut at speed cuts as you pass, dodge alone drops you onto them.';
// The two Houses of day forty. The words give them both a dark red sash; OURS is what tells them apart: the second lot has blue at the shoulder
const SECOND = '#2f5fb8';
function housePool(col) {
  G.house = col || null; if (!col) for (const f of G.pool) f.second = false;
  const seen = new Set();
  for (const f of G.pool) for (const k in f.c.mat) {
    if (!(k === 'cloth' || k === 'accent' || k.startsWith('accent+') || k.startsWith('cloth+'))) continue;
    const m = f.c.mat[k]; if (!m?.color || seen.has(m)) continue; seen.add(m);
    if (!m.userData.c0) m.userData.c0 = m.color.clone(); if (!m.userData.teal) m.userData.teal = m.userData.c0.clone();
    if (!col && m.userData.c0.equals(m.userData.teal)) continue;
    m.userData.c0 = col ? new THREE.Color(f.second && k.startsWith('accent') && f.c.own?.has(m) ? SECOND : col) : m.userData.teal.clone(); m.color.copy(m.userData.c0);
  }
  // the short cape is most of what a House's colour is, seen from above
  for (const f of G.pool) {
    const m = f.anim.cape?.mat; if (!m?.color) continue; const u = m.userData.capeU, d = m.userData;
    if (!d.cape0) d.cape0 = { c: m.color.clone() };
    if (u && !d.cape0.hem) { d.cape0.hem = u.hem.clone(); d.cape0.lining = u.lining.clone(); }
    if (col) { const c = new THREE.Color(col); m.color.copy(c); u?.hem.copy(c).multiplyScalar(0.8); u?.lining.copy(c).multiplyScalar(0.55); }
    else { m.color.copy(d.cape0.c); if (u && d.cape0.hem) { u.hem.copy(d.cape0.hem); u.lining.copy(d.cape0.lining); } }
  }
}
// Voss's white cloak, worn from the night of day thirty-one
function cloak(on) {
  const m = G.kael?.anim.cape?.mat; if (!m?.color) return;
  if (!m.userData.c0) m.userData.c0 = m.color.clone();
  m.color.copy(on ? new THREE.Color('#f4f0e6') : m.userData.c0);
}
async function bossRoom(room, A) {
  const B0 = BOSSES[room.set], K = G.kael, run = G.run;
  // night twenty-eight, a wrong name: the same man, on the ridge, with the pickets he sold them to
  const wrong = room.set === 'lamp' && run.lamp && run.lamp !== 'corin' ? B0.wrong : null, B = wrong ? { ...B0, ...wrong } : B0;
  room.wrong = !!wrong; room.side = 0;
  G.enc = 'room'; room.done = false; room.felled0 = run.felled; room.spawned = 0; room.roster = []; room.t0 = null; room.vi = 0; room.phase = 0; room.gap = 0;
  for (const k of ['bfury', 'bhalf', 'bhurt', 'turned', 'floor', 'beleven']) G.said.delete(k); room.art = false;
  ui.card(B.title, 'Calling them up', 0);
  const fs = []; for (const s of B.foes) fs.push(await bossFighter(s.id, s.name));
  if (B.pinned) await bossFighter('lucan', LUCAN.name);   /* taken up again at the Pinning, the Keep was never built: he is still on one knee in it */
  if (B.keep) await court();
  ui.hideCard();
  const [cx, cz] = B.c || A.c;
  if (B.at) { K.pos.set(cx + B.at[0], 0, cz + B.at[1]); }
  if (B.r) G.world.arena = { x: cx, z: cz, r: B.r };
  const dir = new THREE.Vector3(cx - K.pos.x, 0, cz - K.pos.z).normalize(), perp = new THREE.Vector3(dir.z, 0, -dir.x);
  K.facing = Math.atan2(dir.x, dir.z); K.place(); K.anim.replant(); K.anim.cape?.teleport();
  const pair = { cue: null, t: 0 };
  fs.forEach((f, i) => {
    const s = B.foes[i]; mend(f);
    dress(f, { hp: s.hp, poise: s.poise, speed: s.speed, dmg: s.dmg, name: s.name, scale: s.scale, blade: s.blade, reach: s.reach });
    fresh(f); freshWear(f); f.breaks = !!s.breaks; f.broken = false; f.stance = false; f.openT = 0; f.anim.override = null;
    f.pos.copy(K.pos).addScaledVector(dir, B.gap || 5.6).addScaledVector(perp, s.at[1]); f.facing = Math.atan2(-dir.x, -dir.z);
    f.c.root.visible = true; f.place(); f.anim.replant(); f.anim.cape?.teleport(); f.state = 'cine';
    f.ai = new DuellistAI(f, K, { ...s.ai }); f.ai.onTaunt = () => { const n = (room.tn || 0) + 1; if (n > B.taunt.length) return true; if (!foeSays(f, B.taunt[n - 1], f.name || s.name)) return false; room.tn = n; return true; }; if (B.taunt[0]) Voice.prime(f.name || s.name, B.taunt[0]);
    if (s.ai.pincer) f.ai.pair = pair;
  });
  if (fs.length === 2) { fs[0].ai.sister = fs[1].ai; fs[1].ai.sister = fs[0].ai; }
  G.foes = fs; G.allies = []; G.ais = fs.map(f => f.ai);
  if (B.pinned && BOSSF.lucan) {   /* "Lucan Aurel is on one knee": where he went down, off to the side, the blade broken */
    const L = BOSSF.lucan; L.pos.copy(K.pos).addScaledVector(dir, 2.6).addScaledVector(perp, 4.2); L.facing = Math.atan2(-perp.x, -perp.z) + 0.5;
    L.c.root.visible = true; L.state = 'cine'; L.poses = L.poses || posesFor(L.c); L.anim.override = { ...L.poses.kneel, ...UPRIGHT, head: [10, 0, 0] }; L.anim.force = true; L.place(); L.anim.replant();
    mend(L); crownOn(L, false); if (L.c.sockets.blade) L.c.sockets.blade.group.scale.set(1, 1, 0.16); L.anim.look = null; L.anim.update(1 / 60); L.anim.update(1 / 60); L.anim.cape?.teleport(); L.c.expr?.show('grief');
  }
  ui.foe(B.foe[0], B.foe[1], B.foe[2] || 'Guard'); ui.place(...B.place);
  if (room.set === 'lamp' && !wrong) { G.world.campFire('lit'); ringUp(); }   /* the circle: they watch it */
  G.mode = 'intro';
  bookStory(G.ledger, room.set, B.title, B.sub, B.intro.filter(Boolean));
  for (const q of B.foes) bookNote(G.ledger, { key: `set:${room.set}/${q.id}`, kind: 'folk', label: q.name, where: B.place.join(' · ') }, '', B.sub);
  saveLedger(G.ledger);
  await bossStage(room, B, A, fs, dir, perp);
  for (const f of fs) { f.state = 'idle'; stand(f); f.hpSeen = f.hp; }
  startFight(); room.t0 = G.t;
  if (wrong) { G.ring.max = 2; wrong.pickets.forEach((ty, k) => spawnFoe(ty, k, wrong.pickets.length)); G.ring.all = G.foes.filter(f => f.ai instanceof CadetAI).map(f => f.ai); }
  ui.sub(null, B.how, { hint: true }); setTimeout(() => { if (G.room === room) ui.sub(null); }, 5200);
}
// Each of them is met in their own way: the words are canon and unchanged; where the camera stands, who moves and
// when, the weather and the light are ours. Whatever a set does not name falls back to the plain three shots.
const ringUp = () => { const A = ARENAS.circle, B = BOSSES.lamp, r = B.r || A.r; lampCrowd(true, { c: B.c || A.c, r: [r + 1.0, r + 2.3], taken: [], edge: true }); };
const R_WRONG = (room) => room.arena !== 'circle';
async function bossStage(room, B, A, fs, dir, perp) {
  const K = G.kael, run = G.run, set = room.set, F = fs[0];
  const mid = K.pos.clone().lerp(F.pos, 0.5), gy = G.world.height(mid.x, mid.z);
  const sy = Math.sin(A.cam), cy = Math.cos(A.cam), off = (d, h, sx, o = mid) => [o.x + sy * d + cy * sx, gy + h, o.z + cy * d - sy * sx];
  const at = (o, b, sd, h) => [o.x - dir.x * b + perp.x * sd, gy + h, o.z - dir.z * b + perp.z * sd];   /* b along the line from him to them */
  const say1 = async (i, T0 = 2.9) => { const T = readT(B.intro[i], T0); ui.caption(B.intro[i], T + 0.1); await wait(T); return T; };
  const quiet = set !== 'assayer' && set !== 'standard';
  for (const f of fs) stand(f, 'meet');
  const start = fs.map(f => f.pos.clone()), put = (f, p) => { f.pos.copy(p); f.place(); f.anim.replant(); f.anim.cape?.teleport(); };
  if (set === 'standard' && fs[1]) { const c = K.pos.clone().addScaledVector(dir, B.gap); fs.forEach((f, i) => put(f, c.clone().addScaledVector(perp, i ? 0.42 : -0.42))); }   /* canon: they stand a hand apart. They open out for the fight while the shot is on him */
  if (set === 'assayer') {   /* he is met where he has always been, over their heads, on his boots; he comes down for the fight */
    F.anim.play('hover', { fade: 0.05 }); F.boots = true; F.lift = 1.15; F.place();
    const burn = () => { if (G.room !== room || G.mode !== 'intro' || F.lift <= 0) return; F.bob = Math.sin(G.t * 2.2) * 0.04; jetPlume(F, new THREE.Vector3(0, -1, 0), 1); setTimeout(burn, 60); }; burn();
  }
  if (set === 'lamp') cue(F, { look: () => F.pos.clone().addScaledVector(dir, -1.1).setY(gy + 0.2), face: 'worry' });   /* he cannot look at them */
  // the wide, before the card
  const come = arrival(set, { room, B, A, fs, dir, perp, at, gy });
  if (come) ;
  else if (set === 'lamp') {   /* round the ring of them: the fire in the middle, the faces at the edge */
    const cc = B.c || A.c, c = new THREE.Vector3(cc[0], 0, cc[1]), R = (B.r || A.r) + 5.5, a0 = A.cam + 0.5;
    const ring = (a, h) => [[c.x + Math.sin(a) * R, gy + h, c.z + Math.cos(a) * R], [c.x, gy + 0.9, c.z]];
    G.cam.cut(ring(a0, 3.4), ring(a0 - 0.95, 2.4), 7.5); }
  else if (B.keep && COURT) {   /* from under the court: her chair first, then the two of them below it */
    const ct = G.world.keep.court, hs = [ct.seat[0], ct.y + 1.3, ct.seat[1]];
    G.cam.cut([at(K.pos, 2.2, 1.4, 1.2), hs], [off(6.2, 3.2, 0.6), [mid.x, gy + 1.0, mid.z]], 5.2); }
  else if (set === 'assayer') {   /* the storm first: low, the sky most of the frame */
    G.cam.cut([off(9.5, 1.6, 2.4), [mid.x, gy + 5.5, mid.z]], [off(7.0, 2.6, 1.0), [mid.x, gy + 1.6, mid.z]], 4.2);
    setTimeout(() => { if (G.mode === 'intro') G.world.lightning({ near: false, r: 26 }); }, 900); }
  else G.cam.cut([off(8.5, 5.2, 1.5), [mid.x, gy + 0.8, mid.z]], [off(6.2, 3.2, 0.6), [mid.x, gy + 1.0, mid.z]], 3.4);
  await wait(0.25);
  ui.setVeil(false); ui.card(B.title, B.sub, 2.6, ui.cal(room.day, !!room.night));
  await wait(2.6); come?.();
  if (B.pinned && COURT && BOSSF.lucan) {   /* her son on one knee; and then her, who is not looking at him (OURS) */
    const L = BOSSF.lucan, T = readT(B.intro[0], 3.2), her = COURT[0].c, hp = her.bones.head.getWorldPosition(new THREE.Vector3()); G.cam.cut(closeUp(L, 2.3, 0.8, 0.1), closeUp(L, 1.7, 0.5, 0.02), T * 0.55 + 0.3);
    beat(T * 0.55, () => { COURT[0].face = 'cool'; G.cam.cut([[hp.x + 0.7, hp.y + 0.05, hp.z + 2.5], hp.toArray()], [[hp.x + 0.4, hp.y, hp.z + 1.7], hp.toArray()], T * 0.45 + 0.4); });
    await say1(0, 3.2);
  } else if (set === 'standard') {   /* what they have come for, where it stands: among Violet's tents, on a pole it does not belong to (OURS) */
    const T = readT(B.intro[0], 3.2), a = onWord(B.intro[0], 'FOR TEAL', T) - 0.25, s = G.world.camp.taken('teal', true), y = s.y;
    beat(a, () => G.cam.cut([[s.x - 1.5, y + 0.9, s.z + 2.7], [s.x - 0.25, y + 2.2, s.z]], [[s.x - 1.2, y + 1.15, s.z + 2.3], [s.x - 0.3, y + 2.35, s.z]], T - a + 0.6)); await say1(0, 3.2);
  } else if (!(set === 'lamp' && run.lamp)) await say1(0, 3.2);   /* said at the fire already, if he came by the night */
  // the second line: on them
  if (set === 'standard' && fs[1]) {   /* one person with four arms: both in one frame, and the same courtesy at the same instant */
    const m2 = fs[0].pos.clone().lerp(fs[1].pos, 0.5), hy = head(fs[0]).y - 0.15;
    G.cam.cut([at(m2, 3.9, 0.7, 1.5).map((v, i) => i === 1 ? hy : v), [m2.x, hy - 0.12, m2.z]], [at(m2, 2.7, -0.15, 1.45).map((v, i) => i === 1 ? hy + 0.03 : v), [m2.x, hy - 0.1, m2.z]], 5);
    fs.forEach((f, i) => { f.state = 'idle'; f.act('salute'); f.state = 'cine'; cue(f, { look: () => K.headPos(), face: 'cool' }); });
    { const T = readT(B.intro[1], 2.9);   /* one look between them, begun and finished together, and then both of them on him */
      beat(T * 0.5, () => fs.forEach((f, i) => cue(f, { look: () => fs[1 - i].headPos() }))); beat(T * 0.5 + 1.1, () => fs.forEach(f => cue(f, { look: () => K.headPos(), face: 'mask' }))); }
    await say1(1);
  } else if (set === 'lamp') {   /* across the fire: he is lit from below, and he is looking at the man he owes */
    const T = readT(B.intro[1], 2.9), fa = G.world.camp.fireAt; G.cam.cut(closeUp(F, 2.6, 0.75, -0.22), closeUp(F, 1.7, 0.45, -0.1), T + 0.6);
    if (!R_WRONG(room)) {   /* where he ate: on the far side of it, seen over the flames, and nobody else in the picture but the ones behind him */
      const [cx, cz] = B.c || A.c, u = new THREE.Vector3(cx - fa.x, 0, cz - fa.z).normalize(), sd = new THREE.Vector3(u.z, 0, -u.x), q = fa.clone().addScaledVector(u, 1.35); put(F, q); F.facing = Math.atan2(-u.x, -u.z); put(F, q); K.c.root.visible = false; F.anim.override = { ...posesFor(F.c).clasp, spine: [9, 0, 0], head: [10, 0, 0] }; F.anim.force = true; if (F.c.sockets.blade) F.c.sockets.blade.group.visible = false; cue(F, { look: fa.clone().setY(fa.y + 0.35), face: 'worry' });
      const h = head(F), p = (b, s, y) => [fa.x - u.x * b + sd.x * s, fa.y + y, fa.z - u.z * b + sd.z * s]; const c0 = p(3.1, 1.0, 0.85), c1 = p(2.5, 0.8, 0.8); if (CROWD) partCrowd(c0, c1, h.toArray(), 0.95); const m = h.clone().lerp(fa, 0.42).setY(h.y - 0.78).toArray(); G.cam.cut([c0, m], [c1, m], T + 0.6); }
    beat(T * 0.5, () => cue(F, { look: () => K.headPos(), face: 'fear' })); beat(T * 0.5 + 0.9, () => cue(F, { face: 'worry' }));   /* his eyes come up off the ground, and he wishes they had not */
    await say1(1); K.c.root.visible = true; if (!R_WRONG(room)) { ringUp(); F.anim.override = null; stand(F, 'meet'); F.anim.force = true; if (F.c.sockets.blade) F.c.sockets.blade.group.visible = true; put(F, start[0]); F.facing = Math.atan2(K.pos.x - F.pos.x, K.pos.z - F.pos.z); put(F, start[0]); }
  } else if (set === 'assayer') {   /* he came down from the dais: from the sky above him down onto his face */
    const hp = head(F), T = readT(B.intro[1], 2.9);
    cue(F, { look: () => K.headPos(), face: 'cool' }); cue(K, { look: () => F.headPos() });
    { const cu = closeUp(F, 2.3, 0.6, -0.75); G.cam.cut([cu[0], [hp.x, hp.y + 1.3, hp.z]], cu, T * 0.42); }   /* from under him: a judge, looking down */   /* from where the close-up stands, the eyes coming down onto him */
    setTimeout(() => { if (G.mode === 'intro') G.world.lightning({ near: false, at: [F.pos.x + dir.x * 14, G.world.height(F.pos.x + dir.x * 14, F.pos.z + dir.z * 14), F.pos.z + dir.z * 14] }); }, T * 450);
    await say1(1);
  } else if (set === 'keep') {   /* he says it himself, and means it kindly */
    const T = readT(B.intro[1], 2.9); G.cam.cut(closeUp(F, 2.5, 0.8, 0.02), closeUp(F, 1.7, 0.45, 0), T); cue(F, { look: () => K.headPos(), face: 'wonder' }); cue(K, { look: () => F.headPos() }); tauntBy(F, T - 0.5); await say1(1); G.talker = null;
  } else if (B.pinned) {   /* from beside her chair, and then from the foot of the steps */
    cue(F, { look: () => K.headPos(), face: 'mask' }); if (F.home && COURT) await downTheSteps(F, B, say1); else { const T = readT(B.intro[1], 2.9); G.cam.cut(closeUp(F, 3.4, 0.9, -0.45), closeUp(F, 1.8, 0.4, -0.12), T + 0.4); await say1(1); }
  } else { const T = readT(B.intro[1], 2.9); G.cam.cut(closeUp(F, 2.6, 0.9, 0.1), closeUp(F, 2.0, 0.5, 0.04), T); await say1(1); }
  // the third line
  if (B.intro[2]) {
    if (set === 'keep' && COURT) {   /* his face, close and closer; and at the last, hers, the same smile up in the court */
      const T = readT(B.intro[2], 2.6); cue(F, { look: () => K.headPos(), face: 'gentle' });
      G.cam.cut(closeUp(F, 1.9, 0.45, 0.06), closeUp(F, 1.35, 0.3, 0.03), T * 0.6); ui.caption(B.intro[2], T + 0.5); await wait(T * 0.6);
      const her = COURT[0].c, hp = her.bones.head.getWorldPosition(new THREE.Vector3()), fw = new THREE.Vector3(Math.sin(her.root.rotation.y), 0, Math.cos(her.root.rotation.y));
      COURT[0].face = 'cool';   /* the same corner of the mouth, and none of the kindness */
      const p0 = hp.clone().addScaledVector(fw, 2.2).add(new THREE.Vector3(0.5, 0.05, 0)), p1 = hp.clone().addScaledVector(fw, 1.7).add(new THREE.Vector3(0.35, 0.02, 0));
      G.cam.cut([p0.toArray(), hp.toArray()], [p1.toArray(), hp.toArray()], T * 0.5 + 0.5); await wait(T * 0.4 + 0.5);
    } else if (set === 'standard') {   /* nobody behind him: his face, and the empty meadow at his back */
      cue(K, { look: () => fs[0].headPos() }); fs.forEach((f, i) => { G.cue.delete(f); put(f, start[i]); });
      G.cam.cut(closeUp(K, 3.6, -0.5, -0.1), closeUp(K, 2.4, -0.35, -0.02), 3.2); await say1(2, 2.6);
    } else {
      if (set === 'assayer') { const o = F.headPos(); cue(K, { look: o }); F.lift = 0; F.boots = false; F.bob = 0; F.anim.stop(0.01); put(F, start[0]); } else cue(K, { look: () => F.headPos() });   /* he looks up at him; and by the next shot the Assayer is on the grass */
      G.cam.cut(closeUp(K, 2.3, -0.7, 0.12), closeUp(K, 1.8, -0.45, 0.02), quiet ? 3.2 : 2.4);
      if (!quiet) { ui.flash(); G.cam.shake(0.2); } if (set === 'assayer') G.world.lightning({ near: false, r: 18 });
      await say1(2, 2.4);
    }
  }
  G.cue.clear(); if (COURT) COURT[0].face = null;
}
// How he comes to each of them, under the card (OURS). What it returns puts everything where the first line wants it, and is called on the cut
function arrival(set, { room, B, A, fs, dir, perp, at, gy }) {
  const K = G.kael, W = G.world, F = fs[0], c = K.pos.clone(), H = (x, z) => W.height(x, z), up = (p, h) => [p[0], Math.max(p[1], H(p[0], p[2]) + h), p[2]];
  if (set === 'standard' && fs[1]) {   /* over the two of them, stood a hand apart: one man coming out of the camp, and nobody with him */
    const m = fs[0].pos.clone().lerp(fs[1].pos, 0.5), stop = walksUp(K, 3.9, 1.5), look = [c.x, gy + 1.15, c.z];
    fs.forEach(f => cue(f, { look: () => K.headPos(), face: 'cool' })); G.cam.cut([up(at(m, -2.5, 0.0, 1.5), 0.8), look], [up(at(m, -2.15, 0.0, 1.42), 0.8), look], 3.2);
    return () => { stop(); const o = c.clone().lerp(F.pos, 0.5), l = [o.x + dir.x * 1.2, gy + 1.2, o.z + dir.z * 1.2]; G.cam.cut([at(c, 6.0, 2.7, 2.4), l], [at(c, 4.8, 2.2, 1.9), l], 4); };
  }
  if (set === 'lamp') {   /* they have opened for him, and he comes in through them; or up on to the ridge */
    const stop = walksUp(K, 3.7, 1.35), look = [F.pos.x, gy + 1.25, F.pos.z], a = up(at(c, 5.7, -0.85, 2.15), 1.5), b = up(at(c, 3.3, -1.0, 1.85), 1.4);
    if (!R_WRONG(room) && CROWD) { partCrowd(a, b, [c.x, gy, c.z], 0.85); partCrowd(at(c, 3.7, 0, 0), at(c, 2, 0, 0), [c.x, gy, c.z], 0.7); } cue(K, { look: () => F.headPos(), face: 'mask' }); G.cam.cut([a, look], [b, look], 3.4);
    return () => { stop(); if (!R_WRONG(room)) ringUp(); if (!(G.run.lamp)) G.cam.cut([at(c, 5.4, 2.4, 3.2), look], [at(c, 4.6, 2.0, 2.6), look], 4); };
  }
  if (set === 'assayer') {   /* the storm first, low, the sky most of the frame; and he walks in under it, to where the other one is hanging */
    const stop = walksUp(K, 3.6, 1.5), hp = head(F), a = up(at(c, 6.2, 1.5, 0.75), 0.5), b = up(at(c, 4.6, 1.2, 1.05), 0.7); cue(K, { look: () => F.headPos() });
    G.cam.cut([a, [hp.x, hp.y + 3.6, hp.z]], [b, [hp.x, hp.y - 0.2, hp.z]], 3.0); setTimeout(() => { if (G.mode === 'intro') W.lightning({ near: false, at: [F.pos.x + dir.x * 16, H(F.pos.x + dir.x * 16, F.pos.z + dir.z * 16), F.pos.z + dir.z * 16] }); }, 800); return stop;
  }
  if (set === 'keep' && COURT) {   /* past her son's shoulder, who has been told to hold it: and what comes over the wall at him */
    const ct = W.keep.court, stop = overTheWall(), s = ct.seat; cue(F, { look: () => K.headPos(), face: 'cool' });
    G.cam.cut([at(F.pos, -2.3, 0.85, 1.55), [c.x + 2.2, 2.7, c.z]], [at(F.pos, -2.0, 0.8, 1.5), [c.x, 1.3, c.z]], 1.9);
    return () => { stop(); G.cue.delete(F); const o = c.clone().lerp(F.pos, 0.5); G.cam.cut([at(c, 2.2, 1.4, 1.2), [s[0], ct.y + 1.3, s[1]]], [[o.x + Math.cos(A.cam) * 0.6 + Math.sin(A.cam) * 6.2, gy + 3.2, o.z + Math.cos(A.cam) * 6.2 - Math.sin(A.cam) * 0.6], [o.x, gy + 1.0, o.z]], 3.6); };
  }
  if (B.pinned && COURT) {   /* he is still behind her chair, where he has been for thirty years; and Kael has not got his breath back */
    const ct = W.keep.court, s = ct.seat, o = c.clone().lerp(F.pos, 0.5); F.home = { pos: F.pos.clone(), yaw: F.facing }; F.coming = { x: F.pos.x, z: F.pos.z, t: 0, speed: F.speedMax, near: () => 9 }; F.pos.set(s[0] + 0.95, 0, s[1] - 0.12); F.facing = 0; F.lift = ct.y; F.place(); F.anim.replant(); F.anim.cape?.teleport(); cue(F, { look: () => K.headPos(), face: 'mask' });
    G.cam.cut([[c.x + 1.5, gy + 1.5, c.z + 2.5], [s[0] + 0.2, ct.y + 1.1, s[1]]], [[c.x + 1.0, gy + 1.45, c.z + 1.9], [s[0] + 0.3, ct.y + 1.1, s[1]]], 5); return () => {};
  }
  return null;
}
// "She sends down the man who has stood behind her chair": past the arm of it, down the steps, and across her floor to him (OURS)
async function downTheSteps(F, B, say1) {
  const K = G.kael, ct = G.world.keep.court, s = ct.seat, h = F.home, T = readT(B.intro[1], 2.9), room = G.room, her = COURT[0].c, hp = her.bones.head.getWorldPosition(new THREE.Vector3());
  const z0 = s[1] - 0.12, edge = [KEEP.z - KEEP.hd - 0.7, KEEP.z - KEEP.hd - 1.2, KEEP.z - KEEP.hd - 1.7], foot = (z) => { let y = ct.y; for (let k = 0; k < 3; k++) y -= 0.22 * Math.max(0, Math.min(1, (z - edge[k]) / 0.3 + 0.5)); return Math.max(0, y); };
  let to = null; const go = (x, z, tx, tz, v) => { F.pos.set(x, 0, z); const l = Math.hypot(tx - x, tz - z) || 1; F.facing = Math.atan2(tx - x, tz - z); F.vel.set(0, 0, 0); F.lift = foot(z); F.place(); F.anim.replant(); F.anim.cape?.teleport(); to = [tx, tz]; strollers([F], [(tx - x) / l, (tz - z) / l], v); };
  const step = () => { if (G.room !== room || G.mode !== 'intro') { G.drive = null; return; } F.lift = foot(F.pos.z); if (to && Math.hypot(to[0] - F.pos.x, to[1] - F.pos.z) < 0.2) { F.move.set(0, 0); to = null; } };
  F.state = 'idle'; G.drive = step; const x1 = h.pos.x * 0.5 + 0.2, a = T * 0.42;
  go(s[0] + 0.95, z0, s[0] + 0.75, edge[0] + 0.7, 1.15); G.cam.cut([[hp.x - 1.3, hp.y + 0.05, hp.z + 3.7], [hp.x + 0.45, hp.y - 0.2, hp.z]], [[hp.x - 1.15, hp.y + 0.05, hp.z + 3.5], [hp.x + 0.55, hp.y - 0.25, hp.z]], a + 0.3);
  beat(a, () => { go(s[0] + 0.55, edge[2] - 0.2, h.pos.x, h.pos.z, 1.35); const u = F.forward(), e = [h.pos.x + u.x * 1.5 + u.z * 0.7, 0.62, h.pos.z + u.z * 1.5 - u.x * 0.7]; G.cam.cut([e, [F.pos.x, 1.75, F.pos.z]], [[e[0], 0.7, e[2]], [h.pos.x, 1.5, h.pos.z]], T - a + 0.3); });
  await say1(1); G.drive = null; F.move.set(0, 0); F.vel.set(0, 0, 0); F.atEase = false; F.lift = 0; F.coming = null; F.state = 'cine'; F.pos.copy(h.pos); F.facing = h.yaw; F.place(); F.anim.replant(); F.anim.cape?.teleport();
}
function bossTick(dt) {
  const R = G.room, B = BOSSES[R.set];
  for (const f of G.foes) {
    if (f.state === 'down' && f.hp > 0 && f.t > 1.2) f.getUp();
    if (f.breaks && !f.broken && !G.el && f.hp < f.maxHp * 0.2) f.hp = f.maxHp * 0.2;
  }
  if (!G.el && G.foes.some(f => f.hp > 0)) think([...B.voice.at.map(v => v[1]), ...(R.phase && B.ground ? B.ground.voice : [])], G.foes.reduce((a, f) => a + Math.max(0, f.hp) / f.maxHp, 0) / G.foes.length, { gap: 2.4 });
  { const a = B.voice.art, f = G.foes[0]; if (a && !R.art && f.hp > 0 && f.hp <= f.maxHp * a[0] && !G.el) { R.art = true; say(a[1], 4); } }
  if (G.foes[1]?.who === 'oria') sisters(R, G.foes[0], G.foes[1]);
  // On the Ground: at half his boots are cut. The halberd is no longer planted, and it comes in threes
  const f0 = G.foes[0];
  if (B.ground && !R.phase && f0.hp > 0 && f0.hp <= f0.maxHp * 0.5) {
    R.phase = 1; if (f0.ai.o.flier) { f0.ai.o.flier = false; f0.hover = false; f0.boots = false; f0.vel.multiplyScalar(0.2); }   /* the straps cut: he comes down, and stays down */
    f0.ai.o.stance = false; f0.ai.o.triple = true; f0.ai.o.cool = 0.9; f0.stance = false; f0.speedMax *= 1.12;
    f0.faces = ['aghast', 'fury']; f0.sayF = { face: 'aghast', until: G.t + 2.4 }; stand(f0, 'ground'); f0.anim.hitReact(0, 0.7);   /* the judge is gone: bent, wide-footed, and he cannot believe it (OURS: the look only) */
    { const w = f0.c.wear; w.uMud.value = Math.max(w.uMud.value, 0.7); w.uMudLine.value = Math.max(w.uMudLine.value, 0.5); }
    f0.ai.onTaunt = (n) => { const t = B.ground.taunt[n % B.ground.taunt.length]; return foeSays(f0, t, f0.name || 'Voss'); }; Voice.prime(f0.name || 'Voss', B.ground.taunt[0]); f0.ai.taunted = 0;
    ui.card(...B.ground.card, 2.4); ui.foe('Assayer · on the ground', 'Halden Voss', 'Guard'); G.time.slow = Math.max(G.time.slow, 0.8); G.cam.shake(0.5);
  }
  if (!G.foes.some(f => f.hp > 0)) { R.gap += dt; if (R.gap > 0.9) { R.done = true; bossOut(); } }
}
// The Veys (OURS): when one is cut the other's eyes go to her before they come back to him; when one falls, the other
// looks at her, and has nobody to be bored with any more
function sisters(R, a, b) {
  for (const [f, s] of [[a, b], [b, a]]) {
    const was = f.hpSeen ?? f.hp; f.hpSeen = f.hp;
    if (s.hp <= 0) continue;
    if (f.hp <= 0 && was > 0) { s.glance = { at: f, until: G.t + 1.8 }; s.sayF = { face: 'fear', until: G.t + 1.8 }; s.faces = ['fury', 'rage']; }
    else if (f.hp < was - 6 && G.t > (s.lookT || 0)) { s.lookT = G.t + 3.5; s.glance = { at: f, until: G.t + 0.75 }; if (!(s.sayF?.until > G.t)) s.sayF = { face: 'worry', until: G.t + 0.75 }; }
  }
}
// The losing side, put where the ending wants them while the shot is on Kael (OURS)
function endStage(R, B, F) {
  const K = G.kael, a = G.world.arena || (B.keep ? { x: G.world.keep.court.seat[0], z: G.world.keep.court.seat[1] + 5.5 } : K.pos), u = new THREE.Vector3(a.x - K.pos.x, 0, a.z - K.pos.z); if (u.length() < 1) u.copy(K.forward()); u.normalize();
  const p = K.pos.clone().addScaledVector(u, R.set === 'standard' ? 3.4 : 2.3), side = new THREE.Vector3(u.z, 0, -u.x), back = Math.atan2(-u.x, -u.z);
  if (R.set === 'keep' && COURT) {   /* on his knees in front of his mother, and Kael off to the side of it */
    const ct = G.world.keep.court, q = new THREE.Vector3(ct.seat[0], 0, ct.seat[1] + 4.3);
    onKnees(F, q, Math.PI); F.hp = 0; cue(F, { face: 'grief' }); K.pos.set(q.x + 2.3, 0, q.z + 0.9); K.facing = Math.atan2(q.x - K.pos.x, q.z - K.pos.z); K.place(); K.anim.replant(); K.anim.cape?.teleport(); cue(K, { look: () => F.headPos() }); return;
  }
  if (!['standard', 'lamp', 'assayer'].includes(R.set)) return;
  K.facing = Math.atan2(u.x, u.z); K.place(); K.anim.replant();
  if (R.set === 'standard') { G.foes.forEach((f, i) => { onKnees(f, p.clone().addScaledVector(side, i ? 0.44 : -0.44), back); cue(f, { look: () => K.headPos(), face: 'strain' }); }); return; }
  onKnees(F, p, back, R.set === 'lamp' ? 'bowed' : 'kneel');
  if (R.set === 'lamp') { F.faces = ['grief', 'grief']; F.c.wear.uWet.value = 0.6; const c = p.clone().addScaledVector(side, 1.0); layBlade(F, c.x, c.z, back + 1.1); }   /* "with his blade a yard from his hand" */
  else {   /* the hand that has just been to his face, held where he can see it */
    F.anim.override = { ...F.poses.kneel, spine: [8, 0, 0], neck: [0, 0, 0], head: [6, -8, 0], R: handAt([-0.15, 0.2, 0.36], [0.35, 0.9, 0.1], [0.1, 0.1, -1], [-0.8, -0.6, 0]), gripR: 0.12 };
    const c = p.clone().addScaledVector(side, -1.0); layBlade(F, c.x, c.z, back + 0.5); cue(F, { look: () => F.c.bones.handR.getWorldPosition(new THREE.Vector3()), face: 'aghast' }); {   /* marked where he was built, not where he kneels: that is how the cloth and the skin keep a stain. From the brow, down the cheek, onto the white; and on the hand he is looking at */
      const J = F.c.J, k = F.c.def.height / 1.86, H = J.head, C = J.chest, W = J.handR, M = J.fM0R, pts = F.c.wear.uBloodPts.value;
      [[H[0] - 0.036 * k, H[1] + 0.125 * k, H[2] + 0.085 * k, 0.026], [H[0] - 0.042 * k, H[1] + 0.085 * k, H[2] + 0.082 * k, 0.02], [H[0] - 0.04 * k, H[1] + 0.05 * k, H[2] + 0.08 * k, 0.022], [H[0] - 0.02 * k, H[1] + 0.005, H[2] + 0.08 * k, 0.026],
        [C[0] - 0.02, C[1] + 0.1 * k, C[2] + 0.13 * k, 0.075], [C[0] - 0.05, C[1] - 0.02, C[2] + 0.15 * k, 0.06], [(W[0] + M[0]) / 2, (W[1] + M[1]) / 2, (W[2] + M[2]) / 2, 0.06], [M[0], M[1], M[2], 0.04]].forEach((q, i) => pts[i].set(...q)); } }   /* and the blood where the whole valley can see it */
}
// the shot (and the business) each closing line is said over (OURS). False: the plain one
function endShot(R, B, F, i, T) {
  const K = G.kael, S = R.set, sheathed = (v) => { K.c.root.visible = !v; const g = K.c.sockets.blade?.group; if (g) g.visible = !v; };
  const low = (f, d, sd, h, d1, sd1, h1, t = T + 0.4) => G.cam.cut(closeUp(f, d, sd, h), closeUp(f, d1, sd1, h1), t);
  if (S === 'standard') {
    if (i === 0) { const [a, b] = G.foes, m = head(a).lerp(head(b), 0.5), fw = a.forward(), sd = new THREE.Vector3(fw.z, 0, -fw.x), at = (d, x, h) => m.clone().addScaledVector(fw, d).addScaledVector(sd, x).add(new THREE.Vector3(0, h, 0)).toArray(), look = m.clone().addScaledVector(fw, 0.4).setY(m.y - 0.62).toArray();   /* down onto the ground in front of them, above where the words sit: it is the blades they are about */
      sheathed(true); G.cam.cut([at(3.35, 0.9, 0.74), look], [at(3.05, 0.65, 0.66), look], T + 0.4);   /* what he sees, without his own shoulder and point in front of it */
      const lay = (f, sg) => { const q = f.pos.clone().addScaledVector(fw, 0.56).addScaledVector(sd, sg * 0.15); layBlade(f, q.x, q.z, f.facing + sg * 0.5 + Math.PI / 2, 0.24);   /* on top of the grass, not lost in it */ f.anim.override = { ...f.poses.kneel, spine: [16, 0, 0], neck: [0, 0, 0], head: [2, 0, 0] }; f.anim.force = true; };
      beat(T * 0.2, () => { lay(b, 1); cue(b, { look: () => a.headPos(), face: 'grief' }); }); beat(T * 0.45, () => cue(a, { look: () => b.headPos(), face: 'worry' })); beat(T * 0.6, () => { lay(a, -1); cue(a, { face: 'grief' }); }); }
    else if (i === 1) {   /* their standard, planted among ours, with the river behind it; and then who is coming over the river */
      const s = G.world.camp.taken('teal', true), at = onWord(B.outro[1], 'THIRTY', T), y = s.y; for (const f of G.foes) f.c.root.visible = false; K.c.root.visible = false; crossing(30);
      G.cam.cut([[s.x + 1.3, y + 1.5, s.z + 4.6], [s.x - 1.5, y + 1.9, s.z - 2.6]], [[s.x + 0.9, y + 1.6, s.z + 4.1], [s.x - 1.5, y + 1.75, s.z - 2.6]], at + 0.3);
      beat(at, () => G.cam.cut([[5.2, 2.5, 11.6], [-0.4, 0.5, -1.5]], [[4.3, 2.1, 10.6], [-0.2, 0.6, -1.5]], T - at + 0.4)); }
    else { sheathed(false); muster({ n: 70 });   /* and they are behind him: his face first, then how many */
      G.cam.cut(closeUp(K, 1.7, -0.5, 0.02), closeUp(K, 4.6, -1.3, 0.95), T + 0.4); }
    return true;
  }
  if (S === 'assayer') {
    if (i === 0) { low(F, 2.5, 0.9, 0.25, 1.6, 0.45, 0.08); 
      const a = onWord(B.outro[0], 'THE WHOLE', T), b = onWord(B.outro[0], 'NOBODY', T), h = head(F), fw = F.forward(), sd = new THREE.Vector3(fw.z, 0, -fw.x), p = (d, s, y) => [h.x - fw.x * d + sd.x * s, h.y + y, h.z - fw.z * d + sd.z * s], k = K.headPos(); muster({ n: 60, near: 1.6, face: F.pos });
      beat(a, () => { G.world.lightning({ near: false, r: 30 }); G.cam.cut([p(2.6, 1.3, 1.0), [k.x, k.y - 0.2, k.z]], [p(2.1, 1.1, 0.9), [k.x, k.y - 0.2, k.z]], b - a + 0.3);   /* over his head: everybody who is looking */
        beat(b - a, () => { cue(F, { look: () => K.headPos(), face: 'fury' }); low(F, 1.9, 0.5, 0.1, 1.5, 0.4, 0.06, T - b + 0.4); }); }); }
    else if (i === 1) { G.run.cloak = true; cloak(true); if (F.anim.cape && !F.bare) { F.anim.cape.mesh.removeFromParent(); F.bare = true; } 
      const cape = F.anim.cape?.mesh; if (cape) scene.add(cape); const on = onWord(B.outro[1], 'AND WORE', T) - 0.1; cloak(false); F.bare = false;   /* over his back: the white of it on him, and who is standing over him; and then on the one it was taken for */
      low(F, -2.5, 1.15, 0.75, -2.0, 0.95, 0.6, on + 0.3);
      beat(on, () => { cape?.removeFromParent(); F.bare = !!cape; cloak(true); lampCrowd(false); K.anim.cape?.teleport(); low(K, -1.5, 2.4, 0.3, -0.7, 2.3, 0.12, T - on + 0.4); }); }
    else {   /* the one it was taken off, still on his knees in it, and the white of it going away past him, and everybody after it; and then from the front, who is going with him */
      cue(K, null); const a = onWord(B.outro[2], 'AND STARTED', T), left = leftThere(F, a); beat(a, () => { left();  muster({ n: 60, near: 1.9 }); G.world.lightning({ near: false, r: 30 }); low(K, 2.2, 0.6, 0.05, 4.4, 1.2, 0.8, T - a + 0.4); }); }
    return true;
  }
  if (S === 'keep' && COURT) {
    const q = COURT[0], ct = G.world.keep.court, h = head(F);
    if (i === 0) { const hilt = F.pos.clone().addScaledVector(F.forward(), 1.6); hilt.y += 0.55; cue(F, { look: hilt }); low(F, 2.3, 0.8, -0.1, 1.6, 0.5, -0.12); const a = onWord(B.outro[0], 'IT BREAKS', T); beat(a, () => { nearShow('broken', 0, T - a); Audio.play('parry', 0.5); }); beat(T - 0.05, () => G.ins?.hide()); }
    else if (i === 1) { G.ins?.hide();   /* past his shoulder, up the steps: she is on her feet */
      const Ps = posesFor(q.c); q.an.override = { ...Ps.stand, spine: [2, 0, 0] }; q.an.force = true; q.c.root.position.set(ct.seat[0], ct.y, ct.seat[1] + 0.62); q.an.replant?.(); q.face = 'stern';
      beat(T * 0.55, () => { q.an.override = { ...Ps.stand, spine: [17, 0, 0], neck: [4, 0, 0], head: [2, 0, 0] }; q.an.force = true; q.face = 'cool'; });
      const to = [ct.seat[0], ct.y + 1.35, ct.seat[1] + 0.6]; cue(F, { look: new THREE.Vector3(...to) });
      G.cam.cut([[h.x + 0.75, h.y + 0.55, h.z + 1.7], to], [[h.x + 0.5, h.y + 0.5, h.z + 0.3], to], T + 0.4); }
    else if (i === 2) {   /* the circlet, where it stopped */
      if (!RING) { RING = new THREE.Group(); const m = F.c.mat.gilt, r = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.0075, 6, 28), m); r.rotation.x = Math.PI / 2; RING.add(r); for (let k = 0; k < 5; k++) { const a = (k - 2) * 0.28, c = new THREE.Mesh(new THREE.ConeGeometry(0.01, k === 2 ? 0.06 : 0.04, 4), m); c.position.set(Math.sin(a) * 0.1, k === 2 ? 0.027 : 0.017, Math.cos(a) * 0.1); RING.add(c); } const st = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 6), new THREE.MeshBasicMaterial({ color: '#3f6fd0' })); st.position.set(0, 0.012, 0.108); RING.add(st); scene.add(RING); }
      const p = F.pos.clone().add(new THREE.Vector3(-0.96, 0, -0.41)); p.y = G.world.height(p.x, p.z) + 0.008; RING.position.copy(p); RING.visible = true; crownOn(F, false); cue(F, { look: p.clone(), face: 'grief' }); Audio.play('parry', 0.35);
      const t0 = G.t, spin = () => { const u = Math.min(1, (G.t - t0) / 1.6), k = (1 - u) ** 2; RING.rotation.set(Math.sin(G.t * 17) * 0.35 * k, 2.6 * k + 2.8, Math.cos(G.t * 17) * 0.35 * k); if (u < 1 && RING.visible) setTimeout(spin, 30); }; spin();
      const nb = onWord(B.outro[2], 'NOBODY', T) - 0.1;   /* close, while it rings; and then who is standing round it */
      G.cam.cut([[p.x - 0.62, p.y + 0.3, p.z - 0.57], [p.x, p.y - 0.05, p.z]], [[p.x - 0.56, p.y + 0.25, p.z - 0.51], [p.x, p.y - 0.04, p.z]], nb + 0.3);
      beat(nb, () => G.cam.cut([[p.x - 2.35, p.y + 0.62, p.z - 2.17], [p.x + 0.66, p.y + 0.3, p.z + 0.61]], [[p.x - 2.1, p.y + 0.56, p.z - 1.94], [p.x + 0.66, p.y + 0.26, p.z + 0.61]], T - nb + 0.4));   /* low, from beyond it: the circlet clear of the words, his face over it, and Kael on his feet behind */ }
    else if (i === 3) { const up = K.headPos().addScaledVector(K.forward(), 4).add(new THREE.Vector3(0, 3.2, 0)); cue(K, { look: up }); low(K, 1.9, 0.8, -0.45, 1.6, 0.6, -0.4); }   /* he looks up at it */
    else { cue(K, { look: null }); low(K, 1.7, -0.4, 0, 1.2, -0.2, 0, T); }
    return true;
  }
  return false;
}
// what is said over Corin, and where each of it is looked at from (OURS): him and the fire and all of them; the blade a yard
// from his hand; his face; Kael's; and, after it is settled, the ones who only looked at each other
function lampShots(F) {
  const K = G.kael, fa = G.world.camp.fireAt, h = head(F), u = fa.clone().sub(F.pos).setY(0).normalize(), sd = new THREE.Vector3(u.z, 0, -u.x), p = (b, s, y) => [F.pos.x + u.x * b + sd.x * s, F.pos.y + y, F.pos.z + u.z * b + sd.z * s], g = F.c.sockets.blade.group.position;
  F.facing = Math.atan2(K.pos.x - F.pos.x, K.pos.z - F.pos.z); F.place(); F.anim.replant();
  return [
    () => G.cam.cut([p(-3.1, 1.0, 1.7), p(2.2, -0.2, 0.75)], [p(-2.6, 0.8, 1.55), p(2.2, -0.2, 0.75)], 9),
    () => { G.world.storm(true, false); K.c.root.visible = false; const d = new THREE.Vector3(g.x - F.pos.x, 0, g.z - F.pos.z).normalize(), e = K.pos.clone().sub(F.pos).setY(0).normalize(), c = (b, w, y) => [F.pos.x + d.x * b + e.x * w, F.pos.y + y, F.pos.z + d.z * b + e.z * w], l = c(0.35, 0.12, 0.3); G.cam.cut([c(4.3, 2.05, 1.85), l], [c(3.85, 1.85, 1.65), l], 9); },   /* down onto the grass between him and it; and it does start to rain */
    () => G.cam.cut(closeUp(F, 2.0, 0.7, -0.1), closeUp(F, 1.5, 0.5, -0.08), 11),
    () => { K.c.root.visible = true; G.cam.cut(closeUp(K, 2.3, 0.6, -0.1), closeUp(K, 1.7, 0.4, -0.04), 9); },
    null,
    () => { const [cx, cz] = ARENAS.circle.c, a = Math.atan2(fa.x - cx, fa.z - cz) + 1.15, q = (r, w, y) => [cx + Math.sin(a + w) * r, fa.y + y, cz + Math.cos(a + w) * r]; K.c.root.visible = F.c.root.visible = false; if (RANKS) for (const [i, o] of RANKS.who().entries()) o.yaw += i % 2 ? 0.75 : -0.75; [...CROWD.v, ...CROWD.t].forEach((o, i) => { o.c.root.rotation.y += i % 2 ? 0.7 : -0.7; o.an.force = true; o.an.replant?.(); }); G.cam.cut([q(1.2, 0, 1.5), q(7, -0.1, 1.15)], [q(1.5, 0.1, 1.5), q(7, 0.3, 1.15)], 9); },
    () => { K.c.root.visible = true; F.c.root.visible = !F.gone; G.cam.cut(closeUp(K, 2.0, -0.5, 0.02), closeUp(K, 1.6, -0.35, 0), 11); },
  ];
}
// ------------------------------------------------------------------------------ after the last blow of the big days (OURS: staging only, not a word in it)
// Somebody got to his feet by the hand. A stands over B, who is on his knees in front of A: the hand comes down, is taken, and B comes up on it, over T seconds.
// a, b: which hand of each. What it returns ends it
function handUp(A, B, a = 'R', b = 'R', T = 2.5) {
  const on = (f) => { f.poses = f.poses || posesFor(f.c); f.hp = Math.max(1, f.hp); f.state = 'cine'; f.action = null; f.lie = null; f.sit = f.kneel = false; f.vel.set(0, 0, 0); f.move.set(0, 0); f.anim.stop(0.01); f.anim.force = true; };
  on(A); on(B); const t0 = G.t, Pa = A.poses, Pb = B.poses, ez = (v) => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }, up = (o) => ({ ...o, ...UPRIGHT });
  const bend = { ...Pa.stand, hips: [0, Pa.stand.hips[1] - 0.13, -0.05], spine: [36, 0, 0], neck: [-6, 0, 0], head: [-4, 0, 0], fR: { p: [-0.12, 0.086, -0.16], yaw: -14 }, fL: { p: [0.12, 0.086, 0.17], yaw: 6 } };
  const lean = { ...bend, hips: [0, Pa.stand.hips[1] - 0.05, -0.13], spine: [6, 0, 0], neck: [2, 0, 0], head: [4, 0, 0] }, half = up(Pb.bowed1), M = new THREE.Vector3(), d = new THREE.Vector3();
  const put = (f, s, o, w, sg, u) => { const k = s === 'R' ? -1 : 1, q = f.c.bones.chest.worldToLocal(M.clone().addScaledVector(d, sg * 0.075).setY(M.y - sg * 0.022)); return { ...o, [s]: lerpPose(o[s], handAt([q.x, q.y, q.z], [k * -0.1, u ? -0.1 : -0.3, 1], [0, u ? 1 : -1, 0], [k * 0.8, -0.5, -0.1]), w), ['grip' + s]: 0.35 + 0.4 * ez((G.t - t0 - 0.55) / 0.2) * w }; };
  const step = () => {
    const t = (G.t - t0) / T, r = ez((t - 0.26) / 0.5), w = ez(t / 0.22), off = 1 - ez((t - 0.92) / 0.16); d.subVectors(B.pos, A.pos).setY(0).normalize();
    M.copy(A.pos).lerp(B.pos, 0.5); M.y = Math.max(A.pos.y, B.pos.y) + 0.9 + 0.16 * r;
    const oa = r < 0.5 ? lerpPose(lerpPose(Pa.stand, bend, w), lean, r * 2) : lerpPose(lean, Pa.stand, r * 2 - 1), ob = r < 0.45 ? lerpPose(up(Pb.kneel), half, r / 0.45) : lerpPose(half, Pb.stand, (r - 0.45) / 0.55);
    A.anim.override = put(A, a, oa, w * off, -1, false); B.anim.override = put(B, b, ob, ez((t - 0.08) / 0.2) * off, 1, true);
  };
  step(); G.drive = step; return () => { if (G.drive === step) G.drive = null; };
}
// a moment with nothing said in it: a press goes past it
async function moment(secs, ...beats) { const m = G.mode; G.mode = 'intro'; G.skipShot = false; await hold(secs, ...beats); G.mode = m; G.skipShot = false; }
const turnedTo = (f, x, z) => { f.facing = Math.atan2(x - f.pos.x, z - f.pos.z); f.place(); f.anim.replant(); f.anim.cape?.teleport(); };
// The Ford: nobody comes in for Vant. He gets himself up out of the river, and goes back across it to the ones who watched
async function fordGoes() {
  const K = G.kael, V = G.vant, W = G.world, home = [-1.8, -8.6]; if (V.state !== 'down' || V.air || !V.c.root.visible) return;
  banks(true, false); const teal = RANKS ? RANKS.who().filter(q => q.k[0] === 't') : [];
  V.hp = 1; V.pose = null; V.guarding = false; K.pose = 'low'; const arena = W.arena; W.arena = OPEN;
  const l = Math.hypot(home[0] - V.pos.x, home[1] - V.pos.z) || 1, d = [(home[0] - V.pos.x) / l, (home[1] - V.pos.z) / l], gy = W.height(V.pos.x, V.pos.z), at = (f, s, h) => [V.pos.x + d[0] * f + d[1] * s, gy + h, V.pos.z + d[1] * f - d[0] * s];
  K.pos.set(...at(-2.1, 0.5, 0)); K.pos.y = 0; turnedTo(K, V.pos.x, V.pos.z); cue(K, { look: () => head(V), face: 'mask' }); cue(V, { face: 'strain', look: null });
  V.atEase = true; G.cam.cut([at(-0.9, -4.1, 0.8), at(-0.6, 0, 0.85)], [at(-0.8, -3.8, 1.1), at(-0.7, 0, 1.0)], 2.7); ui.setVeil(false);
  await moment(2.6, [0.35, () => { V.getUp(); Audio.play('breath', 0.5); }], [1.7, () => cue(V, { face: 'shaken', look: () => head(K) })]);
  // over his shoulder: the man going, and his House already turning round
  V.anim.stop(0.01); V.state = 'idle'; V.action = null; V.pos.set(...at(1.6, 0, 0)); V.pos.y = 0; V.facing = Math.atan2(d[0], d[1]); V.place(); V.anim.replant(); V.anim.cape?.teleport(); cue(V, { look: null, face: 'shaken' });
  if (RANKS) { const meet = [...teal].sort((p, q) => Math.hypot(p.x - home[0], p.z - home[1]) - Math.hypot(q.x - home[0], q.z - home[1])).slice(0, 2); RANKS.set([...RANKS.who().filter(q => q.k[0] !== 't'), ...teal.map((q, i) => meet.includes(q) ? q : { ...q, walk: 'tw', to: [q.x * 1.15, q.z - 9, 1.0 + (i % 5) * 0.07, 0.1 + ((i * 0.618) % 1) * 1.7] })], G.t); }
  strollers([V], d, 1.0); const p = at(-4.3, 1.75, 1.9), q = at(6.5, -0.35, 0.85); p[1] = Math.max(p[1], W.height(p[0], p[2]) + 1.5);
  K.pos.set(...at(-2.1, 2.0, 0)); K.pos.y = 0; turnedTo(K, V.pos.x + d[0] * 4, V.pos.z + d[1] * 4); G.cam.cut([p, q], [[p[0] - d[0] * 0.35, p[1] + 0.12, p[2] - d[1] * 0.35], q], 4.4); await moment(4.0, [3.0, () => cue(K, { look: null })]);
  V.move.set(0, 0); V.vel.set(0, 0, 0); V.atEase = false; V.c.root.visible = false; W.arena = arena; if (RANKS) RANKS.set(RANKS.who().filter(q => q.k[0] !== 't'), G.t); cue(V, null); cue(K, null); K.pose = null;
}
// The Standard: neither of them gets up without the other. The older is on her feet first, and it is the younger one she turns to
async function sistersUp() {
  const [A, B] = G.foes, K = G.kael; if (!B || !A.c.root.visible) return; const m = A.pos.clone().lerp(B.pos, 0.5), fw = A.forward(), sd = B.pos.clone().sub(A.pos).setY(0).normalize(), gy = G.world.height(m.x, m.z);
  A.pos.copy(m).addScaledVector(sd, -0.37); B.pos.copy(m).addScaledVector(sd, 0.37); turnedTo(A, B.pos.x, B.pos.z); turnedTo(B, A.pos.x, A.pos.z); cue(A, { look: () => head(B), face: 'gentle' }); cue(B, { look: () => head(A), face: 'grief' }); const done = handUp(A, B, 'R', 'R', 2.6);
  const at = (d, s, h) => [m.x + fw.x * d + sd.x * s, gy + h, m.z + fw.z * d + sd.z * s]; K.c.root.visible = false; G.cam.cut([at(2.9, -0.75, 1.15), at(0, 0.02, 0.92)], [at(2.55, -0.45, 1.3), at(0, 0.02, 1.12)], 4.0);
  await moment(3.9, [2.75, () => { cue(B, { face: 'set', look: () => K.headPos() }); }], [3.05, () => cue(A, { face: 'set', look: () => K.headPos() })]); done();
}
// The valley: the ones who are left, got up out of the grass by the ones who are standing
async function valleyUp() {
  const K = G.kael, W = G.world, L = G.allies.filter(f => f.c.root.visible && !f.air), B = L.find(f => f.state === 'down' || f.hp <= 0) || L[1], A = L.find(f => f !== B && f.hp > 0 && f.state !== 'down') || L.find(f => f !== B); if (!A || !B) return;
  // on clear ground a little way in front of him, the side of them to the lens and him past it
  let best = null, m = -9; for (const r of [2.6, 3.2, 3.9]) for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, x = K.pos.x + Math.sin(a) * r, z = K.pos.z + Math.cos(a) * r; if (!firm(x, z, 0.5) || W.blockers.some(b => Math.hypot(b[0] - x, b[1] - z) < b[2] + 0.8)) continue;
    const u = [Math.sin(a), Math.cos(a)]; for (const w of [0.3, -0.3]) { const p = [x + u[0] * 2.6 + u[1] * w, 0, z + u[1] * 2.6 - u[0] * w], e = Math.min(1, seen(p, [x, z])) + Math.min(0.5, seen(p, [K.pos.x, K.pos.z])) - Math.abs(W.height(p[0], p[2]) - W.height(x, z)) - (W.lying || []).filter(o => Math.hypot(o.x - x, o.z - z) < 0.9).length * 0.4 - W.waterDepth(p[0], p[2]); if (e > m) { m = e; best = { x, z, u, w, p }; } } }
  if (!best) return; const { x, z, u, w, p } = best, gy = W.height(x, z), s = [u[1], -u[0]], arena = W.arena; W.arena = OPEN;
  for (const f of L) { if (f.hp <= 0 || f.state === 'down') comeRound(f); f.guarding = false; f.pose = null; } for (const f of L) if (f !== A && f !== B && Math.hypot(f.pos.x - x, f.pos.z - z) < 2.2) f.c.root.visible = false; clearOf([[p[0], p[2]]], [x, z], K); ui.hideCard();
  A.pos.set(x - s[0] * 0.37, 0, z - s[1] * 0.37); B.pos.set(x + s[0] * 0.37, 0, z + s[1] * 0.37); turnedTo(A, B.pos.x, B.pos.z); turnedTo(B, A.pos.x, A.pos.z); layBlade(B, x + s[0] * 0.8 + u[0] * 0.45, z + s[1] * 0.8 + u[1] * 0.45, 0.7); layBlade(A, x - s[0] * 0.95 - u[0] * 0.3, z - s[1] * 0.95 - u[1] * 0.3, 2.0); { const k = B.kit?.shield(); if (k) putBy(B, k, -0.7, 0.5); } { const k = A.kit?.shield(); if (k) putBy(A, k, -0.7, -0.5); }
  turnedTo(K, x, z); K.pose = 'low'; cue(K, { look: () => head(B), face: 'mask' }); cue(A, { look: () => head(B), face: null }); cue(B, { look: () => head(A), face: 'strain' }); tread(p[0], p[2], 1.2, 1, 0.3); tread(x, z, 1.1, 1, 0.5);
  const done = handUp(A, B, 'R', 'R', 2.5), y = Math.max(gy, W.height(p[0], p[2])); G.cam.cut([[p[0], y + 1.0, p[2]], [x, gy + 0.9, z]], [[p[0] - u[0] * 0.3, y + 1.25, p[2] - u[1] * 0.3], [x, gy + 1.1, z]], 3.9);
  await moment(3.7, [2.6, () => { cue(B, { face: null, look: () => K.headPos() }); }], [2.9, () => cue(A, { look: () => K.headPos() })]); done(); W.arena = arena;
  for (const f of L) { f.c.root.visible = true; f.anim.override = null; f.state = 'idle'; f.anim.force = true; mend(f); f.kit?.show(); cue(f, null); } K.pose = null; cue(K, null);
}
// The lamp, once it is settled what becomes of him. Turned out: his boots stood in the grass where he took them off, and him going up the ridge path in the
// rain, with nobody turning round to see it. Kept: on his knees with the slate, writing what he is told
let BOOTS = null;
function emptyBoots(x, z, yaw) {
  if (!BOOTS) { BOOTS = new THREE.Group(); const s = new THREE.Shape(); s.moveTo(-0.05, 0); s.lineTo(-0.062, 0.31); s.lineTo(0.056, 0.32); s.lineTo(0.05, 0.12); s.bezierCurveTo(0.06, 0.09, 0.14, 0.085, 0.18, 0.055); s.bezierCurveTo(0.2, 0.04, 0.2, 0.012, 0.19, 0); s.lineTo(-0.05, 0);
    const lea = new THREE.MeshStandardMaterial({ color: '#8a6242', roughness: 0.5, emissive: '#8a6242', emissiveIntensity: 0.1 }), sole = new THREE.MeshStandardMaterial({ color: '#1d1712', roughness: 0.8 }), dark = new THREE.MeshBasicMaterial({ color: '#0d0a08' }), geo = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.011, bevelThickness: 0.02, bevelSegments: 4, curveSegments: 10 }); geo.translate(0, 0.02, -0.025);
    for (const [px, pz, r, tip] of [[0, -0.09, 0.12, 0], [0.13, 0.11, -0.3, 0.09]]) { const g = new THREE.Group(), add = (q, m, a, b, c) => { const o = new THREE.Mesh(q, m); o.position.set(a, b, c); o.castShadow = true; g.add(o); return o; }; add(geo, lea, 0, 0, 0); add(new THREE.BoxGeometry(0.255, 0.018, 0.098), sole, 0.066, 0.008, 0); add(new THREE.BoxGeometry(0.1, 0.004, 0.066), dark, -0.003, 0.351, 0).rotation.z = 0.08; add(new THREE.BoxGeometry(0.146, 0.034, 0.1), lea, -0.004, 0.318, 0); g.position.set(px, 0, pz); g.rotation.set(0, r, tip); BOOTS.add(g); }
    scene.add(BOOTS); }
  BOOTS.position.set(x, G.world.height(x, z) + 0.01, z); BOOTS.rotation.y = yaw; BOOTS.visible = true;
}
function lampAfter(F, wrong) {
  const K = G.kael, W = G.world, pick = BOSSES.lamp.after(wrong).find(o => o.choice).choice, line = (id, i = 0) => pick.find(o => o.id === id)?.then.at(-1 - i)[1], out = line('out'), kept1 = line('kept', 1), kept2 = line('kept'), S = {};
  S[out] = () => {
    const to = wrong ? null : [10.2, 10.4], a0 = to ? Math.atan2(to[0] - F.pos.x, to[1] - F.pos.z) : Math.atan2(F.pos.x - 3, F.pos.z - 9.6);   /* (from the ridge: away from the camp) */
    let way = a0, m = -9; for (const t of [0, 0.25, -0.25, 0.5, -0.5, ...(wrong ? [1.1, -1.1, 1.8, -1.8, 2.6, -2.6] : [0.8, -0.8])]) { const n = wayOut(F.pos.x, F.pos.z, a0 + t, 9, false) - Math.abs(t) * (wrong ? 0.3 : 2); if (n > m) { m = n; way = a0 + t; } }
    const d = [Math.sin(way), Math.cos(way)], x = F.pos.x, z = F.pos.z, at = (f, s, h) => { const px = x + d[0] * f + d[1] * s, pz = z + d[1] * f - d[0] * s; return [px, W.height(px, pz) + h, pz]; };
    W.arena = OPEN; mend(F); { const g = F.c.sockets.blade?.group; if (g) g.visible = false; } F.anim.override = null; F.hp = 1; F.state = 'idle'; F.action = null; F.pose = 'hug'; F.facing = way; F.pos.set(...at(2.5, 0, 0)); F.pos.y = 0; F.c.wear.uMud.value = 1; F.c.wear.uMudLine.value = 0.42;   /* nothing on his feet but the field */ F.place(); F.anim.replant(); F.anim.cape?.teleport(); cue(F, { look: null, face: 'grief' }); K.c.root.visible = false;
    const b = at(0.95, 0.54, 0), p = at(-1.5, 0.22, 0.62), q = at(-1.72, 0.08, 0.86), l0 = at(3.8, -0.1, 0.12), l1 = at(4.8, -0.1, 0.14); emptyBoots(b[0], b[2], way + Math.PI + 0.6); partCrowd(p, q, l1, 1.3); if (RANKS) for (const o of RANKS.who()) { const e = Math.atan2(x - o.x, z - o.z); o.yaw = e + (o.ph > 0.5 ? 1 : -1) * (1.9 + o.ph * 0.7); }
    [...CROWD?.v || [], ...CROWD?.t || []].forEach((o, i) => { o.c.root.rotation.y += i % 2 ? 1.7 : -1.7; o.an.force = true; o.an.replant?.(); }); tread(p[0], p[2], 1.1, 1, 0.3); tread(b[0], b[2], 0.7, 1, 0.5);
    G.drive = () => { if (F.gone && F.c.root.visible) strollers([F], d, 0.85); }; F.gone = true; W.storm(true, false); G.cam.cut([p, l0], [q, l1], 11);
  };
  if (kept1) S[kept1] = () => { slateFor(F); F.slate.visible = true; mend(F); { const g = F.c.sockets.blade?.group; if (g) g.visible = false; } const st = F.anim.moves.stances.slateLow, base = { ...F.poses.kneel, spine: [10, 0, 0], neck: [6, 0, 0], head: [9, 2, 0], L: st.L, gripL: st.gripL, gripR: st.gripR }; F.state = 'cine'; let still = false;
    G.drive = () => { const t = G.t, w = still ? 0 : 1; F.anim.override = { ...base, ...(still ? UPRIGHT : {}), R: { ...st.R, p: [st.R.p[0] + Math.sin(t * 7) * 0.012 * w + ((t * 0.35) % 1) * 0.035 * w, st.R.p[1] + Math.cos(t * 9) * 0.006 * w, st.R.p[2]] } }; }; G.drive();
    const T = readT(kept1), a = onWord(kept1, 'He was grateful', T); cue(F, { look: null, face: 'worry' }); K.c.root.visible = false; turnedTo(K, F.pos.x, F.pos.z); cue(K, { look: () => head(F), face: 'mask' });
    const h = head(F), u = F.forward(), on = (d, w, y, l) => [[h.x + u.x * d + u.z * w, h.y + y, h.z + u.z * d - u.x * w], [h.x + u.x * 0.12, h.y - l, h.z + u.z * 0.12]];   /* the slate above the words, not behind them */
    G.cam.cut(on(2.0, -0.75, 0.04, 0.33), on(1.75, -0.6, 0.0, 0.31), a + 0.4); beat(a, () => { still = true; cue(F, { look: () => K.headPos(), face: 'gentle' }); G.cam.cut(on(1.55, -0.3, 0.12, 0.2), on(1.2, -0.22, 0.1, 0.14), T - a + 0.6); }); };
  if (kept2) S[kept2] = () => { K.c.root.visible = true; cue(K, { look: () => head(F), face: null }); G.cam.cut(closeUp(K, 1.9, -0.5, -0.06), closeUp(K, 1.45, -0.34, -0.03), 7); };
  return S;
}
// the wrong name: the same words up on the ridge, with no fire and nobody round it to look at. Him from over Kael's shoulder, and at the end Kael by himself
function ridgeShots(F) {
  const K = G.kael, L = lampShots(F);
  L[0] = () => { const d = F.pos.clone().sub(K.pos).setY(0).normalize(), at = (b, w, h) => [K.pos.x - d.x * b + d.z * w, Math.max(K.pos.y, G.world.height(K.pos.x - d.x * b + d.z * w, K.pos.z - d.z * b - d.x * w)) + h, K.pos.z - d.z * b - d.x * w], l = [F.pos.x, F.pos.y + 0.55, F.pos.z]; tread(at(1.9, 0.8, 0)[0], at(1.9, 0.8, 0)[2], 1.1, 1, 0.3); G.cam.cut([at(2.1, 0.95, 2.0), l], [at(1.7, 0.75, 1.85), l], 9); };
  L[5] = () => { K.c.root.visible = true; F.c.root.visible = !F.gone; cue(K, { face: 'mask' }); G.cam.cut(closeUp(K, 3.0, 1.0, 0.1), closeUp(K, 3.9, 1.4, 0.4), 9); };
  return L;
}
function lampDone(F) { G.drive = null; G.saidOver = null; if (BOOTS) BOOTS.visible = false; if (F.slate) F.slate.visible = false; if (F.gone) { F.gone = false; F.move.set(0, 0); F.pose = null; F.c.root.visible = false; } }
// The Assayer: nobody touches him now either. Low in the mud in front of him, and the backs of two Houses going off behind (OURS)
function leftThere(F, T) {
  const K = G.kael, W = G.world, yaw = Math.PI / 2 - 0.25, d = [Math.sin(yaw), Math.cos(yaw)], x = F.pos.x, z = F.pos.z, at = (f, s, h) => { const px = x + d[0] * f + d[1] * s, pz = z + d[1] * f - d[0] * s; return [px, W.height(px, pz) + h, pz]; }, arena = W.arena; W.arena = OPEN;
  F.facing = yaw + Math.PI - 0.35; F.anim.override = { ...F.poses.bowed, ...{ head: [8, 0, 0], neck: [6, 0, 0], spine: [24, 0, 0] } }; F.anim.force = true; F.place(); F.anim.replant(); cue(F, { look: null, face: 'aghast' });
  lampCrowd(false); buildRanks(); if (RANKS) { const out = [], vio = new THREE.Color('#7a5aa8'), top = Math.max(vio.r, vio.g, vio.b); RANKS.dye('t', 'x', (r, g, b) => { if (!(g > r * 1.25 && b > r * 1.15)) return null; const k = Math.max(g, b) / top * 0.8; return [vio.r * k, vio.g * k, vio.b * k]; });   /* only Teal's figures were made to walk: Violet's here are those, in violet */ for (let i = 0; i < 44; i++) { const h = Math.sin(i * 12.9) * 43758.5, j = h - Math.floor(h), c = (i % 8) - 3.5, r = Math.floor(i / 8), q = at(3.4 + r * 1.15 + j * 0.4, c * 1.15 + (j - 0.5) * 0.4, 0), e = at(16 + r, c * 0.9, 0); if (Math.abs(c) < 0.6 && r < 1) continue; if (!dry(q[0], q[2])) continue; const team = i % 7 < 3 ? 't' : 'x'; out.push({ ...rankOf(team, i), x: q[0], z: q[2], yaw, walk: team + 'w', to: [e[0], e[2], 0.95 + j * 0.15, j * 0.5] }); } RANKS.set(out, G.t); }
  const k = at(1.5, -1.0, 0); K.pos.set(k[0], 0, k[2]); K.facing = yaw; K.place(); K.anim.replant(); K.anim.cape?.teleport(); G.trek = true; K.going = [K]; strollers([K], d, 1.2);
  G.cam.cut([at(-2.75, -0.85, 0.66), at(0.8, -0.28, 0.92)], [at(-3.1, -0.7, 0.9), at(0.8, -0.28, 1.02)], T + 0.4);
  return () => { atRest(); W.arena = arena; F.c.root.visible = false; F.c.sockets.blade?.group && (F.c.sockets.blade.group.visible = false); K.pos.set(x + d[0] * 2, 0, z + d[1] * 2); K.facing = yaw; K.place(); K.anim.replant(); K.anim.cape?.teleport(); };
}
async function bossOut() {
  const R = G.room, B = BOSSES[R.set], K = G.kael, run = G.run, F = G.foes[0];
  G.mode = 'cine'; Audio.play('win'); K.move.set(0, 0); ui.hud(false); input.showTouch(false); ui.sub(null);
  G.time.slow = 1.2;
  await hush(3);
  if (B.fin) { ui.fin(...B.fin); const v = Voice.len(null, B.fin[1]) + Voice.len(null, B.fin[2]); await wait(Math.max(2.4, v ? v + 0.4 : 0)); }   /* both of its lines heard out */
  if (B.keep) { if (!G.ins) G.ins = makeInserts({ shadows: !P.noShadow }); G.ins.warm(B.pinned ? ['sunpin', 'keys'] : ['broken']); }
  G.cue.clear(); endStage(R, B, F);
  G.cam.cut(closeUp(K, 2.6, 0.9, 0.2), closeUp(K, 2.0, 0.6, 0.06), 4.2);
  await wait(1.4);
  ui.card(B.win, null, 2.4); await wait(2.6);
  if (B.after) {   /* said over him, with a choice in it */
    G.cam.cut(closeUp(F, 3.0, 1.0, 0.5), closeUp(F, 2.4, 0.7, 0.4), 12);
    G.bookCtx = { key: `set:${R.set}/${B.foes[0].id}`, kind: 'folk', label: B.foes[0].name, where: B.place.join(' · ') };
    if (R.set === 'lamp') G.saidOver = lampAfter(F, !!R.wrong); await talkLines(B.after(!!R.wrong), F, R.set !== 'lamp' ? undefined : R.wrong ? ridgeShots(F) : lampShots(F)); K.c.root.visible = F.c.root.visible = true; if (R.set === 'lamp') lampDone(F); G.mode = 'cine'; G.bookCtx = null; G.bookNew = 0; saveLedger(G.ledger);
  } else { bookStory(G.ledger, R.set, B.title, B.sub, B.outro); saveLedger(G.ledger); }
  if (B.pinned) await pinOut(B, F);
  else if (!B.after) for (let i = 0; i < B.outro.length; i++) {
    if (endShot(R, B, F, i, readT(B.outro[i], 3.2))) ;
    else if (i === 0) { if (F.state === 'down') { const d = downShot(F); G.cam.cut([d.from, d.look], [d.to, d.look], 5); } else G.cam.cut(closeUp(F, 3.0, 1.0, 0.5), closeUp(F, 2.4, 0.7, 0.4), 4); }
    else if (i === 1) { if (B.cloak) { run.cloak = true; cloak(true); } G.cam.cut(closeUp(K, 2.8, 0.9, 0.2), closeUp(K, 2.2, 0.6, 0.1), 9); }
    { const T = readT(B.outro[i], 3.2); ui.caption(B.outro[i], T); await wait(T); }
    if (R.set === 'standard' && i === 0) { ui.clearCaption(); await sistersUp(); }
  }
  ui.clearCaption(); G.cue.clear();
  if (run.i >= run.rooms.length - 1) { await lastShot(); return endRun('taken', true); }
  if (run.rooms[run.i + 1]?.set === 'pinning') { K.hp = Math.min(K.maxHp, K.hp + K.maxHp * 0.5); return enterRoom(run.i + 1); }   /* the same hour: no night between */
  await betweenDays();
}
// between two set pieces: bread and water, or a memory, then the next day
async function betweenDays(title = 'BETWEEN THE DAYS', sub = 'One or the other.') {
  const run = G.run, K = G.kael, opts = offer(run, G.ledger);
  // he is still where it ended. Bread: him, and the ground of it round him. A memory: his face, with the eyes shut (OURS)
  let was = -1; const see = (i) => { if (i === was) return; was = i; const put = i ? [closeUp(K, 1.75, -0.5, 0.0), closeUp(K, 1.45, -0.36, 0)] : [closeUp(K, 4.6, 1.7, 0.5), closeUp(K, 3.9, 1.3, 0.35)]; cue(K, i ? { face: 'shut' } : { face: 'plain' }); G.cam.cut(...put, 9); };
  if (K.state === 'cine') { K.state = 'idle'; K.anim.override = null; } see(0); await wait(0.1); ui.setVeil(false);
  const pick = await choose(title, sub, [{ id: 'bread', name: 'Bread and water', line: null, text: 'Half his health comes back.' }, ...(opts.length ? [{ id: 'mem', name: 'What he carries', line: null, text: 'No rest. A memory comes back instead.' }] : [])], see, 'stage'); cue(K, null);
  if (pick.id === 'bread') await bread(0.5, 'Half his health comes back.');
  else carry(await remembers(opts));
  await enterRoom(run.i + 1);
}

// her sun, on his collar, from the moment she has pinned it (OURS: how big it is and which side)
let SUN = null;
function sunOn(v) {
  if (!v) { if (SUN) SUN.visible = false; return; } const c = G.kael.c;
  if (!SUN) { const m = new THREE.MeshStandardMaterial({ color: '#f0c04a', metalness: 0.85, roughness: 0.28, emissive: '#7a5210', emissiveIntensity: 0.5 }); SUN = new THREE.Group();
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.0125, 16, 10), m); d.scale.z = 0.4; SUN.add(d); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r = new THREE.Mesh(new THREE.ConeGeometry(0.0032, i % 2 ? 0.010 : 0.015, 4), m); r.position.set(Math.sin(a) * 0.0185, Math.cos(a) * 0.0185, 0); r.rotation.z = -a; SUN.add(r); }
    c.bones.neck.add(SUN); SUN.position.set(0.034, 0.012, 0.076); SUN.rotation.set(-0.25, 0.42, 0); }
  SUN.visible = true;
}
// The end of it (OURS, no words): he gets up with it on his collar, and nobody in the yard knows what they are looking at. Then up and away, the
// whole keep in its cloud, and the clerk's page laid over the side of that
async function lastShot() {
  const K = G.kael, her = COURT?.[0], ct = G.world.keep.court, a = new THREE.Vector3(ct.seat[0] - K.pos.x, 0, ct.seat[1] - K.pos.z).normalize();
  K.anim.override = null; K.state = 'idle'; K.pose = 'low'; if (her) { her.c.root.position.addScaledVector(a, 1.5); her.c.root.position.y = G.world.height(her.c.root.position.x, her.c.root.position.z); her.an.override = posesFor(her.c).stand; her.an.force = true; her.an.replant?.(); }
  K.facing = Math.atan2(-a.x, -a.z); K.anim.stop(0.01); K.anim.force = true; K.place(); K.anim.replant(); K.anim.cape?.teleport(); K.update(1 / 60); cue(K, { face: 'mask', look: null });   /* he has turned from her to the yard */
  G.cam.cut(closeUp(K, 1.5, 0.5, -0.1), closeUp(K, 1.2, 0.34, -0.06), 4.4); await wait(2.6); cue(K, { face: 'shut' }); await wait(0.6); cue(K, { face: 'set' }); await wait(1.1);
  const s = new THREE.Vector3(a.z, 0, -a.x), at = (b, w, h) => [K.pos.x - a.x * b + s.x * w, K.pos.y + h, K.pos.z - a.z * b + s.z * w], look = (w, h) => [K.pos.x + a.x * 1.5 + s.x * w, K.pos.y + h, K.pos.z + a.z * 1.5 + s.z * w];
  const p = at(3.4, 2.0, 1.9), q = at(15, 5.5, 11.5), l = look(-2.5, 1.1); partCrowd(p, p.map((v, i) => v + (q[i] - v) * 0.25), l, 1.0); G.cam.cut([p, l], [q, look(-8.0, 0.2)], 16); await wait(2.4);
}

// The Pinning, after: he yields; she comes down the steps herself and pins the sun on Kael's collar, Kael on one knee
// (canon has him kneel for it). The lines are canon (FF.blade); where everyone stands is ours.
async function pinOut(B, F) {
  const K = G.kael, ct = G.world.keep.court, her = COURT?.[0];
  F.lift = 0; F.air = false; F.vy = 0; F.state = 'cine'; F.action = null; F.vel.set(0, 0, 0); F.anim.stop(0.05); F.poses = F.poses || posesFor(F.c); F.anim.override = F.poses.kneel; F.anim.force = true; F.place(); F.anim.replant();
  K.lift = 0; K.air = false; K.hover = false; K.vy = 0; K.place();
  // "in front of everyone": both Houses down the two sides of the yard, turned to it
  buildRanks(); if (RANKS) { const all = [], use = { v: 0, t: 0 }; for (const s of [-1, 1]) for (let r = 0; r < 2; r++) for (let c = 0; c < 8; c++) { const x = KEEP.x + s * (KEEP.hw - 0.35 - r * 0.85), z = KEEP.z - KEEP.hd + 1.0 + c * 0.88 + r * 0.4 + ((c * 7 + r) % 3) * 0.07; if (Math.hypot(x - K.pos.x, z - K.pos.z) < 1.7 || (s < 0 && Math.abs(z - KEEP.z + 1.6) < 1.35) || Math.hypot(x - F.pos.x, z - F.pos.z) < 1.5) continue; const t = s < 0 ? 't' : 'v', yaw = Math.atan2(KEEP.x - x, (K.pos.z - z) * 0.5), q = r === 1 && CROWD[t][use[t]];   /* the inner row, which the lens comes near, are whole people as far as there are any */
    if (q) { use[t]++; stood(q, x, z, yaw); } else all.push({ ...rankOf(t, all.length + 1), x, z, yaw }); }
    for (const t of ['v', 't']) for (let k = use[t]; k < CROWD[t].length; k++) CROWD[t][k].c.root.visible = false; RANKS.set(all, G.t); }
  const line = async (i, dt = 3.2) => { const T = readT(B.outro[i], dt); ui.caption(B.outro[i], T); await wait(T); };
  { const look = F.pos.clone().lerp(K.pos, 0.35).setY(F.pos.y + 0.9), a = F.pos.clone().sub(K.pos).setY(0).normalize(), s = new THREE.Vector3(a.z, 0, -a.x);
    const at = (b, w, h) => [look.x - a.x * b + s.x * w, look.y + h, look.z - a.z * b + s.z * w];
    { const q = F.pos.clone().setY(F.pos.y + 1.0).toArray(); G.cam.cut([at(3.0, 1.7, 0.45), q], [at(1.6, 1.0, 0.25), q], 5); } }
  cue(F, { face: 'stern' }); beat(readT(B.outro[0], 3.2) * 0.55, () => { cue(F, { face: 'shut' }); F.anim.override = F.poses.bowed; F.anim.force = true; });   /* the word, and his head goes down on it */
  await line(0); cue(F, null);
  // down the steps: she stands in front of him, and he is on one knee to her
  const toDais = new THREE.Vector3(ct.seat[0] - K.pos.x, 0, ct.seat[1] - K.pos.z).normalize();
  K.facing = Math.atan2(toDais.x, toDais.z); K.state = 'cine'; K.anim.stop(0.01); K.poses = K.poses || posesFor(K.c); K.anim.override = { ...K.poses.kneel, ...UPRIGHT, head: [-10, 0, 0] }; K.anim.force = true; K.place(); K.anim.replant(); K.anim.cape?.teleport(); if (her) cue(K, { look: () => head({ c: her.c }) });   /* "she looked straight into the face Ilse made": so it is up, for her to look into */
  if (her) {
    const Ps = posesFor(her.c), at = K.pos.clone().addScaledVector(toDais, 0.62);
    her.an.override = Ps.pin; her.an.rig.ground = (x, z) => G.world.height(x, z); her.c.root.position.set(at.x, G.world.height(at.x, at.z), at.z);
    her.c.root.rotation.y = Math.atan2(-toDais.x, -toDais.z); her.an.force = true; her.an.replant?.(); her.an.update(1 / 60);
    her.face = 'mask';
  }
  K.update(1 / 60);
  { const h = head(K), s = new THREE.Vector3(toDais.z, 0, -toDais.x), m = h.clone().addScaledVector(toDais, 0.3).setY(h.y + 0.12);
    G.cam.cut([[m.x + s.x * 2.7 - toDais.x * 0.7, m.y + 0.05, m.z + s.z * 2.7 - toDais.z * 0.7], [m.x, m.y, m.z]], [[m.x + s.x * 2.3 - toDais.x * 0.55, m.y, m.z + s.z * 2.3 - toDais.z * 0.55], [m.x, m.y - 0.02, m.z]], 9); }
  if (her) { const t = B.outro[1], T = readT(t, 4), a = onWord(t, 'PINNED', T) - 0.2, b = onWord(t, 'SHE LOOKED', T) - 0.1; beat(a, () => nearShow('sunpin', 0, b - a)); beat(b, () => { G.ins?.hide(); sunOn(true); const hh = head({ c: her.c }), k = head(K), s = new THREE.Vector3(toDais.z, 0, -toDais.x); G.cam.cut([[k.x - toDais.x * 0.55 + s.x * 0.62, k.y + 0.2, k.z - toDais.z * 0.55 + s.z * 0.62], [hh.x, hh.y - 0.05, hh.z]], [[k.x - toDais.x * 0.4 + s.x * 0.5, k.y + 0.24, k.z - toDais.z * 0.4 + s.z * 0.5], [hh.x, hh.y - 0.03, hh.z]], T - b + 0.4); }); }
  await line(1, 4); G.ins?.hide();
  { const h = head(K), s = new THREE.Vector3(toDais.z, 0, -toDais.x), hh = her ? head({ c: her.c }) : h;
    G.cam.cut([[h.x - toDais.x * 0.9 - s.x * 0.7, h.y + 0.25, h.z - toDais.z * 0.9 - s.z * 0.7], [hh.x, hh.y - 0.05, hh.z]], [[h.x - toDais.x * 0.8 - s.x * 0.55, h.y + 0.2, h.z - toDais.z * 0.8 - s.z * 0.55], [hh.x, hh.y - 0.02, hh.z]], 9); }
  if (her) { const T = readT(B.outro[2], 4); her.face = 'cool'; beat(T * 0.16, () => { her.face = 'worry'; }); beat(T * 0.42, () => { her.face = 'mask'; }); beat(T * 0.6, () => { her.face = 'cool'; }); }   /* "you remind me of someone": for a breath she nearly has it. Then: no */
  await line(2, 4);
  // the keys, in front of everyone: back and up, the whole keep
  { const c = K.pos.clone().addScaledVector(toDais, 0.3), s = new THREE.Vector3(toDais.z, 0, -toDais.x);
    G.cam.cut([[c.x - toDais.x * 4 + s.x * 2, c.y + 2.2, c.z - toDais.z * 4 + s.z * 2], [c.x, c.y + 1.1, c.z]], [[c.x - toDais.x * 8 + s.x * 3.5, c.y + 5.5, c.z - toDais.z * 8 + s.z * 3.5], [c.x + toDais.x * 2, c.y + 1.4, c.z + toDais.z * 2]], 7); }
  { const t = B.outro[3], T = readT(t, 3.2), a = onWord(t, 'IN FRONT', T) - 0.1; if (her) { nearShow('keys', 0, a); Audio.play('laid', 0.7); beat(a, () => G.ins?.hide()); } }
  await line(3); G.ins?.hide();
  if (her) her.face = null; K.anim.override = null;
}

// dev: put down whoever is standing (headless checks walk a whole memory with this)
G.walkAct = (id) => { const o = G.walk?.spots.find(x => x.id === id) || G.walk?.folk.find(x => x.id === id); if (o) walkAct({ kind: o.f ? 'folk' : 'spot', o }); };   // dev: day three's things, by id
G.renderer = renderer; G.scene = scene;
// the graphics card can drop the page (memory, a tab in the background): say so instead of freezing on a black screen
renderer.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); let d = document.getElementById('gllost'); if (!d) { d = document.body.appendChild(document.createElement('div')); d.id = 'gllost'; d.style.cssText = 'position:fixed;left:0;right:0;top:0;padding:12px 16px;background:#5a1a12;color:#f2ead6;font:14px/1.5 monospace;z-index:999;text-align:center'; } d.textContent = 'The graphics were lost (the device ran short of memory). Waiting for them to come back; if they do not, reload the page. Progress is saved.'; });
renderer.domElement.addEventListener('webglcontextrestored', () => document.getElementById('gllost')?.remove());
G.dev = { voice: Voice, crowd: () => CROWD, crowdTick, tempers: TEMPERS, fallen: () => FALLEN, kind: (f, k) => { f.kind = k; dress(f, FOES[k]); }, ally: (f, k, day) => dress(f, allyOf(k, 3, day)), wood: woodScene, bread, remembers, offer: () => offer(G.run, G.ledger), LOD, closeUp, muster, ranks: () => RANKS, folk: folkFighter, boss: bossFighter, goRoom: (i) => enterRoom(i), climb: () => stackClimb(), startRun, eleven: () => doAction('eleven'), bosses: BOSSF, recall: (id) => recall(id, null) };
G.dbg = { kill() { const K = G.kael; for (const f of G.foes) if (f.hp > 0) { f.hp = 0; f.fall(K.pos.clone().sub(f.pos).setY(0).normalize(), false, 3); putDown(f, null); } } };
// dev: a crude sparring partner plays Kael (?bot=1), for soak tests
G.bot = !!Q.get('bot');
function bot(pressed) {
  const K = G.kael, V = pickTarget(30) || G.vant, d = K.pos.distanceTo(V.pos);
  const to = V.pos.clone().sub(K.pos).setY(0).normalize();
  if (d > 1.7) K.move.set(to.x, to.z); else K.move.set(0, 0);
  G.botT = (G.botT || 0) - 1; G.botGuard = false;
  const va = V.action, vh = va?.clip.hit;
  if (va && vh && V.state === 'action' && va.t > vh[0] - 0.2 && va.t < vh[0] && Math.random() < 0.1) pressed.add(Math.random() < 0.5 ? 'guard' : 'dodge');
  if (d < 2.6 && G.botT < 0) {
    G.botT = 3 + Math.random() * 8; const r = Math.random();
    const pick = K.fury >= 100 ? 'eleven' : K.fury >= 50 && r < 0.15 ? 'g+jump' : r < 0.5 ? 'strike' : r < 0.62 ? 'kick' : r < 0.7 ? 'g+strike' : r < 0.76 ? 'g+kick' : r < 0.8 ? 'g+hook' : r < 0.88 ? 'jump' : r < 0.94 ? 'hook' : 'launch';
    if (pick.startsWith('g+')) { G.botGuard = true; pressed.add(pick.slice(2)); } else pressed.add(pick);
  }
  else if (K.air && Math.random() < 0.08) pressed.add(['strike', 'kick', 'dodge'][Math.floor(Math.random() * 3)]);
  else if (d > 4 && Math.random() < 0.02) pressed.add('hook');
}
// ------------------------------------------------------------------------------ the loop
let last = performance.now(), navHeld = false;
// phones: the picture's sharpness follows the frame time. Slow for two seconds, it steps down; quick, it steps back up.
// Long frames (a scene being built) are not counted. ?res=fixed holds it still
const RES = { base: renderer.getPixelRatio(), k: 1, sum: 0, n: 0, on: qName === 'mobile' && Q.get('res') !== 'fixed' };
function governRes(raw) {
  if (!RES.on || raw > 0.1 || document.hidden) return;
  RES.sum += raw; RES.n++; if (RES.sum < 2) return;
  const avg = RES.sum / RES.n; RES.sum = RES.n = 0;
  const k = avg > 0.026 ? Math.max(0.7, RES.k - 0.1) : avg < 0.018 ? Math.min(1, RES.k + 0.05) : RES.k;
  if (Math.abs(k - RES.k) < 1e-3) return;
  RES.k = k; renderer.setPixelRatio(RES.base * k);   /* three sizes the canvas again itself */
}
// phones: the shadows are drawn every other frame (they move half as often; nobody sees it, the phone does)
let shadowTick = 0;
if (qName === 'mobile' && renderer.shadowMap.enabled) renderer.shadowMap.autoUpdate = false;
function loop(now) {
  requestAnimationFrame(loop);
  const raw = (now - last) / 1000; governRes(raw);
  if (qName === 'mobile' && (shadowTick++ & 1) === 0) renderer.shadowMap.needsUpdate = true;
  let dt = Math.min(0.05, raw); last = now;
  if (G.stepper != null) { if (G.stepper <= 0) return; G.stepper--; }   // dev: advance frame by frame
  if (G.fixedDt) dt = G.fixedDt;
  const pressed = input.poll();
  if (pressed.size) Audio.unlock();   // a pad press may or may not count as the gesture a browser wants; a key, click or tap always does
  soundScene();
  // a memory from before: its own set and its own people
  if (G.view === 'recall') {
    G.t += dt; tick(dt);
    // Menu (or Esc) leaves the memory, as its bar says; B is the pad's dodge and pick, never a way out by accident
    if (input.mode !== ui.mode) { ui.mode = input.mode; if (ui.barArgs) ui.recallBar(...ui.barArgs); }
    if (pressed.has('pause')) G.recall.skip();
    else G.recall.input(pressed, input);
    G.recall.update(dt);
    renderer.render(G.recall.scene, G.recall.camera);
    return;
  }
  // the desk is its own room: nothing of the valley runs while he stands at it
  if (G.view === 'hub') {
    G.t += dt; tick(dt);
    { const w = G.hub.waking ? '0' : ''; if (ui.deskEl.style.opacity !== w) ui.deskEl.style.opacity = w; }   /* nothing written across his face as he wakes */
    // a press that closed a memory does not open the next thing
    if (G.t - (G.hubT || 0) < 0.6) { if (pressed.size) G.hubT = G.t; pressed.clear(); }   // and tapping on through the last line does not start the next night
    if (G.mode === 'accounts' && G.acc) {
      const A = G.acc, my = input.move.y;
      if (input.mode !== ui.mode) { ui.mode = input.mode; if (!A.typing()) A.redraw(); }
      if (!A.typing()) {
        if (Math.abs(my) > 0.5) { if (!navHeld) { navHeld = true; A.move(my > 0 ? 1 : -1); } } else navHeld = false;
        if (pressed.has('confirm')) A.take(); else if (pressed.has('back') || pressed.has('pause') || pressed.has('kick')) A.back();
      }
    }
    else if (G.mode === 'welcome' && G.wel) {
      const W = G.wel, mx = input.move.x, my = input.move.y;
      if (Math.abs(mx) > 0.5) { if (!navHeld) { navHeld = true; W.tab(W.i + (mx > 0 ? 1 : -1)); } } else if (Math.abs(my) < 0.5) navHeld = false;
      if (Math.abs(my) > 0.3) W.scroll(my * 620 * dt);
      if (input.mode !== ui.mode) { ui.mode = input.mode; W.redraw(); }
      W.sound(Audio.on, Audio.running);
      if (pressed.has('confirm') || pressed.has('back')) W.close();
    }
    else if (G.mode === 'hub' && !G.bookOpen) {
      if (input.move.lengthSq() > 0.01) G.movedT = G.t;
      G.hub.walk(input.move, dt);
      const near = G.hub.near; const gives = near?.memory && MEMORIES.find(m => m.from === near.memory);
      ui.hubPrompt(near, () => hubAct(near), (near?.memory && G.ledger.before?.includes(near.memory)) || (near?.ring && ringDone(G.ledger, near.ring)) || (near?.book && G.ledger.ring?.book) || (near?.svc === 'enter' && G.ledger.ring?.svc?.done), gives ? gives.name : near?.ring || near?.svc === 'enter' || near?.book ? '' : null);
      const inRoom = !G.hub.inLand && G.hub.clerk.root.position.x < 2.6;   // the ledger is on his desk: out on the ring Enter does not fetch him back to it
      if (inRoom !== G.hubRoom) { G.hubRoom = inRoom; if (!G.hub.inLand) ui.desk(true, !inRoom); }
      if (pressed.has('strike') && (near || G.hub.mode === 'desk')) hubAct(near || G.hub.spots[0]);
      else if (pressed.has('confirm')) { if (near?.verb) hubAct(near); else if (inRoom) openBook(); }   // Enter, Space, or the pad's A (which says 'the ledger' on the desk)
    }
    else if (G.mode === 'ring' || G.mode === 'ringchoice' || G.mode === 'ringbook') ringT.tick(pressed);
    // the pad's B is dodge and back at once: on the ledger it shuts the book, it never begins a run
    else if (G.mode === 'hub' && G.bookOpen && ui.rosterOn) {   /* the roster, opened from the ledger */
      const mx = input.move.x, my = input.move.y;
      if (Math.abs(mx) > 0.6) { if (!navHeld) { navHeld = true; Audio.play('move'); ui.rosterTab(ui.rosterI + (mx > 0 ? 1 : -1)); } } else navHeld = false;
      if (Math.abs(my) > 0.3) ui.rosterScroll(my * dt * 900);
      if (pressed.has('kick') || pressed.has('back') || pressed.has('pause')) { Audio.play('back'); G.rosterDesk = false; ui.roster(null); }
    }
    else if (G.mode === 'hub' && G.bookOpen) {
      const my = input.move.y;
      if (Math.abs(my) > 0.5) { if (!navHeld) { navHeld = true; ui.bookSel(ui.bookI + (my > 0 ? 1 : -1)); } } else navHeld = false;
      if (pressed.has('kick') || pressed.has('back') || pressed.has('pause')) closeBook();
      else if (G.t - G.bookAt > 0.7 && (pressed.has('confirm') || pressed.has('dodge'))) ui.bookPick();
    }
    if (G.mode === 'hub' && input.mode !== ui.mode) { ui.mode = input.mode; if (!G.bookOpen) { if (!G.hub.inLand) ui.desk(true); } else { const i = ui.bookI, at = G.bookAt; openBook(); G.bookAt = at; ui.bookSel(i); } }
    G.hub.update(dt);
    if (G.ins?.key) { G.ins.update(dt); G.ins.render(renderer, innerWidth / innerHeight); } else renderer.render(G.hub.scene, G.hub.camera);
    return;
  }
  input.showPause(G.mode === 'fight' && !G.paused && !!input.touch && (input.mode === 'touch' || touchy));
  if (!G.kael) return;   // the cast is still being built (dev start modes): nothing of the valley to draw yet
  if (pressed.has('pause') && (G.mode === 'fight') && !ui.rosterOn) togglePause();
  if (pressed.has('controls') && G.mode === 'fight' && !G.paused) ui.controls();
  if (G.paused && ui.rosterOn) {   /* the roster: the stick across the headings and down the page, B back to the pause */
    const mx = input.move.x, my = input.move.y;
    if (Math.abs(mx) > 0.6) { if (!navHeld) { navHeld = true; Audio.play('move'); ui.rosterTab(ui.rosterI + (mx > 0 ? 1 : -1)); } } else navHeld = false;
    if (Math.abs(my) > 0.3) ui.rosterScroll(my * dt * 900);
    if (pressed.has('back') || pressed.has('pause')) { Audio.play('back'); ui.roster(null); }
    draw(dt); return;
  }
  if (G.paused) {
    const mx = input.move.x;
    if (Math.abs(mx) > 0.5) { if (!navHeld) { navHeld = true; ui.pauseSel(ui.pauseI + (mx > 0 ? 1 : -1)); } } else navHeld = false;
    if (pressed.has('back')) togglePause(); else if (pressed.has('confirm')) ui.pausePick();
    draw(dt); return;
  }
  if (G.mode === 'intro' && pressed.has('confirm')) G.skipShot = true;
  if (ui.rec.classList.contains('show')) { G.recT = (G.recT || 0) + dt; if (G.recT > 0.8 && pressed.has('confirm')) ui.rec.querySelector('#again')?.click(); } else G.recT = 0;
  if (G.el && G.t - G.el.t0 > 0.4 && (pressed.has('confirm') || pressed.has('dodge') || pressed.has('guard'))) G.el.skip = true;
  // day three: a press moves the words on; the fire takes its own keys
  if (G.walk && G.mode === 'cine' && G.walk.reshow && G.walk.seqMode !== input.mode) { G.walk.seqMode = input.mode; G.walk.reshow(); }
  if (!G.walk && G.mode === 'cine' && (pressed.has('confirm') || pressed.has('strike') || pressed.has('dodge'))) G.tapAt = G.t;   /* and over Corin, where nobody is walking about */
  if (G.walk && G.mode === 'cine') { if (pressed.has('confirm') || pressed.has('strike') || pressed.has('dodge')) G.walk.tap = true; if (G.walk.onKey) for (const a of ['strike', 'guard']) if (pressed.has(a)) G.walk.onKey(a); }
  if (G.mode === 'choice') {
    if (input.mode !== ui.mode) { ui.mode = input.mode; if (ui.mode === 'pad' && ui.choiceI < 0) ui.choiceSel(0); }
    const mx = input.move.x;
    if (Math.abs(mx) > 0.5) { if (!navHeld) { navHeld = true; ui.choiceSel(ui.choiceI < 0 ? (G.preview && mx > 0 ? 1 : 0) : ui.choiceI + (mx > 0 ? 1 : -1)); } } else navHeld = false;   /* (the first of two days is on show already: right is the other one) */
    if ((pressed.has('confirm') || pressed.has('dodge')) && ui.choiceI >= 0) ui.choicePick(ui.choiceI);
  }
  // time: hitstop freezes the fighters, slow-motion eases out
  let ts = 1; const T = G.time;
  if (T.hitstop > 0) { T.hitstop -= dt; ts = 0.03; }
  else if (T.slow > 0) { T.slow -= dt; ts = 0.3 + 0.7 * (1 - Math.min(1, T.slow / 0.4)); }
  G.t += dt; G.hookCool -= dt * ts; G.dashCool -= dt * ts;
  tick(dt * ts);
  const K = G.kael, V = G.vant;
  const all = [K, ...G.foes, ...G.allies];
  if (G.walk) for (const o of G.walk.folk) if (o.f !== G.walk.foe && o.f.c.root.visible) all.push(o.f);
  G.drive?.();   /* somebody being walked, or flown, to where a scene wants him */
  if (G.mode === 'fight') {
    const m = G.cam.worldDir(input.move);
    K.move.set(m.x, m.y);
    if (G.bot) bot(pressed);
    K.lockFace = null;
    for (const k in G.cool) G.cool[k] -= dt * ts; G.kickT -= dt * ts;
    // guard held: three blows taken on the ram arm, walking slowly, square to the nearest man
    K.guarding = input.held('guard') && !K.air && K.gd > 0 && K.composed();
    K.hover = K.boots && input.held('jump');
    bootJets(dt);
    if (K.hovering && !G.said.has('boots')) { G.said.add('boots'); ui.caption(BOOTS_LINE, 3.4); }
    if (K.guarding) { K.move.multiplyScalar(0.35); const nt = pickTarget(5); if (nt) K.lockFace = nt.pos; }
    // walking the camp, his hands are his own: only the feet answer, and a press near somebody is a word with them
    const walking = G.enc === 'walk' && !G.walk?.foe;
    if (G.enc === 'walk') walkTick(dt * ts, pressed);   // walking, and in the fist fight with Thorne: it is what notices he stays down
    for (const a of walking ? ['jump', 'dodge'] : ['guard', 'strike', 'kick', 'jump', 'dodge', 'hook', 'eleven', 'launch', 'boot']) if (pressed.has(a)) doAction(a);
    if (G.ours && (G.ours.t += dt * ts) > 1.6) G.ours = null; kaelWatches(dt * ts, pressed); bowling(dt * ts);
    G.ring.now = G.vring.now = G.t; for (const ai of G.ais) ai.update(dt * ts); if (G.enc === 'room') knowTick();
    if (G.lastMode !== input.mode) { G.lastMode = input.mode; ui.hint(input.mode); input.showTouch(input.mode === 'touch' || (input.touch && input.mode !== 'pad' && touchy)); }
  } else if (G.room?.fly) K.hover = true;   /* off the crown of the stack: the boots carry him, and nobody is holding a button */
  else { K.hover = false; if (G.mode !== 'intro' && !K.going) K.move.set(0, 0); }
  if (G.mode === 'intro' && !G.trek && K.move.lengthSq() > 0) { K.facing = Math.PI; }
  if (G.enc !== 'walk') flungTick(dt * ts);   /* (not only in the fight: what is in the air when the last of them goes down still comes down) */
  // with nothing in front of him he stands as a man stands: in the camp, on the nights he walks, in the opening (OURS)
  K.atEase = !!G.ease || !!G.trek || (G.enc === 'walk' && !G.walk?.foe);
  // eyes: Kael on the nearest man, every man on Kael
  const near = G.mode === 'fight' ? pickTarget(9) : null;
  K.anim.look = (G.mode === 'fight' && (seesOurs(K) || watched(K) || seesMore(K))) || (near ? near.headPos() : null); lyingTick(dt * ts);
  K.c.expr?.update(dt * ts, (G.mode !== 'fight' && cueOf(K)?.face) || kaelFace(), talking(K));
  if (G.mode === 'fight') { for (const f of G.foes) if (f === G.vant || f === G.dorian) carriage(f); }
  else for (const f of [G.vant, G.dorian]) if (f?.c.root.visible) f.c.wear.uTele.value *= Math.exp(-dt * 9);   /* a scene can stop him in the middle of a wind-up: the glow of it does not stay on him */
  if (G.vant?.c.expr && G.vant.c.root.visible) G.vant.c.expr.update(dt * ts, cueOf(G.vant)?.face || foeFace(G.vant, 'cool', 'strain'), talking(G.vant));
  if (G.dorian?.c.expr && G.dorian.c.root.visible) G.dorian.c.expr.update(dt * ts, cueOf(G.dorian)?.face || foeFace(G.dorian, 'worry', 'fear'), talking(G.dorian));
  for (const f of [...G.foes, ...G.allies]) if (f.faces && f.c.expr && f.c.root.visible) f.c.expr.update(dt * ts, cueOf(f)?.face || foeFace(f, f.faces[0], f.faces[1]), talking(f));
  if (G.walk) for (const o of G.walk.folk) if (o.f.c.expr && o.f.c.root.visible && !G.foes.includes(o.f)) o.f.c.expr.update(dt * ts, cueOf(o.f)?.face || o.bizFace || o.face1 || 'mask', talking(o.f) || (!!o.mutter && G.mouth() === null));   /* the camp: each face at rest in its own way, and the one speaking moves its mouth */
  for (const f of G.foes) { const at = f.ai?.foe && f.ai.foe !== K && f.ai.foe.alive() ? f.ai.foe : K; f.anim.look = f.glance && f.glance.until > G.t && !(f.glance.from > G.t) ? f.glance.at.headPos() : G.mode === 'fight' || G.mode === 'intro' ? at.headPos() : null; }
  for (const f of G.allies) f.anim.look = G.mode === 'fight' && f.glance?.until > G.t && f.glance.from <= G.t && !f.ai?.tend ? f.glance.at.headPos() : G.mode === 'fight' && f.ai?.foe?.alive() ? f.ai.foe.headPos() : null;
  // out of a fight each of the ones who fight stands about like the rest of the House, and looks round at who is speaking, late or soon
  { const sp = G.mode !== 'fight' && heard(); for (const L of [G.foes, G.allies]) for (const f of L) { const w = f.anim.waits; if (!w) continue; w.on = G.mode !== 'fight' && f.state === 'idle' && !f.guarding; if (sp && L === G.allies && HEARD.f !== f && G.t - HEARD.t > 0.2 + w.ph * 0.9) f.anim.look = sp; } }
  if (G.walk && G.mode === 'cine') for (const o of G.walk.folk) { if (o.guard || o.f === G.walk.foe || !o.f.c.root.visible) continue; const sp = G.talkSp && G.talkSp !== o.f ? G.talkSp : K; if (o.f.pos.distanceTo(K.pos) < 4.5 || G.talkSp === o.f) o.f.anim.look = nodAt(sp, o.f); }   /* in a scene, the camp turns to whoever is talking */
  for (const [f, c] of G.cue) if (c.look && G.mode !== 'fight') f.anim.look = typeof c.look === 'function' ? c.look() : c.look;
  if (G.mode === 'fight' && G.talker?.look && talking(G.talker.f)) G.talker.f.anim.look = G.talker.look;   /* a line meant for somebody else in the room */
  bizAll();   /* the camp's business goes on round whoever is talking */
  for (const f of all) {
    if (f.blade) { f.prevTip.copy(f.blade.tip.getWorldPosition(new THREE.Vector3())); f.prevBase.copy(f.blade.base.getWorldPosition(new THREE.Vector3())); }
    // in the count only the two of them move, and only when the shot lets them
    const E = G.el;
    f.update(dt, E ? (f === K ? E.kts : f === E.D ? E.dts : 0) : ts);
    const c = f.action?.clip;
    f.trail.on = f.state === 'action' && c && c.hit && f.action.t >= (c.contact ?? c.hit[0]) - 0.012 && f.action.t < c.hit[1] + 0.09 && (c.kind || 'blade') === 'blade';
    if (G.walk?.bare) f.trail.on = false;
    { const pn = !!(f.fisted && f.state === 'action' && c?.kind === 'fist' && f.action.t >= c.hit[0] - 0.06); if (pn && !f._pun) Audio.play('kick', c.big ? 1.1 : 0.7); f._pun = pn; }   /* the sleeve of it */
    if (E && f === K) { const kc = K.anim.action?.clip; f.trail.on = !!(E.trail && kc && (kc.kind || 'blade') === 'blade' && E.phase === 'hold'); }
    if (f.trail.on && !f._swing && f.c.root.visible) Audio.play(f.action?.clip?.big ? 'swingBig' : 'swing', f === K || f === G.vant || f === G.dorian ? 0.8 : 0.35); f._swing = f.trail.on;
    // the ram vents when it fires
    if (f === K && f.anim.piston > 0.6 && !f.vented) { f.vented = true; const r = f.c.ram; const p = r.housing.localToWorld(new THREE.Vector3(0.02, 0.1, -0.02)); G.fx.steam(p, [0, 1, -0.3], f.fisted ? 4 : 16); }
    if (f.anim.piston < 0.2) f.vented = false;
  }
  // A sliver: out of reach a while, health comes back
  if (G.mods.regen && G.mode === 'fight' && K.alive() && K.state !== 'down' && G.t - (G.hurtT || 0) > 4) K.hp = Math.min(K.maxHp, K.hp + G.mods.regen * dt);
  // the hook line
  { const got = G.line.update(K, G.foes, G.world); if (got) { const how = hooked(K, got); if (G.mods.hookDmg && got.hp > 1) got.hp = Math.max(1, got.hp - G.mods.hookDmg); if (G.mods.hookOpen) K.riposte = Math.max(K.riposte || 0, G.mods.hookOpen); G.time.hitstop = 0.06; G.cam.shake(0.25); Audio.play('hooked'); ENV.pop(how === 'in' ? 'INSIDE' : 'HOOKED', got.chest(), 'gold'); } }
  // fighters do not pass through each other
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
    const A = all[i], B = all[j]; if (A.state === 'down' || B.state === 'down' || A.orbit || B.orbit || A.folk || B.folk) continue;
    const d = A.pos.clone().sub(B.pos).setY(0), l = d.length(), r = 0.72;
    if (l < r && l > 1e-4) { d.multiplyScalar((r - l) / l * 0.5); A.pos.add(d); B.pos.sub(d); A.place(); B.place(); }
  }
  if (G.el) elevenTick(dt);
  if (G.mode === 'fight') {
    for (const f of G.foes) { strike(K, f); strike(f, K); }
    for (const a of G.allies) for (const f of G.foes) { skirmish(a, f); skirmish(f, a); }
  }
  if (G.mode === 'fight') {
    if (G.enc === 'melee') meleeTick();
    else if (G.enc === 'walk') { if (G.walk?.foe) walkTick(dt * ts, pressed); }
    else if (G.enc === 'room') roomTick(dt * ts);
    else { if (V.state === 'down' && V.hp > 0 && V.t > 1.3) V.getUp(); if (G.enc === 'duel' && !G.el && V.hp > 0) think(TEXT.voiceAt.map(v => v[1]), V.hp / V.maxHp, { gap: 1.8 }); }
  }
  // watchers: they breathe and watch
  for (const w of G.watchers) { const p = w.c.root.position, e = camera.matrixWorld.elements;   /* in the trees, and only drawn when they can be seen: a skinned body is never culled by itself */
    const N = G.world.arena; if (N && Math.hypot((p.x - N.x) / ((N.rx || N.r) + 0.6), (p.z - N.z) / ((N.rz || N.r) + 0.6)) < 1) { w.c.root.visible = false; continue; }   /* nobody stands about in the middle of a fight */
    w.c.root.visible = !G.world.inside && (p.x - camera.position.x) * -e[8] + (p.z - camera.position.z) * -e[10] > -2 && Math.hypot(p.x - camera.position.x, p.z - camera.position.z) < 70;
    const hp = K.pos; if (Math.hypot(hp.x - w.c.root.position.x, hp.z - w.c.root.position.z) > 40) continue; if (w.c.expr) { w.c.expr.update(dt, 'curious'); w.an.look = (w.eye || (w.eye = new THREE.Vector3())).set(hp.x, hp.y + 1.55, hp.z); } w.an.update(dt); { const dy = Math.atan2(hp.x - w.c.root.position.x, hp.z - w.c.root.position.z) - w.c.root.rotation.y; w.c.root.rotation.y += Math.atan2(Math.sin(dy), Math.cos(dy)) * Math.min(1, dt * 0.8); } }
  pumpVoice();
  G.fx.update(dt * ts);
  // the camera holds Kael and whoever he is fighting
  let other = null;
  if (G.mode === 'fight') { const t = pickTarget(12); other = t ? (t.lift ? t.pos.clone().setY(t.pos.y + t.lift * 0.75) : t.pos) : null; }   /* a man in the air is framed where he is */
  if (G.more && (G.mode !== 'fight' || G.room !== G.more.room || G.more.t > 7)) moreOver();
  G.cam.update(dt, K.lift ? K.pos.clone().setY(K.pos.y + K.lift * 0.75) : K.pos, other);
  { const on = G.cam.shot ? 1 : 0, k = G.key; k.intensity += (on * 1.5 - k.intensity) * Math.min(1, dt * 4);
    if (on) { const f = G.cam.focus, c = camera.position, side = new THREE.Vector3(c.z - f.z, 0, f.x - c.x).normalize(); k.position.copy(c).addScaledVector(side, 1.5).add(new THREE.Vector3(0, 2.5, 0)); k.target.position.copy(f); } }
  G.world.focus(camera.position, other ? K.pos.clone().lerp(other, 0.3) : K.pos);
  G.world.update(G.t, dt); if (!G.world.inside) { treadAll(dt); treadTick(dt); } FALLEN?.see(camera.position); if (RANKS?.on) RANKS.heed(heard(), G.t); RANKS?.tick(G.t); crowdTick(dt);
  if (COURT && G.world.inside === 'keep') { const K = G.kael; for (const q of COURT) { q.an.look = K.pos.clone().setY(K.pos.y + 1.5); q.c.expr?.update(dt, q.face || q.c.def.rest || 'mask', false); q.an.update(dt); } }
  G.world.airy(G.mode !== 'fight');
  if (G.mode === 'fight' && input.mode !== ui.mode) ui.hint(input.mode);
  if (!G.el) { const w = K.c.wear, want = G.mode === 'cine' || G.mode === 'intro' ? 0 : K.fury >= 100 ? (K.fisted ? 0.12 : 0.36) + Math.sin(G.t * 6) * (K.fisted ? 0.05 : 0.16) : K.fury >= 50 && !K.fisted ? 0.14 + Math.sin(G.t * 4) * 0.06 : 0; w.uTele.value += (want - w.uTele.value) * Math.min(1, dt * 8); }
  // the picture tightens in the big moments: the count, a full reserve, slow motion, a man nearly down
  { const want = G.el ? 1 : Math.max(G.time.slow > 0 ? 0.7 : 0, G.mode === 'fight' && K.fury >= 100 ? 0.3 : 0, G.mode === 'fight' && K.hp < K.maxHp * 0.3 ? 0.6 : 0);
    G.tense = (G.tense || 0) + (want - (G.tense || 0)) * Math.min(1, dt * (want > (G.tense || 0) ? 9 : 2.5)); ui.tension(G.tense, G.t); }
  if (G.mode === 'fight') {
    if (G.enc === 'duel') ui.bars(K, V);
    else if (G.room?.kind === 'pairing') ui.bars(K, G.dorian);
    else if (G.enc === 'walk') { if (G.walk?.foe) ui.bars(K, G.walk.foe); }
    else {
      const t = near || G.foes.find(f => f.hp > 0) || G.foes[0];
      if (G.enc === 'melee') { ui.bars(K, { hp: t ? t.hp : 0, maxHp: t ? t.maxHp : 1, poise: Math.min(10, G.felled), maxPoise: 10 }); ui.R.querySelector('.nm').textContent = `Cadets · ${G.felled}`; }
      else { const R = G.room, total = roomTotal(R), left = Math.max(0, total - (G.run.felled - R.felled0)); ui.bars(K, { hp: t ? Math.max(0, t.hp) : 0, maxHp: t ? t.maxHp : 1, poise: R.kind === 'boss' && t ? t.poise : left, maxPoise: R.kind === 'boss' && t ? t.maxPoise : total }); ui.R.querySelector('.nm').textContent = t && (t.hp > 0 || G.room?.kind === 'boss') ? t.kindName : 'Cadets'; }
    }
  }
  if (!G.blind) draw(dt);
}
function togglePause() {
  G.paused = !G.paused; ui.pauseI = 0; Audio.play(G.paused ? 'page' : 'back'); input.showTouch(!G.paused && !!input.touch && (input.mode === 'touch' || touchy));   /* the fight's buttons lay over the sheet and took its taps */
  const run = G.run, room = G.room, toHub = () => { G.mode = 'cine'; ui.hud(false); input.showTouch(false); ui.setVeil(true); setTimeout(enterHub, 650); };
  const toDesk = () => { G.paused = false; ui.pause(false); if (run) { vq.length = 0; vBusy = 0; campDone(); run.secs = G.t - run.started; if (G.ledger.cont) { G.ledger.cont.secs = run.secs; saveLedger(G.ledger); } } toHub(); };   /* in a run: kept, to be taken up again at the start of this day */
  ui.pause(G.paused, {
    quality: qName, resume: () => togglePause(), desk: toDesk, leave: run ? 'Save and leave<i>· this day starts again</i>' : 'Back to the desk',
    giveUp: run ? () => { G.paused = false; ui.pause(false); endRun('shut'); } : null,
    title: run ? `${room.dayName || (room.night ? 'Night' : 'Day') + ' ' + dayWord(room.day)} · ${ARENAS[room.arena].name}` : G.enc === 'melee' ? 'The Ford · melee' : 'The Ford',
    about: run ? (room.set ? BOSSES[room.set].how || 'Hold the valley.' : G.enc === 'duel' ? 'Take the crossing from House Teal.' : G.walk ? walkObj() : 'House Teal holds this ground today. Put them all down.') : G.enc === 'melee' ? 'Teal cadets, one after another, for as long as you like. Not part of any record.' : 'Take the crossing from House Teal. Not for the record.',
    carried: run ? run.mem.map(id => memory(id)) : [],
    quality2: () => { store.set('gar.quality', qName === 'high' ? 'mobile' : 'high'); location.reload(); },
    sound: Audio.on, sound2: () => { Audio.toggle(); const i = ui.pauseI; G.paused = false; togglePause(); ui.pauseSel(i); },
    flashes: G.flashes, flashes2: () => { G.flashes = !G.flashes; store.set('gar.flash', G.flashes ? '1' : '0'); const i = ui.pauseI; G.paused = false; togglePause(); ui.pauseSel(i); },
    restart: run || room ? null : () => { togglePause(); resetFight(true); if (G.enc === 'melee') startFight(); else runIntro(); },
    roster: () => { Audio.play('page'); ui.roster(rosterOf(G.ledger), () => { Audio.play('back'); ui.roster(null); }); },
  });
  if (!G.paused) ui.roster(null);
}
document.addEventListener('visibilitychange', () => { const c = Audio.ctx; if (!c) return; (document.hidden ? c.suspend() : c.resume()).catch(() => {}); });
for (const ev of ['keydown', 'pointerdown', 'pointerup', 'touchstart', 'touchend', 'click']) addEventListener(ev, () => { Audio.unlock(); Voice.warm(); }, { passive: true });
addEventListener('keydown', (e) => { if (e.code === 'KeyM' && !e.repeat && e.target?.tagName !== 'INPUT') { const on = Audio.toggle(); ui.pop(on ? 'SOUND ON' : 'SOUND OFF', innerWidth / 2, innerHeight * 0.22, 'dim'); } });
ui.sfx = (n) => Audio.play(n);
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); G.hub?.resize(); G.recall?.resize(); });
ui.onLeave = () => { if (G.view === 'recall') G.recall?.skip(); };
renderer.domElement.addEventListener('pointerdown', () => { if (G.view === 'recall') G.recall?.tap(); if (G.mode === 'intro') G.skipShot = true; if (G.el && G.t - G.el.t0 > 0.5) G.el.skip = true; });
boot().catch(e => { console.error(e); ui.progress(1, 'FAILED: ' + e.message); });
