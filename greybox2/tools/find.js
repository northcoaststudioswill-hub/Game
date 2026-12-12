#!/usr/bin/env node
/* Search Greybox in everyday words, offline, from the command line (no browser):
     node tools/find.js "wooden floor"        node tools/find.js "enemy that shoots" 12
   (in a game folder: node find.js "..."). It reads catalogue/index.json (or greybox-index.json beside it in a game) (written by node tools/catalogue.js from the engine's find kit) and scores the same
   way kit.find does in the game. */
const fs = require('fs'), path = require('path');
// ---- the interface index (catalogue/api.json, written by the build): use a kit without opening its source
//   node tools/find.js --api tactics     one kit: what it is, game-file sections, things, kit calls with arguments, events, notes, specs
//   node tools/find.js --event hurt      who emits an event, with which arguments, and who listens
//   node tools/find.js --call godPray    which kit has a kit call, and its arguments
//   node tools/find.js --kits [word]     every kit in one line each (filtered by a word)      --events  every event name
if (/^--(api|event|call|kits|events)$/.test(process.argv[2] || '')) {
  const AF = [path.join(__dirname, '..', 'catalogue', 'api.json'), path.join(__dirname, 'greybox-api.json')].find((f) => fs.existsSync(f));
  if (!AF) { console.error('No catalogue/api.json yet: run python3 build.py'); process.exit(2); }
  const A = JSON.parse(fs.readFileSync(AF, 'utf8')), cmd = process.argv[2].slice(2), arg = process.argv[3] || '', M = A.modules;
  const first = (d) => { const t = d.replace(/^[A-Z0-9 /&-]+:\s*/, '').split('\n').join(' '); const i = t.search(/\.\s/); return (i > 0 ? t.slice(0, i + 1) : t).slice(0, 150); };
  const obj = (o, f) => Object.keys(o).map((k) => f(k, o[k])).join(', ');
  if (cmd === 'kits') { const w = arg.toLowerCase(); for (const k of Object.keys(M)) if (!w || k.includes(w) || M[k].desc.toLowerCase().includes(w)) console.log(k + (M[k].on ? '' : ' (off)') + ': ' + first(M[k].desc)); }
  else if (cmd === 'events') console.log(Object.keys(A.events).map((e) => e + '(' + A.events[e].args + ')').join('  '));
  else if (cmd === 'event') { const hits = Object.keys(A.events).filter((e) => e === arg); const list = hits.length ? hits : Object.keys(A.events).filter((e) => e.toLowerCase().includes(arg.toLowerCase()));
    if (!list.length) { console.log('No event like "' + arg + '". node tools/find.js --events lists them.'); process.exit(1); }
    for (const e of list) { const v = A.events[e]; console.log(e + ' (' + v.args + ')\n  emitted by: ' + (v.from.join(', ') || '-') + '\n  heard by: ' + (v.to.join(', ') || '-')); } }
  else if (cmd === 'call') { let n = 0; for (const k of Object.keys(M)) for (const c of Object.keys(M[k].calls)) if (c === arg || (arg.length > 2 && c.toLowerCase().includes(arg.toLowerCase()))) { n++; console.log('kit.' + c + M[k].calls[c] + '   [' + k + ', ' + M[k].file + ']'); }
    if (!n) { console.log('No kit call like "' + arg + '".'); process.exit(1); } }
  else { const m = M[arg]; if (!m) { const near = Object.keys(M).filter((k) => k.includes(arg) || arg.includes(k)); console.log('No module "' + arg + '".' + (near.length ? ' Did you mean: ' + near.join(', ') : ' node tools/find.js --kits lists them.')); process.exit(1); }
    console.log('# ' + arg + '  [' + m.layer + ', ' + m.file + ', ' + m.lines + ' lines, ' + (m.on ? 'on' : 'off: "modules": { "' + arg + '": true }') + ']');
    console.log('needs: ' + (m.needs.join(', ') || '-') + '   uses: ' + (m.uses.join(', ') || '-'));
    console.log(m.desc);
    if (m.config.length) console.log('game file reads: ' + m.config.join(', '));
    if (m.things.length) console.log('things: ' + m.things.join(', '));
    if (Object.keys(m.calls).length) console.log('kit calls: ' + obj(m.calls, (k, v) => k + v));
    if (m.shared.length) console.log('shared as gb.' + arg + ': ' + m.shared.join(', '));
    if (Object.keys(m.emits).length) console.log('emits: ' + obj(m.emits, (k, v) => k + '(' + v + ')'));
    if (Object.keys(m.listens).length) console.log('listens: ' + Object.keys(m.listens).join(', '));
    if (m.notes.length) console.log('notes:\n' + m.notes.join('\n'));
    console.log('specs: ' + (m.specs.length ? m.specs.join(', ') + (m.specCount > m.specs.length ? ' (+' + (m.specCount - m.specs.length) + ' more)' : '') : 'none'));
  }
  process.exit(0);
}
const F = [path.join(__dirname, '..', 'catalogue', 'index.json'), path.join(__dirname, 'greybox-index.json')].find((f) => fs.existsSync(f));
if (!F) { console.error('No catalogue/index.json yet: run node tools/catalogue.js'); process.exit(2); }
const { words: WORDS, index: INDEX } = JSON.parse(fs.readFileSync(F, 'utf8'));
const STOP = new Set(['a', 'an', 'the', 'of', 'to', 'in', 'on', 'and', 'or', 'with', 'for', 'that', 'it', 'is', 'my', 'me', 'i', 'can', 'how', 'do', 'make', 'add', 'put', 'want', 'some', 'like', 'thing', 'things', 'need', 'should', 'game']);
const tokens = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter((w) => w.length > 1 && !STOP.has(w));
const widen = (ws) => { const out = new Map(); for (const w of ws) { out.set(w, 3); const b = w.replace(/s$/, ''); if (b !== w) out.set(b, 3); for (const x of tokens(WORDS[w] || WORDS[b] || '')) if (!out.has(x)) out.set(x, 2); } return out; };
const q = process.argv[2], n = +process.argv[3] || 8;
if (!q) { console.error('node tools/find.js "what you want" [how many]'); process.exit(2); }
const want = widen(tokens(q)), out = [];
for (const e of INDEX) {
  let score = 0;
  for (const [w, weight] of want) { if (e.words.includes(w)) score += weight * 2; else if (e.words.some((x) => x.startsWith(w) && w.length >= 3)) score += weight; else if (e.more.includes(w)) score += weight * 0.5; }
  if (score > 0) out.push(Object.assign({ score }, e));
}
out.sort((a, b) => b.score - a.score || (a.kind === 'kit call') - (b.kind === 'kit call'));
if (!out.length) { console.log('Nothing found for "' + q + '". Try other words, or look in CATALOG.md and KITS.md.'); process.exit(1); }
for (const r of out.slice(0, n)) console.log('- ' + r.name + '  [' + r.kind + ']\n    ' + r.what + '\n    use: ' + r.use);
