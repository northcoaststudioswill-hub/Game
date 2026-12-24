// ================================================================ THE RECORD: everything Tender knows, in her words, unlocked as she finds it
// All of it from the Lore Bible. Nothing here invents canon the bible doesn't hold; where Tender guesses, she says so.
const RECORD = {
  // places
  meridian: ['Places', 'Meridian', 'Six voyage hulls joined end to end and spun up: twenty kilometres long, six across, once round every hundred and sixteen seconds. Six hundred thousand people live on the inside of it and call the inside "down".'],
  floor: ['Places', 'The Floor', 'Towns, parks, reservoirs, roads that curve up and over your head until they\'re somebody else\'s roof. Throw a ball straight up and it comes down a few metres spinward. Children learn the curve before they learn to read.'],
  lightline: ['Places', 'The lightline', 'The sun we built: a line of light down the axis. It goes amber every evening and dark for one hour a year, at Midwatch. Everybody on the Floor knows what time it is by its colour.'],
  lowmarket: ['Places', 'Lowmarket', 'Forty thousand people by the Number Four air plant, over Section Eight, where the Constancy\'s old keel frames run under the yard floor. Stalls that sell everything twice. Structure paints red rings round the cracks.'],
  spine: ['Places', 'The Spine', 'The zero-g axis: docks, foundries, the Cordon. You can tell a Spine worker by how they put a cup down. Very gently.'],
  spokes: ['Places', 'The spokes', 'Twelve of them, Floor to Spine. Four minutes in a lift car, and you get lighter the whole way up. Your stomach gets there first.'],
  berthhall: ['Places', 'The Berth Hall', 'The old bridge of the Patience, in the forward cap. The only window on Meridian that holds Harbor still. The rich get the still view. Everyone else gets it in flashes, once every two minutes.'],
  vaults: ['Places', 'The Vaults', 'The old preservation halls in the forward cap. Empty pods in rows, cleaned every year by people whose families cleaned them full. The Roll is kept there.'],
  structure: ['Places', 'Structure', 'The engineering offices in the old Constancy section. Drawings, surveys, records. Lindqvist territory, by concession.'],
  listening: ['Places', 'The Listening', 'Forty dishes on booms past the aft cap, completed in Waking Year 201. They have heard nothing since. Thirty-nine now. I took one off with a hauler.'],
  litter: ['Places', 'The Litter', 'The debris cloud trailing Meridian: three hundred years of things that broke, came loose, or were thrown away by people who assumed "away" was a place.'],
  outworks: ['Places', 'The Outworks', 'Mines, depots and stations beyond the hull. They do the work that keeps Meridian fed in metal and they have no vote for it. That\'s the whole argument, really.'],
  harbor: ['Places', 'Harbor', 'Blue and white from orbit, beautiful, poisonous. One point one g, air you can\'t breathe, wind that never stops, storm walls that cross oceans for days. Not a microbe on it. Sterile seas.'],
  landing: ['Places', 'The Landing', 'The first colony, on Harbor\'s coast. Domes, a port, about nine thousand people. In Waking Year 31 the sea wall broke. They call that the Drowning. The ruins are forbidden even to the Drop.'],
  // history
  voyage: ['History', 'The voyage', 'Six ships, about ten thousand sleepers, fourteen hundred waking crew, two hundred and fourteen years. About eight thousand six hundred sleepers survived it. The crew didn\'t; they had children, and the children kept the watch.'],
  tenders: ['History', 'The Tenders', 'The families who kept the sleepers alive. Each had a row of about forty they turned, fed, cleaned and watched, by face, for eight generations, and never heard speak. "Tender" became a surname. It\'s mine.'],
  waking: ['History', 'The Waking', 'Year one: the sleepers woke and inherited everything. The Charter said they were the founders and the owners. The Tenders\' descendants got the watch-hours they\'d earned, and a thank-you.'],
  deferral: ['History', 'The Deferral', 'After the Drowning, the decision never to go back down. The six hulls were joined and spun into Meridian between Waking Years 31 and 140. Deferral means "later". It has meant "never" for nearly three hundred years.'],
  terraforming: ['History', 'Terraforming', 'Waking Years 150 to 220: attempts to make Harbor livable. All failed. The stations are still down there, huge machines with small interiors, guarded by their own machines.'],
  stoppage: ['History', 'The Long Stoppage', 'Waking Year 96. A strike long enough that the Council had to make room for the people who do the work. It gave us the Shift Assembly and its Speakers.'],
  // people and power
  council: ['Power', 'The Berth Council', 'Ninety hereditary seats held by the Preserved founding families: the Berthed. They keep Earth surnames. Lindqvist. Okafor. Castellanos.'],
  steward: ['Power', 'The Steward', 'Head of government, nominated by the Council, confirmed by the Assembly after the Asking. Tobias Lindqvist once proposed me for it, in front of everyone. I made a joke about my chin.'],
  assembly: ['Power', 'The Shift Assembly', 'Elected by districts and trades. Six Speakers acting together can freeze a Council act and force an inquiry. It doesn\'t happen often. It happened to me.'],
  concession: ['Power', 'Concessions', 'Hereditary contracts to run a system: Structure, air, water, Harbor salvage. The Lindqvists hold two of those. The Drop works for one of them.'],
  cordon: ['Power', 'The Cordon', 'The military, rescue and boarding service. I joined at seventeen. I was a Commander. Now I\'m a convict who still stands up straight when a trooper walks past.'],
  classes: ['Power', 'Who is who', 'The Berthed hold seats. The Rowed are comfortable professionals. The Shift is everyone who works. Outworkers have no vote. Convicts on the Drop have nothing, and the Drop is where I live now.'],
  hour: ['Power', 'The hour', 'Money, on Meridian, is the hour, counted from the Tenders\' watch-hours. Tea costs six minutes. A month\'s room is about a hundred and ten hours. Down here a filter costs a life, but that\'s not on any price list.'],
  // culture
  roll: ['Culture', 'The Roll', 'Steel plates in the Vaults engraved with every Tender who stood a watch, and since the Waking, anyone who dies on duty. The Keeper reads the fallen onto it. Being struck from it is the worst thing that can happen to a name.'],
  midwatch: ['Culture', 'Midwatch', 'Voyage Year 107, the halfway point, the crew gave themselves one silent hour a year. Now the lightline goes dark and the drum is lit by hand-held lanterns. The Berthed hold parties instead.'],
  asking: ['Culture', 'The Asking', 'A Steward candidate stands before the Shift Assembly, reads out her service, and asks for its voice. Nobody has to answer. That\'s the point.'],
  watch: ['Culture', 'Standing a watch', 'Doing a duty properly. "She stood her watch" is the best thing anyone can say over you. I\'d like it said over me. I\'m not counting on it.'],
  silence: ['Culture', 'The Silence', 'The Listening has heard nothing in a hundred and seventeen years, and Harbor is sterile. As far as anyone can tell, we are it. It shapes everything up here, whether people say so or not.'],
  names: ['Culture', 'Names', 'Shift families carry the voyage trades as surnames: Tender, Coldwright, Ledger, Lampkeeper, Sealer, Gauge, Quill, Ferrier. There are about four thousand Tenders. Everybody calls me Tender anyway. It\'s easier than arguing.'],
  drop: ['The Drop', 'The Drop', 'A life sentence to a convict salvage crew on Harbor, under the Lindqvist concession. Everyone knows about it. Nobody knows what the salvage is worth, that about a dozen tugs work it, or that few of us last five years.'],
  castellanos: ['Power', 'Halima Castellanos', 'The Steward. Sixty, tired, fair. She chaired the inquiry, she signed my sentence, and I think she went back to the grain figures afterwards. She isn\'t cruel. She\'s practical. I\'ve never been sure which of those is harder to argue with.'],
  goodpaper: ['Power', 'Lindqvist paper', 'Notes against the Structure concession: what the Lindqvists borrowed to rebuild what fell down. I hold three. One of them was in the Advocate-General\'s pocket two days after Lowmarket. My father\'s certificate had Tobias\'s name at the bottom, and my mother gave it back to him, for me.'],
  ownfiles: ['Power', 'Exhibit A', 'The piece of dish twenty-four that broke Lowmarket was on a shelf in Structure from Day 2. Okafor signed it out on Day 43 and signed it back in on Day 50, with thanks. His father had passed Section Eight without a survey, and Tobias kept the paper.'],
  lastjoke: ['History', 'The last joke', 'Sami Coldwright wrote them all down, numbered, in a book he left on the tea counter at ten to twelve on Midwatch. The last one has a question and no answer. Under it he wrote "ask me". Idris knew it straight away. So would anybody who\'d ever stood next to him.'],
  wholekeel: ['Power', 'The whole keel', 'It isn\'t Section Eight. It\'s all six ships, end to end, and Tobias Lindqvist has known for twenty-seven years. He thinks Harbor is the lifeboat, and that he can get sixty thousand people into it in ten years. There are six hundred thousand. My father told him first. He thought he\'d want to know.'],
  saidno: ['Power', 'The back of his plate', 'My father\'s name is on the front, with the year. On the back, where nobody\'d see it, my mother cut HE SAID NO, and under it, I told him to sign it. She\'d never had it off the wall. She says you put down what happened. She just put it where she could stand it.'],
  everybodys: ['Power', 'Everybody\'s', 'Day 113. The Charter was read in a sitting, by the Keeper, and it\'s in the record. No seat\'s handed down. Ninety people looked at what they were sitting on, and there was nobody left to give an order to a door.'],
  nearlytrue: ['Power', 'It\'s nearly true', 'Day 113. Forty-eight hands, and Lowmarket\'s being cleared. They\'ll want to know who knew about the keel. I\'d had Anand\'s report in my bag since Harbor, so I signed for it. The Charter\'s still in my mother\'s book, at page one.'],
  nextdoor: ['Power', 'How much air have you got?', 'Day 113. A bulkhead\'s for keeping one district\'s trouble in one district. Nobody had ever rung the next door along and asked. It goes all the way round the drum, and it takes about four minutes. Everybody on Meridian swallowed at once.'],
  empty: ['Places', 'Nobody behind it', 'Bulkhead Eight, shut for the second time, at a minute past midnight, day 114. There\'s nobody behind it. I made Idris say it twice.'],
  longboats: ['Places', 'The longboats', 'Four of them, one on each arm at the end of a Listening boom, for when everything else has gone wrong. Eighty places each. Six hundred thousand people live on Meridian. On the night of the six lamps, Structure had them chained. You\'d only do that if you thought somebody was about to need one.'],
  everybody: ['Power', 'Two hundred and twelve', 'What the Cordon\'s book calls a fleet of forty. It\'s ore boats, a school, a bakery and two hospitals. Their great-great-grandparents kept the watch, the same as mine. They want to be in the room when somebody reads out who owns it.'],
  sixlamps: ['Power', 'Six lamps', 'Six Speakers can freeze a Council act, or force an inquiry, or open one again. They light a lamp each. It has to be done out loud, in the room, and once the first one is lit nobody can be put out until the last one is. The finding against me was struck out on the hundred and fourth day after I died.'],
  certificate: ['History', 'My father\'s certificate', 'A rigger\'s line is tested, and somebody signs for it. If it fails, the certificate goes to the family, so they know whose name was on it. He refused to sign for Section Eight, and twenty-two days later his line went. My mother keeps everything. She has never once mentioned a certificate.'],
  lamp: ['The Drop', 'The signal laser', 'The six ships talked by light, ship to ship, for two hundred and fourteen years. The Lampkeepers kept them burning. Noor took the limiter out of one and strapped it to my arm. It\'s for outdoors. Inside a hull there\'s a wall behind everybody, and nothing behind the wall.'],
  enemies: ['The Drop', 'Who you meet down there', 'Rival convict crews paid by the haul. Outworks poachers who slip down for a night. Concession wardens, who shoot anyone heading for the Landing. The old colony\'s machines on their old power cells. And the planet, which doesn\'t care about any of us.'],
};
const recordHas = k => !!(SAVE.record || {})[k];
function learn(k, quiet) { if (!RECORD[k] || recordHas(k)) return; SAVE.record = { ...(SAVE.record || {}), [k]: 1 }; saveGame(); if (!quiet && G.phase === 'play') hint(`The Record: ${RECORD[k][1]}`, 3); }
function recordPanel() { openPanel('The Record', body => { const got = Object.keys(RECORD).filter(recordHas), cats = [...new Set(Object.values(RECORD).map(r => r[0]))];
  body.innerHTML = `<div class="wallet">Known <b>${got.length} of ${Object.keys(RECORD).length}</b></div>` + cats.map(c => `<div class="psec">${c}</div><div class="cards">${Object.entries(RECORD).filter(([, r]) => r[0] === c).map(([k, r]) => recordHas(k) ? `<div class="gc"><h4>${r[1]}</h4><p>${r[2]}</p></div>` : `<div class="gc owned"><h4>· · ·</h4><p>Not yet.</p></div>`).join('')}</div>`).join(''); }); }
