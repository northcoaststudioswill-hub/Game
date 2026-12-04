// Lighthouse: prototypes out of the pool, Library-first redesign, friends' ratings, play counts, share link, patch notes, achievements
const fs = require('fs'); const P = __dirname + '/app.html'; let s = fs.readFileSync(P, 'utf8');
const R = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) { console.error('ANCHOR x' + n + ': ' + a.slice(0, 90)); process.exit(1); } s = s.replace(a, () => b); };

// ---------- CSS
R('</style>', `
/* ---------- library (the landing view) ---------- */
.lib{padding-top:22px}
.libhd{display:flex;align-items:flex-end;gap:14px 24px;flex-wrap:wrap;margin-bottom:14px}
.libhd h1{font:800 clamp(30px,4.4vw,46px)/1 var(--display);letter-spacing:-.025em;margin:0}
.libhd p{margin:8px 0 0;color:var(--muted);font-size:14px}
.libhd .search{flex:1 1 280px;max-width:440px;margin-left:auto;display:block}
.libhd .search input{padding:12px 16px 12px 40px;font-size:15px}
.libbar{position:sticky;top:calc(env(safe-area-inset-top,0px) + var(--toph,61px));z-index:12;background:color-mix(in srgb,var(--bg) 92%,transparent);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);margin:0 -16px;padding:10px 16px;border-bottom:1px solid var(--line)}
.chips2{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:2px 0;scroll-snap-type:x proximity}
.chips2::-webkit-scrollbar{display:none}
.chips2 .pill{flex:none;scroll-snap-align:start;padding:8px 14px}
.chips2 .pill small{font:700 11px var(--body);opacity:.7;margin-left:2px}
.chips2 .sep{flex:none;width:1px;background:var(--line);margin:4px 2px}
.pill.proto[aria-pressed="false"]{border-style:dashed}
.tools{display:flex;gap:8px;align-items:center;margin-top:8px;flex-wrap:wrap}
.tools label{display:inline-flex;align-items:center;gap:6px;font:600 12.5px var(--body);color:var(--muted)}
.tools select{font:600 13px var(--body);color:var(--fg);background:var(--card);border:1px solid var(--line);border-radius:999px;padding:7px 30px 7px 12px;appearance:none;-webkit-appearance:none;background-image:linear-gradient(45deg,transparent 50%,var(--muted) 50%),linear-gradient(135deg,var(--muted) 50%,transparent 50%);background-position:calc(100% - 15px) 50%,calc(100% - 10px) 50%;background-size:5px 5px;background-repeat:no-repeat;cursor:pointer}
.tools .count{margin-left:auto;font-size:13px;color:var(--muted)}
.ggrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(212px,1fr));gap:18px 16px}
.gt{display:flex;flex-direction:column;gap:9px;border:0;background:none;padding:0;text-align:left;cursor:pointer;color:var(--fg);min-width:0;border-radius:16px}
.gt:focus-visible{outline:3px solid var(--focus);outline-offset:4px}
.gt .tc{position:relative;aspect-ratio:16/10;border-radius:16px;overflow:hidden;background:var(--bg-2);box-shadow:var(--shadow);transition:transform .18s,box-shadow .18s}
.gt:hover .tc{transform:translateY(-3px);box-shadow:0 0 0 2px var(--beam),var(--shadow)}
.gt .tc img{width:100%;height:100%;object-fit:cover;display:block}
.gt .tc::after{content:"";position:absolute;inset:auto 0 0;height:46%;background:linear-gradient(0deg,rgba(6,8,12,.72),transparent);pointer-events:none}
.gt .tr{position:absolute;left:8px;top:8px;font:800 14px/1 var(--display);background:rgba(10,12,18,.84);color:#fff;border-radius:10px;padding:6px 8px;font-variant-numeric:tabular-nums;z-index:1}
.gt .tr.gold{background:#d4a200;color:#1d1200}.gt .tr.silver{background:#c9ced8;color:#111725}.gt .tr.bronze{background:#c0753a;color:#fff}
.gt .tr.pr{background:repeating-linear-gradient(-45deg,#1d2433 0 6px,#2a3346 6px 12px);font-size:11px;letter-spacing:.08em}
.gt .tr.pr ~ .tf{top:auto;bottom:30px}
.gt .tf{position:absolute;right:8px;top:8px;z-index:1;font:700 11px var(--body);background:var(--beam);color:var(--beam-ink);border-radius:999px;padding:4px 9px}
.gt .tpct{position:absolute;left:10px;right:10px;bottom:9px;z-index:1;display:flex;align-items:center;gap:8px;color:#fff;font:700 12px var(--display);font-variant-numeric:tabular-nums}
.gt .tpct .bar{flex:1;height:5px;border-radius:99px;background:rgba(255,255,255,.28);overflow:hidden}
.gt .tpct .bar i{display:block;height:100%;background:var(--beam-2);border-radius:99px}
.gt .tt{font:700 16px/1.2 var(--display);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:0 2px}
.gt .th{font-size:13px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:-5px;padding:0 2px}
.gt .tm{display:flex;flex-wrap:wrap;gap:4px 10px;font:600 12px var(--body);color:var(--muted);padding:0 2px;margin-top:-3px}
.gt .tm .fr{color:var(--fg)}
.gt .tm .fr b{color:var(--beam)}
.gt .tm .ok{color:var(--ok)}
.libsec{padding-top:30px}
.libsec .sh{margin-bottom:6px}
.libsec .lede{margin:0 0 14px;color:var(--muted);font-size:14px;max-width:70ch}
.protos{background:repeating-linear-gradient(-45deg,transparent 0 14px,color-mix(in srgb,var(--line) 35%,transparent) 14px 15px),var(--bg-2);border:1px dashed var(--line);border-radius:22px;padding:18px 18px 8px}
.protos .row{grid-auto-columns:minmax(200px,230px)}
.cols{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px}
.col{display:grid;grid-template-columns:96px minmax(0,1fr);gap:12px;align-items:center;border:1px solid var(--line);background:var(--card);border-radius:18px;padding:10px;cursor:pointer;text-align:left;color:var(--fg)}
.col:hover,.col:focus-visible{border-color:var(--beam)}
.col .stack{position:relative;height:60px}
.col .stack img{position:absolute;width:72px;aspect-ratio:16/10;object-fit:cover;border-radius:9px;box-shadow:0 2px 8px rgba(0,0,0,.25);border:2px solid var(--card)}
.col .stack img:nth-child(1){left:0;top:12px;transform:rotate(-6deg)}.col .stack img:nth-child(2){left:12px;top:6px;transform:rotate(2deg)}.col .stack img:nth-child(3){left:24px;top:0;transform:rotate(7deg)}
.col b{display:block;font:700 15px/1.2 var(--display)}
.col span{display:block;font-size:12.5px;color:var(--muted)}
.backto{display:inline-flex;align-items:center;gap:6px;border:0;background:none;color:var(--beam);font:700 14px var(--body);cursor:pointer;padding:6px 0}
@media (max-width:760px){
  .lib{padding-top:14px}
  .libhd{margin-bottom:10px}
  .libhd .search{flex-basis:100%;max-width:none;margin:0}
  .libbar{top:0}
  .ggrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:16px 12px}
  .gt .tt{font-size:14.5px}.gt .th{display:none}.gt .tm{font-size:11.5px}
  .gt .tc{border-radius:13px}
  .tools select{padding:6px 26px 6px 10px;font-size:12.5px}
  .tools{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;gap:10px}.tools label{flex:none}.tools .count{flex:none;margin-left:auto}
  .gt .tf{top:auto;bottom:30px;font-size:10px;padding:3px 7px}
  .protos{padding:14px 12px 4px;border-radius:18px}
  .protos .row{grid-auto-columns:minmax(150px,170px)}
  .topin{padding-block:8px;min-height:0}
  .tacts{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin:0 -16px;padding:0 16px 2px}
  .tacts .ibtn{height:36px;padding:0 11px;font-size:13px}
}
/* friends' ratings, share, achievements, patch notes */
.frbox .big b{color:var(--fg)}
.dist{display:grid;grid-template-columns:auto 1fr auto;gap:4px 8px;align-items:center;margin-top:10px;font-size:12px;color:var(--muted)}
.dist i{display:block;height:6px;border-radius:99px;background:var(--bg-2);overflow:hidden}
.dist i s{display:block;height:100%;background:var(--beam);text-decoration:none}
.patch{border:1px solid color-mix(in srgb,var(--beam) 45%,var(--line));background:color-mix(in srgb,var(--beam-soft) 70%,var(--card));border-radius:16px;padding:14px 16px;margin-bottom:16px}
.patch b{font:700 16px var(--display)}
.patch small{display:block;color:var(--muted);font-size:12.5px;margin-top:2px}
.patch ul{margin:10px 0 0;padding-left:20px}
.patch li{margin:4px 0}
.pnotes{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}
.pnote{display:grid;grid-template-columns:84px minmax(0,1fr);gap:12px;text-align:left;border:1px solid var(--line);background:var(--card);border-radius:16px;padding:12px;cursor:pointer;color:var(--fg)}
.pnote:hover,.pnote:focus-visible{border-color:var(--beam)}
.pnote img{width:84px;aspect-ratio:16/10;object-fit:cover;border-radius:10px}
.pnote b{display:block;font:700 14.5px/1.25 var(--display)}
.pnote em{display:block;font-style:normal;font-size:12px;color:var(--beam);font-weight:700;margin:2px 0 4px}
.pnote ul{margin:0;padding-left:16px;font-size:13px;color:var(--muted)}
.share{display:flex;gap:8px;margin-top:12px}
.share input{flex:1;min-width:0;border:1px solid var(--line);background:var(--bg-2);color:var(--fg);border-radius:12px;padding:11px 12px;font:13px var(--body)}
.achs{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px;margin-top:14px}
.ach{display:grid;grid-template-columns:44px minmax(0,1fr);gap:10px;align-items:center;border:1px solid var(--line);border-radius:14px;padding:10px;background:var(--card)}
.ach .ai{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;font-size:22px;background:var(--bg-2)}
.ach.got .ai{background:linear-gradient(135deg,var(--beam),var(--beam-2))}
.ach:not(.got){opacity:.62}
.ach:not(.got) .ai{filter:grayscale(1)}
.ach b{display:block;font:700 14px/1.2 var(--display)}
.ach span{display:block;font-size:12px;color:var(--muted)}
.achbar{display:flex;align-items:center;gap:10px;margin-top:8px}
.achbar .bar{flex:1;height:8px;border-radius:99px;background:var(--bg-2);overflow:hidden;border:1px solid var(--line)}
.achbar .bar i{display:block;height:100%;background:linear-gradient(90deg,var(--beam),var(--beam-2))}
.toast.ach2{border:2px solid var(--beam)}
.whoach{margin:18px auto 0}
@media (max-width:760px){.achs{grid-template-columns:1fr 1fr;gap:8px}.ach{grid-template-columns:34px minmax(0,1fr);gap:8px;padding:8px}.ach .ai{width:34px;height:34px;font-size:18px;border-radius:10px}.ach b{font-size:13px}.ach span{font-size:11px}}
</style>`);

