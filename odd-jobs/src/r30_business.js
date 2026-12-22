// ===== r30_business.js (round 26, business agent): run a business on the vacant lot between the domes =====
// The lot: centre (-33,109), 30 x 26. Everything built stands on the flat western pad (x -47.5..-32.5, z 96.5..114.5);
// the sloped south-east corner stays scrub. Entrance and sign face the road end at x = -60 (west).
//  1. Vacant lot with a FOR LEASE sign. ACT at the sign: lease ($400), pick one of three business types
//     (food cart, car wash that really resprays your car, used-everything yard) and a name from a short list.
//  2. Running it: stock, price (cheap / fair / cheeky), up to two staff (strength + flaw), opening hours, three upgrades
//     that are built on the lot. Income is worked out once per in-game hour that goes by while you play:
//       visitors = 2.5 x type x time of day x sign x (0.6 + 0.16 x stars) x staff/event effects
//       sales    = visitors x price appeal x service (jar 50%, staffed 90-115%) (+10% with seats), limited by stock and the till
//     A "day" is 24 counted hours (the story moves the clock about, so midnight is not reliable). Wages and rent come out
//     of the till at the end of each day; the ledger keeps the last five days with the reason for each result.
//     Money waits in the till (cap $250) until you ACT at it.
//  3. Events, one at a time, every day or two, never during missions or chases: a rush (60 s serving mini-activity),
//     a supplier short (fetch the order from a marked place), an H.O.A. inspection, geese, a visit from a cast member.
//  4. Reputation 0..5 stars, shown on the sign.
// Save: S.r30business only (made lazily, sanitised on read). Shared hook: bizOwned30business().
// Scenery is built already merged (one vertex-coloured mesh per layer) inside its own Group, so the phone merger in
// r28_phone.js leaves it alone and it can be rebuilt when the business changes.
const M30business = { err: 0, firstErr: '', built: 0, rebuilds: 0, tris: 0, draws: 0, coll: 0, circ: 0, hours: 0, days: 0, events: 0, evWon: 0, evLost: 0, evIgnored: 0,
  collects: 0, serves: 0, resprays: 0, walkers: 0, carVisits: 0, signDraws: 0, mapDrawn: 0, site: '', panels: 0 };
function err30business(where, e) { M30business.err++; if (!M30business.firstErr) M30business.firstErr = where + ': ' + String(e && e.stack || e).slice(0, 400); }

const CFG30business = { lease: 400, retype: 150, rename: 25, tillCap: 250, rent: 6, crate: 10, stockMax: 40, stockMaxShed: 80, base: 2.5, maxStaff: 2,
  firstEvent: 5, evMin: 24, evMax: 48, rushSecs: 60, rushGoal: 8, fine: 25 };
const SITE30business = { cx: -33, cz: 109, x0: -48, x1: -18, z0: 96, z1: 122, pad: { x0: -47.5, x1: -32.5, z0: 96.5, z1: 114.5 }, door: [-49, 104],
  sign: [-46.8, 113.2], signAct: [-48.6, 113.2], till: [-42.7, 108], counter: [-41.15, 108], staff: [[-40.1, 107.2], [-40.1, 108.9]],
  queue: [[-43.4, 106.6], [-43.4, 109.4], [-46.2, 104.4], [-46.2, 109.6]], walkIn: [-50.5, 104.5], walkOut: [-50.5, 110.5],
  carIn: [-54.5, 99.5], carPark: [-43.5, 99.5], bay: { x0: -45, x1: -37.5, z0: 97.8, z1: 101.2 }, inspector: [-45.6, 111.4], visitor: [-43.4, 108], unload: [-43.5, 103.2] };
const TYPES30business = {
  cart: { name: 'Roadside Food Cart', short: 'FOOD CART', unit: 'portions', cost: 2, sell: [3, 5, 7], foot: 1, conv: [0.85, 0.65, 0.35], supply: 'farm', supplyName: "June's Farm Stand", tag: 'HOT. PROBABLY FOOD.',
    pitch: 'A trailer, a hatch and a smell. Busy at lunch and at supper.',
    names: ['HOT THINGS, MOSTLY', 'THE REGRETTABLE GRILL', 'FOOD, ALLEGEDLY', 'SNACK OF DAWN', 'LUNCH (TEMPORARY)', 'THE WARM BAG'] },
  wash: { name: 'Car Wash', short: 'CAR WASH', unit: 'buckets of soap', cost: 3, sell: [5, 8, 11], foot: 0.6, conv: [0.85, 0.65, 0.35], supply: 'gas', supplyName: 'The Gas-N-Go', tag: 'WE MOVE THE DIRT AROUND',
    pitch: 'Fewer customers, bigger tickets. Drive your own car through the bay for a free respray.',
    names: ['SUDS OF TOMORROW', 'RINSE AND REGRET', 'THE WET ALIBI', 'FOAM, SWEET FOAM', 'DIRT RELOCATION SERVICES', 'PUMP FIVE CAR SPA'] },
  yard: { name: 'Used-Everything Yard', short: 'USED YARD', unit: 'things', cost: 2, sell: [4, 6, 9], foot: 0.75, conv: [0.85, 0.65, 0.45], supply: 'mort', supplyName: "Mort's Cellar of Gold", tag: 'ALL OF IT WAS SOMEBODY\'S',
    pitch: 'Nobody knows what anything is worth, so cheeky prices sting less here.',
    names: ['PRE-OWNED EVERYTHING', 'STUFF, PREVIOUSLY', 'THE SECOND OPINION', "SOMEBODY'S LOSS", 'ONE CAREFUL OWNER (ALLEGED)', 'THINGS AND SUCH'] },
};
const TYPE_IDS30business = ['cart', 'wash', 'yard'];
const PRICES30business = [{ name: 'CHEAP', note: 'Most people buy. People talk nicely.' }, { name: 'FAIR', note: 'Two in three buy.' }, { name: 'CHEEKY', note: 'One in three buys. People talk.' }];
const HOURS30business = [{ name: 'LUNCH ONLY', a: 10, b: 16, note: '10 AM to 4 PM' }, { name: 'DAY', a: 8, b: 20, note: '8 AM to 8 PM' }, { name: 'ALL HOURS', a: 0, b: 24, note: 'never shut; nights are quiet' }];
const STAFF30business = {
  dot: { name: 'DOT', wage: 12, cv: '"Eleven years on a till. The till and I are no longer speaking."', good: 'Fast hands: +15% sales', bad: 'Eats the stock: 3 a day', look: { top: 0xd86a8a, bot: 0x3a3a48, hc: 0x6a3a20, hair: 'long' } },
  clem: { name: 'CLEM', wage: 10, cv: '"People person. References available from people."', good: 'Charming: reputation moves up faster', bad: 'Mates\' rates: gives away 10% of the takings', look: { top: 0x58a868, bot: 0x4a4030, hc: 0x2a1a10 } },
  barb: { name: 'BARB', wage: 14, cv: '"I once alphabetised a skip."', good: 'Spotless: every H.O.A. inspection passes', bad: 'Stares: 15% fewer people stop', look: { top: 0x6a6a9a, bot: 0x2a2a3a, hc: 0xaaaaaa } },
  norm: { name: 'NORM', wage: 7, cv: '"Awake most nights. Not on purpose."', good: 'Night owl: night trade doubled', bad: 'Naps 1 PM to 3 PM, standing up', look: { top: 0xb89050, bot: 0x3a3a3a, hc: 0x5a3a20, s: 1.08 } },
};
const STAFF_IDS30business = ['dot', 'clem', 'barb', 'norm'];
const UPS30business = {
  sign: { name: 'A SIGN YOU CAN SEE FROM THE ROAD', price: 90, note: '+30% people stopping. It has an arrow.' },
  seats: { name: 'SOMEWHERE TO SIT', price: 120, note: '+10% sales, and people speak better of you.' },
  shed: { name: 'A SHED FOR THE STOCK', price: 150, note: 'Holds 80 instead of 40.' },
};
const UP_IDS30business = ['sign', 'seats', 'shed'];
const EVENTS30business = {
  rush: { name: 'A RUSH', hours: 3, say: 'A coach has stopped. Everyone on it is hungry for whatever you sell.' },
  supply: { name: 'SUPPLIER SHORT', hours: 5, say: 'Your order went to the wrong place. It is sitting there. Fetch it.' },
  inspect: { name: 'H.O.A. INSPECTION', hours: 4, say: 'An inspector from the Tribunal is on the lot with a clipboard.' },
  geese: { name: 'A GOOSE PROBLEM', hours: 4, say: 'Three geese have taken the forecourt. Customers are leaving.' },
  visit: { name: 'A VISITOR', hours: 4, say: 'Somebody you know is at the counter.' },
};
const EVENT_IDS30business = ['rush', 'supply', 'inspect', 'geese', 'visit'];
// visits: eligible cast only (no parody characters, no Cousin Dan). f = friend, n = neither, r = rival.
const VISIT30business = {
  vern: { f: 'Three stars. I am as surprised as you are.', n: 'Two stars. That is the top of my scale. For now.', r: 'One star. The sign was readable. That is the star.' },
  june: { f: 'I brought the garden club. They are parking badly on purpose.', n: 'Tidy. I will log it. Under "tidy."', r: 'I am filing a report. Your bins face the wrong way.' },
  brick: { f: 'Bro. I told every bro I know. That is four bros.', n: 'Bro. Nice spot. I would have gone half up front.', r: 'Bro. I am telling people it is closed. It is half true.' },
  mort: { f: 'Hello, meat. I foresaw a queue. I brought it.', n: 'Hello, meat. This lasts longer than I expected.', r: 'Hello, meat. I have seen your reviews. They are next week. They are bad.' },
  marcus: { f: 'Bro! Posting this. My guy has a shop. Built different.', n: "Bro. Solid setup. I've got a guy if the pipes go.", r: 'Bro. One star. I wrote it in the van.' },
  hank: { f: 'Evening. Told the road crew. They eat.', n: 'Evening. Good spot. Close to the road. Not on it.', r: 'Evening. I put up a sign down the road. It says DETOUR.' },
  pappy: { f: 'In my day a shop was a blanket. I told the whole camp about yours.', n: 'In my day we haggled. I am too old. Take the money.', r: 'In my day we wrote complaints on bread. I have bread.' },
  trish: { f: 'Up since four. Told the group chat. Forty parents. Brace.', n: 'Okay. Quick. I have nine minutes and a Yukon.', r: 'I am telling the group chat. In my calm voice.' },
};
const VISIT_IDS30business = ['vern', 'june', 'brick', 'mort', 'marcus', 'hank', 'pappy', 'trish'];

// ---------- saved state ----------
let OK30business = null;
function today30business() { return { open: 0, vis: 0, sales: 0, rev: 0, cogs: 0, ev: 0, lostStock: 0, lostTill: 0, jar: 0, geese: 0, nap: 0 }; }
function num30business(v, d, lo, hi) { v = +v; return isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; }
function st30business() {
  let D = S.r30business; if (D && D === OK30business) return D;
  D = S.r30business = (D && typeof D === 'object') ? D : {};
  D.owned = D.owned ? 1 : 0; if (!TYPES30business[D.type]) D.type = 'cart';
  D.name = num30business(D.name, 0, 0, 5) | 0; D.price = typeof D.price === 'number' ? num30business(D.price, 1, 0, 2) | 0 : 1; D.hours = typeof D.hours === 'number' ? num30business(D.hours, 1, 0, 2) | 0 : 1;
  D.staff = Array.isArray(D.staff) ? D.staff.filter((s, i, a) => STAFF30business[s] && a.indexOf(s) === i).slice(0, CFG30business.maxStaff) : [];
  const u = (D.up && typeof D.up === 'object') ? D.up : {}; D.up = { sign: u.sign ? 1 : 0, seats: u.seats ? 1 : 0, shed: u.shed ? 1 : 0 };
  D.stock = num30business(D.stock, 0, 0, stockMax30business(D)) | 0; D.rep = typeof D.rep === 'number' ? num30business(D.rep, 2.5, 0, 5) : 2.5;
  D.till = Math.round(num30business(D.till, 0, 0, CFG30business.tillCap)); D.day = num30business(D.day, 1, 1, 1e6) | 0; D.hod = num30business(D.hod, 0, 0, 24) | 0;
  D.fv = num30business(D.fv, 0, 0, 1); D.fs = num30business(D.fs, 0, 0, 1); D.boost = num30business(D.boost, 0, 0, 48) | 0;
  D.evIn = typeof D.evIn === 'number' ? num30business(D.evIn, CFG30business.firstEvent, 0, 96) : CFG30business.firstEvent; D.last = typeof D.last === 'string' ? D.last : '';
  const t = (D.today && typeof D.today === 'object') ? D.today : {}, t0 = today30business(); for (const k in t0) t0[k] = num30business(t[k], 0, -1e6, 1e6); D.today = t0;
  D.ledger = Array.isArray(D.ledger) ? D.ledger.filter(r => r && typeof r === 'object' && typeof r.net === 'number').slice(-5) : [];
  const e = D.ev; D.ev = (e && typeof e === 'object' && EVENTS30business[e.k]) ? { k: e.k, left: num30business(e.left, 1, 0, 12), got: e.got ? 1 : 0, who: VISIT30business[e.who] ? e.who : '', shoo: num30business(e.shoo, 0, 0, 3) | 0 } : null;
  const s = (D.stats && typeof D.stats === 'object') ? D.stats : {}; D.stats = { earned: num30business(s.earned, 0, 0, 1e9) | 0, days: num30business(s.days, 0, 0, 1e9) | 0, won: num30business(s.won, 0, 0, 1e9) | 0, served: num30business(s.served, 0, 0, 1e9) | 0 };
  OK30business = D; return D;
}
function stockMax30business(D) { return D.up && D.up.shed ? CFG30business.stockMaxShed : CFG30business.stockMax; }
function bizOwned30business() { try { return !!(S && S.r30business && S.r30business.owned); } catch (e) { return false; } }
function bizName30business(D) { D = D || st30business(); return D.owned ? TYPES30business[D.type].names[D.name] : 'Vacant Lot'; }
function stars30business(rep) { const n = Math.round(num30business(rep, 0, 0, 5)); return '\u2605'.repeat(n) + '\u2606'.repeat(5 - n); }
function isOpen30business(D, h) { const H = HOURS30business[D.hours]; return h >= H.a && h < H.b; }
function openNow30business(D) { return !!D.owned && isOpen30business(D, Math.floor(S.time) % 24); }
function busy30business() { return !!(MS || HR.chase || (typeof IN7 !== 'undefined' && IN7.room) || (typeof GIG !== 'undefined' && GIG.on)); }
function ppos30business(o) { o.x = P.onFoot ? P.x : car.x; o.z = P.onFoot ? P.z : car.z; return o; }
const PP30business = { x: 0, z: 0 };
function nearLot30business(r) { const p = ppos30business(PP30business); return Math.abs(p.x - SITE30business.cx) < 15 + r && Math.abs(p.z - SITE30business.cz) < 13 + r; }

