
  /* ================================================================ UI and JOURNAL
     ui: the title (lying in bed at night), captions, letters, the awake state.
     journal: after waking, a page about the dream: when, how long, the seed, an abstract classification of its mood
     (never an explanation), the places with what had changed, who was there and in how many dreams they have been,
     what happened, and a map of how one place led to another. "All dreams" shows every place ever visited and every
     link ever found. Sleep again starts a new dream at once; "this dream again" replays its seed. */
  DS.module('ui', (ds) => {
    const title = $('ds-title'), cap = $('ds-caption'), letter = $('ds-letter');
    function showTitle(on) {
      title.hidden = !on;
      document.body.classList.toggle('ds-titled', !!on);
      if (on) {
        const S = ds.psyche.state;
        $('ds-count').textContent = S.dreams ? S.dreams + (S.dreams === 1 ? ' dream' : ' dreams') + ' so far' : '';
        $('ds-t-journal').hidden = !S.archive.length;
      }
    }
    let capT = null;
    function caption(text, secs) { cap.textContent = text; cap.hidden = false; cap.classList.add('on'); clearTimeout(capT); capT = setTimeout(() => { cap.classList.remove('on'); setTimeout(() => { cap.hidden = true; }, 900); }, (secs || 3) * 1000); }
    let letterOpen = false;
    function showLetter(text, o) {
      o = o || {};
      if (o.voice) { caption('· · ·', o.secs || 3); return; }
      letter.querySelector('p').textContent = text;
      letter.hidden = false; letterOpen = true;
      setTimeout(() => { letterOpen = 'closable'; }, 600);
    }
    const closeLetter = () => { if (letterOpen === 'closable') { letter.hidden = true; letterOpen = false; } };
    letter.addEventListener('pointerdown', closeLetter);
    gb.phase('ui', () => { if (letterOpen === 'closable' && (gb.input.one.pressed('dsTouch') || gb.input.one.pressed('jump'))) closeLetter(); });
    // Title buttons
    function bindTitle() {
      gb.ui.tap($('ds-t-sleep'), () => { const s = parseSeed($('ds-seed').value); ds.director.startDream(s); });
      gb.ui.tap($('ds-t-journal'), () => { ds.audio.unlock(); const A = ds.psyche.state.archive; ds.journal.show(A[A.length - 1], { fromTitle: true }); });
      $('ds-seed').addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') ds.director.startDream(parseSeed(e.target.value)); });
    }
    // The title scene: the bedroom at night, seen from the pillow.
    const TS = { on: false, a: null };
    function titleScene() {
      const m = ds.mutate.generate('bedroom', { rng: rngOf('title', ds.psyche.state.dreams) });
      m.anoms = new Set(); m.normal = true; m.time = 'night';
      if (ds.director.world) ds.director.world.dispose();
      const w = ds.build.makeWorld({ name: 'title', m, rng: rngOf('title-world') });
      ds.env.get('bedroom').build(w, m, rngOf('title-build'));
      w.finish();
      ds.director.D.world = w; ds.director.D.place = ds.env.get('bedroom'); ds.director.D.m = m;
      ds.look.setSky(Object.assign({ sunKind: 'disc', pattern: 0 }, ds.env.get('bedroom').sky(m)));
      ds.mutate.grade(m); ds.look.snapGrade();
      const a = w.anchors.start;
      ds.player.place(a.x, a.y, a.z, a.yaw);
      ds.player.enable(false);
      ds.director.D.state = 'title';
      TS.a = a;
      if (TS.on) return;
      TS.on = true;
      const cam = gb.render.camera;
      gb.phase('camera', (dt, t) => {
        const a = TS.a;
        if (ds.director.state !== 'title' && ds.director.state !== 'journal') return;
        cam.position.set(a.x + 0.3, 1.0, a.z - 0.4);
        cam.lookAt(0.4 + Math.sin(t * 0.05) * 0.3, 1.9, 2.5);
        cam.rotateZ(0.12);
        cam.updateMatrixWorld();
      });
    }
    function awake() { showTitle(false); }
    const hideLetter = () => { letter.hidden = true; letterOpen = false; cap.classList.remove('on'); cap.hidden = true; };
    return { title: showTitle, caption, letter: showLetter, hideLetter, bindTitle, titleScene, awake, placeCard: (P, m, known) => { if (ds.dev) ds.dev.refresh(); } };
  });

  DS.module('journal', (ds) => {
    const box = $('ds-journal');
    const WORDS = {
      familiarity: ['RETURNING', 'UNRECOGNISED'], curiosity: ['OPENING', 'CLOSED'], anxiety: ['TIGHTENING', 'LOOSENING'], isolation: ['ALONE', 'ACCOMPANIED'],
      nostalgia: ['AMBER', 'FORGETTING'], absurdity: ['UPSIDE', 'LEVEL'], attachment: ['HELD', 'LET GO'], repetition: ['CIRCLING', 'ONWARD'],
      avoidance: ['TURNED AWAY', 'FACING'], instability: ['SHIFTING', 'SETTLING']
    };
    const LINES = ['Something was left on.', 'It was warm for a while.', 'The way back was not the way in.', 'There was a smell like rain on a road.',
      'Someone else had been there first.', 'It went on longer than it should have.', 'The colours were wrong in a gentle way.', 'Everything was nearly where it belonged.',
      'Nobody said anything.', 'It was all at the same distance.', 'There was a sound under the other sounds.', 'It felt like being expected.', 'The light did not come from anywhere.'];
    // An abstract classification of the dream from how it moved the subconscious. Not an interpretation.
    function classify(delta, R) {
      const top = Object.entries(delta).filter(([, v]) => Math.abs(v) > 0.001).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 2);
      const words = top.length ? top.map(([k, v]) => WORDS[k][v > 0 ? 0 : 1]) : ['STILL', 'UNMARKED'];
      const r = rngOf('mood', R.seed, R.nodes.length);
      const cols = R.nodes.map((n) => n.color).filter(Boolean);
      return { words, colors: cols.length ? cols.slice(0, 5) : ['#8a8ad8'], line: r.pick(LINES) };
    }
    const fmtTime = (s) => Math.floor(s / 60) + ' min ' + String(s % 60).padStart(2, '0') + ' s';
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    let current = null, viewAll = false;
    function show(entry, opts) {
      opts = opts || {};
      ds.ui.title(false);
      box.hidden = false; document.body.classList.add('ds-journal-open');
      if (!entry) { box.querySelector('.ds-j-body').innerHTML = '<p class="dim">No dreams yet.</p>'; return; }
      current = entry; viewAll = false;
      render();
      box.scrollTop = 0;
    }
    function render() {
      const e = current, S = ds.psyche.state;
      const when = new Date(e.when);
      const places = e.nodes.map((n) => `<li><span class="dot" style="background:${n.color}"></span><b>${esc(n.name)}</b>${n.notes.length ? ', ' + esc(n.notes.join(', ')) : ''}${n.depth ? ' <i>(deeper)</i>' : ''}${n.known ? '' : ' <i>· new</i>'}</li>`).join('');
      const beings = Object.values(e.beings).map((b) => { const mem = S.beings[b.id]; const nd = mem ? mem.dreams.length : 1; return `<li><b>${esc(b.name)}</b>${b.places.length ? ', in ' + esc(b.places.join(' and ')) : ''}<span class="dim"> · ${nd > 1 ? 'in ' + nd + ' dreams now' : 'for the first time'}</span>${b.touched ? ' · touched' : ''}</li>`; }).join('') || '<li class="dim">no one</li>';
      const seen = Object.keys(e.anoms).map((k) => `<li>${esc(ds.anomaly.NAMES[k] || k)}</li>`).join('');
      const happened = e.edges.map((x) => `<li>${esc(x.label || x.kind)}${x.irrational ? ' <i>(for no reason)</i>' : ''}</li>`).join('') + seen;
      const grad = e.mood.colors.length > 1 ? `linear-gradient(90deg, ${e.mood.colors.join(', ')})` : e.mood.colors[0];
      const n = S.archive.length, idx = S.archive.indexOf(e);
      box.querySelector('.ds-j-body').innerHTML = `
        <header><div><h1>Dream ${e.n}</h1><p class="dim">${when.toLocaleDateString()} · ${fmtTime(e.secs)} · seed ${e.seedText}${e.depthMax ? ' · ' + (e.depthMax + 1) + ' levels deep' : ''}</p></div>
        ${e.photo ? `<img class="ds-j-photo" src="${e.photo}" alt="">` : ''}</header>
        <div class="ds-mood" style="background:${grad}"><span>${esc(e.mood.words.join(' · '))}</span></div>
        <p class="ds-line">${esc(e.mood.line)}</p>
        <div class="ds-cols">
          <section><h2>Places</h2><ul>${places}</ul></section>
          <section><h2>Who was there</h2><ul>${beings}</ul></section>
        </div>
        <section><h2>What happened</h2><ul class="ds-happened">${happened || '<li class="dim">nothing that could be named</li>'}</ul></section>
        <section><h2>Map <button type="button" class="ds-link" id="ds-j-all">${viewAll ? 'this dream' : 'all dreams'}</button></h2><canvas id="ds-map" width="760" height="300"></canvas></section>
        <p class="dim small">${e.ended === 'chose to wake' ? 'You chose to wake.' : 'The dream ended.'}</p>
        <nav class="ds-j-nav">${idx > 0 ? '<button type="button" id="ds-j-prev">‹ earlier</button>' : ''}${idx >= 0 && idx < n - 1 ? '<button type="button" id="ds-j-next">later ›</button>' : ''}</nav>`;
      drawMap($('ds-map'), viewAll ? null : e);
      const b = (id, f) => { const el = $(id); if (el) gb.ui.tap(el, f); };
      b('ds-j-all', () => { viewAll = !viewAll; render(); });
      b('ds-j-prev', () => { current = S.archive[idx - 1]; render(); });
      b('ds-j-next', () => { current = S.archive[idx + 1]; render(); });
    }
    // The dream map: this dream's places as a chain of nodes, links drawn between them; or every place and every link ever.
    function drawMap(cv, e) {
      if (!cv) return;
      const W = cv.clientWidth || 760, H = 300, dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px';
      const g = cv.getContext('2d'); g.scale(dpr, dpr);
      g.fillStyle = '#0f0e18'; g.fillRect(0, 0, W, H);
      // faint stars
      const sr = rngOf('mapstars', e ? e.seed : 0); g.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 60; i++) g.fillRect(sr() * W, sr() * H, 1, 1);
      g.font = '11px ui-monospace, Menlo, monospace'; g.textAlign = 'center';
      if (!e) {   // every place, every link ever found
        const S = ds.psyche.state, ids = ds.env.list().filter((id) => S.places[id] && S.places[id].visits);
        const pos = {};
        ids.forEach((id, i) => { const a = i / ids.length * TAU - Math.PI / 2; pos[id] = [W / 2 + Math.cos(a) * Math.min(W * 0.36, 260), H / 2 + Math.sin(a) * 110]; });
        for (const [k, l] of Object.entries(S.links)) {
          const [a, c] = k.split('>'); if (!pos[a] || !pos[c]) continue;
          g.strokeStyle = 'rgba(240,220,255,' + Math.min(0.85, 0.15 + l.n * 0.08) + ')'; g.lineWidth = Math.min(5, 0.6 + l.n * 0.4);
          g.beginPath(); g.moveTo(pos[a][0], pos[a][1]);
          if (a === c) g.arc(pos[a][0], pos[a][1] - 22, 16, Math.PI * 0.6, Math.PI * 2.4); else g.quadraticCurveTo(W / 2, H / 2, pos[c][0], pos[c][1]);
          g.stroke();
        }
        for (const id of ids) { const P = ds.env.get(id), v = S.places[id].visits; g.fillStyle = P.color; g.beginPath(); g.arc(pos[id][0], pos[id][1], 8 + Math.min(16, v * 1.5), 0, TAU); g.fill(); g.fillStyle = '#e8e4f0'; g.fillText(P.short, pos[id][0], pos[id][1] + 34); }
        return;
      }
      const N = e.nodes.length;
      const pts = e.nodes.map((n, i) => {
        const cols = Math.min(N, Math.max(3, Math.ceil(Math.sqrt(N * 2.5)))), row = Math.floor(i / cols), c = i % cols, cx = row % 2 ? cols - 1 - c : c;
        const jr = rngOf('mapj', e.seed, i);
        return [90 + cx * ((W - 180) / Math.max(1, cols - 1)), 50 + row * 82 + jr.range(-12, 12) + n.depth * 16];
      });
      for (const x of e.edges) {
        const a = pts[x.from], c = pts[x.to]; if (!a || !c) continue;
        g.strokeStyle = x.irrational ? 'rgba(255,120,200,.7)' : 'rgba(230,225,255,.55)'; g.lineWidth = 1.5; g.setLineDash(x.kind === 'sleep' ? [3, 4] : x.irrational ? [8, 4] : []);
        g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + c[0]) / 2, Math.min(a[1], c[1]) - 30, c[0], c[1]); g.stroke(); g.setLineDash([]);
        g.fillStyle = 'rgba(230,225,255,.7)'; g.fillText(GLYPH[x.kind] || '·', (a[0] + c[0]) / 2, Math.min(a[1], c[1]) - 18);
      }
      e.nodes.forEach((n, i) => {
        const [x, y] = pts[i];
        g.fillStyle = n.color; g.beginPath(); g.arc(x, y, 15, 0, TAU); g.fill();
        g.strokeStyle = n.known ? '#ffffff' : '#ffe080'; g.lineWidth = n.known ? 1 : 2; g.stroke();
        g.fillStyle = '#e8e4f0'; g.fillText(n.name.replace('the ', ''), x, y + 30);
        if (n.notes.length && !n.notes.includes('as it is') && !n.notes.includes('exactly as before')) { g.fillStyle = 'rgba(232,228,240,.55)'; g.fillText(n.notes[0], x, y + 43); }
        g.fillStyle = '#0f0e18'; g.fillText(String(i + 1), x, y + 4);
      });
    }
    const GLYPH = { door: '▯', home: '⌂', window: '▦', fall: '↓', edge: '…', vehicle: '⇢', photo: '▣', cold: '❄', sleep: 'z', water: '≈', phone: '☏', thing: '◇', being: '☺', stairs: '⌸', dog: '◔' };
    function hide() { box.hidden = true; document.body.classList.remove('ds-journal-open'); }
    function bind() {
      gb.ui.tap($('ds-j-sleep'), () => ds.director.startDream(null));
      gb.ui.tap($('ds-j-again'), () => { if (current) ds.director.startDream(current.seed); });
      gb.ui.tap($('ds-j-close'), () => { hide(); ds.ui.titleScene(); ds.ui.title(true); });
    }
    return { show, hide, classify, bind, drawMap, get current() { return current; } };
  });
