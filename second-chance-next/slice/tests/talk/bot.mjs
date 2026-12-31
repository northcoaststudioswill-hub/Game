/* Somebody who plays the whole hour with a stick and eight buttons, from the first press to the last, and always does whatever has been done least.
   It never reaches into a talk or a quest: it walks, looks at what is offered, and presses. tests/talk/whole_night uses it. */
import { boot } from '../lib/boot.mjs';
export function makeBot(tried = new Map(), seed = 1) {
  let r = seed * 7919 + 13; const chance = () => (r = (r * 48271) % 2147483647) / 2147483647, log = [], count = k => tried.get(k) || 0, did = k => tried.set(k, count(k) + 1);
  const least = (list, key) => { let best = [], n = 1e9; for (const o of list) { const c = count(key(o)); if (c < n) { n = c; best = [o]; } else if (c === n) best.push(o); } const o = best[Math.floor(chance() * best.length)]; did(key(o)); return o; };
  const S = boot(null, { seed: 1000 + seed }), g = S.game, I = g.input, b = () => g.player.body, F = g.flow, rules = g.rules; let time = 0, limit = 1500, held = null, call = '';
  let drawn = 0; const step = () => { g.loop.step(1 / 60, ++drawn % 3 === 0); time += 1 / 60; if (time > limit) throw new Error(`still going after ${limit} s: ${JSON.stringify({ at: [b().x, b().y, b().z].map(v => +v.toFixed(2)), ...S.state().quest, mode: g.mode.now, talk: S.state().talk, flags: Object.keys(S.state().flags).join(' '), log: log.slice(-12) })}`); radio(); };
  const wait = s => { for (let t = 0; t < s; t += 1 / 60) step(); }, tap = (n, s = 0.05) => { I.sim(n, 1); wait(s); I.sim(n, 0); wait(0.05); }, stick = (x, y) => I.sim('move', [x, y]), until = (f, s = 30) => { for (let t = 0; t < s; t += 1 / 60) { if (f()) return true; step(); } return false; };
  /* she asks; RB, or nothing */
  function radio() { const R = g.talk.radio.now; if (!R || !R.choosing || g.talk.now) { call = ''; return; } const k = R.id + '#' + R.model.node; if (call === k) return; call = k; const v = least(['press', 'letlie'], o => k + '.' + o); if (v === 'press') held = 6; }
  const inner = g.loop.step; g.loop.step = (s, d) => { if (held !== null) { I.sim('nell', held > 0 ? 1 : 0); if (held-- <= 0) held = null; } return inner(s, d); };
  const O = F.opening;
  /* push the stick towards a place until he is there, or somebody starts talking to him */
  function walk(x, z, near = 0.35, secs = 14) { let still = 0; for (let t = 0; t < secs; t += 1 / 60) { if (O.stage === 'held' || !g.mode.is('street') && !g.mode.is('minute')) { stick(0, 0); return false; } const dx = x - b().x, dz = z - b().z, d = Math.hypot(dx, dz); if (d < near) { stick(0, 0); wait(0.1); return true; } const a = Math.atan2(dx, dz) - g.player.view.yaw, k = Math.min(1, 0.35 + d * 0.5), sl = g.player.figure.speed; still = sl < 0.2 ? still + 1 : 0; const w = still > 40 ? 1.1 : 0; if (still > 100) still = 0; stick(-Math.sin(a + w) * k, Math.cos(a + w) * k); step(); } stick(0, 0); return false; }
  const roof = () => b().y > 5.5, alley = z => z > 11.5;
  function up() { for (let i = 0; i < 5 && !roof(); i++) { if (b().y < 2.5) { if (!to(0, 19)) return; walk(0.75, 20.2, 0.2, 5); climb(3.1); } if (b().y > 2.8 && b().y < 4) { walk(2.2, 21.95, 0.22, 5); climb(6.3); } } }
  function climb(y) { if (!g.mode.is('street')) return; if (b().state !== 'climb') { if (b().y >= y) return; tap('use'); } if (b().state !== 'climb') { stick(1, 0); step(); stick(0, 0); return; } stick(0, 1); until(() => b().state !== 'climb' && b().y > y - 0.4 || !g.mode.is('street'), 9); stick(0, 0); wait(0.4); }
  function down(jump) { if (!jump) { for (let i = 0; i < 6 && b().y > 1; i++) { if (roof()) walk(3.35, 21.95, 0.25, 9); else { walk(1.9, 20.2, 0.2, 4); } if (!g.mode.is('street')) return; tap('use'); if (b().state === 'climb') { stick(0, -1); until(() => b().state !== 'climb', 9); stick(0, 0); wait(0.5); } else break; } } if (b().y > 1) { if (roof()) { walk(8.2, 12.4, 0.3, 12); walk(8.2, 10.6, 0.3, 4); } const z = b().z; for (let i = 0; i < 400 && b().y > 1 && g.mode.is('street'); i++) { const a = Math.atan2(jump === 'alley' ? -1 : 0, z < 12 ? -1 : 0) - g.player.view.yaw; stick(-Math.sin(a), Math.cos(a)); if (i % 40 === 20) tap('step'); step(); } stick(0, 0); } }
  /* along the street: the middle of the road, then the alley */
  function to(x, z) { if (roof() || b().y > 1.5) { down(least(['ladder', 'jump'], o => 'down.' + o) === 'jump'); until(() => !F.falls.on && g.mode.is('street'), 60); } if (alley(b().z) !== alley(z)) { if (alley(b().z)) { if (!walk(0.2, 14, 0.7, 14)) return false; if (!walk(0, 8.2, 0.7, 9)) return false; } else { if (Math.abs(b().x) > 2) { if (!walk(b().x, 6.6, 0.8, 9)) return false; if (!walk(0, 7.4, 0.8, 24)) return false; } if (!walk(0.2, 14, 0.7, 9)) return false; } } if (!alley(z) && Math.abs(b().x - x) > 4 && (z < 3 || z > 8 || b().z < 3 || b().z > 8)) { if (!walk(b().x, 6.4, 0.6, 6)) return false; if (!walk(x, 6.4, 0.7, 24)) return false; } return walk(x, z, 0.4, 16); }
  /* ---------- a talk: next, next, and then whatever has been tried least here. STOP may come at any line */
  function talk() {
    const id = g.talk.now.id, when = g.talk.now.stop ? least(['never', 'early', 'late'], o => 'stop.' + o) : 'never'; log.push('talk ' + id); while (g.talk.now) { const T = g.talk.now; if (T.stop && T.stop.on && !T.choosing && T.line && when !== 'never' && (when === 'early' || T.node !== 'paper')) { const k = `${id}#${T.node}:${g.content.talks[id].nodes[T.node].lines.indexOf(T.line)}`; if (least(['go', 'go2', 'stop'], o => k + '.' + o) === 'stop') { wait(0.3); tap('press'); continue; } }
      if (!T.choosing) { wait(0.62); if (g.talk.now === T && !T.choosing) tap('ok'); continue; } wait(0.45); if (!T.choosing) continue; const v = least(T.options, o => `${id}#${T.node}.${o}`);
      if (v === 'letlie') { I.sim('letlie', 1); until(() => !T.choosing || !g.talk.now, 3); I.sim('letlie', 0); wait(0.05); } else if (v === 'show') { tap('show'); if (!g.talk.picking) continue; const c = least(g.talk.picking.cards, o => `${id}#${T.node}.show.${o}`); for (let i = 0; i < 9 && g.talk.picking && g.talk.picking.cards[g.talk.picking.i] !== c; i++) { stick(1, 0); step(); stick(0, 0); wait(0.05); } tap('ok'); } else tap(v); }
  }
  function fight() { log.push('fight ' + g.fight.on); const from = time; while (g.fight.on && time - from < 150) { if (g.talk.now) { talk(); continue; } if (g.fight.dez && g.fight.men.length === 0) { step(); continue; } const p = b(); let m = null, d = 1e9; for (const q of g.fight.men) { if (q.state === 'down' || !q.body) continue; const e = Math.hypot(q.body.x - p.x, q.body.z - p.z); if (e < d) { d = e; m = q; } } if (!m || !(g.mode.is('fight') || g.mode.is('street'))) { stick(0, 0); step(); continue; } const a = Math.atan2(m.body.x - p.x, m.body.z - p.z) - g.player.view.yaw; stick(-Math.sin(a) * (d > 1.1 ? 1 : 0.2), Math.cos(a) * (d > 1.1 ? 1 : 0.2)); if (m.state === 'windup' && chance() < 0.12) tap('step'); else if (d < 1.6 && chance() < 0.2) tap('hit'); else step(); } stick(0, 0); if (g.fight.on) { log.push('gave up the fight'); g.fight.stop(); rules.run('set fought'); } }
  /* ---------- that minute */
  function minute() {
    const N = g.minute, M = N.model, all = rules.test('light:own light:otis light:iggy') || M.S.out.length; log.push('in ' + M.S.won.join(' ')); wait(least(['stay', 'go'], o => 'minute.' + o) === 'stay' ? 9 : 1);
    if (!M.ready() && !M.S.entered && least(['clerk', 'no'], o => 'minute.visit.' + o) === 'clerk' && to(-22, 3.2) && walk(-22.1, 2.2, 0.5, 6)) for (let i = 0; i < 3; i++) { tap('use'); wait(0.6); if (g.talk.now) talk(); else if (g.mode.is('menu')) { tap('back'); wait(0.3); } }
    if (!M.S.entered && M.enough() && all) {
      const who = least(M.S.won, o => 'strike.' + o); if (!M.S.out.length) { const L = M.light(who), P = who === 'own' ? [0.4, 24.4] : who === 'otis' ? [-1.2, 16.4] : L.eye[1] > 3 ? [8.2, 8.3] : [4.2, 1]; if (to(P[0], P[1])) { const e = who === 'iggy' && L.eye[1] > 3 ? null : L.eye; if (e) walk(P[0] + (e[0] - P[0]) * 0.4, P[1] + (e[2] - P[1]) * 0.4, 0.3, 4); until(() => N.near === who, 3); if (N.near === who) { I.sim('putout', 1); until(() => M.S.out.length, 3); I.sim('putout', 0); wait(0.3); } } if (!M.S.out.length) { log.push(`could not reach ${who} (near ${N.near})`); M.putOut(who); } }
      for (let i = 0; i < 9 && !M.S.entered; i++) { if (!to(-22, 3.2) || !walk(-22.1, 2.2, 0.5, 6)) { until(() => g.mode.is('minute'), 5); if (g.talk.now) talk(); } tap('use'); wait(0.4); if (g.talk.now) talk(); if (g.mode.is('menu')) { tap('back'); wait(0.3); } } if (!M.S.entered) throw new Error('Mr. Tally would not enter it'); until(() => !N.reading, 60); log.push('entered without ' + M.S.out);
    }
    for (let i = 0; i < 12 && g.layers.now === 'minute'; i++) { until(() => g.mode.is('minute'), 8); tap('leave'); wait(1.2); }
  }
  function water() { if (!to(0, 8.5)) return; for (let i = 0; i < 4 && g.layers.now === 'tonight'; i++) { I.sim('attend', 1); until(() => g.layers.now === 'minute' || !g.mode.is('street'), 5); I.sim('attend', 0); wait(0.6); } }
  /* ---------- the first two minutes */
  function pullFree() { const how = least(['hit', 'stick', 'nothing'], o => 'pull.' + o); for (let t = 0; t < 20 && O.stage === 'held'; t += 0.1) { if (how === 'hit') tap('hit'); else if (how === 'stick') { stick(0, 1); wait(0.1); } else wait(0.1); } stick(0, 0); }
  function first() {
    F.begin(); wait(0.5); tap('ok'); if (!until(() => O.stage === 'run', 8)) throw new Error('the stick never came alive: ' + O.stage); did('time.' + Math.round(time)); if (time > 5.6) throw new Error('more than five seconds to the stick'); if (least(['run', 'stand'], o => 'opening.' + o) === 'stand') { wait(9.5); until(() => !g.talk.radio.now, 20); }
    for (let i = 0; i < 9 && O.stage === 'run'; i++) walk(0, 6.6, 0.8, 9); if (O.stage !== 'held') throw new Error('nobody took hold of his coat ' + JSON.stringify([O.stage, b().x, b().z, g.player.view.yaw, g.mode.now, I.x, I.y])); pullFree(); if (O.stage !== 'loose') throw new Error('he did not get loose');
    until(() => g.mode.is('street'), 6); const why = least(['straight', 'wander'], o => 'opening.' + o); if (why === 'wander') { walk(14, 6.4, 0.8, 9); walk(2, 6, 0.8, 9); } for (let i = 0; i < 6 && O.stage === 'loose'; i++) { walk(0, 8, 0.8, 9); walk(0, 34, 0.3, 14); } if (!until(() => O.stage === 'own', 12)) throw new Error('no shot: ' + O.stage); if (least(['look', 'leave'], o => 'own.' + o) === 'leave') { until(() => g.cam.id === 'minute', 9); wait(0.5); tap('leave'); } else { until(() => g.cam.id === 'minute', 9); walk(0.6, 24.6, 0.4, 5); } if (!until(() => g.talk.now, 30)) throw new Error('Mr. Tally did not come'); talk(); until(() => !O.on, 8); if (!g.store.get('signed')) throw new Error('not signed');
  }
  /* ---------- what there is to do now, and where */
  function plans() {
    const s = n => g.store.get(n), P = [], add = (id, w, fn) => P.push({ id, w, fn }), use = (x, z, pre) => () => { if (pre) pre(); if (!(roof() ? walk(x, z, 0.5, 14) : to(x, z))) return; wait(0.2); tap('use'); wait(0.3); };
    if (rules.test('entered:friday')) { add('envelope', 0, use(-0.9, 16.6)); return P; }
    if (!s('fought')) add('men', 0, () => to(0.2, 28.4)); else if (!g.store.has('slip')) add('satchel', 0, () => { const t = g.act.things().find(q => /satchel/.test(q.id)), q = t && g.act.pos(t); if (q && to(q.x, q.z - 0.4)) { tap('use'); wait(0.4); } });
    if (!s('otis_again')) add('otis', 0, use(-0.9, 16.6)); else add('knock', 5, use(-1.3, 16.5)); if (!g.store.has('bulb')) add('bulb', 1, use(9.4, 2.9)); add('water', s('stub_been') ? 3 : 0, water); add('car', 1, use(24.9, 6.6)); add('sill', 3, use(8.4, 9.9));
    add('roof', 0, () => { up(); if (roof()) { walk(9, 21.6, 0.6, 9); if (g.people.get('iggy') && g.people.get('iggy').mover.y > 5) { if (walk(12.4, 21.2, 0.4, 9)) { tap('use'); wait(0.3); } } } }); if (!s('stood_ledge')) add('ledge', 0, () => { up(); if (roof()) { walk(8.2, 14, 0.5, 14); walk(8.2, 12.3, 0.3, 6); walk(8.2, 10.55, 0.25, 6); wait(3); } });
    if (rules.test('iggy_told stood_ledge !iggy_moved !iggy_gone')) add('doorway', 0, use(4.6, 0.9)); return P;
  }
  const B = {
    S, log, get time() { return time; }, tried, chance,
    night(o = {}) {
      if (o.skip) {} else if (o.from) { F.goto(o.from); wait(0.3); } else first(); let n = 0;
      while (!s_('hour_done')) {
        if (++n > 260) throw new Error('going round in circles: ' + JSON.stringify(S.state().quest) + log.slice(-20)); if (g.errors.length) throw new Error(g.errors[0]);
        if (g.talk.now) { talk(); continue; } if (F.falls.on) { log.push('down'); until(() => !F.falls.on, 90); continue; } if (g.fight.on && !(g.fight.rest)) { fight(); continue; } if (F.state().beat) { tap('ok'); wait(0.4); continue; }
        if (F.ending.page) { wait(1.2); tap(least(['ok', 'press'], q => 'end.' + q)); wait(1.4); continue; } if (g.layers.now === 'minute') { minute(); continue; } if (!g.mode.is('street')) { wait(0.3); continue; }
        if (g.talk.radio.now && chance() < 0.4) { until(() => !g.talk.radio.now || !g.mode.is('street'), 40); continue; } if (chance() < 0.12) { const q = least(['where', 'have', 'apart', 'no', 'tap'], z => 'ask.' + z); until(() => !g.talk.radio.now, 30); if (q === 'tap') tap('nell'); else { tap('nell', 0.5); wait(0.2); if (!g.talk.radio.asking) continue; tap({ where: 'press', have: 'show', apart: 'joke', no: 'back' }[q]); } wait(1); continue; }
        const P = plans(), p = least(P, q => 'plan.' + q.id + '@' + F.state().step); if (o.save && chance() < 0.2) { until(() => !g.talk.radio.now, 60); const r = F.save('bot'); if (r.ok) { const d = g.saves.latest(); F.load(d); log.push('loaded'); wait(0.4); } } log.push(p.id); p.fn();
      } return B;
    }
  };
  const s_ = n => g.store.get(n); return B;
}
