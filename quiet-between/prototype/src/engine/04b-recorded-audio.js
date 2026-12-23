// ================================================================ RECORDED AUDIO: Tender's voice, and real sounds over the synthesized ones
// The files live in assets/audio with an index.json that tools/audio/make.cjs writes. Nothing here is required: with no
// index, or before a file has arrived, the game sounds the way it always did.
//   voice   a caption that's Tender's (her thoughts, or TENDER speaking) looks itself up by its exact text. New recordings
//           for any chapter only have to be in the index; no code changes
//   sounds  REC.sfx('name') plays one of that sound's takes, a little different every time, and says whether it could
// Files are fetched small and unpacked only when they're about to be used: unpacked sound is what fills a phone's memory
const REC = window.QB_REC = (() => {
  const proto = !!document.querySelector('script[src="game.js"]'), im = document.querySelector('script[type="importmap"]'), single = !proto && !!im && im.textContent.includes('data:text/javascript'), /* the one-file edition carries no recordings */ base = (proto ? 'assets/' : './') + 'audio/';
  let idx = null, cur = null, vbus = null, helm = null; const raw = new Map(), buf = new Map(), keep = [], beds = {};
  const key = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
  const ready = single ? Promise.resolve(null) : fetch(base + 'index.json').then(r => r.ok ? r.json() : null).then(j => (idx = j)).catch(() => null);
  const load = f => { if (!raw.has(f)) raw.set(f, fetch(base + f).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null)); return raw.get(f); };
  // the web build packs neighbouring recordings into one file (web/vite.config.js): index.at says which, from which byte, how many
  const get = f => { const at = idx && idx.at && idx.at[f]; return at ? load(at[0]).then(a => a && a.slice(at[1], at[1] + at[2])) : load(f); };
  // voices are let go again after a dozen newer ones; sounds stay
  const open = (f, stay) => { if (buf.has(f)) return buf.get(f); const p = get(f).then(a => a && AC ? new Promise(ok => AC.decodeAudioData(a.slice(0), b => { p.b = b; ok(b); }, () => ok(null))) : (buf.delete(f), null)); buf.set(f, p); if (!stay) { keep.push(f); if (keep.length > 12) buf.delete(keep.shift()); } return p; };
  const vol = () => typeof SET !== 'undefined' && SET.voice !== undefined ? SET.voice : 1;
  const bus = () => { if (vbus || !AC || !AU.master) return vbus; vbus = AC.createGain(); vbus.connect(AU.master); helm = AC.createBiquadFilter(); helm.type = 'peaking'; helm.frequency.value = 1500; helm.gain.value = 5; helm.Q.value = .8; const hp = AC.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 260; helm.connect(hp).connect(vbus); return vbus; }; // spoken aloud she's inside a helmet; her thoughts aren't
  const line = (who, text) => idx && idx.voice && (who === '' || who === 'TENDER' || who === 'TENDER~') ? idx.voice[key(text)] : null;
  // a caption made up on the spot (who she got out, by name) can be said in pieces, if every piece has been recorded
  const pieces = (who, text) => { const a = text.replace(/([.:]) /g, '$1|').split('|'); return a.length > 1 && a.every(t => line(who, t)) ? a : null; }, GAP = .16, span = (who, a) => a.reduce((n, t) => n + line(who, t)[1] + GAP, 0);
  const R_ = { ready, key, talking: 0, get on() { return !!idx; }, has: t => !!(line('', t) || pieces('', t)), dur: t => { const v = line('', t), a = !v && pieces('', t); return v ? v[1] : a ? span('', a) : 0; },
    prep(who, text) { const v = line(who, text); for (const f of v ? [v[0]] : (idx && pieces(who, text) || []).map(t => line(who, t)[0])) AC ? open(f) : get(f); },
    // starts a line; answers how long it runs, so the caption can stay up for it. Late by more than half a second, it's let go
    speak(who, text) { const v = line(who, text); if (!v && idx && vol() > 0) { const a = pieces(who, text); if (a) return R_.chain(who, a); } if (!v || vol() <= 0) return 0; R_.hush(.08); if (!AC || !bus()) return 0; const me = cur = { s: null, g: null, t0: performance.now() };
      open(v[0]).then(b => { if (!b || cur !== me || performance.now() - me.t0 > 600) return; const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; g.gain.value = 1; s.connect(g).connect(who ? helm : vbus); s.start(); me.s = s; me.g = g; R_.talking = 1; s.onended = () => { if (cur === me) { cur = null; R_.talking = 0; } }; }); return v[1]; },
    chain(who, a) { R_.hush(.08); if (!AC || !bus()) return 0; const me = cur = { s: null, g: null, t0: performance.now() }; Promise.all(a.map(t => open(line(who, t)[0]))).then(B => { if (B.some(b => !b) || cur !== me || performance.now() - me.t0 > 900) return; const g = me.g = AC.createGain(); g.connect(who ? helm : vbus); R_.talking = 1; const S = []; let t = AC.currentTime + .02; for (const b of B) { const s = AC.createBufferSource(); s.buffer = b; s.connect(g); s.start(t); t += b.duration + GAP; S.push(s); }
        me.s = { stop: w => S.forEach(s => { try { s.stop(w); } catch (e) { } }) }; S[S.length - 1].onended = () => { if (cur === me) { cur = null; R_.talking = 0; } }; }); return span(who, a); },
    hush(f = .15) { const c = cur; cur = null; R_.talking = 0; if (c && c.s && AC) { const t = AC.currentTime; try { c.g.gain.setTargetAtTime(0, t, f / 3); c.s.stop(t + f + .05); } catch (e) { } } },
    // a grunt or a breath: never over a line
    effort(k, v = .8) { if (cur || !idx || !idx.effort || !idx.effort[k] || vol() <= 0 || !AC || !bus()) return false; const L_ = idx.effort[k], f = L_[(Math.random() * L_.length) | 0]; if (f === R_.lastE && L_.length > 1) return R_.effort2(k, v, f); R_.lastE = f; return R_.shot(f, v * vol(), rnd(.97, 1.04), helm); },
    effort2(k, v, not) { const L_ = idx.effort[k].filter(x => x !== not), f = L_[(Math.random() * L_.length) | 0]; R_.lastE = f; return R_.shot(f, v * vol(), rnd(.97, 1.04), helm); },
    shot(f, v, rate, to) { const p = buf.get(f); if (!p || !p.b) { open(f, true); return false; } const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = p.b; s.playbackRate.value = rate; g.gain.value = v; s.connect(g).connect(to || AU.sfx); s.start(); R_.last = { s, g }; return true; },
    loadSfx(want) { /* want(name): which of them this level uses */ return ready.then(() => idx && AC ? Promise.all(Object.keys(idx.sfx || {}).filter(want || (() => true)).flatMap(n => (idx.sfx[n] || { f: [] }).f.map(f => open(f, true)))) : null).then(() => { if (idx && idx.effort && AC) for (const k in idx.effort) for (const f of idx.effort[k]) open(f, true); }); },
    sfx(n, v = 1, rate = 1) { const e = idx && idx.sfx && idx.sfx[n]; if (!e || !AC || !AU.sfx) return false; const a = e.f.filter(f => buf.get(f) && buf.get(f).b); if (!a.length) return false; let f = a[(Math.random() * a.length) | 0]; if (a.length > 1 && f === e.last) f = a[(a.indexOf(f) + 1) % a.length]; e.last = f; return R_.shot(f, (e.v || 1) * v, rate * rnd(.95, 1.05)); },
    buffer(n) { const e = idx && idx.sfx && idx.sfx[n], p = e && buf.get(e.f[0]); return p && p.b || null; },
    // a sound that runs under a level: call every frame with how loud it should be now
    loop(n, v, rate = 1, to = .4) { let b = beds[n]; if (!b) { const a = AC && R_.buffer(n); if (!a || v <= .001) return; const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = a; s.loop = true; g.gain.value = 0; s.connect(g).connect(AU.sfx); s.start(0, Math.random() * a.duration); b = beds[n] = { s, g }; } const t = AC.currentTime; b.g.gain.setTargetAtTime(v, t, to); b.s.playbackRate.setTargetAtTime(rate, t, .3); },
    wake() { audio(); }, running() { return !!AC && AC.state === 'running'; },
    tick() { if (vbus && AC) vbus.gain.setTargetAtTime(vol() * 1.15, AC.currentTime, .05); } };
  return R_; })();
// where a recording exists, the game's own calls use it. The synthesized one stays underneath anything that needs weight
function recordedSfx(map) { for (const [n, [name, v, under]] of Object.entries(map)) { const synth = SFX[n]; if (!synth) continue; SFX[n] = (...a) => { const k = typeof v === 'function' ? v(...a) : v; if (!REC.sfx(typeof name === 'function' ? name(...a) : name, k)) return synth(...a); if (under) synth(...a); }; } }
