// The ground as plain numbers (Moss). s = metres towards the sea = -z. No three.js here: node tools and workers may import it.
export const CELL = 10, RIVER = 20;
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, fract = x => x - Math.floor(x);
// the same hash in JS and GLSL, small numbers only, no sine
export function hash(a, b) { let x = fract(a * .1031), y = fract(b * .103), z = fract(a * .0973); const d = x * (y + 33.33) + y * (z + 33.33) + z * (x + 33.33); x += d; y += d; z += d; return fract((x + y) * z); }
export function noise(x, y) { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v); }
export const river = s => (300 * Math.sin(s / 980 + .6) + 150 * Math.sin(s / 410 + 2.1)) * smooth(700, 2600, s), SPRING = 1350;       // straight at first, water from SPRING on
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
export const gorge = s => 52 + 120 * noise(s / 560, 3.3) + 170 * Math.exp(-(((s - 14200) / 280) ** 2)) + 240 * icy(s);
export const NEEDLE = { x: river(14200) + 95, s: 14200, h: LAKE(14200) + 118 };
function wallH(x, s) {
  const c = river(s), d = Math.abs(x - c), w = gorge(s), L = LAKE(s), ice = icy(s), sd = x > c ? 1 : 2; let h = L + 5 + ridge(x * .3, s) * lerp(24, 34, ice) + 9 * noise(x / 90, s / 90);
  if (ice > 0) h += ice * (10 * Math.abs(2 * noise(x / 70, s / 38) - 1) - 3 + (d / w) * (d / w) * 26); if (ice < 1) h = d < 14 ? lerp(L, h, ice) : lerp(lerp(L, h, ice), h, smooth(14, 46, d));
  const t = smooth(w, w + 60 + 70 * noise(s / 260, sd + 4), d); if (t > 0) { const e = Math.max(0, d - w - 90), H = 130 + 190 * noise(s / 760, sd); h += t * H + 34 * (noise(x / 64, s / 64) - .5) * t + Math.min(e, 900) * .32 + smooth(100, 1100, e) * (190 * noise(x / 420, s / 420) + 120 * Math.abs(2 * noise(x / 190, s / 190) - 1)); }
  const q = Math.hypot(x - NEEDLE.x, s - NEEDLE.s); if (q < 140) h = Math.max(h, NEEDLE.h - Math.max(0, q - 25) * 2.6);                                            // the needle under the castle
  return h;
}
// ---- THREE, THE FRONT: great level steps, each edge a cliff to dive over, a canyon for the river, buttes
export const TREAD = 1250, plain3 = (x, s) => { const f0 = s / TREAD + .22 * (noise(x / 330, s / 2500) - .5), k = Math.floor(f0), f = f0 - k; return lerp(base(k * TREAD), base((k + 1) * TREAD), smooth(.6, .84, f)); };
export const rail = s => 240 + 130 * Math.sin(s / 2600), bed = s => base(s) - 6;           // the railway: an even 4 percent down to the sea, cut through what is higher, on trestles over what is lower
function frontH(x, s) {
  let h = plain3(x, s) + 9 * noise(x / 260, s / 200) + 3 * noise(x / 70, s / 70); const ax = Math.abs(x), b = noise(x / 380 + 11, s / 520); if (b > .74 && ax > 260) h += smooth(.74, .8, b) * 44; const a = Math.max(0, ax - 1150); h += a * .16 + smooth(0, 900, a) * 160 * noise(x / 400, s / 400);
  if (s > 20250 && s < 29750) { const q = Math.abs(x - rail(s)), b = bed(s); if (h > b && q < 60) h = lerp(b, h, smooth(7, 48, q)); }
  const d = Math.abs(x - river(s)), L = LAKE3(s); if (d < 120) h = d < 16 ? L : lerp(L, Math.max(h, L + 2), smooth(16, 95, d)); return h;
}
export const LAKE3 = s => plain3(river(s), s) - 24;
// ---- FOUR, THE COAST: dunes, lagoons, then islands, then nothing but water. The sea is 0
export const seaMask = (x, s) => { const land = 1 - smooth(33900, 35300, s + 700 * (noise(x / 600, 9) - .5)), isle = smooth(.56, .7, noise(x / 420 + 31, s / 420)) * (1 - smooth(38600, 39000, s)), lag = s > 31800 ? smooth(.42, .52, noise(x / 460 + 5, s / 620)) : 1, side = 1 - smooth(900, 1300, Math.abs(x)) * smooth(33500, 35000, s); return Math.max(Math.min(land, lag) * side, isle * smooth(34000, 34800, s), smooth(34, 14, Math.hypot(x, s - 39500)) * .8); };
function coastH(x, s) {
  const m = seaMask(x, s), f = s / 165 + 1.3 * noise(x / 210, s / 400) + .2 * Math.sin(x / 90), t = f - Math.floor(f), w = t < .64 ? smooth(0, .64, t) : 1 - smooth(.64, 1, t), up = 88 * (1 - smooth(30000, 33800, s)); const h = 3 + up + w * lerp(5, 17, noise(x / 330 + 2, s / 330)) + 4 * noise(x / 50, s / 50) + Math.max(0, Math.abs(x) - 1150) * .12 * (1 - smooth(33000, 35000, s)); return Math.max(0, lerp(-14, h, m));
}
const LANDS = [wheatH, wallH, frontH, coastH];
export function raw(x, z) {
  const s = -z, c = s < 0 ? 0 : s > 39999 ? 3 : Math.floor(s / 10000), f = s - c * 10000; let h = LANDS[c](x, s); if (c < 3 && f > 9550) h = lerp(h, LANDS[c + 1](x, s), .5 * smooth(9550, 10000, f)); if (c > 0 && f < 450) h = lerp(LANDS[c - 1](x, s), h, .5 + .5 * smooth(0, 450, f)); if (x > 2300 || x < -2300) h = lerp(h, Math.max(0, base(clamp(s, 0, 40000)) - 90) + (s < 33000 ? 260 * noise(x / 1500 + 5, s / 1300) + 90 * noise(x / 420, s / 420) : 0), smooth(2300, 3150, Math.abs(x)));
  const P = padIx.get(Math.floor(s / 400)); if (P) for (const p of P) { const q = Math.hypot(x - p.x, s - p.s); if (q < p.r * 2) h = lerp(p.h ?? (p.h = LANDS[country(-p.s)](p.x, p.s) + (p.up || 0)), h, smooth(p.r, p.r * 2, q)); }
  return h;
}
// ---- what grows where. field(x, z) -> [kind, random, furrow direction, metres to the edge]
export const KINDS = ['grass', 'wheat', 'stubble', 'ploughed', 'water', 'road', 'rock', 'sand', 'ice', 'poppies'], FW = 150, FL = 230, FA = .35, CA = Math.cos(FA), SA = Math.sin(FA);
export function cellOf(x, z) { const u = x * CA + z * SA, v0 = -x * SA + z * CA, row = Math.floor(u / FW), v = v0 + hash(row, 17) * FL, col = Math.floor(v / FL); return { u, v, row, col, eu: u - row * FW, ev: v - col * FL }; }
export const roadRow = row => ((row % 4) + 4) % 4 === 0;            // the edge at the low side of this row carries a road
export function field(x, z, h) {
  const s = -z, c = cellOf(x, z), id = hash(c.row * 3 + 1, c.col * 5 + 2), eu = Math.min(c.eu, FW - c.eu), e = Math.min(eu, c.ev, FL - c.ev), dr = Math.abs(x - river(s)), dir = hash(c.col, c.row) < .7 ? FA : FA + 1.5708, rnd = fract(id * 97.3); let k;
  if (s < 10000) { k = id < .5 ? 1 : id < .62 ? 2 : id < .72 ? 3 : id < .94 ? 0 : 9; if ((roadRow(c.row) && c.eu < 3) || (roadRow(c.row + 1) && FW - c.eu < 3)) k = 5; if (Math.abs(x) > 1150) k = Math.abs(x) > 1500 ? 6 : 0; if (dr < 42 && s > SPRING) k = dr < RIVER + .5 ? 4 : 0; }
  else if (s < 20000) { const w = gorge(s), ice = icy(s) > .5; k = dr < w ? (ice ? 8 : dr < 14.5 ? 4 : 0) : dr < w + 210 ? 6 : 0; }
  else if (s < 30000) { k = id < .34 ? 1 : id < .56 ? 2 : id < .7 ? 3 : 0; if (Math.abs(x - rail(s)) < 4) k = 5; if (Math.abs(x) > 1250) k = 0; if (dr < 90) k = dr < 16.5 ? 4 : dr < 60 ? 6 : 0; }
  else k = h !== undefined && h < .02 ? 4 : 7;
  return [k, rnd, dir, k === 4 || k > 5 && k < 9 || (k === 0 && s >= 10000 && s < 20000) ? 99 : e];
}
export const FIELD_GLSL = `
float mHash(float a, float b){ vec3 p = vec3(fract(a*.1031), fract(b*.103), fract(a*.0973)); float d = p.x*(p.y+33.33)+p.y*(p.z+33.33)+p.z*(p.x+33.33); p += d; return fract((p.x+p.y)*p.z); }
float mNoise(vec2 q){ vec2 i = floor(q), f = q-i; f = f*f*(3.-2.*f); return mix(mix(mHash(i.x,i.y),mHash(i.x+1.,i.y),f.x),mix(mHash(i.x,i.y+1.),mHash(i.x+1.,i.y+1.),f.x),f.y); }
float mRiver(float s){ return (300.*sin(s/980.+.6)+150.*sin(s/410.+2.1))*smoothstep(700.,2600.,s); }
float mIcy(float s){ return smoothstep(15050.,15500.,s)*(1.-smoothstep(18150.,18500.,s)); }
float mGorge(float s){ float q = (s-14200.)/280.; return 52.+120.*mNoise(vec2(s/560.,3.3))+170.*exp(-q*q)+240.*mIcy(s); }
// kind, random of this field, furrow direction, metres to the edge. In the fourth country (s > 30000) everything at world y < .02 is water, you know y and I do not
vec4 field(vec2 xz){ float s = -xz.y, u = xz.x*${CA.toFixed(8)}+xz.y*${SA.toFixed(8)}, v = -xz.x*${SA.toFixed(8)}+xz.y*${CA.toFixed(8)}, row = floor(u/${FW}.); v += mHash(row,17.)*${FL}.; float col = floor(v/${FL}.), eu = u-row*${FW}., ev = v-col*${FL}., id = mHash(row*3.+1., col*5.+2.), e = min(min(eu,${FW}.-eu),min(ev,${FL}.-ev)), dr = abs(xz.x-mRiver(s)), ax = abs(xz.x), k;
 if(s<10000.){ k = id<.5?1.:id<.62?2.:id<.72?3.:id<.94?0.:9.; float m0 = mod(row,4.), m1 = mod(row+1.,4.); if((m0<.5&&eu<3.)||(m1<.5&&${FW}.-eu<3.)) k = 5.; if(ax>1150.) k = ax>1500.?6.:0.; if(dr<42.&&s>${SPRING}.) k = dr<${RIVER}.5?4.:0.; }
 else if(s<20000.){ float w = mGorge(s); bool ice = mIcy(s)>.5; k = dr<w?(ice?8.:dr<14.5?4.:0.):dr<w+210.?6.:0.; }
 else if(s<30000.){ k = id<.34?1.:id<.56?2.:id<.7?3.:0.; if(abs(xz.x-(240.+130.*sin(s/2600.)))<4.) k = 5.; if(ax>1250.) k = 0.; if(dr<90.) k = dr<16.5?4.:dr<60.?6.:0.; }
 else k = 7.;
 if((k>3.5&&k<4.5)||(k>5.5&&k<8.5)||(k<.5&&s>=10000.&&s<20000.)) e = 99.;
 return vec4(k, fract(id*97.3), mHash(col,row)<.7?${FA}:${(FA + 1.5708).toFixed(4)}, e); }
`;