// ---------- the model: one in-game hour of trading ----------
function tod30business(type, h) {
  let f = h >= 22 || h < 6 ? 0.15 : h < 10 ? 0.6 : h < 17 ? 1 : 0.8;
  if (type === 'cart' && ((h >= 11 && h < 14) || (h >= 18 && h < 20))) f *= 1.4;
  if (type === 'yard' && h >= 8 && h < 12) f *= 1.3;
  return f;
}
// how the numbers for one hour come out (also shown in the ledger panel, so it has no side effects)
function rates30business(D, h, minding) {
  const T = TYPES30business[D.type], st = D.staff, night = h >= 22 || h < 6, napping = st.includes('norm') && (h === 13 || h === 14);
  const working = st.length - (napping ? 1 : 0), ev = D.ev && D.ev.k === 'geese';
  let foot = CFG30business.base * T.foot * tod30business(D.type, h) * (D.up.sign ? 1.3 : 1) * (0.6 + 0.16 * D.rep);
  if (st.includes('barb')) foot *= 0.85; if (night && st.includes('norm')) foot *= 2; if (D.boost > 0) foot *= 1.5; if (ev) foot *= 0.3;
  let service = working >= 2 ? 1 : working === 1 ? 0.9 : minding ? 0.9 : 0.5; if (working > 0 && st.includes('dot')) service += 0.15;
  const conv = Math.min(1, T.conv[D.price] * service + (D.up.seats ? 0.1 : 0));
  return { foot, conv, service, working, napping, jar: working === 0 && !minding, geese: !!ev };
}
function hour30business(h, minding) {
  const D = st30business(); if (!D.owned) return null; M30business.hours++;
  D.hod++; if (D.boost > 0 && isOpen30business(D, h)) D.boost--;
  let out = null;
  if (isOpen30business(D, h)) {
    const T = TYPES30business[D.type], t = D.today, R = rates30business(D, h, minding);
    t.open++; D.fv += R.foot; const vis = Math.floor(D.fv); D.fv -= vis;
    D.fs += vis * R.conv; let want = Math.floor(D.fs); D.fs -= want;
    let sales = Math.min(want, D.stock); if (want > sales) t.lostStock += want - sales;
    const price = T.sell[D.price], room = Math.floor((CFG30business.tillCap - D.till) / price);
    if (sales > room) { t.lostTill += sales - Math.max(0, room); sales = Math.max(0, room); }
    const rev = Math.round(sales * price * (D.staff.includes('clem') ? 0.9 : 1));
    D.stock -= sales; D.till = Math.min(CFG30business.tillCap, D.till + rev);
    t.vis += vis; t.sales += sales; t.rev += rev; t.cogs += sales * T.cost; if (R.jar) t.jar++; if (R.geese) t.geese++; if (R.napping) t.nap++;
    out = { vis, sales, rev, R };
  }
  if (D.hod >= 24) endDay30business();
  return out;
}
function wages30business(D) { let w = 0; for (const s of D.staff) w += STAFF30business[s].wage; return Math.round(w * D.today.open / 12); }
function why30business(D, t) {
  if (!t.open) return 'Shut all day. Nothing in, nothing out.';
  if (t.lostStock > 0 && t.lostStock >= t.lostTill) return 'Ran out of stock: ' + t.lostStock + ' customers left with nothing.';
  if (t.lostTill > 0) return 'The till was full: ' + t.lostTill + ' sales turned away. Empty it.';
  if (t.geese > 2) return 'Geese on the forecourt for ' + t.geese + ' hours. People drove on.';
  if (t.jar > t.open / 2) return 'Nobody on the counter: the honesty jar caught about half.';
  if (D.price === 2) return 'Cheeky prices: most people only looked.';
  if (t.nap > 0 && D.staff.length === 1) return 'Norm napped through the lunch trade.';
  if (D.rep < 2) return 'Word is bad. Few people stop.';
  return D.rep >= 4 ? 'A good day. People like the place.' : 'An ordinary day.';
}
function endDay30business() {
  const D = st30business(), t = D.today, T = TYPES30business[D.type]; M30business.days++; D.stats.days++;
  let wages = wages30business(D), rent = CFG30business.rent, note = '';
  if (D.staff.includes('dot') && t.open) { const eat = Math.min(3, D.stock); D.stock -= eat; t.cogs += eat * T.cost; }
  let need = wages + rent, fromTill = Math.min(D.till, need); D.till -= fromTill; need -= fromTill;
  if (need > 0) { const c = Math.min(S.coins, need); S.coins -= c; need -= c; if (c > 0) note = ' You covered $' + c + ' from your own pocket.'; }
  if (need > 0 && D.staff.length) { D.staff = []; D.rep = Math.max(0, D.rep - 0.5); note = ' Wages went unpaid. The staff walked out.'; }
  // reputation moves a third of the way to where the day's running points
  let target = 2.6 + [0.9, 0.3, -0.7][D.price] + (D.staff.length ? 0.3 : -0.5) + (D.staff.includes('clem') ? 0.6 : 0) + (D.up.seats ? 0.5 : 0);
  if (t.vis > 0 && t.lostStock / Math.max(1, t.sales + t.lostStock) > 0.25) target -= 1;
  if (t.open) D.rep = num30business(D.rep + (target - D.rep) * (D.staff.includes('clem') ? 0.45 : 0.3), 2.5, 0, 5);
  const net = t.rev - t.cogs - wages - rent + t.ev;
  D.ledger.push({ d: D.day, vis: t.vis, sales: t.sales, rev: t.rev, cogs: t.cogs, wages, rent, ev: t.ev, net, why: why30business(D, t) + note }); while (D.ledger.length > 5) D.ledger.shift();
  D.stats.earned += net; D.day++; D.hod = 0; D.today = today30business();
  try { if (mode === 'play' && !busy30business()) toast(bizName30business(D) + ': DAY ' + (D.day - 1) + ' ' + (net >= 0 ? '+$' + net : '-$' + (-net)) + '\n' + (D.till > 0 ? '$' + D.till + ' waiting in the till' : 'The till is empty') + (D.stock < 5 ? ' \u2022 STOCK LOW' : ''), 3); } catch (e) { }
  save(); return net;
}
// ---------- the clock: only real play time counts (winding Mort's clock or a mission setting the hour does not) ----------
const CLK30business = { S: null, last: null, h: -1 };
function clock30business() {
  if (CLK30business.S !== S || CLK30business.last === null) { CLK30business.S = S; CLK30business.last = S.time; CLK30business.h = Math.floor(S.time); return; }
  const d = (S.time - CLK30business.last + 24) % 24, h0 = CLK30business.h, h1 = Math.floor(S.time); CLK30business.last = S.time; CLK30business.h = h1;
  if (!(d > 0 && d < 0.05)) return;
  const D = st30business(); if (!D.owned) return;
  if (!MS && !HR.chase) { if (D.ev) { if (!RUSH30business.on) D.ev.left -= d; } else D.evIn -= d; }
  if (h1 !== h0) { const p = ppos30business(PP30business), minding = P.onFoot && Math.hypot(p.x - SITE30business.counter[0], p.z - SITE30business.counter[1]) < 12 && !(typeof IN7 !== 'undefined' && IN7.room);
    hour30business(((h0 % 24) + 24) % 24, minding); save(); }
}

// ---------- geometry: world-space parts written into a few lists, one mesh per list ----------
const GEO30business = { box: new THREE.BoxGeometry(1, 1, 1), cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 8), sph: new THREE.SphereGeometry(0.5, 7, 5), cone: new THREE.ConeGeometry(0.5, 1, 7) };
const TMP30business = { m: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), p: new THREE.Vector3(), s: new THREE.Vector3(), c: new THREE.Color(), o: { x: 0, z: 0 } };
const GRP30business = { root: null, base: null, dyn: null, sign: null, signKey: '', key: '', brush: null, marker: null, lamp: null };
function part30business(B, ch, geo, col, x, y, z, sx, sy, sz, rx, ry, rz) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone(), t = TMP30business;
  t.m.compose(t.p.set(x, y, z), t.q.setFromEuler(t.e.set(rx || 0, ry || 0, rz || 0)), t.s.set(sx, sy, sz)); g.applyMatrix4(t.m);
  const n = g.attributes.position.count, cc = new Float32Array(n * 3); t.c.set(col); for (let i = 0; i < n; i++) { cc[i * 3] = t.c.r; cc[i * 3 + 1] = t.c.g; cc[i * 3 + 2] = t.c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(cc, 3)); if (g.attributes.uv) g.deleteAttribute('uv'); B[ch].push(g);
}
const bx30business = (B, w, h, d, col, x, y, z, rx, ry, rz, ch) => part30business(B, ch || 'solid', GEO30business.box, col, x, y, z, w, h, d, rx, ry, rz);
const cy30business = (B, r, h, col, x, y, z, rx, ry, rz, ch) => part30business(B, ch || 'solid', GEO30business.cyl, col, x, y, z, r * 2, h, r * 2, rx, ry, rz);
const ball30business = (B, rx, ry, rz, col, x, y, z, ch) => part30business(B, ch || 'solid', GEO30business.sph, col, x, y, z, rx * 2, ry * 2, rz * 2);
function concat30business(list) {
  let n = 0; for (const g of list) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
  for (const g of list) { const c = g.attributes.position.count; pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); col.set(g.attributes.color.array, o * 3); o += c; g.dispose(); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeBoundingSphere(); geo.computeBoundingBox(); return geo;
}
function own30business(m) { m.castShadow = false; m.receiveShadow = true; m.userData.noMerge = true; m.userData.noOutline = true; m.userData.r30business = 1; return m; }
function flush30business(B, grp) {
  const add = (list, mat, outline) => { if (!list.length) return; const m = own30business(new THREE.Mesh(concat30business(list), mat)); grp.add(m);
    if (outline) { const o = new THREE.Mesh(m.geometry, OUTLINE_MAT_SM); o.userData.isOutline = true; o.userData.noMerge = true; o.castShadow = false; o.receiveShadow = false; o.visible = settings.quality > 0; m.add(o); OUTLINES.push(o); } };
  add(B.solid, vcm23(), true); add(B.thin, vcm23(), false); add(B.lamp, LAMP_MAT, false); B.solid = []; B.thin = []; B.lamp = [];
}
function clear30business(grp) {
  for (let i = grp.children.length - 1; i >= 0; i--) { const m = grp.children[i];
    for (const o of m.children) { const k = OUTLINES.indexOf(o); if (k >= 0) OUTLINES.splice(k, 1); }
    if (m.geometry && !m.userData.sharedGeo) m.geometry.dispose(); grp.remove(m); }
}
function count30business() { let tr = 0, dr = 0; if (GRP30business.root) GRP30business.root.traverse(o => { if (o.isMesh && o.geometry && o.geometry.attributes.position) { tr += o.geometry.attributes.position.count / 3; dr++; } }); M30business.tris = Math.round(tr); M30business.draws = dr; }
function coll30business(x0, x1, z0, z1) { COLL.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), r30business: 1 }); }
function circ30business(x, z, r, tag) { const c = { x, z, r, r30business: tag || 1 }; CIRC.push(c); return c; }
function uncoll30business(tag) { for (let i = COLL.length - 1; i >= 0; i--) if (COLL[i].r30business === tag) COLL.splice(i, 1); for (let i = CIRC.length - 1; i >= 0; i--) if (CIRC[i].r30business === tag) CIRC.splice(i, 1); }
function newB30business() { return { solid: [], thin: [], lamp: [] }; }

