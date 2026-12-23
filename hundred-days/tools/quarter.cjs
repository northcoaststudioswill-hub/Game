// Checks the Low Water (src/game/quarter) without a person: opens the bridge through its scenes, meets everyone, works
// the lock, the lift, the soup round and the tide engine, saves and loads, and reads the endings. It drives the page's
// clock by hand (as tools/player.cjs does), so a minute of play takes a second or two. It calls the game's own
// functions and stands the courier where she has to be: whether one can *walk* it is tools/player.cjs's business.
//   node tools/quarter.cjs [heart|low] [-v]
const { chromium } = require('playwright'), path = require('path');
const to = process.argv.includes('low') ? 'low' : 'heart', verbose = process.argv.includes('-v');
const clock = () => {
  const real = { now: performance.now.bind(performance), st: setTimeout.bind(window), raf: requestAnimationFrame.bind(window) }, V = (window.__v = { on: false, t: 0, n: 1e9, timers: [], rafs: [] });
  performance.now = () => (V.on ? V.t : real.now());
  window.setTimeout = (fn, ms, ...a) => { if (!V.on) return real.st(fn, ms, ...a); V.timers.push({ id: ++V.n, at: V.t + (ms || 0), fn, a }); return V.n; };
  window.requestAnimationFrame = (fn) => { if (!V.on) return real.raf(fn); V.rafs.push(fn); return 0; };
  V.start = () => { V.t = real.now(); V.on = true; };
  V.run = (s, dt = 1 / 20) => { for (let i = 0; i < s / dt; i++) { V.t += dt * 1000; for (let d; (d = V.timers.filter((x) => x.at <= V.t).sort((a, b) => a.at - b.at)[0]);) { V.timers.splice(V.timers.indexOf(d), 1); d.fn(...d.a); } for (const f of V.rafs.splice(0)) f(V.t); } };
};
const inPage = (to) => {
  const { G, THREE, BEATS } = window.__api, C = G.campaign, V = window.__v, W = G.world, Q = W.quarter, L = (window.__L = []), bad = [], P = G.player; G.renderer.render = () => {};
  const ok = (what, cond, more = '') => { L.push(`${cond ? 'ok  ' : 'FAIL'} ${what} ${more}`); if (!cond) bad.push(what); }, btn = () => [...document.querySelectorAll('#dlgOpts button')], label = (b) => b.textContent.replace(/^\d+\s*/, '');
  const stand = (p, off = 1) => { P.body.pos.set(p.x, 0, p.z); const v = P.body.pos; v.z += off; W.resolve(v, 0.3); V.run(0.3); };
  const read = (like = []) => { let n = 0; while (G.dialog && (C.run || G.dialog.panel) && n++ < 60) { const b = btn(); if (!b.length) break; (b.find((x) => like.some((r) => r.test(label(x)))) || b[0]).click(); } if (G.dialog) G.closeDialog(); V.run(0.3); };
  const say = (c, re, like) => { if (P.state !== 'free') V.run(3); stand(c.pos); window.__api.openChat(c); const b = btn().find((x) => re.test(label(x))); if (!b) { const all = btn().map(label).join(' | '); G.closeDialog(); return all; } b.click(); if (like) { const d = btn().find((x) => like.test(label(x))); d?.click(); } if (C.run) read(like ? [like] : []); else if (G.dialog) G.closeDialog(); V.run(0.4); return true; };
  const beat = (id, like = []) => {
    const b = BEATS.find((x) => x.id === id); if (!C.open(b)) { ok(`beat ${id}`, false, 'not open'); return; } if (b.hours && G.hour < b.hours[0]) G.hour = b.hours[0] + 0.2; const k = C.whoKey(b);
    if (k) { const c = C.c(k); if (!c) { ok(`beat ${id}`, false, `no ${k}`); return; } c.placeForHour(G.hour); V.run(0.3); const lab = typeof b.label === 'function' ? b.label(C.S, C) : b.label; stand(c.pos); const near = c.pos.distanceTo(P.pos); window.__api.openChat(c); const o = btn().find((x) => label(x) === lab); if (!o) { ok(`beat ${id}`, false, btn().map(label).join(' | ')); G.closeDialog(); return; } o.click(); read(like); ok(`beat ${id}`, !!C.S.done[id], `${c.name} at (${(-c.pos.x).toFixed(1)}, ${c.pos.z.toFixed(1)}), ${near.toFixed(1)} m`); }
    else { stand(C.spot(b.place).pos, 0.2); const it = window.__api.findInteractable(); if (it?.label !== b.label) { ok(`beat ${id}`, false, 'prompt: ' + it?.label); return; } it.act(); read(like); ok(`beat ${id}`, !!C.S.done[id]); }
  };
  const press = (re, max = 9) => { V.run(0.2); const it = window.__api.findInteractable(), all = [it, ...(G.others || [])].filter(Boolean), x = all.find((q) => re.test(q.label)); if (!x) return all.map((q) => q.label).join(' | ') || 'nothing'; x.act(); let t = 0; while (P.state !== 'free' && t < max && !G.dialog && !G.action.busy) { V.run(0.2); t += 0.2; } return true; };
  const day = (d, h = 8) => { G.closeDialog(); C.pass(d, 'carry'); G.wake(d); V.run(0.5); read(); G.hour = h; for (const c of G.citizens) c.placeForHour(h); V.run(0.5); if (G.dialog) read(); };
  // ---------------------------------------------------------------- the bridge
  C.muted = false; ok('eighteen until the bridge is down', G.citizens.length === 18); const saveOld = (() => { window.__api.save(); return localStorage.getItem('lhd-district-v1'); })();
  { const v = new THREE.Vector3(-60, 0, 0); W.resolve(v, 0.3); ok('no way across yet', v.x > -46.1, v.x.toFixed(1)); }
  beat('signal'); beat('order', [/Come and turn/]); beat('lower'); V.run(9); ok('the bridge is down', !Q.shut && G.citizens.length === 24, `${G.citizens.length} people, ${P.state}`);
  beat('crossing'); beat('tally', [/short/]); ok('flags', C.S.tally === 'asked' && C.S.bridge === 'down');
  { const v = [0, 0].map(() => 0); for (const c of G.low.people) { c.placeForHour(10); if (Math.abs(c.pos.y - W.floor(c.pos.x, c.pos.z)) > 0.05 && c.awake) v[0]++; } ok('everyone stands on the ground', !v[0]); }
  // ---------------------------------------------------------------- the lock
  const M = C.c('marrow'), S = () => G.low.works.S, LK = G.low.works; ok('asks for the lock', say(M, /work the lock/) === true); const hint = () => G.ui.hud.goals.now || null; ok('and is pointed at it', /lock|gates/.test(hint()?.line || ''), hint()?.line);
  const at = (u, z) => { P.body.pos.set(-u, 0, z); W.resolve(P.body.pos, 0.28); V.run(0.2); }; const T = (u, re) => { at(u, 7.4); const r = press(re); V.run(1); return r; };
  LK.level = 0.3; T(58.9, /upper gates/); ok('gates hold against a load', LK.want.upper === 0); T(61.6, /canal in/); V.run(8); ok('fills', LK.level === 1); T(58.9, /Open the upper/); V.run(12); ok('the barge comes in', !!LK.inChamber); T(65.6, /water out/); ok('water stays while a gate is open', LK.level === 1); T(58.9, /Shut the upper/); V.run(4); T(65.6, /water out/); V.run(8); ok('empties', LK.level === 0); T(68.4, /Open the lower/); V.run(13); ok('the barge is through', S().trips === 1 && LK.lockDone, JSON.stringify({ trips: S().trips })); ok('nothing left to point at', !hint(), hint()?.line);
  // ---------------------------------------------------------------- the lift
  at(85.6, -7.6); press(/Pull the rope/); ok('the lift is broken', S().lift === 1); ok('Dob has rope', say(C.c('dob'), /still a rope/) === true); at(85.6, -7.6); press(/Mend the rope/); V.run(1); ok('mended', S().lift === 2); at(85.6, -7.6); press(/up to Wash Lane/); V.run(1); ok('rides up', Math.abs(P.pos.y - 2.2) < 0.1, `y ${P.pos.y.toFixed(2)} ${P.state}`); press(/down to the Fish/); V.run(1); ok('rides down', Math.abs(P.pos.y + 2.6) < 0.1, `y ${P.pos.y.toFixed(2)}`);
  // ---------------------------------------------------------------- soup
  G.hour = 11; { const r = say(C.c('nettle'), /soup|round/, /tray/); ok('takes the tray', r === true && !!LK.soup.run, r === true ? `${LK.soup.run?.limit} s for four` : r); } if (LK.soup.run) { V.run(0.2); for (let i = 0; i < 4 && hint(); i++) { const d = hint().pos; P.body.pos.set(d.x, 0, d.z); W.resolve(P.body.pos, 0.3); press(/Hand in/); V.run(0.2); } ok('the pointer led round, and is gone', !hint(), hint()?.line); ok('soup handed in', !LK.soup.run && S().soups === 1 && C.S.soup === 'yes'); }
  // ---------------------------------------------------------------- the engine
  ok('Osric owns up', say(C.c('osric'), /really finished/, /go and look/) === true && S().engine === 1); G.hour = LK.nextLow(); V.run(6); for (const u of [80.1, 82.4, 84.6]) { at(u, 17.0); press(/Pull out/); V.run(0.5); } ok('wheel cleared at low water', S().engine === 2, `basin ${Q.levels.basin.toFixed(2)} at ${G.hour.toFixed(1)}`);
  ok('the pin is cast', say(C.c('osric'), /It moved/) === true && S().engine === 3); G.action.enabled = false; at(83, 18.3); { const r = press(/Start the tide/); V.run(4); ok('the engine starts', S().engine === 4, r); } at(77.6, 17.5); { const r = press(/Turn the valve/); const b = btn().find((x) => (to === 'low' ? /Keep it/ : /Send it/).test(label(x))); const was = G.quest.bonus; b?.click(); V.run(4); ok('the valve', C.S.engine === to && Q.engine === to, `bonus ${was} -> ${G.quest.bonus} ${r}`); } G.action.enabled = true;
  // ---------------------------------------------------------------- finds, then the rest of the story
  { let n = 0; for (const f of [...S().at]) { at(f[1], f[2]); if (press(/water’s left/) === true) n++; else L.push(`  can't reach ${f}`); } ok('finds', n === 2, JSON.stringify(S().finds)); }
  window.__api.save(); const s24 = localStorage.getItem('lhd-district-v1'); window.__api.load(true); window.__api.startDay(false); V.run(0.5); ok('loads with the bridge down', G.citizens.length === 24 && !Q.shut && S().trips === 1 && C.c('nettle').trust > 0);
  day(26);
  { at(64, 7.4); const went = []; for (let i = 0; i < 40 && S().trips < 2; i++) { if (G.dialog) read(); const h = hint(); if (!h) { V.run(1); continue; } if (h.line !== went.at(-1)) went.push(h.line); at(-h.pos.x, h.pos.z); if (/filling|emptying|closing|opening|comes|Out she/.test(h.line)) { V.run(1.5); continue; } press(/Open the|Shut the|fill the lock|empty the lock/); V.run(0.6); } ok('up through the lock by the pointer alone', S().trips === 2 && !hint(), went.join(' > ')); } day(30, 12.7); { const b = BEATS.find((x) => x.id === 'council'); C.play(b, C.c('casimir')); G.closeDialog(); beat('council', [/same for everyone/]); } day(50); beat('nineteen'); beat('column', [/eat with/]); ok('the asking', C.S.low === 'asking'); day(60); beat('edge', [/Take my arm/]); beat('saying'); ok('names', C.S.names === 'said');
  { const j = C.c('jory'); j.trust = 5; ok('Jory asks', say(j, /not been to see/, /I will/) === true); }
  day(66); day(80, 18); { const c = C.c('vesna'), b = BEATS.find((x) => x.id === 'night'); c.placeForHour(18); stand(c.pos); window.__api.openChat(c); C.play(b, c); let n = 0, saw = false; while (G.dialog && C.run && n++ < 30) { const x = btn().find((q) => /sit down/.test(label(q))); saw ||= !!x; (x || btn()[0])?.click(); } G.closeDialog(); ok('the Low Water sits down', saw && C.S.night === 'held'); }
  day(90); beat('moving'); day(99); { const e = C.ending(); ok('an ending', e.paras.length > 4, e.id); L.push(...e.paras.map((x) => '   ' + x)); }
  for (const k of ['marrow', 'jory', 'nettle', 'osric', 'mina', 'dob']) { const c = C.c(k); if (!c || c.stopped) { L.push(`  ${k} is gone`); continue; } for (let t = 0; t <= 8; t++) { c.trust = t; stand(c.pos); if (c.state === 'inside') continue; window.__api.openChat(c); for (const b of btn()) if (/^Ask|Tell me|up to\?/.test(label(b))) { b.click(); break; } G.closeDialog(); } }
  // ---------------------------------------------------------------- an old save, and back again
  localStorage.setItem('lhd-district-v1', saveOld); window.__api.load(true); window.__api.startDay(false); V.run(0.5); ok('an older save closes it again', G.citizens.length === 18 && Q.shut); const o = JSON.parse(saveOld); delete o.low; delete o.campaign.S; o.day = 60; o.campaign.upto = 60; localStorage.setItem('lhd-district-v1', JSON.stringify(o)); window.__api.load(true); window.__api.startDay(false); V.run(0.5); ok('a save from before there was a bridge, on day 60', C.open('signal') && G.citizens.length === 18, C.goalText || '');
  return { L, bad };
};
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 480, height: 300 } }), errors = []; await p.addInitScript(clock);
  p.on('pageerror', (e) => errors.push(e.message + '\n' + (e.stack || '').split('\n').slice(1, 5).join('\n'))); p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await p.goto('file://' + path.resolve(__dirname, '..', process.env.PAGE || 'game.html') + '?new&nomenu&day=24&h=9&quality=low'); await p.waitForFunction('window.__done === true', null, { timeout: 120000 });
  await p.evaluate(() => window.__v.start()); await p.waitForTimeout(600);
  try { const r = await p.evaluate(inPage, to); for (const x of r.L) if (verbose || !x.startsWith('ok')) console.log(x); console.log(`${r.L.filter((x) => x.startsWith('ok')).length} ok, ${r.bad.length} failed${r.bad.length ? ': ' + r.bad.join(', ') : ''}`); } catch (e) { for (const x of await p.evaluate(() => window.__L)) console.log(x); console.log('STOPPED ' + e.message.split('\n').slice(0, 6).join('\n')); }
  console.log(errors.length ? 'ERRORS\n' + [...new Set(errors)].slice(0, 6).join('\n') : 'no console errors'); await b.close();
})();
