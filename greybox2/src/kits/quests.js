/* QUESTS: a quest log, on-screen objectives, achievements and progress that lasts across saves.

   Game file:
     "quests": [ { "id": "pests", "title": "Pest control", "text": "Clear the yard.", "after": "otherQuest" (starts when it ends;
                   with no "after" it starts at once unless "auto": false), "goals": [ ... ], "reward": { ... } } ]
       goals:  { "defeat": "grunt" | "any", "n": 3 } · { "collect": "coin" | a good | an item, "n": 10 } · { "reach": [x, y, z], "radius": 3 }
               { "craft": "potion" } · { "buy": "bat" } · { "mission": "id" } (that mission done) · { "event": "name", "n": 1 }
               { "flag": "name" } (kit.questFlag) — each can carry its own "text"
       reward: { "money": 20, "goods": { "potion": 1 }, "items": ["bat"], "unlock": ["shift:wings"], "toast": "..." }
     "achievements": [ { "id": "first", "title": "First blood", "text": "...", "when": { "stat": "defeated", "n": 1 } | { "quest": "id" } |
                         { "event": "name" }, "unlock": ["form:eagle"] } ]
   Quests, their counts and quest rewards' unlocks belong to the save. Achievements, lifetime stats (defeated, collected,
   crafted, bought, deaths, quests) and forever-unlocks are kept on the device apart from any save, so they last.
   One quest is tracked: its goals sit on screen under the corner panel and a place to reach gets the HUD's arrow.
   The journal (J, Menu > Journal) lists quests, missions, achievements and stats; tap a quest to track it.
   kit.quest(spec), kit.startQuest(id), kit.quests() -> [{ id, title, state, goals: [{ text, have, n, done }] }],
   kit.trackQuest(id), kit.questFlag(name), kit.completeQuest(id), kit.achieve(id), kit.achievements(), kit.stat(name),
   kit.addStat(name, n), kit.unlockForever(kind, name), kit.resetProgress(), kit.journal(open).
   Events: 'questStart' (id), 'questProgress' (id, goal), 'questDone' (id), 'achievement' (id). */
