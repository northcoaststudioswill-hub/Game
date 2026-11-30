/* MAKER: the Character Maker. A page for making a character by brief, by sliders, or by asking Claude, then keeping it
   for any greybox game. A game (or maker.html) switches it on with "modules": { "maker": true }.

     Brief     the layers a character artist works in (kits/brief); Build reads them, no AI needed
     Adjust    every number, choice and colour of the look as sliders, live
     Claude    describe it in your own words, add a reference picture, and Claude writes the brief and the settings;
               "Check against my picture" sends turnaround shots and the picture and applies Claude's corrections.
               Before anything is sent, an estimate shows the tokens, the model and roughly what it would cost at API
               prices (on a Claude plan it counts toward plan usage instead); a repeat within 5 minutes is free.
               Claude is only there when the page is opened from its Claude link (a published artifact).
     Library   save on this device, save or open a look file, copy it as a cast design for a game file

   The stage: the world is hidden, the character stands on a turntable; turn it, walk it, run it, wave, jump.
   kit.makerLook() -> the look on the stage, kit.makerSet(look), kit.makerTab(name), kit.makerEstimate(kind) -> the
   estimate for 'brief' or 'check' as it stands. */
GB.module('maker', { needs: ['looks', 'brief', 'render', 'character', 'hero', 'camera', 'ui', 'input'], on: false }, (gb) => {
  const { scene, camera, renderer } = gb.render, LKS = gb.looks, BR = gb.brief;
  const hero = () => gb.hero.hero;
  const M = { look: LKS.full(Object.assign({}, gb.config.makerLook || {})), brief: {}, tab: 'brief', yaw: 0.35, spin: false, pose: 'stand',
    tier: 'default', ref: null, refInfo: null, total: { tokens: 0, cost: 0, calls: 0 }, recent: new Map(), skipSmall: false, sample: null, downloads: null, busy: false, last: null };
  try { M.skipSmall = localStorage.getItem('greybox2-maker-skip') === '1'; } catch (err) { /* storage blocked */ }
  // ---- the page
  const css = document.createElement('style');
  css.textContent = `
  body.maker #info, body.maker #tools, body.maker #touch, body.maker #prompt, body.maker #hud, body.maker #questtrack, body.maker #hudarrow { display: none !important; }
  #maker { position: fixed; z-index: 15; right: 0; top: 0; bottom: 0; width: min(440px, 100%); display: flex; flex-direction: column; background: rgba(22,26,31,.96); color: #e6e9ec;
    border-left: 1px solid rgba(255,255,255,.08); font: 13px/1.45 system-ui, -apple-system, sans-serif; padding-top: env(safe-area-inset-top, 0px); }
  #maker header { display: flex; align-items: center; gap: 4px; padding: 10px 12px 6px; }
  #maker header b { font-size: 15px; margin-right: auto; }
  #maker nav { display: flex; gap: 4px; padding: 0 12px 8px; border-bottom: 1px solid rgba(255,255,255,.08); }
  #maker nav button { flex: 1; }
  #maker .mk { flex: 1; overflow: auto; padding: 10px 12px calc(16px + env(safe-area-inset-bottom, 0px)); -webkit-overflow-scrolling: touch; }
  #maker button, #mkview button { font: 600 12.5px system-ui, sans-serif; color: #e6e9ec; background: #2a3038; border: 1px solid #3a424c; border-radius: 7px; padding: 7px 10px; cursor: pointer; min-height: 34px; }
  #maker button.on, #mkview button.on { background: #ffb020; color: #16191d; border-color: #ffb020; }
  #maker button.main { background: #ffb020; color: #16191d; border-color: #ffb020; }
  #maker button[disabled] { opacity: .45; cursor: default; }
  #maker label.f { display: block; font-weight: 600; margin: 10px 0 3px; color: #c9ced4; }
  #maker label.f small { font-weight: 400; color: #8e98a3; }
  #maker textarea, #maker input[type=text], #maker select { width: 100%; box-sizing: border-box; font: 13px system-ui, sans-serif; color: #e6e9ec; background: #12161a; border: 1px solid #343b44; border-radius: 7px; padding: 7px 8px; }
  #maker textarea { min-height: 44px; resize: vertical; }
  #maker .row { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; margin: 8px 0; }
  #maker .note { color: #9aa4ae; font-size: 12px; margin: 6px 0; }
  #maker h3 { font-size: 12px; letter-spacing: .06em; text-transform: uppercase; color: #ffb020; margin: 14px 0 4px; }
  #maker .sl { display: grid; grid-template-columns: 96px 1fr 44px; gap: 8px; align-items: center; margin: 3px 0; }
  #maker .sl span { color: #c9ced4; } #maker .sl output { font: 12px ui-monospace, monospace; text-align: right; color: #e6e9ec; }
  #maker .sl input[type=range] { width: 100%; accent-color: #ffb020; }
  #maker .sl input[type=color] { width: 100%; height: 28px; border: 1px solid #343b44; border-radius: 6px; background: #12161a; padding: 1px; }
  #maker .est { background: #12161a; border: 1px solid #ffb020; border-radius: 8px; padding: 10px; margin: 10px 0; }
  #maker .est b { color: #ffb020; } #maker .est table { width: 100%; border-collapse: collapse; font-size: 12px; margin: 6px 0; }
  #maker .est td { padding: 2px 0; } #maker .est td:last-child { text-align: right; font-family: ui-monospace, monospace; }
  #maker .lib { display: flex; justify-content: space-between; align-items: center; gap: 6px; padding: 6px 0; border-bottom: 1px solid #2a3038; }
  #maker img.ref { max-width: 120px; max-height: 120px; border-radius: 6px; border: 1px solid #343b44; display: block; margin: 6px 0; }
  #maker .notes li { margin: 3px 0; }
  #mkview { position: fixed; z-index: 14; left: max(10px, env(safe-area-inset-left, 0px)); top: calc(10px + env(safe-area-inset-top, 0px)); display: flex; gap: 5px; flex-wrap: wrap; max-width: calc(100% - 460px); }
  #mkview .grp { display: flex; gap: 4px; background: rgba(22,26,31,.7); padding: 4px; border-radius: 9px; }
  @media (max-width: 700px) {
    #maker { top: auto; height: 54vh; width: 100%; border-left: 0; border-top: 1px solid rgba(255,255,255,.1); border-radius: 12px 12px 0 0; padding-top: 0; }
    #mkview { max-width: calc(100% - 20px); } #mkview button { min-height: 32px; padding: 5px 8px; font-size: 12px; }
  }`;
  document.head.appendChild(css);
  document.body.classList.add('maker');
  const panel = document.createElement('div'); panel.id = 'maker';
  panel.innerHTML = '<header><b>Character Maker</b></header><nav></nav><div class="mk"></div>';
  document.body.appendChild(panel);
  const body = panel.querySelector('.mk'), nav = panel.querySelector('nav');
  const view = document.createElement('div'); view.id = 'mkview'; document.body.appendChild(view);
  const esc = (v) => String(v === undefined || v === null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const TABS = [['brief', 'Brief'], ['adjust', 'Adjust'], ['claude', 'Claude'], ['library', 'Library']];

  // ---- the stage: hide the world, a turntable, a camera that frames the character beside the panel
  const stage = new T.Group(); stage.userData.stage = true;
  const disc = new T.Mesh(new T.CylinderGeometry(1.1, 1.15, 0.06, 48), new T.MeshStandardMaterial({ color: 0x8b939b, roughness: 0.85 }));
  disc.position.y = -0.03; disc.receiveShadow = true; stage.add(disc);
  scene.add(stage);
  const keep = (o) => o === stage || o.isLight || (o.isSkinnedMesh) || (hero() && o === hero().rig) || (o.children && o.children.some((q) => q.isLight));
  gb.phase('render', () => {
    for (const o of scene.children) if (!keep(o) && o.visible) o.visible = false;
    scene.background = scene.background && scene.background.isColor ? scene.background : new T.Color(0x9aa2ab);
    const narrow = innerWidth <= 700, W = innerWidth, H = innerHeight;
    const off = narrow ? [0, H * 0.24] : [Math.min(220, W * 0.25), 0];
    const v = camera.view;
    if (!v || !v.enabled || Math.abs(v.offsetX - off[0]) > 1 || Math.abs(v.offsetY - off[1]) > 1 || v.fullWidth !== W) { camera.setViewOffset(W, H, off[0], off[1], W, H); camera.updateProjectionMatrix(); }
  });
  gb.camera.focus('maker', () => {
    const h = hero(); if (!h) return null;
    if (M.spin) M.yaw += 0.008;
    gb.camera.cam.yaw = M.yaw; gb.camera.cam.pitch = 0.06;
    return { x: 0, y: h.state.visY + 0.92 * (h.K || 1), z: 0, dist: (innerWidth <= 700 ? 4.6 : 3.2) * Math.max(0.8, h.K || 1), follow: 30 };
  }, 100);
  // the character stays on the turntable whatever it does
  const POSES = { stand: 0, walk: 0.38, run: 1 };
  function brain(c) {
    const I = c.intent; I.world = true; I.wx = 0; I.wz = POSES[M.pose] || 0; I.jump = false;
    if (M.emote !== undefined) { I.emote = M.emote; M.emote = undefined; }
    if (M.jump) { I.jump = true; M.jump = false; }
  }
  gb.phase('react', () => { const h = hero(); if (!h) return; h.state.pos.x = 0; h.state.pos.z = 0; if (POSES[M.pose]) h.state.yaw = 0; });
  function renderView() {
    const b = (a, label, on) => '<button type="button" data-v="' + a + '"' + (on ? ' class="on"' : '') + '>' + label + '</button>';
    view.innerHTML = '<div class="grp">' + b('left', '⟲') + b('spin', 'Turn', M.spin) + b('right', '⟳') + '</div>' +
      '<div class="grp">' + ['stand', 'walk', 'run'].map((p) => b('pose:' + p, p[0].toUpperCase() + p.slice(1), M.pose === p)).join('') + b('wave', 'Wave') + b('jump', 'Jump') + '</div>' +
      '<div class="grp">' + b('bones', LKS.LK.view === 'skin' ? 'Bones' : 'Skin') + '</div>';
  }
  gb.ui.tap(view, (e) => {
    const el = e.target.closest('[data-v]'); if (!el) return;
    const v = el.dataset.v;
    if (v === 'left') M.yaw -= Math.PI / 4; if (v === 'right') M.yaw += Math.PI / 4; if (v === 'spin') M.spin = !M.spin;
    if (v.startsWith('pose:')) M.pose = v.slice(5);
    if (v === 'wave') { M.pose = 'stand'; M.emote = 0; } if (v === 'jump') M.jump = true;
    if (v === 'bones') gb.kit.skinView(LKS.LK.view === 'skin' ? 'skeleton' : 'skin');
    renderView();
  });

  // ---- putting the look on, with numbers and choices kept in range
  const ENUMS = { body: ['woman', 'man', 'child', 'elder'], shape: LKS.SHAPES, motion: ['normal', 'heavy', 'nimble'],
    'hair.style': LKS.HAIR, 'hair.beard': LKS.BEARDS, 'clothes.top': LKS.TOPS, 'clothes.bottom': LKS.BOTTOMS, 'clothes.shoes': LKS.SHOES, 'clothes.sleeves': LKS.SLEEVES,
    'face.expression': ['calm', 'happy', 'angry', 'sad', 'tired', 'worried'], 'style.shading': ['toon', 'smooth'] };
  const NUMS = [['height', 'Height', 0.8, 2.4, 0.01, 'm'], ['headsTall', 'Heads tall', 3, 9, 0.1], ['shoulders', 'Shoulders', 0.7, 1.5, 0.01], ['hips', 'Hips', 0.7, 1.5, 0.01],
    ['legs', 'Legs', 0.75, 1.3, 0.01], ['arms', 'Arms', 0.8, 1.25, 0.01], ['build', 'Build', 0, 1, 0.01], ['muscle', 'Muscle', 0, 1, 0.01], ['fat', 'Fat', 0, 1, 0.01]]
    .concat(['neck', 'chest', 'belly', 'waist', 'thighs', 'calves', 'upperArms', 'forearms', 'hands', 'feet'].map((k) => ['parts.' + k, k.replace(/([A-Z])/g, ' $1').toLowerCase(), 0.6, 1.6, 0.01]))
    .concat(['jaw', 'chin', 'cheeks', 'brow', 'eyes', 'eyeSpacing', 'nose', 'noseWidth', 'mouth', 'lips', 'ears'].map((k) => ['face.' + k, k.replace(/([A-Z])/g, ' $1').toLowerCase(), 0.5, 1.8, 0.01]));
  const COLS = [['colors.skin', 'Skin'], ['hair.color', 'Hair'], ['face.eyeColor', 'Eyes'], ['colors.top', 'Top'], ['colors.under', 'Under'], ['colors.bottom', 'Bottom'], ['colors.shoes', 'Shoes']];
  const pathGet = (o, p) => p.split('.').reduce((q, k) => (q ? q[k] : undefined), o);
  const pathPut = (o, p, v) => { const ks = p.split('.'); let q = o; for (let i = 0; i < ks.length - 1; i++) q = q[ks[i]] || (q[ks[i]] = {}); q[ks[ks.length - 1]] = v; };
  function clean(raw, base) {   // anything from outside (Claude, a file): only known fields, in range
    const L = LKS.full(base || M.look); if (!raw || typeof raw !== 'object') return L;
    for (const [p, , lo, hi] of NUMS) { const v = pathGet(raw, p); if (typeof v === 'number' && isFinite(v)) pathPut(L, p, Math.max(lo, Math.min(hi, v))); }
    for (const [p, list] of Object.entries(ENUMS)) { const v = pathGet(raw, p); if (typeof v === 'string' && list.includes(v)) pathPut(L, p, v); }
    for (const [p] of COLS) { const v = pathGet(raw, p); if (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)) pathPut(L, p, v.toLowerCase()); }
    if (raw.style && typeof raw.style.outline === 'boolean') L.style.outline = raw.style.outline;
    if (typeof raw.name === 'string' && raw.name.trim()) L.name = raw.name.trim().slice(0, 40);
    return L;
  }
  let pending = 0;
  function setLook(L, now) {
    M.look = LKS.full(L);
    clearTimeout(pending);
    const go = () => { const h = hero(); if (h) { LKS.applyLook(h, M.look); h.brain = brain; } };
    if (now) go(); else pending = setTimeout(go, 70);
  }

  // ---- the tabs
  function render() {
    nav.innerHTML = TABS.map((t) => '<button type="button" data-tab="' + t[0] + '"' + (M.tab === t[0] ? ' class="on"' : '') + '>' + t[1] + '</button>').join('');
    body.innerHTML = ({ brief: briefTab, adjust: adjustTab, claude: claudeTab, library: libraryTab })[M.tab]();
    if (M.tab === 'claude' && M.refInfo) { const im = body.querySelector('img.ref'); if (im) im.src = M.refInfo.url; }
  }
  function briefTab() {
    const h = ['<p class="note">Write each layer the way a character artist would. Leave any of them empty for the usual. Exact numbers work too: <i>shoulders x1.2</i>.</p>'];
    for (const q of BR.LAYERS) h.push('<label class="f" for="mk-b-' + q[0] + '">' + esc(q[1]) + '</label>' + (q[0] === 'name'
      ? '<input type="text" id="mk-b-' + q[0] + '" data-b="' + q[0] + '" value="' + esc(M.brief[q[0]]) + '" placeholder="' + esc(q[2]) + '">'
      : '<textarea id="mk-b-' + q[0] + '" data-b="' + q[0] + '" rows="2" placeholder="' + esc(q[2]) + '">' + esc(M.brief[q[0]]) + '</textarea>'));
    h.push('<div class="row"><button type="button" class="main" data-a="build">Build from brief</button><button type="button" data-a="fromLook">Write brief from character</button><button type="button" data-a="example">Fill example</button></div>');
    h.push('<p class="note">Build reads the brief on this device. No AI and no cost.</p>');
    return h.join('');
  }
  function adjustTab() {
    const h = [], L = M.look, sel = (p, label) => '<div class="sl"><span>' + label + '</span><select data-p="' + p + '" style="grid-column: span 2">' + ENUMS[p].map((v) => '<option' + (pathGet(L, p) === v ? ' selected' : '') + '>' + v + '</option>').join('') + '</select></div>';
    const sl = (q) => { const v = pathGet(L, q[0]); return '<div class="sl"><span>' + esc(q[1]) + '</span><input type="range" data-p="' + q[0] + '" min="' + q[2] + '" max="' + q[3] + '" step="' + q[4] + '" value="' + v + '"><output>' + (+v).toFixed(2) + '</output></div>'; };
    h.push('<h3>Proportions</h3>' + sel('body', 'Body') + NUMS.slice(0, 6).map(sl).join(''));
    h.push('<h3>Silhouette and masses</h3>' + sel('shape', 'Shape') + NUMS.slice(6, 19).map(sl).join(''));
    h.push('<h3>Face</h3>' + sel('face.expression', 'Expression') + NUMS.slice(19).map(sl).join(''));
    h.push('<h3>Hair and clothes</h3>' + ['hair.style', 'hair.beard', 'clothes.top', 'clothes.sleeves', 'clothes.bottom', 'clothes.shoes'].map((p) => sel(p, p.split('.')[1].replace(/^./, (c) => c.toUpperCase()))).join(''));
    h.push('<h3>Colours</h3>' + COLS.map((q) => '<div class="sl"><span>' + q[1] + '</span><input type="color" data-p="' + q[0] + '" value="' + esc(pathGet(L, q[0])) + '"><output></output></div>').join(''));
    h.push('<h3>Style</h3>' + sel('style.shading', 'Shading') + '<div class="sl"><span>Outline</span><select data-p="style.outline" style="grid-column: span 2"><option' + (L.style.outline ? ' selected' : '') + '>on</option><option' + (L.style.outline ? '' : ' selected') + '>off</option></select></div>' + sel('motion', 'Motion'));
    return h.join('');
  }
  body.addEventListener('input', (e) => {
    const el = e.target;
    if (el.dataset.b) { M.brief[el.dataset.b] = el.value; return; }
    if (el.id === 'mk-desc') { M.desc = el.value; refreshEstimate(); return; }
    if (el.id === 'mk-name') { M.look.name = el.value; return; }
    const p = el.dataset.p; if (!p) return;
    const L = JSON.parse(JSON.stringify(M.look));
    if (el.type === 'range') { pathPut(L, p, +el.value); const o = el.parentNode.querySelector('output'); if (o) o.textContent = (+el.value).toFixed(2); }
    else if (el.type === 'color') pathPut(L, p, el.value);
    else if (p === 'style.outline') L.style.outline = el.value === 'on';
    else pathPut(L, p, el.value);
    setLook(L);
  });
  body.addEventListener('change', (e) => {
    const el = e.target;
    if (el.id === 'mk-ref' && el.files && el.files[0]) loadRef(el.files[0]);
    if (el.id === 'mk-open' && el.files && el.files[0]) el.files[0].text().then((t) => { try { setLook(BR.readLookFile(t), true); M.brief = BR.writeBrief(M.look); gb.ui.toast('Opened ' + M.look.name); render(); } catch (err) { gb.ui.toast('That is not a look file'); } });
    if (el.id === 'mk-skip') { M.skipSmall = el.checked; try { localStorage.setItem('greybox2-maker-skip', el.checked ? '1' : '0'); } catch (err) { /* storage blocked */ } }
    if (el.name === 'mk-tier') { M.tier = el.value; refreshEstimate(); }
  });

  // ---- Claude: estimates first, then the call
  const PRICE = { quick: { name: 'Quick', model: 'Haiku 5.5', in: 0.10, out: 0.50, think: 300 }, default: { name: 'Standard', model: 'Sonnet 5.5', in: 2, out: 10, think: 900 },
    complex: { name: 'Best', model: 'Opus 5.5', in: 4, out: 20, think: 1600 } };
  const textTokens = (s) => Math.ceil(String(s).length / 3.6);
  const imgTokens = (w, h) => Math.ceil(w * h / 750);
  const FIELDS = `"look" fields and allowed values:
- name: string; body: woman|man|child|elder; height: metres 0.8-2.4; headsTall: 3-9 (realistic adult 7-7.5, heroic 8, cartoon 3-5)
- legs, arms, shoulders, hips: 0.7-1.4 (1 = average); build, muscle, fat: 0-1; shape: round|square|triangle
- parts: {neck, chest, belly, waist, thighs, calves, upperArms, forearms, hands, feet}: 0.6-1.6 (1 = average)
- face: {jaw, chin, cheeks, brow, eyes, eyeSpacing, nose, noseWidth, mouth, lips, ears}: 0.5-1.8 (1 = average); eyeColor: "#rrggbb"; expression: calm|happy|angry|sad|tired|worried
- hair: {style: bald|buzz|short|long|bun|ponytail|spiky|curly|afro|mohawk, color: "#rrggbb", beard: none|stubble|goatee|mustache|full}
- clothes: {top: none|tank|tee|shirt|hoodie|jacket|coat|dress, bottom: none|shorts|pants|skirt, shoes: none|shoes|boots, sleeves: none|short|rolled|long}
- colors: {skin, top, under (the shirt under an open jacket or coat), bottom, shoes}: "#rrggbb"
- style: {shading: toon|smooth, outline: true|false}; motion: normal|heavy|nimble`;
  function briefPrompt() {
    return 'You turn a description of a game character into settings for a stylized 3D character generator.\n' +
      'Reply with only a JSON object: {"brief": {...}, "look": {...}}.\n' + FIELDS + '\n' +
      '"brief" has the keys name, proportions, silhouette, masses, face, hair, clothing, colours, motion: a short phrase each, in a character artist\'s terms.\n' +
      'Give a full look; where the description says nothing, choose what suits the character.' +
      (M.ref ? '\nThe attached picture is the reference: match its proportions, shapes, palette and clothing as far as these settings allow.' : '') +
      '\n\nDescription:\n' + (M.desc || '(none: use the picture)');
  }
  function checkPrompt() {
    return 'Image 1 is a reference picture of a character. Image 2 shows a generated 3D character from the front, three-quarter and side.\n' +
      'Its current settings:\n' + JSON.stringify(compactLook(M.look)) + '\n' + FIELDS + '\n' +
      'Say what to change so the 3D character matches the reference better, using only these fields and ranges. ' +
      'Reply with only a JSON object: {"changes": {only the fields to change, same nesting}, "notes": ["one short sentence per change"]}. At most 8 changes, the biggest differences first.';
  }
  const compactLook = (L) => { const o = JSON.parse(JSON.stringify(L)); delete o.v; return o; };
  const SNAP = { w: 900, h: 400 };
  function estimate(kind) {
    const P = PRICE[M.tier], prompt = kind === 'check' ? checkPrompt() : briefPrompt();
    let tin = textTokens(prompt) + 40, images = 0;
    if (M.refInfo && (kind === 'check' || M.ref)) { tin += imgTokens(M.refInfo.w, M.refInfo.h); images++; }
    if (kind === 'check') { tin += imgTokens(SNAP.w, SNAP.h); images++; }
    const answer = kind === 'check' ? 450 : 1000, lo = answer, hi = answer + P.think;
    const cost = (o) => (tin * P.in + o * P.out) / 1e6;
    const key = kind + '|' + M.tier + '|' + prompt.length + '|' + hash(prompt) + '|' + (M.refInfo ? M.refInfo.bytes : 0);
    const seen = M.recent.get(key), free = !!(seen && Date.now() - seen < 5 * 60 * 1000) && kind !== 'check';
    return { kind, tier: M.tier, name: P.name, model: P.model, tin, lo, hi, images, low: cost(lo), high: cost(hi), free, key };
  }
  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
  const money = (v) => (v < 0.01 ? '$' + v.toFixed(4) : '$' + v.toFixed(3));
  function estimateHtml(E, ask) {
    return '<div class="est"><b>Before sending</b><table>' +
      '<tr><td>Model</td><td>' + esc(E.name) + ' (' + esc(E.model) + ')</td></tr>' +
      '<tr><td>Sending</td><td>≈ ' + E.tin.toLocaleString() + ' tokens' + (E.images ? ' (' + E.images + ' picture' + (E.images > 1 ? 's' : '') + ')' : '') + '</td></tr>' +
      '<tr><td>Answer</td><td>≈ ' + E.lo.toLocaleString() + '–' + E.hi.toLocaleString() + ' tokens</td></tr>' +
      '<tr><td>At API prices</td><td>' + (E.free ? 'free (same request within 5 min)' : '≈ ' + money(E.low) + '–' + money(E.high)) + '</td></tr></table>' +
      '<p class="note">On a Claude plan this counts toward your plan\'s usage, not a bill; the page is not told the exact count, so these are estimates.</p>' +
      (ask ? '<div class="row"><button type="button" class="main" data-a="send:' + E.kind + '">Send</button><button type="button" data-a="cancel">Cancel</button>' +
        '<label class="note"><input type="checkbox" id="mk-skip"' + (M.skipSmall ? ' checked' : '') + '> skip this check under 1¢</label></div>' : '') + '</div>';
  }
  function refreshEstimate() { const box = body.querySelector('#mk-est'); if (box && !M.asking) box.innerHTML = estimateHtml(estimate(M.ref || !M.desc ? 'brief' : 'brief'), false); }
  function claudeTab() {
    const h = [];
    if (!M.sample) {
      h.push('<p class="note">Claude works here when the Character Maker is opened from its Claude link (a published artifact), using the account of whoever opens it. The Brief, Adjust and Library tabs work everywhere.</p>');
    }
    h.push('<label class="f" for="mk-desc">Describe your character <small>in your own words</small></label><textarea id="mk-desc" rows="4" placeholder="A tired old dock worker who used to box: thick neck, broken nose, rolled sleeves, heavy boots.">' + esc(M.desc) + '</textarea>');
    h.push('<label class="f" for="mk-ref">Reference picture <small>optional: a sketch, concept art, a screenshot</small></label><input type="file" id="mk-ref" accept="image/*"' + (M.images === false ? ' disabled' : '') + '>' + (M.refInfo ? '<img class="ref" alt="Your reference picture">' : ''));
    h.push('<label class="f">Model</label><div class="row">' + Object.entries(PRICE).map((q) => '<label><input type="radio" name="mk-tier" value="' + q[0] + '"' + (M.tier === q[0] ? ' checked' : '') + '> ' + q[1].name + ' <small class="note">' + q[1].model + '</small></label>').join(' ') + '</div>');
    h.push('<div class="row"><button type="button" class="main" data-a="ask:brief"' + (M.sample && !M.busy ? '' : ' disabled') + '>Write it with Claude</button><button type="button" data-a="ask:check"' + (M.sample && M.refInfo && M.images !== false && !M.busy ? '' : ' disabled') + '>Check against my picture</button></div>');
    h.push('<div id="mk-est">' + (M.asking ? estimateHtml(estimate(M.asking), true) : estimateHtml(estimate('brief'), false)) + '</div>');
    if (M.busy) h.push('<p class="note">Asking Claude…</p>');
    if (M.last) h.push(M.last);
    h.push('<p class="note">This session: ' + M.total.calls + ' request' + (M.total.calls === 1 ? '' : 's') + ', ≈ ' + M.total.tokens.toLocaleString() + ' tokens, ≈ ' + money(M.total.cost) + ' at API prices.</p>');
    return h.join('');
  }
  async function loadRef(file) {   // scaled to at most 1024 on the long side, so the estimate knows the size sent
    try {
      const bmp = await createImageBitmap(file), k = Math.min(1, 1024 / Math.max(bmp.width, bmp.height));
      const cv = document.createElement('canvas'); cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
      cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
      const blob = await new Promise((r) => cv.toBlob(r, 'image/jpeg', 0.88));
      if (M.refInfo) URL.revokeObjectURL(M.refInfo.url);
      M.ref = blob; M.refInfo = { w: cv.width, h: cv.height, bytes: blob.size, url: URL.createObjectURL(blob) };
    } catch (err) { gb.ui.toast('Could not read that picture'); }
    render();
  }
  function snapshot() {   // front, three-quarter and side, rendered now into one picture
    const cv = document.createElement('canvas'); cv.width = SNAP.w; cv.height = SNAP.h;
    const ctx = cv.getContext('2d'), keepYaw = M.yaw, keepSpin = M.spin, keepView = camera.view && camera.view.enabled ? Object.assign({}, camera.view) : null;
    M.spin = false; camera.clearViewOffset();
    const cw = renderer.domElement.width, ch = renderer.domElement.height, sw = SNAP.w / 3;
    [0, 0.7, Math.PI / 2].forEach((yaw, i) => {
      M.yaw = yaw; window.greybox.test.step(2);
      camera.clearViewOffset(); camera.updateProjectionMatrix();
      renderer.render(scene, camera);
      const k = Math.min(cw / sw, ch / SNAP.h) * 0.9, w = sw * k, h = SNAP.h * k;
      ctx.drawImage(renderer.domElement, (cw - w) / 2, (ch - h) / 2, w, h, i * sw, 0, sw, SNAP.h);
    });
    M.yaw = keepYaw; M.spin = keepSpin;
    if (keepView) { camera.setViewOffset(keepView.fullWidth, keepView.fullHeight, keepView.offsetX, keepView.offsetY, keepView.width, keepView.height); camera.updateProjectionMatrix(); }
    return new Promise((r) => cv.toBlob(r, 'image/jpeg', 0.85));
  }
  async function send(kind) {
    const E = estimate(kind);
    M.asking = null; M.busy = true; M.last = null; render();
    try {
      const images = [];
      if (kind === 'check') { images.push(M.ref, await snapshot()); } else if (M.ref) images.push(M.ref);
      const opts = { modelTier: M.tier }; if (images.length) opts.images = images;
      const out = await M.sample.json(kind === 'check' ? checkPrompt() : briefPrompt(), opts);
      M.recent.set(E.key, Date.now());
      if (!E.free) { M.total.calls++; M.total.tokens += E.tin + Math.round((E.lo + E.hi) / 2); M.total.cost += (E.low + E.high) / 2; }
      if (kind === 'brief') {
        const L = clean(out && out.look, LKS.DEFAULT);
        setLook(L, true);
        const b = out && out.brief && typeof out.brief === 'object' ? out.brief : BR.writeBrief(L);
        M.brief = {}; for (const q of BR.LAYERS) if (typeof b[q[0]] === 'string') M.brief[q[0]] = b[q[0]].slice(0, 400);
        M.last = '<p class="note">Claude wrote the brief (see the Brief tab) and the settings are on the stage. Adjust anything, or check it against your picture.</p>';
      } else {
        const ch = out && out.changes && typeof out.changes === 'object' ? out.changes : {};
        M.pendingChanges = ch;
        const notes = Array.isArray(out && out.notes) ? out.notes.filter((q) => typeof q === 'string').slice(0, 8) : [];
        M.last = '<h3>Claude suggests</h3><ul class="notes">' + (notes.length ? notes.map((q) => '<li>' + esc(q) + '</li>').join('') : '<li>No changes needed.</li>') + '</ul>' +
          (Object.keys(ch).length ? '<div class="row"><button type="button" class="main" data-a="applyChanges">Apply these changes</button><button type="button" data-a="dropChanges">Ignore</button></div>' : '');
      }
    } catch (e) {
      const code = e && e.code;
      M.last = '<p class="note">' + esc(code === 'not_granted' ? 'Claude was not allowed for this page. Everything else still works.'
        : code === 'rate_limited' ? 'Claude is busy or your plan\'s limit is reached. Try again in a while.'
        : code === 'invalid_json' ? 'Claude\'s answer could not be read. Try again, perhaps with a shorter description.'
        : code === 'images_unavailable' ? 'Pictures cannot be sent from here.'
        : 'That did not work (' + (code || 'error') + ').') + '</p>';
      if (code === 'not_granted') M.sample = null;
    }
    M.busy = false; render();
  }

  // ---- the library
  function libraryTab() {
    const names = gb.kit.savedLooks(), L = M.look;
    const h = ['<label class="f" for="mk-name">Name</label><input type="text" id="mk-name" value="' + esc(L.name) + '">',
      '<div class="row"><button type="button" class="main" data-a="save">Save on this device</button><button type="button" data-a="file">Save file</button><label class="note">Open a file <input type="file" id="mk-open" accept=".json,.greybox-look,application/json"></label></div>'];
    h.push('<h3>Saved here</h3>' + (names.length ? names.map((n) => '<div class="lib"><span>' + esc(n) + '</span><span><button type="button" data-a="load" data-n="' + esc(n) + '">Load</button> <button type="button" data-a="del" data-n="' + esc(n) + '">Delete</button></span></div>').join('') : '<p class="note">Nothing saved yet.</p>'));
    h.push('<h3>Use it in a game</h3><p class="note">Copy this into the game file\'s <b>cast</b> (as a design) or <b>hero</b>. Every greybox game puts the look on.</p>' +
      '<textarea id="mk-design" rows="5" readonly>' + esc(JSON.stringify(gb.kit.lookDesign(L))) + '</textarea><div class="row"><button type="button" data-a="copyDesign">Copy</button></div>');
    return h.join('');
  }
  async function saveFile() {
    const text = gb.kit.lookFile(M.look), name = (M.look.name || 'character').replace(/[^a-z0-9-_ ]/gi, '').trim().replace(/\s+/g, '-').toLowerCase() + '.greybox-look.json';
    if (M.downloads) { try { await M.downloads.save({ filename: name, data: text }); return; } catch (err) { if (err && err.code === 'cancelled') return; } }
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
    catch (err) { gb.ui.toast('Could not save a file here: use Copy'); }
  }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); gb.ui.toast('Copied'); }
    catch (err) { const t = body.querySelector('#mk-design'); if (t) { t.focus(); t.select(); } gb.ui.toast('Select and copy it'); }
  }

  gb.ui.tap(nav, (e) => { const el = e.target.closest('[data-tab]'); if (el) { M.tab = el.dataset.tab; if (M.tab === 'claude') connect(); render(); } });
  gb.ui.tap(body, (e) => {
    const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
    const a = el.dataset.a;
    if (a === 'build') { const L = gb.kit.readBrief(M.brief); setLook(L, true); gb.ui.toast('Built ' + L.name); }
    if (a === 'fromLook') { M.brief = gb.kit.writeBrief(M.look); render(); }
    if (a === 'example') { M.brief = {}; for (const q of BR.LAYERS) M.brief[q[0]] = q[2]; render(); }
    if (a.startsWith('ask:')) { const kind = a.slice(4), E = estimate(kind); if (M.skipSmall && (E.free || E.high < 0.01)) return send(kind); M.asking = kind; render(); }
    if (a.startsWith('send:')) return send(a.slice(5));
    if (a === 'cancel') { M.asking = null; render(); }
    if (a === 'applyChanges') { setLook(clean(M.pendingChanges, M.look), true); M.pendingChanges = null; M.last = '<p class="note">Applied. Check again, or keep adjusting.</p>'; render(); }
    if (a === 'dropChanges') { M.pendingChanges = null; M.last = null; render(); }
    if (a === 'save') { const n = gb.kit.saveLook(M.look); gb.ui.toast(n ? 'Saved ' + n : 'Could not save on this device'); render(); }
    if (a === 'load') { const L = gb.kit.loadLook(el.dataset.n); if (L) { setLook(L, true); M.brief = gb.kit.writeBrief(L); render(); } }
    if (a === 'del') { gb.kit.deleteLook(el.dataset.n); render(); }
    if (a === 'file') saveFile();
    if (a === 'copyDesign') copy(JSON.stringify(gb.kit.lookDesign(M.look)));
  });

  // ---- start: the character on the stage, and Claude if this page can reach it
  gb.on('started', () => {
    setLook(M.look, true); M.brief = gb.kit.writeBrief(M.look);
    render(); renderView();
    connect();
  });
  function connect() {   // Claude and file saving, where this page is a published artifact
    const C = window.claude;
    if (M.connected || !C || !C.use) return;
    M.connected = true;
    C.use('sample').then(async (q) => { M.sample = q; if (q) { const lim = await q.limits().catch(() => null); M.images = !!(lim && lim.images); } if (M.tab === 'claude') render(); });
    C.use('downloads').then((d) => { M.downloads = d; });
  }
  return { M, clean, estimate,
    kit: {
      makerLook: () => JSON.parse(JSON.stringify(M.look)), makerSet: (L) => { setLook(clean(L, LKS.DEFAULT), true); M.brief = gb.kit.writeBrief(M.look); render(); },
      makerTab: (t) => { M.tab = t; if (t === 'claude') connect(); render(); return M.tab; }, makerEstimate: (kind, tier) => { if (tier) M.tier = tier; return estimate(kind || 'brief'); },
      makerPose: (p) => { M.pose = p; renderView(); }
    } };
});
