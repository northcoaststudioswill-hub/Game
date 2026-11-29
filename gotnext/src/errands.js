// GOT NEXT — 0.33: errands. Sal and Aaron have small jobs on the Block for HC and Respect: run a plate to somebody, find a ball
// that went over the fence, hand out flyers. Three a day from each of them. Fast work pays a little more.
'use strict';
const ERR_GIVERS = { sal: { n: 'SOY DOG SAL', x: 10.2, z: -2.6, item: 'a soy dog' }, erin: { n: 'AARON', x: 7.6, z: -9.4, item: 'a farm smoothie' } };
const ERR_PER_DAY = 3;
const ERR_PAY = { deliver: [70, 8], ball: [90, 10], flyers: [110, 12] };
function errDay() { const E = S.errands || (S.errands = { day: '', n: {}, cur: null }), t = dayKey(); if (E.day !== t) { E.day = t; E.n = {}; } return E; }
function errLeft(g) { const E = errDay(); return ERR_PER_DAY - (E.n[g] || 0); }
// the job button inside each stand's dialog
function errOffer(g) {
  const E = errDay(), G = ERR_GIVERS[g], left = errLeft(g);
  if (E.cur) return [E.cur.g === g ? 'HOW\'S THAT JOB?' : 'ON A JOB ALREADY', () => { uiClose(); toast(E.cur.title, E.cur.hint); }, 'alt'];
  return [left > 0 ? `GOT ANY WORK? (${left} left today)` : 'NO MORE WORK TODAY', () => { uiClose(); errStart(g); }, '', left <= 0];
}
function errStart(g) {
  if (!W || W.kind !== 'hub') return; const E = errDay(), G = ERR_GIVERS[g], kinds = ['deliver', 'ball', 'flyers'], k = kinds[((E.n[g] || 0) + (g === 'erin' ? 1 : 0)) % 3];
  const cast = (W.npcs || []).filter(n => n.cast && n.name && n.name !== G.n && n.name !== 'AARON' && Math.hypot(n.x - G.x, n.z - G.z) > 6);
  const J = { g, k, t0: W.t, par: k === 'deliver' ? 40 : k === 'ball' ? 55 : 70, got: false, seen: [] };
  if (k === 'deliver' && cast.length) { const to = pick(cast); J.to = to.name; J.title = 'RUN IT TO ' + to.name; J.hint = `${G.n} needs ${G.item} taken to ${to.name}. Walk up and hand it over.`; }
  else if (k === 'flyers' || (k === 'deliver' && !cast.length)) { J.k = 'flyers'; J.title = 'HAND OUT FLYERS'; J.hint = `${G.n}'s flyers: walk up to 3 different people on the Block (get close).`; J.par = 70; }
  else { const p = errBallSpot(); J.bx = p[0]; J.bz = p[1]; J.title = 'FIND THE BALL'; J.hint = `A ball went over the fence somewhere on the Block. Find it (look for the light) and bring it back to ${G.n}.`; }
  E.cur = J; save(); errMark(); sfx('ui'); toast(J.title, J.hint);
}
// somewhere open on the Block, not inside anything and not right on top of you
function errBallSpot() {
  const B = W.bounds || [-14, 14, -10.5, 11];
  for (let i = 0; i < 200; i++) { const x = rnd(B[0] + 1.5, B[1] - 1.5), z = rnd(B[2] + 1.5, B[3] - 1.5); if (Math.hypot(x - W.me.x, z - W.me.z) < 8) continue; if ((W.solids || []).some(s => x > s[0] - 0.6 && x < s[1] + 0.6 && z > s[2] - 0.6 && z < s[3] + 0.6)) continue; return [x, z]; }
  return [0, 0];
}
// the marker: a column of light over where you are going (and a ball on the ground for a lost ball)
function errMark() {
  if (W && W.errM) { scene.remove(W.errM); W.errM = null; } const J = S.errands && S.errands.cur; if (!W || W.kind !== 'hub' || !J) return;
  const g = new THREE.Group(), m = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 7, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xffc531, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide })); m.position.y = 3.5; g.add(m);
  if (J.k === 'ball' && !J.got) { const b = makeBall(S.worn.ball || 'bl_std'); b.position.set(0, 0.12, 0); b.scale.setScalar(1); g.add(b); }
  scene.add(g); W.errM = g; errMarkPos();
}
function errTarget() {
  const J = S.errands && S.errands.cur; if (!J || !W) return null; const G = ERR_GIVERS[J.g];
  if (J.k === 'deliver') { const n = (W.npcs || []).find(q => q.name === J.to); return n ? [n.x, n.z, J.to] : [G.x, G.z, G.n]; }
  if (J.k === 'ball') return J.got ? [G.x, G.z, G.n] : [J.bx, J.bz, 'THE BALL'];
  return null;
}
function errMarkPos() { if (!W.errM) return; const t = errTarget(); W.errM.visible = !!t; if (t) W.errM.position.set(t[0], 0, t[1]); }
// every step on the Block
function errTick(dt) {
  const J = S && S.errands && S.errands.cur; if (!J || !W || W.kind !== 'hub' || MT) return; if (!W.errM) errMark(); errMarkPos(); if (W.errM) W.errM.rotation.y += dt;
  const me = W.me, near = (x, z, r) => Math.hypot(me.x - x, me.z - z) < r;
  if (J.k === 'deliver') { const n = (W.npcs || []).find(q => q.name === J.to); if (n && near(n.x, n.z, 2.2)) errDone(J, `${J.to}: "Took you long enough." ${ERR_GIVERS[J.g].n} says thanks.`); }
  else if (J.k === 'ball') { if (!J.got && near(J.bx, J.bz, 1.5)) { J.got = true; save(); errMark(); sfx('ui'); toast('GOT IT', 'Now bring it back to ' + ERR_GIVERS[J.g].n + '.'); } else if (J.got && near(ERR_GIVERS[J.g].x, ERR_GIVERS[J.g].z, 2.4)) errDone(J, ERR_GIVERS[J.g].n + ': "That is the one. Thank you."'); }
  else if (J.k === 'flyers') { for (const n of W.npcs || []) { if (!n.name || n.name === ERR_GIVERS[J.g].n || J.seen.includes(n.name) || !near(n.x, n.z, 1.9)) continue; J.seen.push(n.name); sfx('ui'); floatHub(n, 'FLYER ' + J.seen.length + '/3'); if (J.seen.length >= 3) { errDone(J, 'Flyers are out. ' + ERR_GIVERS[J.g].n + ' says thanks.'); break; } } }
}
function floatHub(n, txt) { toast(txt, n.name + ' took one.'); }
function errDone(J, line) {
  const E = errDay(), pay = ERR_PAY[J.k] || [60, 6], fast = W.t - J.t0 <= J.par, vc = Math.round(pay[0] * (fast ? 1.4 : 1)), rep = pay[1] + (fast ? 4 : 0);
  E.cur = null; E.n[J.g] = (E.n[J.g] || 0) + 1; S.vc += vc; (S.life || (S.life = {})).errands = (S.life.errands || 0) + 1; gainRep(rep); save(); uiHud(); errMark(); sfx('coin');
  toast('ERRAND DONE · +' + vc + ' HC · +' + rep + ' RESPECT', line + (fast ? ' Fast work: +40%.' : ''), 'ach');
}
function errDrop() { const E = errDay(); if (!E.cur) return; E.cur = null; save(); errMark(); toast('JOB DROPPED', 'No pay. They will still have work tomorrow.'); }
