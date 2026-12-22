import { makeEnv, loadGame } from './dom.mjs';
const env = makeEnv({});
const oj = loadGame(env, '/home/user/oddjobs/odd-jobs/index.html');
env.frames(5); env.el('tNew').onclick(); oj.skipTalk(); env.frames(30);
const W = env.g.window;
const sites = { lamp: [-5, 25, 30, 26], gutter: [-5, -27, 30, 26], hoa: [-133, 149, 30, 26], pod: [-289, 81, 30, 26], dog: [300, -49, 40, 30], s1: [-289, -99, 30, 26], s2: [-33, 109, 30, 26], s3: [-33, -107, 30, 26], s4: [199, 197, 30, 26], s5: [-52, -129, 40, 30] };
const pts = []; const seen = new Set();
const walk = (o, path, depth) => { if (!o || typeof o !== 'object' || depth > 7 || seen.has(o)) return; seen.add(o); if (o.isObject3D || o.isMaterial || o.isBufferGeometry) return;
  if (Array.isArray(o)) { if (o.length >= 2 && o.length <= 4 && o.every(v => typeof v === 'number')) pts.push([o[0], o[1], path]); o.forEach((v, i) => walk(v, path + '[' + i + ']', depth + 1)); return; }
  if (typeof o.x === 'number' && typeof o.z === 'number') pts.push([o.x, o.z, path]);
  for (const k of Object.keys(o)) { try { walk(o[k], path + '.' + k, depth + 1); } catch (e) { } } };
walk(oj.LV, 'LV', 0); walk(oj.GIGS, 'GIGS', 0); walk(oj.RACES, 'RACES', 0); walk(oj.RAMPS, 'RAMPS', 0); walk(oj.EGGS5, 'EGGS', 0); walk(oj.VIG, 'VIG', 0); walk(oj.CARDS, 'CARDS', 0); walk(oj.DRONES, 'DRONES', 0); walk(oj.GAGS, 'GAGS', 0);
const props = oj.PROPS.map(p => [p.x, p.z, 'PROP ' + p.type]);
console.log('pts', pts.length);
for (const [n, [cx, cz, w, d]] of Object.entries(sites)) { const m = 4; const hit = pts.concat(props).filter(p => p[0] > cx - w / 2 - m && p[0] < cx + w / 2 + m && p[1] > cz - d / 2 - m && p[1] < cz + d / 2 + m);
  console.log(n, 'h', [0, 1, 2, 3, 4].map(i => (W.__oj21 && W.__oj21.gH21 ? W.__oj21.gH21(cx + (i - 2) * w / 4, cz) : NaN).toFixed ? (W.__oj21.gH21(cx + (i - 2) * w / 4, cz)).toFixed(2) : '?').join(','), 'hits', hit.length, hit.slice(0, 6).map(h => h[2] + '@' + h[0] + ',' + h[1]).join(' ; ')); }
console.log(Object.keys(W.__oj21 || {}));
