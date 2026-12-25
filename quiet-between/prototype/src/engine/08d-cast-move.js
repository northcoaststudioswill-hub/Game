// ---------------------------------------------------------------- how everyone else moves: enemies, allies, crew, civilians
// poseFor hands every figure but Tender to castPose. Two halves:
//   feet    Each foot is a place on the floor. A planted foot stays at that place whatever the body does (walks on, strafes,
//           backs off, gets shouldered aside, turns, lunges); a clock geared to the ground actually covered says when it
//           lifts, and it comes down where the body is going to be. Nothing here moves a figure: it reads where the root is
//           and answers it, so the callers' own movement code stands. Same terms as Tender's gait (08b), whose smoothstep
//           and clavicle rules it uses; the leg solve is its own because these feet also go sideways and backwards.
//   body    A look is a row of numbers in CAST: how that kind of person carries, stands, walks and winds up. The poses are
//           rows in CPOSE. A new family is a new row, not new code.
// Needs s.h (the figure). Without it, in zero g or off the floor, the shared pose (08) stands, as it does for the states
// this file doesn't own: hit, float, down, getup, cower and the rest.
const CPOSE = { // left arm x, y(turn), z(out), elbow · right arm x, y, z, elbow · trunk x, y, z · head x · crouch · weapon pitch in the world (0 level ahead, -1.6 up, -2.6 back over the shoulder, + down)
  // ---- carried, nobody to fight
  hang: [-.06, 0, .13, -.26, -.06, 0, -.13, -.26, .02, 0, 0, 0, 0, .3],
  shoulder: [-.02, 0, .17, -.32, -.42, 0, -.12, -2.0, .07, 0, 0, .03, .01, -2.62], // bar or maul over the right shoulder
  present: [-.05, 0, .16, -1.15, -.06, 0, -.14, -1.35, -.04, 0, 0, -.06, 0, -1.55], // upright in the fist: drilled
  prowl: [-.3, 0, .24, -.8, .22, 0, -.3, -.5, .22, 0, 0, -.16, .06, .75], // low, the bar trailing at the knee
  wide: [-.16, 0, .42, -.62, -.16, 0, -.42, -.72, .03, 0, 0, 0, .01, .1], // arms off the body, as if they might drift
  gunlow: [-.5, .5, -.05, -.95, .1, 0, -.2, -.95, .05, .14, 0, 0, .02, .5],
  stiff: [.02, 0, .13, -.12, .02, 0, -.13, -.12, 0, 0, 0, 0, 0, .15],
  // ---- squared up
  gCrew: [-.95, 0, .34, -1.15, -.35, 0, -.62, -1.15, .2, -.2, 0, -.02, .08, -1.0], // bar cocked out to the side, free hand out
  gBrawl: [-.8, 0, .42, -1.55, -.62, 0, -.42, -1.75, .24, .12, 0, .1, .1, 0],
  gWarden: [-.7, .3, .12, -1.35, -.5, 0, -.4, -1.75, .05, .22, 0, -.02, .06, -1.75],
  gPoach: [-1.0, 0, .3, -.75, .5, 0, -.55, -.75, .38, -.35, 0, -.28, .11, .15], // down on the haunches, bar held back
  gOut: [-.75, 0, .72, -.95, -.7, 0, -.78, -1.35, .1, .1, 0, 0, .07, -1.35],
  gMaul: [-.85, .45, -.1, -1.0, -.45, 0, -.35, -1.5, .14, -.25, 0, -.02, .08, -2.1],
  gGun: [-.95, .5, -.1, -.8, -.25, 0, -.32, -1.2, .1, .22, 0, .02, .06, .05],
  gMach: [-.45, 0, .3, -.75, -.45, 0, -.3, -.75, .02, 0, 0, 0, .05, .05],
  gCordon: [-1.0, 0, .06, -1.75, -.7, 0, -.2, -1.8, .12, .22, 0, .1, .08, -1.9],
  // ---- windups: coil (reached early and held), cock (the last of it), hit (contact), through (the follow-through)
  sideA: [-1.3, 0, .1, -.25, -1.35, 0, -1.25, -.75, .05, -.7, -.12, .02, .12, -2.0], sideB: [-1.4, 0, .1, -.15, -1.45, 0, -1.45, -.95, .0, -.95, -.16, .02, .15, -2.45],
  sideH: [-.2, 0, .55, -.9, -1.45, 0, .05, -.15, .32, .5, .06, -.1, .16, -.1], sideF: [.25, 0, .5, -.9, -.95, 0, .55, -.25, .5, .85, .12, -.25, .22, .7],
  // the long-armed overhand: tall, the whole arm thrown back
  longA: [-1.0, 0, .75, -.2, -2.35, 0, -.95, -.25, -.12, -.5, -.1, .05, .02, -1.75], longB: [-1.05, 0, .95, -.15, -2.5, 0, -1.05, -.35, -.26, -.75, -.14, .1, .0, -2.2],
  longH: [.1, 0, .6, -.6, -1.4, 0, 0, -.08, .34, .45, .06, -.1, .1, -.05], longF: [.5, 0, .65, -.6, -.75, 0, .4, -.12, .55, .8, .1, -.25, .14, .6],
  chopA: [-.8, .3, .1, -1.35, -2.5, 0, -.3, -.55, -.14, -.25, 0, .05, .06, -1.8], chopB: [-.85, .3, .1, -1.35, -2.75, 0, -.25, -.75, -.22, -.35, 0, .08, .05, -2.35],
  chopH: [-.55, .3, .2, -1.3, -1.25, 0, -.05, -.1, .32, .3, 0, -.05, .13, .1], chopF: [-.4, .3, .2, -1.2, -.65, 0, .1, -.15, .48, .42, 0, -.15, .18, .95],
  lowA: [-1.2, 0, .45, -.4, .15, 0, -1.55, -.2, .34, -.55, -.12, -.25, .18, 1.75], lowB: [-1.25, 0, .5, -.3, .3, 0, -2.4, -.15, .38, -.8, -.2, -.28, .24, 2.1], // the body stays down, the bar goes up behind like a sting
  lowH: [.1, 0, .5, -1.0, -1.15, 0, -.15, -.2, .5, .4, .1, -.25, .2, .15], lowF: [.35, 0, .55, -1.0, -.7, 0, .5, -.25, .6, .85, .15, -.35, .26, .8],
  fistA: [-1.3, 0, .3, -.3, -.2, 0, -1.5, -.95, .06, -.75, -.16, .05, .1, 0], fistB: [-1.4, 0, .35, -.2, 0, 0, -1.75, -1.1, .0, -1.05, -.22, .05, .12, 0],
  fistH: [-.3, 0, .45, -1.7, -1.55, 0, .1, -.35, .32, .6, .08, -.1, .14, 0], fistF: [.1, 0, .4, -1.6, -1.35, 0, .6, -.7, .42, .95, .14, -.2, .18, 0],
  maulA: [-2.3, 0, .1, -.55, -2.4, 0, -.12, -.45, -.16, -.12, 0, .1, .08, -1.5], maulB: [-2.55, 0, .08, -.6, -2.65, 0, -.1, -.5, -.34, -.14, 0, .2, .05, -1.95],
  maulH: [-1.15, .25, -.05, -.15, -1.15, 0, .05, -.1, .5, .12, 0, -.2, .14, .25], maulF: [-.95, .25, -.05, -.15, -.95, 0, .05, -.1, .74, .16, 0, -.35, .19, .6],
  buttA: [-1.15, .4, .1, -1.35, .55, 0, -.7, -1.55, .12, -.7, -.08, .02, .1, -1.5], buttB: [-1.1, .4, .1, -1.5, .6, 0, -.8, -1.9, .06, -.95, -.1, .02, .14, -1.7],
  buttH: [-1.2, .4, -.1, -.9, -1.5, 0, -.05, -.45, .36, .55, .05, -.15, .15, -2.75], buttF: [-1.1, .4, -.1, -1.0, -1.4, 0, .12, -.4, .46, .7, .05, -.2, .17, -2.6], // barrel up and back, the stock goes in first
  machA: [-2.2, 0, .5, -.2, -2.2, 0, -.5, -.2, -.05, 0, 0, 0, .02, -1.65], machB: [-2.6, 0, .3, -.3, -2.6, 0, -.3, -.3, -.12, 0, 0, 0, 0, -1.95],
  machH: [-1.0, 0, .05, -.05, -1.0, 0, -.05, -.05, .5, 0, 0, 0, .16, .3], machF: [-.9, 0, .05, -.05, -.9, 0, -.05, -.05, .62, 0, 0, 0, .16, .55],
  // ---- shooting: up to the shoulder, then the kick; the net is whirled and let go; a boss's charge
  aimA: [-1.2, .45, -.05, -1.3, -1.25, 0, .1, -.6, .16, -.5, .04, .1, .13, 0], aimK: [-1.2, .45, -.05, -1.5, -1.2, 0, .1, -.7, -.04, -.62, .04, -.05, .09, -.1],
  netA: [-1.2, 0, .5, -.4, -2.6, 0, -.55, -.5, -.08, -.5, -.08, 0, .08, 0], netK: [.1, 0, .5, -.6, -1.3, 0, .15, -.1, .45, .55, 0, -.15, .14, 0],
  rushA: [-1.0, 0, .5, -1.4, -.5, 0, -.25, -2.0, .85, -.45, 0, -.6, .28, -1.9], rushR: [-1.15, 0, .3, -1.7, -.5, 0, -.2, -2.0, .68, -.5, 0, -.45, .14, -2.15], // the shoulder goes first, the maul rides on it
};
// step: metres a step at a crawl, and more per m/s · width: feet apart · stag: lead foot ahead in guard · toe: turned out · sway, twist,
// swing: pelvis, shoulders, arms · lean: into a run · lift: of the swinging foot · heel: heel peels up (0: a machine puts its foot down flat)
// · sink: soft knees · bounce · slack: seconds of recovery after a swing · atk: which row of CPOSE it swings with
const CAST_D = { step: [.33, .163], width: .1, stag: .13, toe: .12, sway: 1, twist: 1, swing: 1, lean: 1, lift: 1, heel: 1, sink: .014, bounce: 1, breath: 1, stoop: 0, slack: .5, load: .09, carry: 'hang', guard: 'gBrawl', atk: 'fist' };
const CAST = {
  // rival convict crews: hard used, heavy-footed, bar over the shoulder; swing it flat from the side like a pry on a hatch
  crew: { step: [.33, .141], width: .13, stag: .13, toe: .24, sway: 1.7, swing: 1.1, lean: 1.2, sink: .026, stoop: .1, carry: 'shoulder', guard: 'gCrew', atk: 'side' },
  // the League's outworkers: raised where nothing holds you down. Long loose bounding steps, arms off the body
  out: { step: [.4, .192], width: .11, stag: .15, toe: .1, sway: .8, twist: 1.3, swing: 1.3, lift: 1.5, bounce: 2, sink: .01, carry: 'wide', guard: 'gOut', atk: 'long' },
  // poachers: down for a night and gone. Low, quick, quiet; the bar comes up from behind the knee
  poach: { step: [.3, .178], width: .13, stag: .2, toe: .05, sway: .5, twist: .8, swing: .5, lean: 1.4, lift: .7, bounce: .4, sink: .055, stoop: .06, slack: .38, carry: 'prowl', guard: 'gPoach', atk: 'low' },
  // concession wardens: drilled and paid. Upright, short even steps, square to you; the blow is straight down over the shield
  warden: { step: [.3, .148], width: .1, stag: .1, toe: .04, sway: .35, twist: .5, swing: .5, lean: .5, bounce: .6, sink: .008, stoop: -.03, slack: .42, carry: 'present', guard: 'gWarden', atk: 'chop' },
  // the Cordon: her own service. Compact, balanced, hands up
  cordon: { step: [.3, .148], width: .1, stag: .16, toe: .06, sway: .6, twist: .9, swing: .8, guard: 'gCordon', atk: 'chop' },
  // convicts with nothing in their hands: brawlers. Round shoulders, wide feet, a haymaker you can see from the lift
  con: { step: [.32, .148], width: .14, stag: .15, toe: .25, sway: 1.6, twist: 1.2, swing: 1, lean: 1.2, sink: .03, stoop: .12, carry: 'hang', guard: 'gBrawl', atk: 'fist' },
  // the big ones, any crew: slow, rolling, all of it over the feet
  big: { step: [.34, .148], width: .15, stag: .16, toe: .26, sway: 2.1, twist: 1.2, swing: .8, lift: .8, bounce: 1.3, sink: .03, stoop: .06, slack: .95, load: .14, carry: 'shoulder', guard: 'gMaul', atk: 'maul' },
  // the Landing's machines: metronomes. Flat feet, no sway, no breath, a windup in clicks
  mach: { step: [.3, .118], width: .14, stag: .06, toe: 0, sway: 0, twist: 0, swing: .35, lean: .15, lift: 1.1, heel: 0, bounce: .3, breath: 0, sink: .01, slack: .8, load: 0, clicks: 4, carry: 'stiff', guard: 'gMach', atk: 'mach' },
  // ---- people
  civ: { swing: .9, lean: .8 },
  shift: { step: [.31, .163], sway: 1.3, toe: .16, stoop: .04, swing: .8 }, // the end of a long one
  rowed: { step: [.33, .178], sway: .7, toe: .06, swing: 1, sink: .008 },
  berthed: { step: [.29, .148], sway: .5, twist: .5, toe: .1, swing: .4, lean: .4, sink: .006, bounce: .5, stoop: -.02 }, // unhurried; others make way
  kid: { step: [.36, .222], sway: .8, twist: 1.4, swing: 1.6, lift: 1.4, bounce: 2 },
  old: { step: [.26, .111], width: .12, sway: 1.3, twist: .5, swing: .4, lift: .6, stoop: .16, sink: .03 }, // Miriam: 74, and a hip
  noor: { step: [.29, .155], sway: .5, twist: 1.1, swing: 1.1, stoop: .02 },
  sealer: { step: [.35, .148], width: .13, sway: 1.6, toe: .28, swing: .9, stoop: .05 },
  ruslan: { step: [.36, .148], width: .15, stag: .16, toe: .2, sway: 1.8, twist: 1.1, sink: .035, stoop: .07, carry: 'hang', guard: 'gBrawl', atk: 'fist' },
};
for (const k in CAST) CAST[k] = Object.assign({}, CAST_D, CAST[k]);
const CAST_NAME = { LEDGER: 'cordon', QUILL: 'cordon', IDRIS: 'cordon', DERYA: 'out', RUSLAN: 'ruslan', MIRIAM: 'old', NOOR: 'noor', SEALER: 'sealer', PIM: 'out', ODA: 'out', CEM: 'out' };
const CAST_TYPE = [[/^(warden|captain|ashcombe)/, 'warden'], [/^(poacher|chief)/, 'poach'], [/^(loader|colony|sentry|buried)/, 'mach'], [/^ruslan/, 'ruslan'], [/^idris/, 'cordon'], [/^convict/, 'con'], [/^(rival|boss)/, 'crew'], [/./, 'out']]; // bruisers, gunners, outworkers, the League: outworkers all
window.CAST = CAST; window.CPOSE = CPOSE; // tuning from the console
// which row a figure moves by. The big ones keep their family's feet and swing the maul
function castFor(e) { let k = 'out'; for (const [r, n] of CAST_TYPE) if (r.test(e.type)) { k = n; break; }
  const T = e.T, L = { ...CAST[k] }; if (T.weapon === 'maul' && k !== 'mach') Object.assign(L, k === 'crew' || k === 'out' ? CAST.big : { atk: 'maul', guard: 'gMaul', carry: 'shoulder', slack: .85, load: .13 });
  if (T.ranged) { L.carry = k === 'mach' ? 'gGun' : 'gunlow'; L.guard = 'gGun'; L.atk = 'butt'; } if (T.net) { L.carry = 'wide'; L.guard = 'gOut'; L.atk = 'fist'; L.net = true; }
  if (T.shield && k !== 'warden') { L.guard = 'gWarden'; L.atk = 'chop'; L.step = [.3, .19]; } if (T.runner || !T.weapon && (k === 'out' || k === 'cordon')) L.atk = 'fist';
  e.h.wk = T.weapon || null; return e.h.cast = L; }
