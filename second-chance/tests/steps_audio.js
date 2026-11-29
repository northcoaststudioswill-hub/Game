// Nobody can listen in a test, so measure instead: every effect and every kind of music is rendered offline through
// the game's own mixer, and checked for silence, clipping and bad numbers.
//   node tests/shot.js <dir> 800 400 tests/steps_audio.js
module.exports = async (page) => {
  const rep = await page.evaluate(async () => {
    SC.manual = true;   // stop the game's own loop from playing into the recordings
    await new Promise(r => setTimeout(r, 120));
    const A = SC.audio, SR = 22050, out = { sfx: {}, music: {}, bad: [] };
    const measure = buf => { let peak = 0, sum = 0, n = 0, nan = 0; for (let c = 0; c < buf.numberOfChannels; c++) { const d = buf.getChannelData(c); for (let i = 0; i < d.length; i++) { const v = d[i]; if (!isFinite(v)) { nan++; continue; } const a = Math.abs(v); if (a > peak) peak = a; sum += v * v; n++; } }
      return { peak: +peak.toFixed(3), rms: +Math.sqrt(sum / Math.max(1, n)).toFixed(4), nan }; };
    A.on = true;
    for (const name of A.names()) {
      const oc = new OfflineAudioContext(2, SR * 3, SR); A.build(oc);
      try { A.sfx(name, name === 'step' ? 'wet' : 0); } catch (e) { out.bad.push(name + ' threw ' + e.message); continue; }
      const m = measure(await oc.startRendering()); out.sfx[name] = m.peak;
      if (m.nan) out.bad.push(name + ' has bad numbers'); if (m.peak < 0.006) out.bad.push(name + ' is silent (' + m.peak + ')'); if (m.peak > 0.98) out.bad.push(name + ' clips (' + m.peak + ')');
    }
    for (const s of ['wood', 'metal', 'gravel', 'conc']) { const oc = new OfflineAudioContext(2, SR, SR); A.build(oc); A.sfx('step', s); const m = measure(await oc.startRendering()); out.sfx['step:' + s] = m.peak; if (m.peak < 0.004) out.bad.push('step ' + s + ' is silent'); }
    const mode0 = A.mode;
    for (const mode of ['street', 'fight', 'boss', 'chase', 'bar', 'still', 'title', 'hymn']) {
      const secs = 10, oc = new OfflineAudioContext(2, SR * secs, SR); A.build(oc); A.mode = () => mode; A.combat = mode === 'fight' || mode === 'boss' ? 1 : 0; A.inside = mode === 'bar';
      for (let t = 0; t < secs; t += 0.1) oc.suspend(t).then(() => { for (let k = 0; k < 6; k++) A.tick(); oc.resume(); });
      const m = measure(await oc.startRendering()); out.music[mode] = m;
      if (m.nan) out.bad.push('music ' + mode + ' has bad numbers'); if (m.rms < 0.003) out.bad.push('music ' + mode + ' is all but silent'); if (m.peak > 0.98) out.bad.push('music ' + mode + ' clips');
    }
    // the score that follows the night: on the street with the band gone (each night's own voice) and with it back;
    // and a fight with the grey men in it (the march under the kit)
    const night0 = A.night, E = SC.enemies;
    for (const night of ['fri', 'sat', 'sun', 'mon', 'tue']) for (const sw of [0, 1]) {
      const secs = 8, oc = new OfflineAudioContext(2, SR * secs, SR); A.build(oc); A.mode = () => 'street'; A.combat = 0; A.inside = false; A.night = () => night; A.swell = sw;
      for (let t = 0; t < secs; t += 0.1) oc.suspend(t).then(() => { A.swell = sw; for (let k = 0; k < 6; k++) A.tick(); oc.resume(); });
      const m = measure(await oc.startRendering()); out.music['night:' + night + (sw ? '+band' : '')] = m;
      if (m.nan) out.bad.push('night ' + night + ' has bad numbers'); if (m.rms < 0.0006) out.bad.push('night ' + night + (sw ? ' with the band' : '') + ' is silent'); if (m.peak > 0.98) out.bad.push('night ' + night + ' clips');
    }
    { const secs = 8, oc = new OfflineAudioContext(2, SR * secs, SR); A.build(oc); A.mode = () => 'fight'; A.combat = 1; A.night = () => 'mon'; const stub = { kind: 'grey', state: 'chase' }; E.push(stub);
      const n0 = A.musN; for (let t = 0; t < secs; t += 0.1) oc.suspend(t).then(() => { for (let k = 0; k < 6; k++) A.tick(); oc.resume(); });
      const m = measure(await oc.startRendering()); E.splice(E.indexOf(stub), 1); out.music['fight:grey'] = m; out.music['fight:grey'].notes = A.musN - n0; if (m.rms < 0.003) out.bad.push('the grey men\'s fight is silent'); if (m.peak > 0.98) out.bad.push('the grey men\'s fight clips'); }
    A.night = night0;
    for (const night of ['fri', 'sat', 'sun', 'mon', 'tue']) if (out.music['night:' + night].rms >= out.music['night:' + night + '+band'].rms) out.bad.push('night ' + night + ': the band coming in made it no louder');
    // music through a wall, three kinds, with Dez a few steps from the door; and Sunday's wind with no rain
    const pl = SC.player, st0 = SC.state; SC.state = 'play';
    for (const kind of ['bar', 'hymn', 'radio', 'piano', 'wind']) {
      const secs = 8, oc = new OfflineAudioContext(2, SR * secs, SR); A.build(oc); A.mode = () => 'street'; A.combat = 0; A.inside = false;
      const tod0 = SC.gfx.tod; if (kind === 'wind') SC.gfx.tod = { id: 'sunday' };
      A.emit = kind === 'wind' ? [] : [{ x: pl.pos.x, y: pl.pos.y, z: pl.pos.z + 3, kind, r: 20 }];
      const solo = []; if (kind !== 'wind') { for (let t = 0; t < secs; t += 0.1) oc.suspend(t).then(() => { for (let k = 0; k < 6; k++) A.tick(); oc.resume(); }); }
      else for (let t = 0; t < secs; t += 0.1) oc.suspend(t).then(() => { for (let k = 0; k < 6; k++) A.tick(); oc.resume(); });
      const m = measure(await oc.startRendering()); out.music['leak:' + kind] = m; SC.gfx.tod = tod0; A.emit = [];
      if (m.nan) out.bad.push('leak ' + kind + ' has bad numbers'); if (m.rms < 0.002) out.bad.push('leak ' + kind + ' is all but silent'); if (m.peak > 0.98) out.bad.push('leak ' + kind + ' clips');
    }
    SC.state = st0;
    for (const k of ['chapter', 'death', 'dead', 'deduce', 'win']) { const oc = new OfflineAudioContext(2, SR * 4, SR); A.build(oc); A.sting(k); const m = measure(await oc.startRendering()); out.sfx['sting:' + k] = m.peak; if (m.peak < 0.004) out.bad.push('sting ' + k + ' is silent'); }
    A.mode = mode0; A.inside = false; A.ctx = null;
    return out;
  });
  const names = Object.keys(rep.sfx), loud = names.filter(n => rep.sfx[n] > 0.6), quiet = names.filter(n => rep.sfx[n] < 0.03);
  console.log('AUDIO effects: ' + names.length + ' rendered. loudest: ' + names.sort((a, b) => rep.sfx[b] - rep.sfx[a]).slice(0, 6).map(n => n + ' ' + rep.sfx[n]).join(', '));
  console.log('AUDIO quietest: ' + names.slice(-8).map(n => n + ' ' + rep.sfx[n]).join(', '));
  console.log('AUDIO music: ' + Object.keys(rep.music).map(m => m + ' peak ' + rep.music[m].peak + ' rms ' + rep.music[m].rms).join(' | '));
  console.log('AUDIO key sounds: ' + ['step', 'step:wood', 'jab', 'cross', 'body', 'kick', 'hit', 'hurt', 'effort', 'moan', 'ui', 'gunshot', 'boom', 'finish', 'drip', 'siren', 'voice', 'scratch'].map(n => n + ' ' + rep.sfx[n]).join(', '));
  console.log('AUDIO problems: ' + (rep.bad.length ? rep.bad.join('; ') : 'none'));
};