// ---------- markup: Library first; "Home" becomes For you; new layers; notes.js
R(`      <button class="tab" data-view="home" type="button">Home</button>
      <button class="tab" data-view="library" type="button">Library</button>`, `      <button class="tab" data-view="library" type="button">Library</button>
      <button class="tab" data-view="home" type="button">For you</button>`);
R(`  <button data-view="home" type="button"><svg class="i"><use href="#i-home"/></svg>Home</button>
  <button data-view="library" type="button"><svg class="i"><use href="#i-lib"/></svg>Library</button>`, `  <button data-view="library" type="button"><svg class="i"><use href="#i-lib"/></svg>Library</button>
  <button data-view="home" type="button"><svg class="i"><use href="#i-home"/></svg>For you</button>`);
R(`<div class="layer" id="help" hidden`, `<div class="layer" id="ach" hidden role="dialog" aria-modal="true" aria-labelledby="a-title"><div class="lpage" id="a-body"></div></div>
<div class="layer" id="sharel" hidden role="dialog" aria-modal="true" aria-labelledby="sh-title"><div class="lpage notice" id="sh-body"></div></div>
<div class="layer" id="help" hidden`);
R(`<script src="lineup.js"></script>`, `<script src="lineup.js"></script>
<script src="notes.js"></script>`);

