/**
 * The parts of the city the Stillness takes, by name. `m` is how far in it must have come (metres, field.js), measured
 * at `at` when the places are made. Text: `coming` is said some days before, `took` the morning after.
 */
const A = Math.PI / 2;
export const PLACES = [
  { id: 'observatory', name: 'the Observatory', at: [-37, -66], coming: 'the Observatory', took: 'The Observatory’s dome was half open. It still is.' },
  { id: 'wheel', name: 'the Great Wheel', at: [-31, 76], took: 'The Great Wheel has stopped over the southern roofs. One basket was on its way up.' },
  { id: 'regulator', name: 'the Great Regulator', at: [21, -74], took: 'The Great Regulator didn’t strike this morning. You can see the pigeons round it from here. They’re not going anywhere.' },
  { id: 'stacks', name: 'the foundry stacks', at: [80, 30], took: 'The smoke over the eastern stacks hasn’t moved since yesterday. All of it. It looks like something you could hang a coat on.' },
  { id: 'suburbs', name: 'the near roofs', at: [52, -30], took: 'It has come in as far as the roofs you can count.' },
  { id: 'north', name: 'the end of the north street', at: [0, -43], street: 1, took: 'The barricade at the end of the north street is grey, and the street behind it, and the watchman who went to look.' },
  { id: 'east', name: 'Eastgate', at: [44, 0], street: 1, took: 'Eastgate has gone grey. There’s somebody on the other side of the bars with a hand up. It isn’t clear if it’s hello.' },
  { id: 'south', name: 'the Exchange steps', at: [0, 44], street: 1, took: 'The Exchange steps have gone, and the lions, and two people who’d sat down for a minute.' },
  { id: 'foundry', name: 'Thole’s foundry', at: [-98, 9], low: 1, took: 'The foundry yard over the canal is still. You can see one spark. It’s about a yard off the anvil.' },
  { id: 'chapel', name: 'the Chapel of All Hours', at: [-95, -12], low: 1, took: 'The Chapel of All Hours has gone. Nineteen clocks, and for once nobody has to ask them.' },
  { id: 'westquay', name: 'the west quay', at: [-89, 6], low: 1, took: 'The west quay has gone quiet. There’s a net coming down over the water. It has been coming down all night.' },
  { id: 'fishquay', name: 'the Fish Quay', at: [-78, -4], low: 1, took: 'The Fish Quay has stopped, soup and all. The steam’s still standing over the pot.' },
  { id: 'lock', name: 'the lock', at: [-65, 7], low: 1, took: 'The lock is grey. The water in it has a wrinkle, and keeps it.' },
  { id: 'northst', name: 'the north street', at: [0, -28], street: 1, took: 'The north street has gone, all of it, down to the last lamp. It has come round the corner onto the plaza’s own paving.' },
  { id: 'eastst', name: 'the east street', at: [28, 0], street: 1, took: 'The east street has gone. There’s washing out over it that will never be dry.' },
  { id: 'southst', name: 'the south street', at: [0, 28], street: 1, took: 'The south street has gone. The bunting stopped halfway through a gust.' },
  { id: 'foot', name: 'the far end of the west bridge', at: [-58, 0], low: 1, took: 'The far end of the west bridge has gone. The Low Water’s lamps are still lit. They only don’t flicker.' },
  // the twelve houses are added from the city's own list (index.js)
  { id: 'plaza', name: 'the plaza', at: [0, 13], took: 'It’s on the plaza.' },
  { id: 'heartwell', name: 'the Heartwell', at: [0, 4.2], took: '' },
];
export const HOUSE = (b) => ({ id: `house:${b.name}`, name: b.name, at: [b.door.outside.x, b.door.outside.z], house: b, took: `${/^(Watch|Hall)/.test(b.name) ? 'The ' : ''}${b.name} has gone grey from the step to the chimneys.` });
export const FIGURES = [ // people nobody on the plaza knew: [street, along, across, turned, archetype, clip, seconds in, seed]
  [3, 44.6, 0.9, PI(0.95), 'soldier', 'guard', 0.6, 31], [3, 36.5, -2.1, PI(0.3), 'worker', 'push', 0.5, 7], [3, 28.5, 2.0, PI(-0.6), 'youth', 'wave', 0.9, 12],
  [0, 44.7, -0.7, PI(1), 'merchant', 'wave', 1.2, 5], [0, 37.5, 1.9, PI(-0.4), 'elder', 'walk', 0.4, 22], [0, 30, -2.0, PI(0.5), 'worker', 'carry', 0.4, 9],
  [1, 44.4, 1.6, PI(0.8), 'aristocrat', 'laugh', 0.7, 14], [1, 44.8, 0.6, PI(-0.7), 'scholar', 'talk', 0.8, 41], [1, 33.5, -2.0, PI(0.5), 'youth', 'run', 0.25, 3],
];
function PI(k) { return k * Math.PI; }
void A;
