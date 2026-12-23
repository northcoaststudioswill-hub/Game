// Mix meter: node tools/mix.mjs
//
// Plays a set of scenes in headless Chromium with the real audio graph running, and measures, for each:
//   score  — the music bus (core/score.js), before the master
//   rest   — everything else that reaches the master: ambience, steps, voices, effects (power difference)
//   out    — what leaves the compressor
// as RMS (dBFS, mean over the scene) and peak (dBFS). Prints a table and checks it against the targets
// below. Exit code 1 if a target is missed.
//
// The targets (a quiet, listening game, heard mostly on a phone speaker or earbuds):
//   - output RMS between -26 and -16 dBFS in every scene; output peaks below -1 dBFS
//   - the score sits under the world: at least 4 dB below the rest wherever the rest is doing anything
//     (ambience alone, at night, is allowed to be close to the score)
//   - while someone is speaking, the voices at least 6 dB above the score
//   - the hunt is audible: the score at least 2 dB louder in the hunt than at the same place without it

import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errors = [];

const scenes = [
  { id: 'hollow-day', at: [-12.5, 9.5], phase: 0.3, setup: '' },
  { id: 'hollow-night', at: [-12.5, 9.5], phase: 0.92, setup: '' },
  { id: 'shelf', at: [2, -4], phase: 0.2, setup: '' },
  { id: 'walking', at: [-12.5, 9.5], phase: 0.3, move: { moveY: 0.5 }, setup: '', keep: 'g.cam.yaw += 0.01;' },
  { id: 'blank', at: [-3, -58], phase: 0.45, setup: 'g.drafts.calmUntil = 1e9; g.drafts.alarm = 0; for (const s of g.drafts.list) if (s.alive) s.enter("unsketch");', keep: 'g.drafts.alarm = 0;' },
  { id: 'margin-calm', at: [-3, -41], phase: 0.45, setup: 'g.drafts.calmUntil = 1e9; g.drafts.alarm = 0; for (const s of g.drafts.list) if (s.alive) s.enter("unsketch");', keep: 'g.drafts.alarm = 0;' },
  { id: 'hunt', at: [-3, -41], phase: 0.45, setup: 'g.drafts.alarm = 1; for (const s of g.drafts.list) if (s.mode === "sketch") s.enter("draw");', keep: 'g.drafts.alarm = 1; g.player.health.current = g.player.health.max;' },
  { id: 'talk', at: null, phase: 0.1, setup: 'const O = g.village.people.find((p) => p.id === "oru"); g.teleportTo(O.pos.x + 1.6, O.pos.z); g.simulate(0.5, {}); g.encounters.start(g.encounters.chat(O));' },
  { id: 'low-country', at: [560, 24], phase: 0.45, setup: '' },
  { id: 'rows', at: [592, 96], phase: 0.45, setup: '' },
  { id: 'rows-hushed', at: [592, 96], phase: 0.45, setup: '', keep: 'g.low.site("rows").quiet = 0;' },
];

