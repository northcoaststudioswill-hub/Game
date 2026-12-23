// The cold open's sounds. name: [what it is, seconds, takes, level in the game, loop]. Written for a phone speaker: a clear front edge,
// something in the middle of the range, no music, no voices
module.exports = {
  'punch': ['Heavy gloved fist hitting a padded spacesuit, single dry body impact, close, cinematic fight foley', .6, 4, .8], 'punch-big': ['Massive body blow, armoured suit slamming, deep thud with cracking plastic, single hit, cinematic', 1, 3, .95],
  'swing': ['Fast arm swing whoosh, thick fabric, very short, close', .5, 3, .45], 'swing-big': ['Heavy steel sledgehammer swung hard through air, one deep whoosh', .8, 2, .6], 'clang': ['Steel pry bar striking thick hull plate, single hard metallic clang, short ring', 1.2, 3, .6],
  'body-fall': ['Person in a heavy spacesuit falling onto sand and gravel, single thud with gear rattle', 1, 3, .7], 'step-sand': ['Single heavy boot footstep on dry gritty sand, close, short', .5, 5, .4], 'step-metal': ['Single heavy boot footstep on loose metal deck plate, short', .5, 4, .4], 'vault': ['Person in heavy gear vaulting over metal, hand slap then cloth rustle and boots landing', 1, 2, .5], 'roll': ['Person in a heavy suit rolling across gritty sand, quick, cloth and gravel', .8, 2, .5],
  'gust-hit': ['Violent gust of desert storm wind slamming in suddenly, roaring sand and grit, then trailing off', 4, 2, .9], 'howl': ['Rising eerie wind howl through a hollow metal wreck, building tension, no music', 2.2, 2, .8], 'storm-bed': ['Distant huge sandstorm rumbling on the horizon, deep continuous low roar, steady, desolate', 12, 1, .5, true], 'gale': ['Constant roaring sandstorm gale at close range, grit hissing past a helmet, intense, steady', 10, 1, .6, true],
  'wreck-groan': ['Giant old metal ship hull groaning and creaking under wind stress, low, ominous', 4, 3, .6], 'hull-tear': ['Enormous sheet of ship hull tearing away in a storm, screeching metal rip and heavy crash', 3.5, 2, .9], 'plate-fly': ['Sheet of metal tumbling end over end past the listener in strong wind, fluttering whoosh', 1.8, 2, .6], 'plate-land': ['Heavy steel beam crashing down onto sand, huge impact, metal rattle, dust', 2, 2, .9], 'crate': ['Loaded metal crate smashing into something hard, contents rattling, single impact', 1.2, 2, .7],
  'mast': ['Tall steel lattice radio mast creaking, snapping and toppling, then a massive ground crash', 4, 1, .95], 'strike': ['Lightning bolt striking the ground very close, sharp electrical crack then thunder boom', 3, 2, 1], 'thunder': ['Deep rolling thunder inside a giant dust storm, distant, long', 5, 2, .7], 'acid': ['Acid sizzling and bubbling on metal and cloth, hissing', 1.5, 1, .5],
  'core': ['Ancient glowing power core pulled free, deep electrical hum surging up, magnetic latch clunk', 2, 1, .8], 'heart': ['Single slow heartbeat, deep, inside a helmet, muffled, tense', 1, 1, .9], 'gun': ['Improvised salvage rivet gun firing once, hard pneumatic crack with metallic snap', .8, 2, .6],
  'skiff': ['Small cargo shuttle hovering on thrusters, powerful steady jet roar, continuous', 8, 1, .6, true], 'skiff-lift': ['Small cargo shuttle blasting off, thrusters surging to full power and climbing away', 5, 1, .9], 'dive': ['Falling from orbit through cloud, wind roar building fast to a rush, ends abruptly', 1.6, 1, .8], 'title': ['Single enormous cinematic low impact, deep boom with long dark metallic tail', 5, 1, .9], 'ui': ['Soft short interface click, warm analogue switch', .5, 1, .4], 'flight': ['Inside a quiet spacecraft, very soft low ambient hum, calm, continuous', 12, 1, .4, true],

  // ---- the Patient Ox (Chapter One). Everything here starts with ox-, so the cold open doesn't fetch it
  'ox-hum': ['Inside the cargo hold of a huge old spaceship, deep steady engine drone through steel walls with faint ventilation air, continuous, even, no music', 10, 1, .3, true], 'ox-engine': ['Standing beside an enormous ship reactor core, powerful pulsing low electrical roar with heat shimmer, continuous, steady, no music', 8, 1, .6, true],
  'ox-breath': ['Slow calm breathing inside a sealed space helmet, close, with a small suit fan whirring, continuous, no voice', 10, 1, .5, true], 'ox-weld': ['Industrial cutting torch burning through thick steel plate, fierce hiss, crackling sparks, continuous', 7, 1, .5, true], 'ox-alarm': ['Old industrial ship klaxon, low repeating two note warning horn echoing in a big engine room, steady rhythm', 6, 1, .3, true],
  'ox-door': ['Very heavy steel spaceship pressure hatch slamming along its track, motor whine then deep metal boom', 1.8, 2, .8], 'ox-lock': ['Airlock cycling, pressurised air hissing out, then heavy bolts drawing back one after another', 3, 1, .7], 'ox-step': ['Single heavy boot footstep on solid steel deck inside a large ship, slight echo, short', .5, 5, .35],
  'ox-mag': ['Single magnetic boot clamping onto a steel hull, dull clunk heard through the suit, muffled, short', .5, 4, .5], 'ox-groan': ['Huge old cargo spaceship hull creaking and ticking as metal cools, slow, low, distant', 4, 3, .45], 'ox-chain': ['Heavy steel chain and hook swaying and clinking gently high up in a large hold, short', 2.5, 2, .35],
  'ox-cut': ['Giant spaceship engine shutting down, enormous drone winding down fast into silence', 3, 1, .9], 'ox-burn': ['Giant spaceship main engine igniting at full power all at once, colossal roar, everything rattling, then settling', 4.5, 1, 1], 'ox-dish': ['Enormous radio telescope dish struck and torn off by a passing ship, long screeching metal tear and deep boom felt through the hull', 4.5, 1, 1], 'ox-drift': ['Small metal debris whipping past close to a helmet, short muffled whoosh', .7, 2, .4],

  // ---- Chapter Two, the Roll. bh- for the Berth Hall and the Vaults
  'bh-hall': ['Elegant evening reception in a large stone hall, low murmur of many quiet conversations, soft clink of glasses, reverberant, no music, no distinct words, continuous', 12, 1, .5, true], 'bh-vault': ['Very quiet empty underground stone chamber, faint distant air moving, soft low room tone, nearly silent, even, continuous', 10, 1, .35, true],
  'bh-step': ['Single dress boot footstep on polished stone floor in a large hall, crisp heel, short', .5, 4, .4], 'bh-rug': ['Single soft boot footstep on thick carpet, dull, short', .5, 4, .4], 'bh-glass': ['Two crystal glasses clinking gently once in a large room', 1, 3, .4], 'bh-laugh': ['Large polite crowd of wealthy older guests laughing warmly together in a stone hall, then fading, no words', 3, 1, .7],
  'bh-bell': ['Single strike of a small heavy bronze bell in a stone vault, clear solemn tone, long natural decay', 5, 1, .8], 'bh-engrave': ['Hand engraving tool cutting letters into a steel plate, a few short metallic scratches and taps, then it stops, in a quiet stone room', 3, 1, .5], 'bh-hand': ['Open palm laid gently flat against a large steel plate, soft low metallic touch', .8, 2, .6],
  'bh-doors': ['Pair of tall heavy wooden doors swinging open in a grand hall, low creak, soft boom', 2.5, 1, .7], 'bh-feed': ['Short sober television news bulletin chime from a small wall speaker, three notes', 1.5, 1, .5],

  // ---- Harbor, any drop. hb-
  'hb-step': ['Single heavy boot footstep on wet gravel and mud, soft crunch with a little squelch, short', .5, 4, .4], 'hb-rain': ['Steady rain falling on open muddy ground and on the shell of a hard helmet, close light patter, continuous, no thunder, no music', 10, 1, .4, true],
  'hb-land': ['Small heavy cargo shuttle setting down on wet gravel, landing legs taking the weight, hydraulic groan, engines winding down', 3, 1, .8], 'hb-take': ['Heavy scrap metal plate hauled up off gravel and strapped onto a backpack, metal scrape, buckle click', 1.3, 2, .6],
  'hb-bank': ['Heavy metal salvage dropped onto a steel cargo ramp and slid inside, two dull clangs', 1.8, 2, .7], 'hb-filter': ['Gas mask filter canister twisted off and a new one screwed in, click, then one clean deep breath', 1.8, 1, .8],
  'hb-warn': ['Small tired electronic suit alarm, two soft low beeps', .8, 1, .4],

  // ---- the Floor of Meridian, the promenade. fl-
  'fl-street': ['Busy pedestrian shopping street in an old European town on a mild afternoon, footsteps on stone, many people chatting indistinctly, distant laughter, cafe cups, no cars, no music, no birds, continuous', 14, 1, .4, true], 'fl-water': ['Calm lake water lapping gently against a stone wall, close, continuous, no birds', 9, 1, .4, true], 'fl-leaves': ['Gentle steady breeze moving through leafy trees and cloth flags fluttering, continuous, no birds', 9, 1, .4, true],
  'fl-step': ['Single leather boot footstep on outdoor stone paving, crisp, short', .5, 4, .4], 'fl-tram': ['Electric tram gliding past on an elevated concrete track overhead, smooth hum rising and fading, light clatter over joints', 6, 1, .4], 'fl-kids': ['Two children laughing and calling out happily across a street, a rubber ball bouncing twice, no clear words', 3, 1, .35],
  'fl-shutter': ['Large old press camera flash bulb pop and shutter clunk, single', .8, 1, .9], 'fl-splash': ['Heavy man falling into deep water, big splash, then water settling', 2.2, 2, .9], 'fl-case': ['Heavy metal document case picked up off stone paving by its handle, scrape and clink', 1, 1, .7], 'fl-lift': ['Heavy brass double lift doors sliding shut, chime, then a powerful lift motor climbing away', 4, 1, .6],

  // ---- Lowmarket on Midwatch. mw-
  'mw-crowd': ['Large happy crowd at a night street festival in a stone square, many people chatting indistinctly, food stalls sizzling, distant laughter, no music, no birds, no distinct words, continuous', 14, 1, .4, true],
  'mw-hush': ['Hundreds of people standing completely silent together outdoors at night, only faint cloth rustle, an occasional quiet cough far away, tiny lantern flames, near silence, continuous', 12, 1, .5, true],
  'mw-gale': ['Violent roaring wind rushing continuously through a narrow street, explosive decompression, air screaming out through a hole, debris rattling, relentless, continuous', 12, 1, .5, true],
  'mw-fans': ['Three very large slow industrial ventilation fans turning behind grilles, deep steady whoosh and low hum, continuous', 10, 1, .4, true],
  'mw-klaxon': ['Old deep emergency district alarm horn far away through streets, slow repeating low blasts with echo, continuous', 10, 1, .35, true],
  'mw-lantern': ['A match struck and an oil lantern catching light with a soft whoosh, then a small steady flame', 2.2, 1, .8],
  'mw-bell': ['One single toll of an enormous deep bronze cathedral bell heard across a silent city, very long natural decay', 9, 1, .9],
  'mw-groan': ['Gigantic steel ship keel groaning under strain deep below the ground, long, low, ominous metal moan', 5, 1, .9],
  'mw-breach': ['Huge steel and stone street floor tearing open, massive metal ripping, plates shearing, then an explosive rush of escaping air', 5, 1, 1],
  'mw-screams': ['Crowd of people screaming in shock and running away across stone paving, panic, receding', 5, 1, .5],
  'mw-beam': ['Heavy steel girder falling from a height and slamming onto stone paving, hard metallic crash, short ring', 1.8, 2, .8],
  'mw-grab': ['Hand grabbing hold of a thick leather belt and jacket cloth, tight, close, short', .7, 2, .7],
  'mw-door': ['Enormous ancient steel bulkhead door grinding slowly down its tracks under its own weight, deep metal scraping, continuous', 9, 1, .7, true],
  'mw-slam': ['Gigantic steel bulkhead door hitting the ground and locking, colossal deep boom, long reverberation, then sudden quiet', 5, 1, 1],

  // ---- Struck. st-
  'st-graver': ['Steel engraving chisel dragged hard across an engraved metal plate, one long harsh scraping screech, then a small ring', 1.8, 1, .9],
  'st-bell': ['Very small old brass bell on a leather strap, one delicate soft jingle', .9, 3, .6],
  'st-chain': ['Short light rattle of wrist and ankle shackle chains as a person takes one step', .6, 4, .4],
  'st-cell': ['Inside a small steel prison cell on a space station at night, low electric light hum, faint air vent, a door closing very far away, continuous', 12, 1, .4, true],
  'st-celldoor': ['Heavy steel prison cell door unlocked with a clunk, creaking open, then shut again', 2.8, 1, .7],
  'st-car': ['Inside a large old industrial elevator car climbing fast on a rail, deep electric motor hum, wheels clicking over rail joints, light rattle of metal panels, continuous', 12, 1, .5, true],
  'st-doors': ['Heavy industrial elevator double doors rolling shut and locking with a clank, then the car lurches into motion', 3, 1, .8],
  'st-dock': ['Large elevator car braking to a stop and docking with a heavy metal clunk, hiss of air, doors rolling open', 3.2, 1, .8],
  'st-lander': ['Inside a battered metal cargo lander falling through thick atmosphere, violent wind roar outside, hull shaking and rattling, low rumble, continuous', 12, 1, .5, true],
  // ---- the Coast Lander
  'hb-surf': ['Slow heavy ocean waves breaking on a hard crusted shore, long hissing wash, no birds, no voices, continuous', 14, 1, .5, true],
  'hb-canopy': ['Huge old fabric parachute canopy filling with wind and snapping, deep cloth flaps and creaking cords, continuous', 12, 1, .5, true],
  'hb-roof': ['Rain drumming on the metal roof heard from inside a hollow dead aircraft fuselage, drips onto a metal floor, faint wind through holes, continuous', 14, 1, .5, true],
  // ---- Terraforming Station Six
  'hb-hall': ['Inside a colossal empty concrete machine hall, rain on a very high roof, long echoing drips, low wind across broken windows, continuous', 14, 1, .5, true],
  'hb-fans': ['Several enormous industrial ventilation fans turning slowly, deep rhythmic whooshing and heavy electric hum, continuous', 12, 1, .5, true],
  'hb-power': ['Huge old machine complex powering up after centuries, heavy relay clunk, electrical surge, giant motors slowly winding up one after another', 7, 1, .9],
  'hb-bigdoor': ['Massive concrete and steel blast door grinding upward into a wall, deep scraping rumble, stops with a boom', 4, 1, .8],
  // ---- Survey Station Fourteen
  'hb-module': ['Inside a small half-buried metal shelter in the wind, sand hissing over the roof, quiet electronics humming, a loose panel ticking, continuous', 14, 1, .5, true],
  'hb-slide': ['Heavy metal sliding hatch forced open with a crowbar, seal cracking, then rolling along a steel rail and stopping hard', 3, 1, .8],
  'hb-mast': ['Old radio beacon mast waking up, relay clunk, rising electronic tone, then three slow deep pulsing warning tones outdoors', 5, 1, .8],
  // ---- The Landing
  'hb-dome': ['Wind singing through the bare steel frame of an enormous ruined glass dome, low hollow moaning tones, distant glass tinkling, no birds, continuous', 14, 1, .5, true],
  'hb-archive': ['Inside a large abandoned stone library half flooded once, slow drips echoing, paper rustling faintly, muffled sea outside, continuous', 14, 1, .5, true],
  'hb-wade': ['One heavy step wading through shin-deep water, slosh', .8, 3, .5],
  'hb-surge': ['Storm surge arriving, a huge wave breaking over stone, long roaring wash, distant thunder', 7, 1, .9],
  // ---- Reported Killed
  'hb-clamp': ['Heavy magnetic clamp locking onto a steel mast, ratchet, then two short electronic beeps from a radio transponder', 2, 1, .8],
  'hb-wallhit': ['A gigantic storm wall arriving, sudden roaring wall of wind and rain hitting a beach, metal wreckage groaning, thunder', 6, 1, .9],
  'hb-above': ['Vast quiet above the clouds at the edge of space, very soft low warm drone, faint distant ship engines idling, peaceful, continuous', 14, 1, .5, true],
  // ---- the Second Opinion
  'tg-hum': ['Interior of an old small spaceship in orbit, soft low engine drone, gentle air circulation, faint hull rattle, cozy, continuous', 14, 1, .5, true],
  'tg-mess': ['Cozy ship mess room, ceiling fan ticking slowly, faint metal cutlery and mugs shifting now and then, warm quiet room tone, no voices, no music, continuous', 14, 1, .45, true],
  'tg-kettle': ['Metal kettle simmering on a small electric hob, gentle bubbling and a thin wisp of steam, close, continuous', 10, 1, .5, true],
  'tg-cockpit': ['Old spaceship cockpit, soft electronic hum, slow quiet instrument ticks, occasional gentle radar blip, faint radio static, continuous', 14, 1, .45, true],
  'tg-bay': ['Large cold metal hangar bay inside a small spaceship, low echoing hum, chain hoist creaking and clinking softly, air vents, continuous', 14, 1, .5, true],
  'tg-clink': ['Ceramic mug sliding slightly and clinking against another on a metal shelf', 1, 3, .5],
  'tg-fit': ['Tool being clipped into a metal rack, ratchet strap clicking tight, satisfying final snap', 1.6, 1, .8],
  // ---- the Spine
  'sp-lift': ['Inside a tall elevator car climbing a very long shaft, smooth electric motor hum, soft rhythmic passing of girders whooshing by, faint rattle, continuous', 12, 1, .5, true],
  'sp-arrive': ['Elevator car slowing to a stop, soft brake sigh, pleasant two-note arrival chime, then heavy doors sliding open into a large airy hall', 4, 1, .8],
  'sp-hub': ['Huge bright airy transit hall in a space station, gentle air flow, distant soft echoes, faint cloth flutter, a far away chime, no voices, calm, continuous', 14, 1, .5, true],
  'sp-docks': ['Large spacecraft hangar in zero gravity, low hum, distant metal clanks echoing, soft pneumatic hisses, a power tool far away, no voices, continuous', 14, 1, .5, true],
  'sp-foundry': ['Molten metal suspended in strong magnetic fields, deep pulsing electric throb, low roaring heat, soft crackle, continuous', 14, 1, .6, true],
  'sp-jet': ['One short soft puff of compressed gas from a space suit thruster', .7, 3, .5],
  'sp-push': ['Boots pushing off a padded wall, soft thud with a slight metal ring, then a whoosh of cloth', 1, 3, .6],
  // ---- the port gallery
  'hg-room': ['Long tiled underground gallery at night, very low hull hum, soft air, faint distant echo of a few quiet people, a blanket rustling, no clear voices, calm, continuous', 16, 1, .5, true],
  'hg-tick': ['Large metal hull plate ticking once as it warms in the sun, single small metallic tick with a long tiled hall echo', 1.5, 4, .5],
  'hg-groan': ['Deep slow groan of a huge old steel hull flexing, far away, low, one long creak', 5, 2, .5],
  'hg-glass': ['One soft boot footstep on very thick glass set in a brass ring, dull solid tap', .6, 4, .5],
  'hg-bell': ['Small brass wall clock bell struck once, warm, soft, in a tiled gallery', 3, 1, .5],
  // ---- Structure and the Vaults
  'va-office': ['Quiet old drawing office, pencils on paper, a slow wall clock ticking, a stool creaking, soft carpeted room tone, no voices, continuous', 16, 1, .5, true],
  'va-hall': ['Enormous cold stone vault, very faint high wind across a skylight, deep still room tone, tiny lantern flames, reverent, no music, continuous', 16, 1, .5, true],
  'va-paper': ['One large sheet of drafting paper turned over by hand, crisp, close', 1.6, 4, .5],
  'va-frost': ['Tiny crackle of frost on cold metal in a huge stone hall, very quiet, one short crackle with long echo', 2, 3, .5],
  'va-step': ['One slow boot footstep on polished stone in a huge vaulted hall, long echo', 1.6, 4, .5],
  // ---- orbit: nothing out there makes a sound; it all comes through the hull
  'or-cab': ['Inside the cockpit of an old space tug, low electrical hum, a small fan, soft instrument ticks, a loose panel buzzing faintly, no voices, continuous', 14, 1, .4, true],
  'or-burn': ['Large rocket engine heard from inside the ship through the hull, deep steady rumble and vibration, continuous', 10, 1, .55, true],
  'or-suit': ['Inside a space suit helmet, close quiet breathing and a tiny air fan, muffled, calm, continuous', 12, 1, .5, true],
  'or-hit': ['Piece of space junk hits a metal ship hull, heard from inside, one heavy clang and rattle', 2, 3, 1],
  'or-ping': ['Navigation beacon confirmed, two soft warm electronic tones, old ship instrument', 1.2, 1, .7],
  'or-cut': ['Short burst of a cutting torch on metal heard through a gloved hand, muffled crackle', .8, 3, .4],
  'or-creak': ['Old ship hull creaking once as the temperature changes, short, close', 2, 3, .4],
  'or-clamp': ['Heavy magnetic docking clamps locking onto a ship hull, two deep thuds and a shudder, heard from inside', 3, 1, .8],
  // ---- the League depot: a hole in a rock with people in it
  'dp-room': ['Underground mining depot interior, low steady electrical hum, distant machinery through rock, faint far off murmur and clanks, no clear voices, continuous', 16, 1, .5, true],
  'dp-pot': ['Thick soup simmering gently in a heavy pot on an electric hot plate, soft bubbling, close, continuous', 10, 1, .5, true],
  'dp-step': ['Single boot footstep on a gritty steel plate laid over rock', .6, 4, .42],
  'dp-drill': ['Rock drill working far away in a tunnel, muffled, starts and stops', 5, 2, .25],
  'dp-rock': ['Rock settling in a tunnel, one deep creak of steel supports and a trickle of grit', 3, 3, .3],
  'dp-scale': ['Brass weighing scales settling and a handful of metal tokens put down on a wooden counter', 1.8, 1, .8],
  // ---- contracts: everything on a site you can ride, pull, cut or fall off
  'ct-bunker': ['Inside a small half buried concrete bunker, wind moaning at an open doorway, sand ticking on metal, one buzzing lamp, continuous', 14, 1, .5, true],
  'ct-lower': ['Deep underground machine room abandoned for centuries, very low electrical hum, slow drips echoing, continuous', 14, 1, .5, true],
  'ct-lift': ['Old open cage lift jerks into motion and rattles down a shaft, metal clanking, then stops hard', 3, 1, .9],
  'ct-breaker': ['Heavy industrial breaker switch thrown with a loud clunk, a motor far below groans awake', 3, 1, 1],
  'ct-grapple': ['Grapple gun fires, steel line whips out, hook bites metal, winch reels in fast', 1.4, 1, .9],
  'ct-zip': ['Carabiner pulley riding down a long steel cable, rising metallic whizz, then boots land on grit', 3.4, 1, .9],
  'ct-crane': ['Old gantry crane trolley motor running along a steel jib, chain swinging and clinking, stops with a clunk', 4.4, 1, .9],
  'ct-walk': ['Slow footsteps on a rusted metal walkway that creaks and groans badly under weight', 2, 1, .9],
  'ct-fall': ['Rusted metal walkway tears loose and falls into a deep trench, crash far below', 3, 1, 1],
  'ct-hatch': ['Small rusted steel hatch prised open with a bar, sand pouring off it', 1.8, 1, .9],
  'ct-pod': ['Spacecraft pod slams into desert ground, huge impact, debris raining down, hissing metal', 4, 1, 1]
};
