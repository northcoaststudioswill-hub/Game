// A recorded line plays in place of the murmur and holds its shot for as long as it runs: a 4 s test tone is put in
// voices/ as tue.open.01, the manifest rebuilt, Tuesday's opening played, and both taken away again.
//   node tests/voice_line.js
const { execSync } = require('child_process'); const fs = require('fs'); const path = require('path');
const dir = path.resolve(__dirname, '../voices'), wav = path.join(dir, 'tue.open.01.wav');
(function tone() { const sr = 22050, n = sr * 4, b = Buffer.alloc(44 + n * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40); for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(8000 * Math.sin(2 * Math.PI * 220 * i / sr)), 44 + i * 2); fs.writeFileSync(wav, b); })();
execSync('python3 ' + path.resolve(__dirname, '../tools/voices_manifest.py'));
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required'] }); const page = await b.newPage();
  const idx = 'file://' + path.resolve(__dirname, '../index.html') + '#weekend-voices';
  await page.goto(idx); await page.waitForTimeout(800);
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('second-chance-act', 'weekend'); localStorage.setItem('second-chance-p2-v1', JSON.stringify({ v: 1, cp: { area: 'house', at: 'study' }, flags: { arrived: 1, dawn_done: 1, met_nell: 1, sunday: 1, ending: 1, monday: 1, m_deal: 1, deal: 'took' }, path: 'ember', rank: 1, echoes: 1, time: 1, scrip: 1, up: {} })); });
  await page.goto(idx); await page.waitForTimeout(1500);
  const r = await page.evaluate(async () => { SC.audio.unlock(); await new Promise(r => setTimeout(r, 300)); const files = JSON.stringify(SC.vo.files);
    SC.manual = true; const ST = s => { for (let i = 0; i < Math.round(s * 30); i++) SC.tick(1 / 30); }; SC.ui.menuFns.c(); ST(2); let n = 0; while (n++ < 30 && SC.ui.blocking()) { SC.ui.tap(); ST(0.3); }
    let played = 0; const v0 = SC.audio.voice; SC.audio.voice = function (buf) { played = buf.duration; return v0.apply(this, arguments); };
    SC.story.startTuesday(); for (let i = 0; i < 40 && SC.cine.state() && SC.cine.state().shot < 0; i++) { await new Promise(r => setTimeout(r, 50)); SC.tick(1 / 30); }   // let the decode land
    let t = 0; while (SC.cine.active() && SC.cine.state().line < 1 && t < 20) { SC.tick(1 / 30); t += 1 / 30; }
    return { files, played, held: t }; });
  await b.close(); fs.unlinkSync(wav); execSync('python3 ' + path.resolve(__dirname, '../tools/voices_manifest.py'));
  const pass = r.played > 3.9 && r.held > 4 && r.held < 4.8; console.log('manifest ' + r.files + ' | the recording played ' + r.played.toFixed(2) + ' s | its line held ' + r.held.toFixed(2) + ' s'); console.log(pass ? 'PASS' : 'FAIL'); process.exit(pass ? 0 : 1); })();
