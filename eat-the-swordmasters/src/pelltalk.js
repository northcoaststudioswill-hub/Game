// Every word of Pell's half. Words only, no DOM. pellplay.js puts them on the page; pellscenes.js has a picture for each name in square ones.
// Pell has seen all of this from inside a scabbard, and has not always understood what it was looking at. Nor does it always say.

// ---------------------------------------------------------------- the story, in eight parts. [picture, line]
export const PARTS = [
  {
    id: 'weather', name: 'The Weather',
    page: [
      ['in', 'You live in a scabbard.'],
      ['in', 'It is long and dark and narrow. There has always been a sword in it, and you go round the edge.'],
      ['rain', 'She talks to you through the wall, at night. It is mostly about the weather.'],
      ['knock', 'One night there were three knocks.'],
      ['knock', 'You thought that it was weather. You turned over.'],
      ['empty', 'In the morning there was a great deal of room.'],
      ['prints', 'There were wet footprints, going up the stair. So you went up it. You have only the one foot.'],
    ],
  },
  {
    id: 'excuse', name: 'Excuse Me',
    page: [
      ['meet', 'It was about your height, and wet, and it had her scarf on.'],
      ['meet', '“Excuse me,” you said. “That is my sword.”'],
      ['meet', 'It looked at the sword. It looked at you. It was holding it like a spoon.'],
      ['empty', 'You had not thought about what you would say after that.'],
    ],
  },
  {
    id: 'post', name: 'A Very Good Post',
    page: [
      ['post', 'You have been practising on a post.'],
      ['post', 'You say excuse me to it. You say it in different ways. The post has never once interrupted.'],
      ['empty', 'At night you lie in the exact middle of the floor, because now you can.'],
      ['empty', 'You do not like it there. You go and lie round the edge.'],
    ],
  },
  {
    id: 'three', name: 'Three',
    page: [
      ['stairs', 'They all say the same thing about her. She knocked.'],
      ['knock', 'Every night of your life. Three knocks, and a bit of a wait, and then a sword came in.'],
      ['knock', 'That was so that you could move over. It was you who was moving over.'],
      ['empty', 'And that night there were three knocks, and a bit of a wait.'],
      ['empty', 'You have gone back over it a good deal. It was quite a long wait.'],
    ],
  },
  {
    id: 'room', name: 'Room for One',
    page: [
      ['in', 'You have measured it.'],
      ['in', 'If the sword goes back in here, there is no room for you. There never was. You went round the edge.'],
      ['empty', 'You have put up a curtain since. You have got a chair. Nobody with a sword in the house has ever had a chair.'],
      ['stairs', 'You set out anyway. It would be odd not to, now. People have started saying good morning.'],
    ],
  },
  {
    id: 'outside', name: 'On the Outside',
    page: [
      ['top', 'It has sat down. It is holding the sword out flat, on two arms, the way that you would hold out somebody’s coat.'],
      ['top', 'Then one of its arms comes up by itself. It is not a wet sort of movement. It is old, and very tidy.'],
      ['topknock', 'It knocks on you. Three.'],
      ['topknock', 'Nobody calls for help by knocking. You have had a great many stairs to think of that on, and you had not.'],
      ['under', 'She was at the bottom of the water with a sword in her hand, and something small and hungry had hold of her.'],
      ['under', 'And she was putting it away.'],
      ['under', 'It would not go in. There was somebody asleep in there.'],
      ['top', 'So it has the sword because you turned over. And it is alive because she knocked.'],
    ],
  },
]; // prettier-ignore
// what you do about it. It is still holding it out
export const CHOICE = {
  name: 'It is still holding it out',
  line: 'It does not say anything. It never has.',
  click: ['Move over', 'Put the sword in. It is what you are for.'],
  knock: ['Say “Come in”', 'Hold the lid up, and see what it does.'],
};
export const ENDS = {
  click: {
    name: 'The Click',
    page: [
      ['clicks', 'It goes in. It goes all the way in. It clicks.'],
      ['outdoors', 'You are standing outside, on the top step, in the weather. You have never seen it from here. It is not very big.'],
      ['outdoors', 'The wet one has nothing to hold. You give it one end of the strap.'],
      ['down', 'You go down together, all night, and hit every step.'],
      ['boot', 'There is a boot at the bottom. It is all one room.'],
    ],
    after: [
      ['boot', 'You have lived in the boot for nine days.'],
      ['clicks', 'The sword is at home. You go and look at it through the window. It does not do anything.'],
      ['clicks', 'It has no idea what the weather is.'],
      ['knock1', 'On the tenth day you knock. Three, and a bit of a wait. You had never thought about what it is like out here, in the wait.'],
      ['knock1', 'Nobody says come in.'],
      ['prints', 'You let yourself in. You take it by the handle, and go and look for somebody who has not got one.'],
    ],
  },
  knock: {
    name: 'Come In',
    page: [
      ['topopen', '“Come in,” you say.'],
      ['topopen', 'You can tell that nobody has ever said it before. It stands there with its mouths open.'],
      ['clicks', 'It puts the sword in, very slowly, and you go round the edge. It clicks. It is the best sound either of you has ever heard.'],
      ['handle', 'Then you push it out again, handle first.'],
      ['handle', '“Too cramped,” you tell it. “I like it empty. But you will have to knock, you know. And then you wait. I shall have to show you.”'],
      ['prints', 'It is going to need a lot of showing. It will be down at the bottom again tomorrow, and so will you.'],
      ['meet', '“Excuse me,” you will say. “That is my sword.”'],
    ],
    after: [
      ['rain', 'It is raining.'],
      ['knock', 'There are three knocks.'],
      ['visit', '“Come in,” you say. You are already up.'],
      ['visit', 'It has her scarf on, and it has brought a cushion. It puts the sword by the door, with the others.'],
      ['visit', '“Is it raining,” you ask it, “in you?”'],
      ['visit', 'It has a look. It takes a long time. It shakes most of its heads.'],
    ],
  },
}; // prettier-ignore
export const BOTH = [
  ['window', 'You have had the window open all day.'],
  ['window', 'Somebody has left a boot outside. It has a plant in it.'],
  ['window', 'You did not put the kettle on. The kettle is on.'],
];
export const NONAME = 'An empty scabbard';

