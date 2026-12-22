// the blast on its own, rendered offline (exact, no real-time): near vs far
// node tests/sound/blast-offline.js
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const browser = await chromium.launch(); const p = await browser.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.setContent('<script>' + fs.readFileSync(path.resolve(__dirname, '..', '..', 'src', 'audio.js'), 'utf8') + '</script>');
  for (const [name, loc] of [['near 5 m', { pan: 0.4, d: 5, dz: 0 }], ['same deck 30 m', { pan: -0.5, d: 30, dz: 0 }], ['two decks away', { pan: 0, d: 20, dz: 2 }]]) {
    const r = await p.evaluate(async (loc) => {
      const sr = 48000, ac = new OfflineAudioContext(2, sr * 5, sr), master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination);
      NH_AUDIO.on = false; NH_AUDIO.init(ac, master, master, { lite: true }); NH_AUDIO.blastAt(loc, 1);
      const buf = await ac.startRendering(), L = buf.getChannelData(0), Rr = buf.getChannelData(1);
      const seg = (a, b) => { let pk = 0, s = 0; for (let i = (a * sr) | 0; i < b * sr; i++) { const v = Math.max(Math.abs(L[i]), Math.abs(Rr[i])); if (v > pk) pk = v; s += v * v; } return [+pk.toFixed(3), +Math.sqrt(s / ((b - a) * sr)).toFixed(4)]; };
      // crude band split: one-pole low-pass at ~120 Hz gives the sub part
      let lp = 0, subE = 0, totE = 0, hiE = 0, prev = 0; const k = 1 - Math.exp(-2 * Math.PI * 120 / sr); for (let i = 0; i < sr * 3; i++) { const x = (L[i] + Rr[i]) / 2; lp += k * (x - lp); subE += lp * lp; totE += x * x; const d = x - prev; prev = x; hiE += d * d; }
      let first = -1; for (let i = 0; i < L.length; i++) if (Math.abs(L[i]) > 0.02 || Math.abs(Rr[i]) > 0.02) { first = i / sr; break; }
      let eL = 0, eR = 0; for (let i = 0; i < sr * 0.3; i++) { eL += L[i] * L[i]; eR += Rr[i] * Rr[i]; }
      return { onset: first, first60ms: seg(first, first + 0.06), to0_5: seg(0, 0.5), s0_5to1_5: seg(0.5, 1.5), s1_5to3: seg(1.5, 3), s3to5: seg(3, 5), subShare: +(subE / totE).toFixed(2), brightness: +(hiE / totE).toExponential(1), rightOverLeft: +(eR / (eL || 1e-9)).toFixed(2), peakAll: seg(0, 5)[0] };
    }, loc);
    console.log(name.padEnd(16), JSON.stringify(r));
  }
  console.log('errors', errs); await browser.close();
})();
