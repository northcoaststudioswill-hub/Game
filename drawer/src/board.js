// ---- the board: the drawer loop, the exit, and every rule ----
// Loop then Escape: circle the drawer collecting fans. With enough fans the gate lets you onto
// the exit path. Reach the drawer's opening and you are carried out: you win.

const LOOP = [], EXIT = [];
const GATES = [4, 25, 40], EXIT_LEN = 4;   // the Crack, the Gate, the Ash Chute (expert review: a third gate so fans matter more than where you stand)
const GATE_NAME = { 4: 'the Crack', 25: 'the Gate', 40: 'the Ash Chute' };
const CALL_HAND = 20;   // exit tiles 0..2, tile 3 is the opening. The Crack and the Ash Chute tunnel to the exit path.
const isGate = i => GATES.includes(i);
const HANG_POOL = [
  ['Rubber Duck Spa', 12, 5], ['Bottle Cap Club', 12, 5],
];
// shortcuts: pass or land on the entrance and you can pay to jump ahead. Hazards: land on them and something goes wrong.
const SHORTCUTS = {
  5: { to: 13, cost: 2, name: 'Bookmark Zipline', lm: 'book' },
  18: { to: 25, cost: 3, name: 'Can Tunnel', lm: 'can' },
  33: { to: 45, cost: 2, name: 'Ashtray Hop', lm: 'ash' },
};
const HAZARDS = { 14: 'book', 20: 'can', 39: 'ash' };
// the route as waypoints [x, y, height]: up the left, over the book, across the top, down the right, around the ashtray
const ASH = { x: 500, y: 572, r: 138, path: 106 }, BOOK = [100, 128, 500, 300], CAN = [[735, 268], [818, 345]], BOOK_FOOT = 4;
function routeWaypoints() {
  // checked so no space sits inside the book, the can or the ashtray's rim (see tests/board-clip.js)
  const WP = [[120, 670, 0], [120, 425, 0], [120, 322, 1.25], [122, 238, 1.25], [152, 203, 1.25], [470, 195, 1.25], [505, 195, 1.25], [590, 195, 0], [885, 195, 0], [885, 645, 0], [865, 665, 0], [700, 665, 0], [640, 615, 0.3]];
  for (let k = 0; k <= 12; k++) { const a = -k / 12 * Math.PI; WP.push([ASH.x + Math.cos(a) * ASH.path, ASH.y + Math.sin(a) * ASH.path, 0.3]); }
  WP.push([360, 615, 0.3], [312, 665, 0]);
  return WP;
}
function buildBoard() {
  LOOP.length = 0; EXIT.length = 0;
  const N = 48, WP = routeWaypoints(), pts = WP.concat([WP[0]]), segs = [];
  let tot = 0;
  for (let i = 0; i < pts.length - 1; i++) { const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); segs.push(d); tot += d; }
  const layout = {
    0: ['start'], 1: ['plus'], 2: ['hang', 'Eraser Lounge', 8, 3], 3: ['junk'], 4: ['plus'], 5: ['plus'], 6: ['minus'], 7: ['duel'],
    8: ['plus'], 9: ['fans'], 10: ['minus'], 11: ['hang', 'Bookworm Nook', 12, 5], 12: ['shop'], 13: ['plus'], 14: ['hazard'], 15: ['junk'],
    16: ['plus'], 17: ['hang', 'Battery Bar', 10, 4], 18: ['plus'], 19: ['junk'], 20: ['hazard'], 21: ['fans'], 22: ['minus'], 23: ['hang', 'Button Bistro', 12, 5],
    24: ['plus'], 25: ['plus'], 26: ['crew'], 27: ['duel'], 28: ['hang', 'Tape Roll Arena', 12, 5], 29: ['junk'], 30: ['shop'], 31: ['hang', 'Thumbtack Tower', 14, 6],
    32: ['minus'], 33: ['plus'], 34: ['junk'], 35: ['fans'], 36: ['plus'], 37: ['hang', 'Glass Dish Diner', 12, 5], 38: ['minus'], 39: ['hazard'],
    40: ['crew'], 41: ['duel'], 42: ['hang', 'Rubber Band Gym', 14, 6], 43: ['plus'], 44: ['fans'], 45: ['plus'], 46: ['junk'], 47: ['hang', 'Sock Lounge', 10, 4],
  };
  for (let i = 0; i < N; i++) {
    let d = i / N * tot, k = 0; while (d > segs[k]) { d -= segs[k]; k++; }
    const t = d / segs[k], a = pts[k], b = pts[k + 1];
    const [type, name, price, rent] = layout[i];
    LOOP.push({ i, x: lerp(a[0], b[0], t), y: lerp(a[1], b[1], t), h: lerp(a[2], b[2], t), type, name, price, rent, owner: null, pile: 0, flash: 0, short: SHORTCUTS[i] || null, hazard: HAZARDS[i] || null });
  }
  for (let k = 0; k < EXIT_LEN; k++) EXIT.push({ x: 960 + k * 85, y: 405 });
  EXIT[EXIT_LEN - 1].x = 1215;
  [0.3, 0.15, 0, 0].forEach((h, k) => EXIT[k].h = h);
}

let G = null;
function newGame(turns) {
  buildBoard();
  const taken = SEATS.map(s => s.char);
  G = {
    turns, round: 1, current: -1, winner: null, msg: null, ui: null, event: null, hand: null, lastEvent: '',
    crewPool: shuffle(CAST.map(c => c.id).filter(id => !taken.includes(id))),
    hangPool: HANG_POOL.slice(), finalPick: false,
    players: SEATS.map((s, i) => ({
      seat: i, char: s.char, cpu: s.cpu, coins: 10, fans: 0, lane: 'loop', pos: 0, wantExit: false,
      hand: [true, true, true, true, true, true], tricks: [], crew: [], anim: null, stats: { won: 0, bought: 0 },
    })),
  };
}
const pname = p => CASTI[p.char].name;
const pcol = p => COLORS[p.seat];
function baseGoal() { return Math.max(8, Math.round(G.turns * 2)); }
function goal(p) { return baseGoal() - (hasPerk(p, 'moth') ? 1 : 0); }        // fixed: nobody gets out without the fans (Lint Moth needs 2 fewer)
// hangouts level up with their owner's fans: every 10 fans adds a level (max 3); rent multiplies by the level
function hangLevel(sp) { return sp.owner == null ? 1 : 1 + Math.min(2, Math.floor(G.players[sp.owner].fans / 10)); }
function rentOf(sp) { return sp.rent * hangLevel(sp) + (sp.owner != null && isFav(G.players[sp.owner], sp) ? 1 : 0); }
function leader() {
  const ps = G.players, top = Math.max(...ps.map(p => p.fans));
  const tops = ps.filter(p => p.fans === top);
  return tops.length === 1 && top > 0 ? tops[0] : null;
}
function onExitRun(p) { return p.lane === 'exit' || p.wantExit; }
function exitTax() {                       // the closer the leader is to escaping, the more everyone else earns
  const l = leader(); if (!l) return 0;
  if (onExitRun(l)) return 3;
  return Math.floor(3 * Math.min(1, l.fans / goal(l)));
}
// swap two players' spots; whoever lands on the way-out path without the fans is put back at the gate instead
function swapSpots(a, b) {
  [a.lane, b.lane] = [b.lane, a.lane]; [a.pos, b.pos] = [b.pos, a.pos]; [a.wantExit, b.wantExit] = [b.wantExit, a.wantExit]; [a.gate, b.gate] = [b.gate, a.gate];
  for (const p of [a, b]) {
    if (p.fans >= goal(p)) continue;
    if (p.lane === 'exit') { p.lane = 'loop'; p.pos = p.gate || GATES[1]; }
    p.wantExit = false;
  }
  a.anim = b.anim = null;
}
function spacePos(p) { return p.lane === 'exit' ? EXIT[p.pos] : LOOP[p.pos]; }
function hangCount(p) { return LOOP.filter(s => s.type === 'hang' && s.owner === p.seat).length; }
function payAmount(p) { return 4 + LOOP.filter(s => s.type === 'hang' && s.owner === p.seat).reduce((n, s) => n + 1 + hangLevel(s) + (isFav(p, s) ? 1 : 0), 0) + 2 * p.crew.length; }

// ---- messages ----
function say(text, dur = 1.1, col = '#fff4e0') {
  G.msg = { text, col, t: 0 };
  const d = TEST ? dur * 0.4 : dur;
  return until(dt => { G.msg.t += dt; return G.msg.t >= d || (G.msg.t > 0.25 && anyHumanPressed('ap')); });
}
function pop(p, text, col = '#fff') { const s = spacePos(p); FLOATS.push({ x: s.x, y: s.y - 50, text, col, t: 0 }); }
let FLOATS = [];
function burst(p, col, n = 12) { if (!BW || !p.toy) return; const v = p.toy.root.position.clone(); v.y += 1.2; BW.world.puffs.add(v, { n, col, glow: col, size: 0.14, spread: 3, up: 6, grav: -14, life: 0.9, grow: 0.2 }); }
function addCoins(p, n) { const before = p.coins; p.coins = Math.max(0, p.coins + n); const d = p.coins - before; if (d) { burst(p, d > 0 ? '#ffc93a' : '#7a6a5a', Math.min(24, 6 + Math.abs(d) * 2)); if (p.toy) { toySquash(p.toy, d > 0 ? -0.6 : 0.8); emote(p.toy, d > 0 ? 'cheer' : 'sulk', d > 0 ? 0.8 : 1.2); } pop(p, (d > 0 ? '+' : '') + d + ' coins', d > 0 ? '#ffd23f' : '#ff7a6b'); sfx(d > 0 ? 'coin' : 'lose'); } return d; }
function addFans(p, n) { const before = p.fans; p.fans = Math.max(0, p.fans + n); const d = p.fans - before; if (d) { burst(p, d > 0 ? '#ff6fa3' : '#6a5a6a', Math.min(30, 10 + Math.abs(d) * 4)); if (p.toy) { if (d > 0) p.cheerT = 1.2; else emote(p.toy, 'sulk', 1.4); } pop(p, (d > 0 ? '+' : '') + d + ' fans', d > 0 ? '#ff8fb3' : '#ff7a6b'); sfx(d > 0 ? 'fan' : 'lose'); } return d; }

// ---- menus: humans choose with the stick and A; CPUs choose with cpuPick ----
// opts: [{label, sub, off}] ; returns index (or -1 for B when cancel is allowed)
async function choose(p, title, opts, cpuPick, extra = {}) {
  if (p.cpu) {
    G.ui = { p, title, opts, sel: clamp(cpuPick(), 0, opts.length - 1), kind: extra.kind || 'list', cpu: true, preview: extra.preview };
    await wait(TEST ? 0.05 : 0.45);
    const s = G.ui.sel; G.ui = null; return s;
  }
  let sel = opts.findIndex(o => !o.off); if (sel < 0) sel = 0;
  if (extra.start != null && !opts[extra.start].off) sel = extra.start;
  G.ui = { p, title, opts, sel, kind: extra.kind || 'list', preview: extra.preview };
  let result = null;
  await until(() => {
    const i = sin(p.seat);
    const step = d => { let s = G.ui.sel; for (let k = 0; k < opts.length; k++) { s = (s + d + opts.length) % opts.length; if (!opts[s].off) break; } if (s !== G.ui.sel) { G.ui.sel = s; sfx('sel'); } };
    if (i.l || i.u) step(-1); if (i.r || i.dn) step(1);
    if (i.ap && !opts[G.ui.sel].off) { result = G.ui.sel; sfx('ok'); return true; }
    if (i.bp && extra.cancel) { result = -1; sfx('no'); return true; }
    return false;
  });
  G.ui = null; return result;
}
async function yesNo(p, title, yes, no, cpuYes) { return (await choose(p, title, [{ label: yes }, { label: no }], () => cpuYes ? 0 : 1)) === 0; }