// the part that never changes: the pad, the parking strip, the sign frame, the back fence, scrub on the slope
function buildBase30business() {
  const B = newB30business(), p = SITE30business.pad, conc = 0xb9b4a6, dk = 0x8f8a7e;
  bx30business(B, p.x1 - p.x0, 0.06, p.z1 - p.z0, conc, (p.x0 + p.x1) / 2, 0.03, (p.z0 + p.z1) / 2, 0, 0, 0, 'thin');
  for (let i = 0; i < 4; i++) bx30business(B, 0.1, 0.012, 18, dk, p.x0 + 3 + i * 3.75, 0.066, 105.5, 0, 0, 0, 'thin'); // slab joints
  for (const z of [97.7, 101.3]) bx30business(B, 9, 0.012, 0.14, 0xf0ecd8, -43, 0.068, z, 0, 0, 0, 'thin'); // the parking strip
  bx30business(B, 6.5, 0.05, 4, dk, -50.7, 0.026, 99.5, 0, 0, 0, 'thin'); bx30business(B, 3, 0.05, 2.4, dk, -49, 0.026, 104.5, 0, 0, 0, 'thin'); // drive-in and footpath to the sidewalk
  // sign frame (the board itself is a canvas texture)
  const [sx, sz] = SITE30business.sign; for (const dz of [-1.75, 1.75]) { cy30business(B, 0.11, 3.7, 0x5a4a3a, sx, 1.85, sz + dz); bx30business(B, 0.5, 0.3, 0.5, 0x6a6a70, sx, 0.15, sz + dz); circ30business(sx, sz + dz, 0.3, 'base'); }
  bx30business(B, 0.14, 1.9, 3.9, 0x3a3a44, sx, 2.7, sz);
  // back fence along the east edge of the pad (open at the north end, where the drive-through runs out)
  for (let z = 105.6; z <= 114.4; z += 2.2) cy30business(B, 0.07, 1.5, 0x7a7a82, p.x1 + 0.1, 0.75, z);
  for (const y of [0.5, 1.35]) bx30business(B, 0.05, 0.06, 8.8, 0x9a9aa2, p.x1 + 0.1, y, 110, 0, 0, 0, 'thin');
  coll30business(p.x1, p.x1 + 0.25, 105.5, 114.5); COLL[COLL.length - 1].r30business = 'base';
  // scrub on the slope (sits on the ground the terrain gives)
  const scrub = [[-27, 100, 0.5], [-24, 106, 0.7], [-29.5, 111, 0.45], [-22, 113, 0.8], [-26, 118, 0.6], [-31, 119.5, 0.5], [-20.5, 99, 0.55], [-36, 118.5, 0.5], [-42, 119, 0.6]];
  for (const [x, z, r] of scrub) { const y = gH21(x, z); ball30business(B, r, r * 0.7, r, 0x5f8a48, x, y + r * 0.5, z, 'thin'); ball30business(B, r * 0.6, r * 0.5, r * 0.6, 0x76a058, x + r * 0.6, y + r * 0.35, z + r * 0.3, 'thin'); }
  flush30business(B, GRP30business.base);
}
// what the lot holds right now: vacant clutter, or the business and its upgrades
function buildDyn30business(D) {
  const B = newB30business(), K = SITE30business; uncoll30business(1); GRP30business.brush = null;
  if (!D.owned) {
    for (const [x, z] of [[-40, 104], [-37, 110], [-44, 108.5], [-35.5, 100.5], [-41.5, 112.5], [-45.5, 101]]) { part30business(B, 'thin', GEO30business.cone, 0x5f8a48, x, 0.3, z, 0.3, 0.55, 0.3); part30business(B, 'thin', GEO30business.cone, 0x76a058, x + 0.22, 0.24, z + 0.1, 0.24, 0.42, 0.24, 0, 0, 0.3); }
    for (let i = 0; i < 3; i++) cy30business(B, 0.42, 0.24, 0x26262a, -36, 0.18 + i * 0.25, 106.5); circ30business(-36, 106.5, 0.5);
    bx30business(B, 1.2, 0.14, 1.0, 0xa88050, -39.5, 0.13, 109.5, 0, 0.3, 0); part30business(B, 'solid', GEO30business.cone, 0xe86a20, -42.5, 0.36, 105.5, 0.4, 0.6, 0.4);
    bx30business(B, 0.9, 0.5, 0.6, 0x9aa0a8, -38, 0.5, 113, 0, 0.5, 0.2); // a shopping trolley, more or less
    flush30business(B, GRP30business.dyn); return;
  }
  const t = D.type, cnt = 0x8a6a40;
  // every type has the same front desk: counter, till, a bell
  bx30business(B, 0.9, 0.98, 3.4, t === 'wash' ? 0x4a8ab8 : t === 'yard' ? 0x7a6a50 : 0xc8503a, -41.15, 0.49, 108); bx30business(B, 1.1, 0.08, 3.6, 0xd8c8a0, -41.15, 1.02, 108);
  bx30business(B, 0.42, 0.3, 0.5, 0x2a2a30, -41.2, 1.21, 108); bx30business(B, 0.3, 0.2, 0.36, 0xd8b040, -41.2, 1.44, 108, 0, 0, 0.25, 'thin'); ball30business(B, 0.09, 0.06, 0.09, 0xd8b040, -41.2, 1.1, 109.2, 'thin');
  coll30business(-41.7, -34.6, 105.8, 110.2);
  if (t === 'cart') {
    bx30business(B, 2.6, 2.3, 4.2, 0xe8dcc0, -37.9, 1.85, 108); bx30business(B, 2.7, 0.5, 4.3, 0xc8503a, -37.9, 0.95, 108); bx30business(B, 2.8, 0.12, 4.4, 0x8a8a90, -37.9, 3.06, 108);
    bx30business(B, 0.1, 1.0, 2.6, 0x2a2230, -39.22, 2.0, 108); // the hatch
    for (const z of [106.7, 109.3]) for (const x of [-38.9, -36.9]) cy30business(B, 0.38, 0.3, 0x1e1e22, x, 0.38, z, Math.PI / 2, 0, 0);
    bx30business(B, 0.12, 0.12, 1.4, 0x5a5a60, -37.9, 0.55, 105.2); cy30business(B, 0.16, 1.0, 0x8a8a90, -36.9, 3.6, 109.4); part30business(B, 'solid', GEO30business.cone, 0x6a6a70, -36.9, 4.2, 109.4, 0.5, 0.3, 0.5);
    for (let i = 0; i < 6; i++) bx30business(B, 3.2, 0.06, 0.62, i % 2 ? 0xf4ead8 : 0xc8503a, -40.7, 2.82, 106.45 + i * 0.62, 0, 0, 0.12); // striped awning over the counter
    for (const z of [106.2, 109.8]) cy30business(B, 0.05, 2.65, 0x5a5a60, -42.2, 1.33, z);
    for (let i = 0; i < 7; i++) part30business(B, 'lamp', GEO30business.sph, 0xffffff, -42.25, 2.52, 106.3 + i * 0.57, 0.2, 0.24, 0.2);
    for (const z of [110.6, 111.0]) cy30business(B, 0.17, 0.7, z > 110.8 ? 0xd8b040 : 0xc8503a, -35.2, 0.35, z); // gas bottles
    bx30business(B, 0.08, 1.3, 0.9, 0x2a2230, -42.6, 0.75, 111.0, 0, 0.5, 0.12); circ30business(-42.6, 111, 0.45); // menu board
  } else if (t === 'wash') {
    bx30business(B, 3, 2.6, 3.4, 0xd8e4ec, -37.4, 1.3, 108); bx30business(B, 3.3, 0.18, 3.7, 0x4a8ab8, -37.4, 2.69, 108); bx30business(B, 0.08, 0.9, 1.8, 0x7ab8d8, -38.92, 1.75, 108); // pay booth
    const b = K.bay, bxm = (b.x0 + b.x1) / 2, L = b.x1 - b.x0;
    for (const z of [b.z0 - 0.15, b.z1 + 0.15]) { bx30business(B, L, 3.3, 0.22, 0xd8e4ec, bxm, 1.65, z); bx30business(B, L, 0.5, 0.26, 0x4a8ab8, bxm, 2.4, z); coll30business(b.x0, b.x1, z - 0.13, z + 0.13); }
    bx30business(B, L + 0.4, 0.2, b.z1 - b.z0 + 0.8, 0x4a8ab8, bxm, 3.5, 99.5); bx30business(B, 0.3, 0.7, b.z1 - b.z0 + 0.6, 0xf4f0e8, b.x0 - 0.05, 3.15, 99.5);
    for (const z of [b.z0 + 0.32, b.z1 - 0.32]) { cy30business(B, 0.28, 2.6, 0x3a8ad8, bxm, 1.5, z); cy30business(B, 0.31, 0.5, 0xe86a8a, bxm, 1.5, z); }
    for (let i = 0; i < 5; i++) part30business(B, 'lamp', GEO30business.sph, 0xffffff, b.x0 + 0.8 + i * (L - 1.6) / 4, 3.32, 99.5, 0.22, 0.14, 0.22);
    for (const [x, z] of [[-39.6, 103.4], [-38.9, 103.9]]) { cy30business(B, 0.24, 0.42, 0x3a8ad8, x, 0.27, z); ball30business(B, 0.2, 0.1, 0.2, 0xf4f8ff, x, 0.5, z, 'thin'); } circ30business(-39.25, 103.65, 0.6);
  } else {
    bx30business(B, 4, 2.5, 4, 0x8a7a5a, -37.2, 1.25, 108); for (let i = 0; i < 5; i++) bx30business(B, 0.06, 2.4, 0.5, 0x7a6a4a, -39.22, 1.25, 106.4 + i * 0.8, 0, 0, 0, 'thin');
    bx30business(B, 4.6, 0.14, 4.5, 0x6a7a80, -37.2, 2.72, 108, 0, 0, -0.09); bx30business(B, 0.08, 1.9, 0.9, 0x4a3a2a, -39.24, 0.95, 109.4, 0, 0, 0, 'thin');
    // the stock, in rows: a fridge, a bath, tyres, crates, a door, a chair with opinions
    bx30business(B, 0.8, 1.7, 0.75, 0xf0f0ea, -43.2, 0.9, 103.6); bx30business(B, 0.06, 0.5, 0.06, 0x8a8a90, -43.62, 1.2, 103.3, 0, 0, 0, 'thin');
    bx30business(B, 1.7, 0.55, 0.8, 0xf4f4f0, -41.2, 0.45, 103.7); bx30business(B, 1.5, 0.1, 0.6, 0x9ad0e8, -41.2, 0.68, 103.7, 0, 0, 0, 'thin');
    for (let i = 0; i < 4; i++) cy30business(B, 0.4, 0.22, 0x26262a, -39.2, 0.17 + i * 0.23, 103.6); bx30business(B, 0.9, 2.0, 0.08, 0x5a8a6a, -37.6, 1.05, 103.9, 0.14, 0, 0);
    coll30business(-43.75, -37.1, 103.1, 104.2);
    for (let i = 0; i < 5; i++) { const z = 111.1 + i * 0.75, h = 0.5 + (i % 3) * 0.25; bx30business(B, 0.7, h, 0.62, [0xa88050, 0x9a7446, 0xc8503a, 0x4a8ab8, 0xd8b040][i], -33.4, 0.06 + h / 2, z, 0, i * 0.3, 0); }
    coll30business(-33.85, -32.95, 110.7, 114.5);
    bx30business(B, 0.5, 0.06, 0.5, 0x6a4a2a, -44.6, 0.5, 112.2); bx30business(B, 0.5, 0.6, 0.06, 0x6a4a2a, -44.6, 0.8, 112.45); for (const [dx, dz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) bx30business(B, 0.05, 0.5, 0.05, 0x6a4a2a, -44.6 + dx, 0.25, 112.2 + dz, 0, 0, 0, 'thin');
    for (let i = 0; i < 6; i++) part30business(B, 'lamp', GEO30business.sph, 0xffffff, -39.3, 2.45, 106.4 + i * 0.64, 0.18, 0.22, 0.18);
  }
  if (D.up.sign) { // a pylon with an arrow, at the corner nearest the road
    const x = -47.1, z = 96.9; cy30business(B, 0.16, 7.2, 0x5a5a60, x, 3.6, z); bx30business(B, 0.7, 0.4, 0.7, 0x6a6a70, x, 0.2, z); circ30business(x, z, 0.4);
    bx30business(B, 0.22, 1.5, 3.4, 0xffd866, x, 6.4, z + 0.9); bx30business(B, 0.24, 0.5, 2.0, 0xc8503a, x, 6.4, z + 0.7); part30business(B, 'solid', GEO30business.cone, 0xc8503a, x, 6.4, z + 2.1, 0.26, 0.9, 1.1, Math.PI / 2, 0, 0);
    for (let i = 0; i < 6; i++) part30business(B, 'lamp', GEO30business.sph, 0xffffff, x, 7.3, z - 0.6 + i * 0.6, 0.2, 0.22, 0.2);
  }
  if (D.up.seats) for (const [x, z, c] of [[-37.2, 112.6, 0xc8503a], [-41, 112.6, 0x4a8ab8]]) {
    bx30business(B, 1.6, 0.08, 0.8, 0xb89060, x, 0.76, z); for (const dz of [-0.75, 0.75]) bx30business(B, 1.6, 0.06, 0.3, 0xa88050, x, 0.45, z + dz);
    for (const dx of [-0.6, 0.6]) bx30business(B, 0.08, 0.76, 1.7, 0x6a4a2a, x + dx, 0.38, z, 0, 0, 0, 'thin');
    cy30business(B, 0.04, 2.4, 0x5a5a60, x, 1.2, z, 0, 0, 0, 'thin'); part30business(B, 'solid', GEO30business.cone, c, x, 2.55, z, 2.4, 0.6, 2.4); circ30business(x, z, 0.95);
  }
  if (D.up.shed) { const x = -34.9, z = 103.8;
    bx30business(B, 3.2, 2.3, 2.8, 0x7a8a6a, x, 1.15, z); bx30business(B, 3.5, 0.14, 3.1, 0x4a5a48, x, 2.42, z, 0, 0, 0.08); bx30business(B, 0.06, 1.8, 1.1, 0x5a6a50, x - 1.62, 0.9, z, 0, 0, 0, 'thin');
    bx30business(B, 0.6, 0.6, 0.6, 0xa88050, x - 2.1, 0.36, z + 1.0, 0, 0.3, 0); bx30business(B, 0.5, 0.5, 0.5, 0x9a7446, x - 2.1, 0.91, z + 1.0, 0, -0.2, 0);
    coll30business(x - 2.45, x + 1.6, z - 1.4, z + 1.4); }
  flush30business(B, GRP30business.dyn);
  if (t === 'wash') { // the one moving part: a roller over the bay
    const b = K.bay, m = own30business(new THREE.Mesh(GEO30business.cyl, M(0xe86a8a))); m.userData.sharedGeo = 1; m.scale.set(0.7, b.z1 - b.z0 - 0.5, 0.7); m.rotation.x = Math.PI / 2; m.position.set((b.x0 + b.x1) / 2 + 1.6, 3.0, 99.5); GRP30business.dyn.add(m); GRP30business.brush = m; }
}
function dynKey30business(D) { return D.owned ? D.type + (D.up.sign ? 's' : '') + (D.up.seats ? 't' : '') + (D.up.shed ? 'h' : '') : 'vacant'; }
// keep the player (and the parked car) out of anything that has just been built on top of them
function unstick30business() {
  const hit = (x, z, r) => { for (const c of COLL) if (c.r30business && x > c.x0 - r && x < c.x1 + r && z > c.z0 - r && z < c.z1 + r) return true; for (const c of CIRC) if (c.r30business && Math.hypot(x - c.x, z - c.z) < c.r + r) return true; return false; };
  if (P.onFoot && hit(P.x, P.z, 0.5)) { P.x = SITE30business.signAct[0]; P.z = SITE30business.signAct[1] - 2.4; if (P.rig) P.rig.root.position.set(P.x, P.y || 0, P.z); }
  if (car && hit(car.x, car.z, 1.6)) { car.x = -51.5; car.z = 99.5; car.vx = car.vz = 0; car.mesh.position.x = car.x; car.mesh.position.z = car.z; if (!P.onFoot) { P.x = car.x; P.z = car.z; } }
}
function rebuild30business(force) {
  const D = st30business(), key = dynKey30business(D); if (!GRP30business.root || (!force && key === GRP30business.key)) return false;
  clear30business(GRP30business.dyn); buildDyn30business(D); GRP30business.key = key; M30business.rebuilds++; count30business();
  M30business.coll = COLL.filter(c => c.r30business).length; M30business.circ = CIRC.filter(c => c.r30business).length;
  try { unstick30business(); } catch (e) { err30business('unstick', e); }
  return true;
}
// ---------- the sign: one canvas, redrawn when the words change ----------
const SIGN30business = { cv: null, tex: null };
function signDraw30business() {
  const D = st30business(), T = TYPES30business[D.type], open = openNow30business(D);
  const lines = D.owned ? [bizName30business(D), stars30business(D.rep), T.tag + ' \u2022 ' + (open ? 'OPEN' : 'SHUT')] : ['FOR LEASE', 'INQUIRE WITHIN', '(THERE IS NO WITHIN)'];
  const key = lines.join('|'); if (key === GRP30business.signKey || !SIGN30business.cv) return false; GRP30business.signKey = key;
  const g = SIGN30business.cv.getContext('2d'), W = 512, H = 256; g.fillStyle = D.owned ? '#2a2230' : '#f4ead8'; g.fillRect(0, 0, W, H);
  g.strokeStyle = D.owned ? '#ffd866' : '#c02020'; g.lineWidth = 10; g.strokeRect(6, 6, W - 12, H - 12); g.textAlign = 'center'; g.textBaseline = 'middle';
  const sizes = D.owned ? [58, 54, 26] : [84, 40, 30], ys = D.owned ? [66, 140, 208] : [78, 158, 212], cols = D.owned ? ['#ffd866', '#ffcf3a', '#f4ead8'] : ['#c02020', '#222', '#222'];
  lines.forEach((t, i) => { let f = sizes[i]; g.font = '900 ' + f + 'px "Trebuchet MS", sans-serif'; while (g.measureText(t).width > W - 36 && f > 12) { f -= 2; g.font = '900 ' + f + 'px "Trebuchet MS", sans-serif'; } g.fillStyle = cols[i]; g.fillText(t, W / 2, ys[i]); });
  SIGN30business.tex.needsUpdate = true; M30business.signDraws++; M30business.signText = key;
  // the map label follows the name
  try { const L = LANDMARKS.biz30business, nm = D.owned ? bizName30business(D) : 'Vacant Lot'; if (L && L.name !== nm) { L.name = nm; const old = L.label, s = labelSprite(nm, L.color, 16); s.position.set(L.x, 18, L.z); world.add(s); L.label = s; if (old) { world.remove(old); if (old.material) { if (old.material.map) old.material.map.dispose(); old.material.dispose(); } } } } catch (e) { err30business('label', e); }
  return true;
}
function buildSign30business() {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; SIGN30business.cv = cv; SIGN30business.tex = new THREE.CanvasTexture(cv); SIGN30business.tex.colorSpace = THREE.SRGBColorSpace;
  const [sx, sz] = SITE30business.sign, mat = new THREE.MeshBasicMaterial({ map: SIGN30business.tex, side: THREE.FrontSide, fog: true }), geo = new THREE.PlaneGeometry(3.7, 1.8);
  for (const s of [-1, 1]) { const m = own30business(new THREE.Mesh(geo, mat)); m.receiveShadow = false; m.position.set(sx + s * 0.08, 2.7, sz); m.rotation.y = s * Math.PI / 2; GRP30business.root.add(m); }
  GRP30business.sign = mat;
}
function siteCheck30business() {
  const p = SITE30business.pad, bad = []; let mh = 0;
  for (let x = p.x0; x <= p.x1; x += 2.5) for (let z = p.z0; z <= p.z1; z += 2.25) { mh = Math.max(mh, gH21(x, z)); if (onRoad(x, z)) bad.push('road'); }
  if (mh > 0.06) bad.push('slope ' + mh.toFixed(2));
  for (const c of COLL) if (!c.r30business && c.x1 > p.x0 && c.x0 < p.x1 && c.z1 > p.z0 && c.z0 < p.z1) bad.push('coll');
  for (const c of CIRC) if (!c.r30business && c.x + c.r > p.x0 && c.x - c.r < p.x1 && c.z + c.r > p.z0 && c.z - c.r < p.z1) bad.push('circ');
  M30business.site = bad.length ? bad.join(',') : 'clear'; M30business.padH = mh;
}
function mapDraw30business() {
  if (!MAPIMG) return; const g = MAPIMG.getContext('2d'), p = SITE30business.pad, X = MAP_X0, Z = MAP_Z0;
  g.fillStyle = '#b9b4a6'; g.fillRect(p.x0 - X, p.z0 - Z, p.x1 - p.x0, p.z1 - p.z0); g.fillStyle = '#c8503a'; g.fillRect(-41.7 - X, 105.8 - Z, 7, 4.4);
  g.fillStyle = '#7fe0c0'; g.beginPath(); g.arc(SITE30business.cx - 7 - X, SITE30business.cz - 3.5 - Z, 5, 0, 7); g.fill(); M30business.mapDrawn++;
}
function build30business() {
  if (GRP30business.root) return; siteCheck30business();
  const R = GRP30business.root = new THREE.Group(); R.userData.r30business = 1; GRP30business.base = new THREE.Group(); GRP30business.dyn = new THREE.Group(); R.add(GRP30business.base); R.add(GRP30business.dyn); world.add(R);
  buildBase30business(); buildSign30business();
  landmark('biz30business', 'Vacant Lot', 'MB', SITE30business.cx, SITE30business.cz, SITE30business.door, '#7fe0c0');
  const mk = GRP30business.marker = labelSprite('!', '#ff8040', 3); mk.scale.set(2.6, 2.6, 1); mk.visible = false; R.add(mk);
  rebuild30business(true); signDraw30business(); M30business.built = 1;
}

// ---------- figures: customers, staff, a visiting car (plain rigs of our own; nothing here is in the pedestrian lists) ----------
const LOOKS30business = [{ top: 0xc86a4a, bot: 0x3a3a48, hc: 0x2a1a10 }, { top: 0x4a8ab8, bot: 0x5a4a3a, hc: 0xe8c050, hair: 'long' }, { top: 0xd8c040, bot: 0x2a2a3a, hc: 0x6a3a20 }, { top: 0x7a5a9a, bot: 0x3a3a3a, hc: 0xaaaaaa }];
const FIG30business = { pool: [], staff: {}, spawnT: 4, car: null, carT: 20, carSt: '', carHold: 0, carCirc: null, insp: null, visitor: null, visitorId: '', geese: [], beacon: null, near: false };
function rig30business(look) { const r = makeRig(Object.assign({}, look)); r.root.visible = false; r.root.userData.r30business = 1; world.add(r.root); return r; }
function poolRig30business() {
  for (const w of FIG30business.pool) if (!w.on) return w;
  if (FIG30business.pool.length >= (IS_TOUCH ? 3 : 4)) return null;
  const w = { r: rig30business(LOOKS30business[FIG30business.pool.length % LOOKS30business.length]), on: false, x: 0, z: 0, st: '', t: 0, tx: 0, tz: 0, q: -1, pat: 0 }; FIG30business.pool.push(w); return w;
}
function walkTo30business(w, dt, spd) {
  const dx = w.tx - w.x, dz = w.tz - w.z, d = Math.hypot(dx, dz); if (d < 0.15) { animRig(w.r, dt, 0, T); return true; }
  const s = Math.min(d, spd * dt); w.x += dx / d * s; w.z += dz / d * s; w.r.root.position.set(w.x, 0, w.z); w.r.root.rotation.y = lerpAng(w.r.root.rotation.y, Math.atan2(dx, dz), dt * 8); animRig(w.r, dt, spd, T); return false;
}
function freeWalker30business(w) { w.on = false; w.st = ''; w.q = -1; w.r.root.visible = false; }
function spawnWalker30business(st, q) {
  const w = poolRig30business(); if (!w) return null; const K = SITE30business;
  w.on = true; w.st = st; w.q = q; w.x = K.walkIn[0]; w.z = K.walkIn[1] + (Math.random() - 0.5) * 2; w.tx = K.queue[q][0]; w.tz = K.queue[q][1]; w.t = 0; w.pat = 0;
  w.r.root.position.set(w.x, 0, w.z); w.r.root.visible = true; M30business.walkers++; return w;
}
function customers30business(dt, D, open) {
  const F = FIG30business, K = SITE30business, geese = D.ev && D.ev.k === 'geese';
  if (open && !RUSH30business.on && (F.spawnT -= dt) <= 0) { const R = rates30business(D, Math.floor(S.time) % 24, false); F.spawnT = clamp(22 / Math.max(0.3, R.foot), 5, 30) * (0.7 + Math.random() * 0.6);
    const q = Math.random() < 0.5 ? 0 : 1; if (!F.pool.some(w => w.on && w.q === q)) spawnWalker30business(geese ? 'peek' : 'in', q); }
  for (const w of F.pool) { if (!w.on || w.st === 'rush' || w.st === 'rushIn') continue;
    if (w.st === 'in' || w.st === 'peek') { if (w.st === 'peek' && w.x > -47.6) { w.st = 'out'; w.tx = K.walkOut[0]; w.tz = K.walkOut[1]; continue; }
      if (walkTo30business(w, dt, 1.7)) { w.st = 'wait'; w.t = 2.5 + Math.random() * 2; w.r.root.rotation.y = Math.PI / 2; } }
    else if (w.st === 'wait') { animRig(w.r, dt, 0, T); if ((w.t -= dt) <= 0) { w.st = 'out'; w.tx = K.walkOut[0]; w.tz = K.walkOut[1]; } }
    else if (w.st === 'out') { if (walkTo30business(w, dt, 1.9)) freeWalker30business(w); } }
}
function staffFig30business(dt, D, show) {
  const F = FIG30business, K = SITE30business; let slot = 0;
  for (const id of STAFF_IDS30business) { const on = show && D.staff.includes(id); let r = F.staff[id];
    if (on && !r) r = F.staff[id] = rig30business(STAFF30business[id].look);
    if (!r) continue; r.root.visible = on; if (!on) continue;
    const p = K.staff[slot++ % 2]; r.root.position.set(p[0], 0, p[1]); r.root.rotation.y = -Math.PI / 2; animRig(r, dt, 0, T); }
}
function carFig30business(dt, D, open) {
  const F = FIG30business, K = SITE30business;
  if (!F.car) { if (!open || (F.carT -= dt) > 0) return; F.carT = 40 + Math.random() * 45; const p = ppos30business(PP30business);
    if (Math.abs(p.z - 99.5) < 4 && p.x < -40 && p.x > -58) return; // you are in the drive: not now
    if (car && Math.abs(car.z - 99.5) < 4 && car.x < -40 && car.x > -58) return;
    const cols = [0xe04040, 0x3070e0, 0x40b060, 0xf0d040, 0xa060e0, 0xff8030], m = buildCarMesh('traffic', cols[(Math.random() * cols.length) | 0]); m.userData.r30business = 1; m.traverse(o => { o.userData.noMerge = true; });
    m.position.set(K.carIn[0], 0, K.carIn[1]); m.rotation.y = Math.PI / 2; world.add(m); try { addOutlines(m, false); } catch (e) { }
    F.car = m; F.carSt = 'in'; F.carHold = 0; M30business.carVisits++; return; }
  const m = F.car, p = ppos30business(PP30business), blocked = Math.abs(p.z - m.position.z) < 2.6 && Math.abs(p.x - m.position.x) < 5;
  if (F.carSt === 'in') { if (!blocked) m.position.x = Math.min(K.carPark[0], m.position.x + 5 * dt); if (m.position.x >= K.carPark[0]) { F.carSt = 'park'; F.carHold = 7; F.carCirc = circ30business(K.carPark[0], K.carPark[1], 1.7, 'car'); if (D.type === 'wash') { try { word7(K.carPark[0] + 2, 3.2, K.carPark[1], 'SCRUB!', '#9fd8ff', 3); } catch (e) { } } } }
  else if (F.carSt === 'park') { if ((F.carHold -= dt) <= 0 && !blocked) { F.carSt = 'out'; uncoll30business('car'); F.carCirc = null; } }
  else { if (!blocked) m.position.x -= 4 * dt; if (m.position.x <= K.carIn[0]) carGone30business(); }
}
function carGone30business() { const F = FIG30business, m = F.car; if (!m) return; uncoll30business('car'); F.carCirc = null; F.car = null; F.carSt = '';
  m.traverse(o => { if (o.userData && o.userData.isOutline) { const k = OUTLINES.indexOf(o); if (k >= 0) OUTLINES.splice(k, 1); } }); world.remove(m); }

// ---------- events ----------
const RUSH30business = { on: false, t: 0, served: 0, missed: 0, takings: 0, gap: 0 };
function eligibleVisit30business() { const out = []; let star = ''; try { star = LV().star; } catch (e) { }
  for (const id of VISIT_IDS30business) if (NPCS[id] && CAST[id] && id !== star) out.push(id); return out; }
function supplyPos30business(D) { const L = LANDMARKS[TYPES30business[D.type].supply]; return L && L.door ? [L.door.x, L.door.z] : [-110, 16]; }
function startEvent30business(k, who) {
  const D = st30business(); if (!D.owned || D.ev || !EVENTS30business[k]) return false;
  const E = EVENTS30business[k], ev = { k, left: E.hours, got: 0, who: '', shoo: 0 };
  if (k === 'visit') { const list = eligibleVisit30business(); ev.who = who && list.includes(who) ? who : list.length ? pick(list) : ''; if (!ev.who) return false; }
  D.ev = ev; D.last = k; M30business.events++;
  let txt = E.say; if (k === 'supply') txt = 'Your order went to ' + TYPES30business[D.type].supplyName + ' by mistake. Fetch it and bring it back.'; if (k === 'visit') txt = CAST[ev.who].name + ' is at your counter.';
  try { toast(bizName30business(D) + ': ' + E.name + '\n' + txt, 3.6); SFX.blip(); } catch (e) { }
  save(); return true;
}
function evMoney30business(D, n) { n = Math.round(n); if (n >= 0) D.till = Math.min(CFG30business.tillCap, D.till + n); else { const a = Math.min(D.till, -n); D.till -= a; S.coins = Math.max(0, S.coins + (n + a)); } D.today.ev += n; }
function endEvent30business(res, msg) { // res: 'win' | 'lose' | 'ignored'
  const D = st30business(), ev = D.ev; if (!ev) return; D.ev = null; D.evIn = CFG30business.evMin + Math.random() * (CFG30business.evMax - CFG30business.evMin);
  if (res === 'win') { M30business.evWon++; D.stats.won++; } else if (res === 'ignored') M30business.evIgnored++; else M30business.evLost++;
  D.rep = num30business(D.rep, 2.5, 0, 5); M30business.lastEvent = ev.k + ':' + res; M30business.lastEventMsg = msg || '';
  try { if (msg) toast(msg, 3.4); if (res === 'win') SFX.win(); else SFX.fail(); } catch (e) { }
  save();
}
// time ran out with nobody dealing with it: the small cost
function ignoreEvent30business() {
  const D = st30business(), ev = D.ev; if (!ev) return; const nm = bizName30business(D);
  if (ev.k === 'rush') { D.rep -= 0.15; endEvent30business('ignored', nm + ': THE RUSH LEFT\nA coach of hungry people drove on. They will mention it.'); }
  else if (ev.k === 'supply') { if (ev.got) { D.rep -= 0.05; endEvent30business('ignored', nm + ': THE ORDER WENT OFF\nIt sat in your car too long. Do not open the boot.'); } else { const lose = Math.min(10, D.stock); D.stock -= lose; D.today.cogs += lose * TYPES30business[D.type].cost; endEvent30business('ignored', nm + ': ORDER SENT BACK\nThe shelves are ' + lose + ' lighter. The depot shrugged.'); } }
  else if (ev.k === 'inspect') { const R = inspect30business(D, false); inspectResult30business(D, R, false); }
  else if (ev.k === 'geese') { const eat = Math.min(6, D.stock); D.stock -= eat; D.today.cogs += eat * TYPES30business[D.type].cost; D.rep -= 0.1; endEvent30business('ignored', nm + ': THE GEESE LEFT\nOn their own terms. They took ' + eat + ' ' + TYPES30business[D.type].unit + '.'); }
  else if (ev.k === 'visit') { const who = ev.who, rel = typeof relGet29social === 'function' ? relGet29social(who) : 0;
    if (rel <= -20) { D.rep -= 0.4; endEvent30business('ignored', (CAST[who] ? CAST[who].name : 'SOMEBODY') + ' LEFT A REVIEW OF ' + nm + '\nIt is not a good one. It is laminated.'); }
    else endEvent30business('ignored', (CAST[who] ? CAST[who].name : 'SOMEBODY') + ' waited at ' + nm + ' and left.' + (rel >= 20 ? '\nThey would have brought friends.' : '')); }
}
// --- rush ---
function rushStart30business() {
  const D = st30business(), R = RUSH30business; if (!D.ev || D.ev.k !== 'rush' || R.on || busy30business()) return;
  if (!P.onFoot) { toast('Get out of the car. You serve on foot.', 1.8); return; }
  if (D.stock <= 0) { toast('NOTHING TO SELL\nBuy stock first (the sign).', 2.2); return; }
  for (const w of FIG30business.pool) if (w.on) freeWalker30business(w);
  R.on = true; R.t = CFG30business.rushSecs; R.served = 0; R.missed = 0; R.takings = 0; R.gap = 0.2;
  toast('RUSH! 60 SECONDS\nRun to each customer and press ' + (IS_TOUCH ? 'ACT' : 'E'), 2.4);
}
function rushServe30business(w) {
  const D = st30business(), R = RUSH30business, T = TYPES30business[D.type]; if (!R.on || w.st !== 'rush') return;
  if (D.stock <= 0) { rushEnd30business('out'); return; }
  const pay = T.sell[D.price] + 1; D.stock--; R.served++; R.takings += pay; D.till = Math.min(CFG30business.tillCap, D.till + pay); D.today.sales++; D.today.vis++; D.today.rev += pay; D.today.cogs += T.cost; D.stats.served++; M30business.serves++;
  try { SFX.coin(); word7(w.x, 3, w.z, '+$' + pay, '#8ae860', 2.4); } catch (e) { }
  w.st = 'out'; w.tx = SITE30business.walkOut[0]; w.tz = SITE30business.walkOut[1]; if (D.stock <= 0) rushEnd30business('out');
}
function rushEnd30business(why) {
  const D = st30business(), R = RUSH30business; if (!R.on) return; R.on = false;
  for (const w of FIG30business.pool) if (w.on && (w.st === 'rush' || w.st === 'rushIn')) { w.st = 'out'; w.tx = SITE30business.walkOut[0]; w.tz = SITE30business.walkOut[1]; }
  const nm = bizName30business(D), n = R.served, tail = why === 'out' ? ' (sold out)' : why === 'cut' ? ' (cut short)' : '';
  if (n >= CFG30business.rushGoal) { D.rep += 0.3; endEvent30business('win', nm + ': RUSH HANDLED' + tail + '\nServed ' + n + ' \u2022 +$' + R.takings + ' in the till \u2022 the stars went up'); }
  else if (n >= 4) { D.rep += 0.1; endEvent30business('win', nm + ': RUSH SURVIVED' + tail + '\nServed ' + n + ' \u2022 +$' + R.takings + ' in the till'); }
  else { D.rep -= 0.1; endEvent30business('lose', nm + ': THE RUSH WON' + tail + '\nServed ' + n + '. The coach left hungry.'); }
}
function rushTick30business(dt, D) {
  const R = RUSH30business, K = SITE30business; if (!R.on) return;
  if (MS || HR.chase || !P.onFoot || !nearLot30business(10)) { rushEnd30business('cut'); return; }
  R.t -= dt; if (R.t <= 0) { rushEnd30business('time'); return; }
  let active = 0; for (const w of FIG30business.pool) if (w.on && (w.st === 'rush' || w.st === 'rushIn')) active++;
  if (active < 2 && (R.gap -= dt) <= 0) { const free = []; for (let q = 0; q < K.queue.length; q++) if (!FIG30business.pool.some(w => w.on && w.q === q && w.st !== 'out')) free.push(q);
    if (free.length) { const w = spawnWalker30business('rushIn', pick(free)); if (w) { w.x = w.tx - 3.2; w.z = w.tz + (w.q % 2 ? 1 : -1); w.r.root.position.set(w.x, 0, w.z); } } R.gap = 0.7; }
  for (const w of FIG30business.pool) { if (!w.on) continue;
    if (w.st === 'rushIn') { if (walkTo30business(w, dt, 4)) { w.st = 'rush'; w.pat = 10; w.r.root.rotation.y = Math.PI / 2; rigAct(w.r, 'cheer', 9); } }
    else if (w.st === 'rush') { animRig(w.r, dt, 0, T); if ((w.pat -= dt) <= 0) { R.missed++; w.st = 'out'; w.tx = K.walkOut[0]; w.tz = K.walkOut[1]; } } }
  if ((R.hudT = (R.hudT || 0) - dt) <= 0) { R.hudT = 1; try { toast('RUSH  ' + Math.ceil(R.t) + 's \u2022 served ' + R.served + ' \u2022 stock ' + D.stock, 1.2); } catch (e) { } }
}
// --- supplier short ---
function supplyLoad30business() { const D = st30business(); if (!D.ev || D.ev.k !== 'supply' || D.ev.got) return; D.ev.got = 1; try { SFX.coin(); } catch (e) { } toast('ORDER LOADED\nTake it back to ' + bizName30business(D) + '.', 2.4); save(); }
function supplyUnload30business() {
  const D = st30business(); if (!D.ev || D.ev.k !== 'supply' || !D.ev.got) return; const mx = stockMax30business(D), add = Math.min(20, mx - D.stock), over = 20 - add;
  D.stock += add; if (over > 0) evMoney30business(D, over); D.rep += 0.1;
  endEvent30business('win', bizName30business(D) + ': ORDER IN\n+' + add + ' ' + TYPES30business[D.type].unit + ', free' + (over > 0 ? ' \u2022 no room for ' + over + ': sold on the spot, +$' + over : ''));
}
// --- inspection ---
function inspect30business(D, present) {
  const checks = [['Goods on the premises (Bylaw 12: a shop must contain a thing)', D.stock >= 10], ['A human on duty', D.staff.length > 0], ['Not currently a nuisance (2.5 stars or better)', D.rep >= 2.5], ['Till shuts properly (not stuffed full)', D.till < CFG30business.tillCap], ['Owner present and nodding', !!present]];
  let n = 0; for (const c of checks) if (c[1]) n++; const barb = D.staff.includes('barb');
  return { checks, n, pass: barb || n >= 3, barb };
}
function inspectResult30business(D, R, present) {
  const nm = bizName30business(D);
  if (R.pass) { if (present) { D.rep += 0.3; evMoney30business(D, 15); endEvent30business('win', nm + ': INSPECTION PASSED\n' + (R.barb ? 'Barb had already cleaned the inspector.' : R.n + ' of 5 boxes ticked.') + ' +$15 compliance rebate in the till'); } else { D.rep += 0.05; endEvent30business('ignored', nm + ': INSPECTION PASSED\nWithout you. The inspector seemed let down.'); } return; }
  let how = ''; try { if (typeof fine29civic === 'function') { fine29civic(CFG30business.fine, 'business premises below standard (' + nm + ')'); how = 'A $' + CFG30business.fine + ' citation is on your file at the Tribunal.'; } } catch (e) { err30business('fine', e); }
  if (!how) { evMoney30business(D, -CFG30business.fine); how = 'A $' + CFG30business.fine + ' citation came out of the till.'; }
  D.rep -= 0.2; endEvent30business(present ? 'lose' : 'ignored', nm + ': INSPECTION FAILED (' + R.n + ' of 5)\n' + how);
}
function inspectPanel30business() {
  const D = st30business(); if (!D.ev || D.ev.k !== 'inspect') return; const R = inspect30business(D, true); M30business.panels++;
  let h = '<h2>H.O.A. INSPECTION</h2><p>"Good day. Clipboard. I will be ticking boxes. Three ticks is a pass. I do not make the rules. I laminate them."</p>';
  for (const c of R.checks) h += '<div class="row"><div>' + c[0] + '</div><b style="min-width:44px;text-align:right">' + (c[1] ? '\u2714' : '\u2718') + '</b></div>';
  if (R.barb) h += '<p><small>Barb is standing very close to the inspector. The inspector is ticking faster.</small></p>';
  h += '<button class="btn" id="bzVerdict30business" style="min-height:44px">HEAR THE VERDICT</button><button class="btn alt" id="pClose" style="min-height:44px">BACK (not yet)</button>';
  openPanel(h); $('pClose').onclick = closePanel;
  $('bzVerdict30business').onclick = () => { try { closePanel(); inspectResult30business(D, R, true); } catch (e) { err30business('verdict', e); } };
}
// --- geese ---
function geeseTick30business(dt, D, near) {
  const F = FIG30business, on = D.ev && D.ev.k === 'geese';
  if (!on || !near) { if (F.geese.length) { for (const g of F.geese) { scene.remove(g.g); world.remove(g.g); } F.geese.length = 0; } return; }
  if (!F.geese.length) { const spots = [[-44.2, 107.2], [-45, 109.6], [-43.6, 111]];
    for (let i = D.ev.shoo; i < 3; i++) { let m; try { m = typeof makeGoose9 === 'function' ? makeGoose9() : null; } catch (e) { m = null; }
      if (!m) { const g = new THREE.Group(), b = own30business(new THREE.Mesh(GEO30business.sph, M(0xf4f2ea))); b.scale.set(0.6, 0.5, 0.9); b.position.y = 0.6; g.add(b); scene.add(g); m = { g }; }
      m.g.userData.r30business = 1; F.geese.push({ g: m.g, neck: m.neck, x: spots[i][0], z: spots[i][1], hx: spots[i][0], hz: spots[i][1], flee: 0, ph: i * 2 }); } }
  const p = ppos30business(PP30business);
  for (let i = F.geese.length - 1; i >= 0; i--) { const g = F.geese[i];
    if (g.flee > 0) { g.flee += dt; g.x -= 7 * dt; g.z += (g.hz > 108 ? 3 : -3) * dt; g.g.position.set(g.x, Math.abs(Math.sin(g.flee * 9)) * 0.5, g.z); g.g.rotation.y = -Math.PI / 2;
      if (g.flee > 1.6) { scene.remove(g.g); world.remove(g.g); F.geese.splice(i, 1); } continue; }
    g.ph += dt; g.x = g.hx + Math.sin(g.ph * 0.7) * 0.6; g.z = g.hz + Math.cos(g.ph * 0.5) * 0.6; g.g.position.set(g.x, 0, g.z); g.g.rotation.y = g.ph * 0.4; if (g.neck) g.neck.rotation.x = Math.sin(g.ph * 3) * 0.3;
    if (!busy30business() && Math.hypot(p.x - g.x, p.z - g.z) < (P.onFoot ? 2.1 : 4)) { g.flee = 0.01; D.ev.shoo++; try { word7(g.x, 2.4, g.z, 'HONK!', '#ffffff', 2.6); tone(520, 0.12, 'square', 0.08); } catch (e) { } } }
  if (D.ev && D.ev.k === 'geese' && D.ev.shoo >= 3) { D.rep += 0.2; evMoney30business(D, 10); endEvent30business('win', bizName30business(D) + ': GEESE MOVED ON\nA customer tipped you $10 for the show. It is in the till.'); }
}
// --- visit ---
function visitTalk30business() {
  const D = st30business(), ev = D.ev; if (!ev || ev.k !== 'visit' || busy30business()) return; const who = ev.who, V = VISIT30business[who], nm = bizName30business(D);
  const rel = typeof relGet29social === 'function' ? relGet29social(who) : 0, kind = rel >= 20 ? 'f' : rel <= -20 ? 'r' : 'n', cn = CAST[who].name;
  talk([[who, V[kind]]], () => { try { const D2 = st30business(); if (!D2.ev || D2.ev.k !== 'visit') return;
    if (kind === 'f') { D2.boost = 12; D2.rep += 0.2; evMoney30business(D2, 20); try { if (typeof relBump29social === 'function') relBump29social(who, 2, 'you served them yourself'); } catch (e) { }
      endEvent30business('win', cn + ' BROUGHT TRADE TO ' + nm + '\n+$20 in the till \u2022 half as many people again for the next 12 open hours'); }
    else if (kind === 'n') { evMoney30business(D2, 8); try { if (typeof relBump29social === 'function') relBump29social(who, 3, 'good service at your place'); } catch (e) { }
      endEvent30business('win', cn + ' BOUGHT SOMETHING AT ' + nm + '\n+$8 in the till. They nodded on the way out.'); }
    else { D2.rep -= 0.15; try { if (typeof relBump29social === 'function') relBump29social(who, 3, 'you served them anyway'); } catch (e) { }
      endEvent30business('lose', cn + ' LEFT A REVIEW OF ' + nm + '\nShorter than planned, because you were there. Still not good.'); } } catch (e) { err30business('visit', e); } });
}
// figures and markers that belong to the current event
function eventFigs30business(dt, D, near) {
  const F = FIG30business, K = SITE30business, ev = D.ev, quiet = !!(MS || HR.chase);
  const wantInsp = near && ev && ev.k === 'inspect'; if (wantInsp && !F.insp) F.insp = rig30business({ top: 0xd8d8c8, bot: 0x3a3a48, hc: 0x4a3a2a, acc: ['clipboard'], hat: 'cap', hatc: 0x3a4a5a });
  if (F.insp) { F.insp.root.visible = !!wantInsp; if (wantInsp) { F.insp.root.position.set(K.inspector[0], 0, K.inspector[1]); F.insp.root.rotation.y = Math.PI / 2 + Math.sin(T * 0.4) * 0.5; animRig(F.insp, dt, 0, T); } }
  const wantV = near && ev && ev.k === 'visit' ? ev.who : '';
  if (F.visitor && F.visitorId !== wantV) { world.remove(F.visitor.root); F.visitor = null; F.visitorId = ''; }
  if (wantV && !F.visitor) { try { const r = rigFor(wantV); r.root.userData.r30business = 1; r.root.position.set(K.visitor[0], 0, K.visitor[1]); r.root.rotation.y = Math.PI / 2; world.add(r.root); F.visitor = r; F.visitorId = wantV; } catch (e) { err30business('visitor', e); } }
  if (F.visitor) animRig(F.visitor, dt, 0, T);
  // the beacon at the pickup (never while a mission or a chase is on)
  const wantB = ev && ev.k === 'supply' && !ev.got && !quiet;
  if (wantB && !F.beacon) { const p = supplyPos30business(D), g = new THREE.Group(); g.position.set(p[0], 0, p[1]); g.userData.r30business = 1;
    const c = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 40, 14, 1, true), new THREE.MeshBasicMaterial({ color: 0xff8040, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false, fog: false })); c.position.y = 20; c.userData.noMerge = true; c.userData.noOutline = true; g.add(c); world.add(g); F.beacon = g; }
  if (F.beacon && !wantB) { world.remove(F.beacon); F.beacon.children[0].geometry.dispose(); F.beacon.children[0].material.dispose(); F.beacon = null; }
  const mk = GRP30business.marker; if (mk) { mk.visible = !!ev && !quiet && !RUSH30business.on; if (mk.visible) mk.position.set(K.counter[0], 5.2 + Math.sin(T * 3) * 0.3, K.counter[1]); }
}

