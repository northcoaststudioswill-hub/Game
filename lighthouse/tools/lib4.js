  // library: the landing view. Every ranked game as a cover grid; prototypes and collections below, kept out of the main pool
  function tile(g) {
    const n = overall[g.id];
    const b = el('button', 'gt'); b.type = 'button'; b.dataset.id = g.id;
    const fr = friendsAvg(g.id);
    b.setAttribute('aria-label', (n ? '#' + n + ' ' : badge(g).toLowerCase() + ': ') + g.title + ', ' + g.pct + '% done' + (fr ? ', friends rate it ' + fr.avg.toFixed(1) + ' of 5' : ''));
    const tc = el('div', 'tc'); const img = el('img'); img.src = cover(g); img.alt = ''; img.loading = 'lazy'; tc.append(img);
    const r = el('span', 'tr' + (n === 1 ? ' gold' : n === 2 ? ' silver' : n === 3 ? ' bronze' : '') + (proto(g) ? ' pr' : '')); r.textContent = n ? '#' + n : badge(g); tc.append(r);
    if (daysAgo(g.updated) <= 1) tc.append(el('span', 'tf', daysAgo(g.updated) === 0 ? 'Updated today' : 'Updated yesterday'));
    else if (g.access === 'private') tc.append(el('span', 'tf', 'Private page'));
    if (g.kind !== 'guide') { const pc = el('span', 'tpct'); const bar = el('span', 'bar'); const i = el('i'); i.style.width = g.pct + '%'; bar.append(i); pc.append(bar, g.pct + '%'); tc.append(pc); }
    b.append(tc, el('span', 'tt', g.title), el('span', 'th', g.hook || g.tagline));
    const tm = el('span', 'tm');
    if (g.kind === 'guide') tm.append(el('span', null, '📖 How-to-play guide'));
    else {
      if (fr) { const x = el('span', 'fr'); x.append(el('b', null, '★ ' + fr.avg.toFixed(1)), ' · ' + fr.n + (fr.n === 1 ? ' rating' : ' ratings')); tm.append(x); }
      else if (myStars(g.id)) tm.append(el('span', 'fr', 'You: ' + '★'.repeat(myStars(g.id))));
      const plays = INPUTS.filter(([id]) => g.inputs[id]).map(([id]) => id === 'couch' ? (g.inputs.couch === 'great' ? 'Couch ✓' : 'Couch') : SHORT[id]);
      if (plays.length) tm.append(el('span', null, plays.join(' · ')));
      if (opensTab(g)) tm.append(el('span', null, g.page ? '↗ Own page' : '↗ Own tab'));
    }
    b.append(tm);
    b.onclick = () => g.kind === 'guide' ? launch(g) : openGame(g);
    return b;
  }
  function renderLibrary(main) {
    const wrap = el('div', 'max gut lib'); main.append(wrap);
    const run = el('div', 'running'); run.id = 'running'; run.hidden = true; wrap.append(run);
    const vis = visible(), protos = vis.filter(proto).sort(byRank);
    const isCol = id => BEHIND.includes(id);
    const core = vis.filter(g => !proto(g) && !(isCol(g.genre) && !ranked(g)));
    if (genre === 'proto' && !protos.length) genre = 'all';
    // header
    const hd = el('div', 'libhd'); const ht = el('div'); const h1 = el('h1', null, 'Library'); ht.append(h1);
    const rated = Object.keys(friendsAgg).filter(id => byId[id] && on.has(id)).length;
    ht.append(el('p', null, total() + ' games, ranked by the studio · ' + protos.length + ' prototypes' + (rated ? ' · friends have rated ' + rated : '')));
    const lab = el('label', 'search'); lab.append(ico('search')); const qi = el('input'); qi.id = 'q2'; qi.type = 'search'; qi.placeholder = 'Search games, characters, anything'; qi.setAttribute('aria-label', 'Search games'); qi.value = q; qi.autocomplete = 'off'; lab.append(qi);
    hd.append(ht, lab); wrap.append(hd);
    qi.addEventListener('input', () => { q = qi.value; $('q').value = q; drawGrid(); });
    // sticky filter bar: one scrolling row of categories, then plays-on and sort
    const bar = el('div', 'libbar'); const chips = el('div', 'chips2'); chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'Category');
    const chip = (id, label, n, cls) => { const c = el('button', 'pill' + (cls ? ' ' + cls : '')); c.type = 'button'; c.setAttribute('aria-pressed', String(genre === id)); c.append(label); if (n != null) c.append(el('small', null, String(n))); c.onclick = () => { genre = id; store.set('genre', id); blip('move'); paintChips(); drawGrid(); }; chips.append(c); return c; };
    const paintChips = () => chips.querySelectorAll('.pill').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.g === genre)));
    const cnt = id => core.filter(g => inGenre(g, id) && g.kind !== 'guide').length;
    chip('all', 'All games', core.filter(g => g.kind !== 'guide').length).dataset.g = 'all';
    GEN.filter(([id]) => !isCol(id)).forEach(([id, l]) => { const n = cnt(id); if (n) chip(id, l, n).dataset.g = id; });
    if (protos.length) { chips.append(el('span', 'sep')); chip('proto', 'Prototypes', protos.length, 'proto').dataset.g = 'proto'; }
    const colIds = BEHIND.filter(id => vis.some(g => inGenre(g, id)));
    if (isCol(genre)) chip(genre, GNAME[genre], vis.filter(g => inGenre(g, genre)).length).dataset.g = genre;
    bar.append(chips);
    const tools = el('div', 'tools');
    const sel = (label, items, cur, set) => { const l = el('label'); l.append(label); const s2 = el('select'); items.forEach(([v, t]) => { const o = el('option', null, t); o.value = v; if (v === cur) o.selected = true; s2.append(o); }); s2.onchange = () => { set(s2.value); blip('move'); drawGrid(); }; l.append(s2); tools.append(l); return s2; };
    sel('Plays on', [['any', 'Anything'], ...INPUTS.map(([id, l]) => [id, l]), ['tested', 'Couch-tested ✓']], input, v => { input = v; store.set('input', v); });
    const sorts = [['rank', 'Studio ranking'], ['friends', "Friends' favorites"], ['mine', 'Your ratings'], ['pct', 'Most finished'], ['new', 'Recently updated'], ['az', 'A to Z']];
    if (owner && Object.keys(playsAll).length) sorts.push(['plays', 'Most played']);
    if (!sorts.some(x => x[0] === sort)) sort = 'rank';
    sel('Sort', sorts, sort, v => { sort = v; store.set('sort', v); });
    const count = el('span', 'count'); count.setAttribute('role', 'status'); tools.append(count);
    bar.append(tools); wrap.append(bar);
    const out = el('div'); wrap.append(out);
    const hay = g => (g.title + ' ' + g.tagline + ' ' + g.hook + ' ' + g.desc + ' ' + g.tags.join(' ') + ' ' + [g.genre, ...(g.also || [])].map(x => GNAME[x]).join(' ') + (proto(g) ? ' prototype' : '') + ' ' + JSON.stringify(g.c)).toLowerCase();
    const okInput = g => input === 'any' || (input === 'tested' ? g.inputs.couch === 'great' : g.inputs[input]);
    const order = (a, b) => (input === 'any' || input === 'tested' ? 0 : (a.inputs[input] === 'great' ? 0 : 1) - (b.inputs[input] === 'great' ? 0 : 1)) || sorter[sort](a, b);
    const gridOf = list => { const gr = el('div', 'ggrid'); list.forEach(g => gr.append(tile(g))); return gr; };
    const sec = (title, note, kids, cls) => { const x = el('section', 'libsec' + (cls ? ' ' + cls : '')); const h = el('div', 'sh'); h.append(el('h2', null, title)); if (note) h.append(el('span', null, note)); x.append(h); kids.forEach(k => k && x.append(k)); return x; };
    function protoShelf(list, title) {
      const box = el('div', 'protos'); box.append(el('p', 'lede', 'Early builds the studio is still figuring out. They are kept out of the ranking, Top picks and Surprise me. Expect rough edges, and tell the studio what you think.'));
      const row = el('div', 'row'); list.forEach(g => row.append(tile(g))); box.append(row);
      return sec(title, list.length + (list.length === 1 ? ' prototype' : ' prototypes'), [box]);
    }
    function drawGrid() {
      out.textContent = '';
      const term = q.trim().toLowerCase();
      if (term) {
        const list = vis.filter(g => okInput(g) && hay(g).includes(term)).sort(order);
        count.textContent = list.length + (list.length === 1 ? ' result' : ' results');
        out.append(list.length ? sec('Results for "' + q.trim() + '"', null, [gridOf(list)]) : el('p', 'empty', 'Nothing matches that. Try another word.'));
        return;
      }
      if (genre === 'proto') {
        const list = protos.filter(okInput).sort(order); count.textContent = list.length + ' prototypes';
        out.append(sec('Prototypes', null, [el('p', 'lede', 'Early builds the studio is still figuring out. They are kept out of the ranking, Top picks and Surprise me. Expect rough edges.'), list.length ? gridOf(list) : el('p', 'empty', 'No prototypes match that filter.')]));
        return;
      }
      if (isCol(genre)) {
        const list = vis.filter(g => inGenre(g, genre) && okInput(g)).sort(order); count.textContent = list.length + (list.length === 1 ? ' game' : ' games');
        const back = el('button', 'backto', '‹ All games'); back.type = 'button'; back.onclick = () => { genre = 'all'; store.set('genre', 'all'); render(); };
        out.append(back, sec(GNAME[genre], 'a collection', [list.length ? gridOf(list) : el('p', 'empty', 'Nothing here matches that filter.')]));
        return;
      }
      const list = core.filter(g => (genre === 'all' || inGenre(g, genre)) && okInput(g)).sort(order);
      const ng = list.filter(g => g.kind !== 'guide').length; count.textContent = ng + (ng === 1 ? ' game' : ' games') + (input !== 'any' ? ' · ' + (input === 'tested' ? 'couch-tested' : INPUTS.find(x => x[0] === input)[1]) : '');
      out.append(list.length ? gridOf(list) : el('p', 'empty', 'Nothing matches that. Try another filter.'));
      const pl = protos.filter(g => (genre === 'all' || inGenre(g, genre)) && okInput(g));
      if (pl.length) out.append(protoShelf(pl, genre === 'all' ? 'Prototypes' : 'Prototypes in ' + GNAME[genre]));
      if (genre === 'all' && colIds.length) {
        const cols = el('div', 'cols'); cols.id = 'collections';
        colIds.forEach(id => { const list2 = vis.filter(g => inGenre(g, id)).sort(byRank); const c = el('button', 'col'); c.type = 'button'; const st = el('div', 'stack'); list2.slice(0, 3).forEach(g => { const im = el('img'); im.src = cover(g); im.alt = ''; im.loading = 'lazy'; st.append(im); }); const t = el('div'); t.append(el('b', null, GNAME[id]), el('span', null, list2.length + (list2.length === 1 ? ' game' : ' games'))); c.append(st, t); c.onclick = () => { genre = id; store.set('genre', id); render(); window.scrollTo({ top: 0, behavior: 'auto' }); }; cols.append(c); });
        out.append(sec('Collections', 'the Sprouts world, concepts, extras and inspo', [cols]));
      }
    }
    drawGrid();
  }
