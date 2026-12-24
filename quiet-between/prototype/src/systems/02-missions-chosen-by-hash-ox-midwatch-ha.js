// ---------------------------------------------------------------- missions (chosen by #hash: #ox, #midwatch, #harbor)
const MISSIONS = {
  coldopen: { kicker: 'Harbor · fifty days from now', sub: 'Cold open', blurb: 'A storm wall coming in over the coast, a rival captain with her salvage on his back, and one skiff that will not wait. This is where she ends up.', go: 'Begin', label: 'Cold open · Fifty days from now' },
  ff2: { kicker: 'Harbor · day sixty-three', sub: 'Flash forward', blurb: 'Thirteen days into the Drop. The air wants her suit, the acid wants anyone, and the other crews want whatever is on her back.', go: 'Drop', label: 'Flash forward · Day 63' },
  ox: { kicker: 'Waking Year 318 · Day 0', sub: 'Chapter One · A Loud Knock', blurb: 'A hijacked ore hauler is burning for Meridian. The Cordon\'s most famous Commander is going aboard.', go: 'Board the Ox', label: 'Chapter One · A Loud Knock' },
  berth: { kicker: 'Waking Year 318 · Day 1', sub: 'Chapter Two · The Roll', blurb: 'Quill is read onto the Roll in the morning. In the evening the Council throws a reception, and its favourite soldier is the centrepiece.', go: 'Go to the reception', label: 'Chapter Two · The Roll' },
  medals: { kicker: 'Waking Year 318 · Day 19', sub: 'Interlude · Medals', blurb: 'Twenty-two days to Midwatch. The Council wants a photograph of its favourite soldier beside her own statue. Somebody else wants a sealed Structure case, and they came down Spoke Seven to get it.', go: 'Go to the Gardens', label: 'Interlude · Medals' },
  midwatch: { kicker: 'Waking Year 318 · Day 41', sub: 'Chapter Three · Midwatch', blurb: 'One silent hour a year, for someone who will never know you kept it. The Council has sent her to light Lowmarket\'s first lantern.', go: 'Light the lantern', label: 'Chapter Three · Midwatch' },
  struck: { kicker: 'Waking Year 318 · Day 46', sub: 'Chapter Four · Struck', blurb: 'Four days in front of the Assembly, and the Roll has one name fewer. Then a four-minute lift ride to the Spine, in chains, with three men who lost people at Lowmarket.', go: 'Go in', label: 'Chapter Four · Struck' },
  orbit: { kicker: 'The Drop · In orbit', sub: 'The helm', blurb: 'Fly the Second Opinion: line up a drop window through the Litter, cut a dead satellite free on an EVA, or dock at Meridian\'s Spine to sell in person.', go: 'Take the helm', label: 'The Drop · Fly the tug' },
  depot: { kicker: 'The Drop · Beyond the hull', sub: 'The League depot', blurb: 'An Outworks depot bolted to a rock past the Litter: Karaca\'s people, League prices, and long memories.', go: 'Dock', label: 'The Drop · The Outworks depot' },
  tug: { kicker: 'The Drop · In orbit', sub: 'The Second Opinion', blurb: 'A convict salvage tug over the poisoned planet. Talk to the crew, spend your hours on gear, and pick the next drop.', go: 'Come aboard', label: 'The Second Opinion · Home' },
  terra: { kicker: 'The Drop · Harbor', sub: 'Salvage · Terraforming Station Six', blurb: 'Abandoned a hundred years ago, still standing, still guarded by its own machines. Derya Karaca\'s crew is dropping on it too.', go: 'Drop', label: 'The Exile · Station Six' },
  outpost: { kicker: 'The Drop · Harbor', sub: 'Salvage · Survey Station Fourteen', blurb: 'A Structure survey outpost on the coast shelf. It is not on any chart. Officially, nobody has built anything on Harbor in a hundred years.', go: 'Drop', label: 'The Exile · Not on the Chart' },
  escape: { kicker: 'The Drop · Harbor', sub: 'The Exile · Reported Killed', blurb: 'A storm wall is crossing the coast. The concession will believe anything it reads about a storm.', go: 'Drop', label: 'The Exile · Reported Killed' },
  paper: { kicker: 'Waking Year 318 · Ninety days dead', sub: 'The Return · Good Paper', blurb: 'The Berth Hall again. This time she\'s rich, she\'s from the Outworks, and she\'s dead. The Lindqvists owe a great deal of money, and tonight some of it is for sale.', go: 'Go in as somebody else', label: 'The Return · Good Paper' },
  files: { kicker: 'Waking Year 318 · Ninety-four days dead', sub: 'The Return · His Own Files', blurb: 'She owns a third of Structure, so she can read its books. Somebody took a piece of a dish off a shelf in there and called it evidence. He\'s a tidy man. He\'ll have signed for it.', go: 'Ask to see the books', label: 'The Return · His Own Files' },
  hour: { kicker: 'Waking Year 318 · Ninety-nine days dead', sub: 'The Return · On the Hour', blurb: 'Every night at five to twelve, the Commander of the Cordon walks into Lowmarket on his own and stands in front of a shut door. He was her best friend. She shut it.', go: 'Wait for him', label: 'The Return · On the Hour' },
  assembly: { kicker: 'Waking Year 318 · A hundred and four days dead', sub: 'The Return · Six Lamps', blurb: 'It takes six lamps to open an inquiry again. Speaker Gauge has got one, and three pieces of paper somebody put through her door.', go: 'Find a seat', label: 'The Return · Six Lamps' },
  price: { kicker: 'Waking Year 318 · A hundred and six days dead', sub: 'The Return · Karaca\'s Price', blurb: 'The far end of a Listening boom, outside, where nobody goes but riggers. Yusuf Karaca got her off Harbor. Tonight he says what it costs.', go: 'Clip on', label: 'The Return · Karaca\'s Price' },
  keel: { kicker: 'Waking Year 318 · A hundred and twelve days dead', sub: 'The Reckoning · The Rigger\'s Walk', blurb: 'Under the drum, on the outside, where her father worked. The surveys are due tomorrow and Structure\'s closed the walk.', go: 'Clip on', label: 'The Reckoning · The Rigger\'s Walk' },
  keeper: { kicker: 'Waking Year 318 · A hundred and thirteen days dead', sub: 'The Reckoning · The Keeper', blurb: 'The Vaults, three hours before the Council sits. Somebody\'s taking the Roll down off the wall, one plate at a time.', go: 'Go and see her', label: 'The Reckoning · The Keeper' },
  reckoning: { kicker: 'Waking Year 318 · A hundred and thirteen days dead', sub: 'The Reckoning', blurb: 'The Berth Hall, eight in the evening. The Council\'s sitting, the Keeper\'s about to read, and the Charter\'s at page one.', go: 'Carry her book in', label: 'The Reckoning · The Sitting' },
  eight: { kicker: 'Waking Year 318 · The same night', sub: 'Bulkhead Eight', blurb: 'Lowmarket, a quarter past nine. Everybody down there has to come out through the one door you shut.', go: 'Open the Eight', label: 'The Reckoning · Bulkhead Eight' },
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
const HL = MISSION === 'harbor', TF = MISSION === 'terra', OP = MISSION === 'outpost', ES = MISSION === 'escape', CO = MISSION === 'coldopen', FF = CO || MISSION === 'ff2', TG = MISSION === 'tug', LD = MISSION === 'landing', PA = MISSION === 'paper', RK = MISSION === 'reckoning', BH = MISSION === 'berth' || PA || RK, DY = MISSION === 'daily', RN = MISSION === 'run' || DY || MISSION === 'outworks', OW = MISSION === 'outworks';
const LM = MISSION === 'lowmarket', PR = MISSION === 'price', SP = MISSION === 'spine' || PR, KL = MISSION === 'keel', HU = MISSION === 'hull' || KL, FI = MISSION === 'files', KP = MISSION === 'keeper', VA = MISSION === 'vaults' || FI || KP, MED = MISSION === 'medals', OR = MISSION === 'orbit', DP = MISSION === 'depot', MF = MISSION === 'meridian' || MED, OX = MISSION === 'ox', EI = MISSION === 'eight', HR = MISSION === 'hour' || EI, MW = MISSION === 'midwatch' || HR, HB = HL || TF || LD || RN || OP || ES || FF, AS = MISSION === 'assembly', ST = MISSION === 'struck' || AS, MD = MISSIONS[MISSION];
// chapters that build their own rooms from the floor up: the old house dressing (stencils, crates, consoles, puddles of grime) stays out of them
const OWNROOMS = BH || ST || HL || TF || OP || LD || ES || TG || SP || HU || VA || DP || RN;
// The spin, felt. On the Floor (and Lowmarket, Medals, Midwatch) anything moving feels the drum turning: a = -2w x v, with
// the axis along z and spinward toward +x. Move spinward and you get heavier; move antispinward and the drum lets go of
// you a little. Real Meridian (once every 116 s) is subtle at fighting speeds, so thrown bodies get it three times over.
const SPINC = (MF || LM || MW) ? 2 * (Math.PI * 2 / 116) * 3 : 0;
const DOCKED = PR || MISSION === 'spine' && (() => { try { return sessionStorage.getItem('qb-arrive') === 'dock'; } catch (e) { return false; } })(); // a convict tug at the Spine docks
// one chapter runs into the next. Changing chapter reloads the page, so a mark is left behind: a page that finds it shows the chapter's
// name on black while it loads and goes straight in (36-flow). The menu is for arriving, and for coming back another day
const CARRIED = (() => { try { const c = sessionStorage.getItem('qb-carry'); sessionStorage.removeItem('qb-carry'); return !!c; } catch (e) { return false; } })();
function carry() { if (G.phase === 'title' || G.toMenu || G.travelling /* Meridian's doors bring her in their own way */) return; try { sessionStorage.setItem('qb-carry', '1'); } catch (e) { } }
function reloadChapter() { carry(); location.reload(); }
addEventListener('hashchange', reloadChapter);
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

