// Homes you can buy as the story opens up. Each is a real building on the map (with a lane to the road) and an
// interior you can furnish. rent: nightly Borneo Stays income before decor (decor and size push it up).
export const HOUSES = {
  seaview: { name: 'Seaview Cottage', where: 'the coast road, west of the harbour', price: 3500, story: 3, rent: 70,
    blurb: 'A bright little cottage above the shore. Morning light, gull song, a breeze that smells of salt.' },
  meadow: { name: 'Meadowlark Farmhouse', where: 'the meadow road, west of town', price: 7500, story: 4, rent: 130,
    blurb: 'A roomy farmhouse in the long grass, with a big kitchen and space for everyone.' },
  manor: { name: 'Hilltop Manor', where: 'the mountain road, north of town', price: 15000, story: 5, rent: 260,
    blurb: 'The grandest house in the valley: high ceilings, a long hall and a view over every rooftop.' },
};
export const HOUSE_IDS = Object.keys(HOUSES);
export const STORY_NAMES = { 3: 'after you start researching the glowstone', 4: 'once the Resonance Tuner is calibrated', 5: 'once the valley has woken' };
