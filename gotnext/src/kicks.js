// GOT NEXT — 0.56: sneaker collecting. THE PLUG runs the Block's sneaker game, all in the phone (KICKS):
//   THE DROP     one release a day (the same for everyone). Pay the entry and you're in the raffle. The result comes by text after
//                your next game (or tomorrow). Win and you get to buy them at retail.
//   RESALE       three pairs listed a day at resale prices (drops go for 1.6-2.8x). Sell your own pairs back: deadstock (never
//                worn) gets a premium, beat-up pairs get less.
//   CONDITION    every game in a pair wears it down. Under 35 they're BEAT UP and the boost is cut in half. Clean them (not new
//                again, but close).
//   COLLECTION   own more pairs: milestones pay HC and Respect.
'use strict';
PHONE_WHO['THE PLUG'] = { c: '#ff8a3c', i: '👟' };
const KICK_DROPS = [
  ['k_d_aurora', 'Aurora Ones', 'high', '#7df9ff', '#ff7de9', 2, 3200, { vert: 2, accel: 2 }],
  ['k_d_concrete', 'Concrete Kings', 'low', '#8a8a8a', '#ffc531', 2, 2800, { speed: 2, str: 2 }],
  ['k_d_bodega', 'Bodega Cats', 'low', '#1b1b1b', '#ff8a3c', 2, 3000, { accel: 2, speed: 2 }],
  ['k_d_gold', 'Gold Rush 9s', 'high', '#f2c14e', '#2a1b05', 3, 6000, { vert: 3, dunk: 3 }],
  ['k_d_ghost', 'Ghost Pepper Lows', 'low', '#f3f3f3', '#e0261b', 3, 5600, { speed: 3, accel: 3 }],
  ['k_d_halo', 'Halo Lab 1 of 1', 'high', '#ffffff', '#a78bff', 4, 12000, { speed: 3, vert: 3, accel: 3 }],
];
for (const [id, n, kind, c, c2, r, cost, buff] of KICK_DROPS) { drip('shoes', id, n, kind, c, c2, r, cost, 0, buff, 'drop'); DRIPS[id] = DRIP[DRIP.length - 1]; }
const KK_ODDS = [0, 0, 0.35, 0.2, 0.08];      /* raffle odds by rarity */
const KK_ENTRY = 40, KK_BEAT = 35, KK_WEAR = 3;
const KK_MILES = [5, 10, 15, 20, 30];
let kkLuck = null;      /* tests: force the raffle (0 wins, 1 loses) */
function kicks() { const K = S.kicks || (S.kicks = { cond: {}, used: {}, raffle: null, wins: [], ms: 0, sold: 0 }); K.cond = K.cond || {}; K.used = K.used || {}; K.wins = K.wins || []; return K; }
function kkIsShoe(id) { const d = DRIPS[id]; return !!(d && d.slot === 'shoes'); }
function kkCond(id) { const c = kicks().cond[id]; return c === undefined ? 100 : c; }
function kkDead(id) { return !kicks().used[id]; }      /* deadstock: never played in */
// the boost a pair gives: beat-up pairs give half (only your own)
function kkWearMul(id) { return kkIsShoe(id) && DRIPS[id].src !== 'start' && kkCond(id) < KK_BEAT ? 0.5 : 1; }
// ---------- the drop ----------
function kkDrop(k) { const d = KICK_DROPS[dayHash(k || dayKey(), 71) % KICK_DROPS.length]; return DRIPS[d[0]]; }
function kkOdds(d) { return Math.min(0.6, KK_ODDS[d.r] + Math.min(0.1, (typeof phoneRel === 'function' ? phoneRel('THE PLUG') : 0) * 0.01)); }
function kkEnter() {
  const K = kicks(), d = kkDrop(), k = dayKey(); if (K.raffle && K.raffle.day === k) return 'Already in.'; if (S.owned.includes(d.id)) return 'You have those.'; if (S.vc < KK_ENTRY) return 'Not enough HC.';
  S.vc -= KK_ENTRY; K.raffle = { day: k, id: d.id, res: null }; save(); uiHud(); return '';
}
// the result: after your next game, or the next time the phone checks on a later day
function kkResolve() {
  const K = kicks(), R = K.raffle; if (!R || R.res) return null;
  const d = DRIPS[R.id], roll = kkLuck !== null ? kkLuck : Math.random(); R.res = roll < kkOdds(d) ? 'W' : 'L';
  if (R.res === 'W') { K.wins.push(R.id); phoneText('THE PLUG', `You hit on the ${d.n}. 🎟️ They're held for you at retail (${d.cost} HC). Grab them in KICKS before somebody talks me out of it.`, [['LET\'S GO', 'LET\'S GOOO', 2], ['🙏', '🙏', 1]]); }
  else phoneText('THE PLUG', pick([`Took an L on the ${d.n}. Resale's always open though.`, `Not this time on the ${d.n}. Tomorrow's another drop.`, `Bricked the raffle on the ${d.n}. Happens to everybody.`]), [['Next one', 'Next one is mine.', 1], ['💀', '💀', 0]]);
  save(); return R.res;
}
function kkBuyWin(id) { const K = kicks(), d = DRIPS[id]; if (!K.wins.includes(id) || S.owned.includes(id) || S.vc < d.cost) return false; S.vc -= d.cost; K.wins = K.wins.filter(x => x !== id); kkGot(id); return true; }
// ---------- resale ----------
function kkMkt(id, k) { const d = DRIPS[id]; if (!d) return 0; const h = dayHash((k || dayKey()) + id, 73) % 1000 / 1000; return d.src === 'drop' ? 1.6 + h * 1.2 : 1.1 + h * 0.4; }
function kkBuyPrice(id) { return Math.round(DRIPS[id].cost * kkMkt(id)); }
function kkListings() {
  const pool = DRIP.filter(d => d.slot === 'shoes' && (d.src === 'drop' || (d.src === 'shop' && d.r >= 2))).map(d => d.id), h = dayHash(dayKey(), 79), out = [];
  for (let i = 0; i < 3 && pool.length; i++) out.push(pool.splice((h >> (i * 5)) % pool.length, 1)[0]);
  return out;
}
function kkBuyResale(id) { if (!kkListings().includes(id) || S.owned.includes(id)) return false; const p = kkBuyPrice(id); if (S.vc < p) return false; S.vc -= p; kkGot(id); return true; }
function kkSellPrice(id) {
  const d = DRIPS[id]; if (!d || d.src === 'start') return 0; const base = d.src === 'drop' ? d.cost * kkMkt(id) * 0.8 : d.cost * 0.45;
  return Math.round(base * (0.4 + 0.6 * kkCond(id) / 100) * (kkDead(id) ? 1.25 : 1));
}
function kkSell(id) {
  const d = DRIPS[id]; if (!kkIsShoe(id) || !S.owned.includes(id) || d.src === 'start' || S.worn.shoes === id) return false;
  const p = kkSellPrice(id); S.vc += p; S.owned = S.owned.filter(x => x !== id); const K = kicks(); delete K.cond[id]; delete K.used[id]; K.sold++; save(); uiHud(); return p;
}
function kkCleanCost(id) { return 30 + DRIPS[id].r * 20; }
function kkClean(id) { const c = kkCond(id), cost = kkCleanCost(id); if (c >= 85 || S.vc < cost) return false; S.vc -= cost; kicks().cond[id] = 85; save(); uiHud(); return true; }
// ---------- collection ----------
function kkCount() { return S.owned.filter(id => kkIsShoe(id) && DRIPS[id].src !== 'start').length; }
function kkGot(id) {
  S.owned.push(id); sfx('buy'); const d = DRIPS[id]; toast('NEW KICKS: ' + d.n, RAR[d.r][0] + ' · deadstock');
  const K = kicks(), n = kkCount();
  while (K.ms < KK_MILES.length && n >= KK_MILES[K.ms]) { K.ms++; const vc = 150 * K.ms, rep = 40 * K.ms; S.vc += vc; gainRep(rep); setTimeout(() => toast(`${KK_MILES[K.ms - 1]} PAIRS`, `The collection's real. +${vc} HC +${rep} Respect.`, 'rank'), 1400); }
  save(); uiHud(); if (typeof checkAch === 'function') checkAch();
}
// ---------- after a real game ----------
function kkGame(res) {
  if (!S || !res || res.quit || res.practice || res.drill) return null; const K = kicks(), id = S.worn && S.worn.shoes, notes = [];
  if (id && kkIsShoe(id) && DRIPS[id].src !== 'start') {
    const was = kkCond(id); K.used[id] = true; K.cond[id] = Math.max(0, was - KK_WEAR);
    if (was >= KK_BEAT && K.cond[id] < KK_BEAT) notes.push(`YOUR ${DRIPS[id].n.toUpperCase()} ARE BEAT UP: half the boost. Clean them in KICKS.`);
  }
  if (K.raffle && !K.raffle.res) setTimeout(() => kkResolve(), 5200);
  save(); return notes.length ? { notes } : null;
}
// a raffle left over from another day settles when the phone wakes up
function kkDaily() { const K = kicks(); if (K.raffle && !K.raffle.res && K.raffle.day !== dayKey()) kkResolve(); }
// ---------- the KICKS tab ----------
function kkCard(d, act, sub) {
  const bf = d.buff ? Object.keys(d.buff).map(k => `+${d.buff[k]} ${ATTR[k] ? ATTR[k].n : k}`).join(' · ') : 'looks only';
  return `<div class="card" style="border-left:5px solid ${RAR[d.r][1]}"><div class="row" style="gap:10px">${typeof dIconTag === 'function' ? dIconTag(d) : ''}<h3 class="g">${esc(d.n)}</h3></div><span class="tag" style="color:${RAR[d.r][1]}">${RAR[d.r][0]}</span>${d.src === 'drop' ? ' <span class="tag" style="color:var(--heat)">DROP ONLY</span>' : ''}<p class="buff" style="margin-top:4px">${bf}</p>${sub ? `<p class="mu">${sub}</p>` : ''}<div style="margin-top:6px">${act || ''}</div></div>`;
}
function kkPage(st) {
  const K = kicks(), d = kkDrop(), R = K.raffle && K.raffle.day === dayKey() ? K.raffle : null; let h = '';
  h += `<div class="cat">TODAY'S DROP · from THE PLUG</div>`;
  const own = S.owned.includes(d.id);
  h += kkCard(d, own ? `<span class="tag on">IN THE COLLECTION</span>` : R ? (R.res === 'W' ? '<span class="tag on">YOU HIT 🎟️</span>' : R.res === 'L' ? '<span class="tag">TOOK AN L</span>' : '<span class="tag on">ENTERED · results after your next game</span>')
    : Btn(`ENTER THE RAFFLE · ${KK_ENTRY} HC`, () => { const e = kkEnter(); if (e) toast('THE DROP', e); else { sfx('uiok'); toast('YOU\'RE IN', 'Results come by text after your next game.'); } rerender(); }, 'sm', S.vc < KK_ENTRY), `Retail ${d.cost} HC · raffle odds ${Math.round(kkOdds(d) * 100)}%`);
  if (K.wins.length) { h += `<div class="cat">HELD FOR YOU</div>`; for (const id of K.wins) { const w = DRIPS[id]; h += kkCard(w, Btn(`BUY AT RETAIL · ${w.cost} HC`, () => { if (kkBuyWin(id)) rerender(); }, 'sm', S.vc < w.cost), 'You won the raffle. Retail, no markup.'); } }
  h += `<div class="cat">RESALE · today's listings</div>`;
  for (const id of kkListings()) { const r = DRIPS[id], p = kkBuyPrice(id), mine = S.owned.includes(id); h += kkCard(r, mine ? `<span class="tag on">YOU HAVE THESE</span>` : Btn(`BUY · ${p} HC`, () => { if (kkBuyResale(id)) rerender(); }, 'sm', S.vc < p), `Retail ${r.cost} · resale ${p} (${kkMkt(id).toFixed(1)}x)`); }
  const mine = S.owned.filter(id => kkIsShoe(id) && DRIPS[id].src !== 'start');
  h += `<div class="cat">YOUR ROTATION · ${mine.length} PAIRS${K.ms < KK_MILES.length ? ` · next milestone ${KK_MILES[K.ms]}` : ''}</div>`;
  if (!mine.length) h += `<p class="mu">No real pairs yet. Win a raffle, hit resale, or grab some at the drip shop.</p>`;
  for (const id of mine) {
    const s = DRIPS[id], c = kkCond(id), worn = S.worn.shoes === id, sp = kkSellPrice(id), cc = kkCleanCost(id);
    const bar = `<div style="height:5px;background:#2e2e3a;border-radius:3px;margin-top:4px"><div style="height:5px;width:${c}%;background:${c < KK_BEAT ? 'var(--heat)' : c < 70 ? '#f2c14e' : '#3dffa0'};border-radius:3px"></div></div>`;
    const act = (worn ? `<span class="tag on">ON FEET</span> ` : Btn('WEAR', () => { S.worn.shoes = id; save(); if (typeof worldPlayerRig === 'function') worldPlayerRig(); sfx('uiok'); rerender(); }, 'sm') + ' ' + Btn(`SELL · ${sp} HC`, () => { const p = kkSell(id); if (p) { sfx('buy'); toast('SOLD', s.n + ' · +' + p + ' HC'); } rerender(); }, 'sm alt') + ' ')
      + (c < 85 ? Btn(`CLEAN · ${cc} HC`, () => { if (kkClean(id)) { sfx('uiok'); toast('FRESH AGAIN', s.n + ' cleaned up to 85.'); } rerender(); }, 'sm alt', S.vc < cc) : '');
    h += kkCard(s, act, `CONDITION ${c}${kkDead(id) ? ' · DEADSTOCK' : ''}${c < KK_BEAT ? ' · BEAT UP: half the boost' : ''}` + bar);
  }
  return h + `<p class="mu" style="margin-top:6px">Every game wears your pair down ${KK_WEAR}. Deadstock pairs (never played in) resell for 25% more.</p>`;
}
