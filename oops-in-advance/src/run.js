// OOPS IN ADVANCE: the runs. Two pseudo-3D acts in every episode:
//  - a RUN (camera behind Zeke, running into the screen), and
//  - a CHASE (Zeke runs toward the camera; something enormous is rolling after him).
// Zeke runs on his own. LEFT and RIGHT change lanes, JUMP jumps, THROW spins (it smashes crates and spawns),
// DOWN (or PRESS) slides. Three lanes, one row of track every 40 units. The track bends and climbs.
// Track cells:
//  ' ' floor   '_' a hole    '=' a plank (floor, over nothing)   '>' a boost strip   'S' a launch pad
//  'H' a crate (jump on it, spin it, or run into it and stumble)   'h' two crates stacked   'B' a bounce crate
//  'X' a BZZT crate (it goes off: jump over it or go round)        'W' a barrier (go round)  'L' a hurdle (jump it)
//  'D' something low overhead (slide under it)                     'V' a vent (it goes off on a timer)
//  'e' a spawn (stomp it or spin it)
// In the set pieces: 'o' a pate on the floor, '*' a pate in the air, 'M' something rolling side to side.
'use strict';
const RUNV = {
  away: { f: 200, C: 70, h: 92, back: 2.6, D: 120, K: 1.95, ahead: 30, behind: 2.6 },
  chase: { f: 240, C: 150, h: 6, front: 7.5, D: 300, K: 1.45, ahead: 7.3, behind: 15 },
};
const LANE = 60, ROW = 40, RUN_ITEMS = ['pate', 'J', 'note'], RTHEMES = ['farm', 'gas', 'sewer', 'hall', 'dome', 'pipes', 'data'];
const CRATE_N = { H: 1, h: 2, B: 1 };
function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------- the set pieces: every episode's run goes through its own places ----------
// A line is three cells, then '|' and tags: xN repeat the row, ^N / vN climb or drop N a row, cN bend the track
// (stays for the piece), void (nothing either side: a drop, a river, the sky), a:kind an arch over the track,
// d:kind scenery both sides, l:kind / r:kind one side.
const PIECES = {
  farm: [
    ['   |c0.8 d:fence', 'o o|d:fence', 'LLL|d:fence', '   |d:fence x3', '*o*|d:fence', '   |d:fence', 'LLL|d:fence', '   |d:fence x2'], // the fence line
    ['   |a:barnface', '   |a:barn', 'o o|a:barn', 'H h|a:barn', '   |a:barn', ' B |a:barn', '   |a:barn x2', 'DDD|a:barn', '   |a:barn', '*X*|a:barn', '   |a:barnface x2'], // through the barn
    ['   |^5 r:windmill', 'o  |^5', ' o |^5', '  o|^5 l:scare', '   |^3', 'e e|', '   |v3', '   |v5 r:windmill', ' M |v5', '   |v5', '   |v5'], // windmill hill
    ['   |l:reeds r:reeds', '_=_|void x3', '===|void', '=_=|void x2', '___|void x2', '===|void', '   |l:reeds r:reeds'], // the creek
    ['   |d:fence', ' M |d:fence', '   |d:fence x2', 'H H|d:fence', '   |d:fence x2', 'M  |', '   |x2', 'o o|', 'XoX|', '   |x2'], // the tractor lane
    ['W W|c-0.8 d:corn', '   |d:corn x2', 'WW |d:corn', '   |d:corn x3', ' WW|d:corn', 'o  |d:corn', '   |d:corn', 'W W|d:corn', ' o |d:corn', '   |d:corn'], // the corn maze
  ],
  gas: [
    ['   |a:canopy', 'H H|a:canopy d:pump', '   |a:canopy', ' X |a:canopy d:pump', 'o o|a:canopy', '   |a:canopy', ' h |a:canopy d:pump', '   |', '*B*|', '   |x2'], // the forecourt
    ['   |a:washface', 'V V|a:wash', '   |a:wash', 'DDD|a:wash', '   |a:wash', ' V |a:wash', 'o o|a:wash', '   |a:wash', 'DDD|a:wash', '   |a:washface x2'], // the car wash
    ['   |c1 d:cone', '>>>|^4', '   |^4', 'o o|^4 d:cone', '   |^4', 'SSS|^2', '___|v4 void x4', '   |v2', '   |c0 x2'], // the on-ramp
    ['   |d:lamp', ' M |', '   |x2', 'LLL|d:cone', '   |x2', '  M|', '   |x2', 'o o|', 'HXH|', '   |x2'], // the shoulder
    ['   |a:price', 'W W|', '   |x2', 'WW |d:cone', '   |x3', ' WW|', '   |x2'], // under the price sign
  ],
  sewer: [
    ['   |a:ring', 'V V|a:ring', '   |a:ring', ' V |a:ring', '   |a:ring', 'V V|a:ring', '   |a:ring', 'o o|a:ring', '   |a:ring'], // the tunnel
    ['   |l:pipe r:pipe', '=_=|void x2', '===|void', '=M=|void', '===|void', '_=_|void x2', '===|void', '   |l:pipe r:pipe'], // the sludge river
    ['   |c-1.4 v4', '>>>|v4', '   |v4', 'o o|v4', 'H H|v4', '   |v4', ' o |v4 c1.4', '   |v4', 'h h|v2', '   |^6 x6', '   |c0'], // the pipe slide
    ['_ _|l:grate', '_o_|', '   |x2', ' _ |r:grate', ' _ |', 'o o|', '   |x2'], // the grates
    ['DDD|a:ring', '   |a:ring', 'e e|', '   |x2', 'DDD|a:ring', ' e |', '   |x2'], // the overflow
  ],
  hall: [
    ['   |a:bunting d:flag', 'H H|', '   |', ' V |a:bunting', '   |', 'V V|d:flag', '   |a:bunting', ' B |', '   |x2'], // the parade
    ['   |d:chairs', ' M |d:chairs', '   |d:chairs x4', 'M  |d:chairs', '   |x3', '  M|d:chairs', '   |x2'], // the podium float
    ['HhH|d:banner', '   |x2', 'XHX|', '   |', ' o |d:banner', 'hBh|', '   |x2'], // the recount
    ['   |^8 d:column', 'LLL|^8', '   |^8', 'o o|^8', '   |^8 x2', 'LLL|^4', '   |a:hallfront', '   |a:hallfront', '   |v8 x5'], // the grand stair
    ['DDD|a:balloon', '   |a:balloon', ' o |a:balloon', 'W W|a:balloon', '   |a:balloon', 'DDD|a:balloon', '   |x2'], // the balloon arch
  ],
  dome: [
    ['   |void d:scaff', 'H H|void', '   |void', ' W |void', '   |void', 'o o|void', '_ _|void', '   |void x2'], // the rim
    ['=__|void x2', '===|void x2', '__=|void x2', '===|void x3', 'DDD|void', '===|void'], // the scaffold
    ['   |a:rib c1.4', '>>>|', '   |a:rib', 'e e|', '   |a:rib', ' o |a:rib c-1.4', 'LLL|', '   |a:rib', '   |a:rib c0'], // under the ribs
    ['h h|d:tempsign', '   |', ' X |', '   |x2', 'BHB|d:tempsign', '   |x2'], // TEMPORARY
    ['   |^6', '   |^6', 'SSS|', '___|void x4', '   |v6', '   |v6'], // the crack
  ],
  pipes: [
    ['   |a:brass', 'V V|a:brass', '   |a:brass', ' V |a:brass', '   |a:brass', 'VoV|a:brass', '   |a:brass'], // the bass pipe
    ['DDD|d:organ', '   |', ' M |d:organ', '   |x2', 'DDD|', '   |', 'M M|d:organ', '   |x2'], // the valve room
    ['   |v6 c-1.2', 'o o|v6', '   |v6', 'H H|v6', '   |v6 c1.2', ' X |v6', '   |v6', '>>>|v6', '   |v6 c0'], // the descent
    ['hhh|d:organ', '   |x2', 'BXB|', '   |x2', 'DDD|', '   |'], // the organ loft
    ['   |a:stage', '=_=|void a:stage', '===|void', '_=_|void', '___|void', '===|void a:stage', '   |a:stage'], // the stage
  ],
  data: [
    ['   |d:rack', 'DDD|d:rack', '   |d:rack', 'H H|d:rack', '   |d:rack', ' X |d:rack', '   |d:rack x2'], // the server aisle
    ['WW |a:portal', '   |x2', 'V V|', '   |x2', ' WW|a:portal', '   |x2'], // the firewall
    ['>>>|a:portal', '   |', ' M |', '   |', 'M M|', '   |x2', 'o o|'], // the packet bus
    ['=_=|void', '===|void', '_=_|void', '___|void', '===|void', '=_=|void', '   |'], // the progress bridge
    ['XhX|d:rack', '   |x2', 'hXh|', '   |x2', 'XBX|d:rack', '   |x2'], // the crash
  ],
};
// the scenery that just stands about, per world
const RUN_AMB = {
  farm: ['tree', 'silo', 'scare', 'hay', 'barn', 'corn', 'tree'], gas: ['pump', 'cone', 'sign', 'car', 'cone'],
  sewer: ['pipe', 'grate', 'valve', 'pipe'], hall: ['flag', 'banner', 'chairs', 'column'],
  dome: ['scaff', 'tempsign', 'light', 'scaff'], pipes: ['organ', 'valve', 'gauge', 'pipe'], data: ['rack', 'cable', 'rack', 'light'],
};
const RUN_TUBE = { sewer: 'ring', pipes: 'brass', data: 'portal' }; // the worlds that are tunnels

