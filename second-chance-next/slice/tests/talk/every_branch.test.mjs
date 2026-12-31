/* Every reply to every reply, in every state the night can be in, and from every one of them the last press can still be reached.
   No clock and no walking here (tests/talk/whole_night plays the real thing): a state is what is known, what is carried and which lights burn; a move is any
   talk that is on offer in that state, played to every one of its ends, or one of the few things that happen without words. */
import test from 'node:test'; import assert from 'node:assert/strict'; import { boot } from '../lib/boot.mjs'; import { makeTalk } from '../../src/talk/model.js';
const game = boot('awake').game, { store, rules, content } = game, N = content.nights.friday, stage = content.staging.friday, clone = o => JSON.parse(JSON.stringify(o));
/* what only colours a line, and never what may happen next, is left out of the name of a state */
const LIGHT = /^r_|^(jokes|read_slip|said_josie|asked_nell|asked_tally|sat_with_tally|otis_pressed|otis_joked|otis_cheer|iggy_snow|iggy_joked|stood_awning|stood_doorway|passed|teddy_fare)$/;
const snap = () => ({ s: clone(store.save()), m: game.minute.model.save() }), put = q => { store.load(clone(q.s)); game.minute.model.load(clone(q.m)); };
const name = q => Object.keys(q.s.flags).filter(f => q.s.flags[f] && !LIGHT.test(f)).sort().join(' ') + '|' + q.s.cards.slice().sort().join(' ') + '|' + q.m.won.slice().sort().join(' ') + '|' + q.m.out + '|' + q.m.entered;
const seen = {}, spoken = {}, ends = [];
/* every end of one talk from here. STOP is pressed at every line where it is on the screen */
function outcomes(id, from) {
  const def = content.talks[id], out = new Map(), been = new Set(), cards = () => store.cards().slice(); seen[id] ??= new Set(); spoken[id] ??= new Set();
  const run = path => {
    put(from); const T = makeTalk(game, id, def); let k = 0, at = 0; T.start();
    for (let n = 0; n < 900; n++) {
      seen[id].add(T.node); if (T.over) { const q = snap(); out.set(name(q), q); return []; }
      if (T.line) spoken[id].add(T.line); const stops = T.stop && T.stop.on && !T.choosing; if (stops && k === path.length) { const more = [[...path, ['halt', at]]]; at++; T.next(); for (const p of more) todo.push(p); continue; }
      if (stops && path[k][0] === 'halt' && path[k][1] === at) { k++; assert.ok(T.halt()); continue; }
      if (!T.choosing) { if (stops) at++; T.next(); continue; }
      if (k === path.length) { const w = T.node + '§' + name(snap()) + JSON.stringify(store.save().flags) + (T.stop ? path.length : ''); if (been.has(w)) return []; been.add(w); return T.options.flatMap(v => v === 'show' ? cards().map(c => [...path, [v, c]]) : [[...path, [v]]]); }
      assert.ok(T.answer(path[k][0], path[k][1]), `${id}#${T.node}: ${path[k]}`); k++;
    } assert.fail(`${id} does not end after ${JSON.stringify(path)}`);
  };
  const todo = [[]]; while (todo.length) for (const p of run(todo.pop())) todo.push(p); return [...out.values()];
}
/* what can be done from here: the same list of people the street has, and the same conditions */
function moves(q) {
  put(q); const f = n => store.get(n), out = [], add = (what, list) => out.push({ what, list: list.length !== undefined ? list : [list] }), with_ = fn => { put(q); fn(); const r = snap(); put(q); return [r]; }; const ids = new Set(), talks = [];
  if (!f('signed')) { add('terms', outcomes('terms', q)); return out; }
  for (const p of stage.people) { if (ids.has(p.id || p.cast) || !rules.test(p.when)) continue; ids.add(p.id || p.cast); if (p.talk) talks.push(p.talk); } for (const t of stage.things) if (rules.test(t.when)) for (const e of t.effects) if (e.startsWith('talk ')) talks.push(e.split(' ')[1]);
  for (const a of N.acts) if (a.with && rules.test(a.when)) for (const e of a.do) if (e.startsWith('talk ')) talks.push(e.split(' ')[1]);
  for (const t of talks) { add(t, outcomes(t, q)); put(q); }
  if (!f('fought')) add('fight', with_(() => { store.set('satchel_met'); store.set('fought'); })); else if (!store.has('slip')) add('pick up', with_(() => { store.give('slip'); store.give('ticket'); }));
  if (!store.has('bulb')) add('bulb', with_(() => store.give('bulb'))); if (!f('stood_ledge')) add('ledge', with_(() => { store.set('stood_ledge'); game.minute.model.refresh(); }));
  const M = game.minute.model; if (!f('stub_been')) add('water', with_(() => store.set('stub_been'))); if (!M.S.entered && f('stub_been') && M.enough()) for (const l of M.S.won) add('enter ' + l, with_(() => { M.S.out = []; M.putOut(l); assert.ok(M.enter()); }));
  if (f('stub_been')) { add('clerk', outcomes('clerk', q)); put(q); } return out;
}
const all = new Map(), back = new Map();
test('every state the night can be in: something can always be done, and the last press can always be reached', () => {
  game.reset(); game.world.load('ferry'); game.minute.load('friday'); rules.run(['light own', 'give card']); const first = snap(), todo = [name(first)]; all.set(todo[0], first); const t0 = process.hrtime.bigint();
  while (todo.length) {
    const k = todo.pop(), q = all.get(k); if (q.s.flags.has_envelope) { ends.push(k); continue; } const M = moves(q); assert.ok(M.length, 'nothing can be done: ' + k);
    for (const m of M) for (const r of m.list) { const to = name(r); if (to === k) continue; if (!back.has(to)) back.set(to, new Set()); back.get(to).add(k); if (!all.has(to)) { all.set(to, r); todo.push(to); } } assert.ok(all.size < 60000, 'too many states to be a street');
  }
  const ok = new Set(ends), q = [...ends]; while (q.length) for (const p of back.get(q.pop()) || []) if (!ok.has(p)) { ok.add(p); q.push(p); } const lost = [...all.keys()].filter(k => !ok.has(k)); console.log(`      ${all.size} states, ${ends.length} of them the end, ${Number((process.hrtime.bigint() - t0) / 1000000n)} ms`); assert.deepEqual(lost.slice(0, 5), [], `${lost.length} states have no way to the end`);
});
test('and on the way every node of every scene is played, and every line said', () => {
  const missing = []; for (const id of new Set([...stage.people.map(p => p.talk).filter(Boolean), 'terms', 'iggy_teddy', 'clerk'])) for (const n in content.talks[id].nodes) { const x = content.talks[id].nodes[n]; if (!seen[id] || (!seen[id].has(n) && (x.lines || []).length)) { missing.push(`${id}#${n}`); continue; } for (const l of x.lines || []) if (!spoken[id].has(l)) missing.push(`${id}#${n}: ${l.say || l.do}`); }
  /* what somebody says to a card that means nothing: all four cards mean something to Otis and to Iggy, so this is for later nights */
  assert.deepEqual(missing.filter(m => !/#nothing\b|#not_now/.test(m)), []);
});
test('STOP: whenever it is said, she gets nothing he had not already said, and nobody is bought', () => {
  put(all.values().next().value); rules.run(['set signed', 'set met_iggy', 'set teddy_asked']); const q = snap(), O = outcomes('iggy_teddy', q); assert.ok(O.length >= 3); for (const o of O) { assert.ok(o.s.flags.iggy_told, 'he has always told you something: ' + name(o)); assert.ok(o.m.won.includes('iggy')); if (o.s.flags.iggy_bought) assert.ok(o.s.flags.iggy_gone); }
  const T = () => { put(q); const t = makeTalk(game, 'iggy_teddy', content.talks.iggy_teddy); t.start(); return t; }, run = (t, on, stop) => { for (let i = 0; i < 99 && !t.over; i++) { assert.ok(!t.stop.on || !t.stop.late); if (stop(t)) { t.halt(); continue; } if (t.choosing) t.answer(on(t)); else t.next(); } return store; };
  let s = run(T(), () => 'letlie', t => t.node === 'vera' && t.line && /library card/.test(t.line.say)); assert.ok(s.get('iggy_told') && !s.get('iggy_moved') && !s.get('iggy_gone'), 'before he has said the doorway, stopping is the first stop'); s = run(T(), () => 'letlie', t => t.node === 'vera' && t.line && /big, bad leg/.test(t.line.say)); assert.ok(s.get('iggy_moved') && !s.get('iggy_bought')); s = run(T(), () => 'letlie', t => t.node === 'more' && t.line && /Otis was/.test(t.line.say || '')); assert.ok(!s.get('iggy_bought'), 'stopped before the paper is folded'); s = run(T(), () => 'letlie', () => false); assert.ok(s.get('iggy_bought'));
  const t = T(); while (t.node !== 'more') { if (t.choosing) t.answer('letlie'); else t.next(); } while (!t.over && !t.stop.late) t.next(); assert.ok(t.stop.late && !t.halt(), 'when the paper is folded it is too late, and the word is still there');
});
test('every call can be answered, or not, all the way down', () => { const states = [...all.values()].filter((_, i) => i % 97 === 0); for (const id in content.talks) if (content.talks[id].radio || content.talks[id].walk) for (const q of states.length ? states : [snap()]) assert.ok(outcomes(id, q).length, id); });
