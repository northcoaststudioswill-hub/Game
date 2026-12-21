// ---------------------------------------------------------------- on a drop: storm fronts, named bosses, one more room
// The Landing colony's logs: what got left in the grit when the sea came in. Miriam knows what they mean before you do.
const LOGS = [
  { who: 'PORT MASTER, WY 3', text: 'Third ship down today. The sea wall\'s at twelve metres and rising with every load. We are building a city faster than we can name its streets.', miriam: 'Port Master. They kept a register of every ship. If the register survived, so did a lot of things.' },
  { who: 'TENDER WORK CREW, WY 6', text: 'They\'ve given the Tender crews the lower domes. Closer to the work, they say. Closer to the water, we say.', miriam: 'The lower domes. Remember that. The Council\'s histories never mention who lived where.' },
  { who: 'CLERK OF THE LANDING, WY 1', text: 'Signed again today, on Harbor, in the big dome, with the doors open to the sea air. Copied by hand. Two clause pages more than the ship copy. Filed in the archive.', miriam: 'Two pages more. Two pages more than the copy we have on Meridian. Do you understand what that means? I\'ve been looking for nine years.' },
  { who: 'DOME 4 SCHOOLROOM, WY 14', text: 'Lesson: the tide here is not like the tide in the old books. It comes in twice a day and it is in a hurry. Never play below the wall.', miriam: 'Children\'s lessons. They knew. Everybody knew the wall was too low.' },
  { who: 'SEA WALL ENGINEER, WY 29', text: 'Asked again for the extra four metres. Told again it would come out of the upper-dome budget. Filed my objection. Keeping a copy.', miriam: 'An engineer who kept a copy of her objection. I like her. I hope she got out.' },
  { who: 'RADIO, WY 31, 02:14', text: 'Wall\'s going at the north reach. Lower domes, get to the launch pads. Repeat, get to the launch pads.', miriam: 'The Drowning. Two in the morning. The histories say everyone had warning.' },
  { who: 'RADIO, WY 31, 02:31', text: 'Upper domes report all pads launched. Lower domes, hold for the second launch. Hold for the second launch.', miriam: '...There was no second launch. There was never a second launch. Tender, give me that, please. Don\'t lose it.' },
  { who: 'ARCHIVE KEEPER, WY 31', text: 'Moved the founding papers to the archive vault, top shelf, the sealed case. If the water comes this far, it\'ll take a while. If you\'re reading this, it came.', miriam: 'The archive vault. The sealed case. If it held, it\'s still there. In the Landing.' },
];
// bosses with names, plans and reasons, by who you're up against
const BOSSES = {
  rival: { name: 'WAINWRIGHT', who: 'WAINWRIGHT!', title: 'Captain Wainwright of the Gannet\'s sister crew', plan: ['Lindqvist pays me a bonus for every convict tug that comes home light, Commander.', 'Nothing personal. You\'re a line in somebody\'s budget. So am I.'], half: 'Gannet crew! On me! Now!' },
  poachers: { name: 'SEFTON', who: 'SEFTON!', title: 'Sefton, poacher chief', plan: ['Forty years I\'ve picked this coast. Before the concession. Before your chains.', 'The Council forgot this place. Forgotten things belong to whoever remembers them.'], half: 'Boys! Pots! Throw the pots!' },
  machines: { name: 'OVERSEER', who: '', title: 'Overseer Unit Six, the colony\'s last foreman', plan: ['A voice from a speaker on its chest, three hundred years old: "WORK CREW. RETURN TO THE LOWER DOMES. THE SECOND LAUNCH IS COMING."', 'It\'s been telling people to wait for the second launch for three hundred years.'], half: '"WORK CREW. HOLD FOR THE SECOND LAUNCH. HOLD."' },
  outwork: { name: 'FOREMAN', who: 'FOREMAN!', title: 'Karaca\'s foreman', plan: ['That core is League salvage, convict. Karaca\'s word on it.', 'You took the Ox from us once, Commander. You don\'t get to take this.'], half: 'Rig crew! Out of the tents!' },
};
// a storm front: an ETA on the HUD, then wind that leans on you, lightning that finds metal, and a window to lift
const WXF = { on: false };
function stormTick(dt) {
  if (!RN || !RNS.c || HBS.done) return; const C = RNS.c, S = HBS, p = player;
  if (!WXF.on) { if (!S.landT || C.weather !== 'storm' && !(C.weather === 'rain' && C.r && RNS.rainFront)) return; WXF.on = true; WXF.eta = 70 + (C.n % 3) * 15; WXF.state = 'coming'; say(L('SEALER~', `Storm front on the scope. ${WXF.eta} seconds, give or take my eyesight.`)); }
  if (WXF.state === 'coming') { WXF.eta -= dt; $('obj').dataset.wx = `Storm front · ${Math.max(0, Math.ceil(WXF.eta))} s`;
    if (WXF.eta <= 0) { WXF.state = 'here'; WXF.lift = 80; EVS.stormT = 999; WXF.next = 3; say('The front hits like a wall falling over. Then it keeps hitting.', L('SEALER~', 'Eighty seconds and I lift, with you or without your shopping.')); SFX.thunder(); } }
  if (WXF.state === 'here') { WXF.lift -= dt; $('obj').dataset.wx = `Skiff lifts in ${Math.max(0, Math.ceil(WXF.lift))} s`;
    const g = Math.sin(G.t * .7) * .5 + .5, wind = (1.6 + g * 2.4) * (p.z < S.insideZ ? .2 : 1); p.vx += wind * dt * 2.2; // the wind leans on you, gusting
    if ((WXF.next -= dt) <= 0) { WXF.next = rnd(4.5, 8); const cands = [...HBS.items.filter(i => !i.taken), ...crates].map(o => ({ x: o.x, z: o.z })).filter(o => Math.hypot(o.x - p.x, o.z - p.z) < 16);
      const t = cands.length && Math.random() < .7 ? cands[(Math.random() * cands.length) | 0] : { x: p.x + rnd(-3, 3), z: p.z + rnd(-3, 3) }; lightning(t.x, t.z); }
    if (WXF.lift <= 0 && !S.done) { WXF.state = 'gone'; for (const v of S.carried) S.hours = Math.max(0, S.hours - (v.hours || 0)); /* what stays down there isn't paid for */ S.carried = []; S.load = 0; HBS.extract = true; player.x = 0; player.z = -1; if (G.enc) G.enc.done = true; for (const e of enemies) if (e.alive) { e.alive = false; e.h.root.visible = false; } say(L('SEALER~', 'Lifting! Hold on to whatever you\'re standing on!'), 'Whatever I didn\'t bank stays down here with the storm.'); } }
  if (WXF.state !== 'coming' && WXF.state !== 'here') delete $('obj').dataset.wx;
}
function lightning(x, z) { // a ring on the ground, a second's warning, then the strike
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.8, 2.2, 32), new THREE.MeshBasicMaterial({ color: 0xbfe0ff, transparent: true, opacity: .7, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.set(x, .05, z); scene.add(ring);
  after(() => { scene.remove(ring); const bolt = new THREE.Mesh(new THREE.CylinderGeometry(.08, .2, 60, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 4, 5) })); bolt.position.set(x, 30, z); scene.add(bolt); setTimeout(() => scene.remove(bolt), 120);
    HBS.flash = 1; SFX.thunder(); shake(.5); spark(x, .3, z, 0xd8ecff, 24, 8); puff(x, .2, z, 0x8a8a8a, 6, 1, 1.2, .8); hitFlash(x, 1, z, 2);
    if (Math.hypot(player.x - x, player.z - z) < 2.2) { hurtPlayer(26, (player.x - x) / 2, (player.z - z) / 2); if (!G.boltQuip) { G.boltQuip = true; say('Lightning likes metal. I am mostly metal today.'); } }
    for (const e of enemies) if (e.alive && Math.hypot(e.x - x, e.z - z) < 2.2) damageEnemy(e, 40, (e.x - x) * 2, (e.z - z) * 2, 3, 'slam'); }, 1100);
}
// on reaching the pad with the core: lift now, or gamble on one more room
function oneMoreRoom() {
  const C = RNS.c, pay = RNS.pay || 1; RNS.pushed = true; HBS.extract = false; HBS.drainMul = (HBS.drainMul || 1) * 1.5;
  const loot = [['Voyage medical cold-store', 160, 'pod'], ['Navigation core, intact', 190, 'core'], ['Spool of voyage cable', 80, 'cable']];
  loot.forEach(([n, v, k], i) => item('deep' + i, n, Math.round(v * pay * mk(k === 'core' ? 'core' : k)), -2.5 + i * 2.5, -53 - (i % 2) * 2, k));
  for (let i = 0; i < 2 + Math.floor(C.tier / 2); i++) RNS.spawn && RNS.spawn(i);
  objective('One more room · the deep store in the bunker · then the pad again'); say('One more room. There is always one more room. That\'s how they get you.', L('NOOR~', 'Your filter\'s draining faster down there. I\'m watching it. I\'m not happy.'));
  if (!G.enc || G.enc.done) { G.enc = null; }
}