// ---------- the car wash really resprays ----------
const WASHC30business = { cool: 0 };
function washTick30business(dt, D) {
  if (GRP30business.brush) GRP30business.brush.rotation.y += dt * 3;
  WASHC30business.cool -= dt; if (D.type !== 'wash' || P.onFoot || !car || WASHC30business.cool > 0 || MS || HR.chase) return;
  const b = SITE30business.bay; if (!(car.x > b.x0 + 1 && car.x < b.x1 - 1 && car.z > b.z0 && car.z < b.z1) || Math.abs(carSpeed(car)) > 9) return;
  WASHC30business.cool = 10;
  const P10 = typeof PAINT10 !== 'undefined' ? PAINT10 : [[0x40d0d0, 'teal'], [0xff80c0, 'pink'], [0xf0d040, 'yellow']]; let p = P10[(Math.random() * P10.length) | 0];
  try { if (typeof repaint10 === 'function') { const old = baseColor10(car); if (p[0] === old) p = P10[(P10.indexOf(p) + 1) % P10.length]; repaint10(car, p[0]); } else { const body = car.mesh.userData.body, m0 = body && body.children[0], old = m0 && m0.material && m0.material.color ? m0.material.color.getHex() : -1; body.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.color.getHex() === old) o.material = M(p[0]); }); } } catch (e) { err30business('respray', e); }
  const soap = D.stock > 0; if (soap) { D.stock--; D.today.cogs += TYPES30business.wash.cost; car.hp = Math.min(100, car.hp + 10); }
  M30business.resprays++; M30business.lastPaint = p[1]; try { tone(300, 0.4, 'sine', 0.05); tone(500, 0.3, 'sine', 0.04, 0.2); } catch (e) { }
  toast('RESPRAYED ' + p[1].toUpperCase() + '\nOwner\'s rate: free' + (soap ? ' (one bucket of soap, +10 car)' : ' (no soap left: hose only)'), 2.4);
}

