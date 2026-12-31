// The seven others. Owner: fitzgerald. Bots, and the game says so; nobody here is a real person.
// Data plus a memory: who hurt whom, how badly, and what they mean to do about it. Voss drives the bodies.
//
// temper numbers are 0..1: brave (fights on when hurt), greedy (raids for loot), neighbourly (leaves you be, trades blows only
// when hit), patient (waits for you to leave home), loud (how often they speak).
// way, fight, skill, bold: Voss's dials, see cast.js. wants: what they pick up first and what they take from a crate. base: how much they build.
import { G, W, now, clamp, dist, emit, on } from './state.js';

export const PEOPLE = [
  { plot: 3, name: 'Dagny', was: 'ran the lifeguard tower', look: 1, tool: 'spear', wants: ['bandage', 'ration', 'fibre'], base: 'tidy', way: 'trade', fight: 0.05, skill: 0.6, bold: 0.4, brave: 0.7, greedy: 0.15, neighbourly: 0.9, patient: 0.6, loud: 0.5,
    say: { see: ["Mind the ramp. People lose feet.", "Evening. Bay three is mine. Yours is not."], warn: ["That is far enough.", "I have pulled people out of worse. Walk away."], hit: ["Right.", "You had your warning."], hurt: ["I have had worse from jellyfish."], flee: ["Not today."], kill: ["Told you. Mind the ramp."], down: ["Mind my door..."], raid: ["You took from me first."], tag: ["That is my key you are wearing."], run: ["Walk, do not... no. Run!", "Everybody on!"], late: ["Swim, then!"], missed: ["I am still here! Hey!"], horn: ["That is the last call."], blame: ["We were nine short of a full boat!"], aboard: ["You made it. Just.", "Fourteen is aboard."], back: ["I walked the whole beach. Who has my kettle?"], rope: ["Take the rope! Hold on!"], thanks: ["I owe you a rope."], wheel: ["I will wait for you all. As long as I can."], rob: ["I am only borrowing it."], shove: ["No running on deck!"] } },
  { plot: 7, name: 'Marlo', was: 'sold timeshares', look: 2, tool: 'pipegun', wants: ['scrap', 'alloy', 'slug'], base: 'big door, thin walls', way: 'wave', fight: 0.7, skill: 0.45, bold: 0.3, brave: 0.3, greedy: 0.85, neighbourly: 0.4, patient: 0.8, loud: 1,
    say: { see: ["Friend! What have you got?", "Lovely cabin. Is it locked?"], warn: ["Let us not make this a thing.", "I know which bay you sleep in."], hit: ["Nothing personal!", "It is a buyer's market!"], hurt: ["Ow! I felt that!", "We can talk about this!"], flee: ["I have a meeting!"], kill: ["Sold."], down: ["There is... a cancellation fee..."], raid: ["Just viewing the property."], tag: ["Where did you get my key?"], run: ["Hold the ramp! I am a member!", "One more box! One more!"], late: ["I will look after your things!"], missed: ["I will sue the boat!"], horn: ["All aboard who matter!"], blame: ["Who touches a horn like that?"], aboard: ["Fourteen! I nearly sold your bay.", "You are quick. Pity."], back: ["Who moved into my cabin?"], rope: ["Rope is ten scrap. Fine, free."], thanks: ["Put it on my account."], wheel: ["Now, who has something for me?"], rob: ["Vacant possession!"], shove: ["Mind the gap!"] } },
  { plot: 9, name: 'Osk', was: 'fixed the funfair wheel', look: 3, tool: 'maul', wants: ['metal', 'alloy', 'scrap'], base: 'armour first', way: 'hoard', fight: 0.2, skill: 0.5, bold: 0.9, brave: 0.9, greedy: 0.3, neighbourly: 0.6, patient: 0.2, loud: 0.2,
    say: { see: ["Hm.", "Busy."], warn: ["No.", "Put it down."], hit: ["Hold still."], hurt: ["Huh."], flee: ["Later."], kill: ["Fixed."], down: ["Boat still floats."], raid: ["Door was badly hung."], tag: ["That is a key. Mine."], run: ["Boat."], late: ["Hm. Bye."], missed: ["..."], horn: ["Time."], blame: ["Too early."], aboard: ["On. Good."], back: ["Cold."], rope: ["Rope."], thanks: ["Good rope."], wheel: ["I drive."], rob: ["Spare parts."], shove: ["Over."] } },
  { plot: 11, name: 'Pim', was: 'nineteen, summer job at the kiosk', look: 4, tool: 'hatchet', wants: ['ration', 'meat', 'scrap'], base: 'one room, never finished', way: 'run', fight: 0.05, skill: 0.4, bold: 0.1, brave: 0.25, greedy: 0.5, neighbourly: 0.7, patient: 0.3, loud: 0.9,
    say: { see: ["Do not shoot! I have nothing! Mostly!", "Hi! Hi. Hello."], warn: ["I will scream. I am good at it.", "Please go around!"], hit: ["Sorry! Sorry!", "I said sorry!"], hurt: ["Ow, ow, ow!"], flee: ["Nope! Nope!"], kill: ["Oh no. Oh, I won?"], down: ["Tell the kiosk... I quit..."], raid: ["I was just hungry!"], tag: ["Hey, that is my key! Is it? It is!"], run: ["Wait wait wait wait!", "Legs! Come on, legs!"], late: ["They are not on! They are not on!"], missed: ["Guys? Guys!"], horn: ["I pulled it. I pulled it!"], blame: ["I was still ashore! Nearly!"], aboard: ["You made it! I would have cried."], back: ["There are things in the sand. THINGS."], rope: ["Grab it! Grab grab grab!"], thanks: ["You are my favourite!"], wheel: ["What does this cord do?"], rob: ["They will not miss one tin."], shove: ["Sorry! Reflex!"] } },
  { plot: 16, name: 'Teodora', was: 'night manager at the Grand', look: 5, tool: 'rifle', wants: ['slug', 'charge', 'alloy'], base: 'near the hotel, two doors deep', way: 'watch', fight: 0.55, skill: 0.8, bold: 0.4, brave: 0.8, greedy: 0.6, neighbourly: 0.1, patient: 0.9, loud: 0.4,
    say: { see: ["This deck is for guests.", "Do you have a reservation?"], warn: ["Checkout was hours ago.", "I will not ask twice."], hit: ["Your stay is over."], hurt: ["That goes on your bill."], flee: ["I will send someone up."], kill: ["Room for one."], down: ["Leave the key... at the desk..."], raid: ["Housekeeping."], tag: ["Staff keys are not souvenirs."], run: ["Boarding closes. Do hurry."], late: ["A no-show. How sad."], missed: ["I shall remember every name on that boat."], horn: ["Boarding is closed."], blame: ["I had bags ashore. You will pay for those."], aboard: ["Bay fourteen. Late, as ever."], back: ["I have made a list."], rope: ["Hold the line, please."], thanks: ["Noted. With thanks."], wheel: ["We leave when I say."], rob: ["An early checkout."], shove: ["The pool is that way."] } },
  { plot: 21, name: 'Hask', was: 'diver, was down when the sea left', look: 6, tool: 'cutter', wants: ['powder', 'charge', 'metal'], base: 'low, no windows', way: 'hunt', fight: 0.85, skill: 0.65, bold: 0.8, brave: 0.95, greedy: 0.7, neighbourly: 0, patient: 0.5, loud: 0.3,
    say: { see: ["You are standing over deep water.", "I heard you from the stern."], warn: ["Last breath. Use it to leave."], hit: ["Down you go.", "Deeper."], hurt: ["Good."], flee: ["Surfacing."], kill: ["Stay down."], down: ["There is... so much water..."], raid: ["Pressure finds a seam."], tag: ["You breathe with my key on you?"], run: ["The tide does not wait."], late: ["Let the beach have them."], missed: ["I will walk along the bottom."], horn: ["Dive, dive."], blame: ["I counted who was at that cord."], aboard: ["Fourteen. I hoped not."], back: ["It is quiet out there. I liked it."], rope: ["Up."], thanks: ["You pulled me up. Nobody does."], wheel: ["Hands off. My depth now."], rob: ["Salvage."], shove: ["In you go."] } },
  { plot: 28, name: 'Bettina', was: 'three-time guest, never checked out', look: 7, tool: 'pick', wants: ['stone', 'wood', 'ration'], base: 'grows every day', way: 'hoard', fight: 0.1, skill: 0.4, bold: 0.5, brave: 0.5, greedy: 0.35, neighbourly: 0.8, patient: 0.7, loud: 0.7,
    say: { see: ["Are you with the coach party?", "Mind the flower box. There will be a flower box."], warn: ["Shoes off or stay out!", "I paid for this view."], hit: ["The nerve!", "I want your name!"], hurt: ["I am writing a letter!"], flee: ["I am telling the Captain!"], kill: ["One star."], down: ["The brochure... said sea view..."], raid: ["I was told this one was free."], tag: ["That is my room key, thank you."], run: ["Yoo-hoo! Hold the boat!", "My good shoes!"], late: ["They should have read the timetable."], missed: ["I would like to speak to the boat!"], horn: ["Ooh, it is loud, is it not?"], blame: ["I had one foot on the ramp!"], aboard: ["There you are, dear. We nearly went."], back: ["Four hours on a beach. In THESE shoes."], rope: ["Grab hold, dear!"], thanks: ["Such nice manners."], wheel: ["How do you turn it?"], rob: ["Nobody was using it."], shove: ["Excuse me!"] } },
];
export const byPlot = (n) => PEOPLE.find((p) => p.plot === +n) || null;
export const byName = (s) => PEOPLE.find((p) => p.name === s) || null;
export const FOOTNOTE = 'The other seven survivors are bots.';

