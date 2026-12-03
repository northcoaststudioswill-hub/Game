// Starhaven (3D): Wren herself, between the things that happen to her.
// - Her thoughts: the first time she reaches a place she thinks something about it (a line in her own voice along the
//   bottom of the screen, that does not stop anything), and when she stands still a while she may think again.
// - Her moments: left to herself she cups her hands and blows on them in the cold, frames a view between her fingers
//   like a painter, looks at the ring of stars round her wrist, tucks her hair back.
// - Her sketchbook: the back half of Nessa's debt ledger, torn off along the spine. Wherever she stands still long
//   enough, in a place she has not drawn yet, she can SKETCH the view: the scene in front of her, drawn in pencil and
//   a little wash, with what she wrote under it. One page a place; the journal keeps them; every third page wakes a
//   spark.
(function (S) {
  'use strict';
  const Wr = S.wren = { pages: {}, thoughtSeen: {}, testOn: false };
  const A = () => S.actors, St = () => S.story, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const KEY = 'starhaven3d.sketches';

  // ---------------------------------------------------------------- what she thinks, place by place
  const ARRIVE = {
    hollowmere: 'Smoke from every chimney but ours. Nessa will have banked the fire to save wood. She\'ll say she isn\'t cold.',
    road: 'Father walked this road every morning for twenty years. I keep looking for his footprints going the other way.',
    wood: 'Quiet. The wood is only this quiet when something in it is hungrier than me.',
    dawnhold: 'Everything up here is warm. I keep waiting for someone to tell me what it costs.',
    umbra: 'No ground. No sky. Just the dark, and somewhere in it, him. Keep walking, Wren.',
    ashyard: 'Somebody lived here. There\'s a cup still on the sill. I\'m not going to think about whose.',
    starhaven: 'A whole city that stays up all night on purpose. Lissa would never sleep again.',
    'starhaven:siege': 'The lamps are out. Starhaven never puts its lamps out.',
    'starhaven:lamps': 'So quiet I can hear the glass ticking as it cools. I liked it better when it was screaming.',
    ring: 'Sand, posts, and a man who likes hitting things. I can work with that.',
    library: 'More books than Hollowmere has bricks. Father couldn\'t read. He\'d have stood here anyway, just to smell it.',
    roofs: 'Vesper moves like the shadows owe him money. Don\'t look down. Do not look down.',
    wall: 'From up here the city looks like a lantern somebody set down in the snow.',
    house: 'Five people who chose each other, living under one roof. I didn\'t know you were allowed to do that.',
    tide: 'The sea. I\'ve painted it from stories. I got the colour wrong. I got everything wrong.',
    vault: 'Old, and cold, and patient. Like it\'s been holding its breath for me.'
  };
  const IDLE = {
    hollowmere: ['Three days of bread if Corvin\'s feeling generous. Corvin is never generous.', 'Lissa\'s ribbon is still tied to the gate. She\'ll want it back before the snow has it.'],
    road: ['Every step out here is a step Nessa has to sit at the window and wait through.'],
    wood: ['Breathe out, then let go. He said it about the bow. I think he meant everything.', 'My fingers have stopped hurting. That\'s the bad kind of cold.'],
    dawnhold: ['If I paint this, nobody at home will believe it. I\'m not sure I do.', 'Ilse put my old boots somewhere. I want them back. They\'re the only thing up here that\'s mine.'],
    umbra: ['Say your name. Keep saying it. Wren. Wren.'],
    ashyard: ['Black glass grows like frost. I hate that it\'s beautiful.'],
    starhaven: ['Every window lit. Somebody here is always awake, in case you need them.', 'I used to paint lamps on our walls so the dark wouldn\'t feel so big. Here they just have them.'],
    ring: ['Garrick says I fight like someone who\'s only ever fought hunger. He isn\'t wrong.'],
    library: ['Thane reads like he\'s listening for something. I want to know what.'],
    roofs: ['You can see the whole city breathe from up here.'],
    wall: ['Somewhere south of all this, Nessa is banking the fire. I hope she\'s eating.'],
    house: ['Nobody counts the candles here. I keep counting them anyway.'],
    tide: ['Salt on everything. Even the light tastes of it.'],
    vault: ['Every room is holding a secret like a coin in a fist.'],
    any: ['Nessa. Lissa. I\'m still here. I\'m still looking.', 'I\'d give a lot for a stick of charcoal and a clean wall.']
  };
  // what she chose earlier, coming back to her when she is quiet
  const ECHO = (F) => [].concat(
    F.painted === 'wood' ? ['I painted the winter wood for him. The cold never came out right. It never does.'] : F.painted === 'sisters' ? ['I gave him Nessa and Lissa, in paint. I hope he looks at them.'] : F.painted === 'dawn' ? ['I painted his home empty. I wanted him to see what I saw.'] : [],
    F.gave === 'father' ? ['There\'s a gap where Father\'s voice used to be. I keep reaching for it.'] : F.gave === 'paint' ? ['There was a fox on our wall. I know there was. I can\'t see it any more.'] : F.gave === 'nessa' ? ['Nessa laughing. I gave it away, and I can\'t even miss it properly.'] : [],
    F.tether === 'hand' ? ['I took his hand, on the roof. I\'m still deciding what that meant.'] : F.tether === 'angry' ? ['I was angry on the roof. I\'m still angry. It\'s just quieter now.'] : F.tether === 'undo' ? ['I asked if it could be undone. I\'m not sure what I wanted him to say.'] : [],
    F.king === 'defy' ? ['I told a king I\'d paint him out of the world. I\'d better learn how.'] : F.king === 'ask' ? ['His own page. He wants to read his own page. Why does that frighten me more than the glass?'] : F.king === 'silent' ? ['I didn\'t give him one word. He knew about the seeds anyway.'] : []);
  const COLD = { hollowmere: 1, road: 1, wood: 1, umbra: 1, wall: 1 };

  // ---------------------------------------------------------------- what she wrote under each drawing
  const PAGES = {
    hollowmere: ['HOLLOWMERE', 'I could draw this with my eyes shut. I did, once, the winter Father didn\'t come home: in soot, over Lissa\'s bed, so she\'d have something to look at that wasn\'t the dark.'],
    road: ['THE EAST ROAD', 'Father\'s road. The trick to the wood, he said, is going farther than everyone else. He went farther than everyone else.'],
    wood: ['THE WINTER WOOD', 'The wood never sits still long enough to draw. Every tree has a wolf behind it, or a memory, or both.'],
    dawnhold: ['THE DAWNHOLD', 'In pencil, because I can\'t afford gold. I don\'t think they\'d let me have gold. I don\'t think I\'d want it.'],
    umbra: ['THE UMBRA', 'I can\'t draw nothing. I tried. So I drew the bits of light and left the rest of the page alone, and that was worse.'],
    ashyard: ['THE ASH YARD', 'A yard full of ash and a sky full of glass. Someone hung washing out here once. I drew the line where it was.'],
    starhaven: ['STARHAVEN', 'The city at night, which is always. I gave every window a light, because every window has one. At home I\'d have had to choose.'],
    'starhaven:siege': ['THE NIGHT OF GLASS', 'I drew it burning so I\'d remember I was here when it did. And who put it out.'],
    'starhaven:lamps': ['THE DARK ROAD', 'Every lamp out, and glass where the lamps should be. I drew them lit anyway. It\'s a bad habit, and I\'m keeping it.'],
    ring: ['THE TRAINING RING', 'Garrick asked what I was drawing. I said: you, losing. He laughed so hard he had to sit down on the fence.'],
    library: ['THE LIBRARY', 'Three floors of books. I drew the spines with no titles; I can\'t read most of them yet. I will.'],
    roofs: ['THE ROOFTOPS', 'Drawn sitting on a chimney pot with Vesper pretending not to watch. The pigeons are his. He says they aren\'t.'],
    wall: ['THE NORTH WALL', 'From the wall the city looks small enough to hold. Nothing that size should be so hard to keep safe.'],
    house: ['THE FIVE\'S HOUSE', 'I drew the table first, every chair pulled out, as if everyone had just got up to answer the door.'],
    tide: ['THE TIDE\'S BAY', 'The sea, at last. It isn\'t blue. Nobody ever told me it isn\'t blue.'],
    vault: ['THE HANGING VAULT', 'Drawn standing in water to my ankles. My hand shook. The Vault didn\'t mind; I think it likes being looked at.']
  };
  Wr.PAGES = PAGES; Wr.ARRIVE = ARRIVE;
  Wr.order = Object.keys(PAGES);

  // the place she is in, as the pages and thoughts know it
  Wr.placeKey = function () {
    const p = A().player; if (!p) return null; const ar = S.world.areaAt(p.pos.x, p.pos.z); if (!ar) return null;
    if (ar.id === 'starhaven' && S.story && S.story.step === 'lamps' && S.star.lamps.some(l => !l.lit)) return 'starhaven:lamps';
    return ar.id === 'starhaven' && S.siege && S.siege.active ? 'starhaven:siege' : ar.id;
  };

  // ---------------------------------------------------------------- saving
  Wr.load = function () { try { Wr.pages = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { Wr.pages = {}; } };
  Wr.save = function () { try { localStorage.setItem(KEY, JSON.stringify(Wr.pages)); return true; } catch (e) { return false; } };
  Wr.count = () => Object.keys(Wr.pages).length;
  Wr.load();
  const loadSeen = () => { if (Wr.seenLoaded || !S.save) return; Wr.seenLoaded = true; try { Wr.thoughtSeen = Object.assign(S.save.get().thoughts || {}, Wr.thoughtSeen); } catch (e) {} };   // (the save is set up after this file)
  const seen = (k) => { loadSeen(); Wr.thoughtSeen[k] = 1; S.save.put('thoughts', Wr.thoughtSeen); };
  Wr.reset = function () { Wr.pages = {}; Wr.thoughtSeen = {}; Wr.seenLoaded = true; try { localStorage.removeItem(KEY); } catch (e) {} };

  // ---------------------------------------------------------------- a thought along the bottom of the screen
  let thQ = [], thT = 0, thOn = false;
  Wr.think = function (text) { if (!text) return; thQ.push(text); if (S.ui.log) S.ui.log.push({ who: 'Wren, thinking', text }); };
  function thoughtTick(dt) {
    const el = document.getElementById('thought'); if (!el) return;
    if (thOn) { thT -= dt; if (thT <= 0 || St().busy) { el.classList.remove('show'); thOn = false; thT = 0.6; } return; }
    if (thT > 0) { thT -= dt; return; }
    if (thQ.length && !St().busy && !S.ui.blocking()) { const t = thQ.shift(); el.querySelector('span').textContent = t; el.classList.add('show'); thOn = true; thT = 2.2 + t.length * 0.045; }
  }

  // ---------------------------------------------------------------- the sketchbook: render, then draw it in pencil
  function pencil(src, W, H) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    g.drawImage(src, 0, 0, W, H); const im = g.getImageData(0, 0, W, H), d = im.data, n = W * H;
    // tone: luminance, stretched between the darkest and brightest few percent (night pages would be all shade)
    const L = new Float32Array(n), hist = new Uint32Array(256);
    for (let i = 0; i < n; i++) { const l = 0.3 * d[i * 4] + 0.59 * d[i * 4 + 1] + 0.11 * d[i * 4 + 2]; L[i] = l; hist[l | 0]++; }
    let lo = 0, hi = 255, acc = 0; for (let i = 0; i < 256; i++) { acc += hist[i]; if (acc > n * 0.03) { lo = i; break; } } acc = 0; for (let i = 255; i >= 0; i--) { acc += hist[i]; if (acc > n * 0.02) { hi = i; break; } }
    const span = Math.max(20, hi - lo); for (let i = 0; i < n; i++) L[i] = Math.min(1, Math.max(0, (L[i] - lo) / span));
    // a little blur before finding the edges, so the lines are the shapes and not the texture
    const B = new Float32Array(n);
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; B[i] = (L[i] * 4 + L[i - 1] + L[i + 1] + L[i - W] + L[i + W]) / 8; }
    const out = g.createImageData(W, H), o = out.data;
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; let e = 0;
      if (x > 0 && y > 0 && x < W - 1 && y < H - 1) { const gx = B[i + 1 - W] + 2 * B[i + 1] + B[i + 1 + W] - B[i - 1 - W] - 2 * B[i - 1] - B[i - 1 + W], gy = B[i + W - 1] + 2 * B[i + W] + B[i + W + 1] - B[i - W - 1] - 2 * B[i - W] - B[i - W + 1]; e = Math.min(1, Math.hypot(gx, gy) * 2.4); }
      const t = L[i], wob = Math.sin(y * 0.21 + x * 0.03) * 1.2;
      let ink = e > 0.22 ? (e - 0.22) * 1.3 : 0;   // the outlines
      if (t < 0.55 && ((x + y + wob) % 9 + 9) % 9 < 1.0 && rnd() > 0.12) ink = Math.max(ink, 0.36 * (1 - t / 0.55) + 0.1);   // hatching, one way...
      if (t < 0.32 && ((x - y + wob) % 8 + 8) % 8 < 1.0 && rnd() > 0.15) ink = Math.max(ink, 0.45 * (1 - t / 0.32) + 0.12);   // ...across it in the shadows
      if (t < 0.12 && ((x + 2 * y) % 6 + 6) % 6 < 1.0) ink = Math.max(ink, 0.5);
      // the edge of the drawing fades out into the paper, ragged, the way a sketch stops
      const ex = Math.min(x, W - 1 - x) / (W * 0.09), ey = Math.min(y, H - 1 - y) / (H * 0.12), fade = Math.min(1, Math.min(ex, ey) + (rnd() - 0.5) * 0.35);
      if (fade <= 0) ink = 0; else ink *= Math.min(1, fade);
      // paper, a little wash of the real colours, then graphite over it
      const pr = 244, pg2 = 236, pb = 214, gr = rnd() * 8 - 4;
      const sat = 0.75, r0 = d[i * 4], g0 = d[i * 4 + 1], b0 = d[i * 4 + 2], lum = (r0 + g0 + b0) / 3;
      const wr = lum + (r0 - lum) * sat, wg = lum + (g0 - lum) * sat, wb = lum + (b0 - lum) * sat, wa = 0.42 * Math.max(0, Math.min(1, fade)) * (0.6 + 0.4 * (1 - t));
      const lift = 55;   // the wash is pale: lifted toward the paper
      let R = pr * (1 - wa) + Math.min(255, wr + lift) * wa + gr, G = pg2 * (1 - wa) + Math.min(255, wg + lift) * wa + gr, Bb = pb * (1 - wa) + Math.min(255, wb + lift) * wa + gr;
      ink = Math.min(0.9, ink); R = R * (1 - ink) + 58 * ink; G = G * (1 - ink) + 50 * ink; Bb = Bb * (1 - ink) + 66 * ink;
      o[i * 4] = R; o[i * 4 + 1] = G; o[i * 4 + 2] = Bb; o[i * 4 + 3] = 255;
    }
    g.putImageData(out, 0, 0); return c;
  }
  // render what is in front of her, without her in it
  Wr.capture = function () {
    const f = A().player && A().player.fig, cv = S.gfx.renderer.domElement, vis = f ? f.group.visible : true;
    if (f) f.group.visible = false; if (Wr.ring) Wr.ring.visible = false;
    try { S.gfx.render(); const W = 480, H = 220, src = document.createElement('canvas'); src.width = W; src.height = H;
      const sg = src.getContext('2d'), ar = W / H, car = cv.width / cv.height; let sw = cv.width, sh = cv.height, sx = 0, sy = 0;
      if (car > ar) { sw = cv.height * ar; sx = (cv.width - sw) / 2; } else { sh = cv.width / ar; sy = (cv.height - sh) / 2; }
      sg.drawImage(cv, sx, sy, sw, sh, 0, 0, W, H); return pencil(src, W, H); }
    finally { if (f) f.group.visible = vis; }
  };
  // the page appears, the drawing coming in from the left as if it were being drawn
  function showPage(key, url, first) {
    const [title, note] = PAGES[key] || [key.toUpperCase(), ''], n = Object.keys(PAGES).indexOf(key) + 1;
    const img = new Image(); img.src = url;
    const draw = (g, W, H) => { g.fillStyle = '#f4ecd6'; g.fillRect(0, 0, W, H); };
    const pr = S.ui.page(title, draw, note); const c = document.querySelector('#page canvas'), g = c.getContext('2d'); let t0 = null;
    const step = (ts) => { if (!document.getElementById('page').classList.contains('show')) return; if (t0 == null) t0 = ts; const k = Math.min(1, (ts - t0) / 1600);
      g.fillStyle = '#f4ecd6'; g.fillRect(0, 0, c.width, c.height); if (img.complete) { g.save(); g.beginPath(); const x = k * (c.width + 80); g.moveTo(0, 0); g.lineTo(x, 0); g.lineTo(x - 80, c.height); g.lineTo(0, c.height); g.closePath(); g.clip(); g.drawImage(img, 0, 0, c.width, c.height); g.restore(); }
      g.fillStyle = 'rgba(90,70,60,.55)'; g.font = 'italic 12px Georgia, serif'; g.textAlign = 'right'; g.fillText('p. ' + n + (first ? '' : ''), c.width - 6, c.height - 6);
      if (k < 1 || !img.complete) requestAnimationFrame(step); };
    requestAnimationFrame(step); return pr;
  }
  Wr.showPage = showPage;
  Wr.sketch = async function () {
    const key = Wr.placeKey(); if (!key || !PAGES[key] || Wr.pages[key]) return;
    const p = A().player, a = p.fig.anim; Wr.hideOffer();
    const first = !Wr.count();
    if (first) for (const [who, text, ex] of [['narr', 'Wren takes out the book Nessa gave her: the back half of the debt ledger, torn off clean along the spine.'], ['wren', 'Paper\'s cheaper than walls, she said. Then she told me not to waste it.', 'smile']]) await S.ui.say(who, text, ex);
    a.idleAct = 'sketch'; Wr.prop(true); S.audio.sfx('word');
    for (let i = 0; i < 26; i++) { await new Promise(r => setTimeout(r, S.test && S.test.fast ? 10 : 85)); if (i % 6 === 0) S.fx.mote(V(p.pos.x + Math.sin(p.yaw) * 0.4, p.pos.y + 1.2, p.pos.z + Math.cos(p.yaw) * 0.4), '#e8dcc8', 0.18, 0.7); }
    let url = ''; try { url = Wr.capture().toDataURL('image/jpeg', 0.72); } catch (e) { url = ''; }
    a.idleAct = null; Wr.prop(false);
    Wr.pages[key] = { img: url, t: Date.now() }; if (!Wr.save()) { Wr.pages[key].img = ''; Wr.save(); }
    await showPage(key, url, first);
    const n = Wr.count(); if (n % 3 === 0 && S.story.spark) S.story.spark('sketch' + n);
    S.ui.toast('Sketchbook: ' + n + ' of ' + Object.keys(PAGES).length + ' places drawn' + (n % 3 === 0 ? '. A spark wakes.' : ''));
  };
  // her book and pencil, in her hands while she draws
  Wr.prop = function (on) {
    const f = A().player && A().player.fig; if (!f) return; const J = f.J;
    if (!Wr.book) { const M = S.gfx.mesh; Wr.book = new THREE.Group(); const cv = M(new THREE.BoxGeometry(0.16, 0.012, 0.22), '#6a4a3a', { inkW: 0.4 }); Wr.book.add(cv); const pg = M(new THREE.BoxGeometry(0.15, 0.014, 0.2), '#f0e6cc', { ink: false }); pg.position.y = 0.008; Wr.book.add(pg);
      Wr.pencilM = M(new THREE.CylinderGeometry(0.006, 0.006, 0.13, 5), '#c89a48', { ink: false }); Wr.pencilM.rotation.x = Math.PI / 2; }
    const hl = J.gripL || J.wrL, hr = J.gripR || J.wrR;
    if (on) { if (hl) { hl.add(Wr.book); const k = 0.55 / (J.handK || 1); Wr.book.scale.setScalar(k); Wr.pencilM.scale.setScalar(k); Wr.book.position.set(0, -0.03, 0.03); Wr.book.rotation.set(0.5, 0, 0.2); } if (hr) { hr.add(Wr.pencilM); Wr.pencilM.position.set(0, -0.02, 0.04); } }
    else { if (Wr.book.parent) Wr.book.parent.remove(Wr.book); if (Wr.pencilM.parent) Wr.pencilM.parent.remove(Wr.pencilM); }
  };

  // ---------------------------------------------------------------- the offer: SKETCH, when she stands still somewhere new
  const OFFER = { id: 'sk-now', x: 0, z: 0, r: 1.2, weak: true, label: 'SKETCH the view', fn: () => Wr.sketch() };
  Wr.hideOffer = function () { const L = St().things; if (!L) return; const i = L.indexOf(OFFER); if (i >= 0) L.splice(i, 1); };
  function offerTick(still, key) {
    const want = still > 3.2 && key && PAGES[key] && !Wr.pages[key] && !St().busy;
    const L = St().things; if (!L) return; const has = L.includes(OFFER);
    if (!want) { if (has) Wr.hideOffer(); return; }
    if (!has) { Wr.hideOffer(); if (St().nearest && St().nearest()) return;   // never in the way of anything else she could do here
      const p = A().player; OFFER.x = p.pos.x; OFFER.z = p.pos.z; L.push(OFFER); }
  }

  // ---------------------------------------------------------------- the moments
  let still = 0, act = null, actT = 0, cool = 6, lastKey = null, arriveT = 0;
  const live = () => !(S.test && S.test.fast) || Wr.testOn;
  Wr.tick = function (dt) {
    loadSeen(); thoughtTick(dt);
    const p = A().player; if (!p || !p.fig || !S.story || !St().ready) return;
    const a = p.fig.anim, key = Wr.placeKey();
    // first time here: a thought, once the place has been named
    if (key !== lastKey) { lastKey = key; arriveT = 3.0; }
    if (arriveT > 0 && !St().busy && p.control) { arriveT -= dt; if (arriveT <= 0 && key && ARRIVE[key] && !Wr.thoughtSeen[key] && live()) { seen(key); Wr.think(ARRIVE[key]); } }
    if (!live()) { if (a.idleAct && a.idleAct !== 'sketch') a.idleAct = null; return; }
    const free = p.control && !St().busy && p.state === 'free' && !p.air && (p.speed || 0) < 0.2 && !A().wolves.some(w => !w.dead && w.aggro) && !S.ui.blocking();
    still = free ? still + dt : 0;
    offerTick(still, key);
    if (a.idleAct === 'sketch') return;
    if (act) { actT -= dt; if (!free || actT <= 0) { act = null; a.idleAct = null; cool = 10 + Math.random() * 8; } return; }
    if (!free) { cool = Math.max(cool, 2); return; }
    cool -= dt; if (cool > 0 || still < 6) return;
    // something to do with her hands
    const F = S.flags || {}, ar = key && key.split(':')[0];
    const pool = [];
    if (COLD[ar]) pool.push('warm', 'warm');
    pool.push('frame', 'hair'); if (F.debt) pool.push('palm');
    act = pool[Math.floor(Math.random() * pool.length)]; a.idleAct = act; actT = act === 'hair' ? 1.8 : 3.6;
    if (act === 'warm') { const J = p.fig.J; if (J && J.head) setTimeout(() => { const hp = V(0, 0, 0.2).applyMatrix4(J.head.matrixWorld); S.fx.burst(hp, ['#ffffff', '#eef2ff'], 6, 0.3, 0.2, { life: 1.2, drag: 1.5, up: 0.3 }); }, 900); }
    // and sometimes, something to think
    const thoughts = (IDLE[ar] || []).concat(IDLE.any, ECHO(F)).filter(t => !Wr.thoughtSeen[t]);
    if (thoughts.length && Math.random() < 0.5) { const t = thoughts[Math.floor(Math.random() * thoughts.length)]; seen(t); Wr.think(t); }
  };
})(window.SH);
