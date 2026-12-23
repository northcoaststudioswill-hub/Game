// What there is to want, and what wanting it opens. Tables and words only: the rules that read them are in growth.js.
//
// A want:  id, lv (0 the first evening .. 4 for good), who asks ('self' is the creature; anyone else is a master's key),
//   t      what to do, said plainly            key, n   met when that count in the deeds reaches n, in one hunt
//   per    'ever' counts every hunt together   val      for anything a single count cannot say
//   need   masters who will be in their seats while this is wanted      seek   a stranger who will turn up sooner
//   v      how it feels, when nobody is asking      ask, after   what they say before and since
//   open   what it leads to: 'way:', 'mut:', 'stranger:', 'shore:' or 'wear:' and an id
import { isCoast } from './roaddata.js';
import { UPWANTS, UPWEAR, UPPLACES } from './upperwants.js';
import { ROADWANTS, ROADGHOST, ROADWEAR, ROADPLACES } from './roadwants.js';
import { MASTERS, BLADES, ENEMIES } from './data.js';
const kindName = (k) => (ENEMIES[k] || ENEMIES.skit).name;
const ATE = Object.keys(MASTERS).filter((k) => k !== 'first');
export const KINDS = ['skit', 'spear', 'jelly', 'shell', 'eel', 'bell', 'clam', 'urchin', 'nurse', 'huff', 'angler'];
const distinct = (c, pre) => Object.keys({ ...c.life, ...c.d }).filter((k) => k.startsWith(pre) && c.all(k) > 0).length;

