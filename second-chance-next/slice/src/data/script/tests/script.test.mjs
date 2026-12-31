/* The script of THE FIRST HOUR, read by the contract's own loader and checker, and then played: every reply to every reply, four deep.
   The files live in src/data/script/<kind>/<id>.json. If the loader has already found them, this uses what it found. */
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import content from '#content'; import { makeTalk } from '../../../talk/model.js';
const DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), mine = {};
for (const k of fs.readdirSync(DIR, { withFileTypes: true })) if (k.isDirectory() && k.name !== 'tests') for (const f of fs.readdirSync(path.join(DIR, k.name))) if (f.endsWith('.json')) {
  const id = f.slice(0, -5), o = JSON.parse(fs.readFileSync(path.join(DIR, k.name, f), 'utf8')); (mine[k.name] ??= {})[id] = o; const kind = content[k.name] ??= {};
  if (kind[id]) assert.deepEqual(kind[id], o, `somebody else already has ${k.name}/${id}`); else kind[id] = o;
}
const { boot } = await import('../../../../tests/lib/boot.mjs');
const every = (o, fn, at = '') => { if (Array.isArray(o)) o.forEach((x, i) => every(x, fn, `${at}.${i}`)); else if (o && typeof o === 'object') { fn(o, at); for (const k in o) if (k[0] !== '_') every(o[k], fn, `${at}.${k}`); } };
const spoken = []; every(mine, (o, at) => { if (typeof o.say === 'string') spoken.push({ who: o.who, say: o.say, voice: o.voice, at }); });
const printed = [...Object.entries(mine.lines).flatMap(([f, o]) => Object.entries(o).filter(([k]) => k[0] !== '_').map(([k, say]) => ({ say, at: `lines/${f}.${k}` }))), ...mine.quests.friday.steps.map(s => ({ who: 'nell', say: s.goal, at: 'goal ' + s.id }))];
const game = boot('start').game;

