// node tools/sound.cjs <out.wav|-> <what> [json args...]   (see sound.sh)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const [out, what, ...args] = process.argv.slice(2), browser = await chromium.launch(), page = await browser.newPage();
  page.on('pageerror', (e) => console.log('PAGEERROR', e.stack.split('\n').slice(0, 5).join('\n'))); page.on('console', (m) => m.type() === 'error' && console.log(m.text()));
  await page.addScriptTag({ path: path.resolve(__dirname, '../dist/sound.tool.js') });
  const r = await page.evaluate(async ([what, args]) => {
    const v = await window.R[what](...args); if (!v?.ch) return typeof v === 'string' ? v : JSON.stringify(v, null, 1);
    const n = v.ch[0].length, d = new Int16Array(n * 2); for (let i = 0; i < n; i++) for (const c of [0, 1]) d[i * 2 + c] = Math.max(-32768, Math.min(32767, Math.round(v.ch[c][i] * 32767)));
    const u = new Uint8Array(d.buffer), s = []; for (let i = 0; i < u.length; i += 24576) s.push(btoa(String.fromCharCode(...u.subarray(i, i + 24576)))); return { s, log: v.log };
  }, [what, args.map((a) => { try { return JSON.parse(a); } catch (e) { return a; } })]);
  if (typeof r === 'string') console.log(r); else {
    const data = Buffer.concat(r.s.map((x) => Buffer.from(x, 'base64'))), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(48000, 24); h.writeUInt32LE(192000, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(data.length, 40);
    fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true }); fs.writeFileSync(out, Buffer.concat([h, data])); fs.writeFileSync(out.replace(/\.wav$/, '.json'), JSON.stringify(r.log)); console.log(`${out}  ${(data.length / 192000).toFixed(1)} s, ${r.log.length} events in ${path.basename(out).replace(/\.wav$/, '.json')}`);
  }
  await browser.close();
})();
