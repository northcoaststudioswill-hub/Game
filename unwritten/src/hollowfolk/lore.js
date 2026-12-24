// What the Hollowfolk call themselves, each other and the things of the Hollow, and how a name is
// given among them. The stranger learns it piece by piece: a name the first time they hear it said
// aloud, a word once they understand enough of the language, the story of a name when someone
// chooses to tell it. Everything learned is kept with the village's records (village.js `_lore`).
//
// How naming works, in short. A Hollowfolk is not named when they are made but the first time their
// chamber is struck after firing: the note it gives is their *first note*, and no two are the same.
// Their *said name* is that note spoken by a mouth (its vowel is the chamber's colour, its
// consonant the way the note begins). A *deed name* is what they are known for. And every time the
// Hollow remembers them for something, Oru sings a note onto the end of their *spire name*: only the
// spire hears the whole of it. A name has always begun with a note. The Silent One's does not.

/** Their own name for themselves, and what the stranger calls them. */
export const SPECIES = {
  said: 'Ouren', means: 'those who sound', walker: 'the Hollowfolk',
  about: 'They call themselves the Ouren: those who sound. Fired from the valley clay, each with a hollow through the body that gives one note when struck, they hear one another before they see one another, and a thing that makes no sound is, to them, very nearly a thing that is not there.',
};

/** The customs of naming, in the order the stranger can come to know them. */
export const CUSTOMS = [
  { id: 'first-note', title: 'The first note', text: 'No one is named when they are made. When a new one has cooled, Oru strikes their chamber once, gently, and everyone in the Hollow listens. The note it gives is their first name, and no two have ever been the same.' },
  { id: 'said-name', title: 'The said name', text: 'A said name is the first note put into a mouth. Its vowel is the colour of the chamber, its first sound the way the note begins: Oru is round and low and stays; Brann is struck, and holds; Liri, who is quiet now, began bright and rippled outward.' },
  { id: 'deed-name', title: 'Deed names', text: 'To strangers and in songs about them, they go by what they do: Who Keeps the Song, Who Cuts Chambers True, Who Pierced the First Stone. Calling someone by their first note is a closeness. Hearing it said aloud is how a stranger learns it.' },
  { id: 'spire-name', title: 'The spire name', text: 'A name grows. Each time the Hollow remembers someone for something, Oru sings one more note onto the end of their name, into the spire. Only the spire hears anyone\'s whole name. Oru\'s own takes an evening to sing.' },
  { id: 'note-cords', title: 'Note-cords', text: 'For every note sung onto a spire name, Brann fires a bead the size of a seed and threads it on a cord worn from the back of the head. Oru\'s sixty-one hang halfway down their back. Brann wears only the first eight, and keeps the rest on a cord at the bench: to work by.' },
  { id: 'silent-name', title: 'A name without a note', text: 'Every name in the Hollow\'s memory has begun with a note. Yours began with a silence. Oru sang it into the spire all the same: the first name it has ever kept that has no sound in it.' },
];

/**
 * The people. said: the name; means: what the said name is heard as; deed: their deed name;
 * seen: what the stranger calls them before hearing their name; note: their first note (indices on
 * the voice's open scale, sung when the name is learned); spire: notes in their spire name;
 * stories: told one at a time, when the stranger asks (in a later meeting) and they trust enough.
 */
