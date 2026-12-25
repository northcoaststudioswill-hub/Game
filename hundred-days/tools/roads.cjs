// The campaign without the city: plays whole lives of script.js and sides/ in node, in a few milliseconds each, with nobody walking anywhere.
//   node tools/roads.cjs                     every road below: which ending, how many words from day 40 on, whether anybody went unwarned
//   node tools/roads.cjs <road> --read [from] the same life as it is read, from that day
//   node tools/roads.cjs <road> --state 100  what has been said and done by the last evening, for tools/endings.cjs
//   node tools/roads.cjs --any 3000          lives at random, with people lost at random: every ending there is, and anything said that shouldn't be
// SRC=<another worktree>/src plays that one (for words before and after). tools/bot.cjs plays the same roads on the real page.
const path = require('path'), fs = require('fs'), os = require('os'), { ROADS, prefer } = require('./roads.js');
const src = path.resolve(process.env.SRC || path.join(__dirname, '..', 'src')), args = process.argv.slice(2), flag = (f) => args.includes(f), num = (f, d) => (flag(f) && +args[args.indexOf(f) + 1]) || d;
const out = path.join(os.tmpdir(), `lhd-roads-${process.pid}.cjs`);
require('esbuild').buildSync({ stdin: { contents: `export { Campaign, BEATS } from './game/campaign.js'; export { Loop } from './game/loop/index.js'; export { CAST, KEYS } from './game/cast.js'; export { DAYS, ending } from './game/script.js';`, resolveDir: src }, bundle: true, platform: 'node', format: 'cjs', outfile: out, logLevel: 'error', nodePaths: [path.join(__dirname, '..', 'node_modules')] });
const M = require(out); fs.unlinkSync(out);
const count = (t) => (String(t || '').replace(/<[^>]+>/g, ' ').match(/[\p{L}\p{N}’'-]*[\p{L}\p{N}][\p{L}\p{N}’'-]*/gu) || []).length, val = (v, ...a) => (typeof v === 'function' ? v(...a) : v), V3 = () => ({ x: 0, y: 0, z: 0, length: () => 0, distanceTo: () => 0, clone: V3, set() {}, copy() {} });

function world(life) {
  const G = { day: 1, hour: 6, run: 1, frame: 1, dialog: null, ended: false, toasts: [] }, none = () => {}, quiet = { fx: none, at: none, click: none, bell: none, ui: none };
  const body = () => ({ pos: V3(), play: none, overlay: none });
  G.citizens = M.KEYS.map((k) => ({ dna: { id: M.CAST[k].id }, name: M.CAST[k].name, trust: 0, stopped: false, awake: true, state: 'idle', pos: V3(), body: body(), low: ['marrow', 'jory', 'nettle', 'osric', 'mina', 'dob'].includes(k), startChat: none, endChat: none, placeForHour: none, schedule: [], offset: 0 }));
  Object.assign(G, {
    player: { pos: V3(), energy: 1, state: 'free', body: body(), move: { high: false, reset: none }, env: {}, cap: () => 1 }, cam: {}, sound: quiet, rumble: none, save: none, refreshChat: none, guide: { note: none, stop: none, hidden: true }, world: { flare: 0, lamps: [], resolve: none },
    toast: (t) => G.toasts.push(t), later: (ms, f) => f(), fadeOut: (f) => f(), closeDialog: () => { G.campaign.closed(); G.dialog = null; G.player.state = 'free'; }, reserveNow: () => Math.max(0, Math.min(1, 1 - (G.day - 1 + G.hour / 24 - G.quest.bonus) / 100)),
    bond: (c, n) => { c.trust = Math.min(9, c.trust + n / 2.6); }, sour: (c, n) => { c.trust = Math.max(1, c.trust - n * 0.8); },
    quest: { stage: 0, given: [], have: [], bonus: 0, helpers: 0, newDay: () => false }, projects: { mender: { stage: 0, asked: {}, carry: 0, delivered: 0 }, menderOpen: false, musicOn: false, lamps: { relit: 0 } },
    events: { stopped: [], helped: 0, isRitualDay: (d) => d % 10 === 0 && d < 100, fallen: () => [], wontWake: () => false }, courier: { delivered: 12, gains: { has: () => true, S: {} }, told: { table: 1 }, dead: { S: { opened: 1 } }, ending: () => [], carrying: () => [], table: () => [], jobs: [], byId: () => null, next: () => null, pass: none, restingPlace: () => ({ pos: V3(), where: 'there' }) },
    stories: { endings: () => [], st: () => ({}), meetings: () => [], state: {} }, action: { enabled: true, rhythm: { shifts: 1 }, lamprun: { stats: { nights: 1 }, due: () => false } }, high: { S: { plates: [] }, begin: none }, low: { sync: none, people: [], spot: () => null, lowerBridge: none }, rooms: { spot: () => null, home: {}, S: {} }, fight: { armed: true, learn: none }, ui: { notices: {} }, errands: { list: [], dare: none }, still: null, strands: null, weather: {},
  });
  G.loop = new M.Loop(G); G.loop.save = none; G.loop.D.life = life; G.panel = none; G.campaign = new M.Campaign(G); G.campaign.spot = () => ({ pos: V3(), yaw: 0 }); if (life > 1) G.loop.uses.begin(G.campaign.S); return G;
}
const tick = () => new Promise((r) => setTimeout(r, 1));