function castLook(h) { if (h.cast) return h.cast; const nm = h.face && h.face.name, L = CAST[CAST_NAME[nm]] || (h.scale < .8 ? CAST.kid : CAST[{ berthed: 'berthed', rowed: 'rowed', shift: 'shift', escort: 'cordon', convict: 'con', outworker: 'out' }[h.cls]] || (h.fig === 'cordon' ? CAST.cordon : CAST.civ));
  return h.cast = h.wk === 'gun' ? { ...L, carry: 'gunlow', guard: 'gGun', atk: 'butt' } : h.wk ? { ...L, carry: L === CAST.cordon ? 'present' : 'shoulder', guard: L === CAST.cordon ? 'gCordon' : 'gCrew' } : L; }

// ---- the feet
let CF_T, CF_S, CF_D, CF_A; // thigh, shin, the leg's reach, the ankle over the floor when the foot is flat (from FIG, which loads after this file)
const cfFoot = side => ({ side, x: 0, z: 0, w: 0, y: 0, u: -1, T: .3, x0: 0, z0: 0, w0: 0, lx: 0, lz: 0 });
function castLift(f, T) { if (f.u >= 0) return; f.u = 0; f.T = T; f.x0 = f.x; f.z0 = f.z; f.w0 = f.w; }
// where this foot belongs under a body standing at x, z and facing yaw
function castHome(f, g, C, x, z, yaw) { const sc = g.sc, X = f.side * (C.width + .03 * g.gw) * sc, Z = (f.side > 0 ? 1 : -1) * (C.stag * g.gw + g.load * C.load) * sc, c = Math.cos(yaw), s = Math.sin(yaw);
  g.hx = x + X * c + Z * s; g.hz = z - X * s + Z * c; }
