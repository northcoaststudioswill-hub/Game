// ---------------------------------------------------------------- the loop: a board of three, a market that moves, a debt, a sentence
// The board holds three contracts at a time, each with its own risk and pay; the ones you leave expire after a few drops.
const SITE_NAMES = { wreck: 'Wreck field', station: 'Condenser yard', outpost: 'Survey outpost', ruin: 'Colony ruin', dome: 'Drowned dome district', rig: 'Seabed rig at low tide', landers: 'Lander graveyard', relay: 'Fallen Listening relay' };
function runTier() { return 1 + Math.min(4, Math.floor((SAVE.runs || 0) / 2)); }
function boardFill() {
  SAVE.board = (SAVE.board || []).filter(b => b.exp > 0); SAVE.nextN = SAVE.nextN ?? (SAVE.runs || 0) + 1;
  const t = runTier(), want = [Math.max(1, t - 1), t, Math.min(5, t + 1)];
  for (const [name, A] of Object.entries(ARCS)) if (loyal(A.key) >= 3 && SAVE.arc?.[name] === undefined && !SAVE.board.some(b => b.arc === name)) SAVE.board.push({ n: 90000 + Object.keys(ARCS).indexOf(name), tier: runTier(), exp: 99, arc: name });
  while (SAVE.board.filter(b => !b.arc).length < 3) { const tier = want[SAVE.board.filter(b => !b.arc).length] || t, n = SAVE.nextN++; SAVE.board.push({ n, tier, exp: 1 + (n % 3) }); }
  saveGame(); return SAVE.board;
}
function boardContract(b) { const c = makeContract(b.n); c.tier = b.tier; c.exp = b.arc ? 0 : b.exp; if (b.arc) { const A = ARCS[b.arc]; c.arc = b.arc; c.site = A.site; c.opp = A.opp; c.name = `Personal · ${A.title} · ${SITE_NAMES[A.site]} · ${{ rival: 'rival crew', machines: 'old machines', poachers: 'Outworks poachers' }[A.opp]} · ${{ clear: 'clear', rain: 'acid rain', storm: 'storm front' }[c.weather]} · grade ${b.tier}`; return c; } c.name = c.name.replace(/grade \d/, 'grade ' + b.tier); if (c.night) c.risk = (c.risk || b.tier) + 1; c.risk = Math.min(5, b.tier + (c.weather === 'storm' ? 1 : 0) - (c.weather === 'clear' ? 1 : 0)); return c; }
function boardClosed(n) { // the one you took is gone; the rest age a drop
  SAVE.board = (SAVE.board || []).filter(b => b.n !== n).map(b => ({ ...b, exp: b.exp - 1 })); SAVE.pick = null; boardFill(); }
// the market: what Meridian wants this week, what the Outworks buyer will pay over the odds for, and Lindqvist's cut
function market() {
  const wk = Math.floor(Date.now() / (7 * 864e5)), r = mulberry(wk * 7919 + 13), cls = ['plate', 'cable', 'pod', 'core', 'locker'], m = {};
  for (const c of cls) m[c] = Math.round((.75 + r() * .6) * 20) / 20;
  const hot = cls[(r() * cls.length) | 0]; m[hot] = 1.6; const ow = cls.filter(c => c !== hot)[(r() * 4) | 0];
  return { wk, m, hot, ow, cut: Math.round((.25 + r() * .07) * 100) / 100,
    label: { plate: 'alloy plate', cable: 'cable and coils', pod: 'preservation chambers', core: 'data cores', locker: 'sealed lockers' } };
}
const MKT = market();
const mk = cls => MKT.m[cls] * (SAVE.sellTo === 'outworks' && cls === MKT.ow ? 1.25 + .05 * stand('outworks') : 1);
function makeContract(n) {
  let h = Math.imul((n + 1) ^ 0x9e3779b9, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; // spread neighbouring contract numbers apart
  const r = mulberry(h), pick = a => a[(r() * a.length) | 0]; r(); r(); r();
  const TUG = SAVE.tug || {}, site0 = pick(TUG.array ? ['wreck', 'station', 'outpost', 'ruin', 'dome', 'rig', 'landers', 'relay'] : ['wreck', 'station', 'outpost', 'dome', 'rig', 'landers', 'relay']), opp0 = pick(['rival', 'machines', 'poachers']), site = site0, opp = site0 === 'ruin' ? 'machines' : opp0, weather = pick(['clear', 'rain', 'storm']);
  const tier = 1 + Math.min(4, Math.floor(n / 2));
  const event = pick(['storm', 'skiff', 'patrol', 'machine']);
  const night = tier >= 2 && r() < .3;
  const siteName = SITE_NAMES[site];
  const oppName = { rival: 'rival crew', machines: 'old machines', poachers: 'Outworks poachers' }[opp];
  const wxName = { clear: 'clear', rain: 'acid rain', storm: 'storm front' }[weather];
  return { n, r, site, opp, weather, tier, event, night, short: `Site ${n + 1}`, name: `Contract ${n + 1} · ${siteName} · ${oppName} · ${wxName}${night ? ' · night' : ''} · grade ${tier}` };
}
function makeDaily() {
  const day = Math.floor(Date.now() / 864e5), c = makeContract(100000 + day), date = new Date(day * 864e5).toISOString().slice(0, 10);
  c.tier = 3; c.daily = day; c.short = 'Daily site'; c.name = `Daily contract ${date} · ${c.name.split(' · ').slice(1, 4).join(' · ')} · grade 3`; return c;
}
