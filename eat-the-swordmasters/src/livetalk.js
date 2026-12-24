// What people on the shore say about today: the weather, the hour, who else is about, and what you did last. Words only. liverules.js says what day it is,
// and pick() below sees to it that nobody says the same thing twice inside ten visits.
//   rain wind fog clear   dawn day dusk night     fell clean ate let far     or somebody else's key, for when they are here as well
// A line is a string, or several. '*...*' is something that happens, '2:' is the other one, as everywhere else
export const TODAY = {
  reed: {
    rain: ['Good. Rain keeps people honest about their feet.'],
    wind: ['Lean on it. Then it has to do some of the work.', 'I nearly moved, just then. I want you to know how near it was.'],
    fog: ['I can see exactly as far as you. It is far enough.', 'Somebody is standing over there on one leg. *It is a post.* I know.'],
    clear: ['A plain day. I have nothing against them.'],
    dawn: ['You are up. So is my foot. We have both been up since four.'],
    dusk: ['My shadow has got as far as the fire. It has never been warm before.'],
    night: ['Stand still and the dark goes round you. Try it.', 'I sleep like this. Do not lean on me.'],
    clean: ['Not a scratch. I looked for something to say about it.'],
    ate: ['You have a new weight on the left. I am not asking who.'],
    far: ['You have been a long way up. It is in your knees. You have no knees. It is there anyway.'],
    cook: ['She brought soup out. She stood in the water and held the bowl. Neither of us mentioned it.'],
    puppet: ['The small one asked to hold my foot up for me. He managed an hour.'],
  },
  toad: {
    rain: ['It has started. I shall say so when I am certain.', '*A drop lands on his head. He considers it. It goes.*'],
    wind: ['It is putting its case very forcefully.'],
    fog: ['I cannot see the witness. The witness cannot see me. It has never been so fair.'],
    clear: ['There is not a cloud. I find that suspicious.'],
    dawn: ['Is it tomorrow? I had not finished with the last one.'],
    dusk: ['The sun is going down. I would have liked more notice.'],
    night: ['I am awake. *Some time passes.* No. I was wrong.'],
    fell: ['You appealed against the floor. The floor was upheld.'],
    clean: ['No marks. No evidence. No case. Very well, off you go.'],
    ate: ['Where were you? *He looks at your stomach.* I withdraw the question.'],
    let: ['You let somebody off. I have always wanted to see that done.'],
    clock: ['She says that I have been four hours over a yes. She is a wonderful clerk.'],
  },
  abbot: {
    rain: ['It is coming in through the crack. The shrimps have opened umbrellas.', 'Every drop used to be a personal remark.'],
    wind: ['Hm. Hm hm. That was not me. That was only the wind, using me.'],
    fog: ['I rang the small bell, in case anybody was lost. Eleven of them came. They live here.'],
    clear: ['Nothing hit me today. I keep looking round.'],
    dawn: ['They sing at dawn. I am woken up by my own congregation.'],
    dusk: ['The light comes in sideways and I can see all my dust. I am mostly history.'],
    night: ['If you put your ear here you can hear them all breathing. No. Lower.'],
    fell: ['I have saved you some moss. It is what I use.'],
    clean: ['Not a chip. I am so pleased. Do not lean on anything.'],
    cook: ['She patches me with dough. It has started to rise.'],
    clay: ['He would like to put a glaze on me. I had always hoped to be asked.'],
    joiner: ['He knocked on me and listened. “Sound,” he said. I have thought about it all day.'],
  },
  cook: {
    rain: ['More soup than I put in. I do not complain about free soup.', 'Get under something. Not that. That is the pot.'],
    wind: ['It is all blowing into the toad. He has had four dinners.'],
    fog: ['Follow the smell. That is what it is for.'],
    clear: ['Good drying weather. Hang yourself up.'],
    dawn: ['It is only porridge until the sun is over that rock. I do not make the rules. I do.'],
    dusk: ['You are late. You are not late. Sit down before I work it out.'],
    night: ['I put a plate over yours. I did not know if you were coming. You are never not coming.'],
    fell: ['Broth. Do not talk. You can fall down again on Thursday.'],
    clean: ['You look well. I do not trust it. Eat something.'],
    ate: ['You will not be wanting pudding, then.'],
    onion: ['I asked him to stay out of the kitchen. He took it very well. I had to go for a walk.'],
    pen: ['He wrote “Dear Cook, with reference to the turnip”. Four pages. He had seconds.'],
  },
  thread: {
    rain: ['We are sharing an umbrella.', '2:I am getting all of the side.', 'There is a side?'],
    wind: ['2:It undid us. Twice.', 'We have got her sleeve on my arm. We are leaving it until it drops.'],
    fog: ['2:I cannot see you!', 'I am holding your hand.', '2:Oh, thank goodness. Whose is this one?'],
    clear: ['We can see both of us in the water.', '2:That makes four. We are not used to it.'],
    dawn: ['She woke up first.', '2:I woke up first, and I waited.'],
    dusk: ['We go orange.', '2:I go orange. You go apricot.'],
    night: ['2:She talks in her sleep.', 'What do I say?', '2:My half.'],
    fell: ['We felt that.', '2:On the left.', 'It was on the right.'],
    clean: ['2:Nothing to sew up!', 'She is so disappointed. She had chosen the thread.'],
    puppet: ['We mended his knee. We each did a side.', '2:He goes in a circle now. He says that he can see more.'],
    clock: ['She said, you two are exactly together.', '2:It is the nicest thing anybody has said.', 'It is a bit of a worry, too.'],
  },
  puppet: {
    rain: ['I am SWELLING! It is GREAT! I am one whole inch TALLER!', '2:He will be stiff tomorrow, dear. Do not tell him.'],
    wind: ['I went UP! I went UP and nobody was HOLDING me!', '2:I was not looking, dear. I was looking. I was not helping.'],
    fog: ['Guess where I am! *He is standing in front of you with his eyes shut.*'],
    clear: ['I can see the TOP! I waved! Somebody waved BACK! It was a flag!'],
    dawn: ['I was awake for the WHOLE dawn! Some of it was behind me!'],
    dusk: ['My shadow has got STRINGS on! *He looks round, very fast.* It was GRASS!'],
    night: ['2:He is asleep, dear. Standing up, with his sword out. I have tucked the sword in.'],
    fell: ['You fell DOWN! I do that! Do you want to know the best bit? It is the FLOOR!'],
    ate: ['Is it dark in there? Could I look? Just my HEAD!'],
    let: ['There is somebody NEW! I showed them where the puddle is!'],
    clay: ['He made me a FOOT! It is a cup! I can drink out of my FOOT!'],
  },
  lamp: {
    rain: ['I hiss, if I am not careful. It is like sitting in an audience.'],
    wind: ['Would you stand there? No, there. *You keep the wind off.* Nobody has ever done that.'],
    fog: ['I am three feet across, today. It is very cosy. Come in.', 'I have been out to the end, in case. There was nobody. They were very grateful.'],
    clear: ['You can hardly see me. It is restful.'],
    dawn: ['There is a moment when it is both of us. Then I am only somebody standing on a beach.'],
    dusk: ['This is my favourite. It is just about to be my turn.'],
    night: ['Hello. I am on.'],
    fell: ['I saw you go down. I turned up a bit.'],
    moth: ['She sat next to me and neither of us went round anything. We are both exhausted.'],
    abbot: ['I read to the shrimps. I hold the book up to the crack and they do the voices.'],
    onion: ['He says I am too beautiful to look at. I turned down. That was worse.'],
  },
  moth: {
    rain: ['Listen to that. They are STILL clapping.', 'My wings have run. I am a watercolour.'],
    wind: ['I have not got any lines for this. I am simply being swept.'],
    fog: ['They have overdone the smoke. I said less smoke, and who listens?'],
    clear: ['House lights. How brutal. *She holds up one wing.*'],
    dawn: ['Nobody sees me at this hour. This is my own colour. Do not tell them.'],
    dusk: ['Curtain up. I could not have done it better, and I have tried.'],
    night: ['I do the whole thing again after dark, with nobody in it. It is a much shorter play.'],
    fell: ['You died! From here it was marvellous. You might hold the last bit.'],
    clean: ['Not even a limp? How is anybody at the back supposed to follow the story?'],
    toad: ['I gave him my best pause. He gave me one back. I am still in it.'],
    pen: ['My first review! He has marked it out of ten and signed it “yours faithfully”.'],
  },
  first: {
    rain: ['It is only coming down. It was always going to.', 'I used to sit in that chair with my mouth open, when it rained.'],
    wind: ['One of mine was afraid of this. I am holding her hand. It is this one.'],
    fog: ['It is like it was, before. I could not see what there was, so I did not want it.'],
    clear: ['There is a great deal of it. *It means the horizon.* I am leaving it there.'],
    dawn: ['I wake up hungry. Then I wake up a bit more.'],
    dusk: ['This is when I used to begin.', '*It has both hands round a cup.*'],
    night: ['They talk to me at night, now. I asked them one question. It was: what were you having?'],
    fell: ['You got up. I never fell down. It might have helped.'],
    ate: ['How are they? *You listen.* Tell them there is no hurry.'],
    puppet: ['The small one sat on my lap. He said, you have got room. I have. I do.'],
    cook: ['I washed up. All of it. There is a kind of end to a bowl, if you wash it.'],
  },
  horse: {
    rain: ['Is it a FLOOD? It is a drizzle. I have brought the raft anyway.'],
    wind: ['Something has blown over! It is a bucket. It is SAFE. You may all go back to sleep.'],
    fog: ['Stay exactly where you are and shout! No? You are not lost? No. No, of course.'],
    clear: ['I can see for miles. Nobody needs me in any of them.'],
    dawn: ['I was first up! There was a crab. The crab says that it does not count.'],
    dusk: ['I do a last round, about now. They all pretend to be asleep. It is very thoughtful.'],
    night: ['I am off duty. *Something goes plop.* I am on duty.'],
    fell: ['You fell and I was not THERE. I have complained about the stairs. They are too narrow for a horse.'],
    puppet: ['He says he will be cavalry when he is big. I said, you are cavalry now.'],
    clock: ['She told me I was on time. I said, for what? She said, for now.'],
  },
  pen: {
    rain: ['The ink has run. I wrote “I am quite well”. It now says something more honest.'],
    wind: ['There goes page four. It was the good one. It will be somebody’s, along the coast.'],
    fog: ['I have addressed one “To whom it may concern”, and put it out in it.'],
    clear: ['Fine weather. I never know what to put after that.'],
    dawn: ['The first post goes with the tide. I stay well back, so that it does not feel watched.'],
    dusk: ['One signs off, about now. “As the light is failing”, one says. It never does. It only goes round.'],
    night: ['I have been reading by the lamp. We do not speak. They turned up a little, for the small print.'],
    clean: ['An immaculate performance. There was nothing to correct. I felt quite lonely.'],
    house: ['We write to each other still. She lives there. *It is about thirty feet.* One says more.'],
    toad: ['Move two. He has asked for an extension. I have granted him the spring.'],
  },
  house: {
    rain: ['Come in. Come IN. Not on the mat, the mat is asleep.', 'I have put a pan under it. It is the lodger’s pan. It is the lodger’s ceiling.'],
    wind: ['Do not mind the creaking, that is only me getting comfortable.'],
    fog: ['I leave the light on in this. You would be surprised what comes up the path.'],
    clear: ['I have opened all my windows. I feel such a draught in my opinions.'],
    dawn: ['Breakfast is until it is gone. It was gone at six. I have started again.'],
    dusk: ['I have turned a bed down. I do not know who for. I have never once been wrong.'],
    night: ['Mind the third stair, it is telling a story.'],
    first: ['It left some, on the plate. It looked at me to see if that was right.'],
    abbot: ['I had the building round. We just stood there, side by side. It was like having a street.'],
    joiner: ['He fixed my gate, and both hinges. Then there was nothing left, and he looked so lost that I broke a chair.'],
  },
  clay: {
    rain: ['Oh, that is lovely. That is just what it wanted. *He is getting shorter.* Do not stand me in it too long.'],
    wind: ['It is drying me out on the one side. I shall be a gravy boat by supper.'],
    fog: ['Everything has gone a nice soft edge. I would leave it like that.'],
    clear: ['Too dry to work. I am having a crack in the sun. It is only a small one.'],
    dawn: ['First thing in the morning, it goes round as if it had never been anything.'],
    dusk: ['Look at the colour on that. I had it once, on a jug, and I opened the kiln and it was brown.'],
    night: ['I have the kiln going. You can hear them all ticking, in there, making up their minds.'],
    cook: ['She drinks out of the one with the crooked lip. I have seen her go and look for it.'],
    clock: ['We do not talk about upstairs. She ticks and I go round. It has turned out to be a tune.'],
  },
  clock: {
    rain: ['It has got into my works. I have gained eleven minutes. I am going to spend them.'],
    wind: ['My little hand has blown round. It is not five. Nobody is to have tea.'],
    fog: ['You cannot see the time in this. I have been saying it is ABOUT seven. About!'],
    clear: ['There is a stick over there with a shadow on it. It says that it is noon. It does not even tick.'],
    dawn: ['Listen. *You both listen.* That was it starting.'],
    dusk: ['This is the part that I used to miss. I was always getting ready for half past.'],
    night: ['I chime very softly after dark. It is more of a cough.'],
    toad: ['He asked me to stop while he thought. I did. For a whole breath.'],
    horse: ['She came at ten. I said, you are early. She said, somebody has to be. We had an hour.'],
    puppet: ['He asked if he might be the cuckoo. *There is a wooden shout.* I have not the heart. It is twenty PAST.'],
  },
  grower: {
    rain: ['*He has his face up. All of them have. There are a good many faces.*', 'There. That is all that anybody wanted.'],
    wind: ['I have staked the beans. I have staked the onion. Hold on to something, until I get round to you.'],
    fog: ['It does them good. They grow towards where they think it is.'],
    clear: ['They will want turning round. They have all got the same side to the sun. *He turns you round.*'],
    dawn: ['That was a leaf. You heard it. It does that once, and people sleep through it.'],
    dusk: ['I water at dusk. I say good night. It is in that order, or they talk.'],
    night: ['Things get on, in the dark, if you do not keep going out to see.'],
    fell: ['You have been cut right back. You will come again thicker.'],
    ate: ['You will want to bury the stone. *He looks at you.* If there was a stone.'],
    onion: ['I moved his chair a foot to the left. There is a cucumber there now. I have not told him why.'],
    first: ['It wanted something to look after. I gave it a cactus. They are very careful of each other.'],
    clay: ['Every pot he gives me has a hole in the bottom. “That was an accident,” he says. I have never had better.'],
  },
  onion: {
    rain: ['It is raining and nobody can TELL! *He is having a wonderful time.*'],
    wind: ['I have lost a coat! It is on that rock! It looks so FREE!'],
    fog: ['I cannot see anybody! You are right there and I MISS you.'],
    clear: ['There is not one thing wrong with today. *His lip goes.*'],
    dawn: ['The sun came up. It did not have to. Nobody even asked it.'],
    dusk: ['It is going! Look! It is going, and it was so GOOD!'],
    night: ['I counted eleven stars, and I thought: what about all the OTHERS?'],
    fell: ['Were you very brave? Do not tell me. Tell me.'],
    clean: ['You are all RIGHT. I had got the good handkerchief ready. It is DRY. What do I do with a dry one?'],
    lamp: ['The light came and sat with me. It turned itself down until I was the same colour as everybody.'],
    joiner: ['He made me a box for the handkerchiefs. It has got a drain in it. He THOUGHT about it.'],
    thread: ['They sewed a pocket on me, on the inside. They said that it was for later. For LATER.'],
  },
  joiner: {
    rain: ['It will swell. Leave a gap. Always leave a gap. *He looks at the gap.* I could fill that.'],
    wind: ['Nothing of mine has come down. The TIDE went out. That is not one of mine.'],
    fog: ['Measure it by hand. That is a rock. That is a rock. That is you.'],
    clear: ['The horizon is out. Not by much. Nobody has ever been to look at it.'],
    dawn: ['I was awake. I was lying there with my hands flat. Ask anybody.'],
    dusk: ['There is an hour of light in that yet. *He sits on his hands.* It is a very nice hour.'],
    night: ['They all lie down at night. Every one of them. And in the morning the beach is STILL THERE.'],
    fell: ['You came down past the fourth floor on your head. I have been up. I have put a mat.'],
    reed: ['I offered her a stool. She said, what for? I have been thinking about it ever since.'],
    clay: ['He says, leave it a bit wonky. I went back at four in the morning, and I left it AGAIN.'],
    clock: ['She says I am to down tools on the hour. She does not say which hour.'],
  },
}; // prettier-ignore
// when they have said all there is to say today and you are still there. Nobody speaks. A few for each sort of day
export const NOD = {
  rain: ['*You sit there and get wet together.*', '*You both listen to it landing on different things.*', '*You put an arm up over each of you. You have enough.*', '*A drop goes all the way down you. You both watch it.*'],
  wind: ['*You both hold on to the same bit of rope.*', '*Something blows past. Neither of you knows what it was.*', '*You face into it. It makes you both look surprised.*', '*It is too loud to talk. It is quite nice.*'],
  fog: ['*You sit where you can each see the other one’s edge.*', '*You both look at where the sea was.*', '*Somebody coughs, out there. You wait. That is all it was.*', '*It gets a little thicker. You move up.*'],
  clear: ['*You look at the sea. It is doing it again.*', '*You sit there. A gull comes, and thinks better of it.*', '*You draw something in the sand. It is improved.*', '*Neither of you has anything to add.*'],
  any: ['*You both have a think. Neither of you says what about.*', '*You find that you have been leaning on each other.*', '*You stay there for as long as you would have if there had been something to say.*'],
  dawn: ['*You watch it get light. It takes its time, and you let it.*', '*You both yawn. You have a great deal to do it with.*'],
  day: ['*You sit in the sun until it has moved off you.*', '*You count waves. You get different numbers.*'],
  dusk: ['*Your shadows have got as far as the stair without you.*', '*You sit there until it is a different colour.*'],
  night: ['*You look up. There is no need to say anything about it.*', '*You can only tell that they are there by the breathing.*'],
}; // prettier-ignore
export const EVERY = 10; // visits before anybody may say a thing again
// one of L that has not been said for longest, if that is long enough. S: what the shore remembers. Marks it as said
function fresh(S, L, seed) {
  const H = S.lv || (S.lv = {}),
    ok = L.filter(([id]) => H[id] == null || S.day - H[id] >= EVERY);
  if (!ok.length) return null;
  // the ones that have never been said go first
  const nu = ok.filter(([id]) => H[id] == null),
    M = nu.length ? nu : ok,
    q = M[Math.floor(seed * M.length) % M.length];
  H[q[0]] = S.day;
  return q[1];
}
const roll = (S, k, n) => {
  let h = (S.day * 7919 + n * 104729 + [...k].reduce((a, c) => a * 31 + c.charCodeAt(0), 7)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
  return (h >>> 0) / 4294967296;
};
const many = (l) => (Array.isArray(l) ? l : [l]);
// what k says today when there is nothing new. c: shoretalk.js context, with c.air. small: what they always used to say
export function today(c, k, small) {
  const S = c.S,
    T = TODAY[k] || {},
    M = S.lvn && S.lvn.day === S.day ? S.lvn : (S.lvn = { day: S.day, n: {} }),
    n = (M.n[k] = (M.n[k] || 0) + 1),
    air = c.air || { h: 'day', w: 'clear' },
    l = c.last || {},
    say = (key) => {
      const v = T[key];
      if (!v) return [];
      // two of them talking is one thing to say. Anything else is a line each
      const whole = v.some((q) => q.startsWith('2:'));
      return whole ? [[`${k}.${key}`, v]] : v.map((q, i) => [`${k}.${key}${i}`, many(q)]);
    };
  if (n === 1) {
    const deed = [(l.deaths || 0) > 0 && 'fell', l.end && !l.deaths && 'clean', (l.eaten || []).length && 'ate', (l.spared || []).length && 'let', (l.floor || 0) >= 3 && 'far'].filter(Boolean), // prettier-ignore
      sky = [...say(air.w), ...say(air.h)],
      rest = [
        ...deed.flatMap(say),
        ...c.home.filter((q) => q !== k).flatMap(say),
        ...small.map((q, i) => [`${k}.s${i}`, many(q)]),
      ],
      u = roll(S, k, 1);
    const q = (u < 0.62 && fresh(S, sky, roll(S, k, 2))) || fresh(S, rest, roll(S, k, 3)) || fresh(S, sky, u);
    if (q) return q;
  }
  const N = [air.w, air.h, 'any'].flatMap((w) => (NOD[w] || []).map((q, i) => [`${k}:${w}${i}`, [q]])),
    q = fresh(S, N, roll(S, k, 4 + n));
  // and if even that has been done lately, whichever of them was longest ago
  return q || N.sort((a, b) => (S.lv[a[0]] || 0) - (S.lv[b[0]] || 0))[0][1];
}

// ---------------------------------------------------------------- between them, on the right sort of day. Same shape as MOMENTS in shoretalk.js
const is =
  (...w) =>
  (c) =>
    !!c.air && w.some((q) => c.air.w === q || c.air.h === q);
export const SKYMOMENTS = [
  { id: 'l-umbrella', when: is('rain'), who: ['cook', 'toad'], lines: [['', 'She is holding a pan over the toad.'], ['cook', 'He will not move, so.'], ['toad', 'I was going to.'], ['cook', 'When?'], ['', 'The pan is quite full by the time that he answers.']] },
  { id: 'l-hat', when: is('wind'), who: ['reed', 'pen'], lines: [['', 'A letter goes past. She lifts one foot and it stops underneath.'], ['pen', 'Oh, well played.'], ['reed', 'It is from you, to me.'], ['pen', 'Then it has arrived.']] },
  { id: 'l-kite', when: is('wind'), who: ['moth', 'horse'], lines: [['', 'The moth is off the ground. She does not appear to have meant it.'], ['horse', 'HOLD ON! I am here!'], ['moth', 'Not yet, darling. *She turns a little, so that everybody can see.* Now.']] },
  { id: 'l-out', when: is('wind'), who: ['lamp', 'first'], lines: [['lamp', 'I keep going out.'], ['', 'It puts four arms round the light, with a gap at the top to see by.'], ['first', 'I ate one of these once. I did not know that it was for this.']] },
  { id: 'l-lost', when: is('fog'), who: ['horse', 'toad'], lines: [['horse', 'I have FOUND you!'], ['toad', 'I was not lost.'], ['', 'She sits down next to him.'], ['horse', 'I was. I am so glad that you were here.']] },
  { id: 'l-hum', when: is('fog'), who: ['abbot', 'lamp'], lines: [['abbot', 'You do the light. I shall do the noise.'], ['lamp', 'Who is it for?'], ['abbot', 'I never used to ask.'], ['', 'After an hour, from somewhere out beyond the rocks, somebody hums the next bit.']] },
  { id: 'l-first-light', when: is('dawn'), who: ['lamp', 'clock'], lines: [['lamp', 'When do I stop?'], ['clock', 'Now.'], ['', 'They look at each other.'], ['lamp', 'How did you know?'], ['clock', 'I did not. I just said it. Is that what everybody does?']] },
  { id: 'l-lettuce', when: is('dawn'), who: ['grower', 'first'], lines: [['', 'There is a small green thing in a pot. They are both lying down, to look at it.'], ['first', 'It was not there before.'], ['grower', 'No.'], ['first', 'And I did not eat it.'], ['grower', 'You have been very good, and so has it.']] },
  { id: 'l-shadow', when: is('dusk'), who: ['toad', 'puppet'], lines: [['puppet', 'Your shadow is on my FOOT!'], ['toad', 'Is it in the way?'], ['puppet', 'NO! It is HEAVY!']] },
  { id: 'l-sunset', when: is('dusk'), who: ['onion', 'moth'], lines: [['onion', 'It is so sad.'], ['moth', 'It is only the sun. It does it every night.'], ['onion', 'EVERY night?'], ['moth', 'To a full house. I know. I know. Budge up.']] },
  { id: 'l-bench', when: is('dusk'), who: ['joiner', 'cook'], lines: [['cook', 'Sit.'], ['joiner', 'I was only going to'], ['cook', 'Sit.'], ['', 'He sits. He runs a thumb along the bench. He made it.'], ['joiner', 'It is quite comfortable.'], ['cook', 'You might have told somebody.']] },
  { id: 'l-watch', when: is('night'), who: ['puppet', 'horse'], lines: [['puppet', 'I am the NIGHT WATCH!'], ['horse', 'So am I.'], ['puppet', 'Then who is asleep?'], ['', 'They both look round at everybody. They go and stand a bit nearer.']] },
  { id: 'l-moon', when: is('night'), who: ['first', 'moth'], lines: [['first', 'Somebody has had some of that.'], ['moth', 'It grows back.'], ['first', 'Does it?'], ['', 'It watches until morning, to see.']] },
]; // prettier-ignore

// ---------------------------------------------------------------- the room that nobody mentions
export const JAR = {
  name: 'Somebody indoors',
  text: ['“You will have to excuse the state of it,” it says. “I have not been expecting anybody for years.”', 'It is quite warm. You are in up to your middle. The rest of you has been asked to mind the shelf.'],
  opts: [
    { t: 'Have some tea', d: 'It has got two cups.', then: 'It is about a drop. You make it last. It asks if the wheel is still going round, out there. You say that it is. “I get off to sleep to it,” it says.' },
    { t: 'Ask who put the door in', d: 'It is very small.', then: '“He did. The potter. He said, there is a draught in that one, and he cut a hole in it. I had not said a word.” It wipes a cup. “I thought that I was hiding.”' },
  ],
  out: 'When you look round, the light in the door has been turned down a little, so as not to keep you.',
}; // prettier-ignore

// ---------------------------------------------------------------- what the tide brings. [what it is, what there is to say about it, whose it turns out to be, what they say]
export const BROUGHT = [
  ['A left boot', 'There is somebody living in the toe.', 'horse', 'Is there a leg with it? No? Then somebody got AWAY!'],
  ['A spoon, bent', 'Something bit it, and thought again.', 'cook', 'That is one of mine. I threw it at a gull.'],
  ['A doorknob', 'It turns. Nothing opens, that you know of.', 'joiner', 'I will just make the door to go on it.'],
  ['A very small oar', 'It is about right for a mouse with somewhere to be.', 'puppet', 'It is a sword that you can sit DOWN with!'],
  ['A lemon', 'It has come a very long way. It is not sorry.', 'first', 'One of mine ate these to make herself cry. *It is holding it with both hands.*'],
  ['A bell with string round it', 'So that it would not ring. It has been trying to.', 'clock', 'Untie it, dear. It has been waiting for the right time. *Dink.* There.'],
  ['A button, enormous', 'You would not like to meet the coat.', 'onion', 'Somebody very BIG is COLD.'],
  ['One side of an argument', 'It is on a card. It says: AND ANOTHER THING.', 'toad', 'At last. I have had the other side of that since I was a tadpole.'],
  ['A wooden duck', 'It gives you a look.', 'reed', 'It is on no legs at all. I have nothing to teach it.'],
  ['A mitten with eight thumbs', 'Somebody knew you were coming.', 'thread', 'We did that.|2:It was going to be a hat.'],
  ['A whistle with no pea', 'You blow it. Somebody a long way off sits up.', 'reed', '*She turns it over.* Not that one. But it was good of you to look.'],
  ['A picture frame', 'There is still a bit of the wall on it.', 'moth', 'Higher. There. That is me now.'],
  ['A kettle', 'It has a fish in it, who says that it is taken.', 'cook', 'Ask it if it minds the heat. No, I will ask it.'],
  ['A list', 'It says: eggs, string, apologise.', 'abbot', 'I have only the one of those left to do. *He is looking at the string.*'],
  ['A glove, holding another glove', 'You do not like to part them.', 'onion', '*He has gone. You can hear him, behind the rock.*'],
  ['A chess piece', 'The horse one. It has one eye open.', 'pen', 'At last. I have been playing with a radish.'],
  ['A mirror, face down', 'You turn it over. It is only you.', 'first', 'I had one of these. I had thought that there would be more of us.'],
  ['Somebody’s hat', 'It is still warm.', 'toad', 'Whose hat is this? *A long time goes by.* It is a good fit.'],
  ['A clockwork crab', 'It walks sideways for one minute, and has a rest.', 'clock', 'You poor thing, who has been winding you? You want doing a little at a time.'],
  ['A stone that looks like you', 'It is mostly the expression.', null, '*You put it down facing the water. It seems to prefer that.*'],
]; // prettier-ignore
// if whoever it is for is not here
export const NOBODYS = ['*Nobody here has lost one. You put it on the rock, where it can be seen from the sea.*'];

// ---------------------------------------------------------------- the tin
export const TIN = {
  name: 'A flat tin',
  desc: (n) => (n === 1 ? 'It has a handle on the side' : 'You keep things in it'),
  first: ['*It came in on the tide. What you found fits it exactly.*', '*You turn the handle, and one small note comes out.*', '*It is nearly all gaps.*'],
  some: '*You wind it. It goes along by itself for a bit, and stops, and goes on. You can nearly tell what it is.*',
  most: '*You wind it. Somebody by the fire has started to hum the rest of it, and does not know that they have.*',
  full: '*You wind it. It plays all the way through. Everybody has stopped what they were doing.*',
  full2: ['*Out past the rocks something breathes in.*', '*It is not dark enough. It does not come out for that.*'],
  heard: '*You wind it. From a long way down, something large joins in with the second part.*',
}; // prettier-ignore
export const BIG = {
  comes: ['*You wind it. It is dark, and it plays all the way through.*', '*Then the sea goes on with it, very low. It has got every note right.*', '*The far half of the bay stands up. It has lamps on. It has been under all of it, the whole time: every floor, and the shore, and you.*', '*It opens an eye. It is about the size of the fire, and it is looking at the tin.*'],
  ask: [
    ['Hold up the tin', ['*It looks at each thing, one at a time. A sock. A button. The end of a pencil. It is reading.*', '*It had dropped them. It has not got any hands.*', '*You put the tin down at the edge of the water. It does not take it. It only wanted to know that somebody had been picking them up.*']],
    ['Wave', ['*You wave with everything you have.*', '*A long way out, eight very large things come up out of the water, and wave back.*', '*You had always been told that there was nobody else your shape.*']],
  ],
  after: ['*It would like to know if this is where everybody is.*', '*You say that it is. It puts its chin on the end of the beach, very gently, and shuts the eye.*', '*In the morning it has gone. There is a dip in the sand about the size of the village. Nobody fills it in.*'],
}; // prettier-ignore

// ---------------------------------------------------------------- the light
export const LAMPHOUSE = {
  begin: ['*There are some stones on the end of the rocks. Somebody has started something.*', '*It is a good place for a light. There has never been one.*'],
  name: (i) => ['Some stones', 'Some stones, in a ring', 'The start of a stair', 'Half a tower', 'A tower with glass in it', 'A tower with a bell', 'A light that is not lit', 'The light'][i],
  want: { stones: 'It wants stones. The ones that were there in the rain: beat a master while it is raining', steps: 'It wants steps. Climb three floors in one go, and count', wall: 'It wants a wall. Clear a room at dawn without a mark on you', glass: 'It wants glass. Beat a master at night', bell: 'It wants a bell. Clear a room in the fog', oil: 'It wants oil. Let somebody go, at dusk', lit: 'It is finished. It wants lighting' },
  up: (got) => [`*${got}*`],
  ask: ['Light it', 'Not yet'],
  lit: ['*You go up. You do not fit, and you go up anyway.*', '*It catches. It goes out over the water, and round, and comes back.*', '*Everybody has come down to look. You can see all of their faces, one at a time, once a minute.*', '*Out there, somebody who had been going past turns round.*'],
  done: (n) => (n ? `It has brought in ${['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'][n]}` : 'It goes round. Whoever is out there can see where everybody is'),
}; // prettier-ignore
// who it has brought in. One comes every other time you are home, and they do not go away again
export const CALLED = [
  { name: 'A small boat with nobody in it', line: ['*It came straight in, and bumped against the steps.*', '*It seems to think that somebody here is going to need it.*'] },
  { name: 'Two people in a bath', line: ['“We saw a light,” says the one with the taps. “We thought, well, they will have towels.”', '*They have not got out yet. They have been brought towels.*'] },
  { name: 'Somebody with a ladder', line: ['“I was told that there was a hole in the sky down here,” it says. “I have come about the hole.”', '*It has looked at the moon, and written something down.*'] },
  { name: 'A choir, on a raft', line: ['*They only know the one song, and they have been singing it since April.*', '*The shrimps have sent out a very small delegation.*'] },
  { name: 'A door, floating', line: ['*It has fetched up on the rocks the right way round. It knocks.*', '“Oh, sorry,” it says, when you answer. “I was only seeing if you were in.”'] },
  { name: 'Somebody asleep', line: ['*They have drifted here in an armchair. Nobody has liked to wake them.*', '*Somebody has put a coat on them. It is damp.*'] },
  { name: 'A teacher', line: ['*She has a sword with nothing written on it. She has come to see who taught you to do it wrong like that.*', '“I would like to learn it,” she says.'] },
]; // prettier-ignore

// ---------------------------------------------------------------- what is hidden on the shore, and what it says when you look at it
export const SHELLS = { name: 'a shell', desc: 'There are five, and they are all different sizes' };
export const EASEL = {
  name: 'A picture', desc: 'Somebody has been painting the shore',
  look: ['*It is the beach. There is one more person in it than there was the last time you looked.*', '*It is the beach. It is raining in it. It was not raining when they started.*', '*It is the beach. Everybody is in it. There is a gap at the back, with a pencil mark round it.*'],
  put: 'Put yourself in', leave: 'Leave it',
}; // prettier-ignore
export const CRAB = { name: 'A crab, with washing', desc: 'It does not want to be followed' };
