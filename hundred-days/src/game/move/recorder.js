/**
 * Her runs, kept: where she was and what her body was doing, fifteen times a second.
 *
 *   rec.start(id)             from now on (a run already going is dropped)      rec.on    is one going? rec.id, rec.t
 *   rec.stop({ keep })        -> { id, time, life, day, best, was }. keep: 'best' (unless said otherwise: kept if it is the first or the
 *                             fastest), true, or false. was: the best there was before, in seconds, or null
 *   ghost(id)                 -> null, or { id, time, life, day, at(t, out), drive(body, t) }, the best run there is
 *   best(id)                  -> { time, life, day } or null          forget(id?)
 *
 * at() gives { pos, yaw, clip, t, loose, floor, done }. drive() puts a Body (citizens.js) through it: its own env gets `loose` and
 * `surfaceY` as hers had. Runs are kept from life to life, apart from the saves, a few kilobytes each.
 */
import * as THREE from 'three';
import { CLIPS } from '../../animation/clips.js';

const KEY = 'lhd-lines-v1', HZ = 15, W = 8, MOST = 180; // x y z yaw clip t loose floor
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), i16 = (x) => Math.max(-32767, Math.min(32767, Math.round(x)));
const pack = (a) => { const b = new Uint8Array(a.buffer); let s = ''; for (let i = 0; i < b.length; i += 4096) s += String.fromCharCode(...b.subarray(i, i + 4096)); return btoa(s); };
const unpack = (s) => { const t = atob(s), b = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i); return new Int16Array(b.buffer); };

export class Lines {
  constructor(M) {
    this.M = M; this.all = {}; try { this.all = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { /* */ }
    this.rec = { on: false, id: null, t: 0, start: (id) => this._start(id), stop: (o) => this._stop(o), drop: () => { this.rec.on = false; this.f = null; } };
  }
  _start(id) { const R = this.rec; R.on = true; R.id = id; R.t = 0; this.f = []; this.names = []; this.next = 0; this._frame(); }
  /** Every frame, once she has been moved. */
  tick(dt) { const R = this.rec; if (!R.on || !dt) return; R.t += dt; if (R.t > MOST) { R.drop(); return; } while (R.on && R.t >= this.next) this._frame(); }
  _frame() {
    const M = this.M, p = M.pos, B = M.P.body, b = B.anim.base; let k = this.names.indexOf(b.name); if (k < 0) k = this.names.push(b.name) - 1; this.next += 1 / HZ;
    const d = B.anim.clipDur(b.clip) || 1; this.f.push(i16(p.x * 100), i16(p.y * 100), i16(p.z * 100), i16((wrap(B.yaw) / Math.PI) * 32767), k, i16(((b.clip.loop || b.clip.gait ? ((b.t % d) + d) % d : Math.min(b.t, d)) / d) * 10000), M.P.env.loose ? 1 : 0, i16((M.P.env.surfaceY || 0) * 100));
  }
  _stop({ keep = 'best' } = {}) {
    const R = this.rec; if (!R.on) return null; this._frame(); R.on = false; const G = this.M.P.game, had = this.all[R.id], was = had ? had.time : null, best = was === null || R.t < was, o = { id: R.id, time: R.t, life: G.loop?.life || 1, day: G.day, best, was };
    if (keep === true || (keep && best)) { this.all[R.id] = { time: Math.round(R.t * 1000) / 1000, life: o.life, day: o.day, names: this.names, f: pack(new Int16Array(this.f)) }; this._save(); }
    this.f = null; return o;
  }
  _save() { try { localStorage.setItem(KEY, JSON.stringify(this.all)); } catch (e) { /* full: this life only */ } }
  best(id) { const r = this.all[id]; return r ? { time: r.time, life: r.life, day: r.day } : null; }
  forget(id) { if (id) delete this.all[id]; else this.all = {}; this._save(); }
  ghost(id) {
    const r = this.all[id]; if (!r) return null; const f = unpack(r.f), n = f.length / W, names = r.names, L = (a, b, k) => (a + (b - a) * k) / 100;
    const at = (t, out = {}) => {
      const last = n - 1, u = Math.max(0, Math.min(last, t * HZ)), i = Math.min(last, Math.floor(u)), j = Math.min(last, i + 1), k = u - i, a = i * W, b = j * W; (out.pos ||= new THREE.Vector3()).set(L(f[a], f[b], k), L(f[a + 1], f[b + 1], k), L(f[a + 2], f[b + 2], k));
      const y0 = (f[a + 3] / 32767) * Math.PI, y1 = (f[b + 3] / 32767) * Math.PI; out.yaw = y0 + wrap(y1 - y0) * k; out.clip = CLIPS[names[f[a + 4]]] ? names[f[a + 4]] : 'run'; let q = f[a + 5]; if (f[a + 4] === f[b + 4]) { let e = f[b + 5]; if (e < q - 3000) e += 10000; if (e >= q) q += (e - q) * k; } out.t = (q % 10001) / 10000;
      out.loose = !!f[a + 6]; out.floor = L(f[a + 7], f[b + 7], k); out.done = t * HZ >= last; return out;
    }, o = {};
    return { id, time: r.time, life: r.life, day: r.day, at, drive: (body, t) => { at(t, o); const A = body.anim, E = A.env; body.pos.copy(o.pos); body.yaw = o.yaw; if (A.base.name !== o.clip) body.play(o.clip, { fade: 0.12 }); A.base.speed = 0; A.base.t = o.t * A.clipDur(CLIPS[o.clip]); E.loose = o.loose ? 1 : 0; E.surfaceY = o.floor; return o; } };
  }
}
