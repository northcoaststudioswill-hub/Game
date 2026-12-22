// Pause-menu city map. The static layer is drawn once from the collision
// world (rooftops get lighter with height, ramps and pits stand out); the
// live layer adds Kip, Moxie, the objective, NPCs, checkpoints and goals.
// Sized for reading from the couch.
import { glyph, glyphDevice } from './glyphs.js';

const EXT = 132; // world half-size shown
const DISTRICTS = [
  ['FURNACE HALL', 3200, -102], ['SLAG BOWL', 3228, 16], ['CONVEYOR', 3156, 10],
  ['PLAZA', 0, 2], ['SHOP ROW', 0, -40], ['DRY CANAL', 0, -70], ['SKATEPARK', 34, -6], ['CONSTRUCTION', 76, 4],
  ['GALLERIA', -80, -20], ['JUNKYARD', 10, 70], ['THE PLAYGROUND', -93, 104], ['WAREHOUSES', 0, -100], ['DEEP END', 92, 82], ['LIGHTWORKS', 96, -52], ['DIM LOT', 84, 44], ['THE DOCKS', -30, 105], ['BIG HALF', 106, -32], ['BILLBOARDS', 112, 56], ['RAIL YARD', 94, 115], ['DRIVE-IN', -86, 112], ['OVERPASS', 54, 96],
];

