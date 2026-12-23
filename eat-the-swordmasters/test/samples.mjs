// Recordings, without having any: the list is right, the budget holds, made-up files served beside the page are played on the dot, go round without
// a gap, come out as loud as the list says, and nothing is lost when they are missing. Uses real MP3s if ffmpeg is here to make them.
import fs from 'fs';
import http from 'http';
import os from 'os';
import path from 'path';
import { spawnSync } from 'child_process';
import { launch, ok, done, errs, freeze } from './lib.mjs';
import { LIST, TOP, JSON_, README } from '../sound/make-list.mjs';
import { THEMES, STINGS } from '../src/score.js';
import { BLADES, ENEMIES } from '../src/data.js';
import { parts, meter, seam, know } from '../src/samples.js';
// as if every one of them had been recorded
know(Object.fromEntries(LIST.map((q) => [q.id, { ...q, n: [0], load: null }])));
const by = Object.fromEntries(LIST.map((q) => [q.id, q]));
// ---------------------------------------------------------------- the list
const here = (f) => fs.readFileSync(new URL('../sound/' + f, import.meta.url), 'utf8');
ok('list.json and README.md are what make-list.mjs makes', here('list.json') === JSON_ && here('README.md') === README);
ok('the first twenty are twenty, and every file is named once', new Set(TOP).size === 20 && TOP.every((t) => by[t]) && LIST.every((q) => README.split(`\`${q.n > 1 ? q.id + '-1' : q.id}.mp3\``).length === 2)); // prettier-ignore
ok(
  'every id once, every kind known',
  Object.keys(by).length === LIST.length && LIST.every((q) => ['music', 'loop', 'hit', 'voice', 'place'].includes(q.kind)),
);
{
  const bad = LIST.filter((q) => q.prompt.length > (q.kind === 'music' ? 2000 : 440) || /—|in the style of|undefined|\bNaN\b/i.test(q.prompt) || !(q.sec >= 0.5) || !(q.n >= 1) || !(q.db < 0) || !q.use); // prettier-ignore
  ok(
    'every one can be asked for',
    !bad.length,
    bad.map((q) => q.id),
  );
  const half = LIST.filter((q) => q.pair && (!by[q.pair] || by[q.pair].bpm !== q.bpm || by[q.pair].key !== q.key));
  ok(
    'both versions of a tune agree about speed and key',
    !half.length,
    half.map((q) => q.id),
  );
  const as = LIST.flatMap((q) => q.as || []),
    un = Object.keys(THEMES).filter((t) => !as.includes(t));
  ok('a recording planned for every tune', !un.length && as.every((t) => THEMES[t]), un);
  const KB = (f) => LIST.filter(f).reduce((a, q) => a + (q.sec * q.n * q.kbps) / 8, 0);
  ok(
    'before the first hunt: under a megabyte and a half',
    KB((q) => q.load === 'start') < 1536,
    Math.round(KB((q) => q.load === 'start')) + ' KB',
  );
  ok('the first two priorities are about 25 MB', KB((q) => q.pr < 3) < 29000, Math.round(KB((q) => q.pr < 3)) + ' KB');
}
// ---------------------------------------------------------------- the game asks for each of them, and for nothing else
{
  const src = fs.readFileSync(new URL('../src/audio.js', import.meta.url), 'utf8'),
    MAT = eval('({' + src.match(/export const MAT = \{([^}]*)\}/)[1] + '})'),
    keys = new Set([...src.matchAll(/^ {2}([a-z]\w*)(?:\(t|: \(t)/gm)].map((m) => m[1])),
    SW = eval('({' + src.match(/export const SWORDS = \{([^]*?)\n\};/)[1] + '})'),
    asks = new Set();
  for (const m of 'steel thin iron bone wood glass stone shell water fire string paper rough'.split(' '))
    for (const w of [0.1, 0.5, 0.9]) SW[m + w] = { w, l: 0.5, m };
  for (const S of Object.values(SW))
    for (const k of [...keys, 'hit', 'heavy', 'swing'])
      for (const e of [undefined, 'elder', ...Object.keys(MAT), ...Object.keys(ENEMIES || {}), 'hop'])
        for (const n of [0, 1, 2]) for (const p of parts(k, { k: e, n, id: e }, S, e && MAT[e])) asks.add(p.id);
  const never = LIST.filter((q) => !asks.has(q.id) && !/^(tune|sting|voice|air)_/.test(q.id)).map((q) => q.id);
  ok('the game can reach every effect in the list', !never.length, never);
  ok(
    'and every phrase',
    LIST.filter((q) => q.id.startsWith('sting_')).every((q) => STINGS[q.id.slice(6)]),
  );
  const lone = Object.keys(BLADES).filter((b) => SW[b] && !by[parts('hit', {}, SW[b])[0].id]);
  ok('every sword you can hold has a cut in it', !lone.length, lone);
}
// ---------------------------------------------------------------- the arithmetic
{
  const R = 32000,
    bpm = 118,
    beat = (60 / bpm) * R,
    N = R * 40,
    x = new Float32Array(N),
    pad = 0.05 * R;
  // a tune of eight bars, twice and a bit, with something different in each beat, a lead-in of nothing, and it fades at the end
  for (let b = 0; pad + b * beat < N; b++) {
    const f = 200 + 70 * ((((b % 32) * 7) % 13) + (b % 32 > 15 ? 3 : 0)),
      g = 0.3 + 0.1 * (((b % 32) * 5) % 7);
    for (let i = 0; i < beat; i++) {
      const j = Math.floor(pad + b * beat) + i;
      if (j < N) x[j] = g * Math.exp(-i / 3000) * Math.sin((2 * Math.PI * f * i) / R) * Math.min(1, (N - j) / (R * 2));
    }
  }
  const m = meter([x], R, false),
    s = seam([x], R, m, true),
    bars = (s.b - s.a) / ((60 / bpm) * 32);
  ok(
    'a tune goes round after a whole number of times through',
    Math.abs(bars - Math.round(bars)) * 32 * (60 / bpm) < 0.012 && bars > 0.9,
    bars.toFixed(4),
  );
  ok('nothing at the front is skipped', Math.abs(m.on - 0.05) < 0.008, m.on);
}
// ---------------------------------------------------------------- in the page, with files
const plain = new URL('.', process.env.GAME || new URL('../dist/index.html', import.meta.url)).pathname,
  wav = (x, R) => {
    const b = Buffer.alloc(44 + x.length * 2);
    b.write('RIFF', 0);
    b.writeUInt32LE(36 + x.length * 2, 4);
    b.write('WAVEfmt ', 8);
    b.writeUInt32LE(16, 16);
    b.writeUInt16LE(1, 20);
    b.writeUInt16LE(1, 22);
    b.writeUInt32LE(R, 24);
    b.writeUInt32LE(R * 2, 28);
    b.writeUInt16LE(2, 32);
    b.writeUInt16LE(16, 34);
    b.write('data', 36);
    b.writeUInt32LE(x.length * 2, 40);
    x.forEach((v, i) => b.writeInt16LE(Math.max(-1, Math.min(1, v)) * 32767, 44 + i * 2));
    return b;
  },
  lame = !spawnSync('ffmpeg', ['-version']).error,
  mp3 = (x, R) => {
    const w = wav(x, R);
    if (!lame) return w; // a browser looks at what is in a file, and not at what it is called
    const r = spawnSync('ffmpeg', ['-loglevel', 'error', '-i', '-', '-b:a', '96k', '-f', 'mp3', '-'], {
      input: w,
      maxBuffer: 1e8,
    });
    return r.stdout.length ? r.stdout : w;
  },
  R = 44100,
  made = {};
// a stand-in: a plain note with 60 ms of nothing in front of it, and at quite the wrong loudness
const body = (q) => {
  const n = Math.round(R * (q.loop ? 14 : q.sec)),
    x = new Float32Array(n),
    lead = R * 0.06;
  for (let j = lead; j < n; j++) {
    const t = (j - lead) / R;
    x[j] =
      0.23 *
      (q.loop ? 1 : Math.exp(-t * (q.kind === 'music' ? 0.5 : 9))) *
      Math.sin(2 * Math.PI * 440 * t) *
      (0.8 + 0.2 * Math.sin(2 * Math.PI * 4000 * t));
  }
  return x;
};
// a few of them in a folder of their own, and the game built with that folder as its recordings
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ets-sound-')),
  some = LIST.filter(
    (q) => q.load === 'start' || /^(tune_(shore|reeds_quiet|reeds_full)|sting_turn|voice_reed|page|ward|block)$/.test(q.id),
  );
fs.mkdirSync(tmp + '/in');
for (const q of some)
  for (let i = 1; i <= q.n; i++) {
    const k = [q.kind, q.sec, q.loop].join();
    made[k] = made[k] || mp3(body(q), R);
    fs.writeFileSync(`${tmp}/in/${q.n > 1 ? `${q.id}-${i}` : q.id}.mp3`, q.id === 'block' ? 'this is not a sound' : made[k]);
  }
const built = spawnSync('node', ['build.mjs', tmp + '/out'], {
  cwd: new URL('..', import.meta.url).pathname,
  env: { ...process.env, SOUND: tmp + '/in/' },
  encoding: 'utf8',
});
ok('build.mjs finds them', /recordings beside it/.test(built.stdout), built.stdout.trim() + built.stderr.slice(0, 200));
const files = fs.readdirSync(tmp + '/out/sound');
for (const f of files) if (/^ward/.test(f)) fs.unlinkSync(`${tmp}/out/sound/${f}`); // and one that is not there after all
let dir = tmp + '/out/',
  got = [];
const srv = http.createServer((a, r) => {
  const f = a.url.replace(/^.*\//, '');
  if (f && f !== 'favicon.ico') got.push(f);
  const at = f.endsWith('.mp3') ? `${dir}sound/${f}` : a.url === '/' ? dir + 'index.html' : null;
  if (!at || !fs.existsSync(at)) return (r.writeHead(404), r.end());
  r.writeHead(200, { 'content-type': at.endsWith('.mp3') ? 'audio/mpeg' : 'text/html' });
  r.end(fs.readFileSync(at));
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const b = await launch(),
  page = async (o = {}) => {
    const c = await b.newContext({ viewport: { width: 640, height: 360 }, ...o }),
      p = await c.newPage();
    p.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 300)));
    await p.goto(`http://127.0.0.1:${srv.address().port}/`);
    await p.waitForFunction(() => window.__ets);
    await freeze(p);
    return p;
  },
  about = (p) => p.evaluate(() => __ets.audio.samples.about()),
  settle = async (p, f, ms = 60000) => {
    for (const t = Date.now(); Date.now() - t < ms;) {
      const a = await about(p);
      if (f(a)) return a;
      await p.evaluate(() => __ets.audio.tick());
      await p.waitForTimeout(150);
    }
    return about(p);
  };
{
  const p = await page();
  got = [];
  await p.waitForTimeout(500);
  ok('nothing is fetched until somebody touches it', !got.length, got);
  await p.mouse.click(300, 200);
  await p.evaluate(() => __ets.audio.start());
  const a = await settle(p, (a) => a.on && a.have.length > 40 && !a.waiting),
    early = got.filter((f) => f.endsWith('.mp3')).map((f) => by[f.replace(/(-\d+)?\.mp3$/, '')]);
  ok('at the title only what the first hunt needs', a.on && early.length > 40 && early.every((q) => q.load === 'start'), [
    early.length,
    [...new Set(early.filter((q) => q.load !== 'start').map((q) => q.id))],
  ]);
  ok('and the title has its tune', a.have.includes('tune_title.mp3'));
  // ---- on the dot, and as loud as it was asked to be
  const D = await p.evaluate(
    async (list) => {
      const A = __ets.audio,
        out = [];
      // loudness is taken a little way in: a renderer that has only just been made is quiet for its first moments
      for (const [k, o, id] of list) {
        const on = (x) => {
          for (let i = 0; i < x.length; i++) if (Math.abs(x[i]) > 0.01) return i / 44.1;
          return 999;
        };
        const m = await A.measure(1.8, (play) => play(k, { ...o, at: 0.6 }), { quiet: 1 }),
          [l] = await A.render(1.2, (play) => play(k, o), { quiet: 1 });
        out.push([id, on(l), m.top, m.peak]);
      }
      return out;
    },
    [
      ['dash', {}, 'dash'],
      ['eat', {}, 'eat'],
      ['ok', {}, 'ok'],
      ['hit', { w: 'drowned', k: 'skit' }, 'cut_steel_mid'],
      ['parry', { n: 1 }, 'parry'],
      ['swing', { w: 'drowned', n: 0 }, 'swing_mid'],
    ],
  );
  ok(
    'never later than the moment it was asked for, whatever is in front of it in the file',
    D.every((d) => d[1] < 11),
    D.map((d) => `${d[0]} ${d[1].toFixed(1)}`).join(', ') + ' ms',
  );
  const off = D.filter((d) => !by[d[0]].under).map((d) => [d[0], +(d[2] - by[d[0]].db).toFixed(1)]);
  ok(
    'as loud as the list says',
    off.every((d) => Math.abs(d[1]) < 2.5),
    off,
  );
  ok(
    'and nothing clips',
    D.every((d) => d[3] < 0.97),
    D.map((d) => d[3]),
  );
  // ---- the music
  const mus = await p.evaluate(async () => {
    const A = __ets.audio,
      [l] = await A.render(30, (play, tick, music) => { music('title', 0); for (let t = 0; t < 30; t += 0.1) tick(t); }),
      R = 44100, W = R / 50, e = [];
    for (let i = 2 * R; i + W < l.length; i += W) { let s = 0; for (let j = 0; j < W; j++) s += l[i + j] ** 2; e.push(Math.sqrt(s / W)); }
    const mid = [...e].sort((a, b) => a - b)[e.length >> 1];
    return { low: Math.min(...e) / mid, high: Math.max(...e) / mid, db: 20 * Math.log10(mid) };
  }); // prettier-ignore
  // one steady note laid over itself is the worst there is: it can cancel, where a tune cannot
  ok('it goes round twice without a hole or a bump in it', mus.low > 0.4 && mus.high < 1.7, mus);
  ok('and is as loud as the list says, with the surf', Math.abs(mus.db - by.tune_title.db) < 4, mus.db.toFixed(1));
  // ---- home, and up
  await p.evaluate(() => __ets.audio.music('shore', 0));
  const h = await settle(p, (a) => a.have.some((f) => f.startsWith('page')) && a.have.includes('tune_shore.mp3') && !a.waiting);
  ok(
    'home brings what home needs',
    h.have.includes('tune_shore.mp3') && h.have.includes('sting_turn.mp3') && h.have.some((f) => f.startsWith('voice_reed')),
    h.have.length,
  );
  await p.evaluate(() => (__ets.audio.music('reeds', 1), __ets.audio.tick()));
  const r = await settle(
    p,
    (a) => a.have.includes('tune_reeds_full.mp3') && a.have.includes('tune_reeds_quiet.mp3') && !a.waiting,
  );
  ok('a floor has both of its versions', r.have.includes('tune_reeds_full.mp3') && r.have.includes('tune_reeds_quiet.mp3'));
  const x = await p.evaluate(async () => {
    const A = __ets.audio,
      f = async (heat) => (await A.measure(4, (play, tick, music) => { music('reeds', 1); A.heat(heat); for (let t = 0; t < 4; t += 0.1) (A.heat(heat), tick(t)); }, { quiet: 1 })).db;
    return [await f(0), await f(1)];
  }); // prettier-ignore
  ok('and changes over when it gets hot', x[1] - x[0] > 2, x);
  ok('one that is not there, and one that is rubbish, are only asked for once', await p.evaluate(async () => {
    const A = __ets.audio;
    for (let i = 0; i < 4; i++) (await A.measure(0.3, (play) => (play('ward'), play('block'))), await new Promise((r) => setTimeout(r, 300)));
    return (await A.measure(0.5, (play) => play('ward'), { quiet: 1 })).peak;
  }) > 0.02 && got.filter((f) => /^ward/.test(f)).length <= by.ward.n && got.filter((f) => /^block/.test(f)).length <= by.block.n, got.filter((f) => /^(ward|block)/.test(f)).length); // prettier-ignore
  // ---- a voice: it goes through babble.js, which speaks on the page's own clock, so watch what it starts
  const v = await p.evaluate(() => {
    const P = BaseAudioContext.prototype,
      o = P.createOscillator,
      f = P.createBufferSource;
    let osc = 0,
      buf = 0;
    P.createOscillator = function () {
      osc++;
      return o.call(this);
    };
    P.createBufferSource = function () {
      buf++;
      return f.call(this);
    };
    const line = 'You dropped your elbow. Again tomorrow.';
    __ets.babble.sound(__ets.babble.pace('reed', line), line);
    P.createOscillator = o;
    P.createBufferSource = f;
    return [osc, buf, __ets.audio.mouth() !== null];
  });
  ok('somebody speaks, and it is the recording', v[0] === 0 && v[1] === 1, v);
  const last = await about(p);
  ok(
    'the room it takes',
    last.fx < 50e6 && last.music < 140e6,
    `effects ${(last.fx / 1e6).toFixed(1)} MB, music ${(last.music / 1e6).toFixed(1)} MB (these files are short)`,
  );
}
// ---------------------------------------------------------------- a phone, and somewhere with no files at all
{
  dir = plain;
  got = [];
  const p = await page();
  await p.mouse.click(300, 200);
  await p.evaluate(() => __ets.audio.start());
  await p.waitForTimeout(600);
  const m = await p.evaluate(async () => [(await __ets.audio.measure(0.6, (play) => play('hit', { w: 'drowned', k: 'skit' }), { quiet: 1 })).top, (await __ets.audio.measure(3, (play, tick, music) => { music('reeds', 2); for (let t = 0; t < 3; t += 0.1) tick(t); }, { quiet: 1 })).db]); // prettier-ignore
  ok('with no files at all, everything is still heard', m[0] > -24 && m[1] > -36, m);
  ok('and nothing is asked for in vain', !got.length, got);
}
srv.close();
fs.rmSync(tmp, { recursive: true, force: true });
await done(b);