GB.module('quests', { needs: ['character', 'ui', 'hero', 'input', 'sound'], uses: ['missions', 'economy', 'hud', 'abilities', 'items'] }, (gb) => {
  const I = gb.input, { sfx } = gb.sound, game = gb.game;
  const hero = () => gb.hero.hero;
  // ---- lasting progress, kept on the device apart from the saves
  const PKEY = 'greybox2-progress:' + (game.title || 'greybox');
  const blank = () => ({ achievements: {}, stats: {}, unlocks: [] });
  let PROG = blank();
  try { PROG = Object.assign(blank(), JSON.parse(localStorage.getItem(PKEY) || 'null') || {}); } catch (err) { /* storage blocked */ }
  const keep = () => { try { localStorage.setItem(PKEY, JSON.stringify(PROG)); } catch (err) { /* storage blocked */ } };
  function addStat(name, n) { PROG.stats[name] = (PROG.stats[name] || 0) + (n === undefined ? 1 : n); keep(); checkAchievements(); return PROG.stats[name]; }
  const ACH = (gb.config.achievements || []).slice();
  function achieve(id) {
    if (PROG.achievements[id]) return false;
    const a = ACH.find((q) => q.id === id) || { id, title: id };
    PROG.achievements[id] = Date.now(); keep();
    for (const u of [].concat(a.unlock || [])) { const p = u.split(':'); unlockForever(p[0], p[1]); }
    gb.ui.toast('★ ' + (a.title || id), 2.5); sfx('ring', 1);
    gb.emit('achievement', id);
    return true;
  }
  function checkAchievements(ev) {
    for (const a of ACH) {
      if (PROG.achievements[a.id] || !a.when) continue;
      const w = a.when;
      if (w.stat && (PROG.stats[w.stat] || 0) >= (w.n || 1)) achieve(a.id);
      else if (w.quest && Q.all[w.quest] && Q.all[w.quest].state === 'done') achieve(a.id);
      else if (w.event && ev === w.event) achieve(a.id);
    }
  }
  function unlockForever(kind, name) {
    const k = kind + ':' + name;
    if (!PROG.unlocks.includes(k)) { PROG.unlocks.push(k); keep(); }
    if (gb.kit.unlock) gb.kit.unlock(kind, name);
  }
  gb.phase('ui', function applyOnce() { if (applyOnce.done || !hero()) return; applyOnce.done = true; if (gb.kit.unlock) for (const k of PROG.unlocks) { const p = k.split(':'); gb.kit.unlock(p[0], p[1]); } });

  // ---- quests; their state lives in the save's data so a save keeps it
  const Q = { all: {}, order: [], tracked: null };
  const store = () => { if (!gb.missions) return Q.local || (Q.local = {}); const D = gb.missions.SAVE.data; return D.quests || (D.quests = {}); };
  const st = (id) => store()[id] || (store()[id] = { state: 'hidden', have: [] });
  function goalText(g) {
    if (g.text) return g.text;
    const L = (s) => s.charAt(0).toUpperCase() + s.slice(1);
    if (g.defeat) return 'Defeat ' + (g.defeat === 'any' ? 'enemies' : g.defeat + (g.n > 1 ? 's' : ''));
    if (g.collect) return 'Collect ' + (g.collect === 'coin' ? 'coins' : g.collect);
    if (g.reach) return 'Go to the marker';
    if (g.craft) return 'Craft ' + g.craft;
    if (g.buy) return 'Buy ' + g.buy;
    if (g.mission) return 'Finish ' + ((gb.missions && gb.missions.MISSIONS.all[g.mission] && gb.missions.MISSIONS.all[g.mission].title) || g.mission);
    if (g.event) return L(g.event);
    if (g.flag) return L(g.flag);
    return 'Goal';
  }
  function defineQuest(spec) {
    if (!spec || !spec.id) throw new Error('kit.quest: { id, title, goals: [...] }');
    const q = Object.assign({ title: spec.id, text: '', goals: [], reward: null }, spec);
    q.goals = q.goals.map((g) => Object.assign({ n: 1 }, g));
    if (!Q.all[q.id]) Q.order.push(q.id);
    Q.all[q.id] = q;
    return q;
  }
  const view = (id) => { const q = Q.all[id], s = st(id); return { id, title: q.title, text: q.text, state: s.state, goals: q.goals.map((g, i) => ({ text: goalText(g), have: Math.min(g.n, s.have[i] || 0), n: g.n, done: (s.have[i] || 0) >= g.n })) }; };
  function startQuest(id) {
    const q = Q.all[id]; if (!q) return false;
    const s = st(id); if (s.state !== 'hidden') return false;
    s.state = 'active'; s.have = q.goals.map(() => 0);
    if (!Q.tracked || st(Q.tracked).state !== 'active') Q.tracked = id;
    gb.ui.toast('New quest: ' + q.title, 2.2); gb.emit('questStart', id);
    q.goals.forEach((g, i) => { if (g.mission && gb.missions && gb.missions.MISSIONS.all[g.mission] && gb.missions.MISSIONS.all[g.mission].state === 'done') s.have[i] = g.n; });
    checkDone(id); renderTrack();
    return true;
  }
  function progress(match, amount) {   // add to every active goal that match(goal) says counts
    for (const id of Q.order) {
      const q = Q.all[id], s = st(id); if (s.state !== 'active') continue;
      let moved = false;
      q.goals.forEach((g, i) => { if ((s.have[i] || 0) < g.n && match(g)) { s.have[i] = Math.min(g.n, (s.have[i] || 0) + (amount || 1)); moved = true; gb.emit('questProgress', id, i); if (s.have[i] >= g.n && !q.goals.every((g2, k) => (s.have[k] || 0) >= g2.n)) { sfx('ring', 0.5); gb.ui.toast('✓ ' + goalText(g)); } } });
      if (moved) checkDone(id);
    }
    renderTrack();
  }
  function checkDone(id) {
    const q = Q.all[id], s = st(id);
    if (s.state !== 'active' || !q.goals.every((g, i) => (s.have[i] || 0) >= g.n)) return;
    complete(id);
  }
  function complete(id) {
    const q = Q.all[id], s = st(id); if (!q || s.state === 'done') return false;
    s.state = 'done'; s.have = q.goals.map((g) => g.n);
    const R = q.reward || {}, h = hero(), got = [];
    if (R.money && gb.kit.earn) { gb.kit.earn(R.money, h); got.push(R.money + ' ' + ((gb.config.economy && gb.config.economy.currency) || 'coins').toLowerCase()); }
    if (R.goods && gb.kit.giveGood) for (const [n, k] of Object.entries(R.goods)) { gb.kit.giveGood(n, k, h); got.push(k + ' ' + n); }
    for (const it of R.items || []) if (gb.kit.give) { gb.kit.give(it, false, h); got.push(it); }
    for (const u of [].concat(R.unlock || [])) { const p = u.split(':'); if (gb.kit.unlock) gb.kit.unlock(p[0], p[1]); (s.unlocks || (s.unlocks = [])).push(u); got.push(p[1]); }
    gb.ui.toast(R.toast || ('Quest done: ' + q.title + (got.length ? ' · ' + got.join(', ') : '')), 2.8); sfx('ring', 1);
    addStat('quests');
    gb.emit('questDone', id);
    if (Q.tracked === id) Q.tracked = Q.order.find((k) => st(k).state === 'active') || null;
    for (const k of Q.order) if (Q.all[k].after === id) startQuest(k);
    checkAchievements(); renderTrack();
    return true;
  }
  // ---- what counts
  gb.on('died', (c) => {
    if (c.player >= 0) { addStat('deaths'); return; }
    if (!c.enemy) return;
    addStat('defeated');
    progress((g) => g.defeat && (g.defeat === 'any' || g.defeat === c.enemy.kind));
  });
  gb.on('picked', (c, what, n) => { if (c.player < 0) return; addStat('collected', n); progress((g) => g.collect === what, n); });
  gb.on('crafted', (c, name) => { if (c.player < 0) return; addStat('crafted'); progress((g) => g.craft === name); });
  gb.on('bought', (c, name) => { if (c.player < 0) return; addStat('bought'); progress((g) => g.buy === name); });
  gb.on('missionDone', (id) => progress((g) => g.mission === id));
  const WATCH = new Set();   // any named event can be a goal or an achievement
  const watchEvents = () => {
    const names = [];
    for (const q of Object.values(Q.all)) for (const g of q.goals) if (g.event) names.push(g.event);
    for (const a of ACH) if (a.when && a.when.event) names.push(a.when.event);
    for (const n of names) if (!WATCH.has(n)) { WATCH.add(n); gb.on(n, () => { progress((g) => g.event === n); checkAchievements(n); }); }
  };
  gb.phase('react', () => {   // places to reach
    const ps = gb.character.ALL.filter((c) => c.player >= 0 && !c.off && c.state);
    for (const id of Q.order) {
      const q = Q.all[id], s = st(id); if (s.state !== 'active') continue;
      q.goals.forEach((g, i) => {
        if (!g.reach || (s.have[i] || 0) >= g.n) return;
        const [x, y, z] = g.reach, r = g.radius || 2.5;
        if (ps.some((c) => Math.hypot(c.state.pos.x - x, c.state.pos.z - z) < r && Math.abs(c.state.pos.y - (y || 0)) < 3)) progress((g2) => g2 === g, g.n);
      });
    }
    // the arrow points at the tracked quest's next place to go
    if (gb.kit.hudObjective) {
      const q = Q.tracked && Q.all[Q.tracked], s = q && st(q.id);
      const g = q && s.state === 'active' && q.goals.find((g2, i) => g2.reach && (s.have[i] || 0) < g2.n);
      const key = g ? g.reach.join(',') : '';
      if (key !== Q.arrow) { Q.arrow = key; if (g) gb.kit.hudObjective(g.reach, goalText(g)); else if (Q.hadArrow) gb.kit.hudObjective(null); Q.hadArrow = !!g; }
    }
  });
  // ---- the tracked quest on screen
  const css = document.createElement('style');
  css.textContent = `#questtrack { position: fixed; right: max(12px, env(safe-area-inset-right, 0px)); top: calc(64px + env(safe-area-inset-top, 0px)); z-index: 4; pointer-events: none;
    background: rgba(20,24,29,.72); color: #fff; border-radius: 8px; padding: 6px 10px; font: 600 12px system-ui, sans-serif; max-width: 220px; }
  #questtrack b { display: block; color: #ffb020; margin-bottom: 2px; } #questtrack div.done { opacity: .5; text-decoration: line-through; }
  body.editing #questtrack, body.scene #questtrack { display: none; }
  @media (max-width: 600px) { #questtrack { top: auto; bottom: calc(200px + env(safe-area-inset-bottom, 0px)); right: 8px; max-width: 160px; font-size: 11px; } }
  #journal .q { border-left: 3px solid #ffb020; padding: 4px 8px; margin: 6px 0; } #journal .q.done { border-color: #6fe08a; opacity: .75; } #journal .q.on { background: rgba(255,176,32,.12); }
  #journal .goal.done { text-decoration: line-through; opacity: .6; } #journal .ach { opacity: .45; } #journal .ach.got { opacity: 1; }`;
  document.head.appendChild(css);
  const track = document.createElement('div'); track.id = 'questtrack'; track.hidden = true; document.body.appendChild(track);
  const esc = (v) => String(v === undefined ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function renderTrack() {
    const q = Q.tracked && Q.all[Q.tracked];
    if (!q || st(q.id).state !== 'active') { track.hidden = true; return; }
    const v = view(q.id);
    track.hidden = false;
    track.innerHTML = '<b>' + esc(v.title) + '</b>' + v.goals.map((g) => '<div class="' + (g.done ? 'done' : '') + '">' + esc(g.text) + (g.n > 1 ? ' ' + g.have + '/' + g.n : '') + '</div>').join('');
  }
  // ---- the journal
  const sheet = gb.ui.sheet('journal', 'Journal', () => renderJournal());
  function renderJournal() {
    const h = [], ids = Q.order.filter((id) => st(id).state !== 'hidden');
    const act = ids.filter((id) => st(id).state === 'active'), done = ids.filter((id) => st(id).state === 'done');
    const qhtml = (id) => { const v = view(id); return '<div class="q ' + (v.state === 'done' ? 'done' : '') + (Q.tracked === id ? ' on' : '') + '" data-q="' + esc(id) + '"><b>' + esc(v.title) + '</b>' + (v.text ? '<div class="note">' + esc(v.text) + '</div>' : '') +
      v.goals.map((g) => '<div class="goal ' + (g.done ? 'done' : '') + '">• ' + esc(g.text) + (g.n > 1 ? ' ' + g.have + '/' + g.n : '') + '</div>').join('') + '</div>'; };
    h.push('<p class="note">Quests' + (act.length > 1 ? ' (tap one to follow it)' : '') + '</p>');
    h.push(act.length ? act.map(qhtml).join('') : '<p class="note">Nothing to do right now.</p>');
    if (done.length) h.push('<p class="note">Done</p>' + done.map(qhtml).join(''));
    const M = gb.missions && Object.values(gb.missions.MISSIONS.all);
    if (M && M.length) h.push('<p class="note">Missions</p>' + M.map((m) => '<div class="q ' + (m.state === 'done' ? 'done' : '') + '"><b>' + esc(m.title) + '</b> <span class="note">' + esc(m.state === 'active' ? (m.steps[m.step] && m.steps[m.step].text) || 'on it' : m.state) + '</span></div>').join(''));
    if (ACH.length) h.push('<p class="note">Achievements ' + Object.keys(PROG.achievements).filter((k) => ACH.some((a) => a.id === k)).length + '/' + ACH.length + '</p>' + ACH.map((a) => '<div class="ach ' + (PROG.achievements[a.id] ? 'got' : '') + '">' + (PROG.achievements[a.id] ? '★ ' : '☆ ') + esc(a.title || a.id) + (a.text ? ' <span class="note">' + esc(a.text) + '</span>' : '') + '</div>').join(''));
    const S = Object.entries(PROG.stats);
    if (S.length) h.push('<p class="note">All-time: ' + S.map((q) => esc(q[0]) + ' ' + q[1]).join(' · ') + '</p>');
    sheet.body.innerHTML = h.join('');
  }
  gb.ui.tap(sheet.body, (e) => { const el = e.target.closest('[data-q]'); if (!el || st(el.dataset.q).state !== 'active') return; Q.tracked = el.dataset.q; renderTrack(); renderJournal(); });
  I.action('journal', { keys: ['KeyJ'], hint: 'quest journal', players: 'one', touch: { label: 'Journal', menu: true } });
  gb.phase('input', () => { if (I.one.pressed('journal')) sheet.toggle(); });

  // ---- from the game file, and back from a save
  for (const s of gb.config.quests || []) defineQuest(s);
  watchEvents();
  gb.phase('ui', function startOnce() {
    if (startOnce.done || !hero()) return; startOnce.done = true;
    for (const id of Q.order) { const q = Q.all[id]; if (q.auto !== false && !q.after && st(id).state === 'hidden') startQuest(id); }
    checkAchievements(); renderTrack();
  });
  gb.on('load', () => {
    for (const id of Q.order) { const q = Q.all[id]; if (q.auto !== false && !q.after && st(id).state === 'hidden') startQuest(id); }   // a save from before the quest existed
    for (const id of Q.order) { const s = st(id); for (const u of s.unlocks || []) { const p = u.split(':'); if (gb.kit.unlock) gb.kit.unlock(p[0], p[1]); } }
    if (!Q.tracked || st(Q.tracked).state !== 'active') Q.tracked = Q.order.find((k) => st(k).state === 'active') || null;
    renderTrack();
  });
  return { Q, PROG, startQuest, complete, achieve, addStat,
    kit: {
      quest: (spec) => { const q = defineQuest(spec); watchEvents(); if (q.auto !== false && !q.after && hero()) startQuest(q.id); return q.id; },
      startQuest: (id) => startQuest(id), completeQuest: (id) => complete(id), quests: () => Q.order.map(view),
      trackQuest: (id) => { if (Q.all[id]) { Q.tracked = id; renderTrack(); } return Q.tracked; }, trackedQuest: () => Q.tracked,
      questFlag: (name) => progress((g) => g.flag === name),
      achieve: (id) => achieve(id), achievements: () => ACH.map((a) => ({ id: a.id, title: a.title || a.id, got: !!PROG.achievements[a.id] })),
      addAchievement: (a) => { ACH.push(a); watchEvents(); checkAchievements(); },
      stat: (name) => PROG.stats[name] || 0, addStat: (name, n) => addStat(name, n),
      unlockForever: (kind, name) => unlockForever(kind, name), forever: () => PROG.unlocks.slice(),
      resetProgress: () => { PROG = blank(); keep(); }, journal: (open) => (open === false ? sheet.close() : sheet.open())
    } };
});
