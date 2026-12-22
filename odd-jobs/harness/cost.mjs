import { makeEnv, loadGame } from './dom.mjs';
const env = makeEnv({ touch: true }); const oj = loadGame(env, 'x'); env.frames(5); env.el('tNew').onclick(); oj.skipTalk(); env.frames(200);
const out = []; for (const [n, x, z] of [['garage', -212, -9], ['market', -5, -10], ['dogpark', 290, -30], ['lanes', -270, -99], ['podcast', -270, 81], ['tribunal', -150, 149], ['house', 115, 10]]) { oj.tp(x, z); env.frames(60); out.push(n + ' ' + oj.renderer.info.render.calls + '/' + Math.round(oj.renderer.info.render.triangles / 1000) + 'k'); }
console.log(process.env.OJ_HTML.split('/').pop(), out.join('  '));