// ---------- actions ----------
function collect30business() {
  const D = st30business(); if (!D.owned) return 0; const n = D.till | 0;
  if (n <= 0) { toast('THE TILL IS EMPTY\nIt looks at you. You look at it.', 1.8); return 0; }
  D.till = 0; addCoins(n); M30business.collects++; try { SFX.coin(); } catch (e) { } toast('COLLECTED $' + n + ' FROM THE TILL\n' + bizName30business(D), 2); save(); return n;
}
function lease30business(type, name, mode0) { // mode0: 'lease' | 'retype' | 'rename'
  const D = st30business(), T = TYPES30business[type]; if (!T || !(name >= 0 && name < T.names.length)) return false;
  const cost = mode0 === 'rename' ? CFG30business.rename : mode0 === 'retype' ? CFG30business.retype : CFG30business.lease;
  if (mode0 === 'lease' ? D.owned : !D.owned) return false; if (mode0 === 'rename' && (type !== D.type || name === D.name)) return false; if (mode0 === 'retype' && type === D.type) return false;
  if (S.coins < cost || RUSH30business.on) return false; S.coins -= cost;
  if (mode0 === 'lease') { D.owned = 1; D.stock = 10; D.rep = 2.5; D.till = 0; D.day = 1; D.hod = 0; D.today = today30business(); D.ledger = []; D.evIn = CFG30business.firstEvent; D.ev = null; D.staff = []; D.price = 1; D.hours = 1; }
  if (mode0 === 'retype') { if (D.ev) { D.ev = null; D.evIn = CFG30business.evMin; } D.stock = Math.min(D.stock, 10); D.rep = Math.max(1.5, D.rep - 0.5); D.fv = D.fs = 0; }
  D.type = type; D.name = name | 0; rebuild30business(false); signDraw30business(); try { SFX.win(); } catch (e) { }
  toast(mode0 === 'lease' ? 'LEASED!\n' + T.names[name] + ' is open for business. Ten ' + T.unit + ' came with the keys.' : mode0 === 'retype' ? 'UNDER NEW MANAGEMENT (YOU AGAIN)\n' + T.names[name] : 'THE SIGN NOW SAYS\n' + T.names[name], 3);
  try { if (mode0 !== 'rename') news(mode0 === 'lease' ? 'New business opens on the vacant lot. Hal: "There is a within now, Nigel."' : 'Business on the old vacant lot changes hands. Same hands.'); } catch (e) { }
  save(); return true;
}
function buyStock30business(fill) {
  const D = st30business(), T = TYPES30business[D.type], mx = stockMax30business(D); if (!D.owned) return 0;
  let n = Math.min(fill ? mx - D.stock : CFG30business.crate, mx - D.stock, Math.floor(S.coins / T.cost)); if (n <= 0) return 0;
  S.coins -= n * T.cost; D.stock += n; try { SFX.coin(); } catch (e) { } save(); return n;
}
function setPrice30business(i) { const D = st30business(); if (i >= 0 && i <= 2) { D.price = i | 0; save(); } }
function setHours30business(i) { const D = st30business(); if (i >= 0 && i <= 2) { D.hours = i | 0; GRP30business.signKey = ''; signDraw30business(); save(); } }
function hire30business(id) { const D = st30business(); if (!D.owned || !STAFF30business[id]) return false; const k = D.staff.indexOf(id); if (k >= 0) D.staff.splice(k, 1); else { if (D.staff.length >= CFG30business.maxStaff) return false; D.staff.push(id); } save(); return true; }
function upgrade30business(id) { const D = st30business(), U = UPS30business[id]; if (!D.owned || !U || D.up[id] || S.coins < U.price) return false; S.coins -= U.price; D.up[id] = 1; rebuild30business(false); try { SFX.win(); } catch (e) { } toast('BUILT: ' + U.name + '\n' + U.note, 2.6); save(); return true; }