// ---------- prototypes out of the normal pool
R(`  const cover = g => (F.coverData && F.coverData[g.cover]) || 'covers/' + g.cover + '.jpg';
  const opensTab`, `  const cover = g => (F.coverData && F.coverData[g.cover]) || 'covers/' + g.cover + '.jpg';
  const proto = g => !!g.prototype;
  const PATCH = window.PATCH || {};
  const LINK = 'https://claude.ai/artifact/TDniSnTZTTbjNQRCDrCFYX';
  const badge = g => proto(g) ? 'PROTOTYPE' : g.kind === 'guide' ? 'GUIDE' : g.genre === 'concept' ? 'CONCEPT' : g.genre === 'extra' ? 'EXTRA' : 'INSPO';
  const unranked = g => proto(g) ? 'Prototype (not ranked)' : g.genre === 'concept' ? 'Concept (not ranked)' : g.genre === 'extra' ? 'Extra (not ranked)' : 'Inspo (not ranked)';
  const opensTab`);
R(`let view = 'home', genre`, `let view = 'library', genre`);
R(`function computeOverall() { overall = {}; visible().filter(g => g.genre !== 'inspo' && g.genre !== 'concept' && g.kind !== 'guide')`, `function computeOverall() { overall = {}; visible().filter(g => g.genre !== 'inspo' && g.genre !== 'concept' && g.genre !== 'extra' && g.kind !== 'guide' && !proto(g))`);
R(`const pickable = g => !['concept', 'extra', 'inspo'].includes(g.genre) && g.kind !== 'guide';`, `const pickable = g => !['concept', 'extra', 'inspo'].includes(g.genre) && g.kind !== 'guide' && !proto(g);`);
R(`const ranked = g => !['concept', 'extra', 'inspo'].includes(g.genre) && g.kind !== 'guide';`, `const ranked = g => !['concept', 'extra', 'inspo'].includes(g.genre) && g.kind !== 'guide' && !proto(g);`);
R(`b.setAttribute('aria-label', (n ? '#' + n + ' ' : (g.genre === 'concept' ? 'Concept: ' : 'Inspo: ')) + g.title + ', ' + g.pct + '% done');`, `b.setAttribute('aria-label', (n ? '#' + n + ' ' : badge(g).toLowerCase() + ': ') + g.title + ', ' + g.pct + '% done');`);
R(`if (n) r.append('#' + n, el('small', null, 'OF ' + total())); else r.append(g.kind === 'guide' ? 'GUIDE' : g.genre === 'concept' ? 'CONCEPT' : 'INSPO'); cv.append(r);`, `if (n) r.append('#' + n, el('small', null, 'OF ' + total())); else r.append(badge(g)); cv.append(r);`);
R(`const tops = visible().filter(g => g.top).sort(byRank);`, `const tops = visible().filter(g => g.top && !proto(g)).sort(byRank);`);
R(`const fresh = visible().filter(g => daysAgo(g.updated) <= 1 && g.hist.length)`, `const fresh = visible().filter(g => daysAgo(g.updated) <= 1 && g.hist.length && !proto(g))`);
R(`list: visible().filter(g => inGenre(g, gid) && g.kind !== 'guide' && !BEHIND.includes(g.genre)).sort(byRank)`, `list: visible().filter(g => inGenre(g, gid) && g.kind !== 'guide' && !BEHIND.includes(g.genre) && !proto(g)).sort(byRank)`);
R(`const random = () => { const pool = visible().filter(g => g.access !== 'private' && g.genre !== 'inspo' && g.genre !== 'extra' && g.genre !== 'concept' && g.kind !== 'guide'); if (!pool.length) return; openGame(pool[Math.floor(Math.random() * pool.length)]); toast('Surprise pick'); };`,
  `const random = () => { const pool = visible().filter(g => g.access !== 'private' && g.genre !== 'inspo' && g.genre !== 'extra' && g.genre !== 'concept' && g.kind !== 'guide' && !proto(g)); if (!pool.length) return; openGame(pool[Math.floor(Math.random() * pool.length)]); toast('Surprise pick'); bump('surprise'); };`);
