const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await pg.goto('file:///home/user/Game/drawer/index.html?test&toys'); await pg.waitForTimeout(1500);
  const ids = await pg.evaluate(() => CAST.map(c => c.id));
  for (const id of ids) {
    await pg.evaluate((id) => { scene = { update() { useStage([{ id, sx: 640, sy: 560, scale: 2.1, yaw: 0.45, mood: 'big' }]); }, draw() { } }; }, id);
    await pg.waitForTimeout(2200);
    await pg.screenshot({ path: `${process.argv[2]}/p-${id}.png`, clip: { x: 390, y: 110, width: 500, height: 500 } });
  }
  await b.close(); })();