// ---- movement (also used to preview a card's landing spot) ----
function simMove(p, n, assumeExit = true) {
  let lane = p.lane, pos = p.pos, want = p.wantExit, passStart = false, gateOffer = false, blocked = false;
  const path = [];
  for (let s = 0; s < n; s++) {
    if (lane === 'loop') {
      if (isGate(pos) && want && p.fans >= goal(p)) { lane = 'exit'; pos = 0; }
      else { pos = (pos + 1) % LOOP.length; if (pos === 0) passStart = true; if (isGate(pos) && p.fans >= goal(p) && assumeExit) { want = true; gateOffer = true; } }
    } else {
      if (p.fans < goal(p)) { blocked = true; break; }
      pos++;
    }
    path.push([lane, pos]);
    if (lane === 'exit' && pos >= EXIT_LEN - 1) return { lane, pos, path, escape: true, passStart, gateOffer };
  }
  return { lane, pos, path, escape: false, passStart, gateOffer, blocked, want };
}
async function hopTo(p, lane, pos, d = 0.22, arc = 1.1) {
  const tunnel = p.lane === 'loop' && isGate(p.pos) && p.pos !== GATES[1] && lane === 'exit';
  const from = tunnel ? { x: EXIT[0].x, y: EXIT[0].y + 60 } : spacePos(p); p.lane = lane; p.pos = pos;
  p.anim = { fx: from.x, fy: from.y, fh: from.h || 0, t: 0, d: TEST ? 0.05 : d, arc }; sfx('hop');
  await wait(p.anim.d);
}
// what happens every time a piece arrives on a space while moving
async function arrive(p) {
  if (p.lane === 'exit' && p.pos >= EXIT_LEN - 1) { G.winner = p; return; }
  if (p.lane === 'loop' && p.pos === 0) await payday(p);
  if (p.lane === 'loop' && p.pos === GATES[1]) await gatePayday(p);
  await gateCheck(p);
}
// standing on any gate with the fans opens the way out, whether you arrived there or started your turn there
async function gateCheck(p) {
  if (p.lane === 'loop' && isGate(p.pos) && !p.wantExit && p.fans >= goal(p)) { p.wantExit = true; rec(p.seat, 'board', 'gates'); await say(`${pname(p)} has ${p.fans} fans: ${GATE_NAME[p.pos]} opens the way out!`, 1.3, '#ffe680'); }
}
// the second payday, at the Gate (smaller than the one at the start)
async function gatePayday(p) {
  const n = 3 + 2 * p.crew.length;
  addCoins(p, n); await say(`Gate payday: ${pname(p)} collects ${n} coins.`, 0.8, '#ffe680');
}
// with the fans and 20 coins, The Hand lifts you onto the way-out path
async function maybeCallHand(p) {
  if (p.lane !== 'loop' || p.wantExit || p.fans < goal(p) || p.coins < CALL_HAND) return;
  const yes = await yesNo(p, `You have the fans! Pay ${CALL_HAND} coins to Call the Hand? It lifts you straight onto the way-out path.`, `Call the Hand (${CALL_HAND})`, 'Walk to a gate', true);
  if (!yes) return;
  addCoins(p, -CALL_HAND); rec(p.seat, 'board', 'callHand'); G.event = 'THE HAND'; sfx('event');
  await say(`${pname(p)} calls the Hand!`, 1.0, '#ffcf9e');
  p.gate = GATES[1]; p.wantExit = true; await handCarry(p, 'exit', 0); G.event = null;
}
function cpuTakesShortcut(p, sc) {
  if (p.coins < sc.cost + 2) return false;
  if (sc.lm === 'can') return p.fans >= goal(p) || Math.random() < 0.5;
  return Math.random() < 0.65;
}
async function takeShortcut(p, sc) {
  addCoins(p, -sc.cost);
  await say(`${pname(p)} takes the ${sc.name}!`, 0.8, '#ffe680');
  if (sc.lm === 'can' && BW) BW.canShake = 1;
  await hopTo(p, 'loop', sc.to, sc.lm === 'book' ? 1.0 : 0.8, sc.lm === 'can' ? 0.3 : 2.4);
  if (p.toy) toySquash(p.toy, 1.2);
  await arrive(p);
}
async function moveSteps(p, n) {
  for (let s = 0; s < n; s++) {
    if (p.lane === 'loop') {
      if (isGate(p.pos) && p.wantExit && p.fans >= goal(p)) { p.gate = p.pos; await hopTo(p, 'exit', 0); }
      else await hopTo(p, 'loop', (p.pos + 1) % LOOP.length);
    } else {
      if (p.fans < goal(p)) { await say(`${pname(p)} needs ${goal(p)} fans to keep going toward the way out!`, 1.3, '#ffb0c8'); return; }
      await hopTo(p, 'exit', p.pos + 1);
    }
    await arrive(p);
    if (G.winner) return;
    const sc = p.lane === 'loop' ? LOOP[p.pos].short : null;
    if (sc && p.coins >= sc.cost) {
      const left = n - s - 1;
      const yes = await yesNo(p, `${sc.name}: pay ${sc.cost} coins to jump ahead to space ${sc.to}${sc.lm === 'can' ? ', right at the Gate' : ''}?${left ? ` You still move ${left} more after.` : ''}`, `Take it (${sc.cost})`, 'No thanks', cpuTakesShortcut(p, sc));
      if (yes) { await takeShortcut(p, sc); if (G.winner) return; }
    }
  }
}
async function payday(p) {
  const n = payAmount(p);
  addCoins(p, n);
  if (hasPerk(p, 'battery')) p.bonusStep = true;
  await say(`Payday! ${pname(p)} gets ${n} coins.`, 1.0, '#ffe680');
}

// ---- CPU brain ----
function spaceValue(p, sp) {
  switch (sp.type) {
    case 'plus': return 3; case 'minus': return -3; case 'hazard': return -4; case 'junk': return 1.2; case 'start': return 1;
    case 'duel': return p.coins >= 5 ? 1.5 : 0;
    case 'hang': if (sp.owner == null) return p.coins >= sp.price ? 6 : 0; if (sp.owner === p.seat) return 2; return -rentOf(sp);
    case 'fans': return p.coins >= 4 ? 2 + Math.min(3, Math.floor(p.coins / 4)) * 1.5 : 0;
    case 'shop': return p.coins >= 7 && p.tricks.length < 2 ? 2.5 : 0;
    case 'crew': return p.coins >= (hasPerk(p, 'clip') ? 5 : 10) && p.crew.length < 2 && G.crewPool.length ? 4 : 0;
  }
  return 0;
}
function cpuCardValue(p, v) {
  const m = simMove(p, v);
  if (m.escape) return 1000;
  let s = 0;
  if (m.lane === 'exit') s += 60 + m.pos * 15;
  if (m.gateOffer || m.want) s += 40;
  if (m.passStart) s += payAmount(p) * 0.8;
  if (m.lane === 'loop') { const sp = LOOP[m.pos]; s += spaceValue(p, sp) + sp.pile * 0.8; }
  if (m.lane === 'loop' && p.fans >= goal(p) - 4) { const dg = Math.min(...GATES.map(gi => (gi - m.pos + LOOP.length) % LOOP.length)); s += (14 - Math.min(14, dg)) * (p.fans >= goal(p) ? 4 : 1.5); }
  return s + v * 0.15 + rand(0, 1.2);
}

// ---- a turn ----
async function takeTurn(p) {
  G.current = p.seat;
  if (p.toy) emote(p.toy, 'wave', 1.0);
  babble(p.char, 4);
  await say(`${pname(p)}'s turn`, 0.7, pcol(p));
  if (G.round > G.turns && p.lane === 'loop' && p.fans >= goal(p)) {      // overtime: anyone with the fans starts on the way-out path
    await say(`Overtime! ${pname(p)} has the fans, so the Hand puts them on the way out.`, 1.3, '#ffcf9e');
    p.gate = GATES[1]; p.wantExit = true; await handCarry(p, 'exit', 0);
  }
  await gateCheck(p);
  await maybeCallHand(p);
  let card = null;
  while (card == null) {
    const opts = [], vals = [];
    p.hand.forEach((ok, k) => { if (ok) { opts.push({ label: String(k + 1), card: k + 1 }); vals.push(k + 1); } });
    p.tricks.forEach((t, k) => { opts.push({ label: TRICKS[t].name, sub: TRICKS[t].short, trick: k }); });
    const pickCpu = () => {
      const tk = p.tricks.findIndex(t => TRICKS[t].cpuWants(p));
      if (tk >= 0) return vals.length + tk;
      let bi = 0, bv = -1e9; vals.forEach((v, k) => { const s = cpuCardValue(p, v); if (s > bv) { bv = s; bi = k; } });
      return bi;
    };
    const k = await choose(p, 'Pick a move card', opts, pickCpu, { kind: 'hand' });
    const o = opts[k];
    if (o.trick != null) { const t = p.tricks.splice(o.trick, 1)[0]; await TRICKS[t].use(p); if (G.winner) return; }
    else card = o.card;
  }
  if (hasPerk(p, 'remote') && !p.rewound && card >= 4) { p.rewound = true; await say(`Rewind! ${pname(p)}'s ${card} card comes right back.`, 0.9, '#9fd8ff'); }
  else p.hand[card - 1] = false;
  p.bonusStep = false;
  await moveSteps(p, card);
  if (G.winner) return;
  if (p.bonusStep) { p.bonusStep = false; await say('Quick Charge! One more step.', 0.8, '#ffe680'); await moveSteps(p, 1); if (G.winner) return; }
  await landOn(p);
  if (p.hand.every(h => !h)) { p.hand = [true, true, true, true, true, true]; p.rewound = false; await say(`${pname(p)} used every card. Fresh hand!`, 0.9); }
}

// ---- what each space does ----
async function landOn(p) {
  if (p.lane === 'exit') return;
  const sp = LOOP[p.pos]; sp.flash = 1;
  // rivals sharing a space have something to say
  for (const o of G.players) { if (o === p || o.lane !== 'loop' || o.pos !== p.pos) continue; const rl = rivalLine(p.char, o.char); if (rl) { babble(p.char, 4); await say(`${pname(p)}: "${rl[0]}"`, 1.1, pcol(p)); babble(o.char, 4); await say(`${pname(o)}: "${rl[1]}"`, 1.1, pcol(o)); break; } }
  if (sp.pile) { const n = sp.pile; sp.pile = 0; addCoins(p, n); await say(`${pname(p)} scoops up ${n} spilled coins!`, 1.0, '#ffe680'); }
  if (p.wantExit) return;
  switch (sp.type) {
    case 'plus': addCoins(p, hasPerk(p, 'coin') ? 4 : 3); await wait(0.4); break;
    case 'minus': if (hasPerk(p, 'doodle')) { addCoins(p, 1); await say('Redraw! Doodle turns the -3 into +1.', 0.9, '#c9d9ff'); } else { addCoins(p, -3); await wait(0.4); } break;
    case 'junk': await junkPile(p); break;
    case 'duel': await duelSpace(p); break;
    case 'hang': await hangout(p, sp); break;
    case 'fans': await fanBooth(p); break;
    case 'shop': await trickShop(p); break;
    case 'crew': await lostAndFound(p); break;
    case 'hazard': if (hasPerk(p, 'doodle')) { addCoins(p, 1); await say('Redraw! Doodle erases the hazard and draws a coin instead.', 1.0, '#c9d9ff'); } else await hazard(p, sp); break;
  }
}
async function hazard(p, sp) {
  if (p.toy) knockDown(p.toy, 0, 1, 1.0);
  SHAKE = 10; sfx('fall');
  if (sp.hazard === 'book') {
    await say('PAGE SLIDE! The cover slips and you slide back down the book, dropping 2 coins.', 1.6, '#ffb0a0');
    addCoins(p, -2); await hopTo(p, 'loop', BOOK_FOOT, 0.7, 0.4);
  } else if (sp.hazard === 'can') {
    if (BW) BW.canShake = 1;
    await say('THE CAN ROLLS! It bowls you over and 3 coins go flying.', 1.5, '#ffb0a0');
    const n = Math.min(3, p.coins); addCoins(p, -n); if (n) { const sp2 = LOOP[(p.pos + 2) % LOOP.length]; sp2.pile += n; sp2.flash = 1; }
  } else {
    if (p.coins < 4 && p.fans < 1) { await say('ASH PIT! You get covered in ash, but there was nothing to lose.', 1.4, '#c8c0b8'); return; }
    const opts = [{ label: 'Lose 4 coins', off: p.coins < 4 }, { label: 'Lose 1 fan', off: p.fans < 1 }];
    const k = await choose(p, 'ASH PIT! You fall in the ashtray. What do you lose?', opts, () => p.coins >= 4 ? 0 : 1);
    if (k === 0) addCoins(p, -4); else addFans(p, -1);
  }
}
async function hangout(p, sp) {
  if (sp.owner == null) {
    if (p.coins < sp.price) { await say(`${sp.name} costs ${sp.price}. ${pname(p)} can't afford it.`, 1.1); return; }
    const buy = await yesNo(p, `Buy ${sp.name} for ${sp.price} coins? Visitors pay you ${sp.rent} (more as your fans grow), and it raises your payday.`, `Buy (${sp.price})`, 'Pass', p.coins >= sp.price + 1);
    if (buy) { addCoins(p, -sp.price); sp.owner = p.seat; p.stats.bought++; rec(p.seat, 'board', 'bought'); if (isFav(p, sp) && p.toy) emote(p.toy, 'cheer', 1.6); await say(isFav(p, sp) ? `${pname(p)} owns ${sp.name}, their favourite place! (+1 rent and payday)` : `${pname(p)} owns ${sp.name}!`, 1.0, pcol(p)); }
    return;
  }
  if (sp.owner === p.seat) { const fav = isFav(p, sp); addCoins(p, fav ? 3 : 2); if (fav && p.toy) emote(p.toy, 'cheer', 1.5); await say(fav ? `${sp.name} is ${pname(p)}'s favourite place! The regulars tip 3 coins.` : `Regulars at ${sp.name} tip ${pname(p)} 2 coins.`, 0.9); return; }
  const o = G.players[sp.owner];
  const rent = rentOf(sp), lv = hangLevel(sp);
  const k = await choose(p, `${sp.name} belongs to ${pname(o)}${lv > 1 ? ` (level ${lv}, thanks to their fans)` : ''}. Pay ${rent} coins, or duel them for it?`,
    [{ label: `Pay ${rent}` }, { label: 'Duel the owner', sub: `both put in ${rent}, winner takes it` }],
    () => (p.coins < rent || Math.random() < 0.35) ? 1 : 0);
  if (k === 0) { const paid = -addCoins(p, -rent); o.coins += paid; rec(p.seat, 'board', 'rentPaid', paid); rec(o.seat, 'board', 'rentEarned', paid); await say(`${pname(p)} pays ${pname(o)} ${paid} coins.`, 1.0); return; }
  const a = Math.min(rent, p.coins), b = Math.min(rent, o.coins);
  p.coins -= a; o.coins -= b;
  const w = await duel(p, o, `Hangout duel at ${sp.name}`);
  w.coins += a + b; w.stats.won++;
  await say(`${pname(w)} wins the duel and takes ${a + b} coins!`, 1.3, pcol(w));
}
async function fanBooth(p) {
  const max = Math.min(3, Math.floor(p.coins / 4));
  if (!max) { await say('Fan Booth: 4 coins per fan. Not enough coins.', 1.0); return; }
  const opts = [{ label: 'No thanks' }]; for (let n = 1; n <= max; n++) opts.push({ label: `${n} fan${n > 1 ? 's' : ''}`, sub: `${n * 4} coins` });
  const k = await choose(p, 'Fan Booth: buy some fans? 4 coins each.', opts, () => Math.min(max, Math.floor((p.coins - 2) / 4)), { start: max });
  if (k > 0) { const n = k + (hasPerk(p, 'seed') ? 1 : 0); addCoins(p, -k * 4); addFans(p, n); await say(`${pname(p)} gains ${n} fan${n > 1 ? 's' : ''}!${hasPerk(p, 'seed') ? ' (Grower +1)' : ''}`, 1.0, '#ff8fb3'); }
}
async function trickShop(p) {
  if (p.tricks.length >= 2) { await say('Trick Shop: you can only hold 2 tricks.', 1.0); return; }
  const ids = Object.keys(TRICKS), price = id => TRICKS[id].price - (hasPerk(p, 'receipt') ? 2 : 0);
  const opts = ids.map(id => ({ label: `${TRICKS[id].name} (${price(id)})`, sub: TRICKS[id].short, off: p.coins < price(id) })).concat([{ label: 'Leave' }]);
  const k = await choose(p, 'Trick Shop', opts, () => {
    const l = leader(); if (p.coins >= price('heist') && l && l !== p) return ids.indexOf('heist');
    if (p.coins >= price('drag') && G.players.some(o => o !== p && o.fans >= goal(o) * 0.6)) return ids.indexOf('drag');
    return ids.length;
  });
  if (k < ids.length) { const t = TRICKS[ids[k]]; addCoins(p, -price(ids[k])); p.tricks.push(ids[k]); await say(`${pname(p)} buys ${t.name}.`, 0.9); }
}
async function lostAndFound(p) {
  if (!G.crewPool.length || p.crew.length >= 2) { await say('Lost & Found: nobody is waiting here right now.', 1.0); return; }
  const who = G.crewPool[0], cost = hasPerk(p, 'clip') ? 5 : 10;
  if (p.coins < cost) { await say(`${CASTI[who].name} wants to join, but it costs ${cost} coins.`, 1.1); return; }
  const yes = await yesNo(p, `${CASTI[who].name} is in the Lost & Found. Recruit them for ${cost}? Crew adds 2 to your payday.`, `Recruit (${cost})`, 'Pass', true);
  if (yes) { G.crewPool.shift(); addCoins(p, -cost); p.crew.push(who); await say(`${CASTI[who].name} joins ${pname(p)}'s crew!`, 1.1, pcol(p)); }
}
async function pickTarget(p, title, cpuScore) {
  const others = G.players.filter(o => o !== p);
  const k = await choose(p, title, others.map(o => ({ label: pname(o), sub: `${o.fans} fans, ${o.coins} coins` })), () => {
    let bi = 0, bs = -1e9; others.forEach((o, i) => { const s = cpuScore(o); if (s > bs) { bs = s; bi = i; } }); return bi;
  });
  return others[k];
}
async function duelSpace(p) {
  if (p.coins < 1) { await say('Duel space, but you have no coins to bet.', 1.0); return; }
  const o = await pickTarget(p, 'Duel! Pick someone. You each bet up to 5 coins, winner takes all.', o => o.coins + o.fans * 0.5 + rand(0, 2));
  const a = Math.min(5, p.coins), b = Math.min(5, o.coins);
  p.coins -= a; o.coins -= b;
  const w = await duel(p, o, 'Duel!');
  w.coins += a + b; w.stats.won++;
  await say(`${pname(w)} wins the duel and ${a + b} coins!`, 1.3, pcol(w));
}
async function duel(a, b, label) {
  for (const e of G.players) if (hasPerk(e, 'earbud')) { addCoins(e, 2); await say(`Eavesdrop! ${pname(e)} hears the duel coming and pockets 2 coins.`, 0.9, '#e6d6ff'); }
  // everyone watching can bet 2 coins on who wins; a right guess pays 4
  const bets = [];
  for (const w of G.players) {
    if (w === a || w === b || w.coins < 2) continue;
    const fav = a.fans + rand(-3, 3) >= b.fans ? 0 : 1;
    const k = await choose(w, `Side bet: ${pname(a)} vs ${pname(b)}. Bet 2 coins? A right guess pays 4.`, [{ label: `Bet on ${pname(a)}` }, { label: `Bet on ${pname(b)}` }, { label: 'No bet' }], () => Math.random() < 0.8 ? fav : 2);
    if (k < 2) { addCoins(w, -2); bets.push([w, k === 0 ? a : b]); }
  }
  const ranks = await runMinigame(pickDuelGame(), [a.seat, b.seat], label);
  const win = ranks[a.seat] === ranks[b.seat] ? (Math.random() < 0.5 ? a : b) : ranks[a.seat] < ranks[b.seat] ? a : b;
  const right = bets.filter(([w, on]) => on === win).map(([w]) => w);
  for (const w of right) addCoins(w, 4);
  for (const [w] of bets) { const ok = right.includes(w); rec(w.seat, 'board', 'bets'); rec(w.seat, 'board', ok ? 'betsWon' : 'betsLost'); rec(w.seat, 'board', 'betNet', ok ? 2 : -2); }   // records (profiles.js)
  const los = win === a ? b : a; rec(win.seat, 'board', 'duelsWon'); rec(los.seat, 'board', 'duelsLost');
  if (bets.length) await say(right.length ? `${right.map(pname).join(' and ')} called it: +4 coins!` : 'Nobody called it. The side bets are lost.', 1.1, '#ffe680');
  return win;
}

