// Playing the fourth ring: the nights he remembers on it (ring.js, canon text), the landing behind the painted
// line, and the three things done with the hands. OURS: the count at the pipe, calling the wheel, and how the
// book is laid out on the screen. The words are canon's.
import { Voice } from './voice.js';
import { RING, SERVICE, BOOK, ERAS, FINDS, NOTICED_MAX, NOTICED_START, playOf, nearOf } from './ring.js';

const WHO = { 'A clerk of the fourth ring': 'clerk4', Sable: 'sable', 'Kestrel Dray': 'kestrel', 'A valve hand': 'svc1', 'A woman with plates': 'svc2', 'A lamp trimmer': 'svc3' };
// where they are on the landing (OURS): the valve hand side-on to the wall with a palm on the next pipe along; the woman coming
// from the kitchens with her plates; the trimmer up at the last lamp but one, his back to whoever comes
const SVC_CAST = (h) => { const at = (id) => h.spots.find(q => q.id === id).at; return [
  { who: 'svc1', x: at('svcwheel')[0] + 1.17, z: -1.62, face: -1.25, pose: 'lay', look: 'wheel' },
  { who: 'svc2', x: at('svcplates')[0] - 0.95, z: 0.05, face: 'ring', pose: 'carry' },
  { who: 'svc3', x: at('svctrim')[0] + 0.32, z: -1.5, face: 2.5, pose: 'trim', look: 'wick' }]; };

const SVC_WHO = { wheel: 'svc1', plates: 'svc2', trimmer: 'svc3' };
export function ringState(L) {
  if (!L.ring || typeof L.ring !== 'object') L.ring = {};
  const R = L.ring; R.v = R.v || {}; R.finds = R.finds || []; R.flags = R.flags || {}; R.svc = R.svc || {}; if (R.noticed == null) R.noticed = NOTICED_START;
  return R;
}
// for the ledger: how much of the ring has come back
export function ringTally(L) {
  const R = ringState(L); let got = 0, all = 0;
  for (const id in RING) { all += RING[id].visits.length; got += Math.min(RING[id].visits.length, R.v[id] || 0); }
  all += 1; got += R.svc.done ? 1 : 0;
  return { got, all, noticed: R.noticed, max: NOTICED_MAX, finds: R.finds.map(f => FINDS[f]), findsAll: Object.keys(FINDS).length, book: !!R.book };
}
export const ringDone = (L, id) => (ringState(L).v[id] || 0) >= RING[id].visits.length;