// ---------------------------------------------------------------- the seventeen, to a scabbard
// hi: the first time. again: every time after. bit: if the wet one has mostly eaten them. knock: what they remember about her, once.
// keep, back: what comes of keeping their sword, or of giving it back
export const FOLK = {
  reed: {
    hi: ['You are the outside of my student’s sword.', 'You were always very quiet. Stand up straight.'],
    again: ['You came back on the same foot. Good.', 'I have been standing on the other one, to see what you see in it.'],
    bit: 'I have been eaten since you were last here. It was very bracing.',
    down: 'Well, well. Hollow all the way down, and I could not find the edge of you.',
    knock: 'She knocked on you, you know. Every time, before she put it away. I told her that it was only a scabbard. She said yes, but somebody might be in.',
    keep: 'It is a very long sword and you are not a very long scabbard. She watches you go down the bank with some of it showing.',
    back: 'You hold it out handle first. She takes it, and looks at your foot for some time. “That is not a back foot,” she says. She shows you where one would go.',
  },
  toad: {
    hi: ['I was told to expect something damp.', 'You are dry. I shall need a moment.'],
    again: ['Ah. The exhibit.', 'I have considered you since. I have got as far as the lid.'],
    bit: 'I was in the middle of a sentence when it ate me. I should like to finish it. No. It has gone.',
    down: 'Point to the luggage.',
    knock: 'Three. I counted them. There is no rule about knocking on a scabbard, so I gave no marks. I have been meaning to make the rule.',
    keep: 'He lets go of it a little at a time. “Exhibit A,” he says, as you hop away with it.',
    back: 'He looks at the handle. He looks at you. The sun goes round the building. “No hurry,” he says at last, and you see that it was not a remark, it was a present.',
  },
  abbot: {
    hi: ['A vessel. We are fond of vessels.', 'Are you a font? You have the lid of a font.'],
    again: ['The font is back.', 'I said a few words over you last time. I hope that you did not mind. They were short words.'],
    bit: 'The other one ate me, and then stopped, and hummed. I have not known what to preach about since.',
    down: 'You rang. Did you hear it? When I hit you. It was an A.',
    knock: 'She did it in here once, in the quiet part of the service. Tock, tock, tock. I thought it was the roof. Then she waited, and I thought, it is not the roof.',
    keep: 'You carry it down the nave. It drags. Everybody turns round. Nobody apologises.',
    back: 'He takes a plate off his own back and rivets it on to yours. It takes all of one hymn. It is the long one.',
  },
  cook: {
    hi: ['Oh, you poor thing. You are EMPTY.', 'Who let you go out like that? Sit down. No, you cannot, can you?'],
    again: ['Still nothing in you! I can hear it from here!', 'I have put some by. I do not know where you would put it.'],
    bit: 'It had thirds, that wet one. It had me. I will say this for it, it finished.',
    down: 'I have never been beaten by a thing I could have kept spoons in.',
    knock: 'She would not sit down to eat until she had done it. Three little knocks. I said, who is that for, pet? She went ever so red.',
    keep: 'It is still warm, and it smells of onions, and now so will you.',
    back: 'She fills something with hot water, puts a stopper in it, and tucks it down inside you where the sword goes. You have to go and look at the wall for a bit.',
  },
  thread: {
    hi: ['There is only one of you.', 'There is only ONE of it. Is it all right?'],
    again: ['It came back by itself.', 'It always does. I could not.'],
    bit: 'It ate one of us. We were cross about it. One of us was cross. The other one was eaten.',
    down: 'We were both looking at you. How did you do that?',
    knock: 'She knocked on it. And then she waited. We never thought that the knocking was odd. It was the waiting.',
    keep: 'They each let go of half. They look at their hands, and then at each other’s.',
    back: 'They take it, two hands to the handle. “You should not go about with nobody behind you,” they say. When you look round there is nobody there. It is a very particular nobody. It stays.',
  },
  puppet: {
    hi: ['Look, dear, it is an umbrella stand.', 'It has a FACE! Hello! Do you live in there? By yourself?'],
    again: ['It is the one who lives by itself!', 'Do not stare, dear.'],
    bit: 'I got eaten! It was dark and there were lots of people and one of them knew a song!',
    down: 'Is it over? Did I do it? Did you SEE?',
    knock: 'She knocked on your house and then she WAITED! Nobody ever knocks on mine. (“You have not got a door, dear.”) I would answer it, though.',
    keep: 'He waves it goodbye. He waves for longer than you can be seen from there. You check.',
    back: 'He gives you one of his strings, the good one. “It is not tied to anybody,” he says. High up, somebody holds their breath, and does not say anything at all.',
  },
  lamp: {
    hi: ['You have a light on. Up there, in the window.', 'I did not know that anybody else did that.'],
    again: ['I saw your window from the landing.', 'I left mine on as well.'],
    bit: 'I am told that I am delicious. I was hoping for dazzling.',
    down: 'Out. Well. You can see more like this, once you have stopped minding.',
    knock: 'I saw her do it once, by this. Three knocks, and then she put her head on one side, to listen. A good many people do the knocking.',
    keep: 'It is very bright in here. You had not known about the corners.',
    back: 'They light the smallest one from the biggest one, and hang it in your window, behind the curtain. “So that somebody can see that you are in,” they say.',
  },
  moth: {
    hi: ['Are you props? You are not due until the third act.', 'Never mind. Stand there. No, there. You are blocking the lamp.'],
    again: ['My scabbard! You are EARLY!', 'I have told everybody about you. I have made some of it up.'],
    bit: 'It ate me on opening night. The notices were extraordinary.',
    down: 'And scene. Oh, you were GOOD. Where did you train?',
    knock: 'It was the best exit that I ever saw. Three cuts, a turn, and then she knocks on the scabbard. As if there were somebody in the wings.',
    keep: 'It is mostly paint. It is very good paint. She has signed it for you.',
    back: 'She takes it with both hands and holds it exactly where she held it for forty years behind a curtain. Then she puts a clean sheet on your line. “For your entrance,” she says.',
  },
  first: {
    hi: ['Something empty. Up here. Of all places.', 'I have been trying to feel like that for a hundred years. How is it done?'],
    again: ['The empty one. Sit down. You must be. No.', 'You are not, are you. Not ever.'],
    bit: 'I have been eaten myself. I had thought that it would be different, from the inside. It is only people.',
    down: 'Nine of them, and not one could tell me where to hit you.',
    knock: 'There is one in here that she taught. The one with the whistle. She says that it was the last thing that she was ever shown. She says, knock first.',
    keep: 'It gives a sort of sigh as it goes in. It is nine sighs. You move over for each of them.',
    back: 'It looks at the handle. Nobody has given it anything in a hundred years that it did not have to chew. It gets up, and pushes in the chair next to it. “That one is yours,” it says. “You need not stay in it.”',
  },
  horse: {
    hi: ['AM I IN TIME? I HEARD THERE WAS A DUEL!', 'Oh, it is you. You are small. Have they STARTED?'],
    again: ['I CAME AS SOON AS I HEARD!', 'I heard last week!'],
    bit: 'IT ATE ME BEFORE I GOT THERE!',
    down: 'I WAS ON TIME! Did you see! I was on time to that!',
    knock: 'I was late and I missed it. But I HEARD her! Three knocks! I thought it was hooves! I thought it was somebody ELSE being on time!',
    keep: 'It sticks out a yard at the top. You have to take the corners in three goes.',
    back: '“You have to go before they say go,” she tells you. “That is all that there is to it. I have never once managed it.” She shows you. She goes. She does not come back for some time.',
  },
  pen: {
    hi: ['Sir or Madam. I write to inform you that I shall now hit you.', 'I was not told that the luggage would attend in person.'],
    again: ['Further to our last.', 'I had begun a letter to you. It said, Dear Scabbard. I did not know how to go on.'],
    bit: 'I was consumed on the fourteenth. I have written to complain.',
    down: 'Received. In full. With thanks.',
    knock: 'I have it here. “She raps upon the scabbard thrice, and waits, and is not answered, and puts the sword in regardless, gently.” I never knew what to file it under.',
    keep: 'He asks you to sign for it. You make a mark. It is quite a good mark.',
    back: 'He gives you a card with an address on it. It is your address. You had not known that you had one. “Now things can be sent back to you,” he says.',
  },
  house: {
    hi: ['We do not take luggage without a guest, dear.', 'Oh. You ARE the guest. I do beg your pardon. Wipe your foot.'],
    again: ['Your usual room? I have aired it.', 'You will find that it is still quite empty. I thought that you would like that.'],
    bit: 'I have had the wet one to stay. It ate the breakfast, and the plates, and me.',
    down: 'That is the first time that anybody has got past the desk.',
    knock: 'You can always tell a guest by how they do a door, I say. She knocked on her own scabbard, and waited to be let in. I gave her the good room.',
    keep: 'It has a number on it. You will be charged for the towels.',
    back: '“You want a box room,” she says, looking into you with her head on one side. She knows somebody. It is done by the evening. There is a shelf.',
  },
  clay: {
    hi: ['Now who threw you? No, do not tell me. Look at that lip.', 'I would have gone thicker in the wall, myself.'],
    again: ['Here it is! Still not cracked!', 'I have been telling my pots about you. They are sick of it.'],
    bit: 'It licked me first. To see if I was fired.',
    down: 'Ah, now, see, that is what I like. It rings true, right the way down.',
    knock: 'She used to knock on you, and I thought, she is seeing if it is sound. That is what you do with a pot. You knock, and you listen. It was a while before I saw that she was not listening for a crack.',
    keep: 'It has still got his thumb in it, up by the handle. It is a nice thumb.',
    back: 'He goes all the way round your corners with a wet thumb. It takes him an afternoon. “There,” he says. “That is not for looks.”',
  },
  clock: {
    hi: ['You are late.', 'No. I am early. One of us is standing in the wrong minute.'],
    again: ['You are due. You were due.', 'I had you down for half past.'],
    bit: 'It ate me at a quarter to. I have been a quarter to in there ever since.',
    down: 'Time. It says so here.',
    knock: 'Three knocks, every night, at ten past. I used to set myself by them. There was one night that they came late. I have never got it back.',
    keep: 'It ticks. You will get used to that. You will not.',
    back: 'She opens the small door in her front and takes something out of the back of it. “I was keeping these,” she says. It is five minutes. You put them in a safe place.',
  },
  grower: {
    hi: ['You want planting, you do.', 'Bit of drainage in the bottom. Bit of crock. You would do lovely.'],
    again: ['Not come up yet, then?', 'Give it time. I have a fig like you.'],
    bit: 'It had me, and it had my lettuces. It could have LEFT the lettuces.',
    down: 'Down I go. That is good soil, that. I put that there.',
    knock: 'She knocked on the ground before she put a trowel in it, and all. There might be somebody, she says. And there was! There was a worm!',
    keep: 'There is a snail on it. You put the snail somewhere nice.',
    back: 'He ties you up with a bit of green twine, not tight. “So as you grow the right way,” he says. You are not growing. You do not like to tell him.',
  },
  onion: {
    hi: ['Do not mind me. I am not crying. It is the, it is just the air.', 'You have only got ONE coat? Oh. Oh no.'],
    again: ['You are back and you are still in that same thin.', 'I promised myself that I would not.'],
    bit: 'It ate all of my coats, and it got to the middle, and it cried! It cried!',
    down: 'No, no, I am fine. That was the last one. No, there is another one.',
    knock: 'She KNOCKED! Every TIME! On a little DOOR! And there was somebody IN there! I am sorry. I am so sorry. Give me a minute.',
    keep: 'It is wet. It dries. It is wet again.',
    back: 'He takes off the outside one and does it up on you, right to the top. It is much too big. “You will need it more than I do,” he says. He has eleven others. It is still true.',
  },
  joiner: {
    hi: ['Mind that step.', 'Who made you? That is a nice bit of work. That is lap jointed. That is proper.'],
    again: ['You are the one that takes them one at a time.', 'I made them for two. You are the only one who ever hits every single one.'],
    bit: 'It has been through here. It left the banister wet.',
    down: 'I will just sit on this. It is a step. It is what it is for.',
    knock: 'She did it to the stairs as well. Knocked on the bottom one, before she came up. I said, what is that for? She said, manners.',
    keep: 'It takes a little off you as it goes in. Not much. You fit better.',
    back: 'He has a look at how you go up. He does not say anything. He gets out a very small piece of wood. In the morning there is one more step in you than there was.',
  },
}; // prettier-ignore

