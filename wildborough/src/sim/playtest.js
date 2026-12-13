// Playtest support: a first-steps controls coach per player, quick feedback notes with their context,
// captured runtime errors, and a copyable report the tester can paste back to the team.
import { STAGES } from './story.js';
const BUILD = typeof __BUILD__ !== 'undefined' ? __BUILD__ : 'dev'; // eslint-disable-line no-undef

const COACH = [
  ['move', 'Move', '[move]'],
  ['look', 'Look around', '[look]'],
  ['jump', 'Jump', '[jump]'],
  ['act', 'Interact with something', '[act]'],
  ['menu', 'Open your device', '[menu]'],
];
export const NOTE_TAGS = [
  ['bug', '🐞', 'Something broke'],
  ['confused', '🤔', 'I\'m confused / stuck here'],
  ['fun', '😊', 'This bit is fun'],
  ['slow', '😴', 'Too slow / boring here'],
  ['feel', '🎮', 'Controls feel wrong'],
];

export class Playtest {
  constructor(game) {
    this.game = game; this.errors = []; this.session = performance.now();
    const push = (msg) => {
      if (this.errors.length >= 40) return;
      const last = this.errors[this.errors.length - 1];
      if (last && last.msg === msg) { last.n++; return; }
      this.errors.push({ msg: String(msg).slice(0, 300), at: new Date().toISOString(), n: 1 });
      if (this.errors.length === 1 && game.started) game.toast(null, 'Something glitched – it was logged in Settings › Playtest report.');
    };
    addEventListener('error', (e) => push(`${e.message} @ ${(e.filename || '').split('/').pop()}:${e.lineno}`));
    addEventListener('unhandledrejection', (e) => push('promise: ' + ((e.reason && e.reason.message) || e.reason)));
  }
  get P() { const st = this.game.state; return st.playtest || (st.playtest = { notes: [], time: {} }); }
  // ---------------------------------------------------------------- coach
  learn(p) { return p.rec.learn || (p.rec.learn = {}); }
  coachOn(p) { const l = this.learn(p); return !l.done && this.game.state.settings.coach === true; } // off unless asked for in Settings
  /** Rows for the HUD card: [label, token, done]. */
  coachRows(p) { const l = this.learn(p); return COACH.map(([k, name, tok]) => [name, tok, !!l[k]]); }
  track(p, dt) {
    const l = this.learn(p); if (l.done) return;
    const s = p.input; if (!s) return;
    if (Math.hypot(s.mx, s.my) > 0.4) l.mt = (l.mt || 0) + dt;
    if (l.mt > 0.6) l.move = 1;
    if (Math.hypot(s.lx, s.ly) > 0.2) l.lt = (l.lt || 0) + dt;
    if (l.lt > 0.3) l.look = 1;
    if (s.pressed.jump && !p.menuOpen && !p.dialog) l.jump = 1;
    if (p.dialog || p.mode === 'vehicle' || p.loc !== 'world') l.act = 1;
    if (p.menuOpen) l.menu = 1;
    l.tt = (l.tt || 0) + dt;
    // four of five after a little while is plenty: hand the corner card over to the Welcome Walk (not everyone touches the camera)
    if (COACH.every(([k]) => l[k]) || (l.tt > 45 && COACH.filter(([k]) => l[k]).length >= 4)) { l.done = 1; this.game.toast(p, '✓ You\'ve got the controls. The full list lives in your device under Settings.'); this.game.audio.sfx('chime'); }
  }
  // ---------------------------------------------------------------- notes
  context(p) {
    const g = this.game, st = g.state;
    return {
      day: st.day, hour: +st.hour.toFixed(2), story: st.story, stage: STAGES[st.story] || '', who: p ? p.name : '', device: p ? p.source : '',
      loc: p ? p.loc : '', pos: p ? [Math.round(p.pos.x), Math.round(p.pos.y), Math.round(p.pos.z)] : null, mode: p ? p.mode : '',
      players: g.players.filter(Boolean).length, fps: g.quality ? Math.round(g.quality.fps || 0) : 0, objective: p ? String(g.objectiveFor(p) || '').replace(/<[^>]+>|\[\w+\]/g, '').slice(0, 120) : '',
    };
  }
  note(p, tag, text = '') {
    const n = { tag, text: String(text).slice(0, 600), at: new Date().toISOString(), ...this.context(p) };
    this.P.notes.push(n); if (this.P.notes.length > 200) this.P.notes.shift();
    const t = NOTE_TAGS.find((x) => x[0] === tag);
    this.game.toast(p, `📝 Note saved${t ? ' · ' + t[2] : ''} (${this.P.notes.length} so far). Thank you!`);
    this.game.audio.sfx('tick'); this.game.saveNow(true);
  }
  /** The quick-note menu (Settings › Playtest, or F8 on the keyboard). */
  open(p) {
    const g = this.game; if (p.dialog) return; if (p.menuOpen) g.device.close(p);
    const o = NOTE_TAGS.map(([tag, ic, label]) => ({ label: `${ic} ${label}`, fn: () => { g.dialogue.close(p); this.note(p, tag); } }));
    o.push({ label: '✍️ Type a note…', fn: () => { g.dialogue.close(p); this.typed(p); } });
    o.push({ label: 'Close', fn: () => g.dialogue.close(p) });
    p.dialog = { kind: 'shop', title: 'Playtest note', sub: `${this.P.notes.length} saved`, text: 'Mark this moment. Where you are, what you were doing and the time are saved with it.', sel: 0, options: o };
  }
  typed(p) {
    this.game.device.codeBox(p, 'Playtest note', 'What happened, or what did you expect? Your place in the game is saved with it.', '', (t) => { this.note(p, 'text', t.trim()); return true; }, { ok: 'Save note', paste: false });
  }
  // ---------------------------------------------------------------- report
  tick(dt) {
    const st = this.game.state;
    if (st.story >= 11 && !st.flags.finale) {
      this.finT = (this.finT || 0) + dt;
      const p = this.game.players.find((q) => q && !q.dialog && !q.menuOpen && !q.photo && q.mode !== 'vehicle');
      if (this.finT > 9 && p) { st.flags.finale = true; this.finale(p); }
    }
    const t = this.P.time;
    for (const p of this.game.players) if (p) { const k = p.source.startsWith('pad') ? 'controller' : p.source === 'touch' ? 'touch' : 'keyboard'; t[k] = (t[k] || 0) + dt; }
  }
  stats() {
    const g = this.game, st = g.state;
    const fish = Object.keys(st.fishLog || {}).length, friends = g.npcs.list.filter((n) => Math.max(...((st.npcs[n.id] || {}).friendship || [0])) >= 6).length;
    const mins = Math.round(Object.values(this.P.time).reduce((a, b) => a + b, 0) / Math.max(1, g.players.filter(Boolean).length) / 60);
    return { days: st.day, mins, almanac: g.almanac.overall(), fish, friends, notes: this.P.notes.length };
  }
  /** End of the vertical slice: thank the players, show what they did, and point at the report. */
  finale(p) {
    const g = this.game, s = this.stats();
    g.audio.sfx('fanfare');
    const o = [
      { label: '🌄 Keep exploring', fn: () => { g.dialogue.close(p); g.toast(null, 'The valley is yours. Fill the Almanac, befriend everyone, ride every updraft.', 'big'); } },
      { label: '📝 Leave a note about the whole thing', fn: () => { g.dialogue.close(p); this.typed(p); } },
      { label: '📋 Copy the playtest report', fn: () => { g.dialogue.close(p); const t = this.report(); g.device.codeBox(p, 'Playtest report', 'Copy this and send it back. Thank you so much for playing!', t, null); } },
    ];
    p.dialog = { kind: 'shop', title: 'Thank you for playing', sub: 'Wildborough · vertical slice', sel: 0, options: o,
      text: `You woke the valley's old network, found the Aerie, learned the Windsong and rang the Tidebell. ${s.days} day${s.days > 1 ? 's' : ''} · ${s.mins >= 1 ? `about ${s.mins} min` : 'a few minutes'} · Almanac ${s.almanac}% · ${s.fish} kinds of fish · ${s.friends} close friend${s.friends === 1 ? '' : 's'}. The world keeps running – stay as long as you like.` };
  }
  report() {
    const g = this.game, st = g.state, P = this.P, min = (s) => `${Math.round((s || 0) / 60)} min`;
    const pads = (navigator.getGamepads ? [...navigator.getGamepads()] : []).filter(Boolean).map((x) => x.id);
    const L = [];
    L.push('WILDBOROUGH PLAYTEST REPORT', `Generated ${new Date().toISOString()} · build ${BUILD}`, '');
    const S = st.settings, on = (k, name) => (S[k] ? name : null);
    L.push(`Players: ${g.players.filter(Boolean).map((p) => `${p.name} (${p.source})`).join(', ')} · standing ${g.standing ? g.standing.level() : '?'} · settings: ${[on('captions', 'captions'), on('colourSafe', 'colour-safe'), on('contrast', 'high contrast'), on('reduceMotion', 'reduced motion'), S.msgTime > 1 ? 'long messages' : null, S.uiScale && S.uiScale !== 1 ? `text ${Math.round(S.uiScale * 100)}%` : null].filter(Boolean).join(', ') || 'defaults'}`);
    for (const p of g.players) if (p && p.rec.tut) { const t = p.rec.tut, T = t.t || {}; L.push(`Welcome Walk (${p.name}): ${t.fin ? 'finished' : t.off ? 'skipped' : 'in progress'} · ${Object.entries(T).map(([k, v]) => `${k} ${(v / 60).toFixed(1)}m`).join(', ') || 'no steps timed'}`); }
    if (g.townStories) { const d = g.townStories.data; L.push(`Town stories: done ${d.done.join(', ') || 'none'}${d.cur ? ` · now ${d.cur.id} beat ${d.cur.beat}` : ''}`); }
    L.push(`Progress: day ${st.day}, story ${st.story}/11 (${STAGES[st.story] || ''}), funds ${st.funds}, almanac ${g.almanac ? g.almanac.overall() : 0}%`);
    L.push(`Play time by device: ${Object.entries(P.time).map(([k, v]) => `${k} ${min(v)}`).join(', ') || 'n/a'} · this session ${min((performance.now() - this.session) / 1000)}`);
    L.push(`Screen ${innerWidth}×${innerHeight} @${devicePixelRatio}x · fps ~${g.quality ? Math.round(g.quality.fps || 0) : '?'} · graphics ${st.settings.quality || 'auto'}`);
    L.push(`Controllers: ${pads.join(' | ') || 'none'} · ${navigator.userAgent}`);
    L.push('', `NOTES (${P.notes.length})`);
    for (const n of P.notes) L.push(`- [${n.tag}] ${n.text ? '"' + n.text + '" ' : ''}· day ${n.day} ${n.hour}h · story ${n.story} ${n.stage} · ${n.who} on ${n.device} · ${n.loc} ${n.pos ? n.pos.join(',') : ''} · ${n.mode} · fps ${n.fps} · goal: ${n.objective}`);
    L.push('', `ERRORS (${this.errors.length})`);
    for (const e of this.errors) L.push(`- ${e.at} ×${e.n} ${e.msg}`);
    return L.join('\n');
  }
}
