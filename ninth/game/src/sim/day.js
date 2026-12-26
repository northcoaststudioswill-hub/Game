// THE DAY (Hana). Four ways down, and what stays. Plain numbers, no three, no page.
//   day {way 0..3, days, woken ['0:3', ...]}: one object that outlives every S; S.day is it, S.way its way. Whoever is woken stays woken for ever and flies with her from then on, the next day, too: his stone is empty.
//   0 first light · 1 midday · 2 evening · 3 night. The last crest of the night: she carries him (S.last 'carry'), until he lets go ('gone').
export const DAY = { ways: 4, from: -1040, line: 18, each: .6, way: 1, most: 30 };
// every second day the island stands the other way round, and there others are asleep: ways 4 to 7 in the names
export const flipOf = day => day.days % 2 === 1, keyOf = (day, i) => day.way + (flipOf(day) ? DAY.ways : 0) + ':' + i;
export const createDay = (o = {}) => ({ way: Math.max(0, Math.min(DAY.ways - 1, o.way | 0)), days: o.days | 0, woken: [...new Set((o.woken || []).filter(k => /^[0-7]:\d+$/.test(k)))] });
// how long her line is: everybody who is awake makes it longer at once
export const lineOf = day => Math.min(DAY.most, DAY.line + DAY.each * day.woken.length + DAY.way * day.way), grownOf = day => (lineOf(day) - DAY.line) / (DAY.most - DAY.line);
export function wear(S, day) { S.day = day; S.way = day.way; S.last = ''; S.on('wake', d => { const k = keyOf(day, d.i); if (!day.woken.includes(k)) day.woken.push(k); }); return S; }
// behind the last crest of the night, in the air, with the hand closed, tired or not: from here on it is she who flies
export function last(S, from = DAY.from) { const b = S.body; if (S.way === DAY.ways - 1 && !S.last && S.hold && !b.ground && b.p.z < from) { S.last = 'carry'; S.emit('carry', {}); } else if (S.last === 'carry' && !S.hold) { S.last = 'gone'; S.emit('farewell', { n: S.day.woken.length }); } return S.last; }
export function next(day) { if (++day.way >= DAY.ways) { day.way = 0; day.days++; } return day; }
