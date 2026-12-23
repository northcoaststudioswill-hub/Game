// His notes on what lives in the Low Country, for the journal's "Small lives" page (world/lives.js). Earned the same
// way as the others: by watching something happen near him (Wild.note).
//
// Never said in them: who loaded the drays last or why nothing does now, what quieted the jars, whether any Maker is
// left, where anyone went, what he is.

import { LIVES, LIFE_NOTES } from '../../world/lives.js';

export const LOW_LIVES = [
  { id: 'drays', name: 'Drays', sub: 'on the round between the places', notes: ['dray-far', 'dray-first', 'dray-wait', 'dray-ride', 'dray-stop', 'dray-dust', 'dray-night'] },
  { id: 'whisks', name: 'Whisks', sub: 'on the roads of the Low Country', notes: ['whisk-first', 'whisk-feet', 'whisk-grass', 'whisk-dray', 'whisk-gust', 'whisk-down', 'whisk-sand', 'whisk-lee', 'whisk-after', 'whisk-night'] },
  { id: 'riddles', name: 'Riddles', sub: 'over the dunes', notes: ['riddle-first', 'riddle-seed', 'riddle-gust', 'riddle-him', 'riddle-edge', 'riddle-night'] },
  { id: 'screeds', name: 'Screeds', sub: 'on their levels, off the roads', notes: ['screed-first', 'screed-jump', 'screed-turned', 'screed-close', 'screed-rear', 'screed-miss', 'screed-rock', 'screed-leave', 'screed-down', 'screed-dust'] },
  { id: 'lines', name: 'Lines', sub: 'pegged out on the open ground', notes: ['line-first', 'line-aside', 'line-true'] },
  { id: 'lowland', name: 'The open land', sub: 'what grows there, and the dust', notes: ['reed-first', 'reed-sound', 'pan-crust', 'whirl-first', 'whirl-him', 'dust-coming', 'dust-in', 'dust-after'] },
];

