// The Today planner (first tab in the device) and the activity markers on the map.
// Today pulls together what's on – the date and weather, events and birthdays, the Cozy Card, your pets, houses,
// restaurant and parties – and lists every place there is to go, each one pinnable to your compass.
import { COMMONS } from '../world/layout.js';
import { NPC_BY_ID } from '../data/npcs.js';
import { ITEMS } from '../data/items.js';
import { dateText } from './calendar.js';
import { festivalOn } from './festivals.js';
import { WEEKDAYS, weekday, BX, BZ } from './bandstand.js';
import { fmtMoney, fmtTime, nWord } from '../core/util.js';
import { firstName } from '../core/names.js';

const first = firstName;

/** Places worth going to: [id, icon, name, where(g) → [x, z], note, hours] */
export function places(g) {
  const B = (id) => { const b = g.world.buildings[id]; return b ? [b.door.x, b.door.z] : [0, 0]; };
  const C = COMMONS;
  return [
    ['diner', '🍲', 'Tidewater Kitchen', () => B('diner'), g.diner && g.diner.owned() ? 'Your restaurant – ring the bell for a shift' : `Restaurant for sale · ${fmtMoney(800)}`],
    ['park', '🎾', 'Community Park courts', () => C.hub, 'Tennis with Rafe, pickleball with Dot'],
    ['races', '🏁', 'Valley races', () => [56, 12], 'Race residents in cars or on scooters · 8 till late'],
    ['band', '🎶', 'Bandstand', () => [BX, BZ], 'Concerts Fireday & Sunday 6–9 pm · Pet Show Starday 10–4'],
    ['animals', '🐑', 'Animal park', () => [C.paddock.x0 + 4, 85], 'Pet and feed the animals; friends leave gifts'],
    ['golf', '⛳', 'Mini-golf', () => [C.golf[0] - 1.6, C.golf[1] + 6.2], `Six holes · ${fmtMoney(5)} a round`],
    ['balloon', '🎈', 'Balloon ride', () => C.balloon, `A flight over the valley · ${fmtMoney(15)}`],
    ['agility', '🐾', 'Pet agility course', () => C.agility, 'Bring a companion and race the clock'],
    ['capsule', '🎁', 'Capsule machine', () => [45, 65.5], `Collectible figurines · ${fmtMoney(20)} a turn`],
    ['projects', '📋', 'Town projects board', () => [9, -23.7], 'Chip in materials and coins to improve the town'],
    ['workbench', '🔨', 'Workshop workbench', () => { const b = g.world.buildings.workshop; return b ? [b.door.x, b.door.z] : [140, 30]; }, 'Craft furniture from branches, stones, clay and reeds'],
    ['jobs', '📌', 'Help Wanted board', () => [17.6, 13.1], 'Odd jobs for neighbours, paid on the spot'],
    ['hives', '🐝', 'Beehives', () => [112.9, 23.1], 'Daily honey by the Glow Garden'],
    ['kites', '🪁', 'Kite stand', () => [-22, 110], 'Buy a kite, then fly it anywhere open'],
    ['castles', '🏰', 'Sandcastle plots', () => [4, 107], 'Build a sandcastle on the town beach'],
    ['easel', '🎨', 'Easel at Lighthouse Point', () => [79, 126], 'Paint the view – easels at four beauty spots'],
    ['market', '🧺', 'Your market stall', () => [5, 22.6], 'Market Day every Thornday, 8 am – 2 pm'],
    ['archive', '🏛️', 'Archive Galleries', () => { const b = g.world.buildings.museum; return b ? [b.door.x, b.door.z] : [-40, 14]; }, 'Donate fish, finds and harvest to fill the galleries'],
    ['busk', '🎵', 'Busking stand', () => C.busk, 'Play a tune for tips'],
    ['ducks', '🦆', 'Duck pond', () => [-31, 45], 'Feed the ducks'],
    ['picnic', '🧺', 'Picnic blanket', () => [-13, 64], 'Sit down for a picnic'],
    ['scope', '🔭', 'Overlook telescope', () => [-96.5, -158], 'Stargazing after 8 pm'],
    ['pier', '🎣', 'The pier', () => [30, 116], 'Fishing with Rosalind'],
    ['plaza', '⛲', 'Town plaza', () => [6, 10], 'Market, fountain and the town hall'],
  ];
}

