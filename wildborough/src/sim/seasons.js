// Seasons follow the calendar's months. Each one changes how the valley looks (spring-fresh greens and more meadow
// flowers in Bloom, sun-bleached grass in Sunhigh, amber and rust leaves in Ember, snow on the ground, roofs and
// branches in Mist) and what it offers: seasonal forage, seasonal crops and fish, snow instead of rain in Mist.
// The look eases from one season into the next over the last days of each month.
import { SEASON } from '../render/materials.js';
import { dateOf, MONTHS, MONTH_LEN } from './calendar.js';
import { clamp, smoothstep, lerp } from '../core/util.js';

export const SEASONS = [
  { name: 'Bloom', icon: '🌸', blurb: 'Fresh greens, meadow blossom and showers. Look for Blossom Sprigs, Petal Perch and Strawbell seeds.',
    look: { bloom: 1, dry: 0, autumn: 0, snow: 0 }, mote: [1.0, 0.72, 0.8] },
  { name: 'Sunhigh', icon: '☀️', blurb: 'Long sunny days and warm tides. Tide Pearls on the beaches, Sunfish off the south-west shore, Sunmelons in the garden.',
    look: { bloom: 0.15, dry: 1, autumn: 0, snow: 0 }, mote: [1.0, 0.95, 0.75] },
  { name: 'Ember', icon: '🍂', blurb: 'The leaves turn amber. Chestnuts in the forest, Amberjack under the pier, squash for the soup pot.',
    look: { bloom: 0, dry: 0.2, autumn: 1, snow: 0 }, mote: [1.0, 0.55, 0.22] },
  { name: 'Mist', icon: '❄️', blurb: 'Snow and short days. Frostberries in the meadows, Icefin in the cold sea; only cold-hardy crops grow.',
    look: { bloom: 0, dry: 0, autumn: 0.45, snow: 0.8 }, mote: [0.92, 0.96, 1.0] },
];
export const seasonOf = (day) => dateOf(day).month;
export const seasonText = (day) => { const s = SEASONS[seasonOf(day)]; return `${s.icon} ${s.name}`; };

const BLEND_DAYS = 4;
/** The season look at a moment: the month's own look, easing toward the next month's over its last days. */
export function lookAt(day, hour = 12) {
  const c = dateOf(day), a = SEASONS[c.month].look, b = SEASONS[(c.month + 1) % 4].look;
  const into = (c.date - 1 + hour / 24) - (MONTH_LEN - BLEND_DAYS);
  const t = smoothstep(0, BLEND_DAYS, into);
  const o = {}; for (const k of Object.keys(a)) o[k] = lerp(a[k], b[k], t);
  return o;
}

export class Seasons {
  constructor(game) {
    this.game = game; this.snowCover = 0; this.mote = [1, 1, 1]; this.moteAmt = 0;
    game.bus.on('newDay', () => this.morning());
  }
  get month() { return seasonOf(this.game.state.day); }
  get info() { return SEASONS[this.month]; }
  /** First morning of a month: announce the season. */
  morning() {
    const g = this.game, c = dateOf(g.state.day); if (c.date !== 1 || g.state.day <= 1) return;
    const s = SEASONS[c.month];
    for (const p of g.players) if (p) g.banner(p, `${s.icon} ${s.name} has come`, s.blurb);
    g.log(`${s.name} began.`);
    for (const p of g.players) if (p) p.rec.journal.unshift({ day: g.state.day, text: `${MONTHS[c.month]} came to the valley.` });
  }
  update(dt) {
    const g = this.game, st = g.state; if (!st) return;
    if (this.force) { for (const k of Object.keys(this.force)) SEASON[k].value = this.force[k]; return; } // dev/test override
    const L = lookAt(st.day, st.hour);
    // snow builds up while it snows in Mist and melts slowly otherwise
    const snowing = g.weather && g.weather.snowing && g.weather.snowing();
    this.snowCover = clamp(this.snowCover + dt * (snowing ? 0.02 : -0.004), 0, 1);
    SEASON.bloom.value = L.bloom; SEASON.dry.value = L.dry; SEASON.autumn.value = L.autumn;
    SEASON.snow.value = clamp(L.snow * (0.75 + 0.25 * this.snowCover) + (snowing ? 0.1 : 0) * (L.snow > 0.2 ? 1 : 0), 0, 1);
    // drifting motes take the season's colour: blossom petals, golden seeds, falling leaves, snowflakes
    const m = SEASONS[this.month].mote; this.mote = m; this.moteAmt = L.bloom * 0.8 + L.autumn + L.snow;
  }
  /** Rows for the device Calendar tab. */
  rows() {
    const s = this.info, c = dateOf(this.game.state.day), left = MONTH_LEN - c.date;
    return [{ head: `${s.icon} ${s.name}`, label: s.blurb, sub: left ? `${left} day${left > 1 ? 's' : ''} until ${SEASONS[(c.month + 1) % 4].name}.` : `${SEASONS[(c.month + 1) % 4].name} begins tomorrow.` }];
  }
}
