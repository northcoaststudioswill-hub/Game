// paint.js: the frame. Bleached ground, shadow-shaped windows into the drowned one, then everything that stands up.
import * as shade from './shade.js';
import { TAU, clamp, lerp, rng, noise, canvas, dab, inkLine, mix, rgba, cloth } from './brush.js';
import { YS, ZS, hueAt, groundStart, drawGround, warm } from './ground.js';
import { drawProp, propsStart } from './props.js';
import { drawFigure, memory } from './figures.js';
import { G } from './state.js';
let cv, ctx, dpr = 1, W = 1, H = 1, ppm = 60, cam = { x: 0, y: 0 }, ox = 0, oy = 0, T = 0, vign = null, halo = null, CY = .54, tock = 0, cap = 2, slow = 0, seen = 0, foes = [];
export function init(c) { cv = c; ctx = c.getContext('2d', { alpha: false }); resize(); addEventListener('resize', resize); }
function resize() {
  W = innerWidth || 1; H = innerHeight || 1; CY = H > W ? .46 : .54; // on a phone the thumbs own the bottom
  dpr = Math.min(devicePixelRatio || 1, cap, Math.sqrt(1.9e6 / (W * H))); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  vign = canvas(64, 64); const g = vign.getContext('2d'), a = g.createRadialGradient(32, 30, 18, 32, 32, 46); a.addColorStop(0, 'rgba(60,20,40,0)'); a.addColorStop(1, 'rgba(70,24,44,.34)'); g.fillStyle = a; g.fillRect(0, 0, 64, 64);
  halo = canvas(64, 64); const h = halo.getContext('2d'), q = h.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,226,150,.34)'); q.addColorStop(1, 'rgba(255,220,140,0)'); h.fillStyle = q; h.fillRect(0, 0, 64, 64);
}
export const project = (x, y, z = 0) => [(x - cam.x) * ppm + W / 2 + ox, ((y - cam.y) * YS - z * ZS) * ppm + H * CY + oy];
export const unproject = (sx, sy) => [(sx - W / 2 - ox) / ppm + cam.x, (sy - H * CY - oy) / (ppm * YS) + cam.y];
const trace = pts => { for (let i = 0; i < pts.length; i++) { const q = project(pts[i][0], pts[i][1]); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.closePath(); };

// If the machine can't keep up, give away pixels, one step at a time, and never take them back mid-game.
function pace() { const t = performance.now(), d = t - seen; seen = t; if (d > 250) return; slow = lerp(slow, d, .02); if (T > 4 && slow > 22 && cap > 1) { cap = cap > 1.5 ? 1.5 : cap > 1.25 ? 1.25 : 1; slow = 14; resize(); } }
export function frame(v) {
  pace(); tock++; foes = v.actors.filter(c => c.mine || (c.aggro && !c.dead));
  T += v.dt; cam = v.cam; ppm = clamp(Math.min(W / 13, H / 7.6), 56, 112) * (cam.zoom || 1); const sk = cam.shake || 0; ox = Math.sin(T * 91) * sk * .6; oy = Math.cos(T * 77) * sk * .6;
  const g = ctx, a = unproject(-20, -20), b = unproject(W + 20, H + 20), R = [a[0], a[1], b[0], b[1]], dir = shade.currentDir(), ang = Math.atan2(dir.y, dir.x), view = { x0: a[0], y0: a[1], x1: b[0], y1: b[1], sx: x => project(x, 0)[0], sy: y => project(0, y)[1] };
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalAlpha = 1; groundStart(); warm(view); propsStart(2.2);
  drawGround(g, false, view); sunWash(g, dir, v);
  // the dark: exactly the polygons that isShaded() reads
  const polys = shade.shadowsIn(R), pools = shade.poolsIn(R), glares = shade.glaresIn(R);
  g.beginPath(); for (const s of polys) trace(s.poly); for (const p of pools) { const [x, y] = project(p.x, p.y); g.moveTo(x + p.r * ppm, y); g.ellipse(x, y, p.r * ppm, p.r * ppm * YS, 0, 0, TAU); }
  g.lineJoin = 'round'; g.strokeStyle = 'rgba(226,120,74,.34)'; g.lineWidth = 13; g.stroke(); g.setLineDash([26, 5, 9, 3, 40, 7]); g.strokeStyle = 'rgba(214,84,58,.62)'; g.lineWidth = 6; g.stroke(); g.setLineDash([]); // scorched lip, outside only: the dark covers its inner half
  g.save(); g.clip(); drawGround(g, true, view, [...polys.map(s => s.box), ...pools.map(p => [p.x - p.r, p.y - p.r, p.x + p.r, p.y + p.r])]); for (const p of pools) pool(g, p); g.restore();
  if (glares.length) { g.save(); g.beginPath(); for (const q of glares) trace(q.poly); g.strokeStyle = 'rgba(255,214,120,.9)'; g.lineWidth = 8; g.stroke(); g.clip(); drawGround(g, false, view); g.fillStyle = 'rgba(255,246,206,.55)'; g.fillRect(0, 0, W, H); g.restore(); }
  // everything upright, far to near
  const L = [], near = (o, m) => o.x > a[0] - m && o.x < b[0] + m && o.y > a[1] - m && o.y < b[1] + m + (o.h || 0) * 1.3;
  for (const p of [...v.props, ...v.structs]) if (near(p, 10)) L.push([sortY(p), () => prop(g, p, ang, v)]);
  for (const c of G.cairns || []) if (near(c, 2)) L.push([c.y, () => cairn(g, c, ang)]);
  for (const w of v.wells || []) if (near(w, 5)) L.push([w.y, () => well(g, w)]);
  for (const n of v.nodes) if (near(n, 2)) L.push([n.y, () => node(g, n)]);
  for (const d of v.drops) if (near(d, 3)) L.push([d.y, () => dropped(g, d)]);
  for (const o of v.bodies) if (near(o, 2) && o.state !== 'buried') L.push([o.y - .2, () => fallen(g, o, dir)]);
  for (const c of v.actors) if (near(c, c.kind === 'parasol' || c.kind === 'lamplighter' ? 5 : 2.4)) { if (!c.ghost) smudge(g, c); L.push([c.ghost ? 1e6 : c.y, () => actor(g, c, dir, v)]); }
  L.sort((p, q) => p[0] - q[0]); for (const l of L) l[1]();
  for (const s of v.shots) shot(g, s); particles(g, v.dt);
  if (v.ghost) ghost(g, v.ghost); hidden(g, v, dir); motes(g, dir, v.dt); g.drawImage(vign, 0, 0, W, H);
  const heat = G.player?.burn || 0; if (heat > .02) { g.fillStyle = `rgba(255,238,196,${heat * .2})`; g.fillRect(0, 0, W, H); }
}
const sortY = p => { const s = Math.abs(Math.sin(p.rot || 0)) * (p.w || 1) / 2 + Math.abs(Math.cos(p.rot || 0)) * (p.d || 1) / 2; return p.y + Math.min(s, .5) - .1 + ((p.z0 || 0) > .5 ? .8 : 0); };
function sunWash(g, dir) { // raking light: hotter toward the sun, a breath of peach where it leaves
  const x = -dir.x, y = -dir.y * YS, r = Math.max(W, H) * .6, q = g.createLinearGradient(W / 2 + x * r, H / 2 + y * r, W / 2 - x * r, H / 2 - y * r), k = G.sun?.glare || 0; q.addColorStop(0, `rgba(255,253,238,${.5 + k * .4})`); q.addColorStop(.5, `rgba(255,240,206,${.08 + k * .4})`); q.addColorStop(1, `rgba(232,166,116,${.24 - k * .1})`); g.fillStyle = q; g.fillRect(0, 0, W, H);
}
const lookSh = new Map();
function prop(g, p, ang, v) {
  const k = p.id, now = shade.shadeVersion(); let s = lookSh.get(k); if (!s || now - s.v > 8) { const dx = -Math.cos(ang), dy = -Math.sin(ang), r = Math.min(p.w || 1, p.d || 1) / 2 + .3, id = p.type ? 'b:' + p.id : p.id; s = { v: now + (Math.random() * 4 | 0), sh: shade.coverage(p.x + dx * r, p.y + dy * r, .6, id) }; lookSh.set(k, s); }
  // Never let a wall hide the fight, or the only safe ground: things in the way go to glass, edges kept.
  const me = G.player, h = p.h || 2, half = Math.max((p.w || 1) * Math.abs(Math.cos(p.rot || 0)), (p.d || 1)) / 2, up = h * ZS / YS; let hide = 0;
  if (h > 1.4) { for (const c of foes) if (c.y < p.y + .1 && c.y > p.y - up - .3 && Math.abs(c.x - p.x - (p.lx || 0) * .4) < half + .7) { hide = 1; break; }
    if (!hide && me && Math.sin(ang) < -.15 && me.y < p.y + 2.4 && me.y > p.y - up - 3.5 && Math.abs(me.x - p.x) < half + 3.2 && !(p.z0 > .5)) hide = .8; }
  p._f = lerp(p._f ?? 0, hide, .12); const f = p._f; g.globalAlpha = 1 - f * .76; const [px, py] = project(p.x, p.y), rad = Math.max(p.w || 1, p.d || 1) * ppm * .62 + 40 + Math.abs(p.lx || 0) * ppm, seen = px > -rad && px < W + rad && py > -rad * YS && py < H + rad * YS + ((p.h || 2) * ZS) * ppm; drawProp(g, p, ppm, project, ang, s.sh, p.id, seen); g.globalAlpha = 1; if (f > .15 && seen) cage(g, p, f);
}
function cage(g, p, f) { // the edges of a thing you can see through
  const F = shade.footprint(p), k = p.ts ?? 1, t = F.map(([x, y]) => project(p.x + (x - p.x) * k + (p.lx || 0), p.y + (y - p.y) * k + (p.ly || 0), p.h || 2)), b = F.map(([x, y]) => project(x, y, p.z0 || 0)), hull = shade.hull([...t, ...b]); g.strokeStyle = `rgba(26,20,48,${f * .8})`; g.lineWidth = 2.6; g.beginPath(); hull.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0], q[1])); g.closePath(); g.stroke(); g.lineWidth = 1.4; g.beginPath(); t.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0], q[1])); g.closePath(); g.stroke(); }
