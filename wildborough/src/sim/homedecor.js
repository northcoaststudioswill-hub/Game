// Decorating Brightwater House: buy furniture, place it, move it, recolour it, put it in storage, and pick the
// glazes for the walls, the floor and the trim. Build mode indoors works like it does outside (a ghost in front of
// you, green fits / red doesn't), but it snaps to a quarter-metre grid and keeps doorways and work spots clear.
// The beds, stove, wardrobe, pantry, desk and shelves stay where they are – everything else is yours to arrange.
import * as THREE from 'three';
import { createProp } from '../gen/props.js';
import { M } from '../render/materials.js';
import { INTERIORS } from '../world/interiors.js';
import { patternMat, WALL_PATTERNS, FLOOR_PATTERNS } from '../render/patterns.js';
import { clamp, fmtMoney, fmtTime, pick, nWord } from '../core/util.js';
import { createCharacter } from '../gen/character.js';
import { Animator } from '../anim/animator.js';
import { NPCS } from '../data/npcs.js';
import { ARRANGEMENTS, ARRANGE_IDS } from '../data/arrangements.js';
import { FIGURINES, SETS } from '../data/collections.js';
import { RECIPES } from '../data/recipes.js';
import { firstName } from '../core/names.js';

// cat: catalogue tab · r: spacing radius · box: collider half-extents [hx, hz, height] (none for rugs) · colors: glazes
// mount: 'wall' pieces snap to the nearest wall (y: default height, hw/hh: half width/height) · 'top' pieces need a
// surface – anything with top: its height, and topR (round) or topBox [hx, hz, centre z] for where things can stand
export const FURNITURE = {
  sofa: { cat: 'seating', name: 'Sofa', icon: '🛋️', cost: 320, r: 1.0, box: [1.05, 0.5, 0.9], colors: ['mustard', 'teal', 'terracotta', 'sage', 'plum', 'midnight', 'rose'] },
  armchair: { cat: 'seating', name: 'Armchair', icon: '💺', cost: 220, r: 0.55, box: [0.5, 0.45, 1.0], colors: ['teal', 'terracotta', 'mustard', 'moss', 'plum', 'coral', 'midnight'] },
  chair: { cat: 'seating', name: 'Chair', icon: '🪑', cost: 60, r: 0.35, box: [0.27, 0.27, 1.0], colors: ['clay', 'cream', 'rust', 'honey', 'teal', 'terracotta'] },
  pouf: { cat: 'seating', name: 'Pouf', icon: '🍡', cost: 55, r: 0.35, box: [0.3, 0.3, 0.45], round: true, walk: true, colors: ['blush', 'sage', 'butter', 'sky', 'lilac', 'coral'] },
  floorCushions: { cat: 'seating', name: 'Floor cushions', icon: '🟡', cost: 70, r: 0.6, box: [0.55, 0.55, 0.4], round: true, walk: true, colors: ['coral', 'teal', 'mustard', 'lilac', 'sage'] },
  table: { cat: 'tables', name: 'Round table', icon: '🍽️', cost: 140, r: 0.75, box: [0.7, 0.7, 0.85], round: true, top: 0.82, topR: 0.6, colors: ['cream', 'clay', 'sand', 'rust', 'honey'] },
  sideTable: { cat: 'tables', name: 'Side table', icon: '🔘', cost: 90, r: 0.35, box: [0.3, 0.3, 0.65], round: true, top: 0.625, topR: 0.24, colors: ['mustard', 'teal', 'terracotta', 'cream', 'midnight'] },
  writingDesk: { cat: 'tables', name: 'Writing desk', icon: '✒️', cost: 230, r: 0.68, box: [0.65, 0.3, 1.1], top: 0.79, topBox: [0.58, 0.14, 0.06], colors: ['honey', 'rust', 'clay', 'cream'] },
  plantStand: { cat: 'tables', name: 'Plant stand', icon: '🪴', cost: 75, r: 0.3, box: [0.2, 0.2, 1.2], round: true, colors: ['midnight', 'teal', 'mustard', 'cream'] },
  bookcase: { cat: 'storage', name: 'Bookcase', icon: '📚', cost: 260, r: 0.7, box: [0.66, 0.24, 2.0], colors: ['rust', 'clay', 'cream', 'honey', 'teal'] },
  dresser: { cat: 'storage', name: 'Dresser', icon: '🗄️', cost: 240, r: 0.68, box: [0.66, 0.28, 1.0], top: 1.0, topBox: [0.6, 0.2, 0.05], colors: ['sage', 'sky', 'blush', 'butter', 'teal', 'midnight'] },
  toyBox: { cat: 'storage', name: 'Toy box', icon: '🧸', cost: 110, r: 0.45, box: [0.4, 0.25, 0.6], colors: ['coral', 'teal', 'mustard', 'sky', 'plum'] },
  coatRack: { cat: 'storage', name: 'Coat stand', icon: '🧥', cost: 85, r: 0.3, box: [0.2, 0.2, 1.9], round: true, colors: ['rust', 'honey', 'clay', 'midnight'] },
  lamp: { cat: 'decor', name: 'Floor lamp', icon: '💡', cost: 80, r: 0.3, box: [0.22, 0.22, 1.7], round: true, colors: ['butter', 'mint', 'blush', 'sky', 'lilac'] },
  plant: { cat: 'decor', name: 'Potted plant', icon: '🌿', cost: 40, r: 0.32, box: [0.28, 0.28, 0.9], round: true, colors: ['terracotta', 'teal', 'mustard', 'cream', 'midnight'] },
  pottedTree: { cat: 'decor', name: 'Potted tree', icon: '🌳', cost: 120, r: 0.4, box: [0.33, 0.33, 2.0], round: true, colors: ['teal', 'terracotta', 'cream', 'midnight', 'mustard'] },
  clock: { cat: 'decor', name: 'Grandfather clock', icon: '🕰️', cost: 300, r: 0.35, box: [0.3, 0.22, 2.0], colors: ['clay', 'rust', 'honey', 'midnight'] },
  globeStand: { cat: 'decor', name: 'Globe', icon: '🌍', cost: 160, r: 0.32, box: [0.25, 0.25, 1.3], round: true, colors: ['rust', 'clay', 'honey'] },
  fishTank: { cat: 'decor', name: 'Fish tank', icon: '🐠', cost: 340, r: 0.55, box: [0.52, 0.25, 1.3], colors: ['clay', 'rust', 'teal', 'cream'] },
  artSea: { cat: 'wall', mount: 'wall', name: 'Painting: the bay', icon: '🖼️', cost: 150, y: 1.9, hw: 0.5, hh: 0.36, colors: ['teal', 'midnight', 'sage', 'plum'] },
  artHills: { cat: 'wall', mount: 'wall', name: 'Painting: the meadow', icon: '🏞️', cost: 150, y: 1.9, hw: 0.41, hh: 0.5, colors: ['sage', 'moss', 'mustard', 'teal'] },
  artSpires: { cat: 'wall', mount: 'wall', name: 'Painting: the spires', icon: '🌌', cost: 180, y: 1.9, hw: 0.5, hh: 0.36, colors: ['lilac', 'sky', 'blush', 'butter'] },
  mirror: { cat: 'wall', mount: 'wall', name: 'Sunburst mirror', icon: '🪞', cost: 170, y: 1.7, hw: 0.47, hh: 0.47, colors: ['mustard', 'teal', 'coral', 'midnight', 'cream'] },
  wallShelf: { cat: 'wall', mount: 'wall', name: 'Wall shelf', icon: '📏', cost: 90, y: 1.6, hw: 0.56, hh: 0.26, colors: ['honey', 'rust', 'clay', 'cream', 'teal'] },
  wallClock: { cat: 'wall', mount: 'wall', name: 'Wall clock', icon: '🕒', cost: 120, y: 2.3, hw: 0.31, hh: 0.31, colors: ['teal', 'terracotta', 'mustard', 'midnight', 'mint'] },
  pennant: { cat: 'wall', mount: 'wall', name: 'Bunting', icon: '🎏', cost: 45, y: 3.0, hw: 0.76, hh: 0.2, colors: ['terracotta', 'teal', 'plum', 'mustard'] },
  wallPlanter: { cat: 'wall', mount: 'wall', name: 'Hanging planter', icon: '🌱', cost: 65, y: 2.0, hw: 0.22, hh: 0.4, colors: ['cream', 'terracotta', 'teal', 'mustard'] },
  vase: { cat: 'top', mount: 'top', name: 'Flower vase', icon: '💐', cost: 35, r: 0.12, colors: ['teal', 'cream', 'coral', 'midnight', 'butter'] },
  tableLamp: { cat: 'top', mount: 'top', name: 'Table lamp', icon: '🏮', cost: 60, r: 0.18, colors: ['mustard', 'teal', 'sage', 'coral', 'cream'] },
  candles: { cat: 'top', mount: 'top', name: 'Candles', icon: '🕯️', cost: 30, r: 0.15, colors: ['cream', 'butter', 'blush', 'lilac'] },
  bookStack: { cat: 'top', mount: 'top', name: 'Pile of books', icon: '📖', cost: 25, r: 0.17, colors: ['plum', 'teal', 'terracotta', 'moss'] },
  teaSet: { cat: 'top', mount: 'top', name: 'Tea set', icon: '🫖', cost: 70, r: 0.18, colors: ['sky', 'blush', 'mint', 'white', 'butter'] },
  cactus: { cat: 'top', mount: 'top', name: 'Little cactus', icon: '🌵', cost: 20, r: 0.1, colors: ['terracotta', 'teal', 'cream', 'mustard'] },
  photoFrame: { cat: 'top', mount: 'top', name: 'Photo frame', icon: '🖼', cost: 30, r: 0.13, colors: ['rose', 'teal', 'mustard', 'midnight'] },
  fruitBowl: { cat: 'top', mount: 'top', name: 'Fruit bowl', icon: '🍎', cost: 30, r: 0.18, colors: ['cream', 'teal', 'terracotta', 'midnight'] },
  gramophone: { cat: 'music', name: 'Gramophone', icon: '🎺', cost: 280, r: 0.4, box: [0.3, 0.25, 1.2], colors: ['rust', 'clay', 'teal', 'midnight'] },
  radio: { cat: 'music', name: 'Valve radio', icon: '📻', cost: 180, r: 0.35, box: [0.3, 0.22, 1.1], colors: ['teal', 'terracotta', 'mustard', 'mint', 'cream'] },
  piano: { cat: 'music', name: 'Upright piano', icon: '🎹', cost: 600, r: 0.85, box: [0.78, 0.45, 1.5], colors: ['midnight', 'ink', 'teal', 'rust', 'cream'] },
  rug: { cat: 'rugs', name: 'Oval rug', icon: '🟠', cost: 100, r: 1.3, rug: true, colors: ['terracotta', 'teal', 'plum', 'moss', 'midnight', 'mustard'] },
  roundRug: { cat: 'rugs', name: 'Round rug', icon: '⭕', cost: 110, r: 1.0, rug: true, colors: ['sage', 'sky', 'blush', 'lilac', 'butter', 'terracotta'] },
  stripeRug: { cat: 'rugs', name: 'Striped runner', icon: '🟰', cost: 110, r: 1.2, rug: true, colors: ['terracotta', 'teal', 'mustard', 'plum', 'moss'] },
  petBed: { cat: 'pets', name: 'Pet bed', icon: '🧺', cost: 90, r: 0.5, rug: true, colors: ['terracotta', 'teal', 'mustard', 'plum', 'sage'] },
  petBowl: { cat: 'pets', name: 'Pet bowls', icon: '🥣', cost: 40, r: 0.4, rug: true, colors: ['teal', 'terracotta', 'mustard', 'midnight'] },
  // Borneo-only pieces: ordered on the computer, delivered to storage the next morning
  computer: { cat: 'tech', borneo: true, name: 'Borneo terminal', icon: '💻', cost: 450, r: 0.6, box: [0.55, 0.3, 1.3], colors: ['teal', 'terracotta', 'mustard', 'midnight', 'cream'] },
  arcade: { cat: 'tech', borneo: true, name: 'Arcade cabinet', icon: '🕹️', cost: 520, r: 0.45, box: [0.35, 0.35, 1.75], colors: ['plum', 'teal', 'terracotta', 'midnight'] },
  fireplace: { cat: 'decor', borneo: true, name: 'Tiled fireplace', icon: '🔥', cost: 650, r: 0.85, box: [0.8, 0.3, 1.25], colors: ['terracotta', 'teal', 'cream', 'midnight', 'sage'] },
  monstera: { cat: 'decor', borneo: true, name: 'Big monstera', icon: '🪴', cost: 180, r: 0.45, box: [0.3, 0.3, 1.6], round: true, colors: ['cream', 'terracotta', 'teal', 'midnight'] },
  fourPoster: { cat: 'beds', borneo: true, name: 'Four-poster bed', icon: '🛏️', cost: 900, r: 1.2, box: [0.97, 1.17, 2.5], colors: ['plum', 'teal', 'sage', 'rose', 'midnight'] },
  windowSeat: { cat: 'seating', borneo: true, name: 'Window seat', icon: '🪟', cost: 380, r: 0.8, box: [0.8, 0.3, 0.9], colors: ['sky', 'sage', 'blush', 'butter'] },
  sectional: { cat: 'seating', borneo: true, name: 'Corner sofa', icon: '🛋️', cost: 780, r: 1.3, box: [1.2, 0.95, 1.0], colors: ['sage', 'teal', 'mustard', 'plum', 'midnight', 'rose'] },
  barCart: { cat: 'storage', borneo: true, name: 'Drinks trolley', icon: '🍸', cost: 260, r: 0.45, box: [0.42, 0.25, 0.9], colors: ['teal', 'coral', 'mustard', 'cream'] },
  lavaLamp: { cat: 'top', mount: 'top', borneo: true, name: 'Lava lamp', icon: '🫧', cost: 75, r: 0.1, colors: ['coral', 'sky', 'plum', 'mustard'] },
  neonSign: { cat: 'wall', mount: 'wall', borneo: true, name: 'Neon leaf sign', icon: '💡', cost: 240, y: 2.1, hw: 0.45, hh: 0.25, colors: ['coral', 'teal', 'mustard', 'plum'] },
  // house upgrades: kitchen, bath, rooms
  range: { cat: 'kitchen', borneo: true, name: 'Range cooker', icon: '🍳', cost: 420, r: 0.62, box: [0.57, 0.33, 1.0], colors: ['cream', 'teal', 'terracotta', 'midnight', 'sage'] },
  fridge: { cat: 'kitchen', borneo: true, name: 'Icebox', icon: '🧊', cost: 380, r: 0.48, box: [0.42, 0.36, 1.8], colors: ['mint', 'cream', 'sky', 'blush', 'butter'] },
  counter2: { cat: 'kitchen', name: 'Kitchen counter', icon: '🔪', cost: 160, r: 0.62, box: [0.62, 0.32, 0.95], top: 0.92, topBox: [0.55, 0.25, 0], colors: ['sage', 'cream', 'teal', 'terracotta', 'midnight'] },
  diningTable: { cat: 'tables', borneo: true, name: 'Long dining table', icon: '🍽️', cost: 520, r: 1.0, box: [1.2, 0.53, 0.85], top: 0.83, topBox: [1.1, 0.42, 0], colors: ['honey', 'rust', 'clay', 'cream'] },
  wardrobeF: { cat: 'storage', borneo: true, name: 'Wardrobe', icon: '👗', cost: 340, r: 0.65, box: [0.62, 0.3, 2.0], colors: ['rust', 'honey', 'cream', 'teal', 'midnight'] },
  trophyCase: { cat: 'storage', borneo: true, name: 'Trophy cabinet', icon: '🏆', cost: 300, r: 0.68, box: [0.66, 0.24, 2.0], colors: ['rust', 'clay', 'honey', 'midnight'] },
  bathtub: { cat: 'bath', borneo: true, name: 'Claw-foot bath', icon: '🛁', cost: 560, r: 0.85, box: [0.5, 0.9, 0.75], colors: ['teal', 'blush', 'midnight', 'sage', 'butter'] },
  washstand: { cat: 'bath', name: 'Washstand', icon: '🪥', cost: 190, r: 0.42, box: [0.37, 0.25, 0.95], colors: ['cream', 'honey', 'teal', 'blush'] },
  tv: { cat: 'tech', borneo: true, name: 'Valve television', icon: '📺', cost: 480, r: 0.55, box: [0.5, 0.24, 1.2], colors: ['teal', 'terracotta', 'mustard', 'cream', 'plum'] },
  bunkBed: { cat: 'beds', borneo: true, name: 'Bunk bed', icon: '🛏️', cost: 620, r: 1.0, box: [0.55, 1.1, 2.0], colors: ['sky', 'coral', 'sage', 'mustard', 'plum'] },
  partition: { cat: 'rooms', name: 'Wall section', icon: '🧱', cost: 60, r: 0.55, box: [1.0, 0.09, 2.7], colors: ['cream', 'butter', 'mint', 'sky', 'blush', 'lilac', 'sage', 'ivory'] },
  archway: { cat: 'rooms', name: 'Doorway arch', icon: '🚪', cost: 80, r: 0.55, colors: ['cream', 'butter', 'mint', 'sky', 'blush', 'lilac', 'sage', 'ivory'] },
  // seasonal collections (Borneo, in season only) and the Starfall set (star fragments)
  blossomTree: { cat: 'decor', borneo: true, set: 'bloom', name: 'Blossom tree', icon: '🌸', cost: 340, r: 0.5, box: [0.35, 0.35, 2.2], round: true, colors: ['terracotta', 'cream', 'teal'] },
  petalLamp: { cat: 'decor', borneo: true, set: 'bloom', name: 'Petal lamp', icon: '🌷', cost: 190, r: 0.3, box: [0.22, 0.22, 1.7], round: true, colors: ['blush', 'butter', 'lilac'] },
  wickerChair: { cat: 'seating', borneo: true, set: 'bloom', name: 'Wicker chair', icon: '🧺', cost: 260, r: 0.5, box: [0.42, 0.42, 1.2], round: true, colors: ['honey', 'cream', 'sand'] },
  birdcage: { cat: 'decor', borneo: true, set: 'bloom', name: 'Songbird cage', icon: '🐦', cost: 220, r: 0.32, box: [0.24, 0.24, 1.8], round: true, colors: ['cream', 'teal', 'mustard'] },
  deckChair: { cat: 'seating', borneo: true, set: 'sunhigh', name: 'Deck chair', icon: '🏖️', cost: 150, r: 0.55, box: [0.32, 0.55, 0.9], colors: ['coral', 'sky', 'mustard', 'teal'] },
  palmPot: { cat: 'decor', borneo: true, set: 'sunhigh', name: 'Potted palm', icon: '🌴', cost: 280, r: 0.5, box: [0.3, 0.3, 2.1], round: true, colors: ['terracotta', 'cream', 'teal'] },
  shellLamp: { cat: 'top', mount: 'top', borneo: true, set: 'sunhigh', name: 'Shell lamp', icon: '🐚', cost: 90, r: 0.15, colors: ['cream', 'blush', 'sky'] },
  surfboard: { cat: 'wall', mount: 'wall', borneo: true, set: 'sunhigh', name: 'Surfboard', icon: '🏄', cost: 210, y: 1.6, hw: 0.26, hh: 0.86, colors: ['coral', 'teal', 'butter', 'sky'] },
  cosyRocker: { cat: 'seating', borneo: true, set: 'ember', name: 'Rocking chair', icon: '🪑', cost: 300, r: 0.55, box: [0.4, 0.5, 1.1], colors: ['rust', 'honey', 'clay'] },
  pumpkinStack: { cat: 'decor', borneo: true, set: 'ember', name: 'Pumpkin pile', icon: '🎃', cost: 120, r: 0.45, box: [0.42, 0.38, 0.8], round: true, colors: ['terracotta', 'mustard', 'cream'] },
  leafRug: { cat: 'rugs', borneo: true, set: 'ember', name: 'Fallen-leaf rug', icon: '🍁', cost: 160, r: 1.1, rug: true, colors: ['rust', 'mustard', 'terracotta'] },
  lanternString: { cat: 'wall', mount: 'wall', borneo: true, set: 'ember', name: 'String of lanterns', icon: '🏮', cost: 140, y: 2.6, hw: 0.8, hh: 0.25, colors: ['mustard', 'coral', 'butter'] },
  starTree: { cat: 'decor', borneo: true, set: 'mist', name: 'Twinkle tree', icon: '🎄', cost: 360, r: 0.55, box: [0.42, 0.42, 2.2], round: true, colors: ['pine', 'fern', 'white'] },
  woodStove: { cat: 'decor', borneo: true, set: 'mist', name: 'Pot-belly stove', icon: '🔥', cost: 420, r: 0.5, box: [0.4, 0.4, 1.6], round: true, colors: ['ink', 'rust'] },
  knitRug: { cat: 'rugs', borneo: true, set: 'mist', name: 'Knitted rug', icon: '🧶', cost: 150, r: 1.1, rug: true, colors: ['cream', 'sky', 'rose', 'sage'] },
  snowGlobe: { cat: 'top', mount: 'top', borneo: true, set: 'mist', name: 'Snow globe', icon: '❄️', cost: 80, r: 0.13, colors: ['rust', 'midnight', 'teal'] },
  starLamp: { cat: 'decor', borneo: true, set: 'star', stars: 3, name: 'Fallen-star lamp', icon: '⭐', cost: 200, r: 0.3, box: [0.22, 0.22, 1.5], round: true, colors: ['midnight', 'plum', 'teal'] },
  moonChair: { cat: 'seating', borneo: true, set: 'star', stars: 5, name: 'Crescent moon chair', icon: '🌙', cost: 300, r: 0.55, box: [0.5, 0.45, 1.0], colors: ['midnight', 'plum', 'butter'] },
  constellationRug: { cat: 'rugs', borneo: true, set: 'star', stars: 4, name: 'Constellation rug', icon: '✨', cost: 150, r: 1.2, rug: true, colors: ['midnight', 'plum'] },
  ...Object.fromEntries(FIGURINES.map((f) => ['fig_' + f.id, { cat: 'figs', mount: 'top', fig: true, rarity: f.r, name: f.name, icon: f.r === 'golden' ? '🌟' : f.r === 'rare' ? '🔷' : '🗿', cost: 0, r: 0.1, colors: ['brass'] }])),
  // hand-crafted at a workbench from gathered materials (never sold)
  craftTable: { cat: 'tables', name: 'Crafting table', icon: '🔨', cost: 180, r: 0.85, box: [0.78, 0.4, 1.3], colors: ['clay', 'rust', 'honey'] },
  stumpStool: { cat: 'seating', crafted: true, name: 'Tree-stump stool', icon: '🪵', cost: 40, r: 0.32, box: [0.27, 0.27, 0.46], round: true, walk: true, colors: ['clay', 'rust', 'honey'] },
  logBench: { cat: 'seating', crafted: true, name: 'Log bench', icon: '🪵', cost: 80, r: 0.85, box: [0.85, 0.22, 0.62], colors: ['clay', 'rust', 'sand'] },
  clayPlanter: { cat: 'decor', crafted: true, name: 'Herb planter', icon: '🌿', cost: 60, r: 0.38, box: [0.34, 0.34, 0.9], round: true, colors: ['terracotta', 'clay', 'cream'] },
  reedBasket: { cat: 'storage', crafted: true, name: 'Reed basket', icon: '🧺', cost: 50, r: 0.33, box: [0.3, 0.3, 0.5], round: true, colors: ['sand', 'honey', 'clay'] },
  pebbleRug: { cat: 'rugs', crafted: true, name: 'Pebble mosaic', icon: '🪨', cost: 70, r: 1.0, rug: true, colors: ['sand', 'bone', 'slate'] },
  clayVase: { cat: 'top', mount: 'top', crafted: true, name: 'Hand-thrown vase', icon: '🏺', cost: 40, r: 0.12, colors: ['terracotta', 'teal', 'cream', 'midnight'] },
  stoneLantern: { cat: 'decor', crafted: true, name: 'Stone lantern', icon: '🏮', cost: 90, r: 0.3, box: [0.22, 0.22, 1.2], colors: ['stone', 'slate', 'bone'] },
  crateShelf: { cat: 'storage', crafted: true, name: 'Crate shelves', icon: '📦', cost: 90, r: 0.7, box: [0.66, 0.24, 1.1], colors: ['honey', 'clay', 'rust'] },
  driftwoodArt: { cat: 'wall', mount: 'wall', crafted: true, name: 'Driftwood mobile', icon: '🐚', cost: 60, y: 1.9, hw: 0.56, hh: 0.36, colors: ['sand', 'bone', 'honey'] },
  // keepsakes for completing an Archive gallery (never sold)
  deskTank: { cat: 'top', mount: 'top', archive: true, name: 'Desk aquarium', icon: '🐠', cost: 200, r: 0.22, colors: ['brass', 'teal', 'midnight'] },
  specimenDome: { cat: 'top', mount: 'top', archive: true, name: 'Specimen dome', icon: '🔔', cost: 200, r: 0.16, colors: ['brass', 'honey', 'midnight'] },
  harvestBasket: { cat: 'decor', archive: true, name: 'Prize harvest basket', icon: '🧺', cost: 200, r: 0.45, box: [0.42, 0.32, 0.7], colors: ['honey', 'clay', 'sand'] },
  ...Object.fromEntries(Array.from({ length: 12 }, (_, i) => ['canvas' + i, { cat: 'wall', mount: 'wall', painted: true, name: `Your painting ${i + 1}`, icon: '🎨', cost: 0, y: 1.8, hw: 0.5, hh: 0.36, colors: ['cream'] }])),
  reedScreen: { cat: 'rooms', crafted: true, name: 'Reed screen', icon: '🎋', cost: 90, r: 0.6, box: [1.0, 0.15, 1.95], colors: ['honey', 'sand', 'clay'] },
  // shop fittings the town's cafés and bakery use, now for sale for your own kitchen
  teaUrn: { cat: 'kitchen', name: 'Tea station', icon: '🫖', cost: 280, r: 0.75, box: [0.7, 0.4, 1.6], colors: ['mustard', 'teal', 'terracotta', 'sage', 'cream'] },
  breadOven: { cat: 'kitchen', name: 'Brick bread oven', icon: '🍞', cost: 460, r: 0.75, box: [0.7, 0.46, 1.9], colors: ['clay', 'rust', 'sand', 'cream'] },
  coldCase: { cat: 'kitchen', name: 'Glass cake case', icon: '🍰', cost: 260, r: 0.75, box: [0.7, 0.4, 1.5], colors: ['sky', 'mint', 'blush', 'butter', 'cream'] },
  binCrock: { cat: 'kitchen', name: 'Flour crock', icon: '🏺', cost: 45, r: 0.34, box: [0.3, 0.3, 0.66], round: true, colors: ['moss', 'teal', 'terracotta', 'cream'] },
  larder: { cat: 'storage', name: 'Larder cupboard', icon: '🥫', cost: 210, r: 0.7, box: [0.66, 0.22, 1.4], colors: ['honey', 'sage', 'cream', 'rust', 'teal'] },
  cabinet: { cat: 'storage', name: 'Tall cabinet', icon: '🗄️', cost: 240, r: 0.62, box: [0.6, 0.33, 1.8], colors: ['teal', 'cream', 'rust', 'midnight', 'sage'] },
  barrel: { cat: 'storage', name: 'Oak barrel', icon: '🛢️', cost: 70, r: 0.42, box: [0.39, 0.39, 0.9], round: true, colors: ['rust', 'clay', 'honey'] },
  crate: { cat: 'storage', name: 'Wooden crate', icon: '📦', cost: 35, r: 0.44, box: [0.42, 0.42, 0.7], walk: true, colors: ['clay', 'honey', 'rust', 'sand'] },
  menuBoard: { cat: 'wall', mount: 'wall', name: 'Chalkboard', icon: '📝', cost: 70, y: 1.8, hw: 0.85, hh: 0.55, colors: ['midnight', 'moss', 'teal', 'rust'] },
  catTree: { cat: 'pets', name: 'Cat tree', icon: '🐈', cost: 150, r: 0.5, box: [0.4, 0.4, 0.5], walk: true, colors: ['sand', 'cream', 'sage', 'blush', 'sky'] },
};
export const CATS = [['seating', '🛋️ Seating'], ['beds', '🛏️ Beds'], ['tech', '💻 Tech & games'], ['tables', '🍽️ Tables & desks'], ['kitchen', '🍳 Kitchen'], ['bath', '🛁 Bath'], ['rooms', '🧱 Walls & doorways'], ['storage', '🗄️ Storage'], ['decor', '🌿 Decor'], ['wall', '🖼️ On the walls'], ['top', '💐 On tables'], ['music', '🎺 Music'], ['rugs', '🟠 Rugs'], ['figs', '🗿 Figurines'], ['pets', '🐾 For pets']];
export const FURN_ORDER = CATS.flatMap(([c]) => Object.keys(FURNITURE).filter((t) => FURNITURE[t].cat === c));
export const WALLS = ['cream', 'butter', 'mint', 'sky', 'blush', 'lilac', 'sage', 'ivory', 'sand', 'bone'];
export const FLOORS = ['clay', 'sand', 'rust', 'honey', 'slate', 'cream', 'teal', 'plum'];
export const TRIMS = ['teal', 'terracotta', 'mustard', 'midnight', 'moss', 'plum', 'coral', 'rust'];
const MOVABLE = new Set(['sofa', 'rug', 'table', 'lamp', 'plant', 'chair']);
const STEP = Math.PI / 4, MAX_ITEMS = 90;
const okMat = new THREE.MeshBasicMaterial({ color: '#7CE0A0', transparent: true, opacity: 0.45, depthWrite: false });
const badMat = new THREE.MeshBasicMaterial({ color: '#F07A6A', transparent: true, opacity: 0.45, depthWrite: false });
const pickMat = new THREE.MeshBasicMaterial({ color: '#F1D486', transparent: true, opacity: 0.35, depthWrite: false });
const TUNES = [[0, 4, 7, 12, 7, 4, 0], [7, 5, 4, 2, 0, 2, 4, 0], [0, 0, 7, 7, 9, 9, 7], [4, 7, 11, 12, 11, 7, 4, 7], [12, 11, 9, 7, 9, 7, 4, 0]];
const NEWS = ['Fennel & Co. reports a run on pickling jars.', 'The Mayor reminds everyone that the fountain is not a bath.', 'Lost: one brass spanner, answers to nothing. Return to Oona.', 'A ship was seen off the far coast flying lantern flags.',
  'The café\'s scone of the week is cherry and cardamom.', 'Gardeners: the old almanac says sow your beans after the first warm rain.', 'Someone has been leaving tiny hats on the plaza statues. Police are baffled. We have no police.'];

