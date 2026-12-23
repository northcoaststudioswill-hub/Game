// ---------------------------------------------------------------- her bunk (the tug)
// Tender's corner: the lower bunk by the Record terminal. Her father's harness bell on the frame (Ruth gave it to her in the
// cell, Chapter Four), the notice that struck her from the Roll pinned over it, Miriam's badge if she kept it. Her
// thoughts there follow the Exile. Lying down puts her back on her feet.
if (TG) {
  const bell = new THREE.Mesh(new THREE.ConeGeometry(.07, .12, 14, 1, true), new THREE.MeshStandardMaterial({ color: 0xc9a24f, roughness: .3, metalness: .9, side: THREE.DoubleSide }));
  bell.position.set(2.98, 1.42, 9.15); level.add(bell); box(.01, .2, .01, M.beam, 2.98, 1.56, 9.15, level);
  const notice = canvasTex(256, 320, (g, w, h) => { g.fillStyle = '#e8e0cc'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a2420'; g.font = 'bold 22px serif'; g.textAlign = 'center';
    g.fillText('THE ROLL', w / 2, 44); g.font = '17px serif'; ['STRUCK', 'for cause', '', 'TENDER', 'Commander, the Cordon', '', 'by the hand of', 'the Keeper'].forEach((l, i) => g.fillText(l, w / 2, 86 + i * 26));
    g.strokeStyle = '#8a2a20'; g.lineWidth = 3; g.beginPath(); g.moveTo(60, 164); g.lineTo(196, 164); g.stroke(); }, false);
  { const n = new THREE.Mesh(new THREE.PlaneGeometry(.32, .4), new THREE.MeshBasicMaterial({ map: notice })); n.position.set(2.99, 1.62, 8.55); n.rotation.y = -Math.PI / 2; level.add(n); }
  if (SAVE.miriamBadge) box(.08, .1, .02, new THREE.MeshStandardMaterial({ color: 0xb8c0c8, roughness: .3, metalness: .8 }), 2.99, 1.35, 8.3, level);
  // the canister from Station Six's fan (game/levels/terra.js, SAVE.air), with the label Miriam told her to put on it
  if (SAVE.air === 'jar') { const g = new THREE.Group(), lab = canvasTex(128, 96, (c, w, h) => { c.fillStyle = '#efe6cc'; c.fillRect(0, 0, w, h); c.fillStyle = '#26303a'; c.textAlign = 'center'; c.font = 'italic bold 19px serif'; ['Harbor. Air.', 'Station Six', 'WY 318'].forEach((l, i) => c.fillText(l, w / 2, 28 + i * 25)); }, false);
    const can = new THREE.Mesh(new THREE.CylinderGeometry(.055, .055, .2, 18), new THREE.MeshStandardMaterial({ color: 0x7f8f88, roughness: .45, metalness: .6 })), cap = new THREE.Mesh(new THREE.CylinderGeometry(.03, .045, .06, 14), new THREE.MeshStandardMaterial({ color: 0xc9a24f, roughness: .35, metalness: .8 })), l = new THREE.Mesh(new THREE.CylinderGeometry(.0565, .0565, .11, 18, 1, true, -1.1, 2.2), new THREE.MeshBasicMaterial({ map: lab, color: 0xb8b0a0 }));
    can.position.y = .1; cap.position.y = .23; l.position.y = .1; l.rotation.y = -Math.PI / 2; const wood = new THREE.MeshStandardMaterial({ color: 0x6a4426, roughness: .85 }), shelf = new THREE.Mesh(new THREE.BoxGeometry(.2, .025, .26), wood), lip = new THREE.Mesh(new THREE.BoxGeometry(.015, .05, .26), wood); shelf.position.set(.02, -.0125, 0); lip.position.set(-.08, .012, 0); g.add(can, cap, l, shelf, lip); g.position.set(2.9, 1.3, 8.86); level.add(g); }
  // the panel off the chamber lid, day sixty-three (22b-flash-forwards.js, SAVE.morning): over the pillow, where you'd see it with your eyes just open
  const lidUp = SAVE.morning === 'lid' && exileDone('terra');
  if (lidUp) { const t = canvasTex(512, 224, (g, w, h) => { g.fillStyle = '#4f7674'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, 0, w, 60); g.fillStyle = '#f4ead0'; g.textAlign = 'center'; g.font = '700 52px "Segoe Print", "Bradley Hand", "Comic Sans MS", cursive'; ['GOOD MORNING.', 'MIND YOUR HEAD.', 'YOU WERE NO TROUBLE.'].forEach((l, i) => g.fillText(l, w / 2, 66 + i * 62, w - 40)); g.fillStyle = '#2a2826'; for (const x of [14, w - 14]) for (const y of [14, h - 14]) { g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); } }, false);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.62, .27), new THREE.MeshBasicMaterial({ map: t, color: 0xc8c8c0 })); m.position.set(2.985, 1.2, 7.75); m.rotation.y = -Math.PI / 2; level.add(m); }
  const airOpt = () => ({ text: 'The canister.', fn: () => { if (!SAVE.landing) { say('Harbor. Air. Station Six. I had it stuck on crooked for about an hour, and then Miriam wrote me a proper one.', 'Four minutes of a whole planet, and I\'ve got about nine breaths of it.'); return; }
    if (SAVE.airOpen) { say('It\'s still got her label on. It\'s only a canister now. I\'m keeping it.'); return; }
    say('Harbor. Air. Station Six. It\'s her handwriting. She dotted everything.', { fn: () => choose('About nine breaths of Harbor.', [
      { text: 'Open it. Just for a second.', fn: () => { SAVE.airOpen = 1; saveGame(); REC.sfx('tf-breath', .9); say({ who: '', text: '', dur: 2.2, keep: 1 }, 'A coin. Then nothing at all.', L('TENDER', 'That\'s what they were making, Miriam.')); } },
      { text: 'Leave it shut.', fn: () => say('Not yet. It\'s been waiting longer than I have.') } ]) }); } });
  const noticeLine = () => SAVE.landing ? ['Struck for cause. I know what the cause was now. It wasn\'t a dish fragment, and it wasn\'t me.', 'I keep it so that one day I can read it out loud, slowly, to the people who wrote it.']
    : SAVE.crateRead ? ['Struck for cause. Anand\'s survey says what the cause was. Section Eight was failing before I ever boarded the Ox.', 'They needed a name for it. Mine was on a poster.']
    : ['Struck from the Roll. For cause. By the hand of the Keeper.', 'My mother\'s hand. She wrote it neatly. She does everything neatly.'];
  const sleepLine = () => SAVE.landing ? 'I sleep with the Charter in a bag under the mattress. It doesn\'t help. It isn\'t supposed to.'
    : exileNext() && exileNext().k === 'terra' ? 'Sleep on the Drop is a negotiation with the hull. The hull wins. I sleep anyway.'
    : 'I dream about the door. It never finishes closing in the dream. I wake up with my hand on the bunk rail, holding it.';
  USES.push({ id: 'bunk', x: 2.3, z: 8.1, r: 1.1, label: () => `${KEY.use}: your bunk`, can: () => !G.choosing, use: () => {
    const opts = [
      { text: 'Ring the bell.', fn: () => { SFX.bell(523); say('My father\'s harness bell. A rigger clips it to the line so the crew can hear where you are in the dark.', 'My mother gave it to me in the cell. It\'s the only thing she\'s given me since the Cordon.'); } },
      { text: 'Read the notice.', fn: () => say(...noticeLine()) } ];
    if (SAVE.miriamBadge) opts.push({ text: 'Miriam\'s badge.', fn: () => say('Structure Records, Meridian. Revoked nine years ago. I polish it with my sleeve.', 'She\'d tell me that\'s bad for the enamel. She\'d be right.') });
    if (lidUp) opts.push({ text: 'The panel over the pillow.', fn: () => say('"Good morning. Mind your head. You were no trouble."', 'It\'s the first thing I see. Most mornings, I bang my head on the upper bunk while I\'m reading it.') });
    if (SAVE.air === 'jar') opts.push(airOpt());
    const kept = [...(SAVE.log ? ['Tilda Quill\'s drawing, folded in four. A ship going up, and somebody at the window, waving. I still haven\'t worked out if it\'s me.'] : []), ...(SAVE.sock ? ['One sock. Orange. Darned in three places, by three different people.', 'He said I needed it more than he did. I didn\'t know what he meant either.'] : [])]; // hull.js, lowmarket.js
    if (kept.length) opts.push({ text: 'What I kept.', fn: () => say(...kept) });
    opts.push({ text: 'Lie down for a while.', fn: () => { G.input = false; $('fade').classList.add('on');
      after(() => { player.hp = 100; $('fade').classList.remove('on'); G.input = true; say(sleepLine()); hint('Rested · health full', 2.5); }, 1600); } });
    choose('Your bunk. Lower, by the Record terminal. It\'s the one nobody wanted.', opts); } });
}