export const WANTS = [
  // ---------------------------------------------------------------- the creature's own
  {
    id: 'five', lv: 0, who: 'self', open: 'mut:crowd',
    t: 'Eat five things in one hunt', key: 'eat', n: 5,
    v: 'There is a space in you about the size of five.',
  },
  {
    id: 'quiet', lv: 0, who: 'self', open: 'stranger:toller',
    t: 'Follow the silence, and come out again', key: 'kill_elite', n: 1,
    v: 'One way is noisy. The other way is not. You keep looking at the other way.',
  },
  {
    id: 'looked', lv: 0, who: 'self', open: 'wear:hat',
    t: 'Eat a master, then look in the still pool on the shore', val: (c) => (c.g.looked ? 1 : 0), n: 1,
    can: (c) => ATE.some((k) => (c.led.m[k] || {}).ate),
    v: 'Something has grown. You can feel it when you turn your head.',
  },
  {
    id: 'huff', lv: 1, who: 'self', open: 'stranger:huff',
    t: 'Burst a Huff so that it finishes somebody else', key: 'feat_huff', n: 1,
    can: (c) => c.L >= 1 || c.all('kill_huff'),
    v: 'It goes off, and it does not mind who is standing there. You could mind on its behalf.',
  },
  {
    id: 'breath', lv: 2, who: 'self', open: 'way:starving',
    t: 'Eat three things in one breath, about six seconds', key: 'most_breath', n: 3,
    v: 'You have eight arms, and you have been eating one thing at a time, like a person.',
  },
  {
    id: 'last', lv: 1, who: 'self', open: 'way:meal',
    t: 'Finish a master with an art', key: 'feat_last', n: 1,
    v: 'The sword always gets the last word. The others in you have noticed.',
  },
  {
    id: 'pell', lv: 2, who: 'self', open: 'shore:pell',
    t: 'Break Pell’s stance, and do not take the bite', key: 'feat_mercy', n: 1,
    can: (c) => !!c.led.pell || c.L >= 2,
    v: 'It stood there with its guard down and you thought: lunch. It has such a hopeful scabbard.',
  },
  {
    id: 'silence', lv: 3, who: 'self', open: 'way:loud',
    t: 'Follow the silence three times in one hunt', key: 'kill_elite', n: 3,
    can: (c) => c.g.met.quiet != null,
    v: 'There is a kind of quiet that has something in it. You have begun to prefer it.',
  },
  {
    id: 'fast', lv: 2, who: 'self', open: 'stranger:nurse',
    t: 'Beat the second master before you have eaten anything', key: 'feat_fast', n: 1,
    v: 'You would like to see how long you can say no. You would like it to be longer than this.',
  },
  {
    id: 'win', lv: 2, who: 'self', open: 'way:window',
    t: 'Get to the top of the stair, and past whoever is there', per: 'ever', n: 1,
    val: (c) => c.all('won') || (c.ended ? 1 : 0),
    v: 'It goes up. You would like to know what it goes up to.',
  },
  {
    id: 'other', lv: 2, who: 'self', open: 'shore:boat',
    t: 'Set out another way, and beat a master', key: 'feat_other', n: 1,
    can: (c) => Object.keys(c.g.open).some((k) => k.startsWith('way:')),
    v: 'You have always left by the front.',
  },
  {
    id: 'clean', lv: 3, who: 'self', open: 'wear:kelp',
    t: 'Beat a master without a mark on you', key: 'feat_clean', n: 1,
    v: 'One of them, from bow to bow, and nothing touches you. You have pictured it. You looked very calm.',
  },
  {
    id: 'quick', lv: 3, who: 'self', open: 'shore:glass',
    t: 'Beat a master inside half a minute', key: 'feat_quick', n: 1,
    v: 'You would like to be home before the tea goes cold. You do not have any tea.',
  },
  {
    id: 'eight', lv: 3, who: 'self', open: 'wear:beads',
    t: 'Know what all eight of them taste like', per: 'ever', n: 8,
    val: (c) => ATE.filter((k) => (c.led.m[k] || {}).ate).length,
    can: (c) => ATE.filter((k) => (c.led.m[k] || {}).ate).length >= 2,
    v: 'There are eight seats at the table in there. Some of them are still cold.',
  },
  {
    id: 'eater', lv: 3, who: 'self', open: 'wear:teeth',
    t: 'Eat every one of them, all the way up', per: 'ever', n: 1,
    val: (c) => c.all('end_eater') || (c.ends.eater ? 1 : 0),
    v: 'All of them. You have thought it through. You have not thought it through.',
  },
  {
    id: 'ways', lv: 4, who: 'self', open: 'wear:crown',
    t: 'Reach the top having set out three different ways', per: 'ever', n: 3,
    val: (c) => distinct(c, 'wonway_'),
    can: (c) => c.L >= 3 && Object.keys(c.g.open).filter((k) => k.startsWith('way:')).length >= 2,
    v: 'There is more than one way to leave a beach.',
  },
  {
    id: 'trench', lv: 4, who: 'self', open: 'wear:light',
    t: 'Beat two masters in one hunt in the trench', key: 'trench', n: 2,
    can: (c) => c.L >= 3,
    v: 'Further down there is more weight on everything. You used to live there.',
  },
  {
    id: 'grudge', was: 'Eat one of whatever got you', lv: 0, who: 'self', open: 'shore:effigy',
    t: (w) => `Eat ${/^[aeiou]/i.test(kindName(w.x)) ? 'an' : 'a'} ${kindName(w.x)}. ${w.y ? 'One of them looked at you' : 'One of them got you'}`,
    key: (w) => 'bit_' + w.x, n: 1,
    // whatever felled you last. Somebody nothing has felled can have a grudge against whatever they have eaten least of
    x: (c) => (KINDS.includes(c.g.by) ? c.g.by : c.g.n > 6 ? KINDS.slice().sort((a, b) => c.all('bit_' + a) - c.all('bit_' + b))[0] : null),
    v: (w) => `You keep thinking about that ${kindName(w.x)}. It did not even look pleased.`,
  },
  {
    id: 'sit', lv: 0, who: 'self', open: 'shore:bench', seek: 'any',
    t: 'Stop, and sit with somebody on the stair', key: 'most_met', n: 1,
    v: 'There are people sitting on the stair who do not seem to want to fight anybody. You did not know that was allowed.',
  },
  // ---------------------------------------------------------------- Mother Reed
  {
    id: 'four', lv: 0, who: 'reed', open: 'mut:receipt',
    t: 'Parry four in a row', key: 'streak', n: 4,
    ask: [
      'You flinch, and then you parry. Do it the other way round.',
      'Four in a row. Then come and tell me about it.',
      'No. Do not tell me. I will see it in your elbow.',
    ],
    after: ['Four.', '*She looks at your elbow.*', 'It has stopped apologising.'],
  },
  {
    id: 'rooted', lv: 0, who: 'reed', open: 'wear:star',
    t: 'Clear a room without dashing', key: 'feat_rooted', n: 1,
    ask: ['You jump about. Like something in a pan.', 'Clear one room without a dash in it. Walk. You have eight feet to walk with.'],
    after: ['You walked.', 'All the way round the room?', '*She nods, once, from the knee.*'],
  },
  {
    id: 'taught', lv: 1, who: 'reed', open: 'shore:posts', seek: 'student',
    t: 'Find the reedling who is practising, and show it the cut', key: 'feat_taught', n: 1,
    ask: [
      'There is a reedling on the stair. It makes one cut, all day, and the cut is wrong.',
      'I would go up, but it would try to do it on one leg.',
      'If somebody is sitting there, stop. Show it. Do not eat it.',
    ],
    after: ['You showed it the cut.', 'Is it better?', '*You consider lying.*', 'Good. Leave it some of the wrong. It will want that later.'],
  },
  {
    id: 'ten', lv: 3, who: 'reed', open: 'way:planted',
    t: 'Parry ten in a row', key: 'streak', n: 10,
    can: (c) => c.g.met.four != null,
    ask: [
      'My student did ten, once. In a row, without hurrying.',
      'She was so pleased that she fell in a pond.',
      'Do the ten. Leave the pond.',
    ],
    after: ['Ten.', 'And you did not fall in anything?', '*She weighs up whether that counts.*', 'It counts.'],
  },
  // ---------------------------------------------------------------- Old Verdict
  {
    id: 'patient', lv: 1, who: 'toad', open: 'mut:exhale', need: ['toad'],
    t: 'Beat Old Verdict, and never cut him while he is still thinking', key: 'feat_patient', n: 1,
    ask: [
      'You hit me while I am thinking. Everybody does.',
      'It is like being interrupted by weather.',
      'I will be up there again. Wait until I have finished something, and then cut.',
    ],
    after: [
      'You let me finish.',
      '*There is a long silence. You understand that this is the thing he was finishing.*',
      'Thank you.',
    ],
  },
  {
    id: 'tongue', lv: 1, who: 'toad', open: 'mut:rude', need: ['toad'],
    t: 'Cut Old Verdict’s tongue while it is still out', key: 'feat_tongue', n: 1,
    ask: [
      'You will have seen my tongue. It goes out quickly and takes its time coming back.',
      'Nobody has thought to do anything about it while it is out.',
      '*He looks at you for most of the afternoon.*',
      'I only mention it.',
    ],
    after: ['Ow.', '*It was some days ago.*'],
  },
  {
    id: 'plainly', lv: 1, who: 'toad', open: 'wear:pebble',
    t: 'Beat a master without using an art', key: 'feat_plain', n: 1,
    ask: [
      'You do a great many tricks. I have them written down.',
      'I would like to see one case decided without any. Only the sword.',
      'I will wait. I was going to anyway.',
    ],
    after: ['One sword. No tricks. I have read it through.', 'It is the shortest case I have ever had. I keep it by the bed.'],
  },
  // ---------------------------------------------------------------- the Abbot
  {
    id: 'told', lv: 2, who: 'abbot', open: 'way:walked', need: ['reed', 'abbot'],
    t: 'Spare Mother Reed, and use what she tells you about the Abbot', key: 'feat_told', n: 1,
    ask: [
      'I start with the left. Everyone who has met me knows, and nobody ever passes it on.',
      'The heron would tell you. She cannot keep a thing like that in. Leave her breathing, and listen.',
      'Then come up and use it. I would like to know that people talk to each other.',
    ],
    after: [
      'She told you.',
      '*He is delighted.*',
      'Three hundred years of secrets, and all it took was one person leaning over to another.',
    ],
  },
  {
    id: 'blade', was: 'Beat two masters with a sword you never carried', lv: 2, who: 'abbot', open: 'shore:chimes',
    t: (w) => `Beat two masters in one hunt with ${(BLADES[w.x] || BLADES.drowned).name.replace(/^The /, 'the ')}`,
    key: (w) => 'blade_' + w.x, n: 2,
    can: (c) => c.led.blades.length > 1,
    x: (c) => c.led.blades.filter((k) => k !== c.led.blade).sort((a, b) => c.all('blade_' + a) - c.all('blade_' + b))[0],
    ask: (w) => [
      `There is a sword on that log you never pick up. ${(BLADES[w.x] || BLADES.drowned).name}.`,
      'I had a novice like that. He sat at the end of the bench, and moved up whenever I looked.',
      'Take it with you. Two masters. It only wants to be asked.',
    ],
    v: (w) => `${(BLADES[w.x] || BLADES.drowned).name} has been lying on the log, facing the other way.`,
    after: ['You took it with you.', 'I saw you put it back afterwards, the right way round.', 'That is how you can tell.'],
  },
  {
    id: 'spare', lv: 3, who: 'abbot', open: 'shore:bell',
    t: 'Go all the way up, and leave everybody alive', per: 'ever', n: 1,
    val: (c) => c.all('feat_spared') || (c.ends.school ? 1 : 0),
    ask: [
      'There is a way to go up that stair and leave everyone on it.',
      'I only know from how quiet it would be. I lie here and listen for it.',
      'You would be hungry. I will not pretend about that.',
    ],
    after: ['I heard you go up, and I heard nobody stop.', '*He hums the hymn. He hums all of it, even the end.*'],
  },
  {
    id: 'cracks', lv: 0, who: 'abbot', open: 'shore:frame',
    t: 'Break three stances in one fight', key: 'most_break', n: 3,
    ask: [
      'Everybody has a place where they come open. It is not a weakness. It is more of a door.',
      'Find three of them in the one fight.',
      'Knock first. That is what the sword is for.',
    ],
    after: ['Three doors!', 'And what was in them?', '*You look at your feet.*', 'Ah. Lunch. Well. That is also what I would have found.'],
    v: 'They all have a place where they come open. You could get to know where it is.',
  },
  // ---------------------------------------------------------------- Auntie Salt
  {
    id: 'hungry', lv: 0, who: 'cook', open: 'wear:napkin',
    t: 'Eat something when you have less than a third of your health', key: 'feat_hungry', n: 1,
    ask: [
      'You pick. All the way up, little bites, when you are not even hungry.',
      'Wait until you need it. Then eat something. Then tell me it was not better.',
    ],
    after: ['Well?', '*You tell her that it was better.*', 'It is always better. That is not cooking. That is just being alive.'],
    v: 'The best thing you ever ate was the first, and you were nearly dead. You have wondered about that.',
  },
  {
    id: 'supper', lv: 1, who: 'cook', open: 'shore:table',
    t: 'Beat a master, then come home for supper without having fallen', key: 'feat_supper', n: 1,
    ask: [
      'You come home in pieces, or you do not come home until it is all over.',
      'Go up. Beat one. Then come back down in one piece and eat something hot.',
      'That is not giving up. That is supper.',
    ],
    after: [
      '*There are two bowls out. One has your mark on it, which is a ring of small round suckers.*',
      'You were on time.',
      'Sit down before I say something.',
    ],
    v: 'You could go up a little way, and then come back. Nobody has ever said you could not.',
  },
  {
    id: 'salt', lv: 2, who: 'cook', open: 'mut:share', need: ['cook'],
    t: 'Spare the first master, then sit down and eat with Auntie Salt before you beat her', key: 'feat_supped', n: 1,
    ask: [
      'If you leave the one below me breathing, I put a bowl down for you. I always have.',
      'You could sit. You could eat it. And then we could hit each other like decent people.',
    ],
    after: [
      'You ate first, and fought after.',
      '*She straightens something that was already straight.*',
      'Most people do it the wrong way round, and then who washes up?',
    ],
  },
  {
    id: 'taste', lv: 2, who: 'cook', open: 'shore:garden',
    t: 'Taste one of everything that lives on the stair', per: 'ever', n: KINDS.length,
    val: (c) => KINDS.filter((k) => c.all('bit_' + k)).length,
    ask: [
      'You have eaten one thing forty times and some things never.',
      'That is not a diet. That is a habit.',
      'One of everything. Then we can have a proper conversation.',
    ],
    after: [
      'Well? The Burr.',
      '*You make a face, with most of your face.*',
      'You are supposed to take the outside off. I was waiting for you to find out.',
    ],
  },
  {
    id: 'full', lv: 4, who: 'cook', open: 'shore:swing',
    t: 'Have eight of them living here at once', per: 'ever', n: 8, val: (c) => c.home.length,
    can: (c) => c.home.length >= 4,
    ask: ['I have eight good bowls.', 'I have never had all of them out at the same time.', '*She says it to the pot.*'],
    after: [
      '*Eight bowls. Every one of them is out, and every one of them is dirty.*',
      'Look at this mess.',
      '*She does not start on it for some time.*',
    ],
    v: 'It would be nice to come down one evening and not be able to find anywhere to sit.',
  },
  // ---------------------------------------------------------------- the Twice-Born
  {
    id: 'slip', lv: 1, who: 'thread', open: 'way:loose',
    t: 'Dash through four attacks in one fight', key: 'most_slip', n: 4,
    ask: [
      'You go through things. There is a gap, and then you are in it.',
      '2:We are good at gaps. We left one between us.',
      'Do it four times in one fight. We want to know if it is always the same gap.',
    ],
    after: ['It was four different gaps.', '2:I said it would be.', 'You did not say anything.', '2:I said it over there.'],
  },
  {
    id: 'owed', lv: 2, who: 'thread', open: 'mut:aftertaste', need: ['thread'],
    t: 'Spare the second master, then take the free cut the Twice-Born owe you', key: 'feat_owed', n: 1,
    ask: [
      'If you leave the one below us breathing, we owe you a cut. The first one. We hold still for it.',
      '2:People are very strange about it. They wait to see what the trick is.',
      'There is no trick.',
      '2:It is quite nice, holding still.',
    ],
    after: ['You took it. You did not even look behind us.', '2:It hurt a great deal.', 'Thank you.'],
  },
  // ---------------------------------------------------------------- Little Marrow
  {
    id: 'falls', lv: 0, who: 'puppet', open: 'way:shrimp',
    t: 'Fall five times, and get up five times', key: 'died', per: 'ever', n: 5,
    ask: [
      'I have fallen over four hundred times! What are you on?',
      '*You tell him.*',
      'That is a GOOD START!',
      '2:He would like you to get to five, dear. He is very serious about it.',
    ],
    after: ['FIVE! And you got up after ALL of them!', '2:He has told everybody, dear. He did the getting up, with actions.'],
    v: 'Everybody falls. You would like to be somebody who has got good at the other half of it.',
  },
  {
    id: 'again', lv: 0, who: 'puppet', open: 'wear:plaster',
    t: 'Fall in a room, get up, and then clear it', key: 'feat_again', n: 1,
    ask: [
      'Do you know what I do when I fall over? I look at the BIT OF GROUND!',
      '2:He does, dear. He memorises it.',
      'And then I go over it AGAIN! And it is so SURPRISED!',
    ],
    after: ['You went over the same bit!', '2:He has asked me to tell you, dear, that he is not crying. He has got sand in his everything.'],
    v: 'There was a room that beat you. You think about how its face would look.',
  },
  {
    id: 'hands', lv: 2, who: 'puppet', open: 'shore:kite',
    t: 'Beat a master without parrying once', key: 'feat_hands', n: 1,
    ask: [
      'What if you never did the clang?',
      '2:The parry, dear.',
      'What if you never did it at ALL! And you were just not THERE!',
    ],
    after: ['You did no clangs!', '2:I listened for one the whole way through, dear. My fingers went quite white.'],
  },
  {
    id: 'walkon', lv: 2, who: 'puppet', open: 'wear:scarf', need: ['puppet'],
    t: 'Spare Little Marrow, and let him walk on in the next master’s fight', key: 'feat_walkon', n: 1,
    ask: [
      'If you let me go, up there, I could come and HELP!',
      '2:He would have to walk there on his own, dear. Through a door.',
      'I know about DOORS!',
    ],
    after: [
      'Did you see? I came IN! I stood on somebody!',
      '2:He did not ask me for a hand, dear.',
      '*The hand says this very lightly.*',
    ],
  },
  // ---------------------------------------------------------------- the Lantern Duelist
  {
    id: 'dry', lv: 0, who: 'lamp', open: 'shore:lines',
    t: 'Clear a room without being touched', key: 'feat_dry', n: 1,
    ask: [
      'From up here I see a small dark shape go into a bright room, and then things happen to it.',
      'I would like to see one room where they do not.',
      'It need not be a difficult room.',
    ],
    after: [
      'There was one room where you only went round and round, and everything missed.',
      'I turned the light up for it. I hope that was all right.',
    ],
  },
  {
    id: 'back', lv: 1, who: 'lamp', open: 'stranger:angler',
    t: 'Finish a Lampling with its own light, by parrying it back', key: 'feat_back', n: 1,
    ask: [
      'The small ones throw what they have. It is all they have. They never think about it coming home.',
      'I did not either, at that size.',
      'Knock one back, all the way. It is a thing you only need to learn once.',
    ],
    after: ['It went out looking very surprised.', 'I was the same. Somebody caught mine once, and handed it back to me.', '*The light goes a little pink.*'],
  },
  {
    id: 'dark', lv: 3, who: 'lamp', open: 'shore:stars', need: ['thread', 'lamp'],
    t: 'Spare the Twice-Born, then beat the Lantern Duelist with the lights out', key: 'feat_dark', n: 1,
    ask: [
      'I fight with all of it on. The fire, all of it. Nobody has ever asked me to stop.',
      'No. That is not true. I have never asked anybody to ask me.',
      'If you let the two of them live, I think I would be brave enough.',
    ],
    after: [
      'We did it in the dark.',
      'You were quite frightening. You were very quiet.',
      'I kept thinking: there is somebody there. I had never had that before.',
    ],
  },
  // ---------------------------------------------------------------- the Understudy
  {
    id: 'bow', lv: 2, who: 'moth', open: 'wear:mask', need: ['moth'],
    t: 'Let the Understudy finish her bow without cutting her, then beat her', key: 'feat_bow', n: 1,
    ask: [
      'If I land three on you, I bow. I cannot help it. Nobody has ever let me finish one.',
      'They see somebody with her head down and they think: now.',
      'Let me get all the way up. Then by all means, kill me.',
    ],
    after: [
      '*She does the bow again for you, slowly, all the way down and all the way up.*',
      'You see how it ends? It ends with me looking at them.',
      'Nobody ever stays for that part.',
    ],
  },
  {
    id: 'thin', lv: 2, who: 'moth', open: 'mut:panic',
    t: 'Beat a master with less than a fifth of your health left', key: 'feat_thin', n: 1,
    ask: [
      'You win too comfortably, darling. Nobody leans forward.',
      'Give them one where you can hardly stand. A sliver left, and a terrible wheeze.',
      'Oh, and win. Do win. It is not that sort of play.',
    ],
    after: ['I was on my feet. I was on the chair.', '*She was down here, about a mile away.*', 'I could tell from the light.'],
  },
  {
    id: 'rush', lv: 3, who: 'moth', open: 'shore:ribbon',
    t: 'Finish five courses', per: 'ever', n: 1, val: (c) => c.all('rush') || (c.led.rush ? 1 : 0),
    can: (c) => c.ended,
    ask: [
      'The gong. Five masters, one after another, no interval, nobody allowed out.',
      'I understudied it once. All five parts. There was nobody to hit, so I went round twice.',
      'Do it for me? I will be in the wings. I have brought my own.',
    ],
    after: ['No interval!', 'You looked dreadful by the end. It was perfect. Could you hear me shouting?', '*You did hear something. You had thought it was gulls.*'],
  },
  // ---------------------------------------------------------------- the One Who Ate First
  {
    id: 'three', lv: 2, who: 'first', open: 'shore:signpost', seek: 'any',
    t: 'Sit with three strangers in one hunt', key: 'most_met', n: 3,
    ask: [
      'There are people sitting on that stair. I went past every one of them. I was busy.',
      'I still think about the one with two cups.',
      'Stop for three of them. You do not have to do anything clever.',
    ],
    after: ['You stopped.', 'What did they want?', '*You tell it.*', 'Is that all? All that time, and is that all?'],
    v: 'People sit on the stair and you go past them. You have started to wonder what they do when you have gone.',
  },
  {
    id: 'chorus', lv: 3, who: 'first', open: 'shore:stones',
    t: 'Use four different arts in one fight', key: 'most_arts', n: 4,
    ask: [
      'You have them in there, sitting in a row, waiting to be asked.',
      'Ask four of them. In the one fight. They like to hear each other.',
      'Mine stopped offering.',
    ],
    after: ['It was loud in you. I could hear it from the chair. Four of them, all talking.', 'That is what it is meant to sound like.'],
    v: 'They have started talking to each other in there. You would like to be part of it.',
  },
]; // prettier-ignore

