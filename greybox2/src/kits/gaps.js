/* GAPS: jumps worth a name. A gap is a take-off box and a landing box; leave one and land in the other in one jump and
   it scores with its name ("Fountain Gap!"). Big jumps score anyway: Big air (long hang time), Long jump (far), Step up
   (landing well above the take-off), Drop in (a long fall landed on her feet), Wall kick (off a wall jump).
   Scores feed the combo counter when kits/juice is on; a gap scores full the first time, half after that.
     { "type": "gap", "name": "Fountain Gap", "from": [x0, z0, x1, z1], "to": [x0, z0, x1, z1], "points": 300 }
   Game file: "gaps": { "auto": true } ("auto": false keeps only named gaps). Kit: gaps() -> found list, gapScore().
   Event: gap (name, points). */
GB.module('gaps', { needs: ['character', 'hero', 'ui'], uses: ['juice', 'sound', 'particles'] }, (gb) => {
  const cfg = Object.assign({ auto: true }, gb.config.gaps || {});
  const GAPS = [], FOUND = new Set();
  let score = 0;
  const J = { air: false, t: 0, from: null, top: 0, wall: false };
  const inBox = (a, p) => a && p.x >= Math.min(a[0], a[2]) && p.x <= Math.max(a[0], a[2]) && p.z >= Math.min(a[1], a[3]) && p.z <= Math.max(a[1], a[3]);
  function award(name, pts, at, loud) {
    score += pts;
    if (gb.juice && gb.juice.comboAdd) gb.juice.comboAdd(name, pts);
    if (loud || !gb.juice) gb.ui.toast(name + '!  +' + pts);
    if (gb.sound) gb.sound.sfx('ring', 0.6, at);
    if (gb.particles && at) gb.particles.emit('sparkle', at.x, at.y + 0.5, at.z, 10);
    gb.emit('gap', name, pts);
  }
  gb.phase('react', (dt) => {
    const h = gb.hero.hero; if (!h || !h.state || h.off) return;
    const P = h.state, air = !P.grounded && !P.swim && !P.climb && !(h.rd && h.rd.on);
    if (air && !J.air) { J.air = true; J.t = 0; J.from = P.pos.clone(); J.top = P.pos.y; J.wall = false; }
    if (air) { J.t += dt; J.top = Math.max(J.top, P.pos.y); if (P.act && /wall/.test(P.act.type || '')) J.wall = true; }
    if (!air && J.air) {
      J.air = false; const to = P.pos, from = J.from; if (!from || (h.rd && h.rd.on)) return;
      const dist = Math.hypot(to.x - from.x, to.z - from.z), rise = to.y - from.y, at = to.clone();
      let named = false;
      for (const g of GAPS) if (inBox(g.from, from) && inBox(g.to, to) && J.t > 0.25) {
        named = true; const first = !FOUND.has(g.name); FOUND.add(g.name);
        award(g.name, first ? g.points : Math.round(g.points / 2), at, true);
      }
      if (named || !cfg.auto || J.t < 0.3) return;
      if (J.wall && dist > 2) award('Wall kick', 150, at);
      else if (rise > 2.2) award('Step up', 120 + Math.round(rise * 30), at);
      else if (J.top - to.y > 4.5 && J.t > 0.8) award('Drop in', 100 + Math.round((J.top - to.y) * 10), at);
      else if (dist > 7) award('Long jump', 100 + Math.round(dist * 15), at);
      else if (J.t > 1.3) award('Big air', 100 + Math.round(J.t * 60), at);
    }
  });
  gb.thing('gap', { label: 'Named gap', place: (s) => { const g = { name: s.name || 'Gap', from: s.from, to: s.to, points: s.points || 250 }; GAPS.push(g); return g; },
    remove: (g) => { const i = GAPS.indexOf(g); if (i >= 0) GAPS.splice(i, 1); } });
  return { GAPS, kit: { gaps: () => GAPS.map((g) => ({ name: g.name, found: FOUND.has(g.name) })), gapScore: () => score } };
});
