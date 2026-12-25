// ---------------------------------------------------------------- characters
// Shared pose language (model space; characters face +Z, their left is +X):
//   lArm/rArm [x,y,z]: x<0 swings forward; z>0 raises left arm out, z<0 raises right arm out.
//   lFore/rFore: x<0 bends the forearm forward. lLeg/rLeg x<0 thigh forward; lKnee/rKnee x>0 bends.
//   spine [x,y,z]: x>0 leans forward, y>0 brings right shoulder forward. head likewise. crouch: metres.
const ZERO = () => ({ lArm: [0, 0, 0], rArm: [0, 0, 0], lFore: [0, 0, 0], rFore: [0, 0, 0], lLeg: [0, 0, 0], rLeg: [0, 0, 0], lKnee: [0, 0, 0], rKnee: [0, 0, 0], spine: [0, 0, 0], head: [0, 0, 0], crouch: 0,
  chest: [0, 0, 0], neck: [0, 0, 0], lClav: [0, 0, 0], rClav: [0, 0, 0], lWrist: [0, 0, 0], rWrist: [0, 0, 0], lAnkle: [0, 0, 0], rAnkle: [0, 0, 0], lToe: [0, 0, 0], rToe: [0, 0, 0], lGrip: [.35, .1, .4], rGrip: [.35, .1, .4], hips: [0, 0, 0] });
function blendPose(cur, tgt, k, dt) { const t = 1 - Math.exp(-k * dt); for (const key in tgt) { if (key === 'crouch') cur.crouch = lerp(cur.crouch, tgt.crouch, t); else for (let i = 0; i < 3; i++) cur[key][i] = lerp(cur[key][i], tgt[key][i], t); } }

// feet that stay planted: the walk cycle advances by distance covered, at the stride the leg swing produces
const LEG = .88; // hip to foot, metres
function strideRate(speed) { if (speed < .04) return 0; const amp = .75 * Math.sqrt(Math.min(speed / 5, 1.4)); return Math.PI * speed / Math.max(.3, 2 * LEG * Math.sin(amp)); }
// a blow with weight: a small wind-back, a fast snap to contact, a beat held there, then an unhurried recovery
function blow(k, contact = .35) { if (k < .12) return -.22 * Math.sin(k / .12 * Math.PI * .5); if (k < contact) { const t = (k - .12) / (contact - .12); return -.22 + 1.22 * (1 - Math.pow(1 - t, 3)); }
  if (k < contact + .1) return 1; const t = (k - contact - .1) / (1 - contact - .1); return 1 - t * t * (3 - 2 * t); }
