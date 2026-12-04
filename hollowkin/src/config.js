// Global constants shared by simulation and rendering.
export const WORLD = {
  SX: 96, SY: 40, SZ: 64,      // world size in units
  VS: 0.5,                     // voxel size (units)
  CHUNK: 16,                   // voxels per chunk edge
  DMAX: 3,                     // density clamp (voxel units, signed distance, + = rock)
};
WORLD.NX = WORLD.SX / WORLD.VS + 1; // voxel corners
WORLD.NY = WORLD.SY / WORLD.VS + 1;
WORLD.NZ = WORLD.SZ / WORLD.VS + 1;
WORLD.CX = Math.ceil((WORLD.NX - 1) / WORLD.CHUNK);
WORLD.CY = Math.ceil((WORLD.NY - 1) / WORLD.CHUNK);
WORLD.CZ = Math.ceil((WORLD.NZ - 1) / WORLD.CHUNK);

// Terrain materials. hardness multiplies dig time; yield = item type produced; per = voxels per item.
export const MAT = {
  AIR: 0, SEDIMENT: 1, STONE: 2, LUMEN: 3, MARROW: 4, FUNGUS: 5, MEMORY: 6, RESIN: 7, SLEEPER: 8,
};
export const MAT_INFO = [
  { name: 'air' },
  { name: 'sediment',      hardness: 0.7, yield: 'grit',   per: 22, color: [0.42, 0.31, 0.22], rough: 0.55, glow: 0 },
  { name: 'basalt',        hardness: 1.6, yield: 'grit',   per: 30, color: [0.20, 0.22, 0.26], rough: 0.35, glow: 0 },
  { name: 'lumen vein',    hardness: 1.3, yield: 'lumen',  per: 16, color: [0.12, 0.62, 0.70], rough: 0.15, glow: 0.9 },
  { name: 'marrow fossil', hardness: 1.0, yield: 'marrow', per: 16, color: [0.78, 0.70, 0.58], rough: 0.5,  glow: 0 },
  { name: 'lantern mat',   hardness: 0.5, yield: 'fungus', per: 14, color: [0.72, 0.42, 0.12], rough: 0.7,  glow: 0.3 },
  { name: 'memory crystal',hardness: 2.0, yield: 'memory', per: 18, color: [0.55, 0.30, 0.85], rough: 0.1,  glow: 1.0 },
  { name: 'resin',         hardness: 0.9, yield: 'grit',   per: 26, color: [0.50, 0.36, 0.20], rough: 0.25, glow: 0.05 },
  { name: 'sleeper',       hardness: 99,  yield: null,     per: 1,  color: [0.32, 0.12, 0.18], rough: 0.2,  glow: 0.35 },
];

// Resources (items). Every one has a mechanical role.
export const RES = {
  grit:   { name: 'Grit',          color: 0x9a7550, glow: 0.0, desc: 'Processed rock. Fed into secretion glands to grow structures or seal passages.' },
  lumen:  { name: 'Lumen',         color: 0x3fe0e8, glow: 1.4, desc: 'Conductive crystal. Carries neural current; required by relay spires and broods.' },
  marrow: { name: 'Marrow',        color: 0xe8d6b0, glow: 0.1, desc: 'Fossilised biological matter. Digestible by a Maw into nectar.' },
  fungus: { name: 'Lantern Mat',   color: 0xffa23a, glow: 1.0, desc: 'Luminous fungal tissue. Edible raw, digestible, used in mending cocoons.' },
  nectar: { name: 'Nectar',        color: 0xff6aa8, glow: 1.2, desc: 'Digested nutrient fluid. The richest metabolic charge.' },
  memory: { name: 'Memory Crystal',color: 0xa070ff, glow: 1.6, desc: 'Crystallised recollection. Nobody knows whose.' },
};

export const GRAPHICS_PRESETS = {
  low:    { pixelRatio: 0.7, bloom: false, shadows: false, particles: 250,  maxLights: 4, ikRange: 18, antialias: false, viewDist: 38 },
  medium: { pixelRatio: 1.0, bloom: true,  shadows: false, particles: 700,  maxLights: 8, ikRange: 30, antialias: false, viewDist: 55 },
  high:   { pixelRatio: 1.5, bloom: true,  shadows: true,  particles: 1400, maxLights: 12, ikRange: 45, antialias: true, viewDist: 70 },
};
