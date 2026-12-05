// OOPS IN ADVANCE: cutscenes, shot like the show. Every run of story cards (the booth's open, the cold open, the
// endings, the cutaways, Channel Six, the couch) is staged: the cast stands on the set and talks in bubbles, the
// camera cuts between a wide shot, a two-shot and a close-up, Hal and Nigel sit in their booth, Channel Six reads the
// news at its desk, a paper wipe goes between scenes and the studio audience laughs at the button of each one.
// Narration still reads as the narrator's card, at the bottom. The cards' input is unchanged: next, or skip it all.
// Below: the scenes the episodes didn't have, keyed by episode and act (they play once, before the act).
'use strict';
const GY = 222; // the stage floor, in stage pixels
const NOT_ON_STAGE = { narr: 1, hal: 1, nigel: 1, diane: 1, patch: 1 };
const SC_BG = { garage: '#3a2e3e', town: 'gas' };

// ---------- reading the cards into sets, blocks and blocking ----------
function sceneSet(c, prev) {
  const t = c.text || '';
  if (c.goal) return prev || { set: 'loc', theme: EP().theme, night: 0 };
  if (c.who === 'hal' || c.who === 'nigel') return { set: 'booth' };
  if (/^(CHANNEL SIX|THE OVERNIGHTS)/.test(t)) return { set: 'news' };
  if (c.set === 'htn') return { set: 'htn' };
  if (c.set) return { set: c.set === 'garage' ? 'garage' : 'loc', theme: c.set === 'garage' ? null : c.set, night: c.night ? 1 : 0 };
  if (c.who === 'narr') {
    if (/garage/i.test(t)) return { set: 'garage', night: 1 };
    if (/^CUTAWAY/.test(t)) return { set: 'loc', theme: EP().theme, night: c.night ? 1 : 0, mem: 1 };
    if (/^PREVIOUSLY/.test(t)) return { set: 'loc', theme: EP().theme, night: c.night ? 1 : 0, mem: 2 };
    if (/across town/i.test(t)) return { set: 'loc', theme: 'gas', night: c.night ? 1 : 0, town: 1 };
  }
  const night = c.night ? 1 : 0;
  if (prev && (prev.set === 'loc' || prev.set === 'garage') && (prev.night || 0) === night && !prev.mem) return prev;
  return { set: 'loc', theme: EP().theme, night };
}
const setKey = s => [s.set, s.theme, s.night, s.mem, s.town].join('/');
function sceneBuild(list) {
  const S = { cards: [], blocks: [], cam: { x: 240, y: 135, z: 1 }, actors: {}, wipe: 0, lsign: 0, laughed: {}, i: -1, shot: 0 };
  let prev = null, blk = null;
  list.forEach((c, i) => {
    const s = sceneSet(c, prev);
    if (!blk || setKey(blk.s) !== setKey(s)) { blk = { s, from: i, cast: [], first: {} }; S.blocks.push(blk); }
    if (c.who && !NOT_ON_STAGE[c.who] && !blk.cast.includes(c.who)) { blk.cast.push(c.who); blk.first[c.who] = i; }
    if (c.who === 'zeke' && !blk.cast.includes('beef')) { blk.cast.push('beef'); blk.first.beef = i; } // Zeke never goes anywhere without Beef
    S.cards.push({ b: S.blocks.length - 1 }); prev = s;
  });
  for (const b of S.blocks) { // blocking: spread the cast across the stage, Zeke and Beef stage left
    const n = b.cast.length, sp = Math.min(84, 400 / Math.max(1, n));
    b.cast.sort((a, c) => (a === 'zeke' ? -2 : a === 'beef' ? -1 : 0) - (c === 'zeke' ? -2 : c === 'beef' ? -1 : 0));
    b.slot = {}; b.cast.forEach((w, k) => { b.slot[w] = 240 + (k - (n - 1) / 2) * sp; });
    b.last = b.from; S.cards.forEach((cc, i) => { if (cc.b === S.blocks.indexOf(b)) b.last = i; });
  }
  return S;
}

