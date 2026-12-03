// ================================================================ THE SECOND OPINION (hub, in orbit over Harbor)
// Talk to the crew, spend your hours on gear (saved on this device), pick the next drop.
const TGS = { near: null, talk: {} };
const GEAR = [
  { id: 'cutter', name: 'Plasma cutter', desc: 'opens sealed lockers on contract sites', cost: 120, right: true },
  { id: 'grapple', name: 'Grapple line', desc: 'SHOVE at range pulls an enemy to you', cost: 150, right: true },
  { id: 'scanner', name: 'Site scanner', desc: 'marks salvage, earlier warning on charges', cost: 100, right: true },
  { id: 'boots', name: 'Mag-grip boots', desc: 'longer dodge, charges can\'t knock you down', cost: 90, right: true },
  { id: 'filters', name: 'Better filters', desc: 'filters last 40% longer', cost: 60 },
  { id: 'plate', name: 'Plated suit', desc: 'take 25% less damage on Harbor', cost: 90 },
  { id: 'spare', name: 'Spare filter on every drop', desc: 'a yellow canister waits at the pad', cost: 40 },
];
const CREW = {
  SEALER: { suit: 0x6a5838, trim: 0x2a2218, visor: 0xffd38a, scale: 1.08, at: [-2.6, -2.2], lines: [
    ['SEALER', 'Captain Desmond Sealer, of the Second Opinion. Named for the second opinion of the doctor who told me I\'d die in debt. He was also right.'],
    ['SEALER', 'Thirty percent for the tug, and the concession takes what the concession takes. I don\'t make the rules. I just make sure they\'re followed by other people.'],
    ['SEALER', 'Captain Sealer would like it noted that he is a coward with excellent instincts. They\'re the same thing, mostly.'] ] },
  NOOR: { suit: 0x2f6a6a, trim: 0x163232, visor: 0x9ff0e0, scale: .9, at: [2.8, -2.4], lines: [
    ['NOOR', 'Don\'t.'],
    ['NOOR', 'My cousin sold lamp oil in Lowmarket. On the far side of the Eight. You never knew her name. You only knew the number.'],
    ['NOOR', 'I check your filters because a dead convict is paperwork. Don\'t mistake it for anything.'] ] },
  MIRIAM: { suit: 0x5a4a6a, trim: 0x2a2232, visor: 0xe0d0ff, scale: .92, at: [-2.6, -6.2], lines: [
    ['MIRIAM', 'Miriam Achterberg. I kept the Structure archive for thirty years, until I went looking in the parts of it nobody was supposed to read.'],
    ['MIRIAM', 'Every site down there is a page somebody tore out of the record. We sell the pages by the kilo. I try to read them first.'],
    ['MIRIAM', 'They call the first colony a failure. Ask yourself who decided that, and how quickly.'] ] },
  RUSLAN: { suit: 0x5d6066, trim: 0x2a2c30, visor: 0xff8a50, scale: 1.1, at: [1.4, -7.2], lines: [
    ['RUSLAN', 'Sealer put me on your crew. I asked for any other one.'],
    ['RUSLAN', 'You looked at every one of us. In the lift. I saw you do it.'],
    ['RUSLAN', 'If you go down there and don\'t come back, I\'m not carrying you. ...I\'ll think about it.'] ] },
};
if (TG) {
  scene.background.set(0x020306); scene.fog.color.set(0x05070a); scene.fog.near = 20; scene.fog.far = 200;
  hemi.intensity = 1.7; player.x = 0; player.z = -3.5; player.yaw = Math.PI; G.checkpoint = { x: 0, z: -3 }; G.gravity = 8.8;
  // the mess: a table, bunks folded against the wall, everything patched
  box(3, .8, 1.2, M.crate, 0, .4, -4.6, level, 1); blockers.push({ x0: -1.5, x1: 1.5, z0: -5.2, z1: -4 });
  for (const sx of [-4.2, 4.2]) box(.4, 2.4, 3, M.dark, sx, 1.2, -2, level);
  blockers.push({ x0: -4.5, x1: -4, z0: -3.5, z1: -.5 }, { x0: 4, x1: 4.5, z0: -3.5, z1: -.5 });
  // the gear bench, three terminals
  box(.7, 1, 4.4, M.dark, -4.1, .5, -6.2, level);
  box(.7, 1, 5.4, M.dark, 4.1, .5, -6.4, level); blockers.push({ x0: 3.75, x1: 4.5, z0: -9.1, z1: -3.7 });
  GEAR.forEach((g, i) => {
    const j = GEAR.filter(o => !!o.right === !!g.right).indexOf(g), z = (g.right ? -4.3 : -4.6) - j * (g.right ? 1.3 : 1.4), sx = g.right ? 1 : -1;
    const scr = box(.05, .45, .9, SAVE[g.id] ? M.stripAmber : M.screen, sx * 3.73, 1.25, z, level);
    USES.push({ id: 'gear-' + g.id, x: sx * 3.2, z, r: 1.1, label: () => SAVE[g.id] ? `${g.name} · owned` : `${KEY.use}: ${g.name} (${g.desc}) · ${g.cost} h`,
      can: () => true, use: () => { if (SAVE[g.id]) { hint(`${g.name} · already fitted`, 3); return; }
        if (SAVE.hours < g.cost) { hint(`${g.name} costs ${g.cost} h · you have ${SAVE.hours} h`, 3); say(L('SEALER', 'Captain Sealer runs a tug, not a charity. Come back richer.')); return; }
        SAVE.hours -= g.cost; SAVE[g.id] = 1; saveGame(); $('cnt').textContent = SAVE.hours; scr.material = M.stripAmber; tone(523, .12, 'sine', .06); tone(784, .2, 'sine', .05); hint(`${g.name} fitted · ${SAVE.hours} h left`, 3); } });
  });
  blockers.push({ x0: -4.5, x1: -3.75, z0: -8.4, z1: -4 });
  // the drop bay: the skiff, and the board where she picks the next site
  const skiff = new THREE.Group(); skiff.position.set(0, 0, -16.5); level.add(skiff);
  box(3.2, 1.4, 4.4, mat(TEX.hull, 0xb0aa8c, .7, .5), 0, 1.2, 0, skiff); box(2.6, .3, 3.6, M.hazard, 0, 2.05, 0, skiff, .6);
  blockers.push({ x0: -1.7, x1: 1.7, z0: -18.8, z1: -14.2 });
  const board = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#10161a'; g.fillRect(0, 0, w, h); g.fillStyle = '#3fd28a'; g.font = 'bold 28px monospace'; g.fillText('CONCESSION SITES', 24, 44);
    g.font = '20px monospace'; const nx = exileNext(); let y = 92;
    for (const [c, tag] of [[EXILE[0], 'A'], [EXILE[1], 'B'], [EXILE[2], 'C'], [EXILE[4], 'X'], [EXILE[5], 'S']]) { const st = exileDone(c.k) ? 'WORKED' : nx && nx.k === c.k ? 'NEXT' : exileOpen(c.k) ? 'OPEN' : c.k === 'landing' ? 'FORBIDDEN' : 'NO CLEARANCE';
      g.fillStyle = st === 'NEXT' ? '#ffd27a' : st === 'WORKED' ? '#3fd28a' : '#ff6a4a'; g.fillText(`${tag}  ${c.board.padEnd(13, '.')} ${st}`, 24, y); y += 28; }
    g.fillStyle = '#7fa8a0'; g.font = '16px monospace'; g.fillText('CONTRACTS: TERMINAL BY THE SKIFF', 24, 238); }, false);
  const bm = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), new THREE.MeshBasicMaterial({ map: board })); bm.position.set(5.2, 2.2, -13); bm.rotation.y = -Math.PI / 2; level.add(bm);
  for (const [id, z, hash, name] of [['drop-lander', -12.2, 'harbor', 'the coast lander'], ['drop-terra', -14, 'terra', 'Terraforming Station Six'], ['drop-outpost', -15.8, 'outpost', 'Survey Station Fourteen'], ['drop-escape', -19.4, 'escape', 'the coast, into the storm']]) {
    box(.5, 1, .6, M.dark, 5, .5, z, level); blockers.push({ x0: 4.7, x1: 5.5, z0: z - .3, z1: z + .3 });
    USES.push({ id, x: 4.3, z, r: 1, label: () => exileOpen(hash) ? `${KEY.use}: drop on ${name}${exileNext() && exileNext().k === hash ? ' · the story' : ''}` : `No clearance yet · ${exilePrev(hash).name} first`, can: () => true, use: () => { if (!exileOpen(hash)) { say(L('SEALER', `Captain Sealer doesn't have clearance for that one yet. ${exilePrev(hash).name} first.`)); return; } G.input = false; say(L('SEALER', 'Skiff\'s warm. Captain Sealer will be right here, at a safe distance.')); SFX.rumble(1.5); after(() => { location.hash = hash; }, 1800); } });
  }
  // the crew
  for (const [name, c] of Object.entries(CREW)) {
    // aboard, the helmets come off: each in the same anime style as Tender, with their own face and hair
    const LOOK = { SEALER: { hair: 0x6a5a4a, hs: 'short', look: { skin: '#e2b896', iris: ['#3a2a1a', '#7a5a3a'], brow: '#4a3a2a', male: true, age: 47, stubble: true } },
      NOOR: { hair: 0x161214, hs: 'braid', look: { skin: '#c99a78', iris: ['#2a1a10', '#6a4a2a'], brow: '#1a1210' } },
      MIRIAM: { hair: 0x9a968e, hs: 'bun', look: { skin: '#f0d6c4', iris: ['#2a3a4a', '#7a9ab0'], brow: '#8a8478', age: 74 } },
      RUSLAN: { hair: 0x241e1a, hs: 'buzz', look: { skin: '#d8ae8c', iris: ['#1e2a2a', '#5a7a6a'], brow: '#241e1a', male: true, stubble: true } } }[name] || {};
    c.h = humanoid({ suit: c.suit, trim: c.trim, visor: c.visor, scale: c.scale, kind: 'convict', name, anime: !!LOOK.look, hair: LOOK.hair, hairStyle: LOOK.hs, look: LOOK.look });
    if (c.h.setHelmet) c.h.setHelmet(false); c.x = c.at[0]; c.z = c.at[1]; c.yaw = 0; c.ph = rnd(0, 6); c.i = 0;
    if ((SAVE.injured || {})[name]) { c.injured = true; c.x = 3.9; c.z = [3.6, 6.2, 8.8, 6.2][Object.keys(CREW).indexOf(name)]; c.yaw = -Math.PI / 2; }
    c.blk = { x0: c.x - .35, x1: c.x + .35, z0: c.z - .35, z1: c.z + .35 }; blockers.push(c.blk);
    USES.push({ id: 'talk-' + name, x: c.x, z: c.z, r: 1.6, label: () => `${KEY.use}: talk to ${name[0] + name.slice(1).toLowerCase()}`, can: () => true,
      use: () => { flushStale(0); queue.length = 0; c.talking = G.t + 4; c.yaw = Math.atan2(player.x - c.x, player.z - c.z);
        if (c.injured) { say(L(name, { NOOR: 'I\'m resting. Under protest. Go away. ...Bring tea first.', RUSLAN: 'Next drop. I\'ll be up for the next one.', MIRIAM: 'My hip and I have agreed to read for a while.', SEALER: 'Captain Sealer is indisposed.' }[name])); return; }
        const d = SAVE.lastDrop; SAVE.heard = SAVE.heard || {}; if (d && SAVE.heard[name] !== d.id) { SAVE.heard[name] = d.id; saveGame(); say(L(name, afterDrop(name, d))); return; }
        const l = c.lines[c.i % c.lines.length]; c.i++; say(L(l[0], l[1])); if (c.i === 1) hint(`${name[0] + name.slice(1).toLowerCase()} · level ${crewLvl(name)}: ${LVL_TXT[name][crewLvl(name) - 1]}`, 4); } });
  }
}
