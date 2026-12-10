/* ECONOMY: money, a pouch of goods, pickups, shops, crafting and loot. On by default; a game tunes it in the game file:

     "economy": {
       "currency": "Coins", "start": 0, "magnet": 2.5,
       "goods":   { "potion": { "label": "Potion", "price": 10, "heal": 40, "color": "#ff5a7a" }, "herb": { "price": 2 } },
       "recipes": [ { "make": "potion", "from": { "herb": 2 }, "n": 1 } ],   ("at": "fire" for food cooked at a campfire)
       "loot":    { "grunt": [ { "what": "coin", "n": [2, 5] }, { "what": "potion", "chance": 0.2 } ] }
     }

   Goods are stackable things in the pouch (materials, potions, gems); items (bat, bow...) are the items kit's weapons
   and tools, and a shop or a pickup can hand those out too. A good with "heal" can be used (kit.useGood) to heal.
   Things:
     { "type": "pickup", "what": "coin" | a good | an item, "at": [x, y, z], "n": 1, "respawn": 0 }   walk over it
     { "type": "shop", "at": [x, y, z], "yaw": 0, "name": "Market", "sells": ["potion", "bat"], "buys": true, "bare": false }
       (bare: no booth is drawn: the shop is another thing's counter, such as a market stall)
     { "type": "workbench", "at": [x, y, z], "yaw": 0 }                                                crafting
   Enemies drop their kind's loot when they die (loot[kind], or the enemy kind's own "loot").
   kit.money(c), kit.earn(n, c), kit.spend(n, c) -> bool, kit.giveGood(name, n, c), kit.goods(c), kit.hasGood(name, n, c),
   kit.takeGood(name, n, c), kit.useGood(name, c), kit.buy(name, c), kit.sell(name, c), kit.craft(name, c),
   kit.canCraft(name, c), kit.recipes(), kit.defineGood(name, def), kit.dropLoot(table | [entries], pos), kit.pickup(what, x, y, z, n),
   kit.openShop(name), kit.openCrafting(). Events: 'money' (c, total, change), 'goods' (c, name, count), 'bought' (c, name),
   'sold' (c, name), 'crafted' (c, name), 'picked' (c, what, n). Money and goods of the players go into the save. */