R(`pt.append(el('div', 'eyebrow', (overall[g.id] ? '#' + overall[g.id] + ' of ' + total() : g.genre === 'concept' ? 'Concept' : 'Inspo') + ' · '`, `pt.append(el('div', 'eyebrow', (overall[g.id] ? '#' + overall[g.id] + ' of ' + total() : badge(g).charAt(0) + badge(g).slice(1).toLowerCase()) + ' · '`);
R(`add('Rank', overall[g.id] ? '#' + overall[g.id] + ' of ' + total() : g.genre === 'concept' ? 'Concept (not ranked)' : 'Inspo (not ranked)');`, `add('Rank', overall[g.id] ? '#' + overall[g.id] + ' of ' + total() : unranked(g));`);
R(`b.append(el('div', 'lg', 'Not ranked: concepts, extras, inspo and guides'));`, `b.append(el('div', 'lg', 'Not ranked: prototypes, concepts, extras, inspo and guides'));`);
R(`row.append(cb, el('span', 'n', ''), el('span', null, g.title), el('span', 'acc', GNAME[g.genre] || '')); b.append(row); }`, `row.append(cb, el('span', 'n', ''), el('span', null, g.title), el('span', 'acc', proto(g) ? 'Prototype' : (GNAME[g.genre] || ''))); b.append(row); }`);

