// ---- player accounts: four couch profiles that keep progress and detailed records (saved in this browser) ----
// After joining, each player picks account 1-4 (and can rename it on screen). Everything they do is recorded:
// games, wins, placements, history, minigames, how they fight, how they bet and play the board.
// At the end of a game, leftover coins go into the account's bank (spent in the toy shop, shop.js)
// and leftover fans become fame, which levels the account up.
const PROF_KEY = 'drawerbound.profiles.v1';
const RECALL = Q.has('recall');          // tests only: CPU seats get accounts too, so recording can be checked
function blankProfile(i) {
  return { name: 'PLAYER ' + (i + 1), created: Date.now(), bank: 0, fame: 0, games: 0, wins: 0, places: [0, 0, 0, 0], streak: 0, bestStreak: 0,
    history: [], chars: {}, minis: {}, owned: [],
    fight: { hits: 0, haymakers: 0, grabs: 0, throws: 0, knockoffs: 0, falls: 0, kos: 0, kod: 0, pickups: 0, climbs: 0, ankles: 0 },
    board: { bought: 0, rentPaid: 0, rentEarned: 0, duelsWon: 0, duelsLost: 0, bets: 0, betsWon: 0, betsLost: 0, betNet: 0, callHand: 0, gates: 0, coinsEarned: 0, fansEarned: 0 } };
}
let PROFILES = null;
function profLoad() {
  if (PROFILES) return PROFILES;
  let p = null; try { p = JSON.parse(localStorage.getItem(PROF_KEY) || 'null'); } catch (e) { }
  PROFILES = [0, 1, 2, 3].map(i => Object.assign(blankProfile(i), p && p[i] || {}));
  PROFILES.forEach((q, i) => { const b = blankProfile(i); q.fight = Object.assign(b.fight, q.fight); q.board = Object.assign(b.board, q.board); });
  return PROFILES;
}
function profSave() { if (TEST) return; try { localStorage.setItem(PROF_KEY, JSON.stringify(PROFILES)); } catch (e) { } }
function profLevel(q) { return 1 + Math.floor(Math.sqrt(q.fame / 12)); }
function profNext(q) { const l = profLevel(q); return 12 * l * l; }               // fame needed for the next level
// record something for whoever sits in a seat (only people with an account)
function rec(seat, group, key, n = 1) {
  if (typeof gameTally === 'function') gameTally(seat, key, n);
  if (typeof fightTally === 'function') fightTally(seat, key, n);       // this minigame's fight stats (combat.js)          // this game's awards (finale.js), CPUs too
  const s = SEATS[seat]; if (!s || (s.cpu && !RECALL) || s.prof == null) return;
  const q = profLoad()[s.prof]; if (group) q[group][key] = (q[group][key] || 0) + n; else q[key] = (q[key] || 0) + n;
}
function recU(u, key, n = 1) { if (u && u.seat != null) rec(u.seat, 'fight', key, n); }
// a minigame's results (from the board)
function profMini(id, ranks) {
  for (const seat in ranks) {
    const s = SEATS[seat]; if (!s || (s.cpu && !RECALL) || s.prof == null) continue;
    const m = profLoad()[s.prof].minis; const r = m[id] || (m[id] = { played: 0, wins: 0, places: 0 });
    r.played++; if (ranks[seat] === 0) r.wins++; r.places += ranks[seat] + 1;
  }
  profSave();
}
// the end of a game: placement, history, and the leftovers go into the bank and fame
function profGameEnd(standings, turns) {
  const out = [];
  standings.forEach((p, place) => {
    const s = SEATS[p.seat]; if (!s || (s.cpu && !RECALL) || s.prof == null) return;
    const q = profLoad()[s.prof], lv0 = profLevel(q);
    const fame = p.fans + (place === 0 ? 10 : 0);
    q.games++; q.places[place]++; if (place === 0) { q.wins++; q.streak++; q.bestStreak = Math.max(q.bestStreak, q.streak); } else q.streak = 0;
    q.bank += p.coins; q.fame += fame;
    const c = q.chars[p.char] || (q.chars[p.char] = { games: 0, wins: 0 }); c.games++; if (place === 0) c.wins++;
    q.history.unshift({ d: Date.now(), char: p.char, place: place + 1, fans: p.fans, coins: p.coins, turns, n: standings.length });
    q.history = q.history.slice(0, 40);
    out.push({ seat: p.seat, prof: s.prof, banked: p.coins, fame, levelUp: profLevel(q) > lv0, level: profLevel(q) });
  });
  profSave();
  return out;
}
// what kind of player is this, from how they play
function profStyle(q) {
  const f = q.fight, g = Math.max(1, q.games), B = q.board;
  const opts = [
    ['THE BRAWLER', 'Hits first, hits often.', f.hits / g],
    ['THE HEAVY HITTER', 'Lives for the haymaker.', f.haymakers * 4 / g],
    ['THE THROWER', 'Grab, carry, toss.', (f.throws + f.grabs * 0.5) * 2 / g],
    ['THE BOUNCER', 'Sends people over the edge.', f.knockoffs * 3 / g],
    ['THE SURVIVOR', 'Hangs on, climbs back, never quits.', f.climbs * 3 / g + Math.max(0, 2 - f.falls / g) * 2],
    ['THE GAMBLER', 'Always has a side bet going.', B.bets * 3 / g],
    ['THE LANDLORD', 'Owns the drawer, collects the rent.', (B.bought * 3 + B.rentEarned / 4) / g],
  ];
  return q.games ? opts.sort((a, b) => b[2] - a[2])[0] : ['NEW IN THE DRAWER', 'Play a game to find out.', 0];
}
const ORD = ['1st', '2nd', '3rd', '4th'];
function favOf(obj, key = 'games') { let best = null, bv = 0; for (const k in obj) if (obj[k][key] > bv) { bv = obj[k][key]; best = k; } return best; }

