'use strict';
// Starhaven (3D): recorded sound. Effects sit in one small pack beside the game (sound/fx.mp3), each with a few takes so that
// no two blows are quite alike; each place's music is a file of its own (sound/<name>.mp3), laid over its own beginning as it
// ends so that no seam is heard. Whatever has no recording, or has not arrived yet, is made in code as it always was
// (audio.js). Made by tools/sound_make.py and tools/sound_pack.py; what each one is meant to be: SOUND.md.
(function (S) {
  const X = S.SOUNDS || { fx: {}, music: {} }, D = S.sound = { log: null }, takes = {}, last = {}, tunes = {}, OVER = 3;
  const on = () => location.protocol !== 'file:' && !(S.test && S.test.fast), get = u => fetch(u).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); });
  let asked = false, cur = null, want = null;
  D.on = on;
  // the effects: fetched once, when the game first may make a sound, and opened one after another so that nothing stutters
  function load(ac) { if (asked) return; asked = true; const names = Object.keys(X.fx); if (!names.length) return;
    get('sound/fx.mp3').then(async b => { for (const n of names) for (const [at, len] of X.fx[n]) { try { const q = await ac.decodeAudioData(b.slice(at, at + len)); (takes[n] = takes[n] || []).push(q); } catch (e) { if (D.log) D.log.push(n + ' ' + e); } } }).catch(e => { if (D.log) D.log.push('fx ' + e); setTimeout(() => { asked = false; }, 20000); }); }
  // play one. Gives back false if there is no recording of it here: then it is made in code
  D.fx = function (name, vol, rate) {
    const G = on() && S.audio.graph(); if (!G) return false; load(G.ac); const T = takes[name]; if (!T || !T.length) return false;
    let i = Math.floor(Math.random() * T.length); if (T.length > 1 && i === last[name]) i = (i + 1) % T.length; last[name] = i;   // never the same take twice running
    const s = G.ac.createBufferSource(), g = G.ac.createGain(); s.buffer = T[i]; s.playbackRate.value = (rate || 1) * (0.96 + Math.random() * 0.08); g.gain.value = (vol == null ? 1 : vol) * (X.vol && X.vol[name] || 1); s.connect(g); g.connect(G.sfx); s.start(); if (D.log) D.log.push(name); return true; };
  // the music of a place: true while the recorded piece is what is playing (or about to)
  function lay(t, ac, at) { const s = ac.createBufferSource(), g = ac.createGain(), n = t.buf.duration; s.buffer = t.buf; s.connect(g); g.connect(t.out); g.gain.setValueAtTime(t.next ? 0.0001 : 1, at); if (t.next) g.gain.linearRampToValueAtTime(1, at + OVER); g.gain.setValueAtTime(1, at + n - OVER); g.gain.linearRampToValueAtTime(0.0001, at + n); s.start(at); t.play.push(s); if (t.play.length > 3) t.play.shift(); t.next = at + n - OVER; }
  function drop(t, ac) { t.out.gain.cancelScheduledValues(ac.currentTime); t.out.gain.setTargetAtTime(0, ac.currentTime, 0.7); const p = t.play; t.play = []; for (const s of p) { try { s.stop(ac.currentTime + 4); } catch (e) {} } t.next = 0; }
  D.music = function (name) {
    const G = on() && S.audio.graph(); if (!G || !X.music[name]) { if (cur) { drop(tunes[cur], G ? G.ac : S.audio.graph().ac); cur = null; } want = null; return false; } const ac = G.ac; want = name;
    let t = tunes[name]; if (!t) { t = tunes[name] = { buf: null, play: [], next: 0, out: ac.createGain() }; t.out.gain.value = 0; t.out.connect(G.mus); }
    if (!t.buf) { if (!t.asked) { t.asked = true; get('sound/' + X.music[name][0]).then(b => ac.decodeAudioData(b)).then(b => { t.buf = b; for (const k in tunes) if (k !== name && k !== want && k !== cur) { tunes[k].buf = null; tunes[k].asked = false; } }).catch(e => { if (D.log) D.log.push(name + ' ' + e); setTimeout(() => { t.asked = false; }, 20000); }); } return !!cur; }   // still on its way: the last place's music, or the made one, goes on till it is here
    if (cur !== name) { if (cur) drop(tunes[cur], ac); cur = name; t.next = 0; t.out.gain.cancelScheduledValues(ac.currentTime); t.out.gain.setValueAtTime(0, ac.currentTime); t.out.gain.setTargetAtTime(X.music[name][1] || 1, ac.currentTime + 0.1, 0.8); if (D.log) D.log.push('music ' + name); }
    if (!t.next || t.next < ac.currentTime - 0.2) { t.next = 0; lay(t, ac, ac.currentTime + 0.05); } else if (t.next < ac.currentTime + 1.5) lay(t, ac, t.next);
    return true; };
  D.playing = () => cur;
})(window.SH);
