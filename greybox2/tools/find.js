#!/usr/bin/env node
/* Search Greybox in everyday words, offline, from the command line (no browser):
     node tools/find.js "wooden floor"        node tools/find.js "enemy that shoots" 12
   (in a game folder: node find.js "..."). It reads catalogue/index.json (or greybox-index.json beside it in a game) (written by node tools/catalogue.js from the engine's find kit) and scores the same
   way kit.find does in the game. */
const fs = require('fs'), path = require('path');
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
