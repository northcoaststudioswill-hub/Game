// 0.22 faces and fit check: face options in the builder (close-up screenshots), expressions, the closet mirror, a fit check
// with every pose, a snap that lands in PHOTOS, and a photo on a CAGE cover. node tests/faces.mjs
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import fs from 'fs'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.argv[2] || process.env.GN_HTML || path.join(dir, '..', 'index.html')), shots = path.join(dir, 'shots'); fs.mkdirSync(shots, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let fails = 0, errs = 0; const ok = (l, c, x) => { if (!c) fails++; console.log(l + ':', x === undefined ? '' : x, c ? 'OK' : 'FAIL'); };
const tick = (p, n) => p.evaluate(n => window.__tick(n), n);
async function page(vp) { const ctx = await b.newContext({ viewport: vp }); await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
  const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log('ERR', e.message, (e.stack || '').split('\n')[1]); }); await p.goto('file://' + file); await tick(p, 60); return p; }
const clickText = (p, t) => p.evaluate(t => { const b = [...document.querySelectorAll('#panel .btn')].find(x => x.textContent.trim() === t); if (!b) return false; b.click(); return true; }, t);
const p = await page({ width: 900, height: 506 });
await p.click('#titleBtns .btn'); await tick(p, 5); await p.fill('#bname', 'FACEMAN');
// close-ups of the builder's model for a few faces
const closeup = async name => { await tick(p, 8); await p.evaluate(() => { const ST = __pit.ev('ST'), cam = __pit.ev('camera'), R = ST.rig, V = new THREE.Vector3(); R.root.updateMatrixWorld(true); R.joints.head.getWorldPosition(V); const f = R.root.rotation.y; cam.position.set(V.x + Math.sin(f) * 0.75 + 0.18, V.y + 0.12, V.z + Math.cos(f) * 0.75); cam.lookAt(V.x, V.y + 0.1, V.z); ST.frozen = true; __pit.ev('renderer').render(__pit.ev('scene'), cam); }); await p.screenshot({ path: path.join(shots, 'face-' + name + '.png'), clip: { x: 0, y: 0, width: 900, height: 506 } }); await p.evaluate(() => { __pit.ev('ST').frozen = false; }); };
const pickFace = async (sh, no, br, fh) => { for (const t of [sh, no, br, fh]) ok('builder has ' + t, await clickText(p, t)); await tick(p, 3); };
await closeup('default');
await pickFace('Square', 'Wide', 'Mean', 'Full Beard'); await closeup('square-wide-mean-beard');
await pickFace('Long', 'Button', 'Arched', 'Goatee'); await closeup('long-button-arched-goatee');
await pickFace('Round', 'Straight', 'Thick', 'Stubble'); await closeup('round-straight-thick-stubble');
const f1 = await p.evaluate(() => JSON.stringify(__pit.ev('ST').rig.spec.build.face)); ok('the builder\'s model wears the picked face', f1 === JSON.stringify({ sh: 0, no: 1, br: 2, fh: 1 }), f1);
// expressions on the builder model
for (const k of ['grin', 'mean', 'grimace']) { await p.evaluate(k => { const R = __pit.ev('ST').rig; __pit.ev('faceExpr')(R, k, 5); for (let i = 0; i < 40; i++) __pit.ev('faceTick')(R, 1 / 60, ''); }, k); await closeup('expr-' + k); }
const ex = await p.evaluate(() => { const F = __pit.ev('ST').rig.face; return { cr: +F.cr.toFixed(2), co: +F.co.toFixed(2) }; }); ok('expressions move the mouth', ex.cr < -0.05 && ex.co > 1, JSON.stringify(ex));
await clickText(p, 'Mustache'); await tick(p, 3);
await p.evaluate(() => [...document.querySelectorAll('#panel .pf .btn')][0].click()); await tick(p, 30);
ok('the face is saved on the player', await p.evaluate(() => __pit.S.build.face.fh === 3 && __pit.S.build.face.br === 2), await p.evaluate(() => JSON.stringify(__pit.S.build.face)));
// the build code carries it (online and friends' homies)
ok('the online build code carries the face', await p.evaluate(() => { const pk = __pit.ev('packBuild')(__pit.ev('myBuild')()), un = __pit.ev('unpackBuild')(JSON.parse(JSON.stringify(pk))); return JSON.stringify(un.build.face) === JSON.stringify(__pit.S.build.face); }));
// the closet in your room: FACE (the mirror), FIT CHECK, PHOTOS, CAGE cover
await p.evaluate(() => { __pit.enterWorld('room', 0, 2, Math.PI); }); await tick(p, 30);
await p.evaluate(() => __pit.ev('uiShop')(true, 'mirror')); await tick(p, 5);
ok('the closet has a mirror (FACE)', /THE MIRROR/.test(await p.evaluate(() => document.getElementById('panel').textContent)));
await clickText(p, 'Chin Strap'); await tick(p, 5); ok('the mirror changes the face and the model', await p.evaluate(() => __pit.S.build.face.fh === 5 && __pit.W.me.rig.spec.build.face.fh === 5));
await p.screenshot({ path: path.join(shots, 'face-closet-mirror.png') });
await clickText(p, 'FIT CHECK'); await tick(p, 90);
ok('fit check hides the HUD and shows its bar', await p.evaluate(() => document.body.classList.contains('fitcheck') && !!document.querySelector('#fitcheck .fcb') && !document.getElementById('panel').textContent));
const poses = await p.evaluate(() => __pit.ev('FIT_POSES').map(x => x[1]));
for (let i = 0; i < poses.length; i++) { await tick(p, 70); await p.screenshot({ path: path.join(shots, `fit-${i}-${poses[i].toLowerCase().replace(/\W+/g, '-')}.png`) }); await p.evaluate(() => document.querySelector('#fitcheck [data-f="next"]').click()); }
await p.evaluate(() => document.querySelector('#fitcheck [data-f="snap"]').click()); await tick(p, 3);
ok('SNAP keeps a photo', await p.evaluate(() => (__pit.S.fitPics || []).length === 1 && __pit.S.fitPics[0].img.startsWith('data:image/jpeg')), await p.evaluate(() => (__pit.S.fitPics || []).map(f => f.img.length + ' bytes, ' + f.pose)));
await p.evaluate(() => document.querySelector('#fitcheck [data-f="done"]').click()); await tick(p, 10);
ok('DONE goes back to the closet, on PHOTOS', /CAGE COVER/.test(await p.evaluate(() => document.getElementById('panel').textContent)) && !(await p.evaluate(() => document.body.classList.contains('fitcheck'))));
await p.screenshot({ path: path.join(shots, 'fit-photos.png') });
await clickText(p, 'CAGE COVER'); await tick(p, 3);
const cover = await p.evaluate(() => { const G = __pit.ev('magState')(), it = G.list[0]; return { k: it.k, html: __pit.ev('magCover')(it, true).replace(/url\([^)]*\)/, 'url(…)').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() }; });
ok('a fit photo becomes a CAGE cover', cover.k === 'fit' && /FIT CHECK/.test(cover.html) && /FACEMAN GOT THE FIT/.test(cover.html), cover.html.slice(0, 160));
// a phone held upright
const q = await page({ width: 390, height: 844 }); await q.evaluate(() => { localStorage.setItem('gotnext_v1', JSON.stringify(Object.assign(__pit.ev('newSave')(), { created: true, name: 'PHONE', build: { style: 'slasher', origin: 'rustbelt', body: { h: 79, w: 0, s: 0 }, skin: 4, face: { sh: 2, no: 2, br: 3, fh: 4 } } }))); location.reload(); }).catch(() => { });
await q.waitForTimeout(500); await tick(q, 60); await q.click('#titleBtns .btn'); await tick(q, 20); await q.evaluate(() => { __pit.uiClose(); __pit.enterWorld('room', 0, 2, Math.PI); }); await tick(q, 20); await q.evaluate(() => __pit.ev('fitCheck')()); await tick(q, 120);
await q.screenshot({ path: path.join(shots, 'fit-phone.png') });
ok('fit check on a phone: bar fits on screen', await q.evaluate(() => { const r = document.querySelector('#fitcheck .fcb').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; }));
console.log(errs ? 'PAGE ERRORS ' + errs : 'NO PAGE ERRORS', fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails || errs ? 1 : 0);
