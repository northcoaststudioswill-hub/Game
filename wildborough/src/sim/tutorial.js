// The Welcome Walk: the first ten minutes, taught by doing. Once the controls coach is ticked off, the same corner card
// walks each player through one small thing at a time – a wild find, a resident, a request, the stray, a piece of
// furniture, the scooter – and ticks steps off in whatever order they happen. Two players get a short co-op lesson too.
// The device's busier tabs stay tucked away until they matter, and announce themselves when they open.
// Skip or replay it from Settings; the How to Play tab in the device is there forever.

export const STEPS = [
  ['letter', 'Read Aunt Marguerite\'s letter', 'It\'s the glowing envelope inside Brightwater House. Walk up and press [act].'],
  ['today', 'Open your device on the Today tab', 'Press [menu]. Today shows what\'s happening, who needs help and what\'s coming up. [swap] changes tabs.'],
  ['furnish', 'Put something in your home', 'While you\'re inside: press [down], choose 🔨 Build mode and place a piece – or pick a ready-made arrangement.'],
  ['stray', 'Make friends with the stray', 'A stray cat or dog hangs about near the house. Say hello with [act] – once a day, and treats help.'],
  ['ride', 'Ride into town', 'The Skylark scooter is parked beside the house. Press [act] to hop on, [rt] to go, [lt] to brake – follow the road into town.'],
  ['forage', 'Pick up a wild find', 'Little sparkles in the grass and on the beach are things to gather. Walk over and press [act].'],
  ['talk', 'Say hello to a resident', 'Walk up to anyone in town and press [act]. Friends grow from small hellos.'],
  ['request', 'Take on a request', 'A 🧺 over a resident means they need a hand. Talk to them and pick the 🧺 option, or pin one from Today so your compass points the way.'],
];
const COOP = [
  ['together', 'Find each other', 'The screen splits when you wander apart and joins back up when you\'re close. [view] keeps it split.'],
  ['highfive', 'High five your partner', 'Stand together, press [down] and choose ✋ High five.'],
];
// device tabs that wait until they're useful: [tab, how it opens (g, p) => bool, why]
const UNLOCK = {
  almanac: [(g) => g.state.story >= 1, 'Milestones and everything you\'ve found.'],
  catalogue: [(g) => g.state.day >= 2 || g.state.story >= 3, 'Every piece of furniture, fish and find you\'ve collected.'],
  cozy: [(g) => g.state.day >= 2 || g.state.story >= 2, 'A little card of cosy things to do each day.'],
  skills: [(g, p) => Object.values(p.rec.xp || {}).some((v) => v >= 12), 'What you\'re getting good at, and the perks it unlocks.'],
  calendar: [(g) => g.state.day >= 2 || g.state.story >= 2, 'Birthdays, festivals and the week ahead.'],
  contracts: [(g) => g.state.story >= 2, 'Paid jobs from around the valley.'],
  build: [(g) => g.state.story >= 2, 'Build in the workshop yard.'],
  business: [(g) => g.state.story >= 3 || (g.diner && g.diner.data && g.diner.data.owned), 'Your businesses and their takings.'],
  research: [(g) => g.state.story >= 3, 'Study what you find at the Research Desk.'],
  fabricate: [(g) => g.state.story >= 3, 'Make gadgets from blueprints.'],
  garage: [(g) => g.state.story >= 3 || !!g.state.flags.ownCar, 'Your vehicles.'],
  sanctuary: [(g) => g.state.story >= 3, 'The creatures you\'ve given a home.'],
};

