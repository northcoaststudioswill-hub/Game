/** Everything said, read or shouted on the roofs, and the courses run over them. at: [house, x, z] in the house's own frame. */
export const PLATES = [
  { at: [0, 0, -7.6], name: 'Rookery Row', hint: 'One is over your own bed.', text: '<b>No. 1. ROOKERY ROW.</b> Start here. If you can’t start here, go back to bed.<br><br>Under it, scratched with a nail: <i>“She did it in eleven minutes. I said nine. — A.”</i>' },
  { at: [1, 0.2, -5.6], name: 'Gearwright Hall', hint: 'One is warm in winter, between chimneys.', text: '<b>No. 2. THE HALL CHIMNEYS.</b> Stand here for as long as it takes to stop shaking. Everyone does. It isn’t in the book.<br><br>There’s a ledge at hand height worn quite smooth, on both sides, by people not mentioning it.' },
  { at: [3, 1.6, -6.4], name: 'The Slack Spring', hint: 'One is where the singing comes up.', text: '<b>No. 3. OVER THE TAVERN.</b> Do not stop to listen. <i>(You will stop to listen.)</i><br><br>Tonight it’s the one about the locksmith’s daughter. Somebody has forgotten the third verse again, and somebody else is being kind about it.' },
  { at: [4, 0.4, -5.8], name: 'Weller House', hint: 'One can hear two people not speaking.', text: '<b>No. 4. WELLER HOUSE.</b> Two skylights. Two people. One wall. Letters for either go down the correct chimney.<br><br><i>“Tried the wrong one, once. Accidentally. Twice. No good. — A.”</i>' },
  { at: [7, 3.0, -8.2], name: 'Hall of Records', hint: 'One is behind the dome, where nobody files.', text: '<b>No. 5. BEHIND THE DOME.</b> The only place in the city from which you can’t see the Heartwell.<br><br>You turn it. It takes a while to catch. For the length of that while there’s no ticking at all, only weather, and then it starts, and you hadn’t noticed how you were standing.' },
  { at: [8, 2.7, -7.4], name: 'Lantern House', hint: 'One is by the glass room on the north side.', text: '<b>No. 6. THE LANTERN.</b> At night you can see which windows are still up. The round used to be sorted from here, by that.<br><br><i>“It’s the ones with the light on who want a letter. It’s the ones with the light off who need it.”</i>' },
  { belfry: true, name: 'The Watch House', hint: 'One is under a bell, and you’ll have to be quick.', text: '<b>No. 7. TOP.</b> That’s all it says.<br><br>You can see everything. You can see where you were born and where you slept last night, and the canal, and the stools with their little queue. From here it’s all about the size of a parcel. You could nearly carry it.' },
  { at: [30, 1.5, -5.2], name: 'The leads', hint: 'One is on the back roofs, behind Gearwright Hall.', text: '<b>No. 8. THE LEADS.</b> Somebody has kept a garden up here in paint tins, not lately. There’s one stalk left with a bean on it.<br><br><i>“For whoever’s next. It’s only a bean. But you’ll have come a long way.”</i>' },
  { at: [22, 0.8, -4.4], name: 'Canal row', hint: 'One is as far west as the roofs go.', text: '<b>No. 9. LAST CALL.</b> Turn round. Do it again the other way.<br><br>And under that, in the hand you know better than your own: <i>“They’ll tell you it was quicker by the street. It was. We never did it because it was quick.”</i>' },
];