const _cv = new THREE.Vector3();
// once a frame per figure: read what the root did, run the clock, lift and set down feet
function castGait(h, C, st) { const r = h.root.position, yaw = h.root.rotation.y; let g = h.gait;
  if (!g) { CF_T = FIG.thigh; CF_S = FIG.shin; CF_D = (CF_T + CF_S) * .992; CF_A = FIG.hip - CF_T - CF_S; }
  if (!g) g = h.gait = { on: false, t: 0, x: 0, z: 0, w: 0, vx: 0, vz: 0, v: 0, ph: Math.random(), mt: 0, mov: false, l: cfFoot(1), r: cfFoot(-1), gw: 0, sc: h.scale, hx: 0, hz: 0, air: .4, Ls: .5, run: 0, load: 0, skip: 0, lunge: false, dt: 0, st: '', fd: 1, sd: 0, lx: h.parts.lLeg.position.x };
  const dt = Math.min(.1, G.t - g.t), dx = r.x - g.x, dz = r.z - g.z; g.dt = 0; if (dt <= 0 && g.on) return g;
  const jump = G.t - g.t > .4 || dt <= 0 || dx * dx + dz * dz > 1; g.t = G.t; g.x = r.x; g.z = r.z;
  if (!g.on || jump) { const back = !g.on && !jump && g.mt > 0; g.on = true; g.vx = g.vz = g.v = 0; g.mov = false; g.mt = 0; for (const f of [g.l, g.r]) { castHome(f, g, C, r.x, r.z, yaw); f.x = g.hx; f.z = g.hz; f.w = yaw + f.side * C.toe; f.u = -1; f.y = 0;
      if (back) { const o = h.parts[f === g.l ? 'lAnkle' : 'rAnkle'].getWorldPosition(_cv), ex = o.x - g.hx, ez = o.z - g.hz, e = Math.hypot(ex, ez), q = Math.min(1, .6 * g.sc / (e || 1)); f.x = g.hx + ex * q; f.z = g.hz + ez * q; } } // out of a stagger: the feet are where the stagger left them
    g.w = yaw; return g; }
  g.dt = dt; g.mt += dt; const a = 1 - Math.exp(-16 * dt); g.vx += (dx / dt - g.vx) * a; g.vz += (dz / dt - g.vz) * a; const v = g.v = Math.sqrt(g.vx * g.vx + g.vz * g.vz), sc = g.sc; g.w = yaw;
  if (r.y > .07 && !LITE.k) { for (const f of [g.l, g.r]) { castHome(f, g, C, r.x, r.z, yaw); f.x = g.hx; f.z = g.hz; f.w = yaw + f.side * C.toe; f.u = -1; f.y = 0; f.lx = ((f.x - r.x) * Math.cos(yaw) - (f.z - r.z) * Math.sin(yaw)) / g.sc; f.lz = ((f.x - r.x) * Math.sin(yaw) + (f.z - r.z) * Math.cos(yaw)) / g.sc; } g.mov = false; g.lunge = false; g.st = st; return g; } // off the ground: the feet come with them
  // the way they're going against the way they're facing: 1 ahead, 0 sideways, -1 backing off
  const cy = Math.cos(yaw), sy = Math.sin(yaw), fd = v > .05 ? (g.vx * sy + g.vz * cy) / v : 1, sd = v > .05 ? (g.vx * cy - g.vz * sy) / v : 0, k6 = Math.min(1, dt * 8); g.fd += (fd - g.fd) * k6; g.sd += (sd - g.sd) * k6;
  const vs = v / sc, run = g.run = tmS(1.9, 3.3, vs), Ls = g.Ls = Math.min(1.45, C.step[0] + C.step[1] * vs) * sc * (.62 + .38 * fd * fd - (fd < 0 ? .12 * fd * fd : 0)), duty = lerp(.6, .38, run) - .06 * tmS(3.6, 6, vs), rate = v / (2 * Ls); g.air = 1 - duty;
  const attack = st === 'strike', was = g.mov; g.mov = !attack && v > (was ? .1 : .2) * sc; const T = clamp((1 - duty) / Math.max(rate, .01), .13, .4);
  if (attack && g.st !== 'strike') { g.l.u = -1; castLift(g.l, .13); g.lunge = true; } // a blow steps in with the lead foot; the back foot holds the floor
  else if (g.mov && !was) { const p = f => (f.x - r.x) * g.vx + (f.z - r.z) * g.vz + f.side * .02 * sd, L = p(g.l) <= p(g.r); g.ph = L ? 0 : .5; castLift(L ? g.l : g.r, T); } // the foot left behind goes first
  else if (g.mov) { const p0 = g.ph; g.ph += rate * dt; if (Math.floor(g.ph) > Math.floor(p0)) castLift(g.l, T); if (Math.floor(g.ph + .5) > Math.floor(p0 + .5)) castLift(g.r, T); }
  if (!attack) g.lunge = false; g.st = st;
  const ld = st === 'windup' || st === 'rushup' ? 1 : 0; g.load += (ld - g.load) * Math.min(1, dt * 12);
  const half = g.mov ? duty / (2 * Math.max(rate, .01)) : 0, reach = g.mov ? Ls * duty + .3 * sc : (ld ? .09 : .13) * sc;
  for (const f of [g.l, g.r]) { const o = f === g.l ? g.r : g.l;
    if (f.u >= 0) { f.u = Math.min(1, f.u + dt / f.T); const u = f.u, rem = f.T * (1 - u) + half, lead = attack ? .1 : rem; // comes down where the body will be, half a stance ahead of it
      castHome(f, g, C, r.x + g.vx * lead, r.z + g.vz * lead, yaw); if (g.lunge && f === g.l) { g.hx += sy * .14 * sc; g.hz += cy * .14 * sc; }
      const e = u * u * (3 - 2 * u); f.x = f.x0 + (g.hx - f.x0) * e; f.z = f.z0 + (g.hz - f.z0) * e; f.w = f.w0 + angDiff(f.w0, yaw + f.side * C.toe) * e;
      f.y = (g.mov ? lerp(.065, .17, run) * C.lift : attack ? .07 : .045) * Math.sin(Math.PI * Math.pow(u, 1 - .3 * run)); if (u >= 1) { f.u = -1; f.y = 0; } }
    else { castHome(f, g, C, r.x, r.z, yaw); const ex = f.x - g.hx, ez = f.z - g.hz, e = Math.sqrt(ex * ex + ez * ez), tw = Math.abs(angDiff(f.w, yaw + f.side * C.toe));
      if (o.u < 0 && !attack && (e > reach || !g.mov && tw > .5)) castLift(f, g.mov ? T : .24); // pushed, turned or left standing awkwardly: take a step
      const far = (attack ? .75 : .85) * sc; if (e > far) { f.x = g.hx + ex / e * far; f.z = g.hz + ez / e * far; } }
    const wx = f.x - r.x, wz = f.z - r.z; f.lx = (wx * cy - wz * sy) / sc; f.lz = (wx * sy + wz * cy) / sc; }
  return g; }
