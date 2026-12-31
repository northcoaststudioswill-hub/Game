// THE WORDS OUTSIDE THE TOWN (Noor). Pure words, no three.js. Who is missing stands in town/words.js, MISSED, and only there: take her back there, and these follow.
//   Every entry is one bubble: one or two very short sentences. Nobody explains a rule; if somebody complains about it, that is his business.
import { fill, MISSED } from '../town/words.js';
const say = l => l.map(fill).filter(Boolean);

// ---- THE FIRST MINUTE (GIL, cine/granny.js). On the wave, both in one bell; then the bell comes down over him and it is dark. That is all she ever says to him until the end
export const GRANNY = { lean: 'Lean.', warm: "Keep it warm. I'll call you." };

// ---- AFTER THE BOSS (GIL, cine/gift.js). Everybody has somebody, the place beside Tolly is empty. The Hermit, without his house. Four bubbles, one after the other, a button skips each
export const GIFT = { who: 'The Hermit', lines: [
  { when: 'empty', say: say(['Nearly everyone is back.', "{Who} isn't."]) },            // he looks at the empty place, then at Tolly
  { when: 'sorry', say: ['I only wanted a house.', 'Nobody said it came with a sea.'] },
  { when: 'claw', say: ['Take my old claw, for your rope.', "It's good at holding on."] },   // he ties it on: the hook
  { when: 'go', say: MISSED.who ? say(['Go and get {her}.', "I'll say sorry myself."]) : ['Go on.', "I'll stay here and be sorry."] },
] };

// ---- FINCH IN THE RIGGING. He waves a lamp from the highest mast. Shouted, so: large, short, from far off
//   far = when one comes into that part; near = when one is past its middle. Each once. help = part 1 only, when nobody has dropped after some 12 s.
//   aim = out on the open water, after the first word about the buoy: whom he is climbing for (guest 8). Whoever is through too quickly hears it on the flagship, before anything else there
export const FINCH = { name: 'Finch', parts: {
  1: { far: 'Hey! Is that a bell down there?', near: "It IS a bell! It's got legs!", help: 'Is it stuck? Stamp on it!' },
  2: { far: "Who keeps ringing? I've just hung the washing!", near: 'Every time you ring, I fall out of bed!' },
  3: { far: 'Watch the buoy! It rings when IT wants to!', near: "I've asked it to stop. It's a buoy.", aim: "The top lamp, that's me! There's NO way down!" },
  4: { far: "Don't look down! I did.", near: 'Did Bru send you? Is she cross?' },
},
  // at the top, face to face. Why he took the spoons; why he waves; then he strikes the ship's bell
  top: [["I took her spoons so she'd be cross.", "When Bru's cross, she comes to get you."], ['You came instead.', "You're shorter."], ['Somebody rings up there, at night.', 'I always wave. Just in case.'], ['Hold on tight.', "I've always wanted to do this."]],
  // on the way home, he on the rope behind: at the start, in the middle twice, when the town comes into sight
  home: ['There was a way DOWN?', 'That was my sock!', "Don't ring now! Do NOT ring!", 'I can smell bread.'] };
// at his sister's table he is one of the town: talk('finch', ...) in town/words.js, and so is what Bru says for each spoon brought home

// ---- THE RIGGING BY NIGHT. No word up there: a pale lantern, a red scarf and two blinks say it. In the night Finch is at home, so nobody shouts either: no shout() then.
//   Who sends him: Finch at the table, and Bru, who sees that he has stopped eating. town/words.js, key 'lamp'; what the two saw from the window afterwards, key 'scarf'

// EVERY CALL IS READ WITH A STRANGER'S EAR (guests 2 and 5): it is true at the very second it is heard, and what one does after it is right.
// ---- OUNCE IN THE SCALES (Kit). She weighs for the market. She sits in the topmost pan and thinks that if she gets up, everything comes down. It does not: the rope has a catch, and he has known that since the first floor. She is the only one who does not
//   calls = she feels in her seat what happens below, because it is all one rope. Each once: in = he comes into the house; light = he rides up without his bell for the first time; two, three = the next floors; near = the last stretch; then the turn, see there
export const OUNCE = { name: 'Ounce', calls: {
  in: "Hello? I'm stuck up here! Come and get me!",
  light: "That's odd. Somebody just got lighter!",
  two: 'Ooh! I felt that one in my seat!',
  three: "I'd come and help, but I'm holding something!",
  near: 'I can hear your boots! Keep coming up!',
  // THE TURN: three pans of goods hold her 18 m too high. ledge = he stands on it and she hangs far above him (not if she is down already). out1, out2, out3 = the first, second, third pan is empty, whichever it was, and she has come down six metres: she counts them, she cannot help it. If KIT's step is ever another one, change the three numbers
  ledge: 'That stuff DOWN there pulls me up! It must ALL go!',
  // clams = he has been with them for some 25 s and not one has moved
  clams: 'Clams! They only want your bell. Not you!',
  out1: "I'm falling! FALLING! Six metres, exactly!",
  out2: 'Not again! TWELVE! I felt every one!',
  out3: "Eighteen. Has it stopped? I'm not looking.",
  // THE END, only if he hesitates. off = he stands in her pan himself, bell and all, and it cannot show that it holds without anybody. call = his bell lies in there, she is out, and he does not call it back
  // down = she waits for him to get in with her for the way home and nobody has said so (not hung in yet)
  down: "Let's go home. You too, into the pan!",
  off: "Out you get! That's how it started with me!",
  call: "Your bell's getting cold in there.",
},
  //   sit = she sits very still, he comes near. bell = his bell lies in her place, she has dared to stand up. call = he calls his bell back, both hands over her eyes. still = nothing falls: it dips a finger's breadth and stays. Then a breath
  top: [
    { when: 'sit', say: ["I can't get up. It would all come down.", 'Something has to sit here.'] },
    { when: 'bell', say: ["I've weighed everything in this town.", "So that's me. One bell."] },
    { when: 'call', say: ["No, don't take it a-"] },
    { when: 'still', say: ["It's still up. All by itself.", "Don't tell anyone how long I sat there."] } ] };
// what she calls now: key of OUNCE.calls, said = [] that is kept and written on -> one line, or null if she has called it already
export function ounce(key, said) { const id = 'ounce:' + key; if (!OUNCE.calls[key] || said.includes(id)) return null; said.push(id); return OUNCE.calls[key]; }

// ---- SIGNS on the ships, painted by somebody who wanted to sleep. The first stands where the first yard is to swing: whoever reads it stamps
export const SIGNS = { 1: 'NO STAMPING ON DECK', 2: 'WE MEAN IT', 4: 'OH, GO ON THEN' };

// what he shouts now: shout(part 1..4, k 0..1 how far through that part, said = [] that is kept and written on, stuck = seconds without a drop in part 1) -> one line, or null
export function shout(part, k, said, stuck = 0) {
  const P = FINCH.parts[part]; if (!P) return null; const once = key => { const id = part + key; if (said.includes(id)) return null; said.push(id); return P[key]; };
  if (part === 4 && said.includes('3far') && !said.includes('3aim')) { said.push('3aim'); return FINCH.parts[3].aim; }
  const aim = () => P.aim && said.includes(part + 'far') ? once('aim') : null;
  if (P.help && stuck > 12 && !said.includes(part + 'help')) return once('help'); if (k > .5) { if (!said.includes(part + 'far')) said.push(part + 'far'); return once('near') || aim(); } return once('far') || aim();
}
