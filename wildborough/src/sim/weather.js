// Weather: a deterministic daily plan (clear / overcast / showers / rain / fog) blended over the hours,
// driving lighting, rain, audio and small gameplay effects (wildlife moods, umbrellas, rain-bonus deliveries).
import { rng, clamp, smoothstep } from '../core/util.js';

export const WEATHER = {
  clear: { name: 'Clear', icon: '☀', cloud: 0, rain: 0, fog: 0 },
  overcast: { name: 'Overcast', icon: '☁', cloud: 0.75, rain: 0, fog: 0.15 },
  showers: { name: 'Showers', icon: '🌦', cloud: 0.65, rain: 0.55, fog: 0.1 },
  rain: { name: 'Rain', icon: '☂', cloud: 1, rain: 1, fog: 0.3 },
  fog: { name: 'Morning fog', icon: '≋', cloud: 0.4, rain: 0, fog: 1 },
};
// Species that change behaviour in weather. 'loves' are more active and grow trust faster; 'shelters' rest.
export const WEATHER_MOODS = {
  rain: { loves: ['mossback', 'tidewalker', 'burrowling'], shelters: ['driftwing', 'glasshorn'] },
  fog: { loves: ['lantern'], shelters: [] },
};
// Extra field-note behaviours only seen in rain or fog.
export const WEATHER_NOTES = { mossback: ['rain', 'drinking the rain'], tidewalker: ['rain', 'splashing in the rain'], burrowling: ['rain', 'digging in wet soil'], lantern: ['fog', 'drifting in the fog'] };

export class Weather {
  constructor(game) {
    this.game = game; this.now = { cloud: 0, rain: 0, fog: 0 }; this.wasRaining = false;
  }
  /** Plan for a day: kind + active window. Day 1 is always clear; Lantern Night evenings stay dry. */
  plan(day) {
    if (this.force && day === this.game.state.day) return this.force; // dev/test override
    if (day <= 1) return { kind: 'clear', from: 0, to: 24 };
    const r = rng(day * 131 + 7), x = r();
    let p;
    if (x < 0.42) p = { kind: 'clear', from: 0, to: 24 };
    else if (x < 0.58) p = { kind: 'overcast', from: 6 + r() * 4, to: 15 + r() * 6 };
    else if (x < 0.76) p = { kind: 'showers', from: 9 + r() * 6, to: 0 };
    else if (x < 0.88) p = { kind: 'rain', from: 6 + r() * 8, to: 0 };
    else p = { kind: 'fog', from: 3, to: 9.5 + r() * 2 };
    if (p.kind === 'showers') p.to = p.from + 1.5 + r() * 2;
    if (p.kind === 'rain') p.to = p.from + 3 + r() * 4;
    if (day % 5 === 0 && p.to > 18) p.to = Math.max(p.from + 1, 17.5);
    return p;
  }
  get today() { return this.plan(this.game.state.day); }
  get tomorrow() { return this.plan(this.game.state.day + 1); }
  /** 0..1 strength of today's weather at an hour (1h ramps in and out). */
  strength(h = this.game.state.hour) { const p = this.today; if (p.kind === 'clear') return 0; if (p.from === 0 && p.to === 24) return 1; return clamp(smoothstep(p.from, p.from + 1, h) * (1 - smoothstep(p.to - 1, p.to, h)), 0, 1); }
  kindNow() { return this.strength() > 0.35 ? this.today.kind : 'clear'; }
  raining() { return this.now.rain > 0.3; }
  foggy() { return this.now.fog > 0.5; }
  forecastText(p = this.tomorrow) { const w = WEATHER[p.kind]; return p.kind === 'clear' ? `${w.icon} Clear skies all day` : `${w.icon} ${w.name} around ${fmtH(p.from)}–${fmtH(p.to)}`; }
  update(dt) {
    const g = this.game, p = this.today, w = WEATHER[p.kind], s = this.strength();
    this.now.cloud = w.cloud * s; this.now.rain = w.rain * s; this.now.fog = w.fog * s;
    g.light.setWeather(this.now);
    const raining = this.raining();
    if (raining !== this.wasRaining && g.started) {
      this.wasRaining = raining;
      g.toast(null, raining ? '☂ It\'s starting to rain. Mossbacks and Tidewalkers love it – deliveries pay a rain bonus.' : '☀ The rain is easing off.');
    }
  }
  /** Wildlife: does the weather make this species active / resting? */
  mood(sid) {
    if (this.raining()) { const m = WEATHER_MOODS.rain; if (m.loves.includes(sid)) return 'loves'; if (m.shelters.includes(sid)) return 'shelters'; }
    if (this.foggy() && WEATHER_MOODS.fog.loves.includes(sid)) return 'loves';
    return null;
  }
  note(sid) { const n = WEATHER_NOTES[sid]; if (!n) return null; return (n[0] === 'rain' && this.raining()) || (n[0] === 'fog' && this.foggy()) ? n[1] : null; }
  remark() {
    const k = this.kindNow();
    if (k === 'rain' || k === 'showers') return ['Lovely weather for Mossbacks, terrible for my hair.', 'Rain\'s good for the glowmoss. Bad for deliveries – they pay extra on days like this.', 'Got your umbrella? No? Brightwater folk never do.'];
    if (k === 'fog') return ['Can\'t see the hills this morning. The Lanterns come out in fog, you know.', 'Fog off the sea. It\'ll burn off by noon.'];
    const t = this.tomorrow.kind;
    if (t === 'rain' || t === 'showers') return ['My knee says rain tomorrow. My knee is never wrong.'];
    return [];
  }
}
function fmtH(h) { h = ((h % 24) + 24) % 24; const hh = Math.floor(h); const ap = hh >= 12 ? 'pm' : 'am'; return `${(hh + 11) % 12 + 1}${ap}`; }
