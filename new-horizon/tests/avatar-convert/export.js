// run the converter page and write the avatar to conv/<out>.json (+ textures as data URLs)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = __dirname;
const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.fbx': 'application/octet-stream' };
const [fbx, out, texPrefix] = process.argv.slice(2);
const MORPHS = ['AK_09_EyeBlinkLeft', 'AK_10_EyeBlinkRight', 'AK_03_BrowInnerUp', 'AK_01_BrowDownLeft', 'AK_02_BrowDownRight', 'AK_04_BrowOuterUpLeft', 'AK_05_BrowOuterUpRight', 'AK_21_EyeWideLeft', 'AK_22_EyeWideRight', 'AK_19_EyeSquintLeft', 'AK_20_EyeSquintRight', 'AK_25_JawOpen', 'AK_44_MouthSmileLeft', 'AK_45_MouthSmileRight', 'AK_30_MouthFrownLeft', 'AK_31_MouthFrownRight', 'AK_46_MouthStretchLeft', 'AK_47_MouthStretchRight', 'AK_07_CheekSquintLeft', 'AK_08_CheekSquintRight', 'AA_VI_10_aa', 'AA_VI_13_O', 'AA_VI_01_PP'];
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  p.on('console', m => { if (m.type() === 'error') console.log('ERR', m.text()); });
  await p.route('http://local/**', r => { const u = new URL(r.request().url()); const f = path.join(ROOT, decodeURIComponent(u.pathname)); if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: 'nf' }); r.fulfill({ path: f, contentType: TYPES[path.extname(f)] || 'application/octet-stream' }); });
  await p.goto('http://local/conv/export.html?f=' + fbx + '&morphs=' + MORPHS.join(','));
  await p.waitForFunction(() => window.__res, null, { timeout: 120000 });
  const res = await p.evaluate(() => window.__res);
  if (res.err) { console.log(res.err); process.exit(1); }
  const tex = {}; ['body_color', 'head_color', 'body_normal', 'head_normal'].forEach(k => { const f = path.join(ROOT, 'conv', texPrefix + '_' + k + '.jpg'); if (fs.existsSync(f)) tex[k] = 'data:image/jpeg;base64,' + fs.readFileSync(f).toString('base64'); });
  const op = path.join(ROOT, 'conv', texPrefix + '_opacity_color.png'); if (fs.existsSync(op)) tex.opacity = 'data:image/png;base64,' + fs.readFileSync(op).toString('base64');
  res.tex = tex;
  fs.writeFileSync(path.join(ROOT, 'conv', out + '.json'), JSON.stringify(res));
  console.log('verts', res.meta.nv, 'tris', res.meta.ntri, 'bones', res.meta.bones.length, 'mats', res.meta.mats, 'groups', JSON.stringify(res.meta.groups), 'morphs', res.meta.morphs.map(m => m.name + ':' + m.n).join(' '), 'size', (fs.statSync(path.join(ROOT, 'conv', out + '.json')).size / 1024).toFixed(0) + 'KB');
  console.log('root', res.meta.bones[0].name, JSON.stringify(res.meta.bones[0]), 'meshWorld', JSON.stringify(res.meta.meshWorld), 'rootParentWorld', JSON.stringify(res.meta.rootParentWorld));
  await b.close();
})();
