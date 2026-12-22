// Thirty fights with one idea each. No DOM. Every one is an ordinary start for the ring (ring.js) with a fixed seed, so everybody gets
// the same one, a best can be raced as a ghost, and a code from one person starts the same for another.
//   say: the idea, in a line.  marks: three things worth being proud of. The first is doing it at all. r: { won, hurt, hp, t, ...RingSim.S }
import { MASTERS } from './data.js';
import { mendStart } from './replay.js';
const B = (o = {}) => ({ blade: 'drowned', techs: ['cut'], tech: 'cut', mut: {}, lesson: {}, ...o }),
  mut = (...L) => Object.fromEntries(L.map((k) => [k, 1])),
  done = (t) => [t, (r) => r.won],
  clean = (t = 'Never be hurt') => [t, (r) => r.won && !r.hurt];
export const ROWS = [
  { id: 'hands', name: 'Hands' },
  { id: 'manners', name: 'Table manners' },
  { id: 'without', name: 'Going without' },
  { id: 'company', name: 'Company' },
  { id: 'odd', name: 'Not quite right' },
  { id: 'nobody', name: 'Nobody can do these' },
];
export const TRIALS = [
  // ---- hands: each thing you can do, by itself
  { id: 'five', row: 0, name: 'Five answers', say: 'Wait for the gold. Press as it lands.', foes: ['skit'], f: 0, tw: { nocut: 1, noart: 1, want: 'parry', n: 5, hpK: 9 },
    marks: [done('Parry five times'), ['Five in a row', (r) => r.won && r.streak >= 5], ['Press five times and no more', (r) => r.won && r.guard <= 5]] },
  { id: 'red', row: 0, name: 'Red means leave', say: 'You cannot turn red aside. Go through it.', foes: ['eel'], f: 0, tw: { nocut: 1, noart: 1, red: 1, want: 'slip', n: 4, hpK: 9 },
    marks: [done('Slip through four'), clean(), ['Six dashes or fewer', (r) => r.won && r.dash <= 6]] },
  { id: 'plates', row: 0, name: 'Small plates', say: 'Fill the gold bar and they fall over. Then eat.', foes: [['skit', 'skit'], ['skit', 'spear']], f: 0, tw: { hpK: 2.2, postK: 0.6 },
    marks: [done('Clear the table'), ['Eat three of them', (r) => r.won && r.eat >= 3], ['Eat all four, and never be hurt', (r) => r.won && r.eat >= 4 && !r.hurt]] },
  { id: 'slow', row: 0, name: 'The slow one', say: 'It is in no hurry. Neither are you.', foes: ['shell'], f: 0, tw: { gold: 1, nocut: 1, noart: 1, want: 'break', n: 2, hpK: 9, postK: 0.6 },
    marks: [done('Knock it over twice, by parrying'), clean(), ['Never press too early', (r) => r.won && r.guard <= r.parry]] },
  { id: 'sender', row: 0, name: 'Return to sender', say: 'A shot you parry goes home.', foes: ['jelly', 'jelly', 'jelly'], f: 0, tw: { nocut: 1, noart: 1, nodash: 1, hpK: 1.6 },
    marks: [done('Put them out with their own light'), ['Be hurt for less than 60', (r) => r.won && r.hurt < 60], ['Turn five in a row', (r) => r.won && r.streak >= 5]] },
  // ---- table manners: people, properly met
  { id: 'polite', row: 1, name: 'Mother Reed, politely', say: 'Your cuts do nothing until she has fallen over.', foes: ['reed'], f: 0.6, tw: { shut: 1, postK: 0.4 },
    marks: [done('Beat her that way'), ['Be hurt for less than 30', (r) => r.won && r.hurt < 30], ['Ten parries in a row', (r) => r.won && r.streak >= 10]] },
  { id: 'judge', row: 1, name: 'Without interrupting', say: 'Old Verdict hates to be cut short. You have twelve cuts.', foes: ['toad'], f: 0.4, tw: { cuts: 12, noart: 1, hpK: 0.3, postK: 0.3 }, p: B({ lesson: { toad: 1 } }),
    marks: [done('Beat him with twelve cuts'), ['Be hurt for less than 40', (r) => r.won && r.hurt < 40], clean()] },
  { id: 'nothurt', row: 1, name: 'Slippery', say: 'You have put your guard down somewhere.', foes: ['reed'], f: 0.6, tw: { noguard: 1 }, p: B({ mut: mut('slip', 'slick') }),
    marks: [done('Beat her without a guard'), ['Slip through ten', (r) => r.won && r.slip >= 10], clean()] },
  { id: 'shellgame', row: 1, name: 'The bell and the shell', say: 'Three rings, then the heavy one. Count.', foes: ['abbot'], f: 1, tw: {}, p: B({ mut: mut('reverb', 'eye') }),
    marks: [done('Beat the Abbot'), ['Knock him over three times', (r) => r.won && r.broke >= 3], clean()] },
  { id: 'crowd', row: 1, name: 'Too many skewers', say: 'Four of them, and only two may swing at once.', foes: [['spear', 'skit', 'eel', 'skit'], ['shell', 'spear', 'huff', 'urchin']], f: 3.4, tw: { turns: 2, hpK: 1.7 },
    marks: [done('Clear the room'), ['Two on the floor at once', (r) => r.won && r.both >= 2], clean()] },
  // ---- going without
  { id: 'bare', row: 2, name: 'Left it at home', say: 'No sword. Answer a blow and it opens them.', foes: ['reed'], f: 0, tw: { bare: 1 },
    marks: [done('Beat her with nothing in your hands'), ['Six answers in a row', (r) => r.won && r.streak >= 6], clean()] },
  { id: 'arts', row: 2, name: 'Talking with your hands', say: 'Cuts do nothing. Parries fill your arts.', foes: ['abbot'], f: 0.5, tw: { nocut: 1, hpK: 0.8 }, p: B({ techs: ['cut', 'reed', 'lamp'], tech: 'lamp', mut: mut('sac', 'eye'), meter: 3 }),
    marks: [done('Beat him with arts alone'), ['Ten parries in a row', (r) => r.won && r.streak >= 10], clean()] },
  { id: 'rooted', row: 2, name: 'Stay there', say: 'Your feet are planted. All of them.', foes: [['skit', 'skit'], ['skit', 'spear', 'clam']], f: 0.6, tw: { nomove: 1, shut: 1, nodash: 1, noart: 1, gold: 1 }, p: B({ mut: mut('root', 'crust', 'long') }),
    marks: [done('Clear the room from one spot'), ['Be hurt for less than 15', (r) => r.won && r.hurt < 15], ['Seven parries in a row', (r) => r.won && r.streak >= 7]] },
  { id: 'timer', row: 2, name: 'Egg timer', say: 'You are leaking. Eating helps.', foes: [['skit', 'skit'], ['skit', 'skit', 'clam'], ['skit', 'shell'], ['skit', 'skit', 'spear']], f: 0.9, tw: { drain: 8.6 }, p: B({ mut: mut('beak') }),
    marks: [done('Get to the end of it'), ['Eat seven', (r) => r.won && r.eat >= 7], ['End above half', (r) => r.won && r.hp >= r.max / 2]] },
  { id: 'touch', row: 2, name: 'First touch', say: 'One touch each. Yours has to be first.', foes: ['reed'], f: 0, tw: { hp: 1, noart: 1, want: 'break', n: 1, postK: 0.3 }, 
    marks: [done('Knock her down before she touches you'), ['With a parry', (r) => r.won && r.parry >= 1], ['Three cuts or fewer', (r) => r.won && r.cut <= 3]] },
  // ---- company
  { id: 'agreed', row: 3, name: 'Two opinions', say: 'There are two of them. Only one is ever about to hit you.', foes: ['thread'], f: 1.6, tw: { shut: 1, postK: 0.55 }, p: B({ mut: mut('eye', 'streak'), whet: 2 }),
    marks: [done('Beat them by parrying'), ['Fifteen parries in a row', (r) => r.won && r.streak >= 15], ['Be hurt for less than 20', (r) => r.won && r.hurt < 20]] },
  { id: 'kitchen', row: 3, name: 'Too many cooks', say: 'She has asked herself round to help.', foes: ['cook', 'cook'], f: 1.1, tw: { turns: 1, hpK: 0.75 }, p: B({ mut: mut('reverb', 'barbs'), techs: ['cut', 'abbot'], tech: 'abbot' }),
    marks: [done('Beat both of her'), ['Both on the floor at once', (r) => r.won && r.both >= 2], clean()] },
  { id: 'lights', row: 3, name: 'Lights out', say: 'You can only see the glint. It is enough.', foes: ['thread'], f: 0.8, tw: { dark: 1 }, p: B({ mut: mut('eye') }),
    marks: [done('Beat them in the dark'), ['Ten parries in a row', (r) => r.won && r.streak >= 10], clean()] },
  { id: 'talkers', row: 3, name: 'Three who will not stop talking', say: 'They have a great deal to say. Watch the swords.', foes: ['reed', 'cook', 'toad'], f: 0.9, tw: { talk: 1, turns: 1, hpK: 0.8 }, p: B({ mut: mut('reverb', 'eye'), techs: ['cut', 'puppet'], tech: 'puppet' }),
    marks: [done('Get a word in'), ['Be hurt for less than 40', (r) => r.won && r.hurt < 40], clean()] },
  { id: 'weather', row: 3, name: 'Weather', say: 'You are not here to win. You are here for forty seconds.', foes: ['lamp'], f: 0.5, tw: { nocut: 1, noart: 1, haz: 'shells', last: 40, hpK: 9 }, p: B({ mut: mut('slick') }),
    marks: [done('Still be there'), ['Be hurt for less than 70', (r) => r.won && r.hurt < 70], ['Turn twenty things aside', (r) => r.won && r.parry >= 20]] },
  // ---- not quite right
  { id: 'matinee', row: 4, name: 'Matinée', say: 'Everyone pretends first. The ground never does.', foes: [['skit', 'spear'], ['skit', 'shell'], ['moth']], f: 0.8, tw: { feint: 0.85 }, p: B({ mut: mut('eye') }),
    marks: [done('See it through'), ['Fall for three or fewer', (r) => r.won && r.guard - r.parry <= 3], clean()] },
  { id: 'nogold', row: 4, name: 'Nothing gold', say: 'All of it is red. Move.', foes: ['abbot'], f: 1, tw: { red: 1 }, p: B({ blade: 'needle', mut: mut('twodash', 'gaff') }),
    marks: [done('Beat him without a parry in the room'), ['Slip through ten', (r) => r.won && r.slip >= 10], clean()] },
  { id: 'pass', row: 4, name: 'Pass the sword', say: 'Every time he falls over, somebody hands you a different one.', foes: ['puppet'], f: 1.4, tw: { swords: 1, postK: 0.6 }, p: B({ mut: mut('eye', 'brittle') }),
    marks: [done('Beat him with whatever you are holding'), ['Hold six different swords', (r) => r.won && r.broke >= 5], clean()] },
  { id: 'flood', row: 4, name: 'The water is up', say: 'You slide. Heavy blows make waves. Turn the waves aside too.', foes: ['abbot'], f: 1.4, tw: { flood: 1, crown: 'tidal', hpK: 1.6 }, p: B({ mut: mut('eye', 'reverb'), whet: 1 }),
    marks: [done('Stay upright'), ['Twelve parries', (r) => r.won && r.parry >= 12], ['Be hurt for less than 40', (r) => r.won && r.hurt < 40]] },
  { id: 'one', row: 4, name: 'One health', say: 'You know her. Now know her exactly.', foes: ['reed'], f: 0.4, tw: { hp: 1, hpK: 0.8 },
    marks: [done('Never be touched'), ['And never dash', (r) => r.won && !r.dash], ['And knock her over three times', (r) => r.won && r.broke >= 3]] },
  // ---- nobody can do these
  { id: 'both', row: 5, name: 'No understudy', say: 'The light and the moth, at the same time, which they have always wanted.', foes: ['lamp', 'moth'], f: 1.8, tw: { turns: 2, hpK: 0.7 }, p: B({ mut: mut('eye', 'splinter', 'reverb'), whet: 2, lesson: { abbot: 1 } }),
    marks: [done('Beat them both'), ['Be hurt for less than 130', (r) => r.won && r.hurt < 130], ['Be hurt for less than 80', (r) => r.won && r.hurt < 80]] },
  { id: 'quick', row: 5, name: 'A shorter breath', say: 'The glint is more than a third shorter. You have had practice.', foes: ['puppet'], f: 1.5, tw: { glint: 0.62 }, p: B({ mut: mut('eye', 'streak'), whet: 1 }),
    marks: [done('Keep up with him'), ['Ten parries in a row', (r) => r.won && r.streak >= 10], clean()] },
  { id: 'everybody', row: 5, name: 'Everybody', say: 'All eight, one after another, and no sitting down.', foes: [['reed'], ['toad'], ['abbot'], ['cook'], ['thread'], ['puppet'], ['lamp'], ['moth']], f: 1.4, tw: { hpK: 0.42 }, p: B({ mut: mut('eye', 'reverb', 'streak', 'beak'), whet: 1, lesson: { abbot: 1, moth: 1 }, techs: ['cut', 'abbot'], tech: 'abbot' }),
    marks: [done('Shake every hand'), ['Be hurt for less than 120', (r) => r.won && r.hurt < 120], ['Fifteen parries in a row', (r) => r.won && r.streak >= 15]] },
  { id: 'elder', row: 5, name: 'The way you came', say: 'No growths, no lessons. One cut, as you were on the first day.', foes: ['first'], f: 1.2, diff: 'abyss', tw: { noart: 1 },
    marks: [done('Beat the first with the first cut'), ['Fifteen parries in a row', (r) => r.won && r.streak >= 15], ['Be hurt for less than 80', (r) => r.won && r.hurt < 80]] },
  { id: 'nobody', row: 5, name: 'One health, at the top', say: 'It has done this before. It is quite sure you cannot.', foes: ['first'], f: 0.4, tw: { hp: 1, hpK: 0.5, crowd: 1 }, p: B({ mut: mut('eye') }),
    marks: [done('Be the second person to do it'), ['With eight parries', (r) => r.won && r.parry >= 8], ['With one wasted at most', (r) => r.won && r.guard <= r.parry + 1]] },
]; // prettier-ignore
export const TRIAL = Object.fromEntries(TRIALS.map((t) => [t.id, t]));
const seedOf = (id) => [...id].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) | 0;
export function startOf(id) {
  const T = TRIAL[id];
  return mendStart({
    k: 'r',
    id,
    foes: T.foes,
    f: T.f,
    seed: seedOf(id) ^ (T.salt || 0),
    diff: T.diff || 'swim',
    p: T.p || B(),
    tw: T.tw,
  });
}
// what a fight came to: everything RingSim counted, and how you stood at the end
export const result = (sim) => ({ ...sim.S, won: sim.won ? 1 : 0, hurt: Math.round(sim.stats.hurt), hp: sim.p.hp, max: sim.p.max, t: sim.gt }); // prettier-ignore
export const marksOf = (id, r) => TRIAL[id].marks.map((m) => (m[1](r) ? 1 : 0));

// ---- which are open. got: { id: [1, 0, 1] }  met: who you have beaten or been beaten by
export const ENOUGH = 3; // of a row, before the next
export const faces = (T) => [...new Set(T.foes.flat())].filter((k) => Object.hasOwn(MASTERS, k));
export function shelf(got, met) {
  const G = got || {},
    first = (t) => !!(G[t.id] || [])[0];
  let open = true;
  return ROWS.map((r, i) => {
    const L = TRIALS.filter((t) => t.row === i),
      was = open;
    open = open && L.filter(first).length >= ENOUGH;
    return {
      ...r,
      open: was,
      L: L.map((t) => {
        const who = faces(t).filter((k) => !met.includes(k));
        return { t, marks: G[t.id] || [0, 0, 0], open: was && !who.length, who };
      }),
      left: Math.max(0, ENOUGH - L.filter(first).length),
    };
  });
}
export const total = (got) => Object.values(got || {}).reduce((a, m) => a + (Array.isArray(m) ? m.filter(Boolean).length : 0), 0);
export const mendGot = (o) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, v]) => TRIAL[k] && Array.isArray(v)).map(([k, v]) => [k, [0, 1, 2].map((i) => (v[i] ? 1 : 0))])); // prettier-ignore
