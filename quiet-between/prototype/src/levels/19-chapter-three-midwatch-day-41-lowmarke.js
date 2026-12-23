// ================================================================ CHAPTER THREE · MIDWATCH (Day 41, Lowmarket)
// The silent hour. The Section Eight keel fails, the yard floor tears open to space, Tender gets who she can
// behind Bulkhead Eight, and then she has to seal it with sixty-one people on the other side, Sami among them.
const MWS = { phase: 'festival', air: 1, sealP: 0, rescued: 0, beats: {}, lanterns: [], civs: [], hazards: [], ice: 0 };
// midwatch: lifted to game/levels/midwatch.js (loaded on demand)
function mwPinned(c) { return c === MWS.pinned && MWS.pinCrate && Math.hypot(MWS.pinCrate.x - c.x, MWS.pinCrate.z - c.z) < 1.1; }
function mwLightLantern() {
  MWS.phase = 'silent'; MWS.lanternMat.emissiveIntensity = 2.4; MWS.lanternLight.intensity = 26; SFX.bell(); objective('Midwatch');
  MWS.lanterns.forEach(l => l.m.visible = true);
  G.musicSilentUntil = G.t + 9999;
  say('The lantern takes. Then forty thousand more, all down the district, hand to hand.',
    'The bell.', 'And then nothing. Forty thousand people in Lowmarket, six hundred thousand in Meridian, all keeping one hour for somebody who will never know they kept it.',
    'Eight generations of Tenders kept that hour on the voyage. I always thought it was the best thing we ever did.');
  hint('The silent hour. Walk, or keep it.', 6);
  MWS.samiS.goal = { x: 3, z: -44 }; // back to his fans
  after(mwBreach, 19000);
}
function mwBreach() {
  MWS.phase = 'rescue'; G.windOn = true; G.musicSilentUntil = 0; G.musicForce = 'fight'; G.checkpoint = { x: 0, z: -10 };
  SFX.rumble(3); SFX.thunder(); shake(1.4); groan();
  MWS.cover.visible = false; MWS.hole.visible = true; MWS.breach.on = true; MWS.alarm.color.set(0xff3020); MWS.alarm.position.set(0, 6, -30); if (MER.near) MER.near.visible = false; // or it would show through the hole
  for (let i = 0; i < 40; i++) spark(rnd(-8, 8), .2, -38.5, 0xd8e8ff, 1, 6);
  MWS.civs.filter(c => c.rescue).forEach(c => { c.h.root.visible = true; });
  // fallen stock pins one of them
  MWS.pinCrate = crate(MWS.pinned.x + .1, MWS.pinned.z - .2, 1.1);
  $('fuel').style.display = 'block'; $('fuel').querySelector('.lbl').textContent = 'LOWMARKET AIR';
  objective('Get them behind Bulkhead Eight'); flushStale(0); // the hour's lines stop where the hour does
  say('The floor of the yard opens like a mouth.', ...(SAVE.cups ? ['It goes along the cups. First to last.'] : []), // lowmarket.js
    L('IDRIS~', 'Tender! Section Eight\'s gone, the whole yard\'s open to space—'),
    L('TENDER', 'I can see it. Everyone toward me. Behind the Eight!'),
    'The air goes past me toward the stars like it has somewhere better to be.');
  hint(`${KEY.use} on a person: they hold on and follow · three at a time`, 7);
  after(() => hint('Red ring: something is falling there. Move.', 5), 9000);
}
function mwSealDone() {
  if (MWS.sealCut) { MWS.sealCut = false; G.cut = false; }
  MWS.phase = 'sealed'; G.sealed = true; SAVE.mwDone = 1; saveGame(); G.windOn = false; G.musicForce = null; G.musicSilentUntil = G.t + 9999; MWS.bk.on = true; MWS.alarm.color.set(0xffa050); MWS.alarm.position.set(0, 5.4, -7.5);
  MWS.panelScr.material = M.screen; SFX.door(); SFX.big(); shake(.8);
  let lost = 0; for (const c of MWS.civs) if (c.rescue && c.state !== 'safe') { lost++; c.state = 'lost'; c.h.root.visible = false; }
  objective('');
  say({ who: '', text: '', dur: 2.5 },
    'Bulkhead Eight comes down on its own weight, the way it was built to, three hundred years ago, by people who knew this day would come.',
    (MWS.saved || []).length ? `On this side: ${MWS.saved.join('. ')}.` : 'On this side: nobody I carried. Only the ones who ran.',
    'Sixty-one on the far side. I make myself see every face I can remember. I can remember too many.',
    L('IDRIS~', '...'),
    'Idris doesn\'t say anything. He doesn\'t say anything for a long time.',
    ...(SAVE.light ? [{ sami: 'There\'s a lantern, through the port. Somebody\'s holding it up, quite high, so it can be seen. I watch it until it goes out.', nadia: (MWS.saved || []).includes('Nadia') ? 'Nadia\'s sitting against the wall with a lantern in each hand. They\'ve both gone out. She won\'t let anybody take the second one.' : 'There\'s a lantern on its side by the Eight. It\'s out. I know whose it is, because there ought to be two.', dad: 'The taper\'s in my pocket. I don\'t remember putting it there. I don\'t remember it going out.' }[SAVE.light]] : []), // the last of the flame (midwatch.js)
    ...(SAVE.lantern ? ['The first lantern\'s still lit. It\'s got a ' + SAVE.lantern + ' on it.'] : []), // the one he let her choose (lowmarket.js)
    'Three hundred and forty, by morning.',
    'Through the port in the bulkhead I can see the edge of the hole. The plates are bent down. Out. Toward space.',
    'Nothing hit it. It broke.',
    { fn: () => after(() => endMission('It wasn\'t hit. It broke.', `Brought through Bulkhead Eight: ${MWS.rescued}${lost ? ` · Left in the lane: ${lost}` : ''} · Behind it: 61, Sami Coldwright among them · By morning: 340 · Day 41, Midwatch`), 1500) });
}
// midwatch: lifted to game/levels/midwatch.js (loaded on demand)
// midwatch: lifted to game/levels/midwatch.js (loaded on demand)
// midwatch: lifted to game/levels/midwatch.js (loaded on demand)