// ---------- landing view is the Library
R(`if (push) { try { history.replaceState(null, '', v === 'home' ? location.pathname`, `if (push) { try { history.replaceState(null, '', v === 'library' ? location.pathname`);
R(`$('b-home').onclick = () => go('home');`, `$('b-home').onclick = () => go('library');`);
R(`history.replaceState(null, '', view === 'home' ? location.pathname`, `history.replaceState(null, '', view === 'library' ? location.pathname`);
R(`else if (current) goHome(); else if (view !== 'home') go('home');`, `else if (current) goHome(); else if (view !== 'library') go('library');`);
R(`const VIEWS = ['home', 'library', 'new', 'how'];`, `const VIEWS = ['library', 'home', 'new', 'how'];`);
R(`if (VIEWS.includes(h0)) go(h0, false); else go('home', false);`, `if (VIEWS.includes(h0)) go(h0, false); else go('library', false);`);

// ---------- the new Library
const a = s.indexOf('  function renderLibrary(main) {'), b2 = s.indexOf('  // what\'s new');
if (a < 0 || b2 < a) { console.error('library block'); process.exit(1); }
s = s.slice(0, a) + fs.readFileSync(__dirname + '/lib4.js', 'utf8') + '\n' + s.slice(b2);

// ---------- friends' ratings + plays + achievements hooks
R(`function setStars(id, n) { const r = getR(); if (n) r[id] = { s: n, t: Date.now() }; else delete r[id]; store.set('ratings', r); }`,
  `function setStars(id, n) { const r = getR(); if (n) r[id] = { s: n, t: Date.now() }; else delete r[id]; store.set('ratings', r); pushRating(id, n); checkAch(); }`);
R(`function remember(g) { const r = store.get('recent', []).filter(x => x.id !== g.id); r.unshift({ id: g.id, t: Date.now() }); store.set('recent', r.slice(0, 12)); }`,
  `function remember(g) { const r = store.get('recent', []).filter(x => x.id !== g.id); r.unshift({ id: g.id, t: Date.now() }); store.set('recent', r.slice(0, 12)); countPlay(g); }`);
R(`  let dirty = false;
  // ---------- shared bits`, fs.readFileSync(__dirname + '/social4.js', 'utf8') + `
  let dirty = false;
  // ---------- shared bits`);

// game page: friends' ratings box, share button, patch notes above the dev log
R(`    if (g.guide2) { const t = el('a', 'ghost', 'Play sheet ↗');`, `    { const t = el('button', 'ghost', 'Share'); t.type = 'button'; t.prepend(ico('share')); t.onclick = () => shareGame(g); acts.append(t); }
    if (g.guide2) { const t = el('a', 'ghost', 'Play sheet ↗');`);
