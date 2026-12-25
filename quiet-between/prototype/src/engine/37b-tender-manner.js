// ---------------------------------------------------------------- Tender's manner: how she stands, listens, talks and carries herself
// A layer over the pose the game has already chosen (idle, walk, fight), blended on top just before it's applied.
// Nothing here changes what she can do; it's who she is while she does it.
//   standing still   hers and nobody else's, one at a time: her father's check, all three parts of it (and after the lander, no clip
//                    to find); her hair, tied back again; an orbit worked out on her fist; a palm on the deck, listening; the
//                    light's glass; a wall, if there's one behind her; the Cordon's way of standing while she's still in it;
//                    her statue's chin. Which one depends on where she is, what she's wearing and what's just happened
//   someone speaks   she turns her head to them and listens, weight shifted, chin a little down
//   a radio voice    two fingers to her ear, head tipped, eyes off to one side
//   she speaks       her hands talk: small, clipped gestures, a nod on the stress. She's from the Vaults; she talks with her hands
//   her own thoughts (narration) she goes inward: head down a few degrees, still
//   moving           leans into a start and back into a stop; her head leads a turn; a slow stick is a walk, not a slow jog
//   something near   glances at whatever she could use or look at
//   hurt             under a third health she guards her ribs and carries one shoulder low
const MANNER = { w: {}, fid: null, next: 4, lastSp: 0, acc: 0, gest: 0, lineT: -9, still: 0 };
const _mix = (a, b, w) => { a[0] += (b[0] - a[0]) * w; a[1] += (b[1] - a[1]) * w; a[2] += (b[2] - a[2]) * w; };
const _ease = k => k * k * (3 - 2 * k);
// ---- what she does with herself. Hands are placed, not angled (09j's arm solve): L and R are [where, elbow, grip, wrist], metres in front of her
// chest (x to her left, y up, z out). feet: [across, forward, turned out, heel up]. hd, sp, ch, hp add to head, spine, chest, hips; cr is how low
// she goes. t is the clock, k 0..1 through it, w how far it's come on
const mS = (k, a, b) => { const u = clamp((k - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, mUp = (k, a, b, c, d) => mS(k, a, b) * (1 - mS(k, c, d));
const mV = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const M_HANG = [.2, -.17, .035], M_EL = [.5, -1, -.45], M_FEET = { l: [.115, .02, .16, 0], r: [-.125, -.05, .34, 0] };
const mR = (P, el, g, w) => [P, el || [.8, -1, -.2], g || [.4, .1, .45], w || [0, 0, 0]], mHang = s => [s * M_HANG[0], M_HANG[1], M_HANG[2]];
// is her clip on her belt? She set it down in a lander once, and it was a while before anybody gave her another
const clipGone = () => SAVE.left === 'clip' && !SAVE.clip2 && !FF && !CO;
const onGrit = () => HB && !(HBS.insideZ !== undefined && player.z < HBS.insideZ), mWet = () => onGrit() && (typeof WXF !== 'undefined' && WXF && WXF.state === 'here' || !!(HBS.rainMesh && HBS.rainMesh.visible));
const mTap = (id, at) => { const F = MANNER.fid; if (!F || F.k !== id || F['s' + at]) return; const L = FID_LEN[id]; if (F.t / L >= at) { F['s' + at] = 1; return true; } };
const mClick = v => { tone(1900, .03, 'square', .028 * v, -400); after(() => tone(1500, .03, 'square', .02 * v, -300), 110); };
const FIDGETS = {
  // Hands. Clip. Breath. Her father's check, the whole of it: turn them over and look, find the clip and tug it twice, let one go
  line(t, k) { const a = mUp(k, .02, .1, .27, .35), c = mUp(k, .33, .43, .68, .77), b = mUp(k, .74, .84, .93, 1), gone = clipGone(), turn = mS(k, .13, .2), tug = gone ? 0 : (mUp(k, .45, .47, .48, .51) + mUp(k, .54, .56, .57, .6));
    if (!gone && (mTap('line', .465) || mTap('line', .555))) mClick(1); const pat = gone ? .02 * Math.sin(mS(k, .45, .62) * Math.PI * 4) : 0, HR = mV(mHang(-1), [-.09, .07, .25], a), HL = mV(mHang(1), [.085, .05, .25], a);
    return { L: mR(HL, [.7, -1, -.3], [.36 - .28 * a, .1 + .2 * a, .4 - .3 * a], [-.1 * a, (1.5 - 2.6 * turn) * a, 0]), R: mR(mV(HR, [-.165 + (gone ? .03 : 0), -.135 + .035 * tug + pat, .13 + .03 * tug], c), mV([.7, -1, -.3], [1, -.3, -.8], c), gone ? [.36 - .28 * a - .2 * c, .1, .4 - .2 * c] : [.36 - .28 * a + .4 * c, .1 + .2 * a, .4 - .3 * a + .4 * c], [-.1 * a, (-1.5 + 2.6 * turn) * a, .2 * c]),
      hd: [.3 * a + (gone ? .34 : .24) * c - .1 * b, -.26 * c, .05 * c], sp: [.05 * a + .03 * c - .06 * b, -.07 * c, 0], ch: [-.07 * b, 0, 0], clav: .1 * b }; },
  // the pins are never long enough: both hands up behind, gathered, round twice, pulled tight
  hair(t, k) { const u = mUp(k, .02, .16, .86, 1), tw = Math.sin(mS(k, .3, .66) * Math.PI * 4) * .018, pull = mUp(k, .68, .74, .78, .84);
    return { L: mR(mV(mHang(1), [.05 + tw + .03 * pull, .47 + tw * .6, -.105 - .02 * pull], u), [1, .35 * u - (1 - u), .1], [.4 + .3 * u, .15, .4 + .3 * u], [-.3 * u, 0, -.3 * u]), R: mR(mV(mHang(-1), [-.05 + tw - .03 * pull, .48 - tw * .6, -.105 - .02 * pull], u), [1, .35 * u - (1 - u), .1], [.4 + .35 * u, .15, .4 + .35 * u], [-.3 * u, 0, .3 * u]), hd: [.24 * u - .1 * pull, .1 * Math.sin(k * 9) * u, .05 * tw * 50 * u], sp: [.04 * u, 0, 0] }; },
  // working something out: her left fist's the planet, the flat of the other hand's a ship, and it goes round once, faster in close, and away
  orbit(t, k) { const u = mUp(k, .02, .13, .84, 1), q = mS(k, .15, .68), a = -1.2 + Math.PI * 2 * (q - .1 * Math.sin(q * Math.PI * 2)), r = .13 - .035 * Math.cos(a + 1.9), out = mS(k, .68, .8), F = [.06, -.05, .25], S = [F[0] - Math.cos(a) * r - .16 * out, F[1] + .15 + .06 * out, F[2] + Math.sin(a) * r * .75 + .05 * out];
    return { L: mR(mV(mHang(1), F, u), [.8, -1, -.2], [.36 + .6 * u, .05, .5 + .4 * u], [0, 0, -.2 * u]), R: mR(mV(mHang(-1), S, u), [1, -.5, -.1], [.36 - .3 * u, .02, .35 - .3 * u], [-.35 * u, .5 * u, 0]), hd: [.26 * u - .16 * out * u, (-.1 + .22 * Math.cos(a) * (1 - out) - .3 * out) * u, .09 * u], sp: [.03 * u, 0, 0] }; },
  // down on her heels with a palm on the deck, listening. A ship this size is never quiet. (Outside it's a pinch of grit, looked at and let go)
  deck(t, k) { const u = mUp(k, .02, .24, .78, 1), G_ = onGrit(), rub = G_ ? Math.sin(t * 6) * .008 * mUp(k, .4, .45, .7, .75) : 0, up = G_ ? mS(k, .36, .46) : 0, cr = .46 * u, sp = .92 * u, sc = Math.cos(sp), ss = Math.sin(sp), wy = -(FIG.hip - cr) + .045, wz = .4, cy = wy - FIG.chestY * sc, cz = wz - FIG.chestY * ss, fl = [-.11, cy * sc + cz * ss, -cy * ss + cz * sc];
    return { R: mR(mV(mV(mHang(-1), fl, u), [-.05 + rub, .03, .3], up * u), [.7, -.6, -.6], G_ ? [.36 + .4 * u, .1, .4 + .4 * u] : [.36 - .34 * u, .1 + .3 * u, .4 - .4 * u], G_ ? [0, 0, 0] : [-1.15 * u, 0, 0]), L: mR(mV(mHang(1), [.13, -.17, .23], u), [1, -.4, -.3], [.4, .1, .4], [0, 0, -.2 * u]),
      cr, sp: [sp, 0, 0], hd: [(-.5 + (G_ ? .42 * up : .1)) * u, (G_ ? 0 : .5) * u, (G_ ? 0 : .22) * u], feet: { l: [.13, .13, .24, 0], r: [-.13, -.1, .3, .75 * u] } }; },
  // hands locked and turned out over her head, up on her toes, one side and then the other
  stretch(t, k) { const u = mUp(k, .02, .26, .82, 1), lean = Math.sin(mS(k, .3, .84) * Math.PI * 2), toe = mUp(k, .22, .34, .46, .58);
    return { L: mR(mV(mHang(1), [.1, .7, -.05], u), [1, -.4, .6 * u - .3], [.36 + .2 * u, .1, .4], [-1.0 * u, 0, 0]), R: mR(mV(mHang(-1), [-.1, .7, -.05], u), [1, -.4, .6 * u - .3], [.36 + .2 * u, .1, .4], [-1.0 * u, 0, 0]), sp: [-.09 * u, 0, .2 * lean * u], ch: [-.07 * u, 0, .08 * lean * u], hd: [-.2 * u, 0, .1 * lean * u], hp: [0, 0, -.06 * lean * u], clav: .3 * u, cr: -.012 * toe, feet: { l: [.115, .0, .16, .42 * toe], r: [-.125, -.03, .26, .42 * toe] } }; },
  // the light on her forearm: a thumb round the glass, then she looks along it at nothing
  lens(t, k) { const u = mUp(k, .02, .15, .86, 1), w = mUp(k, .16, .2, .46, .52), s = mUp(k, .54, .64, .8, .88), A = t * 7;
    return { L: mR(mV(mV(mHang(1), [.0, .02, .23], u), [.07, .2, .3], s), [1, -.7, .1], [.36 + .4 * u, .1, .5], [0, .5 * u, 0]), R: mR(mV(mHang(-1), [-.13 + .018 * Math.cos(A) * w, .1 + .018 * Math.sin(A) * w, .235], u * (1 - s)), [1, -.8, 0], [.36 + .2 * u, .1, .4 + .4 * u]), hd: [.3 * u * (1 - s) + .02, .14 * u, -.16 * s], sp: [.05 * u * (1 - s), -.08 * s, 0] }; },
  // the filter gauge on her left wrist: look, tap it twice, believe it
  gauge(t, k) { const u = mUp(k, .02, .16, .84, 1), tap = mUp(k, .36, .4, .41, .46) + mUp(k, .5, .54, .55, .6), n = mS(k, .64, .72);
    return { L: mR(mV(mHang(1), [.0, .06, .235], u), [1, -.8, -.1], [.36 + .4 * u, .1, .5], [.1 * u, .7 * u, 0]), R: mR(mV(mHang(-1), [-.075 + .045 * tap, .115 - .012 * tap, .27], u * (1 - n * .9)), [1, -.7, .1], [.36 + .35 * u, .1, .3], [.2 * u, 0, 0]), hd: [.36 * u - .12 * n * u, .1 * u, .1 * n * u], sp: [.05 * u, 0, 0] }; },
  shoulder(t, k) { const r = Math.sin(k * Math.PI * 2), u = Math.sin(k * Math.PI); return { L: mR([.2 + .03 * Math.abs(r), -.16 + .035 * r, .03 - .06 * Math.cos(k * Math.PI * 2) * u], [.9, -.6, -.6]), hd: [-.05 * u, -.24 * u, .15 * r], sp: [0, -.05 * r, -.05 * r], ch: [-.05 * Math.abs(r), 0, 0] }; },
  // arms folded, one hip out, and three taps of a toe. Then a rest. Then three
  fold(t, k) { const u = mUp(k, .0, .09, .9, 1), b = (t * 1.05) % 4, tap = b < 1.5 && u > .9 ? Math.max(0, Math.sin(b * Math.PI * 4)) * .3 : 0; return { L: mR(mV(mHang(1), [-.1, .055, .165], u), [.9, -1, .1], [.5, .1, .4]), R: mR(mV(mHang(-1), [.085, .085, .19], u), [.9, -1, .1], [.45, .1, .4]), sp: [-.03 * u, 0, .05 * u], hd: [.04, Math.sin(t * .5) * .14, -.05], hp: [0, 0, .07 * u], feet: { l: [.105, .0, .14, 0], r: [-.15, .09, .42, -tap] } }; },
  look(t, k) { const a = Math.sin(k * Math.PI * 2) * .8, sh = onGrit() ? mUp(k, .08, .2, .82, .95) : 0; /* outside, a hand up against the wind */ return { ...(sh ? { R: mR(mV(mHang(-1), [-.075, .47, .185], sh), [1, -.3, .3], [.12, .02, .3], [-.5 * sh, 0, 1.2 * sh]) } : {}), hd: [-.05, a, 0], sp: [0, a * .24, 0], ch: [0, a * .14, 0] }; },
  // knuckles, then a hand shaken out: that one had a hard head
  knuckles(t, k) { const u = mUp(k, .02, .16, .56, .66), s = mUp(k, .62, .68, .84, .94), r = Math.sin(t * 9) * .012, sh = Math.sin(t * 38) * .02 * s; return { L: mR(mV(mHang(1), [.045, -.02, .215], u), [1, -.6, -.2], [.36 + .2 * u, .1, .45]), R: mR(mV(mV(mHang(-1), [-.03 + r, .0, .235], u), [-.21 + sh, -.12, .1 + sh], s), [1, -.6, -.2], [.36 + .55 * u - .3 * s, .1 + .4 * s, .45], [0, 0, sh * 14]), hd: [.24 * u + .1 * s, -.2 * s, 0], sp: [.05 * u, 0, 0] }; },
  hips(t, k) { const u = mUp(k, 0, .12, .88, 1), a = Math.sin(k * Math.PI * 2); return { L: mR(mV(mHang(1), [.18, -.115, .035], u), [1, .1, -.5], [.4 + .3 * u, .1, .2], [.2 * u, 0, .5 * u]), R: mR(mV(mHang(-1), [-.18, -.115, .035], u), [1, .1, -.5], [.4 + .3 * u, .1, .2], [.2 * u, 0, -.5 * u]), sp: [-.05 * u, .08 * a, 0], ch: [-.04 * u, 0, 0], hd: [-.04, .34 * a, 0], feet: { l: [.15, .02, .24, 0], r: [-.15, -.03, .3, 0] } }; },
  neck(t, k) { const u = mUp(k, .02, .18, .82, 1), r = Math.sin(t * 3.2); return { L: mR(mV(mHang(1), [.05, .35, -.075 + .014 * r], u), [.9, .5 * u - .5, .4], [.45, .1, .4]), hd: [.24 * u, (.1 + .05 * r) * u, -.14 * u], sp: [.04 * u, 0, -.03 * u] }; },
  // hands in her pockets, and one boot has a conversation with something on the floor
  scuff(t, k) { const u = mUp(k, .02, .14, .86, 1), a = k * Math.PI * 6, m = mUp(k, .2, .3, .72, .82); return { L: mR(mV(mHang(1), [.17, -.15, .075], u), [.9, -.6, -.8], [.5 + .3 * u, 0, .6]), R: mR(mV(mHang(-1), [-.17, -.15, .075], u), [.9, -.6, -.8], [.5 + .3 * u, 0, .6]), hd: [.26 * u, -.16 * u, 0], sp: [.05 * u, 0, .03 * u], clav: .05 * u, hp: [0, 0, .05 * u], feet: { l: [.09, .0, .12, 0], r: [-.13 + .05 * Math.cos(a) * m, .1 * u + .06 * Math.sin(a) * m, .3 + .2 * Math.cos(a) * m, .28 * m] } }; },
  // light on her feet, for nobody: a jab, another, the right, and she's slightly pleased with it
  shadow(t, k) { const u = mUp(k, .02, .12, .84, 1), j = mUp(k, .2, .25, .26, .33) + mUp(k, .36, .41, .42, .49), c = mUp(k, .52, .58, .59, .68), bob = Math.abs(Math.sin(t * 6)) * .02 * u; return { L: mR(mV(mV(mHang(1), [.07, .24, .2], u), [.03, .24, .44], j), [.7, -1, 0], [.36 + .6 * u, .1, .9], [0, 0, -.3 * j]), R: mR(mV(mV(mHang(-1), [-.07, .22, .18], u), [-.01, .24, .44], c), [.7, -1, 0], [.36 + .6 * u, .1, .9], [0, 0, .3 * c]), hp: [0, (-.3 - .12 * j + .55 * c) * u, 0], sp: [.08 * u, (.12 - .1 * j + .25 * c) * u, 0], hd: [.08 * u, (.18 + .2 * j - .7 * c) * u, 0], cr: .06 * u + bob, feet: { l: [.12, .1 * u, .05, 0], r: [-.13, -.13 * u, .5, .3 * u + .5 * c] } }; },
  // the Cordon taught her to stand: hands behind, heels, chin. Then the hem of the tunic, which never did sit right
  parade(t, k) { const u = mUp(k, 0, .1, .66, .76), h = mUp(k, .76, .81, .88, .97), rock = mUp(k, .3, .36, .42, .48); return { L: mR(mV(mV(mHang(1), [.05, -.12, -.15], u), [.1, -.2, .12], h), [1, -.4, -.5], [.6, .1, .5]), R: mR(mV(mV(mHang(-1), [-.045, -.1, -.165], u), [-.1, -.2, .12], h), [1, -.4, -.5], [.6, .1, .5]), sp: [-.05 * u + .05 * h, 0, 0], ch: [-.05 * u, 0, 0], hd: [-.05 * u + .2 * h, .2 * Math.sin(k * 7) * u, 0], feet: { l: [.13, 0, .24, .34 * rock], r: [-.13, 0, .24, .34 * rock] } }; },
  // this planet: arms round herself, shoulders up, one foot and then the other
  cold(t, k) { const u = mUp(k, .02, .12, .88, 1), s = Math.sin(t * 5.2), sh = Math.sin(t * 31) * .004; return { L: mR(mV(mHang(1), [-.13 + sh, .08, .15], u), [.9, -1, .3], [.4, .1, .4]), R: mR(mV(mHang(-1), [.13 - sh, .04 + .012 * s, .175], u), [.9, -1, .3], [.4, .1, .4]), sp: [.13 * u, 0, .03 * s * u], hd: [.14 * u, .1 * s * u, 0], clav: .16 * u, cr: .03 * u, feet: { l: [.09, 0, .1, .3 * Math.max(0, s) * u], r: [-.09, -.01, .1, .3 * Math.max(0, -s) * u] } }; },
  // her statue. She does the chin
  chin(t, k) { const u = mUp(k, .02, .14, .86, 1), up = mUp(k, .3, .4, .62, .72), y = MANNER.stat || 0; return { R: mR(mV(mHang(-1), [-.03, .345 + .03 * up, .165], u * (1 - mS(k, .24, .32)) + mUp(k, .66, .74, .84, .96) * .98), [.9, -.8, .1], [.65, .1, .5], [-.3 * u, 0, 0]), sp: [-.1 * up, .1 * y * u, 0], ch: [-.1 * up, 0, 0], hd: [(.1 - .36 * up) * u, y * (u - up * .4), .06 * u * (1 - up)], cr: -.01 * up }; },
  settle(t, k) { const s = Math.sin(k * Math.PI); return { sp: [0, 0, .07 * s], ch: [0, 0, -.03 * s], hp: [0, 0, -.06 * s], hd: [0, 0, -.05 * s], feet: { l: [.14, .07 * mS(k, .1, .3) * (1 - mS(k, .8, 1)), .3, 0], r: [-.11, -.02, .16, 0] } }; }, // weight onto the other leg
  // back against the wall, one boot up behind her (only where there's a wall: see mannerWall)
  lean(t, k) { const u = mUp(k, .04, .16, .92, 1), F = Math.sin(t * .4) > -.2 ? 1 : 0; return { L: mR(mV(mHang(1), [-.1, .055, .165], u), [.9, -1, .1], [.5, .1, .4]), R: mR(mV(mHang(-1), [.085, .085, .19], u), [.9, -1, .1], [.45, .1, .4]), sp: [.02 * u, 0, 0], hd: [.1 * u, .34 * Math.sin(t * .45) * u, .04 * u], lean: u }; },
};
const FID_LEN = { line: 4.8, hair: 4.4, orbit: 5.6, deck: 5.4, stretch: 4.4, lens: 4.6, gauge: 3.8, shoulder: 2.2, fold: 8, look: 3.6, knuckles: 3.6, hips: 5.5, neck: 3.2, scuff: 5.2, shadow: 3.6, parade: 6.5, cold: 5.5, chin: 4.8, settle: 4, lean: 16 };
window.FIDGETS = FIDGETS; window.FID_LEN = FID_LEN;
// put one onto a pose that's otherwise standing: what the pose doesn't name is left alone
const _mA = [0, 0, 0], _mF = [0, 0, 0];
function mannerPut(p, f, w, wl = w) { if (w <= 0) return; for (const [k, to] of [['hd', 'head'], ['sp', 'spine'], ['ch', 'chest'], ['hp', 'hips']]) if (f[k]) for (let i = 0; i < 3; i++) p[to][i] += f[k][i] * w;
  if (f.cr) p.crouch += f.cr * w; if (f.clav) { p.lClav[2] += f.clav * w; p.rClav[2] -= f.clav * w; }
  for (const [s, q, a, fo, g, wr] of [[1, f.L, 'lArm', 'lFore', 'lGrip', 'lWrist'], [-1, f.R, 'rArm', 'rFore', 'rGrip', 'rWrist']]) if (q) { cmArm(s, FIG.shX, q[0], q[1], _mA, _mF); _mix(p[a], _mA, w); _mix(p[fo], _mF, w); _mix(p[g], q[2], w); _mix(p[wr], q[3], w); }
  if ((f.feet || f.cr || f.hp) && wl > .01) mannerFeet(p, f.feet || M_FEET, wl); if (f.lean) mannerLean(p, f.lean * w); }
function mannerFeet(p, F, w) { const q = { hips: p.hips, crouch: p.crouch }; for (const [s, sg] of [['l', 1], ['r', -1]]) { for (const k of ['Leg', 'Knee', 'Ankle', 'Toe']) q[s + k] = p[s + k].slice(); const f = F[s], up = f[3] || 0; tmPlace(q, s, sg, f[0], tmAnkleY(0, Math.max(0, up)) - (up < 0 ? .02 * up : 0), f[1], sg * f[2], up, Math.max(0, up)); tmMixLeg(p, s, q, w); } }
// ---- a wall to lean on: close behind her, tall and solid all the way up
function mannerWall(p) { if (HB || G.zeroG || LITE.k > .02 || SP || BH || ST) return null; /* and never on the Roll: those are names */ const solid = (x, z) => [.5, 1, 1.35].every(y => !camFree(x, y, z, .02));
  for (const a of [0, .35, -.35, .7, -.7, 1.05, -1.05]) { const y = p.yaw + Math.PI + a, sx = Math.sin(y), sz = Math.cos(y); let D = 0; for (let d = .24; d < .85; d += .03) if (solid(p.x + sx * d, p.z + sz * d)) { D = d; break; } if (!D) continue;
    // square to it: the same distance a little to either side
    let ok = true; for (const o of [-.22, .22]) if (!solid(p.x + sx * (D + .06) + sz * o, p.z + sz * (D + .06) - sx * o) || solid(p.x + sx * (D - .1) + sz * o, p.z + sz * (D - .1) - sx * o)) ok = false; if (!ok) continue; const d = wallSeen(p, sx, sz); if (d > .2 && d < .95) return { yaw: y - Math.PI, d, sx, sz }; } return null; }
// and where it really is: what stops her feet is often set a hand's breadth out from what she'd be leaning on. Asked once, as she goes to lean
const _mRay = new THREE.Raycaster(), _mO = new THREE.Vector3(), _mD = new THREE.Vector3(); function wallSeen(p, sx, sz) { _mRay.far = 1; _mRay.camera = camera; let D = 0; for (const y of [.85, 1.25]) { _mRay.set(_mO.set(p.x, y, p.z), _mD.set(sx, 0, sz)); let d = 9; for (const o of scene.children) { if (o === p.root || !o.visible) continue; const h = _mRay.intersectObject(o, true).find(q => q.object.isMesh && q.object.visible && !(q.object.material && q.object.material.transparent)); if (h && h.distance < d) d = h.distance; } D = Math.max(D, d); } return D; }
const M_LEAN = { gap: .36, pack: .47, tip: .24 };
// how far she's drawn from where she stands: back onto the wall, and nothing else
function mannerShift(p) { const M_ = MANNER, w = M_.fid && M_.fid.k === 'lean' && M_.wall ? _ease(M_.w.fid || 0) * mS(M_.fid.t / FID_LEN.lean, .04, .16) * (1 - mS(M_.fid.t / FID_LEN.lean, .92, 1)) : 0; if (w <= 0) return; const g = clamp(M_.wall.d - (p.h.pack && p.h.pack.visible === false || inCordon || !HB && !TG ? M_LEAN.gap : M_LEAN.pack), -.3, .55) * w; p.root.position.x += M_.wall.sx * g; p.root.position.z += M_.wall.sz * g; }
function mannerLean(p, w) { const a = M_LEAN.tip * w; p.hips[0] -= a; p.spine[0] += a * .22; p.head[0] += a * .5; p.crouch += .035 * w; // her feet are out from the wall and her back's on it
  const Z = .17 * w, q = { l: [.1, Z, .14, 0], r: [-.11, Z - .02, .2, 0] }; mannerFeet(p, q, w); const r = { hips: p.hips, crouch: p.crouch }; for (const k of ['Leg', 'Knee', 'Ankle', 'Toe']) r['r' + k] = p['r' + k].slice(); tmPlace(r, 'r', -1, -.1, .32, -.13, .1, .95, 0); tmMixLeg(p, 'r', r, w * mS(MANNER.fid ? MANNER.fid.t : 9, 1.6, 2.4)); }
// ---- which one next: what suits where she is and what's just happened, out of a bag, so she's been through them before one comes round again
const inCordon = !(ST || PR || KL || HB || TG || OR || DP || DOCKED || PA || FI || HR || AS || KP || RK); // still in the uniform (11 dresses her)
function mannerPick(p) { const M_ = MANNER; if (M_.forceLine) { M_.forceLine = false; return 'line'; } const bag = M_.bag || (M_.bag = []), had = k => bag.includes(k), bare = !p.h.helmet, late = M_.still > 26;
  if (typeof MER !== 'undefined' && MER.statue && !M_.chin) { const s = MER.statue.root.position, d = Math.hypot(s.x - p.x, s.z - p.z); if (d < 11) { M_.chin = 1; M_.stat = clamp(angDiff(p.yaw, Math.atan2(s.x - p.x, s.z - p.z)), -1.1, 1.1); if (Math.abs(M_.stat) < 1.05) return 'chin'; M_.chin = 0; } }
  const O = ['look', 'settle', 'orbit', 'neck', 'line']; if (inCordon) O.push('parade', 'parade', 'hips'); else O.push('fold', 'scuff', 'deck', 'shoulder', 'hips');
  if (bare) O.push('hair'); if (LAMP.g && LAMP.g.visible) O.push('lens'); if (HB) O.push('gauge', 'gauge', 'deck'); if (mWet()) O.push('cold', 'cold'); if (late) O.push('stretch', 'shadow'); if (G.t - M_.lineT < 24) O.push('knuckles', 'knuckles');
  if (M_.still > 7 && !had('lean')) { const wl = mannerWall(p); if (wl) { M_.wall = wl; bag.push('lean'); return 'lean'; } }
  let left = O.filter(k => !had(k)); if (!left.length) { M_.bag = [M_.lastFid]; left = O.filter(k => k !== M_.lastFid); } const k = left[(Math.random() * left.length) | 0]; M_.bag.push(k); if (M_.bag.length > 9) M_.bag.shift(); return k; }
// ---- what her hands say while she talks. She's from the Vaults: small, close in, exact. b keeps the beat of the sentence
const TALK_ORDER = ['offer', 'exact', 'hip', 'size', 'offer', 'count', 'rest', 'exact', 'away', 'hip'];
function talkHands(k, t) { const b = Math.max(0, Math.sin(t * 5.2)) * .03, s = Math.sin(t * 2.6) * .015, h = q => mR(mHang(q)), hip = mR([.18, -.115, .035], [1, .1, -.5], [.7, .1, .2], [.2, 0, .5]), Q = (P, g, w) => mR(P, [.8, -1, -.15], g, w);
  return { offer: { L: h(1), R: Q([-.17 + s, .0 - b, .26], [.16, .2, .15], [0, -1.3, -.2]) }, // there it is. Look at it
    exact: { L: h(1), R: Q([-.09 + s, .1 - b, .27], [.55, .05, .75], [-.25, -.4, 0]) }, // finger and thumb: this much, no more
    size: { L: Q([.11 - s, .02 - b, .27], [.1, .06, .2], [0, .1, 0]), R: Q([-.11 + s, .02 - b, .27], [.1, .06, .2], [0, -.1, 0]) }, // a thing about so big, set down between them
    count: { L: Q([.03, .03, .24], [.2, .3, .3], [0, 1.2, 0]), R: Q([-.03 + s, .06 - b, .26], [.7, .1, .6], [0, -.2, 0]) }, // one, and two, on the fingers of the other hand
    away: { L: h(1), R: Q([-.23, .1 + b, .2], [.75, .05, .0], [0, .2, .7]) }, // a thumb over her shoulder at whoever it was
    hip: { L: hip, R: Q([-.15 + s, -.05 - b * .7, .23], [.3, .15, .3], [0, -.9, 0]) }, rest: { L: hip, R: h(-1) } }[k]; }
function mannerSpeaker() { // who's talking, and where they are, if they're in the room
  if (typeof capCur === 'undefined' || !capCur) return null; const who = capCur.who || '';
  if (!who) return { inner: true }; const radio = /~$/.test(who), name = who.replace(/[~!]$/, '');
  if (name === 'TENDER') return { self: true }; if (radio) return { radio: true };
  let at = allies.find(a => a.name === name && a.h.root.visible);
  if (!at && typeof CREW !== 'undefined' && CREW[name] && CREW[name].h) at = CREW[name];
  if (!at) { let bd = 7; for (const e of enemies) { if (!e.alive) continue; const d = Math.hypot(e.x - player.x, e.z - player.z); if (d < bd && (e.name === name || name === 'HIJACKER' || name === 'CREW')) { bd = d; at = e; } } }
  return { other: true, at };
}
function tenderManner(tgt, p, dt, s) { // s: { free, inCombat, moving, m }
  const M_ = MANNER, W = M_.w, sp = mannerSpeaker(), calm = s.free && !s.inCombat && p.state === 'idle' && !G.zeroG && !G.burn;
  const still = calm && p.speed < .25 && s.m < .1; M_.still = still ? M_.still + dt : 0;
  const want = { self: sp && sp.self && calm ? 1 : 0, listen: sp && sp.other && calm ? 1 : 0, radio: sp && sp.radio && calm && still ? 1 : 0, inner: sp && sp.inner && calm && still ? 1 : 0, hurt: p.hp < 34 && p.state !== 'down' ? 1 : 0, fid: 0 };
  // ---- fidgets: only when she's been standing a while and nobody's talking
  if (still && !sp && M_.still > 2.5) { M_.next -= dt;
    if (!M_.fid && M_.next <= 0) { const k = mannerPick(p); M_.fid = { k, t: 0 }; M_.lastFid = k; } }
  const cut = M_.fid && (!still || sp); // cut it short, from wherever it's got to
  if (M_.fid) { M_.fid.t += dt; const L = FID_LEN[M_.fid.k], k = M_.fid.t / L; if (cut) M_.fid.t -= dt; /* held, and faded */ if (k >= 1 || cut && (W.fid || 0) < .03) { M_.fid = null; M_.next = 2.2 + Math.random() * 4; } else want.fid = cut ? 0 : 1; }
  for (const key in want) W[key] = (W[key] || 0) + (want[key] - (W[key] || 0)) * Math.min(1, dt * (key === 'fid' ? (cut ? 11 : 9) : want[key] > (W[key] || 0) ? 6 : 8));
  const t = G.t, put = (f, w) => { for (const key in f) { if (key === 'crouch') tgt.crouch += (f.crouch - tgt.crouch) * w; else if (key === 'lClavX') { } else if (tgt[key]) _mix(tgt[key], f[key], w); } };
  if (M_.fid && W.fid > .01) mannerPut(tgt, FIDGETS[M_.fid.k](t, M_.fid.t / FID_LEN[M_.fid.k]), _ease(W.fid), _ease(W.fid) * clamp(1 - p.speed * 1.2, 0, 1));
  if (M_.fid && M_.fid.k === 'lean' && M_.wall && !cut) { p.yaw += clamp(angDiff(p.yaw, M_.wall.yaw), -1.5 * dt, 1.5 * dt); }
  // ---- someone in the room is speaking: look at them, listen
  if (W.listen > .01) { const w = _ease(W.listen); let yaw = 0;
    if (sp && sp.at) { yaw = clamp(angDiff(p.yaw, Math.atan2(sp.at.x - p.x, sp.at.z - p.z)), -1.25, 1.25); M_.lastYawTo = yaw; } else yaw = M_.lastYawTo || 0;
    tgt.head[1] += (yaw * .72 - tgt.head[1]) * w; tgt.head[0] += .05 * w; tgt.head[2] += Math.sign(yaw || 1) * -.06 * w; tgt.spine[1] += yaw * .16 * w; tgt.spine[2] += .03 * w; tgt.rKnee[0] += .1 * w; tgt.lLeg[2] += .04 * w; }
  // ---- a voice on the radio: fingers to her ear
  if (W.radio > .01) { const hat = p.h.helmet ? 1 : 0; mannerPut(tgt, { R: mR([-.105 - .05 * hat, .41, .035], [1, -.2, .25], [.7, .2, .2], [-.2, 0, .3]), hd: [.08, -.2, -.12], sp: [.02, 0, 0] }, _ease(W.radio)); }
  // ---- her own thoughts: inward
  if (W.inner > .01) { const w = _ease(W.inner) * (1 - W.fid); tgt.head[0] += .11 * w; tgt.spine[0] += .02 * w; }
  // ---- she speaks: her hands do too
  if (W.self > .01) { const w = _ease(W.self), beat = Math.sin(t * 5.2), b2 = Math.sin(t * 3.1 + 1), open = .5 + .5 * Math.sin(t * 1.3);
    const n = Math.floor(t / 2.3), u = mS(t / 2.3 - n, 0, .24), A = talkHands(TALK_ORDER[n % TALK_ORDER.length], t), B = talkHands(TALK_ORDER[(n + 1) % TALK_ORDER.length], t), mix = (a, b) => a.map((v, i) => mV(v, b[i], u)); // from the last thing they were saying to the next
    mannerPut(tgt, { L: mix(A.L, B.L), R: mix(A.R, B.R) }, w * (still ? 1 : .4), 0);
    tgt.head[0] += (Math.max(0, beat) * .07 - .02) * w; tgt.head[2] += b2 * .04 * w; tgt.spine[0] += -.03 * w;
    if (sp && M_.lastYawTo) tgt.head[1] += (M_.lastYawTo * .5 - tgt.head[1]) * w * .6; } // she talks to whoever spoke last
  // ---- moving: lean with the acceleration, head into the turn
  const acc = (p.speed - M_.lastSp) / Math.max(dt, 1e-3); M_.lastSp = p.speed; M_.acc += (clamp(acc, -18, 18) - M_.acc) * Math.min(1, dt * 7);
  if (s.free && p.state === 'idle') { const fw = p.face && p.mv && p.mv.dz !== undefined ? p.mv.dz : 1; tgt.spine[0] += M_.acc * .011 * fw; tgt.head[0] -= M_.acc * .005 * fw; /* fw: squared up to someone, she may be going backwards */
    /* the walk itself (arms, stride) is the movement layer's now (08b) */
    if (p.speed > 1 && !p.face) { const turn = clamp(angDiff(p.yaw, Math.atan2(p.wishX || 0, p.wishZ || 0)), -.9, .9) * (p.wishM > .3 ? 1 : 0); tgt.head[1] += turn * .5; } }
  // ---- something she could use is close: a glance at it
  if (calm && !sp && (!M_.fid || M_.fid.k === 'settle') && typeof useTarget === 'function') { const u = useTarget(); if (u && Number.isFinite(u.x)) { const yaw = clamp(angDiff(p.yaw, Math.atan2(u.x - p.x, u.z - p.z)), -1.1, 1.1); W.glance = (W.glance || 0) + (1 - (W.glance || 0)) * Math.min(1, dt * 5); tgt.head[1] += (yaw * .7 - tgt.head[1]) * W.glance; tgt.head[0] += .12 * W.glance; } else W.glance = (W.glance || 0) * Math.max(0, 1 - dt * 6); }
  // ---- hurt: an arm across the ribs, one shoulder low
  if (W.hurt > .01) { const w = _ease(W.hurt) * (ACTIONS[p.state] ? .15 : 1); put({ lArm: [-.3, 0, -.38], lFore: [-1.5, 0, 0] }, w * .85); tgt.spine[0] += .14 * w; tgt.spine[2] += .07 * w; tgt.head[0] += .08 * w; tgt.crouch += .03 * w; }
}
// after a fight she checks her line: the next time she's still, that's the fidget she does first
function mannerAfterFight() { MANNER.lineT = G.t; MANNER.fid = null; MANNER.next = .6; MANNER.lastFid = 'look'; MANNER.forceLine = player.hp >= 34; /* when she stops checking, she's in trouble (LORE-BIBLE) */ }
setTimeout(() => { Object.assign(window.QB, { mannerAfterFight, talk: (p, k, t = 1) => mannerPut(p, k === 'radio' ? { R: mR([-.105, .41, .035], [1, -.2, .25], [.7, .2, .2], [-.2, 0, .3]) } : talkHands(k, t), 1), fidget: (p, id, k, t = 1) => mannerPut(p, FIDGETS[id](t, k), 1), MANNER, mannerWall }); }, 0); // for the strips and checks
