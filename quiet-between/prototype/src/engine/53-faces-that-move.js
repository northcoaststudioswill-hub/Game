// ================================================================ FACES THAT MOVE
// Blinks, a glance toward the camera, a mouth that moves while they talk, a wince when they're hit, eyes shut when they're down.
function faceTick(dt) {
  const who = capCur && capCur.who ? capCur.who.replace(/[~!]$/, '') : '', radio = capCur && capCur.who && capCur.who.endsWith('~');
  for (const f of FACES) {
    const h = f.h; if (!h.root.visible && !(h.rd && h.rd.on)) continue;
    const hp = h.root.position, dc = camera.position.distanceTo(hp); if (dc > 28) continue;
    let fr = 0;
    if (h.faceKO) fr = 3;
    else if (h.faceHurt > G.t) fr = 6;
    else {
      if (G.t > f.nextBlink) { f.blinkTo = G.t + .13; f.nextBlink = G.t + rnd(2, 5.5); }
      if (f.blinkTo > G.t) fr = 3;
      else if (who && f.name === who && !radio) fr = [4, 5, 0, 4][((G.t * 9) | 0) % 4];
      else { const toC = Math.atan2(camera.position.x - hp.x, camera.position.z - hp.z), facing = h.root.rotation.y + (h.parts.head.rotation.y || 0), a = angDiff(facing, toC);
        fr = a > .35 && a < 1.4 ? 1 : a < -.35 && a > -1.4 ? 2 : 0; }
    }
    if (fr !== f.fr) { f.fr = fr; f.tex.offset.set((fr % 4) * .25, fr < 4 ? .5 : 0); }
  }
}