const first = firstName;
// seats you can sit on: how far forward of the piece's centre you sit
/** What a piece of furniture costs you: Maker perk and town standing take a little off. */
export const furnCost = (g, def) => Math.round(def.cost * (g.skills && g.skills.any('thrift') ? 0.9 : 1) * (g.standing ? g.standing.discount() : 1));
export const SEATS = { logBench: 0.05, stumpStool: 0, sofa: 0.05, sectional: 0.1, armchair: 0.05, chair: 0.03, pouf: 0, windowSeat: 0, wickerChair: 0.03, deckChair: 0, cosyRocker: 0.05, moonChair: 0.08 };
const SHOWS = ['“Kettle & Crumb”: tonight the judges taste eleven identical scones.', '“Coast Watch”: forty minutes of a lighthouse. You watch all of it.', 'The Valley Wireless film hour: a detective, a fog, a missing teapot.', '“Mossback Derby” highlights. The winner crossed the line on Tuesday.', 'A cooking show. Now you\'re hungry.', '“Antiques Up the Lane”: someone\'s gravy boat turns out to be priceless.', 'The weather, read very slowly by a man in a jumper.'];
const BOOKS = [['The Humming Valley', 'Marguerite\'s margin notes argue with the author on every page.'], ['A Field Guide to Small Brown Birds', 'All of them are, apparently, different.'], ['Forty Soups', 'Soup thirty-one is just soup twelve with a hat on.'], ['The Lighthouse Keeper\'s Almanac', 'Tide tables, and a surprisingly moving chapter about fog.'], ['Glaze & Kiln', 'How the old potters got that particular teal.'], ['The Spire Singers', 'A novel. Everyone is in love with the wrong person until chapter nine.'], ['Knots for Every Occasion', 'You learn one and immediately forget it.'], ['Letters from the Far Coast', 'Somebody\'s aunt had a much more exciting life than they let on.']];
const PARTY_LINES = { low: ['It\'s… cosy! Very roomy. Lots of floor.', 'You\'ll have it lovely in no time.'], mid: ['What a charming room. Is that new?', 'I could get used to evenings here.'], high: ['I\'m telling everyone about this house.', 'Every corner has something to look at. Wonderful.', 'This is the best-dressed room in the valley.'] };

