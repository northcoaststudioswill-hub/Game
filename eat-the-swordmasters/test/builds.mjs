// Is every way of playing worth playing? Bots draft toward each one and are timed against a hunt with no plan at all.
// node test/builds.mjs [runs] [styles|fusions|muts|forks|duets|swords|chance|learn ...]     SK=ok DIFF=swim
import { run } from './bot.mjs';
import { MUTATIONS, DEEP, BLADES } from '../src/data.js';
import { FUSIONS, FORKS, DUETS, STYLES, MAST, completes } from '../src/forge.js';
const N = +process.argv[2] || 24,
  what = process.argv.slice(3),
  SK = process.env.SK || 'ok',
  DF = process.env.DIFF || 'swim',
  on = (k) => !what.length || what.includes(k);
const many = (o, sk = SK) => {
  const R = Array.from({ length: N }, (_, i) => run(sk, DF, i + 1, typeof o === 'function' ? o(i) : o));
  return {
    t: R.reduce((a, r) => a + (r.time || r.log.reduce((x, l) => x + l.t, 0)), 0) / N,
    late: R.reduce((a, r) => a + r.log.reduce((x, l) => x + (l.f > 2 ? l.t : 0), 0), 0) / N,
    d: R.reduce((a, r) => a + r.tries, 0) / N,
    done: R.filter((r) => r.done).length,
    f: R.reduce((a, r) => a + (r.grown || []).length, 0) / N,
    any: R.filter((r) => (r.grown || []).length).length / N,
    R,
  };
};
const say = (n, q, b) =>
  console.log(
    `  ${n.padEnd(22)} ${(q.t / 60).toFixed(2)} min ${b ? ((q.t / b.t - 1) * 100).toFixed(0).padStart(4) + '%' : '    '}  last two floors ${(q.late / 60).toFixed(2)}${b ? ((q.late / b.late - 1) * 100).toFixed(0).padStart(5) + '%' : ''}  deaths ${q.d.toFixed(2)}  fusions ${q.f.toFixed(1)}${q.done < N ? '  UNFINISHED ' + (N - q.done) : ''}`,
  );
const base = many({ plan: 'none' });
say('no plan, no fusions', base);
if (on('chance')) {
  console.log('How many fusions turn up');
  for (const p of ['any', 'chase'])
    for (const sk of ['new', 'ok']) {
      const q = many({ plan: p }, sk);
      console.log(`  ${p} (${sk}): ${q.f.toFixed(2)} a hunt, at least one in ${(q.any * 100).toFixed(0)}%`);
      const c = {};
      q.R.forEach((r) => (r.grown || []).forEach((f) => (c[f.id] = (c[f.id] || 0) + 1)));
      if (sk === 'ok') console.log('   ', JSON.stringify(c), 'never:', FUSIONS.filter((f) => !c[f.id]).map((f) => f.id).join()); // prettier-ignore
    }
}
if (on('chance')) {
  const R = many({ plan: 'any' }).R;
  console.log(
    `  arts that changed: ${(R.reduce((a, r) => a + (r.sim ? Object.keys(r.sim.p.fork).length : 0), 0) / N).toFixed(2)} a hunt`,
  );
}
if (on('skill')) {
  console.log('Does playing better still pay, whatever you build?');
  for (const [n, o] of [
    ['no plan', { plan: 'none' }],
    ...Object.keys(STYLES).map((s) => [s, { plan: s }]),
    ['unfinished sword', { blade: 'stub' }],
    ['all mastered', { blade: 'drowned', know: 3, form: 1 }],
  ]) {
    const q = ['new', 'ok', 'good'].map((k) => many(o, k));
    console.log(
      `  ${n.padEnd(18)} deaths ${q.map((x) => x.d.toFixed(2)).join(' > ')}   minutes ${q.map((x) => (x.t / 60).toFixed(2)).join(' > ')}`,
    );
  }
}
if (on('styles')) {
  console.log('Styles, drafted for');
  for (const s in STYLES) say(s, many({ plan: s }), base);
}
// two mutations from the very start that do not go together, for a fair start
const L = MUTATIONS.map((m) => m.id),
  two = (i, k = 2) => {
    const p = { mut: {} };
    for (let j = 0; Object.keys(p.mut).length < k; j++) {
      const m = L[(i * 7 + j * 11 + 3) % L.length];
      if (!completes(p, m)) p.mut[m] = 1;
    }
    return Object.keys(p.mut);
  };
if (on('fusions') || FUSIONS.some((f) => what.includes(f.id))) {
  const b = many((i) => ({ plan: 'none', start: two(i) }));
  console.log('Fusions, held from the first room (against any two that do not fuse)');
  say('any two', b);
  for (const f of FUSIONS) if (on('fusions') || on(f.id)) say(f.id, many({ plan: 'none', start: f.of }), b);
}
if (on('crowned')) {
  const b = many((i) => ({ plan: 'none', start: two(i) }));
  console.log('Crowned: a fusion from the first room, and the rest of the hunt drafted to suit it');
  say('any two, no plan', b);
  for (const s in STYLES) {
    const L = FUSIONS.filter((f) => f.style === s);
    say(
      s,
      many((i) => ({ plan: s, start: L[i % L.length].of })),
      b,
    );
  }
}
if (on('muts')) {
  const b = many((i) => ({ plan: 'none', start: two(i, 1) }));
  console.log('Mutations, one held from the first room');
  say('any one', b);
  for (const m of [...MUTATIONS, ...DEEP]) say(m.id, many({ plan: 'none', start: [m.id] }), b);
}
if (on('forks') || what.some((k) => k.startsWith('art_')))
  for (const k in FORKS) {
    if (!on('forks') && !on('art_' + k)) continue;
    const o = { plan: 'none', way: 'spare', techs: k === 'cut' ? [] : [k], unripe: 1, start: ['sac'] };
    if (k === 'cut') delete o.techs;
    const b = many(o);
    say('art ' + k, b);
    for (const f of FORKS[k]) say('  ' + f.id, many({ ...o, fork: { [k]: f.id } }), b);
  }
if (on('duets')) {
  console.log('Arts played together');
  for (const d of DUETS) {
    const t = d.of.filter((k) => k !== 'cut'),
      o = { plan: 'none', way: 'spare', techs: t, unripe: 1, start: ['sac'] },
      b = many(o);
    say(d.of.join('+'), b);
    const q = many({ ...o, duets: d.id });
    say('  ' + d.id, q, b);
  }
}
if (on('swords')) {
  console.log('Swords');
  for (const k in BLADES) {
    say(k, many({ plan: 'none', blade: k }), base);
    if (MAST[k])
      for (const o of [{ know: 1 }, { know: 2 }, { know: 3, form: 1 }])
        say(`  ${o.form ? 'second form' : 'knows ' + o.know}`, many({ plan: 'none', blade: k, ...o }), base);
  }
}
if (on('learn')) {
  console.log('How many hunts it takes to learn a sword (steps known after each)');
  for (const k in MAST) {
    const lv = [0, 0, 0, 0, 0, 0];
    let st = 0;
    for (let i = 0; i < Math.min(N, 12); i++) {
      const mast = {};
      for (let h = 0; h < 6; h++) {
        const r = run(SK, DF, i * 6 + h + 1, { blade: k, mast, know: (mast[k] || {}).lv || 0 });
        lv[h] += (mast[k] || {}).lv || 0;
        st = Math.max(st, (r.st && r.st.streak) || 0);
      }
    }
    console.log(`  ${k.padEnd(10)} ${lv.map((v) => (v / Math.min(N, 12)).toFixed(1)).join('  ')}   best streak ${st}`);
  }
}
