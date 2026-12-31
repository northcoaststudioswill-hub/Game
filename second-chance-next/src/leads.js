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
    { id: 'carbon', night: 'fri', title: 'A CARBON IN VOSS\'S DESK', text: 'Long Night Holdings, received from THE HOUSE ON THE RISE: paper, sixty accounts. And one transferred out, eleven years back: CALLOWAY, J. "Held by the House."' },
    { id: 'iggy', night: 'fri', title: 'IGGY\'S PHOTOGRAPH, 11:46', text: 'Me, going into Halloran Alley a minute before I died. Across the street, under the awning, a man in a grey bowler, looking at his pocket watch. Not at me. At the time.' },
    { id: 'log', night: 'sat', title: 'NELL\'S OLD DISPATCH LOG', text: 'Eleven years back, the night before Josie left: "J. Calloway called for D.C. Not on the board. 11:47 PM." She called for me the night she signed.' },
    { id: 'file', night: 'sat', title: 'THE ALMONER\'S FILE', text: 'In the vestry, a file of names bought by the chapel. Every page has the same watermark: a house on a hill. "Acquired from the House: accounts past due."' },
    { id: 'abernethy', night: 'sun', title: 'MR. ABERNETHY, CLERK OF THE COURT', text: 'The plea deal with my name on it came by hand: a man in a grey hat. "Your signature, counsellor. Better than yours." The judge retired that year to a house nobody could find.' },
    { id: 'visitors', night: 'mon', title: 'THE VISITORS\' BOOK', text: 'In the hall of the house on the Rise: CALLOWAY, J. SIGNED. And under it, in the same hand that writes everything here: CALLOWAY, D. SEE PAGE NINE.' },
    { id: 'dinner', night: 'sun', title: 'TEDDY: THE JUDGE\'S DINNER', text: 'Judge Pell retired the year I was ruined, and at his dinner he toasted "the House, that keeps its books, and keeps its friends". Teddy asked which house. A grey hat walked him to his car.' },
    { id: 'glass', night: 'tue', title: 'DAD\'S GLASS', text: 'On the Lethe\'s back shelf, the glass Otis kept. Folded inside it, eleven years old: "Paid. Both of them. Don\'t tell him. J."' },
    { id: 'plea', night: 'wed', title: 'THE PLEA DEAL', text: 'Nine pages stapled to the Long Night file. My name on the last, in a copperplate I never wrote. On the back, in violet ink: RECEIVED BY HAND. THE HOUSE.' },
    { id: 'docket', night: 'wed', title: 'THE DOCKET', text: 'People v. Calloway, D.: forgery. Withdrawn three weeks later, no motion, no judge. In the margin, in violet: SETTLED. SEE ACCOUNT OF CALLOWAY, J.' },
    { id: 'pell', night: 'wed', title: 'THE JUDGE\'S DOOR', text: 'HON. A. PELL, under thin paint. Under the door, a card eleven years old: WITH THE HOUSE\'S COMPLIMENTS, ON YOUR RETIREMENT.' },
    { id: 'terms', night: 'wed', title: 'PAGE NINE', text: 'In Mrs. Calder\'s book: CALLOWAY, J., in a girl\'s hand, pressing too hard. Under it, in copperplate: CALLOWAY, D. SURETY. The second name is mine.' },
    { id: 'hand', night: 'wed', title: 'MR. TALLY\'S HAND', text: '"I write everybody\'s name, Mr. Calloway. It is the only thing I was ever good at. For what it is worth, I wrote yours very carefully."' },
    { id: 'photo', night: 'wed', title: 'THE JUDGE\'S PHOTOGRAPH', text: 'On Pell\'s desk, in a brass frame: his retirement dinner. Mrs. Calder in pearls at his right hand. At the end of the table, nineteen and next to the soup, Teddy Ashgrove, not drinking.' },
    { id: 'copy', night: 'thu', title: 'JOSIE\'S COPY', text: 'Her carbon of page nine, given the same night. CALLOWAY, J. in her round hand, and on the surety line under it: nothing. When she left the house, there was no second name.' },
    { id: 'struck', night: 'thu', title: 'STRUCK', text: 'Mrs. Calder\'s court: CALLOWAY, D., surety, page nine, struck. One line. The whole hall heard the pen.' }
  ];
  const DEDUCE = [
    { id: 'signed', a: 'mags', b: 'stool', title: 'SHE PAID DAD\'S TAB WITH HER NAME', text: 'Josie signed something on the Lethe\'s bar, the night before she left, and Dad\'s tab was paid in full. Sixteen years old.' },
    { id: 'week', a: 'clip', b: 'mags', title: 'THE SAME WEEK', text: 'She left the week I was suspended. She wasn\'t running from Dad\'s debt. She was paying mine.' },
    { id: 'house', a: 'carbon', b: 'card', title: 'THE HOUSE HOLDS HER', text: 'The chapel buys names; somebody sells them. The House on the Rise holds Josie\'s account, and its man came to tell me it falls due.' },
    { id: 'floors', a: 'tally', b: 'card', title: 'ONE HOUSE, TWO FLOORS', text: 'Tally keeps my account. A collector keeps Josie\'s. Same house. Different floors.' },
    { id: 'called', a: 'log', b: 'mags', title: 'SHE CALLED FOR ME', text: 'The night she signed, she called dispatch looking for me. 11:47. I was out. I was always out.' },
    { id: 'buys', a: 'file', b: 'carbon', title: 'THE CHAPEL BUYS WHAT THE HOUSE SELLS', text: 'Names past due go from the House on the Rise to the Long Night. Mercy is a customer. Somebody else owns the shop.' },
    { id: 'framed', a: 'abernethy', b: 'clip', title: 'THE HOUSE FORGED MY NAME', text: 'The deal that ended me was carried by a man in a grey hat. The same hats that came for Josie\'s account.' },
    { id: 'nine', a: 'visitors', b: 'abernethy', title: 'PAGE NINE', text: 'My forged name wasn\'t only on a plea deal. It\'s in her book. There is always a page nine.' },
    { id: 'judge', a: 'dinner', b: 'abernethy', title: 'THE JUDGE WAS THE HOUSE\'S FRIEND', text: 'The judge who threw out my case toasted the House the night he retired, and then went to live where nobody could find him.' },
    { id: 'cure', a: 'docket', b: 'plea', title: 'THE POISON AND THE CURE', text: 'The House forged the deal that ruined me, then sold my sister the cure. Not two problems. One invoice.' },
    { id: 'surety', a: 'terms', b: 'glass', title: 'SHE PAID, AND I STOOD BEHIND HER', text: 'Josie paid for Dad and for me. They wrote me in as her surety, so when her account fell due and she hadn\'t paid, they collected me. At 11:47.' },
    { id: 'clerk', a: 'hand', b: 'tally', title: 'THE CLERK WROTE IT', text: 'Tally keeps my account because Tally wrote it. The plea deal, page nine, the docket. One hand, the finest in the city.' },
    { id: 'flowers', a: 'pell', b: 'dinner', title: 'THE JUDGE WAS PAID IN COMPLIMENTS', text: 'The House toasted Judge Pell at his dinner and left its card at his door. He let my case die; they let him retire.' },
    { id: 'table', a: 'photo', b: 'dinner', title: 'SHE SAT AT HIS TABLE', text: 'The judge who let my case die didn\'t owe the House a favour. Mrs. Calder sat at his right hand the night he retired, and Teddy watched it from the soup.' },
    { id: 'after', a: 'copy', b: 'terms', title: 'WRITTEN IN AFTER SHE LEFT', text: 'Her copy has no surety. The book has me. Somebody added my name after she\'d gone home, and the House gives copies the same night.' },
    { id: 'waiting', a: 'iggy', b: 'card', title: 'HE WAS WAITING FOR THE TIME', text: 'The grey man\'s card said the account fell due at midnight. One of them stood across from the alley at 11:46 with a watch. They knew when I would die before I did.' },
    { id: 'both', a: 'glass', b: 'stool', title: 'SHE PAID FOR BOTH OF US', text: 'Dad\'s tab and my charges. Sixteen years old, and she paid for both, and told Otis never to tell me.' }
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
  // where the case still has something waiting to be found tonight: one entry per lead, by area (for the map)
  SC.bigCase.spots = () => SPOTS.filter(sp => !has('bc_' + sp.id) && !(SC.prologue && SC.prologue.on) && sp.when()).map(sp => sp.area);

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
  SC.SPECS.abernethy = Object.assign({}, SC.SPECS.clerk, { civ: true, face: 'gen:d9c2a4:old:e8e8e8', hat: null, book: false, h: 0.98, pal: Object.assign({}, SC.SPECS.clerk.pal, { skin: 0xd9c2a4, top: 0x4a4a52, trim: 0x2a2a30, hair: 0xe8e8e8, wrap: 0x4a4a52 }) });
  U.SPEAK.abernethy = { name: 'MR. ABERNETHY', kind: 'abernethy', bg: 0x2a2a30, cls: '' };
  U.CAST.push(['abernethy', () => 'Mr. Abernethy. Clerk of the court for forty years. He stamped my first file and my last.']);
  SPOTS.push(
    { id: 'log', area: 'canal', x: -14.4, y: 0, z: 6.6, label: 'READ', when: () => night() === 'sat' || night() === 'sun', lines: [
      { who: 'cap', text: 'Under the stall\'s counter, in a crate of old Kestrel paperwork Nell never throws away: a dispatch log, eleven years old, her handwriting at twenty.' },
      { who: 'cap', text: '*FRI. J. CALLOWAY CALLED FOR D.C. NOT ON THE BOARD. 11:47 PM.*' },
      { who: 'hero', face: 'hurt', text: 'Eleven forty-seven. She called for me the night she signed, and I was out. I\'m always out.' }] },
    { id: 'file', area: 'chapel', x: 14.2, y: 6, z: -0.8, label: 'READ', when: () => night() === 'sat' && F().opened, lines: [
      { who: 'cap', text: 'A box file on the Almoner\'s shelf, ACCOUNTS ACQUIRED. Every page is watermarked with the same small drawing: a house on a hill.' },
      { who: 'cap', text: '*ACQUIRED FROM THE HOUSE: ACCOUNTS PAST DUE. TERMS AS AGREED.*' },
      { who: 'hero', text: 'Mercy doesn\'t make the paper. She buys it. Somebody up a hill is selling.' }] },
    { id: 'abernethy', area: 'diner', x: -4.0, y: 0.27, z: 2.4, label: 'TALK', when: () => night() === 'sun', person: ['abernethy', 0], lines: [
      { who: 'abernethy', text: 'Counsellor Calloway. Don\'t look at me like that. I stamped your first file. I\'ll call you what I like.' },
      { who: 'abernethy', text: 'The plea deal with your name on it didn\'t come through the court. It came by hand. A man in a grey hat, polite as a hymn.' },
      { who: 'abernethy', text: 'Your signature on it was better than yours. I said so, to the judge. He retired that year. To a house nobody could ever find the road to.', choices: [
        { label: '"You knew it was forged and you said nothing?"', tone: 'straight', lines: [{ who: 'abernethy', face: 'hurt', text: 'I said it once. Then a man in a grey hat came to my door, and I remembered I had grandchildren.' }] },
        { label: '"Forty years of stamping things. You ever stamp a confession?"', tone: 'smart', lines: [{ who: 'abernethy', face: 'smirk', text: 'Only yours, counsellor. And it wasn\'t yours.' }] }] }] },
    { id: 'visitors', area: 'house', x: 1.6, y: 0, z: 4.4, label: 'READ', when: () => night() === 'mon', lines: [
      { who: 'cap', text: 'On a table in the hall, a visitors\' book bound in black, open, a pen laid across it. The names go back further than the city does.' },
      { who: 'cap', text: '*CALLOWAY, J. SIGNED.* And under it, in the same hand that writes everything in this house: *CALLOWAY, D. SEE PAGE NINE.*' },
      { who: 'hero', face: 'shock', text: 'Page nine. It\'s always page nine.' }] },
    { id: 'glass', area: 'block', x: -18.6, y: 0, z: 29.0, label: 'LOOK', when: () => night() === 'tue', lines: [
      { who: 'cap', text: 'On the back shelf, behind the good whiskey, one glass on its own with a beer mat over it. Dad\'s. Otis kept it eleven years.' },
      { who: 'cap', text: 'Folded inside, a slip of paper in Josie\'s hand: *Paid. Both of them. Don\'t tell him. J.*' },
      { who: 'hero', face: 'hurt', text: 'Both of them. Dad\'s tab, and me.' }] });
  // a person to talk to, standing (or sitting) where the lead is
  function spotPerson(s) { const m = SC.makeHumanoid(s.person[0]); W.areaRoot.add(m.group); m.group.position.set(s.x, s.y, s.z); m.group.rotation.y = s.person[1];
    W.dyn.push((t, dt) => { const on = !(SC.prologue && SC.prologue.on) && s.when(); m.group.visible = on; if (!on) return; m.anim.apply(SC.habit(s.person[0], SC.pose.seated ? SC.pose.seated(t) : SC.pose.idle(t), t, false), 6, Math.max(dt, 0.0001)); }); }
  SC.leads = function (area) {
    if (!ST() || !ST().flags) return; addQuestions();
    SPOTS.filter(s => s.area === area).forEach(s => {
      if (s.person) spotPerson(s);
      W.addInteract({ id: 'bc_' + s.id, x: s.x, y: s.y, z: s.z, r: 1.9, label: s.label, marker: 'clue', mh: 1.0, minor: true,
        when: () => !(SC.prologue && SC.prologue.on) && (s.person ? s.when() : !has('bc_' + s.id) && s.when()), act: () => U.say(s.lines, () => SC.bigCase.learn(s.id)) });
    });
  };

  /* ---------- its page ---------- */
  SC.bigCase.page = function () {
    const c = SC.bigCase(); if (!c.found.length) return '';
    return '<div class="job main"><h4>THE CASE: CALLOWAY, J.</h4><small>Who is stealing souls in this city, and what Josie signed</small><ul>' +
      c.found.map(l => '<li class="done"><b>' + l.title + '.</b> ' + l.text + '</li>').join('') +
      c.know.map(d => '<li class="now"><b>' + d.title + '.</b> ' + d.text + '</li>').join('') +
      (c.found.length < c.total ? '<li class="note">' + (c.total - c.found.length) + ' more to find, over the week. Ask people who knew her; read what people keep.</li>' : '') + '</ul></div>';
  };

  /* ---------- each night ends on a turn in the case, the way a chapter does ---------- */
  const hook = lines => () => ({ same: true, pad: 1.2, lines });
  if (SC.cineAppend) {
    SC.cineAppend('fri.end', hook([
      ['vo', 'The card said Josie\'s account fell due at midnight. It was a quarter past one.'],
      ['vo', 'Nobody had told me what happens to an account after it falls due. I had a feeling I was about to find out the expensive way.'],
      ['vo', 'There was a clipping with my name on it pinned behind her photographs. She\'d kept it eleven years. I\'d spent eleven years trying to forget it.', () => has('bc_clip')]]));
    SC.cineAppend('sat.end', hook([
      ['vo', 'Sixty-one names on that list. The last one in Josie\'s own handwriting.'],
      ['vo', 'People don\'t write their own name on a list like that. Not unless they want somebody to find it.'],
      ['vo', 'And eleven years ago, at 11:47, she called dispatch looking for me. I died at 11:47. I don\'t believe in coincidences. I believe in clocks.', () => has('bc_log')]]));
    SC.cineAppend('sun.end', hook([
      ['vo', 'Josie walked away into the mist like she\'d been doing it all her life. She had. She\'d been doing it all of mine.'],
      ['vo', 'Abernethy said the judge retired to a house nobody could find the road to. On Monday, somebody sent me the road.', () => has('bc_abernethy')]]));
    SC.cineAppend('mon.end', hook([
      ['vo', 'On the way out I passed the visitors\' book. My sister\'s name, signed. Under it, mine, in a hand that wasn\'t mine. See page nine.', () => has('bc_visitors')],
      ['vo', 'I didn\'t turn the page. Some books you don\'t read. You wait for them to read you.']]));
    SC.cineAppend('tue.end', hook([
      ['vo', 'Tomorrow, the second name. I asked her whose. She said I\'d know it when I saw it.'],
      ['vo', 'In this city, that\'s never good news. In my experience, it\'s never anybody else\'s.']]));
  }
})();
