// How he carries a fight (src/animation/strikes.js, animator.js): the guard comes up and goes down again; one blow runs
// into the next without a jump; a foot set down stays down; struck, his body goes the way he was sent.
export const name = 'body';
export default async ({ ev, assert }) => {
  const r = await ev(() => {
    const g = __game, A = g.animator, c = g.controller, out = {}; window.requestAnimationFrame = () => 0; g.enterSandbox(); g.targeting.assist = false;
    const still = () => { g.teleportTo(-6, 20, 0); g.simulate(7, {}); }; /* no Draft is within reach of here */ still(); out.calm = A.guardAmt;
    // three blows, frame by frame: how far does a hand or the pelvis go in one frame, and does a planted foot creep?
    const P = A.poses[5].v, last = P.slice(); let leap = 0, creep = 0, seen = new Set(), hold = [null, null];
    for (let i = 0; i < 130; i++) {
      const was = c.state === 'attack' ? c.attackSeq : -1; g.simulate(1 / 61, i % 6 === 0 && i < 60 ? { press: ['attack'] } : {}); if (c.state !== 'attack') { hold = [null, null]; continue; } seen.add(c.attackIndex);
      if (was >= 0 && was !== c.attackSeq) for (let k = 0; k < P.length; k++) leap = Math.max(leap, Math.abs(P[k] - last[k]) * (k < 3 ? 2 : 1)); last.set(P);
      A.hold.forEach((h, j) => { if (!h.on) { hold[j] = null; return; } if (hold[j] && hold[j].q === c.attackSeq) creep = Math.max(creep, Math.hypot(h.x - hold[j].x, h.z - hold[j].z)); hold[j] = { x: h.x, z: h.z, q: c.attackSeq }; });
    }
    out.blows = [...seen].join(); out.leap = +leap.toFixed(3); out.creep = +creep.toFixed(3); g.simulate(0.4, {}); out.up = A.guardAmt; g.simulate(5, {}); out.down = A.guardAmt;
    // struck from ahead, from behind, from his left
    const D = g.drafts, V = g.controller.pos.constructor, hit = (f, s) => { still(); const y = c.yaw, cy = Math.cos(y), sy = Math.sin(y); D.graceT = 0; D.hurtPlayer({ pos: new V(c.pos.x + (sy * f + cy * s) * 1.5, c.pos.y, c.pos.z + (cy * f - sy * s) * 1.5) }, 16, 9, { unparry: true }); let bf = 0, bs = 0; for (let i = 0; i < 40; i++) { g.simulate(1 / 61, {}); if (Math.abs(A.rec.f) > Math.abs(bf)) bf = A.rec.f; if (Math.abs(A.rec.s) > Math.abs(bs)) bs = A.rec.s; } g.simulate(1.2, {}); return [bf, bs, Math.abs(A.rec.f) + Math.abs(A.rec.s)].map((x) => +x.toFixed(3)); };
    out.front = hit(1, 0); out.behind = hit(-1, 0); out.left = hit(0, 1); return out;
  });
  const m = JSON.stringify(r);
  assert(r.calm < 0.05 && r.up > 0.9 && r.down < 0.05, `the guard: ${m}`); assert(r.blows === '0,1,2', `three blows: ${m}`);
  assert(r.leap < 0.25, `a jump between blows: ${m}`); assert(r.creep < 0.12, `a planted foot slid: ${m}`);
  assert(r.front[0] < -0.2 && Math.abs(r.front[1]) < 0.12 && r.behind[0] > 0.2 && r.left[1] < -0.2, `the recoil's way: ${m}`); assert(r.front[2] + r.left[2] < 0.02, `it does not settle: ${m}`);
};
