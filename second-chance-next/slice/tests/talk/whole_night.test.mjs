/* The hour, played with a stick and eight buttons, from the first press to the last. Every night does what the nights before it did least; every third one is
   saved and loaded as it goes. NIGHTS=40 for a long look; tests/talk/try.mjs says what was never tried. Every branch there is: every_branch.test.mjs, beside this. */
import test from 'node:test'; import assert from 'node:assert/strict'; import { makeBot } from './bot.mjs';
const tried = new Map(), nights = +(process.env.NIGHTS || 4);
for (let i = 1; i <= nights; i++) test(`night ${i}: from the first press to the last`, () => { const b = makeBot(tried, i); b.night({ save: i % 3 === 0 }); assert.ok(b.S.game.store.get('hour_done')); assert.equal(b.S.game.errors.length, 0, b.S.game.errors[0]); assert.deepEqual(b.log.filter(l => /could not|gave up/.test(l)), []); assert.ok(b.S.game.saves.latest().label, 'a place was kept'); });
test('the ride, and STOP, or not', () => { for (let i = 1; i <= nights; i++) { const b = makeBot(tried, 100 + i); b.night({ from: 'stop' }); } assert.ok([...tried.keys()].some(k => /^iggy_teddy#.*\.stop$/.test(k))); });
