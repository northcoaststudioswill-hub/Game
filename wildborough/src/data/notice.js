// What residents make of the two of you (sim/notice.js), and what they take up themselves (sim/habits.js).
// {p}: who they're talking to. {q}: the other one.
// Known for: what you do most. hello: called out as you pass. news: how the town puts it. gift: a little something from someone who approves.
export const TITLES = {
  kind: { name: 'the kind one', icon: '💛', gift: 'honey', hello: ['Here comes trouble! No. Wrong one. Here comes {p}!', 'Oh, good, it\'s you. I feel better already, and nothing was wrong.', 'I was just saying nice things about you. You\'ve spoiled it by turning up. No you haven\'t.'], news: 'always helping somebody' },
  fast: { name: 'the fast one', icon: '💨', hello: ['Hold on to your hats! It\'s {p}!', 'You\'re walking! Are you ill?', 'I heard you coming. Tuesday, I think it was.'], news: 'never knowingly under the speed limit' },
  angler: { name: 'the one with the fish', icon: '🎣', gift: 'bait', hello: ['I can smell you\'ve had a good day.', '{p}! Any bites? On the FISH. I can see the ones on you.', 'The fish have a picture of you, you know. As a warning.'], news: 'down at the water more than the water is' },
  green: { name: 'the green-fingered one', icon: '🌱', gift: 'wildflower', hello: ['You\'ve got a leaf on you. You\'ve always got a leaf on you.', 'My window box saw you coming and stood up straight.', '{p}! I coughed on my fern. Will it be all right?'], news: 'able to grow a carrot by looking at the ground' },
  maker: { name: 'the handy one', icon: '🔨', gift: 'wood', hello: ['Don\'t look at my gate. DON\'T look at it. …It\'s the hinge.', '{p}! If I gave you a plank and a teapot, what would I get?', 'You\'ve got a nail behind your ear. That\'s lovely.'], news: 'liable to build a thing where there wasn\'t a thing' },
  animals: { name: 'the one the animals like', icon: '🐾', gift: 'feed', hello: ['There\'s a queue of ducks behind you. No, don\'t look. They\'re shy.', 'The dog heard your name and fell off the bed.', 'I put seed on my shoulder this morning, to be like you. Nothing. One wasp.'], news: 'on first-name terms with the Mossbacks' },
  sporty: { name: 'the sporty one', icon: '🏅', hello: ['I did a lunge this morning. For you. I had to be helped up.', '{p}! Throw something! No, not THAT!', 'I get tired just knowing you.'], news: 'out of breath, but in a good way' },
  party: { name: 'the life and soul', icon: '🎉', hello: ['Is there a party? There is now!', 'My knees still hurt from the last time I saw you.', 'I\'ve been practising my moves. It\'s one move.'], news: 'usually dancing, or about to be' },
  bumpy: { name: 'the one to watch out for', icon: '💥', hello: ['Right. I\'m standing still. I\'m wearing bright colours. Off you go.', 'You go THAT way. I\'ll go this way. Nobody gets hurt.', 'I\'ve put a cushion up my coat. Just in case.'], news: 'best met with your elbows in' },
  roamer: { name: 'the wanderer', icon: '🧭', hello: ['You\'ve got moss on your boots. Interesting moss.', '{p}! You\'ve been somewhere. Don\'t tell me. Was it up?', 'I went round a corner today I don\'t normally go round. I thought of you.'], news: 'never where you left them' },
};
// both of you out together, known for different things
export const BOTH = ['{A} AND {B}! Together! Somebody ring the bell!', 'Look at that. {A} and {B}. That\'s the whole valley sorted, that is.', 'It\'s {A} and {B}. I never know which one to wave at.'];
export const SAME = ['Two of them! TWO people who are {N}! I\'ll need a bigger window.'];
// only one of you
export const APART = ['Where\'s your other half? You look like one shoe.', 'Just the one of you? Is {q} all right?', 'I looked behind you for {q}. Habit.', '{p}! On your own! It\'s like seeing a knife without a fork.'];
// new clothes, by what's changed
export const LOOKS = {
  hat: ['NEW HAT! Turn round. Turn round again. Oh, yes.', 'That\'s a hat with somewhere to be.', 'I like the hat. The hat likes you. I can tell.'], hatOff: ['You\'ve got a HEAD! All this time!', 'No hat today? Very brave. There are gulls.'],
  hairStyle: ['You\'ve done something. Don\'t tell me. Is it your knees? It\'s your HAIR!', 'New hair! I didn\'t know you. I was about to be polite.'], hairColor: ['Your hair\'s gone a different colour. On purpose?', 'That colour! You look like a very good jam.'],
  beard: ['There\'s something on your face. Oh, it\'s MEANT to be there.', 'I see your face has had news.'], outfit: ['Look at YOU! Is it somebody\'s wedding?', 'New clothes! I\'ve had this shirt since before shirts.', 'Very smart. You look like you\'re about to inspect something.'],
  colour: ['That colour suits you. I couldn\'t. I\'d look like a pudding.', 'You\'re brighter than yesterday. Actually brighter. I\'m squinting.'],
};
export const PET = ['Is that {pet}? It IS {pet}! Hello, {pet}! …Oh, and hello you.', '{pet}\'s taking you for a walk, I see.', 'I\'d know that walk anywhere. Not yours. {pet}\'s.'];
export const RIDE = ['Is that YOUR {car}? I\'d like to sit in it. I don\'t need it to move.', 'I saw the {car} go by. I waved at it. It didn\'t wave back.', 'That {car}! It\'s got a nicer face than my cousin.'];
export const HOUSE = ['I walked past your house. By accident. Three times. It\'s looking lovely.', 'There are curtains at yours now, they tell me. CURTAINS. Look at you.', 'I hear you\'ve got more furniture. Do you sit on ALL of it?'];
// what you're doing: said by someone walking past; join: said when they decide to have a go as well; bye: when they've had enough
export const DOING = {
  fish: { say: ['Anything? No? Lovely, isn\'t it?', 'Don\'t mind me. I\'m not here. THEY can\'t hear me, can they?', 'I had one on the line once. We looked at each other. I let it go. It let ME go, really.'], join: ['Budge up. I\'ve brought my rod.', 'Is there room for one more nobody\'s-catching-anything?'], bye: ['Well, I caught a cold. Thank you!', 'Nothing! Best fishing I\'ve had in weeks.'], act: 'fish', prop: 'rod', rot: [2.3, 0, 0] },
  garden: { say: ['They like it when you talk to them. Not about slugs.', 'I grew a carrot once. It looked like my uncle.', 'You missed a bit. No, that\'s a stone. Carry on.'], join: ['Shove over. I\'ve got a can.', 'Let me do the wet bit!'], bye: ['There! Drink up, little ones.', 'I\'ve watered my shoe as well.'], act: 'pour', prop: 'wateringCan', rot: [0.8, 0, 0] },
  build: { say: ['Is it a boat? Don\'t tell me. Is it a boat?', 'Ooh. You\'re putting a thing next to another thing.', 'I\'d have used more string.'], join: ['Pass me that. No, the other that.', 'I\'ve got a hammer and no plan! Let\'s go!'], bye: ['We built that. Well. I stood near it, hammering.', 'I\'ve no idea what I hit, but it\'s flat now.'], act: 'hammer', prop: 'hammer' },
  photo: { say: ['Get my good side. It\'s this one. No. It\'s round the back.', 'Is it on? Am I IN it? Should I be holding a fish?', 'I\'ll just stand here. Naturally. Like this. All day.'] },
  sit: { say: ['That\'s the good bench, that. Knows your name after a bit.', 'Don\'t get up. I mean it. Nobody should.', 'Sitting! You\'ve finally got the hang of it round here.'] },
  carry: { say: ['Bend your knees! No, YOUR knees!', 'Is it heavy? It looks heavy. I\'m tired now.'] },
};
// the two of you at it together: [what one says, what the next one says back]
export const PAIR = {
  race: [['My money\'s on {p}!', '{q}. Look at the elbows on {q}.'], ['It\'s a race! What do they win?', 'A sit down, I hope.'], ['They\'ll have somebody\'s eye out.', 'Ooh, I hope it\'s close!']],
  muck: [['What ARE they doing?', 'Jumping. Don\'t point. You\'ll only encourage them.'], ['Is it a sport?', 'It is if you do it for long enough.'], ['Are they all right?', 'I think that\'s what all right looks like.']],
  help: [['Aw. Did you see that? {p} picked {q} straight up.', 'Nobody picks ME up. I once lay there till Thursday.'], ['Now THAT\'S a friend.', 'I\'d have taken a picture first.']],
  dance: [['Both of them. In the STREET.', 'Hold my bag. I\'m going in.'], ['They\'ve been practising.', 'Have they? …Have they, though?']],
  carry: [['Two of them, and one sofa. Who\'s driving?', 'Neither. The sofa.'], ['To me! To YOU!', 'You\'re not even helping.']],
  hug: [['I\'ve got something in my eye.', 'It\'s them. They\'re in your eye.']],
};
// HOBBIES: what someone takes up. place: a named place. season 0–3 or none. how: [first few goes, getting there, rather good].
export const HOBBIES = {
  kite: { name: 'flying a kite', icon: '🪁', season: 0, place: 'park', act: 'kite', prop: 'spool', px: 0.13, kite: true, how: ['It\'s in a tree. It\'s been in every tree. It LIKES trees.', 'It stayed up for a whole minute! I forgot to breathe, but it stayed up!', 'I can make it nod now. I ask it questions.'], join: 'Hold the string! Don\'t let GO of the — good. Good. That\'s good.' },
  birds: { name: 'bird-watching', icon: '🐦', season: 0, place: 'park', act: 'scan', every: 4.5, how: ['I\'ve seen one bird. I think it was a leaf.', 'I can tell a wren from a robin. One\'s a robin.', 'Two hundred and six! And one of them winked.'], join: 'There! Up there! No. That\'s a chimney. There!' },
  shells: { name: 'collecting shells', icon: '🐚', season: 1, place: 'beach', act: 'pat', how: ['This one\'s got somebody in it. I\'ve said sorry.', 'I\'ve sorted them by colour. Then by size. Then I sneezed.', 'I\'ve got one that sounds like the sea, and one that sounds like Teddy.'], join: 'Ooh, that\'s a good one. That\'s a REALLY good one. Swap you.' },
  sketch: { name: 'sketching the sea', icon: '🎨', season: 1, place: 'beach', act: 'write', prop: 'notebook', side: 'L', level: true, how: ['It\'s a line. That\'s the sea. It\'s mostly a line.', 'I\'ve done the waves. They came out like eyebrows.', 'Somebody asked to BUY one. I had to go and sit in a cupboard.'], join: 'Draw what you SEE. …Is that me? Is that my NOSE?' },
  leaves: { name: 'pressing leaves', icon: '🍁', season: 2, place: 'park', act: 'pat', how: ['I pressed one in a book. It was a library book. It was SOUP season.', 'Red, gold, red, brown, crisp packet. No. Not the crisp packet.', 'I\'ve got one from every tree in the park. They all say hello.'], join: 'Find me a red one. No, REDDER. Oh, look at THAT.' },
  jog: { name: 'jogging', icon: '👟', season: 2, place: 'plaza', run: true, how: ['I went twice round the fountain. I\'ve seen things. I\'ve seen my own ears.', 'I ran past a person! They were sitting down, but I ran PAST them.', 'I\'ve started smiling while I do it. People find it upsetting.'], join: 'Keep up! Or slow down! One of us has to!' },
  carols: { name: 'practising carols', icon: '🎶', season: 3, place: 'plaza', act: 'gesture', every: 3.4, sing: true, how: ['I know one line. I sing it a lot. I sing it at people.', 'I got the high note! A window opened. Somebody threw a slipper. GOOD slipper.', 'I sang the whole thing through, and the Mayor took his hat off.'], join: 'You do the low bit! Lower! That\'s a cow. Lovely!' },
  whittle: { name: 'whittling ducks', icon: '🦆', season: 3, place: 'cafe', act: 'tinker', how: ['It was going to be a duck. It\'s a spoon. It was nearly a finger.', 'That\'s a duck! Well, it\'s a potato with ambitions.', 'I left one by the pond, and a real one\'s been sitting next to it.'], join: 'Away from the thumb. AWAY from the — there. That\'s a beak!' },
  steps: { name: 'learning to dance', icon: '💃', place: 'plaza', act: 'dance', dance: true, how: ['Left foot. Other left foot. There are only two and I keep running out.', 'I did a spin! I didn\'t mean to, but I finished it!', 'I went to buy bread and I arrived SIDEWAYS. In TIME.'], join: 'And one, and two, and that\'s my foot, and four!' },
  angling: { name: 'taking up fishing', icon: '🎣', place: 'pier', act: 'fish', prop: 'rod', rot: [2.3, 0, 0], fish: true, how: ['I\'ve caught my hat. Twice. It\'s putting up less of a fight.', 'I had a bite! I said "excuse me" and it left.', 'That long! And I put him back, and he looked at me as if to say "same time tomorrow."'], join: 'Shh. SHH. You\'re breathing in fish.' },
  stars: { name: 'cloud-spotting', icon: '☁️', place: 'meadow', act: 'scan', every: 5, how: ['That one\'s a cloud. That one\'s a cloud as well. I\'m on fire today.', 'I saw a boot, a duck, and the same duck again, older.', 'I can tell what the weather\'s going to do. It\'s going to do THAT.'], join: 'What\'s that one? Don\'t say cloud. Everybody says cloud.' },
};
