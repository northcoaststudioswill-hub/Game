// One flight is one day. Four moments, everything between them is mixed. (Vera)
export const HOURS = [
  { v: 0, high: 21, round: 152, sun: '#ffc27c', power: 5.6, up: '#6f92c4', low: '#c7a37c', bounce: '#5a4422', zenith: '#1f5fae', horizon: '#ecc48c', air: '#8fb0cc', airS: '#ffcf8e', expo: .86 },
  { v: .38, high: 48, round: 100, sun: '#fff0d2', power: 5.8, up: '#7ba0cc', low: '#a5b4b8', bounce: '#66582f', zenith: '#1455a8', horizon: '#a9cfe6', air: '#86aed0', airS: '#efe3c8', expo: .56 },
  { v: .72, high: 27, round: 58, sun: '#ffcf8c', power: 5.8, up: '#6b8fc0', low: '#c8a06c', bounce: '#5e4522', zenith: '#1c58a4', horizon: '#eec78a', air: '#8fabc4', airS: '#ffcb84', expo: .72 },
  { v: 1, high: 13, round: 27, sun: '#ff8a40', power: 5.8, up: '#4a66b4', low: '#c06a48', bounce: '#4a2c20', zenith: '#1b3a84', horizon: '#ff8c4c', air: '#7a7ea6', airS: '#ff8844', expo: .98 },
];
// night: only while you sleep beside your glider. The sun goes under, the moon takes over when nobody can see the change
HOURS.push(
  { v: 1.13, high: 1.5, round: 24, sun: '#ff5a28', power: .10, up: '#26356e', low: '#7a4350', bounce: '#1c1518', zenith: '#101f52', horizon: '#c25a4a', air: '#3a3d66', airS: '#b0523c', expo: 1.15 },
  { v: 1.14, high: 32, round: 68, sun: '#a9c4f2', power: .06, up: '#26356e', low: '#74414f', bounce: '#1c1518', zenith: '#101f52', horizon: '#bb574a', air: '#3a3d66', airS: '#a04c3c', expo: 1.15 },
  { v: 1.4, high: 38, round: 74, sun: '#a9c4f2', power: 1.0, up: '#2c4486', low: '#273656', bounce: '#15181f', zenith: '#070f2a', horizon: '#223a68', air: '#1a294c', airS: '#2a4068', expo: 1.1 },
);
// four countries, four kinds of light. Multiplied over the hour, mixed by where the glider is
export const LIGHTS = [
  { sun: '#ffffff', up: '#ffffff', low: '#ffffff', horizon: '#ffffff', zenith: '#ffffff', air: '#ffffff', cover: .47, power: 1, expo: 1, thick: 1, cloudY: 2300 },
  { sun: '#ffefd8', up: '#ffefcf', low: '#fff2de', horizon: '#c4d8f0', zenith: '#b0c4ea', air: '#a9c4ea', cover: .36, power: 1.10, expo: .96, thick: .8, cloudY: 2600, shade: 1.5 },
  { sun: '#fff0d2', up: '#b9d2dc', low: '#c4d2cf', horizon: '#cfdcd8', zenith: '#86a2b8', air: '#a9bfc4', cover: .56, power: 1.05, expo: 1.0, thick: 1.2, cloudY: 1400 },
  { sun: '#fffaf0', up: '#c4ecff', low: '#e4f2ee', horizon: '#e8f6f4', zenith: '#b4e2f4', air: '#d3ecee', cover: .33, power: .96, expo: .94, thick: 1.1, cloudY: 1200 },
];
export const KINDS = ['grass', 'wheat', 'stubble', 'plough', 'water', 'road', 'rock', 'sand', 'ice', 'poppies'];
export const NAMED = {
  wood: '#8a5a34', darkwood: '#4a3020', trunk: '#5a4431', bark: '#5a4431', cloth: '#efe3c6', linen: '#f4ead2', metal: '#9aa0a2', iron: '#4c4e50', rust: '#8a4a2c', brass: '#c99a3e', leather: '#7a4326', rope: '#b99d6b',
  glass: '#8fb2bd', stone: '#a89c88', wall: '#c9b796', whitewash: '#ece2cc', plaster: '#dfcba4', roof: '#a4553a', slate: '#5f6770', thatch: '#a98a50', hay: '#cda658', leaf: '#55672c', poplar: '#66752f', pine: '#2f4630', hedge: '#4c5a2a',
  bush: '#56652e', skin: '#d9a27c', figure: '#ffffff', craft: '#ffffff', props: '#ffffff', ground: '#ffffff', sand: '#d9c08c', rock: '#7e766a', ice: '#cfe0ea', snow: '#eef3f6', grass: '#7d8a35',
};
