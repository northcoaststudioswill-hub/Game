// TWO THINGS NOBODY POINTS TO (Kit). finds.js calls this. They are not counted anywhere and nobody asks for them.
// THE DEN, behind the hole one is too fat for with the bell on: the small ones have drawn the town on the wall in chalk. It is never finished: whoever he has spoken to, every letter, the evening song and every light that is back is in it the next time.
//   And he himself, as nobody else has drawn him: a black ball with two eyes, and his bell lies beside him.
// THE NEST in the cliff, from which one sees everything: a little hand bell on a crooked post. Whoever rings it hears the town answer, gong after gong, from near to far. And when it has gone quiet, one more, very far away, behind the shut gate.
//   'town:answer' { i, n, pos } each gong as it answers · 'town:her' { pos } the last one, only as long as words.js misses somebody
import * as THREE from 'three';
import { MISSED } from './words.js';
import { DOORS } from './state.js';
import { part, merge, cyl, sph, charMaterial } from '../chars/build.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2;

// ---- chalk
const C = { white: '#fff3e2', sea: '#8fd6c4', red: '#ff7d66', gold: '#ffd257', plum: '#c79ac8', blue: '#8fb4e8', dark: '#1b1026' };
function chalk(c, seed = 5) {
  let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const line = (pts, col = C.white, w = 4) => { for (let k = 0; k < 2; k++) { c.strokeStyle = col; c.globalAlpha = k ? .45 : .85; c.lineWidth = w * (k ? 1.7 : 1); c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], i) => { const a = x + (r() - .5) * 2.6, b = y + (r() - .5) * 2.6; i ? c.lineTo(a, b) : c.moveTo(a, b); }); c.stroke(); } c.globalAlpha = 1; };
  const oval = (x, y, rx, ry, col, w, from = 0, to = TAU) => { const p = [], n = 18; for (let i = 0; i <= n; i++) { const a = from + (to - from) * i / n; p.push([x + Math.cos(a) * rx, y + Math.sin(a) * ry]); } line(p, col, w); };
  const fill = (x, y, rx, ry, col, a = .8) => { c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); c.globalAlpha = 1; }, rub = (x, y, w, h, col, n = 9) => { for (let i = 0; i < n; i++) line([[x + w * i / n, y], [x + w * (i + .7) / n, y + h]], col, 3); };
  return { line, oval, fill, rub, r };
}
const eyes = (k, x, y, g = 6, col = C.white, r = 3.4) => { k.fill(x - g, y, r, r * 1.5, col, 1); k.fill(x + g, y, r, r * 1.5, col, 1); };
// the seven as a child sees them; x, y = where they stand
const WHO = {
  hermit: (k, x, y) => { k.oval(x, y - 24, 30, 22, C.red, 5); k.line([[x - 28, y - 30], [x - 50, y - 54], [x - 40, y - 66]], C.red, 5); k.line([[x + 28, y - 30], [x + 50, y - 54], [x + 40, y - 66]], C.red, 5); for (const d of [-9, 9]) { k.line([[x + d, y - 44], [x + d * 1.3, y - 62]], C.red, 4); k.fill(x + d * 1.3, y - 66, 5, 6, C.white, 1); } k.oval(x, y - 19, 9, 5, C.white, 3, .2, 2.9); },
  bru: (k, x, y) => { k.oval(x, y - 34, 24, 34, C.gold, 5); k.line([[x - 14, y - 30], [x + 14, y - 30], [x + 12, y - 6], [x - 12, y - 6], [x - 14, y - 30]], C.white, 4); eyes(k, x, y - 48); k.line([[x + 26, y - 4], [x + 40, y - 88]], C.plum, 4); k.oval(x + 42, y - 98, 9, 13, C.plum, 4); },
  pim: (k, x, y) => { k.oval(x, y - 20, 12, 18, C.sea, 4); eyes(k, x, y - 26, 4, C.white, 2.6); k.line([[x - 24, y - 40], [x + 24, y - 40], [x + 2, y - 64], [x - 24, y - 40]], C.red, 5); },
  odd: (k, x, y) => { k.line([[x, y], [x + 2, y - 40], [x + 14, y - 66], [x + 2, y - 84], [x - 12, y - 76]], C.blue, 8); eyes(k, x - 2, y - 76, 5, C.white, 2.8); k.line([[x + 12, y - 58], [x + 26, y - 36]], C.white, 2.5); k.oval(x + 28, y - 26, 9, 9, C.gold, 4); k.line([[x + 28, y - 26], [x + 22, y - 22]], C.gold, 3); },
  marl: (k, x, y) => { k.line([[x, y], [x, y - 62]], C.blue, 12); k.line([[x - 56, y - 50], [x + 56, y - 56]], C.gold, 5); k.oval(x - 62, y - 49, 10, 6, C.gold, 4); k.oval(x, y - 74, 13, 13, C.sea, 5); eyes(k, x, y - 74, 5, C.white, 2.8); },
  quill: (k, x, y) => { for (const d of [-5, 6]) k.line([[x + d, y], [x + d, y - 44]], C.white, 3.5); k.oval(x, y - 60, 16, 18, C.plum, 5); k.line([[x - 4, y - 78], [x - 4, y - 100]], C.plum, 5); eyes(k, x - 4, y - 104, 5, C.white, 2.8); k.line([[x + 4, y - 102], [x + 24, y - 98]], C.gold, 5); k.line([[x + 12, y - 60], [x + 32, y - 52], [x + 30, y - 38], [x + 10, y - 44], [x + 12, y - 60]], C.white, 3); },
  nod: (k, x, y) => { k.oval(x, y, 36, 46, C.plum, 6, Math.PI, TAU); k.line([[x - 36, y], [x + 36, y]], C.plum, 5); k.line([[x - 14, y - 28], [x - 6, y - 26]], C.white, 3.5); k.line([[x + 6, y - 26], [x + 14, y - 28]], C.white, 3.5); k.oval(x + 34, y - 26, 10, 7, C.gold, 4); k.oval(x + 32, y - 26, 4, 3, C.gold, 3); },
};
export function draw(cv, T) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height, k = chalk(c), G0 = H - 44; c.clearRect(0, 0, W, H);
  // somebody has painted the wall dark for it, as high as they could reach
  c.fillStyle = '#2c1c3f'; c.globalAlpha = .93; c.beginPath(); for (let i = 0; i <= 52; i++) c.lineTo(8 + (W - 16) * i / 52, 5 + k.r() * 9 + Math.sin(i * .5) * 3); for (let i = 52; i >= 0; i--) c.lineTo(8 + (W - 16) * i / 52, H - 4 - k.r() * 8); c.fill(); c.globalAlpha = .10; for (let i = 0; i < 26; i++) { c.fillStyle = i % 2 ? '#fff3e2' : '#120a1c'; c.beginPath(); c.ellipse(k.r() * W, k.r() * H, 60 + k.r() * 90, 6 + k.r() * 16, k.r() - .5, 0, TAU); c.fill(); } c.globalAlpha = 1;
  // the sea where they remember it from: above
  for (const [y, col] of [[26, C.sea], [40, C.blue]]) { const p = []; for (let i = 0; i <= 60; i++) p.push([W * i / 60, y + Math.sin(i * .9) * 7]); k.line(p, col, 5); } k.line([[0, G0 + 8], [W * .4, G0 + 3], [W, G0 + 9]], C.white, 5);
  // the town, the tower with its hat too big
  const house = (x, w, h, lit) => { k.line([[x, G0], [x, G0 - h], [x + w / 2, G0 - h - w * .55], [x + w, G0 - h], [x + w, G0]], C.white, 4); k.line([[x - 4, G0 - h], [x + w / 2, G0 - h - w * .6], [x + w + 4, G0 - h]], C.red, 5); k.oval(x + w * .5, G0 - h * .6, 7, 8, lit ? C.gold : C.plum, 3); if (lit) k.fill(x + w * .5, G0 - h * .6, 7, 8, C.gold, .95); };
  [[40, 54, 60], [112, 46, 84], [172, 58, 52], [690, 52, 70], [756, 60, 54], [932, 52, 78]].forEach(([x, w, h], i) => house(x, w, h, i < DOORS.length && T.done(DOORS[i])));
  const X = 610; k.line([[X - 26, G0], [X - 22, G0 - 190], [X + 22, G0 - 190], [X + 26, G0]], C.white, 5); k.line([[X - 46, G0 - 186], [X - 38, G0 - 236], [X - 8, G0 - 262], [X + 26, G0 - 240], [X + 50, G0 - 196], [X - 46, G0 - 186]], C.gold, 7); k.oval(X, G0 - 150, 14, 14, C.white, 4); k.line([[X - 7, G0 - 153], [X, G0 - 150], [X + 3, G0 - 160]], T.done('clock') ? C.gold : C.white, 3);
  // she who is missing: only dotted, on the tower
  if (MISSED.who) for (const [f, n, col] of [[a => [X + 70 + Math.cos(a) * 11, G0 - 226 + Math.sin(a) * 12], 9, C.white], [a => [X + 70 + Math.cos(a) * 17, G0 - 192 + Math.sin(a) * 22], 13, C.white]]) for (let i = 0; i < n; i++) { const p = f(i / n * TAU); k.line([p, [p[0] + 3, p[1] + 2]], col, 3.4); }
  // what he has found
  for (let i = 0, n = T.count('letter'); i < n; i++) { const x = 60 + i * 52 + (i % 3) * 9, y = 78 + (i * 37 % 46); k.line([[x, y], [x + 24, y - 5], [x + 27, y + 11], [x + 3, y + 16], [x, y]], C.white, 3); k.line([[x, y], [x + 14, y + 7], [x + 24, y - 5]], C.red, 2.5); }
  if (T.found('song')) for (let i = 0; i < 7; i++) { const a = -2.7 + i * .42; k.oval(X + Math.cos(a) * 96, G0 - 220 + Math.sin(a) * 66, 7, 7, C.gold, 3.5); k.line([[X + Math.cos(a) * 58, G0 - 220 + Math.sin(a) * 40], [X + Math.cos(a) * 82, G0 - 220 + Math.sin(a) * 57]], C.gold, 2.5); }
  // the three who drew it, hand in hand; whoever is not found yet is only an outline
  [[C.sea, 'small1'], [C.gold, 'small2'], [C.plum, 'small3']].forEach(([col, id], i) => { const x = 806 + i * 44, y = G0 - 2, on = T.found(id); k.oval(x, y - 16, 10, 15, on ? col : C.white, on ? 5 : 1.6); k.oval(x, y - 36, 9, 9, on ? col : C.white, on ? 4 : 1.6); if (on) { eyes(k, x, y - 36, 3.6, C.white, 2.2); k.line([[x + 10, y - 20], [x + 32, y - 20]], col, 3); } });
  Object.entries({ hermit: 318, bru: 420, pim: 488, odd: 545, marl: 700, quill: 262, nod: 992 }).forEach(([id, x]) => { if (T.met(id)) WHO[id](k, id === 'nod' ? W - 42 : x, G0 + (id === 'marl' ? 26 : 0)); });
  // and he. No bell on
  { const x = 378, y = G0 + 14; k.fill(x, y - 14, 17, 17, '#0d0716', 1); k.oval(x, y - 14, 17, 17, C.white, 3); eyes(k, x, y - 16, 6, C.white, 3.4); k.line([[x + 28, y + 2], [x + 32, y - 18], [x + 44, y - 26], [x + 56, y - 18], [x + 60, y + 2], [x + 28, y + 2]], C.gold, 5); k.line([[x + 44, y - 26], [x + 40, y - 38]], C.red, 4); }
}

