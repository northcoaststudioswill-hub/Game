// OOPS IN ADVANCE: the dev menu, for testing levels.
// It's for building the game, not for players: it only exists with ?dev on the end of the address.
// Then the ` key (left of 1) or View+LB opens it, and phones get a DEV button.
// While dev mode is on: N skips to the next act, B jumps to the boss, ` opens the menu again.
'use strict';
const DEV = Object.assign({ on: false, god: false, lives: false, unlock: false, ep: 0, act: 0, at: 0, sel: 0 }, (() => { try { return JSON.parse(localStorage.getItem('oia-dev')) || {}; } catch (_) { return {}; } })());
const DEV_AT = [0, 0.25, 0.5, 0.75, 0.9];
const devSave = () => { try { localStorage.setItem('oia-dev', JSON.stringify(DEV)); } catch (_) {} };
DEV.on = /[?&]dev\b/.test(location.search); // never carried over from a save: a player's game has no cheats switched on
if (DEV.on) document.body.classList.add('dev'); else Object.assign(DEV, { god: false, lives: false, unlock: false });

function devKind(ep, a) { // what an act is, for the list
  const t = EPISODES[ep].acts[a], last = a === nActs(ep) - 1;
  return last ? 'BOSS' : t.cut ? 'CUTAWAY: plays as ' + NAME[t.hero] : t.hyb ? 'CAMERA TWO (side, run, side, chase, side)' : t.run ? (a === 1 ? 'RUN' : 'CHASE') : 'SIDE-ON';
}
function openDev() {
  if (G.st === 'dev') return closeDev();
  if (!DEV.on) return; DEV.back = G.st; if (G.L && G.ep != null && G.st !== 'title' && G.st !== 'menu' && G.st !== 'ui') { DEV.ep = G.ep; DEV.act = G.act; }
  G.st = 'dev'; G.stT = 0; sfx.select(); devSave();
}
function closeDev() {
  const b = DEV.back;
  if (b === 'ui' || b === 'title') G.st = b; else if (b && b !== 'dev' && b !== 'menu' && G.L && G.p) G.st = b; else toMenu(G.menuSel || 0);
  devSave();
}
// put Zeke a fraction of the way through the act he's in
function devPlace(f) {
  if (!f) return;
  if (G.L.segs && !G.L.run) { const k = Math.min(G.L.segs.length - 1, Math.floor(f * G.L.segs.length)); if (k) { loadSeg(k); G.st = G.L.run ? 'run' : 'play'; } return; } // CAMERA TWO acts: start at a piece
  const L = G.L;
  if (L.run) {
    let z = Math.floor(L.run.rows.length * f); while (z > 0 && L.run.rows[z].join('') !== '   ') z--;
    G.runCk = z; runInit(); G.run.t = 100; return;
  }
  const stop = L.arena ? L.arena.x0 - 4 : L.w - 4;
  for (let x0 = Math.floor(Math.min(stop, L.w * f)), dx = 0; dx < 60; dx++) for (const x of [x0 - dx, x0 + dx]) {
    if (x < 1 || x >= L.w - 1) continue;
    for (let y = 1; y < L.h - 1; y++) {
      const c = L.g[y + 1][x];
      if ((SOLID(c) || c === '=') && c !== 'C' && L.g[y][x] === ' ' && L.g[y - 1][x] === ' ' && !'GgTt'.includes(c)) {
        G.check = { x: x * TS + 8, y: (y + 1) * TS }; resetPlayer(); upCam(true); return;
      }
    }
  }
}
function devPlay() {
  const ep = DEV.ep, a = Math.min(DEV.act, nActs(ep) - 1);
  devSave(); sfx.win();
  startEpisode(ep, a); G.cards = []; startPlay(); G.hint = 0; G.cap = [];
  devPlace(DEV_AT[DEV.at]);
}
function devGear() { const p = G.p; if (!p) return; Object.assign(p, { zuc: 15, fork: 3, cool: 3, btn: 1, min: 1 }); sfx.power(); }
function devBoss() { // the last act, at the boss's door
  if (G.L && G.L.arena && G.st === 'play') { G.p.x = (G.L.arena.trigger + 1) * TS; G.p.y = 12 * TS; G.p.vx = G.p.vy = 0; upCam(true); return; }
  DEV.act = nActs(DEV.ep = G.ep != null && G.L ? G.ep : DEV.ep) - 1; DEV.at = 0; devPlay();
  G.p.x = (G.L.arena.trigger + 1) * TS; G.p.y = 12 * TS; upCam(true);
}
function devNext() { // skip the rest of this act
  if (G.st !== 'play' && G.st !== 'run') return;
  if (G.L.segs && G.seg < G.L.segs.length - 1) { G.runCk = 0; startTurn(G.seg + 1); }
  else if (G.act < nActs(G.ep) - 1) { G.runCk = 0; finishAct(); }
  else if (G.boss && G.boss.st !== 'dead') { G.boss.hp = 1; G.boss.inv = 0; bossHit(1, 'btn'); }
}
const DEV_ROWS = [
  { k: 'ep', label: () => 'Episode', val: () => `${DEV.ep + 1}. ${EPISODES[DEV.ep].title}`, ch: d => { DEV.ep = (DEV.ep + d + EPISODES.length) % EPISODES.length; DEV.act = Math.min(DEV.act, nActs(DEV.ep) - 1); } },
  { k: 'act', label: () => 'Act', val: () => `${DEV.act + 1}. ${EPISODES[DEV.ep].acts[DEV.act].title} · ${devKind(DEV.ep, DEV.act)}`, ch: d => { const n = nActs(DEV.ep); DEV.act = (DEV.act + d + n) % n; } },
  { k: 'at', label: () => 'Start at', val: () => DEV_AT[DEV.at] ? Math.round(DEV_AT[DEV.at] * 100) + '% of the way' : 'the beginning', ch: d => { DEV.at = (DEV.at + d + DEV_AT.length) % DEV_AT.length; } },
  { k: 'god', label: () => 'God mode', val: () => DEV.god ? 'ON: nothing hurts, holes put you back' : 'off', ch: () => { DEV.god = !DEV.god; } },
  { k: 'lives', label: () => 'Infinite lives', val: () => DEV.lives ? 'ON' : 'off', ch: () => { DEV.lives = !DEV.lives; } },
  { k: 'unlock', label: () => 'Unlock all episodes', val: () => DEV.unlock ? 'ON' : 'off', ch: () => { DEV.unlock = !DEV.unlock; } },
  { k: 'play', label: () => '▶ PLAY THIS ACT', val: () => '', go: devPlay },
  { k: 'boss', label: () => '▶ GO TO THE BOSS', val: () => '', go: () => { DEV.act = nActs(DEV.ep) - 1; DEV.at = 0; devPlay(); G.p.x = (G.L.arena.trigger + 1) * TS; G.p.y = 12 * TS; upCam(true); } },
  { k: 'gear', label: () => 'Give every power-up', val: () => G.p && G.L && !['menu', 'title', 'ui'].includes(DEV.back) ? 'now' : 'once you are playing', go: () => { if (G.p && G.L && !['menu', 'title', 'ui'].includes(DEV.back)) { devGear(); closeDev(); } else sfx.wrong(); } },
  { k: 'back', label: () => 'Close', val: () => '` · Esc · View+LB', go: closeDev },
];
const DEV_Y0 = 58, DEV_DY = 18;
function upDev() {
  const n = DEV_ROWS.length;
  if (nav('down')) { DEV.sel = (DEV.sel + 1) % n; sfx.blip(); }
  if (nav('up')) { DEV.sel = (DEV.sel + n - 1) % n; sfx.blip(); }
  const row = DEV_ROWS[DEV.sel], dl = nav('left'), dr = nav('right');
  if ((dl || dr) && row.ch) { row.ch(dl ? -1 : 1); sfx.select(); devSave(); }
  if (hit.ok && G.stT > 5) { if (row.go) row.go(); else if (row.ch) { row.ch(1); devSave(); } }
  else if (hit.back && G.stT > 5) closeDev();
  if (hit.tap && TAP) {
    const i = Math.floor((TAP.y - DEV_Y0 + 12) / DEV_DY);
    if (i >= 0 && i < n) { const r = DEV_ROWS[i]; if (DEV.sel !== i) { DEV.sel = i; sfx.blip(); } else if (r.go) r.go(); else if (r.ch) { r.ch(TAP.x < VW / 2 ? -1 : 1); sfx.select(); devSave(); } }
  }
}
function drawDev() {
  if (G.L && G.p && !['menu', 'title', 'ui'].includes(DEV.back)) { if (G.L.run && G.run) drawRun(true); else drawWorld(); } else { cx.fillStyle = '#2a1d28'; cx.fillRect(0, 0, VW, VH); }
  cx.fillStyle = 'rgba(20,12,24,.72)'; cx.fillRect(0, 0, VW, VH);
  paper(RR(24, 12, VW - 48, VH - 24, 10), '#fffaf0', { sh: 3 });
  text('DEV MENU', VW / 2, 36, { size: 18, f: FT, al: 'center', c: COL.cache, out: 3 });
  DEV_ROWS.forEach((r, i) => {
    const y = DEV_Y0 + i * DEV_DY, on = i === DEV.sel;
    if (on) paper(RR(34, y - 12, VW - 68, 16, 5), '#ffe680', { sh: 0, line: 0.6 });
    text(r.label(), 44, y, { size: 10.5, f: FT, c: r.go ? '#c83838' : INK });
    const v = r.val(); if (v) text((r.ch && on ? '◀ ' : '') + v + (r.ch && on ? ' ▶' : ''), VW - 44, y, { size: 9.5, al: 'right', c: '#6a5a64' });
  });
  text(TOUCH ? 'Tap a row, then tap it again (left or right half to change it).' : '↑ ↓ pick · ◀ ▶ change · Enter/Space/A to do it · Esc/B to close · in game: N next act, B boss',
    VW / 2, VH - 20, { size: 8.5, al: 'center', c: '#6a5a64' });
}
function drawDevTag() { // a reminder in the corner while dev mode is on
  if (!DEV.on || (G.st !== 'play' && G.st !== 'run')) return;
  const s = 'DEV' + (DEV.god ? ' · GOD' : '') + (DEV.lives ? ' · ∞' : '') + (TOUCH ? '' : ' · N next · B boss · ` menu');
  text(s, VW - 6, VH - 6, { size: 8, al: 'right', c: '#fffaf0', out: 2 });
}
// keys of its own, so they never get in the way of play
addEventListener('keydown', e => {
  if (e.repeat) return;
  if (e.code === 'Backquote' || e.code === 'F2' || e.key === '`' || e.key === '~') { e.preventDefault(); hit.dev = true; return; }
  if (G.st === 'dev') return;
  if (DEV.on && (G.st === 'play' || G.st === 'run')) { if (e.code === 'KeyN') hit.devnext = true; if (e.code === 'KeyB') hit.devboss = true; }
});
function devStep() { // called at the top of every step
  if (hit.dev) openDev();
  if (hit.devnext) devNext();
  if (hit.devboss) devBoss();
}