// how it feels when the one who would have asked is inside you
export const GHOST = {
  reed: 'Something in you keeps putting its weight on the back foot.',
  toad: 'Something in you is waiting for you to go first.',
  abbot: 'Something in you hums, and stops, and seems to want an answer.',
  cook: 'Something in you would like you to do this properly.',
  thread: 'Two things in you agree about this. It is the first time in days.',
  puppet: 'Something small in you wants to have a GO.',
  lamp: 'Something in you is lit from one side, and leaning that way.',
  moth: 'Something in you would like to be watched doing it.',
  first: 'Something in you did not do this when it had the chance.',
};
// when it is nobody you have met yet
export const NOBODY = 'You want this. You could not say who told you about it.';

// ---------------------------------------------------------------- how to set out
// Each one is a different hunt, not a better one. What they do is in growth.js.
export const WAYS = {
  plain: { name: 'As you are', desc: 'One cut, one charge, and all your health.', note: '' },
  shrimp: {
    name: 'With the shrimp',
    desc: 'It takes the first hit in every room for you. It also eats first, so eating heals you nothing.',
    note: 'It takes the first hit in each room',
  },
  meal: {
    name: 'On your last meal',
    desc: 'You still have the art of the last one you ate, and three charges for it. You only have 70 health.',
    note: 'One good art, and not much else',
  },
  walked: {
    name: 'Walked to the stair',
    desc: 'Somebody from the shore comes with you as far as the bottom step. You start with their lesson, but can only hold one charge.',
    note: 'One lesson, one charge',
  },
  window: {
    name: 'In by the window',
    desc: 'You skip the first floor. You land on the second with two things grown, and nobody in you.',
    note: 'Two things grown on the way in',
  },
  planted: {
    name: 'Planted',
    desc: 'You never dash, and you start with 80 health. But you can parry red, if your timing is good.',
    note: 'No dashing. Red can be parried',
  },
  loose: {
    name: 'Empty handed',
    desc: 'You never parry and never block. You have two quick dashes, and each leaves a husk of you that bursts.',
    note: 'No parrying. Two quick dashes',
  },
  starving: {
    name: 'Starving',
    desc: 'You lose health the whole time you fight. Everything you eat gives back a great deal of it.',
    note: 'Break them and eat them',
  },
  loud: {
    name: 'Singing',
    desc: 'Everybody hears you coming. One more wave in every fight, no healing between them, and masters with 25% more health. You grow two things each time.',
    note: 'One more wave, and one more thing to grow',
  },
};

