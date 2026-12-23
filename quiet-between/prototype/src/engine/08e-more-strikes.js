// ---------------------------------------------------------------- more ways to hit someone
// She was boarding-trained: tight guard, short blows, elbows and knees where there's no room for fists, a boot when there is.
// Same terms as FMOVES in 08 (e: -.22 wound back, 0 stance, 1 contact; g the out-stroke, u the wind-back). Hips lead, the
// shoulder follows, the fist is last. Facing +Z, her left is +X; hips and spine y>0 bring the right side forward.
Object.assign(FMOVES, {
  // lead hook: the elbow comes up level, the whole trunk turns through and the fist goes across him, not at him
  hook: (p, e) => { const g = Math.max(0, e), u = Math.max(0, -e) / .22, q = Math.min(1, g * 1.35);
    p.hips[1] = -.42 + .34 * u - .72 * q; p.spine = [.14 + .04 * g, .2 + .22 * u - .72 * g, .1 * g]; p.head = [.2, .26 - .3 * u + .92 * g, -.06 * g];
    p.lArm = [-1.0 + .5 * u + .55 * g, 0, .02 + .4 * u + 1.38 * g]; p.lFore[0] = -1.94 + .5 * g; p.lClav[2] = .2 * g; p.lWrist = [0, 0, -.2 * g];
    p.rArm = [-.9, 0, -.02]; p.rFore[0] = -2.42;
    p.lStep[2] = .03 * u; p.fYaw[0] = -.85 * g; p.fYaw[1] = -.15 * g; p.lHeel = .9 * g; p.lKnee[0] = .32 + .16 * u; p.rKnee[0] = .38 + .14 * g; p.crouch = .1 + .05 * u + .02 * g; },
  // the same hand, low: she drops under his elbow and digs it in below the ribs
  bodyhook: (p, e) => { const g = Math.max(0, e), u = Math.max(0, -e) / .22;
    p.hips[1] = -.42 + .3 * u - .62 * g; p.spine = [.3 + .12 * u + .06 * g, .2 + .2 * u - .62 * g, .26 * u + .16 * g]; p.head = [-.02, .26 + .62 * g, -.12];
    p.lArm = [-.55 + .5 * u - .35 * g, 0, .3 + .3 * u + .34 * g]; p.lFore[0] = -1.75 + .35 * g; p.lWrist = [-.1, 0, .3 * g]; p.lClav[2] = .06 * g;
    p.rArm = [-.98, 0, -.02]; p.rFore[0] = -2.42;
    p.lStep[2] = .1 * g; p.lStep[0] = .05 * g; p.fYaw[0] = -.55 * g; p.lKnee[0] = .55 + .2 * u; p.rKnee[0] = .6 + .1 * u; p.crouch = .2 + .06 * u - .03 * g; p.rHeel = .5; },
  // rear elbow: no room for a fist, so she uses what's behind it. The hand stays by her collar, the point of the elbow does the work
  elbow: (p, e) => { const g = Math.max(0, e), u = Math.max(0, -e) / .22, q = Math.min(1, g * 1.3);
    p.hips[1] = -.42 - .14 * u + 1.12 * q; p.spine = [.14 + .16 * g, .2 - .16 * u + .5 * g, -.16 * g]; p.head = [.2, .26 - .95 * g, .08 * g];
    p.rArm = [-.76 - .1 * u - .55 * g, 0, -.12 - .55 * u - 1.12 * g]; p.rFore[0] = -2.35 - .12 * g; p.rClav[2] = -.24 * g; p.rWrist = [.2 * g, 0, 0];
    p.lArm = [-1.25, 0, .06]; p.lFore[0] = -1.95 + .5 * g; // the lead hand reaches for him and pulls him onto it
    p.lStep[2] = .16 * g; p.rStep[2] = .04 * g; p.fYaw[1] = .95 * g; p.lKnee[0] = .32 + .2 * g; p.rKnee[0] = .38 - .08 * g; p.crouch = .1 + .05 * g; p.rHeel = g; },
  // low kick: the shin through the side of his knee. Hips over, a turn on the standing foot, the arm thrown back to pay for it
  lowkick: (p, e) => { const g = Math.max(0, e), u = Math.max(0, -e) / .22;
    p.hips[1] = -.42 - .22 * u + 1.28 * g; p.hips[2] = -.1 * g; p.spine = [.1 - .1 * g, .2 + .1 * u - .62 * g, .22 * g]; p.head = [.18, .26 - .5 * g, -.1 * g];
    p.fFree[1] = Math.min(1, g * 4 + u * .4); p.rLeg = [.22 + .25 * u - .62 * g, 0, -.12 - .62 * g]; p.rKnee[0] = .38 + .5 * u + .9 * Math.sin(Math.PI * Math.min(1, g)) * (1 - g) - .2 * g; p.rPoint = g;
    p.rArm = [-.76 + 1.25 * g, 0, -.12 - .5 * g]; p.rFore[0] = -2.18 + 1.35 * g; p.lArm = [-1.15, 0, .1 + .14 * g]; p.lFore[0] = -2.1;
    p.fYaw[0] = .8 * g; p.lKnee[0] = .36 + .08 * g; p.crouch = .1 + .02 * g; p.lHeel = .5 * g; },
  // front kick: knee up to the chest, then the hips push the sole of the boot through him. It buys room
  teep: (p, e) => { const g = Math.max(0, e), u = Math.max(0, -e) / .22, ch = Math.min(1, Math.max(0, (e + .22) * 2.2)) * (1 - g); // ch: the chamber, on the way out
    p.hips[1] = -.42 + .5 * g + .2 * ch; p.hips[0] = -.34 * g; p.spine = [.16 - .26 * g + .1 * ch, .2 - .16 * g, 0]; p.head = [.12 + .34 * g, .26 - .32 * g, 0];
    p.fFree[1] = Math.min(1, ch * 3 + g * 3); p.rLeg = [.22 + .1 * u - 1.75 * ch - 1.46 * g, 0, -.06]; p.rKnee[0] = .38 + 1.7 * ch - .3 * g; p.rAnkle = [-.35 * g, 0, 0];
    p.lArm = [-.95, 0, .22 + .16 * g]; p.lFore[0] = -1.94 + .3 * g; p.rArm = [-.7 + .5 * g, 0, -.2 - .3 * g]; p.rFore[0] = -2.1 + .7 * g;
    p.fYaw[0] = .35 * g; p.lKnee[0] = .36 - .14 * g; p.crouch = .1 - .05 * g; p.lHeel = .45 * g; },
  // roundhouse: the finish. Knee first, hip rolled right over, the whole leg swung through at rib height and her body leaning off the other end of it
  roundhouse: (p, e) => { const g = Math.max(0, e), u = Math.max(0, -e) / .22, ch = Math.sin(Math.PI * Math.min(1, g * 1.05)) * (g < 1 ? 1 : 0);
    p.hips[1] = -.42 - .34 * u + 1.75 * g; p.hips[2] = -.34 * g; p.spine = [.1 - .12 * g, .2 + .16 * u - .8 * g, .44 * g]; p.head = [.16, .26 - .62 * g, -.26 * g];
    p.fFree[1] = Math.min(1, g * 5); p.rLeg = [.22 + .3 * u - .85 * g, 0, -.12 - 1.02 * g]; p.rKnee[0] = .38 + .3 * u + 1.35 * ch - .22 * g; p.rPoint = g;
    p.rArm = [-.76 + 1.5 * g, 0, -.12 - .55 * g]; p.rFore[0] = -2.18 + 1.6 * g; p.lArm = [-1.2 - .1 * u, 0, .1 + .1 * g]; p.lFore[0] = -2.2;
    p.fYaw[0] = 1.35 * g; p.lKnee[0] = .4 + .08 * u - .16 * g; p.crouch = .1 + .05 * u - .05 * g; p.lHeel = g; },
  // two hands on the back of his neck and the top of her helmet: never fair
  headbutt: (p, e) => { const g = Math.max(0, e), u = Math.max(0, -e) / .22, h = Math.min(1, g * 1.4);
    p.hips[1] = -.42 + .3 * h; p.hips[0] = -.14 * u; p.spine = [.12 - .42 * u + .42 * g, .2 * (1 - h), 0]; p.head = [.14 - .5 * u + .46 * g, .26 * (1 - h), 0];
    for (const [A, F, z] of [['lArm', 'lFore', .1], ['rArm', 'rFore', -.1]]) { p[A] = [-1.42 - .12 * u + .2 * g, 0, z]; p[F][0] = -.55 - .1 * u - 1.05 * g; } // she pulls him onto it
    p.lStep[2] = .12 * g; p.lKnee[0] = .32 + .1 * u + .22 * g; p.rKnee[0] = .38 + .1 * u; p.crouch = .1 + .05 * u + .05 * g; p.rHeel = .8 * g; },
});
Object.assign(FCONTACT, { hook: .37, bodyhook: .37, elbow: .36, lowkick: .4, teep: .42, roundhouse: .42, headbutt: .42 });
// ---- ways to finish it. They all run on the takedown's clock (contact at .3 of .62 s); which one is picked in 16d
Object.assign(FSPECIAL, {
  // both hands behind his head, and the knee comes up to meet it
  kneeface: (p, e) => FMOVES.knee(p, e),
  // chest to chest, then her leg reaps his out from under him and she rides him down
  reap: (p, e) => { const g = Math.max(0, e), u = Math.max(0, -e) / .22;
    p.hips[1] = -.42 + .7 * g; p.spine = [.2 + .5 * g, .2 - .3 * g, -.1 * g]; p.head = [.2 + .1 * g, .2 - .3 * g, 0];
    p.lArm = [-1.3 + .35 * g, 0, .12]; p.lFore[0] = -.8 - .4 * g; p.rArm = [-1.35 + .55 * g, 0, -.1]; p.rFore[0] = -.75 + .1 * g;
    p.fFree[1] = Math.min(1, g * 3 + u); p.rLeg = [-.7 * u + .95 * g, 0, -.16]; p.rKnee[0] = .5 - .2 * g; p.rPoint = g;
    p.lStep[2] = .14 * g; p.lKnee[0] = .42 + .3 * g; p.crouch = .12 + .1 * g; p.fYaw[0] = .2 * g; },
  // caught by the collar, turned, and the elbow comes straight down
  dropelbow: (p, e) => { const g = Math.max(0, e), u = Math.max(0, -e) / .22;
    p.hips[1] = -.42 - .2 * u + .95 * g; p.spine = [.06 - .2 * u + .74 * g, .2 - .2 * u + .3 * g, -.1 * g]; p.head = [.2, .26 - .6 * g, 0];
    p.rArm = [-2.5 * u - (1 - u) * .76 - (g > 0 ? 1.3 * Math.sin(Math.PI * Math.min(1, g * .8)) : 0) + .1 * g, 0, -.25]; p.rFore[0] = -2.4; p.lArm = [-1.2 + .5 * g, 0, .05]; p.lFore[0] = -1.1 - .5 * g;
    p.lStep[2] = .1 * g; p.lKnee[0] = .36 + .5 * g; p.rKnee[0] = .42 + .35 * g; p.crouch = .1 + .22 * g; p.rHeel = g; p.fYaw[1] = .5 * g; },
});
