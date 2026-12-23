// ---------------------------------------------------------------- more talk: things people say because of what just happened
// talk(id) says a line for that moment. It picks a variant that hasn't been heard lately, never the same one twice in a row,
// ignores ids it doesn't know, and is always the first to give way: it won't start over a caption, a hint, a choice or a cut
// scene, and the moment a story line is queued whatever chatter hasn't been said yet is dropped. Nothing here goes in the save:
// what has been heard is kept for the browser session only, so changing chapter doesn't start the same lines again.
// A variant is a line of Tender's own ('...'), or a short exchange ([L(...), L(...)]). talkF() / talkC() mark variants for when
// she's still a Commander, or already a convict.
const TALK = { last: -99, on: {}, n: {}, want: null, chat: [], said: (() => { try { return JSON.parse(sessionStorage.getItem('qb-said') || '{}'); } catch (e) { return {}; } })() };
const TALK_ID = {};
const talkF = (...v) => ({ f: 1, v }), talkC = (...v) => ({ c: 1, v });
// is she a convict yet, here? (the tug, the coast, and the Spine docks she comes back to on the Lindqvist chain)
const talkConvict = () => !!(DOCKED || (typeof TG !== 'undefined' && TG) || HB);
const talkFree = () => G.phase === 'play' && !inAGame() && !G.travelling && !G.cut && !G.choosing && !G.panelOpen && !G.barkQuiet && !captionsBusy() && player.state !== 'down';
// lines that give way: marked soft, dropped unsaid as soon as anything that matters is waiting
function sayLight(...lines) { say(...lines.map(l => typeof l === 'string' ? { who: '', text: l, soft: 1 } : { ...l, soft: 1 })); TALK.last = G.t; }
// one from a pool, going right through it before any comes round again, and never the one just said
function talkPick(key, pool) { if (!pool.length) return null; let u = TALK.said[key] || (TALK.said[key] = []); const lastI = u[u.length - 1];
  let left = pool.map((_, i) => i).filter(i => !u.includes(i)); if (!left.length) { u = TALK.said[key] = pool.length > 1 && lastI !== undefined ? [lastI] : []; left = pool.map((_, i) => i).filter(i => !u.includes(i)); }
  const i = left[(Math.random() * left.length) | 0]; u.push(i); try { sessionStorage.setItem('qb-said', JSON.stringify(TALK.said)); } catch (e) {} return pool[i]; }
const talkHeard = key => (TALK.said[key] || []).length;
// define a moment. cd: seconds before that id speaks again · gap: quiet wanted since anybody last chatted · ttl: how long it may wait
// for a caption to finish · max: times a visit · once: each variant once a session, then nothing
function talkSet(id, opt, ...v) { const all = []; for (const x of v) x && x.v ? x.v.forEach(y => all.push({ v: y, f: x.f, c: x.c })) : all.push({ v: x }); TALK_ID[id] = { cd: 30, gap: 6, ttl: 2, ...opt, all }; }
function talkPool(d) { const c = talkConvict(); return d.all.filter(x => c ? !x.f : !x.c).map(x => x.v); }
function talkSay(id) { const d = TALK_ID[id], pool = talkPool(d), key = id + (talkConvict() ? '.c' : ''); if (!pool.length || (d.once && talkHeard(key) >= pool.length)) return false;
  const v = talkPick(key, pool); TALK.on[id] = G.t; TALK.n[id] = (TALK.n[id] || 0) + 1; TALK.want = null; sayLight(...(Array.isArray(v) ? v : [v]).map(l => typeof l !== 'string' && /^BOSS/.test(l.who) ? { ...l, who: talkBoss() + '!' } : l)); return true; }
