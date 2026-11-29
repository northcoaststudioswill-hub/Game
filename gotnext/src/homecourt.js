// GOT NEXT — 0.33: your home court. Lights and a scoreboard to buy (CRIB UPGRADES), the court surface and hoop you already had,
// and you can host a run on it now: Street 2v2 or 3v3 at your crib, with everything you have put in. Home games pay more the
// more you have built (the lights bring a crowd: HC; the scoreboard makes it official: Respect).
'use strict';
const HOME_STYLES = ['drive', 'black', 'show', 'wood'];
// lights and the board, around a court at the origin (rim at z 0, floor toward +z). lt / bd: tiers. In a game `live` keeps the board's canvas.
function homeCourtDress(sc, lt, bd, live) {
  const out = {};
  if (lt >= 1) {      // string lights, side to side over the court
    for (const z of [2, 7, 12]) { for (let i = 0; i <= 10; i++) { const x = -8 + i * 1.6, y = 4.6 - Math.sin(i / 10 * Math.PI) * 0.7; glow(x, y, z, [0xffc880, 0xff4fd8, 0x7de3ff, 0x33ff88][i % 4], 0.5, sc, 0.9); } }
    for (const [x, z] of [[-8.6, 2], [8.6, 2], [-8.6, 7], [8.6, 7], [-8.6, 12], [8.6, 12]]) M(cyl(0.06, 0.08, 4.8, 6), toon('#2a2c33'), x, 2.4, z, sc);
  }
  if (lt >= 2) {      // stadium poles
    const col = lt >= 3 ? 0xdff4ff : 0xfff2dc;
    for (const [lx, lz] of [[-9.6, -2.4], [9.6, -2.4], [-9.6, 13.4], [9.6, 13.4]]) {
      M(cyl(0.12, 0.15, 9.5, 6), toon('#2a2c33'), lx, 4.75, lz, sc); const hx = lx * 0.93, hz = lz < 0 ? lz + 0.3 : lz - 0.3; M(box(1.6, 0.5, 0.6), toon('#2a2c33'), hx, 9.6, hz, sc);
      glow(hx, 9.45, hz, col, lt >= 3 ? 6 : 4.5, sc, 0.9); const bm = beam(hx, 9.4, hz, lx * 0.45, 0, lz < 0 ? 2 : 8, col, 3.4, lt >= 3 ? 0.07 : 0.05, 0); if (sc !== scene) sc.add(bm);
      const pl = pool(lx * 0.5, lz < 0 ? 1.5 : 9, col, 8, 8, lt >= 3 ? 0.22 : 0.16); if (sc !== scene) sc.add(pl);
    }
  }
  if (lt >= 3) { for (const x of [-0.9, 0.9]) glow(x, 3.05, 0, 0xff4fd8, 1.1, sc, 0.7); const L = new THREE.PointLight(0xff4fd8, 6, 12, 1.5); L.position.set(0, 4, 3); sc.add(L); }      /* the rim glows */
  // the board: chalk tally, flip board, LED, jumbotron
  const W_ = [0, 3.2, 4.2, 6.4][bd] || 0; if (W_) {
    const H_ = W_ * 0.42, y = bd >= 3 ? 7.2 : 5.4, x = bd >= 3 ? 0 : -7.2, z = bd >= 3 ? -4.2 : -2.6;
    for (const sx of bd >= 3 ? [-W_ * 0.4, W_ * 0.4] : [-W_ * 0.35, W_ * 0.35]) M(cyl(0.1, 0.12, y, 6), toon('#20242c'), x + sx, y / 2, z - 0.15, sc);
    ink(M(box(W_ + 0.3, H_ + 0.3, 0.3), toon('#16171c'), x, y, z - 0.2, sc), 1.02);
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = Math.round(512 * H_ / W_); const tex = new THREE.CanvasTexture(cv); if ('colorSpace' in tex) tex.colorSpace = THREE.SRGBColorSpace;
    const face = new THREE.Mesh(new THREE.PlaneGeometry(W_, H_), new THREE.MeshBasicMaterial({ map: tex })); face.position.set(x, y, z - 0.04); sc.add(face);
    out.board = { cv, tex, bd }; homeBoardDraw(out.board, live ? [0, 0] : null);
    if (bd >= 2) glow(x, y, z + 0.2, bd >= 3 ? 0x7de3ff : 0xff6a3d, W_ * 0.9, sc, 0.25);
  }
  return out;
}
// what the board says: in a game the score, otherwise your record at home
function homeBoardDraw(b, score) {
  const c = b.cv.getContext('2d'), w = b.cv.width, h = b.cv.height, chalk = b.bd === 1;
  c.fillStyle = chalk ? '#2a3a2e' : '#060608'; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle';
  const col = chalk ? '#ece9e2' : b.bd >= 3 ? '#7de3ff' : '#ff6a3d', T = (S.vbook && S.vbook.by && S.vbook.by.home) || {};
  c.fillStyle = col; c.font = `800 ${Math.round(h * 0.16)}px sans-serif`; c.fillText(score ? 'HOME          AWAY' : (S.name || 'HOME') + "'S COURT", w / 2, h * 0.2);
  c.font = `900 ${Math.round(h * 0.48)}px monospace`;
  if (score) { c.fillText(String(score[0]).padStart(2, ' '), w * 0.27, h * 0.62); c.fillText(String(score[1]).padStart(2, ' '), w * 0.73, h * 0.62); c.font = `800 ${Math.round(h * 0.3)}px sans-serif`; c.fillText('·', w / 2, h * 0.6); }
  else { c.font = `900 ${Math.round(h * 0.36)}px monospace`; c.fillText(`${T.w || 0}-${(T.g || 0) - (T.w || 0)}`, w / 2, h * 0.6); c.font = `700 ${Math.round(h * 0.12)}px sans-serif`; c.fillText('HOME RECORD', w / 2, h * 0.88); }
  b.tex.needsUpdate = true; b.last = score ? score.join(':') : '';
}
// in a home game: keep the board on the score
function homeBoardTick() { const M_ = MT; if (!M_ || !M_.home || !M_.home.board) return; const s = M_.score.join(':'); if (s !== M_.home.board.last) homeBoardDraw(M_.home.board, M_.score); }
// host a run: pick the game, play it at your crib
function uiHostRun() {
  const r = rankOf(S.rep), ti = Math.max(0, TIERS_COURT.map((t, i) => t.rank <= r ? i : -1).filter(i => i >= 0).pop() || 0), lt = cribTier('lights'), bd = cribTier('board');
  const hc = Math.round(cribFx('homeVC') * 100), rp = Math.round(cribFx('homeRep') * 100);
  const go = id => () => { uiClose(); launchGame(MODES.find(m => m.id === id), TIERS_COURT[ti], { tier: ti, mates: [-1, -1], rival: -1, p2: 'off', ct: {}, crib: true }); };
  uiDialog('HOST A RUN', `Street rules on your court, ${TIERS_COURT[ti].n} competition. ${hc || rp ? `Your setup pays: +${hc}% HC (lights), +${rp}% Respect (scoreboard).` : 'Put lights and a scoreboard in (CRIB UPGRADES) and home games pay more.'}`, [['STREET 2v2', go('s2')], ['STREET 3v3', go('s3')], ['Not now', null, 'alt']]);
}
