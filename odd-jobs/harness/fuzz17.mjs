// menus, talk, photo and car entry mashed at random; flags any state the player could get stuck in
import { makeEnv, loadGame } from './dom.mjs';
const touch = process.argv.includes('--touch');
const env = makeEnv(touch ? { touch: true, w: 390, h: 844 } : {});
const errs = []; const oj = loadGame(env, '/home/user/oddjobs/index.html');
const step = (n, l) => { try { env.frames(n); } catch (e) { errs.push(l + ': ' + e.message.slice(0, 260)); } };
step(5); env.el('tNew').onclick(); step(10);
const W = env.g.window; let seed = +process.env.SEED || 11; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const tap = k => { env.key(k); step(1, 'key ' + k); env.key(k, false); };
const keys = ['Escape', 'KeyM', 'KeyL', 'KeyP', 'KeyE', 'KeyC', 'KeyH', 'Tab', 'Enter', 'KeyE', 'KeyE'];
const btns = ['mRes', 'mMap', 'mProg', 'pB', 'mLedger', 'mPhoto', 'mSet', 'mCtl', 'mAbort', 'sQ'];
const hidden = id => env.el(id).classList.contains('hide');
let talkRun = 0, maxTalk = 0, bad = {}, modes = {};
const flag = k => bad[k] = (bad[k] || 0) + 1;
const N = +process.env.N || 1500;
for (let i = 0; i < N; i++) {
  const r = R();
  if (r < 0.45) tap(keys[(R() * keys.length) | 0]);
  else if (r < 0.6) { const b = env.el(btns[(R() * btns.length) | 0]); if (b.onclick && !hidden('panel')) { if (b.id === 'mQuit') continue; try { b.onclick(); } catch (e) { errs.push('btn ' + b.id + ': ' + e.message.slice(0, 200)); } } }
  else if (r < 0.7) { try { oj.enter(); } catch (e) { } }
  else if (r < 0.75) { const s = [[-212, -9], [-103, 15], [-186, 13], [-104, 104], [0, 0]][(R() * 5) | 0]; oj.tp(s[0], s[1]); }
  else { env.key('KeyW'); step(8, 'drive'); env.key('KeyW', false); }
  step(4, 'tick ' + i);
  const m = oj.mode; modes[m] = (modes[m] || 0) + 1;
  if (m === 'talk') { talkRun++; maxTalk = Math.max(maxTalk, talkRun); } else talkRun = 0;
  if (m === 'menu' && hidden('panel')) flag('menu mode with no panel');
  if (m === 'play' && !hidden('panel')) flag('panel open during play');
  if (m === 'play' && !hidden('photo')) flag('photo overlay during play');
  if (m === 'talk' && hidden('talk')) flag('talk mode with no talk box');
}
// after all that, can we always get back to play by pressing Escape / E a few times?
let back = false; for (let k = 0; k < 40 && !back; k++) { tap(oj.mode === 'talk' ? 'KeyE' : oj.mode === 'photo' ? 'KeyP' : 'Escape'); step(3); back = oj.mode === 'play'; }
console.log('steps', N, 'modes', JSON.stringify(modes), 'longest talk run', maxTalk, 'back to play', back, 'stuck flags', JSON.stringify(bad));
console.log(errs.length ? 'ERRORS\n' + errs.slice(0, 8).join('\n') : 'NO ERRORS');
