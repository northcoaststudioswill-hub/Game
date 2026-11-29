// ---- the board: the drawer loop, the exit, and every rule ----
// Loop then Escape: circle the drawer collecting fans. With enough fans the gate lets you onto
// the exit path. Reach the drawer's opening and you are carried out: you win.

const LOOP = [], EXIT = [];
const GATES = [3, 15], EXIT_LEN = 4;   // exit tiles 0..2, tile 3 is the opening. Gate 3 is a crack in the floor that tunnels to the exit.
const isGate = i => GATES.includes(i);
const HANG_POOL = [
  ['Sock Lounge', 10, 4], ['Rubber Duck Spa', 12, 5], ['Bottle Cap Club', 12, 5],
];
function buildBoard() {
  LOOP.length = 0; EXIT.length = 0;
  const L = 130, R = 860, T0 = 150, B = 660, n = 6;
  const pts = [];
  for (let i = 0; i <= n; i++) pts.push([L, lerp(B, T0, i / n)]);                    // 0..6 up the left
  for (let i = 1; i <= n; i++) pts.push([lerp(L, R, i / n), T0]);                   // 7..12 across the top
  for (let i = 1; i <= n; i++) pts.push([R, lerp(T0, B, i / n)]);                   // 13..18 down the right
  for (let i = 1; i < n; i++) pts.push([lerp(R, L, i / n), B]);                     // 19..23 back along the bottom
  const layout = {
    0: ['start'], 1: ['plus'], 2: ['hang', 'Eraser Lounge', 8, 3], 3: ['junk'], 4: ['minus'], 5: ['shop'],
    6: ['duel'], 7: ['plus'], 8: ['hang', 'Battery Bar', 10, 4], 9: ['fans'], 10: ['junk'], 11: ['hang', 'Tape Roll Arena', 12, 5],
    12: ['crew'], 13: ['plus'], 14: ['minus'], 15: ['plus'], 16: ['hang', 'Button Bistro', 12, 5], 17: ['junk'],
    18: ['duel'], 19: ['plus'], 20: ['hang', 'Rubber Band Gym', 14, 6], 21: ['fans'], 22: ['minus'], 23: ['hang', 'Thumbtack Tower', 14, 6],
  };
  pts.forEach(([x, y], i) => {
    const [type, name, price, rent] = layout[i];
    LOOP.push({ i, x, y, type, name, price, rent, owner: null, pile: 0, flash: 0 });
  });
  for (let k = 0; k < EXIT_LEN; k++) EXIT.push({ x: 950 + k * 88, y: 405 });
  EXIT[EXIT_LEN - 1].x = 1215;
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
function goal(r = G.round) {               // the fan goal drops over the last three rounds, so someone always gets out
  const left = G.turns - r;
  const f = left >= 3 ? 1 : left === 2 ? 0.75 : left === 1 ? 0.5 : 0.25;
  return Math.max(1, Math.round(baseGoal() * f));
}
function leader() {
  const ps = G.players, top = Math.max(...ps.map(p => p.fans));
  const tops = ps.filter(p => p.fans === top);
  return tops.length === 1 && top > 0 ? tops[0] : null;
}
function onExitRun(p) { return p.lane === 'exit' || p.wantExit; }
function exitTax() {                       // the closer the leader is to escaping, the more everyone else earns
  const l = leader(); if (!l) return 0;
  if (onExitRun(l)) return 3;
  return Math.floor(3 * Math.min(1, l.fans / goal()));
}
function spacePos(p) { return p.lane === 'exit' ? EXIT[p.pos] : LOOP[p.pos]; }
function hangCount(p) { return LOOP.filter(s => s.type === 'hang' && s.owner === p.seat).length; }
function payAmount(p) { return 4 + 2 * hangCount(p) + 2 * p.crew.length; }

// ---- messages ----
function say(text, dur = 1.1, col = '#fff4e0') {
  G.msg = { text, col, t: 0 };
  const d = TEST ? dur * 0.4 : dur;
  return until(dt => { G.msg.t += dt; return G.msg.t >= d || (G.msg.t > 0.25 && anyHumanPressed('ap')); });
}
function pop(p, text, col = '#fff') { const s = spacePos(p); FLOATS.push({ x: s.x, y: s.y - 50, text, col, t: 0 }); }
let FLOATS = [];
function addCoins(p, n) { const before = p.coins; p.coins = Math.max(0, p.coins + n); const d = p.coins - before; if (d) { pop(p, (d > 0 ? '+' : '') + d + ' coins', d > 0 ? '#ffd23f' : '#ff7a6b'); sfx(d > 0 ? 'coin' : 'lose'); } return d; }
function addFans(p, n) { const before = p.fans; p.fans = Math.max(0, p.fans + n); const d = p.fans - before; if (d) { pop(p, (d > 0 ? '+' : '') + d + ' fans', d > 0 ? '#ff8fb3' : '#ff7a6b'); sfx(d > 0 ? 'fan' : 'lose'); } return d; }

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
      if (isGate(pos) && want) { lane = 'exit'; pos = 0; }
      else { pos = (pos + 1) % LOOP.length; if (pos === 0) passStart = true; if (isGate(pos) && p.fans >= goal() && assumeExit) { want = true; gateOffer = true; } }
    } else {
      if (pos + 1 >= EXIT_LEN - 1 && p.fans < goal()) { blocked = true; break; }
      pos++;
    }
    path.push([lane, pos]);
    if (lane === 'exit' && pos >= EXIT_LEN - 1) return { lane, pos, path, escape: true, passStart, gateOffer };
  }
  return { lane, pos, path, escape: false, passStart, gateOffer, blocked, want };
}
async function hopTo(p, lane, pos) {
  const tunnel = p.lane === 'loop' && p.pos === 3 && lane === 'exit';
  const from = tunnel ? { x: EXIT[0].x, y: EXIT[0].y + 60 } : spacePos(p); p.lane = lane; p.pos = pos;
  p.anim = { fx: from.x, fy: from.y, t: 0, d: TEST ? 0.05 : 0.2 }; sfx('hop');
  await wait(p.anim.d);
}
async function moveSteps(p, n) {
  for (let s = 0; s < n; s++) {
    if (p.lane === 'loop') {
      if (isGate(p.pos) && p.wantExit) { p.gate = p.pos; await hopTo(p, 'exit', 0); }
      else await hopTo(p, 'loop', (p.pos + 1) % LOOP.length);
    } else {
      if (p.pos + 1 >= EXIT_LEN - 1 && p.fans < goal()) { await say(`${pname(p)} needs ${goal()} fans to squeeze out!`, 1.3, '#ffb0c8'); return; }
      await hopTo(p, 'exit', p.pos + 1);
    }
    if (p.lane === 'exit' && p.pos >= EXIT_LEN - 1) { G.winner = p; return; }
    if (p.lane === 'loop' && p.pos === 0) await payday(p);
    if (p.lane === 'loop' && isGate(p.pos) && !p.wantExit && p.fans >= goal()) {
      const go = await yesNo(p, `You have ${p.fans} fans. The way out is open${p.pos === 3 ? ' through the crack in the floor' : ''}! Head for the exit?`, 'Go for the exit', 'Keep looping', true);
      if (go) { p.wantExit = true; await say(`${pname(p)} is heading for the way out!`, 1.2, '#ffe680'); }
    }
  }
}
async function payday(p) {
  const n = payAmount(p);
  addCoins(p, n);
  await say(`Payday! ${pname(p)} gets ${n} coins.`, 1.0, '#ffe680');
}

