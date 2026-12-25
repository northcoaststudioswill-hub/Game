#!/usr/bin/env node
// Team message bus. Every message between teammates goes through here; the making-of document is generated from it.
// post:  node team/bus.mjs post --from Juno --to all|Moss|Leader --type pitch|reply|vote|question|answer|status|bug|handoff|review|decision "text"   (or pipe text on stdin with -)
//        optional --img team/shots/x.png   --ref <id you are replying to>
// read:  node team/bus.mjs read --me Juno          (unread messages for you or all; marks them read)
//        node team/bus.mjs tail 20                 (last N messages, everyone)
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)); const log = path.join(dir, 'log.jsonl');
const a = process.argv.slice(2), cmd = a.shift(), o = {}, rest = [];
while (a.length) { const x = a.shift(); if (x.startsWith('--')) o[x.slice(2)] = a.shift(); else rest.push(x); }
const all = () => fs.existsSync(log) ? fs.readFileSync(log, 'utf8').split('\n').filter(Boolean).map((l, i) => ({ id: i + 1, ...JSON.parse(l) })) : [];
const show = m => console.log(`#${m.id} [${m.t.slice(11, 16)}] ${m.from} -> ${m.to} (${m.type})${m.ref ? ' re #' + m.ref : ''}: ${m.text}${m.img ? '  [img ' + m.img + ']' : ''}`);
if (cmd === 'post') {
  let text = rest.join(' '); if (text === '-' || !text) text = fs.readFileSync(0, 'utf8').trim();
  if (!o.from || !text) { console.error('need --from and text'); process.exit(1); }
  fs.appendFileSync(log, JSON.stringify({ t: new Date().toISOString(), from: o.from, to: o.to || 'all', type: o.type || 'status', ref: o.ref ? +o.ref : undefined, img: o.img, text }) + '\n');
  const id = all().length; console.log('posted #' + id);
  if (o.img) { // freeze the picture as it was when posted, so later overwrites do not rewrite history
    const src = o.img.split(',')[0], f = [src, path.join(dir, '..', src), path.join(dir, 'shots', path.basename(src))].find(x => fs.existsSync(x)), keep = path.join(dir, 'shots/posted');
    if (f) { fs.mkdirSync(keep, { recursive: true }); fs.copyFileSync(f, path.join(keep, id + path.extname(f))); }
  }
} else if (cmd === 'read') {
  const f = path.join(dir, `.read-${o.me}`), last = fs.existsSync(f) ? +fs.readFileSync(f, 'utf8') : 0, ms = all();
  const mine = ms.filter(m => m.id > last && m.from !== o.me && (m.to === 'all' || m.to.split(',').includes(o.me)));
  mine.forEach(show); if (!mine.length) console.log('(nothing new)'); fs.writeFileSync(f, String(ms.length));
} else if (cmd === 'tail') all().slice(-(+rest[0] || 20)).forEach(show);
