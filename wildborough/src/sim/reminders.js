// Reminders: a gentle tap on the shoulder before anything with a time on it – a meet-up you agreed to, Market Day
// opening, the evening concert, the Pet Show, a festival, a resident's birthday, a meteor shower. Each one is said
// once, about half an hour of game time ahead (or as the day starts), and is also listed at the top of the Today tab
// under "Coming up".
import { NPC_BY_ID } from '../data/npcs.js';
import { festivalOn, FEST_HOURS } from './festivals.js';
import { weekday } from './bandstand.js';

const first = (id) => (NPC_BY_ID[id] ? NPC_BY_ID[id].name.replace(/"[^"]*" /g, '').replace(/^(Mayor|Professor|Dr\.?) /, '').split(' ')[0] : id);
const clock = (h) => { const hh = Math.floor(h), mm = Math.round((h - hh) * 60); return `${hh % 12 || 12}${mm ? ':' + String(mm).padStart(2, '0') : ''} ${hh >= 12 ? 'pm' : 'am'}`; };

export class Reminders {
  constructor(game) { this.game = game; this.t = 0; this.said = {}; }
  /** Everything with a time on it from now until the end of tomorrow: { key, at (day + hour/24), icon, text, where? } */
  upcoming() {
    const g = this.game, day = g.state.day, out = [];
    for (const a of (g.asks ? g.asks.open() : [])) if (a.kind === 'meet' && !a.met) out.push({ key: 'meet' + a.id, day: a.mday, h: a.hour, icon: '☕', text: `${first(a.npc)} is expecting you at ${a.place}`, x: a.x, z: a.z, where: a.place });
    for (const d of [day, day + 1]) {
      const w = weekday(d), f = festivalOn(d);
      if (f) out.push({ key: 'fest' + d, day: d, h: FEST_HOURS[0], icon: f.icon || '🎪', text: `${f.name} on the plaza until ${clock(FEST_HOURS[1])}`, x: 6, z: 10, where: 'the plaza' });
      if (g.market && g.market.isDay && g.market.isDay(d)) out.push({ key: 'market' + d, day: d, h: 8, icon: '🧺', text: 'Market Day on the plaza until 2 pm', x: 6, z: 10, where: 'the plaza' });
      if (w === 5) out.push({ key: 'show' + d, day: d, h: 10, icon: '🎀', text: 'the Valley Pet Show at the bandstand (bring a companion)', where: 'the bandstand' });
      if (w === 4 || w === 6) out.push({ key: 'concert' + d, day: d, h: 18, icon: '🎶', text: 'music at the bandstand until 9 pm', where: 'the bandstand' });
      if (g.calendar && g.calendar.birthdayOn) for (const id of g.calendar.birthdayOn(d)) out.push({ key: 'bday' + id + d, day: d, h: 8, icon: '🎂', text: `it's ${first(id)}'s birthday – say happy birthday` });
    }
    if (g.collect && g.collect.tonight && g.collect.tonight()) out.push({ key: 'meteor' + day, day, h: 21, icon: '🌠', text: 'a meteor shower tonight' });
    const now = day + g.state.hour / 24;
    return out.filter((e) => e.day + (e.h + 1) / 24 > now).sort((a, b) => a.day + a.h / 24 - (b.day + b.h / 24));
  }
  update(dt) {
    this.t -= dt; if (this.t > 0) return; this.t = 1;
    const g = this.game; if (!g.started) return;
    // the clock tower chimes the hour for anyone in town
    const hr = Math.floor(g.state.hour); if (this.lastHr !== undefined && hr !== this.lastHr && g.projects && g.projects.isBuilt('clocktower') && g.projects.clock) { const C = g.projects.clock; if (g.players.some((p) => p && p.loc === 'world' && Math.hypot(p.pos.x - C.x, p.pos.z - C.z) < 90)) { g.audio.sfx('chime'); if (g.audio.sfx && hr % 3 === 0) setTimeout(() => g.audio.sfx('chime'), 450); } } this.lastHr = hr;
    const now = g.state.day + g.state.hour / 24;
    for (const e of this.upcoming()) {
      const lead = e.day + e.h / 24 - now; // in days
      if (lead > 0.6 / 24 || lead < -0.5 / 24 || this.said[e.key]) continue;
      this.said[e.key] = true;
      const soon = lead > 0.05 / 24 ? `at ${clock(e.h)}` : 'now';
      g.toast(null, `⏰ ${e.icon} ${e.text.charAt(0).toUpperCase() + e.text.slice(1)} – ${soon}.`, 'big');
      if (g.audio) g.audio.sfx('chime');
    }
  }
  rows(p) {
    const g = this.game, day = g.state.day, L = this.upcoming().slice(0, 4); if (!L.length) return [];
    return L.map((e, i) => ({ head: i === 0 ? 'Coming up' : undefined, label: `${e.icon} ${e.day === day ? '' : 'Tomorrow, '}${clock(e.h)} – ${e.text}`, sub: e.x !== undefined ? 'Choose to pin it on your compass.' : '',
      fn: e.x !== undefined ? () => { p.rec.pin = { x: e.x, z: e.z, name: e.where || 'Here' }; g.toast(p, `📍 ${e.where || 'It'} pinned on your compass.`); } : null }));
  }
}
