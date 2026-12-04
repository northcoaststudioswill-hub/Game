// GOT NEXT — 0.54: your squad. Name it and put two of your homies on it (the ones you beat on the ladder, Brennick, people you
// met online). Squad mates are your default teammates, and every game together builds chemistry: they read you better
// (smarter on the court) the more you play. Weekly squad goals build squad rep; squad levels pay more for squad games.
// Squad mates text you too. (The online CREW is something else: real people following you around. This is your set.)
'use strict';
const SQ_COLORS = ['#ffc531', '#ff2d78', '#3dffa0', '#33e0ff', '#a78bff', '#ff8a3c'];
const SQ_CHEM = [[0, 'STRANGERS'], [25, 'KNOW EACH OTHER'], [50, 'IN SYNC'], [80, 'TELEPATHIC']];
const SQ_LEVELS = [0, 100, 260, 480, 800];      /* squad rep for levels 1-5 */
const SQ_GOALS = [
  { id: 'w3', n: 'Win 3 games with the squad', k: 'wins', t: 3, rep: 60, vc: 180 },
  { id: 'g5', n: 'Play 5 games with the squad', k: 'games', t: 5, rep: 50, vc: 150 },
  { id: 'a8', n: 'Dish 8 assists in squad games', k: 'ast', t: 8, rep: 50, vc: 160 },
  { id: 'p30', n: 'Score 30 points in squad games', k: 'pts', t: 30, rep: 50, vc: 160 },
  { id: 'sk', n: 'Skunk somebody with the squad', k: 'skunk', t: 1, rep: 70, vc: 200 },
  { id: 'gA', n: 'Get a teammate grade A twice', k: 'gradeA', t: 2, rep: 55, vc: 170 },
];
function squad() { return S.squad || null; }
function sqWeek() { const d = new Date(); d.setHours(0, 0, 0, 0); return Math.floor((d.getTime() / 864e5 + 3) / 7); }      /* weeks start Monday */
function sqMembers() { const Q = squad(); if (!Q) return []; return Q.m.map(n => (S.homies || []).find(h => h.name === n)).filter(Boolean); }
function sqIs(name) { const Q = squad(); return !!(Q && Q.m.includes(name)); }
function sqChem(name) { const Q = squad(); return Q ? (Q.chem[name] || 0) : 0; }
function sqChemName(c) { let n = SQ_CHEM[0][1]; for (const [t, l] of SQ_CHEM) if (c >= t) n = l; return n; }
function sqLevel() { const Q = squad(); if (!Q) return 0; let l = 0; for (let i = 0; i < SQ_LEVELS.length; i++) if (Q.rep >= SQ_LEVELS[i]) l = i + 1; return l; }
// a squad mate on the court: chemistry makes him smarter (up to +0.2 AI level at 100)
function sqAiBonus(name) { return sqIs(name) ? sqChem(name) / 100 * 0.2 : 0; }
function sqCreate(name, color) {
  name = String(name || '').trim().toUpperCase().replace(/[^A-Z0-9 '&.-]/g, '').slice(0, 18); if (!name) return 'Give it a name.';
  S.squad = { n: name, c: color || SQ_COLORS[0], m: [], chem: {}, rep: 0, wk: sqWeek(), prog: {}, done: {}, at: Date.now(), games: 0, wins: 0 }; save(); return '';
}
function sqAdd(name) { const Q = squad(); if (!Q || Q.m.includes(name) || Q.m.length >= 2) return false; Q.m.push(name); Q.chem[name] = Q.chem[name] || 0; save(); return true; }
function sqDrop(name) { const Q = squad(); if (!Q) return; Q.m = Q.m.filter(n => n !== name); save(); }
// this week's three goals (the same for everyone that week)
function sqGoals() { const Q = squad(), w = sqWeek(); if (Q && Q.wk !== w) { Q.wk = w; Q.prog = {}; Q.done = {}; } const h = dayHash('sq' + w, 41), L = SQ_GOALS.slice(), out = []; for (let i = 0; i < 3; i++) out.push(L.splice((h >> (i * 5)) % L.length, 1)[0]); return out; }
// the mates in a game, by name
function sqInGame(st) { const Q = squad(); if (!Q || !st || !st.mates) return []; return st.mates.map(i => i >= 0 && S.homies[i] ? S.homies[i].name : null).filter(n => n && Q.m.includes(n)); }
// after a real game: chemistry, goals, and the squad-level pay bump
function sqGame(res, st, m) {
  const Q = squad(); if (!Q || !res || res.quit || res.practice || res.drill) return null;
  const on = sqInGame(st); if (!on.length) return null; const s = res.stats;
  for (const n of on) Q.chem[n] = clamp((Q.chem[n] || 0) + (res.win ? 6 : 3) + Math.min(4, s.ast || 0), 0, 100);
  Q.games++; if (res.win) Q.wins++;
  const goals = sqGoals(), add = { wins: res.win ? 1 : 0, games: 1, ast: s.ast || 0, pts: s.pts || 0, skunk: res.win && res.shutout ? 1 : 0, gradeA: res.grade === 'A' ? 1 : 0 }, notes = [];
  let vc = 0, rep = 0;
  for (const g of goals) { if (Q.done[g.id]) continue; Q.prog[g.id] = (Q.prog[g.id] || 0) + (add[g.k] || 0); if (Q.prog[g.id] >= g.t) { Q.done[g.id] = true; Q.rep += g.rep; vc += g.vc; notes.push('SQUAD GOAL: ' + g.n + ' · +' + g.vc + ' HC'); } }
  const lv0 = sqLevel(); Q.rep += res.win ? 12 : 5; const lv = sqLevel();
  const pct = (lv - 1) * 0.03; if (pct > 0) notes.push(`${Q.n} LV ${lv} +${Math.round(pct * 100)}% HC`);
  if (lv > lv0) setTimeout(() => toast(Q.n + ' · LEVEL ' + lv, 'Squad games pay +' + Math.round((lv - 1) * 3) + '% HC now.', 'rank'), 2600);
  // somebody on the squad has something to say
  const who = pick(on), c = Q.chem[who];
  const line = res.win ? pick([`We cooking. ${Q.n} for real.`, `That's ${Q.wins} W's for the squad. Keep it going.`, c >= 80 ? 'I knew where you were going before you did.' : c >= 50 ? 'We starting to click.' : 'Good run. Run it back?'])
    : pick(['We\'ll get em next time.', 'My fault on that one. Run it back.', c >= 50 ? 'Off night. We still good.' : 'We need more reps together.']);
  if (typeof phoneText === 'function') setTimeout(() => phoneText(who, line, [['🤝', '🤝', 1], ['Run it back', 'Run it back. Tonight.', 1]]), 6000);
  save(); return { pct, vc, rep, notes };
}
// ---------- the squad page (in the phone) ----------
function sqPage(st) {
  const Q = squad(), H = S.homies || [];
  if (!Q) {
    if (!H.length) return `<p class="mu" style="margin-top:8px">No squad yet. You need homies first: beat somebody on THE LADDER (the Cages kiosk), beat Brennick, or meet people online. Then come back and start one.</p>`;
    const c = st.sqc || SQ_COLORS[0];
    return `<div class="card" style="margin-top:8px"><h3>START A SQUAD</h3><p class="mu">Name it and pick a color. Then put two of your homies on it.</p><input id="sqName" maxlength="18" placeholder="SQUAD NAME" style="width:100%;margin:6px 0;padding:8px;background:#121218;color:#ece9e2;border:1px solid var(--line);border-radius:8px;font:700 15px sans-serif;text-transform:uppercase">`
      + `<div>` + SQ_COLORS.map(k => `<button class="btn sm ${k === c ? '' : 'alt'}" style="background:${k};width:28px;height:28px;padding:0" data-k="${on(() => { st.sqc = k; rerender(); })}"></button>`).join(' ') + `</div>`
      + `<div style="margin-top:8px">${Btn('START IT', () => { const e = sqCreate((document.getElementById('sqName') || {}).value, c); if (e) toast('SQUAD', e); else { sfx('rank'); toast('SQUAD UP', 'Now put two homies on it.'); } rerender(); })}</div></div>`;
  }
  const lv = sqLevel(), next = SQ_LEVELS[lv] , mem = sqMembers();
  let h = `<div class="card sel" style="margin-top:8px;border-color:${Q.c}"><h3 style="color:${Q.c}">${esc(Q.n)} · LEVEL ${lv}</h3><p class="mu">${Q.rep} squad rep${next !== undefined ? ' · ' + (next - Q.rep) + ' to level ' + (lv + 1) : ' · max level'} · ${Q.wins}-${Q.games - Q.wins} together${lv > 1 ? ` · squad games +${(lv - 1) * 3}% HC` : ''}</p></div>`;
  h += `<div class="cat">ON THE SQUAD · ${mem.length}/2</div>`;
  for (const b of mem) { const c = sqChem(b.name); h += `<div class="card"><div class="row"><div class="g"><h3>${esc(b.name)} <span class="mu">${ovrOf(b.attrs)} OVR</span></h3><p class="mu">CHEMISTRY ${c} · ${sqChemName(c)} · +${Math.round(sqAiBonus(b.name) * 100)}% court IQ</p><div style="height:5px;background:#2e2e3a;border-radius:3px;margin-top:4px"><div style="height:5px;width:${c}%;background:${Q.c};border-radius:3px"></div></div></div>${Btn('DROP', () => { sqDrop(b.name); rerender(); }, 'sm alt')}</div></div>`; }
  const free = H.filter(b => !Q.m.includes(b.name));
  if (mem.length < 2 && free.length) h += `<div class="cat">ADD A HOMIE</div>` + free.map(b => `<div class="card"><div class="row"><div class="g"><h3>${esc(b.name)} <span class="mu">${ovrOf(b.attrs)} OVR</span></h3><p class="mu">${(Q.chem[b.name] || 0) ? 'chemistry ' + Q.chem[b.name] + ' from before' : 'new'}</p></div>${Btn('ADD', () => { sqAdd(b.name); sfx('ui'); rerender(); }, 'sm')}</div></div>`).join('');
  else if (!free.length && mem.length < 2) h += `<p class="mu">No more homies to add. Beat people on the ladder to meet more.</p>`;
  h += `<div class="cat">THIS WEEK'S SQUAD GOALS</div>` + sqGoals().map(g => { const p = Math.min(g.t, Q.prog[g.id] || 0), d = Q.done[g.id]; return `<div class="card${d ? ' sel' : ''}"><h3>${d ? '✓ ' : ''}${esc(g.n)}</h3><p class="mu">${p}/${g.t} · +${g.vc} HC · +${g.rep} squad rep</p></div>`; }).join('');
  return h + `<p class="mu" style="margin-top:6px">Squad mates are picked first as your teammates in the Cages. Chemistry grows every game together (more for wins and assists) and makes them smarter on the court.</p>`;
}
// the Cages: squad mates first, then the other homies
function sqDefaultMates(n) { const Q = squad(), H = S.homies || [], idx = H.map((h, i) => i); if (Q) idx.sort((a, b) => (Q.m.includes(H[b].name) ? 1 : 0) - (Q.m.includes(H[a].name) ? 1 : 0)); return Array.from({ length: n }, (_, i) => idx[i] !== undefined ? idx[i] : -1); }