const PRE = 8, SECS = 14;            // seconds to settle (the score's fades are slow), seconds measured
const rows = [];
for (const S of scenes) {
  if (process.argv.length > 2 && !process.argv.slice(2).includes(S.id)) continue;
  const page = await browser.newPage({ viewport: { width: 320, height: 200 } });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('file://' + resolve('index.html') + '?play');
  await page.waitForFunction('window.__game && window.__game.ready !== false', null, { timeout: 90000 });
  const m = await page.evaluate(async ({ S, PRE, SECS }) => {
    const g = __game; g.enterSandbox(); g.paused = false;
    g.sandboxDo('sb-time', S.phase); g.dayLight(0, true);
    if (S.at) g.teleportTo(S.at[0], S.at[1]);
    g.simulate(6, {});
    // the game's own Sound, built on an offline context: 4 channels out (2: the output, 1: the score bus, 1: the master)
    const sr = 22050, total = PRE + SECS, off = new OfflineAudioContext(4, sr * total, sr);
    window.AudioContext = function () { return off; }; window.webkitAudioContext = undefined; window.requestAnimationFrame = () => 0;
    g.sound.unlock();
    off.destination.channelCount = 4; off.destination.channelInterpretation = 'discrete';
    const mg = off.createChannelMerger(4); mg.connect(off.destination);
    g.sound.comp.disconnect(); g.sound.comp.connect(mg, 0, 0); g.sound.comp.connect(mg, 0, 1); g.sound.master.connect(mg, 0, 3);
    g.simulate(1 / 60, {});                                    // builds the score's graph
    g.score.bus.connect(mg, 0, 2);
    new Function('g', S.setup)(g);
    const step = 1 / 20, keep = S.keep ? new Function('g', S.keep) : null;
    for (let t = step; t < total; t += step) off.suspend(+t.toFixed(4)).then(() => { if (keep) keep(g); g.simulate(step, S.move || {}); off.resume(); });
    const buf = await off.startRendering();
    const from = PRE * sr, ch = (i) => buf.getChannelData(i).subarray(from);
    const meas = (d, k = 1) => { let s = 0, p = 0; for (let i = 0; i < d.length; i++) { const x = d[i] * k; s += x * x; p = Math.max(p, Math.abs(x)); } return { pow: s / d.length, peak: p }; };
    const db = (x) => (x > 1e-12 ? 10 * Math.log10(x) : -120);
    const out = meas(ch(0)), score = meas(ch(2), g.sound.master.gain.value), master = meas(ch(3));
    const rest = Math.max(1e-12, master.pow - score.pow);
    return { out: { rms: db(out.pow), peak: db(out.peak * out.peak) }, score: { rms: db(score.pow), peak: db(score.peak * score.peak) }, rest: { rms: db(rest) },
      hunt: g.score.hunt, mode: g.score.mode, talk: !!g.encounters.script };
  }, { S, PRE, SECS });
  await page.close();
  rows.push({ id: S.id, m });
  const f = (x) => (x <= -99 ? '   -∞' : x.toFixed(1).padStart(6));
  console.log(`${S.id.padEnd(13)} score ${f(m.score.rms)} (pk ${f(m.score.peak)})   rest ${f(m.rest.rms)}   out ${f(m.out.rms)} (pk ${f(m.out.peak)})   ${m.mode}${m.hunt > 0.05 ? ' hunt ' + m.hunt.toFixed(2) : ''}${m.talk ? ' talk' : ''}`);
}

// targets
const R = Object.fromEntries(rows.map((r) => [r.id, r.m])), misses = [];
for (const r of rows) {
  if (r.m.out.rms > -16 || r.m.out.rms < -26) misses.push(`${r.id}: output RMS ${r.m.out.rms.toFixed(1)} outside -26..-16`);
  if (r.m.out.peak > -1) misses.push(`${r.id}: output peak ${r.m.out.peak.toFixed(1)} above -1`);
  if (!['hollow-night', 'blank', 'margin-calm', 'talk', 'hunt'].includes(r.id) && r.m.rest.rms - r.m.score.rms < 4) misses.push(`${r.id}: score only ${(r.m.rest.rms - r.m.score.rms).toFixed(1)} dB under the rest`);
}
if (R.talk && R.talk.rest.rms - R.talk.score.rms < 6) misses.push(`talk: voices only ${(R.talk.rest.rms - R.talk.score.rms).toFixed(1)} dB over the score`);
if (R.hunt && R['margin-calm'] && R.hunt.score.rms - R['margin-calm'].score.rms < 2) misses.push(`hunt: score only ${(R.hunt.score.rms - R['margin-calm'].score.rms).toFixed(1)} dB above the calm margin`);
if (errors.length) misses.push('page error: ' + errors[0]);
await browser.close();
console.log(misses.length ? 'MISSED:\n  ' + misses.join('\n  ') : 'all targets met');
process.exit(misses.length ? 1 : 0);
