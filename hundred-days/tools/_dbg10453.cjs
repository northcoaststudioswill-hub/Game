// The small stories (src/game/strands, docs/STRANDS.md): read, played and pictured.
//   node tools/strands.cjs --lint [id ...]              what is wrong with them, without a browser (two seconds)
//   node tools/strands.cjs --places [id ...]            whether people and things have somewhere to stand, in the real city
//   node tools/strands.cjs --play coat[:ending] [--touch] [--keys]   plays a way to each ending (or to that one): by the pad, a finger or the keyboard
//   node tools/strands.cjs --shot coat.step out.jpg [--size 390x760] [--frames 8] [--cols 4] [--how took:0] [--from x,z] [--state '{"coat":"in"}'] [--hour h] [--quality high] [--nobridge]
//   node tools/strands.cjs --life left|all [--log f]    a whole life past them, or after every one of them: see the head of `life`
//   node tools/strands.cjs --breaks                     everything that can interrupt a moment
//   node tools/strands.cjs --cost                       draws, triangles and time
// `example` can be named anywhere; it is put in for the occasion. PAGE=dist/game.html for the release build (build it first: sh tools/gb.sh).
const path = require('path'), fs = require('fs'), os = require('os'), { execFileSync } = require('child_process'), root = path.resolve(__dirname, '..');
const has = (k) => process.argv.includes(k), arg = (k, d) => (has(k) ? process.argv[process.argv.indexOf(k) + 1] : d), rest = (k) => { const l = []; for (const a of process.argv.slice(process.argv.indexOf(k) + 1)) { if (a.startsWith('--')) break; l.push(a); } return l; };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'strands-')); process.on('exit', () => fs.rmSync(tmp, { recursive: true, force: true }));
const bundle = (entry, out, ...more) => { execFileSync(path.join(root, 'node_modules/.bin/esbuild'), [path.join(root, entry), '--bundle', '--log-level=error', `--outfile=${path.join(tmp, out)}`, ...more]); return path.join(tmp, out); };
// (some files of the game look at the window as they are read; only what they say is wanted here)
const NOWHERE = 'var any=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:k===Symbol.iterator?function*(){}:any,apply:()=>any,construct:()=>any,set:()=>true});var window=globalThis,document=any,location={search:""},matchMedia=()=>({matches:false,addEventListener(){}}),localStorage={getItem:()=>null,setItem(){}},addEventListener=()=>{},innerWidth=390,innerHeight=760;';
const reader = () => require(bundle('tools/strands-lint.mjs', 'lint.cjs', '--platform=node', '--format=cjs', `--banner:js=${NOWHERE}`));
// where the doors are, [x, z]: --places prints this line when it is out of date
const HOUSES = {"Rookery Row":[17,6.9],"Gearwright Hall":[12.9,12.9],"Tallow House":[6.9,17],"The Slack Spring":[-6.9,17],"Weller House":[-12.9,12.9],"The Mender":[-17,6.9],"Clockmaker Court":[-17,-6.9],"Hall of Records":[-12.9,-12.9],"Lantern House":[-6.9,-17],"Watch House":[6.9,-17],"Copperleaf":[12.9,-12.9],"Sundial House":[17,-6.9],"The Tollhouse":[-64,0.1],"Eel House":[-66.4,-16],"Thole’s Lofts":[-80,-16],"The Chapel of All Hours":[-94.6,-16]};