// ---------- building a track ----------
// spec: { mode, ep, len, seed, speed, threat, notes: [3 texts], beats: [{ at: 0..1, lines: [[who, text], ...] }], J, N, CK }
function runAct(spec) {
  const R = rng(spec.seed), rows = [], ents = [], cks = [], deco = [], movers = [], slope = [], cur = [], edge = [], chase = spec.mode === 'chase';
  const th = RTHEMES[spec.ep] || spec.theme || 'farm'; let id = 0, curNow = 0;
  const row = (s, o = {}) => { rows.push(s.split('')); slope.push(o.sl || 0); cur.push(o.cu !== undefined ? o.cu : curNow); edge.push(o.v ? 1 : 0); };
  const it = (t, lane, z, h = 0, o = {}) => ents.push(Object.assign({ t, lane, z, h, id: id++, x: 0, y: 0 }, o));
  const lane = () => Math.floor(R() * 3) - 1;
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const str = f => [-1, 0, 1].map(f).join(''); // a row from a function of the lane
  let trail = lane();
  const open = n => {
    const hill = n >= 5 && R() < 0.3 ? (R() < 0.5 ? 3 : -3) : 0, bend = n >= 4 && R() < 0.35 ? (R() < 0.5 ? -1 : 1) * (0.5 + R() * 0.7) : 0;
    for (let i = 0; i < n; i++) { row('   ', { sl: hill * (i < n / 2 ? 1 : -1), cu: bend }); if (i % 2 === 1) it('pate', trail, rows.length - 0.5); }
    if (R() < 0.35) trail = Math.max(-1, Math.min(1, trail + (R() < 0.5 ? -1 : 1)));
  };
  // a set piece from its lines
  const piece = lines => {
    for (const ln of lines) {
      const cells = ln.slice(0, 3), tags = (ln.split('|')[1] || '').trim().split(/\s+/).filter(Boolean);
      let n = 1; const o = {}, dk = [];
      for (const t of tags) {
        if (t === 'void') o.v = 1;
        else if (/^x\d+$/.test(t)) n = +t.slice(1);
        else if (/^\^[\d.]+$/.test(t)) o.sl = +t.slice(1);
        else if (/^v[\d.]+$/.test(t)) o.sl = -t.slice(1);
        else if (/^c-?[\d.]+$/.test(t)) curNow = +t.slice(1);
        else if (t.includes(':')) dk.push(t.split(':'));
      }
      for (let k = 0; k < n; k++) {
        const z = rows.length;
        row([...cells].map((ch, i) => {
          const l = i - 1;
          if (ch === 'o') { it('pate', l, z + 0.5); return ' '; }
          if (ch === '*') { it('pate', l, z + 0.5, 32); return ' '; }
          if (ch === 'M') { movers.push({ z: z + 0.5, base: l, w: 0.03 + R() * 0.012, ph: R() * 6.28, id: movers.length }); return ' '; }
          return ch;
        }).join(''), o);
        for (const [w, kd] of dk) {
          if (w === 'a') deco.push({ z, k: kd, side: 0 });
          else for (const sd of w === 'd' ? [-1, 1] : w === 'l' ? [-1] : [1]) deco.push({ z, k: kd, side: sd, off: 10 });
        }
      }
    }
    curNow = 0;
  };
  const P = {
    gap(n) { const z = rows.length; for (let i = 0; i < n; i++) row('___'); for (let i = 0; i < n + 1; i++) it('pate', trail, z - 0.5 + i, 22 + 8 * Math.sin(i / n * Math.PI)); },
    holes(n) { const s = lane(); for (let i = 0; i < n; i++) row(str(l => l === s ? ' ' : '_')); it('pate', s, rows.length - n + 0.5); trail = s; },
    hole1(n) { const h = lane(); for (let i = 0; i < n; i++) row(str(l => l === h ? '_' : ' ')); },
    crates() { const n = chase ? 1 : 1 + (R() < 0.5 ? 1 : 0), ls = shuf([-1, 0, 1]).slice(0, n); row(str(l => ls.includes(l) ? (R() < 0.25 ? 'h' : 'H') : ' ')); for (const l of ls) it('pate', l, rows.length - 0.5, 30); },
    wall() { const f = lane(); row(str(l => l === f ? ' ' : 'W')); it('pate', f, rows.length - 0.5); trail = f; },
    hurdle() { row('LLL'); it('pate', trail, rows.length - 0.5, 26); },
    foes() { const n = chase ? 1 : 1 + (R() < 0.4 ? 1 : 0), ls = shuf([-1, 0, 1]).slice(0, n); row(str(l => ls.includes(l) ? 'e' : ' ')); },
    zig() { let f = lane(); for (let k = 0; k < 3; k++) { row(str(l => l === f ? ' ' : 'W')); it('pate', f, rows.length - 0.5); row('   '); row('   '); row('   '); f = f === 0 ? (R() < 0.5 ? -1 : 1) : 0; } },
    spring() { row('SSS'); const n = chase ? 3 : 4, z = rows.length; for (let i = 0; i < n; i++) row('___'); for (let i = 0; i <= n; i++) it('pate', 0, z + i - 0.2, 40 + 30 * Math.sin((i + 0.5) / (n + 1) * Math.PI)); },
    mix() { const f = lane(), c = lane(); row(str(l => l === f ? ' ' : 'W')); row('   '); row(str(l => l === c ? 'H' : ' ')); it('pate', c, rows.length - 0.5, 30); },
    bounce() { const b = lane(); row(str(l => l === b ? 'B' : ' ')); for (let i = 1; i <= 3; i++) it('pate', b, rows.length - 0.5 + i * 0.7, 30 + i * 14); row('   '); row('   '); },
    bzzt() { const x = lane(); row(str(l => l === x ? 'X' : (R() < 0.5 ? 'H' : ' '))); },
    duck() { row(R() < 0.6 ? 'DDD' : str(l => l === trail ? 'D' : 'W')); it('pate', trail, rows.length + 0.5); row('   '); },
    vent() { const s = lane(); row(str(l => l === s ? ' ' : 'V')); trail = s; },
    mover() { const z = rows.length; row('   '); movers.push({ z: z + 0.5, base: lane(), w: 0.03 + R() * 0.012, ph: R() * 6.28, id: movers.length }); row('   '); },
    boost() { row('>>>'); for (let i = 0; i < 4; i++) it('pate', trail, rows.length + i * 0.8 + 0.5); },
  };
  // the special rows: J tokens over a hole (jump for them), notes behind a barrier (pick the right lane)
  const jRow = () => { const n = chase ? 1 : 2, z = rows.length; for (let i = 0; i < n; i++) row('___'); it('J', 0, z + n / 2, 26); it('pate', -1, z + 0.4, 22); it('pate', 1, z + 0.4, 22); };
  const noteRow = t => { const f = lane(); row(str(l => l === f ? ' ' : 'W')); it('note', f, rows.length - 0.5, 0, { text: t }); };
  const ck = () => { cks.push(rows.length); deco.push({ z: rows.length, k: 'ck', side: 0 }); row('   '); row('   '); };
  const sp = () => (chase ? 6 : 5) + Math.floor(R() * 3);
  const pool = chase
    ? [['hurdle', 0], ['gap', 0, 1], ['hole1', 0, 2], ['crates', 0], ['wall', 0], ['foes', 0.15], ['bounce', 0.1], ['duck', 0.2], ['holes', 0.3, 1], ['vent', 0.3], ['gap', 0.45, 2], ['spring', 0.35], ['mover', 0.4], ['boost', 0.2], ['mix', 0.55], ['bzzt', 0.5]]
    : [['hurdle', 0], ['gap', 0, 2], ['holes', 0, 2], ['crates', 0], ['foes', 0], ['bounce', 0], ['wall', 0.1], ['duck', 0.1], ['hole1', 0.1, 3], ['zig', 0.35], ['spring', 0.25], ['vent', 0.25], ['mover', 0.3], ['boost', 0.15], ['mix', 0.45], ['bzzt', 0.4], ['holes', 0.5, 3]];
  const J = (spec.J || [0.22, 0.5, 0.8]).slice(), N = (spec.N || [0.12, 0.4, 0.66]).slice(), CK = (spec.CK || [0.34, 0.67]).slice();
  const notes = (spec.notes || []).slice();
  let deck = [];
  open(10);
  while (rows.length < spec.len - 14) {
    const f = rows.length / spec.len;
    if (J.length && f >= J[0]) { J.shift(); jRow(); }
    else if (N.length && f >= N[0]) { N.shift(); noteRow(notes.shift()); }
    else if (CK.length && f >= CK[0]) { CK.shift(); ck(); }
    else if (R() < 0.55) { if (!deck.length) deck = shuf(PIECES[th]); piece(deck.pop()); }
    else { const ok = pool.filter(q => q[1] <= f), q = ok[Math.floor(R() * ok.length)]; P[q[0]](q[2]); }
    open(sp());
  }
  open(14);
  // the ground, the bends, the scenery
  const hgt = [0], dx = [0], bx = [0];
  for (let z = 0; z < rows.length; z++) { hgt.push(hgt[z] + slope[z]); dx.push(dx[z] + cur[z]); bx.push(bx[z] + dx[z]); }
  const amb = RUN_AMB[th], used = {};
  for (const d of deco) if (d.side) used[d.z + ':' + d.side] = 1;
  for (let z = 0; z < rows.length; z++) {
    if (edge[z]) continue;
    if (RUN_TUBE[th] && z % 6 === 3 && !deco.some(d => d.z === z && !d.side)) deco.push({ z, k: RUN_TUBE[th], side: 0 });
    for (const sd of [-1, 1]) {
      if (used[z + ':' + sd]) continue;
      if (z % 3 === 0) deco.push({ z, k: 'post', side: sd, off: 0 });
      else if (R() < 0.16) deco.push({ z, k: amb[Math.floor(R() * amb.length)], side: sd, off: 20 + R() * 60 });
    }
  }
  if (typeof EXTRA !== 'undefined' && EXTRA[spec.ep]) { // the town turns out to watch
    const who = EXTRA[spec.ep].map(d => d.who); let k = 0;
    for (let z = 22; z < rows.length - 12; z += 34) {
      const sd = k % 2 ? 1 : -1; if (edge[z] || edge[z + 1]) continue;
      for (let i = deco.length - 1; i >= 0; i--) if (deco[i].z === z && deco[i].side === sd) deco.splice(i, 1);
      deco.push({ z, k: 'cast', side: sd, off: 26, who: who[k % who.length], n: k }); k++;
    }
  }
  let crates = 0; for (const rw of rows) for (const c of rw) crates += CRATE_N[c] || 0;
  // a stand-in grid so the side-on code always has a map; the run itself lives in L.run
  const m = mapMaker(40); m.ground(0, 39);
  const L = m.L; L.arena = null; L.ents = ents; L.run = Object.assign({ rows, cks, deco, movers, hgt, bx, dx, edge, crates, theme: th }, spec);
  return L;
}

// ---------- the track's shape: how high, how far over ----------
function runAt(arr, z) { const n = arr.length - 1; if (z <= 0) return arr[0]; if (z >= n) return arr[n]; const i = Math.floor(z), f = z - i; return arr[i] + (arr[i + 1] - arr[i]) * f; }
const runH = z => runAt(G.run.S.hgt, z);
const runBX = z => runAt(G.run.S.bx, z), runDX = z => runAt(G.run.S.dx, z);
function runMoverLane(m, t) { const s = Math.sin(t * m.w + m.ph); return m.base === 0 ? s : m.base * (0.5 + 0.5 * s); }

