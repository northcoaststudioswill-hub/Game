  // ---------- friends' ratings and play counts (the page's shared database), share links, patch notes, achievements
  // ratings/<viewer id> = { p: { <player id>: { <game id>: stars, 0 = cleared } } }; everyone reads, each viewer writes their own
  // plays/<viewer id>   = { d: { <device id>: { <game id>: count } } }; each viewer writes their own, only the owner reads them
  let friendsAgg = {}, playsAll = {}, myUid = null, canShare = null;
  const devId = (() => { let d = raw.get('lh-dev', ''); if (!d) { d = 'd' + Math.random().toString(36).slice(2, 10); raw.set('lh-dev', d); } return d; })();
  const friendsAvg = id => { const a = friendsAgg[id]; return a && a.n ? { avg: a.sum / a.n, n: a.n, dist: a.dist } : null; };
  sorter.friends = (a, b) => { const x = friendsAvg(a.id), y = friendsAvg(b.id); return (y ? y.avg : 0) - (x ? x.avg : 0) || (y ? y.n : 0) - (x ? x.n : 0) || byRank(a, b); };
  sorter.plays = (a, b) => (playsAll[b.id] || 0) - (playsAll[a.id] || 0) || byRank(a, b);
  // one write at a time per document, coalesced
  function writer(path) {
    let busy = false, next = null, timer = null;
    const flush = async () => { if (busy || !next || !db || !myUid) return; const data = next; next = null; busy = true;
      try { try { await db.doc(path()).update(data); } catch (e) { if (e && e.code === 'invalid_argument') await db.doc(path()).set(data); else throw e; } canShare = true; }
      catch (e) { if (e && (e.code === 'permission_denied' || e.code === 'not_granted')) canShare = false; }
      finally { busy = false; if (next) flush(); } };
    return data => { next = data; clearTimeout(timer); timer = setTimeout(flush, 900); };
  }
  const rateW = writer(() => 'ratings/' + myUid), playW = writer(() => 'plays/' + myUid);
  function myRatingMap() { const r = getR(), m = {}; G.forEach(g => { if (pickable(g) || proto(g)) m[g.id] = (r[g.id] || {}).s || 0; }); return m; }
  function pushRating() { if (db && myUid && canShare !== false) rateW({ p: { [me.id]: myRatingMap() }, t: Date.now() }); }
  function countPlay(g) {
    const st = stats(); st.played[g.id] = (st.played[g.id] || 0) + 1;
    if (daysAgo(g.updated) === 0) st.fresh = 1; const hr = new Date().getHours(); if (hr < 4) st.night = 1;
    store.set('st', st);
    const dev = raw.get('lh-plays', {}); dev[g.id] = (dev[g.id] || 0) + 1; raw.set('lh-plays', dev);
    if (db && myUid && !owner && canShare !== false) playW({ d: { [devId]: dev }, t: Date.now() });
    checkAch();
  }
  function startSocial(u) {
    if (!db) return;
    (async () => {
      try { myUid = u ? await u.id() : null; } catch { myUid = null; }
      db.collection('ratings').onSnapshot(snap => {
        const agg = {};
        snap.docs.forEach(d => { const p = (d.data() || {}).p || {}; Object.values(p).forEach(m => { if (!m || typeof m !== 'object') return; for (const [id, v] of Object.entries(m)) { const n = Math.round(+v); if (!byId[id] || !(n >= 1 && n <= 5)) continue; const a = agg[id] = agg[id] || { sum: 0, n: 0, dist: [0, 0, 0, 0, 0] }; a.sum += n; a.n++; a.dist[n - 1]++; } }); });
        friendsAgg = agg; if (!curGame && !document.querySelector('#gpage:not([hidden])')) softRender();
      }, () => {});
      if (owner) db.collection('plays').onSnapshot(snap => {
        const all = {}; snap.docs.forEach(d => { const dd = (d.data() || {}).d || {}; Object.values(dd).forEach(m => { if (m && typeof m === 'object') for (const [id, v] of Object.entries(m)) if (byId[id] && +v > 0) all[id] = (all[id] || 0) + Math.round(+v); }); });
        playsAll = all;
      }, () => {});
      // first visit with an account: send ratings already on this device
      if (myUid && Object.keys(getR()).length) pushRating();
    })();
  }
  // redraw the Library and For you without losing scroll or typing
  let softT = null;
  function softRender() { clearTimeout(softT); softT = setTimeout(() => { const a = document.activeElement; if (a && (a.tagName === 'INPUT' || a.tagName === 'SELECT')) return; if (view === 'library' || view === 'home') { const y = scrollY; render(); scrollTo(0, y); } }, 400); }
  function friendsBox(g) {
    const box = el('div', 'sbox frbox'); box.append(el('h4', null, "Friends' ratings"));
    const fr = friendsAvg(g.id);
    if (fr) {
      const bg = el('div', 'big'); bg.append(el('b', null, '★ ' + fr.avg.toFixed(1)), el('span', null, 'from ' + fr.n + (fr.n === 1 ? ' rating' : ' ratings'))); box.append(bg);
      const ds = el('div', 'dist'); for (let k = 5; k >= 1; k--) { const c = fr.dist[k - 1]; const bar = el('i'); const f = el('s'); f.style.width = (fr.n ? c / fr.n * 100 : 0) + '%'; bar.append(f); ds.append(el('span', null, k + '★'), bar, el('span', null, String(c))); } box.append(ds);
    } else box.append(el('p', 'last', 'No ratings yet. Be the first: tap the stars on this page.'));
    const why = db && myUid ? (canShare === false ? 'Your stars stay on this device: this link lets you view Lighthouse but not add to it.' : 'Your stars count here, without your name.') : 'Your stars stay on this device. Open Lighthouse on claude.ai while signed in to add them here.';
    const p = el('p', 'last', why); p.style.cssText = 'margin:10px 0 0;font-size:12.5px'; box.append(p);
    return box;
  }
  function patchBox(g) {
    const p = PATCH[g.id]; const d = el('div', 'patch');
    d.append(el('b', null, '✨ ' + p.title), el('small', null, 'Patch notes · ' + dayName(p.d)));
    const ul = el('ul'); p.items.forEach(t => ul.append(el('li', null, t))); d.append(ul); return d;
  }
  // share a game: a link that opens Lighthouse on its page
  function shareGame(g) {
    const url = LINK + '#g-' + g.id; const b = $('sh-body'); b.textContent = '';
    const h = el('h2', null, 'Share ' + g.title); h.id = 'sh-title'; b.append(h, el('p', 'last', 'Send this link to a friend. It opens Lighthouse on this game.'));
    const row = el('div', 'share'); const inp = el('input'); inp.readOnly = true; inp.value = url; inp.setAttribute('aria-label', 'Link to ' + g.title); inp.onfocus = () => inp.select();
    const cp = el('button', 'play', 'Copy'); cp.type = 'button';
    cp.onclick = async () => { let ok = false; try { await navigator.clipboard.writeText(url); ok = true; } catch { try { inp.select(); ok = document.execCommand('copy'); } catch {} } toast(ok ? 'Link copied' : 'Select the link and copy it'); if (ok) { bump('share'); cp.textContent = 'Copied ✓'; } };
    row.append(inp, cp); b.append(row);
    const acts = el('div', 'acts'); acts.style.marginTop = '14px';
    if (navigator.share) { const sh = el('button', 'ghost', 'Share with an app…'); sh.type = 'button'; sh.onclick = () => { navigator.share({ title: g.title + ' on Lighthouse', text: g.hook || g.tagline || '', url }).then(() => bump('share')).catch(() => {}); }; acts.append(sh); }
    const cl = el('button', 'ghost', 'Close'); cl.type = 'button'; cl.onclick = () => { $('sharel').hidden = true; }; acts.append(cl); b.append(acts);
    if (g.access === 'private') b.append(el('p', 'last', 'Heads up: this game lives on its own page that is still private, so a friend may not be able to play it yet.'));
    $('sharel').hidden = false; cp.focus();
  }
  $('sharel').addEventListener('click', e => { if (e.target === $('sharel')) $('sharel').hidden = true; });

  // achievements, per player on this device
  const stats = () => { const st = store.get('st', null) || {}; st.played = st.played || {}; st.days = st.days || []; if (!st.seeded) { store.get('recent', []).forEach(r => { if (byId[r.id] && !st.played[r.id]) st.played[r.id] = 1; }); st.seeded = 1; } return st; };
  function bump(k) { const st = stats(); st[k] = (st[k] || 0) + 1; store.set('st', st); checkAch(); }
  function visitDay() { const st = stats(); if (!st.days.includes(TODAY)) { st.days = [...st.days, TODAY].slice(-60); store.set('st', st); } checkAch(true); }
  const playedG = st => Object.keys(st.played).map(id => byId[id]).filter(Boolean);
  const ACH = [
    ['first', '🔦', 'First light', 'Play your first game', st => playedG(st).length >= 1],
    ['five', '🧭', 'Explorer', 'Play 5 different games', st => playedG(st).length >= 5],
    ['fifteen', '🗺️', 'Seasoned', 'Play 15 different games', st => playedG(st).length >= 15],
    ['genres', '🎲', 'Genre hopper', 'Play games from 5 categories', st => new Set(playedG(st).flatMap(g => [g.genre, ...(g.also || [])]).filter(x => !BEHIND.includes(x))).size >= 5],
    ['top5', '🏆', 'Top of the charts', 'Play every game in the top 5', st => { const t = G.filter(g => overall[g.id] && overall[g.id] <= 5); return t.length >= 5 && t.every(g => st.played[g.id]); }],
    ['again', '🔁', 'Hooked', 'Play the same game 10 times', st => Object.values(st.played).some(n => n >= 10)],
    ['rate1', '⭐', 'First review', 'Rate a game', () => Object.keys(getR()).length >= 1],
    ['rate10', '📝', 'Critic', 'Rate 10 games', () => Object.keys(getR()).length >= 10],
    ['proto', '🧪', 'Test pilot', 'Try a prototype', st => playedG(st).some(proto)],
    ['couch', '🛋️', 'Couch crew', 'Play a couch game', st => playedG(st).some(g => g.couch)],
    ['fresh', '🎨', 'Fresh paint', 'Play a game on the day it was updated', st => !!st.fresh],
    ['night', '🦉', 'Night owl', 'Play between midnight and 4 am', st => !!st.night],
    ['days3', '🏠', 'Regular', 'Visit Lighthouse on 3 different days', st => st.days.length >= 3],
    ['days7', '🗼', 'Keeper of the light', 'Visit Lighthouse on 7 different days', st => st.days.length >= 7],
    ['surprise', '🎁', 'Feeling lucky', 'Use Surprise me 3 times', st => (st.surprise || 0) >= 3],
    ['share', '📣', 'Spread the word', 'Share a game with a friend', st => (st.share || 0) >= 1],
  ];
  const achGot = () => store.get('ach', {});
  const achCount = () => Object.keys(achGot()).filter(id => ACH.some(a => a[0] === id)).length;
  let achQ = [], achT = null;
  function checkAch(quiet) {
    computeOverall(); const st = stats(), got = achGot(); const fresh = [];
    for (const [id, , name, , test] of ACH) if (!got[id]) { let ok = false; try { ok = test(st); } catch {} if (ok) { got[id] = Date.now(); fresh.push(name); } }
    if (!fresh.length) return; store.set('ach', got);
    achQ.push(...fresh); if (!achT) showAch();
  }
  function showAch() { if (!achQ.length) { achT = null; return; } const n = achQ.shift(); toast('🏆 Achievement unlocked: ' + n); $('toast').classList.add('ach2'); blip('play'); achT = setTimeout(() => { $('toast').classList.remove('ach2'); showAch(); }, 2600); }
  function achGrid() {
    const got = achGot(); const gr = el('div', 'achs');
    ACH.forEach(([id, icon, name, how]) => { const d = el('div', 'ach' + (got[id] ? ' got' : '')); d.append(el('span', 'ai', icon)); const t = el('div'); t.append(el('b', null, name), el('span', null, got[id] ? how + ' · ' + new Date(got[id]).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : how)); d.append(t); gr.append(d); });
    return gr;
  }
  function achProgress() { const n = achCount(); const w = el('div', 'achbar'); const bar = el('span', 'bar'); const i = el('i'); i.style.width = (n / ACH.length * 100) + '%'; bar.append(i); w.append(bar, el('b', null, n + ' / ' + ACH.length)); return w; }
  function openAch() {
    const b = $('a-body'); b.textContent = '';
    const h = el('h2', null, me.name + "'s achievements"); h.id = 'a-title'; b.append(h, el('p', 'last', 'Lighthouse badges for this player on this device. They unlock as you play, rate and explore.'), achProgress(), achGrid());
    const foot = el('div', 'foot'); const cl = el('button', 'ghost', 'Close'); cl.type = 'button'; cl.onclick = () => { $('ach').hidden = true; }; foot.append(cl); b.append(foot);
    $('ach').hidden = false; cl.focus();
  }
  $('ach').addEventListener('click', e => { if (e.target === $('ach')) $('ach').hidden = true; });
  function achStrip() {
    const got = achGot(); const s2 = el('div');
    s2.append(achProgress());
    const recent = ACH.filter(a => got[a[0]]).sort((a, b) => got[b[0]] - got[a[0]]).slice(0, 4);
    const nextUp = ACH.filter(a => !got[a[0]]).slice(0, 4 - Math.min(recent.length, 2));
    const gr = el('div', 'achs'); [...recent.slice(0, 2), ...nextUp].slice(0, 4).forEach(([id, icon, name, how]) => { const d = el('div', 'ach' + (got[id] ? ' got' : '')); d.append(el('span', 'ai', icon)); const t = el('div'); t.append(el('b', null, name), el('span', null, got[id] ? 'Unlocked' : how)); d.append(t); gr.append(d); });
    s2.append(gr);
    return section('Your achievements', me.name + ' on this device', s2, ['See all', openAch]);
  }
  function playsNote() {
    const tot = Object.values(playsAll).reduce((a, b) => a + b, 0);
    return el('p', 'last', tot ? '▶ ' + tot + ' plays counted from friends (signed in with edit or contributor access). Counts show next to each game below.' : '▶ No plays counted yet. Plays are counted for friends who open Lighthouse signed in with edit or contributor access; your own plays are not counted.');
  }
  const setTopH = () => { const t = document.querySelector('.top'); if (t) document.documentElement.style.setProperty('--toph', t.offsetHeight + 'px'); };
  addEventListener('resize', setTopH); setTopH();
