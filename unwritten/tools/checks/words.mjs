// The words that tie the game together: what the Ouren say of where he has been (src/hollowfolk/since.js), each once and
// each on its own flag; no question with more answers than there are buttons; the journal's registries, none of them
// writing over another; every place with a colour and a music of its own; and every "Go to" in the sandbox on good ground.

import { readFileSync } from 'node:fs';
import { SINCE, sinceKey } from '../../src/hollowfolk/since.js';
import { CARRIED } from '../../src/hollowfolk/carried.js';
import { MEMORY_TEXT } from '../../src/hollowfolk/lore.js';
import { ARCS } from '../../src/hollowfolk/stories.js';
import { PLACES, placeAt } from '../../src/world/places.js';
import { MOODS } from '../../src/world/moods.js';
import { MODES, PLACE_MODE } from '../../src/core/score.js';
import { LIVES, LIFE_NOTES } from '../../src/world/lives.js';
import { DESCENT_LIVES, DESCENT_NOTES } from '../../src/descent/life/notes.js';
import { MERU_LIVES, MERU_NOTES } from '../../src/meru/life/notes.js';
import { PITS_LIVES, PITS_NOTES } from '../../src/pits/life/notes.js';
import { LOW_LIVES, LOW_NOTES } from '../../src/low/wild/notes.js';
import { ROW_LIVES, ROW_NOTES } from '../../src/low/sites/rows/notes.js';
import { KINDS, NOTES } from '../../src/drafts/notes.js';

export const name = 'words';
const src = (f) => readFileSync(new URL('../../src/' + f, import.meta.url), 'utf8');
const twice = (l) => l.filter((x, i) => l.indexOf(x) !== i);

