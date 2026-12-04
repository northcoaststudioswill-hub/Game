// GOT NEXT — 0.60: the book goes deeper, and the Block plays you off it.
// MORE IN THE BOOK (real games only): your release timing (early / green / late), clutch shots (when somebody is one score from
// winning), how you pass (bounce, lob, skip, no-look, entry, oops), how you defend (do you leave your feet on pump fakes, what
// the men you guard shoot on you), and your form game by game (the last 30 games).
// WHO YOU ARE: the book gives you up to three labels from what you actually do (SLASHER, SNIPER, STEP-BACK ARTIST, CLOSER...).
// THE SCOUTING REPORT: from MAIN COURT up, defenses have read it and adjust to you, and say so before the game:
//   SHOOTER     you hit from deep (25+ threes, 38%+): up on you at the arc, whatever your rating says
//   BRICKS      you don't (25+, 28% or less): they go under and dare you, until you get hot
//   STEP-BACK   10+ step-backs at 40%+: they crowd it (a bigger contest on the step-back)
//   GO-TO MOVE  one move is 45%+ of what you do (15+ times): it breaks ankles less and they READ IT more
//   SPOT-UP     you shoot much better off the catch: off the ball they stay attached to you
//   JUMPER      you leave your feet on 40%+ of pump fakes: they pump fake you more
//   CLOSER      clutch shooter (8+ clutch shots, 50%+): at game point their best defender switches onto you
//   (and the old one: drive one way 65%+ of the time and they sit on that hand)
// Every item says how to beat it. Break the habit and the report changes. EXPORT copies the whole book as text to share.
'use strict';
function vipX() { const V = vipData(); if (!V) return null; const X = V.x || (V.x = {}); X.tm = X.tm || { e: 0, g: 0, l: 0 }; X.cl = X.cl || [0, 0]; X.ps = X.ps || {}; X.fk = X.fk || [0, 0]; X.al = X.al || [0, 0]; X.form = X.form || []; return X; }
const vipLive = p => vipOn(p) && !MT.practice && !MT.spectate;
// ---------- recording ----------
function vipClutch() { const M_ = MT; return !!(M_ && M_.cfg && M_.cfg.mode && Math.max(M_.score[0], M_.score[1]) >= M_.cfg.mode.to - 2); }
function vipShot2(p, s) {
  if (!vipLive(p)) return; const X = vipX(), G = MT.vipG || (MT.vipG = { a3: 0, m3: 0, rim: 0, gr: 0, cl: [0, 0] });
  X.tm[s.green ? 'g' : (s.err || 0) < 0 ? 'e' : 'l']++; if (s.green) G.gr++;
  if (vipClutch()) { vipAdd(X.cl, s.make); vipAdd(G.cl, s.make); }
  if (s.kind === 'three') { G.a3++; if (s.make) G.m3++; }
}
function vipFin2(p, made) { if (!vipLive(p)) return; const G = MT.vipG || (MT.vipG = { a3: 0, m3: 0, rim: 0, gr: 0, cl: [0, 0] }); G.rim++; if (vipClutch()) { vipAdd(vipX().cl, made); vipAdd(G.cl, made); } }
function vipPass(p, kind, oop) { if (!vipLive(p)) return; const X = vipX(), k = oop ? 'oop' : (kind || 'chest'); X.ps[k] = (X.ps[k] || 0) + 1; }
// you were the man on the shooter (the nearest of your team, within 2.5 m)
function vipAllowed(sh, make) {
  const u = MT && MT.me; if (!u || sh.team === u.team || sh.user || !vipLive(u)) return;
  let best = null, bd = 2.5; for (const q of MT.P) if (q.team === u.team) { const d = dist(q, sh); if (d < bd) { bd = d; best = q; } }
  if (best === u) vipAdd(vipX().al, make);
}
// pump fakes against you: seen when one is thrown within 2.4 m of you; bit if you leave your feet in the next 0.7 s
function vipFakeSeen(o, by) { if (!o || !o.user || !vipLive(o)) return; vipX().fk[1]++; o.fakeSeenAt = MT.time; o.fakeBit = false; }
function vipJumped(p) { if (!p.user || !vipLive(p) || p.fakeBit || MT.time - (p.fakeSeenAt || -9) > 0.7) return; p.fakeBit = true; vipX().fk[0]++; }
// after a real game: a line in the form log
function vipGame2(res) {
  if (!MT || MT.practice || MT.drill || MT.replay || MT.spectate || !MT.me) return; const X = vipX(), s = MT.me.stats, G = MT.vipG || { a3: 0, m3: 0, rim: 0, gr: 0, cl: [0, 0] };
  X.form.unshift({ t: Date.now(), w: MT.score[MT.me.team] > MT.score[1 - MT.me.team] ? 1 : 0, pts: s.pts | 0, ast: s.ast | 0, fga: s.fga | 0, fgm: s.fgm | 0, a3: G.a3, m3: G.m3, rim: G.rim, gr: G.gr, cl: G.cl });
  if (X.form.length > 30) X.form.length = 30; oppGame();
}
// ---------- who you are ----------
function vipArch() {
  const V = vipData(), b = V.g, X = vipX(), j = (b.sh.three || 0) + (b.sh.mid || 0), tot = j + (b.sh.fin || 0); if (tot < 20) return [];
  const p3 = sumZ(b, ['cornerL', 'cornerR', 'wingL', 'wingR', 'top']), cor = sumZ(b, ['cornerL', 'cornerR']), L = [];
  const add = (n, sc, d) => L.push({ n, sc, d });
  if ((b.sh.fin || 0) / tot >= 0.5) add('SLASHER', (b.sh.fin || 0) / tot, 'Lives at the rim.');
  if (p3[1] >= 20 && p3[1] / tot >= 0.4) { const pc = p3[0] / p3[1]; add(pc >= 0.36 ? 'SNIPER' : 'VOLUME SHOOTER', p3[1] / tot + (pc >= 0.36 ? 0.2 : 0), pc >= 0.36 ? 'Lets it fly and hits.' : 'Lets it fly.'); }
  if (cor[1] >= 12 && p3[1] && cor[1] / p3[1] >= 0.4) add('CORNER SPECIALIST', 0.6, 'Parks in the corner.');
  if ((b.sh.mid || 0) / tot >= 0.4) add('MIDRANGE ARTIST', (b.sh.mid || 0) / tot, 'A lost art. Not lost on you.');
  if (b.sb[1] >= 10) add('STEP-BACK ARTIST', 0.5 + b.sb[1] / tot, 'Makes his own space.');
  if (b.cs[1] >= 15 && pctOf(b.cs) - (pctOf(b.pu) || 0) >= 10) add('SPOT-UP', 0.55, 'Better off the catch.');
  if (b.dunk[1] >= 10) add('HIGH FLYER', 0.5 + b.dunk[1] / tot, 'Above the rim.');
  const ps = Object.values(X.ps).reduce((a, c) => a + c, 0); if (V.games >= 5 && ps / V.games >= 12) add('FLOOR GENERAL', 0.55, 'Moves it.');
  if (X.cl[1] >= 8 && X.cl[0] / X.cl[1] >= 0.5) add('CLOSER', 0.75, 'Wants the last shot. Makes it.');
  const tms = X.tm.e + X.tm.g + X.tm.l; if (tms >= 30 && X.tm.g / tms >= 0.35) add('METRONOME', 0.65, 'Green on repeat.');
  if (X.fk[1] >= 10 && X.fk[0] / X.fk[1] <= 0.2) add('DISCIPLINED', 0.5, 'Stays down on fakes.');
  if (X.al[1] >= 15 && X.al[0] / X.al[1] <= 0.35) add('LOCKDOWN', 0.7, 'Nothing easy on him.');
  return L.sort((a, c) => c.sc - a.sc).slice(0, 3);
}
// ---------- the scouting report ----------
function vipScoutFor() {
  const V = vipData(); if (!V) return []; const b = V.g, X = vipX(), out = [];
  const p3 = sumZ(b, ['cornerL', 'cornerR', 'wingL', 'wingR', 'top']), pc3 = p3[1] ? p3[0] / p3[1] : 0;
  if (p3[1] >= 25 && pc3 >= 0.38) out.push({ k: 'shooter', n: 'SHOOTER', txt: `They know you hit ${Math.round(pc3 * 100)}% from deep: up on you at the arc.`, beat: 'Pump fake and go by. They are closing out hard.' });
  else if (p3[1] >= 25 && pc3 <= 0.28) out.push({ k: 'bricks', n: 'BRICKS', txt: `You hit ${Math.round(pc3 * 100)}% from deep: they go under and dare you to shoot.`, beat: 'Hit two and they have to come out. Or drive into the space.' });
  if (b.sb[1] >= 10 && pctOf(b.sb) >= 40) out.push({ k: 'step', n: 'STEP-BACK', txt: 'Your step-back is on tape: they crowd it.', beat: 'They jump at it now: go by them on the step.' });
  const mv = Object.entries(b.mv).sort((a, c) => c[1] - a[1]), mvT = mv.reduce((a, c) => a + c[1], 0);
  if (mv.length && mv[0][1] >= 15 && mv[0][1] / mvT >= 0.45) { const m = MOVE[mv[0][0]]; out.push({ k: 'move', id: mv[0][0], n: 'GO-TO MOVE', txt: `${Math.round(mv[0][1] / mvT * 100)}% of your moves are the ${m ? m.n : mv[0][0]}. They're waiting for it.`, beat: 'Mix it up. TAPE DECK has more.' }); }
  if (b.cs[1] >= 15 && b.pu[1] >= 10 && pctOf(b.cs) - pctOf(b.pu) >= 10) out.push({ k: 'cs', n: 'SPOT-UP', txt: 'You shoot better off the catch: off the ball they stay on you.', beat: 'They are attached: cut backdoor, or put it on the floor.' });
  if (X.fk[1] >= 10 && X.fk[0] / X.fk[1] >= 0.4) out.push({ k: 'jumper', n: 'LEAVES HIS FEET', txt: `You jump at ${Math.round(X.fk[0] / X.fk[1] * 100)}% of pump fakes: expect more of them.`, beat: 'Hands up, feet down. Jump when the ball goes up, not the head.' });
  if (X.cl[1] >= 8 && X.cl[0] / X.cl[1] >= 0.5) out.push({ k: 'closer', n: 'CLOSER', txt: 'At game point their best defender comes to you.', beat: 'Use the attention: the open man is yours to find.' });
  const sd = typeof bookSide === 'function' ? bookSide() : 0; if (sd) out.push({ k: 'side', n: 'ONE HAND', txt: `You go ${sd > 0 ? 'right' : 'left'} most of the time: they sit on it.`, beat: `Go ${sd > 0 ? 'left' : 'right'}. Even a few times changes it.` });
  return out;
}
// what the defense in this game has read (MAIN COURT and up, not in RUCKUS)
function vipScout() { if (!MT) return null; if (MT.scout === undefined) { const L = Math.max(0, ...MT.P.filter(q => MT.me && q.team !== MT.me.team).map(q => q.aiLvl || 0)); MT.scout = MT.arcade || MT.spectate || MT.net || MT.practice || MT.drill || L < 0.45 ? {} : vipScoutFor().reduce((o, s) => (o[s.k] = s, o), {}); } return MT.scout; }
const vipHas = k => { const s = vipScout(); return !!(s && s[k]); };
function vipPregame() {
  if (typeof oppPregame === 'function') oppPregame(); const s = vipScout(); if (!s) return; const L = Object.values(s); if (!L.length) return;
  setTimeout(() => { if (MT) toast('THEY READ YOUR BOOK', L.slice(0, 2).map(x => x.n + ': ' + x.txt).join(' '), 'rank'); }, 2600);
}
// the effects (each a small nudge, read by the AI where it already decides)
function vipStance(p, m, k, arc) {      /* defense.js defStance */
  if (!m || !m.user) return k; if (k === 'dead') return k;
  if (arc && vipHas('shooter')) return 'press';
  if (arc && vipHas('bricks') && (m.hot || 0) < 2 && !m.fire) return 'sag';
  return k;
}
function vipContest(p, s) { return p.user && s && p.stepJ && vipHas('step') ? 0.08 : 0; }      /* releaseShot: a bigger hand on a scouted step-back */
function vipMoveRead(p, mv) { if (!p.user) return 0; const s = vipScout(); return s && s.move && s.move.id === mv.id ? 0.06 : 0; }      /* startMove: less chance to break him */
function vipOffGap(m, gap) { return m && m.user && vipHas('cs') ? Math.min(gap, 1.1) : gap; }      /* off the ball: attached to a spot-up shooter */
function vipFakeMul(o) { return o && o.user && vipHas('jumper') ? 1.8 : 1; }
function vipGamePoint(team) {
  const u = MT && MT.me; if (!u || team !== u.team || !vipHas('closer') || MT.closerDone) return; MT.closerDone = true;
  const mine = MT.P.find(q => q.team !== u.team && q.man === u), best = MT.P.filter(q => q.team !== u.team && !q.user).sort((a, c) => att(c, 'perd') - att(a, 'perd'))[0];
  if (mine && best && best !== mine) { swapMen(mine, best); floatTxt(best, 'I GOT HIM', '#ff8a1f'); }
}
// ---------- export: the whole book as text ----------
function vipExport() {
  const V = vipData(), b = V.g, X = vipX(), r = a => a && a[1] ? [a[0], a[1]] : [0, 0];
  const o = { game: 'GOT NEXT', ver: VERSION, games: V.games, rank: typeof rankOf === 'function' ? RANKS[rankOf(S.rep)].n : '', ovr: typeof ovrOf === 'function' ? ovrOf(S.attrs || {}) : 0,
    labels: vipArch().map(a => a.n), zones: Object.fromEntries(Object.entries(b.z).map(([k, a]) => [k, r(a)])), shots: b.sh,
    split: { cs: r(b.cs), pu: r(b.pu), step: r(b.sb), fade: r(b.fd), float: r(b.fl), open: r(b.op), cont: r(b.ct), dunk: r(b.dunk), lay: Object.values(b.fin).reduce((t, a) => [t[0] + a[0], t[1] + a[1]], [0, 0]) },
    drives: b.drv, blocked: b.blk, moves: Object.entries(b.mv).sort((a, c) => c[1] - a[1]).slice(0, 8), timing: X.tm, clutch: X.cl, passes: X.ps, fakes: X.fk, allowed: X.al,
    form: X.form.slice(0, 15).map(f => [f.w, f.pts, f.fgm + '/' + f.fga, f.m3 + '/' + f.a3, f.rim, f.gr]), scout: vipScoutFor().map(s => s.k), lot: { shots: V.p.sh, zones: Object.fromEntries(Object.entries(V.p.z).map(([k, a]) => [k, r(a)])) } };
  return JSON.stringify(o);
}
// ---------- the pages ----------
function vipFormPage() {
  const X = vipX(), F = X.form; if (F.length < 2) return `<p class="mu">Play a few games. He keeps a line for every one.</p>`;
  const pts = F.slice(0, 20).reverse(), mx = Math.max(10, ...pts.map(f => f.pts)), Wd = 300, Hd = 90, step = Wd / Math.max(1, pts.length - 1);
  const line = pts.map((f, i) => `${(i * step).toFixed(1)},${(Hd - 8 - f.pts / mx * (Hd - 20)).toFixed(1)}`).join(' ');
  const dots = pts.map((f, i) => `<circle cx="${(i * step).toFixed(1)}" cy="${(Hd - 8 - f.pts / mx * (Hd - 20)).toFixed(1)}" r="3.5" fill="${f.w ? '#3dffa0' : '#ff4a5a'}"/>`).join('');
  const sum = (A, k) => A.reduce((t, f) => t + (f[k] || 0), 0), l5 = F.slice(0, 5), pr = F.slice(5, 15), fg = A => { const a = sum(A, 'fga'); return a ? Math.round(sum(A, 'fgm') / a * 100) : null; };
  const f5 = fg(l5), fp = fg(pr), ppg5 = (sum(l5, 'pts') / l5.length).toFixed(1), ppgP = pr.length ? (sum(pr, 'pts') / pr.length).toFixed(1) : null;
  let h = `<div class="card"><h3>POINTS, LAST ${pts.length} <span class="mu">· green a W, red an L</span></h3><svg viewBox="-6 0 ${Wd + 12} ${Hd}" width="100%" style="max-width:420px;display:block;margin:6px auto;background:#1c1d22;border-radius:6px"><polyline points="${line}" fill="none" stroke="#f2c14e" stroke-width="2"/>${dots}</svg></div>`;
  h += `<div class="card"><h3>LAST 5 vs THE 10 BEFORE</h3><p>${ppg5} points a game${ppgP ? ` (was ${ppgP})` : ''} · ${f5 !== null ? f5 + '% FG' : '—'}${fp !== null ? ` (was ${fp}%)` : ''} · ${sum(l5, 'w')}-${l5.length - sum(l5, 'w')}</p><p class="mu">${f5 !== null && fp !== null ? (f5 - fp >= 6 ? '"You\'re cooking. Don\'t change a thing."' : fp - f5 >= 6 ? '"You\'re in a slump. Get to the rim, get an easy one."' : '"Steady."') : ''}</p></div>`;
  h += `<div class="card"><h3>GAME LOG</h3><table><tr class="mu"><td></td><td>PTS</td><td>FG</td><td>3s</td><td>RIM</td><td>GREEN</td></tr>${F.slice(0, 10).map(f => `<tr><td style="color:${f.w ? 'var(--ok,#3dffa0)' : 'var(--heat)'}">${f.w ? 'W' : 'L'}</td><td>${f.pts}</td><td>${f.fgm}/${f.fga}</td><td>${f.m3}/${f.a3}</td><td>${f.rim}</td><td>${f.gr}</td></tr>`).join('')}</table></div>`;
  return h;
}
function vipMorePage() {
  const X = vipX(), tms = X.tm.e + X.tm.g + X.tm.l, ps = Object.entries(X.ps).sort((a, c) => c[1] - a[1]), pst = ps.reduce((t, c) => t + c[1], 0);
  const PN = { chest: 'Chest', bounce: 'Bounce', lob: 'Lob', skip: 'Skip', nolook: 'No-look', entry: 'Post entry', oop: 'Alley-oop', touch: 'Touch' };
  let h = `<div class="card"><h3>YOUR RELEASE</h3>${tms ? bar('Early', X.tm.e, tms, '#ff9a3c') + bar('Green', X.tm.g, tms, '#3dffa0') + bar('Late', X.tm.l, tms, '#7de3ff') : '<p class="mu">No jumpers yet.</p>'}<p class="mu" style="margin-top:6px">${tms >= 15 ? (X.tm.e > X.tm.l * 1.6 ? '"You let go early. Wait for the top."' : X.tm.l > X.tm.e * 1.6 ? '"You hold it too long. Let it go."' : '"Your misses are even. That\'s a real shooter\'s problem."') : ''}</p></div>`;
  h += `<div class="card"><h3>CLUTCH <span class="mu">· when somebody is one score from winning</span></h3><p>${X.cl[1] ? `${X.cl[0]}/${X.cl[1]} · <b>${pctOf(X.cl)}%</b>` : 'No clutch shots yet.'}</p></div>`;
  h += `<div class="card"><h3>HOW YOU PASS</h3>${pst ? ps.map(([k, n]) => bar(PN[k] || k, n, pst, '#a78bff')).join('') : '<p class="mu">No passes yet.</p>'}</div>`;
  h += `<div class="card"><h3>YOUR DEFENSE</h3><p>Pump fakes thrown at you: <b>${X.fk[1]}</b> · you left your feet on <b>${X.fk[1] ? Math.round(X.fk[0] / X.fk[1] * 100) + '%' : '—'}</b></p><p>The man you guard shoots <b>${X.al[1] ? pctOf(X.al) + '%' : '—'}</b> on you (${X.al[0]}/${X.al[1]})</p></div>`;
  return h;
}
function vipScoutPage() {
  const L = vipScoutFor(), A = vipArch();
  let h = `<div class="card sel"><h3>WHO YOU ARE</h3>${A.length ? A.map(a => `<p><b style="color:var(--gold)">${a.n}</b> <span class="mu">· ${esc(a.d)}</span></p>`).join('') : '<p class="mu">Twenty shots in real games and he\'ll tell you.</p>'}</div>`;
  h += vipRegularsPage();
  h += `<div class="cat">HOW THE BLOCK GUARDS YOU NOW <span class="mu">· MAIN COURT and up</span></div>`;
  h += L.length ? L.map(s => `<div class="card"><h3>${s.n}</h3><p>${esc(s.txt)}</p><p class="mu">BEAT IT: ${esc(s.beat)}</p></div>`).join('') : `<p class="mu">Nothing on you yet. Either you're balanced or nobody's watching. Keep playing.</p>`;
  h += `<div class="card"><h3>EXPORT THE BOOK</h3><p class="mu">Copies the whole book as one line of text, to send somebody (or to send to whoever's tuning the game).</p><div style="margin-top:6px">${Btn('COPY IT', () => { const t = vipExport(); try { navigator.clipboard.writeText(t).then(() => toast('COPIED', 'The book is on your clipboard.'), () => vipShowExport(t)); } catch (e) { vipShowExport(t); } }, 'sm')} ${Btn('SHOW IT', () => vipShowExport(vipExport()), 'sm alt')}</div><div id="vipExp"></div></div>`;
  return h;
}
function vipShowExport(t) { const el = document.getElementById('vipExp'); if (el) el.innerHTML = `<textarea readonly style="width:100%;height:120px;margin-top:6px;background:#121218;color:#ece9e2;border:1px solid var(--line);font:500 10px monospace" onfocus="this.select()">${esc(t)}</textarea>`; }
// ---------- 0.63: scout them back ----------
// YOUR READ    before a game (any real game but RUCKUS / online), Sharpie's read on the other side: each man's weapon and how
//              to guard him, and the weak link to attack. A toast at tip-off.
// THE REGULARS the book keeps your record against everybody you have played: games, your wins, what he scores on you.
function oppTag(q) {
  const a = id => att(q, id), out = [];
  if (a('three') >= 74) out.push(['shooter', 'shooter: stay up on him']); else if (a('three') <= 50) out.push(['nojumper', 'no jumper: go under screens, give him space']);
  if (a('dunk') >= 78 || a('layup') >= 80) out.push(['finisher', 'finisher: wall up the rim']);
  if (a('handle') >= 78 && a('speed') >= 70) out.push(['driver', 'quick handle: give him a step']);
  if (a('pass') >= 78) out.push(['passer', 'passer: watch the cutters']);
  if (a('perd') <= 52) out.push(['weak', 'weak defender: attack him']); else if (a('perd') >= 80) out.push(['lock', 'lockdown: get the ball out of your hands']);
  return out;
}
function oppRead() {
  if (!MT || !MT.me || MT.arcade || MT.net || MT.practice || MT.drill || MT.spectate) return [];
  return MT.P.filter(q => q.team !== MT.me.team).map(q => { const t = oppTag(q), r = vipOpp()[q.b.name]; return { n: q.b.name, t, rec: r && r.g ? `${r.w}-${r.g - r.w} vs him, ${(r.pts / r.g).toFixed(1)} a game on you` : '' }; });
}
function vipOpp() { const V = vipData(); return V ? (V.opp || (V.opp = {})) : {}; }
function oppPregame() {
  const R = oppRead(); if (!R.length) return; MT.oppRead = R;
  const txt = R.map(r => `${r.n}: ${r.t.length ? r.t.slice(0, 2).map(x => x[1]).join('; ') : 'no clear weapon'}${r.rec ? ' (' + r.rec + ')' : ''}.`).join(' ');
  setTimeout(() => { if (MT) toast('SHARPIE\'S READ ON THEM', txt); }, 600);
}
function oppGame() {
  if (!MT || !MT.me || MT.arcade || MT.net || MT.practice || MT.drill || MT.replay || MT.spectate) return; const O = vipOpp(), won = MT.score[MT.me.team] > MT.score[1 - MT.me.team];
  for (const q of MT.P) if (q.team !== MT.me.team && q.b && q.b.name) { const r = O[q.b.name] || (O[q.b.name] = { g: 0, w: 0, pts: 0 }); r.g++; if (won) r.w++; r.pts += (q.stats && q.stats.pts) | 0; }
  const ks = Object.keys(O); if (ks.length > 60) { ks.sort((a, b) => O[a].g - O[b].g); for (const k of ks.slice(0, ks.length - 60)) delete O[k]; }
}
function vipRegularsPage() {
  const O = vipOpp(), L = Object.entries(O).sort((a, b) => b[1].g - a[1].g).slice(0, 15);
  if (!L.length) return '';
  return `<div class="card"><h3>THE REGULARS <span class="mu">· your record against them</span></h3><table><tr class="mu"><td></td><td>GP</td><td>YOU</td><td>HE SCORES</td></tr>${L.map(([n, r]) => `<tr><td>${esc(n)}</td><td>${r.g}</td><td style="color:${r.w * 2 >= r.g ? 'var(--ok,#3dffa0)' : 'var(--heat)'}">${r.w}-${r.g - r.w}</td><td>${(r.pts / r.g).toFixed(1)}</td></tr>`).join('')}</table></div>`;
}
