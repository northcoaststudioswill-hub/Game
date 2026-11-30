// Drawerbound board economy: headless Monte Carlo.
// A plain-Node re-implementation of the rules in src/board.js (as of branch claude/magical-clarke-nulh3l),
// including the CPU decision code, so it can be rerun after rule changes.
// Minigames are modelled as random placements, optionally weighted by the crowd boost (fans / goal).
//
// Usage:
//   node docs/review/board-sim.js                 -> full report (baseline + variants), ~1 minute
//   node docs/review/board-sim.js --games 2000    -> games per configuration
//   node docs/review/board-sim.js --only base     -> just one variant
//   node docs/review/board-sim.js --json out.json -> also dump the raw summaries
//
// Nothing here is imported from src/: if board.js changes, update the matching section below.

'use strict';

// ---------- seeded RNG ----------
let SEED = 12345;
function rng() { SEED |= 0; SEED = SEED + 0x6D2B79F5 | 0; let t = Math.imul(SEED ^ SEED >>> 15, 1 | SEED); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const rand = (a, b) => a + rng() * (b - a);
const pick = a => a[Math.floor(rng() * a.length)];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function gauss() { let u = 0, v = 0; while (!u) u = rng(); while (!v) v = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

const CAST = ['battery', 'charger', 'remote', 'earbud', 'doodle', 'crayon', 'receipt', 'bug', 'moth', 'seed', 'coin', 'clip'];
const PERK_NAME = { battery: 'Quick Charge (+1 step on payday turn)', charger: 'Fast Charge (payday +2)', remote: 'Rewind (4-6 card comes back once a lap)', earbud: 'Eavesdrop (+2 coins per duel anywhere)', doodle: 'Redraw (-3 space gives +1)', crayon: 'Pick a Color (Junk: see 2, keep 1)', receipt: 'Coupon (tricks 2 cheaper)', bug: 'Hard Shell (immune to Drawer Slam)', moth: 'Light Flier (goal -2 fans)', seed: 'Grower (+1 fan per Fan Booth buy)', coin: 'Interest (+3 spaces give +4)', clip: 'Connector (crew 6 instead of 10)' };

// ---------- configuration (baseline = current rules) ----------
const BASE = {
  name: 'base', label: 'Current rules',
  gates: [4, 25], exitLen: 4,
  paydaySpaces: [0],
  goalPerTurn: 2, mothDiscount: 2,
  placeFans: [3, 2, 1, 0], placeCoins: [6, 4, 2, 1],
  heistFans: 3, heistPrice: 7, dragPrice: 6,
  boothPrice: 4, boothMax: 3,
  showdownEvery: 2,
  crowdK: 0.35,          // crowd boost strength in minigames, in standard deviations of performance at full boost (0 = pure luck)
  tieFirst: 0.15,        // chance two survivors share 1st in a 4-player ring-out
  overtimeCarry: false,
  taxiCost: 0,           // variant: with the fans, at turn start pay this many coins and the Hand carries you onto the exit path (0 = off)
  shortcuts: true,
  toll: false,           // variant: walking past someone's hangout costs 1 coin per hangout level (landing still pays full rent)
  crewEveryRound: false, // variant: each crew member pays 2 coins at the start of every round instead of only at payday  // variant: in overtime, anyone with the fans may be carried straight to the exit path at turn start
  rewindResetsAtGate: false,
  batteryEveryPass: false,
  cpuPlanGate: false,
  gateOfferAtTurnStart: false, // fix: if you start your turn standing on a gate with the fans, you are offered the exit    // variant AI: CPU values being near a gate when close to the goal
  timeModel: true,
  humans: 2,             // seats 0..humans-1 are treated as people for the time model only (slower card picks)
};

// ---------- board ----------
function buildBoard(C) {
  const layout = {
    0: ['start'], 1: ['plus'], 2: ['hang', 'Eraser Lounge', 8, 3], 3: ['junk'], 4: ['plus'], 5: ['plus'], 6: ['minus'], 7: ['duel'],
    8: ['plus'], 9: ['fans'], 10: ['minus'], 11: ['hang', 'Bookworm Nook', 12, 5], 12: ['shop'], 13: ['plus'], 14: ['hazard'], 15: ['junk'],
    16: ['plus'], 17: ['hang', 'Battery Bar', 10, 4], 18: ['plus'], 19: ['junk'], 20: ['hazard'], 21: ['fans'], 22: ['minus'], 23: ['hang', 'Button Bistro', 12, 5],
    24: ['plus'], 25: ['plus'], 26: ['crew'], 27: ['duel'], 28: ['hang', 'Tape Roll Arena', 12, 5], 29: ['junk'], 30: ['shop'], 31: ['hang', 'Thumbtack Tower', 14, 6],
    32: ['minus'], 33: ['plus'], 34: ['junk'], 35: ['fans'], 36: ['plus'], 37: ['hang', 'Glass Dish Diner', 12, 5], 38: ['minus'], 39: ['hazard'],
    40: ['crew'], 41: ['duel'], 42: ['hang', 'Rubber Band Gym', 14, 6], 43: ['plus'], 44: ['fans'], 45: ['plus'], 46: ['junk'], 47: ['hang', 'Sock Lounge', 10, 4],
  };
  const SHORT = { 5: { to: 13, cost: 2, lm: 'book' }, 18: { to: 25, cost: 3, lm: 'can' }, 33: { to: 45, cost: 2, lm: 'ash' } };
  const HAZ = { 14: 'book', 20: 'can', 39: 'ash' };
  const L = [];
  for (let i = 0; i < 48; i++) { const [type, name, price, rent] = layout[i]; L.push({ i, type, name, price, rent, owner: null, pile: 0, short: SHORT[i] || null, hazard: HAZ[i] || null }); }
  return L;
}

// ---------- one game ----------
function playGame(C, turns, chars) {
  const N = 48, LOOP = buildBoard(C), GATES = C.gates, EXIT_LEN = C.exitLen;
  const isGate = i => GATES.includes(i);
  const G = {
    turns, round: 1, winner: null, lastEvent: '', hangPool: [['Rubber Duck Spa', 12, 5], ['Bottle Cap Club', 12, 5]],
    crewPool: shuffle(CAST.filter(c => !chars.includes(c))), secs: 0,
  };
  const L = { // log for analysis
    leaderAfter: {}, shortcutsTaken: 0, shortcutOffers: 0, hazardHits: { book: 0, can: 0, ash: 0 }, ashFanLoss: 0,
    gateOffers: 0, dragOnRunner: 0, heists: 0, heistFans: 0, paydays: 0, events: { hand: 0, slam: 0, junk: 0 },
    firstEligible: null, firstEligibleRound: null, eligibleRound: [null, null, null, null], exitStartRound: [null, null, null, null],
    blockedOnExit: 0, taxis: 0, eligDist: [], gateStartMissed: 0, runnerKnockedOff: 0, idle: [0, 0, 0, 0], decisions: { cards: 0, cardsMeaningful: 0, buys: 0, booth: 0, gate: 0, shortcut: 0 },
    fansAtEnd: null, roundsOver: 0, hangDuels: 0, duelSpaces: 0, showdowns: 0, crowdWins: 0,
  };
  const P = chars.map((c, i) => ({
    seat: i, char: c, coins: 10, fans: 0, lane: 'loop', pos: 0, wantExit: false, gate: null,
    hand: [true, true, true, true, true, true], tricks: [], crew: [], rewound: false, bonusStep: false,
    inc: { payday: 0, rent: 0, tips: 0, plus: 0, minus: 0, miniCoins: 0, duelNet: 0, showCoins: 0, junkCoins: 0, pile: 0, perkCoins: 0, hangPayday: 0, crewPayday: 0, spentHang: 0, spentBooth: 0, spentTricks: 0, spentTaxi: 0, spentCrew: 0, spentShort: 0, rentPaid: 0, hazardLoss: 0, slamLoss: 0 },
    fanInc: { mini: 0, tax: 0, booth: 0, junk: 0, show: 0, heist: 0, lost: 0 },
    laps: 0,
  }));
  const has = (p, id) => p.char === id;
  const baseGoal = () => Math.max(8, Math.round(turns * C.goalPerTurn));
  const goal = p => baseGoal() - (p && has(p, 'moth') ? C.mothDiscount : 0);
  const hangLevel = sp => sp.owner == null ? 1 : 1 + Math.min(2, Math.floor(P[sp.owner].fans / 10));
  const rentOf = sp => sp.rent * hangLevel(sp);
  const leader = () => { const top = Math.max(...P.map(p => p.fans)); const t = P.filter(p => p.fans === top); return t.length === 1 && top > 0 ? t[0] : null; };
  const onExitRun = p => p.lane === 'exit' || p.wantExit;
  const exitTax = () => { const l = leader(); if (!l) return 0; if (onExitRun(l)) return 3; return Math.floor(3 * Math.min(1, l.fans / goal(l))); };
  const payAmount = p => 4 + LOOP.filter(s => s.type === 'hang' && s.owner === p.seat).reduce((n, s) => n + 1 + hangLevel(s), 0) + (C.crewEveryRound ? 0 : 2 * p.crew.length);
  const addCoins = (p, n) => { const b = p.coins; p.coins = Math.max(0, p.coins + n); return p.coins - b; };
  const addFans = (p, n) => { const b = p.fans; p.fans = Math.max(0, p.fans + n); return p.fans - b; };
  const T = s => { G.secs += s; }; // time model: seconds of screen time

  function markEligible() { for (const p of P) if (p.fans >= goal(p) && L.eligibleRound[p.seat] == null) { L.eligibleRound[p.seat] = G.round; L.eligDist.push(p.lane === 'exit' || p.wantExit ? 0 : gateDist(p.pos)); if (L.firstEligible == null) { L.firstEligible = p.seat; L.firstEligibleRound = G.round; } } }

  function swapSpots(a, b) {
    [a.lane, b.lane] = [b.lane, a.lane]; [a.pos, b.pos] = [b.pos, a.pos]; [a.wantExit, b.wantExit] = [b.wantExit, a.wantExit]; [a.gate, b.gate] = [b.gate, a.gate];
    for (const p of [a, b]) { if (p.fans >= goal(p)) continue; if (p.lane === 'exit') { p.lane = 'loop'; p.pos = p.gate || GATES[GATES.length > 1 ? 1 : 0]; } p.wantExit = false; }
  }

  // minigame placement: performance = noise + crowdK * boostFraction
  function perf(p) { return gauss() + C.crowdK * clamp(p.fans / goal(), 0, 1); }
  function duel(a, b) {
    for (const e of P) if (has(e, 'earbud')) { addCoins(e, 2); e.inc.perkCoins += 2; T(0.9); }
    T(30); // intro + countdown + ~18 s game + finish
    const w = perf(a) >= perf(b) ? a : b;
    return w;
  }
  function roundMinigame() {
    const l = leader(), tax = exitTax();
    const team = rng() < 1 / 13;           // Dust Bunny Dodgeball: 2v2, winners share 1st, losers share 3rd
    let ranks = {};
    if (team) {
      const s = shuffle(P.slice()); const tA = perf(s[0]) + perf(s[1]), tB = perf(s[2]) + perf(s[3]);
      const [w, lo] = tA >= tB ? [[s[0], s[1]], [s[2], s[3]]] : [[s[2], s[3]], [s[0], s[1]]];
      w.forEach(p => ranks[p.seat] = 0); lo.forEach(p => ranks[p.seat] = 2);
    } else {
      const order = P.map(p => [p, perf(p)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
      order.forEach((p, i) => ranks[p.seat] = i);
      if (rng() < C.tieFirst) ranks[order[1].seat] = 0;
    }
    for (const p of P) {
      const place = ranks[p.seat];
      let fans = C.placeFans[place], coins = C.placeCoins[place], bonus = 0;
      if (tax && l && p !== l && place < ranks[l.seat]) bonus = tax;
      p.fans += fans + bonus; p.coins += coins;
      p.fanInc.mini += fans; p.fanInc.tax += bonus; p.inc.miniCoins += coins;
      if (place === 0 && l === p) L.crowdWins++;
    }
    T(5 + 3 + 25 + 1.8 + 6);
  }
  function rivalShowdown() {
    let best = null, bd = 1e9;
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) { const d = Math.abs(P[i].fans - P[j].fans) + rng() * 0.9; if (d < bd) { bd = d; best = [P[i], P[j]]; } }
    const [a, b] = best; T(2.2); L.showdowns++;
    const w = duel(a, b), lo = w === a ? b : a;
    const fan = Math.min(1, lo.fans), coins = Math.min(3, lo.coins);
    if (fan) { addFans(lo, -fan); lo.fanInc.lost += fan; }
    addFans(w, 1); w.fanInc.show += 1;
    if (coins) { addCoins(lo, -coins); addCoins(w, coins); w.inc.showCoins += coins; lo.inc.showCoins -= coins; }
    T(1.4);
    for (const p of P) if (p !== a && p !== b) L.idle[p.seat] += 34;
  }

  // ----- movement -----
  function simMove(p, n, assumeExit = true) {
    let lane = p.lane, pos = p.pos, want = p.wantExit, passStart = false, gateOffer = false, blocked = false;
    for (let s = 0; s < n; s++) {
      if (lane === 'loop') {
        if (isGate(pos) && want && p.fans >= goal(p)) { lane = 'exit'; pos = 0; }
        else { pos = (pos + 1) % N; if (C.paydaySpaces.includes(pos)) passStart = true; if (isGate(pos) && p.fans >= goal(p) && assumeExit) { want = true; gateOffer = true; } }
      } else { if (p.fans < goal(p)) { blocked = true; break; } pos++; }
      if (lane === 'exit' && pos >= EXIT_LEN - 1) return { lane, pos, escape: true, passStart, gateOffer };
    }
    return { lane, pos, escape: false, passStart, gateOffer, blocked, want };
  }
  function spaceValue(p, sp) {
    switch (sp.type) {
      case 'plus': return 3; case 'minus': return -3; case 'hazard': return -4; case 'junk': return 1.2; case 'start': return 1;
      case 'duel': return p.coins >= 5 ? 1.5 : 0;
      case 'hang': if (sp.owner == null) return p.coins >= sp.price ? 6 : 0; if (sp.owner === p.seat) return 2; return -rentOf(sp);
      case 'fans': return p.coins >= 4 ? 2 + Math.min(3, Math.floor(p.coins / 4)) * 1.5 : 0;
      case 'shop': return p.coins >= 7 && p.tricks.length < 2 ? 2.5 : 0;
      case 'crew': return p.coins >= (has(p, 'clip') ? 6 : 10) && p.crew.length < 2 && G.crewPool.length ? 4 : 0;
    }
    return 0;
  }
  function gateDist(pos) { let best = 99; for (const g of GATES) best = Math.min(best, (g - pos + N) % N); return best; }
  function cpuCardValue(p, v) {
    const m = simMove(p, v);
    if (m.escape) return 1000;
    let s = 0;
    if (m.lane === 'exit') s += 60 + m.pos * 15;
    if (m.gateOffer || m.want) s += 40;
    if (m.passStart) s += payAmount(p) * 0.8;
    if (m.lane === 'loop') { const sp = LOOP[m.pos]; s += spaceValue(p, sp) + sp.pile * 0.8; }
    if (C.cpuPlanGate && m.lane === 'loop' && p.fans >= goal(p) - 4) s += 12 - gateDist(m.pos);
    return s - v * 0.35 + rand(0, 1.2);
  }
  function cpuTakesShortcut(p, sc) {
    if (p.coins < sc.cost + 2) return false;
    if (sc.lm === 'can') return p.fans >= goal(p) || rng() < 0.5;
    return rng() < 0.65;
  }
  function arrive(p) {
    if (p.lane === 'exit' && p.pos >= EXIT_LEN - 1) { G.winner = p; return; }
    if (p.lane === 'loop' && C.paydaySpaces.includes(p.pos)) payday(p);
    if (p.lane === 'loop' && isGate(p.pos) && !p.wantExit && p.fans >= goal(p)) {
      L.gateOffers++; L.decisions.gate++;
      p.wantExit = true; T(1.2); if (L.exitStartRound[p.seat] == null) L.exitStartRound[p.seat] = G.round;
    }
  }
  function hop(p, lane, pos) { p.lane = lane; p.pos = pos; T(0.25); }
  function moveSteps(p, n) {
    for (let s = 0; s < n; s++) {
      if (p.lane === 'loop') {
        if (isGate(p.pos) && p.wantExit && p.fans >= goal(p)) { p.gate = p.pos; hop(p, 'exit', 0); }
        else {
          const np = (p.pos + 1) % N; if (np === 0) p.laps++; hop(p, 'loop', np);
          const hs = LOOP[np];
          if (C.toll && s < n - 1 && hs.type === 'hang' && hs.owner != null && hs.owner !== p.seat) { const paid = -addCoins(p, -hangLevel(hs)); P[hs.owner].coins += paid; P[hs.owner].inc.rent += paid; p.inc.rentPaid += paid; }
        }
      } else {
        if (p.fans < goal(p)) { L.blockedOnExit++; T(1.3); return; }
        hop(p, 'exit', p.pos + 1);
      }
      arrive(p); if (G.winner) return;
      const sc = p.lane === 'loop' && C.shortcuts ? LOOP[p.pos].short : null;
      if (sc && p.coins >= sc.cost) {
        L.shortcutOffers++; L.decisions.shortcut++;
        if (cpuTakesShortcut(p, sc)) { addCoins(p, -sc.cost); p.inc.spentShort += sc.cost; L.shortcutsTaken++; T(1.8); if (sc.to < p.pos) p.laps++; p.pos = sc.to; arrive(p); if (G.winner) return; }
      }
    }
  }
  function payday(p) {
    const n = payAmount(p) + (has(p, 'charger') ? 2 : 0);
    addCoins(p, n); p.inc.payday += n - (has(p, 'charger') ? 2 : 0); if (has(p, 'charger')) p.inc.perkCoins += 2;
    p.rewound = false; L.paydays++;
    p.inc.hangPayday += LOOP.filter(s => s.type === 'hang' && s.owner === p.seat).reduce((n, s) => n + 1 + hangLevel(s), 0);
    if (!C.crewEveryRound) p.inc.crewPayday += 2 * p.crew.length;
    if (has(p, 'battery')) p.bonusStep = true;
    T(1.0);
  }

  // ----- tricks -----
  const TRICKS = {
    drag: {
      price: C.dragPrice,
      wants: p => P.some(o => o !== p && onExitRun(o)),
      use(p) {
        const t = pickTarget(p, o => (onExitRun(o) ? 100 : 0) + o.fans);
        if (onExitRun(t)) { L.dragOnRunner++; const gate = t.lane === 'exit' ? (t.gate || GATES[GATES.length > 1 ? 1 : 0]) : t.pos; t.pos = (gate - 3 + N) % N; t.lane = 'loop'; t.wantExit = false; }
        else t.pos = (t.pos - 4 + N) % N;
        T(2);
      },
    },
    heist: {
      price: C.heistPrice,
      wants: p => { const l = leader(); return l && l !== p && l.fans >= 2; },
      use(p) {
        const t = pickTarget(p, o => o.fans * 2 + (onExitRun(o) ? 20 : 0));
        const n = Math.min(C.heistFans, t.fans); addFans(t, -n); addFans(p, n); t.fanInc.lost += n; p.fanInc.heist += n; L.heists++; L.heistFans += n; T(2);
      },
    },
  };
  function pickTarget(p, score) { let bo = null, bs = -1e9; for (const o of P) if (o !== p) { const s = score(o); if (s > bs) { bs = s; bo = o; } } return bo; }

  // ----- spaces -----
  function landOn(p) {
    if (p.lane === 'exit') return;
    const sp = LOOP[p.pos];
    if (sp.pile) { const n = sp.pile; sp.pile = 0; addCoins(p, n); p.inc.pile += n; T(1); }
    if (p.wantExit) return;
    switch (sp.type) {
      case 'plus': { const n = has(p, 'coin') ? 4 : 3; addCoins(p, n); p.inc.plus += 3; if (n > 3) p.inc.perkCoins += 1; T(0.4); break; }
      case 'minus': if (has(p, 'doodle')) { addCoins(p, 1); p.inc.perkCoins += 1; T(0.9); } else { p.inc.minus += addCoins(p, -3); T(0.4); } break;
      case 'junk': junkPile(p); break;
      case 'duel': duelSpace(p); break;
      case 'hang': hangout(p, sp); break;
      case 'fans': fanBooth(p); break;
      case 'shop': trickShop(p); break;
      case 'crew': lostAndFound(p); break;
      case 'hazard': hazard(p, sp); break;
    }
  }
  function hazard(p, sp) {
    L.hazardHits[sp.hazard]++; T(1.6);
    if (sp.hazard === 'book') { p.inc.hazardLoss += addCoins(p, -2); p.pos = 4; }
    else if (sp.hazard === 'can') { const n = Math.min(3, p.coins); addCoins(p, -n); p.inc.hazardLoss -= n; if (n) LOOP[(p.pos + 2) % N].pile += n; }
    else {
      if (p.coins < 4 && p.fans < 1) return;
      if (p.coins >= 4) { addCoins(p, -4); p.inc.hazardLoss -= 4; } else { addFans(p, -1); p.fanInc.lost += 1; L.ashFanLoss++; }
    }
  }
  function hangout(p, sp) {
    if (sp.owner == null) {
      if (p.coins < sp.price) { T(1.1); return; }
      L.decisions.buys++;
      if (p.coins >= sp.price + 1) { addCoins(p, -sp.price); p.inc.spentHang += sp.price; sp.owner = p.seat; T(1); }
      return;
    }
    if (sp.owner === p.seat) { addCoins(p, 2); p.inc.tips += 2; T(0.9); return; }
    const o = P[sp.owner], rent = rentOf(sp);
    if (p.coins < rent || rng() < 0.35) {
      L.hangDuels++;
      const a = Math.min(rent, p.coins), b = Math.min(rent, o.coins);
      p.coins -= a; o.coins -= b;
      const w = duel(p, o); w.coins += a + b;
      const l = w === p ? o : p; w.inc.duelNet += (w === p ? b : a); l.inc.duelNet -= (l === p ? a : b);
      T(1.3); for (const q of P) if (q !== p && q !== o) L.idle[q.seat] += 31;
      return;
    }
    const paid = -addCoins(p, -rent); o.coins += paid; o.inc.rent += paid; p.inc.rentPaid += paid; T(1);
  }
  function fanBooth(p) {
    const max = Math.min(C.boothMax, Math.floor(p.coins / C.boothPrice));
    if (!max) { T(1); return; }
    L.decisions.booth++;
    const k = clamp(Math.min(max, Math.floor((p.coins - 2) / C.boothPrice)), 0, max);
    if (k > 0) { const n = k + (has(p, 'seed') ? 1 : 0); addCoins(p, -k * C.boothPrice); p.inc.spentBooth += k * C.boothPrice; addFans(p, n); p.fanInc.booth += n; T(1); }
    else T(1);
  }
  function trickShop(p) {
    if (p.tricks.length >= 2) { T(1); return; }
    const price = id => TRICKS[id].price - (has(p, 'receipt') ? 2 : 0);
    const l = leader(); let k = null;
    if (p.coins >= price('heist') && l && l !== p) k = 'heist';
    else if (p.coins >= price('drag') && P.some(o => o !== p && o.fans >= goal(o) * 0.6)) k = 'drag';
    if (k) { addCoins(p, -price(k)); p.inc.spentTricks += price(k); p.tricks.push(k); }
    T(2);
  }
  function lostAndFound(p) {
    if (!G.crewPool.length || p.crew.length >= 2) { T(1); return; }
    const cost = has(p, 'clip') ? 6 : 10;
    if (p.coins < cost) { T(1.1); return; }
    G.crewPool.shift(); addCoins(p, -cost); p.inc.spentCrew += cost; p.crew.push(1); T(1.1);
  }
  function duelSpace(p) {
    if (p.coins < 1) { T(1); return; }
    L.duelSpaces++;
    const o = pickTarget(p, o => o.coins + o.fans * 0.5 + rand(0, 2));
    const a = Math.min(5, p.coins), b = Math.min(5, o.coins);
    p.coins -= a; o.coins -= b;
    const w = duel(p, o); w.coins += a + b;
    const l = w === p ? o : p; w.inc.duelNet += (w === p ? b : a); l.inc.duelNet -= (l === p ? a : b);
    T(1.3); for (const q of P) if (q !== p && q !== o) L.idle[q.seat] += 31;
  }
  const JUNK_GOOD = [5, 4, -4, 4, -2, 3, 0, 2];
  function junkPile(p) {
    let k = Math.floor(rng() * 8);
    if (has(p, 'crayon')) { const [i, j] = shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 2); k = JUNK_GOOD[i] >= JUNK_GOOD[j] ? i : j; }
    T(1.9);
    switch (k) {
      case 0: addCoins(p, 5); p.inc.junkCoins += 5; break;
      case 1: addFans(p, 2); p.fanInc.junk += 2; break;
      case 2: p.inc.junkCoins += addCoins(p, -4); break;
      case 3: addFans(p, 1); p.fanInc.junk += 1; addCoins(p, 2); p.inc.junkCoins += 2; break;
      case 4: p.fanInc.lost -= addFans(p, -1); break;
      case 5: if (p.tricks.length < 2) p.tricks.push(pick(['drag', 'heist'])); else { addCoins(p, 3); p.inc.junkCoins += 3; } break;
      case 6: { const o = pick(P.filter(x => x !== p)); swapSpots(p, o); T(1.1); break; }
      case 7: for (const o of P) if (o !== p && o.coins > 0) { o.coins--; p.coins++; p.inc.junkCoins++; o.inc.junkCoins--; } break;
    }
  }

  // ----- events -----
  function maybeEvent() {
    if (G.round < 3 || rng() > 0.33) return;
    const id = pick(['hand', 'slam', 'junk'].filter(k => k !== G.lastEvent)); G.lastEvent = id; L.events[id]++;
    if (id === 'hand') {
      const [a, b] = shuffle(P.slice());
      const al = a.lane, ap = a.pos, aw = a.wantExit, ag = a.gate;
      a.wantExit = b.wantExit; b.wantExit = aw;
      a.lane = b.lane; a.pos = b.pos; b.lane = al; b.pos = ap; [a.gate, b.gate] = [b.gate, ag];
      for (const q of [a, b]) if (q.fans < goal(q)) { if (q.lane === 'exit') { q.lane = 'loop'; q.pos = q.gate || GATES[GATES.length > 1 ? 1 : 0]; } q.wantExit = false; }
      T(6);
    } else if (id === 'slam') {
      let spill = 0;
      for (const p of P) {
        if (has(p, 'bug')) continue;
        if (p.lane === 'exit') { if (p.pos > 0) p.pos--; else { p.lane = 'loop'; p.pos = p.gate || GATES[GATES.length > 1 ? 1 : 0]; } L.runnerKnockedOff += 0; }
        else p.pos = (p.pos - 2 + N) % N;
        if (p.lane === 'loop' && !isGate(p.pos)) { if (p.wantExit) L.runnerKnockedOff++; p.wantExit = false; }
        const n = Math.min(2, p.coins); p.coins -= n; spill += n; p.inc.slamLoss -= n;
      }
      pick(LOOP.filter(s => s.type !== 'start')).pile += spill; T(5);
    } else {
      const spots = LOOP.filter(s => s.type === 'plus' || s.type === 'minus'); const sp = pick(spots);
      if (G.hangPool.length && rng() < 0.65) { const [name, price, rent] = G.hangPool.shift(); Object.assign(sp, { type: 'hang', name, price, rent, owner: null }); }
      else sp.type = 'junk';
      T(3);
    }
  }

  // ----- a turn -----
  function takeTurn(p) {
    const t0 = G.secs;
    T(0.7);
    // overtime carry variant
    if (C.taxiCost && p.lane === 'loop' && !p.wantExit && p.fans >= goal(p) && p.coins >= C.taxiCost && gateDist(p.pos) > 3) { addCoins(p, -C.taxiCost); p.inc.spentTaxi += C.taxiCost; L.taxis++; p.gate = GATES[0]; p.lane = 'exit'; p.pos = 0; p.wantExit = true; T(2.5); }
    if (C.overtimeCarry && G.round > turns && p.lane === 'loop' && p.fans >= goal(p)) { p.lane = 'exit'; p.pos = 0; p.gate = GATES[0]; p.wantExit = true; T(2.5); }
    if (p.lane === 'loop' && isGate(p.pos) && !p.wantExit && p.fans >= goal(p)) { L.gateStartMissed++; if (C.gateOfferAtTurnStart) { p.wantExit = true; L.gateOffers++; } }
    let card = null;
    while (card == null) {
      const tk = p.tricks.findIndex(t => TRICKS[t].wants(p));
      if (tk >= 0) { const t = p.tricks.splice(tk, 1)[0]; TRICKS[t].use(p); if (G.winner) return; continue; }
      const vals = []; p.hand.forEach((ok, k) => { if (ok) vals.push(k + 1); });
      let bi = 0, bv = -1e9; const scores = vals.map(v => cpuCardValue(p, v));
      scores.forEach((s, k) => { if (s > bv) { bv = s; bi = k; } });
      L.decisions.cards++;
      if (vals.length > 1) { const srt = scores.slice().sort((a, b) => b - a); if (srt[0] - srt[1] >= 3) L.decisions.cardsMeaningful++; }
      card = vals[bi];
      T(p.seat < C.humans ? 4 : 0.45);
    }
    if (has(p, 'remote') && !p.rewound && card >= 4) { p.rewound = true; T(0.9); }
    else p.hand[card - 1] = false;
    p.bonusStep = false;
    moveSteps(p, card); if (G.winner) return;
    if (p.bonusStep) { p.bonusStep = false; T(0.8); moveSteps(p, 1); if (G.winner) return; }
    landOn(p);
    if (p.hand.every(h => !h)) { p.hand = [true, true, true, true, true, true]; T(0.9); }
    const dt = G.secs - t0;
    for (const q of P) if (q !== p) L.idle[q.seat] += dt;
  }

  while (!G.winner) {
    T(1);
    if (C.crewEveryRound) for (const p of P) if (p.crew.length) { addCoins(p, 2 * p.crew.length); p.inc.crewPayday += 2 * p.crew.length; }
    const ev0 = G.secs; maybeEvent(); for (const q of P) L.idle[q.seat] += G.secs - ev0;
    for (const p of P) { takeTurn(p); markEligible(); if (G.winner) break; }
    if (G.winner) break;
    roundMinigame(); markEligible();
    if (G.round % C.showdownEvery === 0) { rivalShowdown(); markEligible(); }
    // snapshot leaders after round 3 and 5
    for (const r of [3, 5, 7]) if (G.round === r) { const top = P.slice().sort((a, b) => b.fans - a.fans || b.coins - a.coins); L.leaderAfter[r] = { seat: top[0].seat, margin: top[0].fans - top[1].fans }; }
    if (G.round >= 60) { G.winner = P.slice().sort((a, b) => b.fans - a.fans || b.coins - a.coins)[0]; L.safety = true; break; }
    G.round++;
  }
  return { G, P, L, goal: baseGoal(), winner: G.winner, rounds: G.round };
}

// ---------- batch & stats ----------
function q(arr, p) { const a = arr.slice().sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(p * a.length))]; }
const mean = a => a.reduce((s, x) => s + x, 0) / Math.max(1, a.length);
const pct = x => (100 * x).toFixed(0) + '%';

