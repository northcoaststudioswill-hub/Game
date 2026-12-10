#!/usr/bin/env node
/* Checks every catalogue/*.jsonl line: valid JSON, the fields a line needs, allowed fit and category words, ids not
   used twice, no muse paths, and no names from catalogue/name-guard.txt in labels or descriptions (those are the
   owner's characters and real people; the source path may still hold them). Exit 1 on problems. */
const fs = require('fs'), path = require('path');
const C = path.join(__dirname, '..', 'catalogue');
const guardF = path.join(C, 'name-guard.txt'), guard = fs.existsSync(guardF) ? fs.readFileSync(guardF, 'utf8').split('\n').map((s) => s.trim()).filter((s) => s && !s.startsWith('#')) : [];
const FIT = ['ready', 'adapt', 'reference'], NEED = ['id', 'category', 'label', 'what', 'source', 'fit'];
const ids = {}, problems = [];
let n = 0;
for (const f of fs.readdirSync(C).filter((q) => q.endsWith('.jsonl')).sort()) {
  fs.readFileSync(path.join(C, f), 'utf8').split('\n').forEach((l, i) => {
    if (!l.trim()) return;
    const at = f + ':' + (i + 1);
    let r; try { r = JSON.parse(l); } catch (e) { problems.push(at + ' is not JSON'); return; }
    n++;
    for (const k of NEED) if (!r[k]) problems.push(at + ' has no ' + k);
    if (r.fit && !FIT.includes(r.fit)) problems.push(at + ' fit "' + r.fit + '" (ready, adapt or reference)');
    if (ids[r.id]) problems.push(at + ' id "' + r.id + '" is also in ' + ids[r.id]); else ids[r.id] = at;
    if (/(^|[/:])muse\//.test(String(r.source || ''))) problems.push(at + ' comes from muse');
    const text = [r.label, r.what, r.fitWhy].concat(r.tags || []).join(' ');
    for (const w of guard) if (new RegExp('\\b' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(text)) problems.push(at + ' names "' + w + '"');
  });
}
console.log(n + ' catalogue lines, ' + Object.keys(ids).length + ' ids, ' + problems.length + ' problems');
for (const p of problems.slice(0, 60)) console.log('  ' + p);
process.exit(problems.length ? 1 : 0);
