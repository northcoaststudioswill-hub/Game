import { makeEnv, loadGame } from './dom.mjs';
const touch = process.argv.includes('--touch');
const env = makeEnv(touch ? { touch: true, w: 390, h: 844 } : {});
const errs = []; const oj = loadGame(env, '/home/user/oddjobs/index.html');
const step = (n, l) => { try { env.frames(n); } catch (e) { errs.push(l + ': ' + e.stack.split('\n').slice(0, 5).join(' | ')); } };
step(5); env.el('tNew').onclick(); oj.skipTalk(); step(60);
const W = env.g.window, O = W.__oj, X = W.__oj12; let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const keys = ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'Space']; const down = new Set(); let nan = 0, stuck = 0;
const spots = [[-212, -9], [0, 0], [120, 40], [-160, 120], [250, -100], [170, 200], [-60, 90]];
for (let i = 0; i < (+process.env.N || 300); i++) {
  for (const k of keys) { const want = R() < (k === 'KeyW' ? 0.6 : 0.25); if (want && !down.has(k)) { env.key(k); down.add(k); } else if (!want && down.has(k)) { env.key(k, false); down.delete(k); } }
  if (R() < 0.08) { const s = spots[(R() * spots.length) | 0]; oj.tp(s[0], s[1]); }
  if (R() < 0.1) { try { oj.enter(); } catch (e) { errs.push('enter ' + e.message); } }
  if (R() < 0.05) { try { W.__oj10 && W.__oj10.exit && W.__oj10.exit(); } catch (e) { } }
  if (R() < 0.06) oj.S.time = R() * 24;
  if (R() < 0.04) { try { O.chaosRaw(60 + R() * 60); } catch (e) { } }
  oj.skipTalk();
  step(20, 'fuzz ' + i);
  const c = X.car(); if (!isFinite(c.x) || !isFinite(c.z) || !isFinite(oj.P.x)) nan++;
  if (!isFinite(X.cam.position.x) || !isFinite(X.cam.fov)) nan++;
}
console.log('frames', (+process.env.N || 300) * 20, 'nan', nan, 'skids', X.P12.skidI, 'fov', X.cam.fov.toFixed(1), 'mode', oj.mode);
console.log(errs.length ? 'ERRORS\n' + errs.slice(0, 8).join('\n') : 'NO ERRORS');
