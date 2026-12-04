// Colony-view screenshots: desktop, phone landscape, phone portrait. TAG=x node manage.cjs
const { chromium, devices } = require('playwright');
require('fs').mkdirSync(require('path').join(__dirname, 'shots'), { recursive: true });
const S = require('path').join(__dirname, 'shots') + '/' + (process.env.TAG || 'mg') + '-';
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const errs = [];
  const run = async (o, tag) => {
    const ctx = await b.newContext(o); const p = await ctx.newPage();
    p.on('pageerror', (e) => errs.push(tag + ' ' + e.message));
    await p.goto('file://' + require('path').resolve(__dirname, '../../index.html'));
    await p.waitForSelector('#menu.show', { timeout: 120000 }); await p.waitForTimeout(1500);
    await p.click('button[data-act=new]'); await p.waitForTimeout(400); await p.click('#nc-go');
    await p.waitForSelector('#hud:not(.hidden)', { timeout: 120000 }); await p.waitForTimeout(2500);
    await p.click('#hud-buttons button[data-act=manage]'); await p.waitForTimeout(2500);
    await p.screenshot({ path: S + tag + '-1.png' });
    const k = await p.$('#m-tabs [data-tab=kin]'); if (k) { await k.click(); await p.waitForTimeout(500); await p.screenshot({ path: S + tag + '-2kin.png' }); }
    await ctx.close();
  };
  await run({ viewport: { width: 1280, height: 720 } }, 'desk');
  await run({ ...devices['iPhone 13 landscape'] }, 'phone');
  await run({ ...devices['iPhone 13'] }, 'tall');
  console.log(errs.join('\n') || 'no errors'); await b.close();
})();
