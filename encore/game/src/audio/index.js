// The sound of the shop. All files are computed by tools/audio/*.py. Breakages are grouped into bursts, hooves follow the floor,
// and the band's waltz plays in four stems in step that come in, and speed up, with Rampage. With the cup, almost nothing. (Echo)
const URL_ = n => new URL(`../../assets/audio/${n}.mp3`, import.meta.url).href;
const bytes = async n => { const d = window.__ASSETS?.[`assets/audio/${n}.mp3`]; if (d) { const b = atob(d.slice(d.indexOf(',') + 1)), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; } const r = await fetch(URL_(n)); if (!r.ok) throw r.status; return r.arrayBuffer(); };
// name: [files, gain, max voices, shortest gap in s, random pitch]
const V = (n, k) => Array.from({ length: k }, (_, i) => n + i), SND = {
  china_s: [V('china_s', 3), .5, 4, .03, .12], china_m: [V('china_m', 3), .68, 4, .045, .1], china_l: [V('china_l', 3), .85, 3, .08, .07], glass: [V('glass_', 2), .6, 3, .06, .1], terracotta: [V('terracotta_', 2), .7, 3, .06, .1], wood: [V('wood_', 2), .7, 3, .06, .08], tin: [V('tin_', 2), .5, 3, .06, .12], stone: [V('stone_', 2), .9, 2, .1, .06], doll: [V('doll_', 2), .55, 3, .06, .12],
  clock: [['clock'], .8, 2, .2, .05], chandelier: [['chandelier'], .95, 1, .5, .02], cascade: [['cascade'], 1, 1, 2, 0], trickle: [['trickle'], .3, 1, 1.5, .06],
  hoof_wood: [V('hoof_wood', 3), .34, 4, .03, .07], hoof_marble: [V('hoof_marble', 3), .36, 4, .03, .07], hoof_carpet: [V('hoof_carpet', 3), .32, 4, .03, .06], hoof_glass: [['hoof_glass0'], .3, 3, .04, .1], hoof_grass: [['hoof_grass0'], .3, 3, .04, .1], hoof_metal: [['hoof_metal0'], .3, 3, .04, .06],
  clonk: [['clonk'], .85, 2, .1, .04], butt: [['butt'], .5, 2, .08, .06], leap: [['leap'], .34, 2, .08, .06], land: [['land'], .55, 2, .08, .06], stomp: [['stomp'], .9, 2, .1, .03], kick: [['butt'], .6, 2, .08, .06], snort: [['snort'], .36, 1, 1.2, .08], bellow: [['bellow'], .5, 1, 4, .05], fire: [['fire'], .6, 2, .1, .04], swoosh: [['swoosh'], .4, 3, .06, .08],
  foe_scrape: [['foe_scrape'], .5, 3, .08, .08], foe_step: [V('foe_step', 2), .18, 4, .05, .1], foe_crack: [['foe_crack'], .65, 3, .05, .08], foe_block: [['foe_block'], .75, 2, .08, .04],
  till: [['till'], .4, 2, .25, .02], tilltick: [['tilltick'], .13, 3, .05, .02], tannoy_on: [['tannoy_on'], .26, 1, 1, 0], babble: [V('tannoy_', 5), .17, 1, .5, .03], carpet: [['carpet'], .45, 1, .5, 0], gate: [['gate'], .7, 1, .5, 0], doorbell: [['doorbell'], .45, 1, .5, 0],
  cup_tink: [V('cup_tink', 3), .5, 4, .03, .03], cup_crack: [['cup_crack'], .9, 1, .3, 0], cup_break: [['cup_break'], .95, 1, .5, 0], cup_mend: [['cup_mend'], .5, 1, .5, 0], cup_take: [['cup_take'], .6, 1, .5, 0],
  groan: [['groan'], .8, 1, .5, .04], shutter: [['shutter'], .7, 2, .2, .04], doors: [['gate'], .8, 1, .5, 0], scrape: [['foe_scrape'], .22, 2, .3, .1], ui_move: [['ui_move'], .22, 2, .03, 0], ui_ok: [['ui_ok'], .35, 2, .03, 0], ui_back: [['ui_back'], .32, 2, .03, 0], stamp: [['stamp'], .6, 2, .05, .03], paper: [['paper'], .22, 3, .04, .1], hurt: [['hurt'], .8, 1, .2, .04], down: [['down'], .8, 1, .5, 0],
};
const MUSIC = { band: { stems: ['band0', 'band1', 'band2', 'band3'], sec: 48.53932584, gain: 1.15 }, cup: { stems: ['cup'], sec: 34.28571429, gain: 1.2 }, chase: { stems: ['chase'], sec: 29.38775510, gain: 1.1 }, farm: { stems: ['farm'], sec: 39.13043478, gain: 1.2 } }, AMB = { 2: ['amb_garden', 15], 3: ['amb_clocks', 12] };