export const LOW_NOTES = {
  'dray-far': 'A long way off, three tall shapes in a line, going along so slowly that I looked away and back before I was sure. A knock, and a while after it another knock.',
  'dray-first': 'A bed of planks between two wooden loops as high as a house door and half again, and no wheels. It goes on rollers. The one left behind at the back climbs up over the loop, rolls forward along the top, waits, and drops down in front, and the bed goes on over it. A dray lays its own road.',
  'dray-wait': 'I stood in front of one. It stopped a stride from me, and the two behind it stopped, and they waited. I stepped aside and it let down the next roller and went on.',
  'dray-ride': 'The bed is only a step up from the ground. I got on, and it carried me. It went no slower for it. In the middle of the planks is a ring of packed straw, pressed to the shape of something round, about the size of a jar. There was nothing in it.',
  'dray-stop': 'They stop near each of the places and stand a while, as long as it would take to unload them, and then they go on.',
  'dray-dust': 'When the dust came over they stopped where they were and sat down on their rollers, all three, and did not move until it had gone.',
  'dray-night': 'They go all night, slower. The glazed bands on their posts keep a little light, so what comes along the road in the dark is a row of small blue rings, and the knocking.',
  'whisk-first': 'A fistful of dry grass bound in a clay cap, standing on its bristles in the road, sweeping. A stroke to one side, a stroke to the other. The sand comes back over the flags behind it, and it does not seem to mind.',
  'whisk-feet': 'I stood still, and one came over and swept my feet, all the way round, and then stood there beside them. I think I was part of the road.',
  'whisk-grass': 'They wear short. This one left the road and went into the grass, and worked itself round and round in it, and came out as thick as new.',
  'whisk-dray': 'A dray went by, and the whisks came out after it and went along behind, sweeping up what fell off its rollers.',
  'whisk-gust': 'A hard gust, and every one of them on that stretch leaned on it, the same way, at the same time.',
  'whisk-down': 'I ran at one without meaning to. It fell over with a small knock and was only a brush lying in the road. It got up when I had gone on.',
  'whisk-sand': 'With the riddle\'s sand still all over me I stood by the road, and they came from a long way along it, in a hurry.',
  'whisk-lee': 'In the dust they went and stood close up behind the dray, where the wind does not reach.',
  'whisk-after': 'The dust had gone over and every flag was covered. They were at it before the air was clear, twice as fast.',
  'whisk-night': 'At night the ones of a stretch stand at the edge of the road leaning together, caps in.',
  'riddle-first': 'Round sieves, a stride across, going along slowly over the crest with sand falling through them in a sheet. When one is empty it goes down and dips its rim along the sand for more. The Makers wanted their sand all of one size.',
  'riddle-seed': 'Where they have been over it the ground is smooth and fine, and that is where the grass is thickest. The seeds are smaller than the holes.',
  'riddle-gust': 'The wind got under them and took them all up at once, tilting, and set them down further on. They worked their way back.',
  'riddle-him': 'I kept still under them, and one came and stopped over my head and shook its sand down on me until it was empty. Nothing of me went through, I think.',
  'riddle-edge': 'In the dust they stood up on their edges in a row, facing it, and let it blow through them.',
  'riddle-night': 'At night they lie in a stack on the top of the dune, one in another, the way they would have hung in a shed.',
  'screed-first': 'A round of ground scraped quite flat, ruled with long straight lines, the grass cut off level all round the edge. In the middle of it a long board standing on its edge, walking: one end swung round past the other, then the other. It keeps its ground level. I would not call me level.',
  'screed-jump': 'It leaned back, the ground hummed, and it came at me all along its length. I jumped it. It is not high.',
  'screed-turned': 'One end bit into the ground and the other came round. I struck it as it came and it went over on its back.',
  'screed-close': 'When it swings, the end that is dug in does not move. I got in close to that end and the rest went round outside me.',
  'screed-rear': 'It stood up on its end, taller than two of me, and turned until it had its edge to me, and stopped turning.',
  'screed-miss': 'I stepped to the side as it came down. It lay there with its edge sunk in its own level, and had to work itself out.',
  'screed-rock': 'It ran on into rock, and stopped dead, and stood there shaking.',
  'screed-leave': 'I walked off its ground. It knocked once on the edge and went back to its lines. It does not want me. It wants me not to be there.',
  'screed-down': 'It came apart at the joint in the middle, two boards again. Without anyone at the ends it had held together longer than I expected.',
  'screed-dust': 'When the dust came the screed lay down flat on its level and let it go over.',
  'reed-first': 'A reed I have not seen above. The stalk is bare and bends over at the top, and at the end of it is one dry cup, as thin as a jar\'s wall, with its mouth to the wind. They stand where the ground is lowest.',
  'reed-sound': 'The wind got up and the whole stand of cups gave out one note, very low, the same one from all of them. The Makers may have had the idea of a jar from somewhere.',
  'line-first': 'Eight fired pegs in the ground with a cord drawn from one to the next, dead straight. It is what they put out before they built a wall. There is no wall.',
  'line-aside': 'I walked at it, and the nearest peg pulled itself out and hopped aside and knocked itself in again, and then the next one did, and the next, until the line was straight again and out of my way.',
  'line-true': 'I stood at the end of it and looked along it. The cord drew tight and gave out one low note, and all the pegs were behind the first peg.',
  'pan-crust': 'Where the water stood last the clay has dried in plates, and the plates have curled up off the ground. They break when I tread on them. I can see which way I came.',
  'whirl-first': 'The wind got hold of some straw and stood it up, taller than me, and walked it over the ground.',
  'whirl-him': 'The whirl came to me, or I went to it. It went round me once, quickly, and let go of everything it had. I have sand in every line.',
  'dust-coming': 'A brown wall along the whole of the west, from the ground up. It did not look as if it was moving. Then the furthest mesa was not there.',
  'dust-in': 'In the dust I could see the road for a few strides either way, and nothing else. My footprints were gone before I had taken the next one.',
  'dust-after': 'Behind the dust there is no wind, and the air is so clear that the far mesas look near enough to walk to.',
};

let done = false;
/** Puts the Low Country's notes into the journal (once). */
export function registerNotes() { if (done) return; done = true; Object.assign(LIFE_NOTES, LOW_NOTES); for (const K of LOW_LIVES) if (!LIVES.some((o) => o.id === K.id)) LIVES.push(K); }
