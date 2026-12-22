/**
 * Everything recorded, or rather rendered: instruments, foley and rooms, made on demand a few
 * milliseconds a frame so that nothing is waited for at load and no frame is dropped in play.
 */
import { hz } from './dsp.js';
import { INSTRUMENTS } from './instruments.js';
import { FOLEY } from './foley.js';
import { renderRoom } from './mixer.js';

const now = () => performance.now();
export const buffer = (data, sr) => { const ch = Array.isArray(data) ? data : [data], b = new AudioBuffer({ length: ch[0].length, numberOfChannels: ch.length, sampleRate: sr }); ch.forEach((c, i) => b.copyToChannel(c, i)); return b; };

export class Bank {
  constructor() { this.inst = {}; this.fx = {}; this.rooms = {}; this.queue = []; this.asked = new Set(); this.job = null; this.spent = 0; this.bytes = 0; }

  /** Ask for things to be rendered. front: before whatever else is waiting. */
  want(names, front) {
    const add = []; for (const n of [].concat(names)) if (!this.asked.has(n)) { this.asked.add(n); add.push(n); } else if (front) { const i = this.queue.indexOf(n); if (i > 0) { this.queue.splice(i, 1); this.queue.unshift(n); } }
    if (front) this.queue.unshift(...add); else this.queue.push(...add);
  }
  has(names) { return [].concat(names).every((n) => (INSTRUMENTS[n] ? this.inst[n]?.done : n.startsWith('room:') ? this.rooms[n.slice(5)] : this.fx[n])); }

  *_make(name) {
    if (name.startsWith('room:')) { const sr = this.rate || 44100, d = yield* renderRoom(name.slice(5), sr); this.rooms[name.slice(5)] = buffer(d, sr); this.onRoom?.(name.slice(5)); return; }
    const I = INSTRUMENTS[name];
    if (I) {
      const o = (this.inst[name] = { I, notes: [], done: false });
      // from the middle outwards, so the useful notes come first
      const mid = I.roots[I.roots.length >> 1]; for (const m of [...I.roots].sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid))) { const d = yield* I.make(m, I.sr); this.bytes += d.length * 4; o.notes.push({ m, buf: buffer(d, I.sr) }); yield; }
      o.done = true; return;
    }
    const F = FOLEY[name]; if (!F) throw new Error('no such sound: ' + name);
    const list = []; for (let i = 0; i < (F.n || 1); i++) { const d = yield* F.make(F.sr || 32000, i); for (const c of [].concat(d)) this.bytes += c.length * 4; list.push(buffer(d, F.sr || 32000)); yield; }
    this.fx[name] = list;
  }
  /** Spend up to `ms` milliseconds on whatever is wanted most. */
  work(ms) {
    if (!this.job && !this.queue.length) return false;
    const t0 = now();
    do {
      if (!this.job) { const n = this.queue.shift(); if (!n) break; this.job = this._make(n); }
      if (this.job.next().done) this.job = null;
    } while (now() - t0 < ms);
    this.spent += now() - t0; return true;
  }

  /** The nearest rendered note, and how fast to play it to reach `midi`. */
  note(name, midi) {
    const o = this.inst[name]; if (!o?.notes.length) return null;
    let b = o.notes[0]; for (const n of o.notes) if (Math.abs(n.m - midi) < Math.abs(b.m - midi)) b = n;
    return { buf: b.buf, rate: 2 ** ((midi - b.m) / 12), I: o.I };
  }
  /** One take of an effect, not the same as the last. */
  take(name) { const l = this.fx[name]; if (!l) return null; if (l.length === 1) return l[0]; l.i = ((l.i ?? 0) + 1 + Math.floor(Math.random() * (l.length - 1))) % l.length; return l[l.i]; }
}
export { hz };
