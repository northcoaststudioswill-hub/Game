// The ground as plain numbers (Moss). s = metres towards the sea = -z. No three.js here: node tools and workers may import it.
export const CELL = 10, RIVER = 20;
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, fract = x => x - Math.floor(x);
// the same hash in JS and GLSL, small numbers only, no sine
export function hash(a, b) { let x = fract(a * .1031), y = fract(b * .103), z = fract(a * .0973); const d = x * (y + 33.33) + y * (z + 33.33) + z * (x + 33.33); x += d; y += d; z += d; return fract((x + y) * z); }
export function noise(x, y) { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v); }
const BEND = s => 64 * Math.sin(s / 122) * (smooth(10300, 10900, s) * (1 - smooth(13550, 13950, s)) + smooth(18350, 18800, s) * (1 - smooth(19500, 19950, s))) + 46 * Math.sin(s / 137) * smooth(20300, 20800, s) * (1 - smooth(29200, 29700, s));   // the gorge winds: radius 230 m
// THREE: one corridor. The water runs beside the rails, 75 m to the left of them, swings under the train at 24920 and back at 26320 (Gil)
const way3 = s => rail(s) - 75 + 150 * (smooth(24700, 25140, s) - smooth(26100, 26540, s)), IN3 = s => smooth(20020, 20480, s) * (1 - smooth(30500, 31500, s));
const river0 = s => (300 * Math.sin(s / 980 + .6) + 150 * Math.sin(s / 410 + 2.1)) * smooth(700, 2600, s) + (s > 10300 && s < 30000 ? BEND(s) : 0);
export const river = s => s < 20020 || s > 31500 ? river0(s) : lerp(river0(s), way3(s), IN3(s)), SPRING = 1350;       // straight at first, water from SPRING on
export const country = z => clamp(Math.floor(-z / 10000), 0, 3);
export const base = s => s < 30000 ? 90 + (30000 - s) * .04 : 90 - (s - 30000) * .009;       // where the country lies: from 1290 m down to the sea at 40 km. Half of what a glide needs; nearness and slopes pay the rest
export const STEP = 760, LAKE = s => { if (s > 20000) return s < 30000 ? LAKE3(s) : 0; const k = Math.floor(s / STEP), f = s / STEP - k, a = base(k * STEP), b = base((k + 1) * STEP); return a - 44 - (a - b) * smooth(.52, .9, f) + (s > 14000 ? HUMP(s) : 0); };   // the river: a level pool, then rapids. So the safe way has its dive too, every 760 m
// flat places: [x, s, radius, height above the river]. Filled by places.js before the first height is asked
export const pads = []; let padIx = new Map(); export function setPads(list) { pads.length = 0; pads.push(...list); padIx = new Map(); for (const p of pads) for (let k = Math.floor((p.s - p.r * 2) / 400); k <= Math.floor((p.s + p.r * 2) / 400); k++) (padIx.get(k) || padIx.set(k, []).get(k)).push(p); }
// THE RHYTHM. A ridge every WAVE metres: a short way up, a long way down towards the sea. Numbers follow Juno's table
export const TUNE = { WAVE: 880, UP: .32, A0: 40, A1: 84 };
export function ridge(x, s) { const f = s / TUNE.WAVE + .3 * Math.sin(x / 620 + s / 3100) + .42 * noise(x / 900 + 7, s / 900), t = f - Math.floor(f), w = t < TUNE.UP ? smooth(0, TUNE.UP, t) : 1 - smooth(TUNE.UP, 1, t); return w; }
function open(x, s) { return base(s) - 26 + ridge(x, s) * lerp(TUNE.A0, TUNE.A1, noise(s / 2300 + 3, x / 1700)) + 15 * (noise(x / 210, s / 210) - .5) + 5 * (noise(x / 84 + 9, s / 84) - .5); }
function wheatH(x, s) {
  const ax = Math.abs(x); let h = open(x, s);
  const a = Math.max(0, ax - 780 - 330 * noise(s / 640, x > 0 ? 3 : 41)); if (a > 0) { const k = Math.min(a, 1500) / 500; h += k * k * 95 + smooth(80, 1300, a) * (90 + 330 * noise(x / 620, s / 420) + 110 * Math.abs(2 * noise(x / 230, s / 230) - 1) + 40 * noise(x / 80, s / 80)); }   // the sides of the valley become mountains
  if (s < 1500) h += (1 - smooth(-300, 1150, s)) * (250 + 60 * noise(x / 300, s / 300));                                                                                      // the pass where it begins: the first slope is the longest
  const d = Math.abs(x - river(s)), L = LAKE(s); if (d < 330 && s > 850) { const c = d < RIVER ? L : lerp(L, Math.max(h, L + 2), smooth(RIVER, 250 + 80 * noise(s / 500, 5), d)); h = lerp(h, c, smooth(850, SPRING, s)); }
  return h;
}
// ---- TWO, THE WALL: a gorge between rock faces, at 15 km a step up onto the glacier, at 18 km the ice falls down. The gorge is wide, then narrow, never closed
export const HUMP = s => 72 * smooth(13900, 15500, s) * (1 - smooth(17900, 18330, s)), icy = s => smooth(15050, 15500, s) * (1 - smooth(18150, 18500, s));
export const gorge = s => 27 + 58 * noise(s / 420, 3.3) - 9 * Math.exp(-(((s - 12850) / 160) ** 2)) + 150 * Math.exp(-(((s - 14200) / 250) ** 2)) + 260 * icy(s) + 60 * smooth(19500, 20000, s);
export const shelf = (s, sd) => (88 + 90 * noise(s / 640, sd + 7)) * (1 - .8 * icy(s)), CL = 36, SHELF = 80;             // the balcony in the wall: how wide, how high above the river
export const NEEDLE = { x: 0, s: 14200, h: 0 }; NEEDLE.x = river(14200); NEEDLE.h = LAKE(14200) + 104;
export const crevasse = s => river(s) + 95 * Math.sin(s / 150);
export const crevK = s => smooth(15420, 15700, s) * (1 - smooth(17500, 17850, s));
const level2 = s => base(s) - 44 + (s > 13800 ? HUMP(s) : 0);
function wallH(x, s) {
  const c = river(s), d = Math.abs(x - c), sd = x > c ? 1 : 2, w = gorge(s), L = LAKE(s), ice = icy(s), T = shelf(s, sd); let h = L + 4 + ridge(x * .3, s) * lerp(12, 34, ice) + 6 * noise(x / 60, s / 60);
  if (ice > 0) { h += ice * (9 * Math.abs(2 * noise(x / 70, s / 38) - 1) - 3 + Math.min(1.15, d / w) ** 2 * 24); const q = Math.abs(x - crevasse(s)), k = crevK(s); if (k > 0) h += k * (Math.min(q, 210) * .13 - 14 - (q < 46 ? (37 + 9 * Math.sin(s / 95)) * smooth(40, 13, q) : 0)); }   // the whole glacier leans towards the blue crevasse: it is the way, not beside the way
  if (ice < 1) { const g = d < 13 ? L : lerp(L, h, smooth(13, 30, d)); h = lerp(g, h, ice); }
  const t1 = smooth(w, w + CL, d); if (t1 > 0) { const up = level2(s) + SHELF * (1 - .5 * ice) + ridge(x * .4 + 300 * sd, s + 330 * sd) * 26 + 9 * noise(x / 90, s / 90) + smooth(w + CL, w + CL + T, d) * 16; h = lerp(h, Math.max(h, up), t1);
    const t2 = smooth(w + CL + T, w + CL + T + 62, d); if (t2 > 0) { const e = Math.max(0, d - w - CL - T - 50); h += t2 * (110 + 170 * noise(s / 760, sd)) + 30 * (noise(x / 64, s / 64) - .5) * t2 + Math.min(e, 900) * .3 + smooth(100, 1000, e) * (190 * noise(x / 420, s / 420) + 120 * Math.abs(2 * noise(x / 190, s / 190) - 1)); } }
  const q = Math.hypot(x - NEEDLE.x, s - NEEDLE.s); if (q < 120) h = Math.max(h, NEEDLE.h - Math.max(0, q - 33) * 2.7); else if (q < 200 && d < 60) h = Math.min(h, L + 6);                                            // the needle under the castle, a moat round it
  return h;
}
// ---- THREE, THE FRONT: a flooded plain, one step of 25 m down every 625, each step a dam that broke; in the middle, 24100 to 26900, a canyon the water falls into. (Moss; the flood: Gil)
export const TREAD = 625, FLOOD = 6.6, DEEP = 35, K3 = s => smooth(24080, 24420, s) * (1 - .4 * smooth(25500, 26100, s)) * (1 - smooth(26450, 26900, s));
export const plain3 = (x, s) => { const f0 = s / TREAD + .22 * (noise(x / 330, s / 2500) - .5), k = Math.floor(f0), f = f0 - k; return lerp(base(k * TREAD), base((k + 1) * TREAD), smooth(.66, .84, f)); };
// the level of the standing water here, or nothing. Only where the plain is level; never in the canyon
export const flood = (x, s) => { if (s < 20460 || s > 29540 || K3(s) > .01) return -1e9; const f0 = s / TREAD + .22 * (noise(x / 330, s / 2500) - .5), k = Math.floor(f0), f = f0 - k; return f < .64 ? base(k * TREAD) + FLOOD : f > .87 ? base((k + 1) * TREAD) + FLOOD : -1e9; };
export const rail = s => s < 35500 ? 240 + 130 * Math.sin(s / 2600) : lerp(240 + 130 * Math.sin(s / 2600), 22, smooth(35500, 39800, s)), bed = s => s < 30000 ? base(s) - 6 + 20 * smooth(20250, 20650, s) * (1 - smooth(29200, 30000, s)) : 2.8 + 81.2 * (1 - smooth(30000, 34300, s)), RAIL0 = 20250, RAIL1 = 40058;           // the railway: down to the sea, on trestles over the flood, cut through what is higher
function frontH(x, s) {
  const p = plain3(x, s), F = flood(x, s); let h = p + 9 * noise(x / 260, s / 200) + 3 * noise(x / 70, s / 70); const ax = Math.abs(x), b = noise(x / 380 + 11, s / 520); if (b > .74 && ax > 420) h += smooth(.74, .8, b) * 44; const a = Math.max(0, ax - 1150); h += a * .16 + smooth(0, 900, a) * 160 * noise(x / 400, s / 400);
  const d = Math.abs(x - river(s)), L = LAKE3(s), w = canyon(s), K = K3(s); if (d < w + 70) h = d < 14 ? L : Math.min(h, lerp(L + K * (1.5 * smooth(14, 24, d) + 3 * noise(x / 40, s / 40) * smooth(14, 30, d)), h, smooth(w, w + lerp(34, 19, K), d)));
  if (F > 0) { h = Math.max(h - 3.2 * smooth(520, 90, d), F); const q = Math.abs(x - rail(s)); if (q < 60 && bed(s) < F + 1) h = Math.max(h, F + 2.4 * smooth(60, 50, q)); } return h;
}
export const canyon = s => 20 + 26 * noise(s / 330, 8.2), LAKE3 = s => plain3(river(s), s) + FLOOD - DEEP * K3(s);
// ---- FOUR, THE COAST: dunes, lagoons, then islands, then nothing but water. The sea is 0
export const seaMask = (x, s) => { const land = 1 - smooth(33900, 35300, s + 700 * (noise(x / 600, 9) - .5)), isle = smooth(.56, .7, noise(x / 420 + 31, s / 420)) * (1 - smooth(38600, 39000, s)), lag = s > 31800 ? smooth(.42, .52, noise(x / 460 + 5, s / 620)) : 1, side = 1 - smooth(900, 1300, Math.abs(x)) * smooth(33500, 35000, s); return Math.max(Math.min(land, lag) * side, isle * smooth(34000, 34800, s), smooth(75, 40, Math.hypot(x + 75, s - 39545))); };
// sandbanks at low tide: three in every row of 250 m, so that whoever comes down on the sea has dry sand near by. shore() finds the nearest
export const BANK = 250, bankAt = (k, i) => ({ s: k * BANK + (hash(k, i + 50) - .5) * 90 + 60, x: (i - 1) * 215 + (hash(k, i + 60) - .5) * 110, rx: 46 + 40 * hash(k, i + 70), rs: 20 + 16 * hash(k, i + 80) });
function banks(x, s) { if (s < 33900 || s > 42600 || Math.abs(x) > 420) return 0; let b = 0; const k0 = Math.floor(s / BANK); for (let k = k0 - 1; k <= k0 + 1; k++) for (let i = 0; i < 3; i++) { const q = bankAt(k, i), d = Math.hypot((x - q.x) / q.rx, (s - q.s) / q.rs); if (d < 1) b = Math.max(b, 1.15 * smooth(1, .55, d)); } return b; }
function coastH(x, s) {
  const m = seaMask(x, s), f = s / 165 + 1.3 * noise(x / 210, s / 400) + .2 * Math.sin(x / 90), t = f - Math.floor(f), w = t < .64 ? smooth(0, .64, t) : 1 - smooth(.64, 1, t), up = 88 * (1 - smooth(30000, 33800, s)); const h = 3 + up + w * lerp(5, 17, noise(x / 330 + 2, s / 330)) + 4 * noise(x / 50, s / 50) + Math.max(0, Math.abs(x) - 1150) * .12 * (1 - smooth(33000, 35000, s)); const b = smooth(1, .78, Math.hypot(x / 275, (s - 40210) / 165)); const wet = Math.max(0, lerp(-14, h, m), b > 0 ? lerp(-3, 1.8, b) : 0); return wet > .3 || Math.abs(x - rail(s)) < 26 ? wet : Math.max(wet, banks(x, s) - .06);   // the last sand: a flat bank 550 by 330 m behind the last light
}
const LANDS = [wheatH, wallH, frontH, coastH];
export function raw(x, z) {
  const s = -z, c = s < 0 ? 0 : s > 39999 ? 3 : Math.floor(s / 10000), f = s - c * 10000; let h = LANDS[c](x, s); if (c < 3 && f > 9550) h = lerp(h, LANDS[c + 1](x, s), .5 * smooth(9550, 10000, f)); if (c > 0 && f < 450) h = lerp(LANDS[c - 1](x, s), h, .5 + .5 * smooth(0, 450, f)); if (x > 2300 || x < -2300) h = lerp(h, Math.max(0, base(clamp(s, 0, 40000)) - 90) + (s < 33000 ? 260 * noise(x / 1500 + 5, s / 1300) + 90 * noise(x / 420, s / 420) : 0), smooth(2300, 3150, Math.abs(x)));
  if (s > RAIL0 && s < RAIL1 + 20) { const q = Math.abs(x - rail(s)), b = bed(s); if (h > b && q < 60) h = lerp(b, h, smooth(7, 48, q)); }
  const P = padIx.get(Math.floor(s / 400)); if (P) for (const p of P) { const q = Math.hypot(x - p.x, s - p.s); const o = p.o ??= p.s > 20400 && p.s < 29600 ? 1.28 : 2; if (q < p.r * o) h = lerp(p.h ?? (p.h = Math.max(LANDS[country(-p.s)](p.x, p.s), flood(p.x, p.s) + 1.6) + (p.up || 0)), h, smooth(p.r, p.r * o, q)); }
  return h;
}
// ---- what grows where. field(x, z) -> [kind, random, furrow direction, metres to the edge]
export const KINDS = ['grass', 'wheat', 'stubble', 'ploughed', 'water', 'road', 'rock', 'sand', 'ice', 'poppies'], FW = 150, FL = 230, FA = .35, CA = Math.cos(FA), SA = Math.sin(FA);
export function cellOf(x, z) { const u = x * CA + z * SA, v0 = -x * SA + z * CA, row = Math.floor(u / FW), v = v0 + hash(row, 17) * FL, col = Math.floor(v / FL); return { u, v, row, col, eu: u - row * FW, ev: v - col * FL }; }
export const roadRow = row => ((row % 4) + 4) % 4 === 0;            // the edge at the low side of this row carries a road
export function field(x, z, h) {
  const s = -z, c = cellOf(x, z), id = hash(c.row * 3 + 1, c.col * 5 + 2), eu = Math.min(c.eu, FW - c.eu), e = Math.min(eu, c.ev, FL - c.ev), dr = Math.abs(x - river(s)), dir = hash(c.col, c.row) < .7 ? FA : FA + 1.5708, rnd = fract(id * 97.3); let k;
  if (s < 10000) { k = id < .5 ? 1 : id < .62 ? 2 : id < .72 ? 3 : id < .94 ? 0 : 9; if ((roadRow(c.row) && c.eu < 3) || (roadRow(c.row + 1) && FW - c.eu < 3)) k = 5; if (Math.abs(x) > 1150) k = Math.abs(x) > 1500 ? 6 : 0; if (dr < 42 && s > SPRING) k = dr < RIVER + .5 ? 4 : 0; }
  else if (s < 20000) { const w = gorge(s), ice = icy(s) > .5, o = dr - w - CL - shelf(s, x > river(s) ? 1 : 2); k = dr < w ? (ice ? 8 : dr < 13.5 ? 4 : 0) : dr < w + CL ? 6 : o < 0 ? 0 : o < 75 ? 6 : 0; const q = Math.hypot(x - NEEDLE.x, s - NEEDLE.s); if (q < 78) k = q < 34 ? 0 : 6; }
  else if (s < 30000) { k = id < .10 ? 1 : id < .18 ? 2 : id < .40 ? 3 : 0; if (Math.abs(x - rail(s)) < 4) k = 5; if (Math.abs(x) > 1250) k = 0; if (dr < 110) { const w = canyon(s), c3 = K3(s) > .05; k = dr < 14.5 ? 4 : c3 ? dr < w ? 0 : dr < w + 27 ? 6 : k : k; } const F = k === 4 ? 0 : flood(x, s); if (F > 0 && (h ?? raw(x, z)) < F + .06) k = 4; }
  else k = h !== undefined && h < .02 ? 4 : 7;
  return [k, rnd, dir, k === 4 || k > 5 && k < 9 || (k === 0 && s >= 10000 && s < 20000) ? 99 : e];
}
const NX = NEEDLE.x.toFixed(4);
export const FIELD_GLSL = `
float mHash(float a, float b){ vec3 p = vec3(fract(a*.1031), fract(b*.103), fract(a*.0973)); float d = p.x*(p.y+33.33)+p.y*(p.z+33.33)+p.z*(p.x+33.33); p += d; return fract((p.x+p.y)*p.z); }
float mNoise(vec2 q){ vec2 i = floor(q), f = q-i; f = f*f*(3.-2.*f); return mix(mix(mHash(i.x,i.y),mHash(i.x+1.,i.y),f.x),mix(mHash(i.x,i.y+1.),mHash(i.x+1.,i.y+1.),f.x),f.y); }
float mBend(float s){ return 64.*sin(s/122.)*(smoothstep(10300.,10900.,s)*(1.-smoothstep(13550.,13950.,s))+smoothstep(18350.,18800.,s)*(1.-smoothstep(19500.,19950.,s)))+46.*sin(s/137.)*smoothstep(20300.,20800.,s)*(1.-smoothstep(29200.,29700.,s)); }
float mRiver0(float s){ return (300.*sin(s/980.+.6)+150.*sin(s/410.+2.1))*smoothstep(700.,2600.,s)+(s>10300.&&s<30000.?mBend(s):0.); }
float mRiver(float s){ return s<20020.||s>31500.?mRiver0(s):mix(mRiver0(s),165.+130.*sin(s/2600.)+150.*(smoothstep(24700.,25140.,s)-smoothstep(26100.,26540.,s)),smoothstep(20020.,20480.,s)*(1.-smoothstep(30500.,31500.,s))); }
float mK3(float s){ return smoothstep(24080.,24420.,s)*(1.-.4*smoothstep(25500.,26100.,s))*(1.-smoothstep(26450.,26900.,s)); }
// the level of the standing water of the third country, or -1e9
float mFlood(vec2 xz){ float s=-xz.y; if(s<20460.||s>29540.||mK3(s)>.01) return -1e9; float q=s/625.+.22*(mNoise(vec2(xz.x/330.,s/2500.))-.5), k=floor(q), f=q-k; return f<.64?90.+(30000.-k*625.)*.04+6.6:f>.87?90.+(30000.-(k+1.)*625.)*.04+6.6:-1e9; }
float mIcy(float s){ return smoothstep(15050.,15500.,s)*(1.-smoothstep(18150.,18500.,s)); }
float mBump(float s, float a, float b){ float q = (s-a)/b; return exp(-q*q); }
float mGorge(float s){ return 27.+58.*mNoise(vec2(s/420.,3.3))-9.*mBump(s,12850.,160.)+150.*mBump(s,14200.,250.)+260.*mIcy(s)+60.*smoothstep(19500.,20000.,s); }
float mShelf(float s, float sd){ return (88.+90.*mNoise(vec2(s/640.,sd+7.)))*(1.-.8*mIcy(s)); }
// kind, random of this field, furrow direction, metres to the edge. In the fourth country (s > 30000) everything at world y < .02 is water, you know y and I do not
vec4 field(vec2 xz){ float s = -xz.y, u = xz.x*${CA.toFixed(8)}+xz.y*${SA.toFixed(8)}, v = -xz.x*${SA.toFixed(8)}+xz.y*${CA.toFixed(8)}, row = floor(u/${FW}.); v += mHash(row,17.)*${FL}.; float col = floor(v/${FL}.), eu = u-row*${FW}., ev = v-col*${FL}., id = mHash(row*3.+1., col*5.+2.), e = min(min(eu,${FW}.-eu),min(ev,${FL}.-ev)), dr = abs(xz.x-mRiver(s)), ax = abs(xz.x), k;
 if(s<10000.){ k = id<.5?1.:id<.62?2.:id<.72?3.:id<.94?0.:9.; float m0 = mod(row,4.), m1 = mod(row+1.,4.); if((m0<.5&&eu<3.)||(m1<.5&&${FW}.-eu<3.)) k = 5.; if(ax>1150.) k = ax>1500.?6.:0.; if(dr<42.&&s>${SPRING}.) k = dr<${RIVER}.5?4.:0.; }
 else if(s<20000.){ float w = mGorge(s); bool ice = mIcy(s)>.5; float o = dr-w-${CL}.-mShelf(s, xz.x>mRiver(s)?1.:2.); k = dr<w?(ice?8.:dr<13.5?4.:0.):dr<w+${CL}.?6.:o<0.?0.:o<75.?6.:0.; float q = length(vec2(xz.x-(${NX}),s-14200.)); if(q<78.) k = q<34.?0.:6.; }
 else if(s<30000.){ k = id<.10?1.:id<.18?2.:id<.40?3.:0.; if(abs(xz.x-(240.+130.*sin(s/2600.)))<4.) k = 5.; if(ax>1250.) k = 0.; if(dr<110.){ float w = 20.+26.*mNoise(vec2(s/330.,8.2)); k = dr<14.5?4.:mK3(s)>.05?(dr<w?0.:dr<w+27.?6.:k):k; } }
 else k = 7.;
 if((k>3.5&&k<4.5)||(k>5.5&&k<8.5)||(k<.5&&s>=10000.&&s<20000.)) e = 99.;
 return vec4(k, fract(id*97.3), mHash(col,row)<.7?${FA}:${(FA + 1.5708).toFixed(4)}, e); }
`;