// ---------------------------------------------------------------- the wet one. It has never said anything. Everything in quotation marks is you
export const WET = {
  meet: [
    { intro: ['“Excuse me. That is my sword.”', 'It looks round. It is wearing somebody’s scarf.'], left: ['It goes up through the ceiling. It has left a wet place where it was standing.', 'You say the rest of it to the wet place. It was quite a good speech.'] },
    { intro: ['“I have been practising on a post. The post was very good.”', 'It holds the sword up. It is still the wrong way round.'], left: ['“You are holding it like a spoon!” you tell the ceiling.', 'A long arm comes back down through the hole, and tries it the other way, and goes.'] },
    { intro: ['“Do they talk about the weather? In you?”', 'It thinks about that. Something in it goes round.', '“Never mind. Draw.”'], left: ['It stops on the way out. It puts one arm outside, and looks at it, and shows you. It is dry.', '“Thank you,” you say. It is just how she would have put it.'] },
    { intro: ['“I have worked something out, and I do not like it.”', 'It waits. It is quite good at that, for something with so many arms.'], left: ['You do not tell it what you have worked out. You sit on the step. So does it.', 'Neither of you brings it up.'] },
    { intro: ['“I have swept,” you say. “I have aired the place.”', 'It has brushed something. You are not sure what it is that it has brushed.'], left: ['You think that it nearly knocked. It had an arm up.', 'It might have been waving.'] },
  ],
  after: [
    { intro: ['“I was passing.”', 'It looks at the stair. It looks at you.', '“I was not passing.”'], left: ['It leaves you half a rice cake. The other half has been eaten very neatly.'] },
    { intro: ['“I told the post about you.”', 'It looks pleased. It is hard to say which part of it does.'], left: ['“Mind the step,” you say. It hits all of them.'] },
    { intro: ['“Hold it further back. No. With that arm.”', 'It has a go. It is worse.'], left: ['It comes back down, puts your lid straight, and goes up again.'] },
  ],
  again: ['“No, no. Take your time. I live here.”', '“Ready? You do not look ready. Neither do I.”', '“Where was I? Excuse me.”'],
  last: ['It is sitting on the top step with its back to you. There are not any more steps.', '“Excuse me,” you say.', 'It gets up. It wipes the sword on the scarf, both sides, and holds it properly.'],
  lastfell: ['It has waited for you.', '“Yes, thank you,” you say. “I only fell over.”'],
}; // prettier-ignore

