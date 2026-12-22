// ================================================================ FLASH-FORWARDS (Act One)
// The game opens on Harbor, fifty days on, then cuts back to the Ox; between Act One's chapters it jumps forward again.
// Each one is a short drop that teaches one piece of how drops work, inside a story moment, so when the Drop opens
// after Struck the player already knows it. No tutorial screens: Noor and Sealer say it on the band, the way real drops do.
//   coldopen  has a level of its own: 22c-cold-open.js
//   ff2       the suit filter, spare filters, acid pools (knock them in), a thief who takes what's on her back, banking in trips
// To add one: a MISSIONS entry, a FF flag test, a FLASH entry here, and a link in the NEXT chain (engine/36-flow.js).
const FLASH = {
  ff2: { card: 'HARBOR · DAY SIXTY-THREE', filter: .7, next: 'medals',
    items: [['f2-pod', 'Preservation chamber, empty', 140, -7, -30, 'pod'], ['f2-plate1', 'Voyage alloy plate', 35, 8, -20, 'plate'], ['f2-plate2', 'Voyage alloy plate', 35, 5, -32, 'plate'], ['f2-filt', 'Spare filter', 0, -11, -18, 'filter']],
    want: 'f2-pod', pools: [[2, -24, 1.6], [-3, -17, 1.2]], foes: [['rival', 10, -14], ['rival', -11, -24], ['rival', 9, -32]],
    intro: () => ['Day sixty-three. Thirteen days on Harbor, and I\'ve learned three things.', 'The air wants my suit. The acid doesn\'t take sides. And other convicts will take the plate off your back if you let them.',
      L('NOOR~', 'Two acid pools by the wreck. Knock them in, not yourself. And you can\'t carry the chamber with the plates on you. Make trips.'), 'Noor hasn\'t said a word to me in thirteen days that wasn\'t about filters.'],
    took: () => [L('CREW!', 'She\'s got the chamber. Take it off her!'), L('NOOR~', 'They grab and run. Hit them and they drop it.')],
    end: () => ['The skiff lifts. The chamber\'s strapped down behind me, empty, the way it\'s been for three hundred years.', 'Thirteen days. Before this there were medals. Let\'s go back to the medals.'] },
};
if (FF && !CO) {
  const F = FLASH[MISSION], FS = { done: false, beats: {} };
  // the look of a flash-forward: cooler, washed out, darker at the edges; and a card saying when we are
  POST.sat = .6; POST.vig = .64; POST.grade.setRGB(.93, .99, 1.08);
  HBS.filter = F.filter; HBS.hours = 0;
  for (const a of F.items) item(...a);
  for (const [x, z, r] of F.pools || []) acidPool(x, z, r);
  E({ id: 'flash-rivals', trigger: () => HBS.items.some(i => i.id === F.want && i.taken), cp: { x: 0, z: -12 },
    spawn() { for (const [t, x, z] of F.foes) spawnEnemy(t, x, z).wake = rnd(.2, .9); },
    start() { G.musicForce = 'fight'; objective('A rival crew · get to the skiff'); say(...F.took()); },
    clear() { G.musicForce = null; FS.rivalsDone = true; say(countLine(this.c0, G.count)); objective('Bank it at the skiff'); } });
  function startIntro() {
    const c = document.createElement('div'); c.id = 'ffCard'; c.textContent = F.card; document.body.appendChild(c); setTimeout(() => c.remove(), 5200);
    objective('Get the chamber to the skiff');
    say(...F.intro());
  }
  MH.intro = startIntro;
  MH.update = dt => {
    const p = player, S = HBS; hbFilter(dt);
    const want = S.items.find(i => i.id === F.want), banked = want && want.taken && !S.carried.includes(want) && !(enemies.some(e => e.loot === want));
    if (banked && !FS.done && (!G.enc || G.enc.done) && p.z > -6 && Math.hypot(p.x, p.z + 1) < 3.8) {
      FS.done = HBS.done = true; G.input = false; SFX.rumble(2.5);
      try { sessionStorage.setItem('qb-from-flash', MISSION); } catch (e) { }
      say(...F.end(), { fn: () => { $('fade').classList.add('on'); after(() => { location.hash = F.next; }, 1600); } });
    }
  };
}