// ------------------------------------------------------------------ what they say
const spoke = new Map();
/** A line for this moment, or null when they would rather not. Never the same line twice running, never two in four seconds. */
export function line(plot, moment, t = now(), rnd = Math.random) {
  const p = byPlot(plot), list = p?.say[moment]; if (!list) return null;
  const s = spoke.get(plot) || { t: 0, last: '' }, always = !['see', 'warn', 'hit', 'hurt', 'flee'].includes(moment);
  if (t - s.t < (always ? 800 : 4000) || (!always && rnd() > 0.35 + p.loud * 0.65)) return null;
  const pool = list.length > 1 ? list.filter((l) => l !== s.last) : list, text = pool[Math.floor(rnd() * pool.length)];
  spoke.set(plot, { t, last: text }); return text;
}

// ------------------------------------------------------------------ grudges. W.grudges = {"by>at": {n, why, t}}, plain JSON
export const WEIGHT = { left: 0.7, shove: 0.35, rope: -0.8, hit: 0.08, kill: 0.5, raid: 0.6, loot: 0.25, steal: 0.25, wall: 0.12, help: -0.3 };
const HALF = 18 * 3600e3;                  // half of it is forgotten in eighteen hours: a night away does not wipe the slate. Teodora forgets nothing, see below.
const key = (by, at) => `${by}>${at}`;
/** `by` holds this against `at`. Both are plot numbers. why: a key of WEIGHT. */
export function resent(by, at, why, t = now()) {
  if (by == null || at == null || by === at || !byPlot(by)) return 0; W.grudges ||= {};
  const n = clamp(grudge(by, at, t) + (WEIGHT[why] || 0.1), -0.8, 1.5), old = W.grudges[key(by, at)];
  const heavier = !old || (WEIGHT[why] || 0) >= (WEIGHT[old.why] || 0) || t - old.t > HALF;
  W.grudges[key(by, at)] = { n, why: heavier ? why : old.why, t }; return n;
}
/** How much `by` holds against `at` right now: 0 none, 0.5 shoots on sight, 1 comes to your door. */
export function grudge(by, at, t = now()) { const g = W.grudges?.[key(by, at)]; if (!g) return 0; return by === 16 ? g.n : g.n * Math.pow(0.5, (t - g.t) / HALF); }
export const settled = (by, at) => { if (W.grudges) delete W.grudges[key(by, at)]; };  // they took it out of you; you are even
/** Who this bot is angriest with: {plot, n, why} or null. */
export function worst(by, t = now()) {
  let best = null; for (const k in W.grudges || {}) { const [a, b] = k.split('>'); if (+a !== by) continue; const n = grudge(by, +b, t); if (n > (best?.n || 0.05)) best = { plot: +b, n, why: W.grudges[k].why }; } return best;
}
/** Would they attack this one on sight? hurt = their own hp share. */
export function hostile(by, at, { hurt = 1, armed = true, near = false } = {}) {
  const p = byPlot(by), g = grudge(by, at); if (!p) return true; if (hurt < 0.35 - p.brave * 0.25) return false;
  return g > 0.4 || (!armed && p.greedy > 0.55) || (near && p.neighbourly < 0.2) || p.greedy * (1 - p.neighbourly) > 0.55;
}
/** How much they would like to raid this plot, 0..1.6. Voss: highest one above 0.6, when their patience allows. */
export const raidWish = (by, at, away = false) => { const p = byPlot(by); return p ? grudge(by, at) + p.greedy * 0.45 + (away ? p.patient * 0.3 : 0) - p.neighbourly * 0.25 : 0; };

