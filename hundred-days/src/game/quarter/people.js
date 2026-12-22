/**
 * The six people of the Low Water one gets to know (there are sixty-one). The same shape as cast.js, which takes them
 * in; the bodies and clothes are cast here, by hand, through the same system as the plaza's.
 *
 * What they have in common: they have lived for forty-one years on what the plaza breathes out. They wind a quarter
 * turn at a time, they waste nothing, and when somebody is short they say so out loud. They find the plaza odd.
 */
import { randomCitizen } from '../../character/dna.js';

export const LOW_CAST = {
  marrow: {
    id: 'c200017', name: 'Marrow Tench', home: 'The Tollhouse',
    want: 'For the bridge to stay down when nobody’s holding it.', fear: 'That they’ll be thanked, and it’ll go up again.',
    ties: ['jory', 'kesh', 'vesna'],
    meet: 'Tench. I keep the lock. You’ll be the Post. We had one of you, once. He used to stand on your side and hold things up so we could see they’d come.',
    greet: [
      'Mind the edge.', 'Mind the edge. It’s been there longer than you have.',
      'You’ve got people your side writing lists, I hear. We tried a list. We used the back of it for eels.|Bridge wants greasing. It’s had forty-one years to think about it.',
      'I go down and look at it, first thing. The bridge. It’s still down. I give it a kick.|You people walk as if somebody’s going to charge you for the ground.',
      'I’ve started leaving the bar up. Jory asked what it was for. I couldn’t think.|There’s ice on the lower gate. It’s pretty. It’ll have my fingers.',
      'They tell me I’m to be thanked. Tell them they can come and lean on a beam. That’s thanks.|Tide’s poor. Everything’s poor. We’re used to poor. You lot look terrible.',
    ],
    doing: ['Greasing the pinion. If I don’t, I hear about it. From the pinion.', 'Watching the level. It doesn’t do anything. That’s what I’m watching for.', 'Counting boats. Two. Still two.'],
    heart: ['We hear it, this side. At night, when yours have stopped talking.', 'It’s slower. We noticed in the spring. We’d have said, but there was a canal in the way.', 'We used to have two handles on that crank. North side. Did they tell you? No.', 'My mother turned that. With her own hands. And then walked home over a bridge.'],
    of: { jory: 'Jory’s never been over. Eleven years old, and can see it from the bed. I used to say “tomorrow”. You can only say that so many times.', kesh: 'Dunmore called the turn. We could hear it from here, right across the water, and we’d pull on the lock beams in time. For years after. They never knew.', vesna: 'That sergeant kept the key polished. I saw it. You don’t polish a thing you mean to forget about.' },
    gone: { jory: 'The top window’s dark. I look up anyway.', kesh: 'I heard. We stopped the lock for an hour. It’s all we’ve got to stop.', vesna: 'Who’s got the key now? No. Don’t tell me. Tell me nobody.' },
    news: [
      ['policy:list', 'Seventeen names, and none of them this side of the water. I wasn’t offended. I was only counting.'],
      ['policy:shares', 'The same for everyone. How many’s everyone? …I’m only asking. It’s been a different number before.'],
      ['policy:need', 'So your Mender decides who’s worst. Here you say it yourself. It’s quicker, and nobody’s had to go to college.'],
      ['low:book', 'Sixty-one names in a ledger. Your clerk came over and did it by hand. They asked how everybody spelled it. They were here till dark.'],
      ['low:apart', 'I hear we’re to be left alone. We’ve had that. It’s not as nice as it sounds.'],
      ['low:asking', 'Your lot are asking out loud now? In the street? I’d have paid to see their faces. I’d have paid more to see ours.'],
      ['engine:low', 'Every lamp, all the way down the quay. I went out to put them out. For economy. And then I just walked up and down.'],
      ['engine:heart', 'It’s our tide in your Heartwell. I like that. I’m going to be unbearable about that.'],
      ['turned', 'I had the north handle. Mum’s handle. It’s got a notch in, for her ring.'],
    ],
    bye: 'Mind the edge.|Off you go. It’s down. You can just walk.|Shut nothing behind you.',
    again: 'Still here. So’s the lock.|You’ve dripped on my gate.',
    friend: ['I’ve cut you a key to the tollhouse. It doesn’t do anything. The door’s never been locked. It’s so you’ve got one.', 'You’re Post. All right. But you’re our Post.'],
    stories: [
      'I was nineteen. They said, “It’s for a week, Tench, while people calm down.” So I wound it up myself. I was proud of how smooth it went. That was a Tuesday.',
      'The first year, people came and shouted across. The second year they waved. After that there were only children, throwing stones to see if they’d reach. Then somebody planted a tree.',
      'You know what I did with forty-one years? I kept it greased. Every pin. In case somebody your side ever asked. If it had stuck, that morning, I’d have lain down in the road.',
    ],
    pledge: ['There’s two handles on the north side that are ours. I’ll take the left. Tell them it’s taken.', 'I’ve lifted one thing for your side already. I was told a week. Let me see how this goes.'],
    last: { to: 'vesna', ask: 'It’s for your sergeant. It’s a receipt. For one bridge.', reply: '“Received in good order, one bridge. Late.” And a tick. …I’m going to put it in the frame where the order was.' },
    vigil: 'Never stood this side of it before. Not at night. It looks bigger from home.',
  },
  jory: {
    id: 'c200291', name: 'Jory Tench', home: 'The Tollhouse',
    want: 'To touch the Heartwell. Once. With a glove on, if they mind.', fear: 'That it’s only big from far away.',
    ties: ['marrow', 'bastien', 'quill'],
    meet: 'You’re her! You’re the scarf! I’ve got you in my book, I’ve got every day you came down that street. You never look up. You came and you turned round and you never once looked up.',
    greet: [
      'You looked up!', 'You looked up!',
      'I did the light with a soup ladle and a bit of mirror. It took nine mornings. You’re very heavy sleepers.|Is it true you’ve got a shop that’s only hats?',
      'I’ve been over eleven times. I go to the end of the bridge and I go one step, and I come back, and I go again.|Somebody waved at me today and I looked behind me.',
      'Bastien says he’s the fastest person there is. He’s the fastest person on his side.|I can do your walk. Look. You go like you’re late but you don’t want anybody to know.',
      'I’m not using the lamp any more. If I want you I can just come and get you. It’s much better and I miss it.|I wrote “same as yesterday” in the book. It’s the best thing I’ve ever written.',
    ],
    doing: ['Signalling. There’s nobody to signal to now everybody’s allowed. It’s just good exercise.', 'Drawing the plaza, from underneath. I didn’t know it had an underneath.', 'Being a lookout. For what? That’s what I’m looking out for.'],
    heart: ['I thought it was the sea. All my life. I thought there was a sea, just behind your houses.', 'It’s got slower since I was seven. I’ve got it written down. I thought it was me getting faster.', 'You can’t see it from my window any more, at night. You can see where it is, because people are standing round it.', 'I don’t mind it being little. I thought I would. I just want to stand next to it.'],
    of: { marrow: 'Marrow’s my gran, but you mustn’t say so, it makes them feel old. They’re sixty. They ARE old.', bastien: 'Bastien Rook wanted to know what’s past the last lamp. It’s us! It’s me! They were so pleased. Then they said, “But what’s past you?”', quill: 'Quill’s got three hundred things written down and I’ve got four hundred and nine. We swapped. We’ve both got seven hundred now.' },
    gone: { marrow: 'I’ve got the keys. I grease it like they said. I talk to it like they said not to.', bastien: 'I put Bastien in the book. I put “fastest”. I didn’t put which side.', quill: 'I’m doing the counting on this side. For Quill. Somebody said there were more cobbles than anyone’s got numbers.' },
    news: [
      ['story:jory', 'I touched it. It was warm. It went THUD, right up my arm, and I thought, oh, it’s you. It was you all along.'],
      ['policy:list', 'I looked for me on the list. Then I looked for anybody. Then I looked for the canal.'],
      ['names:said', 'All the clocks are going. I can’t sleep. It’s wonderful.'],
      ['engine:low', 'I can read in bed. READ. In BED.'],
      ['turned', 'I was on the same handle as Gran and I looked down and there were other people’s hands all the way along.'],
    ],
    bye: 'Look up! …Just practising.|Bye! I’ll see you! I mean it, I’ll actually see you!|Four hundred and ten.',
    again: 'You again! That’s a page.|I saw you coming. I always see you coming.',
    friend: ['I did a map of you. It’s just the street with a line on it, going up and down. It’s got worn through.', 'When I’m old I’m going to say I knew the Post.'],
    stories: [
      'You had a different scarf once. Four years ago. It was only for a week. I worried about it.',
      'I had a game where I’d guess what was in the parcel by how you carried it. There was one you held like it was asleep.',
      'There was a day you came right to the end and stood there with a letter, looking at the bridge. You looked at the letter. You put it back in the bag. I did the lamp. I did it and did it. It was too sunny. You couldn’t have seen.',
    ],
    pledge: ['Do I get to be NEXT to it? Do I get to be next to it and PUSH?', 'I’ve got to see it’s real first. Then I’ll push it.'],
    last: { to: 'bastien', ask: 'It’s for Bastien. It’s a stone. I threw it at your side when I was six and it didn’t get there. I’d like it to get there.', reply: 'It’s a stone! It says “DELIVERED”. …I used to throw them back. Did you know that? I used to stand there and throw them back.' },
    vigil: 'It’s not the sea. I’m glad it’s not the sea. You can’t stand round the sea.',
  },
  nettle: {
    id: 'c200443', name: 'Nettle Achterby', home: 'Eel House',
    want: 'To feed somebody who isn’t hungry.', fear: 'The bottom of the pot.',
    ties: ['dob', 'perrin', 'osric'],
    meet: 'Sit. No, eat first, then sit, then tell me who you are. It’s eel. It’s always eel. I call it something different on Thursdays.',
    greet: [
      'Eel.', 'Eel.',
      'You’ve all been to see the bridge and nobody’s been to see the soup. I’m not hurt.|That Mender of yours came over and asked what I put in it. I said, “What’ve you got?”',
      'Two bowls, one spoon. You go first. It’s how you find out about people.|Somebody left a coin on the counter. I ran after them with it.',
      'I’ve watered it. I’ve told everyone I’ve watered it. It’s only cheating if you’re quiet.|You’re thin. You’re all thin. How are you thin, with a plaza?',
      'There’s a pot on. There’ll be a pot on.|I scraped the bottom this morning. You know what’s down there? The best bit. Forty-one years and nobody told me.',
    ],
    doing: ['Stirring. If you stop it thinks.', 'Making three fish into nineteen dinners. It’s mostly confidence.', 'Shouting prices. There aren’t any. I just like it to sound like a market.'],
    heart: ['It keeps the pot warm, what comes down the pipe. What you’d call the leavings. I call it Tuesday.', 'Less in the pipe. I’ve moved the pot closer.', 'I put my hand on the pipe of a morning. Like you would with a child.', 'If it goes out, we’ll burn chairs. We’ve talked about which chairs.'],
    of: { dob: 'Dob Farrow brings me what the water brings them. Half of it’s fish. I don’t ask about the other half. I cook it separately.', perrin: 'Your Perrin Fallow offered me a price for the pot. I offered them a bowl. They sat there an hour. They never once said “friend”.', osric: 'Osric Thole’s deaf as a boot from the hammers. So he shouts, and I shout. Everyone thinks we’re courting. We shout about that as well.' },
    gone: { dob: 'Nobody’s fishing. I go down and look at the line. It’s got one of their buttons on it, for luck.', perrin: 'I kept Perrin’s bowl. It’s only a bowl.', osric: 'It’s so quiet, I burned the soup listening.' },
    news: [
      ['policy:shares', 'Same for everyone. Yes, and then you look who hasn’t touched theirs, and you ask them why. Did nobody tell you about the second half?'],
      ['policy:need', 'Someone limped over here yesterday, for soup. I said, you needn’t limp. There’s no charge for the good leg.'],
      ['low:asking', 'They’re doing the asking, your side! I went over to watch. This great tall man in a waistcoat says, “I am rather short today.” And everybody just… passed it along. I had to come home and sit down.'],
      ['soup:yes', 'They said it was hot! All of them! Do you know how long it’s been since anybody up on the lane had it hot?'],
      ['engine:heart', 'It’s all gone up the pipe to the plaza, has it? Well. We gave you the eels as well. You’ll be wanting the recipe.'],
      ['turned', 'I brought the pot. I thought, there’ll be two hundred people, somebody ought to bring a pot.'],
    ],
    bye: 'Take the bread.|Come back hungry. Come back anyway.|Bowl! …Ta.',
    again: 'Seconds? That’s what I like to see.|You’ve got room. I can tell by how you’re standing.',
    friend: ['That’s your bowl, there, the one with the chip. I’ve told people.', 'You never say “no, you have it”. You just have it, and say thank you. You’d be surprised how rare that is.'],
    stories: [
      'When I was small there was an argument every night about who’d have the last bit. Everyone saying “no, you”. We lost more dinners to manners than we ever did to rats.',
      'So my gran got up on the table and said: from now on, if you’re short, say “I’m short”. Out loud. And if you’re not, shut up and pass it. That’s the whole of our law. It’s painted over the arch. You’ll have thought it was about fish.',
      'I’ve never told anyone this. I say “I’m not short” every night. It hasn’t been true since the spring.',
    ],
    pledge: ['Me? I’ve been stirring for forty years, what d’you think these are? Put me on.', 'On an empty stomach? With strangers? Bring them to supper first.'],
    last: { to: 'perrin', ask: 'It’s for that Perrin. It’s the recipe. Tell them it’s not to be sold.', reply: '“One eel. Everyone you know.” That’s… that’s the entire recipe. That’s completely unsaleable. …I’m going to need a bigger table.' },
    vigil: 'Hold this. It’s only soup. I thought, if I’ve got a pot in my hands I shan’t cry. Well. That’s that theory.',
  },
  osric: {
    id: 'c200618', name: 'Osric Thole', home: 'Thole’s Lofts',
    want: 'One more pour, and somebody to hear it ring.', fear: 'That the engine never stopped. That everybody only stopped believing it.',
    ties: ['nettle', 'ione', 'brann'],
    meet: 'WHAT? Oh. The Post. SPEAK UP. No, don’t, I can read lips. I only say that so people come closer. Thole. If it’s metal and it’s this side of the water, it’s my fault.',
    greet: [
      'EH?', 'EH?',
      'Your third ring. Who cast the bosses? Lumpy. LUMPY. I can see it from here.|I’ve one good heat a week. Then I sit and look at the furnace. It’s like having a dog.',
      'I hear with my feet, mostly. You’ve got a loose nail. Left boot.|That Brann’s been over. He stood in front of the wheel for an hour. He didn’t say anything and I didn’t hear it. Best conversation I’ve had in years.',
      'We’re melting door-knockers. Nobody’s knocking. They just come in.|Coke’s down to the floor. I’ve swept it twice. There’s a good heat in the sweepings.',
      'I’ve cleaned the moulds. There’s nothing to put in them. They look very fine.|STAND THERE. Feel that? That’s your Heartwell. In the flagstones. I’ve been able to feel it since I was nine. Nobody ever asked how I knew when to eat.',
    ],
    doing: ['SKIMMING. You take off what isn’t metal, and what’s left is less than you’d hoped. There’s a lesson in that. I’ve never liked it.', 'Listening to the wheel. With my hand.', 'Mending a hinge. It’s for the bridge. It’s going to WEAR now. Isn’t that something?'],
    heart: ['That’s a two-ton beat, that. Through sixty yards of canal.', 'It’s hunting. When a flywheel’s got too little on it, it hunts. Fast, slow. Feel?', 'I’d put my shoulder to it if I could find where.', 'I still get it. In the flags. You’ve got to take your boots off.'],
    of: { nettle: 'Nettle Achterby has got the only voice I can hear. I’ve never told them. They’d stop shouting.', ione: 'Ione Gearing hung a bell of mine. The year before the bridge. Flat, they told me. IT WAS NOT FLAT. It was thick.', brann: 'That lad Hale had. Brann. Hands like a surgeon and a face like a dropped pie. They should have let him talk.' },
    gone: { nettle: 'It’s gone quiet. I hadn’t known it was quiet, all this time. I thought that was just what I could hear.', ione: 'I’d poured it for Ione. It’s still in the sand.', brann: 'He left his spanner on my bench. I’ve not moved it.' },
    news: [
      ['engine:low', 'She TURNS! Forty years I’ve been telling people she was finished. I’ve never been so pleased to be a fool.'],
      ['engine:heart', 'I can feel both of them now. Yours, and ours. In the flags. They’re not quite in step. Give them time.'],
      ['truth:any', 'Hale took the clutch out? I MADE that clutch. I made two! What do you think’s been holding my door open?'],
      ['story:pour', 'D’you hear it? I don’t. I put my hand on it. It’s not flat.'],
      ['turned', 'I told them, the big gear wants an oiling every nine turns. They listened. I didn’t hear them listening, but I saw it.'],
    ],
    bye: 'WHAT? Oh. Goodbye.|Mind the hot one.|See to that nail.',
    again: 'DID YOU SAY SOMETHING?|You’re back. I felt you on the steps.',
    friend: ['I’ll tell you something. I heard your name the first time.', 'If I pour again I’ll put you on it. Not big. On the lip, where it rings.'],
    stories: [
      'The tide wheel. My grandfather’s. It ran forty years and it lit this whole quay. Then the bridge went up and there was no more grease, and no more chain, and one winter there was a noise. I’m told there was a noise.',
      'I said she was finished. I was twenty-six and I wanted to go to bed. Everybody took my word for it. I’ve looked at her every day since and never once gone and put my hand on her.',
      'I’m not deaf. Not all the way. I found that if I said “WHAT?”, people thought about it, and said something better.',
    ],
    pledge: ['I CAST HALF OF IT. Course I’ll push.', 'WHAT? …I heard you. I want to know who’s setting the rhythm. I’ve been let down before.'],
    last: { to: 'ione', ask: 'For Ione Gearing. It’s one word. It’s been forty-one years. I’ve decided to be gracious.', reply: '“FLAT.” They’ve written “flat”. They’ve underlined it. …Oh, you magnificent old goat. It was, though. It was only a bit flat.' },
    vigil: 'Take your boots off. Go on. Nobody’s looking. …There. That’s what I’ve had all my life. That’s it, there, coming up through the stones.',
  },
  mina: {
    id: 'c200831', name: 'Mina Sexton', home: 'The Chapel of All Hours',
    want: 'For someone from over there to say the names first.', fear: 'That when they’re gone there’ll be nobody who knows whose clock is whose.',
    ties: ['casimir', 'marrow', 'dob'],
    meet: 'Come in out of the noise. There isn’t any? No. That’s what I mean. I’m Mina Sexton. I look after the hours. We’ve nineteen of them, and they’re all the same one.',
    greet: [
      'Ten past four.', 'Ten past four.',
      'It’s ten past four. It’s always ten past four, here. The big one goes; that’s only so people can catch the ferry. There’s no ferry.|I dust them on Mondays. I start with the baker.',
      'A tall gentleman came as far as the bridge and stood there. He had very good gloves. I knew who he was. He’s got his father’s way of not coming in.|I’ve been asked what they died of. I say, politeness.',
      'Somebody’s left flowers. From your side. No card. I should like to have a word with whoever it was, about water.|I’ve been teaching Jory which is which. They’re very quick. They ask what everybody liked for breakfast.',
      'I’ve nearly come round to stopping, you know. It’s only a change of hour.|I leave the door open. Someone comes in most days, now, and sits. They always ask what time it is.',
    ],
    doing: ['Dusting the Pellows. There were three of them. They’re together.', 'Winding the big one. Somebody has to be right.', 'Resting. I do it in the vestry, so as not to set an example.'],
    heart: ['We could always hear it from up here. It used to be a comfort, and then for a long time it wasn’t.', 'It’s uneven. I don’t mind uneven. It makes one listen.', 'I say good night to it. After the nineteen. I thought I’d never do that.', 'I’ve a hook ready. For a twentieth. I didn’t like to say so. It’s quite a big hook.'],
    of: { casimir: 'He was nine. I know that. I’ve had to tell myself, quite firmly, on a number of occasions. He was nine.', marrow: 'Tench raised it, and Tench has never forgiven Tench. I’ve told them. I’ve a whole wall of people who’d tell them, if they could.', dob: 'Dob brings me clock hands. Out of the canal. I don’t ask how so many hands got into a canal.' },
    gone: { casimir: 'He did come in, you know. In the end, they all come in.', marrow: 'I’ve put up a clock. It’s set to the minute the bridge came down. Tench would hate it.', dob: 'There’s a pair of hands on my step. They’ll have been the last ones Dob found. I haven’t the clock for them.' },
    news: [
      ['names:said', 'He stood there and he did all nineteen. Without a paper. And he got the Pellows in the right order. …Do you know, I’d forgotten what it sounds like in here, with everybody talking.'],
      ['names:sent', 'It’s a good letter. He spelled them all right. I should have liked him to bring it. But I’ve got it in the drawer with the winding key, and I don’t keep much in there.'],
      ['policy:list', 'They’ve a line on it, I’m told. We’ve been on the other side of a line. You get used to the view.'],
      ['low:book', 'Your Mr Voss asked if he might put the nineteen in as well. As absent. I said, “Late.” They wrote “Late”.'],
      ['kesh:rest+stopped:kesh', 'Kesh Dunmore came over once, by boat, the first winter. With a clock under each arm. Never told anyone. I’ll put up another hook.'],
      ['turned', 'I couldn’t push. So I stood where the baker would have stood. It felt as if it wanted somebody there.'],
    ],
    bye: 'Go carefully. It’s ten past four.|Pull the door to. Not shut.|Mind how you spend it.',
    again: 'You’ve only just gone. Or it’s only just now. It’s hard to tell, in here.|Yes, dear?',
    friend: ['I’ve put your birthday on the wall, behind the big one. It’s nice to have one that hasn’t happened.', 'You don’t lower your voice when you come in. Thank you. They weren’t quiet people.'],
    stories: [
      'My husband went over to see about a loaf. That’s all. There’d been a rumour the stools were closing, and he said, “I’ll just see.” He took his hat. They sent the hat back.',
      'Nineteen, they’ll have told you. A sad accident. Did anybody say whose? They were ours. All nineteen. We’d come from furthest off, so we were at the back, and everybody was so very polite, and the back moved up.',
      'I stopped them all at ten past four. It wasn’t grief. I was so angry I wanted something to be broken that I’d broken. Forty-one years I’ve been meaning to start them again. I think I’ve been waiting to be asked.',
    ],
    pledge: ['I’ll bring nineteen. You’ll have to imagine them, but I think you’ll find it’s easier to turn.', 'Not with him, dear. Not yet. Ask me when somebody’s said something.'],
    last: { to: 'casimir', ask: 'For the gentleman with the gloves. It’s only the time.', reply: 'It says, “Eleven minutes past four.” …I see. Yes. I see. Would you — might I ask you to look at that wall for a moment, courier? The wall behind you.' },
    vigil: 'I’ve left the door open and all of them ticking. If it’s a long night they’ll be company for each other.',
  },
  dob: {
    id: 'c201104', name: 'Dob Farrow',
    want: 'A cargo that’s expected at the other end.', fear: 'Finding something with their own name on it.',
    ties: ['mina', 'corra', 'nettle'],
    meet: 'Afternoon. If you’ve lost it, I’ve got it. If I haven’t got it, it’s still coming. Everything comes down here in the end. Dob. That’s my boat. That’s also my house, my shop and my cat.',
    greet: [
      'Morning.', 'Morning.',
      'You’d not believe what you people throw away. I found a whole birthday.|I had a parcel float down once. Label washed off. I’ve kept it dry since. You never know.',
      'Had a customer. An actual one. They looked at a boot for a long time and then they said, “That’s mine.” I said, “I know.”|Water’s dropping. You can see the old bridge stones. Somebody’s carved “BACK SOON”.',
      'There’s less coming down. You’re all hanging on to things. Good. Bad for business. Good.|I’ve taken to putting things back. Row up at night and leave them on the step. A glove. A spoon. It’s a kind of delivery, if you squint.',
      'I’ve got the boat ready. I don’t know what for. You like to have the boat ready.|Last night there was a paper lantern came down, still lit. I let it by. It looked as if it knew.',
    ],
    doing: ['Sorting. That pile’s treasure. That pile’s treasure that smells.', 'Fishing for a hat. I saw it go under. It had character.', 'Nothing. It’s a skilled trade, on water.'],
    heart: ['There’s a warm patch, under the canal, where the pipe goes. Fish sleep in it. Don’t tell Nettle.', 'Warm patch is smaller. The fish are very polite about it.', 'I tie up over it, at night. You can feel it through the hull. Like a cat with a bad chest.', 'If it goes out it’ll freeze over, and I’ll be able to walk. I’ve never walked anywhere.'],
    of: { mina: 'Mina Sexton buys clock hands off me. Pays in haircuts. Look at it! Look at the back!', corra: 'Corra Brindle and I had a talk about corners. I’ve got an outside one, they’ve got an inside one. We agreed it’s the draught that makes a corner.', nettle: 'I bring Nettle fish. They give me soup. It’s the same fish. I’m not sure who’s winning.' },
    gone: { mina: 'I found the other hand. The long one, for the Pellow boy’s clock. I’d been looking for that nine years. …I’ve put it on the step.', corra: 'I left an oil tin by the crates. Somebody told me that was the custom.', nettle: 'I go down of a morning and there’s no shouting. I shout a bit. It isn’t the same from this end.' },
    news: [
      ['found:yes', 'You’ve got an eye. Most people look at mud and see mud.'],
      ['cargo:yes', 'Did you see her go down in that lock? Like a duchess getting into a bath. I haven’t had her through since I was a lad.'],
      ['policy:list', 'I’m not on a list. I’m not on a map. I had a look once. It’s blue there. It says “water”.'],
      ['corra:cart', 'They tell me your Corra went off on a cart. I’d have come up in the boat, if there’d been any way up.'],
      ['engine:low', 'All them lights in the water. I had to stop rowing. I felt I was treading on them.'],
      ['turned', 'I got a handle! Next to a lord! He asked me what I did. I said, “Retrieval.” He said, “Of what?” I said, “What’ve you lost?” He went ever so quiet.'],
    ],
    bye: 'Mind the plank.|If it floats, I’ll see it.|Bring her back in one piece. The boat. I say that to everyone.',
    again: 'You again. You’ll be wanting the other boot.|Tide brought you back, did it?',
    friend: ['There’s a hook on the cabin wall that’s yours. There’s nothing on it. It’s for whatever you lose.', 'I’ve never charged you. You noticed? I noticed.'],
    stories: [
      'My dad had the cargo run. Coal down, bells up. The day they shut the bridge they shut the cut as well, and there he was with eleven bells for somewhere he couldn’t go. He used to ring them, Sundays. All eleven. It was awful.',
      'I found a letter, once. In a bottle. It said “IS ANYBODY THERE”. In crayon. I wrote “YES” and threw it back in. It’s the current, though. It only goes the one way.',
      'I’m fifty years old and I’ve only ever been downstream of things. Now there’s a bridge I could go up and see where they start. I get as far as the lock. I say I’m checking the ropes.',
    ],
    pledge: ['Is it like rowing? You all face the same way and shut up? I can do that.', 'I’m not really a joiner. I’m more of a… what do you call it when it drifts past?'],
    last: { to: 'corra', ask: 'It’s for Corra Brindle. I found it nine years ago. Same name on it. I didn’t like to say, in case it was a bad memory.', reply: 'It’s our old door plate. “Brindle.” It’s been in the river. They’ve polished it. …Nine years, Dob’s had that. They could have sold that.' },
    vigil: 'I came up on foot. All the way. It’s only the one hill, isn’t it? You’d think somebody’d have said.',
  },
};
export const LOW_KEYS = Object.keys(LOW_CAST);

