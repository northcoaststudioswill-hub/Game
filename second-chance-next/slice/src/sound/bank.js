/* SOUND: the recordings. Five mp3 files, each a row of short sounds; bank.json says where each begins, counted from a click at the front of the file.
     bank.load()             fetches and opens them, the street first and the band after it. Needs no permission from anybody: opening is not playing
     bank.has(name)          it is here and open
     bank.pick(name)         one take: { buf, at, len, midi }. Never the same one twice running
     bank.near(name, midi)   the take nearest that pitch
   A phone keeps them at 24 kHz, which is half the memory and nothing a phone could play. */
export const FILES = ['wide.mp3', 'foley.mp3', 'low.mp3', 'high.mp3', 'loops.mp3'];
export function makeBank(game) {
  const { assets, bus } = game, rng = game.rng('sound.bank'), takes = new Map(), last = new Map(); let going = null;
  const B = {
    takes, Context: null, open: 0, seconds: 0, get rate() { return { phone: 24000, standard: 32000, high: 44100 }[game.quality.tier] || 32000; },
    has: n => takes.has(n),
    load() { return going ||= (async () => { const index = await assets.load('sound/bank.json'); for (const f of FILES) if (index[f] && assets.manifest['sound/' + f]) { const raw = await assets.load('sound/' + f); const buf = await decode(raw); assets.drop('sound/' + f); lay(buf, index[f]); B.open++; bus.emit('sound.file', f); } return B; })().catch(e => { going = null; console.warn('sound: ' + (e && e.message || e)); return B; }); },
    pick(n) { const l = takes.get(n); if (!l) return null; if (l.length === 1) return l[0]; let i = rng.int(l.length - 1); if (i >= (last.get(n) ?? l.length)) i++; last.set(n, i); return l[i]; },
    near(n, midi) { const l = takes.get(n); if (!l) return null; let b = null, d = 1e9; for (let i = 0; i < l.length; i++) { const w = Math.abs(l[i].midi - midi) + (i === last.get(n) ? 0.5 : 0); if (w < d) { d = w; b = i; } } last.set(n, b); return l[b]; }
  };
  function decode(raw) { const O = B.Context || window.OfflineAudioContext || window.webkitOfflineAudioContext; let c; try { c = new O(1, 1, B.rate); } catch (e) { c = new O(1, 1, 44100); } return new Promise((yes, no) => { const p = c.decodeAudioData(raw.slice(0), yes, no); if (p && p.catch) p.catch(no); }); }
  function lay(buf, index) {
    const d = buf.getChannelData(0), n = Math.floor(buf.sampleRate * 0.22); let k = 0, m = 0; for (let i = 0; i < n; i++) { const v = Math.abs(d[i]); if (v > m) { m = v; k = i; } } const zero = k / buf.sampleRate - 0.05; B.seconds += buf.duration * buf.numberOfChannels;
    for (const n in index) takes.set(n, index[n].map(t => ({ buf, at: Math.max(0, t[0] + zero), len: t[1], midi: t[2] })));
  }
  return B;
}
