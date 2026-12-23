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
    const kept = [...(SAVE.log ? ['Tilda Quill\'s drawing, folded in four. A ship going up, and somebody at the window, waving. I still haven\'t worked out if it\'s me.'] : []), ...(SAVE.sock ? ['One sock. Orange. Darned in three places, by three different people.', 'He said I needed it more than he did. I didn\'t know what he meant either.'] : [])]; // hull.js, lowmarket.js
    if (kept.length) opts.push({ text: 'What I kept.', fn: () => say(...kept) });
    opts.push({ text: 'Lie down for a while.', fn: () => { G.input = false; $('fade').classList.add('on');
      after(() => { player.hp = 100; $('fade').classList.remove('on'); G.input = true; say(sleepLine()); hint('Rested · health full', 2.5); }, 1600); } });
    choose('Your bunk. Lower, by the Record terminal. It\'s the one nobody wanted.', opts); } });
}