function poseBase(s) {
  // s: {state, t, phase, speed, combo, guard}
  const p = ZERO(), ph = s.phase || 0, sp = clamp(s.speed / 5, 0, 1);
  const guard = s.guard ? 1 : 0;
  // base: idle / run / guard
  if (sp > .05) {
    const a = Math.sin(ph), b = Math.sin(ph + Math.PI), la = .75 * Math.sqrt(Math.min(s.speed / 5, 1.4));
    p.lLeg[0] = -a * la; p.rLeg[0] = -b * la;
    p.lKnee[0] = Math.max(0, Math.sin(ph - 1.4)) * 1.2 * sp + .1; p.rKnee[0] = Math.max(0, Math.sin(ph + Math.PI - 1.4)) * 1.2 * sp + .1;
    p.lArm[0] = a * .55 * sp * (1 - guard * .6) - guard * .4; p.rArm[0] = b * .55 * sp * (1 - guard * .6) - guard * .4;
    p.lFore[0] = -.5 - sp * .5 - guard * 1.1; p.rFore[0] = -.5 - sp * .5 - guard * 1.1;
    p.spine[0] = .12 * sp + .05; p.spine[1] = Math.sin(ph) * .12 * sp; p.crouch = .03 + Math.abs(Math.cos(ph)) * .04 * sp;
  } else {
    const br = Math.sin(s.t * 1.8) * .02;
    p.spine[0] = br + guard * .1; p.head[0] = -br;
    const ws = Math.sin((s.t + ph) * .33); p.spine[2] = ws * .035 * (1 - guard); p.head[2] = -ws * .03;
    p.lArm = [-.1 - guard * .45, 0, .15 + guard * .02]; p.rArm = [-.1 - guard * .45, 0, -.15 - guard * .02];
    p.lFore[0] = -.25 - guard * 1.6; p.rFore[0] = -.25 - guard * 1.75;
    p.lLeg[0] = -.08 * guard; p.rLeg[0] = .12 * guard; p.lKnee[0] = .1 + guard * .15 + Math.max(0, ws) * .14 * (1 - guard); p.rKnee[0] = .1 + guard * .2 + Math.max(0, -ws) * .14 * (1 - guard); p.crouch = guard * .06 + Math.abs(ws) * .012;
    p.lLeg[2] = .04; p.rLeg[2] = -.04;
    p.spine[1] = guard * .25;
  }
  const k = s.k || 0; // 0..1 progress through an action
  switch (s.state) {
    case 'jab': { const e = blow(k, .35); p.crouch = (p.crouch || 0) + Math.max(0, e) * .05;
      p.lArm = [-.4 - e * 1.15, 0, .15 - e * .05]; p.lFore[0] = -1.7 + e * 1.6; p.spine[1] = .25 - e * .55; p.spine[0] = .1 + e * .1; p.rArm = [-.6, 0, -.2]; p.rFore[0] = -1.9; p.lLeg[0] = -.3; p.rLeg[0] = .25; p.lKnee[0] = .3; p.rKnee[0] = .2; p.crouch = .1; break; }
    case 'cross': { const e = blow(k, .35); p.crouch = (p.crouch || 0) + Math.max(0, e) * .05;
      p.rArm = [-.4 - e * 1.2, 0, -.15 + e * .05]; p.rFore[0] = -1.8 + e * 1.7; p.spine[1] = -.2 + e * .85; p.spine[0] = .12 + e * .12; p.lArm = [-.6, 0, .2]; p.lFore[0] = -1.9; p.lLeg[0] = -.35; p.rLeg[0] = .3; p.lKnee[0] = .35; p.rKnee[0] = .25; p.crouch = .12; break; }
    case 'knee': { const e = blow(k, .4); p.crouch = (p.crouch || 0) + Math.max(0, e) * .05;
      p.rLeg[0] = -1.5 * e; p.rKnee[0] = .3 + 1.6 * e; p.lArm = [-1.2 * e - .3, 0, .3]; p.rArm = [-1.2 * e - .3, 0, -.3]; p.lFore[0] = -1.2; p.rFore[0] = -1.2; p.spine[0] = .35 * e; p.head[0] = .2 * e; p.lKnee[0] = .2; break; }
    case 'grapple':
    case 'shove': { const e = blow(k, .3); p.crouch = (p.crouch || 0) + Math.max(0, e) * .05;
      p.lArm = [-.6 - e * 1., 0, .1]; p.rArm = [-.6 - e * 1., 0, -.1]; p.lFore[0] = -1.4 + e * 1.3; p.rFore[0] = -1.4 + e * 1.3; p.spine[0] = .1 + e * .35; p.lLeg[0] = -.5 * e; p.rLeg[0] = .5 * e; p.lKnee[0] = .4; p.rKnee[0] = .1; p.crouch = .12 * e; break; }
    case 'throw': { const e = blow(k, .4); p.crouch = (p.crouch || 0) + Math.max(0, e) * .05;
      p.lArm = [-1.3 + e * .3, 0, .2]; p.rArm = [-1.3 - e * .4, 0, -.2]; p.lFore[0] = -.6; p.rFore[0] = -.3; p.spine = [.15 + e * .25, -.6 + e * 1.4, 0]; p.lLeg[0] = -.4; p.rLeg[0] = .45; p.lKnee[0] = .45; p.rKnee[0] = .2; p.crouch = .14; break; }
    case 'counter': { const e = blow(k, .3); p.crouch = (p.crouch || 0) + Math.max(0, e) * .05;
      p.lArm = [-.9, 0, .6]; p.lFore[0] = -1.6; p.rArm = [-.5 - e * 1.1, 0, -.1]; p.rFore[0] = -1.2 + e * 1.1; p.spine = [.2, -.5 + e * .9, 0]; p.lLeg[0] = .3; p.rLeg[0] = -.4; p.lKnee[0] = .5; p.rKnee[0] = .4; p.crouch = .2; break; }
    case 'charging': { const w = Math.sin(s.t * 30) * .03; p.rArm = [-2.6 + w, 0, -.1]; p.lArm = [-2.5 - w, 0, .1]; p.rFore[0] = -.5; p.lFore[0] = -.5; p.spine = [-.2, .1, 0]; p.lLeg[0] = -.4; p.rLeg[0] = .4; p.lKnee[0] = .5; p.rKnee[0] = .3; p.crouch = .16; break; }
    case 'heavy': { const e = blow(k, .35); p.crouch = (p.crouch || 0) + Math.max(0, e) * .05; p.rArm = [-2.6 + e * 1.9, 0, -.1]; p.lArm = [-2.5 + e * 1.8, 0, .1]; p.rFore[0] = -.4 + e * .3; p.lFore[0] = -.4 + e * .3; p.spine = [-.2 + e * .7, 0, 0]; p.lLeg[0] = -.6; p.rLeg[0] = .5; p.lKnee[0] = .6; p.crouch = .1 + .2 * e; break; }
    case 'takedown': { const e = blow(k, .45); p.crouch = (p.crouch || 0) + Math.max(0, e) * .05;
      p.lArm = [-2.4 * e - .3, 0, .2]; p.rArm = [-2.4 * e - .3, 0, -.2]; p.lFore[0] = -.4; p.rFore[0] = -.4; p.spine[0] = -.2 + e * .8; p.head[0] = .3 * e; p.lLeg[0] = -.6 * e; p.lKnee[0] = .3 + .9 * e; p.rKnee[0] = .5; p.crouch = .1 + .25 * e; break; }
    case 'dodge': p.spine[0] = .5; p.lLeg[0] = -.8; p.rLeg[0] = .4; p.lKnee[0] = 1.2; p.rKnee[0] = .9; p.lArm = [-.8, 0, .4]; p.rArm = [-.8, 0, -.4]; p.lFore[0] = -1.4; p.rFore[0] = -1.4; p.crouch = .35; break;
    case 'hit': { const e = k < .15 ? k / .15 : 1 - (k - .15) / .85 * .8; p.spine[0] = -.5 * e; p.spine[1] = .25 * e; p.head[0] = -.55 * e; p.head[2] = .2 * e; p.lArm = [.3 * e, 0, .5 * e + .1]; p.rArm = [.3 * e, 0, -.5 * e - .1]; p.lFore[0] = -.6; p.rFore[0] = -.6; p.crouch = .1 + .06 * e; p.lKnee[0] = .2 + .2 * e; break; }
    case 'brace': p.lLeg = [0, 0, .25]; p.rLeg = [0, 0, -.25]; p.lKnee[0] = .45; p.rKnee[0] = .45; p.crouch = .22; p.lArm = [-.3, 0, .9]; p.rArm = [-.3, 0, -.9]; p.lFore[0] = -.4; p.rFore[0] = -.4; p.spine[0] = .2; break;
    case 'use': p.rArm = [-1.1, 0, -.1]; p.rFore[0] = -.6; p.spine[0] = .15; break;
    case 'windup': p.rArm = [-2.7, 0, -.2]; p.rFore[0] = -.6; p.spine = [-.15, -.35, 0]; p.lArm = [-.6, 0, .3]; p.lFore[0] = -1.2; p.crouch = .08; break;
    case 'strike': p.rArm = [-.7, 0, -.1]; p.rFore[0] = -.1; p.spine = [.4, .4, 0]; p.lArm = [.2, 0, .3]; p.lLeg[0] = -.5; p.lKnee[0] = .5; p.crouch = .15; break;
    case 'aim': p.rArm = [-1.5, 0, 0]; p.rFore[0] = -.05; p.lArm = [-1.3, 0, -.35]; p.lFore[0] = -.5; p.spine[1] = .15; break;
    case 'float': { const w = Math.sin(s.t * 2.3); p.lArm = [w * .6 - .6, 0, 1.1]; p.rArm = [-w * .6 - .6, 0, -1.1]; p.lLeg[0] = w * .5; p.rLeg[0] = -w * .5; p.lKnee[0] = .8; p.rKnee[0] = .6; p.lFore[0] = -.5; p.rFore[0] = -.5; break; }
    case 'cower': p.crouch = .42; p.spine[0] = .55; p.head[0] = .3; p.lArm = [-2.5, 0, .5]; p.rArm = [-2.5, 0, -.5]; p.lFore[0] = -1.6; p.rFore[0] = -1.6; p.lLeg[0] = -.9; p.rLeg[0] = -.7; p.lKnee[0] = 1.6; p.rKnee[0] = 1.5; break;
    case 'lantern': p.rArm = [-.6, 0, -.15]; p.rFore[0] = -1.1; p.lArm = [-.1, 0, .06]; p.lFore[0] = -.3; break;
    case 'skid': p.spine[0] = -.35; p.lLeg[0] = -.7; p.rLeg[0] = -.2; p.lKnee[0] = .3; p.rKnee[0] = .9; p.lArm = [-.4, 0, .9]; p.rArm = [-.4, 0, -.9]; p.lFore[0] = -.5; p.rFore[0] = -.5; p.crouch = .22; break;
    case 'pant': { const b = Math.sin(s.t * 5) * .05; p.spine[0] = .75 + b; p.head[0] = -.35; p.lArm = [-.9, 0, .25]; p.rArm = [-.9, 0, -.25]; p.lFore[0] = -.2; p.rFore[0] = -.2; p.lKnee[0] = .55; p.rKnee[0] = .55; p.lLeg[0] = -.3; p.rLeg[0] = -.3; p.crouch = .2; break; }
    case 'vault': p.lArm = [-1.1, 0, .5]; p.lFore[0] = -.1; p.rArm = [-.6, 0, -1]; p.rFore[0] = -.5; p.spine = [.25, 0, .45]; p.lLeg = [-.8, 0, .7]; p.rLeg = [-.5, 0, 1]; p.lKnee[0] = 1.1; p.rKnee[0] = .7; p.crouch = .1; break;
    case 'getup': { const e = 1 - k; p.crouch = .5 * e; p.spine[0] = .7 * e; p.lArm = [-.9 * e, 0, .3]; p.rArm = [-.9 * e, 0, -.3]; p.lFore[0] = -.4; p.rFore[0] = -.4; p.lLeg[0] = -1.2 * e; p.lKnee[0] = 1.8 * e; p.rLeg[0] = -.2 * e; p.rKnee[0] = 1.5 * e; break; }
    case 'down': p.lArm = [0, 0, .5]; p.rArm = [-.4, 0, -.7]; p.lKnee[0] = .4; break;
    case 'talk': p.lArm = [-.3, 0, .1]; p.lFore[0] = -1.1 + Math.sin(s.t * 3) * .2; p.rArm = [-.1, 0, -.05]; p.rFore[0] = -.3; break;
  }
  return p;
}