// ---- trick cards ----
const TRICKS = {
  drag: {
    name: 'Drag Back', price: 6, short: 'pull someone back (off the exit path)',
    cpuWants: p => G.players.some(o => o !== p && onExitRun(o)),
    async use(p) {
      const t = await pickTarget(p, 'Drag Back: who gets pulled back?', o => (onExitRun(o) ? 100 : 0) + o.fans);
      if (onExitRun(t)) { await handGrab(t); t.pos = ((t.lane === 'exit' ? (t.gate || GATES[1]) : t.pos) - 3 + LOOP.length) % LOOP.length; t.lane = 'loop'; t.wantExit = false; t.anim = null; await say(`${pname(p)} drags ${pname(t)} away from the exit!`, 1.4, '#ff9b8a'); }
      else { t.pos = (t.pos - 4 + LOOP.length) % LOOP.length; t.anim = null; await say(`${pname(p)} drags ${pname(t)} back 4 spaces!`, 1.2, '#ff9b8a'); }
      sfx('whoosh');
    },
  },
  heist: {
    name: 'Fan Heist', price: 8, short: 'steal 2 fans',
    cpuWants: p => { const l = leader(); return l && l !== p && l.fans >= 2; },
    async use(p) {
      const t = await pickTarget(p, 'Fan Heist: steal 2 fans from who?', o => o.fans * 2 + (onExitRun(o) ? 20 : 0));
      const n = Math.min(2, t.fans); addFans(t, -n); addFans(p, n);
      await say(`${pname(p)} steals ${n} fans from ${pname(t)}!`, 1.3, '#ff8fb3');
    },
  },
};

// ---- Junk Pile surprises ----
const JUNK = [
  ['Found loose change under a tape roll! +5 coins.', p => addCoins(p, 5)],
  ['A crumb landed on you. Somehow fans love it. +2 fans.', p => addFans(p, 2)],
  ['Rolled under a battery and lost 4 coins.', p => addCoins(p, -4)],
  ['Fan mail from the pen cup! +1 fan and 2 coins.', p => { addFans(p, 1); addCoins(p, 2); }],
  ['Tangled in a hair tie. Embarrassing. -1 fan.', p => addFans(p, -1)],
  ['A free trick card was stuck to a sticky note!', p => { if (p.tricks.length < 2) p.tricks.push(pick(Object.keys(TRICKS))); else addCoins(p, 3); }],
  ['Static cling! You swap places with someone at random.', async p => {
    const o = pick(G.players.filter(x => x !== p));
    swapSpots(p, o);
    await say(`${pname(p)} and ${pname(o)} trade spots!`, 1.1);
  }],
  ['Everyone pays you 1 coin for the drawer gossip.', p => { for (const o of G.players) if (o !== p && o.coins > 0) { o.coins--; p.coins++; } pop(p, '+coins', '#ffd23f'); sfx('coin'); }],
];
const JUNK_GOOD = [5, 4, -4, 4, -2, 3, 0, 2];
async function junkPile(p) {
  let [text, fn] = pick(JUNK);
  if (hasPerk(p, 'crayon')) {
    const [i, j] = shuffle(JUNK.map((x, k) => k)).slice(0, 2);
    const k = await choose(p, 'Pick a Color: Crayon draws two Junk Pile surprises. Keep one.', [{ label: JUNK[i][0] }, { label: JUNK[j][0] }], () => JUNK_GOOD[i] >= JUNK_GOOD[j] ? 0 : 1);
    [text, fn] = JUNK[k ? j : i];
  }
  await say('Junk Pile: ' + text, 1.6, '#e7d2ff');
  await fn(p);
  await wait(0.3);
}

// ---- big events: no warning ----
async function handGrab(p) {
  const s = spacePos(p); G.hand = { x: s.x, y: s.y, t: 0, who: p };
  sfx('whoosh'); await wait(TEST ? 0.1 : 0.7); G.hand = null;
}
// The Hand lifts a toy, carries it across the drawer and drops it
async function handCarry(p, toLane, toPos) {
  const from = p.toy ? p.toy.root.position.clone() : bw(spacePos(p).x, spacePos(p).y, 0.34 + (spacePos(p).h || 0));
  const dst = toLane === 'exit' ? EXIT[toPos] : LOOP[toPos];
  G.hand = { carry: true, who: p, t: 0, from, to: bw(dst.x, dst.y, 0.34 + (dst.h || 0)) };
  p.carried = true; sfx('whoosh');
  await wait(TEST ? 0.2 : 2.3);
  p.lane = toLane; p.pos = toPos; p.carried = false; p.anim = null; G.hand = null;
  if (p.toy) { knockDown(p.toy, 0, 1, 0.8); toySquash(p.toy, 1.4); }
  sfx('thud');
}
const EVENTS = {
  hand: async () => {
    const [a, b] = shuffle(G.players.slice());
    G.event = 'THE HAND'; sfx('event'); SHAKE = 8;
    await say('THE HAND reaches into the drawer!', 1.2, '#ffcf9e');
    const al = a.lane, ap = a.pos, aw = a.wantExit;
    a.wantExit = b.wantExit; b.wantExit = aw;
    const bfrom = spacePos(b);
    b.lane = al; b.pos = ap; b.anim = { fx: bfrom.x, fy: bfrom.y, fh: bfrom.h || 0, t: 0, d: TEST ? 0.05 : 0.9 };
    await handCarry(a, bLaneOf(bfrom), posOf(bfrom));
    for (const q of [a, b]) if (q.fans < goal(q)) { if (q.lane === 'exit') { q.lane = 'loop'; q.pos = q.gate || GATES[1]; q.anim = null; } q.wantExit = false; }
    await say(`It plucked ${pname(a)} up and dropped them where ${pname(b)} was. They swap spots!`, 1.7, '#ffcf9e');
  },
  slam: async () => {
    G.event = 'THE DRAWER SLAMS'; sfx('event'); SHAKE = 26;
    if (BW) { BW.slamT = 0; }
    let spill = 0;
    for (const p of G.players) {
      if (hasPerk(p, 'bug')) { if (p.toy) emote(p.toy, 'taunt', 1.2); pop(p, 'HARD SHELL!', '#9be37a'); continue; }
      if (p.lane === 'exit') { if (p.pos > 0) p.pos--; else { p.lane = 'loop'; p.pos = p.gate || GATES[1]; } }
      else p.pos = (p.pos - 2 + LOOP.length) % LOOP.length;
      if (p.lane === 'loop' && !isGate(p.pos)) p.wantExit = false;
      p.anim = null; const n = Math.min(2, p.coins); p.coins -= n; spill += n;
      if (p.toy) { knockDown(p.toy, -1, 0, 1.4); burst(p, '#ffc93a', 8); }
    }
    if (BW) for (const [x, y] of [[100, 150], [100, 650], [600, 130], [600, 680], [1150, 200], [1150, 640], [400, 400], [800, 400]]) BW.world.puffs.add(bw(x, y, 0.4), { n: 14, col: '#e9dcc4', size: 0.3, spread: 3.5, up: 1.5, life: 1.2 });
    await say('THE DRAWER SLAMS! Everything slides and everyone falls over!', 1.4, '#ffcf9e');
    const sp = pick(LOOP.filter(s => s.type !== 'start')); sp.pile += spill; sp.flash = 1;
    await say(`Everyone slides back and drops coins. ${spill} coins land in a pile. First to land there takes them!`, 1.9, '#ffcf9e');
  },
  junk: async () => {
    G.event = 'NEW JUNK DROPS IN'; sfx('event'); SHAKE = 6;
    const spots = LOOP.filter(s => s.type === 'plus' || s.type === 'minus');
    const sp = pick(spots);
    if (G.hangPool.length && Math.random() < 0.65) {
      const [name, price, rent] = G.hangPool.shift(); Object.assign(sp, { type: 'hang', name, price, rent, owner: null });
      sp.dropT = 0;
      await wait(TEST ? 0.05 : 0.9); sfx('thud'); SHAKE = 14;
      await say(`NEW JUNK DROPS IN! A ${name} lands in the drawer. It's for sale: ${price} coins.`, 1.9, '#ffcf9e');
    } else { sp.type = 'junk'; sp.dropT = 0; await wait(TEST ? 0.05 : 0.9); sfx('thud'); SHAKE = 10; await say('NEW JUNK DROPS IN! A fresh Junk Pile appears.', 1.6, '#ffcf9e'); }
    sp.flash = 1;
  },
};
function bLaneOf(sp) { return EXIT.includes(sp) ? 'exit' : 'loop'; }
function posOf(sp) { const i = EXIT.indexOf(sp); return i >= 0 ? i : LOOP.indexOf(sp); }
async function maybeEvent() {
  if (G.round < 3 || Math.random() > 0.33) return;
  const id = pick(Object.keys(EVENTS).filter(k => k !== G.lastEvent));
  G.lastEvent = id;
  for (const p of G.players) if (p.toy) emote(p.toy, 'gasp', 1.0);
  await EVENTS[id](); G.event = null;
}