export class HomeDecor {
  constructor(game, id = 'home') {
    this.game = game; this.items = new Map(); this.id = id; this.hist = [];
    const D = this.D = INTERIORS[id];
    // doorway + work spots stay clear
    this.keep = [[0, D.d / 2 - 1.1, 1.5], ...Object.values(D.spots).map(([x, z]) => [x, z, 0.75])];
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 40), okMat); this.ring.rotation.x = -Math.PI / 2;
    const home = game.interiors.get(id);
    this.home = home; this.root = new THREE.Group(); home.root.add(this.root);
    if (game.bus) game.bus.on('enter', ({ p, id: at }) => {
      if (at !== this.id || !this.bumped || !this.owned()) return;
      const n = this.bumped; this.bumped = 0;
      game.toast(p, `📦 ${n === 1 ? 'One piece of your furniture was' : `${n} pieces of your furniture were`} in the way of the house's own, so ${n === 1 ? 'it\'s' : 'they\'re'} in storage. Decorate to put ${n === 1 ? 'it' : 'them'} somewhere new.`);
    });
    game.interactions.add({ id: 'decorate_' + id, loc: id, pos: { x: home.origin.x - 1.9, y: 0, z: home.origin.z + D.d / 2 - 1.3 }, r: 1.6, prio: 0.2, label: () => (this.owned() ? '🛋️ Decorate the house' : null), act: (p) => this.open(p) });
  }
  owned() { return this.id === 'home' || !!(this.game.houses && this.game.houses.owns(this.id)); }
  /** Starter furniture comes from the home's own layout. */
  get data() {
    const st = this.game.state, D = this.D;
    const box = this.id === 'home' ? st : (st.homes || (st.homes = {})), key = this.id === 'home' ? 'home' : this.id;
    if (!box[key]) {
      const h = box[key] = { items: [], stored: {}, wall: D.wall, floor: D.floor, trim: D.trim, wallPat: D.wallPat, floorPat: D.floorPat, next: 1 };
      for (const [t, x, z, rot, cfg] of D.furniture) if (MOVABLE.has(t)) h.items.push({ id: h.next++, t, x, z, rot, color: (cfg && cfg.color) || FURNITURE[t].colors[0] });
    }
    return box[key];
  }
  load() {
    for (const id of [...this.items.keys()]) this.despawn(id);
    for (const rec of this.data.items) if (FURNITURE[rec.t]) this.spawn(rec);
    this.clearFixed();
    this.applySurfaces();
    const d = this.data;
    if (this.id === 'home' && !d.gotComputer) { // Marguerite's old Borneo terminal, by the front wall
      d.gotComputer = true; d.stored.computer = (d.stored.computer || 0) + 1;
      for (const [x, z, rot] of [[-3.4, 4.9, Math.PI], [3.4, 4.9, Math.PI], [-3.2, 3.6, Math.PI], [5.8, 0.6, -Math.PI / 2]]) {
        if (this.check('computer', x, z, rot, null)) continue;
        d.stored.computer--; if (!d.stored.computer) delete d.stored.computer;
        const rec = { id: d.next++, t: 'computer', x, z, rot, color: 'teal' }; d.items.push(rec); this.spawn(rec); break;
      }
    }
    if (this.id === 'home') this.game.interiors.setDecor(this.game.state.property.decor);
  }
  spawn(rec) {
    const def = FURNITURE[rec.t], o = this.home.origin;
    const obj = createProp(rec.t, { color: rec.color });
    obj.position.set(rec.x, rec.y || 0, rec.z); obj.rotation.y = rec.rot; this.root.add(obj);
    const it = { rec, def, obj, cols: [] };
    if (def.box) {
      const [hx, hz, h] = def.box;
      it.cols.push(this.game.world.col.add(def.round ? { type: 'circle', x: o.x + rec.x, z: o.z + rec.z, r: Math.max(hx, hz), y0: -1, y1: h, loc: this.id, homeFurn: rec.id, walkable: !!def.walk }
        : { type: 'box', x: o.x + rec.x, z: o.z + rec.z, hx, hz, rot: rec.rot, y0: -1, y1: h, loc: this.id, homeFurn: rec.id, walkable: !!def.walk }));
    }
    if (rec.t === 'archway') for (const sd of [-1, 1]) it.cols.push(this.game.world.col.add({ type: 'circle', x: o.x + rec.x + Math.cos(rec.rot) * sd * 0.85, z: o.z + rec.z - Math.sin(rec.rot) * sd * 0.85, r: 0.17, y0: -1, y1: 2.7, loc: this.id, homeFurn: rec.id }));
    const use = { craftTable: 'Craft something', logBench: 'Sit on the log bench', stumpStool: 'Sit on the stool', wickerChair: 'Sit in the wicker chair', deckChair: 'Lie back in the deck chair', cosyRocker: 'Have a rock', moonChair: 'Curl up in the moon chair', woodStove: 'Warm up by the stove', snowGlobe: 'Shake the snow globe', birdcage: 'Whistle to the songbird', sofa: 'Sit on the sofa', sectional: 'Sit on the sofa', armchair: 'Sit in the armchair', chair: 'Sit down', pouf: 'Sit on the pouf', range: 'Cook at the range', fridge: 'Open the icebox', wardrobeF: 'Open the wardrobe', bathtub: 'Have a soak', washstand: 'Wash your face', tv: 'Watch the television', diningTable: 'Host a dinner party', trophyCase: 'Look at your trophies', bunkBed: 'Sleep in the bunk', bookcase: 'Read a book', computer: 'Use the computer · Borneo', fireplace: 'Warm your hands', fourPoster: 'Sleep in the four-poster', arcade: 'Play Glowball', barCart: 'Mix a fizzy drink', windowSeat: 'Sit and look outside', piano: 'Play the piano', gramophone: 'Wind the gramophone', radio: 'Listen to the radio', clock: 'Check the clock', wallClock: 'Check the clock', fishTank: 'Feed the fish', petBowl: 'Fill the bowls', toyBox: 'Get a toy out', tableLamp: 'Switch the lamp', candles: 'Light the candles' }[rec.t];
    const reach = def.mount === 'wall' ? 1.2 : def.mount === 'top' ? 0.6 : 0.9;
    if (use) this.game.interactions.add({ id: 'hf' + this.id + rec.id, loc: this.id, pos: { x: o.x + rec.x + Math.sin(rec.rot) * reach, y: 0, z: o.z + rec.z + Math.cos(rec.rot) * reach }, r: 1.5, prio: 0.3, label: (p) => (SEATS[rec.t] !== undefined && p.emote === 'bench' ? null : rec.t === 'diningTable' && this.game.parties && this.game.parties.at(this.id) ? null : rec.t === 'gramophone' && it.playing ? 'Stop the record' : rec.t === 'candles' ? (rec.off ? 'Light the candles' : 'Blow out the candles') : rec.t === 'tableLamp' ? (rec.off ? 'Switch on the lamp' : 'Switch off the lamp') : use), act: (p) => this.use(p, it) });
    obj.traverse((m) => { if (m.userData.swing || m.userData.spinY || m.userData.swim || m.userData.tick) (it.anim || (it.anim = [])).push(m); if (m.isMesh && m.material && m.material.emissive && m.material.emissive.getHex() > 0 && (rec.t === 'tableLamp' || rec.t === 'candles')) (it.glow || (it.glow = [])).push(m); });
    if (it.glow && rec.off) for (const m of it.glow) m.visible = false;
    if (rec.t === 'trophyCase') this.showTrophies(it);
    this.items.set(rec.id, it);
    return it;
  }
  despawn(id) {
    const it = this.items.get(id); if (!it) return;
    for (const c of it.cols) this.game.world.col.remove(c);
    this.game.interactions.remove('hf' + this.id + id);
    it.obj.parent && it.obj.parent.remove(it.obj);
    this.items.delete(id);
  }
  /** The room's own fixed pieces (beds, bookcases, the show-house clocks and window seats), measured once from their
   *  shapes, so a piece you place, or one kept from an older save, never ends up inside them. */
  fixedPieces() {
    if (this._fixed) return this._fixed;
    const out = this._fixed = [], bb = new THREE.Box3();
    const add = (t, x, z, rot, cfg) => {
      const p = createProp(t, cfg); p.updateMatrixWorld(true); bb.setFromObject(p);
      const c = Math.cos(rot), s = Math.sin(rot), cx = (bb.max.x + bb.min.x) / 2, cz = (bb.max.z + bb.min.z) / 2, y = cfg.y || 0;
      const hx = (bb.max.x - bb.min.x) / 2, hz = (bb.max.z - bb.min.z) / 2;
      out.push({ t, x: x + cx * c + cz * s, z: z - cx * s + cz * c, hx, hz, c, s, ex: Math.abs(c) * hx + Math.abs(s) * hz, ez: Math.abs(s) * hx + Math.abs(c) * hz, wall: cfg.y !== undefined, y0: y + bb.min.y, y1: y + bb.max.y });
    };
    for (const [t, x, z, rot, cfg] of this.D.furniture) if (!MOVABLE.has(t) && !/rug|Rug/.test(t)) add(t, x, z, rot, cfg || {});
    for (const s of this.D.seats || []) if (s[3] !== null) add(s[3] || 'chair', s[0], s[1], s[2], {});
    return out;
  }
  /** What's in the way among the fixed pieces, by name, or null. */
  fixedClash(t, x, z, rot, y, loose = 1) {
    const def = FURNITURE[t]; if (!def || def.rug || def.mount === 'top') return null;
    const nm = (fp) => { const n = (FURNITURE[fp.t] ? FURNITURE[fp.t].name : fp.t.replace(/([A-Z])/g, ' $1')).toLowerCase().replace('painting: ', ''); return n.startsWith('the ') ? n : 'the ' + n; };
    if (def.mount === 'wall') {
      const [side, u] = this.wallOf({ x, z }), lo = y - def.hh, hi = y + def.hh, W2 = this.D.w / 2, D2 = this.D.d / 2;
      for (const fp of this.fixedPieces()) {
        if (lo >= fp.y1 || hi <= fp.y0) continue;
        // hung on that wall, or standing tall against it
        const near = side === 'back' ? fp.z - fp.ez < -D2 + 0.2 : side === 'front' ? fp.z + fp.ez > D2 - 0.2 : side === 'left' ? fp.x - fp.ex < -W2 + 0.2 : fp.x + fp.ex > W2 - 0.2;
        if (!near) continue;
        const u2 = side === 'back' || side === 'front' ? fp.x : fp.z, hw2 = side === 'back' || side === 'front' ? fp.ex : fp.ez;
        if (Math.abs(u - u2) < def.hw + hw2 * loose) return `That's where ${nm(fp)} is`;
      }
      return null;
    }
    const r = def.r * 0.75;
    for (const fp of this.fixedPieces()) {
      if (fp.wall || fp.y1 < 0.05) continue;
      const dx = x - fp.x, dz = z - fp.z, lx = dx * fp.c - dz * fp.s, lz = dx * fp.s + dz * fp.c;
      if (Math.hypot(lx - clamp(lx, -fp.hx * loose, fp.hx * loose), lz - clamp(lz, -fp.hz * loose, fp.hz * loose)) < r * loose) return `Too close to ${nm(fp)}`;
    }
    return null;
  }
  /** After loading: a piece that now overlaps one of the room's fixed pieces goes into storage, with anything standing
   *  on it, and you hear about it the next time you walk in. */
  clearFixed() {
    const d = this.data, out = [];
    for (const rec of d.items) { const def = FURNITURE[rec.t]; if (def && this.fixedClash(rec.t, rec.x, rec.z, rec.rot, rec.y || def.y || 0, 0.8)) out.push(rec); } // a little give, so a piece that was fine before stays put
    if (!out.length) return;
    const gone = d.items.filter((r) => out.includes(r) || out.some((o) => r.on === o.id));
    for (const rec of gone) { this.despawn(rec.id); d.stored[rec.t] = (d.stored[rec.t] || 0) + 1; }
    d.items = d.items.filter((r) => !gone.includes(r));
    this.bumped = (this.bumped || 0) + gone.length;
  }
  /** Where the first table stands (decor sits on it), in room coordinates. */
  tableAt() { for (const it of this.items.values()) if (it.rec.t === 'table') return it.rec; return null; }
  has(t) { for (const it of this.items.values()) if (it.rec.t === t) return it; return null; }
  firstOf(t) { const it = this.has(t); return it ? { x: this.home.origin.x + it.rec.x, z: this.home.origin.z + it.rec.z, rot: it.rec.rot } : null; }
  applySurfaces() {
    const d = this.data, s = this.home.surf; if (!s) return;
    const wp = d.wallPat && d.wallPat !== 'plain' && WALL_PATTERNS[d.wallPat] ? d.wallPat : null, fp = d.floorPat && d.floorPat !== 'plain' && FLOOR_PATTERNS[d.floorPat] ? d.floorPat : null;
    for (const m of s.wall) { const g = m.geometry.parameters || {}; m.material = wp && !(wp === 'wainscot' && m.userData.lintel) ? patternMat('wall', wp, d.wall, Math.max(g.width || 1, g.depth || 1), g.height || 4, !!m.geometry.userData.suv) : M('room', d.wall); }
    for (const m of s.posts || []) m.material = M('room', d.wall);
    for (const m of s.floor) { const g = m.geometry.parameters || {}; m.material = fp ? patternMat('floor', fp, d.floor, g.width || 1, g.depth || 1, !!m.geometry.userData.suv) : M('boards', d.floor); }
    for (const m of s.lines || []) m.visible = !fp;
    for (const m of s.trim) m.material = M('enamel', d.trim);
  }
  /** Comfort from furnishing: variety beyond the starter set, and a room painted to your taste. */
  comfortBonus() {
    const d = this.data, kinds = new Set(d.items.map((r) => r.t));
    let b = clamp(Math.floor((kinds.size - 6) * 0.6), 0, 10);
    if (d.wall !== this.D.wall || d.floor !== this.D.floor || d.trim !== this.D.trim) b += 1;
    return b;
  }

  use(p, it) {
    const g = this.game, A = g.audio, t = it.rec.t;
    p.anim.play('interact', 0.6);
    if (t === 'piano') {
      const tune = pick(Math.random, TUNES);
      tune.forEach((s, i) => A.tone(392 * 2 ** (s / 12), 0.7, { type: 'triangle', vol: 0.1, delay: i * 0.24 }));
      tune.forEach((s, i) => i % 2 || A.tone(196 * 2 ** (s / 12), 0.9, { type: 'sine', vol: 0.06, delay: i * 0.24 }));
      g.toast(p, '🎹 ♪ ♫ ♪'); p.anim.play('tinker', 2);
      if (!this.data.played) { this.data.played = true; g.toast(p, 'The house sounds lived in.'); }
    } else if (t === 'gramophone') { it.playing = !it.playing; it.beat = 0; g.toast(p, it.playing ? '🎺 A crackly old waltz fills the house.' : 'The record winds down.'); }
    else if (t === 'radio') { A.burst(0.5, { vol: 0.06, freq: 2000 }); g.toast(p, `📻 Valley Wireless: ${pick(Math.random, NEWS)} Tomorrow – ${g.weather.forecastText()}.`); }
    else if (t === 'clock') { g.toast(p, `🕰️ ${fmtTime(g.state.hour)}`); A.sfx('chime'); }
    else if (t === 'petBowl') {
      const P = g.pets, day = g.state.day, home = P ? P.list.filter((q) => q.loc === this.id) : [];
      if (!home.length) { g.toast(p, 'You fill the bowls. Now all you need is a pet.'); return; }
      if (this.data.bowlDay === day) { g.toast(p, 'The bowls are still full from earlier.'); return; }
      this.data.bowlDay = day; A.sfx('pickup');
      for (const q of home) { if (q.rec.needs) q.rec.needs.food = 1; if (q.rec.bond && P.daily(q.rec, 'bowl', p.slot)) P.addBond(q, p.slot, 1.5); q.goal = { x: this.home.origin.x + it.rec.x, z: this.home.origin.z + it.rec.z + 0.5 }; q.state = 'eat'; q.stateT = 3; }
      g.toast(p, `${home.map((q) => q.rec.name).join(' and ')} come${home.length > 1 ? '' : 's'} running for dinner. ♥`);
    }
    else if (t === 'wallClock') { g.toast(p, `🕒 ${fmtTime(g.state.hour)}`); A.sfx('tick'); }
    else if (t === 'tableLamp' || t === 'candles') { it.rec.off = !it.rec.off; for (const m of it.glow || []) m.visible = !it.rec.off; A.sfx('click'); }
    else if (t === 'toyBox') {
      const P = g.pets, home = P ? P.list.filter((q) => q.loc === this.id) : [];
      A.sfx('pickup');
      if (!home.length) { g.toast(p, 'You find a squeaky porcelain duck. Squeak.'); return; }
      for (const q of home) { q.rec.needs.fun = Math.min(1, q.rec.needs.fun + 0.3); if (P.daily(q.rec, 'toy', p.slot)) P.addBond(q, p.slot, 1); q.goal = null; q.state = q.rec.look.kind === 'cat' ? 'pounce' : 'happy'; q.stateT = 2; q.zoom = 2; }
      g.toast(p, `You toss a toy out. ${home.map((q) => q.rec.name).join(' and ')} pounce${home.length > 1 ? '' : 's'} on it. ♥`);
    }
    else if (SEATS[t] !== undefined) { this.sit(p, it); if (t === 'windowSeat') g.toast(p, `🪟 ${pick(Math.random, ['Clouds drift over the valley.', 'A gull glides past the window.', 'You watch the light change for a while.', 'Somewhere a dog is barking at a leaf.'])}`); return; }
    else if (t === 'range') { g.kitchen.open(p); return; }
    else if (t === 'craftTable') { g.crafting.open(p); return; }
    else if (t === 'woodStove') { g.toast(p, '🔥 The stove ticks and glows. Toasty toes.'); A.burst(0.5, { vol: 0.04, freq: 500 }); for (const q of g.players) if (q && q.loc === this.id && this.data.fireDay !== g.state.day) g.kitchen && g.kitchen.buff(q, 'rested', 2); this.data.fireDay = g.state.day; }
    else if (t === 'snowGlobe') { g.toast(p, `❄️ ${pick(Math.random, ['A tiny blizzard swirls round a tiny tree.', 'Snow settles on the little village. Peaceful.', 'You shake it again. And again.'])}`); A.sfx('chime'); }
    else if (t === 'birdcage') { [0, 7, 12, 7, 16].forEach((s2, i) => A.tone(1046 * 2 ** (s2 / 12), 0.12, { type: 'sine', vol: 0.05, delay: i * 0.11 })); g.toast(p, '🐦 The songbird trills back at you.'); }
    else if (t === 'fridge') { g.pantry.open(p); return; }
    else if (t === 'wardrobeF') { g.wardrobe.open(p); return; }
    else if (t === 'bunkBed') { g.economy.sleep(p); return; }
    else if (t === 'diningTable') { this.partyMenu(p); return; }
    else if (t === 'bathtub') {
      const P = g.pets, pets = P ? P.list.filter((q) => q.loc === this.id) : [];
      const soak = () => { A.burst(0.7, { vol: 0.05, freq: 900 }); p.rec.health = p.rec.maxHealth; p.ch.face.expression = 'happy'; p.exprT = 3; const k = 'bath' + p.slot; if (this.data[k] !== g.state.day) { this.data[k] = g.state.day; g.kitchen && g.kitchen.buff(p, 'rested', 3); g.toast(p, '🛁 A long soak with far too many bubbles. You feel wonderful (well rested for 3 hours).'); } else g.toast(p, '🛁 Another soak. Your fingers have gone wrinkly.'); };
      if (!pets.length) { soak(); return; }
      p.dialog = { kind: 'shop', title: 'Bath time', sub: this.D.name, sel: 0, text: 'Fill the tub with warm water and lots of bubbles.', options: [{ label: '🛁 Have a soak yourself', fn: () => { g.dialogue.close(p); soak(); } }, ...pets.map((q) => ({ label: `🧼 Bath ${q.rec.name}`, hint: q.rec.cleanDay === g.state.day ? 'Already sparkling today.' : '', fn: () => { g.dialogue.close(p); P.bathe(q, p); } })), { label: 'Not now', fn: () => g.dialogue.close(p) }] };
      return;
    }
    else if (t === 'washstand') { A.sfx('pickup'); p.ch.face.expression = 'happy'; p.exprT = 2; g.toast(p, '🪥 Fresh as a daisy.'); }
    else if (t === 'tv') { A.burst(0.3, { vol: 0.04, freq: 1500 }); g.toast(p, `📺 ${pick(Math.random, SHOWS)}`); }
    else if (t === 'bookcase') {
      const b = pick(Math.random, BOOKS); p.anim.play('think', 1.6); A.sfx('tick');
      g.toast(p, `📖 “${b[0]}” – ${b[1]}`);
      const k = 'read' + p.slot; if (this.data[k] !== g.state.day) { this.data[k] = g.state.day; g.skills && g.skills.gain(p, 'explorer', 2); }
    }
    else if (t === 'trophyCase') { const T = this.trophies(), got = T.filter((x) => x[1]); this.showTrophies(it); A.sfx(got.length ? 'chime' : 'tick'); g.toast(p, got.length ? `🏆 ${got.length}/${T.length}: ${got.map((x) => x[0]).join(' · ')}` : '🏆 Empty shelves, for now. Win a match, earn three stars at Tidewater, finish the star chart…'); const next = T.find((x) => !x[1]); if (next && got.length) g.toast(p, `Next: ${next[0]} – ${next[2]}`); }
    else if (t === 'computer') { if (g.borneo) g.borneo.open(p, this.id); return; }
    else if (t === 'fourPoster') { g.economy.sleep(p); return; }
    else if (t === 'fireplace') { g.toast(p, '🔥 The fire crackles. Toasty.'); A.burst(0.6, { vol: 0.05, freq: 600 }); for (const q of g.players) if (q && q.loc === this.id && this.data.fireDay !== g.state.day) g.kitchen && g.kitchen.buff(q, 'rested', 2); this.data.fireDay = g.state.day; }
    else if (t === 'arcade') { const sc = 100 * Math.floor(1 + Math.random() * 60); const best = this.data.arcade || 0; [0, 4, 7, 12].forEach((s2, i) => A.tone(523 * 2 ** (s2 / 12), 0.12, { type: 'square', vol: 0.05, delay: i * 0.09 })); g.toast(p, sc > best ? `🕹️ Glowball: ${sc} – new high score!` : `🕹️ Glowball: ${sc} (best ${best})`); if (sc > best) this.data.arcade = sc; p.anim.play('tinker', 1.5); }
    else if (t === 'barCart') { g.toast(p, '🍸 Fizzy elderflower, two straws. Cheers!'); A.sfx('pickup'); }
    else if (t === 'fishTank') { g.toast(p, '🐠 The fish does a happy little loop.'); it.fed = 2; A.sfx('tick'); }
  }
  /** Sit on a sofa, chair or pouf (two can share a sofa). Moving stands you up again. */
  sit(p, it) {
    const o = this.home.origin, r = it.rec, wide = r.t === 'sofa' || r.t === 'sectional', lat = wide ? (p.slot ? 0.45 : -0.45) : 0, f = SEATS[r.t];
    const cs = Math.cos(r.rot), sn = Math.sin(r.rot);
    this.game.cozy.sitAt(p, { x: o.x + r.x + cs * lat + sn * f, z: o.z + r.z - sn * lat + cs * f, rot: r.rot, y: 0, out: 1.0, ...(r.t === 'deckChair' ? { seatY: 0.33, recline: 0.42 } : {}) }, it.cols[0]);
  }
  /** Trophies shown in the trophy cabinet: [name, earned, how]. */
  trophies() {
    const st = this.game.state, pk = st.park || {}, w = pk.wins || {}, cz = st.cozy || {}, dn = st.diner || {}, an = Object.values(pk.animals || {});
    return [
      ['🎾 Court Cup', (w.tennis || 0) > 0, 'beat Rafe at tennis'], ['🏓 Paddle Plate', (w.pickle || 0) > 0, 'beat Dot at pickleball'],
      ['🍲 Three-Star Shift', (dn.bestStars || 0) >= 3, 'earn three stars in a Tidewater shift'], ['🧡 Cozy Ribbon', (cz.cards || 0) >= 5, 'finish five Cozy Cards'],
      ['🔭 Star Chart', Object.keys(cz.stars || {}).length >= 12, 'find all twelve constellations'], ['🐑 Friend of the Paddock', an.length >= 10 && an.every((a) => a.love >= 3), 'befriend every animal at the park'],
      ['🥳 Party Cup', ((st.parties || {}).stars3 || 0) > 0, 'throw a three-star party'], ['💖 Best Friend', NPCS.some((n) => ((st.npcs || {})[n.id] || { friendship: [] }).friendship.some((f) => f >= 10)), 'become best friends with a resident'],
      ['🏡 Landlord\'s Key', Object.keys((st.houses || {}).owned || {}).length >= 2, 'own two more houses'], ['🐟 Moonscale Mount', !!(st.fishLog && st.fishLog.moonscale), 'catch the Moonscale'],
    ];
  }
  showTrophies(it) { const T = this.trophies(); it.obj.traverse((m) => { if (m.name === 'cups') m.children.forEach((c, i) => (c.visible = !!(T[i] && T[i][1]))); }); }
  partyMenu(p) { if (this.game.parties) this.game.parties.plan(p, this.id); }
  // ------------------------------------------------------------ decorating mode (p.build with home: true)
  // Floor pieces stand on a quarter-metre grid; rugs go under things; wall pieces snap to the wall you face
  // ([left][right] raise and lower them); tabletop pieces need a table, desk or dresser and ride along when it
  // moves. Point at a placed piece to pick it up and move it ([tool]), copy it ([act]) or reglaze it ([up]).
  open(p) {
    const g = this.game;
    if (p.loc !== this.id) { g.toast(p, 'Decorate from inside the house.'); return; }
    if (!this.owned()) { g.toast(p, 'This house isn\'t yours yet – it\'s listed on Borneo.'); return; }
    if (p.dialog) g.dialogue.close(p); if (p.menuOpen) g.device.close(p);
    const last = this.data.last && this.data.last[p.slot];
    p.build = { home: true, house: this.id, idx: last && FURN_ORDER.includes(last) ? FURN_ORDER.indexOf(last) : Math.max(0, FURN_ORDER.indexOf('chair')), /* first time: a modest chair, not the ◈320 sofa */ rot: Math.round(p.yaw / STEP) * STEP, ci: 0, ghost: null, x: 0, z: 0, y: 0, wy: null, why: null, target: null, held: null, fine: !!this.data.fine };
    p.uiGrace = 0.25;
    this.makeGhost(p); g.audio.sfx('click');
    if (!this.data.seen) { this.data.seen = true; g.banner(p, '🛋️ Decorating', 'Place furniture anywhere in the house. Point at a piece to move it, copy it or reglaze it. Paintings snap to walls; vases and lamps go on tables.'); }
  }
  close(p) {
    const b = p.build; if (!b) return;
    if (b.held) this.unhold(p, true);
    if (b.ghost) b.ghost.parent && b.ghost.parent.remove(b.ghost);
    if (b.mark) b.mark.parent && b.mark.parent.remove(b.mark);
    p.build = null; p.uiGrace = 0.25;
  }
  def(p) { return FURNITURE[FURN_ORDER[p.build.idx]]; }
  color(p) { const d = this.def(p); return d.colors[p.build.ci % d.colors.length]; }
  step(p) { return p.build.fine ? Math.PI / 12 : STEP; }
  makeGhost(p) {
    const b = p.build, t = FURN_ORDER[b.idx];
    if (b.ghost) b.ghost.parent.remove(b.ghost);
    const gh = createProp(t, { color: this.color(p) });
    gh.traverse((o) => { if (o.isMesh) { o.material = okMat; o.castShadow = false; o.receiveShadow = false; } });
    gh.renderOrder = 2; this.root.add(gh); b.ghost = gh; b.wy = null;
    if (!b.mark) { b.mark = this.ring.clone(); this.root.add(b.mark); }
    (this.data.last || (this.data.last = {}))[p.slot] = t;
  }
  /** Choose another piece: anything you were carrying goes to storage first. */
  choose(p, idx) {
    const b = p.build, g = this.game;
    if (b.held) { const it = this.unhold(p, false); g.toast(p, `${it.def.icon} ${it.def.name} put in storage`); }
    b.idx = idx; b.ci = 0; this.makeGhost(p);
  }
  control(p, pressed) {
    const g = this.game, b = p.build, o = this.home.origin;
    if (p.loc !== this.id) return this.close(p);
    if (pressed.back || pressed.menu) { this.close(p); g.toast(p, 'Done decorating.'); return; }
    if (pressed.lb || pressed.rb) { this.choose(p, (b.idx + (pressed.rb ? 1 : -1) + FURN_ORDER.length) % FURN_ORDER.length); g.audio.sfx('tick'); }
    const t = FURN_ORDER[b.idx], def = this.def(p);
    if (pressed.left || pressed.right) {
      if (def.mount === 'wall') b.wy = clamp((b.wy ?? def.y) + (pressed.right ? -0.25 : 0.25), 0.9 + def.hh, this.D.h - 0.15 - def.hh);
      else b.rot += pressed.right ? -this.step(p) : this.step(p);
      g.audio.sfx('tick');
    }
    if (pressed.up) {
      if (b.target) { this.recolour(p, b.target); return; }
      b.ci++; this.makeGhost(p); g.audio.sfx('tick');
    }
    if (pressed.down) { this.catalogue(p); return; }
    // where the ghost goes, by kind of piece
    const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw), px = p.pos.x - o.x, pz = p.pos.z - o.z;
    b.y = 0; b.on = null;
    if (def.mount === 'wall') this.aimWall(p, def, px + fx * 1.6, pz + fz * 1.6);
    else if (def.mount === 'top') this.aimTop(p, def, px + fx * 1.0, pz + fz * 1.0);
    else { const d = 1.0 + def.r, q = this.data.free ? 20 : 4; b.x = Math.round((px + fx * d) * q) / q; b.z = Math.round((pz + fz * d) * q) / q; }
    b.why = b.why0 || this.check(t, b.x, b.z, b.rot, b.held && b.held.rec, b.y, b.on);
    b.target = b.held ? null : this.pickTarget(p);
    b.ghost.position.set(b.x, b.y + (def.mount ? 0 : 0.02), b.z); b.ghost.rotation.y = b.rot;
    const m = b.why ? badMat : okMat;
    if (b.ghost.userData.m !== m) { b.ghost.traverse((q) => { if (q.isMesh) q.material = m; }); b.ghost.userData.m = m; b.mark.material = m; }
    b.ghost.visible = !b.target;
    const ry = (it) => (it.def.mount === 'wall' ? 0.05 : (it.rec.y || 0) + 0.03);
    if (b.target) { b.mark.position.set(b.target.rec.x, ry(b.target), b.target.rec.z); b.mark.scale.setScalar(b.target.def.r || b.target.def.hw); b.mark.material = pickMat; b.ghost.userData.m = null; }
    else { b.mark.position.set(b.x, def.mount === 'top' ? b.y + 0.03 : 0.05, b.z); b.mark.scale.setScalar(def.r || def.hw); }
    if (pressed.act) { if (b.target) this.copy(p, b.target); else this.place(p); }
    if (pressed.tool) { if (b.held) { const it = this.unhold(p, false); g.toast(p, `${it.def.icon} ${it.def.name} moved to storage`); g.audio.sfx('pickup'); } else if (b.target) this.grab(p, b.target); }
  }
  /** Snap to the wall nearest the aim point: position along it, facing into the room. */
  aimWall(p, def, ax, az) {
    const b = p.build, W2 = this.D.w / 2, D2 = this.D.d / 2;
    const walls = [['back', az + D2], ['front', D2 - az], ['left', ax + W2], ['right', W2 - ax]].sort((a, c) => a[1] - c[1]);
    const [side, dist] = walls[0], u = Math.round((side === 'left' || side === 'right' ? az : ax) * 4) / 4;
    b.side = side; b.u = u; b.y = b.wy ?? def.y; b.why0 = dist > 2.2 ? 'Face a wall' : null;
    if (side === 'back') { b.x = u; b.z = -D2 + 0.01; b.rot = 0; } else if (side === 'front') { b.x = u; b.z = D2 - 0.01; b.rot = Math.PI; }
    else if (side === 'left') { b.x = -W2 + 0.01; b.z = u; b.rot = Math.PI / 2; } else { b.x = W2 - 0.01; b.z = u; b.rot = -Math.PI / 2; }
  }
  wallOf(rec) { const W2 = this.D.w / 2, D2 = this.D.d / 2; return Math.abs(rec.z + D2) < 0.1 ? ['back', rec.x] : Math.abs(rec.z - D2) < 0.1 ? ['front', rec.x] : Math.abs(rec.x + W2) < 0.1 ? ['left', rec.z] : ['right', rec.z]; }
  /** Find the table, desk or dresser under the aim point and stand the piece on it. */
  aimTop(p, def, ax, az) {
    const b = p.build; let best = null, bd = 1e9, loc = null;
    for (const it of this.items.values()) {
      const s = it.def; if (!s.top) continue;
      const dx = ax - it.rec.x, dz = az - it.rec.z, c = Math.cos(-it.rec.rot), sn = Math.sin(-it.rec.rot);
      const lx = dx * c + dz * sn, lz = -dx * sn + dz * c; let cx, cz, d;
      if (s.topR) { const rr = Math.max(0, s.topR - def.r * 0.6), dd = Math.hypot(lx, lz); d = Math.max(0, dd - rr); const k = dd > rr ? rr / dd : 1; cx = lx * k; cz = lz * k; }
      else { const [hx, hz, oz] = s.topBox, ex = Math.max(0.01, hx - def.r * 0.6), ez = Math.max(0.01, hz - def.r * 0.4); cx = clamp(lx, -ex, ex); cz = clamp(lz - oz, -ez, ez) + oz; d = Math.hypot(lx - cx, lz - cz); }
      if (d < 0.7 && d < bd) { bd = d; best = it; loc = [cx, cz]; }
    }
    if (!best) { b.x = Math.round(ax * 4) / 4; b.z = Math.round(az * 4) / 4; b.y = 0; b.why0 = 'Needs a table, desk or dresser'; return; }
    const c = Math.cos(best.rec.rot), sn = Math.sin(best.rec.rot), [lx, lz] = loc;
    b.x = Math.round((best.rec.x + lx * c + lz * sn) * 20) / 20; b.z = Math.round((best.rec.z - lx * sn + lz * c) * 20) / 20;
    b.y = best.def.top; b.on = best.rec.id; b.why0 = null;
  }
  /** Why a piece can't go here (room coordinates), or null. */
  check(t, x, z, rot, ignore, y = 0, on = null) {
    const g = this.game, def = FURNITURE[t], d = this.data, held = ignore && ignore.t === t;
    const have = d.stored[t] || 0;
    if (!have && !held && def.fig) return 'Win it from the capsule machine at the park';
    if (!have && !held && def.painted) return 'Paint one at an easel (Lighthouse Point, the Overlook, the pier, the meadow)';
    if (!have && !held && def.archive) return 'A keepsake for completing a gallery at the Marrow Archive';
    if (!have && !held && def.crafted) return 'Craft it at a workbench (the workshop, or a crafting table)';
    if (!have && !held && def.borneo) return def.set ? `Part of the ${SETS[def.set].name} collection – order it on Borneo${SETS[def.set].season === null ? ' with star fragments' : ' in its season'}` : 'Order it on Borneo (use a computer)';
    if (!have && !held && g.state.funds < furnCost(g, def)) return `Needs ${fmtMoney(furnCost(g, def))}`;
    if (!held && d.items.length >= MAX_ITEMS) return 'The house is full – store something first';
    if (def.mount === 'wall') return this.checkWall(def, x, z, ignore, y || def.y);
    if (def.mount === 'top') {
      for (const it of this.items.values()) if (it.rec !== ignore && it.def.mount === 'top' && it.rec.on === on && Math.hypot(it.rec.x - x, it.rec.z - z) < (def.r + it.def.r) * 0.85) return `Too close to the ${it.def.name.toLowerCase()}`;
      return null;
    }
    const c0 = Math.abs(Math.cos(rot)), s0 = Math.abs(Math.sin(rot));
    const ex = def.box ? c0 * def.box[0] + s0 * def.box[1] : def.r * 0.8, ez = def.box ? s0 * def.box[0] + c0 * def.box[1] : def.r * 0.8;
    if (Math.abs(x) > this.D.w / 2 - ex - 0.05 || Math.abs(z) > this.D.d / 2 - ez - 0.05) return 'Against the wall';
    if (!def.rug || t === 'petBed' || t === 'petBowl') for (const [cx, cz, cr] of this.keep) if (Math.hypot(x - cx, z - cz) < cr + def.r * 0.7) return cz > this.D.d / 2 - 2 ? 'Keep the doorway clear' : 'Keep that spot clear';
    { const why = this.fixedClash(t, x, z, rot, 0); if (why) return why; }
    if (def.rug) {
      if (t === 'petBed' || t === 'petBowl') for (const it of this.items.values()) if (it.rec !== ignore && (it.rec.t === 'petBed' || it.rec.t === 'petBowl') && Math.hypot(it.rec.x - x, it.rec.z - z) < (def.r + it.def.r) * 0.8) return 'Too close to the other one';
      return null; // rugs go under things
    }
    const o = this.home.origin, r = def.r * 0.75;
    for (const c of g.world.col.near(o.x + x, o.z + z, r + 4, this.id)) {
      if (c.homeFurn) continue;
      const wx = o.x + x, wz = o.z + z;
      if (c.type === 'circle') { if (Math.hypot(wx - c.x, wz - c.z) < c.r + r) return 'Something is in the way'; continue; }
      const dx = wx - c.x, dz = wz - c.z, lx = dx * c.cos - dz * c.sin, lz = dx * c.sin + dz * c.cos;
      const ex2 = lx - clamp(lx, -c.hx, c.hx), ez2 = lz - clamp(lz, -c.hz, c.hz);
      if (Math.hypot(ex2, ez2) < r && c.y1 < 4) return 'Something is in the way';
    }
    for (const it of this.items.values()) if (it.rec !== ignore && !it.def.rug && !it.def.mount && Math.hypot(it.rec.x - x, it.rec.z - z) < (def.r + it.def.r) * 0.72) return `Too close to the ${it.def.name.toLowerCase()}`;
    for (const q of g.players) if (q && q.loc === this.id && Math.hypot(q.pos.x - o.x - x, q.pos.z - o.z - z) < def.r * 0.7 + 0.3) return 'Step back a little';
    return null;
  }
  checkWall(def, x, z, ignore, y) {
    const [side, u] = this.wallOf({ x, z }), lo = y - def.hh, hi = y + def.hh;
    const len = side === 'left' || side === 'right' ? this.D.d / 2 : this.D.w / 2;
    if (Math.abs(u) > len - def.hw - 0.1) return 'Too close to the corner';
    if (side === 'front' && Math.abs(u) < 1.4 + def.hw) return 'Keep the doorway clear';
    if ((side === 'left' || side === 'right') && lo < 2.9 && hi > 1.1) for (const wz of [-this.D.d / 4, this.D.d / 4]) if (Math.abs(u - wz) < 0.85 + def.hw) return 'That\'s a window';
    if (this.id === 'home' && side === 'back' && Math.abs(u + 4) < 0.6 + def.hw && lo < 2.6 && hi > 1.1) return 'Marguerite\'s painting hangs there';
    { const why = this.fixedClash(FURN_ORDER.find((k) => FURNITURE[k] === def) || '', x, z, 0, y); if (why) return why; }
    for (const it of this.items.values()) {
      if (it.rec === ignore || it.def.mount !== 'wall') continue;
      const [s2, u2] = this.wallOf(it.rec);
      if (s2 === side && Math.abs(u - u2) < def.hw + it.def.hw && lo < it.rec.y + it.def.hh && hi > it.rec.y - it.def.hh) return `Too close to the ${it.def.name.toLowerCase().replace('painting: ', '')}`;
    }
    // tall furniture standing against the wall
    const o = this.home.origin, nx = side === 'left' ? 1 : side === 'right' ? -1 : 0, nz = side === 'back' ? 1 : side === 'front' ? -1 : 0;
    const tx = side === 'left' || side === 'right' ? 0 : 1, tz = 1 - tx;
    for (let k = -1; k <= 1; k++) {
      const wx = o.x + x + nx * 0.35 + tx * k * def.hw, wz = o.z + z + nz * 0.35 + tz * k * def.hw;
      for (const c of this.game.world.col.near(wx, wz, 3, this.id)) {
        if (c.y1 <= lo || c.y1 > 4) continue;
        let inside;
        if (c.type === 'circle') inside = Math.hypot(wx - c.x, wz - c.z) < c.r + 0.1;
        else { const dx = wx - c.x, dz = wz - c.z, lx = dx * c.cos - dz * c.sin, lz = dx * c.sin + dz * c.cos; inside = Math.abs(lx) < c.hx + 0.1 && Math.abs(lz) < c.hz + 0.1; }
        if (inside) return 'Something tall is in the way';
      }
    }
    return null;
  }
  /** The piece under the ghost, of the same kind as the one you're holding (floor, rug, wall or tabletop). */
  pickTarget(p) {
    const b = p.build, def = this.def(p), mode = def.mount || (def.rug ? 'rug' : 'floor'); let best = null, bd = 1e9;
    for (const it of this.items.values()) {
      const m2 = it.def.mount || (it.def.rug ? 'rug' : 'floor'); if (m2 !== mode) continue;
      let d;
      if (mode === 'wall') { if (Math.abs((it.rec.y || 0) - b.y) > it.def.hh + 0.4) continue; d = Math.hypot(it.rec.x - b.x, it.rec.z - b.z) - it.def.hw; }
      else d = Math.hypot(it.rec.x - b.x, it.rec.z - b.z) - it.def.r * (mode === 'rug' ? 0.6 : mode === 'top' ? 1 : 0.8);
      if (d < (mode === 'top' ? 0.08 : 0.2) && d < bd) { bd = d; best = it; }
    }
    return best;
  }
  place(p) {
    const g = this.game, b = p.build, t = FURN_ORDER[b.idx], def = FURNITURE[t], d = this.data;
    if (b.why) { g.toast(p, b.why); g.audio.sfx('bump', p.pos); return; }
    let paid = 0, rec, placedFromHeld = null;
    const rot = ((b.rot % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    if (b.held) { // put down the piece you're carrying, and anything that was standing on it
      const h = b.held; rec = h.rec; b.held = null;
      placedFromHeld = { k: 'move', id: rec.id, orig: { ...h.orig }, kids: h.kids.map((k) => ({ ...k.rec })) };
      const dr = rot - h.orig.rot; Object.assign(rec, { x: b.x, z: b.z, rot, y: b.y || undefined, on: b.on || undefined, color: this.color(p) });
      d.items.push(rec);
      for (const k of h.kids) { const c = Math.cos(rot), s = Math.sin(rot); k.rec.x = rec.x + k.lx * c + k.lz * s; k.rec.z = rec.z - k.lx * s + k.lz * c; k.rec.rot += dr; d.items.push(k.rec); this.spawn(k.rec); }
    } else {
      if (d.stored[t]) { d.stored[t]--; if (!d.stored[t]) delete d.stored[t]; } else { paid = furnCost(g, def); g.state.funds -= paid; }
      rec = { id: d.next++, t, x: b.x, z: b.z, rot, color: this.color(p) };
      if (b.y) rec.y = b.y; if (b.on) rec.on = b.on;
      d.items.push(rec);
    }
    this.hist.push(placedFromHeld || { k: 'place', id: rec.id, paid });
    const it = this.spawn(rec); it.obj.scale.setScalar(0.01); it.pop = 0;
    g.audio.sfx('build'); g.input.rumble(p.source, 0.2, 70); p.anim.play('interact', 0.4);
    g.toast(p, paid ? `${def.icon} ${def.name} placed · −${fmtMoney(paid)}` : `${def.icon} ${def.name} placed`, paid ? 'money' : undefined);
    p.rec.xp.builder = (p.rec.xp.builder || 0) + 1;
    this.changed(t);
  }
  /** Pick a placed piece up to carry it somewhere else (things standing on it come too). */
  grab(p, it) {
    const g = this.game, b = p.build, d = this.data, rec = it.rec;
    const kids = d.items.filter((k) => k.on === rec.id).map((k) => { const dx = k.x - rec.x, dz = k.z - rec.z, c = Math.cos(rec.rot), s = Math.sin(rec.rot); return { rec: k, lx: dx * c - dz * s, lz: dx * s + dz * c }; });
    for (const k of kids) this.despawn(k.rec.id);
    d.items = d.items.filter((r) => r !== rec && r.on !== rec.id);
    this.despawn(rec.id);
    b.held = { rec, kids, orig: { ...rec } };
    b.idx = FURN_ORDER.indexOf(rec.t); b.ci = Math.max(0, it.def.colors.indexOf(rec.color)); b.rot = rec.rot; this.makeGhost(p); b.wy = rec.y || null;
    g.audio.sfx('pickup'); p.anim.play('interact', 0.4);
    g.toast(p, `✋ Moving the ${it.def.name.toLowerCase()}${kids.length ? ` (and what's on it)` : ''}`);
    this.changed(rec.t);
  }
  /** Stop carrying: back where it was (restore) or into storage. */
  unhold(p, restore) {
    const b = p.build, h = b.held, d = this.data; b.held = null;
    if (restore) { Object.assign(h.rec, h.orig); d.items.push(h.rec); this.spawn(h.rec); for (const k of h.kids) { d.items.push(k.rec); this.spawn(k.rec); } this.changed(h.rec.t); return this.items.get(h.rec.id); }
    this.hist.push({ k: 'store', recs: [{ ...h.orig }, ...h.kids.map((k) => ({ ...k.rec }))] });
    for (const r of [h.rec, ...h.kids.map((k) => k.rec)]) d.stored[r.t] = (d.stored[r.t] || 0) + 1;
    this.changed(h.rec.t);
    return { def: FURNITURE[h.rec.t] };
  }
  /** Eyedropper: hold another of the piece you're pointing at, in the same glaze. */
  copy(p, it) {
    const b = p.build; b.idx = FURN_ORDER.indexOf(it.rec.t); b.ci = Math.max(0, it.def.colors.indexOf(it.rec.color)); b.rot = it.rec.rot; this.makeGhost(p); b.wy = it.rec.y || null;
    this.game.audio.sfx('tick'); this.game.toast(p, `${it.def.icon} ${it.def.name} · ${it.rec.color} – place another`);
  }
  store(p, it) {
    const g = this.game, d = this.data, gone = d.items.filter((r) => r === it.rec || r.on === it.rec.id);
    this.hist.push({ k: 'store', recs: gone.map((r) => ({ ...r })) });
    d.items = d.items.filter((r) => !gone.includes(r));
    for (const r of gone) { this.despawn(r.id); d.stored[r.t] = (d.stored[r.t] || 0) + 1; }
    g.audio.sfx('pickup'); p.anim.play('interact', 0.4);
    g.toast(p, `${it.def.icon} ${it.def.name} moved to storage`);
    this.changed(it.rec.t);
  }
  recolour(p, it) {
    const cols = it.def.colors, rec = it.rec;
    this.hist.push({ k: 'paint', id: rec.id, color: rec.color });
    rec.color = cols[(cols.indexOf(rec.color) + 1) % cols.length];
    this.despawn(rec.id); this.spawn(rec);
    this.game.audio.sfx('tick'); p.anim.play('interact', 0.3);
    p.build.target = null;
  }
  /** Step back through this visit's changes: placing, moving, storing and reglazing. */
  undo(p) {
    const g = this.game, d = this.data, h = this.hist.pop();
    if (!h) { g.toast(p, 'Nothing to undo.'); return; }
    const find = (id) => d.items.find((r) => r.id === id);
    if (h.k === 'place') { const r = find(h.id); if (r) { d.items = d.items.filter((x) => x !== r && x.on !== r.id); this.despawn(r.id); if (h.paid) g.state.funds += h.paid; else d.stored[r.t] = (d.stored[r.t] || 0) + 1; } }
    else if (h.k === 'move') { const r = find(h.id); if (r) { for (const k of h.kids) { const kr = find(k.id); if (kr) { this.despawn(kr.id); Object.assign(kr, k); this.spawn(kr); } } this.despawn(r.id); Object.assign(r, h.orig); this.spawn(r); } }
    else if (h.k === 'paint') { const r = find(h.id); if (r) { r.color = h.color; this.despawn(r.id); this.spawn(r); } }
    else if (h.k === 'store') { for (const r of h.recs) { if (!d.stored[r.t]) continue; d.stored[r.t]--; if (!d.stored[r.t]) delete d.stored[r.t]; d.items.push(r); this.spawn(r); } }
    else if (h.k === 'surf') { d[h.key] = h.val; this.applySurfaces(); }
    else if (h.k === 'arrange') { const S = JSON.parse(h.snap); for (const id of [...this.items.keys()]) this.despawn(id); d.items = S.items; d.stored = S.stored; d.wall = S.wall; d.floor = S.floor; d.trim = S.trim; d.arranged = S.arranged; for (const r of d.items) if (FURNITURE[r.t]) this.spawn(r); this.applySurfaces(); }
    g.audio.sfx('tick'); g.toast(p, '↶ Undone'); this.changed('');
  }
  // ------------------------------------------------------------ ready-made arrangements
  arrangeMenu(p, first, back) {
    const g = this.game;
    const opts = ARRANGE_IDS.map((k) => { const A = ARRANGEMENTS[k]; return { label: `${A.icon} ${A.name}${this.data.arranged === k ? ' · current' : ''}`, hint: A.blurb, fn: () => { g.dialogue.close(p); this.arrange(p, k); } }; });
    opts.push({ label: first ? '⏳ Decide later' : '‹ Back', hint: first ? 'Any time: your device › Build › Furniture arrangements, or the decorate menu in the house.' : '', fn: () => { if (back) back(); else g.dialogue.close(p); if (first) g.toast(p, '🏡 Whenever you like: device › Build › Furniture arrangements.'); } });
    p.dialog = { kind: 'shop', title: first ? `Make ${this.D.name} yours` : 'Furniture arrangements', sub: this.D.name, sel: 0, options: opts,
      text: first ? 'Pick a ready-made arrangement to start with – or decide later. Your current pieces go into storage (nothing is lost), missing pieces are supplied, and you can switch or undo any time.' : 'Pick a ready-made look. Current pieces go into storage (nothing is lost) and missing pieces are supplied. Undo in the decorate menu puts everything back.' };
  }
  /** Swap in a ready-made arrangement. Everything but Marguerite's terminal goes to storage, then the arrangement is
   *  laid out from stored pieces first, with anything missing supplied. Pieces that don't fit are nudged or skipped. */
  arrange(p, key) {
    const g = this.game, d = this.data, A = ARRANGEMENTS[key], D = this.D, sx = D.w / 14, sz = D.d / 11, W2 = D.w / 2, D2 = D.d / 2;
    if (p && p.build) this.close(p);
    this.hist.push({ k: 'arrange', snap: JSON.stringify({ items: d.items, stored: d.stored, wall: d.wall, floor: d.floor, trim: d.trim, arranged: d.arranged }) });
    for (const r of d.items) { if (r.t === 'computer') continue; this.despawn(r.id); d.stored[r.t] = (d.stored[r.t] || 0) + 1; }
    d.items = d.items.filter((r) => r.t === 'computer');
    if (A.walls) { Object.assign(d, A.walls); this.applySurfaces(); }
    const ring = [[0, 0]]; for (let rr = 0.25; rr <= 1.75; rr += 0.25) for (let a = 0; a < 8; a++) ring.push([Math.cos(a * Math.PI / 4) * rr, Math.sin(a * Math.PI / 4) * rr]);
    const put = (t, cands, rot, y, on, color) => {
      const def = FURNITURE[t]; if (!def) return null;
      d.stored[t] = (d.stored[t] || 0) + 1; let at = null;
      for (const [x, z] of cands) if (!this.check(t, x, z, rot, null, y, on)) { at = [x, z]; break; }
      d.stored[t]--; if (!d.stored[t]) delete d.stored[t];
      if (!at) return null;
      if (d.stored[t]) { d.stored[t]--; if (!d.stored[t]) delete d.stored[t]; }
      const rec = { id: d.next++, t, x: at[0], z: at[1], rot, color: def.colors.includes(color) ? color : def.colors[0] };
      if (y) rec.y = y; if (on) rec.on = on;
      d.items.push(rec); const it = this.spawn(rec); it.obj.scale.setScalar(0.01); it.pop = -Math.random() * 0.6; return rec;
    };
    const recs = []; let ok = 0, skipped = 0;
    for (const P of A.items) {
      let rec = null;
      if (Array.isArray(P)) { const [t, x, z, rot, c] = P; rec = put(t, ring.map(([ox, oz]) => [x * sx + ox, z * sz + oz]), rot, undefined, undefined, c); }
      else if (P.wall) {
        const rot = { back: 0, left: Math.PI / 2, right: -Math.PI / 2, front: Math.PI }[P.wall];
        const cands = [0, 0.6, -0.6, 1.2, -1.2, 1.8, -1.8].map((du) => { const u = P.u + du; return P.wall === 'back' ? [u * sx, -D2] : P.wall === 'front' ? [u * sx, D2] : [P.wall === 'left' ? -W2 : W2, u * sz]; });
        rec = put(P.t, cands, rot, P.y, undefined, P.c);
      } else if (P.on !== undefined) {
        const base = recs[P.on]; if (base) { const bd = FURNITURE[base.t]; rec = put(P.t, [[base.x + P.dx, base.z + P.dz], [base.x - P.dx, base.z - P.dz], [base.x, base.z]], base.rot, bd.top || 0.8, base.id, P.c); }
      }
      recs.push(rec); if (rec) ok++; else skipped++;
    }
    d.arranged = key; d.arrangeAsked = true;
    g.audio.sfx('build'); if (p) { p.anim.play('celebrate', 1.2); g.toast(p, `${A.icon} ${A.name}: ${nWord(ok, 'piece')} arranged${skipped ? ` (${skipped} didn't fit and stayed in storage)` : ''}. Undo or switch any time from the decorate menu.`, 'big'); }
    this.changed('');
    if (this.id === 'home') this.game.interiors.setDecor(this.game.state.property.decor);
  }
  packAway(p) {
    const g = this.game, d = this.data, n = d.items.length;
    this.hist.push({ k: 'store', recs: d.items.map((r) => ({ ...r })) });
    for (const r of d.items) { this.despawn(r.id); d.stored[r.t] = (d.stored[r.t] || 0) + 1; }
    d.items = []; g.audio.sfx('pickup'); g.toast(p, `📦 ${n} pieces packed into storage – a blank canvas.`); this.changed('');
  }
  /** Seasonal and Starfall sets placed together in one house. */
  setsHere() { const have = new Set(this.data.items.map((r) => r.t)); return Object.keys(SETS).filter((k) => SETS[k].pieces.every((pc) => have.has(pc))); }
  changed(t) {
    if (t && FURNITURE[t] && FURNITURE[t].set) { const done = this.setsHere(), d = this.data; d.sets = d.sets || {}; for (const k of done) if (!d.sets[k]) { d.sets[k] = true; const S = SETS[k]; this.game.toast(null, `${S.icon} Set complete: ${S.name}! Guests (and Borneo Stays) love a matching room.`, 'big'); this.game.audio.sfx('discover'); } }
    if (t === 'table' && this.id === 'home') this.game.interiors.setDecor(this.game.state.property.decor);
    this.game.bus.emit('furnished', t);
  }
  catalogue(p, cat) {
    const g = this.game, b = p.build, d = this.data;
    if (cat === undefined) this.packArm = false;
    const ci = cat ?? Math.max(0, CATS.findIndex(([c]) => c === this.def(p).cat));
    const [ck, cname] = CATS[ci];
    const turn = (k) => () => { g.audio.sfx('tick'); this.catalogue(p, (ci + k + CATS.length) % CATS.length); };
    const again = (key) => { this.catalogue(p, ci); const i = p.dialog.options.findIndex((o) => o.key === key); if (i >= 0) p.dialog.sel = i; };
    const cyc = (key, list, label, icon, names) => ({ key, label: `${icon} ${label}: ${names ? names[d[key] || 'plain'].name : d[key]}`, hint: names ? 'Patterns you own (more on Borneo). The glaze above tints them.' : 'Cycle through the glazes – it changes right away.',
      fn: () => { this.hist.push({ k: 'surf', key, val: d[key] }); d[key] = list[(list.indexOf(d[key] || 'plain') + 1) % list.length]; this.applySurfaces(); g.audio.sfx('tick'); again(key); },
      alt: () => { this.hist.push({ k: 'surf', key, val: d[key] }); d[key] = list[(list.indexOf(d[key] || 'plain') - 1 + list.length) % list.length]; this.applySurfaces(); g.audio.sfx('tick'); again(key); } });
    const opts = [{ label: `◂ ${cname} ▸`, hint: '[left] [right] or choose to flip through the catalogue.', fn: turn(1), alt: turn(-1) }];
    FURN_ORDER.forEach((t, i) => {
      const f = FURNITURE[t], n = d.stored[t] || 0; if (f.cat !== ck) return; if ((f.fig || f.archive || f.painted) && !n) return;
      opts.push({ label: `${f.icon} ${f.name} · ${n ? `in storage ×${n}` : f.crafted ? '🔨 craft it' : f.borneo ? `🛒 Borneo ${fmtMoney(furnCost(g, f))}` : fmtMoney(furnCost(g, f))}`, hint: f.crafted && !n ? 'Hand-crafted – make it at a workbench from gathered materials.' : f.borneo && !n ? 'Borneo exclusive – order it on a computer; it arrives in storage the next morning.' : f.mount === 'wall' ? 'Hangs on the wall you face – [left] [right] to raise or lower it.' : f.mount === 'top' ? 'Stands on a table, desk or dresser – and moves with it.' : `${f.colors.length} glazes – press [up] while placing to change it.`,
        fn: () => { g.dialogue.close(p); if (p.build) this.choose(p, i); } });
    });
    const own = (this.game.state.borneo && this.game.state.borneo.patterns) || {};
    const wallPats = ['plain', ...Object.keys(WALL_PATTERNS).filter((k) => own['w_' + k] || k === this.D.wallPat)], floorPats = ['plain', ...Object.keys(FLOOR_PATTERNS).filter((k) => own['f_' + k] || k === this.D.floorPat)];
    opts.push(cyc('wall', WALLS, 'Walls', '🧱'), cyc('wallPat', wallPats, 'Wallpaper', '🌸', WALL_PATTERNS), cyc('floor', FLOORS, 'Floor', '🪵'), cyc('floorPat', floorPats, 'Floor pattern', '🔲', FLOOR_PATTERNS), cyc('trim', TRIMS, 'Trim', '🎨'));
    opts.push({ key: 'undo', label: `↶ Undo${this.hist.length ? ` (${this.hist.length})` : ''}`, hint: 'Step back through this visit\'s changes.', fn: () => { this.undo(p); again('undo'); } });
    opts.push({ key: 'turn', label: `🔄 Turning: ${b.fine ? 'fine (15°)' : 'quarter (45°)'}`, hint: 'How far [left] [right] turns a piece.', fn: () => { b.fine = d.fine = !b.fine; g.audio.sfx('tick'); again('turn'); } });
    opts.push({ key: 'grid', label: `📐 Placement: ${d.free ? 'free (5 cm)' : 'grid (25 cm)'}`, hint: 'Snap floor pieces to a quarter-metre grid, or place them almost anywhere.', fn: () => { d.free = !d.free; g.audio.sfx('tick'); again('grid'); } });
    opts.push({ key: 'arrange', label: '🏡 Furniture arrangements…', hint: 'Five ready-made looks. Your pieces go to storage; undo puts it all back.', fn: () => this.arrangeMenu(p, false, () => this.catalogue(p)) });
    opts.push({ key: 'pack', label: this.packArm ? '📦 Press again to pack EVERYTHING away' : '📦 Pack the room away', hint: 'Every piece goes into storage (free to place again). Undo brings it all back.', fn: () => { if (!this.packArm) { this.packArm = true; again('pack'); return; } this.packArm = false; this.packAway(p); again('pack'); } });
    opts.push({ label: 'Close', fn: () => g.dialogue.close(p) });
    const stored = Object.values(d.stored).reduce((a, v) => a + v, 0);
    const cur = opts.findIndex((o) => o.label.startsWith(`${this.def(p).icon} ${this.def(p).name} `));
    p.dialog = { kind: 'shop', title: `Furnish ${this.id === 'home' ? 'Brightwater' : this.D.name}`, sub: `${d.items.length}/${MAX_ITEMS} pieces · ${stored} in storage · comfort +${this.comfortBonus()} · ${fmtMoney(g.state.funds)}`, text: 'Pick a piece to place, or repaint the room.', sel: cat === undefined && cur > 0 ? cur : 0, options: opts };
  }
  hint(p) {
    const b = p.build, def = this.def(p), n = this.data.stored[FURN_ORDER[b.idx]] || 0;
    const turn = def.mount === 'wall' ? '[left][right] height' : `[left][right] turn${b.fine ? ' 15°' : ''}`;
    if (b.held) return `<span class="bm-item">✋ ${def.icon} ${def.name} · ${this.color(p)}</span>${b.why ? ` <span class="bm-why">${b.why}</span>` : ' [act] put down'}<small>[tool] to storage · ${turn} · [up] glaze · [back] put it back</small>`;
    const head = b.target ? `<span class="bm-item">👆 ${b.target.def.name}</span> [tool] pick up · [act] copy · [up] reglaze`
      : `<span class="bm-item">${def.icon} ${def.name} · ${n ? 'from storage' : fmtMoney(furnCost(this.game, def))} · ${this.color(p)}</span>${b.why ? ` <span class="bm-why">${b.why}</span>` : ' [act] place'}`;
    return `${head}<small>[swap] change · ${turn} · [up] glaze · [down] catalogue & paint · [back] done</small>`;
  }
  update(dt) {
    const anyHome = this.game.players.some((p) => p && p.loc === this.id);
    // (no auto pop-up of ready-made arrangements: they stay in Build mode for whoever looks)
    for (const it of this.items.values()) {
      if (it.pop !== undefined) { it.pop = Math.min(1, it.pop + dt * 4); const t = it.pop - 1; it.obj.scale.setScalar(Math.max(0.01, 1 + 2.7 * t * t * t + 1.7 * t * t)); if (it.pop >= 1) it.pop = undefined; }
      if (anyHome && it.anim) for (const m of it.anim) {
        if (m.userData.tick) { m.rotation.z = -(this.game.state.hour % 1) * Math.PI * 2; continue; }
        if (m.userData.swing) m.rotation.z = Math.sin(this.game.time * 2.2) * 0.22;
        if (m.userData.spinY) m.rotation.y += dt * (it.rec.t === 'gramophone' ? (it.playing ? 3.5 : 0) : 0.25);
        if (m.userData.swim && it.fed > 0) { it.fed -= dt; m.position.y = 1.05 + Math.sin(it.fed * 9) * 0.05; m.rotation.y += dt * 9; continue; }
        if (m.userData.swim) { const a = this.game.time * 0.5 + it.rec.id; m.position.x = Math.sin(a) * 0.3; m.rotation.y = Math.cos(a) > 0 ? 0 : Math.PI; m.position.y = 0.98 + Math.sin(a * 2.3) * 0.07; }
      }
    }
    // the gramophone keeps playing a soft waltz (one-two-three) while anyone is home
    for (const it of this.items.values()) if (it.playing && anyHome) {
      it.beat = (it.beat || 0) - dt;
      if (it.beat < 0) { const A = this.game.audio, n = (it.bar = ((it.bar || 0) + 1) % 12), root = [0, 0, 5, 7][Math.floor(n / 3) % 4]; it.beat = 0.42;
        A.tone(196 * 2 ** ((root + (n % 3 ? [4, 7][n % 3 - 1] : 0)) / 12), 0.5, { type: 'triangle', vol: n % 3 ? 0.03 : 0.05 }); }
    }
    for (const p of this.game.players) if (p && p.build && p.build.home && p.build.house === this.id && (p.menuOpen || p.photo || p.loc !== this.id)) this.close(p);
  }
}
