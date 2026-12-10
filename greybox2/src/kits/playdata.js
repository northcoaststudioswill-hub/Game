/* PLAYDATA: what happens when people play, kept on the device, for heatmaps and balance.

   Recorded for player one, quietly: where they went (a trail), where they were hurt and by what, where they died,
   where they got stuck (pushing to move but going nowhere for 3 s), how long each quest took, money earned and spent,
   what they bought. Each play is a session; the last 20 are kept on the device for this game.

   Menu > Play data shows the level from above with the trail (blue), hurt (orange), deaths (red crosses) and stuck
   spots (purple), and the numbers: sessions, play time, deaths and what caused them, quest times, money in and out,
   and the economy check (coins in the level and its loot against the shop's prices).
   kit.playData() -> { sessions, summary, balance }, kit.heatmap() -> a picture (data URL), kit.clearPlayData(),
   kit.playNow() -> this play's raw trail and events (picked, hurt, died, defeated, alert, wave, quests, stuck),
   kit.playEvent(kind, data) records a game's own event at player one's position. Off with "playdata": { "record": false }. */
GB.module('playdata', { needs: ['character', 'hero', 'ui', 'input', 'level'], uses: ['economy', 'quests', 'health'] }, (gb) => {
  const L = gb.level, CFG = Object.assign({ record: true }, gb.config.playdata || {});
  const KEY = 'greybox2-playdata:' + (gb.game.title || 'greybox');
  const r1 = (v) => Math.round(v * 10) / 10;
  let SESSIONS = []; try { SESSIONS = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (err) { SESSIONS = []; }
  const NOW = { start: Date.now(), time: 0, trail: [], events: [], quests: {}, earned: 0, spent: 0, bought: [] };
  const hero = () => gb.hero.hero;
  const pos = () => { const h = hero(); return h && h.state ? [r1(h.state.pos.x), r1(h.state.pos.y), r1(h.state.pos.z)] : [0, 0, 0]; };
  const ev = (kind, data) => { if (CFG.record) NOW.events.push(Object.assign({ k: kind, t: r1(NOW.time), at: pos() }, data || {})); if (NOW.events.length > 3000) NOW.events.shift(); };
  let save = 0;
  function keep() {
    const s = { start: NOW.start, time: r1(NOW.time), trail: NOW.trail, events: NOW.events, quests: NOW.quests, earned: NOW.earned, spent: NOW.spent, bought: NOW.bought };
    const list = SESSIONS.filter((q) => q.start !== NOW.start).concat([s]).slice(-20);
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (err) { /* storage full or blocked: keep it in memory */ }
    SESSIONS = list;
  }
  // ---- recording
  gb.on('hurt', (c, amount, from) => { if (c.player === 0) ev('hurt', { n: r1(amount), from: from && from.name ? from.name : from || '?' }); });
  gb.on('died', (c, from) => {
    if (c.player === 0) { const H = gb.health && gb.health.hp(c); ev('died', { from: (H && H.last && H.last.name) || (from && from.name) || from || '?' }); }
    else if (c.enemy) ev('defeated', { kind: c.enemy.kind });
  });
  gb.on('questStart', (id) => { NOW.quests[id] = { start: r1(NOW.time) }; ev('questStart', { id }); });
  gb.on('questDone', (id) => { const q = NOW.quests[id] || (NOW.quests[id] = { start: 0 }); q.done = r1(NOW.time); ev('questDone', { id }); });
  gb.on('money', (c, total, change) => { if (c.player !== 0) return; if (change > 0) NOW.earned += change; else NOW.spent -= change; });
  gb.on('picked', (c, what, n) => { if (c && c.player === 0) ev('picked', { what: String(what), n: n || 1 }); });
  gb.on('enemyAlert', (c) => ev('alert', { kind: c && c.enemy ? c.enemy.kind : '?' }));
  gb.on('directorWave', (made) => ev('wave', { n: made ? made.length : 0 }));
  gb.on('bought', (c, name) => { if (c.player === 0) { NOW.bought.push(name); ev('bought', { name }); } });
  const stuck = { t: 0, at: null, reported: false };
  let trailT = 0;
  gb.phase('react', (dt) => {
    if (!CFG.record) return;
    const h = hero(); if (!h || !h.state || h.off) return;
    NOW.time += dt;
    if ((trailT -= dt) <= 0) { trailT = 0.5; NOW.trail.push([r1(h.state.pos.x), r1(h.state.pos.z)]); if (NOW.trail.length > 3600) NOW.trail = NOW.trail.filter((q, i) => i % 2 === 0); }
    // stuck: pushing to move, going nowhere
    const I = h.intent, pushing = I && (Math.hypot(I.mx || 0, I.my || 0) > 0.5 || Math.hypot(I.wx || 0, I.wz || 0) > 0.5);
    if (pushing) {
      if (!stuck.at) { stuck.at = h.state.pos.clone(); stuck.t = 0; }
      stuck.t += dt;
      if (h.state.pos.distanceTo(stuck.at) > 0.6) { stuck.at = h.state.pos.clone(); stuck.t = 0; stuck.reported = false; }
      else if (stuck.t > 3 && !stuck.reported) { stuck.reported = true; ev('stuck'); }
    } else { stuck.at = null; stuck.reported = false; }
    if ((save -= dt) <= 0) { save = 10; keep(); }
  });
  addEventListener('pagehide', () => { if (CFG.record) { ev('end'); keep(); } });
  // ---- reading it
  function summary(list) {
    const S = { sessions: list.length, time: 0, deaths: 0, causes: {}, stuck: 0, hurt: 0, quests: {}, earned: 0, spent: 0, bought: {} };
    for (const s of list) {
      S.time += s.time || 0; S.earned += s.earned || 0; S.spent += s.spent || 0;
      for (const e of s.events || []) {
        if (e.k === 'died') { S.deaths++; S.causes[e.from] = (S.causes[e.from] || 0) + 1; }
        if (e.k === 'stuck') S.stuck++; if (e.k === 'hurt') S.hurt++;
      }
      for (const [id, q] of Object.entries(s.quests || {})) { const Q = S.quests[id] || (S.quests[id] = { started: 0, done: 0, times: [] }); Q.started++; if (q.done !== undefined) { Q.done++; Q.times.push(q.done - (q.start || 0)); } }
      for (const b of s.bought || []) S.bought[b] = (S.bought[b] || 0) + 1;
    }
    for (const Q of Object.values(S.quests)) { Q.avg = Q.times.length ? r1(Q.times.reduce((a, b) => a + b, 0) / Q.times.length) : null; delete Q.times; }
    S.time = r1(S.time);
    return S;
  }
  function balance() {   // can players afford the shop with what the level gives?
    const E = gb.economy; if (!E) return null;
    const things = gb.placed().map((r) => r.spec);
    let coins = 0, loot = 0;
    for (const s of things) if (s.type === 'pickup' && (s.what || 'coin') === 'coin') coins += s.n || 1;
    for (const s of things) if (s.type === 'enemy') for (const l of [].concat(E.LOOT[s.kind || 'grunt'] || [])) if (l.what === 'coin') loot += (Array.isArray(l.n) ? (l.n[0] + l.n[1]) / 2 : (l.n || 1)) * (l.chance === undefined ? 1 : l.chance);
    const shops = E.SHOPS.map((S) => ({ name: S.name, prices: S.sells.map((n) => ({ name: n, price: E.GOODS[n] ? E.GOODS[n].price || 1 : (gb.config.economy && gb.config.economy.itemPrices && gb.config.economy.itemPrices[n]) || 20 })) }));
    const all = shops.flatMap((s) => s.prices), total = all.reduce((a, p) => a + p.price, 0), cheapest = all.length ? Math.min(...all.map((p) => p.price)) : 0;
    const start = (gb.config.economy && gb.config.economy.start) || 0, have = start + coins + Math.round(loot);
    const verdict = !all.length ? 'No shop.' : have < cheapest ? 'Too poor: the level gives about ' + have + ' and the cheapest thing costs ' + cheapest + '.'
      : have < total * 0.5 ? 'Tight: about ' + have + ' to spend against ' + total + ' for everything. Players must choose.'
      : have < total * 1.2 ? 'Balanced: about ' + have + ' to spend against ' + total + ' for everything.'
      : 'Generous: about ' + have + ' to spend against ' + total + ' for everything. Money stops mattering.';
    return { start, coins, loot: Math.round(loot), have, total, cheapest, shops, verdict };
  }
  // ---- the picture: the level from above
  function heatmap(list, size) {
    size = size || 320;
    const cv = document.createElement('canvas'); cv.width = cv.height = size;
    // frame what was played and what is built, not the whole empty room
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    const grow = (x, z) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); };
    for (const s of list) { for (const p of s.trail || []) grow(p[0], p[1]); for (const e of s.events || []) grow(e.at[0], e.at[2]); }
    const R0 = L.room, edge = (q) => q.x0 <= R0.x0 + 1 || q.x1 >= R0.x1 - 1 || q.z0 <= R0.z0 + 1 || q.z1 >= R0.z1 - 1;   // not the room's own walls
    for (const q of L.solids) if (q.y1 - q.y0 > 0.4 && !edge(q)) { grow(q.x0, q.z0); grow(q.x1, q.z1); }
    for (const r of gb.placed()) if (r.spec.at) { const a = r.spec.at; grow(a[0], a.length === 2 ? a[1] : a[2]); }
    if (x0 > x1) { x0 = L.room.x0; x1 = L.room.x1; z0 = L.room.z0; z1 = L.room.z1; }
    const span = Math.max(x1 - x0, z1 - z0) + 8, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, k = size / span;
    const g = cv.getContext('2d'), X = (x) => (x - cx) * k + size / 2, Z = (z) => (z - cz) * k + size / 2;
    g.fillStyle = '#1b2026'; g.fillRect(0, 0, size, size);
    g.fillStyle = 'rgba(160,170,180,.45)';
    for (const s of L.solids) if (s.y1 - s.y0 > 0.4) g.fillRect(X(s.x0), Z(s.z0), Math.max(1, (s.x1 - s.x0) * k), Math.max(1, (s.z1 - s.z0) * k));
    g.fillStyle = 'rgba(90,160,255,.22)';
    for (const s of list) for (const p of s.trail || []) { g.beginPath(); g.arc(X(p[0]), Z(p[1]), Math.max(2.5, k * 0.6), 0, 7); g.fill(); }
    g.fillStyle = '#e6e9ec'; g.font = '11px system-ui, sans-serif'; g.fillText('From above · ' + Math.round(span) + ' m across', 8, 16);
    const dot = (e, col, r) => { g.fillStyle = col; g.beginPath(); g.arc(X(e.at[0]), Z(e.at[2]), r, 0, 7); g.fill(); };
    for (const s of list) for (const e of s.events || []) {
      if (e.k === 'hurt') dot(e, 'rgba(255,160,40,.55)', 3);
      if (e.k === 'stuck') dot(e, 'rgba(190,110,255,.9)', 5);
      if (e.k === 'died') { g.strokeStyle = '#ff4a4a'; g.lineWidth = 3; const x = X(e.at[0]), z = Z(e.at[2]); g.beginPath(); g.moveTo(x - 6, z - 6); g.lineTo(x + 6, z + 6); g.moveTo(x + 6, z - 6); g.lineTo(x - 6, z + 6); g.stroke(); }
    }
    return cv;
  }
  const all = () => SESSIONS.filter((q) => q.start !== NOW.start).concat([{ start: NOW.start, time: NOW.time, trail: NOW.trail, events: NOW.events, quests: NOW.quests, earned: NOW.earned, spent: NOW.spent, bought: NOW.bought }]);
  // ---- the sheet
  const sheet = gb.ui.sheet('playSheet', 'Play data', () => render());
  let only = false;
  const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function render() {
    const list = only ? all().slice(-1) : all(), S = summary(list), B = balance();
    const h = ['<div class="row"><button type="button" data-a="all" class="' + (only ? '' : 'on') + '">All plays (' + all().length + ')</button><button type="button" data-a="now" class="' + (only ? 'on' : '') + '">This play</button></div>'];
    h.push('<div id="playMap"></div><p class="note"><span style="color:#5aa0ff">■</span> where players went · <span style="color:#ffa028">●</span> hurt · <span style="color:#ff4a4a">✕</span> died · <span style="color:#be6eff">●</span> stuck</p>');
    h.push('<table><tr><td>Play time</td><td>' + Math.round(S.time / 60) + ' min over ' + S.sessions + ' play' + (S.sessions === 1 ? '' : 's') + '</td></tr>' +
      '<tr><td>Deaths</td><td>' + S.deaths + (S.deaths ? ' (' + Object.entries(S.causes).sort((a, b) => b[1] - a[1]).map((q) => esc(q[0]) + ' ' + q[1]).join(', ') + ')' : '') + '</td></tr>' +
      '<tr><td>Stuck</td><td>' + S.stuck + ' time' + (S.stuck === 1 ? '' : 's') + '</td></tr>' +
      '<tr><td>Money</td><td>earned ' + S.earned + ', spent ' + S.spent + '</td></tr>' +
      Object.entries(S.quests).map((q) => '<tr><td>Quest ' + esc(q[0]) + '</td><td>finished ' + q[1].done + ' of ' + q[1].started + (q[1].avg !== null ? ', in ' + q[1].avg + ' s on average' : '') + '</td></tr>').join('') + '</table>');
    if (B) h.push('<h2>Economy</h2><p class="note">' + esc(B.verdict) + ' (start ' + B.start + ' + pickups ' + B.coins + ' + loot about ' + B.loot + '; shop total ' + B.total + ', cheapest ' + B.cheapest + ')</p>');
    h.push('<div class="row"><button type="button" data-a="copy">Copy the data</button><button type="button" data-a="clear">Clear it</button></div>');
    sheet.body.innerHTML = h.join('');
    const cv = heatmap(list, 320); cv.style.cssText = 'width:100%;max-width:320px;border-radius:8px;display:block'; sheet.body.querySelector('#playMap').appendChild(cv);
  }
  gb.ui.tap(sheet.body, (e) => {
    const el = e.target.closest('[data-a]'); if (!el) return;
    if (el.dataset.a === 'all') only = false; if (el.dataset.a === 'now') only = true;
    if (el.dataset.a === 'clear') { SESSIONS = []; NOW.trail = []; NOW.events = []; NOW.quests = {}; NOW.earned = NOW.spent = 0; NOW.bought = []; try { localStorage.removeItem(KEY); } catch (err) { /* blocked */ } }
    if (el.dataset.a === 'copy') { const text = JSON.stringify({ summary: summary(all()), balance: balance(), sessions: all() }); try { navigator.clipboard.writeText(text).then(() => gb.ui.toast('Copied'), () => gb.ui.toast('Could not copy')); } catch (err) { gb.ui.toast('Could not copy'); } }
    render();
  });
  gb.input.action('playData', { keys: [], hint: '', players: 'one', touch: { label: 'Play data', menu: true } });
  gb.phase('input', () => { if (gb.input.one.pressed('playData')) sheet.toggle(); });
  return { NOW, summary, balance, heatmap, ev,
    kit: {
      playData: () => ({ sessions: all(), summary: summary(all()), balance: balance() }), heatmap: (size) => heatmap(all(), size).toDataURL('image/png'),
      clearPlayData: () => { SESSIONS = []; NOW.trail = []; NOW.events = []; NOW.quests = {}; try { localStorage.removeItem(KEY); } catch (err) { /* blocked */ } },
      playEvent: (kind, data) => ev(kind, data), savePlayData: () => keep(),
      playNow: () => ({ time: r1(NOW.time), trail: NOW.trail.slice(), events: NOW.events.slice(), quests: Object.assign({}, NOW.quests), earned: NOW.earned, spent: NOW.spent, bought: NOW.bought.slice() })
    } };
});