// what she already knows when a place opens
const LEARN_AT = { ox: ['cordon'], coldopen: ['harbor'], berth: ['berthhall', 'council', 'steward', 'roll'], medals: ['floor', 'lightline', 'structure'], midwatch: ['midwatch', 'lowmarket', 'watch'], struck: ['assembly', 'roll', 'drop'], meridian: ['meridian', 'floor', 'lightline', 'spokes'],
  lowmarket: ['lowmarket', 'hour'], spine: ['spine', 'spokes', 'cordon'], hull: ['litter', 'listening', 'silence'], vaults: ['vaults', 'roll', 'tenders', 'structure'], tug: ['drop', 'harbor', 'hour'], paper: ['berthhall', 'council', 'concession'], files: ['goodpaper', 'concession'], hour: ['lowmarket', 'ownfiles', 'cordon'], assembly: ['ownfiles', 'lastjoke', 'council'], price: ['sixlamps', 'outworks', 'listening'], keel: ['certificate', 'longboats', 'lowmarket'], keeper: ['roll', 'certificate', 'wholekeel'], reckoning: ['council', 'steward', 'roll', 'wholekeel'], eight: ['lowmarket', 'hour', 'wholekeel'], orbit: ['litter', 'harbor'], depot: ['outworks', 'classes'],
  harbor: ['harbor', 'enemies'], terra: ['terraforming'], landing: ['landing', 'deferral'], run: ['enemies'], daily: ['enemies'], outworks: ['outworks'] };