function smudge(g, c) { const [x, y] = project(c.x, c.y), r = Math.min(.55, c.r || .4) * ppm, air = c.state === 'dodge' ? .6 : 1; g.fillStyle = 'rgba(58,30,44,.30)'; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(x + (i - 1) * r * .28, y + i * 1.5, r * (1.15 - i * .18) * air, r * .5 * air, 0, 0, TAU); g.fill(); } }
// Bodies that aren't mid-swing are painted at half rate onto a card of their own, and the card is moved every frame.
let odd = 0; const LIVELY = /windup|strike|dodge|mime/;
function figure(g, c, dir, dt, still) {
  const m = memory(c); c.edge = m.edge || 0; c.edgeTo = m.was; if (c.mine || c.ghost || c.kind === 'parasol' || c.kind === 'lamplighter' || LIVELY.test(c.state) || c.flash > .6 || c.edge > .03) { m.card = m.card && null; return drawFigure(g, c, ppm, project, dir, dt); }
  const k = Math.max(.8, (c.h || 1.8) / 1.8) * ppm, w = 2.3 * k, up = 2.75 * k, dn = 1.7 * k, W2 = Math.ceil(w * 2 * dpr), H2 = Math.ceil((up + dn) * dpr); m.owed = (m.owed || 0) + dt; m.turn ??= odd++ & 1; let e = m.card;
  if (!e || e.width !== W2 || (still ? m.lit !== c.shade : (tock & 1) === m.turn)) { if (!e || e.width !== W2) { e = m.card = spare.pop() || canvas(1, 1); e.width = W2; e.height = H2; } const q = e.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, W2, H2); q.setTransform(dpr, 0, 0, dpr, 0, 0); if (still && m.lit !== c.shade) m.sh = c.shade ? 1 : 0; m.lit = c.shade; drawFigure(q, c, ppm, () => [w, up], dir, m.owed); m.owed = 0; }
  const [x, y] = project(c.x, c.y); g.drawImage(e, x - w, y - up, W2 / dpr, H2 / dpr); return m;
}
const spare = [];
// The edge between light and dark decides fights, so crossing it is an event: gold and dry going out, blue and wet going in.
function crossing(c, m, dt) {
  c.edge = m.edge = Math.max(0, (m.edge || 0) - dt / .4); c.edgeTo = m.was; if (c.ghost || c.dead || c.kind === 'parasol') return; const now = c.shade !== false; if (m.was === undefined) m.was = now; m.edgeCd = (m.edgeCd || 0) - dt; if (now === m.was || m.edgeCd > 0) return; m.was = now; m.edgeCd = .28; m.edge = 1; c.edge = 1; c.edgeTo = now; const big = c.kind === 'tick' ? .5 : c.mine ? 1.25 : 1, d = shade.currentDir();
  P.push({ k: 'lip', x: c.x, y: c.y, z: 0, t: 0, life: .34, s: 1.05 * big, c: now ? '#7ff0f4' : '#fff3c4', c2: now ? '#1c3a8c' : '#f08a2c' });
  if (now) spit(9 * big, () => ({ k: 'cold', x: c.x + rr(-.45, .45), y: c.y + rr(-.3, .3), z: .05, vx: 0, vy: 0, vz: rr(1, 2.6), t: 0, life: rr(.3, .6), s: rr(.09, .2), c: Math.random() < .5 ? '#8ff0f4' : '#5a86e0' }));
  else spit(11 * big, () => { const a = rr(-.6, .6), v = rr(1.5, 4.5); return { k: 'shard', x: c.x, y: c.y, z: rr(.3, 1.3), vx: (d.x * Math.cos(a) - d.y * Math.sin(a)) * v, vy: (d.x * Math.sin(a) + d.y * Math.cos(a)) * v, vz: rr(0, 2), t: 0, life: rr(.25, .5), s: rr(.05, .11), a, c: Math.random() < .5 ? '#ffd24a' : '#fffbe6' }; });
}
function sparks(x, y, z, n, ang) { spit(n, () => { const a = ang + rr(-.6, .6), v = rr(3, 9); return { k: 'spark', x, y, z, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: rr(1, 5), t: 0, life: rr(.15, .4), s: rr(.1, .2), c: Math.random() < .5 ? '#fff2b0' : '#ffa030' }; }); }
function actor(g, c, dir, v) {
  if (c.kind === 'sexton' && !c.noslab || c.kind === 'parasol') c.big = true;
  const m = figure(g, c, dir, v.dt || .001);
  crossing(c, m, v.dt); if (c.kind === 'gleaner' && c.state === 'strike' && m.tipW && m.tipW[2] < .75) sparks(m.tipW[0], m.tipW[1], .1, 2, c.face + 2.4); if (c.state === 'dodge' && Math.random() < v.dt * 30) puff(c.x, c.y, c.shade, 1);
  if (c.state === 'run' && Math.floor(m.step / Math.PI) !== m.foot) { m.foot = Math.floor(m.step / Math.PI); puff(c.x, c.y, c.shade, .5); }
  if ((c.burn || 0) > .35 && Math.random() < v.dt * 22 * c.burn) P.push({ k: 'smoke', x: c.x + (Math.random() - .5) * .4, y: c.y, z: .8 + Math.random() * .8, vx: dir.x * .7, vy: dir.y * .7, vz: .9, t: 0, life: 1.1, s: .2 + Math.random() * .2 });
  if (m.glow && !c.dead) { const [x, y] = [(m.glow[0] - cam.x) * ppm + W / 2 + ox, ((m.glow[1] - cam.y) * YS - m.glow[2] * ZS) * ppm + H * CY + oy]; g.drawImage(halo, x - ppm * .5, y - ppm * .5, ppm, ppm); }
  if (!c.mine && c.name && (c.kind === 'peer' || c.debt)) { const [x, y] = project(c.x, c.y, (c.h || 1.8) + .5); g.font = `600 ${Math.round(ppm * .22)}px "Saira Stencil One", "Arial Narrow", sans-serif`; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = 'rgba(18,15,38,.85)'; g.strokeText(String(c.name).slice(0, 28), x, y); g.fillStyle = c.debt ? '#ff8a64' : '#fff6de'; g.fillText(String(c.name).slice(0, 28), x, y); }
}
function hidden(g, v) { const p = v.actors.find(c => c.mine); if (!p) return; }
function fallen(g, o, dir) { figure(g, { ...o, id: 'b' + o.id, h: { sexton: 2.4, tick: .7, glint: 1.9 }[o.kind] || 1.8, state: 'dead', t: 1, shade: shade.isShaded(o.x, o.y), noslab: true, seed: 2, flash: 0 }, dir, .016, true);
  if (o.state === 'fresh') { const [x, y] = project(o.x, o.y, .5 + Math.sin(T * 2) * .05); for (let i = 0; i < 3; i++) { const t = T * 1.4 + i * 2.1; g.fillStyle = ['#e8fff8', '#8fe6da', '#fff'][i]; g.beginPath(); const px = x + Math.cos(t) * 13, py = y + Math.sin(t) * 5 - i * 3; g.moveTo(px, py - 6); g.lineTo(px + 3, py); g.lineTo(px, py + 6); g.lineTo(px - 3, py); g.fill(); } } }
