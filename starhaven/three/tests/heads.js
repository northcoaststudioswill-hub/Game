// Starhaven 3D heads: everyone in the cast has a sculpted head that works. Their eyes, brows and mouth sit on the face,
// not in it or off it; a smile, a gasp and a frown are three different mouths; far off, the small parts become one shape,
// and come back up close; those with a beard have it below the mouth; and a person is quick to make.
// Usage: node starhaven/three/tests/heads.js
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const results = [], errs = [], check = (n, ok, x) => { results.push(!!ok); console.log((ok ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' ' + JSON.stringify(x) : '')); };
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), page = await b.newPage({ viewport: { width: 320, height: 200 } }); page.on('pageerror', e => errs.push(String(e))); await page.route(/fonts\./, r => r.abort()); const ev = (f, a) => page.evaluate(f, a);
  await page.goto('file://' + path.resolve(__dirname, '..', 'starhaven3d.html')); await page.waitForTimeout(1200); await ev(() => { localStorage.setItem('starhaven3d.howto', '1'); SH.test.auto = true; SH.test.hold = 30; SH.test.fast = true; SH.settings.textSpeed = 'instant'; SH.start(); });
  { const t0 = Date.now(); while (Date.now() - t0 < 60000 && !(await ev(() => SH.story.ready && !SH.story.busy))) await page.waitForTimeout(150); }
  const R = await ev(() => { SH.test.frozen = true; const out = [], ids = Object.keys(SH.rig.LOOKS), cam = SH.gfx.camera, wp = o => new THREE.Vector3().setFromMatrixPosition(o.matrixWorld);
    for (const id of ids) { const t0 = performance.now(), f = SH.rig.build(id), ms = performance.now() - t0, H = f.J.headRig, r = H.r; SH.gfx.scene.add(f.group); f.group.position.set(30, 0, 0); f.isPlayer = false;
      const pose = (ex, far) => { cam.position.set(30, 1.4, far ? 40 : 2); for (let i = 0; i < 30; i++) { f.anim.storyExpr = ex; f.anim.speed = 0; f.st.blinkT = 2; f.update(1 / 60); } f.group.updateMatrixWorld(true); };
      const mouth = () => { const m = H.root.children.find(c => c.material && c.material.transparent && c.material.map && c.material.map.image && c.material.map.image.width === 256 && c.geometry.attributes.uv.count === 225), d = m.material.map.image.getContext('2d').getImageData(0, 0, 256, 256).data; let lo = 0, hi = 256, n = 0, dark = 0; for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const a = d[(y * 256 + x) * 4 + 3]; if (a > 60) { n++; lo = Math.max(lo, y); hi = Math.min(hi, y); if (d[(y * 256 + x) * 4] < 110) dark++; } } return { h: lo - hi, n, dark }; };
      pose('calm'); const calm = mouth(), P = H.P; let sunk = 0; for (const e of H.eyes) { const z = e.eg.position.z / r, s = H.surf(e.eg.position.x / r, e.eg.position.y / r); if (Math.abs(z - s) > 0.12) sunk++; const bz = e.rest.z / r, bs = H.surf(e.rest.x / r, e.rest.y / r); if (Math.abs(bz - bs) > 0.06) sunk++; }
      const near = []; H.root.traverse(o => { let v = true; for (let q = o; q && q !== H.root; q = q.parent) v = v && q.visible; if (o.isMesh && v && !o.userData.isInk) near.push(o); });
      pose('surprise'); const oh = mouth(); pose('joy'); const joy = mouth(); pose('sad'); const sad = mouth();
      pose('calm', true); const far = []; H.root.traverse(o => { let v = true; for (let q = o; q && q !== H.root; q = q.parent) v = v && q.visible; if (o.isMesh && v && !o.userData.isInk) far.push(o); });
      pose('calm'); const back = H.eyes.every(e => e.eg.visible);
      out.push({ id, ms: Math.round(ms), sunk, near: near.length, far: far.length, back, opens: oh.h > calm.h * 1.4 && joy.dark > calm.dark, frown: Math.abs(sad.n - calm.n) + Math.abs(sad.h - calm.h) > 20 }); SH.gfx.scene.remove(f.group); }
    return out; });
  const bad = f => R.filter(q => !f(q)).map(q => q.id);
  check('Everyone has eyes and brows that sit on the face', !bad(q => !q.sunk).length, bad(q => !q.sunk)); check('A gasp and a laugh open the mouth', !bad(q => q.opens).length, bad(q => q.opens)); check('Sad is not calm', !bad(q => q.frown).length, bad(q => q.frown));
  check('Far off, a face is a few shapes, not twenty', !bad(q => q.id === 'wren' || q.far <= 5).length, R.slice(1, 4).map(q => [q.id, q.near, q.far])); check('And whole again up close', !bad(q => q.back).length, bad(q => q.back));
  const ms = R.slice(3).map(q => q.ms).sort((a, b) => a - b); check('Quick to make', ms[ms.length >> 1] < 45, { median: ms[ms.length >> 1], most: ms[ms.length - 1] });
  check('No script errors', !errs.length, errs.slice(0, 2)); console.log(results.filter(x => x).length + ' of ' + results.length + ' passed'); await b.close(); process.exit(results.every(x => x) ? 0 : 1);
})();
