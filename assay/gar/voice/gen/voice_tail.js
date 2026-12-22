// He plays through the game's own sound (Web Audio), not one <audio> per line: a phone lets an <audio> start only
// straight after a tap, so lines that come up on their own (the opening, the Pairing) would stay silent. The sound
// engine is unlocked by the first tap and stays so. Clips are fetched and decoded a line or two ahead (thoughts and
// spoken lines come in order), and only a few decoded clips are kept, so a phone does not fill up with his voice.
const KEEP = 8, buf = new Map(), wait = new Map();
const ALL = new Set([...BY.values(), ...IN.values(), ...[...OF.values()].flat()].map((v) => v.id));
// The clips travel in packs, one per stretch of his thoughts and one per person, because a published page may hold only
// so many files: PACK[id] = [pack, first byte, length]; each slice is a whole mp3. Only the last few packs are kept.
const packs = new Map(), PKEEP = 3;
function bytes(id) {
  const e = PACK[id];
  if (!e) return fetch('voice/' + id + '.mp3').then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null);
  const name = PACKS[e[0]]; let p = packs.get(name);
  if (p) packs.delete(name);
  else p = fetch('voice/packs/' + name + '.mp3').then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null)
    .then((a) => { if (!a) packs.delete(name); return a; });
  packs.set(name, p); while (packs.size > PKEEP) packs.delete(packs.keys().next().value);
  return p.then((a) => (a ? a.slice(e[1], e[1] + e[2]) : null));
}
function load(id) {
  const c = Audio.ctx; if (!c) return Promise.resolve(null);
  if (buf.has(id)) { const b = buf.get(id); buf.delete(id); buf.set(id, b); return Promise.resolve(b); }
  if (wait.has(id)) return wait.get(id);
  const p = bytes(id)
    .then((a) => a && new Promise((ok) => { try { c.decodeAudioData(a, ok, () => ok(null)); } catch { ok(null); } }))
    .catch(() => null)
    .then((b) => { wait.delete(id); if (b) { buf.set(id, b); while (buf.size > KEEP) buf.delete(buf.keys().next().value); } return b; });
  wait.set(id, p); return p;
}
function ahead(id, n = 2) {
  // the next lines of the same voice, in order (kael/T041 -> kael/T042, cast/vey/02 -> cast/vey/03)
  const m = /^(.*?)(\d+)$/.exec(id); if (!m) return;
  for (let i = 1; i <= n; i++) { const nx = m[1] + String(+m[2] + i).padStart(m[2].length, '0'); if (ALL.has(nx)) load(nx); }
}
let node = null, gain = null, el = null, src = null, ticket = 0, warm = false, pend = 0, quietAt = 0, an = null, wave = null, peak = 0, voiced = false;
const now = () => performance.now() / 1000;
export const Voice = {
  // how long his recording of this line runs, or 0 if it has none (for holding the line up long enough)
  len(who, text) { return find(who, text)?.d || 0; },
  // a line is in the air, or still on its way (its bundle loading), or ended less than 'gap' seconds ago
  busy(gap = 0) { return !!node || !!el || pend === ticket && ticket > 0 || now() < quietAt + gap; },
  // how open the speaker's mouth is, from the sound itself: 0 shut to 1 open; null when this line has no voice to follow
  // (not recorded, or the sound off), so the mouth keeps its own beat
  mouth() {
    if (!voiced || !Audio.running || !Audio.on || !(Audio.vol > 0)) return null;
    if (!node || !an) return 0;
    an.getByteTimeDomainData(wave); let q = 0; for (let i = 0; i < wave.length; i++) { const d = (wave[i] - 128) / 128; q += d * d; }
    const r = Math.sqrt(q / wave.length); peak = Math.max(peak * 0.997, r, 0.02); return Math.min(1, r / peak);
  },
  // fetch a character's bundle ahead of time (a fight's taunts), so the first line is not late
  prime(who, text) { const v = find(who, text); if (v) load(v.id); },
  // fetch the first lines of the opening as soon as the sound is on, so the first thought is not late
  warm() { if (warm || !Audio.ctx) return; warm = true; load('kael/T001'); ahead('kael/T001', 3); },
  // play it; 'from' says what put it up (a subtitle, a caption, a fight line), so clearing one does not cut off another
  play(who, text, from = 'sub') {
    const v = find(who, text); voiced = !!v; if (!v) return 0;
    if (!Audio.on || !(Audio.vol > 0)) return v.d;
    this.stop(); src = from; const my = ++ticket;
    const c = Audio.ctx;
    if (c && Audio.vox) {
      // the sound engine is on: decode (or take the decoded clip) and start it; a line replaced meanwhile is dropped
      if (c.state !== 'running') c.resume().catch(() => {});
      pend = my;
      load(v.id).then((b) => {
        if (pend === my) pend = 0;
        if (!b || my !== ticket || src !== from) return;
        try {
          const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = 10 ** ((PACK[v.id]?.[3] || 0) / 20);   /* every line turned to sit with the rest (voice/gen/levels.py) */
          s.connect(g); g.connect(Audio.vox);
          if (who) { const e = c.createGain(); e.gain.value = Audio.roomFor(); g.connect(e); e.connect(Audio.echo); }   /* said aloud, it is said in a place; a thought is not */
          if (!an || an.context !== c) { an = c.createAnalyser(); an.fftSize = 512; wave = new Uint8Array(512); } g.connect(an); peak = 0; s.start();
          node = s; gain = g;
          s.onended = () => { if (node === s) { node = null; gain = null; src = null; quietAt = now(); } try { g.disconnect(); } catch {} };
          Audio.duck(b.duration);
        } catch {}
      });
      ahead(v.id);
      return v.d;
    }
    // no sound engine yet (no tap so far): try the plain way; a browser may refuse, and the line is still on screen
    bytes(v.id).then((a) => {
      if (!a || my !== ticket) return;
      try {
        el = new window.Audio(URL.createObjectURL(new Blob([a], { type: 'audio/mpeg' }))); el.volume = Math.min(1, Audio.vol * 1.1);
        el.play().catch(() => {});
        el.onended = () => { if (el && el.ended) { el = null; src = null; quietAt = now(); } };
      } catch { el = null; src = null; }
    });
    return v.d;
  },
  // a line skipped, or the scene left: stop him mid-word (only if it was this kind of line), and give the music back
  stop(from) {
    if (from && src !== from) return;
    ticket++;
    if (node) { const s = node, g = gain; node = null; gain = null;
      try { const t = Audio.ctx.currentTime; g.gain.setTargetAtTime(0, t, 0.03); s.stop(t + 0.12); } catch { try { s.stop(); } catch {} } }
    if (el) { try { el.pause(); } catch {} el = null; }
    src = null;
    Audio.duck(0);
  },
};