// ---------------------------------------------------------------- closed doors. fx are resolved in pellrun.js
export const MEET = {
  post: { k: 'post', name: 'The post', text: ['It is your post. You left it at the bottom. It has come up nine floors, on its one foot, the same as you.', 'It has not said why.'], opts: [
    { t: 'Practise', d: 'Everything you draw is 12% harder.', fx: 'whet', then: 'It has got better. You both have. Neither of you makes a thing of it.' },
    { t: 'Tell it about it', d: 'Mend 45%.', fx: 'heal', then: 'It takes you most of an hour. When you have finished, the post is a little closer than it was.' },
  ] },
  moth0: { k: 'jelly', name: 'Somebody with a lamp, looking for a keyhole', text: ['“I have a key,” it says. “I have not got the door that goes with it. Would you mind?”'], opts: [
    { t: 'Let it try', d: 'Find something useful.', fx: 'find', then: 'It does not fit. It is very sorry, and rather ticklish. It has left something behind in there.' },
    { t: 'Say that you are out', d: 'Mend 45%.', fx: 'heal', then: '“I am out,” you say, from inside. It apologises, and closes the lid behind it very carefully.' },
  ] },
  kid0: { k: 'skit', name: 'A reedling with its hand up', text: ['“Please, are you empty all of the time,” it says, “or only on Sundays?”', 'It has put its sword behind its back, to be polite.'], opts: [
    { t: '“Only between swords.”', d: '20 more health.', fx: 'max20', then: 'It writes that down. It writes down everything you say, for eleven steps. You find that you are standing up very straight.' },
    { t: 'Let it put its own one in, for a go', d: 'A master’s blade, for four rooms.', fx: 'lend', then: 'It is far too big for a reedling. It must have found it somewhere. “You can have it until Thursday,” it says.' },
  ] },
  odds: { k: 'clam', name: 'A snapper, selling buttons', text: ['“Every one a genuine button,” it says. “That one is a tooth.”'], opts: [
    { t: 'Buy the tin', d: 'Two buttons, for later.', fx: 'button', then: 'You count them on the way up. There are two buttons, and a tooth.' },
    { t: 'Buy whatever is under the cloth', d: 'Lose 30 health. Find something rather good.', fx: 'deep', then: 'It bites you. Then it gives you your change.' },
  ] },
  boot: { k: null, name: 'A boot', text: ['It is standing on the stair by itself. There is a light on in it.', 'You have never thought about boots.'], opts: [
    { t: 'Look inside', d: 'Even odds: something rather good, or lose 25 health.', fx: 'bet', then: 'It is all one room.' },
    { t: 'Knock', d: 'Mend completely.', fx: 'full', then: 'Nobody comes. You wait anyway. It is very restful, on a step, outside of somebody’s house, with the light on.' },
  ] },
  umbrella: { k: 'brolly', name: 'Somebody else that is mostly a cover', text: ['“It is not the rain that I mind,” it says. “It is that nobody ever opens you to see how YOU are.”'], opts: [
    { t: '“How are you?”', d: 'Mend completely.', fx: 'full', then: 'It is so surprised that it goes up. You stand under it for a while. It was not even raining.' },
    { t: '“You could stay shut.”', d: '20 more health.', fx: 'max20', then: '“You could,” it says slowly. You leave it on the landing, shut, having the best afternoon of its life.' },
  ] },
  whistle: { k: null, name: 'A door, with somebody whistling on the other side', text: ['They are not very good at it. They stop when you stop.', 'There are three marks on the paint, at about the height that a knuckle would be.'], opts: [
    { t: 'Knock', d: 'Find the other half of something that you have.', fx: 'half', then: 'It opens. There is a room with nobody in it, and a mending basket, and the end of a tune.' },
    { t: 'Whistle back', d: 'Everything you draw is 12% harder.', fx: 'whet', then: 'You have a hole in the top and a hole in the side. You are extremely good at it.' },
  ] },
  prints: { k: null, name: 'A wet place on the landing', text: ['It has been sitting here. It has sat here for a long time. You can see where it kept putting the sword down.', 'There is something written in the wet, in somebody else’s hand. It says MIND THE STEP.'], opts: [
    { t: 'Mind the step', d: 'Mend completely.', fx: 'full', then: 'You mind it. You would have gone straight over it. You stand on the other side of it for a while.' },
    { t: 'Sharpen yourself on the edge', d: 'Everything you draw is 24% harder. Everything hurts you 12% more.', fx: 'whet2', then: 'It comes up very keen. There is a word gone out of the writing now. It was probably “the”.' },
  ] },
  landlord: { k: 'crock', name: 'Somebody who lives in a pot', text: ['“You are paying HOW much?” it says. “For no window?”', '“I have a window,” you say.', 'It has to sit down. It is already sitting down.'], opts: [
    { t: 'Swap for the night', d: 'Lose 20 of your most health. Find something rather good.', fx: 'trade', then: 'You have a lovely time. It has been through all of your drawers.' },
    { t: 'Show it the curtain', d: '20 more health.', fx: 'max20', then: 'It asks if it can touch it. It does it up and down. “And it is ALWAYS like that?” it says.' },
  ] },
  button: { k: 'spear', name: 'A stilt, sewing', text: ['“It is not my shirt,” it says. “It is not anybody’s shirt. I just like to see it done up.”'], opts: [
    { t: 'Hold the thread', d: 'Find the other half of something that you have.', fx: 'half', then: 'You are good at that. You are a very good shape for it. Neither of you says a word until it is finished.' },
    { t: 'Ask for a button', d: 'Two buttons, for later.', fx: 'button', then: 'It bites them off its own cuff, and gives you both.' },
  ] },
  two: { k: 'shell', name: 'Two barnacles, mid-argument', n: 2, text: ['“Tell him,” says one, “that a scabbard is for keeping a sword IN.”', '“Tell HIM,” says the other, “that it is for keeping the weather OUT.”'], opts: [
    { t: 'In', d: 'A master’s blade, for four rooms.', fx: 'lend', then: 'The first one is unbearable about it, and produces an example.' },
    { t: 'Out', d: '20 more health.', fx: 'max20', then: 'The second one simply nods. It looks up. It does look like rain.' },
  ] },
  weather: { k: 'nurse', name: 'Somebody who does the weather', text: ['“Outlook,” it says, looking into the top of you. “Dark. Roomy. Some curtain.”'], opts: [
    { t: 'Ask about tomorrow', d: 'Find something useful.', fx: 'find', then: '“You will find something,” it says. It gives you something. “There,” it says.' },
    { t: 'Ask what it was like that night', d: 'Mend completely.', fx: 'full', then: 'It looks for a long time. “Dry,” it says. “It was a dry night. Nobody could have thought that it was weather.” Then it does your lid up, right to the top, and will not take anything for it.' },
  ] },
  elder: { k: null, name: 'A very old scabbard', text: ['It is leaning in the corner. It has been leaning there since before there was a corner.', '“What have you got in you?” it says.'], opts: [
    { t: '“Nothing.”', d: '20 more health.', fx: 'max20', then: '“Good,” it says. “It took me two hundred years to get mine out.”' },
    { t: '“Me.”', d: 'Everything you draw is 12% harder.', fx: 'whet', then: 'It does not say anything for so long that you start to leave. “I never thought of that,” it says.' },
  ] },
  clerk: { k: 'bell', name: 'Lost property', text: ['“One scabbard,” it reads. “Brown. Occupied.” It looks at you over the desk. “Somebody handed you in. Red scarf. Said that she would be back for you.”'], opts: [
    { t: 'Ask when that was', d: 'Mend completely.', fx: 'full', then: '“Every night,” it says. “For years. She only ever stopped the once.” It stamps something. “You are not lost,” it says. “It says here.”' },
    { t: 'Ask what else has been handed in', d: 'Find something useful.', fx: 'find', then: 'It pushes the box across. “Nobody ever comes back for the interesting ones,” it says.' },
  ] },
}; // prettier-ignore

