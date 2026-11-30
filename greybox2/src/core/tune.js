/* TUNE: the live settings panel, built from what every running module describes (me.settings). Changes are kept on
   this device for this game, and go into the game file when it is saved (kit.exportGame). The frame-rate line too. */
GB.module('tune', { needs: ['ui', 'input'] }, (gb) => {
  const KEY = 'greybox2-tune:' + (gb.config.title || 'greybox');
  let stored = {};
  try { stored = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (err) { /* storage blocked */ }
  gb.on('started', () => {   // every module has described its settings by now
    for (const [mod, vals] of Object.entries(stored)) for (const [k, v] of Object.entries(vals)) if (gb.settings[mod] && k in gb.settings[mod].schema) gb.settings[mod].values[k] = v;
  });
  const save = () => {
    const out = {};
    for (const [mod, s] of Object.entries(gb.settings)) for (const [k, v] of Object.entries(s.values)) if (v !== s.schema[k].value) (out[mod] = out[mod] || {})[k] = v;
    try { localStorage.setItem(KEY, JSON.stringify(out)); } catch (err) { /* storage blocked */ }
  };
  const fmt = (d, v) => typeof v === 'number' ? (+v).toFixed(d.step && d.step < 1 ? (d.step < 0.01 ? 4 : d.step < 0.1 ? 2 : 1) : 0) + (d.unit || '') : String(v);
  const title = (m) => m.charAt(0).toUpperCase() + m.slice(1);
  const sheet = gb.ui.sheet('tuneSheet', 'Tune', (s) => {
    let html = '<p><button type="button" data-reset>Reset all</button></p>';
    for (const [mod, st] of Object.entries(gb.settings)) {
      const rows = Object.entries(st.schema).filter(([, d]) => d.min !== undefined);
      if (!rows.length) continue;
      html += '<h2>' + title(mod) + '</h2>';
      for (const [k, d] of rows) html += '<label class="tslider"><span>' + (d.label || k) + '</span><input type="range" min="' + d.min + '" max="' + d.max + '" step="' + (d.step || 0.01) + '" data-m="' + mod + '" data-k="' + k + '" value="' + st.values[k] + '"><output>' + fmt(d, st.values[k]) + '</output></label>';
    }
    s.body.innerHTML = html;
  });
  sheet.body.addEventListener('input', (e) => {
    const r = e.target; if (!r.dataset.k) return;
    const st = gb.settings[r.dataset.m]; st.values[r.dataset.k] = +r.value;
    r.nextElementSibling.textContent = fmt(st.schema[r.dataset.k], +r.value);
    gb.emit('setting', r.dataset.m, r.dataset.k, +r.value); save();
  });
  sheet.body.addEventListener('click', (e) => {
    if (!e.target.hasAttribute('data-reset')) return;
    for (const st of Object.values(gb.settings)) for (const [k, d] of Object.entries(st.schema)) st.values[k] = d.value;
    save(); sheet.open(); gb.ui.toast('Tuning reset');
  });
  gb.ui.button('bTune', 'Tune', () => gb.ui.lit('bTune', sheet.toggle()));

  // Frames per second, once a second.
  let n = 0, acc = 0;
  const fps = { now: 60 };
  gb.phase('ui', (dt) => {
    n++; acc += dt;
    if (acc >= 1) { fps.now = Math.round(n / acc); n = 0; acc = 0; gb.ui.stats(fps.now + ' fps'); }
  });
  return { sheet, fps, save };
});
