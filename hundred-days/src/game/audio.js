/**
 * Sound: everything is synthesised in the browser; there are no recordings.
 *
 *   sound/dsp.js, instruments.js, foley.js   models of tines, strings, bells, boots and rain
 *   sound/bank.js      renders them a few milliseconds a frame, most useful first
 *   sound/mixer.js     buses, reverbs, ducking, the limiter
 *   sound/score.js     the tunes and their harmony   sound/cues.js  arrangements   sound/music.js  the conductor
 *   sound/scape.js     the plaza around the listener   sound/voices.js  the citizens' voices
 *
 * This class is what the rest of the game talks to: start, update, click, bell, voice, step, ui, setMuted,
 * setVolume. Most of it needs no telling: given `game` in update() it reads what is going on for itself.
 *
 * The context starts on the first user gesture (browsers require it). A controller button isn't one, so
 * `waiting` tells the HUD to ask for a click or a key until the sound is running.
 */
import { Bank } from './sound/bank.js';
import { Mixer, taper } from './sound/mixer.js';
import { Score, Turning } from './sound/music.js';
import { flat, Scape, sense } from './sound/scape.js';
import { Voices } from './sound/voices.js';
import { clamp } from './sound/dsp.js';
import { prefs } from './ui/prefs.js';

const stored = (key, def) => { try { const v = parseFloat(localStorage.getItem(key)); if (v >= 0 && v <= 1) return v; } catch (e) { /* */ } return def; };
const keep = (key, v) => { try { localStorage.setItem(key, v); } catch (e) { /* */ } };

export class Sound {
  /** ctx: an OfflineAudioContext, to render the game's sound to a file (tools/sound.sh). */
/** One noise at a place in the world, if anything can be heard. */
  at(name, x, z, o) { if (this.ctx?.state === 'running' && this.scape.ear) this.scape.at(name, x, z, o); }
  constructor(ctx = null) {
    this.ctx = null; this.mix = null; this.sag = 1; this.nextTick = 0; this.room = null; this.game = null; this.asleep = false;
    this.muted = false; try { this.muted = localStorage.getItem('lhd-muted') === '1'; } catch (e) { /* */ }
    this.volume = stored('lhd-volume', 0.8); this.music = stored('lhd-music', 0.8); this.effects = stored('lhd-effects', 0.8);
    this.bank = new Bank(); this.voices = new Voices(this); this.turning = new Turning(this); this.scape = new Scape(this);
    if (ctx) { this.muted = false; this.volume = this.music = this.effects = 0.8; this._open(ctx); return; }
    // the title's instruments, then the plaza's noises, are being made before anyone has clicked
    this.bank.want(['uiMove', 'uiBrass', 'paper', 'heartTick', 'heartTock', 'heartThump', 'mbox', 'piano', 'strings', 'heartHum', 'glass', 'celesta', ...this.scape.first]);
    // kept for good: a touch only counts when the finger lifts, and phones suspend the context again after a call
    const start = () => { if (this.ctx?.state !== 'running' && !this.muted) this.start(); };
    for (const ev of ['pointerdown', 'pointerup', 'keydown']) addEventListener(ev, start);
    addEventListener('visibilitychange', () => { if (!this.ctx || this.muted) return; if (document.hidden) { this._hid = this.running; this.ctx.suspend?.().catch(() => {}); } else if (this._hid) this.ctx.resume?.().catch(() => {}); });
    // between frames too, so that a slow one doesn't run the score dry
    setInterval(() => { if (!this._live || !this.score) return; this.score.pump(); if (this.score.wait) this.bank.work(8); }, 300);
  }

  get running() { return this.ctx?.state === 'running'; }
  /** Sound is wanted, but the browser hasn't let it start. */
  get waiting() { return !this.muted && !this.running && !this.asleep; }
  /** Nothing is scheduled on a stopped clock: it would all sound at once when the context starts. */
  get _live() { return !!this.mix && !this.muted && (this.running || this.offline); }