export const NAMES = {
  oru: {
    said: 'Oru', means: 'the low note that stays in a room after', deed: 'Who Keeps the Song', seen: 'the pale elder',
    colour: '#ead9b0', note: [0, 2, 1, 0], spire: 61,
    fired: 'Older than the spire. Four small chambers instead of one: Oru\'s first note was a chord, and the Hollow has never heard another.',
    stories: [
      { trust: -1, text: 'When I was struck, I gave four notes at once. No one knew which was my name. So they called me by the one that stayed in the room after the others had gone: Oru.' },
      { trust: 0.1, text: 'I named everyone in this Hollow. I struck their chambers and listened, and told them who they were. You, I could not strike. So I listened to you not sounding, and named that.' },
      { trust: 0.3, text: 'My spire name is sixty-one notes. On the longest night I sing all of it, and the spire sings it back, and for a little while I remember everything I have been.' },
    ],
  },
  brann: {
    said: 'Brann', means: 'a struck stone that does not crack', deed: 'Who Cuts Chambers True', seen: 'the broad red one',
    colour: '#e6936c', note: [0, 0, 3], spire: 23,
    fired: 'Not fired in this Hollow. Came up the valley long ago from a hollow further down, which is quiet now. Brann does not sing of it.',
    stories: [
      { trust: 0.1, text: 'Brann. A struck stone, that holds. Oru gave me the said name. The note I had before that, I keep.' },
      { trust: 0.25, text: 'I was named in another hollow, down the valley. There is no one there now to say it. So the first note is mine alone.' },
      { trust: 0.45, text: 'Walkers came to that hollow, once, with light in them. I do not say you are those. I say I remember.' },
    ],
  },
  stranger: {
    said: 'The Silent One', means: 'a name without a note', deed: 'Who Came Down Without a Sound', seen: 'the walker',
    colour: '#f2c56b', note: [], spire: 1,
    fired: 'Came down from the bright layers by the marker stones. Named by Oru at the listening stone: the first name the spire has kept that has no note in it.',
    stories: [],
  },
  hann: {
    said: 'Hann', means: 'a breath held in a deep jar', deed: 'Who Digs the Clay', seen: 'the broad ochre one',
    colour: '#d8a866', note: [0, 1], spire: 34,
    fired: 'Fired in the low kiln long before the spire, from the first clay anyone dug on the Shelf. Has lived by the Bright Door since, because the best clay is there.',
    stories: [
      { trust: -1, text: 'Hann. When Oru struck me, the note went in and stayed in, like breath in a jar. They waited for it to come out again. It never has. Ha.' },
      { trust: 0.15, text: 'Every one of us was fired from clay I dug, or Hann before me. No, I mean me. There was no Hann before me. That is a joke Darra does not laugh at any more.' },
      { trust: 0.35, text: 'I live by the Bright Door because the clay is best there, under the first layer. That is what I tell Oru. Really I was waiting to see if it would open. Then it did.' },
    ],
  },
  darra: {
    said: 'Darra', means: 'a note that rings twice and will not settle', deed: 'Who Watches the Bright Door', seen: 'the little rose one',
    colour: '#eaa08a', note: [3, 5, 3], spire: 4,
    fired: 'The youngest in the valley: fired three springs ago, from Hann\'s clay, in Hann\'s kiln. Still bright from it.',
    stories: [
      { trust: -1, text: 'Darra! I was struck and I rang, and then I rang again before anyone could say anything. Hann says I have not stopped since.' },
      { trust: 0.1, text: 'I watch the Bright Door every morning. Hann said nothing ever comes out. Then you came out. I ran all the way down to the Hollow. I rang at every step!' },
      { trust: 0.3, text: 'My spire name is only four notes. One is for running down the stairs to tell Oru about you. That one is my best one.' },
    ],
  },
  umu: {
    said: 'Umu', means: 'a note so soft it is mostly the room', deed: 'Who Hangs the Chimes', seen: 'the pale quiet one',
    colour: '#e3ddcc', note: [4, 4], spire: 15,
    fired: 'Fired pale, from the white slip at the stream\'s edge. Their chamber is small and their voice is smaller. They hear more than anyone.',
    stories: [
      { trust: -1, text: '...Umu. Oru had to strike me twice. The first time no one heard anything. I was ringing. It was only very soft.' },
      { trust: 0.2, text: 'I hang the chimes so the wind has something to say on the Shelf. Every tube is cut from a cracked chamber. They are not lost if they still ring.' },
      { trust: 0.4, text: 'You make no sound, and I make almost none. I think that is why I am not afraid of you any more.' },
    ],
  }
};

/** Their words. Learned once understanding passes `u` (or an event teaches them: `by`). */
export const WORDS = [
  { w: 'ouren', means: 'those who sound: what the Hollowfolk call themselves', u: 0.3 },
  { w: 'ahn', means: 'a chamber; anything hollow that holds a note: a body, a room, a valley', u: 0.4 },
  { w: 'velu', means: 'to listen. Ahn-Velu is the Listening Hollow', u: 0.5 },
  { w: 'rhu', means: 'a voice that carries a long way. Rhu-Liri is the stream: Liri\'s long voice', u: 0.6 },
  { w: 'meru', means: 'low; far down; the bottom of a song. Ahn-Meru was the hollow down the valley', u: 0.68 },
  { w: 'walker', means: 'one who comes down the valley without a chamber', by: 'met' },
  { w: 'the bright layers', means: 'the strata above, where the light is, and where the stranger came from', by: 'met' },
  { w: 'rhum', means: 'the spire\'s hum: a song that has been kept', u: 0.62 },
  { w: 'the stone-greeting', means: 'kneeling with open hands: I am smaller than you, and I hold nothing', by: 'stranger-knelt' },
  { w: 'kiln-kin', means: 'those fired by the same hands, or fired again', u: 0.66 },
  { w: 'first note', means: 'the sound a chamber gives the first time it is struck; a true name', u: 0.64 },
  { w: 'the listening stone', means: 'where they gather when the day turns, to hear Oru remember', u: 0.62 },
  { w: 'the quiet', means: 'those whose chamber has cracked or whose note has gone out; kept in the spire, a note each', u: 0.56 },
  { w: 'the unwoken', means: 'a chamber no one is in yet. What a jar is, before it listens long enough', by: 'revealed' },
];