// ---------- each frame of a scene ----------
function sceneStep() {
  const S = G.scene || (G.scene = sceneBuild(G.cards)), i = G.cardI, c = G.cards[i], k = S.cards[i]; if (!k) return;
  const b = S.blocks[k.b];
  if (S.i !== i) { // a new card: block changes get a wipe; work out the shot
    const was = S.i >= 0 ? S.cards[S.i].b : -1; S.i = i;
    if (was !== k.b) { if (was >= 0) { S.wipe = 22; sfx.select(); } S.actors = {}; S.shot = 0; }
    const sp = c.who && b.slot[c.who] != null ? c.who : null;
    S.shot++;
    if (c.moment) S.want = { x: sp ? b.slot[sp] : 240, y: GY - 100, z: 1.1 }; // a quick job: the panel up top, the cast below
    else if (b.s.set !== 'loc' && b.s.set !== 'garage' && b.s.set !== 'htn') S.want = { x: 240, y: 135, z: 1 };
    else if (!sp || c.goal || S.shot === 1 || b.cast.length < 2 && !sp) S.want = { x: 240, y: 135, z: 1 };
    else {
      const prevW = S.lastWho && b.slot[S.lastWho] != null && S.lastWho !== sp ? S.lastWho : null;
      if (prevW && S.shot % 3 === 2) { const m = (b.slot[sp] + b.slot[prevW]) / 2, d = Math.abs(b.slot[sp] - b.slot[prevW]); S.want = { x: m, y: GY - 52, z: clamp(330 / (d + 140), 1.1, 1.45) }; }
      else S.want = { x: b.slot[sp], y: GY - 46, z: c.text && c.text[0] === '(' ? 1.35 : 1.65 };
    }
    if (sp) S.lastWho = sp;
    if (c.who === 'beef' && S.actors.beef) S.actors.beef.hop = 14;
    if (c.text && /!|[A-Z]{4,}/.test(c.text) && S.actors[c.who]) S.actors[c.who].hop = 10;
  }
  // the cast: anyone who has spoken in this block (and Beef, with Zeke) is on stage, walking to their mark
  for (const w of b.cast) if (b.first[w] <= i && !S.actors[w]) {
    const tx = b.slot[w], first = S.shot === 1 && b.first[w] === b.from;
    S.actors[w] = { x: first ? tx : tx < 240 ? -30 : VW + 30, tx, f: tx < 240 ? 1 : -1, hop: 0, ph: 0 };
  }
  const sp = c.who;
  for (const w in S.actors) {
    const a = S.actors[w], dx = a.tx - a.x;
    if (Math.abs(dx) > 1) { a.x += Math.sign(dx) * Math.min(Math.abs(dx), 4.2); a.ph += 0.35; a.f = Math.sign(dx); a.walk = 1; }
    else { a.x = a.tx; a.walk = 0; const look = w === sp ? (S.lastOther != null ? S.lastOther : 240) : (S.actors[sp] ? S.actors[sp].x : 240); if (Math.abs(look - a.x) > 6) a.f = look > a.x ? 1 : -1; }
    if (a.hop > 0) a.hop--;
  }
  if (sp && S.actors[sp]) { let o = null, d = 1e9; for (const w in S.actors) if (w !== sp && Math.abs(S.actors[w].x - S.actors[sp].x) < d) { d = Math.abs(S.actors[w].x - S.actors[sp].x); o = S.actors[w].x; } S.lastOther = o; }
  // the camera eases to its shot
  const W = S.want || { x: 240, y: 135, z: 1 }, C = S.cam, e = S.shot === 1 && G.cardT < 2 ? 1 : 0.09;
  C.z += (W.z - C.z) * e; C.x += (W.x - C.x) * e; C.y += (W.y - C.y) * e;
  if (S.wipe > 0) S.wipe--; if (S.lsign > 0) S.lsign--;
  // the audience: Beef's translations, and the last line of every scene
  const done = !c.text || Math.floor(G.cardT * TSPD()) >= c.text.length;
  if (done && !S.laughed[i] && c.text && c.who !== 'narr' && (/TRANSLATION/.test(c.text) || (i === b.last && i > b.from) || c.who === 'vern' && /stars?\.$/.test(c.text))) { S.laughed[i] = 1; laugh(); S.lsign = 80; }
  if (c.goal && !S.laughed[i]) { S.laughed[i] = 1; S.lsign = 80; S.applause = 1; laugh(); }
}

