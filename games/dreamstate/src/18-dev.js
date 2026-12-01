
  /* ================================================================ DEV
     Developer mode, kept apart from the game: open it with the backquote key (`), F9, ?dev in the address, or by
     tapping the top-left corner five times. It shows what the player never sees and lets you push the dream around:
     - the seed, the place, its mutation and anomalies, the time left; freeze or extend the dream
     - the ten hidden variables as sliders, and the derived bias
     - go to any place (with chosen traits and anomalies), spawn any being, false-awaken, end the dream
     - why the thing in the crosshair would lead where it leads (the association scores)
     - simulate dreams (the entry place, five touches and where they lead), without playing them
     - export, import or reset the saved subconscious; play without saving; show the colliders */
  DS.module('dev', (ds) => {
    const panel = $('ds-dev');
    const DEV = { open: false, noSave: false, colliders: false, sel: { traits: new Set(), anoms: new Set() } };
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    function toggle(on) {
      DEV.open = on === undefined ? !DEV.open : on;
      panel.hidden = !DEV.open; document.body.classList.toggle('ds-dev-open', DEV.open);
      if (DEV.open) { build(); refresh(); if (document.pointerLockElement) document.exitPointerLock(); }
    }
    window.addEventListener('keydown', (e) => { if ((e.code === 'Backquote' || e.code === 'F9') && !e.repeat) { e.preventDefault(); toggle(); } });
    let taps = 0, tapT = 0;
    window.addEventListener('pointerdown', (e) => { if (e.clientX < 60 && e.clientY < 60) { const n = performance.now(); taps = n - tapT < 600 ? taps + 1 : 1; tapT = n; if (taps >= 5) { taps = 0; toggle(); } } });

    function build() {
      const places = ds.env.list().map((id) => `<button type="button" data-go="${id}">${id}</button>`).join('');
      const traits = Object.keys(ds.mutate.TRAITS).map((k) => `<label><input type="checkbox" data-trait="${k}">${k}</label>`).join('');
      const placeAn = [...new Set(ds.env.list().flatMap((id) => ds.env.get(id).anomalies || []))];
      const anoms = placeAn.concat(Object.keys(ds.anomaly.GENERIC), ['stalker', 'facesTurn', 'falseAwakening']).map((k) => `<label><input type="checkbox" data-anom="${k}">${k}</label>`).join('');
      const beings = Object.keys(ds.beings.CHANCE).map((k) => `<button type="button" data-being="${k}">${k}</button>`).join('');
      const vars = ds.psyche.VARS.map((k) => `<div class="ds-var"><span>${k}</span><input type="range" min="0" max="1" step="0.01" data-var="${k}"><output data-out="${k}"></output></div>`).join('');
      panel.innerHTML = `
        <header><b>DREAMSTATE · developer</b><button type="button" data-act="close">close</button></header>
        <section><h3>Dream</h3><div id="ds-dev-now" class="mono"></div>
          <div class="row"><button type="button" data-act="freeze">freeze timer</button><button type="button" data-act="more">+60 s</button><button type="button" data-act="end">end now</button>
          <button type="button" data-act="fwake">false awakening</button><button type="button" data-act="deeper">go deeper</button><button type="button" data-act="wake">wake</button></div>
          <div class="row"><input id="ds-dev-seed" placeholder="seed (hex or words)"><button type="button" data-act="seed">dream this seed</button><button type="button" data-act="new">new dream</button></div></section>
        <section><h3>Go to a place</h3><div class="row">${places}</div><details><summary>traits for the next visit</summary><div class="chk">${traits}</div></details><details><summary>anomalies for the next visit</summary><div class="chk">${anoms}</div></details></section>
        <section><h3>Beings</h3><div class="row">${beings}</div></section>
        <section><h3>Subconscious</h3>${vars}<div id="ds-dev-bias" class="mono small"></div></section>
        <section><h3>In the crosshair</h3><div id="ds-dev-target" class="mono small">nothing</div></section>
        <section><h3>Simulate</h3><div class="row"><button type="button" data-act="sim">simulate 12 dreams</button></div><pre id="ds-dev-sim" class="mono small"></pre></section>
        <section><h3>Save</h3><div class="row"><button type="button" data-act="export">export</button><button type="button" data-act="import">import</button><button type="button" data-act="reset">reset subconscious</button>
          <label><input type="checkbox" data-act="nosave">don't save</label><label><input type="checkbox" data-act="colliders">show colliders</label></div>
          <div class="row"><span class="small">resolution</span><input type="range" min="120" max="720" step="10" data-act="res"></div><textarea id="ds-dev-io" class="mono small" rows="3" placeholder="exported save appears here; paste one to import"></textarea></section>`;
      panel.querySelectorAll('[data-var]').forEach((el) => el.addEventListener('input', () => { ds.psyche.state.v[el.dataset.var] = Number(el.value); refresh(); }));
      panel.querySelectorAll('[data-trait]').forEach((el) => el.addEventListener('change', () => { el.checked ? DEV.sel.traits.add(el.dataset.trait) : DEV.sel.traits.delete(el.dataset.trait); }));
      panel.querySelectorAll('[data-anom]').forEach((el) => el.addEventListener('change', () => { el.checked ? DEV.sel.anoms.add(el.dataset.anom) : DEV.sel.anoms.delete(el.dataset.anom); }));
      panel.querySelectorAll('[data-go]').forEach((el) => el.addEventListener('click', () => go(el.dataset.go)));
      panel.querySelectorAll('[data-being]').forEach((el) => el.addEventListener('click', () => { const w = ds.director.world; if (w && ds.director.state === 'dream') ds.beings.spawn(el.dataset.being, w, ds.director.m, rngOf('devbeing', Math.random())); }));
      panel.querySelectorAll('[data-act]').forEach((el) => el.addEventListener(el.type === 'checkbox' || el.type === 'range' ? 'input' : 'click', () => act(el.dataset.act, el)));
      panel.querySelector('[data-act=res]').value = ds.look.LOOK.res;
      panel.querySelector('[data-act=nosave]').checked = DEV.noSave;
      panel.querySelector('[data-act=colliders]').checked = DEV.colliders;
      panel.querySelectorAll('input, textarea').forEach((el) => el.addEventListener('keydown', (e) => e.stopPropagation()));
    }
    function go(id) {
      const D = ds.director;
      if (D.state !== 'dream') D.startDream(null, { place: id });
      else {
        const m = ds.mutate.generate(id, { force: Object.fromEntries([...DEV.sel.traits].map((k) => [k, true])), anoms: [...DEV.sel.anoms] });
        ds.director.link({ kind: 'thing', key: 'dev', label: 'went there (developer)', resolved: { place: id, m, entrance: ['spawn'], kind: 'thing', style: 'flash', reason: 'developer' } });
      }
    }
    function act(a, el) {
      const D = ds.director;
      if (a === 'close') toggle(false);
      if (a === 'freeze') { D.D.freeze = !D.D.freeze; el.textContent = D.D.freeze ? 'unfreeze timer' : 'freeze timer'; }
      if (a === 'more') D.D.left += 60;
      if (a === 'end') D.D.left = 0.01;
      if (a === 'wake') D.wake('chose to wake');
      if (a === 'deeper' && D.state === 'dream') { D.deeper(); D.link({ kind: 'sleep', key: 'dev', label: 'went deeper (developer)', resolved: ds.beings.deeperTarget() }); }
      if (a === 'fwake' && D.state === 'dream') { const m = ds.mutate.generate('bedroom', { anoms: ['falseAwakening'], force: { night: true } }); D.link({ kind: 'sleep', key: 'dev', label: 'woke up (developer)', resolved: { place: 'bedroom', m, entrance: ['sleep'], kind: 'sleep', style: 'asleep', reason: 'false awakening' } }); }
      if (a === 'seed') D.startDream(parseSeed($('ds-dev-seed').value));
      if (a === 'new') D.startDream(null);
      if (a === 'sim') $('ds-dev-sim').textContent = simulate(12);
      if (a === 'export') $('ds-dev-io').value = JSON.stringify(ds.psyche.state);
      if (a === 'import') { try { ds.psyche.replace(JSON.parse($('ds-dev-io').value)); refresh(); } catch (err) { $('ds-dev-io').value = 'could not read that: ' + err.message; } }
      if (a === 'reset' && confirm('Forget every dream and start the subconscious over?')) { ds.psyche.reset(); build(); refresh(); }
      if (a === 'nosave') DEV.noSave = el.checked;
      if (a === 'colliders') { DEV.colliders = el.checked; showColliders(); }
      if (a === 'res') { ds.look.LOOK.res = ds.look.LOOK.baseRes = Number(el.value); ds.look.applyRes(); }
    }
    function showColliders() {
      const w = ds.director.world; if (!w) return;
      for (const p of w.pieces) { p.mesh.visible = DEV.colliders; if (DEV.colliders) { p.mesh.material = WIRE; } }
    }
    const WIRE = new T.MeshBasicMaterial({ color: 0x00ff88, wireframe: true });
    // A dream played without playing it: an entry place, then five touches of random things, resolved as the dream would.
    function simulate(n) {
      const D = ds.director.D, keep = { seed: D.seed, tr: D.transitions, visited: D.visited, place: D.place };
      const saved = JSON.stringify(ds.psyche.state);
      const lines = [];
      try {
        for (let i = 0; i < n; i++) {
          const seed = hash('sim', i, Date.now()); D.seed = seed; D.transitions = 0; D.visited = {};
          const r = rngOf('dream', seed);
          let id = ds.psyche.state.dreams <= 1 && i === 0 ? 'suburb' : r.weighted(ds.env.list().filter((p) => p !== 'bedroom').map((p) => [p, 1 + ds.psyche.place(p).visits * ds.psyche.v.familiarity]));
          const first = ds.mutate.generate(id, { rng: r.fork('m0') });
          const chain = [id + (first.notes.length ? ' (' + first.notes.join(', ') + ')' : '')];
          D.place = ds.env.get(id);
          for (let k = 0; k < 5; k++) {
            const kinds = ['door', 'thing', 'window', 'fall', 'cold', 'vehicle', 'home', 'phone'], kind = r.pick(kinds);
            const motifs = r.shuffle(Object.keys(ds.env.get(id).motifs)).slice(0, 2);
            const res = ds.links.resolve({ kind, motifs, key: id + ':' + kind });
            D.transitions++; D.visited[res.place] = (D.visited[res.place] || 0) + 1;
            chain.push('-' + kind + (res.irrational ? '?' : '') + '-> ' + res.place + (res.m.notes.length ? ' (' + res.m.notes.join(', ') + ')' : '') + (res.m.anoms.size ? ' [' + [...res.m.anoms].join(' ') + ']' : ''));
            id = res.place; D.place = ds.env.get(id);
          }
          lines.push(seedText(seed) + ': ' + chain.join(' '));
        }
      } finally {
        ds.psyche.replace(JSON.parse(saved));
        D.seed = keep.seed; D.transitions = keep.tr; D.visited = keep.visited; D.place = keep.place;
      }
      return lines.join('\n');
    }
    function refresh() {
      if (!DEV.open) return;
      const D = ds.director, v = ds.psyche.v;
      const m = D.m;
      $('ds-dev-now').innerHTML = esc(`seed ${seedText(D.seed)} · ${D.state} · ${D.place ? D.place.id : '-'} · visit ${m ? m.visit + 1 : '-'} · depth ${D.D.depth}`) + '<br>' +
        esc(m ? 'mutation: ' + (m.notes.join(', ') || 'none') + ' · time ' + m.time + ' · weather ' + m.weather + ' · scale ' + m.scale + ' · age ' + m.age.toFixed(2) : '') + '<br>' +
        esc(m ? 'anomalies: ' + [...m.anoms].join(', ') : '') + '<br>' +
        esc(`time left ${Math.round(D.D.left)} s of ${Math.round(D.D.length)} · transitions ${D.transitions} · beings: ${ds.beings.LIST.map((b) => b.kind).join(', ') || 'none'}`);
      for (const k of ds.psyche.VARS) { const el = panel.querySelector(`[data-var=${k}]`), o = panel.querySelector(`[data-out=${k}]`); if (el && document.activeElement !== el) el.value = v[k]; if (o) o.textContent = v[k].toFixed(2); }
      const b = ds.psyche.bias();
      $('ds-dev-bias').textContent = Object.entries(b).map(([k, x]) => k + ' ' + x.toFixed(2)).join(' · ') + ' · dreams ' + ds.psyche.state.dreams + ' · photos ' + ds.psyche.state.photos.length;
      const tg = ds.player.PL.target;
      $('ds-dev-target').textContent = tg ? `${tg.rec.key} (${tg.rec.verb}; ${tg.rec.motifs.join(', ')})\n` + ds.links.explain({ kind: 'thing', motifs: tg.rec.motifs, key: tg.rec.key }).map((q) => q[0] + ' ' + q[1]).join(' · ') : 'nothing';
    }
    let acc = 0;
    gb.phase('ui', (dt) => { if (!DEV.open) return; acc += dt; if (acc > 0.5) { acc = 0; refresh(); } });
    if (QS.has('dev')) setTimeout(() => toggle(true), 300);
    return Object.assign(DEV, { toggle, refresh, simulate, get noSave() { return DEV.noSave; } });
  });