/** What people on the plaza have to say once it is down: added to their `news` in cast.js. */
export const LOW_NEWS = {
  kesh: [['bridge:down', 'You let it down. I called the turn to them, you know. Sixteen people on eight handles, and four of the sixteen were from over there. I used to say “Low Water, pull,” and you’d feel it.'], ['names:said', 'He said them out loud? Vantreuil did? …I took two of those clocks across myself, in a rowing boat, in the dark. I never told Fen. Fen would say I might have caught cold.']],
  casimir: [['bridge:down', 'I gather the bridge is down. The order was my father’s. “Until tempers cool.” I have it here. I’ve been looking for the page where it says whose.'], ['names:said', 'I was offered tea. I had just… and I was offered tea. I have been to a great many receptions, courier. I’d never been received.']],
  brann: [['bridge:down', 'There’s a wheel over there the size of a house. A tide wheel. Nobody told me. I’d have moved.']],
  ione: [['bridge:down', 'There’s somebody over the water says my bell isn’t flat. We had a lovely row about it. I’ve not had a row like that since I was sixty.']],
  perrin: [['bridge:down', 'A whole market, friend. Over there. No prices. NONE. I had to hold on to a post.']],
  odile: [['bridge:down', 'They came to my stall from over there and asked how much. I said, “How much have you got?” They told me. The truth. I didn’t know where to look.']],
  vesna: [['bridge:down', 'The hook’s empty where that key was. There’s a clean patch. I keep going to dust it.']],
  quill: [['bridge:down', 'There are sixty-one more people. I’ve had to start a new page. Nobody said there were going to be more people. I thought it only went the other way.']],
  bastien: [['bridge:down', 'It’s not fog! It’s PEOPLE! There’s a whole other bit! I’ve been standing at the wrong lamp!']],
  tamsin: [['bridge:down', 'It’s nineteen more doors. I’ve done them. One’s a boat. You have to knock on the side.']],
  corra: [['bridge:down', 'I went over. Nobody asked what I was doing there. Somebody asked was I short. I said no, and they looked at me, and they said, “Are you sure?”']],
  hollis: [['bridge:down', 'I’ve got the whole history of the city in eleven volumes, and it has the word “canal” in it twice. TWICE. Once was a drowning. I’ve gone over there with a pencil. I may not come back.']],
  ulric: [['low:book', 'Sixty-one. I have written them in. The total is now correct, and considerably worse. I haven’t slept so well in years.']],
  fen: [['bridge:down', 'I looked at eleven of them. They ought to be flat on their backs. A quarter turn a day! You know what it is? They sit down before they’re tired. They just sit down. I wrote it on my hand.']],
};

