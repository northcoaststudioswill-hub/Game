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
  if (k === 'phone') { uiPhone(); return true; } if (homeUse4(k)) return true;
  if (k === 'titles') { const T = (S.events && S.events.titles) || {}, Q = typeof squad === 'function' && squad(); uiDialog('YOUR TITLES', `THE SATURDAY CLASSIC: ${T.classic || 0}\nCONTEST NIGHT: ${T.contest || 0}${Q ? `\n${Q.n}: level ${sqLevel()}, ${Q.wins}-${Q.games - Q.wins} together` : ''}\n\nMore titles, more cups. The shelf holds eight.`, [['Nice', null]]); return true; }
  return false;
}
// sneaker wall: a beat-up pair looks it
function kkShoeCol(d) { if (typeof kkCond !== 'function' || !S.owned.includes(d.id)) return [d.c, d.c2]; const c = kkCond(d.id); if (c >= 35) return [d.c, d.c2]; const dim = h => { const x = new THREE.Color(h); x.lerp(new THREE.Color('#6a5a48'), 0.45); return '#' + x.getHexString(); }; return [dim(d.c), dim(d.c2 || '#ffffff')]; }
// ---------- 0.61: the film room ----------
// FILM BOARD   a whiteboard on an easel with your shot chart drawn on it (from Sharpie's book) and who you are; E opens the book
// CAREER HIGH  a frame with your best game in it, and the lifetime numbers when you look at it
function filmTex() {
  return canvasTex(512, 384, (c, w, h) => {
    c.fillStyle = '#f4f2ec'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2a2c34'; c.lineWidth = 4;
    const cx = w / 2, top = 40, u = 22; c.beginPath(); c.moveTo(20, top); c.lineTo(w - 20, top); c.stroke(); c.strokeRect(cx - 2.45 * u, top, 4.9 * u, 5.8 * u);
    c.beginPath(); c.moveTo(cx - 6.6 * u, top); c.lineTo(cx - 6.6 * u, top + 2.2 * u); c.arc(cx, top + 0.8 * u, 6.75 * u, Math.PI - 0.21, 0.21, true); c.lineTo(cx + 6.6 * u, top); c.stroke();
    c.strokeStyle = '#ff6a3d'; c.beginPath(); c.arc(cx, top + 0.8 * u, 7, 0, 7); c.stroke();
    const V = typeof vipData === 'function' && vipData(), b = V && V.g, pos = { paint: [0, 1.3], midL: [-3.6, 2.3], midC: [0, 4.6], midR: [3.6, 2.3], cornerL: [-7, 0.6], wingL: [-5.2, 5.2], top: [0, 7.6], wingR: [5.2, 5.2], cornerR: [7, 0.6] };
    if (b) for (const [k, [x, z]] of Object.entries(pos)) { const a = b.z[k]; if (!a || !a[1]) continue; const pc = a[0] / a[1];
      c.fillStyle = pc >= 0.5 ? '#1fae5a' : pc >= 0.4 ? '#d9a020' : pc >= 0.3 ? '#e07020' : '#d0283a'; c.beginPath(); c.arc(cx + x * u, top + z * u, 16, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.font = '800 15px Archivo, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(Math.round(pc * 100), cx + x * u, top + z * u + 1); }
    const A = typeof vipArch === 'function' ? vipArch() : []; c.fillStyle = '#1a3cff'; c.font = '900 34px Archivo, Impact, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    c.fillText(A.length ? A.slice(0, 2).map(a => a.n).join(' · ') : 'GO PLAY. THEN WE TALK.', cx, h - 22);
  });
}
hitem('filmboard', 'show', 'Film Board', 450, 1, 1.4, 0.7, { hoops: 3 }, g => {
  for (const sx of [-0.5, 0.5]) { const l = M(box(0.05, 1.7, 0.05), toon('#6a5a48'), sx, 0.85, 0.12, g); l.rotation.x = -0.12; }
  const bk = M(box(0.05, 1.5, 0.05), toon('#6a5a48'), 0, 0.75, -0.22, g); bk.rotation.x = 0.25;
  _B(g, 1.32, 1.0, 0.04, '#c8d0d8', 0, 1.15, 0.05); const sc = M(new THREE.PlaneGeometry(1.24, 0.93), new THREE.MeshBasicMaterial({ map: filmTex() }), 0, 1.15, 0.075, g); sc.rotation.x = -0.12;
  _B(g, 1.2, 0.04, 0.1, '#8d8d99', 0, 0.62, 0.1); for (const [x, c] of [[-0.3, '#d0283a'], [-0.2, '#1a3cff'], [-0.1, '#16181c']]) M(box(0.08, 0.02, 0.02), toon(c), x, 0.65, 0.1, g);
}, { use: 'film' });
function careerTex() {
  const L = S.life || {}; return canvasTex(256, 340, (c, w, h) => {
    c.fillStyle = '#0d0e13'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2c14e'; c.font = '700 22px "JetBrains Mono", monospace'; c.textAlign = 'center'; c.fillText('CAREER HIGH', w / 2, 46);
    c.font = '900 150px Archivo, Impact, sans-serif'; c.fillStyle = '#ece9e2'; c.fillText(String(L.bestPts | 0), w / 2, 205); c.font = '700 22px "JetBrains Mono", monospace'; c.fillStyle = '#8d8d99'; c.fillText('POINTS', w / 2, 240);
    c.fillStyle = '#ff2d78'; c.fillRect(30, 262, w - 60, 4); c.fillStyle = '#ece9e2'; c.font = '700 18px "JetBrains Mono", monospace'; c.fillText(`${L.games | 0} GAMES · ${L.wins | 0} W`, w / 2, 300);
  });
}
hitem('careerframe', 'show', 'Career High Frame', 150, 0, 0.8, 0.3, { drip: 2 }, g => {
  _B(g, 0.66, 0.86, 0.05, '#c8a840', 0, 1.45); M(new THREE.PlaneGeometry(0.56, 0.75), new THREE.MeshBasicMaterial({ map: careerTex() }), 0, 1.45, 0.03, g);
  _B(g, 0.06, 1.0, 0.06, '#3a3c44', 0, 0.5, -0.05); _B(g, 0.4, 0.04, 0.3, '#3a3c44', 0, 0.02, -0.05);
}, { use: 'career' });
for (const id of ['filmboard', 'careerframe']) HOME_ITEM[id] = HOME_ITEMS.find(i => i.id === id);
function homeUse4(k) {
  if (k === 'film') { if (typeof uiVip === 'function') uiVip(); return true; }
  if (k === 'career') { const L = S.life || {}, g = L.games | 0; uiDialog('CAREER', `Best game: ${L.bestPts | 0} points\n${g} games · ${L.wins | 0} wins${g ? ` (${Math.round((L.wins | 0) / g * 100)}%)` : ''}\n${L.pts | 0} points · ${L.ast | 0} assists · ${L.reb | 0} boards\n${L.dunks | 0} dunks · ${L.threes | 0} threes · ${L.ankles | 0} ankles broken · ${L.greens | 0} greens`, [['Frame it', null]]); return true; }
  return false;
}
