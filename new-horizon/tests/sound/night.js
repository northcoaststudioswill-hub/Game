// A scripted night for tuning the sound by numbers (nobody can listen in CI):  node tests/sound/night.js [low]
// Walks the engine through ambient, engine deck, surge, panicking crowd, a ticking bomb, blasts near and far, a fire,
// the boat deck, the family chord, underwater, low breath, mute and the plunge, printing level, spectrum, layer gains
// and node counts for each. 'low' runs the phone tier. Takes about five minutes.
const { open, wait, chromium } = require('./meter.js');
(async () => {
  const lowTier = process.argv[2] === 'low';
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const p = await open(browser, 'flood-test.html', { 'nh.testBombs': '3', 'nh.testAudio': lowTier ? 'low' : 'full' });
  console.log('before click: contexts', await p.evaluate(() => window.__acs), 'nodes', await p.evaluate(() => window.__nodes));
  await p.click('#startBtn'); await wait(p, 800); await p.evaluate(() => window.__meterOn());
  await p.evaluate(() => { window.__keep = 0.9; setInterval(() => { const G = window.__G(); if (G && window.__keep) G.breath = Math.max(G.breath, window.__keep); }, 100); });
  const T0 = Date.now(); let worstPeak = 0, overs = 0, maxLive = 0, maxVoices = 0;
  const tp = (x, z, dk) => p.evaluate(([x, z, dk]) => { const G = window.__G(), D = window.__DECKS, E = G.ezra; if (E.deck !== dk) { E.m.root.parent.remove(E.m.root); E.deck = dk; D[dk].group.add(E.m.root); window.__api.showDeck(dk); } E.x = x; E.z = z; G.trail.length = 0; G.pleaT = 999; G.vault = null; }, [x, z, dk]);
  const W = async (label, secs, keep) => { if (!keep) await p.evaluate(() => window.__win()); await wait(p, secs * 1000);
    const r = await p.evaluate(async () => { const w = await window.__win(), s = window.__spec(), G = window.__G(), S = window.__nhAudio.state() || {}; return Object.assign(w, { hi: s.hi, lo: s.lo, t: G.t, dk: G.ezra.deck, nodes: window.__nodes, live: window.__live, st: Object.assign({}, NH_AUDIO.stats), lv: NH_AUDIO.levels(), S: { eng: S.eng, alarm: S.alarm, bell: !!S.bell, k: S.k, src: (S.src || []).map((q) => q.t + ':' + q.d.toFixed(0) + 'm/' + q.dz), n: S.crowd && +S.crowd.n.toFixed(2), fear: S.crowd && +S.crowd.fear.toFixed(2), under: S.under, breath: S.breath, list: S.list } }); });
    worstPeak = Math.max(worstPeak, r.peak); overs += r.over; maxLive = Math.max(maxLive, r.live); maxVoices = Math.max(maxVoices, r.st.voices);
    console.log(('[' + ((Date.now() - T0) / 1000).toFixed(0) + 's] ' + label).padEnd(26), 'peak', r.peak.toFixed(3), 'rms', r.rms.toFixed(4), 'over', r.over, 'gaps', r.gaps, 'hi/lo', (r.hi / (r.lo || 1e-12)).toExponential(1), '| t', r.t.toFixed(0), r.dk, 'nodes', r.nodes, 'live', r.live, 'voices', r.st.voices, 'shots', r.st.shots, 'drop', r.st.dropped);
    console.log('      ', JSON.stringify(r.lv), JSON.stringify(r.S)); return r; };
  const res = {};
  res.amb = await W('wake up', 8);
  await p.evaluate(() => { window.__G().t = 230; }); res.amb2 = await W('t=230 ambient', 12);
  await tp(40, 10, 'E'); res.eng = await W('engine deck E', 8);
  await tp(40, 10, 'C'); await p.evaluate(() => window.__api.surge(1)); res.surge = await W('surge on C', 8);
  await p.evaluate(() => { const G = window.__G(), D = window.__DECKS, E = G.ezra; let n = 0; G.ents.forEach((e) => { if (e === E || e.family || e.state === 'escaped' || e.state === 'lost' || n >= 14) return; e.m.root.parent.remove(e.m.root); e.deck = E.deck; D[E.deck].group.add(e.m.root); e.x = E.x + 3 + (n % 5) * 1.2; e.z = Math.max(2, Math.min(18, E.z - 3 + Math.floor(n / 5) * 2)); e.state = 'panic'; e.trail && (e.trail.length = 0); n++; }); window.__api.crowdReact(); });
  res.crowd = await W('panicking crowd', 10);
  const bs = await p.evaluate(() => window.__api.BOMBS().map((q) => [q.dk, q.x, q.z]));
  await p.evaluate(() => { window.__G().t = 320; }); await tp(bs[0][1] - 7, bs[0][2], bs[0][0]); await W('near a ticking bomb', 6);
  await p.evaluate(() => window.__win()); await p.evaluate(() => window.__api.blow(0)); res.blast = await W('BLAST on this deck', 1.2, true); await W('blast tail', 8);
  await p.evaluate(() => { const E = window.__G().ezra, i = window.__api.BOMBS().findIndex((q) => !q.gone && q.dk !== E.deck); window.__bi = i; });
  await p.evaluate(() => window.__win()); await p.evaluate(() => { if (window.__bi >= 0) window.__api.blow(window.__bi); }); res.far = await W('blast on another deck', 2, true); await W('after', 6);
  const fr = await p.evaluate(() => { const F = window.__nhAudio.fires()[0]; return F ? [F.dk, F.x, F.z] : null; });
  if (fr) { await tp(fr[1] + 3, fr[2], fr[0]); res.fire = await W('3 m from a fire', 6); } else console.log('   (no fire this run)');
  await p.evaluate(() => { window.__G().t = 400; }); await tp(30, 10, 'A'); res.top = await W('boat deck, late', 14);
  await p.evaluate(() => window.__nhAudio.moment('family')); res.fam = await W('family found', 12);
  // underwater
  await tp(40, 10, 'C'); await wait(p, 1500); const dry = []; for (let i = 0; i < 12; i++) { await wait(p, 250); dry.push(await p.evaluate(() => window.__spec())); }
  await p.evaluate(() => { const G = window.__G(), D = window.__DECKS, E = G.ezra; E.m.root.parent.remove(E.m.root); E.deck = 'E'; D.E.group.add(E.m.root); window.__api.showDeck('E'); E.x = 80; E.z = 10; G.trail.length = 0; });
  await wait(p, 2500); const wet = []; for (let i = 0; i < 12; i++) { await wait(p, 250); wet.push(await p.evaluate(() => window.__spec())); }
  const avg = (a, k) => a.reduce((s, x) => s + x[k], 0) / a.length; res.under = await W('underwater', 3);
  console.log('   dry hi', avg(dry, 'hi').toExponential(2), 'under hi', avg(wet, 'hi').toExponential(2), '=> highs fall x', (avg(dry, 'hi') / avg(wet, 'hi')).toFixed(1), '| lows', avg(dry, 'lo').toExponential(2), '->', avg(wet, 'lo').toExponential(2));
  await p.evaluate(() => { window.__keep = 0; window.__br = setInterval(() => { const G = window.__G(); G.breath = 0.25; }, 100); }); res.heart = await W('breath running out', 4);
  await p.evaluate(() => { clearInterval(window.__br); window.__G().breath = 1; window.__keep = 0.9; }); await tp(40, 10, 'B');
  await W('back in air', 4);
  await p.click('#mute'); await wait(p, 1200); res.mute = await W('MUTED', 4); await p.click('#mute');
  for (let i = 0; i < 2; i++) await W('idle ' + i, 12);
  await p.evaluate(() => { window.__G().t = 470; }); res.plunge = await W('the plunge', 12);
  console.log('\nSUMMARY worst peak', worstPeak.toFixed(3), 'samples at full scale', overs, 'max live sources', maxLive, 'max engine voices', maxVoices, 'transient near', res.blast.peak.toFixed(2), 'vs ambient', res.amb2.peak.toFixed(2), 'muted peak', res.mute.peak);
  console.log('errors:', JSON.stringify(p.errs.filter((e) => !/GL Driver|ReadPixels/.test(e)).slice(0, 8)));
  await browser.close();
})();
