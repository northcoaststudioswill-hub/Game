// The mix, measured: what each part comes to at the speaker, in dB (RMS while it sounds). Run from assay/gar with a static server on it:
//   node sound/mix-check.mjs http://127.0.0.1:8790 [voices|world|scene|air]
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
const [base, part = 'voices'] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage();
p.on('pageerror', (e) => console.log('ERR', e.message));
await p.route('**/blank.html', (r) => r.fulfill({ contentType: 'text/html', body: '<body></body>' })); await p.goto(base + '/blank.html');
const out = await p.evaluate(async (part) => {
  const W = (ms) => new Promise((r) => setTimeout(r, ms)), db = (x) => +(10 * Math.log10(x + 1e-12)).toFixed(1);
  // tap whatever reaches the speaker
  const AC = window.AudioContext, conn = AudioNode.prototype.connect; let tap; AudioNode.prototype.connect = function (d, ...a) { if (d instanceof AudioDestinationNode && this !== tap) { tap ||= Object.assign(this.context.createAnalyser(), { fftSize: 2048 }); conn.call(this, tap); } return conn.call(this, d, ...a); };
  const { Audio: A } = await import('/src/game/audio.js'), { Voice: V } = await import('/src/game/voice.js');
  A.vol = 0.8; A.unlock(); await W(1500); const d = new Float32Array(2048);
  const pow = () => { tap.getFloatTimeDomainData(d); let s = 0; for (const v of d) s += v * v; return s / 2048; };
  const over = async (ms, gate = 0) => { const v = []; const t = performance.now(); while (performance.now() - t < ms) { v.push(pow()); await W(35); } const m = Math.max(...v), k = gate ? v.filter((x) => x > m * 0.02) : v; return db(k.reduce((a, x) => a + x, 0) / k.length); };
  const R = {}, src = await (await fetch('/src/game/voice.js')).text();
  if (part === 'voices') {
    const cut = (name, next) => new Function('return ' + src.slice(src.indexOf('const ' + name + ' = ') + 9 + name.length, src.indexOf(next, src.indexOf('const ' + name + ' = '))).trim().replace(/;$/, ''))();
    const WHO = cut('WHO', '};\n'.slice(0, 2)[0] === '}' ? '\n// the packs' : ''), CAST = cut('CAST', '\n// the names'), SAID = cut('SAID', '\n// [the words');
    const T = []; for (const c in WHO) { const l = CAST.filter((x) => x[0] === c && x[3] > 1.2).slice(0, 1); for (const x of l) T.push([c, WHO[c][0], x[1], x[3]]); } for (const x of SAID.filter((x) => x[1] > 1.2).slice(0, 1)) T.push(['kael', 'Kael', x[0], x[1]]);
    for (const [c, who, t] of T) { V.prime(who, t); } 
    for (const [c, who, t, len] of T) { V.play(who, t); let g = 0; while (pow() < 1e-7 && g++ < 60) await W(30); (R[c] ||= []).push(await over(Math.min(1100, len * 800), 1)); V.stop(); await W(180); }
    for (const c in R) R[c] = +(R[c].reduce((a, x) => a + x, 0) / R[c].length).toFixed(1);
  } else if (part === 'scene') {
    for (const n of ['step', 'grate', 'scrape', 'doors', 'shut', 'fans', 'hammer', 'quench', 'hang', 'relay', 'heart', 'thud', 'heavy', 'hurt', 'wheel', 'swingBig']) { await W(700); A.play(n, 1); let m = 0, t = performance.now(); const L = n === 'fans' ? 3500 : n === 'doors' ? 1600 : 700; while (performance.now() - t < L) { m = Math.max(m, pow()); await W(12); } R[n] = { loudest: db(m) }; }
  } else if (part === 'air') {   /* the air by itself, no music: how far it sits under a man talking (Kael's voice is about -14) */
    const iv = setInterval(() => A.tick(), 60); A.spot = () => {}; A.mus.disconnect();
    for (const [a, dark] of [['river', false], ['wind', false], ['fire', true]]) { A.ambient(a, dark); await W(3500); const free = await over(2500); A.duck(5); await W(700); R[a] = { free, under: await over(2500) }; A.duck(0); await W(600); }
    clearInterval(iv);
  } else {
    const iv = setInterval(() => A.tick(), 60); A.spot = () => {};
    for (const [m, a, dark] of [['battle', 'river', false], ['spire', 'hum', false], ['memory', 'furnace', false], ['night', 'fire', true]]) {
      A.music(m); A.ambient(a, dark); await W(4500); const free = await over(3500); let under = null; if (A.duck) { A.duck(6); await W(600); under = await over(3500); A.duck(0); } R[m + '+' + a] = { free, under }; await W(1200); }
    clearInterval(iv);
  }
  return R;
}, part);
console.log(JSON.stringify(out)); const v = Object.values(out).filter((x) => typeof x === 'number'); if (v.length) console.log('people', v.length, 'quietest', Math.min(...v), 'loudest', Math.max(...v)); await b.close();