/** One life. how: { life, know, choose(id, labels, S, C), came(node), lost: { day: [keys] }, eve, skip(id, S) } */
async function live(how) {
  const G = world(how.life || 1), C = G.campaign, page = [], L = { words: {}, page, wrong: [], G, C, scenes: [], late: {} }; let n = 0;
  for (const k of how.know || []) G.loop.D.know[k] = { line: k, life: 1, day: 1 };
  const say = (id, who, text, opts = []) => { const all = [text, ...opts.map((o) => String(o[0]))]; for (const t of all) if (t === undefined || /undefined|\[object|NaN|\bnull\b/.test(t) || (typeof t === 'string' && !t.trim() && t !== '')) L.wrong.push(`${id}: “${String(t).slice(0, 70)}”`); const w = all.reduce((a, t) => a + count(t), 0); L.words[G.day] = (L.words[G.day] || 0) + w; if (id !== 'day') L.scenes.push([G.day, id, w]); page.push([G.day, id, who, text, opts.map((o) => String(o[0]).replace(/<[^>]+>/g, ''))]); };
  let cur = null; G.sceneShow = (o) => { cur = o; };
  const ready = () => M.BEATS.filter((b) => C.open(b) && !(b.idle?.(C.S, C)) && !L.late[b.id + G.day]);
  C.auto = (q) => (how.came ? how.came(q, C.S, C) : q.wind ? 'good' : 'won');
  const lastly = async (b) => { // a scene, to its end
    const id = b.id, c = b.who ? C.c(C.whoKey(b)) : null; G.dialog = c ? { c, name: c.name, sub: '' } : null; if (c && !c.trust) c.trust = 1; cur = null; C.play(b, c); let guard = 0;
    while ((C.run || C.away) && guard++ < 300) {
      if (!cur) { await tick(); continue; } const o = cur; cur = null; if (!o.opts?.length) { if (C.run) await tick(); continue; }
      const labels = o.opts.map(([t]) => String(t).replace(/<[^>]+>/g, '')); say(id, o.voice?.name || (o.note ? '-' : o.title), o.text, o.opts); const i = labels.length > 1 ? how.choose(id, labels, C.S, C) : 0; if (labels.length > 1) page.at(-1).push(i); o.opts[i][1]();
    }
    if (cur) say(id, cur.voice?.name || '-', cur.text, []); if (guard >= 300) L.wrong.push(`${id} doesn’t end`); G.dialog = null; G.player.state = 'free';
  };
  const task = (b) => { const S = C.S, Q = G.quest; switch (b.id) {
    case 'fall': S.corra = how.cart ? 'cart' : 'you'; S.at.corra = 14; break; case 'oil2': G.projects.menderOpen = !how.shut; break;
    case 'crew': S.pledged = M.KEYS.filter((k) => !C.c(k).stopped).slice(0, 9); break;
    case 'turn': if (how.turn && G.day >= 60 && G.day < 100 && G.day % 10 === 0) { Q.stage = 4; Q.bonus = 6 + how.turn; Q.helpers = how.turn; break; } return false;
    case 'collect': S.last = { dmitri: 'held', perrin: 'held', casimir: 'held' }; for (const k in S.last) if (C.c(k).stopped) S.last[k] = 'sent'; break; case 'deliver': for (const k in S.last) S.last[k] = 'sent'; break;
    case 'effects': S.given.push(...C.effectsLeft().map((k) => `${S.lost}:${k}`)); break; } return true; };
  const days = how.daily ? Array.from({ length: 100 }, (_, i) => i + 1) : Object.keys(M.DAYS).map(Number);
  for (const day of days) {
    if (how.lost) for (const [d, l] of Object.entries(how.lost)) if (+d <= day) for (const k of l) if (!C.c(k).stopped) C.stop(k, +d);
    C.passed = null; G.day = day; G.hour = 6; C.newDay(day); for (const c of G.citizens) if (c.trust && day % 10 === 0) c.trust = Math.min(9, c.trust + (how.kind ?? 0.5));
    const D = M.DAYS[day]?.dawn, news = (C.passed?.lines || []).join(' '); if (D || news) say('day', '-', `${news} ${val(D, C.S, C) || ''}`, [['x']]);
    if (day === 60 && how.turn && G.quest.stage < 2) G.quest.stage = 3;
    for (let i = 0; i < 80 && n < 4000; i++, n++) {
      const l = ready().filter((b) => (b.main || (b.eve && how.eve !== false)) && !(b.hours && G.hour >= b.hours[1]) && !how.skip?.(b.id, C.S, b)); const b = l.sort((x, y) => (x.hours?.[0] ?? 12) - (y.hours?.[0] ?? 12))[0]; if (!b) break;
      if (how.until && b.day === 100 && b.hours?.[0] >= 19) { L.late[b.id + G.day] = 1; continue; }
      if (b.skip?.(C.S, C)) { C.finish(b, true); continue; }
      if (b.hours && G.hour < b.hours[0]) G.hour = b.hours[0] + 0.05;
      if (b.scene) { for (const f of ['label', 'goal', 'short']) { const t = val(b[f], C.S, C); if (b.goal && f !== 'label' && (!t || /undefined|null/.test(t))) L.wrong.push(`${b.id}.${f}: ${t}`); } await lastly(b); if (!C.S.done[b.id]) { if (G.fell) { L.fell = b.id; return L; } L.late[b.id + G.day] = 1; } }
      else if (b.test) { if (task(b)) { if (!b.test(C.S, C) && !['round', 'crank', 'table', 'whistle', 'crate', 'lamps2', 'winding10', 'winding40', 'winding90', 'count', 'turn'].includes(b.id)) L.late[b.id + G.day] = 1; C.finish(b, true); } else L.late[b.id + G.day] = 1; } else C.finish(b, true);
    }
  }
  G.hour = 23.999; const e = (L.ending = C.ending()); for (const p of [e.title, ...e.paras]) if (!p || /undefined|null|\[object|NaN/.test(p)) L.wrong.push(`ending ${e.id}: ${p}`); page.push([100, 'ENDING', e.id, `${e.title}\n${e.paras.join('\n')}`]);
  for (const l of C.S.losses) if (l.warned === null && l.why) L.wrong.push(`${l.key} lost without warning`);
  return L;
}
const from40 = (L) => Object.entries(L.words).reduce((a, [d, n]) => a + (+d >= 40 ? n : 0), 0);
const seeded = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

(async () => {
  if (flag('--any')) {
    const N = num('--any', 1000), ends = {}, wrong = new Map(), seen = new Set(), scenes = new Set(), r = seeded(num('--seed', 7)); let w = 0;
    for (let i = 0; i < N; i++) {
      const lost = {}, k = Math.floor(r() * 4); for (let j = 0; j < k; j++) (lost[30 + Math.floor(r() * 70)] ||= []).push(M.KEYS[Math.floor(r() * M.KEYS.length)]);
      const out = r() < 0.12, L = await live({ life: r() < 0.5 ? 1 : 3, know: out ? ['watch.ring', 'share.passing', 'mend.catch'] : [], kind: r(), eve: r() < 0.7, lost: r() < 0.5 ? lost : null, turn: r() < 0.3 ? 4 + Math.floor(r() * 12) : 0, came: (q) => (q.wind ? (r() < 0.7 ? 'good' : 'poor') : q.climb ? (r() < 0.7 ? 'won' : 'lost') : r() < 0.15 && q.talk ? 'talk' : r() < 0.7 ? 'won' : 'lost'),
        choose: (id, l) => { const g = seeded(1 + Math.floor(r() * 1e9)); return Math.floor((g(), g()) * l.length); }, skip: (id) => { if (!lost._m) lost._m = {}; return (lost._m[id] ??= r() < 0.08); } }).catch((e) => ({ wrong: [`threw: ${e.stack.split('\n').slice(0, 3).join(' ')}`], words: {}, scenes: [] }));
      const id = L.ending?.id || '-'; ends[id] = (ends[id] || 0) + 1; for (const [, s] of L.scenes) scenes.add(s); for (const x of L.wrong) wrong.set(x, (wrong.get(x) || 0) + 1); w += from40(L); void seen;
    }
    console.log(Object.entries(ends).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k.padEnd(14)} ${n}`).join('\n')); console.log(`words from day 40, on average: ${Math.round(w / N)}`); const never = M.BEATS.filter((b) => b.scene && !scenes.has(b.id)).map((b) => b.id); console.log(never.length ? `never played: ${never.join(' ')}` : 'every scene has been played'); console.log(wrong.size ? `WRONG\n${[...wrong].map(([x, n]) => `  ${n}x ${x}`).join('\n')}` : 'nothing wrong'); process.exit(wrong.size ? 1 : 0);
  }
  if (flag('--state')) { const R = ROADS[args.find((a) => ROADS[a])], L = await live({ life: R.life || 1, know: R.know, turn: R.turn, until: true, choose: (b, labels) => prefer(R, b, labels) }); console.log(JSON.stringify({ S: L.C.S, turned: L.G.quest.stage >= 4, bonus: L.G.quest.bonus, open: L.G.projects.menderOpen })); return; }
  const only = args.filter((a) => !a.startsWith('--') && ROADS[a]); let bad = 0;
  for (const id of only.length ? only : Object.keys(ROADS)) {
    const R = ROADS[id], L = await live({ life: R.life || 1, know: R.know, eve: !flag('--brisk') && R.eve !== false, turn: R.turn, came: R.lose ? (q) => (q.wind ? 'poor' : 'lost') : null, skip: (b) => R.skip?.includes(b), choose: (b, labels) => prefer(R, b, labels) });
    const good = L.ending.id === R.ends && !L.wrong.length; if (!good) bad++;
    if (flag('--read')) for (const p of L.page.filter(([d]) => d >= num('--read', 40))) console.log(`${String(p[0]).padStart(3)} ${p[1]} ${p[2] === '-' ? '' : p[2] + ':'} ${p[3].replace(/<br>/g, ' ')}${p[4]?.length ? `\n      [${p[4].map((o, i) => (i === p[5] ? `*${o}*` : o)).join('] [')}]` : ''}`);
    if (flag('--scenes')) console.log(L.scenes.filter(([d]) => d >= 40).reduce((m, [d, s, w]) => (m.set(s, (m.get(s) || 0) + w), m), new Map()));
    console.log(`${good ? 'ok    ' : 'NOT ok'} ${id.padEnd(16)} ${L.ending.id.padEnd(13)} ${String(from40(L)).padStart(5)} words from day 40${L.wrong.length ? `  ${L.wrong.join(' | ')}` : ''}${L.ending.id !== R.ends ? `  (should be ${R.ends})` : ''}`);
  }
  process.exit(bad ? 1 : 0);
})();
