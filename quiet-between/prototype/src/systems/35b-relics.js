// ---------------------------------------------------------------- relics: salvage that matters
// Most salvage is sold by the kilo. A few things aren't for sale: voyage relics, found on the story drops and now
// and then on a contract site. They go on a shelf in the tug's quarters, and some of them belong with someone aboard.
// Giving one is how a crewmate finds out Tender noticed what their family's name means (Lore Bible: the Shift
// carries voyage trade surnames: Lampkeeper, Ferrier, Sealer).
const RELICS = {
  tag: { name: 'A chamber name tag', at: 'harbor', x: -5.4, z: -33.4, for: 'MIRIAM',
    find: ['A chamber tag, wired to the pod\'s foot: BAY 4 · ROW 31, and a name worn smooth by a thumb.', 'Somebody turned this sleeper every six hours for their whole life. That thumb was theirs.'],
    give: ['MIRIAM', 'Row thirty-one. ...I\'ll find out who kept it. That\'s what I\'m for.'] },
  rowplate: { name: 'A Tender row plate', at: 'terra', x: 6.6, z: -34.5,
    find: ['A brass plate off a chamber row: ROW 12 · KEPT BY THE TENDERS OF THE CONSTANCY · 40.', 'My name. On a plate. In a station on a dead planet. We kept forty people alive for two hundred years and they kept the plate.', 'This one isn\'t for sale. This one isn\'t for anyone.'] },
  flask: { name: 'An engraved flask', at: 'outpost', x: 11.4, z: -36.5, for: 'SEALER',
    find: ['A steel flask in the core module, engraved: T. LINDQVIST · STRUCTURE.', 'Two years old, like the logs. He was down here. Or someone who carries his flask was.'],
    give: ['SEALER', 'Lindqvist\'s own flask. Captain Sealer will drink to the man who owns his debt. Slowly. With great pleasure.'] },
  lamp: { name: 'A voyage lamp', at: 'contract', for: 'NOOR',
    find: ['A hand lamp from the voyage, the kind the night watch carried down the chamber rows. Dented. Still has its wick.', 'Lampkeeper. That was a job before it was a name.'],
    give: ['NOOR', '...That\'s a watch lamp. My great-great-whatever carried one of these down the rows.', 'NOOR', 'Don\'t think this fixes anything. ...Thank you.'] },
  crimper: { name: 'A rigger\'s crimping tool', at: 'contract', for: 'RUSLAN',
    find: ['A crimping tool, voyage issue, the grip worn to the shape of one hand.', 'Ferriers made the hull cables on the crossing. Ruslan\'s family were Ferriers.'],
    give: ['RUSLAN', 'This is a Ferrier\'s crimp. ...My sister had one like it. She did the Lowmarket cables.', 'RUSLAN', 'I\'ll keep it. Don\'t make it a thing.'] },
  dice: { name: 'Voyage dice', at: 'contract',
    find: ['Two dice carved from chamber-pad resin. Somebody on the crossing played a very long game.', 'Two hundred and fourteen years. I\'d have played too.'] },
  page: { name: 'A page of the voyage log', at: 'contract', for: 'MIRIAM',
    find: ['A page from a watch log, sealed in plastic: Voyage Year 107. "Midwatch kept. All rows quiet."', 'The first Midwatch, in somebody\'s handwriting.'],
    give: ['MIRIAM', 'Voyage Year one hundred and seven. The first one. You understand what you\'ve just given me?', 'MIRIAM', 'Thank you. I won\'t sell it. I\'ll read it until it falls apart.'] },
};
const relicHas = k => (SAVE.relics || []).includes(k);
function relicGet(k) { const R = RELICS[k]; SAVE.relics = [...(SAVE.relics || []), k]; saveGame(); SFX.ui(); tone(660, .3, 'sine', .06); tone(990, .5, 'sine', .04);
  hint(`A relic: ${R.name} · it goes on your shelf, not on the scales`, 4); say(...R.find); }