export const LINES = {
  skylight: [
    'Somebody opens it, looks at you, and points at the stairs. Four flights, two cats, and you’re in the street.',
    '“Oh, it’s the post,” says somebody, and moves a chair. You go down through the smell of other people’s soup.',
    'A child lets you in, and doesn’t tell anybody. You go down past a coat stand and out at the front, quite respectably.',
    'Nobody comes. It isn’t latched. There’s a table laid for one, all the way down, and then the street.',
  ],
  bird: [
    'A Post pigeon is sitting on the wall by Sundial House, with its letter still on. Number nine. It went out in the spring.',
    'It looks at you, and thinks, and goes up a storey. There’s a ladder.',
    'Out on the plank, now. It’s in no hurry. It hasn’t been in one since April.',
    'The rooks’ nest, on top of your own roof. It’s run out of places. So have you.',
  ],
  letter: '<p>“If you’re reading this, number nine came back, and I owe him an apology.</p><p>You’ll have wondered why I always walked. I didn’t, always. I did the round over the tops for nineteen years. We all did, before the streets had lamps. There’s ladders. There’s a line or two. It was the most enormous fun, and then there was the knee, and I found I couldn’t talk about it.</p><p>There are nine brass plates up there, one at each place a runner stopped for breath. They want winding. Nobody’s wound them since me.</p><p>I meant to show you. I kept meaning to. It’s a daft thing to be shy of.</p><p>Hold on with both hands. — Anselm.”</p>',
  all: '<p>Nine plates, and all of them going. They aren’t in time with each other. From the ridge, if the wind’s right, you can hear them pass it along: Rookery, chimneys, tavern, dome, and out to the canal and back.</p><p>It does nothing. It winds nobody. It’s about as loud as a watch in a coat.</p><p>In the morning there’s a queue of people in the plaza looking up, with their heads on one side.</p>',
  race: {
    ask: ['No I wasn’t. All right, I was. You can get from your ladder to the Watch House roof without touching the ground. I’ve timed it. Only I’d nobody to beat.', 'I’ve found a longer one. From the south row right round to Clockmaker Court. I’ve been practising. I fell off twice. Don’t tell anyone it was twice.', 'All right. The big one. Lantern House to the Exchange. If you win this I’ll say so in public.'],
    no: 'Your knees, is it? It’s all right. It comes to everyone.',
    won: ['You didn’t even look down! You’re supposed to look down! Again. Not now. I’m going to be sick, and then again.', 'How do you do the corner? You just sort of… go. I stop and think and then you’re past.', 'Fine. FINE. ILSE IS FASTER THAN ME. There. The whole plaza heard. Teach me the corner.'],
    lost: ['I won! I was going to say best of three but actually I’d like it to be best of one.', 'You’re faster on the flat. I’ve watched you. It’s ladders where you go all thoughtful.', 'Nobody’s ever going to believe me. You’ll have to tell them. You’ll have to put it in writing.'],
  },
  youth: ['Did you see that? I can do that. Watch. Watch!', 'Do it again! Do it with one hand!'],
  any: ['There’s someone on the roof. Is that the Post?', 'Mind yourself up there!', 'You’ve a front door, you know. We all have.', 'Is that allowed? I’m only asking. I’d like it to be.'],
  brann: 'That gutter’s older than me and in worse repair. Left foot. Your other left.', ione: 'I hung that bracket. It’ll take you. It won’t take two of you.', fen: 'I’ve one bed free and I’m not saving it. Come down.', odile: 'Break a slate and you’ve bought it.', perrin: 'Friend! I can do you a very good price on a rope!', lunet: 'Your hem’s down. I can see it from here.', hollis: 'It’s in the records! The runners’ way! Page — I’ll find the page!', ulric: 'Forty-one feet. I’ve measured it. I’d rather not say what for.', vesna: 'I haven’t seen you. I’m looking right at you and I haven’t seen you.', rosamund: 'Mind the third rung on mine. It’s been the third rung for years.', dmitri: 'I used to do that! No, I didn’t. I used to watch it.', kesh: 'Anselm went up that way, before the knee. I’d set my watch by the swearing.', bastien: 'You’ve missed a door! It was that big one with the handle!', quill: 'I counted how high it is and I wish I hadn’t.', tamsin: 'That’s MY way! I found that!', casimir: 'I do hope that’s insured. …You, I mean. Not the roof.', penwick: 'Oh! Goodness. I thought you were a chimney.', corra: 'Warmer up there, isn’t it. By the flues. I know a good one.',
};
export const FELL = {
  any: ['Don’t move. Move. Can you move?', 'You came off the ROOF.', 'Is anything loose? Shake your head. No, don’t.'],
  fen: 'Sit. Follow my finger. You came off a roof, so I’ll thank you to do as you’re told.', brann: 'That’s a bent pin at most. Walk it off. Not up there.', tamsin: 'That was the best one yet!', vesna: 'Now I’ve seen you.', perrin: 'Friend! I had an awning! You could have asked!', kesh: 'Anselm did that, the once. He sat up and said “Second class”, and after that he walked.', dmitri: 'Seven out of ten. You didn’t point your toes.', quill: 'One, two, three, you’re all right, four, five, you’re all right.',
};

