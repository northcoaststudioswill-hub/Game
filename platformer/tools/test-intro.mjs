// The fly-by in the live loop with real keys: plays, locks control, any key skips it, second visit has none. node tools/test-intro.mjs
import { openGame } from './lib.mjs';
const g = await openGame({ level: 'mesas', w: 320, h: 180, live: true }), p = g.page, W = ms => p.waitForTimeout(ms), out = [], ok = (n, c, v) => out.push(`${c ? 'PASS' : 'FAIL'}  ${n}: ${v}`), S = () => p.evaluate(() => [G.game.state, G.cam.cinematic, G.player.speed, G.game.stats.time]);
let s = await S(), i = 0; while (s[1] !== 'intro' && i++ < 20) { await W(100); s = await S(); } ok('fly-by starts by itself', s[1] === 'intro' && s[0] === 'cutscene', s); await W(600); ok('clock is stopped', (await S())[3] < .1, (await S())[3]);
await p.keyboard.press('a'); await W(500); s = await S(); ok('any key skips it', s[0] === 'playing' && !s[1], s); await p.keyboard.down('w'); await W(700); s = await S(); await p.keyboard.up('w'); ok('and you can run', s[2] > 3, s[2].toFixed(1));
await p.evaluate(() => G.game.startLevel('mesas')); await W(400); s = await S(); ok('no fly-by the second time', s[0] === 'playing' && !s[1], s); console.log(out.join('\n'), await p.evaluate(() => G.errors.slice(0, 3))); await g.close();
