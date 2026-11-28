module.exports = async (page, shot) => {
  await page.evaluate(() => {
    const kinds = ['hero', 'clerk', 'nell', 'otis', 'mags', 'josie', 'ruth', 'mercy', 'boss', 'hollow'];
    const d = document.createElement('div'); d.id = 'sheet'; d.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;background:#222;display:flex;flex-wrap:wrap;width:980px';
    kinds.forEach(k => { const i = new Image(); i.src = SC.portrait(k, 'neutral', '#3a4170'); i.width = 192; d.appendChild(i); });
    ['smirk', 'angry', 'hurt', 'shock'].forEach(e => { const i = new Image(); i.src = SC.portrait('hero', e, '#3a4170'); i.width = 192; d.appendChild(i); });
    document.body.appendChild(d);
  });
  await page.waitForTimeout(500); await shot('portraits');
};