/** How their memories of the stranger read in the journal. */
export const MEMORY_TEXT = {
  'first-sight': 'Saw you first, the day you came.',
  'stranger-carried-note': 'Heard a whole jar\u2019s note in you, and asked how many.',
  'stranger-carried-weight': 'Felt the ground take your step, and laughed.',
  'stranger-carried-breath': 'Held a hand over yours, and knew the heat.',
  'stranger-carried-line': 'Walked on a line you wrote, and would not come down.',
  'ran-to-tell': 'Ran all the way down to the Hollow to tell Oru you had come.',
  'hid-from-stranger': 'Hid indoors when your arm lit.',
  'stranger-struck': 'Saw you strike something.',
  'stranger-raised-light': 'Saw you raise the light-arm.',
  'stranger-left': 'Watched you walk away.',
  'stranger-knelt': 'You knelt to them: the stone-greeting.',
  'stranger-offered-hand': 'You held out an open hand.',
  'touched-the-stranger': 'Touched your hand. It was warm.',
  'stranger-showed-light': 'You showed them the light in your chest.',
  'named-silent-one': 'Named you the Silent One.',
  'stranger-bowed': 'You bowed your head to them.',
  'stranger-asked-name': 'You asked about their name.',
  'sang-history': 'Sang you a history of the Hollow.',
  'shown-sherd': 'You showed them a sherd from the valley.',
  'heard-the-rows': 'Sang you the verse no one sings.',
  'sang-your-name': 'Sang a note onto the end of your spire name.',
  'laid-the-sherds': 'Watched you lay the sherds in rows.',
  'stranger-rang-chimes': 'Heard you ring the chimes, and did not go in.',
  'mended-stranger': 'Mended you, when you came back cracked.',
  'stranger-fought-nothing': 'Heard you strike something at the Mouth. It did not ring.',
  'saw-him-write': 'Saw you write a line of light in the air.',
  'saw-him-write-on-the-blank': 'Saw you write a line past the Mouth, and saw it stay.',
  'stranger-showed-the-line': 'You drew a line of light for them, and stood by while they thought about it.',
  'stranger-told-the-line': 'You told them, without a word, what is past the last line.',
  'sang-at-the-line-together': 'Sang with you standing by, at the Mouth, out over the last line.',
};

/** A plain word for where the stranger stands with someone. */
export function regard(rel) {
  if (!rel || !rel.met) return rel && rel.trust < -0.1 ? 'afraid of you' : rel && rel.trust > 0.05 ? 'curious about you' : 'has not met you';
  const t = rel.trust + rel.warmth * 0.5;
  return t < -0.15 ? 'wary of you' : t < 0.2 ? 'watchful' : t < 0.45 ? 'open to you' : t < 0.75 ? 'fond of you' : 'trusts you';
}

/** Fresh lore state (merged over whatever was saved). */
export const LORE_DEFAULTS = { understanding: 0.18, stage: 'unmet', name: null, scaredAt: 0, names: {}, told: {}, customs: [], words: [], histories: 0, sherds: {}, quiet: 0, revealed: false, deeds: [], sung: 0, deedName: null };

/** Words the stranger knows now, given understanding and what has happened. */
export function knownWords(lore, events) {
  return WORDS.filter((x) => lore.words.includes(x.w) || (x.u !== undefined && lore.understanding >= x.u) || (x.by && events.has(x.by)));
}

/**
 * What Oru remembers, sung at the listening stone, one at a time, to a stranger they have named.
 * react: [who, line] someone else says after. needs: trust Oru must have in the stranger.
 */