// who the big one at the docks is, once the level says (XS.boss = 'NAME'); until then, their job
const talkBoss = () => (typeof XS !== 'undefined' && XS.boss) || (enemies.some(e => e.type === 'spDrogue') ? 'DROGUE' : 'CREW CHIEF');
function talk(id) { const d = TALK_ID[id]; if (!d || G.phase !== 'play') return false;
  if (G.t - (TALK.on[id] === undefined ? -999 : TALK.on[id]) < d.cd || (d.max && (TALK.n[id] || 0) >= d.max)) return false;
  if (talkFree() && G.t - TALK.last >= d.gap && !(d.calm && hintTimer > 0)) return talkSay(id);
  if (!TALK.want || (TALK_ID[TALK.want.id].p || 0) <= (d.p || 0)) TALK.want = { id, till: G.t + d.ttl }; return false; }
setTimeout(() => TICKS.push(dt => { if (G.phase !== 'play') return;
  // chatter gives way: a line that matters is waiting, so drop what's unsaid and don't linger on what's up
  if (queue.some(q => !q.soft)) { for (let i = queue.length - 1; i >= 0; i--) if (queue[i].soft) queue.splice(i, 1); if (capCur && capCur.soft && !REC.talking) capT = Math.min(capT, 1.2); }
  if ((G.cut || G.choosing) && queue.length && queue.every(q => q.soft)) queue.length = 0;
  const w = TALK.want; if (w) { if (G.t > w.till) TALK.want = null; else if (talkFree() && G.t - TALK.last >= Math.min(2, TALK_ID[w.id].gap) && !(TALK_ID[w.id].calm && hintTimer > 0)) talkSay(w.id); }
}), 0);

