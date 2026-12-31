// A look round every area for bare corners: a grid of spots on open ground, two views each, in contact sheets.
//   node tests/survey.js <dir> [area ...]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const dir = process.argv[2] || '.', only = process.argv.slice(3);
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const sat = { arrived: 1, dawn_done: 1, notebook: 1, met_nell: 1, cl_notes: 1, cl_obj: 1, cl_scrip: 1, cl_pause: 1, debrief: 1, e_crypt: 1, list: 1, inside: 1 };
  const mon = Object.assign({}, sat, { sunday: 1, ending: 1, burned: 1, monday: 1, m_nell: 1, m_grey: 1, c_card: 1, midnight: 1, v_hill: 1, m_patrol: 1, m_door: 1 });
  const tue = Object.assign({}, mon, { m_met: 1, m_deal: 1, deal: 'took', tuesday: 1 });
  const areas = { canal: [{ area: 'canal', at: 'cross' }, sat, 9], market: [{ area: 'market', at: 'arch' }, sat, 6], chapel: [{ area: 'chapel', at: 'vestry' }, sat, 6],
    hill: [{ area: 'hill', at: 'stair' }, mon, 8], house: [{ area: 'house', at: 'hall' }, mon, 5], block: [{ area: 'block', at: 'ferry' }, tue, 10] };
  for (const name of Object.keys(areas)) {
    if (only.length && !only.includes(name)) continue;
    const [cp, fl, step] = areas[name];
    const page = await browser.newPage({ viewport: { width: 640, height: 320 } });
    await page.goto('file://' + path.resolve(__dirname, '../index.html')); await page.waitForTimeout(900);
    await page.evaluate(([cp, fl]) => { localStorage.setItem('second-chance-p2-v1', JSON.stringify({ v: 1, cp, flags: fl, path: 'shade', rank: 2, echoes: 12, time: 6000, scrip: 90, up: {} })); localStorage.setItem('second-chance-act', 'weekend'); }, [cp, fl]);
    await page.goto('file://' + path.resolve(__dirname, '../index.html')); await page.waitForTimeout(1300);
    const spots = await page.evaluate(step => { SC.manual = true; const ST = s => { for (let i = 0; i < Math.round(s * 30); i++) SC.tick(1 / 30); }; SC.ui.menuFns.c(); ST(3); let n = 0; while (n++ < 30 && SC.ui.blocking()) { SC.ui.tap(); ST(0.3); }
      const W = SC.world, L = W.limits || W.AREAS[W.areaId].limits || [-45.5, -45.6, 64.6, 49.5], out = [];
      const LV = { hill: [0, 6.4, 9.6], house: [0, 3.6], chapel: [0, 6] }[W.areaId] || [0];
      for (let x = L[0] + step / 2; x < L[2]; x += step) for (let z = L[1] + step / 2; z < L[3]; z += step) for (const lv of LV) {
        const g = W.ground(x, z, lv + 0.6); if (!isFinite(g) || Math.abs(g - lv) > 0.35) continue; if (W.inSolid(x, g + 0.9, z, 0.5) || !W.dry(x, z, g)) continue; out.push([+x.toFixed(1), +g.toFixed(1), +z.toFixed(1)]); }
      document.querySelectorAll('#hud, .hud, #pad, #touch').forEach(e => { e.style.visibility = 'hidden'; });
      return out; }, step);
    console.log(name, spots.length, 'spots');
    let k = 0;
    for (const s of spots) for (const yaw of [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5]) {
      if ((k++ % 2) !== (spots.indexOf(s) % 2)) continue;   // two of the four directions, alternating
      await page.evaluate(([s, yaw]) => { const ST = t => { for (let i = 0; i < Math.round(t * 30); i++) SC.tick(1 / 30); }; SC.player.place(s[0], s[1], s[2], yaw); SC.cam.snapBehind(yaw); ST(0.5); }, [s, yaw]);
      await page.screenshot({ path: path.join(dir, `${name}_${s[0]}_${s[2]}_${Math.round(yaw * 57.3)}.jpg`), quality: 60 });
    }
    await page.close();
  }
  await browser.close();
})();
