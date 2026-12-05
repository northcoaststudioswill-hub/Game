// OOPS IN ADVANCE: quick jobs. Short games inside the cutscenes, set by somebody in the cast: plunge a clog for
// Brick, stop Vern's pump at twenty dollars, file June's report in order, dodge Kyron's question for Glenn, hold
// Lil Cache's button and do NOT press it. A scene card { moment: id } plays one; what happens next depends on how
// you did, and a win pays pate. Five kinds, all playable on keys, a pad, a mouse or a touch screen:
//   mash   - press as fast as you can to fill the bar before time runs out (a click or tap counts)
//   stop   - a number runs up; press to stop it as close to the target as you can
//   zone   - a needle swings; press while it's in the green, three times, the green gets smaller
//   seq    - press the buttons shown, in order
//   resist - press nothing at all until the time is up, whatever they say
'use strict';
const MOMENTS = {
  plunge: { kind: 'mash', host: 'brick', title: "BRICK'S PLUMBING JOB", ask: 'PLUNGE IT!', time: 330, pate: 10,
    taunt: ['Bro. Faster.', 'Half up front. Plunge like it.', 'I am supervising this so hard right now.', 'Put your back into it. Not MY back.'],
    win: ['brick', "Bro. Clear. Five-star plunge. The invoice says I did it."], lose: ['brick', 'Bro. Still clogged. That is a callback. Callbacks are extra.'] },
  pump20: { kind: 'stop', host: 'vern', title: "VERN'S PUMP", ask: 'STOP AT $20.00', target: 20, max: 26, speed: 0.065, unit: '$', pate: 8,
    win: ['vern', 'Twenty even. Three stars. Do not tell anyone I said three.'], lose: ['vern', 'That is not twenty. You owe me the difference. Two stars.'] },
  park: { kind: 'stop', host: 'trish', title: "PARK TRISH'S YUKON", ask: 'STOP AT THE CURB: 0 FT', target: 0, from: 24, max: -6, speed: -0.06, unit: 'ft', pate: 8,
    win: ['trish', 'Perfect. I am still mad. But perfect.'], lose: ['trish', 'That is the curb. That WAS the curb. I have been up since four.'] },
  report: { kind: 'seq', host: 'june', title: "JUNE'S INCIDENT REPORT", ask: 'FILE IT IN ORDER', n: 5, time: 420, pate: 8,
    win: ['june', 'Filed. In triplicate. Thank you. That never happens.'], lose: ['june', 'That is out of order. That is its own incident.'] },
  dodge: { kind: 'seq', host: 'glenn', title: "GLENN'S PRESS CONFERENCE", ask: 'DODGE THE QUESTION', n: 6, time: 400, pate: 8,
    taunt: ['Source on the Dome?', 'Is that a real number?', 'Counterpoint: no.', 'Where did the votes come from?'], tauntWho: 'kyron',
    win: ['glenn', 'Beautiful. You said nothing at all. You are a natural.'], lose: ['kyron', 'That was an answer. I am printing it.'] },
  recount: { kind: 'mash', host: 'kael', title: "KAEL'S RECOUNT", ask: 'COUNT! FASTER!', time: 330, pate: 8, drain: 0.26,
    taunt: ['One. Glenn. Two. Glenn.', 'We are nearly early.', 'Do not skip any. I will know.', 'I narrate. You count.'],
    win: ['kael', 'Counted. Early. Glenn: all of them. I have narrated it.'], lose: ['kael', 'You are late. The count is late. I have never been late.'] },
  still: { kind: 'resist', host: 'todd', title: "OFFICER TODD'S REPORT", ask: 'HOLD STILL. PRESS NOTHING.', time: 280, pate: 8,
    taunt: ['Name: Nobody.', 'Height: up.', 'Do not move. Moving is a second form.', 'Reason for being up: none.', 'Eleven years. Nobody.'],
    win: ['todd', 'Report complete. You were very still. For a nobody.'], lose: ['todd', 'You moved. That is a second report. Stapled to the first.'] },
  valve: { kind: 'zone', host: 'kael', title: 'TURN THE RED VALVE', ask: 'PRESS IN THE GREEN', hits: 3, time: 480, pate: 10,
    win: ['kael', 'Forty-two. Counted. Narrated. Gary nodded at you. I counted that too.'], lose: ['kael', 'That was forty-one and a half. I cannot count a half.'] },
  sand: { kind: 'zone', host: 'mort', title: "MORT'S HOURGLASS", ask: 'STOP THE SAND ON THE LINE', hits: 2, time: 420, pate: 10, vertical: 1,
    win: ['mort', 'A minute, exactly. You have a gift, meat. I am charging you for it.'], lose: ['mort', 'Too much sand. That is a minute and change. The change is mine.'] },
  button: { kind: 'resist', host: 'cache', title: "LIL CACHE'S BUTTON", ask: 'DO NOT PRESS IT', time: 330, pate: 15,
    taunt: ['Press it.', 'It is so red.', 'Everybody presses it.', 'Just a little press.', 'Bzzt. Bzzt. Press.', 'Nobody would know.', 'I would know. Press it.'],
    win: ['cache', 'You did not press it. Nobody has ever not pressed it. Bzzt.'], lose: ['cache', 'You pressed it. Welcome to the club. Bzzt.'] },
};
const SEQ_KEYS = ['jump', 'throw', 'btn', 'left', 'right'];
function momentStart(id) {
  const D = MOMENTS[id], M = { id, D, t: 0, ph: 'intro', v: 0, ok: null, hits: 0, miss: 0, say: null, sayT: 0 };
  if (D.kind === 'stop') M.v = D.from || 0;
  if (D.kind === 'seq') { M.seq = []; let last = ''; while (M.seq.length < D.n) { const k = pick(SEQ_KEYS); if (k !== last) { M.seq.push(k); last = k; } } M.i = 0; }
  if (D.kind === 'zone') { M.a = 0; M.w = 0.3; M.zc = 0.25 + Math.random() * 0.5; }
  return M;
}
const momPress = () => hit.jump || hit.tap || hit.ok || hit.throw || hit.btn;
function upMoment(c) {
  const M = G.mom && G.mom.card === G.cardI ? G.mom : (G.mom = Object.assign(momentStart(c.moment), { card: G.cardI })), D = M.D;
  M.t++;
  if (M.ph === 'intro') { if (M.t === 1) { sfx.ring(); rumble(0.3, 0.3, 90); } if (M.t > 70) { M.ph = 'play'; M.t = 0; sfx.select(); } return; }
  if (M.ph === 'done') {
    if (M.t > 80 && (momPress() || M.t > 200)) momentFinish(M);
    return;
  }
  // talking at you while you work
  if (D.taunt && M.t % 75 === 30) { M.say = pick(D.taunt); M.sayT = 70; }
  if (M.sayT) M.sayT--;
  const end = ok => { M.ok = ok; M.ph = 'done'; M.t = 0; if (ok) { sfx.win(); laugh(); rumble(0.5, 0.6, 200); } else { sfx.wrong(); boo(); rumble(0.7, 0.5, 220); } };
  const T0 = D.time || 600, left = T0 - M.t;
  if (D.kind === 'mash') {
    if (hit.jump || hit.tap || hit.ok || hit.btn || hit.throw) { M.v = Math.min(100, M.v + 8); M.pump = 6; sfx.blip(); rumble(0.1, 0.25, 40); }
    M.v = Math.max(0, M.v - (D.drain || 0.22) * Math.min(1, M.t / 60)); if (M.pump) M.pump--;
    if (M.v >= 99) end(true); else if (left <= 0) end(false);
  } else if (D.kind === 'stop') {
    const k = 1 + M.t / 90; M.v += D.speed * k;
    if (momPress()) { M.err = Math.abs(M.v - D.target); end(M.err <= Math.max(Math.abs(D.speed) * k * 4, Math.abs((D.from || 0) - D.max) * 0.02)); }
    else if ((D.speed > 0 && M.v >= D.max) || (D.speed < 0 && M.v <= D.max)) { M.v = D.max; M.err = Math.abs(M.v - D.target); end(false); }
  } else if (D.kind === 'zone') {
    M.a += 0.028 + M.hits * 0.008; const pos = 0.5 + Math.sin(M.a) * 0.5; M.pos = pos;
    if (momPress()) {
      if (Math.abs(pos - M.zc) <= M.w / 2) { M.hits++; sfx.stamp(); M.w *= SET.assist ? 0.86 : 0.76; M.zc = 0.2 + Math.random() * 0.6; M.flash = 12; if (M.hits >= D.hits) end(true); }
      else { M.miss++; sfx.wrong(); M.shake = 10; if (M.miss >= 3) end(false); }
    }
    if (M.flash) M.flash--; if (M.shake) M.shake--;
    if (M.ph === 'play' && left <= 0) end(false);
  } else if (D.kind === 'seq') {
    const want = M.seq[M.i], got = SEQ_KEYS.find(k => hit[k]) || (hit.tap ? 'jump' : null);
    if (got) {
      if (got === want) { M.i++; sfx.select(); M.flash = 8; if (M.i >= M.seq.length) end(true); }
      else { M.miss++; sfx.wrong(); M.shake = 10; if (M.miss >= 3) end(false); }
    }
    if (M.flash) M.flash--; if (M.shake) M.shake--;
    if (M.ph === 'play' && left <= 0) end(false);
  } else if (D.kind === 'hold') { // hold to raise the note, let go to drop it; keep it inside the moving band
    const on = held.jump || held.ok || held.btn || held.throw || CV_HELD;
    M.vv = (M.vv || 0) + (on ? 0.07 : -0.07); M.vv *= 0.9; M.v = clamp((M.v || 0.3) + M.vv * 0.1, 0, 1);
    M.bc = 0.5 + Math.sin(M.t * 0.018) * 0.28 + Math.sin(M.t * 0.047) * 0.1; M.bw = 0.24 - Math.min(0.08, M.t / 4000);
    M.inB = Math.abs(M.v - M.bc) <= M.bw / 2; if (M.inB) { M.got = (M.got || 0) + 1; if (M.got % 12 === 0) sfx.toot(); }
    if (M.got >= D.need) end(true); else if (left <= 0) end(false);
  } else if (D.kind === 'resist') {
    if (M.t > 20 && (hit.jump || hit.tap || hit.ok || hit.throw || hit.btn)) end(false);
    else if (left <= 0) end(true);
  }
}
function momentFinish(M) {
  const D = M.D, line = M.ok ? D.win : D.lose;
  if (M.ok) { G.pate = (G.pate || 0) + D.pate; G.pateGot = (G.pateGot || 0) + D.pate; G.momWins = (G.momWins || 0) + 1; sfx.pate(); }
  // the answer goes in as the next card, in the same scene
  const i = G.cardI, S = G.scene;
  G.cards = G.cards.slice(); G.cards.splice(i + 1, 0, { who: line[0], text: line[1] });
  if (S) {
    const bi = S.cards[i].b; S.cards.splice(i + 1, 0, { b: bi });
    S.blocks.forEach((b, k) => { if (k > bi) { b.from++; b.last++; for (const w in b.first) b.first[w]++; } else if (k === bi) { b.last++; for (const w in b.first) if (b.first[w] > i) b.first[w]++; } });
  }
  G.mom = null; G.cardI++; G.cardT = 0; cardSound(G.cards[G.cardI]);
}
// ---------- drawing ----------
function drawMoment(c) {
  const M = G.mom; if (!M || M.card !== G.cardI) return;
  const D = M.D, col = COL[D.host] || '#888', sh = M.shake ? Math.sin(M.shake * 2) * 3 : 0;
  cx.save(); cx.translate(sh, 0);
  const x0 = 100, y0 = 26, w = 280, h = 104;
  paper(RR(x0, y0, w, h, 10), '#fffaf0', { sh: 4, line: 1.6 });
  cx.save(); cx.beginPath(); cx.arc(x0 + 2, y0 + 2, 17, 0, 7); cx.fillStyle = col; cx.fill(); cx.clip(); bust(D.host, x0 + 2, y0 + 13, 0.68); cx.restore();
  cx.beginPath(); cx.arc(x0 + 2, y0 + 2, 17, 0, 7); cx.strokeStyle = INK; cx.lineWidth = 1.2; cx.stroke();
  cx.font = `10px ${FT}`; const tw = cx.measureText('QUICK JOB: ' + D.title).width + 14;
  paper(RR(x0 + 24, y0 - 8, tw, 15, 4), col, { sh: 1.5 }); text('QUICK JOB: ' + D.title, x0 + 31, y0 + 3.5, { size: 10, f: FT, c: '#fff', out: 2 });
  text(SET.cbs ? D.ask.replace('GREEN', 'BLUE') : D.ask, x0 + w / 2, y0 + 26, { size: 14, f: FT, al: 'center', c: INK });
  const T0 = D.time || 600, frac = M.ph === 'play' ? Math.max(0, 1 - M.t / T0) : M.ph === 'intro' ? 1 : 0;
  if (M.ph === 'intro') {
    const n = 3 - Math.floor(M.t / 24); text(n > 0 ? String(n) : 'GO!', x0 + w / 2, y0 + 66, { size: 26, f: FT, al: 'center', c: col, out: 4 });
    momHelp(D, x0 + w / 2, y0 + 92);
  } else {
    const bx = x0 + 22, bw = w - 44, by = y0 + 40;
    if (D.kind === 'mash') {
      paper(RR(bx, by, bw, 20, 6), '#e8dccb', { sh: 0, line: 1 });
      paper(RR(bx, by, Math.max(10, bw * M.v / 100), 20, 6), M.v > 80 ? CS().zone : col, { sh: 0, line: 1 });
      if (D.host === 'brick') { const px = bx + bw * M.v / 100; paper(RR(px - 3, by - 14 + (M.pump ? 4 : 0), 6, 16, 2), '#8a5a3a', { sh: 0.6 }); paper(EL(px, by + 3 + (M.pump ? 4 : 0), 9, 5), '#c83838', { sh: 0.8 }); }
      text(Math.floor(M.v) + '%', bx + bw / 2, by + 15, { size: 12, f: FT, al: 'center', c: '#fff', out: 2.5 });
      const p = 1 + Math.sin(T * 0.6) * 0.08; cx.save(); cx.translate(x0 + w / 2, by + 44); cx.scale(p, p); momHelp(D, 0, 0); cx.restore();
    } else if (D.kind === 'stop') {
      const v = M.v, s = D.unit === '$' ? '$' + Math.max(0, v).toFixed(2) : v.toFixed(1) + ' ft';
      paper(RR(x0 + w / 2 - 70, by - 2, 140, 32, 6), '#1a1622', { sh: 1.5 });
      text(s, x0 + w / 2, by + 23, { size: 22, f: FT, al: 'center', c: M.ph === 'done' ? (M.ok ? CS().zone : CS().bad) : '#ffd23a' });
      momHelp(D, x0 + w / 2, by + 50);
    } else if (D.kind === 'zone') {
      const vert = D.vertical, zx = bx, zw = bw;
      paper(RR(zx, by + 4, zw, 16, 8), '#e8dccb', { sh: 0, line: 1 });
      paper(RR(zx + zw * (M.zc - M.w / 2), by + 4, zw * M.w, 16, 6), M.flash ? '#ffffff' : CS().zone, { sh: 0, line: 0.8 });
      const nx = zx + zw * (M.pos || 0); paper(PL([nx - 5, by - 6, nx + 5, by - 6, nx, by + 6]), vert ? '#e8c878' : '#c83838', { sh: 1 }); paper(RR(nx - 1.2, by + 2, 2.4, 20, 1), INK, { sh: 0, line: 0 });
      for (let k = 0; k < D.hits; k++) paper(CI(x0 + w / 2 - (D.hits - 1) * 8 + k * 16, by + 34, 5), k < M.hits ? CS().good : '#e8dccb', { sh: 0, line: 0.8 });
      momHelp(D, x0 + w / 2, by + 52);
    } else if (D.kind === 'seq') {
      const n = M.seq.length, gw = 30, sx = x0 + w / 2 - (n - 1) * gw / 2;
      M.seq.forEach((k, j) => {
        const done = j < M.i, cur = j === M.i, X = sx + j * gw, Y = by + 22;
        if (cur) paper(RR(X - 13, Y - 18, 26, 26, 6), '#ffe680', { sh: 0, line: 0.8 });
        cx.globalAlpha = done ? 0.35 : 1; drawGlyph(momGlyph(k), X - 8, Y, 15, { c: '#c83838' }); cx.globalAlpha = 1;
        if (done) text('✓', X, Y - 2, { size: 14, f: FT, al: 'center', c: CS().good });
      });
      text(M.miss ? `${3 - M.miss} mistake${3 - M.miss === 1 ? '' : 's'} left` : 'press them in order', x0 + w / 2, by + 50, { size: 10, al: 'center', c: '#6a5a64' });
    } else if (D.kind === 'hold') {
      const hx = x0 + 34, hw = w - 68, ty = by - 4, th = 40, py = v => ty + th - v * th, C = CS();
      paper(RR(hx, ty, hw, th, 6), '#1a1622', { sh: 1 });
      cx.save(); cx.beginPath(); rrp(hx, ty, hw, th, 6); cx.clip();
      cx.fillStyle = C.zone; cx.globalAlpha = 0.45; cx.fillRect(hx, py(M.bc + M.bw / 2), hw, M.bw * th); cx.globalAlpha = 1;
      const n = M.trail || (M.trail = []); n.push(M.v); if (n.length > 60) n.shift();
      cx.strokeStyle = M.inB ? C.good : '#ffd23a'; cx.lineWidth = 2.5; cx.beginPath(); n.forEach((v, k) => { const X = hx + hw * 0.7 - (n.length - 1 - k) * 2.4; k ? cx.lineTo(X, py(v)) : cx.moveTo(X, py(v)); }); cx.stroke();
      paper(CI(hx + hw * 0.7, py(M.v), 4.5), M.inB ? C.good : '#ffd23a', { sh: 0.6 }); cx.restore();
      text('♪', hx - 10, ty + 24, { size: 16, f: FT, al: 'center', c: col });
      const pw = hw - 44; paper(RR(hx, by + 41, pw, 6, 3), '#e8dccb', { sh: 0, line: 0.6 }); paper(RR(hx, by + 41, Math.max(4, pw * Math.min(1, (M.got || 0) / D.need)), 6, 3), C.good, { sh: 0, line: 0 });
      text(Math.floor(100 * Math.min(1, (M.got || 0) / D.need)) + '% held', hx + hw, by + 47.5, { size: 8, f: FT, al: 'right', c: INK });
    } else if (D.kind === 'resist') {
      const pulse = 1 + Math.sin(T * 0.3) * 0.06; cx.save(); cx.translate(x0 + w / 2, by + 22); cx.scale(pulse, pulse);
      paper(EL(0, 6, 30, 9), '#2a2030', { sh: 1 }); paper(EL(0, 0, 24, 9), '#e83a3a', { sh: 1.5 }); paper(EL(-6, -3, 8, 2.5), 'rgba(255,255,255,.5)', { sh: 0, line: 0 }); cx.restore();
      text(Math.ceil(Math.max(0, (T0 - M.t)) / 60) + '', x0 + w - 30, by + 26, { size: 18, f: FT, al: 'center', c: col });
      text(glyphMode() === 'touch' ? "don't touch anything" : "don't press anything", x0 + w / 2, by + 50, { size: 10, al: 'center', c: '#6a5a64' });
    }
    paper(RR(x0 + 12, y0 + h - 9, w - 24, 4, 2), '#e8dccb', { sh: 0, line: 0 }); paper(RR(x0 + 12, y0 + h - 9, Math.max(4, (w - 24) * frac), 4, 2), frac < 0.25 ? CS().bad : col, { sh: 0, line: 0 });
  }
  if (M.ph === 'done') {
    cx.save(); cx.translate(x0 + w / 2, y0 + 50); cx.rotate(-0.1); const s = Math.min(1, M.t / 8) * 1.0; cx.scale(s, s);
    paper(RR(-74, -18, 148, 36, 6), M.ok ? CS().good : CS().bad, { sh: 4, line: 2 });
    text(M.ok ? (SET.cbs ? '✓ NAILED IT' : 'NAILED IT') : (SET.cbs ? '✗ NOPE' : 'NOPE'), 0, 9, { size: 22, f: FT, al: 'center', c: '#fff', out: 3 }); cx.restore();
    if (M.ok) text('+' + D.pate + ' PATE', x0 + w / 2, y0 + 88, { size: 12, f: FT, al: 'center', c: '#c8961a' });
  }
  // what they're saying while you work
  if (M.sayT > 0 && M.say) {
    const who = D.tauntWho || D.host, S = G.scene, a = S && S.actors[who], C = S ? S.cam : { x: 240, z: 1 };
    const hx = a ? VW / 2 + (a.x - C.x) * C.z : x0 + w / 2;
    cx.font = `11px ${FB}`; const sw = cx.measureText(M.say).width + 20, bx = clamp(hx - sw / 2, 8, VW - 8 - sw), by = y0 + h + 10;
    paper(RR(bx, by, sw, 20, 8), '#fffaf0', { sh: 2 }); const tx = clamp(hx, bx + 10, bx + sw - 10); paper(PL([tx - 5, by + 19, tx + 5, by + 19, tx, by + 27]), '#fffaf0', { sh: 0, line: 1 }); cx.fillStyle = '#fffaf0'; cx.fillRect(tx - 4, by + 17, 8, 3);
    text(M.say, bx + sw / 2, by + 14, { size: 11, al: 'center', c: INK });
    text(NAME[who] || who, bx + 6, by - 2, { size: 7.5, f: FT, c: COL[who] || '#888', out: 2 });
  }
  cx.restore();
}
function momGlyph(k) { return k === 'left' || k === 'right' ? (glyphMode() === 'keys' ? { cap: k === 'left' ? '←' : '→' } : glyphMode() === 'touch' ? { word: k === 'left' ? '◀' : '▶' } : { cap: k === 'left' ? '◀' : '▶' }) : glyphFor(k); }
function momHelp(D, x, y) {
  const t = glyphMode() === 'touch';
  const s = D.kind === 'mash' ? (t ? 'TAP TAP TAP!' : 'mash {jump}!') : D.kind === 'stop' ? (t ? 'tap to stop it' : '{jump} stop it') : D.kind === 'zone' ? (t ? `tap in the ${SET.cbs ? 'blue' : 'green'}` : `{jump} in the ${SET.cbs ? 'blue' : 'green'}`)
    : D.kind === 'seq' ? 'press what it shows' : D.kind === 'hold' ? (t ? 'hold the screen: up. let go: down' : 'hold {jump}: up. let go: down') : t ? "hands off" : 'hands off the buttons';
  ptext(s, x, y, { size: 12, al: 'center', f: FT, c: INK });
}
function momCtl() {
  const M = G.mom; if (!M || M.card !== G.cardI) return null;
  const k = M.D.kind;
  if (M.ph === 'done') return M.t > 80 ? [['jump', 'next', 'jump']] : [['', M.ok ? 'nailed it' : 'nope', null]];
  if (k === 'mash') return [['jump', 'mash it!', null], ['start', 'skip scene', 'start']];
  if (k === 'stop') return [['jump', 'stop it', null], ['start', 'skip scene', 'start']];
  if (k === 'zone') return [['jump', SET.cbs ? 'press in the blue' : 'press in the green', null], ['start', 'skip scene', 'start']];
  if (k === 'hold') return [['jump', 'hold: note up · let go: down', null], ['start', 'skip scene', 'start']];
  if (k === 'seq') return [['', 'press the buttons shown, in order', null], ['start', 'skip scene', 'start']];
  return [['', 'press NOTHING', null]];
}
