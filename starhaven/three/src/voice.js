'use strict';
// Starhaven (3D): the voices. Every spoken line that has been recorded is in a pack beside the game (voice/00.mp3 ...),
// found by who says it and the words. Packs are fetched as the story comes to them, the next one a little ahead. A line that
// has no recording, or a game that cannot reach its packs, is silent, as it always was. Casting: VOICES.md.
(function (S) {
  const X = S.VOICE || { at: {}, first: {}, packs: 0 }, V = S.voice = { on: () => X.packs > 0 && (location.protocol !== 'file:' || V.force) && S.settings.voice > 0 && !(S.test && S.test.fast), log: null }, packs = {}, HELD = 24, PATIENCE = 7;   // how long, in seconds, a line on the screen waits for a voice still on its way
  let bus = null, far = null, now = null, after = 0;
  // the same sum as h53 in tools/voice_pack.py
  V.key = function (s) { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };
  V.find = (who, text) => X.at[V.key(who + '|' + text)] || null;
  function pack(n) { if (n < 0 || n >= X.packs) return null; if (!packs[n]) packs[n] = fetch('voice/' + String(n).padStart(2, '0') + '.mp3').then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).catch(e => { if (V.log) V.log.push('pack ' + n + ' ' + e); setTimeout(() => { delete packs[n]; }, 15000); return null; });   /* not there, or the line is down: silence, and another try later */
    const have = Object.keys(packs); if (have.length > HELD) delete packs[have.find(k => Math.abs(k - n) > 3) || have[0]]; return packs[n]; }
  V.ready = part => { if (V.on()) { const n = X.first[part]; if (n != null) for (let i = 0; i < 4; i++) pack(n + i); } };   // a part of the story is starting
  function buses() {
    const A = S.audio.graph && S.audio.graph(); if (!A) return null; if (bus) return A; const ac = A.ac;
    bus = ac.createGain(); bus.gain.value = S.settings.voice; bus.connect(A.out);
    // a voice in her head: close, and with the room of a sky behind it
    far = ac.createGain(); const dry = ac.createGain(), wet = ac.createGain(), con = ac.createConvolver(), n = Math.floor(ac.sampleRate * 1.7), b = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); } con.buffer = b; dry.gain.value = 0.85; wet.gain.value = 0.3; far.connect(dry); far.connect(con); con.connect(wet); dry.connect(bus); wet.connect(bus);
    return A;
  }
  V.volume = () => { if (bus) bus.gain.value = S.settings.voice; };
  // a line begins. Gives back how long it lasts and how long it waits first (or null: no voice for it). answer: one she has picked; whoever replies waits for it
  V.say = function (who, text, answer) {
    if (!V.on()) return null; const e = V.find(who, text); if (!e) { if (!answer) V.stop(); if (V.log && !answer) V.log.push('none ' + who + ': ' + text.slice(0, 50)); return null; } const A = buses(); if (!A || A.ac.state !== 'running') return null; const ac = A.ac, me = { who, dur: e[3], src: null, off: false, end: 0, asked: ac.currentTime };
    const wait = !answer && now && now.answer && V.left() > 0 ? V.left() + 0.12 : 0; if (!wait) V.stop(); me.answer = !!answer; now = me; me.wait = wait; for (let i = 1; i < 4; i++) pack(e[0] + i);
    Promise.resolve(pack(e[0])).then(p => p && !me.off ? ac.decodeAudioData(p.slice(e[1], e[1] + e[2])) : null).then(b => { if (me.off) return; if (!b || ac.currentTime - me.asked > PATIENCE + wait) { me.lost = true; return; }   // not to be had, or too late to belong to what is on the screen
      const s = ac.createBufferSource(), g = ac.createGain(), at = Math.max(ac.currentTime, me.asked + wait); s.buffer = b; s.connect(g); g.connect(who === 'mind' ? far : bus); s.start(at); me.src = s; me.g = g; me.from = at; me.end = at + b.duration; s.onended = () => { if (now === me) { now = null; if (S.audio.duck) S.audio.duck(false); if (me.done) me.done(); } }; if (S.audio.duck) S.audio.duck(true); }).catch(e2 => { me.lost = true; if (V.log) V.log.push(String(e2)); });
    return { dur: e[3], wait };
  };
  V.stop = function () { const m = now; now = null; if (!m) return; m.off = true; if (S.audio.duck) S.audio.duck(false); if (m.src) { const t = S.audio.graph().ac.currentTime; try { m.g.gain.setTargetAtTime(0, t, 0.025); m.src.stop(t + 0.14); } catch (e) {} } if (m.done) m.done(); };
  const T = () => S.audio.graph().ac.currentTime, coming = m => !m.src && !m.lost && T() - m.asked < PATIENCE + m.wait;
  V.left = () => !now ? 0 : now.src ? Math.max(0, now.end - T()) : coming(now) ? now.wait + now.dur : 0;   // how much of it is still to come: all of it, while it is still on its way
  V.at = () => !now ? null : now.src ? T() - now.from : coming(now) ? -1 : null;   // how far into it we are (below 0: not begun; null: no voice)
  V.whenDone = f => { if (now) now.done = f; else f(); };
})(window.SH);