/** Days on that side of the water. Groups are places in quarter/index.js. */
export const LOW_SCHEDULES = {
  marrow: [[0, 'home'], [5.8, 'stand:lockgear:work'], [11.6, 'social:fishquay'], [13, 'stand:lockgear:work'], [16.4, 'stand:mooring:idle'], [18.2, 'social:bridgefoot'], [21.4, 'home']],
  jory: [[0, 'home'], [6.6, 'wander'], [8.8, 'social:bridgefoot'], [10.4, 'wander'], [12.8, 'social:fishquay'], [14.4, 'wander'], [17.2, 'social:washlane'], [20.6, 'home']],
  nettle: [[0, 'home'], [5.6, 'stand:eelstall:idle'], [10.6, 'stand:soupstall:work'], [14, 'stand:eelstall:idle'], [17.2, 'social:fishquay'], [20.6, 'home']],
  osric: [[0, 'home'], [6.2, 'stand:furnace:work'], [10, 'stand:anvil:work'], [12.4, 'seat:quayseat'], [13.2, 'stand:furnace:work'], [16.2, 'stand:engine:repair'], [18.4, 'social:fishquay'], [22, 'home']],
  mina: [[0, 'home'], [7, 'stand:clockbench:repair'], [10, 'seat:laneseat'], [12, 'stand:washtub:work'], [13.4, 'stand:clockbench:repair'], [16, 'seat:laneseat'], [17, 'social:washlane'], [18.8, 'home']],
  dob: [[0, 'seat:dobseat'], [6.4, 'wander'], [9.2, 'stand:findstall:idle'], [13, 'wander'], [14.6, 'stand:findstall:idle'], [18, 'social:fishquay'], [21, 'seat:dobseat']],
};