// ---------------------------------------------------------------- what can grow in you, once you have wanted something
export const NEWMUT = [
  { id: 'crowd', name: 'Crowded Stomach', desc: 'Eating a broken enemy knocks everybody near you off their feet.' },
  { id: 'receipt', name: 'Kept Receipt', desc: 'After you are hurt, your next cut gives back twice what it cost you.' },
  { id: 'exhale', name: 'Long Exhale', desc: 'Clear a fight without being hurt to heal 20 and gain an art charge.' },
  { id: 'rude', name: 'Rude Exit', desc: 'Dashing through an attack half breaks the stance of whoever threw it.' },
  { id: 'share', name: 'Shared Table', desc: 'Killing something with an art gives back half the charge.' },
];
export const NEWDEEP = [
  { id: 'aftertaste', name: 'Aftertaste', desc: 'Every heavy cut lands a second time, a moment later, from the other side.' },
  {
    id: 'panic',
    name: 'Loud Stomach',
    desc: 'Once a fight, dropping below 30% health throws everybody back and fills two charges.',
  },
];
export const GLYPH = {
  crowd: 'M24 16a8 8 0 1 0 1 0M24 4v6M24 38v6M4 24h6M38 24h6M9 9l5 5M39 9l-5 5M9 39l5-5M39 39l-5-5',
  receipt: 'M12 5h24v38l-4-4-4 4-4-4-4 4-4-4-4 4zM18 14h12M18 21h12M18 28h7',
  exhale: 'M5 18h22q8 0 8-6t-6-5M5 26h32q7 0 7 6t-7 6M5 34h18q5 0 5 4',
  rude: 'M30 6h10v36H30M4 24h22M18 15l9 9-9 9',
  share: 'M6 20h36M10 20v20M38 20v20M16 20q0-9 8-9t8 9M24 11V5',
  aftertaste: 'M8 38Q28 32 36 6M16 44Q36 38 44 14M6 26l4 4',
  panic: 'M10 40V24q0-14 14-14t14 14v16M4 12l6 5M44 12l-6 5M24 2v5M18 26h12v8H18z',
};
export const NEWSTRANGERS = [
  {
    id: 'toller',
    k: 'bell',
    name: 'A toller who has lost the hour',
    text: ['It has one arm on the rope. It has had one arm on the rope for some time.', '"Is it now?" it asks.'],
    opts: [
      {
        t: '"It is now."',
        d: 'Gain two art charges. The noise costs you 15 health.',
        fx: (sim) => (hurt(sim, 15), charge(sim, 2)),
        then: 'It rings. Up and down the stair, a great many people put down what they were doing and feel better.',
      },
      {
        t: '"Not yet."',
        d: 'Gain Quick Eye: your parry window is 35% wider.',
        fx: (sim) => ((sim.p.mut.eye = 1), null),
        then: 'You wait with it. You get quite good at the moment just before.',
      },
    ],
  },
  {
    id: 'huff',
    k: 'huff',
    name: 'A Huff, trying not to',
    text: [
      'It is about to go off. It has been about to go off since the spring.',
      'Its friends have moved to the other end of the step.',
    ],
    opts: [
      {
        t: 'Breathe with it',
        d: '+15 maximum health. Heal 30.',
        fx: (sim) => (big(sim, 15), sim.heal(30)),
        then: 'In. And out. It gets as small as a plum, and looks about, and asks what everybody is staring at.',
      },
      {
        t: 'Tell it to go on, then',
        d: 'Lose 25 health. Gain Crowded Stomach: eating knocks everybody near you off their feet.',
        fx: (sim) => (hurt(sim, 25), (sim.p.mut.crowd = 1), null),
        then: 'It is the happiest noise you have ever heard. You find some of it in you afterwards.',
      },
    ],
  },
  {
    id: 'angler',
    k: 'angler',
    name: 'An angler, catching nothing',
    text: ['"There is something enormous down there," it says.', '"I have sat here for eleven years, so as not to catch it."'],
    opts: [
      {
        t: 'Hold the rod',
        d: 'Lose 30 health. Learn an art you do not have, for this hunt.',
        fx: (sim, run, rnd) => {
          hurt(sim, 30);
          const p = sim.p,
            L = ATE.filter((k) => !p.techs.includes(k) && !isCoast(k)),
            k = L[(rnd() * L.length) | 0];
          if (!k) return null;
          p.techs.push(k);
          p.tech = k;
          return `Something swims up the line and into your arm. It used to be ${MASTERS[k].name}, or somebody who knew them.`;
        },
        then: 'It bites at once. "Oh no," says the angler. "Oh, well done. Oh no."',
      },
      {
        t: 'Cut the line',
        d: 'Your blade cuts 12% harder.',
        fx: 'whet',
        then: 'The angler sits looking at the water. "I might get up," it says. It does not get up. But it might.',
      },
    ],
  },
  {
    id: 'nurse',
    k: 'nurse',
    name: 'A midwife between births',
    text: ['She has a very small egg and nobody to give it to.', '"Only while I look for my other shoe," she says.'],
    opts: [
      {
        t: 'Hold the egg',
        d: 'Lose 20 maximum health. When you beat the next master it hatches, and you gain 55.',
        fx: (sim, run) => (big(sim, -20), (run.egg = 1), null),
        then: 'It is warm. You find that you are walking differently.',
      },
      {
        t: 'Find the shoe',
        d: 'Heal fully.',
        fx: 'full',
        then: 'It is on your third foot. It has been there since the floor below. Neither of you mentions it.',
      },
    ],
  },
];
const hurt = (sim, n) => ((sim.p.hp = Math.max(1, sim.p.hp - n)), null),
  charge = (sim, n) => ((sim.p.meter = Math.min(sim.meterCap, sim.p.meter + n)), null),
  big = (sim, n) => {
    const p = sim.p;
    p.max = Math.max(40, p.max + n);
    p.hp = Math.min(p.max, p.hp + Math.max(0, n));
    return null;
  };
