import { makeEnv, loadGame } from './dom.mjs';
const env = makeEnv({});
const oj = loadGame(env, '/home/user/oddjobs/odd-jobs/index.html');
env.frames(5); env.el('tNew').onclick(); oj.skipTalk(); env.frames(30);
const W = env.g.window;
// named shop labels: find sprites / userData names in the world
const seen = [];
oj.world.traverse(o => { const u = o.userData || {}; for (const k of ['shop', 'shopName', 'name20', 'sign', 'label', 'title', 'nm']) if (typeof u[k] === 'string') seen.push(k + ':' + u[k] + '@' + Math.round(o.position.x) + ',' + Math.round(o.position.z)); });
console.log(seen.slice(0, 80).join(' | '));
console.log('T20 keys', Object.keys(W.__oj20 || {}));
const T = W.__oj20 && (W.__oj20.T20 || W.__oj20); if (T && T.lots) console.log('lots', T.lots.length, JSON.stringify(T.lots.filter(l => l.park || l.name || l.shop).slice(0, 40)));
console.log('oj7', Object.keys(W.__oj7 || {}), 'oj9r', Object.keys(W.__oj9r || {}));
