/* Three tiers, and a resolution that looks after itself, down and up. Pure arithmetic: the test drives it with made-up frames.
   maxPixels caps what is drawn whatever the screen; scale is then multiplied by the live factor below (min to 1). */
export const TIERS = {
  phone:    { ms: 33.4, maxPixels: 0.9e6, min: 0.62, samples: 2, mirror: 1 / 3, mirrorBlur: 4,  shadow: 512,  shadowLamps: 1, liveLamps: 4, rain: 500,  drops: 900,  march: false, aniso: 4 },
  standard: { ms: 16.7, maxPixels: 3.7e6, min: 0.55, samples: 4, mirror: 1 / 2, mirrorBlur: 9,  shadow: 1024, shadowLamps: 2, liveLamps: 8, rain: 1400, drops: 2600, march: false, aniso: 8 },
  high:     { ms: 16.7, maxPixels: 5.0e6, min: 0.65, samples: 4, mirror: 1 / 2, mirrorBlur: 14, shadow: 2048, shadowLamps: 4, liveLamps: 8, rain: 2600, drops: 5000, march: true,  aniso: 16 }
};
export function guessTier() {
  if (typeof window === 'undefined') return 'standard';
  const small = Math.min(screen.width, screen.height) < 600, coarse = matchMedia('(pointer:coarse)').matches; return coarse || small ? 'phone' : 'standard';
}
const WINDOW = 40;
/* start: how big the picture is to begin with. A game that has only guessed what machine it is on begins small and grows while frames really arrive on time; it grows quickly until the first time that was a mistake */
export function makeQuality(bus, tier, start = 1) {
  let sum = 0, n = 0, good = 0, wait = start < 1 ? 1 : 4, sinceUp = 99, floorFor = 0, long = 0;
  const Q = {
    tier, cfg: TIERS[tier], factor: Math.max(start, TIERS[tier].min), auto: true,
    set(t) { if (!TIERS[t]) throw new Error('no tier ' + t); Q.tier = t; Q.cfg = TIERS[t]; Q.factor = 1; good = 0; wait = 4; floorFor = 0; bus.emit('quality.tier', t); bus.emit('quality.scale', 1); },
    /* one drawn frame took this long. One very long one is a pause or another tab and is thrown away; three in a row are a machine that cannot keep up */
    feed(ms) {
      if (!Q.auto) return; if (ms > 250) { if (++long < 3) return; ms = 250; } else long = 0; sum += ms; if (++n < (long ? 6 : WINDOW)) return;
      const avg = sum / n, goal = Q.cfg.ms; sum = n = 0; sinceUp++;
      if (avg > goal * 1.12) {
        good = 0; if (sinceUp <= 3) wait = Math.max(4, Math.min(64, wait * 2));                                             // going up was a mistake: wait longer next time
        const f = Math.max(Q.cfg.min, Q.factor * Math.max(0.8, Math.sqrt(goal / avg)));
        if (f < Q.factor - 0.005) { Q.factor = f; floorFor = 0; bus.emit('quality.scale', f); }
        else if (++floorFor >= 6 && Q.tier !== 'phone') Q.set(Q.tier === 'high' ? 'standard' : 'phone');         // as small as it goes and still late
      } else { floorFor = 0; if (avg < goal * 1.03 && Q.factor < 1 && ++good >= wait) { good = 0; sinceUp = 0; Q.factor = Math.min(1, Q.factor * 1.08); bus.emit('quality.scale', Q.factor); } }
    },
    /* the size to draw for a canvas of this many real pixels */
    size(w, h, out) { const k = Math.min(1, Math.sqrt(Q.cfg.maxPixels / (w * h))) * Q.factor; out.w = Math.max(16, Math.round(w * k / 2) * 2); out.h = Math.max(16, Math.round(h * k / 2) * 2); return out; }
  };
  return Q;
}
