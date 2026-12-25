// Pip: rope stays attached and sane during real movement, FX pools stay bounded, CPU cost of characters and FX. node tools/test-chars.mjs
import { openGame } from './lib.mjs';
const g = await openGame({ level: 'arena', q: 'medium', w: 320, h: 180 });
console.log(await g.eval(() => {
  const T = G.THREE, c = new T.Vector3(), p = new T.Vector3(), prev = new T.Vector3(); let maxLen = 0, maxJump = 0, nan = 0, parts = 0, homeFrames = 0; const cost = { chars: 0, fx: 0 }, n = 900; G.player.hurt = () => { };
  for (const k of ['chars', 'fx']) { const f = G[k].frame.bind(G[k]); G[k].frame = (a, b) => { const t = performance.now(); f(a, b); cost[k] += performance.now() - t; }; }
  for (let i = 0; i < n; i++) { const s = Math.floor(i / 25) % 6, a = Math.floor(i / 40) * 1.9; G.test.run(1 / 60, { world: { x: Math.sin(a), z: Math.cos(a) }, jump: i % 70 < 14 || i % 70 === 30, throw: i % 90 === 45, slam: i % 210 === 100 });
    const P = G.player; if (P.clapper.state === 'home') { homeFrames++; c.copy(G.chars.tolly.clapper.position); p.copy(P.pos).y += 1.5; const d = c.distanceTo(p); maxLen = Math.max(maxLen, d); if (homeFrames > 1) { const j = c.clone().sub(P.pos).distanceTo(prev); maxJump = Math.max(maxJump, j); } prev.copy(c).sub(P.pos); } else homeFrames = 0; if (!isFinite(c.x)) nan++; parts = Math.max(parts, G.fx.count()); }
  return { frames: n, 'clapper max distance from crown (rope 1.2)': +maxLen.toFixed(2), 'max clapper step per frame relative to Tolly': +maxJump.toFixed(2), nan, peakParticles: parts, msPerFrame: { chars: +(cost.chars / n).toFixed(3), fx: +(cost.fx / n).toFixed(3) }, enemies: [...G.entities].filter(e => e.object).length, errors: G.errors.slice(0, 4) };
})); await g.close();