export default function secrets(K, G, P) {
  const T = G.town, root = new THREE.Group(), out = {}; root.name = 'secrets';
  // ---- the den
  const D = P.DEN; let cv = null, tex = null, was = '', lamp = null, jar = null; const inDen = p => p.x > D.x0 && p.x < D.x1 && p.z > D.z0 && p.z < D.z1 && p.y > D.floor - 1 && p.y < D.ceil; const sign = () => ['small1', 'small2', 'small3', 'song'].map(T.found).join() + T.count('letter') + DOORS.map(T.done).join() + Object.keys(WHO).map(w => T.met(w) ? 1 : 0).join('');
  if (D) { try { cv = document.createElement('canvas'); cv.width = 1040; cv.height = 372; tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; } catch { cv = null; } const w = D.z1 - D.z0 - .5, wall = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 372 / 1040).rotateY(Math.PI / 2), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: .92, polygonOffset: true, polygonOffsetFactor: -2 })); wall.position.set(D.x0 + .04, D.floor + .2 + w * 372 / 2080, (D.z0 + D.z1) / 2); root.add(wall);
    jar = new THREE.Mesh(new THREE.SphereGeometry(.17, 12, 9).scale(1, 1.2, 1), new THREE.MeshBasicMaterial({ color: 0xffc871 })); jar.position.set(D.x0 + 1.1, D.floor + .22, D.z0 + 1); const foot = new THREE.Mesh(merge([part(cyl(.2, .23, .07, 10), 0x5b3a4e, { p: [0, -.2, 0] }), part(cyl(.08, .12, .08, 8), 0x5b3a4e, { p: [0, .23, 0] })]), charMaterial(G, { rough: .7, env: .3, rim: .3 })); jar.add(foot); root.add(jar); }
  // ---- the nest
  const N = P.NEST, at = N && V(...N.pos).add(V(2.5, 1.62, 1.5)); let ans = null; if (N) { K.log([at.x + .55, N.pos[1] - .4, at.z + .3], [at.x + .42, at.y + .95, at.z + .24], .09, { mat: 'wood_dark', collide: false }); K.beam([at.x + .5, at.y + .82, at.z + .28], [at.x - .16, at.y + .9, at.z - .06], .11, .11, { mat: 'wood_dark', collide: false }); K.gong(at.x, at.y, at.z, { mount: 'none', r: .44, id: 'nest', bounce: .3, yaw: -1.1 }); }
  const all = N ? [...P.NEST.gongs, ...P.SONG, ...(P.CALLS || []), ...P.GONGS].map(g => ({ pos: V(...g.pos), d: V(...g.pos).distanceTo(at) })).sort((a, b) => a.d - b.d) : [], her = V(P.GATE.pos[0] - 20, 64, P.GATE.pos[2] - 46);
  const off = G.events.on('gong', g => { if (g.id !== 'nest' || ans && ans.t < 12) return; ans = { t: 0, i: 0, end: all.at(-1).d / 34 + .4 }; T.find('nest', 'secret'); });
  G.scene.add(root);
  Object.assign(out, { inDen, at, draw: () => { if (cv) { draw(cv, T); tex.needsUpdate = true; was = sign(); } },
    frame(dt) {
      const p = G.player.pos; if (D) { const near = Math.hypot(p.x - (D.x0 + D.x1) / 2, p.z - (D.z0 + D.z1) / 2) < 14 && Math.abs(p.y - D.floor) < 5; root.children[0].visible = jar.visible = near; if (near) { if (was !== sign()) out.draw(); lamp ||= G.art.light?.(V(D.x0 + 1.4, D.floor + .9, D.z0 + 1.6), 11, 2.2, '#ffc07a'); } else if (lamp) { lamp.off?.(); lamp = null; } if (inDen(p) && !T.found('den')) T.find('den', 'secret'); }
      if (ans) { ans.t += dt; while (ans.i < all.length && ans.t > .4 + all[ans.i].d / 34) { const g = all[ans.i]; G.fx.ringWave(g.pos, 3 + g.d * .075, 0xffe7a0, { life: .95, face: 1, width: .3 }); G.audio.sfx('pearl', { pos: g.pos, note: ans.i % 8, gain: .6 }); G.events.emit('town:answer', { i: ans.i++, n: all.length, pos: g.pos }); } if (!ans.her && MISSED.who && ans.t > ans.end + 2.6) { ans.her = true; G.fx.ringWave(her, 34, 0xffe7a0, { life: 2.6, face: 1, width: .07, alpha: .8 }); G.audio.sfx('greatbell', { gain: .16, rate: .84 }); G.events.emit('town:her', { pos: her }); } }
    },
    dispose() { off?.(); lamp?.off?.(); G.scene.remove(root); tex?.dispose(); root.traverse(o => { o.geometry?.dispose?.(); }); } });
  return out;
}
