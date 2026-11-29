// A contact sheet of faces (every option, a few expressions), each drawn alone in a clean lit scene: tests/shots/face-sheet.png
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
import path from 'path'; import fs from 'fs'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), file = path.resolve(process.argv[2] || process.env.GN_HTML || path.join(dir, '..', 'index.html')); fs.mkdirSync(path.join(dir, 'shots'), { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const ctx = await b.newContext({ viewport: { width: 400, height: 400 } });
await ctx.addInitScript(() => { window.requestAnimationFrame = cb => { window.__raf = cb; return 1; }; window.__now = 0; window.__tick = n => { for (let i = 0; i < n; i++) { window.__now += 16.67; const f = window.__raf; window.__raf = null; if (f) f(window.__now); } }; });
const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto('file://' + file); await p.evaluate(() => window.__tick(30));
const cells = [
  ['default', { sh: 0, no: 1, br: 0, fh: 0 }, 2, 'h_buzz'], ['square wide mean beard', { sh: 2, no: 2, br: 3, fh: 4 }, 4, 'h_waves'], ['long button arched goatee', { sh: 1, no: 0, br: 1, fh: 2 }, 1, 'h_fro'],
  ['round straight thick stubble', { sh: 0, no: 1, br: 2, fh: 1 }, 5, 'h_bald'], ['mustache', { sh: 2, no: 1, br: 0, fh: 3 }, 0, 'h_hightop'], ['chin strap', { sh: 1, no: 2, br: 2, fh: 5 }, 3, 'h_cornrows'],
  ['GRIN', { sh: 0, no: 1, br: 0, fh: 0 }, 2, 'h_buzz', 'grin'], ['GRIMACE', { sh: 0, no: 1, br: 0, fh: 0 }, 2, 'h_buzz', 'grimace'], ['MEAN MUG', { sh: 0, no: 1, br: 0, fh: 0 }, 2, 'h_buzz', 'mean'],
];
const url = await p.evaluate(cells => {
  const ev = __pit.ev, makeRig = ev('makeRig'), poseOf = ev('poseOf'), applyPose = ev('applyPose'), renderer = ev('renderer'), DRIPS = ev('DRIPS'), S = __pit.S;
  const T = 260, out = document.createElement('canvas'); out.width = T * 3; out.height = T * 3; const o = out.getContext('2d'); o.fillStyle = '#111'; o.fillRect(0, 0, out.width, out.height);
  renderer.setSize(T, T, false);
  cells.forEach(([lab, face, skin, hair, ex], i) => {
    const sc = new THREE.Scene(); sc.background = new THREE.Color(0x2a2a33); sc.add(new THREE.HemisphereLight(0xfff4e8, 0x303040, 1.6)); const dl = new THREE.DirectionalLight(0xffffff, 1.4); dl.position.set(1, 2, 3); sc.add(dl);
    const R = makeRig({ name: 'X', build: { style: 'slasher', origin: 'rustbelt', body: { h: 77, w: 0, s: 0 }, skin, face }, worn: Object.assign({}, S.worn, { hair: DRIPS[hair] ? hair : S.worn.hair, head: 'hd_none' }) });
    sc.add(R.root); for (let k = 0; k < 30; k++) applyPose(R, poseOf('idle', 0, { leg: R.legLen }), 1 / 30);
    if (ex) { ev('faceExpr')(R, ex, 9); for (let k = 0; k < 60; k++) ev('faceTick')(R, 1 / 60, ''); }
    R.root.updateMatrixWorld(true); const V = new THREE.Vector3(); R.joints.head.getWorldPosition(V);
    const cam = new THREE.PerspectiveCamera(24, 1, 0.05, 50); cam.position.set(V.x + 0.22, V.y + 0.16, V.z + 0.95); cam.lookAt(V.x, V.y + 0.1, V.z);
    renderer.render(sc, cam); o.drawImage(renderer.domElement, 0, 0, renderer.domElement.width, renderer.domElement.height, (i % 3) * T, Math.floor(i / 3) * T, T, T);
    o.fillStyle = 'rgba(0,0,0,.6)'; o.fillRect((i % 3) * T, Math.floor(i / 3) * T + T - 24, T, 24); o.fillStyle = '#fff'; o.font = 'bold 14px sans-serif'; o.fillText(lab, (i % 3) * T + 8, Math.floor(i / 3) * T + T - 7);
  });
  return out.toDataURL('image/png');
}, cells);
fs.writeFileSync(path.join(dir, 'shots', 'face-sheet.png'), Buffer.from(url.split(',')[1], 'base64')); console.log('wrote tests/shots/face-sheet.png'); await b.close();
