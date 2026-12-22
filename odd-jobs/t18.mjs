import { makeEnv, loadGame } from './dom.mjs';
const touch = process.argv.includes('--touch');
const env = makeEnv(touch ? { touch: true, w: 390, h: 844 } : {});
const errs = []; const oj = loadGame(env, '/home/user/oddjobs/index.html');
const step = (n, l) => { try { env.frames(n); } catch (e) { errs.push(l + ': ' + e.message.slice(0, 300)); } };
step(5); env.el('tNew').onclick(); oj.skipTalk(); step(60, 'start');
const W = env.g.window, X = W.__oj18, log = console.log;
log('paint', X.P18.paint, 'glass', X.P18.glass, 'chrome', X.P18.chrome, 'mats', Object.keys(X.MAT18).length);
const L = W.__oj14.toonLib; const sh = { vertexShader: L.vertexShader, fragmentShader: L.fragmentShader }; W.__oj16.patchToon(sh); const f = sh.fragmentShader;
log('paint in', f.includes('PAINT18'), 'one opaque include', f.split('#include <opaque_fragment>').length - 1, 'after ao14', f.indexOf('PAINT18') > f.indexOf('ao14'), 'after normal', f.indexOf('PAINT18') > f.indexOf('#include <normal_fragment_begin>'), 'all passes', ['GRASS14', 'SIDING16', 'SHINGLE17', 'PAINT18'].every(k => f.includes(k)));
const bal = s => [...s].reduce((a, c) => a + (c === '{' ? 1 : c === '}' ? -1 : 0), 0) + ',' + [...s].reduce((a, c) => a + (c === '(' ? 1 : c === ')' ? -1 : 0), 0);
log('balance', bal(X.TOON18_FS_OPAQUE));
// player car keeps gloss after a repaint
const c = W.__oj.car; let gl = 0; c.mesh.userData.body.traverse(o => { if (o.isMesh && o.material.defines && 'PAINT18' in o.material.defines) gl++; }); log('player car painted parts', gl);
for (let i = 0; i < 6; i++) step(200, 'run ' + i);
log(errs.length ? 'ERRORS\n' + errs.join('\n') : 'NO ERRORS');
