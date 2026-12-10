// TWO-MINUTE RUNS: score attack, the way skate games have always done it. Pause → Two-Minute Runs lists
// six spots; pick one and Kip starts there on the board with two minutes on the clock. Everything banked
// counts (a combo still rolling at the buzzer gets up to 8 s to land). Bronze, silver and gold pay bolts
// the first time at each spot, and the best score per spot is saved. Each spot also has two SPOT GOALS
// (land these gaps, hold this grind, air this high over the coping), checked only during a run there and
// paying bolts the first time.
import * as THREE from 'three';

export const TIERS = [['Bronze', 15000, 20], ['Silver', 50000, 40], ['Gold', 120000, 80]];
export const SPOTS = [
  { id: 'park', name: 'Plaza Skatepark', at: [26.5, 0.05, -7], yaw: Math.PI / 2, blurb: 'quarter pipes, funbox, bars', goals: [
    { kind: 'rails', names: ['Kinked Bar', 'Flat Bar'], text: 'Grind the Kinked Bar and the Flat Bar in one combo' },
    { kind: 'gaps', ids: ['fbdeck', 'deck'], combo: true, text: 'Funbox to Deck, then the Deck Drop, in one combo' }] },
  { id: 'canal', name: 'Dry Canal', at: [-6, 0.05, -57], yaw: Math.PI, blurb: 'long banks, vert wall, bridge', goals: [
    { kind: 'gaps', ids: ['plunge', 'kicker'], text: 'Land the Canal Plunge and the Drain Kicker Gap' },
    { kind: 'grind', rail: 'Canal Lip', secs: 3, text: 'Grind the Canal Lip for 3 seconds' }] },
  { id: 'bighalf', name: 'The Big Half', at: [100, 3.65, -17], yaw: Math.PI / 2, blurb: 'vert: pump, lip tricks, airs', goals: [
    { kind: 'air', h: 2, text: 'Air 2 m over the coping' },
    { kind: 'lips', n: 2, text: 'Lip tricks on both walls in one combo' }] },
  { id: 'pool', name: 'The Deep End', at: [92, 0.05, 66], yaw: 0, blurb: 'bowl corners, spine, diving board', goals: [
    { kind: 'gaps', ids: ['spine', 'dive'], text: 'Land the Spine Transfer and the Diving Board' },
    { kind: 'grind', rail: 'Coping', secs: 2, text: 'Grind the bowl coping for 2 seconds' }] },
  { id: 'docks', name: 'Container Docks', at: [-58, 0.05, 114], yaw: Math.PI / 2, blurb: 'container line, edges, gaps', goals: [
    { kind: 'gaps', ids: ['boxgap', 'stackdive'], combo: true, text: 'Container Gap and Stack Dive in one combo' },
    { kind: 'grind', rail: 'Container Edge', secs: 2, text: 'Grind a Container Edge for 2 seconds' }] },
  { id: 'rooftops', name: 'Shop Row Rooftops', at: [-16, 0, -40], yaw: Math.PI / 2, blurb: 'roof gaps, steam pipes', ground: true, goals: [
    { kind: 'gaps', ids: ['alley1', 'alley2', 'alley3'], n: 2, combo: true, text: 'Two alley gaps in one combo' },
    { kind: 'gaps', ids: ['piperoof'], text: 'Transfer from a Steam Pipe to the Roof Ledge' }] },
];
// put Kip on the board at a spot's start line, rolling slowly (Two-Minute Runs and Concrete Crown heats)
export function placeAt(g, q) {
  const P = g.player;
  let [x, y, z] = q.at;
  if (q.ground) y = g.world.ground(x, z, 40, { normal: new THREE.Vector3() }).y + 0.05;
  P.setMode('board', true);
  P.pos.set(x, y, z); P.vel.set(Math.sin(q.yaw) * 4, 0, Math.cos(q.yaw) * 4); P.yaw = q.yaw;
  P.state = 'air'; P.normal.set(0, 1, 0); P.groundCol = null; P.vertAir = false; P.special = null; P.pumpT = 0; P.flip = null; P.grabbing = null;
  g.moxie.pos.copy(P.pos);
  g.camRig.yaw = q.yaw; g.camRig.snap(P);
}
const TIME = 120, GOAL_BOLTS = 25;
const medal = (score) => { let m = -1; TIERS.forEach(([, s], i) => { if (score >= s) m = i; }); return m; };

export class Runs {
  constructor(game) {
    this.g = game; this.active = null;
    this.s = {}; for (const q of SPOTS) this.s[q.id] = { best: 0, medal: -1, got: [false, false] };
  }
  serialize() { return this.s; }
  load(s) { if (s) for (const k in s) if (this.s[k]) { Object.assign(this.s[k], s[k]); if (!Array.isArray(this.s[k].got)) this.s[k].got = [false, false]; } }
  st(id) { const s = this.s[id]; if (!Array.isArray(s.got)) s.got = [false, false]; return s; }
  get spotGoals() { let n = 0; for (const q of SPOTS) n += this.st(q.id).got.filter(Boolean).length; return n; }
  get spotGoalTotal() { return SPOTS.length * 2; }
  get golds() { return SPOTS.filter((q) => this.s[q.id].medal >= 2).length; }

