// Renders the composed music (src/audio/score.js) into seamless looping stems: mus_<id>_calm.mp3 and mus_<id>_hot.mp3.
// node tools/render-music.mjs [id ...]   Loop points: content starts at .1 s, loops after exactly loopSec. Writes src/audio/stems.js.
import { openGame } from './lib.mjs'; import fs from 'fs'; import path from 'path'; import { spawnSync } from 'child_process'; import { fileURLToPath } from 'url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../game'), SF = path.join(root, 'src/audio/stems.js'), only = process.argv.slice(2);
const ROOMS = { title: 3, wrecks: 1.9, cathedral: 4.2, deep: 5, hermit: 1.7, breach: 4.5, ending: 2.8 }, TARGET = { title: -20, wrecks: -18, cathedral: -18, deep: -20, hermit: -16.5, breach: -20, ending: -17 };
const old = fs.existsSync(SF) ? JSON.parse(fs.readFileSync(SF, 'utf8').replace(/^[^{]*/, '').replace(/;\s*$/, '')) : {};
const g = await openGame({ level: 'mesas', q: 'low' });
for (const id of Object.keys(ROOMS)) { if (only.length && !only.includes(id)) continue;
  const stems = id === 'title' || id === 'breach' || id === 'ending' ? ['calm'] : ['calm', 'hot'], pcm = {}; let L = 0;
  for (const st of stems) {
    const r = await g.eval(async ([id, st, roomSec]) => {
      const { playTrack, TRACKS } = await import('./src/audio/score.js'), { createBank } = await import('./src/audio/instruments.js'), T = TRACKS[id], L = (T.bars || T.once) * T.steps * 60 / T.bpm / (T.steps === 16 ? 4 : 6), SR = 44100, c = new OfflineAudioContext(2, Math.ceil((L + 6) * SR), SR);
      const n = Math.floor(SR * roomSec), ir = c.createBuffer(2, n, SR); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let lp = 0; for (let i = 0; i < n; i++) { const x = i / n; lp += ((Math.random() * 2 - 1) - lp) * (.55 * (1 - x * .8)); d[i] = lp * Math.exp(-6 * x) * Math.min(1, i / 500); } }
      const room = c.createConvolver(), dry = c.createGain(), wet = c.createGain(), hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 160; room.buffer = ir; wet.gain.value = .55; room.connect(hp); hp.connect(wet); wet.connect(c.destination); dry.connect(c.destination);
      playTrack(c, createBank(c), id, dry, .05, { stem: st === 'hot' ? 'intense' : 'calm', room }).renderAll(L); const b = await c.startRendering(), o = Math.round(.05 * SR), N = Math.round(L * SR), a = new Float32Array(N * 2);
      for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < N; i++) a[i * 2 + k] = d[i + o]; if (!T.once) for (let i = N + o; i < d.length; i++) a[(i - o - N) * 2 + k] += d[i]; }
      const u = new Uint8Array(a.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return { L, once: !!T.once, root: T.root, scale: T.scale, beat: 60 / T.bpm, six: T.steps === 12, b: btoa(s) };
    }, [id, st, ROOMS[id]]); L = r.L; const buf = Buffer.from(r.b, 'base64'); pcm[st] = new Float32Array(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length)); pcm.meta = r; }
  const c = pcm.calm, h = pcm.hot, N = c.length; let ms = 0, pk = 0; for (let i = 0; i < N; i++) { const v = c[i] + (h ? h[i] : 0); ms += v * v; pk = Math.max(pk, Math.abs(v), Math.abs(c[i])); }
  const rms = 10 * Math.log10(ms / N), gain = Math.min(10 ** ((TARGET[id] - rms) / 20), .92 / pk), PRE = 4410 * 2, POST = 22050 * 2;
  for (const st of stems) { const x = pcm[st], once = pcm.meta.once, y = new Float32Array(PRE + N + POST); for (let i = 0; i < PRE; i++) y[i] = once ? 0 : x[N - PRE + i] * gain; for (let i = 0; i < N; i++) y[PRE + i] = x[i] * gain; if (!once) for (let i = 0; i < POST; i++) y[PRE + N + i] = x[i] * gain;
    const f = path.join(root, `assets/audio/mus_${id}_${st}.mp3`), p = spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'f32le', '-ar', '44100', '-ac', '2', '-i', '-', '-joint_stereo', '1', '-b:a', id === 'deep' ? (st === 'hot' ? '56k' : '64k') : st === 'hot' ? '72k' : '80k', f], { input: Buffer.from(y.buffer), maxBuffer: 1e9 }); if (p.status) throw new Error(String(p.stderr)); console.log(id, st, L.toFixed(2) + 's', (fs.statSync(f).size / 1024 | 0) + ' KB', 'gain', (20 * Math.log10(gain)).toFixed(1), 'peak', (pk * gain).toFixed(2)); }
  old[id] = { stems, sec: +L.toFixed(6), once: pcm.meta.once, root: pcm.meta.root, scale: pcm.meta.scale, beat: +pcm.meta.beat.toFixed(5), six: pcm.meta.six }; fs.writeFileSync(SF, '// Written by tools/render-music.mjs. Loops run from .1 s to .1 + sec.\nexport default ' + JSON.stringify(old, null, 1) + ';\n');
}
await g.close();