  start() {
    this.asleep = false;
    if (this.ctx) { if (!this.muted && !(typeof document !== 'undefined' && document.hidden)) this.ctx.resume?.()?.catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    this._open(new AC({ latencyHint: 'interactive' }));
    if (this.muted) this.ctx.suspend?.().catch(() => {});
  }
  _open(ctx) {
    this.ctx = ctx; this.offline = typeof OfflineAudioContext !== 'undefined' && ctx instanceof OfflineAudioContext;
    const M = this.mix = new Mixer(ctx, { music: this.music, effects: this.effects, volume: this.volume, muted: this.muted }); this.master = M.master;
    this.score = new Score(this); this.bank.rate = ctx.sampleRate; this.bank.onRoom = (n) => M.addRoom(n, this.bank.rooms[n]);
    this.bank.want(['room:hall', 'room:plaza'], true); this.bank.want(['room:street', 'room:room']);
  }

  /* ------------------------------------------------------------ settings */

  setMuted(m) {
    this.muted = m; keep('lhd-muted', m ? '1' : '0'); if (!this.ctx) return;
    this.master.gain.setTargetAtTime(m ? 0 : this.volume, this.ctx.currentTime, 0.1);
    clearTimeout(this._off); if (m) this._off = setTimeout(() => this.muted && this.ctx.suspend?.().catch(() => {}), 700); else this.start();
  }
  /** 0..1, remembered. 0.8 is what the game was mixed at. */
  setVolume(v) { this.volume = clamp(v, 0, 1); keep('lhd-volume', this.volume.toFixed(2)); if (this.master && !this.muted) this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05); }
  setMusic(v) { this.music = clamp(v, 0, 1); keep('lhd-music', this.music.toFixed(2)); this.mix?.musicVol.gain.setTargetAtTime(taper(this.music), this.ctx.currentTime, 0.05); }
  /** Everything that isn't music: the plaza, voices, the interface. */
  setEffects(v) { this.effects = clamp(v, 0, 1); keep('lhd-effects', this.effects.toFixed(2)); this.mix?.fxVol.gain.setTargetAtTime(taper(this.effects), this.ctx.currentTime, 0.05); }

  /* ------------------------------------------------------------ every frame */

  update(dt, o) {
    if (this.muted) return;
    const G = this.game = o.game || this.game; if (!this.offline) this.bank.work(o.paused ? 5 : dt > 1 / 45 ? 1 : 2); // a machine that is already late gets less to do, not more
    if (!this._live || !G) return;
    const st = sense(G, this.scape.live), now = this.ctx.currentTime, was = this.state; this.state = st; this.room = st.room;
    // a menu left open: after half a minute of silence the whole desk goes to sleep
    if (st.paused) { this._idle = (this._idle || 0) + dt; if (this._idle > 30 && !this.score.now?.playing && !this.offline) { this.asleep = true; this.scape.silence(); this.ctx.suspend?.().catch(() => {}); return; } } else this._idle = 0;
    if (was && (was.day > st.day || G.run !== this._run)) this.score.clear(); this._run = G.run;
    this.sag = 2 ** ((st.ending === 'hands' ? 0 : flat(st.R, G.quest?.stage >= 4)) / 1200);
    this.scape.update(dt, G, st, o);
    // music that is really in the plaza: how it reaches the listener from there
    if (o.music && !st.paused) { const m = o.music, p = this.scape.place(m.pos.x, m.pos.z, 6), inside = st.room === 'tavern'; st.source = m.level && (!st.room || inside) ? { gain: (inside ? 0.8 : 1.05 * p.g) * m.level, pan: inside ? 0.3 : p.pan, lp: inside ? 9000 : clamp(14000 * Math.exp(-p.d / 11), 1200, 14000) } : null; if (st.source && st.source.gain < 0.03) st.source = null; }
    this.score.update(st);
    this.mix.duckFor(this.voices.speaking && st.chat, st.paused ? 0.4 : st.reading ? 0.75 : st.source && !st.dance && st.source.gain > 0.2 && this.score.key !== 'world' ? 0.8 : 1);
    if ((this._k = (this._k || 0) + 1) % 40 === 0) this.mix.tidy();
    // the first people the courier is likely to talk to have their voices ready
    if (this._k % 50 === 0 && !this.bank.job) { const c = G.byDist?.find((e) => e.c.awake && e.d < 9)?.c; if (c) { const v = this.voices.who(c.dna, c.arch); const i = v.syl.filter(Boolean).length; if (i < 6) this.voices._take(v, i); } }
  }

  /** Play one of the foley sounds. */
  fx(name, o = {}) { if (!this._live) return null; const b = this.bank.take(name); if (!b) { this.bank.want(name, true); return null; } return this.mix.play(b, o); }

  /** A foot meets the ground. run, and optionally where, whose and on what (sound/scape.js works that out). */
  step(run, pan = 0, o = {}) { if (!this._live || !this.scape.ear) return; const P = o.pos || this.game?.player?.pos; if (P) this.scape.foot(P.x, P.z, { run, self: true, G: this.game, energy: this.game?.player?.energy, arch: 'courier', ...o }); }

  _find(seed) { const G = this.game; return G?.citizens?.find((c) => c.dna.seed === seed) || (G?.player?.dna.seed === seed ? { dna: G.player.dna, arch: 'courier', pos: G.player.pos } : null); }
  /** A few syllables from someone, without a line to read. gain: 0.05 is conversational. */
  voice(seed, n = 3, gain = 0.06, o = {}) {
    if (!this._live) return; const c = o.who || this._find(seed), dlg = this.game?.dialog;
    if (dlg?.c && prefs.speech !== 'instant' && !o.force) return; // the panel is about to say it properly
    const dna = c?.dna || { seed }, p = c && this.scape.ear && !dlg ? this.scape.place(c.pos.x, c.pos.z, 5) : { g: 1, pan: 0, lp: 0 };
    this.voices.mumble(dna, c?.arch, Math.min(9, n), Math.min(1, gain * 9) * Math.max(0.15, p.g), { pan: p.pan, lp: p.lp, energy: dna.condition?.energy ?? 1, ...o });
  }
  /** The dialogue panel has written `line` as far as character n, in this citizen's voice. */
  speak(c, line, n) { if (!this._live || !c?.dna) return; this.voices.follow(c.dna, c.arch, line, n, { mood: this.state?.mood || 0, energy: c.dna.condition?.energy ?? 1 }); }
  hush() { this.voices.hush(); }