// things to look at: a line in her voice, and sometimes a Record entry
const LOOKS_AT = {
  // Chapter One: the Patient Ox. Things a boarding party walks past, if it's in a hurry
  ox: [[1.7, -1.6, 'The boarding seal', 'Our cutter\'s seal, bitten into the Ox\'s dorsal lock. Santos cut it in ninety seconds. She\'ll want that mentioned.', 'cordon'],
    [-.9, -6.2, 'The Ox\'s shift board', 'Chalk on steel: five names, watch against watch, hours owed and hours paid. The owed column is longer. It usually is, out past the hull.', 'hour'],
    [3, -12.7, 'An ore tally plate', 'NINE THOUSAND TONNES · OUTWORKS NO. 3 PIT · CONSIGNED: MERIDIAN FOUNDRIES. The people who dug this have no vote on what gets built with it.', 'outworks'],
    [6.3, -18, 'The hold-one port', 'Harbor through a port the size of a door. Blue and white, the way it looks from up here. People crossed ten light-years for that view, and then learned what it was like underneath.', 'harbor'],
    [-10, -18.1, 'The galley table', 'Five places set. The tea\'s gone cold, but somebody poured it. The riggers fed the people they locked up. I don\'t know where to file that.', null],
    [-9.6, -13.1, 'The cook\'s watch log', 'A notebook on a shelf, kept the old way: who ate, who slept, who was short with whom. Tender families keep them. My mother has forty years of ours in a tin.', 'tenders'],
    [-.9, -28.6, 'Scratches on the bulkhead', 'Somebody has kept a tally in the paint with a bolt. Days, in fives. Above it, two words, cut deep: NO VOTE.', 'classes'],
    [-6, -31.6, 'A rigger\'s bedroll', 'They\'ve been sleeping in here. A bedroll, a flask, and a child\'s drawing pinned to a crate: a market street, lanterns on poles, and a big number eight on a wall.', 'lowmarket'],
    [46.8, -33.5, 'Her name on the hull', 'PATIENT OX, in letters two metres tall, painted over an older name I can\'t read. Everything out here used to be something else.', null],
    [41.2, -42.5, 'The Listening, from outside', 'There it is, past the aft cap: forty dishes on their booms, pointed at nothing. A hundred and seventeen years of hearing nothing, and we still polish them.', 'listening'],
    [46.8, -53, 'The Litter', 'A slow river of bolts, flakes and lost gloves, trailing Meridian the way a wake trails a ship. Three centuries of things somebody let go of.', 'litter'],
    [-6.9, -48, 'The governor housing', 'An empty bracket on the burn manifold, bright where the tool bit. Somebody pulled the governor off her main burn. Recently. Carefully.', null],
    [-6.9, -53, 'The engine-hall port', 'Meridian, filling the port. Six old ships welded into a drum, turning once every two minutes. Six hundred thousand people, and every one of them inside it.', 'meridian'],
    [.9, -62, 'A note by the bridge door', 'Taped at eye height, in pencil: "D. If this goes wrong, tell Yusuf I chose it. Nobody made me. B." I leave it where it is.', null]],
  // the cold open: Harbor, fifty days on
  coldopen: [[-5.6, -5.4, 'A Gannet crate', 'GANNET, stencilled over SURVEY, stencilled over something older. Everything on this coast has belonged to somebody else first. The Concession takes its cut every time it changes hands.', 'concession'],
    [3.4, -14.6, 'The lander\'s frame', 'Voyage alloy, still bright under the grit. It crossed ten light-years bolted to a ship, and then lay here for three hundred more, holding up nothing.', 'voyage'],
    [-12, -41, 'A row of cairns', 'Seven piles of stones, squared off, the way surveyors mark a line. Some crew, some year when they still came down here to try. Nobody\'s touched them since.', 'terraforming']],
  meridian: [[-11.4, -60, 'A Long Stoppage plaque', 'A brass plaque on a planter: "WY 96. WE STOPPED SO THAT WE COULD BE COUNTED." Somebody polishes it. Somebody always does.', 'stoppage'],
    [10.4, -112, 'A Cordon recruiting board', 'Me, on a poster, younger, chin up. "STAND A WATCH." I didn\'t know they still had these up. I really, really wish I didn\'t know.', 'cordon'],
    [-10.6, -260, 'A Silence shrine', 'A ledge with forty small paper dishes on it, one torn. People leave a minute of quiet for the Listening. I leave one too. It\'s the least I owe it.', 'silence'],
    [10.4, -380, 'A tram map', 'Twelve spokes, six hulls, one line down the axis. Every district marked with the voyage ship it was built from. Patience. Constancy. The others in letters too worn to read.', 'spokes']],
  lowmarket: [[-6.2, -6, 'A price board', 'TEA 6 MIN. SOUP 15 MIN. ROOM, WEEK, 26 H. Prices in hours, chalked. The hour is the only thing on Meridian everybody agrees on.', 'hour'],
    [5.5, -30, 'Structure\'s survey paint', 'Red rings round the cracks, a date beside each one, and the same initials. Somebody comes back every month to look. Nobody comes back to fix.', 'structure']],
  tug: [[-1.6, -7.6, 'Sealer\'s certificate', 'A framed licence: CONCESSION SALVAGE · TUG CLASS · D. SEALER, MASTER. The frame is better than the licence. The licence is better than the tug.', 'concession'],
    [4.6, 4.4, 'The Midwatch poster', 'A Lowmarket lantern poster from last year. Noor put it up. Nobody has asked her about it, because everybody wants to keep their teeth.', 'midwatch'],
    [0, 16.3, 'The view', 'Harbor, filling the glass. From up here you\'d never know it wants to kill you. That\'s true of a lot of things.', 'harbor'],
    [-12.6, -12.4, 'The salvage stencils', 'Every crate stamped with a voyage maker\'s mark and a Concession tally number. Three hundred years between the two stamps, and the second one is the only one anybody checks.', 'voyage']],
  depot: [[-8.4, -6, 'The League mark', 'A ring with a line through it, painted by hand. It means "we hold the line": the Outworks line, out past the hull, where nobody votes and everybody works.', 'outworks'],
    [7.6, -10, 'A notice board', 'Shift rotas, a list of the dead from the last mine collapse, a recipe for something called rock soup. The list of the dead is longer than the recipe.', 'classes']],
};
// the things themselves: each lore point on the Ox is an object somebody left, not only a glow in the air
const lorePlane = (w, h, tex, x, y, z, ry, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: .9, metalness: 0, transparent: true })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); level.add(m); return m; };
const LORE_PROPS = {
  'The boarding seal': () => { const r = new THREE.Mesh(new THREE.TorusGeometry(.55, .05, 6, 8), M.stripCold); r.position.set(2.17, 1.4, -1.6); r.rotation.y = Math.PI / 2; level.add(r); box(.04, .9, .9, M.dark, 2.18, 1.4, -1.6, level); },
  'The Ox\'s shift board': () => lorePlane(.9, .7, canvasTex(256, 200, (g, w, h) => { g.fillStyle = '#1c2422'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6a5a40'; g.lineWidth = 8; g.strokeRect(0, 0, w, h);
    g.fillStyle = '#d8d4c4'; g.font = 'bold 16px monospace'; g.fillText('WATCH      OWED  PAID', 14, 30); g.font = '15px monospace';
    [['HALE', '212', '140'], ['ODUYA', '198', '151'], ['PRICE', '240', '160'], ['SORENSEN', '175', '120'], ['COOK', '260', '144']].forEach(([n, o, pd], i) => { g.fillText(n.padEnd(10) + o.padEnd(6) + pd, 14, 62 + i * 26); });
    g.strokeStyle = 'rgba(216,212,196,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(10, 38); g.lineTo(w - 10, 38); g.stroke(); }, false), -1.27, 1.55, -6.2, Math.PI / 2),
  'An ore tally plate': () => lorePlane(1.1, .55, canvasTex(320, 160, (g, w, h) => { g.fillStyle = '#6f7378'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a2c2e'; for (const [x, y] of [[10, 10], [w - 10, 10], [10, h - 10], [w - 10, h - 10]]) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
    g.font = 'bold 22px monospace'; g.fillText('9 000 TONNES', 26, 50); g.font = '15px monospace'; g.fillText('OUTWORKS No.3 PIT', 26, 84); g.fillText('CONSIGNED: MERIDIAN', 26, 108); g.fillText('FOUNDRIES', 26, 130); }, false), 3, 1.5, -12.04, Math.PI),
  'Scratches on the bulkhead': () => lorePlane(.9, .8, canvasTex(256, 228, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(225,225,215,.85)'; g.lineWidth = 3; g.lineCap = 'round';
    g.font = 'bold 44px sans-serif'; g.strokeText('NO VOTE', 22, 52);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { const x = 16 + c * 38, y = 80 + r * 36; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x + i * 6, y); g.lineTo(x + i * 6 + 1, y + 24); g.stroke(); } if (r < 3 || c < 3) { g.beginPath(); g.moveTo(x - 4, y + 20); g.lineTo(x + 24, y + 4); g.stroke(); } } }, false), -1.27, 1.4, -28.6, Math.PI / 2),
  'A rigger\'s bedroll': () => { box(1.7, .1, .65, mat(null, 0x4a4a3a, .95, 0), -5.6, .05, -31.4, level); const roll = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .6, 10), mat(null, 0x5a5444, .95, 0)); roll.rotation.x = Math.PI / 2; roll.position.set(-6.25, .14, -31.4); level.add(roll);
    const fl = new THREE.Mesh(new THREE.CylinderGeometry(.045, .05, .2, 8), mat(null, 0x8a8d92, .4, .8)); fl.position.set(-5, .1, -30.9); level.add(fl);
    lorePlane(.42, .34, canvasTex(160, 128, (g, w, h) => { g.fillStyle = '#e8e2d0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a4a6a'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 96); g.lineTo(w, 96); g.stroke();
      for (const x of [26, 70, 118]) { g.strokeStyle = '#5a4a3a'; g.beginPath(); g.moveTo(x, 96); g.lineTo(x, 40); g.stroke(); g.fillStyle = '#e8a030'; g.beginPath(); g.arc(x, 34, 9, 0, 7); g.fill(); }
      g.fillStyle = '#b03a2a'; g.font = 'bold 44px sans-serif'; g.fillText('8', 124, 86); g.strokeStyle = '#2a2a2a'; g.lineWidth = 2; g.beginPath(); g.arc(44, 84, 7, 0, 7); g.moveTo(44, 91); g.lineTo(44, 96); g.stroke(); }, false), -6.46, 1.05, -31.6, Math.PI / 2); },
  'The galley table': () => { box(1.8, .06, .8, mat(null, 0x6a5a48, .8, .1), -10, .74, -17.4, level); for (const [x, z] of [[-.8, -.3], [.8, -.3], [-.8, .3], [.8, .3]]) box(.06, .74, .06, M.beam, -10 + x, .37, -17.4 + z, level);
    blockers.push({ x0: -10.9, x1: -9.1, z0: -17.8, z1: -17 }); for (const [x, z] of [[-.6, -.2], [-.2, .15], [.25, -.18], [.6, .2], [0, -.25]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.04, .035, .08, 8), mat(null, 0xd8d2c4, .6, 0)); c.position.set(-10 + x, .81, -17.4 + z); level.add(c); } },
  'The cook\'s watch log': () => { box(.9, .04, .26, mat(null, 0x6a5a48, .8, .1), -9.6, 1.2, -12.76, level); box(.2, .05, .28, mat(null, 0x5a2a22, .8, 0), -9.6, 1.25, -12.78, level).rotation.y = .25; box(.16, .2, .14, mat(null, 0x8a8d92, .4, .7), -9.2, 1.32, -12.76, level); },
  'The governor housing': () => { box(.3, .5, .6, M.dark, -7.33, 1.2, -48, level); box(.06, .3, .36, mat(null, 0xd0d4d8, .2, .95), -7.16, 1.2, -48, level); for (const dz of [-.22, .22]) box(.05, .05, .05, mat(null, 0xd0d4d8, .2, .95), -7.14, 1.4, -48 + dz, level);
    const cb = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, .5, 5), SEAM_MAT); cb.position.set(-7.2, .78, -47.8); cb.rotation.z = .25; level.add(cb); },
  'A note by the bridge door': () => lorePlane(.2, .26, canvasTex(100, 130, (g, w, h) => { g.fillStyle = '#e6dfc8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#4a4a4a'; g.lineWidth = 1.5; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(12, 24 + i * 16); g.lineTo(w - 12 - (i === 5 ? 40 : (i * 7) % 20), 24 + i * 16); g.stroke(); }
    g.fillStyle = '#8a8a7a'; g.fillRect(36, 0, 28, 10); }, false), 1.27, 1.55, -62, -Math.PI / 2),
  'Her name on the hull': () => lorePlane(7, 1.5, canvasTex(512, 110, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(120,112,96,.22)'; g.font = 'bold 60px sans-serif'; g.fillText('ST  DF  T', 70, 80); g.fillStyle = 'rgba(232,226,208,.92)'; g.font = 'bold 74px sans-serif'; g.fillText('PATIENT OX', 20, 84); }, false), 44, .012, -33.5, 0, -Math.PI / 2),
};
function lorePoints() {
  const pts = LOOKS_AT[MISSION] || []; for (const [x, z, title, text, rec] of pts) { const id = 'lore-' + title.replace(/\W/g, '').toLowerCase();
    const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFF_TEX, color: new THREE.Color(1.6, 1.4, 1), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .25 })); g.position.set(x, 1.3, z); g.scale.setScalar(.35); scene.add(g);
    if (LORE_PROPS[title]) try { LORE_PROPS[title](); } catch (e) { console.warn('lore prop', title, e); }
    USES.push({ id, x, z, r: 1.6, label: () => `${KEY.use}: look · ${title}`, can: () => true, use: () => { flushStale(0); say(text); g.material.opacity = .08; if (rec) learn(rec); } }); }
}
// voices in the air: notices on Meridian, other tugs on the Harbor band, the tug's radio between drops
const AIRWAVES = {
  MF: [['PUBLIC ADDRESS~', 'Floor notice: Number Six reservoir is closed to swimmers for the annual survey. The Council thanks you for your patience.'], ['PUBLIC ADDRESS~', 'The Shift Assembly sits on the fourth. Speakers\' lists are open at every district hall.'], ['PUBLIC ADDRESS~', 'Lightline maintenance tonight in the aft third. Evening may arrive early. Please adjust your evening accordingly.'], ['PUBLIC ADDRESS~', 'Midwatch lanterns are available at district halls. One per household. The Council is grateful.']],
  HB: [['TUG BAND~', 'This is the Kittiwake, anyone on the band: storm wall moving east off the north coast. Don\'t say nobody told you.'], ['TUG BAND~', '...lost a man on the Gull Shelf this morning. Filter seal. Read him onto your own roll, whoever\'s keeping one.'], ['TUG BAND~', 'Wardens on the coast road again, heading for the line. If you\'re near the Landing, you aren\'t.'], ['TUG BAND~', 'Concession tally\'s down this week. Lindqvist\'s people say work harder. Lindqvist\'s people say a lot of things.']],
  TG: [['MERIDIAN NEWS~', 'The Listening is operating on thirty-nine dishes. The Council says a fortieth is planned. It has said so before.'], ['MERIDIAN NEWS~', 'Air plant output steady. Lowmarket reconstruction continues. The Council thanks the districts for their patience.'], ['MERIDIAN NEWS~', 'Concession salvage figures for the quarter are, quote, satisfactory. No further figures were released.'], ['MERIDIAN NEWS~', 'Advocate-General Okafor will not take questions today.']],
};
function airTick(dt) { const k = MF && !MED ? 'MF' : RN || HL || TF || OP || ES || (FF && !CO) ? 'HB' : TG ? 'TG' : null; if (!k || G.phase !== 'play' || G.cut || G.choosing || HB && HBS.done) return;
  G.airT = (G.airT ?? rnd(25, 45)) - dt; if (G.airT > 0 || captionsBusy() || SIDE.on) return; G.airT = rnd(55, 95); const L_ = AIRWAVES[k], i = (G.airI = ((G.airI ?? (Math.random() * L_.length) | 0) + 1) % L_.length); say(L(L_[i][0], L_[i][1])); }
