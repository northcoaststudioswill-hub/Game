// GAPS: named jumps and transfers hidden around Scrap City. Landing one adds it to the combo; the
// first time pays bolts and logs it in Pause → City Goals. Detection only watches the player's state
// changes (takeoff → air → landing / rail catch), so it never touches the physics.
const box = (x0, x1, y0, y1, z0, z1) => (p) => p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1 && p.z >= z0 && p.z <= z1;
const any = (...fs) => (p) => fs.some((f) => f(p));
const ROOF1 = box(-50.3, -25.7, 8.9, 10.5, -50.3, -35.6), ROOF2 = box(-22.3, -2.7, 6.4, 8, -50.3, -35.6);
const ROOF3 = box(2.7, 22.3, 7.9, 9.5, -50.3, -35.6), ROOF4 = box(25.7, 50.3, 6.9, 8.5, -50.3, -35.6);
const CANAL_FLOOR = box(-90, 90, -4.3, -2.6, -78, -62);
const either = (a, b) => [(t, l) => (a(t) && b(l)) || (b(t) && a(l))];

export const GAPS = [
  { id: 'stairs', name: 'Terrace Stair Set', pts: 300, area: 'plaza terrace', from: box(-4, 4, 1.4, 3, -28, -25.2), to: box(-5, 5, -0.3, 0.3, -21, -10) },
  { id: 'robot', name: 'Over the Robot', pts: 1000, area: 'plaza fountain', over: true, forms: ['board', 'rubber'] },
  { id: 'bridge', name: 'Bridge Drop', pts: 250, area: 'canal bridge', from: box(-3.6, 3.6, -0.7, 2, -77.5, -62.5), to: CANAL_FLOOR },
  { id: 'plunge', name: 'Canal Plunge', pts: 400, area: 'canal street side', from: any(box(-10, -4.1, -0.4, 1.2, -62.6, -57), box(4.1, 10, -0.4, 1.2, -62.6, -57)), to: box(-90, 90, -4.3, -1.5, -78, -62.3) }, // the bank's lower slope counts: a transition landing
  { id: 'kicker', name: 'Drain Kicker Gap', pts: 200, area: 'canal floor', from: any(box(-42.5, -37.5, -3.95, -2.6, -72, -68), box(37.5, 42.5, -3.95, -2.6, -72, -68)), to: CANAL_FLOOR, minDist: 6 },
  { id: 'funbox', name: 'Funbox Gap', pts: 250, area: 'skatepark', pair: either(box(26.5, 31, -0.1, 1.3, -3, 3), box(36.2, 44, -0.2, 2.9, -4.5, 4.5)) },
  { id: 'fbdeck', name: 'Funbox to Deck', pts: 600, area: 'skatepark', pair: either(box(26.5, 31, -0.1, 1.3, -3, 3), any(box(44.1, 46.6, 2.6, 4, -8, 8), box(20.4, 22.9, 2.6, 4, -8, 8))) },
  { id: 'deck', name: 'Deck Drop', pts: 200, area: 'skatepark', from: any(box(44.1, 46.6, 2.6, 4, -8, 8), box(20.4, 22.9, 2.6, 4, -8, 8)), to: box(23, 44, -0.2, 0.9, -9, 9) },
  { id: 'alley1', name: 'Deli Alley Gap', pts: 500, area: 'shop rooftops (west)', pair: either(ROOF1, ROOF2) },
  { id: 'alley2', name: 'Steam Alley Gap', pts: 600, area: 'shop rooftops (middle)', pair: either(ROOF2, ROOF3) },
  { id: 'alley3', name: 'Arcade Alley Gap', pts: 500, area: 'shop rooftops (east)', pair: either(ROOF3, ROOF4) },
  { id: 'mezz', name: 'Mezzanine Drop', pts: 300, area: 'Galleria', from: box(-98, -60, 4.2, 6.5, -26, 26), to: box(-98, -60, -0.3, 0.5, -19, 19) },
  { id: 'fence', name: 'Fence Hop', pts: 300, area: 'canal', rails: ['Fence Rail', 'Canal Lip'] },
  { id: 'funrail', name: 'Funbox Transfer', pts: 250, area: 'skatepark', rails: ['Funbox Ledge', 'Funbox Rail'] },
  { id: 'piperoof', name: 'Pipe to Roof', pts: 400, area: 'shop rooftops', rails: ['Steam Pipe', 'Roof Ledge'] },
  { id: 'escal', name: 'Escalator Transfer', pts: 350, area: 'Galleria', rails: ['Mall Railing', 'Escalator Rail'] },
  { id: 'handrail', name: 'Handrail to Ledge', pts: 300, area: 'plaza terrace', rails: ['Handrail', 'Ledge'], near: [0, -25] },
  { id: 'spine', name: 'Spine Transfer', pts: 500, area: 'the Deep End', pair: either(box(82.5, 101.5, -3.3, -0.1, 70.2, 81.0), box(82.5, 101.5, -3.3, -0.1, 83.0, 93.8)) }, // spine faces, floor and walls on each side
  { id: 'dive', name: 'Diving Board', pts: 400, area: 'the Deep End', from: box(91.2, 92.8, 0.3, 1.3, 90.9, 96.3), to: box(82, 102, -3.4, 0.2, 70, 93.5) },
  { id: 'poolrail', name: 'Coping to Spine', pts: 350, area: 'the Deep End', rails: ['Coping', 'Spine'], near: [92, 82], nearR: 14 },
  { id: 'boxgap', name: 'Container Gap', pts: 450, area: 'the docks', pair: either(box(-6.2, 6.2, 5.1, 6.3, 112.6, 115.4), any(box(-23.2, -10.8, 5.1, 6.3, 112.6, 115.4), box(10.8, 23.2, 5.1, 6.3, 112.6, 115.4))) },
  { id: 'stackdive', name: 'Stack Dive', pts: 350, area: 'the docks', from: any(box(-23.2, -10.8, 5.1, 6.3, 112.6, 115.4), box(-6.2, 6.2, 5.1, 8.9, 112.6, 120.9), box(10.8, 23.2, 5.1, 6.3, 112.6, 115.4)), to: box(-60, 60, -0.3, 0.3, 106, 126) },
  { id: 'overpass', name: 'Overpass Gap', pts: 750, area: 'Rivet Road Overpass', from: box(50, 58, 4.8, 7, 72, 88), to: any(box(50, 58, 4.8, 7, 61.5, 67.2), box(52, 66, 4.3, 6, 50.6, 61.4)) },
  { id: 'overdrop', name: 'Flyover Drop', pts: 300, area: 'Rivet Road Overpass', from: box(50, 58, 4.8, 7, 61.5, 88), to: box(40, 74, -0.3, 0.6, 56, 104), minDist: 3 },
  { id: 'nest', name: 'Into the Nest', pts: 900, area: 'the Lockup roof', from: box(-34, -18, 6.3, 7, 12, 26), to: box(-25.5, -18.1, 10.5, 12, 12.3, 19.7) },
  { id: 'catwalk', name: 'Catwalk Leap', pts: 500, area: 'Billboard Row', pair: either(box(121.8, 124.2, 3.5, 5, 50, 58), box(121.8, 124.2, 6.7, 8.2, 39, 48)) },
  { id: 'perch', name: 'Pigeon Flight', pts: 1200, area: 'the Perch', from: box(121.8, 124.2, 8.3, 11, 27.5, 34), to: box(105.5, 108.5, 5.6, 7.5, 20.5, 23.5) },
  { id: 'boxcar', name: 'Boxcar Hop', pts: 350, area: 'the Rail Yard', pair: [(t, l) => { const car = (p) => p.y > 3.9 && p.y < 5 && Math.abs(p.z - 118.5) < 1.7 && [[64, 76], [79, 91], [94, 106]].findIndex(([a, b]) => p.x >= a && p.x <= b); const a = car(t), b = car(l); return a >= 0 && b >= 0 && a !== b && a !== false && b !== false; }] },
  { id: 'laststop', name: 'Last Stop', pts: 600, area: 'the Rail Yard', from: box(94, 106, 3.9, 5, 116.8, 120.2), to: box(109, 123, 3.7, 5.2, 116.6, 120.4) },
  { id: 'gondola', name: 'Into the Gondola', pts: 300, area: 'the Rail Yard', from: (p) => !(p.x > 82 && p.x < 96 && Math.abs(p.z - 111) < 1.5), to: box(82.2, 95.8, 0.9, 2.2, 109.7, 112.3) },
  { id: 'feature', name: 'Feature Presentation', pts: 800, area: 'the Starlite Drive-In', from: box(-100, -72, 12.6, 14, 123.3, 124.7), to: box(-106, -62, -0.3, 1, 98, 123.3) },
  { id: 'rowhop', name: 'Row Hopper', pts: 250, area: 'the Starlite Drive-In', pair: [(t, l) => { const row = (p) => p.x > -98 && p.x < -74 && p.y > 0.2 && p.y < 0.9 ? [105.5, 112, 118.5].findIndex((z) => Math.abs(p.z - z) < 1.2) : -1; const a = row(t), b = row(l); return a >= 0 && b >= 0 && Math.abs(a - b) >= 1; }] },
  { id: 'whhop', name: 'Warehouse Hop', pts: 450, area: 'the warehouse roofs', pair: [(t, l) => { const roof = (p) => p.z < -89.4 && p.z > -112.6 && p.y > 9.5 ? [[-110.3, -75.7, 10.4], [-72.3, -37.7, 14.4], [-34.3, 0.3, 18.4], [3.7, 38.3, 10.4], [41.7, 76.3, 14.4], [79.7, 114.3, 18.4]].findIndex(([a, b, y]) => p.x >= a && p.x <= b && Math.abs(p.y - y) < 1.4) : -1; const a = roof(t), b = roof(l); return a >= 0 && b >= 0 && Math.abs(a - b) === 1; }] },
  { id: 'resspine', name: 'Spillway Spine', pts: 500, area: 'the Old Reservoir', pair: either(box(108, 116, -4.3, -2.2, -79, -75.0), box(108, 116, -4.3, -2.2, -75.0, -71)) },
  { id: 'valvedrop', name: 'Valve Drop', pts: 450, area: 'the Old Reservoir', from: box(115.5, 120.5, 2.9, 4.5, -80.5, -75.5), to: box(95, 125, -4.3, -1, -88, -62) },
  { id: 'mainhop', name: 'Water Main Hop', pts: 400, area: 'the Old Reservoir', rails: ['Water Main', 'Spillway Spine'] },
  { id: 'whplunge', name: 'Rooftop Plunge', pts: 700, area: 'the warehouse roofs', from: box(-34.3, 0.3, 18, 20, -112.3, -89.7), to: box(3.7, 38.3, 10, 11.6, -112.3, -89.7) },
  { id: 'drain', name: 'Ledge to Pipe', pts: 250, area: 'canal floor', rails: ['Ledge', 'Drain Pipe'], near: [-62, -68] },
];