// hip, knee and ankle that put a foot at (lx, y, lz) under this pelvis. hy, hz: the pelvis' turn and drop (x is never used here)
function castLeg(p, L, K, A, To, side, hx, lx, y, lz, hy, hz, crouch, pitch, yaw, planted) {
  const sp = Math.sin(pitch), cp = Math.cos(pitch), up = pitch > 0 ? .07 * (cp - 1) + .1 * sp : -.05 * sp * .5; if (pitch > 0) lz += .1 * (1 - cp) + .07 * sp; // a raised heel turns on the ball of the foot, which stays put
  let ty = CF_A + y + up - (FIG.hip - crouch); const c1 = Math.cos(hy), s1 = Math.sin(hy), c2 = Math.cos(hz), s2 = Math.sin(hz);
  let x = lx * c1 - lz * s1, z = lx * s1 + lz * c1; const x2 = x * c2 + ty * s2; ty = ty * c2 - x * s2; x = x2 - side * hx;
  let d = Math.sqrt(x * x + ty * ty + z * z); if (d > CF_D) { const k = CF_D / d; x *= k; ty *= k; z *= k; d = CF_D; }
  const kn = Math.PI - Math.acos(clamp((CF_T * CF_T + CF_S * CF_S - d * d) / (2 * CF_T * CF_S), -1, 1)), c = CF_T + CF_S * Math.cos(kn), sn = CF_S * Math.sin(kn), b = Math.asin(clamp(x / c, -.9, .9));
  let a = Math.atan2(z, ty) - Math.atan2(-sn, -c * Math.cos(b)); if (a > Math.PI) a -= 2 * Math.PI; else if (a < -Math.PI) a += 2 * Math.PI;
  L[0] = a; L[1] = 0; L[2] = b; K[0] = kn; K[1] = K[2] = 0; A[0] = -a - kn + pitch; A[1] = clamp(yaw - hy, -.7, .7); A[2] = -b - hz; To[0] = planted ? -Math.max(0, pitch) * .85 : pitch * .2; To[1] = To[2] = 0; }
