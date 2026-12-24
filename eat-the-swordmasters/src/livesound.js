// What weather sounds like, and a very small musical box. audio.js lends its two instruments, the way it does to widesound.js
export const liveSound = (tone, nz) => ({
  // one pin. o.f which note
  lnote(t, p, o) {
    const f = (o.f || 523) * 2;
    tone(f, t, 0.9, { g: 0.2, w: 'triangle' });
    tone(f * 2.76, t, 0.22, { g: 0.06 });
    nz(t, 0.012, 5200, { g: 0.12 });
  },
  // where one is missing: the comb goes by, and there is nothing there
  lgap(t) {
    nz(t, 0.025, 2600, { g: 0.1, q: 2 });
  },
  lgust(t, p) {
    nz(t, 1.5, 300 * p, { f2: 820, g: 0.26, q: 1.6, a: 0.6 });
    nz(t + 0.3, 1.3, 1300 * p, { f2: 600, g: 0.08, q: 3, a: 0.5 });
  },
  lrain(t, p) {
    nz(t, 2.6, 3400 * p, { f2: 3000, g: 0.055, q: 0.5, a: 0.9 });
    for (let i = 0; i < 5; i++) tone(900 + 240 * ((i * 7) % 5), t + 0.3 + i * 0.41 * p, 0.05, { f2: 1500, g: 0.03 });
  },
  lthunder(t, p) {
    nz(t, 2.2, 90 * p, { f2: 50, g: 0.7, q: 0.7, a: 0.12 });
    nz(t + 0.5, 1.8, 140 * p, { f2: 60, g: 0.4, q: 0.8, a: 0.3 });
  },
  lchalk(t, p) {
    nz(t, 0.09, 3000 * p, { f2: 4200, g: 0.3, q: 4, a: 0.01 });
    nz(t + 0.13, 0.2, 2600 * p, { f2: 5200, g: 0.3, q: 4, a: 0.01 });
  },
  // something large, a long way down, saying a note back
  llow(t, p, o) {
    const f = (o.f || 262) / 4;
    tone(f, t, 2.4, { g: 0.5, a: 0.5 });
    tone(f * 2.01, t + 0.05, 2.0, { g: 0.2, a: 0.6, w: 'triangle' });
    tone(f * 3, t + 0.3, 1.4, { f2: f * 2.98, g: 0.08, a: 0.5 });
  },
});