// ---------- playing a run ----------
function runInit() {
  const S = G.L.run, ck = G.runCk || 0;
  // crates stay broken once you're past a checkpoint; the ones after it come back
  if (!ck || !G.runBroke) G.runBroke = {};
  for (const k in G.runBroke) if (+k.split(':')[0] >= ck) delete G.runBroke[k];
  const rows = S.rows.map(r => r.slice());
  for (const k in G.runBroke) { const [i, l] = k.split(':').map(Number), c = rows[i][l + 1], n = G.runBroke[k]; if (n >= (CRATE_N[c] || 1)) rows[i][l + 1] = ' '; else if (c === 'h') rows[i][l + 1] = 'H'; }
  G.run = {
    S, mode: S.mode, rows, z: ck, lane: 0, tl: 0, y: 0, vy: 0, ground: 1, stum: 0, gap: 4.5,
    items: G.L.ents.filter(d => RUN_ITEMS.includes(d.t) && !G.got[gkey(G.act, d.id)]).map(d => Object.assign({}, d)),
    movers: (S.movers || []).map(m => Object.assign({}, m)),
    key: '', fall: 0, ph: 0, buf: 0, rep: 0, t: 0, spd: S.speed * (modIs('fast') ? 1.15 : 1), spin: 0, spinCd: 0, slide: 0, sbuf: 0, boost: 0, hkey: '', bnc: {}, end: 0, bgx: 0,
    cam: { z: ck, x: 0, y: runAtS(S.hgt, ck), f: 1, roll: 0, back: 0, lift: 0, dip: 0 },
  };
}
function runAtS(arr, z) { return arr[Math.max(0, Math.min(arr.length - 1, Math.floor(z)))] || 0; }
function runCell(i, l) { const r = G.run.rows[i]; return r ? r[l + 1] : ' '; }
function runStumble() { const r = G.run; r.stum = 32; r.slide = 0; G.shake = 3; sfx.hurt(); rumble(0.4, 0.3, 120); }
function runHurt(cause) {
  const p = G.p, r = G.run; if (p.inv > 0 || p.dead) return;
  if (p.min > 0 && !p.cool) { // Mort's minute: back a little way
    p.min = 0; p.inv = 110; G.flash = 10; r.z = Math.max(G.runCk || 0, r.z - 7); r.gap = Math.max(r.gap, 3.5); r.key = '';
    tone(900, 0.5, { to: 200, type: 'triangle', vol: 0.1 }); say('mort', "That'll be a minute. Ten bucks."); return;
  }
  hurt(cause);
}
const runCrates = () => { let n = 0; for (const k in G.runBroke) n += G.runBroke[k]; return n; };
function runBits(i, l, c, n) { // crate splinters, in screen space
  const q = runProj(l * LANE, 12, i + 0.5), lk = RUNLOOK[G.run.S.theme]; if (!q) return;
  const col = c === 'X' ? '#d83838' : c === 'B' ? '#58a8e8' : lk.crate[0];
  for (let k = 0; k < n; k++) part(q.x, q.y - 10 * q.s, { k: 'paper', vx: rand(-3.5, 3.5), vy: rand(-5, -1.5), life: 45, max: 45, c: k % 3 ? col : '#fffaf0', vr: rand(-0.4, 0.4), r: rand(2, 4) * Math.min(1.6, q.k) });
}
function runSmash(i, l, all) { // a crate breaks: one layer, or the lot
  const r = G.run, c = runCell(i, l), key = i + ':' + l, B = G.runBroke;
  if (!CRATE_N[c]) return;
  const n = c === 'h' && !all ? 1 : c === 'B' ? 1 : CRATE_N[c];
  B[key] = (B[key] || 0) + n;
  r.rows[i][l + 1] = c === 'h' && !all ? 'H' : ' ';
  const pay = c === 'B' ? Math.max(1, 5 - (r.bnc[key] || 0)) : 2 * n;
  addPate(pay); sfx.splat(); runBits(i, l, c, 8 + n * 4);
  word(pick(['SMASH!', 'CRUNCH!', 'KRAK!']), VW / 2, 140, '#ffd23a');
  if (runCrates() === r.S.crates) { word('EVERY CRATE!', VW / 2, 100, '#ff5050'); sfx.win(); }
}
function runBoom(i, l) { // a BZZT crate goes off
  const r = G.run; r.rows[i][l + 1] = ' '; runBits(i, l, 'X', 16);
  G.flash = 12; G.shake = 8; sfx.boom(); sfx.bzzt(); rumble(1, 0.8, 300); word('BZZT!', VW / 2, 130, '#ff5050');
  runHurt('spawn'); runStumble();
}
function runHit(i, l) { // entering a cell
  const r = G.run, c = runCell(i, l), up = r.vy > 0, fall = !up && r.y > 3;
  if (c === 'S' && r.ground) { r.vy = 5.6; r.ground = 0; r.slide = 0; sfx.boing(); r.cam.f = 0.86; }
  else if (c === '>') { if (r.y < 10) { r.boost = 80; sfx.power(); word('ZOOM!', VW / 2, 150, '#58d8b0'); } }
  else if (c === 'H' || c === 'h') {
    if (r.y >= (c === 'h' ? 40 : 20) || (up && r.y > 8)) return;
    if (r.spin) { runSmash(i, l, 1); return; }
    runSmash(i, l, 0);
    if (fall) { r.vy = 3.2; r.ground = 0; } else runStumble();
  } else if (c === 'B') {
    if (r.y >= 26 || (up && r.y > 8)) return;
    if (r.spin) { runSmash(i, l, 1); return; }
    if (fall) { // a bounce crate: the higher the better, five times
      const key = i + ':' + l; r.bnc[key] = (r.bnc[key] || 0) + 1; r.vy = 4.8; r.ground = 0; addPate(1); sfx.boing(); r.key = '';
      if (r.bnc[key] >= 5) runSmash(i, l, 1); else word('BOING!', VW / 2, 150, '#58a8e8');
    } else runStumble();
  } else if (c === 'X') { if (r.y < 20) runBoom(i, l); }
  else if (c === 'W') { if (r.y < 60) { runHurt('spawn'); runStumble(); } }
  else if (c === 'L') { if (r.y < 12) { runHurt('spawn'); runStumble(); } }
  else if (c === 'e') {
    if (r.spin && r.y < 30) { runKillSpawn(i, l, 'BONK!'); return; }
    r.rows[i][l + 1] = ' ';
    if (fall) { r.vy = 3.4; r.ground = 0; sfx.stomp(); addPate(1); word('POW!', VW / 2, 150, '#ffd23a'); G.combo = (G.combo || 0) + 1; }
    else runHurt('spawn');
  }
}
function runKillSpawn(i, l, w) { const r = G.run; r.rows[i][l + 1] = ' '; sfx.stomp(); addPate(1); word(w, VW / 2, 150, '#ffd23a'); runBits(i, l, 'e', 6); }
const ventOn = (z, t) => ((t + z * 23) % 130) < 50;
function runCam(r) { // the camera: follows his lane and the ground, leans into bends, cranes in at the start and up at the end
  const c = r.cam, away = r.mode === 'away';
  if (!r.end) c.z = r.z;
  const k = away ? Math.max(0, 1 - r.t / 75) : Math.max(0, 1 - r.t / 95), e = k * k * (3 - 2 * k);
  c.x += (r.lane * LANE * (away ? 0.42 : 0.3) - c.x) * 0.1;
  c.y += (runH(c.z) + (away ? Math.max(0, r.y) * 0.3 : 0) - c.y) * 0.14;
  c.back = e * (away ? 5 : 6); c.lift = e * (away ? 110 : 80) + (r.end ? Math.min(70, r.end * 1.1) : 0) - c.dip;
  let ft = 1; if (r.boost > 0) ft = 0.84; else if (!away && r.gap < 2.2) ft = 1.07; else if (r.slide) ft = 0.95;
  c.f += (ft - c.f) * 0.07; c.dip *= 0.84;
  const bend = (runDX(c.z + 6) - runDX(c.z)) * 0.012;
  c.roll += ((r.lane - r.tl) * 0.045 + (away ? -bend : bend) - c.roll) * 0.1;
  r.bgx += (runDX(c.z + 1) - runDX(c.z)) * r.spd * 30;
}
function upRun() {
  if (hit.start) { pauseGame(); return; }
  const r = G.run, S = r.S, p = G.p; r.t++; G.stT++; upVolt();
  if (p.inv > 0) p.inv--; p.x = VW / 2; p.y = 200; p.safe = { x: p.x, y: p.y };
  runCam(r);
  if (p.dead) { p.dead++; if (r.fall) { r.vy -= 0.3; r.y += r.vy; } if (p.dead > 75) afterDeath(); upFx(); return; }
  if (r.end) { // past the gate: the camera holds and lets him go
    r.end++; r.z += r.spd; r.ph += r.spd * 2.4; r.spin = 0; r.slide = 0;
    if (r.end > 85) { G.runCk = 0; if (G.L.segs && G.seg < G.L.segs.length - 1) startTurn(G.seg + 1); else finishAct(); return; }
    upFx(); return;
  }
  // speed, and the thing behind you
  let v = r.spd * (r.stum > 0 ? 0.35 : r.boost > 0 ? 1.45 : r.slide ? 1.08 : 1); if (r.stum > 0) r.stum--; if (r.boost > 0) r.boost--;
  if (r.mode === 'chase') {
    if (r.t < 90) v = 0, r.gap = 4.5; // a beat to see what's coming
    else {
      if (!r.stum && r.gap < 4.5) v = Math.max(v, r.spd * 1.05);
      r.gap = Math.min(r.boost ? 7 : 5.5, r.gap + v - r.spd);
      if (r.gap < 2.2 && T % 24 === 0) { G.shake = Math.max(G.shake, 2); sfx.stomp(); rumble(0.5, 0.2, 90); }
      if (r.gap <= 0.35 && !r.fall) {
        if (p.min > 0) runHurt('chase');
        else { die('chase'); r.vy = 0; return; }
      }
    }
  }
  // steering: tap for one lane, hold to keep going
  if (hit.left) { r.tl = Math.max(-1, r.tl - 1); r.rep = 0; } if (hit.right) { r.tl = Math.min(1, r.tl + 1); r.rep = 0; }
  if (held.left || held.right) { if (++r.rep > 16) { r.rep = 8; r.tl = clamp(r.tl + (held.left ? -1 : 1), -1, 1); } } else r.rep = 0;
  r.lane += clamp(r.tl - r.lane, -0.17, 0.17);
  if (hit.jump) r.buf = 8;
  if (r.ground && r.buf > 0 && !r.fall) { r.vy = 3.6; r.ground = 0; r.buf = 0; r.slide = 0; sfx.jump(); }
  if (r.buf) r.buf--;
  // the spin, and the slide
  if (r.spinCd > 0) r.spinCd--;
  if (hit.throw && !r.spinCd && !r.fall) { r.spin = 24; r.spinCd = 32; sfx.throw(); tone(300, 0.25, { to: 900, vol: 0.05, type: 'triangle' }); }
  if (hit.down || hit.btn) r.sbuf = 20; if (r.sbuf) r.sbuf--; // pressed a little before landing still counts
  if (r.sbuf && r.ground && !r.fall && !r.slide && !r.stum) { r.slide = 34; r.sbuf = 0; sfx.swim(); }
  if (r.slide > 0) { r.slide--; if (T % 3 === 0) { const q = runProj(r.lane * LANE, 0, r.z); if (q) part(q.x + rand(-6, 6), q.y, { k: 'dust', vx: rand(-1, 1), vy: rand(-1.4, -0.3), life: 22, max: 22, r: 3, c: 'rgba(255,250,236,.7)' }); } }
  if (!r.ground) {
    r.vy -= r.fall ? 0.3 : modIs('floaty') ? 0.145 : 0.19; r.y += r.vy;
    if (r.y <= 0 && !r.fall) { if (r.vy < -3) r.cam.dip = Math.min(10, -r.vy * 2); r.y = 0; r.vy = 0; r.ground = 1; G.combo = 0; }
  }
  r.z += r.fall ? v * 0.3 : v; r.ph += v * 2.4;
  const i = Math.floor(r.z), l = Math.round(r.lane), key = i + ':' + l, fz = r.z - i;
  if (key !== r.key) { r.key = key; runHit(i, l); if (p.dead) return; }
  if (r.spin > 0) { // the spin reaches a little way ahead
    r.spin--;
    for (const ii of [i, Math.floor(r.z + 0.8)]) { const c = runCell(ii, l); if (r.y < 30) { if (CRATE_N[c]) runSmash(ii, l, 1); else if (c === 'e') runKillSpawn(ii, l, 'BONK!'); else if (c === 'X' && ii !== i) runBoom(ii, l); } }
  }
  // the things that hurt while you're in them
  const c0 = runCell(i, l), hk = key;
  if (c0 === 'D' && fz > 0.3 && fz < 0.75 && r.hkey !== hk && !(r.slide && r.y < 6)) { r.hkey = hk; runHurt('spawn'); runStumble(); }
  if (c0 === 'V' && fz > 0.25 && fz < 0.8 && r.y < 28 && ventOn(i, r.t) && r.hkey !== hk) { r.hkey = hk; runHurt(EP().hazard); runStumble(); }
  for (const m of r.movers) {
    if (m.dead) { m.ko++; continue; }
    if (Math.abs(m.z - r.z) > 1) continue;
    const ml = runMoverLane(m, r.t);
    if (r.spin && Math.abs(m.z - r.z) < 0.9 && Math.abs(ml - r.lane) < 0.75 && r.y < 30) { m.dead = 1; m.ko = 0; m.kl = ml; addPate(2); sfx.stomp(); word('WHACK!', VW / 2, 140, '#ffd23a'); G.shake = 3; continue; }
    if (Math.abs(m.z - r.z) < 0.4 && Math.abs(ml - r.lane) < 0.45 && r.y < 18) { runHurt('spawn'); runStumble(); }
  }
  if (r.ground && runCell(i, l) === '_' && !r.fall) { r.fall = 1; r.ground = 0; r.vy = 0; r.slide = 0; }
  if (r.fall && r.y < -40) { die(EP().hazard); return; }
  // things to pick up
  for (const e of r.items) if (!e.dead && Math.abs(e.z - r.z) < 0.5 && e.lane === l && Math.abs(e.h - r.y) < 18) { const q = runProj(e.lane * LANE, e.h, e.z); e.x = q ? q.x : VW / 2; e.y = q ? q.y : 150; collect(e); }
  r.items = r.items.filter(e => !e.dead);
  // checkpoints and story beats
  for (const c of S.cks) if (r.z > c + 0.5 && (G.runCk || 0) < c) { G.runCk = c; sfx.stamp(); word(EP().stamp || 'FILED!', VW / 2, 110, '#ff5050'); confetti(VW / 2, 120, 6); if (!G.seen.check) { G.seen.check = 1; say(EP().check[0], EP().check[1]); } }
  (S.beats || []).forEach((b, k) => { if (r.z >= b.at * r.rows.length && !G.seen['rb' + G.act + k]) { G.seen['rb' + G.act + k] = 1; for (const [w, t] of b.lines) say(w, t); } });
  // the how-to, once per save file (the control strip says it all the time anyway)
  const tips = SAVE.tips || (SAVE.tips = {});
  if (!tips.run && r.t === 20) { tips.run = 1; writeSave(); G.hint = 360; G.hint2 = 0; }
  else if (!tips.run2 && r.t === 400) { tips.run2 = 1; writeSave(); G.hint = 300; G.hint2 = 1; }
  if (G.bonusWait && --G.bonusWait === 0) startBonus();
  if (G.hint) G.hint--;
  if (r.z >= r.rows.length - 4) runEnd();
  upFx();
}
function runEnd() { // through the gate: count the crates
  const r = G.run, got = runCrates(), all = r.S.crates;
  r.end = 1; sfx.win(); confetti(VW / 2, 90, 14);
  if (all) {
    word(`CRATES ${got}/${all}`, VW / 2, 70, got === all ? '#ffd23a' : '#fffaf0');
    const k = gkey(G.act, 'box' + (G.seg || 0));
    if (got === all && !G.got[k]) { G.got[k] = 1; G.lives++; sfx.oneup(); word('EVERY CRATE! ONE UP!', VW / 2, 92, '#ff5050'); say('vern', pick(['Every crate. Five stars. I have never said five stars. Do not tell anyone.', 'All of them. I am charging you for all of them. Worth it.'])); }
  }
}

