// Round 45: week-long months. A season and its festival come round every seven days, the date matches the weekday,
// the festival never lands on Market Day or the Pet Show, every birthday still falls on a real date, seasonal seeds
// aren't sold when they can't ripen, and a save from the 28-day calendar keeps the season it was in.
import { start } from './common.mjs';
const W = new URL('../../src', import.meta.url).pathname;
const { dateOf, dateText, MONTH_LEN, BIRTHDAYS, MONTHS } = await import(W + '/sim/calendar.js');
const { festivalOn, nextFestival, FEST_DATE, FESTIVALS } = await import(W + '/sim/festivals.js');
const { weekday } = await import(W + '/sim/bandstand.js');
const { lookAt } = await import(W + '/sim/seasons.js');
const S = await start({}); const g = S.g, out = S.out; const P = [S.P(0), S.P(1)];
let pass = 0, fail = 0; const ck = (ok, msg) => { ok ? pass++ : fail++; out((ok ? 'PASS ' : 'FAIL ') + msg); };
const err = () => g.playtest.errors.length + S.errors.length; const e0 = err();
const toasts = []; const t0 = g.toast.bind(g); g.toast = (p, text, k) => { toasts.push(String(text)); return t0(p, text, k); };
const banners = []; const b0 = g.banner.bind(g); g.banner = (p, a, b) => { banners.push(a + ' | ' + b); return b0(p, a, b); };

ck(MONTH_LEN === 7 && g.state.calOff === 0, 'a month is seven days and a new game starts on Bloom 1');
ck(dateText(1) === 'Bloom 1' && dateText(8) === 'Sunhigh 1' && dateText(22) === 'Mist 1' && dateText(29) === 'Bloom 1' && dateOf(29).year === 2, 'four months make a 28-day year');
let wd = 0; for (let d = 1; d <= 60; d++) if (dateOf(d).date - 1 === weekday(d)) wd++; ck(wd === 60, 'the date always matches the weekday (the 1st is Moonday)');
const fd = []; for (let d = 1; d <= 28; d++) if (festivalOn(d)) fd.push(d);
ck(fd.length === 4 && fd.every((d, i) => festivalOn(d) === FESTIVALS[i] && dateOf(d).date === FEST_DATE), `each season holds its own festival once a week of play (days ${fd.join(', ')})`);
ck(fd.every((d) => !g.market.isDay(d) && weekday(d) !== 5), 'no festival shares its day with Market Day or the Pet Show');
ck(nextFestival(1) === 3 && nextFestival(4) === 10 && nextFestival(28) === 31, 'the next festival is never more than a week away');
const bd = Object.entries(BIRTHDAYS); const slots = new Set(bd.map(([, b]) => b[0] * 10 + b[1]));
ck(bd.length === 14 && slots.size === 14 && bd.every(([, b]) => b[1] >= 1 && b[1] <= MONTH_LEN && b[1] !== FEST_DATE), 'all fourteen birthdays fall on their own real date, none on a festival');
let seen = 0; for (let d = 1; d <= 28; d++) seen += g.calendar.birthdayOn(d).length; ck(seen === 14, 'every resident has a birthday within one year');
ck(lookAt(4, 12).snow === 0 && lookAt(21, 20).snow > 0.3 && lookAt(22, 12).snow >= 0.79, 'the look eases into the next season over the last two days');
const rows = g.calendar.rows(); ck(rows.some((r) => /Blossom Fair · Bloom 3/.test(r.label || '')) && rows.some((r) => r.label === 'Mist' && /Fennel \(7\)/.test(r.sub)), 'the Calendar tab lists the new dates');

// ---- seeds that can't ripen aren't sold
if (g.garden) {
  const opt = (day, name) => { g.state.day = day; g.garden.menu(P[0], 0); const o = P[0].dialog.options.find((x) => x.label.includes(name)); g.dialogue.close(P[0]); return o; };
  g.state.funds = 500; const o4 = opt(4, 'Strawbells'), o6 = opt(6, 'Strawbells'), o13 = opt(13, 'Sunmelon');
  ck(o4 && !o4.disabled && o6 && o6.disabled && /too late/.test(o6.label) && o13 && o13.disabled, 'seasonal seeds are held back when the season would turn before they ripen');
  g.state.day = 1;
}

// ---- live: play through a whole year of mornings, with a festival day in the middle
g.state.day = 1; g.state.hour = 5; S.step(5);
let days = 0, fairs = 0, seasons = 0; const n0 = banners.length;
for (let i = 0; i < 29; i++) {
  g.state.hour = 23.99; S.step(40); days++;
  if (festivalOn(g.state.day)) { g.state.hour = 10; S.step(30); if (g.festivals.fair && g.festivals.open()) fairs++; g.state.hour = 18.01; S.step(30); }
}
seasons = banners.slice(n0).filter((b) => / has come/.test(b)).length;
ck(g.state.day === 30 && fairs === 4, `a year of mornings passes with all four fairs set up on the plaza (${fairs}/4, day ${g.state.day})`);
ck(seasons >= 4, `each season is announced (${seasons})`);
ck(toasts.filter((t) => /birthday today/.test(t)).length >= 14, 'every birthday is announced');

// ---- a save from the 28-day calendar keeps its season and weekday
const old = (day) => ({ month: Math.floor((day - 1) / 28) % 4 });
let keep = 0, n = 0; for (const day of [1, 5, 10, 27, 28, 29, 40, 57, 70, 85, 99, 112, 113, 200]) { n++; g.state.day = day; delete g.state.calOff; const c = dateOf(day); if (c.month === old(day).month && c.date - 1 === weekday(day) && g.state.calOff % 7 === 0) keep++; }
ck(keep === n, `an older save keeps its season and weekday (${keep}/${n})`);
g.state.day = 40; delete g.state.calOff; const a = dateOf(40), b = dateOf(47); ck(a.month === 1 && b.month === 2, 'and its next season still arrives a week later');
ck(err() === e0, 'no errors');
out(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