// ---- procedural suited humanoid (hijackers, Cordon troopers, Derya)
const capsule = (r, l, m) => new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 6, 16), m);
// hard-surface shapes for suits: flat-faceted solids turned from a profile (bottom to top), so every edge is a real edge
const HARD_GEO = {};
function facet(key, pts, sides, turn = 0) { if (HARD_GEO[key]) return HARD_GEO[key];
  let g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(r, 1e-4), y)), sides); if (turn) g.rotateY(turn);
  g = g.toNonIndexed(); g.computeVertexNormals(); return HARD_GEO[key] = g; }
// a limb segment: an eight-sided tapered barrel with chamfered ends, the same overall size as the capsule it replaces
const hardSeg = (r, l, m, taper = .84) => { const h = l / 2 + r * .82;
  return new THREE.Mesh(facet(`seg${r},${l},${taper}`, [[r * .5 * taper, -h], [r * taper, -h + r * .3], [r * 1.04, h - r * .55], [r * .92, h - r * .2], [r * .5, h]], 8, Math.PI / 8), m); };
// the torso: wide and flat across the shoulders, cut in hard to the waist
const hardChest = (r, l, m) => { const h = l / 2 + r * .9;
  return new THREE.Mesh(facet(`chest${r},${l}`, [[r * .5, -h], [r * .8, -h + r * .25], [r * .86, -h * .25], [r * 1.12, h * .45], [r * 1.08, h - r * .3], [r * .62, h]], 8, Math.PI / 8), m); };
// the helmet: a panelled dome, flat on top, raked at the back
const hardHelm = m => new THREE.Mesh(facet('helm', [[.001, -.15], [.105, -.142], [.158, -.085], [.176, -.005], [.172, .07], [.138, .135], [.07, .172], [.001, .176]], 10, Math.PI / 10), m);
// a joint: a drum across the hinge
const hardJoint = (r, w, m) => { const g = HARD_GEO[`j${r},${w}`] || (HARD_GEO[`j${r},${w}`] = (() => { let c = new THREE.CylinderGeometry(r, r, w, 10).rotateZ(Math.PI / 2).toNonIndexed(); c.computeVertexNormals(); return c; })()); return new THREE.Mesh(g, m); };

// ---- suit surfaces: one set of canvas maps per kind of suit, shared by everyone who wears it
// cordon: clean plate with piping (Tender before the fall). convict: patched grey issue with a stencilled number.
// work: hijacker and salvager rigs, scuffed and greasy. civ: Lowmarket cloth. Each kind has albedo detail,
// a roughness map (worn edges shine) and a bump map (seams sink in). The base colour still comes from the material.
const SUITTEX = {};
function suitTex(kind, trim) {
  const key = kind + (trim ? 'T' : ''); if (SUITTEX[key]) return SUITTEX[key];
  const N = 256, seed = mulberry((kind.length * 7919 + (trim ? 31 : 0)) | 0), r = (a, b) => a + seed() * (b - a);
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = N; return [c, c.getContext('2d')]; };
  const [ca, a] = mk(), [cr, ro] = mk(), [cb, bu] = mk();
  const base = kind === 'cordon' || kind === 'cloth' ? 236 : kind === 'civ' ? 222 : 214;
  a.fillStyle = `rgb(${base},${base},${base})`; a.fillRect(0, 0, N, N);
  const rgh = trim ? (kind === 'cordon' ? 120 : 150) : kind === 'civ' || kind === 'cloth' ? 225 : kind === 'cordon' ? 160 : 190;
  ro.fillStyle = `rgb(${rgh},${rgh},${rgh})`; ro.fillRect(0, 0, N, N);
  bu.fillStyle = '#808080'; bu.fillRect(0, 0, N, N);
  // mottling, so no two hand-widths of suit catch the light the same way
  const mot = kind === 'cloth' ? .3 : 1; // cloth is one dye lot: the mottling is barely there
  for (let i = 0; i < 500; i++) { const v = r(-1, 1) * mot; a.fillStyle = v > 0 ? `rgba(255,255,255,${.04 * v})` : `rgba(0,0,0,${-.06 * v})`; a.beginPath(); a.arc(r(0, N), r(0, N), r(4, 22), 0, 7); a.fill(); }
  if (kind === 'cloth') { // suit cloth: a fine weave, no hems (the figure's seams are built, not painted)
    for (let y = 0; y < N; y += 2) { a.fillStyle = 'rgba(0,0,0,.022)'; a.fillRect(0, y, N, 1); bu.fillStyle = 'rgba(0,0,0,.12)'; bu.fillRect(0, y, N, 1); }
    for (let x = 0; x < N; x += 3) { a.fillStyle = 'rgba(255,255,255,.015)'; a.fillRect(x, 0, 1, N); }
  } else if (kind === 'civ' && !trim) {
    // cloth: a weave and a hem
    for (let y = 0; y < N; y += 3) { a.fillStyle = 'rgba(0,0,0,.07)'; a.fillRect(0, y, N, 1); bu.fillStyle = 'rgba(0,0,0,.25)'; bu.fillRect(0, y, N, 1); }
    for (let x = 0; x < N; x += 4) { a.fillStyle = 'rgba(255,255,255,.04)'; a.fillRect(x, 0, 1, N); }
    a.fillStyle = 'rgba(0,0,0,.25)'; a.fillRect(0, N * .9, N, 5); bu.fillStyle = '#5a5a5a'; bu.fillRect(0, N * .9, N, 5);
  } else {
    // panel seams: a recessed line with a lit lip on one side
    const rows = trim ? [0, N * .5] : [0, N * .3, N * .62], cols = trim ? [0, N * .25, N * .5, N * .75] : [0, N * .5];
    for (const y of rows) { a.fillStyle = 'rgba(0,0,0,.42)'; a.fillRect(0, y, N, 3); a.fillStyle = 'rgba(255,255,255,.22)'; a.fillRect(0, y + 3, N, 1);
      bu.fillStyle = '#202020'; bu.fillRect(0, y, N, 3); bu.fillStyle = '#b0b0b0'; bu.fillRect(0, y + 3, N, 2); }
    for (const x of cols) { a.fillStyle = 'rgba(0,0,0,.38)'; a.fillRect(x, 0, 2, N); bu.fillStyle = '#202020'; bu.fillRect(x, 0, 2, N); }
    // edge wear: bright, smooth nicks hugging every seam (paint gone, metal or weave showing)
    for (const y of rows) for (let i = 0; i < (kind === 'cordon' ? 40 : 110); i++) {
      const x = r(0, N), yy = y + r(-7, 9), w = r(2, 14), h = r(1, 3);
      a.fillStyle = `rgba(255,250,240,${r(.15, .45)})`; a.fillRect(x, yy, w, h); ro.fillStyle = 'rgba(40,40,40,.6)'; ro.fillRect(x, yy, w, h);
    }
    // scuffs and scratches
    const sc = kind === 'cordon' ? 25 : kind === 'work' ? 110 : 80;
    for (let i = 0; i < sc; i++) { const x = r(0, N), y = r(0, N), L = r(5, 30), an = r(-.6, .6);
      a.strokeStyle = seed() < .5 ? `rgba(255,255,255,${r(.08, .25)})` : `rgba(0,0,0,${r(.1, .3)})`; a.lineWidth = r(.6, 1.6);
      a.beginPath(); a.moveTo(x, y); a.lineTo(x + Math.cos(an) * L, y + Math.sin(an) * L); a.stroke();
      ro.strokeStyle = 'rgba(60,60,60,.5)'; ro.lineWidth = 1; ro.beginPath(); ro.moveTo(x, y); ro.lineTo(x + Math.cos(an) * L, y + Math.sin(an) * L); ro.stroke(); }
    if (trim) { // fasteners along the plate seams
      a.fillStyle = 'rgba(0,0,0,.5)'; bu.fillStyle = '#e0e0e0';
      for (const y of rows) for (let x = 8; x < N; x += 32) { a.beginPath(); a.arc(x, y + 9, 2.4, 0, 7); a.fill(); bu.beginPath(); bu.arc(x, y + 9, 2.4, 0, 7); bu.fill(); }
    }
  }
  if (kind === 'cordon' && !trim) { // service piping and a ring-badge
    a.fillStyle = 'rgba(255,255,255,.35)'; a.fillRect(0, N * .3 + 12, N, 2); a.fillRect(0, N * .3 + 17, N, 1);
    a.strokeStyle = 'rgba(255,255,255,.5)'; a.lineWidth = 2; a.beginPath(); a.arc(N * .78, N * .46, 9, 0, 7); a.stroke(); a.beginPath(); a.arc(N * .78, N * .46, 4, 0, 7); a.stroke();
  }
  if ((kind === 'convict' || kind === 'work') && !trim) {
    // patches stitched over old tears, in whatever material the fab had that week
    for (let i = 0; i < 4; i++) { const x = r(10, N - 60), y = r(10, N - 50), w = r(26, 52), h = r(20, 40), t = seed() < .5;
      a.fillStyle = t ? 'rgba(0,0,0,.2)' : 'rgba(255,255,255,.12)'; a.fillRect(x, y, w, h); bu.fillStyle = '#9a9a9a'; bu.fillRect(x, y, w, h);
      a.fillStyle = 'rgba(0,0,0,.55)'; for (let q = 0; q < w; q += 5) { a.fillRect(x + q, y - 1, 2, 2); a.fillRect(x + q, y + h - 1, 2, 2); } for (let q = 0; q < h; q += 5) { a.fillRect(x - 1, y + q, 2, 2); a.fillRect(x + w - 1, y + q, 2, 2); } }
    // grime pooled low, where the suit meets everything
    const g = a.createLinearGradient(0, N * .55, 0, N); g.addColorStop(0, 'rgba(40,30,15,0)'); g.addColorStop(1, 'rgba(40,30,15,.35)'); a.fillStyle = g; a.fillRect(0, 0, N, N);
  }
  if (kind === 'convict' && !trim) { // the number the Cordon gave you instead of your name
    a.font = 'bold 22px monospace'; a.fillStyle = 'rgba(10,10,10,.6)'; a.textBaseline = 'middle';
    a.fillText('C-' + (4000 + ((seed() * 5000) | 0)), N * .55, N * .46); a.fillText('C-' + (4000 + ((seed() * 5000) | 0)), N * .05, N * .8);
  }
  const t = (c, srgb) => { const x = new THREE.CanvasTexture(c); if (srgb) x.colorSpace = THREE.SRGBColorSpace; x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = 4; return x; };
  return (SUITTEX[key] = { map: t(ca, true), rough: t(cr), bump: t(cb) });
}

