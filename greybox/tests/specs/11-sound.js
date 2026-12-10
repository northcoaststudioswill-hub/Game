// Sound: surfaces, positional muffling, a game's own file replacing a synth sound.
const unlock = async (t) => { await t.ev(() => { window.AC = { filter: 0, src: 0 }; const P = AudioContext.prototype, f = P.createBiquadFilter, s = P.createBufferSource;
  P.createBiquadFilter = function () { AC.filter++; return f.apply(this, arguments); }; P.createBufferSource = function () { AC.src++; return s.apply(this, arguments); }; });
  await t.key('KeyZ'); await t.key('KeyZ'); await t.frames(1); };
module.exports = { tests: [
  { name: 'surfaces underfoot', run: async (t) => {
    const r = await t.ev(() => { const q = greybox.kit.surfaceAt, m = greybox.solids.find((s) => s.surface === 'metal'), w = greybox.solids.find((s) => s.surface === 'wood' && !s.prop);
      return { park: q(105, 0.15, 21), dirt: q(105, 0.15, -23), pave: q(65, 0.15, 21), metal: q((m.x0 + m.x1) / 2, m.y1, (m.z0 + m.z1) / 2), wood: q((w.x0 + w.x1) / 2, w.y1, (w.z0 + w.z1) / 2) }; });
    t.ok(JSON.stringify(r) === JSON.stringify({ park: 'grass', dirt: 'gravel', pave: 'concrete', metal: 'metal', wood: 'wood' }), JSON.stringify(r));
  } },
  { name: 'a sound behind a building is muffled, one in front is not', run: async (t) => {
    await unlock(t);
    t.ok(await t.ev(() => greybox.sound.ctx && greybox.sound.ctx.state === 'running'), 'audio running');
    const s = await t.ev(() => { const b = greybox.solids.filter((q) => q.y1 > 10 && q.x1 - q.x0 > 6 && q.z1 - q.z0 > 6).sort((a, c) => c.y1 - a.y1)[0]; return [b.x0, b.x1, b.z0, b.z1]; });
    await t.ev((s) => { greybox.kit.teleport((s[0] + s[1]) / 2, 0.15, s[2] - 4); greybox.camera.yaw = Math.PI; greybox.camera.pitch = 0.1; greybox.camera.dist = 4; }, s);
    await t.step(1);
    const r = await t.ev((s) => { const cx = (s[0] + s[1]) / 2, k = greybox.kit; let f = AC.filter; k.sfx('bark', 1, { x: cx, y: 1, z: s[3] + 3 }); const behind = AC.filter - f; f = AC.filter; k.sfx('bark', 1, { x: cx + 1, y: 1, z: s[2] - 6 }); return { behind, front: AC.filter - f }; }, s);
    t.ok(r.behind === r.front + 1, 'one extra muffling filter behind: ' + JSON.stringify(r));
  } },
  { name: 'kit.sound replaces the synth footstep with a file', run: async (t) => {
    await unlock(t);
    const r = await t.ev(async () => { const sr = 22050, n = 2205, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf), w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
      w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
      for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.sin(i / 5) * 8000, true);
      await greybox.kit.sound('step', buf); const s0 = AC.src; greybox.kit.footstep(greybox.player.pos, 1, 0.5); return { buffers: greybox.sound.files.step.buffers.length, played: AC.src - s0 }; });
    t.ok(r.buffers === 1 && r.played === 1, JSON.stringify(r));
  } }
] };
