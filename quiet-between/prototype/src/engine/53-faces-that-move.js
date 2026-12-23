// ================================================================ FACES THAT MOVE
// Blinks, a glance toward whoever's talking (or the camera), a mouth that moves while they talk, a face that means what
// they're saying, a wince when they're hit, eyes shut when they're down. Tender's own sheet has eight frames (09c); everyone
// else's has twenty (09f), so they can smile with their mouths open.
// Each mood is what the mouth goes through while it's speaking: closed, open, half open, round.
const FACE_SAY = { calm: [CHF.open, CHF.talk, CHF.half, CHF.oo], smile: [CHF.smile, CHF.smileTalk, CHF.smile, CHF.smileTalk], stern: [CHF.stern, CHF.sternTalk, CHF.stern, CHF.sternTalk], sad: [CHF.sad, CHF.sadTalk, CHF.sad, CHF.sadTalk], shock: [CHF.shock, CHF.shock, CHF.sadTalk, CHF.shock],
  shout: [CHF.sternTalk, CHF.shout, CHF.sternTalk, CHF.shout], wry: [CHF.wry, CHF.wryTalk, CHF.wry, CHF.wryTalk], laugh: [CHF.laugh, CHF.smileTalk, CHF.laugh, CHF.smile] };
const FACE_SYL = [1, 2, 0, 1, 3, 2, 1, 0, 2, 1, 1, 3, 0, 2]; // the order the shapes come in: talk doesn't keep time
// what a line sounds like it feels like, read off the words: first match wins. A line can say so itself with { mood }
const MOODS = [['laugh', /\bha(ha)+\b|\bha[!.]/i], ['shock', /\b(oh no|my god|what the|look out|get down|behind you|it's coming|breach|run!)/i], ['sad', /\b(sorry|died|dead|dies|buried|funeral|grave|lost (him|her|them|my)|miss(ed)? (him|her|them)|my (sister|brother|son|boy|cousin|mother|father)|goodbye|alone|afraid|scared|hurts?|gone now|forgive|nobody came|never came|couldn't save)\b/i],
  ['stern', /\b(don't you|you will|no one|nobody gets|listen to me|enough|stop|never|liar|lied|lie|murder|killed|traitor|blame|fault|sentence|by order|shut up|get out|move!|warned|hate|not (yours|allowed|a request))\b/i], ['smile', /\b(thank|thanks|good (work|girl|morning|evening|to see)|welcome|glad|proud|lovely|love|happy|nice|beautiful|friend|congratulations|well done|tea|home|cheers|pleased|delighted|wonderful)\b/i],
  ['wry', /\b(apparently|technically|of course|naturally|allegedly|charming|marvellous|captain sealer|my hip|insurance|refund|debt|debts|invoice|hours|professional|probably|with respect|for the record)\b|\.\.\.[A-Z]/]];
function lineMood(c) { if (c.md) return c.md; let m = c.mood; if (!m && c.who.endsWith('!')) m = 'shout'; if (!m) for (const [k, r] of MOODS) if (r.test(c.text || '')) { m = k; break; } if (!m) m = /!\s*$/.test(c.text || '') ? 'stern' : 'calm'; return c.md = m; }
const FACE_REST = { smile: CHF.smile, laugh: CHF.smile, stern: CHF.stern, shout: CHF.stern, sad: CHF.sad, shock: CHF.sad, wry: CHF.wry };
function faceTick(dt) {
  const who = capCur && capCur.who ? capCur.who.replace(/[~!]$/, '') : '', radio = capCur && capCur.who && capCur.who.endsWith('~'), syl = (G.t * 8.5) | 0;
  for (const f of FACES) {
    const h = f.h; if (h.face && h.face !== f || !h.root.visible && !(h.rd && h.rd.on)) continue;
    const hp = h.root.position, dc = camera.position.distanceTo(hp); if (dc > 28) continue;
    let fr = 0; const ch = f.ch;
    if (h.faceKO) fr = 3;
    else if (h.faceHurt > G.t) fr = 6;
    else {
      if (G.t > f.nextBlink) { f.blinkTo = G.t + .13; f.nextBlink = G.t + rnd(2, 5.5); }
      const talks = who && f.name === who && !radio, m = talks && ch ? lineMood(capCur) : '';
      if (m) { f.mood = m; f.moodTo = G.t + 1.6; }
      if (h.exprForce !== undefined) fr = CHF[h.exprForce] ?? h.exprForce;
      else if (f.blinkTo > G.t && !(m === 'shout')) fr = 3;
      else if (talks) fr = ch ? FACE_SAY[m][FACE_SYL[(syl + (capCur.text || '').length) % 14]] : [4, 5, 0, 4][((G.t * 9) | 0) % 4];
      else { const to = h.lookAt && h.lookAt.t > G.t ? h.lookAt : camera.position, toC = Math.atan2(to.x - hp.x, to.z - hp.z), facing = h.root.rotation.y + (h.parts.spine.rotation.y || 0) + (h.parts.head.rotation.y || 0), a = angDiff(facing, toC);
        const rest = ch && (f.moodTo > G.t ? FACE_REST[f.mood] : h.restFace); fr = rest || (a > .35 && a < 1.4 ? 1 : a < -.35 && a > -1.4 ? 2 : 0); }
    }
    if (fr !== f.fr) { f.fr = fr; if (ch) chFrame(f.tex, fr); else f.tex.offset.set((fr % 4) * .25, fr < 4 ? .5 : 0); }
  }
}