// ---------- drawing a run ----------
function runProj(X, Y, Z) {
  const r = G.run, M = RUNV[r.mode], c = r.cam, away = r.mode === 'away';
  const d = (away ? Z - (c.z - M.back - c.back) : (c.z + M.front + c.back) - Z) * ROW;
  if (d < 12) return null;
  const Xw = X + runBX(Z) - runBX(c.z) - runDX(c.z) * (Z - c.z) - c.x, Yw = Y + runH(Z) - c.y;
  const s = M.f * c.f / d; return { x: VW / 2 + Xw * s, y: M.h + (M.C + c.lift - Yw) * s, s, k: M.D / d * M.K * c.f, d };
}
// per world: crate colour and label, barrier, side posts, hole, verge, the thing overhead, what rolls about, what the vents give off, what's off the edge
const RUNLOOK = {
  farm: { crate: ['#e2b85a', 'HAY'], wall: '#c84a3a', post: '#8a5a32', hole: '#4a3220', side: '#6cbf4a', duck: ['#f4f0e8', 'LAUNDRY'], mover: ['wheel', '#8a5a32', ''], vent: '#9ad8ff', void: '#3a6a9a' },
  gas: { crate: ['#3a3a44', 'TIRES'], wall: '#e8c040', post: '#8a8a96', hole: '#2a2030', side: '#8a8a96', duck: ['#e8c040', 'CLEARANCE 6FT'], mover: ['wheel', '#2a2a30', ''], vent: '#9ad8ff', void: '#1a1424' },
  sewer: { crate: ['#6a8a5a', 'DD'], wall: '#8a6a3a', post: '#5a6a50', hole: '#4a5a2a', side: '#7a9a5a', duck: ['#6a7a6a', 'MAIN LINE'], mover: ['box', '#8a6a3a', 'BARREL'], vent: '#a8c870', void: '#5a6a2a' },
  hall: { crate: ['#f4f0e8', 'VOTE'], wall: '#3a64a8', post: '#b8b0a0', hole: '#1a0a2a', side: '#f4f0e8', duck: ['#c83838', 'GLENN!'], mover: ['box', '#3a64a8', 'GLENN'], vent: '#ffd23a', void: '#1a0a2a' },
  dome: { crate: ['#c8c8d0', 'TEMP'], wall: '#ffd23a', post: '#465064', hole: '#2a2a48', side: '#ffd23a', duck: ['#8a8a96', 'BEAM'], mover: ['wheel', '#ffd23a', ''], vent: '#ffe080', void: '#6aa8e0' },
  pipes: { crate: ['#c8964a', 'BRASS'], wall: '#c84a6a', post: '#6a4a3a', hole: '#1a0a1a', side: '#c8964a', duck: ['#c8964a', 'B FLAT'], mover: ['wheel', '#c8964a', ''], vent: '#f4f0f0', void: '#1a0a1a' },
  data: { crate: ['#40506a', '0.47'], wall: '#ff3a5a', post: '#2a3850', hole: '#0a1020', side: '#8ab0d0', duck: ['#2a3850', 'CABLES'], mover: ['box', '#58d8b0', 'PACKET'], vent: '#58d8ff', void: '#0a1020' },
};
function runQuad(a, b, c, d, fill, line) {
  if (!a || !b || !c || !d) return;
  cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.lineTo(c.x, c.y); cx.lineTo(d.x, d.y); cx.closePath();
  cx.fillStyle = fill; cx.fill(); if (line) { cx.strokeStyle = line; cx.lineWidth = 0.8; cx.stroke(); }
}
function runDecoIndex(S) { if (S.decoBy) return S.decoBy; const m = {}; for (const d of S.deco || []) (m[d.z] = m[d.z] || []).push(d); return (S.decoBy = m); }
function drawRun(card) {
  const r = G.run, M = RUNV[r.mode], c = r.cam, th = r.S.theme || EP().theme, tt = TT[th], lk = RUNLOOK[th], p = G.p, away = r.mode === 'away';
  cx.save();
  cx.fillStyle = tt.sp; cx.fillRect(0, 0, VW, VH);
  const shk = G.shake * [0, 0.35, 1][SET.shake]; if (shk && !card) cx.translate(rand(-shk, shk), rand(-shk, shk));
  cx.translate(VW / 2, VH / 2); cx.rotate(c.roll); const zs = 1 + Math.abs(c.roll) * 1.3; cx.scale(zs, zs); cx.translate(-VW / 2, -VH / 2);
  if (away) { cx.save(); cx.translate(0, (M.h - 95) + Math.min(0, -c.lift * 0.05)); drawBGT(th, r.bgx + c.x * 0.3, 0, false); cx.restore(); const gr = RUNGROUND[th] || RUNGROUND.farm; cx.fillStyle = gr.a; cx.fillRect(-30, M.h, VW + 60, VH - M.h + 30); }
  else { const g = cx.createLinearGradient(0, 0, 0, 90); g.addColorStop(0, 'rgba(10,6,16,.55)'); g.addColorStop(1, 'rgba(10,6,16,0)'); cx.fillStyle = g; cx.fillRect(-30, 0, VW + 60, 90); }
  // what's in view, far to near
  const z0 = Math.floor(c.z - M.behind - (away ? c.back : 0)), z1 = Math.ceil(c.z + M.ahead + (away ? 0 : c.back));
  const near = away ? c.z - M.back - c.back + 0.32 : c.z + M.front + c.back - 0.32;
  const rowsOrder = []; for (let Z = z0; Z <= z1; Z++) rowsOrder.push(Z); if (away) rowsOrder.reverse();
  const P = (X, Y, Z) => runProj(X, Y, away ? Math.max(Z, near) : Math.min(Z, near));
  const seen = Z => away ? Z > near : Z < near;
  // everything standing up goes in a bucket for its row, so a hill can hide what's behind it
  const B = {}; const put = (Z, d, f, sd) => { const k = Math.floor(Z); (B[k] = B[k] || []).push({ d, f, sd }); };
  const dI = runDecoIndex(r.S);
  for (const Z of rowsOrder) {
    const row = r.rows[Z];
    if (row) for (let l = -1; l <= 1; l++) { const ch = row[l + 1]; if ('HhBXWLDeSV'.includes(ch)) { const q = P(l * LANE, 0, Z + 0.5); if (q && seen(Z + 0.5)) put(Z, q.d, () => runThing(ch, q, lk, Z, l)); } }
    for (const d of dI[Z] || []) {
      if (!seen(Z + 0.5)) continue;
      if (!d.side) { const q = P(0, 0, Z + 0.5); if (q) put(Z, q.d + 0.5, () => runArch(d.k, Z + 0.5, P, lk)); continue; }
      const X = d.side * (1.5 * LANE + 30 + (d.off || 0)), q = P(X, 0, Z + 0.5);
      if (q) put(Z, q.d, () => d.k === 'post' ? runPost(q, lk, th) : d.k === 'fence' ? runFence(d.side, Z, P, lk) : d.k === 'cast' ? runCast(d, q) : runDeco(d.k, q, d.side, th, lk), 1);
    }
  }
  for (const e of r.items) { const q = P(e.lane * LANE, e.h, e.z); if (q && seen(e.z)) put(e.z, q.d, () => runItem(e, q)); }
  for (const m of r.movers) { if (m.dead && m.ko > 40) continue; const ml = m.dead ? m.kl : runMoverLane(m, r.t), q = P(ml * LANE, 0, m.z); if (q && seen(m.z)) put(m.z, q.d, () => runMover(m, q, lk)); }
  const end = r.rows.length - 4, qe = P(0, 0, end); if (qe && seen(end)) put(end, qe.d, () => runGate(qe));
  // Beef, keeping up along the verge
  const bz = r.z + 0.5 + Math.sin(r.t * 0.03) * 0.35, bX = (away ? -1 : 1) * (1.5 * LANE + 12), bq = runProj(bX, Math.abs(Math.sin(r.ph * 0.5)) * 7, bz);
  if (bq && seen(bz) && !p.dead) put(bz, bq.d, () => { cx.save(); cx.translate(bq.x, bq.y); cx.scale(bq.k * 0.9, bq.k * 0.9); drawBeef(0, 0, away ? 1 : -1, { ph: r.ph * 1.3, air: (r.S.edge || [])[Math.floor(bz)] }); cx.restore(); });
  // the player
  const pq = runProj(r.lane * LANE, Math.max(r.y, 0), r.z), sq = runProj(r.lane * LANE, 0, r.z);
  if (pq) put(r.z, pq.d - 0.01, () => {
    if (!r.fall && sq) paper(EL(sq.x, sq.y, 12 * sq.k, 3.5 * sq.k), 'rgba(30,14,24,.28)', { sh: 0, line: 0 });
    if (p.inv && !p.dead && (T >> 2) % 2) return;
    const yy = r.fall ? pq.y - r.y * pq.s : pq.y;
    cx.save(); cx.translate(pq.x, yy); cx.scale(pq.k, pq.k);
    if (p.cool > 0 && !p.dead) for (let i = 0; i < p.cool; i++) { const a = T * 0.08 + i * 2.09; drawCan(Math.cos(a) * 16, -12 + Math.sin(a) * 9); }
    if (r.spin && !p.dead) { // the spin: a blur and a whirl
      const a = r.spin * 0.55; cx.strokeStyle = 'rgba(255,250,236,.8)'; cx.lineWidth = 2;
      for (let k = 0; k < 3; k++) { cx.beginPath(); cx.ellipse(0, -13 + k * 4, 17, 5, 0, a + k * 2, a + k * 2 + 2.4); cx.stroke(); }
      cx.scale(Math.cos(a) || 0.1, 1);
    }
    if (r.slide && !p.dead) { cx.translate(0, -2); cx.rotate(away ? -1.25 : 1.25); }
    drawZeke(0, 0, away ? 1 : -1, { ph: r.ph, air: !r.ground || p.dead, hurt: p.dead });
    cx.restore();
  });
  // the thing behind you
  if (!away) { const q = runProj(0, 0, r.z - r.gap); if (q) put(r.z - r.gap, q.d, () => drawThreat(r.S.threat, q, r)); }
  // now, row by row: the ground, then what stands on it
  for (const Z of rowsOrder) {
    if (seen(Z + 1) || seen(Z)) runFloor(Z, P, r, lk, tt, near, away);
    const L = B[Z]; if (L) { L.sort((a, b) => b.d - a.d); for (const o of L) {
      // going away from the camera, anything Zeke has already passed fades as it nears the lens instead of filling the screen
      const fa = away && pq && o.d < pq.d - 20 ? Math.max(0, Math.min(1, (o.d - (pq.d - 70)) / 50)) : !away && o.sd && o.d < 110 ? Math.max(0, Math.min(1, (o.d - 50) / 60)) : 1; // in a chase, scenery right by the lens fades too
      if (fa <= 0.02) continue; if (fa < 1) { cx.save(); cx.globalAlpha = fa; o.f(); cx.restore(); } else o.f();
    } }
  }
  if (away) { // the haze where the ground meets the sky
    const hz = (RUNGROUND[th] || RUNGROUND.farm).haze, y0 = M.h + Math.min(0, -c.lift * 0.05), g = cx.createLinearGradient(0, y0 - 16, 0, y0 + 26);
    g.addColorStop(0, hz + '00'); g.addColorStop(0.45, hz + '88'); g.addColorStop(1, hz + '00'); cx.fillStyle = g; cx.fillRect(-30, y0 - 16, VW + 60, 42);
  }
  // speed, danger
  if (r.boost > 0) { cx.strokeStyle = 'rgba(255,250,236,.5)'; cx.lineWidth = 1.5; for (let k = 0; k < 14; k++) { const a = k * 0.45 + (T * 0.7 % 1), R0 = 140 + ((T * 9 + k * 37) % 90); cx.beginPath(); cx.moveTo(VW / 2 + Math.cos(a) * R0, M.h + 30 + Math.sin(a) * R0 * 0.6); cx.lineTo(VW / 2 + Math.cos(a) * (R0 + 40), M.h + 30 + Math.sin(a) * (R0 + 40) * 0.6); cx.stroke(); } }
  // particles and words, in screen space
  for (const q of G.parts) { const a = Math.min(1, q.life / q.max * 1.5); cx.globalAlpha = a; if (q.k === 'paper') { cx.save(); cx.translate(q.x, q.y); cx.rotate(q.rot); cx.fillStyle = q.c; cx.fillRect(-q.r, -q.r * 0.6, q.r * 2, q.r * 1.2); cx.restore(); } else if (q.k === 'can') { cx.save(); cx.translate(q.x, q.y); drawCan(0, 0); cx.restore(); } else { cx.fillStyle = q.c; cx.beginPath(); cx.arc(q.x, q.y, q.r, 0, 7); cx.fill(); } cx.globalAlpha = 1; }
  for (const w of G.words) { cx.save(); cx.translate(w.x, w.y); cx.rotate(-0.08); cx.globalAlpha = Math.min(1, (55 - w.t) / 12); text(w.s, 0, 0, { size: 14, f: FT, al: 'center', c: w.c, out: 3 }); cx.restore(); }
  cx.globalAlpha = 1;
  cx.restore();
  if (!away && r.gap < 2.4 && !card) { const a = (2.4 - r.gap) / 2.4 * (0.6 + 0.25 * Math.sin(T * 0.3)); const g = cx.createRadialGradient(VW / 2, VH / 2, 120, VW / 2, VH / 2, 300); g.addColorStop(0, 'rgba(200,30,40,0)'); g.addColorStop(1, `rgba(200,30,40,${a})`); cx.fillStyle = g; cx.fillRect(0, 0, VW, VH); }
  if (r.t < 40 && !card) { cx.fillStyle = `rgba(20,10,20,${1 - r.t / 40})`; cx.fillRect(0, 0, VW, VH); }
  if (G.flash) { cx.fillStyle = `rgba(255,250,235,${G.flash / 24})`; cx.fillRect(0, 0, VW, VH); }
  if (card) return;
  if (pq) drawDark(pq.x, pq.y - 20); drawHUD(); drawRunBar(); drawVolt(); if (G.st === 'run') drawCaption();
  if (G.hint && G.st === 'run') {
    const a = Math.min(1, G.hint / 30); cx.globalAlpha = a; paper(RR(VW / 2 - 150, 44, 300, 22, 8), 'rgba(255,250,236,.95)', { sh: 1.5 });
    if (glyphMode() === 'touch') text(G.hint2 ? 'PRESS slides under things. THROW spins.' : 'Pad: lanes. JUMP: jump. THROW: spin. Zeke runs on his own.', VW / 2, 59, { size: 10, al: 'center', c: '#6a5a64' });
    else ptext(G.hint2 ? 'down or {btn} slides under things  ·  {throw} spins crates open' : '{lr} lanes  ·  {jump} jumps  ·  {throw} spins  ·  Zeke runs on his own', VW / 2, 60, { size: 10, al: 'center', c: '#6a5a64' });
    cx.globalAlpha = 1;
  }
}
// the ground off the track: per world, what it's made of, how it's striped, what's lying about, and the haze far off
const RUNGROUND = {
  farm: { a: '#7a4c2c', b: '#6a4026', row: '#5e8a34', rowB: '#4e7a2a', kerb: ['#6cbf4a', '#5aa83c'], bits: 'tuft', tuft: '#3e6a22', haze: '#e8d8b8' },
  gas: { a: '#46464f', b: '#3e3e47', row: '#5a5a64', rowB: '#52525c', kerb: ['#e8c040', '#2a2a30'], bits: 'line', haze: '#b8a0c0' },
  sewer: { a: '#3c4638', b: '#36402f', row: '#46523e', rowB: '#404c38', kerb: ['#7a9a5a', '#6a8a4c'], bits: 'puddle', haze: '#5a6a4a' },
  hall: { a: '#6aa84a', b: '#5e9a40', row: '#c8c0b0', rowB: '#beb6a6', kerb: ['#f4f0e8', '#3a64a8'], bits: 'tuft', tuft: '#3e7a2c', haze: '#dce8f4' },
  dome: { a: '#465064', b: '#3e475a', row: '#525c72', rowB: '#4a5468', kerb: ['#ffd23a', '#2a2a30'], bits: 'bolt', haze: '#9ac0e8' },
  pipes: { a: '#3a2638', b: '#331f31', row: '#4a3046', rowB: '#43293f', kerb: ['#c8964a', '#a87a38'], bits: 'bolt', haze: '#4a3048' },
  data: { a: '#24304a', b: '#1f2a42', row: '#2c3a58', rowB: '#283452', kerb: ['#8ab0d0', '#58d8b0'], bits: 'led', haze: '#1a2a44' },
};
let RUNFOG = 0, RUNHAZE = '#000';
const RUNMIX = {};
function runMix(c, h, f) { // a colour, part way into the haze (cached: this runs for every quad of the ground)
  const q = Math.round(f * 20); if (!q || c[0] !== '#') return c; const k = c + h + q; if (RUNMIX[k]) return RUNMIX[k];
  const A = parseInt(c.slice(1), 16), B = parseInt(h.slice(1), 16), t = q / 20, m = s => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t);
  return (RUNMIX[k] = '#' + [16, 8, 0].map(s => m(s).toString(16).padStart(2, '0')).join(''));
}
function runHash(a, b) { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 13; return ((h >>> 0) % 1000) / 1000; }
function runVoidFill(lk) { // off the edge: a drop into the distance, not a flat sheet
  const g = cx.createLinearGradient(0, RUNV[G.run.mode].h, 0, VH); g.addColorStop(0, shade(lk.void, -0.35)); g.addColorStop(1, shade(lk.void, 0.35)); return g;
}
function runFloor(Z, P, r, lk, tt, near, away) {
  const row = r.rows[Z] || [' ', ' ', ' '], v = (r.S.edge || [])[Z], sh = (Z & 1) ? tt.g[0] : tt.g[1];
  if (away ? Z + 1 < near : Z > near) return;
  const th = r.S.theme || EP().theme, gr = RUNGROUND[th] || RUNGROUND.farm, M = RUNV[r.mode];
  const dist = Math.abs(Z - r.cam.z), far = M.ahead * (away ? 1 : 1.6);
  RUNFOG = Math.max(0, Math.min(1, (dist - far * 0.35) / (far * 0.65))) * 0.7; RUNHAZE = gr.haze;
  const Q = (a, b, c, d, fill, line) => runQuad(a, b, c, d, runMix(fill, RUNHAZE, RUNFOG), line);
  const K = 1.5 * LANE, KW = 14, KH = 5;
  for (const sd of [-1, 1]) {
    const xa = sd * K;
    if (v) {
      const xb = sd * 10 * LANE; runQuad(P(xa, 0, Z), P(xb, -30, Z), P(xb, -30, Z + 1), P(xa, 0, Z + 1), runVoidFill(lk));
      Q(P(xa, 0, Z), P(xa, -24, Z), P(xa, -24, Z + 1), P(xa, 0, Z + 1), shade(sh, 0.45)); // the cut edge of the track
      const kz = (Z & 1) ? gr.kerb[0] : gr.kerb[1]; Q(P(xa, 0, Z), P(xa + sd * 5, 0, Z), P(xa + sd * 5, 0, Z + 1), P(xa, 0, Z + 1), kz);
    } else {
      // the field: long stripes running off to the horizon, crossed by the rows, so the ground moves under you
      const xs = [sd * (K + KW), sd * 2.2 * LANE, sd * 3.2 * LANE, sd * 4.6 * LANE, sd * 6.4 * LANE, sd * 9 * LANE];
      if (!(away && RUNFOG === 0 && (Z & 1))) Q(P(xs[0], 0, Z), P(xs[5], 0, Z), P(xs[5], 0, Z + 1), P(xs[0], 0, Z + 1), (Z & 1) ? gr.a : gr.b); // one sheet (skipped where the ground fill behind is already it), then the stripes on it
      for (const i of [1, 3]) Q(P(xs[i], 0, Z), P(xs[i + 1], 0, Z), P(xs[i + 1], 0, Z + 1), P(xs[i], 0, Z + 1), (Z & 1) ? gr.row : gr.rowB);
      // the kerb: raised, with a face you can see, in the world's colours
      const kz = (Z & 1) ? gr.kerb[0] : gr.kerb[1], xb = sd * (K + KW);
      Q(P(xa, KH, Z), P(xb, KH, Z), P(xb, KH, Z + 1), P(xa, KH, Z + 1), kz, 'rgba(42,22,36,.25)');
      Q(P(xa, 0, Z), P(xa, KH, Z), P(xa, KH, Z + 1), P(xa, 0, Z + 1), shade(kz, 0.35));
      // odds and ends lying about
      if (RUNFOG < 0.6) for (let k = 0; k < 2; k++) {
        const hsh = runHash(Z * 2 + (sd > 0 ? 1 : 0), k); if (hsh > 0.55) continue;
        const X = sd * (K + KW + 10 + runHash(Z, k + 7) * 3.4 * LANE), q = P(X, 0, Z + runHash(Z, k + 3)); if (!q) continue;
        runBit(gr.bits, q, gr, hsh);
      }
    }
  }
  for (let l = -1; l <= 1; l++) {
    const a = P((l - 0.5) * LANE, 0, Z), b = P((l + 0.5) * LANE, 0, Z), c = P((l + 0.5) * LANE, 0, Z + 1), d = P((l - 0.5) * LANE, 0, Z + 1);
    if (!a || !c) continue;
    const ch = row[l + 1];
    if (ch === '_') {
      const fz = away ? Z + 1 : Z, nz = away ? Z : Z + 1, fr = r.rows[away ? Z + 1 : Z - 1], nr0 = r.rows[away ? Z - 1 : Z + 1];
      runQuad(a, b, c, d, v ? runVoidFill(lk) : shade(lk.hole, 0.35));
      if (!v && !(fr && fr[l + 1] === '_')) { // the far wall of the hole: the cut ground, lit from above
        const t1 = P((l - 0.5) * LANE, 0, fz), t2 = P((l + 0.5) * LANE, 0, fz), b1 = P((l - 0.5) * LANE, -34, fz), b2 = P((l + 0.5) * LANE, -34, fz);
        runQuad(t1, t2, b2, b1, shade(sh, 0.3)); const m1 = P((l - 0.5) * LANE, -12, fz), m2 = P((l + 0.5) * LANE, -12, fz);
        if (m1 && m2) { cx.strokeStyle = 'rgba(20,10,20,.25)'; cx.lineWidth = Math.max(1, 1.5 * m1.s); cx.beginPath(); cx.moveTo(m1.x, m1.y); cx.lineTo(m2.x, m2.y); cx.stroke(); }
        cx.globalAlpha = 0.5; runQuad(b1, b2, P((l + 0.5) * LANE, -34, fz + (away ? -0.4 : 0.4)), P((l - 0.5) * LANE, -34, fz + (away ? -0.4 : 0.4)), 'rgba(10,4,12,1)'); cx.globalAlpha = 1;
      }
      if (!(nr0 && nr0[l + 1] === '_')) { const n1 = P((l - 0.5) * LANE, 0, nz), n2 = P((l + 0.5) * LANE, 0, nz); if (n1 && n2) { cx.strokeStyle = 'rgba(255,250,236,.45)'; cx.lineWidth = Math.max(1, 2.2 * n1.s); cx.beginPath(); cx.moveTo(n1.x, n1.y); cx.lineTo(n2.x, n2.y); cx.stroke(); } } // the lip you jump from
      const fl = P((l - 0.5) * LANE, 0, fz), fr2 = P((l + 0.5) * LANE, 0, fz); if (fl && fr2 && !(fr && fr[l + 1] === '_')) { cx.strokeStyle = 'rgba(255,250,236,.3)'; cx.lineWidth = Math.max(1, 1.6 * fl.s); cx.beginPath(); cx.moveTo(fl.x, fl.y); cx.lineTo(fr2.x, fr2.y); cx.stroke(); }
    }
    else if (ch === '=') { Q(a, b, c, d, '#a8784a', 'rgba(42,22,36,.5)'); cx.strokeStyle = 'rgba(60,30,20,.45)'; cx.lineWidth = 1; for (const f of [0.33, 0.66]) { const m1 = P((l - 0.5) * LANE, 0, Z + f), m2 = P((l + 0.5) * LANE, 0, Z + f); if (m1 && m2) { cx.beginPath(); cx.moveTo(m1.x, m1.y); cx.lineTo(m2.x, m2.y); cx.stroke(); } } }
    else if (ch === '>') { Q(a, b, c, d, '#2a6a5a'); const on = (T >> 3) % 2; for (const f of [0.2, 0.6]) { const m = P(l * LANE, 0, Z + f + 0.3), ml = P((l - 0.35) * LANE, 0, Z + f), mr = P((l + 0.35) * LANE, 0, Z + f); if (m && ml && mr) { cx.strokeStyle = on ? '#58d8b0' : '#b8ffe8'; cx.lineWidth = Math.max(1, 3 * m.s); cx.beginPath(); cx.moveTo(ml.x, ml.y); cx.lineTo(m.x, m.y); cx.lineTo(mr.x, mr.y); cx.stroke(); } } }
    else if (ch === 'V') { Q(a, b, c, d, sh, 'rgba(42,22,36,.18)'); const g1 = P((l - 0.3) * LANE, 0, Z + 0.25), g2 = P((l + 0.3) * LANE, 0, Z + 0.25), g3 = P((l + 0.3) * LANE, 0, Z + 0.75), g4 = P((l - 0.3) * LANE, 0, Z + 0.75); runQuad(g1, g2, g3, g4, '#2a1d28'); }
    else {
      Q(a, b, c, d, sh, 'rgba(42,22,36,.14)');
      // a worn patch down the middle of each lane, and the odd scuff
      const w1 = P((l - 0.22) * LANE, 0, Z), w2 = P((l + 0.22) * LANE, 0, Z), w3 = P((l + 0.22) * LANE, 0, Z + 1), w4 = P((l - 0.22) * LANE, 0, Z + 1);
      if (w1 && w3 && RUNFOG < 0.4) { cx.globalAlpha = 0.07; runQuad(w1, w2, w3, w4, '#fff6e0'); cx.globalAlpha = 1; }
      if (runHash(Z, l + 11) < 0.18 && RUNFOG < 0.5) { const q = P((l + runHash(Z, l) - 0.5) * LANE * 0.7, 0, Z + 0.5); if (q) { cx.fillStyle = 'rgba(30,14,24,.13)'; cx.beginPath(); cx.ellipse(q.x, q.y, 7 * q.s * 6, 1.6 * q.s * 6, 0, 0, 7); cx.fill(); } }
    }
  }
  // the lane lines: dashes between the lanes
  if (RUNFOG < 0.8 && !(Z % 2)) for (const lx of [-0.5, 0.5]) {
    if (row[lx < 0 ? 0 : 2] === '_' || row[1] === '_') continue;
    const a = P(lx * LANE - 1.2, 0, Z + 0.2), b = P(lx * LANE + 1.2, 0, Z + 0.2), c = P(lx * LANE + 1.2, 0, Z + 0.8), d = P(lx * LANE - 1.2, 0, Z + 0.8);
    cx.globalAlpha = 0.45 * (1 - RUNFOG); runQuad(a, b, c, d, '#fff6e0'); cx.globalAlpha = 1;
  }
  if (r.S.cks.includes(Z)) { const a = P(-1.5 * LANE, 0, Z + 0.5), b = P(1.5 * LANE, 0, Z + 0.5); if (a && b) { cx.strokeStyle = '#ff5050'; cx.lineWidth = Math.max(1, 3 * a.s); cx.setLineDash([6 * a.s, 4 * a.s]); cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke(); cx.setLineDash([]); } }
  RUNFOG = 0;
}
function runBit(k, q, gr, h) { // little things on the ground, scaled by distance
  const s = Math.min(1.6, q.s * 2.6);
  if (k === 'tuft') { cx.strokeStyle = gr.tuft || shade(gr.row, 0.25); cx.lineWidth = Math.max(0.8, 1.4 * s); cx.beginPath(); for (const o of [-3, 0, 3]) { cx.moveTo(q.x + o * s, q.y); cx.lineTo(q.x + o * s * 1.6, q.y - (5 + Math.abs(o)) * s); } cx.stroke(); if (h < 0.12) { cx.fillStyle = '#ffd23a'; cx.beginPath(); cx.arc(q.x, q.y - 7 * s, 1.6 * s, 0, 7); cx.fill(); } }
  else if (k === 'puddle') { cx.fillStyle = 'rgba(150,190,130,.45)'; cx.beginPath(); cx.ellipse(q.x, q.y, 10 * s, 2.4 * s, 0, 0, 7); cx.fill(); cx.fillStyle = 'rgba(255,255,230,.35)'; cx.beginPath(); cx.ellipse(q.x - 3 * s, q.y - 0.5 * s, 3 * s, 0.6 * s, 0, 0, 7); cx.fill(); }
  else if (k === 'line') { cx.fillStyle = 'rgba(255,246,224,.55)'; cx.fillRect(q.x - 6 * s, q.y - 0.6 * s, 12 * s, 1.2 * s); if (h < 0.15) { cx.fillStyle = 'rgba(20,10,20,.3)'; cx.beginPath(); cx.ellipse(q.x + 4 * s, q.y + 2 * s, 6 * s, 1.6 * s, 0, 0, 7); cx.fill(); } }
  else if (k === 'bolt') { cx.fillStyle = shade(gr.row, -0.3); cx.beginPath(); cx.arc(q.x, q.y, 1.8 * s, 0, 7); cx.fill(); cx.fillStyle = shade(gr.row, 0.3); cx.fillRect(q.x - 8 * s, q.y - 0.5 * s, 16 * s, 1 * s); }
  else if (k === 'led') { cx.fillStyle = (Math.floor(h * 10 + T / 20) % 3) ? 'rgba(88,216,176,.8)' : 'rgba(255,58,90,.8)'; cx.fillRect(q.x - 1.5 * s, q.y - 1.5 * s, 3 * s, 3 * s); cx.fillStyle = 'rgba(138,176,208,.25)'; cx.fillRect(q.x - 10 * s, q.y + 2 * s, 20 * s, 0.8 * s); }
}
function shade(hex, k) { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * (1 - k)))); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join(''); }
function drawRunBar() {
  const r = G.run, w = 150, n = r.rows.length, ch = r.mode === 'chase'; // in a chase it moves under the score, out of the way of what's chasing
  const x0 = ch ? 4 : 216, Y = ch ? 26 : 0;
  paper(RR(x0, 6 + Y, w + 12, 17, 6), 'rgba(255,250,236,.94)', { sh: 1.4 });
  paper(RR(x0 + 6, 12.5 + Y, w, 4, 2), '#e8dccb', { sh: 0, line: 0.6 });
  for (const c of r.S.cks) { cx.fillStyle = (G.runCk || 0) >= c ? '#ff5050' : '#b8a8a0'; cx.fillRect(x0 + 6 + w * c / n - 1, 10.5 + Y, 2, 8); }
  if (r.mode === 'chase') { const tz = Math.max(0, r.z - r.gap); paper(CI(x0 + 6 + w * tz / n, 14.5 + Y, 4), r.gap < 2 ? '#ff5050' : '#6a5a64', { sh: 0, line: 0.8 }); }
  paper(CI(x0 + 6 + w * Math.min(1, r.z / n), 14.5 + Y, 4), COL.zeke, { sh: 0, line: 0.8 });
  if (r.S.crates) { // the crate count
    const got = runCrates(), all = got >= r.S.crates;
    const cx0 = ch ? x0 + w + 16 : x0 + 40, cy0 = ch ? 7 + Y : 26;
    paper(RR(cx0, cy0, 82, 15, 5), all ? '#ffd23a' : 'rgba(255,250,236,.94)', { sh: 1.2 });
    paper(RR(cx0 + 5, cy0 + 3.5, 10, 8, 1.5), RUNLOOK[r.S.theme || EP().theme].crate[0], { sh: 0, line: 0.7 });
    text(`${got}/${r.S.crates}`, cx0 + 20, cy0 + 11.5, { size: 10, f: FT, c: INK });
  }
}
function runCrate(x, y, s, col, label, o = {}) { // a crate, from a little above
  const w = 38 * s, h = 28 * s, t = 8 * s;
  paper(() => { cx.beginPath(); cx.moveTo(x - w / 2, y - h); cx.lineTo(x - w / 2 + t * 0.7, y - h - t); cx.lineTo(x + w / 2 - t * 0.7, y - h - t); cx.lineTo(x + w / 2, y - h); cx.closePath(); }, shade(col, -0.25), { sh: 0, line: Math.max(0.5, 0.8 * s) });
  paper(RR(x - w / 2, y - h, w, h, 2 * s), col, { sh: 1.5 * s, line: Math.max(0.6, s) });
  cx.strokeStyle = 'rgba(42,22,36,.35)'; cx.lineWidth = Math.max(0.5, 1.2 * s);
  cx.strokeRect(x - w / 2 + 3 * s, y - h + 3 * s, w - 6 * s, h - 6 * s);
  cx.beginPath(); cx.moveTo(x - w / 2 + 3 * s, y - h + 3 * s); cx.lineTo(x + w / 2 - 3 * s, y - 3 * s); cx.stroke();
  if (o.stripes) { cx.fillStyle = 'rgba(255,255,255,.55)'; for (let k = 0; k < 3; k++) cx.fillRect(x - w / 2 + (5 + k * 11) * s, y - h + 4 * s, 4 * s, h - 8 * s); }
  if (s > 0.3 && label) text(label, x, y - h / 2 + 3 * s, { size: 7.5 * s, f: FT, al: 'center', c: o.lc || '#fffaf0', out: Math.max(1, 1.5 * s) });
  if (o.light) { cx.fillStyle = (T >> 3) % 2 ? '#ff3030' : '#ffd23a'; cx.beginPath(); cx.arc(x, y - h - t - 3 * s, 3 * s, 0, 7); cx.fill(); }
}
function runThing(c, q, lk, Z, l) {
  const s = q.s, x = q.x, y = q.y;
  if (c === 'H') runCrate(x, y, s, lk.crate[0], lk.crate[1]);
  else if (c === 'h') { runCrate(x, y, s, lk.crate[0], lk.crate[1]); runCrate(x, y - 30 * s, s, shade(lk.crate[0], -0.08), lk.crate[1]); }
  else if (c === 'B') runCrate(x, y, s, '#58a8e8', '▲ ▲', { stripes: 1 });
  else if (c === 'X') { runCrate(x, y, s, '#d83838', 'BZZT', { light: 1, lc: '#ffd23a' }); if ((T + Z * 7) % 40 < 4) { cx.strokeStyle = '#ffd23a'; cx.lineWidth = Math.max(1, s); cx.beginPath(); cx.moveTo(x - 14 * s, y - 34 * s); cx.lineTo(x - 6 * s, y - 40 * s); cx.lineTo(x - 10 * s, y - 44 * s); cx.stroke(); } }
  else if (c === 'W') { // a barrier: go round it
    const w = 52 * s, h = 46 * s; paper(RR(x - w / 2, y - h, w, h, 4 * s), lk.wall, { sh: 2 * s, line: Math.max(0.6, s) });
    cx.fillStyle = 'rgba(255,250,240,.85)'; for (let i = 0; i < 3; i++) cx.fillRect(x - w / 2 + (4 + i * 17) * s, y - h + 8 * s, 8 * s, h - 16 * s);
  } else if (c === 'L') { // a hurdle: jump it
    const w = 54 * s; cx.fillStyle = '#6a5a64'; cx.fillRect(x - w / 2, y - 12 * s, 3 * s, 12 * s); cx.fillRect(x + w / 2 - 3 * s, y - 12 * s, 3 * s, 12 * s);
    paper(RR(x - w / 2, y - 14 * s, w, 5 * s, 2 * s), lk.wall, { sh: s, line: Math.max(0.5, 0.8 * s) });
  } else if (c === 'D') { // something low overhead: slide
    const w = 60 * s; cx.strokeStyle = 'rgba(42,22,36,.6)'; cx.lineWidth = Math.max(0.5, s); cx.beginPath(); cx.moveTo(x - w / 2 + 4 * s, y - 34 * s); cx.lineTo(x - w / 2 + 4 * s, y - 90 * s); cx.moveTo(x + w / 2 - 4 * s, y - 34 * s); cx.lineTo(x + w / 2 - 4 * s, y - 90 * s); cx.stroke();
    paper(RR(x - w / 2, y - 34 * s, w, 14 * s, 3 * s), lk.duck[0], { sh: 1.5 * s, line: Math.max(0.6, s) });
    if (s > 0.45) text(lk.duck[1], x, y - 24 * s, { size: 6 * s, f: FT, al: 'center', c: INK });
  } else if (c === 'S') { paper(EL(x, y - 2 * s, 20 * s, 6 * s), '#ffd23a', { sh: s, line: Math.max(0.5, s) }); text('▲', x, y + 1 * s, { size: 8 * s, f: FT, al: 'center', c: '#c83838' }); }
  else if (c === 'V') { // a vent: off, about to go, going
    const ph = (G.run.t + Z * 23) % 130, on = ph < 50, warn = ph > 110;
    if (on || warn) { const hgt = on ? 50 : 8, n = on ? 7 : 3; for (let k = 0; k < n; k++) { const yy = y - (k / n) * hgt * s - ((T * 2 + k * 5) % 8) * s, rr = (5 + k * 1.6) * s; cx.globalAlpha = on ? 0.8 - k * 0.08 : 0.5; cx.fillStyle = lk.vent; cx.beginPath(); cx.arc(x + Math.sin(T * 0.3 + k) * 3 * s, yy, rr, 0, 7); cx.fill(); } cx.globalAlpha = 1; }
  } else if (c === 'e') { cx.save(); cx.translate(x, y); cx.scale(q.k, q.k); drawSpawn(0, 0, 1, { ph: T * 0.2 + Z, kind: (Z % 3) ? 'w' : 'x', id: Z }); cx.restore(); }
}
function runMover(m, q, lk) { // something rolling from lane to lane
  const s = q.s, [kind, col, lab] = lk.mover; let x = q.x, y = q.y;
  cx.save();
  if (m.dead) { cx.globalAlpha = Math.max(0, 1 - m.ko / 40); y -= m.ko * 3 * s; x += m.ko * 2 * s * (m.kl >= 0 ? 1 : -1); cx.translate(x, y); cx.rotate(m.ko * 0.3); cx.translate(-x, -y); }
  paper(EL(q.x, q.y, 22 * s, 5 * s), 'rgba(30,14,24,.25)', { sh: 0, line: 0 });
  if (kind === 'wheel') {
    const R = 24 * s; paper(EL(x, y - R, R * 0.5, R), col, { sh: 2 * s, line: Math.max(0.6, s) });
    cx.strokeStyle = 'rgba(255,250,236,.7)'; cx.lineWidth = Math.max(0.6, 1.5 * s); const a = G.run.t * 0.25;
    for (let k = 0; k < 3; k++) { const b = a + k * 1.05; cx.beginPath(); cx.moveTo(x, y - R + Math.sin(b) * R * 0.8); cx.lineTo(x, y - R - Math.sin(b) * R * 0.8); cx.stroke(); }
  } else { runCrate(x, y, s * 1.1, col, lab); paper(CI(x - 12 * s, y, 4 * s), INK, { sh: 0, line: 0 }); paper(CI(x + 12 * s, y, 4 * s), INK, { sh: 0, line: 0 }); }
  cx.restore();
}
function runPost(q, lk, th) {
  const s = q.s, h = (th === 'gas' || th === 'data' ? 56 : 30) * s;
  cx.fillStyle = lk.post; cx.fillRect(q.x - 2.5 * s, q.y - h, 5 * s, h);
  if (th === 'gas') { cx.fillStyle = 'rgba(255,240,180,.8)'; cx.beginPath(); cx.arc(q.x, q.y - h, 4 * s, 0, 7); cx.fill(); }
  if (th === 'farm') { cx.fillRect(q.x - 2.5 * s, q.y - h * 0.7, 30 * s * Math.sign(VW / 2 - q.x), 3 * s); }
  if (th === 'data') { cx.fillStyle = (Math.floor(q.y + T / 6) % 3) ? '#58d8b0' : '#ff3a5a'; cx.fillRect(q.x - 1.5 * s, q.y - h * 0.8, 3 * s, 3 * s); }
}
function runFence(sd, Z, P, lk) { // rails along the side of the track
  const X = sd * (1.5 * LANE + 22), a = P(X, 0, Z), b = P(X, 0, Z + 1); if (!a || !b) return;
  cx.fillStyle = '#f4f0e8'; cx.fillRect(a.x - 2 * a.s, a.y - 26 * a.s, 4 * a.s, 26 * a.s);
  cx.strokeStyle = '#f4f0e8'; for (const hh of [10, 20]) { cx.lineWidth = Math.max(1, 3 * a.s); cx.beginPath(); cx.moveTo(a.x, a.y - hh * a.s); cx.lineTo(b.x, b.y - hh * b.s); cx.stroke(); }
}
// the scenery: simple paper shapes, in world units scaled by distance
function runDeco(k, q, sd, th, lk) {
  const s = q.s, x = q.x, y = q.y, box = (w, h, c, o = {}) => paper(RR(x - w / 2 * s, y - h * s, w * s, h * s, (o.r || 3) * s), c, { sh: 2 * s, line: Math.max(0.6, s) });
  const lbl = (t, yy, c, sz) => { if (s > 0.3) text(t, x, y - yy * s, { size: (sz || 9) * s, f: FT, al: 'center', c: c || INK }); };
  switch (k) {
    case 'tree': cx.fillStyle = '#6a4a2a'; cx.fillRect(x - 4 * s, y - 40 * s, 8 * s, 40 * s); paper(CI(x, y - 58 * s, 26 * s), '#4a9a3a', { sh: 2 * s, line: Math.max(0.6, s) }); paper(CI(x + 12 * s, y - 46 * s, 16 * s), '#5aaa48', { sh: 0, line: Math.max(0.6, s) }); break;
    case 'silo': box(44, 130, '#c8c8d0', { r: 8 }); paper(EL(x, y - 130 * s, 22 * s, 14 * s), '#a8a8b8', { sh: 0, line: Math.max(0.6, s) }); lbl("JUNE'S", 70, '#c83838', 8); break;
    case 'scare': cx.fillStyle = '#8a5a32'; cx.fillRect(x - 2 * s, y - 60 * s, 4 * s, 60 * s); cx.fillRect(x - 22 * s, y - 46 * s, 44 * s, 4 * s); paper(RR(x - 10 * s, y - 50 * s, 20 * s, 24 * s, 3 * s), '#7a48c8', { sh: s, line: Math.max(0.6, s) }); paper(CI(x, y - 58 * s, 8 * s), '#e2b85a', { sh: 0, line: Math.max(0.6, s) }); drawSunHat(x, y - 66 * s, 0.9 * s, Math.sin(T * 0.05) * 0.2); break;
    case 'hay': paper(RR(x - 30 * s, y - 24 * s, 60 * s, 24 * s, 5 * s), '#e2b85a', { sh: 2 * s, line: Math.max(0.6, s) }); paper(RR(x - 14 * s, y - 44 * s, 28 * s, 20 * s, 4 * s), '#d8ac4a', { sh: s, line: Math.max(0.6, s) }); break;
    case 'barn': box(150, 80, '#b83a2a'); paper(() => { cx.beginPath(); cx.moveTo(x - 80 * s, y - 80 * s); cx.lineTo(x, y - 125 * s); cx.lineTo(x + 80 * s, y - 80 * s); cx.closePath(); }, '#6a2a20', { sh: 0, line: Math.max(0.6, s) }); paper(RR(x - 24 * s, y - 50 * s, 48 * s, 50 * s, 2 * s), '#fffaf0', { sh: 0, line: Math.max(0.6, s) }); paper(RR(x - 20 * s, y - 46 * s, 40 * s, 46 * s, 2 * s), '#8a2a20', { sh: 0, line: 0 }); break;
    case 'corn': for (let i = -2; i <= 2; i++) { cx.strokeStyle = '#5a9a3a'; cx.lineWidth = Math.max(1, 3 * s); cx.beginPath(); cx.moveTo(x + i * 10 * s, y); cx.lineTo(x + i * 10 * s + Math.sin(T * 0.04 + i) * 3 * s, y - (60 + (i & 1) * 12) * s); cx.stroke(); paper(EL(x + i * 10 * s, y - 44 * s, 3 * s, 8 * s), '#ffd23a', { sh: 0, line: Math.max(0.5, 0.6 * s) }); } break;
    case 'windmill': { cx.fillStyle = '#8a8a96'; cx.fillRect(x - 3 * s, y - 120 * s, 6 * s, 120 * s); cx.save(); cx.translate(x, y - 120 * s); cx.rotate(T * 0.03); for (let i = 0; i < 4; i++) { cx.rotate(Math.PI / 2); paper(RR(-4 * s, 0, 8 * s, 50 * s, 2 * s), '#f4f0e8', { sh: 0, line: Math.max(0.5, 0.8 * s) }); } cx.restore(); break; }
    case 'reeds': for (let i = -2; i <= 2; i++) { cx.strokeStyle = '#4a8a3a'; cx.lineWidth = Math.max(1, 2 * s); cx.beginPath(); cx.moveTo(x + i * 7 * s, y); cx.lineTo(x + i * 9 * s, y - 34 * s); cx.stroke(); paper(EL(x + i * 9 * s, y - 34 * s, 2.5 * s, 7 * s), '#6a4a2a', { sh: 0, line: 0 }); } break;
    case 'pump': box(30, 56, '#e8c040'); paper(RR(x - 11 * s, y - 50 * s, 22 * s, 14 * s, 2 * s), '#2a2a30', { sh: 0, line: 0 }); if (s > 0.3) text(String(1 + ((x | 0) & 3)), x, y - 39 * s, { size: 10 * s, f: FT, al: 'center', c: '#58d8b0' }); break;
    case 'cone': paper(() => { cx.beginPath(); cx.moveTo(x - 9 * s, y); cx.lineTo(x, y - 28 * s); cx.lineTo(x + 9 * s, y); cx.closePath(); }, '#ff7a2a', { sh: s, line: Math.max(0.6, s) }); cx.fillStyle = '#fffaf0'; cx.fillRect(x - 5 * s, y - 15 * s, 10 * s, 4 * s); break;
    case 'sign': cx.fillStyle = '#6a6a76'; cx.fillRect(x - 3 * s, y - 120 * s, 6 * s, 120 * s); cx.save(); cx.translate(0, -70 * s); box(90, 60, '#fffaf0'); cx.restore(); lbl("VERN'S", 118, '#c83838', 13); lbl('REG 4.19', 101, INK, 10); lbl('AIR $2', 86, INK, 10); break;
    case 'car': box(70, 24, '#5a8ac8', { r: 8 }); paper(RR(x - 22 * s, y - 38 * s, 44 * s, 16 * s, 6 * s), '#9ac8e8', { sh: 0, line: Math.max(0.6, s) }); paper(CI(x - 22 * s, y, 7 * s), INK, { sh: 0, line: 0 }); paper(CI(x + 22 * s, y, 7 * s), INK, { sh: 0, line: 0 }); break;
    case 'lamp': cx.fillStyle = '#6a6a76'; cx.fillRect(x - 2 * s, y - 90 * s, 4 * s, 90 * s); paper(EL(x, y - 92 * s, 10 * s, 4 * s), '#fff0b0', { sh: 0, line: Math.max(0.5, s) }); break;
    case 'pipe': paper(RR(x - 12 * s, y - 110 * s, 24 * s, 110 * s, 6 * s), lk.post, { sh: 2 * s, line: Math.max(0.6, s) }); paper(RR(x - 16 * s, y - 70 * s, 32 * s, 8 * s, 3 * s), shade(lk.post, -0.2), { sh: 0, line: Math.max(0.5, s) }); if ((T + (x | 0)) % 50 < 30) paper(CI(x, y - 50 * s + ((T * 2) % 50) * s, 3 * s), lk.vent, { sh: 0, line: 0 }); break;
    case 'grate': box(40, 30, '#3a4436'); cx.fillStyle = '#1a1a18'; for (let i = 0; i < 4; i++) cx.fillRect(x - 16 * s + i * 9 * s, y - 26 * s, 4 * s, 22 * s); break;
    case 'valve': cx.fillStyle = lk.post; cx.fillRect(x - 4 * s, y - 50 * s, 8 * s, 50 * s); cx.save(); cx.translate(x, y - 54 * s); cx.rotate(T * 0.02); cx.strokeStyle = '#c84a3a'; cx.lineWidth = Math.max(1, 3 * s); cx.beginPath(); cx.arc(0, 0, 12 * s, 0, 7); cx.moveTo(-12 * s, 0); cx.lineTo(12 * s, 0); cx.moveTo(0, -12 * s); cx.lineTo(0, 12 * s); cx.stroke(); cx.restore(); break;
    case 'gauge': cx.fillStyle = lk.post; cx.fillRect(x - 3 * s, y - 40 * s, 6 * s, 40 * s); paper(CI(x, y - 50 * s, 13 * s), '#fffaf0', { sh: s, line: Math.max(0.6, s) }); cx.strokeStyle = '#c83838'; cx.lineWidth = Math.max(0.6, 1.5 * s); const ga = -2.4 + Math.abs(Math.sin(T * 0.05)) * 2.4 + 1.2; cx.beginPath(); cx.moveTo(x, y - 50 * s); cx.lineTo(x + Math.cos(ga) * 10 * s, y - 50 * s + Math.sin(ga) * 10 * s); cx.stroke(); break;
    case 'organ': for (let i = 0; i < 5; i++) { const hh = 70 + Math.abs(2 - i) * -12 + 40; paper(RR(x + (i - 2) * 13 * s - 5 * s, y - hh * s, 10 * s, hh * s, 4 * s), i % 2 ? '#c8964a' : '#d8a85a', { sh: s, line: Math.max(0.5, s) }); cx.fillStyle = INK; cx.fillRect(x + (i - 2) * 13 * s - 3 * s, y - (hh - 14) * s, 6 * s, 3 * s); } break;
    case 'flag': cx.fillStyle = '#8a8a96'; cx.fillRect(x - 2 * s, y - 80 * s, 4 * s, 80 * s); paper(() => { cx.beginPath(); cx.moveTo(x, y - 80 * s); cx.lineTo(x + sd * -34 * s, y - (72 + Math.sin(T * 0.1) * 3) * s); cx.lineTo(x, y - 60 * s); cx.closePath(); }, '#3a64a8', { sh: 0, line: Math.max(0.5, s) }); break;
    case 'banner': cx.fillStyle = '#8a8a96'; cx.fillRect(x - 34 * s, y - 70 * s, 3 * s, 70 * s); cx.fillRect(x + 31 * s, y - 70 * s, 3 * s, 70 * s); cx.save(); cx.translate(0, -40 * s); box(68, 30, '#fffaf0'); cx.restore(); lbl('GLENN', 52, '#3a64a8', 14); lbl('AGAIN', 42, '#c83838', 7); break;
    case 'chairs': for (let i = -1; i <= 1; i++) { const xx = x + i * 16 * s; cx.fillStyle = '#6a6a76'; cx.fillRect(xx - 6 * s, y - 14 * s, 12 * s, 3 * s); cx.fillRect(xx - 6 * s, y - 28 * s, 2 * s, 28 * s); cx.fillRect(xx + 4 * s, y - 14 * s, 2 * s, 14 * s); } break;
    case 'column': box(24, 120, '#f4f0e8', { r: 1 }); paper(RR(x - 16 * s, y - 126 * s, 32 * s, 8 * s, 2 * s), '#d8d0c0', { sh: 0, line: Math.max(0.6, s) }); break;
    case 'scaff': cx.strokeStyle = '#8a8a96'; cx.lineWidth = Math.max(1, 2.5 * s); cx.strokeRect(x - 20 * s, y - 120 * s, 40 * s, 120 * s); cx.beginPath(); for (let i = 0; i < 4; i++) { cx.moveTo(x - 20 * s, y - i * 30 * s); cx.lineTo(x + 20 * s, y - (i + 1) * 30 * s); } cx.stroke(); paper(RR(x - 24 * s, y - 62 * s, 48 * s, 5 * s, 1), '#a8784a', { sh: 0, line: Math.max(0.5, s) }); break;
    case 'tempsign': cx.fillStyle = '#6a6a76'; cx.fillRect(x - 2 * s, y - 70 * s, 4 * s, 70 * s); cx.save(); cx.translate(0, -50 * s); box(76, 22, '#fffaf0'); cx.restore(); lbl('TEMPORARY', 57, '#c83838', 10); break;
    case 'light': cx.fillStyle = '#465064'; cx.fillRect(x - 2 * s, y - 100 * s, 4 * s, 100 * s); cx.fillStyle = th === 'data' ? 'rgba(88,216,255,.25)' : 'rgba(255,240,180,.25)'; cx.beginPath(); cx.moveTo(x - 4 * s, y - 100 * s); cx.lineTo(x - 30 * s, y); cx.lineTo(x + 30 * s, y); cx.lineTo(x + 4 * s, y - 100 * s); cx.fill(); break;
    case 'rack': box(44, 110, '#1a2438', { r: 2 }); for (let i = 0; i < 9; i++) { cx.fillStyle = ((T >> 3) + i * 3 + (x | 0)) % 5 ? '#58d8b0' : '#ff3a5a'; cx.fillRect(x - 16 * s, y - (100 - i * 11) * s, 4 * s, 3 * s); cx.fillStyle = '#2a3850'; cx.fillRect(x - 8 * s, y - (101 - i * 11) * s, 24 * s, 6 * s); } break;
    case 'cable': cx.strokeStyle = '#2a3850'; cx.lineWidth = Math.max(1, 3 * s); for (let i = 0; i < 3; i++) { cx.beginPath(); cx.moveTo(x - 20 * s, y - 140 * s); cx.quadraticCurveTo(x + (i - 1) * 10 * s, y - (40 - i * 12) * s, x + 20 * s, y - 140 * s); cx.stroke(); } break;
  }
}
// the arches over the track, as real shapes (they bend and climb with it)
function runArch(k, Z, P, lk) {
  const W = 1.5 * LANE + 20, q0 = P(0, 0, Z); const ch = G.run.mode === 'chase', dn = ch ? 130 : 70; if (!q0 || q0.d < dn) return; const s = q0.s;
  cx.save(); cx.globalAlpha = Math.min(1, (q0.d - dn) / (ch ? 140 : 90)); runArchDraw(k, Z, P, lk, W, s); cx.restore();
}
function runArchDraw(k, Z, P, lk, W, s) {
  const poly = (pts, col, wid, fill) => { const ps = pts.map(([X, Y]) => P(X, Y, Z)); if (ps.some(v => !v)) return null; cx.beginPath(); ps.forEach((v, i) => i ? cx.lineTo(v.x, v.y) : cx.moveTo(v.x, v.y)); if (fill) { cx.fillStyle = fill; cx.fill(); } if (col) { cx.strokeStyle = col; cx.lineWidth = Math.max(1, wid * s); cx.lineJoin = 'round'; cx.stroke(); } return ps; };
  const ring = (R, cy, n = 20) => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * 2 * i / n; return [Math.cos(a) * R, cy + Math.sin(a) * R]; });
  const arc = (Wd, H, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * i / n; return [-Math.cos(a) * Wd, Math.sin(a) * H]; });
  const label = (t, Y, c, sz, bg) => { const v = P(0, Y, Z); if (!v || s < 0.25) return; if (bg) paper(RR(v.x - t.length * sz * 0.34 * s - 6 * s, v.y - sz * 0.8 * s, t.length * sz * 0.68 * s + 12 * s, sz * 1.3 * s, 4 * s), bg, { sh: 1.5 * s, line: Math.max(0.6, s) }); text(t, v.x, v.y + sz * 0.3 * s, { size: sz * s, f: FT, al: 'center', c }); };
  switch (k) {
    case 'barn': poly([[-W, 0], [-W, 110], [0, 150], [W, 110], [W, 0]], '#b83a2a', 10); poly([[-W, 110], [W, 110]], '#8a2a20', 5); break;
    case 'barnface': poly([[-W - 20, 0], [-W - 20, 120], [0, 170], [W + 20, 120], [W + 20, 0]], '#b83a2a', 16); poly([[-W, 0], [-W + 30, 60], [-W, 120]], '#fffaf0', 4); poly([[W, 0], [W - 30, 60], [W, 120]], '#fffaf0', 4); label("JUNE'S", 140, '#fffaf0', 12); break;
    case 'canopy': poly([[-W, 0], [-W, 120]], '#8a8a96', 8); poly([[W, 0], [W, 120]], '#8a8a96', 8); poly([[-W - 30, 120], [W + 30, 120], [W + 30, 140], [-W - 30, 140]], '#c83838', 2, '#f4f0e8'); label('GAS-N-GO', 130, '#c83838', 13); break;
    case 'washface': poly([[-W, 0], [-W, 110], [W, 110], [W, 0]], '#3a64a8', 14); label('CAR WASH  $9 · NO REFUNDS', 118, '#fffaf0', 9, '#3a64a8'); break;
    case 'wash': poly([[-W, 0], [-W, 110], [W, 110], [W, 0]], '#5a8ac8', 6); for (const sd of [-1, 1]) { const v = P(sd * (W - 14), 50, Z); if (v) { cx.save(); cx.translate(v.x, v.y); cx.rotate(T * 0.2 * sd); for (let i = 0; i < 6; i++) { cx.rotate(1.047); cx.fillStyle = i % 2 ? '#58a8e8' : '#ff7ad8'; cx.fillRect(-3 * s, 0, 6 * s, 26 * s); } cx.restore(); } } break;
    case 'price': poly([[-W - 10, 0], [-W - 10, 150]], '#6a6a76', 8); poly([[W + 10, 0], [W + 10, 150]], '#6a6a76', 8); poly([[-W, 130], [W, 130], [W, 165], [-W, 165]], INK, 2, '#fffaf0'); label('PREMIUM 9.99 · AIR $2', 147, '#c83838', 12); break;
    case 'ring': poly(ring(W + 18, 50), '#4a5a44', 12); poly(ring(W + 18, 50), '#6a7a5a', 4); break;
    case 'brass': poly(ring(W + 16, 52), '#8a5a2a', 14); poly(ring(W + 16, 52), '#d8a85a', 5); break;
    case 'portal': poly(ring(W + 14, 56), '#2a3850', 10); poly(ring(W + 14, 56), (T >> 4) % 2 ? '#58d8ff' : '#58d8b0', 3); break;
    case 'rib': poly(arc(W + 60, 230), '#ffd23a', 10); poly(arc(W + 60, 230), '#465064', 3); break;
    case 'bunting': { const ps = poly(Array.from({ length: 11 }, (_, i) => [-W + i * W / 5, 110 - Math.sin(Math.PI * i / 10) * 18]), '#6a5a64', 1.5); if (ps) for (let i = 0; i < 10; i++) { const a = ps[i], b = ps[i + 1]; cx.fillStyle = ['#c83838', '#fffaf0', '#3a64a8'][i % 3]; cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.lineTo((a.x + b.x) / 2, (a.y + b.y) / 2 + 12 * s); cx.fill(); } poly([[-W, 0], [-W, 112]], '#8a8a96', 4); poly([[W, 0], [W, 112]], '#8a8a96', 4); break; }
    case 'balloon': for (const [X, Y] of arc(W, 130, 12)) { const v = P(X, Y, Z); if (v) paper(CI(v.x, v.y, 9 * s), ['#c83838', '#fffaf0', '#3a64a8'][Math.abs(Math.round(X)) % 3], { sh: 0, line: Math.max(0.5, s) }); } break;
    case 'hallfront': poly([[-W, 0], [-W, 130]], '#f4f0e8', 12); poly([[W, 0], [W, 130]], '#f4f0e8', 12); poly([[-W - 20, 130], [0, 165], [W + 20, 130], [-W - 20, 130]], '#d8d0c0', 3, '#f4f0e8'); label('TOWN HALL', 140, '#3a64a8', 11); break;
    case 'stage': poly([[-W, 0], [-W, 140], [W, 140], [W, 0]], '#8a1a2a', 14); label('TONIGHT: THE KEYNOTE', 150, '#ff7ad8', 10, '#1a0a1a'); break;
    case 'ck': poly([[-W, 0], [-W, 100]], '#fffaf0', 5); poly([[W, 0], [W, 100]], '#fffaf0', 5); label(EP().stamp || 'FILED!', 104, '#fffaf0', 12, '#ff5050'); break;
  }
}
function runItem(e, q) {
  cx.save(); cx.translate(q.x, q.y - 6 * q.s); const k = q.k * 1.15; cx.scale(k, k);
  if (e.t !== 'pate' && foundBefore(e.id)) cx.globalAlpha = 0.4;
  if (e.t === 'pate') drawPate(0, Math.sin(T * 0.1 + e.z) * 1.5); else if (e.t === 'J') drawJTok(0, 0, T); else drawNote(0, 0, T);
  cx.restore();
}
function runGate(q) {
  const s = q.s, w = 200 * s, h = 70 * s;
  cx.fillStyle = '#6a5a64'; cx.fillRect(q.x - w / 2, q.y - h, 4 * s, h); cx.fillRect(q.x + w / 2 - 4 * s, q.y - h, 4 * s, h);
  cx.save(); cx.translate(q.x, q.y - h); cx.rotate(-0.03); paper(RR(-w / 2, -12 * s, w, 22 * s, 4 * s), '#ffd23a', { sh: 2 * s }); text('NEXT ACT →', 0, 5 * s, { size: 13 * s, f: FT, al: 'center', c: INK }); cx.restore();
}
// the things that chase Zeke: one per episode
function drawThreat(kind, q, r) {
  const t = r.t, s = q.s * 0.85;
  cx.save(); cx.translate(q.x, q.y); cx.scale(s, s);
  paper(EL(0, 0, 110, 16), 'rgba(20,10,20,.3)', { sh: 0, line: 0 });
  if (kind === 'bale') { // June's last hay bale, wearing her sun hat
    cx.save(); cx.translate(0, -80); paper(CI(0, 0, 80), '#e2b85a', { sh: 3, line: 2 }); cx.rotate(t * 0.08);
    cx.strokeStyle = '#b8883a'; cx.lineWidth = 3; for (let i = 1; i < 5; i++) { cx.beginPath(); cx.arc(0, 0, i * 16, i, i + 4); cx.stroke(); } cx.restore();
    drawSunHat(0, -160, 4.5, Math.sin(t * 0.1) * 0.25);
  } else if (kind === 'yukon') { // Trish's Yukon, in reverse, nobody driving
    paper(RR(-100, -120, 200, 104, 14), '#f4f4f0', { sh: 3, line: 2 }); paper(RR(-74, -158, 148, 44, 10), '#9ac8e8', { sh: 0, line: 2 });
    paper(RR(-90, -40, 180, 22, 6), '#8a8a96', { sh: 0, line: 2 });
    for (const sx of [-70, 70]) paper(CI(sx, -70, 14), (T >> 3) % 2 ? '#ff4040' : '#ff9a9a', { sh: 0, line: 2 });
    text('YUKON', 0, -76, { size: 22, f: FT, al: 'center', c: '#8a8a96' }); text('TRISH', 0, -24, { size: 14, f: FT, al: 'center', c: INK });
    if (t % 90 === 0) sfx.honk();
  } else if (kind === 'wave') { // the whole town flushed at once
    paper(() => { cx.beginPath(); cx.moveTo(-150, 0); for (let x = -150; x <= 150; x += 10) cx.lineTo(x, -150 - Math.sin(x * 0.05 + t * 0.2) * 14 - Math.cos(x * 0.02) * 20); cx.lineTo(150, 0); cx.closePath(); }, '#5a6a3a', { sh: 3, line: 2 });
    cx.fillStyle = '#c8d8a0'; for (let x = -140; x <= 140; x += 18) { cx.beginPath(); cx.arc(x, -155 - Math.sin(x * 0.05 + t * 0.2) * 14 - Math.cos(x * 0.02) * 20, 9, 0, 7); cx.fill(); }
  } else if (kind === 'ballots') { // a landslide, as promised
    for (let i = 0; i < 9; i++) { const bx = -110 + (i % 4) * 66 + (Math.floor(i / 4) % 2) * 30, by = -20 - Math.floor(i / 4) * 46 - Math.abs(Math.sin(t * 0.15 + i)) * 12;
      cx.save(); cx.translate(bx, by); cx.rotate(Math.sin(t * 0.1 + i * 2) * 0.3); paper(RR(-28, -38, 56, 40, 4), '#f4f0e8', { sh: 2, line: 2 }); text('VOTE', 0, -12, { size: 14, f: FT, al: 'center', c: '#c83838' }); cx.restore(); }
  } else if (kind === 'sign') { // the TEMPORARY sign, rolling. It's permanent about it.
    cx.save(); cx.translate(0, -90); cx.rotate(Math.sin(t * 0.06) * 0.12); paper(CI(0, 0, 90), '#fffaf0', { sh: 3, line: 3 }); cx.rotate(t * 0.07);
    for (let i = 0; i < 8; i++) { cx.rotate(Math.PI / 4); cx.fillStyle = '#c83838'; cx.fillRect(-4, -90, 8, 30); } cx.restore();
    cx.save(); cx.translate(0, -90); cx.rotate(-0.08); paper(RR(-110, -20, 220, 40, 8), '#fffaf0', { sh: 2, line: 2 }); text('TEMPORARY', 0, 9, { size: 26, f: FT, al: 'center', c: '#c83838' }); cx.restore();
  } else if (kind === 'hum') { // the Keynote's note, coming down the pipe
    for (let i = 0; i < 5; i++) { const rr = ((t * 2 + i * 30) % 150) + 20; cx.strokeStyle = `rgba(255,122,216,${1 - rr / 170})`; cx.lineWidth = 8; cx.beginPath(); cx.arc(0, -90, rr, 0, 7); cx.stroke(); }
    paper(CI(0, -90, 30), '#ff7ad8', { sh: 2, line: 2 }); drawNoteGlyph(0, -92, '#fffaf0', 3);
  } else if (kind === 'bar') { // 0.49, installing itself early
    const pct = Math.min(99, 34 + Math.floor(65 * r.z / r.rows.length));
    paper(RR(-130, -150, 260, 120, 10), '#1a2a44', { sh: 3, line: 2 }); paper(RR(-130, -150, 260, 24, 10), '#3a64a8', { sh: 0, line: 2 });
    text('PATCH 0.49', -118, -133, { size: 15, f: FT, c: '#fffaf0' });
    paper(RR(-110, -100, 220, 26, 6), '#e8e8f0', { sh: 0, line: 2 }); paper(RR(-110, -100, 220 * pct / 100, 26, 6), '#58d8b0', { sh: 0, line: 0 });
    text(`INSTALLING ${pct}%`, 0, -50, { size: 18, f: FT, al: 'center', c: '#fffaf0' });
  }
  cx.restore();
}