// ------------------------------------------------------------------ what they carry off, and what the report says about it
/** Which part of a crate they take: wants first, then anything, as much as they can carry. {item: n} */
export function pickings(plot, inv, rnd = Math.random) {
  const p = byPlot(plot), took = {}, room = 2 + Math.round((p?.greedy ?? 0.5) * 3); let lines = 0;
  const order = Object.keys(inv).filter((i) => !i.startsWith('tag:')).sort((a, b) => ((p?.wants.indexOf(b) ?? -1) >= 0) - ((p?.wants.indexOf(a) ?? -1) >= 0) || inv[b] - inv[a]);
  for (const i of order) { if (lines++ >= room) break; const n = Math.ceil(inv[i] * (p?.wants.includes(i) ? 0.6 + rnd() * 0.3 : 0.25 + rnd() * 0.25)); if (n > 0) took[i] = n; } return took;
}
const BECAUSE = {
  left: 'You left them on a beach', shove: 'You put them over the rail', rope: '',
  kill: 'You killed them once. They have not forgotten', raid: 'You had been through their crates', loot: 'You were seen wearing their pack', steal: 'You were seen with their things',
  wall: 'You had been at their walls', hit: 'You drew on them first', help: '',
};
export const because = (plot, at = 14) => { const g = W.grudges?.[key(plot, at)]; return g && grudge(plot, at) > 0.15 ? BECAUSE[g.why] || '' : ''; };
// {tag} = "Marlo, plot 7". One of each per person, so you know the hand before you read the name.
const REPORT = {
  key:    { 3: '{tag}, used your own key, and shut the door after', 7: '{tag}, let himself in with your key and looked round', 9: '{tag}, had your key. Did not need it, used it anyway', 11: '{tag}, tried your key four times before it went in', 16: '{tag}, let herself in with your key at three in the morning', 21: '{tag}, came in with your key and left the lights off', 28: '{tag}, had your key and rearranged the crates' },
  broke:  { 3: '{tag}, took your door off its hinges and leaned it on the wall', 7: '{tag}, broke your door and said it was like that', 9: '{tag}, put a hammer through your door', 11: '{tag}, got through your door somehow', 16: '{tag}, had your door opened', 21: '{tag}, cut your door out in one piece', 28: '{tag}, went through your door with a pick, complaining' },
  failed: { 3: '{tag}, knocked, waited, and left', 7: '{tag}, worked on your door for an hour and gave up', 9: '{tag}, hit your door six times and went home impressed', 11: '{tag}, tried your door and hurt a hand', 16: '{tag}, tested your door and made a note', 21: '{tag}, could not cut your door. Yet', 28: '{tag}, could not get in and left scratches' },
  open:   { 3: '{tag}, walked in. You had no door', 7: '{tag}, walked in. There was no door to discuss', 9: '{tag}, walked in. No door', 11: '{tag}, wandered in. There was no door', 16: '{tag}, walked in. You had left no door', 21: '{tag}, came in where a door should be', 28: '{tag}, came in through the gap and wiped both feet' },
  empty:  { 3: 'She found nothing and left a patch of sealant on the floor', 7: 'He found nothing and was hurt about it', 9: 'He found nothing', 11: 'He found nothing and sat down for a while', 16: 'She found nothing worth writing down', 21: 'He found nothing and broke a shelf', 28: 'She found nothing and was very disappointed in you' },
  asleep: { 3: '{tag}, found you asleep in the open, took half your things and put a blanket over you', 7: '{tag}, found you asleep in the open and took a commission', 9: '{tag}, found you asleep in the open and took half', 11: '{tag}, found you asleep in the open and took half, on tiptoe', 16: '{tag}, found you asleep in the open and took half as a deposit', 21: '{tag}, stood over you while you slept, then took half', 28: '{tag}, found you asleep in the open and took half for safekeeping' },
};
/** A report line in that person's hand. kind: key broke failed open empty asleep. Falls back to plain words for strangers. */
export function told(kind, plot) {
  const p = byPlot(plot), s = REPORT[kind]?.[plot]; if (!p || !s) return null; return s.replace('{tag}', `${p.name}, bay ${p.plot}`);
}