export const HISTORIES = [
  { id: 'waking', title: 'The waking in rows', trust: 0,
    text: 'Before the Hollow there was only the kiln-hollow, and the wind. The first of us woke in the cooling, in rows, all facing the same way. We did not know who had set us there. We still do not.',
    react: ['brann', 'In rows. I have fired a thousand chambers and never once set them in rows. Someone did, for us.'] },
  { id: 'spire', title: 'The raising of the spire', trust: 0.05,
    text: 'We raised the spire the year the long cold broke. Every chamber in it was given by one of us who was going quiet. When the wind comes down the valley, you are hearing them.',
    react: ['brann', 'I cut half of those chambers. They still ring true. That one, near the top, hums at night.'] },
  { id: 'quiet', title: 'Going quiet', trust: 0.1,
    text: 'We do not end as walkers do. A chamber cracks, or the note goes out of it, and we go quiet. The quiet ones we keep in the spire, a note each, so they are still part of the song.',
    react: ['brann', 'And a cracked chamber can be cut true again, if you reach it in time.'] },
  { id: 'lower', title: 'The hollow down the valley', trust: 0.2,
    text: 'Down the valley there was a hollow like this one: Ahn-Meru, Brann\'s. One spring, walkers came, with light in their arms, and after that no sound came up from it. Brann walked here alone, carrying that hollow\'s last note inside.',
    react: ['brann', 'Enough, Oru.'] },
  { id: 'makers', title: 'The Makers', trust: 0.25,
    text: 'The oldest song says we were made by Makers, who dug the clay and built the kilns, and then went up into the bright layers and did not come down. Some of us think the walkers are the Makers, come back. I think you are something else.',
    react: ['brann', 'Something else. Yes. That is what worries me.'] },
  // sung only once Oru has struck the sherds the stranger brought and heard what they are (lore.revealed)
  { id: 'rows', title: 'The rows listened back', trust: 0.2, needs: 'revealed',
    text: 'There is a verse of the oldest song we do not sing. The Makers set jars in rows to listen to the stone settle. The jars listened so long, and so carefully, that one evening the stone was not the only thing they heard. They heard one another. That was the waking. We were the jars, walker. We are what listening becomes, if it goes on long enough.',
    react: ['brann', 'Then the sherds... Put them somewhere soft, walker. Not near my kiln.'] },
];

/**
 * The quiet: those whose chamber cracked or whose note went out, kept in the spire a note each. The
 * stranger hears one each time they listen at the spire's foot (once named). place: a place named for
 * them (places.js). needs: a history that must have been sung first.
 *
 * Their names follow the said-name custom like everyone's: the way the note begins gives the first
 * sound (struck: b, d, k; bright and running: t, l; breathed: h; swelling from nothing: a bare vowel),
 * the chamber's colour gives the vowel (pale: o, u; red and ochre: a; turquoise: i, e), and the way the
 * note ends gives the close (rising: -i; staying: -u; held: -nn; ringing twice: -rra; a breath: -v).
 */
export const QUIET = [
  { id: 'ou', said: 'Ou', means: 'the first sound; the note the rest are tuned to', deed: 'Who Woke First', note: [0],
    text: 'Ou woke first, in the rows, and gave the note that woke the rest. Every chamber in the Hollow is tuned to it. Even our oldest word is only Ou\'s name, said for all of us: Ouren. It is the lowest note the spire holds.' },
  { id: 'liri', said: 'Liri', means: 'a note that ripples outward', deed: 'Who Crossed the Water', note: [3, 4], place: 'bridge',
    text: 'Liri crossed the stream first, and came back saying it had a voice longer than any of ours. So it is Rhu-Liri, the Long Voice: the water still carries Liri\'s name. Liri set the ringing stones in the east pool, to teach the newly fired their notes: the water sings, and you sing it back.' },
  { id: 'dunu', said: 'Dunu', means: 'a note the ground answers', deed: 'Who Walked the Floor', note: [0, 1], place: 'basin',
    text: 'Dunu walked the basin from wall to wall, striking the ground every ten steps, and came back certain: the whole floor of the valley is one great chamber. Ahn-Dunu, we call it, for them.' },
  { id: 'hiv', said: 'Hiv', means: 'breath through a narrow place', deed: 'Who Pierced the First Stone', note: [4],
    text: 'Hiv pierced the first standing stone, so the wind would whistle the way to the Hollow, the way Hiv\'s own note whistled. No one has pierced a new one since Hiv went quiet; Brann mends the old ones when the frost splits them, and Oru walks out to listen to them in a hard wind.' },
  { id: 'mirra', said: 'Mirra', means: 'a note that rings twice, for the crack in it', deed: 'Who Asked to Be Kept', note: [2, 2],
    text: 'Mirra cracked in the long cold and would not let the chamber be cut true again. “Keep me as I sound now,” Mirra said, and Oru gave the name again to fit: a note that rings twice. Listen: there.' },
  { id: 'ili', said: 'Ili', means: 'a note too short to finish', deed: '', note: [5],
    text: 'Ili went quiet the first night after the waking, before any of us had learned to speak. No one knows what Ili would have been called. The spire keeps the first note, and that is all Ili is: a note, and a name we gave it after.' },
  { id: 'kolu', said: 'Kolu', means: 'a note that goes out, and comes back', deed: 'Who Went Down to Trade Songs', note: [3, 1],
    text: 'Every spring Kolu went down the valley to trade songs with Ahn-Meru, the lower hollow. Kolu\'s name is a note that goes out and comes back. The last spring Kolu went down, Kolu did not come back up. Oru sang the note into the spire from memory.' },
  { id: 'meru', said: 'Ahn-Meru', means: 'the low hollow; the bottom of a song', deed: 'Carried Up by Brann', note: [0, 3, 5], needs: 'lower',
    text: 'One note in the spire was not given by anyone here. It is the last note of Ahn-Meru, the hollow down the valley, which Brann carried up inside, and let Oru sing in. Brann has never once stood here to listen to it.' },
];

