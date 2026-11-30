'use strict';
/* SECOND CHANCE - the big case: CALLOWAY, J. One case runs under the whole week: who is stealing souls in this city,
   and what Josie signed eleven years ago. Each night Dez works it alongside the night's main story, with leads in the
   places and people that are already there: a question for Tally or Mags, something to look at, a paper to read. Every
   lead found goes on the case's own page in the notebook (CASES), and two leads that belong together make a
   conclusion. Read in order, the conclusions walk toward what the story notes keep for later: the deal that ended
   Dez's career and the one Josie made to save him are written in the same book.
   Leads are flags in the night's own save (bc_<id>); the prologue's two are set when it ends. */
(function () {
  const W = SC.world, U = SC.ui, pl = SC.player;
  const ST = () => SC.story, F = () => (ST() && ST().flags ? ST().flags() : {}), save = () => { if (ST() && ST().saveNow) ST().saveNow(); };
  const has = k => !!F()[k], set = k => { F()[k] = 1; save(); };
  const night = () => (ST() && ST().night ? ST().night() : 'fri');

  /* ---------- what the case knows ---------- */
  const LEADS = SC.LEADS = [
    { id: 'card', night: 'pro', title: 'THE GREY MAN\'S CARD', text: 'THE ACCOUNT OF J. CALLOWAY. FALLS DUE FRIDAY, MIDNIGHT. WITH THE HOUSE\'S COMPLIMENTS.' },
    { id: 'ticket', night: 'pro', title: 'THE SOUP TICKET', text: 'Long Night Chapel, one bowl. A list of names on the back, the last one J. CALLOWAY.' },
    { id: 'tally', night: 'fri', title: 'TALLY: CLERKS AND COLLECTORS', text: 'The man in the grey bowler isn\'t Tally\'s. "I am a clerk. He is a collector. We work for the same house, on different floors."' },
    { id: 'mags', night: 'fri', title: 'MAGS: THE NIGHT BEFORE SHE LEFT', text: 'Josie came into the Lethe alone, with a man in a grey hat, and signed something on the bar. Otis wiped the bar after like it was bleeding.' },
    { id: 'stool', night: 'fri', title: 'DAD\'S STOOL', text: 'Under the third stool from the end, tacked to the wood: Dad\'s tab, eleven years old. $1,140. Across it in red: PAID IN FULL. J.C.' },
    { id: 'clip', night: 'fri', title: 'THE CLIPPING', text: 'Pinned behind Josie\'s photo wall, yellow: ASST. D.A. CALLOWAY SUSPENDED. FORGED PLEA DEAL ALLEGED. The date is the week she left.' },
    { id: 'carbon', night: 'fri', title: 'A CARBON IN VOSS\'S DESK', text: 'Long Night Holdings, received from THE HOUSE ON THE RISE: paper, sixty accounts. And one transferred out, eleven years back: CALLOWAY, J. "Held by the House."' }
  ];
  const DEDUCE = [
    { id: 'signed', a: 'mags', b: 'stool', title: 'SHE PAID DAD\'S TAB WITH HER NAME', text: 'Josie signed something on the Lethe\'s bar, the night before she left, and Dad\'s tab was paid in full. Sixteen years old.' },
    { id: 'week', a: 'clip', b: 'mags', title: 'THE SAME WEEK', text: 'She left the week I was suspended. She wasn\'t running from Dad\'s debt. She was paying mine.' },
    { id: 'house', a: 'carbon', b: 'card', title: 'THE HOUSE HOLDS HER', text: 'The chapel buys names; somebody sells them. The House on the Rise holds Josie\'s account, and its man came to tell me it falls due.' },
    { id: 'floors', a: 'tally', b: 'card', title: 'ONE HOUSE, TWO FLOORS', text: 'Tally keeps my account. A collector keeps Josie\'s. Same house. Different floors.' }
  ];
  SC.bigCase = function () {
    const found = LEADS.filter(l => has('bc_' + l.id)), know = DEDUCE.filter(d => has('bc_' + d.a) && has('bc_' + d.b));
    return { found, know, total: LEADS.length };
  };
  SC.bigCase.learn = function (id) {
    if (has('bc_' + id)) return; set('bc_' + id); const l = LEADS.find(q => q.id === id); SC.audio.sfx('clue');
    const before = DEDUCE.filter(d => has('bc_' + d.a) && has('bc_' + d.b) && (d.a === id || d.b === id));
    setTimeout(() => { U.toast('THE CASE: *' + (l ? l.title : id) + '*', 2.6); if (before.length) setTimeout(() => U.toast('IT FITS: *' + before[0].title + '*', 3.2), 2900); }, 300);
  };

  /* ---------- the questions, added to the people who already have them ---------- */
  function addQuestions() {
    const s = ST(); if (!s || !s.ask || s.ask.done) return; s.ask.done = true;
    if (s.ask.clerk) s.ask.clerk.push({ id: 'bc_grey', label: '"A man in a grey bowler gave me a card about Josie. Is he yours?"', when: () => has('bc_card'), lines: [
      { who: 'clerk', text: 'Mine? No. I am a clerk, Mr. Calloway. He is a collector. We work for the same house, on different floors.' },
      { who: 'hero', text: 'What house?' },
      { who: 'clerk', text: 'The one that lends. Everybody in this city has borrowed from it at least once. Most of them don\'t remember signing.' }],
      fn: () => SC.bigCase.learn('tally') });
    if (s.ask.mags) s.ask.mags.push({ id: 'bc_week', label: '"Mags. Eleven years ago, the week Dad died. What do you remember?"', when: () => has('bc_card') || F().intro, lines: [
      { who: 'mags', face: 'hurt', text: 'I remember you stopped coming in with that briefcase of yours. The one with the brass corners.' },
      { who: 'mags', text: 'And I remember Josie. The night before she went. She came in alone, with a man in a grey hat, and she signed something on the bar.' },
      { who: 'mags', face: 'hurt', text: 'Otis wiped the bar after, like it was bleeding. Never said a word. He wouldn\'t look at me for a month.' }],
      fn: () => SC.bigCase.learn('mags') });
  }

  SC.bigCase.addQuestions = addQuestions;

  /* ---------- the things to find, in places that are already there ---------- */
  const SPOTS = [
    { id: 'stool', area: 'block', x: -9.2, y: 0, z: 28.9, label: 'LOOK', when: () => F().intro && night() === 'fri', lines: [
      { who: 'cap', text: 'Third stool from the end. The leather is split where twenty years of one man sat. Underneath, tacked to the wood with a carpet nail: a bar tab.' },
      { who: 'cap', text: '*R. CALLOWAY. $1,140.* Eleven years old. And across it, in red ink, in a hand Dez knows from birthday cards: *PAID IN FULL. J.C.*' },
      { who: 'hero', face: 'hurt', text: 'Eleven hundred dollars. She was sixteen. Where does a sixteen-year-old get eleven hundred dollars?' }] },
    { id: 'clip', area: 'block', x: 29.6, y: 7.6, z: -27.6, label: 'LOOK', when: () => night() === 'fri', lines: [
      { who: 'cap', text: 'Behind the photographs, where she\'d see it every time she took one down: a newspaper clipping gone the colour of tea.' },
      { who: 'cap', text: '*ASST. D.A. CALLOWAY SUSPENDED. FORGED PLEA DEAL ALLEGED. "I never signed it," says prosecutor.*' },
      { who: 'hero', text: 'I never did. Nobody believed me. Apparently somebody did.' }] },
    { id: 'carbon', area: 'block', x: -28.6, y: 4, z: -7.0, label: 'READ', when: () => F().ledger && night() === 'fri', lines: [
      { who: 'cap', text: 'In the drawer under the ledger, a carbon copy, blue and smudged: *LONG NIGHT HOLDINGS. RECEIVED FROM THE HOUSE ON THE RISE: PAPER, SIXTY ACCOUNTS.*' },
      { who: 'cap', text: 'And at the bottom, a line on its own, eleven years old: *TRANSFERRED OUT: CALLOWAY, J. HELD BY THE HOUSE.*' },
      { who: 'hero', face: 'angry', text: 'Held. Like a coat at a cloakroom. Like a hostage.' }] }
  ];
  SC.leads = function (area) {
    if (!ST() || !ST().flags) return; addQuestions();
    SPOTS.filter(s => s.area === area).forEach(s => {
      W.addInteract({ id: 'bc_' + s.id, x: s.x, y: s.y, z: s.z, r: 1.9, label: s.label, marker: 'clue', mh: 1.0,
        when: () => !(SC.prologue && SC.prologue.on) && !has('bc_' + s.id) && s.when(), act: () => U.say(s.lines, () => SC.bigCase.learn(s.id)) });
    });
  };

  /* ---------- its page ---------- */
  SC.bigCase.page = function () {
    const c = SC.bigCase(); if (!c.found.length) return '';
    return '<div class="job main"><h4>THE CASE: CALLOWAY, J.</h4><small>Who is stealing souls in this city, and what Josie signed</small><ul>' +
      c.found.map(l => '<li class="done"><b>' + l.title + '.</b> ' + l.text + '</li>').join('') +
      c.know.map(d => '<li class="now"><b>' + d.title + '.</b> ' + d.text + '</li>').join('') +
      (c.found.length < c.total ? '<li class="note">' + (c.total - c.found.length) + ' more to find. Ask people who knew her. Look where she lived. Read what Voss kept.</li>' : '') + '</ul></div>';
  };
})();