R(`    const up = []; if (g.hist.length) {`, `    const up = []; if (PATCH[g.id]) up.push(patchBox(g));
    if (g.hist.length) {`);
R(`const hh0 = el('h3', null, 'Latest update · ' + dayName(d0)); hh0.style.marginTop = '0';`, `const hh0 = el('h3', null, 'Latest update · ' + dayName(d0)); hh0.style.marginTop = up.length ? '18px' : '0';`);
R(`    side.append(sc);
    const ib = el('div', 'sbox');`, `    side.append(sc);
    side.append(friendsBox(g));
    const ib = el('div', 'sbox');`);
// What's new: patch notes first
R(`    const feed = el('div', 'feed'); s.append(feed); wrap.append(s);`, `    const pn = Object.entries(PATCH).filter(([id, p]) => byId[id] && on.has(id) && daysAgo(p.d) <= 7).sort((a, b) => b[1].d.localeCompare(a[1].d) || byId[a[0]].order - byId[b[0]].order);
    if (pn.length) { const ps = el('section', 'section'); const ph2 = el('div', 'sh'); ph2.append(el('h2', null, 'Patch notes'), el('span', null, 'what changed for players, in plain words')); const grid = el('div', 'pnotes');
      pn.forEach(([id, p]) => { const g = byId[id]; const it = el('button', 'pnote'); it.type = 'button'; it.dataset.id = id; const img = el('img'); img.src = cover(g); img.alt = ''; img.loading = 'lazy'; const t = el('div'); t.append(el('b', null, g.title), el('em', null, p.title + ' · ' + dayName(p.d))); const ul = el('ul'); p.items.slice(0, 3).forEach(m => ul.append(el('li', null, m))); t.append(ul); it.append(img, t); it.onclick = () => openGame(g, 'updates'); grid.append(it); });
      ps.append(ph2, grid); wrap.append(ps); h.querySelector('h2').textContent = 'Dev log'; h.querySelector('span').textContent = 'every change the team logged this week, newest first'; }
    const feed = el('div', 'feed'); s.append(feed); wrap.append(s);`);
// For you: achievements strip
R(`    renderPairs(wrap);
  }`, `    wrap.append(achStrip());
    renderPairs(wrap);
  }`);
// Who's playing: achievements button
R(`    foot.append(mg, bring); b.append(foot);`, `    const ab = el('button', 'ghost', '🏆 ' + me.name + "'s achievements · " + achCount() + '/' + ACH.length); ab.type = 'button'; ab.onclick = () => { closeWho(); openAch(); };
    foot.prepend(ab); foot.append(mg, bring); b.append(foot);`);
// layers + owner plays in Lineup
R(`const LAYERS = [['lb', 'lb'],`, `const LAYERS = [['lb', 'lb'], ['sharel', 'sh-body'], ['ach', 'a-body'],`);
R(`        row.append(up, dn, num, img, name, pc, onl);`, `        row.append(up, dn, num, img, name, pc, onl);
        if (playsAll[id]) { const pl = el('span', 'acc', '▶ ' + playsAll[id]); pl.title = 'Plays counted'; row.append(pl); }`);
R(`    b.append(el('p', 'last', 'Only you see this. Reorder`, `    b.append(playsNote());
    b.append(el('p', 'last', 'Only you see this. Reorder`);
// start: db listeners for ratings and plays; day visits
R(`    if (db) db.doc('config/lineup').onSnapshot(snap => {`, `    startSocial(u);
    if (db) db.doc('config/lineup').onSnapshot(snap => {`);
R(`  if (store.get('seenNew', '') !== TODAY) $('newdot').hidden = false;`, `  if (store.get('seenNew', '') !== TODAY) $('newdot').hidden = false;
  visitDay();`);
// a share icon
R(`  <symbol id="i-mute"`, `  <symbol id="i-share" viewBox="0 0 24 24"><path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></symbol>
  <symbol id="i-mute"`);
fs.writeFileSync(P, s); console.log('ok', s.length);
