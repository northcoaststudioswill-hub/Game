// Renders music and bell chains offline through the real engine and writes wavs for measuring. node tools/audio-check.mjs <outdir> [seconds]
import { openGame } from './lib.mjs'; import fs from 'fs';
const [out, secs = '24'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const g = await openGame({ level: 'mesas' });
const jobs = (process.argv[4] || 'title,wrecks,deep,cathedral,hermit,breach,ending,mesas,chain,sfx').split(',');
for (const j of jobs) {
  const b64 = await g.eval(async ([j, secs]) => {
    const { buildEngine, SOUNDS } = await import('./src/audio/index.js'); const ctx = new OfflineAudioContext(2, 44100 * secs, 44100), files = {};
    for (const n of [...(j === 'mesas' ? ['mus_mesas'] : ['chain', 'sfx'].includes(j) ? [] : [`mus_${j}_calm`, ...(['wrecks', 'cathedral', 'deep', 'hermit'].includes(j) ? [`mus_${j}_hot`] : [])]), 'clank', 'shellbreak', 'slam', 'step_sand', 'step_stone', 'step_wood', 'throw', 'zip', 'splash', 'column', 'tell_snapper', 'tell_charger', 'tell_spitter', 'tell_drifter', 'tell_puffer', 'spit', 'greatbell', 'boss_step', 'boss_roar', 'boss_crack', 'whale', 'seareturn']) files[n] = await fetch(`./assets/audio/${n}.mp3`).then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b));
    const E = buildEngine(ctx, { files }), t0 = performance.now(); E.musVol.gain.value = .7 ** 1.5; E.sfxVol.gain.value = .9; const at = (t, f) => ctx.suspend(Math.round(t * 44100 / 128) * 128 / 44100).then(() => { f(); ctx.resume(); });
    if (j === 'chain') { for (let i = 1; i <= 14; i++) at(.2 + i * .45, () => E.chainBell(i, { perfect: i % 5 === 0 })); at(8, () => E.chord(5, .2)); for (let i = 0; i < 12; i++) at(10 + i * .1, () => SOUNDS.pearl(E, { gain: 1, rate: 1, pan: 0, note: i })); at(13, () => SOUNDS.relic(E, { gain: 1, rate: 1, pan: 0 })); at(16, () => SOUNDS.checkpoint(E, { gain: 1, rate: 1, pan: 0 })); }
    else if (j === 'sfx') { window.__names = Object.keys(SOUNDS); __names.forEach((n, i) => at(.05 + i * .5, () => SOUNDS[n](E, { gain: 1, rate: 1, pan: 0, note: 0 }))); }
    else { const m = E.startMusic(j, .01); m.intensity(1); m.renderAll?.(secs - .5); }
    const buf = await ctx.startRendering(), n = buf.length, a = new Int16Array(n * 2), L = buf.getChannelData(0), R = buf.getChannelData(1); for (let i = 0; i < n; i++) { a[2 * i] = Math.max(-1, Math.min(1, L[i])) * 32767; a[2 * i + 1] = Math.max(-1, Math.min(1, R[i])) * 32767; }
    console.debug(j, performance.now() - t0); const u = new Uint8Array(a.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s);
  }, [j, +secs]);
  const d = Buffer.from(b64, 'base64'), h = Buffer.alloc(44); h.write('RIFF'); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(44100, 24); h.writeUInt32LE(176400, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40);
  fs.writeFileSync(`${out}/${j}.wav`, Buffer.concat([h, d])); console.log('wrote', j);
}
console.log(JSON.stringify(await g.eval(() => window.__names))); await g.close();