const cfReach = (lx, lz) => { const r2 = Math.min(lx * lx + lz * lz, CF_D * CF_D * .8); return FIG.hip - CF_A - Math.sqrt(CF_D * CF_D * .995 - r2); }; // how far the hips must drop for the leg to get there
function castFeet(p, g, C, crouch, hy, hz) { const run = g.run, mw = g.mw, span = Math.max(.24, g.Ls * (1 - g.air) / g.sc);
  for (const f of [g.l, g.r]) { const back = -f.lz / span, u = f.u; let pt;
    if (u >= 0 && g.mov) pt = g.fd < 0 ? .25 * (1 - tmS(.2, .8, u)) : .6 * C.heel * (1 - tmS(.05, .4, u)) - .2 * C.heel * tmS(.45, .9, u) * (1 - run); else if (u >= 0) pt = .25 * C.heel * Math.sin(Math.PI * u);
    else pt = C.heel * (.62 * tmS(.45, 1.1, back) - .2 * tmS(.6, 1, -back) * (1 - run) * mw * Math.max(0, g.fd));
    f.pt = f.pt === undefined ? pt : f.pt + (pt - f.pt) * Math.min(1, g.dt * 26); }
  for (const f of [g.l, g.r]) if (f.u < 0) crouch = Math.max(crouch, Math.min(.17, cfReach(f.lx - f.side * g.lx, f.lz) - (f.pt > 0 ? .1 * Math.sin(f.pt) : 0)));
  g.cr = g.cr === undefined ? crouch : Math.max(crouch, g.cr + (crouch - g.cr) * Math.min(1, g.dt * 34)); p.crouch = g.cr;
  castLeg(p, p.lLeg, p.lKnee, p.lAnkle, p.lToe, 1, g.lx, g.l.lx, g.l.y, g.l.lz, hy, hz, g.cr, g.l.pt, angDiff(g.w, g.l.w), g.l.u < 0);
  castLeg(p, p.rLeg, p.rKnee, p.rAnkle, p.rToe, -1, g.lx, g.r.lx, g.r.y, g.r.lz, hy, hz, g.cr, g.r.pt, angDiff(g.w, g.r.w), g.r.u < 0); }

