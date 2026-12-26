// MINE!, the colours of a travel poster of 1962 (Vera). The town may use everything in TOWN; PLAYER belongs to the two and to nobody else.
// Same hues as ever, but one light and one dark, so that red-green blind eyes tell them apart too (tools/eyes.mjs)
export const PLAYER = ['#ff52ac', '#008828'];
// the other pair, settings.colours = 'alt': lilac and wine, far apart for every kind of eye
export const ALT = ['#c3a4ff', '#390516'];
export const NAMED = {
  white: '#fbf3df', wall: '#fbf3df', yellow: '#f9c22e', apricot: '#f7a85a', coral: '#f0745a', mint: '#a9dcc3', sky: '#8fcfe0',
  stone: '#f9ebc6', paving: '#f6e2b4', sand: '#f8dd9c', grass: '#d2b14a', roof: '#e2683c', wood: '#a8683a', shutter: '#2f8f95', metal: '#d8dcd6',
  brass: '#e3a82b', marble: '#f6f1e6', rope: '#d9b777', glass: '#7fc4d6', cloth: '#fdf6e6', awning: '#f0745a', leaf: '#1d7078', pine: '#175a6e', palm: '#23808a',
  navy: '#27418f', cocoa: '#7a4a35', green: '#1d7078', water: '#189aa8', sea: '#14909f', figure: '#ffffff', carpet: '#a8123c', rose: '#f3b195', tile: '#e2683c', door: '#27707e', pave: '#faebc8', bloom: '#f58a34', stripeRed: '#f0745a', stripeBlue: '#4aa6cc', stripeGreen: '#7ec9a4', stripeYellow: '#f9c22e', p0: PLAYER[0], p1: PLAYER[1],
};
export const TOWN = ['yellow', 'apricot', 'coral', 'mint', 'sky', 'white', 'navy', 'cocoa'].map(n => NAMED[n]);
// pattern numbers of the one big shader in light.js
export const KIND = { carpet: 9, roof: 1, tile: 1, awning: 2, stripeRed: 2, stripeBlue: 2, stripeGreen: 2, stripeYellow: 2, rose: 5, pave: 4, green: 8, stone: 3, paving: 4, white: 5, wall: 5, yellow: 5, apricot: 5, coral: 5, mint: 5, sky: 5, sea: 6, water: 6, grass: 7, sand: 7, leaf: 8, pine: 8, palm: 8 };
// the afternoon: noon, golden hour, sunset. Light on things, tint and cobalt of the shade, sky from top to horizon, the sun itself.
export const HOURS = [
  { v: 0, lit: '#fff6e0', shade: '#7f92ea', deep: '#2440a8', top: '#1597bd', mid: '#5cc2cf', low: '#d8efdc', sun: '#fff3b8', sea: '#0f93a6' },
  { v: .62, lit: '#ffe9b8', shade: '#868ce4', deep: '#3344ae', top: '#2f9fb9', mid: '#8fd0c4', low: '#ffe39a', sun: '#ffe680', sea: '#1c93a6' },
  { v: 1, lit: '#ffcd92', shade: '#a18fe2', deep: '#5a52bc', top: '#4060b4', mid: '#f08c68', low: '#ffcb57', sun: '#fff0a0', sea: '#4a72b0' },
];

// ---- the days. Every value is optional: tint of lit things, sky and sea at noon, how far into the evening the day begins
export const DAYS = {
  wash: { top: '#3fb3dc', mid: '#93dbe8', low: '#f3fbef', sea: '#1aa3b8', shade: '#8ba2f4', deep: '#2f55c4', dim: 1 },
  wind: { top: '#0d6fb4', mid: '#3fa9d6', low: '#cfeef0', sea: '#0c6f9c', shade: '#6f8ae8', deep: '#1c3aa4', caps: 1, torn: 1 },
  regatta: { top: '#1a9ccc', mid: '#74cfe0', low: '#e9f6e2', sea: '#0fa0b4' },
  carnival: { from: .40, top: '#2f9fb9', mid: '#8fd0c4', low: '#ffe39a' },
  rain: { top: '#4aa3c4', mid: '#a5d8dc', low: '#f6efd0', sea: '#2a93a0', shade: '#7f8fe0', deep: '#2c479f', wet: 1, rainbow: 1 },
};