// ---- an on-screen keyboard for renaming an account (stick to move, A types, B deletes, START or OK to finish) ----
const KEYS = ['ABCDEF', 'GHIJKL', 'MNOPQR', 'STUVWX', 'YZ0123', '456789', ['SPACE', 'DEL', 'OK']];
function kbInput(st, i) {
  const rows = KEYS.length; st.r = st.r || 0; st.c = st.c || 0;
  const rowLen = r => KEYS[r].length;
  if (i.u) st.r = (st.r + rows - 1) % rows; if (i.dn) st.r = (st.r + 1) % rows;
  st.c = Math.min(st.c, rowLen(st.r) - 1);
  if (i.l) st.c = (st.c + rowLen(st.r) - 1) % rowLen(st.r); if (i.r) st.c = (st.c + 1) % rowLen(st.r);
  if (i.u || i.dn || i.l || i.r) sfx('sel');
  if (i.bp) { st.text = st.text.slice(0, -1); sfx('no'); }
  if (i.sp) return 'done';
  if (i.ap) {
    const k = KEYS[st.r][st.c];
    if (k === 'OK') return 'done';
    if (k === 'DEL') st.text = st.text.slice(0, -1);
    else if (st.text.length < 12) st.text += k === 'SPACE' ? ' ' : k;
    sfx('ok');
  }
  return null;
}
function kbDraw(st, x, y) {
  txt(st.text + ((T * 2) % 2 < 1 ? '_' : ' '), x, y, 20, '#fff', 'center', 4);
  KEYS.forEach((row, r) => {
    const n = row.length, w = n === 3 ? 72 : 36;
    for (let c = 0; c < n; c++) {
      const kx = x - (n * w) / 2 + c * w + w / 2, ky = y + 30 + r * 30, sel = st.r === r && st.c === c, k = row[c];
      rr(kx - w / 2 + 2, ky - 13, w - 4, 26, 6); ctx.fillStyle = sel ? '#ffe680' : 'rgba(255,244,224,0.85)'; ctx.fill();
      txt(k, kx, ky, k.length > 1 ? 12 : 15, INK);
    }
  });
  txt('A type · B delete · START done', x, y + 30 + KEYS.length * 30, 11, '#e9dcc2', 'center', 3);
}

