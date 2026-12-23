// The Setter (Ahn-Meru): a light blow shows on it and a heavy one more; turned, it reels till it is ready again and no longer; beaten, it settles.
export default async ({ ev, assert }) => {
  const r = await ev(() => {
    window.requestAnimationFrame = () => 0; const g = __game, o = {}; g.enterSandbox(); g.sandboxDo('sb-time', 0.42); g.teleportTo(300, 60, 0.6); g.simulate(2, {});
    const s = g.meru.life.setter, c = g.controller, V = s.F.constructor; o.alive = s.alive; if (!s.awake) s.wake(); g.simulate(0.6, {});
    const blow = (power) => { const p = new V(s.F.x + Math.cos(s.yaw) * 0.3 + Math.sin(s.yaw) * 0.2, s.F.y + 1.2, s.F.z - Math.sin(s.yaw) * 0.3 + Math.cos(s.yaw) * 0.2), hp = s.hp; s.struck(p, Math.sin(s.yaw + Math.PI), Math.cos(s.yaw + Math.PI), power); let m = 0; const chips = s.chips.visible; for (let i = 0; i < 40; i++) { g.player.health.current = g.player.health.max; g.simulate(1 / 60, {}, 1 / 60); m = Math.max(m, ...Array.from(s.jp, Math.abs)); } g.simulate(1.2, {}); return { m: +m.toFixed(3), chips, hurt: +(hp - s.hp).toFixed(2), rest: Math.max(...Array.from(s.jp, Math.abs)) < 0.02 }; };
    o.light = blow(1); o.heavy = blow(3);
    s.turned(); let t = 0, lo = 9, hi = -9; while (s.state === 'reel' && t < 6) { g.player.health.current = g.player.health.max; g.simulate(1 / 30, {}, 1 / 30); t += 1 / 30; const a = s.armG[0].sh.rotation.x; if (t > s.reelDur * 0.5) { lo = Math.min(lo, a); hi = Math.max(hi, a); } } o.reel = [+t.toFixed(2), +s.reelDur.toFixed(2), +(hi - lo).toFixed(2), s.state];
    for (let i = 0; i < 60 && s.hp > 0; i++) { g.player.health.current = g.player.health.max; blow(3); } g.simulate(4, {}); o.end = [s.hp, s.alive]; void c; return o;
  });
  assert(r.alive && r.light.chips && r.light.m > 0.06 && r.light.rest && r.light.hurt > 0, 'a light blow shows, and is over: ' + JSON.stringify(r));
  assert(r.heavy.m > r.light.m * 1.2 && r.heavy.hurt > r.light.hurt, 'a heavy one more: ' + JSON.stringify(r));
  assert(Math.abs(r.reel[0] - r.reel[1]) < 0.2 && r.reel[2] > 0.05, 'turned, it reels to the end of it: ' + JSON.stringify(r));
  assert(r.end[0] === 0 && !r.end[1], 'beaten: ' + JSON.stringify(r));
};