// ================================================================ the Spine, with nothing under her
{ const SC = t => L('SPINE CONTROL~', t), OW_ = t => L('OUTWORKER!', t), TD = t => L('TENDER', t), BO = t => L('BOSS!', t);
talkSet('zg-first-roll', { once: 1, max: 1, ttl: 6, calm: 1 },
  'There\'s no up in here. There\'s only whichever way I happen to be pointing.', 'The wall\'s the floor now. Give it a second. It\'ll be the ceiling.',
  talkC('Rolling. Convicted, leased by the hour, and I still want to do it again.'));
talkSet('zg-first-kick', { once: 1, max: 1, ttl: 5, calm: 1 },
  'Kick off, and the decision\'s made. No changing my mind till the next wall.', 'Turns out legs were for this all along. Walking was just practice.');
talkSet('zg-spin', { cd: 24, gap: 5, ttl: 1.2 },
  'Spinning. Pick one thing and look at it. Not that one. That one\'s spinning too.', 'Arms out. Out slows it. In is how I got here.', 'Would somebody please stop the ship.',
  'Breakfast wants to know which way is down. Breakfast can wait.', 'Little jets. Nobody ever fixed a spin by being angry at it.', 'There goes that wall again. Hello, wall.');
talkSet('zg-hub-out', { once: 1, max: 1, ttl: 8, p: 1, calm: 1 },
  talkF([SC('Suit on the truss, this is Spine Control. You\'re drifting across a traffic lane. Who is that?'), TD('Tender. Cordon.'), SC('...Take whichever lane you like, Commander.')]),
  talkC([SC('Convict suit, you\'re off the yellow line.'), TD('There isn\'t a line. It\'s air.'), SC('Then stay inside the yellow air.')]));
talkSet('zg-outside', { once: 1, max: 2, cd: 60, ttl: 8, p: 1 },
  'That\'s the end of the ship. After that there\'s only the rest of everything.', 'Quiet. Proper quiet. Just me, breathing in a bucket.',
  'Hands. Clip. Breath. Then let go, because somebody has to.', 'Nobody comes out here to look. They come out to tighten something. I look anyway.');
talkSet('zg-outside-floor', { once: 1, max: 2, cd: 50, ttl: 9, p: 1 },
  'Outside the hull and still inside the ship. My stomach would like to see that in writing.', 'Three kilometres of nothing under my boots. Then somebody\'s cabbages.',
  'Whoever drew this place drew a town, rolled it up, and asked everybody to hold on.', 'Somewhere on that Floor, somebody\'s looking up and seeing a speck. Good morning. I\'m the speck.',
  'Roofs, fields, reservoirs, all the way round and back to where I started. And not one of them feels upside down.', talkC('Six hundred thousand people. Most of them never did a thing to me except believe the newsfeed.'));
talkSet('zg-lightline', { once: 1, max: 2, cd: 50, ttl: 8, p: 1 },
  'It hums. Nobody on the Floor knows that. You have to come all the way up here to find out the sun hums.', 'We got this second-hand in the Vaults, down a stairwell. I used to sit on the fourth step for it.',
  'Every morning anybody down there ever had came out of that.');
talkSet('zg-rib', { max: 2, cd: 50, ttl: 6 },
  'Dad worked ribs like this one. Check your line, he said. Then check the thing it\'s tied to.', 'A rib. Good. Something to hold, something to kick, something to hide behind.',
  'Somebody put every one of these bolts in by hand. I bet you they signed one.');
talkSet('zg-cutter', { max: 1, cd: 60, ttl: 12, p: 2 }, /* the one they're stealing, on its way out */
  'There goes Cutter Twelve. Sideways, on a string, through a foundry.',
  [L('SANTOS~', 'Commander, is that Twelve going through the foundry backwards?'), TD('I\'m on it.'), L('SANTOS~', 'I\'ve only just had her nose done.')]);
talkSet('zg-cradle', { once: 1, max: 2, cd: 60, gap: 10, ttl: 0, calm: 1 }, /* close to the ones still asleep */
  'There\'s a dent by this lock the size of my helmet. It\'s exactly the size of my helmet.',
  talkF([L('SANTOS~', 'Is that my cutter you\'re leaning on, Commander?'), TD('Floating near.'), L('SANTOS~', 'Float further.')], 'Nose-in, asleep, one light on by the lock. Somebody always leaves the light on for them.'),
  talkC('Somebody\'s painted over my pennant. One coat. You can still read it, if you know where to look.', 'I could fly this out of here in my sleep. That\'s why there\'s a trooper on the door.'));
talkSet('zg-ride', { once: 1, max: 1, ttl: 6, p: 1 }, 'The whole ship going past, and I haven\'t had to do a thing. I don\'t trust it.');
talkSet('zg-lock', { once: 1, max: 1, ttl: 6, p: 1 }, 'The air goes out with a sigh. So do I.');
talkSet('zg-thieves', { cd: 40, gap: 0, ttl: 9, p: 2, max: 3 },
  [OW_('You kept our boats after the blockade. We\'re having one back.'), TD('There\'s a form for that.'), OW_('We filled it in. Nine years running.')],
  [OW_('Two more cuts and this one\'s loose. Keep her off me!')],
  talkF([OW_('One suit, coming in quiet.'), OW_('That\'s not quiet. That\'s Tender.')]),
  talkC([OW_('That\'s a convict suit. Go home. This isn\'t your fight any more.'), TD('I know. I keep doing that.')]));
talkSet('zg-gun', { cd: 26, ttl: 2, p: 1 },
  'Every shot shoves them back a bit. Let them fire. They\'ll be in the next district by dinner.', 'Fire and drift, fire and drift. So wait for the drift.', [OW_('Brace before you shoot! Brace! How many times?')],
  'A gun, and me in the middle of a room. So let\'s not be in the middle of the room.');
talkSet('zg-line', { cd: 26, ttl: 2, p: 1 },
  'A line goes two ways. Pull.', 'Hooked. All right. I was coming over anyway.', [OW_('Got her! Reel her in! Reel her—she\'s coming too fast!')], 'That\'s a tether. On the other end there\'s somebody who wants to meet me.');
talkSet('zg-heavy', { cd: 30, ttl: 4, p: 2 },
  'A cargo frame. Built to push forty tonnes about. Today it\'s got me.', 'Big engine, big arms, turns like a wardrobe. Get behind it.', 'Hit it from above. There\'s no above. From the top of its head, then.', [OW_('Let the frame have her! Get out of its way!')]);
talkSet('zg-boss', { cd: 60, gap: 0, ttl: 12, p: 3, max: 2 },
  talkF([BO('I built this frame out of two you\'d thrown away.'), TD('It\'s good work.'), BO('I know it is. So I\'ll be keeping the cutter.')]),
  talkF([BO('Commander Tender. I was on the line in three-oh-nine. You won\'t remember me.'), TD('No. I\'m sorry. I should.')]),
  talkC([BO('Look at that. They put you on a chain as well.'), TD('Longer chain. Same people holding it.')]),
  [BO('Get the cutter clear. I\'ll hold her.'), TD('You\'re welcome to try. It\'s been that sort of day.')],
  'Plate on the front, a line on one arm. Whoever welded that had me in mind.');
talkSet('zg-boss-half', { cd: 60, gap: 0, ttl: 6, p: 3, max: 2 },
  [BO('After the blockade they halved our ore price. You got a statue.'), TD('The chin\'s wrong. If it helps.')], [BO('My whole crew\'s out here in patched suits. Yours has a lamp in every cradle.'), TD('I know. I can see the patches.')],
  [BO('You want her back? Here. Catch.'), 'That\'s one of ours. I\'m being hit with one of ours.'],
  'They\'re slower now. So am I. Nobody mention it.');
talkSet('zg-boss-down', { cd: 60, gap: 0, ttl: 10, p: 3, max: 2 },
  'I catch a sleeve and clip it to the rail. Nobody drifts off and gets forgotten.',
  talkF([BO('...Go on, then. Call your cutters.'), TD('Medic first. Then the cutters.')]),
  talkC([BO('...They sold you too, then.'), 'I haven\'t got an answer for that. I clip them to the rail, and I check it twice.']));
talkSet('zg-low', { cd: 45, ttl: 3, p: 1 },
  'Jets are nearly dry. After this it\'s walls and good manners.', 'Low on gas. Fine. I learned without it.', 'Down to a cough. Save it for stopping.', 'Stopping costs as much as starting. People forget that. People hit things.');
talkSet('zg-foundry-hot', { cd: 40, ttl: 3, p: 1 },
  'Close enough. That\'s a lamp the size of a house, and it isn\'t tied to anything.', 'My visor\'s gone dark by itself. That\'s the suit being polite about it.', 'Back. Nobody up here wants to be a beam.',
  [L('FOUNDRY HAND~', 'You by the melt! It won\'t chase you, but it won\'t move over either!')]);
talkSet('zg-clear', { cd: 40, gap: 3, ttl: 9, p: 2 },
  'Nobody\'s moving on their own any more. I clip them to the rail, so they don\'t wander.', 'Quiet. A glove goes past. I give it back.', [OW_('...Is she gone?'), OW_('If I can hear you ask, so can she.')],
  [SC('Suit, we\'ve stopped seeing any lamps out there but yours.'), TD('They\'re having a rest.')], 'My hands are still going. I give them a rail to hold until they\'ve finished.');
talkSet('zg-idle', { cd: 75, gap: 20, ttl: .5, max: 4, calm: 1 },
  'I take my hands off everything. It\'s the only place on the ship where nothing\'s leaning on me.', 'A washer goes by. Somebody\'s going to miss that.', 'Glove flat on the metal. You can feel the whole ship going round, slowly, like it\'s thinking.',
  [SC('Suit, are you lost, or resting?'), TD('Is there a form for either?'), SC('There\'s one for both.')]);
talkSet('zg-home', { cd: 90, ttl: 5, max: 2 },
  talkF([SC('Fly Twelve home yourself, Commander, and that\'s a citation and a commendation.'), TD('Which one are you writing down?'), SC('The first one.')], [L('SANTOS~', 'Is she scratched?'), TD('She\'s lived a bit.'), L('SANTOS~', 'Commander.')]), talkC('My knees have started complaining, and there isn\'t even any weight yet.', [SC('Convict suit, your tug\'s waiting on you.'), TD('It does that.')]));

window.QB_TALK = { talk, say: talkSay, TALK, IDS: TALK_ID }; /* for the test scripts */
// ---- the channel up here, when nobody's fighting: people at work, with nothing to do with her
const SPINE_AIR = {
  any: [[SC('Barge Constancy, you\'re a metre off the line.'), L('BARGE~', 'Which way?'), SC('The way with the wall in it.')],
    [SC('All traffic. Somebody\'s lost a sandwich in lane two. Treat it as a hazard.')],
    [L('FOUNDRY~', 'Pouring in ten. If you\'re floating near the big one, don\'t be.')],
    [SC('Note for new hands. If you let go of it, it didn\'t drop. Go and get it.')],
    [L('BARGE~', 'Control, is it evening yet?'), SC('Look out of your window.'), L('BARGE~', '...It\'s evening.')],
    [L('DOCKHAND~', 'Cradle two\'s sulking again.'), SC('Cradles don\'t sulk.'), L('DOCKHAND~', 'Come and tell it that.')]],
  free: [[L('SANTOS~', 'Spine Control, Santos. Eight seconds, cradle to lane.'), SC('Do you want a medal?'), L('SANTOS~', 'I want it written down.')],
    [L('IDRIS~', 'You\'ve been up there an hour.'), TD('I\'m inspecting.'), L('IDRIS~', 'You\'re floating.'), TD('Thoroughly.')],
    [L('LEDGER~', 'Commander. There\'s paperwork.'), TD('You\'re breaking up, Ledger.'), L('LEDGER~', 'I\'m very clear. I\'m always very clear.')]],
  convict: [[L('TROOPER~', 'Is that her? On the tug?'), SC('Off the channel, trooper.'), L('TROOPER~', 'She taught me to dock.'), SC('...Then do it properly.')],
    [SC('All cradles. Nobody salutes. That\'s from upstairs. ...They didn\'t say anything about looking.')],
    [SC('Lindqvist tug, you\'ve got the clamps till the shift changes. After that I have to charge somebody.')]] };
if (SP) { let air = 40, at = '', legT = 0, wonT = 0, still = 0, px = 0, py = 0, pz = 0; setTimeout(() => TICKS.push(dt => { if (G.phase !== 'play' || !G.zeroG) return; const p = player;
  still = Math.hypot(p.x - px, (p.fy || 0) - py, p.z - pz) / Math.max(dt, .001) < .5 ? still + dt : 0; px = p.x; py = p.fy || 0; pz = p.z;
  const calm = (!G.enc || G.enc.done) && !enemies.some(e => e.alive && !(e.wake > 0)), leg = (window.QB_AFT || {}).leg; /* which stretch of the job she's on, if the level says */
  if (leg !== at) { at = leg; legT = 0; } legT += dt;
  if (leg === 'yard' && calm && (legT > 18 && legT < 40 || legT > 75 && legT < 95)) talk('zg-outside-floor'); if (leg === 'ride' && legT > 5 && legT < 12) talk('zg-ride'); if (leg === 'lock' && QB_AFT.pumping && QB_AFT.pump > 2.8 && QB_AFT.pump < 6) talk('zg-lock');
  if (calm && leg === 'out' && QB_AFT.won) { if ((wonT += dt) > 16) talk('zg-home'); }
  if (calm && p.z < -48 && p.z > -88 && Math.abs(p.x) > 5) talk('zg-cradle');
  if (!calm) { air = Math.max(air, 25); still = 0; return; }
  if (still > 14) { still = 0; talk('zg-idle'); }
  if ((air -= dt) <= 0) { if (!talkFree() || hintTimer > 0 || G.t - TALK.last < 12) { air = 3; return; } air = 55 + Math.random() * 45;
    const c = talkConvict(), pool = SPINE_AIR.any.concat(c ? SPINE_AIR.convict : SPINE_AIR.free), k = 'sp-air' + (c ? '.c' : ''); if (talkHeard(k) < pool.length) sayLight(...talkPick(k, pool)); } }), 0); } }