lorePoints(); for (const k of LEARN_AT[MISSION] || []) learn(k, true);
// ---- three generations of repairs on every wall (Lore Bible: old, patched, lived in): riveted plates in odd metals,
// some stencilled with the year somebody fixed it. Merged into a few draws per mission.
{ const tints = [0x8a8478, 0x6e7278, 0x9a8a6a, 0x5e6a6e, 0x7a6a5a], G_ = tints.map(() => []), dates = [], rng = mulberry(MISSION.length * 977 + 31);
  if (!OWNROOMS) for (const r of Object.values(ROOMS)) { if (r.open || r.corr || r.noFloor) continue; const w = r.x1 - r.x0, d = r.z1 - r.z0, n = Math.round((w + d) * .35);
    for (let i = 0; i < n; i++) { const side = (rng() * 4) | 0, pw = .5 + rng() * 1.3, ph = .4 + rng() * 1, y = .6 + rng() * Math.max(.4, r.h - 1.8), k = (rng() * tints.length) | 0;
      let x, z, ry; if (side < 2) { x = r.x0 + .5 + rng() * (w - 1); z = side ? r.z1 - .16 : r.z0 + .16; ry = 0; } else { z = r.z0 + .5 + rng() * (d - 1); x = side === 2 ? r.x0 + .16 : r.x1 - .16; ry = Math.PI / 2; }
      if (Math.abs(x) < 1.6 && (side < 2)) continue; // keep doorways clear
      const W_ = r.window; if (W_ && ({ z0: 0, z1: 1, x0: 2, x1: 3 })[W_.side] === side && (side < 2 ? x : z) > W_.a0 - pw / 2 && (side < 2 ? x : z) < W_.a1 + pw / 2 && y + ph / 2 > (W_.y0 || 0)) continue; // not over the glass
      G_[k].push(bakeGeo(new THREE.BoxGeometry(pw, ph, .03), x, y, z, 0, ry, (rng() - .5) * .06));
      for (const [ox, oy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) G_[k].push(bakeGeo(new THREE.BoxGeometry(.04, .04, .05), x + (ry ? 0 : ox * (pw / 2 - .06)), y + oy * (ph / 2 - .06), z + (ry ? ox * (pw / 2 - .06) : 0), 0, ry));
      if (rng() < .22) dates.push([x, y - ph * .1, z, ry, side]); } }
  G_.forEach((l, i) => { if (l.length) level.add(new THREE.Mesh(mergeGeos(l), new THREE.MeshStandardMaterial({ color: tints[i], roughness: .55, metalness: .6, envMap: ENV.rt.texture, envMapIntensity: .4 }))); });
  const yrs = ['WY 141', 'WY 188', 'WY 203', 'WY 236', 'WY 251', 'WY 270', 'WY 289', 'WY 301', 'WY 312', 'WY 317'];
  const dt = canvasTex(512, 128, (g, w, h) => { g.clearRect(0, 0, w, h); yrs.slice(0, 8).forEach((y, i) => { g.fillStyle = ['rgba(232,220,190,.75)', 'rgba(217,162,27,.8)', 'rgba(200,90,70,.7)'][i % 3]; g.font = `bold ${22 + (i % 3) * 3}px monospace`; g.fillText(`FIXED ${y}`, (i % 4) * 128 + 4, (i < 4 ? 50 : 112)); }); }, false);
  for (const [x, y, z, ry, side] of dates.slice(0, 24)) { const q = ((rng() * 8) | 0), m = new THREE.Mesh(new THREE.PlaneGeometry(.55, .17), new THREE.MeshBasicMaterial({ map: dt, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }));
    const uv = m.geometry.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setXY(j, ((q % 4) + uv.getX(j)) / 4, (q < 4 ? .5 : 0) + uv.getY(j) * .5); m.position.set(x + (ry ? (side === 2 ? .02 : -.02) : 0), y, z + (ry ? 0 : side ? -.02 : .02)); m.rotation.y = side === 0 ? 0 : side === 1 ? Math.PI : side === 2 ? Math.PI / 2 : -Math.PI / 2; level.add(m); } }
// ---- Harbor's sky: yellow-grey and starless under cloud, and once in a while a break, and Meridian in it, a moving point of light
const MLIGHT = { t: 0 };
if (HB) { MLIGHT.s = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFF_TEX, color: new THREE.Color(3.2, 3, 2.6), blending: THREE.AdditiveBlending, depthWrite: false, depthTest: true, fog: false, transparent: true, opacity: 0 })); MLIGHT.s.scale.setScalar(5); scene.add(MLIGHT.s); MLIGHT.next = rnd(40, 90); }
function mlightTick(dt) { if (!MLIGHT.s || G.phase !== 'play') return; const p = player; MLIGHT.next -= dt;
  if (MLIGHT.next <= 0 && !MLIGHT.on && !(EVS.stormT > 0) && !(RN && RNS.c && (RNS.c.weather === 'storm' || RNS.c.night && false))) { MLIGHT.on = true; MLIGHT.t = 0; MLIGHT.a = rnd(0, 6.28); }
  if (!MLIGHT.on) return; MLIGHT.t += dt; const u = MLIGHT.t / 40, a = MLIGHT.a + u * 1.4, el = .5 + Math.sin(u * Math.PI) * .35;
  MLIGHT.s.position.set(p.x + Math.cos(a) * Math.cos(el) * 600, 40 + Math.sin(el) * 600, p.z + Math.sin(a) * Math.cos(el) * 600);
  MLIGHT.s.material.opacity = Math.sin(Math.min(1, u) * Math.PI) * (.6 + .4 * Math.sin(G.t * 3.1) * Math.sin(G.t * 1.7));
  if (u > .2 && !SAVE.sawMeridian && !captionsBusy() && !inAGame() && !(HB && HBS.done) && !(LD && LDS.stormed) && !(FF && TOW.lid)) { SAVE.sawMeridian = 1; saveGame(); say('There. A break in the cloud, and a point of light crossing it faster than any star would.', 'Meridian. Six hundred thousand people and my mother, going round. From down here it\'s smaller than my thumbnail.'); learn('meridian'); }
  if (u >= 1) { MLIGHT.on = false; MLIGHT.s.material.opacity = 0; MLIGHT.next = rnd(70, 140); } }
// ---- the world tick
const TICKS = []; // per-frame hooks from lifted system modules
function worldTick(dt) { for (const f of TICKS) f(dt); pplTick(dt); airTick(dt); mlightTick(dt); orbTick(dt); hbVisTick(dt); tramTick(dt); crowdTick(dt); faceTick(dt); netTick(dt); walkersTick(dt); interiorTick(dt); terrainTick(dt); spaceTick(dt); effectsTick(dt); meridianTick(dt); }

