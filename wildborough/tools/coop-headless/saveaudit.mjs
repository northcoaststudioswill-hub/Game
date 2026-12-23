// Open a save made by an older version (a JSON file of game.state) in this one, as "Continue" would, and live with it for a week.
// node --import ./reg.mjs saveaudit.mjs old.json
import fs from 'node:fs';
import { boot } from './sim.mjs';
const S = await boot({}), g = S.g, { save, SAVE_VERSION, createState } = await import('../../src/core/state.js'), old = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), before = JSON.parse(JSON.stringify(old));
S.step(30); S.press(0, 'a'); S.step(20); S.press(1, 'a'); S.step(20); g.state = old; save.write(old); g.title.choose('continue'); S.step(120); const e = () => g.playtest.errors.length + S.errors.length, e0 = e(); S.hookSystems();
console.log('opened: day', g.state.day, 'version', old.version, SAVE_VERSION, 'players', g.players.filter(Boolean).length, 'errors', e0);
const keep = ['funds', 'reputation', 'story']; for (const k of keep) if (JSON.stringify(g.state[k]) !== JSON.stringify(before[k])) console.log('  changed on opening:', k, before[k], '→', g.state[k]);
const f0 = before.npcs || {}; let lost = 0; for (const id in f0) if (f0[id].friendship && f0[id].friendship[0] > g.npcs.rec(id).friendship[0] + 0.01) lost++; console.log('friendships lost', lost);
for (let d = 0; d < 8; d++) { for (const h of [9, 12.3, 16.5, 21]) { g.state.hour = h; S.place(0, [8, 34, -14, 30][Math.floor(h) % 4], [24, 30, 46, 113][Math.floor(h) % 4]); S.place(1, 10, 26); S.step(110); } g.state.day++; g.state.hour = 8; g.bus.emit('newDay', g.state.day); }
for (const n of g.npcs.list.slice(0, 14)) { n.talkingTo = null; const p = g.players[0]; if (!n.visible) continue; g.dialogue.open(p, n); S.step(3); if (p.dialog) { p.dialog = null; } n.talkingTo = null; } g.device.toggle && g.device.toggle(g.players[0]); S.step(20); g.saveNow(true); const again = save.read(); console.log('a week later: day', g.state.day, 'errors', e(), 'saves and reads back', !!again && again.day === g.state.day, 'bytes', JSON.stringify(g.state).length);
for (const x of [...g.playtest.errors, ...S.errors].slice(0, 5)) console.log('  ', JSON.stringify(x).slice(0, 400)); process.exit();
