// GOT NEXT — 0.33: THE BOOK at THE LAB. Your whole player on paper, the way the old VIP profiles did it: career and averages by
// mode, records and career highs, a game log, the shot chart and shooting splits (Sharpie's book), offensive and defensive
// tendencies, and a scouting report. The Block reads it too: drive one way most of the time and the better defenders start
// sitting on that hand.
'use strict';
const BOOK_KEYS = ['pts', 'ast', 'reb', 'stl', 'blk', 'fgm', 'fga', 'threes', 'dunks', 'ankles', 'greens', 'fouls', 'chg', 'talk', 'talkUp'];
const BOOK_MODE = { s2: 'STREET 2v2', s3: 'STREET 3v3', j2: 'RUCKUS 2v2', j3: 'RUCKUS 3v3', home: 'AT YOUR CRIB', roof: 'THE ROOF' };
// (0.34) it lives in S.vbook. 0.33 kept it in S.book, which is Trey's ticket book too: move anything it left there.
function bookData() { if (!S) return null; let B = S.vbook; if (!B) { const o = S.book && typeof S.book === 'object' ? S.book : null; B = S.vbook = { v: 1, all: (o && o.all) || {}, by: (o && o.by) || {}, log: (o && Array.isArray(o.log)) ? o.log : [], hi: (o && o.hi) || {}, d: (o && o.d) || null }; if (o) for (const k of ['v', 'all', 'by', 'log', 'hi', 'd']) delete o[k]; } B.d = B.d || { jt: [0, 0, 0], st: [0, 0], ct: 0, lj: 0, pl: {} }; return B; }
const bookOn = p => typeof vipOn === 'function' && vipOn(p) && !MT.practice;
// in the game: the things the box score does not keep
function bookJump(o, tm, blk) { if (!bookOn(o)) return; const d = bookData().d; d.jt[tm >= 0.6 || blk ? 0 : o.t < 0.31 ? 1 : 2]++; }      /* block tries: on time, early, late */
function bookSteal(p, ok) { if (!bookOn(p)) return; const d = bookData().d; d.st[1]++; if (ok) d.st[0]++; if (p.laneJump) d.lj++; }
// (0.45) contact won and lost, by kind
const BOOK_CT = { boardrip: 'Ripped a board away', armbar: 'Arm bars', rip: 'Rip throughs', handcheck: 'Hand checks', ride: 'Shoulder rides', chest: 'Chest-ups', bull: 'Ran through him', box: 'Box-outs', spin: 'Spun off a box', swim: 'Fought through on a cut', reroute: 'Rerouted a cutter', seal: 'Post seals', front: 'Fronted the post', scrum: 'Scrums' };
function bookContact(p, kind, win) { if (!bookOn(p)) return; const d = bookData().d, c = d.ct || (d.ct = { w: 0, l: 0, k: {} }); if (win) c.w++; else c.l++; const a = c.k[kind] || (c.k[kind] = [0, 0]); a[win ? 0 : 1]++; }
function bookPlay(p, k) { if (!bookOn(p)) return; const d = bookData().d; d.pl[k] = (d.pl[k] || 0) + 1; }
// after a game: totals, by mode, the log, highs
function bookGame(res, m, st) {
  const B = bookData(); if (!B || !res || !res.stats) return []; const s = res.stats, mk = st && st.crib ? 'home' : st && st.roof ? 'roof' : m.id, now = Date.now(), news = [];
  const add = (T) => { T.g = (T.g || 0) + 1; if (res.win) T.w = (T.w || 0) + 1; for (const k of BOOK_KEYS) T[k] = (T[k] || 0) + (s[k] | 0); };
  add(B.all); add(B.by[mk] || (B.by[mk] = {}));
  B.log.unshift({ t: now, m: mk, w: !!res.win, sc: res.score ? res.score.slice() : null, s: BOOK_KEYS.reduce((o, k) => (o[k] = s[k] | 0, o), {}), gr: res.grade || '' }); if (B.log.length > 40) B.log.length = 40;
  for (const k of ['pts', 'ast', 'reb', 'stl', 'blk', 'dunks', 'threes', 'ankles']) { const v = s[k] | 0; if (v > 0 && v > ((B.hi[k] && B.hi[k].v) || 0)) { if (B.hi[k]) news.push('CAREER HIGH: ' + v + ' ' + BOOK_N[k]); B.hi[k] = { v, t: now, m: mk }; } }
  save(); return news;
}
const BOOK_N = { pts: 'points', ast: 'assists', reb: 'rebounds', stl: 'steals', blk: 'blocks', dunks: 'dunks', threes: 'makes from deep', ankles: 'ankles' };
// the Block reads your book: the side you drive (10+ drives, 65%+ one way). +1 right, -1 left, 0 can't tell
function bookSide() { const V = typeof vipData === 'function' && vipData(); if (!V) return 0; const d = V.g.drv, n = d.L + d.R; if (n < 10) return 0; const r = d.R / n; return r >= 0.65 ? 1 : r <= 0.35 ? -1 : 0; }
const pct = (a, b) => b ? Math.round(a / b * 100) + '%' : '—', avg = (v, g) => g ? (v / g).toFixed(1) : '—';
function bookLine(T) { const g = T.g || 0; return `<td>${g}</td><td>${g ? (T.w || 0) + '-' + (g - (T.w || 0)) : '—'}</td><td>${avg(T.pts || 0, g)}</td><td>${avg(T.ast || 0, g)}</td><td>${avg(T.reb || 0, g)}</td><td>${avg(T.stl || 0, g)}</td><td>${avg(T.blk || 0, g)}</td><td>${pct(T.fgm || 0, T.fga || 0)}</td>`; }
function bar(n, v, of, col) { const w = of ? Math.round(v / of * 100) : 0; return `<div class="row" style="margin-top:4px"><div class="g" style="min-width:120px">${n}</div><div class="ab" style="flex:1"><i style="width:${w}%;background:${col || 'var(--heat)'}"></i></div><div class="av" style="width:auto">${of ? w + '%' : '—'}</div></div>`; }
function uiStatBook(tab) {
  S.bookSeen = 1; save(); const B = bookData(), V = vipData(), st = { tab: tab || 'pro' };
  openPanel(() => {
    const T = B.all, g = T.g || 0, b = V.g;
    let h = `<div class="ph"><h2>THE BOOK · ${esc(S.name || 'YOU')}</h2>${Btn('✕', uiClose, 'alt sm')}</div><div class="tabs">` + [['pro', 'PROFILE'], ['shoot', 'SHOOTING'], ['tend', 'TENDENCIES'], ['log', 'GAME LOG'], ['scout', 'SCOUTING']].map(([k, n]) => Btn(n, () => { st.tab = k; rerender(true); }, st.tab === k ? 'sel' : 'alt')).join('') + `</div><div class="pb">`;
    if (st.tab === 'pro') {
      h += `<div class="card sel"><h3>CAREER</h3><table><tr class="mu"><td>GP</td><td>W-L</td><td>PPG</td><td>APG</td><td>RPG</td><td>SPG</td><td>BPG</td><td>FG%</td></tr><tr>${bookLine(T)}</tr></table>`
        + `<p class="mu" style="margin-top:6px">${T.threes || 0} from deep · ${T.dunks || 0} dunks · ${T.ankles || 0} ankles · ${T.greens || 0} greens · trash talk landed ${T.talkUp || 0} of ${T.talk || 0}</p></div>`;
      h += `<div class="cat">BY MODE</div><div class="card"><table><tr class="mu"><td></td><td>GP</td><td>W-L</td><td>PPG</td><td>APG</td><td>RPG</td><td>SPG</td><td>BPG</td><td>FG%</td></tr>` + Object.keys(BOOK_MODE).filter(k => B.by[k]).map(k => `<tr><td>${BOOK_MODE[k]}</td>${bookLine(B.by[k])}</tr>`).join('') + `</table>${Object.keys(B.by).length ? '' : '<p class="mu">Play a game.</p>'}</div>`;
      h += `<div class="cat">CAREER HIGHS</div><div class="grid">` + Object.keys(BOOK_N).map(k => { const x = B.hi[k]; return `<div class="card"><h3>${x ? x.v : '—'} <span class="mu">${BOOK_N[k]}</span></h3><p class="mu">${x ? new Date(x.t).toLocaleDateString() + ' · ' + (BOOK_MODE[x.m] || '') : 'not yet'}</p></div>`; }).join('') + `</div>`;
    } else if (st.tab === 'shoot') {
      const tot = (b.sh.three || 0) + (b.sh.mid || 0) + (b.sh.fin || 0);
      h += `<div class="card"><h3>SHOT CHART <span class="mu">· ${tot} shots in games · green hot, red cold</span></h3>${vipChart(b)}</div>`;
      const row = (n, a) => `<tr><td>${n}</td><td>${a && a[1] ? a[0] + '/' + a[1] : '—'}</td><td>${a && a[1] ? pctOf(a) + '%' : ''}</td></tr>`, lay = Object.values(b.fin).reduce((t, a) => [t[0] + a[0], t[1] + a[1]], [0, 0]);
      h += `<div class="card"><h3>SPLITS</h3><table>${Object.keys(VIP_ZONES).map(k => row(VIP_ZONES[k], b.z[k])).join('')}</table></div><div class="card"><h3>BY LOOK</h3><table>${row('Catch and shoot', b.cs)}${row('Off the dribble', b.pu)}${row('Step-backs', b.sb)}${row('Fadeaways', b.fd)}${row('Floaters', b.fl)}${row('Open', b.op)}${row('Contested', b.ct)}${row('Layups', lay)}${row('Dunks', b.dunk)}</table></div>`;
    } else if (st.tab === 'tend') {
      const sh = b.sh, n = (sh.three || 0) + (sh.mid || 0) + (sh.fin || 0), dn = b.drv.L + b.drv.R, d = B.d, jt = d.jt[0] + d.jt[1] + d.jt[2], pl = d.pl, pn = (pl.iso || 0) + (pl.pnr || 0) + (pl.cut || 0);
      h += `<div class="card"><h3>OFFENSE · SHOT MIX</h3>${bar('Threes', sh.three || 0, n, '#33e0ff')}${bar('Mid-range', sh.mid || 0, n, '#f2c14e')}${bar('At the rim', sh.fin || 0, n, '#ff6a3d')}</div>`;
      h += `<div class="card"><h3>OFFENSE · HOW YOU GET THERE</h3>${bar('Drive right', b.drv.R, dn, '#7de3ff')}${bar('Drive left', b.drv.L, dn, '#7de3ff')}${bar('Catch and shoot', b.cs[1], b.cs[1] + b.pu[1], '#33ff88')}${bar('Off the dribble', b.pu[1], b.cs[1] + b.pu[1], '#33ff88')}`
        + `<p style="margin-top:6px">Moves: ${Object.entries(b.mv).sort((a, c) => c[1] - a[1]).slice(0, 5).map(([id, k]) => `<b>${esc((MOVE[id] && MOVE[id].n) || id)}</b> ×${k}`).join(' · ') || '<span class="mu">none yet</span>'}</p>`
        + `<p>Plays called: ${pn ? `ISO ${pl.iso || 0} · PICK & ROLL ${pl.pnr || 0} · CUTTER ${pl.cut || 0}` : '<span class="mu">none yet</span>'}</p></div>`;
      h += `<div class="card"><h3>DEFENSE</h3>${bar('Blocks on time', d.jt[0], jt, '#33e0ff')}${bar('Jumped early', d.jt[1], jt, '#ff9a3c')}${bar('Jumped late', d.jt[2], jt, '#ff4a5a')}${bar('Steal tries that hit', d.st[0], d.st[1], '#33ff88')}`
        + `<p style="margin-top:6px">${d.st[1]} steal tries · ${d.lj} lane jumps · ${T.blk || 0} blocks · ${T.chg || 0} charges taken · ${T.fouls || 0} fouls</p></div>`;
      { const c = d.ct || { w: 0, l: 0, k: {} }, n = c.w + c.l; h += `<div class="card"><h3>CONTACT</h3>${n ? bar('Won', c.w, n, '#33ff88') + Object.entries(c.k).sort((x, y) => (y[1][0] + y[1][1]) - (x[1][0] + x[1][1])).slice(0, 7).map(([k, v]) => bar(BOOK_CT[k] || k, v[0], v[0] + v[1], '#ffc531')).join('') + `<p class="mu" style="margin-top:6px">${c.w} won · ${c.l} lost. Each bar: how often you won that one.</p>` : '<p class="mu">Arm bars, hand checks, chest-ups, box-outs, post seals and scrums you win or lose show up here.</p>'}</div>`; }
    } else if (st.tab === 'log') {
      h += B.log.length ? `<div class="card"><table><tr class="mu"><td></td><td>MODE</td><td>SCORE</td><td>PTS</td><td>AST</td><td>REB</td><td>STL</td><td>BLK</td><td>FG</td><td>GR</td></tr>` + B.log.map(x => `<tr><td><b style="color:${x.w ? 'var(--go)' : 'var(--heat)'}">${x.w ? 'W' : 'L'}</b></td><td class="mu">${BOOK_MODE[x.m] || x.m}</td><td>${x.sc ? x.sc.join('-') : ''}</td><td>${x.s.pts}</td><td>${x.s.ast}</td><td>${x.s.reb}</td><td>${x.s.stl}</td><td>${x.s.blk}</td><td>${x.s.fgm}/${x.s.fga}</td><td>${x.gr}</td></tr>`).join('') + `</table></div><p class="mu">The last ${B.log.length} games.</p>` : `<p class="mu">No games yet.</p>`;
    } else {
      const side = bookSide();
      h += `<div class="card sel"><h3>SCOUTING REPORT</h3>${vipLines(b, S.name).map(l => `<p>“${esc(l)}”</p>`).join('')}</div>`;
      const d = B.d, jt = d.jt[0] + d.jt[1] + d.jt[2], L = [];
      if (jt >= 8) L.push(d.jt[1] > d.jt[0] && d.jt[1] >= d.jt[2] ? `You leave the floor early: ${pct(d.jt[1], jt)} of your block tries. A pump fake owns you.` : d.jt[2] > d.jt[0] ? `You are late to the ball: ${pct(d.jt[2], jt)} of your block tries. Get off the floor at the release.` : `Your timing is good: ${pct(d.jt[0], jt)} of block tries on time.`);
      if (d.st[1] >= 10) L.push(d.st[0] / d.st[1] < 0.15 ? `${d.st[1]} steal tries, ${d.st[0]} hit. You reach. Slide your feet.` : `Quick hands: ${d.st[0]} of ${d.st[1]} steal tries hit.`);
      { const c = d.ct, n = c ? c.w + c.l : 0; if (n >= 15) L.push(c.w / n >= 0.6 ? `You play through people: ${pct(c.w, n)} of the contact goes your way. They get chippy with you.` : c.w / n <= 0.4 ? `You get moved around: ${pct(c.l, n)} of the contact goes against you. Strength, or stay out of the traffic.` : `You hold your own in the contact: ${pct(c.w, n)}.`); }
      if (L.length) h += `<div class="card"><h3>ON DEFENSE</h3>${L.map(l => `<p>“${esc(l)}”</p>`).join('')}</div>`;
      h += `<div class="card"><h3>HOW THE BLOCK GUARDS YOU</h3><p>${side ? `The good defenders sit on your <b>${side > 0 ? 'right' : 'left'}</b> hand: you go that way ${pct(Math.max(vipData().g.drv.R, vipData().g.drv.L), vipData().g.drv.R + vipData().g.drv.L)} of the time. Go the other way and they are a step late.` : 'They cannot sit on either hand. Keep mixing it.'}</p><p class="mu">A defender who keeps seeing the same thing plays it: shooters get crowded, drivers get room, and your favourite side gets taken away.</p></div>`;
    }
    return h + `</div>`;
  });
}