// ---- the round minigame and its rewards ----
const PLACE_FANS = [3, 2, 1, 0], PLACE_COINS = [6, 4, 2, 1];
async function roundMinigame() {
  const id = bagPick('round', MINI_IDS);
  const l = leader(), tax = exitTax();
  const ranks = await runMinigame(id, [0, 1, 2, 3], `Round ${G.round} minigame`);
  const rows = G.players.map(p => {
    const place = ranks[p.seat];
    let fans = PLACE_FANS[place], coins = PLACE_COINS[place], bonus = 0;
    if (tax && l && p !== l && place < ranks[l.seat]) bonus = tax;
    p.fans += fans + bonus; p.coins += coins; if (place === 0) p.stats.won++;
    rec(p.seat, 'board', 'coinsEarned', coins); rec(p.seat, 'board', 'fansEarned', fans + bonus);
    return { p, place, fans, coins, bonus };
  }).sort((a, b) => a.place - b.place);
  moodAfterMinigame(ranks); profMini(id, ranks);
  await showResults(MINIS[id].name, rows, tax);
}

// every other round: the two players closest in fans settle it 1-on-1
async function rivalShowdown() {
  let best = null, bd = 1e9;
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) { const a = G.players[i], b = G.players[j], d = Math.abs(a.fans - b.fans) + Math.random() * 0.9; if (d < bd) { bd = d; best = [a, b]; } }
  const [a, b] = best;
  G.current = -1; sfx('event'); SHAKE = 6;
  for (const p of [a, b]) if (p.toy) emote(p.toy, 'taunt', 1.2);
  await say(`RIVAL SHOWDOWN! ${pname(a)} (${a.fans} fans) vs ${pname(b)} (${b.fans} fans). Winner takes a fan and 3 coins!`, 2.2, '#ffcf9e');
  const w = await duel(a, b, 'Rival Showdown'), l = w === a ? b : a;
  w.stats.won++;
  const fan = Math.min(1, l.fans), coins = Math.min(3, l.coins);
  if (fan) addFans(l, -fan); addFans(w, 1); if (coins) { addCoins(l, -coins); addCoins(w, coins); }
  await say(`${pname(w)} wins the showdown!`, 1.4, pcol(w));
}

// ---- the whole game ----
async function playGame(turns) {
  newGame(turns); PAUSE_OK = true;
  setWorld(buildBoardWorld()); makeCameos();                  // toys who aren't playing wander the board (cameos.js)
  scene = BOARD; playMusic('board');
  await say(`Collect ${goal()} fans, then reach the CRACK, the GATE or the ASH CHUTE (or pay 20 coins to Call the Hand) to get on the way out. Fans also power you up in minigames and level up your hangouts.`, 3.6, '#ffe680');
  while (!G.winner) {
    G.current = -1;
    await say(G.round > G.turns ? `Overtime round ${G.round - G.turns}` : `Round ${G.round} of ${G.turns}`, 1.0, '#ffe680');
    if (G.round === G.turns + 1) await say(`OVERTIME! Nobody leaves until someone has ${goal()} fans and walks out the way out.`, 2.2, '#ffb0c8');
    await maybeEvent();
    for (const p of G.players) { await takeTurn(p); if (G.winner) break; }
    if (G.winner) break;
    await roundMinigame();
    for (const p of G.players) { const n = 2 * p.crew.length + (hasPerk(p, 'charger') ? 1 : 0) + (hasPerk(p, 'clip') ? p.crew.length : 0); if (n) addCoins(p, n); }
    if (G.round % 2 === 0) await rivalShowdown();
    if (G.round >= 60) {                          // safety net: a game can't run forever
      G.finalPick = true;
      const w = G.players.slice().sort((a, b) => b.fans - a.fans || b.coins - a.coins)[0];
      await say('The Hand has seen enough. It picks the most-loved thing in the drawer...', 2.2, '#ffcf9e');
      await handGrab(w); G.winner = w; break;
    }
    G.round++;
  }
  sfx('win'); playMusic(null); PAUSE_OK = false;
  await finaleShow(G.winner);                     // the escape, the awards, the best bits (finale.js)
  await winnerScreen(G.winner);
}

