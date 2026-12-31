/* UI: the first page's picture. It is not a painting: it is the street itself, before anything has happened, with the lens put down low on the wet road a few steps behind him.
   The still picture that shows while things arrive (still.jpg) was taken with this same lens, so one becomes the other. When somebody presses Start, flow takes the lens back by itself.
   Coming back to a kept place, the picture is wherever you were standing, from low behind you, with you on the right of it and the name on the left. */
const WIDE = { at: [-30, 0.3, 6.7], look: [-20, 2.1, 3.5], fov: 50 }, TALL = { at: [-30, 0.32, 6.6], look: [-21, 2.5, 5.5], fov: 62 };
export function makeFront(game) {
  let fresh = false, mine = false;
  /* round him in steps until there is a way the lens can stand back; the wall behind the name, him on the other side of the picture */
  function behind() {
    const b = game.player.body, W = game.world, wide = innerWidth > innerHeight, y = b.y + (wide ? 0.75 : 1.1), far = wide ? 3.6 : 4.6; let best = 0, at = 0; for (const a of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3.1]) { const w = b.yaw + a, r = Math.min(far, W.ray(b.x, y, b.z, -Math.sin(w), 0, -Math.cos(w), far + 0.3) - 0.3); if (r > best + 0.4) { best = r; at = w; } if (r >= far - 0.05) break; }
    const d = Math.max(1.6, best), s = Math.sin(at), c = Math.cos(at), side = wide ? 1.35 : 0; game.cam.shot({ at: [b.x - s * d, y, b.z - c * d], look: [b.x + c * side * d / 3.6, b.y + (wide ? 1.35 : 1.9), b.z - s * side * d / 3.6], fov: wide ? 50 : 60 }, 0);
  }
  const aim = () => { if (!game.flow || !game.flow.fronting) return; if (fresh) game.cam.shot(innerWidth > innerHeight ? WIDE : TALL, 0); else if (mine) behind(); };
  game.bus.on('flow.front', f => { if (!f && mine) { mine = false; if (game.cam.id === 'fixed') game.cam.use('street', 0.9); } fresh = !!f && f.fresh; if (f && !f.fresh && !f.over && game.player.figure && game.layers.now === 'tonight') { mine = true; behind(); } if (fresh) { const s = game.cam.shot; if (s) s(innerWidth > innerHeight ? WIDE : TALL, 0); } }); return { size: aim };
}
