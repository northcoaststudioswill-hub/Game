// Calendar: the valley's year is four week-long months (Bloom, Sunhigh, Ember, Mist), so a season and its festival
// come round every seven days and the date always matches the weekday (the 1st is Moonday). Every resident has a birthday;
// on the day they're cheerful, say so when you talk, and gifts mean three times as much. Lantern Night falls on
// every fifth day. Device → Calendar lists what's coming up.
import { NPCS, NPC_BY_ID } from '../data/npcs.js';
import { ITEMS } from '../data/items.js';
import { firstName } from '../core/names.js';

export const MONTHS = ['Bloom', 'Sunhigh', 'Ember', 'Mist'];
export const MONTH_LEN = 7;
// [month index, date]
export const BIRTHDAYS = {
  juno: [0, 1], teddy: [0, 2], kit: [0, 4], hollis: [0, 6],
  pim: [1, 1], rosalind: [1, 4], dash: [1, 5], bettina: [1, 7],
  sable: [2, 2], marlo: [2, 4], oona: [2, 6],
  ilse: [3, 1], agnes: [3, 5], fennel: [3, 7],
};
// Saves from when months were 28 days long keep the season they were in: a whole number of weeks is added to the
// day count (state.calOff, worked out once per save), so the weekday stays the same and nothing planted wilts early.
let host = null;
export function bindCalendar(game) { host = game; }
function offsetOf() {
  const st = host && host.state; if (!st) return 0;
  if (typeof st.calOff !== 'number') { const d = Math.max(0, (st.day || 1) - 1), m = Math.floor(d / 28) % 4, q = Math.floor(d / 7); st.calOff = 7 * ((((m - q) % 4) + 4) % 4); }
  return st.calOff;
}
export function dateOf(day) { const d = day - 1 + offsetOf(); return { month: Math.floor(d / MONTH_LEN) % 4, date: (d % MONTH_LEN) + 1, year: Math.floor(d / (MONTH_LEN * 4)) + 1 }; }
export function dateText(day) { const c = dateOf(day); return `${MONTHS[c.month]} ${c.date}`; }

export class Calendar {
  constructor(game) {
    this.game = game; bindCalendar(game);
    game.bus.on('newDay', () => this.morning());
  }
  today() { return dateOf(this.game.state.day); }
  birthdayOn(day) { const c = dateOf(day); return Object.keys(BIRTHDAYS).filter((id) => BIRTHDAYS[id][0] === c.month && BIRTHDAYS[id][1] === c.date && NPC_BY_ID[id]); }
  isBirthday(id) { return this.birthdayOn(this.game.state.day).includes(id); }
  morning() {
    const g = this.game, ids = this.birthdayOn(g.state.day);
    for (const id of ids) {
      const n = NPC_BY_ID[id], first = firstName(n);
      g.toast(null, `🎂 It's ${first}'s birthday today! A gift means three times as much.`, 'big');
      g.log(`${first}'s birthday.`);
    }
  }
  /** Extra line when greeting a resident on their birthday (once per player per day). */
  greeting(n, p) {
    if (!this.isBirthday(n.id)) return null;
    const rec = this.game.npcs.rec(n.id), k = 'bday' + p.slot;
    if (rec[k] === this.game.state.day) return null; rec[k] = this.game.state.day;
    const likes = n.def.likes.filter((i) => ITEMS[i]).map((i) => ITEMS[i].name.toLowerCase());
    return `It's my birthday today! ${likes.length ? `Between you and me, I'd never say no to ${likes[0]}.` : 'Just a kind word would do.'}`;
  }
  /** Rows for the device Calendar tab. */
  rows() {
    const g = this.game, day = g.state.day, c = this.today(), rows = [];
    rows.push({ head: `${MONTHS[c.month]} ${c.date} · year ${c.year} · day ${day}` });
    for (let i = 0; i < 14; i++) {
      const d = day + i, cd = dateOf(d), bits = [];
      for (const id of this.birthdayOn(d)) bits.push(`🎂 ${firstName(NPC_BY_ID[id])}'s birthday`);
      const fe = g.festivals && g.festivals.on(d); if (fe) bits.push(`${fe.icon} ${fe.name} at the plaza (9am–6pm)`);
      if (d % 5 === 0) bits.push('🏮 Lantern Night at the plaza (from 7pm)');
      if (g.weather && i <= 1) bits.push(`${i ? 'Tomorrow' : 'Today'}: ${g.weather.forecastText(i ? undefined : g.weather.today)}`);
      if (!bits.length) continue;
      rows.push({ label: `${i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : `${MONTHS[cd.month]} ${cd.date}`}`, sub: bits.join(' · ') });
    }
    if (g.festivals) { rows.push({ head: 'Festivals' }); rows.push(...g.festivals.rows()); }
    rows.push({ head: 'Birthdays' });
    for (const [m, name] of MONTHS.entries()) {
      const list = Object.entries(BIRTHDAYS).filter(([, b]) => b[0] === m).sort((a, b) => a[1][1] - b[1][1]).map(([id, b]) => `${firstName(NPC_BY_ID[id])} (${b[1]})`);
      rows.push({ label: name, sub: list.join(' · ') });
    }
    return rows;
  }
}
