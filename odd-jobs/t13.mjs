import { makeEnv, loadGame } from './dom.mjs';
const touch = process.argv.includes('--touch');
const env = makeEnv(touch ? { touch: true, w: 390, h: 844 } : {});
const errs = []; const oj = loadGame(env, '/home/user/oddjobs/index.html');
const step = (n, l) => { try { env.frames(n); } catch (e) { errs.push(l + ': ' + e.stack.split('\n').slice(0, 6).join(' | ')); } };
step(5); env.el('tNew').onclick(); oj.skipTalk(); step(60);
const W = env.g.window, X = W.__oj13.P13, T = W.__oj.TRAFFIC || [], log = console.log;
log('lake hooked', X.lake, 'lakeT', X.lakeT.value.toFixed(1));
// stand on foot in front of a traffic car
const c = T[0]; if (c) { const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw); oj.tp(c.x + fx * 6, c.z + fz * 6); step(30, 'stand'); log('yields', X.yields, 'car speed', Math.hypot(c.vx, c.vz).toFixed(1)); step(400, 'wait'); log('moves on after wait', Math.hypot(c.vx, c.vz).toFixed(1)); }
const pc = W.__oj12.car(); log('tail13', !!pc.mesh.userData.tail13);
oj.tp(pc.x + 2, pc.z); step(2); oj.enter(); step(30); env.key('KeyW'); step(20, 'go'); env.key('KeyW', false); env.key('KeyS'); step(15, 'brake'); log('brake glow', pc.mesh.userData.tail13.emissiveIntensity.toFixed(2)); env.key('KeyS', false);
log(errs.length ? 'ERRORS\n' + errs.join('\n') : 'NO ERRORS');
