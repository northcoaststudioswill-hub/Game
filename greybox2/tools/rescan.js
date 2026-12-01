#!/usr/bin/env node
/* The catalogue's update path, step 1: what changed in the owner's repositories since the last scan.

     node tools/rescan.js            fetch every repo in catalogue/sources.json, compare each branch with
                                     catalogue/scan-state.json, and write catalogue/RESCAN.md: new branches, changed
                                     branches (folders and files touched, commit subjects), catalogue entries whose
                                     source files changed (stale), and one ready-to-send scan job per changed project
     node tools/rescan.js --no-fetch the same without fetching
     node tools/rescan.js --mark     after the scan jobs are done: record every branch as scanned now

   Step 2 is the scan itself (catalogue/SCAN_BRIEF.md, one job per changed project, new lines into
   catalogue/from-<project>-<date>.jsonl), step 3 is tools/update_catalogue.sh. muse is never read. */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const root = path.join(__dirname, '..'), C = path.join(root, 'catalogue');
const SRC = JSON.parse(fs.readFileSync(path.join(C, 'sources.json'), 'utf8')), STATE_F = path.join(C, 'scan-state.json');
const state = fs.existsSync(STATE_F) ? JSON.parse(fs.readFileSync(STATE_F, 'utf8')) : { scanned: null, branches: {} };
const args = process.argv.slice(2), mark = args.includes('--mark'), fetch = !args.includes('--no-fetch');
const skip = (p) => SRC.skip.some((s) => (s.startsWith('/') ? ('/' + p).includes(s) : p.startsWith(s)));
const git = (dir, a) => { try { return execFileSync('git', ['-C', dir].concat(a), { encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch (e) { return null; } };
const now = new Date().toISOString().slice(0, 10);
const found = {}, report = { fresh: [], changed: [], gone: [], missing: [] };
for (const R of SRC.repos) {
  const dir = path.resolve(root, R.path);
  if (!fs.existsSync(path.join(dir, '.git'))) { report.missing.push(R); continue; }
  if (fetch) git(dir, ['fetch', '--prune', '--quiet', 'origin']);
  const refs = (git(dir, ['for-each-ref', '--format=%(refname:short) %(objectname) %(committerdate:short)', 'refs/remotes/origin']) || '').split('\n').filter((l) => l && !/\/HEAD /.test(l) && !/^origin /.test(l));
  for (const line of refs) {
    const [ref, sha, date] = line.split(' '), key = R.name + '@' + ref.replace(/^origin\//, '');
    found[key] = { sha, date };
    const old = state.branches[key];
    if (old && old.sha === sha) continue;
    const entry = { key, repo: R, dir, ref, sha, date, old: old ? old.sha : null };
    if (old && git(dir, ['cat-file', '-e', old.sha + '^{commit}']) !== null) {
      entry.files = (git(dir, ['diff', '--name-only', old.sha, sha]) || '').split('\n').filter((f) => f && !skip(f));
      entry.log = (git(dir, ['log', '--format=%cs %s', old.sha + '..' + sha]) || '').split('\n').filter(Boolean).slice(0, 12);
      report.changed.push(entry);
    } else {
      entry.files = (git(dir, ['ls-tree', '-r', '--name-only', sha]) || '').split('\n').filter((f) => f && !skip(f));
      entry.log = (git(dir, ['log', '-5', '--format=%cs %s', sha]) || '').split('\n').filter(Boolean);
      report.fresh.push(entry);
    }
  }
}
for (const k of Object.keys(state.branches)) if (!found[k] && SRC.repos.some((R) => k.startsWith(R.name + '@')) && !report.missing.some((R) => k.startsWith(R.name + '@'))) report.gone.push(k);
if (mark) {
  fs.writeFileSync(STATE_F, JSON.stringify({ scanned: now, branches: found }, null, 1) + '\n');
  console.log('scan-state.json: ' + Object.keys(found).length + ' branches marked as scanned on ' + now);
  process.exit(0);
}
// group a branch's files by project folder (the top folder; or the second level under archive/games, src, ...)
const projectOf = (f) => { const p = f.split('/'); if (p[0] === 'archive' && p.length > 3) return p.slice(0, 3).join('/'); if (p[0] === 'characters' && p.length > 2) return p.slice(0, 2).join('/'); return p.length > 1 ? p[0] : '(root)'; };
// catalogue entries whose source file changed
const rows = [];
for (const f of fs.readdirSync(C).filter((q) => q.endsWith('.jsonl'))) for (const l of fs.readFileSync(path.join(C, f), 'utf8').split('\n')) { if (!l.trim()) continue; try { rows.push(Object.assign(JSON.parse(l), { _file: f })); } catch (e) { /* the checker reports bad lines */ } }
const stale = [];
for (const e of report.changed) for (const r of rows) {
  const src = String(r.source || '');
  if (src.startsWith(e.repo.name) && e.files.some((f) => src.includes(f))) stale.push({ id: r.id, file: r._file, branch: e.key });
}
// write RESCAN.md
const L = ['# Rescan', '', 'Made by `node tools/rescan.js` on ' + now + '. Last scan: ' + (state.scanned || 'never') + '.', '',
  '**' + report.fresh.length + ' new branches, ' + report.changed.length + ' changed branches, ' + stale.length + ' catalogue entries to recheck.**', '',
  'What to do: send each job below to a helper with `catalogue/SCAN_BRIEF.md` (the job fills in its blanks). Each writes',
  'new lines to its own `catalogue/from-<project>-' + now + '.jsonl`. Then run `tools/update_catalogue.sh`, look at the',
  'pictures for anything new, and when it is all in: `node tools/rescan.js --mark`.', ''];
if (report.missing.length) L.push('Not on this machine (clone them next to Game to include them): ' + report.missing.map((R) => R.name).join(', '), '');
if (report.gone.length) L.push('Branches gone since the last scan: ' + report.gone.join(', '), '');
const jobs = [];
for (const kind of ['fresh', 'changed']) {
  const list = report[kind]; if (!list.length) continue;
  L.push('## ' + (kind === 'fresh' ? 'New branches' : 'Changed branches'), '');
  for (const e of list.sort((a, b) => b.date.localeCompare(a.date))) {
    const groups = {}; for (const f of e.files) (groups[projectOf(f)] = groups[projectOf(f)] || []).push(f);
    L.push('### ' + e.key + ' (' + e.date + ')', '', e.log.map((s) => '- ' + s).join('\n'), '', '| Project folder | Files ' + (kind === 'fresh' ? '' : 'changed') + ' |', '|---|---|');
    for (const [g, fs2] of Object.entries(groups).sort((a, b) => b[1].length - a[1].length)) {
      L.push('| `' + g + '` | ' + fs2.length + ' |');
      if (g !== '(root)' && fs2.length && !/^(tests?|docs?|notes|\.github|play|v0\.\d+|alt)$/.test(g)) jobs.push({ repo: e.repo.name, dir: e.dir, ref: e.ref, folder: g, n: fs2.length, kind, files: fs2.slice(0, 40), old: e.old });
    }
    L.push('');
  }
}
// one job per project folder: the newest branch that touched it
const seen = new Set(), J = jobs.filter((j) => { const k = j.repo + ':' + j.folder; if (seen.has(k)) return false; seen.add(k); return true; });
L.push('## Scan jobs (' + J.length + ')', '');
J.forEach((j, i) => {
  L.push('### Job ' + (i + 1) + ': ' + j.repo + ' ' + j.folder, '', '```',
    'REPO: ' + j.dir, 'BRANCH: ' + j.ref, 'FOLDER: ' + j.folder,
    'WHAT: ' + (j.kind === 'fresh' || !j.old ? 'new: scan all of it' : 'changed since ' + j.old.slice(0, 10) + ': scan what is new (git -C <REPO> diff ' + j.old.slice(0, 10) + ' ' + j.ref + ' -- ' + j.folder + ')'),
    'FILES (' + j.n + '): ' + j.files.join(', ') + (j.n > 40 ? ' ...' : ''),
    'OUTPUT: catalogue/from-' + (j.repo + '-' + j.folder).replace(/[^a-z0-9]+/gi, '-').toLowerCase() + '-' + now + '.jsonl', '```', '');
});
if (stale.length) { L.push('## Catalogue entries whose source changed', '', 'Recheck these (update or replace their lines):', ''); for (const s of stale) L.push('- `' + s.id + '` in ' + s.file + ' (' + s.branch + ')'); L.push(''); }
fs.writeFileSync(path.join(C, 'RESCAN.md'), L.join('\n'));
console.log('RESCAN.md: ' + report.fresh.length + ' new branches, ' + report.changed.length + ' changed, ' + J.length + ' scan jobs, ' + stale.length + ' stale entries' + (report.missing.length ? '; not here: ' + report.missing.map((R) => R.name).join(', ') : ''));