function runBatch(C, turns, games) {
  const R = { rounds: [], overtime: 0, safety: 0, wFans: [], wCoins: [], wMargin: [], lead3: 0, lead5: 0, lead7: 0, lead3n: 0, lead5n: 0, lead7n: 0,
    perkWin: {}, perkGames: {}, inc: {}, fanInc: {}, shortcutsTaken: [], shortcutOffers: [], hazard: { book: 0, can: 0, ash: 0 }, ashFan: 0,
    firstEligWins: 0, firstEligN: 0, waitRounds: [], eligibleNotWinner: [], maxFansLoser: [], richestLoserFans: [],
    dragOnRunner: 0, heists: 0, heistFans: 0, paydaysPerPlayer: [], laps: [], secs: [], idlePerRound: [], cardsMeaningful: 0, cards: 0,
    events: { hand: 0, slam: 0, junk: 0 }, slamKnock: 0, blocked: 0, overFansAtEnd: [], hangOwned: [], hangDuels: 0, duelSpaces: 0, showdowns: 0,
    mostFansWins: 0, gateStartMissed: 0, taxis: 0, perkCoinsByChar: {}, seedFans: 0, eligDist: [], endCoins: [], endFansAll: [], elig2plus: 0, winnerWasLeaderWhenEligible: 0, lapsAtWin: [], waitStuck: 0 };
  for (const c of CAST) { R.perkWin[c] = 0; R.perkGames[c] = 0; }
  for (let g = 0; g < games; g++) {
    const chars = shuffle(CAST.slice()).slice(0, 4);
    const { P, L, winner, rounds, G } = playGame(C, turns, chars);
    R.rounds.push(rounds); if (rounds > turns) R.overtime++; if (L.safety) R.safety++;
    R.wFans.push(winner.fans); R.wCoins.push(winner.coins);
    const others = P.filter(p => p !== winner);
    R.wMargin.push(winner.fans - Math.max(...others.map(p => p.fans)));
    if (Math.max(...P.map(p => p.fans)) === winner.fans) R.mostFansWins++;
    R.maxFansLoser.push(Math.max(...others.map(p => p.fans)));
    for (const r of [3, 5, 7]) if (L.leaderAfter[r]) { R['lead' + r + 'n']++; if (L.leaderAfter[r].seat === winner.seat) R['lead' + r]++; }
    for (const p of P) { R.perkGames[p.char]++; if (p === winner) R.perkWin[p.char]++; }
    for (const p of P) { for (const k in p.inc) R.inc[k] = (R.inc[k] || 0) + p.inc[k]; for (const k in p.fanInc) R.fanInc[k] = (R.fanInc[k] || 0) + p.fanInc[k]; }
    R.shortcutsTaken.push(L.shortcutsTaken); R.shortcutOffers.push(L.shortcutOffers);
    for (const k in L.hazardHits) R.hazard[k] += L.hazardHits[k]; R.ashFan += L.ashFanLoss;
    if (L.firstEligible != null) { R.firstEligN++; if (L.firstEligible === winner.seat) R.firstEligWins++; }
    if (L.eligibleRound[winner.seat] != null) R.waitRounds.push(rounds - L.eligibleRound[winner.seat]);
    // players who were eligible for 3+ rounds and did not win
    for (const p of P) if (p !== winner && L.eligibleRound[p.seat] != null) { R.eligibleNotWinner.push(rounds - L.eligibleRound[p.seat]); if (rounds - L.eligibleRound[p.seat] >= 3) R.waitStuck++; }
    if (P.filter(p => L.eligibleRound[p.seat] != null).length >= 2) R.elig2plus++;
    R.dragOnRunner += L.dragOnRunner; R.heists += L.heists; R.heistFans += L.heistFans;
    R.paydaysPerPlayer.push(L.paydays / 4); R.laps.push(mean(P.map(p => p.laps)));
    R.secs.push(G.secs); R.idlePerRound.push(mean(L.idle) / rounds);
    R.cards += L.decisions.cards; R.cardsMeaningful += L.decisions.cardsMeaningful;
    for (const k in L.events) R.events[k] += L.events[k]; R.slamKnock += L.runnerKnockedOff; R.blocked += L.blockedOnExit;
    R.hangDuels += L.hangDuels; R.duelSpaces += L.duelSpaces; R.showdowns += L.showdowns;
    R.eligDist.push(...L.eligDist); R.gateStartMissed += L.gateStartMissed; R.taxis += L.taxis; for (const p of P) R.perkCoinsByChar[p.char] = (R.perkCoinsByChar[p.char] || 0) + p.inc.perkCoins; for (const p of P) R.endCoins.push(p.coins);
  }
  R.games = games; R.turns = turns;
  return R;
}

