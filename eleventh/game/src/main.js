// LONGLEGS. Boot, modules, clock (Ada). HOW TO DOCK ON:
//   Your file is game/src/<name>.js with  export default G => ({ ready?(), step?(dt), frame?(dt, real), resize?(w, h) }). It is loaded as soon as it exists. If it is missing, a stand-in takes its place (standin.js) and nobody says a word.
//   If it is BROKEN (does not parse, throws while starting, throws later), the others go on: it is reported in G.errors, in G.broken and at the lower edge of the page, and the stand-in takes over at start.
//   G.S = the numbers of the brief. READ G.S AFRESH EVERY TIME, never keep it: 'From the beginning' makes a new one. G.events.on('step' | 'leap' | ... , e => {}); 'any' gets all; 'again' = begun anew; 'state' {state, from}; 'hands' {kind}.
//   Directions everywhere: dir 0 = south = -z, vx = sin(dir), vz = -cos(dir). G.lens.dir = where the lens looks, the stick is seen from there. G.time {t (game), real, scale}. G.state 'run' | 'pause'.
//   Chance: const r = G.rng('mine'); r() -> 0..1. Every name has a stream of its own out of ?seed=, so nobody shifts anybody else's dice. Never Math.random.
//   G.scene, G.camera, G.renderer, G.quality 'low' | 'medium' | 'high'. Whoever wants to draw by himself (light.js) sets G.draw = () => {...}.
import * as THREE from 'three'; import * as STAND from './standin.js';
const MODULES = ['input', 'land', 'legs', 'boy', 'flock', 'line', 'beats', 'light', 'lens', 'sound', 'ui'];
const q = new URLSearchParams(location.search), TEST = q.has('test'), L = new Map();
const G = window.G = { THREE, TEST, params: q, canvas: document.getElementById('view'), uiRoot: document.getElementById('ui'), scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(55, 1, .1, 4000), errors: [], broken: [], missing: [], systems: [], seed: +(q.get('seed') || 1), quality: q.get('q') || (matchMedia('(pointer:coarse)').matches ? 'medium' : 'high'), time: { t: 0, real: 0, scale: 1 }, state: 'run', alpha: 0,
  events: { on(n, f) { (L.get(n) || L.set(n, new Set()).get(n)).add(f); return () => L.get(n).delete(f); }, emit(n, d = {}) { for (const f of L.get(n) || []) try { f(d); } catch (e) { report('event ' + n, e); } } },
  rng(name = '') { let h = 2166136261 ^ G.seed; for (const c of String(name)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; } };
addEventListener('error', e => G.errors.push(String(e.message))); addEventListener('unhandledrejection', e => G.errors.push(String(e.reason?.stack || e.reason))); const cerr = console.error; console.error = (...a) => { G.errors.push(a.map(x => x?.stack || String(x)).join(' ')); cerr(...a); };
// one voice for everything that is broken: once per place, not sixty times a second
const res = G.res = { now: 1, n: 0, sum: 0, skip: 1, steps: 0, was: null, done: q.has('fix'), log: [] };
const told = new Set(); function report(who, e) { const k = who + '|' + (e?.message || e); if (told.has(k)) return; told.add(k); G.broken.push({ who, why: String(e?.message || e) }); console.error('BROKEN ' + who, e); G.events.emit('broken', { who, why: String(e?.message || e) }); }
async function load(k) { /*LOAD*/ const u = new URL('./' + k + '.js', import.meta.url), r = await fetch(u, { method: 'HEAD' }); return r.ok ? import(u) : null; /*DAOL*/ }
// a module that throws in the middle of the game is asked thirty times more, then it is left alone
const call = (s, f, ...a) => { if (s.off) return; try { s[f]?.(...a); } catch (e) { report(s.name + '.' + f, e); if (++s.bad > 30) s.off = true; } };
let legs = null, make = null;
async function boot() {
  const R = G.renderer = new THREE.WebGLRenderer({ canvas: G.canvas, antialias: G.quality !== 'low', powerPreference: 'high-performance' }); R.setPixelRatio(res.now = Math.min(globalThis.devicePixelRatio || 1, G.quality === 'low' ? 1 : G.quality === 'medium' ? 1.35 : 2));
  for (const k of MODULES) { let m = null, s = null; try { m = await load(k); if (!m) G.missing.push(k); } catch (e) { report(k + '.js', e); }
    const own = !!m; m ||= STAND[k] ? { ...STAND[k] } : null; if (!m) continue;
    if (k === 'land') G.land = country(m, {});
    if (k === 'legs') { make = (m.createLegs || m.default); try { fresh(); } catch (e) { report('legs.js createLegs', e); make = STAND.legs.createLegs; fresh(); } continue; }
    try { s = typeof m.default === 'function' ? await m.default(G) : null; /* plain data, such as a way, is no system */ } catch (e) { report(k + '.js', e); if (own && STAND[k]) { if (k === 'land') G.land = country(STAND.land, {}); s = await STAND[k].default?.(G); } }
    if (!s) continue; const w = { name: k, bad: 0, off: false, own }; for (const f of ['ready', 'step', 'frame', 'resize']) if (typeof s[f] === 'function') w[f] = s[f].bind(s); G.systems.push(w); if (k === 'land') { const old = G.land; G.land = country(old, s); } else G[k] = s; }
  for (const s of G.systems) call(s, 'ready'); size(); addEventListener('resize', size); advance(STEP); G.booted = true; G.events.emit('boot'); if (!TEST) requestAnimationFrame(loop);
}
// G.land = everything land.js exports AND everything its create(G) returns, always the present state; legs.js gets exactly the same
function country(m, s) { const plain = { what: () => 'grass', roof: () => null, solids: () => [] }; return new Proxy(s, { get: (t, k) => t[k] ?? m[k] ?? plain[k], has: (t, k) => k in t || k in m || k in plain }); }
function fresh() { legs = make(new Proxy({}, { get: (_, k) => G.land[k], has: (_, k) => k in G.land }), { tuning: {}, rnd: G.rng('legs') }); G.legs = legs; G.S = legs.S || legs; }
G.again = () => { fresh(); G.time.t = 0; rest = 0; G.events.emit('again', { S: G.S }); };
G.set = state => { if (state === G.state) return; const from = G.state; G.state = state; G.events.emit('state', { state, from }); };
function size() { const w = innerWidth, h = innerHeight; G.renderer.setSize(w, h, false); G.camera.aspect = w / h; G.camera.updateProjectionMatrix(); for (const s of G.systems) call(s, 'resize', w, h); }
const STEP = 1 / 120, I = { x: 0, z: 0, a: false }; let rest = 0, legBad = 0;
function advance(real) {
  const T = G.time, S = () => G.S; T.real += real; const inp = G.systems.find(s => s.name === 'input'); if (inp) call(inp, 'frame', real, real); const dt = G.state === 'run' ? real * T.scale : 0, s = G.input?.stick || { x: 0, y: 0 }, d = G.lens?.dir ?? 0, c = Math.cos(d), k = Math.sin(d); I.x = s.x * c + s.y * k; I.z = s.x * k - s.y * c; I.a = !!G.input?.hold?.down; rest += dt;
  while (rest >= STEP - 1e-9) { rest -= STEP; T.t += STEP; try { legs.step(I, STEP); } catch (e) { report('legs.step', e); if (++legBad > 30 && make !== STAND.legs.createLegs) { make = STAND.legs.createLegs; fresh(); } } for (const m of G.systems) if (m !== inp && m.step) call(m, 'step', STEP); const ev = S().ev; while (ev?.length) { const e = ev.shift(); G.events.emit(e.n, e); G.events.emit('any', e); } }
  G.alpha = rest / STEP; for (const m of G.systems) if (m !== inp && m.frame) call(m, 'frame', dt, real); G.input?.endFrame?.();
}
// one empty child in somebody's group would take the picture from everybody: it is thrown out, reported, and drawn again
const sweep = o => { let n = 0; for (let i = o.children.length - 1; i >= 0; i--) { const c = o.children[i]; if (!c?.isObject3D || c.isMesh && (!c.geometry?.attributes || !c.material)) { o.children.splice(i, 1); n++; } else n += sweep(c); } return n; }, show = () => G.draw ? G.draw() : G.renderer.render(G.scene, G.camera);
const paint = () => { try { show(); } catch (e) { report('draw', e); const n = sweep(G.scene); if (n) report('scene', new Error(n + ' things without shape or colour thrown out')); try { n ? show() : G.renderer.render(G.scene, G.camera); } catch { } } };
// FEWER PIXELS IF THE PICTURE LIMPS (Ada; Vera: nothing else helps the mist). Two seconds under 48 pictures a second: a fifth fewer pixels each way, at most four times. If a step did not help, it was not the pixels (a phone saving its battery runs at 30 by itself): the step is taken back and nothing is touched any more
function watch(dt) { const q = G.res; if (q.done || document.hidden || dt > .2) return; q.n++; q.sum += dt; if (q.sum < 2) return; const ms = q.sum / q.n * 1000; q.n = q.sum = 0; if (q.skip-- > 0) return; q.log.push([+q.now.toFixed(2), +ms.toFixed(1)]); const set = v => { q.now = v; G.renderer.setPixelRatio(v); size(); q.skip = 1; }; if (q.was) { if (ms > q.was.ms * .93) { set(q.was.ratio); q.done = true; return; } q.was = null; } if (ms > 1000 / 48 && q.steps < 4 && q.now > .5) { q.steps++; q.was = { ratio: q.now, ms }; set(Math.max(.5, q.now * .8)); } }
let last = 0; function loop(now) { requestAnimationFrame(loop); const gap = (now - last) / 1000, dt = Math.min(.05, Math.max(.001, gap)); last = now; watch(gap); advance(dt); paint(); }
// tests: G.test.run(seconds, input or t => input, fps, each)   input = { x, y, a }: stick as seen from the lens (y > 0 away from us) and the one button. each(G) === false stops
G.test = { run(sec, input, fps = 60, each) { const n = Math.round(sec * fps); for (let i = 0; i < n; i++) { if (input) G.input.override(typeof input === 'function' ? input(i / fps, G) : input); advance(1 / fps); if (each && each(G) === false) { G.input.override(null); return i / fps; } } G.input.override(null); return sec; }, draw: paint };
boot().catch(e => report('boot', e));