/** The page, with a clock of our own; nothing is drawn unless it is asked for. */
async function open({ w = 390, h = 760, touch = false, q = '&quality=low', keep = '', before } = {}) {
  const { chromium } = require('playwright'), browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, deviceScaleFactor: 1 }), errors = [];
  page.on('console', (m) => { if (m.type() === 'error' && !/GPU stall/.test(m.text())) errors.push(m.text()); }); page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 5).join('\n')));
  const src = fs.readFileSync(path.join(__dirname, 'player.cjs'), 'utf8'); await page.addInitScript(`${src.slice(src.indexOf('const clock = '), src.indexOf('const inPage'))}; clock();`); if (!touch && !has('--keys')) await page.addInitScript(fs.readFileSync(path.join(__dirname, 'pad.js'), 'utf8')); if (before) await page.addInitScript(before);
  await page.goto('file://' + path.resolve(root, process.env.PAGE || 'game.html') + `?debug&nomenu${keep ? '' : '&new'}${q}`); await page.waitForFunction('window.__done === true', null, { timeout: 150000 });
  await page.addScriptTag({ path: bundle('src/game/strands/example.js', 'example.js', '--format=iife', '--global-name=__example') });
  await page.evaluate((n) => { window.__nobridge = n; }, has('--nobridge')); await page.evaluate(inPage); return { browser, page, errors, ev: (f, a) => page.evaluate(f, a) };
}
/** Hands and eyes in the page: window.S. */
function inPage() {
  const { G, THREE, startDay } = window.__api, V = window.__v, C = G.campaign, P = G.player, X = G.strands, S = (window.S = { log: [] }), real = G.post.render.bind(G.post); let draw = false;
  G.post.render = (...a) => (draw ? real(...a) : 0); V.start();
  const talk = G.life.chatter, bark = talk.bark.bind(talk); talk.bark = (c, t, o = {}) => { S.log.push(`${o.far ? '' : '('}${C.key(c)}: ${t}${o.far ? '' : ')'}`); return bark(c, t, o); };
  const show = G.sceneShow; G.sceneShow = (o) => { S.log.push(`  ${o.voice ? C.key(o.voice) : 'page'}: ${o.text.replace(/<[^>]+>/g, '')} [${o.opts.map((q) => q[0].replace(/<[^>]+>/g, '')).join(' | ')}]`); show(o); };
  S.step = (n = 1, ms = 1000 / 30) => { for (let i = 0; i < n; i++) V.step(ms); }; S.see = () => { draw = true; V.step(1000 / 30); V.step(1); draw = false; }; S.key = (k) => X.order.find((e) => e.key === k); S.run = (k) => X.runs.find((r) => r.e.key === k);
  S.want = (id) => { if (id === 'example' && !X.def('example')) { X.add(window.__example.default); X._day(); } };
  S.know = (id) => { const L = G.loop, d = X.def(id); if (L.D.life < 2) L.D.life = 2; for (const m of d.moments) L.D.seen[`${id}.${m.id}`] = 1; for (const k of [...Object.keys(d.ends), 'lost']) L.D.seen[`${id}:${k}`] = 1; };
  /** A day and an hour, with the story's own business for today's cast already seen to. */
  S.go = (day, hour, keep = []) => {
    C.muted = true; G.closeDialog(); const quiet = X.quiet; G.day = day; G.hour = hour; if (day >= 24 && !window.__nobridge && C.S.bridge !== 'down') { C.S.bridge = 'down'; C.S.at.bridge = 14; G.low.sync(); } G.weather.newDay(day); startDay(false); X.quiet = quiet; C.S.dawned = day;
    const met = []; for (const k of keep) for (const b of C.beats) if (C.open(b) && !C._idle(b) && (C.whoKey(b) === k || b.cast?.[k] || b.stage?.[k])) { C.S.done[b.id] = day; met.push(`${k}: ${b.id}`); } P.energy = 1; P.state = 'free'; G.ui.notices.clear?.(); S.step(2); return met;
  };
  /** Stand somewhere r metres from a point with a clear view of it, and look. */
  S.stand = (at, r = 6, from) => {
    const W = G.world, p = new THREE.Vector3(); let best = null, bs = -1e9; if (from) best = new THREE.Vector3(...from); else for (let i = 0; i < 48; i++) { const a = i / 48 * 6.2832; p.set(at.x + Math.sin(a) * r, 0, at.z + Math.cos(a) * r); if (!W.inWalkable(p.x, p.z, 0.4) || W.obstacles.some((o) => Math.hypot(o.x - p.x, o.z - p.z) < o.r + 0.4)) continue; let shut = 0, back = 0; for (let k = 1; k < r; k += 0.5) if (!W.inWalkable(at.x + Math.sin(a) * k, at.z + Math.cos(a) * k, 0)) shut++; for (let k = 1; k < 7; k++) if (W.inWalkable(at.x + Math.sin(a) * (r + k), at.z + Math.cos(a) * (r + k), 0.3)) back++; const s = back - shut * 3 - Math.hypot(p.x, p.z) * 0.05; if (s > bs) { bs = s; best = p.clone(); } }
    if (!best) return false; P.move.reset(); if (P.seat) { P.seat.occupant = null; P.seat = null; } P.body.pos.set(best.x, G.world.floor(best.x, best.z), best.z); P.state = 'free'; P.body.yaw = Math.atan2(at.x - best.x, at.z - best.z); P.body.play('idle', { fade: 0 }); G.cam.yaw = P.body.yaw + Math.PI + 0.26; G.cam.cur = null; G.cam.curDist = undefined; return [best.x, best.z].map((n) => +n.toFixed(1));
  };
  S.frozen = () => [...G.citizens.filter((c) => c.doing?.strand && !X.runs.includes(c.doing.strand)).map((c) => `${C.key(c)} is still held`), ...G.citizens.filter((c) => c.body.hands && !X.runs.some((r) => [...r.cast.values()].some((E) => E.carries))).map((c) => `${C.key(c)} still has something in hand`), ...(P.state === 'chat' && !G.dialog && !G.life.ilse.act ? ['she is stuck'] : [])];
}
const press = async (page, b) => page.evaluate((b) => { const p = window.__pad; p.buttons[b] = { pressed: true, value: 1 }; window.S.step(3); p.buttons[b] = { pressed: false, value: 0 }; window.S.step(3); }, b);

(async()=>{ const {browser,page,errors,ev}=await open({q:'&quality='+(process.env.QU||'low')});
console.log(await ev(()=>{const {G}=window.__api,S=window.S,X=G.strands,out=[];for(const [key,who] of [['spoons.market','perrin']]){const e=S.key(key);X.reset();X.load(null);S.go(e.m.day,Math.max(6.1,e.m.hours[0]-1.6),[who]);const B=X.place(e.m.at);S.stand(B.pos,7);for(let n=0;n<30*40;n++){S.step();if(n%90==0){const c=G.campaign.c(who),r=S.run(key);out.push(key+' '+G.hour.toFixed(2)+' '+c.pos.toArray().map(v=>v.toFixed(1))+' '+c.state+' path '+(c.path||[]).slice(0,4).map(p=>p.x.toFixed(0)+','+p.z.toFixed(0)+(p.portal?'P':'')).join(' ')+' len'+(c.path?.length)+' '+(r?.phase)+' cam '+G.camera.position.toArray().map(v=>v.toFixed(0)));}if(X.D.m[key])break;}}return out.join('\n')}));
; if(errors.length)console.log('ERR',errors.slice(0,4).join(' ## ')); await browser.close(); })().catch(e=>{console.error(e);process.exit(1)});
