// The first 20 minutes, dropped in: two curious players wander a new game with nobody telling them what to do. Each picks
// something nearby that catches the eye, walks over, tries it, pokes through its menu and moves on.
// SEED=1 MINS=20 node --import ./reg.mjs opening.mjs      Prints the log, then a summary (messages, prompts, dead ends, quiet spells).
import { start } from './common.mjs';
let s = +(process.env.SEED || 1) * 7919; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
const MINS = +(process.env.MINS || 20), S = await start({}), g = S.g, out = S.out;
const pos = (it) => (typeof it.pos === 'function' ? it.pos() : it.pos), clean = (x) => String(x).replace(/<[^>]+>/g, '');
const kind = (id) => id.replace(/[-_]?-?\d.*$/, '').replace(/^(npc|cr|rpet|hf\w+|door|exit|forage|mat|stray|poi|ws|home|gal)_?.*/, '$1');
const B = [0, 1].map((slot) => ({ slot, used: {}, goal: null, t: 0, st: 'pick', did: {}, dead: {}, lost: {}, prompt: {}, still: 0, picks: 0 }));
const mark = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; };
const act0 = g.audio.sfx; let lastNews = 0, quiet = [], news = 0; const msgs = { toast: 0, banner: 0 }, mins = [], long = {};
for (const k of ['toast', 'banner']) { const f = g[k].bind(g); g[k] = (p, a, b) => { msgs[k]++; const m = Math.floor(S.frames / 3600); mins[m] = (mins[m] || 0) + 1; if (S.frames - lastNews > 45 * 60) quiet.push(`${((S.frames - lastNews) / 60).toFixed(0)}s to ${(S.frames / 60).toFixed(0)}s`); lastNews = S.frames; if (k === 'toast' && clean(a).length > 130) long[clean(a)] = 1; return f(p, a, b); }; }
const err0 = () => g.playtest.errors.length + S.errors.length; let errs = err0();
const pick = (b, p) => {
  const c = [];
  for (const it of g.interactions.items.values()) {
    if (it.loc !== p.loc || /^plant_/.test(it.id) || b.used[it.id] > S.frames) continue; const q = pos(it); if (!q) continue;
    const d = Math.hypot(q.x - p.pos.x, q.z - p.pos.z); if (d > 70) continue; let l; try { l = it.label(p); } catch (e) { out('LABEL ' + it.id + ' ' + e.message); } if (!l) continue;
    c.push([d * (0.5 + rnd()) * (1 + (b.did[kind(it.id)] || 0) * 0.5), it]);
  }
  c.sort((a, z) => a[0] - z[0]); return c.length ? c[0][1] : null;
};
S.onFrame = () => {};
for (let f = 0; f < MINS * 3600; f++) {
  for (const b of B) {
    const p = S.P(b.slot); if (!p) continue; b.t++;
    if (!p.dialog && !p.menuOpen && p.mode === 'foot' && f % 6 === 0) { const l = p.prompt && clean(p.prompt.label).replace(/\d+/g, '#'); mark(b.prompt, l || '-'); }
    if (p.dialog || p.menuOpen) { S.stick(b.slot, 0, 0);
      if (b.t % 45 === 0) { b.picks++; const o = p.dialog && p.dialog.options || []; if (b.picks > 5 || !o.length) S.press(b.slot, 'b'); else { const ok = o.map((x, i) => i).filter((i) => !o[i].disabled && !/leave the game|new game|reset/i.test(o[i].label)); if (rnd() < 0.7 && ok.length) p.dialog.sel = ok[Math.floor(rnd() * ok.length)]; S.press(b.slot, 'a'); } b.goal = null; }
      continue; }
    if (b.t % 60 && b.st === 'busy') continue;
    if (p.mode !== 'foot' || p.emote || p.benchAt || p.fishing || p.court || p.photo || p.build || p.carry) { // enjoying something: give it a while, then stop
      b.st = 'in'; b.inT = (b.inT || 0) + 1; if (p.mode === 'vehicle') { S.stick(b.slot, Math.sin(f / 200) * 0.4, 0); S.set(b.slot, 'rt', b.inT < 1100); }
      if (b.inT > 1200) { S.set(b.slot, 'rt', false); S.stick(b.slot, 0, b.inT % 80 < 20 ? -1 : 0); if (b.inT % 40 === 0) S.press(b.slot, b.inT % 80 ? 'b' : 'x'); } if (b.inT === 3000) out(`${(f / 60).toFixed(0)}s P${b.slot + 1} can't get out of: ${S.st(b.slot)} emote=${p.emote} bench=${!!p.benchAt} fish=${!!p.fishing} court=${!!p.court} photo=${!!p.photo} build=${!!p.build} carry=${!!p.carry}`);
      continue; }
    b.inT = 0; b.picks = 0;
    if (!b.goal) { const it = pick(b, p); b.t = 0; b.det = null; if (it) { b.goal = it; b.lx = null; } else { const w = [[6, 10], [44, 22], [118, 40], [5, 120]][Math.floor(rnd() * 4)]; b.goal = { id: 'wander', pos: { x: w[0], z: w[1] }, loc: p.loc }; } }
    const q = pos(b.goal); if (!q || b.goal.loc !== p.loc) { b.goal = null; continue; }
    const d = Math.hypot(q.x - p.pos.x, q.z - p.pos.z);
    if (b.goal.id === 'wander' ? d < 8 || b.t > 900 : false) { b.goal = null; continue; }
    if (p.prompt && p.prompt.it === b.goal) { S.stick(b.slot, 0, 0); const id = b.goal.id, l = clean(p.prompt.label); b.used[id] = S.frames + 3600 * 4; mark(b.did, kind(id)); S.note(`P${b.slot + 1} tries "${l}" (${id})`); const n0 = msgs.toast + msgs.banner; S.press(b.slot, 'x'); b.goal = null; b.st = 'busy'; b.t = 1; b.check = { f, id, l, n0, h: JSON.stringify([p.loc, p.mode]) }; continue; }
    b.st = 'go'; S.steer(b.slot, b.det ? b.det.x : q.x, b.det ? b.det.z : q.z, { stop: 0.2 });
    if (b.det && b.t > b.det.t) b.det = null;
    if (b.t % 60 === 0) { if (b.lx !== null && Math.hypot(p.pos.x - b.lx, p.pos.z - b.lz) < 0.7) { const k = (b.tr = (b.tr || 0) + 1), sd = k % 2 ? 1 : -1, L = d || 1, r = 4 + (k % 5) * 2; b.det = { x: p.pos.x - (q.z - p.pos.z) / L * r * sd, z: p.pos.z + (q.x - p.pos.x) / L * r * sd, t: b.t + 100 }; } b.lx = p.pos.x; b.lz = p.pos.z; }
    if (b.t > 60 * 35) { b.used[b.goal.id] = S.frames + 3600 * 5; if (b.goal.id !== 'wander') mark(b.lost, `${b.goal.id} @${q.x.toFixed(0)},${q.z.toFixed(0)}`); b.goal = null; }
  }
  S.step(1);
  if (err0() > errs) { errs = err0(); out(`ERROR ${(f / 60).toFixed(0)}s ${JSON.stringify(g.playtest.errors.concat(S.errors).slice(-1)).slice(0, 500)}`); }
}
if (process.env.LOG) out(S.dump().slice(0, 60000));
out(`== seed ${process.env.SEED || 1}: ${MINS} min, day ${g.state.day} ${g.state.hour.toFixed(1)}h, money ${g.state.funds}, standing ${g.standing && g.standing.rep().toFixed(0)}, story ${g.state.story}, errors ${errs}`);
out(`messages: ${msgs.toast} toasts, ${msgs.banner} banners; per minute ${mins.map((x) => x || 0).join(' ')}`); out(`quiet over 45 s: ${quiet.join(', ') || 'none'}`);
for (const b of B) { const tot = Object.values(b.prompt).reduce((a, x) => a + x, 0); out(`P${b.slot + 1} did ${JSON.stringify(b.did)}`); out(`  prompts on screen: ${Object.entries(b.prompt).sort((a, z) => z[1] - a[1]).slice(0, 7).map(([k, v]) => `${k} ${(v / tot * 100).toFixed(0)}%`).join(' · ')}`); if (Object.keys(b.lost).length) out('  never reached: ' + Object.keys(b.lost).join(', ')); }
if (Object.keys(long).length) out('long toasts:\n  ' + Object.keys(long).join('\n  ')); process.exit(0);