// ---------------------------------------------------------------- rooms where nobody is
export const QUIET = {
  pl_line: [
    'There is a line across the landing, with a sheet on it, and one very small sock.',
    'You peg yourself up by the collar. Everything drips out of you that was not you. It is mostly sand.',
  ],
  pl_box: [
    'Things that people have put down on this stair, and not come back for.',
    'You have a feel about in the bottom, and something has a feel back.',
  ],
  pl_basket: [
    'A needle, a thimble, and thread the colour of nearly everything.',
    'You have always been good at having things put through you.',
  ],
};
export const WAY = { 1: ['It has been through here', 'Wet all the way up. Everybody is a little chewed'], 0: ['Nobody has been through here yet', 'They were expecting somebody wetter. Your first draw is still already'] }; // prettier-ignore
export const FLOORNAME = ['The Reed Flats', 'The Shell Abbey', 'The Thread Weir', 'The Lantern Deep', 'The Top of the Stair'];
export const LANDING = [
  'There is one more floor. You can hear somebody up there, walking up and down on eight feet.',
  'You put your lid straight. You take it off, and look at it, and put it back on.',
];
export const FELL = [
  'You lie there for a while and look at the ceiling. You are a very good shape for lying down.',
  'Somebody has stood you up again, outside of the same door. They have put your lid on. It is a little bit damp.',
  'You fell over. You are one foot and a hat. It would be odd if you never did.',
];
export const FELLAT = { gold: 'Mostly gold ones. {guard} as it lands, and not as it glints.', red: 'Mostly red ones. Red will not go in. {dash}, and come down somewhere else.', early: 'You were open too soon, and shut again by the time that it got there. Wait for it.' }; // prettier-ignore
export const HOMEFROM = {
  won: ['Down is the same stair. You hit all of it.', 'You put the light on. You had left it on.'],
  fell: [
    'You come home in the end the way that you usually do, which is down, and by every step.',
    'Nothing is broken. You check for things in the lining.',
  ],
  left: ['You thought that you had left something on. You had. It was the light.'],
};