// on the drops: the story site's relic where it belongs; on a contract, sometimes one of the others
{ let k = null;
  if (HB) { const site = HL ? 'harbor' : TF ? 'terra' : OP ? 'outpost' : RN ? 'contract' : null;
    if (site && site !== 'contract') k = Object.keys(RELICS).find(r => RELICS[r].at === site && !relicHas(r));
    if (site === 'contract' && Math.random() < .35) { const pool = Object.keys(RELICS).filter(r => RELICS[r].at === 'contract' && !relicHas(r)); k = pool.length ? pool[(Math.random() * pool.length) | 0] : null; }
    if (k) { const R = RELICS[k], x = R.x ?? rnd(-11, 11), z = R.z ?? rnd(-35, -17); const it = item('relic-' + k, R.name, 0, x, z, 'relic'); it.relic = k; } } }
// aboard: the shelf in the quarters, and the crew who'd want something on it
if (TG) {
  const shelf = new THREE.Group(); shelf.position.set(4.7, 0, 5); level.add(shelf); box(.3, .06, 1.6, M.beam, 0, 1.3, 0, shelf); box(.3, .06, 1.6, M.beam, 0, 1.8, 0, shelf);
  blockers.push({ x0: 4.4, x1: 5, z0: 4.2, z1: 5.8 });
  (SAVE.relics || []).forEach((k, i) => { if ((SAVE.given || {})[k]) return; const m = box(.14, .14, .14, new THREE.MeshStandardMaterial({ color: 0xc9a24f, roughness: .4, metalness: .7, emissive: 0x3a2a10 }), 0, i < 4 ? 1.4 : 1.9, -.6 + (i % 4) * .4, shelf); m.rotation.y = i; });
  USES.push({ id: 'shelf', x: 4, z: 5, r: 1.3, label: () => `${KEY.use}: your shelf · ${(SAVE.relics || []).length} kept`, can: () => true, use: () => {
    const kept = (SAVE.relics || []).filter(k => !(SAVE.given || {})[k]).map(k => RELICS[k].name), given = (SAVE.relics || []).filter(k => (SAVE.given || {})[k]).map(k => `${RELICS[k].name} (${RELICS[k].for[0] + RELICS[k].for.slice(1).toLowerCase()})`);
    say(kept.length ? `My shelf: ${kept.join(', ')}.` : 'An empty shelf. On the Drop, that\'s the normal amount of things.', ...(given.length ? [`Given away: ${given.join(', ')}.`] : []), 'Nothing up here is worth an hour to anyone. That\'s the point of it.'); } });
  for (const [k, R] of Object.entries(RELICS)) { if (!R.for || !CREW[R.for]) continue; const c = CREW[R.for];
    USES.push({ id: 'give-' + k, get x() { return c.x; }, get z() { return c.z + .7; }, r: 1.5, label: () => `${KEY.use}: give ${R.for[0] + R.for.slice(1).toLowerCase()} the ${R.name.replace(/^An? /, '').toLowerCase()}`,
      can: () => relicHas(k) && !(SAVE.given || {})[k] && !c.injured && !(R.for === 'MIRIAM' && SAVE.landing),
      use: () => { SAVE.given = { ...(SAVE.given || {}), [k]: 1 }; SAVE.loyal[CREW_KEY[R.for]] = (SAVE.loyal[CREW_KEY[R.for]] || 0) + 1; saveGame(); flushStale(0); c.talking = G.t + 6;
        const g = R.give, lines = []; for (let i = 0; i < g.length; i += 2) lines.push(L(g[i], g[i + 1])); say(...lines); hint(`${R.for[0] + R.for.slice(1).toLowerCase()}'s trust +1`, 3); } }); }
}
const CREW_KEY = { SEALER: 'sealer', NOOR: 'noor', MIRIAM: 'miriam', RUSLAN: 'ruslan' };