// ---------- panels (the game's own #panel; every page has a BACK or CLOSE for Escape / B) ----------
const B44_30business = 'style="min-height:44px;min-width:76px"';
const PNL30business = { atSite: true };
function esc30business(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
function money30business(n) { return (n < 0 ? '-$' : '+$') + Math.abs(Math.round(n)); }
function on30business(sel, fn) { document.querySelectorAll(sel).forEach(b => b.onclick = () => { try { fn(b); } catch (e) { err30business('click ' + sel, e); } }); }
function leasePanel30business(mode0) {
  const D = st30business(); mode0 = mode0 || (D.owned ? 'retype' : 'lease'); M30business.panels++;
  const cost = mode0 === 'retype' ? CFG30business.retype : CFG30business.lease, poor = S.coins < cost;
  let h = mode0 === 'lease' ? '<h2>FOR LEASE</h2><p>INQUIRE WITHIN. (There is no within. There is a slab, a sign and a phone number that is this sign.)</p><p>Lease: <b>$' + cost + '</b>, once. Ground rent: $' + CFG30business.rent + ' a day, from the till. You have <b>$' + S.coins + '</b>.</p>'
    : '<h2>CHANGE THE BUSINESS</h2><p>Knock it down, build another: <b>$' + cost + '</b>. Staff and upgrades stay. Most of the stock does not. The regulars will sulk for a while. You have <b>$' + S.coins + '</b>.</p>';
  for (const id of TYPE_IDS30business) { const T = TYPES30business[id], cur = D.owned && D.type === id;
    h += '<div class="row"><div><b>' + T.name.toUpperCase() + '</b><br><small>' + T.pitch + '</small><br><small style="opacity:.75">Sells ' + T.unit + ' at $' + T.sell[1] + ' (fair). Costs you $' + T.cost + ' each.</small></div><button class="btn" ' + B44_30business + ' data-bzt30="' + id + '"' + (poor || cur ? ' disabled' : '') + '>' + (cur ? 'YOURS' : poor ? 'NEED $' + cost : 'CHOOSE') + '</button></div>'; }
  h += '<button class="btn alt" id="pClose" style="min-height:44px">' + (mode0 === 'lease' ? 'CLOSE' : 'BACK') + '</button>';
  openPanel(h); $('pClose').onclick = mode0 === 'lease' ? closePanel : () => managePanel30business('more');
  on30business('[data-bzt30]', b => namePanel30business(b.dataset.bzt30, mode0));
}
function namePanel30business(type, mode0) {
  const D = st30business(), T = TYPES30business[type]; if (!T) return; M30business.panels++;
  const cost = mode0 === 'rename' ? CFG30business.rename : mode0 === 'retype' ? CFG30business.retype : CFG30business.lease;
  let h = '<h2>WHAT DOES THE SIGN SAY?</h2><p>' + T.name + '. The signwriter has six stencils and will not cut a seventh. ' + (mode0 === 'rename' ? 'A repaint is <b>$' + cost + '</b>.' : 'Picking one pays the <b>$' + cost + '</b>.') + '</p>';
  T.names.forEach((n, i) => { const cur = mode0 === 'rename' && i === D.name; h += '<button class="btn" style="min-height:44px" data-bzn30="' + i + '"' + (cur || S.coins < cost ? ' disabled' : '') + '>' + esc30business(n) + (cur ? ' (NOW)' : '') + '</button>'; });
  h += '<button class="btn alt" id="pClose" style="min-height:44px">BACK</button>';
  openPanel(h); $('pClose').onclick = () => { if (mode0 === 'rename') managePanel30business('more'); else leasePanel30business(mode0); };
  on30business('[data-bzn30]', b => { if (lease30business(type, +b.dataset.bzn30, mode0)) { if (mode0 === 'lease') { PNL30business.atSite = true; managePanel30business('main'); } else managePanel30business('main'); } });
}
function evLine30business(D) {
  const ev = D.ev; if (!ev) return ''; const E = EVENTS30business[ev.k]; let what = E.say;
  if (ev.k === 'supply') what = ev.got ? 'The order is in your car. Bring it back to the lot.' : 'Your order is waiting at ' + TYPES30business[D.type].supplyName + '. Fetch it.';
  if (ev.k === 'visit' && CAST[ev.who]) what = CAST[ev.who].name + ' is at the counter. Go and serve them yourself.';
  if (ev.k === 'geese') what = 'Three geese hold the forecourt (' + ev.shoo + ' seen off). Walk at them.';
  return '<div class="row" style="background:#5a3420"><div><b>NOW: ' + E.name + '</b><br><small>' + what + ' About ' + Math.max(1, Math.ceil(ev.left * 50 / 60)) + ' min left.</small></div></div>';
}
function ledgerRow30business(r, label) {
  return '<div class="row" style="display:block"><b>' + label + '</b>: ' + r.vis + ' stopped, ' + r.sales + ' bought &bull; <b>' + money30business(r.net) + '</b><br><small>takings +$' + r.rev + ' &bull; stock used -$' + r.cogs + ' &bull; wages -$' + r.wages + ' &bull; rent -$' + r.rent + (r.ev ? ' &bull; events ' + money30business(r.ev) : '') + '</small><br><small style="opacity:.8">' + esc30business(r.why) + '</small></div>';
}
function managePanel30business(page) {
  const D = st30business(); if (!D.owned) { leasePanel30business('lease'); return; } page = page || 'main'; M30business.panels++; PNL30business.page = page;
  const T = TYPES30business[D.type], mx = stockMax30business(D), open = openNow30business(D), back = '<button class="btn alt" id="pClose" style="min-height:44px">BACK</button>', re = () => managePanel30business(page);
  let h = '<h2>' + esc30business(bizName30business(D)) + '</h2>';
  if (page === 'main') {
    h += '<p>' + T.name + ' &bull; <b style="color:#ffd866">' + stars30business(D.rep) + '</b> (' + D.rep.toFixed(1) + ') &bull; ' + (open ? '<b>OPEN</b>' : 'SHUT') + ' &bull; day ' + D.day + '</p>';
    h += evLine30business(D);
    h += '<div class="row"><div>Till <b>$' + D.till + '</b> / $' + CFG30business.tillCap + (D.till >= CFG30business.tillCap ? ' <b>FULL</b>' : '') + '<br><small>' + (PNL30business.atSite ? 'Take it from the till on the counter.' : 'Collect it in person, at the till.') + ' You have $' + S.coins + '.</small></div></div>';
    h += '<div class="row"><div>Stock <b>' + D.stock + '</b> / ' + mx + ' ' + T.unit + '<br><small>$' + T.cost + ' each</small></div><div style="display:flex;gap:6px"><button class="btn" ' + B44_30business + ' id="bzBuy30business"' + (D.stock >= mx || S.coins < T.cost ? ' disabled' : '') + '>+' + CFG30business.crate + '</button><button class="btn" ' + B44_30business + ' id="bzFill30business"' + (D.stock >= mx || S.coins < T.cost ? ' disabled' : '') + '>FILL</button></div></div>';
    h += '<div class="row" style="display:block">Price: <b>$' + T.sell[D.price] + '</b> <small>' + PRICES30business[D.price].note + '</small><div style="display:flex;gap:6px;margin-top:6px">' + PRICES30business.map((p, i) => '<button class="btn' + (i === D.price ? ' sel' : ' alt') + '" style="min-height:44px;flex:1" data-bzp30="' + i + '">' + p.name + '</button>').join('') + '</div></div>';
    h += '<div class="row" style="display:block">Hours: <small>' + HOURS30business[D.hours].note + ' (wages follow the hours)</small><div style="display:flex;gap:6px;margin-top:6px">' + HOURS30business.map((p, i) => '<button class="btn' + (i === D.hours ? ' sel' : ' alt') + '" style="min-height:44px;flex:1" data-bzh30="' + i + '">' + p.name + '</button>').join('') + '</div></div>';
    h += '<button class="btn" id="bzStaff30business" style="min-height:44px">STAFF (' + (D.staff.length ? D.staff.map(s => STAFF30business[s].name).join(', ') : 'NOBODY: HONESTY JAR') + ')</button><button class="btn" id="bzUp30business" style="min-height:44px">UPGRADES (' + UP_IDS30business.filter(u => D.up[u]).length + ' / 3)</button><button class="btn" id="bzLedger30business" style="min-height:44px">LEDGER</button><button class="btn alt" id="bzMore30business" style="min-height:44px">NAME AND TRADE</button>';
    h += '<button class="btn alt" id="pClose" style="min-height:44px">' + (PNL30business.atSite ? 'CLOSE' : 'BACK') + '</button>';
    openPanel(h); $('pClose').onclick = PNL30business.atSite ? closePanel : pauseMenu;
    $('bzBuy30business').onclick = () => { try { buyStock30business(false); re(); } catch (e) { err30business('buy', e); } }; $('bzFill30business').onclick = () => { try { buyStock30business(true); re(); } catch (e) { err30business('fill', e); } };
    on30business('[data-bzp30]', b => { setPrice30business(+b.dataset.bzp30); re(); }); on30business('[data-bzh30]', b => { setHours30business(+b.dataset.bzh30); re(); });
    $('bzStaff30business').onclick = () => managePanel30business('staff'); $('bzUp30business').onclick = () => managePanel30business('up'); $('bzLedger30business').onclick = () => managePanel30business('ledger'); $('bzMore30business').onclick = () => managePanel30business('more');
    return;
  }
  if (page === 'staff') {
    h += '<p>Up to two. Wages are per day of normal hours, paid from the till at the end of the day. With nobody hired there is an honesty jar, which is about half honest (unless you stand at the counter yourself).</p>';
    for (const id of STAFF_IDS30business) { const s = STAFF30business[id], on = D.staff.includes(id), full = !on && D.staff.length >= CFG30business.maxStaff;
      h += '<div class="row"><div><b>' + s.name + '</b> &bull; $' + s.wage + ' a day<br><small>' + s.cv + '</small><br><small style="color:#8ae860">' + s.good + '</small><br><small style="color:#ff9a8a">' + s.bad + '</small></div><button class="btn' + (on ? ' alt' : '') + '" ' + B44_30business + ' data-bzs30="' + id + '"' + (full ? ' disabled' : '') + '>' + (on ? 'LET GO' : full ? 'FULL' : 'HIRE') + '</button></div>'; }
    openPanel(h + back); on30business('[data-bzs30]', b => { hire30business(b.dataset.bzs30); re(); });
  } else if (page === 'up') {
    h += '<p>Each one is built on the lot. You have <b>$' + S.coins + '</b>.</p>';
    for (const id of UP_IDS30business) { const U = UPS30business[id], own = D.up[id];
      h += '<div class="row"><div><b>' + U.name + '</b><br><small>' + U.note + '</small></div><button class="btn" ' + B44_30business + ' data-bzu30="' + id + '"' + (own || S.coins < U.price ? ' disabled' : '') + '>' + (own ? 'BUILT' : '$' + U.price) + '</button></div>'; }
    openPanel(h + back); on30business('[data-bzu30]', b => { upgrade30business(b.dataset.bzu30); re(); });
  } else if (page === 'ledger') {
    const t = D.today, R = rates30business(D, Math.floor(S.time) % 24, false);
    h += ledgerRow30business({ vis: t.vis, sales: t.sales, rev: t.rev, cogs: t.cogs, wages: wages30business(D), rent: CFG30business.rent, ev: t.ev, net: t.rev - t.cogs - wages30business(D) - CFG30business.rent + t.ev, why: 'So far: ' + D.hod + ' of 24 hours gone, open for ' + t.open + '.' }, 'TODAY (DAY ' + D.day + ')');
    for (let i = D.ledger.length - 1; i >= 0; i--) h += ledgerRow30business(D.ledger[i], 'DAY ' + D.ledger[i].d);
    if (!D.ledger.length) h += '<p><small>No finished days yet. A day is 24 hours on the clock (about 20 minutes of play).</small></p>';
    h += '<p><small><b>How it adds up.</b> Right now about <b>' + R.foot.toFixed(1) + '</b> people stop each hour (time of day, sign, stars' + (D.boost > 0 ? ', a friend\'s word' : '') + (R.geese ? ', geese' : '') + ') and <b>' + Math.round(R.conv * 100) + '%</b> of them buy (price, who is serving, seats), while there is stock and room in the till. Total kept so far: ' + money30business(D.stats.earned) + '.</small></p>';
    openPanel(h + back);
  } else {
    h += '<p>The sign and the trade. Neither is free.</p><button class="btn" id="bzName30business" style="min-height:44px"' + (S.coins < CFG30business.rename ? ' disabled' : '') + '>NEW NAME ($' + CFG30business.rename + ')</button><button class="btn" id="bzType30business" style="min-height:44px"' + (S.coins < CFG30business.retype ? ' disabled' : '') + '>CHANGE THE BUSINESS ($' + CFG30business.retype + ')</button>';
    openPanel(h + back); $('bzName30business').onclick = () => namePanel30business(D.type, 'rename'); $('bzType30business').onclick = () => leasePanel30business('retype');
  }
  $('pClose').onclick = () => managePanel30business('main');
}

// ---------- prompts ----------
const IT30business = { sign: null, till: null, rush: null, insp: null, visit: null, load: null, unload: null, serve: [] };
function acts30business(L) {
  if (typeof IN7 !== 'undefined' && IN7.room) return; const K = SITE30business, R = RUSH30business;
  if (R.on) { if (P.onFoot) { let i = 0; for (const w of FIG30business.pool) if (w.on && w.st === 'rush') { const it = IT30business.serve[i] || (IT30business.serve[i] = { x: 0, z: 0, r: 2.3, label: 'SERVE', w: null, go: function () { rushServe30business(this.w); } }); it.x = w.x; it.z = w.z; it.w = w; L.push(it); i++; } } return; }
  if (MS || HR.chase) return; const D = st30business(), ev = D.ev, gig = typeof GIG !== 'undefined' && GIG.on;
  if (ev && ev.k === 'supply' && !ev.got && !gig) { const p = supplyPos30business(D), it = IT30business.load || (IT30business.load = { x: 0, z: 0, r: 5, label: 'LOAD YOUR ORDER', go: supplyLoad30business }); it.x = p[0]; it.z = p[1] + 3; L.push(it); }
  if (!nearLot30business(14)) return;
  const sg = IT30business.sign || (IT30business.sign = { x: K.signAct[0], z: K.signAct[1], r: 3.2, label: '', own: -1, nm: '', go: () => { PNL30business.atSite = true; if (st30business().owned) managePanel30business('main'); else leasePanel30business('lease'); } });
  if (sg.own !== D.owned || sg.nm !== D.type + D.name) { sg.own = D.owned; sg.nm = D.type + D.name; sg.label = D.owned ? 'MANAGE: ' + bizName30business(D) : 'FOR LEASE: INQUIRE WITHIN'; }
  L.push(sg); if (!D.owned) return;
  const tl = IT30business.till || (IT30business.till = { x: K.till[0], z: K.till[1], r: 2.6, label: '', n: -1, go: collect30business });
  if (tl.n !== D.till) { tl.n = D.till; tl.label = D.till > 0 ? 'TILL: COLLECT $' + D.till : 'TILL: EMPTY'; }
  if (!ev || ev.k !== 'visit') L.push(tl);
  if (!ev || gig) return;
  if (ev.k === 'rush') L.push(IT30business.rush || (IT30business.rush = { x: K.till[0] - 1.6, z: K.till[1] - 2.6, r: 2.4, label: 'START SERVING THE RUSH (60 s)', go: rushStart30business }));
  else if (ev.k === 'inspect') L.push(IT30business.insp || (IT30business.insp = { x: K.inspector[0], z: K.inspector[1], r: 2.8, label: 'H.O.A. INSPECTOR: WALK THEM ROUND', go: inspectPanel30business }));
  else if (ev.k === 'visit') { const it = IT30business.visit || (IT30business.visit = { x: K.visitor[0], z: K.visitor[1], r: 3.2, label: '', who: '', go: visitTalk30business }); if (it.who !== ev.who) { it.who = ev.who; it.label = 'SERVE: ' + (CAST[ev.who] ? CAST[ev.who].name : 'A VISITOR'); } L.push(it); }
  else if (ev.k === 'supply' && ev.got) L.push(IT30business.unload || (IT30business.unload = { x: K.unload[0], z: K.unload[1], r: 5, label: 'UNLOAD THE ORDER', go: supplyUnload30business }));
}

// ---------- per frame ----------
const TK30business = { sec: 0, S: null };
function tick30business(dt) {
  if (!GRP30business.root) return; const D = st30business();
  if (TK30business.S !== S) { TK30business.S = S; RUSH30business.on = false; for (const w of FIG30business.pool) freeWalker30business(w); carGone30business(); rebuild30business(false); GRP30business.signKey = ''; signDraw30business(); }
  clock30business();
  if ((TK30business.sec -= dt) <= 0) { TK30business.sec = 0.5; rebuild30business(false); signDraw30business();
    if (D.owned && !D.ev && D.evIn <= 0 && mode === 'play' && !busy30business()) { const list = EVENT_IDS30business.filter(k => k !== D.last && (k !== 'visit' || eligibleVisit30business().length)); startEvent30business(pick(list)); }
    if (D.owned && D.ev && D.ev.left <= 0 && !RUSH30business.on && !MS && !HR.chase) ignoreEvent30business();
    FIG30business.near = nearLot30business(95) && !(typeof IN7 !== 'undefined' && IN7.room); }
  const near = FIG30business.near, open = near && openNow30business(D);
  if (GRP30business.root.visible !== nearLot30business(330)) GRP30business.root.visible = !GRP30business.root.visible;
  if (!D.owned) { if (FIG30business.car) carGone30business(); for (const id in FIG30business.staff) FIG30business.staff[id].root.visible = false; return; }
  rushTick30business(dt, D);
  if (near) { customers30business(dt, D, open); staffFig30business(dt, D, open || RUSH30business.on); carFig30business(dt, D, open && !RUSH30business.on); washTick30business(dt, D); }
  else { for (const w of FIG30business.pool) if (w.on) freeWalker30business(w); if (FIG30business.car) carGone30business(); staffFig30business(dt, D, false); }
  geeseTick30business(dt, D, near); eventFigs30business(dt, D, near);
}

// ---------- hooks (inside one try: a missing function leaves the game as it was) ----------
try {
  { const _bc30business = buildCollectibles; buildCollectibles = function () { const r = _bc30business.apply(this, arguments);
    try { build30business(); } catch (e) { err30business('build', e); } try { mapDraw30business(); } catch (e) { err30business('map', e); } return r; }; }
  { const _bmi30business = buildMapImage; buildMapImage = function () { const r = _bmi30business.apply(this, arguments); try { if (GRP30business.root) mapDraw30business(); } catch (e) { err30business('map2', e); } return r; }; }
  { const _uhr30business = updateHR; updateHR = function (dt) { _uhr30business.apply(this, arguments); try { tick30business(dt); } catch (e) { err30business('tick', e); } }; }
  { const _ia30business = interactables; interactables = function () { const L = _ia30business.apply(this, arguments); try { acts30business(L); } catch (e) { err30business('interact', e); } return L; }; }
  { const _zn30business = zoneName; zoneName = function (x, z) { try { const p = SITE30business.pad; if (x >= p.x0 && x <= p.x1 && z >= p.z0 && z <= p.z1) return bizOwned30business() ? TYPES30business[st30business().type].names[st30business().name] : 'The Vacant Lot'; } catch (e) { } return _zn30business.apply(this, arguments); }; }
  { const _pm30business = pauseMenu; pauseMenu = function () { const r = _pm30business.apply(this, arguments);
    try { const q = $('mQuit'); if (q && q.parentElement && !$('mBiz30business') && bizOwned30business()) { const D = st30business(), b = document.createElement('button'); b.className = 'btn alt'; b.id = 'mBiz30business';
      b.textContent = 'YOUR BUSINESS: $' + D.till + ' IN THE TILL' + (D.ev ? ' \u2022 ' + EVENTS30business[D.ev.k].name : D.stock < 5 ? ' \u2022 STOCK LOW' : ''); q.parentElement.insertBefore(b, q); b.onclick = () => { PNL30business.atSite = false; managePanel30business('main'); }; } } catch (e) { err30business('pause', e); }
    return r; }; }
  { const _pr30business = progressHTML; progressHTML = function () { let h = _pr30business.apply(this, arguments); try { if (bizOwned30business()) { const D = st30business(); h += '<div class="row">' + esc30business(bizName30business(D)) + ': <b>' + stars30business(D.rep) + '</b> &bull; day ' + D.day + ' &bull; kept ' + money30business(D.stats.earned) + '</div>'; } } catch (e) { err30business('progress', e); } return h; }; }
  { const _dm30business = drawMinimap; drawMinimap = function () { _dm30business.apply(this, arguments);
    try { if (typeof IN7 !== 'undefined' && IN7.room) return; const D = S.r30business; if (!D || !D.owned || !D.ev || MS || HR.chase) return; const p = ppos30business(PP30business), W = mini.width, sc = 1.3;
      let x = SITE30business.counter[0], z = SITE30business.counter[1]; if (D.ev.k === 'supply' && !D.ev.got) { const s = supplyPos30business(D); x = s[0]; z = s[1]; }
      mg.save(); mg.translate(W / 2, W / 2); mg.rotate(camState.yaw + Math.PI); mg.scale(sc, sc); mg.fillStyle = (performance.now() / 300 | 0) % 2 ? '#ff8040' : '#ffe0a0'; mg.beginPath(); mg.arc(clamp(x - p.x, -70, 70), clamp(z - p.z, -70, 70), 5, 0, 6.283); mg.fill(); mg.restore(); } catch (e) { err30business('minimap', e); } }; }
  M30business.hooked = 1;
} catch (e) { err30business('hooks', e); }

window.__oj30business = { M30business, CFG30business, SITE30business, TYPES30business, STAFF30business, UPS30business, EVENTS30business, VISIT30business, HOURS30business, PRICES30business, GRP30business, FIG30business, RUSH30business, CLK30business, WASHC30business,
  st: () => st30business(), owned: () => bizOwned30business(), name: () => bizName30business(), stars: r => stars30business(r), lease: (t, n, m) => lease30business(t, n, m || 'lease'), leasePanel: m => leasePanel30business(m), managePanel: p => managePanel30business(p),
  hour: (h, minding) => hour30business(h, minding), endDay: () => endDay30business(), rates: (h, m) => rates30business(st30business(), h, m), collect: () => collect30business(), buyStock: f => buyStock30business(f), setPrice: i => setPrice30business(i), setHours: i => setHours30business(i),
  hire: id => hire30business(id), upgrade: id => upgrade30business(id), startEvent: (k, who) => startEvent30business(k, who), ignoreEvent: () => ignoreEvent30business(), inspect: p => inspect30business(st30business(), p), supplyPos: () => supplyPos30business(st30business()),
  eligible: () => eligibleVisit30business(), rebuild: f => rebuild30business(f), count: () => { count30business(); return [M30business.tris, M30business.draws]; }, zone: (x, z) => zoneName(x, z), tick: dt => tick30business(dt) };