// ---------------------------------------------------------------- inside
export const CAMP = {
  title: 'At Home',
  up: ['Go up', 'It cannot have gone far. It is not very fast on stairs.'],
  on: ['Go on up', 'You left your place. It is where you left it.'],
  basket: ['The mending basket', 'What you do to yourself of an evening. It lasts.'],
  rack: ['The rack', 'Everything that has ever been in here.'],
  post: ['The post', 'It is outside. It does not mind.'],
  window: ['The window', 'The weather, and what you remember.'],
  out: ['Go out', 'The shore is just there. The other one lives on it.'],
  nothing: 'You have one hook, and nothing on it. Catch something first.',
  poor: 'There is one button down the back of most things. Keep looking.',
};
export const WEATHER = ['It is raining. In here. Not much.', 'It is dry. You keep putting your arm out to check. You have not got an arm. You keep putting it out.', 'There is a bit of blue, up by the collar.', 'It is the sort of evening when somebody would have said something about it.', 'Fog, as far up as the window. You leave the light on, for ships.', 'It is one of those days when it cannot make its mind up. Neither can you.', 'It has stopped. You had not noticed that it was still going.', 'Wind. You whistle. You do not mean to, it is the shape of you.', 'It is a very good drying day. Everything that you own is dry. You wash it anyway.', 'Nothing at all. It goes all the way up.', 'Thunder, but a long way off, and somebody else’s.', 'It is warm. Somebody has left the lid open. It was you.']; // prettier-ignore
export const LODGERS = { none: 'It is very tidy. You could hear a button drop. You have.', kept: 'There are {n} swords in the hall, and you have to go round the edge.', back: 'Somebody has been. There is a cup. It is not one of yours.', both: 'There is a sword in the hall, and a cup on the table. You are not sure which of them you like better.' }; // prettier-ignore