/* ------------------------------------------------------------------ bodies */

const g = (type, color, trim, more = {}) => ({ type, color, trim, ...more }), hat = (style, color, trim) => g('hat', color, trim, { style }), BRASS = '#c9a45c', STEEL = '#a7adb3';
/** Oilskin, rope, sacking and salvage: tar and mustard, verdigris and rust. Nobody bought any of it this century. */
const LOOKS = {
  marrow: { arch: 'worker', body: { height: 1.8, build: 0.86, shoulders: 1.2, hips: 1.08, belly: 0.3, figure: 0.7, arms: 1.05, hands: 1.16, posture: 0.1 }, persona: { confidence: 0.85, vigor: 0.5, anxiety: 0.1, discipline: 0.8, grace: 0.25, age: 0.72 }, // a big tarred coat, sleeves shoved up, a keeper's cap
    outfit: [g('shirt', '#b9ad92', '#7d745f', { sleeve: 'rolled', collar: 'band', fit: 'loose', pattern: 'stripe', alt: '#5a6a68' }), g('trousers', '#4a4a42', '#33332d', { fit: 'wide', patches: 'yes', alt: '#7a6a44' }), g('jacket', '#2f3532', '#c79a3c', { cut: 'coat', worn: 'open', stuff: 'polish', cuffs: 'deep', buttons: BRASS, patches: 'yes', alt: '#54604f', alt2: '#6d5a3a' }), g('boots', '#26221d', '#6b5a3a', { height: 'knee', cuff: 'yes' }), g('belt', '#5a4426', BRASS, { keys: 'yes', wide: 'yes' }), hat('cap', '#2f3532', '#c79a3c')] },
  jory: { arch: 'youth', body: { height: 1.44, build: 0.08, shoulders: 0.88, hips: 0.92, figure: 0.4, head: 1.12, posture: 0.2 }, persona: { confidence: 0.6, vigor: 0.95, anxiety: 0.3, discipline: 0.2, grace: 0.5, age: 0.04 }, // somebody else's oilskin, cut down, and a telescope strap
    outfit: [g('shirt', '#8a9a8c', '#5f6e62', { collar: 'open', pattern: 'band', alt: '#d3c49a' }), g('trousers', '#5d5342', '#3f382c', { fit: 'shorts', cuffs: 'yes', patches: 'yes', alt: '#7d4a34' }), g('jacket', '#c79332', '#7a5518', { cut: 'coat', worn: 'open', stuff: 'polish', patches: 'yes', alt: '#8a7a3c', alt2: '#4f6b5e', buttons: '#efe6d2' }), g('stockings', '#5a6a68', '#c79332', { pattern: 'band', alt: '#c7b88e' }), g('boots', '#3a3228', '#7a6238', { height: 'calf', slouch: 'yes' }), g('sash', '#6d4a2a', BRASS, { style: 'baldric' })] },
  nettle: { arch: 'merchant', body: { height: 1.62, build: 0.74, shoulders: 0.98, hips: 1.18, belly: 0.75, figure: 0.92, arms: 1.0, hands: 1.05, posture: 0.2, legs: 0.95 }, persona: { confidence: 0.9, vigor: 0.8, anxiety: 0.15, discipline: 0.4, grace: 0.4, age: 0.55 }, // kerchief, sleeves up, a sacking apron over a rust skirt
    outfit: [g('shirt', '#cdbd98', '#9a8a66', { sleeve: 'rolled', collar: 'low', puff: 'yes' }), g('waistcoat', '#4c6b5e', '#2f463c', { cut: 'bodice', stuff: 'felt', pattern: 'check', alt: '#3a5449' }), g('skirt', '#8a4a30', '#5d2f1e', { length: 'calf', cut: 'full', tiers: 'yes' }), g('apron', '#b8a77e', '#7d6f4c', { length: 'calf', stuff: 'linen' }), g('stockings', '#54604f', '#c79332', { pattern: 'band', alt: '#8a4a30' }), g('boots', '#3a2c22', '#6b5038', { height: 'ankle' }), g('wraps', '#cdbd98', '#8a7a58'), hat('kerchief', '#c79332', '#8a4a30')] },
  osric: { arch: 'worker', body: { height: 1.7, build: 0.95, shoulders: 1.22, hips: 1.0, belly: 0.55, figure: 0.08, arms: 1.06, hands: 1.22, posture: -0.4 }, persona: { confidence: 0.7, vigor: 0.45, anxiety: 0.1, discipline: 0.5, grace: 0.1, age: 0.8 }, // bare arms, a scorched leather apron to the shin, goggles pushed up
    outfit: [g('shirt', '#7a4a36', '#54301f', { sleeve: 'short', collar: 'open', fit: 'loose' }), g('trousers', '#3a3632', '#282522', { fit: 'loose', cuffs: 'yes' }), g('apron', '#4a3222', '#2c1d13', { length: 'calf', stuff: 'leather' }), g('boots', '#2a2420', '#8a7a5c', { height: 'ankle', toecap: 'yes' }), g('belt', '#3a2a1e', STEEL, { tools: 'yes', wide: 'yes' }), g('gloves', '#6b4a2c', '#3f2b1a', { gauntlet: 'yes' })] },
  mina: { arch: 'elder', body: { height: 1.64, build: 0.16, shoulders: 0.88, hips: 0.98, figure: 0.85, posture: -0.55, legs: 0.97, hands: 0.98 }, persona: { confidence: 0.6, vigor: 0.2, anxiety: 0.05, discipline: 0.75, grace: 0.85, age: 0.95 }, // verger's black gone green with washing, a lace shawl, one key
    outfit: [g('shirt', '#d9d3c0', '#a8a088', { collar: 'ruff' }), g('robe', '#33403b', '#8a8f6d', { cut: 'open' }), g('skirt', '#2c3733', '#6d7359', { length: 'ankle', cut: 'straight' }), g('cape', '#b9b9a2', '#e2dcc6', { style: 'shawl', stuff: 'knit' }), g('boots', '#26221f', '#5a5044', { height: 'shoe' }), g('belt', '#5a4a34', BRASS, { keys: 'yes' }), g('cane', '#4a3a2a', BRASS)] },
  dob: { arch: 'outcast', body: { height: 1.86, build: 0.12, shoulders: 1.02, hips: 0.94, figure: 0.15, posture: -0.5, legs: 1.05, arms: 1.05 }, persona: { confidence: 0.4, vigor: 0.3, anxiety: 0.2, discipline: 0.1, grace: 0.5, age: 0.5 }, // everything he ever fished out, worn at once
    outfit: [g('shirt', '#8fa09a', '#5d6e68', { collar: 'band', fit: 'loose', pattern: 'stripe', alt: '#d3c9ae' }), g('trousers', '#6d5d42', '#4a3f2d', { fit: 'loose', patches: 'yes', alt: '#48606d' }), g('waistcoat', '#7d3a34', '#c9a45c', { cut: 'double' }), g('cape', '#4a5650', '#7d8a72', { style: 'poncho', ragged: 'yes', patches: 'yes', alt: '#8a6a3c' }), g('boots', '#3f372c', '#7d6a48', { height: 'knee', slouch: 'yes' }), g('scarf', '#b0803a', '#6d4e22', { style: 'wrap' }), hat('brimmed', '#3f4a44', '#b0803a')] },
};
/** Everyone's body, clothes and hours: { key, dna, arch, sched, home }. */
export function lowRoster() {
  return LOW_KEYS.map((key, i) => {
    const P = LOW_CAST[key], L = LOOKS[key], dna = randomCitizen(+P.id.slice(1), L.arch); dna.name = P.name;
    Object.assign(dna.body, L.body); Object.assign(dna.persona, L.persona);
    const worn = dna.outfit.filter((o) => o.type === 'hat' || o.type === 'glasses'); dna.outfit = [...L.outfit, ...worn.filter((w) => !L.outfit.some((o) => o.type === w.type))];
    dna.condition.wear = 0.55; dna.finish.gloss = 0.35; return { key, dna, arch: L.arch, home: P.home, seed: 3100 + i * 37 };
  });
}
