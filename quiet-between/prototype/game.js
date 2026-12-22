// The Quiet Between — Chapter One "A Loud Knock" — playable prototype.
// Third-person action slice: board the hijacked hauler Patient Ox, fight through it,
// use the engines as a weapon, and reach Derya Karaca on the bridge.
// Canon: quiet-between/LORE-BIBLE.md. Tender's first name is never used.
import * as THREE from './vendor/three.module.min.js';

// ---------------------------------------------------------------- basics
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const rnd = (a, b) => a + Math.random() * (b - a);
const angDiff = (a, b) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
const COARSE = matchMedia('(pointer: coarse)').matches;
if (COARSE) document.documentElement.classList.add('coarse');
if (COARSE) $('ctl').textContent = 'Left thumb moves · SPRINT toggles (run at low cover to vault) · drag right side to look · hold STRIKE for heavy · DODGE while moving rolls · II pauses';
const QS = new URLSearchParams(location.search);
// Crash guard. Phones (iPhone above all) kill a page that runs out of graphics memory and reload it. A flag is set as
// each page starts and cleared once it has run 20 s; if a page starts and finds the flag still set, the last one died,
// so this one comes up in safe mode: low graphics, no anime model. ?safe forces it.
const QB_SAFE = (() => { let s = QS.has('safe'); try { if (sessionStorage.getItem('qb-boot') === '1') s = true; sessionStorage.setItem('qb-boot', '1'); } catch (e) { } return s; })();
setTimeout(() => { try { sessionStorage.removeItem('qb-boot'); } catch (e) { } }, 20000);
// leaving on purpose (a chapter pick, a reload, travel) isn't a crash: a page the phone kills never gets pagehide
addEventListener('pagehide', () => { if (!QB_FORCE_SAFE) try { sessionStorage.removeItem('qb-boot'); } catch (e) { } });
let QB_FORCE_SAFE = false;
// iOS throws away pages it isn't showing. That isn't a crash either: the flag comes down while the game is out of sight.
addEventListener('visibilitychange', () => { try { if (document.hidden) { if (!QB_FORCE_SAFE) sessionStorage.removeItem('qb-boot'); } else if (performance.now() < 20000) sessionStorage.setItem('qb-boot', '1'); } catch (e) { } });
// Any script error shows on screen instead of a silent freeze, with a way back in safe mode.
{ let shown = 0; const report = (msg) => { if (shown++ > 2) return; let b = $('qbErr'); if (!b) { b = document.createElement('div'); b.id = 'qbErr'; b.setAttribute('role', 'alert');
    b.innerHTML = '<b>Something broke.</b><p></p><button type="button">Reload in safe mode</button>'; document.body.appendChild(b);
    b.querySelector('button').onclick = () => { QB_FORCE_SAFE = true; try { sessionStorage.setItem('qb-boot', '1'); } catch (e) { } location.reload(); }; }
    b.querySelector('p').textContent = String(msg).slice(0, 300); };
  addEventListener('error', e => report(e.message || 'error'));
  addEventListener('unhandledrejection', e => report((e.reason && (e.reason.message || e.reason)) || 'error'));
  if (QB_SAFE) addEventListener('load', () => setTimeout(() => { const n = document.createElement('div'); n.id = 'qbSafe'; n.textContent = 'Safe mode: low graphics, so the last crash doesn’t repeat. Settings can raise it.'; document.body.appendChild(n); setTimeout(() => n.remove(), 7000); }, 500)); }

// ---------------------------------------------------------------- missions (chosen by #hash: #ox, #midwatch, #harbor)
const MISSIONS = {
  coldopen: { kicker: 'Harbor · fifty days from now', sub: 'Cold open', blurb: 'Convict grey, a filter at half, and a data core forty metres from the skiff. This is where she ends up.', go: 'Begin', label: 'Cold open · Fifty days from now' },
  ff2: { kicker: 'Harbor · day sixty-three', sub: 'Flash forward', blurb: 'Thirteen days into the Drop. The air wants her suit, the acid wants anyone, and the other crews want whatever is on her back.', go: 'Drop', label: 'Flash forward · Day 63' },
  ox: { kicker: 'Waking Year 318 · Day 0', sub: 'Chapter One · A Loud Knock', blurb: 'A hijacked ore hauler is burning for Meridian. The Cordon\'s most famous Commander is going aboard.', go: 'Board the Ox', label: 'Chapter One · A Loud Knock' },
  berth: { kicker: 'Waking Year 318 · Day 1', sub: 'Chapter Two · The Roll', blurb: 'Quill is read onto the Roll in the morning. In the evening the Council throws a reception, and its favourite soldier is the centrepiece.', go: 'Go to the reception', label: 'Chapter Two · The Roll' },
  medals: { kicker: 'Waking Year 318 · Day 19', sub: 'Interlude · Medals', blurb: 'Twenty-two days to Midwatch. The Council wants a photograph of its favourite soldier beside her own statue. Somebody else wants a sealed Structure case, and they came down Spoke Seven to get it.', go: 'Go to the Gardens', label: 'Interlude · Medals' },
  midwatch: { kicker: 'Waking Year 318 · Day 41', sub: 'Chapter Three · Midwatch', blurb: 'One silent hour a year, for someone who will never know you kept it. The Council has sent her to light Lowmarket\'s first lantern.', go: 'Light the lantern', label: 'Chapter Three · Midwatch' },
  struck: { kicker: 'Waking Year 318 · Day 50', sub: 'Chapter Four · Struck', blurb: 'The inquiry has its answer and the Roll has one name fewer. Then a four-minute lift ride to the Spine, in chains, with three men who lost people at Lowmarket.', go: 'Go down to the Vaults', label: 'Chapter Four · Struck' },
  orbit: { kicker: 'The Drop · In orbit', sub: 'The helm', blurb: 'Fly the Second Opinion: line up a drop window through the Litter, cut a dead satellite free on an EVA, or dock at Meridian\'s Spine to sell in person.', go: 'Take the helm', label: 'The Drop · Fly the tug' },
  depot: { kicker: 'The Drop · Beyond the hull', sub: 'The League depot', blurb: 'An Outworks depot bolted to a rock past the Litter: Karaca\'s people, League prices, and long memories.', go: 'Dock', label: 'The Drop · The Outworks depot' },
  tug: { kicker: 'The Drop · In orbit', sub: 'The Second Opinion', blurb: 'A convict salvage tug over the poisoned planet. Talk to the crew, spend your hours on gear, and pick the next drop.', go: 'Come aboard', label: 'The Second Opinion · Home' },
  terra: { kicker: 'The Drop · Harbor', sub: 'Salvage · Terraforming Station Six', blurb: 'Abandoned two hundred years ago, still standing, still guarded by its own machines. Derya Karaca\'s crew is dropping on it too.', go: 'Drop', label: 'The Exile · Station Six' },
  outpost: { kicker: 'The Drop · Harbor', sub: 'Salvage · Survey Station Fourteen', blurb: 'A Structure survey outpost on the coast shelf. It is not on any chart. Officially, nobody has built anything on Harbor in two hundred years.', go: 'Drop', label: 'The Exile · Not on the Chart' },
  escape: { kicker: 'The Drop · Harbor', sub: 'The Exile · Reported Killed', blurb: 'A storm wall is crossing the coast. The concession will believe anything it reads about a storm.', go: 'Drop', label: 'The Exile · Reported Killed' },
  daily: { kicker: 'The Drop · Today', sub: 'Daily contract', blurb: 'One contract, the same for everyone, all day. Your best time and best haul on it are kept on this device.', go: 'Drop', label: 'The Drop · Daily contract' },
  run: { kicker: 'The Drop · Contract work', sub: 'Contract', blurb: 'A concession contract on a site nobody has picked clean yet. Every one is different. The more you close, the harder and better paid they get.', go: 'Drop', label: 'The Drop · Contract (new every time)' },
  landing: { kicker: 'The Drop · Forbidden', sub: 'The Landing', blurb: 'The drowned first colony. Forbidden even to the Drop. Miriam Achterberg has been trying to get back into its archive for nine years.', go: 'Drop', label: 'The Exile · The Landing' },
  spine: { kicker: 'Meridian · The axis', sub: 'The Spine', blurb: 'Up Spoke Seven to the zero-g axis: the Cordon\'s docks, the foundries, and the lightline close enough to warm your face.', go: 'Ride up', label: 'Meridian · The Spine' },
  hull: { kicker: 'Meridian · The hull', sub: 'The Port Gallery', blurb: 'Ports in the floor, space wheeling past under your feet every two minutes. Harbor comes round. So does the Litter.', go: 'Walk in', label: 'Meridian · The Port Gallery' },
  vaults: { kicker: 'Meridian · The forward cap', sub: 'Structure and the Vaults', blurb: 'The drawing offices of the old Constancy section, the records, and the preservation halls where the Roll is kept.', go: 'Walk in', label: 'Meridian · Structure and the Vaults' },
  lowmarket: { kicker: 'Waking Year 318 · Before Midwatch', sub: 'Lowmarket by day', blurb: 'The market district by the Number Four air plant, forty thousand people over Section Eight. Stalls open, the fans turning, Sami with a joke, and a yard floor that hums when the haulers go over.', go: 'Walk in', label: 'Meridian · Lowmarket by day' },
  meridian: { kicker: 'Waking Year 318 · Before Midwatch', sub: 'Meridian · The Floor', blurb: 'Six hundred thousand people on the inside of a drum twenty kilometres long that turns once every two minutes. A day off, if the Cordon\'s favourite soldier is allowed one. Walk the Floor.', go: 'Walk', label: 'Meridian · The Floor' },
  outworks: { kicker: 'The Drop · Harbor', sub: 'The Outworks', blurb: 'An Outwork League salvage camp on a dead shore: Karaca\'s people, rigs and grounded ships, picking what the Council forgot. No vote, no concession, and no love for anyone on a Lindqvist chain.', go: 'Drop', label: 'The Drop · The Outworks' },
  harbor: { kicker: 'The Drop · Harbor', sub: 'Salvage · The Coast Lander', blurb: 'Life sentence, convict salvage crew. First job on the poisoned planet: a crashed lander on a dead coast, before the filters run out and before a rival crew gets there.', go: 'Drop', label: 'The Exile · First Salvage' },
};
// a new player starts with the cold open (Harbor, fifty days on), then the Ox; anyone who's seen it starts at the Ox
const MISSION = MISSIONS[location.hash.slice(1)] ? location.hash.slice(1) : (() => { try { const s = JSON.parse(localStorage.getItem('qb-save') || '{}'); return MISSIONS[s.at] ? s.at : s.coldOpen ? 'ox' : 'coldopen'; } catch (e) { return 'ox'; } })(); // Continue goes to the last place she reached
const HL = MISSION === 'harbor', TF = MISSION === 'terra', OP = MISSION === 'outpost', ES = MISSION === 'escape', FF = MISSION === 'coldopen' || MISSION === 'ff2', TG = MISSION === 'tug', LD = MISSION === 'landing', BH = MISSION === 'berth', DY = MISSION === 'daily', RN = MISSION === 'run' || DY || MISSION === 'outworks', OW = MISSION === 'outworks';
const LM = MISSION === 'lowmarket', SP = MISSION === 'spine', HU = MISSION === 'hull', VA = MISSION === 'vaults', MED = MISSION === 'medals', OR = MISSION === 'orbit', DP = MISSION === 'depot', MF = MISSION === 'meridian' || MED, OX = MISSION === 'ox', MW = MISSION === 'midwatch', HB = HL || TF || LD || RN || OP || ES || FF, ST = MISSION === 'struck', MD = MISSIONS[MISSION];
// The spin, felt. On the Floor (and Lowmarket, Medals, Midwatch) anything moving feels the drum turning: a = -2w x v, with
// the axis along z and spinward toward +x. Move spinward and you get heavier; move antispinward and the drum lets go of
// you a little. Real Meridian (once every 116 s) is subtle at fighting speeds, so thrown bodies get it three times over.
const SPINC = (MF || LM || MW) ? 2 * (Math.PI * 2 / 116) * 3 : 0;
const DOCKED = MISSION === 'spine' && (() => { try { return sessionStorage.getItem('qb-arrive') === 'dock'; } catch (e) { return false; } })(); // a convict tug at the Spine docks
addEventListener('hashchange', () => location.reload());
const SAVE = { hours: 0, filters: 0, plate: 0, spare: 0, drops: {}, loyal: {}, asked: {} };
try { Object.assign(SAVE, JSON.parse(localStorage.getItem('qb-save') || '{}')); } catch (e) { }
SAVE.loyal = SAVE.loyal || {}; SAVE.asked = SAVE.asked || {};
const loyal = n => SAVE.loyal[n] || 0;
function saveGame() { try { localStorage.setItem('qb-save', JSON.stringify(SAVE)); } catch (e) { } }

const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !COARSE, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, COARSE ? 1.6 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.4;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x020306);
scene.fog = new THREE.Fog(0x05070a, 18, 46);
const camera = new THREE.PerspectiveCamera(62, 1, 0.08, 4000);
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < h ? 74 : 62; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
// turning a phone: iOS can report the old size with the resize event and settle a moment later, so look again until it has
let rzW = innerWidth, rzH = innerHeight; addEventListener('resize', () => { rzW = innerWidth; rzH = innerHeight; });
const resizeCheck = () => { if (innerWidth !== rzW || innerHeight !== rzH) dispatchEvent(new Event('resize')); };
addEventListener('orientationchange', () => { for (const ms of [60, 200, 450, 900]) setTimeout(resizeCheck, ms); });
if (window.visualViewport) visualViewport.addEventListener('resize', resizeCheck);

const hemi = new THREE.HemisphereLight(0xb8c6da, 0x3a2c20, 1.9); scene.add(hemi);
const keyLight = new THREE.DirectionalLight(0xffe2c0, 1.1); keyLight.position.set(4, 9, 3); scene.add(keyLight);
const playerLight = new THREE.PointLight(0xffd3a0, 6, 8, 1.6); scene.add(playerLight);
const alarmLight = new THREE.PointLight(0xff3020, 0, 16, 1.4); scene.add(alarmLight);

// ---------------------------------------------------------------- the Exile: the story spine of Act Two
// Lore Bible, II. The Exile (Ch. 5-13): the tug and Harbor's surface. Working stiff, bad at it. Noor hates her. Every
// site contested; Derya her rival on every job. Early sites: a crashed lander and a terraforming station. Miriam
// teaches the buried history. Anand's hidden survey arrives in a supply crate. The Landing expedition: Miriam dies,
// the Charter. Then a fortune, the tug, Yusuf's ships, and she is reported killed in a storm (not built yet).
// The story drops unlock in this order. Contracts stay open the whole time as side work: hours, gear, crew trust.
// Names here are working titles; the Bible doesn't number the Exile's chapters, so neither does the game.
const EXILE = [
  { k: 'harbor', name: 'First Salvage', board: 'COAST LANDER' },
  { k: 'terra', name: 'Station Six', board: 'STATION SIX' },
  { k: 'outpost', name: 'Not on the Chart', board: 'STATION 14' },
  { k: 'crate', name: 'Anand\'s Crate', tug: true },
  { k: 'landing', name: 'The Landing', board: 'THE LANDING' },
  { k: 'escape', name: 'Reported Killed', board: 'THE STORM' },
];
const exileDone = k => k === 'crate' ? !!SAVE.crateRead : !!(SAVE.drops || {})[k];
const exileNext = () => EXILE.find(c => !c.planned && !exileDone(c.k)) || null;
const exileOpen = k => { const i = EXILE.findIndex(c => c.k === k); return i <= 0 || EXILE.slice(0, i).every(c => c.planned || exileDone(c.k)); };
const exilePrev = k => { const i = EXILE.findIndex(c => c.k === k); return i > 0 ? EXILE[i - 1] : null; };
// a beat aboard the tug after each story drop: the "story beats between drops" of the Bible's game loop
const EXILE_BEATS = {
  harbor: () => [L('NOOR', 'You sealed the door on my cousin\'s street. Don\'t talk to me on the band unless the band is on fire.'),
    'Noor Lampkeeper, nineteen, Sealer\'s niece. She has every right. I\'d hate me too. I mostly do.',
    L('SEALER', 'Station Six is on the board. Derya Karaca\'s crew has it marked too. Captain Sealer suggests winning.')],
  terra: () => [L('MIRIAM', 'Station Six didn\'t fail. Somebody voted it off. Now ask yourself why there\'s a salvage concession on a planet they\'ve given up on.'),
    L('TENDER', 'Because what\'s down here is worth more than what\'s up there.'), L('MIRIAM', 'Good. Keep asking. Quietly.'),
    L('SEALER', 'And there\'s a site on the scope that isn\'t on any chart. Captain Sealer has never heard of it.')],
  landing: () => [L('DERYA~', 'Commander. My uncle heard what you brought up from the Landing. Everyone on the band heard. So did the concession.'),
    L('DERYA~', 'Yusuf Karaca will take the Second Opinion off-world. Ships above the cloud, the night a storm wall crosses the coast. His price comes later. It always does.'),
    L('SEALER', 'Captain Sealer would like it on record that he is being mutinied against.'), L('SEALER', '...Gently. And that he agrees. Take her, Tender. I\'ve been looking for someone to blame for twenty years.'),
    'There\'s a storm wall on the weather board, three days out. The concession will believe anything it reads about a storm.'],
  outpost: () => [L('SEALER', 'The supply run came up while you were down. There\'s a crate in the bay with your name on it.'),
    L('SEALER', 'Nobody sends convicts crates. Captain Sealer is suspicious on your behalf.'), 'My name, stencilled. Somebody up there remembers where I am.'],
};
function exileBeat() {
  const done = EXILE.filter(c => !c.planned && exileDone(c.k)).map(c => c.k), last = done[done.length - 1];
  SAVE.exileBeats = SAVE.exileBeats || {}; if (!last || SAVE.exileBeats[last] || !EXILE_BEATS[last]) return false;
  SAVE.exileBeats[last] = 1; saveGame(); say(...EXILE_BEATS[last]()); return true;
}
function exileObjective() { const n = exileNext(); return n ? (n.tug ? `The Exile · ${n.name} · in the bay` : `The Exile · next drop: ${n.name} · contracts at the terminal`) : 'The Second Opinion · in orbit over Harbor'; }
// ---------------------------------------------------------------- Tender's skills: learned from the story, not ground out
// Each comes from something she lived through, and unlocks when that part of the story is done (a card and a line from
// her the first time). They're listed in the pause menu's move list. No points, no grinding.
const SKILLS = [
  { k: 'count', name: 'Check the line', got: () => !!(SAVE.drops || {}).midwatch || !!SAVE.mwDone || !!(SAVE.countLog || []).some(c => /Midwatch/.test(c.m)), how: 'After a fight, her father\'s check (hands, clip, breath) steadies her: a little health back for each one she put down.',
    line: 'Sixty-one on the far side of a door. Since then, when a fight ends, I check my line like he did. It holds me together. Mostly.' },
  { k: 'rigger', name: 'Rigger\'s back', got: () => !!(SAVE.drops || {}).harbor, how: 'Carries 20 kg more on a drop.', line: 'Seam side. Bend the knees. Noor will never know she taught me anything.' },
  { k: 'air', name: 'Reading the air', got: () => !!(SAVE.drops || {}).terra, how: 'Filters last longer outside; a spare fills a third further.', line: 'Station Six taught me what the air on this planet wants. Mostly it wants my filter.' },
  { k: 'shield', name: 'Shield-breaker', got: () => !!(SAVE.drops || {}).outpost, how: 'Blows that hit a warden\'s shield still land at half strength.', line: 'Wardens hold a line. Lines are just walls that think. I know what to do with walls.' },
  { k: 'eye', name: 'An archivist\'s eye', got: () => (SAVE.lessons || 0) >= 3, how: 'Relics and data cores glint from across a site.', line: 'Miriam says the record is everywhere if you know how to look. I\'m starting to.' },
  { k: 'nothing', name: 'Nothing left to lose', got: () => !!SAVE.landing, how: 'Below 30% health, she hits a quarter harder.', line: 'They took the last person on this planet who believed me. Come on, then.' },
  { k: 'ghost', name: 'A dead woman\'s luck', got: () => !!SAVE.reportedKilled, how: 'Her dodge leaves her untouchable for longer.', line: 'I\'m officially dead. It\'s very freeing. Things keep missing me.' },
];
const skillHas = k => { const s = SKILLS.find(x => x.k === k); return !!(s && s.got()); };
// the first time a skill is there: a card and her line
setTimeout(() => { const fresh = SKILLS.filter(s => s.got() && !(SAVE.skillsSeen || {})[s.k]); // (deferred: this file loads before the game's timers exist)
  if (fresh.length) after(() => { for (const s of fresh) { SAVE.skillsSeen = { ...(SAVE.skillsSeen || {}), [s.k]: 1 }; hint(`Tender learned: ${s.name} · ${s.how}`, 6); say(s.line); } saveGame(); }, 9000); }, 0);
// Check the line: when an encounter clears, a little health back for each one she put down
function skillAfterFight(killed) { if (skillHas('count') && killed > 0 && player.hp > 0) { player.hp = Math.min(100, player.hp + Math.min(24, killed * 4)); } }
// ---------------------------------------------------------------- toon: the whole game in cel shading
// Every lit surface shades in bands instead of a smooth falloff (a patch to Three's physical lighting, so every
// material in the game turns toon without being swapped, and anything that animates a material keeps working).
// Characters add a rim light; the post pass draws ink outlines from depth. Settings: Graphics → Toon (on by default).
const TOON = { on: (() => { try { return localStorage.getItem('qb-toon') !== '0'; } catch (e) { return true; } })() };
if (TOON.on) {
  const C = THREE.ShaderChunk, find = 'float dotNL = saturate( dot( geometryNormal, directLight.direction ) );';
  const band = `float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	dotNL = .12 * smoothstep( .0, .03, dotNL ) + .48 * smoothstep( .3, .33, dotNL ) + .4 * smoothstep( .66, .7, dotNL ); // three tones, crisp`;
  if (C.lights_physical_pars_fragment.includes(find)) C.lights_physical_pars_fragment = C.lights_physical_pars_fragment.replace(find, band);
}
// a rim of light round a character's edge, the anime "pop" against the world
const RIM = { color: new THREE.Color(1, .93, .85), str: { value: TOON.on ? .8 : 0 } };
function rimLight(m) { if (!TOON.on || !m || m.userData.rim) return m; m.userData.rim = true;
  const prev = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { prev && prev.call(m, sh, r); sh.uniforms.rimStr = RIM.str; sh.uniforms.rimCol = { value: RIM.color };
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float rimStr; uniform vec3 rimCol;')
      .replace('#include <opaque_fragment>', 'float rimF = pow( 1. - saturate( dot( normalize( normal ), normalize( vViewPosition ) ) ), 3. );\n\toutgoingLight += rimCol * smoothstep( .35, .6, rimF ) * rimStr;\n\t#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'rim'; m.needsUpdate = true; return m; }
// ---------------------------------------------------------------- graphics quality, shadows, the post chain
// high: HDR post chain with MSAA and two-pass bloom, key-light shadows, two fixture lights.
// med (the phone default): post chain with one bloom pass, no shadows, one fixture light. low: straight to screen.
let GFXQ = COARSE ? 'med' : 'high';
try { const s = JSON.parse(localStorage.getItem('qb-settings') || '{}'); if (s.gfx) GFXQ = s.gfx; } catch (e) { }
{ const m = /[?&]gfx=(low|med|high)/.exec(location.search); if (m) GFXQ = m[1]; }
if (QB_SAFE) GFXQ = 'low';
renderer.shadowMap.enabled = GFXQ === 'high'; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
keyLight.castShadow = true; keyLight.shadow.mapSize.set(2048, 2048); keyLight.shadow.bias = -.0005; keyLight.shadow.normalBias = .04;
{ const sc = keyLight.shadow.camera; sc.left = -15; sc.right = 15; sc.top = 15; sc.bottom = -15; sc.near = 1; sc.far = 60; }
scene.add(keyLight.target);
const KEY_OFF = new THREE.Vector3(4, 9, 3).normalize().multiplyScalar(26);
// the key light rides along with Tender so its shadow box always covers the fight
function keyFollow() { keyLight.position.set(player.x + KEY_OFF.x, KEY_OFF.y, player.z + KEY_OFF.z); keyLight.target.position.set(player.x, 0, player.z); keyLight.target.updateMatrixWorld(); }
// everything that should throw a shadow: characters, crates, props. Level shells don't (the ceiling would black out the room).
function caster(o) { o.traverse(m => { if (m.isMesh && m.material && !m.material.transparent && (m.material.isMeshStandardMaterial)) { m.castShadow = true; m.receiveShadow = true; } }); return o; }
function shadowPass() { // floors and walls receive, small props cast; run once the level is built and again when the mission adds things
  scene.traverse(m => { if (!m.isMesh || !m.material || !m.material.isMeshStandardMaterial) return; m.receiveShadow = true;
    if (m.castShadow) return; let lv = false; for (let p = m.parent; p; p = p.parent) if (p === level) { lv = true; break; }
    if (lv) return; if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); const r = m.geometry.boundingSphere.radius * Math.max(m.scale.x, m.scale.y, m.scale.z);
    if (r < 14) m.castShadow = true; });
}
function setShadows(on) { renderer.shadowMap.enabled = on; scene.traverse(m => { if (m.material) (Array.isArray(m.material) ? m.material : [m.material]).forEach(x => x.needsUpdate = true); }); if (on) shadowSweep = 0; }

// ---- a phone's texture budget. The game paints its textures on canvases up to 2048 wide; on a phone each is redrawn no wider
// than 512 (256 in safe mode) before it reaches the graphics chip. A texture that already got there has to be thrown away
// first: its storage keeps the size it was made at, and a smaller picture sent to it only fills a corner. ?fulltex keeps full size.
const TEXB = { on: (COARSE || QB_SAFE) && !QS.has('fulltex'), max: QB_SAFE ? 256 : 512, done: new WeakSet(), first: true };
function texBudget(root) {
  if (!TEXB.on || !root) return; const big = new Map(); // by picture: textures cloned from one another share it, and all of them have to let go of it together
  const see = t => { if (!t || !t.isTexture || TEXB.done.has(t)) return; const c = t.image; if (!c) return; TEXB.done.add(t); if (!(c instanceof HTMLCanvasElement) || Math.max(c.width, c.height) <= TEXB.max) return; const l = big.get(t.source); if (l) l.push(t); else big.set(t.source, [t]); };
  root.traverse(o => { if (o.material) for (const m of [].concat(o.material)) if (m) { for (const k in m) if (m[k] && m[k].isTexture) see(m[k]); if (m.uniforms) for (const k in m.uniforms) see(m.uniforms[k].value); } });
  for (const [src, list] of big) { const c = src.data; let w = c.width, h = c.height; while (Math.max(w, h) > TEXB.max) { w >>= 1; h >>= 1; } w = Math.max(1, w); h = Math.max(1, h);
    const s = document.createElement('canvas'); s.width = w; s.height = h; const g = s.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, w, h); g.scale(w / c.width, h / c.height); // scaled for whoever paints on it later
    for (const t of list) t.dispose(); src.data = s; for (const t of list) t.needsUpdate = true; }
}

const POST = { on: GFXQ !== 'low', grade: new THREE.Color(1, 1, 1), sat: 1, vig: .45, grain: .045, str: .75, hurt: 0, sz: new THREE.Vector2() };
const PVS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const postMat = (frag, uniforms) => new THREE.ShaderMaterial({ uniforms, vertexShader: PVS, fragmentShader: frag, depthTest: false, depthWrite: false });
function postInit() {
  const hf = THREE.HalfFloatType;
  POST.rt = new THREE.WebGLRenderTarget(4, 4, { type: hf, samples: GFXQ === 'high' && !HU ? 4 : 0 }); // the gallery's ports to open space resolve badly with MSAA
  POST.rt.depthTexture = new THREE.DepthTexture(4, 4); POST.rt.depthTexture.type = THREE.UnsignedIntType;
  POST.c = new THREE.WebGLRenderTarget(4, 4, { type: hf, depthBuffer: false }); POST.d = new THREE.WebGLRenderTarget(4, 4, { type: hf, depthBuffer: false });
  POST.a = new THREE.WebGLRenderTarget(4, 4, { type: hf, depthBuffer: false }); POST.b = new THREE.WebGLRenderTarget(4, 4, { type: hf, depthBuffer: false });
  POST.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); POST.scene = new THREE.Scene();
  POST.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); POST.quad.frustumCulled = false; POST.scene.add(POST.quad);
  // bright pass: four taps while downsampling so a thin strip light doesn't shimmer
  POST.bright = postMat(`uniform sampler2D t; uniform vec2 px; uniform float th; varying vec2 vUv;
    void main(){ vec3 c = (texture2D(t, vUv + px * vec2(-1., -1.)).rgb + texture2D(t, vUv + px * vec2(1., -1.)).rgb + texture2D(t, vUv + px * vec2(-1., 1.)).rgb + texture2D(t, vUv + px * vec2(1., 1.)).rgb) * .25;
      if (any(isnan(c)) || any(isinf(c))) c = vec3(0.); c = min(c, vec3(4.)); // no single pixel gets to light up the room through the bloom
      float m = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(th, th + .55, m), 1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() }, th: { value: .78 } });
  POST.blur = postMat(`uniform sampler2D t; uniform vec2 d; varying vec2 vUv;
    void main(){ vec3 c = texture2D(t, vUv).rgb * .227027;
      c += (texture2D(t, vUv + d).rgb + texture2D(t, vUv - d).rgb) * .1945946; c += (texture2D(t, vUv + d * 2.).rgb + texture2D(t, vUv - d * 2.).rgb) * .1216216;
      c += (texture2D(t, vUv + d * 3.).rgb + texture2D(t, vUv - d * 3.).rgb) * .054054; c += (texture2D(t, vUv + d * 4.).rgb + texture2D(t, vUv - d * 4.).rgb) * .016216;
      gl_FragColor = vec4(c, 1.); }`, { t: { value: null }, d: { value: new THREE.Vector2() } });
  // composite: bloom, location grade, hurt warp and fringing, acid at the edges, low-health drain, vignette, grain
  POST.comp = postMat(`#include <packing>
    uniform sampler2D t, bl, sc, dep, drops; uniform float rain, aspect; uniform vec2 opx; uniform float ink; uniform float focus, dof, near, far, skyKeep; uniform float time, str, hurt, acid, low, sat, vig, grain, bloomOn, tone; uniform vec3 grade; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){
      vec2 uv = vUv, cc = uv - .5; float r2 = dot(cc, cc);
      uv += vec2(sin(uv.y * 23. + time * 9.), cos(uv.x * 19. + time * 7.)) * (.0035 * hurt + .002 * acid) * smoothstep(.02, .3, r2);
      if (rain > .01) { vec2 du = vec2(uv.x * aspect, uv.y) * 1.6 + vec2(0., time * .012); vec4 dr = texture2D(drops, du), dr2 = texture2D(drops, du * .7 + vec2(.37, time * .02));
        vec2 off = (dr.rg - .5) * dr.a + (dr2.rg - .5) * dr2.a * .8; uv += off * .03 * rain; }
      float ab = .0007 + hurt * .01 + acid * .004;
      vec3 col = vec3(texture2D(t, uv + cc * ab).r, texture2D(t, uv).g, texture2D(t, uv - cc * ab).b);
      if (any(isnan(col)) || any(isinf(col))) col = vec3(0.);
      // depth of field: things well beyond her soften; the sky through a window stays sharp
      float dz = texture2D(dep, uv).x, z = -perspectiveDepthToViewZ(dz, near, far);
      float coc = smoothstep(focus * 1.4 + 3., focus * 1.4 + 22., z) * dof; if (dz > .99999 && skyKeep > .5) coc = 0.;
      vec3 sb = texture2D(sc, uv).rgb; if (any(isnan(sb)) || any(isinf(sb))) sb = col; col = mix(col, sb, coc);
      // ink: an outline wherever depth jumps (the edge of a figure against the room, a crate against the floor)
      if (ink > .01 && dz < .99999) { float zl = -perspectiveDepthToViewZ(texture2D(dep, uv - vec2(opx.x, 0.)).x, near, far), zr = -perspectiveDepthToViewZ(texture2D(dep, uv + vec2(opx.x, 0.)).x, near, far);
        float zu = -perspectiveDepthToViewZ(texture2D(dep, uv + vec2(0., opx.y)).x, near, far), zd = -perspectiveDepthToViewZ(texture2D(dep, uv - vec2(0., opx.y)).x, near, far);
        float e = max(max(abs(zl - z), abs(zr - z)), max(abs(zu - z), abs(zd - z))) / max(z, .5);
        col = mix(col, vec3(.05, .04, .045), smoothstep(.02, .055, e) * ink * .9 * (1. - smoothstep(60., 180., z))); }
      col += texture2D(bl, uv).rgb * str * bloomOn;
      col *= grade;
      { float l0 = dot(col, vec3(.2126, .7152, .0722)); col *= mix(vec3(1.), mix(vec3(.86, .97, 1.12), vec3(1.09, 1.0, .86), smoothstep(.06, .55, l0)), tone); } // the signature split: cool shadows, warm lights
      float l = dot(col, vec3(.2126, .7152, .0722));
      col = mix(vec3(l), col, sat * (1. - low * .7));
      col = mix(col, col * vec3(1.15, 1.3, .35) + vec3(.02, .03, 0.), acid * smoothstep(.04, .32, r2));
      col = mix(col, col * vec3(1.5, .55, .5), hurt * .5 * smoothstep(.06, .4, r2));
      col *= 1. - vig * smoothstep(.12, .6, r2);
      col += (h(uv * vec2(913.1, 557.3) + fract(time * 7.31)) - .5) * grain * (sqrt(max(l, 0.)) * .6 + .02);
      gl_FragColor = vec4(max(col, 0.), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`, { t: { value: null }, bl: { value: null }, opx: { value: new THREE.Vector2(1 / 1280, 1 / 720) }, ink: { value: TOON.on ? 1 : 0 }, time: { value: 0 }, str: { value: .75 }, hurt: { value: 0 }, acid: { value: 0 }, low: { value: 0 }, sat: { value: 1 }, tone: { value: .75 }, vig: { value: .45 }, grain: { value: .045 }, bloomOn: { value: 1 }, grade: { value: POST.grade }, sc: { value: null }, dep: { value: null }, drops: { value: null }, rain: { value: 0 }, aspect: { value: 1 }, focus: { value: 4 }, dof: { value: 0 }, near: { value: .08 }, far: { value: 4000 }, skyKeep: { value: 0 } });
  POST.comp.toneMapped = true;
  postResize();
}
function postResize() {
  if (!POST.rt) return; renderer.getDrawingBufferSize(POST.sz); const w = Math.max(4, POST.sz.x | 0), h = Math.max(4, POST.sz.y | 0);
  POST.rt.setSize(w, h); const bw = Math.max(2, w >> 2), bh = Math.max(2, h >> 2); POST.a.setSize(bw, bh); POST.b.setSize(bw, bh); POST.c.setSize(bw, bh); POST.d.setSize(bw, bh); POST.bw = bw; POST.bh = bh; POST.w = w; POST.h = h;
}
addEventListener('resize', postResize);
const _pf = new THREE.Vector3();
let TITLE_VIEW = null; // set by game/systems/title-view.js: Meridian from space, drawn while the title is up
function present() {
  if (TEXB.first && !G.levelLoading) { TEXB.first = false; texBudget(scene); } // before anything is sent
  if (TITLE_VIEW && G.phase === 'title' && !$('title').hidden && TITLE_VIEW()) return;
  if (renderer.shadowMap.enabled) { keyFollow(); renderer.shadowMap.needsUpdate = true; }
  if (!POST.on) { renderer.setRenderTarget(null); renderer.render(scene, camera); return; }
  if (!POST.rt) postInit();
  const q = POST.quad, U = POST.comp.uniforms;
  renderer.setRenderTarget(POST.rt); renderer.render(scene, camera);
  q.material = POST.bright; POST.bright.uniforms.t.value = POST.rt.texture; POST.bright.uniforms.px.value.set(1 / POST.w, 1 / POST.h);
  POST.bright.uniforms.th.value = -10; renderer.setRenderTarget(POST.c); renderer.render(POST.scene, POST.cam); // a quarter-size copy of the whole frame
  { q.material = POST.blur; const B = POST.blur.uniforms; B.t.value = POST.c.texture; B.d.value.set(1.4 / POST.bw, 0); renderer.setRenderTarget(POST.d); renderer.render(POST.scene, POST.cam);
    B.t.value = POST.d.texture; B.d.value.set(0, 1.4 / POST.bh); renderer.setRenderTarget(POST.c); renderer.render(POST.scene, POST.cam); q.material = POST.bright; }
  POST.bright.uniforms.th.value = .78;
  renderer.setRenderTarget(POST.a); renderer.render(POST.scene, POST.cam);
  q.material = POST.blur; const B = POST.blur.uniforms;
  for (const s of GFXQ === 'high' ? [1, 2.2] : [1.6]) {
    B.t.value = POST.a.texture; B.d.value.set(s / POST.bw, 0); renderer.setRenderTarget(POST.b); renderer.render(POST.scene, POST.cam);
    B.t.value = POST.b.texture; B.d.value.set(0, s / POST.bh); renderer.setRenderTarget(POST.a); renderer.render(POST.scene, POST.cam);
  }
  const since = G.t - player.lastHurt;
  POST.hurt = Math.max(POST.hurt * .9, since < 1.2 ? Math.exp(-since * 2.6) * (.55 + (100 - player.hp) / 160) : 0);
  U.t.value = POST.rt.texture; U.bl.value = POST.a.texture; U.time.value = G.t; U.hurt.value = Math.min(1, POST.hurt);
  U.acid.value = Math.min(1, ((player.h.reg && player.h.reg.acid) || 0) * 2.2 + (G.inAcid ? .5 : 0)); U.low.value = G.phase === 'play' ? clamp((38 - player.hp) / 38, 0, 1) : 0;
  U.sat.value = POST.sat; U.vig.value = POST.vig; U.grain.value = POST.grain; U.str.value = POST.str;
  U.drops.value = typeof DROPS !== 'undefined' ? DROPS : null; U.rain.value = POST.rain || 0; U.aspect.value = POST.w / POST.h;
  U.opx.value.set(1 / Math.max(1, POST.rt.width), 1 / Math.max(1, POST.rt.height)); U.sc.value = POST.c.texture; U.dep.value = POST.rt.depthTexture; U.near.value = camera.near; U.far.value = camera.far; U.skyKeep.value = (typeof SPACE !== 'undefined' && SPACE.on) || HU || SP ? 1 : 0;
  U.focus.value = camera.position.distanceTo(_pf.set(player.x, 1.2, player.z)); U.dof.value = G.phase === 'title' ? .5 : .45 + .5 * (typeof CAMF !== 'undefined' ? CAMF.cut : 0);
  q.material = POST.comp; renderer.setRenderTarget(null); renderer.render(POST.scene, POST.cam);
}
// each place gets its own grade: Meridian steel, the Ox's sodium and rust, Harbor's sick yellow, the tug's tired warmth
if (HB) { POST.grade.setRGB(1.04, .98, .8); POST.sat = .97; POST.grain = .055; POST.vig = .5; }
else if (OX) { POST.grade.setRGB(1.02, .99, .97); POST.sat = 1.05; }
else if (TG) { POST.grade.setRGB(1.04, .99, .93); POST.sat = .95; }
else if (MW) { POST.grade.setRGB(1.03, .97, .95); POST.sat = 1.08; POST.vig = .5; }
else if (MF || LM) { POST.grade.setRGB(1.03, 1.0, .95); POST.sat = 1.02; POST.vig = .4; }
else if (SP) { POST.grade.setRGB(.98, 1.0, 1.04); POST.sat = 1.0; POST.vig = .42; }
else if (HU) { POST.grade.setRGB(1.0, .99, .98); POST.sat = .98; POST.vig = .5; }
else if (VA) { POST.grade.setRGB(.95, 1.0, 1.06); POST.sat = .85; POST.vig = .5; }
else { POST.grade.setRGB(.97, 1.0, 1.05); POST.sat = .92; } // Meridian interiors: the Berth Hall, the Vaults

// ---------------------------------------------------------------- audio: everything synthesized, nothing to download
// Buses: sfx, ambience (engine hum, air, hull groans) and music (a pad that builds into a pulse in a fight),
// all into a compressor. The engine trick is heard: cutting the burn kills the hum, lighting it roars.
let AC = null, NOISE = null, MUTED = false;
const AU = {};
try { MUTED = localStorage.getItem('qb-muted') === '1'; } catch (e) { }
function audio() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; } audioGraph(); }
  audioWake();
}
// iOS has a state of its own, 'interrupted': a call, Siri, an alarm or the lock screen stopped the sound. Only asking again
// brings it back, sometimes only from a touch, so every lifted finger asks. Never while the game is paused or out of sight.
function audioWake() { if (!AC || AC.state === 'running' || AC.state === 'closed' || document.hidden || (typeof G !== 'undefined' && G.paused)) return; try { const r = AC.resume(); if (r && r.catch) r.catch(() => { }); } catch (e) { } }
function audioSleep() { if (!AC || AC.state === 'closed') return; try { const r = AC.suspend(); if (r && r.catch) r.catch(() => { }); } catch (e) { } }
for (const ev of ['pointerup', 'touchend']) addEventListener(ev, () => audioWake(), { capture: true, passive: true });
// the first touch or key anywhere (the title menu included) starts the sound, so the title theme plays before the game does
for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => audio(), { once: true, capture: true });
function bus(v, to) { const g = AC.createGain(); g.gain.value = v; g.connect(to); return g; }
function audioGraph() {
  const c = AC;
  const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.attack.value = .004; comp.release.value = .2; comp.connect(c.destination);
  AU.master = bus(MUTED ? 0 : (typeof SET !== 'undefined' ? SET.vol : .9), comp);
  AU.sfx = bus(1, AU.master); AU.amb = bus(0, AU.master); AU.music = bus(0, AU.master);
  AU.drive = c.createWaveShaper(); const cv = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 128 - 1; cv[i] = Math.tanh(x * 3); } AU.drive.curve = cv; AU.drive.connect(AU.sfx);
  NOISE = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const ch = NOISE.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
  ambientStart(); musicStart();
}
function setMuted(m) { MUTED = m; try { localStorage.setItem('qb-muted', m ? '1' : '0'); } catch (e) { } if (AU.master) AU.master.gain.setTargetAtTime(m ? 0 : (typeof SET !== 'undefined' ? SET.vol : .9), AC.currentTime, .05); const b = document.getElementById('snd'); if (b) b.textContent = m ? 'SOUND OFF' : 'SOUND ON'; }
function tone(f, d, type = 'square', v = .08, slide = 0, dest) {
  if (!AC) return; const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f + slide), t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(dest || AU.sfx); o.start(t); o.stop(t + d + .02);
}
function noise(d, v = .2, freq = 1200, type = 'lowpass', dest, q = .7) {
  if (!AC) return; const t = AC.currentTime, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = NOISE; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  s.connect(f).connect(g).connect(dest || AU.sfx); s.start(t, Math.random()); s.stop(t + d + .02);
}
const SFX = {
  swing() { noise(.1, .07, 2600, 'bandpass', null, 1.2); },
  whiff(big) { noise(big ? .22 : .15, big ? .07 : .05, big ? 700 : 1100, 'bandpass', null, .8); noise(.06, .025, 3800, 'bandpass', null, 1.5); }, // a blow that met nothing: a longer, lower rush of air
  hit(p = .3) { // thump + crack + body, heavier with power; big ones go through the drive
    tone(150, .16, 'sine', .3 + p * .4, -100, p > .5 ? AU.drive : null);
    noise(.05, .12 + p * .18, 1800, 'highpass'); noise(.2, .2 * p + .05, 420);
  },
  big() { SFX.hit(1); tone(52, .5, 'sine', .45, -18); noise(.35, .25, 300); },
  hurt() { tone(200, .16, 'sawtooth', .07, -110); noise(.12, .18, 1200); tone(90, .2, 'sine', .25, -40); },
  zap() { tone(1500, .14, 'square', .035, -1000); noise(.06, .05, 4000, 'highpass'); },
  clang() { for (const [f, v] of [[142, .14], [213, .09], [319, .06], [477, .04]]) tone(f, .7, 'triangle', v, -f * .08); noise(.25, .2, 900); },
  radio() { noise(.16, .12, 2400, 'bandpass', null, 1.4); tone(1900, .025, 'square', .03); },
  warn(big) { tone(big ? 150 : 320, big ? .35 : .14, 'triangle', .07, big ? 60 : 220); },
  count() { tone(660, .09, 'sine', .07); tone(990, .2, 'sine', .025); },
  rumble(d = 1.5) { noise(d, .5, 160); tone(42, d, 'sawtooth', .14, -10, AU.drive); },
  ui() { tone(880, .06, 'sine', .06); },
  skid() { noise(.38, .12, 2600, 'bandpass', null, 2); },
  bell(f0 = 98) { // a great bell, tuned like a real one: hum, prime, tierce (minor third), quint, nominal; a strike, then a long beating decay
    if (!AC) return; const t = AC.currentTime; noise(.06, .3, 2400, 'bandpass', null, .8);
    for (const [r, v, d] of [[.5, .16, 14], [1, .14, 10], [1.19, .1, 8], [1.5, .06, 7], [2, .08, 6], [2.51, .04, 4], [3.01, .03, 3], [4.1, .02, 2]]) for (const det of [0, .7]) {
      const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = f0 * r + det; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * .55, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(AU.sfx || AU.master); o.start(t); o.stop(t + d + .1); } },
  squelch() { noise(.09, .1, 3000, 'bandpass', null, 2); tone(2400, .04, 'square', .02, -1600); },
  thunder() { noise(3.5, .5, 120); noise(1.2, .3, 500); tone(38, 3, 'sawtooth', .1, -8, AU.drive); },
  loss() { tone(73.4, 5, 'sine', .16); tone(110, 4, 'sine', .05); },
  door() { SFX.clang(); tone(60, .4, 'sine', .3, -20); noise(.3, .25, 400); },
};
function roomKey(x, z) { for (const k in ROOMS) { const r = ROOMS[k]; if (x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1) return k; } return ''; }
function ambientStart() {
  const c = AC; AU.amb.gain.setTargetAtTime(1, c.currentTime, 1.5);
  AU.humLP = c.createBiquadFilter(); AU.humLP.type = 'lowpass'; AU.humLP.frequency.value = 170;
  AU.hum = c.createGain(); AU.hum.gain.value = 0; AU.humLP.connect(AU.hum).connect(AU.amb);
  AU.humBase = [37.5, 38.1, 75, 112.5];
  AU.humOsc = AU.humBase.map((f, i) => { const o = c.createOscillator(); o.type = i < 2 ? 'sawtooth' : 'sine'; o.frequency.value = f; const g = c.createGain(); g.gain.value = [.22, .22, .3, .07][i]; o.connect(g).connect(AU.humLP); o.start(); return o; });
  const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = .11; lg.gain.value = 30; lfo.connect(lg).connect(AU.humLP.frequency); lfo.start();
  const n = c.createBufferSource(); n.buffer = NOISE; n.loop = true; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 850; bp.Q.value = .5;
  AU.hiss = c.createGain(); AU.hiss.gain.value = .02; n.connect(bp).connect(AU.hiss).connect(AU.amb); n.start();
  AU.nextGroan = c.currentTime + 5;
  // Harbor's wind: noise through a resonant band that wanders, so it gusts and howls, and a low roar under it
  { const w = c.createBufferSource(); w.buffer = NOISE; w.loop = true; AU.windBP = c.createBiquadFilter(); AU.windBP.type = 'bandpass'; AU.windBP.frequency.value = 420; AU.windBP.Q.value = 4;
    AU.windLP = c.createBiquadFilter(); AU.windLP.type = 'lowpass'; AU.windLP.frequency.value = 260; AU.wind = c.createGain(); AU.wind.gain.value = 0; AU.windLow = c.createGain(); AU.windLow.gain.value = 0;
    w.connect(AU.windBP).connect(AU.wind).connect(AU.amb); w.connect(AU.windLP).connect(AU.windLow).connect(AU.amb); w.start(); }
  // the radio bed: band-limited hiss under anyone speaking on the band
  { const r = c.createBufferSource(); r.buffer = NOISE; r.loop = true; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2100; bp.Q.value = 1.3; AU.radioBed = c.createGain(); AU.radioBed.gain.value = 0; r.connect(bp).connect(AU.radioBed).connect(AU.amb); r.start(); }
}
function groan() { // hull stress: a slow bend of old metal
  const c = AC, t = c.currentTime, d = rnd(1.6, 3.2), f0 = rnd(70, 140);
  const n = c.createBufferSource(); n.buffer = NOISE; n.loop = true; n.playbackRate.value = .5;
  const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 14; bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f0 * rnd(.55, .8), t + d);
  const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(rnd(.3, .5), t + d * .3); g.gain.exponentialRampToValueAtTime(.001, t + d);
  n.connect(bp).connect(g).connect(AU.amb); n.start(t); n.stop(t + d + .1);
  const o = c.createOscillator(), og = c.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(rnd(180, 260), t); o.frequency.linearRampToValueAtTime(rnd(110, 160), t + d * .8);
  og.gain.setValueAtTime(0, t); og.gain.linearRampToValueAtTime(.022, t + d * .4); og.gain.linearRampToValueAtTime(0, t + d); o.connect(og).connect(AU.amb); o.start(t); o.stop(t + d);
}
// music: D minor, 84 bpm. Dm, Bb, Gm, A: the last chord never quite resolves
const BEAT = 60 / 84, CHORDS = [[50, 53, 57, 62], [46, 50, 53, 58], [43, 46, 50, 55], [45, 49, 52, 57]];
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
// ---- music by place. Meridian: bells, warm, unhurried (F and D, dorian). Harbor: a drone on D and A, a third that
// won't settle, a whistle in the wind, no bells. The tug: a loose tune in G mixolydian, plucked, like someone humming
// over a repair. Everything else (the Ox, orbit, the depot) keeps the original theme. Fights build the longer they go.
const PLACES = {
  meridian: { beat: 60 / 72, chords: [[53, 57, 60, 65], [48, 52, 55, 60], [50, 53, 57, 62], [46, 50, 53, 58]], bells: .45 },
  harbor: { beat: 60 / 60, chords: [[38, 45, 50, 53], [38, 45, 50, 51], [38, 45, 49, 53], [38, 45, 50, 56]], bells: 0, drone: true },
  tug: { beat: 60 / 92, chords: [[43, 50, 55, 59], [41, 48, 53, 57], [48, 52, 55, 60], [43, 50, 55, 59]], bells: .12,
    tune: [[0, 0, 67, 1], [0, 2, 71, 1], [0, 3, 72, .5], [0, 4, 74, 2], [1, 0, 72, 1], [1, 2, 69, 1], [1, 4, 65, 2], [2, 0, 64, 1], [2, 2, 67, 1], [2, 4, 72, 1.5], [2, 7, 71, .5], [3, 0, 67, 3]] },
  ship: { beat: 60 / 84, chords: CHORDS, bells: .22 } };
function musicPlace() { return typeof HB === 'undefined' ? 'ship' : TG ? 'tug' : HB ? 'harbor' : (MF || LM || MW || SP || HU || VA || BH || ST) ? 'meridian' : 'ship'; }
function musicStart() {
  const c = AC; AU.musLP = c.createBiquadFilter(); AU.musLP.type = 'lowpass'; AU.musLP.frequency.value = 1400; AU.musLP.connect(AU.music);
  AU.delay = c.createDelay(1); AU.delay.delayTime.value = BEAT * .75; const fb = c.createGain(); fb.gain.value = .38; const dl = c.createGain(); dl.gain.value = .5;
  AU.delay.connect(fb).connect(AU.delay); AU.delay.connect(dl).connect(AU.musLP);
  AU.mus = { next: c.currentTime + .3, step: 0, int: .15, mode: 'explore', place: musicPlace(), fightT: 0 }; AU.mus.P = PLACES[AU.mus.place];
}
function mNote(t, f, d, type, v, dest, attack = .01) {
  const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(dest); o.start(t); o.stop(t + d + .05); return o;
}
// the title theme: "the quiet between", a slow line in D minor that climbs, waits, and comes back down one step short of home.
// [bar, step, midi, beats]; eight bars, then round again. The bells answer it from the delay.
const THEME = [[0, 0, 62, 3], [0, 3, 65, 1.5], [0, 5, 69, 2.5], [1, 0, 67, 3], [1, 4, 65, 2], [2, 0, 62, 2], [2, 2, 64, 1], [2, 3, 65, 2], [2, 6, 69, 1.5], [3, 0, 72, 4],
  [4, 0, 70, 3], [4, 3, 69, 1.5], [4, 5, 67, 2.5], [5, 0, 65, 3], [5, 4, 64, 2], [6, 0, 62, 2], [6, 2, 64, 1.5], [6, 4, 65, 3], [7, 0, 64, 6]];
function scheduleStep(s, t) {
  const m = AU.mus, I = m.int, bar = Math.floor(s / 8), st = s % 8, P = m.P || PLACES.ship, ch = (mode => mode === 'theme' ? CHORDS : P.chords)(m.mode)[bar % 4], mode = m.mode, B = P.beat;
  if (mode === 'silent') return;
  if (mode !== 'theme' && mode !== 'fight') {
    if (P.drone && st === 0 && bar % 2 === 0) { mNote(t, mtof(38 - 12), B * 16, 'sine', .07, AU.musLP, 2.5); mNote(t, mtof(45 - 12), B * 16, 'sine', .035, AU.musLP, 3); } // Harbor: the ground under everything
    if (P.drone && Math.random() < .015) { const f = mtof(86 + ((Math.random() * 2) | 0)); mNote(t, f, 3, 'sine', .01, AU.delay, 1.2); mNote(t, f * 1.06, 3, 'sine', .006, AU.delay, 1.4); } // a whistle in the wind
    if (P.tune && mode === 'explore') for (const [b, sp, n, len] of P.tune) if (b === bar % 4 && sp === st) { mNote(t, mtof(n), B * len * .5 + .25, 'triangle', .045, AU.musLP, .005); mNote(t, mtof(n) * 2, .18, 'sine', .01, AU.delay, .005); }
  }
  // a fight that goes on builds: an ostinato comes in under it, then an octave over it
  if (mode === 'fight' && m.fightT > 12) { const arp = [0, 7, 12, 7], k = Math.min(1, (m.fightT - 12) / 18);
    mNote(t, mtof(ch[0] - 12 + arp[st % 4]), .14, 'sawtooth', .035 * k, AU.musLP, .004);
    if (m.fightT > 30 && st % 2 === 0) mNote(t, mtof(ch[0] + 12 + arp[(st >> 1) % 4]), .12, 'square', .012, AU.delay, .004); }
  if (mode === 'theme') { for (const [b, sp, n, len] of THEME) if (b === bar % 8 && sp === st) { const f = mtof(n), d = BEAT * len * .5 + .6;
      mNote(t, f, d, 'triangle', .07, AU.musLP, .05); mNote(t, f * 2, d * .7, 'sine', .012, AU.delay, .05); mNote(t, f / 2, d, 'sine', .03, AU.musLP, .2); } }
  const padV = mode === 'fight' ? .03 : .036;
  if (st === 0) for (const n of ch) for (const det of [-6, 6]) { const o = mNote(t, mtof(n), B * 4.4, 'sawtooth', padV * .5, AU.musLP, 1.1); o.detune.value = det; }
  if (st === 0) mNote(t, mtof(ch[0] - 12), B * 4.2, 'sine', .09, AU.musLP, .6);
  if (I > .2) { // the pulse: low eighths, accents on the bar
    const acc = st === 0 || st === 3 || st === 6 ? 1 : .55;
    mNote(t, mtof(ch[0] - 24), .2, 'sawtooth', .11 * I * acc, AU.musLP); mNote(t, mtof(ch[0] - 12), .16, 'sine', .14 * I * acc, AU.musLP);
  }
  if (I > .5 && (st === 0 || st === 3 || st === 6)) { // low toms
    const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(st === 0 ? 110 : 90, t); o.frequency.exponentialRampToValueAtTime(45, t + .25);
    g.gain.setValueAtTime(.32 * I, t); g.gain.exponentialRampToValueAtTime(.0001, t + .3); o.connect(g).connect(AU.music); o.start(t); o.stop(t + .32);
  }
  if (I > .75 && st === 4) { // metal on the backbeat
    const s2 = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s2.buffer = NOISE; f.type = 'bandpass'; f.frequency.value = 3200; f.Q.value = 3;
    g.gain.setValueAtTime(.09 * I, t); g.gain.exponentialRampToValueAtTime(.0001, t + .14); s2.connect(f).connect(g).connect(AU.music); s2.start(t, Math.random()); s2.stop(t + .16);
  }
  const bellP = mode === 'bridge' ? (P.drone ? .15 : .5) : mode === 'theme' ? .3 : mode === 'explore' ? P.bells : 0; // bells: the Listening, still listening
  if (bellP && (st === 0 || st === 3 || st === 5) && Math.random() < bellP) {
    const n = ch[(Math.random() * ch.length) | 0] + (Math.random() < .5 ? 12 : 24), f = mtof(n);
    mNote(t, f, 2.6, 'sine', .035, AU.delay); mNote(t, f * 2.76, 1.2, 'sine', .008, AU.delay); mNote(t, f, 2.6, 'sine', .03, AU.musLP);
  }
}
function updateAudio(dt) {
  if (!AC || !AU.hum) return; const t = AC.currentTime;
  // ambience follows the room and the engine
  const room = roomKey(player.x, player.z);
  let hum = room === 'engine' ? .9 : room === 'bridge' ? .22 : room.startsWith('c') ? .5 : .42, pitch = 1;
  if (G.trickUsed && room === 'engine') hum = .35;
  if (G.zeroG) hum = .01; if (G.burn) { hum = 1.7; pitch = 1.7; }
  if (HB) hum = room === 'hull' ? .14 : .02;
  if (ST) hum = room === 'car' ? .7 : .12;
  if (BH) hum = .1;
  if (SP && room === 'lift') { hum = .75; pitch = 1 + Math.min(1, Math.max(0, (player.fy || 0) / 12)) * .5; } // the spoke lift: a hum that climbs as the car does
  if (MW) hum = G.sealed ? .2 : .3;
  if (G.phase === 'title') hum *= .5;
  AU.hum.gain.setTargetAtTime(hum, t, G.zeroG ? .06 : G.burn ? .05 : .8);
  AU.humOsc.forEach((o, i) => o.frequency.setTargetAtTime(AU.humBase[i] * pitch, t, G.burn ? .15 : .6));
  AU.hiss.gain.setTargetAtTime(G.zeroG ? .045 : HB ? (room === 'hull' ? .03 : .1) : MW && G.windOn ? .2 : .02, t, .3);
  if (t > AU.nextGroan && !G.zeroG) { groan(); AU.nextGroan = t + rnd(8, 18); }
  // Harbor's wind: gusts on two slow waves, louder in a storm, muffled indoors
  if (AU.wind) { const inside = HB && room === 'hull' || (HBS && HBS.insideZ !== undefined && player.z < HBS.insideZ), storm = (typeof WXF !== 'undefined' && WXF.state === 'here') || (HBS && HBS.storm) ? 1 : 0;
    const gust = .55 + .3 * Math.sin(t * .23) + .25 * Math.sin(t * .61 + 1.3) + .12 * Math.sin(t * 1.7);
    const w = HB && G.phase === 'play' ? (inside ? .05 : .16 + storm * .2) * Math.max(.15, gust) : 0;
    AU.wind.gain.setTargetAtTime(w, t, .4); AU.windLow.gain.setTargetAtTime(w * 1.6, t, .6); AU.windBP.frequency.setTargetAtTime(300 + gust * 380 + storm * 200, t, .5); }
  if (AU.radioBed) AU.radioBed.gain.setTargetAtTime(G.radioOn ? .035 : 0, t, .05);
  // music: mode and intensity
  const m = AU.mus; if (!m) return;
  if ((G.phase === 'play' || G.phase === 'title') && AU.music.gain.value < .5 && !m.on) { m.on = true; AU.music.gain.setTargetAtTime(1, t, 2); }
  const fight = enemies.some(e => e.alive && Math.hypot(e.x - player.x, e.z - player.z) < 14);
  m.mode = G.musicSilentUntil > G.t ? 'silent' : G.phase === 'title' ? 'theme' : G.musicForce ? G.musicForce : G.cut || G.phase === 'end' ? 'bridge' : fight ? 'fight' : 'explore';
  const target = m.mode === 'fight' ? 1 : 0; m.fightT = m.mode === 'fight' ? m.fightT + dt : Math.max(0, m.fightT - dt * 3);
  m.int = damp(m.int, target, m.mode === 'fight' ? 1.2 : .5, dt);
  AU.musLP.frequency.setTargetAtTime(G.zeroG ? 320 : m.mode === 'silent' ? 200 : 1400 + m.int * 1800, t, .25);
  AU.music.gain.setTargetAtTime(m.mode === 'silent' ? 0 : m.on ? SET.music : 0, t, m.mode === 'silent' ? .15 : 1.5);
  while (m.next < t + .3) { scheduleStep(m.step, m.next); m.next += (m.mode === 'theme' ? BEAT : (m.P || PLACES.ship).beat) / 2; m.step++; }
}

// ---------------------------------------------------------------- procedural textures
function canvasTex(w, h, draw, rep = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; } t.anisotropy = 4; return t;
}
const TEX = {
  wall: canvasTex(512, 512, (g, w, h) => { // 4 m of bulkhead: two tall panels, a mid rail, bevelled edges, grime that runs down
    g.fillStyle = '#3c4147'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,250,240'},${rnd(.01, .05)})`; g.beginPath(); g.ellipse(rnd(0, w), rnd(0, h), rnd(6, 60), rnd(3, 22), 0, 0, 7); g.fill(); }
    const panel = (x, y, pw, ph) => { const gr = g.createLinearGradient(x, y, x, y + ph); gr.addColorStop(0, 'rgba(255,255,255,.05)'); gr.addColorStop(1, 'rgba(0,0,0,.08)'); g.fillStyle = gr; g.fillRect(x, y, pw, ph);
      g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 4; g.strokeRect(x, y, pw, ph); g.strokeStyle = 'rgba(255,255,255,.09)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + 3, y + ph - 3); g.lineTo(x + 3, y + 3); g.lineTo(x + pw - 3, y + 3); g.stroke();
      g.fillStyle = 'rgba(0,0,0,.45)'; for (const [a, b] of [[x + 10, y + 10], [x + pw - 10, y + 10], [x + 10, y + ph - 10], [x + pw - 10, y + ph - 10]]) { g.beginPath(); g.arc(a, b, 3.2, 0, 7); g.fill(); } };
    panel(4, 4, w / 2 - 8, h * .58); panel(w / 2 + 4, 4, w / 2 - 8, h * .58); panel(4, h * .66, w - 8, h * .34 - 4);
    g.fillStyle = '#2a2d31'; g.fillRect(0, h * .6, w, h * .05); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(0, h * .6, w, 2); g.fillStyle = 'rgba(217,162,27,.35)'; g.fillRect(0, h * .615, w, 5); // the rail, an old safety stripe
    for (let i = 0; i < 28; i++) { const x = rnd(0, w), y0 = rnd(0, h * .5), gr = g.createLinearGradient(0, y0, 0, y0 + rnd(60, 260)); gr.addColorStop(0, 'rgba(40,30,20,.22)'); gr.addColorStop(1, 'rgba(40,30,20,0)'); g.fillStyle = gr; g.fillRect(x, y0, rnd(2, 8), 280); } // drip stains
    const pl = g.createRadialGradient(w * .7, h * .28, 0, w * .7, h * .28, 60); pl.addColorStop(0, 'rgba(120,80,40,.2)'); pl.addColorStop(1, 'rgba(120,80,40,0)'); g.fillStyle = pl; g.fillRect(0, 0, w, h);
  }),
  ceil: canvasTex(512, 512, (g, w, h) => { // overhead: ribbed panels and grating
    g.fillStyle = '#2c3035'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 64) { g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, y, w, 6); g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(0, y + 6, w, 2); }
    g.fillStyle = '#1b1e21'; g.fillRect(w * .35, 0, w * .3, h); g.strokeStyle = 'rgba(90,96,102,.6)'; g.lineWidth = 2; for (let x = w * .35; x < w * .65; x += 10) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(0,0,0,${rnd(.02, .08)})`; g.fillRect(rnd(0, w), rnd(0, h), rnd(4, 40), rnd(2, 8)); }
  }),
  floor: canvasTex(512, 512, (g, w, h) => { // deck plate: two long plates per tile, welded, one with tread, worn shiny where boots go
    g.fillStyle = '#2a2d30'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { const v = Math.random(); g.fillStyle = v < .5 ? `rgba(0,0,0,${v * .08})` : `rgba(255,255,255,${(v - .5) * .035})`; g.beginPath(); g.ellipse(rnd(0, w), rnd(0, h), rnd(4, 40), rnd(3, 20), rnd(0, 3), 0, 7); g.fill(); }
    // tread on the left plate: soft raised lozenges
    for (let y = 10; y < h; y += 26) for (let x = 12; x < w / 2 - 8; x += 26) { const o = (y / 26 | 0) % 2 ? 13 : 0; g.save(); g.translate(x + o, y); g.rotate((y / 26 | 0) % 2 ? .78 : -.78); g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(-7, -2, 14, 4); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(-7, 2, 14, 1.5); g.restore(); }
    // weld seams with a soft shadow either side, and rivets along them
    for (const [x0, y0, x1, y1] of [[w / 2, 0, w / 2, h], [0, 0, w, 0], [0, h - 1, w, h - 1], [0, 0, 0, h]]) { g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 5; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.06)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0 + 3, y0 + 3); g.lineTo(x1 + 3, y1 + 3); g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,.4)'; for (let y = 16; y < h; y += 42) for (const x of [10, w / 2 - 10, w / 2 + 10, w - 10]) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
    // scuffs and long scratches, a rust bloom
    for (let i = 0; i < 90; i++) { const x = rnd(0, w), y = rnd(0, h), L = rnd(10, 80), a = rnd(-.4, .4) + (Math.random() < .5 ? 0 : 1.57); g.strokeStyle = `rgba(255,255,255,${rnd(.02, .07)})`; g.lineWidth = rnd(.5, 1.5); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
    const gr = g.createRadialGradient(w * .72, h * .3, 0, w * .72, h * .3, 70); gr.addColorStop(0, 'rgba(110,60,25,.22)'); gr.addColorStop(1, 'rgba(110,60,25,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }),
  hazard: canvasTex(128, 32, (g, w, h) => { g.fillStyle = '#d9a21b'; g.fillRect(0, 0, w, h); g.fillStyle = '#16140f'; for (let i = -2; i < 10; i++) { g.beginPath(); g.moveTo(i * 16, h); g.lineTo(i * 16 + 8, h); g.lineTo(i * 16 + 8 + h, 0); g.lineTo(i * 16 + h, 0); g.fill(); } }),
  crate: canvasTex(256, 256, (g, w, h) => { // a painted ore crate: ribbed sides, a frame, chipped paint, a stencil
    g.fillStyle = '#a9521d'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,220,180'},${rnd(.02, .07)})`; g.beginPath(); g.ellipse(rnd(0, w), rnd(0, h), rnd(3, 26), rnd(2, 12), 0, 0, 7); g.fill(); }
    for (let i = 0; i < 7; i++) { const y = 30 + i * 30; g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(16, y + 8, w - 32, 4); g.fillStyle = 'rgba(255,220,180,.12)'; g.fillRect(16, y + 6, w - 32, 2); }
    g.strokeStyle = '#4a2410'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14); g.strokeStyle = 'rgba(255,220,180,.15)'; g.lineWidth = 2; g.strokeRect(14, 14, w - 28, h - 28);
    g.fillStyle = 'rgba(0,0,0,.5)'; for (const [x, y] of [[14, 14], [w - 14, 14], [14, h - 14], [w - 14, h - 14]]) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
    for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(70,70,70,.8)'; const x = Math.random() < .5 ? rnd(4, 20) : rnd(w - 20, w - 4); g.fillRect(x, rnd(0, h), rnd(2, 6), rnd(1, 4)); }
    g.fillStyle = 'rgba(239,230,208,.85)'; g.font = 'bold 36px monospace'; g.textAlign = 'center'; g.fillText('PX-ORE', w / 2, h / 2 + 12);
  }, false),
  cobble: canvasTex(512, 512, (g, w, h) => { // Lowmarket paving: rounded setts in mortar, polished where people walk, patched
    g.fillStyle = '#2a2622'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 40) for (let x = ((y / 40) % 2) * 30 - 30; x < w; x += 60) { const v = rnd(-8, 8) | 0, sx = x + rnd(-2, 2), sy = y + rnd(-2, 2), sw = 54 + rnd(-3, 3), sh = 34 + rnd(-2, 2);
      const gr = g.createLinearGradient(sx, sy, sx, sy + sh); gr.addColorStop(0, `rgb(${78 + v},${73 + v},${66 + v})`); gr.addColorStop(1, `rgb(${54 + v},${50 + v},${45 + v})`); g.fillStyle = gr;
      g.beginPath(); g.roundRect(sx + 3, sy + 3, sw, sh, 9); g.fill(); g.fillStyle = 'rgba(255,245,230,.08)'; g.beginPath(); g.roundRect(sx + 7, sy + 5, sw - 10, 7, 4); g.fill(); }
    for (let i = 0; i < 18; i++) { const x = rnd(0, w), y = rnd(0, h), gr = g.createRadialGradient(x, y, 0, x, y, rnd(30, 90)); gr.addColorStop(0, `rgba(${Math.random() < .5 ? '0,0,0,.18' : '160,120,60,.1'})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
    g.fillStyle = 'rgba(70,74,78,.85)'; g.fillRect(rnd(40, 300), rnd(40, 300), 120, 80); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 2; // a deck-plate patch where the setts gave up
  }),
  ground: canvasTex(512, 512, (g, w, h) => { // Harbor: fine grit, pebbles with a lit side, hairline cracks, faint sulphur
    g.fillStyle = '#4c473c'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { const v = rnd(48, 92) | 0; g.fillStyle = `rgba(${v},${v - 5},${v - 15},${rnd(.15, .45)})`; g.fillRect(rnd(0, w), rnd(0, h), rnd(.6, 2.2), rnd(.6, 2.2)); }
    for (let i = 0; i < 26; i++) { const x = rnd(0, w), y = rnd(0, h), r = rnd(40, 120), gr = g.createRadialGradient(x, y, 0, x, y, r); const sul = Math.random() < .35;
      gr.addColorStop(0, sul ? 'rgba(210,190,90,.07)' : `rgba(${Math.random() < .5 ? '0,0,0,.08' : '255,240,210,.05'})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
      for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { g.save(); g.translate(ox, oy); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); } }
    for (let i = 0; i < 420; i++) { const x = rnd(0, w), y = rnd(0, h), r = rnd(1.2, 4.5); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x + 1, y + 1.4, r, r * .75, 0, 0, 7); g.fill();
      const v = rnd(70, 120) | 0; g.fillStyle = `rgb(${v},${v - 6},${v - 18})`; g.beginPath(); g.ellipse(x, y, r, r * .75, rnd(0, 3), 0, 7); g.fill(); g.fillStyle = 'rgba(255,245,220,.18)'; g.beginPath(); g.ellipse(x - r * .3, y - r * .3, r * .45, r * .3, 0, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(20,16,10,.35)'; g.lineWidth = 1; for (let i = 0; i < 30; i++) { let x = rnd(0, w), y = rnd(0, h); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += rnd(-18, 18); y += rnd(-18, 18); g.lineTo(x, y); } g.stroke(); }
  }),
  hull: canvasTex(512, 512, (g, w, h) => { // voyage hull plate: three hundred years of weather on it
    g.fillStyle = '#5a5850'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1200; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,245,225'},${rnd(.02, .07)})`; g.beginPath(); g.ellipse(rnd(0, w), rnd(0, h), rnd(4, 50), rnd(3, 24), rnd(0, 3), 0, 7); g.fill(); }
    for (let i = 0; i < 50; i++) { const x = rnd(0, w), y = rnd(0, h * .8), gr = g.createLinearGradient(0, y, 0, y + rnd(60, 220)); gr.addColorStop(0, 'rgba(120,60,25,.32)'); gr.addColorStop(1, 'rgba(120,60,25,0)'); g.fillStyle = gr; g.fillRect(x, y, rnd(3, 10), 240); }
    for (const [x0, y0, x1, y1] of [[0, h / 3, w, h / 3], [0, h * 2 / 3, w, h * 2 / 3], [w / 2, 0, w / 2, h / 3], [w / 4, h / 3, w / 4, h * 2 / 3], [w * .7, h * 2 / 3, w * .7, h]]) {
      g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 4; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = 'rgba(255,245,225,.1)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0 + 2, y0 + 3); g.lineTo(x1 + 2, y1 + 3); g.stroke();
      const n = Math.hypot(x1 - x0, y1 - y0) / 22; for (let k = 1; k < n; k++) { const t = k / n, x = lerp(x0, x1, t) + (y0 === y1 ? 0 : 9), y = lerp(y0, y1, t) + (y0 === y1 ? 9 : 0); g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); g.fillStyle = 'rgba(255,245,225,.15)'; g.beginPath(); g.arc(x - .8, y - .8, 1.2, 0, 7); g.fill(); } }
    const sc = g.createRadialGradient(w * .3, h * .75, 0, w * .3, h * .75, 160); sc.addColorStop(0, 'rgba(10,8,6,.55)'); sc.addColorStop(1, 'rgba(10,8,6,0)'); g.fillStyle = sc; g.fillRect(0, 0, w, h); // a burn
  }),
  shop: canvasTex(512, 512, (g, w, h) => { // shopfronts: rolled shutters, painted fascias, a doorway, grime at the foot
    g.fillStyle = '#3f3a36'; g.fillRect(0, 0, w, h);
    const cols = ['#6b3b2a', '#2f4b5a', '#5a5a2f', '#4a2f4a', '#2f5a45', '#7a5a2a'];
    for (let i = 0; i < 2; i++) { const x = i * 256, c = cols[(Math.random() * cols.length) | 0];
      g.fillStyle = c; g.fillRect(x + 14, 60, 228, 50); g.fillStyle = 'rgba(255,240,210,.12)'; g.fillRect(x + 14, 60, 228, 4); // fascia
      g.fillStyle = '#4a4744'; g.fillRect(x + 20, 120, 216, 300); for (let k = 0; k < 30; k++) { g.fillStyle = k % 2 ? 'rgba(0,0,0,.22)' : 'rgba(255,255,255,.05)'; g.fillRect(x + 20, 120 + k * 10, 216, 5); } // shutter slats
      g.fillStyle = c; g.globalAlpha = .55; g.fillRect(x + 20, 120, 216, 300); g.globalAlpha = 1;
      g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + 20, 410, 216, 10); g.fillStyle = '#1f1c1a'; g.fillRect(x + 236, 130, 14, 290);
      for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(230,220,200,.18)'; g.fillRect(x + rnd(30, 200), rnd(140, 380), rnd(20, 50), rnd(14, 30)); } } // old bills pasted up
    const gr = g.createLinearGradient(0, h * .78, 0, h); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2a2622'; g.fillRect(0, 440, w, 72);
  }),
  stars: canvasTex(2048, 1024, (g, w, h) => {
    g.fillStyle = '#010205'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const b = Math.random() ** 3; g.fillStyle = `rgba(${200 + rnd(0, 55) | 0},${200 + rnd(0, 55) | 0},255,${.25 + b * .75})`; const s = b > .85 ? 2 : 1; g.fillRect(rnd(0, w), rnd(0, h), s, s); }
    const gr = g.createLinearGradient(0, h * .3, w, h * .7); gr.addColorStop(0, 'rgba(60,70,110,0)'); gr.addColorStop(.5, 'rgba(70,80,130,.12)'); gr.addColorStop(1, 'rgba(60,70,110,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }, false),
  harbor: canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = '#1f5f9a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { const y = rnd(0, h), band = Math.sin(y / h * 18) * .5 + .5; g.fillStyle = `rgba(${235 - band * 30 | 0},${235 - band * 20 | 0},${215 - band * 40 | 0},${rnd(.05, .22)})`; g.beginPath(); g.ellipse(rnd(0, w), y, rnd(20, 140), rnd(3, 12), 0, 0, 7); g.fill(); }
    for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(214,196,120,${rnd(.04, .12)})`; g.beginPath(); g.ellipse(rnd(0, w), rnd(0, h), rnd(30, 160), rnd(6, 20), 0, 0, 7); g.fill(); }
  }, false),
};
function mat(tex, color = 0xffffff, rough = .85, metal = .35) { return new THREE.MeshStandardMaterial({ map: tex || null, color, roughness: rough, metalness: metal }); }
const M = {
  wall: mat(TEX.wall, 0xc9ccd0, .8, .4), floor: mat(TEX.floor, 0xb0b4b8, .9, .5), ceil: mat(TEX.ceil, 0x9aa0a6, .9, .4),
  hazard: mat(TEX.hazard, 0xffffff, .7, .2), crate: mat(TEX.crate, 0xffffff, .8, .2), beam: mat(null, 0x2b2f34, .6, .7),
  stripAmber: new THREE.MeshBasicMaterial({ color: 0xffa640 }), stripCold: new THREE.MeshBasicMaterial({ color: 0x9fd2ff }),
  stripRed: new THREE.MeshBasicMaterial({ color: 0xff3a2a }), glass: new THREE.MeshBasicMaterial({ color: 0x6fa8ff, transparent: true, opacity: .07, depthWrite: false }),
  screen: new THREE.MeshBasicMaterial({ color: 0x3fd28a }), dark: mat(null, 0x15181b, .5, .6),
  cobble: mat(TEX.cobble, 0xffffff, .95, .05), ground: mat(TEX.ground, 0xffffff, 1, 0), shop: mat(TEX.shop, 0xffffff, .9, .1),
};
// scale box UVs to world metres so textures tile evenly
function boxGeo(w, h, d, tile = 2, rad) {
  const mn = Math.min(w, h, d), r = rad !== undefined ? rad : mn < .03 ? 0 : Math.min(mn * .22, mn > 1.5 ? .06 : .035);
  const g = r > 0 ? new THREE.BoxGeometry(w, h, d, 3, 3, 3) : new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, P = g.attributes.position, nrm = g.attributes.normal;
  if (r > 0) { // pull the inner grid lines out to the bevel line, then round the outer ring in toward it
    const H = [w / 2, h / 2, d / 2], v = [0, 0, 0], inn = [0, 0, 0];
    for (let i = 0; i < P.count; i++) { v[0] = P.getX(i); v[1] = P.getY(i); v[2] = P.getZ(i);
      for (let a = 0; a < 3; a++) { const t = Math.abs(v[a]); if (t > 1e-6 && t < H[a] - 1e-6) v[a] = Math.sign(v[a]) * (H[a] - r); inn[a] = clamp(v[a], -(H[a] - r), H[a] - r); }
      const dx = v[0] - inn[0], dy = v[1] - inn[1], dz = v[2] - inn[2], L = Math.hypot(dx, dy, dz);
      if (L > 1e-6) { P.setXYZ(i, inn[0] + dx / L * r, inn[1] + dy / L * r, inn[2] + dz / L * r); nrm.setXYZ(i, dx / L, dy / L, dz / L); } else P.setXYZ(i, v[0], v[1], v[2]); }
  }
  // UVs in world metres so textures tile evenly; face order px nx py ny pz nz
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]], per = uv.count / 6;
  if (tile !== 'fit') for (let f = 0; f < 6; f++) for (let i = 0; i < per; i++) { const k = f * per + i; uv.setXY(k, uv.getX(k) * dims[f][0] / tile, uv.getY(k) * dims[f][1] / tile); }
  return g;
}
// a crate shows its whole face once; everything else tiles in world metres
function box(w, h, d, m, x, y, z, parent = scene, tile = 2) { const mesh = new THREE.Mesh(boxGeo(w, h, d, m === M.crate ? 'fit' : tile), m); mesh.position.set(x, y, z); parent.add(mesh); return mesh; }

// ---------------------------------------------------------------- level: the Patient Ox
// Rooms run toward -Z. Corridors overlap rooms by 1 m in the walk test so junctions are seamless.
const ROOMS = OX ? {
  airlock: { x0: -2.2, x1: 2.2, z0: -4, z1: 0, h: 3.0, strip: 'cold', name: 'Dorsal airlock' },
  c1: { x0: -1.3, x1: 1.3, z0: -12, z1: -4, h: 2.8, corr: true },
  hold1: { x0: -7, x1: 7, z0: -24, z1: -12, h: 6.5, strip: 'amber', name: 'Ore hold one', window: { side: 'x1', a0: -21.5, a1: -14.5, y0: 1.4, y1: 5 }, holes: { x0: [{ a0: -17.2, a1: -15.6 }] } },
  // the galley, off hold one: where the hijackers are keeping the Ox's crew
  galley: { x0: -13, x1: -7, z0: -18.6, z1: -12.6, h: 3, strip: 'amber', name: 'Galley', holes: { x1: [{ a0: -17.2, a1: -15.6 }] } },
  // the Ox's back, outside: the long way round when the way aft is welded shut (not joined to the inside: she goes out by the EVA lock)
  hull: { x0: 40, x1: 48, z0: -62, z1: -22, h: 40, open: true, floor: 'wall' },
  c2: { x0: -1.3, x1: 1.3, z0: -30, z1: -24, h: 2.8, corr: true },
  hold2: { x0: -6.5, x1: 6.5, z0: -42, z1: -30, h: 5.2, strip: 'amber', name: 'Ore hold two' },
  c3: { x0: -1.3, x1: 1.3, z0: -46, z1: -42, h: 2.8, corr: true },
  engine: { x0: -7.5, x1: 7.5, z0: -59, z1: -46, h: 8, strip: 'red', name: 'Engine hall', window: { side: 'x0', a0: -56, a1: -49, y0: 2, y1: 6 } },
  c4: { x0: -1.3, x1: 1.3, z0: -65, z1: -59, h: 2.8, corr: true },
  bridge: { x0: -5, x1: 5, z0: -73, z1: -65, h: 4.2, strip: 'cold', name: 'Bridge', window: { side: 'z0', a0: -4.2, a1: 4.2, y0: .9, y1: 3.7 } },
} : ST ? {
  // the Vaults under the forward cap (the Roll on the walls), and a spoke lift car, not connected: she is moved between them
  vaults: { x0: -6, x1: 6, z0: -13, z1: 0, h: 5.5, strip: 'cold', name: 'The Vaults' },
  car: { x0: -4, x1: 4, z0: -34, z1: -23, h: 4.2, strip: 'amber', name: 'Spoke lift car', window: { side: 'x1', a0: -32.5, a1: -24.5, y0: .9, y1: 3.2 } },
} : BH ? {
  // the Berth Hall: the old bridge of the Patience in the forward cap, a great round window holding Harbor steady
  hall: { x0: -11, x1: 11, z0: -24, z1: 0, h: 10, strip: 'cold', name: 'The Berth Hall', window: { side: 'z0', a0: -7, a1: 7, y0: 1.2, y1: 9 } },
  roll: { x0: 54, x1: 66, z0: -14, z1: 0, h: 5, strip: 'amber', name: 'The Vaults · the Roll' },
} : LD ? {
  // the Landing: a rock shelf, the old causeway over the drowned port, the dome forecourt, the archive
  shelf: { x0: -6, x1: 6, z0: -6, z1: 4, h: 40, open: true, link: true, floor: 'ground' },
  causeway: { x0: -2.2, x1: 2.2, z0: -34, z1: -6, h: 40, open: true, link: true, floor: 'cobble' },
  plaza: { x0: -10, x1: 10, z0: -50, z1: -34, h: 40, open: true, link: true, floor: 'cobble' },
  archive: { x0: -6, x1: 6, z0: -68, z1: -50, h: 6, link: true, strip: 'cold', name: 'The archive', holes: { z1: [{ a0: -1.5, a1: 1.5, y1: 3 }] } },
} : RN ? {
  // a contract site: pad, an open site, a bunker at the back
  pad: { x0: -6, x1: 6, z0: -8, z1: 4, h: 40, open: true, link: true, floor: 'ground' },
  site: { x0: -18, x1: 18, z0: -44, z1: -8, h: 40, open: true, floor: 'ground' },
  bunker: { x0: -5, x1: 5, z0: -60, z1: -44, h: 4, link: true, strip: 'red', name: 'Bunker', holes: { z1: [{ a0: -1.4, a1: 1.4, y1: 2.8 }] } },
  lower: { x0: 200, x1: 216, z0: -66, z1: -44, h: 3.4, strip: 'red', name: 'Lower level' },
  beyond: { x0: -40, x1: -18, z0: -44, z1: -8, h: 40, open: true, floor: 'ground' },
} : DP ? {
  dock: { x0: -1.4, x1: 1.4, z0: -1, z1: 1, h: 2.8, corr: true },
  depot: { x0: -9, x1: 9, z0: -22, z1: -1, h: 6, strip: 'amber', name: 'League depot' },
} : OR ? {
  deck: { x0: -6, x1: 6, z0: -6, z1: 6, h: 40, open: true, noFloor: true },
} : TG ? {
  // the Second Opinion: a mess with the crew and a gear bench, a short passage, the drop bay
  mess: { x0: -4.5, x1: 4.5, z0: -8, z1: 0, h: 3.2, strip: 'amber', name: 'Mess', window: { side: 'x1', a0: -6.5, a1: -1.5, y0: 1, y1: 2.6 } },
  pass: { x0: -1.3, x1: 1.3, z0: -10, z1: -8, h: 2.8, corr: true },
  bay: { x0: -5.5, x1: 5.5, z0: -21, z1: -10, h: 5, strip: 'cold', name: 'Drop bay', window: { side: 'z0', a0: -4.5, a1: 4.5, y0: 1, y1: 4.2 }, holes: { x0: [{ a0: -11.8, a1: -10.2, y1: 2.4 }] } },
  fwd: { x0: -1.1, x1: 1.1, z0: 0, z1: 2, h: 2.6, corr: true },
  quarters: { x0: -5, x1: 5, z0: 2, z1: 10, h: 2.8, strip: 'amber', name: 'Quarters' },
  fwd2: { x0: -1.1, x1: 1.1, z0: 10, z1: 12, h: 2.6, corr: true },
  cockpit: { x0: -3.2, x1: 3.2, z0: 12, z1: 17.2, h: 2.9, strip: 'cold', name: 'Cockpit', window: { side: 'z1', a0: -2.8, a1: 2.8, y0: 1.2, y1: 2.6 } },
  hold: { x0: -14, x1: -5.5, z0: -20, z1: -10, h: 4.5, strip: 'amber', name: 'Hold', holes: { x1: [{ a0: -11.8, a1: -10.2, y1: 2.4 }] } },
} : FF ? {
  // a flash-forward site: a shelf for the skiff and open ground beyond it
  pad: { x0: -6, x1: 6, z0: -8, z1: 4, h: 40, open: true, link: true, floor: 'ground' },
  yard: { x0: -15, x1: 15, z0: -38, z1: -8, h: 40, open: true, floor: 'ground' },
} : ES ? {
  // the coast in a storm: a shelf for the skiff, the beach, and the old lander wreck where the transponder goes
  pad: { x0: -6, x1: 6, z0: -8, z1: 4, h: 40, open: true, link: true, floor: 'ground' },
  beach: { x0: -16, x1: 16, z0: -40, z1: -8, h: 40, open: true, floor: 'ground' },
} : OP ? {
  // Survey Station Fourteen: a ridge pad, the yard, and three half-buried Structure modules
  pad: { x0: -6, x1: 6, z0: -8, z1: 4, h: 40, open: true, link: true, floor: 'ground' },
  yard: { x0: -16, x1: 16, z0: -30, z1: -8, h: 40, open: true, floor: 'ground' },
  dorm: { x0: -13, x1: -5, z0: -40, z1: -30, h: 3, link: true, strip: 'amber', name: 'Bunk module', holes: { z1: [{ a0: -10, a1: -8, y1: 2.4 }] } },
  lab: { x0: -4, x1: 4, z0: -42, z1: -30, h: 3.2, link: true, strip: 'cold', name: 'Survey module', holes: { z1: [{ a0: -1, a1: 1, y1: 2.4 }] } },
  core: { x0: 5, x1: 13, z0: -40, z1: -30, h: 3, link: true, strip: 'red', name: 'Core module', holes: { z1: [{ a0: 8, a1: 10, y1: 2.4 }] } },
} : TF ? {
  // Terraforming Station Six: landing pad, machine yard, and the processor hall
  pad: { x0: -6, x1: 6, z0: -8, z1: 4, h: 40, open: true, link: true, floor: 'ground' },
  yard: { x0: -14, x1: 14, z0: -28, z1: -8, h: 40, open: true, floor: 'ground' },
  hall: { x0: -8, x1: 8, z0: -48, z1: -28, h: 10, link: true, strip: 'red', name: 'Processor hall', holes: { z1: [{ a0: -1.6, a1: 1.6, y1: 3.4 }] } },
} : SP ? {
  lift: { x0: -3, x1: 3, z0: -3, z1: 3, h: 4.2, strip: 'amber', name: 'Spoke Seven car', link: true, window: { side: 'x1', a0: -2.2, a1: 2.2, y0: .8, y1: 3.4 }, holes: { z0: [{ a0: -1.2, a1: 1.2, y1: 2.6 }] } },
  hub: { x0: -14, x1: 14, z0: -40, z1: -3, h: 20, strip: 'cold', name: 'Spoke Seven hub', link: true, window: { side: 'x0', a0: -36, a1: -7, y0: 2, y1: 18 }, holes: { z1: [{ a0: -1.2, a1: 1.2, y1: 2.6 }], z0: [{ a0: -5, a1: 5, y1: 14 }] } },
  docks: { x0: -18, x1: 18, z0: -92, z1: -40, h: 22, strip: 'cold', name: 'Cordon docks', link: true, window: { side: 'x0', a0: -88, a1: -44, y0: 3, y1: 19 }, holes: { z1: [{ a0: -5, a1: 5, y1: 14 }], z0: [{ a0: -5, a1: 5, y1: 14 }] } },
  foundry: { x0: -14, x1: 14, z0: -130, z1: -92, h: 20, strip: 'red', name: 'Spine foundry', link: true, holes: { z1: [{ a0: -5, a1: 5, y1: 14 }] } },
} : HU ? {
  gallery: { x0: -8, x1: 8, z0: -60, z1: 0, h: 5, strip: 'amber', name: 'Port gallery', noFloor: true, window: { side: 'z0', a0: -6, a1: 6, y0: .8, y1: 4.4 } },
} : VA ? {
  structure: { x0: -9, x1: 9, z0: -22, z1: 0, h: 4.2, strip: 'amber', name: 'Structure' },
  c1: { x0: -1.3, x1: 1.3, z0: -30, z1: -22, h: 2.8, corr: true },
  records: { x0: -6, x1: 6, z0: -46, z1: -30, h: 3.6, strip: 'amber', name: 'Records' },
  c2: { x0: -1.3, x1: 1.3, z0: -54, z1: -46, h: 2.8, corr: true },
  vaults: { x0: -12, x1: 12, z0: -100, z1: -54, h: 9, strip: 'cold', name: 'The Vaults' },
} : MF ? {
  // the promenade: a street that runs along the drum's length, so it stays flat while the Floor curves away either side
  prom: { x0: -14, x1: 14, z0: -440, z1: 30, h: 60, open: true, floor: 'cobble' },
} : LM ? {
  // Lowmarket by day: the same streets, the yard floor whole
  square: { x0: -10, x1: 10, z0: -14, z1: 0, h: 40, open: true, floor: 'cobble', wallH: 4.5, holes: { z0: [{ a0: -3.5, a1: 3.5 }] } },
  lane: { x0: -3.5, x1: 3.5, z0: -30, z1: -14, h: 40, open: true, link: true, floor: 'cobble', wallH: 4.5, sides: true },
  yard: { x0: -9, x1: 9, z0: -46, z1: -30, h: 40, open: true, floor: 'cobble', wallH: 9, holes: { z1: [{ a0: -3.5, a1: 3.5 }] } },
} : MW ? {
  // Lowmarket on the Floor of Meridian: open sky (the drum overhead), storefront walls, Bulkhead Eight at z = -14
  square: { x0: -10, x1: 10, z0: -14, z1: 0, h: 40, open: true, floor: 'cobble', wallH: 4.5, holes: { z0: [{ a0: -3.5, a1: 3.5 }] } },
  lane: { x0: -3.5, x1: 3.5, z0: -30, z1: -14, h: 40, open: true, link: true, floor: 'cobble', wallH: 4.5, sides: true },
  yard: { x0: -9, x1: 9, z0: -46, z1: -30, h: 40, open: true, floor: 'cobble', noFloor: true, wallH: 9, holes: { z1: [{ a0: -3.5, a1: 3.5 }] } },
} : {
  // Harbor: a landing pad, a dead shore of wreckage, and the inside of the crashed lander
  pad: { x0: -6, x1: 6, z0: -8, z1: 4, h: 40, open: true, link: true, floor: 'ground' },
  shore: { x0: -15, x1: 15, z0: -34, z1: -8, h: 40, open: true, floor: 'ground' },
  hull: { x0: -3.2, x1: 3.2, z0: -50, z1: -34, h: 3.2, link: true, strip: 'cold', name: 'Lander', holes: { z1: [{ a0: -1.3, a1: 1.3, y1: 2.8 }] } },
};
const WALK = Object.values(ROOMS).map(r => r.corr || r.link ? { x0: r.x0, x1: r.x1, z0: r.z0 - 1, z1: r.z1 + 1, h: r.h } : r);
if (TG) WALK.push({ x0: -6.6, x1: -4.4, z0: -11.8, z1: -10.2, h: 2.4 }); // the hold's side door
if (OX) WALK.push({ x0: -7.9, x1: -6.1, z0: -17.2, z1: -15.6, h: 2.6 }); // hold one to the galley
const blockers = []; // static AABBs {x0,x1,z0,z1,on}
function inWalk(x, z, r) {
  let ok = false;
  for (const a of WALK) if (x > a.x0 + r && x < a.x1 - r && z > a.z0 + r && z < a.z1 - r) { ok = true; break; }
  if (!ok) return false;
  for (const b of blockers) if (b.on !== false && x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r) return false;
  return true;
}
function ceilingAt(x, z) { let h = 2.6; for (const a of WALK) if (x > a.x0 && x < a.x1 && z > a.z0 && z < a.z1) h = Math.max(h, a.h); return h; }

const level = new THREE.Group(); scene.add(level);
function wallRun(axis, fixed, from, to, h, holes, outward, mtl = M.wall) {
  // axis 'x': wall runs along X at z=fixed; 'z': runs along Z at x=fixed. holes: [{a0,a1,y0,y1}]
  const T = .3, cuts = [from, to];
  holes.forEach(o => cuts.push(o.a0, o.a1)); cuts.sort((a, b) => a - b);
  for (let i = 0; i < cuts.length - 1; i++) {
    const a = cuts[i], b = cuts[i + 1]; if (b - a < .01) continue; const mid = (a + b) / 2, len = b - a;
    const hole = holes.find(o => mid > o.a0 && mid < o.a1);
    const segs = hole ? [[0, hole.y0], [hole.y1, h]] : [[0, h]];
    for (const [y0, y1] of segs) {
      if (y1 - y0 < .01) continue;
      if (axis === 'x') box(len, y1 - y0, T, mtl, mid, (y0 + y1) / 2, fixed + outward * T / 2, level, mtl === M.shop ? 4.5 : 4);
      else box(T, y1 - y0, len, mtl, fixed + outward * T / 2, (y0 + y1) / 2, mid, level, mtl === M.shop ? 4.5 : 4);
    }
    if (hole && hole.glass) {
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(len, hole.y1 - hole.y0), M.glass);
      gl.position.set(axis === 'x' ? mid : fixed, (hole.y0 + hole.y1) / 2, axis === 'x' ? fixed : mid); if (axis === 'z') gl.rotation.y = Math.PI / 2; level.add(gl);
      // frame
      const fr = (w, hh, x, y, z) => box(axis === 'x' ? w : .12, hh, axis === 'x' ? .12 : w, M.hazard, x, y, z, level, .5);
      if (axis === 'x') { fr(len + .2, .14, mid, hole.y0, fixed); fr(len + .2, .14, mid, hole.y1, fixed); }
      else { fr(len + .2, .14, fixed, hole.y0, mid); fr(len + .2, .14, fixed, hole.y1, mid); }
    }
  }
}
const DOOR_W = 2.6, DOOR_H = 2.8;
function buildRoom(key) {
  const r = ROOMS[key], w = r.x1 - r.x0, d = r.z1 - r.z0, cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
  if (!r.noFloor) box(w, .2, d, M[r.floor || 'floor'], cx, -.1, cz, level, r.floor ? 3 : 2);
  if (r.open) { // open-air rooms: optional storefront walls, no ceiling
    if (!r.wallH) return; const ex = sd => (r.holes && r.holes[sd] || []).map(o => ({ a0: o.a0, a1: o.a1, y0: 0, y1: o.y1 || r.wallH + 1 }));
    if (!r.sides) { wallRun('x', r.z1, r.x0, r.x1, r.wallH, ex('z1'), 1, M.shop); wallRun('x', r.z0, r.x0, r.x1, r.wallH, ex('z0'), -1, M.shop); }
    wallRun('z', r.x0, r.z0, r.z1, r.wallH, [], -1, M.shop); wallRun('z', r.x1, r.z0, r.z1, r.wallH, [], 1, M.shop);
    return;
  }
  box(w, .2, d, M.ceil, cx, r.h + .1, cz, level, 3);
  if (r.corr) {
    wallRun('z', r.x0, r.z0, r.z1, r.h, [], -1); wallRun('z', r.x1, r.z0, r.z1, r.h, [], 1);
    for (let z = r.z1 - 1; z > r.z0; z -= 2) { box(w, .12, .12, M.beam, cx, r.h - .1, z, level); box(.06, .05, 1.2, M.stripAmber, r.x0 + .18, r.h - .25, z - 1, level); }
    return;
  }
  const win = r.window, doorHole = { a0: -DOOR_W / 2, a1: DOOR_W / 2, y0: 0, y1: DOOR_H };
  const zHoles = side => { const hs = []; const z = side === 'z1' ? r.z1 : r.z0;
    for (const o of Object.values(ROOMS)) if (o.corr && (Math.abs(o.z0 - z) < .01 || Math.abs(o.z1 - z) < .01)) hs.push(doorHole);
    if (win && win.side === side) hs.push({ ...win, glass: true });
    for (const o of (r.holes && r.holes[side]) || []) hs.push({ a0: o.a0, a1: o.a1, y0: 0, y1: o.y1 || DOOR_H }); return hs; };
  wallRun('x', r.z1, r.x0, r.x1, r.h, zHoles('z1'), 1);
  wallRun('x', r.z0, r.x0, r.x1, r.h, zHoles('z0'), -1);
  const xHoles = side => [...(win && win.side === side ? [{ ...win, glass: true }] : []), ...((r.holes && r.holes[side]) || []).map(o => ({ a0: o.a0, a1: o.a1, y0: 0, y1: o.y1 || DOOR_H }))];
  wallRun('z', r.x0, r.z0, r.z1, r.h, xHoles('x0'), -1);
  wallRun('z', r.x1, r.z0, r.z1, r.h, xHoles('x1'), 1);
  // ribs and light strips: industrial, old, patched
  const sm = r.strip === 'red' ? M.stripRed : r.strip === 'cold' ? M.stripCold : M.stripAmber;
  for (let z = r.z1 - 2; z > r.z0 + .5; z -= 3) {
    box(.35, r.h, .35, M.beam, r.x0 + .18, r.h / 2, z, level); box(.35, r.h, .35, M.beam, r.x1 - .18, r.h / 2, z, level);
    box(w, .3, .3, M.beam, cx, r.h - .15, z, level);
  }
  box(.08, .08, d - 1, sm, r.x0 + .4, r.h - .5, cz, level); box(.08, .08, d - 1, sm, r.x1 - .4, r.h - .5, cz, level);
  box(w - 1, .02, .25, M.hazard, cx, .01, r.z1 - .5, level, .5);
}
Object.keys(ROOMS).forEach(buildRoom);
// ---- ceiling fixtures: a lamp housing over every room with a soft cone of light under it. Some are broken and
// stutter. A small pool of real point lights hops to whichever fixtures are nearest Tender, so the flicker lights the room.
const FIX = [], FIXCOL = { amber: 0xffc68a, cold: 0xdcecff, red: 0xff5a40 };
const CONE_GEO = new THREE.ConeGeometry(1, 1, 24, 1, true).translate(0, -.5, 0);
const CONE_VS = 'varying float vY; varying vec3 vN, vV; void main(){ vY = position.y; vec4 mv = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }';
const CONE_FS = `uniform vec3 c; uniform float o; varying float vY; varying vec3 vN, vV;
  void main(){ float f = abs(dot(normalize(vN), normalize(vV))); float a = o * pow(1. + vY, 1.6) * f * f; gl_FragColor = vec4(c, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`;
function lightCone(col, x, y, z, r, h, o = .09, parent = level) {
  const m = new THREE.Mesh(CONE_GEO, new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Color(col) }, o: { value: o } }, vertexShader: CONE_VS, fragmentShader: CONE_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  m.scale.set(r, h, r); m.position.set(x, y, z); m.renderOrder = 5; parent.add(m); return m;
}
const FIXH = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(MISSION.length * 977 + 13);
for (const [key, r] of Object.entries(ROOMS)) {
  if (r.corr || r.open || !r.strip) continue;
  const w = r.x1 - r.x0, d = r.z1 - r.z0, cx = (r.x0 + r.x1) / 2, n = Math.max(1, Math.round(d / 7)), col = FIXCOL[r.strip];
  for (let i = 0; i < n; i++) {
    const z = r.z1 - d * (i + .5) / n, y = r.h - .32;
    box(Math.min(1.1, w * .3), .14, .55, M.beam, cx, y + .1, z, level);
    const pm = new THREE.MeshBasicMaterial({ color: col }); const panel = box(Math.min(.9, w * .25), .04, .4, pm, cx, y, z, level);
    const cone = lightCone(col, cx, y - .02, z, Math.min(2.4, w * .22 + .6), y, r.h > 7 ? .045 : .06);
    const broken = FIXH() < (key === 'engine' || key === 'bunker' || key === 'hull' ? .7 : .28);
    FIX.push({ x: cx, y, z, col: new THREE.Color(col), pm, cone, o0: cone.material.uniforms.o.value, broken, f: 1, next: FIXH() * 3, on: true, room: key });
  }
}
const FIXL = []; for (let i = 0; i < (GFXQ === 'high' ? 2 : GFXQ === 'med' ? 1 : 0); i++) { const l = new THREE.PointLight(0xffffff, 0, 9, 1.6); scene.add(l); FIXL.push(l); }
function fixTick(dt) {
  for (const f of FIX) {
    if (f.broken) { // a dying tube: long stretches on, then a stammer of dropouts
      f.next -= dt; if (f.next <= 0) { f.on = !f.on; f.next = f.on ? (Math.random() < .3 ? rnd(.04, .12) : rnd(.6, 3.5)) : rnd(.03, .18); if (!f.on && Math.random() < .25) f.next = rnd(.5, 1.4); }
      f.f = f.on ? .85 + Math.random() * .15 : .05 + Math.random() * .05;
    } else f.f = .97 + Math.sin(G.t * 31 + f.z) * .03;
    f.pm.color.copy(f.col).multiplyScalar(f.f * 1.6); f.cone.material.uniforms.o.value = f.o0 * f.f;
  }
  if (!FIXL.length) return;
  const near = FIX.filter(f => Math.abs(f.z - player.z) < 16 && Math.abs(f.x - player.x) < 16).sort((a, b) => Math.hypot(a.x - player.x, a.z - player.z) - Math.hypot(b.x - player.x, b.z - player.z));
  FIXL.forEach((l, i) => { const f = near[i]; if (!f) { l.intensity = 0; return; } l.position.set(f.x, f.y - .5, f.z); l.color.copy(f.col); l.intensity = 9 * f.f; });
}
// the room's own light leaks into the ambient: amber holds are warm, cold rooms are blue, red rooms run hot
const ROOMTINT = { amber: new THREE.Color(0xe8c49a), cold: new THREE.Color(0xa8c4ea), red: new THREE.Color(0xe89a88) };
const HEMI0 = { c: null }, _tint = new THREE.Color();
function roomTint(dt) {
  if (!HEMI0.c) HEMI0.c = hemi.color.clone();
  const k = roomKey(player.x, player.z), r = ROOMS[k];
  _tint.copy(HEMI0.c); if (r && r.strip && !(HB && player.z > (HBS.insideZ ?? 0))) _tint.lerp(ROOMTINT[r.strip], .35);
  hemi.color.lerp(_tint, Math.min(1, dt * 2.5));
}
// airlock outer door (the cutter is docked on the other side)
if (OX) box(4.4, 3, .3, M.dark, 0, 1.5, .15, level); if (OX) box(2.2, 2.4, .1, M.hazard, 0, 1.2, -.02, level, .6);

// doors: hatches the hijackers welded, cut open when a room is clear; plus the manual pressure door in c2
const doors = {};
function makeDoor(id, z, open = false, mesh = M.dark) {
  const g = new THREE.Group(); g.position.set(0, 0, z); level.add(g);
  const slab = box(DOOR_W, DOOR_H, .25, mesh, 0, DOOR_H / 2, 0, g); box(DOOR_W, .25, .27, M.hazard, 0, .4, 0, g, .5);
  const glow = box(.5, .06, .28, M.stripRed, 0, 1.9, 0, g);
  const b = { x0: -1.3, x1: 1.3, z0: z - .2, z1: z + .2, on: !open }; blockers.push(b);
  const d = { id, z, g, slab, glow, b, open, y: open ? DOOR_H - .1 : 0, t: open ? DOOR_H - .1 : 0 };
  slab.position.y = DOOR_H / 2 + d.y; doors[id] = d; return d;
}
if (OX) { makeDoor('lock', -4.15); /* the airlock's inner hatch: it cycles open when the briefing ends */ makeDoor('hatch1', -24.2); makeDoor('press', -27, true, mat(null, 0x4b545c, .5, .7)); makeDoor('hatch2', -42.2); makeDoor('hatch3', -59.2); }
function setDoor(id, open) { const d = doors[id]; if (d.open === open) return; d.open = open; d.t = open ? DOOR_H - .1 : 0; d.b.on = !open; d.glow.material = open ? M.screen : M.stripRed; SFX.door(); }
// the galley's door: a slab in hold one's side wall that rises when the hijackers inside come out
const galleyDoor = OX ? (() => { const g = new THREE.Group(); g.position.set(-7, 0, -16.4); level.add(g); const slab = box(.25, 2.6, 1.6, M.dark, 0, 1.3, 0, g); box(.27, .25, 1.6, M.hazard, 0, .4, 0, g, .5);
  const b = { x0: -7.3, x1: -6.7, z0: -17.2, z1: -15.6, on: true }; blockers.push(b); return { open: false, slab, b, set(o) { this.open = o; b.on = !o; this.ty = o ? 2.5 : 0; SFX.door(); }, ty: 0 }; })() : null;
// the hull: plating, ribs, masts, running lights, a long handrail to the aft lock
if (OX) { const hullM = mat(TEX.hull || TEX.wall, 0x8b8f93, .7, .5);
  for (let z = -24; z > -61; z -= 3.2) { box(9.2, .22, .4, M.beam, 44, .11, z, level); }
  for (const x of [39.6, 48.4]) { for (let z = -23; z > -62; z -= 2.4) box(.08, 1, .08, M.beam, x, .5, z, level); box(.06, .06, 40, M.stripAmber, x, 1, -42, level); }
  for (const [x, z, h] of [[41, -30, 5], [47, -44, 7], [40.6, -55, 4]]) { box(.25, h, .25, M.beam, x, h / 2, z, level); box(1.4, .08, .08, M.beam, x, h - .3, z, level); }
  for (const z of [-26, -38, -50]) { const l = box(.25, .25, .25, M.stripRed, 44, .3, z, level); l.userData.blink = true; }
  box(2.4, 2.4, .5, M.dark, 44, 1.2, -23, level); box(1.4, 2, .1, M.stripCold, 44, 1, -22.7, level); // the lock she comes out of
  box(2.4, 2.4, .5, M.dark, 44, 1.2, -61.2, level); box(1.4, 2, .1, M.stripCold, 44, 1, -61.5, level); // the aft lock
  blockers.push({ x0: 42.8, x1: 45.2, z0: -23.3, z1: -22.6 }, { x0: 42.8, x1: 45.2, z0: -61.5, z1: -60.9 }); }
// pressure-door panel
if (OX) { box(.25, .5, .35, M.dark, 1.15, 1.3, -25.6, level); box(.05, .3, .22, M.screen, 1.02, 1.32, -25.6, level); }

// props: crates (loose mass) and static cover
const crates = [];
function crate(x, z, s = 1, stat = false) {
  const m = box(s, s, s, M.crate, x, s / 2, z, level, 1); m.material = M.crate;
  if (stat) { blockers.push({ x0: x - s / 2, x1: x + s / 2, z0: z - s / 2, z1: z + s / 2, y1: s }); return m; }
  const c = { m, s, x, z, y: 0, vx: 0, vy: 0, vz: 0, rot: 0 }; crates.push(c); return c;
}
if (OX) {
[[-4.5, -15], [-3.4, -15.2], [4.8, -20.5], [3.2, -17.5], [-5.5, -21.5]].forEach(([x, z]) => crate(x, z));
crate(-6, -13.2, 1.4, true); crate(6, -23, 1.4, true); crate(6.1, -21.6, 1.4, true);
[[-3, -33], [3.5, -35], [-4.5, -39.5]].forEach(([x, z]) => crate(x, z));
crate(-1.5, -37, 1.3, true); crate(2.2, -38.6, 1.3, true); crate(-4.2, -36.8, 1.6, true); // mid-hold cover for the gunfight (it used to sit in the doorway aft and seal it shut)
[[-5, -48.5], [5.5, -56.5], [-5.8, -57]].forEach(([x, z]) => crate(x, z, .9));

}
// engine core: an obstacle and a set piece
var engine, core, rings = [], consoleM, consoleScr, helm;
if (OX) {
engine = new THREE.Group(); engine.position.set(0, 0, -53); level.add(engine);
core = new THREE.Mesh(new THREE.CylinderGeometry(2, 2.3, 8, 24, 1, true), mat(null, 0x3b4148, .4, .8)); core.position.y = 4; engine.add(core);
for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(2.35, .09, 8, 40), new THREE.MeshBasicMaterial({ color: 0xff6a2a })); r.rotation.x = Math.PI / 2; r.position.y = 1.2 + i * 1.8; engine.add(r); rings.push(r); }
blockers.push({ x0: -2.4, x1: 2.4, z0: -55.4, z1: -50.6 });
consoleM = new THREE.Group(); consoleM.position.set(6.2, 0, -50.5); level.add(consoleM);
box(.9, 1.1, 1.6, M.dark, 0, .55, 0, consoleM); consoleScr = box(.05, .55, 1.3, M.stripRed, -.47, 1.05, 0, consoleM);
blockers.push({ x0: 5.75, x1: 6.65, z0: -51.3, z1: -49.7 });
// bridge: helm and consoles
helm = new THREE.Group(); helm.position.set(0, 0, -70.4); level.add(helm);
box(3.4, .9, .8, M.dark, 0, .45, -.9, helm); box(3.2, .05, .5, M.screen, 0, .93, -.9, helm);
box(.7, .5, .7, M.beam, 0, .25, .3, helm); box(.7, .9, .15, M.beam, 0, .8, .62, helm);
blockers.push({ x0: -1.7, x1: 1.7, z0: -71.7, z1: -70.9 });
for (const sx of [-4.2, 4.2]) { box(.8, 1, 3, M.dark, sx, .5, -68.5, level); box(.05, .4, 2.4, M.screen, sx * .87, 1, -68.5, level); blockers.push({ x0: sx - .4, x1: sx + .4, z0: -70, z1: -67 }); }

}
// ---------------------------------------------------------------- backdrop: space, Harbor, Meridian
const sky = new THREE.Mesh(new THREE.SphereGeometry(1800, 32, 16), new THREE.MeshBasicMaterial({ map: TEX.stars, side: THREE.BackSide, fog: false, depthWrite: false }));
scene.add(sky);
const harbor = new THREE.Group(); scene.add(harbor);
const harborBall = new THREE.Mesh(new THREE.SphereGeometry(420, 48, 32), new THREE.MeshBasicMaterial({ map: TEX.harbor, fog: false }));
harbor.add(harborBall);
const atmo = new THREE.Mesh(new THREE.SphereGeometry(436, 48, 32), new THREE.MeshBasicMaterial({ color: 0xd9c98a, transparent: true, opacity: .16, side: THREE.BackSide, fog: false, blending: THREE.AdditiveBlending, depthWrite: false }));
harbor.add(atmo);
// terminator shading: a dark hemisphere shell
const night = new THREE.Mesh(new THREE.SphereGeometry(421, 48, 32, 0, Math.PI), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .72, fog: false, depthWrite: false }));
harbor.add(night); night.rotation.y = -0.4;
harbor.position.set(900, -380, -250);

const meridian = new THREE.Group(); scene.add(meridian);
const drum = new THREE.Group(); meridian.add(drum);
{
  const R = 30, L = 100; // 6 km x 20 km at 1:200
  const hull = new THREE.Mesh(new THREE.CylinderGeometry(R, R, L, 40, 10, true), new THREE.MeshBasicMaterial({ color: 0x5b636d, fog: false, wireframe: false }));
  drum.add(hull);
  const seams = new THREE.Mesh(new THREE.CylinderGeometry(R + .2, R + .2, L, 40, 10, true), new THREE.MeshBasicMaterial({ color: 0x2a3036, wireframe: true, fog: false })); drum.add(seams);
  const pts = []; for (let i = 0; i < 900; i++) { const a = rnd(0, 7), y = rnd(-L / 2, L / 2); pts.push(Math.cos(a) * (R + .4), y, Math.sin(a) * (R + .4)); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  drum.add(new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xffd08a, size: .7, fog: false })));
  for (const s of [-1, 1]) { const cap = new THREE.Mesh(new THREE.CircleGeometry(R, 40), new THREE.MeshBasicMaterial({ color: 0x3d444c, fog: false, side: THREE.DoubleSide })); cap.position.y = s * L / 2; cap.rotation.x = Math.PI / 2; drum.add(cap); }
  const win = new THREE.Mesh(new THREE.CircleGeometry(9, 32), new THREE.MeshBasicMaterial({ color: 0xbfe6ff, fog: false, side: THREE.DoubleSide })); win.position.y = L / 2 + .1; win.rotation.x = Math.PI / 2; drum.add(win); // the Berth Hall window
  drum.rotation.z = Math.PI / 2; // long axis along X
}
// the Listening: dishes on booms past the aft cap
const dishes = [];
for (let i = 0; i < 8; i++) {
  const a = i / 8 * Math.PI * 2, g = new THREE.Group();
  const boom = new THREE.Mesh(new THREE.CylinderGeometry(.25, .25, 26, 6), new THREE.MeshBasicMaterial({ color: 0x8a939c, fog: false }));
  boom.rotation.z = Math.PI / 2; boom.position.x = -13; g.add(boom);
  const dish = new THREE.Mesh(new THREE.SphereGeometry(5, 16, 8, 0, Math.PI * 2, 0, .9), new THREE.MeshBasicMaterial({ color: 0xd8dde2, fog: false, side: THREE.DoubleSide }));
  dish.rotation.z = Math.PI / 2; dish.position.x = -27; g.add(dish);
  g.position.set(-50, Math.cos(a) * 18, Math.sin(a) * 18); meridian.add(g); dishes.push(g);
}
meridian.position.set(-220, 40, -700); meridian.rotation.y = .35;

sky.visible = harbor.visible = OX || TG || BH || OR; meridian.visible = OX || OR;
if (BH) { harbor.position.set(0, -60, -980); }
if (TG) { harbor.position.set(260, -520, -620); }

// ---------------------------------------------------------------- characters
// Shared pose language (model space; characters face +Z, their left is +X):
//   lArm/rArm [x,y,z]: x<0 swings forward; z>0 raises left arm out, z<0 raises right arm out.
//   lFore/rFore: x<0 bends the forearm forward. lLeg/rLeg x<0 thigh forward; lKnee/rKnee x>0 bends.
//   spine [x,y,z]: x>0 leans forward, y>0 brings right shoulder forward. head likewise. crouch: metres.
const ZERO = () => ({ lArm: [0, 0, 0], rArm: [0, 0, 0], lFore: [0, 0, 0], rFore: [0, 0, 0], lLeg: [0, 0, 0], rLeg: [0, 0, 0], lKnee: [0, 0, 0], rKnee: [0, 0, 0], spine: [0, 0, 0], head: [0, 0, 0], crouch: 0,
  chest: [0, 0, 0], neck: [0, 0, 0], lClav: [0, 0, 0], rClav: [0, 0, 0], lWrist: [0, 0, 0], rWrist: [0, 0, 0], lAnkle: [0, 0, 0], rAnkle: [0, 0, 0], lToe: [0, 0, 0], rToe: [0, 0, 0], lGrip: [.35, .1, .4], rGrip: [.35, .1, .4], hips: [0, 0, 0] });
function blendPose(cur, tgt, k, dt) { const t = 1 - Math.exp(-k * dt); for (const key in tgt) { if (key === 'crouch') cur.crouch = lerp(cur.crouch, tgt.crouch, t); else for (let i = 0; i < 3; i++) cur[key][i] = lerp(cur[key][i], tgt[key][i], t); } }

// feet that stay planted: the walk cycle advances by distance covered, at the stride the leg swing produces
const LEG = .88; // hip to foot, metres
function strideRate(speed) { if (speed < .04) return 0; const amp = .75 * Math.sqrt(Math.min(speed / 5, 1.4)); return Math.PI * speed / Math.max(.3, 2 * LEG * Math.sin(amp)); }
// a blow with weight: a small wind-back, a fast snap to contact, a beat held there, then an unhurried recovery
function blow(k, contact = .35) { if (k < .12) return -.22 * Math.sin(k / .12 * Math.PI * .5); if (k < contact) { const t = (k - .12) / (contact - .12); return -.22 + 1.22 * (1 - Math.pow(1 - t, 3)); }
  if (k < contact + .1) return 1; const t = (k - contact - .1) / (1 - contact - .1); return 1 - t * t * (3 - 2 * t); }
function poseBase(s) {
  // s: {state, t, phase, speed, combo, guard}
  const p = ZERO(), ph = s.phase || 0, sp = clamp(s.speed / 5, 0, 1);
  const guard = s.guard ? 1 : 0;
  // base: idle / run / guard
  if (sp > .05) {
    const a = Math.sin(ph), b = Math.sin(ph + Math.PI), la = .75 * Math.sqrt(Math.min(s.speed / 5, 1.4));
    p.lLeg[0] = -a * la; p.rLeg[0] = -b * la;
    p.lKnee[0] = Math.max(0, Math.sin(ph - 1.4)) * 1.2 * sp + .1; p.rKnee[0] = Math.max(0, Math.sin(ph + Math.PI - 1.4)) * 1.2 * sp + .1;
    p.lArm[0] = a * .55 * sp * (1 - guard * .6) - guard * .4; p.rArm[0] = b * .55 * sp * (1 - guard * .6) - guard * .4;
    p.lFore[0] = -.5 - sp * .5 - guard * 1.1; p.rFore[0] = -.5 - sp * .5 - guard * 1.1;
    p.spine[0] = .12 * sp + .05; p.spine[1] = Math.sin(ph) * .12 * sp; p.crouch = .03 + Math.abs(Math.cos(ph)) * .04 * sp;
  } else {
    const br = Math.sin(s.t * 1.8) * .02;
    p.spine[0] = br + guard * .1; p.head[0] = -br;
    const ws = Math.sin((s.t + ph) * .33); p.spine[2] = ws * .035 * (1 - guard); p.head[2] = -ws * .03;
    p.lArm = [-.1 - guard * .45, 0, .15 + guard * .02]; p.rArm = [-.1 - guard * .45, 0, -.15 - guard * .02];
    p.lFore[0] = -.25 - guard * 1.6; p.rFore[0] = -.25 - guard * 1.75;
    p.lLeg[0] = -.08 * guard; p.rLeg[0] = .12 * guard; p.lKnee[0] = .1 + guard * .15 + Math.max(0, ws) * .14 * (1 - guard); p.rKnee[0] = .1 + guard * .2 + Math.max(0, -ws) * .14 * (1 - guard); p.crouch = guard * .06 + Math.abs(ws) * .012;
    p.lLeg[2] = .04; p.rLeg[2] = -.04;
    p.spine[1] = guard * .25;
  }
  const k = s.k || 0; // 0..1 progress through an action
  switch (s.state) {
    case 'jab': { const e = blow(k, .35); p.crouch = (p.crouch || 0) + Math.max(0, e) * .05;
      p.lArm = [-.4 - e * 1.15, 0, .15 - e * .05]; p.lFore[0] = -1.7 + e * 1.6; p.spine[1] = .25 - e * .55; p.spine[0] = .1 + e * .1; p.rArm = [-.6, 0, -.2]; p.rFore[0] = -1.9; p.lLeg[0] = -.3; p.rLeg[0] = .25; p.lKnee[0] = .3; p.rKnee[0] = .2; p.crouch = .1; break; }
    case 'cross': { const e = blow(k, .35); p.crouch = (p.crouch || 0) + Math.max(0, e) * .05;
      p.rArm = [-.4 - e * 1.2, 0, -.15 + e * .05]; p.rFore[0] = -1.8 + e * 1.7; p.spine[1] = -.2 + e * .85; p.spine[0] = .12 + e * .12; p.lArm = [-.6, 0, .2]; p.lFore[0] = -1.9; p.lLeg[0] = -.35; p.rLeg[0] = .3; p.lKnee[0] = .35; p.rKnee[0] = .25; p.crouch = .12; break; }
    case 'knee': { const e = blow(k, .4); p.crouch = (p.crouch || 0) + Math.max(0, e) * .05;
      p.rLeg[0] = -1.5 * e; p.rKnee[0] = .3 + 1.6 * e; p.lArm = [-1.2 * e - .3, 0, .3]; p.rArm = [-1.2 * e - .3, 0, -.3]; p.lFore[0] = -1.2; p.rFore[0] = -1.2; p.spine[0] = .35 * e; p.head[0] = .2 * e; p.lKnee[0] = .2; break; }
    case 'grapple':
    case 'shove': { const e = blow(k, .3); p.crouch = (p.crouch || 0) + Math.max(0, e) * .05;
      p.lArm = [-.6 - e * 1., 0, .1]; p.rArm = [-.6 - e * 1., 0, -.1]; p.lFore[0] = -1.4 + e * 1.3; p.rFore[0] = -1.4 + e * 1.3; p.spine[0] = .1 + e * .35; p.lLeg[0] = -.5 * e; p.rLeg[0] = .5 * e; p.lKnee[0] = .4; p.rKnee[0] = .1; p.crouch = .12 * e; break; }
    case 'throw': { const e = blow(k, .4); p.crouch = (p.crouch || 0) + Math.max(0, e) * .05;
      p.lArm = [-1.3 + e * .3, 0, .2]; p.rArm = [-1.3 - e * .4, 0, -.2]; p.lFore[0] = -.6; p.rFore[0] = -.3; p.spine = [.15 + e * .25, -.6 + e * 1.4, 0]; p.lLeg[0] = -.4; p.rLeg[0] = .45; p.lKnee[0] = .45; p.rKnee[0] = .2; p.crouch = .14; break; }
    case 'counter': { const e = blow(k, .3); p.crouch = (p.crouch || 0) + Math.max(0, e) * .05;
      p.lArm = [-.9, 0, .6]; p.lFore[0] = -1.6; p.rArm = [-.5 - e * 1.1, 0, -.1]; p.rFore[0] = -1.2 + e * 1.1; p.spine = [.2, -.5 + e * .9, 0]; p.lLeg[0] = .3; p.rLeg[0] = -.4; p.lKnee[0] = .5; p.rKnee[0] = .4; p.crouch = .2; break; }
    case 'charging': { const w = Math.sin(s.t * 30) * .03; p.rArm = [-2.6 + w, 0, -.1]; p.lArm = [-2.5 - w, 0, .1]; p.rFore[0] = -.5; p.lFore[0] = -.5; p.spine = [-.2, .1, 0]; p.lLeg[0] = -.4; p.rLeg[0] = .4; p.lKnee[0] = .5; p.rKnee[0] = .3; p.crouch = .16; break; }
    case 'heavy': { const e = blow(k, .35); p.crouch = (p.crouch || 0) + Math.max(0, e) * .05; p.rArm = [-2.6 + e * 1.9, 0, -.1]; p.lArm = [-2.5 + e * 1.8, 0, .1]; p.rFore[0] = -.4 + e * .3; p.lFore[0] = -.4 + e * .3; p.spine = [-.2 + e * .7, 0, 0]; p.lLeg[0] = -.6; p.rLeg[0] = .5; p.lKnee[0] = .6; p.crouch = .1 + .2 * e; break; }
    case 'takedown': { const e = blow(k, .45); p.crouch = (p.crouch || 0) + Math.max(0, e) * .05;
      p.lArm = [-2.4 * e - .3, 0, .2]; p.rArm = [-2.4 * e - .3, 0, -.2]; p.lFore[0] = -.4; p.rFore[0] = -.4; p.spine[0] = -.2 + e * .8; p.head[0] = .3 * e; p.lLeg[0] = -.6 * e; p.lKnee[0] = .3 + .9 * e; p.rKnee[0] = .5; p.crouch = .1 + .25 * e; break; }
    case 'dodge': p.spine[0] = .5; p.lLeg[0] = -.8; p.rLeg[0] = .4; p.lKnee[0] = 1.2; p.rKnee[0] = .9; p.lArm = [-.8, 0, .4]; p.rArm = [-.8, 0, -.4]; p.lFore[0] = -1.4; p.rFore[0] = -1.4; p.crouch = .35; break;
    case 'hit': { const e = k < .15 ? k / .15 : 1 - (k - .15) / .85 * .8; p.spine[0] = -.5 * e; p.spine[1] = .25 * e; p.head[0] = -.55 * e; p.head[2] = .2 * e; p.lArm = [.3 * e, 0, .5 * e + .1]; p.rArm = [.3 * e, 0, -.5 * e - .1]; p.lFore[0] = -.6; p.rFore[0] = -.6; p.crouch = .1 + .06 * e; p.lKnee[0] = .2 + .2 * e; break; }
    case 'brace': p.lLeg = [0, 0, .25]; p.rLeg = [0, 0, -.25]; p.lKnee[0] = .45; p.rKnee[0] = .45; p.crouch = .22; p.lArm = [-.3, 0, .9]; p.rArm = [-.3, 0, -.9]; p.lFore[0] = -.4; p.rFore[0] = -.4; p.spine[0] = .2; break;
    case 'use': p.rArm = [-1.1, 0, -.1]; p.rFore[0] = -.6; p.spine[0] = .15; break;
    case 'windup': p.rArm = [-2.7, 0, -.2]; p.rFore[0] = -.6; p.spine = [-.15, -.35, 0]; p.lArm = [-.6, 0, .3]; p.lFore[0] = -1.2; p.crouch = .08; break;
    case 'strike': p.rArm = [-.7, 0, -.1]; p.rFore[0] = -.1; p.spine = [.4, .4, 0]; p.lArm = [.2, 0, .3]; p.lLeg[0] = -.5; p.lKnee[0] = .5; p.crouch = .15; break;
    case 'aim': p.rArm = [-1.5, 0, 0]; p.rFore[0] = -.05; p.lArm = [-1.3, 0, -.35]; p.lFore[0] = -.5; p.spine[1] = .15; break;
    case 'float': { const w = Math.sin(s.t * 2.3); p.lArm = [w * .6 - .6, 0, 1.1]; p.rArm = [-w * .6 - .6, 0, -1.1]; p.lLeg[0] = w * .5; p.rLeg[0] = -w * .5; p.lKnee[0] = .8; p.rKnee[0] = .6; p.lFore[0] = -.5; p.rFore[0] = -.5; break; }
    case 'cower': p.crouch = .42; p.spine[0] = .55; p.head[0] = .3; p.lArm = [-2.5, 0, .5]; p.rArm = [-2.5, 0, -.5]; p.lFore[0] = -1.6; p.rFore[0] = -1.6; p.lLeg[0] = -.9; p.rLeg[0] = -.7; p.lKnee[0] = 1.6; p.rKnee[0] = 1.5; break;
    case 'lantern': p.rArm = [-.6, 0, -.15]; p.rFore[0] = -1.1; p.lArm = [-.1, 0, .06]; p.lFore[0] = -.3; break;
    case 'skid': p.spine[0] = -.35; p.lLeg[0] = -.7; p.rLeg[0] = -.2; p.lKnee[0] = .3; p.rKnee[0] = .9; p.lArm = [-.4, 0, .9]; p.rArm = [-.4, 0, -.9]; p.lFore[0] = -.5; p.rFore[0] = -.5; p.crouch = .22; break;
    case 'pant': { const b = Math.sin(s.t * 5) * .05; p.spine[0] = .75 + b; p.head[0] = -.35; p.lArm = [-.9, 0, .25]; p.rArm = [-.9, 0, -.25]; p.lFore[0] = -.2; p.rFore[0] = -.2; p.lKnee[0] = .55; p.rKnee[0] = .55; p.lLeg[0] = -.3; p.rLeg[0] = -.3; p.crouch = .2; break; }
    case 'vault': p.lArm = [-1.1, 0, .5]; p.lFore[0] = -.1; p.rArm = [-.6, 0, -1]; p.rFore[0] = -.5; p.spine = [.25, 0, .45]; p.lLeg = [-.8, 0, .7]; p.rLeg = [-.5, 0, 1]; p.lKnee[0] = 1.1; p.rKnee[0] = .7; p.crouch = .1; break;
    case 'getup': { const e = 1 - k; p.crouch = .5 * e; p.spine[0] = .7 * e; p.lArm = [-.9 * e, 0, .3]; p.rArm = [-.9 * e, 0, -.3]; p.lFore[0] = -.4; p.rFore[0] = -.4; p.lLeg[0] = -1.2 * e; p.lKnee[0] = 1.8 * e; p.rLeg[0] = -.2 * e; p.rKnee[0] = 1.5 * e; break; }
    case 'down': p.lArm = [0, 0, .5]; p.rArm = [-.4, 0, -.7]; p.lKnee[0] = .4; break;
    case 'talk': p.lArm = [-.3, 0, .1]; p.lFore[0] = -1.1 + Math.sin(s.t * 3) * .2; p.rArm = [-.1, 0, -.05]; p.rFore[0] = -.3; break;
  }
  return p;
}

// ---- procedural suited humanoid (hijackers, Cordon troopers, Derya)
const capsule = (r, l, m) => new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 6, 16), m);
// hard-surface shapes for suits: flat-faceted solids turned from a profile (bottom to top), so every edge is a real edge
const HARD_GEO = {};
function facet(key, pts, sides, turn = 0) { if (HARD_GEO[key]) return HARD_GEO[key];
  let g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(r, 1e-4), y)), sides); if (turn) g.rotateY(turn);
  g = g.toNonIndexed(); g.computeVertexNormals(); return HARD_GEO[key] = g; }
// a limb segment: an eight-sided tapered barrel with chamfered ends, the same overall size as the capsule it replaces
const hardSeg = (r, l, m, taper = .84) => { const h = l / 2 + r * .82;
  return new THREE.Mesh(facet(`seg${r},${l},${taper}`, [[r * .5 * taper, -h], [r * taper, -h + r * .3], [r * 1.04, h - r * .55], [r * .92, h - r * .2], [r * .5, h]], 8, Math.PI / 8), m); };
// the torso: wide and flat across the shoulders, cut in hard to the waist
const hardChest = (r, l, m) => { const h = l / 2 + r * .9;
  return new THREE.Mesh(facet(`chest${r},${l}`, [[r * .5, -h], [r * .8, -h + r * .25], [r * .86, -h * .25], [r * 1.12, h * .45], [r * 1.08, h - r * .3], [r * .62, h]], 8, Math.PI / 8), m); };
// the helmet: a panelled dome, flat on top, raked at the back
const hardHelm = m => new THREE.Mesh(facet('helm', [[.001, -.15], [.105, -.142], [.158, -.085], [.176, -.005], [.172, .07], [.138, .135], [.07, .172], [.001, .176]], 10, Math.PI / 10), m);
// a joint: a drum across the hinge
const hardJoint = (r, w, m) => { const g = HARD_GEO[`j${r},${w}`] || (HARD_GEO[`j${r},${w}`] = (() => { let c = new THREE.CylinderGeometry(r, r, w, 10).rotateZ(Math.PI / 2).toNonIndexed(); c.computeVertexNormals(); return c; })()); return new THREE.Mesh(g, m); };

// ---- suit surfaces: one set of canvas maps per kind of suit, shared by everyone who wears it
// cordon: clean plate with piping (Tender before the fall). convict: patched grey issue with a stencilled number.
// work: hijacker and salvager rigs, scuffed and greasy. civ: Lowmarket cloth. Each kind has albedo detail,
// a roughness map (worn edges shine) and a bump map (seams sink in). The base colour still comes from the material.
const SUITTEX = {};
function suitTex(kind, trim) {
  const key = kind + (trim ? 'T' : ''); if (SUITTEX[key]) return SUITTEX[key];
  const N = 256, seed = mulberry((kind.length * 7919 + (trim ? 31 : 0)) | 0), r = (a, b) => a + seed() * (b - a);
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = N; return [c, c.getContext('2d')]; };
  const [ca, a] = mk(), [cr, ro] = mk(), [cb, bu] = mk();
  const base = kind === 'cordon' || kind === 'cloth' ? 236 : kind === 'civ' ? 222 : 214;
  a.fillStyle = `rgb(${base},${base},${base})`; a.fillRect(0, 0, N, N);
  const rgh = trim ? (kind === 'cordon' ? 120 : 150) : kind === 'civ' || kind === 'cloth' ? 225 : kind === 'cordon' ? 160 : 190;
  ro.fillStyle = `rgb(${rgh},${rgh},${rgh})`; ro.fillRect(0, 0, N, N);
  bu.fillStyle = '#808080'; bu.fillRect(0, 0, N, N);
  // mottling, so no two hand-widths of suit catch the light the same way
  const mot = kind === 'cloth' ? .3 : 1; // cloth is one dye lot: the mottling is barely there
  for (let i = 0; i < 500; i++) { const v = r(-1, 1) * mot; a.fillStyle = v > 0 ? `rgba(255,255,255,${.04 * v})` : `rgba(0,0,0,${-.06 * v})`; a.beginPath(); a.arc(r(0, N), r(0, N), r(4, 22), 0, 7); a.fill(); }
  if (kind === 'cloth') { // suit cloth: a fine weave, no hems (the figure's seams are built, not painted)
    for (let y = 0; y < N; y += 2) { a.fillStyle = 'rgba(0,0,0,.022)'; a.fillRect(0, y, N, 1); bu.fillStyle = 'rgba(0,0,0,.12)'; bu.fillRect(0, y, N, 1); }
    for (let x = 0; x < N; x += 3) { a.fillStyle = 'rgba(255,255,255,.015)'; a.fillRect(x, 0, 1, N); }
  } else if (kind === 'civ' && !trim) {
    // cloth: a weave and a hem
    for (let y = 0; y < N; y += 3) { a.fillStyle = 'rgba(0,0,0,.07)'; a.fillRect(0, y, N, 1); bu.fillStyle = 'rgba(0,0,0,.25)'; bu.fillRect(0, y, N, 1); }
    for (let x = 0; x < N; x += 4) { a.fillStyle = 'rgba(255,255,255,.04)'; a.fillRect(x, 0, 1, N); }
    a.fillStyle = 'rgba(0,0,0,.25)'; a.fillRect(0, N * .9, N, 5); bu.fillStyle = '#5a5a5a'; bu.fillRect(0, N * .9, N, 5);
  } else {
    // panel seams: a recessed line with a lit lip on one side
    const rows = trim ? [0, N * .5] : [0, N * .3, N * .62], cols = trim ? [0, N * .25, N * .5, N * .75] : [0, N * .5];
    for (const y of rows) { a.fillStyle = 'rgba(0,0,0,.42)'; a.fillRect(0, y, N, 3); a.fillStyle = 'rgba(255,255,255,.22)'; a.fillRect(0, y + 3, N, 1);
      bu.fillStyle = '#202020'; bu.fillRect(0, y, N, 3); bu.fillStyle = '#b0b0b0'; bu.fillRect(0, y + 3, N, 2); }
    for (const x of cols) { a.fillStyle = 'rgba(0,0,0,.38)'; a.fillRect(x, 0, 2, N); bu.fillStyle = '#202020'; bu.fillRect(x, 0, 2, N); }
    // edge wear: bright, smooth nicks hugging every seam (paint gone, metal or weave showing)
    for (const y of rows) for (let i = 0; i < (kind === 'cordon' ? 40 : 110); i++) {
      const x = r(0, N), yy = y + r(-7, 9), w = r(2, 14), h = r(1, 3);
      a.fillStyle = `rgba(255,250,240,${r(.15, .45)})`; a.fillRect(x, yy, w, h); ro.fillStyle = 'rgba(40,40,40,.6)'; ro.fillRect(x, yy, w, h);
    }
    // scuffs and scratches
    const sc = kind === 'cordon' ? 25 : kind === 'work' ? 110 : 80;
    for (let i = 0; i < sc; i++) { const x = r(0, N), y = r(0, N), L = r(5, 30), an = r(-.6, .6);
      a.strokeStyle = seed() < .5 ? `rgba(255,255,255,${r(.08, .25)})` : `rgba(0,0,0,${r(.1, .3)})`; a.lineWidth = r(.6, 1.6);
      a.beginPath(); a.moveTo(x, y); a.lineTo(x + Math.cos(an) * L, y + Math.sin(an) * L); a.stroke();
      ro.strokeStyle = 'rgba(60,60,60,.5)'; ro.lineWidth = 1; ro.beginPath(); ro.moveTo(x, y); ro.lineTo(x + Math.cos(an) * L, y + Math.sin(an) * L); ro.stroke(); }
    if (trim) { // fasteners along the plate seams
      a.fillStyle = 'rgba(0,0,0,.5)'; bu.fillStyle = '#e0e0e0';
      for (const y of rows) for (let x = 8; x < N; x += 32) { a.beginPath(); a.arc(x, y + 9, 2.4, 0, 7); a.fill(); bu.beginPath(); bu.arc(x, y + 9, 2.4, 0, 7); bu.fill(); }
    }
  }
  if (kind === 'cordon' && !trim) { // service piping and a ring-badge
    a.fillStyle = 'rgba(255,255,255,.35)'; a.fillRect(0, N * .3 + 12, N, 2); a.fillRect(0, N * .3 + 17, N, 1);
    a.strokeStyle = 'rgba(255,255,255,.5)'; a.lineWidth = 2; a.beginPath(); a.arc(N * .78, N * .46, 9, 0, 7); a.stroke(); a.beginPath(); a.arc(N * .78, N * .46, 4, 0, 7); a.stroke();
  }
  if ((kind === 'convict' || kind === 'work') && !trim) {
    // patches stitched over old tears, in whatever material the fab had that week
    for (let i = 0; i < 4; i++) { const x = r(10, N - 60), y = r(10, N - 50), w = r(26, 52), h = r(20, 40), t = seed() < .5;
      a.fillStyle = t ? 'rgba(0,0,0,.2)' : 'rgba(255,255,255,.12)'; a.fillRect(x, y, w, h); bu.fillStyle = '#9a9a9a'; bu.fillRect(x, y, w, h);
      a.fillStyle = 'rgba(0,0,0,.55)'; for (let q = 0; q < w; q += 5) { a.fillRect(x + q, y - 1, 2, 2); a.fillRect(x + q, y + h - 1, 2, 2); } for (let q = 0; q < h; q += 5) { a.fillRect(x - 1, y + q, 2, 2); a.fillRect(x + w - 1, y + q, 2, 2); } }
    // grime pooled low, where the suit meets everything
    const g = a.createLinearGradient(0, N * .55, 0, N); g.addColorStop(0, 'rgba(40,30,15,0)'); g.addColorStop(1, 'rgba(40,30,15,.35)'); a.fillStyle = g; a.fillRect(0, 0, N, N);
  }
  if (kind === 'convict' && !trim) { // the number the Cordon gave you instead of your name
    a.font = 'bold 22px monospace'; a.fillStyle = 'rgba(10,10,10,.6)'; a.textBaseline = 'middle';
    a.fillText('C-' + (4000 + ((seed() * 5000) | 0)), N * .55, N * .46); a.fillText('C-' + (4000 + ((seed() * 5000) | 0)), N * .05, N * .8);
  }
  const t = (c, srgb) => { const x = new THREE.CanvasTexture(c); if (srgb) x.colorSpace = THREE.SRGBColorSpace; x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = 4; return x; };
  return (SUITTEX[key] = { map: t(ca, true), rough: t(cr), bump: t(cb) });
}

// ---- reflections: a small cube of the room around Tender's head, rendered one face at a time over a few frames and
// shared by every visor and hard plate in the scene, so a visor shows the strip lights and the fire you're standing near
// 8-bit, not half-float: a half-float capture can pick up an invalid value (NaN/inf) from something bright in the scene, and
// every suit, visor and puddle that reflects it then renders solid black (seen on Harbor). 8-bit can't store one. Also lighter on phones.
const ENV = { hide: [], rt: new THREE.WebGLCubeRenderTarget(COARSE ? 48 : 64, { type: THREE.UnsignedByteType, colorSpace: THREE.SRGBColorSpace, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), face: 0, tick: 0 };
ENV.cam = new THREE.CubeCamera(.15, 60, ENV.rt);
function envTick() {
  if (SET.refl === false) return;
  if (++ENV.tick % ((MF || LM || SP || HU ? 3 : 1) * (COARSE ? 3 : 2))) return; // open spaces are mostly sky: refresh less
  const c = ENV.cam; if (c.coordinateSystem !== renderer.coordinateSystem) { c.coordinateSystem = renderer.coordinateSystem; c.updateCoordinateSystem(); }
  c.position.set(player.x, (player.y || 0) + 1.6, player.z); c.updateMatrixWorld();
  const vis = player.root.visible; player.root.visible = false; for (const o of ENV.hide) o.visible = false; // the sun and flares would turn every reflection into a lamp
  const prev = renderer.getRenderTarget(), f = ENV.face, mip = ENV.rt.texture.generateMipmaps;
  ENV.rt.texture.generateMipmaps = f === 5 && mip;
  renderer.setRenderTarget(ENV.rt, f); renderer.render(scene, c.children[f]);
  ENV.rt.texture.generateMipmaps = mip;
  renderer.setRenderTarget(prev); player.root.visible = vis; for (const o of ENV.hide) o.visible = true;
  if (f === 5) ENV.rt.texture.needsPMREMUpdate = true;
  ENV.face = (f + 1) % 6;
}

// ---- weather on the suit: rain darkens cloth and turns plate glossy, Harbor grime builds up over a drop
const HUMS = [];
const WX = { wet: 0, grime: 0 };
function suitWeather(dt) {
  let wetT = 0;
  if (HB && typeof HBS !== 'undefined' && HBS.rainMesh) wetT = HBS.rainMesh.visible ? (typeof EVS !== 'undefined' && EVS.stormT > 0 ? 1 : .8) : 0;
  WX.wet += (wetT - WX.wet) * Math.min(1, dt * (wetT > WX.wet ? .45 : .09));
  if (HB && G.phase === 'play' && !(HBS.rainMesh && !HBS.rainMesh.visible && HBS.insideZ !== undefined && player.z < HBS.insideZ)) WX.grime = Math.min(.55, WX.grime + dt / 300);
  for (const h of HUMS) {
    const w = WX.wet, gr = h.isPlayer ? WX.grime + (h.acid || 0) : HB ? .25 : 0;
    if (h.acid) h.acid = Math.max(0, h.acid - dt * .01);
    h.suitMat.color.copy(h.base.suit).lerp(_grimeCol, Math.min(.6, gr)).multiplyScalar(1 - .28 * w);
    h.suitMat.roughness = h.base.sr * (1 - .62 * w); h.suitMat.envMapIntensity = h.base.se + .9 * w;
    h.trimMat.roughness = h.base.tr * (1 - .55 * w); h.trimMat.envMapIntensity = h.base.te + .8 * w;
    if (h.flash > 0 || h.fl0) { h.flash = Math.max(0, (h.flash || 0) - dt * 7); const f = h.flash * h.flash; h.suitMat.emissive.setRGB(f * 1.6, f * (h.isPlayer ? .5 : 1.3), f * (h.isPlayer ? .4 : 1)); h.trimMat.emissive.copy(h.suitMat.emissive); h.fl0 = h.flash > 0; }
  }
}
const _grimeCol = new THREE.Color(0x5c4a26);
// ---- the rest of the skeleton, worked out from the big joints: hands that make fists and open to talk, wrists that
// follow through, a chest that breathes and counter-turns against the hips, collarbones that lift with the arms,
// ankles that keep the feet under her and roll through a step, toes that push off
function poseFor(s) { if (!s.tender) return castPose(s); /* everyone else: 08d */ const own = s.tender && (FMOVES[s.state] || TREACT[s.state]), p = poseDetail(poseBase(own ? { ...s, state: 'idle', speed: 0 } : s), s); return s.tender ? tenderMove(tenderFight(p, s), s) : p; }
// ---- Tender fights like someone who was taught: a bladed stance (left side forward, hips turned away), fists at the jaw,
// chin down, weight on the balls of her feet. Every strike starts from there and goes back there, and the hips drive it:
// they turn through a cross, through the heavy, through the throw. Only she uses this; everyone else keeps the plain guard.
// The out-stroke is blow() (a small wind-back, a snap to contact, a beat held); after the beat she recovers to the stance.
const FSTANCE = { hips: -.42, spine: [.12, .2, 0], head: [.14, .26, 0], lArm: [-1.0, 0, .02], lFore: -1.94, rArm: [-.76, 0, -.12], rFore: -2.18,
  lLeg: [-.24, 0, .1], rLeg: [.22, 0, -.12], lKnee: .32, rKnee: .38, crouch: .09 };
const fmix = (a, b, t) => a + (b - a) * t, fsm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
function fStance(p, s, amt) { const F = FSTANCE, t = s.t || 0, bob = Math.sin(t * 4.6) * .012;
  p.hips[1] = F.hips * amt; p.spine[0] = fmix(p.spine[0], F.spine[0], amt); p.spine[1] = fmix(p.spine[1], F.spine[1], amt);
  p.head[0] = fmix(p.head[0], F.head[0], amt); p.head[1] = fmix(p.head[1], F.head[1], amt);
  for (const k of ['lArm', 'rArm']) for (let i = 0; i < 3; i++) p[k][i] = fmix(p[k][i], F[k][i], amt);
  p.lFore[0] = fmix(p.lFore[0], F.lFore, amt); p.rFore[0] = fmix(p.rFore[0], F.rFore, amt); }
// ---- feet that stay put. In a move the pelvis turns and travels over the feet, not the feet round with the pelvis: the
// stance fixes where each sole sits (root space), a move says how far a foot steps (lStep/rStep, metres, root space; moving
// both back is the same as the weight going forward), how far it pivots on the ball (fYaw), how much the whole footprint
// turns with her (fFree[2]) and how much a leg is the move's own (fFree[0|1]: the knee's rear leg). Then each leg is re-aimed.
const FLEG = { x: .101, th: .37, sh: .415, hip: .86 };
function fRot(v, a, i, j) { const c = Math.cos(a), s = Math.sin(a), x = v[i], y = v[j]; v[i] = x * c - y * s; v[j] = x * s + y * c; }
function legFoot(hips, side, leg, kn) { const v = [0, -(FLEG.th + FLEG.sh * Math.cos(kn)), -FLEG.sh * Math.sin(kn)];
  fRot(v, leg[2], 0, 1); fRot(v, leg[1], 2, 0); fRot(v, leg[0], 1, 2); v[0] += side * FLEG.x; fRot(v, hips[2], 0, 1); fRot(v, hips[1], 2, 0); fRot(v, hips[0], 1, 2); return v; }
function legAim(hips, crouch, side, kn, ps, X, Z) { const v = [X, -(FLEG.hip - crouch), Z]; fRot(v, -hips[0], 1, 2); fRot(v, -hips[1], 2, 0); fRot(v, -hips[2], 0, 1); v[0] -= side * FLEG.x;
  const T = FLEG.th, Sh = FLEG.sh, d2 = v[0] * v[0] + v[1] * v[1] + v[2] * v[2]; kn = Math.max(kn, Math.acos(clamp((d2 - T * T - Sh * Sh) / (2 * T * Sh), -1, 1))); // never longer than the way down to the floor
  const A = T + Sh * Math.cos(kn), B = Sh * Math.sin(kn), cp = Math.cos(ps), sn = Math.sin(ps);
  const ph = Math.asin(clamp((v[0] + B * sn) / (A * cp), -1, 1)), a = A * Math.cos(ph), b = A * Math.sin(ph) * sn + B * cp;
  return [Math.asin(clamp(-v[2] / Math.hypot(a, b), -1, 1)) - Math.atan2(b, a), ps, ph, kn]; }
let _fFeet = null;
function fPlant(p) { const F = FSTANCE; if (!_fFeet) _fFeet = [legFoot([0, F.hips, 0], 1, F.lLeg, F.lKnee), legFoot([0, F.hips, 0], -1, F.rLeg, F.rKnee)];
  const rot = p.fFree[2];
  for (const [i, side, L, K, S] of [[0, 1, 'lLeg', 'lKnee', 'lStep'], [1, -1, 'rLeg', 'rKnee', 'rStep']]) { const free = clamp(p.fFree[i], 0, 1); if (free >= 1) continue;
    const f = [..._fFeet[i]]; if (rot) fRot(f, rot, 2, 0);
    const aim = legAim(p.hips, p.crouch, side, p[K][0], F.hips + rot + p.fYaw[i] - p.hips[1], f[0] + p[S][0], f[2] + p[S][2]);
    for (let j = 0; j < 3; j++) p[L][j] = fmix(aim[j], p[L][j], free); p[K][0] = fmix(aim[3], p[K][0], free); } }
const FKEYS = ['lStep', 'rStep', 'fYaw', 'fFree'];
function fFeetInit(p) { for (const k of FKEYS) p[k] = [0, 0, 0]; }
// a strike's shape at e (-.22 wound back, 0 stance, 1 contact); pieces it doesn't name stay in the stance.
// g is the out-stroke (0..1), u the wind-back (0..1).
const FMOVES = {
  // the jab: the lead hand straight out and back along the same line, a half step in on the lead foot, the lead
  // shoulder up over her chin and the rear fist parked on her jaw
  jab: (p, e) => { const g = Math.max(0, e), u = Math.max(0, -e) / .22;
    p.hips[1] = -.42 - .16 * e; p.spine[1] = .2 - .42 * e; p.spine[0] = .12 + .1 * g; p.spine[2] = -.05 * g; p.head[1] = .26 + .32 * e; p.head[0] = .2; p.head[2] = .04 * g;
    p.lArm = [-.98 - .8 * e, 0, .02 + .66 * e]; p.lFore[0] = -2.02 + 1.97 * e; p.lClav[2] = .16 * g; p.lWrist = [-.05, 0, -.35 * g]; // the fist turns over as it lands
    p.rArm = [-.86, 0, -.06]; p.rFore[0] = -2.4;
    p.lStep[2] = .05 * g + .02 * u; p.rStep[2] = -.06 * g + .02 * u; p.lKnee[0] = .32 + .12 * g; p.rKnee[0] = .38 - .04 * g; p.crouch = .09 + .025 * g + .01 * u; p.rHeel = .3 * g; },
  // the cross: the rear heel turns out and the hips go through, the weight goes onto the front foot, the rear shoulder
  // comes up to cover her chin and the lead hand comes home to her face
  cross: (p, e) => { const g = Math.max(0, e), u = Math.max(0, -e) / .22;
    p.hips[1] = -.42 - .1 * u + .76 * g; p.spine[1] = .2 - .06 * u + .26 * g; p.spine[0] = .12 + .18 * g; p.spine[2] = -.08 * g; p.head[1] = .26 - .66 * g; p.head[0] = .22; p.head[2] = .06 * g;
    p.rArm = [-.82 - .92 * e, 0, -.1 - .55 * e]; p.rFore[0] = -2.32 + 2.27 * e; p.rClav[2] = -.18 * g; p.rWrist = [-.05, 0, .35 * g];
    p.lArm = [-1.04, 0, .14]; p.lFore[0] = -2.4;
    p.lStep[2] = p.rStep[2] = .03 * u - .1 * g; p.fYaw[1] = .6 * g; p.fYaw[0] = .08 * g;
    p.rKnee[0] = .38 + .16 * g; p.lKnee[0] = .32 + .16 * g; p.crouch = .09 + .05 * g; p.rHeel = g; },
  // the knee: both hands up for the back of his head, then a haul down onto the knee as the hips drive through;
  // she leans back off it, up on the ball of the standing foot
  knee: (p, e) => { const g = Math.max(0, e), reach = e < 0 ? 1 : 1 - g;
    p.hips[1] = -.42 + .42 * g; p.hips[0] = -.24 * g; p.spine[0] = .12 + .14 * reach - .16 * g; p.spine[1] = .2 * (1 - g); p.spine[2] = -.04 * g; p.head = [.28 + .08 * g, .26 * (1 - g), 0];
    p.lArm = [fmix(-.6, -1.75, reach), 0, fmix(.34, .08, reach)]; p.rArm = [fmix(-.6, -1.75, reach), 0, fmix(-.34, -.08, reach)]; p.lFore[0] = p.rFore[0] = fmix(-1.15, -.6, reach);
    p.rLeg = [.22 - 1.95 * g, 0, -.02]; p.rKnee[0] = .38 + 1.75 * g; p.fFree[1] = Math.min(1, g * 3);
    p.lStep[0] = -.03 * g; p.lStep[2] = -.06 * g; p.lKnee[0] = .32 - .2 * g; p.crouch = .09 - .06 * g; p.lHeel = g; p.rPoint = g; },
  // the shove: hands drawn in to her chest and the knees sinking, then the legs and the hips put him away: a step in
  // on the lead foot, the rear leg driving straight, both arms out
  shove: (p, e) => { const g = Math.max(0, e), u = Math.max(0, -e) / .22;
    p.hips[1] = -.42 + .42 * g; p.spine[0] = .12 - .05 * u + .3 * g; p.spine[1] = .2 * (1 - g); p.head = [.1 + .06 * g, .26 * (1 - g), 0];
    for (const [A, F, z] of [['lArm', 'lFore', .06], ['rArm', 'rFore', -.06]]) { p[A] = [e < 0 ? -.95 + .4 * u : -.95 - .6 * g, 0, z]; p[F][0] = e < 0 ? -2.1 - .25 * u : -2.1 + 1.95 * g; }
    p.lStep[2] = .03 * u + .06 * g; p.rStep[2] = .03 * u - .12 * g; p.fYaw[1] = .35 * g;
    p.lKnee[0] = .32 + .1 * u + .2 * g; p.rKnee[0] = .38 + .1 * u - .18 * g; p.crouch = .09 + .05 * u + .07 * g; p.rHeel = g; },
  // the throw: she turns away first, then turns in under him, the hips dropping and the whole footprint swinging round
  // with her; the lead hand hauls him to her hip and the rear arm drives him across her
  throw: (p, e) => { const g = Math.max(0, e);
    p.hips[1] = -.42 + 1.3 * e; p.spine = [.16 + .18 * g, .2 + .3 * e, -.12 * g]; p.head = [.12, .26 - .9 * e, 0];
    p.lArm = [-1.35 + .65 * e, 0, .12 + .3 * e]; p.lFore[0] = -.9 - .9 * e;
    p.rArm = [-1.3 - .2 * e, 0, -.15 + .65 * e]; p.rFore[0] = -.7 + .5 * e;
    p.fFree[2] = .6 * g; p.fYaw[0] = .25 * g; p.fYaw[1] = .3 * g; p.rStep[2] = .06 * g; p.lStep[2] = -.04 * g;
    p.lKnee[0] = .45 + .12 * g; p.rKnee[0] = .45 + .14 * g; p.crouch = .13 + .09 * g; p.rHeel = Math.max(0, e); },
  // the counter: already off the line (dropped and leaning out to her right, the lead forearm turning his arm away),
  // then up out of it with the rear hand rising through the middle, an uppercut, the hips turning it in
  counter: (p, e) => { const g = Math.max(0, e), u = Math.max(0, -e) / .22, sl = e < 0 ? 1 : 1 - .75 * g;
    p.hips[1] = -.52 - .06 * u + .78 * g; p.spine = [.22 - .06 * g, -.12 + .52 * g, .22 * sl - .06 * g]; p.head = [.12 + .06 * g, .22 - .44 * g, -.12 * sl];
    p.lArm = [-1.32, 0, .3 - .08 * g]; p.lFore[0] = -1.6;
    p.rArm = [-.25 - 1.0 * g + .08 * u, 0, -.18 + .1 * g]; p.rFore[0] = -1.8 + .14 * g; p.rClav[2] = -.1 * g; p.rWrist = [.1, 0, .5];
    p.lStep[0] = p.rStep[0] = .06 * sl; p.lStep[2] = p.rStep[2] = -.04 * g;
    p.lKnee[0] = .32 + .14 * sl; p.rKnee[0] = .38 + .26 * sl; p.crouch = .09 + .12 * sl; p.rHeel = .8 * g; p.fYaw[1] = .4 * g; },
  // held back: turned away over the back foot, weight on it, the rear fist cocked by her ear
  charging: (p, e, s) => { const w = Math.sin((s.t || 0) * 30) * .025;
    p.hips[1] = -.72; p.spine = [.04, -.32, .08]; p.head = [.12, .78, 0]; p.rArm = [-.55 + w, 0, -1.2]; p.rFore[0] = -2.05; p.lArm = [-1.25 - w, 0, .16]; p.lFore[0] = -1.3;
    if (!s.moving) { p.lKnee[0] = .22; p.rKnee[0] = .6; p.lStep[2] = p.rStep[2] = .06; p.fYaw[1] = -.2; } p.crouch = .16; },
  // the heavy, from loaded: hips first, then the shoulder, then the fist, which goes up and over the top and down
  // through him, the weight thrown onto the lead leg and the back foot turning right through
  heavy: (p, e) => { const g = Math.max(0, e), u = e < 0 ? -e / .22 : 0, gh = Math.min(1, g * 1.5), gs = Math.min(1, g * 1.25);
    p.hips[1] = -.72 - .12 * u + 1.02 * gh; p.spine = [.04 + .44 * gs, -.32 - .1 * u + .66 * gs, .08 - .28 * gs]; p.head = [.12 + .12 * g, .78 + .1 * u - 1.16 * gs, .05 * g];
    p.rArm = [-.55 - 1.4 * g - .6 * Math.sin(Math.PI * g), 0, -1.2 - .15 * u + .55 * g]; p.rFore[0] = -2.05 + 1.9 * g; p.rClav[2] = -.22 * g; p.rWrist = [-.05, 0, .35 * g];
    p.lArm = [-1.25 + .25 * g, 0, .16]; p.lFore[0] = -1.3 - 1.08 * g;
    p.lStep[2] = p.rStep[2] = .06 + .02 * u - .22 * gh; p.fYaw[1] = -.2 + .85 * gh; p.fYaw[0] = .1 * g;
    p.lKnee[0] = .22 + .4 * g; p.rKnee[0] = .6 - .14 * g; p.crouch = .16 + .07 * g; p.rHeel = g; },
  // the takedown: a dip, then a level change and a shot: a long step in on the lead foot, the rear leg driving out
  // straight behind, low, head up, arms round his middle
  takedown: (p, e) => { const g = Math.max(0, e), u = Math.max(0, -e) / .22;
    p.hips[1] = -.42 + .42 * g; p.spine = [.12 + .63 * g, .2 * (1 - g), 0]; p.head = [.14 - .5 * g, .26 * (1 - g), 0];
    p.lArm = [-1.0 + .2 * g, 0, .02 - .3 * g]; p.rArm = [-.76 - .04 * g, 0, -.12 + .4 * g]; p.lFore[0] = -2.02 + 1.12 * g; p.rFore[0] = -2.32 + 1.42 * g;
    p.lStep[2] = .12 * g + .02 * u; p.rStep[2] = -.22 * g + .02 * u; p.fYaw[1] = .3 * g;
    p.lKnee[0] = .32 + .12 * u + 1.1 * g; p.rKnee[0] = .38 + .12 * u + .12 * g; p.crouch = .09 + .07 * u + .3 * g; p.rHeel = g; },
};
FMOVES.grapple = FMOVES.shove;
// the context moves ride on a counter or a throw (engine/16 specialMove) but don't look like one
const FSPECIAL = {
  // reversal: he's charging; she steps off the line to her left and turns, both hands on him, helping him past
  reversal: (p, e) => { const g = Math.max(0, e);
    p.hips[1] = -.42 + .9 * g; p.spine = [.18 + .06 * g, .2 + .2 * g, -.12 * g]; p.head = [.12, .26 - .7 * g, 0];
    p.lArm = [-1.0 - .45 * g, 0, .02 - .1 * g]; p.lFore[0] = -1.94 + 1.4 * g; p.rArm = [-.76 - .5 * g, 0, -.12 - .1 * g]; p.rFore[0] = -2.18 + 1.5 * g;
    p.lStep[0] = .14 * g; p.rStep[0] = -.1 * g; p.lStep[2] = .04 * g; p.fYaw[0] = .55 * g; p.fYaw[1] = .45 * g;
    p.lKnee[0] = .32 + .16 * g; p.rKnee[0] = .38 + .06 * g; p.crouch = .09 + .06 * g; p.rHeel = .6 * g;
    p.lGrip = [fmix(.97, .1, g), fmix(.12, .6, g), fmix(.95, .15, g)]; p.rGrip = [...p.lGrip]; p.lWrist = [.2 * g, 0, 0]; p.rWrist = [.2 * g, 0, 0]; }, // open hands on him
  // disarm: inside the swing, both hands on his forearm, and a turn of her whole body twists the bar out of his hand
  disarm: (p, e) => { const g = Math.max(0, e);
    p.hips[1] = -.5 + .6 * g; p.spine = [.2 + .1 * g, -.1 + .55 * g, .06]; p.head = [.2 + .06 * g, .2 - .45 * g, 0];
    p.lArm = [-1.7 + .7 * g, 0, .12 - .22 * g]; p.lFore[0] = -.6 - .3 * g; p.lWrist = [0, 0, -.6 * g]; // caught high, then hauled down and across to her hip
    p.rArm = [-1.4 + .8 * g, 0, -.06 - .1 * g]; p.rFore[0] = -.8 - .2 * g; p.rWrist = [0, 0, .7 * g];
    p.lStep[2] = p.rStep[2] = -.05 * g; p.fYaw[1] = .3 * g; p.lKnee[0] = .32 + .1 * g; p.rKnee[0] = .38 + .08 * g; p.crouch = .12 + .05 * g; p.rHeel = .5 * g; },
  // wall slam: low, the lead shoulder in and a forearm across him, the rear leg driving straight: the wall does the rest
  wallslam: (p, e) => { const g = Math.max(0, e), u = Math.max(0, -e) / .22;
    p.hips[1] = -.42 - .22 * g; p.spine = [.12 + .36 * g, .2 - .28 * g, -.04 * g]; p.head = [.24, .26 + .2 * g, 0];
    p.lArm = [-1.0 - .42 * g, 0, .02 + .3 * g]; p.lFore[0] = -1.94 + .38 * g; p.rArm = [-.76 - .5 * g, 0, -.12 + .02 * g]; p.rFore[0] = -2.18 + .5 * g;
    p.lStep[2] = .02 * u - .1 * g; p.rStep[2] = .02 * u - .26 * g; p.fYaw[1] = .25 * g;
    p.lKnee[0] = .32 + .06 * u + .26 * g; p.rKnee[0] = .38 + .06 * u - .22 * g; p.crouch = .09 + .04 * u + .1 * g; p.rHeel = g; },
};
const FCONTACT = { jab: .34, cross: .36, knee: .4, shove: .3, grapple: .32, throw: .44, counter: .24, heavy: .42, takedown: .48 };
// which context move a counter or a throw is (the pose call can say; in play it's read off her, kept until the move ends,
// since resolving the blow clears it)
const _fSp = { st: null, sp: null };
function fSpecial(s) { if ('special' in s) return s.special || null; let P = null; try { P = player; } catch (err) { return null; }
  if (!P || P.state !== s.state || !['counter', 'throw'].includes(s.state)) { _fSp.st = _fSp.sp = null; return null; }
  if (P.special) { _fSp.st = P.state; _fSp.sp = P.special; } return _fSp.st === s.state ? _fSp.sp : null; }
// ---- taking it: Tender's own hit and get-up, a fighter's. Hit: the shell (gloves to her temples, chin behind the lead
// shoulder), the head going with it, the weight rocking back onto the rear foot; then the guard again. Get-up: off the
// ground onto one knee with the guard hand already up, a push off the knee, and up into the stance.
const TREACT = {
  hit: (p, k) => { const e = k < .15 ? Math.sin(k / .15 * Math.PI * .5) : 1 - fsm((k - .15) / .85);
    p.head = [.14 - .42 * e, .26 + .34 * e, .14 * e]; p.spine = [.12 - .2 * e, .2 - .32 * e, .1 * e];
    p.lArm = [-1.0 - .2 * e, 0, .02 + .14 * e]; p.lFore[0] = -1.94 - .42 * e; p.rArm = [-.76 - .26 * e, 0, -.12 - .1 * e]; p.rFore[0] = -2.18 - .3 * e;
    p.lStep[2] = p.rStep[2] = .08 * e; p.lKnee[0] = .32 - .04 * e; p.rKnee[0] = .38 + .22 * e; p.crouch = .09 + .05 * e; p.lHeel = .35 * e; },
  getup: (p, k) => { const r = fsm((k - .18) / .62), kn = 1 - r;
    p.lLeg = [-1.25, 0, .1]; p.rLeg = [.15, 0, -.1]; p.fFree[0] = p.fFree[1] = kn; p.lKnee[0] = fmix(1.45, .32, r); p.rKnee[0] = fmix(1.75, .38, r); p.crouch = fmix(.45, .09, r);
    p.spine = [fmix(.5, .12, r), fmix(.1, .2, r), 0]; p.head = [fmix(-.25, .14, r), fmix(.15, .26, r), 0];
    p.lArm = [fmix(-1.1, -1.0, r), 0, fmix(.1, .02, r)]; p.lFore[0] = fmix(-2.1, -1.94, r);
    const push = fsm(k / .35) * kn; p.rArm = [fmix(-.55, -.76, r), 0, fmix(-.05, -.12, r)]; p.rFore[0] = fmix(-.9, -2.18, r) - .25 * push; p.rHeel = kn; },
};
function tenderFight(p, s) { const st = s.state, k = s.k || 0, sp = clamp((s.speed || 0) / 5, 0, 1), R = TREACT[st], spc = fSpecial(s);
  const fight = !!(s.guard || FMOVES[st] || R);
  if (!fight || ['dodge', 'down', 'ragdoll', 'vault', 'skid', 'pant', 'use', 'talk', 'float', 'brace'].includes(st)) return p;
  const still = 1 - clamp(sp * 2.5, 0, 1); // the blade is a standing thing: on the move it mostly squares up, so the legs don't crab
  fStance(p, s, 1); p.hips[1] *= .3 + .7 * still;
  if (still > .5 || FMOVES[st] || R) { const F = FSTANCE, b = Math.sin((s.t || 0) * 4.6); p.lLeg[0] = F.lLeg[0]; p.rLeg[0] = F.rLeg[0]; p.lLeg[2] = F.lLeg[2]; p.rLeg[2] = F.rLeg[2];
    p.lKnee[0] = F.lKnee + b * .02; p.rKnee[0] = F.rKnee - b * .02; p.crouch = F.crouch + Math.abs(b) * .012; }
  if (R) { fFeetInit(p); R(p, k); p.lGrip = [.97, .12, .95]; p.rGrip = [.97, .12, .95]; p.lWrist = [-.05, 0, 0]; p.rWrist = [-.05, 0, 0]; fPlant(p); }
  const M = (FMOVES[st] && FSPECIAL[spc]) || FMOVES[st]; if (M) { s.moving = sp > .1; const c = FCONTACT[st] || .35; fFeetInit(p);
    if (st === 'charging') M(p, 0, s);
    else { const e = blow(Math.min(k, c + .1), c), base = JSON.parse(JSON.stringify(p)); M(p, e, s);
      if (k > c + .1) { const r = (k - c - .1) / (1 - c - .1), q = r * r * (3 - 2 * r), hit = JSON.parse(JSON.stringify(p)); // after the beat, home to the stance
        for (const key in base) { if (key === 'crouch') p.crouch = fmix(hit.crouch, base.crouch, q); else if (Array.isArray(base[key])) for (let i = 0; i < 3; i++) p[key][i] = fmix(hit[key][i], base[key][i], q); }
        for (const h of ['lHeel', 'rHeel', 'rPoint']) if (p[h]) p[h] *= 1 - q; } }
    if (!(st === 'charging' && s.moving)) fPlant(p); }
  for (const key of FKEYS) delete p[key];
  // feet: keep the soles level under the new leg angles; a heel that comes up rolls onto the ball of the foot
  for (const [L, K, A, T, H] of [['lLeg', 'lKnee', 'lAnkle', 'lToe', 'lHeel'], ['rLeg', 'rKnee', 'rAnkle', 'rToe', 'rHeel']]) { const flat = -(p[L][0] + p[K][0]) * .85, hl = p[H] || 0;
    p[A] = [flat + .55 * hl, 0, -p[L][2] * .6]; p[T] = [Math.max(0, -flat) * .4 + .5 * hl, 0, 0]; }
  if (p.rPoint) { p.rAnkle[0] = .55 * p.rPoint + p.rAnkle[0] * (1 - p.rPoint); p.rToe[0] = 0; }
  // the chest follows the spine's turn, the neck carries some of the head's
  p.chest[1] = p.spine[1] * .3; p.neck = [p.head[0] * .35, p.head[1] * .35, p.head[2] * .3];
  delete p.lHeel; delete p.rHeel; delete p.rPoint; return p; }
function poseDetail(p, s) {
  const st = s.state, ph = s.phase || 0, sp = s.speed || 0, t = s.t || 0, run = Math.min(1, sp / 4), moving = sp > .2 && (st === 'idle' || st === 'run');
  const fist = ['jab', 'cross', 'heavy', 'charging', 'takedown', 'counter', 'strike', 'windup', 'brace', 'knee'].includes(st) || s.guard;
  const open = ['talk', 'shove', 'grapple', 'vault', 'float', 'cower', 'dodge', 'getup', 'skid', 'hit'].includes(st);
  const g = fist ? .97 : open ? .1 : .34 + Math.sin(t * .7) * .04;
  p.lGrip = [g, open ? .6 : .12, fist ? .95 : open ? .15 : .45]; p.rGrip = [s.weapon ? .95 : g, open ? .6 : .12, fist || s.weapon ? .95 : open ? .15 : .45];
  if (st === 'talk') { p.rWrist = [-.2, Math.sin(t * 3) * .4, .3]; p.lWrist = [.1, 0, -.2 + Math.sin(t * 2.4) * .3]; }
  else if (fist) { p.lWrist = [-.05, 0, 0]; p.rWrist = [-.05, 0, 0]; }
  else { p.lWrist = [.18 + run * .1, 0, .12]; p.rWrist = [.18 + run * .1, 0, -.12]; }
  const breath = Math.sin(t * 1.7) * (st === 'pant' ? .06 : .02);
  p.chest = [breath + p.spine[0] * .25, -Math.sin(ph) * .14 * run + p.spine[1] * .3, 0];
  p.lClav = [0, 0, Math.max(0, -p.lArm[0] - 1.5) * .3 + Math.max(0, p.lArm[2] - .8) * .2]; p.rClav = [0, 0, -Math.max(0, -p.rArm[0] - 1.5) * .3 - Math.max(0, -p.rArm[2] - .8) * .2];
  p.neck = [p.head[0] * .35, p.head[1] * .35, p.head[2] * .3];
  for (const [L, K, A, T] of [['lLeg', 'lKnee', 'lAnkle', 'lToe'], ['rLeg', 'rKnee', 'rAnkle', 'rToe']]) {
    const flat = -(p[L][0] + p[K][0]) * .85; // keep the sole level under her
    if (moving) { const sw = Math.sin(ph + (L === 'lLeg' ? 0 : Math.PI)); p[A] = [flat * .4 - sw * .32 * run, 0, 0]; p[T] = [Math.max(0, sw) * .55 * run, 0, 0]; }
    else { p[A] = [flat, 0, -p[L][2] * .6]; p[T] = [Math.max(0, -flat) * .4, 0, 0]; } }
  return p;
}
// ---------------------------------------------------------------- Tender's movement layer
// Runs after tenderFight, for Tender only (other figures keep the shared poseBase locomotion). Takes the pose and the
// pose state (s: state, speed, phase, t, k, guard, mv, ...) and returns the pose.
// She moves like someone trained, in a heavy suit: short quick steps, knees soft, feet that stay where she puts them.
// The legs are placed, not swung: each foot follows a path over the floor (planted and sweeping back at her speed while
// it carries her, lifted and brought through while it doesn't) and a two-bone solve turns that into hip, knee and ankle.
// The pelvis turns with the swinging leg and drops on that side; the shoulders turn against it; the arms answer the legs;
// the head stays level and looks where she's going. In a fight she doesn't jog with her hands up: she squares up to one
// opponent (tenderFace) and steps and drags in her stance, forward, back or to either side, the foot nearest the way she's going
// first (tmStepTick: each foot is planted at a spot on the floor and stays there until its next step). The skid, the stop, catching her breath, the roll and the vault live here too.
// s.mv comes from tenderMoveTick (37), once a frame: { v: real speed, spr: sprint build 0..1, settle, vk, rolling }.
const TMOVE = {
  step: [.26, .2],           // metres per step = step[0] + step[1] * speed: compact, quick steps
  duty: [.58, .37, .31],      // share of a stride each foot is on the floor: walk, run, flat-out
  lift: [.07, .19, .3],      // how high the swinging foot comes up (m): walk, run, sprint (heel up under her)
  crouch: [.025, .07, .1],   // knees soft: walk, run, sprint (heavy suit, low centre)
  bob: [.022, .03, .04],     // hips: highest mid-stride at a walk, lowest as the foot takes her weight at a run
  lean: [.05, .15, .32],     // trunk pitched into the run
  twist: [.1, .08, .1],      // pelvis turns with the leg that swings
  counter: [.07, .12, .17],  // shoulders turn against it
  arm: [.26, .5, .85],       // arm swing (rad), tied to the stride
  fore: [-.38, -1.38, -1.62],// elbow bend
  sway: .035,                // the pelvis drops on the side that swings
  // guard footwork: step and drag, whichever way she goes. step: metres per shuffle = step[0] + step[1] * speed; air: share of a shuffle each foot is lifted
  // (slow, fast); lift (slow, fast); gap: the second foot goes this share of a shuffle after the first; near: the closest the feet come along the line of
  // travel; crouch (slow, fast); run: above run[0] m/s, going within run[2] rad of where she faces, she runs with her guard up (back to footwork below run[1])
  shuffle: { step: [.15, .17], air: [.38, .52], lift: [.04, .075], gap: .44, near: .07, crouch: [.09, .15], run: [2.7, 2.3, .5], turn: .42, fix: .07 },
  guardPace: .8,             // top speed in a fight when not sprinting, as a share of her running speed (37)
  // squaring up (37, tenderFace): in a fight, below a sprint, her body stays toward one opponent. in/out: metres to take one up and to let him go;
  // dwell: how long her strike has to be aimed at someone else before she turns to him (s); turn, rate: how fast she turns (per s, and at most rad/s);
  // side, back: her pace going sideways and backwards, as a share of going forward; hop: a dodge further round than this from where she faces is a
  // leap back with her guard up, not a roll (rad)
  face: { in: 4.5, out: 6, dwell: .25, turn: 12, rate: 9, side: .94, back: .88, hop: 2 },
  blend: 36,                 // how fast the rig follows the pose while she moves (37); high keeps the feet planted
  lead: 1,                   // the gait runs this share of the rig's lag ahead, so what lands on the rig is on time
  bank: .03, bankMax: .13,   // whole-body lean into turns (37): per (rad/s x m/s), capped
  // the dodge roll, over the right shoulder and down across the back to the left hip. from/to: the share of the dodge spent turning over (37);
  // turn: how far she turns that shoulder into it (rad); tip: how much that side is dropped
  roll: { from: .08, to: .78, turn: .8, tip: .42 },
  // the vault: hips this far over the top (m), never lower than hipMin; feet this far over it; the hand this far in from the near edge and this far out to her left;
  // room: how far before and beyond the cover she takes off and lands (plus ahead seconds of her speed on the way in)
  vault: { hips: .24, hipMin: .8, feet: .16, hand: [.24, .3], room: .73, ahead: .07 },
};
window.TMOVE = TMOVE; // tuning from the console: TMOVE.blend = 30 and so on
const tmS = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const tmScale = () => (typeof player !== 'undefined' && player.h && player.h.scale) || 1.03;
function tenderStep(v) { return TMOVE.step[0] + TMOVE.step[1] * v; }
function tenderStepRate(v) { return v < .04 ? 0 : Math.PI * v / tenderStep(v); } // phase per second: 2π per two steps
// one foot's path. c: this foot's clock (0 = it leaves the floor), air: share of the cycle it's lifted, L: ground covered per
// cycle. z: metres ahead of the hip; y: lift; u: progress through the swing or through the stance
function tmFoot(c, air, L, lift, run) { c -= Math.floor(c); const sw = c < air; let f = 1, y = 0, u;
  if (sw) { u = c / air; const e = run ? Math.pow(u, 1 + .3 * run) : u; f = e * e * (3 - 2 * e); y = lift * Math.sin(Math.PI * Math.pow(u, 1 - .3 * run)); }
  else u = (c - air) / (1 - air);
  return { z: L * (f - c - (.5 - air / 2)), y, sw, u }; }
// hip-knee-ankle from where the ankle should be (z ahead, y up, metres) at this hip drop; pitch tips the foot (+ toe down)
function tmLeg(p, side, z, y, crouch, pitch, toe, lat = 0) { const SC = tmScale(), T = FIG.thigh, S = FIG.shin, ya = FIG.hip - T - S;
  let tz = z / SC, ty = ya + y / SC - (FIG.hip - crouch), d = Math.hypot(tz, ty); const dm = (T + S) * .995; if (d > dm) { tz *= dm / d; ty *= dm / d; d = dm; }
  const knee = Math.PI - Math.acos(clamp((T * T + S * S - d * d) / (2 * T * S), -1, 1)), a = Math.atan2(tz, -ty), b = Math.acos(clamp((T * T + d * d - S * S) / (2 * T * d), -1, 1));
  const L = p[side + 'Leg'], K = p[side + 'Knee']; L[0] = -(a + b); K[0] = knee; L[2] += lat / SC / d; // lat: metres to her left
  p[side + 'Ankle'] = [a + b - knee + pitch, 0, -L[2] * .6]; p[side + 'Toe'] = [toe, 0, 0]; }
// the hips can't sit higher than a planted foot can reach
function tmReach(z, y) { const SC = tmScale(), T = FIG.thigh, S = FIG.shin, ya = FIG.hip - T - S, dm = (T + S) * .985, zz = Math.min(Math.abs(z / SC), dm * .97);
  return FIG.hip - (ya + y / SC + Math.sqrt(dm * dm - zz * zz)); }
// shoulders follow the arms (as poseDetail does), the neck carries some of the head
function tmFinish(p) { p.lClav = [0, 0, Math.max(0, -p.lArm[0] - 1.5) * .3 + Math.max(0, p.lArm[2] - .8) * .2]; p.rClav = [0, 0, -Math.max(0, -p.rArm[0] - 1.5) * .3 - Math.max(0, -p.rArm[2] - .8) * .2];
  p.neck = [p.head[0] * .35, p.head[1] * .35, p.head[2] * .3]; }
const tmMixLeg = (p, side, q, w) => { for (const k of ['Leg', 'Knee', 'Ankle', 'Toe']) for (let i = 0; i < 3; i++) p[side + k][i] = lerp(p[side + k][i], q[side + k][i], w); };

function tenderMove(p, s) { const st = s.state;
  if (st === 'charging' && s.mv && s.mv.feet && s.mv.feet.on) return tmStepLegs(p, s, s.mv); // walking a loaded heavy forward
  if (st === 'charging' && ((s.mv || {}).v || 0) > .04) { const q = JSON.parse(JSON.stringify(p)); tmGait(q, { ...s, guard: true }, s.mv); // nobody near, so no placed feet: her walk under the cocked shoulder
    p.spine[1] += p.hips[1] - q.hips[1]; for (const k of ['hips', 'lLeg', 'rLeg', 'lKnee', 'rKnee', 'lAnkle', 'rAnkle', 'lToe', 'rToe']) p[k] = q[k]; p.crouch = Math.max(q.crouch, .1); return p; }
  if (FMOVES[st]) return p; // strikes belong to tenderFight
  if (st === 'idle') tmLocomote(p, s, s.mv || {});
  else if (st === 'skid') tmSkid(p, s);
  else if (st === 'pant') tmPant(p, s);
  else if (st === 'dodge') tmDodge(p, s, s.mv || {});
  else if (st === 'vault') tmVault(p, s, s.mv || {});
  return p; }

// the guard: footwork below a run, running with her hands up above it, and a short change from one to the other
function tmLocomote(p, s, mv) { if (!s.guard || !mv.feet) return tmGait(p, s, mv); const sh = tmS(0, 1, mv.sh); if (sh <= .001) return tmGait(p, s, mv);
  if (sh >= .999) return tmFootwork(p, s, mv); const q = tmGait(JSON.parse(JSON.stringify(p)), s, mv); tmFootwork(p, s, mv);
  for (const k in p) { if (k === 'crouch') p.crouch = lerp(q.crouch, p.crouch, sh); else for (let i = 0; i < 3; i++) p[k][i] = lerp(q[k][i], p[k][i], sh); } }
function tmFootwork(p, s, mv) { const v = mv.v, k = tmS(.1, 1.6, v), F = mv.feet, SH = TMOVE.shuffle, dx = mv.dx * k, dz = mv.dz * k, fast = tmS(1.2, 3.6, v);
  // hips bladed, opening toward the side she's going to; the shoulders stay on him
  const hy = FSTANCE.hips + .1 * Math.max(0, dz) + .2 * Math.max(0, dx) - .12 * Math.max(0, -dx); p.spine[1] += (p.hips[1] = hy, FSTANCE.hips - hy) * .8; p.head[1] = FSTANCE.head[1] - (hy - FSTANCE.hips) * .2;
  // weight a little into the way she's going, never leaning back away from him; low, with a small give as each foot takes her
  const land = F.give; p.spine[0] += .07 * dz * (dz > 0 ? 1 : -.5) * (.5 + fast) + .05 * fast; p.spine[2] -= .1 * dx * (.5 + .5 * fast); p.head[2] += .06 * dx; p.hips[2] -= .04 * dx;
  p.crouch = lerp(SH.crouch[0], SH.crouch[1], fast) + .022 * land * k + Math.abs(Math.sin((s.t || 0) * 4.6)) * .012 * (1 - k);
  tmStepLegs(p, s, mv); tmFinish(p); }
// the legs that reach from these hips to where the feet are
function tmStepLegs(p, s, mv) { const F = mv.feet, SC = tmScale(), c = Math.cos(F.yaw), sn = Math.sin(F.yaw); let cr = p.crouch;
  for (const [side, sg] of TM_SIDES) { const f = F[side], wx = f.x - F.px, wz = f.z - F.pz; f.lx = (wx * c - wz * sn) / SC; f.lz = (wx * sn + wz * c) / SC;
    const hx = Math.cos(p.hips[1]) * sg * FIG.legX, hz = -Math.sin(p.hips[1]) * sg * FIG.legX, d = Math.hypot(f.lx - hx, f.lz - hz), dm = (FIG.thigh + FIG.shin) * .985, y = tmAnkleY(f.y, f.pitch) - F.vy / SC; // hips low enough for both feet to reach
    cr = Math.max(cr, Math.min(.3, FIG.hip - y - Math.sqrt(Math.max(.05, dm * dm - d * d)))); }
  p.crouch = cr;
  for (const [side, sg] of TM_SIDES) { const f = F[side]; tmPlace(p, side, sg, f.lx, tmAnkleY(f.y, f.pitch) - F.vy / SC, f.lz, angDiff(F.yaw, f.yaw), f.pitch, f.pitch > 0 ? f.pitch : 0); }
  return p; }
const TM_SIDES = [['l', 1], ['r', -1]];
// ankle height for a foot lifted y metres and tipped by pitch (+ heel up, about the ball of the foot; - toe up, about the heel)
const tmAnkleY = (y, pitch) => FIG.hip - FIG.thigh - FIG.shin + y / tmScale() + (pitch > 0 ? .07 * (Math.cos(pitch) - 1) + .1 * Math.sin(pitch) : .04 * Math.sin(-pitch));
// one leg solved in three dimensions, under whatever the hips are doing: the ankle at (X, Y, Z) in her own frame (model units, from the floor under her),
// the foot turned by fy and tipped by pitch, the knee over the toes. So the sole is flat on the floor whichever way the pelvis is turned
const _tq = new THREE.Quaternion(), _tq2 = new THREE.Quaternion(), _tq3 = new THREE.Quaternion(), _te = new THREE.Euler(), _tm = new THREE.Matrix4(), _tm2 = new THREE.Matrix4(), _tv = [0, 1, 2, 3, 4, 5].map(() => new THREE.Vector3());
function tmPlace(p, side, sg, X, Y, Z, fy, pitch, toe) { const T = FIG.thigh, S = FIG.shin, [v, pole, ax, u, w, w0] = _tv;
  _tq.setFromEuler(_te.set(p.hips[0], p.hips[1], p.hips[2])); _tq2.copy(_tq).invert();
  v.set(X, Y - FIG.hip + p.crouch, Z).applyQuaternion(_tq2); v.x -= sg * FIG.legX; pole.set(Math.sin(fy + sg * .12), .15, Math.cos(fy + sg * .12)).applyQuaternion(_tq2);
  const d = clamp(v.length(), .2, (T + S) * .997), kn = Math.PI - Math.acos(clamp((T * T + S * S - d * d) / (2 * T * S), -1, 1));
  u.copy(v).normalize(); ax.crossVectors(pole, u).normalize(); w.crossVectors(ax, u); _tm.makeBasis(ax, u, w); // the hinge across, the way down to the ankle, and what's left
  const ay = -(T + S * Math.cos(kn)), az = -S * Math.sin(kn), l = Math.hypot(ay, az); v.set(1, 0, 0); u.set(0, ay / l, az / l); w0.crossVectors(v, u); _tm2.makeBasis(v, u, w0).transpose(); _tm.multiply(_tm2);
  _te.setFromRotationMatrix(_tm, 'XYZ'); const L = p[side + 'Leg'], K = p[side + 'Knee']; L[0] = _te.x; L[1] = _te.y; L[2] = _te.z; K[0] = kn; K[1] = K[2] = 0;
  _tq.multiply(_tq3.setFromRotationMatrix(_tm)).multiply(_tq3.setFromAxisAngle(v, kn)).invert(); // floor frame seen from the shin
  _tq.multiply(_tq3.setFromEuler(_te.set(0, fy, 0))).multiply(_tq3.setFromAxisAngle(v, pitch)); _te.setFromQuaternion(_tq, 'XYZ'); p[side + 'Ankle'] = [_te.x, _te.y, _te.z]; p[side + 'Toe'] = [toe, 0, 0]; }

// ---- where her feet are, once a frame (world space). A planted foot does not move. A step goes from where the foot was to where it will be needed: under her
// stance as it will be when it lands, half a stride ahead. The foot on the side she's going to steps first and the other closes up to it, never past it.
// Standing still, she only steps when she has turned or drifted off her stance.
const _tRest = []; // where the stance puts each foot, from between her hips (model units)
function tmRest(i) { const F = FSTANCE; return _tRest[i] || (_tRest[i] = i ? legFoot([0, F.hips, 0], -1, F.rLeg, F.rKnee) : legFoot([0, F.hips, 0], 1, F.lLeg, F.lKnee)); }
function tmLift(f, T) { f.u = 0; f.T = T; f.fx = f.x; f.fz = f.z; f.fy = f.yaw; f.fp = f.pitch; f.y0 = f.y; }
function tmStepTick(pl, dt, o) { const mv = pl.mv, S = TMOVE.shuffle, SC = tmScale(), hop = pl.state === 'dodge' && !pl.rolling;
  const F = mv.feet || (mv.feet = { on: false, c: 0, give: 0, l: { x: 0, z: 0, y: 0, yaw: 0, pitch: 0, u: -1, T: .2, st: 0 }, r: { x: 0, z: 0, y: 0, yaw: 0, pitch: 0, u: -1, T: .2, st: 0 } });
  // put somewhere else in one frame (a cut, a door, a reload): her feet come with her, or the legs would reach back to where they were
  const jx = pl.x - (mv.ox ?? pl.x), jz = pl.z - (mv.oz ?? pl.z); if (Math.hypot(jx, jz) > Math.max(1, 20 * dt)) { mv.ox = pl.x; mv.oz = pl.z; mv.vx = mv.vz = 0; pl.root.position.set(pl.x, pl.visY || 0, pl.z); for (const f of [F.l, F.r]) for (const k of ['', 'f', 't']) if (f[k + 'x'] !== undefined) { f[k + 'x'] += jx; f[k + 'z'] += jz; } }
  // how she is really moving: over the floor, not what the stick asked for (a wall stops her feet too)
  const vx = clamp((pl.x - (mv.ox ?? pl.x)) / Math.max(dt, 1e-3), -16, 16), vz = clamp((pl.z - (mv.oz ?? pl.z)) / Math.max(dt, 1e-3), -16, 16); mv.ox = pl.x; mv.oz = pl.z; const a = Math.min(1, dt * 22); mv.vx = (mv.vx || 0) + (vx - (mv.vx || 0)) * a; mv.vz = (mv.vz || 0) + (vz - (mv.vz || 0)) * a;
  const V = Math.hypot(mv.vx, mv.vz), cy = Math.cos(pl.yaw), sy = Math.sin(pl.yaw); let tx = V > .08 ? (mv.vx * cy - mv.vz * sy) / V : 0, tz = V > .08 ? (mv.vx * sy + mv.vz * cy) / V : 1; // which way that is from where she faces
  const e = Math.min(1, dt * 16); if (mv.dx === undefined || mv.still) { mv.dx = tx; mv.dz = tz; } mv.dx += (tx - mv.dx) * e; mv.dz += (tz - mv.dz) * e; mv.still = V <= .08; mv.dir = Math.atan2(mv.dx, mv.dz);
  const run = mv.running = o.inCombat && V > (mv.running ? S.run[1] : S.run[0]) && Math.abs(mv.dir) < S.run[2] * (mv.running ? 1.2 : 1); mv.sh = clamp((mv.sh ?? 1) + (run ? -1 : 1) * dt * 7, 0, 1);
  F.px = pl.x; F.pz = pl.z; F.yaw = pl.yaw; F.vy = pl.visY || 0; F.give = Math.max(0, F.give - dt * 7);
  if (!((o.inCombat && (pl.state === 'idle' || pl.state === 'run' || pl.state === 'charging') && (mv.sh > .001 || !run) && !G.zeroG && !G.burn) || hop)) { F.on = false; return; }
  if (!F.on) { F.on = true; F.hop = null; F.k = 0; F.c = 0; F.go = false; // take over from wherever the last pose left her feet
    for (const [s] of TM_SIDES) { const f = F[s], q = pl.h.parts[s + 'Ankle']; q.updateWorldMatrix(true, false); _tv[0].setFromMatrixPosition(q.matrixWorld); f.x = _tv[0].x; f.z = _tv[0].z; f.y = Math.max(0, _tv[0].y - (FIG.hip - FIG.thigh - FIG.shin) * SC); f.st = .3;
      _tv[1].set(0, 0, 1).transformDirection(q.matrixWorld); f.yaw = pl.yaw + clamp(angDiff(pl.yaw, Math.atan2(_tv[1].x, _tv[1].z)), -1, .6); f.pitch = 0; f.u = -1; if (f.y > .03) { tmLift(f, .16); f.u = .4; } else f.y = 0; } }
  F.k += dt;
  const slow = 1 - tmS(1.2, 3.6, V), air = lerp(S.air[1], S.air[0], slow), L = S.step[0] + S.step[1] * V, rate = V / L, walk = tmS(.12, .7, V), half = L * (1 - air) / 2 * walk; // half: how far a planted foot travels to either side of its place under her
  // which foot leads: the left going forward or left, the right going back or right
  const lead = Math.tanh((mv.dx + mv.dz) * 2.8), gap = .5 - (.5 - S.gap) * lead, RL = tmRest(0), RR = tmRest(1);
  const nat = ((RL[0] - RR[0]) * mv.dx + (RL[2] - RR[2]) * mv.dz) / 2, need = Math.max(nat * Math.sign(lead), (half + S.near) / SC), along = lerp(nat, Math.sign(lead) * need, Math.abs(lead) * walk);
  const turn = clamp(mv.turn, -6, 6);
  const goal = (f, sg, left, stay) => { const R = sg > 0 ? RL : RR, k = sg * (along - nat); // where this foot belongs, seen from her: her stance, opened out along the way she's going
    const nar = sg * .3 * Math.abs(mv.dx) * walk, lx = R[0] + mv.dx * k + sg * Math.abs(mv.dx) * (1 - lead * lead) * half / SC - nar * ((RL[0] - RR[0]) / 2 - nat * mv.dx), lz = R[2] + mv.dz * k - nar * ((RL[2] - RR[2]) / 2 - nat * mv.dz), yw = pl.yaw + turn * left, c = Math.cos(yw), sn = Math.sin(yw), dv = hop ? (1 - Math.exp(-4 * left)) / 4 : left;
    f.tx = pl.x + mv.vx * dv + (lx * c + lz * sn) * SC + mv.vx * stay; f.tz = pl.z + mv.vz * dv + (lz * c - lx * sn) * SC + mv.vz * stay; f.ty = yw + (sg > 0 ? FSTANCE.hips + .1 : FSTANCE.hips - .12); };
  const l = F.l, r = F.r;
  if (hop) { if (F.hop !== pl.st && !(F.hop < pl.st)) { F.hop = pl.st; F.lift = 0; } F.hop = pl.st; // the leap: the foot on the far side pushes last and lands last
    const [a1, a2] = mv.dx + mv.dz > 0 ? [l, r] : [r, l], D = pl.dur; if (F.lift === 0 && pl.st > .02) { tmLift(a1, D * .62); F.lift = 1; } else if (F.lift === 1 && pl.st > D * .16) { tmLift(a2, D * .62); F.lift = 2; } }
  else if (V > .22) { if (!F.go) { F.go = true; F.c = lead > 0 ? .999 : gap - .001; F.nl = Math.floor(F.c); F.nr = Math.floor(F.c - gap); } // setting off: the lead foot, now
    F.c += dt * rate; const nl = Math.floor(F.c), nr = Math.floor(F.c - gap), T = air / rate;
    if (nl > F.nl) { F.nl = nl; if (l.u < 0) tmLift(l, T); } if (nr > F.nr) { F.nr = nr; if (r.u < 0) tmLift(r, T); } }
  else { F.go = false; if (l.u < 0 && r.u < 0) { let worst = null, wd = 1; for (const [f, sg] of [[l, 1], [r, -1]]) { goal(f, sg, 0, 0); const er = Math.max(Math.hypot(f.tx - f.x, f.tz - f.z) / S.fix, Math.abs(angDiff(f.yaw, f.ty)) / S.turn); if (er > wd && f.st > .05) { wd = er; worst = f; } } if (worst) tmLift(worst, .17); } }
  for (const [side, sg] of TM_SIDES) { const f = F[side];
    if (f.u >= 0) { if (!hop && V > .22) f.T = Math.min(f.T, air / rate * 1.15); f.u = Math.min(1, f.u + dt / f.T); const q = f.u * f.u * (3 - 2 * f.u); goal(f, sg, (1 - f.u) * f.T, hop ? .04 : half / Math.max(V, .2));
      f.x = lerp(f.fx, f.tx, q); f.z = lerp(f.fz, f.tz, q); f.yaw = f.fy + angDiff(f.fy, f.ty) * q; f.y = (hop ? .16 : lerp(S.lift[1], S.lift[0], slow) * (.5 + .5 * walk)) * Math.sin(Math.PI * f.u) + f.y0 * (1 - q);
      const fwd = mv.dz * walk; f.pitch = lerp(f.fp, .1, Math.min(1, f.u * 4)) * (1 - q) + (fwd > 0 ? -.12 * fwd : -.22 * fwd) * tmS(.4, 1, f.u); // going forward she lands heel first, going back on the ball of her foot
      if (f.u >= 1) { f.u = -1; f.st = 0; f.y = 0; F.give = Math.min(1, F.give + .5 + .5 * walk); } }
    else { f.st += dt; const end = V > .22 ? tmS(.55, 1, f.st * rate / (1 - air)) : 0; f.y = Math.max(0, f.y - dt * 1.5); f.pitch += (end * .26 * walk + (side === 'r' ? .1 * (1 - end) : 0) - f.pitch) * Math.min(1, dt * 14); } } } // the heel comes up before the foot does; the back heel is never quite down
// the rig follows most of a pose softly; legs that are standing on a spot have to be exactly there. Called just before the pose is applied (37)
const TM_LOWER = ['hips', 'lLeg', 'rLeg', 'lKnee', 'rKnee', 'lAnkle', 'rAnkle', 'lToe', 'rToe'];
function tenderPlant(pl, tgt, dt) { if (pl.vault) { const k = 1 - Math.exp(-(10 + 400 * Math.min(1, pl.st / .16) ** 2) * dt); blendPose(pl.h.cur, tgt, 1, -Math.log(1 - Math.min(.999, k))); return; } /* the hand and feet are placed against the cover */
  const F = pl.mv && pl.mv.feet; if (!F || !F.on) return; const k = 1 - Math.exp(-(14 + 900 * Math.min(1, F.k / .14) ** 3) * dt), c = pl.h.cur;
  for (const key of TM_LOWER) for (let i = 0; i < 3; i++) c[key][i] = lerp(c[key][i], tgt[key][i], k); c.crouch = lerp(c.crouch, tgt.crouch, k); }

// ---- who she keeps her body toward in a fight: one opponent, held on to. It follows the same choice her next strike makes (strikeTarget), but only once that
// has pointed at someone else for a moment, and never by turning her back on somebody closer or on a blow already coming
const tmSees = e => { const p = player; for (let i = 1; i < 6; i++) { const x = lerp(p.x, e.x, i / 6), z = lerp(p.z, e.z, i / 6); if (!inWalk(x, z, 0) && !blockers.some(b => b.on !== false && b.y1 && b.y1 < 1.4 && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1)) return false; } return true; };
function tenderFace(p, dt) { const F = TMOVE.face, D = e => Math.hypot(e.x - p.x, e.z - p.z), at = e => Math.atan2(e.x - p.x, e.z - p.z), up = e => e.alive && !e.fled && yGap(e) < 1.7;
  if (G.phase !== 'play' || !G.input || G.cut || G.zeroG || G.burn || ['down', 'ragdoll', 'getup'].includes(p.state)) { p.face = null; return null; }
  let cur = p.face; if (cur && (!up(cur) || D(cur) > F.out)) cur = null;
  p.seeT = (p.seeT || 0) - dt; if (p.seeT <= 0) { p.seeT = .2; if (cur && !tmSees(cur)) { if (p.blind) cur = null; p.blind = true; } else p.blind = false; } // behind a wall for a moment: let him go
  if (ACTIONS[p.state]) { let b = null, bd = .6; for (const e of enemies) if (up(e) && D(e) < 4) { const a = Math.abs(angDiff(p.yaw, at(e))); if (a < bd) { bd = a; b = e; } } if (b) { p.faceT = 0; return p.face = b; } return p.face = cur; } // whoever she has just gone for
  let c = strikeTarget(), far = false; if (!c) { let bd = F.in; for (const e of enemies) if (up(e) && D(e) < bd) { bd = D(e); c = e; } far = true; } else if (!up(c)) c = null;
  if (!c || c === cur) { p.faceT = 0; return p.face = cur; }
  if (!cur) { p.faceT = 0; return p.face = tmSees(c) ? c : null; }
  const coming = (cur.state === 'windup' || cur.state === 'strike' || cur.charging) && D(cur) < 3.6, back = Math.abs(angDiff(at(cur), at(c))) > 1.7 && D(c) > D(cur);
  if (coming || back || (far && D(c) > D(cur) - .8)) p.faceT = 0; else if ((p.faceT = (p.faceT || 0) + dt) > F.dwell && tmSees(c)) { p.faceT = 0; cur = c; }
  return p.face = cur; }
// her pace the way she's going: a little less sideways, less again backwards
function tenderFacePace(p, mx, mz) { const e = p.face; if (!e) return 1; const d = Math.hypot(e.x - p.x, e.z - p.z) || 1, c = ((e.x - p.x) * mx + (e.z - p.z) * mz) / d, F = TMOVE.face; return c > 0 ? lerp(F.side, 1, c) : lerp(F.side, F.back, -c); }
// one frame of turning, eased and never faster than a body can: to him while she's squared up, and out of it again for a moment after she lets him go
function tenderTurn(p, to, dt) { const F = TMOVE.face, d = angDiff(p.yaw, to); p.yaw += clamp(d * (1 - Math.exp(-F.turn * dt)), -F.rate * dt, F.rate * dt); }

function tmGait(p, s, mv) { const v = mv.v !== undefined ? mv.v : s.speed || 0, g = s.guard ? 1 : 0, t = s.t || 0;
  const go = g && mv.dir ? clamp(mv.dir, -1.1, 1.1) * tmS(.6, 1.6, v) : 0; // running past him: the hips and legs go where she's going, the shoulders and hands stay on him
  const w = tmS(.04, .6, v), settle = mv.settle || 0;
  if (!g) tmIdle(p, s, 1 - w, settle);
  if (w <= 0) { tmFinish(p); if (!g) tmBreath(p, s, 1); return p; }
  const r = tmS(1.8, 3.4, v), q = clamp(mv.spr || 0, 0, 1) * r, P = a => lerp(lerp(a[0], a[1], r), a[2], q), M = TMOVE;
  const Ls = tenderStep(v), ph = ((s.phase || 0) + (mv.v !== undefined ? Math.atan(tenderStepRate(v) / TMOVE.blend) * TMOVE.lead : 0)) / (Math.PI * 2), D = P(M.duty), air = 1 - D, run = r;
  // the gait: two steps a cycle, the feet half a cycle apart
  const gl = tmFoot(ph, air, 2 * Ls, P(M.lift), run), gr = tmFoot(ph + .5, air, 2 * Ls, P(M.lift), run);
  const feet = [['l', gl], ['r', gr]].map(([side, a]) => ({ side, z: a.z, y: a.y, a }));
  // hips: soft knees, a bob two beats a cycle; at a run the low point is the foot taking her weight
  const mid = air + D / 2, cb = Math.cos(4 * Math.PI * (ph - mid));
  let crouch = P(M.crouch) + P(M.bob) * (run ? (.5 + .5 * cb) * run + (.5 - .5 * cb) * (1 - run) : .5 - .5 * cb) + g * .03;
  for (const f of feet) if (f.y < .03) crouch = Math.max(crouch, tmReach(f.z, f.y + .05 * tmS(.18, .4, Math.abs(f.z)))); // at the ends of a step she's on her heel or the ball of her foot
  // feet: flat on the floor through the stance; the heel peels up before it leaves; pointed as it goes, toe up as it comes through
  const legs = { lLeg: [0, 0, 0], rLeg: [0, 0, 0], lKnee: [0, 0, 0], rKnee: [0, 0, 0] };
  // pelvis turns with the swinging leg (worked out first: the feet are placed in its frame, so it mustn't drag them sideways)
  const sw = Math.cos(2 * Math.PI * (ph - air)), hy = -P(M.twist) * sw, cy = P(M.counter) * sw;
  const hipY = !g ? lerp(p.hips[1], hy, w) : lerp(p.hips[1], p.hips[1] + hy * .5, w);
  const hz = M.sway * Math.cos(2 * Math.PI * (ph - mid)) * (1 - .5 * run); // the pelvis drops on the swinging side
  for (const f of feet) { const A = f.a; let ga, gt; if (A.sw) { ga = .55 * (1 - tmS(0, .35, A.u)) - .18 * tmS(.45, .9, A.u) * (1 - run * .5); gt = .55 * (1 - tmS(0, .3, A.u)); } else { const hr = tmS(.62, 1, A.u); ga = hr * .6 - .18 * (1 - tmS(0, .2, A.u)) * (1 - run); gt = hr * .6; }
    const lift = .07 * (Math.cos(Math.max(0, ga)) - 1) + .1 * Math.sin(Math.max(0, ga)); // a heel up pivots on the ball: the ankle rises by this
    const side = f.side; legs[side + 'Leg'][2] = (side === 'l' ? -.03 - .02 * run : .03 + .02 * run) - hz;
    tmLeg(legs, side, f.z, f.y + lift, crouch, ga, gt, -f.z * Math.sin(hipY)); }
  // when she's barely moving the idle legs (or the fight stance) still own most of it
  tmMixLeg(p, 'l', legs, w); tmMixLeg(p, 'r', legs, w); p.crouch = lerp(p.crouch, crouch, w);
  // shoulders turn against the pelvis; the head stays on the line of travel
  p.hips[1] = hipY + go; if (!g) p.spine[1] = lerp(p.spine[1], cy - hy, w); else p.spine[1] += cy * .35 * w - go * .75;
  p.hips[2] = hz * w; p.spine[2] -= hz * .7 * w;
  // trunk into the run, head level
  const lean = P(M.lean);
  if (!g) p.spine[0] = lerp(p.spine[0], lean, w); else p.spine[0] += .06 * run * w;
  p.head[0] -= (g ? .06 : lean) * .55 * w + (run * (.5 + .5 * cb) * .025); p.head[1] -= (p.hips[1] + p.spine[1]) * .55 * w;
  p.chest = [Math.sin(t * (1.7 + 1.6 * r)) * (.015 + .02 * r) + p.spine[0] * .2, (g ? 0 : cy * .25) * w, 0];
  if (!g) { // arms answer the legs: back as the same-side foot reaches, a touch behind it
    const as = Math.cos(2 * Math.PI * (ph - air - .04)), A = P(M.arm), fo = P(M.fore), off = -.06 * run;
    for (const [side, sg, zz] of [['l', 1, 1], ['r', -1, -1]]) { let x = A * as * sg + off; if (x < 0) x *= 1 + .3 * q;
      const arm = p[side + 'Arm'], fore = p[side + 'Fore']; arm[0] = lerp(arm[0], x, w); arm[1] = lerp(arm[1], -zz * .08 * run, w); arm[2] = lerp(arm[2], zz * (.1 + .05 * run - .02 * q), w);
      fore[0] = lerp(fore[0], fo + .3 * Math.max(0, x) * run - .15 * Math.max(0, -x) * (1 - run), w);
      p[side + 'Wrist'] = [lerp(p[side + 'Wrist'][0], .05, w * run), 0, p[side + 'Wrist'][2] * (1 - run)];
      p[side + 'Grip'] = [lerp(p[side + 'Grip'][0], .78, run * w), p[side + 'Grip'][1], lerp(p[side + 'Grip'][2], .75, run * w)]; } }
  else { const as = Math.cos(2 * Math.PI * (ph - air - .04)) * .1 * run; p.lArm[0] += as * w; p.rArm[0] -= as * w; }
  // a stop: the weight comes forward over the planted feet and the knees take it
  tmFinish(p); if (!g) tmBreath(p, s, 1 - w); return p; }

// standing: the breath lifts her shoulders a little; the weight drifts from one leg to the other and the pelvis follows it
function tmIdle(p, s, amt, settle) { if (amt <= 0) return; const t = s.t || 0, ws = Math.sin((t + (s.phase || 0)) * .33), br = Math.sin(t * 1.7);
  const hz = .03 * ws * amt; p.hips[2] += hz; p.lLeg[2] -= hz; p.rLeg[2] -= hz; p.spine[2] -= hz * .6;
  p.chest[0] += br * .012 * amt;
  p.crouch += .012 * amt; p.spine[0] += .025 * amt; for (const k of ['lKnee', 'rKnee']) p[k][0] += .05 * amt; for (const k of ['lLeg', 'rLeg']) p[k][0] -= .025 * amt; // never locked out: knees soft, a little forward
  if (settle) { p.crouch += .06 * settle * amt; p.spine[0] += .1 * settle * amt; p.head[0] -= .05 * settle * amt; for (const k of ['lKnee', 'rKnee']) p[k][0] += .18 * settle * amt;
    for (const k of ['lLeg', 'rLeg']) p[k][0] -= .09 * settle * amt; } }

const tmBreath = (p, s, amt) => { const br = Math.max(0, Math.sin((s.t || 0) * 1.7)) * .025 * amt; p.lClav[2] += br; p.rClav[2] -= br; };
// the skid: a hockey stop. Hips turned across the slide, the lead leg braced out ahead with the heel dug in, low,
// trunk back against it, a hand dropped toward the deck behind her
function tmSkid(p, s) { const k = s.k || 0, e = tmS(0, .16, k) * (1 - tmS(.72, 1, k)), cr = .07 + .2 * e;
  p.hips = [0, -.75 * e, 0]; p.spine = [-.22 * e, .5 * e, .08 * e]; p.head = [.12 * e, .3 * e, -.05 * e]; p.crouch = cr;
  const legs = { lLeg: [0, 0, .12 * e], rLeg: [0, 0, -.1 * e], lKnee: [0, 0, 0], rKnee: [0, 0, 0] };
  tmLeg(legs, 'l', .5 * e, 0, cr, -.35 * e, 0); tmLeg(legs, 'r', -.12 * e, 0, cr, .1 * e, .1 * e); tmMixLeg(p, 'l', legs, 1); tmMixLeg(p, 'r', legs, 1);
  p.lArm = [-.95 * e, 0, .55 * e + .1]; p.lFore[0] = -.45; p.rArm = [.35 * e, 0, -.55 * e - .1]; p.rFore[0] = -.2;
  p.lGrip = [.2, .5, .2]; p.rGrip = [.15, .6, .15]; p.chest = [-.05 * e, .1 * e, 0]; tmFinish(p); }

// catching her breath: hands on her thighs, bent over, the breath heaving her shoulders and slowing; up again at the end
function tmPant(p, s) { const k = s.k || 0, t = s.t || 0, e = tmS(0, .12, k) * (1 - tmS(.74, 1, k)), f = lerp(2.1, 1.3, k), b = Math.sin(t * Math.PI * 2 * f);
  p.hips = [-.12 * e, -.12 * e, 0]; p.crouch = .09 * e + .02; p.spine = [.78 * e + .06 * b * e, .1 * e, 0]; p.head = [-.5 * e - .05 * b * e, -.1 * e, 0];
  const legs = { lLeg: [0, 0, .12], rLeg: [0, 0, -.12], lKnee: [0, 0, 0], rKnee: [0, 0, 0] }, cr = p.crouch;
  tmLeg(legs, 'l', .12 * e, 0, cr, 0, 0); tmLeg(legs, 'r', -.08 * e, 0, cr, 0, 0); tmMixLeg(p, 'l', legs, 1); tmMixLeg(p, 'r', legs, 1);
  p.lArm = [-.42 * e, 0, .2 * e + .06]; p.rArm = [-.42 * e, 0, -.2 * e - .06]; p.lFore[0] = -.12 * e - .2; p.rFore[0] = -.12 * e - .2; // hands on her thighs
  p.lWrist = [.35 * e, 0, .1]; p.rWrist = [.35 * e, 0, -.1]; p.lGrip = [.45, .3, .45]; p.rGrip = [.45, .3, .45];
  p.chest = [.06 * b * e, 0, 0]; tmFinish(p); p.lClav[2] += Math.max(0, b) * .09 * e; p.rClav[2] -= Math.max(0, b) * .09 * e; }

// the dodge. Rolling: a dive with the hands reaching, a tight ball (chin in, knees to chest, arms round the shins) while 37 turns
// her over, and up onto her feet low. Away from the one she's facing, or with no stick: a leap back in her stance, hands up
function tmDodge(p, s, mv) { const k = s.k || 0;
  if (mv.rolling !== false && (mv.rolling || s.rolling)) { const a1 = tmS(.02, .15, k), a2 = tmS(.34, .46, k), up = tmS(.58, .8, k), dive = 1 - a1, over = a1 * (1 - a2), ball = a1 * a2 * (1 - up);
    const mix = (a, o, b, c) => a * dive + o * over + b * ball + c * up, late = tmS(.86, 1, k);
    // in: low, off the back leg, reaching. over: the hands and then the right forearm go down, that arm turned across her like the rim of a wheel, chin on the far
    // collarbone and the trunk rounded, legs still trailing, so it's the back of the shoulder that meets the deck and never her head. Then she tucks and it runs
    // down across her back to the left hip, and up: left foot, right foot, hands home
    p.hips = [0, 0, 0]; p.crouch = mix(.26, .3, .4, .34 - .16 * late); p.spine = [mix(.8, 1.25, 1.25, .5 - .22 * late), mix(.25, .5, .4, .1), mix(-.1, -.4, -.35, 0)]; p.head = [mix(.4, 1.0, 1.05, -.1), mix(.3, .75, .7, .1), mix(-.1, -.65, -.5, 0)];
    p.lLeg = [mix(0, -.75, -2.05, 0), 0, .1 * (over + ball)]; p.rLeg = [mix(0, -.1, -1.7, 0), 0, -.12 * (over + ball)]; p.lKnee[0] = mix(0, .8, 2.3, 0); p.rKnee[0] = mix(0, .35, 1.95, 0);
    p.lAnkle = [mix(0, .3, .5, 0), 0, 0]; p.rAnkle = [mix(0, .7, .5, 0), 0, 0]; p.lToe = [0, 0, 0]; p.rToe = [0, 0, 0];
    for (const [wt, lz, rz, rp] of [[dive, .3, -.34, .55], [up, .18, -.2, .3]]) { if (wt <= 0) continue; // on the deck going in and coming out
      const q = { hips: p.hips, crouch: p.crouch, lLeg: [0, 0, 0], rLeg: [0, 0, 0], lKnee: [0, 0, 0], rKnee: [0, 0, 0] }; tmPlace(q, 'l', 1, .11, tmAnkleY(0, 0), lz, .1, 0, 0); tmPlace(q, 'r', -1, -.11, tmAnkleY(0, rp), rz, -.15, rp, rp);
      for (const side of ['l', 'r']) for (const k of ['Leg', 'Knee', 'Ankle', 'Toe']) for (let n = 0; n < 3; n++) p[side + k][n] += q[side + k][n] * wt; }
    p.lArm = [mix(-1.9, -2.0, -1.1, -.95), 0, mix(.15, .15, .1, .1)]; p.rArm = [mix(-1.7, -2.0, -1.15, -.7), 0, mix(.05, .3, .5, -.12)]; p.lFore[0] = mix(-.35, -.75, -1.6, -1.8); p.rFore[0] = mix(-.6, -.9, -1.35, -2);
    p.lGrip = [mix(.1, .1, .5, .97), .2, mix(.2, .2, .5, .95)]; p.rGrip = [mix(.2, .3, .5, .97), .2, mix(.3, .3, .5, .95)]; p.lWrist = [mix(-.5, -.7, 0, 0), 0, 0]; p.rWrist = [mix(-.2, .3, .3, 0), 0, 0]; p.chest = [mix(.15, .45, .45, .05), .15 * (over + ball), 0]; tmFinish(p); return; }
  // the leap: off the far foot, both feet clear of the floor for a moment, down on the near one and into her knees. Her eyes and her hands stay on him
  const F = FSTANCE, dx = mv.dx || 0, dz = mv.dz === undefined ? -1 : mv.dz, off = tmS(0, .2, k) * (1 - tmS(.45, .7, k)), land = tmS(.5, .75, k) * (1 - tmS(.8, 1, k));
  p.hips = [0, F.hips + .1 * Math.max(0, dx), 0]; p.spine = [F.spine[0] + .14 * off + .1 * land, F.spine[1], -.12 * dx * off]; p.head = [F.head[0] - .08 * off, F.head[1], 0];
  p.lArm = [F.lArm[0] - .12 * off, 0, F.lArm[2]]; p.rArm = F.rArm.slice(); p.lFore[0] = F.lFore + .25 * off; p.rFore[0] = F.rFore; p.lGrip = [.97, .12, .95]; p.rGrip = [.97, .12, .95]; p.lWrist = [-.05, 0, 0]; p.rWrist = [-.05, 0, 0];
  p.crouch = F.crouch + .08 * (1 - tmS(0, .14, k)) + .04 * off + .12 * land; if (mv.feet && mv.feet.on) tmStepLegs(p, s, mv); tmFinish(p); }

// the vault: the left hand goes down on the top just past the near edge and takes her weight, she leans over it, the hips go past beside it and both legs swing
// round on the other side, clear of the top until the far edge is behind them; right foot down first, knees taking it, and on. Everything is placed against the
// cover itself: s is how far along she is (m), s0 and s1 the two edges, D where she lands, all measured from where she left the floor (37)
const tmVaultHips = (V, s) => { const F = TMOVE.vault, up = tmS(.02, V.s0 - .1, s) * (1 - tmS(V.s1 - .02, V.D, s)), st = (FIG.hip - .1) * tmScale(); return lerp(st, Math.max(F.hipMin, V.top + F.hips), up); };
const tenderVaultY = V => tmVaultHips(V, V.s) - (FIG.hip - .1) * tmScale(); // how high 37 carries her
function tmVault(p, s, mv) { const V = mv.va; if (!V) return; const F = TMOVE.vault, SC = tmScale(), u = V.s, rise = tmS(.02, V.s0 - .05, u), over = tmS(.1, V.s0, u) * (1 - tmS(V.s1 - .05, V.D - .12, u)), land = tmS(V.s1, V.D - .05, u), vy = V.y / SC;
  const w = tmS(V.s0 - .5, V.s0 - .16, u) * (1 - tmS(V.s0 + .34, V.s0 + .62, u)) * tmS(.4, .55, V.top); // how much the hand is on it (a low bench she just clears)
  p.crouch = .1 + .1 * Math.sin(Math.PI * land) * .8; p.hips = [.1 * over, -.15 * over, -.5 * over * (.4 + .6 * w)]; p.spine = [.3 * rise * (1 - land) + .2 * land, .1 * over, -.42 * over * w]; p.chest = [.08, .05 * over, -.12 * over * w]; p.head = [-.1 - .1 * over, .05 * over, .5 * over * w];
  p.lArm = [-.75 * rise * (1 - land) - .5 * land, 0, .25]; p.lFore[0] = -.7; p.rArm = [-.35 * rise - .3 * land, 0, -.35 - .65 * over]; p.rFore[0] = -.75; p.lGrip = [lerp(.35, .02, w), .6, lerp(.4, .1, w)]; p.rGrip = [.35, .4, .35]; p.lWrist = [.1, 0, 0]; p.rWrist = [.1, 0, 0]; tmFinish(p);
  // the feet: up off the floor before the near edge, round to her right, over, and down beyond the far one
  const top = Math.max(0, V.top + F.feet);
  for (const [side, sg, a, b, c, d, x, z0, z1, z2] of [['r', -1, 0, V.s0 - .3, V.s1 + .1, V.D - .06, -.78, -.16, .16, .24], ['l', 1, .12, V.s0 - .1, V.s1 + .3, V.D + .16, -.56, -.3, -.12, -.12]]) { const up = tmS(a, b, u) * (1 - tmS(c, d, u)), y = top * up, out = tmS(a + .05, V.s0 + .1, u) * (1 - tmS(V.s1, V.D - .05, u));
    const z = u < V.s1 ? lerp(z0, z1, tmS(a, V.s0 + .1, u)) : lerp(z1, z2, tmS(V.s1, V.D - .1, u)), pt = .3 * up * (1 - out) + .1 * up; tmPlace(p, side, sg, lerp(sg * .1, x, out) / SC, tmAnkleY(y, pt) - vy, z / SC, -.25 * out, pt, 0); }
  if (w > 0) tmHand(p, F.hand[1] / SC, (V.top + .015) / SC - vy, (V.s0 + Math.min(F.hand[0], (V.s1 - V.s0) * .5) - u) / SC, w); }
// the left hand flat on a spot in her own frame, fingers the way she's going: shoulder, elbow (out and back) and wrist solved from wherever the trunk is
const _tHandQ = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0))), TM_PALM = .035;
function tmHand(p, X, Y, Z, w) { const [v, pole, ax, u, wv, w0] = _tv, U = FIG.upper, R = FIG.fore, at = _tHandP.set(0, FIG.hip - p.crouch, 0), e = k => _tq3.setFromEuler(_te.set(p[k][0], p[k][1], p[k][2]));
  _tq.identity().multiply(e('hips')).multiply(e('spine')); at.add(v.set(0, FIG.chestY, 0).applyQuaternion(_tq)); _tq.multiply(e('chest')); at.add(v.set(FIG.clavX, FIG.shY, 0).applyQuaternion(_tq)); _tq.multiply(e('lClav')); at.add(v.set(FIG.shX - FIG.clavX, 0, 0).applyQuaternion(_tq));
  _tq2.copy(_tq).invert(); v.set(X, Y + TM_PALM, Z - .05).sub(at).applyQuaternion(_tq2); pole.set(.7, .1, -1).applyQuaternion(_tq2);
  const d = clamp(v.length(), .12, (U + R) * .995), el = Math.PI - Math.acos(clamp((U * U + R * R - d * d) / (2 * U * R), -1, 1)); p.handGap = Math.max(0, v.length() - d);
  u.copy(v).normalize(); ax.crossVectors(u, pole).normalize(); wv.crossVectors(ax, u); _tm.makeBasis(ax, u, wv); const ay = -(U + R * Math.cos(el)), az = R * Math.sin(el), l = Math.hypot(ay, az); v.set(1, 0, 0); u.set(0, ay / l, az / l); w0.crossVectors(v, u); _tm2.makeBasis(v, u, w0).transpose(); _tm.multiply(_tm2);
  _te.setFromRotationMatrix(_tm, 'XYZ'); const A = [_te.x, _te.y, _te.z]; _tq.multiply(_tq3.setFromRotationMatrix(_tm)).multiply(_tq3.setFromAxisAngle(v, -el)).invert().multiply(_tHandQ); _te.setFromQuaternion(_tq, 'XYZ'); const W = [_te.x, _te.y, _te.z];
  delete p.handGap; for (let i = 0; i < 3; i++) { p.lArm[i] = lerp(p.lArm[i], A[i], w); p.lWrist[i] = lerp(p.lWrist[i], W[i], w); } p.lFore[0] = lerp(p.lFore[0], -el, w); }
const _tHandP = new THREE.Vector3();

// once a frame from updatePlayer: what the pose needs to know about how she's moving
function tenderMoveTick(pl, dt, o) { const mv = pl.mv || (pl.mv = { v: 0, spr: 0, settle: 0, top: 0, stopT: 9, turn: 0 });
  const v = pl.speed || 0; mv.spr = pl.sprinting ? clamp((pl.sprintT || 0) / 1.6, 0, 1) : Math.max(0, mv.spr - dt * 4);
  // a stop from a run: remember how fast she was going and let the knees take it
  if (v > mv.top) mv.top = v; else mv.top = Math.max(v, mv.top - dt * 2.5);
  if (o.free && v < .6 && mv.v >= .6 && mv.top > 2.2) { mv.stopT = 0; mv.stopA = clamp(mv.top / 5.5, .35, 1); }
  mv.stopT += dt; mv.settle = mv.stopT < .5 && v < 1 ? mv.stopA * Math.sin(Math.PI * mv.stopT / .5) : 0;
  mv.v = v; mv.rolling = !!pl.rolling; mv.va = pl.vault;
  const tr = angDiff(pl.lastYaw === undefined ? pl.yaw : pl.lastYaw, pl.yaw) / Math.max(dt, 1e-3); // read before 37 updates lastYaw
  mv.turn += (clamp(tr, -9, 9) - mv.turn) * Math.min(1, dt * 10);
  tmStepTick(pl, dt, o); return mv; }
// the roll: 37 turns her over about her hips; this turns the leading shoulder into it, and lifts or drops her so that whatever she's rolling over (hands,
// forearm, shoulder, back, hip, feet) is on the deck and nothing goes through it. Measured on the suit she's wearing: each part's outermost points, found once
const TM_HULLP = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17].map(i => { const y = 1 - (i + .5) / 9, r = Math.sqrt(1 - y * y), a = i * 2.4; return [r * Math.cos(a), y, r * Math.sin(a)]; });
function tmHull(H) { const key = H.helmet ? 'helm' : 'bare'; H.hull = H.hull || {}; if (H.hull[key]) return H.hull[key]; const out = []; H.root.updateMatrixWorld(true);
  for (const k of ['chest', 'spine', 'head', ...['l', 'r'].flatMap(s => ['Arm', 'Fore', 'Wrist', 'Leg', 'Knee', 'Ankle', 'Toe'].map(q => s + q))]) { const o = H.parts[k]; if (!o) continue; const inv = _tm.copy(o.matrixWorld).invert(), pts = [], own = new Set(Object.values(H.parts)); own.delete(o);
    if (k === 'head' && !H.helmet) pts.push(...TM_HULLP.map(d => new THREE.Vector3(d[0] * .1, .12 + d[1] * .115, d[2] * .11))); /* her skull; the hair gives */
    else (function walk(n) { if (n !== o && own.has(n)) return; if (n.isMesh && n.visible && n.geometry && n.geometry.attributes.position) { n.updateWorldMatrix(false, false); /* merged for drawing on a phone (draw-batch), a part no longer keeps this up to date itself */ const q = n.geometry.attributes.position, m = _tm2.multiplyMatrices(inv, n.matrixWorld).clone(), all = []; for (let i = 0; i < q.count; i += 2) all.push(new THREE.Vector3().fromBufferAttribute(q, i).applyMatrix4(m)); for (const d of TM_HULLP) { let b = null, bd = -9; for (const v of all) { const e = v.x * d[0] + v.y * d[1] + v.z * d[2]; if (e > bd) { bd = e; b = v; } } if (b) pts.push(b); } }
      for (const c of n.children) walk(c); })(o);
    out.push([k, o, pts]); }
  return H.hull[key] = out; }
function tenderRollFloor(pl, th, k) { const H = pl.h, R = TMOVE.roll, w = tmS(.02, .24, k) * (1 - tmS(R.to - .22, R.to, k)), hull = tmHull(H);
  H.tilt.rotation.set(th, R.turn * w, -R.tip * w); _tv[0].set(0, FIG.hip - H.cur.crouch, 0).applyEuler(H.tilt.rotation); H.tilt.position.set(-_tv[0].x, 0, -_tv[0].z); H.root.updateMatrixWorld(true);
  let lo = 9; for (const [k, o, pts] of hull) { const e = o.matrixWorld.elements; for (const v of pts) { const y = e[1] * v.x + e[5] * v.y + e[9] * v.z + e[13]; if (y < lo) { lo = y; H.rollLow = k; } } }
  H.tilt.position.y = -(lo - (pl.visY || 0)) / H.scale * tmS(0, .1, k) * (1 - tmS(.92, 1, k)); }
// out of a vault, as she goes back into her stride: how far to lift her so neither boot is through the deck (m)
function tenderLandLift(pl) { const H = pl.h; H.root.updateMatrixWorld(true); let lo = 0; for (const [k, o, pts] of tmHull(H)) if (/Toe|Ankle/.test(k)) { const e = o.matrixWorld.elements; for (const v of pts) lo = Math.min(lo, e[1] * v.x + e[5] * v.y + e[9] * v.z + e[13]); } return -lo; }
// whole-body lean into a turn (on the figure's tilt group, so the feet stay under her): rad
function tenderBank(pl) { const mv = pl.mv; if (!mv || pl.state !== 'idle' && pl.state !== 'run') return 0;
  return clamp(-mv.turn * (pl.speed || 0) * TMOVE.bank * tmS(1.5, 4, pl.speed || 0), -TMOVE.bankMax, TMOVE.bankMax); }
// ---------------------------------------------------------------- how everyone else moves: enemies, allies, crew, civilians
// poseFor hands every figure but Tender to castPose. Two halves:
//   feet    Each foot is a place on the floor. A planted foot stays at that place whatever the body does (walks on, strafes,
//           backs off, gets shouldered aside, turns, lunges); a clock geared to the ground actually covered says when it
//           lifts, and it comes down where the body is going to be. Nothing here moves a figure: it reads where the root is
//           and answers it, so the callers' own movement code stands. Same terms as Tender's gait (08b), whose smoothstep
//           and clavicle rules it uses; the leg solve is its own because these feet also go sideways and backwards.
//   body    A look is a row of numbers in CAST: how that kind of person carries, stands, walks and winds up. The poses are
//           rows in CPOSE. A new family is a new row, not new code.
// Needs s.h (the figure). Without it, in zero g or off the floor, the shared pose (08) stands, as it does for the states
// this file doesn't own: hit, float, down, getup, cower and the rest.
const CPOSE = { // left arm x, y(turn), z(out), elbow · right arm x, y, z, elbow · trunk x, y, z · head x · crouch · weapon pitch in the world (0 level ahead, -1.6 up, -2.6 back over the shoulder, + down)
  // ---- carried, nobody to fight
  hang: [-.06, 0, .13, -.26, -.06, 0, -.13, -.26, .02, 0, 0, 0, 0, .3],
  shoulder: [-.02, 0, .17, -.32, -.42, 0, -.12, -2.0, .07, 0, 0, .03, .01, -2.62], // bar or maul over the right shoulder
  present: [-.05, 0, .16, -1.15, -.06, 0, -.14, -1.35, -.04, 0, 0, -.06, 0, -1.55], // upright in the fist: drilled
  prowl: [-.3, 0, .24, -.8, .22, 0, -.3, -.5, .22, 0, 0, -.16, .06, .75], // low, the bar trailing at the knee
  wide: [-.16, 0, .42, -.62, -.16, 0, -.42, -.72, .03, 0, 0, 0, .01, .1], // arms off the body, as if they might drift
  gunlow: [-.5, .5, -.05, -.95, .1, 0, -.2, -.95, .05, .14, 0, 0, .02, .5],
  stiff: [.02, 0, .13, -.12, .02, 0, -.13, -.12, 0, 0, 0, 0, 0, .15],
  // ---- squared up
  gCrew: [-.95, 0, .34, -1.15, -.35, 0, -.62, -1.15, .2, -.2, 0, -.02, .08, -1.0], // bar cocked out to the side, free hand out
  gBrawl: [-.8, 0, .42, -1.55, -.62, 0, -.42, -1.75, .24, .12, 0, .1, .1, 0],
  gWarden: [-.7, .3, .12, -1.35, -.5, 0, -.4, -1.75, .05, .22, 0, -.02, .06, -1.75],
  gPoach: [-1.0, 0, .3, -.75, .5, 0, -.55, -.75, .38, -.35, 0, -.28, .11, .15], // down on the haunches, bar held back
  gOut: [-.75, 0, .72, -.95, -.7, 0, -.78, -1.35, .1, .1, 0, 0, .07, -1.35],
  gMaul: [-.85, .45, -.1, -1.0, -.45, 0, -.35, -1.5, .14, -.25, 0, -.02, .08, -2.1],
  gGun: [-.95, .5, -.1, -.8, -.25, 0, -.32, -1.2, .1, .22, 0, .02, .06, .05],
  gMach: [-.45, 0, .3, -.75, -.45, 0, -.3, -.75, .02, 0, 0, 0, .05, .05],
  gCordon: [-1.0, 0, .06, -1.75, -.7, 0, -.2, -1.8, .12, .22, 0, .1, .08, -1.9],
  // ---- windups: coil (reached early and held), cock (the last of it), hit (contact), through (the follow-through)
  sideA: [-1.3, 0, .1, -.25, -1.35, 0, -1.25, -.75, .05, -.7, -.12, .02, .12, -2.0], sideB: [-1.4, 0, .1, -.15, -1.45, 0, -1.45, -.95, .0, -.95, -.16, .02, .15, -2.45],
  sideH: [-.2, 0, .55, -.9, -1.45, 0, .05, -.15, .32, .5, .06, -.1, .16, -.1], sideF: [.25, 0, .5, -.9, -.95, 0, .55, -.25, .5, .85, .12, -.25, .22, .7],
  // the long-armed overhand: tall, the whole arm thrown back
  longA: [-1.0, 0, .75, -.2, -2.35, 0, -.95, -.25, -.12, -.5, -.1, .05, .02, -1.75], longB: [-1.05, 0, .95, -.15, -2.5, 0, -1.05, -.35, -.26, -.75, -.14, .1, .0, -2.2],
  longH: [.1, 0, .6, -.6, -1.4, 0, 0, -.08, .34, .45, .06, -.1, .1, -.05], longF: [.5, 0, .65, -.6, -.75, 0, .4, -.12, .55, .8, .1, -.25, .14, .6],
  chopA: [-.8, .3, .1, -1.35, -2.5, 0, -.3, -.55, -.14, -.25, 0, .05, .06, -1.8], chopB: [-.85, .3, .1, -1.35, -2.75, 0, -.25, -.75, -.22, -.35, 0, .08, .05, -2.35],
  chopH: [-.55, .3, .2, -1.3, -1.25, 0, -.05, -.1, .32, .3, 0, -.05, .13, .1], chopF: [-.4, .3, .2, -1.2, -.65, 0, .1, -.15, .48, .42, 0, -.15, .18, .95],
  lowA: [-1.2, 0, .45, -.4, .15, 0, -1.55, -.2, .34, -.55, -.12, -.25, .18, 1.75], lowB: [-1.25, 0, .5, -.3, .3, 0, -2.4, -.15, .38, -.8, -.2, -.28, .24, 2.1], // the body stays down, the bar goes up behind like a sting
  lowH: [.1, 0, .5, -1.0, -1.15, 0, -.15, -.2, .5, .4, .1, -.25, .2, .15], lowF: [.35, 0, .55, -1.0, -.7, 0, .5, -.25, .6, .85, .15, -.35, .26, .8],
  fistA: [-1.3, 0, .3, -.3, -.2, 0, -1.5, -.95, .06, -.75, -.16, .05, .1, 0], fistB: [-1.4, 0, .35, -.2, 0, 0, -1.75, -1.1, .0, -1.05, -.22, .05, .12, 0],
  fistH: [-.3, 0, .45, -1.7, -1.55, 0, .1, -.35, .32, .6, .08, -.1, .14, 0], fistF: [.1, 0, .4, -1.6, -1.35, 0, .6, -.7, .42, .95, .14, -.2, .18, 0],
  maulA: [-2.3, 0, .1, -.55, -2.4, 0, -.12, -.45, -.16, -.12, 0, .1, .08, -1.5], maulB: [-2.55, 0, .08, -.6, -2.65, 0, -.1, -.5, -.34, -.14, 0, .2, .05, -1.95],
  maulH: [-1.15, .25, -.05, -.15, -1.15, 0, .05, -.1, .5, .12, 0, -.2, .14, .25], maulF: [-.95, .25, -.05, -.15, -.95, 0, .05, -.1, .74, .16, 0, -.35, .19, .6],
  buttA: [-1.15, .4, .1, -1.35, .55, 0, -.7, -1.55, .12, -.65, -.08, .02, .1, -.45], buttB: [-1.1, .4, .1, -1.5, .75, 0, -.8, -1.7, .1, -.85, -.1, .02, .13, -.35],
  buttH: [-1.3, .4, -.1, -.35, -1.2, 0, -.1, -.35, .35, .45, .05, -.15, .14, -.2], buttF: [-1.2, .4, -.1, -.4, -1.25, 0, 0, -.25, .45, .55, .05, -.2, .16, -.1],
  machA: [-2.2, 0, .5, -.2, -2.2, 0, -.5, -.2, -.05, 0, 0, 0, .02, -1.65], machB: [-2.6, 0, .3, -.3, -2.6, 0, -.3, -.3, -.12, 0, 0, 0, 0, -1.95],
  machH: [-1.0, 0, .05, -.05, -1.0, 0, -.05, -.05, .5, 0, 0, 0, .16, .3], machF: [-.9, 0, .05, -.05, -.9, 0, -.05, -.05, .62, 0, 0, 0, .16, .55],
  // ---- shooting: up to the shoulder, then the kick; the net is whirled and let go; a boss's charge
  aimA: [-1.55, .45, -.05, -.25, -1.1, 0, -.4, -1.25, .12, .35, 0, .1, .11, 0], aimK: [-1.45, .45, -.05, -.7, -1.0, 0, -.5, -1.6, -.1, .2, 0, -.05, .07, -.35],
  netA: [-1.2, 0, .5, -.4, -2.6, 0, -.55, -.5, -.08, -.5, -.08, 0, .08, 0], netK: [.1, 0, .5, -.6, -1.3, 0, .15, -.1, .45, .55, 0, -.15, .14, 0],
  rushA: [-1.0, 0, .5, -1.4, -.5, 0, -.25, -2.0, .85, -.45, 0, -.6, .28, -1.9], rushR: [-1.15, 0, .3, -1.7, -.5, 0, -.2, -2.0, .68, -.5, 0, -.45, .14, -2.15], // the shoulder goes first, the maul rides on it
};
// step: metres a step at a crawl, and more per m/s · width: feet apart · stag: lead foot ahead in guard · toe: turned out · sway, twist,
// swing: pelvis, shoulders, arms · lean: into a run · lift: of the swinging foot · heel: heel peels up (0: a machine puts its foot down flat)
// · sink: soft knees · bounce · slack: seconds of recovery after a swing · atk: which row of CPOSE it swings with
const CAST_D = { step: [.33, .163], width: .1, stag: .13, toe: .12, sway: 1, twist: 1, swing: 1, lean: 1, lift: 1, heel: 1, sink: .014, bounce: 1, breath: 1, stoop: 0, slack: .5, load: .09, carry: 'hang', guard: 'gBrawl', atk: 'fist' };
const CAST = {
  // rival convict crews: hard used, heavy-footed, bar over the shoulder; swing it flat from the side like a pry on a hatch
  crew: { step: [.33, .141], width: .13, stag: .13, toe: .24, sway: 1.7, swing: 1.1, lean: 1.2, sink: .026, stoop: .1, carry: 'shoulder', guard: 'gCrew', atk: 'side' },
  // the League's outworkers: raised where nothing holds you down. Long loose bounding steps, arms off the body
  out: { step: [.4, .192], width: .11, stag: .15, toe: .1, sway: .8, twist: 1.3, swing: 1.3, lift: 1.5, bounce: 2, sink: .01, carry: 'wide', guard: 'gOut', atk: 'long' },
  // poachers: down for a night and gone. Low, quick, quiet; the bar comes up from behind the knee
  poach: { step: [.3, .178], width: .13, stag: .2, toe: .05, sway: .5, twist: .8, swing: .5, lean: 1.4, lift: .7, bounce: .4, sink: .055, stoop: .06, slack: .38, carry: 'prowl', guard: 'gPoach', atk: 'low' },
  // concession wardens: drilled and paid. Upright, short even steps, square to you; the blow is straight down over the shield
  warden: { step: [.3, .148], width: .1, stag: .1, toe: .04, sway: .35, twist: .5, swing: .5, lean: .5, bounce: .6, sink: .008, stoop: -.03, slack: .42, carry: 'present', guard: 'gWarden', atk: 'chop' },
  // the Cordon: her own service. Compact, balanced, hands up
  cordon: { step: [.3, .148], width: .1, stag: .16, toe: .06, sway: .6, twist: .9, swing: .8, guard: 'gCordon', atk: 'chop' },
  // convicts with nothing in their hands: brawlers. Round shoulders, wide feet, a haymaker you can see from the lift
  con: { step: [.32, .148], width: .14, stag: .15, toe: .25, sway: 1.6, twist: 1.2, swing: 1, lean: 1.2, sink: .03, stoop: .12, carry: 'hang', guard: 'gBrawl', atk: 'fist' },
  // the big ones, any crew: slow, rolling, all of it over the feet
  big: { step: [.34, .148], width: .15, stag: .16, toe: .26, sway: 2.1, twist: 1.2, swing: .8, lift: .8, bounce: 1.3, sink: .03, stoop: .06, slack: .95, load: .14, carry: 'shoulder', guard: 'gMaul', atk: 'maul' },
  // the Landing's machines: metronomes. Flat feet, no sway, no breath, a windup in clicks
  mach: { step: [.3, .118], width: .14, stag: .06, toe: 0, sway: 0, twist: 0, swing: .35, lean: .15, lift: 1.1, heel: 0, bounce: .3, breath: 0, sink: .01, slack: .8, load: 0, clicks: 4, carry: 'stiff', guard: 'gMach', atk: 'mach' },
  // ---- people
  civ: { swing: .9, lean: .8 },
  shift: { step: [.31, .163], sway: 1.3, toe: .16, stoop: .04, swing: .8 }, // the end of a long one
  rowed: { step: [.33, .178], sway: .7, toe: .06, swing: 1, sink: .008 },
  berthed: { step: [.29, .148], sway: .5, twist: .5, toe: .1, swing: .4, lean: .4, sink: .006, bounce: .5, stoop: -.02 }, // unhurried; others make way
  kid: { step: [.36, .222], sway: .8, twist: 1.4, swing: 1.6, lift: 1.4, bounce: 2 },
  old: { step: [.26, .111], width: .12, sway: 1.3, twist: .5, swing: .4, lift: .6, stoop: .16, sink: .03 }, // Miriam: 74, and a hip
  noor: { step: [.29, .155], sway: .5, twist: 1.1, swing: 1.1, stoop: .02 },
  sealer: { step: [.35, .148], width: .13, sway: 1.6, toe: .28, swing: .9, stoop: .05 },
  ruslan: { step: [.36, .148], width: .15, stag: .16, toe: .2, sway: 1.8, twist: 1.1, sink: .035, stoop: .07, carry: 'hang', guard: 'gBrawl', atk: 'fist' },
};
for (const k in CAST) CAST[k] = Object.assign({}, CAST_D, CAST[k]);
const CAST_NAME = { LEDGER: 'cordon', QUILL: 'cordon', IDRIS: 'cordon', DERYA: 'out', RUSLAN: 'ruslan', MIRIAM: 'old', NOOR: 'noor', SEALER: 'sealer' };
const CAST_TYPE = [[/^(warden|captain|ashcombe)/, 'warden'], [/^(poacher|chief)/, 'poach'], [/^(loader|colony|sentry|buried)/, 'mach'], [/^ruslan/, 'ruslan'], [/^convict/, 'con'], [/^(rival|boss)/, 'crew'], [/./, 'out']]; // bruisers, gunners, outworkers, the League: outworkers all
window.CAST = CAST; window.CPOSE = CPOSE; // tuning from the console
// which row a figure moves by. The big ones keep their family's feet and swing the maul
function castFor(e) { let k = 'out'; for (const [r, n] of CAST_TYPE) if (r.test(e.type)) { k = n; break; }
  const T = e.T, L = { ...CAST[k] }; if (T.weapon === 'maul' && k !== 'mach') Object.assign(L, k === 'crew' || k === 'out' ? CAST.big : { atk: 'maul', guard: 'gMaul', carry: 'shoulder', slack: .85, load: .13 });
  if (T.ranged) { L.carry = k === 'mach' ? 'gGun' : 'gunlow'; L.guard = 'gGun'; L.atk = 'butt'; } if (T.net) { L.carry = 'wide'; L.guard = 'gOut'; L.atk = 'fist'; L.net = true; }
  if (T.shield && k !== 'warden') { L.guard = 'gWarden'; L.atk = 'chop'; L.step = [.3, .19]; } if (T.runner || !T.weapon && k === 'out') L.atk = 'fist';
  e.h.wk = T.weapon || null; return e.h.cast = L; }
function castLook(h) { if (h.cast) return h.cast; const nm = h.face && h.face.name, L = CAST[CAST_NAME[nm]] || (h.scale < .8 ? CAST.kid : CAST[{ berthed: 'berthed', rowed: 'rowed', shift: 'shift', escort: 'cordon', convict: 'con', outworker: 'out' }[h.cls]] || (h.fig === 'cordon' ? CAST.cordon : CAST.civ));
  return h.cast = h.wk === 'gun' ? { ...L, carry: 'gunlow', guard: 'gGun', atk: 'butt' } : h.wk ? { ...L, carry: L === CAST.cordon ? 'present' : 'shoulder', guard: L === CAST.cordon ? 'gCordon' : 'gCrew' } : L; }

// ---- the feet
let CF_T, CF_S, CF_D, CF_A; // thigh, shin, the leg's reach, the ankle over the floor when the foot is flat (from FIG, which loads after this file)
const cfFoot = side => ({ side, x: 0, z: 0, w: 0, y: 0, u: -1, T: .3, x0: 0, z0: 0, w0: 0, lx: 0, lz: 0 });
function castLift(f, T) { if (f.u >= 0) return; f.u = 0; f.T = T; f.x0 = f.x; f.z0 = f.z; f.w0 = f.w; }
// where this foot belongs under a body standing at x, z and facing yaw
function castHome(f, g, C, x, z, yaw) { const sc = g.sc, X = f.side * (C.width + .03 * g.gw) * sc, Z = (f.side > 0 ? 1 : -1) * (C.stag * g.gw + g.load * C.load) * sc, c = Math.cos(yaw), s = Math.sin(yaw);
  g.hx = x + X * c + Z * s; g.hz = z - X * s + Z * c; }
const _cv = new THREE.Vector3();
// once a frame per figure: read what the root did, run the clock, lift and set down feet
function castGait(h, C, st) { const r = h.root.position, yaw = h.root.rotation.y; let g = h.gait;
  if (!g) { CF_T = FIG.thigh; CF_S = FIG.shin; CF_D = (CF_T + CF_S) * .992; CF_A = FIG.hip - CF_T - CF_S; }
  if (!g) g = h.gait = { on: false, t: 0, x: 0, z: 0, w: 0, vx: 0, vz: 0, v: 0, ph: Math.random(), mt: 0, mov: false, l: cfFoot(1), r: cfFoot(-1), gw: 0, sc: h.scale, hx: 0, hz: 0, air: .4, Ls: .5, run: 0, load: 0, skip: 0, lunge: false, dt: 0, st: '', fd: 1, sd: 0, lx: h.parts.lLeg.position.x };
  const dt = Math.min(.1, G.t - g.t), dx = r.x - g.x, dz = r.z - g.z; g.dt = 0; if (dt <= 0 && g.on) return g;
  const jump = G.t - g.t > .4 || dt <= 0 || dx * dx + dz * dz > 1; g.t = G.t; g.x = r.x; g.z = r.z;
  if (!g.on || jump) { const back = !g.on && !jump && g.mt > 0; g.on = true; g.vx = g.vz = g.v = 0; g.mov = false; g.mt = 0; for (const f of [g.l, g.r]) { castHome(f, g, C, r.x, r.z, yaw); f.x = g.hx; f.z = g.hz; f.w = yaw + f.side * C.toe; f.u = -1; f.y = 0;
      if (back) { const o = h.parts[f === g.l ? 'lAnkle' : 'rAnkle'].getWorldPosition(_cv), ex = o.x - g.hx, ez = o.z - g.hz, e = Math.hypot(ex, ez), q = Math.min(1, .6 * g.sc / (e || 1)); f.x = g.hx + ex * q; f.z = g.hz + ez * q; } } // out of a stagger: the feet are where the stagger left them
    g.w = yaw; return g; }
  g.dt = dt; g.mt += dt; const a = 1 - Math.exp(-16 * dt); g.vx += (dx / dt - g.vx) * a; g.vz += (dz / dt - g.vz) * a; const v = g.v = Math.sqrt(g.vx * g.vx + g.vz * g.vz), sc = g.sc; g.w = yaw;
  // the way they're going against the way they're facing: 1 ahead, 0 sideways, -1 backing off
  const cy = Math.cos(yaw), sy = Math.sin(yaw), fd = v > .05 ? (g.vx * sy + g.vz * cy) / v : 1, sd = v > .05 ? (g.vx * cy - g.vz * sy) / v : 0, k6 = Math.min(1, dt * 8); g.fd += (fd - g.fd) * k6; g.sd += (sd - g.sd) * k6;
  const vs = v / sc, run = g.run = tmS(1.9, 3.3, vs), Ls = g.Ls = Math.min(1.45, C.step[0] + C.step[1] * vs) * sc * (.62 + .38 * fd * fd - (fd < 0 ? .12 * fd * fd : 0)), duty = lerp(.6, .38, run) - .06 * tmS(3.6, 6, vs), rate = v / (2 * Ls); g.air = 1 - duty;
  const attack = st === 'strike', was = g.mov; g.mov = !attack && v > (was ? .1 : .2) * sc; const T = clamp((1 - duty) / Math.max(rate, .01), .13, .4);
  if (attack && g.st !== 'strike') { g.l.u = -1; castLift(g.l, .13); g.lunge = true; } // a blow steps in with the lead foot; the back foot holds the floor
  else if (g.mov && !was) { const p = f => (f.x - r.x) * g.vx + (f.z - r.z) * g.vz + f.side * .02 * sd, L = p(g.l) <= p(g.r); g.ph = L ? 0 : .5; castLift(L ? g.l : g.r, T); } // the foot left behind goes first
  else if (g.mov) { const p0 = g.ph; g.ph += rate * dt; if (Math.floor(g.ph) > Math.floor(p0)) castLift(g.l, T); if (Math.floor(g.ph + .5) > Math.floor(p0 + .5)) castLift(g.r, T); }
  if (!attack) g.lunge = false; g.st = st;
  const ld = st === 'windup' || st === 'rushup' ? 1 : 0; g.load += (ld - g.load) * Math.min(1, dt * 12);
  const half = g.mov ? duty / (2 * Math.max(rate, .01)) : 0, reach = g.mov ? Ls * duty + .3 * sc : (ld ? .09 : .13) * sc;
  for (const f of [g.l, g.r]) { const o = f === g.l ? g.r : g.l;
    if (f.u >= 0) { f.u = Math.min(1, f.u + dt / f.T); const u = f.u, rem = f.T * (1 - u) + half, lead = attack ? .1 : rem; // comes down where the body will be, half a stance ahead of it
      castHome(f, g, C, r.x + g.vx * lead, r.z + g.vz * lead, yaw); if (g.lunge && f === g.l) { g.hx += sy * .14 * sc; g.hz += cy * .14 * sc; }
      const e = u * u * (3 - 2 * u); f.x = f.x0 + (g.hx - f.x0) * e; f.z = f.z0 + (g.hz - f.z0) * e; f.w = f.w0 + angDiff(f.w0, yaw + f.side * C.toe) * e;
      f.y = (g.mov ? lerp(.065, .17, run) * C.lift : attack ? .07 : .045) * Math.sin(Math.PI * Math.pow(u, 1 - .3 * run)); if (u >= 1) { f.u = -1; f.y = 0; } }
    else { castHome(f, g, C, r.x, r.z, yaw); const ex = f.x - g.hx, ez = f.z - g.hz, e = Math.sqrt(ex * ex + ez * ez), tw = Math.abs(angDiff(f.w, yaw + f.side * C.toe));
      if (o.u < 0 && !attack && (e > reach || !g.mov && tw > .5)) castLift(f, g.mov ? T : .24); // pushed, turned or left standing awkwardly: take a step
      const far = (attack ? .75 : .85) * sc; if (e > far) { f.x = g.hx + ex / e * far; f.z = g.hz + ez / e * far; } }
    const wx = f.x - r.x, wz = f.z - r.z; f.lx = (wx * cy - wz * sy) / sc; f.lz = (wx * sy + wz * cy) / sc; }
  return g; }
// hip, knee and ankle that put a foot at (lx, y, lz) under this pelvis. hy, hz: the pelvis' turn and drop (x is never used here)
function castLeg(p, L, K, A, To, side, hx, lx, y, lz, hy, hz, crouch, pitch, yaw, planted) {
  const sp = Math.sin(pitch), cp = Math.cos(pitch), up = pitch > 0 ? .07 * (cp - 1) + .1 * sp : -.05 * sp * .5; if (pitch > 0) lz += .1 * (1 - cp) + .07 * sp; // a raised heel turns on the ball of the foot, which stays put
  let ty = CF_A + y + up - (FIG.hip - crouch); const c1 = Math.cos(hy), s1 = Math.sin(hy), c2 = Math.cos(hz), s2 = Math.sin(hz);
  let x = lx * c1 - lz * s1, z = lx * s1 + lz * c1; const x2 = x * c2 + ty * s2; ty = ty * c2 - x * s2; x = x2 - side * hx;
  let d = Math.sqrt(x * x + ty * ty + z * z); if (d > CF_D) { const k = CF_D / d; x *= k; ty *= k; z *= k; d = CF_D; }
  const kn = Math.PI - Math.acos(clamp((CF_T * CF_T + CF_S * CF_S - d * d) / (2 * CF_T * CF_S), -1, 1)), c = CF_T + CF_S * Math.cos(kn), sn = CF_S * Math.sin(kn), b = Math.asin(clamp(x / c, -.9, .9));
  let a = Math.atan2(z, ty) - Math.atan2(-sn, -c * Math.cos(b)); if (a > Math.PI) a -= 2 * Math.PI; else if (a < -Math.PI) a += 2 * Math.PI;
  L[0] = a; L[1] = 0; L[2] = b; K[0] = kn; K[1] = K[2] = 0; A[0] = -a - kn + pitch; A[1] = clamp(yaw - hy, -.7, .7); A[2] = -b - hz; To[0] = planted ? -Math.max(0, pitch) * .85 : pitch * .2; To[1] = To[2] = 0; }
const cfReach = (lx, lz) => { const r2 = Math.min(lx * lx + lz * lz, CF_D * CF_D * .8); return FIG.hip - CF_A - Math.sqrt(CF_D * CF_D * .995 - r2); }; // how far the hips must drop for the leg to get there
function castFeet(p, g, C, crouch, hy, hz) { const run = g.run, mw = g.mw, span = Math.max(.24, g.Ls * (1 - g.air) / g.sc);
  for (const f of [g.l, g.r]) { const back = -f.lz / span, u = f.u; let pt;
    if (u >= 0 && g.mov) pt = g.fd < 0 ? .25 * (1 - tmS(.2, .8, u)) : .6 * C.heel * (1 - tmS(.05, .4, u)) - .2 * C.heel * tmS(.45, .9, u) * (1 - run); else if (u >= 0) pt = .25 * C.heel * Math.sin(Math.PI * u);
    else pt = C.heel * (.62 * tmS(.45, 1.1, back) - .2 * tmS(.6, 1, -back) * (1 - run) * mw * Math.max(0, g.fd));
    f.pt = f.pt === undefined ? pt : f.pt + (pt - f.pt) * Math.min(1, g.dt * 26); }
  for (const f of [g.l, g.r]) if (f.u < 0) crouch = Math.max(crouch, Math.min(.17, cfReach(f.lx - f.side * g.lx, f.lz) - (f.pt > 0 ? .1 * Math.sin(f.pt) : 0)));
  g.cr = g.cr === undefined ? crouch : Math.max(crouch, g.cr + (crouch - g.cr) * Math.min(1, g.dt * 34)); p.crouch = g.cr;
  castLeg(p, p.lLeg, p.lKnee, p.lAnkle, p.lToe, 1, g.lx, g.l.lx, g.l.y, g.l.lz, hy, hz, g.cr, g.l.pt, angDiff(g.w, g.l.w), g.l.u < 0);
  castLeg(p, p.rLeg, p.rKnee, p.rAnkle, p.rToe, -1, g.lx, g.r.lx, g.r.y, g.r.lz, hy, hz, g.cr, g.r.pt, angDiff(g.w, g.r.w), g.r.u < 0); }

// ---- the body
const CAST_FAR = 18; // metres from the camera
const _cb = new Float32Array(14); // the row being mixed
const cbSet = a => { for (let i = 0; i < 14; i++) _cb[i] = a[i]; }, cbMix = (a, w) => { if (w > 0) for (let i = 0; i < 14; i++) _cb[i] += (a[i] - _cb[i]) * w; };
const CAST_OWN = { idle: 1, run: 1, windup: 1, strike: 1, aim: 1, rushup: 1, rush: 1 }, CAST_FEET = { talk: 1, use: 1, lantern: 1 };
const CAST_EXACT = ['lLeg', 'rLeg', 'lKnee', 'rKnee', 'lAnkle', 'rAnkle', 'lToe', 'rToe', 'hips'], CAST_QUICK = ['lArm', 'rArm', 'lFore', 'rFore', 'spine', 'chest', 'head'];
const cSet = (a, x, y, z) => { a[0] = x; a[1] = y; a[2] = z; };
function castWeapon(h, tgt, dt) { const n = h.hand.rotation; n.x += (tgt - n.x) * Math.min(1, dt * 16); } // the grip turns in the hand so a bar or a barrel points where the pose says
function castPose(s) { const h = s.h, st = s.state;
  if (!h || !h.fig || G.zeroG || h.root.position.y > .3 || !(CAST_OWN[st] || CAST_FEET[st])) { if (h && h.gait) { const g = h.gait; g.on = false; g.t = G.t; g.x = h.root.position.x; g.z = h.root.position.z; if (h.wk) castWeapon(h, 0, 1 / 60); } return poseDetail(poseBase(s), s); }
  const G0 = h.gait; if (G0 && G0.on && G0.st === st && st === 'idle') { const r = h.root.position, c = camera.position, ax = r.x - c.x, az = r.z - c.z; // too far off to see a foot land: worked out every third frame, held in between
    if (ax * ax + az * az > CAST_FAR * CAST_FAR && (G0.skip = (G0.skip + 1) % 3)) return h.castP; }
  const C = castLook(h), g = castGait(h, C, st), dt = g.dt, t = s.t || 0, own = CAST_OWN[st], att = st === 'windup' || st === 'strike' || st === 'aim' || st === 'rushup', k = clamp(s.k || 0, 0, 1);
  g.gw += ((s.guard || att ? 1 : 0) - g.gw) * Math.min(1, dt * 6); if (!g.mt) g.gw = s.guard ? 1 : 0;
  const mw = g.mw = g.mov || g.v > .1 ? tmS(.05, .7, g.v) : 0, run = g.run, gw = g.gw, air = g.air, ph = g.ph, tau = Math.PI * 2, mid = air + (1 - air) / 2, fast = tmS(3.6, 6, g.v / g.sc);
  let p; if (own) p = h.castP || (h.castP = ZERO()); else p = poseDetail(poseBase({ ...s, speed: 0 }), s);
  // the pelvis: turned with the swinging leg and part of the way to where they're going, dropped on the swinging side
  const sw = Math.cos(tau * (ph - air)), way = g.mov ? clamp(Math.atan2(g.sd * Math.sign(g.fd || 1), Math.abs(g.fd)), -1, 1) * .5 * mw : 0; g.way = (g.way || 0) + (way - (g.way || 0)) * Math.min(1, dt * 7);
  const ws = Math.sin((t + h.root.id) * .4) * (1 - mw) * (1 - gw * .7), hz = (.035 * C.sway * Math.cos(tau * (ph - mid)) * (1 - .5 * run) * mw + .03 * ws * C.breath);
  let hy = -.1 * C.twist * sw * mw + g.way, crouch;
  if (own) {
    cbSet(CPOSE[C.carry]); cbMix(CPOSE[C.guard], gw); let blade = 0; const A = C.atk;
    if (st === 'windup') { let c = C.clicks ? Math.min(1, Math.ceil(k * C.clicks) / (C.clicks - 1)) : tmS(0, .42, k); cbMix(CPOSE[A + 'A'], c); cbMix(CPOSE[A + 'B'], C.clicks ? tmS(.7, .8, k) : tmS(.4, 1, k)); // in early, held, then drawn that last bit further
      if (!C.clicks) _cb[7] += Math.sin(t * 38) * .02 * k; blade = -.4 * c * (_cb[9] < 0 ? 1 : 0); }
    else if (st === 'strike') { const e = tmS(0, .24, k), f = tmS(.22, .6, k); cbSet(CPOSE[A + 'B']); cbMix(CPOSE[A + 'H'], e * e); cbMix(CPOSE[A + 'F'], f); blade = lerp(-.4, .3, e); } // contact is at .08 s of .35: all of the swing is spent getting there
    else if (st === 'aim') { if (C.net) { cbMix(CPOSE.netA, tmS(0, .3, k)); const a = t * 11; _cb[4] += Math.sin(a) * .28; _cb[6] += Math.cos(a) * .28; } else cbMix(CPOSE.aimA, tmS(0, .35, k)); blade = -.3 * tmS(0, .35, k); }
    else if (st === 'rushup') { cbMix(CPOSE.rushA, tmS(0, .4, k)); _cb[8] += Math.sin(t * 9) * .04; blade = -.4; }
    else if (st === 'rush') cbMix(CPOSE.rushR, 1);
    else if (s.since < 1.2) { const big = C.slack, w = 1 - tmS(big * .25, big, s.since); if (w > 0) { cbMix(CPOSE[s.shot ? (C.net ? 'netK' : 'aimK') : A + 'F'], s.shot ? w * (C.net ? 1 : 1 - tmS(.05, .3, s.since)) : w); } } // the swing has to be hauled back in before he's any use again
    const b = _cb, br = Math.sin(t * 1.8 + h.root.id) * .02 * C.breath, free = (1 - .75 * gw) * mw * (att ? 0 : 1), as = Math.cos(tau * (ph - air - .04)) * lerp(.28, .55, run) * (1 + .5 * fast) * C.swing * (g.fd < 0 ? .4 : 1) * free, armed = h.wk ? .35 : 1, cb2 = Math.cos(2 * tau * (ph - mid));
    // arms answer the legs, bent up as the pace rises (less with something in the hand)
    const el = (-.95 * run - .2 * fast) * free;
    cSet(p.lArm, b[0] + as, b[1], b[2] + .06 * run * free); cSet(p.lFore, b[3] + el * (b[3] > -1 ? 1 : .2), 0, 0); cSet(p.rArm, b[4] - as * armed, b[5], b[6] - .06 * run * free); cSet(p.rFore, b[7] + el * armed * (b[7] > -1 ? 1 : .2), 0, 0);
    // trunk into the run, shoulders against the pelvis, eyes on whoever or whatever is ahead
    const lean = (lerp(.045, .15, run) + .1 * fast) * C.lean * mw * g.fd, ty = b[9] + .1 * C.twist * (1 + .5 * run) * sw * mw * (1 - .5 * gw) - g.way;
    hy += blade * .5; cSet(p.spine, b[8] + C.stoop + lean + br, ty - blade * .5, b[10] - hz * .8 + .035 * ws * C.breath);
    cSet(p.chest, br + p.spine[0] * .2, p.spine[1] * .25, 0); const tw = hy + p.spine[1] + p.chest[1];
    cSet(p.head, b[11] - (C.stoop + lean) * .75 - b[8] * .45 - br, -tw * (gw || att ? .72 : .5), -p.spine[2] * .8);
    crouch = b[12] + C.sink + (C.bounce * (run > 0 ? lerp(.016, .035, run) * (.5 + (run > .5 ? .5 : -.5) * cb2) : .016 * (.5 - .5 * cb2))) * mw + Math.abs(ws) * .012 + (gw && !att && C.breath ? .008 * Math.sin(t * 4.2 + h.root.id) * gw : 0);
    // hands: a fist when it matters or when it's round something, loose otherwise
    const fist = gw > .5 || att, gl = fist ? .95 : .36 + .4 * run; cSet(p.lGrip, gl, .12, fist ? .92 : .45); const gr = h.wk ? .95 : gl; cSet(p.rGrip, gr, .12, gr > .9 ? .92 : .45);
    cSet(p.lWrist, fist ? -.05 : .15, 0, fist ? 0 : .1); cSet(p.rWrist, fist || h.wk ? -.05 : .15, 0, fist ? 0 : -.1); tmFinish(p);
    if (h.wk && dt) castWeapon(h, clamp(b[13] - p.rArm[0] - p.rFore[0] - p.spine[0] - p.chest[0], -1.1, 2.5), st === 'strike' ? dt * 3 : dt);
  } else crouch = p.crouch + C.sink;
  cSet(p.hips, 0, hy, hz); castFeet(p, g, C, crouch, hy, hz);
  // the rig follows the pose with a lag the callers choose (6 to 12 a second), which smears a stride. The feet go on exactly
  // (after a moment to settle in), the swing nearly so; the caller's own blend then has nothing left to do
  const cur = h.cur, ex = g.mt > .22 ? 1 : 1 - Math.exp(-22 * dt), q = 1 - Math.exp(-(st === 'strike' ? 60 : att ? 14 : 11 * mw) * dt);
  for (const n of CAST_EXACT) { const c = cur[n], a = p[n]; for (let i = 0; i < 3; i++) a[i] = c[i] += (a[i] - c[i]) * ex; } p.crouch = cur.crouch += (p.crouch - cur.crouch) * ex;
  if (own && q > 0) for (const n of CAST_QUICK) { const c = cur[n], a = p[n]; for (let i = 0; i < 3; i++) c[i] += (a[i] - c[i]) * q; }
  return p; }
// ---------------------------------------------------------------- faces and helmets: shared skin, hair, face map, helmet stencils
const SKIN = [0x8d5a3c, 0xc68a62, 0xe0b48f, 0x5e3a26, 0xa86f4c, 0xf0c8a8, 0x7a4a30, 0xb47a52, 0x4a2e1e], HAIR = [0x1a1410, 0x2e2018, 0x4a3020, 0x6a4a2a, 0x8a8478, 0x9a5a2a, 0x3a2a24, 0xc8b890];
const FACE_MATS = {}, HAIR_MATS = {}, FACES = [], FING_GEO = {};
const POSTURE = { berthed: [-.07, -.16], rowed: [-.03, -.06], shift: [.05, .02], escort: [-.02, 0], convict: [.06, .1], outworker: [.03, 0] }; // chest lean, chin (negative is up)
// drawn white so the skin colour tints it. An atlas of eight faces, 4 x 2: open, glance left, glance right, blink, talk, talk (half), wince, open.
const FACE_TEX = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
  const one = (ox, oy, f) => { g.save(); g.translate(ox, oy); g.beginPath(); g.rect(0, 0, 128, 128); g.clip();
    const sh = g.createRadialGradient(64, 62, 20, 64, 62, 64); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(60,30,20,.28)'); g.fillStyle = sh; g.fillRect(0, 0, 128, 128);
    const look = f === 1 ? -3 : f === 2 ? 3 : 0, shut = f === 3, wince = f === 6;
    for (const x of [47, 81]) { g.fillStyle = 'rgba(70,40,30,.22)'; g.beginPath(); g.ellipse(x, 52, 11, 7, 0, 0, 7); g.fill();
      if (shut || wince) { g.strokeStyle = 'rgba(40,24,16,.9)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - 7, 52 + (wince ? (x < 64 ? -1 : 1) : 0)); g.quadraticCurveTo(x, wince ? 49 : 55, x + 7, 52 + (wince ? (x < 64 ? 1 : -1) : 0)); g.stroke(); }
      else { g.fillStyle = '#f4efe8'; g.beginPath(); g.ellipse(x, 52, 6.5, 3.4, 0, 0, 7); g.fill(); g.fillStyle = '#2a1a12'; g.beginPath(); g.arc(x + (x < 64 ? 1 : -1) + look, 52, 2.9, 0, 7); g.fill(); }
      g.strokeStyle = 'rgba(40,24,16,.85)'; g.lineWidth = 3; g.beginPath(); const bz = wince ? 4 : 0; g.moveTo(x - 8, 42 + (x < 64 ? 1 : 0) + (wince && x > 64 ? bz : 0)); g.quadraticCurveTo(x, 38 + bz, x + 8, 42 + (x < 64 ? 0 : 1) + (wince && x < 64 ? bz : 0)); g.stroke(); }
    g.fillStyle = 'rgba(80,40,30,.25)'; g.beginPath(); g.moveTo(64, 52); g.lineTo(58, 72); g.lineTo(68, 72); g.fill();
    if (f === 4 || f === 5) { g.fillStyle = 'rgba(60,20,20,.85)'; g.beginPath(); g.ellipse(64, 87, 9, f === 4 ? 5 : 2.6, 0, 0, 7); g.fill(); }
    else if (wince) { g.strokeStyle = 'rgba(110,50,45,.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(52, 88); g.lineTo(58, 85); g.lineTo(64, 88); g.lineTo(70, 85); g.lineTo(76, 88); g.stroke(); }
    else { g.strokeStyle = 'rgba(110,50,45,.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(53, 86); g.quadraticCurveTo(64, 89, 75, 86); g.stroke(); }
    g.fillStyle = 'rgba(180,80,70,.12)'; for (const x of [40, 88]) { g.beginPath(); g.arc(x, 72, 9, 0, 7); g.fill(); } g.restore(); };
  for (let f = 0; f < 8; f++) one((f % 4) * 128, (f < 4 ? 0 : 1) * 128, f === 7 ? 0 : f); }, false);
// the anime face: big eyes with a coloured iris and two highlights, fine brows, a small nose and mouth, a blush.
// Painted in full colour (the skin is in the texture). Same 4 x 2 frame layout as FACE_TEX, so the same animation drives it.
// a look: { skin, iris: [dark, light], brow, male, age, stubble } (Tender's is the default)
const AFT = {};
function animeFaceTex(L = {}) { const key = JSON.stringify(L); if (AFT[key]) return AFT[key]; const IR = L.iris || ['#2c3f36', '#6f9a82'];
  return AFT[key] = canvasTex(512, 256, (g, w, h) => {
  const one = (ox, oy, f) => { g.save(); g.translate(ox, oy); g.beginPath(); g.rect(0, 0, 128, 128); g.clip(); g.fillStyle = L.skin || '#f1cfb6'; g.fillRect(0, 0, 128, 128);
    const sh = g.createLinearGradient(0, 90, 0, 128); sh.addColorStop(0, 'rgba(200,120,100,0)'); sh.addColorStop(1, 'rgba(200,120,100,.28)'); g.fillStyle = sh; g.fillRect(0, 0, 128, 128);
    const look = f === 1 ? -3.5 : f === 2 ? 3.5 : 0, shut = f === 3, wince = f === 6;
    for (const [x, s] of [[45, -1], [83, 1]]) {
      if (shut) { g.strokeStyle = '#2a1712'; g.lineWidth = 3.2; g.beginPath(); g.moveTo(x - 12, 62); g.quadraticCurveTo(x, 70, x + 12, 62); g.stroke(); }
      else if (wince) { g.strokeStyle = '#2a1712'; g.lineWidth = 3.2; g.beginPath(); g.moveTo(x - 11, 56); g.lineTo(x + s * 2, 62); g.lineTo(x - 11, 68); g.stroke(); }
      else { g.fillStyle = '#fbf7f2'; g.beginPath(); g.ellipse(x, 62, L.male ? 10.5 : 12, L.male ? 11 : 13.5, 0, 0, 7); g.fill();
        const ir = g.createLinearGradient(0, 50, 0, 75); ir.addColorStop(0, IR[0]); ir.addColorStop(1, IR[1]); g.fillStyle = ir; g.beginPath(); g.ellipse(x + look, 63, L.male ? 7.2 : 8.5, L.male ? 8.6 : 11, 0, 0, 7); g.fill();
        g.fillStyle = '#121a16'; g.beginPath(); g.ellipse(x + look, 63, 3.6, 5.2, 0, 0, 7); g.fill();
        g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x + look - 3, 58, 2.6, 0, 7); g.fill(); g.beginPath(); g.arc(x + look + 3, 68, 1.3, 0, 7); g.fill();
        g.strokeStyle = '#1c100c'; g.lineWidth = L.male ? 2.4 : 4; g.beginPath(); g.moveTo(x - 13, 58); g.quadraticCurveTo(x, 46, x + 14, 56); g.stroke(); // the upper lash, heavy
        g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - 9, 74); g.quadraticCurveTo(x, 77, x + 9, 74); g.stroke(); }
      g.strokeStyle = L.brow || '#3a1e16'; g.lineWidth = L.male ? 4.4 : 2.6; g.beginPath(); const by = wince ? 44 : 40; g.moveTo(x - 12, by + (s < 0 ? 2 : -1)); g.quadraticCurveTo(x, by - 4 - (wince ? -3 : 0), x + 12, by + (s < 0 ? -1 : 2)); g.stroke(); } // brows: a little determined
    g.strokeStyle = 'rgba(150,80,60,.6)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(66, 74); g.lineTo(63, 82); g.stroke(); // nose
    if (!L.male && !L.age) { g.fillStyle = 'rgba(235,120,110,.22)'; for (const x of [34, 94]) { g.beginPath(); g.ellipse(x, 80, 9, 5, 0, 0, 7); g.fill(); } } // blush
    if (L.age) { g.strokeStyle = `rgba(120,70,50,${L.age > 60 ? .45 : .3})`; g.lineWidth = 1.2; for (const [x, s] of [[45, -1], [83, 1]]) for (const k of [-4, 0, 4]) { g.beginPath(); g.moveTo(x + s * 15, 62 + k); g.lineTo(x + s * 21, 61 + k * 1.6); g.stroke(); }
      g.beginPath(); g.moveTo(54, 80); g.quadraticCurveTo(50, 89, 53, 97); g.moveTo(74, 80); g.quadraticCurveTo(78, 89, 75, 97); g.stroke(); if (L.age > 60) { g.beginPath(); g.moveTo(44, 30); g.lineTo(84, 30); g.moveTo(48, 24); g.lineTo(80, 24); g.stroke(); } }
    if (L.stubble) { g.fillStyle = 'rgba(40,30,25,.2)'; g.beginPath(); g.ellipse(64, 104, 34, 16, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(64, 90, 14, 5, 0, 0, 7); g.fill(); }
    if (f === 4 || f === 5) { g.fillStyle = '#7a2e2a'; g.beginPath(); g.ellipse(64, 94, 6, f === 4 ? 4.5 : 2.4, 0, 0, 7); g.fill(); }
    else if (wince) { g.strokeStyle = '#6a2a26'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(56, 95); g.lineTo(72, 95); g.stroke(); }
    else { g.strokeStyle = '#8a3a32'; g.lineWidth = 2; g.beginPath(); g.moveTo(58, 93); g.quadraticCurveTo(65, 95, 71, 92); g.stroke(); } // a half smile, on one side
    g.restore(); };
  for (let f = 0; f < 8; f++) one((f % 4) * 128, (f < 4 ? 0 : 1) * 128, f === 7 ? 0 : f); }, false); }
const ANIME_FACE = animeFaceTex();
// map the front of a head onto the face texture (u across, v up); the back of the head gets plain skin
function faceUV(geo, span, frontOnly) { const P = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (frontOnly && z < .02) uv.setXY(i, .02, .98); else uv.setXY(i, clamp(.5 + x / span, .02, .98), clamp(.53 + y / span, .02, .98)); } return geo; }
const SEAM_MAT = new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: .6, metalness: .5 });
const DECAL_GEO = new THREE.PlaneGeometry(.075, .075);
const DECAL_MATS = [ // Cordon chevron, work-rig hazard stripes, convict stencil number
  g => { g.fillStyle = '#d8e4f0'; g.beginPath(); g.moveTo(10, 30); g.lineTo(32, 14); g.lineTo(54, 30); g.lineTo(54, 40); g.lineTo(32, 24); g.lineTo(10, 40); g.fill(); g.fillRect(28, 44, 8, 10); },
  g => { g.save(); g.beginPath(); g.rect(6, 18, 52, 28); g.clip(); for (let x = -40; x < 70; x += 14) { g.fillStyle = '#e0b020'; g.beginPath(); g.moveTo(x, 46); g.lineTo(x + 7, 46); g.lineTo(x + 35, 18); g.lineTo(x + 28, 18); g.fill(); } g.restore(); },
  g => { g.fillStyle = '#e8e0c8'; g.font = 'bold 26px monospace'; g.textAlign = 'center'; g.fillText('D-' + (10 + ((Math.random() * 89) | 0)), 32, 42); },
].map(draw => new THREE.MeshStandardMaterial({ map: canvasTex(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); draw(g); }, false), transparent: true, depthWrite: false, roughness: .7, polygonOffset: true, polygonOffsetFactor: -2 }));
// hands: a palm, fingers in joints, a thumb that opposes. Named people get three joints a finger; a crowd gets two and one block
function humanHands(lWrist, rWrist, mat, FULL) {
  const fing = { l: [], r: [] }, thumb = {};
  const fgeo = (w, l, d) => { const k = w + ':' + l + ':' + d; return FING_GEO[k] || (FING_GEO[k] = boxGeo(w, l, d, 1, Math.min(w, d) * .45).translate(0, -l / 2, 0)); };
  for (const [wrist, side, key] of [[lWrist, 1, 'l'], [rWrist, -1, 'r']]) {
    const palm = new THREE.Mesh(boxGeo(.075, .085, .045, 1, .02), mat); palm.position.y = -.045; wrist.add(palm);
    const segs = FULL ? [.03, .024, .019] : [.042, .034], cols = FULL ? [-.027, -.009, .009, .027] : [0];
    for (const x of cols) { let par = wrist; const chain = [];
      segs.forEach((L, i) => { const j = new THREE.Group(); j.position.set(i ? 0 : x * side, i ? -segs[i - 1] : -.088, i ? 0 : .003); par.add(j);
        j.add(new THREE.Mesh(fgeo(FULL ? .016 : .072, L, FULL ? .019 : .044), mat)); chain.push(j); par = j; });
      fing[key].push(chain); }
    const tb = new THREE.Group(); tb.position.set(-side * .036, -.035, .012); tb.rotation.set(.3, -side * .5, -side * .6); wrist.add(tb);
    const t2 = new THREE.Group(); t2.position.y = -.03; tb.add(t2); tb.add(new THREE.Mesh(fgeo(.02, .03, .02), mat)); t2.add(new THREE.Mesh(fgeo(.018, .025, .018), mat)); thumb[key] = [tb, t2]; }
  return { fing, thumb };
}
// the shared anime head (the crews): a tapered sphere, ears, a sculpted cap of hair in one of a few styles
function crewHead(o, neck, animeParts, skinT) {
    const skinM = rimLight(new THREE.MeshStandardMaterial({ map: skinT, roughness: .7, metalness: 0, emissive: 0xffffff, emissiveMap: skinT, emissiveIntensity: .08 }));
    const LQ = o.lite ? .6 : 1, hg = new THREE.SphereGeometry(.112, Math.round(28 * LQ), Math.round(20 * LQ)), P = hg.attributes.position; // taper the jaw, lengthen the chin a touch
    for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (y < 0) { const k = 1 + y * 2.1; x *= k; z *= .96 + .04 * k; y *= 1.12; } P.setXYZ(i, x, y, z); } hg.computeVertexNormals();
    const head = new THREE.Mesh(faceUV(hg, .2, true), skinM); head.position.set(0, .115, .008); head.scale.set(.94, 1.02, .98); neck.add(head); animeParts.push(head);
    if (!o.lite) for (const sd of [-1, 1]) { const ear = new THREE.Mesh(new THREE.SphereGeometry(.022, 10, 8), skinM); ear.scale.set(.5, 1, .8); ear.position.set(sd * .102, .112, 0); neck.add(ear); animeParts.push(ear); }
    const hairM = rimLight(new THREE.MeshStandardMaterial({ color: o.hair ?? 0x5a2a1e, roughness: .55, metalness: .05 }));
    const cap = new THREE.Mesh(new THREE.SphereGeometry(.124, Math.round(24 * LQ), Math.round(14 * LQ), 0, Math.PI * 2, 0, 1.78), hairM); cap.position.set(0, .126, -.01); cap.rotation.x = -.42; cap.scale.set(1.02, 1, 1.04); neck.add(cap); animeParts.push(cap);
    const lock = (x, y, z, r, h, rx, rz, sz = .45) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), hairM); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); m.scale.z = sz; neck.add(m); animeParts.push(m); return m; };
    const HS = o.hairStyle || 'tender', ball = (x, y, z, r, sy = 1) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), hairM); m.position.set(x, y, z); m.scale.y = sy; neck.add(m); animeParts.push(m); return m; };
    if (HS === 'tender') {
    // the fringe: strands rooted under the cap, hanging forward over her brow; longer and swept to her right, cropped short over the left ear
    [[-.07, .175, .072, .03, .13, -.32], [-.04, .182, .084, .029, .12, -.16], [-.008, .186, .09, .027, .105, -.03], [.025, .184, .088, .025, .09, .12], [.056, .178, .078, .022, .07, .28]]
      .forEach(([x, y, z, r, h, rz]) => lock(x, y, z, r, h, Math.PI - .55, rz));
    lock(-.103, .085, .03, .03, .2, Math.PI - .08, .1, .55); // the long lock down past her right jaw
    lock(.1, .13, -.012, .026, .07, Math.PI, -.2, .5); // cropped short over the left ear
    for (let i = 0; i < 5; i++) lock(-.07 + i * .035, .075 - Math.abs(i - 2) * .006, -.098, .03, .11, Math.PI + .45, (i - 2) * .14, .5); // the back, tapering to the nape
    } else if (HS === 'short') { // Sealer: a short crop, receding, grey coming in at the sides
      cap.rotation.x = -.85; for (const sd of [-1, 1]) lock(sd * .098, .12, -.02, .03, .07, Math.PI, sd * -.15, .55);
    } else if (HS === 'buzz') { // Ruslan: clippered to the skull
      cap.scale.set(.97, .93, .97); cap.rotation.x = -.6;
    } else if (HS === 'braid') { // Noor: parted in the middle, one long braid down her back
      for (const [x, rz] of [[-.045, -.25], [-.015, -.08], [.015, .08], [.045, .25]]) lock(x, .182, .078, .024, .06, Math.PI - .6, rz);
      for (let i = 0; i < 7; i++) ball(0, .07 - i * .045, -.118 - Math.min(i, 2) * .01, .026 - i * .0018, 1.25);
    } else if (HS === 'bun') { // Miriam: grey, pinned up, two loose strands
      ball(0, .2, -.07, .05); for (const sd of [-1, 1]) lock(sd * .088, .1, .07, .012, .1, Math.PI - .1, sd * .1, .6);
    } else if (HS === 'long') { // Derya: long, swept to one side, down past her shoulders
      [[-.06, .18, .075, -.5], [-.02, .186, .086, -.3], [.02, .184, .084, -.15]].forEach(([x, y, z, rz]) => lock(x, y, z, .028, .12, Math.PI - .5, rz));
      for (let i = 0; i < 6; i++) lock(-.08 + i * .032, .02, -.095, .034, .26, Math.PI + .15, (i - 2.5) * .06, .5);
    }
}
function humanoid(o) {
  const ANIME = !!o.anime, HIPY = ANIME ? 1.03 : .95; // anime proportions: longer legs, a slimmer chest
  const kind = o.kind || (o.commander ? 'cordon' : o.cls === 'berthed' || o.cls === 'rowed' || o.cls === 'shift' ? 'civ' : 'work'); // dressed for the Hall, not for vacuum
  if (FIG_KIND[kind] && !(kind === 'civ' && o.helmet) && (ANIME || !o.commander)) return figHumanoid(o, kind); // everyone: the sheet-built figure (09d, 09e). Only the bronze commander on the Floor keeps the old one.
  const ST_ = suitTex(kind), TT = suitTex(kind, true), cloth = kind === 'civ';
  const suit = new THREE.MeshStandardMaterial({ color: o.suit, map: ST_.map, roughnessMap: ST_.rough, bumpMap: ST_.bump, bumpScale: 1.2, roughness: cloth ? .95 : .85, metalness: cloth ? 0 : .2, envMap: ENV.rt.texture, envMapIntensity: kind === 'cordon' ? .5 : .3 });
  const trim = new THREE.MeshStandardMaterial({ color: o.trim, map: TT.map, roughnessMap: TT.rough, bumpMap: TT.bump, bumpScale: 1.5, roughness: kind === 'cordon' ? .55 : .8, metalness: kind === 'cordon' ? .45 : .3, envMap: ENV.rt.texture, envMapIntensity: kind === 'cordon' ? 1 : .6 });
  // the visor is a mirror with a light behind it: the room on its face, her lamp through it
  const visor = new THREE.MeshStandardMaterial({ color: 0x8a94a0, emissive: o.visor, emissiveIntensity: .3, roughness: .05, metalness: 1, envMap: ENV.rt.texture, envMapIntensity: 1.5 });
  const root = new THREE.Group(), tilt = new THREE.Group(); root.add(tilt);
  const hips = new THREE.Group(); hips.position.y = HIPY; tilt.add(hips);
  const spine = new THREE.Group(); hips.add(spine);
  const HARD = kind !== 'civ', seg = HARD ? hardSeg : capsule; // suits are built from hard shapes; clothes stay soft
  const chest = (HARD ? hardChest : capsule)(ANIME ? .17 : .21, .3, suit); chest.position.y = .32; if (ANIME) chest.scale.set(1.02, 1, .78); else chest.scale.set(1.1, 1, .8); spine.add(chest);
  const hipsM = HARD ? new THREE.Mesh(boxGeo((ANIME ? .14 : .17) * 2.25, .15, (ANIME ? .14 : .17) * 1.5, 1, .02), suit) : capsule(ANIME ? .14 : .17, .06, suit); if (!HARD) { hipsM.rotation.z = Math.PI / 2; hipsM.scale.set(1, 1.15, .85); } hipsM.position.y = .04; spine.add(hipsM);
  const pack = new THREE.Mesh(boxGeo(.36, .42, .16, 1, HARD ? .012 : .06), trim); pack.position.set(0, .38, -.2); spine.add(pack);
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(.2, .21, .08, 18), trim); belt.scale.z = .75; belt.position.y = .04; spine.add(belt);
  const neck = new THREE.Group(); neck.position.y = .66; spine.add(neck);
  const helm = HARD ? hardHelm(trim) : new THREE.Mesh(new THREE.SphereGeometry(.17, 24, 18), trim); helm.position.y = .12; neck.add(helm);
  // visor by faction: the Cordon's wide plate, the convict issue's slit, a work rig's squared port, a civilian's small round faceplate
  const VP = { cordon: [-1.2, 2.4, .85, 1.1], convict: [-1.0, 2.0, 1.22, .42], work: [-.8, 1.6, 1.0, .78], civ: [-.65, 1.3, 1.05, .8] }[kind] || [-1.1, 2.2, .95, .95];
  const visGeo = () => new THREE.SphereGeometry(.155, 24, 10, VP[0], VP[1], VP[2], VP[3]).rotateY(Math.PI / 2);
  const vis = new THREE.Mesh(visGeo(), visor); vis.position.set(0, .12, .035); vis.rotation.y = 0; neck.add(vis);
  // a face behind the glass: the visor goes half-clear, and there's a person in there. Civilians on the Floor go bareheaded.
  const bare = kind === 'civ' && !o.helmet, skinC = o.skin ?? (o.player ? 0xe2a877 : SKIN[(Math.random() * SKIN.length) | 0]); /* behind the visor Tender is still Tender */
  const faceT = FACE_TEX.clone(); faceT.repeat.set(.25, .5); faceT.offset.set(0, .5); faceT.wrapS = faceT.wrapT = THREE.ClampToEdgeWrapping;
  const faceM = new THREE.MeshStandardMaterial({ map: faceT, color: skinC, roughness: .65, emissive: skinC, emissiveMap: faceT, emissiveIntensity: .14 });
  FACES.push({ h: null, tex: faceT, name: o.name || (o.player ? 'TENDER' : ''), nextBlink: Math.random() * 4, fr: 0 });
  if (bare) {
    helm.visible = vis.visible = false;
    const head = new THREE.Mesh(faceUV(new THREE.SphereGeometry(.118, 22, 16), .24, true), faceM); head.position.set(0, .1, .01); head.scale.set(.95, 1.08, 1); neck.add(head);
    const hairC = o.hair ?? HAIR[(Math.random() * HAIR.length) | 0], hm = HAIR_MATS[hairC] || (HAIR_MATS[hairC] = new THREE.MeshStandardMaterial({ color: hairC, roughness: .8, metalness: .05 })), style = o.hairStyle ?? ((Math.random() * 4) | 0);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(.128, 18, 10, 0, Math.PI * 2, 0, style === 3 ? 1.05 : 1.35), hm); cap.position.set(0, .115, -.012); cap.rotation.x = -.42; cap.scale.set(.98, 1.04, 1.02); neck.add(cap);
    if (style === 1) { const back = new THREE.Mesh(boxGeo(.21, .2, .07, 1, .03), hm); back.position.set(0, .02, -.085); neck.add(back); } // worn long
    if (style === 2) { const bun = new THREE.Mesh(new THREE.SphereGeometry(.055, 12, 8), hm); bun.position.set(0, .17, -.11); neck.add(bun); }
    var headMesh = head; var hairMat = hm;
  } else {
    visor.transparent = true; visor.opacity = .58; visor.depthWrite = false; visor.metalness = .85; visor.emissiveIntensity = Math.min(visor.emissiveIntensity, .22);
    const face = new THREE.Mesh(faceUV(new THREE.SphereGeometry(.15, 24, 10, VP[0], VP[1], VP[2], VP[3]).rotateY(Math.PI / 2), .24), faceM); face.position.set(0, .12, .03); neck.add(face); vis.renderOrder = 2;
    // seams: one over the crown, one round the back; a stencil on the side, by who issued the helmet
    const seamM = SEAM_MAT; const crown = new THREE.Mesh(new THREE.TorusGeometry(.1715, .0045, 4, 32, Math.PI * .78), seamM); crown.rotation.set(0, Math.PI / 2, Math.PI * .5 - .05); crown.position.y = .12; if (!o.commander) neck.add(crown);
    const rear = new THREE.Mesh(new THREE.TorusGeometry(.1715, .0045, 4, 28, Math.PI * .9), seamM); rear.rotation.set(Math.PI / 2, 0, Math.PI * .55); rear.position.y = .09; neck.add(rear);
    const dk = { cordon: 0, work: 1, convict: 2 }[kind]; if (dk !== undefined) for (const sx of [-1, 1]) { const d = new THREE.Mesh(DECAL_GEO, DECAL_MATS[dk]); d.position.set(sx * .166, .15, -.025); d.rotation.y = sx * Math.PI / 2; d.rotation.z = sx * .12; neck.add(d); }
  }
  const limb = (x, y, parent, r1, l1, r2, l2, m) => {
    const up = new THREE.Group(); up.position.set(x, y, 0); parent.add(up);
    const a = seg(r1, l1, m); a.position.y = -l1 / 2 - r1 * .6; up.add(a);
    const lo = new THREE.Group(); lo.position.y = -l1 - r1 * 1.4; up.add(lo);
    const b = seg(r2, l2, m); b.position.y = -l2 / 2 - r2 * .6; lo.add(b);
    return [up, lo];
  };
  const [lArm, lFore] = limb(ANIME ? .23 : .27, .55, spine, ANIME ? .06 : .075, .23, ANIME ? .052 : .065, .22, suit);
  const [rArm, rFore] = limb(ANIME ? -.23 : -.27, .55, spine, ANIME ? .06 : .075, .23, ANIME ? .052 : .065, .22, suit);
  const [lLeg, lKnee] = limb(ANIME ? .1 : .11, 0, hips, ANIME ? .088 : .095, ANIME ? .34 : .3, ANIME ? .072 : .08, ANIME ? .36 : .32, suit);
  const [rLeg, rKnee] = limb(ANIME ? -.1 : -.11, 0, hips, ANIME ? .088 : .095, ANIME ? .34 : .3, ANIME ? .072 : .08, ANIME ? .36 : .32, suit);
  const collar = new THREE.Mesh(HARD ? facet('collar', [[.1, -.03], [.15, -.022], [.142, .03], [.1, .034]], 8, Math.PI / 8).clone().rotateX(-Math.PI / 2) : new THREE.TorusGeometry(.13, .03, 6, 18), trim); collar.rotation.x = Math.PI / 2; collar.position.y = -.01; neck.add(collar);
  const brow = new THREE.Mesh(new THREE.TorusGeometry(.16, .018, 5, 20, VP[1]).rotateZ(Math.PI / 2 - VP[1] / 2), trim); brow.rotation.x = -Math.PI / 2 + (Math.PI / 2 - VP[2]) + .05; brow.position.set(0, .12, .0); if (!bare) neck.add(brow);
  for (const k of [lKnee, rKnee]) { const kp = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), trim); kp.scale.set(1, 1.2, .7); kp.position.set(0, .02, .07); k.add(kp); }
  for (const f of [lFore, rFore]) { const cuff = new THREE.Mesh(new THREE.CylinderGeometry(.075, .075, .07, 10), trim); cuff.position.y = -.27; f.add(cuff); }
  const ankles = [], toes = [];
  for (const k of [lKnee, rKnee]) { const an = new THREE.Group(); an.position.y = ANIME ? -.45 : -.41; k.add(an); const boot = new THREE.Mesh(boxGeo(.15, .12, .2, 1, .05), trim); boot.position.set(0, -.03, .02); an.add(boot);
    const toe = new THREE.Group(); toe.position.set(0, -.07, .115); an.add(toe); const tc = new THREE.Mesh(boxGeo(.145, .085, .085, 1, .035), trim); tc.position.set(0, .03, .035); toe.add(tc); ankles.push(an); toes.push(toe); }
  if (kind === 'civ') for (const s of [-1, 1]) { const pad = new THREE.Mesh(new THREE.SphereGeometry(ANIME ? .075 : .11, 10, 8), trim); pad.position.set(s * (ANIME ? .23 : .27), .58, 0); pad.scale.set(1.2, .7, 1.1); spine.add(pad); }
  const lWrist = new THREE.Group(); lWrist.position.y = -.31; lFore.add(lWrist);
  const rWrist = new THREE.Group(); rWrist.position.y = -.31; rFore.add(rWrist);
  const hand = new THREE.Group(); hand.position.y = -.02; rWrist.add(hand);
  // joints: a soft elbow so arms don't read as two sticks
  for (const f of [lFore, rFore]) { const el = HARD ? hardJoint(.058, ANIME ? .135 : .165, trim) : new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 10), suit); f.add(el); }
  for (const k of [lKnee, rKnee]) { const kn = HARD ? hardJoint(.07, ANIME ? .18 : .2, trim) : new THREE.Mesh(new THREE.SphereGeometry(.082, 12, 10), suit); k.add(kn); }
  // hands: a palm, fingers in joints, a thumb that opposes. Tender and the people with names get three joints a finger;
  // a crowd gets two, and a single block for the four fingers, so a street of them stays cheap
  const FULL = !!(o.player || o.name || o.commander), { fing, thumb } = humanHands(lWrist, rWrist, trim, FULL);
  if (kind === 'convict') { // issue harness: two straps crossed on the chest, a wide collar
    for (const sgn of [-1, 1]) { const st = new THREE.Mesh(boxGeo(.045, .5, .02, 1, .008), trim); st.position.set(0, .34, .17); st.rotation.z = sgn * .55; st.rotation.x = -.12; spine.add(st); }
    collar.scale.set(1.25, 1.25, 1.6);
  }
  if (kind === 'work') { // a work rig: one heavy shoulder, pouches on the belt
    const sp = new THREE.Mesh(new THREE.SphereGeometry(.13, 14, 10), trim); sp.position.set(.3, .6, 0); sp.scale.set(1.25, .75, 1.2); spine.add(sp);
    for (const x of [-.14, 0, .14]) { const pu = new THREE.Mesh(boxGeo(.08, .09, .06, 1, .025), trim); pu.position.set(x, -.02, .18); spine.add(pu); }
  }
  if (kind === 'civ') { // civilians: no life-support pack, a coat that hangs past the hips
    pack.visible = false;
    const coat = new THREE.Mesh(new THREE.CylinderGeometry(.19, .27, .42, 18, 1, true), new THREE.MeshStandardMaterial({ color: o.suit, map: suitTex('civ').map, roughness: .95, side: THREE.DoubleSide })); coat.position.y = -.13; coat.scale.z = .8; spine.add(coat);
  }
  // class you can see: the Berthed in long dark coats with gold at the hem and collar; the Rowed in neat jackets
  if (o.cls === 'berthed' || o.cls === 'rowed') { const B = o.cls === 'berthed', gold = new THREE.MeshStandardMaterial({ color: B ? 0xc9a24f : 0x9aa0a6, roughness: .35, metalness: .8 });
    const coat = new THREE.Mesh(new THREE.CylinderGeometry(.2, B ? .3 : .25, B ? .78 : .36, 20, 1, true), new THREE.MeshStandardMaterial({ color: o.suit, roughness: .6, metalness: .1, side: THREE.DoubleSide })); coat.position.y = B ? -.3 : -.08; coat.scale.z = .82; spine.add(coat);
    const hem = new THREE.Mesh(new THREE.TorusGeometry(B ? .3 : .25, .012, 4, 28), gold); hem.rotation.x = Math.PI / 2; hem.scale.y = .82; hem.position.y = B ? -.69 : -.26; spine.add(hem);
    const col = new THREE.Mesh(new THREE.TorusGeometry(.14, .028, 6, 20), gold); col.rotation.x = Math.PI / 2; col.position.y = .64; spine.add(col); pack.visible = false; }
  const wm = new THREE.MeshStandardMaterial({ color: 0x2b2f34, roughness: .5, metalness: .7, emissive: 0xff3a10, emissiveIntensity: 0 });
  if (o.weapon === 'bar') { const w = new THREE.Mesh(boxGeo(.04, .04, .75, 1), wm); w.position.z = .25; w.rotation.x = .3; hand.add(w); }
  if (o.weapon === 'gun') { const w = new THREE.Mesh(boxGeo(.08, .12, .42, 1), wm); w.position.set(0, -.02, .16); hand.add(w); const tip = box(.05, .05, .05, M.stripRed, 0, 0, .38, w); tip.scale.set(1, 1, 1); }
  if (o.weapon === 'maul') { const w = new THREE.Mesh(boxGeo(.06, .06, .9, 1), wm); w.position.z = .3; hand.add(w); box(.22, .22, .3, wm, 0, 0, .45, w); }
  if (o.stripe) { const s = new THREE.Mesh(HARD ? facet('cstripe', [[.2, -.02], [.224, -.02], [.224, .02], [.2, .02]], 8, Math.PI / 8).clone().rotateX(-Math.PI / 2) : new THREE.TorusGeometry(.2, .022, 6, 24), new THREE.MeshBasicMaterial({ color: o.stripe })); s.rotation.x = Math.PI / 2; s.scale.set(1.1, .8, 1); s.position.y = .44; spine.add(s); }
  if (o.commander) {
    // Cordon Commander: gold-edged pauldrons, rank bars on the chest, a crest down the helmet, a lean boarder's build
    const gold = new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: .35, metalness: .8 });
    for (const sx of [-1, 1]) { const rim = new THREE.Mesh(new THREE.TorusGeometry(ANIME ? .08 : .12, .016, 6, 16), gold); rim.position.set(sx * (ANIME ? .23 : .27), .6, 0); rim.rotation.x = Math.PI / 2; rim.scale.set(1.2, 1.1, 1); spine.add(rim); }
    for (let i = 0; i < 3; i++) { const bar = new THREE.Mesh(boxGeo(.07, .018, .02, 1), gold); bar.position.set(.1, .5 - i * .035, .175); spine.add(bar); }
    const crest = new THREE.Mesh(boxGeo(.03, .05, .3, 1), gold); crest.position.set(0, .29, -.01); neck.add(crest);
    const bell = new THREE.Mesh(boxGeo(.05, .07, .05, 1), gold); bell.position.set(-.16, .02, .12); spine.add(bell); // a tag at the belt
    chest.scale.set(1, 1, .78);
  }
  if (o.commander || o.glow) {
    // light she carries, so she reads in a dark hold at phone size: a lit spine bar, arm bands, a ground ring
    const glow = new THREE.MeshBasicMaterial({ color: 0xffc46a });
    const bar = new THREE.Mesh(boxGeo(.05, .34, .03, 1), glow); bar.position.set(0, .4, -.29); spine.add(bar);
    for (const sx of [-1, 1]) { const band = new THREE.Mesh(new THREE.TorusGeometry(.08, .014, 6, 14), glow); band.rotation.x = Math.PI / 2; band.position.y = -.2; (sx > 0 ? lArm : rArm).add(band); }
    const vband = new THREE.Mesh(new THREE.TorusGeometry(.172, .012, 6, 24, Math.PI * 1.2), glow); vband.position.y = .12; vband.rotation.set(Math.PI / 2, 0, -Math.PI * .1 + Math.PI); neck.add(vband);
    visor.emissiveIntensity = .4;
    const ring = new THREE.Mesh(new THREE.RingGeometry(.48, .54, 40), new THREE.MeshBasicMaterial({ color: 0xffc46a, transparent: true, opacity: .45, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = .02; root.add(ring);
  }
  const warn = new THREE.Mesh(new THREE.RingGeometry(.74, 1, 40), new THREE.MeshBasicMaterial({ color: 0xff3a14, transparent: true, opacity: 0, depthWrite: false }));
  warn.rotation.x = -Math.PI / 2; warn.position.y = .03; warn.visible = false; root.add(warn);
  // blob shadow
  const sh = new THREE.Mesh(new THREE.CircleGeometry(.42, 16), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .35, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = .015; root.add(sh);
  root.scale.setScalar(o.scale || 1);
  scene.add(root);
  caster(root); sh.material.opacity = renderer.shadowMap.enabled ? .22 : .35;
  const reg = { suitMat: suit, trimMat: trim, isPlayer: !!o.player, base: { suit: suit.color.clone(), sr: suit.roughness, tr: trim.roughness, se: suit.envMapIntensity, te: trim.envMapIntensity }, shadow: sh }; HUMS.push(reg);
  if (kind !== 'civ' && !bare) suitDesign({ o, kind, ANIME, FULL, suit, trim, spine, neck, pack, helm, lArm, rArm, lFore, rFore, lLeg, rLeg, lKnee, rKnee });
  // ---- anime: Tender's own head and hair, for wherever the helmet comes off. Big eyes that blink and look and talk,
  // a tapered jaw, sculpted dark auburn hair cropped short on one side with a long fringe. The helmet parts and these
  // swap with setHelmet(on).
  const helmParts = ANIME ? [...neck.children].filter(c => c.position.y > .04) : [], animeParts = [];
  let animeFace = null;
  if (ANIME) {
    // Tender has her own head, built to her reference sheets (09c); everyone else gets the shared anime head below
    const TND = (o.hairStyle || 'tender') === 'tender' && !o.look ? tenderHead() : null;
    if (TND) { TND.head.position.set(0, .185, 0); neck.add(TND.head); TND.neck.position.set(0, .03, 0); neck.add(TND.neck); animeParts.push(TND.head, TND.neck); }
    const skinT = TND ? TND.tex : (o.look ? animeFaceTex(o.look) : ANIME_FACE).clone(); skinT.repeat.set(.25, .5); skinT.offset.set(0, .5); skinT.wrapS = skinT.wrapT = THREE.ClampToEdgeWrapping;
    if (!TND) crewHead(o, neck, animeParts, skinT);
    const ucol = new THREE.Mesh(new THREE.CylinderGeometry(.062, .07, .07, 18, 1, true), trim); ucol.position.y = .005; neck.add(ucol); animeParts.push(ucol); // a uniform collar, not a helmet seal
    animeFace = FACES.push({ h: null, tex: skinT, name: o.name || (o.player ? 'TENDER' : ''), nextBlink: Math.random() * 4, fr: 0 }) - 1;
  }
  // the upper chest: everything above the ribs rides on it, so the spine can bend low and the chest can turn high
  const chestJ = new THREE.Group(); chestJ.position.y = .28; spine.add(chestJ);
  for (const c of [...spine.children]) { if (c === chestJ || c.position.y <= .25) continue; spine.remove(c); c.position.y -= .28; chestJ.add(c); }
  // collarbones: the arms hang from them, and so do the shoulder plates
  const clav = [];
  for (const [arm, sd] of [[lArm, 1], [rArm, -1]]) { const cl = new THREE.Group(); cl.position.set(sd * .07, arm.position.y, 0); chestJ.add(cl); chestJ.remove(arm); arm.position.set(sd * .2, 0, 0); cl.add(arm);
    for (const c of [...chestJ.children]) if (c !== cl && Math.sign(c.position.x) === sd && Math.abs(Math.abs(c.position.x) - .27) < .03 && Math.abs(c.position.y - cl.position.y) < .1) { chestJ.remove(c); c.position.x -= sd * .07; c.position.y -= cl.position.y; cl.add(c); }
    clav.push(cl); }
  // the neck under the head: the head nods on top of it
  const headJ = new THREE.Group(); headJ.position.y = .06; neck.add(headJ);
  for (const c of [...neck.children]) { if (c === headJ || c.position.y <= .04) continue; neck.remove(c); c.position.y -= .06; headJ.add(c); }
  const parts = { lArm, rArm, lFore, rFore, lLeg, rLeg, lKnee, rKnee, spine, head: headJ, neck, chest: chestJ, lClav: clav[0], rClav: clav[1], lWrist, rWrist, lAnkle: ankles[0], rAnkle: ankles[1], lToe: toes[0], rToe: toes[1] };
  const cur = ZERO();
  const H_ = {
    bare, anime: ANIME, cls: o.cls, faceMat: faceM, hairMat: bare ? hairMat : null,
    reg, visGeo, root, tilt, hips, shadow: sh, visorMat: visor, weaponMat: wm, warn, cur, parts, hand, suitMat: suit, trimMat: trim, scale: o.scale || 1,
    pose(tgt, k, dt) { blendPose(cur, tgt, k, dt); for (const key in parts) parts[key].rotation.set(cur[key][0], cur[key][1], cur[key][2], 'XYZ'); hips.position.y = HIPY - cur.crouch;
      if (POSTURE[o.cls]) { const [c, hd] = POSTURE[o.cls]; parts.chest.rotation.x += c; parts.head.rotation.x += hd; }
      for (const [key, sd] of [['l', 1], ['r', -1]]) { const gq = cur[key + 'Grip'], ch = fing[key];
        ch.forEach((chain, fi) => chain.forEach((j, i) => { j.rotation.x = gq[0] * [1.35, 1.6, 1.2][i]; if (!i && ch.length > 1) j.rotation.z = sd * (fi - 1.5) * .12 * gq[1]; }));
        const [t1, t2] = thumb[key]; t1.rotation.x = .3 + gq[2] * .7; t2.rotation.x = gq[2] * .9; } },
  };
  const visorFace = ANIME ? FACES[animeFace - 1] : FACES[FACES.length - 1]; visorFace.h = H_; H_.face = visorFace;
  if (ANIME) { const af = FACES[animeFace]; af.h = H_;
    H_.setHelmet = on => { pack.visible = on; collar.visible = on; for (const c of helmParts) c.visible = on; for (const c of animeParts) c.visible = !on; H_.face = on ? visorFace : af; H_.helmet = on; };
    H_.setHelmet(false); }
  for (const m of [suit, trim]) rimLight(m);
  return H_;
}

// ---------------------------------------------------------------- suit design: the game's look lives in its suits
// Every suited figure is dressed here, on top of the basic body: a helmet with a real face to it, a ribbed neck seal,
// layered shoulder plates on a sloped yoke, a harness and chest rig, a life-support pack with canisters and vents,
// banded sleeves and shins, shaped knee and elbow guards, belt kit. Three makers, three silhouettes:
//   convict  concession salvage issue (Tender on Harbor, the tug crews): olive and orange, a narrow visor slit in a bolted
//            angular faceplate, chin grille, round ear units, a doubled orange band, yellow filter canisters on the pack
//   cordon   Meridian's soldiers: a wide clean visor under a raked brow, a low crest, smooth plates, gold piping, a slim pack
//   work     riggers and outworkers (the Ox's hijackers): a squared port in a cage of bars, a welded brow lamp, tool loops,
//            hazard chevrons, mismatched plates: suits that have been repaired by their owners
// From the reference pack (docs/reference/tender): Salvage and Helmet turnarounds.
const SUIT_GEO = {};
const sgeo = (k, make) => SUIT_GEO[k] || (SUIT_GEO[k] = make());
const SUIT_METAL = new THREE.MeshStandardMaterial({ color: 0x8a8d92, roughness: .35, metalness: .8 });
const SUIT_RUBBER = new THREE.MeshStandardMaterial({ color: 0x17181a, roughness: .85, metalness: .05 });
const SUIT_ACC = {};
function suitAccent(c) { return SUIT_ACC[c] || (SUIT_ACC[c] = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .45, roughness: .6, metalness: 0 })); }
function suitDesign(S) {
  const { o, kind, ANIME, FULL, suit, trim, spine, neck, pack, helm, lArm, rArm, lFore, rFore, lLeg, rLeg, lKnee, rKnee } = S;
  const W = ANIME ? .82 : 1, ar = ANIME ? .06 : .075, fr = ANIME ? .052 : .065, tr = ANIME ? .088 : .095, sr = ANIME ? .072 : .08, sx = ANIME ? .245 : .27;
  const accC = o.stripe || { convict: 0xe07a2a, cordon: 0xd9a441, work: 0xd8b020 }[kind] || 0xd8b020, acc = suitAccent(accC);
  const shell = S.shell = suit; // the helmet is the suit's colour; the dark is in the seal and the faceplate
  const add = (geo, m, parent, x, y, z, rx = 0, ry = 0, rz = 0) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.rotation.set(rx, ry, rz); me.castShadow = true; parent.add(me); return me; };
  const bx = (w, h, d, r) => sgeo(`b${w},${h},${d},${r}`, () => boxGeo(w, h, d, 1, Math.min(r || 0, .004))); // crisp corners
  // a band: a flat eight-sided strap round a limb or a dome, not a rubber ring
  const ring = (r, t, seg = 8) => sgeo(`r${r},${t},${seg}`, () => { let c = new THREE.CylinderGeometry(r + t * .45, r + t * .45, t * 2.2, seg > 12 ? 10 : 8, 1).rotateY(Math.PI / (seg > 12 ? 10 : 8)).toNonIndexed(); c.computeVertexNormals(); return c; });
  const cyl = (r0, r1, h, seg = 12) => sgeo(`c${r0},${r1},${h},${seg}`, () => { let c = new THREE.CylinderGeometry(r0, r1, h, Math.min(seg, 8)).toNonIndexed(); c.computeVertexNormals(); return c; });
  // a plate: a low four-sided pyramid frustum, like pressed armour
  const capG = (r) => sgeo(`cap${r}`, () => { let c = new THREE.CylinderGeometry(r * .62, r, r * .55, 4, 1).rotateY(Math.PI / 4).translate(0, r * .27, 0).toNonIndexed(); c.computeVertexNormals(); return c; });

  // ---------------- helmet (neck space; the dome is r .17 at y .12)
  helm.material = shell;
  // the neck seal: three ribs of black rubber (they stay when the helmet's off: the suit's collar ring)
  add(ring(.108, .012, 16), SUIT_RUBBER, neck, 0, -.014, 0); add(ring(.096, .008, 16), SUIT_METAL, neck, 0, .008, 0); add(ring(.104, .011, 16), SUIT_RUBBER, neck, 0, .03, 0); // a stepped locking collar
  if (kind === 'convict') {
    add(bx(.2, .1, .1, .025), trim, neck, 0, .062, .118, .22);                       // the faceplate: an angular muzzle under the slit
    add(bx(.215, .03, .05, .01), shell, neck, 0, .158, .142, -.1);                    // the slit's upper lip
    add(bx(.215, .028, .05, .01), shell, neck, 0, .098, .15, .12);                    // and its lower
    for (let i = 0; i < 5; i++) add(bx(.012, .05, .012, .003), SUIT_RUBBER, neck, -.04 + i * .02, .045, .172, .22); // chin grille
    add(bx(.15, .05, .06, .015), shell, neck, 0, .255, .085, -.55);                   // the bolted brow plate
    for (const s of [-1, 1]) { add(cyl(.008, .008, .012, 6), SUIT_METAL, neck, s * .055, .262, .112, 1.0); add(cyl(.007, .007, .01, 6), SUIT_METAL, neck, s * .085, .075, .168, 1.5); }
    add(sgeo('domeband', () => { let c = new THREE.CylinderGeometry(.146, .176, .034, 10, 1, true).rotateY(Math.PI / 10).toNonIndexed(); c.computeVertexNormals(); return c; }), acc, neck, 0, .2, 0); // the orange band, following the dome's panels
    for (const s of [-1, 1]) { const e = add(cyl(.05, .058, .04, 8), shell, neck, s * .168, .1, -.005, 0, 0, Math.PI / 2); // ear units, slatted
      for (let i = 0; i < 3; i++) add(bx(.008, .01, .06, .002), SUIT_RUBBER, neck, s * .185, .085 + i * .018, -.005); }
  } else if (kind === 'cordon') {
    add(bx(.23, .035, .09, .012), shell, neck, 0, .212, .118, -.42);                  // a raked brow over the wide plate
    add(bx(.19, .05, .07, .02), trim, neck, 0, .046, .125, .35);                       // a clean chin guard
    add(bx(.022, .035, .24, .01), shell, neck, 0, .288, -.03, -.12);                  // the low crest
    add(bx(.008, .012, .2, .003), acc, neck, 0, .307, -.03, -.12);                    // piped in gold
    add(ring(.168, .006, 16), acc, neck, 0, .045, 0);                                 // a gold line at the collar
    for (const s of [-1, 1]) add(bx(.02, .09, .1, .008), shell, neck, s * .168, .1, -.01); // flat cheek plates
  } else { // work rig
    for (const s of [-1, 0, 1]) add(bx(.014, .14, .014, .004), SUIT_METAL, neck, s * .075, .125, .178 - Math.abs(s) * .018, .08); // a cage of bars over the port
    add(bx(.2, .016, .016, .004), SUIT_METAL, neck, 0, .19, .165); add(bx(.2, .016, .016, .004), SUIT_METAL, neck, 0, .06, .168);
    add(bx(.07, .05, .06, .012), trim, neck, 0, .262, .1, -.5);                       // a lamp welded to the brow
    add(bx(.045, .028, .01, .003), suitAccent(0xfff0c0), neck, 0, .255, .135, -.5);
    add(bx(.11, .06, .08, .02), trim, neck, 0, .05, .13, .3);                         // a filter box for a chin
    add(cyl(.03, .03, .05, 10), SUIT_RUBBER, neck, -.1, .052, .1, 0, 0, Math.PI / 2 - .5);
    add(bx(.03, .08, .1, .008), trim, neck, .168, .1, -.01); add(cyl(.045, .05, .03, 12), trim, neck, -.168, .1, -.005, 0, 0, Math.PI / 2); // nothing matches
  }
  add(cyl(.006, .004, .11, 5), SUIT_METAL, neck, kind === 'cordon' ? -.13 : .125, .285, -.06, -.15, 0, kind === 'cordon' ? .12 : -.12); // aerial
  for (const s of [-1, 1]) add(cyl(.018, .018, .12, 8), SUIT_RUBBER, neck, s * .075, .055, -.145, .5, 0, s * -.25); // air hoses down into the collar

  // ---------------- shoulders: a sloped yoke, and plates layered over each shoulder (x near the arm, so they ride the collarbone)
  add(sgeo('yoke' + W, () => { let c = new THREE.CylinderGeometry(.13, .235 * W, .07, 8, 1).rotateY(Math.PI / 8).scale(1, 1, .62).toNonIndexed(); c.computeVertexNormals(); return c; }), trim, spine, 0, .612, -.005);
  for (const s of [-1, 1]) {
    const lo = add(capG(.105), trim, spine, s * sx, .56, 0, 0, 0, s * -.5); lo.scale.set(1.2 * W + .1, .7, 1.25 * W + .1);
    const hi = add(capG(.085), suit, spine, s * sx, .59, 0, 0, 0, s * -.42); hi.scale.set(1.15 * W + .1, .7, 1.15 * W + .1);
    if (kind === 'cordon') add(bx(.012, .012, .2 * W, .003), acc, spine, s * (sx + .035), .628, 0, 0, 0, s * -.42);
    if (kind === 'work' && s > 0) { add(bx(.1, .014, .1, .003), SUIT_METAL, spine, s * sx, .642, 0, 0, 0, s * -.42); } // one shoulder re-plated in bare steel
    if (kind === 'convict') add(bx(.07 * W, .008, .16 * W, .002), acc, spine, s * (sx + .01), .633, 0, 0, 0, s * -.42);
  }
  // ---------------- chest rig
  const cz = (ANIME ? .135 : .168);
  if (kind === 'convict') { // a harness: two straps over the shoulders, a chest strap with a steel buckle, two bellows pockets
    for (const s of [-1, 1]) { add(bx(.04, .36, .014, .004), SUIT_RUBBER, spine, s * .078 * W, .43, cz + .004, -.1); add(bx(.085 * W, .075, .035, .01), suit, spine, s * .09 * W, .31, cz - .012, -.05); add(bx(.09 * W, .02, .04, .006), trim, spine, s * .09 * W, .345, cz - .008, -.05); }
    add(bx(.25 * W, .03, .016, .004), SUIT_RUBBER, spine, 0, .5, cz - .004, -.1); add(bx(.05, .042, .022, .006), SUIT_METAL, spine, 0, .5, cz + .006, -.1);
    add(bx(.012, .3, .01, .002), SUIT_METAL, spine, 0, .36, cz - .006, -.08); // the zip
  } else if (kind === 'cordon') { // a smooth breastplate, a gold line across it, a rank bar
    add(bx(.3 * W, .12, .03, .004), suit, spine, 0, .47, cz - .004, -.16); add(bx(.24 * W, .1, .03, .004), suit, spine, 0, .37, cz - .012, .12); // a two-piece breastplate, creased across the middle
    add(bx(.26 * W, .01, .012, .003), acc, spine, 0, .5, cz + .012); add(bx(.05, .016, .01, .003), acc, spine, -.07 * W, .455, cz + .018);
  } else { // a tool vest: loops, a welded plate, a chevron
    add(bx(.24 * W, .2, .03, .01), trim, spine, 0, .4, cz - .012, -.06);
    for (let i = 0; i < 4; i++) add(bx(.03, .05, .02, .004), SUIT_RUBBER, spine, (-.09 + i * .06) * W, .33, cz + .01, -.06);
    add(bx(.11, .09, .012, .003), SUIT_METAL, spine, .05 * W, .45, cz + .006, -.06);
    for (const s of [-1, 1]) add(bx(.07, .016, .008, .002), acc, spine, -.055 * W + s * .022, .455, cz + .008, -.06, 0, s * .6);
  }
  // ---------------- belt kit
  const bz = ANIME ? .13 : .16; add(bx(.055, .05, .022, .006), SUIT_METAL, spine, 0, .04, bz);
  for (const [x, z] of [[-.13, .1], [.13, .1], [-.16, -.06], [.16, -.06]]) add(bx(.06, .075, .045, .012), trim, spine, x * (ANIME ? .9 : 1.05), .025, z * (ANIME ? .95 : 1.15), 0, Math.atan2(x, z));
  // ---------------- the pack: canisters, a vent grille, a status light
  if (pack.visible !== false && kind !== 'civ') {
    const can = kind === 'convict' ? suitAccent(0xd9b23a) : kind === 'cordon' ? SUIT_METAL : trim; // spare filters are yellow
    for (const s of [-1, 1]) { if (kind === 'cordon') continue; add(cyl(.045, .045, .3, 12), can, pack, s * .215, -.02, 0); add(cyl(.047, .047, .03, 12), SUIT_RUBBER, pack, s * .215, .14, 0); }
    for (let i = 0; i < 5; i++) add(bx(.2, .014, .012, .003), SUIT_RUBBER, pack, 0, .1 - i * .035, -.085);
    add(bx(.26, .05, .1, .012), trim, pack, 0, .225, -.01); add(bx(.03, .014, .008, .002), suitAccent(kind === 'cordon' ? 0x7fd0ff : 0x7dffb0), pack, .09, .175, -.085);
  }
  // ---------------- sleeves and legs: bands, guards
  const two = kind === 'convict';
  for (const [up, lo] of [[lArm, lFore], [rArm, rFore]]) {
    add(ring(ar + .008, .013, 16), acc, up, 0, -.115, 0); if (two) add(ring(ar + .008, .013, 16), acc, up, 0, -.16, 0);
    const el = add(bx(.07, .09, .02, .003), SUIT_METAL, lo, 0, -.01, -.062, .1);              // an elbow cap
    add(sgeo('gaunt' + fr, () => { let c = new THREE.CylinderGeometry(fr + .02, fr + .008, .11, 8, 1).rotateY(Math.PI / 8).toNonIndexed(); c.computeVertexNormals(); return c; }), trim, lo, 0, -.21, 0); // a gauntlet cuff
    if (kind === 'cordon') add(ring(fr + .018, .006, 16), acc, lo, 0, -.165, 0);
  }
  for (const [th, sh] of [[lLeg, lKnee], [rLeg, rKnee]]) {
    const side = th === lLeg ? 1 : -1;
    if (kind !== 'cordon') { add(bx(.035, .13, .11, .012), suit, th, side * (tr + .012), -.22, .005); add(bx(.04, .03, .115, .006), trim, th, side * (tr + .014), -.165, .005); } // a cargo pocket and its flap
    else add(bx(.012, .22, .012, .003), acc, th, side * (tr + .004), -.2, 0);                               // a gold seam down the thigh
    const kp = add(sgeo('kp', () => { let c = new THREE.CylinderGeometry(.045, .075, .14, 4, 1).rotateY(Math.PI / 4).scale(1, 1, .45).toNonIndexed(); c.computeVertexNormals(); return c; }), kind === 'work' ? SUIT_METAL : SUIT_RUBBER, sh, 0, -.005, sr + .012, .12); // a shaped knee guard
    add(bx(.085, .012, .012, .003), kind === 'work' ? SUIT_RUBBER : trim, sh, 0, .03, sr + .034, .12);
    const sy = ANIME ? -.3 : -.27; add(ring(sr + .012, .013, 16), acc, sh, 0, sy, 0); if (two) add(ring(sr + .012, .013, 16), acc, sh, 0, sy + .045, 0);
    add(sgeo('shin' + sr, () => { let c = new THREE.CylinderGeometry(sr + .012, sr + .026, .11, 8, 1).rotateY(Math.PI / 8).toNonIndexed(); c.computeVertexNormals(); return c; }), trim, sh, 0, ANIME ? -.39 : -.35, 0); // the boot's collar
  }
}
// ---------------------------------------------------------------- Tender's head, built to her reference sheets
// (docs/reference/tender: Front, Side, Back). Everything here is measured off those drawings:
//   the skull    lofted from three curves read off the sheets: the profile (side view), the back of the head, and the
//                width at every height (front view). A tapered jaw to a blunt chin, a small nose, a flat anime face
//   the face     painted in the sheet's own pixel coordinates and projected from the front, so the front view lines up
//                with the drawing: narrow, hard eyes under low straight brows, brown irises half under the lid, a wing
//                at the outer corner, two nostril marks, a short flat mouth, freckles over the nose and cheeks
//   the hair     dark brown, pulled up and back into a loose knot high on the back of her head; parted on her left, a
//                heavy fringe swept across to her right, long strands left hanging in front of both ears, an undercut
//                nape. Every lock is a tapered ribbon along a curve, all merged into one mesh
//   the neck     bare, with the shadow of her jaw across it
const TENDER_LOOK = { skin: '#f3b888', shade: '#b4835c', deep: '#795645', line: '#1e1412', hairCss: '#573e38', hairDark: '#33272a', hairLight: '#84604c' };
const TH_H = .238; // chin to crown, metres
const thTab = pts => t => { let i = 0; while (i < pts.length - 2 && t > pts[i + 1][0]) i++;
  const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)], d = p2[0] - p1[0], k = Math.min(1, Math.max(0, (t - p1[0]) / d));
  const m1 = (p2[1] - p0[1]) / ((p2[0] - p0[0]) || 1), m2 = (p3[1] - p1[1]) / ((p3[0] - p1[0]) || 1), k2 = k * k, k3 = k2 * k;
  return (2 * k3 - 3 * k2 + 1) * p1[1] + (k3 - 2 * k2 + k) * d * m1 + (-2 * k3 + 3 * k2) * p2[1] + (k3 - k2) * d * m2; };
// t runs from the chin (0) to the crown (1)
const TH_W = thTab([[0, .004], [.013, .0075], [.053, .024], [.092, .039], [.132, .052], [.171, .06], [.211, .066], [.25, .0698], [.289, .0726], [.329, .0754], [.368, .0776], [.408, .0798], [.447, .0804], [.487, .081], [.6, .082], [.72, .081], [.85, .07], [.93, .052], [.97, .035], [1, .004]]); // half width, read off Front.png row by row
const TH_F = thTab([[0, .092], [.013, .104], [.053, .106], [.092, .106], [.132, .108], [.171, .112], [.21, .114], [.25, .1175], [.289, .1175], [.33, .116], [.37, .115], [.45, .111], [.49, .108], [.526, .107], [.566, .11], [.605, .112], [.644, .111], [.684, .11], [.72, .106], [.76, .103], [.8, .099], [.842, .0945], [.9, .082], [.95, .06], [1, .004]]); // the profile, read off Side.png
const TH_B = thTab([[0, .07], [.05, .06], [.11, .04], [.19, .012], [.25, -.03], [.3, -.066], [.4, -.097], [.5, -.108], [.7, -.11], [.85, -.095], [.93, -.072], [.97, -.05], [1, -.004]]); // the back of the jaw, then the skull
const TH_N = thTab([[0, 1.9], [.12, 2.3], [.25, 2.7], [.36, 3.1], [.5, 3.2], [.62, 3], [.85, 2.3], [1, 2]]); // how square the front is
const thG = x => Math.exp(-x * x), thS = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
function thSkull(th, t, bumps) { const tc = Math.min(1, Math.max(0, t)), w = TH_W(tc), F = TH_F(tc), B = TH_B(tc), zc = (F + B) / 2, hd = (F - B) / 2, s = Math.sin(th), c = Math.cos(th), e = 2 / (c > 0 ? TH_N(tc) : 2);
  const x = w * Math.sign(s) * Math.pow(Math.abs(s), e); let z = zc + hd * Math.sign(c) * Math.pow(Math.abs(c), e);
  if (bumps && c > 0) { const ax = Math.abs(x);
    const prof = tc < .368 ? thS(.3, .368, tc) : 1 - thS(.368, .5, tc); z += .017 * thG(x / (.0036 + .003 * (1 - thS(.35, .44, tc)))) * prof; // the nose: a sharp tip, a narrow bridge
    z += .0012 * thG(x / .022) * (thG((tc - .262) / .022) + thG((tc - .215) / .022)); // lips, chin
    z -= .002 * thG((ax - .041) / .024) * thG((tc - .5) / .05); // eye sockets, brow
    } // cheekbones
  return [x, (t - .5) * TH_H, z]; }
// a point on the head, pushed out from the surface by `off`: th in degrees (0 is her nose, +90 her left ear, 180 the back)
function thP(deg, t, off = 0) { const p = thSkull(deg * Math.PI / 180, t), v = new THREE.Vector3(p[0], p[1], p[2]); if (!off) return v;
  const c = new THREE.Vector3(0, Math.min(.03, Math.max(-.05, p[1] - .02)), 0); return v.add(v.clone().sub(c).normalize().multiplyScalar(off)); }
function tenderSkullGeo() { const NR = 46, NS = 72, P = [], UV = [], idxF = [], idxB = [], back = [];
  for (let i = 0; i <= NR; i++) { const t = Math.pow(i / NR, 1.08);
    for (let j = 0; j <= NS; j++) { const u = -1 + 2 * j / NS, th = Math.PI * Math.sign(u) * Math.pow(Math.abs(u), 1.3), p = thSkull(th, t, true);
      P.push(p[0], p[1], p[2]); UV.push(.5 + p[0] / .2254, (p[1] + .1284) / .2254); back.push(Math.cos(th) < -.12); } }
  for (let i = 0; i < NR; i++) for (let j = 0; j < NS; j++) { const a = i * (NS + 1) + j, b = a + 1, c = a + NS + 1, d = c + 1, tgt = back[a] || back[b] || back[c] || back[d] ? idxB : idxF; tgt.push(a, b, c, b, d, c); }
  const bc = P.length / 3, p0 = thSkull(0, 0), p1 = thSkull(Math.PI, 0); P.push(0, p0[1] - .002, (p0[2] + p1[2]) / 2); UV.push(.5, .02); // under the chin
  for (let j = 0; j < NS; j++) idxF.push(bc, j + 1, j);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
  g.setIndex([...idxF, ...idxB]); g.addGroup(0, idxF.length, 0); g.addGroup(idxF.length, idxB.length, 1); g.computeVertexNormals();
  // the seam down the back: both columns sit on the same line, so give them the same normal
  const N = g.attributes.normal; for (let i = 0; i <= NR; i++) { const a = i * (NS + 1), b = a + NS, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); }
  // an anime face is lit as if it were much simpler than it is: lean every normal toward a plain egg, so light falls across her
  // face in one clean edge and her nose and lips don't throw bands of their own
  { const Pq = g.attributes.position; for (let i = 0; i < Pq.count; i++) { let sx = Pq.getX(i), sy = Pq.getY(i) * .7, sz = Pq.getZ(i) + .012; const sl = Math.hypot(sx, sy, sz) || 1, k = .82;
      const x = N.getX(i) * (1 - k) + sx / sl * k, y = N.getY(i) * (1 - k) + sy / sl * k, z = N.getZ(i) * (1 - k) + sz / sl * k, l = Math.hypot(x, y, z) || 1; N.setXYZ(i, x / l, y / l, z / l); } }
  return g; }
// ---- her face, painted in the reference sheet's pixel space (an 8x crop of Front.png: the chin is at y 770, eyes at 372)
function tenderFaceTex(FR) { const K = TENDER_LOOK, S = FR / 720;
  return canvasTex(FR * 4, FR * 2, g => {
    const one = (ox, oy, f) => { g.save(); g.beginPath(); g.rect(ox, oy, FR, FR); g.clip(); g.setTransform(S, 0, 0, S, ox - 102 * S, oy - 80 * S);
      const CX = 462, look = f === 1 ? -10 : f === 2 ? 10 : 0, shut = f === 3, wince = f === 6;
      g.fillStyle = K.skin; g.fillRect(102, 80, 720, 720);
      for (const s of [-1, 1]) { const b = g.createRadialGradient(CX + s * 160, 462, 10, CX + s * 160, 462, 105); b.addColorStop(0, 'rgba(232,128,96,.2)'); b.addColorStop(1, 'rgba(232,128,96,0)'); g.fillStyle = b; g.fillRect(102, 330, 720, 280); } // warmth in the cheeks
      { const b = g.createLinearGradient(0, 640, 0, 800); b.addColorStop(0, 'rgba(180,131,92,0)'); b.addColorStop(1, 'rgba(180,131,92,.3)'); g.fillStyle = b; g.fillRect(102, 640, 720, 160); } // the jaw turning under
      // where her hair grows from: the part on her left, the fringe side dark down to the temple
      g.fillStyle = K.hairDark; g.beginPath(); for (const [x, y] of [[102, 80], [520, 80], [506, 106], [418, 158], [338, 230], [266, 298], [226, 346], [102, 360]]) g.lineTo(x, y); g.fill();
      g.beginPath(); for (const [x, y] of [[520, 80], [566, 88], [640, 110], [702, 170], [740, 250], [754, 332], [822, 336], [822, 80]]) g.lineTo(x, y); g.fill();
      // freckles: over the bridge of her nose and out across both cheeks
      { let sd = 7; const rn = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }, gs = () => (rn() + rn() + rn() - 1.5) / 1.5;
        for (let i = 0; i < 64; i++) { const c = i % 3, x = CX + (c === 0 ? gs() * 46 : (c === 1 ? -1 : 1) * (150 + gs() * 78)), y = 446 + gs() * 30 - (c === 0 ? 6 : 0);
          g.fillStyle = `rgba(190,128,88,${.5 + rn() * .4})`; g.beginPath(); g.arc(x, y, 2 + rn() * 2.1, 0, 7); g.fill(); } }
      for (const s of [-1, 1]) { const X = d => CX + s * d;
        // the shade between brow and lid
        g.fillStyle = 'rgba(180,131,92,.88)'; g.beginPath(); g.moveTo(X(80), 334); g.quadraticCurveTo(X(150), 302, X(238), 296); g.lineTo(X(244), 340); g.quadraticCurveTo(X(170), 326, X(86), 376); g.fill();
        if (!shut && !wince) {
          const eye = () => { g.beginPath(); g.moveTo(X(86), 383); g.bezierCurveTo(X(106), 356, X(150), 346, X(188), 346); g.lineTo(X(230), 350); g.bezierCurveTo(X(228), 374, X(208), 391, X(172), 393); g.bezierCurveTo(X(140), 394, X(108), 390, X(86), 383); g.closePath(); };
          g.fillStyle = '#f7f0e8'; eye(); g.fill(); g.save(); eye(); g.clip();
          { const b = g.createLinearGradient(0, 344, 0, 372); b.addColorStop(0, 'rgba(96,70,62,.6)'); b.addColorStop(1, 'rgba(96,70,62,0)'); g.fillStyle = b; g.fillRect(CX - 300, 340, 600, 34); } // the lid's shadow on the white
          const ix = X(158) + look, iy = 372, ir = g.createLinearGradient(0, iy - 28, 0, iy + 28); ir.addColorStop(0, '#34231b'); ir.addColorStop(.45, '#6a4832'); ir.addColorStop(1, '#a3744a');
          g.fillStyle = ir; g.beginPath(); g.ellipse(ix, iy, 27, 29, 0, 0, 7); g.fill(); g.strokeStyle = '#231712'; g.lineWidth = 3.5; g.stroke();
          g.fillStyle = '#17100d'; g.beginPath(); g.ellipse(ix, iy - 1, 10.5, 12, 0, 0, 7); g.fill();
          g.fillStyle = 'rgba(214,160,104,.55)'; g.beginPath(); g.ellipse(ix, iy + 17, 15, 6, 0, 0, 7); g.fill(); // light coming up through the iris
          g.fillStyle = '#fff'; g.beginPath(); g.arc(ix - 10, iy - 11, 5.5, 0, 7); g.fill(); g.beginPath(); g.arc(ix + 9, iy + 9, 2.4, 0, 7); g.fill();
          g.restore();
          // the upper lid: heavy, straight, low at the nose, a wing at the outer corner
          g.fillStyle = K.line; g.beginPath(); g.moveTo(X(82), 386); g.bezierCurveTo(X(104), 352, X(150), 339, X(190), 339); g.lineTo(X(230), 343); g.lineTo(X(258), 330); g.lineTo(X(238), 356); g.bezierCurveTo(X(200), 351, X(150), 352, X(118), 365); g.quadraticCurveTo(X(100), 373, X(82), 386); g.fill();
          g.strokeStyle = 'rgba(58,38,32,.9)'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(X(233), 354); g.quadraticCurveTo(X(228), 384, X(190), 392); g.lineTo(X(150), 394); g.stroke(); // lower lid, outer half only
          g.strokeStyle = 'rgba(122,82,58,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(X(112), 348); g.quadraticCurveTo(X(165), 327, X(234), 332); g.stroke(); // the crease
        } else { g.strokeStyle = K.line; g.lineWidth = 7.5; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
          if (shut) { g.moveTo(X(86), 380); g.quadraticCurveTo(X(160), 398, X(232), 372); g.lineTo(X(254), 358); } else { g.moveTo(X(88), 374); g.lineTo(X(166), 390); g.lineTo(X(240), 366); }
          g.stroke(); }
        // the brow: thick and low at the nose, thinning as it climbs
        const bi = wince ? 12 : 0; g.fillStyle = '#221613'; g.beginPath(); g.moveTo(X(76), 310 + bi); g.bezierCurveTo(X(110), 291 + bi * .6, X(160), 279, X(244), 264); g.lineTo(X(246), 270); g.bezierCurveTo(X(172), 291, X(126), 307 + bi * .6, X(86), 329 + bi); g.quadraticCurveTo(X(71), 323 + bi, X(76), 310 + bi); g.fill(); }
      for (const s of [-1, 1]) { g.fillStyle = '#bd8058'; g.save(); g.translate(CX + s * 23, 497); g.rotate(s * -.3); g.beginPath(); g.ellipse(0, 0, 7.5, 4.6, 0, 0, 7); g.fill(); g.restore(); } // nostrils
      g.lineCap = 'round'; g.lineJoin = 'round';
      if (f === 4 || f === 5) { const d = f === 4 ? 632 : 612, lips = () => { g.beginPath(); g.moveTo(398, 593); g.quadraticCurveTo(CX, 582, 526, 593); g.quadraticCurveTo(504, d, CX, d + 2); g.quadraticCurveTo(420, d, 398, 593); g.closePath(); };
        lips(); g.fillStyle = '#4a1f1c'; g.fill(); g.save(); g.clip(); g.fillStyle = '#efe6dc'; g.fillRect(398, 578, 130, f === 4 ? 20 : 17); g.fillStyle = '#a8544a'; g.beginPath(); g.ellipse(CX, d + 6, 36, 13, 0, 0, 7); g.fill(); g.restore(); lips(); g.strokeStyle = '#3a1f18'; g.lineWidth = 3.5; g.stroke(); }
      else { g.strokeStyle = '#5e3628'; g.lineWidth = 4.6; g.beginPath(); if (wince) { g.moveTo(386, 606); g.quadraticCurveTo(CX, 586, 538, 606); } else { g.moveTo(382, 598); g.quadraticCurveTo(424, 588, CX, 585); g.quadraticCurveTo(500, 588, 541, 599); } g.stroke(); }
      g.strokeStyle = 'rgba(180,131,92,.6)'; g.lineWidth = 4; g.beginPath(); g.moveTo(438, 624 + (f === 4 ? 22 : 0)); g.quadraticCurveTo(CX, 629 + (f === 4 ? 22 : 0), 488, 624 + (f === 4 ? 22 : 0)); g.stroke(); // under the lower lip
      g.restore(); };
    for (let f = 0; f < 8; f++) one((f % 4) * FR, (f < 4 ? 0 : 1) * FR, f === 7 ? 0 : f); }, false); }
// ---- hair: a sculpted cap for the mass, ribbons along curves for the locks, all in one geometry
function tenderHairGeo() { const P = [], U = [], C = [], I = []; let sd = 20261203; const rn = () => { sd |= 0; sd = sd + 0x6D2B79F5 | 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const V = (x, y, z) => new THREE.Vector3(x, y, z), CEN = V(0, .01, -.005), TIE = V(0, .102, -.108), BC = V(0, .074, -.162), BR = V(.064, .074, .052);
  // a lock: `pts` root to tip, `r` half width, o: { flat, tp (tip sharpness), root (taper the root too), tint, seg, cen }
  const lock = (pts, r, o = {}) => { const cv = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', .5), L = o.seg || 16, R = 7, base = P.length / 3, tint = (o.tint || 1) * (.9 + rn() * .2), u0 = rn(), cen = o.cen || CEN, flat = o.flat || .42;
    for (let i = 0; i <= L; i++) { const s = i / L, p = cv.getPoint(s), tan = cv.getTangent(s); let n = p.clone().sub(cen); n.addScaledVector(tan, -n.dot(tan)); if (n.lengthSq() < 1e-8) n.set(0, 1, 0); n.normalize(); const b = tan.clone().cross(n).normalize();
      const rr = r * (o.root ? thS(0, .14, s) : .7 + .3 * thS(0, .2, s)) * Math.pow(Math.max(0, 1 - Math.pow(s, o.tp || 2.4)), .75);
      for (let k = 0; k <= R; k++) { const a = k / R * Math.PI * 2, q = p.clone().addScaledVector(b, Math.cos(a) * rr).addScaledVector(n, Math.sin(a) * rr * flat + rr * flat * .4);
        P.push(q.x, q.y, q.z); U.push(u0 + k / R * .5, s); const sh = tint * (.8 + .2 * thS(0, .3, s)) * (.84 + .16 * Math.max(0, Math.sin(a))); C.push(sh, sh, sh); } }
    for (let i = 0; i < L; i++) for (let k = 0; k < R; k++) { const a = base + i * (R + 1) + k, b = a + 1, c = a + R + 1, d = c + 1; I.push(a, b, c, b, d, c); } };
  // the hairline, by angle: how far down the hair grows (the part is on her left; the fringe side grows from higher up)
  const lineL = thTab([[12, .9], [30, .89], [50, .84], [65, .74], [75, .63], [85, .57], [100, .53], [115, .37], [130, .3], [180, .29]]), lineR = thTab([[-12, .9], [18, .78], [35, .67], [52, .57], [70, .56], [85, .56], [100, .53], [115, .37], [130, .3], [180, .29]]);
  const hairline = deg => deg >= 12 ? lineL(deg) : lineR(-deg);
  const dirOf = v => v.clone().sub(CEN).normalize(), solve = dir => { const deg = Math.atan2(dir.x, dir.z) * 180 / Math.PI; let lo = 0, hi = 1; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2, p = thP(deg, m).sub(CEN); if (p.y / p.length() < dir.y) lo = m; else hi = m; } return [deg, (lo + hi) / 2]; }, onSkull = (dir, off) => { const [deg, t] = solve(dir); return thP(deg, t, off); };
  // how far the hair stands off her head: e runs from the hairline (0) to the tie (1)
  const vol = (deg, t, e) => { const ad = Math.abs(deg), ramp = Math.pow(thS(0, .16, e), .7), side = Math.pow(Math.abs(Math.sin(deg * Math.PI / 180)), 1.5) * thS(.5, .66, t) * (1 - thS(.84, .97, t)), top = thS(.78, .97, t), /* no side volume at the very crown: the angle means nothing there and it stood up in a ridge */ backness = thS(115, 150, ad) * (1 - thS(.8, .95, t));
    let off = .004 + ramp * (.014 + .028 * side + .021 * top) * (1 - .55 * backness); if (ad > 104 && t < .5) off = .004 + (off - .004) * thS(.42, .5, t); return off + (.016 - off) * thS(.8, 1, e); };
  // the cap: every line of it runs from the hairline back to the tie, so its ridges are her hair pulled back
  { const a = dirOf(TIE), u = V(1, 0, 0), w = a.clone().cross(u).normalize(), NA = 112, NB = 15, B0 = .2, base = P.length / 3;
    const dir = (al, be) => a.clone().multiplyScalar(Math.cos(be)).addScaledVector(u, Math.cos(al) * Math.sin(be)).addScaledVector(w, Math.sin(al) * Math.sin(be));
    const inside = (al, be) => { const [deg, t] = solve(dir(al, be)); return t > hairline(deg); };
    for (let j = 0; j <= NA; j++) { const al = j / NA * Math.PI * 2; let lo = B0, hi = B0; while (hi < 3.1 && inside(al, hi)) { lo = hi; hi += .06; } for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (inside(al, m)) lo = m; else hi = m; }
      const rdg = .5 + .5 * Math.sin(al * 11 + 1.5 * Math.sin(al * 4 + .7));
      for (let i = 0; i <= NB; i++) { const be = B0 + (lo - B0) * i / NB, e = 1 - i / NB, [deg, t] = solve(dir(al, be)), under = Math.abs(deg) > 104 && t < .5 ? 1 - thS(.42, .5, t) : 0, rd = (1 - under) * thS(0, .2, e) * (1 - thS(.7, 1, e));
        const p = thP(deg, t, vol(deg, t, e) + .0065 * (rdg - .5) * 2 * rd); P.push(p.x, p.y, p.z); U.push(j / NA * 9, i / NB * 2); const sh = (.72 + .28 * rdg * rd + .1 * (1 - rd)) * (1 - .8 * under); C.push(sh, sh, sh); } }
    for (let j = 0; j < NA; j++) for (let i = 0; i < NB; i++) { const p = base + j * (NB + 1) + i, q = p + NB + 1; I.push(p, q, p + 1, p + 1, q, q + 1); }
    const c = P.length / 3, p0 = onSkull(a, .018); P.push(p0.x, p0.y, p0.z); U.push(0, 0); C.push(.6, .6, .6); for (let j = 0; j < NA; j++) I.push(c, base + j * (NB + 1), base + (j + 1) * (NB + 1)); }
  // the nape: the undercut carries on down the back of her neck to a ragged point
  { const base = P.length / 3, NS = 18, NR = 6; for (let i = 0; i <= NR; i++) for (let j = 0; j <= NS; j++) { const ph = (-62 + 124 * j / NS) * Math.PI / 180, yb = -.1 + .014 * Math.abs(Math.sin(ph * 4.1)) - .024 * thG(ph / .12) + .034 * thS(.55, 1.08, Math.abs(ph)), y = -.03 + (yb + .03) * i / NR, R = .062 - .004 * thS(0, .6, i / NR);
      P.push(Math.sin(ph) * R, y, -.014 - Math.cos(ph) * R); U.push(j / NS * 3, i / NR); C.push(.13, .13, .13); }
    for (let i = 0; i < NR; i++) for (let j = 0; j < NS; j++) { const p = base + i * (NS + 1) + j, q = p + NS + 1; I.push(p, q, p + 1, p + 1, q, q + 1); } }
  // ribbons over the cap, pulled back to the tie: the sides, and the back combed up from the undercut line
  const swept = (deg, r, off, o = {}) => { const A = thP(deg, hairline(deg) + (o.up || .012), .008), dA = dirOf(A), dE = dirOf(TIE), pts = [A];
    for (let i = 1; i <= 5; i++) { const s = i / 6, d = dA.clone().lerp(dE, s).normalize(), [dg, t] = solve(d); pts.push(thP(dg, t, vol(dg, t, s) * .8 + off)); } pts.push(TIE.clone()); lock(pts, r, { flat: .3, tp: 6, seg: 18, tint: o.tint }); };
  for (const deg of [70, 88, 106, -72, -90, -108]) swept(deg, .024, .006);
  for (const deg of [126, 146, 166, -174, -154, -134]) swept(deg, .023, .006, { up: .2, tint: .95 });
  // the fringe: it lifts off the part, then falls across her forehead to her right, each lock longer and further out than the last
  lock([V(.02, .108, .086), V(.004, .13, .104), V(-.03, .088, .116), V(-.055, .046, .108), V(-.072, .012, .093), V(-.08, -.022, .08)], .022, { tp: 2.3, seg: 20 });
  lock([V(.022, .124, .07), V(-.005, .15, .088), V(-.052, .116, .102), V(-.092, .06, .087), V(-.11, .008, .062), V(-.114, -.034, .046)], .025, { tp: 2.4, seg: 20 });
  lock([V(.024, .116, .078), V(.0, .14, .097), V(-.042, .102, .11), V(-.074, .054, .098), V(-.092, .012, .078), V(-.098, -.026, .064)], .02, { tp: 2.3, seg: 20 });
  lock([V(.015, .136, .045), V(-.02, .156, .052), V(-.076, .138, .052), V(-.126, .086, .036), V(-.149, .03, .02), V(-.152, -.02, .015), V(-.171, -.046, .02)], .026, { tp: 2.1, seg: 22 });
  lock([V(.018, .13, .058), V(-.012, .151, .07), V(-.064, .13, .078), V(-.11, .074, .062), V(-.132, .02, .04), V(-.136, -.03, .03)], .023, { tp: 2.3, seg: 20 }); // the one that kicks out sideways
  lock([V(-.02, .152, .0), V(-.07, .15, .004), V(-.118, .11, .0), V(-.144, .045, -.01), V(-.15, -.018, -.006), V(-.142, -.06, .0), V(-.15, -.086, .004)], .022, { tp: 2.2, seg: 22 }); // down the side of her face, past her jaw
  lock([thP(14, 1.0, .03), thP(-28, .97, .036), thP(-58, .84, .03), thP(-77, .64, .024), V(-.1, -.02, .016), V(-.108, -.07, .024), V(-.1, -.125, .038), V(-.086, -.17, .044)], .0085, { tp: 2.6, seg: 22 });
  lock([V(-.11, .06, .04), V(-.124, 0, .035), V(-.12, -.066, .035), V(-.104, -.122, .042)], .008, { tp: 2, seg: 14 });
  lock([V(-.1, .09, -.03), V(-.13, .03, -.04), V(-.132, -.03, -.036), V(-.122, -.076, -.03), V(-.13, -.094, -.028)], .012, { tp: 2.4 });
  lock([thP(8, .92, .012), thP(-6, .86, .015), thP(-18, .78, .012), thP(-24, .7, .009)], .0085, { tp: 2 }); // a short one loose over her brow
  lock([thP(-30, .9, .03), thP(-52, .7, .034), V(-.096, .012, .074), V(-.104, -.03, .07)], .0045, { tp: 1.6, flat: .8 }); // a wisp
  // her left: rolled back off her face, with long strands left out in front of the ear
  lock([V(.03, .104, .088), V(.056, .137, .07), V(.096, .122, .03), V(.12, .084, -.02), V(.106, .075, -.07), V(.05, .1, -.106)], .03, { tp: 5, seg: 20, flat: .2 });
  lock([thP(50, .85, .01), V(.106, .086, .04), V(.132, .05, 0), V(.123, .046, -.05), V(.08, .082, -.1)], .028, { tp: 5, seg: 20, flat: .2 });
  lock([thP(44, .9, .014), thP(64, .79, .022), thP(79, .62, .021), V(.094, -.02, .012), V(.1, -.07, .02), V(.092, -.13, .034), V(.076, -.178, .04)], .0085, { tp: 2.6, seg: 22 });
  lock([thP(70, .86, .02), V(.118, .062, .012), V(.135, -.008, .008), V(.128, -.058, .014), V(.113, -.086, .02)], .0105, { tp: 2.2, seg: 18 }); // bowing out past the ear
  lock([thP(60, .8, .022), thP(78, .56, .024), V(.094, -.062, .05), V(.086, -.108, .054)], .0048, { tp: 1.6, flat: .8 });
  lock([thP(96, .7, .026), thP(110, .5, .026), V(.104, -.04, -.03), V(.11, -.082, -.024)], .01, { tp: 2.4 });
  // the top: three broad locks from the part, up over her crown and down into the tie
  lock([V(.02, .118, .072), V(.016, .147, .03), V(.01, .15, -.03), V(.004, .135, -.1)], .031, { tp: 6, flat: .22 });
  lock([V(-.012, .128, .06), V(-.034, .147, .02), V(-.034, .147, -.04), V(-.016, .13, -.102)], .03, { tp: 6, flat: .22 });
  lock([V(.046, .114, .06), V(.062, .139, .02), V(.056, .141, -.04), V(.03, .128, -.102)], .029, { tp: 6, flat: .22 });
  lock([V(-.018, .16, .0), V(-.004, .186, -.03), V(.018, .182, -.062), V(.02, .158, -.092)], .004, { tp: 1.4, flat: .8, root: true }); // loose loops that never lay flat
  lock([V(.026, .156, .01), V(.046, .178, -.024), V(.05, .17, -.064), V(.034, .15, -.094)], .0038, { tp: 1.4, flat: .8, root: true });
  // the tie, and the knot behind it: loose, heavy, falling back off the crown
  { const base = P.length / 3, g = new THREE.TorusGeometry(.03, .008, 6, 16), gp = g.attributes.position, gi = g.index, q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), BC.clone().sub(TIE).normalize()); for (let i = 0; i < gp.count; i++) { const p = V(gp.getX(i), gp.getY(i), gp.getZ(i)).applyQuaternion(q).add(TIE).add(V(0, -.004, -.012)); P.push(p.x, p.y, p.z); U.push(.02, .5); C.push(.4, .4, .4); } for (let i = 0; i < gi.count; i++) I.push(base + gi.getX(i)); }
  { const base = P.length / 3, g = new THREE.SphereGeometry(1, 16, 12), gp = g.attributes.position, gi = g.index; for (let i = 0; i < gp.count; i++) { P.push(gp.getX(i) * BR.x * .84 + BC.x, gp.getY(i) * BR.y * .84 + BC.y, gp.getZ(i) * BR.z * .84 + BC.z); U.push(i * .13, i * .07); C.push(.46, .46, .46); } for (let i = 0; i < gi.count; i++) I.push(base + gi.getX(i)); }
  const onBun = (d, k = 1) => BC.clone().add(V(d.x * BR.x * k, d.y * BR.y * k, d.z * BR.z * k));
  for (let k = 0; k < 18; k++) { const ax = V(rn() - .5, (rn() - .5) * .9, rn() - .5).normalize(), u = V(.3, 1, .2).cross(ax).normalize(), w = ax.clone().cross(u), d = (rn() - .5) * .7, rr = Math.sqrt(1 - d * d), a0 = rn() * 7, span = 2.0 + rn() * 1.5, pts = [];
    for (let i = 0; i <= 7; i++) { const a = a0 + span * i / 7; pts.push(onBun(ax.clone().multiplyScalar(d).addScaledVector(u, Math.cos(a) * rr).addScaledVector(w, Math.sin(a) * rr), 1 + .04 * Math.sin(i * 1.3 + k))); }
    lock(pts, .022 + rn() * .011, { flat: .5, tp: 3.2, root: true, cen: BC, seg: 16 }); }
  // curl ends: they lie round the knot and only lift off it at the tip, so it reads as rolled hair rather than spikes
  for (let k = 0; k < 16; k++) { const d = V((rn() - .5) * 2, rn() * 1.75 - .9, -rn() * .8 + .1).normalize(), ax = V(rn() - .5, rn() - .5, rn() - .5).cross(d).normalize(), turn = .3 + rn() * .16, lift = .2 + rn() * .26, pts = [];
    for (let i = 0; i <= 4; i++) { const s = i / 4; pts.push(onBun(d.clone().applyAxisAngle(ax, turn * i), .96 + .08 * s + lift * s * s * s)); }
    lock(pts, .011 + rn() * .007, { flat: .5, tp: 2.2, cen: BC, seg: 14 }); }
  // the ends of it: the knot is a tail doubled over, and the ends spray out of it, up off the top, straight back, and hanging under
  for (const [x, y, z, r] of [[-.034, -.082, -.15, .015], [.028, -.07, -.172, .014], [-.052, -.04, -.214, .014], [.046, -.03, -.222, .013], [0, -.048, -.232, .012], [-.04, .03, -.24, .012], [.05, .042, -.234, .013],
    [-.03, .15, -.192, .011], [.03, .154, -.186, .012], [.004, .166, -.168, .009], [-.094, .0, -.172, .012], [.092, .012, -.166, .012], [-.086, .096, -.156, .011], [.088, .1, -.152, .011]]) {
    const tip = V(x, y, z), d = tip.clone().sub(BC), dn = d.clone().normalize(), root = onBun(dn, .55), sw = V(rn() - .5, rn() - .5, rn() - .5).cross(dn).normalize().multiplyScalar(.024 + rn() * .014);
    lock([root, onBun(dn, 1).addScaledVector(sw, .7), BC.clone().addScaledVector(d, .8).add(sw), tip], r * 1.25, { flat: .34, tp: 1.9, root: true, cen: BC, seg: 14 }); }
  // and a few fine flyaways arcing off the top of it
  for (let k = 0; k < 5; k++) { const d = V((rn() - .5) * 1.4, .5 + rn() * .5, -rn() * .5).normalize(), ax = V(rn() - .5, rn() - .5, rn() - .5).cross(d).normalize(), pts = [];
    for (let i = 0; i <= 4; i++) { const s = i / 4; pts.push(onBun(d.clone().applyAxisAngle(ax, .34 * i), .95 + .34 * Math.sin(s * 2.4))); }
    lock(pts, .0032 + rn() * .0012, { flat: .8, tp: 1.5, cen: BC, seg: 12 }); }
  // thin strands that slipped the knot, down the back of her neck
  for (const sx of [-1, 1]) { lock([thP(sx * 138, .42, .014), thP(sx * 140, .3, .016), V(sx * .068, -.095, -.06), V(sx * .084, -.132, -.056)], .0048, { tp: 1.6, flat: .8 }); lock([thP(sx * 122, .46, .014), V(sx * .09, -.04, -.05), V(sx * .104, -.088, -.046)], .004, { tp: 1.6, flat: .8 }); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }
// strands painted along the length of every lock: mostly mid brown, dark lines between, a few lit ones
const tenderHairTex = () => canvasTex(256, 64, (g, w, h) => { const K = TENDER_LOOK; g.fillStyle = K.hairCss; g.fillRect(0, 0, w, h); let sd = 11; const rn = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  for (let i = 0; i < 20; i++) { const x = rn() * w, lit = rn() < .35, lw = lit ? 3 + rn() * 9 : 1 + rn() * 2.5; g.fillStyle = lit ? K.hairLight : K.hairDark; g.globalAlpha = lit ? .4 : .75; g.fillRect(x, 0, lw, h); if (x + lw > w) g.fillRect(x - w, 0, lw, h); } g.globalAlpha = 1; });
const TENDER_HEAD = {};
// builds her head: returns { head (a group: skull, ears, hair), neck (a mesh), tex (the face atlas, cloned for this figure) }
function tenderHead() { const K = TENDER_LOOK, T = TENDER_HEAD;
  if (!T.skull) { T.skull = tenderSkullGeo(); T.hair = tenderHairGeo(); T.faceTex = tenderFaceTex(typeof COARSE !== 'undefined' && COARSE ? 256 : 512); T.hairTex = tenderHairTex();
    T.neckTex = canvasTex(256, 128, (g, w, h) => { g.fillStyle = K.skin; g.fillRect(0, 0, w, h); g.fillStyle = K.deep; g.beginPath(); g.moveTo(w * .5 - 66, 0); g.lineTo(w * .5 + 66, 0); g.lineTo(w * .5 + 58, 30); g.quadraticCurveTo(w * .5 + 30, 52, w * .5, 72); g.quadraticCurveTo(w * .5 - 30, 52, w * .5 - 58, 30); g.fill(); }, false); }
  const tex = T.faceTex.clone(); tex.needsUpdate = true; tex.repeat.set(.25, .5); tex.offset.set(0, .5); tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  const faceM = new THREE.MeshStandardMaterial({ map: tex, color: 0xa2a2a2, roughness: .78, metalness: 0, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .4 }); // no rim light on skin: in profile it burned her face out
  const skinM = new THREE.MeshStandardMaterial({ color: new THREE.Color(K.skin).multiplyScalar(.635), roughness: .78, metalness: 0, emissive: K.skin, emissiveIntensity: .4 }); // no rim on the back of her head: from behind it only ever read as glare
  const shadeM = new THREE.MeshStandardMaterial({ color: K.shade, roughness: .8, emissive: K.shade, emissiveIntensity: .4 });
  const hairM = new THREE.MeshStandardMaterial({ map: T.hairTex, vertexColors: true, roughness: .62, metalness: 0, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: T.hairTex, emissiveIntensity: .2 });
  const head = new THREE.Group(); head.add(new THREE.Mesh(T.skull, [faceM, skinM]));
  for (const sd of [-1, 1]) { const ear = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), skinM); ear.scale.set(.007, .033, .02); ear.position.set(sd * .081, -.005, -.025); ear.rotation.set(-.2, sd * -.25, sd * -.12); head.add(ear);
    const inner = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), shadeM); inner.scale.set(.0035, .02, .01); inner.position.set(sd * .0862, -.003, -.023); inner.rotation.copy(ear.rotation); head.add(inner); }
  head.add(new THREE.Mesh(T.hair, hairM));
  // the neck: leaning forward a little, as wide as the sheet draws it, the jaw's shadow across the top
  const ng = new THREE.CylinderGeometry(.046, .051, .18, 20, 4, true); ng.rotateY(Math.PI); ng.scale(1.04, 1, .98); ng.translate(0, .008, -.016); // the mesh sits at y .03 in neck space; its top is up inside her jaw
  ng.computeVertexNormals();
  const nT = T.neckTex.clone(); nT.needsUpdate = true; const neck = new THREE.Mesh(ng, new THREE.MeshStandardMaterial({ map: nT, color: 0x8e8e8e, roughness: .85, emissive: 0xffffff, emissiveMap: nT, emissiveIntensity: .4 }));
  return { head, neck, tex, faceM, hairM }; }
// ---------------------------------------------------------------- the figure: Tender and the crews, built to the reference sheets
// The old suited body was a rig of barrels and plates. The sheets (docs/reference/tender: Salvage, Cordon, Helmet) draw
// a person in clothes: a baggy olive jumpsuit gathered at the cuffs, a harness and a filter pack, cargo pockets, knee
// pads, laced boots; or a fitted navy tunic piped in gold. This builds that, to the sheets' measurements (1 px of the
// turnaround = 2.03 mm; she stands 1.72 m to the top of her skull), as cloth lofted over the same joints the old body
// used, so every pose and animation still drives it. Geometry is built once per outfit and shared by everyone wearing it.
//   lofts    rings of a rounded-square section stacked along a limb, with gathers where cloth bunches
//   ribbons  straps, zips and piping laid along the surface
//   hard     buckles, studs, pads, the pack and the helmet: flat-faced, so the ink pass draws their edges
const FIG = { scale: 1.06, hip: .9, legX: .101, thigh: .37, shin: .415, sole: .09, chestY: .21, shY: .248, shX: .13, clavX: .06, neckY: .32, headY: .045, upper: .22, fore: .2, toeY: -.07, toeZ: .1,
  head: .846, headUp: .158, headZ: -.012, helm: .87 }; // her head against her height, from the sheets: eight and a half heads tall
const FM = { cloth: 0, dark: 1, acc: 2, metal: 3, grey: 4, skin: 5, glass: 6, shell: 7 };
const _fm = new THREE.Matrix4(), _fe = new THREE.Euler(), _fq = new THREE.Quaternion(), _fv = new THREE.Vector3(), _fs = new THREE.Vector3();
const FV = (x, y, z) => new THREE.Vector3(x, y, z);
function fPlace(g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) { _fm.compose(_fv.set(x, y, z), _fq.setFromEuler(_fe.set(rx, ry, rz)), _fs.set(sx, sy, sz)); g.applyMatrix4(_fm); return g; }
function fFlat(g) { const f = g.index ? g.toNonIndexed() : g; f.computeVertexNormals(); return f; }
function fBox(w, h, d, x, y, z, rx, ry, rz) { return fPlace(new THREE.BoxGeometry(w, h, d), x, y, z, rx, ry, rz); }
// shade a piece (vertex colour): pockets and flaps a touch darker than the cloth they sit on, so they read
function fTint(g, v) { const n = g.attributes.position.count; g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(v), 3)); return g; }
function fCyl(r0, r1, h, seg, x, y, z, rx, ry, rz) { return fPlace(fFlat(new THREE.CylinderGeometry(r0, r1, h, seg)), x, y, z, rx, ry, rz); }
// put a piece made facing +Z (y up) onto a surface: p is the point, n the outward normal
function fOn(g, p, n, spin = 0) { const z = n.clone().normalize(), up = Math.abs(z.y) > .95 ? FV(0, 0, -1) : FV(0, 1, 0), x = up.clone().cross(z).normalize(), y = z.clone().cross(x);
  if (spin) g.rotateZ(spin); _fm.makeBasis(x, y, z).setPosition(p); g.applyMatrix4(_fm); return g; }
const fK = k => [k[0], k[1], k[2] ?? k[1], k[3] || 0, k[4] || 0];
// the ring of a loft at a height (keys in either order)
function fAt(keys, y) { const K = keys.map(fK), up = K[K.length - 1][0] > K[0][0]; if (!up) K.reverse();
  if (y <= K[0][0]) return K[0]; for (let i = 0; i < K.length - 1; i++) if (y <= K[i + 1][0]) { const t = (y - K[i][0]) / (K[i + 1][0] - K[i][0] || 1); return K[i].map((v, k) => v + (K[i + 1][k] - v) * t); } return K[K.length - 1]; }
// a point on a loft's skin and its outward normal: by angle (0 is her left, 90 degrees is forward) or by x on the front/back
function fRingAt(keys, n, y, a, grow = 0) { const [, rx, rz, cx, cz] = fAt(keys, y), c = Math.cos(a), s = Math.sin(a), e = 2 / n, px = Math.sign(c) * Math.pow(Math.abs(c), e), pz = Math.sign(s) * Math.pow(Math.abs(s), e);
  const nr = FV(Math.sign(c) * Math.pow(Math.abs(c), 2 - e) / rx, 0, Math.sign(s) * Math.pow(Math.abs(s), 2 - e) / rz).normalize(); return { p: FV(cx + rx * px, y, cz + rz * pz).addScaledVector(nr, grow), n: nr }; }
function fSurf(keys, n, y, x, front = 1, grow = 0) { const [, rx, rz, cx, cz] = fAt(keys, y), u = Math.min(.985, Math.abs((x - cx) / rx)), w = Math.pow(1 - Math.pow(u, n), 1 / n);
  const nr = FV(Math.sign(x - cx) * Math.pow(u, n - 1) / rx, 0, front * Math.pow(w, n - 1) / rz).normalize(); return { p: FV(x, y, cz + front * rz * w).addScaledVector(nr, grow), n: nr }; }
// rounding off the end of a loft: extra rings closing in over a height h (negative closes downward)
function fDome(k, h, flat = 1) { const K = fK(k); return [[.42, .9], [.75, .66], [.93, .36], [1, .002]].map(([t, r]) => [K[0] + h * t, K[1] * r * flat + K[1] * (1 - flat) * r, K[2] * r, K[3], K[4]]); }
// the loft. keys: [y, rx, rz, cx, cz] in order along the limb. o: seg, sub, n (2 round .. 4 square), mod(a, y) a radius
// multiplier (gathers), a0/a1 for a partial sweep, grow, flat, inv
// a lighter cut of the same figure, for the people who come in numbers: fewer facets round each loft, fewer rings along it
let FQ = 1;
const fq = (n, lo = 6) => FQ === 1 ? n : Math.max(lo, Math.round(n * FQ));
function fLoft(keys, o = {}) {
  const K = keys.map(fK), seg = fq(o.seg || 14, 8), sub = fq(o.sub || 1, 1), n = o.n || 2, full = o.a0 === undefined, a0 = full ? 0 : o.a0, a1 = full ? Math.PI * 2 : o.a1, gr = o.grow || 0, rings = [];
  for (let i = 0; i < K.length - 1; i++) for (let s = 0; s < sub; s++) rings.push(K[i].map((v, k) => v + (K[i + 1][k] - v) * s / sub)); rings.push(K[K.length - 1]);
  const R = rings.length, W = seg + 1, pos = new Float32Array(R * W * 3), uv = new Float32Array(R * W * 2), col = new Float32Array(R * W * 3), idx = [], e = 2 / n;
  let flip = rings[R - 1][0] < rings[0][0]; if (o.inv) flip = !flip;
  for (let i = 0; i < R; i++) { const [y, rx, rz, cx, cz] = rings[i];
    for (let j = 0; j < W; j++) { const a = a0 + (a1 - a0) * j / seg, c = Math.cos(a), s = Math.sin(a), m = o.mod ? o.mod(a, y) : 1, p = i * W + j;
      pos[p * 3] = cx + (rx + gr) * m * Math.sign(c) * Math.pow(Math.abs(c), e); pos[p * 3 + 1] = y; pos[p * 3 + 2] = cz + (rz + gr) * m * Math.sign(s) * Math.pow(Math.abs(s), e);
      uv[p * 2] = j / seg * (o.ur || 2); uv[p * 2 + 1] = y * (o.vr || 3); const sh = o.mod ? Math.max(.74, Math.min(1.04, 1 + (m - 1) * 3.2)) : 1; col[p * 3] = col[p * 3 + 1] = col[p * 3 + 2] = sh; } }
  for (let i = 0; i < R - 1; i++) for (let j = 0; j < seg; j++) { const a = i * W + j, b = a + 1, c = a + W, d = c + 1; if (flip) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  if (full) { const N = g.attributes.normal; for (let i = 0; i < R; i++) { const a = i * W, b = a + seg, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); } }
  return o.flat ? fFlat(g) : g;
}
// a patch standing off a loft's skin (a wrapped pocket, a plate): angle a0 to a1, height y0 up to y1, raised by grow, edges turned in
function fShell(keys, n, a0, a1, y0, y1, grow, o = {}) {
  const na = fq(o.na || 6, 2), ny = o.ny || 2, e = 2 / n, cols = [[a0, -.005]], rows = [[y1, -.005]], pos = [], idx = [];
  for (let i = 0; i <= na; i++) cols.push([a0 + (a1 - a0) * i / na, grow]); cols.push([a1, -.005]); for (let i = 0; i <= ny; i++) rows.push([y1 + (y0 - y1) * i / ny, grow]); rows.push([y0, -.005]);
  const W = cols.length;
  for (const [y, gy] of rows) { const K = fAt(keys, y); for (const [a, ga] of cols) { const g = Math.min(gy, ga), c = Math.cos(a), sn = Math.sin(a); pos.push(K[3] + (K[1] + g) * Math.sign(c) * Math.pow(Math.abs(c), e), y, K[4] + (K[2] + g) * Math.sign(sn) * Math.pow(Math.abs(sn), e)); } }
  for (let r = 0; r < rows.length - 1; r++) for (let c = 0; c < W - 1; c++) { const a = r * W + c, b = a + 1, d = a + W, f = d + 1; idx.push(a, b, d, b, f, d); }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setIndex(idx); if (o.flat) g = g.toNonIndexed(); g.computeVertexNormals();
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2).fill(.5), 2)); return o.tint ? fTint(g, o.tint) : g; }
// a band of tape round a loft between two heights
function fBand(keys, y0, y1, grow, o = {}) { const k = []; const st = o.steps || 2; for (let i = 0; i <= st; i++) k.push(fAt(keys, y0 + (y1 - y0) * i / st)); return fLoft(k, { ...o, grow }); }
// a loft that runs front to back instead of up and down (boots): keys [z, rx, ry, cx, cy]
function fLoftZ(keys, o) { return fLoft(keys.map(k => { const K = fK(k); return [K[0], K[1], K[2], K[3], -K[4]]; }), o).rotateX(Math.PI / 2); }
// a strap: a flat ribbon of width w and thickness t along points, each with the surface normal it lies on
function fRibbon(pts, nrm, w, t, lift = 0) {
  const N = pts.length, pos = [], idx = [], T = i => pts[Math.min(N - 1, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize();
  for (let i = 0; i < N; i++) { const n = nrm[i].clone().normalize(), sd = T(i).cross(n).normalize(), p = pts[i].clone().addScaledVector(n, lift), top = p.clone().addScaledVector(n, t);
    const Lb = p.clone().addScaledVector(sd, -w / 2), Rb = p.clone().addScaledVector(sd, w / 2), Lt = top.clone().addScaledVector(sd, -w / 2), Rt = top.clone().addScaledVector(sd, w / 2);
    for (const v of [Lt, Rt, Rb, Rt, Lb, Lt]) pos.push(v.x, v.y, v.z); } // 0,1 top; 2,3 right wall; 4,5 left wall
  for (let i = 0; i < N - 1; i++) { const a = i * 6, b = a + 6; idx.push(a, a + 1, b, a + 1, b + 1, b, a + 2, b + 2, a + 3, a + 3, b + 2, b + 3, a + 4, a + 5, b + 4, a + 5, b + 5, b + 4); }
  const e = (N - 1) * 6; idx.push(4, 2, 5, 2, 3, 5, e + 4, e + 5, e + 2, e + 2, e + 5, e + 3);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setIndex(idx); g.computeVertexNormals(); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(pos.length / 3 * 2).fill(.5), 2)); return g;
}
// a solid from two rings of four corners (top and bottom), every face flat and facing out
function fPrism(top, bot) { const P = [...top, ...bot], c = P.reduce((a, p) => a.add(p), FV(0, 0, 0)).multiplyScalar(1 / 8), pos = [];
  const quad = (a, b, d, e) => { const n = b.clone().sub(a).cross(d.clone().sub(a)), m = a.clone().add(b).add(d).add(e).multiplyScalar(.25).sub(c), f = n.dot(m) < 0; for (const v of f ? [a, d, b, a, e, d] : [a, b, d, a, d, e]) pos.push(v.x, v.y, v.z); };
  quad(P[0], P[1], P[2], P[3]); quad(P[4], P[5], P[6], P[7]); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(P[i], P[j], P[j + 4], P[i + 4]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); g.computeVertexNormals(); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(pos.length / 3 * 2).fill(.5), 2)); return g; }
// a stud or a rivet, standing on a surface
function fStud(p, n, r = .0055, h = .005, seg = 6) { return fOn(fCyl(r, r * 1.1, h, seg, 0, 0, 0, Math.PI / 2), p.clone().addScaledVector(n, h / 2), n); }
// gathers: cloth bunched round a limb between two heights, f folds round it
const fGather = (y0, y1, amp, f, ph = 0) => (a, y) => { const w = 1 - Math.abs((y - (y0 + y1) / 2) / ((y1 - y0) / 2)); return w <= 0 ? 1 : 1 + amp * w * (Math.sin(a * f + ph + y * 40) * .7 + Math.sin(a * (f - 3) + 1.3) * .3); };
// collect pieces by joint and material, then weld each joint into one mesh with a group per material
function figKit() { const J = {}; return { J, put(j, mi, g) { (J[j] || (J[j] = [])).push([g, mi]); return g; },
  done() { const out = {}; for (const j in J) out[j] = figMerge(J[j]); return out; } }; }
function figMerge(list) { list = list.map(([g, mi]) => [g.index ? g.toNonIndexed() : g, mi]).sort((a, b) => a[1] - b[1]);
  let n = 0; for (const [g] of list) n += g.attributes.position.count;
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), C = new Float32Array(n * 3).fill(1), out = new THREE.BufferGeometry(); let o = 0, cur = -1, st = 0;
  for (const [g, mi] of list) { const A = g.attributes, c = A.position.count; P.set(A.position.array, o * 3); N.set(A.normal.array, o * 3); if (A.uv) U.set(A.uv.array, o * 2); if (A.color) C.set(A.color.array, o * 3);
    if (mi !== cur) { if (cur >= 0) out.addGroup(st, o - st, cur); cur = mi; st = o; } o += c; }
  out.addGroup(st, o - st, cur);
  out.setAttribute('position', new THREE.BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.BufferAttribute(N, 3)); out.setAttribute('uv', new THREE.BufferAttribute(U, 2)); out.setAttribute('color', new THREE.BufferAttribute(C, 3)); return out; }

// ---- pieces that more than one outfit wears
// a bellows pocket with a studded flap, made facing +Z with its back on the surface
function figPocket(put, j, fr, w, h, d, fh, mi = FM.cloth) {
  const on = g => fOn(g, fr.p, fr.n);
  put(j, mi, fTint(on(fBox(w, h, d, 0, 0, d / 2)), .9)); put(j, mi, on(fBox(w + .01, fh, d + .007, 0, h / 2 - fh / 2 + .006, (d + .007) / 2)));
  put(j, mi, fTint(on(fBox(w + .004, .006, d + .003, 0, h / 2 - fh + .003, (d + .003) / 2)), .5)); put(j, mi, fTint(on(fBox(w + .008, h + .006, .004, 0, -.001, .002)), .55)); // the flap's shadow, a dark welt round the pocket
  put(j, mi, fTint(on(fBox(.004, h - fh, .003, 0, -fh / 2, d + .0005)), .7)); // one box pleat
  for (const x of [-w / 2 + .014, w / 2 - .014]) put(j, FM.metal, on(fCyl(.0055, .006, .005, 6, x, h / 2 - fh + .017, d + .009, Math.PI / 2)));
}
// a cargo pocket wrapped round a limb: a welt, a bellows body with two pleats, a flap with a shadow under it and two studs
function figWrapPocket(put, j, keys, n, a0, a1, top, h, fh, d, mi = FM.cloth) {
  put(j, mi, fShell(keys, n, a0 - .04, a1 + .04, top - h - .005, top + .004, .003, { tint: .55 })); put(j, mi, fShell(keys, n, a0, a1, top - h, top - fh * .4, d, { tint: .9, na: 8 }));
  put(j, mi, fShell(keys, n, a0 - .02, a1 + .02, top - fh - .007, top - fh + .004, d + .003, { tint: .5 })); put(j, mi, fShell(keys, n, a0 - .035, a1 + .035, top - fh, top, d + .006, { na: 8 }));
  for (const t of [1 / 3, 2 / 3]) { const a = a0 + (a1 - a0) * t; put(j, mi, fShell(keys, n, a - .03, a + .03, top - h + .004, top - fh, d + .003, { tint: .8, na: 2 })); }
  for (const a of [a0 + .14, a1 - .14]) { const q = fRingAt(keys, n, top - fh + .017, a, d + .008); put(j, FM.metal, fStud(q.p, q.n, .006, .005)); }
}
// laced boots: the shaft rides the shin, the foot the ankle, the cap the toes
function figBoots(put, s) {
  const L = s > 0 ? 'l' : 'r', sh = [[-.288, .06, .068, 0, -.004], [-.32, .058, .067, 0, -.004], [-.38, .056, .066, 0, -.003], [-.445, .056, .07, 0, 0]], D = FM.dark, kn = L + 'Knee', an = L + 'Ankle', to = L + 'Toe';
  put(kn, D, fLoft(sh, { seg: 12, n: 2.3 })); put(kn, D, fBand(sh, -.288, -.303, .0045, { seg: 12, n: 2.3, steps: 1 })); put(kn, D, fLoft([[-.2885, .064, .072, 0, -.004], [-.2875, .01, .01, 0, -.004]], { seg: 12, n: 2.3 }));
  for (let i = 0; i < 5; i++) { const y = -.312 - i * .024, f = fRingAt(sh, 2.3, y, Math.PI / 2, .0005); // laces: a cross per pair of eyelets
    for (const r of [-.5, .5]) put(kn, FM.grey, fOn(fBox(.05, .0045, .004, 0, 0, .002), f.p, f.n, r));
    for (const x of [-.022, .022]) put(kn, FM.metal, fStud(f.p.clone().add(FV(x, .011, -.003)), f.n, .004, .003, 5)); }
  put(an, D, fLoftZ([[-.086, .0003, .0003, 0, -.034], [-.082, .032, .03, 0, -.034], [-.07, .05, .044, 0, -.028], [-.03, .058, .058, 0, -.012], [.02, .06, .052, 0, -.018], [.065, .063, .042, 0, -.028], [.104, .064, .037, 0, -.033]], { seg: 12, n: 2.6 }));
  put(an, D, fBox(.13, .007, .196, 0, -.0665, .011)); put(an, FM.grey, fBox(.124, .0225, .192, 0, -.0787, .011)); // welt and sole
  put(an, FM.grey, fBox(.124, .006, .072, 0, -.087, -.048)); // the heel block
  for (let i = 0; i < 2; i++) for (const r of [-.5, .5]) put(an, FM.grey, fBox(.046, .0045, .004).rotateZ(r).rotateX(-1.15).translate(0, .018 - i * .011, .043 + i * .022));
  put(to, D, fLoftZ([[-.006, .064, .037, 0, .037], [.04, .063, .036, 0, .036], [.066, .054, .03, 0, .031], [.078, .032, .018, 0, .026], [.082, .0003, .0003, 0, .024]], { seg: 12, n: 2.6 }));
  put(to, D, fBox(.13, .007, .09, 0, .0035, .04)); put(to, FM.grey, fBox(.124, .0225, .086, 0, -.0087, .04)); put(to, FM.grey, fBox(.124, .006, .06, 0, -.017, .048));
}
// the harness and the filter pack (they come off together): padded shoulder straps, a chest strap on a side-release buckle
function figHarness(put, CH, n, slim) {
  const j = 'pack', D = FM.dark, S = (y, x, f = 1, g = 0) => fSurf(CH, n, y, x, f, g), pz = -fAt(CH, .14)[2] + fAt(CH, .14)[4] - .012;
  for (const s of [-1, 1]) { const x = s * .084, pts = [], nr = [], addS = (y, f) => { const q = S(y, x, f); pts.push(q.p); nr.push(q.n); };
    addS(.125, 1); addS(.17, 1); addS(.215, 1); addS(.252, 1); const top = fAt(CH, .262);
    for (const [y, z, ny, nz] of [[.281, .052, .55, .83], [.299, .024, .9, .42], [.305, -.006, 1, 0], [.299, -.036, .9, -.42], [.281, -.064, .55, -.83]]) { pts.push(FV(x, y, z + top[4])); nr.push(FV(0, ny, nz)); }
    addS(.252, -1); pts.push(FV(x, .215, pz + .004)); nr.push(FV(0, .1, -1));
    put(j, D, fRibbon(pts, nr, .052, .011, .001));
    const lo = [[.13, .09], [.09, .112], [.05, .13], [.012, .14]].map(([y, ax]) => S(y, s * ax, 1)); put(j, D, fRibbon(lo.map(q => q.p), lo.map(q => q.n), .026, .006, .001)); // the strap carries on down to the pack's foot
    const bk = [[.012, .14, 1], [.0, .146, 1]].map(([y, ax, f]) => S(y, s * ax, f)); bk.push({ p: FV(s * .135, -.002, -.03), n: FV(s, 0, -.2) }, { p: FV(s * .105, -.004, pz + .01), n: FV(s * .5, 0, -.85) });
    put(j, D, fRibbon(bk.map(q => q.p), bk.map(q => q.n), .026, .006, .001));
    const aj = S(.222, x, 1, .012); put(j, FM.grey, fOn(fBox(.054, .034, .006, 0, 0, .003), aj.p, aj.n)); put(j, D, fOn(fBox(.04, .018, .008, 0, 0, .004), aj.p, aj.n)); // ladder adjusters
  }
  const cs = [-.084, -.045, 0, .045, .084].map(x => S(.222, x, 1)); put(j, D, fRibbon(cs.map(q => q.p), cs.map(q => q.n), .03, .006, .012));
  const c = S(.222, 0, 1, .017); put(j, D, fOn(fBox(.056, .04, .014, 0, 0, .007), c.p, c.n)); put(j, FM.grey, fOn(fBox(.02, .026, .016, -.008, 0, .008), c.p, c.n)); put(j, FM.grey, fOn(fBox(.006, .03, .016, .014, 0, .008), c.p, c.n)); // the buckle: a body and its prongs
  // the pack: a grey filter unit with chamfered corners, slats up top, a grille below, slots down each side
  const w = slim ? .16 : .176, h = slim ? .25 : .295, d = slim ? .07 : .09, cy = .14, ch = .022, G = FM.grey, sh = new THREE.Shape();
  [[-w / 2 + ch, -h / 2], [w / 2 - ch, -h / 2], [w / 2, -h / 2 + ch], [w / 2, h / 2 - ch], [w / 2 - ch, h / 2], [-w / 2 + ch, h / 2], [-w / 2, h / 2 - ch], [-w / 2, -h / 2 + ch]].forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y));
  const body = fFlat(new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false })); body.translate(0, cy, pz - d); put(j, G, body); const zb = pz - d; // zb: the face you see from behind
  put(j, G, fBox(w - .03, h - .03, .008, 0, cy, zb - .004)); put(j, D, fBox(.108, .062, .006, 0, cy + h * .27, zb - .009)); // a raised lid, the intake recess
  for (let i = 0; i < 5; i++) put(j, G, fBox(.1, .0055, .008, 0, cy + h * .27 - .024 + i * .012, zb - .011));
  put(j, D, fBox(.1, .066, .006, 0, cy - h * .27, zb - .009)); for (let i = 0; i < 8; i++) put(j, G, fBox(.0055, .058, .008, -.042 + i * .012, cy - h * .27, zb - .011));
  for (const s of [-1, 1]) { for (const y of [.06, -.06]) put(j, D, fBox(.006, .07, d * .5, s * (w / 2 + .001), cy + y, zb + d * .5)); for (const y of [.125, -.125]) put(j, FM.metal, fStud(FV(s * (w / 2 - .024), cy + (slim ? y * .85 : y), zb - .008), FV(0, 0, -1), .005, .004)); }
  put(j, G, fBox(.07, .016, d * .55, 0, cy + h / 2 + .008, zb + d * .5)); put(j, FM.acc, fBox(.018, .008, .004, w / 2 - .045, cy + h * .44, zb - .009)); // a carry lug, a status light
}
// gloves' cuffs (the hands themselves are jointed and built with the body)
function figCuffs(put, mi) { for (const L of ['l', 'r']) { put(L + 'Wrist', mi, fLoft([[.016, .039], [.012, .044], [-.026, .046, .04], [-.03, .04, .034]], { seg: 10, n: 2.4 })); put(L + 'Wrist', FM.grey, fBand([[.016, .044], [-.03, .046, .04]], .002, -.012, .003, { seg: 10, n: 2.4, steps: 1 })); } }

// ---- the salvage issue (Salvage turnaround): olive coverall, harness, pockets, knee pads, doubled bands
function figSalvage() {
  const K = figKit(), put = K.put, C = FM.cloth, D = FM.dark, A = FM.acc, ME = FM.metal, n = 2.7;
  const PEL = [[-.1, .002, .002], [-.094, .05, .06], [-.07, .1, .095], [-.03, .16, .114, 0, -.003], [0, .192, .12, 0, -.004], [.07, .187, .115, 0, -.004], [.13, .163, .105], [.175, .148, .1], [.215, .14, .096]];
  const CH = [[-.055, .138, .094], [-.014, .151, .102], [.03, .153, .104, 0, .002], [.1, .147, .105, 0, .004], [.17, .145, .105, 0, .005], [.225, .145, .099, 0, .002], [.262, .14, .09, 0, -.002], [.286, .118, .078, 0, -.005], [.303, .078, .068, 0, -.007]];
  // hips and seat, bloused a little over the belt
  put('spine', C, fLoft(PEL, { seg: 18, sub: 2, n, mod: fGather(.11, .225, .016, 9) }));
  put('spine', D, fBand(PEL, .157, .207, .007, { seg: 18, n })); // the belt
  const bf = fSurf(PEL, n, .182, 0, 1, .008); put('spine', ME, fOn(fBox(.062, .054, .008, 0, 0, .004), bf.p, bf.n)); put('spine', D, fOn(fBox(.042, .034, .01, 0, 0, .005), bf.p, bf.n)); put('spine', ME, fOn(fBox(.006, .05, .012, .004, 0, .006), bf.p, bf.n));
  for (const x of [-.082, -.052, .052, .082]) { const q = fSurf(PEL, n, .182, x, 1, .007); put('spine', D, fOn(fBox(.013, .052, .007, 0, 0, .0035), q.p, q.n)); }
  for (const a of [.12, Math.PI - .12, -1.1, Math.PI + 1.1, -Math.PI / 2]) { const q = fRingAt(PEL, n, .182, a, .007); put('spine', D, fOn(fBox(.014, .052, .007, 0, 0, .0035), q.p, q.n)); }
  for (const s of [-1, 1]) { const q = fSurf(PEL, n, .078, s * .078, -1); put('spine', C, fTint(fOn(fBox(.108, .06, .004, 0, 0, .002), q.p, q.n), .55)); put('spine', C, fOn(fBox(.104, .056, .009, 0, 0, .0045), q.p, q.n)); // seat pockets: a flap and two studs
    for (const x of [-.036, .036]) put('spine', ME, fOn(fCyl(.005, .0055, .005, 6, x, -.012, .011, Math.PI / 2), q.p, q.n)); }
  const zp = [.215, .17, .1, .03, -.03].map(y => fSurf(PEL, n, y, 0, 1)); put('spine', D, fRibbon(zp.map(q => q.p), zp.map(q => q.n), .02, .002, .0005)); put('spine', ME, fRibbon(zp.map(q => q.p), zp.map(q => q.n), .007, .0035, .0005));
  // the chest, and a tall zipped collar
  put('chest', C, fLoft([...CH, ...fDome(CH[CH.length - 1], .012)], { seg: 18, sub: 2, n, mod: fGather(-.07, .06, .016, 9, 1) }));
  const COL = [[.286, .084, .078, 0, -.007], [.33, .079, .074, 0, -.008], [.362, .076, .071, 0, -.008]];
  put('chest', C, fLoft(COL, { seg: 16, n: 2.2 })); put('chest', C, fTint(fLoft([[.365, .07, .065, 0, -.008], [.3, .064, .059, 0, -.008]], { seg: 16, n: 2.2, inv: true }), .55)); put('chest', C, fLoft([[.362, .076, .071, 0, -.008], [.3655, .07, .065, 0, -.008]], { seg: 16, n: 2.2 }));
  const zc = [-.05, 0, .06, .12, .18, .24, .282].map(y => fSurf(CH, n, y, 0, 1)); for (const y of [.292, .33, .364]) zc.push(fRingAt(COL, 2.2, y, Math.PI / 2));
  put('chest', D, fRibbon(zc.map(q => q.p), zc.map(q => q.n), .02, .002, .0005)); put('chest', ME, fRibbon(zc.map(q => q.p), zc.map(q => q.n), .007, .0035, .0005));
  const zt = fRingAt(COL, 2.2, .343, Math.PI / 2, .004); put('chest', ME, fOn(fBox(.011, .024, .005, 0, 0, .0025), zt.p, zt.n));
  for (const s of [-1, 1]) figPocket(put, 'chest', fSurf(CH, n, .113, s * .058, 1), .086, .134, .027, .044);
  figHarness(put, CH, n, false);
  for (const s of [-1, 1]) { const L = s > 0 ? 'l' : 'r';
    // sleeves: dropped shoulders, a full forearm gathered into a buttoned cuff
    const UP = [[0, .072], [-.07, .073], [-.16, .068], [-.228, .063]], FO = [[0, .066], [-.06, .07, .071], [-.112, .068], [-.148, .06], [-.163, .048], [-.167, .0445], [-.202, .043]];
    put(L + 'Arm', C, fLoft([...fDome(UP[0], .058).reverse(), ...UP, ...fDome(UP[3], -.055)], { seg: 14, n: 2.15, mod: fGather(-.3, -.16, .03, 8, s) }));
    put(L + 'Arm', A, fBand(UP, -.098, -.131, .0035, { seg: 14, n: 2.15 })); put(L + 'Arm', A, fBand(UP, -.151, -.184, .0035, { seg: 14, n: 2.15 }));
    put(L + 'Fore', C, fLoft([...fDome(FO[0], .055).reverse(), ...FO, [-.205, .03]], { seg: 14, sub: 2, n: 2.15, mod: (a, y) => fGather(-.19, -.1, .07, 9, s)(a, y) * fGather(-.06, .06, .028, 7, 2)(a, y) }));
    const bt = fRingAt(FO, 2.15, -.185, s > 0 ? 0 : Math.PI, 0); put(L + 'Fore', ME, fStud(bt.p, bt.n, .0055, .004));
    // legs: baggy, straight, gathered into an elastic cuff over the boot
    const TH = [[.01, .086, .1], [-.06, .102, .113, -s * .005], [-.18, .097, .109, -s * .002], [-.3, .091, .101], [-.37, .089, .098]], SHN = [[0, .089, .098], [-.08, .092, .101], [-.2, .0915, .1], [-.25, .089, .096], [-.276, .081, .085], [-.286, .074, .078], [-.31, .072, .076]];
    put(L + 'Leg', C, fLoft([[.075, .0005, .0005], [.07, .03, .04], [.055, .056, .07], [.035, .074, .088], ...TH, ...fDome(TH[4], -.07)], { seg: 16, n: 2.5, mod: fGather(-.46, -.27, .028, 8, s * 2) }));
    put(L + 'Knee', C, fLoft([...fDome(SHN[0], .07).reverse(), ...SHN, [-.314, .05]], { seg: 16, sub: 2, n: 2.5, mod: (a, y) => fGather(-.31, -.2, .06, 10, s)(a, y) * fGather(-.07, .07, .025, 7, 1)(a, y) }));
    put(L + 'Knee', A, fBand(SHN, -.152, -.181, .0035, { seg: 16, n: 2.5 })); put(L + 'Knee', A, fBand(SHN, -.208, -.238, .0035, { seg: 16, n: 2.5 }));
    figWrapPocket(put, L + 'Leg', TH, 2.5, s > 0 ? -.3 : Math.PI - 1.38, s > 0 ? 1.38 : Math.PI + .3, -.036, .2, .056, .017); // the cargo pocket, wrapped round the outside of the thigh
    // the knee pad: two black plates split across the knee, corners clipped, four rivets
    const R = fAt(SHN, 0), cols = [-47, -41, -22, 0, 22, 41, 47], rows = [[.118, -.004, .5], [.112, .014, .5], [.088, .022, .98], [.03, .026, 1], [.02, .021, 1], [.01, .026, 1], [-.044, .022, .98], [-.074, .014, .52], [-.08, -.004, .52]];
    const pp = [], pi = [], PT = (th, y, g, sp) => { const a = Math.PI / 2 + th * sp * Math.PI / 180, e = 2 / 2.5, c = Math.cos(a), sn = Math.sin(a); return [(R[1] + g) * Math.sign(c) * Math.pow(Math.abs(c), e), y, (R[2] + g) * Math.sign(sn) * Math.pow(Math.abs(sn), e)]; };
    rows.forEach(([y, g, sp]) => cols.forEach((th, ci) => pp.push(...PT(th, y, ci === 0 || ci === 6 ? -.004 : g * (ci === 3 ? 1.25 : 1), sp))));
    for (let r = 0; r < rows.length - 1; r++) for (let c = 0; c < 6; c++) { const a = r * 7 + c, b = a + 1, d = a + 7, e = d + 1; pi.push(a, b, d, b, e, d); }
    const pad = new THREE.BufferGeometry(); pad.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pp), 3)); pad.setIndex(pi); const padF = fFlat(pad); padF.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(padF.attributes.position.count * 2).fill(.5), 2)); put(L + 'Knee', D, padF);
    for (const [th, y] of [[-27, .082], [27, .082], [-28, -.042], [28, -.042]]) { const p = PT(th, y, .023, 1), nn = FV(p[0] / R[1], 0, p[2] / R[2]).normalize(); put(L + 'Knee', FM.grey, fStud(FV(...p), nn, .006, .004)); }
    figBoots(put, s);
  }
  figCuffs(put, D);
  return K.done();
}

// ---- the Cordon uniform (Cordon turnaround): a fitted navy tunic piped in gold, slim trousers, the same boots
// plain: the same cut with the rank taken off it, for people who are not in anything: a jacket with a placket, a belt and two
// pocket flaps, trousers in their second colour
function figCordon(plain) {
  const K = figKit(), put0 = K.put, C = FM.cloth, A = FM.acc, n = 2.5, LG = plain ? FM.dark : C, VEST = plain === 'v', // 'v': shirt-sleeves rolled to the elbow under a waistcoat in the second colour
    put = (j, mi, g) => plain && mi === A ? g : put0(j, mi, g);
  const PEL = [[-.095, .045, .055], [-.06, .128, .094], [0, .152, .104, 0, -.003], [.08, .14, .096], [.15, .124, .088]];
  const SK = [[.03, .163, .107, 0, -.002], [.085, .15, .1, 0, -.002], [.15, .127, .089], [.21, .12, .084]]; // the tunic's skirt, flaring over the hips
  const CH = [[-.055, .119, .083], [0, .121, .085], [.08, .132, .094, 0, .005], [.16, .137, .101, 0, .009], [.212, .137, .095, 0, .004], [.246, .131, .086, 0, -.001], [.274, .102, .073, 0, -.005], [.296, .07, .065, 0, -.007]];
  put('spine', LG, fLoft(VEST ? PEL.map(k => k[0] < .1 && k[0] > -.09 ? [k[0], k[1] * 1.13, k[2] * 1.04, k[3] || 0, k[4] || 0] : k) : PEL, { seg: 16, sub: 2, n })); /* no skirt over them: the hips come out to meet the thighs */ if (!VEST) { put('spine', C, fLoft(SK, { seg: 18, sub: 2, n })); put('spine', C, fLoft([[.03, .163, .107, 0, -.002], [.026, .155, .1, 0, -.002], [.07, .14, .094, 0, -.002]], { seg: 18, n, inv: true })); }
  put('spine', A, fBand(SK, .03, .04, .0025, { seg: 18, n, steps: 1 })); // gold at the hem
  put('chest', VEST ? FM.dark : C, fLoft([...CH, ...fDome(CH[CH.length - 1], .012)], { seg: 18, sub: 2, n }));
  const COL = [[.288, .066, .064, 0, -.007], [.345, .061, .059, 0, -.008]];
  if (plain) { const fr = [-.05, 0, .06, .12, .18, .24, .28].map(y => fSurf(CH, n, y, 0, 1)), sk = [.21, .15, .09, .032].map(y => fSurf(SK, n, y, 0, 1));
    put('chest', VEST ? FM.dark : C, fTint(fRibbon(fr.map(e => e.p), fr.map(e => e.n), VEST ? .02 : .03, .004, .0005), .84)); if (!VEST) put('spine', C, fTint(fRibbon(sk.map(e => e.p), sk.map(e => e.n), .03, .004, .0005), .84));
    put('spine', FM.dark, fBand(SK, .172, .2, .004, { seg: 18, n, steps: 1 })); const bq = fSurf(SK, n, .186, 0, 1, .004); put('spine', FM.grey, fOn(fBox(.034, .026, .008, 0, 0, .004), bq.p, bq.n));
    if (!VEST) for (const s of [-1, 1]) { const c = Math.PI / 2 - s * .85; put('spine', C, fShell(SK, n, c - .3, c + .3, .08, .13, .005, { na: 3, ny: 1, tint: .84 })); } }
  put('chest', C, fLoft(COL, { seg: 16, n: 2.1 })); put('chest', C, fLoft([[.345, .061, .059, 0, -.008], [.348, .056, .054, 0, -.008], [.3, .054, .052, 0, -.008]], { seg: 16, n: 2.1, inv: true })); put('chest', C, fLoft([[.345, .061, .059, 0, -.008], [.348, .056, .054, 0, -.008]], { seg: 16, n: 2.1 }));
  put('chest', A, fBand(COL, .335, .3455, .002, { seg: 16, n: 2.1, steps: 1 }));
  // piping: down the front, the princess seams front and back, along each shoulder
  const pipe = (j, q, w = .0065) => put(j, A, fRibbon(q.map(e => e.p), q.map(e => e.n), w, .003, .0005));
  pipe('chest', [...[-.05, 0, .06, .12, .18, .24, .28].map(y => fSurf(CH, n, y, 0, 1)), ...[.292, .32, .346].map(y => fRingAt(COL, 2.1, y, Math.PI / 2))]); pipe('spine', [.21, .15, .09, .032].map(y => fSurf(SK, n, y, 0, 1)));
  for (const s of [-1, 1]) for (const f of [1, -1]) {
    pipe('chest', [[.246, .116], [.2, .11], [.14, .099], [.07, .09], [0, .087], [-.05, .089]].map(([y, x]) => fSurf(CH, n, y, s * x, f)));
    pipe('spine', [[.21, .087], [.15, .092], [.09, .102], [.032, .114]].map(([y, x]) => fSurf(SK, n, y, s * x, f))); }
  for (const s of [-1, 1]) { const L = s > 0 ? 'l' : 'r';
    put('chest', A, fRibbon([FV(s * .066, .3, -.006), FV(s * .1, .285, -.006), FV(s * .14, .268, -.006), FV(s * .165, .252, -.006)], [FV(s * .3, 1, 0), FV(s * .45, 1, 0), FV(s * .5, 1, 0), FV(s * .7, 1, 0)], .008, .004, .001));
    const UP = [[0, .051, .053], [-.1, .05, .052], [-.235, .044, .046]], FO = [[0, .045, .046], [-.1, .041, .043], [-.17, .038, .04], [-.21, .039, .041]];
    put(L + 'Arm', C, fLoft([...fDome(UP[0], plain ? .026 : .04).reverse(), ...UP, ...fDome(UP[2], -.045)], { seg: 12, n: 2.1 }));
    for (const z of [-.016, 0, .016]) put(L + 'Arm', A, fBox(.005, .034, .0065, s * .0515, -.016, z)); // three bars high on the sleeve
    put(L + 'Fore', VEST ? FM.skin : C, fLoft([...fDome(FO[0], .045).reverse(), ...(VEST ? FO.map(k => [k[0], k[1] * .9, k[2] * .9]) : FO), [-.213, .028]], { seg: 12, n: 2.1 })); if (VEST) put(L + 'Fore', C, fLoft([[.03, .049, .05], [-.012, .05, .051], [-.03, .046, .047]], { seg: 12, n: 2.1 })); // the roll at the elbow
    put(L + 'Fore', A, fBand(FO, -.164, -.17, .0022, { seg: 12, n: 2.1, steps: 1 })); put(L + 'Fore', A, fBand(FO, -.178, -.184, .0022, { seg: 12, n: 2.1, steps: 1 }));
    const TH = [[.01, .078, .09], [-.06, .08, .09], [-.2, .072, .078], [-.37, .063, .066]], SHN = [[0, .063, .067], [-.12, .061, .066], [-.25, .057, .062], [-.3, .056, .061]];
    put(L + 'Leg', LG, fLoft([[.07, .02, .03], [.055, .055, .07], [.035, .072, .084], ...TH, ...fDome(TH[3], -.055)], { seg: 14, n: 2.3 }));
    put(L + 'Knee', LG, fLoft([...fDome(SHN[0], .055).reverse(), ...SHN, [-.304, .04]], { seg: 14, n: 2.3 }));
    figBoots(put, s);
    put(L + 'Wrist', FM.skin, fLoft([[.02, .03, .026], [-.01, .031, .024]], { seg: 10, n: 2.2 }));
    // boarding kit, worn with the helmet: a shoulder plate
    if (!plain) put(L + 'ArmKit', FM.shell, fLoft([[.058, .02, .02], [.04, .058, .058], [-.03, .066, .066], [-.07, .064, .064]], { seg: 8, n: 2.2, flat: true, grow: .004, a0: s > 0 ? -1.75 : Math.PI - 1.75, a1: s > 0 ? 1.75 : Math.PI + 1.75 })); }
  if (!plain) figHarness(put, CH, n, true);
  return K.done();
}

// ---- helmets (Helmet turnaround), in the head joint's space: the collar ring is y 0, her eyes are at y .14
// convict: olive dome, an orange band, a bolted brow plate, a slit in a flat faceplate, an angular muzzle with a five-slot
// grille, slatted ear units, a rubber neck seal in three ribs. cordon: the same dome, a wide plate under a raked brow, a crest.
function figHelmet(style) {
  const K = figKit(), put = K.put, S = FM.shell, D = FM.dark, n = 2.1, H = Math.PI / 2;
  const DM = [[.012, .116, .15, 0, -.02], [.06, .132, .165, 0, -.016], [.12, .14, .175, 0, -.013], [.18, .137, .172, 0, -.013], [.235, .123, .156, 0, -.014], [.28, .1, .128, 0, -.016], [.31, .073, .094, 0, -.018], [.327, .043, .055, 0, -.018], [.333, .0005, .0005, 0, -.018]];
  put('helm', S, fLoft(DM, { seg: 24, sub: 3, n })); put('helm', D, fLoft([[.0125, .116, .15, 0, -.02], [.0115, .02, .02, 0, -.02]], { seg: 24, n }));
  put('helm', S, fBand(DM, .004, .05, .007, { seg: 24, n })); // the rim
  const F = (y, x, g = 0) => fSurf(DM, n, y, x, 1, g), B = (y, x, g = 0) => fSurf(DM, n, y, x, -1, g), bolt = (q, r = .0052) => put('helm', S, fTint(fStud(q.p, q.n, r, .004), .5));
  for (const a of [-.5, -1.1, -Math.PI + 1.1, -Math.PI + .5]) bolt(fRingAt(DM, n, .028, a, .008));
  if (style === 'cordon') {
    put('helm', FM.glass, fShell(DM, n, H - 1.05, H + 1.05, .1, .186, .006, { na: 10, ny: 2 })); // a wide clean plate
    put('helm', S, fShell(DM, n, H - 1.2, H + 1.2, .186, .214, .016, { na: 6, ny: 1, flat: true })); put('helm', S, fBox(.24, .012, .05, 0, .186, .152, .25)); // the raked brow
    put('helm', S, fPrism([FV(-.095, .096, .158), FV(.095, .096, .158), FV(.118, .096, .08), FV(-.118, .096, .08)], [FV(-.06, .008, .17), FV(.06, .008, .17), FV(.09, .008, .07), FV(-.09, .008, .07)])); // a clean chin guard
    const cr = [.215, .26, .3, .327].map(y => F(y, 0)).concat([.327, .3, .25, .18].map(y => B(y, 0))), nr = cr.map((q, i) => i === 3 || i === 4 ? FV(0, 1, 0) : q.n.clone().add(FV(0, .6, 0)).normalize());
    put('helm', S, fRibbon(cr.map(q => q.p), nr, .026, .022, -.004)); put('helm', FM.acc, fRibbon(cr.map(q => q.p), nr, .008, .005, .018)); // the low crest, piped in gold
    put('helm', FM.acc, fBand(DM, .05, .058, .009, { seg: 24, n, steps: 1 }));
    for (const s of [-1, 1]) put('helm', S, fShell(DM, n, s > 0 ? -.75 : Math.PI - .35, s > 0 ? .35 : Math.PI + .75, .07, .17, .012, { na: 3, ny: 1, flat: true })); // flat cheek plates
  } else if (style === 'work') { // the rigger's lid, for people who are paid to be out there: a wide window, a hard brow with a lamp on it, a filter can on each cheek
    put('helm', FM.glass, fShell(DM, n, H - 1.16, H + 1.16, .112, .198, .007, { na: 10, ny: 2 })); // the window, wrapped well round
    put('helm', S, fShell(DM, n, H - 1.3, H + 1.3, .198, .226, .021, { na: 8, ny: 1, flat: true })); // the brow over it
    put('helm', S, fShell(DM, n, H - 1.3, H + 1.3, .084, .112, .017, { na: 8, ny: 1, flat: true })); // the sill under it
    for (const s of [-1, 1]) put('helm', S, fShell(DM, n, H + s * 1.23 - .07, H + s * 1.23 + .07, .112, .198, .017, { na: 1, ny: 1, flat: true })); // the frame's sides
    for (const [y, a] of [[.212, H - 1.1], [.212, H + 1.1], [.098, H - 1.1], [.098, H + 1.1], [.212, H - .4], [.212, H + .4]]) bolt(fRingAt(DM, n, y, a, .022));
    put('helm', FM.acc, fBand(DM, .24, .262, .003, { seg: 24, n })); // a band you can see across a yard
    const lq = F(.262, 0), ln = FV(0, .22, 1).normalize(); // the lamp: a block on the brow, its lens the colour of the window
    put('helm', S, fOn(fBox(.074, .044, .05, 0, 0, .012), lq.p, ln)); put('helm', FM.glass, fOn(fBox(.054, .026, .006, 0, 0, .039), lq.p, ln)); put('helm', D, fOn(fBox(.082, .008, .058, 0, .026, .014), lq.p, ln));
    put('helm', S, fPrism([FV(-.098, .086, .166), FV(.098, .086, .166), FV(.122, .086, .075), FV(-.122, .086, .075)], [FV(-.066, .006, .186), FV(.066, .006, .186), FV(.09, .006, .06), FV(-.09, .006, .06)])); // the jaw guard
    for (let i = 0; i < 3; i++) put('helm', D, fBox(.05, .005, .004, 0, .03 + i * .017, .182 - i * .0045)); // three slots to breathe through
    for (const s of [-1, 1]) { const ax = FV(s * Math.sin(.55), 0, Math.cos(.55)); // filter cans, turned out from the jaw
      put('helm', S, fCyl(.031, .034, .046, 10, s * .088, .05, .146, H, 0, -s * .55)); put('helm', D, fCyl(.023, .023, .006, 10, s * .088 + ax.x * .025, .05, .146 + ax.z * .025, H, 0, -s * .55));
      put('helm', S, fCyl(.047, .05, .022, 12, s * .136, .13, -.024, 0, 0, H)); put('helm', D, fCyl(.03, .03, .006, 12, s * .149, .13, -.024, 0, 0, H)); } // ear cups
    put('helm', S, fShell(DM, n, -H - .7, -H + .7, .03, .13, .012, { na: 4, ny: 1, flat: true })); // the neck guard
  } else {
    put('helm', FM.acc, fBand(DM, .2, .232, .003, { seg: 24, n })); // the orange band
    put('helm', S, fShell(DM, n, H - .72, H + .72, .243, .314, .011, { na: 4, ny: 2, flat: true })); // the bolted brow plate
    put('helm', S, fShell(DM, n, -H - .55, -H + .55, .262, .312, .009, { na: 3, ny: 1, flat: true })); // and its twin at the back
    for (const [y, a] of [[.256, H - .5], [.256, H + .5], [.302, H - .42], [.302, H + .42], [.274, -H - .36], [.274, -H + .36]]) { const q = fRingAt(DM, n, y, a, .011); q.n.add(FV(0, .5, 0)).normalize(); bolt(q); }
    // the faceplate: a bolted plate wrapped round the front with the slit in it
    put('helm', S, fShell(DM, n, H - 1.02, H + 1.02, .098, .197, .016, { na: 6, ny: 2, flat: true }));
    put('helm', FM.glass, fShell(DM, n, H - .74, H + .74, .129, .158, .0175, { na: 6, ny: 1 }));
    put('helm', S, fShell(DM, n, H - .8, H + .8, .158, .168, .025, { na: 6, ny: 1, flat: true })); put('helm', S, fShell(DM, n, H - .8, H + .8, .119, .129, .025, { na: 6, ny: 1, flat: true }));
    for (const s of [-1, 1]) put('helm', S, fShell(DM, n, H + s * .77 - .04, H + s * .77 + .04, .119, .168, .025, { na: 1, ny: 1, flat: true }));
    for (const [y, a] of [[.186, H - .9], [.186, H + .9], [.11, H - .9], [.11, H + .9]]) bolt(fRingAt(DM, n, y, a, .017));
    // the muzzle: a wedge running forward and down to the chin, its cheeks raked back; a grille plate on its face
    const mt = .1, mb = .004, zt = .178, zb = .214;
    put('helm', S, fPrism([FV(-.078, mt, zt), FV(.078, mt, zt), FV(.122, mt, .075), FV(-.122, mt, .075)], [FV(-.05, mb, zb), FV(.05, mb, zb), FV(.088, mb, .06), FV(-.088, mb, .06)]));
    const gn = FV(0, zb - zt, mt - mb).normalize(), gp = FV(0, (mt + mb) / 2 - .004, (zt + zb) / 2 + .001);
    put('helm', S, fOn(fBox(.084, .058, .006, 0, 0, .003), gp, gn)); for (let i = 0; i < 5; i++) put('helm', D, fOn(fBox(.0075, .04, .003, -.026 + i * .013, 0, .0068), gp, gn));
    for (const [x, y] of [[-.035, .023], [.035, .023], [-.035, -.023], [.035, -.023]]) put('helm', S, fTint(fOn(fCyl(.0032, .0036, .004, 5, x, y, .008, H), gp, gn), .5));
    for (const s of [-1, 1]) { // ear units: a rounded block on each side, slatted
      put('helm', S, fPlace(fLoft([[0, .068, .072], [.03, .064, .068], [.037, .05, .054], [.0375, .0005, .0005]], { seg: 16, n: 3.4 }), s * .128, .122, -.03, 0, 0, s * -H));
      for (let i = 0; i < 4; i++) put('helm', D, fBox(.004, .008, .066, s * .1655, .097 + i * .017, -.03)); }
  }
  // the neck seal: three ribs of black rubber (neck space, under the helmet)
  for (const [y, r] of [[-.004, .1], [.021, .105], [.046, .099]]) put('seal', D, fPlace(new THREE.TorusGeometry(r, .0155, 8, 22), 0, y, -.014, H, 0, 0, 1, 1.12, 1));
  put('seal', FM.metal, fLoft([[.056, .104, .128, 0, -.016], [.066, .11, .138, 0, -.018]], { seg: 20, n }));
  return K.done();
}
const FIG_GEO = {};
// 'salvage' | 'cordon' | 'civ' | 'helm' (convict) | 'helmC' (Cordon) | 'helmW' (work crews); a trailing '~' asks for the lighter cut
function figGeo(kind) { if (FIG_GEO[kind]) return FIG_GEO[kind]; const lite = kind.endsWith('~'), k = lite ? kind.slice(0, -1) : kind; FQ = lite ? .6 : 1;
  let g; try { g = k === 'cordon' ? figCordon() : k === 'civ' ? figCordon('j') : k === 'civV' ? figCordon('v') : k === 'salvage' ? figSalvage() : figHelmet(k === 'helmC' ? 'cordon' : k === 'helmW' ? 'work' : 'convict'); } finally { FQ = 1; }
  return FIG_GEO[kind] = g; }
// ---------------------------------------------------------------- the figure in the world: joints, materials, hands, head, helmet
// Hangs the sheet-built outfit (09d) on the same skeleton every humanoid has, so the pose language, the fidgets, the
// ragdolls and everything else that reaches into a figure's joints keep working. Returns what humanoid() returns.
const FIG_KIND = { convict: 'salvage', cordon: 'cordon', work: 'work', civ: 'civ' };
// someone off the street: a skin, a head of hair and a face, when nobody wrote them one
const CIV_HAIR = ['crop', 'long', 'bun', 'short'], CIV_BROW = '#241812';
// (a named person gets the same face every time: the dice are thrown from their name)
function civLook(o) { let sd = 7; for (const ch of o.name || '') sd = (sd * 31 + ch.charCodeAt(0)) >>> 0; const rn = o.name ? () => (sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296 : Math.random;
  const sk = o.skin ?? SKIN[(rn() * SKIN.length) | 0], male = o.male ?? rn() < .5, hs = o.hairStyle ?? (male ? [0, 3, 0, 1][(rn() * 4) | 0] : [1, 2, 0, 1][(rn() * 4) | 0]);
  const hairStyle = typeof hs === 'number' ? CIV_HAIR[hs] || 'crop' : hs, cut = o.cut || (rn() < .4 ? 'v' : 'j'), hair = o.hair ?? HAIR[(rn() * HAIR.length) | 0];
  // what they have on over it: most people something, nobody everything. A knit cap only goes over short hair; nothing goes over a Hall coat.
  const kr = rn(), kc = CIV_KIT_COL[(rn() * CIV_KIT_COL.length) | 0], kit = o.kit ?? (COAT_TRIM[o.cls] || (o.scale || 1) < .75 ? (kr < .3 ? 'scarf' : '') : kr < .2 ? 'scarf' : kr < .36 ? 'apron' : kr < .52 ? 'satchel' : kr < .66 && (hairStyle === 'crop' || hairStyle === 'short') ? 'cap' : '');
  return { ...o, cut, hair, hairStyle, kit: COAT_TRIM[o.cls] && kit !== 'scarf' ? '' : kit, kitCol: o.kitCol ?? kc, look: { skin: '#' + new THREE.Color(sk).lerp(new THREE.Color(0xffffff), .12).getHexString(), iris: ['#22160e', '#5a3e28'], brow: CIV_BROW, ...(male ? { male: true } : {}) } }; }
// builds: the same suit cut for a different frame. Shoulders out, chest and hips through, limbs thicker. Tender is the slim one.
const FIG_BUILD = { slim: { sh: 1, cw: 1, cd: 1, hw: 1, arm: 1, leg: 1, lx: 1 }, mid: { sh: 1.07, cw: 1.07, cd: 1.05, hw: 1.04, arm: 1.08, leg: 1.05, lx: 1.03 },
  broad: { sh: 1.15, cw: 1.15, cd: 1.1, hw: 1.08, arm: 1.16, leg: 1.1, lx: 1.07 }, heavy: { sh: 1.27, cw: 1.27, cd: 1.2, hw: 1.17, arm: 1.3, leg: 1.2, lx: 1.15 } };
// what they carry: a pry bar, a bolt thrower, a maul. One piece each in the weapon metal, so the wind-up glow lights all of it.
const FIG_WEAPON = {};
const FIG_GRIP = new THREE.MeshStandardMaterial({ color: 0x1c1b1a, roughness: .9, metalness: 0 });
function figWeapon(k) { if (FIG_WEAPON[k]) return FIG_WEAPON[k]; const L = [], st = (...a) => L.push([fBox(...a), 0]), gr = (...a) => L.push([fBox(...a), 1]), tp = (...a) => L.push([fBox(...a), 2]);
  if (k === 'bar') { st(.026, .034, .76, 0, 0, .26); gr(.036, .044, .2, 0, 0, .0); st(.026, .034, .11, 0, -.03, .655, .75); st(.026, .012, .1, 0, .014, -.16, -.3); tp(.03, .038, .03, 0, 0, .13); }
  else if (k === 'gun') { st(.058, .09, .3, 0, -.012, .12); st(.032, .032, .22, 0, .014, .37); st(.046, .046, .05, 0, .014, .29); gr(.048, .08, .14, 0, -.04, -.09, .2); gr(.038, .1, .046, 0, -.1, .1, -.25); st(.018, .026, .2, 0, .046, .12); gr(.05, .07, .09, 0, -.085, .2); tp(.062, .094, .024, 0, -.012, .22); }
  else { st(.044, .044, .96, 0, 0, .3); gr(.054, .054, .24, 0, 0, .02); st(.06, .06, .06, 0, 0, -.2); st(.16, .16, .22, 0, 0, .78); st(.19, .19, .035, 0, 0, .655); st(.19, .19, .035, 0, 0, .905); tp(.166, .166, .05, 0, 0, .78); st(.07, .07, .05, 0, 0, .62); }
  return FIG_WEAPON[k] = figMerge(L); }
const FIG_ACC = {};
const FIG_GREY = new THREE.MeshStandardMaterial({ color: 0x5c5752, roughness: .7, metalness: .25, vertexColors: true });
// the rim light, for the figure: only where the surface curves (cloth, the dome), so the flat sides of pockets, buckles
// and plates don't light up as white hairlines
function figRim(m) { if (!TOON.on || !m || m.userData.rim) return m; m.userData.rim = true;
  m.onBeforeCompile = sh => { sh.uniforms.rimStr = RIM.str; sh.uniforms.rimCol = { value: RIM.color };
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float rimStr; uniform vec3 rimCol;')
      .replace('#include <opaque_fragment>', 'float rimF = pow( 1. - saturate( dot( normalize( normal ), normalize( vViewPosition ) ) ), 3. );\n\toutgoingLight += rimCol * smoothstep( .35, .6, rimF ) * rimStr * .8 * smoothstep( .002, .02, length( fwidth( normal ) ) ) * ( 1. - smoothstep( .12, .28, length( fwidth( normal ) ) ) );\n\t#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'rimfig2'; m.needsUpdate = true; return m; }
// the crew's own faces and hair, for the tug (helmets off) and for whoever comes down on a drop (helmets on, same suit)
const CREW_LOOKS = { SEALER: { hair: 0x6a5a4a, hs: 'short', look: { skin: '#e2b896', iris: ['#3a2a1a', '#7a5a3a'], brow: '#4a3a2a', male: true, age: 47, stubble: true } },
      NOOR: { hair: 0x161214, hs: 'braid', look: { skin: '#c99a78', iris: ['#2a1a10', '#6a4a2a'], brow: '#1a1210' } },
      MIRIAM: { hair: 0x9a968e, hs: 'bun', look: { skin: '#f0d6c4', iris: ['#2a3a4a', '#7a9ab0'], brow: '#8a8478', age: 74 } },
      RUSLAN: { hair: 0x241e1a, hs: 'buzz', look: { skin: '#d8ae8c', iris: ['#1e2a2a', '#5a7a6a'], brow: '#241e1a', male: true, stubble: true } } };
// a crew member in the same salvage issue Tender wears, sealed for the surface
function crewSuit(name) { const L = CREW_LOOKS[name]; return L ? { kind: 'convict', anime: true, hair: L.hair, hairStyle: L.hs, look: L.look, sealed: true } : {}; }
// hands for the sheet-built figure: the same joints humanHands (09) gives, so every grip and fidget still drives them, but
// shaped: a palm that tapers to the wrist, fingers of their own lengths that round off at the tip, a guard over the knuckles
const FIG_HAND = {};
function figHands(lWrist, rWrist, mat, FULL, gloved) {
  const fing = { l: [], r: [] }, thumb = {}, geo = (k, f) => FIG_HAND[k] || (FIG_HAND[k] = f());
  const seg = (w, L, d, tip, n = 2.3) => geo([w, L, d, tip, n].join(':'), () => fLoft([[.003, w * .3, d * .3], [0, w * .5, d * .5], [-L * .2, w * .53, d * .53], [-L * .8, w * .48, d * .48], [-L, w * (tip ? .41 : .46), d * (tip ? .38 : .46)], [-L - (tip ? w * .3 : .003), w * .2, d * .18]], { seg: FULL ? 6 : 8, n }));
  const palm = geo('palm' + gloved, () => { const L = [[fLoft([[.014, .025, .018], [0, .03, .021], [-.03, .037, .0215], [-.062, .041, .02], [-.086, .04, .017], [-.094, .036, .013], [-.098, .02, .006]], { seg: 10, n: 2.7 }), 0]];
    if (gloved) { L.push([fBox(.066, .03, .009, 0, -.068, .0185, -.06), 0]); L.push([fBox(.05, .012, .006, 0, -.04, .0215), 0]); // the knuckle guard and the strap across the back
      L.push([fLoft([[.014, .03, .0225], [.004, .0335, .025], [-.008, .031, .023]], { seg: 10, n: 2.7 }), 0]); } // the cuff's rolled edge
    return figMerge(L); });
  for (const [wrist, side, key] of [[lWrist, 1, 'l'], [rWrist, -1, 'r']]) {
    wrist.add(new THREE.Mesh(palm, mat));
    // little, ring, middle, index: [across the hand, how long against the middle, how thick, where the knuckle sits]
    const cols = FULL ? [[.0275, .8, .9, -.083], [.0092, .96, 1, -.089], [-.0092, 1.05, 1.02, -.091], [-.0275, .95, 1, -.087]] : [[0, 1, 1, -.088]];
    for (const [x, ls, ws, ky] of cols) { let par = wrist; const chain = [], Ls = (FULL ? [.03, .024, .02] : [.042, .034]).map(v => v * ls);
      Ls.forEach((L, i) => { const j = new THREE.Group(); j.position.set(i ? 0 : x * side, i ? -Ls[i - 1] : ky, i ? 0 : .002); par.add(j);
        j.add(new THREE.Mesh(FULL ? seg(.0168 * ws * (1 - i * .06), L, .018 * ws * (1 - i * .07), i === 2) : seg(.074 - i * .006, L, .034 - i * .005, i === 1, 3), mat)); chain.push(j); par = j; });
      fing[key].push(chain); }
    // the thumb sits on the body's side of the hand (arms down, the backs of the hands face forward) and folds across the palm
    const tb = new THREE.Group(); tb.position.set(-side * .034, -.03, .003); tb.rotation.set(.3, -side * .5, -side * .52); wrist.add(tb);
    const t2 = new THREE.Group(); t2.position.y = -.031; tb.add(t2); if (FULL) { tb.add(new THREE.Mesh(seg(.023, .031, .022, false), mat)); t2.add(new THREE.Mesh(seg(.0205, .027, .019, true), mat)); } else tb.add(new THREE.Mesh(seg(.023, .056, .021, true), mat)); thumb[key] = [tb, t2]; }
  return { fing, thumb };
}
// class you can see, on the plain cut: the Berthed in a long coat with gold at the hem and collar, the Rowed with silver on a neat jacket
const FIG_COAT = {}, COAT_TRIM = { berthed: new THREE.MeshStandardMaterial({ color: 0xc9a24f, roughness: .35, metalness: .8 }), rowed: new THREE.MeshStandardMaterial({ color: 0x9aa0a6, roughness: .35, metalness: .8 }) };
function figCoat(cls) { if (FIG_COAT[cls]) return FIG_COAT[cls]; const n = 2.5, L = [], C = [], COL = [[.288, .066, .064, 0, -.007], [.345, .061, .059, 0, -.008]];
  if (cls === 'berthed') { const CT = [[.2, .123, .087], [.1, .152, .104, 0, -.002], [-.1, .168, .118, 0, -.004], [-.32, .182, .132, 0, -.006], [-.52, .194, .144, 0, -.008]];
    L.push([fLoft(CT, { seg: 18, sub: 2, n }), 0], [fLoft([[-.52, .194, .144, 0, -.008], [-.515, .184, .135, 0, -.008], [-.3, .17, .122, 0, -.006]], { seg: 18, n, inv: true }), 0], [fBand(CT, -.52, -.49, .003, { seg: 18, n, steps: 1 }), 1]);
    const fr = [.2, .05, -.15, -.35, -.52].map(y => fSurf(CT, n, y, 0, 1)); L.push([fTint(fRibbon(fr.map(e => e.p), fr.map(e => e.n), .034, .004, .0005), .84), 0]); }
  else L.push([fBand([[.03, .163, .107, 0, -.002], [.085, .15, .1, 0, -.002]], .03, .042, .003, { seg: 18, n, steps: 1 }), 1]);
  C.push([fBand(COL, .33, .3465, .0025, { seg: 16, n: 2.1, steps: 1 }), 1]);
  return FIG_COAT[cls] = { spine: figMerge(L), chest: figMerge(C) }; }
// small things civilians wear over the two cuts, so a crowd isn't one outfit: a scarf, a work apron, a satchel on a strap, a knit cap.
// Each is one or two merged pieces hung on a joint, in a colour of its own (material 0) with dark webbing or leather (material 1).
const CIV_KIT_COL = [0x8a3b2e, 0x2f5a5a, 0xb08a3a, 0x5a6a3a, 0x6a4a6a, 0xb8b0a0, 0x3a4a6a, 0x7a5a3a], FIG_KITG = {}, FIG_KITM = {};
const FIG_KITDARK = new THREE.MeshStandardMaterial({ color: 0x2a2420, roughness: .8, metalness: .05, vertexColors: true });
function figCivKit(kit) { if (FIG_KITG[kit]) return FIG_KITG[kit]; const out = {}, N = 2.1, COL = [[.288, .066, .064, 0, -.007], [.345, .061, .059, 0, -.008]];
  if (kit === 'scarf') { // wound twice round the neck, one end down the front
    out.chest = figMerge([[fBand(COL, .28, .318, .017, { seg: 14, n: N, steps: 1 }), 0], [fTint(fBand(COL, .312, .352, .013, { seg: 14, n: N, steps: 1 }), .86), 0],
      [fBox(.062, .2, .016, .034, .19, .104, .1, 0, -.06), 0]]); }
  else if (kit === 'apron') { // a bib, a skirt to the knee, a strap round the neck and a tie at the waist
    out.spine = figMerge([[fBox(.25, .4, .01, 0, -.17, .112, -.03), 0], [fBox(.2, .012, .02, 0, .03, .107), 1], [fBox(.1, .08, .014, .05, -.1, .118, -.03), 0], [fTint(fBox(.1, .008, .016, .05, -.062, .119, -.03), .7), 0]]);
    out.chest = figMerge([[fBox(.17, .26, .01, 0, .1, .108, .06), 0], [fBox(.012, .13, .01, .07, .27, .07, .5, 0, .16), 1], [fBox(.012, .13, .01, -.07, .27, .07, .5, 0, -.16), 1]]); }
  else if (kit === 'satchel') { // the strap from the left shoulder to the right hip, the bag riding on the hip
    out.chest = figMerge([[fBox(.03, .34, .008, -.005, .1, .112, .05, 0, .56), 1], [fBox(.03, .34, .008, -.005, .1, -.1, -.03, 0, -.56), 1], [fBox(.03, .008, .2, .092, .262, .0), 1]]);
    out.spine = figMerge([[fBox(.06, .15, .19, -.2, -.03, .0, 0, 0, .06), 0], [fTint(fBox(.064, .07, .194, -.2, .012, 0, 0, 0, .06), .82), 0], [fBox(.008, .02, .03, -.233, -.02, 0), 1], [fBox(.03, .12, .008, -.165, .08, .06, 0, 0, .3), 1], [fBox(.03, .12, .008, -.165, .08, -.06, 0, 0, .3), 1]]); }
  else if (kit === 'cap') { // knitted, pulled down to the ears, the edge rolled
    const dome = fFlat(new THREE.SphereGeometry(.13, 14, 8, 0, Math.PI * 2, 0, 1.5)); fPlace(dome, 0, .132, -.008, -.3, 0, 0, 1.03, 1, 1.05);
    const roll = fFlat(new THREE.TorusGeometry(.128, .014, 5, 16)); fPlace(roll, 0, .142, -.012, Math.PI / 2 - .3, 0, 0, 1.03, 1.05, 1);
    out.head = figMerge([[dome, 0], [fTint(roll, .84), 0]]); }
  return FIG_KITG[kit] = out; }
function figHumanoid(o, kind) {
  if (kind === 'civ' && !o.look) o = civLook(o);
  // AN: someone with a face of their own (Tender, the crews). Everyone else is sealed in, never seen bare, and cut lighter when they have no name.
  const style = FIG_KIND[kind], CIV = style === 'civ', AN = !!(o.anime || o.player || CIV), lite = !o.player && !o.name && (CIV || !AN) ? '~' : '', KID = (o.scale || 1) < .75, G = figGeo((CIV ? (o.cut === 'v' && !COAT_TRIM[o.cls] ? 'civV' : 'civ') : style === 'cordon' ? 'cordon' : 'salvage') + lite), HG = figGeo((style === 'cordon' ? 'helmC' : style === 'work' ? 'helmW' : 'helm') + lite), CT = suitTex('cloth'), SC = (o.scale || 1) * FIG.scale;
  const B = FIG_BUILD[o.build || (KID ? 'slim' : CIV ? (o.look.male ? ['mid', 'broad', 'broad'] : ['slim', 'slim', 'mid'])[(Math.random() * 3) | 0] : AN ? (o.look && o.look.male ? 'broad' : 'slim') : (o.scale || 1) >= 1.2 ? 'heavy' : o.name ? 'mid' : Math.random() < .4 ? 'mid' : 'broad')];
  const suit = new THREE.MeshStandardMaterial({ color: o.suit, map: CT.map, roughnessMap: CT.rough, bumpMap: CT.bump, bumpScale: .5, roughness: .95, metalness: 0, vertexColors: true, envMap: ENV.rt.texture, envMapIntensity: .1 });
  const trim = new THREE.MeshStandardMaterial({ color: o.trim, roughness: .8, metalness: .1, vertexColors: true, envMap: ENV.rt.texture, envMapIntensity: .3 });
  const glove = new THREE.MeshStandardMaterial({ color: o.trim, roughness: .8, metalness: .1 });
  const shell = new THREE.MeshStandardMaterial({ color: new THREE.Color(o.suit).multiplyScalar(style === 'cordon' ? 1 : 1.12), roughness: .55, metalness: .3, vertexColors: true, envMap: ENV.rt.texture, envMapIntensity: .5 });
  // the visor is dark glass with her lamp behind it
  const visor = new THREE.MeshStandardMaterial({ color: 0x0c0e10, emissive: o.visor, emissiveIntensity: o.commander || o.glow ? .4 : style === 'work' ? .15 : .22, roughness: .08, metalness: .9, envMap: ENV.rt.texture, envMapIntensity: 1.4 });
  const accC = o.stripe || { cordon: 0xd9a441, work: 0xd8b020, civ: o.trim }[style] || 0xe07a2a, acc = FIG_ACC[accC] || (FIG_ACC[accC] = new THREE.MeshStandardMaterial({ color: accC, emissive: accC, emissiveIntensity: .2, roughness: .75, metalness: 0 })); // tape that holds its colour in the dark without blooming
  const skinCss = o.look && o.look.skin || (o.look ? '#f1cfb6' : TENDER_LOOK.skin), skinM = new THREE.MeshStandardMaterial({ color: new THREE.Color(skinCss).multiplyScalar(.635), roughness: .78, metalness: 0, emissive: skinCss, emissiveIntensity: .4 });
  const mats = [suit, trim, acc, SUIT_METAL, FIG_GREY, skinM, visor, shell];
  const grp = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const root = new THREE.Group(), tilt = grp(root), hips = grp(tilt, 0, FIG.hip), spine = grp(hips), chestJ = grp(spine, 0, FIG.chestY), neck = grp(chestJ, 0, FIG.neckY), headJ = grp(neck, 0, FIG.headY);
  const J = { spine, chest: chestJ, pack: chestJ, helm: headJ, seal: neck }, clav = [], ankles = [], toes = [], P = {};
  for (const [L, s] of [['l', 1], ['r', -1]]) {
    const cl = grp(chestJ, s * FIG.clavX * B.sh, FIG.shY), arm = grp(cl, s * (FIG.shX - FIG.clavX) * B.sh), fore = grp(arm, 0, -FIG.upper), wr = grp(fore, 0, -FIG.fore);
    const leg = grp(hips, s * FIG.legX * B.lx), kn = grp(leg, 0, -FIG.thigh), an = grp(kn, 0, -FIG.shin), toe = grp(an, 0, FIG.toeY, FIG.toeZ);
    clav.push(cl); ankles.push(an); toes.push(toe); Object.assign(P, { [L + 'Arm']: arm, [L + 'Fore']: fore, [L + 'Wrist']: wr, [L + 'Leg']: leg, [L + 'Knee']: kn });
    Object.assign(J, { [L + 'Arm']: arm, [L + 'ArmKit']: arm, [L + 'Fore']: fore, [L + 'Wrist']: wr, [L + 'Leg']: leg, [L + 'Knee']: kn, [L + 'Ankle']: an, [L + 'Toe']: toe });
  }
  const kit = [], M = {}; // kit: what's only worn with the helmet
  const hang = (set, k, sc) => { const m = new THREE.Mesh(set[k], mats); m.castShadow = true; if (sc) m.scale.setScalar(sc); J[k].add(m); M[k] = m; return m; };
  for (const k in G) { const m = hang(G, k); if (k.endsWith('Kit')) kit.push(m);
    if (B !== FIG_BUILD.slim) { if (k === 'chest' || k === 'pack') m.scale.set(B.cw, 1, B.cd); else if (k === 'spine') m.scale.set(B.hw, 1, B.cd); else if (/Arm|Fore|Wrist/.test(k)) m.scale.set(B.arm, 1, B.arm); else m.scale.set(B.leg, 1, B.leg); } }
  let headHold = null;
  if (CIV && COAT_TRIM[o.cls]) { const CG = figCoat(o.cls), cm = [suit, COAT_TRIM[o.cls]]; for (const [k, j] of [['spine', spine], ['chest', chestJ]]) { const m = new THREE.Mesh(CG[k], cm); m.castShadow = true; m.scale.set(k === 'spine' ? B.hw : B.cw, 1, B.cd); j.add(m); } }
  const helm = hang(HG, 'helm', FIG.helm), seal = hang(HG, 'seal', FIG.helm); helm.position.z = FIG.headZ * .5;
  const pack = M.pack;
  // hands: gloved in the salvage issue, bare in the uniform (gloved again when the helmet goes on)
  const hl = grp(P.lWrist), hr = grp(P.rWrist), hs = .9 * (1 + (B.arm - 1) * .6); hl.scale.setScalar(hs); hr.scale.setScalar(hs);
  const FULL = !!(o.player || o.name || o.commander), bareHands = style === 'cordon' || CIV, { fing, thumb } = figHands(hl, hr, bareHands ? skinM : glove, FULL, !bareHands), handMeshes = [];
  for (const h of [hl, hr]) h.traverse(m => { if (m.isMesh) { m.castShadow = true; handMeshes.push(m); } });
  const hand = grp(hr, 0, -.02);
  // faces: one behind the visor (kept so the talk and blink machinery has something to drive), one of her own
  const skinC = o.skin ?? (o.player ? 0xe2a877 : SKIN[(Math.random() * SKIN.length) | 0]);
  const faceT = FACE_TEX.clone(); faceT.repeat.set(.25, .5); faceT.offset.set(0, .5); faceT.wrapS = faceT.wrapT = THREE.ClampToEdgeWrapping;
  const faceM = new THREE.MeshStandardMaterial({ map: faceT, color: skinC, roughness: .65 });
  const nm = o.name || (o.player ? 'TENDER' : ''), visorFace = { h: null, tex: faceT, name: nm, nextBlink: Math.random() * 4, fr: 0 }; FACES.push(visorFace);
  const animeParts = [], TND = AN && (o.hairStyle || 'tender') === 'tender' && !o.look ? tenderHead() : null;
  let skinT, af = null;
  if (!AN) { /* nobody under there you will ever see */ }
  else if (TND) { TND.head.scale.setScalar(FIG.head); TND.head.position.set(0, FIG.headUp - FIG.headY, FIG.headZ); headJ.add(TND.head); TND.neck.scale.setScalar(FIG.head); TND.neck.position.set(0, .022, FIG.headZ); neck.add(TND.neck); animeParts.push(TND.head, TND.neck); skinT = TND.tex; }
  else { skinT = animeFaceTex(o.look).clone(); const hold = headHold = grp(headJ, 0, .026, FIG.headZ * .5); hold.scale.setScalar(KID ? 1.16 : CIV ? .93 : .87); crewHead(lite ? { ...o, lite: true } : o, hold, animeParts, skinT); // a child's head is big for the body under it
    const nk = new THREE.Mesh(new THREE.CylinderGeometry(.04, .044, .11, 14, 1, true), skinM); nk.position.set(0, .03, -.01); neck.add(nk); animeParts.push(nk); }
  if (AN) { skinT.repeat.set(.25, .5); skinT.offset.set(0, .5); skinT.wrapS = skinT.wrapT = THREE.ClampToEdgeWrapping;
    af = { h: null, tex: skinT, name: nm, nextBlink: Math.random() * 4, fr: 0 }; FACES.push(af); }
  const wm = new THREE.MeshStandardMaterial({ color: 0x70767e, roughness: .5, metalness: .2, emissive: 0xff3a10, emissiveIntensity: 0, envMap: ENV.rt.texture, envMapIntensity: .5 });
  if (o.weapon) { const w = new THREE.Mesh(figWeapon(o.weapon), [wm, FIG_GRIP, acc]); w.castShadow = true; if (o.weapon === 'bar') w.rotation.x = .3; hand.add(w);
    if (o.weapon === 'gun') { const tip = new THREE.Mesh(boxGeo(.04, .04, .03, 1), M.stripRed); tip.position.set(0, .012, .46); w.add(tip); } }
  if (o.commander || o.glow) { // a ring of light at her feet, so she reads in a dark hold at phone size
    const ring = new THREE.Mesh(new THREE.RingGeometry(.48, .54, 40), new THREE.MeshBasicMaterial({ color: 0xffc46a, transparent: true, opacity: .45, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = .02; ring.scale.setScalar(1 / FIG.scale); root.add(ring); }
  const warn = new THREE.Mesh(new THREE.RingGeometry(.74, 1, 40), new THREE.MeshBasicMaterial({ color: 0xff3a14, transparent: true, opacity: 0, depthWrite: false }));
  warn.rotation.x = -Math.PI / 2; warn.position.y = .03; warn.visible = false; warn.scale.setScalar(1 / FIG.scale); root.add(warn);
  const sh = new THREE.Mesh(new THREE.CircleGeometry(.42, 16), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .35, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = .015; sh.scale.setScalar(1 / FIG.scale); root.add(sh);
  if (CIV && o.kit) { const KG = figCivKit(o.kit), km = [FIG_KITM[o.kitCol] || (FIG_KITM[o.kitCol] = new THREE.MeshStandardMaterial({ color: o.kitCol, roughness: .92, metalness: 0, vertexColors: true })), FIG_KITDARK];
    for (const [k, j, sx] of [['spine', spine, B.hw], ['chest', chestJ, B.cw], ['head', headHold, 1]]) if (KG[k] && j) { const m = new THREE.Mesh(KG[k], km); m.userData.small = true; if (k !== 'head') m.scale.set(sx, 1, B.cd); j.add(m); } }
  root.scale.setScalar(SC); scene.add(root); caster(root);
  if (lite) { for (const m of handMeshes) m.castShadow = false; for (const c of animeParts) c.traverse(m => { if (m.isMesh && (m.geometry.type === 'ConeGeometry' || m.userData.small)) m.castShadow = false; }); } // a crowd's fingers and loose locks don't need shadows of their own
  sh.material.opacity = renderer.shadowMap.enabled ? .22 : .35;
  const reg = { suitMat: suit, trimMat: trim, isPlayer: !!o.player, base: { suit: suit.color.clone(), sr: suit.roughness, tr: trim.roughness, se: suit.envMapIntensity, te: trim.envMapIntensity }, shadow: sh }; HUMS.push(reg);
  const parts = { ...P, spine, head: headJ, neck, chest: chestJ, lClav: clav[0], rClav: clav[1], lAnkle: ankles[0], rAnkle: ankles[1], lToe: toes[0], rToe: toes[1], hips }, cur = ZERO();
  const H_ = {
    bare: false, anime: AN, fig: style, cls: o.cls, faceMat: faceM, hairMat: null,
    reg, visGeo: () => new THREE.SphereGeometry(.155, 24, 10, -1.0, 2.0, 1.22, .42).rotateY(Math.PI / 2), root, tilt, hips, shadow: sh, visorMat: visor, weaponMat: wm, warn, cur, parts, hand, suitMat: suit, trimMat: trim, scale: SC,
    pose(tgt, k, dt) { blendPose(cur, tgt, k, dt); for (const key in parts) parts[key].rotation.set(cur[key][0], cur[key][1], cur[key][2], 'XYZ'); hips.position.y = FIG.hip - cur.crouch;
      if (POSTURE[o.cls]) { const [c, hd] = POSTURE[o.cls]; parts.chest.rotation.x += c; parts.head.rotation.x += hd; }
      for (const [key, sd] of [['l', 1], ['r', -1]]) { const gq = cur[key + 'Grip'], ch = fing[key];
        ch.forEach((chain, fi) => chain.forEach((j, i) => { j.rotation.x = gq[0] * [1.35, 1.6, 1.2][i]; if (!i && ch.length > 1) j.rotation.z = sd * (fi - 1.5) * .12 * gq[1]; }));
        const [t1, t2] = thumb[key]; t1.rotation.x = .3 + gq[2] * .7; t2.rotation.x = gq[2] * .9; } },
    // the helmet and its seal go on together; the pack with them (Tender keeps hers on in the salvage issue, as the sheet draws her)
    setHelm(on) { if (H_.rdMesh && !(H_.rd && H_.rd.on)) { scene.remove(H_.rdMesh); H_.rdMesh = null; } helm.visible = seal.visible = on; if (pack) pack.visible = !o.noPack && (on || !!(o.player && style === 'salvage')); for (const m of kit) m.visible = on; for (const c of animeParts) c.visible = !on;
      if (bareHands) for (const m of handMeshes) m.material = on ? glove : skinM; H_.face = on ? visorFace : af; H_.helmet = on; },
  };
  // knocked down, the body on the floor is still the same person: the suit itself hung on the ragdoll's points (10), not a stand-in
  H_.figRd = () => { const g = new THREE.Group(), unit = () => { const u = new THREE.Group(); u.scale.setScalar(SC); g.add(u); return u; };
    const own = (j, to, y = 0) => { for (const c of j.children) if (c.isMesh) { const m = c.clone(); m.position.y += y; to.add(m); } };
    const deep = (j, to) => { const c = j.clone(true); c.rotation.set(0, 0, 0); for (const k of c.children) if (!k.isMesh && k.children.some(q => q.isMesh && q.geometry === G.lToe || q.geometry === G.rToe)) k.rotation.set(0, 0, 0); to.add(c); return c; };
    const U = { torso: unit(), head: unit() }; own(spine, U.torso); own(chestJ, U.torso, FIG.chestY); { const nk = deep(neck, U.head); nk.position.set(0, 0, 0); for (const k of nk.children) if (!k.isMesh) k.rotation.set(0, 0, 0); }
    for (const L of ['l', 'r']) { U[L + 'Arm'] = unit(); own(P[L + 'Arm'], U[L + 'Arm']); U[L + 'Fore'] = unit(); own(P[L + 'Fore'], U[L + 'Fore']); deep(P[L + 'Wrist'], U[L + 'Fore']);
      U[L + 'Leg'] = unit(); own(P[L + 'Leg'], U[L + 'Leg']); U[L + 'Knee'] = unit(); own(P[L + 'Knee'], U[L + 'Knee']); deep(L === 'l' ? ankles[0] : ankles[1], U[L + 'Knee']); }
    const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), F = new THREE.Vector3(), TY = new THREE.Vector3(), mt = new THREE.Matrix4();
    const aim = (u, at, fwd) => { X.crossVectors(Y, fwd); if (X.lengthSq() < 1e-5) X.set(1, 0, 0); X.normalize(); Z.crossVectors(X, Y); u.quaternion.setFromRotationMatrix(mt.makeBasis(X, Y, Z)); u.position.copy(at); };
    g.fig = R => { wm.emissiveIntensity = 0; TY.subVectors(R.chest.p, R.pel.p).normalize(); X.subVectors(R.lSh.p, R.rSh.p); F.crossVectors(X, TY).normalize();
      Y.copy(TY); aim(U.torso, R.pel.p, F); F.copy(Z); // the limbs take their twist from the way the chest faces
      Y.subVectors(R.head.p, R.chest.p).normalize().lerp(TY, .35).normalize(); aim(U.head, R.pel.p, F); U.head.position.addScaledVector(TY, (FIG.chestY + FIG.neckY) * SC);
      for (const [k, a, b] of [['lArm', 'lSh', 'lEl'], ['lFore', 'lEl', 'lHa'], ['rArm', 'rSh', 'rEl'], ['rFore', 'rEl', 'rHa'], ['lLeg', 'lHip', 'lKn'], ['lKnee', 'lKn', 'lFt'], ['rLeg', 'rHip', 'rKn'], ['rKnee', 'rKn', 'rFt']]) { Y.subVectors(R[a].p, R[b].p).normalize(); aim(U[k], R[a].p, F); } };
    return g; };
  visorFace.h = H_; if (af) af.h = H_; H_.setHelm(!AN || !!o.sealed); if (AN && !CIV) H_.setHelmet = H_.setHelm; // only someone with a face can take the helmet off
  for (const m of [suit, trim, shell, glove]) figRim(m);
  return H_;
}
// ---------------------------------------------------------------- ragdolls (ported from Greybox)
// Point masses at the main joints, held together at bone length and braced across the chest and hips, tumbling under
// whatever gravity the scene has (so bodies float in the engine trick and drift in the spoke lift). Same integrator as
// Greybox: Verlet steps at 1/120 s, six constraint passes with collisions on alternate passes, friction on the floor.
const RD_BONES = [['pel', 'chest'], ['chest', 'head'], ['chest', 'lSh'], ['chest', 'rSh'], ['lSh', 'lEl'], ['lEl', 'lHa'], ['rSh', 'rEl'], ['rEl', 'rHa'], ['pel', 'lHip'], ['pel', 'rHip'], ['lHip', 'lKn'], ['lKn', 'lFt'], ['rHip', 'rKn'], ['rKn', 'rFt']];
const RD_BRACES = [['lSh', 'rSh'], ['lHip', 'rHip'], ['lSh', 'lHip'], ['rSh', 'rHip'], ['lSh', 'rHip'], ['rSh', 'lHip'], ['head', 'lSh'], ['head', 'rSh'], ['chest', 'lHip'], ['chest', 'rHip']];
const RD_SEGS = [['pel', 'chest', .2], ['lSh', 'lEl', .075], ['lEl', 'lHa', .065], ['rSh', 'rEl', .075], ['rEl', 'rHa', .065], ['lHip', 'lKn', .095], ['lKn', 'lFt', .08], ['rHip', 'rKn', .095], ['rKn', 'rFt', .08], ['lSh', 'rSh', .1]];
const ragdolls = [], _rv = new THREE.Vector3(), _rq = new THREE.Quaternion(), RD_UP = new THREE.Vector3(0, 1, 0);
function rdStart(h, vx, vy, vz, spin = 2) {
  if (h.rd && h.rd.on) return;
  h.root.updateMatrixWorld(true);
  const P = h.parts, wp = (o, x = 0, y = 0, z = 0) => o.localToWorld(new THREE.Vector3(x, y, z));
  const pts = { pel: wp(h.hips), chest: wp(P.spine, 0, .55, 0), head: wp(P.head, 0, .12, 0), lSh: wp(P.lArm), rSh: wp(P.rArm), lEl: wp(P.lFore), rEl: wp(P.rFore),
    lHa: wp(P.lFore, 0, -.33, 0), rHa: wp(P.rFore, 0, -.33, 0), lHip: wp(P.lLeg), rHip: wp(P.rLeg), lKn: wp(P.lKnee), rKn: wp(P.rKnee), lFt: wp(P.lKnee, 0, -.45, 0), rFt: wp(P.rKnee, 0, -.45, 0) };
  const H = 1 / 120, R = {}, l = Math.hypot(vx, vz) || 1, upper = ['head', 'chest', 'lSh', 'rSh', 'lEl', 'rEl', 'lHa', 'rHa'];
  for (const [n, p] of Object.entries(pts)) { const ex = upper.includes(n) ? vx / l * spin : 0, ez = upper.includes(n) ? vz / l * spin : 0;
    R[n] = { p, o: p.clone().sub(_rv.set(vx + ex, vy, vz + ez).multiplyScalar(H)), r: (n === 'head' ? .15 : n === 'pel' || n === 'chest' ? .17 : .07) * h.scale }; }
  const cons = [...RD_BONES.map(c => [c[0], c[1], 1]), ...RD_BRACES.map(c => [c[0], c[1], .5])].map(([a, b, k]) => ({ a: R[a], b: R[b], k, L: R[a].p.distanceTo(R[b].p) }));
  if (!h.rdMesh && h.figRd) { const g = h.figRd(); scene.add(g); h.rdMesh = caster(g); }
  if (!h.rdMesh) { // the body as capsules, in its own suit
    const g = new THREE.Group(); g.segs = [];
    for (const [a, b, r] of RD_SEGS) { const L = R[a].p.distanceTo(R[b].p); const m = new THREE.Mesh(new THREE.CapsuleGeometry(r * h.scale, Math.max(.01, L - r * h.scale), 4, 8), h.suitMat); g.add(m); g.segs.push({ m, a, b }); }
    g.helm = new THREE.Mesh(new THREE.SphereGeometry((h.bare ? .125 : .17) * h.scale, 14, 10), h.bare ? h.hairMat : h.trimMat); g.add(g.helm);
    g.vis = h.bare ? new THREE.Mesh(faceUV(new THREE.SphereGeometry(.118 * h.scale, 16, 12), .24 * h.scale, true), h.faceMat) : new THREE.Mesh(h.visGeo().scale(h.scale, h.scale, h.scale), h.visorMat); g.add(g.vis);
    scene.add(g); h.rdMesh = caster(g);
  }
  h.rd = { R, list: Object.values(R), cons, t: 0, still: 0, on: true, sleep: false };
  h.root.visible = false; h.rdMesh.visible = true; if (!ragdolls.includes(h)) ragdolls.push(h);
}
function rdCollide(q) {
  const p = q.p;
  if (p.y < q.r) { p.y = q.r; q.o.x = lerp(q.o.x, p.x, .35); q.o.z = lerp(q.o.z, p.z, .35); }
  const c = ceilingAt(p.x, p.z) - q.r; if (p.y > c) p.y = c;
  if (!inWalk(p.x, p.z, q.r * .6)) { if (inWalk(q.o.x, p.z, q.r * .6)) p.x = q.o.x; else if (inWalk(p.x, q.o.z, q.r * .6)) p.z = q.o.z; else { p.x = q.o.x; p.z = q.o.z; } }
}
function rdStep(h, dt) {
  const rd = h.rd, H = 1 / 120, steps = Math.min(6, Math.max(1, Math.round(dt / H))), g = G.gravity * 1.6;
  rd.t += dt; let fastest = 0;
  for (let k = 0; k < steps; k++) {
    for (const q of rd.list) { const vx = (q.p.x - q.o.x) * .996, vy = (q.p.y - q.o.y) * .996, vz = (q.p.z - q.o.z) * .996; q.o.copy(q.p); q.p.x += vx + SPINC * vy * H; q.p.y += vy - g * H * H - SPINC * vx * H; q.p.z += vz; }
    for (let it = 0; it < 6; it++) {
      for (const c of rd.cons) { _rv.subVectors(c.b.p, c.a.p); const d = _rv.length() || 1e-6, diff = (d - c.L) / d * .5 * c.k; c.a.p.addScaledVector(_rv, diff); c.b.p.addScaledVector(_rv, -diff); }
      if (it % 2 === 1) for (const q of rd.list) rdCollide(q);
    }
  }
  for (const q of rd.list) fastest = Math.max(fastest, q.p.distanceTo(q.o) / H);
  { const pl = rd.R.pel.p, vy = (pl.y - (rd.py ?? pl.y)) / Math.max(dt, 1e-3); if (rd.pvy < -2.2 && vy > -.6 && pl.y < .45 && G.gravity > 3) { puff(pl.x, .05, pl.z, DUST, 6, 1, 1.1, .5); if (rd.pvy < -5) debris(pl.x, .1, pl.z, 3, DUST); } rd.pvy = vy; rd.py = pl.y; }
  rd.still = fastest < .4 ? rd.still + dt : 0;
  if (rd.still > 1.5 && rd.t > 2 && G.gravity > 0) rd.sleep = true;
  // draw it
  if (h.rdMesh.fig) { h.rdMesh.fig(rd.R); return; }
  for (const s of h.rdMesh.segs) { const a = rd.R[s.a].p, b = rd.R[s.b].p; s.m.position.addVectors(a, b).multiplyScalar(.5); _rv.subVectors(b, a).normalize(); s.m.quaternion.setFromUnitVectors(RD_UP, _rv); }
  const hd = rd.R.head.p, ch = rd.R.chest.p; h.rdMesh.helm.position.copy(hd); h.rdMesh.vis.position.copy(hd);
  _rv.subVectors(hd, ch).normalize(); h.rdMesh.helm.quaternion.setFromUnitVectors(RD_UP, _rv); h.rdMesh.vis.quaternion.copy(h.rdMesh.helm.quaternion);
}
function rdEnd(h) { if (!h.rd) return; h.rd.on = false; h.rdMesh.visible = false; h.root.visible = true; const i = ragdolls.indexOf(h); if (i >= 0) ragdolls.splice(i, 1); }
function rdRemove(h) { if (h.rdMesh) scene.remove(h.rdMesh); const i = ragdolls.indexOf(h); if (i >= 0) ragdolls.splice(i, 1); }
function rdFacingUp(h) { const R = h.rd.R; const x = _rv.subVectors(R.lSh.p, R.rSh.p), y = new THREE.Vector3().subVectors(R.chest.p, R.pel.p); return new THREE.Vector3().crossVectors(x, y).y > 0; }

// ---------------------------------------------------------------- game state
const G = {
  t: 0, timeScale: 1, hitstop: 0, shake: 0, gravity: HB ? 10.8 : MW || ST || MF || HU || VA || LM ? 8.8 : SP ? 8.8 : 4.9, phase: 'title', count: 0, enc: null, checkpoint: { x: 0, z: -1.5 },
  zeroG: false, burn: false, fuel: 1, quillDown: false, cut: false, input: true, started: 0,
};
const player = {
  x: 0, z: -1.5, y: 0, vx: 0, vz: 0, vy: 0, yaw: Math.PI, hp: 100, lastHurt: -99, state: 'idle', st: 0, dur: 0, combo: 0, comboT: 0, hitDone: false,
  phase: 0, speed: 0, guardT: 0, inv: 0, ready: true,
};
// Tender as the bible has her in the field: Cordon boarding suit, helmet on (suits and helmets cut face work)
player.h = humanoid(ST ? { suit: 0x6f7378, trim: 0x2e3034, visor: 0xffc27a, stripe: 0xb0b4b8, glow: true, scale: .97, kind: 'convict', player: true, noPack: true, anime: true, name: 'TENDER' } // sentenced: convict grey
  : HB || TG || OR || DP || DOCKED ? { suit: 0x6a6246, trim: 0x34312c, visor: 0xffc27a, stripe: 0xe8731f, glow: true, scale: .97, kind: 'convict', player: true, anime: true, name: 'TENDER' } // convict salvage suit, rank stripped
  : { suit: 0x34364e, trim: 0x2a2a30, visor: 0xffc27a, stripe: 0xe1af63, commander: true, scale: .97, player: true, anime: true, name: 'TENDER' });
player.h.setHelmet && player.h.setHelmet(!!(HB || OR || OX)); // helmet on where the air or the job demands it; off where people live
player.root = player.h.root; player.tilt = player.h.tilt;

const enemies = [], allies = [], bolts = [], fx = [];
const POOLS = []; // acid pools on Harbor: {x, z, r, m}
function acidPool(x, z, r) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 28), new THREE.MeshBasicMaterial({ color: 0xc8e040, transparent: true, opacity: .55, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, .025, z); scene.add(m);
  const rim = new THREE.Mesh(new THREE.RingGeometry(r, r + .18, 28), new THREE.MeshBasicMaterial({ color: 0x5a6a18, transparent: true, opacity: .7, depthWrite: false })); rim.rotation.x = -Math.PI / 2; rim.position.set(x, .026, z); scene.add(rim);
  POOLS.push({ x, z, r, m }); }
// ---- scripted traversal on a drop: grapple swings, ladders and lines. Points [x, y, z] and when (0..1) each is reached
const PLANKS = [], TRAV = { on: false };
const onPlank = (x, z) => PLANKS.some(p => { const dx = x - p.x, dz = z - p.z, c = Math.cos(p.a), s = Math.sin(p.a), u = dx * c - dz * s, v = dx * s + dz * c; return Math.abs(u) < p.L / 2 && Math.abs(v) < .45; });
function trav(pts, dur, at) { TRAV.on = true; TRAV.pts = pts; TRAV.t = 0; TRAV.dur = dur; TRAV.at = at || pts.map((_, i) => i / (pts.length - 1)); G.input = false; player.state = 'idle'; }
function liftTo(x, z, line) { G.input = false; TRAV.on = true; TRAV.pts = null; $('fade').classList.add('on'); SFX.rumble(1.6); shake(.3); if (line) say(line);
  setTimeout(() => { player.x = x; player.z = z; player.vx = player.vz = 0; for (const a of allies) if (!a.down) { a.x = x + rnd(-1, 1); a.z = z - 1; } $('fade').classList.remove('on'); TRAV.on = false; G.input = true; }, 1100); }
function holdTick(dt) { // things you hold Use on: the breaker, the shutter
  if (!RN || !RNS.lift) return; const t = useTarget();
  if (t === 'breaker' && G.useHeld && !RNS.lift.powered) { RNS.lift.p += dt / 1.6; spark(4.4, 1.4, -50, 0x9fe8ff, 2, 2); if (RNS.lift.p >= 1) { RNS.lift.powered = true; RNS.ledM.material = M.screen; SFX.clang(); tone(220, .4, 'sawtooth', .06, 200); say('The breaker goes over with a sound like a knuckle. Somewhere below, a motor wakes up and complains.'); } }
  const S_ = RNS.shutter; if (S_ && t === 'shutter' && G.useHeld && SAVE.cutter && !S_.open) { S_.p += dt / 2; spark(-14.4, 1, -37, 0x9fe8ff, 3, 3); if (Math.random() < dt * 8) SFX.zap(); if (S_.p >= 1) { S_.open = true; S_.sh.visible = S_.weld.visible = false; S_.shB.on = false; SFX.clang(); say('The weld gives. Somebody shut this yard three hundred years ago and meant it.'); } }
  if (RNS.walkway && RNS.walkway.fall) { const m = RNS.walkway.m; m.position.y -= dt * 6; m.rotation.z += dt * 2; if (m.position.y < -8) { m.visible = false; RNS.walkway.fall = 0; } }
  if (player.x > 150) { if (!RNS.lamp) { RNS.lamp = new THREE.PointLight(0xffe0b0, 22, 14, 1.4); scene.add(RNS.lamp); } RNS.lamp.position.set(player.x + Math.sin(player.yaw) * 1.2, 2.2, player.z + Math.cos(player.yaw) * 1.2); RNS.lamp.visible = true; }
  else if (RNS.lamp && !RNS.c.night) RNS.lamp.visible = false;
}
function travTick(dt) {
  if (!TRAV.on || !TRAV.pts) return; TRAV.t += dt; const u = Math.min(1, TRAV.t / TRAV.dur), A = TRAV.at, P = TRAV.pts; let i = 0; while (i < A.length - 2 && u > A[i + 1]) i++;
  const k = clamp((u - A[i]) / (A[i + 1] - A[i] || 1), 0, 1), a = P[i], b = P[i + 1];
  player.x = lerp(a[0], b[0], k); player.z = lerp(a[2], b[2], k); const y = lerp(a[1], b[1], k); player.h.root.position.set(player.x, y, player.z); player.yaw = Math.atan2(b[0] - a[0], b[2] - a[2]) || player.yaw;
  if (u >= 1) { TRAV.on = false; G.input = true; player.h.root.position.y = 0; puff(player.x, .05, player.z, 0x8a7a5a, 3, .6, .7, .4); }
}
const inPool = (x, z) => POOLS.some(q => Math.hypot(x - q.x, z - q.z) < q.r) && !onPlank(x, z);
const MH = {}; // mission hooks: intro(), update(dt), world(dt)
const USES = []; // interactables {id, x, z, r, label, can(), use()}
// story timers run on game time, so slow phones and hitstop never put beats out of order
const timers = [];
function after(fn, ms) { timers.push({ at: G.t + ms / 1000, fn }); }
function runTimers() { for (let i = timers.length - 1; i >= 0; i--) if (G.t >= timers[i].at) { const t = timers.splice(i, 1)[0]; t.fn(); } }
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty', 'twenty-one', 'twenty-two'];
const cap1 = w => w[0].toUpperCase() + w.slice(1);
// after a fight: a breath, a check of the line (her father's habit: hands, clip, breath; trust nothing you haven't checked). Never a tally.
const AFTER_LINES = ['Hands. Clip. Breath. Still here.', 'I check my line without thinking. Dad\'s habit. It\'s still holding.', 'Breathe. Check the hands. Move.', 'Quiet. The ship ticks around me like it\'s cooling.',
  'My knuckles are split. Fine. They\'ve been split before.', 'Line\'s good. I\'m good. Mostly.', 'The air smells of hot metal and somebody else\'s fear. Some of it\'s mine.', 'Nobody else gets up. I wait to be sure.'];
let afterI = 0;
function countLine(from, to) { return to > from ? AFTER_LINES[(afterI++) % AFTER_LINES.length] : 'Nothing. Good. I check my line anyway.'; }

// ---------------------------------------------------------------- HUD + script
const capEl = $('cap'), hintEl = $('hint'), objEl = $('obj');
const queue = []; let capT = 0, capCur = null;
// who: '' = Tender's narration (italic), 'TENDER' spoken, 'NAME~' radio, 'NAME!' hostile
// lines from one say() share a group: a scene's later lines start their stale clock only when the line before them shows,
// so long scenes play out in full; separate chatter that waits too long behind them is still dropped
let sayGrp = 0;
function say(...lines) { const grp = ++sayGrp; for (const l of lines) { const o = typeof l === 'string' ? { who: '', text: l } : { ...l }; o.at = G.t; o.grp = grp; queue.push(o); } }
// a new fight starts: drop chatter that has gone stale so lines stay on the beat they belong to
function flushStale(age = 5) { for (let i = queue.length - 1; i >= 0; i--) if (!queue[i].fn && G.t - queue[i].at > age) queue.splice(i, 1); }
const L = (who, text, extra = {}) => ({ who, text, ...extra });
function updateCaptions(dt) {
  if (capCur) { capT -= dt; if (capT <= 0) { if (G.radioOn) { G.radioOn = false; SFX.squelch(); } capCur = null; capEl.classList.remove('on'); capT = -.25; } return; }
  if (capT < 0) { capT += dt; return; }
  let n = queue.shift(); while (n && !n.fn && !n.keep && n.at !== undefined && G.t - n.at > 9) n = queue.shift(); if (!n) return;
  for (const q of queue) if (q.grp === n.grp) q.at = G.t; // the rest of this scene is still on its beat
  if (n.fn) { n.fn(); return; }
  capCur = n; capT = (n.dur || clamp(1.6 + n.text.length * .052, 2, 7)) / (1 + Math.max(0, queue.length - 1) * .35) * ({ s: 1.6, n: 1, f: .72 }[(typeof SET !== 'undefined' && SET.capSpeed) || 'n'] || 1);
  const radio = n.who.endsWith('~'), hostile = n.who.endsWith('!'), who = n.who.replace(/[~!]$/, '');
  capEl.className = 'on' + (n.who ? '' : ' narr');
  capEl.innerHTML = (who ? `<span class="who ${radio ? 'radio' : hostile ? 'hostile' : ''}" style="--sc:${speakerHue(who)}">${who}${radio ? ' · RADIO' : ''}</span>` : '') + n.text;
  if (radio) SFX.radio(); G.radioOn = radio;
}
// each speaker keeps one colour all game: the same name always hashes to the same hue (Tender's is lantern amber)
function speakerHue(w) { if (w === 'TENDER') return '#f0a840'; let h = 0; for (const c of w) h = (h * 31 + c.charCodeAt(0)) % 360; return `hsl(${h},62%,72%)`; }
const captionsBusy = () => !!capCur || queue.length > 0;
let hintTimer = 0;
function hint(text, t = 4) { hintEl.textContent = text; const ob = $('obj'); hintEl.style.top = ''; if (ob && ob.offsetHeight) hintEl.style.top = Math.max(hintEl.offsetTop, ob.offsetTop + ob.offsetHeight + 7) + 'px'; /* under the objective, however many lines it runs to */ hintEl.classList.add('on'); hintTimer = t; }
function objective(t) { objEl.textContent = t; }
function bigCount(n) { return; // (no tally on screen: Tender doesn't count)
  const words = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty'];
  const el = $('bigcount'); el.textContent = (words[n] || n) + '.'; el.classList.add('on'); clearTimeout(bigCount.t); bigCount.t = setTimeout(() => el.classList.remove('on'), 1100);
  $('cnt').textContent = n; SFX.count();
}
// choices: buttons for thumbs, number keys on a keyboard
function choose(q, opts) {
  G.input = false; G.choosing = opts; $('chq').textContent = q; const box = $('chopts'); box.innerHTML = '';
  opts.forEach((o, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'opt'; b.innerHTML = `<span>${i + 1}</span>${o.text}`;
    b.onclick = e => { e.stopPropagation(); if (G.choosing !== opts) return; $('choice').hidden = true; G.choosing = null; G.input = true; SFX.ui(); o.fn && o.fn(); }; box.appendChild(b); });
  $('choice').hidden = false;
}
addEventListener('keydown', e => { if (!G.choosing) return; const n = parseInt(e.key, 10); if (n >= 1 && n <= G.choosing.length) $('chopts').children[n - 1].click(); });
let PAD_ON = false; function GP_ON() { return PAD_ON; } // set by the controller module while a pad is in use
// the names of the controls, for whatever she's being played with; a controller swaps these in (systems/61-controller.js)
const KEY = COARSE ? { atk: 'STRIKE', sh: 'SHOVE', dg: 'DODGE', use: 'USE', move: 'The left thumb moves', look: 'drag the right side to look', sprint: 'SPRINT', pause: 'II', pick: 'Tap an answer', lookUp: 'Drag down to look up' }
  : { atk: 'J', sh: 'K', dg: 'Space', use: 'E', move: 'WASD moves', look: 'drag the mouse to look', sprint: 'Shift', pause: 'Esc', pick: '1–4 picks an answer', lookUp: 'Drag the mouse down to look up' };

// ---------------------------------------------------------------- Tender's voice in play
// She talks to herself while she works: fast, dry, hardest on herself, physics in kitchen words (the Lore Bible's voice
// for her). These are reactions to what the player actually does, not scripted lines: one at a time, never over
// somebody else, never twice in a row, and never the same line twice in a session until the pool runs out.
// And when something breaks her, she stops. After Quill falls she says nothing unprompted until the chapter's over.
const VOICE = { last: -99, used: {}, kills: [], wasLow: false, idleSaid: false, gap: 16 };
const BARKS = {
  hit: ['Ow. Noted.', 'That one I felt in a tooth I don\'t have any more.', 'Fine. My fault. I was standing where he was hitting.', 'Twenty-one years and I still lead with my face.', 'He hits like a door. I should know. I\'ve been hit by doors.'],
  low: ['I\'ve had worse. I was younger when I had worse.', 'Bleeding is just the body filing a complaint.', 'Ribs are a suggestion at this point.', 'If I sit down now I won\'t get up. So. Not sitting down.'],
  recover: ['Still here. The paperwork would have been awful.', 'Breathing again. I\'d missed it.', 'There. Mostly the right shape again.'],
  combo: ['Three in a breath. I\'m not proud. I\'m a bit proud.', 'That\'s the Vaults in me. We don\'t waste a swing.', 'It\'s only arithmetic. Mass, hurry, and somebody standing in the wrong place.', 'Ledger will say I was showing off. Ledger will be right.'],
  last: ['Just you, then. You can still walk away. Nobody ever does.', 'One left. He knows it. I can see him doing the sum.', 'Last one. Put the bar down. ...No? No.'],
  bonk: ['The wall was there the whole time. I checked afterwards.', 'That was the floor. The floor and I have history.', 'Graceful. Somebody tell the posters.'],
  vault: ['Twenty-one years of drills and it still feels like showing off.', 'Over, not round. Round is for people with time.'],
  runknee: ['Mass times hurry. Dad would have approved of the maths.', 'He saw it coming. That\'s different from doing something about it.'],
  throw: ['Borrowed his momentum. He wasn\'t using it properly.', 'Everything\'s a lever if you\'re rude enough.'],
  wall: ['The wall did that. I only made the introductions.', 'Steel doesn\'t get tired. I let it do the work.'],
  idle: ['Standing still. My mother would say I\'m finally thinking.', 'Listen to her. A ship this size is never quiet. She ticks.', 'I could stand here all day. That\'s how I know I shouldn\'t.'],
  harbor: ['This planet has a grudge and all the time in the world.', 'One point one g. Even my thoughts are heavier down here.', 'Three hundred years, and it still smells like something that doesn\'t want us.'],
};
function bark(k, chance = 1) {
  if (!BARKS[k] || G.phase !== 'play' || G.cut || G.barkQuiet || Math.random() > chance) return false;
  if (G.t - VOICE.last < VOICE.gap || queue.length || (typeof capCur !== 'undefined' && capCur)) return false;
  const pool = BARKS[k], used = VOICE.used[k] || (VOICE.used[k] = []); if (used.length >= pool.length) used.length = 0;
  const left = pool.filter((_, i) => !used.includes(i)), line = left[(Math.random() * left.length) | 0]; used.push(pool.indexOf(line));
  VOICE.last = G.t; say(line); return true;
}
// called when one of them goes down: a run of three, or the last one standing
function voiceKill() { const t = G.t; VOICE.kills = VOICE.kills.filter(x => t - x < 6); VOICE.kills.push(t);
  if (VOICE.kills.length >= 3) { VOICE.kills.length = 0; after(() => bark('combo'), 900); return; }
  const left = enemies.filter(e => e.alive && !e.fled).length; if (left === 1 && G.enc && !G.enc.done && enemies.length >= 3) after(() => bark('last', .7), 700); }
// called every frame: getting her breath back, standing about, the planet
function voiceTick() { const p = player; if (G.phase !== 'play') return;
  if (p.hp < 30 && p.state !== 'down') { if (!VOICE.wasLow) { VOICE.wasLow = true; after(() => bark('low'), 1200); } }
  else if (VOICE.wasLow && p.hp > 62) { VOICE.wasLow = false; bark('recover'); }
  if (typeof MANNER !== 'undefined' && MANNER.still > 40 && !VOICE.idleSaid && !TG && (!G.enc || G.enc.done)) { VOICE.idleSaid = bark(HB && Math.random() < .5 ? 'harbor' : 'idle'); }
}
// ---------------------------------------------------------------- the look and feel that is The Quiet Between's own
// Amber lamps in cold steel: the grade splits every frame into cool shadows and warm lights (the post chain's `tone`).
// Places announce themselves once, quietly, in the corner: a rule, a name, and where it is.
// Story moments close the frame to a letterbox.
// And the quiet itself: stand still for a while, out of a fight, and the instruments fade until there's only her and the room.
const ATMO_WHERE = () => OX ? 'The Patient Ox · ore hauler' : TG ? 'The Second Opinion · salvage tug' : HB ? 'Harbor · the surface' : MW ? 'Lowmarket · Meridian' : BH ? 'The forward cap · Meridian' : ST ? 'Meridian' : MF ? 'The Floor · Meridian' : '';
const ATMO_UI = { seen: {}, last: '', t: 0, quiet: 0 };
function feelTick(dt) {
  if (G.phase !== 'play') { document.body.classList.remove('cutting', 'quiet'); return; }
  // letterbox for story moments
  document.body.classList.toggle('cutting', !!G.cut);
  // a place card, the first time she walks into a named room
  const key = roomKey(player.x, player.z), r = ROOMS[key];
  if (r && r.name && key !== ATMO_UI.last && !ATMO_UI.seen[key] && !G.cut) { ATMO_UI.seen[key] = 1;
    let el = $('roomCard'); if (!el) { el = document.createElement('div'); el.id = 'roomCard'; document.body.appendChild(el); }
    el.innerHTML = `<b></b><span></span>`; el.firstChild.textContent = r.name; el.lastChild.textContent = ATMO_WHERE(); el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); }
  if (key) ATMO_UI.last = key;
  // the quiet: still, safe, nobody speaking for six seconds
  const still = typeof MANNER !== 'undefined' && MANNER.still > 6 && (!G.enc || G.enc.done) && !queue.length && !capCur && !G.paused && !G.panelOpen;
  document.body.classList.toggle('quiet', !!still);
}
setTimeout(() => TICKS.push(feelTick), 0);
// ---------------------------------------------------------------- input
const keys = {}; const pressed = new Set();
addEventListener('keydown', e => {
  if (e.repeat) return; keys[e.code] = true;
  if (e.code === 'KeyE') G.useHeld = true;
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') G.sprintHeld = true;
  if (e.code === 'KeyJ' || e.code === 'KeyF') G.atkHeld = true;
  if (e.code === 'KeyM') setMuted(!MUTED);
  const map = { KeyJ: 'atk', KeyF: 'atk', KeyK: 'shove', KeyQ: 'shove', Space: 'dodge', KeyE: 'use', Enter: 'skip' };
  if (map[e.code]) { pressed.add(map[e.code]); e.preventDefault(); }
});
addEventListener('keyup', e => { keys[e.code] = false; if (e.code === 'KeyE') G.useHeld = false; if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') G.sprintHeld = false; if (e.code === 'KeyJ' || e.code === 'KeyF') G.atkHeld = false; });
canvas.addEventListener('mousedown', e => { if (e.button === 0 && !COARSE && document.pointerLockElement !== canvas) { } });
const stick = { id: null, x: 0, y: 0, cx: 0, cy: 0 }; const look = { id: null, lx: 0, ly: 0 };
let camYaw = 0, camPitch = .28, lastLook = -99;
const stickEl = $('stick'), knob = $('knob');
stickEl.addEventListener('pointerdown', e => { audio(); stick.id = e.pointerId; const r = stickEl.getBoundingClientRect(); stick.cx = r.left + r.width / 2; stick.cy = r.top + r.height / 2; moveStick(e); stickEl.setPointerCapture(e.pointerId); });
function moveStick(e) { const dx = e.clientX - stick.cx, dy = e.clientY - stick.cy, m = Math.hypot(dx, dy), r = 50, s = m > r ? r / m : 1; stick.x = dx * s / r; stick.y = -dy * s / r; knob.style.transform = `translate(${dx * s}px,${dy * s}px)`; }
stickEl.addEventListener('pointermove', e => { if (e.pointerId === stick.id) moveStick(e); });
const endStick = e => { if (e.pointerId === stick.id) { stick.id = null; stick.x = stick.y = 0; knob.style.transform = ''; } };
stickEl.addEventListener('pointerup', endStick); stickEl.addEventListener('pointercancel', endStick);
$('bR').addEventListener('pointerdown', e => { audio(); G.sprintHeld = !G.sprintHeld; $('bR').classList.toggle('live', G.sprintHeld); e.preventDefault(); });
// The four thumb buttons. Each belongs to the finger that pressed it until that finger lifts, wherever it drifts. A thumb that
// lands just outside, or in the gap between two, gets the nearest one (TOUCH.slop px); before, it turned the camera instead.
// Dragging the thumb that holds STRIKE turns the camera once it has clearly moved (TOUCH.strikeLook px; 0 turns that off),
// so moving, looking and charging a blow can all happen with two thumbs.
const TOUCH = { slop: 14, strikeLook: 18, btns: [] };
function lookBy(dx, dy) { camYaw -= dx * .006 * SET.sens; camPitch = clamp(camPitch + (SET.invertY ? -dy : dy) * .004 * SET.sens, MF || LM ? -.75 : SP ? -.6 : OR ? -.9 : .02, OR ? 1.1 : .9); if (Math.abs(dx) + Math.abs(dy) > 1) lastLook = G.t; }
for (const [id, act] of [['bA', 'atk'], ['bS', 'shove'], ['bD', 'dodge'], ['bU', 'use']]) {
  const el = $(id), b = { el, id: null, x: 0, y: 0, drag: false }; TOUCH.btns.push(b);
  b.down = e => { audio(); if (b.id !== null) return; b.id = e.pointerId; b.x = e.clientX; b.y = e.clientY; b.drag = false; try { el.setPointerCapture(e.pointerId); } catch (_) { } pressed.add(act); if (act === 'use') G.useHeld = true; if (act === 'atk') G.atkHeld = true; el.classList.add('down'); e.preventDefault(); };
  b.up = e => { if (e && e.pointerId !== b.id) return; b.id = null; el.classList.remove('down'); if (act === 'use') G.useHeld = false; if (act === 'atk') G.atkHeld = false; };
  el.addEventListener('pointerdown', b.down); el.addEventListener('pointerup', b.up); el.addEventListener('pointercancel', b.up); el.addEventListener('lostpointercapture', b.up);
  if (act === 'atk') el.addEventListener('pointermove', e => { if (e.pointerId !== b.id || !TOUCH.strikeLook) return; const dx = e.clientX - b.x, dy = e.clientY - b.y;
    if (!b.drag && Math.hypot(dx, dy) < TOUCH.strikeLook) return; if (b.drag) lookBy(dx, dy); b.drag = true; b.x = e.clientX; b.y = e.clientY; });
}
function nearButton(x, y) { let best = null, bd = TOUCH.slop; for (const b of TOUCH.btns) { if (b.id !== null) continue; const r = b.el.getBoundingClientRect(); if (!r.width) continue; const d = Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2) - r.width / 2; if (d < bd) { bd = d; best = b; } } return best; }
canvas.addEventListener('pointerdown', e => { if (!COARSE || G.paused || e.pointerType === 'mouse') return; const b = nearButton(e.clientX, e.clientY); if (b) { e.stopImmediatePropagation(); b.down(e); } }, { capture: true });
// everything let go of at once: the phone was locked, a call came in, the app was left or the screen turned. The browser
// doesn't always say the fingers are gone, and she'd come back running, or stuck winding up a blow.
function releaseTouch() {
  for (const b of TOUCH.btns) b.up(b.id === null ? null : { pointerId: b.id }); stick.id = null; stick.x = stick.y = 0; knob.style.transform = ''; stickEl.style.left = stickEl.style.top = stickEl.style.bottom = stickEl.style.right = ''; look.id = null;
  for (const k in keys) keys[k] = false; if (!COARSE) G.sprintHeld = false; G.useHeld = G.atkHeld = false; pressed.clear();
}
// the page itself never scrolls, zooms, selects or offers a menu under a thumb; menus keep their own scrolling
if (COARSE) {
  for (const el of [canvas, $('touch')]) for (const ev of ['touchstart', 'touchmove']) el.addEventListener(ev, e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
  for (const ev of ['gesturestart', 'gesturechange', 'dblclick', 'contextmenu', 'selectstart']) document.addEventListener(ev, e => { if (!(e.target.closest && e.target.closest('#qbErr,input,textarea'))) e.preventDefault(); }, { passive: false });
}
canvas.addEventListener('pointerdown', e => { audio(); if (look.id === null) { look.id = e.pointerId; look.lx = e.clientX; look.ly = e.clientY; canvas.setPointerCapture(e.pointerId); } if (!COARSE && e.button === 0 && G.phase === 'play' && !G.cut) { } });
canvas.addEventListener('pointermove', e => {
  if (e.pointerId !== look.id) return; const dx = e.clientX - look.lx, dy = e.clientY - look.ly; look.lx = e.clientX; look.ly = e.clientY; lookBy(dx, dy);
});
const endLook = e => { if (e.pointerId === look.id) look.id = null; };
canvas.addEventListener('pointerup', endLook); canvas.addEventListener('pointercancel', endLook);

// ---------------------------------------------------------------- combat helpers
function facingVec(yaw) { return [Math.sin(yaw), Math.cos(yaw)]; }
const SPARK_GEO = new THREE.BoxGeometry(.03, .03, .16), SPARK_MAT = {};
function spark(x, y, z, color = 0xffc070, n = 10, sp = 5) {
  if (fx.length > 160) n = Math.min(n, 3);
  if (n >= 4) puff(x, y, z, color, 1, .35 + n * .02, .35, 0, true); // the flash hangs a moment after the sparks go
  const mtl = SPARK_MAT[color] || (SPARK_MAT[color] = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(2.2) }));
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(SPARK_GEO, mtl);
    const f = { m, vx: rnd(-sp, sp), vy: rnd(0, sp), vz: rnd(-sp, sp), life: rnd(.25, .5) }; m.position.set(x, y, z); m.lookAt(x + f.vx, y + f.vy, z + f.vz); scene.add(m); fx.push(f);
  }
}
// ---- impacts: dust and smoke puffs, flashes, debris that bounces, mud footprints, hit flashes on suits
const PUFF_TEX = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(.45, 'rgba(255,255,255,.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }, false);
const PUFFS = [], DUST = HB ? 0xbcae80 : MW ? 0x8c8272 : 0x9ca2a8;
function puff(x, y, z, color = DUST, n = 5, size = .7, life = .9, up = .8, glow = false) {
  for (let i = 0; i < n && PUFFS.length < 160; i++) {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFF_TEX, color, transparent: true, opacity: 0, depthWrite: false, blending: glow ? THREE.AdditiveBlending : THREE.NormalBlending, fog: !glow }));
    m.position.set(x + rnd(-.25, .25), y + rnd(0, .15), z + rnd(-.25, .25)); const s = size * rnd(.6, 1.1); m.scale.setScalar(s); m.material.rotation = rnd(0, 6); scene.add(m);
    const a = rnd(0, 6.28), sp = rnd(.4, 1.4) * (glow ? .2 : 1); PUFFS.push({ m, vx: Math.cos(a) * sp, vy: rnd(.2, 1) * up, vz: Math.sin(a) * sp, life: life * rnd(.75, 1.2), t: 0, s0: s, o0: glow ? 1 : .5, glow });
  }
}
const DEB_GEO = new THREE.BoxGeometry(.07, .03, .09), DEB_MAT = {};
function debris(x, y, z, n = 6, color = 0x55595e, sp = 3.5) {
  const mtl = DEB_MAT[color] || (DEB_MAT[color] = new THREE.MeshStandardMaterial({ color, roughness: .7, metalness: .4 }));
  for (let i = 0; i < n && fx.length < 200; i++) { const m = new THREE.Mesh(DEB_GEO, mtl); m.position.set(x, y, z); m.scale.setScalar(rnd(.6, 2)); m.rotation.set(rnd(0, 6), rnd(0, 6), 0); scene.add(m);
    fx.push({ m, vx: rnd(-sp, sp), vy: rnd(.5, 1) * sp, vz: rnd(-sp, sp), life: rnd(1.6, 2.6), bounce: true, spin: rnd(-12, 12) }); }
}
const muzzle = (x, y, z) => { puff(x, y, z, 0xffb070, 1, .55, .1, 0, true); smoke(x, y, z, 2, .3, .45, 1.6); };
// footprints in Harbor's grit: the player's, and anybody walking with her, fading as the rain fills them
const PRINTS = [], PRINT_GEO = new THREE.PlaneGeometry(.17, .34).rotateX(-Math.PI / 2), PRINT_MAT = new THREE.MeshBasicMaterial({ color: 0x241e12, transparent: true, opacity: .6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
function footprint(o, side) {
  let pr; if (PRINTS.length >= 90) { pr = PRINTS.shift(); } else { pr = { m: new THREE.Mesh(PRINT_GEO, PRINT_MAT.clone()) }; scene.add(pr.m); }
  const rx = Math.cos(o.yaw) * .12 * side, rz = -Math.sin(o.yaw) * .12 * side;
  pr.m.position.set(o.x + rx, .012, o.z + rz); pr.m.rotation.y = o.yaw; pr.t = 0; pr.m.material.opacity = .6; PRINTS.push(pr);
}
function fxTick(dt) {
  for (let i = PUFFS.length - 1; i >= 0; i--) { const p = PUFFS[i]; p.t += dt; const k = p.t / p.life;
    if (k >= 1) { scene.remove(p.m); p.m.material.dispose(); PUFFS.splice(i, 1); continue; }
    p.m.position.x += p.vx * dt; p.m.position.y += p.vy * dt; p.m.position.z += p.vz * dt; p.vx *= .95; p.vz *= .95; p.vy *= .97;
    p.m.scale.setScalar(p.s0 * (1 + k * (p.glow ? .6 : 2.2))); p.m.material.opacity = p.o0 * (p.glow ? 1 - k : Math.min(1, k * 8) * Math.pow(1 - k, 1.4)); }
  const fade = HB && HBS.rainMesh && HBS.rainMesh.visible ? 1 / 14 : 1 / 30;
  for (const pr of PRINTS) { pr.t += dt; pr.m.material.opacity = Math.max(0, .6 * (1 - pr.t * fade)); }
  if (HB && G.phase === 'play') for (const o of [player, ...allies]) { // a print every stride on open ground
    if (o.z < (HBS.insideZ ?? -1e9) || (o.y || 0) > .1 || (o === player && ['ragdoll', 'down'].includes(o.state))) { o.lastPrint = null; continue; }
    if (!o.lastPrint) o.lastPrint = { x: o.x, z: o.z, s: 1 };
    if (Math.hypot(o.x - o.lastPrint.x, o.z - o.lastPrint.z) > .62) { o.lastPrint.s = -o.lastPrint.s; footprint(o, o.lastPrint.s); o.lastPrint.x = o.x; o.lastPrint.z = o.z;
      if (o === player && player.speed > 5 && Math.random() < .5) puff(o.x, .05, o.z, DUST, 1, .45, .6, .3); }
  }
  // a sprinting skid throws grit; wading through acid throws it too
  if (player.state === 'skid' && Math.random() < dt * 30) puff(player.x, .05, player.z, DUST, 1, .5, .6, .4);
  if (G.inAcid && player.speed > .5) { G.acidFx = (G.acidFx || 0) - dt; if (G.acidFx <= 0) { G.acidFx = .14; spark(player.x, .1, player.z, 0xd8ff40, 3, 1.6); puff(player.x, .05, player.z, 0xc8e050, 1, .45, .5, .3); } }
}
// ---------------------------------------------------------------- fight visuals: swing arcs, impact flashes, the ground answering, the last blow slowed
const FFX = { arcs: [], flashes: [] };
// what the floor throws up when somebody lands on it
function surfaceFx(x, z, k = 1) {
  if (HB) { puff(x, .1, z, 0x8a7a5a, 3 + 2 * k, .8, .9, .5); if (G.inAcid) spark(x, .1, z, 0xd8ff40, 4, 2); return; }
  if (MF || LM) { puff(x, .08, z, 0xb8b0a2, 2 + 2 * k, .7, .8, .35); spark(x, .05, z, 0xd8d0c0, 3, 1.5); return; } // paving: stone dust and grit
  puff(x, .08, z, 0x8a9096, 1 + k, .55, .6, .3); spark(x, .05, z, 0xffd090, 4 + 3 * k, 3.5); // deck plate: a scrape of sparks
}
const ARC_GEO = [0, 1].map(h => new THREE.RingGeometry(h ? .55 : .7, h ? 1.65 : 1.3, 18, 1, -1.1, 2.2));
function swingArc(name) {
  if (!['jab', 'cross', 'knee', 'heavy', 'shove', 'takedown', 'throw'].includes(name)) return;
  const heavy = name === 'heavy' || name === 'takedown', a = FFX.arcs.find(x => !x.on) || (() => { const m = new THREE.Mesh(ARC_GEO[0], new THREE.MeshBasicMaterial({ color: 0xffe8c0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, fog: false }));
    scene.add(m); const o = { m, on: false }; FFX.arcs.push(o); return o; })();
  a.on = true; a.t = 0; a.dur = heavy ? .26 : .18; a.m.geometry = ARC_GEO[heavy ? 1 : 0]; a.m.material.color.set(heavy ? 0xffa050 : name === 'shove' ? 0xc8dcff : 0xffe8c0);
  const side = name === 'cross' ? -1 : 1, tilt = name === 'knee' ? 1.2 : name === 'jab' ? .35 : name === 'cross' ? -.35 : .15;
  a.m.position.set(player.x, (player.fy || 0) + (name === 'knee' ? .8 : 1.15), player.z); a.m.rotation.set(-Math.PI / 2 + tilt * .3, 0, 0); a.m.rotation.order = 'YXZ'; a.m.rotation.y = player.yaw; a.m.rotation.z = -Math.PI / 2 + tilt * side; a.spin = side * (heavy ? 5 : 8);
}
function hitFlash(x, y, z, k) {
  const f = FFX.flashes.find(x => !x.on) || (() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFF_TEX, color: new THREE.Color(3, 2.4, 1.6), blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false })); s.renderOrder = 15; scene.add(s); const o = { s, on: false }; FFX.flashes.push(o); return o; })();
  f.on = true; f.t = 0; f.k = clamp(k, .4, 1.6); f.s.position.set(x, y, z); f.s.visible = true;
}
function fightFxTick(rdt) {
  for (const a of FFX.arcs) if (a.on) { a.t += rdt; const u = a.t / a.dur; a.m.rotation.z += a.spin * rdt; a.m.material.opacity = (u < .3 ? u / .3 * .8 : Math.max(0, (1 - u) / .7 * .8)) * clamp((camera.position.distanceTo(a.m.position) - 1.5) / 1.2, 0, 1); /* with the camera pushed in close the arc would sweep through the lens and white the frame out */ a.m.scale.setScalar(.9 + u * .25); if (u >= 1) { a.on = false; a.m.material.opacity = 0; } }
  for (const f of FFX.flashes) if (f.on) { f.t += rdt; const u = f.t / .12; f.s.scale.setScalar((.4 + u * 1.1) * f.k); f.s.material.opacity = Math.max(0, 1 - u); if (u >= 1) { f.on = false; f.s.visible = false; } }
}
// the last of them goes down: time drags for a moment so you see it land
function lastBlow(e) { if (!G.enc || G.enc.done || G.cut) return; if (enemies.some(o => o.alive)) return; G.slowmo = .55; G.slowK = e.T.poise ? .18 : .28; shake(.35); }
function shake(a) { G.shake = Math.max(G.shake, a); }
// ---- hit feel: every blow has a weight. The pause, the camera's punch, the zoom and the sound scale with it, and the
// body answers where it was hit: jabs and crosses snap the head, knees fold the middle, heavies and takedowns turn it.
const HIT_W = { jab: .35, cross: .55, knee: .8, heavy: 1, takedown: 1, counter: .85, throw: .7, grapple: .6, shove: .45, body: .5, slam: .9 };
const PUNCH = { v: new THREE.Vector3(), zoom: 0 };
function hitFeel(e, dmg, kx, kz, from) {
  if (from === 'acid' || dmg >= 900) return;
  const w = HIT_W[from] ?? Math.min(1, dmg / 30), byPlayer = from in HIT_W && from !== 'body' && from !== 'slam';
  if (byPlayer) { hitstop(.03 + w * .09); buzz(Math.round(8 + w * 22)); /* the hand feels it too: a tick for a jab, a thump for a heavy (controller rumble; phone buzz where the browser allows) */ const k = Math.hypot(kx, kz) || 1; PUNCH.v.set(kx / k, 0, kz / k).multiplyScalar(.05 + w * .16); PUNCH.zoom = Math.max(PUNCH.zoom, w > .75 ? w * 4 : 0); }
  if (w >= .8) tone(62, .22, 'sine', .22, -20); // the low thud under a heavy blow
  // where it landed: a short additive kick on the body, decaying over a fraction of a second
  if (e.T.noFlinch && w < .8) return; // a machine doesn't rock back from a jab
  const hd = Math.atan2(kx, kz) - (e.yaw || 0);
  e.react = { t: 0, dur: .22 + w * .2, w, part: from === 'wall' ? 'wall' : from === 'knee' ? 'mid' : from === 'heavy' || from === 'takedown' || from === 'throw' ? 'turn' : 'head', side: Math.sin(hd) };
}
// applied after the enemy's pose each frame
function hitReact(e, dt) {
  vicTick(e, dt); // held, thrown, slammed or reeling: the other half of her moves (16b)
  const r = e.react; if (!r) return; r.t += dt; const k = 1 - r.t / r.dur; if (k <= 0) { e.react = null; return; }
  const P = e.h.parts, a = Math.sin(Math.min(1, r.t / .06) * Math.PI / 2) * k * k; if (!P) return;
  if (r.part === 'head' && P.head) { P.head.rotation.x -= .55 * r.w * a; P.head.rotation.y += .5 * r.side * r.w * a; if (P.chest) P.chest.rotation.x -= .15 * r.w * a; }
  if (r.part === 'mid' && P.chest) { P.chest.rotation.x += .7 * r.w * a; if (P.head) P.head.rotation.x += .35 * a; if (P.spine) P.spine.rotation.x += .3 * a; }
  if (r.part === 'turn' && P.chest) { P.chest.rotation.y += .8 * r.side * r.w * a; P.chest.rotation.z += .25 * r.side * a; if (P.head) P.head.rotation.y += .4 * r.side * a; }
}
function hitstop(t) { G.hitstop = Math.max(G.hitstop, t); }

const ENEMY_TYPES = {
  bruiser: { hp: 40, speed: 3.1, reach: 1.7, windup: .55, dmg: 11, poise: 0, suit: 0x8a4a22, trim: 0x3b3027, visor: 0xffa030, weapon: 'bar', scale: 1 },
  gunner: { hp: 32, speed: 2.6, reach: 1.5, windup: .5, dmg: 8, poise: 0, suit: 0x6d5a2a, trim: 0x2f2b22, visor: 0xff5030, weapon: 'gun', scale: 1, ranged: true },
  rival: { hp: 44, speed: 3, reach: 1.7, windup: .55, dmg: 12, poise: 0, suit: 0x55604c, trim: 0x262b22, visor: 0x9cff6a, weapon: 'bar', scale: 1 },
  rivalGun: { hp: 34, speed: 2.5, reach: 1.5, windup: .5, dmg: 9, poise: 0, suit: 0x4c5744, trim: 0x23281f, visor: 0x9cff6a, weapon: 'gun', scale: 1, ranged: true },
  convict: { hp: 38, speed: 3.2, reach: 1.6, windup: .5, dmg: 10, poise: 0, suit: 0x6d7075, trim: 0x34363a, visor: 0xffe8c0, scale: 1 },
  ruslan: { hp: 95, speed: 3.4, reach: 1.8, windup: .6, dmg: 14, poise: 0, suit: 0x5d6066, trim: 0x2a2c30, visor: 0xff8a50, scale: 1.1 },
  boss: { hp: 190, speed: 2.4, reach: 2.4, windup: .85, dmg: 22, poise: 1, suit: 0x3c4636, trim: 0x1e231a, visor: 0xd8ff40, weapon: 'maul', scale: 1.3 },
  heavy: { hp: 140, speed: 2.2, reach: 2.3, windup: .9, dmg: 22, poise: 1, suit: 0x5a3220, trim: 0x2a2420, visor: 0xff2a10, weapon: 'maul', scale: 1.28 },
};
Object.assign(ENEMY_TYPES, {
  outworker: { hp: 40, speed: 3.3, reach: 1.7, windup: .5, dmg: 11, poise: 0, suit: 0x7a4a24, trim: 0x2e261c, visor: 0xffb030, weapon: 'bar', scale: 1 },
  outworkerGun: { hp: 32, speed: 2.7, reach: 1.5, windup: .5, dmg: 9, poise: 0, suit: 0x6a5228, trim: 0x2a2418, visor: 0xff7030, weapon: 'gun', scale: 1, ranged: true },
  foreman: { hp: 185, speed: 2.6, reach: 2.3, windup: .8, dmg: 20, poise: 1, suit: 0x5a3a1e, trim: 0x22180e, visor: 0xffc040, weapon: 'maul', scale: 1.32, charger: true },
});
// zero g: a blow only lands on someone at about your own height
const yGap = e => SP ? Math.abs((e.y || 0) - (player.fy || 0)) : 0;
function spawnEnemy(type, x, z, yaw = 0) {
  const T = ENEMY_TYPES[type]; const h = humanoid({ suit: T.suit, trim: T.trim, visor: T.visor, weapon: T.weapon, scale: T.scale, kind: type === 'convict' || type === 'ruslan' ? 'convict' : 'work', stripe: type === 'heavy' || type === 'boss' ? 0xff6a00 : null });
  const e = { flank: T.ranged || T.poise ? 0 : rnd(-1.3, 1.3), type, T, h, x, z, y: 0, vx: 0, vy: 0, vz: 0, yaw, hp: T.hp, state: 'idle', st: 0, cd: rnd(.6, 1.6), phase: 0, speed: 0, spin: 0, alive: true, down: false, aimT: 0, wake: rnd(0, .6) };
  h.root.position.set(x, 0, z); enemies.push(e); if (T.shield || T.net) leagueDress(e); familyInit(e); return e;
}
function damageEnemy(e, dmg, kx, kz, kup = 0, from = 'hit') {
  if (!e.alive) return;
  if (from !== 'acid' && dmg < 900) hitFlash(e.x, 1.25 * (e.T.scale || 1) + e.y, e.z, dmg / 22);
  dmg = shieldCheck(e, dmg, from); e.h.faceHurt = G.t + .5;
  e.hp -= dmg; SFX.hit(clamp(dmg / 40, .1, 1)); spark(e.x, 1.2 + e.y, e.z, 0xffc070, 8); e.h.reg.flash = 1; puff(e.x, 1.2 + e.y, e.z, 0xffd8a0, 1, .5 + dmg / 60, .12, 0, true);
  if (from === 'acid') puff(e.x, .1, e.z, 0xc8e050, 2, .5, .6, .4);
  const resist = e.T.poise ? .35 : 1; e.vx += kx * resist; e.vz += kz * resist; e.vy += kup * resist;
  hitFeel(e, dmg, kx, kz, from); familyHit(e, dmg, from);
  if (e.hp <= 0) { knockOut(e); return; }
  if (e.T.noFlinch && !['heavy', 'takedown', 'throw', 'counter', 'slam', 'body', 'grapple'].includes(from)) return; // machines: only real force staggers them
  if (e.state !== 'float' && (!e.T.poise || dmg >= 18)) { e.state = 'stagger'; e.st = 0; }
}
const HPBG = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .6, depthTest: false, fog: false }), HPFG = new THREE.MeshBasicMaterial({ color: 0xff8a50, depthTest: false, fog: false });
const HPGEO = new THREE.PlaneGeometry(.8, .09);
function hpBar(e) {
  if (!e.bar) { const g = new THREE.Group(), bg = new THREE.Mesh(HPGEO, HPBG), fg = new THREE.Mesh(HPGEO, HPFG); bg.renderOrder = fg.renderOrder = 10; fg.position.z = .001; g.add(bg, fg); scene.add(g); e.bar = { g, fg }; }
  const show = e.alive && e.hp < e.T.hp; e.bar.g.visible = show; if (!show) return;
  const k = clamp(e.hp / e.T.hp, 0, 1); e.bar.fg.scale.x = k; e.bar.fg.position.x = -(1 - k) * .4;
  e.bar.g.position.set(e.x, e.y + 2.15 * (e.T.scale || 1), e.z); e.bar.g.quaternion.copy(camera.quaternion);
}
// the one her next strike will go to
const tgtRing = new THREE.Mesh(new THREE.RingGeometry(.5, .6, 32), new THREE.MeshBasicMaterial({ color: 0xffc46a, transparent: true, opacity: .5, depthWrite: false }));
tgtRing.rotation.x = -Math.PI / 2; tgtRing.visible = false; scene.add(tgtRing);
function knockOut(e) {
  if (!e.alive) return; if (/^warden/.test(e.type) && !G.wardenHit) { G.wardenHit = 1; standAdd('council', -1, 'a warden down'); } e.h.faceKO = true; e.alive = false; e.down = true; e.state = 'down'; e.st = 0; e.hp = 0;
  e.h.visorMat.emissiveIntensity = .05; hitstop(.09); shake(.25); SFX.big();
  G.count++; bigCount(G.count); buzz(25); voiceKill();
  { const a = Math.atan2(e.x - player.x, e.z - player.z), sp = Math.hypot(e.vx, e.vz), push = sp < 2 ? 2.5 : 0;
    if (e.aimLine) e.aimLine.visible = false; e.h.warn.visible = false;
    const wt = e.T.poise ? .85 : 1.2; rdStart(e.h, (e.vx + Math.sin(a) * push) * wt, Math.max(1.2, e.vy + 1.2) * (e.T.poise ? .8 : 1), (e.vz + Math.cos(a) * push) * wt, e.T.poise ? 1.4 : 2.6); }
  after(() => { const p = e.h.rd && e.h.rd.R ? e.h.rd.R.pel.p : e; surfaceFx(p.x, p.z, e.T.poise ? 2 : 1); shake(e.T.poise ? .3 : .12); tone(e.T.poise ? 55 : 80, .2, 'sine', .14, -30); }, e.T.poise ? 520 : 380);
  lastBlow(e);
}
function hurtPlayer(dmg, fx_, fz) {
  if (player.inv > 0 || player.state === 'down' || G.cut) return false;
  if (player.state === 'dodge') return false;
  if (HB && SAVE.plate) dmg = Math.round(dmg * .75);
  player.h.faceHurt = G.t + .7; if (dmg >= 12) after(() => bark('hit', .55), 600);
  player.hp -= dmg; player.lastHurt = G.t; player.h.reg.flash = 1; hitFrom(fx_ || 0, fz || 0); buzz(dmg > 15 ? 60 : 30); SFX.hurt(); shake(.3); hitstop(.05);
  $('flash').style.opacity = .28; setTimeout(() => $('flash').style.opacity = 0, 90);
  player.vx += fx_ * 4; player.vz += fz * 4; player.inv = .35;
  if (player.hp <= 0 && HB && (SAVE.tug || {}).medbay && !G.revived) { G.revived = true; player.hp = 40; say('The med-bay stim hits like a slammed door. I\'m up. I\'m not happy about it.'); hint('Med bay revive used', 3); }
  if (player.hp <= 0) { player.hp = 0; playerDown(); } else if (player.state === 'idle' || player.state === 'run') { player.state = 'hit'; player.st = 0; player.dur = .36; } /* long enough to settle back into guard; a dodge comes out of it after .15 s */
  return true;
}
function nearestEnemy(range, arc = Math.PI) {
  let best = null, bd = range;
  for (const e of enemies) { if (!e.alive) continue; const dx = e.x - player.x, dz = e.z - player.z, d = Math.hypot(dx, dz);
    if (d < bd && Math.abs(angDiff(player.yaw, Math.atan2(dx, dz))) < arc) { bd = d; best = e; } }
  return best;
}

// ---------------------------------------------------------------- player actions
const ACTIONS = {
  jab: { dur: .32, hit: .11, dmg: 9, reach: 1.55, push: 2.5, up: 0 }, /* jab and cross keep him on his feet: any lift and he glides off on the air and the knee that ends the chain misses */
  cross: { dur: .36, hit: .13, dmg: 11, reach: 1.6, push: 3.5, up: 0 },
  knee: { dur: .5, hit: .2, dmg: 20, reach: 1.45, push: 7, up: 3.5 },
  shove: { dur: .5, hit: .15, dmg: 6, reach: 1.7, push: 13, up: 1.5 },
  throw: { dur: .55, hit: .24, dmg: 8 },
  counter: { dur: .5, hit: .12, dmg: 16 }, /* a beat longer so the slip reads before the uppercut; contact stays at .24 of it */
  takedown: { dur: .62, hit: .3, dmg: 45 },
  heavy: { dur: .55, hit: .23, dmg: 30, reach: 1.95, push: 14, up: 2.8 },
  grapple: { dur: .5, hit: .16, dmg: 4 },
};
// who her next strike goes to: the one the stick points at, if there is one; otherwise whoever's nearest in front of her.
// The ring on the floor is drawn from this same choice, so the one marked is the one she hits.
const STRIKE_RANGE = 3.7, HOLD_HEAVY = .3, HEAVY_READY = .25, BUF_T = .3;
function strikeTarget() {
  const P = player; let best = 1e9, t = null;
  for (const e of enemies) { if (!e.alive || e.fled) continue; const dx = e.x - P.x, dz = e.z - P.z, d = Math.hypot(dx, dz); if (d > STRIKE_RANGE || d < .01) continue;
    let s = d; if ((P.wishM || 0) > .3) { const al = (dx * P.wishX + dz * P.wishZ) / d; if (al < -.25) s += 3; else s -= al * 1.8; }
    else if (Math.abs(angDiff(P.yaw, Math.atan2(dx, dz))) > 1.9) s += 2;
    if (e === P.face) s -= .5; /* the one she's already squared up to (08b), so the choice doesn't flicker between two at the same distance */
    if (s < best) { best = s; t = e; } }
  return t;
}
function startAction(name, forced) {
  player.state = name; player.st = 0; player.dur = ACTIONS[name] ? ACTIONS[name].dur : .4; player.hitDone = false; player.hold = null; player.landed = false; player.lunge = 0; SFX.swing();
  let t = forced || strikeTarget(); const P = player;
  if (t) player.yaw = Math.atan2(t.x - player.x, t.z - player.z);
  if (forced) { player.vx *= .2; player.vz *= .2; holdStart(player, forced, player.special || name); return; }
  // and she closes the gap: a short lunge that lands her just inside reach as the blow lands (further for a strike thrown from a sprint).
  // It is walked out by distance, not time (see lungeStep), so it neither falls short on a slow frame nor slides past him on a fast one.
  const f = facingVec(player.yaw), d = t ? Math.hypot(t.x - P.x, t.z - P.z) : 0, reach = (ACTIONS[name] && ACTIONS[name].reach) || 1.5;
  const hitT = (ACTIONS[name] && ACTIONS[name].hit) || .12, land = reach - .35, gap = t ? Math.min(P.runHit ? 3 : 2.2, Math.max(0, d - land)) : 0;
  if (gap > .05) { P.lunge = gap + .3; P.lungeV = gap / hitT * 1.15; P.lungeTo = t; P.lungeLand = land; P.vx = P.vz = 0; }
  else { player.vx = player.vx * .3 + f[0] * (P.runHit ? 9 : 2.2); player.vz = player.vz * .3 + f[1] * (P.runHit ? 9 : 2.2); }
}
// one frame of the lunge, run before the blow is checked: she steps toward him (following him if he moves) and stops at the
// distance she meant to strike from, never past it. At an even pace she is there by the contact frame at any frame rate.
function lungeStep(dt) {
  const P = player; if (!(P.lunge > 0)) return;
  const t = P.lungeTo; let ux = Math.sin(P.yaw), uz = Math.cos(P.yaw), need = P.lunge;
  if (t && t.alive) { const ex = t.x - P.x, ez = t.z - P.z, d = Math.hypot(ex, ez) || 1; ux = ex / d; uz = ez / d; need = Math.min(P.lunge, Math.max(0, d - P.lungeLand)); P.yaw = Math.atan2(ux, uz); }
  const step = Math.min(need, P.lungeV * dt); if (step > 0) moveCircle(P, ux * step, uz * step, .38);
  P.lunge -= step; P.vx = P.vz = 0;
  if (need - step < .01 || P.lunge < .01) { P.lunge = 0; P.vx = ux * 1.2; P.vz = uz * 1.2; } // arrived: a little follow-through, then her feet take it
}
// is there a wall (or a crate, or a wreck) right behind this one, from where she's standing?
function wallBehind(e) { const dx = e.x - player.x, dz = e.z - player.z, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d;
  return !inWalk(e.x + ux * .9, e.z + uz * .9, .3) || !inWalk(e.x + ux * 1.4, e.z + uz * 1.4, .3); }
function specialMove(sp, t, f) {
  if (sp === 'wallslam') { // she drives them back into the wall: the wall does the work
    damageEnemy(t, 26, f[0] * 2, f[1] * 2, .4, 'heavy'); if (t.alive) { t.state = 'stagger'; t.st = -1.1; } SFX.clang(); shake(.4); debris(t.x + f[0] * .5, 1.2, t.z + f[1] * .5, 8, 0x8a8a8a, 4); puff(t.x + f[0] * .6, 1.3, t.z + f[1] * .6, DUST, 5, .8, .9, .5);
    if (!G.slamQuip) { G.slamQuip = true; say('Walls are just very patient people who agree with me.'); } else after(() => bark('wall', .4), 600); return true; }
  if (sp === 'disarm') { // inside the swing, a twist of the wrist, and his bar is hers
    damageEnemy(t, 10, f[0] * 4, f[1] * 4, .6, 'counter'); t.disarmed = true; t.T = { ...t.T, weapon: 'none', dmg: Math.round(t.T.dmg * .55), ranged: false, reach: 1.4 };
    if (t.h.hand) t.h.hand.children.forEach(c => { if (c.isMesh) c.visible = false; }); if (t.alive) { t.state = 'stagger'; t.st = -.7; } SFX.clang(); hitstop(.12);
    armPlayer(); if (!G.disarmQuip) { G.disarmQuip = true; say('Thank you. I\'ll look after it.', 'I won\'t.'); } return true; }
  if (sp === 'reversal') { // he charges, she steps off the line and helps: he keeps going, faster, into whatever's there
    const k = Math.hypot(t.vx, t.vz) || 1; t.vx = t.vx / k * 18; t.vz = t.vz / k * 18; damageEnemy(t, 12, 0, 0, .3, 'throw'); t.thrown = true; hitstop(.1); shake(.3);
    if (!G.revQuip) { G.revQuip = true; say('He wanted to go somewhere fast. I just agreed with him.'); } return true; }
  return false;
}
// a taken bar: her strikes hit harder for a while, until she's hit hard or it's been long enough
function armPlayer() {
  const P = player; P.armedT = 14; if (P.bar) return;
  const hand = P.h.vrm ? P.h.vrm.humanoid.getRawBoneNode('rightHand') : P.h.hand; if (!hand) return;
  P.bar = new THREE.Mesh(new THREE.BoxGeometry(.045, .045, .8), new THREE.MeshStandardMaterial({ color: 0x3a3c40, roughness: .5, metalness: .8 })); P.bar.position.set(0, -.05, P.h.vrm ? -.25 : .28); hand.add(P.bar);
}
function resolveHit(name) {
  const A = ACTIONS[name], f = facingVec(player.yaw); let any = false; swingArc(name);
  // special moves act on the one opponent she chose
  const t = player.target, sp = player.special; player.special = null;
  if (sp && t && t.alive && specialMove(sp, t, f)) return;
  if (name === 'throw') {
    if (t && t.alive) { damageEnemy(t, A.dmg, f[0] * 17, f[1] * 17, 2.6, 'throw'); t.thrown = true; t.state = 'stagger'; t.st = -.4; hitstop(.08); shake(.25);
      if (!G.throwQuip) { G.throwQuip = true; say('Momentum is just a promise somebody else has to keep.'); } else after(() => bark('throw', .35), 600); }
    return;
  }
  if (name === 'counter') {
    if (t && t.alive) { damageEnemy(t, A.dmg, f[0] * 7, f[1] * 7, 1.5, 'counter'); if (t.alive) { t.state = 'stagger'; t.st = -.6; } hitstop(.14); shake(.2); player.openT = G.t + 1.4;
      if (!G.counterQuip) { G.counterQuip = true; say('They always wind up. I never do.'); } }
    return;
  }
  if (name === 'grapple') {
    if (t && t.alive) { const dx = player.x - t.x, dz = player.z - t.z, d = Math.hypot(dx, dz) || 1;
      const line = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, d, 4), new THREE.MeshBasicMaterial({ color: 0xffe0a0 })); line.position.set((player.x + t.x) / 2, 1.2, (player.z + t.z) / 2); line.lookAt(t.x, 1.2, t.z); line.rotateX(Math.PI / 2); scene.add(line); after(() => scene.remove(line), 220);
      damageEnemy(t, ACTIONS.grapple.dmg, dx / d * 15, dz / d * 15, 1.4, 'grapple'); t.thrown = true; if (t.alive) { t.state = 'stagger'; t.st = -.5; } tone(900, .15, 'square', .04, -600);
      if (!G.grappleQuip) { G.grappleQuip = true; say('Come here. No, closer. Mind the acid.'); } }
    return;
  }
  if (name === 'takedown') {
    if (t && t.alive) { damageEnemy(t, A.dmg, f[0] * 4, f[1] * 4, 0, 'takedown') /* driven down and back, not up in the air */; hitstop(.16); shake(.45); spark(t.x, 1, t.z, 0xffd080, 16, 6); }
    return;
  }
  for (const e of enemies) {
    if (!e.alive || yGap(e) > 1.7) continue; const dx = e.x - player.x, dz = e.z - player.z, d = Math.hypot(dx, dz);
    if (d > A.reach * (e.T.scale || 1) || Math.abs(angDiff(player.yaw, Math.atan2(dx, dz))) > 1.1) continue;
    const air = G.zeroG ? 2.5 : 1;
    damageEnemy(e, A.dmg * (player.armedT > 0 ? 1.45 : 1) * (player.hp < 30 && skillHas('nothing') ? 1.25 : 1) * (G.t < (player.openT || 0) ? 1.5 : 1) * (player.runHit ? 1.3 : 1), f[0] * A.push * air, f[1] * A.push * air, A.up * air, name); any = true;
  }
  if (name === 'shove') for (const c of crates) {
    const dx = c.x - player.x, dz = c.z - player.z, d = Math.hypot(dx, dz);
    if (d < 1.6 && Math.abs(angDiff(player.yaw, Math.atan2(dx, dz))) < .9) { c.vx = f[0] * 11; c.vz = f[1] * 11; c.vy = G.zeroG ? 2 : 1.2; SFX.clang(); any = true; G.kicked = true; }
  }
  if (any) shake(name === 'knee' ? .2 : name === 'heavy' ? .28 : name === 'cross' ? .12 : .08); // the pause comes from hitFeel, by weight
  else SFX.whiff(name === 'heavy' || name === 'knee'); // a miss is air: no thump, no pause, and (see the chain) no early follow-up
  player.landed = any;
}
function playerDown() { player.state = 'down'; player.st = 0; G.input = false; tgtRing.visible = false; rdStart(player.h, player.vx * .5, 1.5, player.vz * .5, 1.5); const dl = DOWN_LINES[(Math.random() * DOWN_LINES.length) | 0]; setTimeout(() => { $('deadline').textContent = dl; $('dead').hidden = false; }, 1600); }
// what she thinks on the floor: her father's line first among them (hands, clip, breath), never a count
const DOWN_LINES = ['Hands. Clip. Breath. Then get up.', 'The floor has a point. I don\'t have to agree with it.', 'Somebody is going to write this down wrong.', 'Not here. Not like this. Up.'];
// knocked flat (a charge, a sprint into a wall): limp, tumble, then get up the way she landed
function playerKnockdown(vx, vz) {
  const p = player; if (p.state === 'down' || p.state === 'ragdoll') return;
  after(() => bark('bonk'), 2600); p.state = 'ragdoll'; p.st = 0; p.vx = p.vz = 0; p.inv = 9; SFX.big(); shake(.4); rdStart(p.h, vx, 2.2, vz, 3); puff(p.x, .4, p.z, DUST, 4, .7, .7, .6); debris(p.x, 1, p.z, 3);
}

// ---------------------------------------------------------------- holds: the moves that take two people
// Throw, wall slam, counter, disarm, reversal and takedown each have one man on the other end. This part puts the two of
// them in the same place at the same time: it walks her in to arm's length by the contact frame (holdStep), sets her hands
// on him (gripHands) and gives him a body that answers: held, hauled, thrown and rolling, flat against the wall, reeling
// (vicPose). Damage and the frame it lands on stay in ACTIONS and resolveHit (16); what she does with her own body stays in
// FMOVES/FSPECIAL (08). hitReact (15) calls vicTick after the enemy's own pose each frame, so this has the last word on him.
const HOLD = { counter: .8, disarm: .74, takedown: .62, wallslam: .64, throw: .62 }; // centre to centre at contact, metres, for a man her size
const REV = { reach: 5.2, side: .6, push: 18, carry: .34, stumble: .55 }; // reversal: how far off a charge can be met (13 m/s, so .3 s before he's on her), how far off his line she steps, how fast he leaves and for how long (the wall may have him first), how long he's off balance after
const chargeOf = e => e.chg || (HB && HBS.boss === e ? HBS.chg : null), chargeEnd = e => (e.chg && SAVE.scanner ? 1.2 : .85) + .5; // the running charge (34) and the second it ends on
const hsm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const hbell = (a, b, c, d, x) => hsm(a, b, x) * (1 - hsm(c, d, x)); // up between a and b, down between c and d
// is this one's charge coming at her?
function chargeAtHer(e) { if (!e.charging) return false; const v = Math.hypot(e.vx, e.vz) || 1, dx = player.x - e.x, dz = player.z - e.z, al = (dx * e.vx + dz * e.vz) / v; return al > .3 && Math.abs(dx * e.vz - dz * e.vx) / v < 1.6; }
// she's committed to a move on this one
function holdStart(p, t, k) { p.hold = null; if (k === 'grapple') return;
  const dx = t.x - p.x, dz = t.z - p.z, d = Math.hypot(dx, dz) || 1, H = p.hold = { k, t, state: p.state, fx: dx / d, fz: dz / d };
  p.vx = p.vz = 0;
  if (k === 'reversal') { const v = Math.hypot(t.vx, t.vz) || 1; H.cx = t.vx / v; H.cz = t.vz / v; // his line; she goes to whichever side of it she's already on, or her left
    const off = (p.x - t.x) * H.cz - (p.z - t.z) * H.cx, lx = Math.cos(p.yaw), lz = -Math.sin(p.yaw), left = lx * H.cz - lz * H.cx > 0 ? 1 : -1;
    let s = Math.abs(off) > .2 ? Math.sign(off) : left; const lat = REV.side * (1 + (t.T.scale || 1)) / 2, free = s => inWalk(p.x + H.cz * (s * lat - off), p.z - H.cx * (s * lat - off), .38);
    if (!free(s) && free(-s)) s = -s; H.off = s * lat; return; }
  t.vic = vicNew(t, k); // from here on he's part of it
  if (k === 'wallslam') { let s = 0; while (s < 1.5 && inWalk(t.x + H.fx * (s + .04), t.z + H.fz * (s + .04), .3)) s += .04; H.x0 = t.x; H.z0 = t.z; H.run = s; } }
// before the blow is checked each frame: close the distance, carry him with her
function holdStep(p, dt) {
  for (const e of enemies) if (e.vic && e.vic.k === 'helped' && e.charging) { e.vx = e.vic.cx * REV.push; e.vz = e.vic.cz * REV.push; } // helped on his way: his own charge would hold him to 13
  const H = p.hold; if (!H) return; const t = H.t, A = ACTIONS[p.state];
  if (!A || p.state !== H.state) { p.hold = null; return; }
  if (p.hitDone) { if (H.k === 'wallslam' && p.st > A.hit + .16) { p.vx = -H.fx * 1.7; p.vz = -H.fz * 1.7; } /* and steps off him */ if (H.k === 'reversal') p.yaw += angDiff(p.yaw, Math.atan2(H.cx, H.cz)) * (1 - Math.exp(-9 * dt)); return; } // she turns to watch him go
  if (!t.alive) { p.hold = null; return; }
  if (H.k === 'reversal') { const dx = t.x - p.x, dz = t.z - p.z, al = -(dx * H.cx + dz * H.cz), v = Math.hypot(t.vx, t.vz), arr = Math.max(0, (al - .34) / Math.max(4, v)), off = (p.x - t.x) * H.cz - (p.z - t.z) * H.cx, need = H.off - off, step = need * Math.min(1, dt / Math.max(dt, arr));
    moveCircle(p, H.cz * step, -H.cx * step, .38); p.yaw += angDiff(p.yaw, Math.atan2(dx, dz)) * (1 - Math.exp(-24 * dt)); p.inv = Math.max(p.inv, .35);
    if (!t.charging) { if (Math.hypot(dx, dz) > 1.6) { p.state = 'idle'; p.special = null; p.hold = null; } return; } // he pulled up short: nothing to help along
    const c = chargeOf(t); if (c) c.t = Math.min(c.t, chargeEnd(t) - .1); // a charge that would have died a stride short of her still gets there
    if (arr > A.hit - p.st) p.st = Math.min(p.st, Math.max(0, A.hit - arr)); return; } // she waits for him: the blow lands as he comes level
  if (t.state === 'windup') t.st = Math.min(t.st, t.T.windup - .02); // too late to finish that swing
  t.vx = t.vz = 0;
  const D = HOLD[H.k] * (1 + (t.T.scale || 1)) / 2, u = clamp(p.st / A.hit, 0, 1), rem = Math.min(1, dt / Math.max(dt, A.hit * (H.k === 'wallslam' ? .4 : .9) - p.st + dt)); // on him by the contact frame (sooner for the wall: she has to push)
  if (H.k === 'throw') { // drawn in and round to her right as she winds, then across her as her hips come through
    const off = -.7 * hsm(0, .35, u) + .8 * hsm(.4, 1, u), f = facingVec(p.yaw + off), d = lerp(Math.hypot(t.x - p.x, t.z - p.z), D, Math.min(1, dt * 22));
    const nx = p.x + f[0] * d, nz = p.z + f[1] * d; moveCircle(t, (nx - t.x) * Math.min(1, dt * 26), (nz - t.z) * Math.min(1, dt * 26), .3); return; }
  if (H.k === 'wallslam') { const s = H.run * Math.pow(hsm(.2, 1.12, u), 1.15) / Math.pow(hsm(.2, 1.12, 1), 1.15), nx = H.x0 + H.fx * s, nz = H.z0 + H.fz * s; if (inWalk(nx, nz, .28)) { t.x = nx; t.z = nz; } } // driven back, faster and faster
  const dx = t.x - p.x, dz = t.z - p.z, d = Math.hypot(dx, dz) || 1, st = (d - D) * rem; p.yaw = Math.atan2(dx, dz); moveCircle(p, dx / d * st, dz / d * st, .38);
}
// ---- the other body. v: { k: which move, ph: held|after, t: seconds in this phase, u: progress to contact, cur: his pose, th: how far he's tipped }
const vicCopy = c => { const o = {}; for (const k in c) o[k] = Array.isArray(c[k]) ? c[k].slice() : c[k]; return o; };
function vicSet(dst, src) { for (const k in src) { if (Array.isArray(src[k])) for (let i = 0; i < 3; i++) dst[k][i] = src[k][i]; else dst[k] = src[k]; } }
function vicNew(e, k, ph = 'held') { const o = e.vic; return { k, ph, t: 0, u: 0, th: o ? o.th : e.h.tilt.rotation.x, lift: o ? o.lift : 0, step: 0, cur: vicCopy(e.h.cur), r: e.react }; }
// arms, legs and trunk by name; anything left out hangs straight
function vicMake(o) { const p = ZERO(); for (const k in o) p[k] = typeof p[k] === 'number' ? o[k] : Array.isArray(o[k]) ? o[k] : [o[k], 0, 0]; return p; }
const vicMix = (a, b, w) => { const o = {}; for (const k in a) o[k] = Array.isArray(a[k]) ? a[k].map((v, i) => lerp(v, b[k][i], w)) : lerp(a[k], b[k], w); return o; };
const VIC = {
  stand: { lArm: [-.5, 0, .2], rArm: [-.5, 0, -.2], lFore: -1.5, rFore: -1.5, spine: [.12, .1, 0], lLeg: [-.18, 0, .06], rLeg: [.16, 0, -.06], lKnee: .25, rKnee: .3, crouch: .05 },
  reel: { lArm: [.15, 0, .75], rArm: [-.1, 0, -.85], lFore: -.75, rFore: -.6, spine: [-.34, .12, .08], head: [-.4, .1, 0], lLeg: [-.34, 0, .1], rLeg: [.34, 0, -.1], lKnee: .3, rKnee: .5, crouch: .09 },
  fold: { lArm: [-.55, 0, -.12], rArm: [-.55, 0, .12], lFore: -1.5, rFore: -1.5, spine: [.62, 0, 0], head: [.4, 0, 0], lLeg: [-.5, 0, .1], rLeg: [-.1, 0, -.1], lKnee: .7, rKnee: .75, crouch: .16 },
  pitch: { lArm: [-1.0, 0, .55], rArm: [-1.1, 0, -.45], lFore: -.5, rFore: -.5, spine: [.6, 0, .06], head: [-.1, 0, 0], lLeg: [-.6, 0, .06], rLeg: [.4, 0, -.06], lKnee: .75, rKnee: .5, crouch: .13 },
  caught: { lArm: [-.5, 0, .45], rArm: [-1.72, 0, .16], lFore: -1.0, rFore: -.3, spine: [.2, .3, 0], head: [.05, 0, 0], lLeg: [-.4, 0, .06], rLeg: [.24, 0, -.06], lKnee: .42, rKnee: .3, crouch: .08 },
  twisted: { lArm: [.1, 0, .6], rArm: [-1.0, 0, .75], lFore: -.7, rFore: -.15, spine: [.62, .62, -.2], head: [.25, -.3, 0], lLeg: [-.55, 0, .1], rLeg: [.05, 0, -.14], lKnee: .85, rKnee: .7, crouch: .2 },
  swing: { lArm: [-.3, 0, .4], rArm: [-1.9, 0, -.15], lFore: -1.1, rFore: -.6, spine: [.14, .25, 0], head: [.05, 0, 0], lLeg: [-.4, 0, .06], rLeg: [.24, 0, -.06], lKnee: .4, rKnee: .3, crouch: .07 },
  driven: { lArm: [-1.15, 0, .35], rArm: [-1.15, 0, -.35], lFore: -.9, rFore: -.9, spine: [.1, 0, 0], head: [.25, 0, 0], lLeg: [-.5, 0, .1], rLeg: [-.3, 0, -.1], lKnee: .25, rKnee: .5, crouch: .08 },
  splat: { lArm: [.18, 0, 1.0], rArm: [.18, 0, -1.0], lFore: -.45, rFore: -.45, spine: [-.06, 0, 0], head: [-.42, .1, 0], lLeg: [-.16, 0, .14], rLeg: [-.1, 0, -.14], lKnee: .2, rKnee: .2, crouch: .03 },
  slump: { lArm: [.0, 0, .35], rArm: [-.1, 0, -.3], lFore: -.35, rFore: -.5, spine: [.2, .05, .1], head: [.55, -.15, .12], lLeg: [-.85, 0, .16], rLeg: [-.7, 0, -.16], lKnee: 1.15, rKnee: 1.05, crouch: .24 },
  hauled: { lArm: [-1.3, 0, .2], rArm: [-1.2, 0, -.05], lFore: -.7, rFore: -.6, spine: [.3, .1, -.2], head: [.2, 0, 0], lLeg: [-.35, 0, .2], rLeg: [.1, 0, .1], lKnee: .4, rKnee: .7, crouch: .05 },
  flung: { lArm: [-1.55, 0, .7], rArm: [-1.35, 0, -.8], lFore: -.5, rFore: -.35, spine: [.35, 0, 0], head: [.45, 0, 0], lLeg: [-1.05, 0, .2], rLeg: [-.6, 0, -.16], lKnee: .55, rKnee: .7, crouch: 0 },
  tuck: { lArm: [-1.0, 0, .3], rArm: [-1.0, 0, -.3], lFore: -1.7, rFore: -1.7, spine: [1.25, 0, 0], head: [.8, 0, 0], lLeg: [-2.0, 0, .1], rLeg: [-1.85, 0, -.1], lKnee: 2.2, rKnee: 2.1, crouch: .35 },
  low: { lArm: [-.5, 0, .3], rArm: [-.75, 0, -.25], lFore: -.5, rFore: -.5, spine: [.7, 0, 0], head: [-.1, 0, 0], lLeg: [-1.2, 0, .12], rLeg: [-.4, 0, -.12], lKnee: 1.35, rKnee: 1.45, crouch: .3 },
  bowed: { lArm: [-1.25, 0, .3], rArm: [-1.25, 0, -.3], lFore: -.8, rFore: -.8, spine: [.5, 0, 0], head: [.2, 0, 0], lLeg: [-.1, 0, .12], rLeg: [.1, 0, -.12], lKnee: .3, rKnee: .3, crouch: .08 },
};
for (const k in VIC) VIC[k] = vicMake(VIC[k]);
// what he's doing now: sets v.th and v.lift, returns the pose (or null when it's over)
function vicPose(e, v, dt) { const V = VIC, m = vicMix, u = v.u, t = v.t, spd = Math.hypot(e.vx, e.vz), left = .4 - e.st; // left: seconds of stagger still to go
  v.rate = 30; let th = 0, lift = 0, p;
  if (v.ph === 'held') {
    if (v.k === 'throw') { th = -.4 * hsm(.55, 1, u); lift = .16 * hsm(.55, 1, u); p = m(V.driven, V.hauled, hsm(.1, .5, u)); }
    else if (v.k === 'wallslam') { th = -.16 * hbell(.2, .5, .9, 1, u); p = V.driven; }
    else if (v.k === 'takedown') { v.rate = 22; th = -.12 * hsm(.8, 1, u); p = m(V.reel, V.bowed, hsm(.45, .95, u)); }
    else p = v.k === 'disarm' ? V.caught : V.swing;
    v.thR = 30; }
  else if (v.k === 'throw') { // off his feet and away on his back; when he comes down he goes over his shoulders and up into a crouch
    if (v.land === undefined && (t > .5 || t > .12 && e.y <= .01)) v.land = t;
    if (v.land === undefined) { th = -1.35 * hsm(0, .2, t) - .4 * (1 - hsm(0, .2, t)); lift = .16 * (1 - hsm(0, .2, t)); p = V.flung; }
    else { const r = (t - v.land) / .36; if (r > 1 && (left < .02 || r > 2)) return null; th = -lerp(1.35, Math.PI * 2, clamp(r, 0, 1)); p = r < .55 ? m(V.flung, V.tuck, hsm(0, .3, r)) : m(m(V.tuck, V.low, hsm(.55, .95, r)), V.stand, hsm(1.05, 1.9, r)); }
    v.thR = 0; }
  else if (v.k === 'wallslam') { if (left < .02) return null; // the wall holds him up, then it doesn't; he gets his legs back at the end
    p = m(m(V.splat, V.slump, hsm(.14, .5, t)), V.stand, 1 - hsm(.05, .42, left)); v.rate = t < .14 ? 45 : 14; v.thR = 30; }
  else if (v.k === 'disarm') { if (left < .02) return null; // hauled down by the wrist, then loose and stumbling
    p = m(m(V.twisted, m(V.stand, V.reel, .4), hsm(.2, .45, t)), V.stand, 1 - hsm(.05, .4, left)); v.rate = t < .2 ? 26 : 13; v.thR = 20; }
  else if (v.k === 'helped') { const run = e.charging || t < .06; if (!run && !v.over) v.over = t; // pitched forward and running to stay under it, then the stumble
    if (!run && (left < .02 || e.state !== 'stagger')) return null;
    if (run) { v.step += dt * 21; const s = Math.sin(v.step), c = Math.cos(v.step); p = vicCopy(V.pitch); p.lLeg[0] = -.35 - .8 * s; p.rLeg[0] = -.35 + .8 * s; p.lKnee[0] = .6 + .6 * c; p.rKnee[0] = .6 - .6 * c; p.lArm = [-.9 + 1.1 * s, 0, .8]; p.rArm = [-.9 - 1.1 * s, 0, -.8]; th = .16; }
    else p = m(m(V.pitch, V.low, hsm(0, .2, t - v.over)), V.stand, 1 - hsm(.03, .32, left));
    v.rate = 22; v.thR = 16; }
  else { if (left < .02 || e.state !== 'stagger') return null; // everything else that rocks him: back if it came from the front, forward if it came from behind, folded if it went in low
    const A = v.part === 'mid' ? V.fold : v.fwd > .3 ? V.pitch : V.reel, w = v.w * hsm(0, .05, t) * (1 - .5 * hsm(.18, .6, t)); p = m(V.stand, A, w * hsm(.0, .3, left)); v.rate = t < .1 ? 34 : 15; v.thR = 18; lift = 0;
    if (v.k === 'counter') { const c = 1 - hsm(.12, .4, t); p.head[0] -= .3 * c; p.spine[0] -= .12 * c; } }
  if (v.ph === 'after' && !['throw', 'helped'].includes(v.k) && spd > .8 && e.y < .1) { // his feet go with him: short quick steps the way he's being sent
    v.step += dt * (6 + spd * 2.2); const a = Math.min(.55, .12 + spd * .08), s = Math.sin(v.step), c = Math.cos(v.step), g = (v.fwd > 0 ? 1 : -1); p.lLeg[0] += a * s * g; p.rLeg[0] -= a * s * g; p.lKnee[0] += Math.max(0, c) * a; p.rKnee[0] += Math.max(0, -c) * a; }
  v.th = v.thR ? damp(v.th, th, v.thR, dt) : th; v.lift = lift;
  return p; }
// lay the figure so that its lowest point is on the floor (or at y), however it's tipped; tipping goes round the hips
// points on a body and how far each stands off its joint (model units): enough to keep a lying or falling figure on the deck
const BODYPTS = [['head', .13], ['chest', .15], ['spine', .14], ['hips', .13], ['lKnee', .07], ['rKnee', .07], ['lAnkle', .07], ['rAnkle', .07], ['lToe', .04], ['rToe', .04], ['lFore', .06], ['rFore', .06], ['lWrist', .05], ['rWrist', .05]];
function bodyOnFloor(h, th, y) { const hh = FIG.hip - h.cur.crouch; h.tilt.rotation.x = th; h.tilt.position.set(0, 0, 0); h.tilt.position.z = -hh * Math.sin(th); h.root.updateMatrixWorld(true);
  let lo = 9; for (const [k, r] of BODYPTS) { const o = h.parts[k]; if (!o) continue; o.getWorldPosition(_hA); const b = _hA.y - (k.endsWith('Ankle') ? .085 : r) * h.scale; if (b < lo) lo = b; }
  h.tilt.position.y = (y - lo) / h.scale; }
const _hA = new THREE.Vector3(), _hB = new THREE.Vector3(), _hC = new THREE.Vector3(), _hT = new THREE.Vector3(), _hQ = new THREE.Quaternion(), _hR = new THREE.Quaternion(), _hI = new THREE.Quaternion();
function vicEnd(e) { e.vic = null; if (Math.abs(e.h.tilt.rotation.x) > Math.PI) e.h.tilt.rotation.x += Math.PI * 2; e.h.tilt.position.set(0, 0, 0); }
// after his own pose each frame (from hitReact, 15)
function vicTick(e, dt) { const P = player, H = P.hold, mine = H && H.t === e && P.state === H.state; let v = e.vic;
  if (!e.alive) { if (v) e.vic = null; if (mine) gripHands(P, e, P.hitDone ? (P.st - ACTIONS[P.state].hit) : 0, 1, P.hitDone); return; }
  if (v && v.ph === 'held') { if (!mine) { vicEnd(e); v = null; } // she was knocked off it
    else if (P.hitDone) { v = e.vic = Object.assign(vicNew(e, v.k, 'after'), { cur: v.cur, th: v.th, lift: v.lift, r: e.react, w: 1, part: '', fwd: -1 }); } }
  if (mine && H.k === 'reversal' && P.hitDone && !H.sent) { H.sent = true; const c = chargeOf(e); if (c) c.t = Math.min(c.t, chargeEnd(e) - REV.carry); v = e.vic = Object.assign(vicNew(e, 'helped', 'after'), { cx: H.cx, cz: H.cz }); }
  if (v && v.k === 'helped' && !e.charging && !v.over && (e.state === 'idle' || e.state === 'windup' && e.st < .06) && v.t > .06) { e.state = 'stagger'; e.st = .4 - REV.stumble; } // nothing in the way: he runs himself out and has to find his feet
  if (e.state === 'stagger' && e.react && (!v || v.ph === 'after' && v.r !== e.react && !(v.k === 'throw' && v.land === undefined && e.react.part !== 'wall'))) { // a fresh blow
    const s = Math.hypot(e.vx, e.vz) || 1, wall = e.react.part === 'wall', th = v ? v.th : 0; v = e.vic = Object.assign(vicNew(e, wall ? 'wallslam' : 'reel', 'after'), v ? { cur: v.cur, th } : {}, { w: .45 + .55 * e.react.w, part: e.react.part, fwd: (e.vx * Math.sin(e.yaw) + e.vz * Math.cos(e.yaw)) / s, r: e.react }); if (v.th < -Math.PI) v.th += Math.PI * 2; }
  if (!v) return;
  if (e.state === 'float') { vicEnd(e); return; }
  v.t += dt; v.u = v.ph === 'held' ? clamp(P.st / ACTIONS[P.state].hit, 0, 1) : 1;
  const p = vicPose(e, v, dt); if (!p) { vicSet(e.h.cur, v.cur); vicEnd(e); return; }
  vicSet(e.h.cur, v.cur); e.h.pose(poseDetail(p, { state: 'hit', t: G.t + e.x, weapon: !e.disarmed && (e.T.weapon || 'none') !== 'none' }), v.rate, dt); v.cur = vicCopy(e.h.cur);
  if (v.k === 'helped') { e.yaw = Math.atan2(v.cx, v.cz); e.h.root.rotation.y = e.yaw; }
  bodyOnFloor(e.h, v.th, e.y + v.lift);
  if (mine) gripHands(P, e, v.t, v.u, v.ph === 'after'); }
// ---- her hands on him. Two bones to a point on his body: the shoulder and elbow the pose chose stay, the hand goes where it should.
// Each entry: her hand, the joint of his it goes to, the place on it, and how much of it is hers to move (u: progress to contact, a: seconds after)
const GRIPS = {
  counter: [['r', 'head', [0, -.03, .13], (u, a) => a < 0 ? hsm(.55, 1, u) : 1 - hsm(.05, .16, a)], ['l', 'rFore', [0, -.1, .02], (u, a) => a < 0 ? .85 * hsm(.2, .8, u) : .85 * (1 - hsm(.02, .12, a))]],
  disarm: [['l', 'rFore', [0, -.1, .03], (u, a) => a < 0 ? hsm(.15, .85, u) : 1 - hsm(.16, .3, a)], ['r', 'rWrist', [0, -.02, .03], (u, a) => a < 0 ? hsm(.25, .95, u) : 1 - hsm(.2, .34, a)]],
  throw: [['l', 'rArm', [0, -.17, .05], (u, a) => a < 0 ? hsm(.05, .4, u) : 1 - hsm(.02, .12, a)], ['r', 'chest', [.07, .09, .17], (u, a) => a < 0 ? hsm(.05, .45, u) : 1 - hsm(.04, .16, a)]],
  wallslam: [['l', 'chest', [-.05, .15, .17], (u, a) => a < 0 ? hsm(.05, .35, u) : 1 - hsm(.16, .3, a)], ['r', 'chest', [.11, .02, .17], (u, a) => a < 0 ? hsm(.05, .35, u) : 1 - hsm(.16, .3, a)]],
  takedown: [['l', 'spine', [-.17, .02, -.02], (u, a) => a < 0 ? hsm(.5, .95, u) : 1 - hsm(.06, .2, a)], ['r', 'spine', [.17, .02, -.02], (u, a) => a < 0 ? hsm(.5, .95, u) : 1 - hsm(.06, .2, a)]],
  reversal: [['l', 'near', [0, -.06, -.08], (u, a) => a < 0 ? hsm(.4, .9, u) : 1 - hsm(.03, .1, a)], ['r', 'chest', [0, .08, -.16], (u, a) => a < 0 ? hsm(.4, .9, u) : 1 - hsm(.04, .12, a)]],
};
const GRIP_RD = { head: 'head', chest: 'chest', spine: 'pel' };
function gripHands(p, e, a, u, after) { const H = p.hold, L = H && GRIPS[H.k]; if (!L) return; const h = p.h, E = e.h, rd = E.rd && E.rd.on ? E.rd.R : null; h.root.updateMatrixWorld(true); H.gap = [9, 9];
  L.forEach(([side, joint, at, wt], i) => { const w = wt(u, after ? a : -1); if (w <= .01) return;
    if (rd) { const q = rd[GRIP_RD[joint] || 'chest']; _hT.copy(q.p); _hB.set(H.fz, 0, -H.fx).multiplyScalar(side === 'l' ? .16 : -.16); _hT.add(_hB); }
    else { let j = joint; if (j === 'near') { E.parts.lArm.getWorldPosition(_hA); E.parts.rArm.getWorldPosition(_hB); const c = h.root.position; j = _hA.distanceToSquared(c) < _hB.distanceToSquared(c) ? 'lArm' : 'rArm'; }
      E.parts[j].localToWorld(_hT.set(at[0], at[1], at[2])); }
    H.gap[i] = armTo(h, side, _hT, w); }); }
function armTo(h, side, T, w) { const A = h.parts[side + 'Arm'], F = h.parts[side + 'Fore'], W = h.parts[side + 'Wrist'], l1 = Math.abs(F.position.y) * h.scale, l2 = Math.abs(W.position.y) * h.scale;
  A.getWorldPosition(_hA); const d = clamp(_hA.distanceTo(T), Math.abs(l1 - l2) + .06, (l1 + l2) * .995), bend = Math.PI - Math.acos(clamp((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), -1, 1));
  F.rotation.set(lerp(F.rotation.x, -bend, w), F.rotation.y * (1 - w), F.rotation.z * (1 - w)); A.updateMatrixWorld(true);
  W.getWorldPosition(_hB).sub(_hA).normalize(); _hC.subVectors(T, _hA).normalize(); _hQ.setFromUnitVectors(_hB, _hC); _hI.identity().slerp(_hQ, w);
  A.getWorldQuaternion(_hR); _hI.multiply(_hR); A.parent.getWorldQuaternion(_hR).invert(); A.quaternion.copy(_hR.multiply(_hI)); A.updateMatrixWorld(true); return W.getWorldPosition(_hB).distanceTo(T); }
// ---- her shoes stay on the deck through every strike and hold: a toe that would go under it flattens, and what's still under lifts her.
// SOLE is where her plain guard keeps the lead shoe, so nothing shifts as a move starts or ends (move both together)
const SOLE = 0;
function shoeBoxes(h) { h.root.updateMatrixWorld(true); const o = {}, inv = new THREE.Matrix4(), M = new THREE.Matrix4(), joints = new Set(Object.values(h.parts));
  for (const k of ['lAnkle', 'rAnkle', 'lToe', 'rToe']) { const J = h.parts[k], b = new THREE.Box3(); inv.copy(J.matrixWorld).invert();
    (function walk(n) { for (const c of n.children) { if (joints.has(c)) continue; if (c.isMesh && c.geometry) { c.updateWorldMatrix(false, false); /* see tmHull, 08b */ c.geometry.computeBoundingBox(); b.union(c.geometry.boundingBox.clone().applyMatrix4(M.multiplyMatrices(inv, c.matrixWorld))); } walk(c); } })(J);
    o[k] = b.isEmpty() ? [] : [b.min.x, b.max.x].flatMap(x => [b.min.z, b.max.z].map(z => new THREE.Vector3(x, b.min.y, z))); }
  return o; }
function shoeLow(h, k) { let lo = 9; for (const c of h.shoes[k]) lo = Math.min(lo, _hA.copy(c).applyMatrix4(h.parts[k].matrixWorld).y); return lo; }
function shoesOnDeck(p) { const h = p.h; if (!h.shoes) h.shoes = shoeBoxes(h); h.root.updateMatrixWorld(true); const F = (p.visY || 0) + SOLE; let under = 0;
  for (const s of ['l', 'r']) { const A = h.parts[s + 'Ankle'], T = s + 'Toe'; let toe = shoeLow(h, T), heel = shoeLow(h, s + 'Ankle');
    if (toe < F && toe < heel) { A.rotation.x -= Math.min(.7, (Math.min(F, heel) - toe) / .2); A.updateMatrixWorld(true); toe = shoeLow(h, T); heel = shoeLow(h, s + 'Ankle'); }
    under = Math.max(under, F - Math.min(toe, heel)); }
  if (under > 0) h.tilt.position.y += under / h.scale; }
// ---- her own get-up starts where the fall left her: flat on her back (or her face), then over onto the knee the pose starts from
const GETLIE = { up: vicMake({ lArm: [-.35, 0, .5], rArm: [-.3, 0, -.45], lFore: -.7, rFore: -.9, spine: [.15, 0, 0], head: [.35, 0, 0], lLeg: [-.55, 0, .12], rLeg: [-.1, 0, -.1], lKnee: .95, rKnee: .2 }), // looking up
  dn: vicMake({ lArm: [-1.5, 0, .55], rArm: [-1.4, 0, -.6], lFore: -1.6, rFore: -1.5, spine: [-.1, 0, 0], head: [-.3, .3, 0], lLeg: [.05, 0, .12], rLeg: [.0, 0, -.12], lKnee: .15, rKnee: .4 }) }; // face down, hands by her shoulders
function getupStart(p, up) { p.fell = up ? -1 : 1; const ch = p.h.rd.R.chest.p, dx = p.x - ch.x, dz = p.z - ch.z; p.yaw = up ? Math.atan2(dx, dz) : Math.atan2(-dx, -dz); // along her own back, whichever way her legs ended up
  p.h.pose(poseDetail(vicCopy(GETLIE[up ? 'up' : 'dn']), { state: 'getup', t: G.t }), 1e4, 1); p.root.rotation.y = p.yaw; p.root.position.set(p.x, 0, p.z); bodyOnFloor(p.h, p.fell * 1.5, 0); }
const GETSIT = vicMake({ lArm: [-.9, 0, .15], rArm: [.55, 0, -.4], lFore: -.9, rFore: -.25, spine: [.42, 0, 0], head: [.15, 0, 0], lLeg: [-2.05, 0, .12], rLeg: [-1.8, 0, -.4], lKnee: 2.05, rKnee: 2.2, lAnkle: -.1, crouch: .1 }); // off her back she sits up first: one foot planted, the other shin tucked, a hand behind her
function getupPose(p, tgt, dt) { const k = clamp(p.st / p.dur, 0, 1), up = p.fell < 0, foe = k > .38 ? nearestEnemy(9) : null;
  if (foe) p.yaw += angDiff(p.yaw, Math.atan2(foe.x - p.x, foe.z - p.z)) * (1 - Math.exp(-8 * dt)); // she comes up facing whoever's nearest
  if (!p.fell || k > .5) return; const L = poseDetail(vicMix(GETLIE[up ? 'up' : 'dn'], GETSIT, up ? hsm(0, .15, k) : 0), { state: 'getup', t: G.t }), W = 1 - (up ? hsm(.2, .4, k) : hsm(.04, .34, k)), wl = up ? W : 1 - hsm(0, .1, k); // off her face the legs come under her before the back lifts
  for (const key in L) if (tgt[key] !== undefined) { const w = /Leg|Knee|Ankle|Toe/.test(key) ? wl : W; if (Array.isArray(L[key])) for (let i = 0; i < 3; i++) tgt[key][i] = lerp(tgt[key][i], L[key][i], w); else tgt[key] = lerp(tgt[key], L[key], w); } }
function getupFloor(p) { const k = clamp(p.st / p.dur, 0, 1); bodyOnFloor(p.h, p.fell < 0 ? -1.5 + 1.2 * hsm(.05, .24, k) + .3 * hsm(.22, .42, k) : (p.fell || 0) * 1.5 * (1 - hsm(.13, .48, k)), 0); }
// ---------------------------------------------------------------- encounters & story
const ENC = [];
function E(def) { ENC.push(def); return def; }
const enc = {};
if (OX) {
enc.hold1 = E({ id: 'hold1', trigger: () => player.z < -13.2 && !G.cookTalking, cp: { x: 0, z: -10 },
  spawn() { spawnEnemy('bruiser', -2.5, -21.5); spawnEnemy('bruiser', 2.5, -22); spawnEnemy('bruiser', 0, -20); },
  start() { objective('Clear ore hold one');
    say(L('HIJACKER!', 'Cordon! Told you they\'d come in the top.'), 'Outworkers. Rigger suits, cut-down pry bars, and the look of people who planned this.',
      L('DERYA~', 'Ship-wide, so everyone hears it: the Cordon is aboard. Riggers, don\'t be heroes. Commander, don\'t be you.'));
    hint(`${KEY.atk} strikes · tap it again to chain`, 6);
    after(() => hint(`${KEY.sh} near a crate kicks it into them`, 5), 9000); },
  clear() { say(countLine(this.c0, G.count), 'Hands. Clip. Breath. My father checked his line every morning for thirty years. The one morning it mattered, it had been signed off by somebody else.', L('LEDGER', 'Hatch is welded.'), L('QUILL', 'I\'ve got the cutter. Let me, Ledger.'), L('LEDGER', '...Let the boy.'));
    after(weldStart, 9000); } });
// Quill cuts the welded hatch; the hijackers in the galley come out to stop him
enc.weld = E({ id: 'weld', trigger: () => G.weld && G.weld.p > .16, cp: { x: 0, z: -20 },
  spawn() { spawnEnemy('bruiser', -5.6, -16.4).wake = .2; spawnEnemy('bruiser', -4.8, -14.6).wake = .8; spawnEnemy('bruiser', -4.4, -18).wake = 1.4; }, // already through the galley door, into the hold
  start() { galleyDoor.set(true); objective('Cover Quill while he cuts');
    say(L('HIJACKER!', 'The kid\'s cutting the hatch! Stop him!'), L('QUILL', 'Commander!'), L('TENDER', 'Keep cutting. I\'ve got your back.'));
    hint(`They're going for Quill · put yourself between them`, 5); },
  clear() { say(countLine(this.c0, G.count), 'The galley door is open. Somebody in there is crying. Not a rigger.', L('QUILL', 'Still cutting, Commander. Go.'));
    objective('The galley · the Ox\'s crew'); } });
enc.door = E({ id: 'door', trigger: () => doors.hatch1.open && player.z < -25.2, cp: { x: 0, z: -23 },
  spawn() { spawnEnemy('bruiser', 0, -32).wake = 0; spawnEnemy('bruiser', -.6, -34.5).wake = .5; spawnEnemy('bruiser', .6, -36).wake = 1.2; },
  start() { objective('Hold the pressure door');
    say(L('IDRIS~', 'Three coming up the spine at you. That pressure door is on manual.'), L('IDRIS~', 'If you shut it on someone, they\'ll remember.'));
    hint(`Stand at the panel · ${KEY.use} slams the door`, 7);
    after(() => hint(`${KEY.dg} as they swing = counter · red ring means a swing is coming`, 6), 6000); },
  clear() { say(countLine(this.c0, G.count), L('TENDER', 'Door\'s a weapon. Write that down, Quill.'), L('QUILL', 'Writing it down, Commander.'), L('LEDGER', 'He is actually writing it down.'),
      L('DERYA~', 'Three good riggers under a pressure door. You fight like your posters, Commander.')); objective('Push aft');
    setDoor('press', false); // shut while they talk; it opens on the last word
    let opened = false; const open = () => { if (opened) return; opened = true; G.quillTalked = true; setDoor('press', true); objective('Push aft · ore hold two'); }; after(open, 40000);
    after(() => say(L('QUILL', 'Commander? My mum\'s family are on the Roll. Her grandad, his mother, back to the crossing.'), L('QUILL', 'She\'ll want to know I did this properly.'), L('TENDER', 'You\'re doing it properly.'),
      L('QUILL', 'How many boardings have you done, Commander?'), L('TENDER', 'Enough to stop liking them.'), L('QUILL', 'I\'m going to remember this one.'), { fn: open }), 3500); } });
enc.hold2 = E({ id: 'hold2', trigger: () => player.z < -30.6 && enc.door.done && G.quillTalked, cp: { x: 0, z: -28.5 }, // Quill gets his last talk before hold two, wherever she finished the door fight,
  spawn() { spawnEnemy('gunner', -3.5, -40.2); spawnEnemy('gunner', 4, -40.5); spawnEnemy('bruiser', -2, -36); spawnEnemy('bruiser', 2.5, -36.5); },
  start() {
    objective('Clear ore hold two');
    if (!G.quillDown) quillScene();
    else hint(`Dodge the shots · ${KEY.dg}`, 4);
    after(() => hint(`Staggered? ${KEY.sh} throws them · ${KEY.atk} finishes them`, 6), 14000);
  },
  clear() { say(countLine(this.c0, G.count), 'Quill is on the floor by the hatch. I don\'t say his name yet. I\'ll say it at the Roll, where it goes.',
      L('LEDGER', 'I\'ll stay with him, Commander.'), L('TENDER', 'Stay with him.'));
    after(() => { say(L('IDRIS~', 'Tender. The hatch aft is welded from the far side. Real weld. Not a kid with a cutter.'), L('SANTOS~', 'There\'s an EVA lock on hold two\'s starboard side. The long way round, over her back.'),
      L('TENDER', 'Outside it is.')); objective('The EVA lock · starboard side of hold two'); G.evaReady = true; }, 2500); } });
// out on the hull: riggers holding the aft lock
enc.hullfight = E({ id: 'hullfight', trigger: () => G.onHull && player.z < -37, cp: { x: 44, z: -33 },
  spawn() { spawnEnemy('bruiser', 44, -46.5).wake = .3; spawnEnemy('bruiser', 46, -48.5).wake = .8; spawnEnemy('gunner', 42.2, -52).wake = 1.2; },
  start() { objective('Riggers on the hull');
    say(L('DERYA~', 'You went outside my ship. Of course you did.'), L('HIJACKER!', 'She\'s on the spine! Mags on!'));
    hint(`Out here a ${KEY.sh} near the edge sends them a long way`, 6); },
  clear() { say(countLine(this.c0, G.count), 'The aft lock. Forty metres of hull behind me and none of it in a hurry.'); objective('The aft lock'); } });
enc.engine = E({ id: 'engine', trigger: () => player.z < -47 && G.evaDone && !G.onHull, cp: { x: 0, z: -44.5 },
  spawn() { spawnEnemy('heavy', 0, -57.5); spawnEnemy('bruiser', -5, -55); spawnEnemy('bruiser', 5, -55.5); spawnEnemy('bruiser', -4, -50.5); spawnEnemy('gunner', 4.5, -57.8); spawnEnemy('bruiser', 3.5, -49.5); },
  start() {
    objective('Engine hall · use the burn console');
    $('fuel').style.display = 'block';
    say(L('SANTOS~', 'Commander, they\'re spinning the engines up. She\'s going to burn right past Meridian.'),
      'Six of them, one of me, and an engine the size of a chapel. I love an engine.',
      L('IDRIS~', 'That\'s a lot of them, Tender.'), L('TENDER', 'That\'s a lot of mass. Different thing.'),
      L('DERYA~', 'Stay away from my engines, Commander. You don\'t know what you\'re touching.'));
    hint(`Reach the console on the right · ${KEY.use}`, 8);
    alarmLight.position.set(0, 6, -52); alarmLight.intensity = 30;
  },
  clear() { say(countLine(this.c0, G.count), L('IDRIS~', 'Bridge is forward. She\'s alone up there.'));
    after(() => { setDoor('hatch3', true); objective('The bridge'); }, 2000); } });
enc.guard = E({ id: 'guard', trigger: () => enc.engine.done && player.z < -60.3, cp: { x: 0, z: -59.6 },
  spawn() { const b = spawnEnemy('heavy', 0, -66.8); b.wake = .4; b.name = 'BRANNAN'; spawnEnemy('bruiser', -2.2, -67.4).wake = 1; },
  start() { objective('Brannan · get to the bridge');
    say(L('BRANNAN!', 'She said nobody gets past. I\'m nobody.'), L('DERYA~', 'Brannan, let her through. ...Brannan!'), L('BRANNAN!', 'No.'), 'Her own people don\'t listen to her either. I know how that goes.'); },
  clear() { say(countLine(this.c0, G.count), L('DERYA~', '...Come up, then, Commander. I\'ve put the kettle on.'), L('DERYA~', 'That\'s a joke. There\'s no kettle.')); objective('The bridge'); } });
enc.bridge = E({ id: 'bridge', trigger: () => enc.guard.done && player.z < -66, cp: { x: 0, z: -63 }, spawn() { }, start() { bridgeScene(); }, clear() { } });
}

// the Ox's cook, hiding in the first corridor: the crew are safe in the galley, and the first time anyone says her name
if (OX) { const ck = humanoid({ kind: 'civ', name: 'OX COOK', suit: 0xd8d2c4, trim: 0x6a5a48, visor: 0x9fd2ff, skin: 0xc48a62, hair: 0x2a2220, hairStyle: 0 }); ck.root.position.set(.95, 0, -8.6); ck.root.rotation.y = -Math.PI / 2;
  blockers.push({ x0: .65, x1: 1.25, z0: -8.9, z1: -8.3 }); let met = false;
  setTimeout(() => TICKS.push(() => { if (met || !doors.lock || !doors.lock.open || Math.hypot(player.x - .95, player.z + 8.6) > 2.6) return; met = true; G.cookTalking = true; after(() => { G.cookTalking = false; }, 20000);
    say(L('OX COOK', 'Cordon? Oh, thank the... don\'t hit me, I\'m the cook.'), L('OX COOK', 'They\'ve got the crew in the galley. Nobody\'s hurt. She said nobody gets hurt.'),
      L('TENDER', 'She?'), L('OX COOK', 'The pilot. Karaca. Derya Karaca. She asked us to stay put. She said please.'), 'Hijackers who say please. I check my line.', L('TENDER', 'Stay down. Stay here.'), { fn: () => { G.cookTalking = false; } }); }), 0); }
// ---- Quill's weld: he cuts, she covers him; the galley's crew; the long way round over the hull
function weldStart() { if (G.weld) return; G.weld = { p: 0, on: true, last: -1, spark: 0 }; const q = allies.find(a => a.name === 'QUILL'); if (q) { q.script = true; q.x = 0; q.z = -23.1; q.yaw = Math.PI; }
  objective('Quill\'s weld · 0%'); say(L('QUILL', 'Cutting. Give me a minute, Commander. Maybe two.')); }
if (OX) {
  const host = [[-11.9, -13.7], [-12.2, -17.7], [-8.4, -18], [-8.8, -13.4]].map(([x, z], i) => { const h = humanoid({ kind: 'civ', name: 'OX CREW', suit: [0xd8d2c4, 0x8a9aa8, 0xb8a888, 0x7a8a7a][i], trim: 0x4a4038, visor: 0x9fd2ff, skin: [0xc48a62, 0xe0b896, 0x8a5a3a, 0xd8a880][i], hairStyle: i % 3 }); h.root.position.set(x, 0, z); h.root.rotation.y = Math.atan2(-10.5 - x, -15.6 - z); return h; });
  const eng = humanoid({ kind: 'civ', name: 'OX ENGINEER', suit: 0x6a7a5a, trim: 0x3a3a2a, visor: 0x9fd2ff, skin: 0xd09a72, hair: 0x6a6a6a, hairStyle: 0 }); eng.root.position.set(-11.6, 0, -15.7); eng.root.rotation.y = Math.PI / 2;
  blockers.push({ x0: -11.9, x1: -11.3, z0: -16, z1: -15.4 });
  USES.push({ id: 'engineer', x: -11.6, z: -15.7, r: 1.9, label: () => `${KEY.use}: the Ox's engineer`, can: () => enc.weld && enc.weld.done && !G.crewFreed, use: () => { G.crewFreed = true; flushStale(0);
    say(L('OX ENGINEER', 'You\'re the Commander. From the posters. You\'re shorter.'), L('TENDER', 'Anyone hurt?'), L('OX ENGINEER', 'Bruised. Insulted. Did the cook get out?'), L('TENDER', 'The cook\'s fine. Go forward to the airlock. My cutter\'s waiting.'),
      L('OX ENGINEER', 'Commander. Listen. They pulled the governor off the main burn. Whatever lights her now lights all of her.'), L('TENDER', 'Understood.'),
      'I file it where I file everything I mean to think about later.', 'The Ox\'s crew file past me, heads down, toward the airlock. One of them touches my sleeve on the way.',
      { fn: () => { for (const h of host) h.root.visible = false; eng.root.visible = false; } });
    objective(G.weld && G.weld.p >= 1 ? 'Back to Quill\'s hatch' : `Quill's weld · ${Math.floor((G.weld ? G.weld.p : 0) * 100)}%`); } });
  setTimeout(() => TICKS.push(dt => {
    // the weld: slower while anyone's close enough to hit him
    const W = G.weld; if (W && W.on && G.phase === 'play') { const q = allies.find(a => a.name === 'QUILL'), threat = q && enemies.some(e => e.alive && Math.hypot(e.x - q.x, e.z - q.z) < 3);
      if (!threat) W.p = Math.min(1, W.p + dt / 38); W.spark -= dt; if (W.spark <= 0 && W.p < 1) { W.spark = .12; spark(rnd(-.4, .4), rnd(.8, 1.9), -23.7, 0xffc46a, 3, 2.5); }
      const pc = Math.floor(W.p * 10) * 10; if (pc !== W.last && (!G.enc || G.enc.done || G.enc.id !== 'weld')) { W.last = pc; if (G.crewFreed || !enc.weld.done) objective(W.p >= 1 ? (G.crewFreed ? 'Push aft' : 'The galley · the Ox\'s crew') : `Quill's weld · ${pc}%`); }
      if (W.p >= 1 && G.crewFreed && (!G.enc || G.enc.done)) { W.on = false; setDoor('hatch1', true); if (q) q.script = false; objective('Push aft'); say(L('QUILL', 'Through. First weld I\'ve cut that wasn\'t a test piece.'), L('LEDGER', 'Don\'t frame it.')); } }
    // out on the hull: debris you can see coming, and the edge
    if (G.onHull && G.phase === 'play' && !G.paused) { HULL.t -= dt;
      if (HULL.t <= 0) { HULL.t = rnd(2.2, 3.6); const z = player.z - rnd(3, 8), dir = Math.random() < .5 ? 1 : -1;
        const warn = new THREE.Mesh(new THREE.PlaneGeometry(9, .12).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff5a3a, transparent: true, opacity: .7 })); warn.position.set(44, .03, z); scene.add(warn);
        HULL.bits.push({ m: null, warn, x: 44 - dir * 7, z, vx: dir * rnd(6, 8), t: -1.1 }); }
      for (let i = HULL.bits.length - 1; i >= 0; i--) { const b = HULL.bits[i]; b.t += dt;
        if (b.t >= 0 && !b.m) { b.m = box(rnd(.3, .6), rnd(.3, .5), rnd(.3, .6), M.beam, b.x, 1, b.z, scene); scene.remove(b.warn); }
        if (b.m) { b.x += b.vx * dt; b.m.position.x = b.x; b.m.rotation.x += dt * 3; b.m.rotation.z += dt * 2;
          if (!b.hit && Math.abs(b.x - player.x) < .6 && Math.abs(b.z - player.z) < .6 && player.state !== 'dodge') { b.hit = true; hurtPlayer(9, b.vx * .4, 0);
            if (!G.litterQuip) { G.litterQuip = true; say('The Litter. Three hundred years of lost bolts, all going somewhere slightly slower than me.'); } }
          if (Math.abs(b.x - 44) > 9) { scene.remove(b.m); HULL.bits.splice(i, 1); } } }
      for (const e of enemies) if (e.alive && Math.abs(e.x - 44) > 3.3 && (e.state === 'stagger' || e.y > .15 || e.state === 'thrown')) { damageEnemy(e, 999, Math.sign(e.x - 44) * 9, 0, 3);
        if (!G.edgeQuip) { G.edgeQuip = true; say('He goes off the edge of the hull, slowly, the way everything goes out here. His tether catches. He\'ll live. He\'ll be very cold.'); } }
      for (const m of HULL.blink) m.visible = (G.t % 1.4) < .2; }
  }), 0);
  // the EVA lock out of hold two, and the aft lock back in
  USES.push({ id: 'evalock', x: 6, z: -35.5, r: 1.6, label: () => `${KEY.use}: the EVA lock · go outside`, can: () => G.evaReady && !G.onHull && !G.evaDone, use: () => hullGo(true) });
  USES.push({ id: 'aftlock', x: 44, z: -60.3, r: 1.8, label: () => `${KEY.use}: the aft lock · back inside`, can: () => G.onHull && enc.hullfight.done, use: () => hullGo(false) });
  box(.15, 2, 1.2, M.dark, 6.4, 1, -35.5, level); box(.06, .3, .5, M.stripCold, 6.32, 1.4, -35.5, level);
}
const HULL = { t: 2, bits: [], blink: [] };
function hullGo(out) { G.input = false; $('fade').classList.add('on'); SFX.door();
  setTimeout(() => { if (out) { player.x = 44; player.z = -25; G.onHull = true; G.slow = .74; player.h.setHelmet && player.h.setHelmet(true); level.traverse(o => { if (o.userData && o.userData.blink) HULL.blink.push(o); });
      say('Outside. No sound but my own breathing and the suit fan, a little off its bearing.', 'Meridian, close enough to read the hull numbers. Harbor underneath us, blue and white and lying about it.',
        L('IDRIS~', 'Tender. About Quill.'), L('TENDER', 'Later, Idris.'), L('IDRIS~', '...Later.')); objective('Over her back · the aft lock'); hint(`Mag boots: slower out here · ${KEY.dg} out of the way of anything drifting`, 6); }
    else { player.x = 0; player.z = -44.6; G.onHull = false; G.evaDone = true; G.slow = 1; player.h.setHelmet && player.h.setHelmet(false); for (const b of HULL.bits) { b.m && scene.remove(b.m); b.warn && scene.remove(b.warn); } HULL.bits.length = 0;
      say('Back inside. The air tastes of hot metal and somebody\'s cigarettes.'); objective('The engine hall'); }
    player.vx = player.vz = 0; player.yaw = Math.PI; camYaw = 0; camPitch = .2; $('fade').classList.remove('on'); G.input = true; }, 1100); }
// the clock to Meridian: the Ox is burning for the drum's traffic lane; it never fails her, it just closes. After the burn, it can't stop.
const OXC = { T: 15 * 60, t: 15 * 60, said: {} };
if (OX) setTimeout(() => TICKS.push(dt => { const o = $('obj'); if (!o) return;
  if (G.flyby) { delete o.dataset.wx; return; }
  if (G.trickUsed) { o.dataset.wx = 'Meridian · she can\'t stop now'; return; }
  if (G.phase === 'play' && !G.paused) OXC.t = Math.max(60, OXC.t - dt);
  const s = Math.ceil(OXC.t); o.dataset.wx = `Meridian · ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const k = 1 - (OXC.t - 60) / (OXC.T - 60); meridian.position.set(lerp(-520, -220, k), lerp(70, 40, k), lerp(-1500, -700, k));
  for (const [at, line] of [[600, L('IDRIS~', 'Ten minutes and she\'s in Meridian\'s traffic lane, Tender.')], [300, L('SANTOS~', 'Five minutes. I can see the drum from the cutter without trying.')], [120, L('IDRIS~', 'Two minutes, Tender. Whatever you\'re doing, do it faster.')]])
    if (OXC.t <= at && !OXC.said[at]) { OXC.said[at] = 1; say(line); } }), 0);
// Quill's notebook: after hold two, on him. The payoff is at the Roll (Chapter Two), if she carries it there
if (OX) USES.push({ id: 'quill-notebook', get x() { const q = allies.find(a => a.name === 'QUILL'); return q ? q.x : 0; }, get z() { const q = allies.find(a => a.name === 'QUILL'); return q ? q.z : 0; }, r: 1.6,
  label: () => `${KEY.use}: Quill's notebook`, can: () => G.quillDown && enc.hold2 && enc.hold2.done && !G.quillBook, use: () => { G.quillBook = true; SAVE.quillNotebook = 1; saveGame();
    say('His notebook, in the chest pocket, where they teach you to keep it.', 'First page: FIRST BOARDING. CHECK YOUR LINE. Underlined twice.', 'Second page: DOOR = WEAPON (the Commander).',
      'The third page is blank. It\'s always the third page.', 'I put it in my own pocket. His mother should have it. I\'ll take it to her myself.'); } });
function quillScene() {
  G.quillDown = true; G.barkQuiet = true; /* she says nothing unprompted for the rest of the chapter */ const q = allies.find(a => a.name === 'QUILL'); if (!q) return;
  q.script = true; q.x = 0; q.z = -31; q.yaw = Math.PI;
  say(L('QUILL', 'Commander, I\'ve got the far—'));
  after(() => {
    // the shot
    const gn = enemies.find(e => e.type === 'gunner' && e.alive); if (gn) fireBolt(gn, q.x, 1.3, q.z, true);
    after(() => {
      q.down = true; q.state = 'down'; rdStart(q.h, 0, 1.5, 2.6, 2); SFX.big(); SFX.loss(); G.musicSilentUntil = G.t + 10; shake(.2);
      say(L('LEDGER', 'Quill\'s down. Quill\'s down.'), 'He\'s nineteen. He falls the way people only fall once.',
        'I go very quiet.', 'Then I go to work.', L('DERYA~', '...That wasn\'t meant to happen. I told them, no guns on the Cordon. I\'m sorry.'), 'Sorry doesn\'t get read at the Roll.');
      hint(`Shots telegraph a red line · ${KEY.dg} through them`, 6);
    }, 280);
  }, 900);
}
function fireBolt(from, tx, ty, tz, scripted = false) {
  const sx = from.x + Math.sin(from.yaw) * .5, sz = from.z + Math.cos(from.yaw) * .5, sy = 1.35 * (from.T ? from.T.scale : 1);
  const d = Math.hypot(tx - sx, ty - sy, tz - sz) || 1, sp = 15;
  const m = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff4a2a }));
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(.02, .05, .7, 6), new THREE.MeshBasicMaterial({ color: 0xff9a5a, transparent: true, opacity: .6 }));
  tr.rotation.x = Math.PI / 2; m.add(tr);
  m.position.set(sx, sy, sz); m.lookAt(tx, ty, tz); scene.add(m); SFX.zap(); muzzle(sx, sy, sz);
  bolts.push({ m, vx: (tx - sx) / d * sp, vy: (ty - sy) / d * sp, vz: (tz - sz) / d * sp, life: 2, scripted });
}

// the engine trick: kill the burn (zero g, they float; Cordon mag boots hold me), then light everything
function engineTrick() {
  G.trickUsed = true; G.input = true; consoleScr.material = M.screen;
  say(L('TENDER', 'Cut the burn.'));
  G.zeroG = true; G.gravity = 0; SFX.rumble(.6);
  for (const e of enemies) if (e.alive) { e.state = 'float'; e.vy = rnd(.9, 1.6); e.spin = rnd(-1.2, 1.2); }
  for (const c of crates) { c.vy = rnd(.5, 1.3); }
  hint('Mag boots hold. They don\'t have any. Hit them.', 3.5);
  after(() => say('Everybody who isn\'t wearing Cordon boots learns to fly. Badly.'), 600);
  after(() => {
    say(L('TENDER', 'And now we light it. All of it.'));
    G.zeroG = false; G.burn = true; G.gravity = 34; shake(1); SFX.rumble(2.2);
    for (const e of enemies) if (e.alive && e.y > .05) e.vy = -9;
    for (const c of crates) if (c.y > .05) c.vy = -9;
    alarmLight.intensity = 60;
    after(() => { G.burn = false; G.gravity = 4.9; alarmLight.intensity = 30;
      say('Gravity comes back like a landlord.',
        L('SANTOS~', 'Commander... that burn just ate her stopping fuel. The Ox can\'t slow down now.'),
        L('TENDER', 'Right. Yes. I knew that.'), 'I did not know that.');
    }, 1700);
  }, 3800);
}

function bridgeScene() {
  G.cut = true; G.input = false; objective('');
  const derya = allies.find(a => a.name === 'DERYA'); derya.state = 'talk';
  player.x = 0; player.z = -66.6; player.yaw = Math.PI; player.state = 'idle';
  const T = (s, fn) => after(fn, s * 1000);
  say(L('DERYA!', 'You knock loud, Commander.'), L('TENDER', 'Hands off the yoke.'),
    L('DERYA!', 'Take it. She won\'t stop now anyway. You saw to that.'),
    'She\'s twenty-five, maybe. Pilot\'s hands. The calm of somebody who has already paid for this.');
  G.flyby = { t: 0, on: true };
  T(16, () => {
    say('Meridian comes up the window, the whole drum turning once every two minutes, older than anyone\'s grandmother and twice as patched.',
      'And between us and it, the Listening. Forty dishes, two hundred years of hearing nothing.');
  });
  T(27, () => { G.flyby.hit = true; });
  T(30, () => {
    say('We take one off at the boom.', 'Two centuries of listening for anybody out there, and the first thing it hears is us.',
      L('DERYA!', 'That knock was for the Council. Now they have to answer one question.'),
      L('TENDER', 'I\'m not asking.'),
      L('DERYA!', 'Ask them what\'s happening under Lowmarket.'),
      'I don\'t ask. I put her in cuffs, and I check them twice.',
      { fn: () => after(endChapter, 1200) });
  });
}
function endMission(quote, stats) {
  SAVE.countLog = [...(SAVE.countLog || []), { m: MD.sub, n: G.count }].slice(-40); saveGame();
  G.phase = 'end'; placeSaved(); $('end').hidden = false; document.querySelector('#end h2').textContent = MD.sub;
  $('endq').textContent = quote; $('endstats').textContent = stats;
  if (AC) { const t = AC.currentTime; for (const n of [38, 50, 57, 62, 65]) mNote(t + .1, mtof(n), 7, 'sine', .05, AU.musLP, 1.5); }
}
function endChapter() {
  G.phase = 'end'; placeSaved(); $('end').hidden = false;
  $('endq').textContent = 'In forty-one days Lowmarket will fall. And they\'ll put my name on it.';
  const s = Math.round(G.t - (G.t0 || 0)); /* game time, so the pause menu or a locked phone doesn't count */
  if (AC) { const t = AC.currentTime; for (const n of [38, 50, 57, 62, 65]) mNote(t + .1, mtof(n), 7, 'sine', .05, AU.musLP, 1.5); }
  $('endstats').textContent = `Down: ${G.count} · Time aboard: ${Math.floor(s / 60)}m ${s % 60}s · Quill, 19, read onto the Roll tomorrow.`;
}

// ---------------------------------------------------------------- allies
function spawnAlly(name, o, x, z) {
  o.name = o.name || name;
  const h = humanoid(o); const a = { name, h, x, z, y: 0, yaw: Math.PI, state: 'idle', phase: 0, speed: 0, cd: rnd(0, 1), down: false, script: false, follow: o.follow };
  h.wk = o.weapon || null; h.root.position.set(x, 0, z); allies.push(a); return a;
}
var deryaA;
if (OX) {
spawnAlly('LEDGER', { kind: 'cordon', suit: 0x39485a, trim: 0x1f2630, visor: 0x7fb4ff, stripe: 0xd8e4f0, weapon: 'gun', follow: [1.1, 1.6] }, 1, .8 - 1.5);
spawnAlly('QUILL', { kind: 'cordon', suit: 0x3f5064, trim: 0x232b36, visor: 0x7fb4ff, stripe: 0xd8e4f0, weapon: 'bar', follow: [-1.1, 1.5] }, -1, .8 - 1.5);
deryaA = spawnAlly('DERYA', { suit: 0x1e6a6a, trim: 0x203034, visor: 0x40fff0, stripe: 0xff6a3a }, 0, -69.5); deryaA.yaw = 0; deryaA.static = true;

}
$('start').disabled = false; $('start').textContent = MD.go;
// ---- the main menu: Play or Continue, New game, Chapter select, Settings
{ const hasSave = !!(SAVE.at || SAVE.coldOpen), T = $('title');
  $('start').textContent = hasSave ? 'Continue' : 'Play'; $('tnew').hidden = !hasSave;
  const focus = id => { if (window.QB_GP && QB_GP.GP.on) QB_GP.setFocus($(id) || null); };
  $('tchap').onclick = () => { T.classList.add('chapters-open'); SFX.ui(); focus('tchapBack'); T.scrollTop = 0; };
  $('tchapBack').onclick = () => { T.classList.remove('chapters-open'); SFX.ui(); focus('tchap'); };
  $('tnew').onclick = () => { T.classList.add('confirming'); $('tconfirm').hidden = false; SFX.ui(); focus('tnewNo'); };
  $('tnewNo').onclick = () => { T.classList.remove('confirming'); $('tconfirm').hidden = true; focus('tnew'); };
  $('tnewYes').onclick = () => { try { localStorage.removeItem('qb-save'); localStorage.removeItem('qb-arrive'); sessionStorage.removeItem('qb-from-flash'); sessionStorage.setItem('qb-autostart', '1'); } catch (e) { }
    if (location.hash && location.hash !== '#') location.hash = ''; else location.reload(); };
  // after New game: straight into the opening, no second press
  try { if (sessionStorage.getItem('qb-autostart')) { sessionStorage.removeItem('qb-autostart'); setTimeout(() => { if (G.phase === 'title') begin(); }, 300); } } catch (e) { }
}
// title: this mission's card, plus the chapter select
document.querySelector('#count .lbl').textContent = MW ? 'BROUGHT OUT' : TG ? 'YOUR HOURS' : 'DOWN';
if (TG) $('cnt').textContent = SAVE.hours;
$('tkick').textContent = (() => { try { const f = sessionStorage.getItem('qb-from-flash'); if (f) { sessionStorage.removeItem('qb-from-flash'); return (f === 'coldopen' ? 'Fifty days earlier · ' : 'Back to before · ') + MD.kicker; } } catch (e) { } return MD.kicker; })(); $('tsub').textContent = MD.sub; $('tblurb').textContent = MD.blurb;
// the chapter select is a tram map: three lines, each place a stop
$('chapters').innerHTML = [['H', 'The Hero', 'Act One', '#b5483a', 'coldopen ox berth ff2 medals midwatch struck'], ['E', 'The Exile', 'Act Two · Harbor', '#d9a441', 'harbor terra outpost landing escape'],
  ['F', 'The Floor', 'Meridian', '#3f8f8a', 'meridian lowmarket spine hull vaults'], ['S', 'Side work', 'The tug and contracts', '#7d8a8f', 'tug orbit depot run daily outworks']].map(([b, name, sub, c, ks]) =>
  `<div class="tline" style="--lc:${c}"><div class="tname"><i>${b}</i><div>${name}<small>${sub}</small></div></div><div class="stops">` +
  ks.split(' ').map(k => {
    const m = MISSIONS[k], [top, nm] = m.label.includes(' · ') ? m.label.split(' · ') : ['', m.label], nx = exileNext(), ex = EXILE.some(c => c.k === k);
    const tag = ex ? (exileDone(k) ? 'done' : nx && nx.k === k ? 'next' : '') : '';
    return `<a href="#${k}" class="ch${k === MISSION ? ' on' : ''}${tag ? ' ' + tag : ''}${/^(coldopen|ff\d)$/.test(k) ? ' flash' : ''}"><b>${nm}</b><span>${tag === 'next' ? 'next in the story' : tag === 'done' ? 'done' : /^(The Drop|The Exile|Meridian)$/.test(top) ? '' : top}</span></a>`; }).join('') + '</div></div>').join('');

// ================================================================ CHAPTER THREE · MIDWATCH (Day 41, Lowmarket)
// The silent hour. The Section Eight keel fails, the yard floor tears open to space, Tender gets who she can
// behind Bulkhead Eight, and then she has to seal it with sixty-one people on the other side, Sami among them.
const MWS = { phase: 'festival', air: 1, sealP: 0, rescued: 0, beats: {}, lanterns: [], civs: [], hazards: [], ice: 0 };
// midwatch: lifted to game/levels/midwatch.js (loaded on demand)
function mwPinned(c) { return c === MWS.pinned && MWS.pinCrate && Math.hypot(MWS.pinCrate.x - c.x, MWS.pinCrate.z - c.z) < 1.1; }
function mwLightLantern() {
  MWS.phase = 'silent'; MWS.lanternMat.emissiveIntensity = 2.4; MWS.lanternLight.intensity = 26; SFX.bell(); objective('Midwatch');
  MWS.lanterns.forEach(l => l.m.visible = true);
  G.musicSilentUntil = G.t + 9999;
  say('The lantern takes. Then forty thousand more, all down the district, hand to hand.',
    'The bell.', 'And then nothing. Forty thousand people in Lowmarket, six hundred thousand in Meridian, all keeping one hour for somebody who will never know they kept it.',
    'Eight generations of Tenders kept that hour on the voyage. I always thought it was the best thing we ever did.');
  hint('The silent hour. Walk, or keep it.', 6);
  MWS.samiS.goal = { x: 3, z: -44 }; // back to his fans
  after(mwBreach, 19000);
}
function mwBreach() {
  MWS.phase = 'rescue'; G.windOn = true; G.musicSilentUntil = 0; G.musicForce = 'fight'; G.checkpoint = { x: 0, z: -10 };
  SFX.rumble(3); SFX.thunder(); shake(1.4); groan();
  MWS.cover.visible = false; MWS.hole.visible = true; MWS.breach.on = true; MWS.alarm.intensity = 40;
  for (let i = 0; i < 40; i++) spark(rnd(-8, 8), .2, -38.5, 0xd8e8ff, 1, 6);
  MWS.civs.filter(c => c.rescue).forEach(c => { c.h.root.visible = true; });
  // fallen stock pins one of them
  MWS.pinCrate = crate(MWS.pinned.x + .1, MWS.pinned.z - .2, 1.1);
  $('fuel').style.display = 'block'; $('fuel').querySelector('.lbl').textContent = 'LOWMARKET AIR';
  objective('Get them behind Bulkhead Eight'); flushStale(0); // the hour's lines stop where the hour does
  say('The floor of the yard opens like a mouth.',
    L('IDRIS~', 'Tender! Section Eight\'s gone, the whole yard\'s open to space—'),
    L('TENDER', 'I can see it. Everyone toward me. Behind the Eight!'),
    'The air goes past me toward the stars like it has somewhere better to be.');
  hint(`${KEY.use} on a person: they hold on and follow · three at a time`, 7);
  after(() => hint('Red ring: something is falling there. Move.', 5), 9000);
}
function mwSealDone() {
  if (MWS.sealCut) { MWS.sealCut = false; G.cut = false; }
  MWS.phase = 'sealed'; G.sealed = true; SAVE.mwDone = 1; saveGame(); G.windOn = false; G.musicForce = null; G.musicSilentUntil = G.t + 9999; MWS.bk.on = true; MWS.alarm.intensity = 0;
  MWS.panelScr.material = M.screen; SFX.door(); SFX.big(); shake(.8);
  let lost = 0; for (const c of MWS.civs) if (c.rescue && c.state !== 'safe') { lost++; c.state = 'lost'; c.h.root.visible = false; }
  objective('');
  say({ who: '', text: '', dur: 2.5 },
    'Bulkhead Eight comes down on its own weight, the way it was built to, three hundred years ago, by people who knew this day would come.',
    (MWS.saved || []).length ? `On this side: ${MWS.saved.join('. ')}.` : 'On this side: nobody I carried. Only the ones who ran.',
    'Sixty-one on the far side. I make myself see every face I can remember. I can remember too many.',
    L('IDRIS~', '...'),
    'Idris doesn\'t say anything. He doesn\'t say anything for a long time.',
    'Three hundred and forty, by morning.',
    'Through the port in the bulkhead I can see the edge of the hole. The plates are bent down. Out. Toward space.',
    'Nothing hit it. It broke.',
    { fn: () => after(() => endMission('It wasn\'t hit. It broke.', `Brought through Bulkhead Eight: ${MWS.rescued}${lost ? ` · Left in the lane: ${lost}` : ''} · Behind it: 61, Sami Coldwright among them · By morning: 340 · Day 41, Midwatch`), 1500) });
}
// midwatch: lifted to game/levels/midwatch.js (loaded on demand)
// midwatch: lifted to game/levels/midwatch.js (loaded on demand)
// midwatch: lifted to game/levels/midwatch.js (loaded on demand)

// ================================================================ THE DROP · FIRST SALVAGE (Harbor)
// Convict salvage under the Lindqvist concession. 1.1 g, corrosive air, filters that wear out, a storm wall on
// the sea, and a rival crew from the tug Gannet who think this coast is theirs. Pay is in hours.
const HBS = { hours: 0, filter: 1, items: [], got: [], drops: [], beats: {}, extract: false };
// salvage: voyage-era, worth hours (both Harbor sites)
const glow = new THREE.MeshStandardMaterial({ color: 0x1a3a40, emissive: 0x5fe8ff, emissiveIntensity: 1.2, roughness: .4, metalness: .6 });
// carry weight: salvage is heavy at 1.1 g; the skiff pad banks what she's carrying
const WEIGHT = { plate: 30, cable: 40, pod: 90, core: 15, filter: 0, coil: 45 };
HBS.carried = []; HBS.load = 0; HBS.banked = 0;
const haulCap = () => ((SAVE.tug || {}).frame ? 180 : 120) + (typeof skillHas === 'function' && skillHas('rigger') ? 20 : 0);
function haulDrop() {
  const C_ = HBS.carried; if (!C_.length) return;
  choose(`Carrying ${HBS.load} / ${haulCap()} kg · drop something?`, [...C_.map(it => ({ text: `${it.name} · ${it.w} kg · ${it.hours} h`, fn: () => {
    HBS.carried = C_.filter(o => o !== it); HBS.load -= it.w; HBS.hours -= it.hours; HBS.got = HBS.got.filter(o => o !== it);
    if (it.g) { it.x = player.x + Math.sin(player.yaw) * 1.2; it.z = player.z + Math.cos(player.yaw) * 1.2; it.g.position.set(it.x, 0, it.z); it.g.visible = true; it.taken = false; }
    else { const n = item('drop' + Math.round(G.t * 100), it.name, it.hours, player.x + Math.sin(player.yaw) * 1.2, player.z + Math.cos(player.yaw) * 1.2, 'cable'); n.w = it.w; }
    SFX.clang(); hint(`Dropped ${it.name} · ${HBS.load} / ${haulCap()} kg`, 3); } })), { text: 'Keep carrying.', fn: () => { } }]);
}
function item(id, name, hours, x, z, kind) {
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    if (kind === 'plate') { const m = box(1.4, .08, .9, glow, 0, .3, 0, g); m.rotation.z = .3; }
    if (kind === 'cable') { const m = new THREE.Mesh(new THREE.TorusGeometry(.4, .14, 8, 20), glow); m.position.y = .4; m.rotation.x = 1.2; g.add(m); }
    if (kind === 'pod') { const m = new THREE.Mesh(new THREE.CapsuleGeometry(.45, 1.6, 4, 12), glow); m.rotation.z = Math.PI / 2; m.position.y = .5; g.add(m); box(2.2, .2, 1, M.dark, 0, .1, 0, g); }
    if (kind === 'core') { const m = box(.6, .8, .6, glow, 0, .9, 0, g); box(.9, .5, .9, M.dark, 0, .25, 0, g); m.userData.spin = 1; }
    if (kind === 'relic') { const m = box(.22, .22, .22, new THREE.MeshBasicMaterial({ color: 0xffd27a }), 0, .5, 0, g); m.userData.spin = 1; m.rotation.set(.6, 0, .6); const pl = new THREE.PointLight(0xffc860, 3, 4, 1.6); pl.position.y = .6; g.add(pl); }
    if (kind === 'filter') { const m = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .5, 12), new THREE.MeshBasicMaterial({ color: 0xffd23a })); m.position.y = .35; g.add(m); }
    if ((SAVE.scanner && kind !== 'filter') || (!SAVE.scanner && (kind === 'relic' || kind === 'core') && typeof skillHas === 'function' && skillHas('eye'))) { const beam = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 14, 6), new THREE.MeshBasicMaterial({ color: 0x5fe8ff, transparent: true, opacity: .35, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); beam.position.y = 7; g.add(beam); }
    const it = { id, name, hours, x, z, kind, g, taken: false, w: WEIGHT[kind] || 0 }; HBS.items.push(it);
    USES.push({ id, get x() { return it.x; }, get z() { return it.z; }, r: kind === 'pod' || kind === 'core' ? 2.3 : 1.7, can: () => !it.taken && G.input, use: () => hbTake(it) });
    return it;
}

if (HB) {
  scene.background.set(0xb3a676); scene.fog.color.set(0xab9f72); scene.fog.near = 20; scene.fog.far = 135;
  hemi.color.set(0xeadba6); hemi.groundColor.set(0x4a4434); hemi.intensity = 1.42; keyLight.color.set(0xfff0c0); keyLight.intensity = .95; playerLight.intensity = 3;
  player.x = 0; player.z = .5; player.yaw = Math.PI; G.checkpoint = { x: 0, z: -2 };
  // the dead coast: grit to the horizon on one side, a sterile sea on the other
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), new THREE.MeshStandardMaterial({ color: 0x3e4b45, roughness: .22, metalness: .55 }));
  sea.rotation.x = -Math.PI / 2; sea.position.set(720, -.7, -60); scene.add(sea); HBS.sea = sea; sea.visible = HL || LD; if (LD) sea.position.set(0, -.7, -200);
  if (HL) box(3, .5, 500, mat(null, 0xcfc49a, 1, 0), 21.5, -.35, -60, scene); // salt rime at the waterline
  // the storm wall: weather that crosses an ocean for days
  const wallTex = canvasTex(512, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(150,140,110,0)'); gr.addColorStop(.25, 'rgba(90,86,74,.85)'); gr.addColorStop(1, 'rgba(36,36,34,1)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(20,20,18,${rnd(.05, .2)})`; g.fillRect(rnd(0, w), rnd(h * .2, h), rnd(1, 4), rnd(40, 200)); }
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(180,170,140,${rnd(.04, .12)})`; g.beginPath(); g.ellipse(rnd(0, w), rnd(h * .1, h * .45), rnd(30, 90), rnd(10, 30), 0, 0, 7); g.fill(); }
  }, true);
  wallTex.repeat.set(3, 1);
  HBS.stormMat = new THREE.MeshBasicMaterial({ map: wallTex, transparent: true, side: THREE.BackSide, fog: false, depthWrite: false });
  const storm = new THREE.Mesh(new THREE.CylinderGeometry(640, 640, 420, 48, 1, true, -.4, 2.6), HBS.stormMat); storm.position.set(0, 150, -40); scene.add(storm);
  for (const [x, z, s] of [[-140, -90, 60], [-110, -200, 90], [-180, 10, 70], [-90, -320, 120]]) { const c = new THREE.Mesh(new THREE.ConeGeometry(s, s * 1.3, 7), mat(null, 0x4a463a, 1, 0)); c.position.set(x, s * .5, z); scene.add(c); }
  // Meridian, a moving point of light when the cloud breaks
  HBS.star = new THREE.Mesh(new THREE.SphereGeometry(2.2, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff6e0, fog: false, transparent: true, opacity: 0 })); scene.add(HBS.star);
  // acid rain
  const N = 700, rp = new Float32Array(N * 6); HBS.rain = { N, rp };
  for (let i = 0; i < N; i++) { const x = rnd(-30, 30), y = rnd(0, 22), z = rnd(-40, 10); rp.set([x, y, z, x - .25, y - .9, z], i * 6); }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(rp, 3));
  { const rc = new Float32Array(N * 8); for (let i = 0; i < N; i++) { const a = rnd(.25, .6); rc.set([.85, .82, .64, 0, 1, .97, .8, a], i * 8); } rg.setAttribute('color', new THREE.BufferAttribute(rc, 4)); }
  HBS.rainMesh = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: .8, depthWrite: false })); HBS.rainMesh.frustumCulled = false; scene.add(HBS.rainMesh);
  // the Second Opinion's drop skiff on the pad
  const skiff = new THREE.Group(); skiff.position.set(-8.5, 30, 3); scene.add(skiff); HBS.skiff = skiff; player.h.root.visible = false;
  HBS.skFlame = new THREE.Mesh(new THREE.ConeGeometry(1, 3.2, 10), new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: .8 })); HBS.skFlame.rotation.x = Math.PI; HBS.skFlame.position.y = -1.2; skiff.add(HBS.skFlame);
  box(3.2, 1.4, 4.4, mat(TEX.hull, 0xb0aa8c, .7, .5), 0, 1.2, 0, skiff); box(2.6, .3, 3.6, M.hazard, 0, 2.05, 0, skiff, .6);
  for (const [x, z] of [[-1.3, -1.8], [1.3, -1.8], [-1.3, 1.8], [1.3, 1.8]]) box(.2, .7, .2, M.beam, x, .35, z, skiff);
  blockers.push({ x0: -10.2, x1: -6.8, z0: .7, z1: 5.3 });
  const padRing = new THREE.Mesh(new THREE.RingGeometry(3.3, 3.6, 40), new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: .55 })); padRing.rotation.x = -Math.PI / 2; padRing.position.set(0, .03, -1); scene.add(padRing); HBS.padRing = padRing;
  $('fuel').style.display = 'block'; $('fuel').querySelector('.lbl').textContent = 'SUIT FILTER';
  HBS.insideZ = TF ? -28 : OP ? -30 : ES || FF ? -999 : LD ? -50 : RN ? -44 : -34;
  if (SAVE.spare || loyal('noor') >= 2) item('spare', 'Spare filter', 0, 2.5, -4, 'filter');
}
// ---- Harbor's air: a sky that is blue and white from up high and yellow from the ground, a hazed sun, mist
// lying in layers on the grit, motes drifting on the wind, and the wrecks of a whole landing on the horizon
const ATMO = {};
if (HB) {
  const C = c => new THREE.Color(c);
  ATMO.ground = { top: C(0x857a52), hor: C(scene.fog.color.getHex()), sun: C(0xfff1c8) };
  ATMO.orbit = { top: C(0x9cc0e8), hor: C(0xeef2f4) };
  ATMO.fog0 = scene.fog.color.clone(); ATMO.bg0 = scene.background.clone();
  ATMO.sky = new THREE.Mesh(new THREE.SphereGeometry(1800, 32, 16), new THREE.ShaderMaterial({
    uniforms: { top: { value: ATMO.ground.top.clone() }, hor: { value: ATMO.ground.hor.clone() }, sunC: { value: ATMO.ground.sun.clone() }, sun: { value: new THREE.Vector3(-.35, .42, -.84).normalize() }, sunK: { value: 1 } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 top, hor, sunC, sun; uniform float sunK; varying vec3 vD;
      void main(){ float y = vD.y; vec3 c = y > 0. ? mix(hor, top, pow(min(1., y * 1.7), .55)) : hor;
        float s = max(0., dot(normalize(vD), sun)); c += sunC * sunK * (pow(s, 5.) * .22 + pow(s, 40.) * .5 + pow(s, 400.) * 1.6);
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`, side: THREE.BackSide, depthWrite: false, fog: false }));
  ATMO.sky.renderOrder = -10; ATMO.sky.frustumCulled = false; scene.add(ATMO.sky);
  // mist: three soft sheets close to the ground, tiled noise that stays put in the world while it drifts on the wind
  const mistTex = canvasTex(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) { const x = rnd(0, w), y = rnd(0, h), r = rnd(24, 80), a = rnd(.12, .3);
      for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x + ox - r, y + oy - r, r * 2, r * 2); } }
  });
  ATMO.mist = [[.12, .3, 2.2, .5], [.55, .17, 1.4, .8], [1.05, .09, 1, 1.2]].map(([y, o, rep, sp]) => {
    const t = mistTex.clone(); t.needsUpdate = true; t.repeat.set(rep, rep);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(170, 170), new THREE.MeshBasicMaterial({ map: t, color: 0xcbbb86, transparent: true, opacity: o, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.y = y; m.renderOrder = 2; scene.add(m); return { m, t, o, rep, sp };
  });
  // motes: grit and acid droplets hanging in the air around the camera
  const N = 280, mp = new Float32Array(N * 3); for (let i = 0; i < N; i++) mp.set([rnd(-22, 22), rnd(0, 9), rnd(-22, 22)], i * 3);
  const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(mp, 3));
  const dot = canvasTex(32, 32, (g) => { const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); }, false);
  ATMO.motes = new THREE.Points(mg, new THREE.PointsMaterial({ map: dot, color: 0xeee2b4, size: .09, transparent: true, opacity: .55, depthWrite: false }));
  ATMO.motes.frustumCulled = false; ATMO.mp = mp; scene.add(ATMO.motes);
  // the horizon: wrecks of the landing three centuries back. Spines, ribs, toppled towers, a dish. Flat colour,
  // lighter with distance, so they stack up in layers against the haze.
  ATMO.sil = []; const sh = (h) => new THREE.Color(0x2b281f).lerp(ATMO.ground.hor, h);
  const sil = (geo, x, y, z, rx = 0, ry = 0, rz = 0) => { const d = Math.hypot(x, z), k = clamp((d - 140) / 520, 0, 1) * .4 + .45;
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: sh(k), fog: false })); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.renderOrder = -5; scene.add(m); ATMO.sil.push({ m, k }); return m; };
  const spots = HL ? [[-260, -160], [-340, 120], [-200, -420], [-460, -300], [-150, 260], [40, -620], [-560, 40]]
    : LD ? [[-260, -60], [280, -40], [-380, 200], [360, 220], [-200, 380], [150, 420]]
    : [[-260, -160], [300, -220], [-380, 140], [420, 80], [-180, -480], [220, -520], [60, 380]];
  spots.forEach(([x, z], i) => {
    const t = i % 4;
    if (t === 0) { // a colony ship's spine, broken in two, ribs standing out of the grit
      const len = rnd(140, 220), yaw = rnd(0, 3); sil(new THREE.CylinderGeometry(16, 18, len, 10, 1, true), x, 2, z, Math.PI / 2 - .06, yaw, 0);
      for (let r = 0; r < 6; r++) { const a = (r / 5 - .5) * len * .8; sil(new THREE.TorusGeometry(24, 2.2, 4, 12, Math.PI * (Math.random() < .5 ? 1 : rnd(.55, .8))), x + Math.sin(yaw) * a, -3, z + Math.cos(yaw) * a, 0, yaw, 0); }
    } else if (t === 1) { // a tower on its side and another still standing, broken off
      sil(new THREE.BoxGeometry(12, 130, 12), x, 8, z, 0, rnd(0, 3), 1.35); sil(new THREE.BoxGeometry(10, rnd(50, 90), 10), x + 40, 30, z - 30, 0, .3, .05);
      sil(new THREE.BoxGeometry(14, 10, 14), x + 40, 66, z - 30, .3, .3, .4);
    } else if (t === 2) { // a dish that listened for three hundred years and then fell over
      sil(new THREE.SphereGeometry(40, 16, 8, 0, Math.PI * 2, 0, .9), x, 18, z, rnd(.6, 1.1), rnd(0, 3), 0); sil(new THREE.CylinderGeometry(3, 4, 40, 6), x, 14, z, 0, 0, .3);
    } else { // a field of hull plates, tall as buildings, stuck in the ground at angles
      for (let q = 0; q < 5; q++) sil(new THREE.BoxGeometry(rnd(20, 40), rnd(30, 70), 3), x + rnd(-60, 60), 10, z + rnd(-60, 60), rnd(-.3, .3), rnd(0, 3), rnd(-.4, .4));
    }
  });
}
function atmoTick(dt) {
  if (!HB) return;
  const S = HBS, cam = camera.position;
  // coming down: blue-white sky first, curdling to yellow as the skiff drops through the haze
  let hi = 0; if (S.dropT !== undefined) { ATMO.dT = (ATMO.dT || 0) + dt; hi = 1 - clamp(ATMO.dT / 6, 0, 1); }
  if (S.liftT !== undefined && S.liftT > 0) hi = Math.max(hi, clamp((S.liftT - .5) / 3, 0, 1));
  const U = ATMO.sky.material.uniforms; ATMO.sky.position.copy(cam);
  const storm = typeof EVS !== 'undefined' && EVS.stormT > 0 ? 1 : 0;
  U.top.value.copy(ATMO.ground.top).multiplyScalar(1 - .35 * storm).lerp(ATMO.orbit.top, hi); U.hor.value.copy(ATMO.ground.hor).lerp(ATMO.orbit.hor, hi);
  U.sunK.value = (S.noRain ? 1.4 : .8) * (1 - .8 * storm) + hi;
  scene.fog.color.copy(ATMO.fog0).lerp(ATMO.orbit.hor, hi); scene.background.copy(scene.fog.color);
  if (RN && RNS.c && RNS.c.night) { scene.fog.color.multiplyScalar(.09); scene.background.copy(scene.fog.color); } // night drops: lamps only
  for (const s of ATMO.sil) s.m.material.color.copy(_silA.set(0x2b281f)).lerp(U.hor.value, s.k + (1 - s.k) * hi);
  // mist follows the camera but stays pinned to the world
  const inside = player.z < (S.insideZ ?? -1e9), wind = G.t;
  for (const L of ATMO.mist) { L.m.position.x = cam.x; L.m.position.z = cam.z;
    L.t.offset.set(cam.x / 170 * L.rep + wind * .004 * L.sp, -cam.z / 170 * L.rep + wind * .0015 * L.sp);
    const tgt = L.o * (inside ? .2 : 1) * (S.noRain ? .7 : 1) * (1 + .6 * storm) * (1 - hi); L.m.material.opacity = damp(L.m.material.opacity, tgt, 2, dt); }
  const mp = ATMO.mp, n = mp.length / 3; for (let i = 0; i < n; i++) { let x = mp[i * 3] + dt * (1.2 + storm * 4), y = mp[i * 3 + 1] + Math.sin(G.t * .7 + i) * dt * .15, z = mp[i * 3 + 2] + dt * .4;
    if (x - cam.x > 22) x -= 44; if (x - cam.x < -22) x += 44; if (z - cam.z > 22) z -= 44; if (z - cam.z < -22) z += 44; if (y > 9) y -= 9; if (y < 0) y += 9; mp[i * 3] = x; mp[i * 3 + 1] = y; mp[i * 3 + 2] = z; }
  ATMO.motes.geometry.attributes.position.needsUpdate = true;
}
const _silA = new THREE.Color();
let blockersFreed = false;
if (HL) {
  acidPool(-2.5, -20.5, 1.5); acidPool(3.2, -16.5, 1.2);
  // the crashed lander: half buried, open at the nose, its inside is the 'hull' room
  const scorch = mat(TEX.hull, 0x9a968c, .75, .55);
  const lander = new THREE.Mesh(new THREE.CylinderGeometry(4.3, 4.3, 17, 28, 1, true), scorch); lander.rotation.x = Math.PI / 2; lander.position.set(0, 2.3, -42.5); scene.add(lander);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(4.3, .28, 6, 28), M.beam); lip.position.set(0, 2.3, -34); scene.add(lip);
  const bell = new THREE.Mesh(new THREE.ConeGeometry(3.4, 4, 20, 1, true), mat(null, 0x2e2c2a, .6, .7)); bell.rotation.x = -Math.PI / 2; bell.position.set(0, 2.3, -53); scene.add(bell);
  for (const a of [.4, 2.3, 4.1]) { const fin = box(.2, 5, 3, scorch, Math.cos(a) * 5.6, 2.3 + Math.sin(a) * 5.6, -48, scene); fin.rotation.z = a - Math.PI / 2; }
  // wreck field: torn hull plates, some to hide behind
  for (const [x, z, w, d, r] of [[-7, -13, 3, .4, .5], [8.5, -19, 2.6, .4, -.7], [-10, -22, 2.2, .5, 1.1], [5, -26, 3.4, .5, .2], [-4, -28.5, 2.5, .4, -.4], [11, -28, 2, .4, .9]]) {
    const pl = box(w, 1.6, d, scorch, x, .7, z, scene); pl.rotation.y = r; pl.rotation.z = rnd(-.25, .25);
    const c = Math.abs(Math.cos(r)), sn = Math.abs(Math.sin(r)); blockers.push({ x0: x - (c * w + sn * d) / 2, x1: x + (c * w + sn * d) / 2, z0: z - (sn * w + c * d) / 2, z1: z + (sn * w + c * d) / 2 });
  }
  for (let i = 0; i < 40; i++) { const sp = box(rnd(.2, .9), rnd(.05, .3), rnd(.2, .9), scorch, rnd(-14, 14), .05, rnd(-33, -9), scene); sp.rotation.set(rnd(-.3, .3), rnd(0, 3), rnd(-.3, .3)); }
  item('plate1', 'Voyage alloy plate', 35, -9.5, -15, 'plate'); item('plate2', 'Voyage alloy plate', 35, 10.5, -14, 'plate'); item('plate3', 'Voyage alloy plate', 35, -12, -29, 'plate');
  item('cable', 'Spool of voyage cable', 55, 7.5, -30.5, 'cable'); item('pod', 'Preservation chamber, empty', 140, -7, -31.8, 'pod');
  item('core', 'Lander data core', 220, 0, -48.4, 'core');
  item('filt1', 'Spare filter', 0, 12.6, -9.5, 'filter'); item('filt2', 'Spare filter', 0, -2.2, -44, 'filter');
  // the Gannet's lander, coming in later
  HBS.gannetShip = new THREE.Group(); HBS.gannetShip.visible = false; scene.add(HBS.gannetShip);
  box(4, 1.8, 5.5, mat(null, 0x55604c, .7, .5), 0, 1.4, 0, HBS.gannetShip); box(3.4, .3, 4.6, M.stripRed, 0, 2.4, 0, HBS.gannetShip);
  HBS.flame = new THREE.Mesh(new THREE.ConeGeometry(.8, 3, 10), new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: .8 })); HBS.flame.rotation.x = Math.PI; HBS.flame.position.y = -.9; HBS.gannetShip.add(HBS.flame);
  $('fuel').style.display = 'block'; $('fuel').querySelector('.lbl').textContent = 'SUIT FILTER';
  E({ id: 'gannet', trigger: () => HBS.gannetLanded, cp: { x: 0, z: -24 },
    spawn() { spawnEnemy('rival', 10, -13); spawnEnemy('rival', 12.5, -16); spawnEnemy('rivalGun', 13, -11); spawnEnemy('rival', 8, -20.5); HBS.boss = spawnEnemy('boss', 11, -18.5); },
    start() {
      objective('The Gannet\'s crew wants your haul');
      say(L('FLETCHER!', 'That\'s Gannet salvage, Cordon. Put it down and walk back to your skiff.'),
        L('TENDER', 'I\'m not Cordon any more.'), L('FLETCHER!', 'Then nobody\'s coming for you, are they.'),
        'He\'s right. That\'s the first thing anyone down here has said to me that I can\'t argue with.');
      G.musicForce = null;
    },
    clear() { say(countLine(this.c0, G.count), L('DERYA~', 'Well. Fletcher\'s going to be in a mood.'), L('DERYA~', 'I\'m taking the Gannet home before he wakes up and blames the pilot. He always blames the pilot.'),
        L('NOOR~', 'Skiff\'s warm. Get back to the pad before your filter quits.'), L('NOOR~', '...That counter was clean. Don\'t let it go to your head. Your head\'s already full.'));
      objective('Back to the pad'); HBS.extract = true; HBS.gannetLift = 0; SFX.rumble(3); } });
}
function hbTake(it) {
  if (HBS.done) return; // the skiff's books are closed: a pick-up finishing now used to be on the card and never paid
  if (FF && window.flashTakeGuard && window.flashTakeGuard(it)) return; // a flash-forward can hold an item back (the cold open's clamped core)
  if (it.w && HBS.load + it.w > haulCap()) { hint(`Too heavy · ${HBS.load} + ${it.w} kg over ${haulCap()} · bank at the skiff, or ${KEY.use} with nothing near to drop something`, 4.5);
    if (!HBS.beats.heavy) { HBS.beats.heavy = 1; say('One point one g. My arms have opinions about this.'); } return; }
  // Bible: "working stiff, bad at it". The first plate she grabs by the face, not the seam, and it goes back in the grit.
  if (HL && it.kind === 'plate' && !HBS.beats.fumble) { HBS.beats.fumble = 1; SFX.clang(); shake(.15); puff(it.g.position.x, .1, it.g.position.z, DUST, 6, .8, 1, .5);
    say('I get my hands under it like a door I\'m holding for someone. It folds the wrong way, slides, and goes back in the grit.',
      L('NOOR~', 'Seam side. Grab it by the seam. Cordon really doesn\'t teach you anything useful, does it.'),
      'Twenty-one years in the Cordon. Beaten by a sheet of metal on my first morning.');
    hint(`${KEY.use} again · by the seam this time`, 4); return; }
  if (it.kind === 'relic') { it.taken = true; it.g.visible = false; relicGet(it.relic); return; }
  it.taken = true; it.g.visible = false; SFX.ui();
  if (it.w) { HBS.carried.push(it); HBS.load += it.w; }
  if (it.kind === 'filter') { HBS.filter = Math.min(1, HBS.filter + (skillHas('air') ? .6 : .45)); hint('Fresh filter · +45%', 3); if (!HBS.beats.filt) { HBS.beats.filt = 1; say('A clean filter. The air in my mouth stops tasting like a battery.'); } return; }
  HBS.hours += it.hours; HBS.got.push(it); tone(523, .12, 'sine', .06); tone(784, .2, 'sine', .05);
  hint(`+${it.hours} h · ${it.name}`, 3.5); { /* a pick-up never rubs out what she was doing: the goal stays, with the haul in front of it */ const goal = $('obj').textContent.replace(/^Haul: \d+ h · /, ''), fight = G.enc && !G.enc.done;
  objective(HBS.extract ? 'Back to the pad' : HL ? (fight ? goal : `Haul: ${HBS.hours} h · ${it.kind === 'core' || HBS.beats.core ? 'back to the skiff' : 'find the lander\'s data core'}`) : FF ? (G.enc && !G.enc.done ? (G.enc.id === 'flash-captain' ? 'Fletcher · between you and the skiff' : 'A rival crew · get to the skiff') : 'Bank it at the skiff') : fight ? goal : `Haul: ${HBS.hours} h · ${goal}`); }
  if (it.kind === 'pod' && !HBS.beats.pod) { HBS.beats.pod = 1; say('A preservation chamber. Empty. Somebody\'s great-great-grandmother slept in this for two hundred years, and I\'m going to sell it by the kilo.', ...(ES || SAVE.landing ? [] : [L('MIRIAM~', 'Gently with that one. They used to sing to them.')])); /* not on the band after the Landing */ }
  if (it.kind === 'core' && HL && !HBS.beats.core) { HBS.beats.core = 1;
    say(L('MIRIAM~', 'That\'s the one. Lander cores keep their logs. Somebody thought this lander was worth forgetting.'),
      L('SEALER~', 'Captain Sealer would like it noted that he has a bad feeling, and that he is usually right, and that nobody ever notes it.'));
    after(hbGannet, 4500);
  }
}
function hbGannet() {
  if (HBS.gannetCalled) return; HBS.gannetCalled = true; G.musicForce = 'fight';
  say(L('NOOR~', 'Contact. Lander inbound from the north. That\'s the Gannet.'), L('SEALER~', 'They work this coast. They don\'t share it. They have never once shared anything.'),
    L('DERYA~', 'Morning, Commander. Mind if we take the good half?'), L('TENDER', 'Karaca. They gave you a tug.'),
    L('DERYA~', 'They gave me a seat. I\'m only the pilot. Fletcher\'s the one you want to worry about.'));
  objective('Lander inbound'); const s = HBS.gannetShip; s.visible = true; s.position.set(13, 40, -15); HBS.gannetT = 0; SFX.rumble(4);
}
if (HL) MH.intro = () => {
  objective('Salvage the lander · find its data core');
  say('Harbor. From orbit it\'s blue and white. From here it\'s yellow, and it wants to eat my suit.',
    'One point one g. Everything I own weighs more down here, including my opinions.',
    L('SEALER~', 'Captain Desmond Sealer of the Second Opinion, reminding his newest convict that filters cost hours, and hours cost Captain Sealer.'),
    L('NOOR~', 'Filters are on your hip. Spares are yellow. Don\'t make me come down there to change one. I won\'t.'),
    'Noor Lampkeeper is nineteen. Her cousin lived in Lowmarket. She hasn\'t looked at me once.',
    L('MIRIAM~', 'Welcome to the promised land, Commander. Mind the air. It\'s been waiting three hundred years for someone to bite.'));
  hint(`Glowing wreckage is salvage · ${KEY.use} to take it`, 7);
  after(() => hint('Watch the SUIT FILTER bar · yellow canisters refill it', 6), 9000);
};
function hbFilter(dt) {
  const p = player, S = HBS, inside = p.z < S.insideZ; if (S.done) return; // aboard: the skiff has air
  S.filter = Math.max(0, S.filter - dt * (S.drainMul || 1) * (1 + .5 * Math.min(1, S.load / haulCap())) / ((inside ? 260 : 165) * (SAVE.filters ? 1.4 : 1) * (skillHas('air') ? 1.15 : 1))); $('fuelbar').style.width = (S.filter * 100).toFixed(1) + '%';
  if (S.filter <= 0 && p.state !== 'down') {
    if (!G.choosing) p.hp -= dt * 6; p.lastHurt = G.t; if (p.hp <= 0) { p.hp = 0; playerDown(); }
    if (!S.beats.choke) { S.beats.choke = 1; say('The filter\'s gone. The air tastes like a battery and burns like an argument.'); hint('Filter empty · find a yellow canister or get to the pad', 5); }
  }
  if (HL && S.filter < .62 && !S.beats.gauge) { S.beats.gauge = 1; say('Filter at sixty. Plenty. In the Cordon sixty on a boarding pack meant lunch and a second boarding.',
      L('NOOR~', 'That\'s not a fuel gauge. Below half it fouls twice as fast. Sixty means you\'ve got about a third of what you think.'), 'Wonderful. Arithmetic, but hostile.'); }
  if (S.filter < .25 && !S.beats.low) { S.beats.low = 1; say(L('NOOR~', 'Your filter\'s under a quarter. That\'s not a suggestion.')); }
}
function hbPayout(site) {
  const S = HBS, tug = Math.round(S.hours * ((loyal('sealer') >= 1 ? .25 : .3) - .01 * (crewLvl('SEALER') - 1))), con = Math.round(S.hours * Math.max(.2, MKT.cut - .02 * stand('council'))), crewCut = HB && typeof crewOn === 'function' ? Math.round(S.hours * .06 * Math.max(0, crewOn().length - 1)) : 0, mine = S.hours - tug - con - crewCut;
  SAVE.hours += mine; SAVE.drops[site] = (SAVE.drops[site] || 0) + 1; saveGame();
  return { tug, con, mine };
}
if (HL) MH.update = dt => {
  const p = player, S = HBS;
  MH.boss && MH.boss(dt);
  hbFilter(dt);
  // the Gannet comes down
  if (S.gannetCalled && !S.gannetLanded) {
    S.gannetT += dt; const s = S.gannetShip; S.flame.scale.setScalar(1 + Math.sin(G.t * 40) * .2);
    // Derya circles the site once, low, looking it over (she's the best pilot on Harbor and she wants you to know), then sets down
    if (S.gannetT < 4.5) { const a = S.gannetT / 4.5 * Math.PI * 2 - Math.PI / 2; s.position.set(Math.cos(a) * 20, 26 - S.gannetT * 1.5, -22 + Math.sin(a) * 16); s.rotation.y = -a; s.rotation.z = .35; shake(.02);
      if (!S.beats.flyby && S.gannetT > 1.2) { S.beats.flyby = 1; say(L('DERYA~', 'Nice wreck. I\'ll take the nose, you take the rest. That\'s what you do now, isn\'t it? The rest.')); } }
    else { const k = clamp((S.gannetT - 4.5) / 4, 0, 1); s.rotation.y = damp(s.rotation.y, 0, 3, dt); s.rotation.z = damp(s.rotation.z, 0, 3, dt);
      s.position.set(lerp(20, 13, k), lerp(19.2, .2, 1 - (1 - k) * (1 - k)), lerp(-22, -15, k)); shake(.05);
      if (k >= 1) { S.gannetLanded = true; S.flame.visible = false; SFX.clang(); shake(.5); puff(13, .2, -15, DUST, 18, 2.5, 2.5, .8); blockers.push({ x0: 11, x1: 15, z0: -17.8, z1: -12.2 }); } }
  }
  // and after the fight, Derya lifts the Gannet out without its crew
  if (S.gannetLift !== undefined && S.gannetShip.visible) { S.gannetLift += dt; const s = S.gannetShip, k = S.gannetLift; S.flame.visible = true; S.flame.scale.setScalar(1.2 + Math.sin(G.t * 40) * .2);
    s.position.y = .2 + k * k * 2.2; s.position.z = -15 - k * k * 3; s.rotation.x = -Math.min(.4, k * .1);
    if (k < .6) shake(.05); if (k > 1.5 && !blockersFreed) { blockersFreed = true; const i = blockers.findIndex(b => b.x0 === 11 && b.z0 === -17.8); if (i >= 0) blockers.splice(i, 1); }
    if (s.position.y > 60) s.visible = false; }
  // extraction
  if (S.extract && !S.done && p.state !== 'use' && p.z > -6 && Math.hypot(p.x, p.z + 1) < 3.6) {
    S.done = true; G.input = false; SFX.rumble(2.5);
    const { tug, con, mine } = hbPayout('harbor');
    say(L('SEALER~', 'Captain Sealer welcomes his convict home, alive, which is cheaper.'),
      'The skiff lifts. Below me the coast goes back to being nobody\'s.',
      `${S.hours} hours of salvage. The tug takes ${tug}. The Lindqvist concession takes ${con}. I keep ${mine}.`,
      'Tobias Lindqvist earns money every time I bleed. I think about that a lot, down here.',
      { fn: () => after(() => endMission('Tobias Lindqvist earns money every time I bleed.', `Hauled: ${S.hours} h · Second Opinion's cut: ${tug} h · Lindqvist concession: ${con} h · Yours: ${mine} h · Items: ${S.got.map(i => i.name).join(', ') || 'none'} · Your hours on the tug: ${SAVE.hours} h`), 800) });
  }
  if (S.extract) S.padRing.material.opacity = .45 + .4 * Math.sin(G.t * 4);
};
if (HB) MH.world = dt => {
  const S = HBS, sk = S.skiff;
  if (S.landed && S.carried.length && !S.done && (Math.hypot(player.x, player.z + 1) < 3.6 || ((SAVE.tug || {}).skiff && RN && Math.hypot(player.x, player.z + 38) < 3))) {
    const h = S.carried.reduce((a, o) => a + o.hours, 0); S.banked += h; S.carried = []; S.load = 0; SFX.clang(); hint(`Banked on the skiff · ${h} h`, 3);
    if (!S.beats.bank) { S.beats.bank = 1; say('Into the skiff. My shoulders thank me. My filter thanks me. Sealer would charge me for the thanks.'); } }
  if (S.lastLoad !== S.load) { S.lastLoad = S.load; $('haul').hidden = false; $('haulbar').style.width = Math.min(100, S.load / haulCap() * 100) + '%'; $('haullbl').textContent = `HAUL · ${S.load} / ${haulCap()} KG`; }
  // the drop: the skiff comes down out of the cloud and she steps off
  if (S.dropT !== undefined && !S.landed) { S.dropT += dt; const k = Math.min(1, S.dropT / 2.8); sk.position.y = 30 * (1 - k) * (1 - k); S.skFlame.visible = true; S.skFlame.scale.setScalar(1 + Math.sin(G.t * 40) * .2); shake(.04);
    if (k >= 1) { S.landed = true; S.landT = G.t; S.skFlame.visible = false; SFX.clang(); shake(.35); spark(-8.5, .2, 3, 0xcfc49a, 20, 5); player.h.root.visible = true; G.input = true; } }
  // the lift: she boards, it goes
  if (S.done) { S.liftT = (S.liftT || 0) + dt; if (S.liftT > .5) player.h.root.visible = false; if (S.liftT > .8) { sk.position.y += dt * (3 + S.liftT * 9); S.skFlame.visible = true; S.skFlame.scale.setScalar(1.3 + Math.sin(G.t * 40) * .2); } }
  // rain follows the camera, slanted by the wind
  const rp = S.rain.rp, cx = camera.position.x, cz = camera.position.z;
  for (let i = 0; i < S.rain.N; i++) {
    const o = i * 6; let y = rp[o + 1] - dt * 18, x = rp[o] - dt * 4;
    if (y < 0) { y = rnd(14, 22); x = cx + rnd(-26, 26); rp[o + 2] = rp[o + 5] = cz + rnd(-26, 18); }
    rp[o] = x; rp[o + 1] = y; rp[o + 3] = x - .25; rp[o + 4] = y - .9;
  }
  S.rainMesh.geometry.attributes.position.needsUpdate = true;
  S.rainMesh.visible = player.z > S.insideZ && !S.noRain;
  S.sea.position.y = -.7 + Math.sin(G.t * .4) * .05;
  // lightning in the storm wall
  S.lt = (S.lt || 6) - dt;
  if (S.lt <= 0) { S.lt = rnd(7, 15); S.flash = .35; after(() => SFX.thunder(), rnd(900, 2400)); }
  if (S.flash > 0) { S.flash -= dt; hemi.intensity = 1.42 + S.flash * 5; S.stormMat.color.setScalar(1 + S.flash * 3); } else { hemi.intensity = 1.42; S.stormMat.color.setScalar(1); }
  // Meridian through a gap in the cloud
  const a = G.t * .01; S.star.position.set(Math.cos(a) * 500, 260, -300 + Math.sin(a) * 200); S.star.material.opacity = clamp(Math.sin(G.t * .07) * 2 - 1, 0, 1);
  for (const it of S.items) if (!it.taken) { it.g.children.forEach(m => { if (m.material && m.material.emissive) m.material.emissiveIntensity = 1 + .5 * Math.sin(G.t * 3 + it.x); }); it.g.rotation.y += it.kind === 'core' ? dt : 0; }
};

// ================================================================ CHAPTER FOUR · STRUCK (about Day 50)
// The inquiry in narration, Ruth Tender reading her daughter off the Roll, the harness bell. Then the spoke lift:
// four minutes from the Floor to the Spine, gravity falling from 0.9 g to nothing, in chains, against Ruslan Ferrier's three.
const STS = { phase: 'vaults', ride: 0, beats: {} };
// struck: lifted to game/levels/struck.js (loaded on demand)
function stStrike() {
  STS.phase = 'struck'; G.input = false; objective('');
  say('The inquiry takes four days.', 'Advocate-General Okafor holds up a piece of Listening dish and says they pulled it out of the breach. My knock on Day 0 broke Lowmarket.',
    'Idris testifies that I sealed the Eight early. He doesn\'t look at me. He has every right.',
    'Derya Karaca is asked to testify against me. She says no, which costs her, and I don\'t understand why.',
    'Speaker Gauge calls for the Drop. Tobias Lindqvist says nothing at all. Sentence: the Drop, for life.',
    'They let me watch them strike me from the Roll. That\'s a courtesy.',
    L('RUTH', 'Tender. Commander, the Cordon. Stood her watch at the blockade and the bearing.'),
    { fn: () => { STS.lineMat.color.set(0x2a2e33); SFX.clang(); shake(.2); } },
    L('RUTH', 'Struck.'),
    'Being struck from the Roll is nothing, legally. Socially, it is death. My mother is very good at her job.',
    { fn: () => { stFade(() => { STS.phase = 'bell'; G.input = true; objective('The cell'); hint(`${KEY.use} · take what she brought`, 6);
      say('That night she comes to my cell.', L('RUTH', 'They gave me your father\'s things after. I kept this back.')); }); } });
}
function stBell() {
  STS.phase = 'given'; G.input = false; tone(1320, 1.4, 'sine', .08); tone(1980, 1, 'sine', .03);
  const bellM = new THREE.Mesh(new THREE.CylinderGeometry(.03, .06, .09, 10), new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: .3, metalness: .9 })); bellM.position.set(-.17, .02, .14); player.h.parts.spine.add(bellM);
  say('His harness bell. Riggers wear them so the crew can hear where they are on the hull.',
    L('TENDER', 'You struck me.'), L('RUTH', 'I struck you so they\'d leave the rest of us alone. One day you\'ll understand it, and you\'ll hate that you do.'),
    L('RUTH', 'Wear it where they\'re sending you. Let somebody hear where you are.'),
    { fn: () => stFade(() => { STS.phase = 'car'; player.x = 0; player.z = -25.2; player.yaw = Math.PI; G.input = true; camYaw = 0; }) });
}
function stFade(fn) { const f = $('flash'); f.style.background = '#000'; f.style.transition = 'opacity .6s'; f.style.opacity = 1; after(() => { fn(); f.style.opacity = 0; after(() => { f.style.background = '#ff2a1a'; f.style.transition = ''; }, 700); }, 700); }
function stDescent() {
  stFade(() => { objective(''); });
  say('They put us in a Lindqvist lander with the ore buckets. The news shows the launch. Somewhere a canteen goes back to lunch.',
    'The lander drops through the cloud, and for the first time in my life the sky doesn\'t have another side.',
    L('MIRIAM', 'Welcome to the promised land.'),
    { fn: () => after(() => endMission('Welcome to the promised land.', `Struck from the Roll · Sentence: the Drop, for life · Down in the lift: ${G.count} · Carried: one harness bell`), 1200) });
}
// struck: lifted to game/levels/struck.js (loaded on demand)
// struck: lifted to game/levels/struck.js (loaded on demand)
// struck: lifted to game/levels/struck.js (loaded on demand)

// ---------------------------------------------------------------- Fletcher: the Gannet's boss fights like he means it
if (HL) MH.boss = dt => {
  const B = HBS.boss, p = player; if (!B) return;
  if (!B.alive) { if (!HBS.bossLine) { HBS.bossLine = 1; say(L('FLETCHER!', 'Keep the coast, then. It\'ll kill you slower than I would.')); } if (HBS.chg) { scene.remove(HBS.chg.lane); HBS.chg = null; } return; }
  if (!HBS.p2 && B.hp < B.T.hp * .5) {
    HBS.p2 = true; B.T = { ...B.T, speed: 3.1, windup: .65 }; SFX.warn(true); shake(.3);
    say(L('FLETCHER!', 'Gannet! Off the lander, all of you! She\'s one convict!'), 'He\'s right. I\'m one convict. I am also extremely annoyed.');
    spawnEnemy('rival', 13.5, -12.5).wake = .3; spawnEnemy('rival', 12, -17.8).wake = .6;
  }
  // stage three: a quarter left, he tears a strut off the wreck and swings that instead; and he stops waiting between charges
  if (HBS.p2 && !HBS.p3 && B.hp < B.T.hp * .25) {
    HBS.p3 = true; B.T = { ...B.T, reach: 2.9, dmg: 26, windup: .8, speed: 2.6 }; SFX.clang(); shake(.35); debris(B.x, 1.4, B.z, 10, 0x9a968c, 4);
    if (B.h.parts && B.h.parts.rFore) { const strut = new THREE.Mesh(new THREE.BoxGeometry(.12, .12, 2.2), M.beam); strut.position.set(0, -.3, .9); B.h.parts.rFore.add(strut); }
    say(L('FLETCHER!', 'You think the wreck\'s yours? Have some.'), 'He rips a strut off the lander one-handed. One point one g, and he does it one-handed.', 'Longer reach, slower swing. He\'ll come twice now. Don\'t be where he\'s looking.');
    HBS.chT = 1.2; }
  // the charge: a lane lights up on the ground, then he comes down it
  HBS.chT = (HBS.chT === undefined ? 5 : HBS.chT) - dt;
  const d = Math.hypot(p.x - B.x, p.z - B.z);
  if (!HBS.chg && HBS.chT <= 0 && d > 3.2 && d < 13 && B.state === 'idle' && B.y === 0) {
    const a = Math.atan2(p.x - B.x, p.z - B.z), len = Math.min(d + 2, 14);
    const lane = new THREE.Mesh(new THREE.BoxGeometry(1.1, .03, len), new THREE.MeshBasicMaterial({ color: 0xff3a14, transparent: true, opacity: .5, depthWrite: false }));
    lane.position.set(B.x + Math.sin(a) * len / 2, .04, B.z + Math.cos(a) * len / 2); lane.rotation.y = a; scene.add(lane);
    HBS.chg = { t: 0, a, lane, hit: false, second: !!HBS.second }; HBS.second = false; B.wake = 2; B.yaw = a; B.charging = false; B.chargeWall = false; SFX.warn(true);
    if (!HBS.beats.charge) { HBS.beats.charge = 1; hint(`Red lane: he's about to charge · ${KEY.dg} out of it`, 4); }
  }
  const c = HBS.chg;
  if (c) {
    c.t += dt; B.yaw = c.a; B.h.visorMat.emissiveIntensity = 4;
    if (c.t < .85) c.lane.material.opacity = .35 + .4 * Math.abs(Math.sin(c.t * 14));
    else if (c.t < 1.35 && !B.chargeWall) {
      B.charging = true; B.vx = Math.sin(c.a) * 13; B.vz = Math.cos(c.a) * 13; c.lane.material.opacity = .15;
      if (!c.hit && Math.hypot(p.x - B.x, p.z - B.z) < 1.35) { c.hit = true; if (hurtPlayer(20, Math.sin(c.a) * 2, Math.cos(c.a) * 2)) { if (!SAVE.boots) playerKnockdown(Math.sin(c.a) * 7, Math.cos(c.a) * 7); else SFX.big(); } }
    } else { scene.remove(c.lane); HBS.chg = null; B.wake = 0; B.charging = false; B.vx *= .2; B.vz *= .2;
      if (B.chargeWall) { B.chargeWall = false; B.state = 'stagger'; B.st = -.9; SFX.clang(); shake(.4); spark(B.x, 1.2, B.z, 0xffffff, 12, 4); debris(B.x, 1.3, B.z, 14, 0x55595e, 5); puff(B.x, 1, B.z, DUST, 8, 1.2, 1.3, .5); smoke(B.x, 1.4, B.z, 4, .5, 1.4, 4); } HBS.chT = HBS.p3 && !c.second ? .45 : HBS.p2 ? rnd(3.5, 5) : rnd(5.5, 8); HBS.second = HBS.p3 && !c.second;
      if (!c.hit && !HBS.beats.missed) { HBS.beats.missed = 1; say('He hits the wreck behind me instead. It doesn\'t move. Neither, for a second, does he.'); B.state = 'stagger'; B.st = -.6; } }
  }
};

// ================================================================ FLASH-FORWARDS (Act One)
// The game opens on Harbor, fifty days on, then cuts back to the Ox; between Act One's chapters it jumps forward again.
// Each one is a short drop that teaches one piece of how drops work, inside a story moment, so when the Drop opens
// after Struck the player already knows it. No tutorial screens: Noor and Sealer say it on the band, the way real drops do.
//   coldopen  the suit filter, carrying salvage on her back, banking it at the skiff, a rival crew
//   ff2       spare filters, acid pools (knock them in), a thief who takes what's on her back, banking in trips
// To add one: a MISSIONS entry, a FF flag test, a FLASH entry here, and a link in the NEXT chain (engine/36-flow.js).
const FLASH = {
  coldopen: { card: 'HARBOR · FIFTY DAYS FROM NOW', filter: .55, next: 'ox', pry: 3.2, captain: true,
    items: [['co-core', 'Lander data core', 220, 1.5, -30, 'core'], ['co-plate', 'Voyage alloy plate', 35, -8, -22, 'plate'], ['co-filt', 'Spare filter', 0, -6, -14, 'filter']],
    want: 'co-core', foes: [['rival', 8, -26], ['rival', -9, -30], ['rivalGun', 10, -34]],
    intro: () => ['Harbor. The air wants to eat my suit, my filter\'s at half, and there\'s a data core forty metres from my skiff.',
      L('NOOR~', 'Filter\'s at fifty. Below half it fouls twice as fast. There\'s a yellow canister on your left. Don\'t argue with me about arithmetic.'),
      'Everyone calls me Tender. Fifty days ago that name was on posters.'],
    took: () => [L('SEALER~', 'Captain Sealer reminds you that the core is worth more than you are. Legally. Carry it to the skiff.'), L('CREW!', 'That\'s ours, convict!'), 'Of course it is.'],
    end: () => ['The skiff lifts. Below me a rival crew is picking itself up off the grit, counting its teeth.',
      'Fifty days ago I was the most famous soldier in the sky. A Commander. A statue in the Floor Gardens with the chin wrong. A name the Council liked to say out loud.',
      'Let me tell you how that went.'] },
  ff2: { card: 'HARBOR · DAY SIXTY-THREE', filter: .7, next: 'medals',
    items: [['f2-pod', 'Preservation chamber, empty', 140, -7, -30, 'pod'], ['f2-plate1', 'Voyage alloy plate', 35, 8, -20, 'plate'], ['f2-plate2', 'Voyage alloy plate', 35, 5, -32, 'plate'], ['f2-filt', 'Spare filter', 0, -11, -18, 'filter']],
    want: 'f2-pod', pools: [[2, -24, 1.6], [-3, -17, 1.2]], foes: [['rival', 10, -14], ['rival', -11, -24], ['rival', 9, -32]],
    intro: () => ['Day sixty-three. Thirteen days on Harbor, and I\'ve learned three things.', 'The air wants my suit. The acid doesn\'t take sides. And other convicts will take the plate off your back if you let them.',
      L('NOOR~', 'Two acid pools by the wreck. Knock them in, not yourself. And you can\'t carry the chamber with the plates on you. Make trips.'), 'Noor hasn\'t said a word to me in thirteen days that wasn\'t about filters.'],
    took: () => [L('CREW!', 'She\'s got the chamber. Take it off her!'), L('NOOR~', 'They grab and run. Hit them and they drop it.')],
    end: () => ['The skiff lifts. The chamber\'s strapped down behind me, empty, the way it\'s been for three hundred years.', 'Thirteen days. Before this there were medals. Let\'s go back to the medals.'] },
};
if (FF) {
  const F = FLASH[MISSION], FS = { done: false, beats: {} };
  // the look of a flash-forward: cooler, washed out, darker at the edges; and a card saying when we are
  POST.sat = .6; POST.vig = .64; POST.grade.setRGB(.93, .99, 1.08);
  HBS.filter = F.filter; HBS.hours = 0;
  for (const a of F.items) item(...a);
  for (const [x, z, r] of F.pools || []) acidPool(x, z, r);
  E({ id: 'flash-rivals', trigger: () => HBS.items.some(i => i.id === F.want && i.taken), cp: { x: 0, z: -12 },
    spawn() { for (const [t, x, z] of F.foes) spawnEnemy(t, x, z).wake = rnd(.2, .9); },
    start() { G.musicForce = 'fight'; objective('A rival crew · get to the skiff'); say(...F.took()); },
    clear() { G.musicForce = null; FS.rivalsDone = true; say(countLine(this.c0, G.count)); objective(F.captain ? 'Back to the skiff' : 'Bank it at the skiff'); } });
  // the core is clamped in its cradle: hold Use to break the clamps, while the filter drains and a scout comes running
  const PRY = { need: F.pry || 0, t: 0, done: !F.pry, started: false, scout: false, sp: 0 };
  window.flashTakeGuard = it => { if (PRY.done || it.id !== F.want) return false;
    if (!PRY.started) { PRY.started = true; say('The core\'s still clamped in its cradle. Three bolts, rusted the colour of the grit.', L('NOOR~', 'Lean on it. Your filter won\'t thank you.')); hint(`Hold ${KEY.use} to break the clamps`, 5); }
    return true; };
  function pryTick(dt) { if (PRY.done || !PRY.started) return; const it = HBS.items.find(i => i.id === F.want); if (!it) return;
    if (Math.hypot(it.x - player.x, it.z - player.z) < 1.7 && G.useHeld) { PRY.t += dt; HBS.filter = Math.max(0, HBS.filter - dt * .012); PRY.sp -= dt;
      if (PRY.sp <= 0) { PRY.sp = .14; spark(it.x + rnd(-.3, .3), .5, it.z + rnd(-.3, .3), 0xffc46a, 3, 2.5); }
      if (!PRY.scout && PRY.t > .9) { PRY.scout = true; spawnEnemy('rival', it.x + 8, it.z - 3).wake = .3; say(L('CREW!', 'Oi! Hands off our core!')); }
      objective(`Break the clamps · ${Math.min(100, Math.round(PRY.t / PRY.need * 100))}%`);
      if (PRY.t >= PRY.need) { PRY.done = true; SFX.clang(); shake(.12); say('The last bolt goes with a sound like a bad knee.'); objective('Take the data core'); hint(`${KEY.use} · take it`, 3); } } }
  // Fletcher of the Gannet, between her and the skiff on the way back
  if (F.captain) E({ id: 'flash-captain', trigger: () => FS.rivalsDone && HBS.items.some(i => i.id === F.want && i.taken) && player.z > -19, cp: { x: 0, z: -15 },
    spawn() { spawnEnemy('heavy', 9, -8.5).wake = .5; spawnEnemy('rivalGun', -9.5, -10.5).wake = 1.1; spawnEnemy('rival', 10.5, -12).wake = 1.6; },
    start() { G.musicForce = 'fight'; objective('Fletcher · between you and the skiff');
      say(L('FLETCHER!', 'That\'s Gannet salvage, convict. We were here first.'), L('FLETCHER!', 'We\'re always here first.'),
        'Captain Fletcher of the Gannet. Every site on this coast, he\'s there first, or says he was.', L('NOOR~', 'He\'s slow on his left. Everyone on this coast knows that except him.')); },
    clear() { G.musicForce = null; say(countLine(this.c0, G.count), L('NOOR~', 'Skiff. Now. Before he remembers he has friends.')); objective('Bank it at the skiff'); } });
  // ---- a new player's first minute: a card with the controls for whatever they're holding, then a checklist that ticks
  // itself off as they do each thing (no walls of text; the radio does the explaining)
  function onboardRender() { const el = $('onboard'); if (!el) return; const pad = GP_ON();
    const rows = [[pad ? 'Left stick' : COARSE ? 'Left thumb' : 'W A S D', 'Move'], [pad ? 'Right stick' : COARSE ? 'Drag the right side' : 'Mouse (drag)', 'Look around'], [KEY.sprint, 'Sprint'],
      [KEY.use, 'Use · take · talk (hold for longer jobs)'], [KEY.atk, 'Strike · hold for a heavy blow'], [KEY.dg, 'Dodge · late in a red windup to counter'], [KEY.sh, 'Shove · grab and throw'], [KEY.pause, 'Pause · settings · the move list']];
    el.innerHTML = `<h2>${pad ? 'On the controller' : COARSE ? 'On the screen' : 'On the keyboard'}</h2><div class="obgrid">${rows.map(([k, v]) => `<div><b>${k}</b><span>${v}</span></div>`).join('')}</div>
      <p class="obnote">The radio will tell you the rest. Listen to Noor. She's rude, but she's right.</p><button class="go" id="obGo" type="button">${pad ? 'A · ' : ''}Got it</button>`;
    $('obGo').onclick = () => { el.remove(); SAVE.onboarded = 1; saveGame(); G.input = true; startIntro(); }; }
  window.onboardRender = onboardRender;
  const STEPS = () => [['move', 'Move'], ['look', 'Look around'], ['filt', `Take the yellow spare filter (${KEY.use})`], ['core', 'Take the data core'], ['strike', `Strike (${KEY.atk})`], ['dodge', `Dodge (${KEY.dg})`], ['bank', 'Bank the core at the skiff']];
  const step = { on: MISSION === 'coldopen' && !SAVE.tutDone, done: {}, sx: null, yaw: null };
  function stepsTick() { G.firstSteps = step.on; if (!step.on || G.phase !== 'play' || $('onboard') || !HBS.landed) return; const p = player, D = step.done;
    if (step.sx === null) { step.sx = p.x; step.sz = p.z; step.yaw = camYaw; }
    if (Math.hypot(p.x - step.sx, p.z - step.sz) > 3) D.move = 1; if (Math.abs(camYaw - step.yaw) > .8) D.look = 1;
    const it = id => HBS.items.find(i => i.id === id); if (it('co-filt') && it('co-filt').taken) D.filt = 1; if (it('co-core') && it('co-core').taken) D.core = 1;
    if (['jab', 'cross', 'knee', 'heavy', 'charging', 'takedown'].includes(p.state)) D.strike = 1; if (p.state === 'dodge' || p.state === 'counter') D.dodge = 1; if (FS.done) D.bank = 1;
    const el = $('tut'); el.hidden = false; setHTML(el, '<b>FIRST STEPS</b>' + STEPS().map(([k, l]) => `<div class="${D[k] ? 'ok' : 'todo'}">${l}</div>`).join(''));
    if (STEPS().every(([k]) => D[k])) { step.on = false; G.firstSteps = false; SAVE.tutDone = 1; saveGame(); after(() => { el.hidden = true; }, 1500); } }
  function startIntro() {
    const c = document.createElement('div'); c.id = 'ffCard'; c.textContent = F.card; document.body.appendChild(c); setTimeout(() => c.remove(), 5200);
    objective(F.want === 'co-core' ? 'Get the data core to the skiff' : 'Get the chamber to the skiff');
    say(...F.intro());
  }
  MH.intro = () => {
    if (MISSION === 'coldopen' && !SAVE.onboarded) { G.input = false; const el = document.createElement('div'); el.className = 'ov'; el.id = 'onboard'; document.body.appendChild(el); onboardRender(); return; }
    startIntro();
  };
  MH.update = dt => {
    const p = player, S = HBS; hbFilter(dt); stepsTick(); pryTick(dt);
    const want = S.items.find(i => i.id === F.want), banked = want && want.taken && !S.carried.includes(want) && !(enemies.some(e => e.loot === want));
    if (banked && !FS.done && (!G.enc || G.enc.done) && p.z > -6 && Math.hypot(p.x, p.z + 1) < 3.8) {
      FS.done = HBS.done = true; G.input = false; SFX.rumble(2.5);
      if (MISSION === 'coldopen') { SAVE.coldOpen = 1; saveGame(); }
      try { sessionStorage.setItem('qb-from-flash', MISSION); } catch (e) { }
      say(...F.end(), { fn: () => { $('fade').classList.add('on'); after(() => { location.hash = F.next; }, 1600); } });
    }
  };
}
// ================================================================ THE SECOND OPINION (hub, in orbit over Harbor)
// Talk to the crew, spend your hours on gear (saved on this device), pick the next drop.
const TGS = { near: null, talk: {} };
const GEAR = [
  { id: 'cutter', name: 'Plasma cutter', desc: 'opens sealed lockers on contract sites', cost: 120, right: true },
  { id: 'grapple', name: 'Grapple line', desc: 'SHOVE at range pulls an enemy to you', cost: 150, right: true },
  { id: 'scanner', name: 'Site scanner', desc: 'marks salvage, earlier warning on charges', cost: 100, right: true },
  { id: 'boots', name: 'Mag-grip boots', desc: 'longer dodge, charges can\'t knock you down', cost: 90, right: true },
  { id: 'filters', name: 'Better filters', desc: 'filters last 40% longer', cost: 60 },
  { id: 'plate', name: 'Plated suit', desc: 'take 25% less damage on Harbor', cost: 90 },
  { id: 'spare', name: 'Spare filter on every drop', desc: 'a yellow canister waits at the pad', cost: 40 },
];
const CREW = {
  SEALER: { suit: 0x6a5838, trim: 0x2a2218, visor: 0xffd38a, scale: 1.08, at: [-2.6, -2.2], lines: [
    ['SEALER', 'Captain Desmond Sealer, of the Second Opinion. Named for the second opinion of the doctor who told me I\'d die in debt. He was also right.'],
    ['SEALER', 'Thirty percent for the tug, and the concession takes what the concession takes. I don\'t make the rules. I just make sure they\'re followed by other people.'],
    ['SEALER', 'Captain Sealer would like it noted that he is a coward with excellent instincts. They\'re the same thing, mostly.'] ] },
  NOOR: { suit: 0x2f6a6a, trim: 0x163232, visor: 0x9ff0e0, scale: .9, at: [2.8, -2.4], lines: [
    ['NOOR', 'Don\'t.'],
    ['NOOR', 'My cousin sold lamp oil in Lowmarket. On the far side of the Eight. You never knew her name. You only knew the number.'],
    ['NOOR', 'I check your filters because a dead convict is paperwork. Don\'t mistake it for anything.'] ] },
  MIRIAM: { suit: 0x5a4a6a, trim: 0x2a2232, visor: 0xe0d0ff, scale: .92, at: [-2.6, -6.2], lines: [
    ['MIRIAM', 'Miriam Achterberg. I kept the Structure archive for thirty years, until I went looking in the parts of it nobody was supposed to read.'],
    ['MIRIAM', 'Every site down there is a page somebody tore out of the record. We sell the pages by the kilo. I try to read them first.'],
    ['MIRIAM', 'They call the first colony a failure. Ask yourself who decided that, and how quickly.'] ] },
  RUSLAN: { suit: 0x5d6066, trim: 0x2a2c30, visor: 0xff8a50, scale: 1.1, at: [-1.7, -6.5], lines: [
    ['RUSLAN', 'Sealer put me on your crew. I asked for any other one.'],
    ['RUSLAN', 'You looked at every one of us. In the lift. I saw you do it.'],
    ['RUSLAN', 'If you go down there and don\'t come back, I\'m not carrying you. ...I\'ll think about it.'] ] },
};
if (TG) {
  scene.background.set(0x020306); scene.fog.color.set(0x05070a); scene.fog.near = 20; scene.fog.far = 200;
  hemi.intensity = 1.7; player.x = 0; player.z = -3.5; player.yaw = Math.PI; G.checkpoint = { x: 0, z: -3 }; G.gravity = 8.8;
  // the mess: a table, bunks folded against the wall, everything patched
  box(3, .8, 1.2, M.crate, 0, .4, -4.6, level, 1); blockers.push({ x0: -1.5, x1: 1.5, z0: -5.2, z1: -4 });
  for (const sx of [-4.2, 4.2]) box(.4, 2.4, 3, M.dark, sx, 1.2, -2, level);
  blockers.push({ x0: -4.5, x1: -4, z0: -3.5, z1: -.5 }, { x0: 4, x1: 4.5, z0: -3.5, z1: -.5 });
  // the gear bench, three terminals
  box(.7, 1, 4.4, M.dark, -4.1, .5, -6.2, level);
  box(.7, 1, 5.4, M.dark, 4.1, .5, -6.4, level); blockers.push({ x0: 3.75, x1: 4.5, z0: -9.1, z1: -3.7 });
  GEAR.forEach((g, i) => {
    const j = GEAR.filter(o => !!o.right === !!g.right).indexOf(g), z = (g.right ? -4.3 : -4.6) - j * (g.right ? 1.3 : 1.4), sx = g.right ? 1 : -1;
    const scr = box(.05, .45, .9, SAVE[g.id] ? M.stripAmber : M.screen, sx * 3.73, 1.25, z, level);
    USES.push({ id: 'gear-' + g.id, x: sx * 3.2, z, r: 1.1, label: () => SAVE[g.id] ? `${g.name} · owned` : `${KEY.use}: ${g.name} (${g.desc}) · ${g.cost} h`,
      can: () => true, use: () => { if (SAVE[g.id]) { hint(`${g.name} · already fitted`, 3); return; }
        if (SAVE.hours < g.cost) { hint(`${g.name} costs ${g.cost} h · you have ${SAVE.hours} h`, 3); say(L('SEALER', 'Captain Sealer runs a tug, not a charity. Come back richer.')); return; }
        SAVE.hours -= g.cost; SAVE[g.id] = 1; saveGame(); $('cnt').textContent = SAVE.hours; scr.material = M.stripAmber; tone(523, .12, 'sine', .06); tone(784, .2, 'sine', .05); hint(`${g.name} fitted · ${SAVE.hours} h left`, 3); } });
  });
  blockers.push({ x0: -4.5, x1: -3.75, z0: -8.4, z1: -4 });
  // the drop bay: the skiff, and the board where she picks the next site
  const skiff = new THREE.Group(); skiff.position.set(0, 0, -16.5); level.add(skiff);
  box(3.2, 1.4, 4.4, mat(TEX.hull, 0xb0aa8c, .7, .5), 0, 1.2, 0, skiff); box(2.6, .3, 3.6, M.hazard, 0, 2.05, 0, skiff, .6);
  blockers.push({ x0: -1.7, x1: 1.7, z0: -18.8, z1: -14.2 });
  const board = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#10161a'; g.fillRect(0, 0, w, h); g.fillStyle = '#3fd28a'; g.font = 'bold 28px monospace'; g.fillText('CONCESSION SITES', 24, 44);
    g.font = '20px monospace'; const nx = exileNext(); let y = 92;
    for (const [c, tag] of [[EXILE[0], 'A'], [EXILE[1], 'B'], [EXILE[2], 'C'], [EXILE[4], 'X'], [EXILE[5], 'S']]) { const st = exileDone(c.k) ? 'WORKED' : nx && nx.k === c.k ? 'NEXT' : exileOpen(c.k) ? 'OPEN' : c.k === 'landing' ? 'FORBIDDEN' : 'NO CLEARANCE';
      g.fillStyle = st === 'NEXT' ? '#ffd27a' : st === 'WORKED' ? '#3fd28a' : '#ff6a4a'; g.fillText(`${tag}  ${c.board.padEnd(13, '.')} ${st}`, 24, y); y += 28; }
    g.fillStyle = '#7fa8a0'; g.font = '16px monospace'; g.fillText('CONTRACTS: TERMINAL BY THE SKIFF', 24, 238); }, false);
  const bm = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), new THREE.MeshBasicMaterial({ map: board })); bm.position.set(5.2, 2.2, -13); bm.rotation.y = -Math.PI / 2; level.add(bm);
  for (const [id, z, hash, name] of [['drop-lander', -11.4, 'harbor', 'the coast lander'], ['drop-terra', -12.9, 'terra', 'Terraforming Station Six'], ['drop-outpost', -14.4, 'outpost', 'Survey Station Fourteen'], ['drop-escape', -17.4, 'escape', 'the coast, into the storm']]) {
    box(.5, 1, .6, M.dark, 5, .5, z, level); blockers.push({ x0: 4.7, x1: 5.5, z0: z - .3, z1: z + .3 });
    USES.push({ id, x: 4.3, z, r: 1, label: () => exileOpen(hash) ? `${KEY.use}: drop on ${name}${exileNext() && exileNext().k === hash ? ' · the story' : ''}` : `No clearance yet · ${exilePrev(hash).name} first`, can: () => true, use: () => { if (!exileOpen(hash)) { say(L('SEALER', `Captain Sealer doesn't have clearance for that one yet. ${exilePrev(hash).name} first.`)); return; } G.input = false; say(L('SEALER', 'Skiff\'s warm. Captain Sealer will be right here, at a safe distance.')); SFX.rumble(1.5); after(() => { location.hash = hash; }, 1800); } });
  }
  // the crew
  for (const [name, c] of Object.entries(CREW)) {
    // aboard, the helmets come off: each in the same anime style as Tender, with their own face and hair
    const LOOK = CREW_LOOKS[name] || {};
    c.h = humanoid({ suit: c.suit, trim: c.trim, visor: c.visor, scale: c.scale, kind: 'convict', name, anime: !!LOOK.look, hair: LOOK.hair, hairStyle: LOOK.hs, look: LOOK.look });
    if (c.h.setHelmet) c.h.setHelmet(false); c.x = c.at[0]; c.z = c.at[1]; c.yaw = 0; c.ph = rnd(0, 6); c.i = 0;
    if ((SAVE.injured || {})[name]) { c.injured = true; c.x = 3.9; c.z = [3.6, 6.2, 8.8, 6.2][Object.keys(CREW).indexOf(name)]; c.yaw = -Math.PI / 2; }
    c.blk = { x0: c.x - .35, x1: c.x + .35, z0: c.z - .35, z1: c.z + .35 }; blockers.push(c.blk);
    USES.push({ id: 'talk-' + name, x: c.x, z: c.z, r: 1.6, label: () => `${KEY.use}: talk to ${name[0] + name.slice(1).toLowerCase()}`, can: () => true,
      use: () => { flushStale(0); queue.length = 0; c.talking = G.t + 4; c.yaw = Math.atan2(player.x - c.x, player.z - c.z);
        if (c.injured) { say(L(name, { NOOR: 'I\'m resting. Under protest. Go away. ...Bring tea first.', RUSLAN: 'Next drop. I\'ll be up for the next one.', MIRIAM: 'My hip and I have agreed to read for a while.', SEALER: 'Captain Sealer is indisposed.' }[name])); return; }
        const d = SAVE.lastDrop; SAVE.heard = SAVE.heard || {}; if (d && SAVE.heard[name] !== d.id) { SAVE.heard[name] = d.id; saveGame(); say(L(name, afterDrop(name, d))); return; }
        const l = c.lines[c.i % c.lines.length]; c.i++; say(L(l[0], l[1])); if (c.i === 1) hint(`${name[0] + name.slice(1).toLowerCase()} · level ${crewLvl(name)}: ${LVL_TXT[name][crewLvl(name) - 1]}`, 4); } });
  }
}
// ================================================================ THE CREW BETWEEN DROPS: who's talking in the mess, how they grow, how the tug looks
// crew levels: every three drops they come down on, they get better at what they do (Sealer grows with the tug's runs)
function crewLvl(n) { if (n === 'SEALER') return 1 + Math.min(3, Math.floor((SAVE.runs || 0) / 4)); const k = { NOOR: 'noor', RUSLAN: 'ruslan', MIRIAM: 'miriam' }[n]; return 1 + Math.min(3, Math.floor(((SAVE.crewDrops || {})[k] || 0) / 3)); }
const LVL_TXT = { NOOR: ['marks salvage, swaps a filter', 'also marks lockers and caches', 'swaps your filter twice', 'sees the whole site'], RUSLAN: ['fights beside you', 'hits harder', 'takes more punishment', 'hits like a door'], MIRIAM: ['+20% salvage', '+25% and finds caches', '+30%', '+35%'], SEALER: ['tug takes 30%', 'tug takes 29%', 'tug takes 28%', 'tug takes 27%'] };
// conversations in the mess after a drop: two of them, you can listen or put a word in
const SCENES = [
  { id: 'lost', who: ['SEALER', 'NOOR'], cond: d => d.lost, lines: [['SEALER', 'Four hundred kilos of voyage alloy, Noor. On a planet. In a storm.'], ['NOOR', 'And one convict, in the skiff, breathing. Do the sums again.'], ['SEALER', 'I did. The convict doesn\'t sell.']],
    join: [['"I\'d leave it again."', [['NOOR', 'Good.'], ['SEALER', 'Captain Sealer will be in his bunk, grieving.']], 'noor'], ['"Next time I\'ll make it."', [['NOOR', 'No, you won\'t. Not if I\'m on the radio.']], null]] },
  { id: 'pushed', who: ['NOOR', 'RUSLAN'], cond: d => d.pushed, lines: [['NOOR', 'One more room. She went down one more room with a filter at forty percent.'], ['RUSLAN', 'And came back with a navigation core.'], ['NOOR', 'And came back. That\'s the bit I\'m talking about.']],
    join: [['"It was worth it."', [['RUSLAN', 'Hm. It was.'], ['NOOR', 'You two deserve each other.']], 'ruslan'], ['"You\'re right. I pushed it."', [['NOOR', '...Thank you.']], 'noor']] },
  { id: 'log', who: ['MIRIAM', 'SEALER'], cond: d => d.log, lines: [['MIRIAM', 'Desmond, how long have you flown the coast?'], ['SEALER', 'Long enough to know that question ends with me flying somewhere forbidden.'], ['MIRIAM', 'Hold for the second launch. That\'s what the radio said, the night of the Drowning. There was no second launch.']],
    join: [['"Then where did the first one go?"', [['MIRIAM', 'Up. To the domes on the hill. And then to orbit.'], ['SEALER', 'I\'m going to make tea. I\'m going to make a lot of tea.']], 'miriam'], ['Just listen.', [], null]] },
  { id: 'hurt', who: ['RUSLAN', 'NOOR'], cond: () => Object.keys(SAVE.injured || {}).length > 0, lines: [['NOOR', 'Hold still. I said hold still.'], ['RUSLAN', 'I\'m holding still. This is me holding still.'], ['NOOR', 'This is you being a wall with opinions.']],
    join: [['"How bad?"', [['NOOR', 'Bad enough to sit one out. Not bad enough to stop complaining.']], null], ['"That one was on me."', [['RUSLAN', '...No. It was on them. You counted them, I heard.']], 'ruslan']] },
  { id: 'boss', who: ['RUSLAN', 'SEALER'], cond: d => d.boss, lines: [['SEALER', 'They say you put down the boss of that site. With your hands.'], ['RUSLAN', 'With the floor. She uses the floor.'], ['SEALER', 'I don\'t want to know. I want to know a little.']],
    join: [['"Gravity does the work. I just introduce people to it."', [['RUSLAN', 'Hm.'], ['SEALER', 'Write that down. No, don\'t, the Concession reads our logs.']], 'ruslan'], ['Say nothing.', [], null]] },
  { id: 'debt', who: ['SEALER', 'MIRIAM'], cond: () => (SAVE.remit || 0) > 0 || (SAVE.debtPaid || 0) > 0, lines: [['SEALER', 'She\'s paying into the book, Miriam. Remission. Years off.'], ['MIRIAM', 'Forty years is a long time to buy back by the hour.'], ['SEALER', 'Everything up here is bought by the hour. That\'s the point of the hours.']],
    join: [['"I\'ve got time."', [['MIRIAM', 'That\'s the one thing they made sure you have.']], 'miriam'], ['"It\'s not for me. It\'s for the tug."', [['SEALER', '...Captain Sealer has something in his eye. It\'s rust. Leave him.']], 'sealer']] },
  { id: 'lowmarket', who: ['NOOR', 'MIRIAM'], cond: () => (SAVE.runs || 0) >= 3, lines: [['MIRIAM', 'Your cousin. What was her name?'], ['NOOR', 'Why? You\'ll put it on a list?'], ['MIRIAM', 'Somebody should. The Roll only takes the ones they choose.']],
    join: [['Ask Noor her cousin\'s name.', [['NOOR', '...Not to you.'], ['NOOR', 'Maybe one day.']], 'noor'], ['Leave them to it.', [], null]] },
];
function sceneTick() {
  if (!TG || G.phase !== 'play' || G.cut || G.choosing || G.panelOpen || TUGX.scene) return; const d = SAVE.lastDrop; if (!d || SAVE.sceneFor === d.id) return;
  if (player.z > 0 || player.z < -8) return; // in the mess
  const sc = SCENES.find(s => !(SAVE.scenes || {})[s.id] && s.cond(d) && s.who.every(n => CREW[n] && !CREW[n].injured || n === 'RUSLAN' && s.id === 'hurt'));
  SAVE.sceneFor = d.id; saveGame(); if (!sc) return; TUGX.scene = sc;
  const [a, b] = sc.who.map(n => CREW[n]); for (const [c, x, z] of [[a, -1.1, -3.4], [b, 1.1, -3.4]]) { if (!c || c.injured) continue; c.path = null; c.x = x; c.z = z; c.talking = G.t + 20; c.yaw = x < 0 ? Math.PI / 2 : -Math.PI / 2; }
  say(...sc.lines.map(([w, t]) => L(w, t)), { fn: () => choose('Put a word in?', sc.join.map(([t, rep, who]) => ({ text: t, fn: () => { SAVE.scenes = { ...(SAVE.scenes || {}), [sc.id]: 1 };
    if (who && (SAVE.loyal[who] || 0) < 3) SAVE.loyal[who] = (SAVE.loyal[who] || 0) + 1; saveGame(); if (rep.length) say(...rep.map(([w, x]) => L(w, x))); TUGX.scene = null; } }))) });
}
// the tug's look: paint, the name plate, the posters, what's on the mess table. Saved; the paint shows in orbit and on the skiff
const LOOKS = { paint: [['Patched grey', 0xa09a84], ['Concession yellow', 0xc8a040], ['Outworks rust', 0x8a4a2a], ['Cordon blue', 0x3a5a86], ['Harbor teal', 0x2f6a6a]],
  plate: ['SECOND OPINION', 'THE OPINION', 'S.O. · HARBOR RUN', 'SECOND OPINION · PAID'], table: ['Tea and cards', 'Salvage charts', 'Nothing. Sealer cleaned', 'Noor\'s rig parts'] };
const tugLook = () => ({ paint: 0, plate: 0, table: 0, ...(SAVE.look || {}) });
function lookPanel() { openPanel('The tug\'s look', body => { const L_ = tugLook();
  body.innerHTML = Object.entries({ paint: 'Hull paint', plate: 'Name plate', table: 'The mess table' }).map(([k, t]) => `<div class="psec">${t}</div><div class="cards">${LOOKS[k].map((o, i) => { const name = Array.isArray(o) ? o[0] : o, locked = k === 'plate' && i === 3 && (SAVE.debt ?? 4000) > 0;
    return `<div class="gc${L_[k] === i ? ' sel' : ''}${locked ? ' owned' : ''}" data-k="${k}" data-i="${i}" style="cursor:pointer">${k === 'paint' ? `<div style="height:18px;border-radius:4px;background:#${o[1].toString(16).padStart(6, '0')}"></div>` : ''}<h4>${name}</h4>${locked ? '<p>When Sealer\'s debt is paid.</p>' : ''}</div>`; }).join('')}</div>`).join('') + '<p style="opacity:.7">The paint shows on the hull in orbit and on the skiff. The rest you\'ll see when you next come aboard.</p>';
  body.querySelectorAll('.gc[data-k]').forEach(el => el.onclick = () => { const k = el.dataset.k, i = +el.dataset.i; if (k === 'plate' && i === 3 && (SAVE.debt ?? 4000) > 0) return; SAVE.look = { ...tugLook(), [k]: i }; saveGame(); SFX.ui(); G.panelRender(body); }); }); }
const paintHex = () => LOOKS.paint[tugLook().paint][1];
// ================================================================ THE SECOND OPINION, ALL OF HER
// Quarters forward of the mess (a galley along one side, bunks along the other), the cockpit past them with Harbor in the
// glass, and the cargo hold off the bay where the salvage stacks up. The crew keep their own hours, and every refit shows.
const TUGX = { spots: {} };
if (TG) {
  // ---- quarters: galley to port, bunks to starboard
  const steel = mat(TEX.hull, 0x8a8478, .6, .5), cloth = c => new THREE.MeshStandardMaterial({ color: c, roughness: .95, side: THREE.DoubleSide });
  box(.9, .95, 5.5, M.dark, -4.5, .48, 5.6, level); box(.92, .06, 5.5, steel, -4.5, .98, 5.6, level); blockers.push({ x0: -5, x1: -4, z0: 2.8, z1: 8.4 }); // the galley counter
  box(.5, .3, .5, M.dark, -4.5, 1.15, 4.2, level); const kettle = new THREE.Mesh(new THREE.CylinderGeometry(.11, .13, .22, 12), mat(null, 0xa89a7a, .3, .8)); kettle.position.set(-4.5, 1.42, 4.2); level.add(kettle); TUGX.kettle = kettle;
  for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.05, .045, .1, 10), cloth([0xc8b8a0, 0x6a8aa8, 0xa86a4a, 0xe0d8c8, 0x5a6a4a][i])); m.position.set(-4.4, 1.06, 6 + i * .3); level.add(m); } // mugs, none matching
  box(.08, .6, 3, M.dark, -4.92, 2, 5.8, level); // the shelf, everything strapped down
  for (const [z, top] of [[3.6, 0], [6.2, 0], [8.8, 0]]) { box(1.9, .25, .9, steel, 4, .7, z, level); box(1.9, .25, .9, steel, 4, 1.8, z, level); box(1.8, .12, .8, cloth(0x5a5448), 4, .88, z, level); box(1.8, .12, .8, cloth(0x4a5a5a), 4, 1.98, z, level);
    const cur = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.2), cloth([0x6a3a2a, 0x2a4a5a, 0x5a5a3a][(z | 0) % 3])); cur.position.set(3.02, 1.3, z); cur.rotation.y = Math.PI / 2; cur.scale.x = .35; cur.position.z += .55; level.add(cur);
    blockers.push({ x0: 3, x1: 5, z0: z - .5, z1: z + .5 }); }
  box(.5, .7, .1, M.dark, 2.4, 1.4, 9.85, level); box(.42, .5, .02, M.screen, 2.4, 1.42, 9.79, level);
  USES.push({ id: 'record', x: 2.4, z: 9.2, r: 1.2, label: () => `${KEY.use}: the Record · what Tender knows`, use: recordPanel });
  USES.push({ id: 'galley', x: -3.7, z: 6.6, r: 1.3, label: () => `${KEY.use}: the galley · tea is six minutes`, use: galleyPanel });
  // ---- the cockpit: two seats, the board, Harbor turning in the glass
  for (const sx of [-1.2, 1.2]) { box(.7, .5, .7, M.dark, sx, .5, 14.4, level); box(.7, .9, .15, M.dark, sx, 1.1, 14.05, level); }
  box(5.6, .9, .8, M.dark, 0, .75, 16.2, level); blockers.push({ x0: -2.8, x1: 2.8, z0: 15.8, z1: 17 }); for (let i = 0; i < 6; i++) box(.55, .3, .04, i % 2 ? M.screen : M.stripAmber, -2.2 + i * .88, 1.25, 15.82, level);
  TUGX.name = canvasTex(512, 96, (g, w, h) => { g.fillStyle = '#1a1c1e'; g.fillRect(0, 0, w, h); g.fillStyle = (SAVE.debt ?? 4000) <= 0 ? '#f0e0b0' : '#7a7060'; g.font = 'bold 40px monospace'; g.textAlign = 'center'; g.fillText(LOOKS.plate[tugLook().plate], w / 2, 62); }, false);
  { const n = new THREE.Mesh(new THREE.PlaneGeometry(2.2, .42), new THREE.MeshBasicMaterial({ map: TUGX.name })); n.position.set(0, 2.45, 16.9); n.rotation.y = Math.PI; level.add(n); }
  // ---- the look: a paint band round the bay, the mess table, the locker where you choose
  { const pc = mat(null, paintHex(), .6, .3); for (const sx of [-5.32, 5.32]) box(.04, .5, 10.6, pc, sx, 3.6, -15.5, level); box(10.6, .5, .04, pc, 0, 3.6, -20.8, level);
    const tb = tugLook().table; if (tb === 0) { for (let i = 0; i < 6; i++) box(.09, .005, .13, mat(null, 0xe8e0d0, .9, 0), -.8 + i * .28, .81, -4.5 + (i % 2) * .1, level); const pot = new THREE.Mesh(new THREE.CylinderGeometry(.1, .12, .2, 12), mat(null, 0x6a3a2a, .5, .2)); pot.position.set(.9, .9, -4.7); level.add(pot); }
    if (tb === 1) box(1.4, .005, .9, mat(null, 0xd8c8a0, .9, 0), 0, .81, -4.6, level); if (tb === 3) for (let i = 0; i < 5; i++) box(.18, .1, .12, M.dark, -1 + i * .5, .85, -4.6, level);
    box(.6, 1.6, .4, M.dark, -2.6, .8, 9.6, level); box(.05, .4, .3, M.screen, -2.6, 1.3, 9.38, level); blockers.push({ x0: -2.9, x1: -2.3, z0: 9.4, z1: 9.9 });
    USES.push({ id: 'look', x: -2.6, z: 8.9, r: 1.3, label: () => `${KEY.use}: the paint locker · the tug's look`, use: lookPanel }); }
  // ---- the hold: racks, the suit locker, and every contract's salvage stacked in nets
  for (const z of [-12, -15, -18]) { box(.5, 3.6, .3, M.beam, -13.6, 1.8, z, level); for (const y of [.9, 2.1, 3.3]) box(.6, .08, 2.6, M.beam, -13.5, y, z + 1.3, level); }
  blockers.push({ x0: -14, x1: -13, z0: -19, z1: -10 });
  const stack = Math.min(18, (SAVE.runs || 0) + Object.values(SAVE.drops || {}).reduce((a, b) => a + b, 0));
  for (let i = 0; i < stack; i++) { const row = i % 6, lay = Math.floor(i / 6); const c = box(1, .8, 1, M.crate, -11.6 + (row % 3) * 1.15, .4 + lay * .82, -17.2 + Math.floor(row / 3) * 1.15, level); c.rotation.y = (i * .37) % .3; }
  if (stack) blockers.push({ x0: -12.2, x1: -8.7, z0: -17.8, z1: -15.4 });
  // the suit locker: what you own hangs here
  const gearShow = { cutter: [0xff8a40, .5], grapple: [0xd0c090, .4], scanner: [0x5fe8ff, .35], boots: [0x5a5a5a, .3], plate: [0x8a8e92, .6] };
  Object.entries(gearShow).forEach(([k, [c, s]], i) => { if (!SAVE[k]) return; const m = box(s, s, .12, mat(null, c, .5, .6), -6.2, 1 + i * .45, -11.4 - i * .1, level); m.rotation.y = Math.PI / 2; });
  // ---- refits you can see
  const T_ = SAVE.tug || {};
  if (T_.workshop) { box(2.4, .9, .9, steel, -9.2, .45, -11.2, level); box(.3, .4, .3, M.dark, -8.4, 1.1, -11.2, level); const lamp = new THREE.PointLight(0xffd8a0, 4, 5, 1.5); lamp.position.set(-9.2, 2.4, -11.2); scene.add(lamp); blockers.push({ x0: -10.4, x1: -8, z0: -11.7, z1: -10.7 }); }
  if (T_.frame) { for (const x of [-12.8, -8.6]) box(.25, 4.3, .25, M.hazard, x, 2.15, -18.6, level, .5); box(4.5, .3, .3, M.hazard, -10.7, 4.2, -18.6, level, .5); }
  if (T_.medbay) { box(1, .6, 2, mat(null, 0xd8dcd8, .4, .2), -1.8, .5, 8.8, level); const g = new THREE.PointLight(0x7aff9a, 3, 4, 1.5); g.position.set(-1.8, 2.2, 8.8); scene.add(g); blockers.push({ x0: -2.3, x1: -1.3, z0: 7.8, z1: 9.8 }); }
  if (T_.skiff) { const s2 = new THREE.Group(); s2.position.set(-3.6, 3.4, -19.4); level.add(s2); box(2, .8, 2.6, mat(TEX.hull, 0xa09a7c, .7, .5), 0, 0, 0, s2); box(.06, 1.2, .06, M.beam, 0, .9, 0, s2); }
  if (T_.array) { const d = new THREE.Mesh(new THREE.SphereGeometry(3, 18, 6, 0, Math.PI * 2, 0, .7), mat(null, 0xc8ccd0, .3, .8)); d.position.set(4, 4.5, 24); d.rotation.x = -1.2; scene.add(d); }
  // ---- where the crew go when they're not in the mess, and the doors between rooms (a straight chain, fore to aft)
  USES.push({ id: 'helm', x: 0, z: 14.8, r: 1.6, label: () => `${KEY.use}: take the helm`, can: () => true, use: () => choose('Sealer gives you the helm. What\'s the job?', [
    { text: 'Line up the drop window through the Litter (+10% on the next contract).', fn: () => { weekMark('helm'); SAVE.orbitJob = 'window'; saveGame(); location.hash = 'orbit'; } },
    { text: 'Space salvage: a dead satellite, an EVA, a tow to the Concession buoy.', fn: () => { weekMark('helm'); SAVE.orbitJob = 'salvage'; saveGame(); location.hash = 'orbit'; } },
    { text: 'Dock at Meridian\'s Spine and sell to a broker in person.', fn: () => { weekMark('helm'); SAVE.orbitJob = 'dock'; saveGame(); location.hash = 'orbit'; } },
    { text: 'Fly out to the League depot to trade.', fn: () => { weekMark('helm'); SAVE.orbitJob = 'depot'; saveGame(); location.hash = 'orbit'; } },
    { text: 'Not now.', fn: () => {} }]) });
  TUGX.chain = [['cockpit', 11, 17], ['quarters', 2, 10], ['mess', -8, 0], ['bay', -21, -10], ['hold', -21, -10]]; TUGX.doors = [[0, 11], [0, 1], [0, -9], [-5.5, -11]];
  TUGX.spots = { SEALER: [[-2.6, -2.2], [-1.2, 13.4], [-3.7, 4.4], [2.6, -10.9]], NOOR: [[2.8, -2.4], [-9.2, -10.2], [2.6, -16.5]], MIRIAM: [[-2.6, -6.2], [2.6, 6.2], [-4.6, -18.6]], RUSLAN: [[-1.7, -6.5], [-10.8, -13.2], [-2.4, -12.4]] };
}
function tugRoom(x, z) { if (x < -5.5) return 4; if (z > 10.5) return 0; if (z > 1.5) return 1; if (z > -8.5) return 2; return 3; }
function tugRoute(x, z, tx, tz) { const a = tugRoom(x, z), b = tugRoom(tx, tz), pts = []; if (a < b) for (let i = a; i < b; i++) pts.push(TUGX.doors[i]); else for (let i = a - 1; i >= b; i--) pts.push(TUGX.doors[i]); pts.push([tx, tz]); return pts; }
// what each of them says about the last drop, once
function afterDrop(name, d) {
  const site = SITE_NAMES[d.site] || 'the site', h = d.hours;
  return { SEALER: d.lost ? 'You left the shopping on the planet. In a storm. Captain Sealer is not angry. Captain Sealer is doing sums.' : h > 400 ? `${h} hours off ${site}. I may weep. Professionally.` : `${site}. ${h} hours. I've seen worse. I've mostly seen worse.`,
    NOOR: d.comp === 'NOOR' ? 'You listened, down there. Once. Don\'t make it a habit, I\'ll start expecting it.' : d.pushed ? 'One more room. I watched your filter the whole time. Don\'t do that to me.' : 'You came back. Good. The paperwork on dead convicts is awful.',
    MIRIAM: d.log ? 'You found one of the Landing logs. Bring me every one. I mean that. I\'ve never meant anything more.' : `${site}. Did you look at anything, or just carry it?`,
    RUSLAN: d.comp === 'RUSLAN' ? `${d.count || 'Some'} down. You checked your line after. Every time. I watched you.` : d.boss ? `They say ${d.boss} went down. Hm. I'd have liked to see that.` : 'Next time, take me. You need someone who hits things.' }[name];
}
function tugCrewTick(dt) {
  if (!TG) return;
  for (const [name, c] of Object.entries(CREW)) {
    const spots = TUGX.spots[name]; if (!spots || c.injured) continue; c.timer = (c.timer ?? rnd(18, 40)) - dt;
    if (c.timer <= 0 && !(c.talking > G.t) && !c.path && !(TUGX.scene && TUGX.scene.who.includes(name))) { c.timer = rnd(30, 60); const s = spots[(spots.indexOf(c.spot || spots[0]) + 1 + ((Math.random() * (spots.length - 1)) | 0)) % spots.length]; c.spot = s; c.path = tugRoute(c.x, c.z, s[0], s[1]); }
    let sp = 0;
    if (c.path && !(c.talking > G.t)) { const [tx, tz] = c.path[0], dx = tx - c.x, dz = tz - c.z, d = Math.hypot(dx, dz);
      if (d < .25) { c.path.shift(); if (!c.path.length) c.path = null; } else { sp = 1.4; const m = Math.min(d, sp * dt); c.x += dx / d * m; c.z += dz / d * m; c.yaw += angDiff(c.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 8); } }
    c.walk = damp(c.walk || 0, sp, 6, dt); c.wph = (c.wph || 0) + dt * strideRate(c.walk);
    const u = USES.find(x => x.id === 'talk-' + name); if (u) { u.x = c.x; u.z = c.z; }
    if (c.blk) { c.blk.x0 = c.x - .35; c.blk.x1 = c.x + .35; c.blk.z0 = c.z - .35; c.blk.z1 = c.z + .35; c.blk.on = !c.path; }
    // what they do when they get there
    const at = c.spot && !c.path ? spots.indexOf(c.spot) : 0; c.busy = at > 0 ? { SEALER: ['', 'fly', 'kettle', 'count'], NOOR: ['', 'fix', 'fix'], MIRIAM: ['', 'read', 'read'], RUSLAN: ['', 'train', 'idle'] }[name][at] : '';
  }
}
if (TG) MH.intro = () => {
  objective('The Second Opinion · in orbit over Harbor');
  const dropsDone = Object.keys(SAVE.drops).length;
  say(dropsDone ? 'Back aboard. The tug smells like old filters and older arguments.' : 'The Second Opinion: a salvage tug held together by debt and tape. Home, now.',
    `I have ${SAVE.hours} hours to my name. On Meridian that\'s a month\'s room. Down here it\'s a better filter, if Sealer\'s feeling generous.`);
  hint('Walk up to the crew, the gear bench (left) or the drop board (in the bay)', 7);
  objective(exileObjective()); after(() => exileBeat(), 6500);
};
if (TG) MH.update = dt => {
  const t = useTarget(), u = t && USES.find(x => x.id === t);
  if (t !== TGS.near) { TGS.near = t; if (u && u.label) hint(u.label(), 4); }
  tugCrewTick(dt); sceneTick();
  for (const [name, c] of Object.entries(CREW)) {
    c.ph += dt; const near = Math.hypot(player.x - c.x, player.z - c.z) < 4;
    if (!c.path && (near || c.talking > G.t)) c.yaw += angDiff(c.yaw, Math.atan2(player.x - c.x, player.z - c.z)) * dt * 3;
    c.h.root.position.set(c.x, 0, c.z); c.h.root.rotation.y = c.yaw;
    const busy = !near && !c.path ? c.busy : '';
    const tr = busy === 'train' ? (G.t * .48) % 1 : 1; // a slow swing, the blow, the haul back
    c.h.pose(poseFor({ state: c.talking > G.t ? 'talk' : tr < .4 ? 'windup' : tr < .57 ? 'strike' : 'idle', t: G.t + c.x, phase: c.wph || c.ph, speed: c.walk || 0, guard: busy === 'train', k: tr < .4 ? tr / .4 : (tr - .4) / .17, since: tr < 1 ? (tr - .57) * 2.1 : 9, h: c.h }), 6, dt);
    if (busy === 'fix' || busy === 'count') { c.h.parts.spine.rotation.x = .5; c.h.parts.rArm.rotation.x = -1.1 + Math.sin(G.t * 4) * .2; }
    if (busy === 'read') { c.h.parts.head.rotation.x = .45; c.h.parts.lArm.rotation.x = -1.2; c.h.parts.rArm.rotation.x = -1.2; }
    if (busy === 'kettle') { c.h.parts.rArm.rotation.x = -.9; }
    if (c.injured) { c.h.tilt.rotation.x = -1.45; c.h.tilt.position.y = .55; c.h.root.position.y = .1; }
  }
};

// ================================================================ TERRAFORMING STATION SIX (Harbor)
// Huge machines, small interiors. Restore the relay, get through the hall's old automation to the processor core
// before Derya's crew does, read the logs for Miriam, and get back to the pad.
const TFS = { powered: false, race: 230, beats: {}, coreLost: false };
// terra: lifted to game/levels/terra.js (loaded on demand)
function tfPower() {
  TFS.powered = true; TFS.relayScr.material = M.screen; TFS.relayLight.color.set(0x3fd28a); SFX.door(); SFX.rumble(2); shake(.3);
  TFS.doorB.on = false; TFS.doorOpen = true;
  say('The relay takes. Somewhere under my feet, something very large remembers what it was for.', L('NOOR~', 'Power on the hall. Which means power on whatever\'s inside the hall.'));
  objective('Into the processor hall');
}
function tfLogs() {
  TFS.logsRead = true; HBS.hours += 60; HBS.got.push({ name: 'Station logs' }); TFS.logScr.material = M.stripAmber; hint('+60 h · Station logs', 3);
  say(L('MIRIAM~', 'Read them to me. Slowly.'),
    'Station Six ran for forty-one years. Every quarter the same line: air chemistry improving. Then, in the last log, a single order.',
    '"Cease operation. By vote of the Berth Council."',
    L('MIRIAM~', 'There it is. It didn\'t fail. Somebody turned it off.'),
    L('TENDER', 'Why would the Council stop the one thing that could make Harbor live?'),
    L('MIRIAM~', 'Now you\'re asking the right question. Ask it quietly.'));
}
// terra: lifted to game/levels/terra.js (loaded on demand)
// terra: lifted to game/levels/terra.js (loaded on demand)
// terra: lifted to game/levels/terra.js (loaded on demand)

// ================================================================ CHAPTER TWO · THE ROLL (Day 1, the Berth Hall)
// Quill read onto the Roll in the morning; at night the reception, with Harbor held still in the great window.
// Tender is the mascot. Marguerite wants a statement, Tobias proposes her for Steward, she asks about Lowmarket,
// and he handles her beautifully. No fists in this one: the weapons are answers.
const BHS = { step: 'roll', flags: {}, npcs: {} };
// berth: lifted to game/levels/berth.js (loaded on demand)
function bhMarguerite() {
  BHS.step = 'wait'; BHS.npcs.MARGUERITE.talk = G.t + 9; flushStale(0);
  say(L('MARGUERITE', 'Commander. There you are. You\'ll need a statement for the newsfeeds. Something about duty.'),
    L('MARGUERITE', 'Short words, dear. People will be reading it in lifts.'),
    { fn: () => choose('Marguerite Lindqvist wants a statement for the newsfeeds.', [
      { text: '"Duty is the hour you keep for someone who\'ll never know you kept it."', fn: () => { BHS.flags.gracious = 1; say(L('MARGUERITE', 'Lovely. Shorter.'), 'She means well. She means it the way you mean well toward a chair.'); bhNext('tobias'); } },
      { text: '"Tell them I boarded a hauler with two men and came back with one."', fn: () => { BHS.flags.clever = 1; say(L('MARGUERITE', '...We\'ll write something for you, dear.'), 'I could have been gracious. I was clever instead. It is the one thing I am reliably.'); bhNext('tobias'); } },
      { text: 'Say nothing. Let her write it.', fn: () => { say(L('MARGUERITE', 'Good. You\'re learning.'), 'I don\'t want to know what I\'m learning.'); bhNext('tobias'); } } ]) });
}
// the Roll: her mother reads Quill onto it; then the long walk to a party
function bhRoll() {
  G.input = false; G.cut = true; flushStale(0); const R = BHS.roll; R[0].talk = G.t + 14;
  say(L('RUTH', 'Quill. Trooper of the Cordon. Nineteen years. His first boarding.'), L('RUTH', 'He stood his watch.'),
    'My mother has a voice for the Roll. She has never once used it on me.',
    { fn: () => { BHS.newPlate.material.color.set(0xf0e4c0); SFX.bell && SFX.bell(); } },
    'Quill\'s mother puts her hand flat on the new plate. Then his father. Then Ledger. Then me. The steel\'s still warm from the engraver.',
    ...(SAVE.quillNotebook ? ['I give his mother the notebook. She opens it to the first page and laughs, once, like it hurt.', L('QUILL\'S MOTHER', 'Check your line. That\'s you, isn\'t it. He wrote down everything you said.'), L('TENDER', 'He was doing it properly.')] : []),
    { fn: () => { R[0].talk = G.t + 8; } },
    L('RUTH', 'You knew his name before they read it, Commander?'), L('TENDER', 'I know all of them.'), L('RUTH', 'Your father knew every rigger on his shift by name. ...Go to your party. They\'ll want you smiling.'),
    'Commander, she calls me, in public. In private she doesn\'t call me anything.',
    { fn: () => { $('fade').classList.add('on'); after(() => { player.x = 0; player.z = -2; player.yaw = Math.PI; G.cut = false; $('fade').classList.remove('on'); BHS.step = 'marguerite'; G.input = true;
      say('Evening. The Berth Hall. Harbor in the window, gold on the sideboards, and me, the Council\'s favourite ornament.'); objective('Find Marguerite Lindqvist'); hint('Walk to Marguerite (lilac, near the door) · talk with ' + KEY.use, 7); }, 1300); } });
}
function bhNext(step) {
  after(() => { BHS.step = step;
    if (step === 'tobias') { objective('Tobias Lindqvist, at the window'); hint('Walk to the round window · Tobias is waiting', 5); }
    if (step === 'ask') { objective('Ask Tobias about Lowmarket'); hint(`${KEY.use} on Tobias`, 5); } }, 1500);
}
function bhSteward() {
  BHS.step = 'wait'; BHS.npcs.TOBIAS.talk = G.t + 14; flushStale(0);
  say('Harbor hangs in the window, blue and white and perfectly still. The rich get the still view. Everyone else gets it in flashes.',
    L('TOBIAS', 'Friends. Berth-holders. Steward. Our Commander boarded a stolen hauler yesterday and brought it home.'),
    L('TOBIAS', 'When the Steward\'s seat is next empty, I intend to propose her for it. If she will make the Asking.'),
    'Ninety hereditary seats turn to look at me, the way you look at a clever animal.',
    { fn: () => choose('Tobias Lindqvist has just proposed you for Steward, in front of the Council.', [
      { text: 'Thank him, graciously.', fn: () => { BHS.flags.thanked = 1; say(L('TENDER', 'Thank you, Berth Lindqvist. I\'ll try to deserve it.'), L('TOBIAS', 'You already do. That\'s why I asked.')); bhNext('ask'); } },
      { text: '"I\'m a soldier, not a Steward."', fn: () => { say(L('TENDER', 'I\'m a soldier, Berth Lindqvist. Not a Steward.'), L('TOBIAS', 'Every good Steward says that. The good ones mean it.')); bhNext('ask'); } },
      { text: '"Do I get a statue with the right chin?"', fn: () => { BHS.flags.clever = (BHS.flags.clever || 0) + 1; say(L('TENDER', 'Do I get a new statue? The last one got my chin wrong.'), 'The Hall laughs. Tobias laughs warmest of all. It doesn\'t feel like winning.'); bhNext('ask'); } } ]) });
}
function bhAsk() {
  BHS.step = 'wait'; BHS.npcs.TOBIAS.talk = G.t + 12; flushStale(0);
  say(L('TENDER', 'The hijacker said something. She said to ask what\'s happening under Lowmarket.'),
    L('TOBIAS', 'Section Eight. It\'s old, Commander. So am I. Structure surveys it every year, and I read every report myself.'),
    L('TOBIAS', 'If there were something to fix, I\'d have it fixed by morning.'),
    { fn: () => choose('He has an answer for everything. It\'s a very good answer.', [
      { text: 'Let it go.', fn: () => { BHS.flags.letgo = 1; say('I let it go. I will think about that choice for the rest of my life.'); bhRest(); } },
      { text: 'Press him: "Then why would she ask?"', fn: () => { BHS.flags.pressed = 1; say(L('TENDER', 'Then why would she risk a life sentence to make me ask?'),
          L('TOBIAS', 'Because the Outworks want votes, and a frightened district is a good way to get them. You know that better than anyone. You broke their blockade.'),
          L('MARGUERITE', 'Tobias, our soldier is talking politics. Someone fetch her a drink.'),
          'He handles me beautifully. I let it go anyway. I will think about that for the rest of my life.'); bhRest(); } } ]) });
}
function bhRest() {
  if (BHS.flags.pressed) standAdd('shift', 1); if (BHS.flags.thanked || BHS.flags.gracious) standAdd('council', 1);
  after(() => {
    BHS.feedTex.image.getContext('2d').fillStyle = '#e8d9b0'; const g = BHS.feedTex.image.getContext('2d'); g.font = '24px monospace';
    g.fillText('KARACA SENTENCED TO THE DROP', 24, 110); g.fillText('PATIENT OX HIJACKER, 25, LIFE', 24, 150); g.fillStyle = '#ff6a4a'; g.fillText('LISTENING DISH LOST', 24, 200); BHS.feedTex.needsUpdate = true;
    objective(''); SFX.radio();
    say('On the feed by the sideboard: Derya Karaca, sentenced to the Drop. Life. Nobody at the reception looks up.',
      'Then forty days of medals pass in a page.',
      'A ribbon from the Steward. A plaque from Structure. A child in the Floor Gardens who asks if I\'m the statue.',
      L('MARGUERITE', 'Commander. The Council would like you to light Lowmarket\'s first lantern, on Midwatch. It plays well.'),
      L('TENDER', 'Of course it does.'),
      { fn: () => after(() => endMission('Forty days later: Midwatch.', `Day 1 to Day 40 · Quill read onto the Roll · Proposed for Steward by Tobias Lindqvist · Asked about Lowmarket: ${BHS.flags.pressed ? 'pressed, then let it go' : 'let it go'} · Next: Interlude, Medals (Day 19), then Midwatch`), 1500) });
  }, 2200);
}
// berth: lifted to game/levels/berth.js (loaded on demand)
// berth: lifted to game/levels/berth.js (loaded on demand)
// berth: lifted to game/levels/berth.js (loaded on demand)

// ---------------------------------------------------------------- the tug: crew loyalty and Anand's crate
// One question per crew member, asked once and remembered. Answers move their loyalty, and loyalty changes the drops:
// Sealer's cut (or his price for selling you out), Noor's spare filter, Ruslan coming down to the Landing with you,
// Miriam's side door into the archive.
const LOYAL_Q = {
  NOOR: { key: 'noor', q: 'Noor: "Why do you learn their names? The dead. Idris says you learn every one."', opts: [
    ['"Because somebody has to."', 1, 'NOOR', 'Somebody. Right.'],
    ['"Habit."', 0, 'NOOR', 'That\'s worse.'],
    ['"Your cousin was one of the sixty-one. I don\'t know her name yet. Tell me."', 2, 'NOOR', '...Hala. Her name was Hala Lampkeeper. She sold lamp oil. She was funny.'] ] },
  SEALER: { key: 'sealer', q: 'Sealer: "Captain Sealer could use a convict who doesn\'t read the manifests too closely."', opts: [
    ['Look the other way.', 1, 'SEALER', 'Captain Sealer is touched. He\'ll take less off your share. A little less.'],
    ['"No."', -1, 'SEALER', 'Noted. Captain Sealer has a long memory and a short list of friends.'] ] },
  RUSLAN: { key: 'ruslan', q: 'Ruslan: "In the lift. Why didn\'t you finish me?"', opts: [
    ['"You lost a sister. I\'m not adding to it."', 2, 'RUSLAN', '...Fine. If you go somewhere stupid, I\'m coming. To make sure you don\'t come back a hero.'],
    ['"You weren\'t worth the effort."', -1, 'RUSLAN', 'Good. Stay out of my way.'] ] },
  MIRIAM: { key: 'miriam', q: 'Miriam: "Will you read the pages with me, Commander, or just sell them?"', opts: [
    ['"Read them."', 1, 'MIRIAM', 'Then I\'ll show you the door the wardens don\'t watch. When it\'s time.'],
    ['"Sell them. I\'m a convict."', -1, 'MIRIAM', 'So was I, at first. It wears off.'] ] },
};
function askLoyalty(name) {
  const L_ = LOYAL_Q[name]; if (!L_ || SAVE.asked[name]) return false;
  choose(L_.q, L_.opts.map(([text, d, who, reply]) => ({ text, fn: () => {
    SAVE.asked[name] = 1; SAVE.loyal[L_.key] = (SAVE.loyal[L_.key] || 0) + d; saveGame();
    say(L(who, reply)); hint(`${name[0] + name.slice(1).toLowerCase()} · trust ${'●'.repeat(Math.max(0, loyal(L_.key)))}${'○'.repeat(Math.max(0, 2 - loyal(L_.key)))}`, 4);
  } })));
  return true;
}
if (TG) {
  // talking: first the question (once), then the usual lines
  for (const [name, c] of Object.entries(CREW)) { const u = USES.find(x => x.id === 'talk-' + name), old = u.use; u.use = () => { if (c.i >= 1 && askLoyalty(name)) { c.talking = G.t + 6; return; } old(); }; }
  // Anand's crate: arrives with the supply run after Station Fourteen (the Exile's order)
  if (exileOpen('crate') && !SAVE.crateRead) {
    const cr = box(1.2, .9, .9, M.crate, -3.6, .45, -12.6, level, 1); blockers.push({ x0: -4.2, x1: -3, z0: -13.05, z1: -12.15 });
    const tag = box(.6, .02, .3, M.stripAmber, -3.6, .92, -12.6, level);
    USES.push({ id: 'crate', x: -3.6, z: -11.6, r: 1.6, label: () => `${KEY.use}: a supply crate with your name on it`, can: () => !SAVE.crateRead, use: () => { tag.visible = false; tgCrate(); } });
  }
  if (SAVE.crateRead) landingBoard();
}
// the Landing is on the board once she knows why it matters: the moment she's read it, not the next time the tug loads (the objective
// sent her to a terminal that wasn't there)
function landingBoard() {
  box(.5, 1, .6, M.dark, 5, .5, -15.9, level); blockers.push({ x0: 4.7, x1: 5.5, z0: -16.2, z1: -15.6 }); box(.06, .4, .4, M.stripRed, 4.73, 1.1, -15.9, level);
  USES.push({ id: 'drop-landing', x: 4.3, z: -15.9, r: 1, label: () => exileOpen('landing') ? `${KEY.use}: drop on the Landing (forbidden)` : 'The Landing · Station Fourteen first', can: () => true,
    use: () => { if (!exileOpen('landing')) { say(L('SEALER', 'Not before Fourteen. Captain Sealer has one forbidden site per week in him.')); return; } G.input = false; say(L('SEALER', 'Captain Sealer would like it on record that this is forbidden, insane, and his idea of a bad week.'), L('MIRIAM', 'Nine years. Thank you, Desmond.')); SFX.rumble(1.5); after(() => { location.hash = 'landing'; }, 2200); } });
}
function tgCrate() {
  G.input = false; flushStale(0); queue.length = 0;
  say('A supply crate, my name stencilled on it. Filters, rations, and under the rations, a folder that shouldn\'t exist.',
    'A Structure survey of Section Eight, four years old. Signed: Anand Rao. Rating: critical. Never filed.',
    'Anand. Three years of my life. He knew, and he was talked into silence, and he put it in a crate and sent it to the one person who can\'t do anything about it.',
    'Clipped to the back, an older page. WY 291. A Section Eight survey, the rigger\'s countersignature line empty. A note: Rigger Tender declined to sign.',
    'Twenty-two days later his certified safety line failed.',
    'My father didn\'t fall. He said no.',
    L('MIRIAM', 'I\'m sorry. ...There\'s one place that keeps the rest of this story. The Landing\'s archive. They forbid it for a reason.'),
    { fn: () => { SAVE.crateRead = 1; saveGame(); landingBoard(); G.input = true; hint('The Landing is on the drop board now', 6); objective('The drop board has a new site'); } });
}

// ---------------------------------------------------------------- Miriam's lessons (on the tug)
// Lore Bible, the Exile: "Miriam teaches the buried history." Each time Tender comes back from a drop, Miriam has one
// lesson: the history Meridian teaches, and the part it leaves out. Each one opens a page of the Record and moves
// Miriam's trust. They stop at the Landing, where she dies. The Charter's fourth article is kept for the Landing itself.
const LESSONS = [
  { k: 'voyage', title: 'The voyage', lines: () => [
    L('MIRIAM', 'Two hundred and fourteen years, Commander. Six ships, ten thousand sleepers, fourteen hundred awake. What do they teach on the Floor?'),
    L('TENDER', 'That the Preserved crossed the dark and woke to inherit the future.'),
    L('MIRIAM', 'And who kept them alive for two hundred and fourteen years?'), L('TENDER', 'We did. The Tenders.'),
    L('MIRIAM', 'Eight generations. Each with a row of forty faces they turned and fed and washed and never heard speak. They died before arrival, every one. The textbooks give them a paragraph.'),
    'A paragraph. I had a paragraph once. Then a statue. Then a cell.'] },
  { k: 'waking', title: 'The Waking', lines: () => [
    L('MIRIAM', 'The Waking. Year one. The sleepers open their eyes, the Charter names them founders and owners, everyone cheers. You know this one.'),
    L('MIRIAM', 'Here\'s what you don\'t. There were two signings. One before departure. One on Harbor, at the Landing, the year they woke.'),
    L('TENDER', 'Why sign the same thing twice?'), L('MIRIAM', 'Exactly the right question. Hold on to it. The answer is in a building at the bottom of the sea.')] },
  { k: 'deferral', title: 'The Deferral', lines: () => [
    L('MIRIAM', 'Year thirty-one, the Drowning. The sea wall goes, thousands die, the survivors go back up to orbit. And then the Deferral: the vote never to come back down.'),
    L('MIRIAM', 'Who voted, Commander?'), L('TENDER', 'The Berth Council.'),
    L('MIRIAM', 'Ninety seats. The same ninety families who hold them now. They decided the planet was finished, and then they gave themselves the concession to sell what was left on it.'),
    'Lindqvist salvage. The concession that takes a third of every hour I make down there.'] },
  { k: 'terraforming', title: 'The stations', lines: () => [
    L('MIRIAM', 'Seventy years of terraforming. Every station failed, says the Floor. You\'ve stood in one. Did Station Six look failed to you?'),
    L('TENDER', 'It looked switched off.'),
    L('MIRIAM', 'Forty-one years of air chemistry improving, and one line from the Council. You read it. They didn\'t lose the planet. They put it down, like a book they didn\'t like the end of.')] },
  { k: 'stoppage', title: 'The Long Stoppage', lines: () => [
    L('MIRIAM', 'One more, and then the Landing will teach you the rest. Year ninety-six. The Long Stoppage.'),
    L('MIRIAM', 'The Shift stopped. Every fan crew, every rigger, every hand on the Floor. Forty days. And the Council gave them the Assembly and six Speakers to make it stop.'),
    L('TENDER', 'So the Floor won.'), L('MIRIAM', 'The Floor got a seat in the room. The room was still theirs. Remember the difference. You\'re going to need it.'),
    'She says it like someone handing over a tool. Carefully. Grip first.'] },
];
function lessonsGiven() { return (SAVE.lessons || 0); }
function lessonReady() { const drops = Object.values(SAVE.drops || {}).reduce((a, b) => a + b, 0) + (SAVE.runs || 0); return !SAVE.landing && lessonsGiven() < LESSONS.length && lessonsGiven() < drops && (SAVE.lessonAt || -1) !== drops; }
function giveLesson() {
  const i = lessonsGiven(), ls = LESSONS[i]; if (!ls) return; const drops = Object.values(SAVE.drops || {}).reduce((a, b) => a + b, 0) + (SAVE.runs || 0);
  SAVE.lessons = i + 1; SAVE.lessonAt = drops; if (i % 2 === 1) SAVE.loyal.miriam = (SAVE.loyal.miriam || 0) + 1; saveGame();
  G.input = false; flushStale(0);
  say(...ls.lines(), { fn: () => { G.input = true; learn(ls.k); hint(`Miriam's lesson ${i + 1} of ${LESSONS.length}: ${ls.title}`, 4); } });
}
if (TG) USES.push({ id: 'lesson', get x() { return -2.6; }, get z() { return -5.2; }, r: 1.4, label: () => `${KEY.use}: Miriam has a lesson · ${LESSONS[lessonsGiven()].title}`, can: () => lessonReady() && !G.panelOpen, use: giveLesson });
// ================================================================ THE LANDING (forbidden)
// The drowned first colony. Miriam comes down with her. Lindqvist wardens, thicker the closer you get; the colony's own
// machines in the forecourt; the founding Charter in the archive, with the clause the Meridian copy lacks; the truth of
// the Drowning. Miriam dies there.
const LDS = { beats: {}, read: false };
// landing: lifted to game/levels/landing.js (loaded on demand)
function ldCharter() {
  LDS.read = true; G.input = false; flushStale(0); queue.length = 0; LDS.caseM.color.set(0xffd27a);
  say(L('MIRIAM', 'There. The founding copy. Signed here, at the Landing, the year of the Waking.'),
    L('MIRIAM', 'Read the fourth article. The one Meridian\'s copy doesn\'t have.'),
    '"The descendants of those who kept the watch shall hold an equal share in the founding of Harbor."',
    'An equal share. Every Tender. Every family that turned the sleepers for two hundred years.',
    L('MIRIAM', 'And the station logs from the Drowning. Read the last page.'),
    'When the sea wall went, the Preserved leadership lifted off first and sealed the upper domes behind them, with the Tender work crews still below.',
    'They sealed the doors with people behind them. To save the rest.',
    'Like I did.',
    { fn: () => { LDS.stormed = true; } },
    L('CAPTAIN!', 'That document is property of the Berth Council. Step away from it.'),
    { fn: () => { const m = LDS.miriam; after(() => { const c = LDS.cap; if (c) { fireBolt(c, m.x, 1.3, m.z, true); bolts[bolts.length - 1].target = m; }
      after(() => { m.down = true; m.state = 'down'; rdStart(m.h, 0, 1.2, 2.2, 2); SFX.big(); SFX.loss(); G.musicSilentUntil = G.t + 4; shake(.3);
        say(L('MIRIAM', 'Nine years. ...Worth it. Read it to them, Commander. Read it slowly.'), 'Miriam Achterberg, seventy-four, archivist. She stood her watch.'); G.input = true; }, 300); }, 600); } });
}
// landing: lifted to game/levels/landing.js (loaded on demand)
// landing: lifted to game/levels/landing.js (loaded on demand)

// ================================================================ CONTRACTS: repeatable drops (#run)
// Every contract is generated from its number: site type, opposition, weather, salvage, acid, a site boss.
// The more contracts she's finished, the higher the tier: more of them, tougher, and better paid.
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// ---------------------------------------------------------------- the loop: a board of three, a market that moves, a debt, a sentence
// The board holds three contracts at a time, each with its own risk and pay; the ones you leave expire after a few drops.
const SITE_NAMES = { wreck: 'Wreck field', station: 'Condenser yard', outpost: 'Survey outpost', ruin: 'Colony ruin', dome: 'Drowned dome district', rig: 'Seabed rig at low tide', landers: 'Lander graveyard', relay: 'Fallen Listening relay' };
function runTier() { return 1 + Math.min(4, Math.floor((SAVE.runs || 0) / 2)); }
function boardFill() {
  SAVE.board = (SAVE.board || []).filter(b => b.exp > 0); SAVE.nextN = SAVE.nextN ?? (SAVE.runs || 0) + 1;
  const t = runTier(), want = [Math.max(1, t - 1), t, Math.min(5, t + 1)];
  for (const [name, A] of Object.entries(ARCS)) if (loyal(A.key) >= 3 && SAVE.arc?.[name] === undefined && !SAVE.board.some(b => b.arc === name)) SAVE.board.push({ n: 90000 + Object.keys(ARCS).indexOf(name), tier: runTier(), exp: 99, arc: name });
  while (SAVE.board.filter(b => !b.arc).length < 3) { const tier = want[SAVE.board.filter(b => !b.arc).length] || t, n = SAVE.nextN++; SAVE.board.push({ n, tier, exp: 1 + (n % 3) }); }
  saveGame(); return SAVE.board;
}
function boardContract(b) { const c = makeContract(b.n); c.tier = b.tier; c.exp = b.arc ? 0 : b.exp; if (b.arc) { const A = ARCS[b.arc]; c.arc = b.arc; c.site = A.site; c.opp = A.opp; c.name = `Personal · ${A.title} · ${SITE_NAMES[A.site]} · ${{ rival: 'rival crew', machines: 'old machines', poachers: 'Outworks poachers' }[A.opp]} · ${{ clear: 'clear', rain: 'acid rain', storm: 'storm front' }[c.weather]} · grade ${b.tier}`; return c; } c.name = c.name.replace(/grade \d/, 'grade ' + b.tier); if (c.night) c.risk = (c.risk || b.tier) + 1; c.risk = Math.min(5, b.tier + (c.weather === 'storm' ? 1 : 0) - (c.weather === 'clear' ? 1 : 0)); return c; }
function boardClosed(n) { // the one you took is gone; the rest age a drop
  SAVE.board = (SAVE.board || []).filter(b => b.n !== n).map(b => ({ ...b, exp: b.exp - 1 })); SAVE.pick = null; boardFill(); }
// the market: what Meridian wants this week, what the Outworks buyer will pay over the odds for, and Lindqvist's cut
function market() {
  const wk = Math.floor(Date.now() / (7 * 864e5)), r = mulberry(wk * 7919 + 13), cls = ['plate', 'cable', 'pod', 'core', 'locker'], m = {};
  for (const c of cls) m[c] = Math.round((.75 + r() * .6) * 20) / 20;
  const hot = cls[(r() * cls.length) | 0]; m[hot] = 1.6; const ow = cls.filter(c => c !== hot)[(r() * 4) | 0];
  return { wk, m, hot, ow, cut: Math.round((.25 + r() * .07) * 100) / 100,
    label: { plate: 'alloy plate', cable: 'cable and coils', pod: 'preservation chambers', core: 'data cores', locker: 'sealed lockers' } };
}
const MKT = market();
const mk = cls => MKT.m[cls] * (SAVE.sellTo === 'outworks' && cls === MKT.ow ? 1.25 + .05 * stand('outworks') : 1);
function makeContract(n) {
  let h = Math.imul((n + 1) ^ 0x9e3779b9, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; // spread neighbouring contract numbers apart
  const r = mulberry(h), pick = a => a[(r() * a.length) | 0]; r(); r(); r();
  const TUG = SAVE.tug || {}, site0 = pick(TUG.array ? ['wreck', 'station', 'outpost', 'ruin', 'dome', 'rig', 'landers', 'relay'] : ['wreck', 'station', 'outpost', 'dome', 'rig', 'landers', 'relay']), opp0 = pick(['rival', 'machines', 'poachers']), site = site0, opp = site0 === 'ruin' ? 'machines' : opp0, weather = pick(['clear', 'rain', 'storm']);
  const tier = 1 + Math.min(4, Math.floor(n / 2));
  const event = pick(['storm', 'skiff', 'patrol', 'machine']);
  const night = tier >= 2 && r() < .3;
  const siteName = SITE_NAMES[site];
  const oppName = { rival: 'rival crew', machines: 'old machines', poachers: 'Outworks poachers' }[opp];
  const wxName = { clear: 'clear', rain: 'acid rain', storm: 'storm front' }[weather];
  return { n, r, site, opp, weather, tier, event, night, short: `Site ${n + 1}`, name: `Contract ${n + 1} · ${siteName} · ${oppName} · ${wxName}${night ? ' · night' : ''} · grade ${tier}` };
}
function makeDaily() {
  const day = Math.floor(Date.now() / 864e5), c = makeContract(100000 + day), date = new Date(day * 864e5).toISOString().slice(0, 10);
  c.tier = 3; c.daily = day; c.short = 'Daily site'; c.name = `Daily contract ${date} · ${c.name.split(' · ').slice(1, 4).join(' · ')} · grade 3`; return c;
}
// ---------------------------------------------------------------- on a drop: storm fronts, named bosses, one more room
// The Landing colony's logs: what got left in the grit when the sea came in. Miriam knows what they mean before you do.
const LOGS = [
  { who: 'PORT MASTER, WY 3', text: 'Third ship down today. The sea wall\'s at twelve metres and rising with every load. We are building a city faster than we can name its streets.', miriam: 'Port Master. They kept a register of every ship. If the register survived, so did a lot of things.' },
  { who: 'TENDER WORK CREW, WY 6', text: 'They\'ve given the Tender crews the lower domes. Closer to the work, they say. Closer to the water, we say.', miriam: 'The lower domes. Remember that. The Council\'s histories never mention who lived where.' },
  { who: 'CLERK OF THE LANDING, WY 1', text: 'Signed again today, on Harbor, in the big dome, with the doors open to the sea air. Copied by hand. Two clause pages more than the ship copy. Filed in the archive.', miriam: 'Two pages more. Two pages more than the copy we have on Meridian. Do you understand what that means? I\'ve been looking for nine years.' },
  { who: 'DOME 4 SCHOOLROOM, WY 14', text: 'Lesson: the tide here is not like the tide in the old books. It comes in twice a day and it is in a hurry. Never play below the wall.', miriam: 'Children\'s lessons. They knew. Everybody knew the wall was too low.' },
  { who: 'SEA WALL ENGINEER, WY 29', text: 'Asked again for the extra four metres. Told again it would come out of the upper-dome budget. Filed my objection. Keeping a copy.', miriam: 'An engineer who kept a copy of her objection. I like her. I hope she got out.' },
  { who: 'RADIO, WY 31, 02:14', text: 'Wall\'s going at the north reach. Lower domes, get to the launch pads. Repeat, get to the launch pads.', miriam: 'The Drowning. Two in the morning. The histories say everyone had warning.' },
  { who: 'RADIO, WY 31, 02:31', text: 'Upper domes report all pads launched. Lower domes, hold for the second launch. Hold for the second launch.', miriam: '...There was no second launch. There was never a second launch. Tender, give me that, please. Don\'t lose it.' },
  { who: 'ARCHIVE KEEPER, WY 31', text: 'Moved the founding papers to the archive vault, top shelf, the sealed case. If the water comes this far, it\'ll take a while. If you\'re reading this, it came.', miriam: 'The archive vault. The sealed case. If it held, it\'s still there. In the Landing.' },
];
// bosses with names, plans and reasons, by who you're up against
const BOSSES = {
  rival: { name: 'WAINWRIGHT', who: 'WAINWRIGHT!', title: 'Captain Wainwright of the Gannet\'s sister crew', plan: ['Lindqvist pays me a bonus for every convict tug that comes home light, Commander.', 'Nothing personal. You\'re a line in somebody\'s budget. So am I.'], half: 'Gannet crew! On me! Now!' },
  poachers: { name: 'SEFTON', who: 'SEFTON!', title: 'Sefton, poacher chief', plan: ['Forty years I\'ve picked this coast. Before the concession. Before your chains.', 'The Council forgot this place. Forgotten things belong to whoever remembers them.'], half: 'Boys! Pots! Throw the pots!' },
  machines: { name: 'OVERSEER', who: '', title: 'Overseer Unit Six, the colony\'s last foreman', plan: ['A voice from a speaker on its chest, three hundred years old: "WORK CREW. RETURN TO THE LOWER DOMES. THE SECOND LAUNCH IS COMING."', 'It\'s been telling people to wait for the second launch for three hundred years.'], half: '"WORK CREW. HOLD FOR THE SECOND LAUNCH. HOLD."' },
  outwork: { name: 'FOREMAN', who: 'FOREMAN!', title: 'Karaca\'s foreman', plan: ['That core is League salvage, convict. Karaca\'s word on it.', 'You took the Ox from us once, Commander. You don\'t get to take this.'], half: 'Rig crew! Out of the tents!' },
};
// a storm front: an ETA on the HUD, then wind that leans on you, lightning that finds metal, and a window to lift
const WXF = { on: false };
function stormTick(dt) {
  if (!RN || !RNS.c || HBS.done) return; const C = RNS.c, S = HBS, p = player;
  if (!WXF.on) { if (!S.landT || C.weather !== 'storm' && !(C.weather === 'rain' && C.r && RNS.rainFront)) return; WXF.on = true; WXF.eta = 70 + (C.n % 3) * 15; WXF.state = 'coming'; say(L('SEALER~', `Storm front on the scope. ${WXF.eta} seconds, give or take my eyesight.`)); }
  if (WXF.state === 'coming') { WXF.eta -= dt; $('obj').dataset.wx = `Storm front · ${Math.max(0, Math.ceil(WXF.eta))} s`;
    if (WXF.eta <= 0) { WXF.state = 'here'; WXF.lift = 80; EVS.stormT = 999; WXF.next = 3; say('The front hits like a wall falling over. Then it keeps hitting.', L('SEALER~', 'Eighty seconds and I lift, with you or without your shopping.')); SFX.thunder(); } }
  if (WXF.state === 'here') { WXF.lift -= dt; $('obj').dataset.wx = `Skiff lifts in ${Math.max(0, Math.ceil(WXF.lift))} s`;
    const g = Math.sin(G.t * .7) * .5 + .5, wind = (1.6 + g * 2.4) * (p.z < S.insideZ ? .2 : 1); p.vx += wind * dt * 2.2; // the wind leans on you, gusting
    if ((WXF.next -= dt) <= 0) { WXF.next = rnd(4.5, 8); const cands = [...HBS.items.filter(i => !i.taken), ...crates].map(o => ({ x: o.x, z: o.z })).filter(o => Math.hypot(o.x - p.x, o.z - p.z) < 16);
      const t = cands.length && Math.random() < .7 ? cands[(Math.random() * cands.length) | 0] : { x: p.x + rnd(-3, 3), z: p.z + rnd(-3, 3) }; lightning(t.x, t.z); }
    if (WXF.lift <= 0 && !S.done) { WXF.state = 'gone'; for (const v of S.carried) S.hours = Math.max(0, S.hours - (v.hours || 0)); /* what stays down there isn't paid for */ S.carried = []; S.load = 0; HBS.extract = true; player.x = 0; player.z = -1; if (G.enc) G.enc.done = true; for (const e of enemies) if (e.alive) { e.alive = false; e.h.root.visible = false; } say(L('SEALER~', 'Lifting! Hold on to whatever you\'re standing on!'), 'Whatever I didn\'t bank stays down here with the storm.'); } }
  if (WXF.state !== 'coming' && WXF.state !== 'here') delete $('obj').dataset.wx;
}
function lightning(x, z) { // a ring on the ground, a second's warning, then the strike
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.8, 2.2, 32), new THREE.MeshBasicMaterial({ color: 0xbfe0ff, transparent: true, opacity: .7, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.set(x, .05, z); scene.add(ring);
  after(() => { scene.remove(ring); const bolt = new THREE.Mesh(new THREE.CylinderGeometry(.08, .2, 60, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 4, 5) })); bolt.position.set(x, 30, z); scene.add(bolt); setTimeout(() => scene.remove(bolt), 120);
    HBS.flash = 1; SFX.thunder(); shake(.5); spark(x, .3, z, 0xd8ecff, 24, 8); puff(x, .2, z, 0x8a8a8a, 6, 1, 1.2, .8); hitFlash(x, 1, z, 2);
    if (Math.hypot(player.x - x, player.z - z) < 2.2) { hurtPlayer(26, (player.x - x) / 2, (player.z - z) / 2); if (!G.boltQuip) { G.boltQuip = true; say('Lightning likes metal. I am mostly metal today.'); } }
    for (const e of enemies) if (e.alive && Math.hypot(e.x - x, e.z - z) < 2.2) damageEnemy(e, 40, (e.x - x) * 2, (e.z - z) * 2, 3, 'slam'); }, 1100);
}
// on reaching the pad with the core: lift now, or gamble on one more room
function oneMoreRoom() {
  const C = RNS.c, pay = RNS.pay || 1; RNS.pushed = true; HBS.extract = false; HBS.drainMul = (HBS.drainMul || 1) * 1.5;
  const loot = [['Voyage medical cold-store', 160, 'pod'], ['Navigation core, intact', 190, 'core'], ['Spool of voyage cable', 80, 'cable']];
  loot.forEach(([n, v, k], i) => item('deep' + i, n, Math.round(v * pay * mk(k === 'core' ? 'core' : k)), -2.5 + i * 2.5, -53 - (i % 2) * 2, k));
  for (let i = 0; i < 2 + Math.floor(C.tier / 2); i++) RNS.spawn && RNS.spawn(i);
  objective('One more room · the deep store in the bunker · then the pad again'); say('One more room. There is always one more room. That\'s how they get you.', L('NOOR~', 'Your filter\'s draining faster down there. I\'m watching it. I\'m not happy.'));
  if (!G.enc || G.enc.done) { G.enc = null; }
}
// ---------------------------------------------------------------- rival crews: the other tugs remember you
// Lore Bible: "Rival convict crews: other concession tugs, paid by the haul; contest wrecks, rob rivals." Three of them
// work this coast. Each keeps a grudge: beating their captain, robbing their banked salvage, or letting them go all
// count, and the next time they're on a site with you they say so. A grudge brings more of them and worse manners; a
// truce means they split the site with you and pass on a warning. Between drops the band carries news of them.
const RIVALS = {
  gannet: { ship: 'Gannet', cap: 'FLETCHER', title: 'Captain Fletcher of the Gannet',
    first: ['That\'s Gannet salvage, convict. We were here first.', 'We\'re always here first.'],
    grudge: ['You again. You cost me a captain\'s share and a tooth.', 'I kept the tooth. I\'m going to give it back to you.'],
    truce: ['Commander. East half\'s ours, west half\'s yours. Nobody has to bleed for it.', 'And a word: wardens were on the shelf this morning. Watch your back.'],
    half: 'Gannet! All of you, off the skiff!', news: 'The Gannet came in light from the Gull Shelf. Fletcher\'s telling the band it was the weather. It wasn\'t the weather.' },
  fair: { ship: 'Fair Weather', cap: 'WAINWRIGHT', title: 'Captain Wainwright of the Fair Weather',
    first: ['Lindqvist pays me a bonus for every convict tug that comes home light, Commander.', 'Nothing personal. You\'re a line in somebody\'s budget. So am I.'],
    grudge: ['My crew drew lots for who gets to hit you first. I rigged it.', 'Then I rigged it again.'],
    truce: ['I\'m not here for you today. Concession\'s paying double for wardens\' sightings, and you\'re not one.', 'Take the bunker. I\'ll take the rest. Don\'t make me regret this.'],
    half: 'Fair Weather! Earn your bonus!', news: 'The Fair Weather is running two men short since the last storm. Wainwright\'s hiring, she says. Nobody\'s applying.' },
  kind: { ship: 'Kind Regards', cap: 'TOLLIVER', title: 'Captain Tolliver of the Kind Regards',
    first: ['Good afternoon. We\'ll be taking that, with kind regards.', 'It\'s the name of the tug. It\'s also how we rob people.'],
    grudge: ['You took our cache, Commander. We took it personally.', 'Kind regards. Unkindly meant.'],
    truce: ['Commander, a pleasure. Shall we not do this today?', 'The bunker\'s yours. We\'ll pick the edges. Wardens are inbound later, by the way. Kindly.'],
    half: 'Regards! All hands, please!', news: 'The Kind Regards is selling a dead satellite to the depot, polite as anything. Tolliver sends his regards. To you. By name.' },
};
function rivalMem(k) { SAVE.rivals = SAVE.rivals || {}; return SAVE.rivals[k] = SAVE.rivals[k] || { met: 0, beat: 0, spared: 0, robbed: 0, grudge: 0 }; }
// called when a contract's opposition is a rival crew: which tug, what they remember, and what that changes
function rivalSetup(C) {
  const keys = Object.keys(RIVALS), k = keys[(C.n || 0) % keys.length], R = RIVALS[k], m = rivalMem(k);
  C.rival = k; C.truce = m.grudge <= -1; C.rivalExtra = m.grudge >= 3 ? 2 : m.grudge >= 1 ? 1 : 0;
  const plan = m.met === 0 ? R.first : C.truce ? R.truce : m.grudge > 0 ? R.grudge : R.first;
  BOSSES.rival = { name: R.cap, who: R.cap + '!', title: R.title, plan, half: R.half };
  m.met++; SAVE.lastRival = k; saveGame();
  // their banked salvage, sitting by where their skiff came down: take it and they'll know who did
  RNS.rivalCache = item('rv-cache', `The ${R.ship}'s banked salvage`, 90 + C.tier * 20, 13, -37, 'cable');
  after(() => say(L(R.cap + '~', m.met === 1 ? `This is the ${R.ship}. We see your skiff, convict.` : C.truce ? `${R.ship} here. We remember you. In a good way, for once.` : `${R.ship} here. We remember you.`),
    m.met > 1 ? (m.robbed ? `The ${R.ship}. I robbed them last time. They\'ll have counted.` : m.spared ? `The ${R.ship}. I let their captain walk last time. We\'ll see what that bought.` : m.beat ? `The ${R.ship}. I put their captain on the grit last time.` : `The ${R.ship} again.`) : `The ${R.ship}. Another convict tug, paid by the haul, same as us.`), 7000);
}
function rivalTick(dt) {
  const C = RNS.c; if (!C || C.opp !== 'rival' || !C.rival) return; const R = RIVALS[C.rival], m = rivalMem(C.rival), B = RNS.boss;
  if (RNS.rivalCache && RNS.rivalCache.taken && !RNS.rivalRobbed) { RNS.rivalRobbed = true; m.robbed++; m.grudge += 2; saveGame();
    say(`The ${R.ship}'s cache. Their week's work, in one bundle, and now it's mine.`, 'That\'s what the Drop is. I don\'t have to like that I\'m good at it.'); }
  // their captain, down on one knee: let them limp home, or finish it
  if (B && B.alive && !RNS.rivalAsked && B.hp < B.T.hp * .2) { RNS.rivalAsked = true;
    choose(`${R.title} is down on one knee in the grit.`, [
      { text: 'Let them limp back to their skiff. (They\'ll remember it.)', fn: () => { m.spared++; m.grudge -= 1; saveGame(); B.alive = false; B.fled = true; B.h.root.visible = false; if (B.bar) B.bar.g.visible = false;
        say(L(R.cap, '...Why?'), L('TENDER', 'Because I\'ve seen enough people not get up.'), `The ${R.ship}'s skiff lifts without its salvage. It lifts with its captain.`); } },
      { text: 'Finish it.', fn: () => { say('I don\'t let people walk away from me with a debt. Not today.'); } }]); }
  if (B && !B.alive && !B.fled && !RNS.rivalBeat) { RNS.rivalBeat = true; m.beat++; m.grudge += 1; saveGame(); }
}
// between drops: news of them on the band
if (TG && SAVE.lastRival && SAVE.rivalNews !== (SAVE.lastDrop && SAVE.lastDrop.id)) { SAVE.rivalNews = SAVE.lastDrop && SAVE.lastDrop.id; saveGame();
  after(() => say(L('TUG BAND~', RIVALS[SAVE.lastRival].news)), 16000); }
// ---------------------------------------------------------------- crew: two can come down, they can get hurt, and each has something personal
const hasCrew = n => SAVE.companion === n || SAVE.companion2 === n;
const crewOn = () => [SAVE.companion, SAVE.companion2].filter(n => n && COMPANIONS[n] && !(n === 'MIRIAM' && SAVE.landing));
// personal contracts: once a crew member trusts you all the way, they bring you one job of their own
const ARCS = {
  NOOR: { key: 'noor', title: 'Noor: the lamp-oil still', site: 'dome', opp: 'poachers', item: 'A Lowmarket lamp-oil still, family mark on the boiler',
    open: [L('NOOR', 'That\'s hers. That mark on the boiler. That\'s my cousin\'s.'), L('NOOR', 'Poachers sold it on twice. It came down here in somebody\'s hold and never went back up.')],
    q: 'Noor is holding her cousin\'s still. She hasn\'t looked at you.', a: ['Tell her the truth: you sealed the door, and you would do it again.', 'Give her the still. Say nothing.'],
    end: [[L('NOOR', '...Thank you for not lying to me. I\'ll hate you more carefully from now on.'), 'It is the kindest thing anyone has said to me since the Drop.'], [L('NOOR', 'Fine.'), 'She takes it and doesn\'t look at me. Silence is a thing I\'m good at. It\'s never been a thing I\'m proud of.']] },
  RUSLAN: { key: 'ruslan', title: 'Ruslan: his sister\'s marker', site: 'landers', opp: 'rival', item: 'A debt marker, his sister\'s name on it, bought from Lowmarket\'s dead',
    open: [L('RUSLAN', 'They bought up the debts. After Lowmarket. The dead owed rent, so somebody bought the rent.'), L('RUSLAN', 'That\'s her name. They were going to collect from me.')],
    q: 'Ruslan is holding the marker with his sister\'s name on it.', a: ['Burn it. Nobody owes anybody for Lowmarket.', 'Give it to him. It\'s his to decide.'],
    end: [[L('RUSLAN', '...Yes. Burn it.'), 'It goes up quick, the way paper does. He watches it all the way. Then he does something I\'ve never seen him do. He breathes out.'], [L('RUSLAN', 'Mine.'), 'He folds it into his suit, over his heart. I don\'t know if that\'s grief or a plan. With Ruslan it\'s usually both.']] },
  MIRIAM: { key: 'miriam', title: 'Miriam: the port register', site: 'relay', opp: 'machines', item: 'The Landing port register, WY 1 to 31',
    open: [L('MIRIAM', 'The port register. Every ship that came down. Every name that came with it.'), L('MIRIAM', 'Thirty years in the archive and I never saw one page of this. Do you know what the Concession would pay for it? Do you know what they\'d do with it?')],
    q: 'Miriam has the register open on her knees. The Concession pays well for Landing paper.', a: ['It\'s yours. Read it.', 'Sell it to the Concession. 600 hours buys a lot of filters.'],
    end: [[L('MIRIAM', 'Every ship. Every name.'), L('MIRIAM', 'Tender... there are two clerks\' hands in the founding entries. Two copies of something. I need to get into the Landing.')], [L('MIRIAM', 'I understand. I don\'t forgive it, but I understand.'), 'She hands it over like a body. Six hundred hours. I check the slip twice. They don\'t feel like hours.']] },
  SEALER: { key: 'sealer', title: 'Sealer: the doctor\'s claim', site: 'rig', opp: 'poachers', item: 'An old salvage claim in Desmond Sealer\'s name, paper, sealed',
    open: [L('SEALER~', 'That\'s my claim. My first claim. Before the debt. Before the doctor. I sold it to pay for the second opinion.'), L('SEALER~', 'It\'s worth something to the Concession. Or to me, framed, over my bunk. Captain Sealer is torn.')],
    q: 'Sealer\'s first salvage claim, in your hands.', a: ['Sign it over to the Concession: 1500 hours off his debt.', 'Bring it home for his wall.'],
    end: [[L('SEALER~', 'Fifteen hundred hours. Off the debt. Gone.'), L('SEALER~', 'I don\'t know what to do with my hands.')], [L('SEALER~', 'Over the bunk. Where I can see it.'), L('SEALER~', 'The debt can wait. The debt always waits. It\'s the most patient thing I own.')]] },
};
function arcScene(C) { // picked up the personal thing: their line, a choice, and the change it makes in them
  const A = ARCS[C.arc]; RNS.arcDone = true; G.input = false; flushStale(0);
  say(...A.open, { fn: () => choose(A.q, A.a.map((t, i) => ({ text: t, fn: () => { SAVE.arc = SAVE.arc || {}; SAVE.arc[C.arc] = i; saveGame();
    if (C.arc === 'MIRIAM' && i === 1) { HBS.hours += 600; SAVE.loyal.miriam = 1; standAdd('council', 1); } if (C.arc === 'MIRIAM' && i === 0) standAdd('shift', 1); if (C.arc === 'MIRIAM' && i === 0) SAVE.logs = [...new Set([...(SAVE.logs || []), 0, 2])];
    if (C.arc === 'SEALER' && i === 0) SAVE.debt = Math.max(0, (SAVE.debt ?? 4000) - 1500); if (C.arc === 'SEALER' && i === 1) HBS.hours += 300;
    saveGame(); say(...A.end[i]); objective('Back to the pad'); HBS.extract = HBS.extract || RNS.core.taken; } }))) });
}
// a crew member taking a blow meant for whoever was nearest
function allyHurt(a, dmg) {
  if (a.down) return; a.hp = (a.hp ?? (a.name === 'RUSLAN' ? 100 + 30 * (crewLvl('RUSLAN') - 1) : 100)) - dmg; a.h.reg.flash = 1; a.h.faceHurt = G.t + .6; SFX.hit(.4); spark(a.x, 1.2, a.z, 0xffc070, 6);
  if (a.hp <= 0) { a.down = true; a.hp = 0; rdStart(a.h, 0, 1.2, 0, 1.2); SAVE.injured = SAVE.injured || {}; SAVE.injured[a.name] = 1; saveGame(); RNS.hurt = [...(RNS.hurt || []), a.name];
    say(L(a.name, { NOOR: 'I\'m down. I\'m down, I\'m fine, I\'m not fine.', RUSLAN: 'Hm. Ow.', MIRIAM: 'Oh. Oh, that\'s my hip.' }[a.name] || 'I\'m down.'), 'They\'ll lift with the skiff. They\'ll sit the next one out in a bunk, being furious.'); }
}
function enemyTarget(e) { // the nearest of her and the crew who came down
  let best = { x: player.x, z: player.z, ally: null }, bd = Math.hypot(player.x - e.x, player.z - e.z) - 1;
  if (HB) for (const a of allies) { if (a.down || !a.h.root.visible) continue; const d = Math.hypot(a.x - e.x, a.z - e.z); if (d < bd && d < 6) { bd = d; best = { x: a.x, z: a.z, ally: a }; } }
  return best;
}
// ================================================================ STANDING (Lore Bible: faction standing with the Council, the Outworks and the Shift)
// Choices across the chapters and the Drop move it. It changes Lindqvist's cut, what the Outworks pay, how long a warden waits.
function stand(k) { return clamp(((SAVE.stand || {})[k] || 0), -3, 3); }
function standAdd(k, d, why) { SAVE.stand = SAVE.stand || {}; const v = clamp((SAVE.stand[k] || 0) + d, -3, 3); if (v === (SAVE.stand[k] || 0)) return; SAVE.stand[k] = v; saveGame();
  if (G.phase === 'play') hint(`${{ council: 'Council', outworks: 'Outworks', shift: 'Shift' }[k]} standing ${d > 0 ? '+' : ''}${d}${why ? ' · ' + why : ''}`, 3.5); }
function standHTML() { const bar = k => { const v = stand(k); return `${'◆'.repeat(Math.max(0, v))}${'◇'.repeat(3 - Math.max(0, v))}${v < 0 ? ` <span style="color:#ff8a6a">${'▼'.repeat(-v)}</span>` : ''}`; };
  return `<div class="gc"><h4>Standing</h4><div class="stat"><span>The Council</span>${bar('council')} · Lindqvist's cut ${stand('council') >= 0 ? '−' : '+'}${Math.abs(stand('council')) * 2}%<span>The Outworks</span>${bar('outworks')} · their buyers pay ${stand('outworks') * 5 >= 0 ? '+' : ''}${stand('outworks') * 5}%<span>The Shift</span>${bar('shift')} · crew trust and Meridian prices</div></div>`; }
// prices the bible's way: tea is six minutes, a month's room 110 hours. Minutes are kept beside the hours
function payMins(m) { const have = (SAVE.hours || 0) * 60 + (SAVE.mins || 0); if (have < m) return false; const left = have - m; SAVE.hours = Math.floor(left / 60); SAVE.mins = left % 60; saveGame(); if ($('cnt') && TG) $('cnt').textContent = SAVE.hours; return true; }
const GALLEY = [
  { id: 'tea', name: 'Tea', mins: 6, desc: 'Six minutes. Your filter drains a little slower on the next drop, because you\'re calmer. Probably.', fn: () => { SAVE.calm = 1; say('Tea. Six minutes of somebody else\'s watch-hours, in a chipped mug. It tastes like the mess smells.'); } },
  { id: 'meal', name: 'A hot meal', mins: 40, desc: 'Forty minutes. You start the next drop with a little more in you.', fn: () => { SAVE.fed = 1; say('A hot meal. Sealer calls it stew. It has the texture of a decision.'); } },
  { id: 'letter', name: 'A letter to Meridian', mins: 120, desc: 'Two hours, through the Spine broker. It might arrive. Nobody answers convicts.', fn: () => { SAVE.letters = (SAVE.letters || 0) + 1; say(['I write to Idris. I write four drafts. I send the one that says nothing.', 'I write to my mother. I don\'t send it. I pay the two hours anyway.', 'I write to the Roll office asking if Quill\'s plate is polished. I know it is. I want somebody to write it down.'][(SAVE.letters - 1) % 3]); standAdd('shift', 1, 'a letter home'); } },
  { id: 'bunk', name: 'Your own bunk, a month', mins: 110 * 60, desc: 'A month\'s room is 110 hours. Up here it\'s a bunk with a curtain that\'s yours.', fn: () => { SAVE.bunk = 1; say('A curtain. My own. I close it and sit behind it for a full minute, just because I can.'); } },
];
function galleyPanel() { openPanel('The galley · priced in hours', body => { const m = SAVE.mins || 0;
  body.innerHTML = `<div class="wallet">Your hours <b>${SAVE.hours} h ${String(m).padStart(2, '0')} m</b></div>` + standHTML() + '<div class="cards" id="galc"></div>';
  const c = body.querySelector('#galc'); for (const g of GALLEY) { if (g.id === 'bunk' && SAVE.bunk) continue; const d = document.createElement('div'), price = g.mins >= 60 ? `${Math.floor(g.mins / 60)} h${g.mins % 60 ? ' ' + g.mins % 60 + ' m' : ''}` : `${g.mins} min`, can = SAVE.hours * 60 + m >= g.mins;
    d.className = 'gc'; d.innerHTML = `<h4>${g.name}</h4><p>${g.desc}</p><div class="row"><span class="cost">${price}</span><button type="button"${can ? '' : ' disabled'}>Buy</button></div>`;
    d.querySelector('button').onclick = () => { if (!payMins(g.mins)) return; g.fn(); tone(660, .1, 'sine', .05); G.panelRender(body); }; c.appendChild(d); } }); }
// ---- the Concession line: some sites touch the Landing's exclusion. Cross the painted line and a warden finds you
function lineTick(dt) {
  if (!RN || !RNS.line) return; const L_ = RNS.line, p = player, over = p.x < L_.x - .3;
  if (over && !L_.over) { L_.over = true; L_.t = 0; L_.warned = false; } if (!over && L_.over) { L_.over = false; L_.dot.visible = false; if (L_.t > 1) say('Back behind the line. The red dot slides off my chest like it was never there.'); }
  if (!L_.over) return; L_.t += dt; const wait = 3 + Math.max(0, stand('council'));
  L_.dot.visible = true; L_.dot.position.set(p.x, 1.3, p.z); L_.dot.scale.setScalar(.25 + Math.sin(G.t * 20) * .05);
  if (!L_.warned) { L_.warned = true; SFX.warn(true); say(L('WARDEN~', 'Convict. You are over the Concession line. Lethal force in three.'), 'There\'s a red dot on my chest from somewhere I can\'t see.'); if (!L_.firstTime) { L_.firstTime = true; standAdd('council', -1, 'over the Landing line'); } }
  L_.shotT = (L_.shotT ?? wait) - dt; if (L_.t > wait && L_.shotT <= 0) { L_.shotT = 1.6; const fz = clamp(p.z - 5, -43, -9), fx = Math.max(-39, p.x - 12), fake = { x: fx, z: fz, yaw: Math.atan2(p.x - fx, p.z - fz), T: { scale: 1 } }; fireBolt(fake, p.x, 1.1, p.z); const bt = bolts[bolts.length - 1]; if (bt) bt.life = 3; }
  if (L_.t > wait + 6 && !L_.patrol && (!G.enc || G.enc.done)) { L_.patrol = true; for (let i = 0; i < 3; i++) { const e = spawnEnemy(i === 1 ? 'wardenGun' : 'warden', L_.x - 14 - i * 2, p.z - 6 + i * 3); e.wake = .5 + i * .4; } say(L('WARDEN!', 'Concession wardens. Hands where we can see them, convict.')); }
}
// ---- a supply pod from the voyage, its orbit finally decayed: a streak, an impact, and acid eating the prize
function podTick(dt) {
  if (!RN || !RNS.podAt || HBS.done || !HBS.landed) return; const S = HBS;
  if (!RNS.pod && G.t - (S.landT || 0) > RNS.podAt) { const x = clamp(player.x + rnd(-14, 14), -15, 15), z = clamp(player.z - rnd(8, 18), -42, -12); RNS.pod = { x, z, t: 0, hit: false };
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFF_TEX, color: new THREE.Color(3, 2.2, 1.4), blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.scale.setScalar(4); scene.add(s); RNS.pod.s = s;
    say(L('NOOR~', 'Something\'s coming down. A voyage supply pod, three hundred years in a decaying orbit, and it picked today.'), 'A streak across the yellow sky, getting brighter.'); }
  const P = RNS.pod; if (!P) return; P.t += dt;
  if (!P.hit) { const k = Math.min(1, P.t / 5); P.s.position.set(P.x + (1 - k) * 160, 2 + (1 - k) * 220, P.z - (1 - k) * 120); P.s.scale.setScalar(4 + k * 6);
    if (k >= 1) { P.hit = true; scene.remove(P.s); shake(1); SFX.big(); SFX.rumble(2); hitFlash(P.x, 2, P.z, 3); debris(P.x, 1, P.z, 14); for (let i = 0; i < 4; i++) puff(P.x, .5, P.z, 0x8a7a5a, 6, 2, 2.4, 1.6);
      const cr = new THREE.Mesh(new THREE.CircleGeometry(2.4, 24), new THREE.MeshBasicMaterial({ color: 0x1a1610, transparent: true, opacity: .8, depthWrite: false })); cr.rotation.x = -Math.PI / 2; cr.position.set(P.x, .02, P.z); scene.add(cr);
      P.item = item('pod', 'Voyage supply pod, sealed', Math.round(260 * (RNS.pay || 1) * mk('pod')), P.x, P.z, 'pod'); P.v0 = P.item.hours; P.mesh = box(1.4, 1, 2.2, mat(TEX.hull, 0xb8b0a0, .6, .6), P.x, .5, P.z, scene); P.mesh.rotation.set(.3, rnd(0, 3), .2);
      hint('A supply pod · the acid starts on it straight away · get to it', 5); } return; }
  if (P.item && !P.item.taken) { P.item.hours = Math.max(Math.round(P.v0 * .4), Math.round(P.v0 * (1 - (P.t - 5) / 70))); if (Math.random() < dt * 3) puff(P.x, 1, P.z, 0xc8e050, 1, .6, .8, .5); }
  if (P.item && P.item.taken && P.mesh) { scene.remove(P.mesh); P.mesh = null; say(`The pod's mine. ${P.item.hours} hours of it, anyway. The acid had the rest.`); }
}
const RNS = { beats: {} };
const C_daily = () => RNS.c && (RNS.c.daily || RNS.c.label);
if (RN) {
  const C = RNS.c = OW ? { n: 0, r: mulberry(70719), site: 'camp', opp: 'outwork', weather: 'rain', tier: 2, event: null, short: 'The Outworks', label: 'The Outworks', name: 'The Outworks · Karaca\'s camp · Outwork League · acid rain · grade 2' } : DY ? makeDaily() : SAVE.pick ? boardContract(SAVE.pick) : makeContract(SAVE.runs || 0), r = C.r, rr = (a, b) => a + r() * (b - a);
  if (C.opp === 'rival' && typeof rivalSetup === 'function') rivalSetup(C); // which tug, and what they remember
  HBS.drainMul = C.weather === 'storm' ? 1.35 : 1; if (SAVE.calm || SAVE.fed) { HBS.drainMul *= (SAVE.calm ? .95 : 1) * (SAVE.fed ? .9 : 1); SAVE.calm = SAVE.fed = 0; saveGame(); }
  if (C.weather === 'storm') { scene.fog.near = 10; scene.fog.far = 70; }
  if (C.weather === 'clear') { HBS.rainMesh.visible = false; HBS.noRain = true; scene.fog.far = 170; }
  const scale = 1 + .15 * (C.tier - 1), pay = (1 + .25 * (C.tier - 1)) * (C.site === 'ruin' ? 1.3 : 1) * ((SAVE.tug || {}).workshop ? 1.15 : 1) * (hasCrew('MIRIAM') && !SAVE.landing ? 1.15 + .05 * crewLvl('MIRIAM') : 1) * (SAVE.windowBonus ? 1.1 : 1) * (C.night ? 1.3 : 1); if (SAVE.windowBonus) { SAVE.windowBonus = 0; saveGame(); }
  MD.sub = C.name.split(' · ').slice(0, 2).join(' · '); $('tsub').textContent = MD.sub; $('tblurb').textContent = C.name.split(' · ').slice(1).join(' · ') + '.';
  // props by site type: cover to fight around
  if (C.site === 'ruin') { const dm = new THREE.Mesh(new THREE.SphereGeometry(40, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x6a7a80, wireframe: true })); dm.position.set(rr(-30, 30), -10, -110); scene.add(dm); }
  const mats = { camp: mat(TEX.hull, 0x8a7a5a, .8, .35), wreck: mat(TEX.hull, 0x9a968c, .75, .55), station: mat(TEX.hull, 0xa09a8a, .7, .6), outpost: mat(TEX.hull, 0xb8b4a4, .8, .3), ruin: mat(TEX.hull, 0xc8d0d4, .35, .6), dome: mat(TEX.hull, 0x8a9a9c, .5, .5), rig: mat(TEX.hull, 0x7a6a52, .8, .55), landers: mat(TEX.hull, 0xa8a49a, .6, .55), relay: mat(TEX.hull, 0xb8bcc0, .45, .7) }, pm = mats[C.site]; RNS.pay = pay;
  const free = (x, z, rad) => (RNS.trench && x > RNS.trench.tx - 1.4) || (RNS.pocket && x < RNS.pocket.x1 + .6 && z < RNS.pocket.z1 + .6) || (RNS.hullWall && Math.abs(z + 29) < 1.4 && x < -6.6) ? false : Math.abs(x) > 2.4 || z < -40 ? blockers.every(b => x < b.x0 - rad || x > b.x1 + rad || z < b.z0 - rad || z > b.z1 + rad) : false;
  let placed = 0;
  for (let i = 0; i < 60 && placed < 11; i++) {
    const x = rr(-16, 16), z = rr(-41, -12), w = rr(1.4, 3.2), d = rr(1, 2.4), h = r() < .45 ? rr(.8, 1.3) : rr(1.6, 3);
    if (!free(x, z, 1.4)) continue; placed++;
    const m = box(w, h, d, pm, x, h / 2, z, scene); if (C.site === 'wreck') m.rotation.z = rr(-.2, .2);
    if (C.site === 'outpost') box(w + .4, .15, d + .4, M.hazard, x, h + .08, z, scene, .6);
    blockers.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y1: h });
  }
  if (C.site === 'station') { const t = new THREE.Mesh(new THREE.CylinderGeometry(14, 18, 110, 24), mat(null, 0x3d3b35, .8, .5)); t.position.set(rr(-60, 60), 53, -120); scene.add(t); }
  if (C.site === 'wreck') { const hull = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 22, 20, 1, true), pm); hull.rotation.set(Math.PI / 2, 0, .4); hull.position.set(rr(-30, 30), 2, -75); scene.add(hull); }
  if (C.site === 'camp') {
    const canvas = new THREE.MeshStandardMaterial({ color: 0x8a7650, roughness: .95, side: THREE.DoubleSide }), canvas2 = new THREE.MeshStandardMaterial({ color: 0x5a6a5a, roughness: .95, side: THREE.DoubleSide });
    const mark = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#2a2a24'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d9a21b'; g.lineWidth = 14; g.beginPath(); g.arc(w / 2, h / 2, 80, 0, 7); g.stroke(); g.beginPath(); g.moveTo(w / 2, 30); g.lineTo(w / 2, h - 30); g.moveTo(30, h / 2); g.lineTo(w - 30, h / 2); g.stroke(); }, false); // the League's mark: a ring, quartered
    for (let i = 0, k = 0; i < 60 && k < 5; i++) { const x = rr(-15, 15), z = rr(-40, -16); if (!free(x, z, 2.2)) continue; k++; // tents: half-cylinders of patched canvas on poles
      const t = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 3.4, 14, 1, true, 0, Math.PI), k % 2 ? canvas : canvas2); t.rotation.set(0, rr(0, 3), Math.PI / 2); t.rotation.order = 'YXZ'; t.rotation.x = Math.PI / 2; t.position.set(x, 0, z); scene.add(t);
      blockers.push({ x0: x - 1.7, x1: x + 1.7, z0: z - 1.7, z1: z + 1.7 }); }
    for (const [x, z] of [[-22, -22], [23, -30]]) { const hab = new THREE.Mesh(new THREE.SphereGeometry(5, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), pm); hab.position.set(x, 0, z); scene.add(hab); box(1.6, 2.2, .3, M.dark, x + (x < 0 ? 4.8 : -4.8), 1.1, z, scene); }
    { const rig = new THREE.Group(); rig.position.set(-9, 0, -58); scene.add(rig); // the salvage rig: a truss tower with a crane arm and a hook
      for (const [lx, lz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) { const leg = box(.35, 22, .35, M.beam, lx, 11, lz, rig); leg.rotation.z = lx * .015; }
      for (let y = 3; y < 22; y += 3.5) { box(4.2, .2, .2, M.beam, 0, y, -2, rig); box(4.2, .2, .2, M.beam, 0, y, 2, rig); box(.2, .2, 4.2, M.beam, -2, y, 0, rig); box(.2, .2, 4.2, M.beam, 2, y, 0, rig); }
      const arm = box(16, .5, .5, M.beam, 8, 22, 0, rig); box(.06, 9, .06, M.beam, 15, 17.5, 0, rig); box(1.2, .8, .8, M.hazard, 15, 12.8, 0, rig, .6);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(.3, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1, .4) })); lamp.position.set(0, 22.6, 0); rig.add(lamp); RNS.rigLamp = lamp; }
    for (const [x, z, ry] of [[30, -8, .6], [-32, -44, -.4]]) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); // League ships, grounded on their skids
      box(5, 3, 14, pm, 0, 2.4, 0, g); box(9, .5, 4, pm, 0, 2.2, -2, g); box(2.4, 1.4, 3, M.dark, 0, 4.4, 4.5, g); for (const sx of [-1.8, 1.8]) box(.3, 1, 10, M.beam, sx, .5, 0, g); }
    for (const [x, z] of [[-14.6, -18], [14.6, -34]]) { const ban = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2), new THREE.MeshBasicMaterial({ map: mark, side: THREE.DoubleSide })); ban.position.set(x, 3, z); ban.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(ban); box(.12, 4.2, .12, M.beam, x, 2.1, z - .8, scene); }
  }
  // ---- the new sites: drowned domes, a seabed rig at low tide, a graveyard of landers, a fallen Listening relay
  if (C.site === 'dome') { const gm = new THREE.MeshStandardMaterial({ color: 0x9ab0b8, roughness: .2, metalness: .3, transparent: true, opacity: .35, side: THREE.DoubleSide, depthWrite: false });
    for (const [x, z, rad] of [[-40, -70, 22], [35, -95, 30], [5, -150, 40], [-70, -130, 26]]) { const d = new THREE.Mesh(new THREE.SphereGeometry(rad, 28, 14, 0, Math.PI * 2, 0, Math.PI * .42), gm); d.position.set(x, -rad * .55, z); scene.add(d);
      const rib = new THREE.Mesh(new THREE.SphereGeometry(rad * 1.002, 14, 7, 0, Math.PI * 2, 0, Math.PI * .42), new THREE.MeshBasicMaterial({ color: 0x3a4448, wireframe: true })); rib.position.copy(d.position); scene.add(rib); }
    const water = new THREE.Mesh(new THREE.CircleGeometry(60, 40), new THREE.MeshStandardMaterial({ color: 0x24363a, roughness: .08, metalness: .6, envMap: ENV.rt.texture, transparent: true, opacity: .8 })); water.rotation.x = -Math.PI / 2; water.position.set(0, .03, -110); scene.add(water); }
  if (C.site === 'rig') { const g = new THREE.Group(); g.position.set(rr(-20, 20), 0, -95); scene.add(g); // the rig, standing in wet sand with the sea gone out
    for (const [lx, lz] of [[-9, -9], [9, -9], [-9, 9], [9, 9]]) { box(1.6, 34, 1.6, pm, lx, 17, lz, g); box(2.6, 6, 2.6, mat(null, 0x3a4a3a, .9, .1), lx, 3, lz, g); }
    box(22, 3, 22, pm, 0, 34, 0, g); box(8, 10, 8, pm, -4, 40, -3, g); box(.6, 18, .6, M.beam, 6, 45, 4, g);
    for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.CircleGeometry(rr(1.5, 4), 20), new THREE.MeshStandardMaterial({ color: 0x2a3a3c, roughness: .05, metalness: .7, envMap: ENV.rt.texture })); p.rotation.x = -Math.PI / 2; p.position.set(rr(-30, 30), .03, rr(-80, -45)); scene.add(p); } }
  if (C.site === 'landers') for (let i = 0; i < 7; i++) { const g = new THREE.Group(); g.position.set(rr(-60, 60), 0, rr(-150, -55)); g.rotation.set(rr(-.3, .3), rr(0, 6), rr(-.5, .5)); scene.add(g);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(rr(3, 5), rr(4, 6.5), rr(7, 12), 10), pm); body.position.y = 3; g.add(body); const cone = new THREE.Mesh(new THREE.ConeGeometry(4, 4, 10), pm); cone.position.y = 9; g.add(cone);
    for (let k = 0; k < 3; k++) { const leg = box(.5, 5, .5, M.beam, Math.cos(k * 2.1) * 4.6, 0, Math.sin(k * 2.1) * 4.6, g); leg.rotation.z = Math.cos(k * 2.1) * .4; } }
  if (C.site === 'relay') { const g = new THREE.Group(); g.position.set(rr(-25, 25), 0, -100); g.rotation.set(-1.1, rr(-.6, .6), .2); scene.add(g); // a Listening dish, fallen from orbit and half buried
    const dish = new THREE.Mesh(new THREE.SphereGeometry(28, 32, 10, 0, Math.PI * 2, 0, Math.PI * .28), new THREE.MeshStandardMaterial({ color: 0xc8ccd0, roughness: .35, metalness: .8, side: THREE.DoubleSide, envMap: ENV.rt.texture })); g.add(dish);
    const boom = box(1.2, 30, 1.2, M.beam, 0, 18, 0, g); boom.rotation.x = .05; const head = box(4, 4, 4, pm, 0, 33, 0, g);
    for (let i = 0; i < 6; i++) { const c = box(.18, .18, rr(14, 30), M.dark, rr(-12, 12), .1, rr(-60, -20), scene); c.rotation.y = rr(-.6, .6); } }
  // ---- secrets: one hidden Landing-era cache per site; walk close (or bring the scanner) and it glints
  { let sx = 0, sz = 0; for (let i = 0; i < 40; i++) { sx = rr(-15, 15); sz = rr(-40, -16); if (free(sx, sz, 1.2) && !inPool(sx, sz)) break; }
    const hatch = box(1.2, .12, 1.2, mat(TEX.hull, 0x6a6458, .7, .5), sx, .06, sz, scene), glint = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFF_TEX, color: new THREE.Color(2, 1.8, 1.2), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
    glint.position.set(sx, .5, sz); glint.scale.setScalar(.9); scene.add(glint); RNS.secret = { x: sx, z: sz, glint, open: false };
    USES.push({ id: 'secret', x: sx, z: sz, r: 1.5, label: () => `${KEY.use}: prise up the hatch`, can: () => !RNS.secret.open && (SAVE.scanner || Math.hypot(player.x - sx, player.z - sz) < 4 || hasCrew('NOOR') && crewLvl('NOOR') >= 2), use: () => { RNS.secret.open = true; hatch.rotation.x = -1.2; hatch.position.y = .5; SFX.clang();
      learn('landing'); learn('deferral');
      const li = LOGS.findIndex((l, i) => !(SAVE.logs || []).includes(i)); const k = li < 0 ? (C.n % LOGS.length) : li; SAVE.logs = [...new Set([...(SAVE.logs || []), k])]; saveGame();
      const val = Math.round(60 * pay); HBS.hours += val; HBS.got.push({ name: 'Landing-era cache' });
      say('A cache under the grit, sealed since the Landing. Somebody hid this from the sea, or from someone.', L('LOG · ' + LOGS[k].who, LOGS[k].text));
      if (SAVE.companion === 'MIRIAM') after(() => say(L('MIRIAM~', LOGS[k].miriam || 'Keep that. Everything from the Landing is worth keeping.')), 4000);
      hint(`Log ${(SAVE.logs || []).length} of ${LOGS.length} · read them on the tug`, 4); } }); }
  // ---- traversal: a trench you grapple across to a cache, a line from a tower to the bunker
  { const tz0 = -42, tz1 = -12, tx = 13.2; // the trench
    const tr = new THREE.Mesh(new THREE.PlaneGeometry(1.6, tz1 - tz0), new THREE.MeshBasicMaterial({ color: 0x050403 })); tr.rotation.x = -Math.PI / 2; tr.position.set(tx, .02, (tz0 + tz1) / 2); scene.add(tr);
    for (const sx of [-.85, .85]) box(.25, .3, tz1 - tz0, M.dark, tx + sx, .15, (tz0 + tz1) / 2, scene);
    blockers.push({ x0: tx - .9, x1: tx + .9, z0: tz0, z1: tz1 }); RNS.trench = { tx, z0: tz0, z1: tz1 };
    const gz = rr(-36, -18); item('cache0', 'Voyage tool chest', Math.round(120 * pay * mk('locker')), 16.2, gz, 'cable'); item('cache1', 'Spool of voyage cable', Math.round(55 * pay * mk('cable')), 16.4, gz - 2.4, 'cable');
    const post = box(.2, 1.8, .2, M.hazard, 15, .9, gz - 1, scene, .5); post.userData.grapple = 1;
    for (const [fx, tx2, id, lbl] of [[11.6, 15, 'grapple-over', 'grapple across the trench'], [14.7, 11.4, 'grapple-back', 'grapple back across']]) USES.push({ id, x: fx, z: gz - 1, r: 1.6, label: () => `${KEY.use}: ${lbl}`, can: () => !TRAV.on, use: () => {
      if (!SAVE.grapple) { hint('A trench with a cache beyond it · needs the grapple (tug bench)', 4); if (!RNS.beats.trench) { RNS.beats.trench = 1; say('The ground just stops. Somebody\'s cache on the far side, and three metres of nothing in between.'); } return; }
      tone(900, .15, 'square', .04, -600); trav([[player.x, 0, player.z], [(fx + tx2) / 2, 1.8, gz - 1], [tx2, 0, gz - 1]], .9); } }); }
  { const bx = -15.5, bz = -13, ex = -3.6, ez = -41.5; // the tower and the line
    for (const [lx, lz] of [[-.6, -.6], [.6, -.6], [-.6, .6], [.6, .6]]) box(.18, 7, .18, M.beam, bx + lx, 3.5, bz + lz, scene); box(1.8, .15, 1.8, M.beam, bx, 7, bz, scene); blockers.push({ x0: bx - .8, x1: bx + .8, z0: bz - .8, z1: bz + .8 });
    const L = Math.hypot(ex - bx, ez - bz, 7 - 2.4), cab = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, L, 4), M.dark); cab.position.set((bx + ex) / 2, (7.4 + 2.6) / 2, (bz + ez) / 2); cab.lookAt(ex, 2.6, ez); cab.rotateX(Math.PI / 2); scene.add(cab);
    box(.3, 2.6, .3, M.beam, ex, 1.3, ez, scene);
    USES.push({ id: 'zip', x: bx + 1.2, z: bz, r: 1.6, label: () => `${KEY.use}: climb the tower and ride the line to the bunker`, can: () => !TRAV.on, use: () => { SFX.clang(); trav([[player.x, 0, player.z], [bx, 0, bz], [bx, 7.2, bz], [ex, 1.4, ez], [ex + .8, 0, ez + .8]], 3.2, [.12, .3, .9, 1]);
      if (!RNS.beats.zip) { RNS.beats.zip = 1; say('Old survey line, still taut. I clip on and let Harbor do the rest.'); } } }); }
  // ---- more ways across: a wreck hull to climb, a walkway that won't last, a crane hook, a welded shutter
  { const wz = -29, wx0 = -17.6, wx1 = -7.2; const hullW = box(wx1 - wx0, 2.6, .5, pm, (wx0 + wx1) / 2, 1.3, wz, scene); RNS.hullWall = 1; hullW.rotation.z = .03; blockers.push({ x0: wx0, x1: wx1, z0: wz - .35, z1: wz + .35 });
    for (let i = 0; i < 4; i++) box(.15, .15, .7, M.beam, wx0 + 1.5 + i * 2.6, 2.1 - i * .2, wz + .3, scene); // handholds
    for (const [fz, tz, id] of [[wz + 1.5, wz - 1.6, 'climb-over'], [wz - 1.5, wz + 1.6, 'climb-back']]) USES.push({ id, x: -12, z: fz, r: 1.5, label: () => `${KEY.use}: climb over the hull plate`, can: () => !TRAV.on, use: () => { SFX.clang(); trav([[player.x, 0, player.z], [-12, 0, fz], [-12, 2.8, wz], [-12, 0, tz]], 1.3, [0, .2, .65, 1]); } }); }
  { const T_ = RNS.trench, wz = -16.5, walk = box(2.4, .12, .9, mat(null, 0x6a4a30, .9, .3), T_.tx, .2, wz, scene); RNS.walkway = { m: walk, uses: 0 };
    for (const [fx, tx2, id] of [[11.6, 15, 'walk-over'], [14.7, 11.4, 'walk-back']]) USES.push({ id, x: fx, z: wz, r: 1.4, label: () => `${KEY.use}: cross the rusted walkway`, can: () => !TRAV.on && RNS.walkway.uses < 2, use: () => {
      RNS.walkway.uses++; SFX.clang(); trav([[player.x, 0, player.z], [fx, 0, wz], [(fx + tx2) / 2, .15, wz], [tx2, 0, wz]], 1.8);
      if (RNS.walkway.uses === 1) say('It creaks. It holds. It will not do that twice.'); else after(() => { RNS.walkway.fall = 1; SFX.big(); say('Behind me the walkway lets go and drops into the dark. That was the last one.'); }, 1900); } }); }
  { const cx = 7.5, cz = -9.6; box(.5, 9, .5, M.hazard, cx, 4.5, cz, scene, .5); const arm = box(.3, .3, 30, M.beam, cx, 9, cz - 15, scene); blockers.push({ x0: cx - .4, x1: cx + .4, z0: cz - .4, z1: cz + .4 });
    const hook = box(.4, .6, .4, M.dark, cx, 6.5, cz - 1, scene); box(.03, 2.4, .03, M.dark, cx, 7.8, cz - 1, scene); RNS.hook = hook;
    USES.push({ id: 'crane', x: cx - 1, z: cz - 1, r: 1.5, label: () => `${KEY.use}: ride the crane hook down the site`, can: () => !TRAV.on, use: () => { SFX.rumble(1); trav([[player.x, 0, player.z], [cx, 0, cz - 1], [cx, 5.4, cz - 1], [cx, 5.4, cz - 27], [cx - .8, 0, cz - 28.6]], 4.4, [0, .1, .3, .9, 1]);
      if (!RNS.beats.crane) { RNS.beats.crane = 1; say('The crane still runs. Of course it does. Machines down here outlive everybody.'); } } }); }
  { const px = -12.5, pz = -37; box(.15, 1.9, 7, M.beam, px, .95, pz - 3.5, scene); blockers.push({ x0: px - .15, x1: px + .15, z0: -44, z1: pz });
    box(2.8, 1.9, .15, M.beam, -16.6, .95, pz, scene); box(1.1, 1.9, .15, M.beam, -13.05, .95, pz, scene); blockers.push({ x0: -18, x1: -15.2, z0: pz - .15, z1: pz + .15 }, { x0: -13.6, x1: -12.5, z0: pz - .15, z1: pz + .15 });
    const sh = box(1.6, 1.9, .12, mat(null, 0x4a4e52, .5, .8), -14.4, .95, pz, scene), weld = box(1.62, .1, .14, M.stripRed, -14.4, 1, pz, scene), shB = { x0: -15.2, x1: -13.6, z0: pz - .15, z1: pz + .15 }; blockers.push(shB);
    RNS.pocket = { x0: -18, x1: -12.5, z0: -44, z1: pz }; RNS.shutter = { open: false, p: 0, sh, weld, shB };
    item('pocket0', 'Voyage locker, welded inside a yard', Math.round(140 * pay * mk('locker')), -15.4, -41, 'cable');
    USES.push({ id: 'shutter', x: -14.4, z: pz + 1, r: 1.5, label: () => SAVE.cutter ? `Hold ${KEY.use}: cut the welded shutter` : 'A welded shutter · needs the plasma cutter', can: () => !RNS.shutter.open, use: () => { if (!SAVE.cutter) hint('Welded shut · the plasma cutter (tug bench) opens it', 3); } }); }
  // ---- the Concession line: on some sites the Landing's exclusion starts at the yard's west edge
  if (!OW && !C.daily && (C.site === 'dome' || C.site === 'relay' || r() < .25)) { const lx = -18; RNS.line = { x: lx, over: false, t: 0 }; WALK.push({ x0: -19.5, x1: -16.5, z0: -44, z1: -8, h: 40 });
    const lm = new THREE.Mesh(new THREE.PlaneGeometry(.35, 36), new THREE.MeshBasicMaterial({ color: 0xff3a1a, transparent: true, opacity: .8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); lm.rotation.x = -Math.PI / 2; lm.position.set(lx, .03, -26); scene.add(lm);
    const warn = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#d9a21b'; g.fillRect(0, 0, w, h); g.fillStyle = '#16140f'; g.font = 'bold 26px monospace'; g.fillText('CONCESSION LINE', 14, 46); g.font = 'bold 20px monospace'; g.fillText('LETHAL FORCE BEYOND', 14, 84); g.fillText('BY ORDER · LINDQVIST', 14, 112); }, false);
    for (let z = -12; z > -42; z -= 7) { box(.12, 1.8, .12, M.beam, lx, .9, z, scene); const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .6), new THREE.MeshBasicMaterial({ map: warn, side: THREE.DoubleSide })); sg.position.set(lx, 1.5, z - .7); sg.rotation.y = Math.PI / 2; scene.add(sg); }
    RNS.line.dot = new THREE.Mesh(new THREE.RingGeometry(.12, .2, 16), new THREE.MeshBasicMaterial({ color: 0xff2010, depthTest: false })); RNS.line.dot.visible = false; RNS.line.dot.renderOrder = 30; scene.add(RNS.line.dot);
    for (const [n, v, x, z] of [['Landing-era chamber seal', 180, -30, -20], ['Colony dome strut, alloy', 120, -34, -32], ['Archive crate, waterlogged', 210, -26, -38]]) item('beyond' + x, n, Math.round(v * pay), x, z, 'pod');
    hint('A painted line at the west edge: the Landing\'s exclusion starts there', 5); }
  RNS.podAt = r() < .45 ? rr(55, 110) : null;
  // the bunker at the back: the objective lives inside
  const sign = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#20262c'; g.fillRect(0, 0, w, h); g.fillStyle = '#d9a21b'; g.font = 'bold 28px monospace'; g.fillText(C.daily ? 'DAILY' : `SITE ${String(C.n + 1).padStart(3, '0')}`, 30, 42); }, false);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(3, .75), new THREE.MeshBasicMaterial({ map: sign })); sg.position.set(0, 3.5, -43.7); scene.add(sg);
  // acid
  for (let i = 0, k = 0; i < 40 && k < 2 + Math.floor(C.tier / 2); i++) { const x = rr(-14, 14), z = rr(-38, -14), rad = rr(1.2, 2.2); if (Math.abs(x) < 2 && z > -20) continue; if (!free(x, z, rad)) continue; acidPool(x, z, rad); k++; }
  // wreckage laid across some of the acid: walk the plank and the acid can't reach you
  for (const q of POOLS.slice()) { if (r() < .55) continue; const a = r() * Math.PI, L = q.r * 2 + .8;
    const pl = box(L, .14, .7, pm, q.x, .1, q.z, scene); pl.rotation.y = a; PLANKS.push({ x: q.x, z: q.z, a, L }); }
  // salvage
  const kinds = [['Voyage alloy plate', 35, 'plate'], ['Spool of voyage cable', 55, 'cable'], ['Condenser coil', 70, 'cable'], ['Preservation chamber, empty', 140, 'pod']];
  for (let i = 0, k = 0; i < 80 && k < 5 + Math.floor(C.tier / 2); i++) {
    const x = rr(-15, 15), z = rr(-40, -12); if (!free(x, z, 1.2) || inPool(x, z)) continue; const kd = kinds[(r() * (k === 0 ? 3 : kinds.length)) | 0];
    item('r' + k, kd[0], Math.round(kd[1] * pay * mk(kd[2])), x, z, kd[2]); k++;
  }
  // sealed lockers: a cutter opens them
  for (let i = 0, k = 0; i < 40 && k < 1 + (C.tier >= 3 ? 1 : 0); i++) {
    const x = rr(-15, 15), z = rr(-40, -14); if (!free(x, z, 1) || inPool(x, z)) continue; const kk = k++;
    box(1.1, 1.3, .8, mat(null, 0x3a3f45, .5, .8), x, .65, z, scene); const seal = box(1.12, .12, .82, M.stripRed, x, .9, z, scene);
    blockers.push({ x0: x - .55, x1: x + .55, z0: z - .4, z1: z + .4 }); const val = Math.round(110 * pay * mk('locker')); let open = false, beam = null;
    if (SAVE.scanner) { beam = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 14, 6), new THREE.MeshBasicMaterial({ color: 0xff6a4a, transparent: true, opacity: .35, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); beam.position.set(x, 7, z); scene.add(beam); }
    USES.push({ id: 'lock' + kk, x, z, r: 1.6, can: () => !open, use: () => {
      if (!SAVE.cutter) { hint('Sealed voyage locker · needs a plasma cutter (tug bench)', 3.5); if (!RNS.beats.locked) { RNS.beats.locked = 1; say('Sealed. Whatever\'s in there was worth welding shut three hundred years ago.'); } return; }
      if (HBS.load + 25 > haulCap()) { hint(`Too heavy to carry the locker's contents · ${HBS.load} / ${haulCap()} kg`, 3.5); return; }
      open = true; seal.material = M.screen; SFX.zap(); spark(x, 1, z, 0x9fe8ff, 14, 3); HBS.hours += val; { const v = { name: 'Sealed voyage locker', hours: val, w: 25 }; HBS.carried.push(v); HBS.load += 25; } HBS.got.push({ name: 'Sealed voyage locker' }); hint(`+${val} h · Sealed voyage locker`, 3.5); if (beam) beam.visible = false; } });
  }
  RNS.core = item('r-core', 'Site data core', Math.round(200 * pay * mk('core')), 208, -62, 'core');
  item('r-core2', 'Buried survey cache', Math.round(90 * pay), rr(-3, 3), -50, 'cable');
  if (r() < .6) item('r-filt', 'Spare filter', 0, rr(-14, 14), rr(-30, -14), 'filter');
  if (C.arc) item('arc', ARCS[C.arc].item, 0, 9, -30, 'cable');
  // opposition
  const T = {
    rival: { a: 'rival', g: 'rivalGun', boss: 'boss', who: 'CREW BOSS!', bossLine: ['This coast\'s spoken for, convict.', 'Somebody bought this site from Sealer before you did.'] },
    machines: { a: 'loader', g: 'sentry', boss: 'colony', who: '', bossLine: [] },
    outwork: { a: 'outworker', g: 'outworkerGun', boss: 'foreman', who: 'FOREMAN!', bossLine: ['That core is League salvage, convict. Karaca\'s word on it.', 'You took the Ox from us once, Commander. You don\'t get to take this.'] },
    poachers: { a: 'poacher', g: 'poacherGun', boss: 'chief', who: 'POACHER CHIEF!', bossLine: ['Concession convict. Lindqvist\'s dog, on a chain.', 'We take what the Council forgot. Tonight that\'s you.'] },
  }[C.opp];
  Object.assign(ENEMY_TYPES, {
    loader: ENEMY_TYPES.loader || { hp: 95, speed: 1.9, reach: 2.1, windup: .95, dmg: 14, poise: 1, suit: 0xc9a227, trim: 0x1c1a14, visor: 0xff2a10, weapon: 'maul', scale: 1.35 },
    sentry: ENEMY_TYPES.sentry || { hp: 40, speed: 2.2, reach: 1.5, windup: .5, dmg: 8, poise: 0, suit: 0x8a8f94, trim: 0x2a2c2e, visor: 0xff2a10, weapon: 'gun', scale: 1.05, ranged: true },
    colony: { hp: 150, speed: 2.1, reach: 2.2, windup: .8, dmg: 18, poise: 1, suit: 0xd8dcd8, trim: 0x2a4a4a, visor: 0x40fff0, weapon: 'maul', scale: 1.45, charger: true },
    poacher: { hp: 34, speed: 4.2, reach: 1.6, windup: .4, dmg: 11, poise: 0, suit: 0x3a2a4a, trim: 0x18121e, visor: 0xff50ff, weapon: 'bar', scale: .97 },
    poacherGun: { hp: 30, speed: 3.4, reach: 1.5, windup: .45, dmg: 9, poise: 0, suit: 0x3a2a4a, trim: 0x18121e, visor: 0xff50ff, weapon: 'gun', scale: .97, ranged: true },
    chief: { hp: 165, speed: 3.4, reach: 2.1, windup: .65, dmg: 18, poise: 1, suit: 0x2a1a3a, trim: 0x100a16, visor: 0xff40c0, weapon: 'maul', scale: 1.22, charger: true },
  });
  ENEMY_TYPES.boss = { ...ENEMY_TYPES.boss, charger: true };
  const spawnScaled = (type, x, z) => { const e = spawnEnemy(type, x, z); e.T = { ...e.T, hp: Math.round(e.T.hp * scale), dmg: Math.round(e.T.dmg * (1 + .08 * (C.tier - 1))) }; e.hp = e.T.hp; return e; };
  const edge = () => { for (let i = 0; i < 30; i++) { const x = rr(-15, 15), z = rr(-42, -30); if (free(x, z, .6) && !inPool(x, z)) return [x, z]; } return [rr(-4, 4), -36]; };
  RNS.spawn = i => { const [x, z] = edge(); const e = spawnScaled(i % 2 ? T.g : T.a, x, z); e.wake = .5 + i * .3; if (G.enc) { G.enc.done = false; } };
  // ---- the bunker goes down: a breaker to throw, a lift, and a dark lower level where the core is kept
  { const lift = box(2.2, .15, 2.2, M.hazard, 0, .08, -58.4, scene, .6); for (const [x, z] of [[-1.1, -59.5], [1.1, -59.5]]) box(.12, 3.6, .12, M.beam, x, 1.8, z, scene); box(2.4, .2, .2, M.beam, 0, 3.6, -59.5, scene);
    const brk = box(.5, .7, .2, M.dark, 4.6, 1.3, -50, scene), led = box(.12, .12, .05, M.stripRed, 4.48, 1.55, -50, scene); RNS.lift = { powered: false, p: 0 };
    USES.push({ id: 'breaker', x: 4.1, z: -50, r: 1.4, label: () => `Hold ${KEY.use}: throw the breaker for the lift`, can: () => !RNS.lift.powered, use: () => {} });
    USES.push({ id: 'lift-down', x: 0, z: -58.2, r: 1.5, label: () => RNS.lift.powered ? `${KEY.use}: take the lift down` : 'The lift: no power', can: () => !TRAV.on, use: () => {
      if (!RNS.lift.powered) { hint('No power · the breaker is on the right-hand wall', 3); return; } liftTo(208, -46.5, 'Down. The cage rattles like it has opinions. Then the dark.'); } });
    USES.push({ id: 'lift-up', x: 208, z: -45.5, r: 1.5, label: () => `${KEY.use}: take the lift up`, can: () => !TRAV.on, use: () => liftTo(0, -56.8, 'Up, toward the light, such as it is.') });
    box(2.2, .15, 2.2, M.hazard, 208, .08, -45.2, scene, .6);
    RNS.ledM = led; }
  E({ id: 'lower', trigger: () => player.x > 150 && !RNS.core.taken, cp: { x: 208, z: -47 },
    spawn() { for (let i = 0; i < 2 + Math.floor(C.tier / 2); i++) { const e = spawnScaled(i % 2 ? T.g : T.a, 203 + i * 3, -58 - (i % 2) * 3); e.wake = .4 + i * .3; } },
    start() { G.musicForce = 'fight'; objective('The lower level · the core'); say('Something down here heard the lift.'); },
    clear() { G.musicForce = null; say(countLine(this.c0, G.count)); objective('The core · then the lift up'); } });
  E({ id: 'site', trigger: () => player.z < -14, cp: { x: 0, z: -9 },
    spawn() { const n = Math.max(1, 2 + C.tier + (C.rivalExtra || 0) - (C.truce ? 2 : 0)); for (let i = 0; i < n; i++) { const [x, z] = edge(); spawnScaled(i % 3 === 2 ? T.g : T.a, x, z); } },
    start() { G.musicForce = 'fight'; objective(`${C.short} · clear the ${C.opp === 'machines' ? 'machines' : 'crew'}`);
      if (C.opp === 'machines') say('The site\'s own machines, still guarding it from nobody.'); },
    clear() { G.musicForce = null; say(countLine(this.c0, G.count)); objective('The bunker · the lift down to the core'); } });
  E({ id: 'boss', trigger: () => RNS.core.taken, cp: { x: 0, z: -40 },
    spawn() { const [x, z] = [rr(-6, 6), -24]; RNS.boss = spawnScaled(T.boss, x, z); for (let i = 0; i < 1 + Math.floor(C.tier / 2); i++) { const [x2, z2] = edge(); spawnScaled(i % 2 ? T.g : T.a, x2, z2 + 10); } },
    start() { G.musicForce = 'fight'; objective('Get the core back to the pad');
      const BB = BOSSES[C.opp]; RNS.bossDef = BB; if (RNS.boss && BB) RNS.boss.h.face.name = BB.name; hint(BB ? BB.title : '', 5);
      if (BB) say(...BB.plan.map(l => BB.who ? L(BB.who, l) : l)); else if (T.who) say(L(T.who, T.bossLine[(r() * T.bossLine.length) | 0])); else say('Something big wakes up between me and the pad. Of course it does.');
      hint(`Red lane: a charge is coming · ${KEY.dg} out of it`, 4); },
    clear() { G.musicForce = null; say(countLine(this.c0, G.count)); objective('Back to the pad'); HBS.extract = true; } });
}
// a charge any big enemy can use: a red lane on the ground, then a run down it; a miss into cover staggers it
function chargeAI(B, dt) {
  if (!B || !B.alive) { if (B && B.chg) { scene.remove(B.chg.lane); B.chg = null; } return; }
  const p = player, d = Math.hypot(p.x - B.x, p.z - B.z); B.chT = (B.chT === undefined ? 4 : B.chT) - dt;
  if (!B.chg && B.chT <= 0 && d > 3.2 && d < 13 && B.state === 'idle' && B.y === 0) {
    const a = Math.atan2(p.x - B.x, p.z - B.z), len = Math.min(d + 2, 14);
    const lane = new THREE.Mesh(new THREE.BoxGeometry(1.1, .03, len), new THREE.MeshBasicMaterial({ color: 0xff3a14, transparent: true, opacity: .5, depthWrite: false }));
    lane.position.set(B.x + Math.sin(a) * len / 2, .04, B.z + Math.cos(a) * len / 2); lane.rotation.y = a; scene.add(lane);
    B.chg = { t: 0, a, lane, hit: false }; B.wake = 2; B.charging = false; B.chargeWall = false; SFX.warn(true);
  }
  const c = B.chg; if (!c) return;
  c.t += dt; B.yaw = c.a; B.h.visorMat.emissiveIntensity = 4;
  const W = SAVE.scanner ? 1.2 : .85;
  if (c.t < W) c.lane.material.opacity = .35 + .4 * Math.abs(Math.sin(c.t * 14));
  else if (c.t < W + .5 && !B.chargeWall) { B.charging = true; B.vx = Math.sin(c.a) * 13; B.vz = Math.cos(c.a) * 13; c.lane.material.opacity = .15;
    if (!c.hit && d < 1.35) { c.hit = true; if (hurtPlayer(B.T.dmg, Math.sin(c.a) * 2, Math.cos(c.a) * 2) && !SAVE.boots) { playerKnockdown(Math.sin(c.a) * 7, Math.cos(c.a) * 7); } } }
  else { scene.remove(c.lane); B.chg = null; B.wake = 0; B.charging = false; B.vx *= .2; B.vz *= .2; B.chT = rnd(3.5, 6);
    if (B.chargeWall) { B.chargeWall = false; B.state = 'stagger'; B.st = -.9; SFX.clang(); shake(.4); spark(B.x, 1.2, B.z, 0xffffff, 12, 4); debris(B.x, 1.3, B.z, 14, 0x55595e, 5); puff(B.x, 1, B.z, DUST, 8, 1.2, 1.3, .5); smoke(B.x, 1.4, B.z, 4, .5, 1.4, 4); } }
}
if (RN) MH.intro = () => {
  const C = RNS.c;
  if (OW) { objective('The Outworks · salvage, the core in the bunker, back to the pad');
    say(L('SEALER~', 'The Outworks. Karaca\'s people, League colours, no vote and no concession. They think this coast is theirs because nobody else wanted it.'),
      L('NOOR~', 'They boarded the Ox, Commander. Some of them will remember your face. Under the helmet.'),
      'Outworkers. Rigger suits, cut-down bars, and every reason to hate the person Lindqvist sent.'); hint('Knock them into the acid · hold STRIKE for a heavy blow'.replace('STRIKE', KEY.atk), 7); return; }
  objective(`${C.short} · ${C.name.split(' · ').slice(-3, -1).join(' · ')} · grade ${C.tier}`);
  say(L('SEALER~', `${C.daily ? 'Today\'s contract' : 'Contract ' + (C.n + 1)}. The concession calls it routine. Captain Sealer calls it grade ${C.tier}, which is the polite word for dangerous.`),
    C.weather === 'storm' ? L('NOOR~', 'Storm front on top of you. Filters go faster in it. Don\'t dawdle.') : C.weather === 'clear' ? L('NOOR~', 'Clear for once. You can see them coming. They can see you.') : L('NOOR~', 'Acid rain. Normal Tuesday.'),
    'Salvage out here, the core in the bunker at the back, then the pad. Same as always. Never the same.');
  hint('Knock enemies into the yellow acid · hold STRIKE for a heavy blow'.replace('STRIKE', KEY.atk), 7);
};
if (RN) MH.update = dt => {
  const p = player, S = HBS;
  hbFilter(dt); stormTick(dt); travTick(dt); holdTick(dt); lineTick(dt); podTick(dt);
  if (RNS.c.night) { hemi.intensity = .28; keyLight.intensity = .12; scene.fog.color.setRGB(.02, .025, .03); scene.background && scene.background.setRGB(.01, .012, .016);
    if (!RNS.lamp) { if (ATMO.sky) ATMO.sky.visible = false; if (HBS.stormMat) HBS.stormMat.opacity = (HBS.stormMat.opacity || 1) * .3; RNS.lamp = new THREE.PointLight(0xffe0b0, 26, 16, 1.4); scene.add(RNS.lamp); for (const q of POOLS) { q.m.material.color.setRGB(.3, 1.6, .4); q.m.material.opacity = .75; } }
    RNS.lamp.position.set(p.x + Math.sin(p.yaw) * 1.2, 2.2, p.z + Math.cos(p.yaw) * 1.2); }
  rivalTick(dt);
  if (RNS.boss && RNS.boss.alive && RNS.bossDef && !RNS.bossHalf && RNS.boss.hp < RNS.boss.T.hp * .5) { RNS.bossHalf = true; const BB = RNS.bossDef; say(BB.who ? L(BB.who, BB.half) : BB.half); for (let i = 0; i < 2; i++) RNS.spawn && RNS.spawn(i); }
  if (RNS.secret && !RNS.secret.open) { const d = Math.hypot(p.x - RNS.secret.x, p.z - RNS.secret.z); RNS.secret.glint.material.opacity = SAVE.scanner || d < 6 || (hasCrew('NOOR') && crewLvl('NOOR') >= 2) || (hasCrew('MIRIAM') && crewLvl('MIRIAM') >= 2) ? .5 + .4 * Math.sin(G.t * 5) : 0; } else if (RNS.secret) RNS.secret.glint.material.opacity = 0;
  if (S.extract && !S.done && p.state !== 'use' && !RNS.pushAsked && !C_daily() && WXF.state !== 'here' && WXF.state !== 'gone' && p.z > -6 && Math.hypot(p.x, p.z + 1) < 3.6 && (!G.enc || G.enc.done)) { RNS.pushAsked = true; G.input = false;
    choose(`The core's aboard. Filter ${Math.round(S.filter * 100)}%. Lift now, or one more room?`, [{ text: 'Lift now. Bank what you\'ve got.', fn: () => {} }, { text: 'One more room: the deep store. Better salvage, faster filter drain, and they\'ll come back.', fn: oneMoreRoom }]); return; }
  for (const e of enemies) if (e.T.charger) chargeAI(e, dt);
  const atRing2 = (SAVE.tug || {}).skiff && Math.hypot(p.x, p.z + 38) < 3;
  if (S.extract && !S.done && p.state !== 'use' && ((p.z > -6 && Math.hypot(p.x, p.z + 1) < 3.6) || atRing2) && (!G.enc || G.enc.done)) {
    S.done = true; G.input = false; SFX.rumble(2.5); if (atRing2) HBS.skiff.position.set(-1.8, 0, -38);
    const C = RNS.c, time = Math.round(G.t - (HBS.landT || 0)); // game time from touchdown, fair on slow phones
    if (!C.daily && !C.label) SAVE.runs = (SAVE.runs || 0) + 1; const { tug, con, mine } = hbPayout(C.daily ? 'daily' : 'run');
    if (SAVE.pick && SAVE.pick.n === C.n) { boardClosed(C.n); weekMark('board'); } if (crewOn().length > 1) weekMark('crew2'); bookPay(tug, mine);
    if (SAVE.sellTo === 'outworks') { SAVE.owSales = (SAVE.owSales || 0) + 1; standAdd('outworks', 1, 'sold to their buyer'); if (SAVE.owSales % 2 === 0) standAdd('council', -1, 'Lindqvist noticed'); } if (OW) standAdd('outworks', -1, 'robbed a League camp');
    SAVE.lastDrop = { id: (SAVE.lastDrop?.id || 0) + 1, site: C.site, hours: S.hours, comp: SAVE.companion, pushed: !!RNS.pushed, lost: WXF.state === 'gone', boss: RNS.bossDef && RNS.bossDef.name, log: RNS.secret && RNS.secret.open, count: G.count };
    const next = makeContract(SAVE.runs || 0);
    // records and history, on this device
    let rec = '';
    if (C.daily) { SAVE.daily = SAVE.daily || {}; const d = SAVE.daily[C.daily] = SAVE.daily[C.daily] || {};
      const bt = !d.time || time < d.time, bh = !d.haul || S.hours > d.haul; if (bt) d.time = time; if (bh) d.haul = S.hours;
      rec = ` · Today's best: ${Math.floor(d.time / 60)}m ${d.time % 60}s, ${d.haul} h${bt || bh ? ' (new record)' : ''}`; }
    SAVE.bestHaul = Math.max(SAVE.bestHaul || 0, S.hours);
    SAVE.history = [{ name: C.name, hours: S.hours, mine, time }, ...(SAVE.history || [])].slice(0, 8); saveGame();
    say(`${C.label || (C.daily ? 'Today\'s contract' : 'Contract ' + (C.n + 1))} closed in ${Math.floor(time / 60)}m ${time % 60}s. ${S.hours} hours hauled, ${mine} of them mine.`, L('SEALER~', `Captain Sealer has another one for you. ${next.name.split(' · ').slice(1).join(', ')}.`),
      { fn: () => after(() => endMission(`${C.label || (C.daily ? 'Daily contract' : 'Contract ' + (C.n + 1))} closed.`, `${C.name.split(' · ').slice(2).join(' · ')} · Time: ${Math.floor(time / 60)}m ${time % 60}s · Hauled: ${S.hours} h · Yours: ${mine} h (tug ${tug}, concession ${con})${rec} · Your hours: ${SAVE.hours} h · Best haul ever: ${SAVE.bestHaul} h`), 800) });
  }
  if (S.extract) S.padRing.material.opacity = .45 + .4 * Math.sin(G.t * 4);
};
if (TG) { // the contract board, next to the drop terminals
  box(.5, 1, .6, M.dark, 5, .5, -18.9, level); blockers.push({ x0: 4.7, x1: 5.5, z0: -19.2, z1: -18.6 }); box(.06, .4, .4, M.stripAmber, 4.73, 1.1, -18.9, level); /* seven terminals down this wall, a metre and a half apart: two on one spot meant only the first could be used */
  box(.5, 1, .6, M.dark, 5, .5, -20.3, level); blockers.push({ x0: 4.7, x1: 5.5, z0: -20.6, z1: -20 }); box(.06, .4, .4, M.screen, 4.73, 1.1, -20.3, level);
  USES.push({ id: 'drop-daily', x: 4.3, z: -20.3, r: 1, label: () => { const c = makeDaily(), d = (SAVE.daily || {})[c.daily]; return `${KEY.use}: ${c.name}${d ? ` · best ${Math.floor(d.time / 60)}m ${d.time % 60}s, ${d.haul} h` : ''}`; }, can: () => true,
    use: () => { G.input = false; say(L('SEALER', 'Today\'s contract. Everyone on the concession gets the same one. Captain Sealer would like you to beat them.')); SFX.rumble(1.5); after(() => { location.hash = 'daily'; }, 1800); } });
  const hist = canvasTex(512, 384, (g, w, h) => { g.fillStyle = '#10161a'; g.fillRect(0, 0, w, h); g.fillStyle = '#3fd28a'; g.font = 'bold 24px monospace'; g.fillText('CONTRACTS CLOSED', 20, 36);
    g.font = '16px monospace'; const H = SAVE.history || []; if (!H.length) { g.fillStyle = '#7a8a80'; g.fillText('none yet', 20, 76); }
    H.forEach((c, i) => { g.fillStyle = i ? '#9fb8a8' : '#e8f0e8'; g.fillText(`${c.name.split(' · ').slice(0, 2).join(' · ').slice(0, 34)}`, 20, 72 + i * 38); g.fillStyle = '#d9a21b'; g.fillText(`${c.hours} h  ·  ${Math.floor(c.time / 60)}m${String(c.time % 60).padStart(2, '0')}s`, 20, 90 + i * 38); }); }, false);
  const hbd = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), new THREE.MeshBasicMaterial({ map: hist })); hbd.position.set(-5.2, 2.2, -15.5); hbd.rotation.y = Math.PI / 2; level.add(hbd);
  USES.push({ id: 'drop-contract', x: 4.3, z: -18.9, r: 1, label: () => `${KEY.use}: take ${makeContract(SAVE.runs || 0).name}`, can: () => true,
    use: () => { G.input = false; say(L('SEALER', 'Contract work. Captain Sealer\'s favourite kind: other people\'s risk.')); SFX.rumble(1.5); after(() => { location.hash = 'run'; }, 1800); } });
}

// ---------------------------------------------------------------- the drop loop: events, crew, tug refits
// Every contract rolls one thing that goes wrong partway through. A crew member can come down with her. The tug itself
// can be refitted from Sealer's ledger, and a long-range array opens a new kind of site.
const REFITS = [
  { id: 'array', name: 'Long-range array', desc: 'finds colony ruins: better pay, old machines', cost: 220 },
  { id: 'skiff', name: 'Bigger skiff', desc: 'a second pickup point by the bunker', cost: 200 },
  { id: 'medbay', name: 'Med bay', desc: 'faster healing on drops, one revive per drop', cost: 160 },
  { id: 'workshop', name: 'Workshop', desc: 'salvage worth 15% more', cost: 180 },
  { id: 'frame', name: 'Hauling frame', desc: 'carry 180 kg instead of 120', cost: 130 },
];
SAVE.tug = SAVE.tug || {}; SAVE.crewDrops = SAVE.crewDrops || {};
const COMPANIONS = { NOOR: { key: 'noor', suit: 0x2f6a6a, trim: 0x163232, visor: 0x9ff0e0, scale: .9, fights: false }, RUSLAN: { key: 'ruslan', suit: 0x5d6066, trim: 0x2a2c30, visor: 0xff8a50, scale: 1.1, fights: true }, MIRIAM: { key: 'miriam', suit: 0x5a4a6a, trim: 0x2a2232, visor: 0xe0d0ff, scale: .92, fights: false } };
function pickCrew(then) {
  const opts = [{ text: 'Go alone.', fn: () => { SAVE.companion = null; saveGame(); then(); } },
    { text: 'Noor: marks the salvage, swaps your filter once.', fn: () => { SAVE.companion = 'NOOR'; saveGame(); say(L('NOOR', 'Fine. Don\'t talk to me on the way down.')); then(); } },
    { text: 'Ruslan: fights.', fn: () => { SAVE.companion = 'RUSLAN'; saveGame(); say(L('RUSLAN', 'I\'m not coming for you. I\'m coming for the share.')); then(); } }];
  if (!SAVE.landing) opts.push({ text: 'Miriam: knows what\'s worth carrying (+20% salvage).', fn: () => { SAVE.companion = 'MIRIAM'; saveGame(); say(L('MIRIAM', 'I\'ll bring my reading glasses.')); then(); } });
  opts.push({ text: 'Ask Sealer.', fn: () => { say(L('SEALER', 'Captain Sealer has never once left this tug and he isn\'t about to start for a convict.')); pickCrew(then); } });
  choose('Who comes down with you?', opts);
}
if (TG) {
  // the contract and daily terminals now ask who's coming
  for (const id of ['drop-contract', 'drop-daily']) { const u = USES.find(x => x.id === id), old = u.use; u.use = () => pickCrew(old); }
  // Sealer's ledger: refits for the tug itself
  /* beside the door to the bay, not in it: on the centre line it left a 29 cm gap either side of the only way through */
  box(.9, .9, .6, M.dark, 2.35, .45, -7.6, level); box(.6, .04, .4, M.stripAmber, 2.35, .92, -7.6, level); blockers.push({ x0: 1.9, x1: 2.8, z0: -7.9, z1: -7.3 });
  USES.push({ id: 'ledger', x: 2.35, z: -6.9, r: 1.1, label: () => `${KEY.use}: Sealer's books · refit the tug`, can: () => true, use: () => {
    const left = REFITS.filter(f => !SAVE.tug[f.id]);
    if (!left.length) { say(L('SEALER', 'The Second Opinion is now the finest convict tug on the concession. Captain Sealer is unbearable about it.')); return; }
    choose(`Sealer's books · you have ${SAVE.hours} h`, [...left.map(f => ({ text: `${f.name}: ${f.desc} · ${f.cost} h`, fn: () => {
      if (SAVE.hours < f.cost) { say(L('SEALER', `${f.name}? That's ${f.cost} hours. Captain Sealer can count, even if you can't.`)); return; }
      SAVE.hours -= f.cost; SAVE.tug[f.id] = 1; saveGame(); $('cnt').textContent = SAVE.hours; tone(523, .12, 'sine', .06); tone(784, .2, 'sine', .05);
      say(L('SEALER', f.id === 'array' ? 'The array\'s already picking up old colony sites. Somebody wanted those forgotten. Captain Sealer wants them sold.' : `${f.name}, fitted. Captain Sealer accepts your gratitude in advance.`)); } })),
      { text: 'Close the books.', fn: () => { } }]);
  } });
}
const EVS = { fired: false };
if (RN) {
  const C = RNS.c; EVS.at = 35 + C.r() * 30;
  ENEMY_TYPES.warden = ENEMY_TYPES.warden || { hp: 55, speed: 3.3, reach: 1.7, windup: .45, dmg: 13, poise: 0, suit: 0x1d2a3a, trim: 0x0d1218, visor: 0x7fd0ff, weapon: 'bar', scale: 1.02 };
  ENEMY_TYPES.wardenGun = ENEMY_TYPES.wardenGun || { hp: 40, speed: 2.6, reach: 1.5, windup: .5, dmg: 10, poise: 0, suit: 0x1d2a3a, trim: 0x0d1218, visor: 0x7fd0ff, weapon: 'gun', scale: 1, ranged: true };
  ENEMY_TYPES.buried = { hp: 130, speed: 2, reach: 2.3, windup: .8, dmg: 18, poise: 1, suit: 0x8a8e88, trim: 0x2a3a3a, visor: 0x40fff0, weapon: 'maul', scale: 1.5, charger: true };
  // the crew member who came down
  if (SAVE.companion2 && COMPANIONS[SAVE.companion2] && !(SAVE.companion2 === 'MIRIAM' && SAVE.landing)) { const c2 = COMPANIONS[SAVE.companion2];
    EVS.ally2 = spawnAlly(SAVE.companion2, { suit: c2.suit, trim: c2.trim, visor: c2.visor, scale: c2.scale, follow: [1.2, 1.7], ...crewSuit(SAVE.companion2) }, -5.6, 2.6); EVS.ally2.noFight = !c2.fights; EVS.ally2.h.root.visible = false; }
  const comp = SAVE.companion && COMPANIONS[SAVE.companion];
  if (comp && !(SAVE.companion === 'MIRIAM' && SAVE.landing)) {
    EVS.ally = spawnAlly(SAVE.companion, { suit: comp.suit, trim: comp.trim, visor: comp.visor, scale: comp.scale, follow: [-1.1, 1.6], ...crewSuit(SAVE.companion) }, -6.4, 2.6); EVS.ally.noFight = !comp.fights;
    EVS.ally.h.root.visible = false;
    if (hasCrew('NOOR') && !SAVE.scanner) for (const it of HBS.items) if (it.kind !== 'filter') { const beam = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 14, 6), new THREE.MeshBasicMaterial({ color: 0x5fe8ff, transparent: true, opacity: .3, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); beam.position.y = 7; it.g.add(beam); }
  }
  const edgeAt = side => [side * 16, -14 - Math.random() * 20];
  E({ id: 'event', trigger: () => EVS.go, cp: { x: 0, z: -20 },
    spawn() {
      const ev = C.event, sc = 1 + .15 * (C.tier - 1), S2 = (t, x, z) => { const e = spawnEnemy(t, x, z); e.T = { ...e.T, hp: Math.round(e.T.hp * sc) }; e.hp = e.T.hp; return e; };
      if (ev === 'skiff') { const [x, z] = [10 + Math.random() * 4, -24]; EVS.ship.position.set(x, 0, z); for (let i = 0; i < 2 + Math.floor(C.tier / 2); i++) S2(i ? 'rival' : 'rivalGun', x - 2 + i, z + 2); }
      if (ev === 'patrol') { const side = Math.random() < .5 ? -1 : 1; for (let i = 0; i < 2 + Math.floor(C.tier / 2); i++) { const [x, z] = edgeAt(side); S2(i === 1 ? 'wardenGun' : 'warden', x, z + i); } }
      if (ev === 'machine') { const a = Math.random() * 6.28, x = clamp(player.x + Math.sin(a) * 5, -15, 15), z = clamp(player.z + Math.cos(a) * 5, -42, -10); EVS.buried = S2('buried', x, z); spark(x, .2, z, 0xcfc49a, 30, 6); shake(.8); SFX.rumble(2); }
    },
    start() {
      G.musicForce = 'fight';
      const ev = C.event;
      if (ev === 'skiff') { objective('A rival skiff, landing on your site'); say(L('NOOR~', 'Contact. Another skiff, coming down on your site. They\'re not here to share.')); }
      if (ev === 'patrol') { objective('Lindqvist wardens, sweeping the site'); say(L('WARDEN!', 'Concession patrol. This site is closed for inspection. Drop what you\'re carrying.'), 'I\'ve been inspected before. It went worse for the inspectors.'); }
      if (ev === 'machine') { objective('Something under the site is awake'); say('The ground under my boots heaves, and something that has been asleep since before the Deferral climbs out of it.'); }
    },
    clear() { G.musicForce = null; say(countLine(this.c0, G.count)); objective(RNS.core.taken || HBS.extract ? 'Back to the pad' : RNS.core.x < 150 ? 'The core · it\'s on the ground out here' : 'The bunker · the site\'s data core'); } });
  if (C.event === 'skiff') { EVS.ship = new THREE.Group(); EVS.ship.visible = false; scene.add(EVS.ship); box(4, 1.8, 5.5, mat(null, 0x55604c, .7, .5), 0, 1.4, 0, EVS.ship); box(3.4, .3, 4.6, M.stripRed, 0, 2.4, 0, EVS.ship); }
  const baseUpdate = MH.update;
  MH.update = dt => {
    baseUpdate(dt);
    const p = player, S = HBS;
    if (EVS.ally && S.landed && !EVS.ally.h.root.visible) { EVS.ally.h.root.visible = true; EVS.ally.x = -6.4; EVS.ally.z = 2.4; }
    if (EVS.ally && S.liftT > .5) EVS.ally.h.root.visible = false;
    if (EVS.ally2 && S.landed && !EVS.ally2.h.root.visible && !EVS.ally2.down) { EVS.ally2.h.root.visible = true; EVS.ally2.x = -5.4; EVS.ally2.z = 2.4; }
    if (EVS.ally2 && S.liftT > .5) EVS.ally2.h.root.visible = false;
    if (RN && RNS.c && RNS.c.arc && !RNS.arcDone) { const ai = HBS.items.find(i => i.id === 'arc'); if (ai && ai.taken) arcScene(RNS.c); }
    // Noor swaps a filter once
    if (hasCrew('NOOR') && (EVS.ally || EVS.ally2) && (!EVS.noorSwap || (crewLvl('NOOR') >= 3 && EVS.noorSwap === true && S.filter < .2 && (EVS.noorSwap = 'twice'))) && S.filter < .25 && EVS.noorSwap !== 'done') { EVS.noorSwap = EVS.noorSwap === 'twice' ? 'done' : true; S.filter = Math.min(1, S.filter + .45); say(L('NOOR', 'Hold still. ...There. Don\'t make me do that twice.')); }
    // the event, partway in
    if (!EVS.fired && S.landed && G.t - (S.landT || 0) > EVS.at && !S.done) {
      EVS.fired = true;
      if (RNS.c.event === 'storm') { EVS.stormT = 45; say(L('NOOR~', 'Storm wall inbound. Forty seconds of it. Get under a roof or watch your filter.'), 'The horizon goes black and comes toward me at the speed of a bad decision.'); SFX.thunder(); hint('Storm wall · shelter in the bunker or your filter burns', 6); }
      else if (RNS.c.event) { EVS.go = true; /* the Outworks camp has none: an event with nobody in it never ended, and the pad waited on it */ if (RNS.c.event === 'skiff') { EVS.ship.visible = true; EVS.shipT = 0; SFX.rumble(3); } }
    }
    if (EVS.ship && EVS.shipT !== undefined && EVS.shipT < 4) { EVS.shipT += dt; EVS.ship.position.y = Math.max(0, 30 * (1 - EVS.shipT / 4)); }
    if (EVS.stormT > 0) {
      EVS.stormT -= dt; const inside = p.z < S.insideZ; S.drainMul = (RNS.c.weather === 'storm' ? 1.35 : 1) * (inside ? 1 : 2.4);
      scene.fog.near = damp(scene.fog.near, 4, 1, dt); scene.fog.far = damp(scene.fog.far, 30, 1, dt); if (Math.random() < dt * .4) { S.flash = .3; after(() => SFX.thunder(), 600); }
      if (EVS.stormT <= 0) { S.drainMul = RNS.c.weather === 'storm' ? 1.35 : 1; say(L('NOOR~', 'It\'s passed. You\'re still breathing. Good, I suppose.')); }
    } else if (EVS.stormT !== undefined && EVS.stormT <= 0) { scene.fog.near = damp(scene.fog.near, RNS.c.weather === 'storm' ? 10 : 20, .5, dt); scene.fog.far = damp(scene.fog.far, RNS.c.weather === 'storm' ? 70 : 135, .5, dt); }
    // trust grows when you bring them home
    if (S.done && EVS.ally && !EVS.trusted) {
      EVS.trusted = true; for (const n of crewOn()) { const k = COMPANIONS[n].key; SAVE.crewDrops[k] = (SAVE.crewDrops[k] || 0) + 1;
      if (SAVE.crewDrops[k] % (stand('shift') >= 2 ? 1 : 2) === 0 && (SAVE.loyal[k] || 0) < 3) { SAVE.loyal[k] = (SAVE.loyal[k] || 0) + 1; EVS.trustUp = true; }
      if (SAVE.crewDrops[k] % 3 === 0 && SAVE.crewDrops[k] <= 9) EVS.lvlUp = [...(EVS.lvlUp || []), `${n[0] + n.slice(1).toLowerCase()} reached level ${crewLvl(n)}: ${LVL_TXT[n][crewLvl(n) - 1]}`]; }
      // a drop's rest for anyone sitting this one out
      SAVE.injured = SAVE.injured || {}; for (const n of Object.keys(SAVE.injured)) if (!(RNS.hurt || []).includes(n)) { SAVE.injured[n]--; if (SAVE.injured[n] <= 0) delete SAVE.injured[n]; } saveGame();
    }
    if (G.phase === 'end' && !EVS.noted) { EVS.noted = true; const bits = [];
      if (EVS.fired) bits.push({ storm: 'rode out a storm wall', skiff: 'saw off a rival skiff', patrol: 'saw off a warden patrol', machine: 'put a buried machine back down' }[RNS.c.event]);
      while (bits.includes(undefined)) bits.splice(bits.indexOf(undefined), 1);
      if (EVS.ally) bits.push(`${crewOn().map(n => n[0] + n.slice(1).toLowerCase()).join(' and ')} came down${EVS.trustUp ? ' (trust +1)' : ''}${crewOn().length > 1 ? ' · two crew shares' : ''}`);
      if ((RNS.hurt || []).length) bits.push(`${RNS.hurt.map(n => n[0] + n.slice(1).toLowerCase()).join(', ')} hurt: sits out the next drop`);
      if (G.revived) bits.push('med bay revive used'); if (EVS.lvlUp) bits.push(...EVS.lvlUp);
      if (bits.length) $('endstats').textContent += ' · ' + bits.join(' · '); }
  };
  if ((SAVE.tug || {}).skiff) { const ring2 = new THREE.Mesh(new THREE.RingGeometry(2.6, 2.9, 40), new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: .45 })); ring2.rotation.x = -Math.PI / 2; ring2.position.set(0, .03, -38); scene.add(ring2); }
}

// ---------------------------------------------------------------- relics: salvage that matters
// Most salvage is sold by the kilo. A few things aren't for sale: voyage relics, found on the story drops and now
// and then on a contract site. They go on a shelf in the tug's quarters, and some of them belong with someone aboard.
// Giving one is how a crewmate finds out Tender noticed what their family's name means (Lore Bible: the Shift
// carries voyage trade surnames: Lampkeeper, Ferrier, Sealer).
const RELICS = {
  tag: { name: 'A chamber name tag', at: 'harbor', x: -5.4, z: -33.4, for: 'MIRIAM',
    find: ['A chamber tag, wired to the pod\'s foot: BAY 4 · ROW 31, and a name worn smooth by a thumb.', 'Somebody turned this sleeper every six hours for their whole life. That thumb was theirs.'],
    give: ['MIRIAM', 'Row thirty-one. ...I\'ll find out who kept it. That\'s what I\'m for.'] },
  rowplate: { name: 'A Tender row plate', at: 'terra', x: 6.6, z: -34.5,
    find: ['A brass plate off a chamber row: ROW 12 · KEPT BY THE TENDERS OF THE CONSTANCY · 40.', 'My name. On a plate. In a station on a dead planet. We kept forty people alive for two hundred years and they kept the plate.', 'This one isn\'t for sale. This one isn\'t for anyone.'] },
  flask: { name: 'An engraved flask', at: 'outpost', x: 11.4, z: -36.5, for: 'SEALER',
    find: ['A steel flask in the core module, engraved: T. LINDQVIST · STRUCTURE.', 'Two years old, like the logs. He was down here. Or someone who carries his flask was.'],
    give: ['SEALER', 'Lindqvist\'s own flask. Captain Sealer will drink to the man who owns his debt. Slowly. With great pleasure.'] },
  lamp: { name: 'A voyage lamp', at: 'contract', for: 'NOOR',
    find: ['A hand lamp from the voyage, the kind the night watch carried down the chamber rows. Dented. Still has its wick.', 'Lampkeeper. That was a job before it was a name.'],
    give: ['NOOR', '...That\'s a watch lamp. My great-great-whatever carried one of these down the rows.', 'NOOR', 'Don\'t think this fixes anything. ...Thank you.'] },
  crimper: { name: 'A rigger\'s crimping tool', at: 'contract', for: 'RUSLAN',
    find: ['A crimping tool, voyage issue, the grip worn to the shape of one hand.', 'Ferriers made the hull cables on the crossing. Ruslan\'s family were Ferriers.'],
    give: ['RUSLAN', 'This is a Ferrier\'s crimp. ...My sister had one like it. She did the Lowmarket cables.', 'RUSLAN', 'I\'ll keep it. Don\'t make it a thing.'] },
  dice: { name: 'Voyage dice', at: 'contract',
    find: ['Two dice carved from chamber-pad resin. Somebody on the crossing played a very long game.', 'Two hundred and fourteen years. I\'d have played too.'] },
  page: { name: 'A page of the voyage log', at: 'contract', for: 'MIRIAM',
    find: ['A page from a watch log, sealed in plastic: Voyage Year 107. "Midwatch kept. All rows quiet."', 'The first Midwatch, in somebody\'s handwriting.'],
    give: ['MIRIAM', 'Voyage Year one hundred and seven. The first one. You understand what you\'ve just given me?', 'MIRIAM', 'Thank you. I won\'t sell it. I\'ll read it until it falls apart.'] },
};
const relicHas = k => (SAVE.relics || []).includes(k);
function relicGet(k) { const R = RELICS[k]; SAVE.relics = [...(SAVE.relics || []), k]; saveGame(); SFX.ui(); tone(660, .3, 'sine', .06); tone(990, .5, 'sine', .04);
  hint(`A relic: ${R.name} · it goes on your shelf, not on the scales`, 4); say(...R.find); }
// on the drops: the story site's relic where it belongs; on a contract, sometimes one of the others
{ let k = null;
  if (HB) { const site = HL ? 'harbor' : TF ? 'terra' : OP ? 'outpost' : RN ? 'contract' : null;
    if (site && site !== 'contract') k = Object.keys(RELICS).find(r => RELICS[r].at === site && !relicHas(r));
    if (site === 'contract' && Math.random() < .35) { const pool = Object.keys(RELICS).filter(r => RELICS[r].at === 'contract' && !relicHas(r)); k = pool.length ? pool[(Math.random() * pool.length) | 0] : null; }
    if (k) { const R = RELICS[k], x = R.x ?? rnd(-11, 11), z = R.z ?? rnd(-35, -17); const it = item('relic-' + k, R.name, 0, x, z, 'relic'); it.relic = k; } } }
// aboard: the shelf in the quarters, and the crew who'd want something on it
if (TG) {
  const shelf = new THREE.Group(); shelf.position.set(4.7, 0, 5); level.add(shelf); box(.3, .06, 1.6, M.beam, 0, 1.3, 0, shelf); box(.3, .06, 1.6, M.beam, 0, 1.8, 0, shelf);
  blockers.push({ x0: 4.4, x1: 5, z0: 4.2, z1: 5.8 });
  (SAVE.relics || []).forEach((k, i) => { if ((SAVE.given || {})[k]) return; const m = box(.14, .14, .14, new THREE.MeshStandardMaterial({ color: 0xc9a24f, roughness: .4, metalness: .7, emissive: 0x3a2a10 }), 0, i < 4 ? 1.4 : 1.9, -.6 + (i % 4) * .4, shelf); m.rotation.y = i; });
  USES.push({ id: 'shelf', x: 4, z: 5, r: 1.3, label: () => `${KEY.use}: your shelf · ${(SAVE.relics || []).length} kept`, can: () => true, use: () => {
    const kept = (SAVE.relics || []).filter(k => !(SAVE.given || {})[k]).map(k => RELICS[k].name), given = (SAVE.relics || []).filter(k => (SAVE.given || {})[k]).map(k => `${RELICS[k].name} (${RELICS[k].for[0] + RELICS[k].for.slice(1).toLowerCase()})`);
    say(kept.length ? `My shelf: ${kept.join(', ')}.` : 'An empty shelf. On the Drop, that\'s the normal amount of things.', ...(given.length ? [`Given away: ${given.join(', ')}.`] : []), 'Nothing up here is worth an hour to anyone. That\'s the point of it.'); } });
  for (const [k, R] of Object.entries(RELICS)) { if (!R.for || !CREW[R.for]) continue; const c = CREW[R.for];
    USES.push({ id: 'give-' + k, get x() { return c.x; }, get z() { return c.z + .7; }, r: 1.5, label: () => `${KEY.use}: give ${R.for[0] + R.for.slice(1).toLowerCase()} the ${R.name.replace(/^An? /, '').toLowerCase()}`,
      can: () => relicHas(k) && !(SAVE.given || {})[k] && !c.injured && !(R.for === 'MIRIAM' && SAVE.landing),
      use: () => { SAVE.given = { ...(SAVE.given || {}), [k]: 1 }; SAVE.loyal[CREW_KEY[R.for]] = (SAVE.loyal[CREW_KEY[R.for]] || 0) + 1; saveGame(); flushStale(0); c.talking = G.t + 6;
        const g = R.give, lines = []; for (let i = 0; i < g.length; i += 2) lines.push(L(g[i], g[i + 1])); say(...lines); hint(`${R.for[0] + R.for.slice(1).toLowerCase()}'s trust +1`, 3); } }); }
}
const CREW_KEY = { SEALER: 'sealer', NOOR: 'noor', MIRIAM: 'miriam', RUSLAN: 'ruslan' };
// ---------------------------------------------------------------- her bunk (the tug)
// Tender's corner: the lower bunk by the Record terminal. Her father's harness bell on the frame (Ruth gave it to her in the
// cell, Chapter Four), the notice that struck her from the Roll pinned over it, Miriam's badge if she kept it. Her
// thoughts there follow the Exile. Lying down puts her back on her feet.
if (TG) {
  const bell = new THREE.Mesh(new THREE.ConeGeometry(.07, .12, 14, 1, true), new THREE.MeshStandardMaterial({ color: 0xc9a24f, roughness: .3, metalness: .9, side: THREE.DoubleSide }));
  bell.position.set(2.98, 1.42, 9.15); level.add(bell); box(.01, .2, .01, M.beam, 2.98, 1.56, 9.15, level);
  const notice = canvasTex(256, 320, (g, w, h) => { g.fillStyle = '#e8e0cc'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a2420'; g.font = 'bold 22px serif'; g.textAlign = 'center';
    g.fillText('THE ROLL', w / 2, 44); g.font = '17px serif'; ['STRUCK', 'for cause', '', 'TENDER', 'Commander, the Cordon', '', 'by the hand of', 'the Keeper'].forEach((l, i) => g.fillText(l, w / 2, 86 + i * 26));
    g.strokeStyle = '#8a2a20'; g.lineWidth = 3; g.beginPath(); g.moveTo(60, 164); g.lineTo(196, 164); g.stroke(); }, false);
  { const n = new THREE.Mesh(new THREE.PlaneGeometry(.32, .4), new THREE.MeshBasicMaterial({ map: notice })); n.position.set(2.99, 1.62, 8.55); n.rotation.y = -Math.PI / 2; level.add(n); }
  if (SAVE.miriamBadge) box(.08, .1, .02, new THREE.MeshStandardMaterial({ color: 0xb8c0c8, roughness: .3, metalness: .8 }), 2.99, 1.35, 8.3, level);
  const noticeLine = () => SAVE.landing ? ['Struck for cause. I know what the cause was now. It wasn\'t a dish fragment, and it wasn\'t me.', 'I keep it so that one day I can read it out loud, slowly, to the people who wrote it.']
    : SAVE.crateRead ? ['Struck for cause. Anand\'s survey says what the cause was. Section Eight was failing before I ever boarded the Ox.', 'They needed a name for it. Mine was on a poster.']
    : ['Struck from the Roll. For cause. By the hand of the Keeper.', 'My mother\'s hand. She wrote it neatly. She does everything neatly.'];
  const sleepLine = () => SAVE.landing ? 'I sleep with the Charter in a bag under the mattress. It doesn\'t help. It isn\'t supposed to.'
    : exileNext() && exileNext().k === 'terra' ? 'Sleep on the Drop is a negotiation with the hull. The hull wins. I sleep anyway.'
    : 'I dream about the door. It never finishes closing in the dream. I wake up with my hand on the bunk rail, holding it.';
  USES.push({ id: 'bunk', x: 2.3, z: 8.1, r: 1.1, label: () => `${KEY.use}: your bunk`, can: () => !G.choosing, use: () => {
    const opts = [
      { text: 'Ring the bell.', fn: () => { SFX.bell(523); say('My father\'s harness bell. A rigger clips it to the line so the crew can hear where you are in the dark.', 'My mother gave it to me in the cell. It\'s the only thing she\'s given me since the Cordon.'); } },
      { text: 'Read the notice.', fn: () => say(...noticeLine()) } ];
    if (SAVE.miriamBadge) opts.push({ text: 'Miriam\'s badge.', fn: () => say('Structure Records, Meridian. Revoked nine years ago. I polish it with my sleeve.', 'She\'d tell me that\'s bad for the enamel. She\'d be right.') });
    opts.push({ text: 'Lie down for a while.', fn: () => { G.input = false; $('fade').classList.add('on');
      after(() => { player.hp = 100; $('fade').classList.remove('on'); G.input = true; say(sleepLine()); hint('Rested · health full', 2.5); }, 1600); } });
    choose('Your bunk. Lower, by the Record terminal. It\'s the one nobody wanted.', opts); } });
}
// ---------------------------------------------------------------- flow
function begin() {
  if (G.levelLoading) { G.beginQueued = true; return; } // a lifted level is still loading
  audio(); $('title').hidden = true; G.phase = 'play'; G.started = performance.now(); G.t0 = G.t; /* the game clock: stops while paused */ SFX.ui();
  SAVE.at = MISSION === 'run' || MISSION === 'daily' ? 'tug' : MISSION; saveGame(); // where Continue picks up
  if (HB) { HBS.dropT = 0; G.input = false; player.x = -6.4; player.z = 1.4; if (!inWalk(player.x, player.z, .38)) player.x = -5.4; /* step off onto the pad, wherever it ends */ SFX.rumble(3); }
  if (!OX) { MH.intro && MH.intro(); return; }
  objective('Board the Patient Ox · the airlock is cycling');
  let cycled = false; const cycle = () => { if (cycled) return; cycled = true; setDoor('lock', true); SFX.rumble(.5); objective('Board the Patient Ox'); hint('The inner hatch is open · aft, into ore hold one', 5); };
  after(cycle, 45000); // never held longer than this, whatever happens to the lines
  say(L('IDRIS~', 'Cutter\'s holding against your hull. Santos says she can keep us here nine minutes.'),
    L('SANTOS~', 'Eight and a half. I was being nice.'),
    'The Patient Ox is a hauler the size of a district, carrying nine thousand tonnes of ore toward six hundred thousand people.',
    'Somebody has stolen her. That isn\'t a crime. That\'s a bullet with a mortgage.',
    L('TENDER', 'Ledger, Quill, on me. Quill, first boarding. Try not to enjoy it.'),
    L('QUILL', 'Not enjoying it, Commander.'), L('LEDGER', 'He\'s enjoying it.'),
    L('QUILL', 'Any advice, Commander?'), L('TENDER', 'Check your line. Then check it again.'), L('QUILL', 'We\'re not on lines, Commander.'), L('TENDER', 'Everyone\'s on a line, Quill. Find out what\'s holding you up before you lean on it.'), { fn: cycle });
  hint(`${KEY.move} · ${KEY.look}`, 6);
}
$('start').onclick = begin;
$('retry').onclick = () => { if (G.reloadOnRetry) { location.reload(); return; } $('dead').hidden = true; restartEncounter(); };
$('again').onclick = () => { if (location.hash.slice(1) === MISSION) location.reload(); else location.hash = MISSION; }; // by name: Continue already points at the next chapter
const NEXT = { coldopen: ['ox', 'Fifty days earlier'], ox: ['berth', 'Chapter Two'], berth: ['ff2', 'Harbor · Day 63'], ff2: ['medals', 'Interlude · Medals'], medals: ['midwatch', 'Chapter Three'], midwatch: ['struck', 'Chapter Four'], struck: ['tug', 'To the Second Opinion'], harbor: ['tug', 'Back to the tug'], terra: ['tug', 'Back to the tug'], landing: ['tug', 'Back to the tug'], run: ['tug', 'Back to the tug'], daily: ['tug', 'Back to the tug'], outworks: ['tug', 'Back to the tug'], outpost: ['tug', 'Back to the tug'], escape: ['tug', 'Back to the tug'], orbit: ['tug', 'Back to the tug'] }[MISSION];
if (NEXT) { $('next').hidden = false; $('next').textContent = NEXT[1]; $('next').onclick = () => { location.hash = NEXT[0]; }; }
// a finished chapter stays finished: from the end card on, Continue goes to the next one (it used to start the finished one over)
function placeSaved() { if (NEXT) { SAVE.at = NEXT[0]; saveGame(); } }
if (QS.has('auto')) setTimeout(function w() { if (player.ready) begin(); else setTimeout(w, 200); }, 100);


function restartEncounter() {
  const e = G.enc; player.hp = 100; player.state = 'idle'; G.input = true; player.vx = player.vz = 0;
  if (HB) HBS.filter = Math.max(HBS.filter, .5);
  for (const en of enemies.splice(0)) { scene.remove(en.h.root); rdRemove(en.h); if (en.aimLine) scene.remove(en.aimLine); if (en.bar) scene.remove(en.bar.g); }
  if (player.h.rd && player.h.rd.on) rdEnd(player.h);
  for (const b of bolts.splice(0)) scene.remove(b.m);
  // down in a fight: the fight starts over and its lines with it. Down anywhere else (acid, the storm, an empty filter): whatever was
  // about to happen still happens, so a story beat waiting behind the last line isn't lost
  if (e && !e.done) queue.length = 0; else for (let i = queue.length - 1; i >= 0; i--) if (!queue[i].fn && !queue[i].keep) queue.splice(i, 1);
  if (e && !e.done) { G.count = e.c0; $('cnt').textContent = G.count; timers.length = 0; player.x = e.cp.x; player.z = e.cp.z; e.spawn(); if (e.id === 'door') setDoor('press', true); if (e.id === 'engine') { G.trickUsed = false; consoleScr.material = M.stripRed; G.fuel = 1; } say('Again. Slower this time. No — faster.'); }
  else { player.x = G.checkpoint.x; player.z = G.checkpoint.z; }
  // a dressed site can put a tent on a checkpoint (the Outworks camp did): she got up inside it and could never walk out
  stepClear(player); clearGround();
}

// ---------------------------------------------------------------- update: player
const _v = new THREE.Vector3();
function moveCircle(o, dx, dz, r) {
  let hitWall = false;
  if (inWalk(o.x + dx, o.z + dz, r)) { o.x += dx; o.z += dz; return false; }
  if (inWalk(o.x + dx, o.z, r)) { o.x += dx; hitWall = Math.abs(dz) > 0; }
  else if (inWalk(o.x, o.z + dz, r)) { o.z += dz; hitWall = Math.abs(dx) > 0; }
  else hitWall = true;
  return hitWall;
}
function useTarget() { // the nearest thing in reach, not the first one listed
  let best = null, bd = 1e9;
  for (const u of USES) { const d = Math.hypot(player.x - u.x, player.z - u.z); if (d < u.r && d < bd && (!u.can || u.can())) { bd = d; best = u.id; } }
  return best;
}
if (OX) USES.push({ id: 'panel', x: 1.15, z: -25.6, r: 1.6, can: () => G.enc && G.enc.id === 'door' && !G.enc.done },
  { id: 'console', x: 6.2, z: -50.5, r: 2, can: () => G.enc && G.enc.id === 'engine' && !G.trickUsed });
function doUse(t) {
  player.state = 'use'; player.st = 0; player.dur = .35; SFX.ui();
  const u = USES.find(x => x.id === t); if (u && u.use) { u.use(); return; }
  if (t === 'panel') {
    const d = doors.press; const closing = d.open; setDoor('press', !d.open);
    if (closing) {
      let crushed = 0;
      for (const e of enemies) if (e.alive && Math.abs(e.z - d.z) < .75 && Math.abs(e.x) < 1.4) { damageEnemy(e, 60, 0, (e.z > d.z ? 1 : -1) * 4, 2); crushed++; e.z = d.z - .9; }
      if (crushed) { say(crushed > 1 ? 'Two for one.' : 'He remembers.'); shake(.4); } else if (!G.doorQuip) { G.doorQuip = true; say('Missed. The door doesn\'t care. Neither do I. Wait for one.'); }
    }
  }
  if (t === 'console') { G.input = false; G.fuel = 1; engineTrick(); }
}
function updatePlayer(dt) {
  const p = player; p.st += dt; p.inv = Math.max(0, p.inv - dt);
  if (p.state === 'ragdoll') { // limp until the body settles, then up the way she landed
    const rd = p.h.rd, pel = rd.R.pel.p; p.x = pel.x; p.z = pel.z; pressed.clear();
    if ((rd.still > .5 && rd.t > 1) || rd.t > 4) {
      for (let r = 0; r < 3 && !inWalk(p.x, p.z, .38); r += .25) for (let a = 0; a < 6.28; a += .8) if (inWalk(p.x + Math.sin(a) * r, p.z + Math.cos(a) * r, .38)) { p.x += Math.sin(a) * r; p.z += Math.cos(a) * r; break; }
      getupStart(p, rdFacingUp(p.h)); /* lying as she fell, on her back or her face (16b) */ rdEnd(p.h); p.state = 'getup'; p.st = 0; p.dur = .85; p.inv = 1.2;
      if (!G.getupQuip) { G.getupQuip = true; say('Up. Up. Ow. Up.'); }
    }
    p.root.position.set(p.x, 0, p.z); playerLight.position.set(p.x, 2.6, p.z); return;
  }
  // input vector relative to camera
  let ix = 0, iy = 0;
  if (G.input && G.phase === 'play') {
    ix = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + stick.x;
    iy = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) + stick.y;
  }
  const m = Math.min(1, Math.hypot(ix, iy));
  const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = Math.cos(camYaw), rz = -Math.sin(camYaw);
  let mx = (fx * iy + rx * ix), mz = (fz * iy + rz * ix); const ml = Math.hypot(mx, mz) || 1; mx /= ml; mz /= ml;
  p.wishX = mx; p.wishZ = mz; p.wishM = m; // where the stick points, for picking who she swings at
  // a door funnel: heading into an open hatch eases her toward its middle, so brushing the frame slides her in instead of stopping her
  if (OX && m > .2) for (const id in doors) { const d = doors[id]; if (!d.open) continue; const dz = d.z - p.z;
    if (Math.abs(dz) < 1.6 && Math.abs(p.x) < 2.2 && Math.abs(p.x) > .05 && Math.sign(mz) === Math.sign(dz) && Math.abs(mz) > .35) { mx = mx * .4 - Math.sign(p.x) * Math.min(1, Math.abs(p.x)) * .9; const l2 = Math.hypot(mx, mz) || 1; mx /= l2; mz /= l2; } }
  const busy = ['ragdoll', 'getup', 'vault', 'skid', 'jab', 'cross', 'knee', 'shove', 'throw', 'counter', 'takedown', 'heavy', 'grapple', 'dodge', 'hit', 'use', 'down'].includes(p.state);
  const inCombat = enemies.some(e => e.alive && Math.hypot(e.x - p.x, e.z - p.z) < 9);
  // hold STRIKE to charge a heavy blow; release to swing it
  if (G.atkHeld && G.input) G.atkHoldT = (G.atkHoldT || 0) + dt;
  if (G.atkHeld && G.atkHoldT > HOLD_HEAVY && (p.state === 'idle' || p.state === 'run' || (p.state === 'jab' && p.st > p.dur * .6)) && G.input) {
    p.state = 'charging'; p.st = 0; p.buffer = false; if (!G.heavyHint) { G.heavyHint = true; hint('Charging · let go to swing', 2.5); } tone(220, .25, 'sawtooth', .03, 200); }
  if (p.state === 'charging') { player.h.visorMat.emissiveIntensity = .5 + Math.min(1, p.st / .5) * 3;
    if (!G.atkHeld) { player.h.visorMat.emissiveIntensity = .5; if (p.st >= HEAVY_READY) startAction('heavy'); else { p.combo = 1; startAction('cross'); } } } /* let go before it's ready: not nothing, the next blow of the chain */
  if (!G.atkHeld) G.atkHoldT = 0;
  if (p.armedT > 0) { p.armedT -= dt; if (p.armedT <= 0 && p.bar) { p.bar.parent && p.bar.parent.remove(p.bar); p.bar = null; hint('The bar\'s bent past use. She drops it.', 2.5); } }
  // a press made a moment too early (mid-swing, mid-roll, getting up) is remembered for BUF_T (under a third of a second) and played when she's free
  // (a dodge too, pressed mid-roll or in the first moment of being hit, when it can't come out yet)
  const dodgeNow = p.state !== 'dodge' && (p.state !== 'hit' || p.st > .15);
  for (const a of ['atk', 'shove', 'dodge']) if (pressed.has(a) && busy && !(a === 'atk' && (p.state === 'jab' || p.state === 'cross')) && !(a === 'dodge' && dodgeNow)) { p.buf = a; p.bufT = G.t; }
  if (p.buf && !busy && G.t - p.bufT < BUF_T && !pressed.has('dodge')) { pressed.add(p.buf); p.buf = null; } else if (p.buf && G.t - p.bufT >= BUF_T) p.buf = null;
  if (ACTIONS[p.state] === undefined) p.runHit = false;
  const face = tenderFace(p, dt), aimYaw = m > .3 ? Math.atan2(mx, mz) : p.yaw; // the one she squares up to (08b); and where she means to go for things her body isn't turned to: the stick first
  // actions
  if (G.input && G.phase === 'play' && p.state !== 'down') {
    const ut = useTarget(); $('bU').classList.toggle('live', !!ut);
    const near = (r, pred) => { let b = null, bd = r; for (const e of enemies) { if (!e.alive || !pred(e)) continue; const d = Math.hypot(e.x - p.x, e.z - p.z); if (d < bd) { bd = d; b = e; } } return b; };
    const counterT = pressed.has('dodge') && !busy ? near(2.6 * 1.1, e => e.state === 'windup' && e.st > e.T.windup * .4) : null;
    const throwT = pressed.has('shove') && !busy ? near(1.7, e => e.y < .3 && ((e.state === 'stagger' && (!e.T.poise || e.hp < e.T.hp * .4)) || (!e.T.poise && e.state !== 'windup'))) : null;
    const finishT = pressed.has('atk') && !busy ? near(2.1, e => e.state === 'stagger' && e.hp <= 16) : null;
    // three moves that ride on the same buttons, picked by what's in front of her (close, fast, never fair):
    // a charging boss + DODGE = reversal; a shove at someone with a wall behind them = wall slam; a counter on an armed one = disarm
    const revT = pressed.has('dodge') && !busy ? near(REV.reach, chargeAtHer) : null;
    const wallT = !revT && pressed.has('shove') && !busy ? near(1.9, e => e.y < .3 && (!e.T.poise || e.state === 'stagger') && (e === strikeTarget() || Math.abs(angDiff(aimYaw, Math.atan2(e.x - p.x, e.z - p.z))) < .9) && wallBehind(e)) : null;
    if (face && !strikeTarget() && (pressed.has('atk') || pressed.has('shove')) && !busy) p.yaw = aimYaw; // nobody in reach: the blow (or the crate she shoves) goes where the stick points, not at the man across the room
    if (revT) { p.target = revT; p.special = 'reversal'; startAction('counter', revT); p.inv = .6; }
    else if (counterT) { p.target = counterT; if (['bar', 'gun'].includes(counterT.T.weapon) && !counterT.disarmed) p.special = 'disarm'; startAction('counter', counterT); p.inv = .45; }
    else if (wallT) { p.target = wallT; p.special = 'wallslam'; startAction('throw', wallT); }
    else if (throwT) { p.target = throwT; startAction('throw', throwT); }
    else if (finishT) { p.target = finishT; startAction('takedown', finishT); }
    else if (pressed.has('shove') && !busy && SAVE.grapple && HB && (() => { const g = near(7.5, e => e.y < .3 && Math.hypot(e.x - p.x, e.z - p.z) > 2.2 && Math.abs(angDiff(aimYaw, Math.atan2(e.x - p.x, e.z - p.z))) < .8 && (!e.T.poise || e.state === 'stagger')); if (g) { p.target = g; startAction('grapple', g); } return !!g; })()) { }
    else if (pressed.has('dodge') && dodgeNow) {
      p.state = 'dodge'; p.st = 0; p.lunge = 0; p.dur = m > .1 ? .46 : .38; p.rolling = m > .1; p.inv = skillHas('ghost') ? .48 : .34; SFX.swing(); after(() => puff(player.x, .05, player.z, DUST, 2, .6, .7, .4), 220);
      /* away from the one she's facing it's a leap back with her guard up and her eyes on him; any other way she turns into a roll as she dives (the turn is eased below) */
      const dx = m > .1 ? mx : -Math.sin(p.yaw), dz = m > .1 ? mz : -Math.cos(p.yaw), to = Math.atan2(dx, dz); if (p.face && Math.abs(angDiff(p.yaw, to)) > TMOVE.face.hop) p.rolling = false;
      p.vx = dx * (SAVE.boots && HB ? 15 : 11); p.vz = dz * (SAVE.boots && HB ? 15 : 11); p.rollYaw = to;
    } else if (pressed.has('use') && ut && !busy) doUse(ut);
    else if (pressed.has('use') && !ut && !busy && HB && HBS.carried.length) haulDrop();
    else if (pressed.has('shove') && (!busy || (p.st > p.dur * .7 && p.state !== 'dodge'))) startAction('shove');
    else if (pressed.has('atk')) {
      if (!busy && p.sprinting && (p.sprintT || 0) > .7) { // a strike thrown from a sprint: a running knee, all her weight in it
        p.runHit = true; p.combo = 2; startAction('knee'); after(() => bark('runknee', .4), 700); if (!G.runHint) { G.runHint = true; hint('Running knee · a strike thrown from a sprint hits harder', 3.5); } }
      else if (!busy) { p.combo = (G.t - p.comboT < .45) ? (p.combo + 1) % 3 : 0; startAction(['jab', 'cross', 'knee'][p.combo]); }
      else if (['jab', 'cross'].includes(p.state)) p.buffer = true;
    }
  }
  pressed.clear();
  holdStep(p, dt); // the moves on one man: she closes to arm's length and carries him with her (16b)
  if (ACTIONS[p.state]) {
    const A = ACTIONS[p.state]; lungeStep(dt);
    if (!p.hitDone && p.st >= A.hit) { p.hitDone = true; resolveHit(p.state); }
    // a jab or cross that landed can be followed as soon as it has struck (about two thirds through); one that missed plays out in full
    if (p.buffer && (p.state === 'jab' || p.state === 'cross') && p.hitDone && p.landed && p.st >= Math.max(A.hit + .09, p.dur * .65)) { const was = p.state; p.buffer = false; p.comboT = G.t; p.combo = was === 'jab' ? 1 : 2; startAction(was === 'jab' ? 'cross' : 'knee'); }
    else if (p.st >= p.dur) { const was = p.state; p.state = 'idle'; p.comboT = G.t;
      if (p.buffer && (was === 'jab' || was === 'cross')) { p.buffer = false; p.combo = was === 'jab' ? 1 : 2; startAction(was === 'jab' ? 'cross' : 'knee'); } else p.buffer = false; }
  } else if (['dodge', 'hit', 'use', 'skid', 'pant', 'getup'].includes(p.state) && p.st >= p.dur) { p.state = 'idle'; p.rolling = false; }
  if (!ACTIONS[p.state]) p.lunge = 0;
  // locomotion
  const free = !['ragdoll', 'getup', 'vault', 'skid', 'pant', 'jab', 'cross', 'knee', 'shove', 'throw', 'counter', 'takedown', 'heavy', 'grapple', 'dodge', 'hit', 'use', 'down'].includes(p.state);
  const brace = G.zeroG || G.burn;
  const maxSp = brace ? 2.2 : (HB ? 4.4 * (1 - .4 * Math.min(1, HBS.load / haulCap())) : 5.2) * (G.slow || 1) * (p.state === 'charging' ? .35 : 1) * (inCombat && !G.sprintHeld ? TMOVE.guardPace : 1); // in a fight she moves at fight pace: footwork, not a jog
  // gaits (from Greybox): jog by default; SPRINT builds speed for two seconds and leans her in; reverse at a sprint and she skids
  const wantSprint = G.sprintHeld && free && m > .5 && p.state !== 'charging' && !brace && !p.vault;
  p.sprintT = wantSprint ? Math.min(2.5, (p.sprintT || 0) + dt) : Math.max(0, (p.sprintT || 0) - dt * 3);
  p.runAcc = wantSprint ? (p.runAcc || 0) + dt : Math.max(0, (p.runAcc || 0) - dt * .4);
  const sk = clamp(p.sprintT / 2, 0, 1), topSp = wantSprint ? maxSp * lerp(1.3, 1.55, sk) : maxSp * (m > .08 ? tenderFacePace(p, mx, mz) : 1);
  if (free && p.speed > maxSp * 1.12 && m > .5 && (mx * p.vx + mz * p.vz) / (p.speed || 1) < -.3) { p.state = 'skid'; p.st = 0; p.dur = .38; p.sprintT = 0; SFX.skid(); }
  if (free && p.speed < 1 && p.runAcc > (HB ? 3 : 4.5) && !inCombat) { p.state = 'pant'; p.st = 0; p.dur = 1.5; p.runAcc = 0; if (HB && !G.pantQuip) { G.pantQuip = true; say('One point one g. Every sprint sends me a bill.'); } }
  p.sprinting = wantSprint;
  if (p.vault) { // over it: hands on top, legs swung to the side
    const v = p.vault; v.t += dt; const k = clamp(v.t / v.dur, 0, 1);
    p.x = lerp(v.fx, v.tx, k); p.z = lerp(v.fz, v.tz, k); v.s = k * v.D; p.visY = v.y = tenderVaultY(v); p.yaw += angDiff(p.yaw, Math.atan2(v.dx, v.dz)) * (1 - Math.exp(-22 * dt));
    if (k >= 1) { p.vault = null; p.vaultOff = .2; p.visY = 0; p.state = 'idle'; p.vx = v.dx * v.sp * .9; p.vz = v.dz * v.sp * .9; }
  }
  else if (free && m > .08) {
    p.vx = damp(p.vx, mx * topSp * m, wantSprint ? 6 : 14, dt); p.vz = damp(p.vz, mz * topSp * m, wantSprint ? 6 : 14, dt);
    if (!face || wantSprint) { if (G.t < (p.faceOff || 0)) tenderTurn(p, Math.atan2(mx, mz), dt); else p.yaw += angDiff(p.yaw, Math.atan2(mx, mz)) * (1 - Math.exp(-14 * dt)); } // she faces where she goes; in a fight, below a sprint, she faces him (just below)
    if (G.t - lastLook > 1.2 && !inCombat) camYaw += angDiff(camYaw, Math.atan2(-mx, -mz)) * (1 - Math.exp(-.9 * dt)) * clamp(iy, 0, 1);
  } else if (!p.vault && G.t < (p.lungeUntil || 0) && ACTIONS[p.state]) { /* stepping in: the lunge carries until the blow lands */ }
  else if (!p.vault) { if (p.lungeUntil && G.t >= p.lungeUntil) { p.lungeUntil = 0; p.vx *= .25; p.vz *= .25; } const fr = p.state === 'dodge' ? 4 : p.state === 'skid' ? 7 : 10; p.vx = damp(p.vx, 0, fr, dt); p.vz = damp(p.vz, 0, fr, dt); if (p.state === 'skid') p.yaw = Math.atan2(p.vx, p.vz) || p.yaw; }
  if (face && !wantSprint && !p.vault && (free || (p.state === 'dodge' && (!p.rolling || p.st > p.dur * TMOVE.roll.to)))) { tenderTurn(p, Math.atan2(face.x - p.x, face.z - p.z), dt); p.faceOff = G.t + .4; }
  else if (p.state === 'dodge' && p.rolling) p.yaw += angDiff(p.yaw, p.rollYaw) * (1 - Math.exp(-32 * dt)); // into the roll: turned by the time her hands are down
  /* in a fight the camera keeps the one about to hit her in view (winding up close by, or charging), else the nearest: a telegraph off-screen can't be read. A gunner's aim line reaches her wherever he is, so it doesn't swing the camera */
  if (inCombat && G.t - lastLook > 1.5 && !G.cut) { let ne = null, nd = 9, th = null, tdist = 6; for (const e of enemies) { if (!e.alive) continue; const d = Math.hypot(e.x - p.x, e.z - p.z); if (d < nd) { nd = d; ne = e; } if (d < tdist && (e.state === 'windup' || e.charging || e.chg)) { tdist = d; th = e; } }
    const fe = th || ne, lim = th ? .7 : .9; if (fe) { const off = angDiff(camYaw, Math.atan2(-(fe.x - p.x), -(fe.z - p.z))); if (Math.abs(off) > lim) camYaw += Math.sign(off) * (Math.abs(off) - lim) * (1 - Math.exp(-(th ? 3.5 : 2.2) * dt)); } }
  // run at low, thin cover and you vault it (Greybox's rule: 0.35 to 1.25 m tall, up to 1.6 m deep; a little higher here)
  // (squared up to someone and going sideways or back, she stops against it instead)
  if (free && !p.vault && Math.hypot(p.vx, p.vz) > 3.4 && m > .5 && (!face || wantSprint || Math.abs(angDiff(p.yaw, Math.atan2(mx, mz))) < 1)) {
    const R = .38, room = TMOVE.vault.room, off = room - R + TMOVE.vault.ahead * Math.hypot(p.vx, p.vz);
    for (const b of blockers) {
      if (!b.y1 || b.on === false) continue;
      const nx0 = clamp(p.x, b.x0, b.x1), nz0 = clamp(p.z, b.z0, b.z1), ox = p.x - nx0, oz = p.z - nz0, d = Math.hypot(ox, oz);
      if (d > R + off || d < 1e-4) continue;
      const nx = Math.abs(ox) >= Math.abs(oz) ? Math.sign(ox) : 0, nz = nx ? 0 : Math.sign(oz);
      if (mx * nx + mz * nz > -.6) continue;
      const depth = nx ? b.x1 - b.x0 : b.z1 - b.z0; if (b.y1 < .35 || b.y1 > 1.35 || depth > 1.6) continue;
      const lx = nx0 - nx * (depth + room), lz = nz0 - nz * (depth + room); if (!inWalk(lx, lz, R)) continue;
      const sp = Math.hypot(p.vx, p.vz);
      bark('vault', .3); const D = d + depth + room; p.vault = { fx: p.x, fz: p.z, tx: lx, tz: lz, top: b.y1, sp, dx: -nx, dz: -nz, t: 0, s: 0, y: 0, s0: d, s1: d + depth, D, dur: clamp(D / sp, .4, .8) };
      p.state = 'vault'; p.st = 0; SFX.swing();
      if (!G.vaultQuip) { G.vaultQuip = true; hint('Run at low cover to vault it', 3); }
      break;
    }
  }
  if (!p.vault) p.visY = p.state === 'dodge' && !p.rolling ? .1 * Math.sin(Math.PI * clamp((p.st / p.dur - .1) / .55, 0, 1)) : 0; // the leap back clears the floor
  const sp0 = Math.hypot(p.vx, p.vz), bx = p.x, bz = p.z;
  const hitW = p.vault ? false : moveCircle(p, p.vx * dt, p.vz * dt, .38);
  // into a wall too fast: stagger, or flat on your back at a full sprint (Greybox's bonk and knockdown)
  if (hitW && free && sp0 > maxSp * 1.1 && Math.hypot(p.x - bx, p.z - bz) < sp0 * dt * .35) {
    if (sp0 > maxSp * 1.42) playerKnockdown(-p.vx * .35, -p.vz * .35);
    else { p.state = 'hit'; p.st = 0; p.dur = .6; p.vx *= -.35; p.vz *= -.35; SFX.clang(); shake(.15); p.sprintT = 0; }
  }
  // push out of enemies
  for (const e of enemies) { if (e.down || e.y > .6 || p.hold && p.hold.t === e) continue; const dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz), r = .7 * (e.T.scale || 1); if (d < r && d > .001) moveCircle(p, dx / d * (r - d) * .5, dz / d * (r - d) * .5, .38); }
  for (const c of crates) { const dx = p.x - c.x, dz = p.z - c.z, r = c.s / 2 + .38;
    // in a doorway she shoulders a loose crate along instead of being stopped by it (one wedged in a hatch can't seal the way on)
    if (OX && Math.abs(dx) < r && Math.abs(dz) < r && c.y < .5 && Object.values(doors).some(d => Math.abs(c.x) < 1.3 + c.s / 2 && Math.abs(c.z - d.z) < 1.4 + c.s / 2)) { c.vx = -dx * 7; c.vz = -dz * 7; continue; }
    if (Math.abs(dx) < r && Math.abs(dz) < r && c.y < .5) { if (r - Math.abs(dx) < r - Math.abs(dz)) moveCircle(p, Math.sign(dx) * (r - Math.abs(dx)), 0, .38); else moveCircle(p, 0, Math.sign(dz) * (r - Math.abs(dz)), .38); p.leanC = c; } }
  // never boxed in: lean on a crate that isn't letting her through for half a second and she shoulders it aside
  { const moved = Math.hypot(p.x - (p.lwx ?? p.x), p.z - (p.lwz ?? p.z)); p.lwx = p.x; p.lwz = p.z;
    if (p.leanC && m > .5 && moved < dt * 1.2) { p.leanT = (p.leanT || 0) + dt; if (p.leanT > .5) { const c = p.leanC, dx = c.x - p.x, dz = c.z - p.z, d = Math.hypot(dx, dz) || 1; c.vx = dx / d * 5; c.vz = dz / d * 5; p.leanT = 0; SFX.clang && SFX.clang(); } } else p.leanT = Math.max(0, (p.leanT || 0) - dt * 2);
    p.leanC = null; }
  p.speed = Math.hypot(p.vx, p.vz);
  p.phase += dt * tenderStepRate(p.speed); // her own stride (08b): the feet stay where she puts them
  G.inAcid = POOLS.length && inPool(p.x, p.z);
  if (POOLS.length && p.state !== 'dodge' && p.state !== 'down' && inPool(p.x, p.z)) { p.hp -= 9 * dt; player.h.reg.acid = Math.min(.35, (player.h.reg.acid || 0) + dt * .25); p.lastHurt = G.t; if (p.hp <= 0) { p.hp = 0; playerDown(); }
    if (!G.poolHint) { G.poolHint = true; hint('Acid · get out of it · knock them into it instead', 4); } }
  if (G.t - p.lastHurt > 5 && p.hp < 100 && p.state !== 'down') p.hp = Math.min(100, p.hp + (HB && (SAVE.tug || {}).medbay ? 12 : 7) * dt);
  // pose
  const guard = inCombat;
  let st = p.state; if (st === 'idle' && brace) st = 'brace'; if (st === 'run') st = 'idle';
  const mv = tenderMoveTick(p, dt, { free, inCombat }); // sprint build, the stop, the turn: her movement layer (08b) reads these
  const tgt = poseFor({ tender: true, state: st, t: G.t, phase: p.phase, speed: free || st === 'charging' ? Math.min(p.speed, 5.5) : 0, guard, k: p.dur ? clamp(p.st / p.dur, 0, 1) : 0, mv });
  p.lastYaw = p.yaw;
  const look = p.face || nearestEnemy(9, Math.PI); if (look && free) tgt.head[1] += clamp(angDiff(p.yaw, Math.atan2(look.x - p.x, look.z - p.z)), -1.1, 1.1) * .8;
  tenderManner(tgt, p, dt, { free, inCombat, m }); voiceTick(); if (st === 'getup') getupPose(p, tgt, dt);
  tenderPlant(p, tgt, dt); // the feet are where she put them (08b)
  p.h.pose(tgt, ACTIONS[p.state] || p.state === 'dodge' ? 30 : (free && p.speed > .3) || p.state === 'skid' || p.state === 'vault' ? TMOVE.blend : 12, dt);
  p.root.position.set(p.x, p.visY || 0, p.z); p.root.rotation.y = p.yaw;
  if (p.state === 'down') { p.tilt.rotation.x = damp(p.tilt.rotation.x, -1.45, 6, dt); p.tilt.position.y = damp(p.tilt.position.y, .2, 6, dt); }
  else if (p.state === 'dodge' && p.rolling) tenderRollFloor(p, tmS(TMOVE.roll.from, TMOVE.roll.to, p.st / p.dur) * Math.PI * 2, p.st / p.dur); // over her hips, the deck under her (08b)
  else if (p.state === 'getup') getupFloor(p); // off her back or her face, never through the deck (16b)
  else { p.tilt.rotation.x = p.tilt.rotation.y = 0; p.tilt.rotation.z = damp(p.tilt.rotation.z, tenderBank(p), 10, dt); p.tilt.position.set(0, 0, 0); if (p.vaultOff > 0 || p.vault && p.vault.s > p.vault.s1) { p.vaultOff -= dt; p.tilt.position.y = tenderLandLift(p) / p.h.scale; } p.soleT = ACTIONS[p.state] ? .35 : (p.soleT || 0) - dt; if (p.soleT > 0 && !(p.mv.feet && p.mv.feet.on)) shoesOnDeck(p); /* 16b: through the move, and while she straightens up after it */ }
  playerLight.position.set(p.x - Math.sin(camYaw) * 1.4, 2.6, p.z - Math.cos(camYaw) * 1.4);
  const tg = G.phase === 'play' && !G.cut ? strikeTarget() : null; /* the same choice her next strike makes */
  tgtRing.visible = !!tg; if (tg) { tgtRing.position.set(tg.x, .05 + tg.y, tg.z); tgtRing.scale.setScalar(tg.T.scale || 1); tgtRing.material.opacity = .35 + .2 * Math.sin(G.t * 6); }
}

// ---------------------------------------------------------------- Tender's manner: how she stands, listens, talks and carries herself
// A layer over the pose the game has already chosen (idle, walk, fight), blended on top just before it's applied.
// Nothing here changes what she can do; it's who she is while she does it.
//   standing still   fidgets, one at a time: her father's check (hand to the clip at her hip), a rolled shoulder, arms
//                    folded with her weight on one hip, a slow look round the room, knuckles rubbed after a fight,
//                    hands on her hips, the filter gauge on her wrist, a hand to her neck, weight onto the other leg
//   someone speaks   she turns her head to them and listens, weight shifted, chin a little down
//   a radio voice    two fingers to her ear, head tipped, eyes off to one side
//   she speaks       her hands talk: small, clipped gestures, a nod on the stress. She's from the Vaults; she talks with her hands
//   her own thoughts (narration) she goes inward: head down a few degrees, still
//   moving           leans into a start and back into a stop; her head leads a turn; a slow stick is a walk, not a slow jog
//   something near   glances at whatever she could use or look at
//   hurt             under a third health she guards her ribs and carries one shoulder low
const MANNER = { w: {}, fid: null, next: 4, lastSp: 0, acc: 0, gest: 0, lineT: -9, still: 0 };
const _mix = (a, b, w) => { a[0] += (b[0] - a[0]) * w; a[1] += (b[1] - a[1]) * w; a[2] += (b[2] - a[2]) * w; };
const _ease = k => k * k * (3 - 2 * k);
// the fidgets: each returns the pose pieces it wants at progress k (0..1)
const FIDGETS = {
  line(t, k) { const reach = Math.min(1, k * 4) * Math.min(1, (1 - k) * 4), tug = Math.sin(k * Math.PI * 6) * .06 * reach; // hands, clip, breath
    return { rArm: [-.2 + tug, 0, .2], rFore: [-1.1 - tug, 0, 1], rWrist: [.2, 0, .3], head: [.32 * reach, .28 * reach, 0], spine: [.06, .1 * reach, 0], lArm: [-.1, 0, .16], rGrip: [.6, .2, .6] }; },
  shoulder(t, k) { const r = Math.sin(k * Math.PI * 2); return { lClavX: 1, lArm: [-.1 + r * .25, 0, .22 + Math.abs(r) * .12], head: [-.08, -.2 * Math.sin(k * Math.PI), .16 * r], spine: [0, 0, -.05 * r], chest: [-.05 * Math.abs(r), 0, 0] }; },
  fold(t, k) { return { lArm: [-.3, -1.2, .05], rArm: [-.3, 1.2, -.05], lFore: [-1.6, 0, 0], rFore: [-1.7, 0, 0], spine: [-.03, 0, .06], head: [.04, Math.sin(t * .5) * .12, -.05], lLeg: [0, 0, .09], rLeg: [.05, 0, -.02], rKnee: [.16, 0, 0], crouch: .012, lGrip: [.4, .1, .4], rGrip: [.4, .1, .4] }; },
  look(t, k) { const a = Math.sin(k * Math.PI * 2) * .75; return { head: [-.06, a, 0], spine: [0, a * .22, 0], chest: [0, a * .15, 0] }; },
  knuckles(t, k) { const r = Math.sin(t * 7) * .08; return { lArm: [-.42, 0, -.3], rArm: [-.4, 0, .32], lFore: [-1.45, 0, 0], rFore: [-1.5 + r, 0, 0], rWrist: [.1, r * 3, .2], head: [.28, .05, 0], spine: [.08, 0, 0], lGrip: [.9, .1, .9], rGrip: [.3, .3, .3] }; },
  hips(t, k) { const sw = Math.sin(t * .6) * .03; return { lArm: [.3, 0, .7], rArm: [.3, 0, -.7], lFore: [-1.3, 0, -1.2], rFore: [-1.3, 0, 1.2], spine: [-.05, 0, sw], chest: [-.04, 0, 0], head: [-.05, Math.sin(k * Math.PI * 2) * .3, 0], lLeg: [0, 0, .06], rLeg: [0, 0, -.06] }; }, /* hands on her hips, taking the room in */
  gauge(t, k) { const tap = Math.max(0, Math.sin(k * Math.PI * 8)) * (k > .3 && k < .7 ? .12 : 0); /* the filter gauge on her left wrist: look, tap it twice, believe it */
    return { lArm: [-.5, 0, -.25], lFore: [-1.7, 0, 0], lWrist: [0, .6, 0], head: [.35, .2, 0], spine: [.05, 0, 0], rArm: [-.45, 0, .35], rFore: [-1.6 - tap, 0, 0], rGrip: [.2, .6, .7] }; },
  neck(t, k) { const r = Math.sin(t * 3.2) * .07; return { lArm: [-.35, 0, .3], lFore: [-2.6 + r, 0, 0], lWrist: [.2, 0, r * 2], head: [.26, .1 + r * .6, -.12], spine: [.04, 0, -.03], lGrip: [.5, .2, .5] }; }, /* a hand to the back of her neck, head rolled into it */
  settle(t, k) { const s = Math.sin(k * Math.PI); return { spine: [0, 0, .07 * s], chest: [0, 0, -.03 * s], lLeg: [0, 0, .1 * s], rLeg: [.06 * s, 0, 0], rKnee: [.2 * s, 0, 0], head: [0, 0, -.05 * s], crouch: .015 * s }; }, /* weight onto the other leg */
};
const FID_LEN = { line: 2.6, shoulder: 2.2, fold: 6.5, look: 3.2, knuckles: 2.8, hips: 5.5, gauge: 3.4, neck: 3, settle: 4 };
function mannerSpeaker() { // who's talking, and where they are, if they're in the room
  if (typeof capCur === 'undefined' || !capCur) return null; const who = capCur.who || '';
  if (!who) return { inner: true }; const radio = /~$/.test(who), name = who.replace(/[~!]$/, '');
  if (name === 'TENDER') return { self: true }; if (radio) return { radio: true };
  let at = allies.find(a => a.name === name && a.h.root.visible);
  if (!at && typeof CREW !== 'undefined' && CREW[name] && CREW[name].h) at = CREW[name];
  if (!at) { let bd = 7; for (const e of enemies) { if (!e.alive) continue; const d = Math.hypot(e.x - player.x, e.z - player.z); if (d < bd && (e.name === name || name === 'HIJACKER' || name === 'CREW')) { bd = d; at = e; } } }
  return { other: true, at };
}
function tenderManner(tgt, p, dt, s) { // s: { free, inCombat, moving, m }
  const M_ = MANNER, W = M_.w, sp = mannerSpeaker(), calm = s.free && !s.inCombat && p.state === 'idle' && !G.zeroG && !G.burn;
  const still = calm && p.speed < .25 && s.m < .1; M_.still = still ? M_.still + dt : 0;
  const want = { self: sp && sp.self && calm ? 1 : 0, listen: sp && sp.other && calm ? 1 : 0, radio: sp && sp.radio && calm && still ? 1 : 0, inner: sp && sp.inner && calm && still ? 1 : 0, hurt: p.hp < 34 && p.state !== 'down' ? 1 : 0, fid: 0 };
  // ---- fidgets: only when she's been standing a while and nobody's talking
  if (still && !sp && M_.still > 2.5) { M_.next -= dt;
    if (!M_.fid && M_.next <= 0) { const pool = ['line', 'shoulder', 'look', 'fold', 'settle', 'hips', 'neck', 'settle', 'look']; pool.push('gauge'); if (HB) pool.push('gauge', 'gauge'); /* on the surface the filter is the clock */ if (M_.still > 40) pool.push('fold', 'hips', 'neck'); /* a long wait wears on her */ if (G.t - M_.lineT < 20) pool.push('knuckles', 'knuckles');
      let k = pool[(Math.random() * pool.length) | 0]; if (M_.forceLine) { k = 'line'; M_.forceLine = false; } else if (k === M_.lastFid) k = pool[(pool.indexOf(k) + 1) % pool.length]; M_.fid = { k, t: 0 }; M_.lastFid = k; } }
  if (M_.fid && (!still || sp)) M_.fid.t = Math.max(M_.fid.t, FID_LEN[M_.fid.k] - .35); // cut it short, gracefully
  if (M_.fid) { M_.fid.t += dt; const L = FID_LEN[M_.fid.k], k = M_.fid.t / L; if (k >= 1) { M_.fid = null; M_.next = 3.5 + Math.random() * 5; } else want.fid = Math.min(1, k * 5) * Math.min(1, (1 - k) * 5); }
  for (const key in want) W[key] = (W[key] || 0) + (want[key] - (W[key] || 0)) * Math.min(1, dt * (want[key] > (W[key] || 0) ? 6 : 8));
  const t = G.t, put = (f, w) => { for (const key in f) { if (key === 'crouch') tgt.crouch += (f.crouch - tgt.crouch) * w; else if (key === 'lClavX') { } else if (tgt[key]) _mix(tgt[key], f[key], w); } };
  if (M_.fid && W.fid > .01) put(FIDGETS[M_.fid.k](t, M_.fid.t / FID_LEN[M_.fid.k]), _ease(W.fid));
  // ---- someone in the room is speaking: look at them, listen
  if (W.listen > .01) { const w = _ease(W.listen); let yaw = 0;
    if (sp && sp.at) { yaw = clamp(angDiff(p.yaw, Math.atan2(sp.at.x - p.x, sp.at.z - p.z)), -1.25, 1.25); M_.lastYawTo = yaw; } else yaw = M_.lastYawTo || 0;
    tgt.head[1] += (yaw * .72 - tgt.head[1]) * w; tgt.head[0] += .05 * w; tgt.head[2] += Math.sign(yaw || 1) * -.06 * w; tgt.spine[1] += yaw * .16 * w; tgt.spine[2] += .03 * w; tgt.rKnee[0] += .1 * w; tgt.lLeg[2] += .04 * w; }
  // ---- a voice on the radio: fingers to her ear
  if (W.radio > .01) { const w = _ease(W.radio); put({ rArm: [-.35, 0, -.3], rFore: [-2.5, 0, 0], rWrist: [.1, 0, -.3], head: [.1, -.22, .14], rGrip: [.75, .2, .2] }, w); }
  // ---- her own thoughts: inward
  if (W.inner > .01) { const w = _ease(W.inner) * (1 - W.fid); tgt.head[0] += .11 * w; tgt.spine[0] += .02 * w; }
  // ---- she speaks: her hands do too
  if (W.self > .01) { const w = _ease(W.self), beat = Math.sin(t * 5.2), b2 = Math.sin(t * 3.1 + 1), open = .5 + .5 * Math.sin(t * 1.3);
    put({ rArm: [-.42 - beat * .08, 0, -.2 - open * .12], rFore: [-1.35 - beat * .22, 0, 0], rWrist: [-.1, b2 * .35, .25 * open], rGrip: [.25 + open * .3, .5, .2] }, w * (still ? 1 : .45));
    put({ lArm: [-.2 - b2 * .05, 0, .2], lFore: [-.7 - b2 * .15, 0, 0], lWrist: [.05, 0, -.15 * open] }, w * (still ? .7 : .2));
    tgt.head[0] += (Math.max(0, beat) * .07 - .02) * w; tgt.head[2] += b2 * .04 * w; tgt.spine[0] += -.03 * w;
    if (sp && M_.lastYawTo) tgt.head[1] += (M_.lastYawTo * .5 - tgt.head[1]) * w * .6; } // she talks to whoever spoke last
  // ---- moving: lean with the acceleration, head into the turn
  const acc = (p.speed - M_.lastSp) / Math.max(dt, 1e-3); M_.lastSp = p.speed; M_.acc += (clamp(acc, -18, 18) - M_.acc) * Math.min(1, dt * 7);
  if (s.free && p.state === 'idle') { const fw = p.face && p.mv && p.mv.dz !== undefined ? p.mv.dz : 1; tgt.spine[0] += M_.acc * .011 * fw; tgt.head[0] -= M_.acc * .005 * fw; /* fw: squared up to someone, she may be going backwards */
    /* the walk itself (arms, stride) is the movement layer's now (08b) */
    if (p.speed > 1 && !p.face) { const turn = clamp(angDiff(p.yaw, Math.atan2(p.wishX || 0, p.wishZ || 0)), -.9, .9) * (p.wishM > .3 ? 1 : 0); tgt.head[1] += turn * .5; } }
  // ---- something she could use is close: a glance at it
  if (calm && !sp && !M_.fid && typeof useTarget === 'function') { const u = useTarget(); if (u && Number.isFinite(u.x)) { const yaw = clamp(angDiff(p.yaw, Math.atan2(u.x - p.x, u.z - p.z)), -1.1, 1.1); W.glance = (W.glance || 0) + (1 - (W.glance || 0)) * Math.min(1, dt * 5); tgt.head[1] += (yaw * .7 - tgt.head[1]) * W.glance; tgt.head[0] += .12 * W.glance; } else W.glance = (W.glance || 0) * Math.max(0, 1 - dt * 6); }
  // ---- hurt: an arm across the ribs, one shoulder low
  if (W.hurt > .01) { const w = _ease(W.hurt) * (ACTIONS[p.state] ? .15 : 1); put({ lArm: [-.3, 0, -.38], lFore: [-1.5, 0, 0] }, w * .85); tgt.spine[0] += .14 * w; tgt.spine[2] += .07 * w; tgt.head[0] += .08 * w; tgt.crouch += .03 * w; }
}
// after a fight she checks her line: the next time she's still, that's the fidget she does first
function mannerAfterFight() { MANNER.lineT = G.t; MANNER.fid = null; MANNER.next = .6; MANNER.lastFid = 'look'; MANNER.forceLine = true; }
// ---------------------------------------------------------------- update: enemies, allies, crates, bolts
// how a group shares the floor. space: metres between two people of ordinary size; push, pushMax: how briskly they make room; start, stop: how fast a walk builds and dies (per second)
const CROWD = { space: .95, push: 7, pushMax: 3.2, start: 14, stop: 20 }; window.CROWD = CROWD;
function attackers() { return enemies.filter(e => e.alive && (e.state === 'windup' || e.state === 'strike' || e.state === 'aim')).length; }
function updateEnemy(e, dt) {
  e.st += dt; e.cd -= dt; e.wake -= dt;
  const TG_ = e.alive ? enemyTarget(e) : { x: player.x, z: player.z, ally: null }, dx = TG_.x - e.x, dz = TG_.z - e.z, d = Math.hypot(dx, dz), toP = Math.atan2(dx, dz), T = e.T;
  let sp = 0, mvA = toP;
  // physics: knockback arcs, gravity, walls
  const grounded = e.y <= 0 && e.vy <= 0;
  if (SPINC && (!grounded || e.thrown)) { const ax = SPINC * e.vy, ay = -SPINC * e.vx; e.vx += ax * dt; if (!grounded) e.vy += ay * dt; // the spin: see SPINC
    if (e.thrown && !G.spinSaid && Math.abs(e.vx) > 7 && !grounded) { G.spinSaid = true; say(e.vx > 0 ? 'Spinward. The faster he goes that way, the more he weighs. The floor comes up to meet him.' : 'Antispinward, and he floats. Throw against the spin and the drum lets go of you a little.', 'Kids learn it with a ball. I learned it with people.'); } }
  if (!grounded || G.zeroG) { e.vy -= G.gravity * dt; e.y += e.vy * dt; if (G.zeroG) { e.vx *= Math.pow(.6, dt); e.vz *= Math.pow(.6, dt); } }
  if (e.y > ceilingAt(e.x, e.z) - 1.9 * (T.scale || 1)) { e.y = ceilingAt(e.x, e.z) - 1.9 * (T.scale || 1); e.vy = -Math.abs(e.vy) * .3; }
  if (e.y < 0) {
    const impact = -e.vy; e.y = 0; e.vy = 0;
    if (impact > 6 && G.burn) { damageEnemy(e, T.poise ? 70 : 55, 0, 0, 0, 'slam'); spark(e.x, .2, e.z, 0xff8a40, 14, 6); shake(.35); }
    else if (impact > 4) { spark(e.x, .1, e.z, 0xaaaaaa, 4, 3); puff(e.x, .05, e.z, DUST, 4, .8, .9, .5); }
    if (e.state === 'float') { e.state = e.alive ? 'stagger' : 'down'; e.st = 0; }
  }
  const spd = Math.hypot(e.vx, e.vz);
  if (spd > .01) {
    const wall = moveCircle(e, e.vx * dt, e.vz * dt, .36 * (T.scale || 1));
    if (wall && spd > 6 && e.charging) { e.chargeWall = true; }
    else if (wall && spd > 6) { damageEnemy(e, Math.round(spd * 2.2), -e.vx * .3, -e.vz * .3, 0, 'wall'); spark(e.x, 1 + e.y, e.z, 0xffffff, 10, 4); shake(.15); debris(e.x, 1 + e.y, e.z, 7); puff(e.x, 1 + e.y, e.z, DUST, 5, .8, 1, .3); smoke(e.x, 1.2, e.z, 2, .4, 1, 3); if (!G.wallQuip) { G.wallQuip = true; say('The wall does most of the work. I just introduce them.'); } e.vx *= -.2; e.vz *= -.2; }
    const fr = e.y > 0 || G.zeroG ? .5 : 9; e.vx = damp(e.vx, 0, fr, dt); e.vz = damp(e.vz, 0, fr, dt);
  }
  // burn while standing: crushed flat
  if (G.burn && e.alive && e.y === 0 && e.state !== 'down' && !e.burned) { e.burned = true; damageEnemy(e, T.poise ? 35 : 30, 0, 0, 0); if (e.alive) { e.state = 'stagger'; e.st = -.8; } }
  if (!e.alive) { e.state = 'down'; }
  else if (e.state === 'float') { e.yaw += e.spin * dt; }
  else if (e.wake > 0) { e.yaw = toP; }
  else if (e.state === 'stagger') { if (e.st > .4) { e.state = 'idle'; e.cd = Math.max(e.cd, .4); } }
  else if (e.state === 'windup') { e.yaw += angDiff(e.yaw, toP) * Math.min(1, dt * 6); if (e.st > T.windup) { e.state = 'strike'; e.st = 0; e.vx += Math.sin(e.yaw) * 4; e.vz += Math.cos(e.yaw) * 4; SFX.swing(); } }
  else if (e.state === 'strike') {
    if (!e.struck && e.st > .08) { e.struck = true; if (d < T.reach + .3 && yGap(e) < 1.7 && Math.abs(angDiff(e.yaw, toP)) < 1) { if (TG_.ally) allyHurt(TG_.ally, T.dmg); else hurtPlayer(T.dmg, dx / (d || 1), dz / (d || 1)); } }
    if (e.st > .35) { e.state = 'idle'; e.cd = rnd(1, 1.9) + (T.poise ? .6 : 0); e.struck = false; }
  }
  else if (e.state === 'aim') {
    e.yaw += angDiff(e.yaw, toP) * Math.min(1, dt * 5);
    if (!e.aimLine) { const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]); e.aimLine = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0xff2a1a, transparent: true, opacity: .8 })); scene.add(e.aimLine); }
    e.aimLine.visible = true; const pa = e.aimLine.geometry.attributes.position;
    pa.setXYZ(0, e.x + Math.sin(e.yaw) * .5, 1.35, e.z + Math.cos(e.yaw) * .5); pa.setXYZ(1, player.x, 1.1, player.z); pa.needsUpdate = true;
    e.aimLine.material.opacity = .3 + .5 * Math.abs(Math.sin(e.st * 20));
    if (e.st > .8) { e.aimLine.visible = false; if (T.net) fireNet(e); else fireBolt(e, player.x + player.vx * .15, 1.15, player.z + player.vz * .15); e.state = 'idle'; e.cd = rnd(1.6, 2.4); }
  }
  else if (T.runner && e.hasCase && e.state === 'idle' && !G.cut) { const r = runnerAI(e); sp = r.sp; mvA = r.a; e.yaw += angDiff(e.yaw, r.a) * Math.min(1, dt * 8); }
  else if (player.state !== 'down' && !G.cut) {
    // idle / approach
    e.yaw += angDiff(e.yaw, toP) * Math.min(1, dt * 5);
    if (T.ranged) {
      // gunners look for cover: the far side of something solid, five to eleven metres from her
      e.coverT = (e.coverT || 0) - dt;
      if (e.coverT <= 0) { e.coverT = 2.5; e.cover = null; let best = 1e9;
        for (const b of blockers) { if (b.on === false) continue; const bw = b.x1 - b.x0, bd = b.z1 - b.z0; if (bw > 5 || bd > 5) continue;
          const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, pd = Math.hypot(cx - player.x, cz - player.z); if (pd < 5 || pd > 11) continue;
          const ux = (cx - player.x) / pd, uz = (cz - player.z) / pd, px = cx + ux * (Math.max(bw, bd) / 2 + .7), pz = cz + uz * (Math.max(bw, bd) / 2 + .7);
          const ed = Math.hypot(px - e.x, pz - e.z); if (ed < best && ed < 9 && inWalk(px, pz, .4)) { best = ed; e.cover = { x: px, z: pz }; } } }
      const cd_ = e.cover ? Math.hypot(e.cover.x - e.x, e.cover.z - e.z) : 0;
      const want = e.cover && cd_ > .6 ? 2 : d < 5 ? -1 : d > 9 ? 1 : 0;
      if (want === 2 && d > 2.5) { sp = T.speed; mvA = Math.atan2(e.cover.x - e.x, e.cover.z - e.z); if (e.cd > 0) {} } else
      if (d < 1.9 && e.cd <= 0 && attackers() < 2) { e.state = 'windup'; e.st = 0; }
      else if (want && want !== 2) { sp = T.speed * want; }
      else if (e.cd <= 0 && attackers() < 2) { e.state = 'aim'; e.st = 0; }
      else { const s = Math.sin(G.t * .7 + e.x) > 0 ? 1 : -1; e.vx += Math.cos(toP) * s * dt * 3; e.vz -= Math.sin(toP) * s * dt * 3; }
    } else {
      const fm = familyMove(e, d, toP);
      if (fm) { sp = fm.sp; mvA = fm.a; }
      else if (d > T.reach * .85) { sp = T.speed;
        // spread out and come at her from the sides instead of in a queue
        if (d > 2.6 && e.flank) { const a = toP + Math.PI + e.flank, fx = player.x + Math.sin(a) * 1.9, fz = player.z + Math.cos(a) * 1.9; mvA = Math.atan2(fx - e.x, fz - e.z); } }
      else if (e.cd <= 0 && attackers() < 2) { e.state = 'windup'; e.st = 0; e.struck = false; }
      else if (d < 1.2) sp = -1.2;
    }
  }
  if (e.aimLine && e.state !== 'aim') e.aimLine.visible = false;
  // telegraph: visor flares red, weapon heats, a ring on the floor fills out to the reach of the swing
  const tele = e.alive && (e.state === 'windup' || e.state === 'aim') ? clamp(e.st / (e.state === 'aim' ? .8 : T.windup), 0, 1) : 0;
  if (e.alive) {
    e.h.visorMat.emissive.setHex(tele > 0 ? 0xff2a10 : T.visor);
    e.h.visorMat.emissiveIntensity = .3 + tele * 3.5 + (tele > .7 ? Math.abs(Math.sin(G.t * 30)) * 2 : 0);
    e.h.weaponMat.emissiveIntensity = tele * 3;
    if (tele > 0 && !e.warned) { e.warned = true; SFX.warn(T.poise); } else if (!tele) e.warned = false;
  } else e.h.weaponMat.emissiveIntensity = 0;
  const wr = e.h.warn;
  if (e.state === 'windup' && e.alive) { wr.visible = true; wr.scale.setScalar(T.reach * (.35 + .65 * tele) / (T.scale || 1)); wr.material.opacity = .45 + .5 * tele; }
  else wr.visible = false;
  // people have weight: the walk builds and dies over a few steps' worth of milliseconds instead of switching on and off, which was a shiver at the edge of reach
  { const go = e.alive && e.y === 0 && !G.zeroG, k = 1 - Math.exp(-(sp ? CROWD.start : CROWD.stop) * dt), off = !['idle', 'windup', 'strike', 'aim'].includes(e.state);
    if (off) e.mx = e.mz = 0; e.mx = (e.mx || 0) + (Math.sin(mvA) * sp - (e.mx || 0)) * k; e.mz = (e.mz || 0) + (Math.cos(mvA) * sp - (e.mz || 0)) * k;
    if (!go) { if (sp && e.y === 0) moveCircle(e, Math.sin(mvA) * sp * dt, Math.cos(mvA) * sp * dt, .36 * (T.scale || 1)); }
    else if (e.mx * e.mx + e.mz * e.mz > .0025) moveCircle(e, e.mx * dt, e.mz * dt, .36 * (T.scale || 1)); }
  // acid: anyone knocked into a pool burns
  if (e.alive && e.y < .2 && POOLS.length && inPool(e.x, e.z)) { e.acidT = (e.acidT || 0) - dt; if (e.acidT <= 0) { e.acidT = .3; damageEnemy(e, T.poise ? 4 : 6, 0, 0, .4, 'acid'); spark(e.x, .3, e.z, 0xd8ff40, 6, 2);
    if (!G.acidQuip) { G.acidQuip = true; say('The acid doesn\'t care whose side anyone is on. I find that restful.'); } } }
  // squads call it out once per fight
  if (e.alive && d < 10 && G.enc && G.callout !== G.enc && /rival|warden|poacher/.test(e.type) && enemies.filter(o => o.alive).length >= 3) {
    G.callout = G.enc; const who = e.type.startsWith('warden') ? 'WARDEN!' : e.type.startsWith('poacher') ? 'POACHER!' : 'CREW!';
    say(L(who, ['Spread out! Flank her!', 'Two on the left, two on the right. She can\'t watch both.', 'Get behind something, she throws people.'][(Math.random() * 3) | 0]));
  }
  e.speed = damp(e.speed || 0, Math.abs(sp), 8, dt); e.phase += dt * strideRate(e.speed);
  // thrown bodies bowl into other people
  if (e.thrown) {
    if (spd < 2.5) e.thrown = false;
    else for (const o of enemies) { if (o === e || !o.alive || o.y > 1) continue; if (Math.hypot(o.x - e.x, o.z - e.z) < .85) {
      damageEnemy(o, 20, e.vx * .7, e.vz * .7, 2.5, 'body'); damageEnemy(e, 8, 0, 0, 0); e.vx *= .35; e.vz *= .35; e.thrown = false; shake(.3);
      if (!G.bowlQuip) { G.bowlQuip = true; say('Two of them. One throw. I\'ll take it.'); } break; } }
  }
  // crates block the living
  if (e.alive && e.y < .5) for (const c of crates) { if (c.y > .5) continue; const cx = e.x - c.x, cz = e.z - c.z, r = c.s / 2 + .36; if (Math.abs(cx) < r && Math.abs(cz) < r) { if (r - Math.abs(cx) < r - Math.abs(cz)) moveCircle(e, Math.sign(cx) * (r - Math.abs(cx)), 0, .36); else moveCircle(e, 0, Math.sign(cz) * (r - Math.abs(cz)), .36); } }
  // separation
  if (e.alive) { let px = 0, pz = 0; const hold = e.state === 'windup' || e.state === 'strike' ? .25 : 1; /* nobody gets jostled out of a swing: the others make room */
    for (const o of enemies) { if (o === e || !o.alive || o.y > 1) continue; const ox = e.x - o.x, oz = e.z - o.z, od = Math.hypot(ox, oz), R = CROWD.space * ((T.scale || 1) + (o.T.scale || 1)) / 2; if (od < R && od > .001) { const f = (R - od) / od; px += ox * f; pz += oz * f; } }
    const pl = Math.hypot(px, pz); if (pl > .02) { const m = Math.min(CROWD.push * pl, CROWD.pushMax) * hold * dt / pl; moveCircle(e, px * m, pz * m, .36); } }
  // render
  e.h.root.position.set(e.x, e.y, e.z); e.h.root.rotation.y = e.yaw; hpBar(e);
  e.h.shadow.position.y = .015 - e.y; e.h.shadow.material.opacity = .35 / (1 + e.y);
  if (e.state === 'down') { e.h.tilt.rotation.x = damp(e.h.tilt.rotation.x, -1.5, 8, dt); e.h.tilt.position.y = damp(e.h.tilt.position.y, .2, 8, dt); }
  else if (e.state === 'float') { e.h.tilt.rotation.x += e.spin * dt * .7; }
  else { e.h.tilt.rotation.x = damp(e.h.tilt.rotation.x, 0, 8, dt); e.h.tilt.position.y = 0; }
  if (e.disarmed && e.h.wk) { e.h.wk = null; e.h.cast = { ...castLook(e.h), carry: 'hang', guard: 'gBrawl', atk: 'fist' }; } // his bar's gone: fists
  const chg = e.chg || (typeof HBS !== 'undefined' && HBS.boss === e ? HBS.chg : null); // a boss's charge (22, 34): coiled while the lane burns, then the run
  const ps = e.state === 'stagger' ? 'hit' : e.state === 'idle' && e.charging ? 'rush' : e.state === 'idle' && chg ? 'rushup' : e.state;
  const pk = ps === 'windup' ? e.st / T.windup : ps === 'strike' ? e.st / .35 : ps === 'aim' ? e.st / .8 : ps === 'rushup' ? chg.t / .85 : 0;
  if (ps === 'strike') { e.rec = 0; e.recShot = false; } else if (ps === 'aim') { e.rec = 0; e.recShot = true; } else if (ps === 'idle' || ps === 'rush') e.rec = (e.rec ?? 9) + dt; else e.rec = 9; // since the last swing or shot
  e.h.pose(poseFor({ state: ps, t: G.t, phase: e.phase, speed: e.speed, guard: d < 4, k: pk, since: e.rec, shot: e.recShot, h: e.h }), e.state === 'strike' ? 28 : 12, dt); hitReact(e, dt);
}
function updateAlly(a, dt) {
  if (a.down) { a.h.tilt.rotation.x = damp(a.h.tilt.rotation.x, -1.5, 7, dt); a.h.tilt.position.y = damp(a.h.tilt.position.y, .2, 7, dt); a.h.pose(poseFor({ state: 'down', t: G.t }), 8, dt); a.h.root.position.set(a.x, 0, a.z); return; }
  let sp = 0, state = 'idle', k = 0;
  if (a.static) { state = a.state; a.h.root.position.set(a.x, 0, a.z); a.h.root.rotation.y = a.yaw; a.h.pose(poseFor({ state, t: G.t, phase: 0, speed: 0, h: a.h }), 8, dt); return; }
  if (a.script) { sp = 0; }
  else if (a.name === 'LEDGER' && G.quillDown && enc.hold2.done) { // stays with Quill
    const q = allies.find(x => x.name === 'QUILL'); const tx = q.x + .9, tz = q.z - .3, d = Math.hypot(tx - a.x, tz - a.z);
    if (d > .3) { const ang = Math.atan2(tx - a.x, tz - a.z); a.yaw += angDiff(a.yaw, ang) * Math.min(1, dt * 6); sp = Math.min(4, d * 3); moveCircle(a, Math.sin(ang) * sp * dt, Math.cos(ang) * sp * dt, .35); } else { state = 'brace'; a.yaw += angDiff(a.yaw, Math.atan2(q.x - a.x, q.z - a.z)) * dt * 4; }
  } else {
    const [ox, oz] = a.follow, cy = Math.cos(player.yaw), sy = Math.sin(player.yaw);
    const tx = player.x - sy * oz + cy * ox, tz = player.z - cy * oz - sy * ox;
    const tgtE = a.noFight ? null : enemies.find(e => e.alive && Math.hypot(e.x - a.x, e.z - a.z) < 2.2);
    if (tgtE && !G.zeroG) {
      a.yaw += angDiff(a.yaw, Math.atan2(tgtE.x - a.x, tgtE.z - a.z)) * Math.min(1, dt * 8); a.cd -= dt;
      if (a.cd <= 0) { const lv = HB ? crewLvl(a.name) : 1; a.cd = rnd(1.1, 1.7) - .1 * (lv - 1); a.swing = .3; damageEnemy(tgtE, 4 + 3 * (lv - 1), Math.sin(a.yaw) * 2, Math.cos(a.yaw) * 2, .3); }
    } else {
      const d = Math.hypot(tx - a.x, tz - a.z);
      a.go = d > (a.go ? .3 : .7); /* set off once she's really gone, then come all the way: no shuffling on the spot */ if (a.go && inWalk(tx, tz, .3)) { const ang = Math.atan2(tx - a.x, tz - a.z); sp = Math.min(5.4, d * 2.5); a.yaw += angDiff(a.yaw, ang) * Math.min(1, dt * 8); moveCircle(a, Math.sin(ang) * sp * dt, Math.cos(ang) * sp * dt, .35); }
      else a.yaw += angDiff(a.yaw, player.yaw) * Math.min(1, dt * 3);
    }
    a.swing = Math.max(0, (a.swing || 0) - dt); if (a.swing > 0) { state = 'strike'; k = 1 - a.swing / .3; a.rec = 0; } else { a.rec = (a.rec ?? 9) + dt; if (tgtE && !G.zeroG && a.cd < .4) { state = 'windup'; k = 1 - a.cd / .4; } } // drawn back before it lands
  }
  // keep allies from passing closed doors: simple — they use inWalk too
  a.speed = damp(a.speed, sp, 8, dt); a.phase += dt * strideRate(a.speed);
  a.h.root.position.set(a.x, 0, a.z); a.h.root.rotation.y = a.yaw;
  a.h.pose(poseFor({ state, t: G.t + a.x, phase: a.phase, speed: a.speed, guard: enemies.some(e => e.alive && Math.hypot(e.x - a.x, e.z - a.z) < 5), k, since: a.rec, h: a.h }), 12, dt);
}
function updateCrates(dt) {
  for (const c of crates) {
    if (G.zeroG) { c.y += c.vy * dt; c.vy *= Math.pow(.7, dt); c.rot += dt * .6; }
    else if (c.y > 0 || c.vy > 0) { c.vy -= G.gravity * dt; c.y += c.vy * dt; if (c.y <= 0) { if (c.vy < -8) { shake(.15); SFX.clang(); puff(c.x, .05, c.z, DUST, 6, 1, 1.1, .4); } else if (c.vy < -3) puff(c.x, .05, c.z, DUST, 2, .7); c.y = 0; c.vy = 0; } }
    const sp = Math.hypot(c.vx, c.vz);
    // a crate never comes to rest in a doorway: if it settles in one, it slides clear, back into the room it came from
    if (OX && sp < .3 && c.y <= .01) for (const id in doors) { const d = doors[id]; if (Math.abs(c.x) < 1.3 + c.s / 2 && Math.abs(c.z - d.z) < .9 + c.s / 2) { const s = Math.sign(c.z - d.z) || 1; c.vz = s * 2.6; c.vx = (Math.sign(c.x) || 1) * .8; break; } }
    if (sp > .05) {
      const wall = moveCircle(c, c.vx * dt, c.vz * dt, c.s / 2);
      if (wall) { if (sp > 4) { SFX.clang(); spark(c.x, .5, c.z, 0xffffff, 6, 3); debris(c.x, .6, c.z, 4, 0x6a5a40); puff(c.x, .3, c.z, DUST, 3, .7); } c.vx *= -.25; c.vz *= -.25; }
      for (const e of enemies) {
        if (!e.alive || e.y > 1) continue; const dx = e.x - c.x, dz = e.z - c.z;
        if (Math.abs(dx) < c.s / 2 + .4 && Math.abs(dz) < c.s / 2 + .4 && sp > 3) {
          damageEnemy(e, Math.round(14 + sp * 1.6), c.vx * .8, c.vz * .8, 2.5, 'crate'); c.vx *= .35; c.vz *= .35;
          if (!G.crateQuip) { G.crateQuip = true; say('In half a g, a crate is just a punch waiting for somebody to throw it.'); }
        }
      }
      const fr = c.y > 0 || G.zeroG ? .3 : 3.2; c.vx = damp(c.vx, 0, fr, dt); c.vz = damp(c.vz, 0, fr, dt);
    }
    // burn: floating crates slam down on whoever is under them
    if (G.burn && c.y > .5) for (const e of enemies) if (e.alive && Math.hypot(e.x - c.x, e.z - c.z) < c.s * .8) { damageEnemy(e, 30, 0, 0, 0); }
    c.m.position.set(c.x, c.s / 2 + c.y, c.z); c.m.rotation.set(c.rot * .3, c.rot, 0);
    if (!G.zeroG) c.rot = damp(c.rot, Math.round(c.rot / (Math.PI / 2)) * (Math.PI / 2), 6, dt);
  }
}
function updateBolts(dt) {
  for (let i = bolts.length - 1; i >= 0; i--) {
    const b = bolts[i]; b.life -= dt; b.m.position.x += b.vx * dt; b.m.position.y += b.vy * dt; b.m.position.z += b.vz * dt;
    const p = b.m.position; let dead = b.life <= 0 || !inWalk(p.x, p.z, 0) || p.y < 0;
    if (!b.scripted && Math.hypot(p.x - player.x, p.z - player.z) < .45 && p.y > .2 && p.y < 1.9) {
      if (b.net) { if (player.state !== 'dodge') { dead = true; b.hitP = true; hurtPlayer(4, b.vx / 30, b.vz / 30); player.netT = G.t + 2.4; if (!player.netM) { player.netM = new THREE.Mesh(new THREE.SphereGeometry(.7, 10, 8), new THREE.MeshStandardMaterial({ color: 0x8a7a5a, roughness: 1, wireframe: true })); scene.add(player.netM); } if (!G.netQuip) { G.netQuip = true; say('A cargo net. It doesn\'t hurt. It\'s just humiliating.'); hint(`Netted: you're slow for a moment · ${KEY.dg} dodges the next one`, 4); } } }
      else if (hurtPlayer(12, b.vx / 15, b.vz / 15)) { dead = true; b.hitP = true; } else if (player.state === 'dodge' && !G.dodgeQuip) { G.dodgeQuip = true; say('The trick to being shot at is being somewhere else.'); }
    }
    if (b.scripted) { const q = b.target || allies.find(a => a.name === 'QUILL'); if (q && Math.hypot(p.x - q.x, p.z - q.z) < .5) { dead = true; spark(q.x, 1.3, q.z, 0xff6a4a, 12, 3); } }
    if (dead) { if (b.life > 0 && !b.hitP) { spark(p.x, Math.max(.05, p.y), p.z, 0xff6a4a, 4, 2); puff(p.x, Math.max(.05, p.y), p.z, 0xff8a5a, 1, .4, .15, 0, true); } scene.remove(b.m); bolts.splice(i, 1); }
  }
  for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.life -= dt; f.vy -= (f.bounce ? G.gravity * 1.4 : 9) * dt; f.m.position.x += f.vx * dt; f.m.position.y += f.vy * dt; f.m.position.z += f.vz * dt;
    if (f.bounce) { if (f.m.position.y < .02) { f.m.position.y = .02; f.vy = Math.abs(f.vy) * .3; f.vx *= .55; f.vz *= .55; f.spin *= .5; } f.m.rotation.x += f.spin * dt; f.m.rotation.z += f.spin * .7 * dt; if (f.life < .4) f.m.scale.multiplyScalar(.9); }
    else if (f.life < .25) f.m.scale.setScalar(Math.max(.2, f.life * 4));
    if (f.life <= 0) { scene.remove(f.m); fx.splice(i, 1); } }
}

// ---------------------------------------------------------------- encounters tick
// nobody starts a fight inside a wall, a wreck or a ship's hull: whoever does steps to the nearest clear floor. Someone with a gun
// stuck in there never came out, could barely be hit, and the fight (and so the drop) could never end
function stepClear(o) { if (inWalk(o.x, o.z, .4)) return;
  for (let r = .4; r <= 6; r += .4) for (let a = 0; a < 6.28; a += .4) { const x = o.x + Math.sin(a) * r, z = o.z + Math.cos(a) * r; if (inWalk(x, z, .5)) { o.x = x; o.z = z; return; } } }
function clearGround() { for (const e of enemies) if (e.alive) stepClear(e); }
function updateEncounters() {
  // once she's aboard the skiff the drop is over: no new fight starts, and nothing can put her down while the last lines play
  // (she used to choke on an empty filter there, and getting up again threw the end card away). Nor while she's answering a question.
  const over = HB && HBS.done; if (over || G.choosing) player.inv = Math.max(player.inv, .3);
  for (const e of ENC) {
    if (!over && !e.started && !e.done && e.trigger() && (!G.enc || G.enc.done)) { e.started = true; G.enc = e; G.checkpoint = e.cp; e.c0 = G.count; flushStale(); e.spawn(); e.start(); clearGround(); e.empty = !enemies.some(x => x.alive); }
  }
  const e = G.enc;
  if (e && e.started && !e.done && e.id !== 'bridge' && (enemies.length || e.empty) && enemies.every(x => !x.alive)) {
    e.done = true; after(() => { e.clear(); }, 700); mannerAfterFight(); skillAfterFight(G.count - (e.c0 || 0));
    if (e.id === 'engine') { alarmLight.intensity = 0; }
  }
  // nobody stays wedged: an opponent who hasn't moved for five seconds, out of reach, steps to the nearest clear ground toward her
  if (e && e.started && !e.done) for (const x of enemies) { if (!x.alive || x.fled || x.y > .3 || x.state === 'float') { x.stuckT = 0; continue; }
    const d = Math.hypot(x.x - player.x, x.z - player.z), moved = Math.hypot(x.x - (x.sx ?? x.x), x.z - (x.sz ?? x.z));
    if (d < 2.4 || moved > .6 || (x.T && x.T.ranged) || x.wake > 0) { x.stuckT = 0; x.sx = x.x; x.sz = x.z; continue; }
    x.stuckT = (x.stuckT || 0) + 1 / 60; if (x.stuckT < 5) continue; x.stuckT = 0;
    for (let k = .15; k <= 1; k += .1) { const tx = lerp(x.x, player.x, k), tz = lerp(x.z, player.z, k); if (Math.hypot(tx - x.x, tz - x.z) > 1 && inWalk(tx, tz, .45)) { x.x = tx; x.z = tz; x.sx = tx; x.sz = tz; break; } } }
  // tidy: remove long-dead enemies from earlier rooms
  for (let i = enemies.length - 1; i >= 0; i--) { const x = enemies[i]; if (!x.alive && G.enc && G.enc.done && x.st > 14) { scene.remove(x.h.root); rdRemove(x.h); if (x.aimLine) scene.remove(x.aimLine); if (x.bar) scene.remove(x.bar.g); enemies.splice(i, 1); } }
}

// ---------------------------------------------------------------- camera
const camPos = new THREE.Vector3(0, 2.2, 3), camLook = new THREE.Vector3();
// the camera may hang over open ground, but never passes through the walls of a closed room
const CLOSED = Object.values(ROOMS).filter(r => !r.open || r.wallH);
function camOk(x, z, y) {
  if (inWalk(x, z, .4)) return y < ceilingAt(x, z) - .25;
  return !CLOSED.some(r => x > r.x0 - .6 && x < r.x1 + .6 && z > r.z0 - .6 && z < r.z1 + .6) && Object.values(ROOMS).some(r => r.open && !r.wallH);
}
function updateCamera(dt) { camStep(dt); camClear(); }
// Nobody's back fills the lens: when the camera is pushed into a corner and ends up inside someone, that figure's body is not drawn
// (its ground ring and warning ring stay). Only the body group is touched: root.visible is game state and other code reads it.
function camClear() {
  const c = camera.position, off = G.photo || G.phase !== 'play';
  for (const f of FACES) { const h = f.h; if (!h || h === player.h || !h.root || !h.root.children[0]) continue;
    const r = h.root.position, sc = h.root.scale.y, d = Math.hypot(r.x - c.x, r.z - c.z), inY = c.y > r.y - .2 && c.y < r.y + 2.05 * sc;
    if (h.camHid) { if (off || d > 1.02 * sc || !inY) { h.camHid = false; h.root.children[0].visible = true; } }
    else if (!off && inY && d < .86 * sc && h.root.visible) { h.camHid = true; h.root.children[0].visible = false; } }
}
function camStep(dt) {
  if (HB && HBS.skiff && ((HBS.dropT !== undefined && !HBS.landed) || HBS.liftT > .5)) {
    // the skiff coming down or going up: pull back and watch it
    const sk = HBS.skiff.position, tp = new THREE.Vector3(sk.x + 8, Math.max(3.5, sk.y * .5 + 3), sk.z - 9), lk = new THREE.Vector3(sk.x, sk.y + 1, sk.z);
    camPos.lerp(tp, 1 - Math.exp(-4 * dt)); camLook.lerp(lk, 1 - Math.exp(-6 * dt)); camera.position.copy(camPos); camera.lookAt(camLook); applyShake(dt); return;
  }
  if (G.photo) { camera.position.set(...G.photo.p); camera.lookAt(...G.photo.l); return; }
  if (G.ride) { camera.position.set(...G.ride.p); camera.lookAt(...G.ride.l); return; } // riding something: the tram // a fixed camera for close-ups and tests
  if (G.cut && G.flyby) {
    // bridge: over Tender's shoulder, out the big window
    const tp = new THREE.Vector3(1.6, 2.2, -64.2), lk = new THREE.Vector3(-.4, 1.9, -78);
    camPos.lerp(tp, 1 - Math.exp(-2 * dt)); camLook.lerp(lk, 1 - Math.exp(-2 * dt));
    camera.position.copy(camPos); camera.lookAt(camLook); applyShake(dt); return;
  }
  // framing: a little further out in the open, closer in a hold; Tender sits just left of centre, over her shoulder.
  // In a story moment the camera comes round to a low three-quarter angle on her, then eases back behind.
  const cut = G.cut && !G.flyby && G.phase === 'play', portrait = innerWidth < innerHeight;
  CAMF.cut = damp(CAMF.cut, cut ? 1 : 0, cut ? 1.6 : 2.4, dt);
  if (cut) { CAMF.wasCut = true; camYaw += angDiff(camYaw, player.yaw + Math.PI - 2.4) * Math.min(1, dt * 1.2); camPitch = damp(camPitch, .14, 1.5, dt); }
  else if (CAMF.wasCut && CAMF.cut < .5) { CAMF.wasCut = false; CAMF.back = 1.2; }
  if (CAMF.back > 0) { CAMF.back -= dt; camYaw += angDiff(camYaw, player.yaw + Math.PI) * Math.min(1, dt * 2.5); }
  const room = ROOMS[roomKey(player.x, player.z)], open = !room || room.open;
  /* on a phone, in the open, someone within arm's reach: ease in toward hold distance so a fistfight isn't tiny on a small screen */
  const close = COARSE && open && !cut && enemies.some(e => e.alive && Math.hypot(e.x - player.x, e.z - player.z) < 3.5);
  CAMF.near = damp(CAMF.near, close ? 1 : 0, close ? 1.4 : .9, dt);
  const base = (open ? 4.4 - .55 * CAMF.near : room.corr ? 3.4 : 3.8) * (portrait ? 1.08 : 1);
  const dist = lerp(base, 2.7, CAMF.cut), ty = lerp(1.45, 1.55, CAMF.cut) + (SP ? player.fy || 0 : 0), side = (portrait ? .16 : .38) * (1 - CAMF.cut * .5);
  const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = -fz, rz = fx;
  const cp = Math.cos(camPitch), spch = Math.sin(camPitch);
  const ax = player.x + rx * side, az = player.z + rz * side;
  const want = _cw.set(ax - fx * dist * cp, ty + dist * spch, az - fz * dist * cp);
  // collide: walk from the pivot to want, stop before walls/ceiling. Pull in fast, ease back out slowly.
  let lastOk = 0; const steps = 16;
  for (let i = 1; i <= steps; i++) { const t = i / steps, x = lerp(ax, want.x, t), z = lerp(az, want.z, t), y = lerp(ty, want.y, t); if (!camOk(x, z, y)) break; lastOk = t; }
  CAMF.k = lastOk < CAMF.k ? damp(CAMF.k, lastOk, 22, dt) : damp(CAMF.k, lastOk, 3.2, dt);
  want.set(lerp(ax, want.x, CAMF.k), lerp(ty, want.y, CAMF.k), lerp(az, want.z, CAMF.k));
  if (MF || LM) want.y = Math.max(.45, want.y);
  camPos.lerp(want, 1 - Math.exp(-12 * dt));
  camLook.set(ax, ty + .05 - CAMF.cut * .1 + (MF && camPitch < 0 ? -camPitch * 6 : 0), az);
  camera.position.copy(camPos); camera.lookAt(camLook);
  // a blow lands: the camera kicks a few centimetres along it and a heavy one narrows the lens for a beat
  camera.position.add(PUNCH.v); PUNCH.v.multiplyScalar(Math.exp(-dt * 16));
  if (PUNCH.zoom > .01 || PUNCH.fov) { PUNCH.fov = PUNCH.fov || camera.fov; camera.fov = PUNCH.fov - PUNCH.zoom; camera.updateProjectionMatrix(); PUNCH.zoom *= Math.exp(-dt * 7); if (PUNCH.zoom <= .01) { camera.fov = PUNCH.fov; PUNCH.fov = 0; camera.updateProjectionMatrix(); } }
  applyShake(dt);
}
const CAMF = { cut: 0, k: 1, back: 0, wasCut: false, near: 0 }, _cw = new THREE.Vector3();
function applyShake(dt) { if (G.shake > 0) { camera.position.x += rnd(-1, 1) * G.shake * .12; camera.position.y += rnd(-1, 1) * G.shake * .12; G.shake = Math.max(0, G.shake - dt * 2.2); } }

// ---------------------------------------------------------------- world animation
function updateWorld(dt) {
  for (const k in doors) { const d = doors[k]; d.y = damp(d.y, d.t, 14, dt); d.slab.position.y = DOOR_H / 2 + d.y; }
  if (galleyDoor) galleyDoor.slab.position.y = damp(galleyDoor.slab.position.y, 1.3 + galleyDoor.ty, 10, dt);
  if (!OX) { MH.world && MH.world(dt); return; }
  drum.rotation.y += dt * (Math.PI * 2 / 116); // once every 116 seconds
  harborBall.rotation.y += dt * .002;
  const spin = G.burn ? 6 : G.trickUsed ? .3 : enc.engine.started ? 2 : .5;
  rings.forEach((r, i) => { r.material.color.setHSL(.04 + (G.zeroG ? .5 : 0), 1, .45 + .15 * Math.sin(G.t * spin + i)); });
  if (alarmLight.intensity > 0) alarmLight.intensity = (G.burn ? 60 : 30) * (.6 + .4 * Math.sin(G.t * 6));
  if (enc.engine.started) { G.fuel = G.trickUsed ? damp(G.fuel, 0, G.burn ? 2.5 : .8, dt) : G.fuel; $('fuelbar').style.width = (G.fuel * 100).toFixed(1) + '%'; }
  // flyby: Meridian swings into the bridge window; one Listening dish is clipped
  if (G.flyby && G.flyby.on) {
    const f = G.flyby; f.t += dt; const k = clamp(f.t / 40, 0, 1);
    meridian.position.set(lerp(-160, 260, k), lerp(25, -10, k), lerp(-380, -300, k)); meridian.rotation.y = lerp(.9, .2, k);
    if (f.hit && !f.broke) {
      f.broke = true; const dsh = dishes[2]; const wp = new THREE.Vector3(); dsh.getWorldPosition(wp);
      // bring the doomed dish right across the window, then break it
      const piece = dsh.children[1]; meridian.remove(dsh); scene.add(dsh); dsh.position.set(-14, 3, -100); dsh.rotation.set(0, 1, 0); dsh.scale.setScalar(.6);
      f.dish = dsh; f.dt = 0; SFX.rumble(1.6);
    }
    if (f.dish) {
      f.dt += dt; f.dish.position.x += dt * 22; f.dish.rotation.z += dt * .4;
      if (f.dt > .7 && !f.shattered) {
        f.shattered = true; shake(1.2); SFX.big(); SFX.clang();
        $('flash').style.background = '#ffffff'; $('flash').style.opacity = .5; setTimeout(() => { $('flash').style.opacity = 0; $('flash').style.background = '#ff2a1a'; }, 140);
        for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(rnd(.2, 1.2), .08, rnd(.2, 1.2)), new THREE.MeshBasicMaterial({ color: 0xd8dde2, fog: false })); m.position.copy(f.dish.position); scene.add(m); fx.push({ m, vx: rnd(4, 30), vy: rnd(-6, 10) + 9, vz: rnd(-8, 8), life: rnd(2, 4) }); }
        f.dish.visible = false;
      }
    }
  }
}

// ================================================================ THE WORLD, LIVED IN
// Crowds that walk and notice her, Meridian's streets and the Berth Hall dressed, ship interiors with wear and
// working screens, Harbor's real ground and sea, and windows that look out on something.
const WRNG = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(MISSION.length * 7331 + 101);
const wr = (a, b) => a + WRNG() * (b - a);
// merge indexed geometries (position + normal) into one draw call
function mergeGeos(list) {
  let nv = 0, ni = 0; for (const g of list) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), idx = new Uint32Array(ni); let vo = 0, io = 0;
  for (const g of list) { const p = g.attributes.position, n = g.attributes.normal; pos.set(p.array, vo * 3); if (n) nor.set(n.array, vo * 3);
    if (g.index) { const a = g.index.array; for (let i = 0; i < a.length; i++) idx[io + i] = a[i] + vo; io += a.length; } else { for (let i = 0; i < p.count; i++) idx[io + i] = vo + i; io += p.count; }
    vo += p.count; g.dispose(); }
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.BufferAttribute(pos, 3)); m.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); m.setIndex(new THREE.BufferAttribute(idx, 1)); return m;
}
const bakeGeo = (g, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)); g.applyMatrix4(m); return g; };

// a weathered lump: an icosphere pushed about by noise, smooth-shaded
function lumpGeo(detail, amt, seed) { const g = new THREE.IcosahedronGeometry(1, detail), P = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const n = Math.sin(v.x * 2.1 + seed) * Math.sin(v.y * 2.7 + seed * .7) * Math.sin(v.z * 1.9 + seed * 1.3) + .5 * Math.sin(v.x * 5.3 + v.z * 4.1 + seed);
    v.multiplyScalar(1 + n * amt); if (v.y < -.3) v.y = -.3 + (v.y + .3) * .3; P.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g; }
// ---- crowds: people on routes. They pause, look at her as she passes, flinch when she sprints by, and run when it goes wrong
const WALKERS = [], LOOKERS = [];
function walker(o, path, opt = {}) {
  const h = humanoid({ kind: 'civ', ...o }); const w = { h, path, i: 1 % path.length, x: path[0][0], z: path[0][1], yaw: 0, sp: opt.sp || wr(.9, 1.3), ph: wr(0, 6), wait: wr(0, 3), speed: 0, flinch: 0, gone: false, flee: opt.flee, hide: opt.hide };
  if (opt.prop) opt.prop(h); h.root.position.set(w.x, 0, w.z); WALKERS.push(w); return w;
}
const _hl = (h, x, z, yaw, k = 1) => { const a = angDiff(yaw, Math.atan2(player.x - x, player.z - z)); h.parts.head.rotation.y += clamp(a, -1.1, 1.1) * k; };
const behindCam = (x, z) => { const e = camera.matrixWorld.elements, dx = x - camera.position.x, dz = z - camera.position.z; return dx * e[8] + dz * e[10] > 3; }; // well behind the lens
function walkersTick(dt) {
  for (const w of WALKERS) {
    if (w.gone) continue;
    const fleeing = w.flee && w.flee();
    let tx, tz, sp = w.sp;
    if (fleeing) { tx = w.hide[0]; tz = w.hide[1]; sp = 3.6; if (Math.hypot(tx - w.x, tz - w.z) < .6) { w.gone = true; w.h.root.visible = false; continue; } }
    else { if (w.wait > 0) { w.wait -= dt; sp = 0; } const p = w.path[w.i]; tx = p[0]; tz = p[1];
      if (Math.hypot(tx - w.x, tz - w.z) < .4) { w.i = (w.i + 1) % w.path.length; if (p[2]) w.wait = p[2] * wr(.6, 1.4); } }
    const dx = tx - w.x, dz = tz - w.z, d = Math.hypot(dx, dz) || 1, pd = Math.hypot(player.x - w.x, player.z - w.z);
    let vx = dx / d * sp, vz = dz / d * sp;
    if (pd < 1.2 && !fleeing) { const ax = (w.x - player.x) / (pd || 1), az = (w.z - player.z) / (pd || 1); vx = vx * .3 + ax * 1.2; vz = vz * .3 + az * 1.2; } // make room for her
    if (player.sprinting && pd < 2.6 && w.flinch <= 0 && !fleeing) w.flinch = .55;
    if (w.h.cls !== 'berthed' && w.h.cls !== 'escort' && !fleeing) for (const o of WALKERS) if (o.h.cls === 'berthed' && !o.gone) { const ox = w.x - o.x, oz = w.z - o.z, od = Math.hypot(ox, oz); if (od < 2.4 && od > .01) { vx += ox / od * 1.6 * (1 - od / 2.4); vz += oz / od * 1.6 * (1 - od / 2.4); } } // everyone makes room for the Berthed
    w.speed = damp(w.speed, Math.hypot(vx, vz), 6, dt); w.x += vx * dt; w.z += vz * dt;
    if (Math.hypot(vx, vz) > .2) w.yaw = w.yaw + angDiff(w.yaw, Math.atan2(vx, vz)) * Math.min(1, dt * 6);
    w.ph += dt * strideRate(w.speed * 1.3); w.h.root.position.set(w.x, 0, w.z); w.h.root.rotation.y = w.yaw;
    if (!renderer.shadowMap.enabled && behindCam(w.x, w.z)) { w.held = (w.held || 0) + dt; if (w.flinch > 0) w.flinch -= dt; continue; } // nobody's looking: they keep walking, but the body isn't worked out until they're in view
    w.h.pose(poseFor({ state: 'idle', t: G.t, phase: w.ph, speed: w.speed, h: w.h }), 8, dt + (w.held || 0)); w.held = 0;
    if (w.flinch > 0) { w.flinch -= dt; w.h.tilt.rotation.x = -Math.sin(Math.min(1, w.flinch / .55) * Math.PI) * .25; } else w.h.tilt.rotation.x = 0;
    if (pd < 5 && !fleeing) _hl(w.h, w.x, w.z, w.yaw, pd < 2.5 ? 1 : .6);
  }
  for (const l of LOOKERS) { const pd = Math.hypot(player.x - l.x, player.z - l.z); if (pd < 5) _hl(l.h, l.x, l.z, l.yaw, .8); }
}
const signTex = (text, bg, fg, w = 256, h = 64, font = 30) => canvasTex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.globalAlpha = .5; g.lineWidth = 3; g.strokeRect(4, 4, w - 8, h - 8); g.globalAlpha = 1; g.fillStyle = fg; g.font = `bold ${font}px monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 2); }, false);
// a facade: a block of flats with a grid of windows, some lit; the lit ones glow through the bloom
function facadeTex(seed, lit = .35) { // 7.5 m wide x 15 m tall: plaster and plate, framed windows with sills, curtains, a few lit
  const r = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(seed), W = 512, H = 1024;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const e = document.createElement('canvas'); e.width = W; e.height = H; const ge = e.getContext('2d'); ge.fillStyle = '#000'; ge.fillRect(0, 0, W, H);
  const base = ['#4a4640', '#3e4246', '#4c4238', '#40403c'][seed % 4]; g.fillStyle = base; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '255,240,220'},${r() * .05})`; g.beginPath(); g.ellipse(r() * W, r() * H, 6 + r() * 60, 4 + r() * 30, 0, 0, 7); g.fill(); }
  for (let i = 0; i < 40; i++) { const x = r() * W, gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(20,14,8,.25)'); g.fillStyle = gr; g.fillRect(x, r() * H * .5, 2 + r() * 6, H); } // streaks of grime
  const fl = 218; for (let y = H - fl; y > -fl; y -= fl) {
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, y + fl - 14, W, 14); g.fillStyle = 'rgba(255,240,220,.06)'; g.fillRect(0, y + fl - 16, W, 2); // floor band
    for (let k = 0; k < 3; k++) { const x = 40 + k * 170 + (r() - .5) * 10, wy = y + 50, ww = 70 + (r() < .2 ? 40 : 0), wh = 104, on = r() < lit, warm = r() < .85;
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 6, wy - 6, ww + 12, wh + 16); // reveal
      if (on) { const gr = g.createLinearGradient(0, wy, 0, wy + wh); gr.addColorStop(0, warm ? '#f3c27a' : '#b8d8ee'); gr.addColorStop(1, warm ? '#a8642a' : '#5a7a98'); g.fillStyle = gr; }
      else g.fillStyle = '#16181b';
      g.fillRect(x, wy, ww, wh);
      if (on) { g.fillStyle = warm ? 'rgba(120,50,30,.55)' : 'rgba(40,60,90,.5)'; g.fillRect(x, wy, ww * (.15 + r() * .3), wh); // a curtain half drawn
        const eg = ge.createLinearGradient(0, wy, 0, wy + wh); eg.addColorStop(0, warm ? 'rgba(255,190,110,.95)' : 'rgba(150,200,240,.8)'); eg.addColorStop(1, warm ? 'rgba(160,80,30,.6)' : 'rgba(60,90,130,.5)'); ge.fillStyle = eg; ge.fillRect(x, wy, ww, wh); }
      g.strokeStyle = '#26282b'; g.lineWidth = 4; g.strokeRect(x, wy, ww, wh); g.beginPath(); g.moveTo(x + ww / 2, wy); g.lineTo(x + ww / 2, wy + wh); g.moveTo(x, wy + wh * .38); g.lineTo(x + ww, wy + wh * .38); g.stroke();
      g.fillStyle = '#5a5650'; g.fillRect(x - 8, wy + wh + 2, ww + 16, 7); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 8, wy + wh + 9, ww + 16, 6); } } // sill and its shadow
  const t = new THREE.CanvasTexture(c), te = new THREE.CanvasTexture(e); t.colorSpace = te.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = te.wrapS = te.wrapT = THREE.RepeatWrapping; t.anisotropy = te.anisotropy = 8;
  return new THREE.MeshStandardMaterial({ map: t, emissiveMap: te, emissive: 0xffffff, emissiveIntensity: .7, roughness: .92, metalness: .05 });
}

const LEDGE = mat(null, 0x55514a, .85, .2);
function block(x, z, w, d, h, m, parent = level) { const b = new THREE.Mesh(boxGeo(w, h, d, 1, .12), m); b.position.set(x, h / 2, z);
  const sx = x > 0 ? -1 : x < 0 ? 1 : 0; // the face toward the street
  if (sx) { for (let y = 3.2; y < h - 1; y += 3.2) if (WRNG() < .45) { const L = wr(1.6, Math.min(3.4, d * .8)), zz = z + wr(-d / 2 + L / 2, d / 2 - L / 2); box(.55, .1, L, LEDGE, x + sx * (w / 2 + .27), y - .25, zz, parent); box(.04, .5, L, M.beam, x + sx * (w / 2 + .52), y + .02, zz, parent); } }
  box(w + .2, .35, d + .2, LEDGE, x, h + .17, z, parent); if (WRNG() < .5) box(wr(1, 2), wr(1, 2.4), wr(1, 2), M.beam, x + wr(-w / 4, w / 4), h + .9, z + wr(-d / 4, d / 4), parent);
  const uv = b.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.max(w, d) / 7.5, uv.getY(i) * h / 15); parent.add(b); return b; }
// bunting: a sagging line of pennants, optionally with paper lanterns
function bunting(x0, z0, x1, z1, y, cols, lanterns) {
  const n = Math.max(4, Math.round(Math.hypot(x1 - x0, z1 - z0) / .55)), geos = cols.map(() => []);
  const lg = []; for (let i = 0; i <= n; i++) { const t = i / n, sag = Math.sin(t * Math.PI) * .9, x = lerp(x0, x1, t), z = lerp(z0, z1, t), yy = y - sag, ang = Math.atan2(x1 - x0, z1 - z0);
    if (i < n) geos[i % cols.length].push(bakeGeo(new THREE.ConeGeometry(.16, .38, 3), x, yy - .2, z, Math.PI, ang, 0, 1, 1, .15));
    if (lanterns && i % 3 === 1) lg.push(bakeGeo(new THREE.SphereGeometry(.13, 8, 6), x, yy - .32, z)); }
  geos.forEach((gs, k) => { if (gs.length) level.add(new THREE.Mesh(mergeGeos(gs), new THREE.MeshStandardMaterial({ color: cols[k], roughness: .9, side: THREE.DoubleSide }))); });
  if (lg.length) { const m = new THREE.Mesh(mergeGeos(lg), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffb060).multiplyScalar(1.6) })); level.add(m); return m; }
}
const STEAM = [];
if (MW || LM) {
  // the blocks of Lowmarket rising behind the shopfronts, windows lit for the festival
  const fm = [1, 2, 3, 4].map(i => facadeTex(i * 97 + 13, .2));
  for (const s of [-1, 1]) {
    for (let z = 0; z > -15; z -= wr(4, 6)) block(s * wr(12, 13.5), z - 2.5, wr(3.5, 5), wr(4, 5.5), wr(11, 20), fm[(WRNG() * 4) | 0]);
    for (let z = -14; z > -30; z -= wr(3.5, 5)) block(s * wr(5.6, 6.6), z - 2, wr(3.5, 4.5), wr(3.6, 4.6), wr(9, 16), fm[(WRNG() * 4) | 0]);
    for (let z = -30; z > -46; z -= 5.5) block(s * 12, z - 2.75, 5, 5.4, wr(14, 22), fm[(WRNG() * 4) | 0]);
  }
  block(0, -50, 26, 4, 26, fm[1]); // the air plant's own block behind the fans
  // bunting and paper lanterns across the square and the lane, festival colours
  const fest = [0xc0392b, 0xd9a21b, 0x2f6a7a, 0xe8e0c8];
  MWS.bunt = [bunting(-10, -2, 10, -2.5, 6.2, fest, true), bunting(-10, -7, 10, -6, 6.6, fest, true), bunting(-10, -12, 10, -12.5, 6.4, fest, true), bunting(-3.5, -18, 3.5, -22, 5.4, fest, true), bunting(3.5, -24, -3.5, -27, 5.4, fest, false)];
  // stall signs, lit, and steam off the food stalls
  for (const [x, z, ry, t, c] of [[-8.2, -3, Math.PI / 2, 'NOODLES', '#ffb347'], [-8.2, -10, Math.PI / 2, 'FILTERS', '#9fd2ff'], [8.2, -4, -Math.PI / 2, 'HOT TEA', '#ff8a50'], [8.2, -11, -Math.PI / 2, 'LANTERNS', '#ffd36a'], [-4.5, -1.4, 0, 'KEELWORK', '#d8e4f0'], [4.5, -1.4, 0, 'CLOTH', '#e8a0c0']]) {
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .4), new THREE.MeshBasicMaterial({ map: signTex(t, '#141619', c), color: 0xffffff, side: THREE.DoubleSide }));
    sg.material.color.multiplyScalar(1.25); sg.position.set(x, 2.95, z); sg.rotation.y = Math.atan2(0 - x, -7 - z); level.add(sg);
    if (/NOODLES|TEA/.test(t)) STEAM.push({ x: x + Math.sin(ry) * .2, y: 1.1, z: z + Math.cos(ry) * .2, t: 0 });
  }
  // the square's people: walking the stalls with lanterns, then running for the bulkhead's far side when the air goes
  const cc = [[0x6b4a32, 0x2a2018], [0x3a4a5a, 0x1a2026], [0x5a5a3a, 0x24241a], [0x6a3a3a, 0x2a1a1a], [0x7a6a4a, 0x2a2420], [0x3a5a4a, 0x1a261e], [0x5a3a5a, 0x241a24]];
  const lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffb060).multiplyScalar(1.5) });
  const lamp = h => { const lp = new THREE.Mesh(new THREE.SphereGeometry(.08, 8, 6), lampMat); lp.position.set(0, -.08, .1); h.hand.add(lp); };
  const routes = [[[-6, -1.5, 2], [-6.4, -6, 1], [-6, -12, 2], [-2, -12.6], [2, -12.8, 1], [6.2, -12, 2], [6.4, -6, 1], [6, -1.5, 2], [2, -1, 0], [-2, -1]],
    [[-2.5, -4.5], [2.5, -5, 3], [3, -9.5], [-2.8, -9.8, 3]], [[7, -2.5, 3], [7, -13, 2], [-7, -13, 3], [-7, -2.5, 2]], [[-1.5, -13.2, 4], [1.5, -13.2, 4]],
    [[5, -7.5, 5], [-5, -8, 5]], [[-7, -5, 2], [-3, -2.5, 3], [3, -2.5, 2], [7, -5, 3]]];
  const n = COARSE ? 8 : 13;
  for (let i = 0; i < n; i++) { const r0 = routes[i % routes.length], off = wr(-.6, .6), path = (i % 2 ? [...r0].reverse() : r0).map(p => [p[0] + off, p[1] + wr(-.4, .4), p[2]]); const k = (WRNG() * path.length) | 0;
    const c = cc[i % cc.length]; walker({ suit: c[0], trim: c[1], visor: 0x2a1c10, scale: wr(.86, 1) }, [...path.slice(k), ...path.slice(0, k)], { prop: WRNG() < .7 ? lamp : null, flee: () => MWS.phase !== 'festival', hide: [wr(-6, 6), 2.5] }); }
}
if (BH) {
  // chandeliers down the hall, from the Patience's old bridge lamps
  const gold = mat(null, 0xc9a24f, .3, .9), bulb = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff0d0).multiplyScalar(1.8) });
  for (const z of [-5, -12, -19]) { const g = new THREE.Group(); g.position.set(0, 8, z); level.add(g);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.4, .06, 6, 32), gold); ring.rotation.x = Math.PI / 2; g.add(ring); box(.04, 2, .04, gold, 0, 1, 0, g);
    const bg = []; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; bg.push(bakeGeo(new THREE.SphereGeometry(.07, 8, 6), Math.cos(a) * 1.4, .1, Math.sin(a) * 1.4)); } g.add(new THREE.Mesh(mergeGeos(bg), bulb)); }
  // waiters with trays, working the room
  const tray = h => { const t = box(.36, .03, .36, mat(null, 0xc0c4c8, .3, .9), 0, 0, .12, h.hand); for (const x of [-.08, .08]) box(.05, .14, .05, new THREE.MeshBasicMaterial({ color: 0xe8d8a8, transparent: true, opacity: .7 }), x, .08, 0, t); };
  for (const path of [[[-6, -9, 1], [-1, -9.5], [0, -14, 1], [5.6, -16.5, 2], [5.6, -9, 1]], [[6, -19, 2], [0, -17], [-6, -19.5, 2], [-5.5, -12, 1]], [[-1.2, -2.5, 3], [1.2, -10, 2], [-1.2, -15, 2]]])
    walker({ suit: 0xe8e4dc, trim: 0x1a1a1e, visor: 0x2a2a30, scale: .95 }, path, { prop: tray, sp: .9 });
  for (const g of Object.values(BHS.npcs)) LOOKERS.push(g);
}
if (TG) for (const c of Object.values(typeof CREW !== 'undefined' ? CREW : {})) LOOKERS.push(c);
// ---- ship interiors: worn walkways, stencils, cable runs, working consoles, vents, netted cargo, ore underfoot
const SCREENS = [], VENTS = [];
function liveScreen(kind) { // a console screen that redraws itself: telemetry, a scope trace, a status board
  const c = document.createElement('canvas'); c.width = 256; c.height = 160; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = { c, g: c.getContext('2d'), t, kind, tick: wr(0, .2), ph: wr(0, 6), lines: [] }; SCREENS.push(s); return t;
}
function screensTick(dt) {
  for (const s of SCREENS) { s.tick -= dt; if (s.tick > 0) continue; s.tick = .22; s.ph += .22; const g = s.g, w = 256, h = 160;
    g.fillStyle = '#06120e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1d4a38'; g.lineWidth = 1; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    const col = s.kind === 2 ? '#ffb347' : '#5ff0a8';
    if (s.kind === 0) { g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); for (let x = 0; x < w; x += 4) { const y = h / 2 + Math.sin(x * .05 + s.ph * 3) * 30 * Math.sin(s.ph * .7) + Math.sin(x * .21 + s.ph * 7) * 6; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    else { if (s.lines.length > 9 || Math.random() < .5) s.lines.shift(); s.lines.push(['FLUX', 'P-REG', 'TRIM', 'HULL', 'CELL', 'ORE', 'SPIN', 'AIR'][Math.random() * 8 | 0] + ' ' + (Math.random() * 999 | 0).toString().padStart(3, '0') + (Math.random() < .1 ? '  !' : ''));
      g.fillStyle = col; g.font = '15px monospace'; s.lines.forEach((l, i) => g.fillText(l, 12, 22 + i * 15));
      for (let i = 0; i < 5; i++) { const v = .5 + .5 * Math.sin(s.ph * (1 + i * .3) + i); g.fillRect(170 + i * 16, h - 12 - v * 90, 10, v * 90); } }
    s.t.needsUpdate = true; }
}
{
  const stencilTex = (txt, col = '#e8e0c8') => canvasTex(512, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = col; g.font = 'bold 64px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2);
    g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * .8})`; g.fillRect(Math.random() * w, Math.random() * h, Math.random() * 10, Math.random() * 4); } }, false);
  const wearTex = canvasTex(64, 512, (g, w, h) => { g.clearRect(0, 0, w, h); const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.5, 'rgba(0,0,0,.16)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const x = w / 2 + (Math.random() + Math.random() - 1) * w * .4; g.fillStyle = `rgba(${Math.random() < .35 ? '255,250,240' : '0,0,0'},${Math.random() * .05})`; g.fillRect(x, Math.random() * h, 1 + Math.random() * 2, 20 + Math.random() * 80); } }, true);
  const netTex = canvasTex(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(120,112,90,.95)'; g.lineWidth = 1.6; for (let i = -w; i < w * 2; i += 21) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); g.beginPath(); g.moveTo(i + h, 0); g.lineTo(i, h); g.stroke(); } }, true);
  const ventTex = canvasTex(128, 64, (g, w, h) => { g.fillStyle = '#22262a'; g.fillRect(0, 0, w, h); g.fillStyle = '#0b0d0f'; for (let y = 6; y < h - 4; y += 8) g.fillRect(6, y, w - 12, 4); g.strokeStyle = '#4a5056'; g.lineWidth = 3; g.strokeRect(2, 2, w - 4, h - 4); }, false);
  const ventM = new THREE.MeshStandardMaterial({ map: ventTex, roughness: .6, metalness: .6 }), cab = [], ore = [], wearM = new THREE.MeshBasicMaterial({ map: wearTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
  const consoleM = mat(null, 0x2a2f34, .55, .6), netM = new THREE.MeshBasicMaterial({ map: netTex, transparent: true, side: THREE.DoubleSide, depthWrite: false, alphaTest: .2 });
  const STEN = { hold1: ['HOLD 1', 'MAX LOAD 4000 T'], hold2: ['HOLD 2', 'NO NAKED LIGHTS'], engine: ['ENGINE HALL', 'BURN ZONE · CLEAR'], bridge: ['BRIDGE'], airlock: ['DORSAL LOCK', 'SUIT CHECK'], bay: ['DROP BAY', 'MIND THE SKIFF'], mess: ['MESS', 'WASH YOUR CUP'], vaults: ['THE VAULTS', 'DEPOSITS · ROLL'], car: ['SPOKE CAR 3', 'HOLD THE RAIL'], hull: ['VOYAGE STORE 7', 'PRESERVE · DO NOT OPEN'], bunker: ['SURVEY 12', 'FILTERS IN · FILTERS OUT'], hall: TF ? ['PROCESSOR 6', 'ATMOSPHERE WORKS'] : [], archive: ['RECORDS', 'QUIET PLEASE'] };
  for (const [key, r] of Object.entries(ROOMS)) {
    if (r.corr || r.open || !r.strip || (BH && key === 'hall')) continue;
    const w = r.x1 - r.x0, d = r.z1 - r.z0, cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
    // a path worn into the deck by three centuries of boots, down the middle
    const wear = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(2.4, w * .4), d - .6), wearM); wear.rotation.x = -Math.PI / 2; wear.position.set(cx, .006, cz); level.add(wear);
    // stencils on the walls, chipped
    const st = STEN[key] || [];
    st.forEach((txt, i) => { const side = i % 2 ? 1 : -1, x = side < 0 ? r.x0 + .03 : r.x1 - .03, winSide = r.window && r.window.side === (side < 0 ? 'x0' : 'x1');
      if (winSide) return; const m = new THREE.Mesh(new THREE.PlaneGeometry(i ? 2.2 : 2.6, i ? .55 : .65), new THREE.MeshBasicMaterial({ map: stencilTex(txt, i ? '#d9a21b' : '#e8e0c8'), transparent: true, depthWrite: false, opacity: .75 }));
      m.position.set(x, i ? 1.3 : 2.2, r.z1 - 3.5 - i * .1); m.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2; level.add(m); });
    // cable runs sagging between the ribs on both walls (cables, not pipework: bundles of power and data lines)
    for (const side of [-1, 1]) { if (r.h < 3.5) continue; const x = side < 0 ? r.x0 + .42 : r.x1 - .42;
      for (let z = r.z1 - 2; z - 3 > r.z0 + .5; z -= 3) for (const [dy, sag, rad] of [[-.75, .35, .03], [-.85, .5, .022]]) {
        const y = r.h + dy, curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(x, y, z), new THREE.Vector3(x, y - sag * 2, z - 1.5), new THREE.Vector3(x, y, z - 3));
        cab.push(new THREE.TubeGeometry(curve, 8, rad, 4, false)); } }
    // a console with a working screen, on the wall without a window
    if (!['bridge', 'mess', 'car', 'archive', 'airlock'].includes(key) && !(OX && key === 'hold1')) { /* not in the Ox's hold one: the galley door is on that wall */ const side = r.window && r.window.side === 'x1' ? -1 : 1, x = side < 0 ? r.x0 + .35 : r.x1 - .35, z = cz + d * .18;
      const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2; level.add(g);
      box(1.2, 1, .5, consoleM, 0, .5, 0, g); const scr = new THREE.Mesh(new THREE.PlaneGeometry(1, .62), new THREE.MeshBasicMaterial({ map: liveScreen((WRNG() * 3) | 0), color: new THREE.Color(1.3, 1.3, 1.3) }));
      scr.position.set(0, 1.3, -.05); scr.rotation.x = -.35; g.add(scr); box(1.2, .7, .1, consoleM, 0, 1.3, -.2, g).rotation.x = -.35;
      blockers.push({ x0: x - .4, x1: x + .4, z0: z - .65, z1: z + .65 }); }
    // vents high on the walls that breathe out a little dust
    if (r.h >= 4) for (const side of [-1, 1]) { const x = side < 0 ? r.x0 + .04 : r.x1 - .04, z = r.z0 + d * (side < 0 ? .3 : .7);
      if (r.window && r.window.side === (side < 0 ? 'x0' : 'x1') && z > r.window.a0 && z < r.window.a1) continue;
      const v = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .6), ventM); v.position.set(x, r.h - 1.5, z); v.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2; level.add(v);
      VENTS.push({ x: x - side * .15, y: r.h - 1.6, z, dir: -side, t: wr(0, 2) }); }
    // holds and bays: cargo netted against the wall, and ore spilt across the deck
    if (/hold|bay|bunker|hull|engine/.test(key)) {
      const side = r.window && r.window.side === 'x0' ? 1 : -1, x = side < 0 ? r.x0 + .75 : r.x1 - .75, z = r.z1 - d * .62;
      const sg = new THREE.Group(); sg.position.set(x, 0, z); level.add(sg);
      for (let i = 0; i < 5; i++) { const s = wr(.7, 1); box(s, s, s, M.crate, wr(-.15, .15), (i < 3 ? s / 2 : s * 1.5), (i % 3 - 1) * 1.05, sg, 1).rotation.y = wr(-.2, .2); }
      netTex.repeat.set(3, 2); const net = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.2), netM); net.position.set(-side * .62, 1.1, 0); net.rotation.y = Math.PI / 2; sg.add(net);
      blockers.push({ x0: x - .65, x1: x + .65, z0: z - 1.7, z1: z + 1.7, y1: 2 });
      if (OX || RN || HL) for (let i = 0; i < (/hold/.test(key) ? 46 : 14); i++) { const a = WRNG() * 6.28, rr = Math.pow(WRNG(), .6) * 2.2;
        ore.push([r.x0 + 1 + WRNG() * (w - 2), .04, r.z0 + 1 + WRNG() * (d - 2), wr(.06, .16)]); }
    }
  }
  if (cab.length) level.add(new THREE.Mesh(mergeGeos(cab), new THREE.MeshStandardMaterial({ color: 0x141618, roughness: .55, metalness: .2 })));
  if (ore.length) { const im = new THREE.InstancedMesh(lumpGeo(1, .35, 5), new THREE.MeshStandardMaterial({ color: 0x5a3a2a, roughness: .45, metalness: .6 }), ore.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); ore.forEach(([x, y, z, s], i) => { m4.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(wr(0, 3), wr(0, 3), 0)), new THREE.Vector3(s, s * .7, s)); im.setMatrixAt(i, m4); }); im.castShadow = true; im.receiveShadow = true; level.add(im); }
}
// soft contact shading where floors and ceilings meet walls: corners stop looking like two boxes touching
{
  const pos = [], col = [], idx = []; let n = 0;
  const quad = (a, b, c, d, al) => { for (const [p, k] of [[a, al], [b, al], [c, 0], [d, 0]]) { pos.push(...p); col.push(0, 0, 0, k); } idx.push(n, n + 1, n + 2, n, n + 2, n + 3); n += 4; };
  for (const r of Object.values(ROOMS)) {
    const { x0, x1, z0, z1 } = r, h = r.h, W = .65, e = .012, F = .004;
    if (r.open) { if (!r.wallH) continue; for (const x of [x0, x1]) { const s = x === x0 ? 1 : -1; quad([x + s * e, F, z0], [x + s * e, F, z1], [x + s * W, F, z1], [x + s * W, F, z0], .4); quad([x + s * e, 0, z0], [x + s * e, 0, z1], [x + s * e, .6, z1], [x + s * e, .6, z0], .35); } continue; }
    const sides = r.corr ? ['x0', 'x1'] : ['x0', 'x1', 'z0', 'z1'];
    for (const sd of sides) {
      const isX = sd[0] === 'x', v = r[sd], sgn = sd[1] === '0' ? 1 : -1, a0 = isX ? z0 : x0, a1 = isX ? z1 : x1;
      const P = (along, y, off) => isX ? [v + sgn * off, y, along] : [along, y, v + sgn * off];
      quad(P(a0, F, e), P(a1, F, e), P(a1, F, W), P(a0, F, W), .45); // floor
      quad(P(a0, h - F, e), P(a1, h - F, e), P(a1, h - F, W * 1.2), P(a0, h - F, W * 1.2), .5); // ceiling
      if (isX && !(r.window && r.window.side === sd && r.window.y0 < .8)) { quad(P(a0, 0, e), P(a1, 0, e), P(a1, .7, e), P(a0, .7, e), .38); quad(P(a0, h, e), P(a1, h, e), P(a1, h - .7, e), P(a0, h - .7, e), .4); }
    }
  }
  if (n) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, side: THREE.DoubleSide })); m.renderOrder = 1; level.add(m); }
}
// dust hanging in the air indoors, catching the light cones
const IDUST = (() => { if (HB && !Object.values(ROOMS).some(r => r.strip)) return null; const N = COARSE ? 140 : 260, p = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) p.set([wr(-9, 9), wr(.2, 4), wr(-9, 9)], i * 3);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const tex = canvasTex(32, 32, (gg) => { const gr = gg.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); gg.fillStyle = gr; gg.fillRect(0, 0, 32, 32); }, false);
  const m = new THREE.Points(g, new THREE.PointsMaterial({ map: tex, color: 0xd8d0c0, size: .045, transparent: true, opacity: .5, depthWrite: false })); m.frustumCulled = false; scene.add(m); return { m, p }; })();
function interiorTick(dt) {
  screensTick(dt);
  for (const v of VENTS) { v.t -= dt; if (v.t <= 0 && Math.abs(v.z - player.z) < 14) { v.t = wr(.6, 1.6); puff(v.x, v.y, v.z, 0xa8a49a, 1, 1.1, 2.6, -.1); const p = PUFFS[PUFFS.length - 1]; if (p) { p.vx = v.dir * .5; p.vz = 0; p.o0 = .07; } } }
  for (const s of STEAM) { s.t -= dt; if (s.t <= 0) { s.t = wr(.25, .5); puff(s.x, s.y + 1.2, s.z, 0xe8e8e4, 1, .5, 2.4, .7); const p = PUFFS[PUFFS.length - 1]; if (p) p.o0 = .28; } }
  if (IDUST) { const inside = !HB || player.z < (HBS.insideZ ?? -1e9); IDUST.m.visible = inside && !(MW || MF || LM);
    if (IDUST.m.visible) { const p = IDUST.p, cx = camera.position.x, cz = camera.position.z; for (let i = 0; i < p.length; i += 3) { let x = p[i] + Math.sin(G.t * .3 + i) * dt * .08, y = p[i + 1] + dt * .03 * Math.sin(G.t * .2 + i * .7), z = p[i + 2] + dt * .05;
      if (x - cx > 9) x -= 18; if (x - cx < -9) x += 18; if (z - cz > 9) z -= 18; if (z - cz < -9) z += 18; if (y > 4.2) y = .2; p[i] = x; p[i + 1] = y; p[i + 2] = z; } IDUST.m.geometry.attributes.position.needsUpdate = true; } }
}
// ---- Harbor's ground: dunes and rises past the work site, rock outcrops, salt crust, puddles that ring in the
// rain, a sea that moves and breaks on the rime, and grit that blows across everything
const vnoise = (x, z) => { const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi, h = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf); return lerp(lerp(h(xi, zi), h(xi + 1, zi), u), lerp(h(xi, zi + 1), h(xi + 1, zi + 1), u), v); };
const fbm = (x, z) => vnoise(x, z) * .55 + vnoise(x * 2.1, z * 2.1) * .28 + vnoise(x * 4.3, z * 4.3) * .17;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const TERRA = {};
if (HB && !LD) {
  const PB = { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 }; for (const r of Object.values(ROOMS)) { PB.x0 = Math.min(PB.x0, r.x0 - 4); PB.x1 = Math.max(PB.x1, r.x1 + 4); PB.z0 = Math.min(PB.z0, r.z0 - 4); PB.z1 = Math.max(PB.z1, r.z1 + 4); }
  if (HL) PB.x1 = 21; PB.x0 = Math.min(PB.x0, -16); PB.z1 = Math.max(PB.z1, 8);
  TERRA.PB = PB;
  const hgt = (x, z) => { const d = Math.max(0, PB.x0 - x, x - PB.x1, PB.z0 - z, z - PB.z1); let h = 0;
    if (d > 0) { const k = smooth(0, 50, d), n = fbm(x * .014, z * .014); h = k * (2.5 + 11 * n) + smooth(0, 20, d) * Math.sin(x * .11 + z * .05 + n * 6) * (.6 + 1.4 * n); }
    if (HL) h = lerp(h, -2.6, smooth(20.5, 34, x));
    return h - .04; };
  TERRA.h = hgt;
  const S = COARSE ? 150 : 210, geo = new THREE.PlaneGeometry(900, 900, S, S); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, -60);
  const P = geo.attributes.position, col = new Float32Array(P.count * 3), salt = new THREE.Color(1.32, 1.27, 1.12), wet = new THREE.Color(.62, .6, .52), c = new THREE.Color();
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), y = hgt(x, z); P.setY(i, y);
    const sn = fbm(x * .05 + 40, z * .05), shore = HL ? smooth(15, 21, x) * (1 - smooth(23, 27, x)) : 0;
    c.setRGB(1, 1, 1).lerp(salt, clamp(smooth(.58, .72, sn) * .8 + shore * .7, 0, 1)).lerp(wet, smooth(-.5, -2, y) * .6).multiplyScalar(.85 + fbm(x * .2, z * .2) * .3); col.set([c.r, c.g, c.b], i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const gt = TEX.ground.clone(); gt.needsUpdate = true; gt.repeat.set(150, 150);
  TERRA.mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: gt, vertexColors: true, roughness: 1, metalness: 0 })); TERRA.mesh.receiveShadow = true; scene.add(TERRA.mesh);
  // outcrops: weathered stone shouldered out of the dunes, a few in clusters near the site's edge
  const N = COARSE ? 60 : 110, im = new THREE.InstancedMesh(lumpGeo(3, .32, 11), new THREE.MeshStandardMaterial({ color: 0x6a5c44, roughness: .95, metalness: .05 }), N);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); let k = 0;
  for (let t = 0; t < N * 6 && k < N; t++) { const x = wr(-300, 300), z = wr(-380, 260), d = Math.max(PB.x0 - x, x - PB.x1, PB.z0 - z, z - PB.z1); if (d < 3 || (HL && x > 18)) continue;
    const big = d > 25 && WRNG() < .3, s = big ? wr(4, 12) : wr(.6, 3); m4.compose(new THREE.Vector3(x, hgt(x, z) + s * .15, z), q.setFromEuler(e.set(wr(-.3, .3), wr(0, 6), wr(-.3, .3))), new THREE.Vector3(s * wr(.8, 1.6), s * wr(.45, .9), s * wr(.8, 1.4))); im.setMatrixAt(k++, m4); }
  im.count = k; im.castShadow = true; im.receiveShadow = true; scene.add(im);
}
if (HB) {
  // puddles on the work site: mirrors of the sky, rings when the rain hits them
  TERRA.pud = []; const pm = new THREE.MeshStandardMaterial({ color: 0x3a362a, roughness: .04, metalness: .9, envMap: ENV.rt.texture, envMapIntensity: 1.1, transparent: true, opacity: .82, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false });
  for (let t = 0; t < 80 && TERRA.pud.length < 11; t++) { const r = Object.values(ROOMS).filter(o => o.open && o.floor === 'ground')[t % 3] || Object.values(ROOMS)[0]; if (!r || !r.open) continue;
    const x = wr(r.x0 + 1.5, r.x1 - 1.5), z = wr(r.z0 + 1.5, r.z1 - 1.5); if (USES.some(u => Math.hypot(u.x - x, u.z - z) < 2.2) || POOLS.some(p => Math.hypot(p.x - x, p.z - z) < p.r + 1.5) || Math.hypot(x, z + 1) < 4.5 || TERRA.pud.some(p => Math.hypot(p.x - x, p.z - z) < 3)) continue;
    const rad = wr(.5, 1.3), g = new THREE.CircleGeometry(rad, 18), P = g.attributes.position; for (let i = 1; i < P.count; i++) { const f = .75 + .5 * vnoise(i * .9, rad * 7); P.setXY(i, P.getX(i) * f * 1.3, P.getY(i) * f); }
    const m = new THREE.Mesh(g, pm); m.rotation.x = -Math.PI / 2; m.rotation.z = wr(0, 3); m.position.set(x, .008, z); scene.add(m); TERRA.pud.push({ x, z, r: rad }); }
  TERRA.rip = []; const rg = new THREE.RingGeometry(.8, 1, 20).rotateX(-Math.PI / 2);
  for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ color: 0xe8e0c0, transparent: true, opacity: 0, depthWrite: false })); m.visible = false; scene.add(m); TERRA.rip.push({ m, t: 1 }); }
  // the sea: a moving surface near the shore, waves summed in the vertex shader, and foam working at the rime
  if (HBS.sea && HBS.sea.visible) {
    TERRA.uT = { value: 0 };
    const sm = new THREE.MeshStandardMaterial({ color: 0x34433d, roughness: .16, metalness: .6, envMap: ENV.rt.texture, envMapIntensity: .8 });
    sm.onBeforeCompile = sh => { sh.uniforms.uT = TERRA.uT;
      sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader
        .replace('#include <beginnormal_vertex>', `vec2 wp = position.xy; float a1 = dot(wp, vec2(.30, .10)) + uT * 1.2, a2 = dot(wp, vec2(-.25, .55)) + uT * 1.9, a3 = dot(wp, vec2(.9, -1.1)) + uT * 3.1;
          float wh = .22 * sin(a1) + .11 * sin(a2) + .04 * sin(a3);
          vec2 dh = .22 * cos(a1) * vec2(.30, .10) + .11 * cos(a2) * vec2(-.25, .55) + .04 * cos(a3) * vec2(.9, -1.1);
          vec3 objectNormal = normalize(vec3(-dh.x, -dh.y, 1.0));
          #ifdef USE_TANGENT
          vec3 objectTangent = vec3(1., 0., 0.);
          #endif`)
        .replace('#include <begin_vertex>', 'vec3 transformed = vec3(position.xy, position.z + wh);'); };
    const near = new THREE.Mesh(new THREE.PlaneGeometry(260, 420, COARSE ? 90 : 140, COARSE ? 140 : 220), sm); near.rotation.x = -Math.PI / 2;
    if (LD) near.position.set(0, -.62, -170); else near.position.set(150, -.62, -60);
    scene.add(near); TERRA.sea = near;
    if (HL) { const ft = canvasTex(256, 64, (g, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,245,${Math.random() * .55})`; g.fillRect(Math.random() * w, Math.random() * h * (Math.random() < .6 ? .5 : 1), Math.random() * 30 + 4, Math.random() * 3 + 1); } }, true);
      ft.repeat.set(40, 1); TERRA.foam = new THREE.Mesh(new THREE.PlaneGeometry(4, 500), new THREE.MeshBasicMaterial({ map: ft, transparent: true, opacity: .55, depthWrite: false, color: 0xe8e2c8 }));
      TERRA.foam.rotation.x = -Math.PI / 2; TERRA.foam.rotation.z = Math.PI / 2; TERRA.foam.position.set(24, -.42, -60); TERRA.foamTex = ft; scene.add(TERRA.foam);
      ft.rotation = 0; }
  }
  // grit on the wind: short low streaks racing across the ground
  { const N = COARSE ? 90 : 170, p = new Float32Array(N * 6); for (let i = 0; i < N; i++) { const x = wr(-20, 20), y = wr(.03, .7), z = wr(-20, 20); p.set([x, y, z, x + .5, y, z + .1], i * 6); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    TERRA.grit = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xd8c898, transparent: true, opacity: .32, depthWrite: false })); TERRA.grit.frustumCulled = false; TERRA.gp = p; scene.add(TERRA.grit); }
}
function terrainTick(dt) {
  if (!HB) return;
  if (TERRA.uT) TERRA.uT.value += dt;
  if (TERRA.foam) { const w = Math.sin(G.t * 1.2); TERRA.foam.position.x = 23.6 + w * .7; TERRA.foam.material.opacity = .35 + .25 * (1 - Math.abs(w)); TERRA.foamTex.offset.x += dt * .02; }
  const raining = HBS.rainMesh && HBS.rainMesh.visible, outside = player.z > (HBS.insideZ ?? -1e9);
  if (raining && TERRA.pud && TERRA.pud.length) { TERRA.ripAcc = (TERRA.ripAcc || 0) + dt * (EVS && EVS.stormT > 0 ? 40 : 22);
    while (TERRA.ripAcc > 1) { TERRA.ripAcc--; const pd = TERRA.pud[(Math.random() * TERRA.pud.length) | 0]; if (Math.hypot(pd.x - player.x, pd.z - player.z) > 22) continue; const r = TERRA.rip.find(o => o.t >= 1); if (!r) break;
      const a = Math.random() * 6.28, rr = Math.sqrt(Math.random()) * pd.r * .9; r.t = 0; r.m.position.set(pd.x + Math.cos(a) * rr, .012, pd.z + Math.sin(a) * rr); r.m.visible = true; } }
  if (TERRA.rip) for (const r of TERRA.rip) { if (r.t >= 1) continue; r.t += dt * 1.7; const s = .03 + r.t * .22; r.m.scale.setScalar(s); r.m.material.opacity = .5 * (1 - r.t); if (r.t >= 1) r.m.visible = false; }
  if (TERRA.grit) { const storm = EVS && EVS.stormT > 0, gust = .6 + .4 * Math.sin(G.t * .5) * Math.sin(G.t * 1.3), v = (6 + gust * 6) * (storm ? 1.8 : 1) * (HBS.noRain ? .8 : 1), p = TERRA.gp, cx = camera.position.x, cz = camera.position.z;
    TERRA.grit.visible = outside; TERRA.grit.material.opacity = (.07 + gust * .12) * (storm ? 1.6 : 1);
    if (outside) { for (let i = 0; i < p.length; i += 6) { let x = p[i] + v * dt, z = p[i + 2] + v * .2 * dt; if (x - cx > 20) x -= 40; if (z - cz > 20) z -= 40; if (z - cz < -20) z += 40; if (x - cx < -20) x += 40;
      const L = .25 + gust * .5; p[i] = x; p[i + 2] = z; p[i + 3] = x + L; p[i + 4] = p[i + 1]; p[i + 5] = z + L * .2; } TERRA.grit.geometry.attributes.position.needsUpdate = true; } }
}
// ---- space through the glass: stars in layers, dust streaming past (so the ship is moving), a sun that flares,
// Harbor lit from one side with weather on it, Meridian turning with its running lights, ships passing
const SPACE = { on: sky.visible };
const SUN_DIR = new THREE.Vector3(.62, .28, -.73).normalize();
if (SPACE.on) {
  const dot = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }, false);
  SPACE.stars = [[2600, 1.6, .9], [900, 2.6, 1.6], [160, 4.2, 3.2]].map(([n, size, bright]) => { const p = new Float32Array(n * 3), c = new Float32Array(n * 3), v = new THREE.Vector3(), col = new THREE.Color();
    for (let i = 0; i < n; i++) { v.randomDirection().multiplyScalar(1500); p.set([v.x, v.y, v.z], i * 3); col.setHSL(wr(.55, .65) * (WRNG() < .3 ? .15 : 1), wr(.1, .45), .7).multiplyScalar(bright * wr(.5, 1)); c.set([col.r, col.g, col.b], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    const m = new THREE.Points(g, new THREE.PointsMaterial({ map: dot, size, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); m.renderOrder = -9; m.frustumCulled = false; scene.add(m); return m; });
  sky.material.color.setScalar(.55); // the painted field sits behind the real stars now
  // the sun: a hard core and a wide glow, bright enough to bloom
  const glow = canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.08, 'rgba(255,244,220,.9)'); gr.addColorStop(.3, 'rgba(255,200,140,.18)'); gr.addColorStop(1, 'rgba(255,180,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }, false);
  SPACE.sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: new THREE.Color(4, 3.6, 3.1), fog: false, depthWrite: false, blending: THREE.AdditiveBlending })); SPACE.sun.scale.setScalar(420); SPACE.sun.renderOrder = -8; scene.add(SPACE.sun); ENV.hide.push(SPACE.sun);
  // a lens flare: ghosts strung from the sun toward the middle of the view, only when nothing is in the way
  SPACE.flare = [[.0, 2.2, 0xfff2d8], [.35, .5, 0xffc080], [.62, .28, 0x9fd2ff], [.85, .7, 0xffd8a0], [1.25, .4, 0x90a8ff]].map(([t, s, c]) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: new THREE.Color(c).multiplyScalar(.5), transparent: true, opacity: 0, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    m.renderOrder = 30; m.scale.setScalar(s * .12); scene.add(m); return { m, t, s }; });
  SPACE.ray = new THREE.Raycaster(); SPACE.ray.far = 80; SPACE.ray.layers.enableAll(); /* walls merged for drawing (draw-batch.js) still block the sun */ SPACE.vis = 0; SPACE.seen = 0;
  // Harbor: day side and night side from the real sun, banded weather, a thin bright limb
  const pmat = new THREE.ShaderMaterial({ uniforms: { map: { value: TEX.harbor }, sun: { value: SUN_DIR }, t: { value: 0 } },
    vertexShader: 'varying vec2 vUv; varying vec3 vN, vW; void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform sampler2D map; uniform vec3 sun; uniform float t; varying vec2 vUv; varying vec3 vN, vW;
      void main(){ vec3 n = normalize(vN), v = normalize(cameraPosition - vW); float d = dot(n, sun);
        vec3 c = texture2D(map, vUv).rgb; c = pow(c, vec3(2.2));
        float cl = smoothstep(.55, .9, sin(vUv.y * 40. + sin(vUv.x * 30. + t * .02) * 2.) * .5 + .5) * .5; c = mix(c, vec3(.95, .9, .78), cl);
        float lit = smoothstep(-.12, .35, d); vec3 col = c * (lit * 1.25 + .015);
        float rim = pow(1. - max(dot(n, v), 0.), 3.); col += vec3(.95, .85, .55) * rim * smoothstep(-.3, .4, d) * .9;
        gl_FragColor = vec4(col, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`, fog: false });
  harborBall.material = pmat; night.visible = false; atmo.material.opacity = .1; SPACE.pmat = pmat;
  // Meridian: lit bands round the drum, running lights, the Listening's beacons
  if (meridian.visible || TG) {
    const band = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.25, .7), fog: false });
    for (const y of [-38, -20, -4, 12, 30]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(30.3, 30.3, .8, 40, 1, true), band); b.position.y = y; drum.add(b); }
    SPACE.blink = []; for (const [x, y, z, c] of [[50, 0, 31, 0xff3020], [50, 0, -31, 0x30ff60], [-50, 31, 0, 0xffffff], [-50, -31, 0, 0xffffff], [0, 31, 0, 0xffd040]]) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: new THREE.Color(c).multiplyScalar(3), fog: false, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(5); s.position.set(x, y, z); meridian.add(s); SPACE.blink.push(s); }
    for (const dsh of dishes) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: new THREE.Color(3, .6, .4), fog: false, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(3); s.position.x = -27; dsh.add(s); SPACE.blink.push(s); }
    if (TG) { meridian.visible = true; meridian.position.set(700, 60, -260); meridian.scale.setScalar(.6); }
  }
  // dust and ice drifting past outside, close enough to show the ship's own motion
  { const N = COARSE ? 160 : 300, p = new Float32Array(N * 3); for (let i = 0; i < N; i++) p.set([wr(-70, 70), wr(-30, 40), wr(-90, 50)], i * 3);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    SPACE.dust = new THREE.Points(g, new THREE.PointsMaterial({ map: dot, color: 0xc8d4e8, size: .35, transparent: true, opacity: .7, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); SPACE.dust.frustumCulled = false; SPACE.dp = p; scene.add(SPACE.dust);
    SPACE.vel = OX ? new THREE.Vector3(0, 0, 9) : TG ? new THREE.Vector3(-1.6, 0, .6) : new THREE.Vector3(.4, 0, 0); }
  // traffic: haulers, cutters and tugs crossing the view now and then, engines lit
  SPACE.ships = []; SPACE.next = wr(6, 14);
}
const _sv = new THREE.Vector3(), _sv2 = new THREE.Vector3();
const ROOM_LIST = Object.values(ROOMS); // asked for every speck of dust outside, every frame
function insideAnyRoom(x, y, z) { if (y <= -2) return false; for (let i = 0; i < ROOM_LIST.length; i++) { const r = ROOM_LIST[i]; if (x > r.x0 - 1.5 && x < r.x1 + 1.5 && z > r.z0 - 1.5 && z < r.z1 + 1.5 && y < (r.h || 4) + 2) return true; } return false; }
function spawnShip() {
  const g = new THREE.Group(), hull = mat(null, wr(0, 1) < .5 ? 0x6a6e72 : 0x8a7a5a, .6, .6), L = wr(14, 60);
  box(L * .18, L * .14, L, hull, 0, 0, 0, g); box(L * .3, L * .05, L * .25, hull, 0, 0, -L * .2, g); box(L * .12, L * .2, L * .15, hull, 0, L * .12, L * .3, g);
  const eng = new THREE.Sprite(new THREE.SpriteMaterial({ map: SPACE.flare[0].m.material.map, color: new THREE.Color(3, 1.6, .7), fog: false, depthWrite: false, blending: THREE.AdditiveBlending })); eng.scale.setScalar(L * .45); eng.position.z = -L * .55; g.add(eng);
  const lit = new THREE.Sprite(new THREE.SpriteMaterial({ map: SPACE.flare[0].m.material.map, color: new THREE.Color(3, .5, .4), fog: false, depthWrite: false, blending: THREE.AdditiveBlending })); lit.scale.setScalar(L * .12); lit.position.set(0, L * .1, L * .5); g.add(lit);
  const dir = WRNG() < .5 ? 1 : -1, far = wr(180, 520), y = wr(-60, 80), a0 = new THREE.Vector3(-dir * 900, y, -far + wr(-100, 100)), a1 = new THREE.Vector3(dir * 900, y + wr(-60, 60), -far + wr(-100, 100));
  if (TG && WRNG() < .5) { a0.set(far, y, -dir * 900); a1.set(far + wr(-80, 80), y, dir * 900); }
  g.position.copy(a0); g.lookAt(a1); scene.add(g); SPACE.ships.push({ g, a0, a1, t: 0, dur: wr(45, 80), lit });
}
function spaceTick(dt) {
  if (!SPACE.on) return;
  const cam = camera.position;
  SPACE.sun.position.copy(cam).addScaledVector(SUN_DIR, 1400); for (const s of SPACE.stars) s.position.copy(cam);
  SPACE.pmat.uniforms.t.value += dt;
  if (SPACE.blink) SPACE.blink.forEach((s, i) => { s.visible = ((G.t + i * .37) % 1.6) < .18; });
  dishes.forEach((d, i) => { d.rotation.x = Math.sin(G.t * .05 + i) * .15; });
  // dust: streams past, kept out of the rooms
  const p = SPACE.dp, v = SPACE.vel; for (let i = 0; i < p.length; i += 3) { let x = p[i] + v.x * dt, y = p[i + 1] + v.y * dt, z = p[i + 2] + v.z * dt;
    if (x - cam.x > 70) x -= 140; if (x - cam.x < -70) x += 140; if (z - cam.z > 50) z -= 140; if (z - cam.z < -90) z += 140;
    if (insideAnyRoom(x, y, z)) y += 8; p[i] = x; p[i + 1] = y; p[i + 2] = z; }
  SPACE.dust.geometry.attributes.position.needsUpdate = true;
  // ships
  if ((SPACE.next -= dt) <= 0) { SPACE.next = wr(18, 40); if (SPACE.ships.length < 3) spawnShip(); }
  for (let i = SPACE.ships.length - 1; i >= 0; i--) { const s = SPACE.ships[i]; s.t += dt / s.dur; s.g.position.lerpVectors(s.a0, s.a1, s.t); s.lit.visible = (G.t % 1.2) < .15; if (s.t >= 1) { scene.remove(s.g); SPACE.ships.splice(i, 1); } }
  // flare: is the sun on screen and in clear view through a window?
  _sv.copy(SPACE.sun.position).project(camera); const on = _sv.z < 1 && Math.abs(_sv.x) < 1.1 && Math.abs(_sv.y) < 1.1;
  if ((SPACE.seen -= dt) <= 0) { SPACE.seen = .2; SPACE.clear = false; if (on) { SPACE.ray.set(cam, SUN_DIR); const hit = SPACE.ray.intersectObject(level, true).find(h => !h.object.material.transparent); SPACE.clear = !hit; } }
  SPACE.vis = damp(SPACE.vis, on && SPACE.clear ? 1 : 0, 6, dt);
  for (const f of SPACE.flare) { f.m.visible = SPACE.vis > .01; if (!f.m.visible) continue; const x = lerp(_sv.x, -_sv.x * .6, f.t), y = lerp(_sv.y, -_sv.y * .6, f.t);
    _sv2.set(x, y, .5).unproject(camera).sub(cam).normalize().add(cam); f.m.position.copy(_sv2); f.m.material.opacity = SPACE.vis * (f.t === 0 ? .35 : .22) * (1 - Math.hypot(_sv.x, _sv.y) * .35); }
}
// ---- effects polish: smoke that lingers, fires on the wreckage, flames that flicker, rain that splashes and runs on the visor
function smoke(x, y, z, n = 3, dark = .5, size = 1.1, life = 3.5) { const c = new THREE.Color().setScalar(.35 + (1 - dark) * .4);
  for (let i = 0; i < n; i++) { puff(x, y, z, c.getHex(), 1, size, life, .35); const p = PUFFS[PUFFS.length - 1]; if (p && !p.glow) { p.o0 = .22 + dark * .12; p.vx += WIND.x * .6; p.vz += WIND.z * .6; p.smoke = true; } } }
const WIND = { x: HB ? .9 : .05, z: HB ? .25 : .02 };
// flame shader: a cone that's white at the root, orange, then gone, licking with noise
const FLAME_VS = 'varying vec2 vUv; varying float vY; uniform float t; void main(){ vUv = uv; vec3 p = position; float k = uv.y; p.x += sin(t * 13. + p.y * 6.) * .06 * k; p.z += cos(t * 11. + p.y * 5.) * .06 * k; vY = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }';
const FLAME_FS = `uniform float t, inten; uniform vec3 hot, cool; varying vec2 vUv; varying float vY;
  void main(){ float n = sin(vUv.x * 40. + t * 17.) * .5 + .5; float a = 1. - smoothstep(.3, 1., vY + n * .14); vec3 c = mix(hot, cool, smoothstep(0., .7, vY)) * inten;
    gl_FragColor = vec4(c * a, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
const FLAMES = [];
function flameMat(hot = 0xfff0c0, cool = 0xff6a10, inten = 3) { const m = new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, inten: { value: inten }, hot: { value: new THREE.Color(hot) }, cool: { value: new THREE.Color(cool) } }, vertexShader: FLAME_VS, fragmentShader: FLAME_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }); FLAMES.push(m); return m; }
if (HB) {
  for (const f of [HBS.skFlame, HBS.flame]) if (f) { f.material = flameMat(0xfff4d0, 0xff7a20, 3.2); }
  // wreckage still burning: a few fires that never quite go out, each with its smoke
  TERRA.fires = [];
  const spots = HL ? [[-7.4, -12.6], [5.4, -26.4], [-4.2, -38], [3.6, -37.6]] : RN ? Object.values(ROOMS).filter(r => r.open && !r.link).flatMap(r => [[r.x0 + 3, r.z0 + 4], [r.x1 - 3, r.z0 + 8]]) : [];
  for (const [x, z] of spots) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(.22 + i * .05, .9 - i * .15, 10, 1, true), flameMat(0xffc070, 0xff4a08, 1.35)); c.geometry.translate(0, .45 - i * .07, 0); c.position.set(Math.cos(i * 2.1) * .2, .02, Math.sin(i * 2.1) * .2); c.rotation.y = i; g.add(c); }
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFF_TEX, color: new THREE.Color(1.6, .6, .15), depthWrite: false, blending: THREE.AdditiveBlending, transparent: true, opacity: .4 })); glow.scale.setScalar(2.2); glow.position.y = .5; g.add(glow);
    for (let i = 0; i < 5; i++) debris(x + rnd(-.4, .4), .05, z + rnd(-.4, .4), 1, 0x222222, .2);
    TERRA.fires.push({ g, glow, x, z, t: rnd(0, 1) }); }
  // splashes: tiny rings where the rain lands on open ground near her
  TERRA.spl = []; const sg = new THREE.RingGeometry(.6, 1, 12).rotateX(-Math.PI / 2);
  for (let i = 0; i < 46; i++) { const m = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ color: 0xe8e0c0, transparent: true, opacity: 0, depthWrite: false })); m.visible = false; scene.add(m); TERRA.spl.push({ m, t: 1 }); }
}
// the Ox's engine hall breathes heat and smoke when the burn is on; the Processor hall too
const SMOKERS = [];
if (OX && ROOMS.engine) for (const x of [-5.5, 5.5]) SMOKERS.push({ x, y: 1.2, z: -57.5, rate: () => G.burn ? .12 : enc && enc.engine && enc.engine.started ? .5 : 2.5, t: 0, dark: .7 });
if (TF && ROOMS.hall) SMOKERS.push({ x: 0, y: 3, z: -44, rate: () => TFS.powered ? .5 : 3, t: 0, dark: .3 });
function effectsTick(dt) {
  for (const m of FLAMES) m.uniforms.t.value = G.t;
  if (TERRA.fires) for (const f of TERRA.fires) { const fl = .8 + .2 * Math.sin(G.t * 23 + f.x) * Math.sin(G.t * 9 + f.z); f.glow.material.opacity = .32 * fl; f.glow.scale.setScalar(2.2 + fl * .5);
    if ((f.t -= dt) <= 0 && Math.hypot(f.x - player.x, f.z - player.z) < 40) { f.t = rnd(.25, .5); smoke(f.x + rnd(-.2, .2), .9, f.z + rnd(-.2, .2), 1, .85, 1, 5); } }
  for (const sm of SMOKERS) if ((sm.t -= dt) <= 0 && Math.abs(sm.z - player.z) < 25) { sm.t = sm.rate(); smoke(sm.x, sm.y, sm.z, 1, sm.dark, 1.4, 4.5); }
  if (HB && TERRA.spl) { const raining = HBS.rainMesh && HBS.rainMesh.visible;
    if (raining) { TERRA.splAcc = (TERRA.splAcc || 0) + dt * (EVS && EVS.stormT > 0 ? 70 : 40);
      while (TERRA.splAcc > 1) { TERRA.splAcc--; const r = TERRA.spl.find(o => o.t >= 1); if (!r) break; const a = Math.random() * 6.28, d = 1 + Math.sqrt(Math.random()) * 9;
        r.t = 0; r.m.position.set(player.x + Math.cos(a) * d, .015, player.z + Math.sin(a) * d); r.m.visible = true; } }
    for (const r of TERRA.spl) { if (r.t >= 1) continue; r.t += dt * 4; r.m.scale.setScalar(.02 + r.t * .07); r.m.material.opacity = .45 * (1 - r.t); if (r.t >= 1) r.m.visible = false; } }
  // drops on the visor: they gather in the rain, run, and clear indoors
  const wetView = HB && HBS.rainMesh && HBS.rainMesh.visible && G.phase === 'play' ? (EVS && EVS.stormT > 0 ? 1 : .65) : 0;
  POST.rain = damp(POST.rain || 0, wetView, wetView > (POST.rain || 0) ? .4 : .25, dt);
}
// a sheet of drops for the visor: offset vectors in RG, coverage in A, so the composite can bend the view through them
const DROPS = (() => { const N = 256, d = new Uint8Array(N * N * 4); for (let i = 0; i < d.length; i += 4) { d[i] = d[i + 1] = 128; d[i + 2] = 0; d[i + 3] = 0; }
  const drop = (cx, cy, r, sy = 1) => { for (let y = -r * sy | 0; y <= r * sy; y++) for (let x = -r | 0; x <= r; x++) { const nx = x / r, ny = y / (r * sy), q = nx * nx + ny * ny; if (q > 1) continue;
    const px = ((cx + x) % N + N) % N, py = ((cy + y) % N + N) % N, o = (py * N + px) * 4, h = Math.sqrt(1 - q); d[o] = 128 + nx * 110 * (1 - h * .3) | 0; d[o + 1] = 128 + ny * 110 * (1 - h * .3) | 0; d[o + 2] = 255 * h | 0; d[o + 3] = 255; } };
  for (let i = 0; i < 70; i++) drop(Math.random() * N | 0, Math.random() * N | 0, 2 + Math.random() * 5);
  for (let i = 0; i < 9; i++) { const x = Math.random() * N | 0, y = Math.random() * N | 0, r = 2 + Math.random() * 2; for (let k = 0; k < 8; k++) drop(x, y + k * r * 1.6, r * (1 - k * .06), 1.3); } // runs
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })();
// ---------------------------------------------------------------- dressing: three generations of repairs
// Lore Bible: "old, patched, lived in, three generations of repairs on every wall." The clutter that makes a set feel used:
// the tug's mess, Lowmarket's square and lane, and the wreck-litter of a Harbor site. All of it against walls or out
// of the walking lines; only the big pieces block.
{ const rr = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(41), R = (a, b) => a + rr() * (b - a);
  const metal = c => mat(TEX.hull, c, .7, .55), plain = (c, r = .8, m = .2) => mat(null, c, r, m);
  const rivets = (x, y, z, w, h, axis, parent) => { const rm = plain(0x3a3630, .5, .8); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(.018, 6, 4), rm);
      if (axis === 'x') s.position.set(x, y + v * (h / 2 - .05), z + u * (w / 2 - .05)); else s.position.set(x + u * (w / 2 - .05), y + v * (h / 2 - .05), z); parent.add(s); } };
  if (TG) { // the mess
    for (let i = 0; i < 7; i++) { const w = R(.5, 1.1), h = R(.4, .9), y = R(1.1, 2.6), z = R(-7.4, -.8), c = [0x6a6258, 0x7a6e5a, 0x5a5e62, 0x8a7a62, 0x55524a][i % 5];
      box(.02, h, w, metal(c), -4.47, y, z, level); rivets(-4.455, y, z, w, h, 'x', level); }
    for (const x of [-3.4, -2.9, 3.6]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, 8, 6), plain(0x2a2826, .6, .5)); c.rotation.x = Math.PI / 2; c.position.set(x, 3.05, -4); level.add(c); }
    for (const [z, col] of [[-.8, 0x5a4a3a], [-1.4, 0x3a4a5a], [-2, 0x4a3a2a]]) { box(.12, .04, .04, M.beam, -4.42, 2.05, z, level); const bag = new THREE.Mesh(new THREE.CapsuleGeometry(.13, .35, 4, 8), plain(col, .95, 0)); bag.position.set(-4.3, 1.62, z); level.add(bag); }
    const board = canvasTex(256, 192, (g, w, h) => { g.fillStyle = '#4a3a2a'; g.fillRect(0, 0, w, h); const note = (x, y, rot, lines, c = '#e8e0cc') => { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = c; g.fillRect(-46, -30, 92, 60); g.fillStyle = '#2a2420'; g.font = '11px monospace'; lines.forEach((l, i) => g.fillText(l, -40, -14 + i * 13)); g.restore(); };
      note(60, 50, -.06, ['FILTER ROTA', 'MON  NOOR', 'TUE  RUSLAN', 'WED  —']); note(186, 46, .05, ['NO SINGING', 'IN THE MESS', '  — D. SEALER']); note(70, 140, .04, ['DEBT TO THE', 'CONCESSION:', `${(SAVE.debt ?? 4000)} h`], '#f0d8a0'); note(190, 138, -.08, ['MIDWATCH', 'LANTERN', 'FUND: 3 h']); }, false);
    { const b = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .82), new THREE.MeshStandardMaterial({ map: board, roughness: .9 })); b.position.set(-2.8, 1.7, -.04); b.rotation.y = Math.PI; level.add(b); }
    const lamp = new THREE.Mesh(new THREE.ConeGeometry(.22, .18, 16, 1, true), plain(0x3a3a34, .5, .7)); lamp.position.set(0, 2.55, -4.5); level.add(lamp);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.06, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd8a0 })); bulb.position.set(0, 2.47, -4.5); level.add(bulb); box(.01, .5, .01, M.beam, 0, 2.85, -4.5, level);
    for (let i = 0; i < 4; i++) { const t = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .09, 10), plain([0x8a3a2a, 0x3a6a8a, 0xb89a3a, 0x6a6a6a][i], .4, .6)); t.position.set(-.95 + (i % 2) * .11, .86 + Math.floor(i / 2) * .09, -4.15); level.add(t); }
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(.06, .05, .1, 10), plain(0x2a2420, .9, 0)); cup.position.set(.7, .86, -4.85); level.add(cup);
  }
  if (LM) { // Lowmarket: awnings, goods, lantern strings across the lane
    const awn = [0xb8442a, 0x2a6a6a, 0xd8a040, 0x5a3a6a, 0x3a6a3a, 0xa86a2a];
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { const z = -2.6 - i * 4, a = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.4), new THREE.MeshStandardMaterial({ color: awn[(i + (sx > 0 ? 3 : 0)) % 6], roughness: .9, side: THREE.DoubleSide }));
      a.position.set(sx * 9.4, 3, z); a.rotation.set(0, sx * Math.PI / 2, 0); a.rotateX(-.5); scene.add(a);
      for (let k = 0; k < 3; k++) { const c = box(R(.35, .55), R(.25, .45), R(.35, .5), metal([0x8a7a52, 0x6a5a3a, 0x7a6a4a][k]), sx * R(8.7, 9.3), .2, z + R(-.9, .9), scene); c.position.y = c.geometry.parameters ? .2 : .2;
        for (let g = 0; g < 4; g++) { const gd = new THREE.Mesh(new THREE.SphereGeometry(.05, 6, 5), plain([0xc8a040, 0x8ab84a, 0xd86a3a, 0xe8e0c8][g], .7, 0)); gd.position.set(c.position.x + R(-.12, .12), .45, c.position.z + R(-.12, .12)); scene.add(gd); } }
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, 1.1, 10), plain(awn[(i + 2) % 6], .95, 0)); bolt.position.set(sx * 9.6, .55, z - 1.4); bolt.rotation.z = sx * .25; scene.add(bolt); }
    const lantM = new THREE.MeshBasicMaterial({ color: 0xffb060 });
    for (let z = -16; z > -29; z -= 3) { const line = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, 7, 4), plain(0x2a2420)); line.rotation.z = Math.PI / 2; line.position.set(0, 4.1, z); scene.add(line);
      for (let x = -3; x <= 3; x += 1.2) { const l = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), lantM); l.position.set(x, 3.95 - Math.cos(x / 3.5 * Math.PI / 2) * .15, z); scene.add(l); } }
  }
  if (HB && !LD) { // a Harbor site: what a landing three centuries back leaves lying about
    const rust = c => mat(TEX.hull, c, .9, .45), acidM = new THREE.MeshBasicMaterial({ color: 0x9ab83a, transparent: true, opacity: .35, depthWrite: false });
    for (let i = 0; i < 14; i++) { const side = rr() < .5 ? -1 : 1, near = i < 6, x = side * (near ? R(13, 15.5) : R(17, 34)), z = R(-38, -6), k = i % 4;
      if (k === 0) { const t = new THREE.Mesh(new THREE.CylinderGeometry(R(.8, 1.3), R(.8, 1.3), R(2.5, 4), 14), rust(0x7a6a58)); t.rotation.set(R(-.4, .4), R(0, 3), Math.PI / 2 + R(-.3, .3)); t.position.set(x, R(.1, .5), z); scene.add(t); if (near) blockers.push({ x0: x - 1.4, x1: x + 1.4, z0: z - 1.4, z1: z + 1.4 }); }
      if (k === 1) for (let r = 0; r < 4; r++) { const rib = box(.25, R(2.4, 3.6), .25, rust(0x5a5248), x + r * .9 * side, 1.2, z + R(-.2, .2), scene); rib.rotation.z = side * R(.3, .6); }
      if (k === 2) { const pnl = box(R(1.4, 2.4), .08, R(1, 1.6), rust(0x8a7a62), x, .06, z, scene); pnl.rotation.set(R(-.15, .15), R(0, 3), R(-.15, .15)); const st = new THREE.Mesh(new THREE.CircleGeometry(R(.3, .6), 14), acidM); st.rotation.x = -Math.PI / 2; st.position.set(x + R(-.3, .3), .12, z + R(-.3, .3)); scene.add(st); }
      if (k === 3) { const coil = new THREE.Mesh(new THREE.TorusGeometry(R(.35, .6), .07, 6, 20), plain(0x3a3632, .7, .6)); coil.rotation.x = Math.PI / 2 - R(0, .4); coil.position.set(x, .1, z); scene.add(coil); } }
  }
}
// ================================================================ MERIDIAN · THE FLOOR (#meridian)
// The drum from the inside: a promenade that runs along the axis, so the street is flat while the Floor rises on
// both sides and closes overhead six kilometres up. 20 km long, 6 km across, a turn every 116 seconds, 0.9 g.
// The lightline down the axis goes amber every evening. Twelve spokes. The forward cap behind you, the aft cap
// lost in the haze. Thrown balls curve. Laundry across the street, kites in the spin wind, her statue's chin wrong.
const MER = { R: 3000, Z0: 3900, Z1: -16100, w: Math.PI * 2 / 116, seen: {}, day: .55, capLampPts: [] };
if (MF || SP || LM) {
  MER.W = new THREE.Group(); scene.add(MER.W); // the drum and its axis, movable: the Floor walks it from below, the Spine floats at its middle
  const R = MER.R, L = MER.Z0 - MER.Z1, ZC = (MER.Z0 + MER.Z1) / 2;
  camera.far = 26000; camera.near = .25; camera.updateProjectionMatrix();
  scene.background.set(0x9ab0c0); scene.fog = new THREE.Fog(0xb8c4c8, 200, 12000);
  hemi.color.set(0xfff2dc); hemi.groundColor.set(0x6a6658); hemi.intensity = 1.5; keyLight.color.set(0xfff0d8); keyLight.intensity = 1.25;
  if (MF) { player.x = 0; player.z = 6; player.yaw = Math.PI; G.checkpoint = { x: 0, z: 4 }; }
  // ---- the Floor, painted: districts, roads, parks, reservoirs, fields, air plants. U goes round the drum, V down its length
  const big = !COARSE, TW = big ? 4096 : 2048, TH = big ? 2048 : 1024;
  const day = document.createElement('canvas'); day.width = TW; day.height = TH; const g = day.getContext('2d');
  const nite = document.createElement('canvas'); nite.width = TW; nite.height = TH; const n = nite.getContext('2d'); n.fillStyle = '#000'; n.fillRect(0, 0, TW, TH);
  const rr = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(9091); const R_ = (a, b) => a + rr() * (b - a);
  g.fillStyle = '#5c6650'; g.fillRect(0, 0, TW, TH);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${R_(60, 120) | 0},${R_(80, 130) | 0},${R_(50, 90) | 0},.25)`; g.beginPath(); g.ellipse(R_(0, TW), R_(0, TH), R_(20, 160), R_(10, 80), 0, 0, 7); g.fill(); }
  const town = (x, y, w, h, dense, roofs) => { for (let i = 0; i < w * h * dense / 60; i++) { const bx = x + R_(0, w), by = y + R_(0, h), bw = R_(2, 6), bh = R_(2, 7);
      g.fillStyle = roofs[(rr() * roofs.length) | 0]; g.fillRect(bx, by, bw, bh); if (rr() < .55) { n.fillStyle = `rgba(255,${R_(180, 225) | 0},${R_(110, 160) | 0},${R_(.5, 1)})`; n.fillRect(bx + bw / 2, by + bh / 2, 1.4, 1.4); } } };
  const roofsA = ['#8a8580', '#9a6a52', '#6c7378', '#a09a8c', '#5c6468', '#8c5a48'], roofsB = ['#5a5550', '#6a5a4c', '#4c5054', '#787068'];
  for (let i = 0; i < 70; i++) { const w = R_(80, 300), h = R_(60, 260); town(R_(0, TW), R_(0, TH), w, h, R_(2, 4), rr() < .3 ? roofsB : roofsA); }
  for (let i = 0; i < 26; i++) { const x = R_(0, TW), y = R_(0, TH), w = R_(40, 140), h = R_(80, 300); g.fillStyle = '#2e5c66'; g.beginPath(); g.ellipse(x, y, w / 2, h / 2, 0, 0, 7); g.fill(); g.strokeStyle = '#c8c4a8'; g.lineWidth = 3; g.stroke(); g.fillStyle = 'rgba(160,210,230,.25)'; g.beginPath(); g.ellipse(x - w * .1, y - h * .1, w * .3, h * .3, 0, 0, 7); g.fill(); } // reservoirs
  for (let i = 0; i < 40; i++) { const x = R_(0, TW), y = R_(0, TH), w = R_(40, 150), h = R_(40, 150); g.fillStyle = '#4f6a3a'; g.fillRect(x, y, w, h); g.fillStyle = '#3a5230'; for (let k = 0; k < w * h / 40; k++) { g.beginPath(); g.arc(x + R_(0, w), y + R_(0, h), R_(1, 3), 0, 7); g.fill(); } } // parks
  for (let i = 0; i < 30; i++) { const x = R_(0, TW), y = R_(0, TH), w = R_(60, 200), h = R_(100, 300); for (let k = 0; k < w; k += 6) { g.fillStyle = k % 12 ? '#7a8a4a' : '#6a7a3e'; g.fillRect(x + k, y, 6, h); } } // fields
  for (let i = 0; i < 12; i++) { const x = R_(0, TW), y = R_(0, TH); g.fillStyle = '#7a7c7e'; g.fillRect(x, y, 70, 70); g.strokeStyle = '#4a4c4e'; g.lineWidth = 3; for (const [a, b] of [[18, 18], [52, 18], [35, 50]]) { g.beginPath(); g.arc(x + a, y + b, 12, 0, 7); g.stroke(); } n.fillStyle = 'rgba(180,220,255,.7)'; n.fillRect(x + 30, y + 30, 8, 8); } // air plants
  g.strokeStyle = '#8a8478'; n.strokeStyle = 'rgba(255,200,130,.55)';
  for (let k = 0; k < 24; k++) { const x = k / 24 * TW + R_(-10, 10); g.lineWidth = 3; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + R_(-30, 30), TH); g.stroke(); n.lineWidth = 1.2; n.beginPath(); n.moveTo(x, 0); n.lineTo(x, TH); n.stroke(); } // arterials along the length
  for (let k = 0; k < 40; k++) { const y = k / 40 * TH + R_(-8, 8); g.lineWidth = 2; g.beginPath(); g.moveTo(0, y); g.lineTo(TW, y); g.stroke(); } // ring roads
  for (let k = 0; k < 12; k++) { const x = (k % 4) / 4 * TW, y = (1 - [460, 6800, 13100][k / 4 | 0] / L) * TH; g.fillStyle = '#3a3e42'; g.beginPath(); g.arc(x, TH - y, 14, 0, 7); g.fill(); } // spoke feet
  const mk = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
  MER.U = { map: { value: mk(day) }, lit: { value: mk(nite) }, dayK: { value: 1 }, nightK: { value: 0 }, tint: { value: new THREE.Color(1, 1, 1) }, haze: { value: new THREE.Color(0xb8c4c8) }, hazeD: { value: 16000 },
    dayT: { value: .55 }, lag: { value: .07 }, sOff: { value: 0 }, sScale: { value: 1 } };
  const drumMat = (U, extra = {}) => new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, ...extra,
    vertexShader: 'varying vec2 vUv; varying float vD; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.); vD = length(mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: `uniform sampler2D map, lit; uniform float dayK, nightK, hazeD, dayT, lag, sOff, sScale; uniform vec3 tint, haze; varying vec2 vUv; varying float vD;
      float hsh(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      void main(){
        // this stretch of the drum's own hour: the evening reaches the aft end a little after the forward cap
        float s = sOff + (1. - vUv.y) * sScale, d = fract(dayT - s * lag);
        float am = smoothstep(.58, .66, d) * (1. - smoothstep(.74, .8, d)), ni = smoothstep(.72, .8, d) * (1. - smoothstep(.95, 1., d)) + (d < .06 ? 1. - smoothstep(0., .06, d) : 0.);
        float on = (ni + am * .3) * 1.35, cell = hsh(floor(vUv * vec2(160., 220.))); float lightsOn = smoothstep(cell - .04, cell + .04, on); // districts come on block by block
        vec3 tn = mix(vec3(1.), vec3(1.15, .82, .58), am);
        vec3 c = texture2D(map, vUv).rgb * tn * (1. - ni * .82) + texture2D(lit, vUv).rgb * lightsOn * 3.2;
        vec3 hz = mix(vec3(.72, .77, .78), vec3(.85, .66, .47), am) * (1. - ni * .85);
        float f = 1. - exp(-vD / hazeD); c = mix(c, hz, f * .78);
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  // the whole drum: drawn first, behind everything, so its distance never fights the near ground
  MER.drum = new THREE.Mesh(new THREE.CylinderGeometry(R, R, L, 160, 1, true, Math.PI, Math.PI * 2), drumMat(MER.U, { depthTest: false, depthWrite: false }));
  MER.drum.rotation.x = Math.PI / 2; MER.drum.position.set(0, R - .6, ZC); MER.drum.renderOrder = -20; MER.W.add(MER.drum);
  // the caps: the forward one behind the start, terraced, the Berth Hall lit near the axis; the aft one lost in haze
  const capLit = fwd => { const c = document.createElement('canvas'); c.width = c.height = 512; const q = c.getContext('2d'); q.fillStyle = '#000'; q.fillRect(0, 0, 512, 512); // night on the cap: windows only
    for (let i = 0; i < 1600; i++) { const a = rr() * 6.28, r = R_(20, 250); q.fillStyle = `rgba(255,${R_(190, 230) | 0},${R_(120, 170) | 0},${R_(.3, .9)})`; q.fillRect(256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 1.5, 1.5); }
    if (fwd) { q.fillStyle = '#ffe0a0'; q.beginPath(); q.arc(256, 256, 16, 0, 7); q.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const capTex = fwd => { const c = document.createElement('canvas'); c.width = c.height = 1024; const q = c.getContext('2d'); q.fillStyle = fwd ? '#5a5e62' : '#4a4e52'; q.fillRect(0, 0, 1024, 1024);
    for (let r = 500; r > 30; r -= R_(14, 40)) { q.strokeStyle = `rgba(${rr() < .5 ? '0,0,0' : '255,250,240'},${R_(.08, .2)})`; q.lineWidth = R_(2, 8); q.beginPath(); q.arc(512, 512, r, 0, 7); q.stroke(); }
    for (let i = 0; i < 900; i++) { const a = rr() * 6.28, r = R_(40, 500); q.fillStyle = `rgba(255,${R_(190, 230) | 0},${R_(120, 170) | 0},${R_(.3, .9)})`; q.fillRect(512 + Math.cos(a) * r, 512 + Math.sin(a) * r, 2, 2); }
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; q.fillStyle = '#2a2e32'; q.save(); q.translate(512, 512); q.rotate(a); q.fillRect(-8, 0, 16, 500); q.restore(); }
    if (fwd) { q.fillStyle = '#d8c8a0'; q.beginPath(); q.arc(512, 512, 26, 0, 7); q.fill(); q.strokeStyle = '#ffe0a0'; q.lineWidth = 6; q.beginPath(); q.arc(512, 512, 40, 0, 7); q.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  MER.caps = [];
  for (const [z, fwd] of [[MER.Z0, true], [MER.Z1, false]]) { const U = { ...MER.U, map: { value: capTex(fwd) }, lit: { value: capLit(fwd) }, sOff: { value: fwd ? 0 : 1 }, sScale: { value: 0 } };
    const cap = new THREE.Mesh(new THREE.CircleGeometry(R, 96), drumMat(U, { depthTest: false, depthWrite: false, side: THREE.DoubleSide })); cap.position.set(0, R, z); cap.renderOrder = -19; MER.W.add(cap); MER.caps.push(U); }
  // the near Floor: a finer patch under the promenade, where buildings stand on the curve
  const NT = 2048, near = document.createElement('canvas'); near.width = near.height = NT; const q = near.getContext('2d'), TH0 = .42, NZ0 = 700, NZ1 = -2600;
  q.fillStyle = '#4c5144'; q.fillRect(0, 0, NT, NT);
  for (let i = 0; i < 420; i++) { q.fillStyle = ['#3e5a30', '#5c5850', '#45483e', '#566a3a'][(rr() * 4) | 0]; q.fillRect(R_(0, NT), R_(0, NT), R_(10, 60), R_(10, 60)); }
  for (let i = 0; i < 1400; i++) { q.fillStyle = 'rgba(20,20,18,.55)'; q.fillRect(R_(0, NT), R_(0, NT), R_(4, 12), R_(4, 14)); } // footprints and yards
  q.strokeStyle = '#2c2c2a'; q.lineWidth = 6; for (let k = 0; k < 30; k++) { const x = R_(0, NT); q.beginPath(); q.moveTo(x, 0); q.lineTo(x, NT); q.stroke(); } for (let k = 0; k < 40; k++) { const y = R_(0, NT); q.beginPath(); q.moveTo(0, y); q.lineTo(NT, y); q.stroke(); }
  for (let i = 0; i < 6; i++) { const x = R_(0, NT), y = R_(0, NT); q.fillStyle = '#2e5c66'; q.beginPath(); q.ellipse(x, y, R_(30, 70), R_(50, 120), 0, 0, 7); q.fill(); }
  const nearT = new THREE.CanvasTexture(near); nearT.colorSpace = THREE.SRGBColorSpace; nearT.anisotropy = 8;
  const NU = { ...MER.U, map: { value: nearT }, lit: { value: MER.U.lit.value }, sOff: { value: (MER.Z0 - NZ0) / L }, sScale: { value: (NZ0 - NZ1) / L } };
  const ng = new THREE.CylinderGeometry(R, R, NZ0 - NZ1, 96, 1, true, -TH0, TH0 * 2);
  MER.near = new THREE.Mesh(ng, drumMat(NU)); MER.near.rotation.x = Math.PI / 2; MER.near.position.set(0, R - .3, (NZ0 + NZ1) / 2); MER.near.renderOrder = -2; MER.W.add(MER.near); MER.NU = NU;
  // ---- buildings standing on the curve, near enough to have shape
  const onFloor = (x, z) => { const th = x / R; return [R * Math.sin(th), R - R * Math.cos(th), z, th]; };
  const fms = [1, 2, 3].map(i => facadeTex(i * 131 + 7, .22)), cnt = COARSE ? 2400 : 5200, per = Math.ceil(cnt / 3); MER.facades = [...fms];
  // buildings on the curve, laid out on streets: blocks of four between 12 m streets, so you can look down a street and see it climb
  const bgeo = new THREE.BoxGeometry(1, 1, 1); MER.inst = fms.map(m => { const im = new THREE.InstancedMesh(bgeo, m, per); im.count = 0; im.castShadow = im.receiveShadow = true; MER.W.add(im); return im; });
  const keepOut = (x, z) => (Math.abs(x) < 34 && z > -520) || (x > 0 && x < 440 && z > -345 && z < -160) || (x < -30 && x > -60 && z > -190 && z < -110) || (x > 34 && x < 54);
  const roofs = [], lampsAt = [];
  { const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), lim = COARSE ? 480 : 600;
    for (let gx = -lim; gx <= lim; gx += 44) for (let gz = NZ1 + 60; gz <= NZ0 - 60; gz += 58) {
      lampsAt.push([gx + 22, gz + 29]);
      for (const [ox, oz] of [[-8.5, -12], [8.5, -12], [-8.5, 12], [8.5, 12]]) { const x = gx + ox + R_(-1.5, 1.5), z = gz + oz + R_(-1.5, 1.5); if (keepOut(x, z) || rr() < .1) continue;
        const im = MER.inst[(rr() * 3) | 0]; if (im.count >= per) continue; const [px, py, pz, th] = onFloor(x, z), w = R_(12, 15.5), d = R_(16, 21), h = R_(8, 30) * (Math.abs(x) < 150 ? .75 : 1);
        v.set(px - Math.sin(th) * h / 2, py + Math.cos(th) * h / 2, pz); q4.setFromEuler(e.set(0, 0, th)); m4.compose(v, q4, sc.set(w, h, d)); im.setMatrixAt(im.count++, m4);
        if (rr() < .4) roofs.push([x, z, h, rr() < .5]); } } }
  // rooftops: water tanks on legs, and roof gardens
  { const tg = new THREE.CylinderGeometry(1.6, 1.6, 3, 12), gg = new THREE.BoxGeometry(1, .4, 1), tanks = roofs.filter(r => r[3]), gardens = roofs.filter(r => !r[3]);
    const ti = new THREE.InstancedMesh(tg, mat(TEX.hull, 0x8a7a68, .7, .4), tanks.length), gi = new THREE.InstancedMesh(gg, new THREE.MeshStandardMaterial({ color: 0x4f6a3a, roughness: 1 }), gardens.length), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
    tanks.forEach(([x, z, h], k) => { const [px, py, pz, th] = onFloor(x + 2, z - 3), up = h + 2.2; m4.compose(v.set(px - Math.sin(th) * up, py + Math.cos(th) * up, pz), q4.setFromEuler(e.set(0, 0, th)), sc.set(1, 1, 1)); ti.setMatrixAt(k, m4); });
    gardens.forEach(([x, z, h], k) => { const [px, py, pz, th] = onFloor(x, z), up = h + .2; m4.compose(v.set(px - Math.sin(th) * up, py + Math.cos(th) * up, pz), q4.setFromEuler(e.set(0, 0, th)), sc.set(9, 1, 12)); gi.setMatrixAt(k, m4); });
    MER.W.add(ti, gi); }
  // street lamps at the crossings: nothing by day, a grid of light climbing the curve at night
  { const pts = []; for (const [x, z] of lampsAt) { if (keepOut(x, z)) continue; const [px, py, pz, th] = onFloor(x, z); pts.push(px - Math.sin(th) * 6, py + Math.cos(th) * 6, pz); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    MER.streetLamps = new THREE.Points(g, new THREE.PointsMaterial({ map: PUFF_TEX, color: new THREE.Color(2.4, 1.8, 1.1), size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); MER.W.add(MER.streetLamps); }
  // an elevated tram line beside the promenade, over the rooftops, and trams on it
  { const TX = 44, TY = 17, z0 = NZ0 - 80, z1 = NZ1 + 80, segs = [];
    for (let z = z0; z > z1; z -= 32) { segs.push(bakeGeo(new THREE.BoxGeometry(1.6, TY, 1.6), TX, TY / 2, z)); segs.push(bakeGeo(new THREE.BoxGeometry(5, 1.2, 1.6), TX, TY - .6, z)); }
    segs.push(bakeGeo(new THREE.BoxGeometry(6, .7, z0 - z1), TX, TY, (z0 + z1) / 2)); for (const ox of [-1.4, 1.4]) segs.push(bakeGeo(new THREE.BoxGeometry(.25, .25, z0 - z1), TX + ox, TY + .5, (z0 + z1) / 2));
    MER.W.add(new THREE.Mesh(mergeGeos(segs), mat(null, 0x4a4e52, .6, .6)));
    const carM = mat(TEX.hull, 0xb8c0c4, .45, .55), winM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.4, 1) });
    MER.trams = []; for (const [dir, ph] of [[1, 0], [-1, .5]]) { const g = new THREE.Group(); for (let c = 0; c < 3; c++) { box(3, 3.2, 14, carM, 0, 0, c * 14.6, g, 'fit'); box(3.06, .9, 12.6, winM, 0, .5, c * 14.6, g); } g.position.set(TX + dir * 1.4, TY + 2.2, 0); MER.W.add(g); MER.trams.push({ g, dir, ph, z0, z1 }); }
    // and far trams, running the length of the drum on the curve
    for (let k = 0; k < 10; k++) { const th = (k / 10) * Math.PI * 2 + .2, g = new THREE.Group(); for (let c = 0; c < 3; c++) box(4, 4, 18, carM, 0, 0, c * 19, g, 'fit'); box(4.1, 1.4, 54, winM, 0, .4, 19, g); g.rotation.z = th; MER.W.add(g); MER.trams.push({ g, far: true, th, dir: k % 2 ? 1 : -1, ph: k * .13, z0: MER.Z0 - 300, z1: MER.Z1 + 300 }); } }
  // a footbridge arching over Number Six reservoir, following the curve, lamps along it
  { const segs = [], bulbs = []; for (let x = 24; x < 420; x += 8) { const [px, py, pz, th] = onFloor(x, -250), up = 6 + Math.sin((x - 24) / 396 * Math.PI) * 4;
      segs.push(bakeGeo(new THREE.BoxGeometry(8.6, .35, 3.2), px - Math.sin(th) * up, py + Math.cos(th) * up, pz, 0, 0, th));
      for (const oz of [-1.5, 1.5]) segs.push(bakeGeo(new THREE.BoxGeometry(8.6, .12, .12), px - Math.sin(th) * (up + 1.1), py + Math.cos(th) * (up + 1.1), pz + oz, 0, 0, th));
      if ((x - 24) % 40 === 0) { segs.push(bakeGeo(new THREE.BoxGeometry(1.2, up, 1.2), px - Math.sin(th) * up / 2, py + Math.cos(th) * up / 2, pz, 0, 0, th)); bulbs.push(px - Math.sin(th) * (up + 2.2), py + Math.cos(th) * (up + 2.2), pz); } }
    MER.W.add(new THREE.Mesh(mergeGeos(segs), mat(null, 0x8a8478, .7, .3)));
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(bulbs, 3));
    MER.bridgeLamps = new THREE.Points(g, new THREE.PointsMaterial({ map: PUFF_TEX, color: new THREE.Color(2.6, 2, 1.2), size: 6, sizeAttenuation: true, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); MER.W.add(MER.bridgeLamps); }
  // trees in the parks and along the near streets
  { const tg = lumpGeo(2, .25, 3), im = new THREE.InstancedMesh(tg, new THREE.MeshStandardMaterial({ color: 0x4a6a34, roughness: .9 }), COARSE ? 300 : 700), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(); let k = 0;
    while (k < im.count) { const x = R_(-1100, 1100), z = R_(NZ1 + 40, NZ0 - 40); if (Math.abs(x) < 26 && z > -520) continue; if (x > 0 && x < 440 && z > -345 && z < -160) continue; if (x > 34 && x < 54) continue; const [px, py, pz, th] = onFloor(x, z), s = R_(2.5, 6);
      v.set(px + Math.sin(-th) * s, py + Math.cos(th) * s, pz); m4.compose(v, q4.setFromEuler(e.set(0, rr() * 6, th)), sc.set(s, s * 1.2, s)); im.setMatrixAt(k++, m4); } im.castShadow = true; MER.W.add(im); }
  // ---- the axis: the Spine as an open truss, the lightline glowing down its middle
  const lineShader = (k, add) => new THREE.ShaderMaterial({ uniforms: { dayT: MER.U.dayT, lag: MER.U.lag, k: { value: k } }, fog: false, transparent: add, depthWrite: !add, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, side: add ? THREE.DoubleSide : THREE.FrontSide,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float dayT, lag, k; varying vec2 vUv;
      void main(){ float d = fract(dayT - (1. - vUv.y) * lag); float am = smoothstep(.58, .66, d) * (1. - smoothstep(.74, .8, d)), ni = smoothstep(.72, .8, d) * (1. - smoothstep(.95, 1., d)) + (d < .06 ? 1. - smoothstep(0., .06, d) : 0.);
        vec3 c = mix(vec3(1., .97, .9), vec3(1., .62, .26), am) * 3. * (1. - ni * .8) * k; gl_FragColor = vec4(c, ${add ? '.25' : '1.'});
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  MER.lineMat = lineShader(1, false);
  const line = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, L, 16, 1, true), MER.lineMat); line.rotation.x = Math.PI / 2; line.position.set(0, R, ZC); MER.W.add(line);
  MER.glowMat = lineShader(.3, true);
  const glow = new THREE.Mesh(new THREE.CylinderGeometry(40, 40, L, 16, 1, true), MER.glowMat); glow.rotation.x = Math.PI / 2; glow.position.copy(line.position); MER.W.add(glow);
  const spineM = new THREE.MeshStandardMaterial({ color: 0x3a3e44, roughness: .8, metalness: .5, fog: false }), sp = [];
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .4; sp.push(bakeGeo(new THREE.CylinderGeometry(4, 4, L, 6), Math.cos(a) * 55, R + Math.sin(a) * 55, ZC, Math.PI / 2)); }
  for (let z = MER.Z1 + 500; z < MER.Z0; z += 900) sp.push(bakeGeo(new THREE.TorusGeometry(58, 5, 6, 24), 0, R, z));
  MER.W.add(new THREE.Mesh(mergeGeos(sp), spineM));
  // ---- the forward cap, grand: terraces stepping down the cap wall like an amphitheatre, gardens on the shelves and windows
  // in the risers; the old Patience's bridge set into the cap near the axis, its window band the Berth Hall's; a grand stair up
  { const Z0 = MER.Z0, tiers = [[2700, 300], [2420, 250], [2150, 205], [1880, 165], [1620, 130], [1380, 100], [1160, 75]];
    const garden = (() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const q = c.getContext('2d'), e = document.createElement('canvas'); e.width = 1024; e.height = 128; const qe = e.getContext('2d'); qe.fillStyle = '#000'; qe.fillRect(0, 0, 1024, 128);
      q.fillStyle = '#4c6a3a'; q.fillRect(0, 0, 1024, 128); for (let i = 0; i < 500; i++) { q.fillStyle = ['#3a5a2c', '#6a8a4a', '#8a8070', '#c8c0a8'][(rr() * 4) | 0]; q.fillRect(R_(0, 1024), R_(0, 128), R_(4, 30), R_(3, 18)); }
      for (let i = 0; i < 700; i++) { const x = R_(0, 1024), y = R_(0, 128); qe.fillStyle = `rgba(255,${R_(200, 235) | 0},${R_(140, 180) | 0},${R_(.4, 1)})`; qe.fillRect(x, y, 2, 2); }
      const t = new THREE.CanvasTexture(c), te = new THREE.CanvasTexture(e); t.colorSpace = te.colorSpace = THREE.SRGBColorSpace; t.wrapS = te.wrapS = THREE.RepeatWrapping; t.repeat.set(24, 1); te.repeat.set(24, 1); return new THREE.MeshStandardMaterial({ map: t, emissiveMap: te, emissive: 0xffffff, emissiveIntensity: .2, roughness: .95, side: THREE.BackSide }); })();
    const riserM = facadeTex(991, .3); riserM.side = THREE.DoubleSide; riserM.map.repeat.set(60, 2); riserM.emissiveMap.repeat.set(60, 2); MER.facades.push(garden, riserM);
    let rOut = R; for (const [rIn, depth] of tiers) {
      const shelf = new THREE.Mesh(new THREE.CylinderGeometry(rIn, rIn, depth, 160, 1, true), garden); shelf.rotation.x = Math.PI / 2; shelf.position.set(0, R, Z0 - depth / 2); MER.W.add(shelf);
      const riser = new THREE.Mesh(new THREE.RingGeometry(rIn, rOut, 160, 1), riserM); riser.position.set(0, R, Z0 - depth); riser.rotation.y = Math.PI; MER.W.add(riser);
      // the stair: a flight up this riser, from the shelf below to the shelf above, lamps both sides
      const yA = R - rOut, yB = R - rIn, run = 90, zA = Z0 - depth - run, zB = Z0 - depth; const len = Math.hypot(yB - yA, run), fl = new THREE.Mesh(new THREE.BoxGeometry(34, 3, len), mat(TEX.cobble, 0xd8d0c0, .9, .05));
      fl.position.set(0, (yA + yB) / 2, (zA + zB) / 2); fl.rotation.x = -Math.atan2(yB - yA, run); MER.W.add(fl);
      for (let k = 0; k <= 8; k++) for (const sx of [-18, 18]) MER.capLampPts.push(sx, lerp(yA, yB, k / 8) + 3, lerp(zA, zB, k / 8));
      rOut = rIn; }
    // the old bridge of the Patience, set into the cap above the axis; its window band is the Berth Hall's
    const br = new THREE.Group(); br.position.set(0, R + 650, Z0 - 60); MER.W.add(br);
    br.add(new THREE.Mesh(boxGeo(420, 150, 140, 40, 20), mat(TEX.hull, 0xb8b0a0, .6, .5)));
    const band = new THREE.Mesh(new THREE.BoxGeometry(380, 26, 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.9, 1.3) })); band.position.set(0, 18, -71); br.add(band);
    for (const sx of [-180, 180]) { const strut = new THREE.Mesh(new THREE.BoxGeometry(24, 520, 24), mat(null, 0x6a6e72, .6, .5)); strut.position.set(sx, -300, 0); br.add(strut); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(MER.capLampPts, 3));
    MER.capLamps = new THREE.Points(g, new THREE.PointsMaterial({ map: PUFF_TEX, color: new THREE.Color(2.6, 2.1, 1.3), size: 3, sizeAttenuation: false, transparent: true, opacity: .2, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); MER.W.add(MER.capLamps); }
  // ---- clouds: the drum makes its own weather a kilometre up, between you and the far side
  MER.cloudM = [0, 1, 2, 3].map(() => new THREE.SpriteMaterial({ map: PUFF_TEX, color: 0xffffff, transparent: true, opacity: .45, depthWrite: false, fog: true }));
  for (let i = 0; i < (COARSE ? 40 : 70); i++) { const th = R_(0, 6.28), r = R - R_(650, 1500), z = R_(MER.Z1 + 1200, MER.Z0 - 400), cl = new THREE.Group(); cl.position.set(Math.sin(th) * r, R - Math.cos(th) * r, z);
    for (let k = 0; k < 4; k++) { const sp = new THREE.Sprite(MER.cloudM[(rr() * 4) | 0]); sp.scale.set(R_(180, 420), R_(90, 180), 1); sp.position.set(R_(-160, 160), R_(-40, 40), R_(-200, 200)); cl.add(sp); } MER.W.add(cl); }
  // ---- the Spine's work lights: a line of points down the axis that only shows at night
  { const pts = []; for (let z = MER.Z1 + 300; z < MER.Z0 - 200; z += 110) for (let k = 0; k < 3; k++) { const a = k * 2.1 + z * .001; pts.push(Math.cos(a) * 62, R + Math.sin(a) * 62, z); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    MER.work = new THREE.Points(g, new THREE.PointsMaterial({ map: PUFF_TEX, color: new THREE.Color(2.2, 1.7, 1.1), size: 2.4, sizeAttenuation: false, transparent: true, opacity: .2, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); MER.W.add(MER.work); }
  // ---- twelve spokes, Spine to Floor, a lift car riding each
  MER.cars = []; const spk = [], carM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2, 1.4), fog: false });
  for (const z of [-490, -6800, -13100]) for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, dx = Math.sin(a), dy = -Math.cos(a); // a=0: straight down to the street end
    spk.push(bakeGeo(new THREE.CylinderGeometry(14, 22, R - 60, 12, 1), dx * (R + 60) / 2, R + dy * (R + 60) / 2, z, 0, 0, a));
    spk.push(bakeGeo(new THREE.CylinderGeometry(26, 36, 18, 20), dx * (R - 9), R + dy * (R - 9), z, 0, 0, a)); // the foot: a lift station
    for (let c = 0; c < 2; c++) { const car = new THREE.Mesh(new THREE.BoxGeometry(10, 14, 10), carM); MER.W.add(car); MER.cars.push({ car, z, a, ph: c * .5 + k * .13 }); } }
  MER.W.add(new THREE.Mesh(mergeGeos(spk), new THREE.MeshStandardMaterial({ color: 0x6a6e72, roughness: .7, metalness: .4 })));
  if (SP) MER.W.position.set(-80, 9 - R, 900); // the axis runs 80 m off the Spine module's window
  if (MF) {
  // ---- the promenade: a street of three-storey blocks with gaps, so the Floor shows rising past the rooftops
  const fm = [4, 5, 6, 7].map(i => facadeTex(i * 53 + 1, .18)); MER.facades.push(...fm); MER.fronts = [];
  for (const s of [-1, 1]) for (let z = 20; z > -440; ) { const w = wr(8, 13), d = wr(9, 16); if (s < 0 && z < -124 && z > -178) { z -= 3; continue; } // the Gardens open off the street here
    if (s > 0 && z < -170 && z > -335) { z -= 3; continue; } // and the reservoir opens on the other side
    if (WRNG() < .3) { z -= wr(10, 20); continue; } // a cross street
    block(s * (14 + d / 2), z - w / 2, d, w, wr(6.5, 11), fm[(WRNG() * 4) | 0]); MER.fronts.push([s, z - w / 2, w]); z -= w + (WRNG() < .35 ? wr(3, 7) : .4); }
  // awnings, lamp posts, benches, planters with trees, laundry across the street
  MER.lamps = []; const lampM = new THREE.MeshBasicMaterial({ color: 0x302820 });
  for (let z = 10; z > -440; z -= 14) for (const s of [-1, 1]) { const x = s * 12.6; box(.14, 4.2, .14, M.beam, x, 2.1, z, level); box(.8, .08, .1, M.beam, x - s * .35, 4.15, z, level);
    const l = new THREE.Mesh(new THREE.SphereGeometry(.18, 10, 8), lampM.clone()); l.position.set(x - s * .7, 4, z); level.add(l); MER.lamps.push(l); }
  for (let z = 3; z > -440; z -= 21) for (const s of [-1, 1]) { if (s > 0 && z < -165 && z > -340) continue; const x = s * 11; box(1.4, .5, 1.4, LEDGE, x, .25, z, level); const t = new THREE.Mesh(lumpGeo(2, .2, z), new THREE.MeshStandardMaterial({ color: 0x4f7038, roughness: .9 })); t.position.set(x, 1.6, z); t.scale.setScalar(1.1); level.add(t); box(.12, 1.2, .12, M.beam, x, .8, z, level); blockers.push({ x0: x - .7, x1: x + .7, z0: z - .7, z1: z + .7, y1: .5 }); }
  MER.lanterns = []; for (let z = -10; z > -430; z -= wr(18, 30)) { const ln = bunting(-13.5, z, 13.5, z - wr(-2, 2), wr(7, 10), [0xe8e0d0, 0x6a8aa8, 0xc8b090, 0x9a5a4a, 0xd8d4c8], true); if (ln) { ln.material = ln.material.clone(); MER.lanterns.push(ln); } }
  // ---- street level, lived in: shopfronts and painted boards, awnings, doorways, benches, kiosks, cracked paving,
  // puddles from the morning rain cycle, laundry strung across between the blocks. Merged by material: a handful of draws.
  { const G_ = { shop: [], sign: [], dark: [], step: [], line: [], crack: [], puddle: [], aw: [[], [], [], [], []], cloth: [[], [], [], []] };
    const face = s => s > 0 ? -Math.PI / 2 : Math.PI / 2;
    const names = ['TEA · NOODLES', 'RIGGER SUPPLY', 'FILTERS & MASKS', 'COLDWATER BATHS', 'LANTERN OIL', 'SECOND-HAND SUITS', 'ROLL STATIONERS', 'SPIN BAKERY', 'GLASS & PLATE', 'DISTRICT CLINIC', 'CORDON · ENLIST', 'KITES & STRING', 'FAN REPAIRS', 'SOUP', 'BARBER', 'HARBOR MAPS'];
    const signTexA = canvasTex(1024, 256, (g, w, h) => { const bg = ['#2a3a44', '#5a2a22', '#2e4a34', '#4a3a1e', '#3a2a44', '#1e2a3a'], fg = ['#e8d9b0', '#f0e6d0', '#ffd88a'];
      names.forEach((n, i) => { const x = (i % 4) * 256, y = ((i / 4) | 0) * 64; g.fillStyle = bg[i % bg.length]; g.fillRect(x + 2, y + 2, 252, 60); g.strokeStyle = 'rgba(255,240,200,.35)'; g.lineWidth = 3; g.strokeRect(x + 7, y + 7, 242, 50);
        g.fillStyle = fg[i % 3]; g.font = `bold ${n.length > 14 ? 22 : 28}px monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, x + 128, y + 33);
        g.fillStyle = 'rgba(0,0,0,.18)'; for (let k = 0; k < 40; k++) g.fillRect(x + Math.random() * 250, y + Math.random() * 60, 2, 1); }); }, false);
    const plane = (w, h, x, y, z, ry, u0 = 0, u1 = 1, v0 = 0, v1 = 1) => { const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * (u1 - u0), v0 + uv.getY(i) * (v1 - v0)); return bakeGeo(g, x, y, z, 0, ry); };
    for (const [s, zc, w] of MER.fronts) { const x = s * 13.96, ry = face(s);
      G_.shop.push(plane(w - .5, 3.7, x, 1.85, zc, ry, 0, w / 7.2, .1, .92));
      const k = (WRNG() * names.length) | 0, sw = Math.min(w * .7, 6.5); G_.sign.push(plane(sw, sw / 4, x + s * -.03, 4.25, zc, ry, (k % 4) / 4, (k % 4 + 1) / 4, 1 - (((k / 4) | 0) + 1) / 4, 1 - ((k / 4) | 0) / 4));
      const dz = zc + (WRNG() < .5 ? -1 : 1) * (w / 2 - 1.3); G_.dark.push(bakeGeo(new THREE.BoxGeometry(.3, 2.5, 1.3), x - s * .05, 1.25, dz)); G_.step.push(bakeGeo(new THREE.BoxGeometry(.8, .16, 1.8), x - s * .4, .08, dz));
      if (WRNG() < .62) { const aw = G_.aw[(WRNG() * 5) | 0], d = 1.9; aw.push(bakeGeo(new THREE.BoxGeometry(d, .06, w - 1.2), x - s * d / 2 * .94, 3.55, zc, 0, 0, s * .32));
        for (let i = 0; i < Math.floor((w - 1.2) / .7); i++) aw.push(bakeGeo(new THREE.BoxGeometry(.04, .28, .34), x - s * (d - .02) * .94, 3.12, zc - (w - 1.2) / 2 + .35 + i * .7)); } } // a scalloped valance
    // benches between the planters, facing the street; kiosks out on the paving
    for (let z = -7; z > -436; z -= 21) for (const s of [-1, 1]) { if (s < 0 && z < -124 && z > -178 || s > 0 && z < -165 && z > -340 || WRNG() < .3) continue; const x = s * 10.2, r = face(s) + Math.PI;
      G_.step.push(bakeGeo(new THREE.BoxGeometry(1.9, .1, .5), x, .45, z, 0, r + Math.PI / 2)); G_.step.push(bakeGeo(new THREE.BoxGeometry(1.9, .5, .08), x + s * .24, .75, z, 0, r + Math.PI / 2));
      for (const o of [-.8, .8]) G_.dark.push(bakeGeo(new THREE.BoxGeometry(.08, .45, .45), x, .22, z + o)); blockers.push({ x0: x - .3, x1: x + .3, z0: z - 1, z1: z + 1, y1: .5 }); }
    for (const [x, z] of [[-7, -34], [6.5, -96], [-6.8, -228], [7, -300], [-6.5, -362]]) { const c = (WRNG() * 5) | 0;
      G_.step.push(bakeGeo(new THREE.BoxGeometry(1.7, 1.05, 1.3), x, .52, z)); G_.aw[c].push(bakeGeo(new THREE.BoxGeometry(2.3, .1, 1.9), x, 2.45, z, 0, 0, .08));
      for (const [ox, oz] of [[-.8, -.6], [.8, -.6], [-.8, .6], [.8, .6]]) G_.dark.push(bakeGeo(new THREE.BoxGeometry(.06, 1.45, .06), x + ox, 1.75, z + oz));
      const k = (WRNG() * names.length) | 0; for (const ry of [0, Math.PI]) G_.sign.push(plane(1.5, .38, x, 2.18, z + (ry ? -.97 : .97), ry, (k % 4) / 4, (k % 4 + 1) / 4, 1 - (((k / 4) | 0) + 1) / 4, 1 - ((k / 4) | 0) / 4));
      blockers.push({ x0: x - .9, x1: x + .9, z0: z - .7, z1: z + .7 }); }
    // cracks, stains and patching in the paving; puddles that hold the drum overhead
    const crackTex = canvasTex(512, 512, (g, w, h) => { g.clearRect(0, 0, w, h);
      for (let q = 0; q < 4; q++) { const cx = (q % 2) * 256 + 128, cy = ((q / 2) | 0) * 256 + 128;
        if (q === 3) { const gr = g.createRadialGradient(cx, cy, 10, cx, cy, 120); gr.addColorStop(0, 'rgba(20,16,12,.45)'); gr.addColorStop(1, 'rgba(20,16,12,0)'); g.fillStyle = gr; g.fillRect(cx - 128, cy - 128, 256, 256); continue; }
        if (q === 2) { g.fillStyle = 'rgba(70,66,60,.75)'; g.fillRect(cx - 70, cy - 50, 140, 100); g.strokeStyle = 'rgba(20,18,16,.6)'; g.lineWidth = 3; g.strokeRect(cx - 70, cy - 50, 140, 100); continue; } // a patch
        g.strokeStyle = 'rgba(18,14,12,.8)'; for (let b = 0; b < 3; b++) { let x = cx, y = cy; g.lineWidth = 2.5 - b * .6; g.beginPath(); g.moveTo(x, y); const a = Math.random() * 6.3; for (let i = 0; i < 9; i++) { x += Math.cos(a + (Math.random() - .5) * 1.4) * 13; y += Math.sin(a + (Math.random() - .5) * 1.4) * 13; g.lineTo(x, y); } g.stroke(); } } }, false);
    for (let i = 0; i < (COARSE ? 40 : 80); i++) { const x = wr(-9.5, 9.5), z = wr(-436, 12), q = (WRNG() * 4) | 0, sz = wr(1.2, 2.6);
      G_.crack.push(bakeGeo((() => { const g = new THREE.PlaneGeometry(sz, sz), uv = g.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setXY(j, ((q % 2) + uv.getX(j)) / 2, ((q < 2 ? 1 : 0) + uv.getY(j)) / 2); return g; })(), x, .012 + i * 1e-5, z, -Math.PI / 2, 0, 0)); }
    for (let i = 0; i < 14; i++) { const g = new THREE.CircleGeometry(1, 20), P = g.attributes.position; for (let j = 1; j < P.count; j++) { const a = Math.atan2(P.getY(j), P.getX(j)), r = 1 + .25 * Math.sin(a * 3 + i) + .12 * Math.sin(a * 7 + i * 2); P.setXY(j, P.getX(j) * r, P.getY(j) * r); }
      G_.puddle.push(bakeGeo(g, wr(-8, 8), .016, wr(-430, 8), -Math.PI / 2, 0, 0, wr(.7, 1.8), wr(.5, 1.1), 1)); }
    // laundry: lines across the street from window to window, shirts and sheets pegged along them, sagging
    for (let z = -16; z > -430; z -= wr(26, 44)) { if (z < -124 && z > -340) continue; const y = wr(5.4, 6.2);
      const n = 22, pts = []; for (let i = 0; i <= n; i++) { const t = i / n; pts.push([lerp(-13.9, 13.9, t), y - Math.sin(t * Math.PI) * 1.1, z + Math.sin(t * Math.PI) * .2]); }
      for (let i = 0; i < n; i++) { const [x0, y0, z0] = pts[i], [x1, y1] = pts[i + 1]; G_.line.push(bakeGeo(new THREE.BoxGeometry(Math.hypot(x1 - x0, y1 - y0), .025, .025), (x0 + x1) / 2, (y0 + y1) / 2, z0, 0, 0, Math.atan2(y1 - y0, x1 - x0))); }
      for (let i = 2; i < n - 1; i++) if (WRNG() < .6) { const [x, yy, zz] = pts[i], wdt = wr(.45, 1.1), ht = wr(.55, 1.2); G_.cloth[(WRNG() * 4) | 0].push(bakeGeo(new THREE.PlaneGeometry(wdt, ht), x, yy - ht / 2, zz, wr(-.12, .12), 0, wr(-.05, .05))); } }
    const withUV = list => { const uvs = list.map(g => g.attributes.uv.array.slice()), m = mergeGeos(list), a = new Float32Array(uvs.reduce((s, u) => s + u.length, 0)); let o = 0; for (const u of uvs) { a.set(u, o); o += u.length; } m.setAttribute('uv', new THREE.BufferAttribute(a, 2)); return m; };
    const add = (geos, m, uv) => { if (!geos.length) return null; const mesh = new THREE.Mesh(uv ? withUV(geos) : mergeGeos(geos), m); level.add(mesh); return mesh; };
    const shopM = mat(TEX.shop, 0xffffff, .85, .1); shopM.emissive = new THREE.Color(0xffb060); shopM.emissiveMap = TEX.shop; shopM.emissiveIntensity = .05; MER.facades.push(shopM);
    add(G_.shop, shopM, true); const signM = new THREE.MeshStandardMaterial({ map: signTexA, roughness: .7, emissive: 0xffffff, emissiveMap: signTexA, emissiveIntensity: .1 }); add(G_.sign, signM, true); MER.facades.push(signM);
    add(G_.dark, new THREE.MeshStandardMaterial({ color: 0x15130f, roughness: .9 })); add(G_.step, LEDGE); add(G_.line, M.beam);
    const awC = [0x9a3b2a, 0x2f6a7a, 0xb08a2a, 0x5a3a6a, 0x3a7a4a]; G_.aw.forEach((l, i) => add(l, new THREE.MeshStandardMaterial({ color: awC[i], roughness: .9 })));
    const clC = [0xe8e2d4, 0x7a9ab8, 0xc87a5a, 0xd8c890]; G_.cloth.forEach((l, i) => add(l, new THREE.MeshStandardMaterial({ color: clC[i], roughness: 1, side: THREE.DoubleSide })));
    add(G_.crack, new THREE.MeshBasicMaterial({ map: crackTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, color: 0xb0a898 }), true);
    add(G_.puddle, new THREE.MeshStandardMaterial({ color: 0x2a2c2e, roughness: .04, metalness: .85, envMap: ENV.rt.texture, envMapIntensity: 1.1, transparent: true, opacity: .82, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }));
  }
  // ---- Number Six reservoir, right off the promenade: still water, the Floor rising past it and reflected in it
  { const R = MER.R, t0 = 26 / R, t1 = 420 / R, wz0 = -175, wz1 = -330;
    const wg = new THREE.CylinderGeometry(R - .05, R - .05, wz0 - wz1, 96, 1, true, t0, t1 - t0); const water = new THREE.Mesh(wg, new THREE.MeshStandardMaterial({ color: 0x1a4550, roughness: .1, metalness: .45, envMap: ENV.rt.texture, envMapIntensity: .55, side: THREE.BackSide }));
    water.rotation.x = Math.PI / 2; water.position.set(0, R - .3, (wz0 + wz1) / 2); water.renderOrder = -1; MER.W.add(water);
    box(.1, .08, wz0 - wz1, M.beam, 14.1, 1.05, (wz0 + wz1) / 2, level); for (let z = wz1; z <= wz0; z += 6) box(.12, 1.05, .12, M.beam, 14.1, .52, z, level);
    box(12, .3, wz0 - wz1, mat(TEX.cobble, 0xc8c0b0, .9, .05), 20, -.12, (wz0 + wz1) / 2, level, 3); // the stone lip the water laps against
    MER.res = { z0: wz1, z1: wz0 }; }
  // ---- the Floor Gardens: grass, a path, and her statue, bronze, the chin wrong
  { const gx = -24, gz = -150; box(26, .2, 36, M.cobble, -27, -.1, -150, level, 3); const grass = new THREE.Mesh(new THREE.CircleGeometry(15, 40), new THREE.MeshStandardMaterial({ color: 0x5a7a3e, roughness: 1 })); grass.rotation.x = -Math.PI / 2; grass.position.set(gx, .01, gz); level.add(grass);
    box(2.2, 1.6, 2.2, mat(TEX.wall, 0x9a948a, .7, .2), gx, .8, gz, level); blockers.push({ x0: gx - 1.2, x1: gx + 1.2, z0: gz - 1.2, z1: gz + 1.2 });
    const plq = new THREE.Mesh(new THREE.PlaneGeometry(1.8, .5), new THREE.MeshBasicMaterial({ map: signTex('COMMANDER TENDER · THE BEARING, WY 314', '#3a3020', '#d8c080', 512, 96, 28) })); plq.position.set(gx + 1.12, .95, gz); plq.rotation.y = Math.PI / 2; level.add(plq);
    const st = humanoid({ suit: 0x8a6a3a, trim: 0x6a4a28, visor: 0x000000, anime: true, scale: 2.1, kind: 'cordon' }); /* her own figure and her own head, cast in bronze */ st.root.position.set(gx, 1.6, gz); st.root.rotation.y = Math.PI / 2;
    const bronze = new THREE.MeshStandardMaterial({ color: 0x8a6a3a, roughness: .35, metalness: .95, envMap: ENV.rt.texture }); st.root.traverse(o => { if (o.isMesh && !(o.material && o.material.transparent)) o.material = bronze; });
    const P = ZERO(); P.rArm = [-2.7, 0, -.2]; P.rFore[0] = -.2; P.lArm = [-.2, 0, .25]; P.lFore[0] = -.6; P.lLeg[0] = -.25; P.rLeg[0] = .15; P.lKnee[0] = .2; P.head[0] = -.42; // chin up, too far up
    st.pose(P, 99, 1); st.shadow.visible = false; st.root.traverse(o => { if (o.isMesh && o.material && o.material.transparent) o.visible = false; }); MER.statue = st;
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .4; box(1.6, .45, .5, M.beam, gx + Math.cos(a) * 6, .25, gz + Math.sin(a) * 6, level).rotation.y = -a; } }
  ROOMS.gardens = { x0: -40, x1: -14, z0: -168, z1: -132, h: 40, open: true, link: true, floor: 'cobble' }; WALK.push(ROOMS.gardens);
  WALK.push({ ...ROOMS.gardens, x0: -15.5, x1: -12.5 }); // the way in off the street: two floors that only touch at an edge have a wall between them (inWalk keeps a body's width inside each)
  // ---- kids who throw a ball straight up and watch it come down somewhere else
  MER.kids = [humanoid({ suit: 0xc06030, trim: 0x30302a, visor: 0x2a1c10, kind: 'civ', scale: .62 }), humanoid({ suit: 0x3a7a8a, trim: 0x22302a, visor: 0x2a1c10, kind: 'civ', scale: .58 })];
  MER.kidS = [{ x: 2.5, z: -70, yaw: Math.PI / 2, ph: 0, speed: 0 }, { x: 6.3, z: -70, yaw: -Math.PI / 2, ph: 0, speed: 0 }];
  MER.ball = new THREE.Mesh(new THREE.SphereGeometry(.11, 14, 10), new THREE.MeshStandardMaterial({ color: 0xd84a2a, roughness: .5 })); scene.add(MER.ball);
  MER.trail = []; MER.trailLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 60 }, () => new THREE.Vector3())), new THREE.LineBasicMaterial({ color: 0xffd8a0, transparent: true, opacity: .6 })); MER.trailLine.frustumCulled = false; scene.add(MER.trailLine);
  MER.bs = { state: 'hold', t: 1.5, x: 2.6, y: 1, z: -70, vx: 0, vy: 0, vz: 0 };
  for (const [i, k] of MER.kids.entries()) LOOKERS.push(Object.assign(MER.kidS[i], { h: k }));
  // ---- kites in the spin wind, high over the street, strings down to the roofs
  MER.kites = []; const kc = [0xd84a2a, 0xe8c040, 0x3a8ab0, 0xe8e0d0, 0x8a4ab0];
  for (let i = 0; i < 9; i++) { const k = new THREE.Group(); const sail = new THREE.Mesh(new THREE.CircleGeometry(1.4, 4), new THREE.MeshStandardMaterial({ color: kc[i % 5], roughness: .7, side: THREE.DoubleSide })); sail.scale.set(.75, 1.2, 1); k.add(sail);
    const tail = new THREE.Mesh(new THREE.PlaneGeometry(.12, 4), new THREE.MeshBasicMaterial({ color: 0xe8e0d0, side: THREE.DoubleSide })); tail.position.y = -3; k.add(tail); scene.add(k);
    const ax = wr(-60, 60), az = wr(-400, 20), ay = wr(40, 110), str = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0xd0d0c8, transparent: true, opacity: .35 })); str.frustumCulled = false; scene.add(str);
    MER.kites.push({ k, str, ax, az, ay, ph: wr(0, 6), anchor: new THREE.Vector3(Math.sign(ax || 1) * wr(16, 26), wr(9, 14), az + wr(-10, 10)) }); }
  // ---- people on the promenade
  const cc = [[0x6b4a32, 0x2a2018], [0x3a4a5a, 0x1a2026], [0x5a5a3a, 0x24241a], [0x6a3a3a, 0x2a1a1a], [0x7a6a4a, 0x2a2420], [0x3a5a4a, 0x1a261e], [0x8a8a80, 0x2a2a28], [0x2a3a6a, 0x1a1a2a]];
  for (let i = 0; i < (COARSE ? 14 : 26); i++) { const s = WRNG() < .5 ? -1 : 1, x0 = s * wr(3, 9), z0 = wr(-420, 10), len = wr(60, 220), z1 = clamp(z0 - len, -430, 10);
    const c = cc[i % cc.length]; walker({ suit: c[0], trim: c[1], visor: 0x2a1c10, scale: wr(.86, 1.02) }, [[x0, z0, wr(0, 3)], [x0 + wr(-2, 2), (z0 + z1) / 2], [x0, z1, wr(1, 4)], [-x0 * .4, (z0 + z1) / 2]], {}); }
}
}
const _cA = new THREE.Color();
function meridianTick(dt) {
  if (!MF && !SP && !LM) return;
  // ---- the day: the lightline full and white, then amber at evening, then dim, then morning
  MER.day = (MER.day + dt / 240 * (keys.KeyT || MER.fast ? 14 : 1)) % 1; MER.U.dayT.value = MER.day;
  const sP = clamp((MER.Z0 - (player.z + (SP ? 900 : 0))) / (MER.Z0 - MER.Z1), 0, 1), d = ((MER.day - sP * MER.U.lag.value) % 1 + 1) % 1;
  const amber = smooth(.58, .66, d) * (1 - smooth(.74, .8, d)), night = smooth(.72, .8, d) * (1 - smooth(.95, 1, d)) + (1 - smooth(0, .06, d)) * (d < .06 ? 1 : 0), dayK = 1 - night * .82;
  const lc = new THREE.Color(1, .97, .9).lerp(new THREE.Color(1, .62, .26), amber).multiplyScalar(3 * (1 - night * .8));

  const tint = new THREE.Color(1, 1, 1).lerp(new THREE.Color(1.15, .82, .58), amber);
  for (const U of [MER.U, MER.NU, ...MER.caps]) { U.dayK.value = dayK; U.nightK.value = night + amber * .3; U.tint.value.copy(tint); U.haze.value.set(0xb8c4c8).lerp(new THREE.Color(0xd8a878), amber).multiplyScalar(1 - night * .85); }
  scene.fog.color.copy(MER.U.haze.value); scene.background.copy(scene.fog.color);
  // night on the Floor: windows, lanterns, the Spine's work lights, the clouds catching the evening
  const lit = clamp(night + amber * .45, 0, 1); MER.lit = lit;
  if (MER.facades) for (const m of MER.facades) m.emissiveIntensity = .12 + lit * 1.25;
  if (MER.lanterns) for (const m of MER.lanterns) m.material.color.setRGB(.25 + lit * 2.6, .2 + lit * 1.6, .12 + lit * .7);
  if (MER.work) { MER.work.material.opacity = .15 + night * .85; MER.work.material.size = 2.2 + night * 1.6; }
  if (MER.streetLamps) MER.streetLamps.material.opacity = lit * .95; if (MER.bridgeLamps) MER.bridgeLamps.material.opacity = lit; if (MER.capLamps) MER.capLamps.material.opacity = .2 + lit * .8;
  if (MER.trams) for (const t of MER.trams) { const span = t.z0 - t.z1, u = ((G.t * (t.far ? 22 : 16) / span + t.ph) % 1 + 1) % 1, z = t.dir > 0 ? t.z1 + u * span : t.z0 - u * span;
    if (t.far) { const r = MER.R - 2; t.g.position.set(Math.sin(t.th) * r, MER.R - Math.cos(t.th) * r, z); } else t.g.position.z = z; }
  if (MER.cloudM) for (const m of MER.cloudM) { m.color.setRGB(1, 1, 1).lerp(_cA.setRGB(1.1, .72, .48), amber).multiplyScalar(1 - night * .8); }
  hemi.intensity = 1.5 * dayK + .25; hemi.color.set(0xfff2dc).lerp(new THREE.Color(0xffb070), amber); keyLight.intensity = 1.25 * dayK; keyLight.color.copy(hemi.color);
  if (MF) for (const l of MER.lamps) l.material.color.setRGB(.19 + (night + amber * .6) * 2.6, .16 + (night + amber * .6) * 1.9, .12 + (night + amber * .6) * 1);
  if (MF && amber > .5 && !MER.seen.evening) { MER.seen.evening = 1; say('The lightline goes amber. Six hundred thousand people decide at once it\'s time to stop.', 'Even the Cordon. Even me, for about a minute.'); }
  // ---- lift cars climbing their spokes, four minutes each way
  for (const c of MER.cars) { const u = (G.t / 480 + c.ph) % 1, k = u < .5 ? u * 2 : 2 - u * 2, r = 70 + (MER.R - 140) * k; c.car.position.set(Math.sin(c.a) * r, MER.R - Math.cos(c.a) * r, c.z); c.car.rotation.z = c.a; }
  if (!MF) return;
  // ---- kites ride the spin wind
  for (const k of MER.kites) { const t = G.t * .3 + k.ph; k.k.position.set(k.ax + Math.sin(t) * 6, k.ay + Math.sin(t * 1.7) * 3, k.az + Math.cos(t * .8) * 4); k.k.rotation.set(.2 * Math.sin(t * 2), Math.sin(t) * .5, .35 * Math.sin(t * 1.3));
    const p = k.str.geometry.attributes.position; p.setXYZ(0, k.anchor.x, k.anchor.y, k.anchor.z); p.setXYZ(1, k.k.position.x, k.k.position.y - .8, k.k.position.z); p.needsUpdate = true; }
  // ---- the ball: thrown straight up, it comes down a few metres spinward. Coriolis: a = -2 w x v, spin about the length
  const B = MER.bs, K = MER.kidS, T = K[0], C = K[1];
  if (B.state === 'hold') { B.t -= dt; B.x = T.x + .15; B.y = 1.05; B.z = T.z; C.x = damp(C.x, B.land ?? T.x + 3.8, 2, dt); if (B.t <= 0) { B.state = 'fly'; B.vx = 0; B.vy = 16; MER.trail.length = 0; } }
  else if (B.state === 'fly') { const w = MER.w; for (let s = 0; s < 4; s++) { const h = dt / 4, ax = 2 * w * B.vy, ay = -G.gravity - 2 * w * B.vx; B.vx += ax * h; B.vy += ay * h; B.x += B.vx * h; B.y += B.vy * h; }
    MER.trail.push(new THREE.Vector3(B.x, B.y, B.z)); if (MER.trail.length > 60) MER.trail.shift(); C.x = damp(C.x, B.x, 1.6, dt);
    if (B.y <= 1 && B.vy < 0) { B.state = 'back'; B.land = B.x; if (Math.hypot(player.x - B.x, player.z - B.z) < 12 && !MER.seen.ball) { MER.seen.ball = 1; merSeen();
      say('Straight up, and it comes down over there. Kids learn it before they can read.', 'The floor moves while the ball\'s in the air. Spin does that. Spin does everything up here.'); } } }
  else if (B.state === 'back') { C.x = damp(C.x, T.x + .7, 1.4, dt); B.x = C.x - .15; B.y = 1.05; if (Math.abs(C.x - T.x - .7) < .2) { B.state = 'hold'; B.t = 1.6; } }
  MER.ball.position.set(B.x, B.y, B.z);
  const tp = MER.trailLine.geometry.attributes.position; for (let i = 0; i < 60; i++) { const v = MER.trail[Math.max(0, i - (60 - MER.trail.length))] || MER.ball.position; tp.setXYZ(i, v.x, v.y, v.z); } tp.needsUpdate = true;
  MER.trailLine.material.opacity = B.state === 'fly' ? .6 : Math.max(0, MER.trailLine.material.opacity - dt * .4);
  for (const [i, h] of MER.kids.entries()) { const s = K[i]; s.speed = damp(s.speed, Math.abs((s.px ?? s.x) - s.x) / Math.max(dt, 1e-3), 6, dt); s.px = s.x; s.ph += dt * strideRate(s.speed);
    s.yaw = i === 0 ? Math.PI / 2 : -Math.PI / 2; h.root.position.set(s.x, 0, s.z); h.root.rotation.y = s.yaw;
    h.pose(poseFor({ state: 'idle', t: G.t + i, phase: s.ph, speed: s.speed, h }), 8, dt); if (B.state === 'fly' || (i === 0 && B.state === 'hold' && B.t < .35)) { h.parts.rArm.rotation.x = -2.6; h.parts.head.rotation.x = -.7; } }
  // ---- places worth seeing
  const near = (x, z, r) => Math.hypot(player.x - x, player.z - z) < r;
  if (!MER.seen.statue && near(-24, -150, 9)) { MER.seen.statue = 1; merSeen(); say('The Floor Gardens. They put me in bronze after the bearing.', 'The chin is wrong. Everyone tells me the chin is wrong, like I did it.', 'Pigeons would be worse. We didn\'t bring pigeons.'); }
  if (!MER.seen.res && player.z < -185 && player.z > -320 && player.x > 9) { MER.seen.res = 1; say('Number Six reservoir. Look across it and the Floor just keeps going up.', 'Until the far shore is a ceiling, and somebody over there is looking across at you.'); }
  if (!MER.seen.spoke && player.z < -415) { MER.seen.spoke = 1; merSeen(); say('Spoke Seven. Four minutes to the Spine, and your stomach gets there first.', 'Up there it\'s zero g, the docks, the foundries, the Cordon. Down here it\'s nine-tenths of what Earth was, and lunch.'); }
}
function merSeen() { const n = ['statue', 'ball', 'spoke'].filter(k => MER.seen[k]).length; objective(n >= 3 ? 'The Floor is yours · watch the lightline go amber' : `Walk the Floor · ${n} of 3 · the Gardens, the kids with the ball, Spoke Seven`); }

if (MF) MH.intro = () => {
  objective('Walk the Floor · 0 of 3 · the Gardens, the kids with the ball, Spoke Seven');
  if (ARRIVE) { say({ spoke: 'Back on the Floor. Your knees remember gravity a second before you do.', stair: 'Up from the gallery. Sky over my head again, if you can call it sky.', cap: 'The tram drops me at the street\'s head. The Floor, rising either side, like always.' }[ARRIVE] || 'The Floor.'); hint('Spoke Seven, the hull stair and the cap tram connect the rest of Meridian', 6); return; }
  say('The Floor. Six hundred thousand people living on the inside of a drum that turns once every two minutes.',
    'Look up. That isn\'t sky. That\'s somebody\'s roof, six kilometres away, upside down, and they think we\'re the ones upside down.',
    'Day off. The Council calls it a day off. I call it a walk where people want photographs.');
  hint(`${KEY.lookUp} at the Floor overhead${COARSE || GP_ON() ? '' : ' · hold T to run the day fast'}`, 7);
};

// ================================================================ MERIDIAN, MORE OF IT
// The Spine (#spine): up Spoke Seven to the zero-g axis, the Cordon's docks and the foundries, the lightline outside.
// The Port Gallery (#hull): ports in the floor, space wheeling past under your feet, the Litter, the Listening aft.
// Structure and the Vaults (#vaults): the Constancy section's drawing offices and records, then the preservation halls and the Roll.
const XS = { seen: {} };
const xsNear = (x, z, r, y) => Math.hypot(player.x - x, player.z - z) < r && (y === undefined || Math.abs((player.fy || 0) - y) < 4);
function xsObjective(list, done) { const n = list.filter(k => XS.seen[k[0]]).length; objective(n >= list.length ? done : `${list.map(k => (XS.seen[k[0]] ? '✓ ' : '') + k[1]).join(' · ')}`); }
// a floating pose: limbs loose, a slow drift, as if the air were water
function floatPose(t, ph) { const p = ZERO(), s = Math.sin(t * .7 + ph), c = Math.cos(t * .55 + ph);
  p.lArm = [-.5 + s * .15, 0, .7 + c * .1]; p.rArm = [-.4 - s * .15, 0, -.75 - c * .1]; p.lFore[0] = -.6; p.rFore[0] = -.7; p.lLeg[0] = -.35 + c * .12; p.rLeg[0] = .1 - c * .12; p.lKnee[0] = .7; p.rKnee[0] = .45; p.spine[0] = .15 + s * .05; p.head[0] = -.1; return p; }
// ---------------------------------------------------------------- THE SPINE
// spine: lifted to game/levels/spine.js (loaded on demand)
const ZG_DRIFT = 2; // m/s: how fast someone comes at her in zero g (on foot it's 3.3); 0 puts them back to hanging still
function spineTick(dt) {
  const p = player;
  // the ride: gravity bleeds away as the car climbs toward the axis
  if (XS.ride < XS.rideDur) { XS.ride += dt; const k = XS.ride / XS.rideDur; G.gravity = 8.8 * Math.pow(1 - k, 1.6); XS.shaft.offset.y -= dt * (k < .8 ? 3 + k * 6 : (1 - k) * 30);
    if (XS.ride >= XS.rideDur) { G.gravity = 0; G.zeroG = true; XS.carDoor.visible = false; XS.carBlock.on = false; blockers.splice(blockers.indexOf(XS.carBlock), 1); SFX.door && SFX.door();
      say('Zero g. My stomach arrives about a second after the rest of me.', 'Look up to rise, look down to sink. Hold sprint to thrust. Everything you push pushes back.');
      hint(COARSE ? 'Look up or down and move to float · SPRINT thrusts' : 'Look up or down and move to float · hold Shift to thrust', 7); objective('The hub window · the Cordon docks · the foundry'); } }
  // floating: move where you look, thrust on sprint, drift and slow on suit jets
  if (G.zeroG) { const spd = Math.hypot(p.vx, p.vz), want = spd * clamp(-(camPitch - .22) * 2.2, -1, 1) + (G.sprintHeld ? 2.6 : 0);
    p.fvy = damp(p.fvy, want, 2.2, dt); p.fy = clamp(p.fy + p.fvy * dt, .4, ceilingAt(p.x, p.z) - 2.2);
    p.h.root.position.y = p.fy; p.h.tilt.rotation.x = damp(p.h.tilt.rotation.x, clamp(spd * .12 - p.fvy * .1, -.5, .5), 4, dt); if (spd < .3) p.h.pose(floatPose(G.t, 0), 3, dt);
    playerLight.position.set(p.x, p.fy + 2.6, p.z); }
  // ---- zero-g fighting: push off a wall with a dodge, drift on the push; enemies swim to your height
  if (G.zeroG) {
    if (p.state === 'dodge' && !p.pushed) { p.pushed = true; let nx = 0, nz = 0; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!inWalk(p.x + dx * 1.4, p.z + dz * 1.4, .3)) { nx -= dx; nz -= dz; }
      const ceil = ceilingAt(p.x, p.z), nearCeil = p.fy > ceil - 3.4, nearFloor = p.fy < 1;
      if (nx || nz || nearCeil || nearFloor) { const L = Math.hypot(nx, nz) || 1; XS.dv.set(nx / L * 9, 0, nz / L * 9); p.fvy = nearFloor ? 6 : nearCeil ? -6 : p.fvy; SFX.clang(); puff(p.x, p.fy + 1, p.z, 0x9aa0a6, 2, .6, .6, 0);
        if (!XS.seen.push) { XS.seen.push = 1; say('Push off the wall. In here a wall is just a floor you haven\'t used yet.'); } } }
    if (p.state !== 'dodge') p.pushed = false;
    if (XS.dv.lengthSq() > .02) { const nx = p.x + XS.dv.x * dt, nz = p.z + XS.dv.z * dt; if (inWalk(nx, p.z, .4)) p.x = nx; else XS.dv.x *= -.3; if (inWalk(p.x, nz, .4)) p.z = nz; else XS.dv.z *= -.3; XS.dv.multiplyScalar(Math.pow(.4, dt)); }
    for (const e of enemies) { if (!e.alive) continue;
      if (!['stagger', 'float', 'down'].includes(e.state)) e.vy = damp(e.vy || 0, clamp((p.fy - (e.y || 0)) * 1.4, -3, 3), 3, dt);
      // and they come to her: walking needs feet on a floor, so up here they hung where they started and waited to be hit
      if (e.state === 'idle' && !(e.wake > 0) && p.state !== 'down' && !G.cut) { const dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz), a = Math.atan2(dx, dz) + (d > 4 ? (e.flank || 0) * .15 : 0), v = d > e.T.reach * .8 ? ZG_DRIFT : 0;
        e.vx = damp(e.vx, Math.sin(a) * v, 1.6, dt); e.vz = damp(e.vz, Math.cos(a) * v, 1.6, dt); }
      if ((e.y || 0) > .4 && (e.state === 'idle' || e.state === 'run')) e.h.pose(floatPose(G.t, e.phase || 0), 3, dt); }
  }
  // the world in the windows turns with the Spine: nothing to do, it's all co-rotating. The cargo drifts; the metal floats.
  for (const c of XS.cargo) { c.m.rotation.x += c.w.x * dt; c.m.rotation.y += c.w.y * dt; c.m.position.y = c.y0 + Math.sin(G.t * .3 + c.ph) * .4; }
  for (const m of XS.melt) { m.a += dt * m.sp; m.b += dt * m.sp * .7; m.m.position.set(Math.cos(m.a) * m.r, 9 + Math.sin(m.b) * m.r * .6, -113 + Math.sin(m.a) * m.r * .5); m.m.scale.setScalar(1 + Math.sin(G.t * 3 + m.r) * .06); }
  XS.forge.intensity = 26 + Math.sin(G.t * 9) * 3;
  for (const f of XS.floaters) { f.h.root.position.set(f.x + Math.sin(G.t * .2 + f.ph) * .6, f.y + Math.sin(G.t * .3 + f.ph) * .5, f.z); f.h.root.rotation.set(Math.sin(G.t * .17 + f.ph) * .4, f.ph + G.t * .05, Math.cos(G.t * .13 + f.ph) * .3); f.h.pose(floatPose(G.t, f.ph), 3, dt); }
  if (G.zeroG) {
    if (!XS.seen.window && p.z < -6 && p.x < -6) { XS.seen.window = 1; say('From the axis the Floor is everywhere. Fields over my head, reservoirs under my feet, the lightline close enough to warm my face.', 'Six hundred thousand people, all of them standing on the outside of the same circle, all of them looking in at me.'); }
    if (!XS.seen.docks && p.z < -46) { XS.seen.docks = 1; say('The Cordon docks. Our cutters, nose-in to the axis like piglets on a sow.', 'I learned to fly here. I learned to stop here, which is the harder part.'); }
    if (!XS.seen.foundry && p.z < -98) { XS.seen.foundry = 1; say('The foundry. No floor for the melt to sit on, so they hold it in the air with fields and let it be round.', 'Every beam in the drum was a ball of light in here once.'); }
    if (!G.enc || G.enc.done) xsObjective([['window', 'The hub window'], ['docks', 'The Cordon docks'], ['foundry', 'The foundry']], 'The Spine is yours · float back to Spoke Seven when you like');
  }
}
// ---------------------------------------------------------------- THE PORT GALLERY
// hull: lifted to game/levels/hull.js (loaded on demand)
const _up0 = new THREE.Vector3(0, 1, 0), _bd = new THREE.Vector3();
function hullTick(dt) {
  const a = -G.t * MER.w; XS.spin.rotation.z = a; XS.spin.position.copy(camera.position);
  XS.litter.rotation.z = a * .985; // the Litter falls behind, very slowly
  // the sun's direction in the room's frame: when it points up through the floor, the ports throw light on the ceiling
  const sd = XS.sunDir.clone().applyAxisAngle(new THREE.Vector3(0, 0, 1), a), up = -sd.y;
  const k = up > .05 ? smooth(.05, .5, up) : 0;
  for (const P of XS.ports) { const off = sd.x / Math.max(.2, -sd.y) * ROOMS.gallery.h; P.patch.position.x = P.x - (k ? off : 0); P.patch.material.opacity = k * .55; P.beam.material.uniforms.o.value = k * .16;
    const hh = ROOMS.gallery.h, dx = k ? -off : 0, len = Math.hypot(dx, hh); P.beam.position.set(P.x + dx, hh, P.z); P.beam.scale.set(1, len, 1); P.beam.quaternion.setFromUnitVectors(_up0, _bd.set(dx / len, hh / len, 0)); }
  keyLight.intensity = .35 + k * .6;
  const below = (() => { const hp = new THREE.Vector3(0, -1250, -250).applyAxisAngle(new THREE.Vector3(0, 0, 1), a); return hp.y < -900 && Math.abs(hp.x) < 500; })();
  const onPort = XS.ports.some(P => Math.hypot(P.x - player.x, P.z - player.z) < 1.8);
  if (!XS.seen.harbor && onPort && below) { XS.seen.harbor = 1; say('There. Harbor, under my boots, for about twenty seconds out of every two minutes.', 'The rich have a window where it holds still. Down here you learn to wait for it.'); }
  if (!XS.seen.litter && player.z < -30 && G.t > 20) { XS.seen.litter = 1; say('The Litter. Three hundred years of everything we dropped, following us round like a dog.', 'Somewhere out there is the dish the Ox clipped. It\'s Litter now too.'); }
  if (!XS.seen.listening && player.z < -55) { XS.seen.listening = 1; say('Aft, past the cap: the Listening. Forty dishes. Thirty-nine.', 'Two hundred years of hearing nothing, and the first thing they caught was us.'); }
  xsObjective([['harbor', 'Watch Harbor pass under a port'], ['litter', 'The Litter'], ['listening', 'The Listening, aft']], 'The gallery is yours · Harbor comes round every two minutes');
}
// ---------------------------------------------------------------- STRUCTURE AND THE VAULTS
// vaults: lifted to game/levels/vaults.js (loaded on demand)
function vaultsTick(dt) {
  for (const f of XS.frost) if ((f.t -= dt) <= 0 && Math.abs(f.z - player.z) < 20) { f.t = wr(1.5, 3.5); puff(f.x, 1.1, f.z, 0xd8e8f0, 1, .7, 3.5, .1); const p = PUFFS[PUFFS.length - 1]; if (p) p.o0 = .12; }
  if (!XS.seen.structure && player.z < -4) { XS.seen.structure = 1; say('Structure. Engineering offices in the old Constancy section. Lindqvist territory.', 'Every frame in the drum is drawn on a sheet in here. Somebody has been drawing circles on Section Eight.'); }
  if (!XS.seen.records && player.z < -31) { XS.seen.records = 1; say('Records. Every section of the drum, in drawers. Section Eight\'s drawer sticks.', 'My father was a hull rigger. He knew which drawers stick.'); }
  if (!XS.seen.vaults && player.z < -60) { XS.seen.vaults = 1; say('The Vaults. Two hundred and fourteen years of sleep in these pods, every one empty now.', 'Tenders turned them, fed them, cleaned them, eight generations. My mother keeps the Roll on the walls.', 'Quill\'s name is the newest. The cut is still bright.'); }
  xsObjective([['structure', 'Structure'], ['records', 'Records'], ['vaults', 'The Vaults']], 'Walk the Vaults · the Roll is on every wall');
}

// spine: lifted to game/levels/spine.js (loaded on demand)
// hull: lifted to game/levels/hull.js (loaded on demand)
// vaults: lifted to game/levels/vaults.js (loaded on demand)

// ---- Meridian as one place: travel points between the Floor, the Spine, the Port Gallery and the forward cap.
// Leaving fades to black and loads the next place; arriving skips the title, fades back in, and puts her at the matching spot.
const ARRIVE = (() => { try { const a = sessionStorage.getItem('qb-arrive'); sessionStorage.removeItem('qb-arrive'); return a; } catch (e) { return null; } })();
function travel(hash, arrive, line) { if (G.travelling) return; G.travelling = true; G.input = false; try { sessionStorage.setItem('qb-arrive', arrive); } catch (e) { }
  if (line) say(line); SFX.door && SFX.door(); $('fade').classList.add('on'); setTimeout(() => { location.hash = hash; }, 1100); }
if (ARRIVE) { $('fade').style.transition = 'none'; $('fade').classList.add('on'); setTimeout(function w() { if (player.ready) { begin(); requestAnimationFrame(() => { $('fade').style.transition = ''; $('fade').classList.remove('on'); }); } else setTimeout(w, 150); }, 50); }
const TRAVEL = [];
function travelPoint(id, x, z, r, label, go, signText, sign) { USES.push({ id, x, z, r, label: () => `${KEY.use}: ${label}`, can: () => !G.travelling, use: go }); TRAVEL.push(id);
  if (sign) { const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.4, .45), new THREE.MeshBasicMaterial({ map: signTex(signText, '#101418', '#9fd2ff', 512, 96, 30), color: new THREE.Color(1.3, 1.3, 1.3) })); sg.position.set(...sign.p); sg.rotation.y = sign.ry; level.add(sg); } }
if (MF) {
  // Spoke Seven's foot, the hull stair off the promenade, the forward-cap tram at the street's head
  travelPoint('go-spine', 0, -436, 2.6, 'ride Spoke Seven up to the Spine', () => travel('spine', 'spoke', 'Spoke Seven. Four minutes up, and the floor gets lighter all the way.'), 'SPOKE SEVEN · LIFT TO THE SPINE', { p: [0, 3.2, -438.5], ry: 0 });
  box(2.6, 3.2, .3, M.beam, 13.85, 1.6, -40, level); box(.2, 3.2, 2.6, M.beam, 13.7, 1.6, -38.6, level); box(.2, 3.2, 2.6, M.beam, 13.7, 1.6, -41.4, level);
  { const d = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.6), new THREE.MeshBasicMaterial({ color: 0x0a0c0e })); d.position.set(13.7, 1.3, -40); d.rotation.y = -Math.PI / 2; level.add(d); }
  travelPoint('go-hull', 12.8, -40, 2, 'take the hull stair down to the port gallery', () => travel('hull', 'stair', 'Down the hull stair. Forty steps and then the floor has windows in it.'), 'HULL STAIR · PORT GALLERY', { p: [13.6, 3.4, -40], ry: -Math.PI / 2 });
  { const g = new THREE.Group(); g.position.set(-8, 0, 22); level.add(g); box(4.2, .15, 2.2, M.beam, 0, 2.9, 0, g); for (const x of [-1.9, 1.9]) box(.12, 2.9, .12, M.beam, x, 1.45, -.9, g); box(3.4, .45, .5, LEDGE, 0, .25, -.8, g); }
  travelPoint('go-vaults', -8, 23, 2.4, 'take the tram to the forward cap · Structure and the Vaults', () => travel('vaults', 'cap', 'The forward-cap tram. Six stops, and every one of them a little richer.'), 'FORWARD CAP TRAM · STRUCTURE · VAULTS', { p: [-8, 3.3, 21.95], ry: 0 });
  if (ARRIVE === 'spoke') { player.x = 0; player.z = -428; player.yaw = 0; camYaw = Math.PI; }
  if (ARRIVE === 'stair') { player.x = 11.2; player.z = -40; player.yaw = -Math.PI / 2; camYaw = Math.PI / 2; }
  if (ARRIVE === 'cap') { player.x = -8; player.z = 20.5; player.yaw = Math.PI; camYaw = 0; }
}
// spine: lifted to game/levels/spine.js (loaded on demand)
// hull: lifted to game/levels/hull.js (loaded on demand)
// vaults: lifted to game/levels/vaults.js (loaded on demand)

// ================================================================ LOWMARKET BY DAY (#lowmarket)
const LMS = { seen: {} };
// lowmarket: lifted to game/levels/lowmarket.js (loaded on demand)
if (MF) { // a second tram stop at the street's head, for Lowmarket
  { const g = new THREE.Group(); g.position.set(8, 0, 22); level.add(g); box(4.2, .15, 2.2, M.beam, 0, 2.9, 0, g); for (const x of [-1.9, 1.9]) box(.12, 2.9, .12, M.beam, x, 1.45, -.9, g); box(3.4, .45, .5, LEDGE, 0, .25, -.8, g); }
  travelPoint('go-lowmarket', 8, 23, 2.4, 'take the tram to Lowmarket', () => travel('lowmarket', 'lm', 'The Lowmarket tram. Down-spin, past the reservoirs, toward the air plant.'), 'LOWMARKET TRAM · AIR PLANT No.4', { p: [8, 3.3, 21.95], ry: 0 });
  if (ARRIVE === 'lowmarket') { player.x = 8; player.z = 20.5; player.yaw = Math.PI; camYaw = 0; }
}
// ================================================================ INTERLUDE · MEDALS (#medals, Day 19)
// Twenty-two days to Midwatch. The Council's photograph at her statue; a League crew down Spoke Seven on dock
// passes snatches a sealed Structure survey case off a courier on the promenade; Tender takes it back through the
// street, and then has to decide who gets it. She never reads it. That's the point.
const MEDS = { step: 'walk', seen: {}, npcs: {} };
// medals: lifted to game/levels/medals.js (loaded on demand)
function splash(x, z) { puff(x, .2, z, 0xd8e8f0, 6, 1.2, .9, 1.4); spark(x, .3, z, 0xe8f4ff, 10, 3); SFX.big(); }
function walkersScatter() { for (const w of WALKERS) if (!w.gone && Math.abs(w.z - player.z) < 60) { w.flee = () => true; w.hide = [Math.sign(w.x || 1) * 10.5, w.z + 28]; } } // shoppers clear the street
function medPhoto() {
  MEDS.step = 'wait'; MEDS.talk = G.t + 12; flushStale(0); player.yaw = -Math.PI / 2;
  say(L('MARGUERITE', 'Chin up. No, not that far. Not like the statue. We\'re trying to make it look like the statue was a mistake.'),
    L('MARGUERITE', 'The feeds want a line. Something for the districts. Short words, dear.'),
    { fn: () => choose('Marguerite Lindqvist wants a line for the feeds, under the photograph.', [
      { text: '"The bearing held because two hundred people held it. Print their names."', fn: () => { SAVE.medalsLine = 'names'; say(L('MARGUERITE', 'Two hundred names won\'t fit under a photograph, dear.'), L('TENDER', 'Then make the photograph smaller.'), 'She writes something else. She always writes something else.'); medFlash(); } },
      { text: '"Tell them the chin is wrong."', fn: () => { SAVE.medalsLine = 'chin'; say(L('MARGUERITE', 'Commander.'), L('TENDER', 'It\'s the one true thing on the plinth.'), 'The feeds man laughs. Marguerite doesn\'t. I could have been gracious. I was clever again.'); medFlash(); } },
      { text: 'Smile. Say nothing.', fn: () => { SAVE.medalsLine = 'smile'; say(L('MARGUERITE', 'Perfect. You\'re learning.'), 'I keep being told that. Nobody says what.'); medFlash(); } } ]) });
}
function medFlash() {
  after(() => { $('flash').style.opacity = .7; setTimeout(() => $('flash').style.opacity = 0, 120); SFX.ui();
    after(() => { SFX.radio(); MEDS.step = 'chase'; objective('Structure courier robbed · the promenade, by Number Six');
      say(L('IDRIS~', 'Commander. Cordon net. Structure courier jumped on the promenade by Number Six. Four, maybe five. They took a case.'),
        L('MARGUERITE', 'Commander, we haven\'t done the one with the children.'), L('TENDER', 'Do it with the statue. It\'s better at standing still.'));
      hint(`Sprint (${KEY.sprint}) back down the promenade · spinward of the reservoir`, 6); }, 1600); }, 1800);
}
function medCase() {
  MEDS.step = 'choose'; MEDS.caseM.visible = false; flushStale(0); SFX.ui(); objective('');
  const s = MEDS.caseM.position; const f = (o, dx) => { const h = humanoid(o); h.root.position.set(s.x + dx, 0, s.z + 2.4); h.root.rotation.y = Math.PI; LOOKERS.push({ h, x: s.x + dx, z: s.z + 2.4, yaw: Math.PI }); return h; };
  f({ suit: 0x6a6e72, trim: 0x2e3236, visor: 0xc8d8e0, stripe: 0x9aa4ac }, -1.2); f({ suit: 0x3a5a44, trim: 0x1a2a20, visor: 0xe8f0c0, stripe: 0xd8c070 }, 1.2);
  say('Heavier than it looks. Most things the Council seals are.',
    'Two people arrive at a run, and arrive at the same time, which is never a coincidence on Meridian.',
    L('STRUCTURE', 'Commander. That\'s Structure property, under Berth Lindqvist\'s concession. I\'ll take it from here.'),
    L('CLERK', 'Commander. Speaker Gauge\'s office. A survey of an air-plant district belongs to the Assembly as much as anyone. The Speaker would like to see it opened in the proper room.'),
    L('IDRIS', 'Your call, Commander. It\'s always your call. That\'s what they like about you.'),
    { fn: () => choose('Who gets the sealed Section Eight survey?', [
      { text: 'Hand it back to Structure. Sealed. Let the system work.', fn: () => { SAVE.medals = 'structure'; standAdd('council', 1); saveGame();
        say(L('STRUCTURE', 'Berth Lindqvist will be grateful, Commander. He reads every report himself.'), 'I know he does. He told me so, at the window, with Harbor behind him.', 'Gracious. For once. It is the worst thing I do all year.'); medEnd(); } },
      { text: 'Give it to Speaker Gauge\'s clerk. Let the Assembly open it.', fn: () => { SAVE.medals = 'assembly'; standAdd('shift', 1); saveGame();
        say(L('CLERK', 'Thank you, Commander. The Speaker won\'t forget it.'), L('STRUCTURE', 'Berth Lindqvist will hear of this.'), L('TENDER', 'I should hope so. It was his case.'),
          'Clever. It feels like the right kind of clever. Three days later the Assembly sends it back stamped routine, after Structure asked to brief the Speaker first.'); medEnd(); } },
      { text: 'Break the seal and read it yourself.', fn: () => { SAVE.medals = 'read'; standAdd('shift', 1); standAdd('council', -1); saveGame();
        say('I break the seal. Both of them flinch, which tells me more than the paper does.', 'Columns of figures. Frame numbers. Strain, in units I don\'t know. One word I do: fatigue, underlined twice by somebody whose hand shook.',
          L('TENDER', 'Idris. What\'s fatigue, in a keel?'), L('IDRIS', 'Ask an engineer. Ask Anand. You never ask Anand anything.'),
          'I don\'t ask Anand. I hand it to the clerk with the seal broken and my name on the breaking, and I go back for the photograph with the children.'); medEnd(); } } ]) });
}
function medEnd() {
  after(() => { objective(''); say('The lift car the bosun was holding goes back up the spoke empty.', 'Twenty-two days. I feel every one go by, the way you feel stairs in the dark.',
    { fn: () => after(() => endMission('Twenty-two days to Midwatch.', `Day 19 · The Floor Gardens · Line for the feeds: ${{ names: 'print their names', chin: 'the chin is wrong', smile: 'said nothing' }[SAVE.medalsLine] || 'none'} · Counted: ${G.count} · The Section Eight survey: ${{ structure: 'back to Structure, sealed', assembly: 'to Speaker Gauge\'s clerk', read: 'opened, and not understood' }[SAVE.medals]} · Next: Chapter Three · Midwatch`), 1400) }); }, 2600);
}
// ================================================================ THE PROMENADE TRAM (#meridian)
// The elevated line beside the street: ride it from the street's head to Spoke Seven's stop, the Floor rising past the windows.
const TRAM = { on: false };
if (MF && !MED) {
  const carM = mat(TEX.hull, 0xb8c0c4, .45, .55), winM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 1.1, .9) });
  TRAM.car = new THREE.Group(); for (let c = 0; c < 2; c++) { box(3, 3.2, 14, carM, 0, 0, c * 14.6, TRAM.car, 'fit'); box(3.06, .9, 12.6, winM, 0, .5, c * 14.6, TRAM.car); } TRAM.car.visible = false; scene.add(TRAM.car);
  for (const [z, to, label] of [[13, -398, 'ride the promenade tram to Spoke Seven'], [-398, 13, 'ride the promenade tram to the street\'s head']]) {
    const g = new THREE.Group(); g.position.set(11.6, 0, z); level.add(g); box(1.6, .12, 2.6, M.beam, 0, 2.7, 0, g); box(.1, 2.7, .1, M.beam, .7, 1.35, -1.1, g); box(.1, 2.7, .1, M.beam, .7, 1.35, 1.1, g);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .35), new THREE.MeshBasicMaterial({ map: signTex('PROMENADE LINE', '#20262c', '#e7d9b0', 512, 96, 46) })); s.position.set(-.05, 2.35, 0); s.rotation.y = -Math.PI / 2; g.add(s);
    USES.push({ id: 'go-tram' + (to < 0 ? 'S' : 'N'), x: 11, z, r: 2, label: () => `${KEY.use}: ${label}`, can: () => !TRAM.on && !G.cut, use: () => tramRide(z, to) }); }
}
function tramRide(from, to) {
  TRAM.on = true; TRAM.t = 0; TRAM.dur = 26; TRAM.z0 = from + (to < from ? 40 : -40); TRAM.z1 = to + (to < from ? -10 : 10); TRAM.dir = to < from ? -1 : 1; TRAM.to = to;
  G.cut = true; G.input = false; objective(''); $('fade').classList.add('on');
  after(() => { player.h.root.visible = false; TRAM.car.visible = true; $('fade').classList.remove('on'); SFX.ui();
    say(TRAM.dir < 0 ? 'The promenade line. Seventeen metres up, and the Floor climbs past the window like a tide coming in.' : 'Back toward the street\'s head. The far trams crawl along the curve overhead, upside down and on time.',
      'Two thousand people ride this line every hour. Every one of them looks up at least once. Even the ones born here.',
      L('TRAM', 'Next stop: Spoke Seven. Mind the spin when you stand.')); }, 600);
}
function tramTick(dt) {
  if (!TRAM.on) return; TRAM.t += dt; const u = clamp(TRAM.t / TRAM.dur, 0, 1), k = u * u * (3 - 2 * u), z = lerp(TRAM.z0, TRAM.z1, k);
  TRAM.car.position.set(42.6, 19.2, z - TRAM.dir * 7); TRAM.car.rotation.y = TRAM.dir > 0 ? Math.PI : 0;
  const sway = Math.sin(G.t * 1.7) * .03; G.ride = { p: [42.1, 19.75 + sway, z], l: [lerp(-60, 30, .5 + .5 * Math.sin(u * Math.PI * 1.5)), 14 + 30 * Math.sin(u * Math.PI), z + TRAM.dir * 40] };
  if (u >= 1 && !TRAM.end) { TRAM.end = true; $('fade').classList.add('on');
    after(() => { TRAM.on = false; TRAM.end = false; G.ride = null; TRAM.car.visible = false; player.h.root.visible = true; player.x = 9.4; player.z = TRAM.to + (TRAM.to < 0 ? 2 : -2); player.yaw = -Math.PI / 2; camYaw = Math.PI / 2;
      G.cut = false; G.input = true; $('fade').classList.remove('on'); say(TRAM.to < 0 ? 'Spoke Seven\'s stop. The lift station fills the end of the street like a dropped moon.' : 'The street\'s head. Back where the trams turn.'); }, 600); }
}

// ================================================================ MEDALS: the crowd
// Shoppers mill, run when the fighting starts, and come back to watch once it's over. Two kids follow her down the street.
// medals: lifted to game/levels/medals.js (loaded on demand)
function crowdTick(dt) {
  if (!MED || !MEDS.crowd) return;
  const fight = G.enc && G.enc.started && !G.enc.done && enemies.some(e => e.alive), after_ = MEDS.step === 'chase2' || MEDS.step === 'case' || MEDS.step === 'choose';
  for (const c of MEDS.crowd) {
    const pd = Math.hypot(c.x - player.x, c.z - player.z);
    if (fight && pd < 26) c.state = 'flee'; else if (c.state === 'flee' && !fight) c.state = after_ ? 'watch' : c.kid ? 'follow' : 'mill';
    if (c.state === 'follow' && (MEDS.step === 'chase' || after_)) c.state = 'watch';
    if (after_ && c.state === 'mill' && pd < 30) c.state = 'watch'; // the fight's over: everyone near comes to look
    let sp = 0;
    if (c.state === 'mill') { c.wait -= dt; if (c.wait <= 0 && Math.hypot(c.tx - c.x, c.tz - c.z) < .4) { c.tx = clamp(c.hx + wr(-6, 6), -9, 9); c.tz = c.hz + wr(-10, 10); c.wait = wr(1, 4); } sp = 1.1; }
    if (c.state === 'follow') { const a = player.yaw + Math.PI + (c.slot % 2 ? .5 : -.5); c.tx = player.x + Math.sin(a) * 3.4; c.tz = player.z + Math.cos(a) * 3.4; sp = clamp(Math.hypot(c.tx - c.x, c.tz - c.z) * 1.5, 0, 4.6); }
    if (c.state === 'flee') { const ax = c.x - player.x, az = c.z - player.z, l = Math.hypot(ax, az) || 1; c.tx = clamp(c.x + ax / l * 8, -9.5, 9.5); c.tz = c.z + az / l * 8; sp = 3.8; }
    if (c.state === 'watch') { if (pd > 40) { sp = 0; } else { const a = (c.slot / MEDS.crowd.length) * Math.PI * 1.6 - Math.PI * .8 + player.yaw + Math.PI, r = c.kid ? 3.6 : 6.5 + (c.slot % 3) * .9;
        c.tx = clamp(player.x + Math.sin(a) * r, -9.5, 9.5); c.tz = player.z + Math.cos(a) * r; sp = clamp(Math.hypot(c.tx - c.x, c.tz - c.z) * 1.2, 0, 2.2);
        if (!MEDS.seen.crowd && pd < 10 && MEDS.step === 'chase2') { MEDS.seen.crowd = 1; say(L('SHOPPER', 'It\'s her. It\'s the statue.'), L('SHOPPER', 'The chin\'s better in person.'), 'Everyone\'s a critic. Most of them are holding shopping.'); } } }
    const dx = c.tx - c.x, dz = c.tz - c.z, d = Math.hypot(dx, dz);
    if (d > .3 && sp > 0) { const m = Math.min(d, sp * dt); c.x += dx / d * m; c.z += dz / d * m; c.yaw += angDiff(c.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 7); }
    else if (c.state === 'watch' || c.state === 'follow') c.yaw += angDiff(c.yaw, Math.atan2(player.x - c.x, player.z - c.z)) * Math.min(1, dt * 4);
    c.speed = damp(c.speed, d > .3 ? sp : 0, 6, dt); c.ph += dt * strideRate(c.speed); c.h.root.position.set(c.x, 0, c.z); c.h.root.rotation.y = c.yaw;
    c.h.pose(poseFor({ state: 'idle', t: G.t + c.slot, phase: c.ph, speed: c.speed, guard: c.state === 'flee' && c.speed < .5, h: c.h }), 8, dt);
    if (c.state === 'watch' && c.speed < .3 && c.kid) { c.h.parts.rArm.rotation.x = -2.4 + Math.sin(G.t * 6 + c.slot) * .3; } // waving at the Commander
  }
}

// ================================================================ THE LEAGUE ON MERIDIAN: new hands
// A net thrower (a weighted cargo net: it slows you down, it doesn't hurt much), a shield bearer behind a hatch
// door (blows from the front glance off; shove or a heavy knocks the door out of his hands), and a runner who goes for the case.
Object.assign(ENEMY_TYPES, {
  leagueNet: { hp: 30, speed: 2.8, reach: 1.5, windup: .5, dmg: 7, poise: 0, suit: 0x4e5a3a, trim: 0x262c1c, visor: 0x7affd0, weapon: null, scale: .98, ranged: true, net: true },
  leagueShield: { hp: 55, speed: 2.4, reach: 1.7, windup: .65, dmg: 13, poise: 0, suit: 0x6a4424, trim: 0x2a2016, visor: 0xffd060, weapon: 'bar', scale: 1.1, shield: true },
  leagueRunner: { hp: 26, speed: 4.6, reach: 1.5, windup: .45, dmg: 8, poise: 0, suit: 0x8a6a3a, trim: 0x302418, visor: 0xffe080, weapon: null, scale: .92, runner: true },
});
function leagueDress(e) {
  if (e.T.shield) { e.shieldUp = true; e.shieldM = new THREE.Mesh(boxGeo(.75, 1.25, .08, 1, .03), mat(TEX.hull, 0x8a8e92, .5, .6)); e.shieldM.position.set(.05, -.05, .32); e.h.parts.spine.add(e.shieldM);
    box(.74, .12, .09, M.hazard, 0, .5, 0, e.shieldM, .5); }
  if (e.T.net) { const n = new THREE.Mesh(new THREE.SphereGeometry(.18, 8, 6), new THREE.MeshStandardMaterial({ color: 0x6a5a3a, roughness: 1, wireframe: true })); n.position.set(0, -.05, .1); e.h.hand.add(n); e.netM = n; }
}
// a blow from in front of a raised hatch door glances off; a shove or a heavy takes the door away
function shieldCheck(e, dmg, from) {
  if (!e.T.shield || !e.shieldUp) return dmg;
  const front = Math.abs(angDiff(e.yaw, Math.atan2(player.x - e.x, player.z - e.z))) < 1.1;
  if (!front || ['wall', 'crate', 'body', 'acid', 'slam'].includes(from)) return dmg;
  if (['shove', 'heavy', 'takedown', 'throw', 'grapple'].includes(from)) { e.shieldUp = false; e.shieldM.parent.remove(e.shieldM); const s = e.shieldM; scene.add(s); s.position.set(e.x, 1, e.z); s.rotation.set(-1.2, e.yaw, .3);
    const fr = { m: s, vx: Math.sin(e.yaw) * 4, vy: 3, vz: Math.cos(e.yaw) * 4, life: 6, bounce: true, spin: 6 }; fx.push(fr); SFX.clang(); spark(e.x, 1.1, e.z, 0xffffff, 12, 5);
    if (!G.shieldQuip) { G.shieldQuip = true; say('A hatch door makes a fine shield. It makes a finer thing to take off someone.'); } return dmg; }
  SFX.clang(); spark(e.x + Math.sin(e.yaw) * .4, 1.1, e.z + Math.cos(e.yaw) * .4, 0xffe0a0, 8, 4); hint(`Shield: ${KEY.sh} knocks it away, or get round him`, 3); return Math.round(dmg * (skillHas('shield') ? .5 : .12));
}
function fireNet(e) { const sx = e.x + Math.sin(e.yaw) * .5, sz = e.z + Math.cos(e.yaw) * .5, tx = player.x + player.vx * .3, tz = player.z + player.vz * .3, d = Math.hypot(tx - sx, tz - sz) || 1, sp = 9;
  const m = new THREE.Mesh(new THREE.SphereGeometry(.35, 8, 6), new THREE.MeshStandardMaterial({ color: 0x8a7a5a, roughness: 1, wireframe: true })); m.position.set(sx, 1.4, sz); scene.add(m); SFX.swing();
  bolts.push({ m, vx: (tx - sx) / d * sp, vy: .9, vz: (tz - sz) / d * sp, life: 1.6, net: true }); }
function netTick(dt) {
  const netted = player.netT > G.t; G.slow = netted ? .42 : ST && G.slow === .8 ? .8 : (G.slow === .42 ? 1 : G.slow);
  if (netted && player.netM) { player.netM.position.set(player.x, 1, player.z); player.netM.rotation.y += dt; } else if (player.netM) { scene.remove(player.netM); player.netM = null; }
}
function runnerAI(e) { // with the case, he runs for the lift; at the doors he finds them locked
  const tx = 0, tz = -433, d = Math.hypot(tx - e.x, tz - e.z);
  if (d < 1.6) { if (!e.atLift) { e.atLift = true; say(L('RUNNER!', 'It\'s locked! Spoke control\'s locked the car!'), 'Spoke control has opinions about people running with Structure property.'); } return { sp: 0, a: Math.atan2(player.x - e.x, player.z - e.z) }; }
  return { sp: e.T.speed, a: Math.atan2(tx - e.x, tz - e.z) };
}

// ---------------------------------------------------------------- enemy families: each fights its own way
// Lore Bible, who you fight on Harbor: rival convict crews (they rob rivals), concession wardens (Lindqvist's enforcers,
// elite), the Landing's machines (colony automation on old power cells). So:
//   wardens   carry shields and hold a line: they come on together, slowly, and only break when the shield does
//   rivals    on a drop, grab what she's carrying and run for the edge of the site; hit them and they drop it
//   machines  don't flinch: jabs and crosses don't stagger them; heavy blows, throws and walls do. Sparks, not blood.
const MACHINES = /^(colony|loader|sentry|buried)$/;
function familyInit(e) {
  if (e.type === 'warden') { e.family = 'warden'; if (!e.T.shield) { e.T = { ...e.T, shield: true }; leagueDress(e); if (e.shieldM && e.shieldM.material && e.shieldM.material.color) e.shieldM.material.color.setHex(0x2a3a50); } }
  else if (e.type === 'rival' && HB) e.family = 'thief';
  else if (MACHINES.test(e.type)) { e.family = 'machine'; e.T = { ...e.T, noFlinch: true }; }
  castFor(e); // how this one stands, walks and swings (08d)
}
// movement for the families that move differently; null means "fight like anyone else"
function familyMove(e, d, toP) {
  const T = e.T;
  if (e.family === 'thief') {
    if (e.cd > 0) e.grabRoll = undefined; // a fresh coin after every swing: grab, or just hit her
    if (e.loot && FF && G.t - (e.lootAt || G.t) > 4.5) { // in a flash-forward the story needs that salvage: he doesn't get away with it. He trips on the grit.
      familyHit(e, 0, 'trip'); e.state = 'stagger'; e.st = -1.2; SFX.clang(); hint('He\'s gone down · your salvage is on the ground', 3.5); return { sp: 0, a: toP }; }
    if (e.loot) { // running for the edge with her salvage
      if (Math.hypot(e.x, e.z + 18) > 30) { const it = e.loot; e.loot = null; e.fled = true; e.alive = false; e.h.root.visible = false; if (e.bar) e.bar.g.visible = false;
        say(`Gone. ${it.name}, and the convict carrying it, into the haze.`, L('NOOR~', 'That was yours. Was.')); return { sp: 0, a: toP }; }
      return { sp: T.speed * 1.2, a: toP + Math.PI + Math.sin(G.t + e.x) * .4 }; }
    if (HBS.carried.length && d < 1.6 && e.cd <= 0 && e.state === 'idle' && attackers() < 2 && !(G.t < (e.grabCd || 0)) && !(G.t < (G.thiefCd || 0)) && (e.grabRoll = e.grabRoll ?? Math.random()) < .5) { // the grab (not again straight after one: a thief who just dropped it, or any thief for a few seconds)
      const it = HBS.carried.reduce((a, b) => (b.hours > a.hours ? b : a)); HBS.carried.splice(HBS.carried.indexOf(it), 1); HBS.load -= it.w || 0; HBS.hours -= it.hours; const gi = HBS.got.indexOf(it); if (gi >= 0) HBS.got.splice(gi, 1);
      G.thiefCd = G.t + 6; e.lootAt = G.t; e.loot = it; e.lootM = box(.6, .5, .4, M.crate, 0, 1.25, -.3, e.h.root); SFX.swing(); shake(.15); hint(`He's got your ${it.name.toLowerCase()} · hit him before he's gone`, 3.5);
      if (!G.thiefQuip) { G.thiefQuip = true; say(L('CREW!', 'Thanks, Commander!'), 'He took it off my back. Off my back. Twenty-one years in the Cordon and I\'ve just been pickpocketed by a man in a borrowed suit.'); }
      return { sp: T.speed * 1.2, a: toP + Math.PI }; }
  }
  if (e.family === 'warden' && e.shieldUp) { // the line: shoulder to shoulder, slow, facing her
    const line = enemies.filter(o => o.alive && o.family === 'warden' && o.shieldUp); if (line.length < 2 || d < T.reach * .9) return null;
    const i = line.indexOf(e), off = (i - (line.length - 1) / 2) * 1.4, px = -Math.cos(toP), pz = Math.sin(toP);
    const tx = player.x - Math.sin(toP) * 2.2 + px * off, tz = player.z - Math.cos(toP) * 2.2 + pz * off;
    return { sp: T.speed * .55, a: Math.atan2(tx - e.x, tz - e.z) }; }
  return null;
}
// when a family member is hit: the thief drops what he took; a machine just sparks
function familyHit(e, dmg, from) {
  if (e.loot && from !== 'acid') { const it = e.loot; e.loot = null; if (e.lootM) { e.lootM.parent.remove(e.lootM); e.lootM = null; }
    it.taken = false; it.x = e.x; it.z = e.z; it.g.position.set(e.x, 0, e.z); it.g.visible = true; hint(`He dropped your ${it.name.toLowerCase()}`, 3); e.grabCd = G.t + 12; G.thiefCd = G.t + 6; }
  if (e.family === 'machine') spark(e.x, 1.2 + e.y, e.z, 0x8fe8ff, 6, 4);
}
// ================================================================ FACES THAT MOVE
// Blinks, a glance toward the camera, a mouth that moves while they talk, a wince when they're hit, eyes shut when they're down.
function faceTick(dt) {
  const who = capCur && capCur.who ? capCur.who.replace(/[~!]$/, '') : '', radio = capCur && capCur.who && capCur.who.endsWith('~');
  for (const f of FACES) {
    const h = f.h; if (!h.root.visible && !(h.rd && h.rd.on)) continue;
    const hp = h.root.position, dc = camera.position.distanceTo(hp); if (dc > 28) continue;
    let fr = 0;
    if (h.faceKO) fr = 3;
    else if (h.faceHurt > G.t) fr = 6;
    else {
      if (G.t > f.nextBlink) { f.blinkTo = G.t + .13; f.nextBlink = G.t + rnd(2, 5.5); }
      if (f.blinkTo > G.t) fr = 3;
      else if (who && f.name === who && !radio) fr = [4, 5, 0, 4][((G.t * 9) | 0) % 4];
      else { const toC = Math.atan2(camera.position.x - hp.x, camera.position.z - hp.z), facing = h.root.rotation.y + (h.parts.head.rotation.y || 0), a = angDiff(facing, toC);
        fr = a > .35 && a < 1.4 ? 1 : a < -.35 && a > -1.4 ? 2 : 0; }
    }
    if (fr !== f.fr) { f.fr = fr; f.tex.offset.set((fr % 4) * .25, fr < 4 ? .5 : 0); }
  }
}
// ================================================================ ORBIT (#orbit): the Second Opinion, flown
// From the cockpit helm: line up the drop window through the Litter, cut a dead satellite free on an EVA and tow it to
// the Concession buoy, or fly to Meridian and dock at the Spine to sell in person. Drag to steer, W to burn, Space to brake.
const ORB = { mode: 'fly', vel: new THREE.Vector3(), hull: 100 };
// orbit: lifted to game/levels/orbit.js (loaded on demand)
function orbFwd() { const cp = camPitch - .2; return new THREE.Vector3(-Math.sin(camYaw) * Math.cos(cp), -Math.sin(cp), -Math.cos(camYaw) * Math.cos(cp)); }
function orbTick(dt) {
  if (!OR || G.phase !== 'play') return; const S = ORB.ship, p = S.position, fwd = orbFwd();
  if (ORB.dock && !ORB.dockFixed) { meridian.updateMatrixWorld(true); ORB.dock.position.copy(meridian.localToWorld(new THREE.Vector3(58, 0, 0))); ORB.dock.lookAt(meridian.localToWorld(new THREE.Vector3(80, 0, 0))); }
  for (const d of ORB.debris) { d.m.position.addScaledVector(d.v, dt); if (d.m.position.x > 280) d.m.position.x = -280; d.m.rotation.x += d.spin.x * dt; d.m.rotation.y += d.spin.y * dt; }
  if (ORB.mode === 'fly' || ORB.mode === 'tow') {
    const turn = (keys.KeyA || keys.ArrowLeft ? 1 : 0) - (keys.KeyD || keys.ArrowRight ? 1 : 0) - stick.x * .8; camYaw += turn * dt * 1.1;
    const thrust = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? .6 : 0) + Math.max(0, stick.y), boost = G.sprintHeld || ORB.boost ? 2 : 1;
    ORB.vel.addScaledVector(fwd, thrust * 14 * boost * dt); if (keys.Space || ORB.brake || stick.y < -.4) ORB.vel.multiplyScalar(Math.exp(-2.5 * dt)); ORB.vel.multiplyScalar(Math.exp(-.25 * dt));
    const max = 45 * boost; if (ORB.vel.length() > max) ORB.vel.setLength(max); p.addScaledVector(ORB.vel, dt);
    S.quaternion.slerp(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(), fwd.clone().negate(), new THREE.Vector3(0, 1, 0))).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -turn * .35)), 1 - Math.exp(-6 * dt));
    for (const g of ORB.eng) { const k = .6 + Math.max(0, thrust) * 1.6 * boost; g.scale.setScalar(k + Math.random() * .3); }
    // the Litter: hit something and the hull knows about it
    for (const d of ORB.debris) { const dd = d.m.position.distanceTo(p); if (dd < d.r + 2.4) { const hit = Math.min(30, 4 + ORB.vel.length() * .5); ORB.hull -= hit; player.hp = Math.max(0, ORB.hull); shake(.5); SFX.clang(); spark(p.x, p.y, p.z, 0xffd090, 18, 6);
      ORB.vel.multiplyScalar(-.3); d.m.position.addScaledVector(d.m.position.clone().sub(p).normalize(), 6); if (!G.litterQuip) { G.litterQuip = true; say(L('SEALER~', 'That was my hull. Captain Sealer felt that in his teeth.')); }
      if (ORB.hull <= 0 && !ORB.over) { ORB.over = true; say('The hull alarm goes from worried to certain.', L('SEALER~', 'Abort! Bring her home, convict, before she comes home in pieces!')); after(() => { location.hash = 'tug'; }, 4000); } } }
    // camera: behind and above, looking along the nose
    const cam = p.clone().addScaledVector(fwd, -16).add(new THREE.Vector3(0, 4.5, 0)), look = p.clone().addScaledVector(fwd, 30); G.ride = { p: cam.toArray(), l: look.toArray() };
    const spd = Math.round(ORB.vel.length()); $('obj').dataset.wx = `${spd} m/s · hull ${Math.max(0, Math.round(ORB.hull))}%`;
  }
  // jobs
  if (ORB.job === 'window' && ORB.rings.length) { const r = ORB.rings[0]; r.rotation.z += dt; if (r.position.distanceTo(p) < 11) { scene.remove(r); ORB.rings.shift(); SFX.count(); objective(ORB.rings.length ? `Drop window · ${3 - ORB.rings.length} of 3 markers` : 'Window lined up');
      if (!ORB.rings.length) { SAVE.windowBonus = 1; saveGame(); say(L('SEALER~', 'Window\'s lined up. The next contract drops straight down the slot. That\'s ten percent on the pay, convict.'), 'Three markers, clean. The Litter that missed us, I don\'t look at. There was a lot of it.');
        after(() => endMission('Drop window lined up.', `Hull ${Math.round(ORB.hull)}% · Next contract pays +10% · Fly the tug again from the cockpit helm`), 4500); } } }
  if (ORB.job === 'salvage') orbSalvage(dt, fwd);
  if ((ORB.job === 'dock' || ORB.job === 'depot') && ORB.dock) { const d = ORB.dock.position.distanceTo(p), spd = ORB.vel.length();
    if (d < 60 && !ORB.dockHint) { ORB.dockHint = true; say(ORB.job === 'depot' ? L('LEAGUE~', 'Convict tug. Under five metres a second through the ring, or we cut you loose.') : L('SPINE CONTROL~', 'Second Opinion, you are convict-flagged. Approach the forward ring under five metres a second, or we will help you stop.')); hint('Under 5 m/s through the docking ring · Space brakes', 6); }
    if (d < 9) { if (spd < 5) { if (!ORB.docked) { ORB.docked = true; G.ride = null; if (ORB.job === 'depot') travel('depot', 'dock', 'Magnetic clamps on bare rock. The League doesn\'t do docking rings for convicts.'); else travel('spine', 'dock', 'Clamps. A shudder through the whole tug. We\'re docked at the Spine, the Cordon\'s own docks, under a convict flag.'); } }
      else if (!ORB.waveOff) { ORB.waveOff = true; ORB.vel.multiplyScalar(-.4); shake(.4); say(L('SPINE CONTROL~', 'Too fast. Go round.')); after(() => { ORB.waveOff = false; }, 3000); } } }
}
function orbSalvage(dt, fwd) {
  if (!G.useHeld) ORB.useLatch = false;
  const S = ORB.ship, sat = ORB.sat, p = S.position; sat.rotation.y += dt * (ORB.freed ? .05 : .12);
  if (ORB.mode === 'fly' && !ORB.freed && sat.position.distanceTo(p) < 22) { if (!ORB.evaHint) { ORB.evaHint = true; hint(`${KEY.use}: go out on EVA`, 6); say('A survey satellite from the Waking, still pointed at a coast that drowned. Three clamps hold it to its own wreck.'); }
    if (G.useHeld && !ORB.useLatch) { ORB.useLatch = true; ORB.mode = 'eva'; ORB.vel.set(0, 0, 0); ORB.ev = p.clone().add(new THREE.Vector3(0, 2, 0)); player.h.root.visible = true; objective('EVA · cut the three clamps'); say('Out the hatch. Nothing under my boots but a planet.'); } }
  if (ORB.mode === 'eva') { const e = ORB.ev, move = new THREE.Vector3(); const ix = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + stick.x, iy = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0) + stick.y;
    const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize(); move.addScaledVector(fwd, iy).addScaledVector(right, ix); ORB.vel.addScaledVector(move, dt * 3); ORB.vel.multiplyScalar(Math.exp(-.6 * dt)); e.addScaledVector(ORB.vel, dt);
    player.h.root.position.copy(e); player.h.root.rotation.y = camYaw + Math.PI; player.h.pose(floatPose(G.t, 0), 4, dt);
    G.ride = { p: e.clone().addScaledVector(fwd, -5).add(new THREE.Vector3(0, 1.4, 0)).toArray(), l: e.clone().addScaledVector(fwd, 6).toArray() };
    let near = null; for (const c of ORB.cuts) if (c.done < 1) { const w = c.m.getWorldPosition(new THREE.Vector3()); if (w.distanceTo(e) < 2.6) near = c; }
    if (near && G.useHeld && !ORB.useLatch) { near.done += dt / 2.4; const w = near.m.getWorldPosition(new THREE.Vector3()); spark(w.x, w.y, w.z, 0x9fe8ff, 3, 3); if (Math.random() < dt * 8) SFX.zap(); if (near.done >= 1) { near.m.visible = false; SFX.clang(); const left = ORB.cuts.filter(c => c.done < 1).length; objective(left ? `EVA · ${3 - left} of 3 clamps cut` : 'Back to the tug');
        if (!left) { ORB.freed = true; say('The last clamp lets go. Three hundred years of holding on, and it just... stops.', L('NOOR~', 'Get back inside. Now, please.')); } } }
    else if (near) hint(`Hold ${KEY.use} to cut the clamp`, .3);
    if (ORB.freed && e.distanceTo(p) < 4) { ORB.mode = 'tow'; player.h.root.visible = false; objective('Tow it to the Concession buoy'); say('Tethered. She tows like a fridge on a string.'); } }
  if (ORB.mode === 'tow') { const want = p.clone().addScaledVector(fwd, -14); sat.position.lerp(want, 1 - Math.exp(-1.5 * dt)); ORB.buoy.rotation.z += dt;
    if (sat.position.distanceTo(ORB.buoy.position) < 12 && !ORB.paid) { ORB.paid = true; const h = Math.round(220 * MKT.m.core); SAVE.hours += h; saveGame(); SFX.count();
      say(L('BUOY~', 'Concession buoy. Salvage logged.'), `${h} hours. In orbit nobody shoots at you. The universe just tries, generally.`); after(() => endMission('Satellite towed in.', `${h} hours · Hull ${Math.round(ORB.hull)}% · Your hours: ${SAVE.hours} h`), 4000); } }
}
// on a phone: strike is BOOST, dodge is BRAKE, shove isn't needed up here
if (OR && COARSE) for (const [id, label, k] of [['bA', 'BOOST', 'boost'], ['bD', 'BRAKE', 'brake']]) { const el = $(id); if (!el) continue; const sp = el.querySelector('span'); if (sp) sp.textContent = label;
  el.addEventListener('pointerdown', () => { ORB[k] = true; }); for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(ev, () => { ORB[k] = false; }); }
if (OR && COARSE && $('bS')) $('bS').style.display = 'none';
// orbit: lifted to game/levels/orbit.js (loaded on demand)

// ---- docked at the Spine, a convict: the broker, and a trooper who remembers
// spine: lifted to game/levels/spine.js (loaded on demand)
// ================================================================ LOOK: the skiff, the storm wall, the ground, the tug lived in
if (HB && HBS.skiff) { const sk = HBS.skiff, glass = new THREE.MeshStandardMaterial({ color: 0x1a2a34, roughness: .05, metalness: .9, envMap: ENV.rt.texture, envMapIntensity: 1.4 });
  const can = new THREE.Mesh(new THREE.SphereGeometry(1.1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), glass); can.scale.set(1, .6, 1.2); can.position.set(0, 1.9, 1.3); sk.add(can);
  for (const sx of [-1, 1]) { box(.7, .7, 2.4, mat(TEX.hull, 0x8a8470, .7, .5), sx * 1.95, 1.1, -.6, sk); const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFF_TEX, color: new THREE.Color(1.2, 1.8, 3), blending: THREE.AdditiveBlending, depthWrite: false })); g.position.set(sx * 1.95, 1.1, -1.9); g.scale.setScalar(.9); sk.add(g); HBS.skGlow = [...(HBS.skGlow || []), g]; }
  for (const [x, z] of [[-1.3, -1.8], [1.3, -1.8], [-1.3, 1.8], [1.3, 1.8]]) box(.5, .08, .5, M.dark, x, .04, z, sk);
  for (const [x, c] of [[-1.62, 0xff3020], [1.62, 0x30ff60]]) { const l = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(3) })); l.position.set(x, 1.6, 1.9); sk.add(l); HBS.skNav = [...(HBS.skNav || []), l]; }
  box(3.22, .16, 1, mat(null, paintHex(), .6, .3), 0, .62, 0, sk); }
if (HB && HBS.stormMat) { HBS.wallBolts = []; for (let i = 0; i < 6; i++) { const a = -.4 + Math.random() * 2.6, s = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFF_TEX, color: new THREE.Color(2.4, 2.6, 3.4), blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true, opacity: 0 }));
  s.position.set(Math.sin(a) * 620, rnd(80, 300), -40 + Math.cos(a) * 620); s.scale.set(rnd(60, 140), rnd(120, 240), 1); scene.add(s); HBS.wallBolts.push({ s, t: rnd(0, 8) }); } }
if (RN) { // the ground: rocks past the edges, wreckage scattered through the site
  const rg = lumpGeo(1, .35, 4), ri = new THREE.InstancedMesh(rg, mat(null, 0x6a6052, .95, .05), COARSE ? 40 : 80), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  for (let i = 0; i < ri.count; i++) { let x, z; do { x = rnd(-60, 60); z = rnd(-110, 10); } while (Math.abs(x) < 20 && z > -46 && z < 6); const s = rnd(.6, 3.4); ri.setMatrixAt(i, m4.compose(v.set(x, s * .25, z), q.setFromEuler(e.set(rnd(0, 3), rnd(0, 6), 0)), sc.set(s, s * rnd(.5, 1), s))); }
  scene.add(ri); const di = new THREE.InstancedMesh(new THREE.BoxGeometry(1, .06, 1), mat(TEX.hull, 0x8a8478, .8, .5), COARSE ? 30 : 60);
  for (let i = 0; i < di.count; i++) { const x = rnd(-17, 17), z = rnd(-43, -9), s = rnd(.25, 1.1); di.setMatrixAt(i, m4.compose(v.set(x, .03, z), q.setFromEuler(e.set(rnd(-.15, .15), rnd(0, 6), rnd(-.15, .15))), sc.set(s, 1, s * rnd(.4, 1.6)))); } scene.add(di); }
if (TG) { // the tug, lived in
  const poster = (text, sub, bg, fg, x, y, z, ry, w = 1, h = 1.4) => { const t = canvasTex(256, 360, (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.font = 'bold 30px monospace'; g.textAlign = 'center'; text.split('\n').forEach((l, i) => g.fillText(l, W / 2, 90 + i * 38)); g.font = '18px monospace'; g.fillText(sub, W / 2, H - 40);
    g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(14, 14, W - 28, H - 28); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * .12})`; g.fillRect(Math.random() * W, Math.random() * H, 3, 3); } }, false);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: .9 })); m.position.set(x, y, z); m.rotation.y = ry; level.add(m); };
  poster('SEE THE\nFLOOR', 'MERIDIAN TRANSIT', '#2a4a5a', '#e8d9b0', -4.95, 1.9, 8.6, Math.PI / 2); poster('CONCESSION\nRULES\n1-40', 'BY ORDER', '#5a2a22', '#f0e0c0', 4.95, 1.9, -6.8, -Math.PI / 2, .8, 1.1);
  poster('NO\nCREDIT', 'CAPT. D. SEALER', '#e0d0a0', '#2a2018', -1.6, 1.7, -7.95, 0, .7, .9); poster('MIDWATCH\nWY 317', 'LOWMARKET', '#3a2a4a', '#ffd88a', 4.95, 1.9, 4.4, -Math.PI / 2, .8, 1.1);
  const bulbs = []; for (let z = 2.6; z < 9.8; z += .45) bulbs.push(Math.sin(z * 3) * .3, 2.55 - Math.abs(Math.sin(z * 1.3)) * .12, z);
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(bulbs, 3)); level.add(new THREE.Points(bg, new THREE.PointsMaterial({ map: PUFF_TEX, color: new THREE.Color(2.6, 1.8, .9), size: .35, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
  { const ql = new THREE.PointLight(0xffc68a, 6, 9, 1.6); ql.position.set(0, 2.3, 6); scene.add(ql); const cl = new THREE.PointLight(0x7fb4ff, 5, 6, 1.6); cl.position.set(0, 1.6, 15.6); scene.add(cl); const hl = new THREE.PointLight(0xffd8a0, 7, 10, 1.4); hl.position.set(-9.8, 3.6, -15); scene.add(hl); }
  const lampShade = new THREE.Mesh(new THREE.ConeGeometry(.4, .35, 14, 1, true), new THREE.MeshStandardMaterial({ color: 0x3a3a34, side: THREE.DoubleSide, emissive: 0xffc070, emissiveIntensity: .3 })); lampShade.position.set(-9.8, 3.9, -15); level.add(lampShade); box(.03, .6, .03, M.dark, -9.8, 4.3, -15, level);
  const net = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.4, 12, 8), new THREE.MeshBasicMaterial({ color: 0x8a7a5a, wireframe: true })); net.position.set(-10.6, 1.4, -17.9); level.add(net);
  const sten = canvasTex(512, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(217,162,27,.8)'; g.font = 'bold 72px monospace'; g.fillText('HOLD · 120 T', 30, 96); }, false);
  const st = new THREE.Mesh(new THREE.PlaneGeometry(3.6, .9), new THREE.MeshBasicMaterial({ map: sten, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); st.rotation.x = -Math.PI / 2; st.position.set(-9.6, .02, -12.4); level.add(st);
  { const mug = new THREE.Mesh(new THREE.CylinderGeometry(.05, .045, .1, 10), mat(null, 0xc8b8a0, .6, .1)); mug.position.set(1.6, 1.25, 15.9); level.add(mug); }
}
function hbVisTick(dt) {
  if (!HB) return; const S = HBS;
  if (S.wallBolts) for (const b of S.wallBolts) { b.t -= dt; if (b.t < 0) { b.s.material.opacity = Math.random() < .5 ? 1 : .6; b.t = rnd(2, 9) / (EVS.stormT > 0 ? 3 : 1); } else b.s.material.opacity = Math.max(0, b.s.material.opacity - dt * 6); }
  if (S.skNav) S.skNav.forEach((l, i) => { l.visible = ((G.t + i * .5) % 1.4) < .2; }); if (S.skGlow) for (const g of S.skGlow) g.scale.setScalar(.8 + (S.liftT > 0 || (S.dropT !== undefined && !S.landed) ? 1.4 : .2) + Math.random() * .2);
}
// ================================================================ THE OUTWORKS DEPOT (#depot): Karaca's League, beyond the hull, no vote
// Flown to from the helm. Trade with the quartermaster, and the people here remember the blockade you broke.
const DPS = { traded: false }; // the depot's state lives here; the level itself is game/levels/depot.js, loaded on demand
// ================================================================ PEOPLE: class you can see, the hour in daily life, the Tenders' heritage
// From the Lore Bible: the Berthed hold seats, the Rowed are comfortable, the Shift works, Outworkers have no vote,
// convicts have nothing. Money is the hour, from the Tenders' watch-hours. The Tenders kept rows of about forty sleepers each.
const PPL = {};
// ---- the Floor: a few Berthed walking the promenade with a Cordon escort, some Rowed, everyone else making room
if (MF) {
  const route = (x, z0, z1) => [[x, z0, 2], [x * .8, (z0 + z1) / 2], [x, z1, 3], [x * .6, (z0 + z1) / 2]];
  for (const [x, z0, z1, c] of [[-2.5, -20, -140, 0x2a1e30], [3, -180, -300, 0x1e2a34]]) {
    walker({ suit: c, trim: 0x0c0a10, visor: 0x2a1c10, cls: 'berthed', scale: 1 }, route(x, z0, z1), { sp: .8 });
    walker({ suit: c + 0x0a0a0a, trim: 0x0c0a10, visor: 0x2a1c10, cls: 'berthed', scale: .94 }, route(x + .9, z0 - .6, z1 - .6), { sp: .8 });
    walker({ suit: 0x39485a, trim: 0x1f2630, visor: 0x7fb4ff, kind: 'cordon', stripe: 0xd8e4f0, cls: 'escort' }, route(x - 1.2, z0 + 1.5, z1 + 1.5), { sp: .8 }); }
  for (let i = 0; i < (COARSE ? 3 : 6); i++) { const x = wr(-8, 8), z0 = wr(-400, 0); walker({ suit: [0x4a5a6a, 0x5a4a3a, 0x3a5a5a][i % 3], trim: 0x1a1a1e, visor: 0x2a1c10, cls: 'rowed' }, route(x, z0, z0 - wr(60, 160)), { sp: 1 }); }
  // family plates on the street doors: voyage trade surnames and the sleeper rows they kept, three hundred years on
  if (MER.fronts) { const fam = [['COLDWRIGHT', 9], ['GAUGE', 44], ['FERRIER', 71], ['QUILL', 23], ['LAMPKEEPER', 112], ['LEDGER', 37], ['SEALER', 88], ['TENDER', 58], ['GAUGE', 145], ['COLDWRIGHT', 61], ['QUILL', 130], ['FERRIER', 19]];
    const plateT = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#1a1814'; g.fillRect(0, 0, w, h); fam.forEach(([n, r], i) => { const x = (i % 4) * 256, y = ((i / 4) | 0) * 85; g.fillStyle = '#2a2620'; g.fillRect(x + 4, y + 4, 248, 77); g.strokeStyle = '#b89a60'; g.lineWidth = 3; g.strokeRect(x + 10, y + 10, 236, 65);
      g.fillStyle = '#d8c290'; g.font = 'bold 26px monospace'; g.textAlign = 'center'; g.fillText(n, x + 128, y + 42); g.font = '18px monospace'; g.fillText(`ROW ${r}`, x + 128, y + 66); }); }, false);
    MER.fronts.forEach(([s, zc, w], i) => { if (i % 2) return; const k = (i / 2 | 0) % fam.length, m = new THREE.Mesh(new THREE.PlaneGeometry(.5, .17), new THREE.MeshStandardMaterial({ map: plateT, roughness: .5, metalness: .4 }));
      const uv = m.geometry.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setXY(j, ((k % 4) + uv.getX(j)) / 4, 1 - (((k / 4) | 0) + 1 - uv.getY(j)) / 3); m.position.set(s * 13.93, 1.75, zc + (w / 2 - 2.2)); m.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; level.add(m);
      if (fam[k][0] === 'TENDER') USES.push({ id: 'lore-tenderdoor', x: s * 12.6, z: zc + (w / 2 - 2.2), r: 1.4, label: () => `${KEY.use}: look · TENDER · ROW ${fam[k][1]}`, use: () => { flushStale(0); say('TENDER · ROW 58. Not my family. There are four thousand of us; the plate just means somebody\'s great-great-grandmother turned forty sleepers in row fifty-eight and never heard one of them speak.', 'People keep the row number like a coat of arms. My mother knows ours by heart. I\'ve never asked her to tell me.'); learn('tenders'); } }); }); }
  // the watch-hours board at Spoke Seven: the day's pay, counting up
  { PPL.wt = canvasTex(512, 128, () => {}, false); const m = new THREE.Mesh(new THREE.PlaneGeometry(3.2, .8), new THREE.MeshBasicMaterial({ map: PPL.wt })); m.position.set(0, 4.4, -437.8); level.add(m); PPL.hours = 1200000 + ((Date.now() / 1000) % 86400) * 14; }
}
// stallholders: the hour, haggled over in minutes
function pplTick(dt) {
  if (PPL.wt && G.phase === 'play') { PPL.hours += dt * 14; PPL.wtT = (PPL.wtT || 0) - dt; if (PPL.wtT <= 0) { PPL.wtT = .5; const c = PPL.wt.image.getContext('2d'); c.fillStyle = '#10161a'; c.fillRect(0, 0, 512, 128); c.fillStyle = '#d9a21b'; c.font = 'bold 24px monospace'; c.fillText('WATCH-HOURS PAID TODAY', 22, 42); c.fillStyle = '#e8e0c8'; c.font = 'bold 44px monospace'; c.fillText(Math.floor(PPL.hours).toLocaleString('en-GB') + ' h', 22, 100); PPL.wt.needsUpdate = true; } }
  if (!(LM || (MF && !MED)) || G.cut || G.choosing) return; PPL.bark = (PPL.bark ?? 6) - dt; if (PPL.bark > 0 || captionsBusy()) return;
  const stalls = LM ? [[-8, -3], [-8, -10], [8, -4], [8, -11], [-4.5, -1.2], [4.5, -1.2]] : [[-7, -34], [6.5, -96], [-6.8, -228], [7, -300], [-6.5, -362]];
  if (!stalls.some(([x, z]) => Math.hypot(player.x - x, player.z - z) < 4)) return; PPL.bark = rnd(14, 26);
  const B = [['STALLHOLDER', 'Tea, six minutes. Six. I don\'t care what it was last Midwatch.'], ['CUSTOMER', 'Four minutes for that? It\'s mostly steam.'], ['STALLHOLDER', 'Filters, Structure-grade, an hour each. Two for an hour forty if you don\'t ask where from.'],
    ['CUSTOMER', 'I\'ll give you twelve minutes and my honest opinion.'], ['STALLHOLDER', 'Soup, fifteen minutes, and the bowl back or it\'s twenty.'], ['CUSTOMER', 'My whole watch, eight hours, and I\'m spending it on your kite string.']];
  const b = B[(PPL.bi = ((PPL.bi ?? (Math.random() * B.length) | 0) + 1) % B.length)]; say(L(b[0], b[1])); learn('hour', true);
}
// on the tug: last drop's pay slip, and the count book she keeps the way her family kept watch logs
if (TG) {
  USES.push({ id: 'lore-payslip', x: 1.6, z: -12.2, r: 1.3, label: () => `${KEY.use}: look · the last pay slip`, use: () => { const d = SAVE.lastDrop; flushStale(0);
    if (!d) { say('A blank Concession pay slip, waiting for its first drop. HOURS · MINUTES · DEDUCTIONS. The deductions column is wider than the others.'); return; }
    const tugS = Math.round(d.hours * .3), con = Math.round(d.hours * MKT.cut), mine = d.hours - tugS - con; say(`The last slip: ${d.hours} h hauled. Tug, ${tugS} h. Concession, ${con} h. Tender, about ${mine} h 0 m.`, 'Somebody at the Concession signs every one of these by hand. I\'ve never met them. I think about them more than they think about me.'); learn('hour'); } });
  USES.push({ id: 'lore-countbook', x: 3.4, z: 3.6, r: 1.2, label: () => `${KEY.use}: look · Tender's watch log`, use: () => { const C_ = SAVE.countLog || []; flushStale(0);
    say(C_.length ? `My watch log. ${C_.slice(-6).map(c => c.m).join('. ')}. Who was there, who walked out.` : 'My watch log. Empty, still. It won\'t stay that way.', 'Tenders kept watch logs for eight generations: who they turned, who they fed, who stopped breathing. I keep one too. Names, not numbers.'); learn('tenders'); } });
  box(.18, .03, .24, mat(null, 0x5a3a2a, .8, .1), 3.4, .93, 3.3, level);
}
// ================================================================ THE RECORD: everything Tender knows, in her words, unlocked as she finds it
// All of it from the Lore Bible. Nothing here invents canon the bible doesn't hold; where Tender guesses, she says so.
const RECORD = {
  // places
  meridian: ['Places', 'Meridian', 'Six voyage hulls joined end to end and spun up: twenty kilometres long, six across, once round every hundred and sixteen seconds. Six hundred thousand people live on the inside of it and call the inside "down".'],
  floor: ['Places', 'The Floor', 'Towns, parks, reservoirs, roads that curve up and over your head until they\'re somebody else\'s roof. Throw a ball straight up and it comes down a few metres spinward. Children learn the curve before they learn to read.'],
  lightline: ['Places', 'The lightline', 'The sun we built: a line of light down the axis. It goes amber every evening and dark for one hour a year, at Midwatch. Everybody on the Floor knows what time it is by its colour.'],
  lowmarket: ['Places', 'Lowmarket', 'Forty thousand people by the Number Four air plant, over Section Eight, where the Constancy\'s old keel frames run under the yard floor. Stalls that sell everything twice. Structure paints red rings round the cracks.'],
  spine: ['Places', 'The Spine', 'The zero-g axis: docks, foundries, the Cordon. You can tell a Spine worker by how they put a cup down. Very gently.'],
  spokes: ['Places', 'The spokes', 'Twelve of them, Floor to Spine. Four minutes in a lift car, and you get lighter the whole way up. Your stomach gets there first.'],
  berthhall: ['Places', 'The Berth Hall', 'The old bridge of the Patience, in the forward cap. The only window on Meridian that holds Harbor still. The rich get the still view. Everyone else gets it in flashes, once every two minutes.'],
  vaults: ['Places', 'The Vaults', 'The old preservation halls in the forward cap. Empty pods in rows, cleaned every year by people whose great-grandparents cleaned them full. The Roll is kept there.'],
  structure: ['Places', 'Structure', 'The engineering offices in the old Constancy section. Drawings, surveys, records. Lindqvist territory, by concession.'],
  listening: ['Places', 'The Listening', 'Forty dishes on booms past the aft cap, completed in Waking Year 201. They have heard nothing since. Thirty-nine now. I took one off with a hauler.'],
  litter: ['Places', 'The Litter', 'The debris cloud trailing Meridian: three hundred years of things that broke, came loose, or were thrown away by people who assumed "away" was a place.'],
  outworks: ['Places', 'The Outworks', 'Mines, depots and stations beyond the hull. They do the work that keeps Meridian fed in metal and they have no vote for it. That\'s the whole argument, really.'],
  harbor: ['Places', 'Harbor', 'Blue and white from orbit, beautiful, poisonous. One point one g, air you can\'t breathe, wind that never stops, storm walls that cross oceans for days. Not a microbe on it. Sterile seas.'],
  landing: ['Places', 'The Landing', 'The first colony, on Harbor\'s coast. Domes, a port, about nine thousand people. In Waking Year 31 the sea wall broke. They call that the Drowning. The ruins are forbidden even to the Drop.'],
  // history
  voyage: ['History', 'The voyage', 'Six ships, about ten thousand sleepers, fourteen hundred waking crew, two hundred and fourteen years. About eight thousand six hundred sleepers survived it. The crew didn\'t; they had children, and the children kept the watch.'],
  tenders: ['History', 'The Tenders', 'The families who kept the sleepers alive. Each had a row of about forty they turned, fed, cleaned and watched, by face, for eight generations, and never heard speak. "Tender" became a surname. It\'s mine.'],
  waking: ['History', 'The Waking', 'Year one: the sleepers woke and inherited everything. The Charter said they were the founders and the owners. The Tenders\' descendants got the watch-hours they\'d earned, and a thank-you.'],
  deferral: ['History', 'The Deferral', 'After the Drowning, the decision never to go back down. The six hulls were joined and spun into Meridian between Waking Years 31 and 140. Deferral means "later". It has meant "never" for nearly three hundred years.'],
  terraforming: ['History', 'Terraforming', 'Waking Years 150 to 220: attempts to make Harbor livable. All failed. The stations are still down there, huge machines with small interiors, guarded by their own machines.'],
  stoppage: ['History', 'The Long Stoppage', 'Waking Year 96. A strike long enough that the Council had to make room for the people who do the work. It gave us the Shift Assembly and its Speakers.'],
  // people and power
  council: ['Power', 'The Berth Council', 'Ninety hereditary seats held by the Preserved founding families: the Berthed. They keep Earth surnames. Lindqvist. Okafor. Castellanos.'],
  steward: ['Power', 'The Steward', 'Head of government, nominated by the Council, confirmed by the Assembly after the Asking. Tobias Lindqvist once proposed me for it, in front of everyone. I made a joke about my chin.'],
  assembly: ['Power', 'The Shift Assembly', 'Elected by districts and trades. Six Speakers acting together can freeze a Council act and force an inquiry. It doesn\'t happen often. It happened to me.'],
  concession: ['Power', 'Concessions', 'Hereditary contracts to run a system: Structure, air, water, Harbor salvage. The Lindqvists hold two of those. The Drop works for one of them.'],
  cordon: ['Power', 'The Cordon', 'The military, rescue and boarding service. I joined at seventeen. I was a Commander. Now I\'m a convict who still stands up straight when a trooper walks past.'],
  classes: ['Power', 'Who is who', 'The Berthed hold seats. The Rowed are comfortable professionals. The Shift is everyone who works. Outworkers have no vote. Convicts on the Drop have nothing, and the Drop is where I live now.'],
  hour: ['Power', 'The hour', 'Money, on Meridian, is the hour, counted from the Tenders\' watch-hours. Tea costs six minutes. A month\'s room is about a hundred and ten hours. Down here a filter costs a life, but that\'s not on any price list.'],
  // culture
  roll: ['Culture', 'The Roll', 'Steel plates in the Vaults engraved with every Tender who stood a watch, and since the Waking, anyone who dies on duty. The Keeper reads the fallen onto it. Being struck from it is the worst thing that can happen to a name.'],
  midwatch: ['Culture', 'Midwatch', 'Voyage Year 107, the halfway point, the crew gave themselves one silent hour a year. Now the lightline goes dark and the drum is lit by hand-held lanterns. The Berthed hold parties instead.'],
  asking: ['Culture', 'The Asking', 'A Steward candidate stands before the Shift Assembly, reads out her service, and asks for its voice. Nobody has to answer. That\'s the point.'],
  watch: ['Culture', 'Standing a watch', 'Doing a duty properly. "She stood her watch" is the best thing anyone can say over you. I\'d like it said over me. I\'m not counting on it.'],
  silence: ['Culture', 'The Silence', 'The Listening has heard nothing in a hundred and seventeen years, and Harbor is sterile. As far as anyone can tell, we are it. It shapes everything up here, whether people say so or not.'],
  names: ['Culture', 'Names', 'Shift families carry the voyage trades as surnames: Tender, Coldwright, Ledger, Lampkeeper, Sealer, Gauge, Quill, Ferrier. There are about four thousand Tenders. Everybody calls me Tender anyway. It\'s easier than arguing.'],
  drop: ['The Drop', 'The Drop', 'A life sentence to a convict salvage crew on Harbor, under the Lindqvist concession. Everyone knows about it. Nobody knows what the salvage is worth, that about a dozen tugs work it, or that few of us last five years.'],
  enemies: ['The Drop', 'Who you meet down there', 'Rival convict crews paid by the haul. Outworks poachers who slip down for a night. Concession wardens, who shoot anyone heading for the Landing. The old colony\'s machines on their old power cells. And the planet, which doesn\'t care about any of us.'],
};
const recordHas = k => !!(SAVE.record || {})[k];
function learn(k, quiet) { if (!RECORD[k] || recordHas(k)) return; SAVE.record = { ...(SAVE.record || {}), [k]: 1 }; saveGame(); if (!quiet && G.phase === 'play') hint(`The Record: ${RECORD[k][1]}`, 3); }
function recordPanel() { openPanel('The Record', body => { const got = Object.keys(RECORD).filter(recordHas), cats = [...new Set(Object.values(RECORD).map(r => r[0]))];
  body.innerHTML = `<div class="wallet">Known <b>${got.length} of ${Object.keys(RECORD).length}</b></div>` + cats.map(c => `<div class="psec">${c}</div><div class="cards">${Object.entries(RECORD).filter(([, r]) => r[0] === c).map(([k, r]) => recordHas(k) ? `<div class="gc"><h4>${r[1]}</h4><p>${r[2]}</p></div>` : `<div class="gc owned"><h4>· · ·</h4><p>Not yet.</p></div>`).join('')}</div>`).join(''); }); }
// what she already knows when a place opens
const LEARN_AT = { ox: ['cordon'], coldopen: ['harbor'], berth: ['berthhall', 'council', 'steward', 'roll'], medals: ['floor', 'lightline', 'structure'], midwatch: ['midwatch', 'lowmarket', 'watch'], struck: ['assembly', 'roll', 'drop'], meridian: ['meridian', 'floor', 'lightline', 'spokes'],
  lowmarket: ['lowmarket', 'hour'], spine: ['spine', 'spokes', 'cordon'], hull: ['litter', 'listening', 'silence'], vaults: ['vaults', 'roll', 'tenders', 'structure'], tug: ['drop', 'harbor', 'hour'], orbit: ['litter', 'harbor'], depot: ['outworks', 'classes'],
  harbor: ['harbor', 'enemies'], terra: ['terraforming'], landing: ['landing', 'deferral'], run: ['enemies'], daily: ['enemies'], outworks: ['outworks'] };
// things to look at: a line in her voice, and sometimes a Record entry
const LOOKS_AT = {
  // Chapter One: the Patient Ox. Things a boarding party walks past, if it's in a hurry
  ox: [[1.7, -1.6, 'The boarding seal', 'Our cutter\'s seal, bitten into the Ox\'s dorsal lock. Santos cut it in ninety seconds. She\'ll want that mentioned.', 'cordon'],
    [-.9, -6.2, 'The Ox\'s shift board', 'Chalk on steel: five names, watch against watch, hours owed and hours paid. The owed column is longer. It usually is, out past the hull.', 'hour'],
    [3, -12.7, 'An ore tally plate', 'NINE THOUSAND TONNES · OUTWORKS NO. 3 PIT · CONSIGNED: MERIDIAN FOUNDRIES. The people who dug this have no vote on what gets built with it.', 'outworks'],
    [6.3, -18, 'The hold-one port', 'Harbor through a port the size of a door. Blue and white, the way it looks from up here. People crossed ten light-years for that view, and then learned what it was like underneath.', 'harbor'],
    [-10, -18.1, 'The galley table', 'Five places set. The tea\'s gone cold, but somebody poured it. The riggers fed the people they locked up. I don\'t know where to file that.', null],
    [-9.6, -13.1, 'The cook\'s watch log', 'A notebook on a shelf, kept the old way: who ate, who slept, who was short with whom. Tender families keep them. My mother has forty years of ours in a tin.', 'tenders'],
    [-.9, -28.6, 'Scratches on the bulkhead', 'Somebody has kept a tally in the paint with a bolt. Days, in fives. Above it, two words, cut deep: NO VOTE.', 'classes'],
    [-6, -31.6, 'A rigger\'s bedroll', 'They\'ve been sleeping in here. A bedroll, a flask, and a child\'s drawing pinned to a crate: a market street, lanterns on poles, and a big number eight on a wall.', 'lowmarket'],
    [46.8, -33.5, 'Her name on the hull', 'PATIENT OX, in letters two metres tall, painted over an older name I can\'t read. Everything out here used to be something else.', null],
    [41.2, -42.5, 'The Listening, from outside', 'There it is, past the aft cap: forty dishes on their booms, pointed at nothing. Two hundred years of hearing nothing, and we still polish them.', 'listening'],
    [46.8, -53, 'The Litter', 'A slow river of bolts, flakes and lost gloves, trailing Meridian the way a wake trails a ship. Three centuries of things somebody let go of.', 'litter'],
    [-6.9, -48, 'The governor housing', 'An empty bracket on the burn manifold, bright where the tool bit. Somebody pulled the governor off her main burn. Recently. Carefully.', null],
    [-6.9, -53, 'The engine-hall port', 'Meridian, filling the port. Six old ships welded into a drum, turning once every two minutes. Six hundred thousand people, and every one of them inside it.', 'meridian'],
    [.9, -62, 'A note by the bridge door', 'Taped at eye height, in pencil: "D. If this goes wrong, tell Yusuf I chose it. Nobody made me. B." I leave it where it is.', null]],
  // the cold open: Harbor, fifty days on
  coldopen: [[4.6, -2.6, 'The skiff\'s flank', 'SECOND OPINION · CONCESSION SALVAGE, stencilled over three older stencils. The patches have patches. It has never once failed to lift. I don\'t say that out loud.', 'concession'],
    [10.5, -20, 'A lander strut', 'Voyage alloy, still bright under the grit. It crossed ten light-years bolted to a ship, and then stood here for three hundred more, holding up nothing.', 'voyage'],
    [-12, -29, 'A row of cairns', 'Seven piles of stones, squared off, the way surveyors mark a line. Some crew, some year when they still came down here to try. Nobody\'s touched them since.', 'terraforming']],
  meridian: [[-11.4, -60, 'A Long Stoppage plaque', 'A brass plaque on a planter: "WY 96. WE STOPPED SO THAT WE COULD BE COUNTED." Somebody polishes it. Somebody always does.', 'stoppage'],
    [10.4, -112, 'A Cordon recruiting board', 'Me, on a poster, younger, chin up. "STAND A WATCH." I didn\'t know they still had these up. I really, really wish I didn\'t know.', 'cordon'],
    [-10.6, -260, 'A Silence shrine', 'A ledge with forty small paper dishes on it, one torn. People leave a minute of quiet for the Listening. I leave one too. It\'s the least I owe it.', 'silence'],
    [10.4, -380, 'A tram map', 'Twelve spokes, six hulls, one line down the axis. Every district marked with the voyage ship it was built from. Patience. Constancy. The others in letters too worn to read.', 'spokes']],
  lowmarket: [[-6.2, -6, 'A price board', 'TEA 6 MIN. SOUP 15 MIN. ROOM, WEEK, 26 H. Prices in hours, chalked. The hour is the only thing on Meridian everybody agrees on.', 'hour'],
    [5.5, -30, 'Structure\'s survey paint', 'Red rings round the cracks, a date beside each one, and the same initials. Somebody comes back every month to look. Nobody comes back to fix.', 'structure']],
  tug: [[-1.6, -7.6, 'Sealer\'s certificate', 'A framed licence: CONCESSION SALVAGE · TUG CLASS · D. SEALER, MASTER. The frame is better than the licence. The licence is better than the tug.', 'concession'],
    [4.6, 4.4, 'The Midwatch poster', 'A Lowmarket lantern poster from last year. Noor put it up. Nobody has asked her about it, because everybody wants to keep their teeth.', 'midwatch'],
    [0, 16.3, 'The view', 'Harbor, filling the glass. From up here you\'d never know it wants to kill you. That\'s true of a lot of things.', 'harbor'],
    [-12.6, -12.4, 'The salvage stencils', 'Every crate stamped with a voyage maker\'s mark and a Concession tally number. Three hundred years between the two stamps, and the second one is the only one anybody checks.', 'voyage']],
  depot: [[-8.4, -6, 'The League mark', 'A ring with a line through it, painted by hand. It means "we hold the line": the Outworks line, out past the hull, where nobody votes and everybody works.', 'outworks'],
    [7.6, -10, 'A notice board', 'Shift rotas, a list of the dead from the last mine collapse, a recipe for something called rock soup. The list of the dead is longer than the recipe.', 'classes']],
};
// the things themselves: each lore point on the Ox is an object somebody left, not only a glow in the air
const lorePlane = (w, h, tex, x, y, z, ry, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: .9, metalness: 0, transparent: true })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); level.add(m); return m; };
const LORE_PROPS = {
  'The boarding seal': () => { const r = new THREE.Mesh(new THREE.TorusGeometry(.55, .05, 6, 8), M.stripCold); r.position.set(2.17, 1.4, -1.6); r.rotation.y = Math.PI / 2; level.add(r); box(.04, .9, .9, M.dark, 2.18, 1.4, -1.6, level); },
  'The Ox\'s shift board': () => lorePlane(.9, .7, canvasTex(256, 200, (g, w, h) => { g.fillStyle = '#1c2422'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6a5a40'; g.lineWidth = 8; g.strokeRect(0, 0, w, h);
    g.fillStyle = '#d8d4c4'; g.font = 'bold 16px monospace'; g.fillText('WATCH      OWED  PAID', 14, 30); g.font = '15px monospace';
    [['HALE', '212', '140'], ['ODUYA', '198', '151'], ['PRICE', '240', '160'], ['SORENSEN', '175', '120'], ['COOK', '260', '144']].forEach(([n, o, pd], i) => { g.fillText(n.padEnd(10) + o.padEnd(6) + pd, 14, 62 + i * 26); });
    g.strokeStyle = 'rgba(216,212,196,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(10, 38); g.lineTo(w - 10, 38); g.stroke(); }, false), -1.27, 1.55, -6.2, Math.PI / 2),
  'An ore tally plate': () => lorePlane(1.1, .55, canvasTex(320, 160, (g, w, h) => { g.fillStyle = '#6f7378'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a2c2e'; for (const [x, y] of [[10, 10], [w - 10, 10], [10, h - 10], [w - 10, h - 10]]) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
    g.font = 'bold 22px monospace'; g.fillText('9 000 TONNES', 26, 50); g.font = '15px monospace'; g.fillText('OUTWORKS No.3 PIT', 26, 84); g.fillText('CONSIGNED: MERIDIAN', 26, 108); g.fillText('FOUNDRIES', 26, 130); }, false), 3, 1.5, -12.04, Math.PI),
  'Scratches on the bulkhead': () => lorePlane(.9, .8, canvasTex(256, 228, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(225,225,215,.85)'; g.lineWidth = 3; g.lineCap = 'round';
    g.font = 'bold 44px sans-serif'; g.strokeText('NO VOTE', 22, 52);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { const x = 16 + c * 38, y = 80 + r * 36; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x + i * 6, y); g.lineTo(x + i * 6 + 1, y + 24); g.stroke(); } if (r < 3 || c < 3) { g.beginPath(); g.moveTo(x - 4, y + 20); g.lineTo(x + 24, y + 4); g.stroke(); } } }, false), -1.27, 1.4, -28.6, Math.PI / 2),
  'A rigger\'s bedroll': () => { box(1.7, .1, .65, mat(null, 0x4a4a3a, .95, 0), -5.6, .05, -31.4, level); const roll = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .6, 10), mat(null, 0x5a5444, .95, 0)); roll.rotation.x = Math.PI / 2; roll.position.set(-6.25, .14, -31.4); level.add(roll);
    const fl = new THREE.Mesh(new THREE.CylinderGeometry(.045, .05, .2, 8), mat(null, 0x8a8d92, .4, .8)); fl.position.set(-5, .1, -30.9); level.add(fl);
    lorePlane(.42, .34, canvasTex(160, 128, (g, w, h) => { g.fillStyle = '#e8e2d0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a4a6a'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 96); g.lineTo(w, 96); g.stroke();
      for (const x of [26, 70, 118]) { g.strokeStyle = '#5a4a3a'; g.beginPath(); g.moveTo(x, 96); g.lineTo(x, 40); g.stroke(); g.fillStyle = '#e8a030'; g.beginPath(); g.arc(x, 34, 9, 0, 7); g.fill(); }
      g.fillStyle = '#b03a2a'; g.font = 'bold 44px sans-serif'; g.fillText('8', 124, 86); g.strokeStyle = '#2a2a2a'; g.lineWidth = 2; g.beginPath(); g.arc(44, 84, 7, 0, 7); g.moveTo(44, 91); g.lineTo(44, 96); g.stroke(); }, false), -6.46, 1.05, -31.6, Math.PI / 2); },
  'The galley table': () => { box(1.8, .06, .8, mat(null, 0x6a5a48, .8, .1), -10, .74, -17.4, level); for (const [x, z] of [[-.8, -.3], [.8, -.3], [-.8, .3], [.8, .3]]) box(.06, .74, .06, M.beam, -10 + x, .37, -17.4 + z, level);
    blockers.push({ x0: -10.9, x1: -9.1, z0: -17.8, z1: -17 }); for (const [x, z] of [[-.6, -.2], [-.2, .15], [.25, -.18], [.6, .2], [0, -.25]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.04, .035, .08, 8), mat(null, 0xd8d2c4, .6, 0)); c.position.set(-10 + x, .81, -17.4 + z); level.add(c); } },
  'The cook\'s watch log': () => { box(.9, .04, .26, mat(null, 0x6a5a48, .8, .1), -9.6, 1.2, -12.76, level); box(.2, .05, .28, mat(null, 0x5a2a22, .8, 0), -9.6, 1.25, -12.78, level).rotation.y = .25; box(.16, .2, .14, mat(null, 0x8a8d92, .4, .7), -9.2, 1.32, -12.76, level); },
  'The governor housing': () => { box(.3, .5, .6, M.dark, -7.33, 1.2, -48, level); box(.06, .3, .36, mat(null, 0xd0d4d8, .2, .95), -7.16, 1.2, -48, level); for (const dz of [-.22, .22]) box(.05, .05, .05, mat(null, 0xd0d4d8, .2, .95), -7.14, 1.4, -48 + dz, level);
    const cb = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, .5, 5), SEAM_MAT); cb.position.set(-7.2, .78, -47.8); cb.rotation.z = .25; level.add(cb); },
  'A note by the bridge door': () => lorePlane(.2, .26, canvasTex(100, 130, (g, w, h) => { g.fillStyle = '#e6dfc8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#4a4a4a'; g.lineWidth = 1.5; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(12, 24 + i * 16); g.lineTo(w - 12 - (i === 5 ? 40 : (i * 7) % 20), 24 + i * 16); g.stroke(); }
    g.fillStyle = '#8a8a7a'; g.fillRect(36, 0, 28, 10); }, false), 1.27, 1.55, -62, -Math.PI / 2),
  'Her name on the hull': () => lorePlane(7, 1.5, canvasTex(512, 110, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(120,112,96,.22)'; g.font = 'bold 60px sans-serif'; g.fillText('ST  DF  T', 70, 80); g.fillStyle = 'rgba(232,226,208,.92)'; g.font = 'bold 74px sans-serif'; g.fillText('PATIENT OX', 20, 84); }, false), 44, .012, -33.5, 0, -Math.PI / 2),
};
function lorePoints() {
  const pts = LOOKS_AT[MISSION] || []; for (const [x, z, title, text, rec] of pts) { const id = 'lore-' + title.replace(/\W/g, '').toLowerCase();
    const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFF_TEX, color: new THREE.Color(1.6, 1.4, 1), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .25 })); g.position.set(x, 1.3, z); g.scale.setScalar(.35); scene.add(g);
    if (LORE_PROPS[title]) try { LORE_PROPS[title](); } catch (e) { console.warn('lore prop', title, e); }
    USES.push({ id, x, z, r: 1.6, label: () => `${KEY.use}: look · ${title}`, can: () => true, use: () => { flushStale(0); say(text); g.material.opacity = .08; if (rec) learn(rec); } }); }
}
// voices in the air: notices on Meridian, other tugs on the Harbor band, the tug's radio between drops
const AIRWAVES = {
  MF: [['PUBLIC ADDRESS~', 'Floor notice: Number Six reservoir is closed to swimmers for the annual survey. The Council thanks you for your patience.'], ['PUBLIC ADDRESS~', 'The Shift Assembly sits on the fourth. Speakers\' lists are open at every district hall.'], ['PUBLIC ADDRESS~', 'Lightline maintenance tonight in the aft third. Evening may arrive early. Please adjust your evening accordingly.'], ['PUBLIC ADDRESS~', 'Midwatch lanterns are available at district halls. One per household. The Council is grateful.']],
  HB: [['TUG BAND~', 'This is the Kittiwake, anyone on the band: storm wall moving east off the north coast. Don\'t say nobody told you.'], ['TUG BAND~', '...lost a man on the Gull Shelf this morning. Filter seal. Read him onto your own roll, whoever\'s keeping one.'], ['TUG BAND~', 'Wardens on the coast road again, heading for the line. If you\'re near the Landing, you aren\'t.'], ['TUG BAND~', 'Concession tally\'s down this week. Lindqvist\'s people say work harder. Lindqvist\'s people say a lot of things.']],
  TG: [['MERIDIAN NEWS~', 'The Listening is operating on thirty-nine dishes. The Council says a fortieth is planned. It has said so before.'], ['MERIDIAN NEWS~', 'Air plant output steady. Lowmarket reconstruction continues. The Council thanks the districts for their patience.'], ['MERIDIAN NEWS~', 'Concession salvage figures for the quarter are, quote, satisfactory. No further figures were released.'], ['MERIDIAN NEWS~', 'Advocate-General Okafor will not take questions today.']],
};
function airTick(dt) { const k = MF && !MED ? 'MF' : RN || HL || TF || OP || ES || FF ? 'HB' : TG ? 'TG' : null; if (!k || G.phase !== 'play' || G.cut || G.choosing) return;
  G.airT = (G.airT ?? rnd(25, 45)) - dt; if (G.airT > 0 || captionsBusy()) return; G.airT = rnd(55, 95); const L_ = AIRWAVES[k], i = (G.airI = ((G.airI ?? (Math.random() * L_.length) | 0) + 1) % L_.length); say(L(L_[i][0], L_[i][1])); }
lorePoints(); for (const k of LEARN_AT[MISSION] || []) learn(k, true);
// ---- three generations of repairs on every wall (Lore Bible: old, patched, lived in): riveted plates in odd metals,
// some stencilled with the year somebody fixed it. Merged into a few draws per mission.
{ const tints = [0x8a8478, 0x6e7278, 0x9a8a6a, 0x5e6a6e, 0x7a6a5a], G_ = tints.map(() => []), dates = [], rng = mulberry(MISSION.length * 977 + 31);
  if (!BH) for (const r of Object.values(ROOMS)) { if (r.open || r.corr || r.noFloor) continue; const w = r.x1 - r.x0, d = r.z1 - r.z0, n = Math.round((w + d) * .35);
    for (let i = 0; i < n; i++) { const side = (rng() * 4) | 0, pw = .5 + rng() * 1.3, ph = .4 + rng() * 1, y = .6 + rng() * Math.max(.4, r.h - 1.8), k = (rng() * tints.length) | 0;
      let x, z, ry; if (side < 2) { x = r.x0 + .5 + rng() * (w - 1); z = side ? r.z1 - .16 : r.z0 + .16; ry = 0; } else { z = r.z0 + .5 + rng() * (d - 1); x = side === 2 ? r.x0 + .16 : r.x1 - .16; ry = Math.PI / 2; }
      if (Math.abs(x) < 1.6 && (side < 2)) continue; // keep doorways clear
      const W_ = r.window; if (W_ && ({ z0: 0, z1: 1, x0: 2, x1: 3 })[W_.side] === side && (side < 2 ? x : z) > W_.a0 - pw / 2 && (side < 2 ? x : z) < W_.a1 + pw / 2 && y + ph / 2 > (W_.y0 || 0)) continue; // not over the glass
      G_[k].push(bakeGeo(new THREE.BoxGeometry(pw, ph, .03), x, y, z, 0, ry, (rng() - .5) * .06));
      for (const [ox, oy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) G_[k].push(bakeGeo(new THREE.BoxGeometry(.04, .04, .05), x + (ry ? 0 : ox * (pw / 2 - .06)), y + oy * (ph / 2 - .06), z + (ry ? ox * (pw / 2 - .06) : 0), 0, ry));
      if (rng() < .22) dates.push([x, y - ph * .1, z, ry, side]); } }
  G_.forEach((l, i) => { if (l.length) level.add(new THREE.Mesh(mergeGeos(l), new THREE.MeshStandardMaterial({ color: tints[i], roughness: .55, metalness: .6, envMap: ENV.rt.texture, envMapIntensity: .4 }))); });
  const yrs = ['WY 141', 'WY 188', 'WY 203', 'WY 236', 'WY 251', 'WY 270', 'WY 289', 'WY 301', 'WY 312', 'WY 317'];
  const dt = canvasTex(512, 128, (g, w, h) => { g.clearRect(0, 0, w, h); yrs.slice(0, 8).forEach((y, i) => { g.fillStyle = ['rgba(232,220,190,.75)', 'rgba(217,162,27,.8)', 'rgba(200,90,70,.7)'][i % 3]; g.font = `bold ${22 + (i % 3) * 3}px monospace`; g.fillText(`FIXED ${y}`, (i % 4) * 128 + 4, (i < 4 ? 50 : 112)); }); }, false);
  for (const [x, y, z, ry, side] of dates.slice(0, 24)) { const q = ((rng() * 8) | 0), m = new THREE.Mesh(new THREE.PlaneGeometry(.55, .17), new THREE.MeshBasicMaterial({ map: dt, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }));
    const uv = m.geometry.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setXY(j, ((q % 4) + uv.getX(j)) / 4, (q < 4 ? .5 : 0) + uv.getY(j) * .5); m.position.set(x + (ry ? (side === 2 ? .02 : -.02) : 0), y, z + (ry ? 0 : side ? -.02 : .02)); m.rotation.y = side === 0 ? 0 : side === 1 ? Math.PI : side === 2 ? Math.PI / 2 : -Math.PI / 2; level.add(m); } }
// ---- Harbor's sky: yellow-grey and starless under cloud, and once in a while a break, and Meridian in it, a moving point of light
const MLIGHT = { t: 0 };
if (HB) { MLIGHT.s = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFF_TEX, color: new THREE.Color(3.2, 3, 2.6), blending: THREE.AdditiveBlending, depthWrite: false, depthTest: true, fog: false, transparent: true, opacity: 0 })); MLIGHT.s.scale.setScalar(5); scene.add(MLIGHT.s); MLIGHT.next = rnd(40, 90); }
function mlightTick(dt) { if (!MLIGHT.s || G.phase !== 'play') return; const p = player; MLIGHT.next -= dt;
  if (MLIGHT.next <= 0 && !MLIGHT.on && !(EVS.stormT > 0) && !(RN && RNS.c && (RNS.c.weather === 'storm' || RNS.c.night && false))) { MLIGHT.on = true; MLIGHT.t = 0; MLIGHT.a = rnd(0, 6.28); }
  if (!MLIGHT.on) return; MLIGHT.t += dt; const u = MLIGHT.t / 40, a = MLIGHT.a + u * 1.4, el = .5 + Math.sin(u * Math.PI) * .35;
  MLIGHT.s.position.set(p.x + Math.cos(a) * Math.cos(el) * 600, 40 + Math.sin(el) * 600, p.z + Math.sin(a) * Math.cos(el) * 600);
  MLIGHT.s.material.opacity = Math.sin(Math.min(1, u) * Math.PI) * (.6 + .4 * Math.sin(G.t * 3.1) * Math.sin(G.t * 1.7));
  if (u > .2 && !SAVE.sawMeridian && !captionsBusy()) { SAVE.sawMeridian = 1; saveGame(); say('There. A break in the cloud, and a point of light crossing it faster than any star would.', 'Meridian. Six hundred thousand people and my mother, going round. From down here it\'s smaller than my thumbnail.'); learn('meridian'); }
  if (u >= 1) { MLIGHT.on = false; MLIGHT.s.material.opacity = 0; MLIGHT.next = rnd(70, 140); } }
// ---- the world tick
const TICKS = []; // per-frame hooks from lifted system modules
function worldTick(dt) { for (const f of TICKS) f(dt); pplTick(dt); airTick(dt); mlightTick(dt); orbTick(dt); hbVisTick(dt); tramTick(dt); crowdTick(dt); faceTick(dt); netTick(dt); walkersTick(dt); interiorTick(dt); terrainTick(dt); spaceTick(dt); effectsTick(dt); meridianTick(dt); }

// ---------------------------------------------------------------- graphics tick: fixtures, room light, Harbor air, impacts
let shadowSweep = 0;
function gfxTick(dt) {
  fixTick(dt); roomTint(dt); atmoTick(dt); fxTick(dt); worldTick(dt);
  if (renderer.shadowMap.enabled && (shadowSweep -= dt) <= 0) { shadowSweep = 3; shadowPass(); }
}
// ---------------------------------------------------------------- main loop
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(.05, (now - last) / 1000); last = now;
  if (GLX.lost) return;
  if (G.paused) { updateCamera(0); present(); return; } // a real pause: the game clock, timers and story beats all wait
  if (G.hitstop > 0) { G.hitstop -= dt; dt *= .08; }
  fightFxTick(dt); if (G.slowmo > 0) { G.slowmo -= dt; dt *= G.slowK + (1 - G.slowK) * clamp(1 - G.slowmo / .55, 0, 1) ** 3; }
  G.t += dt;
  if (G.panelOpen) { if (G.panelOpen) uiTick(0); updateCamera(dt); present(); return; }
  if (G.phase === 'play' || G.phase === 'end') {
    uiTick(dt);
    updatePlayer(dt);
    for (const e of enemies) updateEnemy(e, dt);
    for (const a of allies) updateAlly(a, dt);
    for (const h of ragdolls.slice()) if (h.rd && h.rd.on && !h.rd.sleep) rdStep(h, dt);
    updateCrates(dt); updateBolts(dt); runTimers(); updateEncounters(); MH.update && MH.update(dt); updateCaptions(dt);
    if (hintTimer > 0) { hintTimer -= dt; if (hintTimer <= 0) hintEl.classList.remove('on'); }
    const hpw = Math.round(player.hp); if (hpw !== G.hpShown) { G.hpShown = hpw; $('hpbar').style.width = hpw + '%'; }
  } else if (player.ready) {
    // title: let her idle in the airlock
    updatePlayer(dt); for (const a of allies) updateAlly(a, dt);
  }
  updateWorld(dt); updateCamera(dt); updateAudio(dt); suitWeather(dt); envTick(); gfxTick(dt);
  present();
}
requestAnimationFrame(frame);

// ================================================================ UI and UX
// Pause and settings, phone controls, tug panels, tutorial, objective marker, damage direction, warnings.
const SET_DEF = { vol: .9, music: 1, sens: 1, cap: 'm', lefty: false, buzz: true, refl: true, tips: true, capSpeed: 'n', capBox: false, capColor: true, font: 'game' };
const SET = { ...SET_DEF };
try { Object.assign(SET, JSON.parse(localStorage.getItem('qb-settings') || '{}')); } catch (e) { }
function saveSet() { try { localStorage.setItem('qb-settings', JSON.stringify(SET)); } catch (e) { } applySet(); }
function applySet() {
  document.documentElement.classList.toggle('lefty', !!SET.lefty);
  document.documentElement.classList.toggle('capS', SET.cap === 's'); document.documentElement.classList.toggle('capL', SET.cap === 'l');
  // reading: a box behind captions, one colour for every speaker or their own, and an easy-read font
  document.documentElement.classList.toggle('capBox', !!SET.capBox); document.documentElement.classList.toggle('capPlain', SET.capColor === false); document.documentElement.classList.toggle('easyFont', SET.font === 'easy');
  if (AU.master) AU.master.gain.setTargetAtTime(MUTED ? 0 : SET.vol, AC.currentTime, .05);
}
const buzz = ms => { try { if (SET.buzz && navigator.vibrate) navigator.vibrate(ms); } catch (e) { } if (SET.buzz !== false && typeof padRumble === 'function') padRumble(ms * 2, ms > 40 ? .8 : .45); };
applySet();

// ---- pause
function canPause() { return (G.phase === 'play' || G.phase === 'title') && !G.choosing && $('panel').hidden && $('dead').hidden; }
function setPaused(on) {
  if (on && !canPause()) return;
  G.paused = on; $('pause').hidden = !on; const fromTitle = G.phase === 'title';
  if (on) { $('pzh').textContent = fromTitle ? 'Settings' : 'Paused'; $('pzResume').textContent = fromTitle ? 'Back' : 'Resume'; $('pzRestart').hidden = fromTitle;
    $('pzWhere').textContent = fromTitle ? MD.label : `${MD.sub}${$('obj').textContent ? ' · ' + $('obj').textContent : ''}`; $('title').style.visibility = 'hidden'; } else $('title').style.visibility = '';
  if (on) { releaseTouch(); audioSleep(); } else audioWake();
  if (on) buildMoves();
  if (on) { $('setVol').value = SET.vol; $('setMus').value = SET.music; $('setSens').value = SET.sens; $('setCap').value = SET.cap; $('setCapSpeed').value = SET.capSpeed || 'n'; $('setCapBox').checked = !!SET.capBox; $('setCapColor').checked = SET.capColor !== false; $('setFont').value = SET.font || 'game'; $('setInvert').checked = !!SET.invertY; $('setLefty').checked = SET.lefty; $('setBuzz').checked = SET.buzz; $('setRefl').checked = SET.refl !== false; $('setTips').checked = SET.tips !== false; $('setGfx').value = GFXQ; $('pzReset').textContent = 'Reset saved progress'; $('pzReset').classList.remove('danger'); }
}
$('pz').addEventListener('click', e => { e.stopPropagation(); setPaused(true); });
addEventListener('keydown', e => { if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) { if (G.paused) setPaused(false); else if (!$('panel').hidden) closePanel(); else setPaused(true); } });
// ---- interruptions: the lock button, another app, a call, the screen turning. Out of sight, the game pauses if it can (a
// conversation or an open panel just waits, since no frames run), the sound stops, every held button lets go. The save needs nothing: it's
// written as things happen (writing it here would undo "Reset saved progress", which leaves the page the same way).
function interrupted() { if (G.phase === 'play' && !G.paused) setPaused(true); releaseTouch(); audioSleep(); }
addEventListener('visibilitychange', () => { if (document.hidden) interrupted(); else audioWake(); });
addEventListener('pagehide', interrupted); addEventListener('pageshow', () => audioWake());
addEventListener('blur', () => releaseTouch());
let landscape = innerWidth > innerHeight; addEventListener('resize', () => { const l = innerWidth > innerHeight; if (l === landscape) return; landscape = l; if (COARSE) { releaseTouch(); if (G.phase === 'play' && !G.paused) setPaused(true); } });
// the graphics chip can be taken away too, and phones do it to a page left in the background. Three.js rebuilds what it
// needs when it comes back; until then nothing is drawn, and if it never comes back there's a way to start the page again.
const GLX = { lost: false, timer: 0 };
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); GLX.lost = true; interrupted();
  let b = $('qbGl'); if (!b) { b = document.createElement('div'); b.id = 'qbGl'; b.setAttribute('role', 'status'); b.innerHTML = '<b>The picture stopped.</b><p>The phone took the graphics away for a moment. Waiting for them to come back.</p><button type="button" hidden>Reload this chapter</button>'; document.body.appendChild(b); b.querySelector('button').onclick = () => location.reload(); }
  clearTimeout(GLX.timer); GLX.timer = setTimeout(() => { if (GLX.lost) b.querySelector('button').hidden = false; }, 4000); });
canvas.addEventListener('webglcontextrestored', () => { GLX.lost = false; clearTimeout(GLX.timer); const b = $('qbGl'); if (b) b.remove(); dispatchEvent(new Event('resize')); });
$('pzResume').onclick = () => setPaused(false);
if ($('pzRecord')) $('pzRecord').onclick = () => { setPaused(false); recordPanel(); };
$('pzRestart').onclick = () => { setPaused(false); if (!HB && !G.enc) { location.reload(); return; } restartEncounter(); };
for (const [id, key, num] of [['setVol', 'vol', 1], ['setMus', 'music', 1], ['setSens', 'sens', 1]]) $(id).addEventListener('input', e => { SET[key] = parseFloat(e.target.value); saveSet(); });
$('setCap').addEventListener('change', e => { SET.cap = e.target.value; saveSet(); });
$('setCapSpeed').addEventListener('change', e => { SET.capSpeed = e.target.value; saveSet(); });
$('setCapBox').addEventListener('change', e => { SET.capBox = e.target.checked; saveSet(); });
$('setCapColor').addEventListener('change', e => { SET.capColor = e.target.checked; saveSet(); });
$('setFont').addEventListener('change', e => { SET.font = e.target.value; saveSet(); });
$('setInvert').addEventListener('change', e => { SET.invertY = e.target.checked; saveSet(); });
$('setLefty').addEventListener('change', e => { SET.lefty = e.target.checked; saveSet(); });
$('setBuzz').addEventListener('change', e => { SET.buzz = e.target.checked; saveSet(); buzz(30); });
$('setRefl').addEventListener('change', e => { SET.refl = e.target.checked; saveSet(); });
$('setTips').addEventListener('change', e => { SET.tips = e.target.checked; saveSet(); if (!SET.tips) $('tip').hidden = true; });
$('tset').addEventListener('click', e => { e.stopPropagation(); setPaused(true); });
$('pzDefaults').onclick = () => { const g = COARSE ? 'med' : 'high'; Object.assign(SET, SET_DEF); delete SET.gfx; saveSet(); if (GFXQ !== g) { $('setGfx').value = g; $('setGfx').dispatchEvent(new Event('change')); delete SET.gfx; saveSet(); } setPaused(false); setPaused(true); hint('Settings restored', 2); };
$('pzTips').onclick = () => { SAVE.tips = {}; saveGame(); SET.tips = true; saveSet(); $('setTips').checked = true; hint('Tips will show again', 2); };
$('setGfx').addEventListener('change', e => { // live: post chain on or off, shadows on high, fixture lights by tier
  const v = e.target.value; SET.gfx = GFXQ = v; saveSet(); POST.on = v !== 'low';
  if (POST.rt) { POST.rt.dispose(); POST.rt = null; } setShadows(v === 'high');
  FIXL.forEach((l, i) => { l.visible = i < (v === 'high' ? 2 : v === 'med' ? 1 : 0); });
  for (const h of HUMS) if (h.shadow) h.shadow.material.opacity = v === 'high' ? .22 : .35;
});
$('pzReset').onclick = () => { const b = $('pzReset');
  if (!b.classList.contains('danger')) { b.classList.add('danger'); b.textContent = 'Tap again to erase hours, gear, crew trust and records'; return; }
  try { localStorage.removeItem('qb-save'); } catch (e) { } location.hash = 'tug'; location.reload(); };
$('pzChapters').innerHTML = ['coldopen', 'ox', 'berth', 'ff2', 'medals', 'midwatch', 'struck', 'meridian', 'lowmarket', 'spine', 'hull', 'vaults', 'tug', 'orbit', 'depot', 'harbor', 'terra', 'outpost', 'landing', 'escape', 'outworks', 'run', 'daily'].map(k => `<a class="ch" href="#${k}">${MISSIONS[k].label.split(' · ').pop()}</a>`).join(' ');
function buildMoves() { // rebuilt each time the pause menu opens, so the names match the controller or keyboard in use
const MOVES = [
  ['Fighting', [[KEY.atk, 'Jab, cross, knee. Point the stick at who you want: she steps in to reach them. Hold to charge a heavy blow.'], [KEY.atk + ' from a sprint', 'Running knee: all her weight in it.'], [KEY.atk + ' after a counter', 'The opening: her next strike lands half again as hard.'], [KEY.sh, 'Shove; grab and throw anyone who isn\'t heavy. With the grapple: pull at range.'],
    [KEY.dg, 'Dodge. Late in a windup (red ring): counter.'], [KEY.atk + ' on a beaten enemy', 'Takedown, when they\'re staggered and low.'], ['Walls, acid, crates', 'Throw them into it. The room does the work.'], [KEY.sh + ' with a wall behind them', 'Wall slam: drive them into it.'], [KEY.dg + ' on an armed swing', 'Disarm: take the bar, hit harder for a while.'], [KEY.dg + ' into a charge', 'Reversal: send him on, faster, into whatever\'s there.']]],
  ['Moving', [[KEY.sprint, 'Sprint. Too long and she has to stop for breath.'], ['Sprint at cover', 'Vault anything waist high.'],
    ['Reverse at speed', 'Skid. Too fast into a wall and she goes down.'], [KEY.dg + ' while moving', 'Roll.'], [KEY.use, 'Use, talk, take whatever\'s in reach.']]],
  ['On Harbor', [['Suit filter', 'Drains outside, faster in storms. Shelter indoors; carry spares.'], ['Haul', 'Salvage has weight. Heavy hauls slow you. Bank it at the skiff.'],
    [KEY.use + ' with nothing near', 'Drop the last thing you picked up.'], ['Acid', 'Stay out of it. Knock them in.']]],
  ['Menus', GP_ON() ? [['Start', 'Pause: settings, moves, chapters.'], ['D-pad and A', 'Pick an answer; move through any menu. B goes back.'], ['RB', 'Skip the line being said.'], ['View', 'The Record.'], ['Right stick', 'In a menu: scroll.']]
    : [[KEY.pause + (COARSE ? '' : ' / P'), 'Pause: settings, moves, chapters.'], [KEY.pick.split(' ')[0], 'Pick an answer when someone asks.'], ...(COARSE ? [] : [['M', 'Mute.']])]]];
{ const learned = SKILLS.filter(s => s.got()); if (learned.length) MOVES.push(['What Tender has learned', learned.map(s => [s.name, s.how])]); }
$('movelist').innerHTML = MOVES.map(([h, rows]) => `<h5>${h}</h5>` + rows.map(([k, v]) => `<div><b>${k}</b><span>${v}</span></div>`).join('')).join('');
}
buildMoves();

// ---- floating stick: wherever the left thumb lands
const stickHome = () => { stickEl.style.left = ''; stickEl.style.top = ''; stickEl.style.bottom = ''; stickEl.style.right = ''; };
canvas.addEventListener('pointerdown', e => {
  if (!COARSE || stick.id !== null || G.paused) return;
  const left = SET.lefty ? e.clientX > innerWidth * .55 : e.clientX < innerWidth * .45;
  if (!left || e.clientY < innerHeight * .25) return;
  e.stopImmediatePropagation(); audio();
  stick.id = e.pointerId; stick.cx = e.clientX; stick.cy = e.clientY;
  stickEl.style.left = (e.clientX - 66) + 'px'; stickEl.style.top = (e.clientY - 66) + 'px'; stickEl.style.bottom = 'auto'; stickEl.style.right = 'auto';
  try { canvas.setPointerCapture(e.pointerId); } catch (err) { } moveStick(e);
}, { capture: true });
canvas.addEventListener('pointermove', e => { if (e.pointerId === stick.id) { moveStick(e); e.stopImmediatePropagation(); } }, { capture: true });
const endFloat = e => { if (e.pointerId === stick.id) { stick.id = null; stick.x = stick.y = 0; knob.style.transform = ''; stickHome(); e.stopImmediatePropagation(); } };
canvas.addEventListener('pointerup', endFloat, { capture: true }); canvas.addEventListener('pointercancel', endFloat, { capture: true });

// ---- context label on USE, charge ring on STRIKE
const VERB = id => !id ? 'USE' : /^go-/.test(id) ? 'GO' : /^talk|^b-(marg|tobias|gauge|idris)/.test(id) ? 'TALK' : /^gear/.test(id) ? 'GEAR' : id === 'ledger' ? 'BOOKS' : /^drop/.test(id) ? 'DROP' : /^lock/.test(id) ? 'CUT' : id === 'crate' ? 'OPEN'
  : id === 'lantern' ? 'LIGHT' : id === 'seal' ? 'SEAL' : id === 'relay' ? 'POWER' : /logs|charter/.test(id) ? 'READ' : id === 'panel' ? 'DOOR' : id === 'console' ? 'BURN' : /^civ/.test(id) ? 'HELP' : 'TAKE';
let uiT = 0, uiCh = false, uiRdy = false;
function uiTick(dt) {
  uiT -= dt;
  if (uiT <= 0) { uiT = .12; const ut = useTarget(); $('bUl').textContent = ut ? VERB(ut) : HB && HBS.carried && HBS.carried.length ? 'DROP' : 'USE'; $('bU').classList.toggle('live', !!ut || (HB && HBS.carried && HBS.carried.length > 0)); }
  // the charge shows outside the button, where the thumb isn't: a ring that fills, then turns white and beats when letting go lands the heavy
  const ch = player.state === 'charging', ready = ch && player.st >= HEAVY_READY; if (ch !== uiCh) { uiCh = ch; $('bA').classList.toggle('charging', ch); } if (ready !== uiRdy) { uiRdy = ready; $('bA').classList.toggle('ready', ready); $('bA').lastElementChild.textContent = ready ? 'LET GO' : 'STRIKE'; }
  if (ch && !ready) $('bA').style.setProperty('--ch', Math.min(100, player.st / HEAVY_READY * 100) + '%');
  // low health vignette, low filter pulse
  const hp = player.hp; $('vig').style.opacity = hp < 35 && G.phase === 'play' ? ((1 - hp / 35) * .55 * (.75 + .25 * Math.sin(G.t * 6))).toFixed(3) : 0;
  if (HB) { const low = HBS.filter < .2 && G.phase === 'play'; $('fuel').classList.toggle('warn', low); if (low) { G.filterBeep = (G.filterBeep || 0) - dt; if (G.filterBeep <= 0) { G.filterBeep = 2; tone(1320, .08, 'square', .03); } } }
  markerTick(dt); tutTick(); tipTick(dt);
}

// ---- damage direction: a red bloom on the side the hit came from
function hitFrom(fx, fz) {
  const a = Math.atan2(-fx, -fz) - Math.atan2(-Math.sin(camYaw), -Math.cos(camYaw)); // angle of the attacker relative to where the camera looks
  const sx = Math.sin(a), sy = -Math.cos(a), d = $('dmg');
  d.style.setProperty('--dx', (50 - sx * 46) + '%'); d.style.setProperty('--dy', (50 + sy * 46) + '%');
  d.style.transition = 'none'; d.style.opacity = 1; requestAnimationFrame(() => { d.style.transition = 'opacity .6s'; d.style.opacity = 0; });
}

// ---- objective marker: a bobbing chevron over the next goal, an arrow at the screen edge when it's off-screen
const KEYS = ['engineer', 'evalock', 'aftlock', 'console', 'lantern', 'seal', 'relay', 'charter', 'bell', 'b-roll', 'b-marg', 'b-tobias', 'crate', 'core', 't-core', 'op-lock', 'op-core', 'es-transponder', 'es-cache', 'co-core', 'f2-pod', 'r-core', 'logs', 'ledger'];
const chev = new THREE.Mesh(new THREE.ConeGeometry(.28, .55, 4), new THREE.MeshBasicMaterial({ color: 0xffb347, depthTest: false, fog: false, transparent: true, opacity: .9 }));
chev.rotation.x = Math.PI; chev.renderOrder = 20; chev.visible = false; scene.add(chev);
const _mv = new THREE.Vector3();
function markerTarget() {
  if (HB && HBS.extract && !HBS.done) return { x: 0, z: -1 };
  if (MW && MWS.phase === 'festival' && !MWS.samiMet) return { x: MWS.samiS.x, z: MWS.samiS.z };
  if (ST && STS.phase === 'vaults') return { x: STS.ruthS.x, z: STS.ruthS.z };
  if (TG) { const n = exileNext(), u = n && USES.find(q => q.id === { harbor: 'drop-lander', terra: 'drop-terra', outpost: 'drop-outpost', crate: 'crate', landing: 'drop-landing', escape: 'drop-escape' }[n.k]); return u ? { x: u.x, z: u.z } : null; } // the next story drop, on the board
  if (MW && MWS.phase === 'rescue') { const w = MWS.civs.filter(c => c.rescue && c.state === 'wait'), f = MWS.civs.filter(c => c.state === 'follow').length, d = c => Math.hypot(c.x - player.x, c.z - player.z); return f >= 3 || !w.length ? { x: 0, z: -12 } : w.reduce((a, b) => (d(b) < d(a) ? b : a)); }
  if (FF && HBS.items.some(i => i.taken && /co-core|f2-pod/.test(i.id)) && !HBS.done && !enemies.some(e => e.alive && e.loot)) return { x: 0, z: -1 };
  if (RN && RNS.core && !RNS.core.taken && RNS.core.x < 150) return { x: RNS.core.x, z: RNS.core.z }; // knocked off her back up here
  if (RN && RNS.core && !RNS.core.taken && RNS.lift) { if (player.x > 150) return { x: 208, z: -62 }; if (player.z < -40) return RNS.lift.powered ? { x: 0, z: -58.4 } : { x: 4.4, z: -50 }; return { x: 0, z: -44 }; }
  if (RN && RNS.core && RNS.core.taken && player.x > 150) return { x: 208, z: -45.5 };
  if (MED) { if (MEDS.step === 'walk' || MEDS.step === 'photo') return { x: -18.5, z: -146 }; if (MEDS.step === 'chase') return { x: 2, z: -200 }; if (MEDS.step === 'chase2') return { x: 0, z: -414 }; if (MEDS.step === 'case') return { x: MEDS.caseM.position.x, z: MEDS.caseM.position.z }; return null; }
  if (MF) { const poi = [['statue', -24, -150], ['ball', 4.5, -70], ['spoke', 0, -432]].find(p => !MER.seen[p[0]]); return poi ? { x: poi[1], z: poi[2] } : null; }
  let best = null;
  for (const id of KEYS) { const u = USES.find(x => x.id === id); if (u && (!u.can || u.can())) { best = u; break; } }
  return best ? { x: best.x, z: best.z } : null;
}
// on a phone the arrow comes in along its own line until it's clear of the thumbs, the buttons and the plates
const EDGE = { rects: [], at: -9, k: 1, t: -9, now: 0 }, EDGE_OFF = ['stick', 'bR', 'bA', 'bS', 'bD', 'bU', 'hp', 'count', 'spinw', 'obj', 'cap', 'tip', 'hint', 'tut'], EDGE_PAD = 26;
function edgeClear(x, y) { // how far out along that line, 1 = the edge
  const now = (capEl.classList.contains('on') ? capEl.textContent.length : 0) + ($('tip').hidden ? 0 : 1000) + (hintEl.classList.contains('on') ? 2000 : 0);
  if (now !== EDGE.now || G.t - EDGE.at > .3 || G.t < EDGE.at) { EDGE.at = G.t; EDGE.now = now; EDGE.rects.length = 0; for (const id of EDGE_OFF) { const el = $(id); if (!el || el.hidden || ((id === 'cap' || id === 'hint') && !el.classList.contains('on'))) continue; const r = el.getBoundingClientRect(); if (r.width) EDGE.rects.push(r); }
    EDGE.l = $('hp').getBoundingClientRect().left + 8; EDGE.r = $('count').getBoundingClientRect().right - 8; } // the plates already stand clear of the notch
  const cx = innerWidth / 2, cy = innerHeight / 2;
  for (let k = 1; k > .42; k -= .03) { const px = cx + (x - cx) * k, py = cy + (y - cy) * k; let ok = px > EDGE.l && px < EDGE.r; for (const r of EDGE.rects) if (px > r.left - EDGE_PAD && px < r.right + EDGE_PAD && py > r.top - EDGE_PAD && py < r.bottom + EDGE_PAD) { ok = false; break; } if (ok) return k; }
  return 1;
}
function markerTick(dt) {
  const t = G.phase === 'play' && !G.cut ? markerTarget() : null, edge = $('edge');
  if (!t || Math.hypot(t.x - player.x, t.z - player.z) < 2.2) { chev.visible = false; edge.hidden = true; return; }
  chev.visible = true; chev.position.set(t.x, 2.6 + Math.sin(G.t * 3) * .15, t.z); chev.rotation.y += dt * 2;
  _mv.set(t.x, 1.5, t.z).project(camera);
  const on = _mv.z < 1 && Math.abs(_mv.x) < .92 && Math.abs(_mv.y) < .88;
  edge.hidden = on; if (on) return;
  let x = _mv.x, y = _mv.y; if (_mv.z > 1) { x = -x; y = -y; }
  const a = Math.atan2(x, y), r = Math.min(.86 / Math.max(Math.abs(Math.sin(a)), 1e-3), .82 / Math.max(Math.abs(Math.cos(a)), 1e-3));
  let sx = (Math.sin(a) * Math.min(r, 1) * .5 + .5) * innerWidth / UIZ, sy = (-Math.cos(a) * Math.min(r, 1) * .5 + .5) * innerHeight / UIZ;
  if (COARSE) { const k = edgeClear(sx, sy); EDGE.k = G.t - EDGE.t < .1 ? damp(EDGE.k, k, 14, dt) : k; EDGE.t = G.t; sx = innerWidth / 2 + (sx - innerWidth / 2) * EDGE.k; sy = innerHeight / 2 + (sy - innerHeight / 2) * EDGE.k; } // only how far out it sits is eased, so it swings round her and never cuts across
  edge.style.left = (sx - 11) + 'px'; edge.style.top = (sy - 11) + 'px'; edge.style.transform = `rotate(${a}rad)`;
}

// ---- first time on the tug: a short checklist
const TUT_L = () => [['move', 'Move'], ['sprint', `Sprint (${KEY.sprint})`], ['strike', `Strike (${KEY.atk})`], ['shove', `Shove (${KEY.sh})`], ['dodge', `Dodge (${KEY.dg})`], ['use', `Use something (${KEY.use})`]];
function setHTML(el, h) { if (el.qbHTML !== h || !el.firstChild) { el.qbHTML = h; el.innerHTML = h; } } // the checklists are asked for every frame; the page is only touched when one changes
const tut = { on: TG && !SAVE.tutDone, done: {}, sx: null };
function tutTick() {
  if (!tut.on || G.phase !== 'play') return;
  const p = player; if (tut.sx === null) { tut.sx = p.x; tut.sz = p.z; }
  if (Math.hypot(p.x - tut.sx, p.z - tut.sz) > 3) tut.done.move = 1;
  if (p.sprinting) tut.done.sprint = 1; if (['jab', 'cross', 'knee', 'heavy', 'charging'].includes(p.state)) tut.done.strike = 1;
  if (p.state === 'shove' || p.state === 'throw') tut.done.shove = 1; if (p.state === 'dodge') tut.done.dodge = 1; if (p.state === 'use' || G.choosing || !$('panel').hidden) tut.done.use = 1;
  const el = $('tut'); el.hidden = false;
  setHTML(el, '<b>ON THE TUG</b>' + TUT_L().map(([k, l]) => `<div class="${tut.done[k] ? 'ok' : 'todo'}">${l}</div>`).join(''));
  if (TUT_L().every(([k]) => tut.done[k])) { tut.on = false; SAVE.tutDone = 1; saveGame(); after(() => { el.hidden = true; }, 1500);
    say(L('SEALER', 'Captain Sealer has watched you punch the air of his mess. He is satisfied you can do it on a planet.')); }
}

// ---- first-time tips: each shows once, at the moment it becomes useful, and the save remembers it
SAVE.tips = SAVE.tips || {};
const nearE = (r, f) => enemies.some(e => e.alive && Math.hypot(e.x - player.x, e.z - player.z) < r && f(e));
const TIPS = [
  ['pause', () => G.playT > 8 && !tut.on && !TG, () => `${KEY.pause} pauses: settings, graphics, the move list and every chapter.`],
  ['counter', () => nearE(3.4, e => e.state === 'windup' && e.st / e.T.windup > .35), () => `A red ring means a blow is coming. ${KEY.dg} late in the windup to counter.`],
  ['takedown', () => nearE(2.8, e => e.state === 'stagger' && e.hp < e.T.hp * .45), () => `Staggered and beaten: ${KEY.atk} now for a takedown.`],
  ['heavy', () => G.strikes >= 6, () => `Hold ${KEY.atk} to charge a heavy blow. It knocks the big ones back.`],
  ['throw', () => G.count >= 2 && !G.shoved, () => `${KEY.sh} grabs and throws. ${HB ? 'Walls, acid and crates' : MF ? 'Walls, rails and planters' : 'Walls, doors and crates'} do the rest.`],
  ['vault', () => player.sprinting && blockers.some(b => b.y1 >= .35 && b.y1 <= 1.35 && b.on !== false && Math.hypot(clamp(player.x, b.x0, b.x1) - player.x, clamp(player.z, b.z0, b.z1) - player.z) < 2.6), () => 'Keep sprinting at waist-high cover to vault straight over it.'],
  ['pant', () => player.state === 'pant', () => HB ? 'Winded. One point one g tires her fast: sprint in bursts.' : 'Winded. Sprint in bursts and she won\'t have to stop.'],
  ['acid', () => POOLS.length > 0 && POOLS.some(q => Math.hypot(q.x - player.x, q.z - player.z) < q.r + 3), () => 'Acid. Stay out of it, and knock them into it.'],
  ['haul', () => HB && HBS.carried && HBS.carried.length > 0, () => 'Salvage has weight. The heavier the haul, the slower she is. Bank it at the skiff\'s pad ring.'],
  ['haulfull', () => HB && HBS.load / haulCap() > .8, () => `Nearly at your carry limit. Bank it at the skiff, or ${KEY.use} with nothing in reach drops the last thing you took.`],
  ['filter', () => HB && HBS.filter < .55, () => 'Your suit filter drains outside, faster in storms. Indoors it barely moves. Spares top it up.'],
];
const tip = { t: 0, gap: 0 };
// ---- the first week on the tug: once the basics are done, a second short list for the loop itself
const WEEK = [['board', 'Take a contract from the board'], ['market', 'Check the market (on the board)'], ['book', 'Pay into the book (Sealer\'s books)'], ['crew2', 'Take two crew down at once'], ['log', 'Read a Landing log (bay, left wall)'], ['helm', 'Take the helm (cockpit)']];
function weekMark(k) { SAVE.week = SAVE.week || {}; if (SAVE.week[k]) return; SAVE.week[k] = 1; saveGame(); }
function weekTick() {
  if (!TG || tut.on || !SAVE.tutDone || SAVE.weekDone || G.phase !== 'play') return; const el = $('tut'); el.hidden = false; const W = SAVE.week || {};
  setHTML(el, '<b>THE FIRST WEEK</b>' + WEEK.map(([k, l]) => `<div class="${W[k] ? 'ok' : 'todo'}">${l}</div>`).join(''));
  if (WEEK.every(([k]) => W[k])) { SAVE.weekDone = 1; saveGame(); after(() => { el.hidden = true; }, 1500); say(L('SEALER', 'A week aboard and you know where everything is. Captain Sealer is almost proud. Don\'t tell anyone.')); }
}
TIPS.push(
  ['tBoard', () => TG && Math.hypot(player.x - 5, player.z + 17.8) < 3, () => 'The board holds three contracts: your tier, one easier, one harder. The ones you leave expire. The market\'s on there too.'],
  ['tBook', () => TG && Math.hypot(player.x, player.z + 7.6) < 2.5, () => 'Sealer\'s books: refits, his debt, and remission. Every 600 hours buys a year off the Drop.'],
  ['tHelm', () => TG && player.z > 12, () => `The helm: ${KEY.use} to fly the tug. Drop windows, space salvage, or dock at the Spine.`],
  ['tCrew', () => TG && Object.keys(SAVE.injured || {}).length > 0, () => 'Crew who go down on a drop sit out the next one. Pay to heal them from the board, or let them rest.'],
  ['tStorm', () => RN && WXF.state === 'coming', () => 'A storm front is coming: the timer is on your objective. When it hits, the skiff can only wait so long.'],
  ['tSecret', () => RN && RNS.secret && !RNS.secret.open && Math.hypot(player.x - RNS.secret.x, player.z - RNS.secret.z) < 6, () => 'Something glints under the grit. Landing-era caches hold logs Miriam will want.'],
  ['tTrav', () => RN && RNS.trench && Math.abs(player.x - 11.6) < 2.5, () => `The trench: the grapple (tug bench) gets you across to the cache. The tower line is a fast way to the bunker.`],
  ['tNight', () => RN && RNS.c && RNS.c.night && G.playT > 4, () => 'A night drop: your lamp, glowing acid, and 30% more pay.'],
);
function tipTick(dt) {
  weekTick();
  if (G.phase === 'play' && !G.paused) G.playT = (G.playT || 0) + dt;
  const st = player.state; if (st !== tip.last) { if (['jab', 'cross', 'knee'].includes(st)) G.strikes = (G.strikes || 0) + 1; if (st === 'charging' || st === 'heavy') G.strikes = -99; if (st === 'shove' || st === 'throw' || st === 'grapple') G.shoved = true; tip.last = st; }
  const el = $('tip');
  if (tip.t > 0) { tip.t -= dt; if (tip.t <= 0) el.hidden = true; return; }
  if (COARSE && hintEl.classList.contains('on')) return; // one line at a time up there
  tip.gap -= dt;
  if (SET.tips === false || tip.gap > 0 || G.phase !== 'play' || G.cut || G.choosing || G.panelOpen || tut.on || G.firstSteps || (HB && HBS.dropT !== undefined && !HBS.landed)) return;
  for (const [id, cond, text] of TIPS) {
    if (SAVE.tips[id]) continue; let ok = false; try { ok = cond(); } catch (e) { }
    if (!ok) continue;
    SAVE.tips[id] = 1; saveGame(); $('tiptxt').textContent = text(); el.hidden = false; tip.t = 7; tip.gap = 5; tone(880, .06, 'sine', .03); break;
  }
}
window.QB_TIPS = TIPS;

// ---- tug panels: gear, ledger, contracts
function openPanel(title, render) { G.panelOpen = true; G.input = false; $('ptitle').textContent = title; $('panel').hidden = false; G.panelRender = render; render($('pbody')); }
function closePanel() { $('panel').hidden = true; G.panelOpen = false; G.input = true; }
$('pclose').onclick = closePanel;
$('panel').addEventListener('click', e => { if (e.target === $('panel')) closePanel(); });
const wallet = () => `<div class="wallet">Your hours <b>${SAVE.hours} h</b></div>`;
function buyCard(f, owned, onBuy) {
  const d = document.createElement('div'); d.className = 'gc' + (owned ? ' owned' : '');
  d.innerHTML = `<h4>${f.name}</h4><p>${f.desc[0].toUpperCase() + f.desc.slice(1)}.</p><div class="row"><span class="cost">${owned ? 'Fitted' : f.cost + ' h'}</span>${owned ? '' : `<button type="button"${SAVE.hours < f.cost ? ' disabled' : ''}>Buy</button>`}</div>`;
  const b = d.querySelector('button'); if (b) b.onclick = () => { if (SAVE.hours < f.cost) return; SAVE.hours -= f.cost; onBuy(); saveGame(); $('cnt').textContent = SAVE.hours; tone(523, .12, 'sine', .06); tone(784, .2, 'sine', .05); G.panelRender($('pbody')); };
  return d;
}
function gearPanel() { openPanel('Gear bench', body => { body.innerHTML = wallet() + '<div class="cards"></div>'; const c = body.querySelector('.cards'); for (const g of GEAR) c.appendChild(buyCard(g, !!SAVE[g.id], () => { SAVE[g.id] = 1; })); }); }
function bookPay(tug) { SAVE.debt = Math.max(0, (SAVE.debt ?? 4000) - Math.round(tug * .5)); saveGame(); }
const REMIT_YEAR = 600, SENTENCE = 40; // a year off the Drop costs six hundred hours paid to the Concession; life is forty years
function bookHTML() { const debt = SAVE.debt ?? 4000, yrs = Math.floor((SAVE.remit || 0) / REMIT_YEAR), part = ((SAVE.remit || 0) % REMIT_YEAR) / REMIT_YEAR;
  return `<div class="gc"><h4>The book</h4><div class="stat"><span>Sealer's debt to the Concession</span>${debt} h${debt ? '' : ' · paid off'}<span>Your sentence</span>Life, on the Drop (${SENTENCE} years, they call it)<span>Bought off</span>${yrs} year${yrs === 1 ? '' : 's'} · ${Math.round(part * 100)}% of the next</div>
    <div class="row"><span>Freedom</span><span class="dots">${'●'.repeat(Math.min(10, Math.floor(yrs / 4)))}${'○'.repeat(Math.max(0, 10 - Math.floor(yrs / 4)))}</span></div></div>`; }
function ledgerPanel() { openPanel('Sealer\'s books · refit the tug', body => {
  body.innerHTML = wallet() + bookHTML() + standHTML() + '<div class="psec">Refits</div><div class="cards" id="refc"></div><div class="psec">Pay it down</div><div class="cards" id="payc"></div>';
  const c = body.querySelector('#refc'); for (const f of REFITS) c.appendChild(buyCard(f, !!SAVE.tug[f.id], () => { SAVE.tug[f.id] = 1; }));
  const pc = body.querySelector('#payc'), debt = SAVE.debt ?? 4000;
  if (debt > 0) pc.appendChild(buyCard({ name: 'Toward Sealer\'s debt', desc: 'pay 100 hours of the tug\'s debt to the Concession. Sealer notices', cost: 100 }, false, () => { SAVE.debt = Math.max(0, debt - 100); SAVE.debtPaid = (SAVE.debtPaid || 0) + 100; weekMark('book');
    if (SAVE.debtPaid % 500 === 0) { SAVE.loyal.sealer = Math.min(3, (SAVE.loyal.sealer || 0) + 1); say(L('SEALER', 'You paid my debt. Again. I don\'t know what to do with people who do that.')); } }));
  pc.appendChild(buyCard({ name: 'Remission', desc: `buy time off the sentence: ${REMIT_YEAR / 4} hours is a season. Four seasons, a year`, cost: REMIT_YEAR / 4 }, false, () => { SAVE.remit = (SAVE.remit || 0) + REMIT_YEAR / 4; weekMark('book');
    if (SAVE.remit % REMIT_YEAR === 0) say(`A year off the Drop. ${SENTENCE - SAVE.remit / REMIT_YEAR} to go. I mark it on the bulkhead by my bunk, like everyone on the Drop.`); }));
}); }
function contractPanel(kind) {
  let crew = [SAVE.companion, SAVE.companion2].filter(n => n && COMPANIONS[n] && !(n === 'MIRIAM' && SAVE.landing) && !(SAVE.injured || {})[n]), sel = 1;
  weekMark('market'); openPanel(kind === 'daily' ? 'Daily contract' : 'Contract board', body => {
    const list = kind === 'daily' ? [makeDaily()] : boardFill().map(boardContract), c = list[Math.min(sel, list.length - 1)], d = kind === 'daily' ? (SAVE.daily || {})[c.daily] : null;
    const payOf = c => Math.round((1 + .25 * (c.tier - 1)) * (c.site === 'ruin' ? 1.3 : 1) * ((SAVE.tug || {}).workshop ? 1.15 : 1) * 100);
    const risk = c => '▲'.repeat(Math.max(1, c.risk || c.tier)) + '△'.repeat(Math.max(0, 5 - Math.max(1, c.risk || c.tier)));
    body.innerHTML = wallet() + `<div class="cards" id="conc"></div>
      <div class="gc"><h4>The market · this week</h4><div class="stat">${Object.keys(MKT.m).map(k => `<span>${MKT.label[k]}</span>${Math.round(MKT.m[k] * 100)}%${k === MKT.hot ? ' · wanted on Meridian' : ''}${k === MKT.ow ? ' · Outworks buyer +25%' : ''}`).join('')}<span>Lindqvist's cut</span>${Math.round(MKT.cut * 100)}%</div>
      <div class="row"><span>Sell to</span><span><button type="button" id="sellC"${SAVE.sellTo === 'outworks' ? '' : ' disabled'}>Concession</button> <button type="button" id="sellO"${SAVE.sellTo === 'outworks' ? ' disabled' : ''}>Outworks buyer</button></span></div></div>
      <div class="psec">Who comes down</div><div class="cards" id="crewc"></div><div class="pfoot"><button class="pbtn" id="pdrop" type="button">Drop</button></div>`;
    const cc0 = body.querySelector('#conc');
    list.forEach((k, i) => { const parts = k.name.split(' · '), el = document.createElement('div'); el.className = 'gc' + (i === sel || list.length === 1 ? ' sel' : '');
      el.innerHTML = `<h4>${parts[0]}</h4><div class="stat"><span>Site</span>${parts[1]}<span>Against</span>${parts[2]}<span>Weather</span>${parts[3]}<span>Risk</span>${risk(k)}<span>Pay</span>${payOf(k)}% of base${k.exp ? `<span>Expires</span>after ${k.exp} more drop${k.exp > 1 ? 's' : ''}` : ''}${d ? `<span>Today's best</span>${Math.floor(d.time / 60)}m ${d.time % 60}s · ${d.haul} h` : ''}</div>`;
      el.style.cursor = 'pointer'; el.onclick = () => { sel = i; G.panelRender(body); }; cc0.appendChild(el); });
    body.querySelector('#sellC').onclick = () => { SAVE.sellTo = 'concession'; saveGame(); G.panelRender(body); };
    body.querySelector('#sellO').onclick = () => { SAVE.sellTo = 'outworks'; saveGame(); say(L('SEALER', 'The Outworks buyer. Lindqvist\'s people count what we bring up, you know. They notice what isn\'t there.')); G.panelRender(body); };
    const cc = body.querySelector('#crewc'), opts = [[null, 'Alone', 'Nobody to slow you down. Nobody to help.'], ['NOOR', 'Noor', 'Marks salvage, swaps your filter once.'], ['RUSLAN', 'Ruslan', 'Fights beside you.']];
    if (!SAVE.landing) opts.push(['MIRIAM', 'Miriam', 'Knows what\'s worth carrying: +20% salvage.']);
    const arcN = c.arc; if (arcN && !crew.includes(arcN)) crew = [arcN, ...crew.filter(x => x !== arcN)].slice(0, 2);
    const INJ = SAVE.injured || {}, heal = (SAVE.tug || {}).medbay ? 40 : 80;
    for (const [k, n, t] of opts) { const el = document.createElement('div'), hurt = k && INJ[k], on = k ? crew.includes(k) : !crew.length; el.className = 'gc' + (on ? ' sel' : '') + (hurt ? ' owned' : ''); const tr = k ? loyal(COMPANIONS[k].key) : 0;
      el.innerHTML = `<h4>${n}${k === arcN ? ' · their job' : ''}</h4><p>${hurt ? `Hurt on the last drop. Resting in a bunk${(SAVE.tug || {}).medbay ? ' in the med bay' : ''}.` : t}</p>${k ? `<div class="row"><span>Trust</span><span class="dots">${'●'.repeat(Math.max(0, tr))}${'○'.repeat(Math.max(0, 3 - tr))}</span></div>` : ''}${hurt ? `<div class="row"><span class="cost">Heal now · ${heal} h</span><button type="button"${SAVE.hours < heal ? ' disabled' : ''}>Pay</button></div>` : ''}`;
      if (hurt) { el.querySelector('button').onclick = e => { e.stopPropagation(); if (SAVE.hours < heal) return; SAVE.hours -= heal; delete SAVE.injured[k]; saveGame(); $('cnt').textContent = SAVE.hours; G.panelRender(body); }; }
      else { el.style.cursor = 'pointer'; el.onclick = () => { if (!k) crew = arcN ? [arcN] : []; else if (crew.includes(k)) { if (k !== arcN) crew = crew.filter(x => x !== k); } else crew = [...crew, k].slice(-2); if (arcN && !crew.includes(arcN)) crew = [arcN, crew[crew.length - 1]].filter(Boolean); G.panelRender(body); }; }
      cc.appendChild(el); }
    if (crew.length > 1) cc.insertAdjacentHTML('afterend', '<p style="opacity:.75;margin:6px 2px">Two crew: two pairs of hands, and each extra one takes a 6% share.</p>');
    body.querySelector('#pdrop').onclick = () => { SAVE.companion = crew[0] || null; SAVE.companion2 = crew[1] || null; if (kind !== 'daily') { const b = SAVE.board[Math.min(sel, SAVE.board.length - 1)]; SAVE.pick = { ...b }; } saveGame(); closePanel(); G.input = false;
      say(L('SEALER', kind === 'daily' ? 'Today\'s contract. Everyone on the concession gets the same one. Beat them.' : 'Contract work. Captain Sealer\'s favourite kind: other people\'s risk.')); SFX.rumble(1.5);
      after(() => { location.hash = kind === 'daily' ? 'daily' : 'run'; }, 1800); };
  });
}
function logsPanel() { if ((SAVE.logs || []).length) weekMark('log'); openPanel('Landing logs', body => { const got = (SAVE.logs || []).slice().sort((a, b) => a - b);
  body.innerHTML = `<div class="wallet">Recovered <b>${got.length} of ${LOGS.length}</b></div>` + (got.length ? got.map(i => `<div class="gc"><h4>${LOGS[i].who}</h4><p>${LOGS[i].text}</p><p style="opacity:.7">Miriam: ${LOGS[i].miriam}</p></div>`).join('') : '<p>Nothing yet. Landing-era caches turn up under the grit on contract sites. They glint when you\'re close.</p>'); }); }
if (TG) {
  for (const g of GEAR) { const u = USES.find(x => x.id === 'gear-' + g.id); if (u) u.use = gearPanel; }
  const lu = USES.find(x => x.id === 'ledger'); if (lu) lu.use = ledgerPanel;
  const cu = USES.find(x => x.id === 'drop-contract'); if (cu) cu.use = () => contractPanel('run');
  const du = USES.find(x => x.id === 'drop-daily'); if (du) du.use = () => contractPanel('daily');
  // the logs terminal and the book, on the bay's left wall
  { const scr = box(.08, .7, 1, M.screen, -5.42, 1.5, -18.6, level); const t = new THREE.Mesh(new THREE.PlaneGeometry(.95, .22), new THREE.MeshBasicMaterial({ map: signTex('LANDING LOGS', '#20262c', '#e7d9b0', 512, 96, 46) })); t.position.set(-5.36, 2.05, -18.6); t.rotation.y = Math.PI / 2; level.add(t);
    USES.push({ id: 'logs', x: -4.6, z: -18.6, r: 1.6, label: () => `${KEY.use}: read the Landing logs (${(SAVE.logs || []).length})`, use: logsPanel }); }
  boardFill();
}

// debug hooks for automated playtests
window.QB = { marker: () => markerTarget(), scene, MER, MEDS, poseFor, RECORD, recordPanel, TUGX, SCENES, queueLen: () => queue.length, stand, standAdd, DPS, ORB, TRAV, allyHurt, ARCS, CREW, WXF, LOGS, MKT, boardFill, TRAM, FACES, swingArc, hitFlash, humanoid, FFX, renderer, playerDown, endMission, PRINTS, PUFFS, FIX, ATMO, EVS, pickCrew, spawnEnemy, ENEMY_TYPES, RNS, makeContract, POOLS, LDS, BHS, choose, TFS, SAVE, STS, MWS, HBS, USES, AU, AC: () => AC, knockOut, damageEnemy, useTarget, doUse, ENC, G, player, enemies, allies, crates, doors, enc, setDoor, begin, camera, camSet: (y, p) => { camYaw = y; camPitch = p; }, press: a => pressed.add(a), stick };
Object.assign(window.QB, { specialMove, wallBehind, BHS, AU, choose, hurtPlayer, RNS: typeof RNS !== 'undefined' ? RNS : null, RIVALS }); Object.defineProperty(window.QB, 'camYaw', { get: () => camYaw }); Object.defineProperty(window.QB, 'camPitch', { get: () => camPitch }); Object.assign(window.QB, { MISSION, SET, inWalk, blockers, WALK, POST, RIM, MANNER, say, L, FIDGETS, VOICE, bark, BARKS }); // for scripted checks
$('snd').addEventListener('click', e => { e.stopPropagation(); audio(); setMuted(!MUTED); });
setMuted(MUTED);

// ---------------------------------------------------------------- interface size on big desktop screens
// The HUD, captions and menus are drawn in fixed pixels, sized for a window about 800 px tall. On a 1080p or 1440p monitor
// that left everything small in the corners, so with a mouse the whole interface scales up with the window (the 3D view
// doesn't: it already fills it). --vw/--vh stand in for the viewport units in the stylesheet, so they stay true under zoom.
var UIZ = 1;
function uiZoom() { const fine = matchMedia('(pointer:fine)').matches && !document.documentElement.classList.contains('coarse');
  UIZ = fine ? Math.round(Math.min(3, Math.max(1, Math.min(innerHeight / 800, innerWidth / 1420))) * 20) / 20 : 1;
  const R = document.documentElement.style; R.setProperty('--vw', innerWidth / 100 / UIZ + 'px'); R.setProperty('--vh', innerHeight / 100 / UIZ + 'px');
  for (const el of document.body.children) if (el.tagName !== 'CANVAS' && el.tagName !== 'SCRIPT' && el.tagName !== 'STYLE') el.style.zoom = UIZ === 1 ? '' : UIZ; }
addEventListener('resize', uiZoom); uiZoom(); new MutationObserver(uiZoom).observe(document.body, { childList: true });
window.QB_UIZ = () => UIZ;
// ---------------------------------------------------------------- controllers
// Any standard-mapped gamepad (Xbox, PlayStation, Switch Pro in the browser's standard layout). It plays the game and
// drives every menu, so someone with only a controller can do everything: the title and chapter map, pause and the
// settings in it, the tug's panels, choices, the Record, the death and end screens.
//   Play:  left stick move · right stick camera · X strike (hold: heavy) · Y shove · B dodge · A use (hold to keep using)
//          LB or L3 sprint · RB skip a caption · LT brake (orbit) · Start pause · View the Record
//   Menus: d-pad or left stick moves between buttons · A selects · B goes back · left/right changes a slider or option · right stick scrolls
const GP = { on: false, idx: -1, prev: [], focus: null, rep: 0, dir: '', ownStick: false, l3: false, name: '' };
const PAD_KEY = { atk: 'X', sh: 'Y', dg: 'B', use: 'A', move: 'The left stick moves', look: 'the right stick looks', sprint: 'LB', pause: 'Start', pick: 'The d-pad and A pick an answer', lookUp: 'Push the right stick down to look up' }, KB_KEY = { ...KEY };
function padLabels(on) {
  const pp = $('padPrompt'); if (pp) pp.hidden = on;
  PAD_ON = on; Object.assign(KEY, on ? PAD_KEY : KB_KEY); if (window.onboardRender && $('onboard')) window.onboardRender(); document.documentElement.classList.toggle('pad', on);
  const c = $('ctl'); if (c) { if (c.dataset.orig === undefined) c.dataset.orig = c.textContent;
    c.textContent = on ? 'Controller: left stick moves · right stick looks · X strike, hold for heavy · Y shove · B dodge · A use · LB sprint · RB skips a line · Start pause · View the Record' : c.dataset.orig; }
}
addEventListener('gamepadconnected', e => { GP.fresh = true; GP.on = true; GP.idx = e.gamepad.index; GP.name = (e.gamepad.id || 'Controller').replace(/\s*\(.*$/, '').slice(0, 40); padLabels(true); hint(`Controller connected · ${GP.name}`, 3); audio(); });
addEventListener('gamepaddisconnected', e => { if (e.gamepad.index !== GP.idx) return; GP.on = false; GP.idx = -1; padLabels(false); if (GP.ownStick) { stick.x = stick.y = 0; GP.ownStick = false; } setFocus(null); hint('Controller disconnected', 3); if (G.phase === 'play' && !G.paused) setPaused(true); });
// one layout for every browser. Chrome, Edge and Safari report an Xbox pad in the "standard" layout; Firefox on Linux (and
// some other setups) reports it raw: triggers and the right stick on other axes, the d-pad as an axis pair, Back and Start
// shifted. This turns the raw one into the standard one, so everything below reads the same buttons.
function readPad(gp) {
  if (gp.mapping === 'standard' || gp.axes.length < 6) return { b: i => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > .5)), axes: gp.axes, n: gp.buttons.length };
  const raw = i => !!(gp.buttons[i] && gp.buttons[i].pressed), A = gp.axes, dx = A[6] || 0, dy = A[7] || 0;
  const map = [raw(0), raw(1), raw(2), raw(3), raw(4), raw(5), (A[2] || -1) > 0, (A[5] || -1) > 0, raw(6), raw(7), raw(9), raw(10), dy < -.5, dy > .5, dx < -.5, dx > .5, raw(8)];
  return { b: i => !!map[i], axes: [A[0] || 0, A[1] || 0, A[3] || 0, A[4] || 0], n: 17 };
}
function padRumble(ms, strong = .6) { const gp = GP.on && navigator.getGamepads ? navigator.getGamepads()[GP.idx] : null; const a = gp && gp.vibrationActuator; if (a && a.playEffect) a.playEffect('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: strong * .6 }).catch(() => { }); }

// ---- which layer of the interface is in front, and what in it can be chosen
const vis = el => !!el && !el.hidden && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden' && !el.closest('[hidden]'); // (overlays are position:fixed, so no offsetParent)
function activeLayer() {
  if (vis($('onboard'))) return $('onboard');
  if (vis($('choice'))) return $('choice');
  for (const id of ['panel', 'pause', 'dead', 'end']) if (vis($(id))) return $(id);
  if (vis($('title'))) return $('title');
  return null;
}
function focusables(layer) {
  return [...layer.querySelectorAll('button, a[href], input, select, summary, .opt, [tabindex]:not([tabindex="-1"])')].filter(el => vis(el) && !el.disabled && !(el.closest('details:not([open])') && el.tagName !== 'SUMMARY'));
}
function setFocus(el) { if (GP.focus) GP.focus.classList.remove('gpfocus'); GP.focus = el; if (el) { el.classList.add('gpfocus'); try { el.focus({ preventScroll: true }); } catch (e) { } el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } }
function defaultFocus(list, layer) { return list.find(el => el.id === 'start' || el.id === 'pzResume') || list.find(el => el.classList.contains('go') && !el.classList.contains('ghost')) || list.find(el => el.classList.contains('opt')) || list[0]; }
// move to the nearest item in a direction, by where things are on screen
function moveFocus(dir, list) {
  const cur = GP.focus && list.includes(GP.focus) ? GP.focus : null; if (!cur) { setFocus(list[0]); return; }
  const r0 = cur.getBoundingClientRect(), cx = r0.left + r0.width / 2, cy = r0.top + r0.height / 2; let best = null, bs = 1e9;
  for (const el of list) { if (el === cur) continue; const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, dx = x - cx, dy = y - cy;
    const along = dir === 'right' ? dx : dir === 'left' ? -dx : dir === 'down' ? dy : -dy, across = dir === 'left' || dir === 'right' ? Math.abs(dy) : Math.abs(dx);
    if (along <= 4) continue; const s = along + across * 2.2; if (s < bs) { bs = s; best = el; } }
  if (best) { setFocus(best); SFX.ui(); }
}
function adjust(el, d) {
  if (el.tagName === 'INPUT' && el.type === 'range') { const st = parseFloat(el.step) || .1; el.value = Math.min(parseFloat(el.max), Math.max(parseFloat(el.min), parseFloat(el.value) + d * st)); el.dispatchEvent(new Event('input', { bubbles: true })); SFX.ui(); return true; }
  if (el.tagName === 'SELECT') { el.selectedIndex = (el.selectedIndex + d + el.options.length) % el.options.length; el.dispatchEvent(new Event('change', { bubbles: true })); SFX.ui(); return true; }
  return false;
}
function activate(el) {
  if (!el) return; if (el.tagName === 'INPUT' && el.type === 'checkbox') { el.click(); return; }
  if (el.tagName === 'SELECT') { adjust(el, 1); return; } if (el.tagName === 'INPUT' && el.type === 'range') return;
  el.click();
}
function back(layer) {
  if (layer === $('panel')) { closePanel(); return; }
  if (layer === $('pause')) { setPaused(false); return; }
  if (layer === $('title')) { if ($('title').classList.contains('chapters-open')) $('tchapBack').click(); else if ($('title').classList.contains('confirming')) $('tnewNo').click(); return; }
  // choices, the death and end screens: B does nothing there (there's no "back" from a choice that has to be made)
}

// ---- every frame
function padTick(now) {
  requestAnimationFrame(padTick);
  if (!GP.on || !navigator.getGamepads) return;
  const gp = navigator.getGamepads()[GP.idx]; if (!gp) return; const R = readPad(gp);
  const b = R.b, down = i => b(i) && !GP.prev[i];
  const dz = v => Math.abs(v) < .2 ? 0 : (v - Math.sign(v) * .2) / .8, ax = i => dz(R.axes[i] || 0);
  // the press that woke the controller up (browsers only report one after a button) isn't also a press of whatever's focused
  if (GP.fresh) { GP.fresh = false; GP.prev = Array.from({ length: 17 }, (_, i) => b(i)); return; }
  // the opening flight over Meridian: any button skips it, and that press is spent (it doesn't also press the title)
  if (window.QB_CINE && QB_CINE.on) { if (Array.from({ length: 17 }, (_, i) => down(i)).some(Boolean)) QB_CINE.skip(); GP.prev = Array.from({ length: 17 }, (_, i) => b(i)); return; }
  const dt = Math.min(.05, (now - (GP.t || now)) / 1000); GP.t = now;
  const layer = activeLayer();
  if (layer) {
    // menus: let go of the game, then navigate
    if (GP.ownStick) { stick.x = stick.y = 0; GP.ownStick = false; } G.atkHeld = G.useHeld = false;
    const list = focusables(layer); if (!GP.focus || !list.includes(GP.focus)) setFocus(defaultFocus(list, layer));
    const lx = ax(0), ly = ax(1), dir = b(12) || ly < -.6 ? 'up' : b(13) || ly > .6 ? 'down' : b(14) || lx < -.6 ? 'left' : b(15) || lx > .6 ? 'right' : '';
    if (dir) { const first = dir !== GP.dir; GP.rep -= dt; if (first || GP.rep <= 0) { GP.rep = first ? .38 : .12;
        if ((dir === 'left' || dir === 'right') && GP.focus && adjust(GP.focus, dir === 'right' ? 1 : -1)) { } else moveFocus(dir, list); } }
    GP.dir = dir;
    // the right stick scrolls long menus (the Record, the pause screen on a small display)
    const sy = ax(3); if (sy) { let sc = (GP.focus && GP.focus.closest('#pbody, .pcard, .ov')) || layer; while (sc && sc !== document.body && sc.scrollHeight <= sc.clientHeight + 2) sc = sc.parentElement; if (sc) sc.scrollTop += sy * dt * 900; }
    if (down(0)) activate(GP.focus);
    if (down(1)) back(layer);
    if (down(9) && (layer === $('pause') || layer === $('panel'))) back(layer);
    else if (down(9) && layer === $('title')) activate($('start'));
  } else {
    if (GP.focus) setFocus(null);
    if (G.phase === 'play' && !G.paused) {
      // the left stick is the touch stick (when no thumb is on the screen)
      const lx = ax(0), ly = ax(1);
      if (stick.id === null) { if (lx || ly) { stick.x = lx; stick.y = -ly; GP.ownStick = true; } else if (GP.ownStick) { stick.x = stick.y = 0; GP.ownStick = false; } }
      // the right stick is the camera
      const rx = ax(2), ry = ax(3); if (rx || ry) { camYaw -= rx * dt * 2.8 * SET.sens; camPitch = clamp(camPitch + (SET.invertY ? -ry : ry) * dt * 1.9 * SET.sens, MF || LM ? -.75 : SP ? -.6 : OR ? -.9 : .02, OR ? 1.1 : .9); lastLook = G.t; }
      if (down(2)) pressed.add('atk'); G.atkHeld = b(2);
      if (down(3)) pressed.add('shove');
      if (down(1)) pressed.add('dodge');
      if (down(0)) pressed.add('use'); G.useHeld = b(0);
      if (down(10)) GP.l3 = !GP.l3; G.sprintHeld = b(4) || GP.l3; if (!(lx || ly)) GP.l3 = false;
      keys.Space = b(6); // brake, for orbit flight and EVA
      if (down(5) && capCur) capT = Math.min(capT, .05); // skip the current caption
      if (down(8) && !G.cut && !G.choosing) recordPanel();
      if (down(9)) { if (!$('panel').hidden) closePanel(); else setPaused(true); }
    }
  }
  GP.prev = Array.from({ length: 17 }, (_, i) => b(i));
}
requestAnimationFrame(padTick);
// a controller that was already connected before the page loaded (Chrome only reports it after a button press)
for (const gp of (navigator.getGamepads ? navigator.getGamepads() : [])) if (gp) { GP.on = true; GP.idx = gp.index; padLabels(true); break; }
window.QB_GP = { GP, setFocus, moveFocus, focusables, activeLayer, defaultFocus, stick }; // for scripted checks

// ================================================================ LIFTED MODULES (generated by tools/stitch.cjs: edit there, not here)
// The context a lifted module gets: a live getter for each game name it uses (a setter too for a let/var).
const QB_CTX = {
  get $() { return $; },
  get clamp() { return clamp; },
  get lerp() { return lerp; },
  get damp() { return damp; },
  get rnd() { return rnd; },
  get angDiff() { return angDiff; },
  get COARSE() { return COARSE; },
  get QS() { return QS; },
  get QB_SAFE() { return QB_SAFE; },
  get TG() { return TG; },
  get SP() { return SP; },
  get MD() { return MD; },
  get SPINC() { return SPINC; },
  get DOCKED() { return DOCKED; },
  get SAVE() { return SAVE; },
  get loyal() { return loyal; },
  get saveGame() { return saveGame; },
  get canvas() { return canvas; },
  get renderer() { return renderer; },
  get scene() { return scene; },
  get camera() { return camera; },
  get hemi() { return hemi; },
  get keyLight() { return keyLight; },
  get exileDone() { return exileDone; },
  get exileNext() { return exileNext; },
  get texBudget() { return texBudget; },
  get POST() { return POST; },
  get postResize() { return postResize; },
  get TITLE_VIEW() { return TITLE_VIEW; }, set TITLE_VIEW(v) { TITLE_VIEW = v; },
  get tone() { return tone; },
  get SFX() { return SFX; },
  get groan() { return groan; },
  get canvasTex() { return canvasTex; },
  get TEX() { return TEX; },
  get mat() { return mat; },
  get M() { return M; },
  get box() { return box; },
  get ROOMS() { return ROOMS; },
  get blockers() { return blockers; },
  get level() { return level; },
  get lightCone() { return lightCone; },
  get doors() { return doors; },
  get crates() { return crates; },
  get crate() { return crate; },
  get engine() { return engine; }, set engine(v) { engine = v; },
  get core() { return core; }, set core(v) { core = v; },
  get rings() { return rings; }, set rings(v) { rings = v; },
  get helm() { return helm; }, set helm(v) { helm = v; },
  get sky() { return sky; },
  get harbor() { return harbor; },
  get harborBall() { return harborBall; },
  get night() { return night; },
  get meridian() { return meridian; },
  get drum() { return drum; },
  get dishes() { return dishes; },
  get ZERO() { return ZERO; },
  get strideRate() { return strideRate; },
  get ENV() { return ENV; },
  get HUMS() { return HUMS; },
  get poseFor() { return poseFor; },
  get FACES() { return FACES; },
  get humanoid() { return humanoid; },
  get crewSuit() { return crewSuit; },
  get G() { return G; },
  get player() { return player; },
  get enemies() { return enemies; },
  get acidPool() { return acidPool; },
  get MH() { return MH; },
  get USES() { return USES; },
  get after() { return after; },
  get NUM() { return NUM; },
  get cap1() { return cap1; },
  get countLine() { return countLine; },
  get capEl() { return capEl; },
  get say() { return say; },
  get flushStale() { return flushStale; },
  get L() { return L; },
  get hint() { return hint; },
  get objective() { return objective; },
  get bigCount() { return bigCount; },
  get choose() { return choose; },
  get KEY() { return KEY; },
  get bark() { return bark; },
  get keys() { return keys; },
  get pressed() { return pressed; },
  get look() { return look; },
  get camYaw() { return camYaw; }, set camYaw(v) { camYaw = v; },
  get camPitch() { return camPitch; }, set camPitch(v) { camPitch = v; },
  get facingVec() { return facingVec; },
  get spark() { return spark; },
  get PUFF_TEX() { return PUFF_TEX; },
  get puff() { return puff; },
  get debris() { return debris; },
  get shake() { return shake; },
  get ENEMY_TYPES() { return ENEMY_TYPES; },
  get spawnEnemy() { return spawnEnemy; },
  get damageEnemy() { return damageEnemy; },
  get hurtPlayer() { return hurtPlayer; },
  get E() { return E; },
  get enc() { return enc; },
  get endMission() { return endMission; },
  get spawnAlly() { return spawnAlly; },
  get MWS() { return MWS; },
  get mwPinned() { return mwPinned; },
  get mwLightLantern() { return mwLightLantern; },
  get mwSealDone() { return mwSealDone; },
  get HBS() { return HBS; },
  get glow() { return glow; },
  get item() { return item; },
  get hbFilter() { return hbFilter; },
  get hbPayout() { return hbPayout; },
  get STS() { return STS; },
  get stStrike() { return stStrike; },
  get stBell() { return stBell; },
  get stDescent() { return stDescent; },
  get GEAR() { return GEAR; },
  get paintHex() { return paintHex; },
  get TFS() { return TFS; },
  get tfPower() { return tfPower; },
  get tfLogs() { return tfLogs; },
  get BHS() { return BHS; },
  get bhMarguerite() { return bhMarguerite; },
  get bhRoll() { return bhRoll; },
  get bhSteward() { return bhSteward; },
  get bhAsk() { return bhAsk; },
  get LDS() { return LDS; },
  get ldCharter() { return ldCharter; },
  get MKT() { return MKT; },
  get mk() { return mk; },
  get lightning() { return lightning; },
  get stand() { return stand; },
  get standAdd() { return standAdd; },
  get standHTML() { return standHTML; },
  get chargeAI() { return chargeAI; },
  get NEXT() { return NEXT; },
  get _v() { return _v; },
  get moveCircle() { return moveCircle; },
  get WRNG() { return WRNG; },
  get wr() { return wr; },
  get lumpGeo() { return lumpGeo; },
  get LOOKERS() { return LOOKERS; },
  get walker() { return walker; },
  get signTex() { return signTex; },
  get LEDGE() { return LEDGE; },
  get block() { return block; },
  get smooth() { return smooth; },
  get MER() { return MER; },
  get XS() { return XS; },
  get floatPose() { return floatPose; },
  get spineTick() { return spineTick; },
  get hullTick() { return hullTick; },
  get vaultsTick() { return vaultsTick; },
  get travel() { return travel; },
  get travelPoint() { return travelPoint; },
  get LMS() { return LMS; },
  get MEDS() { return MEDS; },
  get splash() { return splash; },
  get walkersScatter() { return walkersScatter; },
  get medPhoto() { return medPhoto; },
  get medCase() { return medCase; },
  get TRAM() { return TRAM; },
  get ORB() { return ORB; },
  get DPS() { return DPS; },
  get RECORD() { return RECORD; },
  get TICKS() { return TICKS; },
  get last() { return last; }, set last(v) { last = v; },
  get frame() { return frame; },
  get buzz() { return buzz; },
  get tip() { return tip; },
  get openPanel() { return openPanel; },
  get wallet() { return wallet; },
  get buyCard() { return buyCard; },
  get vis() { return vis; },
  get back() { return back; },
};
// Where assets live: the prototype serves them from assets/, the Vite build from its root (publicDir).
const QB_ASSETS = "assets/";
// Systems that live in their own files (game/systems/): all of them load, after the game, each starting when it arrives.
const QB_SYSTEMS = {
  "draw-batch": () => import("qb-sys/draw-batch.js"),
  "phone-budget": () => import("qb-sys/phone-budget.js"),
  "shader-warm": () => import("qb-sys/shader-warm.js"),
  "spinward": () => import("qb-sys/spinward.js"),
  "steady-frames": () => import("qb-sys/steady-frames.js"),
  "title-view": () => import("qb-sys/title-view.js"),
  "tug-window": () => import("qb-sys/tug-window.js"),
};
for (const [k, f] of Object.entries(QB_SYSTEMS)) f().then(m => m.start(QB_CTX)).catch(e => console.error('system failed to load:', k, e));
// Levels that live in their own files (game/levels/). Only the one the URL names is loaded; the start waits for it.
const QB_LEVELS = {
  "berth": () => import("qb-level/berth.js"),
  "depot": () => import("qb-level/depot.js"),
  "escape": () => import("qb-level/escape.js"),
  "hull": () => import("qb-level/hull.js"),
  "landing": () => import("qb-level/landing.js"),
  "lowmarket": () => import("qb-level/lowmarket.js"),
  "medals": () => import("qb-level/medals.js"),
  "midwatch": () => import("qb-level/midwatch.js"),
  "orbit": () => import("qb-level/orbit.js"),
  "outpost": () => import("qb-level/outpost.js"),
  "spine": () => import("qb-level/spine.js"),
  "struck": () => import("qb-level/struck.js"),
  "terra": () => import("qb-level/terra.js"),
  "vaults": () => import("qb-level/vaults.js"),
};
if (QB_LEVELS[MISSION]) { G.levelLoading = true;
  QB_LEVELS[MISSION]().then(m => { m.build(QB_CTX); G.levelLoading = false; if (G.beginQueued) begin(); })
    .catch(e => { console.error('level failed to load:', MISSION, e); G.levelLoading = false; }); }
