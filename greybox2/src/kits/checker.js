/* CHECKER: reads a game and says, in plain words, what will go wrong before anyone plays it.

     errors     things that break the game: a thing type nothing makes, a locked door with no key anywhere, a quest that
                cannot be finished (not enough enemies of that kind, not enough coins in the world, a recipe or a shop
                good that does not exist, a goal outside the level), a mission or quest that names one that is not there,
                a character design that is missing
     warnings   things that will probably go wrong: something placed inside a wall or below the floor, the hero starting
                inside something, defeat goals or enemies without the health kit (nothing can die), a shop selling what
                is not for sale anywhere
     reach      places that matter (pickups, shops, signposts, portals, quest places) she cannot walk to from the start
                (path-finding; launch pads count; places up high are only tips, a jump or a climb may get there)
     tips       things worth a look: no checkpoint in a game that has health, a key with no door, flags only code can set,
                a very large number of pieces

   Menu > Check game (F10) lists them; tap one to go there (in the editor, it is picked). kit.checkGame() -> { errors,
   warnings, tips, items: [{ level, text, at, spec }] }. tests/check_game.js runs it on a game file from the command
   line and prints the report. */
GB.module('checker', { needs: ['level', 'ui', 'input', 'hero', 'motion'], uses: ['economy', 'enemies', 'quests', 'missions', 'levelkit', 'items', 'cast', 'editor', 'health', 'nav', 'links'] }, (gb) => {
  const L = gb.level, game = gb.game;
  const xyz = (a) => (Array.isArray(a) ? (a.length === 2 ? [a[0], 0, a[1]] : [a[0], a[1] || 0, a[2]]) : null);
  const fmt = (p) => (p ? '(' + p.map((v) => Math.round(v * 10) / 10).join(', ') + ')' : '');
  function inSolid(p, ownMesh) {
    const [x, y, z] = p;
    for (const s of L.solids) {
      if (s.mesh && s.mesh === ownMesh) continue;
      if (s.ramp) continue;
      if (x > s.x0 + 0.05 && x < s.x1 - 0.05 && z > s.z0 + 0.05 && z < s.z1 - 0.05 && y + 0.5 > s.y0 && y + 0.5 < s.y1 - 0.05) return s;
    }
    return null;
  }
  function check() {
    const items = [], add = (level, text, at, spec) => items.push({ level, text, at: at || null, spec: spec || null });
    const things = (game.things || []).slice(), placed = gb.placed().map((r) => r.spec);
    const all = placed.concat(things.filter((s) => !placed.includes(s)));
    const byType = (t) => all.filter((s) => s && s.type === t);
    const types = gb.kit.thingTypes ? gb.kit.thingTypes() : [];
    // ---- modules and thing types
    for (const name of Object.keys(game.modules || {})) if (!(name in gb.modules)) add('error', 'The game file switches on a module called "' + name + '", which does not exist.');
    for (const s of all) if (s && s.type && !types.includes(s.type)) add('error', 'A "' + s.type + '" thing is in the game file, but nothing makes that type' + (game.modules && game.modules[s.type] === false ? ' (its module is switched off)' : '') + '.', xyz(s.at), s);
    // ---- where things are
    const rm = L.room;
    for (const s of all) {
      if (!s || !s.at || ['box', 'ramp', 'building', 'door', 'mover', 'pool', 'interior', 'lift', 'river', 'world', 'walkers'].includes(s.type)) continue;
      const p = xyz(s.at); if (!p) continue;
      if (p[0] < rm.x0 || p[0] > rm.x1 || p[2] < rm.z0 || p[2] > rm.z1) add('warn', label(s) + ' is outside the level ' + fmt(p) + '.', p, s);
      else if (p[1] < -0.5 && !L.inWater(p[0], p[2]) && !L.inPit(p[0], p[2])) add('warn', label(s) + ' is below the floor ' + fmt(p) + '.', p, s);
      else if (['enemy', 'character', 'pickup', 'checkpoint', 'item', 'heart', 'key', 'crew'].includes(s.type) && inSolid(p)) add('warn', label(s) + ' is inside a wall or block ' + fmt(p) + '.', p, s);
    }
    const h = gb.hero.hero;
    if (h && h.state) { const p = [h.state.pos.x, Math.max(0, h.state.pos.y), h.state.pos.z], sp = game.spawn ? xyz(game.spawn) : p; if (inSolid(sp)) add('warn', 'The hero starts inside a block ' + fmt(sp) + '.', sp); }
    // ---- cast designs
    for (const s of byType('character')) if (typeof s.design === 'string' && !(game.cast || {})[s.design] && !['spider', 'shiba', 'rat', 'snake', 'eagle', 'ocelot', 'beetle'].includes(s.design)) add('error', 'A character uses the design "' + s.design + '", which is not in the cast.', xyz(s.at), s);
    // ---- doors, keys, switches
    const keys = byType('key').map((k) => k.name || 'gold'), switches = byType('switch').map((q) => q.id).filter(Boolean);
    const keyGiven = (name) => JSON.stringify(game.triggers || []).includes('"' + name + '"') || JSON.stringify(game.missions || []).includes('"key":"' + name + '"');
    for (const d of byType('door')) {
      if (!d.lock) continue;
      if (d.lock.startsWith('switch:')) { if (!switches.includes(d.lock.slice(7))) add('error', 'A door opens with the lever "' + d.lock.slice(7) + '", but there is no lever with that id.', xyz(d.at), d); }
      else if (!keys.includes(d.lock) && !keyGiven(d.lock)) add('error', 'A door is locked with the "' + d.lock + '" key, and there is no such key anywhere.', xyz(d.at), d);
    }
    for (const k of byType('key')) { const n = k.name || 'gold'; if (!byType('door').some((d) => d.lock === n)) add('tip', 'The "' + n + '" key opens no door.', xyz(k.at), k); }
    // ---- quests
    const health = !!gb.modules.health;
    const enemies = byType('enemy'), kinds = {}; for (const e of enemies) kinds[e.kind || 'grunt'] = (kinds[e.kind || 'grunt'] || 0) + 1;
    const E = gb.economy, goodsHere = {}; for (const p of byType('pickup')) goodsHere[p.what || 'coin'] = (goodsHere[p.what || 'coin'] || 0) + (p.n || 1);
    const lootMax = (what) => { if (!E) return 0; let n = 0; for (const e of enemies) for (const l of [].concat((E.LOOT[e.kind || 'grunt']) || [])) if (l.what === what) n += Array.isArray(l.n) ? l.n[1] : (l.n || 1); return n; };
    const shopsSell = byType('shop').flatMap((s) => s.sells || (E ? Object.keys(E.GOODS).filter((k) => k !== 'coin') : []));
    const qs = game.quests || [], qIds = qs.map((q) => q.id), mIds = (game.missions || []).map((m) => m.id);
    for (const q of qs) {
      const name = '"' + (q.title || q.id) + '"';
      if (q.after && !qIds.includes(q.after)) add('error', 'Quest ' + name + ' starts after "' + q.after + '", which is not a quest. It will never start.');
      for (const g of q.goals || []) {
        const n = g.n || 1;
        if (g.defeat) {
          const have = g.defeat === 'any' ? enemies.length : kinds[g.defeat] || 0;
          if (!health) add('warn', 'Quest ' + name + ' needs enemies defeated, but the health kit is off, so nothing can die. Add "health": true to modules.');
          if (have < n) add('error', 'Quest ' + name + ' needs ' + n + ' ' + (g.defeat === 'any' ? 'enemies' : g.defeat + 's') + ' defeated, but the level has ' + have + '.');
        }
        if (g.collect) {
          const items = gb.kit.itemTypes ? gb.kit.itemTypes() : [], isItem = items.includes(g.collect), have = (goodsHere[g.collect] || 0) + lootMax(g.collect) + (shopsSell.includes(g.collect) ? 999 : 0) + byType('item').filter((i) => i.item === g.collect).length;
          if (E && !E.GOODS[g.collect] && !isItem) add('error', 'Quest ' + name + ' needs "' + g.collect + '" collected, which is not a good or an item.');
          else if (have < n) add(goodsHere[g.collect] || lootMax(g.collect) ? 'warn' : 'error', 'Quest ' + name + ' needs ' + n + ' ' + g.collect + ', but the level has at most ' + have + ' (pickups and loot).');
        }
        if (g.reach) { const p = xyz(g.reach); if (p[0] < rm.x0 || p[0] > rm.x1 || p[2] < rm.z0 || p[2] > rm.z1) add('error', 'Quest ' + name + ' asks to reach ' + fmt(p) + ', which is outside the level.', p); else if (inSolid(p)) add('warn', 'Quest ' + name + ' asks to reach ' + fmt(p) + ', which is inside a block.', p); }
        if (g.craft && E && !E.RECIPES.some((r) => r.make === g.craft)) add('error', 'Quest ' + name + ' needs "' + g.craft + '" crafted, and there is no recipe for it.');
        if (g.craft && E && !byType('workbench').length) add('warn', 'Quest ' + name + ' needs crafting, and there is no workbench.');
        if (g.buy && !shopsSell.includes(g.buy)) add('error', 'Quest ' + name + ' needs "' + g.buy + '" bought, and no shop sells it.');
        if (g.mission && !mIds.includes(g.mission)) add('error', 'Quest ' + name + ' waits for the mission "' + g.mission + '", which does not exist.');
        if (g.flag) add('tip', 'Quest ' + name + ' waits for the flag "' + g.flag + '": only code (kit.questFlag) sets flags.');
      }
    }
    for (const a of game.achievements || []) if (a.when && a.when.quest && !qIds.includes(a.when.quest)) add('error', 'The achievement "' + (a.title || a.id) + '" waits for the quest "' + a.when.quest + '", which does not exist.');
    // ---- missions and triggers
    for (const t of game.triggers || []) {
      const w = t.when || {};
      for (const k of ['missionDone', 'missionStart']) if (w[k] && !mIds.includes(w[k])) add('error', 'A trigger waits for the mission "' + w[k] + '", which does not exist.');
      if (w.switch && !switches.includes(w.switch)) add('error', 'A trigger waits for the lever "' + w.switch + '", which does not exist.');
      for (const d of [].concat(t.do || [])) if (d.startMission && !mIds.includes(d.startMission)) add('error', 'A trigger starts the mission "' + d.startMission + '", which does not exist.');
    }
    // ---- shops and economy
    if (E) for (const s of byType('shop')) for (const g of s.sells || []) if (!E.GOODS[g] && !(gb.kit.itemTypes && gb.kit.itemTypes().includes(g))) add('error', 'The shop "' + (s.name || 'Shop') + '" sells "' + g + '", which is not a good or an item.', xyz(s.at), s);
    if (enemies.length && !health) add('warn', 'There are ' + enemies.length + ' enemies but the health kit is off: they can be knocked about but never beaten. Add "health": true to modules.');
    if (health && !byType('checkpoint').length) add('tip', 'Health is on but there is no checkpoint: players come back at the start.');
    // ---- can she get there: a walk from the start to every place that matters (path-finding), launch pads as
    // shortcuts. Things up high may need a jump or a climb the path-finder does not know: those are only tips.
    if (gb.nav && gb.nav.path && gb.hero.hero && gb.hero.hero.state) {
      const st = gb.hero.hero.state.pos, from = [st.x, st.z], memo = new Map();
      const walk = (a, b) => { const G = gb.nav.grid, p = gb.nav.path(a, b, { limit: (G && G.nx * G.nz) || 40000 }); return !!(p && p.length); };
      const pads = gb.links ? gb.links.PADS : [];
      const reach = (b) => {
        const k = Math.round(b[0]) + ',' + Math.round(b[1]); if (memo.has(k)) return memo.get(k);
        let ok = walk(from, b);
        if (!ok) for (const P of pads) if (walk(from, [P.a[0], P.a[2]]) && walk([P.b[0], P.b[2]], b)) { ok = true; break; }
        memo.set(k, ok); return ok;
      };
      const goals = [];
      for (const s of all) if (s && ['pickup', 'shop', 'signpost', 'portal', 'checkpoint', 'chest', 'workbench', 'flag', 'key'].includes(s.type) && s.at) goals.push({ at: xyz(s.at), what: label(s), spec: s });
      for (const q of game.quests || []) for (const g of q.goals || []) if (g.reach) goals.push({ at: xyz(g.reach), what: 'The place quest "' + (q.title || q.id) + '" sends her to' });
      // locked doors: one opens once its key (or lever) can be reached; walk again with those doors left out, until nothing changes
      const doors = gb.levelkit && gb.levelkit.LK ? gb.levelkit.LK.doors : [];
      if (doors.length && gb.nav.ignore) {
        const keys = all.filter((s) => s && s.type === 'key' && s.at), levers = all.filter((s) => s && (s.type === 'switch' || s.type === 'lever') && s.at), open_ = new Set();
        for (let round = 0; round < 8; round++) {
          let more = false;
          for (const d of doors) {
            if (open_.has(d)) continue;
            const lk = d.lock || '', got = !lk || (lk.startsWith('switch:') ? levers.some((s) => (s.id || s.name) === lk.slice(7) && reach([xyz(s.at)[0], xyz(s.at)[2]])) : keys.some((s) => (s.name || 'gold') === lk && reach([xyz(s.at)[0], xyz(s.at)[2]])));
            if (got) { open_.add(d); more = true; }
          }
          if (!more) break;
          gb.nav.ignore([...open_].map((d) => d.solid)); memo.clear();
        }
      }
      let n = 0, stuck = 0;
      for (const g of goals.slice(0, 80)) {
        if (!g.at) continue; n++;
        if (reach([g.at[0], g.at[2]])) continue;
        stuck++;
        const ground = L.base ? L.base(g.at[0], g.at[2]) : 0, high = g.at[1] > ground + 1.2;
        if (stuck <= 12) add(high ? 'tip' : 'warn', g.what + ' at ' + fmt(g.at) + (high ? ' is up high: walking cannot get there. Make sure a jump, climb, ladder or launch pad does.' : ' cannot be walked to from the start: walls, water or cliffs are in the way. Add a gap, a road, a bridge or a launch pad.'), g.at, g.spec);
      }
      if (stuck > 12) add('warn', (stuck - 12) + ' more places cannot be walked to.');
      if (gb.nav.ignore) gb.nav.ignore(null);
    }
    if (all.length > 1500) add('tip', 'The game has ' + all.length + ' pieces. Phones may slow down; the performance check can help.');
    return { errors: items.filter((i) => i.level === 'error').length, warnings: items.filter((i) => i.level === 'warn').length, tips: items.filter((i) => i.level === 'tip').length, items };
  }
  function label(s) {
    const def = gb.kit.thingDef && gb.kit.thingDef(s.type);
    return 'A ' + ((def && def.label) || s.type).toLowerCase() + (s.kind ? ' (' + s.kind + ')' : s.what ? ' (' + s.what + ')' : s.name ? ' "' + s.name + '"' : '');
  }
  // ---- the sheet
  const sheet = gb.ui.sheet('checkSheet', 'Check game', () => render());
  let last = null;
  const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const COL = { error: '#ff6a5a', warn: '#ffb020', tip: '#7fb8ff' }, WORD = { error: 'Problem', warn: 'Check', tip: 'Tip' };
  function render() {
    last = check();
    const h = ['<p class="note">' + (last.items.length ? last.errors + ' problem' + (last.errors === 1 ? '' : 's') + ', ' + last.warnings + ' to check, ' + last.tips + ' tip' + (last.tips === 1 ? '' : 's') + '. Tap one with a place to go there.' : 'No problems found.') + '</p>'];
    last.items.forEach((it, i) => h.push('<div class="row" data-i="' + i + '" style="border-left:3px solid ' + COL[it.level] + ';padding-left:8px;cursor:' + (it.at ? 'pointer' : 'default') + '"><b style="color:' + COL[it.level] + '">' + WORD[it.level] + '</b> ' + esc(it.text) + '</div>'));
    h.push('<div class="row"><button type="button" data-a="again">Check again</button></div>');
    sheet.body.innerHTML = h.join('');
  }
  gb.ui.tap(sheet.body, (e) => {
    if (e.target.closest('[data-a=again]')) return render();
    const el = e.target.closest('[data-i]'); if (!el || !last) return;
    const it = last.items[+el.dataset.i]; if (!it || !it.at) return;
    if (gb.kit.editing && gb.kit.editing()) { gb.kit.editCursor(it.at[0], it.at[1], it.at[2]); if (it.spec && gb.kit.editPick) gb.kit.editPick(it.spec); }
    else { gb.motion.teleport(gb.hero.hero, it.at[0] + 1.5, Math.max(0, it.at[1]), it.at[2] + 1.5); }
    sheet.close();
  });
  gb.input.action('checkGame', { keys: ['F10'], hint: 'check the game for problems', players: 'one', touch: { label: 'Check game', menu: true } });
  gb.phase('input', () => { if (gb.input.one.pressed('checkGame')) sheet.toggle(); });
  return { check, kit: { checkGame: () => { const r = check(); return { errors: r.errors, warnings: r.warnings, tips: r.tips, items: r.items.map((i) => ({ level: i.level, text: i.text, at: i.at })) }; } } };
});
