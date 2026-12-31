/* SOUND: where a thing is, as heard. A line to it, or a way round to it, or a wall. Pure: a test can ask what the shot sounds like from the roof.
     space.ear                    { x, y, z, yaw }: halfway between the lens and Dez, facing the way the picture faces; the lens itself when it is somebody else's eyes
     space.hear(x, y, z, out)     out.g loudness 0..1, out.lp how dull (Hz), out.pan -1..1, out.back 0..1 behind you, out.d metres, out.way 'clear' | 'round' | 'wall'
   A way round is a place in content/sound_places where sound turns a corner: the mouth of the alley, the edge of a roof. Then it comes from there. */
export function makeSpace(game) {
  const { world, cam } = game, at = new Float64Array([0, 1.6, 0, 0]), ear = { get x() { S.listen(); return at[0]; }, get y() { S.listen(); return at[1]; }, get z() { S.listen(); return at[2]; }, get yaw() { S.listen(); return at[3]; } }; let ways = [], stale = true;
  const S = {
    ear, ways: l => { ways = l || []; },
    /* once a step at most, and only when somebody asks */
    step() { stale = true; },
    listen() { if (!stale) return; stale = false; const v = cam.view, b = game.player && game.player.body; let k = 0; if (b && game.player.figure) { const d = Math.hypot(v.x - b.x, v.y - b.y - 1.3, v.z - b.z); k = d < 5 ? 0.5 : d < 9 ? 0.5 * (9 - d) / 4 : 0; } at[0] = v.x + ((b ? b.x : 0) - v.x) * k; at[1] = v.y + ((b ? b.y + 1.5 : 0) - v.y) * k; at[2] = v.z + ((b ? b.z : 0) - v.z) * k; at[3] = cam.yaw(); },
    hear(x, y, z, o) {
      S.listen();       let dx = x - ear.x, dy = y - ear.y, dz = z - ear.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz), g = 1, lp = 20000; o.way = 'clear';
      if (d > 0.6 && !world.sees(ear.x, ear.y, ear.z, x, y, z)) {
        let best = null, bd = 1e9; for (let i = 0; i < ways.length; i++) { const w = ways[i], a = Math.hypot(w[0] - ear.x, w[1] - ear.y, w[2] - ear.z), b = Math.hypot(w[0] - x, w[1] - y, w[2] - z); if (a + b < bd && a > 0.3 && b < 26 && world.sees(ear.x, ear.y, ear.z, w[0], w[1], w[2]) && world.sees(w[0], w[1], w[2], x, y, z)) { bd = a + b; best = w; } }
        if (best && bd < d * 2.2 + 6) { const turn = Math.max(0, bd - d), k = Math.min(1, turn / 5); g = 0.72 - 0.22 * k; lp = 5200 - 3000 * k; dx = best[0] - ear.x; dz = best[2] - ear.z; d = bd; o.way = 'round'; }
        else { g = 0.26; lp = 480; o.way = 'wall'; }
      }
      const f = Math.hypot(dx, dz), s = Math.sin(ear.yaw), c = Math.cos(ear.yaw), right = f > 1e-6 ? (-dx * c + dz * s) / f : 0, ahead = f > 1e-6 ? (dx * s + dz * c) / f : 1, near = Math.min(1, f / 1.6);
      o.d = d; o.back = ahead < 0 ? -ahead * near : 0; o.pan = Math.max(-1, Math.min(1, right * 0.85 * near)); o.side = right * near; o.ahead = ahead; o.g = g / (1 + Math.pow(Math.max(0, d - 1.4) / 3.2, 1.35)) * (1 - 0.14 * o.back); o.lp = Math.min(lp, 19000 / (1 + Math.pow(d / 17, 1.6))) * (1 - 0.35 * o.back); return o;
    }
  };
  return S;
}
