/* REPORTER: the report-a-problem button. When something is wrong while playing, Menu > Report a problem (or hold the
   controller's View button) freezes the moment and saves a report file to hand to Claude:

     a picture of the screen, a note in your own words, where the hero is and what it is doing, the last 20 seconds of
     where it went and what happened (events, toasts, errors on the page), quest, mission, health and money, the device,
     the frame rate and the game's title

   The file is <game>-report-<time>.json. tools/open_report.py turns it back into a picture and a summary. The last
   reports are also kept on the device (without pictures). kit.report(note) -> the report; kit.reports(). */
GB.module('reporter', { needs: ['ui', 'input', 'hero', 'render', 'character'], uses: ['quests', 'missions', 'health', 'economy'] }, (gb) => {
  const { renderer, scene, camera } = gb.render;
  const KEY = 'greybox2-reports:' + (gb.game.title || 'greybox');
  const LOG = [], TRAIL = [], ERRORS = [];
  const r2 = (v) => Math.round(v * 100) / 100;
  let T = 0;
  const log = (kind, data) => { LOG.push({ t: r2(T), k: kind, d: data }); while (LOG.length && T - LOG[0].t > 20) LOG.shift(); if (LOG.length > 400) LOG.shift(); };
  for (const name of ['hurt', 'died', 'revived', 'struck', 'landed', 'picked', 'questStart', 'questDone', 'missionStart', 'missionStep', 'missionDone', 'missionFail', 'checkpoint', 'toast', 'interact', 'menu', 'mounted', 'dismounted', 'thrown', 'power', 'save', 'load'])
    gb.on(name, (...a) => log(name, a.map((x) => (x && typeof x === 'object' ? (x.name || x.id || (x.state ? 'character' : 'object')) : x))));
  addEventListener('error', (e) => { ERRORS.push({ t: r2(T), message: String(e.message || e), where: (e.filename || '').split('/').pop() + ':' + (e.lineno || 0) }); if (ERRORS.length > 20) ERRORS.shift(); });
  addEventListener('unhandledrejection', (e) => { ERRORS.push({ t: r2(T), message: 'promise: ' + String(e.reason && e.reason.message || e.reason) }); if (ERRORS.length > 20) ERRORS.shift(); });
  let fps = 60, trailT = 0;
  gb.phase('ui', (dt) => {
    T += dt; fps = fps * 0.95 + (dt > 0 ? 1 / dt : 60) * 0.05;
    const h = gb.hero.hero; if (!h || !h.state) return;
    if ((trailT -= dt) <= 0) { trailT = 0.25; TRAIL.push([r2(T), r2(h.state.pos.x), r2(h.state.pos.y), r2(h.state.pos.z)]); while (TRAIL.length && T - TRAIL[0][0] > 20) TRAIL.shift(); }
  });
  function picture() {
    try { renderer.render(scene, camera); return renderer.domElement.toDataURL('image/jpeg', 0.8); } catch (err) { return null; }
  }
  function build(note) {
    const h = gb.hero.hero, P = h && h.state;
    const state = P ? { pos: [r2(P.pos.x), r2(P.pos.y), r2(P.pos.z)], vel: [r2(P.vel.x), r2(P.vel.y), r2(P.vel.z)], yaw: r2(P.yaw), act: P.act ? P.act.type || P.act.name : null,
      ground: !!P.ground, swim: !!P.swim, climb: !!P.climb, ragdoll: !!(h.rd && h.rd.on), riding: h.riding ? h.riding.name : null, form: h.morph ? h.morph.form || 'shifted' : null } : null;
    const quests = gb.kit.quests ? gb.kit.quests().filter((q) => q.state !== 'hidden') : null;
    const M = gb.missions && gb.missions.MISSIONS.active;
    return {
      format: 'greybox-report', v: 1, game: gb.game.title || 'greybox', time: new Date().toISOString(), note: String(note || '').slice(0, 2000),
      device: { input: gb.input.device, screen: [innerWidth, innerHeight], ratio: devicePixelRatio, agent: navigator.userAgent, fps: Math.round(fps) },
      hero: state, health: gb.kit.health ? gb.kit.health() : null, money: gb.kit.money ? gb.kit.money() : null,
      quests, mission: M ? { id: M.id, step: M.step } : null, playTime: r2(T),
      last20s: { trail: TRAIL.slice(), events: LOG.slice() }, errors: ERRORS.slice(),
      picture: picture()
    };
  }
  function keepSmall(R) {
    try { const list = JSON.parse(localStorage.getItem(KEY) || '[]'); const small = Object.assign({}, R, { picture: R.picture ? '(in the file)' : null }); list.push(small); localStorage.setItem(KEY, JSON.stringify(list.slice(-10))); } catch (err) { /* storage blocked */ }
  }
  async function saveFile(R) {
    const name = (R.game || 'game').replace(/[^a-z0-9]+/gi, '-').toLowerCase() + '-report-' + R.time.replace(/[:.]/g, '-').slice(0, 19) + '.json', text = JSON.stringify(R);
    const C = window.claude;
    if (C && C.use) { try { const d = await C.use('downloads'); if (d) { await d.save({ filename: name, data: text }); return 'saved'; } } catch (err) { if (err && err.code === 'cancelled') return 'cancelled'; } }
    try {
      if (navigator.canShare && navigator.share && navigator.canShare({ files: [new File([text], name, { type: 'application/json' })] })) { await navigator.share({ files: [new File([text], name, { type: 'application/json' })], title: name }); return 'shared'; }
    } catch (err) { /* share refused: fall back to a download */ }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    return 'downloaded';
  }
  // ---- the sheet: freeze, look, write a note, save
  const sheet = gb.ui.sheet('reportSheet', 'Report a problem', () => render());
  let pending = null;
  function open() { pending = build(''); gb.freeze('report', true); sheet.open(); }
  function render() {
    if (!pending) pending = build('');
    sheet.body.innerHTML = (pending.picture ? '<img alt="The screen when you pressed Report" src="' + pending.picture + '" style="width:100%;max-width:420px;border-radius:8px;display:block">' : '') +
      '<p class="note">What went wrong? Say what you expected and what happened instead.</p><textarea id="repNote" rows="4" placeholder="I jumped at the ledge and fell through the floor."></textarea>' +
      '<div class="row"><button type="button" data-a="save">Save the report</button><button type="button" data-a="copy">Copy as text</button></div>' +
      '<p class="note">The file has the picture, your note, where you were and the last 20 seconds of play. Give it to Claude to fix the problem.</p>';
  }
  gb.ui.tap(sheet.body, async (e) => {
    const el = e.target.closest('[data-a]'); if (!el || !pending) return;
    pending.note = (sheet.body.querySelector('#repNote') || {}).value || '';
    keepSmall(pending);
    if (el.dataset.a === 'save') { const how = await saveFile(pending); gb.ui.toast(how === 'cancelled' ? 'Not saved' : 'Report ' + how); }
    if (el.dataset.a === 'copy') { const text = JSON.stringify(Object.assign({}, pending, { picture: undefined })); try { await navigator.clipboard.writeText(text); gb.ui.toast('Copied (without the picture)'); } catch (err) { gb.ui.toast('Could not copy'); } }
  });
  gb.on('sheet', (id, on) => { if (id === 'reportSheet' && !on) { gb.freeze('report', false); pending = null; } });
  gb.input.action('report', { keys: [], padHold: 8, hint: '', players: 'one', touch: { label: 'Report a problem', menu: true } });
  gb.phase('input', () => { if (gb.input.one.pressed('report')) { if (sheet.isOpen) sheet.close(); else open(); } });
  return { build, LOG,
    kit: {
      report: (note) => { const R = build(note); keepSmall(R); return R; }, saveReport: (note) => saveFile(build(note)),
      reports: () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (err) { return []; } }, openReport: () => open()
    } };
});
