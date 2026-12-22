// Navigation: your own map pin (device → Map → "Pin a place") and the compass strip along the top of each view.
// A pin becomes your waypoint (it beats the story objective until you reach it); arriving clears it.
// The compass shows N/E/S/W, your objective, home, your partner and your pin, relative to where your camera faces.
import { BUILDINGS, DISCOVERIES } from '../world/layout.js';
import { WAYPOSTS } from './wayposts.js';

const HOME = { x: 124, z: 44 };
const wrap = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };

export class Nav {
  constructor(game) { this.game = game; }
  pin(p) { return p.rec.pin || null; }
  setPin(p, x, z, name) { p.rec.pin = { x, z, name }; this.game.toast(p, `📍 Pinned: ${name}. Follow the marker.`); this.game.audio.sfx('tick'); }
  clear(p) { p.rec.pin = null; }
  /** Places you can pin. */
  places(p) {
    const g = this.game, out = [];
    out.push(['🏡 Brightwater House', HOME.x, HOME.z]);
    for (const b of BUILDINGS) if (b.id !== 'home' && b.name) out.push([`🏠 ${b.name}`, b.x, b.z]);
    for (const [id, w] of Object.entries(WAYPOSTS)) if (g.wayposts && g.wayposts.on(id)) out.push([`✦ ${w.name}`, w.x, w.z]);
    for (const d of DISCOVERIES) if (g.state.discovered[d.id]) out.push([`🔎 ${d.name}`, d.x, d.z]);
    if (g.pois) out.push(...g.pois.places());
    for (const v of g.vehicles.owned()) out.push([`🚗 Your ${v.spec.name || v.type}`, v.x, v.z]);
    return out;
  }
  menu(p) {
    const g = this.game, q = g.partnerOf(p), o = [];
    if (p.rec.pin) o.push({ label: `✖ Clear pin (${p.rec.pin.name})`, fn: () => { this.clear(p); g.dialogue.close(p); g.toast(p, 'Pin cleared.'); } });
    if (p.loc === 'world') o.push({ label: '📍 Right here (to come back later)', fn: () => { g.dialogue.close(p); this.setPin(p, p.pos.x, p.pos.z, `Marked spot`); } });
    if (q && q.loc === 'world') o.push({ label: `👥 Where ${q.name} is now`, fn: () => { g.dialogue.close(p); this.setPin(p, q.pos.x, q.pos.z, `${q.name}'s spot`); } });
    for (const [name, x, z] of this.places(p)) o.push({ label: name, fn: () => { g.dialogue.close(p); this.setPin(p, x, z, name.replace(/^\S+ /, '')); } });
    o.push({ label: 'Close', fn: () => g.dialogue.close(p) });
    p.dialog = { kind: 'shop', title: 'Pin a place', sub: p.name, text: 'Your pin shows on the compass and the map, and becomes your waypoint until you arrive.', sel: 0, options: o };
  }
  update() {
    for (const p of this.game.players) {
      const pin = p && p.rec.pin; if (!pin || pin.job || p.loc !== 'world') continue; // a job moves its own marker along
      if (Math.hypot(pin.x - p.pos.x, pin.z - p.pos.z) < 7) { this.game.toast(p, `📍 Arrived: ${pin.name}`); this.clear(p); }
    }
  }
  /** Compass markers for a player: [{b: bearing, cls, label}] – bearings measured clockwise from north (−z). */
  marks(p) {
    const g = this.game, out = [], from = p.pos, add = (x, z, cls, label) => { const d = Math.hypot(x - from.x, z - from.z); if (d > 4) out.push({ b: Math.atan2(x - from.x, -(z - from.z)), cls, label, d }); };
    const t = g.targetFor(p); if (t && !t[3]) add(t[0], t[1], 'obj', '◆');
    add(HOME.x, HOME.z, 'home', '⌂');
    const q = g.partnerOf(p); if (q && q.loc === 'world') add(q.pos.x, q.pos.z, 'mate', '●');
    if (p.rec.pin) add(p.rec.pin.x, p.rec.pin.z, 'pin', '📍');
    return out;
  }
  /** HTML for the compass strip given the camera's heading (bearing it looks along). */
  compass(p, heading) {
    const span = Math.PI * 0.55, items = [];
    const put = (b, html, cls) => { const r = wrap(b - heading); if (Math.abs(r) > span) return; items.push(`<i class="${cls}" style="left:${(50 + r / span * 50).toFixed(1)}%">${html}</i>`); };
    [['N', 0], ['NE', 0.25], ['E', 0.5], ['SE', 0.75], ['S', 1], ['SW', 1.25], ['W', 1.5], ['NW', 1.75]].forEach(([l, k]) => put(k * Math.PI, l, l.length === 1 ? 'cd' : 'cd minor'));
    for (let k = 0; k < 24; k++) if (k % 3) put(k * Math.PI / 12, '', 'tick');
    for (const m of this.marks(p)) put(m.b, `${m.label}${m.cls === 'obj' || m.cls === 'pin' ? `<small>${m.d > 999 ? (m.d / 1000).toFixed(1) + 'km' : Math.round(m.d) + 'm'}</small>` : ''}`, 'mk ' + m.cls);
    return items.join('');
  }
}
