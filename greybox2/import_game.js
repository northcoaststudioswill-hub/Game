#!/usr/bin/env node
/* Import the world of any HTML/JS game into a new greybox game.

     node import_game.js path/to/game.html [options]

   It opens the game in a headless browser, plays the keys you give it to reach the world, then takes the world:
     - exactly, if the game defines window.greyboxWorld() returning { grid, legend, colors, cell, spawn }
       (see the README: a few lines in your game make the import exact), or
     - from what the game draws: the largest canvas it has made (off-screen ones too, like a baked map), read by
       colour into tiles (blue water, greens grass and trees, browns paths, greys walls).
   Then it makes a new greybox 2 game (like new_game.py) whose game file holds that world as one thing:
   { type: 'world', grid, legend, colors, cell, spawn }. It opens straight from disk, and the world can be edited
   like any other thing in the game file.

   Options:
     --keys "ArrowRight,ArrowRight,z,wait:1500,z*6"   keys to press after loading (key*N repeats, wait:ms pauses)
     --wait 2000            ms to wait after loading, before the keys
     --canvas largest|screen|<id>   which canvas to read (default: largest)
     --crop x,y,w,h         read only this part of the canvas (in its pixels)
     --cells 64             tiles across the longer side (the room fits about 72)
     --cell 1               metres per tile
     --name my-world        the new game's name (default: the file's name)
     --dest ../games        where to put it (default: ../games)
   Needs Playwright with Chromium (cd tests && npm install) and python3. */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { try { ({ chromium } = require(path.join(__dirname, 'tests', 'node_modules', 'playwright'))); } catch (e2) { console.error('Playwright is missing: cd tests && npm install && npx playwright install chromium'); process.exit(2); } }
const KIT = __dirname;
const args = process.argv.slice(2), file = args.find((a) => !a.startsWith('--') && !args[args.indexOf(a) - 1]?.startsWith('--'));
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
if (!file || !fs.existsSync(file)) { console.error('Usage: node import_game.js path/to/game.html [--keys ...] [--name ...]'); process.exit(1); }
const name = opt('name', path.basename(file).replace(/\.html?$/i, '').replace(/[^A-Za-z0-9._-]+/g, '-').toLowerCase() || 'imported');
const dest = path.resolve(opt('dest', path.join(KIT, '..', 'games')));
// The same colour reading the engine uses (from src/kits/importer.js), so a picture means the same thing in both.
const src = fs.readFileSync(path.join(KIT, 'src', 'kits', 'importer.js'), 'utf8');
const grab = (re) => { const m = src.match(re); if (!m) throw new Error('import_game.js: could not find ' + re); return m[0]; };
const READER = [grab(/function classify\([\s\S]*?\n  }\n/), grab(/function gridFromPixels\([\s\S]*?\n  }\n/)].join('\n');

