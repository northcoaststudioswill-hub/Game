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
    ...(SAVE.lamp ? [] : [L('NOOR', 'And come and see me before you go down again. Bring your left arm.')]), L('SEALER', 'Station Six is on the board. Derya Karaca\'s crew has it marked too. Captain Sealer suggests winning.')],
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
function exileObjective() { const n = exileNext(); return n ? (n.tug ? `The Exile · ${n.name} · in the bay` : `The Exile · next drop: ${n.name} · contracts at the terminal`) : SAVE.reportedKilled && !SAVE.reckoning ? 'The Return · Yusuf\'s boat is at the drop bay' : 'The Second Opinion · in orbit over Harbor'; }