test('the content checker has nothing to say about it', () => { assert.deepEqual(game.data.check(), []); });
test('nothing a player must read is over 90 letters', () => { assert.deepEqual([...spoken, ...printed].filter(l => l.say.length > 90).map(l => `${l.at}: ${l.say.length}`), []); });
test('every spoken line has a number of its own for the recording, and somebody to say it', () => { const seen = new Set(); for (const l of spoken) { assert.ok(l.voice && !seen.has(l.voice), l.at + ' ' + l.voice); seen.add(l.voice); assert.ok(content.cast[l.who], l.at); } });
test('out loud: the conditions and effects are real', () => { for (const [f, b] of Object.entries(mine.barks)) for (const l of b.lines) { assert.ok(l.on, f); game.rules.test(l.when); game.rules.run(l.effects); } });
test('nobody says that anything was right', () => { const no = /\bcorrect\b|well done|that's it\b|contradict|alibi|suspect/i; assert.deepEqual([...spoken, ...printed].filter(l => no.test(l.say)).map(l => l.at + ': ' + l.say), []); });
test('Mr. Tally does not shorten his words', () => { assert.deepEqual(spoken.filter(l => l.who === 'tally' && /\w'(t|s|re|ll|ve|d|m)\b/.test(l.say)).map(l => l.say), []); });
test('nobody mentions a reflection', () => { assert.deepEqual([...spoken, ...printed].filter(l => /reflect|mirror/i.test(l.say)).map(l => l.say), []); });
test('no more than seven lines before something happens or somebody may answer', () => { const long = []; for (const [id, t] of Object.entries(mine.talks)) for (const n in t.nodes) { let run = 0, x = t.nodes[n], hop = 0; while (x && hop++ < 9) { for (const l of x.lines || []) { if (l.do) run = 0; else if (++run > 7) long.push(`${id}#${n}`); } if (Object.keys(x.verbs || {}).length || x.end) break; x = t.nodes[x.go]; } } assert.deepEqual([...new Set(long)], []); });
test('hands: every scene face to face has something happening in it', () => { for (const [id, t] of Object.entries(mine.talks)) if (!t.radio) { let n = 0; every(t.nodes, l => { if (l.hands && l.hands !== 'none' || l.do) n++; }); assert.ok(n > 1, id); } });
test('a call can always be left unanswered', () => { for (const [id, t] of Object.entries(mine.talks)) if (t.radio) for (const n in t.nodes) { const v = t.nodes[n].verbs; if (v) assert.ok(v.press && v.letlie && Object.keys(v).length === 2, `${id}#${n}`); } });
test('every reply to every reply: nothing breaks, everything is reached, and every road has an end', () => {
  const cards = ['card', 'slip', 'ticket', 'bulb'], states = [[], ['met_iggy'], ['met_iggy', 'iggy_shut'], ['met_iggy', 'iggy_short'], ['met_otis'], ['met_otis', 'iggy_told'], ['met_otis', 'iggy_told', 'iggy_moved'], ['iggy_told', 'iggy_bought'], ['otis_again', 'met_otis', 'iggy_told'], ['asked_cost', 'signed'], ['iggy_snow'], ['teddy_asked'], ['teddy_asked', 'teddy_fare me'], ['teddy_asked', 'iggy_told'], ['teddy_asked', 'iggy_told', 'iggy_bought'], ['met_otis', 'stub_been'], ['falls 2'], ['falls 3'], ['falls 4'], ['said_josie'], ['@lights'], ['@entered']];
  for (const [id, def] of Object.entries(mine.talks)) {
    const seen = new Set(); let ends = 0;
    const play = (state, path) => {
      game.reset(); game.world.load('ferry'); game.minute.load('friday'); for (const c of cards) game.store.give(c);
      for (const f of state) if (f === '@lights') game.rules.run(['set signed', 'light own', 'light otis', 'light iggy']); else if (f === '@entered') { game.rules.run(['light own', 'light otis', 'light iggy']); game.minute.model.putOut('own'); game.minute.model.enter(); } else game.rules.run(['set ' + f]);
      const T = makeTalk(game, id, def); let k = 0; T.start(); seen.add(T.node);
      for (let i = 0; i < 400 && !T.over; i++) { if (T.choosing) { if (k === path.length) return T.options.flatMap(v => v === 'show' ? cards.map(c => [v, c]) : [[v]]); assert.ok(T.answer(...path[k++])); } else T.next(); if (T.node) seen.add(T.node); }
      assert.ok(T.over, `${id} never stops after ${JSON.stringify(path)}`); ends++; return [];
    };
    for (const s of states) { const go = (p, d) => { for (const o of play(s, p)) if (d) go([...p, o], d - 1); }; go([], 3); }
    assert.ok(ends, id + ' cannot be left'); const spare = new Set(Object.values(def.nodes).map(n => n.verbs?.show?.other)); const empty = Object.keys(def.nodes).filter(n => !seen.has(n) && !spare.has(n) && (def.nodes[n].lines || []).length); assert.deepEqual(empty, [], `${id}: never reached`);
  }
});
test('the calls come in their places, each once', () => {
  game.reset(); game.world.load('ferry'); game.minute.load('friday'); const ready = () => Object.entries(mine.talks).filter(([, t]) => t.radio && t.play.when && game.rules.test(t.play.when)).map(([id]) => id).filter(id => !id.startsWith('run_')); const hear = (id, ...answers) => { assert.ok(ready().includes(id), `${id} is not ready; ${ready()}`); const T = makeTalk(game, id, mine.talks[id]); T.start(); while (!T.over) if (T.choosing) assert.ok(T.answer(answers.shift() || 'letlie')); else T.next(); assert.ok(!ready().includes(id), id + ' would come twice'); };
  assert.deepEqual(ready(), []); game.rules.run('set signed'); hear('nell_wake', 'press', 'press'); game.rules.run('give slip'); hear('nell_satchel', 'press'); game.rules.run('set read_slip'); hear('nell_slip', 'press'); game.rules.run('set met_otis'); hear('nell_soup'); hear('nell_ham', 'press'); hear('nell_back'); hear('nell_two', 'press'); hear('nell_roof', 'press'); game.rules.run('set iggy_shut'); hear('nell_shut', 'press'); game.rules.run('set iggy_told'); hear('nell_iggy', 'press'); hear('nell_night', 'press');
  game.rules.run(['set iggy_moved', 'set stood_ledge', 'set iggy_gone']); hear('nell_ledge', 'press'); hear('nell_moved', 'press'); game.rules.run('set otis_again'); hear('nell_otis', 'press'); game.rules.run(['add jokes', 'add jokes', 'add jokes']); hear('nell_three', 'press'); assert.deepEqual(ready(), []); game.rules.run(['light own', 'light otis', 'light iggy']); game.minute.model.putOut('otis'); game.minute.model.enter(); hear('nell_entered', 'press'); assert.deepEqual(ready(), []); game.reset();
});
if (process.env.WORDS) { const by = {}, n = s => s.split(/\s+/).filter(Boolean).length; let a = 0, b = 0; for (const l of spoken) { by[l.who] = (by[l.who] || 0) + n(l.say); a += n(l.say); } for (const l of printed) b += n(l.say); console.log({ spoken: a, printed_and_goals: b, lines: spoken.length, ...by }); }
