import { start } from './common.mjs';
const S = await start({ W: +(process.env.W || 1280), H: +(process.env.H || 720), mobile: !!process.env.MOBILE }); const g = S.g, out = S.out;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const goal = [null, null], gt = [0, 0], counts = {};
const pick = (slot) => {
  const p = S.P(slot); const L = [...g.interactions.items.values()].filter((it) => it.loc === p.loc).map((it) => [it, typeof it.pos === 'function' ? it.pos() : it.pos]).filter(([it, q]) => q && Math.hypot(q.x - p.pos.x, q.z - p.pos.z) < 30);
  if (!L.length) return null; const [it, q] = L[Math.floor(rnd() * L.length)]; return { it, q };
};
const T = +(process.env.SECS || 240);
for (let f = 0; f < T * 60; f++) {
  for (const slot of [0, 1]) {
    const p = S.P(slot);
    if (p.dialog || p.menuOpen) { if (f % 50 === slot * 7) S.press(slot, rnd() < 0.5 ? 'a' : 'b'); continue; }
    if (p.mode === 'vehicle') { S.set(slot, 'rt', p.vehicle.seat === 0 && rnd() < 0.7); if (rnd() < 0.003) S.press(slot, 'x'); continue; }
    if (p.emote) { if (rnd() < 0.004) S.stick(slot, 0, -1); continue; }
    gt[slot] -= 1 / 60;
    if (!goal[slot] || gt[slot] <= 0) { goal[slot] = pick(slot); gt[slot] = 12; }
    const G = goal[slot]; if (!G) continue; const q = typeof G.it.pos === 'function' ? G.it.pos() : G.it.pos; if (!q) { goal[slot] = null; continue; }
    const d = S.steer(slot, q.x, q.z, { stop: 1.2, run: rnd() < 0.3 });
    if (d < 1.4) { S.P(slot).yaw = Math.atan2(q.x - p.pos.x, q.z - p.pos.z); const l = S.label(slot); if (l !== '-') { counts[l.split(' ').slice(0, 2).join(' ')] = (counts[l.split(' ').slice(0, 2).join(' ')] || 0) + 1; S.press(slot, 'x'); } goal[slot] = null; }
  }
  S.step(1);
}
out(S.dump().split('\n').slice(-40).join('\n'));
out('pressed: ' + Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, v]) => k + '×' + v).join(', '));
out('final ' + S.st(0) + ' | ' + S.st(1) + ' | views ' + S.views());
out('game errors ' + JSON.stringify(g.playtest.errors.slice(0, 5)));
out('frame errors ' + JSON.stringify(S.errors.slice(0, 5)));