// A swing, as one loaded brush. outer and inner are screen points along the sweep; rgb is 'r,g,b'. trails.js calls this.
export function brushArc(g, outer, inner, alpha, rgb) {
  const n = Math.min(outer.length, inner.length); if (n < 3) return; const seg = (i, f) => [lerp(inner[i][0], outer[i][0], f), lerp(inner[i][1], outer[i][1], f)], band = (f0, f1, col, from = 0) => { g.beginPath(); for (let i = from; i < n; i++) { const p = seg(i, f1); i > from ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } for (let i = n - 1; i >= from; i--) { const p = seg(i, lerp(f1, f0, (i - from) / (n - 1 - from || 1))); g.lineTo(p[0], p[1]); } g.closePath(); g.fillStyle = col; g.fill(); };
  band(-.05, 1.09, `rgba(22,14,48,${alpha * .75})`); band(.05, 1, `rgba(${rgb},${alpha * .8})`); band(.55, .97, `rgba(255,255,250,${alpha})`, Math.floor(n * .25));
  g.lineCap = 'round'; for (let h = 0; h < 5; h++) { const f = .12 + h * .17, a = Math.floor(n * (.05 + (h * 37 % 10) * .03)), b = Math.floor(n * (.72 + (h * 53 % 10) * .028)); g.beginPath(); for (let i = a; i < b; i++) { const p = seg(i, f); i > a ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.strokeStyle = h % 2 ? `rgba(22,14,48,${alpha * .5})` : `rgba(255,255,250,${alpha * .55})`; g.lineWidth = 1.2 + h % 3; g.stroke(); } // bristles
}
// ---- things in the world with no caster of their own ----
function pool(g, p) { const [x, y] = project(p.x, p.y), r = p.r * ppm, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(6,14,44,.9)'); q.addColorStop(.7, 'rgba(12,34,84,.55)'); q.addColorStop(1, 'rgba(40,120,170,.25)'); g.save(); g.translate(x, y); g.scale(1, YS); g.translate(-x, -y); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.restore();
  for (let i = 0; i < 5; i++) { const k = (T * .16 + i / 5) % 1; g.strokeStyle = `rgba(120,214,232,${(1 - k) * k * 1.6})`; g.lineWidth = 2.4 * (1 - k) + .6; g.beginPath(); g.ellipse(x, y, r * k, r * k * YS, 0, i, i + 4.4); g.stroke(); } }
function well(g, w) { // a sunk ring of ship's iron with cold standing up out of it
  const [x, y] = project(w.x, w.y), r = ppm * .72, lit = G.save?.wells?.includes(w.id), R = rng(5); g.fillStyle = '#04081c'; g.beginPath(); g.ellipse(x, y, r, r * YS, 0, 0, TAU); g.fill();
  for (let i = 0; i < 16; i++) { const t = i / 16 * TAU, s = Math.sin(t), px = x + Math.cos(t) * r, py = y + s * r * YS, h = ppm * (.2 + (i % 4 === 0 ? .16 : 0)); if (s < -.2 && !lit) continue; g.fillStyle = '#120f26'; g.fillRect(px - 9, py - h - 2, 18, h + 6); dab(g, ['#2f5480', '#3f6f98', '#264468'][i % 3], px, py - h / 2, h + 4, 15, Math.PI / 2, 1, i); dab(g, '#a8e4ec', px, py - h + 2, 15, 4, 0, .9, i); }
  const n = lit ? 7 : 3; for (let i = 0; i < n; i++) { const k = (T * .22 + i / n) % 1, sx = x + Math.sin(i * 2.4 + T * .7) * r * .45, h = ppm * (lit ? 2.3 : .9); g.globalAlpha = Math.sin(k * Math.PI) * .55; dab(g, i % 2 ? '#8fe6f0' : '#5a9ed8', sx, y - k * h, ppm * (.5 + k * .5), ppm * .16, Math.PI / 2 + Math.sin(T + i) * .16, 1, i); } g.globalAlpha = 1; }
function node(g, n) { const [x, y] = project(n.x, n.y), R = rng(Math.floor(Math.abs(n.x * 91 + n.y * 37)) + 3), sh = shade.isShaded(n.x, n.y), s = ppm / 60; g.fillStyle = 'rgba(50,28,44,.35)'; g.beginPath(); g.ellipse(x, y + 2, 26 * s, 9 * s, 0, 0, TAU); g.fill();
  if (n.kind === 'bone') for (let i = 0; i < 2 + n.left; i++) { // composite offcuts: bent plate, honeycomb edge
    const px = x + (i - 2) * 11 * s, l = (R() - .5) * 26 * s, h = (16 + R() * 24) * s, w = (9 + R() * 7) * s, q = [[px - w, y + 3], [px - w + l, y - h], [px + w * .7 + l, y - h * (.8 + R() * .3)], [px + w, y + 4]]; g.beginPath(); q.forEach((a, j) => g[j ? 'lineTo' : 'moveTo'](a[0], a[1])); g.closePath(); g.strokeStyle = '#1a1430'; g.lineWidth = 3.6; g.stroke(); g.fillStyle = sh ? ['#7c86c0', '#5c66a4', '#949ed4'][i % 3] : ['#fffaf0', '#e4dcc8', '#cfd6cc'][i % 3]; g.fill(); inkLine(g, [q[1], q[2]], 4 * s, sh ? '#c4ccf4' : '#f0a050', R, .1); inkLine(g, [[px - w * .4 + l * .3, y - h * .25], [px + w * .5 + l * .4, y - h * .3]], 2, sh ? '#2c3068' : '#a08c70', R, .2); }
  else for (let i = 0; i < 2 + n.left; i++) { const a = -Math.PI / 2 + (i - 2) * .34 + (R() - .5) * .3, h = (24 + R() * 24) * s, tx = x + Math.cos(a) * h, ty = y + Math.sin(a) * h, bx = x + (i - 2) * 6 * s; g.beginPath(); g.moveTo(bx - 6 * s, y + 2); g.lineTo(tx - 2, ty + 5); g.lineTo(tx + 2, ty); g.lineTo(bx + 6 * s, y + 3); g.closePath(); g.strokeStyle = '#14243e'; g.lineWidth = 3.2; g.stroke(); g.fillStyle = sh ? '#2f9cb4' : '#8fdcd0'; g.fill(); g.beginPath(); g.moveTo(bx, y + 2); g.lineTo(tx + 2, ty); g.lineTo(bx + 6 * s, y + 3); g.fillStyle = sh ? '#a8f4f4' : '#f4fffa'; g.fill(); } }
function cairn(g, c, ang) { // a beacon staked where someone was buried
  const k = 'c' + c.id, sh = shade.coverage(c.x - Math.cos(ang) * .7, c.y - Math.sin(ang) * .7, .3, 'c:' + c.id); drawProp(g, { id: k, kind: 'cairn', x: c.x, y: c.y, r: .42, h: 1.1, ts: .4 }, ppm, project, ang, sh, k); }
function dropped(g, d) { // a shadow standing up with nobody in it
  const [x, y] = project(d.x, d.y), h = ppm * 1.9, w = ppm * .34, s = t => Math.sin(T * 1.7 + t * 5) * w * .16; g.save(); g.globalAlpha = .9; g.fillStyle = d.mine === false ? '#2a2550' : '#1a1440'; g.beginPath(); g.moveTo(x - w, y + 4); for (let i = 0; i <= 8; i++) { const t = i / 8; g.lineTo(x - w * (1 - t * .55) + s(t), y - h * .72 * t); } g.ellipse(x + s(1), y - h * .84, w * .5, w * .62, 0, 2.4, 7); for (let i = 8; i >= 0; i--) { const t = i / 8; g.lineTo(x + w * (1 - t * .55) + s(t), y - h * .72 * t); } g.fill(); g.restore();
  for (let i = 0; i < 6; i++) dab(g, ['#4b3f94', '#7d62c8', '#2f86ae'][i % 3], x + s(i / 6) + Math.sin(i * 2) * w * .4, y - h * (.1 + i * .12), h * .24, w * .3, Math.PI / 2 + .1, .55, i); g.fillStyle = '#f4502c'; for (let i = 0; i < 4; i++) { const t = T * .9 + i * 1.6; g.fillRect(x + Math.cos(t) * w * 1.5, y - h * .5 + Math.sin(t * 1.3) * h * .3, 4, 4); } }
function shot(g, s) { const [x, y] = project(s.x, s.y, s.z ?? 1), a = Math.atan2((s.vy || 0) * YS, s.vx || 1), l = ppm * .7; dab(g, '#ff2f92', x - Math.cos(a) * l * .5, y - Math.sin(a) * l * .5, l * 1.6, ppm * .28, a, .9, 1); dab(g, '#fffdf0', x, y, l * .7, ppm * .17, a, 1, 0); }
function ghost(g, q) { const k = shade.shadowPoly({ x: q.x, y: q.y, w: q.w || 2.6, d: q.d || .35, rot: q.rot || 0, h: q.h || 3, z0: q.z0 || 0 }, shade.currentDir(), shade.currentReach()), ok = q.ok !== false; g.beginPath(); trace(k); g.fillStyle = ok ? 'rgba(52,44,120,.42)' : 'rgba(200,40,70,.3)'; g.fill(); g.setLineDash([10, 6]); g.lineWidth = 2.5; g.strokeStyle = ok ? '#2b2050' : '#c8304a'; g.stroke(); g.setLineDash([]); g.globalAlpha = .62; drawProp(g, { ...q, id: 'ghost', type: q.type, h: q.h || 3, w: q.w || 2.6, d: q.d || .35, mine: true }, ppm, project, Math.atan2(shade.currentDir().y, shade.currentDir().x), ok ? 0 : 1, 'ghost'); g.globalAlpha = 1; }
// ---- loose paint: impacts, dust, smoke ----
const P = [], LIVE = 240;
const spit = (n, f) => { for (let i = 0; i < n && P.length < LIVE; i++) P.push(f(i)); }, rr = (a, b) => a + Math.random() * (b - a);
function puff(x, y, sh, k) { spit(Math.ceil(4 * k), () => ({ k: 'dust', x: x + rr(-.2, .2), y: y + rr(-.1, .1), z: .05, vx: rr(-.7, .7), vy: rr(-.4, .4), vz: rr(.2, .8), t: 0, life: rr(.3, .55), s: rr(.12, .26) * (.6 + k * .5), c: sh ? '#5a5a9c' : '#d8bf90' })); }
export function burst(kind, x, y, o = {}) {
  const z = o.z ?? 1, ang = o.ang ?? 0;
  if (kind === 'hit' || kind === 'heavyhit' || kind === 'blood') { const n = kind === 'heavyhit' ? 22 : 13; P.push({ k: 'slash', x, y, z, a: ang + Math.PI / 2 + rr(-.5, .5), t: 0, life: kind === 'heavyhit' ? .2 : .14, s: kind === 'heavyhit' ? 2.3 : 1.5 });
    spit(n, i => { const a = ang + rr(-.8, .8), v = rr(2, 8); return { k: i % 3 ? 'ink' : 'shard', x, y, z, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: rr(0, 4.5), t: 0, life: rr(.35, .7), s: rr(.05, .15), a, c: i % 3 ? '#1c1440' : '#d4fff6' }; }); }
  else if (kind === 'glass' || kind === 'shard' || kind === 'strip' || kind === 'gather') spit(14, () => { const a = rr(0, TAU), v = rr(1, 4); return { k: 'shard', x, y, z: .4, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: rr(2, 5), t: 0, life: rr(.5, .9), s: rr(.06, .16), a, c: Math.random() < .5 ? '#8fe6da' : '#f4fffa' }; });
  else if (kind === 'die' || kind === 'bloom' || kind === 'trip' || kind === 'land') { // something heavy met the ground, or came apart
    const big = o.big || kind === 'bloom' ? 1.7 : 1; P.push({ k: 'ring', x, y, z: .05, t: 0, life: .45, s: 2.6 * big, c: kind === 'die' ? '#1c1440' : '#8a5a4a' }); spit(16 * big, () => { const a = rr(0, TAU), v = rr(2, 6) * big; return { k: 'dust', x: x + Math.cos(a) * .4, y: y + Math.sin(a) * .4, z: .1, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: rr(.6, 2.4), t: 0, life: rr(.5, 1), s: rr(.25, .5) * big, c: '#d8bf90' }; });
    if (kind === 'die') spit(18, () => { const a = rr(0, TAU), v = rr(1, 5); return { k: 'shard', x, y, z, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: rr(2, 6), t: 0, life: rr(.6, 1.1), s: rr(.06, .18), a, c: ['#f2c230', '#a4b0ac', '#8fe6da', '#1c1440'][Math.random() * 4 | 0] }; }); }
  else if (kind === 'sunhit') { // the good hit: gold crack, right through
    for (let i = 0; i < 3; i++) P.push({ k: 'slash', x, y, z, a: ang + Math.PI / 2 + (i - 1) * .8, t: 0, life: .24, s: i === 1 ? 1.15 : .6, c: '#fffbe0', c2: '#f08a1c' }); P.push({ k: 'lip', x, y, z: 0, t: 0, life: .3, s: .7, c: '#fff3c4', c2: '#f08a2c' }); sparks(x, y, z, 9, ang);
    spit(5, () => { const a = ang + rr(-.9, .9), v = rr(2, 7); return { k: 'shard', x, y, z, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: rr(1, 5), t: 0, life: rr(.4, .8), s: rr(.08, .2), a, c: ['#ffc94a', '#3a2a5c', '#fffbe6'][Math.random() * 3 | 0] }; }); }
  else if (kind === 'dull') { spit(6, () => { const a = ang + Math.PI + rr(-1, 1), v = rr(1, 3); return { k: 'shard', x, y, z, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: rr(0, 2), t: 0, life: rr(.2, .35), s: rr(.04, .08), a, c: '#9a93a8' }; }); P.push({ k: 'slash', x, y, z, a: ang + Math.PI / 2, t: 0, life: .1, s: .7, c: '#c8c0cc', c2: '#5a5068' }); }
  else if (kind === 'catch') { P.push({ k: 'slash', x, y, z, a: ang + .4, t: 0, life: .2, s: 2.2, c: '#fffdf4', c2: '#ff2f92' }); sparks(x, y, z, 26, ang + Math.PI); }
  else if (kind === 'spark') sparks(x, y, z, 5, ang);
  else if (kind === 'slash') P.push({ k: 'slash', x, y, z, a: ang, t: 0, life: .16, s: 1.8 });
  else if (kind === 'bone' || kind === 'mend' || kind === 'bury' || kind === 'light') spit(14, () => { const a = rr(0, TAU), v = rr(1, 3.4); return { k: 'shard', x, y, z: .4, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: rr(2, 5), t: 0, life: rr(.5, .9), s: rr(.05, .14), a, c: ['#fffaf0', '#cfd6cc', '#f0a050', '#7ff0ea'][Math.random() * 4 | 0] }; });
  else if (kind === 'shadow') spit(22, () => ({ k: 'cold', x: x + rr(-.5, .5), y: y + rr(-.3, .3), z: rr(0, 1.2), vx: 0, vy: 0, vz: rr(.6, 2), t: 0, life: rr(.6, 1.1), s: rr(.14, .3), c: Math.random() < .3 ? '#ff6238' : '#4b3f94' }));
  else if (kind === 'smoke' || kind === 'burn') spit(8, () => ({ k: 'smoke', x: x + rr(-.3, .3), y, z: rr(.2, 1.2), vx: rr(-.3, .3), vy: 0, vz: rr(.6, 1.4), t: 0, life: 1.2, s: rr(.2, .4) }));
  else if (kind === 'heal' || kind === 'rest' || kind === 'level') spit(20, () => ({ k: 'cold', x: x + rr(-.6, .6), y: y + rr(-.4, .4), z: 0, vx: 0, vy: 0, vz: rr(1, 2.6), t: 0, life: rr(.7, 1.3), s: rr(.1, .24), c: '#8fe6f0' }));
  else { spit(o.n || 14, () => { const a = rr(0, TAU), v = rr(.6, 3.2); return { k: 'dust', x, y, z: .1, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: rr(.4, 2), t: 0, life: rr(.4, .9), s: rr(.18, .42), c: o.color || '#d8bf90' }; }); }
}
function particles(g, dt) {
  for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.t += dt; if (p.t > p.life) { P[i] = P[P.length - 1]; P.pop(); continue; } const k = p.t / p.life;
    if (p.k === 'slash') { const [x, y] = project(p.x, p.y, p.z), l = ppm * p.s * (.5 + k), w = ppm * .34 * (1 - k); dab(g, p.c2 || '#1a1238', x + (p.c2 ? 0 : 3), y + (p.c2 ? 0 : 4), l * 1.08, w * (p.c2 ? 2 : 1.5), p.a, .85, 1); dab(g, p.c || '#fffdf4', x, y, l, w, p.a, 1, 0); continue; }
    if (p.k === 'lip') { const [x, y] = project(p.x, p.y), e = 1 - (1 - k) * (1 - k), q = ppm * p.s * (.25 + e * .75), th = ppm * .3 * (1 - k); for (const [c, o, w] of [[p.c2, 1.08, 1.5], [p.c, 1, .8]]) for (let n = 0; n < 18; n++) { const a = n / 18 * TAU + p.x, u = -Math.sin(a), w2 = Math.cos(a) * YS; dab(g, c, x + Math.cos(a) * q * o, y + Math.sin(a) * q * o * YS, q * .46, th * w * (.7 + (n * 7 % 5) * .15), Math.atan2(w2, u), (1 - k * k) * .95, n); } continue; }
    if (p.k === 'spark') { p.vz -= 14 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z = Math.max(0, p.z + p.vz * dt); const [x, y] = project(p.x, p.y, p.z), vx = p.vx, vy = p.vy * YS - p.vz * ZS, l = Math.hypot(vx, vy) || 1, q = ppm * p.s * (1 - k) * 1.6; g.strokeStyle = p.c; g.lineWidth = 2.4 * (1 - k) + .6; g.beginPath(); g.moveTo(x, y); g.lineTo(x - vx / l * q, y - vy / l * q); g.stroke(); continue; }
    if (p.k === 'ring') { const [x, y] = project(p.x, p.y), q = ppm * p.s * (.25 + .75 * Math.sqrt(k)); for (let n = 0; n < 11; n++) { const a = n / 11 * TAU + p.s; dab(g, p.c, x + Math.cos(a) * q, y + Math.sin(a) * q * YS, q * .55, ppm * .26 * (1 - k), Math.atan2(Math.cos(a) * YS, -Math.sin(a)), (1 - k) * .8, n); } continue; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.k === 'ink' || p.k === 'shard') { p.vz -= 16 * dt; if (p.z < 0) { p.z = 0; p.vx *= .2; p.vy *= .2; p.vz = 0; } } else { p.vx *= 1 - 2.5 * dt; p.vy *= 1 - 2.5 * dt; if (p.k === 'dust') p.vz *= 1 - 3 * dt; }
    const [x, y] = project(p.x, p.y, p.z), s = p.s * ppm;
    if (p.k === 'shard') { const a = p.a + p.t * 9; g.fillStyle = p.c; g.beginPath(); g.moveTo(x + Math.cos(a) * s, y + Math.sin(a) * s); g.lineTo(x + Math.cos(a + 2.4) * s * .5, y + Math.sin(a + 2.4) * s * .5); g.lineTo(x + Math.cos(a - 2.4) * s * .5, y + Math.sin(a - 2.4) * s * .5); g.fill(); }
    else if (p.k === 'ink') dab(g, p.c, x, y, s * 2.6, s * 1.2, Math.atan2(p.vy * YS - p.vz * ZS, p.vx), 1 - k * k, i);
    else dab(g, p.k === 'smoke' ? (i % 3 ? '#4a3a56' : '#8a6a70') : p.c, x, y, s * (1.6 + k * 2.4), s * (.9 + k * 1.2), p.k === 'cold' ? Math.PI / 2 : i, (1 - k) * (p.k === 'smoke' ? .5 : .75), i); }
}
const M = Array.from({ length: 34 }, (_, i) => ({ x: Math.random(), y: Math.random(), s: .4 + Math.random(), i }));
function motes(g, dir, dt) { for (const m of M) { m.x = (m.x + (dir.x * .018 + .004) * dt * m.s + 1) % 1; m.y = (m.y + (dir.y * .018 - .006) * dt * m.s + 1) % 1; const x = m.x * W, y = m.y * H, [wx, wy] = unproject(x, y), d = shade.isShaded(wx, wy); dab(g, d ? '#8fe6f0' : '#fffef6', x, y, 9 * m.s, 2.6 * m.s, .3 + m.i, d ? .5 + .4 * Math.sin(T * 2 + m.i) : .9, m.i); } }
