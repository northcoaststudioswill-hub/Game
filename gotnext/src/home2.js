// GOT NEXT — 0.58: home, lived in.
//   STARTER ROOM   a new room is not empty any more: a mattress on the floor, a milk crate with your phone charging on it (the
//                  screen lights up when you have texts; press E to check it), a duffel bag and a boombox. They are real pieces:
//                  move them, store them, sell them, or replace them.
//   STARTER YARD   the same for the yard: a milk crate, cones and a cooler.
//   TITLE SHELF    a shelf that shows what you have won: a gold cup for every Saturday Classic, a silver one for every Contest
//                  Night, your squad's banner. Your first title puts one in your storage for free.
//   KICKS ON THE WALL  the Sneaker Wall shows your rotation in condition (beat-up pairs look it).
'use strict';
const HOME2_START = HOME_ITEMS.length;
hitem('mattress', 'seat', 'Floor Mattress', 0, 0, 1.4, 2.0, { comfort: 2 }, g => { _B(g, 1.35, 0.22, 1.95, '#ece9e2', 0, 0.11); _B(g, 1.3, 0.06, 1.2, '#5a4a8a', 0, 0.25, 0.35); _B(g, 0.6, 0.12, 0.35, '#f4efe6', 0, 0.28, -0.7); }, { sit: 0.3, use: 'bed' });
hitem('nightcrate', 'tech', 'Crate + Phone Charger', 0, 0, 0.5, 0.5, { comfort: 1, tech: 1 }, g => {
  _B(g, 0.45, 0.4, 0.45, '#2f5bff'); const ph = M(box(0.09, 0.012, 0.17), toon('#16181c'), 0.04, 0.41, 0, g); ph.rotation.y = 0.3; const sc = M(box(0.075, 0.004, 0.15), flat(0x7de3ff), 0.04, 0.418, 0, g); sc.rotation.y = 0.3; sc.userData.phone = 1;
  M(cyl(0.006, 0.006, 0.4, 4), toon('#ece9e2'), -0.15, 0.2, -0.2, g);
}, { use: 'phone', anim: 'phone', small: false });
hitem('duffel', 'gym', 'Duffel Bag', 0, 0, 0.8, 0.4, { hoops: 1 }, g => { ink(M(cyl(0.17, 0.17, 0.72, 10), toon('#16181c'), 0, 0.17, 0, g), 1.04).rotation.z = Math.PI / 2; M(box(0.74, 0.03, 0.05), flat(0xff2d78), 0, 0.3, 0.12, g); M(box(0.05, 0.1, 0.02), toon('#c8d0d8'), 0.25, 0.25, 0.17, g); const b = makeBall('bl_std'); b.position.set(0.5, 0.12, 0.05); b.scale.setScalar(0.9); g.add(b); });
hitem('titles', 'show', 'Title Shelf', 600, 0, 1.6, 0.5, { hoops: 3, drip: 2 }, g => {
  _B(g, 1.55, 0.06, 0.45, '#3a2a1c', 0, 0.9); _B(g, 1.55, 0.06, 0.45, '#3a2a1c', 0, 0.3); for (const sx of [-0.75, 0.75]) _B(g, 0.06, 1.3, 0.45, '#3a2a1c', sx, 0.65); _B(g, 1.55, 0.06, 0.45, '#3a2a1c', 0, 1.3);
  const T = (S.events && S.events.titles) || {}, cups = [];
  for (let i = 0; i < Math.min(5, T.classic || 0); i++) cups.push(['#f2c14e', 1.25]);
  for (let i = 0; i < Math.min(5, T.contest || 0); i++) cups.push(['#c8d0d8', 0.95]);
  cups.slice(0, 8).forEach(([c, s], i) => { const x = -0.55 + (i % 4) * 0.36, y = i < 4 ? 0.93 : 0.33, cg = grp(g, x, y, 0); cg.scale.setScalar(s); _C(cg, 0.07, 0.07, 0.04, '#16181c', 0, 0.02); _C(cg, 0.02, 0.02, 0.12, c, 0, 0.1); _C(cg, 0.1, 0.04, 0.14, c, 0, 0.22); });
  if (!cups.length) { const s = sign('YOUR FIRST\nTITLE GOES HERE', 1.2, 0.36, '#b9b3a8', '#16181c', { border: false }); s.position.set(0, 0.62, 0.24); g.add(s); }
  const Q = typeof squad === 'function' && squad(); if (Q) { const s = sign(Q.n + '\nLV ' + sqLevel(), 0.9, 0.34, Q.c, '#0a0a0e'); s.position.set(0, 1.55, 0.2); g.add(s); }
}, { use: 'titles' });
for (let i = HOME2_START; i < HOME_ITEMS.length; i++) HOME_ITEM[HOME_ITEMS[i].id] = HOME_ITEMS[i];
// ---------- the starter pieces, placed once ----------
const ROOM_STARTER = [['mattress', 4.9, -4.8, 0], ['nightcrate', 3.6, -5.5, 0], ['duffel', 6.5, -2.6, 1], ['boombox', -1.6, -5.6, 0]];
function homeSeedRoom() {
  const R = homeRoom(); if (R.seeded) return false; R.seeded = 1; if (R.items.length) return false;
  for (const [i, x, z, r] of ROOM_STARTER) R.items.push({ i, x, z, r }); if (W && W.hd) W.hd.items = R.items; save(); return true;
}
function homeSeedYard() {
  const H = home(); if (H.seeded) return false; H.seeded = 1; if (H.items.length) return false;
  const Z = lotZones()[0]; if (!Z) return false; const cx = (Z[0] + Z[1]) / 2, cz = (Z[2] + Z[3]) / 2;
  const want = [['crate', cx - 3.2, Z[3] - 1.2, 0], ['crate', cx - 2.5, Z[3] - 1.0, 0], ['cooler', cx - 2.9, Z[3] - 2.0, 0], ['cones', cx + 3.0, cz, 0]];
  for (const [i, x, z, r] of want) if (HOME_ITEM[i] && !buildFits(i, x, z, r)) H.items.push({ i, x, z, r });
  save(); return true;
}
// ---------- your first title: a shelf for it ----------
function homeTitleGift() {
  const H = home(), T = (S.events && S.events.titles) || {}; if (H.titleGift || (T.contest || 0) + (T.classic || 0) < 1) return false;
  H.titleGift = 1; if (allHomeItems().some(i => i.i === 'titles')) return false; H.store.titles = (H.store.titles || 0) + 1; save();
  setTimeout(() => toast('A TITLE SHELF', 'Your first title needs somewhere to live. It is in your storage (BUILD MODE at home).', 'rank'), 3400); return true;
}
// ---------- what pressing E does ----------
function homeUse3(k) {
  if (k === 'phone') { uiPhone(); return true; }
  if (k === 'titles') { const T = (S.events && S.events.titles) || {}, Q = typeof squad === 'function' && squad(); uiDialog('YOUR TITLES', `THE SATURDAY CLASSIC: ${T.classic || 0}\nCONTEST NIGHT: ${T.contest || 0}${Q ? `\n${Q.n}: level ${sqLevel()}, ${Q.wins}-${Q.games - Q.wins} together` : ''}\n\nMore titles, more cups. The shelf holds eight.`, [['Nice', null]]); return true; }
  return false;
}
// sneaker wall: a beat-up pair looks it
function kkShoeCol(d) { if (typeof kkCond !== 'function' || !S.owned.includes(d.id)) return [d.c, d.c2]; const c = kkCond(d.id); if (c >= 35) return [d.c, d.c2]; const dim = h => { const x = new THREE.Color(h); x.lerp(new THREE.Color('#6a5a48'), 0.45); return '#' + x.getHexString(); }; return [dim(d.c), dim(d.c2 || '#ffffff')]; }