export const CAPERS = {
  shadow: {
    start: 'Penwick is at the south stalls, loading casks on to a barrow and looking over both shoulders. There’s a drainpipe behind you.',
    saw: 'Penwick has stopped, in the middle of the plaza, with one hand on a cask as if it were a dog. “Good evening,” he says. “I was only. They’re for the. Good evening.”',
    seen: '<p>He stays there until you’ve gone. In the morning there’s a new padlock on Copperleaf’s cellar.</p>',
    lost: 'He’s turned a corner, and there isn’t anyone there. A barrow wheel squeaks somewhere, and stops.', late: 'The light in Copperleaf goes out. Whatever there was to hear, you’ve missed it.',
    inside: 'He’s wheeled it in at Copperleaf, and shut the door. There’s a warm chimney up there with nobody’s fire under it.',
    heard: '<p>The flue’s warm, and it carries. A page turns. Somebody clears their throat.</p><p>“‘Chapter nine,’” says Auberon Penwick, a long way down, in quite a different voice from the one he uses outside. “‘In which it is still raining.’ …I know. I know, my dear. But I think it’s going to pick up.”</p><p>He reads for a long time. Nobody answers, and he leaves room, at the end of each page, for somebody to.</p><p>Under it all, very slow, there’s something ticking.</p>',
  },
  beacons: {
    start: 'The first of the old roof lamps is on Lantern House. The rungs on the Watch House wall will take you up. The third one’s loose.',
    lit: ['It takes, and spits, and takes. Down in the street a door opens.', 'Two. Somebody’s pointing you out to somebody else’s child.', 'Three. You can see the other two from here. They look like they know each other.'],
    fell: 'You land on your feet and most of a knee. The flame ducks, and thinks about it.',
    all: '<p>Four lights, on four roofs, where there haven’t been any since before the streets had lamps.</p><p>You can’t read by them. They don’t reach the ground. But all round the plaza, at every window, people are holding up children and saying <i>there, look, and there</i>, and for as long as it takes to count to four nobody’s looking at the needle.</p><p>Rosamund stands in the empty street with her hands in her pockets, and salutes, and pretends that she was scratching.</p>',
    some: '<p>The flame goes out between one roof and the next, with a small apologetic noise.</p><p>It’s not all of them. It’s more than there were. “I’ll have the rest tomorrow,” says Rosamund, in the voice of someone who’ll be asking you to do it.</p>',
    none: '<p>It goes out before you’ve got there. You stand on the slates holding a warm lantern with nothing in it.</p><p>“Well,” says Rosamund, when you’ve climbed down. “That’s how we lost the first ones.”</p>',
  },
  notice: {
    start: 'Vesna is oiling the wheel of the cart. She’s being extremely thorough. Go over the tops.',
    told: '<p>“Oh,” says Corra. “Is it today?”</p><p>They’ve a blanket, a kettle, and a view. It takes the two of you a minute and a half to put all of it on the other side of a chimney.</p><p>When the ladder knocks on the gutter there’s nothing there but pigeons. Vesna’s head comes over the edge. She looks at the pigeons. She looks at the chimney, and at the steam coming from behind it.</p><p>“Nobody here,” she calls down. “I’ll write that nobody was here.” And then, more quietly: “It’s a good kettle, that. I’d keep the lid on.”</p>',
    late: '<p>The ladder’s already against the gutter. Vesna is at the top of it, reading the paper aloud, in a voice like somebody carrying something heavy down a stair.</p><p>Corra folds the blanket in four. They look for somewhere to put it.</p><p>“You came up over the roofs,” they say to you. “Somebody came up over the roofs.” They seem to feel that it’s worth having.</p>',
  },
  clock: {
    start: 'The wind has got into everything. Lantern House, then across behind the dome, and stay low when it blows.',
    struck: '<p>It gives all at once. You’d been leaning on it with your whole weight, and then there’s nothing to lean on, and then there’s a chimney, thank goodness.</p><p>The hand drops to the hour. Under your boots something enormous clears its throat.</p><p><b>It strikes.</b> It strikes all the hours it’s owed, one after another, out over the snow, and shutters go back all round the plaza, and people stand there in blankets, counting, and lose count, and don’t seem to mind.</p>',
    stuck: '<p>You can’t feel your hands. You can see them. They’re doing what they’re told, but slowly, like somebody else’s.</p><p>You climb down while they still work. Behind you, over the plaza, it stays at twenty to.</p>',
  },
};

