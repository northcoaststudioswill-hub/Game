// What comes back to him in the middle of a thought: a still of the game's own scene (plates/), up on the word that calls it
// and gone again. A memory from before only flashes once he has gone back to it (the ledger's `before`); the ones the opening
// has already shown everybody are free. The words are canon; which picture, and on which word, is OURS.
// [words (letters and digits only), still, the memory it belongs to or null, seconds]
export const GLIMPSES = [
  // the Pairing and the Ford
  ['isaidhernameuntil', 'seren', null, 1.9], ['ihadnottoldhim', 'seren', null, 1.6], ['onlyeverlostonething', 'seren', null, 1.7],
  ['marausedtosay', 'mara', 'firstfire', 1.7], ['checkthatthesoot', 'palms', 'table', 1.8], ['ibroughtitupthelift', 'held', 'lastbell', 1.5], ['thehighauditorhadason', 'auditor2', null, 1.6],
  // the camp and the nights
  ['acircleandrays', 'sun', 'firstfire', 2.0], ['elevenhundredpeople', 'home', null, 2.2], ['serentaughtmeonavalveblock', 'serenpipe', 'serenline', 2.2],
  ['thewayyoustandwhenyouarelistening', 'serenpipe', 'serenline', 2.0], ['likeatieratlastbell', 'home', null, 1.7], ['itislighterthanavalvewheel', 'wheel', 'theline', 1.7],
  ['nexttothewasher', 'washer', 'firstfire', 1.7], ['ithangsovermytierssquare', 'lift', 'liftzero', 2.0], ['theyburnmorethantheirdead', 'furnace', null, 1.6],
  ['somethingmarawouldsay', 'mara', 'firstfire', 1.8], ['removaltheyhaveafurnaceword', 'furnace', null, 1.6], ['thepageandthewasher', 'washer', 'firstfire', 1.5],
  // the fights
  ['ihadthatonce', 'seren', null, 1.5], ['fortyhandsonecount', 'board', 'seatknife', 1.6], ['maraheldmedown', 'held', 'lastbell', 1.7], ['ahalberdofcourse', 'warden', 'lastbell', 1.5],
  ['heswingslikebrand', 'brand', 'nogloves', 1.8], ['thesamenoteasariserbelow', 'serenpipe', 'serenline', 2.0], ['iwasraisedontiersix', 'home', null, 1.6],
  ['serenlittleember', 'auditor', null, 1.7], ['betoomuchforthem', 'too', 'lastbell', 1.8], ['rounderthanshepaintedit', 'sun', 'firstfire', 2.0], ['onecandlehourseren', 'seren', null, 1.9],
  ['shehaditatthefurnace', 'auditor2', null, 1.7], ['wherethewirewentin', 'table', null, 1.6], ['thefaceilsemade', 'ilse', 'table', 1.6], ['bythewomanwhoburned', 'furnace', null, 1.8],
  ['everybreathitakeishers', 'too', 'lastbell', 1.6], ['ihavebeenhitbytallymen', 'warden', 'lastbell', 1.5], ['iknowtheline', 'wheel', 'theline', 1.8], ['myhandisflatonthepipe', 'serenpipe', 'serenline', 1.9], ['whereweputhands', 'board', 'seatknife', 1.7],
  ['ihaveheardtheword', 'auditor2', null, 1.7], ['heldmedownwhilethedoors', 'held', 'lastbell', 2.2], ['igrewupundertheirboots', 'warden', 'lastbell', 1.6], ['iknowwrenches', 'wheel', 'theline', 1.6], ['whatisunderitdoesnot', 'palms', 'table', 1.6], ['nottheoneiwasbornwith', 'kael', null, 1.6],
  // the ring
  ['lookedatmyhandsuntil', 'palms', 'table', 1.9], ['somebodyelsehasalwaysturned', 'wheel', 'theline', 1.7],
  ['everyvalvehandontiersix', 'wheel', 'theline', 1.7], ['ilsehadwarnedme', 'ilse', 'table', 1.8], ['serencouldhavetoldyou', 'serenpipe', 'serenline', 2.0], ['withthepalmsup', 'palms', 'table', 1.9], ['thesamefoundrymark', 'wheel', 'theline', 1.8],
  // one memory inside another
  ['somebodysaiditofher', 'furnace', null, 1.9], ['weeksbeforeievertouchedit', 'wheel', 'theline', 1.7], ['thosearebankseven', 'wheel', 'theline', 1.7], ['thesunserenpainted', 'sun', 'firstfire', 2.0],
  ['whatavalveburnwas', 'palms', 'table', 1.7], ['thenighttheywalkedher', 'held', 'lastbell', 1.7], ['thehighauditorhadpinned', 'auditor2', null, 1.5],
];
// the eleven, in Last Bell: the ones the game has a picture of (the rest stay words in the dark, and so does the last)
export const ELEVEN_SEEN = { 'THREE.': 'bunksun', 'FIVE.': 'smirk', 'SIX.': 'washer', 'SEVEN.': 'pillar', 'EIGHT.': 'tavi', 'NINE.': 'collar', 'TEN.': 'too' };
// a memory carried into a run: what he sees as he takes it up
export const CARRIED = { aim: 'mara', bank: 'held', tally: 'warden', washer: 'washer', ground: 'wheel', soot: 'palms', furnace: 'furnace', wrench: 'wheel', wire: 'table', seal: 'pillar', sliver: 'collar', spine: 'spine', breathe: 'too', climb: 'table', halberd: 'brand', bankhook: 'board', knew: 'serenpipe' };
const plain = (t) => String(t).toLowerCase().replace(/[^a-z0-9]/g, '');
// what a thought calls up: [still, how far through the words it comes (0..1), seconds, memory]
export function called(text) {
  const k = plain(text), out = []; if (k.length < 12) return out;
  for (const [w, p, from, s] of GLIMPSES) { const i = k.indexOf(w); if (i >= 0) out.push([p, i / k.length, s, from]); }
  return out.sort((a, b) => a[1] - b[1]);
}
