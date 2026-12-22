// VOICE: recorded lines for the cinematics. Every voiced line has an id (see VOICE.md); its file is
// voice/<id>.mp3 next to the game. Files are optional: a line whose file is missing (or still loading)
// falls back to the usual babble, so the game works with none, some or all of them recorded.
// While a line plays the music ducks under it. Volume follows the Sound effects setting.
// Which files exist: build.py writes the list into the single-file build; the unbuilt page reads
// voice/list.json (also written by build.py). Ids not on the list are never requested.
const BUILT = /*@VOICE_FILES*/null;
export class Voice {
  constructor(game) {
    this.g = game; this.clips = {}; this.cur = null; this.vol = 1; this.want = [];
    this.have = Array.isArray(BUILT) ? new Set(BUILT) : null;
    if (!this.have) {
      this.have = new Set();
      try { fetch('voice/list.json').then((r) => (r.ok ? r.json() : [])).then((l) => { this.have = new Set(l || []); this.preload(this.want); }).catch(() => {}); } catch (_) { /* no fetch */ }
    }
  }
  // start loading a list of ids (called at boot, so they're ready by the time a scene plays)
  preload(ids) {
    if (typeof window === 'undefined' || !window.Audio) return;
    for (const id of ids) {
      if (id && !this.want.includes(id)) this.want.push(id);
      if (!id || this.clips[id] || !this.have.has(id)) continue;
      const a = new window.Audio(); const c = { id, el: a, state: 'loading', duration: 0 };
      a.preload = 'auto';
      a.addEventListener('canplaythrough', () => { c.state = 'ok'; c.duration = a.duration || 0; }, { once: true });
      a.addEventListener('error', () => { c.state = 'missing'; }, { once: true });
      a.addEventListener('ended', () => { if (this.cur === c) this.stop(); });
      a.src = `voice/${id}.mp3`;
      this.clips[id] = c;
    }
  }
  has(id) { const c = id && this.clips[id]; return !!c && c.state === 'ok'; }
  // play a line; returns its length in seconds, or 0 if there's no recording (the caller babbles instead)
  play(id) {
    this.stop();
    const c = id && this.clips[id]; if (!c || c.state !== 'ok') return 0;
    this.cur = c; c.el.currentTime = 0; c.el.volume = Math.max(0, Math.min(1, (this.g.settings?.sfx ?? 0.8) * this.vol));
    try { const p = c.el.play(); p?.catch?.(() => {}); } catch (_) { /* autoplay refused */ }
    this.duck(true);
    return c.duration || 2;
  }
  stop() {
    if (this.cur) { try { this.cur.el.pause(); } catch (_) { /* ignore */ } this.cur = null; }
    this.duck(false);
  }
  // pause and resume the line on screen (the pause menu)
  hold(on) {
    const c = this.cur; if (!c) return;
    try { if (on) c.el.pause(); else c.el.play()?.catch?.(() => {}); } catch (_) { /* ignore */ }
  }
  get speaking() { return !!this.cur; }
  duck(on) {
    this.g.audio?.duckSongs?.(on);
    const a = this.g.audio; if (!a?.ctx || !a.music) return;
    const to = a.musicVol * 0.55 * (a.mood ? 0.2 : on ? 0.35 : 1); /* already right down under a scene (audio.js film) */
    try { a.music.gain.setTargetAtTime(to, a.ctx.currentTime, on ? 0.08 : 0.4); } catch (_) { a.music.gain.value = to; }
  }
}