// ---------------------------------------------------------------- the first minute. As few words as there can be
export const LESSON = [
  { id: 'move', t: 'Hop' },
  { id: 'catch', t: 'Gold: open wide, as it lands' },
  { id: 'draw', t: 'You have it. Let it out' },
  { id: 'still', t: 'Again. This time, hold it, and wait for the light' },
  { id: 'click', t: 'They are still open. Click' },
  { id: 'hop', t: 'Red will not go in. Hop over it' },
];
export const HINT = {
  lash: 'Empty? Tap. They always answer the strap',
  knock: 'Nothing in you, and nothing to do up? Knock',
  first: 'Cut as it glints, and it never lands',
  clean: 'Click a moment after a cut, and it is cleaner',
  kept: 'Empty, hold it: a sword that you kept comes out',
  spit: 'Click with a blade in you, and it goes a long way',
  more: 'Catch another, and there is another cut in it',
  raise: 'Its sword is up. Let it come to you',
  undo: 'It has lost its balance. Get close, and have the thing off it',
}; // prettier-ignore
export const TIP = {
  atk: 'Draw',
  guard: 'Catch',
  dash: 'Hop',
  tech: 'Click',
  spit: 'Spit',
  knock: 'Knock',
  lash: 'Strap',
  undo: 'Undo',
};