export class Tutorial {
  constructor(game) {
    this.game = game; this.t = 0;
    const B = game.bus, mark = (k) => (e) => { const p = (e && e.p) || (e && e.rec ? e : null); for (const q of p ? [p] : game.players) if (q) this.done(q, k); };
    B.on('forage', mark('forage'));
    B.on('furnished', mark('furnish')); B.on('placed', mark('furnish'));
    B.on('enterVehicle', mark('ride'));
    B.on('askDone', mark('request'));
  }
  get S() { const st = this.game.state; return st.tutorial || (st.tutorial = { tabsSeen: {}, coop: 0 }); }
  rec(p) { return p.rec.tut || (p.rec.tut = {}); }
  on(p) { const r = this.rec(p); return !r.off && !r.fin && this.game.state.settings.tutorial === true; } // opt-in beginner tips: the game drops you straight in
  steps(p) { const two = this.game.players.filter(Boolean).length > 1; return two && !this.rec(p).coopFin ? [...STEPS, ...COOP] : STEPS; }
  /** The step this player should look at next (null when there's nothing left). */
  current(p) { const r = this.rec(p); return this.steps(p).find(([k]) => !r[k]) || null; }
  done(p, k) {
    if (!p || !this.on(p)) return; const r = this.rec(p); if (r[k]) return;
    r[k] = 1; const g = this.game, s = this.steps(p).find((x) => x[0] === k);
    const pt = g.playtest; if (pt) { const secs = Object.values(pt.P.time).reduce((a, b) => a + b, 0) / Math.max(1, g.players.filter(Boolean).length); (r.t || (r.t = {}))[k] = Math.round(secs); }
    if (!s) return;
    g.audio.sfx('chime'); g.toast(p, `✓ ${s[1]}`);
    const left = this.steps(p).filter(([q]) => !r[q]).length;
    if (COOP.some(([q]) => q === k) && COOP.every(([q]) => r[q])) r.coopFin = 1;
    if (!left) this.finish(p);
  }
  finish(p) {
    const g = this.game, r = this.rec(p); r.fin = 1;
    g.banner(p, '🏡 You\'re settled in', 'That\'s the basics. Everything else you\'ll find by poking about – and How to Play in your device has the rest.');
    if (!this.S.gift) { this.S.gift = 1; g.addFunds(150, 'A welcome from the town'); }
    g.audio.sfx('welcome'); p.anim.play('celebrate', 1.2);
    p.rec.journal.unshift({ day: g.state.day, text: 'Finished the Welcome Walk – settled in at Brightwater.' });
  }
  skip(p) { const r = this.rec(p); r.off = 1; }
  replay(p) { p.rec.tut = {}; this.game.state.settings.tutorial = true; this.game.toast(p, 'Beginner tips will show in the corner.'); }
  /** Rows for the HUD card (or null). */
  card(p) {
    if (!this.on(p)) return null;
    const s = this.current(p); if (!s) return null;
    const all = this.steps(p), r = this.rec(p), n = all.filter(([k]) => r[k]).length;
    return { title: COOP.includes(s) ? 'Playing together' : `Welcome Walk · ${n + 1}/${all.length}`, head: s[1], text: s[2] };
  }
  // ---------------------------------------------------------------- device tabs
  tabOpen(p, id) {
    return true; // every tab is open from the start: nothing is drip-fed
  }
  tabNew() { return false; }
  seen(id) { if (UNLOCK[id] && this.S.tabsSeen[id] !== undefined) this.S.tabsSeen[id] = 1; }
  // ---------------------------------------------------------------- per frame
  update(dt) {
    this.t -= dt; if (this.t > 0) return; this.t = 0.5;
    const g = this.game, st = g.state, ps = g.players.filter(Boolean);
    for (const p of ps) {
      if (this.on(p)) {
        const r = this.rec(p);
        if (!r.letter && st.flags.readLetter) this.done(p, 'letter');
        if (!r.today && p.menuOpen && g.device.ui[p.slot] && g.device.ui[p.slot].tab === 'today') this.done(p, 'today');
        if (!r.talk && p.dialog && p.dialog.npc) this.done(p, 'talk');
        if (!r.stray && g.pets && g.pets.data && (g.pets.data.owned.length || Object.values(g.pets.data.strays).some((s) => s.trust > 0))) this.done(p, 'stray');
        if (!r.request && p.rec.pin && g.asks && g.asks.data.list.length) this.done(p, 'request');
        if (ps.length > 1) {
          const q = ps.find((o) => o !== p);
          const cur = this.current(p); if (!r.together && cur && cur[0] === 'together' && q && p.loc === q.loc && p.pos.distanceTo(q.pos) < 6) this.done(p, 'together');
        }
      }
      // tabs that have just opened
      for (const id of Object.keys(UNLOCK)) {
        if (this.S.tabsSeen[id] !== undefined || !UNLOCK[id][0](g, p)) continue;
        this.S.tabsSeen[id] = 0;
        const name = (g.device.tabName && g.device.tabName(id)) || id;
        void name; // no 'new in your device' toasts: everything is there to find from the start
      }
    }
    // co-op hello, once per world
    if (ps.length > 1 && !this.S.coop && g.started && (this.coopT = (this.coopT || 0) + 0.5) > 20 && !ps.some((p) => p.dialog || p.menuOpen || p.court || p.carry || p.mode !== 'foot')) { // after the letter, and not in the middle of a match, a carry or a drive
      this.S.coop = 1;
      g.banner(null, '👥 Two of you in Wildborough', 'Money, homes and the town are shared. Each of you has your own pack, skills and friendships.');
    }
  }
  /** Called by emotes when a high five lands. */
  highFive(a, b) { for (const p of [a, b]) if (p && p.rec) this.done(p, 'highfive'); }
}

/** How to Play: short sections for the device. */
export const HELP = [
  ['🎮', 'The basics', 'Walk with [move], look with [look], jump with [jump] (hold it in the air to glide). [act] talks, opens doors and picks things up. [tool] uses what you\'re holding; [swap] changes it. [menu] opens your device.'],
  ['📅', 'A day in Wildborough', 'A day lasts about 24 minutes. Shops open in the morning, residents keep to their routines, and evenings bring concerts and fireflies. The Today tab says what\'s on.'],
  ['💬', 'Residents and friends', 'Say hello every day, bring gifts they like, and help with requests (🧺 over their heads). Friends invite you out, drop in, and remember what you did for them.'],
  ['⭐', 'Town standing', 'Everything you do for Wildborough raises your standing. Each step opens something new – more requests, discounts, grand projects – and the Mayor writes to tell you.'],
  ['🏡', 'Your home', 'Press [down] inside a home and choose Build mode to place furniture. Rooms, wallpaper and floors are in there too. Buy more homes from the estate agent later.'],
  ['🍄', 'Gathering and making', 'Pick up wild finds, fish from the piers, grow things in garden beds, and craft furniture at the craft table from materials you gather.'],
  ['🐾', 'Pets and creatures', 'Strays learn to trust you with daily hellos and treats. Wild creatures can be befriended and given a home in the sanctuary.'],
  ['🧭', 'Finding your way', 'Nobody hands you a list. Talk to people, poke about and write things down: leads, rumours and requests collect in your Journal. Follow one there and the compass points the way, or follow none and simply potter.'],
  ['👥', 'Playing together', 'A second player can join from the title screen with a controller or the second set of keys. The screen splits when you\'re apart. Some requests need you both. Spend time together to grow closer, hop to each other from the map, and look for benches with a heart post.'],
  ['📝', 'Playtesting', 'Spotted something odd or lovely? Settings › Leave a playtest note (F8 on a keyboard) marks the moment. Settings › Copy playtest report gathers your notes to send back.'],
];