export default function create(G) {
  const set = G.save.data.settings, vol = k => set[k] ?? { master: .9, music: .7, sfx: .9 }[k], quiet = G.TEST && !G.params.has('audio');
  const files = {}, raw = {}, log = [], last = {}, voices = []; let ctx = null, N = null, mus = null, wanted = null, muffle = 0, duckT = 0, squeal = null, ramp = 0, rate = 1, tin = null, tink = 0, tills = 0, lastTannoy = -99, silence = 0;
  const off = () => new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 44100), load = n => raw[n] ??= bytes(n).then(b => off().decodeAudioData(b)).then(b => files[n] = b).catch(() => { delete raw[n]; return null; });
  const live = () => ctx?.state === 'running';
  function build() {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ctx = new C({ latencyHint: 'interactive' }); const g = v => { const n = ctx.createGain(); n.gain.value = v; return n; }, lp = () => { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 20000; f.Q.value = .4; return f; };
    const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -6; lim.knee.value = 4; lim.ratio.value = 18; lim.attack.value = .002; lim.release.value = .14; const crowd = ctx.createDynamicsCompressor(); crowd.threshold.value = -16; crowd.knee.value = 10; crowd.ratio.value = 4; crowd.attack.value = .003; crowd.release.value = .12;   // crowd: keeps a room full of breaking plates from turning into noise
    N = { out: g(vol('master')), all: g(1), sfx: g(1), mus: g(1), duck: g(1), sfxLP: lp(), musLP: lp(), crowd, tin: ctx.createBiquadFilter() }; N.tin.type = 'peaking'; N.tin.frequency.value = 1500; N.tin.Q.value = .5; N.tin.gain.value = 0;
    N.crowd.connect(N.sfxLP); N.sfxLP.connect(N.sfx); N.sfx.connect(N.all); N.musLP.connect(N.tin); N.tin.connect(N.duck); N.duck.connect(N.mus); N.mus.connect(N.all); N.all.connect(lim); lim.connect(N.out); N.out.connect(ctx.destination); A.volumes(); setMuf(.01);
    if (wanted) { const w = wanted; wanted = null; A.music(w); }
  }
  const setMuf = (tc = .15) => { if (!N) return; const st = G.game?.state, x = st === 'paused' ? .6 : st === 'dead' ? .55 : muffle, f = 20000 * (450 / 20000) ** x; for (const n of [N.sfxLP, N.musLP]) n.frequency.setTargetAtTime(f, ctx.currentTime, tc); };
  function space(p) { if (!p) return [0, 1]; const c = G.camera, e = c.matrixWorld.elements, x = p.x - c.position.x, y = p.y - c.position.y, z = p.z - c.position.z, d = Math.hypot(x, y, z) || 1; return [Math.max(-.8, Math.min(.8, (x * e[0] + y * e[1] + z * e[2]) / d * Math.min(1, d / 5))), d < 12 ? 1 : Math.max(0, 1 - (d - 12) / 55) ** 1.5]; }
  const mark = n => { if (G.TEST) { log.push([+G.time.t.toFixed(2), n]); if (log.length > 600) log.shift(); } };
  const A = {
    log, files, get ctx() { return ctx; }, get current() { return wanted; }, get voices() { return voices.length; }, get stems() { return mus?.g.map(x => +x.gain.value.toFixed(2)); }, unknown: new Set(), SND,
    unlock() { if (quiet) return; if (!ctx) build(); if (ctx && ctx.state !== 'running') ctx.resume(); if (ctx && !A.primed) { A.primed = true; try { navigator.audioSession && (navigator.audioSession.type = 'playback'); } catch { } const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, ctx.sampleRate); s.connect(ctx.destination); s.start(); } },
    volumes() { if (!N) return; const t = ctx.currentTime; N.out.gain.setTargetAtTime(vol('master'), t, .03); N.mus.gain.setTargetAtTime(vol('music') ** 1.5, t, .03); N.sfx.gain.setTargetAtTime(vol('sfx') ** 1.2, t, .03); },
    setMuffle(x) { muffle = x; setMuf(.25); }, duck(d = .4, t = .4) { if (!live()) return; const g = N.duck.gain, n = ctx.currentTime; g.cancelScheduledValues(n); g.setTargetAtTime(1 - d, n, .015); g.setTargetAtTime(1, n + t * .4, t * .4); },
    hush(sec) { silence = sec; if (N) N.all.gain.setTargetAtTime(sec > 0 ? 0 : 1, ctx.currentTime, .02); },
    sfx(name, { pos, gain = 1, rate = 1 } = {}) {
      const d = SND[name]; if (!d) { if (!A.unknown.has(name)) { A.unknown.add(name); console.warn('no sound named', name); } return; }
      const [f, g, max, gap, spread] = d, now = G.time.real; if (now - (last[name] ?? -9) < gap) return; last[name] = now; mark(name); if (!live()) return;
      const [pan, near] = space(pos); if (near < .03) return; const b = files[f[Math.random() * f.length | 0]]; if (!b) return; const t = ctx.currentTime; for (let i = voices.length - 1; i >= 0; i--) if (voices[i].end < t) voices.splice(i, 1);
      const same = voices.filter(v => v.name === name), kill = v => { voices.splice(voices.indexOf(v), 1); v.g.gain.setTargetAtTime(0, t, .02); v.s.stop(t + .12); }; if (same.length >= max) kill(same[0]); else if (voices.length >= 24) kill(voices[0]);
      const s = ctx.createBufferSource(), gn = ctx.createGain(), p = ctx.createStereoPanner?.() || ctx.createGain(); if (p.pan) p.pan.value = pan; s.buffer = b; s.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * spread); gn.gain.value = g * gain * near; s.connect(gn); gn.connect(p); p.connect(/^(china|glass|terra|wood|tin|stone|doll|clock|chand|casc)/.test(name) ? N.crowd : N.sfxLP); s.start(); voices.push({ name, s, g: gn, end: t + b.duration / s.playbackRate.value });
    },
    music(id, fade = 1) {
      if (id === wanted) return; wanted = id; mark('music:' + id); if (!ctx) { if (!quiet && id) MUSIC[id]?.stems.forEach(load); return; } mus?.stop(fade); mus = null; if (!id) return; const M = MUSIC[id];
      Promise.all(M.stems.map(load)).then(b => { if (wanted !== id || mus || b.some(x => !x)) return; const bus = ctx.createGain(), t = ctx.currentTime; bus.gain.setValueAtTime(0, t); bus.gain.linearRampToValueAtTime(M.gain, t + fade); bus.connect(N.musLP); const src = [], g = b.map((buf, i) => { const s = ctx.createBufferSource(), n = ctx.createGain(); s.buffer = buf; s.loop = true; s.loopStart = .1; s.loopEnd = .1 + M.sec; n.gain.value = i ? 0 : 1; s.connect(n); n.connect(bus); s.start(t + .08, .1); src.push(s); return n; }); mus = { id, g, src, stop(f) { bus.gain.cancelScheduledValues(ctx.currentTime); bus.gain.setTargetAtTime(0, ctx.currentTime, f / 3); setTimeout(() => { src.forEach(s => s.stop()); bus.disconnect(); }, f * 1000 + 300); } }; });
    },
    frame(dt, real) {
      flush(); if (live() && ambFor !== G.game?.floor && G.game?.state === 'playing') floorAir(G.game.floor); const P = G.player, st = G.game?.state; if (!P) return; const play = st === 'playing', down = P.cup?.held;
      if (silence > 0 && (silence -= real) <= 0) A.hush(0);
      // the cup talks: tinks come faster and harder as the rattle climbs
      if (play && down) { const r = P.cup.rattle || 0; tink -= real * (.4 + Math.min(1, (P.speed || 0) / 9)); if (r > .04 && tink <= 0) { tink = .42 - .35 * r; A.sfx('cup_tink', { gain: .25 + r * .9, rate: .96 + r * .12 }); } }
      const want = down ? 0 : Math.min(3, (P.rampage || 0) * 3); ramp += (want - ramp) * Math.min(1, real * (want > ramp ? 2.5 : .5)); if (!live()) return;
      if (mus?.id === 'band') { const r = 1 + .035 * ramp; if (Math.abs(r - rate) > .003) { rate = r; for (const s of mus.src) s.playbackRate.setTargetAtTime(r, ctx.currentTime, .3); } mus.g.forEach((g, i) => { const v = i ? Math.max(0, Math.min(1, ramp - i + 1.15)) : 1; if (v !== g.v) { g.v = v; g.gain.setTargetAtTime(v, ctx.currentTime, .25); } }); }
      const old = st === 'title' ? 14 : 0; if (old !== tin) { tin = old; N.tin.gain.setTargetAtTime(old * .6, ctx.currentTime, .3); }   // on the title the band comes out of a gramophone
      const dr = play && P.grounded && /drift|skid/.test(P.state) ? Math.min(1, (P.speed || 0) / 14) : 0; if (dr && !squeal && files.squeal) { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = files.squeal; s.loop = true; s.loopStart = .02; s.loopEnd = 1.62; g.gain.value = 0; s.connect(g); g.connect(N.sfxLP); s.start(); squeal = { s, g }; } if (squeal) { squeal.g.gain.setTargetAtTime(dr * .22, ctx.currentTime, dr ? .03 : .06); squeal.s.playbackRate.setTargetAtTime(.8 + dr * .35, ctx.currentTime, .05); }
    },
  };
  // ---- breakages are collected and played as one burst per material
  const heap = {}; const MAT = { china: 'china', glass: 'glass', terracotta: 'terracotta', wood: 'wood', tin: 'tin', stone: 'stone', doll: 'doll', clock: 'clock' };
  function flush() { const now = G.time.real; for (const m in heap) { const h = heap[m]; if (!h.n || now - h.t < .045) continue; h.t = now; const n = h.n, big = h.w; h.n = h.w = 0; if (m === 'china') A.sfx(n > 7 || big >= 16 ? 'china_l' : n > 2 || big >= 11 ? 'china_m' : 'china_s', { pos: h.p, gain: Math.min(1.25, .75 + n * .04) }); else { A.sfx(m, { pos: h.p, gain: Math.min(1.25, .7 + n * .07) }); } if (big >= 11 && m !== 'wood' && m !== 'stone') A.sfx('wood', { pos: h.p, gain: .8, rate: big >= 16 ? .8 : 1 }); if (n > 9) A.duck(.3, .35); } }
  const on = (n, f) => G.events.on(n, f), sfx = A.sfx;
  on('smash', e => { const m = MAT[e.mat] || 'china', h = heap[m] ??= { n: 0, w: 0, t: -1, p: null }; h.n++; h.w = Math.max(h.w, e.weight || 0); h.p = e.pos; sfx('tilltick'); tills += e.value || 0; if (tills > 250) { tills = 0; sfx('till', { gain: .7 }); } if (e.type === 'chandelier') sfx('chandelier', { pos: e.pos }); });
  on('chain', e => { if (e.count >= 6) sfx('trickle', { gain: Math.min(1.6, .6 + e.count / 40) }); if (e.count >= 10) sfx('till'); });
  on('topple', e => sfx('swoosh', { pos: e.pos, rate: .55, gain: 1.3 })); on('centre:break', () => { sfx('cascade'); A.duck(.75, 3); }); on('gate:open', e => sfx('gate', { pos: e.pos }));
  const hoof = s => SND['hoof_' + s] ? 'hoof_' + s : 'hoof_wood'; let stepN = 0;
  on('player:step', e => sfx(hoof(e.surface), { rate: stepN++ % 2 ? 1.06 : .95, gain: G.player.cup?.held ? .55 : .7 + Math.min(.5, (G.player.speed || 0) / 36) })); on('player:leap', () => sfx('leap')); on('player:land', e => { sfx('land', { gain: Math.min(1.2, .35 + (e.speed || 0) / 24) }); });
  on('player:butt', () => sfx('butt')); on('player:kick', () => sfx('kick')); on('player:scrape', e => sfx('scrape', { pos: e.pos, rate: .6 })); on('player:scramble', () => sfx('leap', { gain: .7 })); on('player:clonk', () => { sfx('clonk'); A.duck(.5, .5); }); on('player:stomp', () => { sfx('stomp'); A.duck(.35, .4); }); on('player:drift', e => { if (e.on === false && (e.boost ?? 1) > .2) sfx('fire'); });
  on('player:hurt', () => { sfx('hurt'); A.duck(.5, .5); }); on('player:death', () => sfx('down')); on('charge', e => { if (e.on) sfx('snort'); }); on('rampage', e => { if (e.level >= 3 && !(A.rl >= 3)) sfx('bellow'); A.rl = e.level; });
  on('foe:tell', e => sfx('foe_scrape', { pos: e.pos, rate: { spear: 1.15, shield: .85, tiger: .7, dancer: 1.35 }[e.type] || 1 })); on('foe:step', e => sfx('foe_step', { pos: e.pos })); on('foe:hit', e => sfx(e.blocked ? 'foe_block' : 'foe_crack', { pos: e.pos })); on('foe:block', e => sfx('foe_block', { pos: e.pos })); on('foe:break', e => { sfx('china_l', { pos: e.pos, gain: .9 }); sfx('foe_crack', { pos: e.pos, rate: .8 }); });
  on('encounter:clear', () => sfx('till')); on('checkpoint', () => sfx('carpet'));
  on('tannoy', () => { const t = G.time.real; if (t - lastTannoy > 9) sfx('tannoy_on'); lastTannoy = t; setTimeout(() => sfx('babble'), G.TEST ? 0 : 850); });
  on('cup:take', () => { A.music(null, .25); sfx('cup_take'); setTimeout(() => A.music('cup', 3), G.TEST ? 0 : 3500); }); on('cup:crack', () => { sfx('cup_crack'); A.duck(.9, 1.4); }); on('cup:break', () => { sfx('cup_break'); A.duck(1, 2.5); }); on('cup:mend', () => sfx('cup_mend'));
  on('state', ({ state, from }) => { setMuf(); if (state === 'title') A.music('band'); else if (state === 'playing') { if (from === 'title') sfx('doorbell'); if (!(from === 'paused' && wanted === 'chase')) A.music(G.player.cup?.held || G.game.phase === 'down' ? 'cup' : 'band'); } else if (state === 'paused') sfx('ui_back'); });
  on('level:start', () => { ramp = 0; A.rl = 0; });
  // floors have their own air: birds in the conservatory, a forest of clocks upstairs
  let amb = null, ambFor = -1; const floorAir = f => { if (f === ambFor) return; ambFor = f; if (amb) { amb.g.gain.setTargetAtTime(0, ctx.currentTime, .5); amb.s.stop(ctx.currentTime + 2.5); amb = null; } const a = AMB[f]; if (!a || !live()) { if (!live()) ambFor = -1; return; } load(a[0]).then(b => { if (!b || ambFor !== f || amb) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.loop = true; s.loopStart = .1; s.loopEnd = .1 + a[1]; g.gain.value = 0; g.gain.setTargetAtTime(1.6, ctx.currentTime, .8); s.connect(g); g.connect(N.sfxLP); s.start(0, .1); amb = { s, g }; }); };
  A.air = floorAir; on('floor', e => floorAir(e.floor));
  // the dragon hunts: the waltz turns minor and will not wait. When it loses you, the cup's quiet tune comes back
  on('dragon', e => { if (/wake|hunt|chase|near/.test(e.step)) A.music('chase', .6); else if (/lost|calm|gone|away|dead|end/.test(e.step)) A.music('cup', 2); });
  on('story', () => A.music('farm', 1.2)); on('ending', () => A.music('farm', 2.5));
  for (const e of ['pointerdown', 'pointerup', 'keydown', 'touchend']) addEventListener(e, () => A.unlock(), { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); }); addEventListener('pagehide', () => ctx?.suspend());
  if (!quiet) { for (const k in SND) SND[k][0].forEach(load); load('squeal'); }
  return A;
}