function summarize(C, R) {
  const n = R.games, pp = n * 4;
  const coinSources = ['payday', 'rent', 'tips', 'plus', 'minus', 'miniCoins', 'duelNet', 'showCoins', 'junkCoins', 'pile', 'perkCoins'];
  const spend = ['hangPayday', 'crewPayday', 'spentTaxi', 'spentHang', 'spentBooth', 'spentTricks', 'spentCrew', 'spentShort', 'rentPaid', 'hazardLoss', 'slamLoss'];
  const S = {
    variant: C.name, label: C.label, turns: R.turns, games: n, goal: Math.max(8, Math.round(R.turns * C.goalPerTurn)),
    rounds: { mean: +mean(R.rounds).toFixed(1), p10: q(R.rounds, 0.1), p50: q(R.rounds, 0.5), p90: q(R.rounds, 0.9), max: Math.max(...R.rounds) },
    overtimeRate: R.overtime / n, safetyStopRate: R.safety / n,
    winnerFans: { mean: +mean(R.wFans).toFixed(1), p10: q(R.wFans, 0.1), p90: q(R.wFans, 0.9) },
    winnerCoins: { mean: +mean(R.wCoins).toFixed(1), p10: q(R.wCoins, 0.1), p90: q(R.wCoins, 0.9) },
    winnerHadMostFans: R.mostFansWins / n,
    bestLoserFans: +mean(R.maxFansLoser).toFixed(1),
    leaderAfterR3Wins: R.lead3 / Math.max(1, R.lead3n), leaderAfterR5Wins: R.lead5 / Math.max(1, R.lead5n), leaderAfterR7Wins: R.lead7 / Math.max(1, R.lead7n),
    firstToGoalWins: R.firstEligWins / Math.max(1, R.firstEligN),
    winnerRoundsFromGoalToEscape: { mean: +mean(R.waitRounds).toFixed(1), p50: q(R.waitRounds, 0.5), p90: q(R.waitRounds, 0.9) },
    gamesWith2PlusEligible: R.elig2plus / n,
    eligibleLoserStuck3PlusRounds: R.waitStuck / n,
    coinIncomePerPlayerGame: Object.fromEntries(coinSources.map(k => [k, +(R.inc[k] / pp).toFixed(1)])),
    coinSpendPerPlayerGame: Object.fromEntries(spend.map(k => [k, +(R.inc[k] / pp).toFixed(1)])),
    fanIncomePerPlayerGame: Object.fromEntries(Object.keys(R.fanInc).map(k => [k, +(R.fanInc[k] / pp).toFixed(2)])),
    shortcutsTakenPerGame: +mean(R.shortcutsTaken).toFixed(2), shortcutOffersPerGame: +mean(R.shortcutOffers).toFixed(2),
    hazardHitsPerGame: Object.fromEntries(Object.entries(R.hazard).map(([k, v]) => [k, +(v / n).toFixed(2)])), ashFanLossPerGame: +(R.ashFan / n).toFixed(2),
    dragOnRunnerPerGame: +(R.dragOnRunner / n).toFixed(2), heistsPerGame: +(R.heists / n).toFixed(2), heistFansPerGame: +(R.heistFans / n).toFixed(2),
    paydaysPerPlayer: +mean(R.paydaysPerPlayer).toFixed(2), lapsPerPlayer: +mean(R.laps).toFixed(2),
    minutesPerGame: +(mean(R.secs) / 60).toFixed(1), idleSecondsPerRound: +mean(R.idlePerRound).toFixed(0),
    cardChoiceMeaningful: R.cardsMeaningful / Math.max(1, R.cards),
    eventsPerGame: Object.fromEntries(Object.entries(R.events).map(([k, v]) => [k, +(v / n).toFixed(2)])),
    runnerKnockedOffBySlamPerGame: +(R.slamKnock / n).toFixed(3),
    duelsPerGame: { hangout: +(R.hangDuels / n).toFixed(2), space: +(R.duelSpaces / n).toFixed(2), showdown: +(R.showdowns / n).toFixed(2) },
    roundsHistogram: (() => { const h = {}; for (const r of R.rounds) h[r] = (h[r] || 0) + 1; for (const k in h) h[k] = +(h[k] / n).toFixed(3); return h; })(),
    spacesToNextGateWhenGoalReached: { mean: +mean(R.eligDist).toFixed(1), p50: q(R.eligDist, 0.5), p90: q(R.eligDist, 0.9), over12: +(R.eligDist.filter(x => x > 12).length / Math.max(1, R.eligDist.length)).toFixed(2) },
    standingOnGateWithFansButWalkedPastPerGame: +(R.gateStartMissed / n).toFixed(3),
    avgEndCoinsAllPlayers: +mean(R.endCoins).toFixed(1),
    hangoutReturnPerCoinSpent: +((R.inc.rent + R.inc.tips + R.inc.hangPayday) / Math.max(1, R.inc.spentHang)).toFixed(2),
    crewReturnPerCoinSpent: +(R.inc.crewPayday / Math.max(1, R.inc.spentCrew)).toFixed(2),
    taxisPerGame: +(R.taxis / n).toFixed(2),
    perkCoinsPerGameByChar: Object.fromEntries(CAST.map(c => [c, +(R.perkCoinsByChar[c] / Math.max(1, R.perkGames[c])).toFixed(1)])),
    perkWinRate: Object.fromEntries(CAST.map(c => [c, +(R.perkWin[c] / Math.max(1, R.perkGames[c])).toFixed(3)])),
  };
  return S;
}