// ---- CPU brain ----
function spaceValue(p, sp) {
  switch (sp.type) {
    case 'plus': return 3; case 'minus': return -3; case 'junk': return 1.2; case 'start': return 1;
    case 'duel': return p.coins >= 5 ? 1.5 : 0;
    case 'hang': if (sp.owner == null) return p.coins >= sp.price ? 6 : 0; if (sp.owner === p.seat) return 2; return -sp.rent;
    case 'fans': return p.coins >= 4 ? 2 + Math.min(3, Math.floor(p.coins / 4)) * 1.5 : 0;
    case 'shop': return p.coins >= 7 && p.tricks.length < 2 ? 2.5 : 0;
    case 'crew': return p.coins >= 10 && p.crew.length < 2 && G.crewPool.length ? 4 : 0;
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
  return s - v * 0.35 + rand(0, 1.2);
}

// ---- a turn ----
async function takeTurn(p) {
  G.current = p.seat;
  await say(`${pname(p)}'s turn`, 0.7, pcol(p));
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
  p.hand[card - 1] = false;
  await moveSteps(p, card);
  if (G.winner) return;
  await landOn(p);
  if (p.hand.every(h => !h)) { p.hand = [true, true, true, true, true, true]; await say(`${pname(p)} used every card. Fresh hand!`, 0.9); }
}

// ---- what each space does ----
async function landOn(p) {
  if (p.lane === 'exit') return;
  const sp = LOOP[p.pos]; sp.flash = 1;
  if (sp.pile) { const n = sp.pile; sp.pile = 0; addCoins(p, n); await say(`${pname(p)} scoops up ${n} spilled coins!`, 1.0, '#ffe680'); }
  if (p.wantExit) return;
  switch (sp.type) {
    case 'plus': addCoins(p, 3); await wait(0.4); break;
    case 'minus': addCoins(p, -3); await wait(0.4); break;
    case 'junk': await junkPile(p); break;
    case 'duel': await duelSpace(p); break;
    case 'hang': await hangout(p, sp); break;
    case 'fans': await fanBooth(p); break;
    case 'shop': await trickShop(p); break;
    case 'crew': await lostAndFound(p); break;
  }
}
async function hangout(p, sp) {
  if (sp.owner == null) {
    if (p.coins < sp.price) { await say(`${sp.name} costs ${sp.price}. ${pname(p)} can't afford it.`, 1.1); return; }
    const buy = await yesNo(p, `Buy ${sp.name} for ${sp.price} coins? Visitors pay you ${sp.rent}, and it raises your payday.`, `Buy (${sp.price})`, 'Pass', p.coins >= sp.price + 1);
    if (buy) { addCoins(p, -sp.price); sp.owner = p.seat; p.stats.bought++; await say(`${pname(p)} owns ${sp.name}!`, 1.0, pcol(p)); }
    return;
  }
  if (sp.owner === p.seat) { addCoins(p, 2); await say(`Regulars at ${sp.name} tip ${pname(p)} 2 coins.`, 0.9); return; }
  const o = G.players[sp.owner];
  const k = await choose(p, `${sp.name} belongs to ${pname(o)}. Pay ${sp.rent} coins, or duel them for it?`,
    [{ label: `Pay ${sp.rent}` }, { label: 'Duel the owner', sub: `both put in ${sp.rent}, winner takes it` }],
    () => (p.coins < sp.rent || Math.random() < 0.35) ? 1 : 0);
  if (k === 0) { const paid = -addCoins(p, -sp.rent); o.coins += paid; await say(`${pname(p)} pays ${pname(o)} ${paid} coins.`, 1.0); return; }
  const a = Math.min(sp.rent, p.coins), b = Math.min(sp.rent, o.coins);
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
  if (k > 0) { addCoins(p, -k * 4); addFans(p, k); await say(`${pname(p)} gains ${k} fan${k > 1 ? 's' : ''}!`, 1.0, '#ff8fb3'); }
}
async function trickShop(p) {
  if (p.tricks.length >= 2) { await say('Trick Shop: you can only hold 2 tricks.', 1.0); return; }
  const ids = Object.keys(TRICKS);
  const opts = ids.map(id => ({ label: `${TRICKS[id].name} (${TRICKS[id].price})`, sub: TRICKS[id].short, off: p.coins < TRICKS[id].price })).concat([{ label: 'Leave' }]);
  const k = await choose(p, 'Trick Shop', opts, () => {
    const l = leader(); if (p.coins >= 7 && l && l !== p) return ids.indexOf('heist');
    if (p.coins >= 6 && G.players.some(o => o !== p && o.fans >= goal() * 0.6)) return ids.indexOf('drag');
    return ids.length;
  });
  if (k < ids.length) { const t = TRICKS[ids[k]]; addCoins(p, -t.price); p.tricks.push(ids[k]); await say(`${pname(p)} buys ${t.name}.`, 0.9); }
}
async function lostAndFound(p) {
  if (!G.crewPool.length || p.crew.length >= 2) { await say('Lost & Found: nobody is waiting here right now.', 1.0); return; }
  const who = G.crewPool[0];
  if (p.coins < 10) { await say(`${CASTI[who].name} wants to join, but it costs 10 coins.`, 1.1); return; }
  const yes = await yesNo(p, `${CASTI[who].name} is in the Lost & Found. Recruit them for 10? Crew adds 2 to your payday.`, 'Recruit (10)', 'Pass', true);
  if (yes) { G.crewPool.shift(); addCoins(p, -10); p.crew.push(who); await say(`${CASTI[who].name} joins ${pname(p)}'s crew!`, 1.1, pcol(p)); }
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
  const ranks = await runMinigame(pick(MINI_IDS), [a.seat, b.seat], label);
  if (ranks[a.seat] === ranks[b.seat]) return Math.random() < 0.5 ? a : b;
  return ranks[a.seat] < ranks[b.seat] ? a : b;
}

// ---- trick cards ----
const TRICKS = {
  drag: {
    name: 'Drag Back', price: 6, short: 'pull someone back (off the exit path)',
    cpuWants: p => G.players.some(o => o !== p && onExitRun(o)),
    async use(p) {
      const t = await pickTarget(p, 'Drag Back: who gets pulled back?', o => (onExitRun(o) ? 100 : 0) + o.fans);
      if (onExitRun(t)) { await handGrab(t); t.pos = ((t.lane === 'exit' ? (t.gate || 15) : t.pos) - 3 + LOOP.length) % LOOP.length; t.lane = 'loop'; t.wantExit = false; t.anim = null; await say(`${pname(p)} drags ${pname(t)} away from the exit!`, 1.4, '#ff9b8a'); }
      else { t.pos = (t.pos - 4 + LOOP.length) % LOOP.length; t.anim = null; await say(`${pname(p)} drags ${pname(t)} back 4 spaces!`, 1.2, '#ff9b8a'); }
      sfx('whoosh');
    },
  },
  heist: {
    name: 'Fan Heist', price: 7, short: 'steal 3 fans',
    cpuWants: p => { const l = leader(); return l && l !== p && l.fans >= 2; },
    async use(p) {
      const t = await pickTarget(p, 'Fan Heist: steal 3 fans from who?', o => o.fans * 2 + (onExitRun(o) ? 20 : 0));
      const n = Math.min(3, t.fans); addFans(t, -n); addFans(p, n);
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
    [p.lane, o.lane] = [o.lane, p.lane]; [p.pos, o.pos] = [o.pos, p.pos]; [p.wantExit, o.wantExit] = [o.wantExit, p.wantExit]; p.anim = o.anim = null;
    await say(`${pname(p)} and ${pname(o)} trade spots!`, 1.1);
  }],
  ['Everyone pays you 1 coin for the drawer gossip.', p => { for (const o of G.players) if (o !== p && o.coins > 0) { o.coins--; p.coins++; } pop(p, '+coins', '#ffd23f'); sfx('coin'); }],
];
async function junkPile(p) {
  const [text, fn] = pick(JUNK);
  await say('Junk Pile: ' + text, 1.6, '#e7d2ff');
  await fn(p);
  await wait(0.3);
}

// ---- big events: no warning ----
async function handGrab(p) {
  const s = spacePos(p); G.hand = { x: s.x, y: s.y, t: 0, who: p };
  sfx('whoosh'); await wait(TEST ? 0.1 : 0.7); G.hand = null;
}
const EVENTS = {
  hand: async () => {
    const [a, b] = shuffle(G.players.slice());
    G.event = 'THE HAND'; sfx('event'); SHAKE = 8;
    await say('THE HAND reaches into the drawer!', 1.3, '#ffcf9e');
    await handGrab(a);
    [a.lane, b.lane] = [b.lane, a.lane]; [a.pos, b.pos] = [b.pos, a.pos]; [a.wantExit, b.wantExit] = [b.wantExit, a.wantExit]; a.anim = b.anim = null;
    await say(`It picks up ${pname(a)} and drops them where ${pname(b)} was. They swap spots!`, 1.7, '#ffcf9e');
  },
  slam: async () => {
    G.event = 'THE DRAWER SLAMS'; sfx('event'); SHAKE = 22;
    await say('THE DRAWER SLAMS! Everything slides!', 1.3, '#ffcf9e');
    let spill = 0;
    for (const p of G.players) {
      if (p.lane === 'exit') { if (p.pos > 0) p.pos--; else { p.lane = 'loop'; p.pos = p.gate || 15; } }
      else p.pos = (p.pos - 2 + LOOP.length) % LOOP.length;
      if (p.lane === 'loop' && !isGate(p.pos)) p.wantExit = false;
      p.anim = null; const n = Math.min(2, p.coins); p.coins -= n; spill += n;
    }
    const sp = pick(LOOP.filter(s => s.type !== 'start')); sp.pile += spill; sp.flash = 1;
    await say(`Everyone slides back and drops coins. ${spill} coins land in a pile. First to land there takes them!`, 1.9, '#ffcf9e');
  },
  junk: async () => {
    G.event = 'NEW JUNK DROPS IN'; sfx('event'); SHAKE = 6;
    const spots = LOOP.filter(s => s.type === 'plus' || s.type === 'minus');
    const sp = pick(spots);
    if (G.hangPool.length && Math.random() < 0.65) {
      const [name, price, rent] = G.hangPool.shift(); Object.assign(sp, { type: 'hang', name, price, rent, owner: null });
      await say(`NEW JUNK DROPS IN! A ${name} lands in the drawer. It's for sale: ${price} coins.`, 1.9, '#ffcf9e');
    } else { sp.type = 'junk'; await say('NEW JUNK DROPS IN! A fresh Junk Pile appears.', 1.6, '#ffcf9e'); }
    sp.flash = 1;
  },
};
async function maybeEvent() {
  if (G.round < 3 || Math.random() > 0.33) return;
  const id = pick(Object.keys(EVENTS).filter(k => k !== G.lastEvent));
  G.lastEvent = id; await EVENTS[id](); G.event = null;
}

// ---- the round minigame and its rewards ----
const PLACE_FANS = [3, 2, 1, 0], PLACE_COINS = [6, 4, 2, 1];
async function roundMinigame() {
  const id = pick(MINI_IDS);
  const l = leader(), tax = exitTax();
  const ranks = await runMinigame(id, [0, 1, 2, 3], `Round ${G.round} minigame`);
  const rows = G.players.map(p => {
    const place = ranks[p.seat];
    let fans = PLACE_FANS[place], coins = PLACE_COINS[place], bonus = 0;
    if (tax && l && p !== l && place < ranks[l.seat]) bonus = tax;
    p.fans += fans + bonus; p.coins += coins; if (place === 0) p.stats.won++;
    return { p, place, fans, coins, bonus };
  }).sort((a, b) => a.place - b.place);
  await showResults(MINIS[id].name, rows, tax);
}

// ---- the whole game ----
async function playGame(turns) {
  newGame(turns);
  scene = BOARD;
  await say(`Get the most fans and escape the drawer! The way out opens at ${goal()} fans.`, 2.4, '#ffe680');
  while (!G.winner) {
    G.current = -1;
    await say(`Round ${G.round} of ${G.turns}`, 1.0, '#ffe680');
    if (G.round === G.turns - 2) await say(`Three rounds left. The fan goal starts dropping: now ${goal()}!`, 1.6, '#ffb0c8');
    await maybeEvent();
    for (const p of G.players) { await takeTurn(p); if (G.winner) break; }
    if (G.winner) break;
    await roundMinigame();
    if (G.round >= G.turns) {
      G.finalPick = true;
      const onExit = G.players.filter(p => p.lane === 'exit');
      const w = onExit.length ? onExit.sort((a, b) => b.pos - a.pos || b.fans - a.fans)[0]
        : G.players.slice().sort((a, b) => b.fans - a.fans || b.coins - a.coins)[0];
      await say('Time is up! The Hand reaches in for the most-loved thing in the drawer...', 2.2, '#ffcf9e');
      await handGrab(w);
      G.winner = w; break;
    }
    G.round++;
  }
  sfx('win');
  await winnerScreen(G.winner);
}

// ---- board drawing ----
const SPACE_STYLE = {
  start: ['#ffe27a', 'PAY'], plus: ['#5fa8ff', '+3'], minus: ['#ff6b5e', '-3'], junk: ['#b88cff', '?'],
  duel: ['#ff9f3a', 'VS'], hang: ['#f5ead6', ''], fans: ['#ff8fb3', '♥'], shop: ['#62d6a5', 'TRICK'], crew: ['#5fd3e0', 'CREW'],
};
function drawDrawer() {
  // drawer walls and floor
  ctx.fillStyle = '#5a3a22'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#c99a62'; ctx.fillRect(40, 100, 1150, 600);
  ctx.strokeStyle = 'rgba(110,70,35,0.28)'; ctx.lineWidth = 2;
  for (let y = 120; y < 700; y += 34) { ctx.beginPath(); ctx.moveTo(40, y); ctx.bezierCurveTo(400, y + 10, 800, y - 10, 1190, y + 5); ctx.stroke(); }
  ctx.lineWidth = 10; ctx.strokeStyle = '#3a2414'; ctx.strokeRect(40, 100, 1150, 600);
  // the opening: a crack of light at the drawer's front
  const glow = ctx.createLinearGradient(1150, 0, 1280, 0);
  glow.addColorStop(0, 'rgba(255,240,180,0)'); glow.addColorStop(1, 'rgba(255,248,210,0.95)');
  ctx.fillStyle = '#5a3a22'; ctx.fillRect(1186, 100, 94, 600);
  ctx.fillStyle = glow; ctx.fillRect(1150, 300, 130, 210);
  ctx.fillStyle = '#fff8d8'; ctx.fillRect(1240, 290, 40, 230);
  // decoration: junk lying around inside the loop
  ctx.save(); ctx.globalAlpha = 0.9;
  ctx.translate(560, 600); ctx.rotate(-0.04); rr(-120, -9, 240, 18, 4); ctx.fillStyle = '#f2d34b'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(120, -9); ctx.lineTo(150, 0); ctx.lineTo(120, 9); ctx.fillStyle = '#e8c39a'; ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(770, 560); ctx.beginPath(); ctx.arc(0, 0, 40, 0, 7); ctx.lineWidth = 14; ctx.strokeStyle = '#c9b48a'; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(0, 0, 47, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 33, 0, 7); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(230, 590); ctx.rotate(0.4); ctx.beginPath(); ctx.ellipse(0, 0, 34, 20, 0, 0, 7); ctx.lineWidth = 4; ctx.strokeStyle = '#d6524a'; ctx.stroke(); ctx.restore();
}
function drawSpace(sp, isGate) {
  const [col, label] = SPACE_STYLE[sp.type];
  const r = sp.type === 'start' || sp.type === 'hang' ? 38 : 33;
  if (sp.flash > 0) { ctx.beginPath(); ctx.arc(sp.x, sp.y, r + 10 * sp.flash, 0, 7); ctx.fillStyle = `rgba(255,255,255,${0.5 * sp.flash})`; ctx.fill(); }
  ctx.beginPath(); ctx.arc(sp.x + 3, sp.y + 5, r, 0, 7); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fill();
  if (sp.type === 'hang') {
    rr(sp.x - r, sp.y - r, r * 2, r * 2, 12); ctx.fillStyle = sp.owner != null ? COLORS[sp.owner] : col; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    // little building
    ctx.fillStyle = '#fff'; rr(sp.x - 16, sp.y - 6, 32, 22, 3); ctx.fill(); ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sp.x - 20, sp.y - 5); ctx.lineTo(sp.x, sp.y - 22); ctx.lineTo(sp.x + 20, sp.y - 5); ctx.closePath(); ctx.fillStyle = '#7a4a2a'; ctx.fill(); ctx.stroke();
    txt(sp.owner != null ? 'rent ' + sp.rent : sp.price + 'c', sp.x, sp.y + 27, 12, INK);
    const words = sp.name.split(' ');
    const label2 = words.length > 2 ? [words.slice(0, 2).join(' '), words.slice(2).join(' ')] : [sp.name];
    label2.forEach((l, i) => txt(l, sp.x, sp.y + (sp.y > 600 ? -50 - (label2.length - 1 - i) * 13 : 50 + i * 13), 12, '#fff', 'center', 3));
  } else {
    ctx.beginPath(); ctx.arc(sp.x, sp.y, r, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    if (sp.type === 'fans') heartIcon(sp.x, sp.y + 2, 13);
    else txt(label, sp.x, sp.y + 1, label.length > 3 ? 13 : 22, INK);
  }
  if (isGate) {
    ctx.lineWidth = 6; ctx.strokeStyle = '#ffe680'; ctx.beginPath(); ctx.arc(sp.x, sp.y, r + 9 + Math.sin(T * 4) * 2, 0, 7); ctx.stroke();
    txt(sp.i === 3 ? 'CRACK' : 'GATE', sp.x + 52, sp.y - 34, 13, '#ffe680', 'center', 3);
    if (sp.i === 3) { ctx.beginPath(); ctx.moveTo(sp.x + 40, sp.y + 10); ctx.lineTo(sp.x + 58, sp.y + 4); ctx.lineTo(sp.x + 66, sp.y + 16); ctx.lineTo(sp.x + 84, sp.y + 8); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); }
  }
  if (sp.pile) { coinIcon(sp.x + 22, sp.y - 24, 11); txt(String(sp.pile), sp.x + 22, sp.y - 24, 11, INK); }
  sp.flash = Math.max(0, sp.flash - 0.03);
}
function pieceXY(p) {
  const to = spacePos(p);
  const same = G.players.filter(o => o.lane === p.lane && o.pos === p.pos);
  const idx = same.indexOf(p), off = same.length > 1 ? [[-16, -10], [16, -10], [-16, 12], [16, 12]][idx] : [0, 0];
  let x = to.x + off[0], y = to.y + off[1], jump = 0;
  if (p.anim) {
    const k = Math.min(1, p.anim.t / p.anim.d); x = lerp(p.anim.fx + off[0], x, k); y = lerp(p.anim.fy + off[1], y, k); jump = Math.sin(Math.PI * k) * 26;
    if (k >= 1) p.anim = null;
  }
  return [x, y - jump];
}
function drawPieces() {
  const order = G.players.map(p => [p, ...pieceXY(p)]).sort((a, b) => a[2] - b[2]);
  for (const [p, x, y] of order) {
    p.crew.forEach((c, i) => drawChar(c, x - 30 - i * 16, y + 4, 0.38, { seed: i + 5, noShadow: true }));
    ctx.beginPath(); ctx.ellipse(x, y + 22, 22, 8, 0, 0, 7); ctx.fillStyle = pcol(p); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
    const cur = G.current === p.seat;
    drawChar(p.char, x, y - 4, cur ? 0.66 : 0.58, { seed: p.seat * 3, walk: !!p.anim, mood: p === G.winner ? 'big' : 'happy', noShadow: true, cheer: p.wantExit });
    if (cur) { ctx.beginPath(); ctx.moveTo(x - 8, y - 58); ctx.lineTo(x + 8, y - 58); ctx.lineTo(x, y - 48); ctx.closePath(); ctx.fillStyle = pcol(p); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke(); }
  }
}
function drawHUD() {
  const l = leader();
  G.players.forEach((p, i) => {
    const x = 8 + i * 318, y = 6, w = 308, h = 88, cur = G.current === p.seat;
    panel(x, y, w, h, cur ? '#fff8ea' : '#efe2c8', cur ? pcol(p) : INK, 12, cur ? 6 : 3);
    ctx.fillStyle = pcol(p); rr(x + 6, y + 6, 66, h - 12, 9); ctx.fill();
    drawChar(p.char, x + 39, y + 42, 0.62, { seed: p.seat * 3, noShadow: true, still: !cur });
    if (p === l) crownIcon(x + 39, y + 10, 0.9);
    txt(pname(p), x + 82, y + 18, 17, INK, 'left');
    txt(SEATS[p.seat].cpu ? 'CPU' : 'P' + (p.seat + 1), x + w - 10, y + 18, 13, COLD[p.seat], 'right');
    heartIcon(x + 92, y + 45, 10); txt(String(p.fans), x + 106, y + 45, 20, INK, 'left');
    coinIcon(x + 160, y + 45, 10); txt(String(p.coins), x + 174, y + 45, 20, INK, 'left');
    if (p.crew.length) { txt('crew ' + p.crew.length, x + 225, y + 45, 13, INK, 'left'); }
    p.tricks.forEach((t, k) => { rr(x + 268 + k * 0, y + 30 + k * 22, 30, 18, 4); ctx.fillStyle = '#62d6a5'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke(); txt(t === 'drag' ? 'DRG' : 'HST', x + 283, y + 39 + k * 22, 10, INK); });
    // countdown hand: everyone can read what everyone has left
    for (let k = 0; k < 6; k++) {
      const cx = x + 82 + k * 22, cy = y + 64, ok = p.hand[k];
      rr(cx, cy, 18, 18, 4); ctx.fillStyle = ok ? '#fff' : 'rgba(0,0,0,0.12)'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = ok ? INK : 'rgba(0,0,0,0.25)'; ctx.stroke();
      txt(String(k + 1), cx + 9, cy + 10, 12, ok ? INK : 'rgba(0,0,0,0.3)');
    }
    if (onExitRun(p)) txt('ESCAPING!', x + 220, y + 73, 13, '#c0392b', 'center');
  });
}
function drawCenter() {
  const cx = 495;
  panel(cx - 205, 196, 410, 70, 'rgba(255,244,224,0.92)', INK, 14, 3);
  txt(`Round ${G.round} / ${G.turns}`, cx, 216, 20, INK);
  txt(`Way out opens at ${goal()} fans`, cx, 244, 17, '#b03a5b');
  const tax = exitTax();
  if (tax) txt(`EXIT TAX: +${tax} fans for beating the leader`, cx, 284, 15, '#fff', 'center', 4);
  if (G.msg) {
    const lines = wrapText(G.msg.text, 560, 22);
    const h = 26 + lines.length * 28, y = 330;
    panel(cx - 300, y - 16, 600, h, 'rgba(42,29,20,0.88)', G.msg.col, 14, 3);
    lines.forEach((l, i) => txt(l, cx, y + 8 + i * 28, 22, G.msg.col));
  }
  if (G.ui) drawMenu(G.ui, cx);
}
function drawMenu(ui, cx) {
  const p = ui.p, y0 = 455;
  const title = wrapText(ui.title, 600, 18);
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
    if (o && o.card) {   // preview where this card lands
      const m = simMove(p, o.card, true);
      m.path.forEach(([lane, pos], k) => { const s = lane === 'exit' ? EXIT[pos] : LOOP[pos]; ctx.beginPath(); ctx.arc(s.x, s.y, k === m.path.length - 1 ? 44 + Math.sin(T * 8) * 3 : 8, 0, 7); ctx.lineWidth = 5; ctx.strokeStyle = pcol(p); if (k === m.path.length - 1) ctx.stroke(); else { ctx.fillStyle = pcol(p); ctx.fill(); } });
      if (m.escape) txt('ESCAPE!', cx, y + 104, 18, '#ffe680', 'center', 4);
    }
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
  if (!ui.cpu) { btnIcon(cx - 40, y + 118, 'A', BTN.A); txt('choose', cx - 22, y + 118, 14, '#fff', 'left', 3); }
  else txt('CPU is thinking...', cx, y + 118, 14, '#fff', 'center', 3);
}
function drawHand() {
  if (!G.hand) return;
  const h = G.hand; h.t += 1 / 60;
  const k = Math.min(1, h.t / 0.35), y = lerp(-260, h.y - 60, easeOut(k));
  ctx.save(); ctx.translate(h.x, y);
  ctx.fillStyle = '#f0c09a'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  rr(-55, -300, 110, 250, 30); ctx.fill(); ctx.stroke();
  for (let f = 0; f < 4; f++) { rr(-52 + f * 27, -70, 24, 70 + (f === 1 || f === 2 ? 14 : 0), 12); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}
function easeOut(t) { return 1 - (1 - t) * (1 - t); }
const BOARD = {
  update(dt) {
    for (const p of G.players) if (p.anim) p.anim.t += dt;
    FLOATS = FLOATS.filter(f => (f.t += dt) < 1.2);
  },
  draw() {
    drawDrawer();
    // exit path
    for (let k = 0; k < EXIT_LEN; k++) {
      const e = EXIT[k], last = k === EXIT_LEN - 1;
      ctx.beginPath(); ctx.arc(e.x, e.y, last ? 46 : 28, 0, 7); ctx.fillStyle = last ? '#fff6c4' : '#ffe27a'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
      if (last) txt('WAY OUT', e.x, e.y, 13, INK);
    }
    ctx.setLineDash([8, 8]); ctx.lineWidth = 4; ctx.strokeStyle = '#ffe680'; ctx.beginPath(); ctx.moveTo(LOOP[15].x + 40, LOOP[15].y); ctx.lineTo(EXIT[0].x - 30, EXIT[0].y); ctx.stroke(); ctx.setLineDash([]);
    LOOP.forEach((sp, i) => drawSpace(sp, isGate(i)));
    drawCenter();
    drawPieces();
    for (const f of FLOATS) txt(f.text, f.x, f.y - f.t * 40, 18, f.col, 'center', 4);
    drawHUD();
    drawHand();
    if (G.event) txt(G.event, W / 2, 128, 40, '#ffcf9e', 'center', 8);
  },
};