// ======================= the season's runs =======================
// speed is rows a frame; len is rows. Later episodes run a little faster.
const RSPD = (ep, chase) => chase ? 0.082 + ep * 0.002 : 0.105 + ep * 0.003;
const RLEN = (ep, chase) => chase ? 330 + ep * 10 : 380 + ep * 10;
function runSpec(ep, chase, o) { return () => runAct(Object.assign({ mode: chase ? 'chase' : 'away', ep, seed: 1000 + ep * 97 + (chase ? 13 : 0), speed: RSPD(ep, chase), len: RLEN(ep, chase) }, o)); }

const e1run = runSpec(0, 0, { notes: ['0.47.1: The tractor lane is now a lane. It was a field.', '0.47.1: Hay bales now spawn in the road. On purpose.', "0.47.1: June's mailbox now has hats in it."], beats: [
  { at: 0.02, lines: [['beef', "Woof. (TRANSLATION: 'The tractor lane. Shortcut to the barn. I am faster. I am also a dog.')"]] },
  { at: 0.3, lines: [['hal', 'And they are running down the tractor lane.'], ['nigel', 'Which June has asked people not to run down, Hal.']] },
  { at: 0.7, lines: [['june', 'THAT IS MY HAY.']] }] });
const e1chase = runSpec(0, 1, { threat: 'bale', notes: ['0.47.1: Hay bales now roll. Downhill. At you.', '0.47.1: The sun hat now fits on things that are round.', '0.47.1: Gravity on the farm is now "enthusiastic".'], beats: [
  { at: 0.0, lines: [['zeke', 'Why is the hay bale wearing a hat.'], ['beef', "Woof. (TRANSLATION: 'RUN.')"]] },
  { at: 0.35, lines: [['hal', "It's gaining, Nigel."], ['nigel', "It's a hay bale, Hal. It's got no reason not to."]] },
  { at: 0.75, lines: [['june', 'That is my last bale. And my second-best hat.']] }] });