/** how: 0 on foot, 1 a leap, 2 up a ledge, 3 a ladder, 5 a line. pace: Tamsin's time over what the course takes at a steady run. */
export const COURSES = [
  { to: 'the Watch House roof', by: [[16, -10]], pace: 2.05, legs: [[23.6, 5.4, 3, 'rookery'], [22, 5, 0], [21.6, 3.5, 0], [21.7, -3.7, 0], [21, -5, 0], [16, -10, 0], [16, -12, 2], [13, -15, 0], [12.1, -16.6, 0], [10.2, -18.5, 1], [9, -20, 0], [8, -20.6, 0]] },
  { to: 'Clockmaker Court', by: [[-12, 21]], pace: 1.95, legs: [[-3.2, 34.8, 3, 'south-row'], [-3, 33, 0], [-4, 32, 0], [-4, 31, 0], [-7, 28, 0], [-7, 27.5, 0], [-8, 25, 1], [-11, 22, 0], [-11.5, 20.1, 0], [-13, 16, 1], [-14, 16, 0], [-15, 15, 0], [-15, 13, 0], [-16, 12, 0], [-17, 9, 2], [-21, 9, 0], [-23, 7, 0], [-23.7, 5.7, 0], [-24.1, -5.5, 0], [-23.6, -6.4, 0]] },
  { to: 'the Exchange row', by: [[-23.9, 0], [-7, 20]], pace: 1.75, legs: [[-5.7, -24, 3, 'lantern'], [-6, -23, 0], [-6, -21, 0], [-7, -19, 0], [-8, -19, 0], [-10, -17, 0], [-12, -16, 2], [-12, -15, 0], [-16, -11, 0], [-16.1, -10.8, 0], [-18, -9, 1], [-22, -6.6, 0], [-24.1, -5.4, 0], [-23.6, 6.8, 0], [-23, 8, 0], [-20, 11, 0], [-18.7, 11.7, 0], [-17, 13, 1], [-15, 14, 0], [-12, 17, 0], [-10, 17, 2], [-7, 20, 0], [5, 20, 5, 'answers'], [5, 21, 0], [6, 22, 0], [6, 24, 0], [7, 25, 0], [7.4, 26.4, 0], [6, 29, 2], [6, 32, 0], [4, 34, 0], [3.8, 34.4, 0], [4, 36, 1], [3, 36.8, 0]] },
];
