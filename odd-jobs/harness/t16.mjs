import { makeEnv, loadGame } from './dom.mjs';
const touch = process.argv.includes('--touch');
const env = makeEnv(touch ? { touch: true, w: 390, h: 844 } : {});
const errs = []; const oj = loadGame(env, '/home/user/oddjobs/index.html');
const step = (n, l) => { try { env.frames(n); } catch (e) { errs.push(l + ': ' + e.message.slice(0, 300)); } };
step(5); env.el('tNew').onclick(); oj.skipTalk(); step(60, 'start');
const W = env.g.window, X = W.__oj16, T = env.g.THREE || null, log = console.log;
log('calls', X.P16.calls, 'miss', X.P16.miss, 'walls textured', X.P16.walls, 'wall materials', X.P16.wallMats, 'win patched', X.P16.win);
const L = W.__oj14.toonLib; const sh = { vertexShader: L.vertexShader, fragmentShader: L.fragmentShader }; X.patchToon(sh);
const f = sh.fragmentShader;
log('toon16 in', f.includes('SIDING16') && f.includes('BRICK16'), 'after color', f.indexOf('SIDING16') > f.indexOf('#include <color_fragment>'), 'before normal', f.indexOf('SIDING16') < f.indexOf('#include <normal_fragment_begin>'), 'vW14 declared first', f.indexOf('varying vec3 vW14') < f.indexOf('SIDING16'), 'h14 first', f.indexOf('float h14') < f.indexOf('SIDING16'));
// window patch on the real lambert source
const lam = W.__oj14.toonLib && env.g.__THREE_LIB;
const ws = { vertexShader: W.__oj16lam.vs, fragmentShader: W.__oj16lam.fs }; X.patchWin16(ws);
log('win vs', ws.vertexShader.includes('vLP16 = position'), 'win fs', ws.fragmentShader.includes('bar16') && ws.fragmentShader.includes('#include <opaque_fragment>') && ws.fragmentShader.indexOf('bar16') > ws.fragmentShader.indexOf('vec3 outgoingLight'));
// brace balance of injected code
const bal = s => [...s].reduce((a, c) => a + (c === '{' ? 1 : c === '}' ? -1 : 0), 0) + ',' + [...s].reduce((a, c) => a + (c === '(' ? 1 : c === ')' ? -1 : 0), 0);
log('balance toon16', bal(X.TOON16_FS_COLOR), 'win', bal(ws.fragmentShader.slice(ws.fragmentShader.indexOf('{ vec2 p16'), ws.fragmentShader.indexOf('#include <opaque_fragment>'))));
W.__oj.renderer.info.programs = [{ name: 'MeshLambertMaterial', diagnostics: { runnable: false } }]; W.__oj15.shaderCheck15(); log('win fallback', X.P16.winOff);
for (let i = 0; i < 6; i++) { step(200, 'run ' + i); }
log(errs.length ? 'ERRORS\n' + errs.join('\n') : 'NO ERRORS');