const e2run = runSpec(1, 0, { notes: ['0.47.2: The on-ramp is now an off-ramp. Both ways.', '0.47.2: Tires now stack themselves. Badly.', '0.47.2: Road cones are now load-bearing.'], beats: [
  { at: 0.02, lines: [['vern', 'The shoulder of the highway. Shortcut to the car wash. Two stars.']] },
  { at: 0.4, lines: [['hal', 'Running the shoulder at night.'], ['nigel', 'Vern says it is technically his. Vern says that about the moon.']] },
  { at: 0.8, lines: [['trish', 'IS THAT MY YUKON BACK THERE. No. Good. Keep it that way.']] }] });
const e2chase = runSpec(1, 1, { threat: 'yukon', notes: ['0.47.2: Vehicles can now reverse on their own.', '0.47.2: The Yukon no longer needs a Trish.', '0.47.2: Horns now honk in sentences.'], beats: [
  { at: 0.0, lines: [['zeke', "Trish's Yukon is in reverse."], ['zeke', 'Trish is not in the Yukon.']] },
  { at: 0.3, lines: [['trish', "GET OFF MY... wait, you're NOT on it. Then RUN."]] },
  { at: 0.7, lines: [['hal', 'Still reversing, Nigel.'], ['nigel', 'It has done four miles in reverse, Hal. That is a record for a Yukon.']] }] });

