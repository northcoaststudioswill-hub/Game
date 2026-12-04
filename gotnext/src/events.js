// GOT NEXT — 0.55: block events. On top of each day's event, the week has three nights of its own:
//   WEDNESDAY  CONTEST NIGHT       a three-point contest: one official round on the Money Rack against three shooters
//   FRIDAY     BLOCK PARTY         the whole Block is out: games pay +30% Respect and +10% HC all day
//   SATURDAY   THE SATURDAY CLASSIC a four-team bracket: your squad (or you and whoever) through a semifinal and a final
// Enter from the phone (THIS WEEK). One official try at each a day.
'use strict';
const WEEKLY = { 3: { id: 'contest', n: 'CONTEST NIGHT', d: 'Three-point contest: one official round on the rack. Top three get paid.', by: 'SHARPIE' },
  5: { id: 'party', n: 'BLOCK PARTY', d: 'The whole Block is out. Games pay +30% Respect and +10% HC all day.', by: 'SOY DOG SAL' },
  6: { id: 'classic', n: 'THE SATURDAY CLASSIC', d: 'Four-team bracket: semifinal and final. Win it for a title and a bag.', by: 'COACH OVERTIME' } };
const EV_TEAMS = ['THE BRICKLAYERS', 'NORTHSIDE', 'GLASS CLEANERS', 'THE NIGHT SHIFT', 'CORNER STORE FIVE', 'BACKBOARD BULLIES', 'THE REGULARS', 'SPLASH BROS (NOT THOSE)', 'MONEY TEAM', 'THE OLD HEADS'];
const EV_SHOOTERS = ['SHARPIE', 'LIL RAIN', 'DEEP DEE', 'NO-LOOK NICO', 'MS. SWISH', 'BANKSHOT', 'KID CASH'];
let evDayOverride = null;      /* tests / dev: pretend it is this weekday */
function evWeekday() { return evDayOverride !== null ? evDayOverride : new Date().getDay(); }
function evWeekly(wd) { return WEEKLY[wd === undefined ? evWeekday() : wd] || null; }
function evNow(id) { const e = evWeekly(); return !!(e && e.id === id); }
function evState() { const E = S.events || (S.events = { day: '', contest: null, classic: null, titles: { contest: 0, classic: 0 } }); E.titles = E.titles || { contest: 0, classic: 0 }; if (E.day !== dayKey()) { E.day = dayKey(); E.contest = null; E.classic = null; } return E; }
// ---------- contest night ----------
function evShooters() { const h = dayHash(dayKey(), 53), names = EV_SHOOTERS.slice(), out = []; for (let i = 0; i < 3; i++) { const n = names.splice((h >> (i * 4)) % names.length, 1)[0]; out.push({ n, s: [17, 13, 10][i] + ((h >> (i * 3 + 12)) % 5) - 2 }); } return out; }
function evContestEnter() {
  const E = evState(); if (!evNow('contest') || E.contest) return false;
  E.contest = { on: true, score: null }; save(); toast('CONTEST NIGHT', 'One official round. Deep balls only. Greens count 3.'); startPractice('rack'); return true;
}
// called from afterPractice: the round counts if it was the official one
function evContestDone(score) {
  const E = evState(); if (!E.contest || !E.contest.on) return null; E.contest.on = false; E.contest.score = score;
  const field = evShooters().concat([{ n: S.name || 'YOU', s: score, me: true }]).sort((a, b) => b.s - a.s || (a.me ? -1 : 1)), place = field.findIndex(x => x.me) + 1;
  const pay = [0, 400, 200, 100, 0][place], rep = [0, 80, 40, 20, 5][place]; S.vc += pay; gainRep(rep); E.contest.place = place;
  if (place === 1) { E.titles.contest++; if (typeof homeTitleGift === 'function') homeTitleGift(); } save(); uiHud();
  const tbl = field.map((x, i) => `${i + 1}. ${x.n} ${x.s}`).join('  ·  ');
  return { place, pay, rep, field, text: (place === 1 ? 'YOU WON CONTEST NIGHT. ' : place <= 3 ? `You finished ${['', '1st', '2nd', '3rd'][place]}. ` : 'Out of the money. ') + tbl + (pay ? ` · +${pay} HC +${rep} Respect` : '') };
}
// ---------- the Saturday Classic ----------
function evClassicTeams() { const h = dayHash(dayKey(), 61), L = EV_TEAMS.slice(), out = []; for (let i = 0; i < 3; i++) out.push(L.splice((h >> (i * 4)) % L.length, 1)[0]); return out; }
function evClassicMode() { const Q = typeof squad === 'function' && squad(); return MODES.find(m => m.id === (Q && Q.m.length >= 2 ? 's3' : 's2')); }
function evClassicTier(round) {
  const r = rankOf(S.rep), ti = Math.max(0, TIERS_COURT.reduce((a, c, i) => c.rank <= r ? i : a, 0)), t = Object.assign({}, TIERS_COURT[ti]);
  if (round === 1) { t.ovr += 4; t.ai = Math.min(1, t.ai + 0.08); }      /* the final: the best team left */
  return [ti, t];
}
function evClassicPlay() {
  const E = evState(); if (!evNow('classic')) return false; const C = E.classic || (E.classic = { round: 0, out: false, won: false, teams: evClassicTeams() });
  if (C.out || C.won) return false;
  const m = evClassicMode(), [ti, t] = evClassicTier(C.round); save();
  toast(C.round === 0 ? 'SEMIFINAL vs ' + C.teams[0] : 'THE FINAL vs ' + C.teams[1], 'The Saturday Classic. Lose and you\'re out.');
  launchGame(m, t, { tier: ti, mates: typeof sqDefaultMates === 'function' ? sqDefaultMates(m.size - 1) : [], rival: -1, p2: 'off', ct: {}, classic: true });
  return true;
}
// ---------- after a real game ----------
function evGame(res, st, tier) {
  if (!res || res.quit || res.practice || res.drill) return null; const notes = []; let vcM = 0, repM = 0, vc = 0, rep = 0;
  if (evNow('party')) { vcM += 0.10; repM += 0.30; notes.push('BLOCK PARTY +10% HC +30% Respect'); }
  const E = evState(), C = E.classic;
  if (st && st.classic && C && !C.out && !C.won) {
    if (!res.win) { C.out = true; notes.push(`THE SATURDAY CLASSIC: out in the ${C.round === 0 ? 'semifinal' : 'final'}`); }
    else if (C.round === 0) { C.round = 1; vc += 120; rep += 30; notes.push(`THE SATURDAY CLASSIC: into the final vs ${C.teams[1]} · +120 HC`); setTimeout(() => toast('INTO THE FINAL', 'Open your phone (THIS WEEK) to play it.'), 2400); }
    else { C.won = true; E.titles.classic++; if (typeof homeTitleGift === 'function') homeTitleGift(); vc += Math.round(600 * (tier.mult || 1)); rep += 150; notes.push(`SATURDAY CLASSIC CHAMPS · +${Math.round(600 * (tier.mult || 1))} HC +150 Respect`); setTimeout(() => toast('CHAMPIONS', 'The Saturday Classic is yours. Title #' + E.titles.classic + '.', 'rank'), 2400); }
    save();
  }
  return notes.length ? { vcM, repM, vc, rep, notes } : null;
}
// ---------- in the phone ----------
function evCard(wd, today) {
  const e = evWeekly(wd); if (!e) return ''; let h = `<p style="color:var(--gold)">★ ${e.n}: ${esc(e.d)}</p>`; if (!today) return h;
  const E = evState();
  if (e.id === 'contest') h += E.contest ? `<p class="cy">${E.contest.on ? 'Your round is on.' : `You shot ${E.contest.score}: ${['', '1st', '2nd', '3rd', '4th'][E.contest.place] || ''} place.`}</p>` : `<div style="margin-top:4px">${Btn('ENTER THE CONTEST', () => evContestEnter(), 'sm')}</div><p class="mu">Field: ${evShooters().map(x => x.n).join(', ')}</p>`;
  if (e.id === 'classic') { const C = E.classic; h += C && C.out ? `<p class="cy">Knocked out. Next Saturday.</p>` : C && C.won ? `<p class="cy">CHAMPIONS. 🏆</p>` : `<div style="margin-top:4px">${Btn(!C || C.round === 0 ? 'PLAY THE SEMIFINAL' : 'PLAY THE FINAL', () => evClassicPlay(), 'sm')}</div><p class="mu">${evClassicMode().n} · the field: ${(C ? C.teams : evClassicTeams()).join(', ')}</p>`; }
  if (e.id === 'party') h += `<p class="cy">On all day. Every game counts.</p>`;
  return h;
}
// the organizer texts in the morning
function evMorning() { const e = evWeekly(); if (!e || typeof phoneText !== 'function') return; phoneText(e.by, `Tonight: ${e.n}. ${e.d} It's in your phone under THIS WEEK.`, [['I\'ll be there', 'I\'ll be there.', 1], ['👀', '👀', 1]], true); }