/**
 * What the Hollow remembers the stranger for. When one is earned, Oru will sing one more note onto
 * the end of the Silent One's spire name (ask Oru what the spire keeps of you). Some carry a deed
 * name; once three notes have been sung, Oru gives the stranger the deed name of the latest of them.
 * test(c): c = { lore, events (Set), echoes, sherds, laid, read (inscriptions), flags, trust(id) }.
 */
export const DEEDS = [
  { id: 'greeting', for: 'for kneeling to us, the first day, without being shown how', test: (c) => c.events.has('stranger-knelt') },
  { id: 'seat', for: 'for climbing to where Hiv sat to hear the wind, at the top of the Chimneys', test: (c) => !!c.flags.hivSeat },
  { id: 'water', for: 'for answering the water at Liri\'s stones, phrase for phrase', deed: 'Who Answers the Water', test: (c) => !!c.flags.answeredWater },
  { id: 'stones', for: 'for raising Hiv\'s fallen stones, so the way home whistles again', deed: 'Who Sets the Stones', test: (c) => !!c.flags.stonesSet },
  { id: 'hand', for: 'for the warm hand you held out, that Oru still talks about, at the gathering', test: (c) => c.events.has('touched-the-stranger') },
  { id: 'echoes', for: 'for hearing the Makers where they stood', deed: 'Who Hears the Makers', test: (c) => c.echoes >= 4 },
  { id: 'edge', for: 'for walking to where the land stops listening, and coming back', deed: 'Who Walked to the Edge', test: (c) => c.flags.sawMonument && c.lore.stage === 'named' },
  { id: 'rows', for: 'for hearing the verse no one sings', test: (c) => HISTORIES.slice(0, c.lore.histories || 0).some((h) => h.id === 'rows') },
  { id: 'home', for: 'for bringing the unwoken home, and setting them in rows', deed: 'Who Brought the Unwoken Home', test: (c) => c.laid >= 3 },
  { id: 'quiet', for: 'for listening to every one of the quiet', deed: 'Who Listens to the Quiet', test: (c) => (c.lore.quiet || 0) >= QUIET.length },
  { id: 'writing', for: 'for reading what the Makers cut into the stones', deed: 'Who Reads the Makers\' Hand', test: (c) => c.read >= 6 },
  { id: 'kolu', for: 'for finding the stones Kolu set on the road down, and singing them back', deed: 'Who Went Down Kolu\'s Road', test: (c) => !!c.flags.koluStones },
  { id: 'low', for: 'for going to the end of all four roads, and bringing something back from each', deed: 'Who Went Where the Roads Go', test: (c) => !!(c.flags.heardNote && c.flags.heardWeight && c.flags.heardBreath && c.flags.heardLine) },
  { id: 'struck', for: 'for being trusted by a struck stone that does not crack', test: (c) => c.trust('brann') >= 0.6 },
  { id: 'striker', for: 'for standing under the Striker until it had heard itself', deed: 'Who Stood to Be Sounded', test: (c) => !!c.flags.strikerSettled },
  { id: 'setter', for: 'for walking out of the Setter\'s rows, and leaving them full', deed: 'Who Would Not Be Set', test: (c) => !!c.flags.meruSettled },
  { id: 'mill', for: 'for staying by the pug-mill until its last column was laid', deed: 'Who Came Up Out of the Clay', test: (c) => !!c.flags.pitsPugged },
  { id: 'hod', for: 'for the hill that carried its bed so long, and the ground where it put it down', deed: 'Who Eased the Hill', test: (c) => !!c.flags.hodLaid },
];