export const HATCH = 55;

// ---------------------------------------------------------------- what the shore gets
export const PLACES = {
  lines: { name: 'Paper lamps', desc: 'Somebody has strung them where you walk. One is upside down and nobody will say who.' },
  table: { name: 'A long table', desc: 'It is a door on some rocks. There are more places laid than there are people.' },
  posts: {
    name: 'Practice posts',
    desc: 'Another reedling heard about the lesson. Both of them are wrong, in different directions.',
  },
  signpost: { name: 'A signpost', desc: 'Every arm of it says HERE.' },
  pell: { name: 'Pell', desc: 'Passing. It has been passing for about an hour.' },
  garden: { name: 'Eleven pots', desc: 'One of everything on the stair, planted. Something has come up in the Burr.' },
  chimes: { name: 'Old hilts, on string', desc: 'The wind goes through them. It is a sort of argument, a long way off.' },
  effigy: { name: 'A figure made of driftwood', desc: 'It is meant to be whatever got you last. The likeness is not kind.' },
  bench: { name: 'A bench', desc: 'For people who are only passing. It is never empty, and it is never the same person.' },
  frame: {
    name: 'A window',
    desc: 'Just the frame, standing on the sand. The Abbot looks out of it every morning. Then he goes round and looks in.',
  },
  kite: { name: 'A kite', desc: 'He holds one end of the string. It is the first time he has had that end.' },
  stones: { name: 'Four stones, facing in', desc: 'If you sit in the middle it is quite loud.' },
  stars: {
    name: 'The other lights',
    desc: 'Small ones, out in the water. They were always there. It was too bright to see them.',
  },
  glass: { name: 'An hourglass', desc: 'Half a minute. The toad has asked for it to be laid on its side.' },
  ribbon: {
    name: 'Five ribbons',
    desc: 'One from each course. The Understudy has written what each of them won. They all won Most Improved.',
  },
  bell: { name: 'The school bell', desc: 'It is rung when lessons are over. Nobody has found out when they start.' },
  boat: { name: 'Half a boat', desc: 'It would float, in a sense. You could leave by it. You keep not leaving by it.' },
  swing: { name: 'A swing', desc: 'Made of the string that used to hold him up. There is a queue.' },
};
// ---------------------------------------------------------------- things to wear that are not somebody you ate
export const WEAR = {
  hat: { name: 'The straw hat', desc: 'It was floating. It had been hers, the first one. It fits, if you do not ask it to.' },
  pebble: { name: 'Exhibit nine', desc: 'A round grey pebble on a cord. It is evidence of something.' },
  kelp: { name: 'A kelp crown', desc: 'For not being touched. It is wet, and will not stop being wet.' },
  star: { name: 'A starfish', desc: 'It came and sat on you while you were standing still. It has not left.' },
  mask: {
    name: 'The spare face',
    desc: 'It is one of hers. You wear it on the side, for when you want to be somebody listening.',
  },
  scarf: { name: 'A pink scarf', desc: 'It is mostly one dropped stitch. He made you stand very still while he put it on.' },
  napkin: { name: 'A napkin', desc: 'She tied it. It is quite tight. You are not to take it off until you have finished.' },
  plaster: { name: 'A plaster', desc: 'He put it on you himself. It is nowhere near where you were hurt.' },
  light: { name: 'A deep light', desc: 'A little cold blue lamp of your own. They all had one, where you come from.' },
  beads: { name: 'Eight beads', desc: 'One for each. Now and then one of them is warm.' },
  teeth: { name: 'A collar of teeth', desc: 'None of them were using these.' },
  crown: { name: 'A paper crown', desc: 'It came out of a cracker, or a very short dynasty.' },
};