  // pause panel: one button per spot with its best and medal
  render() {
    const el = document.querySelector('#runList'); if (!el) return;
    el.innerHTML = SPOTS.map((q) => {
      const st = this.st(q.id), m = st.medal;
      return `<button class="run" data-run="${q.id}"><span><b>${q.name}</b><small>${q.blurb}</small></span><em class="medal m${m}">${m >= 0 ? TIERS[m][0] : '—'}</em><i>${st.best ? st.best.toLocaleString() : 'no score yet'}</i><ul class="sg">${q.goals.map((o, i) => `<li class="${st.got[i] ? 'done' : ''}">${st.got[i] ? '✔' : '○'} ${o.text}</li>`).join('')}</ul></button>`;
    }).join('');
    el.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => this.pick(b.dataset.run)));
    document.querySelector('#runTiers').textContent = TIERS.map(([n, s]) => `${n} ${s.toLocaleString()}`).join(' · ');
  }
  pick(id) {
    const g = this.g;
    if (g.sessions?.active || g.missions?.challenge || g.skate?.active || g.crown?.active || g.deliveries?.active || this.active) { g.hud.toast('Finish the run you\'re on first'); return; }
    g.pause(false);
    this.start(SPOTS.find((q) => q.id === id));
  }
  start(q) {
    const g = this.g, P = g.player;
    q = SPOTS.find((s) => s.id === q.id) || q;
    placeAt(g, q);
    g.combo.reset();
    this.active = { q, t: TIME, score: 0, over: 0, gaps: new Set(), cGaps: new Set(), cRails: new Set(), cLips: new Set(), gT: 0, wasCombo: false };
    g.audio.playTrack('challenge');
    g.hud.toast(`GO! ${q.name}: two minutes, everything you bank counts`);
    this.hud();
  }
  onBank(s) { if (this.active) this.active.score += s; }
  onGap(id) { const a = this.active; if (!a) return; a.gaps.add(id); a.cGaps.add(id); this.check(); }
  // spot goals: per-run and per-combo tracking, checked every frame of a run
  track(dt) {
    const a = this.active, g = this.g, P = g.player, C = g.combo;
    if (!C.active) { if (a.wasCombo) { a.cGaps.clear(); a.cRails.clear(); a.cLips.clear(); } }
    a.wasCombo = C.active;
    if (P.state === 'grind' && P.rail) { a.cRails.add(P.rail.name); a.gRail = P.rail.name; a.gT = a.gRail === a.gPrev ? a.gT + dt : dt; a.gPrev = a.gRail; }
    else { a.gT = 0; a.gPrev = null; }
    if (P.state === 'lip' && P.lipCol) a.cLips.add(P.lipCol);
    a.airH = P.state === 'air' && P.lipSrc ? P.pos.y - P.lipSrc.y1 : 0;
    this.check();
  }
  met(o) {
    const a = this.active;
    switch (o.kind) {
      case 'gaps': { const set = o.combo ? a.cGaps : a.gaps; return o.ids.filter((id) => set.has(id)).length >= (o.n || o.ids.length); }
      case 'rails': return o.names.every((n) => a.cRails.has(n));
      case 'grind': return a.gPrev === o.rail && a.gT >= o.secs;
      case 'air': return a.airH >= o.h;
      case 'lips': return a.cLips.size >= o.n;
    }
    return false;
  }
  check() {
    const a = this.active, g = this.g; if (!a) return;
    const st = this.st(a.q.id);
    (a.q.goals || []).forEach((o, i) => {
      if (st.got[i] || !this.met(o)) return;
      st.got[i] = true; g.boltCount += GOAL_BOLTS;
      g.hud.toast(`SPOT GOAL: ${o.text} (+${GOAL_BOLTS} bolts) · ${st.got.filter(Boolean).length}/2 here`, 'good');
      g.audio.bigCollect?.(); g.input?.rumble?.(0.3, 0.4, 160);
      if (this.spotGoals >= this.spotGoalTotal) g.goals?.complete('spotAll');
      this.hud();
    });
  }
  hud() {
    const a = this.active, g = this.g; if (!a) return;
    const live = a.score + (g.combo.active ? g.combo.score : 0), m = medal(live), next = TIERS[m + 1];
    const got = this.st(a.q.id).got.filter(Boolean).length;
    const text = `${Math.round(live).toLocaleString()}${next ? ` · ${next[0]} at ${next[1].toLocaleString()}` : ' · GOLD!'} · goals ${got}/2`;
    g.hud.challengeText(true, Math.max(0, a.t), text, m >= 0, `TWO-MINUTE RUN · ${a.q.name.toUpperCase()}`);
  }
  update(dt) {
    const a = this.active, g = this.g; if (!a) return;
    if (!g.talking) a.t -= dt;
    this.track(dt);
    if (a.t <= 0) {
      // the buzzer: a combo still rolling may land (up to 8 s), then it's banked
      if (g.combo.active && a.t > -8) { this.hud(); return; }
      if (g.combo.active) g.combo.bank();
      this.end();
      return;
    }
    this.hud();
  }
  end() {
    const a = this.active, g = this.g; if (!a) return;
    this.active = null;
    g.hud.challenge(false);
    g.audio.playTrack(g.districtTrack());
    const st = this.s[a.q.id], m = medal(a.score), was = st.medal, best = a.score > st.best;
    if (best) st.best = a.score;
    let bolts = 0;
    for (let i = was + 1; i <= m; i++) bolts += TIERS[i][2];
    if (m > was) st.medal = m;
    g.boltCount += bolts;
    if (m >= 2) g.goals?.complete('runGold');
    const lines = [['Run over', `${a.q.name}: ${Math.round(a.score).toLocaleString()} points.${m >= 0 ? ` ${TIERS[m][0]}!` : ` ${TIERS[0][0]} needs ${TIERS[0][1].toLocaleString()}.`}${best ? ' New best!' : ` Best: ${st.best.toLocaleString()}.`}`]];
    if (bolts) lines.push(['Run over', `First ${TIERS[m][0].toLowerCase()} here: +${bolts} bolts.`]);
    if (m >= 0) { g.audio.bigCollect(); g.celebrate(); }
    g.dialog(lines);
    g.save();
  }
}
