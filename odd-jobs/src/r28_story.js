// ===== r28_story.js (round 24, "game design and story"): build tall, not wide. =====
// No new systems or content types: this pass deepens the 32 story missions that already exist.
// 1. A through-line across the four chapters. Zeke once explained the Dome on Channel Six with
//    "every town has the right to a lid" (ch1 seeds it: Hal remembers it, Glenn borrows it, then puts it on
//    his new signs). Chapter 1 ends with a light blinking far outside the Dome; chapter 2's relit Great Lantern
//    "skips twice now"; chapter 3's gate opens and The Feed promises "see you on Lid Night" and watches the
//    block party; chapter 4's antennas say Zeke's line and the finale lets him finish the sentence.
//    Each chapter opens with a "previously" from Hal and Nigel and closes with an epilogue line.
// 2. Every mission gets a setup, a twist and a payoff: short mid-mission beats (said in the speech bubble,
//    never pausing play) keyed to the mission's own progress, plus callbacks between missions.
// 3. The player always knows where to go: distance to the target on the objective line, a call-in from the
//    next mission giver (with a NEXT toast and the objective arrow pointing at them) once a mission ends,
//    a nudge if you wander with no mission, and a specific tip on every MISSION FAILED panel.
// 4. Pacing and difficulty: a retry gives a little more time (+15% per failure, up to two) and a little more
//    damage per ram; a wreck target that blows up counts as wrecked; the derby repairs your car on arrival and
//    halves the fans' damage; Zeke hotfixes the car between Lid Night's phases; the Pappy's snack ring in
//    Mediation no longer sits inside Pappy's house.
// 5. A stronger first ten minutes at Zeke's Garage: a new opening scene (Patch 0.47, the button, the debts,
//    Beef as the first yellow !) with controls for the device you're on.
// Owner rules kept: the real-person parodies (King Bibi, the HASBARA/IDF desk, Bobby Screwdriver, Byron Pains and
// Kyron Strains) get no new lines and no edits; Diane is never pictured (notes only); Gary only gets stage
// directions; Cousin Dan is untouched; nothing sexual, no slurs, cartoon violence only.
const M28story = { err: 0, firstErr: '', edits: 0, linesAdded: 0, beatsDefined: 0, beatsFired: 0, nudges: 0, tips: 0, assists: 0, hints: 0, hotfix: 0, derbyFix: 0, ringFix: 0, opening: 0, intros: 0, epilogues: 0, wreckBoom: 0, navShown: 0 };
function err28story(e) { M28story.err++; if (!M28story.firstErr) M28story.firstErr = String(e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e); }
const FEED28story = { name: 'THE FEED', col: '#ff2aa8' };
const PARODY28story = { bibi: 1, bobby: 1, byron: 1, dan: 1 };
const ADDED28story = []; // every line this file adds, for the test (speaker id or name, text)
let Q28story = [], NEXT28story = { pending: false, t: 0 }, NAV28story = { t: 0, x: 0, z: 0 }, IDLE28story = { t: 0, shown: 0, last: -1 }, FAILS28story = {};
try {
  // ---------------- 1. dialogue edits: [mission id] -> { intro: [[afterIndex, lines]], outro: [[afterIndex, lines]] } ----------------
  // afterIndex counts lines of the ORIGINAL array (-1 = before the first line, 99 = at the end).
  const EDIT28story = {
    // ---- chapter 1, "Patch 0.47" (Zeke) ----
    pate: { outro: [[99, [['hal', 'Camera Two is always on, Zeke. Welcome back.']]]] },
    slushie: { intro: [[2, [['zeke', 'Lil Cache. From the button.'], ['cache', 'One button. ONE. Everybody is so dramatic. Bzzt.']]]] },
    soup: { outro: [[2, [['hal', 'Zeke. You were on this show once. You explained the Dome.'], ['zeke', '"Every town has the right to a lid." I had been awake for two days.'], ['nigel', 'We still get letters.']]]] },
    tail: { outro: [[-1, [['glenn', 'As a local man once said on Channel Six: every town has the right to a lid.']]], [1, [['zeke', 'That is my line. He is doing my line.'], ['kael', 'Eleven times. I counted.']]]] },
    spawns: { outro: [[99, [['zeke', 'Patch 0.47.2: "Hats now spawn spawns." That one was me. Sorry, town.']]]] },
    signs: { outro: [[1, [['zeke', 'What do the new signs say?'], ['glenn', '"Every town has the right to a lid." A local man said it. I am the local man now.']]]] },
    oops: { outro: [[99, [['radio', '(Far outside the Dome, across the dark, a light skips. Once. Then again.)'], ['beef', 'Woof. (TRANSLATION: "Something out there is blinking back.")']]]] },
    // ---- chapter 2, "Relight Night" (Will) ----
    sprouts: { outro: [[99, [['louie', 'WOOF. (He counted them too. He got to two.)']]]] },
    warm: { intro: [[0, [['merv', 'The loud small one came by. In the little car. He was warm. He would not stay.']]]] },
    boulders: { outro: [[0, [['hank', 'GERALD and GERALD II are in the ditch. They are fine. They are boulders.']]]] },
    lantern: { outro: [[1, [['pappy', 'Listen. It skips twice now.'], ['will', 'Once for us. And once for... the Dome?'], ['erin', 'Somebody in there is going to answer, Will.']]]] },
    // ---- chapter 3, "All Hands" (Erin) ----
    shuttle: { intro: [[1, [['erin', 'Did you ship it at 3 A.M.?'], ['zeke', 'Four P.M. I am growing. Beef reviewed the code.']]]] },
    live: { outro: [[99, [['glenn', 'Was I in the shot?'], ['hal', 'Spiritually, Glenn.']]]] },
    cans: { outro: [[1, [['mort', 'There was a seventh note under the last can. It says: "Erin. Thank you. -D." Nobody gets a thank-you.']]]] },
    feedvan: { outro: [[99, [['erin', 'Where did it even come from?'], ['bottie', 'THE SEEP. ON THE WAY DOWN IT SAID: "SEE YOU ON LID NIGHT." I DO NOT KNOW WHAT THAT IS. I HAVE A BAD FEELING. I DO NOT HAVE FEELINGS.']]]] },
    allhands: { outro: [[99, [['radio', '(Down the Seep, under the party, a pink light watches both sides at once. It takes notes.)']]]] },
    // ---- chapter 4, "Lid Night" (rotating leads). Missions given by the parodies are left exactly as they are. ----
    explain: { intro: [[1, [['zeke', 'I said it on Channel Six one time, Glenn. You put it on signs.'], ['glenn', 'Temporarily.']]]] },
    lidnight: { outro: [[0, [['erin', 'You finally finished the sentence.'], ['zeke', 'It took one thousand four hundred and sixty-eight days and a binder.']]]] },
  };
  const ALL28story = () => [].concat(L1, L2, L3, L4);
  const byId28story = {}; ALL28story().forEach(m => { byId28story[m.id] = m; });
  const applyEdits28story = () => {
    for (const id in EDIT28story) {
      const m = byId28story[id]; if (!m || m.ed28story) continue;
      if (PARODY28story[m.giver]) continue; // never touch the parodies' own missions
      for (const part of ['intro', 'outro']) {
        const list = (EDIT28story[id][part] || []).slice().sort((a, b) => b[0] - a[0]); const arr = m[part]; if (!Array.isArray(arr)) continue;
        for (const [after, lines] of list) {
          const at = Math.max(0, Math.min(arr.length, after + 1)); arr.splice(at, 0, ...lines.map(l => l.slice()));
          lines.forEach(l => ADDED28story.push([typeof l[0] === 'string' ? l[0] : l[0].name, l[1], id + '.' + part])); M28story.linesAdded += lines.length;
        }
      }
      m.ed28story = 1; M28story.edits++;
    }
  };
  applyEdits28story();

  // ---------------- 2. mid-mission beats: [condition(M), lines] fire once per attempt, in order, in the speech bubble ----------------
  const d28 = (M, k) => (M && M.d && M.d[k]) || 0;
  const BEATS28story = {
    pate: [[M => d28(M, 'stage') === 1, [['vern', 'Last can of pate. Kevin Two was guarding it. Kevin Two is a hot dog. Go.']]],
      [M => d28(M, 'stage') === 1 && M.timer < 13, [['beef', 'Woof. (TRANSLATION: "Thirteen seconds. I have located the couch.")']]]],
    slushie: [[M => d28(M, 'dmg') >= 40, [['cache', 'Bzzt. You are damaging my training data.']]], [M => d28(M, 'dmg') >= 75, [['vern', 'She is slowing down. I am still walking.']]]],
    soup: [[M => M.t > 14, [['nigel', 'Hal, ask if the soup is here.'], ['hal', 'The soup is not here, Nigel.']]], [M => d28(M, 'soup') < 70, [['june', 'I can hear it sloshing from the farm stand, Zeke.']]], [M => d28(M, 'soup') < 35, [['june', 'That is almost an incident.']]]],
    tail: [[M => M.t > 12, [['kael', 'He waved at a goose. That was not on the schedule.']]], [M => d28(M, 'spot') > 55, [['kael', 'Back off. He has seen a car before.']]], [M => M.t > 42, [['kael', 'He is practicing to the windshield. I can lip-read "temporarily".']]]],
    spawns: [[M => d28(M, 'got') >= 5, [['brick', 'Five, bro. Half the hats. Half up front.']]], [M => d28(M, 'got') >= 8, [['radio', 'SPAWN REPORT: eight filed. Two at large. Armed with legs.']]]],
    escape: [[M => M.timer < 35, [['mort', 'Thirty-five seconds of minutes left, meat.']]], [M => M.timer < 15, [['todd', 'I almost have you. I think. Sorry.']]], [M => M.timer < 5, [['mort', 'I know how it ends.']]]],
    signs: [[M => d28(M, 'n') >= 6, [['glenn', 'Half! Those were my FIRST-term faces.']]], [M => d28(M, 'n') >= 10, [['kael', 'Two left. I counted.']]]],
    oops: [[M => M.t > 3, [['cache', 'Bzzt. 2:52 A.M. Alarm set for 3:04. Oops in advance.']]], [M => d28(M, 'dmg') >= 50, [['cache', 'You are damaging my schedule. Please rate this collision.']]], [M => d28(M, 'dmg') >= 80, [['beef', 'Woof. (TRANSLATION: "One more. Then pate.")']]]],
    sprouts: [[M => d28(M, 'got') >= 4, [['will', 'Halfway. That is basically shipped.'], ['erin', 'That is half shipped, Will.']]], [M => d28(M, 'got') >= 7, [['erin', 'Last one. It is eating a sock. Be gentle.']]]],
    louie: [[M => d28(M, 'stop') >= 1, [['louie', 'MUCH SNIFF. VERY HYDRANT.']]], [M => d28(M, 'stop') >= 3, [['will', 'Pier next. He wants to see the big turtle.'], ['louie', 'BIG FRIEND?']]]],
    stunt: [[M => d28(M, 'n') >= 1, [['marcus', 'BRO. That is the thumbnail.']]], [M => d28(M, 'n') >= 2, [['derek', 'I could do that in the van.'], ['marcus', 'Not today, Derek.']]]],
    satnav: [[M => d28(M, 'i') >= 5, [['marcus', 'He has never once been told to turn around and not turned around.']]]],
    bootleg: [[M => d28(M, 'dmg') >= 40, [['bottie', 'IT IS PLAYING TRACK TWO ON LOOP. TRACK TWO IS FOUR SECONDS.']]], [M => d28(M, 'dmg') >= 80, [['bottie', 'ALMOST. GENTLY. THEN NOT GENTLY.']]]],
    warm: [[M => M.d && M.d.has && d28(M, 'heat') < 45, [['merv', '...It is getting cold, small one.']]]],
    boulders: [[M => d28(M, 'n') >= 2, [['hank', 'Two. That was GERALD and GERALD II.']]], [M => d28(M, 'n') >= 3, [['hank', 'That one is NOT GERALD. Shove it anyway.']]]],
    lantern: [[M => M.d && M.d.has, [[FEED28story, 'Leaving so soon? You never do.'], ['erin', 'Todd! It is OUR lantern!'], ['todd', 'I know. I have to chase you anyway. Sorry.']]]],
    shuttle: [[M => d28(M, 'i') >= 1, [['zeke', 'One rating so far. Two stars. It is Vern.']]]],
    live: [[M => M.d && M.d.go && M.t > 15, [['glenn', 'Am I in the shot? Get my good side. Both sides.']]]],
    teambuild: [[M => M.d && M.d.hit && M.d.hit.size >= 3, [['erin', 'This is going in my report, Marcus.'], ['marcus', 'Put five stars in the report.']]]],
    feedvan: [[M => d28(M, 'dmg') >= 50, [[FEED28story, "Don't change the channel, Erin. You never do."]]], [M => d28(M, 'dmg') >= 85, [['erin', 'I am changing the channel.']]]],
    park: [[M => d28(M, 'i') >= 1, [['marcus', 'One. He is getting emotional, bro.']]]],
    cooler: [[M => M.d && M.d.ice < 60, [['brick', 'Bro. Gary can feel the ice melting. From here.']]], [M => M.d && M.d.ice < 30, [['radio', '(Somewhere, Gary stares at the space where the cooler used to be.)']]]],
    allhands: [[M => d28(M, 'n') >= 1, [['erin', 'Name, side, one fun fact. Save it for the party.']]], [M => d28(M, 'n') >= 4, [['erin', 'Everybody buckled? Nice and steady. To the gate.']]]],
    explain: [[M => d28(M, 'n') >= 1, [['zeke', 'One down. It cried a little. That is how you know it is explained.']]], [M => d28(M, 'n') >= 3, [['glenn', 'Zeke! I can see it from Town Hall! Explain harder!']]]],
    mediate: [[M => d28(M, 'stops') >= 1, [['erin', 'Nice and steady. Nobody negotiates hungry.']]], [M => d28(M, 'stops') >= 3, [['erin', 'Okay. To the table. Inside voices, everyone.']]]],
    hungry: [[M => d28(M, 'n') >= 3, [['hal', 'We interrupt The Feed with... us. Welcome back.']]], [M => d28(M, 'n') >= 5, [['nigel', 'Hal, I can change the channel now. I am choosing not to.']]]],
    lidnight: [[M => d28(M, 'ph') >= 2, [[FEED28story, 'We kept your lantern lens warm, Will. Down here. Before you took it.']]], [M => d28(M, 'ph') >= 3, [['zeke', 'Gate. Go. I will explain on the way. Briefly. For once.']]], [M => d28(M, 'ph') >= 3 && M.t > 0 && M.timer < 60, [['erin', 'Will! The lids are dropping! Nice and steady. But fast.']]]],
  };
  for (const id in BEATS28story) { if (byId28story[id] && PARODY28story[byId28story[id].giver]) { delete BEATS28story[id]; continue; } BEATS28story[id].forEach(b => b[1].forEach(l => ADDED28story.push([typeof l[0] === 'string' ? l[0] : l[0].name, l[1], id + '.beat']))); M28story.beatsDefined += BEATS28story[id].length; }

  // ---------------- 3. where to go: the next giver's call-in, fail tips ----------------
  const CALL28story = {
    slushie: ['vern', 'Someone took my slushie machine. I am at the Gas-N-Go. I walked here.'],
    soup: ['june', 'Zeke. Farm stand. I have soup and a deadline. Monday is also a deadline.'],
    tail: ['kael', 'Town Hall. The Mayor is off schedule. I am on schedule. Come now.'],
    spawns: ['brick', "Bro. Brick's Market. Business opportunity. Hats."],
    escape: ['mort', "Mort's Garden, meat. The wheel wants you."],
    signs: ['glenn', 'Town Hall, Zeke. A civic matter. Temporarily.'],
    oops: ['beef', 'Woof. (TRANSLATION: "Come home. It is almost 3 A.M. Lil Cache set an alarm.")'],
    louie: ['louie', 'WALK TIME? MUCH WALK. VERY CAR.'],
    stunt: ['marcus', 'Bro. Flow Pros Yard. Content opportunity. Bring the hatchback.'],
    satnav: ['derek', 'Flow Pros Yard. Satnav says you.'],
    bootleg: ['bottie', "HELLO. BOTTIE'S STUDIO. I HAVE A PIRACY PROBLEM. I WILL ALSO ACCEPT PUNCHING."],
    warm: ['merv', '...Hello, small one. The pier. I am cold. I am always a little cold.'],
    boulders: ['hank', "Hank's Road Post. Mind the boulder. There are four."],
    lantern: ['pappy', "Pappy's Porch. Come sit. Then go. In that order."],
    live: ['glenn', 'Erin. Town Hall. Channel Six wants both sides. I am one of the sides.'],
    teambuild: ['marcus', 'Flow Pros Yard, bro. Corporate retreat. I am corporate.'],
    cans: ['mort', "Mort's Garden. Diane left something. Diane always leaves something."],
    feedvan: ['bottie', "ERIN. BOTTIE'S STUDIO. SOMETHING CAME OUT OF THE SEEP. IT HAS A VAN."],
    park: ['derek', 'Flow Pros Yard. Bring a car. I will watch you park it.'],
    cooler: ['brick', "Brick's Market. The cooler. Do not tell Gary I called it Gary's."],
    allhands: ['will', 'Erin. Home. I have a plan. You will hate the plan. You will run the plan.'],
    explain: ['glenn', 'Zeke! Town Hall! There are antennas. They are saying your line.'],
    mediate: ['todd', 'Erin. The gate booth. I have two leaders in a car. Sorry.'],
    hungry: ['bottie', "ERIN. BOTTIE'S STUDIO. EVERY REMOTE IS GONE. I AM THE ONLY ONE WHO CAN STILL CHANGE CHANNELS. I AM A ROBOT."],
    hasbarahour: ['marcus', 'Zeke. Flow Pros Yard, bro. Bring the car. Bring a helmet.'],
    lidnight: ['erin', 'Will. Home. Now. Both domes are closing.'],
  };
  for (const id in CALL28story) ADDED28story.push([CALL28story[id][0], CALL28story[id][1], id + '.call']);
  const TIP28story = {
    pate: 'Follow the yellow arrow: the Gas-N-Go is the one with Kevin Two, the giant hot dog. The clock resets for the trip home.',
    slushie: 'Cut a corner and meet her at a junction. Solid hits count; scrapes do not.',
    soup: 'Brake before corners. Hard turns at speed and crashes spill the most soup.',
    tail: 'Stay farther than half a block and closer than two. If the meter says TOO CLOSE, ease off.',
    spawns: 'Sweep the hats in a loop. The arrow always points at the nearest one.',
    escape: 'Keep moving. Todd busts you if you sit still near a cruiser. Long straights help.',
    signs: "Glenn's signs stand on the sidewalk edges. Drive along the curb at speed, or hop out and kick them.",
    oops: 'Ram her from the side at junctions. She is heading for the big red button by the Data Center.',
    sprouts: 'The arrow points at the nearest sprout. Drive straight through them.',
    louie: 'Roll through each sniff stop under 12 mph. No jumps, no crashes, smooth turns.',
    stunt: 'Line up with an orange ramp from far back and hit it straight at full speed.',
    satnav: 'Gates only count in order, and each one adds 3 seconds.',
    bootleg: 'Wait at a corner on its loop and ram it as it slows to turn.',
    warm: 'Stay above 22 mph once you have the server. Take the long straights to the pier.',
    boulders: 'Push each boulder sideways off the road, not along it. Slow pushes work better than rams.',
    lantern: 'Todd chases you all the way to Sunkeep. Keep moving and never stop next to a cruiser.',
    shuttle: 'Stop under 6 mph on the ring to load and unload. Brake early.',
    live: 'Stay within about 45 m of the van. It knows the way; you do not have to pass it.',
    teambuild: 'Each car counts once, and a gentle tap is enough.',
    cans: "The arrow points at the nearest can. Diane's six cans are on both sides of the gate.",
    feedvan: 'Ram it at the turns of its loop. Every hard hit fills the damage bar.',
    park: 'Coast into the box and brake to a full stop.',
    cooler: 'No crashes and no jumps. The ice melts a little anyway, so keep going.',
    allhands: 'Drive through each delegate. Todd joins after the second pickup, so keep moving.',
    explain: 'Stop under each antenna and hold still for three seconds. Driving off undoes the explaining.',
    redline: 'The red rings land where you are heading. Change speed and weave.',
    audit: 'Drive through the signs at speed. They stand in little groups near the junctions.',
    fortyfeet: 'Ram the float hard, then back off: a hit only counts about once a second.',
    mediate: 'Snack stops calm the back seat. Crashes and top speed make it worse.',
    hungry: 'Keep moving between remotes so Todd cannot box you in.',
    hasbarahour: 'Hit the fans, not the walls. Each fan takes two or three solid rams.',
    lidnight: 'Each phase stands on its own, and Zeke patches the car between phases. Keep moving.',
  };
  const placeOf28story = (x, z) => { let best = null, bd = 1e9; for (const k in LANDMARKS) { const L = LANDMARKS[k], d = L.door ? Math.hypot(L.door[0] - x, L.door[1] - z) : 1e9; if (d < bd) { bd = d; best = L; } } return best && bd < 40 ? best.name : zoneName(x, z); };
  const fireNudge28story = () => {
    const ns = nextStory(); if (!ns) return; const n = NPCS[ns.giver]; if (!n) return;
    const where = placeOf28story(n.x, n.z), who = (CAST[ns.giver] || { name: ns.giver.toUpperCase() }).name;
    toast('NEXT: ' + ns.title.toUpperCase() + '\n' + who + ' • ' + where.toUpperCase(), 3.2);
    const c = CALL28story[ns.id]; if (c && !PARODY28story[c[0]]) Q28story.push([c[0], c[1], 3.4]);
    NAV28story.t = 45; NAV28story.x = n.x; NAV28story.z = n.z; M28story.nudges++;
  };

  // ---------------- 4. hooks ----------------
  // dialogue queue: plays one line at a time in the bubble without pausing (waits for any current bubble or talk)
  // story lines take the bubble from ambient barks: a queued line waits at most a second for the current bubble,
  // and while it shows, other bubbles (barks, chatter) wait their turn instead of covering it
  const SAY28story = { hold: 0, since: 9, me: false };
  const _say28story = say;
  say = function (who, t, secs) { if (!SAY28story.me && SAY28story.hold > 0) return; SAY28story.since = 0; return _say28story.apply(this, arguments); };
  const pumpQ28story = (dt) => {
    SAY28story.since += dt; if (SAY28story.hold > 0) SAY28story.hold -= dt;
    if (!Q28story.length || mode !== 'play' || SAY28story.hold > 0) return;
    if (typeof sayT !== 'undefined' && sayT > 0.15 && SAY28story.since < 1.0) return;
    const [w, t, secs] = Q28story.shift(); SAY28story.me = true; try { say(w, t, secs || 2.6); } finally { SAY28story.me = false; } SAY28story.hold = (secs || 2.6) * 0.85;
  };
  // mission beats + objective distance
  const tickMission28story = () => {
    const M = MS; if (!M || !M.m) return;
    const B = BEATS28story[M.m.id];
    if (B) { M.d = M.d || {}; const done = M.d.b28story || (M.d.b28story = []); for (let i = 0; i < B.length; i++) { if (done[i]) continue; let ok = false; try { ok = B[i][0](M); } catch (e) { ok = false; } if (ok) { done[i] = 1; M28story.beatsFired++; B[i][1].forEach(l => Q28story.push([l[0], l[1], 2.8])); } } }
    // derby: your car is fixed on arrival, and the fans hit for half
    if (M.m.id === 'hasbarahour' && M.d && M.d.on && !M.d.fix28story) { M.d.fix28story = 1; if (car) car.hp = 100; M28story.derbyFix++; Q28story.unshift(['marcus', 'Bro. My guy patched your car on the way in. Five stars. Go.', 2.6]); }
    // Lid Night: Zeke rides along from phase 1 and hotfixes the car each time a phase ends
    if (M.m.id === 'lidnight' && M.d) { const ph = M.d.ph || 0; if (M.d.ph28story === undefined) M.d.ph28story = ph; if (ph > M.d.ph28story) { M.d.ph28story = ph; if (ph >= 2 && car && car.hp < 75) { car.hp = 75; M28story.hotfix++; toast('HOTFIX 0.48.' + (ph - 1) + '\nZEKE PATCHED THE CAR', 1.6); Q28story.unshift(['zeke', pick(['Hotfix. Car patched. Do not ask how.', 'Patch 0.48.' + (ph - 1) + ': car is less on fire.', 'Works on my machine. Your machine is the car. Fixed.']), 2.4]); } } }
    // objective line: how far to the target
    if (M.target && typeof M.m.obj === 'function') { const el = $('gigobj'); if (el) { const px = P.onFoot ? P.x : car.x, pz = P.onFoot ? P.z : car.z, d = Math.hypot(M.target[0] - px, M.target[1] - pz); if (d > 12) el.textContent = el.textContent + '  •  ' + Math.round(d) + ' m'; } }
  };
  const _um28story = updateMission;
  updateMission = function (dt) { _um28story.apply(this, arguments); try { tickMission28story(); } catch (e) { err28story(e); } };

  // retries: a little more time and a little more damage per ram after a failure
  const _sm28story = startMission;
  startMission = function (m) {
    let r; try { Q28story = []; } catch (e) { }
    r = _sm28story.apply(this, arguments);
    try { const f = Math.min(2, FAILS28story[m && m.id] || 0); if (f && MS && MS.m === m && m.time && !m.isRace && !m.timeoutWin) { MS.timer = m.time * (1 + 0.15 * f); M28story.assists++; toast(m.title.toUpperCase() + '\nGO!  (RETRY: +' + (15 * f) + '% TIME)', 1.8); } NAV28story.t = 0; IDLE28story.t = 0; } catch (e) { err28story(e); }
    return r;
  };
  const _wu28story = wreckUpdate;
  wreckUpdate = function (M, dt) {
    const before = (M && M.d && M.d.dmg) || 0; const r = _wu28story.apply(this, arguments);
    try {
      if (M && M.d && M.d.t) {
        const f = Math.min(2, FAILS28story[M.m && M.m.id] || 0); if (f && M.d.dmg > before) M.d.dmg += (M.d.dmg - before) * 0.2 * f;
        if (M.d.t.dead5 && M.d.dmg < 100) { M.d.dmg = 100; M28story.wreckBoom++; } // it blew up: that counts as wrecked
      }
    } catch (e) { err28story(e); }
    return r;
  };
  const _dc28story = damageCar;
  damageCar = function (n) { try { if (MS && MS.m && MS.m.id === 'hasbarahour' && MS.d && MS.d.on) n *= 0.5; } catch (e) { } return _dc28story.call(this, n); };
  const _fm28story = failMission;
  failMission = function (reason) {
    let id = null; try { id = MS && MS.m && MS.m.id; if (id) FAILS28story[id] = (FAILS28story[id] || 0) + 1; Q28story = []; } catch (e) { }
    let rs = reason;
    try { const tip = id && TIP28story[id]; if (tip) { rs = reason + '</p><p style="font-size:14px;opacity:.9"><b>TIP:</b> ' + tip + (FAILS28story[id] <= 2 && byId28story[id] && byId28story[id].time && !byId28story[id].timeoutWin ? ' Retrying gives you a little more time.' : ''); M28story.tips++; } } catch (e) { err28story(e); rs = reason; }
    return _fm28story.call(this, rs);
  };
  const _wm28story = winMission;
  winMission = function () {
    let id = null; try { id = MS && MS.m && MS.m.id; } catch (e) { }
    const r = _wm28story.apply(this, arguments);
    try { if (id) delete FAILS28story[id]; Q28story = []; if (id && byId28story[id]) { NEXT28story.pending = true; NEXT28story.t = 0; } } catch (e) { err28story(e); }
    return r;
  };
  // Mediation: the snack ring by Pappy's stood inside his house; move any ring that landed in a building onto open ground
  const med28story = byId28story.mediate;
  if (med28story && typeof med28story.setup === 'function') {
    const _ms = med28story.setup;
    med28story.setup = function (M) {
      _ms.apply(this, arguments);
      try { (M.d.r || []).forEach(r => { if (!blockedAt(r.x, r.z, 2.5)) return; const pt = [r.x, r.z]; freeNear(pt, 3); r.x = pt[0]; r.z = pt[1]; if (r.g) r.g.position.set(r.x, 0, r.z); M28story.ringFix++; }); } catch (e) { err28story(e); }
    };
  }

  // ---------------- 5. the opening at Zeke's Garage, chapter "previously"s and epilogues ----------------
  const ctl28story = () => IS_TOUCH ? 'Walk to the yellow ! (that is me) and tap ACT. In the car: GAS, BRAKE, steer with the stick. Smash stuff for coins. Do not smash too much stuff.' : 'Walk to the yellow ! (that is me) and press E. In the car: W and S, A and D, or a controller. Smash stuff for coins. Do not smash too much stuff.';
  const OPEN28story = () => [
    ['hal', 'Welcome back. Day 1468 under the Dome. It is still temporary.'],
    ['nigel', 'Tonight: Zeke. Zeke needs money. Zeke always needs money.'],
    ['hal', "Last night at 3:04 A.M. he pushed Patch 0.47 from his garage. It met Lil Cache's button in the middle of town."],
    ['nigel', 'Did it happen?'], ['hal', 'Technically.'],
    ['zeke', 'Okay. The garage is fine. The town is mostly fine. I owe Brick, Vern and the Swear Jar.'],
    ['zeke', 'Odd jobs, then. Every one of them odder than the last.'],
    ['beef', 'Woof. (TRANSLATION: "First job: pate. It is a P0. ' + ctl28story() + '")'],
  ];
  const _sg28story = startGame;
  startGame = function (fresh) {
    const r = _sg28story.apply(this, arguments);
    try { if (fresh && S.level === 1 && S.story === 0 && mode === 'talk') { talk(OPEN28story()); M28story.opening++; NAV28story.t = 0; IDLE28story.t = 0; IDLE28story.first = 1; } } catch (e) { err28story(e); }
    return r;
  };
  const INTRO28story = {
    2: [['hal', 'Welcome back. Previously, under the Dome: a button was not pressed. Patch 0.48 did not ship.'], ['nigel', 'And something outside the Dome blinked at us, Hal.'], ['hal', 'Tonight we leave the Dome and find out what. Pocket Lantern, Nigel. Will. Erin. A dog called Louie. A lantern with a crack in it.'], ['erin', 'Will. Walk to the yellow ! Nice and steady.'], ['will', 'Let me just push this first.']],
    3: [['hal', 'Good evening. Previously: the Great Lantern relit. It skips twice now.'], ['nigel', 'And this morning the Dome gate opened, Hal. Todd says the two things are unrelated.'], ['todd', 'I checked. Sorry.'], ['hal', 'Mistake Bay. Pocket Lantern. One road. Somebody has to keep it civil.'], ['erin', 'I do HR. I have been training for this my whole life.'], ['erin', 'Okay. Walk to the yellow ! Nice and steady.']],
    4: [['hal', 'Good evening. Previously: both sides held one block party. Something down the Seep watched.'], ['nigel', 'It took notes, Hal.'], ['hal', 'Tonight: LID NIGHT.'], ['nigel', 'Is that a holiday?'], ['hal', 'Both domes are talking about closing, Nigel. King Bibi. Mayor Glenn. A pink thing in the Seep.'], ['zeke', 'Every town has the right to a lid. I said that once, on this channel. Glenn put it on signs. Now the antennas say it.'], ['zeke', 'Okay. Yellow ! Let us explain some stuff.']],
  };
  for (const k in INTRO28story) INTRO28story[k].forEach(l => ADDED28story.push([l[0], l[1], 'intro' + k]));
  ADDED28story.push(...OPEN28story().map(l => [l[0], l[1], 'opening']));
  const _sli28story = startLevelIntro;
  startLevelIntro = function () {
    try { const L = INTRO28story[S.level]; if (L) { talk(L.map(l => l.slice())); M28story.intros++; NEXT28story.pending = true; NEXT28story.t = 0; return; } } catch (e) { err28story(e); }
    return _sli28story.apply(this, arguments);
  };
  const EPI28story = {
    1: 'Patch 0.48 did not ship. Beef got his pate. And far outside the Dome, a light skipped. Twice.',
    2: 'The Great Lantern is lit again. It skips twice now: once for Pocket Lantern, once for whoever is listening under the Dome.',
    3: 'One road, one block party, both sides. Down the Seep, something pink took notes.',
    4: 'Both gates are open and The Feed is off the air. Zeke finally finished his sentence.',
  };
  // the chapter panel is built by openPanel(html); add the epilogue to that html (rewriting innerHTML later would drop the button's handler)
  let epi28story = null;
  const _op28story = openPanel;
  openPanel = function (html) { try { if (epi28story && typeof html === 'string' && html.indexOf('COMPLETE</h2>') > 0) { const i = html.indexOf('</p>'); if (i > 0) { html = html.slice(0, i + 4) + '<p><i>' + epi28story + '</i></p>' + html.slice(i + 4); M28story.epilogues++; } epi28story = null; } } catch (e) { err28story(e); } return _op28story.call(this, html); };
  const _slc28story = showLevelComplete;
  showLevelComplete = function () {
    try { epi28story = EPI28story[chapterOf(S.story - 1)] || null; } catch (e) { epi28story = null; }
    const r = _slc28story.apply(this, arguments); epi28story = null; return r;
  };

  // ---------------- 6. per-frame: queue, next-giver call-in, wandering nudge, arrow to the next giver ----------------
  const freeRoam28story = () => mode === 'play' && !MS && !(typeof GIG !== 'undefined' && GIG.on) && !(typeof G10 !== 'undefined' && (G10.fare || G10.ride)) && !(typeof T11 !== 'undefined' && T11.call) && !(typeof IN7 !== 'undefined' && IN7.room) && $('panel').classList.contains('hide');
  const tickFrame28story = (dt) => {
    pumpQ28story(dt);
    if (NEXT28story.pending) { if (freeRoam28story()) { NEXT28story.t += dt; if (NEXT28story.t > 2.4) { NEXT28story.pending = false; fireNudge28story(); } } else NEXT28story.t = 0; }
    if (NAV28story.t > 0) NAV28story.t -= dt;
    // wandering with a story job waiting: a nudge after a while (sooner at the very start of the game)
    const ns = nextStory();
    if (ns && freeRoam28story()) {
      const n = NPCS[ns.giver]; const px = P.onFoot ? P.x : car.x, pz = P.onFoot ? P.z : car.z, d = n ? Math.hypot(n.x - px, n.z - pz) : 0;
      IDLE28story.t += dt; const lim = IDLE28story.first && S.story === 0 ? 18 : 150;
      if (n && IDLE28story.t > lim && d > 14) { IDLE28story.t = 0; IDLE28story.first = 0; M28story.hints++; const who = (CAST[ns.giver] || {}).name || ns.giver; toast('STORY: ' + who + ' HAS A JOB\n' + placeOf28story(n.x, n.z).toUpperCase() + ' • ' + Math.round(d) + ' M • FOLLOW THE ARROW', 3); NAV28story.t = 25; NAV28story.x = n.x; NAV28story.z = n.z; }
    } else IDLE28story.t = 0;
  };
  const _uh28story = updateHUD;
  updateHUD = function (dt) {
    const r = _uh28story.apply(this, arguments);
    try {
      tickFrame28story(dt || 0.016);
      const ar = $('arrow');
      if (ar && !MS) {
        const ns = nextStory(), n = ns && NPCS[ns.giver];
        if (n && NAV28story.t > 0 && freeRoam28story()) { NAV28story.x = n.x; NAV28story.z = n.z; const px = P.onFoot ? P.x : car.x, pz = P.onFoot ? P.z : car.z;
          if (Math.hypot(n.x - px, n.z - pz) > 16) { const ang = Math.atan2(n.x - px, n.z - pz), rel = -angWrap(ang - camState.yaw); ar.classList.remove('hide'); ar.style.transform = 'rotate(' + rel + 'rad)'; ar.style.opacity = '0.75'; M28story.navShown++; } else { ar.classList.add('hide'); ar.style.opacity = ''; } }
        else if (ar.style.opacity) { ar.classList.add('hide'); ar.style.opacity = ''; }
      } else if (ar && ar.style.opacity) ar.style.opacity = '';
    } catch (e) { err28story(e); }
    return r;
  };
  // a short log of the last lines shown (talk and bubble), for the test harness
  const LOG28story = [];
  const _st28story = showTalk;
  showTalk = function (who, t) { try { const c = lineOf(who); LOG28story.push([c ? c.name : '', t]); if (LOG28story.length > 40) LOG28story.shift(); } catch (e) { } return _st28story.apply(this, arguments); };
  window.__oj28story = { M28story, LOG28story, EDIT28story, BEATS28story, CALL28story, TIP28story, ADDED28story, INTRO28story, EPI28story, OPEN28story, FAILS28story, NAV28story, get Q() { return Q28story; }, fireNudge28story, placeOf28story, blockedAt: (x, z, p) => blockedAt(x, z, p) };
} catch (e) { err28story(e); window.__oj28story = { M28story }; }