export function todayRows(g, p) {
  const st = g.state, rows = [], day = st.day, h = st.hour, w = weekday(day), D = g.device;
  const pin = (x, z, name) => () => { p.rec.pin = { x, z, name }; g.toast(p, `📍 ${name} pinned on your compass.`); };
  // date, weather, what's on
  const wx = g.weather ? g.weather.forecastText(g.weather.today) : '';
  rows.push({ head: `${WEEKDAYS[w]} · ${dateText(day)} · ${fmtTime(h)}`, label: `🌤️ ${wx || 'Fair'}`, sub: g.weather ? `Tomorrow: ${g.weather.forecastText()}` : '' });
  // the town: your standing, who's asking for help, what's been happening
  if (g.standing) { const sr = g.standing.rows(p); rows.push(sr[0]); }
  if (g.reminders) rows.push(...g.reminders.rows(p));
  if (g.townStories) rows.push(...g.townStories.rows(p));
  if (g.asks) rows.push(...g.asks.rows(p));
  if (g.chronicle) rows.push(...g.chronicle.rows());
  const events = [];
  if (w === 4 || w === 6) events.push({ label: '🎶 Bandstand evening tonight, 6–9 pm', sub: 'Residents come to listen. Dance near them to make friends, request a song or join the band.', fn: pin(BX, BZ, 'Bandstand') });
  if (g.collect && g.collect.tonight()) events.push({ label: '🌠 Meteor shower tonight, 9 pm – 2 am', sub: 'Stand outside and press Interact as a star falls to make a wish and catch a star fragment (up to eight).' });
  if (g.seaside) events.push(...g.seaside.rows().map((r) => ({ ...r, fn: pin(2, 112, 'The beach') })));
  if (w === 5) events.push({ label: '🎀 Valley Pet Show today, 10 am – 4 pm', sub: 'Brush and bathe your pet on the day, practise tricks and run the agility course first.', fn: pin(BX, BZ, 'Bandstand') });
  if (g.calendar) for (const id of g.calendar.birthdayOn(day)) { const n = g.npcs.byId[id], d = NPC_BY_ID[id], likes = d.likes.filter((k) => ITEMS[k]).map((k) => ITEMS[k].name.toLowerCase()); events.push({ label: `🎂 ${first(d.name)}'s birthday`, sub: `A gift means three times as much${likes.length && g.friends && g.friends.f(id, p.slot) >= 4 ? ` – they love ${likes[0]}` : ''}. Find them and wish them well.`, fn: n && n.visible && n.loc === 'world' ? pin(n.pos.x, n.pos.z, first(d.name)) : undefined }); }
  const fest = festivalOn(day); if (fest) events.push({ label: `🎉 ${fest.name || 'Festival'} today`, sub: fest.desc || fest.blurb || 'Head to the plaza.' });
  const P = st.parties; if (P && P.sched) events.push({ label: `🎉 Your party at ${g.houses.name(P.sched.loc)}, 7 pm`, sub: `${nWord(P.sched.ids.length, 'guest')} coming. Be inside the house when it starts.` });
  if (events.length) { events[0].head = 'What\'s on'; rows.push(...events); }
  // your day
  const mine = [];
  if (g.cozy) { const C = g.cozy.data, done = C.card.filter((k) => C.done[k]).length; mine.push({ label: `🧡 Cozy Card ${C.complete ? 'complete!' : `${done}/4`}`, sub: C.complete ? 'A new card tomorrow.' : 'Open the Cozy tab for today\'s four little things.', fn: () => { D.ui[p.slot].tab = 'cozy'; D.ui[p.slot].sel = 0; } }); }
  if (g.pets && g.pets.list.length) for (const q of g.pets.list) { const n = q.rec.needs, need = n.food < 0.35 ? 'hungry' : n.fun < 0.3 ? 'bored' : n.energy < 0.25 ? 'sleepy' : n.love < 0.3 ? 'wants a fuss' : 'happy'; mine.push({ label: `${q.rec.look.kind === 'cat' ? '🐈' : '🐕'} ${q.rec.name} is ${need}`, sub: need === 'happy' ? 'Brush, cuddle or take them to the agility course.' : need === 'hungry' ? 'Fill the pet bowls at home, or give a treat.' : need === 'bored' ? 'Play fetch or the feather wand.' : need === 'sleepy' ? 'Let them nap at home.' : 'Pet or cuddle them.' }); }
  if (g.diner) mine.push(g.diner.owned() ? { label: `🍲 Tidewater: ${g.diner.levelName()} · rep ${g.diner.data.rep}`, sub: h >= 6 && h < 23 ? 'Open for a shift any time from 6 am to 11 pm.' : 'Closed for the night – shifts from 6 am.', fn: pin(...places(g)[0][3](), 'Tidewater Kitchen') } : { label: '🍲 Tidewater Kitchen is for sale', sub: `${fmtMoney(800)} – run order-rush shifts for coins and tips.`, fn: pin(...places(g)[0][3](), 'Tidewater Kitchen') });
  if (g.houses) { const rent = g.houses.rentedIds(); const ord = (st.borneo && st.borneo.orders) || []; mine.push({ label: `🏡 ${g.houses.ownedIds().length} home${g.houses.ownedIds().length > 1 ? 's' : ''}${rent.length ? ` · ${rent.length} on Borneo Stays` : ''}`, sub: `${ord.length ? `${ord.length} Borneo order${ord.length > 1 ? 's' : ''} arriving tomorrow. ` : ''}Furniture arrangements and decorating in the Build tab.` }); }
  if (g.friends) { const best = Object.keys(NPC_BY_ID).map((id) => [id, g.friends.f(id, p.slot)]).filter(([id, f]) => f >= 2 && (g.friends.data.hang[id + ':' + p.slot] !== day)).sort((a, b) => b[1] - a[1])[0]; if (best) { const n = g.npcs.byId[best[0]]; mine.push({ label: `🤝 Ask ${first(NPC_BY_ID[best[0]].name)} to hang out`, sub: 'Talk to them and choose "Ask to hang out" – a walk, coffee, a picnic, stargazing…', fn: n && n.visible && n.loc === 'world' ? pin(n.pos.x, n.pos.z, first(NPC_BY_ID[best[0]].name)) : undefined }); } }
  if (mine.length) { mine[0].head = 'Your day'; rows.push(...mine); }
  if (g.jobs || g.cottage) { const er = [...(g.jobs ? [g.jobs.todayRow()] : []), ...(g.cottage ? g.cottage.todayRows() : [])]; er[0].head = 'Earn a little'; rows.push(...er); }
  if (g.pastimes) { const pr = g.pastimes.todayRows(); pr[0].head = 'Pastimes'; rows.push(...pr); }
  if (g.market) { const mr = g.market.todayRow(); mr.head = 'Market Day'; rows.push(mr); }
  if (g.galleries && g.players.some((q) => q && g.galleries.donatable(q).length)) { const q = g.players.find((q) => q && g.galleries.donatable(q).length), n = g.galleries.donatable(q).length; rows.push({ head: 'Archive Galleries', label: `🏛️ ${n} new thing${n > 1 ? 's' : ''} to donate`, sub: `The lectern inside the Marrow Archive (8 am – 9 pm) · ${g.galleries.total()} exhibits so far` }); }
  if (g.projects) { const pr = g.projects.rows().filter((r) => r.right !== '✓ built'); if (pr.length) { pr[0].head = 'Town projects · the board outside the Town Hall'; rows.push(...pr); } }
  // places
  places(g).forEach(([id, icon, name, where, note], i) => { const [x, z] = where(); rows.push({ head: i === 0 ? 'Places to go · choose one to pin it' : undefined, label: `${icon} ${name}`, sub: note, right: p.loc === 'world' ? `${Math.round(Math.hypot(x - p.pos.x, z - p.pos.z))} m` : '', fn: pin(x, z, name) }); });
  return rows;
}

/** Emoji markers for the device map. */
export function mapPins(g, pin) { let s = ''; for (const [, icon, name, where] of places(g)) { const [x, z] = where(); s += pin(x, z, 'act', icon, name); } return s; }
