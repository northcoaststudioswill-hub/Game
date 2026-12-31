'use strict';
/* SECOND CHANCE - the weekend: Saturday and Sunday on Canal Street, the nights after Friday (story.js). Chapters 5 to 9.
   Played in areas, one at a time: a dawn on the Meridian roof, Canal Street, the market under the arches with Bell Lane
   behind it, and the Long Night Chapel with its crypt. Fewer fights than Part One and more of the city: a delivery, a
   door that wants a word, a boy to follow without being seen, people with something to ask, and one fight at the end.
   Sunday follows on the same streets, with the rain stopped and a mist on the water, and an extra room: the Owl Diner.
   Three jobs, any order (the lock, the bridge, a note signed J.), then the loading at Lock 4, the Almoner with the
   book, Mother Mercy, and Mr. Tally come to collect.
   It runs instead of story.js when the game boots into Part Two (main.js), and offers the same few calls to the rest. */
(function () {
  const G = SC.gfx, W = SC.world, U = SC.ui, P = SC.pose, pl = SC.player, cam = SC.cam, FX = G.fx, PI = Math.PI;
  const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const S = SC.story2 = { people: [], goal: null, enc: null, time: 0, cp: { area: 'canal', at: 'cross' }, caseLabel: 'NOTES', boardName: 'NOTEBOOK', music: null };
  const SAVE = 'second-chance-p2-v1', ONE = 'second-chance-save-v2', timers = [];
  let F = {}, clerk = null, tommy = null;
  const after = (t, fn) => timers.push({ t, fn });
  function run(steps) { let i = 0; const next = () => { if (i >= steps.length) return; const s = steps[i++]; if (typeof s === 'number') after(s, next); else s(next); }; next(); }

  /* ---------- saving ---------- */
  // for cases.js: the night's flags and its save
  S.flags = () => F; S.saveNow = () => save();
  // a finished night, its end card closed (KEEP WALKING, TITLE, or the game shut on it): the pause menu offers the next one
  S.nextNight = () => {
    if (S.scene || S.enc || S.trial && S.trial.on || F.f_done) return null;
    if (F.thursday) return F.u_verdict && !F.finale ? { label: 'ON TO FRIDAY', go: () => S.startFinale() } : null;
    if (F.wednesday) return F.w_josie ? { label: 'ON TO THURSDAY', go: () => S.startThursday() } : null;
    if (F.tuesday) return F.t_close ? { label: 'ON TO WEDNESDAY', go: () => S.startWednesday() } : null;
    if (F.monday) return F.m_deal ? { label: 'ON TO TUESDAY', go: () => S.startTuesday() } : null;
    if (F.sunday) return F.ending ? { label: 'ON TO MONDAY', go: () => S.startMonday() } : null;
    return F.debrief ? { label: 'ON TO SUNDAY', go: () => sunday() } : null;
  };
  /* who Dez has spoken with, for the notebook's WHO'S WHO page */
  S.met = who => { if (!F['spk_' + who]) { F['spk_' + who] = 1; save(); } };
  S.known = () => { const k = {}; ['nell', 'clerk', 'otis', 'josie', 'voss', 'mags'].forEach(w => { k[w] = 1; }); if (F.word) k.ida = 1; if (F.inside) k.cole = 1; if (F.opened) k.almoner = 1; if (F.rosa_met) k.rosa = 1; if (F.monday || F.tuesday) ['mercy', 'almoner', 'ida', 'cole'].forEach(w => { k[w] = 1; }); if (F.tuesday) k.holloway = 1; if (F.wednesday) k.abernethy = 1; Object.keys(F).forEach(f => { if (f.slice(0, 4) === 'spk_') k[f.slice(4)] = 1; }); return k; };
  function save() { if (S.noSave || SC.state !== 'play') return; SC.keep(SAVE, { v: 1, cp: S.cp, flags: F, path: pl.path, rank: pl.rank, echoes: pl.echoes, time: S.time, stats: pl.stats, scrip: pl.scrip, up: SC.up, diff: SC.settings.diff }); }
  function read(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } }
  S.save = save;
  S.hasSave = () => { const d = read(SAVE); return !!(d && d.v === 1 && d.flags && d.flags.arrived); };
  S.addScrip = function (n) { pl.scrip += n; };
  const TIPS = {
    counter: 'NOW! HIT *ATTACK* WHILE TIME IS SLOW TO *COUNTER*.', drum: 'LAMP OIL. HIT THE DRUM AND GET CLEAR.',
    throw: 'HOLLOW ON THE GROUND. *INTERACT* TO PICK IT UP.', aim: 'TURN TO AIM. *ATTACK* TO THROW: INTO THE OTHERS, A WALL, OR A DRUM.', climb: 'UP THE LADDER. *INTERACT* AT THE TOP TO COME DOWN.'
  };
  S.tip = function (id) { if (F['tip_' + id] || !TIPS[id]) return; F['tip_' + id] = 1; U.toast(TIPS[id], 4); };

  /* ---------- who speaks ---------- */
  Object.assign(U.SPEAK, {
    holloway: { name: 'MRS. CALDER', kind: 'holloway', bg: 0x1a1420, cls: 'dark' },
    usher: { name: 'USHER', kind: 'usher', bg: 0x2a2a30, cls: 'dark' }, cole: { name: 'BROTHER COLE', kind: 'cole', bg: 0x2a2a30, cls: 'dark' },
    almoner: { name: 'THE ALMONER', kind: 'almoner', bg: 0x15151f, cls: 'dark' }, tommy: { name: 'TOMMY ROURKE', kind: 'tommy', bg: 0x4a4638, cls: '' },
    rosa: { name: 'ROSA FELD', kind: 'rosa', bg: 0x3a3048, cls: '' }, ida: { name: 'IDA KRUPA', kind: 'ida', bg: 0x4a3a2a, cls: '' },
    joe: { name: 'JOE', kind: 'vendor', bg: 0x3a2a1c, cls: '' },
    hask: { name: 'WALT HASK', kind: 'hask', bg: 0x3c4a3a, cls: '' }, pruitt: { name: 'LEN PRUITT', kind: 'pruitt', bg: 0x2f3a4a, cls: '' },
    dot: { name: 'DOT', kind: 'dot', bg: 0x4a5656, cls: '' }, nicky: { name: 'NICKY LARK', kind: 'pickpocket', bg: 0x5a4632, cls: '' }, abe: { name: 'ABE FELD', kind: 'abe', bg: 0x4a4440, cls: '' }, davey: { name: 'DAVEY HASK', kind: 'davey', bg: 0x4a4638, cls: '' }
  });

  /* ---------- the notebook: jobs, and the things Dez knows ---------- */
  const CLUES = [
    { id: 'parcel', title: 'THE PARCEL', text: 'For the Almoner, Long Night Chapel. By hand, after the hymn. Booked by "J."' },
    { id: 'tally', title: 'TALLY WANTS HER BOOK', text: 'Mercy keeps a ledger. Sixty souls against Sunday. Tally wants it by midnight, and won\'t say what happens to them.' },
    { id: 'word', title: 'THE WORD', text: '"One more for the long night." It opens the vestry door.' },
    { id: 'hats', title: 'THEY KEEP YOUR HAT', text: 'A shelf of hats in the vestry, a name in every band. Whoever wore them in didn\'t wear them out.' },
    { id: 'note', title: 'JOSIE\'S NOTE', text: '"The crypt. Count them. Then get out. Don\'t look for me." Signed J.' },
    { id: 'crates', title: 'SIXTY CRATES', text: 'Pine, new, under the chapel. Air holes in the lids. You don\'t drill air holes for soup.' },
    { id: 'order', title: 'THE SHIPPING ORDER', text: 'Sixty, perishable. Barge SHEPHERD from Lock 4, Sunday at 11. The lift bridge up at 11:20, "by arrangement."' },
    { id: 'list', title: 'THE LIST', text: 'Sixty names, typed. Abraham Feld. Thomas Rourke. And the last one written in by hand: J. Calloway.' },
    { id: 'rosa', title: 'ROSA\'S ABE', text: 'Abe Feld went in for soup two weeks ago and came out not knowing his wife.' },
    { id: 'bridge', title: 'THE BRIDGE MAN', text: 'The man who works the lift bridge gets an envelope every night instead of soup.' },
    // Sunday
    { id: 'davey', title: 'D. HASK', text: 'Twenty-second on the list, typed: DAVID HASK. The lock-keeper\'s boy.' },
    { id: 'envelopes', title: 'THE ENVELOPES', text: 'In the bridge cabin, a drawer of brown envelopes from Long Night Holdings. On the top one, in pencil: 11:20. WITH THANKS.' },
    { id: 'deed', title: 'THE BOOK IS A DEED', text: 'Josie: everyone who signs Mercy\'s book at the door signs themselves over. Whoever holds it holds them. Burn it, and they belong to nobody.' },
    { id: 'loading', title: 'THE LOADING', text: 'Ten-fifty, Lock 4. The Almoner reads the names and carries the book. Josie will be in the line.' },
    { id: 'watched', title: 'MEN IN GREY BOWLERS', text: 'A kid in the market, Nicky Lark: men in grey coats and bowlers pay a dollar a night to watch the street for a courier in a scarf.' },
    { id: 'card', title: 'THE CARD', text: '"No. 1, The Rise. Midnight. Bring nothing." Engraved on cream card, no stamp. There is no Rise in this city.', monday: true },
    { id: 'first', title: 'THE FIRST NAME', text: 'GREER, OTIS. The Lethe, Ferry Street. On the house. One name a night, for Mrs. Calder, who holds the pen.', monday: true },
    { id: 'ghost', title: 'THE MAN AT THE END OF THE BAR', text: 'Dead since the flood of thirty-eight. Otis pours him one every night. Drink it and you go somewhere quieter, and nobody writes you down.', monday: true },
    { id: 'tab', title: 'ON THE HOUSE', text: 'Otis\'s tab book: thirty years of the newly dead, one drink each. None of them are in Mrs. Calder\'s book.', monday: true }
  ];
  const SAT_CLUES = 10;
  S.CLUES = CLUES.length;
  function know(id) { if (F['c_' + id]) return; F['c_' + id] = 1; pl.echoes = CLUES.filter(c => F['c_' + c.id]).length; SC.audio.sfx('clue');
    if (F.notebook) U.toast('IN THE NOTEBOOK: *' + CLUES.find(c => c.id === id).title + '*', 2.6);
    // what Dez knows sharpens the mark, as it did on Friday night
    if (pl.echoes >= 4 && pl.rank < 2) { pl.rank = 2; after(3, () => { U.toast('FOUR THINGS KNOWN. THE MARK BITES DEEPER: *' + (pl.path ? SC.PATHS[pl.path].power : 'YOUR POWER') + ' II*', 4); SC.audio.sfx('path'); }); }
    save(); boardTip(); }
  const JOBS = [
    { id: 'book', main: true, title: 'MERCY\'S BOOK', who: 'Mr. Tally wants it by midnight', start: () => F.sunday && !F.monday, steps: [
      ['josie_note', 'Keep the Shepherd in the cut: the lock, or the bridge.'], ['josie_done', 'A note signed J.: the Owl Diner, the back booth.'], ['book', 'Lock 4, ten-fifty: the loading. Take the book.'],
      ['e_lock', 'Hold the bank.'], ['mercy', 'Mother Mercy.'], ['ending', 'Decide what the book is for.']] },
    { id: 'lock', title: 'THE LOCK', who: 'Walt Hask, at the Owl Diner', start: () => F.sunday && !F.monday, steps: [['hask_met', 'Find Hask. He hasn\'t left the Owl Diner since six.'], ['hask_ok', 'Give him a reason.'],
      ['key', 'The paddle key, on the hook behind the lockhouse door.'], ['hask_done', 'Wind the paddles at Lock 4 and run the pound down.']] },
    { id: 'bridge', title: 'THE BRIDGE', who: 'The man who works the lift bridge', start: () => F.sunday && !F.monday, steps: [['pruitt_met', 'Find the bridge man. He eats at the Owl Diner.'], ['proof', 'Find proof of the arrangement.'], ['pruitt_done', 'Tell him the bridge stays down.']] },
    { id: 'hand', main: true, title: 'BY HAND', who: 'A parcel booked by "J."', start: () => !F.sunday, steps: [
      ['met_nell', 'Collect the parcel from Nell, at the coffee stall under the el.'], ['knocked', 'Find the way in: the vestry door, round the side in Bell Lane.'],
      ['word', 'Learn the word that opens it.'], ['inside', 'Say it to Brother Cole.'], ['opened', 'Deliver the parcel.'],
      ['counted', 'The crypt: count them.'], ['list', 'Find out who the sixty are.'], ['e_crypt', 'Get out of the crypt.'], ['debrief', 'Tell Nell.']] },
    { id: 'hat', title: 'ABE\'S HAT', who: 'Rosa Feld, in the soup line', start: () => F.rosa_met && (!F.sunday || F.rosa_done), steps: [['hat', 'Find Abe\'s grey homburg inside the chapel.'], ['rosa_done', 'Bring it back to Rosa.']] },
    { id: 'tommy', title: 'THE ROURKE BOY', who: 'Mags\'s nephew, at the bakery', start: () => F.list && (!F.sunday || F.tommy_done), steps: [['tommy_done', 'Talk Tommy into going home. He\'ll want proof.']] },
    { id: 'side', title: 'ON THE SIDE', who: 'If you want them', later: false, start: () => F.wager_seen || F.gang_seen || F.pick_seen, get steps() { return [
      ['wager_3', () => 'Mr. Tally\'s wagers, at the marks: ' + [1, 2, 3].filter(i => F['wager_' + i]).length + ' of 3 won.'],
      ['gang_done', 'The gang holding Bell Lane.'], ['pick_done', () => F.pick_seen ? 'The kid who lifted my scrip in the market.' : 'Mind your pockets in the market.']]
      .concat(F.monday ? [['wager_4', 'Monday\'s wager: The Adjustment, at the mark on Canal Street.']] : []).concat(F.tuesday ? [['wager_5', 'Tuesday\'s wager: Last Orders, at the mark on the ferry landing.']] : []); } },
    { id: 'notices', title: 'FINAL NOTICES', who: 'Grey cards on three doors on Canal Street', start: () => F.c_card, steps: [
      ['m_notices', () => 'Take them down: the Owl Diner, the bridge cabin, the lockhouse. ' + NOTICES.filter(n => F['mn_' + n.id]).length + ' of 3.'], ['m_notices_done', 'Take them to Nell.']] },
    { id: 'ames', title: 'THE MAN AT THE END OF THE BAR', who: 'He can\'t remember his name', start: () => F.c_ghost, steps: [
      ['t_name', () => F.otis === 'taken' && !F.t_name ? 'He went out with the rain. Too late now.' : 'His name is on the flood board, at the end of the ferry landing.'],
      ['t_ames', () => F.otis === 'taken' && !F.t_ames ? 'Too late now.' : 'Tell him.']] },
    { id: 'house', main: true, title: 'ON THE HOUSE', who: 'Tuesday', start: () => F.tuesday, steps: [['t_otis', 'The Lethe. Otis is behind the bar.'], ['c_ghost', 'The man at the end of the bar.'], ['c_tab', 'Whatever Otis keeps under the counter.'], ['t_confess', 'Put it to Otis.'], ['t_close', 'Closing time.']] },
    { id: 'page9', main: true, title: 'PAGE NINE', who: 'Wednesday', start: () => F.wednesday, steps: [['w_aber', 'The night desk: Mr. Abernethy.'], ['w_office', 'My old office, up the stairs.'], ['w_gate', 'The records room.'], ['w_file', 'The plea deal with my name on it.'], ['w_docket', 'The docket.'], ['w_fight', 'They came for the file.'], ['w_terms', 'Mrs. Calder: page nine.'], ['w_josie', 'Josie, on the lift bridge.']] },
    { id: 'hercourt', main: true, title: 'HER COURT', who: 'Thursday', start: () => F.thursday, steps: [['u_nell', 'Nell, and the dispatch log.'], ['u_josie', 'Josie, and what she kept.'], ['u_court', 'Midnight: the Hall of Justice.'], ['u_t1', 'The plea deal.'], ['u_t2', 'The charges.'], ['u_t3', 'The night she signed.'], ['u_t4', 'Her copy.'], ['u_t5', 'The hand.'], ['u_verdict', 'The verdict.']] },
    { id: 'oneweek', main: true, title: 'ONE WEEK', who: 'Friday', start: () => F.finale, steps: [['f_lethe', 'The Lethe.'], ['f_hearing', 'Halloran Alley, 11:47.'], ['f_ruled', 'The settlement.'], ['f_fight', 'The arithmetic.'], ['f_end', 'Settle.']] },
    { id: 'account', main: true, title: 'THE ACCOUNT', who: 'Monday', start: () => F.monday, steps: [['m_nell', 'Nell\'s stall, at dusk.'], ['m_grey', 'The men in grey.'], ['c_card', 'The card one of them dropped.'], ['midnight', 'Wait for midnight.'],
      ['v_hill', 'The Rise: the west end of Canal Street, where there was only brick.'], ['m_patrol', 'The gate on the second landing.'], ['m_door', 'The house at the top.'], ['m_met', 'Up the stairs: whoever holds the pen.'], ['m_deal', 'Her terms.']] },
    { id: 'employer', title: 'WHO DOES TALLY WORK FOR?', who: 'What the street says', start: () => SC.rumoursKnown(F).length > 0,
      get steps() { const n = SC.rumoursKnown(F).length; return SC.rumoursKnown(F).map(r => ['rum_' + r.id, '\u201c' + r.note + '\u201d', 'note']).concat([['tally_put', F.sunday ? (n >= 3 ? 'Put it to his face, at a mark: ASK TALLY.' : 'Hear more of it (' + n + ' of 7). Three will do.') : 'Hear more of it, then put it to his face. On Sunday.']]); } },
    { id: 'iou', title: 'TALLY\'S IOUS', who: 'The dead leave them lying around', start: () => F.met_nell, steps: [['iou_all', () => 'Find them: ' + S.IOUS.filter((q, j) => F['iou_' + j]).length + ' of ' + S.IOUS.length + '.']] },
    { id: 'sunday', title: 'SUNDAY', who: 'Next', later: true, start: () => F.debrief && !F.sunday, steps: [['x_hask', 'The lock-keeper, Hask. Nell owes him a visit.'], ['x_bridge', 'The man on the lift bridge.'], ['x_book', 'Mercy\'s book.']] }
  ];
  S.boardReady = () => !!F.notebook;
  S.openBoard = function (tab, back) {
    S.nbBack = back;
    pl.vel.set(0, 0, 0); tab = tab || S.nbTab || 'jobs'; S.nbTab = tab;
    let body = '';
    if (tab === 'jobs') {
      JOBS.forEach(j => { if (!j.start()) return; let now = false;
        const li = j.steps.map(st => { const note = st[2] === 'note', done = !note && !!F[st[0]], cur = !note && !done && !now && !j.later; if (cur) now = true; const txt = typeof st[1] === 'function' ? st[1]() : st[1];
          return '<li class="' + (note ? 'note' : done ? 'done' : cur ? 'now' : '') + '">' + txt + '</li>'; }).join('');
        body += '<div class="job' + (j.main ? ' main' : '') + (j.later ? ' later' : '') + '"><h4>' + j.title + '</h4><small>' + j.who + '</small><ul>' + li + '</ul></div>'; });
    } else { openCase(back); return; }
    U.openMenu('<div class="card nb"><h2>DEZ CALLOWAY &middot; NOTEBOOK</h2><div class="tabs"><div class="mbtn s' + (tab === 'jobs' ? ' on' : '') + '" data-go="tj">JOBS</div><div class="mbtn s' + (tab === 'clues' ? ' on' : '') + '" data-go="tc">WHAT I KNOW</div><div class="mbtn s" data-go="tw">WHO\'S WHO</div>' + (U.casesPage ? '<div class="mbtn s" data-go="tk">CASES</div>' : '') + '</div>' +
      '<div class="cols">' + body + '</div><div class="foot"><div class="mbtn y s" data-go="x">CLOSE</div></div></div>',
      { tj: () => S.openBoard('jobs', back), tc: () => openCase(back), tw: () => { U.closeMenu(); U.cast(() => S.openBoard('jobs', back)); }, tk: () => { U.closeMenu(); U.casesPage(() => S.openBoard('jobs', back)); }, x: () => { U.closeMenu(); if (back) back(); } });
    U.freeze = true;
  };
  /* WHAT I KNOW: the notebook's back pages, a pin-board of everything Dez has seen and read. Pin two that belong together. */
  const pics = {};
  function paper(key, lines, stamp, tint) {
    if (pics[key]) return pics[key];
    const c = document.createElement('canvas'); c.width = 320; c.height = 200; const g = c.getContext('2d');
    g.fillStyle = tint || '#efe6c8'; g.fillRect(0, 0, 320, 200); g.strokeStyle = 'rgba(60,90,140,0.3)'; g.lineWidth = 1;
    for (let y = 40; y < 200; y += 22) { g.beginPath(); g.moveTo(10, y); g.lineTo(310, y); g.stroke(); }
    lines.forEach((l, i) => { g.fillStyle = l[2] || '#23232e'; g.font = l[1]; g.fillText(l[0], 18, 34 + i * 22); });
    if (stamp) { g.save(); g.translate(236, 152); g.rotate(-0.25); g.strokeStyle = '#c22a2a'; g.lineWidth = 4; g.strokeRect(-66, -20, 132, 40); g.fillStyle = '#c22a2a'; g.font = '900 19px Impact, sans-serif'; g.textAlign = 'center'; g.fillText(stamp, 0, 8); g.restore(); }
    return (pics[key] = c.toDataURL('image/jpeg', 0.85));
  }
  function sketch(key, fn) {
    if (pics[key]) return pics[key];
    const c = document.createElement('canvas'); c.width = 320; c.height = 200; const g = c.getContext('2d'); g.fillStyle = '#e9e1c8'; g.fillRect(0, 0, 320, 200); fn(g);
    return (pics[key] = c.toDataURL('image/jpeg', 0.85));
  }
  const HAND = 'italic 700 19px "Comic Sans MS", cursive', TYPE = '700 14px monospace', HEAD = '900 17px Impact, sans-serif';
  const ART = {
    ghost: () => U.pic('otis', 'hurt'),
    tab: () => paper('tab', [['ON THE HOUSE', HEAD], ['one drink', HAND], ['one drink', HAND], ['one drink', HAND]], 'O.G.', '#e0d0a8'),
    first: () => paper('first', [['GREER, OTIS', HEAD], ['The Lethe, Ferry Street', TYPE], ['on the house', HAND]], 'OWED', '#e8dcc0'),
    card: () => paper('card', [['No. 1, The Rise', HEAD], ['Midnight.', TYPE], ['Bring nothing.', HAND]], 'BY HAND', '#ece4cf'),
    parcel: () => paper('parcel', [['THE ALMONER', HEAD], ['LONG NIGHT CHAPEL', TYPE], ['CANAL STREET', TYPE], ['BY HAND, AFTER THE HYMN', TYPE], ['booked by: J.', HAND]], 'BY HAND', '#d9c49a'),
    tally: () => U.pic('clerk', 'neutral'),
    word: () => paper('word', [['Ida says the door wants:', 'italic 600 15px "Comic Sans MS", cursive'], ['"One more for', HAND], ['   the long night."', HAND]]),
    hats: () => sketch('hats', g => { g.fillStyle = '#3a2a1c'; g.fillRect(10, 70, 300, 8); g.fillRect(10, 150, 300, 8);
      [[40, 64], [100, 64], [160, 64], [220, 64], [280, 64], [50, 144], [120, 144], [190, 144], [260, 144]].forEach((p, i) => { g.fillStyle = ['#2a2a30', '#5a5048', '#1e2228', '#7a7a80'][i % 4];
        g.beginPath(); g.ellipse(p[0], p[1], 26, 6, 0, 0, 7); g.fill(); g.fillRect(p[0] - 15, p[1] - 22, 30, 20); });
      g.fillStyle = '#c22a2a'; g.font = '700 13px monospace'; g.fillText('A. FELD', 180, 100); g.fillStyle = '#23232e'; g.font = HEAD; g.fillText('HATS ARE KEPT', 92, 30); }),
    note: () => paper('note', [['Dez.', HAND], ['The crypt. Count them.', HAND], ['Then get out.', HAND], ["Don't look for me.", HAND], ['            J.', HAND]]),
    crates: () => sketch('crates', g => { for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { const x = 14 + i * 43 + r * 6, y = 28 + r * 54; g.fillStyle = ['#a58050', '#93703f', '#b48a58'][(i + r) % 3]; g.fillRect(x, y, 38, 44);
        g.strokeStyle = '#5a4022'; g.lineWidth = 2; g.strokeRect(x, y, 38, 44); g.fillStyle = '#15100c'; [8, 19, 30].forEach(o => { g.beginPath(); g.arc(x + o, y + 12, 2.6, 0, 7); g.fill(); }); }
      g.fillStyle = '#c22a2a'; g.font = '900 22px Impact, sans-serif'; g.fillText('x 60', 250, 192); }),
    order: () => paper('order', [['LONG NIGHT HOLDINGS', HEAD], ['SHIPPING ORDER', TYPE], ['60  PERISHABLE', TYPE], ['BARGE SHEPHERD  LOCK 4  SUN 11PM', '700 12px monospace'], ['LIFT BRIDGE 11:20, BY ARRANGEMENT', '700 12px monospace']], 'SUNDAY'),
    list: () => paper('list', [['58. ROURKE, THOMAS', TYPE], ['59. FELD, ABRAHAM', TYPE], ['60. OKONJO, PETER', TYPE], ['', TYPE], ['    J. Calloway', 'italic 700 22px "Comic Sans MS", cursive', '#8a1f24']]),
    rosa: () => U.pic('rosa', 'hurt'),
    bridge: () => U.pic('tommy', 'neutral'),
    davey: () => paper('davey', [['21. GRAY, MARTHA', TYPE], ['22. HASK, DAVID', '700 16px monospace', '#8a1f24'], ['23. IBARRA, LUIS', TYPE], ['', TYPE], ["the lock-keeper's boy", 'italic 600 15px "Comic Sans MS", cursive']]),
    envelopes: () => paper('envelopes', [['LONG NIGHT HOLDINGS', HEAD], ['', TYPE], ['11:20.', 'italic 600 26px Georgia, serif', '#3a3a42'], ['WITH THANKS.', 'italic 600 20px Georgia, serif', '#3a3a42']], null, '#c9ad7a'),
    deed: () => U.pic('josie', 'neutral'),
    loading: () => U.pic('almoner', 'neutral'),
    watched: () => U.pic('nicky', 'smirk')
  };
  const DEDS = [
    { id: 'forme', a: 'parcel', b: 'note', title: 'THE JOB WAS FOR ME', text: 'Booked by J., addressed to the Almoner, and the only hands it was meant for were mine.' },
    { id: 'cargo', a: 'crates', b: 'list', title: 'THE SIXTY ARE THE CARGO', text: 'Sixty crates with air holes, sixty names on a list. They aren\'t shipping soup.' },
    { id: 'bought', a: 'order', b: 'bridge', title: 'THE BRIDGE IS BOUGHT', text: 'The bridge goes up at 11:20 "by arrangement". The arrangement eats at the chapel and doesn\'t eat the soup.' },
    { id: 'kept', a: 'hats', b: 'rosa', title: 'THEY KEEP WHAT YOU WERE', text: 'Abe left his hat on a shelf with his name in the band, and his wife in the soup line.' },
    { id: 'wants', a: 'tally', b: 'list', bonus: true, title: 'TALLY WANTS THE SIXTY', text: 'He doesn\'t want a book. He wants what\'s written in it.' },
    { id: 'lastup', a: 'list', b: 'note', bonus: true, title: 'SHE\'LL BE LAST UP THE PLANK', text: 'Her name is the last one on the list. "Don\'t look for me" means she knows where she\'ll be standing.' },
    { id: 'ownlock', a: 'davey', b: 'order', bonus: true, title: 'HASK\'S BOY, THROUGH HASK\'S LOCK', text: 'The barge leaves from Lock 4, and the lock-keeper\'s son is on it. Somebody has a sense of humour.' },
    { id: 'tommy', a: 'envelopes', b: 'bridge', bonus: true, title: 'TOMMY WAS RIGHT', text: 'Every night an envelope instead of soup. The boy who carried the bread saw everything.' },
    { id: 'tailed', a: 'watched', b: 'tally', bonus: true, title: 'TALLY HAS ME WATCHED', text: 'Grey coats, bowler hats, a dollar a night to keep an eye on my scarf. Mr. Tally does not leave his accounts to chance.' },
    { id: 'collects', a: 'deed', b: 'tally', bonus: true, title: 'HIS EMPLOYER COLLECTS PEOPLE', text: 'A book of people signed over at the door, and a man in a bowler hat who wants it by midnight for somebody he won\'t name.' }
  ];
  const WRONG = ['BOTH TRUE. NEITHER HELPS.', 'NELL WOULD CALL THAT A STRETCH. NELL WOULD BE RIGHT.', 'THAT\'S TWO THINGS ON A PAGE, NOT A LEAD.', 'NO. AND I SAY THAT AS A MAN WITH NO PULSE.'];
  let wrongN = 0;
  S.deduce = function (a, b) {
    const d = DEDS.find(x => (x.a === a && x.b === b) || (x.a === b && x.b === a));
    if (!d) return { ok: false, text: WRONG[wrongN++ % WRONG.length] };
    if (F['ded_' + d.id]) return { ok: false, text: 'ALREADY PINNED. I\'M DEAD, NOT FORGETFUL.' };
    F['ded_' + d.id] = 1; pl.scrip += 10; save();
    const n = DEDS.filter(x => !x.bonus && F['ded_' + x.id]).length;
    return { ok: true, text: '*' + d.title + '.* +10 SCRIP' + (n === 4 && !d.bonus ? '. THAT\'S THE WHOLE SHAPE OF IT.' : '') };
  };
  S.dedCount = () => DEDS.filter(x => F['ded_' + x.id]).length;
  function openCase(back) {
    pl.vel.set(0, 0, 0);
    U.board({ head: 'WHAT I KNOW', note: 'PICK TWO THINGS THAT BELONG TOGETHER.',
      cards: CLUES.map(c => ({ id: c.id, title: c.title, have: !!F['c_' + c.id], img: ART[c.id] })),
      deds: DEDS.map(d => ({ a: d.a, b: d.b, title: d.title, text: d.text, bonus: d.bonus, done: () => !!F['ded_' + d.id] })),
      tryPair: S.deduce, close() { S.openBoard('jobs', back); } });
  }
  S.openCase = openCase;
  // the notebook's four pages in a ring, for a controller's shoulder buttons: jobs, what I know, who's who, cases
  S.nbGo = function (name) { const back = S.nbBack; U.closeMenu();
    if (name === 'jobs') S.openBoard('jobs', back); else if (name === 'clues') openCase(back);
    else if (name === 'cast') U.cast(() => S.openBoard('jobs', back)); else if (U.casesPage) U.casesPage(() => S.openBoard('jobs', back)); };
  function boardTip() {
    if (F.tip_board || !F.notebook) return;
    if (DEDS.some(d => !d.bonus && F['c_' + d.a] && F['c_' + d.b] && !F['ded_' + d.id])) { F.tip_board = 1; after(3.2, () => U.toast('TWO THINGS IN THE NOTEBOOK BELONG TOGETHER. *NOTES, WHAT I KNOW*: PIN THEM.', 4.5)); }
  }

  /* ---------- the map: the areas, how they join, where you are ---------- */
  const MAPA = { block: [780, 70, 250, 110, 'THE MERIDIAN', 'ACROSS THE RIVER'], canal: [330, 300, 700, 170, 'CANAL STREET', ''], market: [80, 300, 210, 120, 'UNDER THE ARCHES', ''],
    lane: [80, 90, 210, 120, 'BELL LANE', ''], chapel: [360, 60, 300, 150, 'THE CHAPEL', 'VESTRY · CRYPT'], diner: [350, 488, 170, 58, 'OWL DINER', ''],
    hill: [80, 440, 210, 100, 'THE RISE', 'AND THE HOUSE AT THE TOP'], court: [700, 488, 250, 58, 'HALL OF JUSTICE', ''] };
  S.openMap = function (back) {
    const here = W.areaId === 'market' && pl.pos.z < -58.4 ? 'lane' : W.areaId === 'house' ? 'hill' : W.areaId, gA = S.goalArea === 'house' ? 'hill' : S.goalArea;
    MAPA.block[4] = F.tuesday ? 'FERRY STREET' : 'THE MERIDIAN'; MAPA.block[5] = F.tuesday ? 'THE LETHE · FRIDAY\'S BLOCK' : 'ACROSS THE RIVER';
    U.openMenu('<div class="card amap"><h2>CANAL STREET AND ROUND ABOUT</h2><canvas id="amapCv" width="1100" height="560"></canvas><p class="sub">IOUS FOUND ' + S.IOUS.filter((q, j) => F['iou_' + j]).length + ' OF ' + S.IOUS.length + '. THE DIAMOND IS WHERE YOU\'RE GOING. GOLD: A CASE YOU\'RE ON. PALE: SOMEBODY WITH A PROBLEM. RED: SOMETHING FOR THE BIG CASE.</p><div class="mbtn y s" data-go="x">BACK</div></div>', { x: () => { U.closeMenu(); back(); } });
    U.freeze = true;
    const c = document.getElementById('amapCv'), g = c.getContext('2d');
    g.fillStyle = '#e4ddca'; g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = '#15161a'; g.lineWidth = 5; [[290, 360, 330, 360], [185, 300, 185, 210], [290, 150, 360, 150]].concat(F.sunday && !F.monday ? [[435, 470, 435, 488]] : []).concat(F.midnight ? [[290, 470, 330, 450]] : []).concat(F.wednesday ? [[825, 470, 825, 488]] : []).forEach(l => { g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); g.stroke(); });
    g.textAlign = 'center';
    Object.keys(MAPA).forEach(k => { if (k === 'diner' && (!F.sunday || F.monday)) return; if (k === 'hill' && !F.midnight) return; if (k === 'block' && ((!F.tuesday && F.monday) || F.wednesday)) return; if (k === 'court' && !F.wednesday) return; const r = MAPA[k], seen = F['v_' + k] || (k === 'lane' && F.v_market) || k === here;
      g.fillStyle = k === here ? '#2c2a26' : seen ? '#56524a' : '#9a958a'; g.fillRect(r[0], r[1], r[2], r[3]); g.strokeStyle = '#15161a'; g.lineWidth = 3; g.strokeRect(r[0], r[1], r[2], r[3]);
      if (k === 'canal') { g.fillStyle = '#3e4a56'; g.fillRect(r[0] + 3, r[1] + 92, r[2] - 6, 26); g.fillStyle = '#9aa8b6'; g.font = '600 13px sans-serif'; g.fillText('THE CANAL · LOCK 4 · LIFT BRIDGE', r[0] + r[2] / 2, r[1] + 110); }
      // what's waiting here tonight: a case (open, or somebody with a problem) and the big case's leads
      let L = null; if (seen) { const cs = SC.casesOn ? SC.casesOn().filter(c => c.areas.indexOf(k) >= 0) : [], ld = SC.bigCase && SC.bigCase.spots ? SC.bigCase.spots().filter(a => a === k).length : 0; const tags = [];
        const tag = (txt, fill, ink) => tags.push([txt, fill, ink]);
        cs.forEach(c => tag(c.state === 'new' ? '? ' + c.title : 'CASE: ' + c.title, c.state === 'new' ? '#efe9da' : '#c9a44a', '#15161a'));
        if (ld) tag('LEAD' + (ld > 1 ? 'S ' + ld : ''), '#8a1f24', '#efe9da');
        if (SC.extras && SC.extras.tags) SC.extras.tags(k).forEach(x => tag(x, '#3a5a44', '#efe9da'));
        // the tags stay inside their own box: two rows at most, smaller type if need be, and +N for what will not fit
        const x0 = r[0] + 36, x1 = r[0] + r[2] - (k === gA ? 34 : 8), fit = fs => { g.font = '700 ' + fs + 'px sans-serif'; const out = []; let x = x0, row = 0;
          for (let i = 0; i < tags.length; i++) { const w = g.measureText(tags[i][0]).width + 12; if (x + w > x1 && x > x0) { row++; x = r[0] + 8; } if (row > 1 || x + w > x1) return { out, rest: tags.length - i, fs }; out.push([x, row, w, tags[i]]); x += w + 5; }
          return { out, rest: 0, fs }; };
        L = fit(12); if (L.rest) L = fit(11); if (L.rest) L = fit(10);
        if (L.rest) { const more = '+' + L.rest; g.font = '700 10px sans-serif'; const mw = g.measureText(more).width + 12; let last = L.out[L.out.length - 1];
          while (last && last[0] + last[2] + 5 + mw > x1) { L.out.pop(); L.rest++; last = L.out[L.out.length - 1]; } const t = '+' + L.rest;
          L.out.push([last ? last[0] + last[2] + 5 : x0, last ? last[1] : 0, g.measureText(t).width + 12, [t, '#15161a', '#efe9da']]); } }
      const dy = k !== 'canal' && L && L.out.some(o => o[1] === 1) ? 12 : 0;   // two rows of tags: the name moves down to clear them
      g.fillStyle = '#efe9da'; let fs = 24; do { g.font = '700 ' + fs + 'px Georgia, serif'; } while (g.measureText(seen ? r[4] : '?').width > r[2] - 18 && --fs > 11); g.fillText(seen ? r[4] : '?', r[0] + r[2] / 2, r[1] + (k === 'canal' ? 60 : r[3] / 2 + (r[5] ? -4 : 8) + dy));
      if (k === 'canal' && F.sunday) { g.font = '600 13px sans-serif'; g.fillText(F.hask_done ? 'THE POUND RUN DOWN' : 'LOCK 4 →', r[0] + r[2] * 0.82, r[1] + 82); }
      if (r[5] && seen) { g.font = '600 14px sans-serif'; g.fillText(r[5], r[0] + r[2] / 2, r[1] + r[3] / 2 + 20 + dy); }
      const ious = S.IOUS.filter(q => (q[0] === k || (k === 'lane' && q[0] === 'market' && q[3] < -58.4)) && !(k === 'market' && q[3] < -58.4)), got = ious.filter(q => F['iou_' + S.IOUS.indexOf(q)]).length;
      if (ious.length && seen) { g.font = '600 13px sans-serif'; g.fillText('IOUS ' + got + '/' + ious.length, r[0] + r[2] / 2, r[1] + r[3] - 10); }
      if (k === here) { g.fillStyle = '#c23a2a'; g.beginPath(); g.arc(r[0] + 18, r[1] + 18, 8, 0, 7); g.fill(); }
      if (L) L.out.forEach(([x, row, w, t]) => { const y = r[1] + 8 + row * 23; g.font = '700 ' + L.fs + 'px sans-serif'; g.fillStyle = t[1]; g.fillRect(x, y, w, 20); g.fillStyle = t[2]; g.textAlign = 'left'; g.fillText(t[0], x + 6, y + 14); g.textAlign = 'center'; });
      if (k === gA) { g.save(); g.translate(r[0] + r[2] - 20, r[1] + 20); g.rotate(PI / 4); g.fillStyle = '#efe9da'; g.strokeStyle = '#15161a'; g.lineWidth = 3; g.fillRect(-9, -9, 18, 18); g.strokeRect(-9, -9, 18, 18); g.restore(); } });
    g.fillStyle = '#15161a'; g.font = '600 14px sans-serif'; g.textAlign = 'left'; g.fillText('N ↑', 14, 24);
  };

  /* ---------- objectives: what next, and where (in this area, or the way out toward it) ---------- */
  const WAYOUT = { canal: { market: [-17, 0, -18.4], chapel: [-17, 0, -18.4], diner: [-32, 0, 15.9] }, market: { canal: [0, 0, 1.6], chapel: [7.6, 0, -65], diner: [0, 0, 1.6] },
    chapel: { market: [19.2, 6, -3], canal: [19.2, 6, -3], diner: [19.2, 6, -3] }, diner: { canal: [0, 0, -4.7], market: [0, 0, -4.7], chapel: [0, 0, -4.7] }, block: {}, hill: { canal: [0, 0, 33.8], house: [-3, 9.6, -18.4] }, house: { hill: [0, 0, 9.8], canal: [0, 0, 9.8] } };
  WAYOUT.canal.hill = [-40.4, 0, 12]; WAYOUT.canal.house = [-40.4, 0, 12]; WAYOUT.court = { canal: [0, 0, 9.2], hill: [0, 0, 9.2], house: [0, 0, 9.2] };
  function aim(area, x, y, z) {
    S.goalArea = area === 'market' && z < -58.4 ? 'lane' : area;
    if (area === W.areaId) return route(x, y, z) || { x, y, z };
    const w = (WAYOUT[W.areaId] || {})[area]; return w ? route(w[0], w[1], w[2]) || { x: w[0], y: w[1], z: w[2] } : null;
  }
  /* the marker shows the way, not just the place: across the canal by the lift bridge, up and down the courthouse by its
     stair, up and down the Rise landing by landing. A straight line through water or a floor is no use to anybody */
  function route(x, y, z) {
    const P = pl.pos, a = W.areaId;
    if (a === 'canal') {
      const onBridge = P.x > -30.0 && P.x < -24.0 && Math.abs(P.z) < 5.0, mine = P.z > 0 ? 1 : -1, theirs = z > 0 ? 1 : -1;
      if (Math.abs(z) > 4.2) {
        if (!onBridge && Math.abs(P.z) > 4.2 && mine !== theirs) return { x: -27, y: 0, z: mine * 3.6 };   // onto the bridge at this end
        if (onBridge && (mine !== theirs || Math.abs(P.z) < 4.6)) return { x: -27, y: 0, z: theirs * 6.4 };   // across it, and off at the far end
      }
    } else if (a === 'court') {
      const onStair = P.x > 7.1 && P.x < 11.6 && P.z < -1.4 && P.z > -10.6;
      if (y > 3 && P.y < 3) return onStair ? { x: 9.4, y: 4.2, z: -10.8 } : { x: 9.4, y: 0, z: -1.0 };
      if (y < 1 && P.y > 0.6) return onStair || Math.hypot(P.x - 9.4, P.z + 10.8) < 1.4 ? { x: 9.4, y: 0, z: -1.0 } : { x: 9.4, y: 4.2, z: -10.8 };
    } else if (a === 'chapel' || a === 'house') {   // one stair between two floors: to its foot, or its head, then along it
      const H = a === 'chapel' ? { x0: 14.8, x1: 18.2, z0: -13.2, z1: -3.8, foot: { x: 16.5, y: 0, z: -14.2 }, head: { x: 16.5, y: 6, z: -3.2 }, up: 3 }
        : { x0: -2.1, x1: 2.1, z0: -10.2, z1: -1.8, foot: { x: 0, y: 0, z: -1.2 }, head: { x: 0, y: 3.6, z: -11 }, up: 1.8 };
      const onStair = P.x > H.x0 && P.x < H.x1 && P.z > H.z0 && P.z < H.z1;
      if (y > H.up && P.y < H.up - 0.6) return onStair ? H.head : H.foot;
      if (y < H.up - 0.6 && P.y > H.up) return onStair ? H.foot : H.head;
    } else if (a === 'hill') {
      if (y > P.y + 2) { if (P.y < 2.9) return { x: 0, y: 3.2, z: 5.6 }; if (P.y < 6.0) return { x: 29, y: 6.4, z: 4.6 }; if (y > 9 && P.y < 9) return P.x > 27.0 && P.z > -5.8 ? { x: 28.6, y: 6.4, z: -9 } : { x: 6.4, y: 9.6, z: -9 }; }
      else if (y < P.y - 2) { if (P.y > 9) return { x: 27.6, y: 6.4, z: -9 }; if (P.y > 6.0) return P.z < -5.6 ? (P.x > 26.6 ? { x: 30.4, y: 6.4, z: -2 } : { x: 27.6, y: 6.4, z: -9 }) : { x: 9.6, y: 3.2, z: 5.0 }; if (P.y > 2.8) return { x: 0, y: 0, z: 24.5 }; }
    }
    return null;
  }
  function objective() {
    let t = '', g = null; S.goalArea = null;
    if (S.scene) { U.objective(''); S.goal = null; return; }
    if (S.dawn) { t = 'DAWN. THE LEDGER WAS DUE.'; g = { x: 29.6, y: 11, z: -31 }; }
    else if (S.enc && S.enc.id === 'wager' && S.wager) { const w = S.wager.w; t = 'Tally\'s wager: ' + U.titled(w.name) + (w.limit ? ' · ' + Math.max(0, Math.ceil(w.limit - S.wager.t)) + ' s' : '') + (w.clean ? ' · don\'t get hit' : ''); }
    else if (S.enc && S.enc.id === 'gang') t = 'THE BELL LANE GANG';
    else if (S.chase && S.chase.kind === 'pickpocket') { t = 'CATCH THE KID WITH YOUR SCRIP'; g = S.chase.gone ? null : { x: S.chase.pos.x, y: 0, z: S.chase.pos.z }; }
    else if (S.enc) t = { crypt: 'PUT THE LANTERN MEN DOWN FIRST', mercy: 'MOTHER MERCY', lock: 'HOLD THE BANK. THE LANTERN MEN FIRST.', fin: 'THE ARITHMETIC',
      patrol: 'THE GREY MEN ON THE LANDING', grey1: 'THE MEN IN GREY. GET ROUND THEM.', lethe: 'THE GREY MEN, IN THE LETHE' }[S.enc.id] || 'PUT THEM DOWN';
    else if (F.finale) { const o = finaleGoal(); t = o[0]; g = o[1]; }
    else if (F.thursday) { const o = thursdayGoal(); t = o[0]; g = o[1]; }
    else if (F.wednesday) { const o = wednesdayGoal(); t = o[0]; g = o[1]; }
    else if (F.tuesday) { const o = tuesdayGoal(); t = o[0]; g = o[1]; }
    else if (F.monday) { const o = mondayGoal(); t = o[0]; g = o[1]; }
    else if (F.sunday) { const o = sundayGoal(); t = o[0]; g = o[1]; }
    else if (S.tail && S.tail.on) { t = 'FOLLOW TOMMY. DON\'T LET HIM SEE YOU.'; g = tommy ? { x: tommy.x, y: 0, z: tommy.z } : null; }
    else if (!F.met_nell) { t = 'NELL\'S AT THE COFFEE STALL UNDER THE EL'; g = aim('canal', -15.6, 0, 7.6); }
    else if (!F.knocked && !F.word) { if (!F.front) { t = 'THE PARCEL GOES TO THE CHAPEL. TRY THE FRONT DOOR.'; g = aim('canal', -1.2, 0.33, -14.6); } else { t = 'ROUND THE SIDE: THROUGH THE ARCHES TO BELL LANE'; g = aim('market', 7.6, 0, -65); } }
    else if (!F.word) { if (F.lead) { t = 'THE ROURKE BOY, AT THE BAKERY. FOLLOW HIM TO THE DOOR.'; g = aim('market', -3.6, 0, -8); } else { t = 'THE DOOR WANTS A WORD. SOMEBODY IN THE MARKET SELLS EVERYTHING.'; g = aim('market', 4.0, 0, -33.2); } }
    else if (!F.inside) { t = 'BELL LANE. GIVE BROTHER COLE THE WORD.'; g = aim('market', 7.6, 0, -65); }
    else if (!F.opened) { t = 'THE VESTRY. DELIVER THE PARCEL.'; g = aim('chapel', 12.5, 6, -2.2); }
    else if (!F.counted) { t = 'THE CRYPT. COUNT THEM.'; g = aim('chapel', 2, 0, -16.6); }
    else if (!F.order) { t = 'THE PAPER NAILED TO THE POST'; g = aim('chapel', 4, 0, -14.9); }
    else if (!F.list) { t = 'THE TIN BOX ON THE TABLE'; g = aim('chapel', -7.1, 0, -1.4); }
    else if (!F.e_crypt) { t = 'BACK DOWN TO THE CRYPT'; g = aim('chapel', 10, 0, -8); }
    else if (!F.debrief) { t = 'OUT. BACK TO NELL AT THE COFFEE STALL.'; g = W.areaId === 'chapel' ? { x: -8.6, y: 0, z: -28.4 } : aim('canal', -15.6, 0, 7.6); }
    else { t = F.rosa_met && !F.rosa_done ? 'SATURDAY\'S DONE. ROSA\'S STILL WAITING ON A HAT.' : F.c_list && !F.tommy_done ? 'SATURDAY\'S DONE. THE ROURKE BOY IS STILL AT THE BAKERY.' : 'SATURDAY\'S DONE. SUNDAY IS NEXT.'; }
    if (t !== S.lastObj) { S.lastObj = t; S.objT = 0; }
    U.objective(t); S.goal = g;
  }
  S.objective = objective;
  function flag(k) { F[k] = 1; save(); objective(); }

  /* ---------- people ---------- */
  function person(kind, x, y, z, yaw, pose, o) {
    o = o || {}; const m = SC.makeHumanoid(kind); G.scene.add(m.group);
    const p = S.people[S.people.length] = { m, kind, x, y, z, yaw, pose: pose || (t => P.idle(t)), look: o.look !== false, face: o.face || 'neutral', t: Math.random() * 10, on: true, blinkT: 1 + Math.random() * 4, rate: o.rate || 6 };
    m.group.position.set(x, y, z); m.group.rotation.y = yaw; m.anim.apply(p.pose(p.t), 999, 0.016); m.face(p.face);
    if (o.solid !== false) p.sol = W.solid(x - 0.3, z - 0.3, x + 0.3, z + 0.3, y, y + 1.8, { cam: false });
    W.dyn.push((t, dt) => {
      m.group.visible = p.on; if (p.sol) p.sol.on = p.on && !p.moving; if (!p.on) return;
      if (p.update) p.update(dt);
      m.group.position.set(p.x, p.y, p.z); m.group.rotation.y = p.yaw;
      if (G.camera.position.distanceToSquared(m.group.position) > 1700 && !p.always) return;
      p.t += dt; const d = SC.dist2(pl.pos.x, pl.pos.z, p.x, p.z);
      if (p.look && d < 5.5 && Math.abs(pl.pos.y - p.y) < 2.2) m.anim.lookAt(pl.pos.x, pl.pos.y + 1.6, pl.pos.z, 0.9);
      m.anim.apply(SC.habit(p.habit || p.kind, p.pose(p.t), p.t, d > 3.5 && !S.scene && !p.moving, p.kind), p.rate, Math.max(dt, 0.0001)); m.face(p.face); if (m.setTalk) m.setTalk(SC.speaks(p.kind) && Math.sin(p.t * 13) > -0.25);
      if (m.blinks) { p.blinkT -= dt; if (p.blinkT < 0) { m.setBlink(true); if (p.blinkT < -0.13) { m.setBlink(false); p.blinkT = 2 + Math.random() * 4; } } }
    });
    return p;
  }
  const talkTo = (p, face) => { if (!p) return; p.face = face || 'neutral'; p.pose = t => P.talk(t); setTimeout(() => {}, 0); };
  function face(p, x, z) { p.yaw = Math.atan2(x - p.x, z - p.z); }

  /* the mark on the ground where Tally keeps his books */
  function mark(id, x, y, z) {
    const mk = (tex, s, op) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: tex, color: 0xe8e2d0, transparent: true, opacity: op, depthWrite: false, fog: false })); m.rotation.x = -PI / 2; m.position.set(x, y + 0.05, z); m.renderOrder = 3; G.scene.add(m); return m; };
    const a = mk(G.tex.ring, 3.4, 0.9), b = mk(G.tex.disc, 2.3, 0.3);
    W.dyn.push(t => { a.rotation.z = t * 0.5; const col = pl.path ? SC.PATHS[pl.path].color : 0xe8e2d0; a.material.color.set(col); b.material.color.set(col); b.material.opacity = 0.18 + Math.sin(t * 3) * 0.1; });
    W.addInteract({ id: 'x_' + id, x, y, z, r: 1.9, label: 'THE MARK', act: () => crossing(id) });
  }
  function showClerk(x, y, z, yaw) { clerk.group.visible = true; clerk.group.position.set(x, y, z); clerk.group.rotation.y = yaw; clerk.anim.apply(P.clerk(0), 999, 0.016); FX.ink(clerk.group.position, 4, 1); SC.audio.sfx('shade'); }
  function hideClerk() { if (clerk.group.visible) { FX.ink(clerk.group.position, 6, 1.3); SC.audio.sfx('shade'); } clerk.group.visible = false; }
  function crossing(id) {
    S.cp = { area: W.areaId, at: id }; pl.hp = pl.maxHp(); pl.chance = 1; pl.control = false; SC.audio.sfx('clue'); save();
    const a = Math.atan2(pl.pos.x - G.camera.position.x, pl.pos.z - G.camera.position.z); pl.yaw = a;
    const tx = pl.pos.x + Math.sin(a) * 2.4 + Math.cos(a) * 1.0, tz = pl.pos.z + Math.cos(a) * 2.4 - Math.sin(a) * 1.0;
    showClerk(tx, pl.pos.y, tz, Math.atan2(pl.pos.x - tx, pl.pos.z - tz));
    const open = () => U.crossing({
      buy(uid) { const u = SC.UPGRADES.find(q => q.id === uid), lv = SC.up[uid], cost = u.cost[lv]; if (lv >= u.max || pl.scrip < cost) { SC.audio.sfx('deny'); return; }
        pl.scrip -= cost; SC.up[uid]++; if (uid === 'hp') pl.hp = pl.maxHp(); save(); SC.audio.sfx('path'); },
      path() { U.choosePath(pick => { pl.setPath(pick); save(); open(); }, pl.path, 'KEEP YOUR PATH OR CHANGE IT', open); },
      leave() { hideClerk(); pl.control = true; U.toast(SC.markSaid(), 2.6); objective(); },
      ask: F.dawn_done ? () => askTally(open) : null,
      wager: F.dawn_done && F.met_nell && (W.areaId === 'canal' || W.areaId === 'market' || W.areaId === 'block') ? () => openWagers(open) : null
    });
    open();
  }
  /* putting the street's rumours to Tally's face, one at a time; he answers each, and closes the book */
  function askTally(back) {
    const known = SC.rumoursKnown(F);
    if (!F.sunday || known.length < 3 || F.tally_put) { U.say(TALLY_ASK(), back); return; }
    S.putGo = false; S.putDone = [];
    U.say([{ who: 'hero', text: 'Everybody on this street has a theory about who you work for, Tally.' }, { who: 'clerk', text: 'How diverting. Do go on.', choices: [
      { label: 'Put the rumours to him (' + known.length + ' of ' + SC.RUMOURS.length + ')', fn: () => { S.putGo = true; } }, { label: '"Another time."', fn: () => { S.putGo = false; } }] }],
      () => { if (S.putGo) putNext(back); else back(); });
  }
  function putNext(back) {
    const known = SC.rumoursKnown(F), left = known.filter(r => !S.putDone.includes(r.id));
    if (!left.length) { putEnd(back); return; }
    S.putPick = null;
    U.say([{ who: 'hero', text: S.putDone.length ? SC.pick(['There\'s more.', 'Then there\'s this.', 'Try this one.']) : 'Here\'s what I heard.', choices: left.map(r => ({ label: r.label, fn: () => { S.putPick = r; } })).concat(S.putDone.length ? [{ label: '"That\'s all of it."', fn: () => { S.putPick = null; } }] : []) }], () => {
      const r = S.putPick; if (!r) { putEnd(back); return; }
      S.putDone.push(r.id); U.say([{ who: 'hero', text: r.put }].concat(r.ans.map(a => ({ who: a[0], text: a[1] }))), () => putNext(back));
    });
  }
  function putEnd(back) {
    const n = S.putDone.length, all = n === SC.RUMOURS.length, lines = [];
    if (S.putDone.includes('woman')) lines.push({ who: 'clerk', text: 'And Mr. Calloway: the hill. Do not go looking for it. Some debts are collected by the creditor in person, and she is never in a hurry.' });
    if (all) lines.push({ who: 'clerk', text: 'Seven. Do you know, that is one more than I have ever been given. Here is an eighth, for your collection, and it is free: I work for whoever holds the pen.' },
      { who: 'hero', text: 'And who\'s holding it tonight?' }, { who: 'clerk', text: '*Not me.*' });
    else lines.push({ who: 'clerk', text: 'There. ' + ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'][n] + ' answers and no truth, Mr. Calloway. That is what most people die with.' },
      { who: 'hero', text: 'I\'ve done that once already.' }, { who: 'clerk', text: 'So you have. I have it written down.' });
    U.say(lines, () => { F.tally_put = 1; F.put_n = n; pl.scrip += 10 * n; U.toast('*WHO DOES TALLY WORK FOR?* PUT TO HIS FACE. HE PAID ' + (10 * n) + ' SCRIP FOR THE ENTERTAINMENT.', 4); SC.audio.sfx('coin'); save(); back(); });
  }
  const TALLY_ASK = () => [{ who: 'clerk', text: SC.pick(['Sunday midnight, Mr. Calloway. I have it written down, so there is no need for you to.', 'The book, Mr. Calloway. Not the woman. My employer is not interested in the woman.',
    'You are wondering whether I know where your sister is. I know where everyone is. That is rather the point of a ledger.']) }];

  /* ---------- area travel: fade, swap, place, fade back ---------- */
  const fadeEl = () => document.getElementById('fade');
  function fade(on) { const f = fadeEl(); if (f) f.classList.toggle('on', !!on); }
  function enter(area, at) {
    S.people = [];
    W.loadArea(area, populate);
    const sp = W.area.spawns[at] || W.area.spawns.cross || Object.values(W.area.spawns)[0];
    pl.place(sp[0], sp[1], sp[2], sp[3]); pl.setState('idle'); pl.model.group.visible = true; cam.lock = null; cam.mode = 'follow'; cam.snapBehind(sp[3]);
    S.music = null;
    if (!F['v_' + area] && SC.state === 'play') { F['v_' + area] = 1; if (area !== 'block') after(0.7, () => { if (!S.scene) U.place(W.area.name); }); }
    objective(); save();
  }
  S.go = function (area, at, then) {
    if (S.moving) return; S.moving = true; const had = pl.control; pl.control = false; pl.vel.set(0, 0, 0); fade(true); SC.audio.sfx('door');
    after(0.38, () => { enter(area, at); after(0.14, () => fade(false)); after(0.46, () => { S.moving = false; if (!S.scene) pl.control = had || true; if (then) then(); }); });   // a beat in the dark while the camera settles
  };
  function exits() {
    if (S.moving || S.scene || !pl.control || S.enc || SC.combat.active || U.blocking()) return;
    const a = W.area; if (!a || !a.exits) return;
    for (const e of a.exits) { const b = e.box;
      if (pl.pos.x > b[0] && pl.pos.x < b[2] && pl.pos.z > b[1] && pl.pos.z < b[3] && pl.pos.y >= (e.y || -1) && (!e.when || e.when())) { S.go(e.to, e.at); return; } }
  }

  /* ---------- a staged scene: no control, letterbox, the HUD away ---------- */
  function scene(on) {
    S.scene = !!on; pl.control = !on; U.showHud(!on); SC.emit('letterbox', !!on); if (on) { pl.vel.set(0, 0, 0); U.objective(''); }
    else { cam.endCine(0.7); pl.setState('idle'); objective(); }
  }
  function shot(px, py, pz, lx, ly, lz, fov, w, h) { const c = G.camera; c.position.set(px, py, pz); c.fov = fov; c.updateProjectionMatrix(); c.lookAt(lx, ly, lz); return G.snap(w, h); }

  /* ---------- fights ---------- */
  const ENC = {
    crypt: { arena: [-9.4, -16.4, 19.4, -0.6], floor: 0, waves: [[['usher', 16.6, -14.8], ['hollow', 13.8, -11.4], ['hollow', 18.8, -15.4], ['knifer', 10.4, -14.6]], [['usher', -8.8, -12.4], ['bruiser', 8.8, -3.2], ['knifer', 13.6, -2.2], ['hollow', -6.4, -8], ['hollow', 1.4, -1.8]]] }
  };
  // Monday: the grey men on Canal Street, round Nell's stall; the patrol on the Rise's second landing
  ENC.grey1 = { arena: [-28, 4.6, 0, 16], floor: 0, waves: [[['grey', -21, 14.2], ['grey', -24, 9.6], ['grey', -6.5, 14.2], ['grey', -5, 8.8]], [['grey', -26, 6.2], ['grey', -20.5, 15], ['grey', -2.4, 12]]] };
  ENC.lethe = { late: true, arena: [-17.6, 19.3, -4.2, 29.2], floor: 0, waves: [[['grey', -6, 20.6], ['grey', -9, 21.2], ['grey', -12.4, 22.6]], [['grey', -6.2, 19.8], ['grey', -5, 23.4], ['grey', -15.4, 24], ['grey', -10, 27.4]]] };
  ENC.patrol = { late: true, arena: [27.4, -12, 37, 8], floor: 6.4, waves: [[['grey', 31.6, -2.4], ['grey', 34.2, 0.4], ['grey', 29.4, 1.2]], [['grey', 33.4, -6.2], ['grey', 30, -8.4], ['grey', 35.4, 5.4]]] };
  ENC.court = { late: true, arena: [-11, -8.6, 11, 9.0], floor: 0, waves: [[['grey', -1.2, 8.2], ['grey', 1.2, 8.2], ['grey', 0, 6.6]], [['grey', -3.2, 8.0], ['grey', 3.2, 8.0], ['grey', -8.4, 6.8], ['grey', 8.6, 6.4]]] };
  Object.keys(ENC).forEach(k => { ENC[k].id = k; });
  function startEnc(id) { const e = ENC[id]; S.enc = e; e.wave = -1; e.wait = 0.2; objective();
    if (!F.tip_rail && SC.arenaEdge(e)) after(id === 'grey1' ? 7 : 3.5, () => { if (S.enc && !F.tip_rail) { F.tip_rail = 1; U.toast(e.floor > 2 ? 'THE RAILING\'S LOW AND THE DROP IS LONG. *A HEAVY BLOW OR A THROW INTO IT, AND OVER THEY GO.*' : "THE RAILING\'S LOW AND THE WATER\'S DEEP. *A HEAVY BLOW OR A THROW INTO IT, AND OVER THEY GO.*", 4.6); } }); }
  function spawnWave(e) {
    e.wave++; const made = e.waves[e.wave].map(s => SC.spawnEnemy(s[0], s[1], e.floor, s[2], e));
    if (e.wave > 0) { U.toast(e.id === 'lock' ? 'MORE OF THEM, OUT OF THE MIST.' : 'MORE OF THEM, FROM THE BACK.', 1.8); SC.audio.sfx('alert'); }
    if (e.id === 'lethe' && e.wave === 1) { const b = made.find(m => m.kind === 'grey'); if (b) { b.hp = b.maxHp = Math.round(b.maxHp * 2.2); U.boss(b, 'THE ADJUSTER'); after(1.2, () => { if (!b.gone) U.barks([{ text: 'YOU DELAYED ME, MR. CALLOWAY. I HAVE ADDED IT TO YOUR BILL.', who: b, dur: 2.8 }]); }); } }
    if (e.id === 'fin') finWave(e, made);
    if (e.id === 'court' && e.wave === 1) { const b = made.find(m => m.kind === 'grey'); if (b) { b.hp = b.maxHp = Math.round(b.maxHp * 2.2); U.boss(b, 'THE PROCESS SERVER'); after(1.2, () => { if (!b.gone) U.barks([{ text: 'YOU HAVE BEEN SERVED, MR. CALLOWAY.', who: b, dur: 2.6 }, { text: 'I\'VE BEEN DEAD. IT\'S WORSE.', dur: 2.2 }]); }); } }
    if (e.id === 'patrol' && e.wave === 1) { const b = made.find(m => m.kind === 'grey'); if (b) { b.hp = b.maxHp = Math.round(b.maxHp * 2.2); U.boss(b, 'THE ADJUSTER'); after(1.2, () => { if (!b.gone) U.barks([{ text: 'YOU ARE IN ARREARS, MR. CALLOWAY. I AM HERE TO ADJUST THAT.', who: b, dur: 2.8 }]); }); } }
    if (e.id === 'gang' && e.wave === 1) { const b = made.find(m => m.kind === 'bruiser'); if (b) { b.hp = b.maxHp = Math.round(b.maxHp * 1.8); U.boss(b, 'BIG SAUL'); after(1.2, () => { if (!b.gone) U.barks([{ text: 'MY LANE, MY RULES, MY KNUCKLES.', who: b, dur: 2.4 }]); }); } }
    const u = made.find(m => m.kind === 'usher');
    if (u) after(1.0, () => { if (!u.gone && u.state !== 'dead') U.barks([{ text: e.id === 'lock' ? (e.wave ? 'MOTHER IS COMING DOWN, COURIER. SHE WILL WANT HER BOOK.' : 'THE BOOK, COURIER. EVERY NAME IN IT IS HERS.') : e.wave ? 'MOTHER COUNTS EVERY ONE OF US, COURIER.' : 'THE BOOK SAYS SIXTY. NOT SIXTY-ONE.', who: u, dur: 2.4 }]); });
    if (!F.tip_usher && u) { F.tip_usher = 1; after(2.6, () => U.toast('THE LANTERN MEN KEEP THE OTHERS STANDING. *PUT THE LANTERNS OUT FIRST.*', 4.5)); }
  }
  function updateEnc(dt) {
    const e = S.enc; if (!e) return;
    if (e.wait > 0) { e.wait -= dt; if (e.wait <= 0) spawnWave(e); return; }
    if (SC.enemies.some(x => x.enc === e)) return;
    if (e.wave < e.waves.length - 1) { e.wait = 1.1; return; }
    S.enc = null; SC.slowmo(0.3, 0.5); encDone(e.id);
  }
  function encDone(id) {
    if (id === 'mercy') return;      // her fight ends with the finisher, not with an empty street
    if (id === 'wager') { wagerOver(true); return; }
    if (id === 'lethe') { U.boss(null); after(1.0, afterLetheFight); return; }
    if (id === 'fin') { finFought(); return; }
    if (id === 'court') { U.boss(null); flag('w_fight'); S.cp = { area: 'court', at: 'door' }; save(); after(1.0, () => U.toast('THE FILE\'S STILL UNDER YOUR COAT. *MR. ABERNETHY, AT THE DESK.*', 3.4)); return; }
    if (id === 'grey1') { flag('m_grey'); S.cardAt = S.lastGrey || [-14, 11.6]; dropCard(); after(1.0, () => U.toast('THE LAST OF THEM WENT INTO THE FOG. *SOMETHING ON THE STONES WHERE HE WAS.*', 3.6)); objective(); return; }
    if (id === 'patrol') { U.boss(null); flag('m_patrol'); S.cp = { area: 'hill', at: 'landB' }; save(); if (W.hillGate) { W.hillGate.open = true; W.hillGate.sol.on = false; } SC.audio.sfx('door');
      after(0.8, () => U.say([{ who: 'cap', text: 'The tall one had a key on a ring of keys, each of them labelled in a small neat hand. GATE. HOUSE. CALLOWAY.' }, { who: 'hero', face: 'angry', text: '...Calloway.' }], () => { U.toast('THE GATE IS OPEN. *THE HOUSE AT THE TOP.*', 3.2); objective(); })); return; }
    if (id === 'gang') { U.boss(null); pl.scrip += 60; flag('gang_done');
      after(1.0, () => U.say([{ who: 'cap', text: 'Big Saul went down like a wardrobe. In his coat: a ring of keys, one of them for the door in the north wall marked THE PASSAGE.' },
        { who: 'hero', text: 'Round the back of the chapel to Canal Street. That\'ll save some walking.' }], () => U.toast('*+60 SCRIP.* THE PASSAGE IS OPEN: BELL LANE TO CANAL STREET.', 4))); return; }
    flag('e_' + id);
    if (id === 'lock') after(1.4, () => { if (!F.mercy) mercyCalls(); });
    if (id === 'crypt') after(1.2, () => { U.say([{ who: 'cap', text: 'Then it was quiet again, the way a cellar is quiet. Upstairs, somebody was running.' },
      { who: 'hero', face: 'angry', text: 'Time I wasn\'t here. The coal chute goes up to Bell Lane.' }], () => objective()); });
  }

  /* ---------- each night's cold open: the place, and Dez talking over it ---------- */
  SC.cineDef('sat.open', () => ({ title: 'Saturday: the cold open', music: 'still', shots: [
    { card: 'SATURDAY  \u00b7  6:12 AM  \u00b7  THE MERIDIAN ROOF', at: [14.6, 12.7, -38.2], look: [23.2, 12.1, -30.4], to: [15.8, 12.9, -36.9], fov: 44,
      setup: () => { pl.place(23.4, 11, -31, PI / 2); pl.setState('scripted'); pl.scriptRate = 6; pl.script = t => P.idle(t); }, lines: [
      ['vo', 'Saturday. Six in the morning. I\'ve seen plenty of sunrises from the wrong end of a night shift.'],
      ['vo', 'This was the first one I\'d seen dead.']] },
    { at: [27.0, 12.6, -26.6], look: [23.2, 12.6, -31], to: [26.4, 12.5, -27.4], fov: 34, lines: [
      ['vo', 'Voss was gone. Through a cold store floor, last I saw. I\'d given a little man with a ledger a name, and he\'d given me until dawn.'],
      ['vo', 'Well. Dawn was here. So was I. Somebody had made a clerical error, and I wasn\'t going to be the one to point it out.']] },
    { at: [20.9, 13.2, -32.7], look: [60, 7, -22], to: [21.2, 13.25, -32.4], fov: 46, lines: [
      ['vo', 'The ledger was due. I waited by the river for the man who keeps it. He\'s never late. It\'s one of his less attractive qualities.']] }] }));
  SC.cineDef('sun.open', () => ({ title: 'Sunday: the cold open', music: 'street', shots: [
    { card: 'SUNDAY  \u00b7  9:10 PM  \u00b7  CANAL STREET', at: [13.6, 2.4, 9.8], look: [26.5, 0.6, -1.5], to: [12.2, 2.6, 8.9], fov: 46, lines: [
      ['vo', 'Sunday. The rain had stopped. The canal made its own weather instead.'],
      ['vo', 'A mist came up off the water and stood around the lamps, like it was waiting to be asked in.']] },
    { at: [-6.4, 1.6, -6.4], look: [0.5, 5.6, -16.2], to: [-5.6, 1.5, -7.6], fov: 40, lines: [
      ['vo', 'The chapel was dark. No line, no hymn, no free soup. On this street, that\'s how you know something\'s wrong.'],
      ['vo', 'Mother Mercy had moved her congregation down to the water. Lock 4, ten-fifty. Sixty-one names.']] },
    { at: [-5.4, 1.75, 6.4], look: [-8.4, 1.45, 10.8], to: [-5.9, 1.7, 7.0], fov: 38,
      setup: () => { pl.place(-8.2, 0, 11.0, PI * 0.82); pl.setState('scripted'); pl.scriptRate = 6; pl.script = t => P.idle(t); }, lines: [
      ['vo', 'I had a day, a barge I wanted kept in the cut, and two names from Nell. In my line of work, that counts as a plan.']] }] }));
  SC.cineDef('mon.open', () => ({ title: 'Monday: the cold open', music: 'still', shots: [
    { card: 'MONDAY  \u00b7  5:40 PM  \u00b7  CANAL STREET', at: [13.6, 2.6, 10.4], look: [-8, 1.5, 6], to: [11.8, 2.8, 9.6], fov: 46, lines: [
      ['vo', 'Monday. The city went back to work as if nothing had happened. That\'s what cities are for.'],
      ['vo', 'Josie slept through most of the day in my chair, with her shoes on, the way she did when she was nine.']] },
    { at: [-9.6, 1.8, 11.2], look: [-16.2, 1.4, 8.2], to: [-10.1, 1.75, 10.6], fov: 38, lines: [
      ['vo', 'At dusk the fog came up off the river, and with it the feeling of a bill on the mat that nobody has opened yet.', () => F.burned],
      ['vo', 'At dusk the fog came up off the river, and with it the feeling of having been paid for something I\'d rather not have sold.', () => !F.burned]] },
    { at: [-11.2, 1.6, 12.8], look: [-5.6, 1.35, 10.9], to: [-10.8, 1.6, 12.6], lookTo: [-8.2, 1.35, 10.3], fov: 40,
      setup: () => { pl.place(-3.6, 0, 10.8, -PI * 0.6); pl.setState('scripted'); pl.scriptRate = 12; pl.script = t => P.run(t * 6.5, 0.32); },
      tick: (t, dt, dur) => { const k = SC.clamp(t / dur, 0, 1); pl.pos.x = -3.6 - 5.4 * k; pl.pos.z = 10.8 - 1.2 * k; }, lines: [
      ['vo', 'So I went down to Nell\'s. When the fog comes in like that, I like to be somewhere with coffee and witnesses.']] }] }));
  SC.cineDef('tue.open', () => ({ title: 'Tuesday: the cold open', music: 'street', shots: [
    { card: 'TUESDAY  \u00b7  11:20 PM  \u00b7  FERRY STREET', at: [9, 1.7, 9.2], look: [-9.2, 3.4, 17.9], to: [6, 1.8, 9.8], fov: 44, lines: [
      ['vo', 'Tuesday. It rained the way it had on Friday, as if the city had only been waiting to get back to it.']] },
    { at: [-6.2, 2.0, 11.4], look: [-9.2, 3.9, 17.9], to: [-7.0, 2.4, 12.6], fov: 36, lines: [
      ['vo', 'The Lethe\'s sign was on. It always was. Thirty years of walking past it, and I had never once seen it off.'],
      ['vo', 'I had a name in my pocket, a job I never applied for, and a friend behind that bar.'],
      ['vo', 'Mrs. Calder calls it collecting. I was trying very hard to think of it as Tuesday.']] }] }));
  /* ---------- the morning: Tally on the Meridian roof ---------- */
  function dawn() {
    G.setTime('dawn'); S.dawn = true; enter('block', 'roof'); S.noSave = true;
    pl.model.setSatchel(false);
    W.capture(() => W.addInteract({ id: 'river', x: 29.6, y: 11, z: -31, r: 2.4, label: 'THE RIVER', marker: 'clue', mh: 1.6, act: tallyScene }));
    SC.cine('sat.open', () => {
      pl.setState('idle'); pl.control = true; U.showHud(true); objective(); U.toast('MORNING. *THE MERIDIAN ROOF.*', 2.6); if (!F.carried && SC.tipsOn()) after(1.2, () => coach('move'));
      after(24, () => { if (S.dawn && !S.scene) tallyScene(); });
    });
  }
  function tallyScene() {
    if (S.scene || F.dawn_done) return; scene(true); S.dawn = false;
    pl.place(28.2, 11, -31.2, PI / 2); pl.setState('scripted'); pl.script = t => P.idle(t); pl.scriptRate = 6;
    showClerk(30.4, 11, -33.0, Math.atan2(28.2 - 30.4, -31.2 + 33.0));
    cam.move(v3(24.4, 12.8, -27.6), v3(29.2, 12.4, -32.0), v3(25.0, 12.7, -28.4), v3(29.4, 12.5, -32.2), 9, 38);
    const end = [{ who: 'clerk', text: 'Until Sunday, then. I shall be counting.' }];
    run([0.8, n => U.say([
      { who: 'clerk', text: 'Dawn, Mr. Calloway. The ledger was to be closed at dawn.' },
      { who: 'hero', text: 'I gave you a name.' },
      { who: 'clerk', text: 'You did. Mother Mercy. A good name, and a true one. My employer was pleased.' },
      { who: 'clerk', text: 'My employer would now like the rest of her book.' },
      { who: 'hero', face: 'angry', text: 'Her book.' },
      { who: 'clerk', text: 'She keeps a ledger, as I do. Sixty souls are entered in it against Sunday. Bring it to me by Sunday midnight, and your account stays open.' },
      { who: 'hero', text: 'And if I don\'t?' },
      { who: 'clerk', text: 'Then it closes. Accounts do. It is nothing personal, Mr. Calloway. It is bookkeeping.', choices: [
        { label: '"Fine. Sunday."', lines: [{ who: 'clerk', text: 'Splendid.' }].concat(end) },
        { label: '"Why does your employer want her book?"', fn: () => know('tally'), lines: [{ who: 'clerk', text: 'Because it is not hers. Nothing in it is.' }, { who: 'hero', face: 'angry', text: 'That\'s not an answer.' }, { who: 'clerk', text: 'It is the only one on offer.' }].concat(end) },
        { label: '"What happens to the sixty?"', fn: () => { F.sixty_q = 1; know('tally'); }, lines: [{ who: 'clerk', text: 'That is not on your terms, Mr. Calloway.' }, { who: 'hero', face: 'angry', text: 'I\'m putting it on them.' }, { who: 'clerk', text: 'You may put whatever you like in the margins. I only read the columns.' }].concat(end) }] }], n),
      n => { hideClerk(); n(); }, 1.0,
      n => U.say([
        { who: 'nell', text: 'Dez. You never came home.' },
        { who: 'hero', text: 'I\'m on a roof. It\'s a long story and I\'m in most of it.' },
        { who: 'nell', text: 'Somebody booked a job on our line at four this morning. For you, by name. Pick-up at the Lethe, delivery tonight to the Long Night Chapel, Canal Street. Booked by "J."' },
        { who: 'hero', face: 'shock', text: '...J.' },
        { who: 'nell', text: 'Twenty to ten. The coffee stall under the el. I\'m coming.' },
        { who: 'hero', text: 'Nell.' },
        { who: 'nell', face: 'angry', text: 'You were going to say no. I\'ve saved you the trouble.' }], n),
      n => { F.dawn_done = 1; fade(true); n(); }, 0.6,
      n => { G.setTime('night'); S.noSave = false; F.arrived = 1; pl.model.setSatchel(false); enter('canal', 'start'); pl.control = false; S.cp = { area: 'canal', at: 'cross' }; save(); fade(false); n(); }, 0.5,
      n => { const a = shot(-8.6, 1.9, 12.6, 0.5, 6.4, -16, 44, 768, 520), b = shot(-12.6, 1.7, 9.6, -16.4, 1.5, 8.4, 36, 768, 520);
        U.page({ cols: '1.35fr 1fr', rows: '1fr', panels: [
          { img: a, area: '1 / 1 / 2 / 2', cap: 'CANAL STREET. SATURDAY, 9:40 PM.', cap2: 'I came in on the last train with a dead man\'s terms in my pocket. The Long Night Chapel was the only building on the street with its lights on.' },
          { img: b, area: '1 / 2 / 2 / 3', cap: 'Nell was early. Nell is always early.', cap2: 'Under the el the coffee is terrible and the man who pours it has never once asked a question.', cap2Cls: 'w' }] }, n); },
      n => { scene(false); chapter(1); S.call('arrive', 6); if (!F.carried && SC.tipsOn()) after(2.4, () => { if (!F.met_nell && !co.step) coach('talk'); }); n(); }]);
  }

  /* ---------- chapters, each once ---------- */
  const CHAPTERS = { 1: 'BY HAND', 2: 'THE HYMN', 3: 'THE LOCK', 4: 'THE LOADING', 5: 'FORECLOSURE' };
  // numbered on from Friday's four, with the day over each
  const chapterCard = n => U.chapter(n + 4, CHAPTERS[n], n <= 2 ? 'SATURDAY' : 'SUNDAY');
  function chapter(n, delay) { if (F['ch_' + n]) return; F['ch_' + n] = 1; save(); after(delay || 0, () => chapterCard(n)); }

  /* ---------- Nell on the radio ---------- */
  const CALLS = {
    arrive: [{ who: 'nell', text: 'I can see you from here. You walk like a man who owes money. Coffee stall, under the tracks.' }],
    tail: [{ who: 'nell', text: 'Following somebody? Stay further back than feels right. People can feel a stare.' }],
    inside: [{ who: 'nell', text: 'Dez? You\'ve gone quiet. I hate it when you go quiet.' }, { who: 'hero', text: 'I\'m in a church. Quiet is the house rule.' }]
  };
  S.call = function (id, delay) {
    if (S.enc || S.scene) { after((delay || 0) + 3, () => S.call(id, 0)); return; }
    if (F['call_' + id] || !CALLS[id]) return; F['call_' + id] = 1; after(delay || 0, () => U.radio(CALLS[id]));
  };

  /* ---------- the people of each area, and what they do ---------- */
  const IOUS = S.IOUS = [['canal', -38.6, 0, -8.4], ['canal', -27, 0, 3.2], ['canal', 26.5, 0, 7.6], ['canal', 38.8, 0, 9.6], ['market', 6.6, 0, -48.2], ['market', -6.4, 0, -56.6], ['market', 8.6, 0, -73.2], ['chapel', 11.4, 6, -12.4], ['chapel', -9.4, 0, -24.6]];
  function populate(def) {
    const id = W.areaId;
    IOUS.forEach((q, j) => { if (q[0] !== id) return; W.addCollectible({ id: 'iou' + j, kind: 'iou', x: q[1], y: q[2], z: q[3], avail: () => !F['iou_' + j], take() {
      F['iou_' + j] = 1; pl.scrip += 15; const n = IOUS.filter((r, k) => F['iou_' + k]).length; if (n === IOUS.length) F.iou_all = 1; save();
      U.toast("TALLY'S IOU " + n + '/' + IOUS.length + '. *+15 SCRIP*', 3); } }); });
    if (F.finale && (id === 'block' || id === 'house')) { if (id === 'block') popBlockFin(); }
    else if (F.thursday && (id === 'canal' || id === 'court')) { if (id === 'canal') popCanalThu(); else popCourtThu(); }
    else if (F.wednesday && (id === 'canal' || id === 'house' || id === 'court')) { if (id === 'canal') popCanalWed(); else if (id === 'house') popHouseWed(); else popCourt(); }
    else if (id === 'canal') { if (F.monday) popCanalMonday(); else if (F.sunday) popCanalSunday(); else popCanal(); } else if (id === 'hill') popHill(); else if (id === 'house') popHouse(); else if (id === 'block' && F.tuesday) popLethe(); else if (id === 'market') popMarket(); else if (id === 'chapel') popChapel(); else if (id === 'diner') popDiner();
    U.dropCivBarks(); if (F.arrived && !S.dawn && (!F.monday || (F.tuesday && id === 'block' && !F.finale) || (F.wednesday && id === 'canal') || (id === 'canal' && !F.tuesday && !F.m_nell))) popTalk(); else talkers = [];   // Monday: out at dusk, indoors once the grey men come; by Tuesday out again
    if (F.monday && id !== 'hill' && G.tod.id === 'monday') G.scene.fog.density = 0.024;
    // music through the walls: the Owl Diner's radio, and the hymn on Saturday before the crypt
    const sat = () => !F.sunday && !F.e_crypt;
    SC.audio.emit = id === 'canal' ? [{ x: -32, y: 0, z: 16.6, kind: 'radio', r: 13 }, { x: -1.3, y: 0, z: -14.2, kind: 'hymn', r: 18, when: sat }]
      : id === 'market' ? [{ x: 7.8, y: 0, z: -64.6, kind: 'hymn', r: 13, when: sat }]
      : id === 'hill' ? [{ x: -3, y: 9.6, z: -19, kind: 'piano', r: 15 }] : id === 'house' ? [{ x: 0, y: 3.6, z: -17, kind: 'piano', r: 34 }] : [];
  }
  let nell = null, rosa = null, pike = null;
  function popCanal() {
    mark('cross', -9.2, 0, 9.4);
    nell = person('nell', -15.4, 0, 7.7, 0.63, t => P.idle(t));
    person('vendor', -17, 0, 10.0, PI, t => P.barkeep(t));
    pike = person('usher', -1.3, 0.33, -15.25, 0, t => P.idle(t), { face: 'neutral' });
    const line = [[4.6, 'civ0'], [5.8, 'civ3'], [7.0, 'rosa'], [8.2, 'civ1'], [9.4, 'civ4'], [10.6, 'civ2'], [11.8, 'civ5']];
    line.forEach((p, i) => { const q = person(p[1], p[0], 0.14, -14.4, -PI / 2, i % 3 === 1 ? (t => P.study(t)) : (t => P.idle(t + i))); if (p[1] === 'rosa') rosa = q; });
    W.addInteract({ id: 'nell', x: -15.1, y: 0, z: 8.4, r: 2.0, label: 'TALK', marker: 'clue', mh: 2.2, when: () => !F.met_nell || (F.e_crypt && !F.debrief), act: () => F.met_nell ? debrief() : meetNell() });
    W.addInteract({ id: 'nell2', x: -15.1, y: 0, z: 8.4, r: 2.0, label: 'TALK', when: () => F.met_nell && !(F.e_crypt && !F.debrief), act: nellIdle });
    W.addInteract({ id: 'pike', x: -1.3, y: 0.33, z: -14.2, r: 2.0, label: 'TALK', marker: F.front ? null : 'clue', mh: 2.4, when: () => true, act: talkPike });
    W.addInteract({ id: 'rosa', x: 7.0, y: 0.14, z: -13.4, r: 1.8, label: 'TALK', marker: 'clue', mh: 2.2, when: () => F.met_nell && (!F.rosa_met || (F.hat && !F.rosa_done)), act: talkRosa });
    W.addInteract({ id: 'rosa2', x: 7.0, y: 0.14, z: -13.4, r: 1.8, label: 'TALK', when: () => F.rosa_met && !(F.hat && !F.rosa_done), act: () => U.say([{ who: 'rosa', face: F.rosa_done ? 'smirk' : 'hurt', text: F.rosa_done ? 'I\'m keeping my place. Abe\'ll be out for his soup soon. He\'ll want to see his hat.' : 'A grey homburg. They keep them inside, I know they do.' }]) });
    W.addInteract({ id: 'line', x: 10.2, y: 0.14, z: -13.4, r: 1.8, label: 'TALK', act: () => U.say([{ who: 'cap', text: SC.pick(['"Back of the line, brother." He didn\'t look at me. None of them did. They were looking at the door like it owed them something.', 'A man in a good coat gone shiny at the elbows. "They feed you, and you sleep. First good sleep in years." He smiled. It went nowhere near his eyes.']) }]) });
    W.addInteract({ id: 'lock', x: 35, y: 0, z: -15.2, r: 1.8, label: 'KNOCK', act: () => U.say([{ who: 'cap', text: 'Nobody came. A card was pinned to the door: BACK SUNDAY. W. HASK, LOCK-KEEPER.' }, { who: 'hero', text: 'Sunday. Everybody\'s busy Sunday.' }]) });
    W.addInteract({ id: 'el', x: -10.3, y: 0, z: 15.4, r: 1.8, label: 'LOOK', act: () => U.say([{ who: 'cap', text: 'The gate was down. A sign said the last train had gone, which I knew, because I\'d been on it.' }]) });
    W.addInteract({ id: 'passage', x: 15, y: 0, z: -15.2, r: 1.6, label: 'THE PASSAGE', when: () => F.gang_done, act: () => S.go('market', 'gate') });
    W.addInteract({ id: 'barge', x: 9.5, y: 0, z: -3.6, r: 2.4, label: 'LOOK', act: () => U.say([{ who: 'cap', text: 'A barge called SHEPHERD, tied up in the cut, its hold under a new tarpaulin. Empty, for now. Somebody had swept it.' }].concat(F.order ? [{ who: 'hero', face: 'angry', text: 'Sunday at eleven, from Lock 4. Not if I can help it.' }] : [])) });
    W.addInteract({ id: 'bridgecab', x: -20.1, y: 0, z: 6.1, r: 1.8, label: 'LOOK', act: () => U.say([{ who: 'cap', text: 'The bridge cabin. A coat on the hook, a thermos, a radio playing to nobody. Whoever works the bridge had stepped out.' }].concat(F.c_bridge ? [{ who: 'hero', text: 'Out getting his envelope.' }] : [])) });
  }
  function popMarket() {
    mark('cross', -3, 0, -65.5);
    person('vendor', -6.2, 0, -8.1, PI / 2, t => P.barkeep(t));
    person('civ2', 6.0, 0, -18, -PI / 2, t => P.barkeep(t));
    person('civ1', -6.0, 0, -43.4, PI / 2, t => P.study(t));
    person('civ0', 2.2, 0, -30.6, -PI / 2, t => P.idle(t));
    person('civ3', -3.2, 0, -44.8, -PI / 2, t => P.talk(t));
    person('civ4', 2.8, 0, -17.6, PI / 2, t => P.study(t));
    person('ida', 6.0, 0, -33.2, -PI / 2, t => P.barkeep(t));
    if (!F.sunday) tommySetup(); else tommy = S.tommyNPC = null;
    popGang(); popPick();
    W.addInteract({ id: 'ida', x: 3.7, y: 0, z: -33.2, r: 2.0, label: 'TALK', marker: !F.word && F.knocked ? 'clue' : null, mh: 2.2, act: talkIda });
    W.addInteract({ id: 'cole', x: 8.6, y: 0, z: -65, r: 2.0, label: 'KNOCK', marker: !F.inside ? 'act' : null, mh: 2.6, when: () => !(S.tail && S.tail.on), act: knockCole });
    W.addInteract({ id: 'bread', x: -3.9, y: 0, z: -9.6, r: 1.6, label: 'LOOK', when: () => !tommy || !tommy.on || F.tommy_done, act: () => U.say([{ who: 'joe', text: 'Bread\'s for the chapel tonight, friend. All of it. They pay in advance.' }, { who: 'hero', text: 'Nobody pays in advance.' }, { who: 'joe', text: 'These people do.' }]) });
  }
  function popChapel() {
    const singing = !F.e_crypt && !F.sunday;
    if (singing) {
      const seats = [[-7.4, -6.6], [-5.6, -6.6], [-2.6, -6.6], [2.6, -9.2], [4.8, -9.2], [7.2, -9.2], [-6.6, -9.2], [-3.4, -11.8], [1.8, -11.8], [6.2, -6.6], [-1.2, -9.2], [3.4, -4.0], [-4.4, -4.0]];
      seats.forEach((s, i) => person('civ' + (i % 6), s[0], 6, s[1] + 0.55, PI, t => { const o = P.seated(t + i); o.head = [0.1 + Math.sin(t * 0.7 + i) * 0.04, 0, 0]; return o; }, { look: false, solid: false, face: 'shut' }));
      person('almoner', 5.8, 7.4, -14.5, -PI / 2, t => P.talk(t * 0.6), { look: false, solid: false });
    }
    if (F.opened) W.openDoor('cryptgate', true);
    W.addInteract({ id: 'parcel', x: 12.5, y: 6, z: -0.8, r: 2.0, label: 'THE PARCEL', marker: 'act', mh: 1.4, when: () => !F.opened, act: parcel });
    W.addInteract({ id: 'gate', x: 16.5, y: 6, z: -3.2, r: 1.6, label: 'GATE', when: () => !F.opened, act: () => { SC.audio.sfx('deny'); U.toast('A GATE OVER THE STAIRS DOWN. *A NEW PADLOCK.*', 2.6); } });
    W.addInteract({ id: 'grille', x: 10.9, y: 6, z: -7, r: 1.8, label: 'LOOK', marker: singing && !F.grille ? 'clue' : null, mh: 3.0, act: lookGrille });
    W.addInteract({ id: 'hats', x: 18.8, y: 6, z: -10, r: 1.8, label: 'HATS', marker: (F.rosa_met && !F.hat) || !F.c_hats ? 'clue' : null, mh: 3.0, act: lookHats });
    W.addInteract({ id: 'count', x: 2, y: 0, z: -16.8, r: 2.4, label: 'COUNT', marker: 'clue', mh: 1.8, when: () => F.opened && !F.counted, act: countCrates });
    W.addInteract({ id: 'order', x: 4, y: 0, z: -14.9, r: 1.8, label: 'READ', marker: 'clue', mh: 2.4, when: () => F.opened && !F.order, act: readOrder });
    W.addInteract({ id: 'list', x: -7.1, y: 0, z: -1.4, r: 1.9, label: 'OPEN', marker: 'clue', mh: 1.6, when: () => F.opened && F.counted && !F.list, act: openList });
    W.addInteract({ id: 'list0', x: -7.1, y: 0, z: -1.4, r: 1.9, label: 'OPEN', when: () => F.opened && !F.counted, act: () => U.say([{ who: 'hero', text: 'A tin box. Josie said count them first. She always did like things in order.' }]) });
    W.addInteract({ id: 'chute', x: -8.4, y: 0, z: -28.4, r: 2.0, label: 'CLIMB OUT', marker: F.e_crypt ? 'climb' : null, mh: 2.4, when: () => F.opened, act: () => {
      if (S.enc) return; if (!F.e_crypt && F.list) { U.toast('NOT WITH THEM ON THE STAIRS.', 2); return; }
      F.out = 1; S.go('market', 'chute', () => { if (F.e_crypt && !F.debrief) U.toast('BELL LANE. *NELL\'S AT THE COFFEE STALL.*', 3); }); } });
  }

  /* ---------- Nell, on the street at last ---------- */
  function meetNell() {
    pl.control = false; if (nell) { face(nell, pl.pos.x, pl.pos.z); nell.pose = t => P.talk(t); }
    SC.cine('sat.nell', () => {
      if (nell) nell.pose = t => P.idle(t);
      flag('met_nell'); F.notebook = 1; pl.model.setSatchel(true); know('parcel'); pl.control = true;
      U.toast('THE NOTEBOOK: YOUR *JOBS* AND WHAT YOU *KNOW*. ' + (SC.input.device === 'touch' ? 'TAP *NOTES*, TOP RIGHT.' : 'OPEN IT WITH *' + SC.input.name('board') + '*.'), 5);
      U.hints(); objective();
    });
  }
  /* the banter scenes: two people who know each other, cut between them */
  const standAt = (x, z, tx, tz) => { pl.place(x, 0, z, Math.atan2(tx - x, tz - z)); pl.setState('scripted'); pl.scriptRate = 6; pl.script = t => P.idle(t); };
  SC.cineDef('sat.nell', () => { const mood = F.nell_mood; return { title: 'Saturday: Nell at the coffee stall', music: 'street', shots: [
    { card: 'NELL\'S STALL  \u00b7  UNDER THE EL', at: [-11.4, 1.7, 5.0], look: [-14.4, 1.4, 8.4], to: [-11.8, 1.7, 5.4], fov: 40,
      setup: () => { standAt(-13.5, 9.4, -15.4, 7.7); if (nell) { face(nell, -13.5, 9.4); nell.pose = t => P.talk(t); } }, lines: [
      ['vo', 'Nell Szabo has run the night desk at Kestrel for nine years and this coffee stall for longer. She has opinions about both. Mostly about me.']] },
    { at: [-12.9, 1.65, 7.8], look: [-15.4, 1.6, 7.7], fov: 34, lines: [
      ['nell', 'Dez.', () => mood === 'angry'], ['hero', 'Nell.', () => mood === 'angry'],
      ['nell', 'We were going to have a long talk. This isn\'t it. This is me handing you a parcel.', () => mood === 'angry'],
      ['nell', 'You look like a man who slept on a roof.', () => mood === 'kind'], ['hero', 'Sat on one. Sleeping\'s for the living.', () => mood === 'kind'],
      ['nell', 'You look terrible. Which, given the circumstances, is an improvement.', () => !mood || (mood !== 'angry' && mood !== 'kind')],
      ['hero', 'I\'ve been dead since Friday, Nell. Give me a minute.', () => !mood || (mood !== 'angry' && mood !== 'kind')],
      ['nell', 'Otis held it behind the bar all day. Wouldn\'t let me open it. Said it was addressed to the courier, not the dispatcher.']] },
    { at: [-11.0, 1.5, 6.4], look: [-14.4, 1.3, 8.6], fov: 34, lines: [
      ['vo', 'A brown envelope, sealed, heavier than paper. In capitals: THE ALMONER, LONG NIGHT CHAPEL. BY HAND, AFTER THE HYMN.']] },
    { at: [-13.9, 1.65, 6.9], look: [-13.5, 1.6, 9.4], fov: 34, lines: [
      ['hero', 'I don\'t open them. That\'s the whole job.']] },
    { at: [-12.9, 1.65, 7.8], look: [-15.4, 1.6, 7.7], fov: 32, lines: [
      ['nell', 'Then do the job. I\'ll be right here. I\'ve got coffee, a radio and a very bad feeling.'],
      ['nell', 'And take this. It\'s a dispatch book. Write things down, Dez. You never write anything down.']] },
    { at: [-11.6, 1.6, 6.8], look: [-14.4, 1.45, 8.6], fov: 38, lines: [
      ['hero', 'I write things down.'], ['nell', 'Your shoe size, on a napkin, once. It doesn\'t count.']] }] }; });
  SC.cineDef('sun.hask', () => ({ title: 'Sunday: Hask at the Owl Diner', music: 'bar', shots: [
    { card: 'THE OWL DINER  \u00b7  COUNTER, THIRD STOOL', at: [5.2, 2.1, -3.4], look: [-3.6, 1.1, 0.6], to: [4.4, 2.0, -3.0], fov: 42,
      setup: () => { standAt(-2.9, -0.4, -4.0, 0.35); if (haskP) haskP.look = true; }, lines: [
      ['vo', 'Walt Hask had been on the same stool since six, working on the same slice of pie with the patience of a man who\'d outlived most of his options.']] },
    { at: [-3.3, 1.6, 2.4], look: [-4.0, 1.4, 0.35], fov: 34, lines: [
      ['hask', 'If Nell sent you, tell her I\'m good for it.']] },
    { at: [-5.0, 1.65, 0.3], look: [-2.9, 1.55, -0.4], fov: 34, lines: [
      ['hero', 'She sent me about the lock. Lock 4 lets a barge called the Shepherd out at eleven tonight.']] },
    { at: [-3.3, 1.6, 2.4], look: [-4.0, 1.4, 0.35], fov: 32, lines: [
      ['hask', 'Lock 4 lets out whatever pays. That\'s what a lock\'s for.']] },
    { at: [-5.0, 1.65, 0.3], look: [-2.9, 1.55, -0.4], fov: 34, lines: [
      ['hero', 'Good pie?']] },
    { at: [-3.3, 1.6, 2.4], look: [-4.0, 1.4, 0.35], fov: 30, lines: [
      ['hask', 'Terrible. I\'m making it last.']] }] }));
  SC.cineDef('tue.otis', () => ({ title: 'Tuesday: Otis behind the bar', music: 'bar', shots: [
    { card: 'THE LETHE  \u00b7  11:40 PM', at: [-6.2, 2.0, 25.2], look: [-11, 1.4, 30.0], to: [-6.8, 1.9, 25.8], fov: 42,
      setup: () => { standAt(-11, 28.6, -11, 30.8); if (otisP) { otisP.pose = t => P.talk(t); } }, lines: [
      ['vo', 'The Lethe on a Tuesday: rain on the windows, three regulars, a man at the end of the bar you could see the bottles through, and Otis.']] },
    { at: [-10.3, 1.8, 27.7], look: [-11, 1.6, 30.8], fov: 34, lines: [
      ['otis', 'Dez. You came in the front this time. I appreciate that.']] },
    { at: [-10.1, 1.75, 31.3], look: [-11, 1.55, 28.6], fov: 36, lines: [
      ['hero', 'Otis. I\'m not here for a drink.']] },
    { at: [-10.3, 1.8, 27.7], look: [-11, 1.6, 30.8], fov: 32, lines: [
      ['otis', 'Nobody ever is. Then they have one.']] },
    { at: [-10.1, 1.75, 31.3], look: [-11, 1.55, 28.6], fov: 34, lines: [
      ['hero', 'Mrs. Calder sent me.']] },
    { at: [-10.3, 1.8, 27.7], look: [-11, 1.6, 30.8], fov: 30, lines: [
      ['otis', '...I know. I knew on Friday, when you came in out of my alley with a hole in you and no breath on the air. I thought: she\'ll send that one. She likes them stubborn.']] },
    { at: [-10.1, 1.75, 31.3], look: [-11, 1.55, 28.6], fov: 34, lines: [
      ['hero', 'What do you owe her, Otis?']] },
    { at: [-10.0, 1.85, 26.3], look: [-11.1, 1.5, 29.8], fov: 38, lines: [
      ['otis', 'Ask around. It\'s a bar. Somebody always talks.'],
      ['vo', 'Thirty years I\'d known him. It was the first time he\'d ever sent me somewhere else for an answer.']] }] }));
  S.cineNell = meetNell; S.cineOtis = () => otisFirst();   // for the tests
  function nellIdle() {
    if (F.debrief && !F.sunday) { U.say([{ who: 'nell', text: 'Ready for Sunday? Whatever you\'ve left undone tonight stays undone.', choices: [
      { label: '"Let\'s do Sunday."', fn: () => { S.toSunday = true; }, lines: [{ who: 'nell', text: 'Get some sleep, then. Or whatever it is you do now.' }] }, { label: '"Not yet."', back: true, lines: [{ who: 'nell', text: 'I\'ll be here. I\'m always here.' }] }] }], () => { if (S.toSunday) { S.toSunday = false; sunday(); } }); return; }
    U.say([{ who: 'nell', text: F.debrief ? SC.pick(['Sunday, Dez. Get some sleep. Or whatever it is you do now.', 'I\'ll find Hask. You find a way to stop being in the papers.']) :
      F.word ? 'You\'ve got the word? Then stop drinking my coffee and go use it.' : F.knocked ? 'A word? Ask in the market. Everything under those arches is for sale, including the truth if you catch it on a good day.' :
        SC.pick(['Front door\'s for the hungry, Dez. Deliveries go round the side. They always do.', 'Go on. I\'m timing you.']) }]);
  }
  /* ---------- the front door, and its usher ---------- */
  function talkPike() {
    if (F.front) { U.say([{ who: 'usher', text: F.e_crypt ? 'You. You were never here.' : 'Bell Lane, brother. Through the arches. And mind the hymn.' }]); return; }
    pl.control = false;
    U.say([
      { who: 'usher', text: 'Soup\'s at the door, brother. The line\'s that way.' },
      { who: 'hero', text: 'Delivery. For the Almoner.' },
      { who: 'usher', text: 'Deliveries go round to the vestry. Bell Lane, through the arches. And nobody goes in after the hymn without the word.' },
      { who: 'hero', text: 'What word?' },
      { who: 'usher', text: 'If you have to ask, you\'re not family.' }], () => { pl.control = true; flag('front'); });
  }
  /* ---------- the vestry door ---------- */
  function knockCole() {
    if (F.sunday) { U.say([{ who: 'cap', text: 'Nobody answered. The bell rang on in an empty house. Everybody who belonged to it had gone down to the water.' }]); return; }
    if (F.e_crypt) { U.say([{ who: 'cap', text: 'The vestry door was off the latch. Whoever left last had left in a hurry.' }], () => S.go('chapel', 'vestry')); return; }
    if (F.inside) { U.say([{ who: 'cole', text: 'Back again? Go in, then. Quietly.' }], () => S.go('chapel', 'vestry')); return; }
    pl.control = false; SC.audio.sfx('door');
    const word = { label: '"One more for the long night."', when: () => F.word, lines: [{ who: 'cole', text: '...Come in, then. Quietly. Hats on the shelf, and don\'t touch the Almoner\'s desk.' }], fn: () => { S.letIn = true; } };
    const shut = text => [{ who: 'cole', text }, { who: 'cap', text: 'The hatch slid shut.' }];
    U.say([
      { who: 'cap', text: 'A hatch in the door slid open. One eye, and not a friendly one. Through the wall, a hundred people singing.' },
      { who: 'cole', text: 'Hymn\'s started. Who\'s there?', choices: [word,
        { label: '"A courier. A parcel for the Almoner."', when: () => !F.word, lines: shut('Couriers come in the morning.') },
        { label: '"Mother Mercy sent me."', when: () => !F.word, lines: shut('Mother doesn\'t send. Mother calls.') }] }], () => {
      pl.control = true;
      if (S.letIn) { S.letIn = false; flag('inside'); S.go('chapel', 'vestry', () => arriveVestry()); return; }
      if (!F.knocked) { flag('knocked'); U.toast('THE DOOR WANTS A WORD. *SOMEBODY IN THE MARKET WILL KNOW IT.*', 4); }
    });
  }
  /* ---------- Ida, who sells everything ---------- */
  function talkIda() {
    if (F.sunday) { U.say([{ who: 'ida', text: F.ending ? 'I heard. Half the street heard. Somebody sold me a burnt hymn book for a nickel an hour ago.' : 'Sunday, love. I\'m only open for people who are leaving. Are you leaving?' }]); return; }
    pl.control = false;
    const menu = () => ({ who: 'ida', text: F.word ? 'Anything else, love? I close when the hymn does.' : 'So. What\'ll it be?', choices: [
      { label: 'Pay her 40 scrip for the word.', when: () => !F.word && pl.scrip >= 40, fn: () => { pl.scrip -= 40; F.paid = 1; }, lines: () => [{ who: 'ida', face: 'smirk', text: '"One more for the long night." Don\'t tell them where you heard it. I sell to them too.' }, { who: 'hero', text: 'Everybody does.' }] },
      { label: '"I\'ll watch the boy."', when: () => !F.word && !F.lead, fn: () => { F.lead = 1; }, lines: () => [{ who: 'ida', text: 'Good lad. Let him get ahead of you. He\'s simple now, but he isn\'t blind.' }] },
      { label: '"Who\'s the Rourke boy?"', when: () => !F.word, lines: () => [{ who: 'ida', face: 'hurt', text: 'Tommy. His aunt drinks at a bar across the river, Mags, you\'d know her. He used to be a nice boy.' }, { who: 'ida', face: 'hurt', text: 'He\'s still nice. He\'s just not there.' }, menu()] },
      { label: '"Who are you, Ida?"', lines: () => [{ who: 'ida', text: 'Thirty years under these arches. I\'ve bought every wedding ring on Canal Street at least once. Some twice.' }, menu()] },
      { label: '"Thanks, Ida."', lines: [] }] });
    U.say([{ who: 'ida', text: 'Watches, rings, a good coat, the occasional false leg. What are you selling?' },
      { who: 'hero', text: 'Buying. The word for the vestry door.' },
      { who: 'ida', face: 'smirk', text: 'Ah. That one. Forty scrip and it\'s yours. Or save your money: the Rourke boy at the bakery carries their bread in every night at the hymn, and he says it at the door like a prayer.' }, menu()], () => {
      pl.control = true;
      if (F.paid && !F.word) { F.word = 1; know('word'); objective(); }
      else { save(); objective(); }
    });
  }

  /* ---------- following Tommy Rourke to the door ---------- */
  const ROUTE = [[-3.6, -8], [-2.4, -13], [2.8, -19.4, 1], [1.6, -25], [-2.4, -29.2, 1], [-1.8, -36.6], [2.6, -41.2, 1], [1.4, -49], [0.6, -56], [1.4, -61.8, 1], [7.4, -65]];
  function tommySetup() {
    const T = S.tail || (S.tail = { on: false, sus: 0 });
    T.on = false; T.state = F.tommy_done ? 'gone' : 'idle'; T.sus = 0; T.wi = 0; T.cool = 0;
    tommy = S.tommyNPC = person('tommy', -3.6, 0, -8, -PI / 2, t => P.idle(t), { solid: false });
    tommy.rate = 10; tommy.on = !F.tommy_done;
    const marker = new THREE.Sprite(new THREE.SpriteMaterial({ map: G.tex.mark, transparent: true, depthWrite: false, depthTest: false, fog: false })); marker.renderOrder = 30; marker.visible = false; G.scene.add(marker);
    tommy.update = dt => tailTick(T, dt, marker);
    W.addInteract({ id: 'tommy', x: -3.6, y: 0, z: -8, r: 1.8, label: 'TALK', marker: F.list && !F.tommy_done ? 'clue' : null, mh: 2.2, when: () => tommy.on && T.state === 'idle' && Math.hypot(tommy.x + 3.6, tommy.z + 8) < 0.5, act: talkTommy });
  }
  function tailTick(T, dt, marker) {
    const p = tommy, d = SC.dist2(pl.pos.x, pl.pos.z, p.x, p.z);
    if (T.state === 'gone') { p.on = false; marker.visible = false; return; }
    if (T.state === 'idle') {
      p.pose = t => P.talk(t * 0.7); p.yaw = -PI / 2; p.x = -3.6; p.z = -8; p.moving = false; marker.visible = false;
      if (T.cool > 0) { T.cool -= dt; return; }
      if (F.lead && !F.word && !F.inside && d < 11 && pl.control && !U.blocking()) { T.wait = (T.wait || 0) + dt;
        if (T.wait > 2.2) { T.wait = 0; T.state = 'walk'; T.on = true; T.wi = 1; T.sus = 0; T.grace = 4.5; U.toast('TOMMY\'S PICKED UP THE BREAD. *FOLLOW HIM. KEEP BACK, AND DON\'T LET HIM SEE YOU.*', 4.5); S.call('tail', 3); objective(); } }
      return;
    }
    if (T.state === 'walk' || T.state === 'look' || T.state === 'back') {
      const w = ROUTE[T.wi];
      if (T.state === 'look') { T.lt -= dt; p.pose = t => P.idle(t); p.yaw = SC.dampAng(p.yaw, T.lookYaw, 6, dt); if (T.lt <= 0) { T.state = 'walk'; } }
      else if (T.state === 'back') {
        const wx = -3.6 - p.x, wz = -8 - p.z, wd = Math.hypot(wx, wz); if (wd < 0.3) { T.state = 'idle'; T.cool = 6; T.on = false; objective(); return; }
        const sp = 2.6; p.x += wx / wd * sp * dt; p.z += wz / wd * sp * dt; p.yaw = Math.atan2(wx, wz); p.ph = (p.ph || 0) + dt * 9; p.pose = () => P.walk(p.ph, 1); p.moving = true;
      } else {
        const wx = w[0] - p.x, wz = w[1] - p.z, wd = Math.hypot(wx, wz);
        if (wd < 0.25) {
          if (T.wi === ROUTE.length - 1) { atDoor(T); return; }
          if (w[2]) { T.state = 'look'; T.lt = 1.9; const b = ROUTE[T.wi - 1]; T.lookYaw = Math.atan2(b[0] - p.x, b[1] - p.z); }
          T.wi++;
        } else { const sp = 1.55; p.x += wx / wd * sp * dt; p.z += wz / wd * sp * dt; p.yaw = SC.dampAng(p.yaw, Math.atan2(wx, wz), 8, dt); p.ph = (p.ph || 0) + dt * 6.2; p.pose = () => P.walk(p.ph, 0.6); p.moving = true; }
      }
      // does he see you? only when he turns round, and only if you are close, in front of him and in the open; or if you crowd him
      if (T.state !== 'back') {
        let seen = 0;
        if (T.state === 'look' && d < 10.5) {
          const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw), tx = (pl.pos.x - p.x) / (d || 1), tz = (pl.pos.z - p.z) / (d || 1);
          if (fx * tx + fz * tz > 0.55) { const ray = W.ray(p.x, 1.55, p.z, tx, (pl.pos.y + 1.3 - 1.55) / (d || 1), tz, d, true); if (ray >= d - 0.5) seen = d < 5 ? 1.6 : 0.9; }
        }
        if (T.grace > 0) T.grace -= dt;   // a moment to read the toast and step back before standing close counts
        else if (d < 2.4) seen = Math.max(seen, 1.2);
        T.sus = SC.clamp(T.sus + (seen ? seen * dt : -0.3 * dt), 0, 1.2);
        if (d > 25) { lost(T, 'I LOST HIM IN THE CROWD.'); return; }
        if (T.sus >= 1) { spooked(T); return; }
      }
      marker.visible = T.sus > 0.08 && T.state !== 'back'; marker.material.map = T.sus > 0.75 ? G.tex.alert : G.tex.mark;
      marker.position.set(p.x, 2.35 + T.sus * 0.25, p.z); const k = 0.35 + T.sus * 0.6; marker.scale.set(k, k, 1); marker.material.opacity = Math.min(1, 0.3 + T.sus);
    }
  }
  function spooked(T) {
    T.state = 'back'; T.sus = 0; T.on = false; SC.audio.sfx('alert'); U.barks([{ text: '...MISTER? YOU FOLLOWING ME?', who: { pos: v3(tommy.x, 0, tommy.z), h: 1.7 }, dur: 2.2 }]);
    U.toast('HE MADE ME. *LET HIM SETTLE, THEN TRY AGAIN, FURTHER BACK.*', 4); objective();
  }
  function lost(T, why) { T.state = 'back'; T.on = false; T.sus = 0; U.toast(why + ' *HE\'LL BE BACK AT THE BAKERY.*', 3.4); objective(); }
  function atDoor(T) {
    T.state = 'door'; tommy.pose = t => P.idle(t); tommy.yaw = PI / 2; tommy.moving = false; SC.audio.sfx('door');
    const d = SC.dist2(pl.pos.x, pl.pos.z, tommy.x, tommy.z), heard = d < 14.5;
    U.barks([{ text: 'WHO\'S THERE?', who: { pos: v3(9.4, 0, -65), h: 1.9 }, dur: 1.8 }, { text: 'ONE MORE FOR THE LONG NIGHT.', who: { pos: v3(tommy.x, 0, tommy.z), h: 1.7 }, dur: 2.4 }]);
    after(4.2, () => { T.on = false; T.state = 'gone'; tommy.on = false; FX.puff(v3(8.6, 1.2, -65), 3, 0.8, 0x7a7a7a);
      if (heard) { F.word = 1; know('word'); U.toast('The word: *"One more for the long night."*', 4); objective(); }
      else { U.toast('TOO FAR BACK TO HEAR IT. *HE\'LL BRING MORE BREAD IN A MINUTE.*', 4); after(14, () => { if (!F.word && W.areaId === 'market') { T.state = 'idle'; T.cool = 3; tommy.on = true; } }); objective(); } });
  }
  /* after the crypt: Tommy's name is on the list, and he might listen */
  function talkTommy() {
    if (!F.list) { U.say([{ who: 'tommy', text: 'Bread\'s for the chapel, mister. I can\'t sell you any. Mother says.' }]); return; }
    pl.control = false; S.tp = S.tp || {};
    const ask = () => ({ who: 'tommy', face: 'hurt', text: S.tp.n >= 2 ? '...' : 'I have to take the bread in.', choices: [
      { label: '"Your name\'s on a list, Tommy. Typed."', when: () => F.c_list && !S.tp.list, fn: () => { S.tp.list = 1; S.tp.n = (S.tp.n || 0) + 1; }, lines: () => [{ who: 'tommy', text: 'Mother keeps all our names. So none of us gets lost.' }, { who: 'hero', text: 'She keeps them so she knows how many to ship.' }, next()] },
      { label: '"I counted the crates in the crypt. Sixty. With air holes."', when: () => F.c_crates && !S.tp.crates, fn: () => { S.tp.crates = 1; S.tp.n = (S.tp.n || 0) + 1; }, lines: () => [{ who: 'tommy', face: 'shock', text: '...Air holes?' }, next()] },
      { label: '"Your aunt Mags still keeps your seat at the Lethe."', when: () => !S.tp.mags, fn: () => { S.tp.mags = 1; S.tp.n = (S.tp.n || 0) + 1; }, lines: () => [{ who: 'tommy', face: 'hurt', text: 'Aunt Mags. She does the crossword in pen. She says pencil is for people who expect to be wrong.' }, next()] },
      { label: '"Never mind."', back: true, lines: () => [] }] });
    const next = () => (S.tp.n || 0) >= 2 && S.tp.list ? { who: 'tommy', face: 'hurt', text: 'I\'ll go to my aunt\'s. Tonight. Don\'t tell Mother.', fn: () => { S.tp.done = true; } } : ask();
    U.say([{ who: 'tommy', text: 'Bread\'s for the chapel, mister.' }, ask()], () => {
      pl.control = true;
      if (S.tp.done && !F.tommy_done) {
        U.say([{ who: 'tommy', text: 'Mister. The man on the lift bridge. Every night he comes for soup and they give him an envelope instead.' },
          { who: 'hero', face: 'angry', text: 'By arrangement.' }, { who: 'tommy', text: 'Sunday he raises the bridge. That\'s what the envelopes are for.' }], () => {
          pl.scrip += 20; flag('tommy_done'); know('bridge'); U.toast('TOMMY\'S GOING HOME. *+20 SCRIP*', 3);
          tommy.moving = true; S.tail.state = 'gone'; after(0.1, () => { FX.puff(v3(tommy.x, 1, tommy.z), 3, 0.8, 0x7a7a7a); }); });
      }
    });
  }

  /* ---------- Rosa Feld, third in the soup line ---------- */
  function talkRosa() {
    pl.control = false;
    if (F.hat && !F.rosa_done) {
      U.say([{ who: 'hero', text: 'Grey homburg. A. FELD, in the band.' }, { who: 'rosa', face: 'smirk', text: 'That\'s it. That\'s his hat. It still smells of his hair oil. Forty years of the same hair oil.' }]
        .concat(F.c_list ? [{ who: 'hero', face: 'hurt', text: 'Rosa. His name\'s on a list. Sunday they mean to ship him somewhere.' }, { who: 'rosa', face: 'angry', text: 'Then Sunday I\'ll be at that lock with a frying pan.' }] : [])
        .concat([{ who: 'rosa', text: 'Take this. It\'s not much. Don\'t argue with a woman in a soup line.' }]), () => { pl.control = true; pl.scrip += 30; flag('rosa_done'); know('rosa'); U.toast('*+30 SCRIP*', 2); });
      return;
    }
    U.say([
      { who: 'rosa', text: 'You\'re not in the line, mister. You\'ve got the look of somebody who wants something.' },
      { who: 'hero', text: 'I\'m looking for whoever goes in there and doesn\'t come out the same.' },
      { who: 'rosa', face: 'hurt', text: 'Then you\'re looking for half this line. My Abe went in two weeks ago for soup. He comes out every night for more, and he doesn\'t know me.' },
      { who: 'rosa', face: 'hurt', text: 'He had a hat he never took off. A grey homburg, forty years. They took it off him at the door. If you\'re going in, bring me his hat.' },
      { who: 'rosa', text: 'I\'d like something of his that remembers him.' }], () => { pl.control = true; flag('rosa_met'); U.toast('A NEW JOB IN THE NOTEBOOK: *ABE\'S HAT*.', 3); });
  }

  /* ---------- inside the chapel ---------- */
  function arriveVestry() {
    S.music = 'hymn'; pl.model.setSatchel(true);
    U.say([{ who: 'cap', text: 'Warm, after the street. Wax and old coats, and through the wall a hundred people singing something slow.' },
      { who: 'hero', text: 'By hand, it says. Nobody\'s hand here but mine.' }], () => { objective(); chapter(2, 0.3); S.call('inside', 6); });
  }
  function lookGrille() {
    F.grille = 1;
    U.say([{ who: 'cap', text: F.e_crypt ? 'The nave was empty now. Coats left on the pews, a hymn book open on the floor.' : 'Through the grille: the nave, full. Sixty, seventy people in their coats, singing with their eyes shut. In the pulpit an old man in black kept time with one finger on an open book.' }]
      .concat(F.e_crypt ? [] : [{ who: 'hero', text: 'The Almoner. Taking attendance.' }]).concat(F.rosa_met && !F.e_crypt ? [{ who: 'hero', face: 'hurt', text: 'Somewhere in there is Abe Feld, without his hat.' }] : []));
  }
  function lookHats() {
    const abe = F.rosa_met && !F.hat;
    U.say([{ who: 'cap', text: 'Hats. Dozens of them on the shelves, men\'s and women\'s, each with a name pencilled inside the band.' }]
      .concat(abe ? [{ who: 'cap', text: 'Third along, a grey homburg gone soft at the brim. Inside the band: A. FELD.' }, { who: 'hero', text: 'Forty years, and they keep it on a shelf.' }] : [{ who: 'hero', text: 'Whoever wore them in didn\'t wear them out.' }]), () => { know('hats'); if (abe) { flag('hat'); U.toast('*ABE\'S HAT.* TAKE IT BACK TO ROSA.', 3); } });
  }
  function parcel() {
    pl.control = false;
    const choose = () => ({ who: 'hero', text: 'I don\'t open them. That\'s the whole job.', choices: [
      { label: 'Leave it on the desk and walk away.', lines: () => [{ who: 'hero', face: 'hurt', text: 'That\'s what I\'d have done yesterday.' }, { who: 'hero', face: 'angry', text: 'Yesterday I got shot.' }, choose()] },
      { label: 'Open it.', fn: () => { S.opening = true; }, lines: () => [
        { who: 'cap', text: 'Inside: a key on a loop of red string, and a note in a hand I\'d have known in the dark.' },
        { who: 'cap', text: '"Dez. The crypt. Count them. Then get out. Don\'t look for me." Signed with one letter.' },
        { who: 'hero', face: 'hurt', text: 'Eleven years, and she still signs with the one letter.' },
        { who: 'hero', text: 'The delivery wasn\'t for the Almoner. It was for me.' }] }] });
    U.say([{ who: 'cap', text: 'I put the envelope on the Almoner\'s desk. Nobody came. The hymn went round again.' }, choose()], () => {
      pl.control = true; if (!S.opening) return; S.opening = false;
      flag('opened'); know('note'); pl.model.setSatchel(false); W.openDoor('cryptgate'); SC.audio.sfx('door');
      U.toast('THE KEY FITS THE GATE OVER THE STAIRS. *DOWN.*', 3.2);
    });
  }
  function countCrates() {
    scene(true); pl.setState('scripted'); pl.script = t => P.study(t); pl.scriptRate = 6;
    cam.move(v3(12, 2.6, -15.2), v3(6, 0.6, -20), v3(-7, 2.4, -15.4), v3(-2, 0.6, -24), 6, 48);
    run([0.6, n => U.say([{ who: 'hero', text: 'Twenty.' }], n), 0.6, n => U.say([{ who: 'hero', text: 'Forty.' }], n), 0.6, n => U.say([{ who: 'hero', face: 'angry', text: 'Sixty.' },
      { who: 'cap', text: 'Sixty crates, pine, new. Air holes drilled in the lids and the sides.' }, { who: 'hero', face: 'angry', text: 'You don\'t drill air holes for soup.' }], n),
      n => { scene(false); flag('counted'); know('crates'); n(); }]);
  }
  function readOrder() {
    U.say([{ who: 'cap', text: 'Nailed to the post: LONG NIGHT HOLDINGS. SHIPPING ORDER. Sixty, perishable. Load Sunday, 10 PM. Barge SHEPHERD from Lock 4 at eleven. Lift bridge to be raised 11:20, by arrangement.' },
      { who: 'hero', face: 'angry', text: 'By arrangement. Somebody on that bridge is being paid.' }], () => { flag('order'); know('order'); });
  }
  function openList() {
    pl.control = false;
    U.say([{ who: 'cap', text: 'In the tin box: a list. Sixty names, typed. Most I didn\'t know. ABRAHAM FELD. THOMAS ROURKE.' }]
      .concat(F.rosa_met ? [{ who: 'hero', face: 'hurt', text: 'Abe Feld. Rosa\'s Abe.' }] : [])
      .concat([{ who: 'cap', text: 'The last name wasn\'t typed. It was written in by hand, in ink that was still a little wet.' }, { who: 'cap', text: '*J. CALLOWAY.*' },
        { who: 'hero', face: 'shock', text: '...' }, { who: 'hero', face: 'angry', text: 'She put my sister on her own list.' }]), () => echoList(() => {
      flag('list'); know('list'); pl.control = true; S.music = null; SC.audio.sfx('static');
      U.toast('UPSTAIRS, THE SINGING STOPPED.', 3);
      after(2.6, () => { if (!F.e_crypt && !S.enc && W.areaId === 'chapel') { SC.audio.sfx('alert'); startEnc('crypt'); } });
    }));
  }
  /* ---------- echoes: the places that remember (Part One's alley and office did too) ---------- */
  function echoEnd(done) { U.showHud(true); SC.emit('letterbox', false); cam.endCine(0.7); pl.setState('idle'); done(); }
  function echoList(done) {
    if (F.echo_list) { done(); return; } F.echo_list = 1;
    U.showHud(false); pl.setState('scripted'); pl.script = t => P.study(t); pl.scriptRate = 8;
    SC.echo.play({ cap: 'EARLIER TONIGHT. THE INK IS STILL WET.', dur: 40,
      actors: { mercy: { kind: 'mercy', ghost: 0xc9a0ff }, alm: { kind: 'almoner', ghost: 0xbfe9ff } },
      keys: { mercy: [[0, -1.6, 0, -9.4, null, lt => P.run(lt * 5, 0.25)], [2.2, -7.1, 0, -4.1, PI, lt => P.write(lt)]],
        alm: [[0, -3.2, 0, -10.2, null, lt => P.run(lt * 5, 0.22)], [2.6, -8.9, 0, -4.8, 0.9, lt => P.idle(lt)]] },
      events: [[3.0, () => U.say([
        { who: 'mercy', text: 'One more, Almoner.' }, { who: 'almoner', text: 'Mother? The list is closed. Sixty.' },
        { who: 'mercy', text: 'Then it is sixty-one. In my own hand, so there is no mistake about who wrote it.' },
        { who: 'almoner', text: 'She has been useful to us.' },
        { who: 'mercy', text: 'She has been useful to herself. A lamb that leads the other lambs out of the fold is not a lamb. Put her at the end of the line, where I can watch her walk.' }], () => SC.echo.finish())]],
      cam: [v3(-4.4, 1.9, -8.6), v3(-7.4, 1.1, -3.4), v3(-4.9, 1.75, -7.9), v3(-7.4, 1.1, -3.3), 42]
    }, () => U.say([{ who: 'hero', face: 'angry', text: 'Mercy wrote her in herself. Last in line, where she can watch.' }], () => echoEnd(done)));
  }
  function echoCabin(done) {
    if (F.echo_cabin) { done(); return; } F.echo_cabin = 1;
    U.showHud(false); pl.place(-16.6, 0, 6.2, Math.atan2(-3.5, -0.6)); pl.setState('scripted'); pl.script = t => P.idle(t); pl.scriptRate = 8;
    SC.echo.play({ cap: 'LAST NIGHT, 11:20. THE CABIN REMEMBERS.', dur: 40,
      actors: { pru: { kind: 'pruitt', ghost: 0xbfe9ff }, ush: { kind: 'usher', ghost: 0xc9a0ff } },
      keys: { pru: [[0, -20.1, 0, 6.5, PI, lt => P.idle(lt)]],
        ush: [[0, -20.1, 0, 0.6, 0, lt => P.run(lt * 5, 0.25)], [2.2, -20.1, 0, 5.1, 0, lt => P.idle(lt)], [2.8, -20.1, 0, 5.1, 0, P.present]] },
      events: [[3.0, () => U.say([
        { who: 'usher', text: 'From Mother. Tomorrow night, eleven-twenty.' }, { who: 'pruitt', text: 'You said it was furniture.' },
        { who: 'usher', text: 'Everything is furniture, brother, if you carry it right.' }, { who: 'pruitt', text: '...Eleven-twenty.' }], () => SC.echo.finish())]],
      cam: [v3(-15.8, 1.9, 2.2), v3(-20.1, 1.2, 5.6), v3(-16.4, 1.7, 2.8), v3(-20.1, 1.2, 5.8), 42]
    }, () => U.say([{ who: 'hero', face: 'angry', text: 'Furniture.' }], () => echoEnd(done)));
  }

  /* ---------- Nell, after: the end of Saturday's work ---------- */
  function debrief() {
    pl.control = false; if (nell) { face(nell, pl.pos.x, pl.pos.z); nell.pose = t => P.talk(t); nell.face = 'neutral'; }
    U.say([
      { who: 'nell', text: 'You\'re in one piece. Mostly. What\'s down there?' },
      { who: 'hero', text: 'Sixty crates with air holes. A barge called the Shepherd, Sunday at eleven, from Lock 4. A bridge somebody\'s paid to raise.' },
      { who: 'hero', face: 'hurt', text: 'And a list. Josie\'s name is on it. Written in by hand.' },
      { who: 'nell', face: 'shock', text: '...She\'s shipping her own people.' },
      { who: 'hero', face: 'angry', text: 'She\'s shipping her problem. Josie\'s been getting Mercy\'s sixty out one at a time. Mercy noticed.' },
      { who: 'nell', text: 'Then Sunday we get sixty-one out.' },
      { who: 'hero', text: 'Sunday. The lock, the bridge, and the book.' },
      { who: 'nell', text: 'The lock-keeper\'s a man called Hask. He owes me forty dollars and an apology. I\'ll find him.' },
      { who: 'cap', text: 'Somewhere over the city Mr. Tally\'s ledger lay open at my name, and the ink was drying on Sunday.' }], () => {
      if (nell) nell.pose = t => P.idle(t);
      flag('debrief'); S.done = true; SC.cine('sat.end', endCard);
    });
  }
  /* the numbers at the end of a day, two to a row so the card fits a phone held sideways */
  function stats(html) {
    const cells = []; html.replace(/<tr><td>(.*?)<\/td><td>(.*?)<\/td><\/tr>/g, (m, a, b) => { cells.push([a, b]); return ''; });
    let out = '<table class="two">'; for (let i = 0; i < cells.length; i += 2) out += '<tr>' + [cells[i], cells[i + 1]].map(c => c ? '<td>' + c[0] + '</td><td>' + c[1] + '</td>' : '<td></td><td></td>').join('') + '</tr>';
    return out + '</table>';
  }
  function endCard() {
    const st = pl.stats, side = [F.rosa_done, F.tommy_done].filter(Boolean).length, ious = IOUS.filter((q, j) => F['iou_' + j]).length;
    U.openMenu('<div class="card"><div class="tag">SATURDAY NIGHT</div><h2 style="margin-top:8px">END OF SATURDAY</h2><p>Sixty crates in a crypt. Sixty-one names on a list. Sunday is next.</p>' +
      stats('<tr><td>TIME</td><td>' + Math.floor(S.time / 60) + ' min ' + ('0' + Math.floor(S.time % 60)).slice(-2) + ' s</td></tr><tr><td>PATH</td><td>' + SC.PATHS[pl.path].name + '</td></tr>' +
      '<tr><td>THE WORD</td><td>' + (F.paid ? 'Bought from Ida' : 'Overheard from Tommy') + '</td></tr><tr><td>WHAT YOU KNOW</td><td>' + pl.echoes + ' of ' + SAT_CLUES + '</td></tr>' +
      '<tr><td>SIDE JOBS</td><td>' + side + ' of 2</td></tr><tr><td>IOUS</td><td>' + ious + ' of ' + IOUS.length + '</td></tr><tr><td>HOLLOWS PUT DOWN</td><td>' + st.kills + '</td></tr>' + '<tr><td>PUT AWAY FOR GOOD</td><td>' + st.finishers + '</td></tr><tr><td>CLOSE SHAVES</td><td>' + st.perfect + ' (' + st.counters + ' countered)</td></tr><tr><td>DEDUCTIONS</td><td>' + S.dedCount() + ' of ' + DEDS.length + '</td></tr><tr><td>SECOND CHANCES USED</td><td>' + st.chances + '</td></tr>' +
      '<tr><td>CHALLENGE</td><td>' + SC.diff().name + '</td></tr>') +
      '<p class="sub">Sunday: the lock, the bridge, and Mercy\'s book. Or keep walking Canal Street tonight and finish what\'s left; Nell will start Sunday when you\'re ready.</p>' +
      '<div class="row"><div class="mbtn y" data-go="n">ON TO SUNDAY</div><div class="mbtn s" data-go="k">KEEP WALKING</div><div class="mbtn s" data-go="t">TITLE</div></div></div>',
      { n: () => { U.closeMenu(); sunday(); }, k: () => { U.closeMenu(); pl.control = true; objective(); }, t: () => { U.closeMenu(); SC.toTitle(); } });
    U.freeze = true;
  }

  /* ======================================= SUNDAY ======================================= */
  const here = fn => W.capture(fn);   // people added outside an area's populate still belong to the area
  const finaleReady = () => F.josie_done && (F.hask_done || F.pruitt_done);
  /* Saturday into Sunday: a page, the rain stopped, Nell on the radio with two names */
  function sunday() {
    if (F.sunday || S.moving) return;
    scene(true); fade(true); SC.clearEnemies(); S.enc = null; if (S.tail) S.tail.on = false;
    run([0.6, n => { F.sunday = 1; if (F.c_bridge) F.proof = 1; pl.hp = pl.maxHp(); pl.chance = 1; G.setTime('sunday'); S.cp = { area: 'canal', at: 'cross' }; enter('canal', 'start'); scene(true); pl.model.setSatchel(false); n(); }, 0.4,
      n => { fade(false); SC.cine('sun.open', n); },
      n => { scene(false); chapter(3); save(); after(2.6, () => U.radio([
        { who: 'nell', text: 'Two things. Walt Hask is in the Owl Diner on the south bank, and he hasn\'t been off his stool since six.' },
        { who: 'nell', text: 'And the man who works the lift bridge eats there too. Pruitt. He tips in nickels.' },
        { who: 'hero', text: 'The lock and the bridge. Either one keeps that barge in the cut.' },
        { who: 'nell', face: 'smirk', text: 'Both would be better. I\'m at the stall. I\'ll keep the coffee bad.' }].concat(F.c_bridge ? [{ who: 'hero', text: 'And Tommy Rourke already told me what Pruitt gets instead of soup.' }] : []))); n(); }]);
  }
  S.sunday = sunday;
  function sundayGoal() {
    if (S.chase) return ['CATCH THE ALMONER. HE HAS THE BOOK.', S.chase.gone ? null : { x: S.chase.pos.x, y: 0, z: S.chase.pos.z }];
    if (F.ending) return [F.nell_end ? 'SUNDAY\'S DONE. ON TO MONDAY FROM THE PAUSE MENU.' : 'SUNDAY\'S DONE. NELL\'S AT THE STALL.', F.nell_end ? null : aim('canal', -15.6, 0, 7.6)];
    if (finaleReady()) return [F.book ? 'LOCK 4. FINISH IT.' : 'LOCK 4. TEN-FIFTY. THE LOADING.', aim('canal', 9.6, 0, -8.6)];
    if (F.josie_note && !F.josie_done) return ['THE OWL DINER. THE BACK BOOTH.', aim('diner', 4.3, 0, 2.8)];
    const hask = () => !F.hask_ok ? ['HASK. THE OWL DINER, AT THE COUNTER.', aim('diner', -4.0, 0, -0.6)] : !F.key ? ['THE PADDLE KEY: BEHIND THE LOCKHOUSE DOOR', aim('canal', 35, 0, -15.2)] : ['LOCK 4: WIND THE PADDLES', aim('canal', 26.5, 0, 6.4)];
    const bridge = () => !F.pruitt_met ? ['THE BRIDGE MAN EATS AT THE OWL DINER', aim('diner', 4.1, 0, -0.2)] : !F.proof ? ['PROOF OF THE ARRANGEMENT: THE BRIDGE CABIN', aim('canal', -20.1, 0, 6.1)] : ['BACK TO PRUITT, WITH THE PROOF', aim('diner', 4.1, 0, -0.2)];
    if (F.hask_done) return bridge(); if (F.pruitt_done) return hask();
    return F.pruitt_met && !F.hask_ok ? bridge() : hask();
  }
  function jobDone() {
    if (!F.josie_note) after(4, () => { if (F.josie_note) return; F.josie_note = 1; save(); objective(); U.radio([
      { who: 'nell', text: 'Dez. A kid just left something at the stall for you. An envelope, one letter on the front.' }, { who: 'hero', text: 'J.' },
      { who: 'nell', text: 'Inside it says OWL DINER. BACK BOOTH. NOW. Underlined twice.' }, { who: 'hero', face: 'hurt', text: 'She always did underline things twice.' }]);
      // already in the diner: she comes in while you're on the radio
      if (W.areaId === 'diner') after(7, () => { if (W.areaId !== 'diner' || F.josie_done) return; here(seatJosie); SC.audio.sfx('door'); U.toast('THE DOOR WENT. *SOMEBODY IN THE BACK BOOTH.*', 3.5); }); });
    else if (F.hask_done && F.pruitt_done) after(2, () => U.toast('THE LOCK AND THE BRIDGE. *THE SHEPHERD ISN\'T GOING ANYWHERE.*', 3.5));
    objective();
  }

  /* ---------- Canal Street on Sunday ---------- */
  let line = [], josieP = null, almonerP = null, haskP = null, pruittP = null;
  function popCanalSunday() {
    line = []; josieP = null; almonerP = null;
    mark('cross', -9.2, 0, 9.4);
    if (F.hask_done) W.area.drain(1);
    nell = person('nell', -15.4, 0, 7.7, 0.63, t => P.idle(t));
    person('vendor', -17, 0, 10.0, PI, t => P.barkeep(t));
    W.addInteract({ id: 'nell', x: -15.1, y: 0, z: 8.4, r: 2.0, label: 'TALK', marker: F.ending && !F.nell_end ? 'clue' : null, mh: 2.2, act: nellSunday });
    if (!F.ending) { pike = person('usher', -1.3, 0.33, -15.25, 0, t => P.idle(t));
      W.addInteract({ id: 'pike', x: -1.3, y: 0.33, z: -14.2, r: 2.0, label: 'TALK', act: () => U.say([{ who: 'usher', text: F.book ? 'You. You took Mother\'s book.' : F.josie_done ? 'Ten-fifty, brother. Mother says everybody is welcome to watch.' : 'Closed, brother. Mother has taken the family down to the water.' }]) }); }
    W.addInteract({ id: 'key', x: 35, y: 0, z: -15.2, r: 1.8, label: 'THE KEY', marker: 'act', mh: 2.6, when: () => F.hask_ok && !F.key, act: takeKey });
    W.addInteract({ id: 'lock', x: 35, y: 0, z: -15.2, r: 1.8, label: 'KNOCK', when: () => !(F.hask_ok && !F.key), act: () => U.say([{ who: 'cap', text: F.key ? 'Hask\'s door. I had his key. He had his pie.' : 'Nobody came. The card still said BACK SUNDAY. It was Sunday; Hask had a looser idea of it than the card did.' }]) });
    [[26.5, -6.4], [26.5, 6.4]].forEach((c, i) => {
      W.addInteract({ id: 'wind' + i, x: c[0], y: 0, z: c[1], r: 1.9, label: 'THE PADDLES', marker: 'act', mh: 1.8, when: () => F.key && !F.hask_done, act: windPaddles });
      W.addInteract({ id: 'gear' + i, x: c[0], y: 0, z: c[1], r: 1.9, label: 'LOOK', when: () => !F.key || F.hask_done, act: () => U.say([{ who: 'cap', text: F.hask_done ? 'The gear, wound open. Below it the gate dripped into a lock with nothing left in it.' : 'The gear for the paddles, locked with an iron pin. Without the key it\'s a very heavy stool.' }]
        .concat(!F.hask_done && !F.hask_met ? [{ who: 'hero', text: 'The lock-keeper will have the key. Nell says he lives at the Owl Diner.' }] : [])) });
    });
    W.addInteract({ id: 'passage', x: 15, y: 0, z: -15.2, r: 1.6, label: 'THE PASSAGE', marker: null, when: () => F.gang_done, act: () => S.go('market', 'gate') });
    W.addInteract({ id: 'bridgecab', x: -20.1, y: 0, z: 6.1, r: 1.8, label: 'SEARCH', marker: F.pruitt_met && !F.proof ? 'clue' : null, mh: 2.6, act: searchCabin });
    W.addInteract({ id: 'barge', x: 9.5, y: 0, z: 3.6, r: 2.4, label: 'LOOK', act: () => U.say([{ who: 'cap', text: F.hask_done ? 'The Shepherd, sat in the mud a metre down with her keel showing. She would float again on Tuesday, if anybody wanted her to.' : 'The Shepherd, her tarpaulin rolled back and her hold open, a plank laid ready to the bank. The mist sat in the hold like it had booked a berth.' }]) });
    W.addInteract({ id: 'el', x: -10.3, y: 0, z: 15.4, r: 1.8, label: 'LOOK', act: () => U.say([{ who: 'cap', text: 'The gate was down. Sunday trains are a rumour on this line.' }]) });
    if (finaleReady() && !F.book) lineUp();
    if (F.ending) { josieP = person('josie', 24, 0.02, -0.9, PI / 2, t => P.idle(t));
      W.addInteract({ id: 'josie', x: 24, y: 0, z: -0.9, r: 1.8, label: 'TALK', act: () => U.say([{ who: 'josie', text: SC.pick(['Go home, Dez. Wherever that is now.', 'I used to think the city was a ledger. Now I think it\'s just a lot of people with nowhere to put their hats.', 'Mr. Tally\'s employer. I\'ve heard one name for him, once. I\'ll tell you when I\'m sure.']) }]) }); }
  }
  /* the loading: the sixty in a line to the plank, the Almoner at the head of it with the book */
  function lineUp() {
    const who = ['civ0', 'abe', 'civ3', 'davey', 'josie', 'civ1', F.tommy_done ? 'civ4' : 'tommy', 'civ2', 'civ5', 'civ4', 'civ0', 'civ3'];
    who.forEach((k, i) => { const p = person(k, 8.2 - i * 1.05, 0, -6.3 - (i % 2) * 0.22, PI / 2, t => P.idle(t + i), { look: k === 'josie', face: k === 'josie' ? 'neutral' : 'shut' }); line.push(p); if (k === 'josie') josieP = p; });
    almonerP = person('almoner', 9.7, 0, -5.2, -PI / 2, t => P.talk(t * 0.6), { look: false });
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 3.4), G.toon({ color: 0x4a3a2a })); m.position.set(9.6, F.hask_done ? 0.0 : 0.5, -2.9); m.rotation.x = F.hask_done ? -0.42 : -0.18; G.scene.add(m);
  }
  function scatter() {
    line.forEach((p, i) => { if (p === josieP) { p.on = false; return; } p.face = 'shock'; p.moving = true;
      const tx = -2 + (i % 4) * 1.2, tz = -15.2; p.update = dt => { const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz); if (d < 0.4) { p.on = false; return; }
        p.x += dx / d * 2.6 * dt; p.z += dz / d * 2.6 * dt; p.yaw = Math.atan2(dx, dz); p.ph = (p.ph || 0) + dt * 9; p.pose = () => P.walk(p.ph, 1); }; });
  }
  function sundayTick() {
    if (W.areaId !== 'canal') { if (S.fin && !S.scene && !S.enc) { S.fin = null; S.chase = null; } return; }
    if (S.scene || S.fin || S.moving || !pl.control || U.blocking() || F.ending || !finaleReady()) return;
    // the loading is a line on the north bank by the plank: walk up to it (or come back to it, after a fall)
    if ((F.book ? pl.pos.x > -1 && pl.pos.x < 40 && pl.pos.z < -4.8 : pl.pos.x > -1 && pl.pos.x < 14 && pl.pos.z < -4.8 && pl.pos.z > -12.2) && pl.pos.y < 1) finale();
  }
  function finale() {
    S.fin = true; S.cp = { area: 'canal', at: 'lock' }; save();
    if (!F.book) loading(); else if (!F.e_lock) startLockFight(); else if (!F.mercy) mercyCalls();
    // a reload in the middle of what came after her (the save holds mercy, but not the choice or the end): play it again
    else if (!F.gave && !F.burned) { pl.pos.set(9.6, 0, -8.6); pl.vel.set(0, 0, 0); mercyDown({ pos: v3(11.8, 0, -8.6) }, true); }
    else if (!F.ending) aftermath();
  }

  /* ---------- Nell, Sunday ---------- */
  function nellSunday() {
    if (nell) { face(nell, pl.pos.x, pl.pos.z); }
    if (F.ending) {
      const m = F.nell_mood;
      U.say([{ who: 'nell', text: 'Sixty-one, Dez. I counted them home myself.' }, { who: 'hero', text: 'You were always better at counting.' },
        m === 'angry' ? { who: 'nell', face: 'hurt', text: 'We still have to have that long talk.' } : m === 'kind' ? { who: 'nell', face: 'smirk', text: 'You told me to put the kettle on. It\'s been on since Friday.' } : { who: 'nell', text: 'Go home. Wherever that is now.' },
        F.burned ? { who: 'nell', face: 'hurt', text: 'And Dez? A man in a grey coat asked me what time the stall closes. I told him it doesn\'t.' } : { who: 'nell', face: 'hurt', text: 'And Dez? Whoever Tally gives that book to, they\'ll want the next one.' }], () => flag('nell_end'));
      return;
    }
    U.say([{ who: 'nell', text: finaleReady() ? 'Ten-fifty. Go on. I\'ll have every Kestrel courier I can raise on that bank by eleven.' : F.josie_note && !F.josie_done ? 'The back booth, Dez. She won\'t wait. She never waited.' :
      !F.hask_met ? 'Hask is in the diner. Counter, third stool. He\'s been on the same slice of pie since six.' : SC.pick(['Keep that barge in the cut, Dez. Lock or bridge.', 'The coffee\'s worse on Sundays. It\'s a tradition.']) }]);
  }

  /* ---------- the Owl Diner ---------- */
  function popDiner() {
    haskP = pruittP = josieP = null;
    const dot = person('dot', -2.2, 0, 2.7, PI, t => P.barkeep(t));
    W.addInteract({ id: 'dot', x: -2.2, y: 0, z: 0.0, r: 1.6, label: 'TALK', act: () => { face(dot, pl.pos.x, pl.pos.z); U.say([{ who: 'dot', text: F.ending ? 'On the house tonight, hon. Don\'t get used to it.' : SC.pick(['Coffee\'s a dime. Opinions are free and worth it.', 'Walt\'s had that pie since six. I\'ve stopped asking.', 'Len Pruitt orders the chops every night and leaves the fat. Thirty years.']) }]); } });
    if (!F.hask_done) { haskP = person('hask', -4.0, 0.27, 0.35, 0, t => P.seated(t), { solid: false });
      W.addInteract({ id: 'hask', x: -4.0, y: 0, z: -0.6, r: 1.6, label: 'TALK', marker: !F.hask_ok ? 'clue' : null, mh: 2.0, act: talkHask }); }
    if (!F.pruitt_done) { pruittP = person('pruitt', 5.7, 0, 0.75, PI, t => P.seated(t), { solid: false });
      W.addInteract({ id: 'pruitt', x: 4.1, y: 0, z: -0.2, r: 1.7, label: 'TALK', marker: !F.pruitt_met || F.proof ? 'clue' : null, mh: 2.0, act: talkPruitt }); }
    if (F.josie_note && !F.josie_done) seatJosie();
    person('civ2', -6.8, 0.27, 0.35, 0, t => P.seated(t + 2), { solid: false, look: false });
    person('civ5', 6.6, 0, -4.15, 0, t => P.seated(t + 5), { solid: false, look: false });
    W.addInteract({ id: 'juke', x: -7.6, y: 0, z: -3.4, r: 1.5, label: 'JUKEBOX', act: () => U.say([{ who: 'cap', text: SC.pick(['Somebody had put a nickel in for a ballad about a man who waits at a station. It had been playing, Dot said, since about 1949.', 'Twelve records, and every one of them about somebody leaving.']) }]) });
  }
  function seatJosie() {
    if (josieP && josieP.on) return;
    josieP = person('josie', 5.7, 0, 3.75, PI, t => P.seated(t), { solid: false });
    W.addInteract({ id: 'josie', x: 4.1, y: 0, z: 2.8, r: 1.7, label: 'SIT DOWN', marker: 'clue', mh: 2.0, when: () => !F.josie_done, act: talkJosie });
  }
  function talkHask() {
    if (F.hask_ok) { U.say([{ who: 'hask', text: 'Key\'s on the hook behind my door. Both paddles, mind. Open one and she only sulks.' }]); return; }
    pl.control = false; S.hk = S.hk || {}; const first = !F.hask_met; F.hask_met = 1;
    const menu = () => ({ who: 'hask', text: 'Anything else? My pie\'s getting cold. It\'s been getting cold since six.', choices: [
      { label: 'Show him the list.', when: () => F.c_list, fn: () => { S.hk.ok = true; }, lines: () => [
        { who: 'cap', text: 'I put the list on the counter between his cup and his pie. He read it the way men read the racing results, looking for one name and hoping not to find it.' },
        { who: 'cap', text: 'Twenty-second, typed: DAVID HASK.' }, { who: 'hask', face: 'hurt', text: 'Davey.' },
        { who: 'hask', face: 'hurt', text: 'He said he\'d found a church that would have him. I said good, somebody should. That was the last thing I said to him.' },
        { who: 'hask', face: 'angry', text: 'There\'s a key on the hook behind my door. Go to the gear at Lock 4 and wind both paddles open, and the pound runs out into the river. That barge\'ll sit in the mud till Tuesday.' },
        { who: 'hero', text: 'And you?' }, { who: 'hask', text: 'I\'m going to finish this pie. Then I\'m going to go and get my son.' }] },
      { label: '"Nell says you owe her forty dollars."', when: () => !S.hk.nell, fn: () => { S.hk.nell = 1; }, lines: () => [{ who: 'hask', face: 'smirk', text: 'And an apology. She can have the forty.' }, menu()] },
      { label: '"Who pays for the lock at eleven?"', when: () => !S.hk.who, fn: () => { S.hk.who = 1; }, lines: () => [{ who: 'hask', text: 'Long Night Holdings. Booked a month ago, cash. I don\'t ask what\'s in a barge. Barges don\'t answer.' }, menu()] },
      { label: '"Enjoy the pie."', lines: () => [] }] });
    const talk = then => U.say((first ? [] : [{ who: 'hask', text: 'You again.' }]).concat([menu()]), then);
    (first ? (go => SC.cine('sun.hask', () => { pl.control = false; go(); }, { control: false })) : (go => go()))(() => talk(() => {
      pl.control = true;
      if (S.hk.ok) { S.hk.ok = false; flag('hask_ok'); know('davey'); U.toast('*THE PADDLE KEY*: BEHIND THE LOCKHOUSE DOOR.', 3.4); } else { save(); objective(); }
    }));
  }
  S.cineHask = () => talkHask();   // for the tests
  function takeKey() {
    U.say([{ who: 'cap', text: 'The door gave to a shoulder, the way Hask said it would. On a hook behind it, a key the size of a spanner, on a loop of wire.' }, { who: 'hero', text: 'Lock 4. Both paddles.' }],
      () => { flag('key'); SC.audio.sfx('clue'); U.toast('*THE PADDLE KEY.* THE GEAR AT LOCK 4.', 3); });
  }
  function windPaddles() {
    scene(true); pl.setState('scripted'); pl.script = t => P.study(t); pl.scriptRate = 6;
    cam.move(v3(20.5, 3.4, 9.6), v3(10, -0.5, 0), v3(19.2, 3.0, 8.6), v3(8, -1, 0), 7, 44);
    SC.audio.sfx('door'); let k = 0; const def = W.area;
    W.dyn.push((t, dt) => { if (k >= 1 || W.area !== def) return; k = Math.min(1, k + dt / 4.5); def.drain(k * k * (3 - 2 * k)); if (Math.random() < dt * 6) FX.puff(v3(22, -1.4, SC.rand(-3, 3)), 2, 1.0, 0x9aa0a8); });
    run([0.8, n => U.say([{ who: 'cap', text: 'The gear fought me for a turn and a half and then gave. Under the gate the water found the way out and took it, all of it, with a noise like a long breath out.' }], n), 1.8,
      n => U.say([{ who: 'cap', text: 'The Shepherd went down with it and settled in the mud on her keel, a metre below anywhere she could go.' }, { who: 'hero', face: 'smirk', text: 'Sit, Shepherd. Stay.' }], n),
      n => { scene(false); flag('hask_done'); jobDone(); n(); }]);
  }
  function searchCabin() {
    pl.control = false;
    if (F.c_envelopes) { U.say([{ who: 'cap', text: 'The drawer was empty. The envelopes were in my pocket.' }], () => { pl.control = true; }); return; }
    U.say([{ who: 'cap', text: 'The cabin was off the latch. A coat, a thermos, a radio talking to nobody about the weather.' },
      { who: 'cap', text: 'In the drawer under the levers, a stack of brown envelopes, slit neatly along the top. LONG NIGHT HOLDINGS. On the top one, in pencil: 11:20. WITH THANKS.' },
      { who: 'hero', face: 'angry', text: 'Furniture, they\'ll have told him. Nobody gets hurt by a bridge.' }], () => echoCabin(() => { pl.control = true; know('envelopes'); F.proof = 1; save(); objective(); }));
  }
  function talkPruitt() {
    if (F.pruitt_done) { U.say([{ who: 'pruitt', text: 'The bridge stays down. I heard you.' }]); return; }
    pl.control = false; const first = !F.pruitt_met; F.pruitt_met = 1;
    const proof = lines => () => { S.pr = 1; return lines.concat([
      { who: 'pruitt', face: 'hurt', text: 'They said it was furniture. They said nobody gets hurt by a man sitting in a cabin for ten minutes with his hand on a lever.' },
      { who: 'hero', face: 'angry', text: 'Sixty people, Pruitt. They drilled air holes.' }, { who: 'pruitt', face: 'shock', text: '...Air holes.' },
      { who: 'hero', text: 'The bridge stays down tonight.' },
      { who: 'pruitt', face: 'hurt', text: 'The bridge stays down. I\'ll go and sit on it, if it makes you feel better. It makes me feel better.' }]); };
    const menu = () => ({ who: 'pruitt', text: 'Something else, friend?', choices: [
      { label: 'Put an envelope on the table.', when: () => F.c_envelopes, lines: proof([{ who: 'cap', text: 'I put it next to his chops. LONG NIGHT HOLDINGS. 11:20. WITH THANKS.' }, { who: 'pruitt', face: 'shock', text: 'That\'s a private arrangement.' }, { who: 'hero', text: 'So\'s a coffin.' }]) },
      { label: '"Tommy Rourke says you get an envelope instead of soup."', when: () => F.c_bridge && !F.c_envelopes, lines: proof([{ who: 'pruitt', face: 'hurt', text: 'The Rourke kid. He was a nice kid.' }, { who: 'hero', text: 'He still is. He went home to his aunt.' }]) },
      { label: '"What time does the bridge go up tonight?"', when: () => !S.prq, fn: () => { S.prq = 1; }, lines: () => [{ who: 'pruitt', text: 'When a boat asks. It\'s a bridge, friend. It doesn\'t keep a diary.' }, { who: 'hero', text: 'Somebody keeps one for it.' }, menu()] },
      { label: '"Enjoy your chops."', lines: () => [] }] });
    U.say((first ? [{ who: 'pruitt', text: 'Booth\'s taken, friend.' }, { who: 'hero', text: 'You work the lift bridge.' }, { who: 'pruitt', text: 'Somebody has to. It doesn\'t work itself.' }] : [{ who: 'pruitt', text: 'You again.' }]).concat([menu()]), () => {
      pl.control = true;
      if (S.pr) { S.pr = 0; F.proof = 1; flag('pruitt_done'); know('bridge'); if (pruittP) { FX.puff(v3(pruittP.x, 1, pruittP.z), 3, 0.7, 0x7a7a7a); pruittP.on = false; } U.toast('*THE BRIDGE STAYS DOWN.*', 3); jobDone(); }
      else { save(); objective(); }
    });
  }
  function talkJosie() {
    pl.control = false; if (josieP) josieP.face = 'neutral';
    const end = [{ who: 'josie', text: 'Do what you always do. Turn up where you\'re not wanted, and refuse to fall down.' },
      { who: 'cap', text: 'She put a dime on the table for the coffee and went out the front like a woman with nowhere in particular to be.' }];
    U.say([
      { who: 'josie', text: 'Sit down, Dez. You\'re looming. You always loomed.' }, { who: 'hero', text: 'Eleven years, Jo.' },
      { who: 'josie', face: 'hurt', text: 'Eleven years. Then on Friday night I hear you\'ve been shot three times and walked it off, and on Saturday you\'re delivering parcels.' },
      { who: 'hero', text: 'You booked the job.' }, { who: 'josie', text: 'I booked a courier. I asked for the one who never opens them.' },
      { who: 'hero', text: 'I opened it.' }, { who: 'josie', face: 'smirk', text: 'I know. I was counting on it.' },
      { who: 'hero', face: 'angry', text: 'Your name\'s on her list. In her hand.' },
      { who: 'josie', text: 'Because she knows. A year I\'ve been walking them out of that chapel one at a time, and Mother has decided to ship me with the rest. It\'s very tidy. Mother likes tidy.' },
      { who: 'hero', text: 'Tally wants her book.' },
      { who: 'josie', face: 'angry', text: 'Of course he does. Listen to me. It isn\'t a list, Dez. It\'s a deed.' },
      { who: 'josie', text: 'Everybody who signs it at the door signs themselves over. Whoever holds the book holds them. Mother holds it tonight. Mr. Tally works for somebody who collects.' },
      { who: 'hero', text: 'And if nobody holds it?' }, { who: 'josie', text: 'Burn it, and they belong to nobody. To themselves. Which on a good day is the same thing.' },
      { who: 'josie', text: 'Ten-fifty, at Lock 4. The Almoner reads them aboard, and he carries the book. I\'ll be in the line, because if I\'m not, she\'ll know.', choices: [
        { label: '"I\'m getting you out first."', lines: [{ who: 'josie', face: 'hurt', text: 'You\'re getting sixty-one out. I\'m one of them. Don\'t make me special, Dez. That\'s how they find you.' }].concat(end) },
        { label: '"And what do I do?"', lines: [{ who: 'josie', face: 'smirk', text: 'Don\'t wave.' }].concat(end) }] }], () => {
      if (josieP) josieP.on = false; flag('josie_done'); know('deed'); know('loading'); pl.control = true; chapter(4);
      if (!(F.hask_done && F.pruitt_done)) after(3.5, () => U.toast(F.hask_done ? 'THE BRIDGE IS STILL BOUGHT. *PRUITT, IF YOU WANT AN EASIER NIGHT.*' : 'THE LOCK IS STILL OPEN. *HASK, IF YOU WANT AN EASIER NIGHT.*', 4.5));
    });
  }

  /* ---------- the loading at Lock 4 ---------- */
  function loading() {
    scene(true); pl.place(2.4, 0, -9.6, PI / 2); pl.setState('scripted'); pl.script = t => P.idle(t); pl.scriptRate = 6;
    cam.move(v3(-1.8, 2.0, -11.2), v3(8.6, 1.4, -5.6), v3(1.2, 1.8, -11.9), v3(9.6, 1.5, -5.4), 14, 40);
    const names = [{ who: 'almoner', text: 'Feld, Abraham.' }, { who: 'almoner', text: 'Hask, David.' }].concat(F.tommy_done ? [{ who: 'almoner', text: 'Rourke, Thomas.' }, { who: 'almoner', text: '...Rourke, Thomas?' },
      { who: 'cap', text: 'Nobody answered. Across the river a boy was doing his aunt\'s crossword in pen.' }] : [{ who: 'almoner', text: 'Rourke, Thomas.' }, { who: 'cap', text: 'Somewhere back down the line Tommy Rourke said "here", with his eyes shut, the way he said the word at the door.' }]);
    run([0.8, n => U.say([{ who: 'cap', text: 'Ten-fifty. They had come down from the chapel two by two, in their coats, carrying nothing. The Almoner stood at the plank with the book open on his arm, and read them aboard.' }].concat(names, [
      { who: 'almoner', text: 'Calloway, J.' },
      { who: 'cap', text: 'She stepped out of the line. Red coat, the white streak, eleven years older. She didn\'t look at me. She was always good at that.', fn: () => { if (josieP) { josieP.z += 0.7; josieP.x += 0.4; josieP.face = 'neutral'; } } },
      { who: 'hero', face: 'angry', text: 'She\'s not on your list.' }, { who: 'almoner', text: 'The courier.' }, { who: 'hero', face: 'angry', text: 'She\'s on mine.' },
      { who: 'almoner', text: 'Brothers. Brothers! The book!' }]), n),
      n => { scene(false); runAlmoner(); n(); }]);
  }
  const ARUN = [{ x: 13.6, z: -7.4 }, { x: 19.6, z: -10.2 }, { x: 27, z: -11 }, { x: 33.6, z: -11.6 }, { x: 38.4, z: -9.8 }, { exit: true }];
  function runAlmoner() {
    if (almonerP) almonerP.on = false; scatter();
    const r = S.chase = SC.spawnEnemy('almoner', 10.1, 0, -5.6, null); r.route = ARUN.slice(); r.wi = 0; r.state = 'flee'; r.st = 0; r.model.group.scale.set(1, 1, 1);
    SC.audio.sfx('alert'); U.toast('THE ALMONER\'S RUNNING WITH THE BOOK. *CATCH HIM!*', 3); objective();
  }
  function bookTaken(r, caught) {
    S.chase = null; pl.vel.set(0, 0, 0); F.almoner_caught = caught ? 1 : 0;
    if (!caught) here(() => { josieP = person('josie', 37.2, 0, -11.0, Math.atan2(38.4 - 37.2, -9.8 + 11.0), t => P.idle(t)); person('almoner', 38.6, 0, -9.6, -2.2, () => P.sit(), { look: false, face: 'hurt' }); });
    after(caught ? 1.0 : 0.2, () => { scene(true); pl.setState('scripted'); pl.script = t => P.idle(t); pl.scriptRate = 6;
      if (!caught) { pl.place(34.6, 0, -11.4, PI / 2); cam.move(v3(33.4, 2.0, -7.4), v3(37.6, 1.2, -10.4), v3(33.0, 1.8, -8.0), v3(37.8, 1.1, -10.4), 6, 42); }
      U.say(caught ? [
        { who: 'cap', text: 'He went down on the cobbles and the book went skating. I got to it first. It was heavier than a book has any right to be.' },
        { who: 'almoner', text: 'You can\'t read it. Nobody reads it but Mother.' }, { who: 'hero', text: 'I\'m not going to read it.' },
        { who: 'cap', text: 'He crawled away into the mist. Behind me the line had broken, and something else was coming down the street instead.' }] : [
        { who: 'cap', text: 'He made the corner of the lockhouse and ran straight into a woman in a red coat, who put out one foot.' },
        { who: 'josie', face: 'smirk', text: 'Evening, Almoner.' },
        { who: 'cap', text: 'She picked the book up off the cobbles and threw it to me underhand, the way she used to throw me the house keys.' },
        { who: 'josie', text: 'Don\'t read it. Hold on to it. They\'re coming.' }], () => {
        if (r && !r.gone) { FX.puff(r.pos, 4, 1.0, 0x7a7a7a); r.remove(); }
        if (!caught && josieP) { FX.puff(v3(josieP.x, 1, josieP.z), 3, 0.8, 0x7a7a7a); josieP.on = false; }
        flag('book'); know('loading'); pl.model.setSatchel(true); scene(false); after(0.6, startLockFight);
      });
    });
  }
  function startLockFight() {
    if (F.e_lock || S.enc) return;
    // the bank between the road and the lock beams: nobody fights from the pockets between the beams
    const all = [[['usher', 22, -14.6], ['hollow', 18, -10.2], ['hollow', 26.4, -10.4], ['knifer', 30, -13.4]],
      [['usher', 12.6, -14.4], ['bruiser', 28.6, -10.4], ['hollow', 13.4, -12.4], ['knifer', 24, -11]],
      [['usher', 34, -14.2], ['usher', 19, -10.6], ['hollow', 30, -11], ['hollow', 14, -10.2], ['caller', 36.4, -11]]];
    const n = 3 - (F.hask_done ? 1 : 0) - (F.pruitt_done ? 1 : 0);
    ENC.lock = { id: 'lock', late: true, arena: [-1, -16, 40, -8.8], floor: 0, waves: n >= 3 ? all : n === 2 ? [all[0], all[2]] : [all[2]] };
    U.toast('THE LINE BROKE. *MERCY\'S MEN, OUT OF THE MIST.*', 3); SC.audio.sfx('alert'); startEnc('lock');
    if (F.rosa_done) after(9, () => { if (!S.enc) return; here(() => { const ro = person('rosa', 36.6, 0, -15.0, -2.4, t => P.talk(t), { solid: false }); U.barks([{ text: 'NOT MY ABE, YOU DON\'T!', who: { pos: v3(ro.x, 0, ro.z), h: 1.6 }, dur: 2.4 }]); }); });
    if (F.hask_ok) after(16, () => { if (S.enc) U.barks([{ text: 'THAT\'S MY LOCK, YOU DEVILS!', who: { pos: v3(35, 0, -15.6), h: 1.8 }, dur: 2.4 }]); });
  }
  /* ---------- Mother Mercy ---------- */
  function mercyCalls() {
    scene(true); pl.setState('scripted'); pl.script = t => P.guard(t); pl.scriptRate = 6; SC.clearEnemies();
    pl.place(8.6, 0, -9.6, Math.atan2(0.5 - 8.6, -15.4 + 9.6));
    let m; here(() => { m = person('mercy', 0.5, 0.33, -15.5, 0.3, t => P.mercy(t), { look: false }); });
    cam.move(v3(5.6, 1.5, -8.2), v3(0.5, 2.1, -15.2), v3(6.2, 1.4, -9.0), v3(0.5, 2.0, -15.4), 9, 34);
    const seen = F.mercy_seen; F.mercy_seen = 1; save();
    const lines = seen ? [{ who: 'mercy', text: 'Back again, courier. Death doesn\'t stick to your family.' }, { who: 'hero', face: 'angry', text: 'We\'re a slippery lot.' }] : [
      { who: 'cap', text: 'The chapel door opened by itself. Mother Mercy came down the steps the way the mist did, without hurrying, as if the street had been laid for her to come down it.' },
      { who: 'mercy', text: 'Courier. You have something of mine.' },
      { who: 'hero', text: 'Your deacon said that. Right before he came apart.' },
      { who: 'mercy', text: 'Deacon Voss was a hook on a string. I am the hand that holds the string.' },
      { who: 'mercy', text: 'Every name in that book came to my door hungry and went away fed. They signed because they were tired of being afraid. I took the fear and kept it for them. That is what a shepherd does.' },
      { who: 'hero', face: 'angry', text: 'Your shepherd\'s a barge. With crates in it.' },
      { who: 'mercy', text: 'A flock is an asset, child. Mr. Tally\'s employer knows it. So do the people who pay better.' },
      { who: 'hero', face: 'angry', text: 'Then I\'m foreclosing.' }];
    const talk = (n => seen ? U.say(lines, n) : SC.cine('sun.mercy', n, { keep: true }));
    run([0.8, n => talk(n), n => { cam.endCine(0.6);
      FX.ink(v3(m.x, m.y, m.z), 6, 1.2); m.on = false; scene(false); pl.setState('idle');
      const e = SC.spawnEnemy('mercy', 2.6, 0, -12.6, null); e.cool = 1.4;
      ENC.mercy = { id: 'mercy', boss: true, late: true, arena: [-1, -16, 40, -8.8], floor: 0, waves: [[]], wave: 0, wait: 0 }; e.enc = ENC.mercy; SC.lateUp(e); S.enc = ENC.mercy; S.mercyE = e; S.duel = {};
      U.boss(e, 'MOTHER MERCY'); objective(); chapter(5, 0.2); n(); }]);
  }
  SC.cineDef('sun.mercy', () => ({ title: 'Sunday: Mother Mercy', music: 'boss', shots: [
    { name: ['MOTHER MERCY', 'THE LONG NIGHT CHAPEL'], at: [5.6, 1.5, -8.2], look: [0.5, 2.1, -15.2], to: [6.2, 1.4, -9.0], lookTo: [0.5, 2.0, -15.4], fov: 34, lines: [
      ['vo', 'The chapel door opened by itself. Mother Mercy came down the steps the way the mist did, without hurrying, as if the street had been laid for her to come down it.'],
      ['vo', 'I\'d heard a lot about her in three days. None of it had prepared me for how kind she looked. That was the worst part.']] },
    { at: [3.4, 2.0, -11.5], look: [0.5, 2.45, -15.4], to: [3.2, 2.0, -11.8], fov: 30, lines: [
      ['mercy', 'Courier. You have something of mine.']] },
    { at: [5.9, 1.7, -11.4], look: [8.6, 1.55, -9.6], fov: 36, lines: [
      ['hero', 'Your deacon said that. Right before he came apart.']] },
    { at: [3.4, 2.0, -11.5], look: [0.5, 2.45, -15.4], to: [3.6, 1.95, -11.3], fov: 28, lines: [
      ['mercy', 'Deacon Voss was a hook on a string. I am the hand that holds the string.'],
      ['mercy', 'Every name in that book came to my door hungry and went away fed. They signed because they were tired of being afraid. I took the fear and kept it for them. That is what a shepherd does.']] },
    { at: [5.9, 1.7, -11.4], look: [8.6, 1.55, -9.6], fov: 34, lines: [
      ['hero', 'Your shepherd\'s a barge. With crates in it.']] },
    { at: [4.0, 1.8, -11.0], look: [0.5, 2.3, -15.4], fov: 36, lines: [
      ['mercy', 'A flock is an asset, child. Mr. Tally\'s employer knows it. So do the people who pay better.']] },
    { at: [10.8, 1.4, -7.6], look: [4.5, 1.6, -12.6], fov: 42, lines: [
      ['hero', 'Then I\'m foreclosing.'], ['vo', 'I\'d never foreclosed on anybody in my life. I\'d seen it done. You mostly have to sound sure.']] }] }));
  /* the end of each night: a few shots, what it cost, and a line toward tomorrow; then the card */
  // a night's last scene: if a word with somebody was started in the moment before it, the scene waits for it to finish
  function closing(id, then) { if (U.dlg || U.pg) { after(0.3, () => closing(id, then)); return; } fade(false); SC.cine(id, then); }
  SC.cineDef('sat.end', () => ({ title: 'Saturday: the end of the night', music: 'street', shots: [
    { card: 'SATURDAY  \u00b7  2:40 AM', at: [-9.6, 1.85, 11.2], look: [-16.2, 1.4, 8.2], to: [-10.1, 1.8, 10.6], fov: 38, lines: [
      ['vo', 'Saturday ended the way they all do on Canal Street: Nell pouring coffee nobody asked for, and me pretending to drink it.'],
      ['vo', 'Sixty crates in a crypt. Sixty-one names on a list. The sixty-first was Josie\'s, written in by hand.']] },
    { at: [13.6, 2.4, 9.8], look: [26.5, 0.6, -1.5], to: [12.4, 2.6, 9.0], fov: 46, lines: [
      ['vo', 'Mother Mercy was counting on Sunday. So was I. The difference was, she\'d done this before.']] }] }));
  SC.cineDef('sun.end', () => ({ title: 'Sunday: the end of the night', music: 'still', shots: [
    { card: 'SUNDAY  \u00b7  11:58 PM  \u00b7  LOCK 4', at: [13.2, 3.2, 6.8], look: [24, 0.8, 0], to: [14.4, 3.0, 6.0], fov: 44, lines: [
      ['vo', 'The book burned green, and sixty-one people belonged to nobody. Tally wrote me down as in arrears.', () => F.burned],
      ['vo', 'I\'d been in arrears before. It\'s a neighbourhood like any other. The rent\'s just higher.', () => F.burned],
      ['vo', 'The book went under Tally\'s arm, and my account stayed in good standing. The sixty-one went home anyway, for now.', () => !F.burned],
      ['vo', '"For now" was doing a lot of work in that sentence. I tried not to think about how much.', () => !F.burned]] },
    { at: [20.2, 1.6, 3.6], look: [24.2, 1.45, 0], to: [20.8, 1.6, 3.0], fov: 38, lines: [
      ['vo', 'Josie says Mr. Tally works for somebody who collects. Not just books.'],
      ['vo', 'I had a feeling Monday was going to introduce us.']] }] }));
  SC.cineDef('mon.end', () => ({ title: 'Monday: the end of the night', music: 'still', shots: [
    { card: 'MONDAY  \u00b7  1:30 AM  \u00b7  THE HOUSE ON THE RISE', at: [-5.2, 6.6, -10.8], look: [0, 4.4, -17.4], to: [-4.6, 6.4, -11.4], fov: 40, lines: [
      ['vo', 'I took her terms. One name a night, collected. It\'s honest work, as long as you don\'t look at it too closely.', () => F.deal === 'took'],
      ['vo', 'I told her no. I don\'t think the people who hold the pen hear that word much. She wrote it down anyway.', () => F.deal !== 'took']] },
    { at: [0, 2.4, 8.8], look: [0, 1.8, -2], fov: 46, lines: [
      ['vo', 'The first name in her book was Otis Greer. I\'d known him thirty years.'],
      ['vo', 'In thirty years he never once let me pay for a drink. I was starting to understand why.']] }] }));
  SC.cineDef('tue.end', () => ({ title: 'Tuesday: the end of the night', music: 'still', shots: [
    { card: 'TUESDAY  \u00b7  CLOSING TIME', at: [-6.2, 2.0, 11.4], look: [-9.2, 3.9, 17.9], to: [-6.8, 2.2, 12.2], fov: 38,
      setup: () => { pl.place(-8.2, 0, 15.4, PI); pl.setState('scripted'); pl.scriptRate = 5; pl.script = t => P.idle(t); }, lines: [
      ['vo', 'Otis went out into the rain without his coat. The Lethe\'s sign was off for the first time in thirty years.', () => F.otis === 'taken'],
      ['vo', 'I stood under it a long time. Nobody came in off the river. Nobody poured them one.', () => F.otis === 'taken'],
      ['vo', 'Otis was still behind his bar. Thirty-one years of drinks on the house were on my account now.', () => F.otis !== 'taken'],
      ['vo', 'Dead men drink free, he says. It turns out somebody always pays. This time it was me.', () => F.otis !== 'taken']] },
    { at: [9, 1.7, 9.2], look: [-9.2, 3.4, 17.9], to: [11, 2.2, 8.8], fov: 44, lines: [
      ['vo', 'Mrs. Calder would have another name for me tomorrow night.'],
      ['vo', 'I already didn\'t want to know whose.']] }] }));
  S.mercyCalls = mercyCalls; S.meetCalder = () => meetCalder();   // for the tests
  function mercyDown(e, again) {
    if (F.mercy && !again) return;
    const at = e.pos.clone(); S.enc = null; U.boss(null); SC.clearEnemies(); flag('mercy');
    scene(true); pl.setState('scripted'); pl.script = t => P.idle(t); pl.scriptRate = 5; pl.model.setSatchel(true);
    const yaw = Math.atan2(at.x - pl.pos.x, at.z - pl.pos.z); pl.yaw = yaw;
    const fx = Math.sin(yaw), fz = Math.cos(yaw), mx0 = (pl.pos.x + at.x) / 2, mz0 = (pl.pos.z + at.z) / 2;
    // the scene is shot side-on from whichever side of the two of them has room; Josie stands on the camera's side of
    // Dez, Tally and the men in grey on the far side, so nobody stands between the lens and the woman on her knees
    const sd = W.ray(mx0, 1.5, mz0, fz, 0, -fx, 6) >= W.ray(mx0, 1.5, mz0, -fz, 0, fx, 6) ? 1 : -1, rx = -fz * sd, rz = fx * sd;
    let m, a1, a2, jo; here(() => {
      m = person('mercy', at.x, 0, at.z, yaw + PI, () => P.kneel(), { look: false, solid: false });
      a1 = person('adjuster', at.x + rx * 1.2 + fx * 0.8, 0, at.z + rz * 1.2 + fz * 0.8, yaw + PI, t => P.idle(t), { look: false, solid: false }); a2 = person('adjuster', at.x - rx * 1.2 + fx * 0.8, 0, at.z - rz * 1.2 + fz * 0.8, yaw + PI, t => P.idle(t), { look: false, solid: false });
      jo = person('josie', pl.pos.x - rx * 1.4 - fx * 0.6, 0, pl.pos.z - rz * 1.4 - fz * 0.6, yaw, t => P.idle(t));
      [a1, a2].forEach(p => { p.on = false; });
    });
    S.stage = [m, a1, a2, jo];
    { const cx = at.x + rx * 2.4 - fx * 0.6, cz = at.z + rz * 2.4 - fz * 0.6; showClerk(cx, 0, cz, Math.atan2(pl.pos.x - cx, pl.pos.z - cz)); }
    const c0 = v3(mx0 - fx * 0.5 - rx * 5.0, 1.6, mz0 - fz * 0.5 - rz * 5.0), l0 = v3(mx0 + rx * 0.9 - fx * 0.75, 1.05, mz0 + rz * 0.9 - fz * 0.75);
    cam.move(c0, l0, c0.clone().addScaledVector(v3(rx, 0, rz), 0.4), l0, 12, 42);
    const give = [{ who: 'hero', text: 'We had a deal.' }, { who: 'clerk', text: 'We did. It is a pleasure to do business with a man who reads the terms.' },
      { who: 'cap', text: 'He put her book under his arm, next to his own. Down by the plank, sixty people stood very still, as if somebody had changed hands over their heads without asking.' },
      { who: 'josie', face: 'hurt', text: 'You just sold them, Dez. To a better class of buyer.' }, { who: 'hero', face: 'hurt', text: 'I bought us time.' }, { who: 'josie', text: 'That\'s what they all say at the door.' }];
    const burn = [{ who: 'hero', face: 'angry', text: 'Nobody holds them.' },
      { who: 'cap', text: 'There was a fire going in a drum by the lockhouse. Mother\'s book went in spine first and burned slow and green, the way old paper does when it has a great deal to say.', fn: () => { FX.burst(v3(33.4, 1.4, -13.2), 0x8aff9a, 2.4); FX.light && FX.light(v3(33.4, 1.4, -13.2), 0x8aff9a, 160, 1.4); SC.audio.sfx('dissolve'); } },
      { who: 'clerk', text: '...That was not yours to close, Mr. Calloway.' }, { who: 'hero', face: 'angry', text: 'It wasn\'t yours to open.' },
      { who: 'clerk', text: 'My employer will make a note of it. Your account is in arrears. You will be hearing from us.' }, { who: 'cap', text: 'He wrote something down. Then he wasn\'t there.' },
      { who: 'josie', face: 'smirk', text: 'You never could leave a thing alone.' }];
    run([0.8, n => U.say([
      { who: 'cap', text: 'She went down on her knees on the wet stones and stayed there, the way people in her line of work are always asking other people to.' },
      { who: 'clerk', text: 'Good evening, Mr. Calloway. Mother Mercy. You are overdrawn, madam.' },
      { who: 'mercy', text: 'Tally. You always come at the end. Like the bill.' }, { who: 'clerk', text: 'It is when I am needed.' },
      { who: 'cap', text: 'Two men in grey came out of the mist without seeming to walk out of it. They helped her up very politely. Then they were not there, and neither was she.', fn: () => { [a1, a2].forEach(p => { p.on = true; FX.ink(v3(p.x, 0, p.z), 4, 1); }); after(1.6, () => { [m, a1, a2].forEach(p => { FX.ink(v3(p.x, 0, p.z), 5, 1.2); p.on = false; }); SC.audio.sfx('shade'); }); } },
      { who: 'clerk', text: 'The book, Mr. Calloway. It is midnight in an hour, and your account stands open on it.' },
      { who: 'josie', face: 'hurt', text: 'Dez. Don\'t.' },
      { who: 'hero', text: 'Sixty-one names. One of them hers.', choices: [
        { label: 'Give Mr. Tally the book.', fn: () => { F.gave = 1; }, lines: give },
        { label: 'Burn it.', fn: () => { F.burned = 1; }, lines: burn }] }], n),
      n => { hideClerk(); pl.model.setSatchel(false); save(); n(); }, 0.6, n => { aftermath(); n(); }]);
  }
  /* ---------- after: the hold opened, everybody walked home, two people on a lock gate ---------- */
  function aftermath() {
    fade(true);
    run([0.6, n => {
      (S.stage || []).forEach(p => { if (p) p.on = false; }); SC.clearEnemies();
      here(() => {
        person('nell', 13.6, 0, -8.6, -2.4, t => P.talk(t)); person('civ1', 15.0, 0, -9.6, PI, t => P.idle(t)); person('civ3', 12.4, 0, -10.2, PI / 2, t => P.idle(t + 1));
        person('civ0', 10.6, 0, -6.2, -PI / 2, t => P.idle(t + 2)); person('civ5', 11.4, 0, -7.0, PI, t => P.study(t)); person('civ2', 16.2, 0, -12.6, 0.4, t => P.idle(t + 3));
        if (F.rosa_done) { person('rosa', 18.6, 0, -10.2, -PI / 2, t => P.talk(t)); person('abe', 17.6, 0, -10.2, PI / 2, t => P.idle(t)); }
        if (F.hask_ok) { person('hask', 21.3, 0, -12.0, -2.6, t => P.talk(t)); person('davey', 20.6, 0, -12.9, 0.5, t => P.idle(t)); }
      });
      n(); }, 0.35,
      n => { fade(false); const a = shot(6.2, 3.0, -15.0, 17.5, 0.6, -6.5, 46, 768, 520), b = F.rosa_done ? shot(17.8, 1.65, -7.8, 18.1, 1.45, -10.2, 34, 768, 520) : F.hask_ok ? shot(22.6, 1.65, -9.8, 21.0, 1.4, -12.4, 34, 768, 520) : shot(12.4, 1.7, -6.4, 12.8, 1.4, -9.6, 36, 768, 520);
        U.page({ cols: '1.35fr 1fr', rows: '1fr', panels: [
          { img: a, area: '1 / 1 / 2 / 2', cap: 'ELEVEN O\'CLOCK. LOCK 4.', cap2: (F.hask_done ? 'The Shepherd sat in the mud with her hold open, ' : 'The Shepherd stayed in the cut with her hold open, ') + 'and Nell came down Canal Street at the head of every Kestrel courier she could raise, bike lamps lit, to walk the sixty home one at a time.' },
          F.rosa_done ? { img: b, area: '1 / 2 / 2 / 3', cap: '"Abe. Abe, it\'s me."', cap2: 'He looked at the hat a long time before he looked at her. Then he put it on. Then he knew her.', cap2Cls: 'w' }
            : F.hask_ok ? { img: b, area: '1 / 2 / 2 / 3', cap: 'Walt Hask found his boy by the gate.', cap2: 'He didn\'t say anything at all, which for Hask was a speech.', cap2Cls: 'w' }
              : { img: b, area: '1 / 2 / 2 / 3', cap: 'Some of them knew where home was.', cap2: 'Some of them had to be told. Nell told them.', cap2Cls: 'w' }] }, n); },
      n => { fade(true); n(); }, 0.4,
      n => { here(() => { josieP = person('josie', 24, 0.02, -0.9, PI / 2, t => P.idle(t), { look: false }); });
        pl.place(24, 0.02, 0.8, PI / 2); pl.setState('scripted'); pl.script = t => P.idle(t); pl.scriptRate = 6; n(); }, 0.35,
      n => { fade(false); josieP.face = 'smirk'; const a = shot(20.2, 1.55, 3.6, 24.2, 1.45, 0, 40, 768, 520); josieP.face = 'hurt'; const b = shot(26.6, 1.62, -2.6, 24, 1.55, -0.6, 30, 768, 520);
        U.page({ cols: '1.3fr 1fr', rows: '1fr', panels: [
          { img: a, area: '1 / 1 / 2 / 2', cap: 'LATER. THE WALKWAY OVER THE LOCK GATE.', cap2: '"You\'re still dead, you know."  "I\'d noticed."' },
          { img: b, area: '1 / 2 / 2 / 3', cap: '"Tally works for somebody who collects, Dez. Not just books."', capCls: 'w', cap2: '"Then I\'d better find out who."', cap2Cls: 'w' }] }, n); },
      n => { scene(false); flag('ending'); S.cp = { area: 'canal', at: 'cross' }; save(); SC.cine('sun.end', endPartTwo); n(); }]);
  }
  /* ======================= MONDAY: the account comes due =======================
     Dusk at Nell's stall. Men in grey come out of the fog to collect; one of them drops a card with an address on a
     hill the city does not have. At midnight a stair goes up out of the west wall of Canal Street. At the top of the
     Rise, a house with its lights on, and somebody inside who holds the pen. */
  S.startMonday = function () {
    U.closeMenu(); timers.length = 0; SC.clearEnemies(); S.enc = null; S.wager = null;
    F.monday = 1; F.ch_m6 = 0; G.setTime('monday'); S.cp = { area: 'canal', at: 'start' }; pl.hp = pl.maxHp(); pl.chance = 1;
    enter('canal', 'start'); scene(true); fade(false); save();
    SC.cine('mon.open', () => { scene(false); after(0.4, () => U.chapter(10, 'THE ACCOUNT', 'MONDAY')); objective(); });
  };
  function mondayGoal() {
    if (!F.m_nell) return ['NELL\'S STALL. SHE\'LL HAVE HEARD THINGS.', aim('canal', -15.6, 0, 7.6)];
    if (!F.m_grey) return S.enc ? ['THE MEN IN GREY', null] : ['THE MEN IN GREY. NELL\'S STALL.', aim('canal', -15.6, 0, 7.6)];
    if (!F.c_card) return ['ONE OF THEM DROPPED SOMETHING', S.cardAt ? aim('canal', S.cardAt[0], 0, S.cardAt[1]) : null];
    if (!F.midnight) return ['THE CARD. READ IT AGAIN.', S.cardAt ? aim('canal', S.cardAt[0], 0, S.cardAt[1]) : aim('canal', -14, 0, 11.6)];   // only after a reload in the middle of reading it
    if (!F.v_hill) return ['THE WEST END OF CANAL STREET. THERE WAS ONLY BRICK THERE.', aim('canal', -40.2, 0, 12)];
    if (!F.m_patrol) return ['UP THE RISE', aim('hill', 31, 6.4, -2)];
    if (!F.m_door) return ['THE HOUSE AT THE TOP', aim('hill', -3, 9.6, -17.8)];
    if (!F.m_met) return ['UP THE STAIRS. SHE\'S WAITING.', aim('house', 0, 3.6, -15.2)];
    if (!F.m_deal) return ['MRS. CALDER', aim('house', 0, 3.6, -15.2)];
    return ['MONDAY\'S DONE. ON TO TUESDAY FROM THE PAUSE MENU.', null];
  }
  function popCanalMonday() {
    mark('cross', -9.2, 0, 9.4);
    nell = person('nell', -15.4, 0, 7.7, 0.63, t => P.idle(t), { face: 'hurt' });
    W.addInteract({ id: 'mnell', x: -15.1, y: 0, z: 8.4, r: 2.0, label: 'TALK', marker: 'clue', mh: 2.2, when: () => !F.m_nell, act: mondayNell });
    W.addInteract({ id: 'mnell2', x: -15.1, y: 0, z: 8.4, r: 2.0, label: 'TALK', marker: F.m_notices && !F.m_notices_done ? 'clue' : null, mh: 2.2, when: () => F.m_nell && F.m_grey && !S.enc, act: () => F.m_notices && !F.m_notices_done ? noticesToNell() : U.say([{ who: 'nell', face: 'hurt', text: F.c_card && !F.m_notices ? SC.pick(['Three doors, Dez. Hask\'s, Pruitt\'s, and the Owl\'s.', F.midnight ? 'I don\'t like that stair, Dez. Stairs should go somewhere you can see.' : 'There\'s no Rise in this city.']) : F.midnight ? 'I don\'t like that stair, Dez. Stairs should go somewhere you can see.' : F.c_card ? 'There\'s no Rise in this city. I\'ve lived here forty years.' : 'Still here. Somebody has to keep the coffee hot.' }]) });
    W.addInteract({ id: 'mgrey', x: -15.1, y: 0, z: 8.4, r: 2.0, label: 'TALK', marker: 'clue', mh: 2.2, when: () => F.m_nell && !F.m_grey && !S.enc, act: greyAgain });
    if (F.m_grey && !F.midnight) dropCard();
    NOTICES.forEach(n => W.addInteract({ id: 'mn_' + n.id, x: n.at[0], y: 0, z: n.at[1], r: 1.7, label: 'LOOK', marker: 'clue', mh: 2.0, when: () => F.c_card && !F['mn_' + n.id], act: () => readNotice(n) }));
  }
  function mondayNell() {
    pl.control = false;   // m_nell is saved when she has had her say: a game shut in the middle plays it again
    talkers.forEach(tk => tk.ps.forEach(p => { p.on = false; })); talkers = [];   // the street goes indoors when the grey men come
    if (nell) { face(nell, pl.pos.x, pl.pos.z); nell.pose = t => P.talk(t); }
    U.say([{ who: 'nell', face: 'smirk', text: 'You look worse on a Monday.' }, { who: 'hero', text: 'Everybody does.' },
      { who: 'nell', text: 'Josie?' }, { who: 'hero', face: 'smirk', text: 'Asleep in my chair with her shoes on. Eleven years and she still does that.' },
      { who: 'nell', face: 'hurt', text: F.burned ? 'There\'ve been men in grey up and down the street since noon. Polite. Hats on. Asking after a courier who burns other people\'s property.' : 'There\'ve been men in grey up and down the street since noon. Polite. Hats on. Asking after a courier who keeps his word, and whether he\'d care to keep it again.' },
      { who: 'nell', face: 'shock', text: 'Dez. Behind you.' },
      { who: 'cap', text: 'They came out of the fog in a line, the same hat, the same coat, the same face that was not quite a face, like a column of figures adding up.' }], () => {
      if (nell) nell.pose = t => P.idle(t); flag('m_nell'); pl.control = true; startEnc('grey1');
      after(0.8, () => U.barks([{ text: 'MR. CALLOWAY. YOUR ACCOUNT.', who: SC.enemies.find(e => e.kind === 'grey') || null, dur: 2.4 }, { text: 'IT\'S CLOSED.', dur: 1.8 }]));
      after(2.4, () => { if (!F.tip_grey && S.enc) { F.tip_grey = 1; U.toast('THEY GUARD A PLAIN BLOW FROM THE FRONT. *GET ROUND THEM, THROW THEM, COUNTER THEM,* OR HIT HARD.', 5); } });
    });
  }
  /* lost to the grey men: back at Nell's stall, they come out of the fog again */
  function greyAgain() {
    pl.control = false; if (nell) { face(nell, pl.pos.x, pl.pos.z); nell.pose = t => P.talk(t); }
    U.say([{ who: 'nell', face: 'shock', text: 'They\'re still out there, Dez. Behind you.' }], () => {
      if (nell) nell.pose = t => P.idle(t); pl.control = true; startEnc('grey1');
      after(0.8, () => U.barks([{ text: 'MR. CALLOWAY. YOUR ACCOUNT.', who: SC.enemies.find(e => e.kind === 'grey') || null, dur: 2.4 }]));
    });
  }
  function dropCard() {
    const at = S.cardAt || [-14, 11.6]; S.cardAt = at;
    here(() => W.addInteract({ id: 'card', x: at[0], y: 0, z: at[1], r: 1.8, label: 'LOOK', marker: 'clue', mh: 0.9, when: () => !F.midnight && !S.scene && pl.control, act: readCard }));
  }
  function readCard() {
    pl.control = false; know('card');
    U.say([{ who: 'cap', text: 'A card, face down on the wet stones where the last of them went into the fog. Thick, cream, the corners sharp enough to cut.' },
      { who: 'cap', text: 'Engraved, not printed: *No. 1, The Rise. Midnight. Bring nothing.*' },
      { who: 'nell', face: 'hurt', text: 'There\'s no Rise in this city, Dez. It\'s flat from the river to the gasworks. I\'ve lived here forty years.' },
      { who: 'hero', text: 'Then I\'ll wait and see if it turns up.' },
      { who: 'nell', text: 'They left more than that. Grey cards on three doors down the street: Hask\'s, Pruitt\'s, and the Owl\'s. FINAL NOTICE, in that nice engraving.' },
      { who: 'hero', face: 'angry', text: 'I\'ll see to them.' }], () => {
      run([0.3, n => { fade(true); n(); }, 1.0, n => U.say([{ who: 'cap', text: 'Nell shut the stall at eleven. Dez stayed. At midnight the fog thinned for a minute, the way it does, and at the west end of Canal Street, where there had only ever been a brick wall, there was a stair going up.' }], n),
        n => { F.midnight = 1; S.cp = { area: 'canal', at: 'start' }; enter('canal', 'start'); save(); fade(false); pl.control = true; n(); }, 0.8,
        n => { U.toast('MIDNIGHT. AT THE WEST END OF CANAL STREET, *A LIGHT WHERE THERE WAS BRICK.*', 4.5); objective(); n(); }]);
    });
  }
  /* on the side, Monday: the grey men pinned a card to three doors. Take them down before anybody reads them */
  const NOTICES = [
    { id: 'owl', at: [-32, 14.9], text: () => '*FINAL NOTICE. The Owl Diner: its stools, its coffee, and the hours of everybody who ever sat up all night in it.*' },
    { id: 'cab', at: [-20.7, 6.9], text: () => F.pruitt_done ? '*FINAL NOTICE. L. Pruitt. One bridge, kept down on Sunday night against instructions. Eleven years of envelopes, received.*' : '*FINAL NOTICE. L. Pruitt. Eleven years of envelopes, received. Services, owed.*' },
    { id: 'lock', at: [35, -14.6], text: () => F.hask_done ? '*FINAL NOTICE. W. Hask, lock-keeper. One pound of water, let go on Sunday night without leave.*' : '*FINAL NOTICE. W. Hask, lock-keeper. Forty years of keeping a lock. The keeping, owed.*' }];
  function readNotice(n) {
    pl.control = false; F['mn_' + n.id] = 1; const got = NOTICES.filter(q => F['mn_' + q.id]).length;
    U.say([{ who: 'cap', text: 'A grey card, pinned at eye height where whoever opens up in the morning would see it first. ' + n.text() },
      got === 1 ? { who: 'cap', text: 'Dez took it down and put it in his coat. The pin went in the canal.' } : got === 3 ? { who: 'hero', text: 'That\'s three. Nell can have them for her stove.' } : { who: 'cap', text: 'It went in his coat with the other.' }], () => {
      pl.control = true; if (got === 3) flag('m_notices'); else save(); SC.audio.sfx('clue'); U.toast('FINAL NOTICES: *' + got + ' OF 3*', 2.4); objective(); });
  }
  function noticesToNell() {
    pl.control = false; if (nell) { face(nell, pl.pos.x, pl.pos.z); nell.pose = t => P.talk(t); }
    U.say([{ who: 'hero', text: 'Three notices. For your stove.' }, { who: 'nell', face: 'hurt', text: 'They\'ll still owe whatever it is, Dez.' },
      { who: 'hero', text: 'I know.' }, { who: 'nell', face: 'smirk', text: 'But they\'ll open up in the morning without knowing. That\'s worth something. That\'s worth most things.' },
      { who: 'cap', text: 'She fed the cards to the stove one at a time and poured him a coffee he didn\'t need, and wouldn\'t let him pay for it.' }], () => {
      if (nell) nell.pose = t => P.idle(t); pl.control = true; pl.hp = pl.maxHp(); pl.chance = 1; flag('m_notices_done'); SC.audio.sfx('path');
      U.toast('NELL\'S COFFEE: *HEALED*, AND YOUR *SECOND CHANCE* BACK.', 3.2); objective(); });
  }
  /* the Rise: a patrol on the second landing, a gate, and the house */
  let patrolP = [];
  const PATROL = [[31.6, -2.4, 0], [34.2, 0.4, -2.4], [29.4, 1.2, 2.2], [33.4, -6.2, 0.8]];
  function popHill() {
    after(0.6, () => { if (!F.ch_m7) { F.ch_m7 = 1; save(); U.chapter(11, 'THE RISE', 'MONDAY'); } });
    if (F.m_patrol && W.hillGate) { W.hillGate.open = true; W.hillGate.k = 1; W.hillGate.sol.on = false; W.hillGate.g.rotation.y = -1.5; W.hillGate.g.position.set(25.7, 6.4, -11.2); }
    patrolP = []; if (!F.m_patrol) PATROL.forEach((p, i) => patrolP.push(person('grey', p[0], 6.4, p[1], p[2], t => P.idle(t * 0.4 + i), { look: false, face: 'neutral' })));
    W.addInteract({ id: 'door', x: -3, y: 9.6, z: -18.1, r: 1.6, label: 'KNOCK', marker: 'clue', mh: 2.6, when: () => F.m_patrol && !F.m_door, act: theDoor });
    W.addInteract({ id: 'gateL', x: 28.2, y: 6.4, z: -9, r: 1.8, label: 'GATE', when: () => !F.m_patrol, act: () => { SC.audio.sfx('deny'); U.toast('LOCKED. *THE GREY MEN WILL HAVE THE KEY.*', 2.6); } });
  }
  function patrolTick() {
    if (W.areaId !== 'hill' || F.m_patrol || S.enc || !pl.control || !patrolP.length) return;
    if (pl.pos.y < 6 || pl.pos.x < 25.5) return;
    U.barks([{ text: 'THE HOUSE IS NOT RECEIVING, MR. CALLOWAY.', who: { pos: v3(patrolP[0].x, 6.4, patrolP[0].z), h: 1.9 }, dur: 2.6 }, { text: 'I\'M NOT VISITING.', dur: 1.8 }]);
    patrolP.forEach(p => { FX.ink(v3(p.x, 6.4, p.z), 3, 0.9); p.on = false; }); patrolP = [];
    F.m_patrol_seen = 1; S.cp = { area: 'hill', at: 'stair' }; save(); startEnc('patrol');   // a fall here starts again at the foot of the Rise, not back on Canal Street
  }
  function theDoor() {
    scene(true); cam.orbit(v3(-3, 10.8, -18.4), 4.6, 0.12, 0.7, PI + 0.4, 42);
    const knew = SC.rumoursKnown ? SC.rumoursKnown(F).length : 0;
    U.say([{ who: 'cap', text: 'Dez knocked. Three times, the way the police do and the dead don\'t.' },
      { who: 'cap', text: 'The door opened by itself. A hall, a clock in it that had stopped at a quarter to twelve, a smell of lilies and ink.' },
      { who: 'cap', text: 'A woman\'s voice, from somewhere up the stairs: *"Come in, Mr. Calloway. Wipe your feet. Three days dead and you still bring the street in with you."*' },
      { who: 'hero', face: 'angry', text: 'Who are you?' },
      { who: 'cap', text: F.burned ? '*"The one whose book you burned. We will have to talk about the price of paper."*' : '*"The one you brought a book to. That was thoughtful. I have come about the rest of them."*' },
      { who: 'cap', text: knew >= 5 ? '*"Mr. Tally tells me you have been asking the whole street who he works for. You might have asked me. I hold the pen."*' : '*"I hold the pen, dear. Mr. Tally only keeps the books."*' },
      { who: 'hero', text: 'He tells you a lot.' },
      { who: 'cap', text: '*"He tells me everything. That is what a clerk is for. Come up. And shut the door behind you: it lets the fog in."*' },
      { who: 'cap', text: 'Dez went in. The door shut behind him without anybody touching it.' }], () => { scene(false); flag('m_door'); S.cp = { area: 'house', at: 'hall' }; S.go('house', 'hall'); });
  }
  /* the grey men talk while they work: politely, and never about anything but the account */
  const GREY_SAY = { swing: ['HOLD STILL, MR. CALLOWAY.', 'THIS IS FOR YOUR OWN GOOD.', 'ARREARS.', 'SIGN HERE.', 'PLEASE DO NOT STRUGGLE. IT ADDS INTEREST.'],
    block: ['NO.', 'NOTED.', 'PLEASE DO NOT DO THAT.', 'THAT WAS IMPRUDENT.', 'ENTERED IN THE MARGIN.'] };
  function greyVoices(rdt) {
    S.greyT = (S.greyT || 0) - rdt; if (S.greyT > 0 || !S.enc) return;
    const e = SC.enemies.find(x => x.kind === 'grey' && x.state === 'windup' && !x.saidWind && x.st < 0.15); if (!e || Math.random() > 0.45) { if (e) e.saidWind = true; return; }
    e.saidWind = true; S.greyT = 4.5; U.barks([{ text: SC.pick(GREY_SAY.swing), who: e, dur: 1.6, voice: 'grey' }]);
  }
  SC.on('guarded', e => { if ((S.greyT || 0) > 0 || Math.random() > 0.5) return; S.greyT = 3.5; U.barks([{ text: SC.pick(GREY_SAY.block), who: e, dur: 1.4, voice: 'grey' }]); });
  /* Inside: Mrs. Calder, who holds the pen. Questions first, as many as Dez likes; then her terms */
  let hollo = null;
  function popHouse() {
    after(0.6, () => { if (!F.ch_m12) { F.ch_m12 = 1; save(); U.chapter(12, 'THE PEN', 'MONDAY'); } });
    hollo = person('holloway', 0, 3.6, -18.2, 0, t => F.m_met ? P.idle(t) : P.study(t), { look: true, face: 'neutral' });
    W.addInteract({ id: 'hollo', x: 0, y: 3.6, z: -15.4, fx: 0, fz: -18.2, r: 2.2, label: 'TALK', marker: 'clue', mh: 2.4, when: () => !F.m_deal, act: meetCalder });
    W.addInteract({ id: 'hollo2', x: 0, y: 3.6, z: -15.4, fx: 0, fz: -18.2, r: 2.2, label: 'TALK', when: () => F.m_deal, act: () => U.say([{ who: 'holloway', text: SC.pick(['Tuesday night, Mr. Calloway. The Lethe. Mind the step.', 'You are still here. The fog does not wait, and neither, I find, do I.', 'Mr. Tally will be at the marks. Do try not to make him smile; it frightens the customers.']) }]) });
    if (!F.m_inside) flag('m_inside');
  }
  SC.cineDef('mon.holloway', () => ({ title: 'Monday: Mrs. Calder', music: 'still', shots: [
    { at: [-5.2, 6.6, -10.8], look: [0, 4.4, -17.4], to: [-4.4, 6.2, -11.6], fov: 40, lines: [
      ['vo', 'At the top of the stairs: a study with walls made of ledgers, a window full of the city, and a desk the size of a small country.']] },
    { name: ['MRS. CALDER', 'HOLDS THE PEN'], at: [-1.0, 5.0, -15.4], look: [0, 5.05, -18.2], to: [-0.7, 5.0, -16.0], fov: 34, lines: [
      ['vo', 'She was older than the house, and the house was older than the hill. She had the kind of face you see on old money, if the money had been lent.'],
      ['vo', 'I\'ve met men who frightened me. This was the first time I\'d met a ledger that could look back.']] }] }));
  function meetCalder() {
    flag('m_met'); scene(true); if (hollo) { face(hollo, pl.pos.x, pl.pos.z); hollo.pose = t => P.study(t); } pl.yaw = Math.atan2(0 - pl.pos.x, -18.2 - pl.pos.z);
    SC.cine('mon.holloway', () => { if (hollo) hollo.pose = t => P.talk(t * 0.6); cam.orbit(v3(0, 4.9, -16.6), 4.4, 0.14, 0.6, PI + 0.75, 40); greet(); }, { keep: true });   // then the two of them across the desk, her face in the lamp
    const asked = {}, Q = [
      { k: 'what', label: '"What are you?"', lines: [{ who: 'holloway', text: 'A lender. That is all I have ever been. This city borrowed its first stones from me, and its river, and the hill it says it does not have. I keep the accounts.' },
        { who: 'hero', text: 'For who?' }, { who: 'holloway', text: 'For the city. Everyone in it is in my book, Mr. Calloway. Most of them pay without noticing. A few, like you, notice.' }] },
      { k: 'me', label: '"What am I?"', lines: [{ who: 'holloway', text: 'A loan. A short one, at a poor rate. On Friday night a man in this city was owed a death, and I advanced him a little life against it. Mr. Tally delivered it. You are wearing it.' },
        { who: 'hero', face: 'hurt', text: 'And when it runs out?' }, { who: 'holloway', text: 'Then we settle. Everybody settles. You will find I am fair about it, which is worse.' }] },
      { k: 'josie', label: '"Josie."', lines: () => [{ who: 'holloway', text: 'Your sister borrowed against her own name eleven years ago, from a woman who borrowed from me. Mother Mercy defaulted on Sunday.' },
        F.burned ? { who: 'holloway', text: 'You burned the paper. Your sister is free of Mercy, and of me. Her debt went where the paper went: to the one who struck the match. You did not know that. I thought you would like to.' }
          : { who: 'holloway', text: 'You brought me the paper. Your sister is free of Mercy. She is not free of me; nobody is. But I am a patient lender, and she is a poor risk.' },
        { who: 'hero', face: 'angry', text: 'Leave her out of it.' }, { who: 'holloway', text: 'That is entirely up to you, Mr. Calloway. That is rather the point of this conversation.' }] },
      { k: 'grey', label: '"The men in grey."', lines: [{ who: 'holloway', text: 'Adjusters. When a sum is wrong, they come and make it right. They do not enjoy it, and they do not stop.' }, { who: 'hero', text: 'I stopped thirteen of them.' }, { who: 'holloway', text: 'You delayed thirteen of them. They are on their way back up the hill as we speak, and they will be very polite about it.' }] },
      { k: 'notices', label: '"Your notices."', when: () => F.m_notices, lines: [{ who: 'holloway', text: 'Three of my notices came down off three doors tonight before anybody read them. The sums are still owed, Mr. Calloway. You have only made them a surprise.' },
        { who: 'hero', text: 'Some people like surprises.' }, { who: 'holloway', text: 'Nobody in my book does. But it was kindly meant. I have written that down too.' }] },
      { k: 'tally', label: '"Tally."', when: () => F.tally_put, lines: [{ who: 'holloway', text: 'He told me you asked him who he works for, and that he gave you seven answers and an eighth for nothing.' }, { who: 'holloway', text: 'He has never given anybody anything for nothing in four hundred years. I believe he likes you. I should watch that, if I were you.' }] }];
    const ask = () => {
      const left = Q.filter(q => !asked[q.k] && (!q.when || q.when()));
      U.say([{ who: 'holloway', text: Object.keys(asked).length ? SC.pick(['What else?', 'Go on.', 'You have more. I can see it on you.']) : 'You have questions. Ask them. I do not charge for answers. I charge for everything that comes after.', choices: left.map(q => ({ label: q.label, fn: () => { S.hq = q; } })).concat([{ label: '"What do you want from me?"', fn: () => { S.hq = null; } }]) }], () => {
        const q = S.hq; if (!q) { terms(); return; } asked[q.k] = 1; U.say(typeof q.lines === 'function' ? q.lines() : q.lines, ask);
      });
    };
    const greet = () => U.say([{ who: 'cap', text: 'She was writing when he came up the stairs, and she finished the line before she looked up. Old, the way a cathedral is old. Black silk, a white collar, hair the colour of ash. The pen was a plain black one. It did not look as if it had ever run dry.' },
      { who: 'holloway', text: 'Mr. Calloway. Sit down. You have had a long weekend, and you were dead for most of it.', choices: [
        { label: 'Sit.', lines: [{ who: 'hero', text: 'Since you ask.' }] },
        { label: 'Stay standing.', lines: [{ who: 'hero', face: 'smirk', text: 'I\'ve been lying down since Friday. Underground, mostly.' }, { who: 'holloway', text: 'As you like. The chair will wait. Chairs here are very patient.' }] }] }], ask);
  }
  function terms() {
    U.say([{ who: 'holloway', text: 'Your account stands open. One life, advanced on Friday night, and whatever Sunday cost me, which was not nothing.' },
      { who: 'holloway', text: 'Mr. Tally collects for me. He is very good and very old and he has a great many names to see to. I find I need someone who can walk into a room full of Hollows and walk out again.' },
      { who: 'holloway', text: 'So: collect for me. One name a night, from this book. Each one is owed. How you collect is your affair: my way, or yours. Each name you bring in comes off what you owe.' },
      { who: 'hero', text: 'And your way is?' }, { who: 'holloway', text: 'You have met my way. It wears a grey coat.', choices: [
        { label: 'Take the job.', fn: () => { F.deal = 'took'; }, lines: [{ who: 'hero', text: 'One name a night.' }, { who: 'holloway', text: 'One name a night. Mr. Tally will see you at the marks, as before. He will be insufferable about it.' }] },
        { label: 'Refuse.', fn: () => { F.deal = 'refused'; }, lines: [{ who: 'hero', face: 'angry', text: 'Find another courier.' }, { who: 'holloway', text: 'There are no other couriers, Mr. Calloway. Not for this. You will collect whether you take the job or not: it is what you are now. The only question is who keeps the receipts.' }] }] },
      { who: 'holloway', text: 'Here is the first.' },
      { who: 'cap', text: 'She turned the book round on the desk. The ink on the last line was still wet: *GREER, OTIS. THE LETHE, FERRY STREET. ON THE HOUSE.*' },
      { who: 'hero', face: 'shock', text: '...Otis.' },
      { who: 'holloway', text: '"Dead men drink free." He said it to you on Friday. He has been saying it across that bar for thirty years, Mr. Calloway, and every one of those drinks went in my book.' },
      { who: 'holloway', text: 'Tuesday night. The Lethe. Mind the step.' }], () => {
      flag('m_deal'); know('first'); if (hollo) hollo.pose = t => P.study(t); scene(false);
      after(1.2, () => { fade(true); pl.control = false; after(1.4, () => closing('mon.end', endMonday)); });
    });
  }
  function endMonday() {
    fade(false);   // the card has its own dark: the fade would hide it
    const st = pl.stats;
    U.openMenu('<div class="card"><div class="tag">MONDAY NIGHT</div><h2 style="margin-top:8px">END OF MONDAY</h2><p>Mrs. Calder holds the pen. Your account is open. ' + (F.deal === 'took' ? 'You took the job.' : 'You refused the job; she wrote it down and gave you a name anyway.') + ' The first name in the book: Otis Greer.</p>' +
      stats('<tr><td>TIME</td><td>' + Math.floor(S.time / 60) + ' min ' + ('0' + Math.floor(S.time % 60)).slice(-2) + ' s</td></tr><tr><td>PATH</td><td>' + SC.PATHS[pl.path].name + '</td></tr>' +
      '<tr><td>GREY MEN PUT DOWN</td><td>' + (st.greys || 0) + '</td></tr>' + (st.overboard ? '<tr><td>OVER THE RAIL</td><td>' + st.overboard + '</td></tr>' : '') + '<tr><td>BLOWS THEY BLOCKED</td><td>' + (st.blocked || 0) + '</td></tr><tr><td>THE BOOK, ON SUNDAY</td><td>' + (F.burned ? 'Burned' : 'Given to Mr. Tally') + '</td></tr>' +
      '<tr><td>HER TERMS</td><td>' + (F.deal === 'took' ? 'Taken' : 'Refused') + '</td></tr><tr><td>WHAT THE STREET SAYS</td><td>' + (SC.rumoursKnown ? SC.rumoursKnown(F).length : 0) + ' of 7</td></tr><tr><td>CHALLENGE</td><td>' + SC.diff().name + '</td></tr>') +
      '<p class="sub">Next: Tuesday night, the Lethe.</p>' +
      '<div class="row"><div class="mbtn y" data-go="u">ON TO TUESDAY</div><div class="mbtn s" data-go="k">KEEP WALKING</div><div class="mbtn s" data-go="t">TITLE</div></div></div>',
      { u: () => S.startTuesday(), k: () => { U.closeMenu(); fade(false); pl.control = true; objective(); }, t: () => { U.closeMenu(); SC.toTitle(); } });
    U.freeze = true;
  }
  /* ======================= TUESDAY: on the house =======================
     The first name in Mrs. Calder's book is Otis Greer. For thirty years Otis has poured the newly dead one last
     drink, on the house, and they have gone somewhere quieter instead of into her book. At closing time her men come
     for him. Her way: stand aside. Dez's way: stand in the door, and the drinks go on Dez's account. */
  S.startTuesday = function () {
    U.closeMenu(); timers.length = 0; SC.clearEnemies(); S.enc = null; S.wager = null;
    F.tuesday = 1; G.setTime('night'); S.cp = { area: 'block', at: 'ferry' }; pl.hp = pl.maxHp(); pl.chance = 1;
    enter('block', 'ferry'); scene(true); fade(false); save();
    SC.cine('tue.open', () => { scene(false); after(0.4, () => U.chapter(13, 'ON THE HOUSE', 'TUESDAY')); objective(); });
  };
  function tuesdayGoal() {
    if (!F.t_otis) return ['THE LETHE. OTIS IS BEHIND THE BAR.', aim('block', -11, 0, 28.6)];
    if (!F.c_ghost || !F.c_tab) return ['WHAT DOES OTIS OWE? IT\'S A BAR: SOMEBODY ALWAYS TALKS.', !F.c_ghost ? aim('block', -14.6, 0, 28.2) : aim('block', -6.9, 0, 30.4)];
    if (!F.t_confess) return ['PUT IT TO OTIS', aim('block', -11, 0, 28.6)];
    if (!F.t_close) return ['CLOSING TIME. OTIS IS AT THE BAR.', aim('block', -11, 0, 28.6)];
    return ['TUESDAY\'S DONE. ON TO WEDNESDAY FROM THE PAUSE MENU.', null];
  }
  let otisP = null, ghostP = null, doorGrey = [];
  /* the Lethe's sign, off: the one on Ferry Street and the one down the side, and the light they throw */
  function letheDark() {
    const near = (p, x, y, z) => Math.abs(p.x - x) < 0.3 && Math.abs(p.y - y) < 0.3 && Math.abs(p.z - z) < 0.3;
    G.scene.traverse(o => { if (o.isMesh && o.material && o.material.map && (near(o.position, -9.2, 3.95, 17.9) || near(o.position, -3.38, 4.6, 23.5))) { o.material = o.material.clone(); o.material.color.setHex(0x16181e); } });
    G.lamps.forEach(l => { if (near(l.p, -9.2, 3.6, 16.8) || near(l.p, -2.4, 4.4, 23.5)) l.on = false; });
  }
  function popLethe() {
    if (F.otis === 'taken') letheDark();
    otisP = person('otis', -11, 0, 30.8, PI, t => P.barkeep(t), { face: 'neutral' });
    if (F.otis !== 'taken') { } else otisP.on = false;
    mark('landing', 47.3, 0, 9.2);
    if (F.otis !== 'taken' && !F.t_ames) { ghostP = person('civ2', -14.8, 0, 28.3, 0, t => P.idle(t * 0.5), { look: false, solid: false }); ghostP.m.setGhost(0x9fd7ff, 0.42); }
    ['civ0', 'civ4', 'civ5'].forEach((k, i) => person(k, [-9.4, -12.1, -8.05][i], 0, 28.3, 0.1 * (i - 1), t => P.idle(t + i), { look: i === 1 }));
    W.addInteract({ id: 'otisT', x: -11, y: 0, z: 28.7, fx: -11, fz: 30.8, r: 1.9, label: 'TALK', marker: 'clue', mh: 2.3, when: () => !F.t_otis || (F.c_ghost && F.c_tab && !F.t_confess) || (F.t_confess && !F.t_close && !S.enc), act: () => F.t_confess ? closingTime() : F.t_otis ? otisConfess() : otisFirst() });
    W.addInteract({ id: 'otisIdle', x: -11, y: 0, z: 28.7, fx: -11, fz: 30.8, r: 1.9, label: 'TALK', when: () => F.t_otis && !(F.c_ghost && F.c_tab && !F.t_confess) && !(F.t_confess && !F.t_close) && F.otis !== 'taken', act: () => U.say([{ who: 'otis', face: 'smirk', text: F.t_close ? 'Still open. Still on the house. You\'re paying, mind.' : SC.pick(['Look around, Dez. I\'m not going anywhere. Not till closing.', 'You want a drink? No. Nobody ever does.']) }]) });
    W.addInteract({ id: 'ghost', x: -14.6, y: 0, z: 27.9, fx: -14.8, fz: 28.3, r: 1.6, label: 'TALK', marker: 'clue', mh: 2.1, when: () => F.t_otis && !F.c_ghost && F.otis !== 'taken', act: talkGhost });
    W.addInteract({ id: 'ghost2', x: -14.6, y: 0, z: 27.9, fx: -14.8, fz: 28.3, r: 1.6, label: 'TALK', marker: F.t_name ? 'clue' : null, mh: 2.1, when: () => F.c_ghost && !F.t_ames && F.otis !== 'taken' && !S.enc, act: () => F.t_name ? tellAmes() : U.say([{ who: 'cap', text: SC.pick(['"It\'s on the board at the end of the landing. With the rest of us. I\'d go and look myself, but I never seem to get past the door."', '"Forty-one of us on that board. You\'d think I\'d remember which one I am."']) }]) });
    W.addInteract({ id: 'flood', x: 64.0, y: 0, z: 12.0, r: 1.7, label: 'LOOK', marker: 'clue', mh: 1.8, when: () => F.c_ghost && !F.t_name && F.otis !== 'taken', act: readFloodBoard });
    W.addInteract({ id: 'tab', x: -6.9, y: 0, z: 30.4, fx: -7.6, fz: 30.4, r: 1.6, label: 'LOOK', marker: 'clue', mh: 1.2, when: () => F.t_otis && !F.c_tab, act: readTab });
    SC.audio.emit = [{ x: -6, y: 0, z: 18.4, kind: 'bar', r: 15 }];
  }
  function otisFirst() {
    pl.control = false;
    SC.cine('tue.otis', () => { if (otisP) otisP.pose = t => P.barkeep(t); flag('t_otis'); });
  }
  function talkGhost() {
    pl.control = false; know('ghost');
    U.say([{ who: 'cap', text: 'A man at the end of the bar in a coat that has been wet for a long time. You can see the bottles through him, a little.' },
      { who: 'cap', text: '"Evening. You\'re new. Well. Newish."' }, { who: 'hero', text: 'You\'re dead.' },
      { who: 'cap', text: '"Since the flood of thirty-eight. Otis pours me one every night I come in. On the house."' },
      { who: 'cap', text: '"I keep meaning to drink it and go. Everybody else does. You drink it and you go somewhere quieter, and nobody writes you down."' },
      { who: 'cap', text: '"I just like the company."' }, { who: 'hero', text: 'What\'s your name?' },
      { who: 'cap', text: '"...Funny. I had it a minute ago. It\'s on the board at the end of the ferry landing, with the others. They painted us all up there after the water went down."' }], () => { pl.control = true; objective(); });
  }
  function readFloodBoard() {
    pl.control = false;
    U.say([{ who: 'cap', text: 'A board on the last post of the landing, the paint gone soft: HIGH WATER, MARCH 1938, a line at the height of a man\'s chest, and under it forty-one names.' },
      { who: 'cap', text: 'One of them has been touched so often the letters have worn pale. *WALTER AMES, FERRYMAN.*' },
      { who: 'hero', text: 'The man who took the last ferry out.' }], () => { pl.control = true; flag('t_name'); U.toast('THE FLOOD BOARD: *WALTER AMES.* TELL HIM.', 3); objective(); });
  }
  function tellAmes() {
    pl.control = false; if (ghostP) face(ghostP, pl.pos.x, pl.pos.z);
    U.say([{ who: 'hero', text: 'Walter Ames. Ferryman.' }, { who: 'cap', text: '"Walter. Yes. Walt, to the passengers."' },
      { who: 'cap', text: '"I took her out in the flood with forty-one aboard. Thought I could make the far bank. I didn\'t bring her back."' },
      { who: 'cap', text: '"Thank you, son. I think I\'ll have that drink now."' },
      { who: 'cap', text: 'He drank it. Then the glass was empty, and so was the stool. On the bar where his hand had been: a 1938 silver dollar, for the drink.' },
      { who: 'otis', face: 'hurt', text: F.t_close ? 'All those years on that stool. Good night, Walt.' : 'All those years on that stool. That was my best customer, Dez. I hope you\'re pleased.' }], () => {
      if (ghostP) { FX.puff(v3(ghostP.x, 1, ghostP.z), 4, 1.0, 0x9fd7ff); ghostP.on = false; } pl.control = true; pl.scrip += 25; flag('t_ames'); SC.audio.sfx('path');
      U.toast('WALTER AMES WENT. *25 SCRIP*: IDA KRUPA PAYS WELL FOR OLD SILVER.', 3.4); objective(); });
  }
  function readTab() {
    pl.control = false; know('tab');
    U.say([{ who: 'cap', text: 'Under the end of the counter, a fat old book held shut with a bar towel. ON THE HOUSE, on the cover, in Otis\'s hand.' },
      { who: 'cap', text: 'Thirty years of names. A date by each, a little tick, and the same two words: *one drink.*' },
      { who: 'hero', face: 'shock', text: 'Every one of them was dead when they came in.' },
      { who: 'cap', text: 'None of them are in Mrs. Calder\'s book. They\'re in this one.' }], () => { pl.control = true; objective(); });
  }
  function otisConfess() {
    pl.control = false; if (otisP) otisP.pose = t => P.talk(t);
    U.say([{ who: 'hero', text: 'Thirty years of free drinks.' }, { who: 'otis', text: 'Thirty-one in March.' },
      { who: 'otis', text: 'They come in off the river, out of the alley, off the roofs. Wet, mostly. Lost, always. They don\'t know they\'re dead yet. You didn\'t.' },
      { who: 'otis', text: 'I pour them one, and they sit, and they drink it, and they go. Not to her. Somewhere she can\'t put in a column.' },
      { who: 'hero', text: 'You\'ve been robbing her.' }, { who: 'otis', face: 'smirk', text: 'I\'ve been running a bar. A bar has to have a policy.' },
      { who: 'otis', text: 'She sent you to collect me. So collect, or don\'t. Her men will be here at closing either way. They always come at closing.' }],
      () => { if (otisP) otisP.pose = t => P.barkeep(t); flag('t_confess'); run([0.5, n => { fade(true); n(); }, 1.0, closingTime]); });
  }
  function closingTime() {
    here(() => { doorGrey = [[-6, 19.9], [-7.3, 20.6], [-4.8, 20.7]].map((q, i) => person('grey', q[0], 0, q[1], 0.0, t => P.idle(t * 0.4 + i), { look: false, face: 'neutral' })); });
    pl.place(-9.5, 0, 25.6, PI); pl.setState('idle'); cam.snapBehind(PI); fade(false); scene(true);
    cam.orbit(v3(-7.6, 1.6, 23.4), 5.6, 0.18, 0.6, PI * 0.8, 44);
    U.say([{ who: 'cap', text: 'Midnight. Otis turned the sign on the door to CLOSED. The door opened anyway.' },
      { who: 'cap', text: 'Three of them, in the doorway, rain on their hats. The one in front took his off.' },
      { who: 'cap', text: '"Mr. Greer. Closing time."' },
      { who: 'otis', text: 'Well, Dez? It\'s your job.', choices: [
        { label: 'Stand aside.', fn: () => { F.otis = 'taken'; } },
        { label: 'Stand in the door.', fn: () => { F.otis = 'saved'; } }] }], () => {
      if (F.otis === 'taken') herWay(); else hisWay();
    });
  }
  function herWay() {
    U.say([{ who: 'otis', face: 'hurt', text: 'Fair enough. You were always one for doing the job.' },
      { who: 'cap', text: 'Otis took his apron off and folded it on the bar. He poured one drink, a short one, and drank it himself, and went out with them into the rain without his coat.' },
      { who: 'cap', text: F.t_ames ? 'Nobody poured a drink for anybody after that.' : 'The man at the end of the bar was gone. His glass was full.' }], () => {
      if (otisP) otisP.on = false; if (ghostP) ghostP.on = false; doorGrey.forEach(p => { p.on = false; }); doorGrey = []; letheDark();
      flag('t_close'); scene(false); after(1.0, () => { fade(true); pl.control = false; after(1.2, () => closing('tue.end', endTuesday)); });
    });
  }
  function hisWay() {
    U.say([{ who: 'hero', face: 'angry', text: 'He\'s closed.' }, { who: 'cap', text: '"Then we will open him, Mr. Calloway."' }], () => {
      doorGrey.forEach(p => { FX.ink(v3(p.x, 0, p.z), 3, 0.9); p.on = false; }); doorGrey = [];
      scene(false); startEnc('lethe');
      after(1.0, () => U.barks([{ text: 'GET BEHIND THE BAR, OTIS.', dur: 2.0 }]));
    });
  }
  function afterLetheFight() {
    pl.control = false; const tx = -9, tz = 29.4; showClerk(tx, 0, tz, Math.atan2(pl.pos.x - tx, pl.pos.z - tz));
    U.say([{ who: 'clerk', text: 'Thirty-one years of drinks on the house, Mr. Calloway. Mrs. Calder has moved them to your account.' },
      { who: 'clerk', text: 'She asked me to say that she admires a man with a policy. She did not say she would honour it.' },
      { who: 'otis', face: 'smirk', text: 'Dead men drink free, Dez. Even you. Especially you.' }], () => { hideClerk(); flag('t_close'); pl.control = true; after(1.4, () => { fade(true); pl.control = false; after(1.2, () => closing('tue.end', endTuesday)); }); });
  }
  function endTuesday() {
    fade(false); const st = pl.stats;
    U.openMenu('<div class="card"><div class="tag">TUESDAY NIGHT</div><h2 style="margin-top:8px">END OF TUESDAY</h2><p>' + (F.otis === 'taken' ? 'Otis Greer went out into the rain with Mrs. Calder\'s men. The Lethe\'s sign is off for the first time in thirty years.' : 'Otis Greer is still behind his bar. Thirty-one years of drinks on the house are on your account now.') + '</p>' +
      stats('<tr><td>TIME</td><td>' + Math.floor(S.time / 60) + ' min ' + ('0' + Math.floor(S.time % 60)).slice(-2) + ' s</td></tr><tr><td>PATH</td><td>' + SC.PATHS[pl.path].name + '</td></tr>' +
      '<tr><td>OTIS GREER</td><td>' + (F.otis === 'taken' ? 'Collected, her way' : 'Kept, your way') + '</td></tr><tr><td>HER TERMS</td><td>' + (F.deal === 'took' ? 'Taken' : 'Refused') + '</td></tr>' +
      '<tr><td>GREY MEN PUT DOWN</td><td>' + (st.greys || 0) + '</td></tr>' + (st.overboard ? '<tr><td>OVER THE RAIL</td><td>' + st.overboard + '</td></tr>' : '') + '<tr><td>CHALLENGE</td><td>' + SC.diff().name + '</td></tr>') +
      '<p class="sub">Next: Wednesday night. The second name in the book.</p>' +
      '<div class="row"><div class="mbtn y" data-go="w">ON TO WEDNESDAY</div><div class="mbtn s" data-go="k">KEEP WALKING</div><div class="mbtn s" data-go="t">TITLE</div></div></div>',
      { w: () => S.startWednesday(), k: () => { U.closeMenu(); pl.control = true; objective(); }, t: () => { U.closeMenu(); SC.toTitle(); } });
    U.freeze = true;
  }
  /* ======================= WEDNESDAY: page nine =======================
     The second name in Mrs. Calder's book, in three places, in order. The Hall of Justice, for the evidence: the plea
     deal that ended Dez, in a hand better than his, and the docket that shows who paid to make his charges go away.
     The house on the Rise, for the terms: page nine of her book, where Josie signed at sixteen and somebody wrote her
     brother's name under hers as her surety. And the lift bridge, for the truth, from Josie. The second name is his. */
  let aber = null, wJosie = null, wTeddy = null;
  S.startWednesday = function () {
    U.closeMenu(); timers.length = 0; SC.clearEnemies(); S.enc = null; S.wager = null;
    F.wednesday = 1; G.setTime('night'); S.cp = { area: 'court', at: 'door' }; pl.hp = pl.maxHp(); pl.chance = 1;
    enter('court', 'door'); scene(true); fade(false); save();
    SC.cine('wed.open', () => { scene(false); after(0.4, () => U.chapter(14, 'THE RECORDS ROOM', 'WEDNESDAY')); objective(); });
  };
  function wednesdayGoal() {
    if (!F.w_aber) return ['THE NIGHT DESK. MR. ABERNETHY KEEPS IT.', aim('court', -7.0, 0, 2.5)];
    if (!F.w_office) return ['YOUR OLD OFFICE. UP THE STAIRS, AT THE END.', aim('court', 7.9, 4.2, -16.0)];
    if (!F.w_gate) return ['THE RECORDS ROOM. YOUR KEY STILL FITS.', aim('court', -5.3, 0, -8.4)];
    if (!F.w_file || !F.w_docket) return ['THE CASE FILE, AND THE DOCKET', !F.w_file ? aim('court', -6.2, 0, -17.9) : aim('court', -3.3, 0, -10.8)];
    if (!F.w_fight) return ['SOMEBODY CAME FOR THE FILE', aim('court', -3.4, 0, -4.0)];
    if (!F.w_out) return ['MR. ABERNETHY', aim('court', -7.0, 0, 2.5)];
    if (!F.w_terms) return ['THE HOUSE ON THE RISE. SHE HAS PAGE NINE.', aim('house', 0, 3.6, -15.2)];
    if (!F.w_josie) return ['JOSIE. SHE\'S ON THE LIFT BRIDGE.', aim('canal', -28.4, 0, 0.6)];
    return ['WEDNESDAY\'S DONE. ON TO THURSDAY FROM THE PAUSE MENU.', null];
  }
  SC.cineDef('wed.open', () => ({ title: 'Wednesday: the cold open', music: 'still', shots: [
    { card: 'WEDNESDAY  ·  11:10 PM  ·  THE HALL OF JUSTICE', at: [3.4, 2.3, -3.6], look: [0, 2.0, 8.6], to: [2.8, 2.2, -2.4], fov: 44,
      setup: () => { pl.place(0, 0, 8.8, PI); pl.setState('scripted'); pl.scriptRate = 8; pl.script = t => P.walk ? P.walk(t * 4.4) : P.idle(t); },
      tick: (t, dt, dur) => { pl.pos.z = 8.8 - 2.2 * SC.clamp(t / dur, 0, 1); }, lines: [
      ['vo', 'Wednesday. The second name in her book, and she wouldn\'t tell me whose. In my experience, when somebody won\'t tell you, you already know.']] },
    { at: [-2.6, 1.8, 4.6], look: [0, 7.9, -19.3], to: [-2.2, 1.9, 3.6], fov: 34, always: true,   // skipped, he is still left inside the hall, not against the doors
      setup: () => { pl.place(0, 0, 5.8, PI); pl.setState('scripted'); pl.scriptRate = 6; pl.script = t => P.idle(t); }, lines: [
      ['vo', 'The Hall of Justice. I used to walk in here every morning at eight with a briefcase and a theory.'],
      ['vo', 'Eleven years, and the clock on the back wall still says eleven forty-seven. They told me it stopped the night I was suspended. I never checked. I wasn\'t coming back.']] },
    { at: [-4.4, 1.7, 5.2], look: [-10.4, 1.5, 2.5], to: [-4.9, 1.65, 4.6], fov: 36, lines: [
      ['vo', 'Mr. Abernethy still keeps the night desk. Forty years of stamping things. He stamped my first file and my last.'],
      ['vo', 'On Sunday he told me the signature on the deal that ended me was better than mine. Tonight I\'d come to look at it.', () => F.bc_abernethy],
      ['vo', 'If anybody in this city knew where my file had gone to die, it was him.', () => !F.bc_abernethy]] }] }));
  function popCourt() {
    if (W.courtGate && F.w_gate) { W.courtGate.open = true; W.courtGate.k = 1; W.courtGate.sol.on = false; W.courtGate.g.rotation.y = 1.6; }
    aber = person('abernethy', -10.4, 0, 2.5, PI / 2, t => F.w_aber ? P.idle(t * 0.6) : P.write(t), { face: 'neutral' }); aber.habit = 'clerk';
    W.addInteract({ id: 'waber', x: -7.0, y: 0, z: 2.5, fx: -10.4, fz: 2.5, r: 2.0, label: 'TALK', marker: 'clue', mh: 2.3, when: () => !F.w_aber || (F.w_fight && !F.w_out), act: () => F.w_fight ? afterCourtFight() : aberFirst() });
    W.addInteract({ id: 'waber2', x: -7.0, y: 0, z: 2.5, fx: -10.4, fz: 2.5, r: 2.0, label: 'TALK', when: () => F.w_aber && !(F.w_fight && !F.w_out), act: () => U.say([{ who: 'abernethy', text: F.w_out ? 'Go on, counsellor. I\'ll tell them a dead man overpowered me. It\'ll be the first true thing in that file.' : SC.pick(['Your office is where you left it. Nobody wanted it. It had a reputation.', 'Records is through the cage at the back. Mind the third drawer, it bites.', 'I\'ll be here. I\'m always here. That\'s the job: to be here when nobody else is.']) }]) });
    W.addInteract({ id: 'woffice', x: 7.9, y: 4.2, z: -16.0, r: 1.7, label: 'LOOK', marker: 'clue', mh: 1.4, when: () => F.w_aber && !F.w_office, act: oldOffice });
    W.addInteract({ id: 'wgate', x: -5.3, y: 0, z: -8.5, r: 1.6, label: 'UNLOCK', marker: 'clue', mh: 2.4, when: () => !F.w_gate, act: () => F.w_office ? openRecords() : U.say([{ who: 'cap', text: 'A cage door, and a lock older than Dez. RECORDS. AFTER HOURS BY APPOINTMENT ONLY.' }, { who: 'hero', text: 'I used to have a key. I used to have a lot of things.' }]) });
    W.addInteract({ id: 'wfile', x: -6.2, y: 0, z: -17.8, fx: -6.2, fz: -18.6, r: 1.6, label: 'READ', marker: 'clue', mh: 1.4, when: () => F.w_gate && !F.w_file, act: readPlea });
    W.addInteract({ id: 'wdocket', x: -3.3, y: 0, z: -10.6, fx: -3.3, fz: -11.6, r: 1.6, label: 'READ', marker: 'clue', mh: 1.2, when: () => F.w_gate && !F.w_docket, act: readDocket });
    W.addInteract({ id: 'wpell', x: 0.8, y: 4.2, z: -18.4, r: 1.6, label: 'LOOK', marker: 'clue', mh: 1.9, when: () => F.w_aber && !F.w_pell, act: pellDoor });
    chambers();
    SC.audio.emit = [];
  }
  function aberFirst() {
    pl.control = false; if (aber) { face(aber, pl.pos.x, pl.pos.z); aber.pose = t => P.talk(t * 0.7); }
    U.say([{ who: 'abernethy', text: 'Counsellor. I wondered which night it would be. You always did come in after hours, like a man who thought the law slept.' },
      { who: 'hero', text: 'I need my file, Mr. Abernethy. The deal with my name on it.' },
      { who: 'abernethy', face: 'hurt', text: 'Records is closed to the public. You are, if you\'ll forgive me, very much the public now.' },
      { who: 'abernethy', text: 'But a man\'s own office is his own business. And I never did get round to collecting your keys.', choices: [
        { label: '"Eleven years, and you never cleared my desk?"', tone: 'smart', lines: [{ who: 'abernethy', face: 'smirk', text: 'Nobody would take that office. Bad luck, they said. I said it was only bad company, and it had gone.' }] },
        { label: '"Why help me now?"', tone: 'straight', lines: [{ who: 'abernethy', face: 'hurt', text: 'Because I kept my mouth shut once, for my grandchildren. They\'re grown now. They can keep their own mouths.' }] }] },
      { who: 'abernethy', text: 'Up the stairs, along the gallery, at the end. The name on the door is painted out. The paint was cheap.' }], () => {
      if (aber) aber.pose = t => P.idle(t * 0.6); pl.control = true; flag('w_aber'); });
  }
  function oldOffice() {
    pl.control = false; SC.audio.sfx('clue');
    U.say([{ who: 'cap', text: 'His desk, under eleven years of dust. His chair, pushed in, the way he never once left it. The blotter still has the ghost of his handwriting on it, backwards.' },
      { who: 'cap', text: 'On the floor by the desk, where somebody set it down and nobody picked it up: a briefcase with brass corners.' },
      { who: 'hero', face: 'hurt', text: 'Mags remembered this. I\'d forgotten I ever carried it.' },
      { who: 'cap', text: 'Inside: his last notes on the Long Night case, in his own bad handwriting. *WHO IS THE MONEY? A HOUSE. NO ADDRESS. NO ROAD.* And, in the lid pocket, a ring with one brass key on it: RECORDS.' },
      { who: 'hero', text: 'Eleven years ago I was one road away from her. They made sure I never found it.' }], () => {
      pl.control = true; flag('w_office'); U.toast('THE RECORDS KEY. *THE CAGE AT THE BACK OF THE LOBBY.*', 3.2); });
  }
  function openRecords() {
    flag('w_gate'); SC.audio.sfx('door'); S.cp = { area: 'court', at: 'records' }; save();
    if (W.courtGate) { W.courtGate.open = true; W.courtGate.sol.on = false; }
    U.barks([{ text: 'STILL FITS.', dur: 1.8 }]);
  }
  function readPlea() {
    pl.control = false; SC.audio.sfx('clue');
    U.say([{ who: 'cap', text: 'The third drawer from the bottom, under L, and it bit: PEOPLE v. LONG NIGHT HOLDINGS. Three hundred pages. Then the last nine, stapled on, in a different paper.' },
      { who: 'cap', text: 'A plea deal. The people\'s case withdrawn, the Long Night\'s men walking, for consideration received. Page nine, bottom right: *D. Calloway, Asst. D.A.*' },
      { who: 'hero', face: 'angry', text: 'My name. In copperplate. I never wrote a copperplate D in my life. I write like a man falling down stairs.' },
      { who: 'cap', text: 'Stamped on the back, small, in violet ink: *RECEIVED BY HAND. THE HOUSE.*' },
      { who: 'hero', text: 'I\'ve seen that hand before. Every night this week. On my own account.' }], () => {
      F.w_file = 1; if (SC.bigCase) SC.bigCase.learn('plea'); save(); pl.control = true; afterRecords(); });
  }
  function readDocket() {
    pl.control = false; SC.audio.sfx('clue');
    U.say([{ who: 'cap', text: 'The court\'s docket book for that year, left open on the table as if somebody had been reading it lately.' },
      { who: 'cap', text: '*PEOPLE v. CALLOWAY, D. FORGERY OF A PUBLIC INSTRUMENT.* Filed on a Monday. Withdrawn three weeks later, on a Friday. No motion. No judge\'s name.' },
      { who: 'cap', text: 'And in the margin, in violet ink, in that same perfect hand: *SETTLED. SEE ACCOUNT OF CALLOWAY, J.*' },
      { who: 'hero', face: 'shock', text: 'They forged the deal that ruined me. Then they sold my sister the cure.' }], () => {
      F.w_docket = 1; if (SC.bigCase) SC.bigCase.learn('docket'); save(); pl.control = true; afterRecords(); });
  }
  function afterRecords() {
    objective(); if (!F.w_file || !F.w_docket) return;
    after(0.8, () => U.say([{ who: 'cap', text: 'Out in the lobby, the front door opened and closed, softly, the way a door does when the man coming through it has been taught to be polite.' },
      { who: 'cap', text: 'Then the sound of somebody wiping his feet. Three times.' },
      { who: 'hero', face: 'angry', text: 'They came for the file. Of course they did. It\'s theirs.' }], () => objective()));
  }
  function pellDoor() {
    pl.control = false;
    U.say([{ who: 'cap', text: 'CHAMBERS. The judge\'s name on the door has been painted over, but the paint is thinner than the gold leaf under it: *HON. A. PELL.*' },
      { who: 'cap', text: 'Under the door, a card nobody ever picked up, eleven years yellow: *WITH THE HOUSE\'S COMPLIMENTS, ON YOUR RETIREMENT.*' },
      { who: 'hero', text: F.bc_dinner ? 'Teddy\'s judge. "The House, that keeps its books, and keeps its friends." It kept him, all right.' : 'The judge who let my case die retired the year I was ruined. The House sent flowers. Of course it did.' },
      { who: 'cap', text: 'The lock was older than the door, and the door was older than Dez. He put his shoulder to it, the way he used to put it to a hostile witness.' }], () => {
      pl.control = true; F.w_pell = 1; if (SC.bigCase) SC.bigCase.learn('pell'); F.w_chambers = 1; save(); SC.audio.sfx('door'); if (W.chambersDoor) { W.chambersDoor.open = true; W.chambersDoor.sol.on = false; } U.toast('THE JUDGE\'S CHAMBERS. *NOBODY HAS BEEN IN HERE IN ELEVEN YEARS.*', 3.2); objective(); });
  }
  /* the judge's chambers: a desk, a photograph, a decanter, a drawer. Nobody cleared them, because nobody wanted to */
  function chambers() {
    if (W.chambersDoor && F.w_chambers) { W.chambersDoor.open = true; W.chambersDoor.k = 1; W.chambersDoor.sol.on = false; W.chambersDoor.g.rotation.y = -1.7; }
    const look = (id, x, z, lines, then) => W.addInteract({ id, x, y: 4.2, z, r: 1.3, label: 'LOOK', marker: 'clue', mh: 1.2, when: () => F.w_chambers && !F[id], act: () => { pl.control = false; U.say(lines, () => { F[id] = 1; save(); pl.control = true; if (then) then(); objective(); }); } });
    look('wch_photo', 1.2, -22.2, [{ who: 'cap', text: 'On the desk, in a brass frame turned so the judge could see it from his chair: a photograph of a dinner. A long table, candles, a toast.' },
      { who: 'cap', text: 'Judge Pell, glass raised. Beside him, in pearls, a woman older than the house she came from. And at the end of the table, nineteen and next to the soup: Teddy Ashgrove, not raising his glass.' },
      { who: 'hero', face: 'angry', text: 'Mrs. Calder, at his right hand. He didn\'t owe the House a favour. He sat at its table.' }], () => { if (SC.bigCase) SC.bigCase.learn('photo'); });
    look('wch_port', 2.85, -20.2, [{ who: 'cap', text: 'A decanter of port on a side table, a third gone, and a card propped against it in violet ink: *FOR THE LONG EVENINGS. THE HOUSE.*' },
      { who: 'hero', text: 'They kept him in port. Eleven years of long evenings. I hope he enjoyed them. I hope he counted.' }]);
    look('wch_drawer', -0.6, -22.4, [{ who: 'cap', text: 'The top drawer: forty dollars in an envelope marked *TAXIS*, a pipe that has not been lit in a long time, and a note in a judge\'s hand, never sent.' },
      { who: 'cap', text: '*They tell me the Calloway boy will be grateful one day, that the girl made a fair bargain. I doubt it. I doubt everything now, except the port. A.P.*' },
      { who: 'hero', face: 'hurt', text: 'He knew about Josie. He knew, and he poured himself another.' }, { who: 'cap', text: '+40 SCRIP. The judge won\'t be needing taxis.' }], () => { pl.scrip += 40; });
  }
  function courtTick() {
    if (W.areaId !== 'court' || !F.w_file || !F.w_docket || F.w_fight || S.enc || S.scene || !pl.control || U.blocking()) return;
    if (pl.pos.z < -8.6 || pl.pos.y > 1) return;
    startEnc('court');
    after(0.9, () => U.barks([{ text: 'GOOD EVENING, MR. CALLOWAY. YOU HAVE SOMETHING OF OURS.', who: SC.enemies.find(e => e.kind === 'grey') || null, dur: 2.8 }, { text: 'IT HAS MY NAME ON IT.', dur: 2 }]));
  }
  function afterCourtFight() {
    pl.control = false; if (aber) { face(aber, pl.pos.x, pl.pos.z); aber.pose = t => P.talk(t * 0.7); }
    U.say([{ who: 'abernethy', face: 'shock', text: 'Forty years at this desk and I never saw a fight in the lobby. The lawyers do it upstairs, with paper.' },
      { who: 'hero', text: 'They wanted the file back.' },
      { who: 'abernethy', text: 'Then take it, counsellor, and go. I\'ll tell them a dead man overpowered a seventy-year-old clerk. It\'ll be the first true thing in that file.' }], () => {
      if (aber) aber.pose = t => P.idle(t * 0.6); flag('w_out');
      if (F.td_met) teddyAtTheDoor(); else { pl.control = true; S.cp = { area: 'canal', at: 'start' }; save(); after(0.6, () => U.chapter(15, 'THE TERMS', 'WEDNESDAY')); U.toast('THE FRONT DOOR. *THE RISE IS AT THE WEST END OF CANAL STREET.*', 3.6); objective(); }
    });
  }
  /* Teddy, at the kerb with the engine running, because of course he is */
  function teddyAtTheDoor() {
    wTeddy = person('teddy', 0.6, 0, 7.6, PI, t => P.idle(t), { face: 'smirk' }); wTeddy.habit = 'clerk'; FX.puff(v3(0.6, 1, 7.6), 3, 0.6, 0x9aa0a8);
    scene(true); cam.orbit(v3(0.4, 1.6, 6.2), 4.8, 0.14, 0.6, PI * 1.2, 40); pl.yaw = Math.atan2(0.6 - pl.pos.x, 7.6 - pl.pos.z);
    U.say([{ who: 'teddy', face: 'smirk', text: 'There were two more of them by the steps. Polite men. I explained to them that I\'d parked there.' },
      { who: 'hero', text: 'Teddy. How did you know where I was?' },
      { who: 'teddy', text: 'A dead man walks into the Hall of Justice at eleven at night. I have friends who notice things like that, and I tip them extravagantly.' },
      { who: 'teddy', face: 'smirk', text: 'Get in, counsellor. You\'re going up the hill, I assume. Everybody interesting is going up the hill this week.', choices: [
        { label: '"Put it on the tab."', tone: 'teddy', lines: [{ who: 'teddy', face: 'smirk', text: 'Everything goes on the tab. Even the things I do for love.' }], fn: () => { F.td_tab = (F.td_tab || 0) + 1; } },
        { label: '"I can walk."', tone: 'straight', lines: [{ who: 'teddy', text: 'You can. You\'re also dead, in the rain, with stolen evidence under your coat. Indulge me.' }] }] }], () => {
      fade(true); after(1.0, () => { if (wTeddy) wTeddy.on = false; scene(false); S.cp = { area: 'hill', at: 'stair' }; enter('hill', 'stair'); fade(false); pl.control = true;
        after(0.6, () => U.chapter(15, 'THE TERMS', 'WEDNESDAY')); after(3.6, () => U.bark('He dropped me at the foot of the Rise and drove off without a word. With Teddy, that\'s how you know he\'s worried.', 5.2, null, 'dez')); objective(); });
    });
  }
  /* ---------- the house on the Rise: page nine ---------- */
  function popHouseWed() {
    hollo = person('holloway', 0, 3.6, -18.2, 0, t => F.w_terms ? P.idle(t) : P.write(t), { look: true, face: 'neutral' });
    W.addInteract({ id: 'wcalder', x: 0, y: 3.6, z: -15.4, fx: 0, fz: -18.2, r: 2.2, label: 'TALK', marker: 'clue', mh: 2.4, when: () => !F.w_terms, act: calderTerms });
    W.addInteract({ id: 'wcalder2', x: 0, y: 3.6, z: -15.4, fx: 0, fz: -18.2, r: 2.2, label: 'TALK', when: () => F.w_terms, act: () => U.say([{ who: 'holloway', text: SC.pick(['Your sister is on the lift bridge, Mr. Calloway. It is cold, and she has a great deal to say.', 'Thursday. Midnight. Wear the suit, if you still have it. My court has standards.', 'I am still here. I am always here. You are the one with somewhere to be.']) }]) });
  }
  SC.cineDef('wed.calder', () => ({ title: 'Wednesday: page nine', music: 'still', shots: [
    { card: 'WEDNESDAY  ·  12:40 AM  ·  THE HOUSE ON THE RISE', at: [-5.2, 6.6, -10.8], look: [0, 4.4, -17.4], to: [-4.4, 6.2, -11.6], fov: 40, lines: [
      ['vo', 'She was at her desk with the book open, writing, the way she had been on Monday. I had the feeling she\'d been writing since Monday. Possibly since the city was founded.']] },
    { at: [-1.0, 5.0, -15.4], look: [0, 5.05, -18.2], to: [-0.7, 5.0, -16.0], fov: 34, lines: [
      ['holloway', 'Mr. Calloway. You have been to the courthouse. You have the look of a man who has read his own file.']] }] }));
  function calderTerms() {
    scene(true); if (hollo) { face(hollo, pl.pos.x, pl.pos.z); hollo.pose = t => P.study(t); } pl.yaw = Math.atan2(0 - pl.pos.x, -18.2 - pl.pos.z);
    SC.cine('wed.calder', () => { if (hollo) hollo.pose = t => P.talk(t * 0.6); cam.orbit(v3(0, 4.9, -16.6), 4.4, 0.14, 0.6, PI + 0.75, 40); terms(); }, { keep: true });
    const terms = () => U.say([
      { who: 'hero', text: 'Somebody forged my name onto a plea deal eleven years ago. Your house carried it to the court. Three weeks later my charges went away, paid for, on my sister\'s account.' },
      { who: 'holloway', text: 'You were always thorough. It is why you were inconvenient.' },
      { who: 'cap', text: 'She turned the book round on the desk to face him, the way a bank manager does when he wants you to see the figure for yourself. Page nine.' },
      { who: 'cap', text: 'Halfway down, in a girl\'s round hand, pressing too hard: *CALLOWAY, J.* And under it, in copperplate, in his signature, better than his: *CALLOWAY, D. SURETY.*' },
      { who: 'holloway', text: 'Your sister borrowed against her name to buy you out of your trouble. A girl of sixteen is a poor risk. I required a surety: somebody who would pay if she did not.' },
      { who: 'hero', face: 'angry', text: 'I never signed that.' },
      { who: 'holloway', text: 'Nor the plea deal. You will find, counsellor, that in my book a name is a name. I do not ask whose hand held the pen.' },
      { who: 'holloway', text: 'Her account fell due on Friday at midnight. She was not going to pay it. She had made other arrangements, with Mother Mercy, which you know about. So the surety was called.' },
      { who: 'hero', face: 'shock', text: 'Eleven forty-seven.' },
      { who: 'holloway', text: 'Thirteen minutes early. My adjusters are punctual to a fault. I have spoken to them about it.' },
      { who: 'holloway', text: 'And then, as I told you on Monday, I advanced you a little life against it. A loan to cover a debt. It is the oldest arrangement in the world.' },
      { who: 'holloway', text: 'Tuesday was the first name in my book. Tonight is the second. The second name, Mr. Calloway, is yours. Collect it.', choices: [
        { label: '"Does the surety get a lawyer?"', tone: 'smart', lines: [{ who: 'holloway', face: 'smirk', text: 'You were the lawyer, Mr. Calloway. That was rather the difficulty.' }] },
        { label: '"And if I won\'t collect myself?"', tone: 'straight', lines: () => [F.burned ? { who: 'holloway', text: 'Then I have nowhere else to send it. You took your sister\'s debt when you struck that match on Sunday. Page nine and the match agree. It is all yours.' }
          : { who: 'holloway', text: 'Then the account goes back to the one who signed it. Your sister. I am fair, Mr. Calloway. You will find that is worse.' }] }] },
      { who: 'hero', text: 'Who wrote my name? Both times.' },
      { who: 'holloway', text: 'My clerk. Mr. Tally has the finest hand in this city. He wrote it on the plea deal, and he wrote it here. He keeps your account now. I believe he has grown fond of it.' },
      { who: 'hero', face: 'angry', text: '...Tally.' },
      { who: 'hero', text: 'I used to do this for a living, Mrs. Calder. A contract with a forged name on it isn\'t a contract. It\'s evidence. And I have the file.' },
      { who: 'holloway', face: 'smirk', text: 'Then bring your evidence to my court, counsellor. Thursday, at midnight. I do so enjoy an argument. Nobody has offered me one in three hundred years.' },
      { who: 'holloway', text: 'Go and see your sister. She is on the lift bridge. She has been there since dusk, which is a long time to stand in the cold deciding what to tell a brother.' }], () => {
      F.w_terms = 1; if (SC.bigCase) SC.bigCase.learn('terms'); if (hollo) hollo.pose = t => P.write(t); scene(false); S.cp = { area: 'canal', at: 'bridge' }; save();
      after(0.8, () => U.chapter(16, 'THE TRUTH', 'WEDNESDAY')); objective(); });
  }
  /* ---------- Canal Street on Wednesday: Nell at the stall, Josie on the bridge ---------- */
  function popCanalWed() {
    mark('cross', -9.2, 0, 9.4);
    nell = person('nell', -15.4, 0, 7.7, 0.63, t => P.idle(t), { face: 'neutral' });
    W.addInteract({ id: 'wnell', x: -15.1, y: 0, z: 8.4, r: 2.0, label: 'TALK', marker: !F.w_nell ? 'clue' : null, mh: 2.2, when: () => !S.enc, act: wedNell });
    wJosie = person('josie', -29.4, 0, 0.6, -PI / 2, t => P.idle(t * 0.6), { face: 'hurt', look: true });
    wJosie.on = !!F.w_terms;
    // the streetlamp on the bridge, the one Dad read his loans by: lit for her
    { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.6, 8), new THREE.MeshLambertMaterial({ color: 0x23262c })); post.position.set(-30.0, 1.8, 2.2); G.scene.add(post);
      const head = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 0.3, 10), new THREE.MeshBasicMaterial({ color: 0xffd9a0 })); head.position.set(-29.8, 3.55, 2.0); G.scene.add(head);
      G.addLamp(-29.4, 3.2, 1.6, 0xffd9a0, 1.5, 9); }
    W.addInteract({ id: 'wjosie', x: -28.4, y: 0, z: 0.6, fx: -29.4, fz: 0.6, r: 1.9, label: 'TALK', marker: 'clue', mh: 2.2, when: () => F.w_terms && !F.w_josie, act: josieTruth });
    W.addInteract({ id: 'wjosie2', x: -28.4, y: 0, z: 0.6, fx: -29.4, fz: 0.6, r: 1.9, label: 'TALK', when: () => F.w_josie, act: () => U.say([{ who: 'josie', text: SC.pick(['Go home, Dez. Get some sleep. Do the dead sleep? You look like you don\'t.', 'Thursday. You\'ll want a tie. You always looked better in front of a judge than anywhere else.', 'I\'m not going anywhere. That\'s new for me. I\'m trying it out.']) }]) });
  }
  function wedNell() {
    if (nell) { face(nell, pl.pos.x, pl.pos.z); nell.pose = t => P.talk(t); }
    const first = !F.w_nell; if (first) flag('w_nell');
    U.say(first ? [{ who: 'nell', face: 'smirk', text: 'Look at you. You\'ve got the face you used to have in court. The one that made the defence ask for a recess.' },
      { who: 'hero', text: 'I went back, Nell. To the Hall.' }, { who: 'nell', face: 'hurt', text: 'I know. I sat at the back of your hearing with a thermos, eleven years ago. I never told you what I thought of it.' },
      { who: 'nell', text: 'I thought somebody went to a lot of trouble to get rid of the best man in that building. Nobody goes to that much trouble over somebody who doesn\'t matter.' },
      F.w_terms ? { who: 'nell', face: 'hurt', text: 'Josie came by at dusk. Bought a coffee. Didn\'t drink it. She\'s been up on the lift bridge ever since, looking at the water like it owes her money.' }
        : { who: 'nell', text: 'Whatever you found in there, go and put it to whoever wrote it. And Dez: don\'t sign anything.' }]
      : [{ who: 'nell', text: F.w_josie ? 'You two talked? Good. Eleven years is a long time to save up a conversation.' : F.w_terms ? 'The bridge, Dez. She\'s been up there since dusk. Go on.' : SC.pick(['Coffee? It\'s worse than usual. I\'ve been distracted.', 'The Rise is at the west end. You know that. You just like hearing me say it.']) }],
      () => { if (nell) nell.pose = t => P.idle(t); objective(); });
  }
  SC.cineDef('wed.josie', () => ({ title: 'Wednesday: the lift bridge', music: 'still', shots: [
    { card: 'WEDNESDAY  ·  1:30 AM  ·  THE LIFT BRIDGE', at: [-25.0, 2.4, 7.6], look: [-29.4, 1.3, 0.6], to: [-25.6, 2.2, 6.4], fov: 40, lines: [
      ['vo', 'Josie was out on the lift bridge in the fog, with her elbows on the rail. Dad used to stand just there to read his loan papers by the streetlamp.'],
      ['vo', 'He taught me to read a contract on this bridge when I was fourteen. The trouble is always on page nine.']] },
    { at: [-26.5, 1.85, 2.9], look: [-29.3, 1.45, 0.4], to: [-26.8, 1.85, 2.6], fov: 34, lines: [
      ['josie', 'You\'ve been up the hill.'], ['hero', 'Page nine, Jo.'], ['josie', '...Page nine.']] }] }));
  function josieTruth() {
    scene(true); pl.place(-27.9, 0, 0.9, -PI / 2); pl.setState('idle'); if (wJosie) { face(wJosie, -27.9, 0.9); wJosie.pose = t => P.talk(t * 0.6); }
    SC.cine('wed.josie', () => { cam.orbit(v3(-28.6, 1.5, 0.7), 4.2, 0.12, 0.5, PI * 0.25, 40); truth(); }, { keep: true });
    const truth = () => U.say([
      { who: 'hero', text: 'You signed for me. Sixteen years old.' },
      { who: 'josie', face: 'hurt', text: 'Dad was on the stool with his heart stopped and eleven hundred dollars on his tab. You were on the front page. They were going to send you down ten years for a signature you never wrote.' },
      { who: 'josie', text: 'A man in a grey hat came into the Lethe and said there was a lady on a hill who could make it all go away. He was so polite, Dez. Nobody had been polite to us in a year.' },
      { who: 'hero', text: 'You called for me. Eleven forty-seven.' },
      { who: 'josie', face: 'hurt', text: 'I wanted you to tell me not to. The dispatch office was the only number I had. You weren\'t on the board. You were never on the board.' },
      { who: 'josie', text: 'So I went up the hill and I signed. And she said a girl of sixteen needed somebody to stand behind her. I said I didn\'t have anybody.' },
      { who: 'josie', face: 'hurt', text: 'And the little clerk smiled and wrote your name under mine. In your handwriting. Better than yours. He said it was a formality. He said it would never come to that, as long as I paid.' },
      { who: 'josie', text: 'And one more term, very small: if you ever found out what I\'d signed, it all fell due that night. So I left. If you\'d asked me, I\'d have told you. You always got everything out of me.' },
      { who: 'hero', text: 'And on Saturday, the list. Your name last, in your own hand.' },
      { who: 'josie', text: 'I put myself in Mercy\'s book so they\'d take me first, before Friday came round. I was going to be early for once in my life.' },
      { who: 'josie', face: 'hurt', text: 'They were earlier. Eleven forty-seven. Thirteen minutes. They didn\'t wait for me, Dez. They took you instead.', choices: [
        { label: '"Eleven years, Jo. I\'d have been a terrible audience. I\'d have listened."', tone: 'smart', lines: [{ who: 'josie', face: 'smirk', text: 'You\'d have gone up that hill with a briefcase and a closing argument. And they\'d have taken you then instead of now.' }] },
        { label: '"I\'d have stopped you."', tone: 'straight', lines: [{ who: 'josie', face: 'hurt', text: 'I know. That\'s why I never called again.' }] }] },
      { who: 'hero', text: F.burned ? 'She says I collect myself by Thursday midnight. That burning the book on Sunday made the whole debt mine.' : 'She says I collect myself by Thursday midnight, or she collects you.' },
      { who: 'josie', face: F.burned ? 'angry' : 'hurt', text: F.burned ? 'You burned it. You took it. You idiot, you took all of it.' : 'Then let her collect me. It was always mine.' },
      { who: 'hero', text: 'No. A deal signed with a forged name isn\'t a deal. It\'s evidence. Tally forged mine on a plea deal to ruin me, and then on your page to bind me. I\'ve got the file.' },
      { who: 'josie', text: 'You\'re going to argue with her?' },
      { who: 'hero', face: 'smirk', text: 'Thursday. Midnight. Her court.' },
      { who: 'josie', face: 'smirk', text: 'You always were better in a courtroom than anywhere else. Including home.' },
      { who: 'cap', text: 'At the end of the bridge somebody cleared his throat, the way a clerk does before he reads the charges.' }], () => tallyOnTheBridge());
  }
  function tallyOnTheBridge() {
    const tx = -27, tz = 4.0; showClerk(tx, 0, tz, Math.atan2(pl.pos.x - tx, pl.pos.z - tz)); cam.orbit(v3(-27.6, 1.5, 2.4), 5.0, 0.14, 0.4, PI * 0.1, 40);
    U.say([{ who: 'clerk', text: 'Mr. Calloway. Miss Calloway. Mrs. Calder\'s court will sit tomorrow at midnight. I am to be the clerk of it.' },
      { who: 'hero', face: 'angry', text: 'You wrote my name, Tally. Twice.' },
      { who: 'clerk', text: 'I write everybody\'s name, Mr. Calloway. It is the only thing I was ever good at.' },
      { who: 'clerk', text: 'For what it is worth, I wrote yours very carefully.' }], () => {
      hideClerk(); F.w_josie = 1; if (SC.bigCase) SC.bigCase.learn('hand'); save(); after(1.2, () => { fade(true); after(1.2, () => { scene(false); closing('wed.end', endWednesday); }); });
    });
  }
  SC.cineDef('wed.end', () => ({ title: 'Wednesday: the end of the night', music: 'still', shots: [
    { card: 'WEDNESDAY  ·  THE SMALL HOURS', at: [-25.6, 2.2, 6.4], look: [-29.0, 1.3, 0.8], to: [-25.0, 2.6, 7.6], fov: 42,
      setup: () => { pl.place(-27.9, 0, 0.9, -PI / 2); pl.setState('scripted'); pl.scriptRate = 5; pl.script = t => P.idle(t); }, lines: [
      ['vo', 'Tally walked off into the fog with his ledger under his arm, like a man going home after a long day at the office. I suppose he was.'],
      ['vo', 'Josie stayed on the bridge. So did I. We didn\'t say much. We\'d saved up eleven years of it, and it turned out most of it didn\'t need saying.']] },
    { at: [-14.6, 3.2, 5.6], look: [-28.6, 1.6, 0.8], to: [-15.8, 3.6, 5.2], fov: 34, lines: [
      ['vo', 'Tomorrow at midnight, Mrs. Calder\'s court would sit. Her clerk taking the minutes, her adjusters in the gallery, and the defendant already dead.'],
      ['vo', 'I used to be good at this. Thursday, I\'d find out if I still was.']] }] }));
  function endWednesday() {
    fade(false); const st = pl.stats;
    U.openMenu('<div class="card"><div class="tag">WEDNESDAY NIGHT</div><h2 style="margin-top:8px">END OF WEDNESDAY</h2><p>The second name in Mrs. Calder\'s book is Dez\'s own: <b>CALLOWAY, D. SURETY</b>, in Mr. Tally\'s copperplate. The House forged the deal that ruined him, then sold his sister the cure. Thursday at midnight, her court sits, and he means to argue.</p>' +
      stats('<tr><td>TIME</td><td>' + Math.floor(S.time / 60) + ' min ' + ('0' + Math.floor(S.time % 60)).slice(-2) + ' s</td></tr><tr><td>PATH</td><td>' + SC.PATHS[pl.path].name + '</td></tr>' +
      '<tr><td>THE SECOND NAME</td><td>Yours</td></tr><tr><td>THE FILE</td><td>Under your coat</td></tr>' + (F.w_pell ? '<tr><td>THE JUDGE\'S DOOR</td><td>Found</td></tr>' : '') +
      '<tr><td>GREY MEN PUT DOWN</td><td>' + (st.greys || 0) + '</td></tr><tr><td>CHALLENGE</td><td>' + SC.diff().name + '</td></tr>') +
      '<p class="sub">Next: Thursday night. Her court.</p>' +
      '<div class="row"><div class="mbtn y" data-go="u">ON TO THURSDAY</div><div class="mbtn s" data-go="k">KEEP WALKING</div><div class="mbtn s" data-go="t">TITLE</div></div></div>',
      { u: () => S.startThursday(), k: () => { U.closeMenu(); pl.control = true; objective(); }, t: () => { U.closeMenu(); SC.toTitle(); } });
    U.freeze = true;
  }
  /* ======================= THURSDAY: her court =======================
     The trial. At dusk on Canal Street Dez gathers what a lawyer needs: Nell and her dispatch log, and Josie's copy of
     page nine. At midnight Mrs. Calder's court sits in the Hall of Justice, with herself on the bench, Mr. Tally on
     the stand, the adjusters in the public benches and Josie in the dock. Cross-examination: step through each
     testimony, PRESS a statement for more, and PRESENT a lead from the week's case at the one that is a lie. */
  let uJosie = null, court = {};
  S.startThursday = function () {
    U.closeMenu(); timers.length = 0; SC.clearEnemies(); S.enc = null; S.wager = null;
    F.thursday = 1; G.setTime('night'); S.cp = { area: 'canal', at: 'start' }; pl.hp = pl.maxHp(); pl.chance = 1;
    enter('canal', 'start'); scene(true); fade(false); save();
    SC.cine('thu.open', () => { scene(false); after(0.4, () => U.chapter(17, 'THE WITNESSES', 'THURSDAY')); objective(); });
  };
  function thursdayGoal() {
    if (!F.u_nell) return ['NELL. A LAWYER NEEDS A WITNESS.', aim('canal', -15.6, 0, 7.6)];
    if (!F.u_josie) return ['JOSIE. ASK HER EXACTLY WHAT HAPPENED.', aim('canal', -28.4, 0, 0.6)];
    if (!F.u_court) return ['MIDNIGHT. WALK HER TO THE COURTHOUSE.', aim('canal', -28.4, 0, 0.6)];
    if (!F.u_verdict) return ['HER COURT', null];
    return ['THURSDAY\'S DONE. ON TO FRIDAY FROM THE PAUSE MENU.', null];
  }
  SC.cineDef('thu.open', () => ({ title: 'Thursday: the cold open', music: 'still', shots: [
    { card: 'THURSDAY  ·  9:40 PM  ·  CANAL STREET', at: [-9.6, 1.8, 11.2], look: [-16.2, 1.4, 8.2], to: [-10.1, 1.75, 10.6], fov: 38,
      setup: () => { pl.place(-6.4, 0, 10.6, PI); pl.setState('scripted'); pl.scriptRate = 6; pl.script = t => P.idle(t); }, lines: [
      ['vo', 'Thursday. Trial day. I used to sleep badly the night before a trial, then walk in at nine and win. I hadn\'t slept since Friday. I liked my chances.'],
      ['vo', 'Mrs. Calder\'s court would sit at midnight. A lawyer needs three things: a witness, an exhibit, and the nerve to stand up when nobody wants him to.']] },
    { at: [-21.6, 2.6, 9.6], look: [-29.0, 1.6, 0.8], to: [-22.4, 2.4, 8.8], fov: 36, lines: [
      ['vo', 'I had the nerve. I\'d always had the nerve. It was everything else I kept losing.']] }] }));
  function bridgeLamp() {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.6, 8), new THREE.MeshLambertMaterial({ color: 0x23262c })); post.position.set(-30.0, 1.8, 2.2); G.scene.add(post);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 0.3, 10), new THREE.MeshBasicMaterial({ color: 0xffd9a0 })); head.position.set(-29.8, 3.55, 2.0); G.scene.add(head);
    G.addLamp(-29.4, 3.2, 1.6, 0xffd9a0, 1.5, 9);
  }
  function popCanalThu() {
    mark('cross', -9.2, 0, 9.4); bridgeLamp();
    nell = person('nell', -15.4, 0, 7.7, 0.63, t => P.idle(t), { face: 'neutral' });
    W.addInteract({ id: 'unell', x: -15.1, y: 0, z: 8.4, r: 2.0, label: 'TALK', marker: !F.u_nell ? 'clue' : null, mh: 2.2, when: () => !S.enc, act: thuNell });
    uJosie = person('josie', -29.4, 0, 0.6, -PI / 2, t => P.idle(t * 0.6), { face: 'neutral', look: true });
    W.addInteract({ id: 'ujosie', x: -28.4, y: 0, z: 0.6, fx: -29.4, fz: 0.6, r: 1.9, label: 'TALK', marker: 'clue', mh: 2.2, when: () => !F.u_josie, act: josiePrep });
    W.addInteract({ id: 'ugo', x: -28.4, y: 0, z: 0.6, fx: -29.4, fz: 0.6, r: 1.9, label: 'MIDNIGHT', marker: 'clue', mh: 2.2, when: () => F.u_josie && !F.u_court, act: toCourt });
    W.addInteract({ id: 'ujosie2', x: -28.4, y: 0, z: 0.6, fx: -29.4, fz: 0.6, r: 1.9, label: 'TALK', when: () => F.u_verdict, act: () => U.say([{ who: 'josie', text: SC.pick(['You were good in there, Dez. You were always good in there.', 'Friday. One week. We\'ll think of something. You always think of something on the stairs.', 'I\'m not going anywhere. I keep saying it. I\'m starting to believe it.']) }]) });
  }
  function thuNell() {
    if (nell) { face(nell, pl.pos.x, pl.pos.z); nell.pose = t => P.talk(t); }
    if (F.u_nell) { U.say([{ who: 'nell', text: F.u_verdict ? 'Struck. One line through it. I heard the pen from the back row. Best sound I ever heard in a courtroom.' : F.u_josie ? 'Go on, then. Midnight. I\'ll be at the back with a thermos. Same as last time. Better ending, this time.' : 'Josie\'s on the bridge. Ask her exactly what happened. Exactly, Dez. Lawyers live in the exactly.' }], () => { if (nell) nell.pose = t => P.idle(t); }); return; }
    U.say([{ who: 'nell', face: 'smirk', text: 'Tonight\'s the night, then. Her court. Josie told me. Josie tells me things. You never do.' },
      { who: 'hero', text: 'I need a witness, Nell. Eleven years ago, the night Josie signed, she called Kestrel looking for me.' },
      { who: 'nell', face: 'hurt', text: 'Eleven forty-seven. I wrote it down. I was twenty and I wrote everything down.' },
      F.bc_log ? { who: 'nell', face: 'smirk', text: 'You\'ve already been through my crate. Don\'t think I didn\'t notice. Bring it. It\'s yours to wave about.' }
        : { who: 'cap', text: 'She reached under the counter and came up with a dispatch log, eleven years old, held shut with a rubber band. *FRI. J. CALLOWAY CALLED FOR D.C. NOT ON THE BOARD. 11:47 PM.*' },
      { who: 'nell', text: 'And Dez? Ask your questions short. You always won when you asked them short.', choices: [
        { label: '"Come and watch. Bring a thermos."', tone: 'smart', lines: [{ who: 'nell', face: 'smirk', text: 'I sat at the back of your last hearing with a thermos. I\'ll sit at the back of this one. Somebody has to clap.' }] },
        { label: '"If this goes wrong, Nell..."', tone: 'straight', lines: [{ who: 'nell', face: 'hurt', text: 'Then it goes wrong with me in the room. That\'s the deal. That was always the deal.' }] }] }], () => {
      F.u_nell = 1; if (SC.bigCase && !F.bc_log) SC.bigCase.learn('log'); if (nell) nell.pose = t => P.idle(t); save(); objective(); });
  }
  function josiePrep() {
    pl.control = false; if (uJosie) { face(uJosie, pl.pos.x, pl.pos.z); uJosie.pose = t => P.talk(t * 0.6); }
    U.say([{ who: 'josie', face: 'smirk', text: 'You look the way you used to before a trial. Like you\'d swallowed a clock.' },
      { who: 'hero', text: 'Tell me about that night, Jo. Exactly. Where you signed, who was there, what they gave you.' },
      { who: 'josie', text: 'Her study. Her, me, and the little clerk. Nobody else. I called Kestrel from the telephone in her hall, by the lilies, and you weren\'t on the board.' },
      { who: 'josie', text: 'And she gave me a copy. "Everyone gets a copy, dear, the same night. I am not a thief." I\'ve carried it eleven years.' },
      { who: 'cap', text: 'She took a folded paper from inside her coat, soft as cloth from folding. Page nine, in carbon, blue. *CALLOWAY, J.*, in her round hand. And under it, on the line where the surety signs: nothing.' },
      { who: 'hero', face: 'shock', text: 'It\'s blank.' },
      { who: 'josie', face: 'hurt', text: 'He wrote you in after I\'d gone. I never saw it till you told me. I never looked. I couldn\'t look at it.' },
      { who: 'hero', text: 'She\'ll say I was there. This says I wasn\'t. That\'s a case, Jo.' },
      { who: 'josie', text: 'Then walk me there at midnight. I\'m not going into that house\'s court on my own. I did that once.' }], () => {
      F.u_josie = 1; if (SC.bigCase) SC.bigCase.learn('copy'); if (uJosie) uJosie.pose = t => P.idle(t * 0.6); pl.control = true; save(); objective(); });
  }
  function toCourt() {
    pl.control = false; F.u_court = 1; S.cp = { area: 'court', at: 'door' }; save(); fade(true);
    after(1.2, () => { enter('court', 'door'); scene(true); fade(false); SC.cine('thu.court', () => { after(0.2, () => U.chapter(18, 'HER COURT', 'THURSDAY')); after(0.8, startTrial); }, { keep: true }); });
  }
  /* ---------- the Hall of Justice at midnight, set as a court ---------- */
  const SPOT = { witness: [-3.6, 0, -5.4, PI / 2], dez: [0.6, 0, -2.2, PI], josie: [3.8, 0, -5.0, -PI / 2], bench: [2.8, 4.2, -10.7, 0] };
  function popCourtThu() {
    if (W.chambersDoor && F.w_chambers) { W.chambersDoor.open = true; W.chambersDoor.k = 1; W.chambersDoor.sol.on = false; W.chambersDoor.g.rotation.y = -1.7; }
    if (W.courtGate) { W.courtGate.open = true; W.courtGate.k = 1; W.courtGate.sol.on = false; W.courtGate.g.rotation.y = 1.6; }
    court = {};
    court.calder = person('holloway', SPOT.bench[0], SPOT.bench[1], SPOT.bench[2], 0, t => P.idle(t * 0.5), { look: false, face: 'neutral' }); court.calder.always = true;
    court.josie = person('josie', SPOT.josie[0], 0, SPOT.josie[2], SPOT.josie[3], t => P.idle(t * 0.6), { look: false, face: 'neutral' });
    court.aber = person('abernethy', -10.4, 0, 2.5, PI / 2, t => P.write(t), { look: false }); court.aber.habit = 'clerk';
    court.greys = [[7.4, 3.15], [8.7, 3.15], [10.0, 3.15], [8.0, 7.6]].map((q, i) => person('grey', q[0], 0, q[1], PI, t => i === 3 ? P.idle(t * 0.4) : P.seated(t * 0.3 + i), { look: false, solid: false, face: 'neutral' }));
    court.nell = person('nell', 7.6, 0, -0.65, PI, t => P.seated(t * 0.4), { look: false, solid: false, face: 'neutral' });
    if (F.td_met) court.teddy = person('teddy', 9.6, 0, -0.65, PI, t => P.seated(t * 0.35), { look: false, solid: false, face: 'smirk' });
    SC.audio.emit = [];
  }
  function stage() {
    pl.place(SPOT.dez[0], 0, SPOT.dez[2], SPOT.dez[3]); pl.setState('scripted'); pl.scriptRate = 6; pl.script = t => P.idle(t); pl.vel.set(0, 0, 0);
    showClerk(SPOT.witness[0], 0, SPOT.witness[2], SPOT.witness[3]);
  }
  function look(k) {
    if (k === 'bench') cam.orbit(v3(2.8, 5.8, -10.7), 5.2, -0.4, 0.03, 0.35, 34);
    else if (k === 'witness') cam.orbit(v3(-3.6, 1.6, -5.4), 3.4, 0.1, 0.04, PI / 2 + 0.45, 36);
    else if (k === 'josie') cam.orbit(v3(3.8, 1.55, -5.0), 3.2, 0.1, 0.04, -PI / 2 - 0.4, 36);
    else if (k === 'room') cam.orbit(v3(1.0, 2.2, -4.0), 9.0, 2.2, 0.04, 0.5, 44);
    else cam.orbit(v3(0.6, 1.6, -2.2), 3.6, 0.15, 0.04, PI - 0.5, 38);
  }
  SC.cineDef('thu.court', () => ({ title: 'Thursday: her court', music: 'still', shots: [
    { card: 'THURSDAY  ·  MIDNIGHT  ·  THE HALL OF JUSTICE', at: [0.4, 2.0, 8.4], look: [1.2, 3.2, -8], to: [0.6, 2.4, 6.4], fov: 46, setup: stage, lines: [
      ['vo', 'The Hall of Justice at midnight. The desk, the benches, the gallery. Everything where I\'d left it eleven years ago, except the judge.']] },
    { at: [4.6, 4.6, -5.2], look: [2.8, 5.7, -10.7], to: [4.2, 4.8, -5.8], fov: 32, setup: () => SC.audio.sfx('gavel', 3), lines: [
      ['holloway', 'This court is in session. Mr. Tally will give evidence and take the minutes, which saves on clerks. Mr. Calloway will be brief.'],
      ['vo', 'She sat up on the gallery rail where the judge\'s bench should have been, as if she\'d been sitting there since the building was a field.']] },
    { at: [5.0, 3.0, -4.0], look: [9.0, 0.7, 1.4], to: [5.3, 3.1, -3.6], fov: 42, lines: [
      ['vo', 'Her adjusters filled the public benches with their hats on their knees. At the back, Nell, with a thermos.'],
      ['vo', 'And Teddy Ashgrove beside her, in a grey hat, as a joke. Nobody laughed. Teddy laughed.', () => F.td_met]] },
    { at: [0.8, 1.65, -6.3], look: [3.8, 1.5, -5.0], to: [1.0, 1.65, -6.0], fov: 34, lines: [
      ['vo', 'And in the dock, because somebody always has to be in the dock, my sister.']] }] }));
  /* ---------- cross-examination ---------- */
  const say2 = (who, text, face) => ({ who, text, face });
  const TRIAL = [
    { id: 'u_t1', who: 'clerk', at: 'witness', title: 'MR. TALLY, CLERK OF THE HOUSE', topic: 'THE PLEA DEAL',
      intro: [say2('holloway', 'Mr. Tally. The plea deal, if you please.'), say2('clerk', 'Madam. Eleven years ago a plea deal was entered in the matter of the people against the Long Night. I am familiar with it.')],
      st: [{ t: 'The deal was signed by Mr. Calloway, in his own hand, on page nine.', press: [say2('hero', 'You were there when I signed it?'), say2('clerk', 'I know his hand, Mr. Calloway. One need not be present to know a hand.')] },
        { t: 'I have seen his signature many times. I keep his account.', press: [say2('hero', 'Since when?'), say2('clerk', 'Since Friday. Before that, I kept other things of his.'), say2('holloway', 'Proceed, Mr. Tally. Less poetry.')] },
        { t: 'It came to the court in the ordinary way, from the District Attorney\'s own office.', contra: 'plea', alt: { abernethy: 1, framed: 1 }, altLine: 'Your own night clerk says it came by hand, Your Honour. A man in a grey hat. And the deal says so itself.', press: [say2('hero', 'The ordinary way. You\'re sure.'), say2('clerk', 'The ordinary way, Mr. Calloway, is the only way I know.')] },
        { t: 'The House had no part in it. The House does not trouble itself with the courts of the living.', press: [say2('hero', 'Never?'), say2('holloway', 'Rarely, counsellor. And never on a Thursday.')] }],
      hint: 'How did that deal get to the court, Dez? Read the back of it.',
      win: [say2('cap', 'Dez held up the last page of the plea deal and turned it over.'), say2('hero', 'Stamped on the back, Your Honour, small, in violet ink: RECEIVED BY HAND. THE HOUSE.', 'angry'),
        say2('hero', 'Not the District Attorney\'s office. Not the ordinary way. A man in a grey hat carried it in, and Mr. Abernethy took it from him.'), say2('cap', 'At the night desk, Mr. Abernethy, without looking up, raised one hand.'),
        say2('holloway', 'The stamp is ours. Noted.')] },
    { id: 'u_t2', who: 'clerk', at: 'witness', title: 'MR. TALLY, CLERK OF THE HOUSE', topic: 'THE CHARGES',
      intro: [say2('holloway', 'The charges against Mr. Calloway, Mr. Tally. What became of them?')],
      st: [{ t: 'Three weeks later, the charges against Mr. Calloway were withdrawn.', press: [say2('hero', 'Withdrawn by whom?'), say2('clerk', 'By the court. Courts withdraw things. It is one of their pleasures.')] },
        { t: 'Withdrawn in the ordinary way, on the motion of the prosecution, before a judge.', contra: 'docket', press: [say2('hero', 'Which judge?'), say2('clerk', 'A judge. They are much alike, in the minutes.')] },
        { t: 'Nobody paid for it. The law is not for sale.', press: [say2('holloway', 'Not in your courts, at any rate, counsellor. Mine are more honest about it.')] },
        { t: 'Miss Calloway\'s account is a separate matter entirely.', press: [say2('josie', 'It is NOT—', 'angry'), say2('holloway', 'The dock will be quiet, or the dock will be emptied.')] }],
      hint: 'The docket book, Dez. What did it say in the margin?',
      win: [say2('hero', 'The court\'s own docket for that year. No motion. No judge. Withdrawn on a Friday.'),
        say2('hero', 'And in the margin, in the same violet ink: SETTLED. SEE ACCOUNT OF CALLOWAY, J.', 'angry'),
        say2('hero', 'The House forged the deal that ruined me, and three weeks later it sold my sister the cure. Not two matters, Your Honour. One invoice.'),
        say2('holloway', 'Mr. Tally?'), say2('clerk', '...The margin is mine, madam.'), say2('holloway', 'Noted.')] },
    { id: 'u_t3', who: 'holloway', at: 'bench', title: 'MRS. CALDER, FOR THE HOUSE', topic: 'THE NIGHT SHE SIGNED',
      intro: [say2('holloway', 'I shall give this evidence myself. It is my book, and I was there. You may cross-examine me, counsellor. Try to enjoy it.')],
      st: [{ t: 'Miss Calloway came to my house eleven years ago, on a Friday night, and asked for terms.', press: [say2('hero', 'She was sixteen.'), say2('holloway', 'She was very clear. Sixteen is a clear age. It is later that people go vague.')] },
        { t: 'I required a surety. She named her brother.', press: [say2('josie', 'I said I didn\'t HAVE anybody!', 'angry'), say2('holloway', 'And yet, dear, somebody was written down.')] },
        { t: 'Both of them signed that night, in my study, in my presence, at a quarter to twelve.', contra: 'log', press: [say2('hero', 'A quarter to twelve exactly?'), say2('holloway', 'The clock in my hall stopped at a quarter to twelve that night. I remember it particularly.')] },
        { t: 'Mr. Calloway stood where you are standing and wrote his name.', press: [say2('hero', 'I\'ve never stood in your study before Monday.'), say2('holloway', 'So you keep saying. The book says otherwise. The book is very rarely wrong.')] }],
      hint: 'Dez. Where was Josie two minutes after a quarter to twelve? I wrote it down.',
      win: [say2('hero', 'At a quarter to twelve, both of us, in your study.'), say2('holloway', 'Just so.'),
        say2('hero', 'Then explain this. Nell Darrow\'s dispatch log, Kestrel Couriers. FRI. J. CALLOWAY CALLED FOR D.C. NOT ON THE BOARD. 11:47 PM.', 'angry'),
        say2('hero', 'Two minutes after you say I signed beside her, my sister was on the telephone in your hall, looking for me. You don\'t call for a man who\'s standing next to you.'),
        say2('cap', 'From the back of the public benches, the sound of a thermos lid being screwed on, firmly.'),
        say2('holloway', '...Then he signed later that night. The book does not care when.', 'smirk')] },
    { id: 'u_t4', who: 'holloway', at: 'bench', title: 'MRS. CALDER, FOR THE HOUSE', topic: 'THE COPY',
      intro: [say2('holloway', 'Very well. I shall amend.')],
      st: [{ t: 'The surety signed later that night, after Miss Calloway had gone home.', press: [say2('hero', 'Who saw him sign?'), say2('holloway', 'My clerk. He sees everything. It is his only vice.')] },
        { t: 'Everyone who signs my book is given a copy, the same night. I am not a thief.', press: [say2('hero', 'The same night. Always?'), say2('holloway', 'Always. A lender who does not give copies is a robber with a pen.')] },
        { t: 'The copy I gave Miss Calloway bears both names, as the book does.', contra: 'copy', press: [say2('hero', 'Both names. On her copy.'), say2('holloway', 'On every copy, counsellor. That is what a copy is.')] },
        { t: 'A name in my book is a name. I do not ask whose hand held the pen.', press: [say2('hero', 'You should start.'), say2('holloway', 'I have been considering it, these last five minutes.')] }],
      hint: 'Josie\'s carbon, Dez. Look at the line under her name.',
      win: [say2('cap', 'He held up the carbon, soft as cloth from eleven years of folding.'),
        say2('hero', 'Her copy, Your Honour. Given the same night, by your own rule. CALLOWAY, J. And under it, where the surety signs: nothing.', 'angry'),
        say2('hero', 'When she left your house there was no surety. Somebody wrote my name in after she\'d gone, in a hand better than mine.'),
        say2('holloway', 'Mr. Tally. Take the stand. Again.')] },
    { id: 'u_t5', who: 'clerk', at: 'witness', title: 'MR. TALLY, CLERK OF THE HOUSE', topic: 'THE HAND',
      intro: [say2('clerk', 'Madam.')],
      st: [{ t: 'I am the clerk of the House. I keep the books. I do not write in them, except as instructed.', press: [say2('hero', 'Who instructed you to write my name?'), say2('clerk', 'I do not recall being instructed to write your name, Mr. Calloway.'), say2('hero', 'That\'s not a no.')] },
        { t: 'I witnessed the surety\'s signature. I did not write it.', contra: 'hand', press: [say2('hero', 'You saw me sign.'), say2('clerk', 'I saw a signature. That is what a witness does.')] },
        { t: 'Mr. Calloway\'s hand is quite distinctive. I would know it anywhere.', press: [say2('hero', 'You should. You\'ve practised it.')] },
        { t: 'I have kept his account most carefully since Friday. That is all.', press: [say2('clerk', 'Most carefully.')] }],
      hint: 'He told you something on the bridge, Dez. In front of Josie.',
      win: [say2('hero', 'Last night on the lift bridge you said something to me, Mr. Tally. In front of a witness.'), say2('josie', 'I heard him.'),
        say2('hero', '"I write everybody\'s name, Mr. Calloway. For what it is worth, I wrote yours very carefully."'),
        say2('cap', 'For a long moment the clerk of the House looked at the man he had written into a book. Then he took off his bowler and held it against his chest.'),
        say2('clerk', 'Yes. I wrote it. On the plea deal, eleven years ago, because I was told to. And on page nine, after the girl had gone, because I was told to.'),
        say2('clerk', 'I have the finest hand in the city, madam. In four hundred years nobody has once asked me what I would like to write.')] }];
  const CRED = 5, OVERRULED = ['That is a receipt for nothing, counsellor.', 'The court fails to see the relevance. The court is not alone.', 'You are wasting my evening, Mr. Calloway. I have so few left that are interesting.', 'Objection noted, and ignored.'];
  const tr = S.trial = { i: 0, k: 0, cred: CRED, miss: 0, on: false }; S.TRIAL = TRIAL;
  function startTrial() {
    if (tr.on) return; tr.on = true; if (!tr.set || tr.set === TRIAL) Object.assign(tr, { set: TRIAL, look, stage, done: verdict, court: true }); tr.stage(); scene(true); tr.i = tr.set.findIndex(T => !F[T.id]); if (tr.i < 0) { tr.done(); return; }
    tr.k = 0; tr.cred = CRED; tr.miss = 0;
    const first = !F.u_tut; F.u_tut = 1; save();
    const go = () => testimony();
    if (first) { tr.look('dez'); U.say([{ who: 'cap', text: '*CROSS-EXAMINATION.* Step through the testimony with ◀ and ▶. *PRESS* a statement to push the witness on it. When a statement is a lie, *PRESENT* the lead from the case that proves it.' },
      { who: 'cap', text: 'Present the wrong thing and the court thinks less of you. Lose all five marks of *CREDIBILITY* and you begin that testimony again.' }], go); } else go();
  }
  function testimony() {
    const T = tr.set[tr.i]; tr.k = 0; tr.miss = 0; tr.look(T.at); if (tr.court) { if (T.at === 'bench') hideClerkQuiet(); else showClerkAt(); }
    U.say(T.intro, () => card());
  }
  function showClerkAt() { if (!clerk.group.visible) showClerk(SPOT.witness[0], 0, SPOT.witness[2], SPOT.witness[3]); }
  function hideClerkQuiet() { clerk.group.visible = true; clerk.group.position.set(-10.0, 0, 4.6); clerk.group.rotation.y = PI / 2; }   // at the desk, taking the minutes
  function card() {
    const T = tr.set[tr.i], s = T.st[tr.k];
    const fns = { p: () => { tr.k = (tr.k + T.st.length - 1) % T.st.length; SC.audio.sfx('ui'); card(); }, n: () => { tr.k = (tr.k + 1) % T.st.length; SC.audio.sfx('ui'); card(); },
      q: () => { U.closeMenu(); U.say(s.press, card); }, e: () => record(), pm: () => U.pause(card) };
    // on a controller the shoulders step through the testimony, X presses, Y presents: the cursor can stay where it is
    Object.assign(fns, { padLB: fns.p, padRB: fns.n, padX: fns.q, padY: fns.e });
    U.openMenu('<div class="card trial"><div class="who"><span>' + T.title + '</span><span class="cred">CREDIBILITY ' + '<b>' + '\u25cf'.repeat(tr.cred) + '</b>' + '\u25cb'.repeat(CRED - tr.cred) + '</span><span class="mbtn s tpause" data-go="pm">MENU' + U.gp('pause') + '</span></div>' +
      '<div class="topic">TESTIMONY: ' + T.topic + ' \u00b7 ' + (tr.k + 1) + ' / ' + T.st.length + '</div><div class="stmt">\u201c' + s.t + '\u201d</div>' +
      '<div class="row"><div class="mbtn s" data-go="p">' + U.gp('lb') + ' \u25c0</div><div class="mbtn s" data-go="q">PRESS' + U.gp('padX') + '</div><div class="mbtn y" data-go="e">PRESENT' + U.gp('padY') + '</div><div class="mbtn s" data-go="n">\u25b6 ' + U.gp('rb') + '</div></div></div>', fns, true);
  }
  function record() {
    const T = tr.set[tr.i], s = T.st[tr.k], list = SC.LEADS.filter(l => F['bc_' + l.id]), fns = { b: card, padLB: () => U.nav(0, -1), padRB: () => U.nav(0, 1) };
    list.forEach((l, i) => { fns['x' + i] = () => present(l.id); });
    U.openMenu('<div class="card trial ev"><div class="who"><span>THE CASE: PRESENT AGAINST</span><span>\u201c' + s.t.slice(0, 60) + (s.t.length > 60 ? '\u2026' : '') + '\u201d</span></div><div class="evs">' +
      list.map((l, i) => '<div class="mbtn s" data-go="x' + i + '"><b>' + l.title + '</b><small>' + l.text + '</small></div>').join('') + '</div><div class="row"><div class="mbtn s" data-go="b">BACK' + U.gp('back') + '</div></div></div>', fns, true);
  }
  function present(id) {
    const T = tr.set[tr.i], s = T.st[tr.k]; U.closeMenu();
    const alt = s.alt && s.alt[id];   // a lead that proves the same lie is as good as the paper
    if (s.contra === id || alt) {
      SC.audio.sfx('clue'); SC.input.rumble(0.9, 0.7, 240); SC.input.triggers(0.8, 0.8, 160); after(1.6, () => SC.audio.sfx('gallery')); tr.look('dez'); pl.script = () => P.present;
      U.say([{ who: 'hero', face: 'angry', text: '*OBJECTION.*' }].concat(alt && s.altLine ? [{ who: 'hero', text: s.altLine }] : [], T.win.filter(l => !l.when || l.when())), () => {
        pl.script = t => P.idle(t); F[T.id] = 1; pl.stats.objections = (pl.stats.objections || 0) + 1; save();
        tr.i = tr.set.findIndex(X => !F[X.id]); if (tr.i < 0) { tr.done(); return; } tr.cred = Math.min(CRED, tr.cred + 1); testimony(); });
      return;
    }
    tr.cred--; tr.miss++; SC.audio.sfx('deny'); after(0.3, () => SC.audio.sfx('gavel', 1)); pl.stats.overruled = (pl.stats.overruled || 0) + 1;
    const lines = [{ who: 'holloway', face: 'smirk', text: OVERRULED[(tr.miss + tr.i) % OVERRULED.length] }];
    if (tr.cred <= 0) { lines.push({ who: 'holloway', text: 'Enough. The witness will begin again, and you, counsellor, will do better.' }); tr.cred = CRED; tr.k = 0; }
    else if (tr.miss === 2 || (tr.miss > 2 && SC.tipsOn && SC.tipsOn())) lines.push({ who: 'nell', text: '(from the back, not quietly) ' + T.hint });
    tr.look('bench'); U.say(lines, () => { tr.look(T.at); card(); });
  }
  function verdict() {
    look('bench'); hideClerkQuiet(); SC.audio.sfx('gavel', 1); if (court.calder) court.calder.pose = t => P.write ? P.write(t) : P.talk(t);
    U.say([{ who: 'holloway', text: 'The court has heard enough.' },
      { who: 'holloway', text: 'A name I did not see signed is not a name in my book. It is a forgery. And a forgery in my book, Mr. Tally, is a theft from me.' },
      { who: 'holloway', text: 'CALLOWAY, D., surety, page nine: struck.' },
      { who: 'cap', text: 'She drew one line through it. The whole hall heard the pen.' },
      { who: 'holloway', text: F.burned ? 'Miss Calloway\'s account was paid eleven years ago, when your charges were withdrawn. It stands settled. And the debt you took from the fire on Sunday, counsellor, goes out with the name it was written under. I do not collect twice.' : 'Miss Calloway\'s account was paid eleven years ago, when your charges were withdrawn. It stands settled. I do not collect twice.' },
      { who: 'josie', face: 'shock', text: '...Settled.' },
      { who: 'holloway', text: 'Mr. Tally. Your pen, please.' },
      { who: 'cap', text: 'The clerk of the House crossed the marble, climbed the stair, and laid his pen on the rail in front of her. He did not hurry. He had never once hurried.' },
      { who: 'clerk', text: 'Four hundred and twelve years, madam.' },
      { who: 'holloway', text: 'And not one blot. Until this week. Go home, Mr. Tally. If you can remember where it is.' },
      { who: 'holloway', text: 'As for you, counsellor. You have won your case. You have not paid your loan.' },
      { who: 'holloway', text: 'On Friday night, at eleven forty-seven, it will be one week since Halloran Alley. We shall settle then. Without a clerk, I shall have to keep your account myself. I shall keep it very carefully.' },
      { who: 'holloway', face: 'smirk', text: 'Court is adjourned. It was a pleasure, Mr. Calloway. Nobody has argued with me so well in three hundred years.' }], () => {
      SC.audio.sfx('gavel', 3); after(0.9, () => SC.audio.sfx('gallery')); F.u_verdict = 1; S.cp = { area: 'canal', at: 'bridge' }; save(); if (SC.bigCase) SC.bigCase.learn('struck');
      fade(true); after(1.2, () => { tr.on = false; hideClerk(); closing('thu.end', endThursday); });
    });
  }
  SC.cineDef('thu.end', () => ({ title: 'Thursday: the end of the night', music: 'still', shots: [
    { card: 'THURSDAY  ·  12:58 AM  ·  THE GALLERY', at: [0.6, 5.6, -12.8], look: [-0.7, 5.0, -18.95], to: [0.9, 5.6, -13.4], fov: 38,
      setup: () => { clerk.group.visible = true; clerk.group.position.set(-0.7, 4.2, -18.7); clerk.group.rotation.y = 0; clerk.anim.apply(P.seated ? P.seated(0) : P.clerk(0), 999, 0.016); }, lines: [
      ['vo', 'On the way out I passed Tally. He was sitting on the bench outside the judge\'s chambers with his hat on his knees, like a man waiting to be called.'],
      ['vo', 'Without his pen he looked smaller. Or maybe that was just the size he\'d always been, and the pen had been doing the rest.']] },
    { at: [0.4, 2.0, 8.4], look: [1.2, 3.2, -8], to: [0.2, 2.2, 7.4], fov: 46,
      setup: () => { clerk.group.visible = false; pl.place(0.4, 0, 2.8, 0); pl.setState('scripted'); pl.scriptRate = 6; pl.script = t => P.idle(t); }, lines: [
      ['vo', 'Josie took my arm on the steps. Nell went ahead to open her stall, because somebody would want coffee. Somebody always wants coffee after a verdict.'],
      ['vo', 'One week since Halloran Alley, tomorrow at eleven forty-seven. I\'d been dead seven days, and I\'d finally won a case.'],
      ['vo', 'In my experience, that\'s exactly when they come for you.']] }] }));
  function endThursday() {
    fade(false); const st = pl.stats;
    U.openMenu('<div class="card"><div class="tag">THURSDAY NIGHT</div><h2 style="margin-top:8px">END OF THURSDAY</h2><p>Mrs. Calder\'s court struck <b>CALLOWAY, D.</b> from page nine. Mr. Tally confessed to the hand, and laid down his pen. Josie\'s account stands settled. Dez\'s does not: on Friday at 11:47, one week since Halloran Alley, the lender settles.</p>' +
      stats('<tr><td>TIME</td><td>' + Math.floor(S.time / 60) + ' min ' + ('0' + Math.floor(S.time % 60)).slice(-2) + ' s</td></tr><tr><td>PATH</td><td>' + SC.PATHS[pl.path].name + '</td></tr>' +
      '<tr><td>OBJECTIONS SUSTAINED</td><td>' + (st.objections || 0) + '</td></tr><tr><td>OVERRULED</td><td>' + (st.overruled || 0) + '</td></tr><tr><td>THE VERDICT</td><td>Struck</td></tr><tr><td>CHALLENGE</td><td>' + SC.diff().name + '</td></tr>') +
      '<p class="sub">Next: Friday. One week.</p>' +
      '<div class="row"><div class="mbtn y" data-go="f">ON TO FRIDAY</div><div class="mbtn s" data-go="k">KEEP WALKING</div><div class="mbtn s" data-go="t">TITLE</div></div></div>',
      { f: () => S.startFinale(), k: () => { U.closeMenu(); scene(false); fade(true); after(0.6, () => { enter('canal', 'bridge'); fade(false); pl.control = true; U.showHud(true); objective(); }); }, t: () => { U.closeMenu(); SC.toTitle(); } });
    U.freeze = true;
  }
  S.resumeTrial = () => {
    if (F.finale && W.areaId === 'block') { if (F.f_hearing && !F.f_ruled) after(1.0, startHearing); else if (F.f_ruled && !F.f_fight) after(1.5, () => { if (!S.enc) startEnc('fin'); }); return; }
    if (F.thursday && F.u_court && !F.u_verdict && W.areaId === 'court') after(1.0, startTrial); };
  /* ======================= FRIDAY, ONE WEEK: the settlement =======================
     (Story notes for the finale are kept short on purpose: the owner wants to play it fresh.)
     A week to the minute since Halloran Alley. Ferry Street, the Lethe, everybody who came, and at 11:47 the lender in
     the alley mouth. A last hearing (the trial engine, two testimonies), a fight the arithmetic insists on, and a choice
     that the week has been weighting: three endings, each told at dawn, each with a price. */
  let fin = {};
  S.startFinale = function () {
    U.closeMenu(); scene(false); timers.length = 0; SC.clearEnemies(); S.enc = null; S.wager = null; tr.on = false; tr.set = null;
    F.finale = 1; G.setTime('night'); S.cp = { area: 'block', at: 'ferry' }; pl.hp = pl.maxHp(); pl.chance = 1;
    enter('block', 'ferry'); scene(true); fade(false); save();
    SC.cine('fin.open', () => { scene(false); after(0.4, () => U.chapter(19, 'ONE WEEK', 'FRIDAY')); objective(); });
  };
  function finaleGoal() {
    if (!F.f_lethe) return ['THE LETHE. EVERYBODY CAME.', aim('block', -9.0, 0, 17.6)];
    if (!F.f_hearing) return ['HALLORAN ALLEY. ELEVEN FORTY-SEVEN.', aim('block', 0.4, 0, 17.2)];
    if (!F.f_ruled) return ['THE SETTLEMENT', null];
    if (!F.f_fight) return ['THE BOOK MUST BALANCE', null];
    if (!F.f_end) return ['MRS. CALDER, IN THE ALLEY', aim('block', 0.4, 0, 17.2)];
    return ['THE END', null];
  }
  SC.cineDef('fin.open', () => ({ title: 'Friday, one week: the cold open', music: 'still', shots: [
    { card: 'FRIDAY  ·  ONE WEEK LATER  ·  11:20 PM', at: [9, 1.7, 9.2], look: [-9.2, 3.4, 17.9], to: [6, 1.8, 9.8], fov: 44,
      setup: () => { pl.place(-6, 0, 13.5, 0); pl.setState('scripted'); pl.scriptRate = 6; pl.script = t => P.idle(t); }, lines: [
      ['vo', 'Friday. A week to the night. It rained, the way it had the first time, as if the city wanted to be sure I recognised it.']] },
    { at: [3.2, 1.6, 14.0], look: [0.4, 1.8, 24], to: [2.6, 1.7, 14.6], fov: 38, lines: [
      ['vo', 'Halloran Alley. Every courier in this city knows you don\'t take it at night. I took it anyway. I always take it anyway.'],
      ['vo', 'Thirty minutes to eleven forty-seven. In my experience, the last half hour is when you find out who your friends are. Mine were all in the Lethe.']] }] }));
  function popBlockFin() {
    fin = { p: {} };
    if (!F.f_hearing) {
      fin.p.josie = person('josie', -8.2, 0, 17.4, 0.3, t => P.idle(t * 0.6), { face: 'neutral' });
      fin.p.nell = person('nell', -10.4, 0, 15.7, 0.5, t => P.idle(t), { face: 'neutral' });
      fin.p.bar = F.otis === 'taken' ? person('mags', -11.6, 0, 17.2, 0.7, t => P.idle(t), { face: 'hurt' }) : person('otis', -11.6, 0, 17.2, 0.7, t => P.barkeep(t), { face: 'smirk' });
      if (F.td_met) fin.p.teddy = person('teddy', -6.6, 0, 16.6, -0.2, t => P.idle(t), { face: 'smirk' });
      if (F.cs_part_done) fin.p.frank = person('frank', -13.4, 0, 16.0, 0.9, t => P.idle(t * 0.8), { face: 'neutral' });
    }
    W.addInteract({ id: 'flethe', x: -8.6, y: 0, z: 16.2, fx: -8.2, fz: 17.4, r: 2.2, label: 'TALK', marker: 'clue', mh: 2.3, when: () => !F.f_lethe, act: letheGoodbyes });
    W.addInteract({ id: 'falley', x: 0.4, y: 0, z: 17.2, r: 1.8, label: '11:47', marker: 'clue', mh: 2.0, when: () => F.f_lethe && !F.f_hearing, act: theHearing });
    W.addInteract({ id: 'fchoice', x: 0.4, y: 0, z: 17.2, r: 1.8, label: 'SETTLE', marker: 'clue', mh: 2.0, when: () => F.f_fight && !F.f_end && !S.finTalk, act: theChoice });
    SC.audio.emit = [{ x: -6, y: 0, z: 18.4, kind: 'bar', r: 15 }];
  }
  function letheGoodbyes() {
    pl.control = false; const j = fin.p.josie; if (j) { face(j, pl.pos.x, pl.pos.z); }
    const bar = F.otis === 'taken' ? 'mags' : 'otis';
    U.say([{ who: 'cap', text: 'They were all outside the Lethe in the rain, as if somebody had sent out invitations. Nobody had. In this city nobody ever has to.' },
      { who: bar, face: bar === 'otis' ? 'smirk' : 'hurt', text: bar === 'otis' ? 'I kept your father\'s stool. And your tab. Both still open. Don\'t make me close either of them tonight.' : 'The sign\'s still off. I come and stand under it anyway. Habit. Like you.' },
      { who: 'nell', text: 'I brought a thermos. I don\'t know why. I think I thought it might help. It never helps. I keep bringing it.' },
      F.td_met ? { who: 'teddy', face: 'smirk', text: 'I\'ve brought nothing but my tab, which stands at ' + (F.td_tab || 0) + '. I thought tonight might be a good night to discuss terms.' } : { who: 'cap', text: 'A long black car idled at the far end of Ferry Street with its lights off. Nobody got out.' },
      F.cs_part_done ? { who: 'frank', text: 'Thirty years a cop. I know what a stakeout looks like. This is one. I\'ll stand at the back, if it\'s all the same.' } : null,
      { who: 'josie', text: 'Eleven forty-seven, Dez.', choices: [
        { label: '"I\'ve been dead a week, Jo. I\'ve gotten good at it."', tone: 'smart', lines: [{ who: 'josie', face: 'smirk', text: 'You were always good at everything except staying.' }] },
        { label: '"Whatever happens, it isn\'t on you. It never was."', tone: 'straight', lines: [{ who: 'josie', face: 'hurt', text: 'It was always on me. I just let you carry it for a week.' }] }] },
      { who: 'josie', text: 'Go on. We\'ll be right here. We\'re always right here. That\'s what we\'re for.' }].filter(Boolean), () => {
      if (j) j.pose = t => P.idle(t * 0.6); pl.control = true; F.f_lethe = 1; S.cp = { area: 'block', at: 'ferry' }; save(); objective(); });
  }
  /* ---------- 11:47: the lender in the alley, and a last hearing ---------- */
  const FSPOT = { calder: [0.4, 0, 21.6, PI], dez: [0.4, 0, 16.4, 0] };
  function finLook(k) {
    if (k === 'bench' || k === 'witness') cam.orbit(v3(0.4, 1.7, 21.6), 3.6, 0.1, 0.03, PI + 0.4, 36);
    else if (k === 'josie') cam.orbit(v3(-8.2, 1.55, 17.4), 3.4, 0.1, 0.04, 0.6, 38);
    else cam.orbit(v3(0.4, 1.6, 16.4), 3.6, 0.15, 0.04, 0.45, 38);
  }
  function finStage() {
    pl.place(FSPOT.dez[0], 0, FSPOT.dez[2], FSPOT.dez[3]); pl.setState('scripted'); pl.scriptRate = 6; pl.script = t => P.idle(t); pl.vel.set(0, 0, 0);
    if (!fin.calder || !fin.calder.on) fin.calder = person('holloway', FSPOT.calder[0], 0, FSPOT.calder[2], FSPOT.calder[3], t => P.idle(t * 0.5), { look: false, face: 'neutral' });
    clerk.group.visible = true; clerk.group.position.set(2.2, 0, 20.4); clerk.group.rotation.y = PI + 0.5; clerk.anim.apply(P.clerk(0), 999, 0.016);
  }
  SC.cineDef('fin.calder', () => ({ title: 'Friday, one week: the lender', music: 'still', shots: [
    { card: 'FRIDAY  ·  11:46 PM  ·  HALLORAN ALLEY', at: [1.6, 1.5, 14.2], look: [0.4, 1.7, 21.6], to: [1.2, 1.6, 15.0], fov: 40, setup: finStage, lines: [
      ['vo', 'She was waiting in the mouth of the alley, under an umbrella somebody else was holding. For the first time in three hundred years, Mrs. Calder had come down the hill.'],
      ['vo', 'Tally stood a pace behind her with his hands empty. A clerk without a pen looks like a man who has forgotten what his hands are for.']] },
    { at: [-0.6, 1.75, 18.4], look: [0.4, 1.75, 21.6], to: [-0.3, 1.75, 18.8], fov: 32, lines: [
      ['holloway', 'Good evening, Mr. Calloway. One week. You have used it well. Shall we settle?']] }] }));
  const FIN = [
    { id: 'f_t1', who: 'holloway', at: 'bench', title: 'MRS. CALDER, FOR THE HOUSE', topic: 'THE COLLECTION',
      intro: [say2('holloway', 'Allow me to state the account, as I would in any house that keeps books.')],
      st: [{ t: 'A week ago tonight, at eleven forty-seven, the surety on page nine was collected here, in this alley.', press: [say2('hero', 'Collected. You mean shot.'), say2('holloway', 'I mean collected. The method was Deacon Voss\'s. I do not choose the method. I only keep the minute.')] },
        { t: 'My adjusters were punctual. They always are.', press: [say2('hero', 'Punctual to what?'), say2('holloway', 'To the account, counsellor. What else is there to be punctual to?')] },
        { t: 'Miss Calloway\'s account fell due, and was collected at the proper time.', contra: 'card', press: [say2('hero', 'The proper time.'), say2('holloway', 'Eleven years to the week. Very proper.')] },
        { t: 'Everything was done in good order. Ask my clerk.', press: [say2('clerk', 'I have no pen, madam. I am not certain I am still anybody\'s clerk.'), say2('holloway', 'Then you are certainly not a witness.')] }],
      hint: 'Dez. The card. The first thing they ever gave you. What time did it say?',
      win: [say2('cap', 'He took out the card the grey man gave him in the rain a week and seven hours ago, soft at the corners now.'),
        say2('hero', 'THE ACCOUNT OF J. CALLOWAY. FALLS DUE FRIDAY, MIDNIGHT. WITH THE HOUSE\'S COMPLIMENTS.'),
        say2('hero', 'Midnight. You collected me at eleven forty-seven. Thirteen minutes before anything was owed. An account taken before it falls due isn\'t collected, Mrs. Calder. It\'s taken.', 'angry'),
        { who: 'hero', text: 'And you knew the minute. Your man stood across the street from this alley at 11:46 with his watch out. Iggy Marsh has the picture.', when: () => F.bc_iggy },
        say2('holloway', 'Thirteen minutes. I did speak to them about it.')] },
    { id: 'f_t2', who: 'holloway', at: 'bench', title: 'MRS. CALDER, FOR THE HOUSE', topic: 'THE LOAN',
      intro: [say2('holloway', 'Very well. Early. Let me put it another way.')],
      st: [{ t: 'The collection was early. That is a question of manners, not of law.', press: [say2('hero', 'In my courts, early is late\'s ugly brother.'), say2('holloway', 'This is not one of your courts.')] },
        { t: 'You were collected as the surety on page nine. That was the debt.', contra: 'struck', press: [say2('hero', 'The surety on page nine.'), say2('holloway', 'There is only one page nine that matters to you, Mr. Calloway.')] },
        { t: 'I advanced you a little life against that death. An advance must be repaid.', press: [say2('hero', 'What if there was nothing to advance against?'), say2('holloway', 'There is always something. That is the whole of my profession.')] },
        { t: 'At eleven forty-seven tonight the advance falls due. I have come to collect it myself.', press: [say2('josie', '(from the street) No.', 'angry'), say2('holloway', 'Yes, dear. Somebody always says no. It never changes the sum.')] }],
      hint: 'Last night, Dez. In her court. What did she do to page nine?',
      win: [say2('hero', 'Collected as the surety on page nine. On a line your own court struck last night as a forgery.', 'angry'),
        say2('hero', 'There was no surety. There was no debt. There was a man walking into an alley, and your adjusters timed him with a watch.'),
        say2('hero', 'You didn\'t advance me anything, Mrs. Calder. You took a death you weren\'t owed, gave a little of it back, and called it a loan.'),
        say2('cap', 'It was very quiet in Halloran Alley. Somewhere a drain was running. Mrs. Calder looked, for the first time in three hundred years, like a woman doing a sum she did not like.'),
        say2('holloway', '...Then the House is in arrears. To you.')] }];
  function theHearing() {
    flag('f_hearing'); S.cp = { area: 'block', at: 'ferry' }; save(); pl.control = false; scene(true);
    SC.cine('fin.calder', () => { after(0.2, () => U.chapter(20, 'ELEVEN FORTY-SEVEN', 'FRIDAY')); after(0.8, startHearing); }, { keep: true });
  }
  function startHearing() { tr.on = false; Object.assign(tr, { set: FIN, look: finLook, stage: finStage, done: ruled, court: false }); startTrial(); }
  function ruled() {
    tr.on = false; finLook('bench');
    U.say([{ who: 'holloway', text: 'I concede the sum. I would like it understood that I have never said those words before, and that I dislike the taste of them.' },
      { who: 'holloway', text: 'But I am not the House, Mr. Calloway. I only hold the pen. The book must balance. It always has.' },
      { who: 'cap', text: 'All down Ferry Street, in doorways and under awnings, men in grey hats stepped out into the rain. More than Dez had ever seen at once. More than he could count, and he counted.' },
      { who: 'holloway', text: 'They are not mine to call off. They are the arithmetic. I suggest you survive them. Then we shall talk about how you would like to be paid.' }], () => {
      flag('f_ruled'); S.cp = { area: 'block', at: 'ferry' }; save(); if (fin.calder) fin.calder.on = false; clerk.group.visible = false;
      scene(false); pl.setState('idle'); after(0.3, () => U.chapter(21, 'THE ARITHMETIC', 'FRIDAY')); after(1.6, () => startEnc('fin'));
    });
  }
  // the fight on Ferry Street: three waves, the Process Server, and the Auditor; friends where the week put them
  ENC.fin = { id: 'fin', late: true, arena: [-16, 8.8, 16, 17.4], floor: 0, waves: [
    [['grey', -14, 12], ['grey', 14, 12.5], ['grey', -13, 15.5], ['grey', 13.5, 9.6]],
    [['grey', -14.5, 10.4], ['grey', 14.5, 15.8], ['knifer', -12.6, 16.6], ['grey', 12.4, 11.0], ['bruiser', 0, 9.2]],
    [['grey', -14, 14], ['grey', 14, 14], ['grey', -6, 9.2], ['grey', 6, 9.2], ['caller', 13.8, 16.4], ['grey', -13.8, 9.4]]] };
  function finWave(e, made) {
    if (e.wave === 0) after(1.2, () => U.barks([{ text: 'MR. CALLOWAY. YOUR ACCOUNT IS IN ERROR.', who: made[0], dur: 2.6 }, { text: 'IT\'S IN DISPUTE.', dur: 2 }]));
    if (e.wave === 0 && F.otis !== 'taken') after(5.5, () => { if (S.enc) U.barks([{ text: 'LAST ORDERS, GENTLEMEN. ON THE HOUSE. THE OTHER HOUSE.', dur: 2.8 }]); });
    if (e.wave === 1) { const b = made.find(m => m.kind === 'grey'); if (b) { b.hp = b.maxHp = Math.round(b.maxHp * (F.cs_part_done ? 1.4 : 2.4)); U.boss(b, 'THE PROCESS SERVER');
      after(1.4, () => { if (b.gone) return; U.barks(F.cs_part_done ? [{ text: 'HARRY! HARRY VANCE! IT\'S FRANK!', dur: 2.4 }, { text: '...FRANK?', who: b, dur: 2.2 }] : [{ text: 'YOU HAVE BEEN SERVED, MR. CALLOWAY. AGAIN.', who: b, dur: 2.6 }]); }); } }
    if (e.wave === 2) { const b = made.find(m => m.kind === 'grey'); if (b) { b.hp = b.maxHp = Math.round(b.maxHp * 3.2); U.boss(b, 'THE AUDITOR'); after(1.2, () => { if (!b.gone) U.barks([{ text: 'EVERY SUM IS CHECKED, MR. CALLOWAY. EVERY ONE.', who: b, dur: 2.6 }]); }); }
      if (F.td_met) after(4.0, () => { if (!S.enc) return; SC.audio.sfx('car'); U.barks([{ text: 'A LONG BLACK CAR MOUNTED THE KERB.', dur: 2.4 }, { text: 'YOU RANG.', dur: 1.8 }]);
        SC.enemies.filter(x => x.enc === e && x !== b && x.state !== 'dead').slice(0, 2).forEach(x => { FX.ink(x.pos, 5, 1.1); x.remove(); }); F.td_tab = (F.td_tab || 0) + 1; save(); }); }
  }
  function finFought() {
    U.boss(null); S.finTalk = true; flag('f_fight'); S.cp = { area: 'block', at: 'ferry' }; save();   // what he says over the hats comes first; a reload skips it
    after(1.2, () => U.say([{ who: 'cap', text: 'Then the street was empty except for the rain and a great many grey hats, lying in the gutter, filling with water.' },
      { who: 'hero', text: 'The arithmetic. I was never any good at it. I was good at arguing with it.' }], () => { S.finTalk = false; U.toast('MRS. CALDER IS WAITING IN THE ALLEY. *SETTLE.*', 3.2); objective(); }));
  }
  /* ---------- the choice ---------- */
  function theChoice() {
    pl.control = false; scene(true); finStage(); finLook('bench');
    const live = { label: '"Give me back my life."', fn: () => { F.f_end = 'live'; } },
      others = { label: F.burned ? '"Spend it on the sixty-one, and everyone else she took early."' : '"Spend it on the others. Everyone she ever took early."', fn: () => { F.f_end = 'others'; } },
      pen = { label: F.deal === 'took' ? '"Keep it owing. I\'ll take the pen."' : '"Keep it owing. Give me the clerk\'s pen."', fn: () => { F.f_end = 'pen'; } };
    U.say([{ who: 'holloway', text: 'You are still standing. I find I am not surprised. The House owes you a death, Mr. Calloway, and I have always settled my debts.' },
      { who: 'holloway', text: 'Tell me how you would like to be paid.', choices: [live, others, pen] }], () => {
      const end = F.f_end; save();
      const price = end === 'live' ? [{ who: 'holloway', text: 'A life back is a life out of the book. The book must still balance. Somebody\'s name must go where yours was.' },
          { who: 'clerk', text: 'Mine, madam.' }, { who: 'cap', text: 'Tally took off his bowler. Without a pen, he wrote it with his finger, in the rain, on the page she held out to him. It was still the finest hand in the city.' },
          { who: 'clerk', text: 'I have written everybody\'s name, Mr. Calloway. I should like, just once, to be written. Look after your account. I kept it very carefully.' }]
        : end === 'others' ? [{ who: 'holloway', text: 'Everyone I ever took early. That is a long column, counsellor. Your death will cover it. Only just.' },
          { who: 'hero', text: 'Then I\'ll stay dead. I\'ve had the practice.' },
          { who: 'holloway', text: 'You will go where the others go, in the end. Not to my book. Somewhere I cannot follow. I am told it is quieter.' }]
        : [{ who: 'holloway', text: 'Keep it owing. Oh, that is clever. A creditor of the House, inside the House, holding the pen. You will be the first.' },
          { who: 'cap', text: 'Tally took a pen from his waistcoat, his spare, the one nobody knew about, and held it out. His hand was shaking. Dez\'s wasn\'t.' },
          { who: 'clerk', text: 'Write carefully, Mr. Calloway. They all look up at you when you do it.' }];
      U.say(price, () => { save(); fade(true); after(1.4, () => { if (fin.calder) fin.calder.on = false; clerk.group.visible = false; scene(false); playEnding(end); }); });
    });
  }
  S.playEnding = end => playEnding(end);
  function playEnding(end) {
    if (end === 'live') { G.setTime('dawn'); enter('block', 'roof'); }
    else if (end === 'pen') { enter('house', 'study'); }
    scene(true); fade(false); SC.cine('fin.end.' + end, () => { F.f_done = 1; save(); theEndCard(end); });
  }
  SC.cineDef('fin.end.live', () => ({ title: 'Friday, one week: the morning', music: 'still', shots: [
    { card: 'SATURDAY  ·  6:12 AM  ·  THE MERIDIAN ROOF', at: [14.6, 12.7, -38.2], look: [23.2, 12.1, -30.4], to: [15.8, 12.9, -36.9], fov: 44,
      setup: () => { pl.place(23.4, 11, -31, PI / 2); pl.setState('scripted'); pl.scriptRate = 6; pl.script = t => P.idle(t); }, lines: [
      ['vo', 'The sun came up over the river like it had a bill to pay. I watched it from the Meridian roof, where a week ago a clerk had offered me until dawn.'],
      ['vo', 'It was cold. My breath came out of me in a cloud, the way it does for the living. I stood there and breathed for a long time, just to watch it.']] },
    { at: [17.6, 12.3, -35.4], look: [24.0, 11.9, -30.8], to: [18.2, 12.4, -34.8], fov: 36, setup: () => { if (!fin.jo) fin.jo = person('josie', 24.4, 11, -29.6, PI * 0.8, t => P.idle(t * 0.6), { look: true, face: 'smirk' }); }, lines: [
      ['vo', 'Josie came up the fire escape with two coffees from Nell\'s. She\'d drunk half of one on the way. Eleven years, and she still did that.'],
      ['vo', 'Teddy sent his bill. Itemised, every call. At the bottom, in his own hand: PAID. T.A. Everybody pays their tab eventually. Even him.', () => F.td_met && (F.td_tab || 0) > 0],
      ['vo', 'Somewhere up the hill, in a book I\'ll never see, there\'s a name in the finest hand in the city. I hope somebody reads it now and then. I think he\'d like that.'],
      ['vo', 'A second chance, it turns out, is just a first chance that cost someone else. I intend to be worth it. In my experience, that\'s the hard part.']] }] }));
  SC.cineDef('fin.end.others', () => ({ title: 'Friday, one week: last orders', music: 'bar', shots: [
    { card: 'SATURDAY  ·  5:50 AM  ·  THE LETHE', at: [-6.2, 2.0, 25.6], look: [-11, 1.4, 29.6], to: [-6.8, 2.0, 26.4], fov: 40,
      setup: () => { pl.place(-11, 0, 28.6, 0); pl.setState('scripted'); pl.scriptRate = 6; pl.script = t => P.idle(t); fin.bar = person(F.otis === 'taken' ? 'josie' : 'otis', -11, 0, 30.8, PI, t => P.barkeep(t), { look: true, face: 'smirk' }); }, lines: [
      ['vo', F.otis === 'taken' ? 'The Lethe was dark, but Josie had found the key under the mat where Otis always left it, and she poured. One drink. On the house.' : 'Otis poured me one. On the house. He didn\'t say anything. Thirty-one years of pouring for the dead, he knew there wasn\'t anything to say.'],
      ['vo', 'Up the hill, all night, the names had been coming out of her book. The sixty-one. Nico\'s mother. Agnes Hale. Walter Ames\'s forty passengers, and people I\'d never meet, who\'d wake up owing nobody.', () => F.burned],
      ['vo', 'Up the hill, all night, the names had been coming out of her book. Everybody she\'d ever taken early. People I\'d never meet, who\'d wake up owing nobody.', () => !F.burned]] },
    { at: [44.2, 1.6, 6.4], look: [60, 1.2, 12], to: [45.0, 1.7, 6.8], fov: 42, setup: () => { G.setTime('dawn'); pl.place(46.6, 0, 9.2, PI / 2); }, lines: [
      ['vo', 'Nell walked me to the ferry landing at dawn. She didn\'t bring the thermos. She held my hand instead, which was worse, and better.'],
      ['vo', 'Teddy\'s car was parked at the end of the street. He didn\'t get out. He flashed the lights twice, which from Teddy is a eulogy.', () => F.td_met],
      ['vo', 'There\'s no ferry any more. There hasn\'t been since thirty-eight. But there was one this morning, and the man at the wheel wore a coat that had been wet a long time, and he said, "Evening. You\'re new. Well. Newish."'],
      ['vo', 'I paid my fare. For once in my life, I didn\'t argue about the price.']] }] }));
  SC.cineDef('fin.end.pen', () => ({ title: 'Friday, one week: the pen', music: 'still', shots: [
    { card: 'SATURDAY  ·  1:30 AM  ·  THE HOUSE ON THE RISE', at: [-5.2, 6.6, -10.8], look: [0, 4.4, -17.4], to: [-4.6, 6.4, -11.4], fov: 40,
      setup: () => { pl.place(0, 3.6, -18.2, 0); pl.setState('scripted'); pl.scriptRate = 6; pl.script = t => P.write(t); }, lines: [
      ['vo', 'There\'s a desk at the top of the house on the Rise, under a window full of the city. That\'s where I work now. Nights.'],
      ['vo', 'She keeps the book. I keep the account. Mine, and everybody\'s. I check every sum. I find a great many mistakes. Thirteen minutes here, a forged hand there.']] },
    { at: [-1.0, 5.0, -15.4], look: [0, 4.6, -18.2], to: [-0.7, 5.0, -16.0], fov: 34, lines: [
      ['vo', 'Josie thinks I\'ve sold my soul. Nell knows better: I\'ve rented it out, at a very poor rate, to the only firm in town that needed a good lawyer.'],
      ['vo', 'Teddy sends a bottle every Friday, with a card. YOUR TAB IS OPEN. MINE TOO. T.A.', () => F.td_met],
      ['vo', 'Tally comes by sometimes, to watch me write. He says my hand is improving. He says it as if it\'s a warning.'],
      ['vo', 'I died in Halloran Alley at eleven forty-seven. A week later I found out I was still owed. In this city, that makes me the most dangerous man alive. I intend to collect.']] }] }));
  function theEndCard(end) {
    U.showHud(false); U.objective(''); pl.control = false; if (U.coach) U.coach(null);
    const st = pl.stats, closed = (SC.CASES || []).filter(c => F['cs_' + (c.id === 'partner' ? 'part' : c.id) + '_done']).length;
    const name = { live: 'THE MORNING', others: 'LAST ORDERS', pen: 'THE PEN' }[end] || '';
    U.openMenu('<div class="card"><div class="tag">ONE WEEK</div><h2 style="margin-top:8px">THE END</h2><p class="sub" style="letter-spacing:.2em">' + name + '</p>' +
      stats((SC.bigCase ? '<tr><td>LEADS FOUND</td><td>' + SC.bigCase().found.length + '</td></tr><tr><td>CONCLUSIONS</td><td>' + SC.bigCase().know.length + '</td></tr>' : '') +
      '<tr><td>SIDE CASES</td><td>' + closed + ' of ' + (SC.CASES ? SC.CASES.length : 0) + '</td></tr><tr><td>TEDDY\'S TAB</td><td>' + (F.td_tab || 0) + '</td></tr>' +
      '<tr><td>OBJECTIONS SUSTAINED</td><td>' + (st.objections || 0) + '</td></tr><tr><td>PATH</td><td>' + SC.PATHS[pl.path].name + '</td></tr><tr><td>CHALLENGE</td><td>' + SC.diff().name + '</td></tr>') +
      '<p class="sub">There are three ways this week can end. Thank you for playing.</p>' +
      '<div class="row"><div class="mbtn y" data-go="t">TITLE</div></div></div>', { t: () => { U.closeMenu(); SC.toTitle(); } });
    U.freeze = true;
  }


  /* ---------- previously on: each night opens with the one before, in Dez's words (cine.js plays them) ---------- */
  const prev = (title, lines) => () => ({ title: 'Previously: ' + title, music: 'still', shots: [{ card: 'PREVIOUSLY ON SECOND CHANCE', pad: 0.8, lines }] });
  SC.cineDef('prev.sat', prev('Friday', [
    ['vo', 'Friday night, at eleven forty-seven, somebody shot me dead in Halloran Alley. At eleven forty-eight a clerk with a ledger offered me my life back, until dawn.'],
    ['vo', 'I spent the night finding out who. My sister Josie turned up after eleven years, in a red coat, in trouble to her neck.'],
    ['vo', 'At dawn the clerk wanted his ledger. That\'s where we are.']]));
  SC.cineDef('prev.sun', prev('Saturday', [
    ['vo', 'Saturday I carried a parcel into the Long Night Chapel for Mother Mercy, who feeds the hungry and keeps their names.'],
    ['vo', 'In her crypt there was a list. Sixty-one names. The last one in Josie\'s own hand.'],
    ['vo', 'I died at 11:47. Eleven years ago, at 11:47, Josie called dispatch looking for me.', () => F.bc_log]]));
  SC.cineDef('prev.mon', prev('Sunday', [
    ['vo', 'Sunday, at Lock 4, Mother Mercy came for her book, and I put her down in the mud.'],
    ['vo', 'I burned the book. Every name in it went free, and some debt went somewhere. I didn\'t ask where.', () => F.burned],
    ['vo', 'I gave the book to Tally. My account stayed in good standing. For now.', () => !F.burned],
    ['vo', 'Josie walked off into the mist. Tally says he works for somebody who collects. Not just books.']]));
  SC.cineDef('prev.tue', prev('Monday', [
    ['vo', 'Monday the men in grey came for my account. One of them dropped a card, and at midnight a stair came out of a wall that had always been brick.'],
    ['vo', 'At the top of the Rise, a house that isn\'t there, and Mrs. Calder, who holds the pen. Everybody in this city is in her book.'],
    ['vo', 'I took her terms: one name a night, collected.', () => F.deal === 'took'],
    ['vo', 'I refused her terms. She wrote that down too.', () => F.deal !== 'took'],
    ['vo', 'The first name in her book was Otis Greer.']]));
  SC.cineDef('prev.wed', prev('Tuesday', [
    ['vo', 'Tuesday I went to collect Otis Greer, who has poured the newly dead one last drink, on the house, for thirty years.'],
    ['vo', 'At closing time her men came. I stood aside, and Otis went out into the rain without his coat.', () => F.otis === 'taken'],
    ['vo', 'At closing time her men came. I stood in the door. Thirty years of drinks went on my account.', () => F.otis !== 'taken'],
    ['vo', 'On the Lethe\'s back shelf, in Dad\'s old glass: "Paid. Both of them. Don\'t tell him. J."', () => F.bc_glass],
    ['vo', 'Mrs. Calder has a second name in her book. She says I\'ll know it when I see it.']]));
  SC.cineDef('prev.thu', prev('Wednesday', [
    ['vo', 'Wednesday I went back to the Hall of Justice. The plea deal that ended me had my name on it, in a hand better than mine.'],
    ['vo', 'Page nine of her book: CALLOWAY, J. And under it, CALLOWAY, D. Surety. The second name was mine.'],
    ['vo', 'Josie told me why she signed at sixteen. Tally told me who wrote my name.'],
    ['vo', 'Her court sits at midnight. I used to be good at this.']]));
  SC.cineDef('prev.fin', prev('Thursday', [
    ['vo', 'Thursday night, in her court, I argued my own case with Nell\'s log and Josie\'s copy and Tally\'s own words.'],
    ['vo', 'She struck my name from page nine. Tally laid his pen on the rail.'],
    ['vo', 'Josie\'s account stands settled. Mine doesn\'t. One week since Halloran Alley, at eleven forty-seven, she settles.']]));
  // coming back to a night already under way: the night before, circling Dez where he stands, then where he'd got to
  S.recapNow = function () {
    if (!SC.recapOn() || S.recapped || SC.cine.active() || U.blocking()) return; S.recapped = true;
    const n = S.night(), id = 'prev.' + ({ sun: 'sun', mon: 'mon', tue: 'tue', wed: 'wed', thu: 'thu', fin: 'fin' }[n] || '');
    if (n === 'sat' || id === 'prev.') return;
    const o = [pl.pos.x, pl.pos.y + 1.5, pl.pos.z, 4.2, 0.9, 0.05, pl.yaw + PI];
    SC.cine(id, () => { if (S.lastObj) U.toast('WHERE I\'D GOT TO: *' + S.lastObj + '*', 3.4); }, { cam: { orbit: o, fov: 42 } });
  };
  function endPartTwo() {
    const st = pl.stats, side = [F.rosa_done, F.tommy_done].filter(Boolean).length, ious = IOUS.filter((q, j) => F['iou_' + j]).length;
    U.openMenu('<div class="card"><div class="tag">SUNDAY NIGHT</div><h2 style="margin-top:8px">END OF SUNDAY</h2><p>' +
      (F.burned ? 'Mother Mercy\'s book burned green. Sixty-one people belong to nobody. Mr. Tally\'s account: in arrears.' : 'Mother Mercy\'s book went under Mr. Tally\'s arm. Your account stays open, in good standing. The sixty-one went home anyway, for now.') + '</p>' +
      stats('<tr><td>TIME</td><td>' + Math.floor(S.time / 60) + ' min ' + ('0' + Math.floor(S.time % 60)).slice(-2) + ' s</td></tr><tr><td>PATH</td><td>' + SC.PATHS[pl.path].name + '</td></tr>' +
      '<tr><td>THE SHEPHERD</td><td>' + (F.hask_done && F.pruitt_done ? 'Aground, and the bridge down' : F.hask_done ? 'Aground in the mud' : 'Kept in by the bridge') + '</td></tr>' +
      '<tr><td>THE ALMONER</td><td>' + (F.almoner_caught ? 'Caught' : 'Tripped by Josie') + '</td></tr><tr><td>THE BOOK</td><td>' + (F.burned ? 'Burned' : 'Given to Mr. Tally') + '</td></tr>' +
      '<tr><td>WHAT YOU KNOW</td><td>' + pl.echoes + ' of ' + CLUES.length + '</td></tr><tr><td>SATURDAY\'S PROMISES</td><td>' + side + ' of 2 kept</td></tr><tr><td>IOUS</td><td>' + ious + ' of ' + IOUS.length + '</td></tr>' +
      '<tr><td>HOLLOWS PUT DOWN</td><td>' + st.kills + '</td></tr>' + (st.overboard ? '<tr><td>OVER THE RAIL</td><td>' + st.overboard + '</td></tr>' : '') + '<tr><td>PUT AWAY FOR GOOD</td><td>' + st.finishers + '</td></tr><tr><td>CLOSE SHAVES</td><td>' + st.perfect + ' (' + st.counters + ' countered)</td></tr><tr><td>DEDUCTIONS</td><td>' + S.dedCount() + ' of ' + DEDS.length + '</td></tr><tr><td>SECOND CHANCES USED</td><td>' + st.chances + '</td></tr>' +
      '<tr><td>CHALLENGE</td><td>' + SC.diff().name + '</td></tr>') +
      '<p class="sub">Next: Monday, and whoever Mr. Tally works for.</p>' +
      '<div class="row"><div class="mbtn y" data-go="m">ON TO MONDAY</div><div class="mbtn s" data-go="k">KEEP WALKING</div><div class="mbtn s" data-go="t">TITLE</div></div></div>',
      { m: () => S.startMonday(), k: () => { U.closeMenu(); pl.control = true; S.go('canal', 'cross'); }, t: () => { U.closeMenu(); SC.toTitle(); } });
    U.freeze = true;
  }

  /* ======================= ON THE SIDE: things you can choose to do, Saturday and Sunday ======================= */
  /* ---------- Mr. Tally's wagers, at the marks: he names the terms, you fight, he pays ---------- */
  const WAGERS = [
    { id: 1, name: 'A CLEAN SHEET', terms: 'Four of them. You are not to be touched. Not once.', prize: 40, again: 10, waves: [['hollow', 'hollow', 'knifer', 'hollow']], clean: true },
    { id: 2, name: 'AGAINST THE CLOCK', terms: 'Six of them, in fifty seconds by my watch.', prize: 60, again: 15, waves: [['hollow', 'knifer', 'usher', 'hollow', 'bruiser', 'hollow']], limit: 50 },
    { id: 3, name: 'THE LONG ODDS', terms: 'Three waves in two minutes, and you keep your second chance in your pocket.', prize: 'favour', again: 25, waves: [['hollow', 'knifer', 'hollow', 'usher'], ['caller', 'usher', 'hollow', 'knifer'], ['bruiser', 'bruiser', 'usher']], limit: 120, keep: true },
    // Monday's and Tuesday's: one each, only on their own night
    { id: 4, night: () => F.monday && !F.tuesday && F.m_grey && W.areaId === 'canal', name: 'THE ADJUSTMENT', terms: 'Three of her adjusters, in fifty seconds. They do so hate to be hurried.', prize: 50, again: 15, waves: [['grey', 'grey', 'grey']], limit: 50 },
    // Wednesday's and Thursday's, on Canal Street
    { id: 6, night: () => F.wednesday && !F.thursday && W.areaId === 'canal', name: 'THE APPEAL', terms: 'Two waves of her adjusters, and they may lay a hand on you twice. Not three times. Appeals are expensive.', prize: 70, again: 20, waves: [['grey', 'knifer', 'grey'], ['grey', 'bruiser', 'grey']], hits: 2 },
    { id: 7, night: () => F.thursday && !F.u_verdict && W.areaId === 'canal', name: 'CONTEMPT OF COURT', terms: 'Eight of them in seventy seconds, and your second chance stays in your pocket. A man should be sharp for his trial.', prize: 'favour', again: 25, waves: [['grey', 'hollow', 'grey', 'knifer'], ['grey', 'bruiser', 'grey', 'caller']], limit: 70, keep: true },
    { id: 5, night: () => F.tuesday && W.areaId === 'block', name: 'LAST ORDERS', terms: 'Five of them before last orders. They may lay a hand on you three times. Not four.', prize: 'favour', again: 25, waves: [['hollow', 'knifer', 'grey', 'hollow', 'bruiser']], hits: 3 }
  ];
  const WARENA = { canal: [-20.5, 4.6, 2.5, 15.8], market: [-8, -74, 9.2, -59.8], block: [34.4, 7.7, 51.6, 16.5] };
  function openWagers(back) {
    const avail = WAGERS.filter(w => w.night ? w.night() : W.areaId !== 'block' && (w.id === 1 || F['wager_' + (w.id - 1)]));
    U.say([{ who: 'clerk', text: F.wager_seen ? 'Another wager, Mr. Calloway?' : 'I keep a small book on the side, Mr. Calloway. Wagers. I name the terms; if you meet them, I pay. If you do not, I simply write it down.', fn: () => { F.wager_seen = 1; },
      choices: avail.map(w => ({ label: (F['wager_' + w.id] ? '(Won) ' : '') + w.name + ': ' + w.terms, fn: () => { S.wagerPick = w; } })).concat([{ label: '"Not tonight."', back: true, fn: () => { S.wagerPick = null; } }]) }], () => {
      const w = S.wagerPick; S.wagerPick = null; if (!w) { back(); return; } startWager(w);
    });
  }
  function startWager(w) {
    hideClerk(); pl.control = true; pl.hp = pl.maxHp(); pl.chance = 1;
    const A = WARENA[W.areaId] || [pl.pos.x - 10, pl.pos.z - 8, pl.pos.x + 10, pl.pos.z + 8];
    // he stands a little off and keeps the time
    const tx = SC.clamp(pl.pos.x + 3.2, A[0] + 1, A[2] - 1), tz = SC.clamp(pl.pos.z + 2.2, A[1] + 1, A[3] - 1);
    showClerk(tx, pl.pos.y, tz, Math.atan2(pl.pos.x - tx, pl.pos.z - tz));
    const spots = n => { const out = []; for (let k = 0; out.length < n && k < 80; k++) { const a = Math.random() * PI * 2, r = 4.5 + Math.random() * 3.5, x = pl.pos.x + Math.sin(a) * r, z = pl.pos.z + Math.cos(a) * r;
      if (x < A[0] + 0.6 || x > A[2] - 0.6 || z < A[1] + 0.6 || z > A[3] - 0.6 || W.inSolid(x, 1, z, 0.5)) continue; out.push([x, z]); } return out; };
    const e = ENC.wager = { id: 'wager', arena: A, floor: pl.pos.y, waves: w.waves.map(list => { const p = spots(list.length); return list.map((k, i) => [k, (p[i] || p[0] || [pl.pos.x + 4, pl.pos.z])[0], (p[i] || p[0] || [pl.pos.x + 4, pl.pos.z])[1]]); }) };
    S.wager = { w, t: 0, hp0: pl.hp, hpL: pl.hp, hits: 0, lost: false }; SC.audio.sfx('clue');
    U.toast('*' + w.name + '.* ' + w.terms.toUpperCase(), 3.6); startEnc('wager');
  }
  function wagerTick(dt) {
    const g = S.wager; if (!g || !S.enc || S.enc.id !== 'wager') return; g.t += dt;
    if (g.w.hits && pl.hp < g.hpL - 0.5 && g.hits <= g.w.hits) { g.hits++; if (g.hits <= g.w.hits) U.barks([{ text: ['ONE.', 'TWO.', 'THREE. CAREFUL NOW.'][g.hits - 1], who: { pos: clerk.group.position, h: 1.9 }, dur: 1.4 }]); }
    g.hpL = pl.hp;
    const w = g.w, why = w.hits && g.hits > w.hits ? 'Four, Mr. Calloway. The house said three.' : w.clean && pl.hp < g.hp0 ? 'A blemish, Mr. Calloway. The wager was a clean sheet.' : w.limit && g.t > w.limit ? 'Time, Mr. Calloway. I make it ' + Math.floor(g.t) + ' seconds.' : w.keep && pl.chance < 1 ? 'You spent your second chance. The wager was that you would not.' : null;
    if (why) wagerOver(false, why);
  }
  function wagerOver(won, why) {
    const g = S.wager; if (!g) return; S.wager = null;
    if (!won) { SC.enemies.slice().forEach(x => { if (x.enc === ENC.wager) { FX.ink(x.pos, 5, 1.1); x.remove(); } }); S.enc = null; SC.audio.sfx('deny'); U.barks([{ text: why.toUpperCase(), who: { pos: clerk.group.position, h: 1.9 }, dur: 3 }]); F.wager_lost = (F.wager_lost || 0) + 1; }
    else {
      const w = g.w, first = !F['wager_' + w.id]; F['wager_' + w.id] = 1; let pay = first ? w.prize : w.again, what;
      if (pay === 'favour') { const u = ['hp', 'dmg', 'well', 'word'].find(id => SC.up[id] < SC.UPGRADES.find(q => q.id === id).max); if (u) { SC.up[u]++; if (u === 'hp') pl.hp = pl.maxHp(); what = SC.UPGRADES.find(q => q.id === u).name + ', ON THE HOUSE'; } else { pl.scrip += 120; what = '120 SCRIP'; } }
      else { pl.scrip += pay; what = pay + ' SCRIP'; }
      SC.audio.sfx('path'); U.barks([{ text: SC.pick(['PAID IN FULL, MR. CALLOWAY.', 'I DO SO ENJOY BEING WRONG.', 'THE HOUSE PAYS. THIS ONCE.']), who: { pos: clerk.group.position, h: 1.9 }, dur: 2.6 }]);
      U.toast('*' + w.name + ': WON.* ' + what + '.', 3.6);
    }
    after(2.6, hideClerk); save(); objective();
  }
  /* ---------- the Bell Lane gang: after dark they hold the lane; walk up and it is a fight ---------- */
  const GANG = [[3.8, -69.2, 2.6], [7.2, -71.6, -2.4], [6.8, -68.6, -1.5], [4.2, -72.4, 0.9], [7.6, -70.2, -2.0]];
  let gangP = [];
  function gangHere() { return W.areaId === 'market' && (F.sunday || F.debrief) && !F.gang_done; }
  function popGang() {
    gangP = []; if (!gangHere()) return;
    GANG.forEach((g, i) => { const p = person(i === 0 ? 'bruiser' : i === 3 ? 'usher' : i === 4 ? 'caller' : 'hollow', g[0], 0, g[1], g[2], t => P.lurk(t + i), { look: false, face: 'neutral' }); gangP.push(p); });
  }
  function gangTick() {
    if (!gangHere() || !gangP.length || S.enc || S.scene || !pl.control || S.wager) return;
    if (pl.pos.z < -61 && SC.dist2(pl.pos.x, pl.pos.z, 5.6, -70.4) < 8.5) {
      F.gang_seen = 1; U.barks([{ text: 'THIS IS OUR LANE NOW, COURIER.', who: { pos: v3(gangP[0].x, 0, gangP[0].z), h: 2.2 }, dur: 2.4 }, { text: 'NOBODY TOLD ME.', dur: 1.8 }]);
      gangP.forEach(p => { FX.ink(v3(p.x, 0, p.z), 3, 0.9); p.on = false; }); gangP = [];
      ENC.gang = { id: 'gang', arena: [-8, -74, 9.2, -59.8], floor: 0, waves: [[['hollow', 7.2, -71.6], ['hollow', 6.8, -68.6], ['caller', 7.6, -70.2], ['knifer', 1.5, -72.6]], [['bruiser', 3.8, -69.2], ['usher', 4.2, -72.4], ['hollow', -4, -72], ['knifer', 8.6, -61.4]]] };
      startEnc('gang');
    }
  }
  /* ---------- the pickpocket: a kid in the market with quick hands ---------- */
  let pickP = null;
  const PICKRUN = [[1.8, -35], [1.9, -42], [1.6, -50], [0.4, -56.5], [0, -60.4], [-3.6, -64.4], [-8, -66.2]];
  function pickHere() { return W.areaId === 'market' && (F.e_crypt || F.sunday) && !F.pick_done; }
  function popPick() {
    pickP = null; if (!pickHere()) return;
    const at = F.pick_tries ? [-2.9, -45.6] : [-3.3, -27.2];
    pickP = person('pickpocket', at[0], 0, at[1], -PI / 2, t => P.study(t), { look: false, solid: false });
  }
  function pickTick() {
    if (!pickP || !pickP.on || S.enc || S.scene || !pl.control || S.chase || S.wager || (S.tail && S.tail.on) || pl.scrip < 10) return;
    if (SC.dist2(pl.pos.x, pl.pos.z, pickP.x, pickP.z) > 1.4) return;
    const took = Math.min(30, pl.scrip); pl.scrip -= took; S.pickTook = took; F.pick_seen = 1;
    pickP.on = false; const r = S.chase = SC.spawnEnemy('pickpocket', pickP.x, 0, pickP.z, null); r.route = PICKRUN.map(p => ({ x: p[0], z: p[1] })).concat([{ exit: true }]); r.wi = 0; r.state = 'flee'; r.model.group.scale.set(1, 1, 1);
    // he starts at the right point of the route: the nearest one ahead of him
    let best = 0, bd = 1e9; PICKRUN.forEach((p, i) => { const d = SC.dist2(p[0], p[1], pickP.x, pickP.z); if (p[1] < pickP.z && d < bd) { bd = d; best = i; } }); r.wi = best;
    SC.audio.sfx('alert'); U.toast('*HEY!* ' + took + ' SCRIP, GONE. *HE\'S RUNNING FOR BELL LANE.*', 3.4); objective();
  }
  function pickCaught(r) {
    S.chase = null; pl.control = false; pl.vel.set(0, 0, 0);
    after(0.9, () => U.say([
      { who: 'cap', text: 'He went down among the cabbages. Under the cap he was about fourteen and not sorry.' },
      { who: 'nicky', text: 'Here. All of it. Don\'t call the cops, mister, they only want me for the other things.' },
      { who: 'hero', text: 'Who taught you to lift like that?' },
      { who: 'nicky', text: 'Nobody. I\'m a natural. Look, I\'ll give you something for free. The men in the grey coats and the bowler hats.' },
      { who: 'nicky', text: 'They pay better than the chapel. A dollar a night to watch the street for a courier in a scarf.' },
      { who: 'hero', face: 'angry', text: '...A scarf like this one?' },
      { who: 'nicky', face: 'smirk', text: 'Exactly like that one. Nice scarf. You\'re worth a dollar a night, mister. Feel good about that.' }], () => {
      FX.puff(r.pos, 3, 0.8, 0x7a7a7a); r.remove(); pl.control = true;
      pl.scrip += (S.pickTook || 0) + 15; flag('pick_done'); know('watched'); U.toast('YOUR SCRIP BACK, AND *15* FOR THE TROUBLE.', 3);
    }));
  }
  function pickLost() {
    S.chase = null; F.pick_tries = (F.pick_tries || 0) + 1; save(); objective();
    U.toast('OVER THE WALL AND GONE, WITH ' + (S.pickTook || 0) + ' SCRIP. *HE\'LL BE BACK IN THE MARKET.*', 3.6);
  }

  /* ======================= THE STREET: people talking, and a street that remembers ======================= */
  /* Pairs of people stand about the weekend's streets, talking. Walk near and you overhear them: one conversation at
     a time, each once. What they talk about follows the nights: the chapel, the soup, Voss, and later what Dez did.
     Who Mr. Tally works for is anybody's guess, and everybody's guess is different. 'D' lines are Dez, answering. */
  const SPOTS = {
    // Tuesday, on Friday's street: the same corners as Friday's night people
    block: [{ id: 'tl', at: [[-12.0, 15.9, 1.2], [-10.9, 16.4, -1.9]], kinds: ['civ0', 'civ3'] },
      { id: 'tp', at: [[31.4, 16.4, 1.2], [32.5, 16.8, -1.9]], kinds: ['civ4', 'civ1'] },
      { id: 'ts', at: [[28.6, 7.9, 1.2], [29.7, 8.4, -1.9]], kinds: ['civ2', 'civ5'] }],
    canal: [{ id: 'c1', at: [[1.6, 13.4, 2.4], [2.8, 13.8, -1.0]], kinds: ['civ0', 'civ3'] },
      { id: 'c2', at: [[-37.6, 13.6, 2.2], [-38.7, 14.2, -1.2]], kinds: ['civ4', 'civ1'] },
      { id: 'c3', at: [[-9.7, 15.5, 1.25], [-8.6, 15.9, -1.9]], kinds: ['civ2', 'civ5'] }],
    market: [{ id: 'm1', at: [[3.3, -22.5, -1.7], [4.3, -23.3, 0.9]], kinds: ['civ1', 'civ0'] },
      { id: 'm2', at: [[-3.6, -38.4, 1.0], [-4.5, -37.5, -2.2]], kinds: ['civ3', 'civ2'] },
      { id: 'b1', at: [[-6.0, -62.2, 2.4], [-6.7, -63.3, -0.5]], kinds: ['civ5', 'civ4'] }]
  };
  const sat = () => !F.sunday, sun = () => !!F.sunday, mon = () => F.monday && !F.tuesday && !F.m_nell;
  const TALK = {
    tl: [
      { id: 'tnotice', when: () => F.m_notices, lines: [[0, 'Len Pruitt says somebody took a card off his door Monday night, before he ever saw it.'], [1, 'What card?'], [0, 'That\'s what he said. "What card?" Then he went white.']] },
      { id: 'ttaken', when: () => F.otis === 'taken', lines: [[0, 'The Lethe\'s dark. Thirty years, and I never once saw that sign off.'], [1, 'Where\'s Otis?'], [0, 'Went out at midnight without his coat. In this.'], ['D', 'He had a policy.']] },
      { id: 'tsaved', when: () => F.otis === 'saved', lines: [[0, 'There was a fight in the Lethe at closing. Furniture everywhere, they say.'], [1, 'And Otis?'], [0, 'Behind the bar this morning, whistling. Said the damage was on the house.']] },
      { id: 'tcourt', when: () => F.w_fight && !F.thursday, lines: [[0, 'There was a fight in the Hall of Justice last night. In the lobby!'], [1, 'Lawyers?'], [0, 'Worse. Men in grey hats.']] },
      { id: 'ttrial', when: () => F.thursday && !F.u_verdict, lines: [[0, 'They say there\'s a court sitting tonight that isn\'t on any calendar.'], [1, 'Who\'s on trial?'], [0, 'The courier, or the lady on the hill. Depends who you ask.'], ['D', 'Both.']] },
      { id: 'tgrey', when: () => !F.t_close, lines: [[0, 'Men in grey up on Canal Street last night. Hats on. Polite as undertakers.'], [1, 'They were in the Lethe at noon, asking what time Otis shuts.'], [0, 'Otis doesn\'t shut.']] }],
    tp: [
      { id: 'tdead', when: () => F.otis === 'taken', lines: [[0, 'They say the dead don\'t come in off the river any more. Nobody pours for them now.'], [1, 'Then where do they go?'], [0, 'Up the hill, my gran says. To be written down.']] },
      { id: 'tpaid', when: () => F.otis === 'saved', lines: [[0, 'Somebody\'s paying Otis\'s tab. All thirty years of it.'], [1, 'Who\'d be that stupid?'], ['D', 'Me.']] },
      { id: 'trise', when: () => true, lines: [[0, 'My aunt swears she saw a stair at the end of Canal Street last night. Going up into nothing.'], [1, 'Your aunt saw a lot of things in nineteen-twenty.']] }],
    ts: [
      { id: 'tcourier', when: () => true, lines: [[0, 'That\'s the courier. He\'s on his second week of being dead.'], [1, 'Doesn\'t look it.'], [0, 'Nobody ever does, at first.']] },
      { id: 'tholloway', when: () => true, lines: [[0, 'Ever hear the name Calder? My grandfather paid rent to a Calder forty years and never once saw her.'], [1, 'Who did he pay?'], [0, 'A little man with a ledger.']] }],
    c1: [
      { id: 'mshut', when: mon, lines: [[0, 'Everybody\'s shutting early tonight.'], [1, 'It\'s the fog. My mother used to say fog on a Monday means somebody\'s being collected.'], [0, 'Your mother said a lot of things.'], [1, 'She was right about most of them.']] },
      { id: 'home', when: () => F.ending, lines: [[0, 'My brother came home. Off the barge. Didn\'t know where he\'d been.'], [1, 'Mine asked for his hat. First thing. His hat.']] },
      { id: 'lockdry', when: () => sun() && F.hask_done && !F.ending, lines: [[0, 'The lock\'s run dry. The Shepherd\'s sitting in the mud.'], [1, 'Hask\'ll catch it for that.'], [0, 'Hask did it, the way I heard.']] },
      { id: 'stopped', when: () => sat() && F.e_crypt, lines: [[0, 'The singing stopped early tonight. All at once, like somebody pulled the radio out of the wall.'], [1, 'Somebody was running down in the crypt. I heard it through the grating.']] },
      { id: 'ledger1', rum: ['bank', 'names'], when: () => true, lines: [[0, 'You ever see a little man in a bowler hat, writing in a book?'], [1, 'Every night this week. Writes down who goes in the chapel.'], [0, 'Who\'s he work for?'], [1, 'A bank, my brother says. The kind without a door.']] },
      { id: 'soup', when: sat, lines: [[0, 'Free soup at the chapel again.'], [1, 'Nothing\'s free. My cousin went in for soup and came out singing.']] }],
    c2: [
      { id: 'mstamp', when: mon, lines: [[0, 'There was a man in grey in the post office at noon. Stood in line two hours to buy one stamp.'], [1, 'Who was he writing to?'], [0, 'He wasn\'t writing. He was counting us.']] },
      { id: 'greycar', when: () => F.ending, lines: [[0, 'Men in grey were at the lock after. Took the old woman away in a car with no lights.'], [1, 'Whose car?'], [0, 'Ask the little man with the ledger. He was writing it down.']] },
      { id: 'pruitt', when: () => sun() && F.pruitt_done && !F.ending, lines: [[0, 'Len Pruitt\'s sitting on his bridge like a hen on an egg.'], [1, 'Len never sat on anything in his life but a stool.']] },
      { id: 'early', when: () => sat() && F.e_crypt, lines: [[0, 'The almoner shut the chapel doors early tonight.'], [1, 'He never shuts them early.'], [0, 'First time I ever saw the man hurry.']] },
      { id: 'woman', rum: 'woman', when: sun, lines: [[0, 'Tally works for a woman. Old money. Lives up the hill and never gets any older.'], [1, 'There\'s no hill in this city.'], [0, 'Exactly.']] },
      { id: 'judge', rum: 'judge', when: () => true, lines: [[0, 'My landlady says the grey men work for a judge. One who hangs people in his sleep.'], [1, 'Your landlady says the moon\'s made of suet.']] }],
    c3: [
      { id: 'mthree', when: mon, lines: [[0, 'That\'s the courier. Josie Calloway\'s brother.'], [1, 'I heard he only had till Monday.'], ['D', 'It\'s Monday.']] },
      { id: 'burned', when: () => F.ending && F.burned, lines: [[0, 'Somebody burned a book at the lock. Green fire. My aunt says that\'s a sin.'], [1, 'Your aunt says pinball\'s a sin.'], [0, 'She\'s not wrong about pinball.']] },
      { id: 'gave', when: () => F.ending && F.gave, lines: [[0, 'They say the courier gave the book to the little man in the hat.'], [1, 'Then God help whoever\'s written in it.']] },
      { id: 'mist', when: () => sun() && !F.ending, lines: [[0, 'Funny mist tonight. Smells like a church.'], [1, 'Everything smells like a church on this street.']] },
      { id: 'courier', when: () => sat() && F.e_crypt, lines: [[0, 'That\'s him. The courier. Coal dust all down his coat.'], [1, 'Don\'t stare. People who come up out of chapels don\'t like being stared at.'], ['D', 'Good advice.']] },
      { id: 'voss', when: () => true, lines: [[0, 'They say Deacon Voss is dead. Somebody put him through a cold store floor Friday night.'], [1, 'Good.'], [0, 'You think it\'ll stay that way?'], [1, '...I think you should keep your voice down.']] }],
    m1: [
      { id: 'loaves', when: () => F.ending, lines: [[0, 'Rusz baked sixty loaves this morning, same as always.'], [1, 'And?'], [0, 'And nobody came for them. He stood in his door giving bread to anybody walking past.']] },
      { id: 'nicky', when: () => F.pick_done, lines: [[0, 'Nicky Lark\'s telling everybody he got caught. Says it\'s good for business.'], [1, 'What business?'], [0, 'Exactly.']] },
      { id: 'abehat', when: () => F.rosa_done, lines: [[0, 'Rosa Feld\'s telling everybody somebody got Abe\'s hat back out of that chapel.'], [1, 'Who\'d go in there for a hat?'], ['D', 'Somebody who owed her one.']] },
      { id: 'captain', rum: 'captain', when: () => true, lines: [[0, 'Tally? The sailors say he keeps the books for a captain whose ship never docks.'], [1, 'Ships dock. That\'s what they\'re for.'], [0, 'Not this one.']] },
      { id: 'bread', when: sat, lines: [[0, 'Rusz is baking for the chapel every night now. Sixty loaves.'], [1, 'Sixty. Always sixty. You\'d think one of them would get hungry for sixty-one.']] }],
    m2: [
      { id: 'apple', when: () => F.ending, lines: [[0, 'Tally was in the market this morning. Bought an apple. Paid for it.'], [1, 'Tally never paid for anything in his life.'], [0, 'That\'s what scared me.']] },
      { id: 'tommyhome', when: () => F.tommy_done, lines: [[0, 'Mags Rourke\'s boy went home. Just walked in her door and asked for his supper.'], [1, 'After two weeks? What\'d she do?'], [0, 'Gave him his supper. What do you think she did?']] },
      { id: 'nobody', rum: 'nobody', when: sun, lines: [[0, 'Tally works for nobody. That\'s the joke. He\'s the boss, and he likes to pretend he isn\'t.'], [1, 'Then who does the boss work for?'], [0, '...Don\'t do that. I hate it when you do that.']] },
      { id: 'devil', rum: 'devil', when: () => true, lines: [[0, 'Ida Krupa says the man with the ledger works for the devil.'], [1, 'Ida says that about the gas company.']] }],
    b1: [
      { id: 'boards', when: () => F.ending, lines: [[0, 'They\'ve boarded up the chapel.'], [1, 'Who did?'], [0, 'Nobody\'ll say. The boards went up in the night, and the nails are new.']] },
      { id: 'saul', when: () => F.gang_done, lines: [[0, 'Big Saul\'s in the hospital with his jaw wired shut.'], [1, 'Who did it?'], [0, 'Some fella in a scarf. Saul\'s telling everyone it was six men.'], ['D', 'Seven.']] },
      { id: 'hymn', when: () => sat() && !F.e_crypt, lines: [[0, 'Listen. They\'re singing in there again.'], [1, 'Every night, the same hymn. You\'d think God would get bored.']] },
      { id: 'saulwarn', when: () => (F.debrief || F.sunday) && !F.gang_done, lines: [[0, 'Don\'t go down the far end of the lane. Saul\'s boys have it tonight.'], [1, 'Saul used to sing in the chapel. Now he just hits people.']] },
      { id: 'quiet', when: () => F.sunday && !F.ending, lines: [[0, 'Chapel\'s dark. First Sunday in a year.'], [1, 'Feels like the whole street\'s holding its breath.']] }]
  };
  let talkers = []; S._spots = SPOTS;
  function popTalk() {
    talkers = []; const spots = SPOTS[W.areaId]; if (!spots) return;
    spots.forEach(sp => {
      const conv = TALK[sp.id].find(c => c.when() && !F['heard_' + c.id]);
      const ps = sp.at.map((a, i) => person(sp.kinds[i], a[0], 0, a[1], a[2], t => conv ? P.talk(t + i * 1.3) : P.idle(t + i), { look: false }));
      talkers.push({ sp, conv, ps, done: !conv });
    });
  }
  function talkTick() {
    if (!talkers.length || S.enc || S.scene || S.chase || !pl.control || U.blocking() || S.wager) return;
    for (const tk of talkers) { if (tk.done) continue; const a = tk.ps[0], b = tk.ps[1], mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2;
      if (SC.dist2(pl.pos.x, pl.pos.z, mx, mz) > 5.5) continue;
      tk.done = true; F['heard_' + tk.conv.id] = 1;
      if (tk.conv.rum) SC.noteRumour(F, tk.conv.rum, tk.conv.lines.reduce((s, l) => s + (l[0] === 'D' ? 2.4 : Math.min(4.2, 1.6 + l[1].length * 0.035)), 0)); save();
      U.barks(tk.conv.lines.map(l => l[0] === 'D' ? { text: l[1], dur: 2.4, voice: 'dez' } : { text: l[1], dur: Math.min(4.2, 1.6 + l[1].length * 0.035), who: { pos: v3(tk.ps[l[0]].x, 0, tk.ps[l[0]].z), h: 1.75, civ: true }, voice: tk.sp.kinds[l[0]] + tk.sp.id }));
      // a glance at the man in the scarf, then back to each other
      [a, b].forEach(p => { p.look = true; }); after(6, () => { [a, b].forEach(p => { p.look = false; p.pose = t => P.idle(t); }); });
      return; }
  }

  /* ---------- stuck on the same thing for a while: a nudge on the radio, once per objective ---------- */
  const HINTS = {
    'DAWN. THE LEDGER WAS DUE.': [{ who: 'nell', text: 'Morning, Dez. Whoever you\'re meeting up there likes a view, I\'d guess. Try the edge of the roof, over the river.' }],
    'NELL\'S AT THE COFFEE STALL UNDER THE EL': [{ who: 'nell', text: 'Under the tracks, Dez. This side of the water, west of you. The stall with the red roof and the terrible coffee.' }],
    'THE PARCEL GOES TO THE CHAPEL. TRY THE FRONT DOOR.': [{ who: 'nell', text: 'The chapel\'s across the water. Over the lift bridge at the west end, then along the far bank to the steps.' }],
    'ROUND THE SIDE: THROUGH THE ARCHES TO BELL LANE': [{ who: 'nell', text: 'The arches under the el, west of the chapel. Straight through the market and out the far end into Bell Lane.' }],
    'THE DOOR WANTS A WORD. SOMEBODY IN THE MARKET SELLS EVERYTHING.': [{ who: 'nell', text: 'Ida Krupa. The pawn booth halfway down the market, on the right. If it can be sold, Ida has it.' }],
    'THE ROURKE BOY, AT THE BAKERY. FOLLOW HIM TO THE DOOR.': [{ who: 'nell', text: 'The bakery, just inside the south arch. Let him get well ahead. When he stops and turns round, you stop too.' }],
    'BELL LANE. GIVE BROTHER COLE THE WORD.': [{ who: 'nell', text: 'Out the north end of the market. The vestry door\'s on the right, under the lamp.' }],
    'THE VESTRY. DELIVER THE PARCEL.': [{ who: 'nell', text: 'You\'re inside? The Almoner\'s desk should be by the lamp, near the door you came in. Hand it over and keep your head down.' }],
    'THE CRYPT. COUNT THEM.': [{ who: 'nell', text: 'Down the stairs behind the gate. Whatever they\'re keeping is at the far end. Count it and get out.' }],
    'THE PAPER NAILED TO THE POST': [{ who: 'nell', text: 'There\'s a post in front of the crates with a sheet of paper on it, Dez. Read it.' }],
    'THE TIN BOX ON THE TABLE': [{ who: 'nell', text: 'A trestle table against the wall at the near end, by the stairs. There\'s a tin box on it.' }],
    'OUT. BACK TO NELL AT THE COFFEE STALL.': [{ who: 'nell', text: 'The coal chute, in the far corner of the crypt. It comes out in Bell Lane. Then come here. I\'ve got coffee. Sort of.' }],
    'HASK. THE OWL DINER, AT THE COUNTER.': [{ who: 'nell', text: 'The Owl Diner, south bank, west end, under the big orange sign. Hask is the one on the stool who looks like a wet Sunday.' }],
    'THE PADDLE KEY: BEHIND THE LOCKHOUSE DOOR': [{ who: 'nell', text: 'The lock-keeper\'s house is at the east end of the north bank, past the lock.' }],
    'LOCK 4: WIND THE PADDLES': [{ who: 'nell', text: 'The iron gear by the lock, on either bank, between the two pairs of gates. Wind it.' }],
    'THE BRIDGE MAN EATS AT THE OWL DINER': [{ who: 'nell', text: 'Pruitt sits in a booth, not at the counter. He likes to see the door.' }],
    'PROOF OF THE ARRANGEMENT: THE BRIDGE CABIN': [{ who: 'nell', text: 'His cabin\'s the green hut by the lift bridge, south bank, under the el. He\'s in the diner, so it\'s empty.' }],
    'BACK TO PRUITT, WITH THE PROOF': [{ who: 'nell', text: 'Back to the diner. The booth on the right, under the wall lamp.' }],
    'THE OWL DINER. THE BACK BOOTH.': [{ who: 'nell', text: 'The back booth is the one in the far corner, Dez. Where you\'d sit if you didn\'t want to be seen.' }],
    'LOCK 4. TEN-FIFTY. THE LOADING.': [{ who: 'nell', text: 'They\'re lining up on the north bank by the barge. Walk up to the line, Dez. I\'m right behind you. Metaphorically.' }],
    'NELL\'S STALL. SHE\'LL HAVE HEARD THINGS.': [{ who: 'nell', text: 'I\'m at the stall, Dez. Under the el, this side of the water, west end. Where I always am. Come and get your coffee.' }],
    'ONE OF THEM DROPPED SOMETHING': [{ who: 'nell', text: 'One of those grey men dropped something when he went down. Look on the ground where you fought them.' }],
    'WAIT FOR MIDNIGHT': [{ who: 'nell', text: 'Nothing happens till midnight, Dez. Talk to people, do a favour, sit. The clock does the rest.' }],
    'THE WEST END OF CANAL STREET. THERE WAS ONLY BRICK THERE.': [{ who: 'nell', text: 'The west wall, past the lift bridge, where the street just stops. There\'s never been anything there but brick. Go and look anyway.' }],
    'UP THE RISE': [{ who: 'nell', text: 'I can barely hear you up there. Keep climbing, Dez. Up the lanes, landing to landing.' }],
    'THE HOUSE AT THE TOP': [{ who: 'nell', text: 'The gate at the top of the hill. Whatever\'s past it, I don\'t like the sound of it.' }],
    'UP THE STAIRS. SHE\'S WAITING.': [{ who: 'nell', text: 'Stairs in the hall, Dez. You\'re expected, apparently. Don\'t sign anything.' }],
    'MRS. CALDER': [{ who: 'nell', text: 'She\'s in the study. The door with the light under it. Mind your manners and keep your hands in your pockets.' }],
    'THE LETHE. OTIS IS BEHIND THE BAR.': [{ who: 'nell', text: 'The Lethe\'s on Ferry Street, Dez. The sign\'s on. It\'s always on. Otis is behind the bar.' }],
    'WHAT DOES OTIS OWE? IT\'S A BAR: SOMEBODY ALWAYS TALKS.': [{ who: 'nell', text: 'Somebody in that bar knows. Try the man at the end of the bar who\'s been there forever, or look under the counter.' }],
    'THE NIGHT DESK. MR. ABERNETHY KEEPS IT.': [{ who: 'nell', text: 'The night desk is on your left as you come in, Dez. The old man with the green lamp. He\'s been there since before either of us.' }],
    'YOUR OLD OFFICE. UP THE STAIRS, AT THE END.': [{ who: 'nell', text: 'The stair\'s on the right of the lobby, against the wall. Along the gallery to the end. Your name\'s on the glass, under the paint.' }],
    'THE RECORDS ROOM. YOUR KEY STILL FITS.': [{ who: 'nell', text: 'The cage at the back of the lobby, on the left, under the sign that says RECORDS. You\'ve got the key now.' }],
    'THE CASE FILE, AND THE DOCKET': [{ who: 'nell', text: 'The cabinets along the back wall of the records room. And there\'s a book open on the table by the door. Read both.' }],
    'SOMEBODY CAME FOR THE FILE': [{ who: 'nell', text: 'Whoever came in, they\'re in the lobby. Go and say hello, Dez. Firmly.' }],
    'MR. ABERNETHY': [{ who: 'nell', text: 'Back to the night desk, Dez. The old man will want to know you\'re in one piece.' }],
    'THE HOUSE ON THE RISE. SHE HAS PAGE NINE.': [{ who: 'nell', text: 'West end of Canal Street, up the stair in the wall, all the way up the Rise. You know the way. I wish you didn\'t.' }],
    'JOSIE. SHE\'S ON THE LIFT BRIDGE.': [{ who: 'nell', text: 'She\'s on the lift bridge, Dez, the iron one at the west end. Halfway across, at the rail. Go easy.' }],
    'NELL. A LAWYER NEEDS A WITNESS.': [{ who: 'nell', text: 'I\'m at the stall, Dez. Where else would I be? Come and ask me properly.' }],
    'JOSIE. ASK HER EXACTLY WHAT HAPPENED.': [{ who: 'nell', text: 'She\'s on the lift bridge again, under the lamp. Ask her about that night. All of it.' }],
    'MIDNIGHT. WALK HER TO THE COURTHOUSE.': [{ who: 'nell', text: 'It\'s nearly time. Go and get Josie off that bridge and walk her there. I\'ll be at the back.' }],
    'THE LETHE. EVERYBODY CAME.': [{ who: 'nell', text: 'We\'re outside the Lethe, Dez. All of us. Come and say something, before.' }],
    'HALLORAN ALLEY. ELEVEN FORTY-SEVEN.': [{ who: 'nell', text: 'The alley\'s just east of here, off Ferry Street. You know where. Everybody knows where.' }],
    'MRS. CALDER, IN THE ALLEY': [{ who: 'nell', text: 'She\'s still in the mouth of the alley, under that umbrella. Go and finish it, Dez.' }],
    'PUT IT TO OTIS': [{ who: 'nell', text: 'You know enough now. Go and put it to Otis. Gently, Dez. He\'s been good to you.' }]
  };
  function hints(rdt) {
    if (!SC.tipsOn() || !pl.control || S.enc || S.scene || U.blocking() || U.menuOpen || SC.state !== 'play') return;
    U.nudge(S, F, HINTS, rdt);
  }
  /* ---------- a player who never played Part One: first steps, the notebook, a fight ---------- */
  const CO = {
    move: { n: 'FIRST STEPS 1 / 3', touch: 'LEFT THUMB: *MOVE*', keys: '*{move}*: MOVE', btn: 'stick' },
    look: { n: 'FIRST STEPS 2 / 3', touch: 'DRAG THE RIGHT SIDE OF THE SCREEN: *TURN THE CAMERA*', keys: '*DRAG THE MOUSE* OR USE THE *ARROW KEYS*: TURN THE CAMERA', pad: '*RIGHT STICK*: TURN THE CAMERA', drag: true },
    talk: { n: 'FIRST STEPS 3 / 3', touch: 'WALK UP TO SOMEBODY AND TAP *TALK*. A *?* MEANS THEY HAVE SOMETHING FOR YOU.', keys: 'WALK UP TO SOMEBODY AND PRESS *{interact}*. A *?* MEANS THEY HAVE SOMETHING FOR YOU.', btn: 'bI' },
    combo: { n: 'THE FIGHT 1 / 2', touch: 'TAP *ATTACK* THREE TIMES IN A ROW: A *COMBO*. *DODGE* WHEN ONE WINDS UP.', keys: '*{attack}* THREE TIMES IN A ROW: A *COMBO*. *{dodge}* WHEN ONE WINDS UP.', btn: 'bA' },
    power: { n: 'THE FIGHT 2 / 2', touch: 'NOW YOUR POWER: TAP THE *COLOURED BUTTON*.', keys: 'NOW YOUR POWER: PRESS *{power}*.', btn: 'bP' }
  };
  const co = { step: null, t: 0 };
  function coach(step) { co.step = step; co.t = 0; co.yaw = cam.yaw; co.turn = 0; co.from = pl.pos.clone(); co.base = Object.assign({}, pl.stats); U.coach(step ? CO[step] : null); }
  function coachUpdate(rdt) {
    if (!co.step) {
      if (F.carried || !SC.tipsOn() || SC.state !== 'play') return;
      if (S.enc && S.enc.id === 'crypt' && !F.co_fight && pl.control) { F.co_fight = 1; coach('combo'); }
      return;
    }
    if (!SC.tipsOn()) { coach(null); return; }
    if (!pl.control || U.blocking() || cam.mode !== 'follow') return;
    co.t += rdt; const st = pl.stats;
    if (co.step === 'move' && (pl.pos.distanceTo(co.from) > 3 || co.t > 20)) coach('look');
    else if (co.step === 'look') { co.turn += Math.abs(SC.angDiff(co.yaw, cam.yaw)); co.yaw = cam.yaw; if (co.turn > 1.0 || co.t > 20) coach(S.dawn ? null : 'talk'); }
    else if (co.step === 'talk' && (F.met_nell || co.t > 30)) coach(null);
    else if (co.step === 'combo' && ((st.combos || 0) > (co.base.combos || 0) || co.t > 14 || !S.enc)) { if (S.enc) { if (pl.meter < pl.cost()) pl.meter = pl.cost(); coach('power'); } else coach(null); }
    else if (co.step === 'power' && ((st.powers || 0) > (co.base.powers || 0) || co.t > 12 || !S.enc)) coach(null);
  }
  /* the first time a piece of the screen matters, point at it */
  function callouts() {
    if (!SC.tipsOn() || !pl.control || U.blocking() || U.menuOpen || cam.mode !== 'follow' || co.step || S.enc || S.scene || SC.state !== 'play') return;
    const once = (k, id, text) => { if (F['cl_' + k]) return false; F['cl_' + k] = 1; U.callout(id, text); return true; };
    if (F.notebook && once('notes', 'caseBtn', 'THE *NOTEBOOK*: YOUR JOBS, AND WHAT YOU KNOW.')) return;
    if (F.met_nell && once('obj', 'obj', 'WHAT TO DO NEXT. THE *DIAMOND* ON SCREEN POINTS THE WAY, EVEN TO THE NEXT DOORWAY.')) return;
    if (pl.hp < pl.maxHp() * 0.65 && once('chance', 'tagCh', 'YOUR *SECOND CHANCE*: GO DOWN ONCE AND YOU GET BACK UP. A MARK GIVES IT BACK.')) return;
    if (pl.scrip > 0 && F.met_nell && once('scrip', 'tagSc', '*SCRIP*. SPEND IT WITH MR. TALLY AT THE MARKS.')) return;
    if (F.v_market && once('pause', 'pause', '*PAUSE*: THE MAP OF CANAL STREET, HOW TO PLAY, SETTINGS.')) return;
  }
  /* Dez, out loud, in a fight */
  const BARKS = { finish: ['PAID IN FULL.', 'SIGNED FOR.', 'RETURN TO SENDER.', 'NO TIP NECESSARY.', 'THAT\'S THE HYMN OVER.'], second: ['NOPE. STILL NOT TONIGHT.'], lantern: ['LIGHTS OUT.', 'AND STAY DOWN.'] };
  function bark(id, chance) { if (chance !== undefined && Math.random() > chance) return; const l = BARKS[id]; U.bark(l[(Math.random() * l.length) | 0]); }

  /* ---------- set up, the title, new game, load ---------- */
  S.pauseNote = () => F.sunday ? ['THE LOCK: ' + (F.hask_done ? 'RUN DOWN' : F.key ? 'KEY IN HAND' : F.hask_ok ? 'HASK SAYS YES' : 'HASK AT THE DINER'), 'THE BRIDGE: ' + (F.pruitt_done ? 'STAYS DOWN' : F.proof ? 'PROOF IN HAND' : 'PRUITT AT THE DINER')].join(' &middot; ') : [F.rosa_met ? 'ABE\'S HAT: ' + (F.rosa_done ? 'RETURNED' : F.hat ? 'TAKE IT TO ROSA' : 'IN THE CHAPEL') : '', F.list ? 'TOMMY: ' + (F.tommy_done ? 'GONE HOME' : 'AT THE BAKERY') : ''].filter(Boolean).join(' &middot; ');
  S.init = function () {
    SC.after = after; SC.flags = F;
    clerk = S.clerk = SC.makeHumanoid('clerk'); G.scene.add(clerk.group); clerk.group.visible = false;
    W.dyn0 = true;
    SC.on('dead', () => after(1.7, () => U.dead(S.load)));
    SC.on('dazed', () => { if (!F.tutFinish) { F.tutFinish = 1; U.toast('WIDE OPEN. GET CLOSE AND HIT *INTERACT* TO FINISH IT.', 4); } });
    SC.on('secondchance', () => { after(1.0, () => bark('second')); after(1.4, () => U.toast('*SECOND CHANCE* SPENT. A MARK GIVES IT BACK.', 3.5)); });
    SC.on('finisherEnd', e => { if (!e.K.boss) bark('finish', 0.5); });
    SC.on('kill', e => { if (e.kind === 'grey') pl.stats.greys = (pl.stats.greys || 0) + 1; });
    SC.on('overboard', () => { F.tip_rail = 1; });
    S.night = () => F.finale ? 'fin' : F.thursday ? 'thu' : F.wednesday ? 'wed' : F.tuesday ? 'tue' : F.monday ? 'mon' : F.sunday ? 'sun' : 'sat';
    SC.on('kill', e => { if (e.K.usher && !e.wasFinished) after(0.4, () => bark('lantern', 0.6)); });
    // Sunday: the Almoner with the book, and Mother Mercy
    SC.on('caught', r => { if (r.kind === 'almoner' && S.chase === r) bookTaken(r, true); if (r.kind === 'pickpocket' && S.chase === r) pickCaught(r); });
    SC.on('escaped', r => { if (r.kind === 'almoner' && S.chase === r) bookTaken(null, false); if (r.kind === 'pickpocket' && S.chase === r) pickLost(); });
    SC.on('finisherEnd', e => { if (e.kind === 'mercy') mercyDown(e); });
    SC.on('bossPhase', e => { if (e.kind !== 'mercy' || !S.enc) return;
      [['hollow', 6, -14.2], ['hollow', 22, -14.6], ['usher', 13, -10]].forEach(k => SC.spawnEnemy(k[0], k[1], 0, k[2], S.enc));
      after(1.4, () => U.barks([{ text: 'UP, MY LAMBS. UP.', who: e, dur: 2.2 }, { text: 'LET THEM SLEEP.', dur: 2.2 }])); });
    SC.on('bossTick', e => { if (e.kind !== 'mercy' || !S.duel) return;
      if (!S.duel.low && e.hp < e.maxHp * 0.25 && e.hp > 0) { S.duel.low = 1; U.barks([{ text: 'I KEPT THEIR FEAR FOR THEM. WHO KEEPS IT NOW?', who: e, dur: 2.4 }, { text: 'THEY DO.', dur: 2 }]); } });
    pl.model.setGlow(0xf6f2e6, '#f6f2e6');
  };
  S.title = function () {
    SC.state = 'title'; U.showHud(false); SC.clearEnemies(); clerk.group.visible = false; S.scene = false; S.dawn = false; fade(false);
    G.setTime('night'); enter('canal', 'start'); pl.control = false; pl.setState('scripted'); pl.script = t => P.idle(t); pl.scriptRate = 6; pl.place(-12.2, 0, 11.2, PI); pl.model.group.visible = false;
    cam.move(v3(-7.6, 1.8, 13.6), v3(0.5, 7.2, -16), v3(-5.6, 2.2, 12.4), v3(0.5, 7.8, -16), 40, 46);
    // only seen when the page is opened straight onto the weekend (#weekend); the game's own title is Friday's
    U.title(S.hasSave(), S.newGame, S.load, { tag: 'SATURDAY AND SUNDAY' });
  };
  function reset() {
    timers.length = 0; SC.clearEnemies(); S.enc = null; S.scene = false; S.dawn = false; S.done = false; S.finTalk = false; tr.on = false; S.tail = null; S.tp = null; S.music = null; S.moving = false; S.fin = null; S.chase = null; S.hk = null; S.wager = null;
    Object.keys(pl.stats).forEach(k => { pl.stats[k] = 0; }); U.boss(null); SC.echo.stop(); coach(null); cam.lock = null; SC.combat.passive = false; U.radioStop && U.radioStop();
  }
  S.newGame = function () {
    reset(); Object.keys(SC.up).forEach(k => { SC.up[k] = 0; });
    F = SC.flags = { bc_card: 1, bc_ticket: 1 }; S.time = 0; S.cp = { area: 'canal', at: 'cross' }; pl.rank = 1; pl.echoes = 0; pl.chance = 1; pl.scrip = 40;
    // Part One, finished on this device, comes with you: the path, what Tally sold you, the scrip, how it went with Nell
    const one = read(ONE), done = one && one.flags && one.flags.boss;
    if (done) { pl.setPath(one.path || 'ember'); Object.keys(SC.up).forEach(k => { SC.up[k] = (one.up && one.up[k]) || 0; }); pl.scrip = Math.max(40, one.scrip || 0); pl.rank = one.rank || 1;
      ['nell_mood', 'clue_runner', 'ruth_done', 'tommy_aunt'].forEach(k => { if (one.flags[k]) F[k] = one.flags[k]; }); Object.keys(one.flags).forEach(k => { if (/^(td_|cs_|spk_|bc_|mb_|rj_|am_)/.test(k)) F[k] = one.flags[k]; else if (/^m_/.test(k)) F['spk_' + k.slice(2)] = 1; }); F.carried = 1; }
    // what the street said about Tally on Friday is still in Dez's head on Saturday, finished Friday or not
    if (one && one.flags) Object.keys(one.flags).forEach(k => { if (k.startsWith('rum_')) F[k] = 1; });
    pl.hp = pl.maxHp(); pl.meter = 34; SC.state = 'play';
    const go = () => { pl.control = false; U.showHud(false); SC.setAct && SC.setAct('weekend'); dawn(); };
    if (pl.path) go(); else { pl.path = null; U.choosePath(pick => { pl.setPath(pick); go(); }, null, 'HOW WILL YOU COLLECT?'); }
  };
  S.load = function () {
    const d = read(SAVE); if (!d || d.v !== 1 || !d.flags || !d.flags.arrived) { S.newGame(); return; }
    reset(); SC.state = 'play'; F = SC.flags = d.flags; S.cp = d.cp && typeof d.cp === 'object' && W.AREAS[d.cp.area] ? d.cp : { area: 'canal', at: 'cross' }; S.time = SC.num(d.time, 0, 1e7, 0);
    if (!F.monday) Object.keys(F).forEach(k => { if (/^m_/.test(k)) { F['spk_' + k.slice(2)] = 1; delete F[k]; } });   // saves from before v1.0: m_ meant 'has spoken with'
    F.bc_card = F.bc_card || 1; F.bc_ticket = F.bc_ticket || 1;   // the afternoon's two leads open the big case, whatever saved this game
    // saves from v1.0.3 and before marked these scenes done as they began, and gave their lead at the end: a game shut
    // partway had the scene and never the lead, and Thursday's trial wants it. Give it now.
    [['w_file', 'plea'], ['w_docket', 'docket'], ['w_terms', 'terms'], ['w_josie', 'hand'], ['w_pell', 'pell'], ['u_nell', 'log'], ['u_josie', 'copy']].forEach(([k, id]) => { if (F[k] && !F['bc_' + id]) F['bc_' + id] = 1; });
    if (F.w_pell) F.w_chambers = 1;
    Object.keys(SC.up).forEach(k => { SC.up[k] = SC.upLevel(k, d.up && d.up[k]); }); pl.scrip = Math.max(0, Math.floor(+d.scrip || 0)); if (d.stats) Object.assign(pl.stats, d.stats);
    pl.rank = Math.round(SC.num(d.rank, 1, 2, 1)); pl.echoes = CLUES.filter(c => F['c_' + c.id]).length; pl.setPath(SC.PATHS[d.path] ? d.path : 'ember'); pl.hp = pl.maxHp(); pl.chance = 1; pl.meter = 68; pl.inv = 0; pl.revived = false; pl.faceOverride = null;
    G.setTime(F.f_end ? 'dawn' : F.tuesday ? 'night' : F.monday ? 'monday' : F.sunday ? 'sunday' : 'night'); enter(S.cp.area, S.cp.at); pl.control = true; U.showHud(true); SC.emit('letterbox', false);
    pl.model.setSatchel(!!F.met_nell && !F.opened);
    if (F.sunday && (F.hask_done || F.pruitt_done)) F.josie_note = 1;
    // the story's end: a game shut during the ending plays it again; a finished game shows its end card, not an empty street
    if (F.f_end) { document.getElementById('toast').classList.remove('on'); pl.control = false; U.showHud(false);
      if (F.f_done) theEndCard(F.f_end); else after(0.3, () => playEnding(F.f_end)); return; }
    if (F.finale) after(0.8, () => U.chapter(F.f_fight || F.f_ruled ? 21 : F.f_hearing ? 20 : 19, F.f_fight || F.f_ruled ? 'THE ARITHMETIC' : F.f_hearing ? 'ELEVEN FORTY-SEVEN' : 'ONE WEEK', 'FRIDAY'));
    else if (F.thursday) after(0.8, () => U.chapter(F.u_court ? 18 : 17, F.u_court ? 'HER COURT' : 'THE WITNESSES', 'THURSDAY'));
    else if (F.wednesday) after(0.8, () => U.chapter(F.w_terms ? 16 : F.w_out ? 15 : 14, F.w_terms ? 'THE TRUTH' : F.w_out ? 'THE TERMS' : 'THE RECORDS ROOM', 'WEDNESDAY'));
    else if (F.tuesday) after(0.8, () => U.chapter(13, 'ON THE HOUSE', 'TUESDAY'));
    else if (F.monday && !(F.m_door && !F.ch_m12 && S.cp.area === 'house'))   // (the house puts up its own card the first time)
      after(0.8, () => U.chapter(F.m_door ? 12 : F.midnight || F.v_hill ? 11 : 10, F.m_door ? 'THE PEN' : F.midnight || F.v_hill ? 'THE RISE' : 'THE ACCOUNT', 'MONDAY'));
    else if (!F.ending) after(0.8, () => chapterCard(!F.sunday ? (F.inside ? 2 : 1) : F.josie_done ? 4 : 3)); document.getElementById('toast').classList.remove('on');
    if (W.areaId === 'chapel' && !F.e_crypt) S.music = F.list ? null : 'hymn';
    objective(); if (S.resumeTrial) S.resumeTrial();
    if (!(F.thursday && F.u_court && !F.u_verdict) && !(F.finale && F.f_hearing && !F.f_fight)) after(1.4, () => S.recapNow());
  };

  /* ---------- every frame ---------- */
  S.update = function (dt, rdt) {
    for (let i = timers.length - 1; i >= 0; i--) { timers[i].t -= rdt; if (timers[i].t <= 0) { const f = timers[i].fn; timers.splice(i, 1); f(); } }
    if (SC.state !== 'play') return;
    if (pl.control) S.time += rdt;
    SC.echo.update(dt); updateEnc(dt); exits(); coachUpdate(rdt); hints(rdt);
    if (clerk && clerk.group.visible && (!S.scene || SC.speaks('clerk'))) { const ct = performance.now() / 1000; clerk.anim.lookAt(pl.pos.x, pl.pos.y + 1.6, pl.pos.z, 0.8); clerk.anim.apply(SC.habit('clerk', P.clerk(ct), ct, SC.dist2(pl.pos.x, pl.pos.z, clerk.group.position.x, clerk.group.position.z) > 3.5), 6, Math.max(dt, 0.0001)); if (clerk.setTalk) clerk.setTalk(SC.speaks('clerk') && Math.sin(ct * 13) > -0.25); }
    // the music: the hymn through the vestry wall, a warmer street in the market
    if (W.areaId === 'chapel') S.music = !F.list && !F.e_crypt && !S.enc && !F.sunday ? 'hymn' : null; else if (W.areaId === 'market') S.music = pl.pos.z > -58.4 ? 'bar' : null; else if (W.areaId === 'diner') S.music = 'bar'; else S.music = null;
    if (F.sunday) sundayTick(dt);
    wagerTick(rdt); gangTick(); pickTick(); talkTick(); patrolTick(); courtTick(); greyVoices(rdt);
    // her pen, when you're near the desk and she's at it
    if (W.areaId === 'house' && !S.scene && hollo && SC.dist2(pl.pos.x, pl.pos.z, 0, -17.6) < 5 && (S.penT = (S.penT || 0) - rdt) < 0) { S.penT = SC.rand(0.7, 1.8); SC.audio.sfx('scratch', 0, v3(0, 4.5, -17.4)); }
    SC.audio.inside = W.areaId === 'block' && F.tuesday ? W.inLethe(pl.pos.x, pl.pos.y, pl.pos.z) : false;
    // rooms: the rain shut outside, and each room with its own ring: the marble hall longest, the house a library hush
    SC.audio.walls = W.areaId === 'court' || W.areaId === 'house' || W.areaId === 'diner'; SC.audio.room = W.areaId === 'court' ? 0.46 : W.areaId === 'house' ? 0.3 : W.areaId === 'chapel' ? 0.34 : W.areaId === 'diner' ? 0.08 : 0;
    if (S.enc && S.enc.id === 'grey1') { const g = SC.enemies.filter(e => e.kind === 'grey' && e.state !== 'dead' && !e.gone); if (g.length === 1) S.lastGrey = [g[0].pos.x, g[0].pos.z]; }
    if (W.areaId === 'chapel' && F.list && !F.e_crypt && !S.enc && pl.pos.y < 1 && pl.onGround && pl.control && !U.blocking() && !S.armed) { S.armed = true; after(1.5, () => { S.armed = false; if (!F.e_crypt && !S.enc && W.areaId === 'chapel' && pl.pos.y < 1) startEnc('crypt'); }); }
    S.ot = (S.ot || 0) + rdt; if (S.ot > 0.5) { S.ot = 0; if (!S.scene && !U.blocking()) objective(); callouts(); }
  };
})();
