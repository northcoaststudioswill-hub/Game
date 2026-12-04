// Menu / settings screenshots of the built page. PHONE=1 PORTRAIT=1 TAG=x node menus.cjs
const { chromium, devices } = require('playwright');
require('fs').mkdirSync(require('path').join(__dirname, 'shots'), { recursive: true });
const S = require('path').join(__dirname, 'shots') + '/' + (process.env.TAG || 'm') + '-';
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const errs = [];
  const run = async (ctxOpts, tag) => {
    const ctx = await b.newContext(ctxOpts); const p = await ctx.newPage();
    p.on('pageerror', (e) => errs.push(tag + ' PAGEERROR: ' + e.message + '\n' + e.stack)); p.on('console', (m) => { if (m.type() === 'error') errs.push(tag + ' ' + m.text()); });
    await p.goto('file://' + require('path').resolve(__dirname, '../../index.html'));
    await p.waitForTimeout(400); await p.screenshot({ path: S + tag + '-0load.png' });
    await p.waitForSelector('#menu.show', { timeout: 120000 }); await p.waitForTimeout(2500);
    await p.screenshot({ path: S + tag + '-1menu.png' });
    await p.click('button[data-act=new]'); await p.waitForTimeout(500); await p.screenshot({ path: S + tag + '-2new.png' });
    await p.click('#nc-go');
    await p.waitForSelector('#hud:not(.hidden)', { timeout: 120000 }); await p.waitForTimeout(3500);
    await p.screenshot({ path: S + tag + '-3play.png' });
    await p.keyboard.press('Escape'); await p.waitForTimeout(600); await p.screenshot({ path: S + tag + '-4pause.png' });
    const set = await p.$('#modal [data-p=settings]'); if (set) { await set.click(); await p.waitForTimeout(500); await p.click('#modal [data-tab=camera]'); await p.waitForTimeout(300); await p.screenshot({ path: S + tag + '-5settings.png' }); }
    await ctx.close();
  };
  await run({ viewport: { width: 1280, height: 720 } }, 'desk');
  if (process.env.PHONE) await run({ ...devices['iPhone 13 landscape'] }, 'phone');
  if (process.env.PORTRAIT) await run({ ...devices['iPhone 13'] }, 'tall');
  if (process.env.ONLY_TALL) {}
  console.log(errs.join('\n') || 'no errors');
  await b.close();
})();