export class CityMap {
  constructor(game) {
    this.g = game;
    this.canvas = document.querySelector('#mapCanvas');
    this.base = document.createElement('canvas');
    this.zoom = 1; this.cx = 0; this.cz = 0; this.ox = 0; this.oz = 0;
    // touch: drag to pan, buttons to zoom
    let last = null;
    this.canvas.addEventListener('touchstart', (e) => { const t = e.touches[0]; last = { x: t.clientX, y: t.clientY }; e.stopPropagation(); }, { passive: true });
    this.canvas.addEventListener('touchmove', (e) => {
      const t = e.touches[0]; if (!last) return;
      const k = (EXT * 2 / this.zoom) / (this.canvas.clientWidth || 1);
      this.cx -= (t.clientX - last.x) * k; this.cz -= (t.clientY - last.y) * k; last = { x: t.clientX, y: t.clientY };
      this.clampView(); this.draw(); e.preventDefault();
    }, { passive: false });
    this.canvas.addEventListener('touchend', () => { last = null; });
    document.querySelector('#mapHint').addEventListener('click', (e) => {
      const b = e.target.closest('[data-zoom]'); if (!b) return;
      this.setZoom(+b.dataset.zoom > 0);
    });
  }
  setZoom(zin) {
    this.zoom = Math.max(1, Math.min(3, this.zoom * (zin ? 1.5 : 1 / 1.5)));
    if (this.zoom > 1 && this.cx === 0 && this.cz === 0) { const p = this.g.player.pos; this.cx = p.x; this.cz = p.z; }
    this.clampView(); this.draw(); this.g.audio.uiMove();
  }
  // world -> base-canvas pixels (north/-z is up, like the compass)
  px(x, z, S) { return [(x - this.ox + EXT) / (EXT * 2) * S, (z - this.oz + EXT) / (EXT * 2) * S]; }
  buildBase() {
    const D = this.g.districts?.current; this.ox = D?.centre[0] || 0; this.oz = D?.centre[1] || 0; this.builtFor = D?.id || 'city';
    const S = 1024, c = this.base; c.width = c.height = S;
    const g = c.getContext('2d');
    g.fillStyle = '#3b2f45'; g.fillRect(0, 0, S, S);
    // ground tint
    const [gx, gz, gw] = { pier: [958, 58, 144], canyon: [1758, -202, 144], hill: [-1102, -202, 144], yard: [-1902, 58, 144], flats: [-2816, -77, 256], works: [3140, -146, 206] }[this.builtFor] || [-128, -128, 256];
    g.fillStyle = '#5a4d5e'; g.fillRect(...this.px(gx, gz, S), gw / (EXT * 2) * S, gw / (EXT * 2) * S);
    for (const p of this.g.world.pits) {
      if (p.noMap) continue;
      const [x0, z0] = this.px(p.x0, p.z0, S), [x1, z1] = this.px(p.x1, p.z1, S);
      g.fillStyle = p.y < -5 ? '#2a3a4a' : '#304a5a'; g.fillRect(x0, z0, x1 - x0, z1 - z0);
    }
    const cols = this.g.world.colliders.filter((c) => !c.tags.ghost && c.y1 > 0.15 && c.br < 70).sort((a, b) => a.y1 - b.y1);
    for (const c of cols) {
      const h = Math.max(0, Math.min(1, c.y1 / 12));
      const shade = Math.round(120 + h * 110);
      g.fillStyle = c.type === 'ramp' ? '#c58a4a' : c.tags.pushable ? '#e0a040' : `rgb(${shade},${shade - 14},${shade + 8})`;
      g.strokeStyle = '#1a1220'; g.lineWidth = 1.5;
      g.beginPath();
      if (c.type === 'cyl') {
        const [x, z] = this.px(c.x, c.z, S); g.arc(x, z, c.r / (EXT * 2) * S, 0, Math.PI * 2);
      } else {
        const pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const [wx, wz] = c.dirToWorld(a * c.hx, b * c.hz); return this.px(c.x + wx, c.z + wz, S); });
        g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.closePath();
      }
      g.fill(); g.stroke();
    }
    // rails
    g.strokeStyle = '#3ff2d6'; g.lineWidth = 2;
    for (const r of this.g.world.rails) {
      if (!r.points || r.points.length < 2) continue;
      g.beginPath(); r.points.forEach((p, i) => { const [x, z] = this.px(p.x, p.z, S); if (i) g.lineTo(x, z); else g.moveTo(x, z); });
      if (r.loop) g.closePath(); g.stroke();
    }
    // district names
    g.font = '900 26px Bungee, "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const walls = this.g.entities?.crackWalls || [], secret = walls.map((w) => (w.broken ? 1 : 0)).join('');
    const hidden = { SUBSTATION: 'substation', CISTERN: 'cistern', 'ENGINE SHED': 'shed' };
    for (const [n0, x, z] of [...DISTRICTS, ['TUNNEL', 122, 75], ['TUNNEL', -122, -19], ['RUSTWAY', -2638, 95], ['SPILLWAY', -2678, 164], ['GARAGE', -2594, 98], ['SKYVIEW DRIVE-IN', -2802, 41], ['FREEWAY', -2778, 171], ['BOX YARD', -2576, 65], ['SETTLING TANK', -2596, 133], ['SUBSTATION', -2574, 18], ['TO CITY', -2550, 142], ['SEA BOWL', 980, 146], ['BOARDWALK', 983, 66], ['SEA WALL', 1009, 182], ['PIER', 1068, 120], ['CLAM SHACK', 984, 90], ['TO CITY', 950, 142], ['TUNNEL', 122, -104], ['RESERVOIR', 1840, -172], ['DAM', 1885, -205], ['LAST CHANCE', 1776, -150], ['MOTEL POOL', 1843, -108], ['SUNDOWN MOTEL', 1848, -66], ['SPINE', 1780, -104], ['TO CITY', 1750, -142], ['TUNNEL', -122, -104], ['BOMB HILL', -1012, -131], ['SWITCHBACK', -1016, -105], ['STEPS', -1078, -100], ['AQUEDUCT', -1077, -184], ['BELL TOWER', -1088, -82], ['PLAZA', -1030, -66], ['COURTYARD', -1030, -170], ['MULE TRACK', -993, -153], ['TO CITY', -950, -142], ['CISTERN', -1126, -170], ['TUNNEL', -122, 104], ['PLATFORM 1', -1840, 128], ['PLATFORM 2', -1858, 111], ['BOXCARS', -1855, 96], ['THE HUMP', -1791, 87], ['TURNTABLE', -1868, 72], ['ROUNDHOUSE', -1893, 84], ['ENGINE SHED', -1918, 66], ['FOOTBRIDGE', -1824, 90], ['STATION', -1846, 150], ['LOADING DOCK', -1845, 165], ['COALING TOWER', -1784, 66], ['TANKER', -1865, 107], ['TO CITY', -1750, 142]]) {
      const n = hidden[n0] && !walls.find((w) => w.id === hidden[n0])?.broken ? '???' : n0;
      const [px, pz] = this.px(x, z, S);
      g.lineWidth = 6; g.strokeStyle = 'rgba(26,18,32,.85)'; g.strokeText(n, px, pz);
      g.fillStyle = '#fff3dc'; g.fillText(n, px, pz);
    }
    this.built = true; this.builtSecret = secret;
  }
  open() {
    if (!this.built || this.builtSecret !== (this.g.entities?.crackWalls || []).map((w) => (w.broken ? 1 : 0)).join('') || this.builtFor !== (this.g.districts?.current.id || 'city')) this.buildBase();
    const p = this.g.player.pos;
    this.cx = p.x - this.ox; this.cz = p.z - this.oz; this.zoom = 1;
    this.draw();
    document.querySelector('#mapHint').innerHTML = glyphDevice() === 'touch'
      ? '<span>Drag to pan · tap a place to travel</span><button class="zb" data-zoom="1" aria-label="Zoom in">＋</button><button class="zb" data-zoom="-1" aria-label="Zoom out">－</button>'
      : `<span>${glyph('look')} pan</span><span>${glyph('ok')} travel</span><span>${glyph('formPrev')}${glyph('formNext')} zoom</span><span>${glyph('back')} close</span>`;
  }
  // called each frame while the map is open (pause loop)
  update(dt) {
    const inp = this.g.input;
    // the right stick pans (the left stick and D-pad pick a place to travel to)
    // (look is a per-frame camera turn, about 2.5 × dt at full tilt: turn it back into a stick position)
    // (the game clock is stopped in the pause menu, so use the input's own frame time)
    const rdt = inp.lastDt || dt, k = rdt > 0 ? 1 / (2.5 * rdt) : 0, cl = (v) => Math.max(-1, Math.min(1, v * k));
    const m = { x: cl(inp.look.x), y: cl(inp.look.y) }, sp = 90 / this.zoom * rdt;
    if (Math.abs(m.x) < 0.15) m.x = 0; if (Math.abs(m.y) < 0.15) m.y = 0;
    if (m.x || m.y) { this.cx += m.x * sp; this.cz += m.y * sp; this.clampView(); this.draw(); }
    const zin = inp.take('formNext', 0) || inp.take('rotR', 0), zout = inp.take('formPrev', 0) || inp.take('rotL', 0);
    if (zin || zout) this.setZoom(zin);
  }
  clampView() {
    const half = EXT / this.zoom;
    this.cx = Math.max(-EXT + half, Math.min(EXT - half, this.cx));
    this.cz = Math.max(-EXT + half, Math.min(EXT - half, this.cz));
    if (this.zoom === 1) { this.cx = 0; this.cz = 0; }
    this.cx = this.cx || 0; this.cz = this.cz || 0;
  }
  draw() {
    const cv = this.canvas, D = cv.clientWidth || 600, dpr = Math.min(2, devicePixelRatio || 1);
    if (cv.width !== Math.round(D * dpr)) { cv.width = cv.height = Math.round(D * dpr); }
    const g = cv.getContext('2d'), S = cv.width;
    this.clampView();
    const half = EXT / this.zoom;
    const B = this.base.width, sx = (this.cx - half + EXT) / (EXT * 2) * B, sz = (this.cz - half + EXT) / (EXT * 2) * B, sw = B / this.zoom;
    g.imageSmoothingEnabled = true;
    g.drawImage(this.base, sx, sz, sw, sw, 0, 0, S, S);
    const toS = (x, z) => [(x - this.ox - (this.cx - half)) / (half * 2) * S, (z - this.oz - (this.cz - half)) / (half * 2) * S];
    const k = S / 600;
    const dot = (x, z, col, r, label) => {
      const [a, b] = toS(x, z);
      g.beginPath(); g.arc(a, b, r * k, 0, Math.PI * 2); g.fillStyle = col; g.fill(); g.lineWidth = 3 * k; g.strokeStyle = '#1a1220'; g.stroke();
      if (label) { g.font = `800 ${13 * k}px Rubik, sans-serif`; g.textAlign = 'center'; g.lineWidth = 4 * k; g.strokeStyle = '#1a1220'; g.strokeText(label, a, b - r * k - 8 * k); g.fillStyle = '#fff3dc'; g.fillText(label, a, b - r * k - 8 * k); }
    };
    const e = this.g.entities;
    for (const [p] of e.checkpoints) dot(p.x, p.z, '#8be08b', 4);
    for (const n of e.npcs) dot(n.p.x, n.p.z, '#5a8af2', 7, n.name.split(' ')[0]);
    dot(-74, 70, '#ff7a3a', 6, 'Toolbox');
    for (const goal of this.g.goals?.markers() || []) dot(goal.x, goal.z, '#ffd23f', 5);
    const o = this.g.missions.objective();
    if (o.at) {
      const [a, b] = toS(o.at.x, o.at.z), t = performance.now() / 300;
      g.beginPath(); g.arc(a, b, (14 + Math.sin(t) * 3) * k, 0, Math.PI * 2); g.lineWidth = 4 * k; g.strokeStyle = '#ff4fa3'; g.stroke();
      dot(o.at.x, o.at.z, '#ff4fa3', 6);
    }
    for (const sp of this.g.spots?.list || []) if (this.g.spots.s.found[sp.id]) dot(sp.at[0], sp.at[2], '#ffb020', 5, sp.name.replace(/^The /, ''));
    const m = this.g.moxie.pos; dot(m.x, m.z, '#35d6e8', 5);
    // Kip: arrow pointing along his heading
    const pl = this.g.player, [px, pz] = toS(pl.pos.x, pl.pos.z);
    g.save(); g.translate(px, pz); g.rotate(Math.PI - pl.yaw);
    g.beginPath(); g.moveTo(0, -14 * k); g.lineTo(10 * k, 10 * k); g.lineTo(0, 5 * k); g.lineTo(-10 * k, 10 * k); g.closePath();
    g.fillStyle = '#ffd23f'; g.fill(); g.lineWidth = 3 * k; g.strokeStyle = '#1a1220'; g.stroke(); g.restore();
    document.querySelector('#mapObj').textContent = o.text;
  }
}
