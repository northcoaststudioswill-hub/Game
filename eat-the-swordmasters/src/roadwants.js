// What the people along the coast ask you for, once they live on the shore, and what it leads to. Same shape as wants.js, which adds these.
const been = (c) => c.ended && ((c.led.road || {}).n || 0) > 0;
export const ROADWANTS = [
  {
    id: 'overboard', lv: 2, who: 'horse', open: 'wear:rosette',
    t: 'Knock four of them off the edge, along the coast, in one journey', key: 'feat_overboard', n: 4,
    can: been,
    ask: [
      'There is a lot of edge out there. I have never seen anybody use it.',
      'If you knock one of them off, I could go in after it.',
      'Four. Then I would have to go in four times. *She is trying not to look as if she has planned this.*',
    ],
    after: ['Four of them! Were they all right?', 'They could SWIM?', '*She takes a moment.*', 'Well. I was ready. That is what this is for.'],
  },
  {
    id: 'meet', lv: 2, who: 'horse', open: 'shore:flag',
    t: 'Parry somebody who is charging straight at you, three times in one fight', key: 'most_met_gallop', n: 3,
    can: been,
    ask: [
      'Everybody gets out of the way when I arrive. It is very polite.',
      'I should like it, once, if somebody stood there.',
      'Three times. So I know that it was on purpose.',
    ],
    after: ['You stood there.', 'I arrived, and there was somebody THERE.', '*She has gone to look for something to wave.*'],
  },
  {
    id: 'volley', lv: 2, who: 'pen', open: 'wear:quill',
    t: 'Keep one letter going for four answers', key: 'most_volley', n: 4,
    can: been,
    ask: [
      'My best was eleven. He put a little spin on the ninth, the rogue.',
      'I do not expect eleven of you. I should call four a correspondence.',
      'You may use your own stamps, if you have learned how.',
    ],
    after: ['Four.', 'And what did they say? No, never mind what they said.', 'They answered.'],
  },
  {
    id: 'returned', lv: 3, who: 'pen', open: 'shore:postbox',
    t: 'Break the Correspondent’s stance with his own letter', key: 'feat_returned', n: 1,
    can: (c) => been(c) && ((c.led.m.pen || {}).ate || 0) + ((c.led.m.pen || {}).spared || 0) > 0,
    ask: [
      'I have never been knocked over by a letter. One reads about it.',
      'I am told it happens to people. That they have to sit down.',
      'If you should be passing the Plughole. I shall be there again. One is always there again.',
    ],
    after: ['I had to sit down.', '*He says it in the voice of somebody who has been told that he can see the sea from his window.*', 'I had to sit right down.'],
  },
  {
    id: 'trod', lv: 2, who: 'house', open: 'wear:curlers',
    t: 'Get Mrs Vacancy to tread where there is nothing, twice in one fight', key: 'most_trod', n: 2,
    can: (c) => been(c) && ((c.led.m.house || {}).ate || 0) + ((c.led.m.house || {}).spared || 0) > 0,
    ask: [
      'When I am out there I do stamp about so. I cannot see my feet. I have not seen my feet since I had the porch done.',
      'Stand by a hole, would you, and let me find it. Twice. I shall not learn it from once.',
    ],
    after: ['Twice, and my drawers all came open.', 'Thank you. I shall go round, in future.', '*She will not go round.*'],
  },
  {
    id: 'unlifted', lv: 3, who: 'house', open: 'shore:bath',
    t: 'Go the whole way along the coast without being picked up', key: 'feat_unlifted', n: 1,
    can: been,
    ask: [
      'It brings people back here, you know. At all hours. Soaked. And it stands on the step, wanting to be told that it did right.',
      'You could walk back in on your own feet, just the once. I should like to see its face.',
    ],
    after: ['On your own feet. All of them.', 'It stood out there for an hour with a blanket. It was so proud that it forgot to go out.', 'I have run you a bath.'],
  },
]; // prettier-ignore
export const ROADGHOST = {
  horse: 'Something in you has started forward, and is waiting for the rest of you.',
  pen: 'Something in you has a reply ready, and would like to be asked.',
  house: 'Something in you has put the light on, in case you are late.',
};
export const ROADWEAR = {
  rosette: { name: 'A rosette', desc: 'It says FIRST. There was one entrant, and she gave it to you.' },
  quill: { name: 'A pen behind the ear', desc: 'You have both agreed not to discuss the ear.' },
  curlers: { name: 'Curlers', desc: 'They are only to be out in for ten minutes. You have been out in them for a week.' },
};
export const ROADPLACES = {
  flag: { name: 'A flagpole', desc: 'She raises it when everything is all right. She has worn out the rope.' },
  postbox: { name: 'A letterbox', desc: 'Somebody small has moved into it. It forwards things.' },
  bath: { name: 'A tin bath', desc: 'Hot water between six and ten past. There is a rota. The toad has been in since Tuesday.' },
};
export const ROADNAG = {
  horse: ['That thing I asked for! No hurry! None!', '*She is pointing at it with one boot, and does not know that she is.*'],
  pen: ['Further to my last.', '*He leaves it there. It is the shortest letter he has ever written.*'],
  house: ['I am not one to go on.', '*There is a new card in the window. It says: IT WOULD ONLY TAKE A MINUTE.*'],
};