GB.module('economy', { needs: ['character', 'level', 'render', 'sound', 'ui', 'hero', 'interact'], uses: ['missions', 'items', 'health', 'hud'] }, (gb) => {
  const { scene } = gb.render, { sfx } = gb.sound;
  const CFG = Object.assign({ currency: 'Coins', start: 0, magnet: 2.5, goods: {}, recipes: [], loot: {} }, gb.config.economy || {});
  const GOODS = Object.assign({
    coin: { label: 'Coin', price: 1, color: '#ffd166' },
    gem: { label: 'Gem', price: 25, color: '#5ad1ff' },
    potion: { label: 'Potion', price: 12, heal: 40, color: '#ff5a7a' },
    herb: { label: 'Herb', price: 2, color: '#7fc23b' },
    scrap: { label: 'Scrap', price: 3, color: '#9aa3ab' }
  }, CFG.goods);
  const RECIPES = CFG.recipes.length ? CFG.recipes.slice() : [{ make: 'potion', from: { herb: 2 }, n: 1 }];
  const LOOT = Object.assign({
    grunt: [{ what: 'coin', n: [2, 5] }, { what: 'herb', chance: 0.3 }],
    archer: [{ what: 'coin', n: [3, 6] }, { what: 'scrap', chance: 0.4 }],
    brute: [{ what: 'coin', n: [6, 12] }, { what: 'gem', chance: 0.25 }, { what: 'potion', chance: 0.3 }],
    biter: [{ what: 'coin', n: [1, 3] }]
  }, CFG.loot);
  const label = (name) => (GOODS[name] && GOODS[name].label) || (name.charAt(0).toUpperCase() + name.slice(1));
  const isItem = (name) => !GOODS[name] && gb.items && gb.kit.itemTypes && gb.kit.itemTypes().includes(name);
  const heroOr = (c) => c || gb.hero.hero;

  // ---- the wallet and the pouch; the players' live in the save data so a save keeps them
  function purse(c) {
    if (c.player >= 0 && gb.missions) {
      const D = gb.missions.SAVE.data, E = D.economy || (D.economy = {});
      return E[c.player] || (E[c.player] = { money: CFG.start, goods: {} });
    }
    return c.purse || (c.purse = { money: 0, goods: {} });
  }
  if (!gb.missions) for (const c of gb.character.ALL) if (c.player >= 0) c.purse = { money: CFG.start, goods: {} };
  function showMoney() {
    const h = gb.hero.hero; if (!h || !gb.kit.hudCounter) return;
    if (!gb.config.economy && !purse(h).money && !showMoney.on) return;   // no wallet in the corner until there is money
    showMoney.on = true;
    gb.kit.hudCounter('money', CFG.currency, purse(h).money);
  }
  function earn(c, n) {
    const W = purse(c); W.money = Math.max(0, W.money + n);
    gb.emit('money', c, W.money, n); if (c === gb.hero.hero) showMoney();
    return W.money;
  }
  function spend(c, n) { if (purse(c).money < n) return false; earn(c, -n); return true; }
  function giveGood(c, name, n) {
    if (name === 'coin') return earn(c, n === undefined ? 1 : n);
    const G = purse(c).goods; G[name] = (G[name] || 0) + (n === undefined ? 1 : n);
    if (G[name] <= 0) delete G[name];
    gb.emit('goods', c, name, G[name] || 0);
    return G[name] || 0;
  }
  const count = (c, name) => purse(c).goods[name] || 0;
  function takeGood(c, name, n) { n = n === undefined ? 1 : n; if (count(c, name) < n) return false; giveGood(c, name, -n); return true; }
  function useGood(c, name) {
    const g = GOODS[name]; if (!g || !count(c, name)) return false;
    if (g.heal && gb.health) { const H = gb.health.hp(c); if (H.dead || H.hp >= H.max) return false; takeGood(c, name); gb.health.heal(c, g.heal); sfx('ring', 0.6, c.state.pos); return true; }
    if (g.use) { takeGood(c, name); gb.emit('usedGood', c, name); return true; }
    return false;
  }
  // gain anything: money, a good or an item
  function gain(c, what, n) {
    if (isItem(what)) { for (let i = 0; i < (n || 1); i++) gb.kit.give(what, false, c); }
    else giveGood(c, what, n === undefined ? 1 : n);
    gb.emit('picked', c, what, n || 1);
  }
  // ---- buying, selling, crafting
  const price = (name, sh) => (sh && sh.prices && sh.prices[name] !== undefined ? sh.prices[name] : GOODS[name] ? GOODS[name].price || 1 : (gb.config.economy && gb.config.economy.itemPrices && gb.config.economy.itemPrices[name]) || 20);
  function buy(c, name, sh) {
    const p = price(name, sh);
    if (!spend(c, p)) { if (c.player === 0) gb.ui.toast('Not enough ' + CFG.currency.toLowerCase()); return false; }
    gain(c, name, 1); sfx('ring', 0.7, c.state.pos); gb.emit('bought', c, name);
    return true;
  }
  function sell(c, name, sh) {
    if (!takeGood(c, name)) return false;
    earn(c, Math.max(1, Math.floor(price(name, sh) / 2))); gb.emit('sold', c, name);
    return true;
  }
  const recipe = (name) => RECIPES.find((r) => r.make === name);
  function canCraft(c, name) { const r = recipe(name); return !!r && Object.entries(r.from).every((q) => count(c, q[0]) >= q[1]); }
  function craft(c, name) {
    const r = recipe(name); if (!r || !canCraft(c, name)) return false;
    for (const q of Object.entries(r.from)) takeGood(c, q[0], q[1]);
    gain(c, r.make, r.n || 1); sfx('ring', 0.8, c.state.pos); gb.emit('crafted', c, name);
    if (c.player === 0) gb.ui.toast('Made ' + label(name));
    return true;
  }
  // ---- pickups: a coin spins, a good is a little box in its colour, an item lies as a crate
  const PICKUPS = [], GEO = { coin: new T.CylinderGeometry(0.16, 0.16, 0.04, 16), box: new T.BoxGeometry(0.26, 0.26, 0.26) };
  const MATS = {};
  const mat = (col) => MATS[col] || (MATS[col] = new T.MeshStandardMaterial({ color: new T.Color(col), emissive: new T.Color(col).multiplyScalar(0.25), roughness: 0.35, metalness: 0.2 }));
  function pickup(what, x, y, z, n, opts) {
    opts = opts || {};
    const coin = what === 'coin', g = GOODS[what];
    const m = new T.Mesh(coin ? GEO.coin : GEO.box, mat(coin ? '#ffd166' : g ? g.color || '#d0d4d8' : '#c28a4a'));
    if (coin) m.rotation.x = Math.PI / 2;
    const grp = new T.Group(); grp.add(m); grp.position.set(x, y + 0.5, z);
    grp.traverse((o) => { o.castShadow = true; o.userData.noBatch = true; o.userData.dynamic = true; }); scene.add(grp);
    const p = { what, n: n || 1, g: grp, x, y, z, taken: false, respawn: opts.respawn || 0, t: 0, vel: opts.vel || null, age: 0, magnet: !!opts.vel };
    PICKUPS.push(p);
    return p;
  }
  function dropLoot(table, pos) {
    const list = Array.isArray(table) ? table : typeof table === 'string' ? (LOOT[table] || [{ what: table }]) : [];
    const out = [];
    for (const e of list) {
      if (e.chance !== undefined && Math.random() > e.chance) continue;
      let n = Array.isArray(e.n) ? e.n[0] + Math.floor(Math.random() * (e.n[1] - e.n[0] + 1)) : (e.n || 1);
      if (e.what === 'heart') { if (gb.health && gb.health.heart) gb.health.heart({ at: [pos.x, pos.y, pos.z], amount: e.amount || 20 }); continue; }
      const pieces = e.what === 'coin' ? Math.min(n, 6) : n, each = e.what === 'coin' ? Math.ceil(n / pieces) : 1;
      for (let i = 0; i < pieces; i++, n -= each) {
        const a = Math.random() * Math.PI * 2, s = 1.5 + Math.random() * 1.5;
        out.push(pickup(e.what, pos.x, pos.y, pos.z, Math.min(each, n), { vel: new T.Vector3(Math.cos(a) * s, 4 + Math.random() * 2, Math.sin(a) * s) }));
      }
    }
    return out;
  }
  gb.on('died', (c) => {
    if (!c.enemy || !c.state) return;
    const t = c.enemy.K && c.enemy.K.loot ? c.enemy.K.loot : LOOT[c.enemy.kind];
    if (t) dropLoot(t, c.state.pos);
  });
  gb.phase('react', (dt, t) => {
    const players = gb.character.ALL.filter((c) => c.player >= 0 && !c.off && c.state && !(gb.health && gb.health.hp(c).dead));
    for (const p of PICKUPS) {
      if (p.taken) { if (p.respawn && (p.t += dt) > p.respawn) { p.taken = false; p.t = 0; p.g.visible = true; } continue; }
      p.age += dt;
      if (p.vel) {   // flung out of a fallen enemy: a hop and a bounce to rest
        p.vel.y -= 18 * dt; p.x += p.vel.x * dt; p.z += p.vel.z * dt; p.y += p.vel.y * dt;
        const gy = gb.level.groundAt(p.x, p.z, p.y + 0.5, 0, 1).y;
        if (p.y < gy) { p.y = gy; if (p.vel.y < -2) { p.vel.y *= -0.35; p.vel.x *= 0.5; p.vel.z *= 0.5; } else p.vel = null; }
      }
      p.g.position.set(p.x, p.y + 0.5 + (p.vel ? 0 : 0.08 * Math.sin(t * 3 + p.x)), p.z); p.g.rotation.y = t * 2.5;
      if (p.age < 0.4) continue;
      for (const c of players) {
        const b = c.riding ? c.riding.creature : c.state, d = Math.hypot(b.pos.x - p.x, b.pos.z - p.z);
        if (p.magnet && CFG.magnet && d < CFG.magnet && d > 0.3 && Math.abs(b.pos.y - p.y) < 2) { const k = Math.min(1, dt * 8 / d); p.x += (b.pos.x - p.x) * k; p.z += (b.pos.z - p.z) * k; p.y += (b.pos.y - p.y) * k; }
        if (d < 0.8 && Math.abs(b.pos.y - p.y) < 1.6) {
          gain(c, p.what, p.n); p.taken = true; p.g.visible = false;
          sfx('ring', p.what === 'coin' ? 0.5 : 0.8, b.pos);
          if (c.player === 0 && p.what !== 'coin') gb.ui.toast('+' + (p.n > 1 ? p.n + ' ' : '') + label(p.what));
          break;
        }
      }
    }
    for (let i = PICKUPS.length - 1; i >= 0; i--) { const p = PICKUPS[i]; if (p.taken && !p.respawn && !p.thing) { gb.render.dispose(p.g); PICKUPS.splice(i, 1); } }
  });
  // ---- shops and workbenches: a booth to walk up to; interact opens its sheet
  const SHOPS = [], wood = new T.MeshStandardMaterial({ color: 0x9a7048, roughness: 0.8 });
  // a shop with "hours": [8, 20] keeps them when the day and night kit runs the clock
  const closed = (S) => { const h = S.spec.hours, now = gb.kit.hour ? gb.kit.hour() : null; if (!h || now === null) return false; return h[0] < h[1] ? now < h[0] || now >= h[1] : now < h[0] && now >= h[1]; };
  function booth(s, top) {
    const [x, y, z] = s.at || [0, 0, 0], g = new T.Group();
    const bare = !!s.bare;   // a shop that is something else's counter (a market stall): no booth of its own
    if (!bare) { const desk = new T.Mesh(new T.BoxGeometry(2, 1, 0.8), wood); desk.position.y = 0.5; g.add(desk); }
    if (bare) { /* nothing to draw */ } else if (top) {
      const awn = new T.Mesh(new T.BoxGeometry(2.2, 0.1, 1.2), new T.MeshStandardMaterial({ color: new T.Color(s.color || '#e2603b'), roughness: 0.7 })); awn.position.set(0, 2.3, -0.1); g.add(awn);
      for (const sx of [-1, 1]) { const post = new T.Mesh(new T.BoxGeometry(0.08, 2.3, 0.08), wood); post.position.set(sx * 0.95, 1.15, -0.3); g.add(post); }
    } else { const vice = new T.Mesh(new T.BoxGeometry(0.3, 0.25, 0.3), mat('#5d646c')); vice.position.set(0.6, 1.12, 0); g.add(vice); }
    g.position.set(x, y, z); g.rotation.y = s.yaw || 0;
    g.traverse((o) => { o.castShadow = o.receiveShadow = true; }); scene.add(g);
    const fx = Math.sin(s.yaw || 0), fz = Math.cos(s.yaw || 0), hw = Math.abs(fz) * 1 + Math.abs(fx) * 0.4, hd = Math.abs(fx) * 1 + Math.abs(fz) * 0.4;
    const solid = { x0: x - hw, x1: x + hw, z0: z - hd, z1: z + hd, y0: y, y1: y + 1, ramp: null, climb: false };
    if (!bare) gb.level.solids.push(solid);
    const S = { spec: s, g, solid, name: s.name || (top ? 'Shop' : 'Workbench'), sells: s.sells || Object.keys(GOODS).filter((k) => k !== 'coin'), buys: s.buys !== false, prices: s.prices, craft: !top };
    S.it = gb.interact.add({ name: S.name, pos: () => ({ x: x + fx * 0.9, y: y + 0.9, z: z + fz * 0.9 }), radius: 1.8, facing: false, prompt: () => (closed(S) ? S.name + ': closed (opens ' + S.spec.hours[0] + ':00)' : top ? 'Shop: ' + S.name : 'Craft'), use: (c) => { if (c.player !== 0) return; if (closed(S)) gb.ui.toast('Closed. Opens at ' + S.spec.hours[0] + ':00'); else open(S); } });
    SHOPS.push(S);
    return S;
  }
  const sheet = gb.ui.sheet('shopSheet', 'Shop', () => render());
  let cur = null;
  function open(S) { cur = S; sheet.el.querySelector('h1').textContent = S.craft ? 'Crafting' : S.name; sheet.open(); }
  const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function render() {
    const h = gb.hero.hero, W = purse(h), out = [];
    out.push('<p class="note">' + esc(CFG.currency) + ': <b>' + W.money + '</b>' + Object.entries(W.goods).map((q) => ' · ' + esc(label(q[0])) + ' ' + q[1]).join('') + '</p>');
    if (cur && !cur.craft) {
      out.push('<div class="row">' + cur.sells.map((n) => '<button type="button" data-a="buy" data-n="' + esc(n) + '"' + (W.money < price(n, cur) ? ' disabled' : '') + '>' + esc(label(n)) + ' · ' + price(n, cur) + '</button>').join('') + '</div>');
      const own = Object.keys(W.goods).filter((n) => GOODS[n]);
      if (cur.buys && own.length) out.push('<p class="note">Sell</p><div class="row">' + own.map((n) => '<button type="button" data-a="sell" data-n="' + esc(n) + '">' + esc(label(n)) + ' · ' + Math.max(1, Math.floor(price(n, cur) / 2)) + '</button>').join('') + '</div>');
    } else {
      out.push('<div class="row">' + RECIPES.filter((r) => !r.at || r.at === 'bench').map((r) => '<button type="button" data-a="craft" data-n="' + esc(r.make) + '"' + (canCraft(h, r.make) ? '' : ' disabled') + '>' + esc(label(r.make)) + ' ← ' + Object.entries(r.from).map((q) => q[1] + ' ' + esc(label(q[0]))).join(' + ') + '</button>').join('') + '</div>');
    }
    const usable = Object.keys(W.goods).filter((n) => GOODS[n] && (GOODS[n].heal || GOODS[n].use));
    if (usable.length) out.push('<p class="note">Use</p><div class="row">' + usable.map((n) => '<button type="button" data-a="use" data-n="' + esc(n) + '">' + esc(label(n)) + '</button>').join('') + '</div>');
    sheet.body.innerHTML = out.join('');
  }
  gb.ui.tap(sheet.body, (e) => {
    const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
    const h = gb.hero.hero, a = el.dataset.a, n = el.dataset.n;
    if (a === 'buy') buy(h, n, cur); if (a === 'sell') sell(h, n, cur); if (a === 'craft') craft(h, n); if (a === 'use') useGood(h, n);
    render();
  });
  const removeBooth = (S) => { gb.interact.remove(S.it); const k = gb.level.solids.indexOf(S.solid); if (k >= 0) gb.level.solids.splice(k, 1); const i = SHOPS.indexOf(S); if (i >= 0) SHOPS.splice(i, 1); gb.render.dispose(S.g); };
  gb.thing('pickup', { label: 'Pickup', fields: { what: ['coin', ...Object.keys(GOODS).filter((k) => k !== 'coin')] }, place: (s) => { const [x, y, z] = s.at || [0, 0, 0]; const p = pickup(s.what || 'coin', x, y, z, s.n, { respawn: s.respawn }); p.thing = true; return p; },
    remove: (p) => { const i = PICKUPS.indexOf(p); if (i >= 0) PICKUPS.splice(i, 1); gb.render.dispose(p.g); } });
  gb.thing('shop', { label: 'Shop', place: (s) => booth(s, true), remove: removeBooth });
  gb.thing('workbench', { label: 'Workbench', place: (s) => booth(s, false), remove: removeBooth });
  gb.on('load', () => showMoney());
  gb.phase('ui', () => { if (!showMoney.done && gb.hero.hero) { showMoney.done = true; showMoney(); } });
  return { GOODS, RECIPES, LOOT, PICKUPS, SHOPS, purse, earn, spend, gain, dropLoot,
    kit: {
      money: (c) => purse(heroOr(c)).money, earn: (n, c) => earn(heroOr(c), n), spend: (n, c) => spend(heroOr(c), n),
      giveGood: (name, n, c) => giveGood(heroOr(c), name, n), goods: (c) => Object.assign({}, purse(heroOr(c)).goods),
      hasGood: (name, n, c) => count(heroOr(c), name) >= (n === undefined ? 1 : n), takeGood: (name, n, c) => takeGood(heroOr(c), name, n),
      useGood: (name, c) => useGood(heroOr(c), name), buy: (name, c) => buy(heroOr(c), name, cur), sell: (name, c) => sell(heroOr(c), name, cur),
      craft: (name, c) => craft(heroOr(c), name), canCraft: (name, c) => canCraft(heroOr(c), name), recipes: () => RECIPES.map((r) => Object.assign({}, r)),
      addRecipe: (r) => { RECIPES.push(r); return r; }, defineGood: (name, def) => (GOODS[name] = Object.assign({ label: label(name), price: 1 }, def)),
      lootTable: (kind, list) => { LOOT[kind] = list; }, dropLoot: (table, pos) => dropLoot(table, pos || heroOr().state.pos).length,
      pickup: (what, x, y, z, n) => { const p = pickup(what, x, y, z, n); p.thing = true; return p; }, pickups: () => PICKUPS.filter((p) => !p.taken).map((p) => ({ what: p.what, n: p.n, at: [p.x, p.y, p.z] })),
      openShop: (name) => { const S = SHOPS.find((q) => !q.craft && (!name || q.name === name)); if (S) open(S); return !!S; },
      openCrafting: () => { open(SHOPS.find((q) => q.craft) || { craft: true, name: 'Crafting' }); }, closeShop: () => sheet.close()
    } };
});