export class Gaps {
  constructor(game) {
    this.g = game; this.found = {};
    this.prev = 'ground'; this.take = null; this.lastPos = { x: 0, y: 0, z: 0 }; this.lastRail = null;
    this.robotTop = null;
  }
  serialize() { return { found: this.found }; }
  load(s) { this.found = (s && s.found) || {}; }
  get count() { return Object.keys(this.found).length; }

  update() {
    const P = this.g.player, s = P.state, prev = this.prev;
    const air = s === 'air', wasAir = prev === 'air';
    if (!air) {
      this.lastPos = { x: P.pos.x, y: P.pos.y, z: P.pos.z };
      this.lastRail = s === 'grind' ? P.rail?.name || null : null;
    }
    if (s === 'bail' || P.mode === 'foot') this.take = null;
    else if (air && !wasAir) {
      // takeoff: from the ground, a rail or a wall
      this.take = { ...this.lastPos, rail: prev === 'grind' ? this.lastRail : null, overRobot: false };
    } else if (air && this.take) {
      if (this.robotTop === null) this.robotTop = this.g.world.ground(0, 4, 60, { normal: P.normal.clone() }).y;
      if (Math.hypot(P.pos.x, P.pos.z - 4) < 2.4 && P.pos.y > this.robotTop + 0.2) this.take.overRobot = true;
    } else if (!air && wasAir && this.take) {
      const t = this.take, l = { x: P.pos.x, y: P.pos.y, z: P.pos.z, rail: s === 'grind' ? P.rail?.name : null };
      this.take = null;
      if (s !== 'bail') this.check(t, l, s);
    }
    this.prev = s;
  }
  check(t, l, s) {
    const mode = this.g.player.mode;
    for (const q of GAPS) {
      if (!(q.forms || ['board']).includes(mode)) continue;
      let hit = false;
      if (q.over) hit = t.overRobot && s !== 'grind';
      else if (q.rails) {
        const [a, b] = q.rails;
        hit = s === 'grind' && t.rail && l.rail && ((t.rail === a && l.rail === b) || (t.rail === b && l.rail === a));
        if (hit && q.near) hit = Math.hypot(t.x - q.near[0], t.z - q.near[1]) < (q.nearR || 12) && Math.hypot(l.x - q.near[0], l.z - q.near[1]) < (q.nearR || 12);
      } else if (s !== 'grind') {
        if (q.pair) hit = q.pair[0](t, l);
        else hit = q.from(t) && q.to(l) && (!q.minDist || Math.hypot(l.x - t.x, l.z - t.z) >= q.minDist);
      }
      if (hit) this.award(q);
    }
  }
  award(q) {
    const g = this.g;
    g.combo.add(q.name, q.pts, 0.5);
    g.hud.gap?.(q.name);
    g.sessions?.onGap(q.id, q.name);
    g.diy?.onGap(q.id);
    g.runs?.onGap(q.id);
    if (!this.found[q.id]) {
      this.found[q.id] = true;
      const bolts = Math.round(q.pts / 20);
      g.boltCount += bolts;
      g.hud.toast(`NEW GAP: ${q.name} (+${bolts} bolts) · ${this.count}/${GAPS.length} found`, 'good');
      g.audio.bigCollect?.(); g.input.rumble(0.35, 0.45, 180);
      if (this.count === GAPS.length) g.hud.toast('Every gap in Scrap City found!', 'good');
      g.save();
    } else g.audio.trick?.();
  }
  render() {
    const el = document.querySelector('#gapList'); if (!el) return;
    el.innerHTML = GAPS.map((q) => this.found[q.id]
      ? `<li class="done"><i>✔</i><span>${q.name}</span><b>${q.pts}</b></li>`
      : `<li><i></i><span>??? <small>(${q.area})</small></span><b>${q.pts}</b></li>`).join('');
    document.querySelector('#gapCount').textContent = `${this.count}/${GAPS.length}`;
  }
}
