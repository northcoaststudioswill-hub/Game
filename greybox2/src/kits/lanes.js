/* LANES: three-lane run tracks made of themed set pieces, and a runner mode. A track is rows of three cells, raised
   over a drop; each piece is a few rows written as text, so new pieces are one line of data.
     ' ' floor   '_' hole   '=' plank   '>' boost strip   'S' launch pad (over the next gap)   'H' crate   'h' two crates
     'B' bounce pad   'X' shock trap   'V' flame vent (on a timer)   'W' barrier (go round)   'L' hurdle (jump it)
     'D' beam overhead (slide under)   'e' a foe   'o' coin on the floor   '*' coin in the air   'M' a block sliding across
   Tags after '|': xN repeat the row, ^N / vN climb or drop (a step per row), void (nothing at the sides), a:arch,
   d:posts both sides, l: / r: one side. Themes: farm, station, sewer, hall, dome, pipes, data.
     "generate": { "kind": "lanes", "theme": "farm", "pieces": 6, "seed": 1, "runner": true }
   With runner on (also "runner": true in the game file) she runs by herself; left/right change lane, jump jumps,
   crouch slides, boost strips speed her up, and falling off the track puts her back at the last checkpoint.
   Kit: lanesNow() -> { lane, row, rows, runner }, lanePieces(theme) -> names, runnerOn(on). Events: lane (n), boost. */