// ---- the body
const CAST_FAR = 18; // metres from the camera
const _cb = new Float32Array(14); // the row being mixed
const cbSet = a => { for (let i = 0; i < 14; i++) _cb[i] = a[i]; }, cbMix = (a, w) => { if (w > 0) for (let i = 0; i < 14; i++) _cb[i] += (a[i] - _cb[i]) * w; };
const CAST_OWN = { idle: 1, run: 1, windup: 1, strike: 1, aim: 1, rushup: 1, rush: 1 }, CAST_FEET = { talk: 1, use: 1, lantern: 1 };
const CAST_EXACT = ['lLeg', 'rLeg', 'lKnee', 'rKnee', 'lAnkle', 'rAnkle', 'lToe', 'rToe', 'hips'], CAST_QUICK = ['lArm', 'rArm', 'lFore', 'rFore', 'spine', 'chest', 'head'];
const cSet = (a, x, y, z) => { a[0] = x; a[1] = y; a[2] = z; };
function castWeapon(h, tgt, dt) { const n = h.hand.rotation; n.x += (tgt - n.x) * Math.min(1, dt * 16); } // the grip turns in the hand so a bar or a barrel points where the pose says
function castPose(s) { const h = s.h, st = s.state;
  if (!h || !h.fig || G.zeroG || h.root.position.y > .3 || !(CAST_OWN[st] || CAST_FEET[st])) { if (h && h.gait) { const g = h.gait; g.on = false; g.t = G.t; g.x = h.root.position.x; g.z = h.root.position.z; if (h.wk) castWeapon(h, 0, 1 / 60); } const q = poseDetail(poseBase(s), s); return !h && (st === 'idle' || st === 'talk') && !s.guard ? cmTag(q, 1 - Math.min(1, (s.speed || 0) * 2)) : q; } // cmTag: only standing about, so their own manner (09j) goes on top
  const G0 = h.gait; if (G0 && G0.on && G0.st === st && st === 'idle') { const r = h.root.position, c = camera.position, ax = r.x - c.x, az = r.z - c.z; // too far off to see a foot land: worked out every third frame, held in between
    if (ax * ax + az * az > CAST_FAR * CAST_FAR && (G0.skip = (G0.skip + 1) % 3)) return h.castP; }
  const C = castLook(h), g = castGait(h, C, st), dt = g.dt, t = s.t || 0, own = CAST_OWN[st], att = st === 'windup' || st === 'strike' || st === 'aim' || st === 'rushup', k = clamp(s.k || 0, 0, 1);
  g.gw += ((s.guard || att ? 1 : 0) - g.gw) * Math.min(1, dt * 6); if (!g.mt) g.gw = s.guard ? 1 : 0;
  const mw = g.mw = g.mov || g.v > .1 ? tmS(.05, .7, g.v) : 0, run = g.run, gw = g.gw, air = g.air, ph = g.ph, tau = Math.PI * 2, mid = air + (1 - air) / 2, fast = tmS(3.6, 6, g.v / g.sc);
  let p; if (own) p = h.castP || (h.castP = ZERO()); else p = poseDetail(poseBase({ ...s, speed: 0 }), s);
  // the pelvis: turned with the swinging leg and part of the way to where they're going, dropped on the swinging side
  const sw = Math.cos(tau * (ph - air)), way = g.mov ? clamp(Math.atan2(g.sd * Math.sign(g.fd || 1), Math.abs(g.fd)), -1, 1) * .5 * mw : 0; g.way = (g.way || 0) + (way - (g.way || 0)) * Math.min(1, dt * 7);
  const ws = Math.sin((t + h.root.id) * .4) * (1 - mw) * (1 - gw * .7), hz = (.035 * C.sway * Math.cos(tau * (ph - mid)) * (1 - .5 * run) * mw + .03 * ws * C.breath);
  let hy = -.1 * C.twist * sw * mw + g.way, crouch;
  if (own) {
    cbSet(CPOSE[C.carry]); cbMix(CPOSE[C.guard], gw); let blade = 0; const A = C.atk;
    if (st === 'windup') { let c = C.clicks ? Math.min(1, Math.ceil(k * C.clicks) / (C.clicks - 1)) : tmS(0, .42, k); cbMix(CPOSE[A + 'A'], c); cbMix(CPOSE[A + 'B'], C.clicks ? tmS(.7, .8, k) : tmS(.4, 1, k)); // in early, held, then drawn that last bit further
      if (!C.clicks) _cb[7] += Math.sin(t * 38) * .02 * k; blade = -.4 * c * (_cb[9] < 0 ? 1 : 0); }
    else if (st === 'strike') { const e = tmS(0, .24, k), f = tmS(.22, .6, k); cbSet(CPOSE[A + 'B']); cbMix(CPOSE[A + 'H'], e * e); cbMix(CPOSE[A + 'F'], f); blade = lerp(-.4, .3, e); } // contact is at .08 s of .35: all of the swing is spent getting there
    else if (st === 'aim') { if (C.net) { cbMix(CPOSE.netA, tmS(0, .3, k)); const a = t * 11; _cb[4] += Math.sin(a) * .28; _cb[6] += Math.cos(a) * .28; } else cbMix(CPOSE.aimA, tmS(0, .35, k)); blade = -.3 * tmS(0, .35, k); }
    else if (st === 'rushup') { cbMix(CPOSE.rushA, tmS(0, .4, k)); _cb[8] += Math.sin(t * 9) * .04; blade = -.4; }
    else if (st === 'rush') cbMix(CPOSE.rushR, 1);
    else if (s.since < 1.2) { const big = C.slack, w = 1 - tmS(big * .25, big, s.since); if (w > 0) { cbMix(CPOSE[s.shot ? (C.net ? 'netK' : 'aimK') : A + 'F'], s.shot ? w * (C.net ? 1 : 1 - tmS(.05, .3, s.since)) : w); } } // the swing has to be hauled back in before he's any use again
    hurtLay(h, _cb, g, att); if (h.broken) brokenLay(h, _cb, att); if (st === 'idle') gestLay(h, _cb, dt); // 16e
    const b = _cb, br = Math.sin(t * 1.8 + h.root.id) * .02 * C.breath, free = (1 - .75 * gw) * mw * (att ? 0 : 1), as = Math.cos(tau * (ph - air - .04)) * lerp(.28, .55, run) * (1 + .5 * fast) * C.swing * (g.fd < 0 ? .4 : 1) * free * (h.load ? .06 : 1), armed = h.wk ? .35 : 1, cb2 = Math.cos(2 * tau * (ph - mid));
    // arms answer the legs, bent up as the pace rises (less with something in the hand)
    const el = (-.95 * run - .2 * fast) * free;
    cSet(p.lArm, b[0] + as, b[1], b[2] + .06 * run * free); cSet(p.lFore, b[3] + el * (b[3] > -1 ? 1 : .2), 0, 0); cSet(p.rArm, b[4] - as * armed, b[5], b[6] - .06 * run * free); cSet(p.rFore, b[7] + el * armed * (b[7] > -1 ? 1 : .2), 0, 0);
    // trunk into the run, shoulders against the pelvis, eyes on whoever or whatever is ahead
    const lean = (lerp(.045, .15, run) + .1 * fast) * C.lean * mw * g.fd, ty = b[9] + .1 * C.twist * (1 + .5 * run) * sw * mw * (1 - .5 * gw) - g.way;
    hy += blade * .5; cSet(p.spine, b[8] + C.stoop + lean + br, ty - blade * .5, b[10] - hz * .8 + .035 * ws * C.breath);
    cSet(p.chest, br + p.spine[0] * .2, p.spine[1] * .25, 0); const tw = hy + p.spine[1] + p.chest[1];
    cSet(p.head, b[11] - (C.stoop + lean) * .75 - b[8] * .45 - br, -tw * (gw || att ? .72 : .5), -p.spine[2] * .8);
    crouch = b[12] + C.sink + (C.bounce * (run > 0 ? lerp(.016, .035, run) * (.5 + (run > .5 ? .5 : -.5) * cb2) : .016 * (.5 - .5 * cb2))) * mw + Math.abs(ws) * .012 + (gw && !att && C.breath ? .008 * Math.sin(t * 4.2 + h.root.id) * gw : 0);
    // hands: a fist when it matters or when it's round something, loose otherwise
    const fist = gw > .5 || att, gl = fist ? .95 : .36 + .4 * run; cSet(p.lGrip, gl, .12, fist ? .92 : .45); const gr = h.wk ? .95 : gl; cSet(p.rGrip, gr, .12, gr > .9 ? .92 : .45);
    cSet(p.lWrist, fist ? -.05 : .15, 0, fist ? 0 : .1); cSet(p.rWrist, fist || h.wk ? -.05 : .15, 0, fist ? 0 : -.1); tmFinish(p);
    if (h.wk && dt) castWeapon(h, clamp(b[13] - p.rArm[0] - p.rFore[0] - p.spine[0] - p.chest[0], -1.1, 2.5), st === 'strike' ? dt * 3 : dt);
  } else crouch = p.crouch + C.sink;
  cSet(p.hips, 0, hy, hz); castFeet(p, g, C, crouch, hy, hz); if (own && (st === 'windup' || st === 'strike')) kickLeg(p, C.atk, st, k);
  // the rig follows the pose with a lag the callers choose (6 to 12 a second), which smears a stride. The feet go on exactly
  // (after a moment to settle in), the swing nearly so; the caller's own blend then has nothing left to do
  const cur = h.cur, ex = g.mt > .22 ? 1 : 1 - Math.exp(-22 * dt), q = 1 - Math.exp(-(st === 'strike' ? 60 : att ? 14 : 11 * mw) * dt);
  for (const n of CAST_EXACT) { const c = cur[n], a = p[n]; for (let i = 0; i < 3; i++) a[i] = c[i] += (a[i] - c[i]) * ex; } p.crouch = cur.crouch += (p.crouch - cur.crouch) * ex;
  if (own && q > 0) for (const n of CAST_QUICK) { const c = cur[n], a = p[n]; for (let i = 0; i < 3; i++) c[i] += (a[i] - c[i]) * q; }
  return st === 'idle' || st === 'talk' ? cmTag(p, (1 - gw) * (1 - Math.min(1, mw * 2)) * (s.since < 1.2 ? 0 : 1)) : p; }
