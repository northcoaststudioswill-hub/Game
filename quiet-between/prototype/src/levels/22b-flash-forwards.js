// ================================================================ FLASH-FORWARDS (Act One)
// The game opens on Harbor, fifty days on, then cuts back to the Ox; between Act One's chapters it jumps forward again.
// Each one is a short drop that teaches one piece of how drops work, inside a story moment, so when the Drop opens
// after Struck the player already knows it. No tutorial screens: Noor and Sealer say it on the band, the way real drops do.
//   coldopen  the suit filter, carrying salvage on her back, banking it at the skiff, a rival crew
//   ff2       spare filters, acid pools (knock them in), a thief who takes what's on her back, banking in trips
// To add one: a MISSIONS entry, a FF flag test, a FLASH entry here, and a link in the NEXT chain (engine/36-flow.js).
const FLASH = {
  coldopen: { card: 'HARBOR · FIFTY DAYS FROM NOW', filter: .55, next: 'ox',
    items: [['co-core', 'Lander data core', 220, 1.5, -30, 'core'], ['co-plate', 'Voyage alloy plate', 35, -8, -22, 'plate'], ['co-filt', 'Spare filter', 0, -6, -14, 'filter']],
    want: 'co-core', foes: [['rival', 8, -26], ['rival', -9, -30], ['rivalGun', 10, -34]],
    intro: () => ['Harbor. The air wants to eat my suit, my filter\'s at half, and there\'s a data core forty metres from my skiff.',
      L('NOOR~', 'Filter\'s at fifty. Below half it fouls twice as fast. There\'s a yellow canister on your left. Don\'t argue with me about arithmetic.'),
      'Everyone calls me Tender. Fifty days ago that name was on posters.'],
    took: () => [L('SEALER~', 'Captain Sealer reminds you that the core is worth more than you are. Legally. Carry it to the skiff.'), L('CREW!', 'That\'s ours, convict!'), 'Of course it is.'],
    end: () => ['The skiff lifts. Below me a rival crew is picking itself up off the grit, counting its teeth.',
      'Fifty days ago I was the most famous soldier in the sky. A Commander. A statue in the Floor Gardens with the chin wrong. A name the Council liked to say out loud.',
      'Let me tell you how that went.'] },
  ff2: { card: 'HARBOR · DAY SIXTY-THREE', filter: .7, next: 'medals',
    items: [['f2-pod', 'Preservation chamber, empty', 140, -7, -30, 'pod'], ['f2-plate1', 'Voyage alloy plate', 35, 8, -20, 'plate'], ['f2-plate2', 'Voyage alloy plate', 35, 5, -32, 'plate'], ['f2-filt', 'Spare filter', 0, -11, -18, 'filter']],
    want: 'f2-pod', pools: [[2, -24, 1.6], [-3, -17, 1.2]], foes: [['rival', 10, -14], ['rival', -11, -24], ['rival', 9, -32]],
    intro: () => ['Day sixty-three. Thirteen days on Harbor, and I\'ve learned three things.', 'The air wants my suit. The acid doesn\'t take sides. And other convicts will take the plate off your back if you let them.',
      L('NOOR~', 'Two acid pools by the wreck. Knock them in, not yourself. And you can\'t carry the chamber with the plates on you. Make trips.'), 'Noor hasn\'t said a word to me in thirteen days that wasn\'t about filters.'],
    took: () => [L('CREW!', 'She\'s got the chamber. Take it off her!'), L('NOOR~', 'They grab and run. Hit them and they drop it.')],
    end: () => ['The skiff lifts. The chamber\'s strapped down behind me, empty, the way it\'s been for three hundred years.', 'Thirteen days. Before this there were medals. Let\'s go back to the medals.'] },
};
if (FF) {
  const F = FLASH[MISSION], FS = { done: false, beats: {} };
  // the look of a flash-forward: cooler, washed out, darker at the edges; and a card saying when we are
  POST.sat = .6; POST.vig = .64; POST.grade.setRGB(.93, .99, 1.08);
  HBS.filter = F.filter; HBS.hours = 0;
  for (const a of F.items) item(...a);
  for (const [x, z, r] of F.pools || []) acidPool(x, z, r);
  E({ id: 'flash-rivals', trigger: () => HBS.items.some(i => i.id === F.want && i.taken), cp: { x: 0, z: -12 },
    spawn() { for (const [t, x, z] of F.foes) spawnEnemy(t, x, z).wake = rnd(.2, .9); },
    start() { G.musicForce = 'fight'; objective('A rival crew · get to the skiff'); say(...F.took()); },
    clear() { G.musicForce = null; say(countLine(this.c0, G.count)); objective('Bank it at the skiff'); } });
  // ---- a new player's first minute: a card with the controls for whatever they're holding, then a checklist that ticks
  // itself off as they do each thing (no walls of text; the radio does the explaining)
  function onboardRender() { const el = $('onboard'); if (!el) return; const pad = GP_ON();
    const rows = [[pad ? 'Left stick' : COARSE ? 'Left thumb' : 'W A S D', 'Move'], [pad ? 'Right stick' : COARSE ? 'Drag the right side' : 'Mouse (drag)', 'Look around'], [KEY.sprint, 'Sprint'],
      [KEY.use, 'Use · take · talk (hold for longer jobs)'], [KEY.atk, 'Strike · hold for a heavy blow'], [KEY.dg, 'Dodge · late in a red windup to counter'], [KEY.sh, 'Shove · grab and throw'], [KEY.pause, 'Pause · settings · the move list']];
    el.innerHTML = `<h2>${pad ? 'On the controller' : COARSE ? 'On the screen' : 'On the keyboard'}</h2><div class="obgrid">${rows.map(([k, v]) => `<div><b>${k}</b><span>${v}</span></div>`).join('')}</div>
      <p class="obnote">The radio will tell you the rest. Listen to Noor. She's rude, but she's right.</p><button class="go" id="obGo" type="button">${pad ? 'A · ' : ''}Got it</button>`;
    $('obGo').onclick = () => { el.remove(); SAVE.onboarded = 1; saveGame(); G.input = true; startIntro(); }; }
  window.onboardRender = onboardRender;
  const STEPS = () => [['move', 'Move'], ['look', 'Look around'], ['filt', `Take the yellow spare filter (${KEY.use})`], ['core', 'Take the data core'], ['strike', `Strike (${KEY.atk})`], ['dodge', `Dodge (${KEY.dg})`], ['bank', 'Bank the core at the skiff']];
  const step = { on: MISSION === 'coldopen' && !SAVE.tutDone, done: {}, sx: null, yaw: null };
  function stepsTick() { G.firstSteps = step.on; if (!step.on || G.phase !== 'play' || $('onboard') || !HBS.landed) return; const p = player, D = step.done;
    if (step.sx === null) { step.sx = p.x; step.sz = p.z; step.yaw = camYaw; }
    if (Math.hypot(p.x - step.sx, p.z - step.sz) > 3) D.move = 1; if (Math.abs(camYaw - step.yaw) > .8) D.look = 1;
    const it = id => HBS.items.find(i => i.id === id); if (it('co-filt') && it('co-filt').taken) D.filt = 1; if (it('co-core') && it('co-core').taken) D.core = 1;
    if (['jab', 'cross', 'knee', 'heavy', 'charging', 'takedown'].includes(p.state)) D.strike = 1; if (p.state === 'dodge' || p.state === 'counter') D.dodge = 1; if (FS.done) D.bank = 1;
    const el = $('tut'); el.hidden = false; el.innerHTML = '<b>FIRST STEPS</b>' + STEPS().map(([k, l]) => `<div class="${D[k] ? 'ok' : 'todo'}">${l}</div>`).join('');
    if (STEPS().every(([k]) => D[k])) { step.on = false; G.firstSteps = false; SAVE.tutDone = 1; saveGame(); after(() => { el.hidden = true; }, 1500); } }
  function startIntro() {
    const c = document.createElement('div'); c.id = 'ffCard'; c.textContent = F.card; document.body.appendChild(c); setTimeout(() => c.remove(), 5200);
    objective(F.want === 'co-core' ? 'Get the data core to the skiff' : 'Get the chamber to the skiff');
    say(...F.intro());
  }
  MH.intro = () => {
    if (MISSION === 'coldopen' && !SAVE.onboarded) { G.input = false; const el = document.createElement('div'); el.className = 'ov'; el.id = 'onboard'; document.body.appendChild(el); onboardRender(); return; }
    startIntro();
  };
  MH.update = dt => {
    const p = player, S = HBS; hbFilter(dt); stepsTick();
    const want = S.items.find(i => i.id === F.want), banked = want && want.taken && !S.carried.includes(want) && !(enemies.some(e => e.loot === want));
    if (banked && !FS.done && (!G.enc || G.enc.done) && p.z > -6 && Math.hypot(p.x, p.z + 1) < 3.8) {
      FS.done = true; G.input = false; SFX.rumble(2.5);
      if (MISSION === 'coldopen') { SAVE.coldOpen = 1; saveGame(); }
      try { sessionStorage.setItem('qb-from-flash', MISSION); } catch (e) { }
      say(...F.end(), { fn: () => { $('fade').classList.add('on'); after(() => { location.hash = F.next; }, 1600); } });
    }
  };
}