GB.module('lanes', { needs: ['levelgen', 'hero', 'motion', 'input', 'camera', 'level'], uses: ['missions', 'sound', 'particles', 'ui'] }, (gb) => {
  const LG = gb.levelgen, M = gb.motion, LW = 2.2, RL = 2.4, BASE = 4;
  const PIECES = {
    farm: [
      ['   |d:fence', 'o o|d:fence', 'LLL|d:fence', '   |d:fence x3', '*o*|d:fence', '   |d:fence', 'LLL|d:fence', '   |d:fence x2'],
      ['   |a:barn', 'o o|a:barn', 'H h|a:barn', '   |a:barn', ' B |a:barn', '   |a:barn x2', 'DDD|a:barn', '   |a:barn', '*X*|a:barn', '   |a:barn x2'],
      ['   |^3', 'o  |^3', ' o |^3', '  o|^3', '   |^2', 'e e|', '   |v3', '   |v3', ' M |v2', '   |x2'],
      ['   |l:reeds r:reeds', '_=_|void x3', '===|void', '=_=|void x2', '___|void x2', '===|void', '   |l:reeds r:reeds'],
      ['W W|d:corn', '   |d:corn x2', 'WW |d:corn', '   |d:corn x3', ' WW|d:corn', 'o  |d:corn', '   |d:corn', 'W W|d:corn', ' o |d:corn', '   |d:corn']
    ],
    station: [
      ['   |a:canopy', 'H H|a:canopy d:pump', '   |a:canopy', ' X |a:canopy d:pump', 'o o|a:canopy', '   |a:canopy', ' h |a:canopy d:pump', '   |', '*B*|', '   |x2'],
      ['   |a:wash', 'V V|a:wash', '   |a:wash', 'DDD|a:wash', '   |a:wash', ' V |a:wash', 'o o|a:wash', '   |a:wash', 'DDD|a:wash', '   |a:wash x2'],
      ['   |d:cone', '>>>|^3', '   |^3', 'o o|^3 d:cone', '   |^3', 'SSS|^2', '___|void x4', '   |v3', '   |v3 x2'],
      ['   |d:lamp', ' M |', '   |x2', 'LLL|d:cone', '   |x2', '  M|', '   |x2', 'o o|', 'HXH|', '   |x2']
    ],
    sewer: [
      ['   |a:ring', 'V V|a:ring', '   |a:ring', ' V |a:ring', '   |a:ring', 'V V|a:ring', '   |a:ring', 'o o|a:ring', '   |a:ring'],
      ['   |l:pipe r:pipe', '=_=|void x2', '===|void', '=M=|void', '===|void', '_=_|void x2', '===|void', '   |l:pipe r:pipe'],
      ['   |v3', '>>>|v3', '   |v3', 'o o|v3', 'H H|v3', '   |v3', ' o |v3', '   |v3', 'h h|v2', '   |^3 x6'],
      ['_ _|l:grate', '_o_|', '   |x2', ' _ |r:grate', ' _ |', 'o o|', '   |x2'],
      ['DDD|a:ring', '   |a:ring', 'e e|', '   |x2', 'DDD|a:ring', ' e |', '   |x2']
    ],
    hall: [
      ['   |a:bunting d:flag', 'H H|', '   |', ' V |a:bunting', '   |', 'V V|d:flag', '   |a:bunting', ' B |', '   |x2'],
      ['   |d:chairs', ' M |d:chairs', '   |d:chairs x4', 'M  |d:chairs', '   |x3', '  M|d:chairs', '   |x2'],
      ['HhH|d:banner', '   |x2', 'XHX|', '   |', ' o |d:banner', 'hBh|', '   |x2'],
      ['   |^3 d:column', 'LLL|^3', '   |^3', 'o o|^3', '   |^3 x2', 'LLL|^2', '   |a:hall', '   |a:hall', '   |v3 x5']
    ],
    dome: [
      ['   |void d:scaff', 'H H|void', '   |void', ' W |void', '   |void', 'o o|void', '_ _|void', '   |void x2'],
      ['=__|void x2', '===|void x2', '__=|void x2', '===|void x3', 'DDD|void', '===|void'],
      ['   |a:rib', '>>>|', '   |a:rib', 'e e|', '   |a:rib', ' o |a:rib', 'LLL|', '   |a:rib', '   |a:rib'],
      ['   |^3', '   |^3', 'SSS|', '___|void x4', '   |v3', '   |v3']
    ],
    pipes: [
      ['   |a:brass', 'V V|a:brass', '   |a:brass', ' V |a:brass', '   |a:brass', 'VoV|a:brass', '   |a:brass'],
      ['DDD|d:organ', '   |', ' M |d:organ', '   |x2', 'DDD|', '   |', 'M M|d:organ', '   |x2'],
      ['hhh|d:organ', '   |x2', 'BXB|', '   |x2', 'DDD|', '   |'],
      ['   |a:stage', '=_=|void a:stage', '===|void', '_=_|void', '___|void', '===|void a:stage', '   |a:stage']
    ],
    data: [
      ['   |d:rack', 'DDD|d:rack', '   |d:rack', 'H H|d:rack', '   |d:rack', ' X |d:rack', '   |d:rack x2'],
      ['WW |a:portal', '   |x2', 'V V|', '   |x2', ' WW|a:portal', '   |x2'],
      ['>>>|a:portal', '   |', ' M |', '   |', 'M M|', '   |x2', 'o o|'],
      ['=_=|void', '===|void', '_=_|void', '___|void', '===|void', '=_=|void', '   |']
    ]
  };
  const COL = {
    farm: { floor: '#7a9a4a', side: '#8a6a3a', prop: '#b05a3a', arch: '#a0402a' }, station: { floor: '#6a6e74', side: '#8a8e94', prop: '#e0a030', arch: '#c83030' },
    sewer: { floor: '#4a5a52', side: '#3a4842', prop: '#6a7a5a', arch: '#5a6a66' }, hall: { floor: '#b09070', side: '#d8c8a8', prop: '#c03850', arch: '#e0c060' },
    dome: { floor: '#9aa0a8', side: '#c8a040', prop: '#e8d040', arch: '#c8c8d0' }, pipes: { floor: '#6a4a3a', side: '#8a6a4a', prop: '#c8a050', arch: '#d0a040' },
    data: { floor: '#2a3448', side: '#1a2232', prop: '#40c0e0', arch: '#6040e0' }
  };
  const r1 = (v) => Math.round(v * 100) / 100;
  // ---- the map kind
  function lanes(R, o) {
    const theme = PIECES[o.theme] ? o.theme : R.pick(Object.keys(PIECES)), C = COL[theme], list = PIECES[theme];
    const specs = [], tag = (s) => specs.push(s), ax = o.at[0], az = o.at[1], n = o.pieces || Math.max(4, Math.round((o.size || 60) / 14));
    const rows = [];
    let y = BASE, z = az + RL, k = 0;
    const laneX = (i) => r1(ax + (1 - i) * LW);
    tag({ type: 'box', at: [ax, 0, az], size: [LW * 3 + 2, BASE, RL * 2], color: C.side });   // the start block
    const start = [ax, BASE, az];
    if (LG.has('checkpoint')) tag({ type: 'checkpoint', at: start, id: 'lanes0' });
    const order = []; for (let i = 0; i < n; i++) order.push(i === 0 ? list[0] : R.pick(list));
    order.forEach((piece, pi) => {
      if (pi && LG.has('checkpoint')) tag({ type: 'checkpoint', at: [ax, r1(y), r1(z)], id: 'lanes' + pi });
      for (const line of piece) {
        const cells = line.slice(0, 3), tags = line.slice(4).split(/\s+/).filter(Boolean);
        const rep = +((tags.find((t) => /^x\d/.test(t)) || 'x1').slice(1)), climb = tags.find((t) => /^[\^v]\d/.test(t)), voidRow = tags.includes('void');
        for (let r = 0; r < rep; r++) {
          if (climb) y = Math.max(1.2, y + (climb[0] === '^' ? 1 : -1) * Math.min(0.4, +climb.slice(1) * 0.13));
          const zc = r1(z + RL / 2), yy = r1(y);
          rows.push({ z0: z, z1: z + RL, y: yy, cells });
          for (let i = 0; i < 3; i++) {
            const ch = cells[i], x = laneX(i);
            if (ch === '_') continue;
            if (ch === '=') { tag({ type: 'box', at: [x, r1(yy - 0.25), zc], size: [0.7, 0.25, RL], color: '#a07a4a' }); continue; }
            tag({ type: 'box', at: [x, 0, zc], size: [LW, yy, RL], color: ch === '>' ? '#ffb020' : (k + i) % 2 ? C.floor : C.side });
            if (ch === 'H') tag({ type: 'box', at: [x, yy, zc], size: [1.1, 1.1, 1.1], color: '#a0703f' });
            else if (ch === 'h') tag({ type: 'box', at: [x, yy, zc], size: [1.1, 2.1, 1.1], color: '#8a5a32' });
            else if (ch === 'W') tag({ type: 'box', at: [x, yy, zc], size: [LW - 0.1, 2.6, 0.4], color: '#c83030' });
            else if (ch === 'L') tag({ type: 'box', at: [x, yy, zc], size: [LW - 0.2, 0.45, 0.25], color: '#f0f0f0' });
            else if (ch === 'D') tag({ type: 'box', at: [x, r1(yy + 1.15), zc], size: [LW, 0.5, 0.4], color: '#5a5a5a' });
            else if (ch === 'B' && LG.has('trampoline')) tag({ type: 'trampoline', at: [x, yy, zc], size: [LW - 0.4, 0.3, 1.6] });
            else if (ch === 'S' && LG.has('launchpad')) tag({ type: 'launchpad', at: [x, yy, zc], to: [x, r1(yy), r1(zc + RL * 5)] });
            else if (ch === 'X' && LG.has('trap')) tag({ type: 'trap', kind: 'shock', area: [r1(x - LW / 2 + 0.1), r1(zc - 0.9), r1(x + LW / 2 - 0.1), r1(zc + 0.9)], y: yy, every: 2.6, offset: R() * 2, damage: 15 });
            else if (ch === 'V' && LG.has('trap')) tag({ type: 'trap', kind: 'flame', area: [r1(x - 0.8), r1(zc - 0.8), r1(x + 0.8), r1(zc + 0.8)], y: yy, every: 2.2, offset: (i % 2) * 1.1, damage: 15 });
            else if (ch === 'e' && LG.has('enemy')) tag({ type: 'enemy', kind: 'grunt', at: [x, yy, zc] });
            else if ((ch === 'o' || ch === '*') && LG.has('pickup')) tag({ type: 'pickup', what: 'coin', at: [x, r1(yy + (ch === '*' ? 1.6 : 0)), zc], n: 1 });
            else if (ch === 'M' && LG.has('mover')) tag({ type: 'mover', size: [1.2, 1.2, 1.2], from: [laneX(0), yy, zc], to: [laneX(2), yy, zc], period: 3.2, wait: 0.3, color: C.prop });
          }
          // the sides: shoulders unless the row is over the void, and the dressing
          if (!voidRow) for (const s of [-1, 1]) tag({ type: 'box', at: [r1(ax + s * (LW * 1.5 + 0.6)), 0, zc], size: [1.2, r1(yy + 0.35), RL], color: C.side });
          for (const t of tags) {
            const sides = t.startsWith('d:') ? [-1, 1] : t.startsWith('l:') ? [1] : t.startsWith('r:') ? [-1] : t.startsWith('a:') && r === 0 ? [0] : [];
            if (!sides.length || (k % 2 && sides[0] !== 0)) continue;
            if (sides[0] === 0) {   // an arch over all three lanes
              for (const s of [-1, 1]) tag({ type: 'box', at: [r1(ax + s * (LW * 1.5 + 0.6)), r1(yy), zc], size: [0.6, 3.6, 0.6], color: C.arch });
              tag({ type: 'box', at: [ax, r1(yy + 3.6), zc], size: [LW * 3 + 1.8, 0.5, 0.7], color: C.arch });
            } else for (const s of sides) tag({ type: 'box', at: [r1(ax + s * (LW * 1.5 + 0.6)), r1(yy + 0.35), zc], size: [0.35, 1.4, 0.35], color: C.prop });
          }
          z += RL; k++;
        }
      }
    });
    tag({ type: 'box', at: [ax, 0, r1(z + RL)], size: [LW * 3 + 2, r1(y), RL * 2], color: '#ffb020' });   // the finish
    if (LG.has('flag')) tag({ type: 'flag', at: [ax, r1(y), r1(z + RL)] });
    tag({ type: 'runtrack', at: [ax, az], rows: rows.map((q) => [r1(q.z0), q.y, q.cells]), runner: !!o.runner, theme });
    return { specs, start, extent: [ax - 8, az - 4, ax + 8, z + 6], top: r1(y + 4), theme };
  }
  LG.addKind('lanes', lanes, 60);

  // ---- the runner
  const TR = [];   // placed tracks
  const RUN = { on: !!gb.config.runner, lane: 1, track: null, row: -1, boost: 0, lastMx: 0 };
  gb.thing('runtrack', { label: 'Run track', place: (s) => { const t = { x: s.at[0], z: s.at[s.at.length - 1], rows: s.rows.map((q) => ({ z0: q[0], y: q[1], cells: q[2] })) }; TR.push(t); if (s.runner) RUN.on = true; return t; },
    remove: (t) => { const i = TR.indexOf(t); if (i >= 0) TR.splice(i, 1); if (RUN.track === t) RUN.track = null; } });
  const onTrack = (P) => TR.find((t) => Math.abs(P.x - t.x) < LW * 1.5 + 1.4 && P.z > t.z - RL * 1.5 && P.z < t.rows[t.rows.length - 1].z0 + RL * 3);
  const rowAt = (t, z) => { let lo = 0, hi = t.rows.length - 1; if (z < t.rows[0].z0) return -1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (t.rows[m].z0 <= z) lo = m; else hi = m - 1; } return lo; };
  M.hook('speed', (c, v) => (RUN.on && c === gb.hero.hero && RUN.boost > 0 ? v * 1.5 : v));
  gb.phase('think', (dt) => {
    const h = gb.hero.hero; if (!RUN.on || !h || !h.state) return;
    const P = h.state.pos, t = onTrack(P); RUN.track = t || null; if (!t) return;
    const p = gb.input.player(0), mx = p ? p.mx : 0;
    if (Math.abs(mx) > 0.5 && Math.abs(RUN.lastMx) <= 0.5) { const nl = Math.max(0, Math.min(2, RUN.lane + Math.sign(mx)));  /* screen left is +x, lane 0 */ if (nl !== RUN.lane) { RUN.lane = nl; gb.emit('lane', nl); } }
    RUN.lastMx = mx;
    const I = h.intent, want = t.x + (1 - RUN.lane) * LW, ex = want - P.x;
    I.world = true; I.wx = Math.max(-1, Math.min(1, ex * 1.6)) * (Math.abs(ex) < 0.08 ? 0 : 1); I.wz = 1; I.sprint = true;
    RUN.row = rowAt(t, P.z);
    const R0 = t.rows[RUN.row];
    if (R0 && R0.cells[RUN.lane] === '>' && h.state.grounded && RUN.boost <= 0.2) { RUN.boost = 1.6; gb.emit('boost'); if (gb.sound) gb.sound.sfx('zip', 0.8, P); }
    RUN.boost = Math.max(0, RUN.boost - dt);
    const lowest = t.rows.reduce((m, q) => Math.min(m, q.y), 99);
    if (P.y < lowest - 2.5) { M.spawn(h); RUN.lane = 1; if (gb.ui) gb.ui.toast('Back to the checkpoint'); }   // off the track
  });
  gb.camera.focus('runner', () => {
    const h = gb.hero.hero; if (!RUN.on || !RUN.track || !h) return null;
    const P = h.state.pos; return { x: RUN.track.x + (P.x - RUN.track.x) * 0.5, y: (h.state.visY != null ? h.state.visY : P.y) + 1.4, z: P.z + 2, behind: 0, pitch: 0.32, dist: 7, follow: 10 };
  }, 8);
  return { TR, RUN, PIECES, kit: { lanesNow: () => ({ lane: RUN.lane, row: RUN.row, rows: RUN.track ? RUN.track.rows.length : 0, runner: RUN.on, boost: RUN.boost > 0 }),
    lanePieces: (th) => (PIECES[th] || []).length, laneThemes: () => Object.keys(PIECES), runnerOn: (on) => { RUN.on = on !== false; } } };
});
