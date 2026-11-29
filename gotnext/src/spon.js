// GOT NEXT — sponsors (0.28). Respect brings the offers: at each milestone a brand's rep finds you on the Block. One sponsor at a
// time (signing another drops the one you have). The deal: wear their piece in your games, and hit the two goals they set each
// week (they fit the brand: a shoe company wants dunks, a soda wants wins). Both done: they pay that week's HC. A week missed is a
// warning; two in a row and they drop you. Games without their piece on do not count.
'use strict';
const SPONSORS = [
  { id: 'grip', n: 'GRIP LAB', kind: 'KICKS', rank: 2, pay: 700, piece: 'k_griplab', line: 'Your first step is our whole business.', goals: ['dunks', 'ankles', 'wins'] },
  { id: 'static', n: 'STATIC SODA', kind: 'DRINK', rank: 4, pay: 1500, piece: 't_static', line: 'Tastes like the fourth quarter.', goals: ['wins', 'pts', 'greens'] },
  { id: 'north', n: 'NORTHLINE', kind: 'APPAREL', rank: 6, pay: 2800, piece: 't_north', line: 'Dress like you already won.', goals: ['ast', 'threes', 'wins'] },
  { id: 'apex', n: 'APEX 2145', kind: 'KICKS', rank: 7, pay: 5000, piece: 'k_apex', line: 'Only the ones the city talks about.', goals: ['pts', 'dunks', 'greens', 'wins'] },
];
const SPON = {}; SPONSORS.forEach(b => SPON[b.id] = b);
// goal: [label, a week's target at the first brand]; bigger brands ask for more
const SPON_GOALS = { dunks: ['Dunks', 8], ankles: ['Ankles broken', 4], wins: ['Wins', 4], pts: ['Points', 60], greens: ['Green jumpers', 6], ast: ['Assists', 12], threes: ['Makes from deep', 8] };
function weekKey(d) { d = d || new Date(); const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())), day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day); const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return t.getUTCFullYear() + '-W' + Math.ceil(((t - y) / 86400000 + 1) / 7); }
function sponWeekGoals(b, wk) {      // two of the brand's goals, the same pair for everyone that week
  let h = 0; for (const c of b.id + wk) h = (h * 31 + c.charCodeAt(0)) >>> 0; const pool = b.goals.slice(), out = [], mult = 1 + SPONSORS.indexOf(b) * 0.5;
  while (out.length < 2 && pool.length) { const k = pool.splice(h % pool.length, 1)[0]; h = (h * 1103515245 + 12345) >>> 0; out.push({ k, need: Math.round(SPON_GOALS[k][1] * mult), have: 0 }); }
  return out;
}
const sponPiece = b => DRIPS[b.piece];
function sponSign(b) {
  const old = S.spon && SPON[S.spon.id];
  const wk = weekKey(); S.spon = { id: b.id, week: wk, goals: sponWeekGoals(b, wk), strikes: 0, paid: false, since: Date.now() };
  const d = sponPiece(b); if (d) { if (!S.owned.includes(d.id)) S.owned.push(d.id); S.worn[d.slot] = d.id; }
  save(); if (W) worldPlayerRig(); sfx('unlock');
  toast('SIGNED WITH ' + b.n, (old ? 'You dropped ' + old.n + '. ' : '') + b.pay.toLocaleString() + ' HC a week. They put you in the ' + (d ? d.n : 'gear') + '.', 'ach');
}
function sponDrop(why) { const b = S.spon && SPON[S.spon.id]; S.spon = null; save(); if (b) toast(b.n + ' DROPPED YOU', why || 'The deal is off.', 'rank'); }
// the week turned over: did you deliver? then new goals
function sponWeek() {
  const D = S.spon; if (!D) return; const b = SPON[D.id], wk = weekKey(); if (!b) { S.spon = null; return; } if (D.week === wk) return;
  const met = D.goals.every(g => g.have >= g.need);
  if (!met) { D.strikes = (D.strikes || 0) + 1; if (D.strikes >= 2) { sponDrop('Two weeks without hitting their goals.'); return; } toast(b.n + ' IS WATCHING', 'You missed last week\'s goals. Miss this week too and they drop you.', 'rank'); }
  else D.strikes = 0;
  D.week = wk; D.goals = sponWeekGoals(b, wk); D.paid = false; save();
}
// after a game: count it if their piece was on
function sponGame(res) {
  const D = S.spon; if (!D || !res || res.quit) return; sponWeek(); if (!S.spon) return; const b = SPON[D.id], d = sponPiece(b);
  if (d && S.worn[d.slot] !== d.id) { toast('NOT IN THE ' + b.n + ' ' + (d.slot === 'shoes' ? 'KICKS' : 'GEAR'), 'That game does not count for your deal. Wear the ' + d.n + '.'); return; }
  const s = res.stats || {}; for (const g of D.goals) g.have += g.k === 'wins' ? (res.win ? 1 : 0) : (s[g.k] | 0);
  if (!D.paid && D.goals.every(g => g.have >= g.need)) { D.paid = true; S.vc += b.pay; sfx('unlock'); toast(b.n + ' PAID YOU ' + b.pay.toLocaleString() + ' HC', 'Both goals done this week. New ones Monday.', 'ach'); }
  save();
}
// on the Block: a brand you have just earned sends someone
function sponTick() {
  if (!S || !S.created || !W || W.kind !== 'hub' || MT) return; sponWeek(); S.sponSeen = S.sponSeen || {};
  const b = SPONSORS.find(x => rankOf(S.rep) >= x.rank && !S.sponSeen[x.id] && !(S.spon && S.spon.id === x.id)); if (!b) return;
  if (uiBusy()) { setTimeout(sponTick, 4000); return; }
  S.sponSeen[b.id] = 1; save(); const cur = S.spon && SPON[S.spon.id], d = sponPiece(b);
  uiDialog('A REP FROM ' + b.n, `"${b.line}" ${b.pay.toLocaleString()} HC a week to wear the ${d ? d.n : 'gear'} in your games and hit two goals a week.${cur ? ' One sponsor at a time: you would drop ' + cur.n + '.' : ''} You can sign later from MY PLAYER → SPONSOR.`, [
    ['Sign', () => { uiClose(); sponSign(b); }], ['Not now', () => uiClose(), 'alt']]);
}
// MY PLAYER → SPONSOR
function sponBlock() {
  sponWeek(); const D = S.spon, r = rankOf(S.rep); let h = '';
  if (D) {
    const b = SPON[D.id], d = sponPiece(b), on = d && S.worn[d.slot] === d.id, left = 7 - ((new Date().getDay() + 6) % 7);
    h += `<div class="card sel"><h3>${b.n} <span class="mu">${b.kind}</span></h3><p class="mu">"${esc(b.line)}"</p><p style="margin-top:6px"><b class="ye">${b.pay.toLocaleString()} HC</b> this week ${D.paid ? '· <b style="color:var(--go)">PAID</b>' : 'when both goals are done'} · ${left} day${left > 1 ? 's' : ''} left${D.strikes ? ' · <b style="color:var(--heat)">1 WARNING</b>' : ''}</p>`
      + D.goals.map(g => `<div class="row" style="margin-top:6px"><div class="g">${SPON_GOALS[g.k][0]}</div><div class="ab" style="flex:1"><i style="width:${Math.min(100, g.have / g.need * 100)}%;background:${g.have >= g.need ? 'var(--go)' : 'var(--heat)'}"></i></div><div class="av" style="width:auto">${Math.min(g.have, g.need)}/${g.need}</div></div>`).join('')
      + `<p style="margin-top:8px">${on ? `✓ Wearing the ${esc(d.n)}` : `<b style="color:var(--heat)">Not wearing the ${esc(d ? d.n : 'gear')}</b>: games do not count.`}</p><div style="margin-top:6px">${on ? '' : Btn('PUT IT ON', () => { S.worn[d.slot] = d.id; save(); if (W) worldPlayerRig(); rerender(); }, 'sm')} ${Btn('DROP THE DEAL', () => uiDialog('DROP ' + b.n + '?', 'You keep the gear. No more pay.', [['Drop it', () => { sponDrop('You walked.'); uiPlayer('spon'); }], ['Keep it', () => uiPlayer('spon'), 'alt']]), 'sm alt')}</div></div>`;
  } else h += `<div class="card"><h3>NO SPONSOR</h3><p>${r < SPONSORS[0].rank ? `Brands start calling at ${RANKS[SPONSORS[0].rank].n} rank (${RANKS[SPONSORS[0].rank].rep} Respect).` : 'Sign one below.'}</p></div>`;
  h += `<div class="cat">BRANDS</div>` + SPONSORS.map(b => { const open = r >= b.rank, mine = D && D.id === b.id, d = sponPiece(b);
    return `<div class="card${mine ? ' sel' : ''}"><div class="row" style="flex-wrap:wrap"><div class="g"><h3>${b.n} <span class="mu">${b.kind} · ${b.pay.toLocaleString()} HC/week</span></h3><p class="mu">${open ? esc(b.line) + (d ? ' · wear the ' + esc(d.n) : '') : 'Calls at ' + RANKS[b.rank].n + ' rank'}</p></div>${open && !mine ? Btn('SIGN', () => { sponSign(b); rerender(); }, 'sm') : ''}</div></div>`; }).join('');
  return h + `<p class="mu" style="margin-top:8px">One sponsor at a time. Goals change every Monday; miss a week and you get a warning, miss two and they drop you.</p>`;
}