// ---------- drawing ----------
function drawActor(w, x, y, f, o) {
  if (w === 'zeke') return drawZeke(x, y, f, o);
  if (w === 'beef') return drawBeef(x, y, f, o);
  if (w === 'reed') return drawReed(x, y, f, { kind: 'strider', ph: o.ph || T * 0.08 });
  if (w === 'feed') { // a television nobody owns, on a stand nobody bought
    paper(RR(x - 1.5, y - 14, 3, 14, 1), '#2a2030', { sh: 0.6 }); paper(RR(x - 8, y - 1.5, 16, 2.5, 1), '#2a2030', { sh: 0.6 });
    cx.save(); cx.translate(x, y - 14); cx.scale(0.62, 0.62); bust('feed', 0, 0, 1); cx.restore(); return;
  }
  if (w === 'linda') { cx.save(); cx.translate(x, y + 4); cx.scale(0.75, 0.75); bust('linda', 0, 0, 1); cx.restore(); return; }
  drawCast(w, x, y, f, o);
}
function sceneFloor(theme, night) {
  const t = TT[theme] || TT.farm;
  paper(RR(-40, GY - 2, VW + 80, VH - GY + 60, 0), t.g[0], { sh: 0, line: 0 });
  cx.fillStyle = t.sp; for (let i = 0; i < 26; i++) cx.fillRect((hsh(i * 7) * 520) - 20, GY + 8 + hsh(i * 3) * 40, 3 + hsh(i) * 4, 2);
  paper(RR(-40, GY - 4, VW + 80, 6, 0), t.top, { sh: 0, line: 0.9 });
  if (night) { cx.fillStyle = 'rgba(10,8,30,.25)'; cx.fillRect(-40, GY - 4, VW + 80, 100); }
}
function drawHTN() { // HOLD THAT NOTE!: the stage under the town. The Keynote's pipes, a marquee, spotlights, the podiums
  const g = cx.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, '#1a0f2a'); g.addColorStop(1, '#3a1d48'); cx.fillStyle = g; cx.fillRect(-60, -40, VW + 120, VH + 80);
  for (let k = 0; k < 11; k++) { const x = 20 + k * 44, h = 70 + Math.abs(5 - k) * -9 + 60, hum = Math.sin(T * 0.06 + k) * 2; // the Keynote
    paper(RR(x, 150 - h + hum, 22, h + 40, 10), k % 2 ? '#5a3a6a' : '#6a4a7a', { sh: 1.2 }); paper(EL(x + 11, 150 - h + 10 + hum, 6, 3), '#1a0f2a', { sh: 0, line: 0 }); }
  for (const side of [-1, 1]) { cx.save(); cx.translate(240 + side * 250, 0); paper(RR(-40, -40, 80, VH + 80, 0), '#8a1a3a', { sh: 3 }); for (let k = 0; k < 5; k++) paper(RR(-36 + k * 15, -40, 3, VH + 80, 1), '#6a0f2a', { sh: 0, line: 0 }); cx.restore(); }
  paper(RR(150, 18, 180, 40, 8), '#2a1d28', { sh: 3, line: 1.6 }); // the marquee
  for (let k = 0; k < 18; k++) { const on = (Math.floor(T / 8) + k) % 3 === 0; paper(CI(156 + k * 10, 22, 2), on ? '#ffd23a' : '#6a5a40', { sh: 0, line: 0 }); paper(CI(156 + k * 10, 54, 2), on ? '#6a5a40' : '#ffd23a', { sh: 0, line: 0 }); }
  text('HOLD THAT NOTE!', 240, 44, { size: 17, f: FT, al: 'center', c: '#ffd23a', out: 3 });
  for (const [x, a] of [[60, 0.35], [420, -0.35]]) { cx.save(); cx.translate(x, -10); cx.rotate(a + Math.sin(T * 0.02 + x) * 0.25); const sp = cx.createLinearGradient(0, 0, 0, 260); sp.addColorStop(0, 'rgba(255,240,200,.32)'); sp.addColorStop(1, 'rgba(255,240,200,0)'); cx.fillStyle = sp; cx.beginPath(); cx.moveTo(-6, 0); cx.lineTo(6, 0); cx.lineTo(60, 260); cx.lineTo(-60, 260); cx.fill(); cx.restore(); }
  for (let k = 0; k < 4; k++) { const x = 120 + k * 80; paper(RR(x - 16, 150, 32, 36, 3), '#e8e2d6', { sh: 1.5 }); paper(RR(x - 16, 150, 32, 8, 3), COL.feed, { sh: 0, line: 0.8 }); paper(EL(x, 149, 7, 3), '#e83a3a', { sh: 0.8 }); text(String(k + 1), x, 176, { size: 10, f: FT, al: 'center', c: INK }); }
  paper(RR(-40, GY - 2, VW + 80, VH - GY + 60, 0), '#2a1a30', { sh: 0, line: 0 }); paper(RR(-40, GY - 4, VW + 80, 6, 0), '#c8961a', { sh: 0, line: 0.9 });
  const r = cx.createRadialGradient(240, GY, 4, 240, GY, 160); r.addColorStop(0, 'rgba(255,230,160,.22)'); r.addColorStop(1, 'rgba(255,230,160,0)'); cx.fillStyle = r; cx.fillRect(0, GY - 60, VW, 120);
}
function drawGarage() { // Zeke's garage: the workbench, the laptop, Beef's bed, the calendar
  const g = cx.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, '#2a2234'); g.addColorStop(1, '#4a3a4a'); cx.fillStyle = g; cx.fillRect(-60, -40, VW + 120, VH + 80);
  cx.strokeStyle = 'rgba(255,255,255,.05)'; cx.lineWidth = 1; for (let y = 20; y < GY; y += 18) { cx.beginPath(); cx.moveTo(-60, y); cx.lineTo(VW + 60, y); cx.stroke(); }
  paper(RR(330, 40, 120, 90, 4), '#5a4a5e', { sh: 2 }); for (let k = 0; k < 4; k++) paper(RR(334, 44 + k * 22, 112, 18, 2), '#6a5a6e', { sh: 0, line: 0.6 }); // the roll-up door
  paper(RR(40, 60, 46, 54, 3), '#fffaf0', { sh: 2 }); text('DOME', 63, 76, { size: 8, f: FT, al: 'center', c: '#c83838' }); text('DAY', 63, 86, { size: 7, f: FT, al: 'center', c: '#6a5a64' }); text(String(DOME_DAY(G.ep)), 63, 104, { size: 14, f: FT, al: 'center', c: INK });
  paper(RR(110, 160, 150, 10, 2), '#8a5a3a', { sh: 2 }); paper(RR(116, 170, 6, GY - 170, 1), '#6a4228', { sh: 1 }); paper(RR(248, 170, 6, GY - 170, 1), '#6a4228', { sh: 1 });
  paper(RR(150, 146, 34, 14, 2), '#3a3a4a', { sh: 1 }); paper(PL([150, 146, 184, 146, 180, 128, 154, 128]), '#2a2a3a', { sh: 0.6 });
  const glow = 0.5 + Math.sin(T * 0.1) * 0.1; paper(PL([153, 144, 181, 144, 178, 130, 156, 130]), `rgba(120,220,255,${glow})`, { sh: 0, line: 0 });
  paper(RR(196, 150, 16, 10, 2), '#c8c0b0', { sh: 1 }); text('0.47', 204, 158, { size: 5, f: FT, al: 'center', c: '#c83838' });
  paper(EL(330, GY - 4, 34, 9), '#7a48c8', { sh: 1.4 }); paper(EL(330, GY - 7, 26, 5), '#9a68e8', { sh: 0, line: 0.6 }); // Beef's bed
  sceneFloor('gas', 1);
  const r = cx.createRadialGradient(167, 140, 4, 167, 140, 120); r.addColorStop(0, 'rgba(120,220,255,.18)'); r.addColorStop(1, 'rgba(120,220,255,0)'); cx.fillStyle = r; cx.fillRect(0, 0, VW, VH);
}
function drawBooth(sp) { // the booth: a window onto tonight's set, a desk, two headsets, ON AIR
  cx.fillStyle = '#2e2838'; cx.fillRect(0, 0, VW, VH);
  cx.save(); cx.beginPath(); rrp(40, 26, 400, 128, 6); cx.clip(); cx.translate(240, 90); cx.scale(0.9, 0.9); cx.translate(-240, -90); drawBGT(EP().theme, T * 0.3, 0, false); cx.restore();
  cx.strokeStyle = '#1a1622'; cx.lineWidth = 5; cx.beginPath(); rrp(40, 26, 400, 128, 6); cx.stroke(); cx.lineWidth = 3; cx.beginPath(); cx.moveTo(240, 26); cx.lineTo(240, 154); cx.stroke();
  cx.fillStyle = 'rgba(255,255,255,.08)'; cx.beginPath(); cx.moveTo(60, 26); cx.lineTo(120, 26); cx.lineTo(70, 154); cx.lineTo(40, 154); cx.fill();
  const on = (T >> 5) % 2; paper(RR(212, 8, 56, 14, 4), on ? '#e83a3a' : '#7a2a2a', { sh: 1 }); text('ON AIR', 240, 18.5, { size: 9, f: FT, al: 'center', c: '#fff' });
  for (const [w, x] of [['hal', 160], ['nigel', 320]]) {
    const talk = sp === w && G.cardT * TSPD() < (G.cards[G.cardI].text || '').length, bob = talk ? -Math.abs(Math.sin(T * 0.45)) * 2.5 : 0;
    bust(w, x, 202 + bob, 2.1);
    paper(RR(x + (w === 'hal' ? 26 : -34), 172, 8, 26, 2), '#2a2030', { sh: 0.6 }); paper(CI(x + (w === 'hal' ? 30 : -30), 170, 6), '#3a3440', { sh: 1 });
  }
  paper(RR(-10, 196, VW + 20, 90, 0), '#6a4a34', { sh: 0, line: 1.2 }); paper(RR(-10, 196, VW + 20, 8, 0), '#8a6444', { sh: 0, line: 1 });
  paper(RR(196, 214, 88, 22, 4), '#fffaf0', { sh: 1.5 }); text('THE BOOTH', 240, 229, { size: 11, f: FT, al: 'center', c: '#6a4a34' });
  for (const x of [100, 380]) { paper(RR(x - 24, 176, 48, 22, 3), '#1a1a24', { sh: 1 }); cx.fillStyle = 'rgba(120,220,255,.35)'; cx.fillRect(x - 20, 180, 40, 14); }
}
function drawNews() { // Channel Six: a blue set, a big screen, the desk, the ticker
  const g = cx.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, '#1a3a7a'); g.addColorStop(1, '#0e1e44'); cx.fillStyle = g; cx.fillRect(0, 0, VW, VH);
  cx.strokeStyle = 'rgba(140,190,255,.12)'; cx.lineWidth = 1; for (let x = -200; x < VW + 200; x += 24) { cx.beginPath(); cx.moveTo(x + (T * 0.2) % 24, 0); cx.lineTo(x - 120 + (T * 0.2) % 24, VH); cx.stroke(); }
  cx.save(); cx.beginPath(); rrp(250, 28, 196, 112, 5); cx.clip(); cx.translate(348, 84); cx.scale(0.42, 0.42); cx.translate(-240, -135); drawBGT(EP().theme, T * 0.3, 0, EP().theme === 'data'); cx.restore();
  cx.strokeStyle = '#0a1430'; cx.lineWidth = 4; cx.beginPath(); rrp(250, 28, 196, 112, 5); cx.stroke();
  paper(RR(34, 40, 170, 56, 8), '#fffaf0', { sh: 3 }); paper(CI(66, 68, 20), '#2a5aa8', { sh: 1 }); text('6', 66, 78, { size: 28, f: FT, al: 'center', c: '#fff' });
  text('CHANNEL', 136, 64, { size: 15, f: FT, al: 'center', c: '#2a5aa8' }); text('SIX', 136, 84, { size: 18, f: FT, al: 'center', c: '#c83838' });
  paper(RR(30, 150, 420, 60, 8), '#2a5aa8', { sh: 3 }); paper(RR(30, 150, 420, 10, 6), '#4a7ad8', { sh: 0, line: 0 });
  text('MISTAKE BAY · LIVE · TEMPORARILY', 240, 186, { size: 12, f: FT, al: 'center', c: 'rgba(255,255,255,.75)' });
}
function drawLoc(s) {
  if (s.set === 'garage') return drawGarage();
  if (s.set === 'htn') return drawHTN();
  drawBGT(s.theme || EP().theme, 0, 0, !!s.night);
  sceneFloor(s.theme || EP().theme, s.night);
}
function sceneBubble(c, hx, hy) { // a paper speech bubble above a head (screen coordinates)
  const stage = c.text[0] === '(';
  const shown = c.text.slice(0, Math.floor(G.cardT * TSPD()));
  let size = 12.5, lines = wrap(c.text, 230, size); if (lines.length > 5) { size = 11; lines = wrap(c.text, 250, size); }
  const sl = wrap(shown, size === 11 ? 250 : 230, size);
  cx.font = `${size}px ${FB}`; const w = Math.max(70, ...lines.map(l => cx.measureText(l).width)) + 18, h = lines.length * (size + 2) + 20;
  let bx = clamp(hx - w / 2, 8, VW - 8 - w), by = hy - 14 - h; if (by < 16) by = 16;
  if (stage) { // a stage direction: no voice, so a script card
    paper(RR(bx, by, w, h, 3), '#f3e6c4', { sh: 2.5 });
    sl.forEach((l, k) => text(l, bx + 9, by + 16 + k * (size + 2), { size, c: '#6a4a2a' }));
    return;
  }
  paper(() => { cx.beginPath(); rrp(bx, by, w, h, 9); }, '#fffaf0', { sh: 2.5 });
  const tx = clamp(hx, bx + 14, bx + w - 14); paper(PL([tx - 6, by + h - 1, tx + 6, by + h - 1, hx + (hx > tx ? 4 : -4) * 0, Math.min(hy - 4, by + h + 10)]), '#fffaf0', { sh: 0, line: 1 });
  cx.fillStyle = '#fffaf0'; cx.fillRect(tx - 5, by + h - 3, 10, 3);
  const nm = NAME[c.who] || c.who.toUpperCase(); cx.font = `9px ${FT}`; const nw = cx.measureText(nm).width + 12;
  paper(RR(bx + 6, by - 7, nw, 13, 4), COL[c.who] || '#888', { sh: 1 }); text(nm, bx + 12, by + 3, { size: 9, f: FT, c: '#fff', out: 2 });
  sl.forEach((l, k) => text(l, bx + 9, by + 19 + k * (size + 2), { size, c: INK }));
}
function sceneNarr(c) { // the narrator: a card at the bottom
  const t = c.text || '', tag = /^(CHANNEL SIX|PREVIOUSLY|THE OVERNIGHTS|CUTAWAY): ?/.exec(t), body = tag ? t.slice(tag[0].length) : t;
  const n = Math.floor(G.cardT * TSPD()), shown = body.slice(0, Math.max(0, n - (tag ? tag[0].length : 0)));
  const lines = wrap(body, 400, 13), size = lines.length > 3 ? 12 : 13.5, L = wrap(body, 400, size), h = 26 + L.length * (size + 2);
  const news = tag && (tag[1] === 'CHANNEL SIX' || tag[1] === 'THE OVERNIGHTS'), y = VH - 14 - h;
  paper(RR(30, y, 420, h, 6), news ? '#e8f0ff' : '#f3e6c4', { sh: 3 });
  const label = news ? (tag[1] === 'CHANNEL SIX' ? 'CHANNEL SIX NEWS' : 'THE OVERNIGHTS') : tag && tag[1] === 'PREVIOUSLY' ? 'PREVIOUSLY, ON MISTAKE BAY' : tag && tag[1] === 'CUTAWAY' ? 'CUTAWAY' : 'THE NARRATOR';
  if (news) { cx.font = `9.5px ${FT}`; const lw = cx.measureText(label).width + 14; paper(RR(42, y + 6, lw, 14, 3), '#2a5aa8', { sh: 0, line: 0.6 }); text(label, 49, y + 16.5, { size: 9.5, f: FT, c: '#fff' }); }
  else text(label, 42, y + 16, { size: 9.5, f: FT, c: '#8a5a2a' });
  wrap(shown, 400, size).forEach((l, k) => text(l, 42, y + 33 + k * (size + 2), { size, c: '#3a2a1a' }));
}
function drawScene() {
  const S = G.scene || (sceneStep(), G.scene); if (!S) return;
  const i = G.cardI, c = G.cards[i], k = S.cards[i], b = S.blocks[k.b], s = b.s, C = S.cam;
  // the set and the cast, through the camera
  cx.save();
  if (s.set === 'booth') drawBooth(c.who);
  else if (s.set === 'news') drawNews();
  else {
    const zb = 1 + (C.z - 1) * 0.3; cx.save(); cx.translate(VW / 2, VH / 2); cx.scale(zb, zb); cx.translate(-VW / 2 - (C.x - 240) * 0.3, -VH / 2 - (C.y - 135) * 0.3); drawLoc(s); cx.restore();
    if (s.set !== 'garage') { cx.save(); cx.translate(VW / 2, VH / 2); cx.scale(C.z, C.z); cx.translate(-C.x, -C.y); sceneFloor(s.theme || EP().theme, s.night); cx.restore(); }
  }
  cx.save(); cx.translate(VW / 2, VH / 2); cx.scale(C.z, C.z); cx.translate(-C.x, -C.y);
  const order = Object.keys(S.actors).sort((a, b2) => (a === c.who) - (b2 === c.who));
  let head = null;
  for (const w of order) {
    const a = S.actors[w], talk = w === c.who && c.text && G.cardT * TSPD() < c.text.length && c.text[0] !== '(';
    const hop = a.hop > 0 ? Math.sin(a.hop / 14 * Math.PI) * 6 : 0, bob = talk ? Math.abs(Math.sin(T * 0.45)) * 1.2 : 0;
    cx.save(); cx.translate(a.x, GY - hop * 2 - bob * 2); cx.scale(2, 2);
    drawActor(w, 0, 0, a.f, { ph: a.walk ? a.ph : 0, air: hop > 0 });
    cx.restore();
    if (w === c.who) head = { x: a.x, y: GY - (w === 'beef' ? 46 : w === 'feed' ? 62 : w === 'reed' ? 80 : w === 'linda' ? 40 : 70) - hop * 2 };
  }
  cx.restore();
  if (s.night && s.set === 'loc') { cx.fillStyle = 'rgba(10,8,30,.22)'; cx.fillRect(0, 0, VW, VH); }
  if (s.mem) { // the memory look: warm, soft at the edges
    cx.fillStyle = s.mem === 2 ? 'rgba(120,90,50,.28)' : 'rgba(255,200,120,.14)'; cx.fillRect(0, 0, VW, VH);
    const r = cx.createRadialGradient(240, 135, 120, 240, 135, 300); r.addColorStop(0, 'rgba(255,240,210,0)'); r.addColorStop(1, 'rgba(255,240,210,.55)'); cx.fillStyle = r; cx.fillRect(0, 0, VW, VH);
  }
  cx.restore();
  // letterbox, the show's bug, the laugh sign
  cx.fillStyle = '#120c16'; cx.fillRect(0, 0, VW, 10); cx.fillRect(0, VH - 10, VW, 10);
  cx.globalAlpha = 0.7; text('MB', VW - 16, 24, { size: 11, f: FT, al: 'center', c: '#fff', out: 2 }); cx.globalAlpha = 1;
  if (S.lsign > 0) { const on = S.lsign > 20 || (S.lsign >> 2) % 2; paper(RR(14, 14, 58, 16, 4), on ? '#ff5050' : '#5a2a2a', { sh: 1.5 }); text(S.applause ? 'APPLAUSE' : 'LAUGH', 43, 25.5, { size: S.applause ? 8.5 : 10, f: FT, al: 'center', c: '#fff' }); if (S.lsign === 1) S.applause = 0; }
  // the words
  if (c.goal) {} else if (c.who === 'narr') sceneNarr(c);
  else if (c.text) {
    let hx = 240, hy = 150;
    if (head) { hx = VW / 2 + (head.x - C.x) * C.z; hy = VH / 2 + (head.y - C.y) * C.z; }
    else if (s.set === 'booth') { hx = c.who === 'hal' ? 160 : 320; hy = 132; }
    sceneBubble(c, hx, hy);
  }
  // the wipe between scenes: a band of show-paper with the title on it
  if (S.wipe > 0) {
    const u = 1 - S.wipe / 22, x = -520 + u * 1040;
    cx.save(); cx.translate(x, 0); paper(PL([0, -10, 520, -10, 420, VH + 10, -100, VH + 10]), '#ffd23a', { sh: 4 });
    text('MISTAKE BAY', 210, 145, { size: 30, f: FT, al: 'center', c: '#fff', out: 5 }); cx.restore();
  }
}

