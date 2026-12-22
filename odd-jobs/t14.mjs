import { makeEnv, loadGame } from './dom.mjs';
const touch = process.argv.includes('--touch');
const env = makeEnv(touch ? { touch: true, w: 390, h: 844 } : {});
const errs = []; const oj = loadGame(env, '/home/user/oddjobs/index.html');
const step = (n, l) => { try { env.frames(n); } catch (e) { errs.push(l + ': ' + e.stack.split('\n').slice(0, 6).join(' | ')); } };
step(5); env.el('tNew').onclick(); oj.skipTalk(); step(60, 'start');
const W = env.g.window, X = W.__oj14, log = console.log;
log('P14', JSON.stringify(X.P14), 'rigs built', X.RIG15.built);
const sh = { vertexShader: X.toonLib.vertexShader, fragmentShader: X.toonLib.fragmentShader }; X.patchToon14(sh);
const need = ['varying vec3 vW14', 'vW14 = w14.xyz', 'w14 = modelMatrix * w14'], needF = ['float h14', 'float n14', 'GRASS14', 'ASPHALT14', 'ao14', 'rim14', '#include <opaque_fragment>', 'inverseTransformDirection'];
log('vs ok', need.every(k => sh.vertexShader.includes(k)), 'fs ok', needF.every(k => sh.fragmentShader.includes(k)));
// the injected blocks must come after their dependencies
const f = sh.fragmentShader; log('order ok', f.indexOf('float n14') > f.indexOf('#include <common>') && f.indexOf('GRASS14') > f.indexOf('#include <color_fragment>') && f.indexOf('ao14') > f.indexOf('vec3 outgoingLight') && f.indexOf('ao14') < f.indexOf('#include <opaque_fragment>'));
const v = sh.vertexShader; log('vs order ok', v.indexOf('vW14 = w14') > v.indexOf('#include <project_vertex>'));
log('outline cap', X.OUTLINE_MAT.vertexShader.includes('2.6'), 'thick', X.OUTLINE_MAT.uniforms.thick.value, 'ramp', X.TOON_RAMP.image.width);
// the player rig is the new one
let sc = W.__oj.world; while (sc.parent) sc = sc.parent; let p = 0; sc.traverse(o => { if (o.userData && o.userData.rig15) p++; }); log('rig15 roots in scene', p);
// a bevel geometry is sane: 24 verts, 44 tris, all normals unit
const g = X.bevGeo14(2, 1, 4, 0.2); const n = g.attributes.normal; let bad = 0; for (let i = 0; i < n.count; i++) { const l = Math.hypot(n.getX(i), n.getY(i), n.getZ(i)); if (Math.abs(l - 1) > 1e-4) bad++; }
log('bev verts', g.attributes.position.count, 'tris', g.index.count / 3, 'bad normals', bad);
// walk around, drive, so rigs animate
env.key('KeyW'); step(60, 'walk'); env.key('KeyW', false);
const pc = W.__oj12.car(); oj.tp(pc.x + 2, pc.z); step(2); oj.enter(); step(30, 'enter'); env.key('KeyW'); step(120, 'drive'); env.key('KeyW', false); step(30);
log(errs.length ? 'ERRORS\n' + errs.join('\n') : 'NO ERRORS');
