/* UI: the first page's picture. It is not a painting: it is the street itself, before anything has happened, with the lens put down low on the wet road a few steps behind him.
   The still picture that shows while things arrive (still.jpg) was taken with this same lens, so one becomes the other. When somebody presses Start, flow takes the lens back by itself.
   Coming back to a kept place, the picture is wherever you were standing. */
const WIDE = { at: [-30, 0.3, 6.7], look: [-20, 2.1, 3.5], fov: 50 }, TALL = { at: [-30, 0.32, 6.6], look: [-21, 2.5, 5.5], fov: 62 };
export function makeFront(game) {
  let fresh = false; const aim = () => { if (fresh && game.flow.fronting) game.cam.shot(innerWidth > innerHeight ? WIDE : TALL, 0); };
  game.bus.on('flow.front', f => { fresh = !!f && f.fresh; if (fresh) { const s = game.cam.shot; if (s) s(innerWidth > innerHeight ? WIDE : TALL, 0); } }); return { size: aim };
}