// ---------------------------------------------------------------- what the sea brings in. One for every hunt, whatever became of it
// f: which floor it washes down from (none: anywhere). to: somebody here who would know what it was
export const FINDS = [
  { id: 'whistle', f: 0, to: 'reed', name: 'A reed whistle', note: 'It only works if you breathe in.' },
  { id: 'summons', f: 0, to: 'toad', name: 'A summons, very wet', note: 'It is addressed to you. The date is eleven years ago.' },
  { id: 'elbow', f: 0, name: 'A practice sword', note: 'Wooden. Somebody has written "elbow" on the handle, twice, and underlined it.' },
  { id: 'egg', f: 0, name: 'Something else’s egg', note: 'It has a little door in it. The door is shut.' },
  { id: 'oil', f: 1, to: 'abbot', name: 'An oil can', note: 'Empty. It has been polished by somebody who was sorry.' },
  { id: 'ladle', f: 1, to: 'cook', name: 'A ladle with a bite out of it', note: 'The bite is quite small. It is about your size.' },
  { id: 'plate', f: 1, name: 'A plate', note: 'Too good to use. It says so, on the back.' },
  { id: 'comb', f: 2, to: 'thread', name: 'A comb with two handles', note: 'You would both have to be very patient.' },
  { id: 'glove', f: 2, to: 'puppet', name: 'An enormous glove', note: 'One finger is much more worn than the others.' },
  { id: 'letter', f: 2, name: 'A letter', note: 'The question has run. All that is left is: "yes, of course, come whenever you like."' },
  { id: 'stub', f: 3, to: 'lamp', name: 'A candle stub', note: 'It has been blown out very gently.' },
  { id: 'programme', f: 3, to: 'moth', name: 'A programme', note: 'Every part is played by the same person, except one, which has been left open.' },
  { id: 'cushion', f: 4, to: 'first', name: 'A cushion', note: 'It is the exact size of the chair. Nobody had mentioned that there was a cushion.' },
  { id: 'spoon', f: 3, to: 'lamp', name: 'A spoon', note: 'You knew it at once. It fell on your head, when you were small, from a very long way up.' },
  { id: 'tooth', f: 4, to: 'first', name: 'A milk tooth', note: 'It is the wrong shape for anybody you know. It is the right shape for you.' },
  { id: 'sandal', to: 'lamp', name: 'A left sandal', note: 'You have seen the other one. It was by a pool, set very straight.' },
  { id: 'map', name: 'A map of the stair', note: 'It has six floors. Somebody has crossed one of them out by hand.' },
  { id: 'jar', name: 'An empty jar', note: 'There is a label for a name. You practise yours at it.' },
  { id: 'boot', name: 'A boot', note: 'Occupied.' },
  { id: 'bottle', name: 'A message in a bottle', note: 'It says: "Sorry, wrong sea."' },
  { id: 'button', name: 'A lacquer button', note: 'It smells of the inside of a scabbard. Somebody will be holding their coat shut.' },
  { id: 'string', name: 'A piece of string', note: 'It is only string. After everything, you find you are pleased.' },
  { id: 'kettle', to: 'cook', name: 'A kettle', note: 'It has been to the bottom and it still has an opinion.' },
  { id: 'stool', to: 'toad', name: 'A small stool', note: 'It has been sat on by somebody who was hoping to be asked to stay.' },
]; // prettier-ignore

// and from along the coast
WANTS.push(...ROADWANTS);
Object.assign(GHOST, ROADGHOST);
Object.assign(WEAR, ROADWEAR);
Object.assign(PLACES, ROADPLACES);
// and from above the chair
WANTS.push(...UPWANTS);
Object.assign(WEAR, UPWEAR);
Object.assign(PLACES, UPPLACES);