export function makeRing({ G, ui, input, Audio, wait, save, note, near }) {
  const hub = () => G.hub, st = () => ringState(G.ledger);
  const T = { tap: false, busy: false, key: null, auto: false };
  // ---- the meter: what the ring has noticed (canon's NOTICED, 0 to 6)
  let chip = null;
  const meter = (show) => {
    if (!chip) { const s = document.createElement('style'); s.textContent = `#noticed{position:fixed;width:max-content;max-width:96vw;box-sizing:border-box;left:50%;top:max(6px,calc(16vh - 30px));padding:2px 10px;background:rgba(8,6,4,.45);transform:translateX(-50%);z-index:12;font:600 11px ui-monospace,Menlo,monospace;letter-spacing:.2em;color:#f2ead6;text-shadow:0 1px 3px #000;opacity:0;transition:opacity .4s;pointer-events:none;text-align:center}#noticed.show{opacity:1}#noticed i{display:inline-block;width:14px;height:6px;margin:0 2px;border:1px solid rgba(242,234,214,.8);box-sizing:border-box;vertical-align:middle}#noticed i.on{background:#e8c25a;border-color:#e8c25a}#noticed .era{display:block;margin-top:5px;opacity:.75;letter-spacing:.14em}
      #bookp{position:fixed;inset:0;z-index:30;display:none;place-items:center;background:rgba(10,8,6,.72)}#bookp.show{display:grid}
      #bookp .pg{width:min(820px,94vw);max-height:92vh;overflow:auto;box-sizing:border-box;padding:18px 26px;border:1px solid #8d7f62;background:linear-gradient(180deg,var(--paper),var(--paper2));color:var(--ink);box-shadow:0 18px 60px rgba(0,0,0,.7);transform:rotate(.3deg)}
      #bookp h2{margin:0 0 2px;font-weight:500;letter-spacing:.18em;font-size:20px}#bookp .lbl{font:600 11px ui-monospace,monospace;letter-spacing:.16em;text-transform:uppercase;opacity:.7}
      #bookp p{margin:8px 0;font-size:14.5px;line-height:1.5}
      #bookp .cols{display:grid;grid-template-columns:1fr 1fr;gap:22px;margin-top:10px}
      #bookp .row{display:flex;justify-content:space-between;align-items:baseline;gap:8px;padding:6px 8px;border-bottom:1px dotted rgba(29,24,18,.45);font-size:15px;cursor:pointer;border-left:3px solid transparent}
      #bookp .row.sel{border-left-color:var(--red);background:rgba(142,42,30,.08)}#bookp .row b{font:600 13px ui-monospace,monospace}
      #bookp .row .to{font:600 10.5px ui-monospace,monospace;letter-spacing:.1em;opacity:.75;margin-left:auto;margin-right:10px}
      #bookp .tier{padding:7px 8px;border-bottom:1px dotted rgba(29,24,18,.45);font-size:15px}#bookp .tier s{opacity:.55}
      #bookp .tier .n{float:right;font:600 13px ui-monospace,monospace}#bookp .tier.ok .n{color:#2a6a3a}#bookp .tier.over .n{color:var(--red)}
      #bookp .tier small{display:block;font:500 11px ui-monospace,monospace;letter-spacing:.06em;opacity:.7;margin-top:2px}
      #bookp .last{margin-top:14px;padding:8px 10px;border:1px solid rgba(29,24,18,.4);font-size:16px;color:var(--red);transition:color 1.2s}#bookp .last.black{color:var(--ink)}
      #bookp .bar{height:5px;background:rgba(29,24,18,.15);margin-top:6px}#bookp .bar i{display:block;height:100%;width:0;background:var(--ink)}
      #bookp .how{margin-top:12px;font:500 11.5px ui-monospace,monospace;letter-spacing:.06em;opacity:.8}`; document.head.appendChild(s);
      chip = document.createElement('div'); chip.id = 'noticed'; document.body.appendChild(chip); }
    chip.classList.toggle('show', !!show); if (!show) return;
    const v = st().noticed; chip.innerHTML = `NOTICED ${Array.from({ length: NOTICED_MAX }, (_, i) => `<i class="${i < v ? 'on' : ''}"></i>`).join('')}${typeof show === 'string' ? `<span class="era">${show}</span>` : ''}`;
  };
  // a small thing that happens partway through a line; pressed past, it happens at the end of it
  const props = []; const later = (s, fn, pic) => props.push({ at: G.t + s, fn, pic }), runProps = (all) => { for (let i = props.length - 1; i >= 0; i--) if (all || G.t >= props[i].at) { const p = props.splice(i, 1)[0]; if (!all || !p.pic) p.fn(); } };   // a picture not yet come to is let go
  // ---- a line at a time; a press goes on
  const line = async (who, text) => {
    const id = WHO[who] || (who === 'A porter' ? (hub().who('porter1')?.on ? 'porter1' : 'porter2') : null);
    // how it is played (ring.js, PLAY): the face, the hands, where everyone looks, and the shot. With nothing written, the speaker's face
    let A = playOf(who, text); const H = hub(), low = text === 'Brennick.' && !st().flags.valve;   // the branch where he says it to the pipe, once he thinks nobody is listening
    if (low) A = { ...A, cam: { on: 'svc1', az: -60, d: 1.2 }, look: 'pipe', f: 'plain', k: { f: 'mask', look: 'floor' } };
    H.shot(A?.cam ? (A.cam.pt ? { ...A.cam, pt: [T.org[0] + A.cam.pt[0], A.cam.pt[1], T.org[1] + A.cam.pt[2]] } : A.cam) : id || (who === 'Kael' ? 'k' : 'two'));
    H.speak(id || (who === 'Kael' ? 'kael' : null), text, A);
    if (A?.behind) H.behind(true);
    if (A?.shutter) later(A.shutter, () => { H.stall(false); H.gone('sable'); });
    if (A?.bare != null) later(A.bare, () => H.ungloved(true)); if (A?.glove != null) later(A.glove, () => { H.ungloved(false); H.palm(false); });
    ui.sub(who, text); Audio.play('line'); T.tap = false; note?.(T.ctx, who, text);
    const t0 = G.t, dur = Math.max(Math.min(11, Math.max(2.8, 1.2 + text.length * 0.06)), Voice.len(who, text) + 0.6);
    for (const [k, n, a, b] of nearOf(text) || []) { if (a) later(a * dur, () => near.show(k, n, (b - a) * dur), true); else near.show(k, n, b * dur); if (b < 1) later(b * dur, () => { if (near.is(k, n)) near.hide(); }, true); }
    await new Promise(res => { const k = () => { runProps(false); named(); return (T.tap && G.t - t0 > 0.35) || (T.auto && G.t - t0 > 0.1) || (G.t - t0 > dur && (G.t - t0 > dur + 4 || !Voice.busy())) ? res() : setTimeout(k, 30); }; k(); });   // his recording may start late (its bundle loading): the line waits for it
    runProps(true); near.hide(); ui.sub(null); hub().speak(null); await wait(0.1);
  };
  const choose = (opts) => new Promise(res => { G.mode = 'ringchoice'; ui.mode = input.mode;
    ui.choice('THE FOURTH RING', 'What he did.', opts.map(o => ({ name: o.t, line: null, text: '' })), (i) => { G.mode = 'ring'; res(opts[i]); });
    if (T.auto) setTimeout(() => ui.choicePick(T.pick ?? 0), 600); });
  const named = () => { if (T.named && G.t > T.named) { T.named = 0; ui.where(null); meter(true); } };
  const notice = (d) => { T.named = 0; ui.where(null); const R = st(), v = Math.max(0, Math.min(NOTICED_MAX, R.noticed + d)); if (v !== R.noticed) Audio.play(d > 0 ? 'heart' : 'ok'); R.noticed = v; meter(true); };
  async function say(lines, ctx = {}) {
    for (const L of lines) {
      if (Array.isArray(L)) { await line(L[0], L[1]); continue; }
      if (L.choice) {
        const o = await choose(L.choice);
        if (o.s) notice(o.s);
        if (o.flag) st().flags[o.flag[0]] = o.flag[1];
        if (o.turn && ctx.first && !playOf(null, o.then?.[0]?.[1] || '')) hub().faceTo(ctx.first);
        if (o.bow) hub().bow(true);
        await say(o.then, ctx); continue; }
      if (L.find) { const R = st(); if (!R.finds.includes(L.find)) { R.finds.push(L.find); Audio.play('remember'); ui.sub(null, `<span style="letter-spacing:.18em;font-size:.8em">FOUND</span><br>${FINDS[L.find]}`, { hint: true }); await wait(1.8); ui.sub(null); } continue; }
      if (L.fx === 'bell') { hub().shot({ on: 'wide' }); hub().direct('k', { turn: 0, f: 'worry 0.8:mask', look: '-' }); hub().bell(L.n); Audio.play('ring', L.n); await wait(0.5 + 0.6 * L.n); }
      else if (L.fx === 'kneel') { if (!L.v) hub().shot({ on: 'wide' }); hub().castPose(/porter/, L.v ? 'kneel' : null); Audio.play(L.v ? 'land' : 'jump'); await wait(0.7); }
      else if (L.fx === 'bow') { hub().castPose(/clerk/, L.v ? 'bow' : null); if (!L.v) hub().bow(false); await wait(0.3); }
      else if (L.fx === 'heard') { Audio.play('heart'); st().svc.heard = 1; await wait(0.8); }
      else if (L.do === 'pipe') await pipe();
      else if (L.do === 'valve') await valve();
    }
  }
  // the pictures a visit will want, made while the screen is dark
  const ahead = (ls) => { const ks = new Set(), go = (a) => { for (const l of a || []) { if (Array.isArray(l)) for (const q of nearOf(l[1]) || []) ks.add(q[0]); else if (l.choice) l.choice.forEach(o => go(o.then)); } }; go(ls); if (ks.size) near.warm([...ks].slice(0, 3)); };
  const begin = () => { G.mode = 'ring'; T.busy = true; hub().stop(); ui.desk(false); ui.hubPrompt(null); input.showTouch(false); };
  const end = () => { T.busy = false; near.drop(); T.era = null; T.named = 0; T.wide = false; meter(false); ui.sub(null); hub().talk(null); hub().rest(); save(); G.mode = 'hub'; G.hubT = G.t; if (!hub().inLand) ui.desk(true); input.showTouch(!!input.touch && (input.mode === 'touch' || matchMedia('(pointer: coarse)').matches), true); };

  // ---- a thing on the ring: the next night it has not yet given
  async function scene(spot) {
    if (T.busy || G.mode !== 'hub') return;
    const def = RING[spot.ring], R = st(), n = R.v[spot.ring] || 0, H = hub();
    begin(); H.face(spot.face); H.begin(spot.at, def.visits?.[n]?.era); T.org = spot.at;
    T.ctx = { key: `ring/${spot.ring}`, kind: 'spot', label: spot.label, where: 'The fourth ring' };
    if (n >= def.visits.length) {   // all given: what is there now
      const last = def.visits[def.visits.length - 1], ls = def.again || (typeof last.lines === 'function' ? last.lines(R.flags, R.noticed) : last.lines).filter(l => Array.isArray(l) && !l[0]).slice(-1);
      H.talk(true); await say(ls); return end();
    }
    const v = def.visits[n], lines = typeof v.lines === 'function' ? v.lines(R.flags, R.noticed) : v.lines, cast = v.cast || [];
    T.era = ERAS[v.era];
    if (!cast.length) ahead(lines);
    if (cast.length) {
      ui.setVeil(true); await wait(0.5); ahead(lines);
      H.place(spot.at[0], spot.at[1]); await H.cast(cast, spot.at); if (spot.ring === 'stall') H.stall(true);   // he stands on the spot, so nobody is cast into him
      if (v.at) { H.place(spot.at[0] + v.at[0], spot.at[1] + v.at[1]); H.face(v.at[2] * Math.PI / 180); } else if (!v.front) H.faceTo(cast[0].who);
      T.org = v.at ? [spot.at[0] + v.at[0], spot.at[1] + v.at[1]] : spot.at;
      T.wide = !!v.wide; H.shot(v.wide ? { on: 'wide' } : { on: 'two' }); ui.setVeil(false);
    }
    T.ctx = { key: `ring/${spot.ring}`, kind: 'spot', label: spot.label, where: 'The fourth ring' };
    // the name of the place and the year first, then the meter where they stood: on a short screen the two sat on each other
    T.spot = spot; ui.where('The fourth ring', T.era); T.named = G.t + 3; await wait(cast.length ? 0.9 : 0.4);
    await say(lines, { first: cast[0]?.who });
    R.v[spot.ring] = n + 1; ui.where(null);
    if (cast.length) { ui.setVeil(true); await wait(0.5); H.castClear(); H.stall(false); H.bow(false); H.palm(false); H.place(spot.at[0], spot.at[1]); H.face(spot.face); ui.setVeil(false); }
    end();
  }
  // ---- behind the painted line
  async function service(spot) {
    if (T.busy || G.mode !== 'hub') return;
    const H = hub(), R = st(), k = spot.svc;
    T.ctx = { key: `svc/${k}`, kind: 'spot', label: spot.label, where: 'Behind the painted line' };
    begin();
    if (k === 'enter') {
      T.era = 'Behind the painted line'; ui.setVeil(true); await wait(0.6); ahead(SERVICE.open);
      H.go('land'); await H.cast(SVC_CAST(H), [0, 0]); H.wheel(0, -0.9); { const p = H.clerk.root.position; T.org = [p.x, p.z]; H.begin(T.org); }
      ui.card(SERVICE.title, SERVICE.sub, 2.4); await wait(1.2); ui.setVeil(false); await wait(1.0);
      await say(SERVICE.open); R.svc.heard = 0; R.svc.said = {};
      return end();
    }
    if (k === 'back') {
      T.org = spot.at; H.begin(spot.at); await say(SERVICE.back(R.svc.heard)); R.svc.done = 1;
      ui.setVeil(true); await wait(0.6); H.castClear(); H.go('ring'); ui.setVeil(false);
      return end();
    }
    ahead(SERVICE[k].first); const d = SERVICE[k], said = R.svc.said || (R.svc.said = {});
    T.org = spot.at; H.begin(spot.at); if (SVC_WHO[k]) H.place(spot.at[0] - (k === 'trimmer' ? 0.62 : 0), spot.at[1]); H.face(spot.face);
    if (k === 'wheel' || k === 'plates') H.faceTo(SVC_WHO[k]);
    await say(said[k] && d.again ? d.again : said[k] ? d.first.filter(Array.isArray).slice(-1) : d.first);
    said[k] = 1; H.behind(false); end();
  }
  // ---- her hand on the riser, and his: four beats and a catch. Press on the catch, three times
  async function pipe() {
    const H = hub(); H.ungloved(true); H.direct('k', { turn: 100, look: 'pipe', f: 'plain' }); H.place(H.riserX - 0.45, -1.62); H.face(1.75); H.palm(true); H.shot({ on: 'two', d: 1.8, az: 6 }); H.direct('kestrel', { f: 'eager', look: 'k' });
    T.key = null; const per = 0.46, t0 = performance.now() / 1000 + 0.6; let got = 0, lastSlot = -1, hitSlot = -1, hm = '';
    const draw = (b) => { ui.sub(null, `${[0, 1, 2, 3, 4].map(i => `<span style="display:inline-block;width:14px;height:14px;margin:0 5px;border-radius:50%;border:2px solid #f2ead6;${i === 4 ? 'border-style:dashed;' : ''}background:${i === b ? (i === 4 ? '#e8c25a' : '#f2ead6') : 'transparent'}"></span>`).join('')}<br><span style="font-size:.8em;letter-spacing:.16em">FOUR BEATS AND A CATCH · ${ui.keys('{strike}', input.mode)} ON THE CATCH · ${got} OF 3</span>`, { hint: true }); };
    await new Promise(res => { const k = () => {
      const t = performance.now() / 1000 - t0, slot = Math.floor(t / per), b = ((slot % 5) + 5) % 5;
      if (slot !== lastSlot && t >= 0) { lastSlot = slot; if (b < 4) Audio.play('pulse'); else Audio.play('hitch'); draw(b); if (T.auto && b === 4) T.key = 'strike'; }
      if (hm !== input.mode) { hm = input.mode; draw(b); }
      if (T.key) { const near = Math.round(t / per - 0.5), nb = ((near % 5) + 5) % 5, off = Math.abs(t / per - 0.5 - near);
        if (nb === 4 && off < 0.45 && near !== hitSlot) { hitSlot = near; got++; Audio.play('ok'); draw(b); } else if (nb !== 4) { Audio.play('back'); }
        T.key = null; }
      if (got >= 3 || t > 40) return res(); setTimeout(k, 16); }; k(); });
    ui.sub(null); await wait(0.3);
  }
  // ---- back it a quarter, let it settle, then close: hold, let go, hold
  async function valve() {
    const H = hub(); H.direct('svc1', { pose: 'work', turn: -118, look: 'wheel', f: 'plain' }); H.direct('k', { look: 'wheel', f: 'plain' }); H.shot({ on: 'two', d: 1.9 }); input.showTouch(!!input.touch && (input.mode === 'touch' || matchMedia('(pointer: coarse)').matches), true);
    let ph = 0, a = 0, settle = 0, lt = G.t, hm = '', cl = 0;
    const NAMES = ['BACK IT A QUARTER', 'LET IT SETTLE', 'THEN CLOSE'], HOW = () => [`HOLD ${ui.keys('{strike}', input.mode)}`, 'LET GO', `HOLD ${ui.keys('{strike}', input.mode)}`];
    const draw = () => ui.sub(null, `${NAMES.map((nm, i) => `<span style="opacity:${i === ph ? 1 : i < ph ? 0.55 : 0.3};margin:0 8px;letter-spacing:.14em;font-size:.85em">${i < ph ? '✓ ' : ''}${nm}</span>`).join('')}<br><span style="font-size:.8em;letter-spacing:.16em">${HOW()[Math.min(ph, 2)]}</span>`, { hint: true });
    draw();
    await new Promise(res => { const k = () => {
      const dt = Math.min(0.1, G.t - lt); lt = G.t;
      const on = input.held('strike') || input.held('jump') || (T.auto && ph !== 1);
      if (hm !== input.mode) { hm = input.mode; draw(); }
      if (on && ph !== 1 && (cl += dt) > 0.25) { cl = 0; Audio.play('wheel'); }
      if (ph === 0) { a = Math.max(-Math.PI / 2, a - (on ? 1.3 : -0.5) * dt); if (a > 0) a = 0; H.wheel(a, -0.9 + Math.sin(G.t * 30) * 0.08); if (a <= -Math.PI / 2 + 0.01) { ph = 1; settle = 0; Audio.play('breath'); draw(); } }
      else if (ph === 1) { settle = on ? 0 : settle + dt; H.wheel(a, -0.9 + Math.sin(G.t * 22) * 0.3 * Math.max(0, 1 - settle / 1.4) + settle * 0.25); if (settle > 1.5) { ph = 2; Audio.play('ok'); draw(); } }
      else { a = Math.min(Math.PI * 0.75, a + (on ? 1.9 : 0) * dt); H.wheel(a, -0.5 + (a + Math.PI / 2) * 0.22); if (a >= Math.PI * 0.75 - 0.01) return res(); }
      setTimeout(k, 16); }; k(); });
    input.showTouch(false); ui.sub(null); H.wheel(Math.PI * 0.75, 0.05); Audio.play('water'); await wait(0.5);
  }
  // ---- the book: the Array board's copy. Carry the days across
  let bp = null;
  async function book() {
    if (T.busy || G.mode !== 'hub') return;
    const R = st(); begin(); G.mode = 'ringbook'; hub().talk(true);
    if (!bp) { bp = document.createElement('div'); bp.id = 'bookp'; document.body.appendChild(bp); meter(false); }
    const B = { to: BOOK.rings.map(() => -1), i: 0, done: !!R.book, hold: 0, written: !!R.book };
    if (B.done) B.to = solve();
    const sum = (t) => BOOK.rings.reduce((s, r, i) => s + (B.to[i] === t ? r[1] : 0), 0), bal = () => BOOK.tiers.every((t, k) => sum(k) === t[1]);
    const draw = () => {
      const pad = input.mode === 'pad', ok = bal();
      bp.innerHTML = `<div class="pg"><div class="lbl">The night before the Stair · the Array board's own copy</div><h2>THE COUNT</h2>
        <p>Her engineers set the banks from this book. Carry the days across it, so that every tier is sent what it is owed. The Spire's rings give up what they were hoarding.</p>
        <div class="cols"><div><div class="lbl">Hoarded · days of air</div>${BOOK.rings.map((r, i) => `<div class="row ${i === B.i && !ok ? 'sel' : ''}" data-i="${i}"><span>${r[0]}</span><span class="to">${B.to[i] < 0 ? '' : '→ ' + BOOK.tiers[B.to[i]][0].toUpperCase()}</span><b>${r[1]}</b></div>`).join('')}</div>
        <div><div class="lbl">Owed</div>${BOOK.tiers.map((t, k) => { const s = sum(k); return `<div class="tier ${s === t[1] ? 'ok' : s > t[1] ? 'over' : ''}"><span class="n">${s} / ${t[1]}</span>${t[2] && s !== t[1] ? `<s>${t[0]}</s><small>${t[2]}</small>` : `${t[0]}${t[2] && s === t[1] ? '<small>Written back in.</small>' : ''}`}</div>`; }).join('')}</div></div>
        <div class="last ${B.written ? 'black' : ''}">${BOOK.last}<div class="bar"><i style="width:${Math.round(B.hold * 100)}%"></i></div></div>
        <div class="how">${B.written ? `The banks turn to the new figures at first bell. · ${pad ? '<span class="k pa B">B</span> close' : input.mode === 'touch' ? 'tap here to close' : '<span class="k">C</span> close'}` : ok ? `The last red line is his own. Hold ${ui.keys('{strike}', input.mode)} to write it in black.` : input.mode === 'touch' ? 'Tap a line to carry it to the next tier · tap here to close' : `${pad ? '<span class="k st">L</span>' : '<span class="k w">W</span><span class="k w">S</span>'} a line · ${pad ? '<span class="k pa A">A</span>' : '<span class="k m">ENTER</span>'} carry it to the next tier · ${pad ? '<span class="k pa B">B</span>' : '<span class="k">C</span>'} close`}</div></div>`;
      bp.querySelectorAll('.row').forEach(e => e.onclick = () => { B.i = +e.dataset.i; B.carry(); }); const la = bp.querySelector('.last'); la.style.touchAction = 'none'; la.style.userSelect = 'none'; la.onpointerdown = () => { B.press = true; }; la.onpointerup = la.onpointerleave = la.onpointercancel = () => { B.press = false; }; bp.querySelector('.how').onclick = () => B.close?.();
    };
    B.carry = () => { if (bal()) return; B.to[B.i] = B.to[B.i] >= BOOK.tiers.length - 1 ? -1 : B.to[B.i] + 1; Audio.play('page'); if (bal()) Audio.play('remember'); draw(); };
    B.move = (d) => { if (bal()) return; const n = BOOK.rings.length; B.i = (B.i + d + n) % n; Audio.play('move'); draw(); };
    T.book = B; draw(); bp.classList.add('show'); B.mode = input.mode;
    let lt = performance.now();
    await new Promise(res => { B.close = res; const k = () => {
      if (!T.book) return;
      const now = performance.now(), dt = (now - lt) / 1000; lt = now;
      if (B.mode !== input.mode) { B.mode = input.mode; draw(); }
      if (T.auto && !bal()) { B.to = solve(); draw(); }
      if (bal() && !B.written) { const on = input.held('strike') || input.held('jump') || T.auto || B.press; const h = Math.max(0, Math.min(1, B.hold + (on ? 0.55 : -0.4) * dt)); if (h !== B.hold) { B.hold = h; bp.querySelector('.bar i').style.width = Math.round(h * 100) + '%'; }
        if (h >= 1) { B.written = true; R.book = 1; Audio.play('remember'); draw(); if (T.auto) setTimeout(res, 500); } }
      setTimeout(k, 30); }; k(); });
    T.book = null; bp.classList.remove('show'); end();
  }
  function solve() { const n = BOOK.rings.length, T3 = BOOK.tiers.length; for (let m = 0; m < T3 ** n; m++) { const to = []; let q = m; for (let i = 0; i < n; i++) { to.push(q % T3); q = Math.floor(q / T3); } if (BOOK.tiers.every((t, k) => BOOK.rings.reduce((s, r, i) => s + (to[i] === k ? r[1] : 0), 0) === t[1])) return to; } return BOOK.rings.map(() => -1); }

  // ---- every frame, from the hub's part of the loop
  let nav = false;
  T.tick = (pressed) => {
    if (G.mode === 'ring') { if (pressed.has('confirm') || pressed.has('strike') || pressed.has('dodge')) T.tap = true; if (pressed.has('strike') || pressed.has('confirm')) T.key = 'strike'; }
    else if (G.mode === 'ringchoice') {
      if (input.mode !== ui.mode) { ui.mode = input.mode; if (ui.mode === 'pad' && ui.choiceI < 0) ui.choiceSel(0); }
      const mx = input.move.x, my = input.move.y, d = Math.abs(mx) > 0.5 ? Math.sign(mx) : Math.abs(my) > 0.5 ? Math.sign(my) : 0;
      if (d) { if (!nav) { nav = true; ui.choiceSel(ui.choiceI < 0 ? 0 : ui.choiceI + d); } } else nav = false;
      if (pressed.has('confirm') || pressed.has('strike') || (pressed.has('dodge') && !pressed.has('back'))) { if (ui.choiceI >= 0) ui.choicePick(ui.choiceI); else ui.choiceSel(0); }   // the first press marks a slip, the next takes it; the pad's B takes nothing
    } else if (G.mode === 'ringbook' && T.book) {
      const B = T.book, my = input.move.y;
      if (Math.abs(my) > 0.5) { if (!nav) { nav = true; B.move(my > 0 ? 1 : -1); } } else nav = false;
      if (pressed.has('confirm')) B.carry();
      else if (pressed.has('kick') || pressed.has('back') || pressed.has('pause')) B.close();
    }
  };
  T.scene = scene; T.service = service; T.book = null; T.openBook = book;
  return T;
}
