// GOT NEXT — 0.57: the Block reacts. The street shows what is going on in your life and in the week:
//   THE DROP     a line outside THE PLUG every day, and the day's pair on a sign in the window
//   EVENT NIGHTS Wednesday the rack goes up by Sharpie (CONTEST NIGHT), Friday is a BLOCK PARTY (bunting, balloons, a DJ, more
//                people dancing), Saturday the bracket board for THE SATURDAY CLASSIC stands by the Cages gate
//   YOUR TAG     once you have a rank, your name goes up on the back lot wall, and it grows with your rank and your titles
//   YOUR SQUAD   your squad mates hang out by the Cages in your squad colour. Talk to them.
'use strict';
const WR_RANK_COL = ['#8d8d99', '#5aa9ff', '#3dffa0', '#f2c14e', '#ff8a3c', '#ff2d78', '#a78bff', '#ffffff'];
function blockReact() {
  if (!W || W.kind !== 'hub' || !S || !S.created) return; W.react = {};
  try { wrDropLine(); } catch (e) { console.warn('drop line', e); }
  try { wrEventDress(); } catch (e) { console.warn('event dress', e); }
  try { wrTag(); } catch (e) { console.warn('tag', e); }
  try { wrSquad(); } catch (e) { console.warn('squad', e); }
  try { wrPoster(); } catch (e) { console.warn('poster', e); }
}
// ---------- the line for the drop ----------
function wrDropLine() {
  if (typeof kkDrop !== 'function') return; const d = kkDrop(), h = dayHash(dayKey(), 83), n = 3 + (h % 3);
  const s = sign('DROP TODAY\n' + d.n.toUpperCase(), 2.6, 0.9, '#ff8a3c', '#0a0a0e'); s.position.set(15.3, 3.35, -8.2); s.rotation.y = -Math.PI / 2; scene.add(s); neonAdd && neonAdd(s);
  shoeProp(d.c, d.c2 || '#fff', 15.25, 2.75, -6.4, Math.PI / 2 + 0.4);      /* the pair itself, on a little shelf over the line */
  M(box(0.3, 0.03, 0.4), toon('#16181c'), 15.3, 2.72, -6.4, scene);
  W.react.line = [];
  for (let i = 0; i < n; i++) {
    const b = aiBuild(rnd(55, 80)); b.worn = randomWorn(2); if (i === 0) b.worn.shoes = d.id;      /* the first in line already has a pair: resale */
    const nn = addNpc(b, 14.1, -6.9 - i * 0.78, Math.PI / 2 + (i % 2 ? 0.25 : -0.2), 'idle', { still: true, line: true });
    W.react.line.push(nn);
  }
  spot(13.3, -8.2, 1.2, 'THE LINE (the drop)', () => uiDialog('THE LINE', pick([`Been here since six for the ${d.n}. Raffle's in the phone though. KICKS tab. I just like the line.`, `You in on the ${d.n}? ${KK_ENTRY} HC to enter. Odds ain't great. That's the fun part.`, `My cousin hit on these last month and wore them to a cookout. Ketchup. On ${RAR[d.r][0]}s.`]), [['Open KICKS', () => { uiClose(); uiPhone('kicks'); }], ['Later', null]]));
  W.spots[W.spots.length - 1].low = true;
}
// ---------- the week's nights ----------
function wrEventDress() {
  const e = typeof evWeekly === 'function' && evWeekly(); if (!e) return; W.react.ev = e.id;
  if (e.id === 'party') {
    // bunting across the lot, balloons on the lamps, a DJ table and more people dancing
    for (const [z, y] of [[-4.2, 5.4], [4.6, 5.0], [12.4, 4.6]]) { const n = 18; for (let i = 0; i < n; i++) { const u = i / (n - 1), x = lerp(-14.6, 14.6, u), yy = y - Math.sin(u * Math.PI) * 0.7; const f = M(geo('pen', () => new THREE.ConeGeometry(0.15, 0.3, 3)), flat([0xff2d78, 0xf2c14e, 0x3dffa0, 0x7de3ff, 0xa78bff][i % 5]), x, yy - 0.2, z, scene); f.rotation.x = Math.PI; } }
    for (const [x, z] of [[-14.6, -9.6], [14.6, -9.6], [-14.6, 10.6], [14.6, 10.6], [-14.6, 0.4], [14.6, 0.4]]) for (let k = 0; k < 3; k++) { const bc = [0xff2d78, 0xf2c14e, 0x7de3ff][k], bx = x + (x < 0 ? 0.35 : -0.35) + (k - 1) * 0.25, by = 3.4 + k * 0.18; M(cyl(0.004, 0.004, 1.0, 3), flat(0xece9e2), bx, by - 0.55, z, scene); M(sph(0.22, 10, 8), flat(bc), bx, by, z, scene).scale.set(1, 1.2, 1); }
    const g = grp(scene, 6.8, 0, 6.6); g.rotation.y = -Math.PI / 2 - 0.3; ink(M(box(2.0, 0.9, 0.8), toon('#16181c'), 0, 0.45, 0, g), 1.03); for (const sx of [-0.55, 0.55]) { const tt = M(cyl(0.28, 0.28, 0.05, 16), toon('#3a3c44'), sx, 0.93, 0, g); W.react.tt = (W.react.tt || []).concat(tt); M(cyl(0.05, 0.05, 0.06, 8), flat(0xff2d78), sx, 0.96, 0, g); }
    for (const sx of [-1.4, 1.4]) { ink(M(box(0.7, 1.4, 0.6), toon('#1c1d22'), sx, 0.7, 0, g), 1.03); M(cyl(0.22, 0.22, 0.06, 12), toon('#b9bec7'), sx, 0.95, 0.31, g).rotation.x = Math.PI / 2; }
    const ds = sign('BLOCK PARTY', 2.0, 0.42, '#ff2d78', '#0a0a0e', { border: false }); ds.position.set(0, 0.5, 0.41); g.add(ds); solid(5.4, 8.2, 5.4, 7.8); glow(6.8, 1.6, 6.6, 0xff2d78, 4, null, 0.4);
    const dj = aiBuild(70, 'showman'); dj.worn = Object.assign(randomWorn(3), { head: 'hd_cap' }); dj.name = 'DJ'; addNpc(dj, 7.9, 6.0, -Math.PI / 2 - 0.3, 'dance', { still: true, talk: 'dance' });
    for (let i = 0; i < 4; i++) { const b = aiBuild(rnd(55, 85)); b.worn = randomWorn(2); addNpc(b, 3.6 + (i % 2) * 1.6, 4.6 + Math.floor(i / 2) * 1.6, rnd(0, 6), 'dance', { party: true }); }
  }
  if (e.id === 'contest') {
    // the money rack by Sharpie, and a banner
    const g = grp(scene, 7.2, 0, 13.8); g.rotation.y = 0.3; ink(M(box(1.9, 0.08, 0.6), toon('#c8d0d8'), 0, 0.8, 0, g), 1.03); for (const sx of [-0.85, 0.85]) M(box(0.06, 0.8, 0.5), toon('#6a707c'), sx, 0.4, 0, g);
    for (let i = 0; i < 5; i++) { const b = makeBall(i === 4 ? 'bl_rwb' : 'bl_std'); b.position.set(-0.72 + i * 0.36, 0.98, 0); g.add(b); }
    solid(6.1, 8.3, 13.3, 14.3);
    const bn = sign('CONTEST NIGHT · TONIGHT', 4.4, 0.6, '#33e0ff', '#0a0a0e'); bn.position.set(2, 5.6, 18.9); bn.rotation.y = Math.PI; scene.add(bn);
    spot(6.6, 12.8, 1.4, 'CONTEST NIGHT (enter)', () => { if (typeof evContestEnter === 'function' && evContestEnter()) return; const E = evState(); uiDialog('SHARPIE', E.contest && !E.contest.on ? `You shot ${E.contest.score}. One official round a night. Come back next Wednesday.` : 'Your round is on. Go shoot.', [['Aight.', null]]); });
  }
  if (e.id === 'classic') {
    // the bracket board by the gate: the four teams, where you are
    const E = evState(), C = E.classic, teams = C ? C.teams : evClassicTeams(), me = (typeof squad === 'function' && squad() && squad().n) || ((S.name || 'YOU') + "'S TEAM");
    const st = !C ? 'SEMIS TODAY' : C.won ? 'CHAMPS: ' + me : C.out ? 'OUT · ' + (C.round ? 'THE FINAL' : 'THE SEMIS') : C.round === 1 ? 'IN THE FINAL' : 'SEMIS TODAY';
    const txt = `THE SATURDAY CLASSIC\n${me} vs ${teams[0]}\n${teams[1]} vs ${teams[2]}\n${st}`;
    const g = grp(scene, 5.4, 0, -9.6); g.rotation.y = -0.35; ink(M(box(2.6, 1.7, 0.1), toon('#16181c'), 0, 1.9, 0, g), 1.03); for (const sx of [-1.2, 1.2]) M(cyl(0.05, 0.05, 1.9, 5), toon('#3a3c44'), sx, 0.95, -0.06, g);
    const t = sign(txt, 2.4, 1.5, '#f2c14e', '#16181c', { border: false }); t.position.set(0, 1.9, 0.06); g.add(t); solid(4.0, 6.8, -10.1, -9.1); glow(5.4, 2.4, -9.2, 0xf2c14e, 3, null, 0.35);
    spot(5.2, -8.4, 1.3, 'THE SATURDAY CLASSIC', () => { uiPhone('week'); });
  }
}
// ---------- your tag on the back lot wall ----------
function wrTag() {
  const r = rankOf(S.rep); if (r < 1) return; const T = (S.events && S.events.titles) || {}, titles = (T.contest || 0) + (T.classic || 0), name = String(S.name || 'YOU').toUpperCase().slice(0, 12);
  const col = WR_RANK_COL[Math.min(r, WR_RANK_COL.length - 1)], w = 2.4, h = w * 0.55;
  const tex = canvasTex(512, 280, (c, W_, H_) => {
    c.clearRect(0, 0, W_, H_); c.save(); c.translate(W_ / 2, H_ / 2 + 10); c.rotate(-0.08); c.transform(1, 0, -0.2, 1, 0, 0);
    c.font = `900 ${name.length > 8 ? 70 : 92}px Archivo, Impact, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.lineWidth = 22; c.strokeStyle = '#0a0a0e'; c.strokeText(name, 0, 0); c.lineWidth = 9; c.strokeStyle = '#ece9e2'; c.strokeText(name, 0, 0); c.fillStyle = col; c.fillText(name, 0, 0);
    for (let i = 0; i < 9; i++) { c.fillStyle = col; c.fillRect(rnd(-180, 180), rnd(26, 40), 3, rnd(10, 40)); }      /* drips */
    c.restore();
    if (titles) { c.fillStyle = '#f2c14e'; c.strokeStyle = '#0a0a0e'; c.lineWidth = 6; c.beginPath(); const cx = W_ / 2, cy = 40; c.moveTo(cx - 60, cy + 30); c.lineTo(cx - 60, cy - 10); c.lineTo(cx - 30, cy + 12); c.lineTo(cx, cy - 22); c.lineTo(cx + 30, cy + 12); c.lineTo(cx + 60, cy - 10); c.lineTo(cx + 60, cy + 30); c.closePath(); c.stroke(); c.fill(); }      /* a crown for a title */
    c.font = '700 26px "JetBrains Mono", monospace'; c.fillStyle = '#ece9e2'; c.textAlign = 'center'; c.fillText(RANKS[r].n.toUpperCase() + (titles ? ' · ' + titles + (titles > 1 ? ' TITLES' : ' TITLE') : ''), W_ / 2, H_ - 18);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })); m.position.set(-4.45, 2.7, 19.06); m.rotation.y = Math.PI; scene.add(m); W.react.tag = { r, titles };
}
// ---------- your squad, hanging out by the Cages ----------
function wrSquad() {
  const Q = typeof squad === 'function' && squad(); if (!Q) return; const mem = sqMembers(); W.react.squad = [];
  mem.forEach((h, i) => {
    const b = JSON.parse(JSON.stringify(h)); const n = addNpc(b, 4.2 + i * 1.5, -6.2 + i * 0.5, Math.PI * (0.85 + i * 0.3), i ? 'idle' : 'ball', { squad: true, homie: true, wander: true, range: 1.2 });
    n.rig.root.add(nameTag(h.name, Q.n + ' · CHEM ' + sqChem(h.name), n.rig.H, Q.c)); W.react.squad.push(n);
    spot(n.x, n.z + 0.9, 1.2, 'TALK · ' + h.name, () => { const c = sqChem(h.name); uiDialog(h.name, c >= 80 ? 'I already know what you about to say. Run one?' : c >= 50 ? `We clicking now. ${Q.n} is real.` : c >= 25 ? 'Getting the feel for your game. Need more runs.' : 'Still learning where you like the ball. Let\'s get some games in.', [['Run one at the Cages', () => { uiClose(); enterWorld('pit', 0, 7, Math.PI); }], ['Later', null]]); });
    W.spots[W.spots.length - 1].low = true; n.spot = W.spots[W.spots.length - 1];
  });
}
function wrStep(dt) { const R = W && W.react; if (!R) return; if (R.tt) for (const t of R.tt) t.rotation.y += dt * 3.5; }
// ---------- 0.61: your rep (from Sharpie's book) ----------
// THE POSTER   once the book has you figured out, a wheatpaste goes up next to your tag: your label, your name, and how the
//              Block guards you ("GUARD HIM AT HALF COURT")
// STREET TALK  people on the Block talk about how you play (your labels, the scouting report, your last five games)
const WR_POSTER = { SNIPER: 'GUARD HIM AT HALF COURT', 'VOLUME SHOOTER': 'HE WILL SHOOT. HE WILL.', SLASHER: 'WALL UP THE PAINT', 'CORNER SPECIALIST': 'NEVER LEAVE THE CORNER', 'MIDRANGE ARTIST': 'THE ELBOW IS HIS',
  'STEP-BACK ARTIST': 'DO NOT JUMP AT IT', 'SPOT-UP': 'STAY ATTACHED', 'HIGH FLYER': 'GET OUT THE WAY', 'FLOOR GENERAL': 'HE SEES EVERYTHING', CLOSER: 'NOT IN A CLOSE GAME', METRONOME: 'GREEN EVERY TIME', DISCIPLINED: 'HE WON\'T BITE', LOCKDOWN: 'GOOD LUCK SCORING' };
function wrPoster() {
  const A = typeof vipArch === 'function' ? vipArch() : []; if (!A.length) return; const a = A[0], name = String(S.name || 'YOU').toUpperCase().slice(0, 12);
  const tex = canvasTex(320, 440, (c, w, h) => {
    c.fillStyle = '#ece4cc'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(80,60,30,.12)'; for (let i = 0; i < 40; i++) c.fillRect(rnd(0, w), rnd(0, h), rnd(10, 60), 2);
    c.fillStyle = '#d0283a'; c.fillRect(0, 0, w, 86); c.fillStyle = '#ece4cc'; c.textAlign = 'center'; c.font = `900 ${a.n.length > 10 ? 34 : 50}px Archivo, Impact, sans-serif`; c.fillText(a.n, w / 2, 62);
    c.fillStyle = '#16181c'; c.font = `900 ${name.length > 8 ? 44 : 62}px Archivo, Impact, sans-serif`; c.fillText(name, w / 2, 190);
    c.font = '700 20px "JetBrains Mono", monospace'; c.fillStyle = '#3a3c44'; c.fillText(RANKS[rankOf(S.rep)].n.toUpperCase(), w / 2, 228);
    c.fillStyle = '#16181c'; c.fillRect(24, 262, w - 48, 3); c.font = '900 26px Archivo, Impact, sans-serif'; const t = WR_POSTER[a.n] || 'YOU KNOW WHO IT IS', ws = t.split(' '); let ln = '', y = 312;
    for (const wd of ws) { if (c.measureText(ln + wd).width > w - 50) { c.fillText(ln.trim(), w / 2, y); y += 34; ln = ''; } ln += wd + ' '; } c.fillText(ln.trim(), w / 2, y);
    if (A[1]) { c.font = '700 16px "JetBrains Mono", monospace'; c.fillStyle = '#6a5a48'; c.fillText('ALSO: ' + A.slice(1).map(x => x.n).join(' · '), w / 2, h - 22); }
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.3), new THREE.MeshBasicMaterial({ map: tex })); m.position.set(-1.9, 1.75, 19.05); m.rotation.y = Math.PI; m.rotation.z = 0.04; scene.add(m); W.react.poster = a.n;
}
function wrRepLines() {
  const n = S.name || 'that kid', A = typeof vipArch === 'function' ? vipArch().map(a => a.n) : [], L = [];
  const T = { SNIPER: [`Don't EVER leave ${n} open.`, `${n} pulling from the logo now?`], 'VOLUME SHOOTER': [`${n} never met a shot he didn't take.`], SLASHER: [`${n} don't shoot. Sit in the paint.`, `${n} lives at the rim.`],
    'STEP-BACK ARTIST': [`Whatever you do, don't jump at ${n}'s step-back.`], CLOSER: [`Close game? Ball goes to ${n}. Everybody knows.`], 'HIGH FLYER': [`${n} dunked on my cousin. He moved.`], 'FLOOR GENERAL': [`${n} passes like he hates scoring.`],
    LOCKDOWN: [`I got zero on ${n} last week. Zero.`], 'MIDRANGE ARTIST': [`${n} out here like it's '97. Elbow jumpers all day.`], 'CORNER SPECIALIST': [`${n} parks in that corner like he pays rent.`], 'SPOT-UP': [`Swing it to ${n} and get back on D.`], METRONOME: [`${n}'s release is a clock.`], DISCIPLINED: [`Pump fake ${n}? He just stands there. Rude.`] };
  for (const a of A) if (T[a]) L.push(...T[a]);
  const sc = typeof vipScoutFor === 'function' ? vipScoutFor().map(s => s.k) : []; if (sc.includes('bricks')) L.push(`${n}? Let him shoot. Please.`); if (sc.includes('side')) L.push(`${n} only goes one way. Watch.`); if (sc.includes('jumper')) L.push(`${n} jumps at every pump fake. Every one.`);
  const X = typeof vipX === 'function' && vipData() ? vipX() : null, F = X ? X.form.slice(0, 5) : []; if (F.length >= 3) { const w = F.filter(f => f.w).length; if (w >= 4) L.push(`${n} been winning a lot lately.`); else if (w <= 1) L.push(`${n} been taking Ls. Rough week.`); }
  L.push(...wrKickLines());
  return L.length ? L : null;
}
// ---------- 0.62: the Block notices your kicks ----------
function wrKickLines() {
  const id = S.worn && S.worn.shoes, d = id && DRIPS[id], L = []; if (!d || typeof kkCond !== 'function') return L;
  if (KICK_DROPS.some(k => k[0] === id)) L.push(`Yo, are those the ${d.n}?!`, `I took an L on the ${d.n} raffle. Twice.`, `Where'd you get the ${d.n}? For real.`);
  else if (d.src !== 'start' && kkCond(id) < KK_BEAT) L.push('Bro. Clean your shoes.', 'Those kicks have seen some things.', 'You hooping in THOSE?');
  else if (d.src !== 'start' && kkDead(id)) L.push('Fresh out the box, huh?');
  const n = kkCount(); if (n >= 10) L.push(`Heard you got ${n} pairs. In this economy?`);
  return L;
}
// ---------- 0.62: your room's windows follow the clock ----------
function roomPhase(h) { h = h === undefined ? new Date().getHours() : h; return h >= 7 && h < 17 ? 'day' : h >= 17 && h < 20 ? 'dusk' : h >= 5 && h < 7 ? 'dawn' : 'night'; }
const ROOM_SKY = { day: ['#7ec8ff', '#cfeaff', '#5a6478', 0.06, 0xbfe4ff], dusk: ['#3a1c6a', '#ff8a5a', '#1c1424', 0.45, 0xff9a6a], dawn: ['#5a6ac8', '#ffc8a0', '#2a2838', 0.25, 0xffc8a0], night: ['#1a1440', '#3a1840', '#0c0c16', 0.6, 0x6a4ac8] };
function roomCityTex(ph) {
  ph = ph || roomPhase(); const [a, b, bld, lit] = ROOM_SKY[ph];
  return geoTex('roomcity_' + ph, () => canvasTex(256, 160, (x, W_, H_) => { const g = x.createLinearGradient(0, 0, 0, H_); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, W_, H_);
    if (ph === 'day') { x.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 3; i++) { const cx = rnd(20, 230), cy = rnd(15, 50); x.beginPath(); x.ellipse(cx, cy, 26, 9, 0, 0, 7); x.ellipse(cx + 16, cy - 5, 16, 8, 0, 0, 7); x.fill(); } }
    if (ph === 'night') { x.fillStyle = '#fff'; for (let i = 0; i < 18; i++) x.fillRect(rnd(0, W_), rnd(0, 60), 1.5, 1.5); }
    for (let i = 0; i < 14; i++) { const bx = i * 19, bh = rnd(40, 120); x.fillStyle = bld; x.fillRect(bx, H_ - bh, 17, bh); for (let j = 0; j < 10; j++) if (Math.random() < lit) { x.fillStyle = pick(['#ffc531', '#ffe9a8', '#33e0ff']); x.fillRect(bx + 3 + (j % 3) * 4, H_ - bh + 6 + Math.floor(j / 3) * 12, 2.5, 5); } }
  }));
}