(async () => {
  const launch = { args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] };
  if (process.env.GREYBOX_CHROMIUM) launch.executablePath = process.env.GREYBOX_CHROMIUM;
  const browser = await chromium.launch(launch);
  const page = await browser.newPage({ viewport: { width: 960, height: 900 } });
  page.on('pageerror', (e) => console.log('  (game error: ' + String(e).split('\n')[0].slice(0, 160) + ')'));
  await page.addInitScript(() => {   // remember every canvas the game makes, on screen or off
    window.__gbCanvases = [];
    const ce = document.createElement.bind(document);
    document.createElement = function (t, o) { const el = ce(t, o); if (String(t).toLowerCase() === 'canvas') window.__gbCanvases.push(el); return el; };
    if (window.OffscreenCanvas) { const OC = window.OffscreenCanvas; window.OffscreenCanvas = function (w, h) { const c = new OC(w, h); window.__gbCanvases.push(c); return c; }; }
  });
  await page.goto('file://' + path.resolve(file));
  await page.waitForTimeout(+opt('wait', 2000));
  for (const step of (opt('keys', '') || '').split(',').map((s) => s.trim()).filter(Boolean)) {
    if (step.startsWith('wait:')) { await page.waitForTimeout(+step.slice(5)); continue; }
    const [key, n] = step.split('*');
    for (let i = 0; i < (+n || 1); i++) { await page.keyboard.press(key); await page.waitForTimeout(250); }
  }
  await page.waitForTimeout(800);
  const which = opt('canvas', 'largest'), crop = opt('crop', ''), cells = +opt('cells', 64), cell = +opt('cell', 1);
  const world = await page.evaluate(([READER, which, crop, cells, cell]) => {
    // eslint-disable-next-line no-new-func
    const lib = new Function(READER + '\nreturn { gridFromPixels, classify };')();
    if (typeof window.greyboxWorld === 'function') { const w = window.greyboxWorld(); w.how = 'window.greyboxWorld()'; return w; }
    const all = [...new Set([...document.querySelectorAll('canvas'), ...(window.__gbCanvases || [])])].filter((c) => c.width >= 64 && c.height >= 64);
    let c = which === 'largest' ? all.sort((a, b) => b.width * b.height - a.width * a.height)[0] : which === 'screen' ? document.querySelector('canvas') : document.getElementById(which);
    if (!c) return { error: 'no canvas found' };
    let [x, y, w, h] = crop ? crop.split(',').map(Number) : [0, 0, c.width, c.height];
    const scale = Math.min(1, 320 / Math.max(w, h)), sw = Math.max(1, Math.round(w * scale)), sh = Math.max(1, Math.round(h * scale));
    const small = document.createElement('canvas'); small.width = sw; small.height = sh;
    const g = small.getContext('2d'); g.imageSmoothingEnabled = true; g.drawImage(c, x, y, w, h, 0, 0, sw, sh);
    let data;
    try { data = g.getImageData(0, 0, sw, sh).data; } catch (e) { return { error: 'the canvas is tainted (the game drew images from another origin)' }; }
    const W = lib.gridFromPixels(data, sw, sh, { maxCells: cells, cell });
    W.how = 'colours of the ' + (which === 'largest' ? 'largest canvas' : which) + ' (' + c.width + 'x' + c.height + (crop ? ', cropped' : '') + ')';
    W.picture = small.toDataURL('image/png');
    return W;
  }, [READER, which, crop, cells, cell]);
  await browser.close();
  if (world.error) { console.error('Could not read a world: ' + world.error); process.exit(1); }
  // a new greybox game with the world baked in
  execFileSync('python3', [path.join(KIT, 'new_game.py'), name, '--dest', dest], { stdio: 'inherit' });
  const out = path.join(dest, name), picture = world.picture; delete world.picture;
  if (picture) fs.writeFileSync(path.join(out, 'world.png'), Buffer.from(picture.split(',')[1], 'base64'));
  // the game file: the template's hero and cast, and the imported world as its only thing
  const gf = path.join(out, 'game.greybox.js'), text = fs.readFileSync(gf, 'utf8');
  const m = text.match(/window\.GREYBOX_GAME\s*=\s*(\{[\s\S]*\})\s*;?\s*$/);
  const game = JSON.parse(m[1]);
  const how = world.how; delete world.how;
  game.things = [Object.assign({ type: 'world', from: path.basename(file) + ' (' + how + ')' }, world)];
  game.missions = []; game.triggers = [];
  fs.writeFileSync(gf, text.slice(0, m.index) + 'window.GREYBOX_GAME = ' + JSON.stringify(game, null, 1) + ';\n');
  // its own code: a hello that fits the imported world (the template's mentions the playground)
  const code = path.join(out, 'game.js');
  fs.writeFileSync(code, fs.readFileSync(code, 'utf8').replace(/kit\.toast\([^\n]*\);/, "const w = kit.importedWorld && kit.importedWorld();\n  if (w) kit.toast('Imported: ' + w.cols + ' x ' + w.rows + ' tiles');"));
  const kinds = {}; for (const ch of world.grid.join('')) { const k = (world.legend || {})[ch] || ch; kinds[k] = (kinds[k] || 0) + 1; }
  console.log('Imported ' + world.grid[0].length + ' x ' + world.grid.length + ' tiles from ' + how + ':');
  console.log('  ' + Object.entries(kinds).sort((a, b) => b[1] - a[1]).map(([k, n]) => k + ' ' + n).join(', '));
  console.log('Open ' + path.join(out, 'index.html'));
})();
