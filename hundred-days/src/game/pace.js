/**
 * Keeps the frame rate by drawing fewer pixels when the graphics card can't keep up.
 *
 * Resolution moves in a few fixed steps, one at a time, and seldom: down after about a second of trouble, up only
 * after several quiet seconds with room to spare, and never back up soon after a step up that failed. Where the
 * browser can time the graphics card (Chrome and Edge can) that time decides. Elsewhere the gaps between frames do:
 * a display hands them out in whole refreshes, so what counts is how many were missed, not their average. One long
 * frame changes nothing, and neither does a slow processor: fewer pixels wouldn't help it.
 *
 * When the smallest size is still too slow, `floor` says so, and game.js takes its one step down in quality.
 */
export const STEPS = [1, 0.9, 0.8, 0.71, 0.63, 0.56, 0.5];
const WINDOW = 45; // frames judged at a time
const median = (a) => { const s = Float32Array.from(a).sort(); return s[s.length >> 1]; };

/** Queries around the draw calls: how long the card really spent. */
export class GpuTimer {
  constructor(gl) { this.gl = gl; this.ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'); this.free = []; this.out = []; this.open = null; }
  begin() {
    if (!this.ext || this.open || this.out.length > 5) return;
    this.open = this.free.pop() || this.gl.createQuery(); this.gl.beginQuery(this.ext.TIME_ELAPSED_EXT, this.open);
  }
  end() { if (!this.open) return; this.gl.endQuery(this.ext.TIME_ELAPSED_EXT); this.out.push(this.open); this.open = null; }
  /** Milliseconds of a frame finished since the last call, or null. */
  read() {
    if (!this.out.length) return null; const gl = this.gl, q = this.out[0];
    if (!gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) return null;
    this.out.shift(); this.free.push(q); const ns = gl.getQueryParameter(q, gl.QUERY_RESULT);
    return gl.getParameter(this.ext.GPU_DISJOINT_EXT) || !ns ? null : ns / 1e6;
  }
}

export class Pace {
  constructor() { this.i = 0; this.last = STEPS.length - 1; this.limit = 0; this.refresh = 1000 / 60; this.auto = true; this.ceiling = 0; this.reset(); }
  get scale() { return this.auto ? STEPS[this.i] : 1; }
  /** min: the smallest scale this quality allows; first: start here. */
  setRange(min, first = 1) { this.last = Math.max(0, STEPS.findLastIndex((s) => s >= min - 1e-3)); this.i = Math.min(this.last, Math.max(0, STEPS.findLastIndex((s) => s >= first - 1e-3))); this.ceiling = 0; this.fails = 0; this.reset(); }
  reset() { this.gaps = []; this.gpus = []; this.cpus = []; this.bad = 0; this.good = 0; this.floor = false; this.skip = 30; this.gpu = null; this.missed = 0; }
  /** The time a frame may take. Nobody's picture is softened to feed a 144 Hz display: 60 a second is enough. */
  get aim() { return Math.max(1000 / 60, this.refresh, this.limit ? 1000 / this.limit : 0); }

  /** Once a frame. gap: since the last one, cpu: this tick's own work, gpu: from the timer or null. All ms. Returns true when the size changed. */
  frame(gap, cpu, gpu) {
    if (gap > 400) { this.gaps.length = this.gpus.length = this.cpus.length = 0; return false; } // away, or loading
    if (this.skip > 0) { this.skip--; return false; } // new targets and shaders settle
    this.gaps.push(gap); this.cpus.push(cpu); if (gpu !== null) this.gpus.push(gpu);
    if (this.gaps.length < WINDOW) return false;
    // the display's own rhythm: the fast end of what we see, if it is a believable one
    const s = Float32Array.from(this.gaps).sort(), fast = s[WINDOW >> 3];
    if (!this.limit) { const r = [240, 165, 144, 120, 100, 90, 75, 72, 60, 50].map((h) => 1000 / h).find((p) => Math.abs(p - fast) < p * 0.06); if (r && (r < this.refresh || ++this._slower > 3)) { this.refresh = r; this._slower = 0; } }
    const aim = this.aim, cpuMs = median(this.cpus), late = this.gaps.reduce((n, g) => n + (g > aim * 1.35 ? 1 : 0), 0) / WINDOW;
    const gpuMs = this.gpus.length > WINDOW / 3 ? median(this.gpus) : null; this.gpu = gpuMs; this.missed = late;
    this.gaps.length = this.gpus.length = this.cpus.length = 0;
    if (!this.auto) return false;
    let trouble, room;
    if (gpuMs !== null) { // a card that idles at low clocks takes long and still misses nothing: both must be true
      trouble = gpuMs > aim * 0.92 && late > 0.06; const up = this.i > 0 ? (STEPS[this.i - 1] / STEPS[this.i]) ** 2 : 1; room = gpuMs * (0.25 + 0.75 * up) < aim * 0.74;
    } else { trouble = late > 0.22 && cpuMs < aim * 0.75; room = late < 0.03; }
    if (trouble) {
      this.good = 0; if (++this.bad < 2) return false; this.bad = 0;
      if (this._probed > 0) { this.fails++; this.ceiling = this.i + 1; this._hold = 20 * 2 ** Math.min(4, this.fails); this._probed = 0; } // that step up was a mistake: stay below it, longer each time
      if (this.i >= this.last) { this.floor = true; return false; }
      // with a real time to go by, go straight to the size that fits (two steps at most)
      const jump = gpuMs !== null && gpuMs > aim * 1.35 ? 2 : 1; this.i = Math.min(this.last, this.i + jump); this.skip = 12; return true;
    }
    this.bad = 0; this.floor = false; if (this._probed > 0) this._probed--; if (this._hold > 0 && --this._hold === 0) this.ceiling = 0;
    if (!room || this.i <= this.ceiling) { this.good = 0; return false; }
    if (++this.good < (gpuMs !== null ? 6 : 14)) return false;
    this.good = 0; this.i--; this.skip = 12; this._probed = 8; return true;
  }
  _probed = 0; _hold = 0; fails = 0; _slower = 0;
  get state() { return `${Math.round(this.scale * 100)}%${this.auto ? '' : ' fixed'} · gpu ${this.gpu === null ? '?' : this.gpu.toFixed(1) + ' ms'} · late ${(this.missed * 100).toFixed(0)}% · ${Math.round(1000 / this.refresh)} Hz`; }
}

/** A first guess at what this computer can do, from the name of its graphics card. Anything unknown gets the middle. */
export function guessQuality(gl) {
  let name = ''; try { const e = gl.getExtension('WEBGL_debug_renderer_info'); name = String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); } catch (e) { /* */ }
  const n = name.toLowerCase();
  let level = 'balanced';
  if (/swiftshader|llvmpipe|basic render|softpipe|virtualbox|vmware/.test(n)) level = 'low';
  else if (/\b(rtx|quadro rtx|tesla)\b|gtx\s?(10[678]0|16\d\d|9[78]0)|radeon.*\brx\s?(5[678]0|vega|[5-9]\d\d\d)|radeon.*(pro w|vii)|arc.*\b[ab][3-9]\d\d\b|apple m\d|apple gpu/.test(n)) level = 'high';
  else if (/intel.*(uhd|hd) graphics|intel.*gma|mali|adreno|powervr|geforce (gt |mx ?[12]\d\d|[2-9]\d\dm)|radeon hd|radeon.* r[2-5]\b/.test(n)) level = 'low';
  return { level, name };
}
