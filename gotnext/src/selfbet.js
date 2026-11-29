// GOT NEXT — 0.34: bet on yourself at Trey's. Pick up to three things you will do in your next real game (win it, score so
// many, hit a green, dunk, a block...), put HC on it, and go play. Every pick has to hit. The harder the pick, the bigger the odds.
// One ticket at a time; it settles at the end of your next game at the Cages, the roof or your crib (quit and it is gone).
'use strict';
const SELF_PROPS = [
  { id: 'win', n: 'WIN THE GAME', o: 1.8, ok: r => r.win },
  { id: 'big', n: 'WIN BY 4 OR MORE', o: 3.2, ok: r => r.win && r.score[0] - r.score[1] >= 4 },
  { id: 'p4', n: 'SCORE 4+', o: 1.7, ok: r => r.stats.pts >= 4 },
  { id: 'p7', n: 'SCORE 7+', o: 2.8, ok: r => r.stats.pts >= 7 },
  { id: 'a2', n: '2+ ASSISTS', o: 1.9, ok: r => r.stats.ast >= 2 },
  { id: 'dk', n: 'A DUNK', o: 1.9, ok: r => r.stats.dunks >= 1 },
  { id: 'gr', n: 'A GREEN RELEASE', o: 2.1, ok: r => r.stats.greens >= 1 },
  { id: 'th', n: '2+ MAKES FROM DEEP', o: 2.6, ok: r => r.stats.threes >= 2 },
  { id: 'st', n: 'A STEAL', o: 2.0, ok: r => r.stats.stl >= 1 },
  { id: 'bk', n: 'A BLOCK', o: 2.7, ok: r => r.stats.blk >= 1 },
  { id: 'an', n: 'BREAK SOMEBODY\'S ANKLES', o: 3.0, ok: r => r.stats.ankles >= 1 },
  { id: 'cl', n: 'NO FOULS', o: 1.5, ok: r => (r.stats.fouls | 0) === 0 },
];
const SELF = {}; SELF_PROPS.forEach(p => SELF[p.id] = p);
const selfOdds = ids => Math.round(ids.reduce((a, id) => a * (SELF[id] ? SELF[id].o : 1), 1) * 100) / 100;
function selfCard(st, rr) {
  const T = S.selfBet; let h = `<div class="cat">BET ON YOURSELF</div>`;
  if (T) return h + `<div class="card sel"><h3>YOUR TICKET · ${T.stake} HC at ${T.odds} · pays ${Math.round(T.stake * T.odds)} HC</h3>${T.ids.map(id => `<p>○ ${esc(SELF[id].n)} <span class="mu">${SELF[id].o}</span></p>`).join('')}<p class="mu">"Go get it. I'll be watching. I won't, but you know."</p><p class="mu">Settles after your next game (the Cages, the roof, your crib). Quit and it's mine.</p></div>`;
  const ids = st.self || (st.self = []), o = selfOdds(ids), room = viceRoom('book'), stake = st.selfStake || 50;
  h += `<div class="card"><p class="mu">Pick up to three things you will do in your next game. Every one has to hit.</p><div style="margin-top:6px">` + SELF_PROPS.map(p => Btn(`${p.n} ${p.o}`, () => { const i = ids.indexOf(p.id); if (i >= 0) ids.splice(i, 1); else if (ids.length < 3) ids.push(p.id); if (p.id === 'big' && ids.includes('win')) ids.splice(ids.indexOf('win'), 1); if (p.id === 'win' && ids.includes('big')) ids.splice(ids.indexOf('big'), 1); if (p.id === 'p7' && ids.includes('p4')) ids.splice(ids.indexOf('p4'), 1); if (p.id === 'p4' && ids.includes('p7')) ids.splice(ids.indexOf('p7'), 1); sfx('ui'); rr(); }, 'sm ' + (ids.includes(p.id) ? '' : 'alt'))).join(' ') + `</div>`;
  h += `<div style="margin-top:6px">${[25, 50, 100, 250, 500].map(s => Btn(s + '', () => { st.selfStake = s; rr(); }, 'sm ' + (stake === s ? '' : 'alt'))).join(' ')}</div>`;
  if (ids.length) h += `<p style="margin-top:6px">Odds <b>${o}</b> · pays <b class="cy">${Math.round(stake * o)} HC</b></p>`;
  h += `<div style="margin-top:6px">${Btn(room <= 0 ? 'TREY IS TAPPED OUT TODAY' : 'BET ON ME · ' + stake + ' HC', () => { S.vc -= stake; vice().book -= stake; vice().net -= stake; S.selfBet = { ids: ids.slice(), stake, odds: o, t: Date.now() }; S.selfBetN = (S.selfBetN || 0) + 1; st.self = []; save(); uiHud(); sfx('buy'); toast('TICKET IN', 'Trey: "Bold. I like bold. Bold pays my rent."'); rr(); }, 'sm', !ids.length || S.vc < stake || room <= 0)}</div></div>`;
  return h;
}
// after a real game
function selfSettle(res) {
  const T = S.selfBet; if (!T) return null; S.selfBet = null;
  if (!res || res.quit) { const B = book(); B.l++; B.net -= T.stake; save(); return { won: false, note: 'Trey kept your ' + T.stake + ' HC (you left the game).' }; }
  const hit = T.ids.map(id => !!(SELF[id] && SELF[id].ok(res))), won = hit.every(Boolean), B = book();
  if (won) { const pay = Math.min(Math.round(T.stake * T.odds), T.stake + Math.max(0, viceRoom('book'))); S.vc += pay; vice().book += pay; vice().net += pay; B.w++; B.net += pay - T.stake; save(); return { won: true, pay, note: `BET ON YOURSELF: cashed · +${pay} HC (${T.ids.map(id => SELF[id].n).join(' + ')})` }; }
  B.l++; B.net -= T.stake; save(); return { won: false, note: `BET ON YOURSELF: missed ${T.ids.filter((id, i) => !hit[i]).map(id => SELF[id].n).join(', ')} · -${T.stake} HC` };
}