// ---- the board in 3D: a wooden drawer with chunky tokens, junk hangouts and a crack of light ----
const SPACE_STYLE = {
  start: ['#ffd84d', 'PAY'], hazard: ['#4a3b33', '!'], plus: ['#4f9dff', '+3'], minus: ['#ff5a4d', '-3'], junk: ['#a87bff', '?'],
  duel: ['#ff9a2e', 'VS'], hang: ['#efe2c8', ''], fans: ['#ff7fab', '♥'], shop: ['#45cf98', 'TRICK'], crew: ['#3fc9d8', 'CREW'],
};
const BS = 1 / 34, BCX = 660, BCY = 412, TS = 1 / 54;   // BS: drawer scale; TS: token and tile size
const bw = (x, y, h = 0) => new THREE.Vector3((x - BCX) * BS, h, (y - BCY) * BS);
let BW = null;
function tokenTex(type) {
  const [col, label] = SPACE_STYLE[type];
  return canvasTex(256, 256, (x, w, h) => {
    const g = x.createRadialGradient(100, 90, 20, 128, 128, 150); g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, col); g.addColorStop(1, col);
    x.fillStyle = col; x.fillRect(0, 0, w, h); x.globalAlpha = 0.35; x.fillStyle = g; x.fillRect(0, 0, w, h); x.globalAlpha = 1;
    x.lineWidth = 14; x.strokeStyle = 'rgba(255,255,255,0.55)'; x.beginPath(); x.arc(128, 128, 104, 0, 7); x.stroke();
    x.fillStyle = '#2a1d14'; x.textAlign = 'center'; x.textBaseline = 'middle';
    if (type === 'fans') { x.save(); x.translate(128, 136); x.scale(5.5, 5.5); x.beginPath(); x.moveTo(0, 9); x.bezierCurveTo(-16, -1, -7, -13, 0, -4.5); x.bezierCurveTo(7, -13, 16, -1, 0, 9); x.fillStyle = '#fff'; x.fill(); x.restore(); return; }
    x.font = `bold ${label.length > 3 ? 62 : 120}px ${FONT}`; x.fillText(label, 128, 136);
  });
}
// a bottle cap: a short cylinder with a crimped edge
function capGeo(r, h) {
  const g = new THREE.CylinderGeometry(r, r * 1.02, h, 63, 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = p.getY(i), d = Math.hypot(x, z);
    if (d < r * 0.97) continue;
    const a = Math.atan2(z, x), k = 1 + 0.05 * Math.cos(a * 21) * (y < h / 2 - 0.01 ? 1 : 0.4);
    p.setX(i, x * k); p.setZ(i, z * k);
  }
  g.computeVertexNormals(); return g;
}
function linerTex() {
  return canvasTex(512, 512, (x, w, h) => {
    x.fillStyle = '#d8c39b'; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(150,110,60,0.22)'; x.lineWidth = 2;
    for (let i = -h; i < w; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + h, h); x.stroke(); x.beginPath(); x.moveTo(i + h, 0); x.lineTo(i, h); x.stroke(); }
    x.fillStyle = 'rgba(160,120,70,0.25)'; for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { x.beginPath(); x.arc(i * 32 + 16, j * 32, 3, 0, 7); x.fill(); }
    for (let i = 0; i < 6; i++) { const gx = Math.random() * w, gy = Math.random() * h, r = 30 + Math.random() * 50; const gr = x.createRadialGradient(gx, gy, 0, gx, gy, r); gr.addColorStop(0, 'rgba(120,80,30,0.14)'); gr.addColorStop(1, 'rgba(120,80,30,0)'); x.fillStyle = gr; x.fillRect(gx - r, gy - r, r * 2, r * 2); }
  }, [3, 1.6]);
}
const BW_tmp = {};
function buildBoardWorld() {
  const world = makeWorld({ bg: '#140c06', camPos: [0.2, 30.5, 22.5], look: [0.2, 0.3, 1.2], shadowBox: 25, sunPos: [26, 12, 3], sun: 2.0, sunCol: '#ffd9a0', hemi: 0.28, sky: '#ffe9c8', ground: '#4a2c16', fog: [46, 95], fov: 38 });
  const sc = world.scene;
  world.sun.target.position.set(-2, 0, 0);
  // the drawer: liner on the floor, tall walls, a thick front panel with a knob, and the gap of light
  const fl = floorPlane(1150 * BS, 600 * BS, linerTex()); fl.position.copy(bw(615, 400)); sc.add(fl);
  sc.add(floorPlane(140, 140, woodTex('#3b2413', 'rgba(20,10,4,0.5)', [12, 12]), -2.6));
  const wallM = mat('#6a3f22', { r: 0.5, cc: 0.35, map: woodTex('#6a3f22', 'rgba(35,18,6,0.45)', [6, 1]) });
  const wh = 2.4, t = 0.7;
  const wall = (x0, y0, x1, y1, th = t, m = wallM, hh = wh) => { const a = bw(x0, y0), b = bw(x1, y1); return mk(roundedBox(Math.abs(b.x - a.x) + th, hh, Math.abs(b.z - a.z) + th, 0.18), m, (a.x + b.x) / 2, hh / 2 - 0.25, (a.z + b.z) / 2, sc); };
  wall(40, 100, 1190, 100); wall(40, 712, 1190, 712, t, wallM, 0.9); wall(40, 100, 40, 700);
  const frontM = mat('#7c4a27', { r: 0.4, cc: 0.6, map: woodTex('#7c4a27', 'rgba(40,20,8,0.4)', [1, 4]) });
  wall(1190, 100, 1190, 318, 1.1, frontM); wall(1190, 492, 1190, 700, 1.1, frontM);
  const knob = new THREE.Group(); knob.position.copy(bw(1238, 600, 0.9)); sc.add(knob);
  mk(new THREE.CylinderGeometry(0.22, 0.3, 0.3, 24), mat('#c8963a', { m: 0.9, r: 0.25 }), 0.15, 0, 0, knob).rotation.z = Math.PI / 2;
  mk(GEO.sphere, mat('#d9a648', { m: 0.95, r: 0.2 }), 0.45, 0, 0, knob).scale.setScalar(0.38);
  // soft dark edges where floor meets wall
  const aoTex = canvasTex(64, 64, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  const ao = (x0, y0, x1, y1, rot) => { const a = bw(x0, y0), b = bw(x1, y1); const len = Math.max(Math.abs(b.x - a.x), Math.abs(b.z - a.z)); const m = mk(new THREE.PlaneGeometry(len, 1.6), new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false }), (a.x + b.x) / 2, 0.015, (a.z + b.z) / 2, sc, false); m.rotation.set(-Math.PI / 2, 0, rot); };
  ao(40, 118, 1190, 118, 0); ao(40, 682, 1190, 682, Math.PI); ao(58, 100, 58, 700, Math.PI / 2);
  // light pouring in through the gap
  const glow = mk(new THREE.PlaneGeometry(174 * BS, wh + 0.4), new THREE.MeshBasicMaterial({ color: '#e8cf90' }), bw(1215, 405).x, wh / 2 - 0.2, bw(1215, 405).z, sc, false);
  glow.rotation.y = -Math.PI / 2;
  const beamTex = canvasTex(256, 64, (x, w, h) => { const g = x.createLinearGradient(w, 0, 0, 0); g.addColorStop(0, 'rgba(255,240,190,0.55)'); g.addColorStop(1, 'rgba(255,240,190,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  for (let k = 0; k < 3; k++) {
    const beam = mk(new THREE.PlaneGeometry(14, 3.8 - k * 0.6), new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, opacity: 0.09 }), bw(900, 405).x, 0.6 + k * 0.6, bw(900, 405).z, sc, false);
    beam.rotation.set(-Math.PI / 2 + 0.15 * k, 0, 0);
  }
  const lamp = new THREE.PointLight('#ffe3a0', 30, 19, 1.6); lamp.position.copy(bw(1170, 405, 1.6)); sc.add(lamp);
  const motes = []; for (let k = 0; k < 40; k++) { const m = mk(GEO.sphereLo, new THREE.MeshBasicMaterial({ color: '#fff6d8', transparent: true, opacity: 0.6 }), 0, 0, 0, sc, false); m.scale.setScalar(rand(0.02, 0.05)); m.userData = { x: rand(860, 1180), y: rand(330, 480), h: rand(0.3, 2.5), s: rand(0.2, 0.6), a: rand(0, 7) }; motes.push(m); }
  // junk around the edges and in the corners, not in the middle
  const J = new THREE.Group(); sc.add(J);
  const put = (obj, x, y, h, ry = 0, rx = 0, rz = 0) => { obj.position.copy(bw(x, y, h)); obj.rotation.set(rx, ry, rz); J.add(obj); return obj; };
  const pencil = new THREE.Group();
  mk(new THREE.CylinderGeometry(0.22, 0.22, 5.2, 6), mat('#f2c533', { r: 0.4, cc: 0.6 }), 0, 0, 0, pencil);
  mk(new THREE.CylinderGeometry(0.02, 0.22, 0.7, 6), mat('#e8c49a', { r: 0.8 }), 0, 2.95, 0, pencil);
  mk(new THREE.CylinderGeometry(0.23, 0.23, 0.35, 12), mat('#c9ccd1', { m: 0.9, r: 0.3 }), 0, -2.75, 0, pencil);
  mk(new THREE.CylinderGeometry(0.22, 0.22, 0.4, 12), mat('#f08aa0', { r: 0.7 }), 0, -3.1, 0, pencil);
  put(pencil, 1000, 150, 0.22, 0.4, 0, Math.PI / 2);
  put(mk(new THREE.TorusGeometry(0.8, 0.34, 16, 40), mat('#e9dcc0', { r: 0.3, cc: 0.8, op: 0.92 })), 1040, 205, 0.34, 0, Math.PI / 2);
  for (let k = 0; k < 2; k++) { const bt = new THREE.Group(); mk(roundCyl(0.3, 1.4, 0.08), mat('#1c1c22', { cc: 1, r: 0.25 }), 0, 0, 0, bt); mk(roundCyl(0.3, 0.5, 0.08), mat('#c43a3a', { cc: 1, r: 0.25 }), 0, 0.85, 0, bt); put(bt, 960 + k * 60, 610 + k * 18, 0.3, 0.3, 0, Math.PI / 2); }
  const key = new THREE.Group(); mk(new THREE.TorusGeometry(0.3, 0.1, 10, 24), mat('#c9a23a', { m: 1, r: 0.25 })).position.set(0, 0, 0); key.add(key.children[0] || new THREE.Group());
  mk(new THREE.TorusGeometry(0.32, 0.1, 10, 24), mat('#c9a23a', { m: 1, r: 0.25 }), 0, 0, 0, key).rotation.x = Math.PI / 2;
  mk(roundedBox(1.1, 0.12, 0.2, 0.04), mat('#c9a23a', { m: 1, r: 0.25 }), 0.75, 0, 0, key);
  for (let k = 0; k < 3; k++) mk(new THREE.BoxGeometry(0.1, 0.12, 0.16), mat('#c9a23a', { m: 1, r: 0.25 }), 0.55 + k * 0.18, 0, 0.16, key);
  put(key, 1100, 645, 0.1, 0.6);
  for (const [x, y, c] of [[80, 150, '#d6524a'], [100, 660, '#4a7bd6'], [1130, 140, '#5bb85b'], [940, 150, '#d6524a']]) put(mk(new THREE.TorusGeometry(0.55, 0.05, 8, 40), mat(c, { r: 0.5 })), x, y, 0.05, rand(0, 3), Math.PI / 2).scale.set(1, 0.65, 1);
  for (const [x, y] of [[955, 290], [1150, 560], [70, 410], [905, 690]]) put(mk(roundCyl(0.36, 0.08, 0.03, 32), mat('#d8a046', { m: 0.9, r: 0.3 })), x, y, 0.05, 0, rand(-0.1, 0.1), rand(-0.1, 0.1));
  put(mk(roundedBox(1.3, 0.5, 0.75, 0.15), mat('#f29bb5', { r: 0.8, cc: 0 })), 1110, 270, 0.25, 0.5);
  for (let k = 0; k < 18; k++) put(mk(GEO.sphereLo, mat('#b49a74', { r: 1, cc: 0 })), rand(60, 1170), rand(115, 690), 0.03).scale.set(0.06, 0.03, 0.06);
  // a red yarn trail joining the spaces, so the route reads at a glance
  const pts = LOOP.map(sp => bw(sp.x, sp.y, 0.06 + sp.h));
  const yarn = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.1);
  mk(new THREE.TubeGeometry(yarn, 400, 0.07, 8, true), mat('#c8323a', { r: 0.8, cc: 0, sheen: 1, sheenColor: '#ff9a9a' }), 0, 0, 0, sc, false).castShadow = true;
  const ex = new THREE.CatmullRomCurve3([bw(LOOP[GATES[1]].x, LOOP[GATES[1]].y, 0.06 + LOOP[GATES[1]].h), ...EXIT.map(e => bw(e.x, e.y, 0.06 + e.h))]);
  mk(new THREE.TubeGeometry(ex, 60, 0.07, 8), mat('#e7b52a', { r: 0.6, em: '#c98a10', ei: 0.3 }), 0, 0, 0, sc, false);
  const tun = new THREE.CatmullRomCurve3([bw(LOOP[GATES[0]].x, LOOP[GATES[0]].y, 0.05 + LOOP[GATES[0]].h), bw(330, 520, 0.04), bw(660, 560, 0.04), bw(EXIT[0].x - 40, EXIT[0].y + 60, 0.05), bw(EXIT[0].x, EXIT[0].y, 0.05)]);
  mk(new THREE.TubeGeometry(tun, 120, 0.035, 6), new THREE.MeshBasicMaterial({ color: '#7a5a20', transparent: true, opacity: 0.45 }), 0, 0, 0, sc, false);
  { const g3 = LOOP[GATES[2]], tc = new THREE.CatmullRomCurve3([bw(g3.x, g3.y, 0.35 + g3.h), bw(700, 470, 0.05), bw(EXIT[0].x - 40, EXIT[0].y + 50, 0.05), bw(EXIT[0].x, EXIT[0].y, 0.05)]);
    mk(new THREE.TubeGeometry(tc, 100, 0.035, 6), new THREE.MeshBasicMaterial({ color: '#7a5a20', transparent: true, opacity: 0.45 }), 0, 0, 0, sc, false); }
  const pool = new THREE.SpotLight('#ffe8c0', 220, 40, 0.75, 0.6, 1.4); pool.position.set(bw(495, 405).x, 18, bw(495, 405).z + 2); pool.target.position.copy(bw(495, 405)); sc.add(pool); sc.add(pool.target);
  // the path climbs: a book ramp up the left, a long row of books along the top, a ruler slide down the right, a pencil bridge at the bottom
  const slab = (x0, y0, h0, x1, y1, h1, w, m) => {
    const a = bw(x0, y0, h0), b = bw(x1, y1, h1), len = a.distanceTo(b);
    const s1 = mk(roundedBox(w, 0.22, len + 1.4, 0.08), m, (a.x + b.x) / 2, (a.y + b.y) / 2 - 0.12, (a.z + b.z) / 2, sc);
    s1.lookAt(b.x, b.y - 0.12, b.z);   // the slab's length runs along +z: point it from a to b
    return s1;
  };
  // THE BOOK: a fat closed hardback lying in the back-left corner. The path climbs its spine, runs over the cover and slides down the pages.
  const coverTex = canvasTex(512, 256, (x, w, h) => {
    x.fillStyle = '#b8362f'; x.fillRect(0, 0, w, h); x.strokeStyle = '#e2b54a'; x.lineWidth = 6; x.strokeRect(14, 14, w - 28, h - 28);
    x.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < 300; i++) x.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    x.fillStyle = '#e2b54a'; x.font = `bold 34px ${FONT}`; x.textAlign = 'center'; x.fillText('TALES FROM', w / 2, 70); x.fillText('THE DRAWER', w / 2, 210);
  });
  const pagesTex = canvasTex(256, 64, (x, w, h) => { x.fillStyle = '#f3ead6'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(120,100,70,0.35)'; for (let i = 3; i < h; i += 3) x.fillRect(0, i, w, 1); });
  const bookM = mat('#ffffff', { map: coverTex, r: 0.55, cc: 0.4 }), pageM = mat('#ffffff', { map: pagesTex, r: 0.8 }), spineM = mat('#a02c26', { r: 0.5, cc: 0.4 });
  { const a = bw(BOOK[0], BOOK[1]), b = bw(BOOK[2], BOOK[3]), bk = mk(roundedBox(b.x - a.x, 1.2, b.z - a.z, 0.1), [pageM, spineM, bookM, mat('#8e2620'), pageM, pageM], (a.x + b.x) / 2, 0.6 - 0.02, (a.z + b.z) / 2, sc); BW_tmp.book = bk; }
  slab(120, 430, -0.05, 120, BOOK[3] + 4, 1.2, 1.7, mat('#3d6fc0', { r: 0.55, cc: 0.3 }));          // a ruler leaned up the spine
  for (const [y, h] of [[395, 0.35], [355, 0.75]]) mk(roundedBox(1.2, h, 1.0, 0.25), mat('#f29bb5', { r: 0.8, cc: 0 }), 0, 0, 0, sc).position.copy(bw(120, y, h / 2 - 0.2));
  slab(BOOK[2] - 2, 195, 1.2, 592, 195, -0.05, 1.7, pageM);                                          // pages fanned out as a slide
  // the bookmark zipline: a ribbon strung from a pencil post by space 5 to the book cover by space 13
  { const A = bw(LOOP[5].x - 30, LOOP[5].y, 2.6), B = bw(LOOP[13].x, LOOP[13].y - 30, 3.3);
    for (const [P0, hh] of [[A, 2.7], [B, 2.1]]) { const post = mk(new THREE.CylinderGeometry(0.12, 0.12, hh, 6), mat('#f2c533', { r: 0.4, cc: 0.6 }), 0, 0, 0, sc); post.position.set(P0.x, P0.y - hh / 2, P0.z); }
    const zc = new THREE.QuadraticBezierCurve3(A, A.clone().lerp(B, 0.5).add(new THREE.Vector3(0, -0.5, 0)), B);
    mk(new THREE.TubeGeometry(zc, 40, 0.06, 6), mat('#e8473f', { r: 0.6, sheen: 1 }), 0, 0, 0, sc, false); }
  // THE CAN: an old soup can on its side, a tunnel from the top row straight to the Gate
  { const soupTex = canvasTex(512, 256, (x, w, h) => { x.fillStyle = '#d33a2c'; x.fillRect(0, 0, w, h * 0.55); x.fillStyle = '#f4efe2'; x.fillRect(0, h * 0.55, w, h * 0.45); x.fillStyle = '#c9a23a'; x.fillRect(0, h * 0.52, w, 8); x.fillStyle = '#fff4e0'; x.font = `bold 64px ${FONT}`; x.textAlign = 'center'; x.fillText('SOUP', w / 2, 100); x.fillStyle = '#d33a2c'; x.font = `bold 34px ${FONT}`; x.fillText('CONDENSED', w / 2, 200); x.fillStyle = 'rgba(80,40,10,0.35)'; for (let i = 0; i < 40; i++) x.fillRect(Math.random() * w, Math.random() * h, rand(4, 30), rand(2, 6)); });
    const a = bw(CAN[0][0], CAN[0][1], 1.25), b = bw(CAN[1][0], CAN[1][1], 1.25), len = a.distanceTo(b), can = new THREE.Group(); sc.add(can);
    can.position.copy(a).lerp(b, 0.5); can.lookAt(b); BW_tmp.can = can;
    const body = mk(new THREE.CylinderGeometry(1.25, 1.25, len, 40, 1, true), [mat('#ffffff', { map: soupTex, r: 0.4, m: 0.2, cc: 0.6, double: true })], 0, 0, 0, can); body.rotation.x = Math.PI / 2;
    mk(new THREE.CylinderGeometry(1.2, 1.2, len - 0.05, 32, 1, true), mat('#9aa0a8', { m: 0.9, r: 0.35, double: true }), 0, 0, 0, can).rotation.x = Math.PI / 2;
    for (const z of [-len / 2, len / 2]) { const r = mk(new THREE.TorusGeometry(1.25, 0.09, 10, 40), mat('#c9ccd1', { m: 1, r: 0.25 }), 0, 0, z, can); }
    const lid = mk(new THREE.CylinderGeometry(1.2, 1.2, 0.05, 32), mat('#c9ccd1', { m: 1, r: 0.3 }), 0.9, 0.3, len / 2 + 0.6, can); lid.rotation.set(Math.PI / 2 + 0.9, 0.4, 0);
  }
  // THE ASHTRAY: a heavy glass dish; the path loops around inside it. Ash in the middle, a burnt match and a coin or two.
  { const c = bw(ASH.x, ASH.y, 0), glass = mat('#bfe4e8', { r: 0.05, cc: 1, op: 0.38, m: 0 });
    mk(new THREE.CylinderGeometry(ASH.r * BS, (ASH.r + 6) * BS, 0.28, 48), glass, c.x, 0.14, c.z, sc).receiveShadow = true;
    // the rim has two notches (like an ashtray's rests) exactly where the path crosses it
    const notch = [33, 34, 35, 36, 43, 44].map(i => LOOP[i]).filter(t => Math.abs(Math.hypot(t.x - ASH.x, t.y - ASH.y) - ASH.r) < 30).map(t => Math.atan2(t.y - ASH.y, t.x - ASH.x));
    const gaps = notch.map(a => [a - 0.24, a + 0.24]).sort((u, v) => u[0] - v[0]);
    for (let k = 0; k < gaps.length; k++) {
      const from = gaps[k][1], to = (k + 1 < gaps.length ? gaps[k + 1][0] : gaps[0][0] + Math.PI * 2);
      const rim = mk(new THREE.TorusGeometry(ASH.r * BS, 0.22, 12, 48, to - from), mat('#d6f0f2', { r: 0.05, cc: 1, op: 0.55 }), c.x, 0.34, c.z, sc); rim.rotation.set(Math.PI / 2, 0, from);
    }
    if (!gaps.length) mk(new THREE.TorusGeometry(ASH.r * BS, 0.22, 12, 64), mat('#d6f0f2', { r: 0.05, cc: 1, op: 0.55 }), c.x, 0.34, c.z, sc).rotation.x = Math.PI / 2;
    const ash = mk(new THREE.SphereGeometry(1.6, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat('#8d8a86', { r: 1, cc: 0 }), c.x, 0.26, c.z + 0.6, sc); ash.scale.set(1, 0.35, 0.8);
    for (let k = 0; k < 14; k++) mk(GEO.sphereLo, mat(pick(['#6f6c68', '#a8a5a0', '#4a4744']), { r: 1, cc: 0 }), c.x + rand(-1.6, 1.6), 0.3, c.z + 0.6 + rand(-1, 1), sc).scale.set(0.12, 0.05, 0.12);
    const match = new THREE.Group(); match.position.set(c.x + 0.6, 0.36, c.z + 1.3); match.rotation.y = 0.7; sc.add(match);
    mk(roundedBox(1.6, 0.08, 0.08, 0.02), mat('#d9b27a', { r: 0.8 }), 0, 0, 0, match); mk(GEO.sphere, mat('#2a2220', { r: 0.9 }), 0.85, 0, 0, match).scale.set(0.12, 0.1, 0.1);
    // the ashtray hop: a dotted arc straight across the dish from space 33 to 45
    const A = bw(LOOP[33].x, LOOP[33].y, 0.4), B = bw(LOOP[45].x, LOOP[45].y, 0.4), hc = new THREE.QuadraticBezierCurve3(A, A.clone().lerp(B, 0.5).add(new THREE.Vector3(0, 2.4, 0.4)), B);
    for (let k = 1; k < 14; k++) { const d = mk(GEO.sphereLo, mat('#ffe680', { em: '#ffd04a', ei: 0.6 }), 0, 0, 0, sc, false); d.position.copy(hc.getPoint(k / 14)); d.scale.setScalar(0.09); }
  }
  // living junk: a wind-up robot, a buzzing phone, a rolling pen
  const robot = new THREE.Group(); sc.add(robot);
  mk(roundedBox(0.7, 0.8, 0.55, 0.12), mat('#c9ccd1', { m: 0.8, r: 0.3 }), 0, 0.65, 0, robot);
  mk(roundedBox(0.5, 0.4, 0.45, 0.1), mat('#c9ccd1', { m: 0.8, r: 0.3 }), 0, 1.25, 0, robot);
  for (const sx of [-1, 1]) { mk(GEO.sphere, mat('#ff4a3a', { em: '#ff2a1a', ei: 1 }), sx * 0.12, 1.28, 0.23, robot, false).scale.setScalar(0.06); mk(roundedBox(0.16, 0.3, 0.16, 0.05), mat('#8a8f98', { m: 0.8 }), sx * 0.18, 0.15, 0, robot); }
  const windKey = new THREE.Group(); windKey.position.set(0, 0.7, -0.32); robot.add(windKey);
  mk(new THREE.CylinderGeometry(0.03, 0.03, 0.25, 8), mat('#c8963a', { m: 1 }), 0, 0, -0.12, windKey).rotation.x = Math.PI / 2;
  mk(new THREE.TorusGeometry(0.12, 0.03, 6, 16), mat('#c8963a', { m: 1 }), 0, 0, -0.25, windKey);
  const phone = new THREE.Group(); sc.add(phone); phone.position.copy(bw(1080, 330, 0.08));
  mk(roundedBox(1.0, 0.12, 1.9, 0.12), mat('#1d1f24', { r: 0.2, cc: 1 }), 0, 0, 0, phone);
  const screen = mk(new THREE.PlaneGeometry(0.85, 1.7), new THREE.MeshBasicMaterial({ color: '#1c2a3a' }), 0, 0.065, 0, phone, false); screen.rotation.x = -Math.PI / 2;
  const pen = new THREE.Group(); sc.add(pen);
  mk(new THREE.CylinderGeometry(0.13, 0.13, 2.2, 12), mat('#2a55d0', { cc: 1 }), 0, 0, 0, pen); mk(new THREE.ConeGeometry(0.13, 0.3, 12), mat('#c9ccd1', { m: 1 }), 0, 1.25, 0, pen);
  pen.rotation.z = Math.PI / 2; pen.rotation.y = Math.PI / 2;
  // tokens: bottle caps
  for (const sp of LOOP) {
    const g = new THREE.Group(); g.position.copy(bw(sp.x, sp.y, sp.h)); sc.add(g); sp.grp = g;
    if (sp.type === 'hang') buildHangout(sp);
    else {
      const big = sp.type === 'start', r = (big ? 42 : 35) * TS;
      const col = SPACE_STYLE[sp.type][0];
      sp.tok = mk(capGeo(r, 0.34), [mat(col, { r: 0.25, m: 0.55, cc: 1 }), mat('#ffffff', { r: 0.3, cc: 1, map: tokenTex(sp.type) }), mat(col)], 0, 0.17, 0, g);
    }
    if (isGate(sp.i)) {
      sp.ring = mk(new THREE.TorusGeometry(1.0, 0.08, 10, 48), mat('#ffd84d', { em: '#ffcc33', ei: 1.1 }), 0, 0.38, 0, g, false); sp.ring.rotation.x = Math.PI / 2;
    }
    const pile = new THREE.Group(); g.add(pile); sp.pileMesh = pile;
    for (let k = 0; k < 5; k++) mk(roundCyl(0.2, 0.07, 0.025, 24), mat('#f2b632', { m: 0.8, r: 0.3 }), 0.45 + rand(-0.05, 0.05), 0.4 + k * 0.08, -0.4 + rand(-0.05, 0.05), pile);
  }
  const crack = mk(new THREE.PlaneGeometry(1.8, 0.6), new THREE.MeshBasicMaterial({ map: canvasTex(256, 80, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#120802'; x.lineWidth = 14; x.lineJoin = 'round'; x.beginPath(); x.moveTo(5, 40); x.lineTo(60, 25); x.lineTo(95, 55); x.lineTo(150, 22); x.lineTo(200, 48); x.lineTo(250, 35); x.stroke(); x.strokeStyle = 'rgba(255,225,140,0.95)'; x.lineWidth = 4; x.stroke(); }), transparent: true, depthWrite: false }), 0, 0.02, 0, sc, false);
  crack.rotation.x = -Math.PI / 2; crack.position.copy(bw(212, LOOP[GATES[0]].y, 0.02));
  EXIT.forEach((e, k) => {
    const last = k === EXIT_LEN - 1, r = (last ? 46 : 30) * TS;
    const m = mk(capGeo(r, 0.3), [mat('#d6a92a', { r: 0.25, m: 0.7, cc: 1 }), mat('#ffd04a', { r: 0.3, em: '#ffb020', ei: last ? 0.35 : 0.08, map: last ? canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#fff6c4'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a1d14'; x.font = `bold 52px ${FONT}`; x.textAlign = 'center'; x.fillText('WAY', 128, 118); x.fillText('OUT', 128, 172); }) : null }), mat('#d6a92a')], 0, 0.15, 0, sc);
    m.position.copy(bw(e.x, e.y, 0.15 + e.h)); e.mesh = m;
    if (e.h > 0) mk(roundedBox(1.3, e.h, 1.3, 0.1), mat('#c9a26a', { r: 0.6 }), 0, 0, 0, sc).position.copy(bw(e.x, e.y, e.h / 2 - 0.02));
  });
  for (const p of G.players) {
    p.toy = makeToy(p.char, SEATS[p.seat].look); p.toy.root.scale.setScalar(0.85); sc.add(p.toy.root);
    mk(new THREE.CylinderGeometry(0.5, 0.5, 0.04, 32), mat(COLORS[p.seat], { r: 0.4, op: 0.9 }), 0, 0.03, 0, p.toy.root, false);
    p.crewToys = [];
    const s = spacePos(p); p.toy.root.position.copy(bw(s.x, s.y, 0.34 + (s.h || 0))); p.toy.yaw = 0;
  }
  const hand = new THREE.Group(); sc.add(hand); hand.visible = false;
  const skin = mat('#f1c29b', { r: 0.55, cc: 0.2, sheen: 0.3 });
  mk(roundedBox(2.2, 0.9, 2.4, 0.4), skin, 0, 0, 0, hand);
  for (let f = 0; f < 4; f++) { const fg = mk(GEO.capsule(0.27, 1.3), skin, -0.78 + f * 0.52, -0.1, 1.7 + (f === 1 || f === 2 ? 0.2 : 0), hand); fg.rotation.x = Math.PI / 2 + 0.5; }
  const th = mk(GEO.capsule(0.3, 1.0), skin, 1.35, 0, 0.4, hand); th.rotation.set(Math.PI / 2, 0, -0.8);
  mk(new THREE.CylinderGeometry(1.15, 1.2, 6, 24), mat('#3f6cc4', { r: 0.8 }), 0, 0, -4, hand).rotation.x = Math.PI / 2;
  hand.rotation.x = 0.9;
  const markRing = mk(new THREE.TorusGeometry(0.95, 0.09, 10, 48), mat('#ffffff', { em: '#ffffff', ei: 0.6 }), 0, 0.42, 0, sc, false); markRing.rotation.x = Math.PI / 2; markRing.visible = false;
  const dots = []; for (let k = 0; k < 8; k++) { const d = mk(GEO.sphere, mat('#ffffff', { em: '#ffffff', ei: 0.5 }), 0, 0.45, 0, sc, false); d.scale.setScalar(0.13); d.visible = false; dots.push(d); }
  BW = { world, book: BW_tmp.book, can: BW_tmp.can, canShake: 0, hand, markRing, dots, lamp, glow, motes, robot, key: windKey, phone, screen, pen, tape: J.children.find(o => o.geometry && o.geometry.type === 'TorusGeometry' && o.position.y > 0.3) };
  world.tick = boardTick;
  return world;
}
function buildHangout(sp) {
  const g0 = sp.grp;
  sp.base = mk(roundedBox(1.5, 0.36, 1.5, 0.16), mat('#efe2c8', { r: 0.5, cc: 0.4 }), 0, 0.18, 0, g0);
  const g = new THREE.Group(); g0.add(g); sp.prop = g; g.scale.setScalar(0.95); g.position.set(...(sp.y > 630 ? [0.5, -0.22, -0.05] : [0, -0.22, -0.44])); if (sp.y <= 630) g.scale.setScalar(0.86);
  const kinds = {
    'Eraser Lounge': () => { mk(roundedBox(1.0, 0.55, 0.65, 0.12), mat('#f29bb5', { r: 0.8, cc: 0 }), 0, 0.58, 0, g); mk(roundedBox(1.0, 0.25, 0.66, 0.08), mat('#6fa8dc', { r: 0.7 }), 0, 0.95, 0, g); },
    'Battery Bar': () => { mk(new THREE.CylinderGeometry(0.3, 0.3, 0.9, 24), mat('#1e1e22', { cc: 0.9 }), -0.2, 0.75, 0, g); mk(new THREE.CylinderGeometry(0.3, 0.3, 0.3, 24), mat('#e0a12a', { m: 0.3, cc: 1 }), -0.2, 1.35, 0, g); mk(new THREE.CylinderGeometry(0.22, 0.22, 0.6, 24), mat('#c43a3a', { cc: 0.8 }), 0.4, 0.6, 0.1, g); },
    'Tape Roll Arena': () => { const t = mk(new THREE.TorusGeometry(0.5, 0.22, 14, 32), mat('#e9dcc0', { cc: 0.8, op: 0.92 }), 0, 0.82, 0, g); },
    'Button Bistro': () => { for (let k = 0; k < 3; k++) { const b = mk(new THREE.CylinderGeometry(0.42 - k * 0.08, 0.42 - k * 0.08, 0.14, 24), mat(['#e56b6f', '#4ea8de', '#f4d35e'][k], { cc: 0.8 }), 0, 0.37 + k * 0.15, 0, g); } },
    'Rubber Band Gym': () => { for (let k = 0; k < 3; k++) { const b = mk(new THREE.TorusGeometry(0.45, 0.06, 8, 32), mat(['#d6524a', '#5bb85b', '#4a7bd6'][k], { r: 0.5 }), 0, 0.5 + k * 0.22, 0, g); b.rotation.set(Math.PI / 2 + k * 0.3, k * 0.6, 0); } },
    'Sock Lounge': () => { const sk = mat('#e8473f', { r: 0.9, cc: 0 }); mk(new THREE.TorusGeometry(0.24, 0.14, 10, 20), sk, 0.08, 0.52, 0, g).rotation.x = Math.PI / 2; mk(new THREE.TorusGeometry(0.24, 0.09, 8, 20), mat('#f4efe2', { r: 0.9, cc: 0 }), 0.08, 0.66, 0, g).rotation.x = Math.PI / 2; },
    'Bookworm Nook': () => { for (let k = 0; k < 3; k++) mk(roundedBox(0.75 - k * 0.08, 0.16, 0.55, 0.03), mat(['#3d6fc0', '#3f9a55', '#d9a52a'][k], { r: 0.6, cc: 0.2 }), 0, 0.45 + k * 0.17, 0, g).rotation.y = k * 0.3; },
    'Glass Dish Diner': () => { mk(new THREE.CylinderGeometry(0.42, 0.32, 0.18, 24), mat('#cfe9ec', { r: 0.05, cc: 1, op: 0.75 }), 0, 0.45, 0, g); mk(GEO.sphere, mat('#d9a45a', { r: 0.8 }), 0, 0.55, 0, g).scale.set(0.22, 0.08, 0.22); },
    'Thumbtack Tower': () => { mk(new THREE.CylinderGeometry(0.45, 0.45, 0.16, 24), mat('#e5453c', { cc: 1 }), 0, 1.05, 0, g); mk(new THREE.CylinderGeometry(0.22, 0.3, 0.45, 24), mat('#e5453c', { cc: 1 }), 0, 0.8, 0, g); mk(new THREE.ConeGeometry(0.05, 0.4, 8), mat('#c9ccd1', { m: 1, r: 0.2 }), 0, 0.42, 0, g).rotation.x = Math.PI; },
  };
  (kinds[sp.name] || (() => { mk(roundedBox(0.8, 0.6, 0.8, 0.1), mat('#f4f1e8'), 0, 0.6, 0, g); mk(new THREE.ConeGeometry(0.66, 0.5, 4), mat('#a4552c'), 0, 1.15, 0, g).rotation.y = Math.PI / 4; }))();
  sp.builtAs = sp.name;
}
let _lastBoardSel = null;
// toys waiting on the board chat now and then: a catchphrase, or a jab at a rival standing nearby
function boardChatter(dt) {
  G.bubbles = (G.bubbles || []).filter(b => (b.t += dt) < 2.6);
  G.chatT = (G.chatT ?? rand(4, 8)) - dt;
  if (G.chatT > 0 || G.ui || G.hand || G.winner) return;
  G.chatT = rand(6, 12);
  const idle = G.players.filter(p => p.seat !== G.current && p.toy && !p.anim && !p.carried);
  if (!idle.length) return;
  const p = pick(idle);
  const rival = G.players.find(o => o !== p && o.lane === p.lane && Math.abs(o.pos - p.pos) <= 2 && rivalLine(p.char, o.char));
  const friend = !rival && G.players.find(o => o !== p && o.lane === p.lane && Math.abs(o.pos - p.pos) <= 2 && friendOf(p.char, o.char));
  const text = rival ? rivalLine(p.char, rival.char)[0] : friend ? friendOf(p.char, friend.char)[0] : p.moodState && Math.random() < 0.5 ? pick(MOOD_LINES[p.moodState]) : pick(CATCH[p.char]);
  G.bubbles.push({ p, text, t: 0 }); babble(p.char, 4); emote(p.toy, rival ? 'taunt' : 'wave', 1.0);
  if (friend) setTimeout(() => { if (G && G.bubbles) { G.bubbles.push({ p: friend, text: friendOf(p.char, friend.char)[1], t: 0 }); babble(friend.char, 4); if (friend.toy) emote(friend.toy, 'cheer', 0.9); } }, TEST ? 10 : 1100);
  if (rival) setTimeout(() => { if (G && G.bubbles) { G.bubbles.push({ p: rival, text: rivalLine(p.char, rival.char)[1], t: 0 }); babble(rival.char, 4); } }, TEST ? 10 : 1100);
}
function boardTick(dt) {
  if (!G || !BW) return;
  boardChatter(dt);
  // pieces
  for (const p of G.players) {
    if (p.carried) { toyTick(p.toy, dt, { flail: true }); setMood(p.toy, 'shock'); continue; }
    const s = spacePos(p), same = G.players.filter(o => o.lane === p.lane && o.pos === p.pos), idx = same.indexOf(p);
    // where on the tile each toy stands: spread out when sharing, in front of a hangout's prop, and never into the drawer's front wall
    const front = s.y > 630, hang = p.lane === 'loop' && LOOP[p.pos].type === 'hang';
    const off = same.length > 1 ? [[-0.42, -0.28], [0.42, -0.28], [-0.42, 0.3], [0.42, 0.3]][idx] : [0, 0];
    const target = bw(s.x, s.y, 0.34 + (s.h || 0)); target.x += off[0];
    target.z += front ? Math.min(off[1], 0) - 0.12 : hang ? 0.5 + Math.max(off[1], -0.02) * 0.9 : off[1];   // on a hangout everyone stays in front of the prop
    if (front && hang) { target.x = bw(s.x, s.y).x - 0.38 + (off[0] ? off[0] * 0.45 : 0); }      // bottom-row hangouts: prop on the right, toys on the left
    const t = p.toy; let moving = false;
    if (p.anim) {
      const k = Math.min(1, p.anim.t / p.anim.d), from = p.anim.from || (p.anim.from = t.root.position.clone());   // hop from where the toy really stands
      t.root.position.lerpVectors(from, target, k); t.root.position.y += Math.sin(Math.PI * k) * (p.anim.arc ?? 1.1);
      t.yaw = Math.atan2(target.x - from.x, target.z - from.z); moving = true;
      if (k >= 1) { p.anim = null; toySquash(t, 1.9); p.lastHop = T; const lsp = p.lane === 'loop' ? LOOP[p.pos] : null; if (lsp) lsp.flash = 0.6; BW.world.puffs.add(target.clone().setY(0.35), { n: 5, col: '#f6ead2', size: 0.09, spread: 1.2, up: 0.8 }); }
    } else t.root.position.lerp(target, Math.min(1, dt * 10));
    const cur = G.current === p.seat;
    t.root.scale.setScalar(lerp(t.root.scale.x, (cur ? 1.0 : 0.85) * (same.length >= 3 ? 0.82 : 1), 0.15));
    p.cheerT = Math.max(0, (p.cheerT || 0) - dt);
    setMood(t, p === G.winner || p.wantExit || p.cheerT > 0 ? 'big' : 'happy');
    // waiting toys turn to watch whoever is moving; the player choosing scratches their head
    let face = moving ? t.yaw : 0, look = null;
    const mover = G.current >= 0 && G.current !== p.seat ? G.players[G.current] : null;
    if (!moving && mover && mover.toy) { const d = mover.toy.root.position.clone().sub(t.root.position), ang = Math.atan2(d.x, d.z); face = clamp(ang, -0.9, 0.9); look = [clamp(Math.sin(ang - face) * 2, -1, 1), 0.2]; }
    toyTick(t, dt, { board: true, ground: moving ? null : 0, moving, speed: 1, face, look, think: !!(G.ui && G.ui.p === p && !p.cpu), cheer: p.wantExit || p === G.winner || p.cheerT > 0, dance: p === G.winner ? DANCE[p.char] : null });
    // crew trails behind
    while (p.crewToys.length < p.crew.length) { const c = makeToy(p.crew[p.crewToys.length]); c.root.scale.setScalar(0.5); c.root.position.copy(t.root.position); BW.world.scene.add(c.root); p.crewToys.push(c); }
    p.crewToys.forEach((c, i) => {
      const tg = t.root.position.clone(); tg.x -= 0.55 + i * 0.35; tg.z += 0.25; tg.y = 0.28;
      const mv = c.root.position.distanceTo(tg) > 0.05; c.root.position.lerp(tg, Math.min(1, dt * 5));
      toyTick(c, dt, { moving: mv, speed: 1, face: mv ? Math.atan2(tg.x - c.root.position.x, tg.z - c.root.position.z) : 0 });
    });
  }
  cameoTick(dt);
  // spaces
  for (const sp of LOOP) {
    if (sp.type === 'hang' && sp.builtAs !== sp.name) { if (sp.tok) { sp.grp.remove(sp.tok); sp.tok = null; } buildHangout(sp); }
    if (sp.type !== 'hang' && sp.tok && sp.tok.userData.type !== sp.type) {
      if (sp.tok.userData.type) { const col = SPACE_STYLE[sp.type][0]; sp.tok.material = [mat(col), mat('#ffffff', { r: 0.35, cc: 0.8, map: tokenTex(sp.type) }), mat(col)]; }
      sp.tok.userData.type = sp.type;
    }
    if (sp.base) sp.base.material = sp.owner != null ? mat(COLORS[sp.owner], { r: 0.45, cc: 0.5 }) : mat('#efe2c8', { r: 0.5, cc: 0.4 });
    if (sp.prop) { const lv = hangLevel(sp); sp.prop.scale.setScalar(lerp(sp.prop.scale.x, (sp.y > 630 ? 0.95 : 0.86) + (lv - 1) * 0.2, 0.1)); }
    if (sp.ring) { sp.ring.rotation.z += dt; sp.ring.position.y = 0.32 + Math.sin(T * 3 + sp.i) * 0.05; }
    sp.pileMesh.visible = sp.pile > 0;
    const f = sp.flash || 0; if (sp.dropT == null) sp.grp.position.y = sp.h + Math.sin(f * Math.PI) * 0.25; if (f > 0) sp.flash = Math.max(0, f - dt * 2.5);
  }
  BW.lamp.intensity = 24 + Math.sin(T * 2) * 4;
  { const a = T * 0.25, rx = 300 + Math.cos(a) * 120, ry = 385 + Math.sin(a) * 25; BW.robot.position.copy(bw(rx, ry, 0)); BW.robot.rotation.y = Math.atan2(-Math.sin(a), Math.cos(a)) + Math.sin(T * 12) * 0.12; BW.robot.position.y = Math.abs(Math.sin(T * 12)) * 0.06; BW.key.rotation.z += dt * 6; }
  { const ph = T % 7, buzz = ph < 0.8; BW.phone.position.x = bw(1080, 330).x + (buzz ? Math.sin(T * 90) * 0.04 : 0); BW.phone.rotation.y = buzz ? Math.sin(T * 70) * 0.05 : 0; BW.screen.material.color.set(buzz ? (Math.sin(T * 20) > 0 ? '#7ad0ff' : '#3a8acc') : '#1c2a3a'); }
  { const k = Math.sin(T * 0.4), px = 1040 + k * 90; BW.pen.position.copy(bw(px, 560, 0.13)); BW.pen.rotation.x = -k * 4; }
  if (BW.tape) BW.tape.rotation.z += dt * 0.6;
  if (BW.can) { BW.canShake = Math.max(0, BW.canShake - dt * 0.8); BW.can.rotation.z = Math.sin(T * 30) * 0.08 * BW.canShake; }
  for (const m of BW.motes) { const u = m.userData; u.a += dt * u.s; m.position.copy(bw(u.x + Math.sin(u.a) * 30, u.y + Math.cos(u.a * 0.7) * 20, u.h + Math.sin(u.a * 1.3) * 0.2)); }
  // the Hand
  if (G.hand && G.hand.carry) {
    const h = G.hand; h.t += dt; const t = h.t, e = x => 1 - (1 - x) * (1 - x);
    let hx, hy, hz;
    if (t < 0.5) { hx = h.from.x; hz = h.from.z; hy = lerp(14, 2.0, e(t / 0.5)); }
    else if (t < 0.9) { hx = h.from.x; hz = h.from.z; hy = lerp(2.0, 5.5, e((t - 0.5) / 0.4)); }
    else if (t < 1.5) { const k = e((t - 0.9) / 0.6); hx = lerp(h.from.x, h.to.x, k); hz = lerp(h.from.z, h.to.z, k); hy = 5.5 + Math.sin(k * Math.PI) * 1.2; }
    else if (t < 1.9) { hx = h.to.x; hz = h.to.z; hy = lerp(5.5, 2.0, e((t - 1.5) / 0.4)); }
    else { hx = h.to.x; hz = h.to.z; hy = lerp(2.0, 14, e(Math.min(1, (t - 1.9) / 0.4))); }
    BW.hand.visible = true; BW.hand.position.set(hx, hy, hz - 1.4);
    const pt = h.who.toy;
    if (t >= 0.5 && t < 1.9) pt.root.position.set(hx, hy - 1.5, hz + 0.2);
    else if (t < 0.5) pt.root.position.copy(h.from);
    else pt.root.position.lerp(h.to, Math.min(1, dt * 12));
    BW.world.cam.look.set(hx, 1, hz); BW.world.cam.pos.set(hx, 15, hz + 7);
  } else if (G.hand) {
    const h = G.hand; h.t += dt; const k = Math.min(1, h.t / 0.35);
    const tp = h.who && h.who.toy ? h.who.toy.root.position : bw(h.x, h.y);
    BW.hand.visible = true; BW.hand.position.set(tp.x, lerp(14, 2.2, 1 - (1 - k) * (1 - k)), tp.z - 1.4);
  } else BW.hand.visible = false;
  for (const sp of LOOP) if (sp.dropT != null) {
    sp.dropT += dt; const t = sp.dropT;
    if (t < 0.9) sp.grp.position.y = sp.h + Math.max(0, 9 * (1 - t / 0.6) * (1 - t / 0.6) * (t < 0.6 ? 1 : 0)) + (t >= 0.6 ? Math.abs(Math.sin((t - 0.6) / 0.3 * Math.PI)) * 0.5 * (1 - (t - 0.6) / 0.3) : 0);
    else { sp.grp.position.y = sp.h; sp.dropT = null; BW.world.puffs.add(sp.grp.position.clone().setY(sp.h + 0.3), { n: 18, col: '#e9dcc4', size: 0.2, spread: 3, up: 1.2 }); }
  }
  // where the highlighted card lands
  const ui = G.ui, o = ui && ui.kind === 'hand' ? ui.opts[ui.sel] : null;
  BW.markRing.visible = false; BW.dots.forEach(d => d.visible = false);
  if (o && o.card) {
    const m = simMove(ui.p, o.card, true), col = COLORS[ui.p.seat];
    m.path.forEach(([lane, pos], k) => {
      const s = lane === 'exit' ? EXIT[pos] : LOOP[pos], v = bw(s.x, s.y, s.h || 0);
      if (k === m.path.length - 1) { BW.markRing.visible = true; BW.markRing.position.set(v.x, v.y + 0.4 + Math.sin(T * 6) * 0.06, v.z); BW.markRing.material = mat(col, { em: col, ei: 0.7 }); }
      else if (BW.dots[k]) { BW.dots[k].visible = true; BW.dots[k].position.set(v.x, v.y + 0.45, v.z); BW.dots[k].material = mat(col, { em: col, ei: 0.6 }); }
    });
  }
  // camera: overview, leaning a little toward whoever is moving
  const curP = G.current >= 0 ? G.players[G.current] : null;
  const follow = curP && (curP.anim || T - (curP.lastHop || -9) < 1.4) && !G.ui;
  if (G.hand && G.hand.carry) return;
  if (follow) {
    const cp = curP.toy.root.position;
    BW.world.cam.look.set(cp.x, cp.y, cp.z);
    BW.world.cam.pos.set(cp.x, cp.y + 10, cp.z + 7.5);
  } else {
    BW.world.cam.look.set(0.2, 0.3, 1.2);
    BW.world.cam.pos.set(0.2, 30.5, 22.5);
  }
}
function boardOverlay() {
  // names on the board: hangouts, shortcuts and hazards. Each label tries below, above, right, left and keeps the first spot that is free.
  const placed = [], labels = [];
  for (const sp of LOOP) {
    if (sp.type === 'hang') { const lv = hangLevel(sp); labels.push([sp, sp.name + (lv > 1 ? '  ' + '★'.repeat(lv - 1) : ''), sp.owner != null ? COLORS[sp.owner] : '#fff4e0']); }
    if (sp.short) labels.push([sp, `${sp.short.name} (${sp.short.cost})`, '#ffe680']);
    if (sp.hazard) labels.push([sp, { book: 'PAGE SLIDE', can: 'CAN ROLL', ash: 'ASH PIT' }[sp.hazard], '#ff9a8a']);
  }
  ctx.font = `bold ${fsz(13)}px ${FONT}`;
  for (const [sp, text, col] of labels) {
    const [x, y] = toScreen(bw(sp.x, sp.y, 0.1 + sp.h)), w = ctx.measureText(text).width + 8, h = UPRIGHT ? 22 : 16;
    const spots = [[x, y + 36], [x, y - 42], [x + w / 2 + 26, y - 4], [x - w / 2 - 26, y - 4], [x, y + 54], [x, y - 60]];
    let best = spots[0];
    for (const [cx, cy] of spots) { if (!placed.some(r => Math.abs(r[0] - cx) < (r[2] + w) / 2 && Math.abs(r[1] - cy) < h)) { best = [cx, cy]; break; } }
    placed.push([best[0], best[1], w]);
    txt(text, best[0], best[1], 13, col, 'center', 4);
  }
  // when the player whose turn it is has the fans, big arrows over both gates
  const cp = G.current >= 0 ? G.players[G.current] : null;
  if (cp && cp.fans >= goal(cp) && !onExitRun(cp)) for (const i of GATES) {
    const [x, y] = toScreen(bw(LOOP[i].x, LOOP[i].y, LOOP[i].h + 1.6 + Math.abs(Math.sin(T * 4)) * 0.4));
    ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.moveTo(-18, -26); ctx.lineTo(18, -26); ctx.lineTo(18, -6); ctx.lineTo(30, -6); ctx.lineTo(0, 22); ctx.lineTo(-30, -6); ctx.lineTo(-18, -6); ctx.closePath();
    ctx.fillStyle = pcol(cp); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore();
    txt(i === GATES[0] ? 'CRACK: WAY OUT' : i === GATES[2] ? 'ASH CHUTE: WAY OUT' : 'GATE: WAY OUT', x, y - 44, 16, '#ffe680', 'center', 5);
  }
  for (const b of G.bubbles || []) { if (!b.p.toy) continue; const q = b.p.toy.root.position, [x, y] = toScreen(new THREE.Vector3(q.x, q.y + 1.9, q.z)); bubbleDraw(x, y - Math.min(1, b.t * 6) * 6, b.text, pcol(b.p)); }
  for (const f of FLOATS) { const [x, y] = toScreen(bw(f.x, f.y + 50, 1.6)); txt(f.text, x, y - f.t * 40, 19, f.col, 'center', 5); }
}
const BOARD = {
  update(dt) {
    for (const p of G.players) if (p.anim) p.anim.t += dt;
    FLOATS = FLOATS.filter(f => (f.t += dt) < 1.2);
  },
  draw() {
    boardOverlay();
    cameoDraw();
    drawCenter();
    drawHUD();
    if (G.event) txt(G.event, W / 2, 128, 40, '#ffcf9e', 'center', 8);
  },
};

// the HUD is kept slim so the board stays in view: four short cards on top, one line of round info at the bottom left,
// and the message bar only while there's something to say
function drawHUD() {
  const l = leader();
  G.players.forEach((p, i) => {
    const x = 8 + i * 318, y = 4, w = 308, h = 62, cur = G.current === p.seat;
    panel(x, y, w, h, cur ? 'rgba(255,248,234,0.96)' : 'rgba(239,226,200,0.82)', cur ? pcol(p) : INK, 11, cur ? 5 : 2);
    ctx.fillStyle = pcol(p); rr(x + 5, y + 5, 52, h - 10, 8); ctx.fill();
    drawPortrait(p.char, x + 31, y + 33, 60, SEATS[p.seat].look);
    if (p === l) crownIcon(x + 31, y + 7, 0.75);
    txtFit(pname(p), x + 64, y + 14, 15, INK, 120, 'left');
    txt(SEATS[p.seat].cpu ? 'CPU' : 'P' + (p.seat + 1), x + w - 8, y + 14, 12, COLD[p.seat], 'right');
    heartIcon(x + 178, y + 14, 8); txt(String(p.fans), x + 189, y + 14, 16, INK, 'left');
    coinIcon(x + 222, y + 14, 8); txt(String(p.coins), x + 233, y + 14, 16, INK, 'left');
    if (p.moodState) txt(MOOD_NAME[p.moodState].toUpperCase(), x + 64, y + 50, 10, { cocky: '#c0392b', nervous: '#8a6a1a', sulky: '#5a5a7a', beaming: '#1f8a3a' }[p.moodState], 'left');
    p.tricks.forEach((t, k) => { rr(x + 64 + k * 30, y + 43, 26, 14, 4); ctx.fillStyle = '#62d6a5'; ctx.fill(); txt(t === 'drag' ? 'DRG' : 'HST', x + 77 + k * 30, y + 50, 9, INK); });
    // countdown hand: everyone can read what everyone has left
    for (let k = 0; k < 6; k++) {
      const cx = x + 64 + k * 17, cy = y + 24, ok = p.hand[k];
      rr(cx, cy, 14, 14, 3); ctx.fillStyle = ok ? '#fff' : 'rgba(0,0,0,0.1)'; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = ok ? INK : 'rgba(0,0,0,0.2)'; ctx.stroke();
      txt(String(k + 1), cx + 7, cy + 8, 10, ok ? INK : 'rgba(0,0,0,0.3)');
    }
    if (p.crew.length) txt('crew ' + p.crew.length, x + 172, y + 31, 11, INK, 'left');
    if (onExitRun(p)) txtFit('ESCAPING!', x + 262, y + 40, 13, '#c0392b', 80);
    else if (p.fans >= goal(p)) txtFit('GO TO A GATE!', x + 262, y + 40, 12, '#1f8a3a', 80);
    else txtFit(`${goal(p) - p.fans} more ♥`, x + 262, y + 40, 12, '#8a5a6a', 80);
  });
}
function drawCenter() {
  const cx = 495;
  const cur = G.current >= 0 ? G.players[G.current] : null;
  const round = G.round > G.turns ? `OVERTIME ${G.round - G.turns}` : `Round ${G.round}/${G.turns}`;
  const who = cur ? `${SEATS[cur.seat].cpu ? 'CPU' : 'P' + (cur.seat + 1)} ${pname(cur)}'s turn` : 'Everyone';
  panel(8, H - 36, 430, 30, 'rgba(255,244,224,0.9)', cur ? pcol(cur) : INK, 10, cur ? 3 : 2);
  txtFit(`${round}  ·  ${who}  ·  WIN: ${goal()}♥ then a gate`, 223, H - 21, 15, G.round > G.turns ? '#b03a5b' : INK, 410);
  const tax = exitTax();
  if (tax) { panel(8, H - 64, 200, 24, 'rgba(176,58,91,0.92)', INK, 8, 2); txt(`EXIT TAX +${tax} fans`, 108, H - 52, 13, '#fff'); }
  if (G.msg) {
    const lines = wrapText(G.msg.text, 760, 19);
    const h = 14 + lines.length * 24, y = H - 8 - h;
    panel(452, y, 820, h, 'rgba(32,20,12,0.88)', G.msg.col, 12, 3);
    lines.forEach((l, i) => txt(l, 862, y + 19 + i * 24, 19, G.msg.col));
  }
  if (G.ui) drawMenu(G.ui, cx);
}
function landingInfo(p, m) {
  if (m.escape) return 'ESCAPE! You get out of the drawer and win!';
  const bits = [];
  if (m.lane === 'exit') bits.push(m.blocked ? `Stops short: needs ${goal(p)} fans to get out` : 'On the way-out path');
  else {
    const sp = LOOP[m.pos];
    const T = {
      start: 'Payday space', plus: '+3 coins', minus: '-3 coins', junk: 'Junk Pile: draw a surprise', duel: 'Duel: bet coins against someone',
      fans: 'Fan Booth: buy fans, 4 coins each', shop: 'Trick Shop: buy a trick card', crew: 'Lost & Found: recruit crew for 10 coins',
    };
    if (sp.type === 'hang') bits.push(sp.owner == null ? `${sp.name}: buy it for ${sp.price} coins` : sp.owner === p.seat ? `${sp.name}: your place, +2 coins` : `${sp.name}: pay ${rentOf(sp)} rent or duel ${pname(G.players[sp.owner])}`);
    else bits.push(T[sp.type] || '');
    if (sp.pile) bits.push(`+${sp.pile} spilled coins`);
  }
  if (m.passStart) bits.push(`Payday on the way (+${payAmount(p)})`);
  if (m.gateOffer || (m.want && !p.wantExit)) bits.push('The gate opens for you!');
  return bits.filter(Boolean).join('  ·  ');
}
function drawMenu(ui, cx) {
  const p = ui.p, y0 = 420;
  const title = wrapText(ui.title, 600, 18);
  ctx.fillStyle = 'rgba(20,12,6,0.6)'; rr(cx - 330, y0 - 26, 660, 230, 18); ctx.fill();
  title.forEach((l, i) => txt(l, cx, y0 + i * 22, 18, '#fff', 'center', 4));
  const y = y0 + title.length * 22 + 10;
  if (ui.kind === 'hand') {
    const n = ui.opts.length, cw = 62, gap = 10, tw = ui.opts.reduce((s, o) => s + (o.trick != null ? 110 : cw) + gap, -gap);
    let x = cx - tw / 2;
    ui.opts.forEach((o, i) => {
      const w = o.trick != null ? 110 : cw, sel = i === ui.sel, yy = y + (sel ? -10 : 0);
      panel(x, yy, w, 84, o.trick != null ? '#c9f2df' : '#fffdf6', sel ? pcol(p) : INK, 10, sel ? 5 : 3);
      if (o.trick != null) { wrapText(o.label, w - 10, 15).forEach((l, k) => txt(l, x + w / 2, yy + 22 + k * 17, 15, INK)); txt('trick', x + w / 2, yy + 70, 11, '#2b7a55'); }
      else txt(o.label, x + w / 2, yy + 42, 36, INK);
      x += w + gap;
    });
    const o = ui.opts[ui.sel];
    if (o && o.card) { const info = landingInfo(p, simMove(p, o.card, true)); panel(cx - 320, y + 96, 640, 34, 'rgba(255,244,224,0.95)', pcol(p), 10, 3); txt(info, cx, y + 113, 17, INK); }
    else if (o && o.trick != null) { panel(cx - 320, y + 96, 640, 34, 'rgba(201,242,223,0.95)', pcol(p), 10, 3); txt(`${TRICKS[p.tricks[o.trick]].name}: ${TRICKS[p.tricks[o.trick]].short}`, cx, y + 113, 17, INK); }
  } else {
    const n = ui.opts.length, bw = Math.min(190, (600 - (n - 1) * 10) / n);
    let x = cx - (n * bw + (n - 1) * 10) / 2;
    ui.opts.forEach((o, i) => {
      const sel = i === ui.sel;
      panel(x, y + (sel ? -6 : 0), bw, 62, o.off ? '#9a8f80' : sel ? '#fff8ea' : '#e9dcc2', sel ? pcol(p) : INK, 10, sel ? 5 : 3);
      const ls = wrapText(o.label, bw - 12, 16);
      ls.forEach((l, k) => txt(l, x + bw / 2, y + (sel ? -6 : 0) + (o.sub ? 18 : 31) - (ls.length - 1) * 8 + k * 17, 16, INK));
      if (o.sub) wrapText(o.sub, bw - 10, 11).slice(0, 2).forEach((l, k) => txt(l, x + bw / 2, y + (sel ? -6 : 0) + 40 + k * 12, 11, '#6b5a48'));
      x += bw + 10;
    });
  }
  const hy = ui.kind === 'hand' ? y + 148 : y + 84;
  if (!ui.cpu) { btnIcon(cx - 70, hy, 'A', BTN.A); txt('choose', cx - 52, hy, 15, '#fff', 'left', 3); txt('◀ ▶ pick', cx + 30, hy, 15, '#fff', 'left', 3); }
  else txt('CPU is thinking...', cx, hy, 15, '#fff', 'center', 3);
}