// ------------------------------------------------------------------ remembering. main.js calls init() once.
const last = new Map(), often = (k, ms) => { const t = now(); if (t - (last.get(k) || 0) < ms) return false; last.set(k, t); return true; };
const near = (a) => G.player && a && !a.hidden && dist(a, G.player) < 30;
export function speak(a, moment) { if (a?.kind !== 'bot' || !near(a)) return; const text = line(a.plot, moment); if (text) { a.saidT = G.t; emit('bark', { actor: a, text }); } }
let wired = false, look = 0;
export function init() {
  if (wired) return; wired = true;
  on('hit', ({ attacker: a, target: b, dmg }) => {
    if (!(dmg > 0) || a?.plot == null || b?.plot == null || a.plot === b.plot) return;
    if (often(`h${b.plot}>${a.plot}`, 5000)) { resent(b.plot, a.plot, 'hit'); if (b.hp > 0 && b.hp < 55) speak(b, 'hurt'); }
  });
  on('died', ({ actor, by }) => { if (by?.plot != null) { resent(actor.plot, by.plot, 'kill'); settled(by.plot, actor.plot); speak(by, 'kill'); } speak(actor, 'down'); });
  on('raid', ({ plot, by }) => { if (by?.plot != null) { resent(plot, by.plot, 'raid'); speak(by, 'raid'); } });
  on('pieceHit', ({ piece, by }) => { if (by?.plot != null && by.plot !== piece.plot && often(`w${piece.plot}>${by.plot}`, 15000)) resent(piece.plot, by.plot, 'wall'); });
  on('looted', ({ actor, box }) => { if (actor?.plot != null && box?.plot && box.plot !== actor.plot && often(`l${box.plot}>${actor.plot}`, 20000)) resent(box.plot, actor.plot, box.k === 'pack' ? 'loot' : 'steal'); });
  // the boat's own memory: who pulled the cord, and who was left standing on the sand
  on('horn', ({ by }) => { if (by) speak(by, 'horn'); for (const b of G.bots) if (b !== by && !b.dead && Math.random() < 0.5) setTimeout(() => speak(b, by ? 'blame' : 'run'), 900 + Math.random() * 3500); });
  on('left', ({ missed = [], by }) => { by ||= G.trip?.by; for (const m of missed) { if (by && by !== m) resent(m.plot, by.plot, 'left'); if (m.kind === 'bot') speak(m, 'missed'); } const w = G.bots.filter((b) => !b.dead && !missed.includes(b)); if (missed.length && w.length) speak(w[Math.floor(Math.random() * w.length)], 'late'); });
  on('overboard', ({ actor, by }) => { if (by) { resent(actor.plot, by.plot, 'shove'); speak(by, 'shove'); } });
  on('rope', ({ actor, by }) => { resent(actor.plot, by.plot, 'rope'); speak(by, 'rope'); setTimeout(() => speak(actor, 'thanks'), 2200); });
}
/** Somebody close by notices their own key on you. */
export function update(dt) {
  if ((look += dt) < 1.5) return; look = 0; const p = G.player; if (!p?.inv || p.dead) return;
  for (const b of G.bots) if (!b.dead && p.inv['tag:' + b.plot] && dist(b, p) < 12 && often('tag' + b.plot, 60000)) { resent(b.plot, p.plot, 'steal'); speak(b, 'tag'); }
}