// ---------- variants (proposed fixes) ----------
const VARIANTS = [
  BASE,
  { ...BASE, name: 'gate3', label: 'Third gate at space 40', gates: [4, 25, 40] },
  { ...BASE, name: 'payday2', label: 'Second payday at the Gate (space 25)', paydaySpaces: [0, 25] },
  { ...BASE, name: 'otcarry', label: 'Overtime: anyone with the fans is carried to the exit path', overtimeCarry: true },
  { ...BASE, name: 'heist2', label: 'Fan Heist steals 2, costs 8', heistFans: 2, heistPrice: 8 },
  { ...BASE, name: 'aifix', label: 'AI + gate fix (offer exit at turn start on a gate; CPU heads for gates when near the goal)', cpuPlanGate: true, gateOfferAtTurnStart: true },
  { ...BASE, name: 'taxi', label: 'Call the Hand: with the fans, pay 15 coins at turn start to be carried onto the exit path', taxiCost: 15 },
  { ...BASE, name: 'noshort', label: 'No shortcuts (to measure what they do)', shortcuts: false },
  { ...BASE, name: 'booth3', label: 'Fan Booth 3 coins per fan, up to 4', boothPrice: 3, boothMax: 4 },
  { ...BASE, name: 'toll', label: 'Hangout toll: passing costs 1 coin per level', toll: true },
  { ...BASE, name: 'crewround', label: 'Crew pays 2 coins every round', crewEveryRound: true },
  { ...BASE, name: 'luck', label: 'No crowd boost (pure-luck minigames)', crowdK: 0 },
  { ...BASE, name: 'skill', label: 'Strong crowd boost (0.8 sd)', crowdK: 0.8 },
  { ...BASE, name: 'goal15', label: 'Goal 1.5 fans per turn', goalPerTurn: 1.5 },
  { ...BASE, name: 'taxi20', label: 'Call the Hand for 20 coins', taxiCost: 20 },
  { ...BASE, name: 'packageLite', label: 'Light package (3 gates, 2 paydays, heist 2/8, overtime carry, moth -1, AI + gate fix)', cpuPlanGate: true, gateOfferAtTurnStart: true, gates: [4, 25, 40], paydaySpaces: [0, 25], heistFans: 2, heistPrice: 8, overtimeCarry: true, mothDiscount: 1 },
  { ...BASE, name: 'package', label: 'Recommended package (light package + Call the Hand for 20 coins)', taxiCost: 20, cpuPlanGate: true, gateOfferAtTurnStart: true, gates: [4, 25, 40], paydaySpaces: [0, 25], heistFans: 2, heistPrice: 8, overtimeCarry: true, mothDiscount: 1 },
];

// ---------- main ----------
if (require.main === module) {
  const args = process.argv.slice(2);
  const arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
  const games = +arg('--games', 10000), only = arg('--only', null), jsonOut = arg('--json', null);
  const out = [];
  for (const C of VARIANTS) {
    if (only && C.name !== only) continue;
    for (const turns of [10, 15]) {
      SEED = 1000 + turns;
      const S = summarize(C, runBatch(C, turns, games));
      out.push(S);
      console.log(`\n=== ${C.label} | ${turns} turns | ${games} games ===`);
      console.log(JSON.stringify(S, null, 1).replace(/\n\s+/g, ' ').replace(/ ("[a-zA-Z0-9]+": [\{])/g, '\n $1'));
    }
  }
  if (jsonOut) require('fs').writeFileSync(jsonOut, JSON.stringify(out, null, 2));
}
module.exports = { playGame, runBatch, summarize, BASE, VARIANTS };