const e3run = runSpec(2, 0, { notes: ['0.47.2: The storm drain is now a slide. Brick charges for slides.', '0.47.2: Drain crates now float. Then stop floating.', '0.47.2: The pipes now hum along.'], beats: [
  { at: 0.02, lines: [['brick', 'Bro. The storm drain. Fastest way to the overflow. Five bucks.']] },
  { at: 0.45, lines: [['hal', 'Down the storm drain.'], ['nigel', 'Gary mopped this, Hal. Gary mops everything. It did not help.']] },
  { at: 0.8, lines: [['gary', '(Gary waves from a ladder. Gary is holding the mop.)']] }] });
const e3chase = runSpec(2, 1, { threat: 'wave', notes: ['0.47.2: Flushing is now synchronized. Town-wide.', '0.47.2: Sludge now has momentum.', '0.47.2: The main line now has a deep end. All of it.'], beats: [
  { at: 0.0, lines: [['zeke', 'Somebody flushed.'], ['brick', 'Bro. EVERYBODY flushed.']] },
  { at: 0.4, lines: [['hal', 'That is the entire town, Nigel. In a wave.'], ['nigel', 'Halftime at the big game, Hal. Everybody went at once.']] },
  { at: 0.75, lines: [['beef', "Woof. (TRANSLATION: 'I have smelled worse. I have rolled in worse. Run anyway.')"]] }] });