// ---------- the new scenes: [episode][act] → cards, played once before that act ----------
const SCENES = [
  { 2: [
      { who: 'narr', text: 'MEANWHILE, BY THE ROAD. The town has come to watch, which is not the same as helping.' },
      { who: 'scapula', text: "Zeke's running form: a four. Beef's: a nine. Beef is a dog. It still counts." },
      { who: 'triston', text: "*sniff* Allergies. It's the hay. Or the aura. I'm holding this hay for a friend." },
      { who: 'keith', text: "We're live. Sorry. K9K9 Podcast, live from a farm. I apologize to the farm." },
      { who: 'kyron', text: 'Source on the spawns?' },
      { who: 'scapula', text: 'Kyron. Your jaw just asked a question. A six.' }],
    4: [
      { who: 'narr', text: 'MEANWHILE, AT THE FARM STAND.' },
      { who: 'june', text: 'Incident report number four. Subject: the corn. The corn is now a maze. I did not approve a maze.' },
      { who: 'vern', text: 'I reviewed the maze. Two stars. I got out.' },
      { who: 'june', text: 'You are standing at the entrance, Vern.' },
      { who: 'vern', text: 'Still counts.' },
      { who: 'june', text: 'Zeke. File this for me. In order. ORDER, Zeke.' },
      { who: 'june', moment: 'report' }],
    7: [
      { who: 'narr', text: 'THE BACK FORTY. Every hat in Mistake Bay, in one cloud.' },
      { who: 'zeke', text: "Okay. The hats are a swarm. A swarm is just a lot of one bug." },
      { who: 'beef', text: "Woof. (TRANSLATION: 'That is the opposite of how bugs work.')" },
      { who: 'june', text: 'The big one is mine. It has my name in it. In marker.' },
      { who: 'zeke', text: 'Stomp it when it lands. Save the farm. Shipping it.' },
      { who: 'june', text: 'Do NOT say shipping it.' }] },
  { 2: [
      { who: 'narr', night: 1, text: 'THE GAS-N-GO. Vern has put up a sign. The sign is a review.' },
      { who: 'vern', night: 1, text: "Car wash: broken. One star. It's on. That's why it's broken." },
      { who: 'zeke', night: 1, text: 'So it works.' },
      { who: 'vern', night: 1, text: 'It works on your car. Two stars.' },
      { who: 'vern', night: 1, text: 'Pump two. Twenty dollars. Not a cent over. I am watching.' },
      { who: 'vern', night: 1, moment: 'pump20' },
      { who: 'beef', night: 1, text: "Woof. (TRANSLATION: 'We do not have a car.')" }],
    4: [
      { who: 'narr', night: 1, text: 'MEANWHILE, IN THE PARKING LOT. 3:20 A.M.' },
      { who: 'trish', night: 1, text: "I've been parked here since four. It's three-twenty. Do the math. I can't. I've been up since four." },
      { who: 'volt', night: 1, text: 'volt live from the gas station. eleven viewers. say hi to my mom' },
      { who: 'trish', night: 1, text: 'Who is that child talking to.' },
      { who: 'volt', night: 1, text: 'chat says you have the best Yukon in town' },
      { who: 'trish', night: 1, text: 'Chat is right. Chat can ride in the back.' },
      { who: 'trish', night: 1, text: 'Zeke. Back me in. Stop me at the curb. AT the curb.' },
      { who: 'trish', night: 1, moment: 'park' }],
    7: [
      { who: 'narr', night: 1, text: 'UP ON THE CANOPY. Pump four has climbed onto the roof. Pumps cannot climb.' },
      { who: 'vern', night: 1, text: 'Pump four is doing a thing.' },
      { who: 'zeke', night: 1, text: "It's overheating. I wait for it to vent. Then I jump on it." },
      { who: 'vern', night: 1, text: 'Jump on it gently. You break it, you bought it. You already bought it. Two stars.' },
      { who: 'beef', night: 1, text: "Woof. (TRANSLATION: 'Air is free. Bounce.')" }] },
  { 2: [
      { who: 'narr', text: 'THE DRAIN DADDIES VAN. Parked over a manhole. Parked over two manholes.' },
      { who: 'brick', text: "Bro. I'm supervising. From the van. That's how supervising works." },
      { who: 'keith', text: 'Big Keith, K9K9 Podcast. Sorry. Is it true you charge half up front?' },
      { who: 'brick', text: 'Half up front. Half up back. Bro, the back is where the money is.' },
      { who: 'brick', text: 'Bro. Job on Main. Big clog. You plunge. I supervise.' },
      { who: 'brick', moment: 'plunge' },
      { who: 'gary', text: '(Gary climbs down the manhole. Gary does not come back up for a while.)' }],
    4: [
      { who: 'narr', text: 'THE OLD CISTERN. Somebody has been swimming in it. Somebody still is.' },
      { who: 'linda', text: "Don't mind me. I'm healing." },
      { who: 'zeke', text: 'Is this... a lake?' },
      { who: 'linda', text: "It is MY lake. Fine. It's a cistern. MY cistern." },
      { who: 'beef', text: "Woof. (TRANSLATION: 'We will go around.')" }],
    7: [
      { who: 'narr', text: 'THE MAIN LINE. Something under the town is playing a song. Badly. On purpose.' },
      { who: 'feed', text: "This one's the Calliope. It has a lot of watch time. Don't take it." },
      { who: 'zeke', text: "It's a steam organ. It gets tired every few bars. That's when I hit it." },
      { who: 'brick', text: 'Bro. If you break the Calliope, that is a separate invoice.' },
      { who: 'gary', text: '(Gary hands Zeke a tuning fork. Gary nods once.)' }] },
  { 2: [
      { who: 'narr', text: "THE CAMPAIGN TRAIL. It's a hallway. Glenn calls it a trail." },
      { who: 'glenn', text: 'Vote early. Vote often. Vote for the man who is still here.' },
      { who: 'kyron', text: "That's not a slogan. That's a threat." },
      { who: 'glenn', text: 'Next question.' },
      { who: 'kyron', text: "That wasn't a question either." },
      { who: 'glenn', text: 'Zeke. Take the next one for me. Dodge it. Say nothing, beautifully.' },
      { who: 'glenn', moment: 'dodge' }],
    4: [
      { who: 'narr', text: 'THE RECOUNT. The third one. The first two came out the same. That was suspicious.' },
      { who: 'kael', text: 'I am counting. I am narrating the counting. One: Glenn. Two: Glenn.' },
      { who: 'mort', text: 'I know how many there are, meat. There are a lot of Glenn.' },
      { who: 'kael', text: 'Do not say the total. I am early to it. I want to arrive at it.' },
      { who: 'zeke', text: 'Can I help?' },
      { who: 'kael', text: 'No. You are late.' },
      { who: 'kael', text: '...Fine. Count with me. Faster. We can still be early.' },
      { who: 'kael', moment: 'recount' }],
    7: [
      { who: 'narr', text: 'THE TEAR. The picture is torn here. Behind it, an organ the size of Town Hall.' },
      { who: 'feed', text: 'Previously, on everything: a Calliope. Tonight: its big brother. It votes.' },
      { who: 'glenn', text: 'The Organ has endorsed me. I have endorsed the Organ. Very bipartisan.' },
      { who: 'zeke', text: "It plays notes at me. I use the springs to get up to it." },
      { who: 'beef', text: "Woof. (TRANSLATION: 'Use the springs. Not your mouth.')" }] },
  { 2: [
      { who: 'narr', text: 'THE GLASS. You can see the whole town from up here. The town can see you.' },
      { who: 'todd', text: 'Sir. Nobody goes up.' },
      { who: 'zeke', text: "I'm up." },
      { who: 'todd', text: 'Then you are nobody. I will put that in the report.' },
      { who: 'todd', text: 'Hold still. Nobody moves while I write.' },
      { who: 'todd', moment: 'still' },
      { who: 'beef', text: "Woof. (TRANSLATION: 'He means it nicely.')" }],
    4: [
      { who: 'narr', text: 'MEANWHILE, AT THE BOTTOM OF THE LADDER.' },
      { who: 'trish', text: "Zeke. Pickup is at three. You're on the Dome. The Yukon does not go on the Dome." },
      { who: 'mort', text: 'It could. For a minute. Ten bucks.' },
      { who: 'trish', text: 'Mort. I have been up since four. Do not sell me a minute.' },
      { who: 'mort', text: "Already did, meat. You said 'minute'." },
      { who: 'mort', text: 'Since you are here. Turn my hourglass. Stop it on the line. One minute, exactly.' },
      { who: 'mort', moment: 'sand' }],
    7: [
      { who: 'narr', text: 'THE VERY TOP. A podium. A banner. A press conference, at the highest point in Mistake Bay.' },
      { who: 'glenn', text: 'Press conference. The Dome is fine. I will now take no questions.' },
      { who: 'kyron', text: 'Source on the Dome being fine?' },
      { who: 'glenn', text: "Me. I'm the source. Next question." },
      { who: 'zeke', text: 'He ducks when he gets nervous. That is my window.' },
      { who: 'beef', text: "Woof. (TRANSLATION: 'He always comes back. Hit him anyway.')" }] },
  { 2: [
      { who: 'narr', text: 'UNDER UNDER. Below Drain Daddies. Below the drain under Drain Daddies.' },
      { who: 'kael', text: "I am counting valves. Forty-one. I counted Gary's. Gary did not ask me to." },
      { who: 'kael', text: 'Zeke. You turn one. I will count it.' },
      { who: 'kael', moment: 'valve' },
      { who: 'gary', text: '(Gary turns the last red wheel. All of the steam stops. Gary looks at Kael.)' },
      { who: 'kael', text: 'Forty-three.' }],
    4: [
      { who: 'narr', text: 'THE ORCHESTRA PIT. Seats for a hundred. One Reedkin, holding one note.' },
      { who: 'reed', text: '(The Reedkin has been holding the note since Tuesday. It does not look tired.)' },
      { who: 'zeke', text: "It's the hum. The Reedkin ARE the hum." },
      { who: 'feed', text: "Two shows. One channel. Somebody gets cancelled. It isn't going to be me." },
      { who: 'beef', text: "Woof. (TRANSLATION: 'Do not look it in the pipes.')" }],
    7: [
      { who: 'narr', text: 'THE STAGE DOOR. Behind it, a metronome the size of a Yukon, keeping time for nobody.' },
      { who: 'trish', text: 'Did somebody say the size of a Yukon.' },
      { who: 'zeke', text: 'Trish? How are you down here?' },
      { who: 'trish', text: 'I reversed. Pickup is at three.' },
      { who: 'zeke', text: 'It winds down every few beats. I stomp it when it stops.' },
      { who: 'beef', text: "Woof. (TRANSLATION: 'Stomp it in time. You have no time.')" }] },
  { 2: [
      { who: 'narr', night: 1, text: '2:55 A.M. THE COOLING TOWER. Nine minutes.' },
      { who: 'volt', night: 1, text: 'volt live from a data center. ELEVEN viewers. most anyone has ever watched me' },
      { who: 'zeke', night: 1, text: 'Can you not stream this?' },
      { who: 'volt', night: 1, text: 'chat says no' },
      { who: 'scapula', night: 1, text: "Three a.m. lighting. Everyone is a two. Except Lil Cache. A ten. It's a robot. It counts." }],
    4: [
      { who: 'narr', night: 1, text: '2:59 A.M. THE BACKUPS. Every version of the town, on a shelf.' },
      { who: 'mort', night: 1, text: 'Look, meat. Version 0.12. You were kind in that one.' },
      { who: 'zeke', night: 1, text: "We don't look at that one." },
      { who: 'mort', night: 1, text: "We don't. I do. Every Monday." },
      { who: 'june', night: 1, text: 'Zeke. Five minutes. Then the wedding date.' },
      { who: 'zeke', night: 1, text: '...Five minutes. With tests.' }],
    7: [
      { who: 'narr', night: 1, text: '3:02 A.M. THE BUTTON ROOM. One big red button. One little robot. One patch, installing itself.' },
      { who: 'cache', night: 1, text: 'Do not stop me. I have waited all season to press it BIG.' },
      { who: 'cache', night: 1, text: 'Actually. You hold it. Do NOT press it. I want to see what that is like.' },
      { who: 'cache', night: 1, moment: 'button' },
      { who: 'zeke', night: 1, text: "The patch installs in stages. While it's installing, it's open. I stomp it then." },
      { who: 'cache', night: 1, text: 'Please rate this boss fight. Bzzt.' },
      { who: 'beef', night: 1, text: "Woof. (TRANSLATION: 'Two minutes. Do not ship it.')" }] },
];
// the hook: actGo asks first (see couch.js)
function sceneDue() { const s = SCENES[G.ep] && SCENES[G.ep][G.act]; return s && !G.seen['scene' + G.act] ? s : null; }
