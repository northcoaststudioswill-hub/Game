// Two players mash buttons and wander, hopping around town and indoors. Logs any errors with where they happened.
import { start } from './common.mjs';
const seed = +(process.env.SEED || 1); let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
const S = await start({ W: +(process.env.W || 1280), H: +(process.env.H || 720), mobile: !!process.env.MOBILE }); const g = S.g, out = S.out;
const errs = []; const origErr = console.error;
const mins = +(process.env.MINS || 4);
const BTN = ['a', 'b', 'x', 'y', 'lb', 'rb', 'down', 'left', 'right', 'up', 'menu', 'view', 'lt', 'rt'];
const spots = Object.values(g.world.buildings).filter((b) => b.door).map((b) => b.door);
let lastErrN = 0;
const prof = {}; let frameSys = [];
if (process.env.PROF) for (const [k, o] of Object.entries(g)) { if (!o || typeof o !== 'object' || typeof o.update !== 'function' || o === g) continue; const f = o.update; o.update = function (...a) { const t0 = Number(process.hrtime.bigint()) / 1e6; try { return f.apply(this, a); } finally { const dt = Number(process.hrtime.bigint()) / 1e6 - t0; const r = prof[k] || (prof[k] = { n: 0, tot: 0, max: 0, over: 0 }); r.n++; r.tot += dt; if (dt > r.max) r.max = dt; if (dt > 8) { r.over++; frameSys.push(k + ':' + dt.toFixed(0)); } } }; }
const slow = [];
for (let f = 0; f < mins * 3600; f++) {
  if (f % 1800 === 900) { // every 30 s: can each player back out of everything and walk away?
    for (const slot of [0, 1]) { const p = S.P(slot); if (!p) continue; S.stick(slot, 0, 0); }
    for (let k = 0; k < 8; k++) { for (const slot of [0, 1]) if (S.P(slot)) S.press(slot, 'b', 2); S.step(12); }
    const at = [0, 1].map((k) => S.P(k) && S.P(k).pos.clone()); const v0 = S.P(0) && S.P(0).mode;
    for (const slot of [0, 1]) if (S.P(slot)) S.stick(slot, 0.3, -1); S.step(120); for (const slot of [0, 1]) if (S.P(slot)) S.stick(slot, 0, 0);
    for (const k of [0, 1]) { const p = S.P(k); if (!p || !at[k]) continue; const d = Math.hypot(p.pos.x - at[k].x, p.pos.z - at[k].z);
      if (d < 0.5 && p.mode !== 'vehicle' && p.mode !== 'ko') out(`STUCK? P${k + 1} moved ${d.toFixed(2)} m after backing out: ${S.st(k)} emote=${p.emote} court=${!!p.court} photo=${!!p.photo} carry=${!!p.carry} fishing=${!!p.fishing} paint=${!!(g.pastimes.paint[k])} kite=${!!g.pastimes.kites[k]} build=${!!(g.builder && g.builder.st && g.builder.st[k])}`);
        if (d < 0.5 && process.env.DIAG && !p.dialog) { S.stick(k, 0.3, -1); S.step(2); out(`  diag2 t=${(f/60).toFixed(0)}s src=${p.source} lost=${p.lostController} mx=${p.input.mx} my=${p.input.my} grace=${p.uiGrace} menu=${p.menuOpen} uiBox=${!!p.uiBox} cut=${!!g.cutscene} paused=${g.paused} dev=${!!(g.device && g.device.open && g.device.open[k])} vel=${p.vel ? p.vel.length().toFixed(2) : '?'} grounded=${p.grounded} sit=${p.sitting||''} anim=${p.ch && p.ch.anim}`); S.stick(k, 0, 0); }
        if (d < 0.5 && process.env.DIAG && p.dialog) { const dd = p.dialog; out(`  diag grace=${dd.grace} src=${JSON.stringify(p.source)} menu=${p.menuOpen} uiBox=${!!p.uiBox} cut=${!!g.cutscene} paused=${g.paused} slot=${p.slot} idx=${g.players.indexOf(p)}`); S.set(k, 'b', true); for (let i = 0; i < 3; i++) { S.step(1); out(`  f${i} back=${p.input.pressed.back} dlg=${p.dialog && p.dialog.title}`); } S.set(k, 'b', false); S.step(3); } }
    f += 216;
  }
  if (f % 600 === 0) { // every 10 s, maybe hop somewhere
    const r = rnd();
    if (process.env.ROOMS && r < 0.5) { const ids = Object.keys(g.interiors.list); const id = ids[Math.floor(rnd() * ids.length)]; for (const k of [0, 1]) if (S.P(k) && (k === 0 || rnd() < 0.8)) { try { g.interiors.enter(S.P(k), id); } catch (e) { out('enter ' + id + ' ' + e.message); } } }
    else if (r < 0.35) { const d = spots[Math.floor(rnd() * spots.length)]; S.place(0, d.x + 2, d.z + 2); if (S.P(1)) S.place(1, d.x + 3, d.z + 2.5); }
    else if (r < 0.5) { const d = spots[Math.floor(rnd() * spots.length)], k = Math.floor(rnd() * 2); if (S.P(k)) S.place(k, d.x + 2, d.z + 2); }
    if (rnd() < 0.2) g.state.hour = (g.state.hour + rnd() * 6) % 24;
  }
  for (const slot of [0, 1]) {
    if (!S.P(slot)) { if (rnd() < 0.01) S.press(1, 'menu'); continue; }
    if (rnd() < 0.04) S.stick(slot, rnd() * 2 - 1, rnd() * 2 - 1);
    if (rnd() < 0.01) S.look(slot, rnd() * 2 - 1, 0); else if (rnd() < 0.02) S.look(slot, 0, 0);
    if (rnd() < 0.05) { const b = BTN[Math.floor(rnd() * BTN.length)]; if (b === 'menu' && rnd() < 0.7) continue; S.press(slot, b, 2 + Math.floor(rnd() * 6)); }
    if (rnd() < 0.002 && slot === 1 && g.players.filter(Boolean).length > 1) { g.saveNow(true); g.removePlayer(1); }
  }
  { const t0 = Number(process.hrtime.bigint()) / 1e6; frameSys = []; S.step(1); const ft = Number(process.hrtime.bigint()) / 1e6 - t0; if (process.env.PROF && ft > 33) slow.push(`${(f / 60).toFixed(0)}s ${ft.toFixed(0)}ms ${frameSys.join(' ')} | P1 ${S.st(0).slice(0, 60)}`); }
  const n = g.playtest.errors.length + S.errors.length;
  if (n > lastErrN) { lastErrN = n; out(`ERROR at ${(f / 60).toFixed(0)}s: ${JSON.stringify(g.playtest.errors.concat(S.errors).slice(-1)).slice(0, 600)} | P1 ${S.st(0)} | P2 ${S.P(1) ? S.st(1) : '-'}`); }
}
if (process.env.PROF) { out('slow frames: ' + slow.length); for (const l of slow.slice(0, 25)) out('  ' + l); for (const [k, r] of Object.entries(prof).sort((a, b) => b[1].max - a[1].max).slice(0, 15)) out(`  ${k}: avg ${(r.tot / r.n).toFixed(2)} max ${r.max.toFixed(1)} over8 ${r.over}`); }
out(`done seed ${seed}: ${lastErrN} errors; players ${g.players.filter(Boolean).length}; ${S.views()}`);