const e4run = runSpec(3, 0, { notes: ['0.47.3: The parade route now goes into the tear.', "0.47.3: Floats now float. Glenn's float floats away.", '0.47.3: Confetti is now a hazard. Legally.'], beats: [
  { at: 0.02, lines: [['glenn', 'The parade route! Follow it! It ends at me.']] },
  { at: 0.45, lines: [['hal', 'Down the parade route.'], ['nigel', 'The parade has left, Hal. The route has not.']] },
  { at: 0.8, lines: [['kael', 'Fourteen ballot boxes in the road. I counted them. Now there are twelve.']] }] });
const e4chase = runSpec(3, 1, { threat: 'ballots', notes: ['0.47.3: Landslide victories are now literal.', '0.47.3: Ballot boxes now vote with their feet.', '0.47.3: The recount is now coming toward you.'], beats: [
  { at: 0.0, lines: [['glenn', 'It is a landslide! A LANDSLIDE!'], ['zeke', 'He means it. He means it literally.']] },
  { at: 0.35, lines: [['hal', 'The ballots are coming down Main Street, Nigel.'], ['nigel', 'Every one of them says Glenn, Hal. Even the ones that are falling.']] },
  { at: 0.75, lines: [['kael', 'I have counted the ballots behind you. There are all of them.']] }] });

const e5run = runSpec(4, 0, { notes: ['0.47.4: The rim of the Dome is now a road. Todd disagrees.', '0.47.4: Scaffold crates now say TEMP. They mean it.', '0.47.4: Barriers are now 40% barrier.'], beats: [
  { at: 0.02, lines: [['todd', 'The rim is not a road. Nobody runs on the rim. ...You are running on the rim.']] },
  { at: 0.45, lines: [['hal', 'All the way round the rim of the Dome.'], ['nigel', 'The view is lovely, Hal. Do not look at the view.']] },
  { at: 0.8, lines: [['todd', 'I am writing this down. Running. On. Rim.']] }] });
const e5chase = runSpec(4, 1, { threat: 'sign', notes: ['0.47.4: Signs are now permanent. Except the TEMPORARY one.', '0.47.4: Round things now roll. Signs are now round.', '0.47.4: The Dome now slopes. Downhill. Toward you.'], beats: [
  { at: 0.0, lines: [['zeke', 'The TEMPORARY sign came loose.'], ['todd', 'That sign has been up for nine years. It picked today.']] },
  { at: 0.4, lines: [['hal', "It's rolling, Nigel."], ['nigel', 'Temporarily, Hal. It says so on it.']] },
  { at: 0.75, lines: [['glenn', 'That sign is city property! Stop running from city property!']] }] });

const e6run = runSpec(5, 0, { notes: ['0.47.5: The bass pipe now has a floor. Mostly.', '0.47.5: Brass crates now sound like brass.', '0.47.5: The hum is now 0.4 decibels louder. Per pipe.'], beats: [
  { at: 0.02, lines: [['kael', 'The bass pipe. Big enough to run down. It hums in your teeth. I counted my teeth.']] },
  { at: 0.45, lines: [['hal', 'Running down the bass pipe.'], ['nigel', 'It is in B flat, Hal. Everything down here is in B flat.']] },
  { at: 0.8, lines: [['feed', 'Stay tuned. You are almost at the good part. You are always almost at the good part.']] }] });
const e6chase = runSpec(5, 1, { threat: 'hum', notes: ['0.47.5: Notes now travel. Through pipe. At you.', '0.47.5: The Keynote now hits the high notes.', '0.47.5: Crescendos are now load-bearing.'], beats: [
  { at: 0.0, lines: [['zeke', 'The Keynote hit a note.'], ['zeke', 'The note is coming down the pipe.']] },
  { at: 0.4, lines: [['hal', 'It is a crescendo, Nigel.'], ['nigel', 'It is getting louder and closer, Hal. That is what a crescendo is.']] },
  { at: 0.75, lines: [['kael', 'Somebody has to fix the valves. Not now. Now, run.']] }] });

const e7run = runSpec(6, 0, { notes: ['0.48.9: The data bus is now a bus. Without seats.', '0.48.9: Packets now arrive in crates.', '0.48.9: Firewalls are now walls. Literal ones.'], beats: [
  { at: 0.02, lines: [['cache', 'The data bus. It is not a bus. You are running on it anyway. 2:53. Bzzt.']] },
  { at: 0.45, lines: [['hal', 'Racing down the data bus.'], ['nigel', 'Every packet in town is on this bus, Hal. Some of them are crates.']] },
  { at: 0.8, lines: [['cache', 'Eleven minutes. That is a lot of minutes. Mort says it is not.']] }] });
const e7chase = runSpec(6, 1, { threat: 'bar', notes: ['0.49: Installing early. Do not turn off your town.', '0.49: Progress bars are now physical.', '0.49: Estimated time remaining: you.'], beats: [
  { at: 0.0, lines: [['zeke', '0.49 started installing early.'], ['zeke', 'The progress bar is real now. It is behind me.']] },
  { at: 0.4, lines: [['cache', 'It is at sixty percent. When it is at a hundred, everything is 0.49. Bzzt.']] },
  { at: 0.75, lines: [['mort', 'Three o\'clock, meat. You have one minute. I am not selling this one.']] }] });
