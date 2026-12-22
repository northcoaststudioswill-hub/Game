import { makeEnv, loadGame } from './dom.mjs';
const touch = process.argv.includes('--touch');
const env = makeEnv(touch ? { touch: true, w: 390, h: 844 } : {});
const errs = []; const oj = loadGame(env, '/home/user/oddjobs/index.html');
const step = (n, l) => { try { env.frames(n); } catch (e) { errs.push(l + ': ' + e.message.slice(0, 300)); } };
step(5); env.el('tNew').onclick(); oj.skipTalk(); step(60, 'start');
const W = env.g.window, X = W.__oj15, log = console.log;
// angle wrap never hangs and stays in range
const t0 = Date.now(); const a = [Infinity, -Infinity, NaN, 1e12, -7, 3.2, Math.PI].map(X.angWrap);
log('angWrap', a.map(v => v.toFixed(3)).join(','), 'ms', Date.now() - t0, 'inrange', a.every(v => v >= -Math.PI - 1e-9 && v <= Math.PI + 1e-9));
// NaN car is put back
const c = W.__oj.car; c.x = NaN; c.vx = NaN; step(3, 'nan car');
log('car after NaN', Number.isFinite(c.x), Number.isFinite(c.vx), 'errs caught', errs.length); errs.length = 0;
// camera NaN recovers
W.__oj.camera.position.x = NaN; step(2, 'nan cam'); log('cam ok', Number.isFinite(W.__oj.camera.position.x)); errs.length = 0;
// a broken system is caught and the frame still renders
const r0 = W.__oj.renderer.calls; const tr = W.__oj.TRAFFIC; const save = tr[0] && tr[0].x; if (tr[0]) Object.defineProperty(tr[0], 'x', { get() { throw new Error('boom'); }, set() { }, configurable: true });
step(2, 'boom'); log('rendered through error', W.__oj.renderer.calls > r0, 'caught', errs.length > 0); if (tr[0]) { delete tr[0].x; tr[0].x = save; } errs.length = 0;
step(30, 'after');
// shader fallback flips when a toon program reports a failed compile
W.__oj.renderer.info.programs = [{ name: 'MeshToonMaterial', diagnostics: { runnable: false } }];
X.shaderCheck15(); log('toon fallback', X.SH15.off);
step(30, 'after fallback');
log(errs.length ? 'ERRORS\n' + errs.join('\n') : 'NO ERRORS');
