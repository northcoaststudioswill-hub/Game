#!/usr/bin/env node
/* Writes CATALOG.md: every piece the generator can place today (read from the engine's catalogue kit), sorted by
   category, then what other games in the repository have that is not in Greybox yet (catalogue/*.jsonl), sorted by
   how easily it would come in. Run it after changing the catalogue: node tools/catalogue.js */
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('game.greybox.js')) { r.writeHead(200, { 'content-type': 'text/javascript' }); r.end(''); return; }
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'text/javascript' }); r.end(d); }); }).listen(0, async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader'] }), p = await b.newPage();
  await p.addInitScript(() => { Object.defineProperty(window, 'GREYBOX_GAME', { get: () => ({ modules: { health: true, dialogue: true }, things: [], missions: [], triggers: [] }), set: () => {} }); });
  await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html');
  await p.waitForFunction(() => window.greybox && greybox.kit && greybox.kit.catalogue, null, { timeout: 30000 });
  const all = await p.evaluate(() => greybox.kit.catalogue().map((e) => Object.assign(e, { place: e.places ? JSON.stringify(greybox.kit.catalogueSpec(e.id, 0, 0)) : JSON.stringify(greybox.kit.catalogueGame(e.id)) })));
  const findIndex = await p.evaluate(() => (greybox.kit.findIndex ? { words: greybox.kit.findWords(), index: greybox.kit.findIndex() } : null));
  if (findIndex) fs.writeFileSync(path.join(root, 'catalogue', 'index.json'), JSON.stringify(findIndex));
  await b.close(); srv.close();
  const CAT = { characters: 'Characters from your games', bodies: 'Bodies', creatures: 'Creatures', enemies: 'Enemies', people: 'People', rides: 'Rides and companions', floors: 'Floors and materials', ground: 'Ground pieces', play: 'Things to play on', puzzles: 'Locks, goals and hazards',
    props: 'Props', furniture: 'Furniture and decor', rooms: 'Furnished groups', street: 'Street and building details', buildings: 'Buildings', setpieces: 'Set pieces', nature: 'Nature', water: 'Water', lights: 'Lights and healing', items: 'Items (in the hand)', goods: 'Goods (in the pouch)', maps: 'Whole maps', weather: 'Weather and time', music: 'Music', ambience: 'Ambience' };
  const L = ['# Greybox catalogue', '', 'Made by `node tools/catalogue.js`. Do not edit by hand.', '',
    'Everything the generator can plug in, sorted and labelled. No names and no stories: each piece says what it is.',
    'In a game or a script: `greybox.kit.catalogue({ cat, tags, text })` lists pieces, `kit.catalogueSpec(id, x, z)` gives the',
    'things to put in a game file, `kit.cataloguePlace(id, x, z)` places them, `kit.catalogueDress({ area, tags, n, seed, avoid })`',
    'fills an area with matching pieces at free spots, and `kit.catalogueGame(id)` gives a game-file part (maps, weather, music).',
    'The prompter (kits/pitch) dresses towns, arenas and open areas this way.', '',
    '**' + all.length + ' pieces ready**, in ' + new Set(all.map((e) => e.cat)).size + ' groups. Then **To bring in**: what other games in this repository have that Greybox does not yet.', '', '## Contents', ''];
  for (const c of Object.keys(CAT)) { const n = all.filter((e) => e.cat === c).length; if (n) L.push('- [' + CAT[c] + '](#' + CAT[c].toLowerCase().replace(/[^a-z0-9 -]/g, '').replace(/ /g, '-') + ') (' + n + ')'); }
  L.push('- [To bring in](#to-bring-in)', '');
  for (const c of Object.keys(CAT)) {
    const es = all.filter((e) => e.cat === c); if (!es.length) continue;
    L.push('## ' + CAT[c], '', '| Piece | What it is | Tags | Ground | id |', '|---|---|---|---|---|');
    for (const e of es) L.push('| **' + e.label + '** | ' + e.what.replace(/\|/g, '/') + ' | ' + e.tags.join(', ') + ' | ' + (e.size[0] ? e.size[0] + ' x ' + e.size[1] + ' m' : 'whole game') + ' | `' + e.id + '` |');
    L.push('');
  }
  // to bring in
  const FROM = { 'from-nck-characters.jsonl': 'The character library (North Coast Kit: every character, creature and rig, described by shape)',
    'from-nck-kit.jsonl': 'The North Coast Kit toolset and its standout modules',
    'from-games-a.jsonl': 'Archived games: RPGs, brawlers, platformers, adventure and strategy (North Coast Kit archive)',
    'from-games-b.jsonl': 'Archived games: sports, racing, sims, open world and the console cartridges (North Coast Kit archive)',
    'from-game-branches.jsonl': 'Newer work in the Game repo (projects and updates after 26 Nov)',
    'from-other-repos.jsonl': 'Newer work in the other repos (itsforfun, oz, renderit, kira)',
    'from-pocket-lantern.jsonl': 'Pocket Lantern (the 2D console games in ../src)',
    'from-greybox-v22.jsonl': 'Greybox v22 (../greybox; ../greybox-classic is the same apart from docs)' };
  for (const f of fs.readdirSync(path.join(root, 'catalogue'))) if (f.endsWith('.jsonl') && !FROM[f]) FROM[f] = f.replace(/^from-|\.jsonl$/g, '');
  const FIT = { ready: 'Ready: data that converts almost directly', adapt: 'Adapt: a system worth rebuilding in 3D', reference: 'Reference: ideas, colours and layouts only' };
  L.push('## To bring in', '', 'Found by scanning the repository. `../muse/` was not opened. Characters are described by shape only.', '');
  let total = 0;
  for (const f of Object.keys(FROM)) {
    if (!fs.existsSync(path.join(root, 'catalogue', f))) continue;
    const rows = fs.readFileSync(path.join(root, 'catalogue', f), 'utf8').split('\n').filter((l) => l.trim().startsWith('{')).map((l) => { try { return JSON.parse(l); } catch (e) { return null; } }).filter((r) => r && r.inG2 !== 'yes');
    total += rows.length;
    L.push('### From ' + FROM[f], '');
    for (const fit of Object.keys(FIT)) {
      const rs = rows.filter((r) => r.fit === fit).sort((a, b) => String(a.category).localeCompare(String(b.category))); if (!rs.length) continue;
      L.push('**' + FIT[fit] + '** (' + rs.length + ')', '', '| Group | Piece | What it is | How it would plug in | Where |', '|---|---|---|---|---|');
      for (const r of rs) L.push('| ' + (r.category || '')  + ' | **' + r.label + '** | ' + r.what.replace(/\|/g, '/') + ' | ' + String(r.fitWhy || '').replace(/\|/g, '/') + ' | `' + r.source + '` |');
      L.push('');
    }
  }
  const at = L.indexOf('## To bring in'); L.splice(at + 2, 0, '**' + total + ' things** found across the repositories that Greybox does not have yet (things it already has are left out).', '');
  fs.writeFileSync(path.join(root, 'CATALOG.md'), L.join('\n'));
  console.log('CATALOG.md:', all.length, 'pieces');
});