  /** Strike a bell note. */
  strike(m, o = {}) { const n = this._live && this.bank.note('bell', m); return n ? this.mix.play(n.buf, { rel: 1.5, pri: 4, ...o, rate: n.rate * (o.rate || 1) }) : null; }
  /** The plaza's bell: Ione's, and a little flat. bellTune: what has been done to it since (strands/plaza/tone.js): { rate, buzz }. */
  bell(count = 3) {
    if (!this._live) return; if (!this.bank.has('bell')) { this.bank.want('bell', true); setTimeout(() => this.bank.has('bell') && this.bell(count), 700); return; }
    const p = this.scape.ear ? this.scape.place(-13, -9, 16) : { g: 1, pan: 0, lp: 0 };
    const Q = this.bellTune || {}, hit = (k, o) => this.strike(62, { t: this.ctx.currentTime + 0.03 + k * 1.75, gain: (0.3 + 0.12 * p.g) * (k ? 0.9 : 1), pan: p.pan * 0.7, lp: 7000, to: this.mix.out, rate: Q.rate, ...o });
    for (let k = 0; k < count; k++) { hit(k); if (Q.buzz) for (const [r, g] of [[1.013, 0.16], [2.021, 0.07], [3.07, 0.05]]) hit(k, { rate: r, gain: g * (k ? 0.9 : 1), lp: 9000 }); } // a nick in the lip: the same note beside itself, not quite
  }

  /** The interface: wood, paper and brass. move | select | back | open | page | note */
  ui(kind) {
    if (this.asleep) this.start(); if (!this._live) return; const M = this.mix, to = M.ui, w = (n, o) => this.fx(n, { to, pri: 2, ...o });
    if (kind === 'move') w('uiMove', { gain: 0.09, rate: 0.98 + Math.random() * 0.05 });
    else if (kind === 'select') { w('uiBrass', { gain: 0.16 }); w('uiWood', { gain: 0.1 }); }
    else if (kind === 'back') w('uiWood', { gain: 0.2, rate: 0.84 });
    else if (kind === 'open') { w('paper', { gain: 0.12, rate: 1.1 }); w('uiBrass', { gain: 0.09, rate: 0.75 }); }
    else if (kind === 'page') w('paper', { gain: 0.2, rate: 0.92 + Math.random() * 0.14 });
    else if (kind === 'note') for (const [m, t] of [[81, 0], [86, 0.11]]) { const n = this.bank.note('mbox', m); if (n) M.play(n.buf, { t: this.ctx.currentTime + t, rate: n.rate * this.sag, gain: 0.07, to }); }
  }
  /** A ratchet: a thing taken up, put down, wound a notch. It climbs while someone is being wound. */
  click() { const w = this.scape.live.hold ? this.scape.live.wind || 0 : 0; this.fx('ratchet', { gain: 0.24 + 0.16 * w, rate: 0.94 + 0.45 * w + Math.random() * 0.05, pri: 2 }); }
  /** The nth lamp of the round catches. */
  kindle(n) {
    if (!this._live) return; const t = this.ctx.currentTime, m = [74, 76, 78, 81, 83, 86][Math.min(5, n - 1)]; this.fx('mend', { gain: 0.08, rate: 1.3 }); this.fx('cloth', { gain: 0.2, rate: 0.6, t: t + 0.03 });
    for (const [k, d, g] of [[m, 0.05, 0.3], [m + 12, 0.13, 0.12]]) { const b = this.bank.note('celesta', k); if (b) this.mix.play(b.buf, { t: t + d, rate: b.rate * this.sag, gain: g, to: this.mix.music, pri: 4 }); }
  }

  /* ------------------------------------------------------------ plain noises, for anything not in the bank */

  _burst(t, { freq, q = 1, dur, gain, type = 'bandpass', pan = 0 }) {
    const c = this.ctx, b = this.bank.fx.air?.[0]; if (!this._live || !b) return; const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; f.connect(this.mix.near);
    this.mix.play(b, { t, gain: gain * 2, dur: dur * 0.3, rel: dur, offset: Math.random() * 5, to: f, pan }); setTimeout(() => f.disconnect(), 3000);
  }
  _tone(t, { freq, dur, gain, type = 'sine', pan = 0, attack = 0.004 }) {
    if (!this._live) return; const c = this.ctx, o = c.createOscillator(), g = c.createGain(), p = c.createStereoPanner(); o.type = type; o.frequency.value = freq; p.pan.value = pan;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g).connect(p).connect(this.mix.near); o.start(t); o.stop(t + dur + 0.02);
  }
}
