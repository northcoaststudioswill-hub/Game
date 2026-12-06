// PLACES: Scrap City's named points of interest, and the title card that names each one the first time
// Kip rides in, the way the Underground games named a level as you arrived. After that, coming back to a
// place shows just its name, small, so you always know where you are. Places found are saved, counted in
// Records and listed in City Goals; finding every one pays a bonus. Zones are checked in order, so a
// smaller place listed first (the roofs, the skatepark) wins over the bigger one around it.
const box = (x0, x1, z0, z1, y0 = -99, y1 = 99) => ({ x0, x1, z0, z1, y0, y1 });
export const PLACES = [
  { id: 'rooftops', name: 'Rooftop Run', line: 'Three roofs, one plank, no handrail.', zone: box(-112, 116, -114, -88, 8) },
  { id: 'warehouses', name: 'Warehouse Row', line: 'Full of things nobody came back for.', zone: box(-112, 116, -114, -86) },
  { id: 'reservoir', name: 'The Old Reservoir', line: 'Drained the same year as the canal. Nobody told the frogs.', zone: box(94, 126, -89, -61) },
  { id: 'canal', name: 'The Dry Canal', line: 'Nine years without water. Best skating in the city.', zone: box(-92, 92, -80, -60, -99, -0.6) },
  { id: 'shoprow', name: 'Shop Row', line: 'Shutters down, signs still lit.', zone: box(-52, 42, -58, -30) },
  { id: 'galleria', name: 'The Galleria', line: 'Best mall in the world, till the lights went out.', zone: box(-100, -58, -28, 28) },
  { id: 'lightworks', name: 'LUX Lightworks', line: 'The searchlight factory. One lamp still burns.', zone: box(98, 124, -60, -36) },
  { id: 'bighalf', name: 'The Big Half', line: 'Chip built it out of leftover tower.', zone: box(96, 124, -34, 4) },
  { id: 'skatepark', name: 'The Skatepark', line: 'The only place in town built for this on purpose.', zone: box(16, 46, -24, 18) },
  { id: 'tower', name: 'Chip\'s Tower', line: 'Nine floors. No money for a tenth.', zone: box(46, 96, -32, 32) },
  { id: 'billboards', name: 'Billboard Row', line: 'Every sign sells something that closed.', zone: box(100, 126, 36, 70) },
  { id: 'diner', name: 'The Spoke & Spatula', line: 'Open all night. The coffee is a dare.', zone: box(48, 66, 44, 60) },
  { id: 'dimlot', name: 'The Dim Lot', line: 'Where the lamps go dark first.', zone: box(66, 100, 32, 62) },
  { id: 'deepend', name: 'The Deep End', line: 'A pool with no water and no lifeguard.', zone: box(78, 104, 66, 98) },
  { id: 'flyover', name: 'Rivet Road Flyover', line: 'A road that goes up and just stops.', zone: box(48, 76, 60, 100) },
  { id: 'junkyard', name: 'The Junkyard', line: 'Clank territory. Keep out. Nobody does.', zone: box(-20, 40, 42, 96) },
  { id: 'playground', name: 'The Playground', line: 'An empty lot and a toolbox. Build what you like.', zone: box(-118, -68, 48, 98) },
  { id: 'drivein', name: 'Starlite Drive-In', line: 'Last show, 1987. The screen\'s still standing.', zone: box(-106, -64, 100, 128) },
  { id: 'railyard', name: 'The Rail Yard', line: 'Old Ironworks No. 9 never left.', zone: box(62, 126, 100, 128) },
  { id: 'docks', name: 'The Docks', line: 'The ships stopped coming. Pinch didn\'t.', zone: box(-64, 62, 98, 128) },
  { id: 'rustave', name: 'Rust Avenue', line: 'The long way round. Traffic optional.', zone: box(-127, -100, -80, 46) },
  { id: 'plaza', name: 'The Plaza', line: 'Clanky, the fountain and Nana\'s bench.', zone: box(-44, 16, -30, 36) },
];
const BONUS = 100;

export class Places {
  constructor(game) {
    this.g = game; this.list = PLACES; this.s = { found: {} };
    this.cur = null; this.last = {}; this.t = 0; this.queue = [];
    this.el = document.getElementById('placeCard');
  }
  get found() { return PLACES.filter((p) => this.s.found[p.id]).length; }
  get total() { return PLACES.length; }
  serialize() { return { found: { ...this.s.found } }; }
  load(s) { this.s = { found: { ...(s?.found || {}) } }; this.cur = null; this.last = {}; this.hide(); }
  at(p) {
    for (const q of PLACES) { const z = q.zone; if (p.x >= z.x0 && p.x <= z.x1 && p.z >= z.z0 && p.z <= z.z1 && p.y >= z.y0 && p.y <= z.y1) return q; }
    return null;
  }
  // quiet while a scene, a dialogue, the opening or Nana's tour has the screen
  busy() { const g = this.g; return g.state !== 'play' || g.dlg || g.cine?.on || g.opening?.cine || g.opening?.line || g.playground?.building; }

  update(dt) {
    const g = this.g; this.t += dt;
    if (this.showT > 0) { this.showT -= dt; if (this.showT <= 0) this.hide(); }
    if (this.busy()) return;
    const q = this.at(g.player.pos);
    if (!q || q === this.cur) { if (!q) this.cur = null; return; }
    this.cur = q;
    if (!this.s.found[q.id]) this.discover(q);
    else if (this.t - (this.last[q.id] ?? -99) > 45) this.show(q, false);
    this.last[q.id] = this.t;
  }
  discover(q) {
    const g = this.g;
    this.s.found[q.id] = 1;
    this.show(q, true);
    g.audio?.collect?.(10);
    if (this.found === this.total) {
      g.addBolts?.(BONUS, g.player.pos.clone()); g.celebrate?.();
      g.hud.toast(`Every place in Scrap City found. You know this town now. +${BONUS} bolts`, 'good');
    }
    g.save?.();
  }
  show(q, first) {
    const el = this.el || (this.el = document.getElementById('placeCard')); if (!el) return;
    el.querySelector('b').textContent = q.name;
    el.querySelector('span').textContent = first ? q.line : '';
    el.querySelector('i').textContent = first ? `New place · ${this.found}/${this.total}` : '';
    el.classList.toggle('small', !first);
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
    this.showT = first ? 3.6 : 1.8;
  }
  hide() { this.el?.classList.remove('on'); this.showT = 0; }
  render() {
    const el = document.querySelector('#placeList'); if (!el) return;
    el.innerHTML = PLACES.map((q) => this.s.found[q.id]
      ? `<li class="done"><i>✔</i><span>${q.name} <small>${q.line}</small></span><b></b></li>`
      : '<li><i></i><span>??? <small>Somewhere in the city</small></span><b></b></li>').join('');
    const c = document.querySelector('#placeCount'); if (c) c.textContent = `${this.found}/${this.total}`;
  }
}