// ---- reflections: a small cube of the room around Tender's head, rendered one face at a time over a few frames and
// shared by every visor and hard plate in the scene, so a visor shows the strip lights and the fire you're standing near
// 8-bit, not half-float: a half-float capture can pick up an invalid value (NaN/inf) from something bright in the scene, and
// every suit, visor and puddle that reflects it then renders solid black (seen on Harbor). 8-bit can't store one. Also lighter on phones.
const ENV = { hide: [], rt: new THREE.WebGLCubeRenderTarget(COARSE ? 48 : 64, { type: THREE.UnsignedByteType, colorSpace: THREE.SRGBColorSpace, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), face: 0, tick: 0 };
ENV.cam = new THREE.CubeCamera(.15, 60, ENV.rt);
function envTick() {
  if (SET.refl === false) return;
  if (++ENV.tick % ((MF || LM || SP || HU ? 3 : 1) * (COARSE ? 3 : 2))) return; // open spaces are mostly sky: refresh less
  const c = ENV.cam; if (c.coordinateSystem !== renderer.coordinateSystem) { c.coordinateSystem = renderer.coordinateSystem; c.updateCoordinateSystem(); }
  c.position.set(player.x, (player.y || 0) + 1.6, player.z); c.updateMatrixWorld();
  const vis = player.root.visible; player.root.visible = false; for (const o of ENV.hide) o.visible = false; // the sun and flares would turn every reflection into a lamp
  const prev = renderer.getRenderTarget(), f = ENV.face, mip = ENV.rt.texture.generateMipmaps;
  ENV.rt.texture.generateMipmaps = f === 5 && mip;
  renderer.setRenderTarget(ENV.rt, f); renderer.render(scene, c.children[f]);
  ENV.rt.texture.generateMipmaps = mip;
  renderer.setRenderTarget(prev); player.root.visible = vis; for (const o of ENV.hide) o.visible = true;
  if (f === 5) ENV.rt.texture.needsPMREMUpdate = true;
  ENV.face = (f + 1) % 6;
}

// ---- weather on the suit: rain darkens cloth and turns plate glossy, Harbor grime builds up over a drop
const HUMS = [];
const WX = { wet: 0, grime: 0 };
function suitWeather(dt) {
  let wetT = 0;
  if (HB && typeof HBS !== 'undefined' && HBS.rainMesh) wetT = HBS.rainMesh.visible ? (typeof EVS !== 'undefined' && EVS.stormT > 0 ? 1 : .8) : 0;
  WX.wet += (wetT - WX.wet) * Math.min(1, dt * (wetT > WX.wet ? .45 : .09));
  if (HB && G.phase === 'play' && !(HBS.rainMesh && !HBS.rainMesh.visible && HBS.insideZ !== undefined && player.z < HBS.insideZ)) WX.grime = Math.min(.55, WX.grime + dt / 300);
  for (const h of HUMS) {
    const w = WX.wet, gr = h.isPlayer ? WX.grime + (h.acid || 0) : HB ? .25 : 0;
    if (h.acid) h.acid = Math.max(0, h.acid - dt * .01);
    h.suitMat.color.copy(h.base.suit).lerp(_grimeCol, Math.min(.6, gr)).multiplyScalar(1 - .28 * w);
    h.suitMat.roughness = h.base.sr * (1 - .62 * w); h.suitMat.envMapIntensity = h.base.se + .9 * w;
    h.trimMat.roughness = h.base.tr * (1 - .55 * w); h.trimMat.envMapIntensity = h.base.te + .8 * w;
    if (h.flash > 0 || h.fl0) { h.flash = Math.max(0, (h.flash || 0) - dt * 7); const f = h.flash * h.flash; h.suitMat.emissive.setRGB(f * 1.6, f * (h.isPlayer ? .5 : 1.3), f * (h.isPlayer ? .4 : 1)); h.trimMat.emissive.copy(h.suitMat.emissive); h.fl0 = h.flash > 0; }
  }
}
const _grimeCol = new THREE.Color(0x5c4a26);
// ---- the rest of the skeleton, worked out from the big joints: hands that make fists and open to talk, wrists that
// follow through, a chest that breathes and counter-turns against the hips, collarbones that lift with the arms,
// ankles that keep the feet under her and roll through a step, toes that push off
function poseFor(s) { if (!s.tender) return castPose(s); /* everyone else: 08d */ const own = s.tender && (FMOVES[s.state] || TREACT[s.state]), p = poseDetail(poseBase(own ? { ...s, state: 'idle', speed: 0 } : s), s); return s.tender ? tenderMove(tenderFight(p, s), s) : p; }
// ---- Tender fights like someone who was taught: a bladed stance (left side forward, hips turned away), fists at the jaw,
// chin down, weight on the balls of her feet. Every strike starts from there and goes back there, and the hips drive it:
// they turn through a cross, through the heavy, through the throw. Only she uses this; everyone else keeps the plain guard.
// The out-stroke is blow() (a small wind-back, a snap to contact, a beat held); after the beat she recovers to the stance.
const FSTANCE = { hips: -.42, spine: [.12, .2, 0], head: [.14, .26, 0], lArm: [-1.0, 0, .02], lFore: -1.94, rArm: [-.76, 0, -.12], rFore: -2.18,
  lLeg: [-.24, 0, .1], rLeg: [.22, 0, -.12], lKnee: .32, rKnee: .38, crouch: .09 };
const fmix = (a, b, t) => a + (b - a) * t, fsm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
function fStance(p, s, amt) { const F = FSTANCE, t = s.t || 0, bob = Math.sin(t * 4.6) * .012;
  p.hips[1] = F.hips * amt; p.spine[0] = fmix(p.spine[0], F.spine[0], amt); p.spine[1] = fmix(p.spine[1], F.spine[1], amt);
  p.head[0] = fmix(p.head[0], F.head[0], amt); p.head[1] = fmix(p.head[1], F.head[1], amt);
  for (const k of ['lArm', 'rArm']) for (let i = 0; i < 3; i++) p[k][i] = fmix(p[k][i], F[k][i], amt);
  p.lFore[0] = fmix(p.lFore[0], F.lFore, amt); p.rFore[0] = fmix(p.rFore[0], F.rFore, amt); }
// ---- feet that stay put. In a move the pelvis turns and travels over the feet, not the feet round with the pelvis: the
// stance fixes where each sole sits (root space), a move says how far a foot steps (lStep/rStep, metres, root space; moving
// both back is the same as the weight going forward), how far it pivots on the ball (fYaw), how much the whole footprint
// turns with her (fFree[2]) and how much a leg is the move's own (fFree[0|1]: the knee's rear leg). Then each leg is re-aimed.
const FLEG = { x: .101, th: .37, sh: .415, hip: .86 };
function fRot(v, a, i, j) { const c = Math.cos(a), s = Math.sin(a), x = v[i], y = v[j]; v[i] = x * c - y * s; v[j] = x * s + y * c; }
function legFoot(hips, side, leg, kn) { const v = [0, -(FLEG.th + FLEG.sh * Math.cos(kn)), -FLEG.sh * Math.sin(kn)];
  fRot(v, leg[2], 0, 1); fRot(v, leg[1], 2, 0); fRot(v, leg[0], 1, 2); v[0] += side * FLEG.x; fRot(v, hips[2], 0, 1); fRot(v, hips[1], 2, 0); fRot(v, hips[0], 1, 2); return v; }
function legAim(hips, crouch, side, kn, ps, X, Z) { const v = [X, -(FLEG.hip - crouch), Z]; fRot(v, -hips[0], 1, 2); fRot(v, -hips[1], 2, 0); fRot(v, -hips[2], 0, 1); v[0] -= side * FLEG.x;
  const T = FLEG.th, Sh = FLEG.sh, d2 = v[0] * v[0] + v[1] * v[1] + v[2] * v[2]; kn = Math.max(kn, Math.acos(clamp((d2 - T * T - Sh * Sh) / (2 * T * Sh), -1, 1))); // never longer than the way down to the floor
  const A = T + Sh * Math.cos(kn), B = Sh * Math.sin(kn), cp = Math.cos(ps), sn = Math.sin(ps);
  const ph = Math.asin(clamp((v[0] + B * sn) / (A * cp), -1, 1)), a = A * Math.cos(ph), b = A * Math.sin(ph) * sn + B * cp;
  return [Math.asin(clamp(-v[2] / Math.hypot(a, b), -1, 1)) - Math.atan2(b, a), ps, ph, kn]; }
let _fFeet = null;
function fPlant(p) { const F = FSTANCE; if (!_fFeet) _fFeet = [legFoot([0, F.hips, 0], 1, F.lLeg, F.lKnee), legFoot([0, F.hips, 0], -1, F.rLeg, F.rKnee)];
  const rot = p.fFree[2];
  for (const [i, side, L, K, S] of [[0, 1, 'lLeg', 'lKnee', 'lStep'], [1, -1, 'rLeg', 'rKnee', 'rStep']]) { const free = clamp(p.fFree[i], 0, 1); if (free >= 1) continue;
    const f = [..._fFeet[i]]; if (rot) fRot(f, rot, 2, 0);
    const aim = legAim(p.hips, p.crouch, side, p[K][0], F.hips + rot + p.fYaw[i] - p.hips[1], f[0] + p[S][0], f[2] + p[S][2]);
    for (let j = 0; j < 3; j++) p[L][j] = fmix(aim[j], p[L][j], free); p[K][0] = fmix(aim[3], p[K][0], free); } }
const FKEYS = ['lStep', 'rStep', 'fYaw', 'fFree'];
function fFeetInit(p) { for (const k of FKEYS) p[k] = [0, 0, 0]; }
// a strike's shape at e (-.22 wound back, 0 stance, 1 contact); pieces it doesn't name stay in the stance.
// g is the out-stroke (0..1), u the wind-back (0..1).
const FMOVES = {
  // the jab: the lead hand straight out and back along the same line, a half step in on the lead foot, the lead
  // shoulder up over her chin and the rear fist parked on her jaw
  jab: (p, e) => { const g = Math.max(0, e), u = Math.max(0, -e) / .22;
    p.hips[1] = -.42 - .16 * e; p.spine[1] = .2 - .42 * e; p.spine[0] = .12 + .1 * g; p.spine[2] = -.05 * g; p.head[1] = .26 + .32 * e; p.head[0] = .2; p.head[2] = .04 * g;
    p.lArm = [-.98 - .8 * e, 0, .02 + .66 * e]; p.lFore[0] = -2.02 + 1.97 * e; p.lClav[2] = .16 * g; p.lWrist = [-.05, 0, -.35 * g]; // the fist turns over as it lands
    p.rArm = [-.86, 0, -.06]; p.rFore[0] = -2.4;
    p.lStep[2] = .05 * g + .02 * u; p.rStep[2] = -.06 * g + .02 * u; p.lKnee[0] = .32 + .12 * g; p.rKnee[0] = .38 - .04 * g; p.crouch = .09 + .025 * g + .01 * u; p.rHeel = .3 * g; },
  // the cross: the rear heel turns out and the hips go through, the weight goes onto the front foot, the rear shoulder
  // comes up to cover her chin and the lead hand comes home to her face
  cross: (p, e) => { const g = Math.max(0, e), u = Math.max(0, -e) / .22;
    p.hips[1] = -.42 - .1 * u + .76 * g; p.spine[1] = .2 - .06 * u + .26 * g; p.spine[0] = .12 + .18 * g; p.spine[2] = -.08 * g; p.head[1] = .26 - .66 * g; p.head[0] = .22; p.head[2] = .06 * g;
    p.rArm = [-.82 - .92 * e, 0, -.1 - .55 * e]; p.rFore[0] = -2.32 + 2.27 * e; p.rClav[2] = -.18 * g; p.rWrist = [-.05, 0, .35 * g];
    p.lArm = [-1.04, 0, .14]; p.lFore[0] = -2.4;
    p.lStep[2] = p.rStep[2] = .03 * u - .1 * g; p.fYaw[1] = .6 * g; p.fYaw[0] = .08 * g;
    p.rKnee[0] = .38 + .16 * g; p.lKnee[0] = .32 + .16 * g; p.crouch = .09 + .05 * g; p.rHeel = g; },
  // the knee: both hands up for the back of his head, then a haul down onto the knee as the hips drive through;
  // she leans back off it, up on the ball of the standing foot
  knee: (p, e) => { const g = Math.max(0, e), reach = e < 0 ? 1 : 1 - g;
    p.hips[1] = -.42 + .42 * g; p.hips[0] = -.24 * g; p.spine[0] = .12 + .14 * reach - .16 * g; p.spine[1] = .2 * (1 - g); p.spine[2] = -.04 * g; p.head = [.28 + .08 * g, .26 * (1 - g), 0];
    p.lArm = [fmix(-.6, -1.75, reach), 0, fmix(.34, .08, reach)]; p.rArm = [fmix(-.6, -1.75, reach), 0, fmix(-.34, -.08, reach)]; p.lFore[0] = p.rFore[0] = fmix(-1.15, -.6, reach);
    p.rLeg = [.22 - 1.95 * g, 0, -.02]; p.rKnee[0] = .38 + 1.75 * g; p.fFree[1] = Math.min(1, g * 3);
    p.lStep[0] = -.03 * g; p.lStep[2] = -.06 * g; p.lKnee[0] = .32 - .2 * g; p.crouch = .09 - .06 * g; p.lHeel = g; p.rPoint = g; },
  // the shove: hands drawn in to her chest and the knees sinking, then the legs and the hips put him away: a step in
  // on the lead foot, the rear leg driving straight, both arms out
  shove: (p, e) => { const g = Math.max(0, e), u = Math.max(0, -e) / .22;
    p.hips[1] = -.42 + .42 * g; p.spine[0] = .12 - .05 * u + .3 * g; p.spine[1] = .2 * (1 - g); p.head = [.1 + .06 * g, .26 * (1 - g), 0];
    for (const [A, F, z] of [['lArm', 'lFore', .06], ['rArm', 'rFore', -.06]]) { p[A] = [e < 0 ? -.95 + .4 * u : -.95 - .6 * g, 0, z]; p[F][0] = e < 0 ? -2.1 - .25 * u : -2.1 + 1.95 * g; }
    p.lStep[2] = .03 * u + .06 * g; p.rStep[2] = .03 * u - .12 * g; p.fYaw[1] = .35 * g;
    p.lKnee[0] = .32 + .1 * u + .2 * g; p.rKnee[0] = .38 + .1 * u - .18 * g; p.crouch = .09 + .05 * u + .07 * g; p.rHeel = g; },
  // the throw: she turns away first, then turns in under him, the hips dropping and the whole footprint swinging round
  // with her; the lead hand hauls him to her hip and the rear arm drives him across her
  throw: (p, e) => { const g = Math.max(0, e);
    p.hips[1] = -.42 + 1.3 * e; p.spine = [.16 + .18 * g, .2 + .3 * e, -.12 * g]; p.head = [.12, .26 - .9 * e, 0];
    p.lArm = [-1.35 + .65 * e, 0, .12 + .3 * e]; p.lFore[0] = -.9 - .9 * e;
    p.rArm = [-1.3 - .2 * e, 0, -.15 + .65 * e]; p.rFore[0] = -.7 + .5 * e;
    p.fFree[2] = .6 * g; p.fYaw[0] = .25 * g; p.fYaw[1] = .3 * g; p.rStep[2] = .06 * g; p.lStep[2] = -.04 * g;
    p.lKnee[0] = .45 + .12 * g; p.rKnee[0] = .45 + .14 * g; p.crouch = .13 + .09 * g; p.rHeel = Math.max(0, e); },
  // the counter: already off the line (dropped and leaning out to her right, the lead forearm turning his arm away),
  // then up out of it with the rear hand rising through the middle, an uppercut, the hips turning it in
  counter: (p, e) => { const g = Math.max(0, e), u = Math.max(0, -e) / .22, sl = e < 0 ? 1 : 1 - .75 * g;
    p.hips[1] = -.52 - .06 * u + .78 * g; p.spine = [.22 - .06 * g, -.12 + .52 * g, .22 * sl - .06 * g]; p.head = [.12 + .06 * g, .22 - .44 * g, -.12 * sl];
    p.lArm = [-1.32, 0, .3 - .08 * g]; p.lFore[0] = -1.6;
    p.rArm = [-.25 - 1.0 * g + .08 * u, 0, -.18 + .1 * g]; p.rFore[0] = -1.8 + .14 * g; p.rClav[2] = -.1 * g; p.rWrist = [.1, 0, .5];
    p.lStep[0] = p.rStep[0] = .06 * sl; p.lStep[2] = p.rStep[2] = -.04 * g;
    p.lKnee[0] = .32 + .14 * sl; p.rKnee[0] = .38 + .26 * sl; p.crouch = .09 + .12 * sl; p.rHeel = .8 * g; p.fYaw[1] = .4 * g; },
  // held back: turned away over the back foot, weight on it, the rear fist cocked by her ear
  charging: (p, e, s) => { const w = Math.sin((s.t || 0) * 30) * .025;
    p.hips[1] = -.72; p.spine = [.04, -.32, .08]; p.head = [.12, .78, 0]; p.rArm = [-.55 + w, 0, -1.2]; p.rFore[0] = -2.05; p.lArm = [-1.25 - w, 0, .16]; p.lFore[0] = -1.3;
    if (!s.moving) { p.lKnee[0] = .22; p.rKnee[0] = .6; p.lStep[2] = p.rStep[2] = .06; p.fYaw[1] = -.2; } p.crouch = .16; },
  // the heavy, from loaded: hips first, then the shoulder, then the fist, which goes up and over the top and down
  // through him, the weight thrown onto the lead leg and the back foot turning right through
  heavy: (p, e) => { const g = Math.max(0, e), u = e < 0 ? -e / .22 : 0, gh = Math.min(1, g * 1.5), gs = Math.min(1, g * 1.25);
    p.hips[1] = -.72 - .12 * u + 1.02 * gh; p.spine = [.04 + .44 * gs, -.32 - .1 * u + .66 * gs, .08 - .28 * gs]; p.head = [.12 + .12 * g, .78 + .1 * u - 1.16 * gs, .05 * g];
    p.rArm = [-.55 - 1.4 * g - .6 * Math.sin(Math.PI * g), 0, -1.2 - .15 * u + .55 * g]; p.rFore[0] = -2.05 + 1.9 * g; p.rClav[2] = -.22 * g; p.rWrist = [-.05, 0, .35 * g];
    p.lArm = [-1.25 + .25 * g, 0, .16]; p.lFore[0] = -1.3 - 1.08 * g;
    p.lStep[2] = p.rStep[2] = .06 + .02 * u - .22 * gh; p.fYaw[1] = -.2 + .85 * gh; p.fYaw[0] = .1 * g;
    p.lKnee[0] = .22 + .4 * g; p.rKnee[0] = .6 - .14 * g; p.crouch = .16 + .07 * g; p.rHeel = g; },
  // the takedown: a dip, then a level change and a shot: a long step in on the lead foot, the rear leg driving out
  // straight behind, low, head up, arms round his middle
  takedown: (p, e) => { const g = Math.max(0, e), u = Math.max(0, -e) / .22;
    p.hips[1] = -.42 + .42 * g; p.spine = [.12 + .63 * g, .2 * (1 - g), 0]; p.head = [.14 - .5 * g, .26 * (1 - g), 0];
    p.lArm = [-1.0 + .2 * g, 0, .02 - .3 * g]; p.rArm = [-.76 - .04 * g, 0, -.12 + .4 * g]; p.lFore[0] = -2.02 + 1.12 * g; p.rFore[0] = -2.32 + 1.42 * g;
    p.lStep[2] = .12 * g + .02 * u; p.rStep[2] = -.22 * g + .02 * u; p.fYaw[1] = .3 * g;
    p.lKnee[0] = .32 + .12 * u + 1.1 * g; p.rKnee[0] = .38 + .12 * u + .12 * g; p.crouch = .09 + .07 * u + .3 * g; p.rHeel = g; },
};
FMOVES.grapple = FMOVES.shove;
// the context moves ride on a counter or a throw (engine/16 specialMove) but don't look like one
const FSPECIAL = {
  // reversal: he's charging; she steps off the line to her left and turns, both hands on him, helping him past
  reversal: (p, e) => { const g = Math.max(0, e);
    p.hips[1] = -.42 + .9 * g; p.spine = [.18 + .06 * g, .2 + .2 * g, -.12 * g]; p.head = [.12, .26 - .7 * g, 0];
    p.lArm = [-1.0 - .45 * g, 0, .02 - .1 * g]; p.lFore[0] = -1.94 + 1.4 * g; p.rArm = [-.76 - .5 * g, 0, -.12 - .1 * g]; p.rFore[0] = -2.18 + 1.5 * g;
    p.lStep[0] = .14 * g; p.rStep[0] = -.1 * g; p.lStep[2] = .04 * g; p.fYaw[0] = .55 * g; p.fYaw[1] = .45 * g;
    p.lKnee[0] = .32 + .16 * g; p.rKnee[0] = .38 + .06 * g; p.crouch = .09 + .06 * g; p.rHeel = .6 * g;
    p.lGrip = [fmix(.97, .1, g), fmix(.12, .6, g), fmix(.95, .15, g)]; p.rGrip = [...p.lGrip]; p.lWrist = [.2 * g, 0, 0]; p.rWrist = [.2 * g, 0, 0]; }, // open hands on him
  // disarm: inside the swing, both hands on his forearm, and a turn of her whole body twists the bar out of his hand
  disarm: (p, e) => { const g = Math.max(0, e);
    p.hips[1] = -.5 + .6 * g; p.spine = [.2 + .1 * g, -.1 + .55 * g, .06]; p.head = [.2 + .06 * g, .2 - .45 * g, 0];
    p.lArm = [-1.7 + .7 * g, 0, .12 - .22 * g]; p.lFore[0] = -.6 - .3 * g; p.lWrist = [0, 0, -.6 * g]; // caught high, then hauled down and across to her hip
    p.rArm = [-1.4 + .8 * g, 0, -.06 - .1 * g]; p.rFore[0] = -.8 - .2 * g; p.rWrist = [0, 0, .7 * g];
    p.lStep[2] = p.rStep[2] = -.05 * g; p.fYaw[1] = .3 * g; p.lKnee[0] = .32 + .1 * g; p.rKnee[0] = .38 + .08 * g; p.crouch = .12 + .05 * g; p.rHeel = .5 * g; },
  // wall slam: low, the lead shoulder in and a forearm across him, the rear leg driving straight: the wall does the rest
  wallslam: (p, e) => { const g = Math.max(0, e), u = Math.max(0, -e) / .22;
    p.hips[1] = -.42 - .22 * g; p.spine = [.12 + .36 * g, .2 - .28 * g, -.04 * g]; p.head = [.24, .26 + .2 * g, 0];
    p.lArm = [-1.0 - .42 * g, 0, .02 + .3 * g]; p.lFore[0] = -1.94 + .38 * g; p.rArm = [-.76 - .5 * g, 0, -.12 + .02 * g]; p.rFore[0] = -2.18 + .5 * g;
    p.lStep[2] = .02 * u - .1 * g; p.rStep[2] = .02 * u - .26 * g; p.fYaw[1] = .25 * g;
    p.lKnee[0] = .32 + .06 * u + .26 * g; p.rKnee[0] = .38 + .06 * u - .22 * g; p.crouch = .09 + .04 * u + .1 * g; p.rHeel = g; },
};
const FCONTACT = { jab: .34, cross: .36, knee: .4, shove: .3, grapple: .32, throw: .44, counter: .24, heavy: .42, takedown: .48 };
// which context move a counter or a throw is (the pose call can say; in play it's read off her, kept until the move ends,
// since resolving the blow clears it)
const _fSp = { st: null, sp: null };
function fSpecial(s) { if ('special' in s) return s.special || null; let P = null; try { P = player; } catch (err) { return null; }
  if (!P || P.state !== s.state || !['counter', 'throw', 'takedown'].includes(s.state)) { _fSp.st = _fSp.sp = null; return null; }
  if (P.special) { _fSp.st = P.state; _fSp.sp = P.special; } return _fSp.st === s.state ? _fSp.sp : null; }
// ---- taking it: Tender's own hit and get-up, a fighter's. Hit: the shell (gloves to her temples, chin behind the lead
// shoulder), the head going with it, the weight rocking back onto the rear foot; then the guard again. Get-up: off the
// ground onto one knee with the guard hand already up, a push off the knee, and up into the stance.
const TREACT = {
  hit: (p, k) => { const e = k < .15 ? Math.sin(k / .15 * Math.PI * .5) : 1 - fsm((k - .15) / .85);
    p.head = [.14 - .42 * e, .26 + .34 * e, .14 * e]; p.spine = [.12 - .2 * e, .2 - .32 * e, .1 * e];
    p.lArm = [-1.0 - .2 * e, 0, .02 + .14 * e]; p.lFore[0] = -1.94 - .42 * e; p.rArm = [-.76 - .26 * e, 0, -.12 - .1 * e]; p.rFore[0] = -2.18 - .3 * e;
    p.lStep[2] = p.rStep[2] = .08 * e; p.lKnee[0] = .32 - .04 * e; p.rKnee[0] = .38 + .22 * e; p.crouch = .09 + .05 * e; p.lHeel = .35 * e; },
  getup: (p, k) => { const r = fsm((k - .18) / .62), kn = 1 - r;
    p.lLeg = [-1.25, 0, .1]; p.rLeg = [.15, 0, -.1]; p.fFree[0] = p.fFree[1] = kn; p.lKnee[0] = fmix(1.45, .32, r); p.rKnee[0] = fmix(1.75, .38, r); p.crouch = fmix(.45, .09, r);
    p.spine = [fmix(.5, .12, r), fmix(.1, .2, r), 0]; p.head = [fmix(-.25, .14, r), fmix(.15, .26, r), 0];
    p.lArm = [fmix(-1.1, -1.0, r), 0, fmix(.1, .02, r)]; p.lFore[0] = fmix(-2.1, -1.94, r);
    const push = fsm(k / .35) * kn; p.rArm = [fmix(-.55, -.76, r), 0, fmix(-.05, -.12, r)]; p.rFore[0] = fmix(-.9, -2.18, r) - .25 * push; p.rHeel = kn; },
};
function tenderFight(p, s) { const st = s.state, k = s.k || 0, sp = clamp((s.speed || 0) / 5, 0, 1), R = TREACT[st], spc = fSpecial(s);
  const fight = !!(s.guard || FMOVES[st] || R);
  if (!fight || ['dodge', 'down', 'ragdoll', 'vault', 'skid', 'pant', 'use', 'talk', 'float', 'brace'].includes(st)) return p;
  const still = 1 - clamp(sp * 2.5, 0, 1); // the blade is a standing thing: on the move it mostly squares up, so the legs don't crab
  fStance(p, s, 1); p.hips[1] *= .3 + .7 * still;
  const lampy = st === 'lamp' || st === 'lampshot'; if (still > .5 || FMOVES[st] || (R && !lampy)) { const F = FSTANCE, b = Math.sin((s.t || 0) * 4.6); p.lLeg[0] = F.lLeg[0]; p.rLeg[0] = F.rLeg[0]; p.lLeg[2] = F.lLeg[2]; p.rLeg[2] = F.rLeg[2];
    p.lKnee[0] = F.lKnee + b * .02; p.rKnee[0] = F.rKnee - b * .02; p.crouch = F.crouch + Math.abs(b) * .012; }
  if (R) { fFeetInit(p); R(p, k); p.lGrip = [.97, .12, .95]; p.rGrip = [.97, .12, .95]; p.lWrist = [-.05, 0, 0]; p.rWrist = [-.05, 0, 0]; if (!lampy || still > .5) fPlant(p); }
  const M = (FMOVES[st] && FSPECIAL[spc]) || FMOVES[st]; if (M) { s.moving = sp > .1; const c = FCONTACT[st] || .35; fFeetInit(p);
    if (st === 'charging') M(p, 0, s);
    else { const e = blow(Math.min(k, c + .1), c), base = JSON.parse(JSON.stringify(p)); M(p, e, s);
      if (k > c + .1) { const r = (k - c - .1) / (1 - c - .1), q = r * r * (3 - 2 * r), hit = JSON.parse(JSON.stringify(p)); // after the beat, home to the stance
        for (const key in base) { if (key === 'crouch') p.crouch = fmix(hit.crouch, base.crouch, q); else if (Array.isArray(base[key])) for (let i = 0; i < 3; i++) p[key][i] = fmix(hit[key][i], base[key][i], q); }
        for (const h of ['lHeel', 'rHeel', 'rPoint', 'fRaw']) if (p[h]) p[h] *= 1 - q; } }
    if (!(st === 'charging' && s.moving)) fPlant(p); }
  for (const key of FKEYS) delete p[key];
  // feet: keep the soles level under the new leg angles; a heel that comes up rolls onto the ball of the foot
  for (const [L, K, A, T, H] of [['lLeg', 'lKnee', 'lAnkle', 'lToe', 'lHeel'], ['rLeg', 'rKnee', 'rAnkle', 'rToe', 'rHeel']]) { const raw = p.fRaw && (st !== 'backkick' || L === 'rLeg') ? p.fRaw : 0 /* off the deck: the foot is where the move put it (16i) */, own = p[A], flat = -(p[L][0] + p[K][0]) * .85 * (1 - raw), hl = p[H] || 0;
    p[A] = [flat + .55 * hl + (own ? own[0] : 0) * raw, 0, -p[L][2] * .6 * (1 - raw)]; p[T] = [Math.max(0, -flat) * .4 + .5 * hl, 0, 0]; }
  if (p.rPoint) { p.rAnkle[0] = .55 * p.rPoint + p.rAnkle[0] * (1 - p.rPoint); p.rToe[0] = 0; }
  // the chest follows the spine's turn, the neck carries some of the head's
  p.chest[1] = p.spine[1] * .3; p.neck = [p.head[0] * .35, p.head[1] * .35, p.head[2] * .3];
  delete p.lHeel; delete p.rHeel; delete p.rPoint; delete p.fRaw; return p; }
function poseDetail(p, s) {
  const st = s.state, ph = s.phase || 0, sp = s.speed || 0, t = s.t || 0, run = Math.min(1, sp / 4), moving = sp > .2 && (st === 'idle' || st === 'run');
  const fist = ['jab', 'cross', 'heavy', 'charging', 'takedown', 'counter', 'strike', 'windup', 'brace', 'knee'].includes(st) || s.guard;
  const open = ['talk', 'shove', 'grapple', 'vault', 'float', 'cower', 'dodge', 'getup', 'skid', 'hit'].includes(st);
  const g = fist ? .97 : open ? .1 : .34 + Math.sin(t * .7) * .04;
  p.lGrip = [g, open ? .6 : .12, fist ? .95 : open ? .15 : .45]; p.rGrip = [s.weapon ? .95 : g, open ? .6 : .12, fist || s.weapon ? .95 : open ? .15 : .45];
  if (st === 'talk') { p.rWrist = [-.2, Math.sin(t * 3) * .4, .3]; p.lWrist = [.1, 0, -.2 + Math.sin(t * 2.4) * .3]; }
  else if (fist) { p.lWrist = [-.05, 0, 0]; p.rWrist = [-.05, 0, 0]; }
  else { p.lWrist = [.18 + run * .1, 0, .12]; p.rWrist = [.18 + run * .1, 0, -.12]; }
  const breath = Math.sin(t * 1.7) * (st === 'pant' ? .06 : .02);
  p.chest = [breath + p.spine[0] * .25, -Math.sin(ph) * .14 * run + p.spine[1] * .3, 0];
  p.lClav = [0, 0, Math.max(0, -p.lArm[0] - 1.5) * .3 + Math.max(0, p.lArm[2] - .8) * .2]; p.rClav = [0, 0, -Math.max(0, -p.rArm[0] - 1.5) * .3 - Math.max(0, -p.rArm[2] - .8) * .2];
  p.neck = [p.head[0] * .35, p.head[1] * .35, p.head[2] * .3];
  for (const [L, K, A, T] of [['lLeg', 'lKnee', 'lAnkle', 'lToe'], ['rLeg', 'rKnee', 'rAnkle', 'rToe']]) {
    const flat = -(p[L][0] + p[K][0]) * .85; // keep the sole level under her
    if (moving) { const sw = Math.sin(ph + (L === 'lLeg' ? 0 : Math.PI)); p[A] = [flat * .4 - sw * .32 * run, 0, 0]; p[T] = [Math.max(0, sw) * .55 * run, 0, 0]; }
    else { p[A] = [flat, 0, -p[L][2] * .6]; p[T] = [Math.max(0, -flat) * .4, 0, 0]; } }
  return p;
}