// ---- the records suite: every account's numbers, page by page ----
const SUITE_PAGES = ['OVERVIEW', 'HISTORY', 'MINIGAMES', 'PLAYSTYLE', 'BOARD & BETS'];
function recordsScreen() {
  profLoad();
  return new Promise(res => {
    let who = 0, page = 0, t = 0, kb = null;
    scene = {
      update(dt) {
        t += dt; if (t < 0.3) return;
        for (const d of DEVICES) {
          const i = IN[d];
          if (kb) { if (kb.dev !== d) continue; const r = kbInput(kb, i); if (r === 'done') { PROFILES[who].name = kb.text.trim() || PROFILES[who].name; profSave(); kb = null; } continue; }
          if (i.l) { page = (page + SUITE_PAGES.length - 1) % SUITE_PAGES.length; sfx('sel'); }
          if (i.r) { page = (page + 1) % SUITE_PAGES.length; sfx('sel'); }
          if (i.u) { who = (who + 3) % 4; sfx('sel'); }
          if (i.dn) { who = (who + 1) % 4; sfx('sel'); }
          if (i.yp) { kb = { dev: d, text: PROFILES[who].name, r: 0, c: 0 }; sfx('ok'); }
          if (i.bp || i.sp) { sfx('no'); res(); return; }
        }
        const fav = favOf(PROFILES[who].chars);
        useStage(fav ? [{ id: fav, sx: 1140, sy: 690, scale: 1.0, mood: 'big', yaw: 0.3 }] : [], { bg: '#1e130b' });
      },
      draw() {
        const q = PROFILES[who];
        ctx.fillStyle = 'rgba(20,12,6,0.7)'; ctx.fillRect(VX0, VY0, VW, VH);
        txt('THE TOY BOX', W / 2, 44, 40, '#ffd24a', 'center', 8); txt('records for every player · stick ◀ ▶ pages · ▲ ▼ player · Y rename · B back', W / 2, 78, 14, '#e9dcc2', 'center', 3);
        // the four accounts down the left
        PROFILES.forEach((p, k) => {
          const y = 110 + k * 92, sel = k === who;
          panel(20, y, 250, 80, sel ? '#fff4e0' : 'rgba(255,244,224,0.55)', sel ? COLORS[k] : INK, 12, sel ? 5 : 2);
          txtFit(p.name, 145, y + 22, 20, INK, 220); txt(`Level ${profLevel(p)} · ${p.games} games · ${p.wins} wins`, 145, y + 48, 13, '#5a4636');
          const k2 = (p.fame - 12 * (profLevel(p) - 1) ** 2) / Math.max(1, profNext(p) - 12 * (profLevel(p) - 1) ** 2);
          rr(40, y + 62, 210, 8, 4); ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fill(); rr(40, y + 62, 210 * clamp(k2, 0, 1), 8, 4); ctx.fillStyle = COLORS[k]; ctx.fill();
        });
        // tabs
        SUITE_PAGES.forEach((n, k) => { const x = 300 + k * 190, sel = k === page; panel(x, 104, 180, 36, sel ? '#ffe680' : 'rgba(255,244,224,0.7)', INK, 10, sel ? 4 : 2); txt(n, x + 90, 122, 15, INK); });
        panel(300, 150, 940, 520, '#fff4e0', COLORS[who], 16, 4);
        const L = (a, b, x, y, col = INK) => { txt(a, x, y, 16, '#8a6a4a', 'left'); txt(String(b), x + 250, y, 18, col, 'left'); };
        const X = 330, Y = 190;
        if (page === 0) {
          const st = profStyle(q), fav = favOf(q.chars), favMini = favOf(q.minis, 'played'), bestMini = favOf(q.minis, 'wins');
          const avg = q.games ? (q.places.reduce((s, n, k) => s + n * (k + 1), 0) / q.games).toFixed(2) : '-';
          txt(q.name, X, Y, 34, COLORS[who], 'left', 0); txt(`LEVEL ${profLevel(q)}  ·  ${q.fame} fame (next level at ${profNext(q)})`, X, Y + 34, 16, '#5a4636', 'left');
          L('Games played', q.games, X, Y + 80); L('Wins', `${q.wins}  (${q.games ? Math.round(100 * q.wins / q.games) : 0}%)`, X, Y + 108); L('Average place', avg, X, Y + 136);
          L('Placements', q.places.map((n, k) => `${ORD[k]} ×${n}`).join('   '), X, Y + 164); L('Win streak', `${q.streak} now · best ${q.bestStreak}`, X, Y + 192);
          L('Coins in the bank', q.bank + '  (spend it in the Toy Shop)', X, Y + 236, '#b07a00'); L('Favourite toy', fav ? CASTI[fav].name + ` (${q.chars[fav].games} games, ${q.chars[fav].wins} wins)` : '-', X, Y + 264);
          L('Most played minigame', favMini ? MINIS[favMini].name : '-', X, Y + 292); L('Best minigame', bestMini ? `${MINIS[bestMini].name} (${q.minis[bestMini].wins} wins)` : '-', X, Y + 320);
          panel(X - 10, Y + 352, 600, 64, '#ffe9b8', INK, 12, 2); txt('PLAYS LIKE: ' + st[0], X + 4, Y + 372, 20, '#b03a5b', 'left'); txt(st[1], X + 4, Y + 398, 15, INK, 'left');
        } else if (page === 1) {
          if (!q.history.length) txt('No games yet.', 770, 400, 22, '#8a6a4a');
          txt('DATE', X, Y, 14, '#8a6a4a', 'left'); txt('TOY', X + 150, Y, 14, '#8a6a4a', 'left'); txt('PLACE', X + 420, Y, 14, '#8a6a4a', 'left'); txt('FANS', X + 540, Y, 14, '#8a6a4a', 'left'); txt('COINS', X + 640, Y, 14, '#8a6a4a', 'left'); txt('TURNS', X + 760, Y, 14, '#8a6a4a', 'left');
          q.history.slice(0, 15).forEach((h, k) => { const y = Y + 30 + k * 30, d = new Date(h.d);
            txt(`${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`, X, y, 15, INK, 'left');
            txt(CASTI[h.char] ? CASTI[h.char].name : h.char, X + 150, y, 15, INK, 'left'); txt(ORD[h.place - 1] || h.place, X + 420, y, 16, h.place === 1 ? '#1f8a3a' : INK, 'left');
            txt(h.fans, X + 540, y, 15, INK, 'left'); txt(h.coins, X + 640, y, 15, INK, 'left'); txt(h.turns, X + 760, y, 15, INK, 'left'); });
        } else if (page === 2) {
          const ids = Object.keys(MINIS);
          ids.forEach((id, k) => { const c = k < 11 ? 0 : 1, r = k % 11, x = X + c * 460, y = Y + r * 40, m = q.minis[id] || { played: 0, wins: 0, places: 0 };
            txtFit(MINIS[id].name, x, y, 15, INK, 210, 'left'); txt(`${m.played} played · ${m.wins} won` + (m.played ? ` · avg ${(m.places / m.played).toFixed(1)}` : ''), x + 220, y, 13, m.wins ? '#1f8a3a' : '#8a6a4a', 'left'); });
        } else if (page === 3) {
          const f = q.fight, g = Math.max(1, q.games), st = profStyle(q);
          txt('PLAYS LIKE: ' + st[0], X, Y, 26, '#b03a5b', 'left', 0); txt(st[1], X, Y + 30, 16, INK, 'left');
          [['Hits landed', f.hits], ['Haymakers landed', f.haymakers], ['Grabs', f.grabs], ['Throws', f.throws], ['Knocked others off', f.knockoffs], ['Fell off', f.falls], ['Knocked others out cold', f.kos], ['Got knocked out cold', f.kod], ['Climbed back from a ledge', f.climbs], ['Ankle pulls', f.ankles], ['Pickups grabbed', f.pickups]]
            .forEach(([a, b], k) => L(a, `${b}   (${(b / g).toFixed(1)} a game)`, X + (k > 5 ? 460 : 0), Y + 80 + (k % 6) * 34));
        } else {
          const B = q.board;
          [['Side bets placed', B.bets], ['Side bets won', B.betsWon], ['Side bets lost', B.betsLost], ['Coins won/lost betting', (B.betNet >= 0 ? '+' : '') + B.betNet], ['Duels won', B.duelsWon], ['Duels lost', B.duelsLost],
           ['Hangouts bought', B.bought], ['Rent earned', B.rentEarned], ['Rent paid', B.rentPaid], ['Called the Hand', B.callHand], ['Got out through a gate', B.gates], ['Coins earned (all games)', B.coinsEarned], ['Fans earned (all games)', B.fansEarned]]
            .forEach(([a, b], k) => L(a, b, X + (k > 6 ? 460 : 0), Y + 10 + (k % 7) * 40));
        }
        if (kb) { panel(W / 2 - 170, 200, 340, 330, '#2a1d14', COLORS[who], 16, 4); txt('RENAME', W / 2, 228, 18, '#ffe680'); kbDraw(kb, W / 2, 262); }
      },
    };
  });
}