export default async ({ ev, assert }) => {
  // ---- the registries: no group and no note under a name another one has, and every note with its words
  const groups = [LIVES, DESCENT_LIVES, MERU_LIVES, PITS_LIVES, LOW_LIVES, ROW_LIVES], texts = [LIFE_NOTES, DESCENT_NOTES, MERU_NOTES, PITS_NOTES, LOW_NOTES, ROW_NOTES];
  assert(!twice(groups.flat().map((k) => k.id)).length, 'two groups of notes with one id: ' + twice(groups.flat().map((k) => k.id)));
  assert(!twice(texts.flatMap((t) => Object.keys(t))).length, 'two notes with one id: ' + twice(texts.flatMap((t) => Object.keys(t))));
  groups.forEach((g, i) => { for (const k of g) for (const n of k.notes) assert(texts[i][n], `no words for the note ${n}`); });
  assert(!twice(KINDS.map((k) => k.id)).length && !twice(KINDS.flatMap((k) => k.notes)).length, 'the Drafts\u2019 notes: an id twice');
  for (const k of KINDS) for (const n of k.notes) assert(NOTES[n], `no words for the Drafts\u2019 note ${n}`);
  for (const k of ['sang-at-the-line-together', 'stranger-told-the-line', 'stranger-showed-the-line', 'mended-stranger', 'stranger-rang-chimes', 'stranger-fought-nothing']) assert(MEMORY_TEXT[k], `the journal drops ${k}`);

  // ---- the places
  assert(!twice(PLACES.map((p) => p.id)).length && !twice(PLACES.map((p) => p.title)).length, 'a place twice: ' + [...twice(PLACES.map((p) => p.id)), ...twice(PLACES.map((p) => p.title))]);
  for (const p of PLACES) { assert(MOODS[p.id], `${p.id} has no mood`); assert(MODES[PLACE_MODE[p.id]], `${p.id} has no musical mode`); }

  // ---- what they say, in the page: each on its flag alone, once, and never again whatever else is remembered
  const plan = [];
  for (const [who, list] of Object.entries(SINCE)) for (const s of list) {
    const read = []; s.when(new Proxy({}, { get: (o, k) => { read.push(k); return true; } })); assert(read[0] && s.when({ [read[0]]: true }), `${who} ${s.id}: no flag of its own`);
    plan.push({ who, id: s.id, flag: read[0], key: sinceKey(s), first: s.say[0][0], asks: s.asks ? s.asks.length : 0 });
  }
  assert(plan.length >= 14 && new Set(plan.map((p) => p.who)).size === 5, `only ${plan.length} of them`);
  const said = await ev((plan) => {
    window.requestAnimationFrame = () => 0; const g = window.g = window.__game; g.enterSandbox(); g.sandboxDo('sb-time', 0.42); for (let i = 0; i < 60 && !g.village.ready; i++) g.simulate(1, {});
    const E = g.encounters, F = g.player.progress.flags, out = []; E.lore.stage = 'named';
    // a whole talk, run through at once: pick(options, n) answers; what was asked and what was said come back
    window.talk = (gen, pick) => { const asks = [], lines = [], say = E.dlg.say, voice = E.voices.speak; E.dlg.say = (w, c, t) => lines.push(t); E.voices.speak = () => 0; let r = gen.next(), n = 0; while (!r.done && n < 200) { n++; const w = r.value; if (w.ask) { asks.push(w.ask.map((o) => o.act || o.label)); r = gen.next(pick(w.ask, asks.length - 1)); } else r = gen.next(); } E.dlg.say = say; E.voices.speak = voice; return { asks, lines, done: r.done }; };
    for (const f of new Set(plan.map((p) => p.flag))) delete F[f]; for (const f of ['wrote', 'readyToTell']) delete F[f];
    window.bare = (p) => { p.rec.memories = p.rec.memories.filter((m) => !m.what.startsWith('told-')); };
    for (const q of plan) {
      const p = g.village.person(q.who); bare(p); const o = { ...q }; out.push(o);
      o.before = (E.topic(p) || [])[3] === q.key; F[q.flag] = 1; o.due = E.topic(p)[3] === q.key;
      if (q.asks) { o.talks = []; for (let k = -1; k < q.asks; k++) { bare(p); o.talks.push(talk(E.chat(p), () => k)); } } else o.talks = [talk(E.chat(p), (l) => l.length - 1)];
      for (let i = 0; i < 70; i++) p.remember('stranger-bowed'); o.kept = p.knows(q.key); o.mem = p.rec.memories.length;
      o.again = E.topic(p)[3] === q.key; delete F[q.flag];
    }
    return out;
  }, plan);
  for (const o of said) {
    assert(!o.before && o.due, `${o.who} ${o.id}: not said on ${o.flag} (${JSON.stringify([o.before, o.due])})`);
    for (const t of o.talks) assert(t.done && t.lines[0] === o.first && t.asks.every((a) => a.length <= 4) && (!o.asks || (t.asks.length === 1 && t.asks[0].length === o.asks && t.lines.length >= 2)), `${o.who} ${o.id}: ${JSON.stringify(t)}`);
    assert(o.kept && !o.again && o.mem < 60, `${o.who} ${o.id}: said twice, or forgotten (${o.kept}, ${o.again}, ${o.mem})`);
  }

  // ---- a question never has more answers than there are buttons, and everything he could do can still be got to
  const most = await ev(() => {
    const E = g.encounters, F = g.player.progress.flags, L = E.lore, V = g.village, out = {};
    F.wrote = 1; delete F.showedLine; g.keeps.give(true); for (const k of ['Note', 'Weight', 'Breath', 'Line']) delete F['heard' + k];
    L.histories = 0; L.told = {}; L.sherds = {}; L.deeds = ['greeting', 'water']; L.sung = 0; if (g.sherds) for (const id of ['a', 'b', 'c']) g.sherds.found.add(id); for (const p of V.people) p.rel.trust = 0.9;
    const J = g.journey, was = J && Object.getOwnPropertyDescriptor(Object.getPrototypeOf(J), 'readyToTell'); if (J) Object.defineProperty(J, 'readyToTell', { value: true, configurable: true });
    for (const p of V.people) { const all = E.chatOptions(p).map((o) => o.act), t = talk(E.askPaged(E.chatOptions(p)), (l, n) => (n < 6 ? l.length - 1 : -1)); out[p.id] = { all, asks: t.asks }; }
    if (J) delete J.readyToTell; void was; return out;
  });
  assert(most.oru.all.length > 6, 'Oru should have a great deal to be asked: ' + most.oru.all);
  for (const [id, o] of Object.entries(most)) {
    assert(o.asks.every((a) => a.length <= 4), `${id}: more than four answers: ${JSON.stringify(o.asks)}`);
    for (const a of o.all) assert(o.asks.some((l) => l.includes(a)), `${id}: ${a} can not be got to`);
    if (o.all.length > 4) assert(o.asks[0].length === 4 && o.asks[0][3] === 'more', `${id}: the last does not turn the page`);
  }
  assert(most.oru.asks[0][0] === 'tell' && most.oru.asks[0].includes('carried') && most.oru.asks[0].includes('line'), 'what matters most is not first: ' + most.oru.asks[0]);
  for (const [k, c] of Object.entries(CARRIED)) assert(c.asks.length <= 4, `carried ${k}`);
  { const S = src('hollowfolk/encounter.js'); let i = 0, n = 0; while ((i = S.indexOf('yield ask([', i)) >= 0) { const b = S.slice(i, S.indexOf(']);', i)); n++; assert((b.match(/label:/g) || []).length <= 4, 'a question with too many answers: ' + b.slice(0, 120)); i += 10; } assert(n >= 3, 'no questions found'); }

  // ---- Oru sings alone at the Mouth only after they all have
  { const B = ARCS.find((a) => a.id === 'quiet').beats.find((b) => b.id === 'sing'); assert(B.after === 'finale', 'Oru\u2019s own song does not wait for the finale'); }
  const held = await ev(() => { const S = g.village.stories, st = S.S.quiet, was = JSON.stringify(S.S), flag = S.flag, on = (f) => { for (const k in S.S) S.S[k].day = g.village.day; st.beat = 1; st.day = -99; S.flag = f; S.plan(g.village.day); return S.cur.some((o) => o.B.id === 'sing'); }, r = [on(() => false), on((k) => k === 'finale')]; S.flag = flag; for (const [k, v] of Object.entries(JSON.parse(was))) Object.assign(S.S[k], v); S.plan(g.village.day); return r; });
  assert(!held[0] && held[1], 'Oru\u2019s song: ' + held);

  // ---- the journal draws every page of it with all of this in it
  const J = await ev(() => { const F = g.player.progress.flags; for (const f of ['lowGate', 'koluStones', 'sawOpenedRow', 'wayDown', 'koluFire', 'strikerSettled', 'meruReached', 'meruSettled', 'pitsReached', 'pitsPugged', 'sawMonument']) F[f] = 1; const T = g.low.forms.finds; T.found.add('basin'); g.lives.seen.add('striker-first').add('moth-line').add('rowwhisk-first'); const j = g.menu.journal; return { m: j.render('memories'), l: j.render('lives'), d: j.render('drafts') }; });
  for (const w of ['The Low Gate', 'Kolu\u2019s stones', 'Row 18', 'The head of the stair', 'Kolu\u2019s fire', 'Ahn-Meru', 'The Clay Pits', 'The Striker', 'The Setter', 'The pug-mill', 'The rain basin', 'Left off the roads \u00b7 1 of 10']) assert(J.m.includes(w), `no card for ${w}`);
  assert(!J.m.includes('Everything beyond is still unwritten') && !J.l.includes('None of them cross'), 'the journal still says what is no longer so');
  assert(J.l.indexOf('The great tools') > J.l.indexOf('Glaze moths') && J.l.indexOf('The Striker') > J.l.indexOf('The great tools'), 'the great tools are not under a heading of their own');

  // ---- and every "Go to" puts him down on ground, in the place it names
  const go = [...new Function('return ' + src('ui/menu.js').match(/const GO = (\[[^\]]*\])/)[1])(), ...PLACES.filter((p) => p.low).map((p) => p.id)];
  const inside = ['terrace', 'overlook', 'stand', 'domes', 'meru', 'fallenspire', 'pitstair', 'pits'], bad = [];
  for (const id of inside) assert(go.includes(id), `the sandbox does not go to ${id}`);
  for (const id of go) {
    const r = await ev((id) => { const c = g.controller; g.player.heal(1e3); g.sandboxDo('sb-go', id); const a = [c.pos.x, c.pos.y, c.pos.z]; g.simulate(1.2, {}, 1 / 30); return { a, b: [c.pos.x, c.pos.y, c.pos.z], st: c.state, y: g.world.collision.groundHeight(c.pos.x, c.pos.z, c.pos.y + 0.6) }; }, id);
    const p = PLACES.find((q) => q.id === id), d = Math.hypot(r.b[0] - p.x, r.b[2] - p.z), at = placeAt(r.b[0], r.b[2]);
    if (!(r.st === 'ground' && Math.abs(r.b[1] - r.y) < 0.4 && Math.hypot(r.b[0] - r.a[0], r.b[2] - r.a[2]) < 1.5 && r.a[1] - r.b[1] < 1.5)) bad.push(`${id}: not on good ground ${JSON.stringify(r)}`);
    // (a few look at their place from beside it: the Sitter gets up if he is within 8.5 m)
    if (inside.includes(id) && id !== 'stand' ? !(d < p.r && at && at.id === id) : d > p.r + 6) bad.push(`${id}: put down in ${at && at.id}, ${d.toFixed(1)} m off`);
  }
  assert(!bad.length, bad.join('; '));
};
