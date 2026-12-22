// ---------------------------------------------------------------- the figure in the world: joints, materials, hands, head, helmet
// Hangs the sheet-built outfit (09d) on the same skeleton every humanoid has, so the pose language, the fidgets, the
// ragdolls and everything else that reaches into a figure's joints keep working. Returns what humanoid() returns.
const FIG_KIND = { convict: 'salvage', cordon: 'cordon', work: 'work', civ: 'civ' };
// someone off the street: a skin, a head of hair and a face, when nobody wrote them one
const CIV_HAIR = ['crop', 'long', 'bun', 'short'], CIV_BROW = '#241812';
// (a named person gets the same face every time: the dice are thrown from their name)
function civLook(o) { let sd = 7; for (const ch of o.name || '') sd = (sd * 31 + ch.charCodeAt(0)) >>> 0; const rn = o.name ? () => (sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296 : Math.random;
  const sk = o.skin ?? SKIN[(rn() * SKIN.length) | 0], male = o.male ?? rn() < .5, hs = o.hairStyle ?? (male ? [0, 3, 0, 1][(rn() * 4) | 0] : [1, 2, 0, 1][(rn() * 4) | 0]);
  const hairStyle = typeof hs === 'number' ? CIV_HAIR[hs] || 'crop' : hs, cut = o.cut || (rn() < .4 ? 'v' : 'j'), hair = o.hair ?? HAIR[(rn() * HAIR.length) | 0];
  // what they have on over it: most people something, nobody everything. A knit cap only goes over short hair; nothing goes over a Hall coat.
  const kr = rn(), kc = CIV_KIT_COL[(rn() * CIV_KIT_COL.length) | 0], kit = o.kit ?? (COAT_TRIM[o.cls] || (o.scale || 1) < .75 ? (kr < .3 ? 'scarf' : '') : kr < .2 ? 'scarf' : kr < .36 ? 'apron' : kr < .52 ? 'satchel' : kr < .66 && (hairStyle === 'crop' || hairStyle === 'short') ? 'cap' : '');
  return { ...o, cut, hair, hairStyle, kit: COAT_TRIM[o.cls] && kit !== 'scarf' ? '' : kit, kitCol: o.kitCol ?? kc, look: { skin: '#' + new THREE.Color(sk).lerp(new THREE.Color(0xffffff), .12).getHexString(), iris: ['#22160e', '#5a3e28'], brow: CIV_BROW, ...(male ? { male: true } : {}) } }; }
// builds: the same suit cut for a different frame. Shoulders out, chest and hips through, limbs thicker. Tender is the slim one.
const FIG_BUILD = { slim: { sh: 1, cw: 1, cd: 1, hw: 1, arm: 1, leg: 1, lx: 1 }, mid: { sh: 1.07, cw: 1.07, cd: 1.05, hw: 1.04, arm: 1.08, leg: 1.05, lx: 1.03 },
  broad: { sh: 1.15, cw: 1.15, cd: 1.1, hw: 1.08, arm: 1.16, leg: 1.1, lx: 1.07 }, heavy: { sh: 1.27, cw: 1.27, cd: 1.2, hw: 1.17, arm: 1.3, leg: 1.2, lx: 1.15 } };
// what they carry: a pry bar, a bolt thrower, a maul. One piece each in the weapon metal, so the wind-up glow lights all of it.
const FIG_WEAPON = {};
const FIG_GRIP = new THREE.MeshStandardMaterial({ color: 0x1c1b1a, roughness: .9, metalness: 0 });
function figWeapon(k) { if (FIG_WEAPON[k]) return FIG_WEAPON[k]; const L = [], st = (...a) => L.push([fBox(...a), 0]), gr = (...a) => L.push([fBox(...a), 1]), tp = (...a) => L.push([fBox(...a), 2]);
  if (k === 'bar') { st(.026, .034, .76, 0, 0, .26); gr(.036, .044, .2, 0, 0, .0); st(.026, .034, .11, 0, -.03, .655, .75); st(.026, .012, .1, 0, .014, -.16, -.3); tp(.03, .038, .03, 0, 0, .13); }
  else if (k === 'gun') { st(.058, .09, .3, 0, -.012, .12); st(.032, .032, .22, 0, .014, .37); st(.046, .046, .05, 0, .014, .29); gr(.048, .08, .14, 0, -.04, -.09, .2); gr(.038, .1, .046, 0, -.1, .1, -.25); st(.018, .026, .2, 0, .046, .12); gr(.05, .07, .09, 0, -.085, .2); tp(.062, .094, .024, 0, -.012, .22); }
  else { st(.044, .044, .96, 0, 0, .3); gr(.054, .054, .24, 0, 0, .02); st(.06, .06, .06, 0, 0, -.2); st(.16, .16, .22, 0, 0, .78); st(.19, .19, .035, 0, 0, .655); st(.19, .19, .035, 0, 0, .905); tp(.166, .166, .05, 0, 0, .78); st(.07, .07, .05, 0, 0, .62); }
  return FIG_WEAPON[k] = figMerge(L); }
const FIG_ACC = {};
const FIG_GREY = new THREE.MeshStandardMaterial({ color: 0x5c5752, roughness: .7, metalness: .25, vertexColors: true });
// the rim light, for the figure: only where the surface curves (cloth, the dome), so the flat sides of pockets, buckles
// and plates don't light up as white hairlines
function figRim(m) { if (!TOON.on || !m || m.userData.rim) return m; m.userData.rim = true;
  m.onBeforeCompile = sh => { sh.uniforms.rimStr = RIM.str; sh.uniforms.rimCol = { value: RIM.color };
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float rimStr; uniform vec3 rimCol;')
      .replace('#include <opaque_fragment>', 'float rimF = pow( 1. - saturate( dot( normalize( normal ), normalize( vViewPosition ) ) ), 3. );\n\toutgoingLight += rimCol * smoothstep( .35, .6, rimF ) * rimStr * .8 * smoothstep( .002, .02, length( fwidth( normal ) ) ) * ( 1. - smoothstep( .12, .28, length( fwidth( normal ) ) ) );\n\t#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'rimfig2'; m.needsUpdate = true; return m; }
// the crew's own faces and hair, for the tug (helmets off) and for whoever comes down on a drop (helmets on, same suit)
const CREW_LOOKS = { SEALER: { hair: 0x6a5a4a, hs: 'short', look: { skin: '#e2b896', iris: ['#3a2a1a', '#7a5a3a'], brow: '#4a3a2a', male: true, age: 47, stubble: true } },
      NOOR: { hair: 0x161214, hs: 'braid', look: { skin: '#c99a78', iris: ['#2a1a10', '#6a4a2a'], brow: '#1a1210' } },
      MIRIAM: { hair: 0x9a968e, hs: 'bun', look: { skin: '#f0d6c4', iris: ['#2a3a4a', '#7a9ab0'], brow: '#8a8478', age: 74 } },
      RUSLAN: { hair: 0x241e1a, hs: 'buzz', look: { skin: '#d8ae8c', iris: ['#1e2a2a', '#5a7a6a'], brow: '#241e1a', male: true, stubble: true } } };
// a crew member in the same salvage issue Tender wears, sealed for the surface
function crewSuit(name) { const L = CREW_LOOKS[name]; return L ? { kind: 'convict', anime: true, hair: L.hair, hairStyle: L.hs, look: L.look, sealed: true } : {}; }
// hands for the sheet-built figure: the same joints humanHands (09) gives, so every grip and fidget still drives them, but
// shaped: a palm that tapers to the wrist, fingers of their own lengths that round off at the tip, a guard over the knuckles
const FIG_HAND = {};
function figHands(lWrist, rWrist, mat, FULL, gloved) {
  const fing = { l: [], r: [] }, thumb = {}, geo = (k, f) => FIG_HAND[k] || (FIG_HAND[k] = f());
  const seg = (w, L, d, tip, n = 2.3) => geo([w, L, d, tip, n].join(':'), () => fLoft([[.003, w * .3, d * .3], [0, w * .5, d * .5], [-L * .2, w * .53, d * .53], [-L * .8, w * .48, d * .48], [-L, w * (tip ? .41 : .46), d * (tip ? .38 : .46)], [-L - (tip ? w * .3 : .003), w * .2, d * .18]], { seg: FULL ? 6 : 8, n }));
  const palm = geo('palm' + gloved, () => { const L = [[fLoft([[.014, .025, .018], [0, .03, .021], [-.03, .037, .0215], [-.062, .041, .02], [-.086, .04, .017], [-.094, .036, .013], [-.098, .02, .006]], { seg: 10, n: 2.7 }), 0]];
    if (gloved) { L.push([fBox(.066, .03, .009, 0, -.068, .0185, -.06), 0]); L.push([fBox(.05, .012, .006, 0, -.04, .0215), 0]); // the knuckle guard and the strap across the back
      L.push([fLoft([[.014, .03, .0225], [.004, .0335, .025], [-.008, .031, .023]], { seg: 10, n: 2.7 }), 0]); } // the cuff's rolled edge
    return figMerge(L); });
  for (const [wrist, side, key] of [[lWrist, 1, 'l'], [rWrist, -1, 'r']]) {
    wrist.add(new THREE.Mesh(palm, mat));
    // little, ring, middle, index: [across the hand, how long against the middle, how thick, where the knuckle sits]
    const cols = FULL ? [[.0275, .8, .9, -.083], [.0092, .96, 1, -.089], [-.0092, 1.05, 1.02, -.091], [-.0275, .95, 1, -.087]] : [[0, 1, 1, -.088]];
    for (const [x, ls, ws, ky] of cols) { let par = wrist; const chain = [], Ls = (FULL ? [.03, .024, .02] : [.042, .034]).map(v => v * ls);
      Ls.forEach((L, i) => { const j = new THREE.Group(); j.position.set(i ? 0 : x * side, i ? -Ls[i - 1] : ky, i ? 0 : .002); par.add(j);
        j.add(new THREE.Mesh(FULL ? seg(.0168 * ws * (1 - i * .06), L, .018 * ws * (1 - i * .07), i === 2) : seg(.074 - i * .006, L, .034 - i * .005, i === 1, 3), mat)); chain.push(j); par = j; });
      fing[key].push(chain); }
    // the thumb sits on the body's side of the hand (arms down, the backs of the hands face forward) and folds across the palm
    const tb = new THREE.Group(); tb.position.set(-side * .034, -.03, .003); tb.rotation.set(.3, -side * .5, -side * .52); wrist.add(tb);
    const t2 = new THREE.Group(); t2.position.y = -.031; tb.add(t2); if (FULL) { tb.add(new THREE.Mesh(seg(.023, .031, .022, false), mat)); t2.add(new THREE.Mesh(seg(.0205, .027, .019, true), mat)); } else tb.add(new THREE.Mesh(seg(.023, .056, .021, true), mat)); thumb[key] = [tb, t2]; }
  return { fing, thumb };
}
// class you can see, on the plain cut: the Berthed in a long coat with gold at the hem and collar, the Rowed with silver on a neat jacket
const FIG_COAT = {}, COAT_TRIM = { berthed: new THREE.MeshStandardMaterial({ color: 0xc9a24f, roughness: .35, metalness: .8 }), rowed: new THREE.MeshStandardMaterial({ color: 0x9aa0a6, roughness: .35, metalness: .8 }) };
function figCoat(cls) { if (FIG_COAT[cls]) return FIG_COAT[cls]; const n = 2.5, L = [], C = [], COL = [[.288, .066, .064, 0, -.007], [.345, .061, .059, 0, -.008]];
  if (cls === 'berthed') { const CT = [[.2, .123, .087], [.1, .152, .104, 0, -.002], [-.1, .168, .118, 0, -.004], [-.32, .182, .132, 0, -.006], [-.52, .194, .144, 0, -.008]];
    L.push([fLoft(CT, { seg: 18, sub: 2, n }), 0], [fLoft([[-.52, .194, .144, 0, -.008], [-.515, .184, .135, 0, -.008], [-.3, .17, .122, 0, -.006]], { seg: 18, n, inv: true }), 0], [fBand(CT, -.52, -.49, .003, { seg: 18, n, steps: 1 }), 1]);
    const fr = [.2, .05, -.15, -.35, -.52].map(y => fSurf(CT, n, y, 0, 1)); L.push([fTint(fRibbon(fr.map(e => e.p), fr.map(e => e.n), .034, .004, .0005), .84), 0]); }
  else L.push([fBand([[.03, .163, .107, 0, -.002], [.085, .15, .1, 0, -.002]], .03, .042, .003, { seg: 18, n, steps: 1 }), 1]);
  C.push([fBand(COL, .33, .3465, .0025, { seg: 16, n: 2.1, steps: 1 }), 1]);
  return FIG_COAT[cls] = { spine: figMerge(L), chest: figMerge(C) }; }
// small things civilians wear over the two cuts, so a crowd isn't one outfit: a scarf, a work apron, a satchel on a strap, a knit cap.
// Each is one or two merged pieces hung on a joint, in a colour of its own (material 0) with dark webbing or leather (material 1).
const CIV_KIT_COL = [0x8a3b2e, 0x2f5a5a, 0xb08a3a, 0x5a6a3a, 0x6a4a6a, 0xb8b0a0, 0x3a4a6a, 0x7a5a3a], FIG_KITG = {}, FIG_KITM = {};
const FIG_KITDARK = new THREE.MeshStandardMaterial({ color: 0x2a2420, roughness: .8, metalness: .05, vertexColors: true });
function figCivKit(kit) { if (FIG_KITG[kit]) return FIG_KITG[kit]; const out = {}, N = 2.1, COL = [[.288, .066, .064, 0, -.007], [.345, .061, .059, 0, -.008]];
  if (kit === 'scarf') { // wound twice round the neck, one end down the front
    out.chest = figMerge([[fBand(COL, .28, .318, .017, { seg: 14, n: N, steps: 1 }), 0], [fTint(fBand(COL, .312, .352, .013, { seg: 14, n: N, steps: 1 }), .86), 0],
      [fBox(.062, .2, .016, .034, .19, .104, .1, 0, -.06), 0]]); }
  else if (kit === 'apron') { // a bib, a skirt to the knee, a strap round the neck and a tie at the waist
    out.spine = figMerge([[fBox(.25, .4, .01, 0, -.17, .112, -.03), 0], [fBox(.2, .012, .02, 0, .03, .107), 1], [fBox(.1, .08, .014, .05, -.1, .118, -.03), 0], [fTint(fBox(.1, .008, .016, .05, -.062, .119, -.03), .7), 0]]);
    out.chest = figMerge([[fBox(.17, .26, .01, 0, .1, .108, .06), 0], [fBox(.012, .13, .01, .07, .27, .07, .5, 0, .16), 1], [fBox(.012, .13, .01, -.07, .27, .07, .5, 0, -.16), 1]]); }
  else if (kit === 'satchel') { // the strap from the left shoulder to the right hip, the bag riding on the hip
    out.chest = figMerge([[fBox(.03, .34, .008, -.005, .1, .112, .05, 0, .56), 1], [fBox(.03, .34, .008, -.005, .1, -.1, -.03, 0, -.56), 1], [fBox(.03, .008, .2, .092, .262, .0), 1]]);
    out.spine = figMerge([[fBox(.06, .15, .19, -.2, -.03, .0, 0, 0, .06), 0], [fTint(fBox(.064, .07, .194, -.2, .012, 0, 0, 0, .06), .82), 0], [fBox(.008, .02, .03, -.233, -.02, 0), 1], [fBox(.03, .12, .008, -.165, .08, .06, 0, 0, .3), 1], [fBox(.03, .12, .008, -.165, .08, -.06, 0, 0, .3), 1]]); }
  else if (kit === 'cap') { // knitted, pulled down to the ears, the edge rolled
    const dome = fFlat(new THREE.SphereGeometry(.13, 14, 8, 0, Math.PI * 2, 0, 1.5)); fPlace(dome, 0, .132, -.008, -.3, 0, 0, 1.03, 1, 1.05);
    const roll = fFlat(new THREE.TorusGeometry(.128, .014, 5, 16)); fPlace(roll, 0, .142, -.012, Math.PI / 2 - .3, 0, 0, 1.03, 1.05, 1);
    out.head = figMerge([[dome, 0], [fTint(roll, .84), 0]]); }
  return FIG_KITG[kit] = out; }
function figHumanoid(o, kind) {
  if (kind === 'civ' && !o.look) o = civLook(o);
  // AN: someone with a face of their own (Tender, the crews). Everyone else is sealed in, never seen bare, and cut lighter when they have no name.
  const style = FIG_KIND[kind], CIV = style === 'civ', AN = !!(o.anime || o.player || CIV), lite = !o.player && !o.name && (CIV || !AN) ? '~' : '', KID = (o.scale || 1) < .75, G = figGeo((CIV ? (o.cut === 'v' && !COAT_TRIM[o.cls] ? 'civV' : 'civ') : style === 'cordon' ? 'cordon' : 'salvage') + lite), HG = figGeo((style === 'cordon' ? 'helmC' : style === 'work' ? 'helmW' : 'helm') + lite), CT = suitTex('cloth'), SC = (o.scale || 1) * FIG.scale;
  const B = FIG_BUILD[o.build || (KID ? 'slim' : CIV ? (o.look.male ? ['mid', 'broad', 'broad'] : ['slim', 'slim', 'mid'])[(Math.random() * 3) | 0] : AN ? (o.look && o.look.male ? 'broad' : 'slim') : (o.scale || 1) >= 1.2 ? 'heavy' : o.name ? 'mid' : Math.random() < .4 ? 'mid' : 'broad')];
  const suit = new THREE.MeshStandardMaterial({ color: o.suit, map: CT.map, roughnessMap: CT.rough, bumpMap: CT.bump, bumpScale: .5, roughness: .95, metalness: 0, vertexColors: true, envMap: ENV.rt.texture, envMapIntensity: .1 });
  const trim = new THREE.MeshStandardMaterial({ color: o.trim, roughness: .8, metalness: .1, vertexColors: true, envMap: ENV.rt.texture, envMapIntensity: .3 });
  const glove = new THREE.MeshStandardMaterial({ color: o.trim, roughness: .8, metalness: .1 });
  const shell = new THREE.MeshStandardMaterial({ color: new THREE.Color(o.suit).multiplyScalar(style === 'cordon' ? 1 : 1.12), roughness: .55, metalness: .3, vertexColors: true, envMap: ENV.rt.texture, envMapIntensity: .5 });
  // the visor is dark glass with her lamp behind it
  const visor = new THREE.MeshStandardMaterial({ color: 0x0c0e10, emissive: o.visor, emissiveIntensity: o.commander || o.glow ? .4 : style === 'work' ? .15 : .22, roughness: .08, metalness: .9, envMap: ENV.rt.texture, envMapIntensity: 1.4 });
  const accC = o.stripe || { cordon: 0xd9a441, work: 0xd8b020, civ: o.trim }[style] || 0xe07a2a, acc = FIG_ACC[accC] || (FIG_ACC[accC] = new THREE.MeshStandardMaterial({ color: accC, emissive: accC, emissiveIntensity: .2, roughness: .75, metalness: 0 })); // tape that holds its colour in the dark without blooming
  const skinCss = o.look && o.look.skin || (o.look ? '#f1cfb6' : TENDER_LOOK.skin), skinM = new THREE.MeshStandardMaterial({ color: new THREE.Color(skinCss).multiplyScalar(.635), roughness: .78, metalness: 0, emissive: skinCss, emissiveIntensity: .4 });
  const mats = [suit, trim, acc, SUIT_METAL, FIG_GREY, skinM, visor, shell];
  const grp = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const root = new THREE.Group(), tilt = grp(root), hips = grp(tilt, 0, FIG.hip), spine = grp(hips), chestJ = grp(spine, 0, FIG.chestY), neck = grp(chestJ, 0, FIG.neckY), headJ = grp(neck, 0, FIG.headY);
  const J = { spine, chest: chestJ, pack: chestJ, helm: headJ, seal: neck }, clav = [], ankles = [], toes = [], P = {};
  for (const [L, s] of [['l', 1], ['r', -1]]) {
    const cl = grp(chestJ, s * FIG.clavX * B.sh, FIG.shY), arm = grp(cl, s * (FIG.shX - FIG.clavX) * B.sh), fore = grp(arm, 0, -FIG.upper), wr = grp(fore, 0, -FIG.fore);
    const leg = grp(hips, s * FIG.legX * B.lx), kn = grp(leg, 0, -FIG.thigh), an = grp(kn, 0, -FIG.shin), toe = grp(an, 0, FIG.toeY, FIG.toeZ);
    clav.push(cl); ankles.push(an); toes.push(toe); Object.assign(P, { [L + 'Arm']: arm, [L + 'Fore']: fore, [L + 'Wrist']: wr, [L + 'Leg']: leg, [L + 'Knee']: kn });
    Object.assign(J, { [L + 'Arm']: arm, [L + 'ArmKit']: arm, [L + 'Fore']: fore, [L + 'Wrist']: wr, [L + 'Leg']: leg, [L + 'Knee']: kn, [L + 'Ankle']: an, [L + 'Toe']: toe });
  }
  const kit = [], M = {}; // kit: what's only worn with the helmet
  const hang = (set, k, sc) => { const m = new THREE.Mesh(set[k], mats); m.castShadow = true; if (sc) m.scale.setScalar(sc); J[k].add(m); M[k] = m; return m; };
  for (const k in G) { const m = hang(G, k); if (k.endsWith('Kit')) kit.push(m);
    if (B !== FIG_BUILD.slim) { if (k === 'chest' || k === 'pack') m.scale.set(B.cw, 1, B.cd); else if (k === 'spine') m.scale.set(B.hw, 1, B.cd); else if (/Arm|Fore|Wrist/.test(k)) m.scale.set(B.arm, 1, B.arm); else m.scale.set(B.leg, 1, B.leg); } }
  let headHold = null;
  if (CIV && COAT_TRIM[o.cls]) { const CG = figCoat(o.cls), cm = [suit, COAT_TRIM[o.cls]]; for (const [k, j] of [['spine', spine], ['chest', chestJ]]) { const m = new THREE.Mesh(CG[k], cm); m.castShadow = true; m.scale.set(k === 'spine' ? B.hw : B.cw, 1, B.cd); j.add(m); } }
  const helm = hang(HG, 'helm', FIG.helm), seal = hang(HG, 'seal', FIG.helm); helm.position.z = FIG.headZ * .5;
  const pack = M.pack;
  // hands: gloved in the salvage issue, bare in the uniform (gloved again when the helmet goes on)
  const hl = grp(P.lWrist), hr = grp(P.rWrist), hs = .9 * (1 + (B.arm - 1) * .6); hl.scale.setScalar(hs); hr.scale.setScalar(hs);
  const FULL = !!(o.player || o.name || o.commander), bareHands = style === 'cordon' || CIV, { fing, thumb } = figHands(hl, hr, bareHands ? skinM : glove, FULL, !bareHands), handMeshes = [];
  for (const h of [hl, hr]) h.traverse(m => { if (m.isMesh) { m.castShadow = true; handMeshes.push(m); } });
  const hand = grp(hr, 0, -.02);
  // faces: one behind the visor (kept so the talk and blink machinery has something to drive), one of her own
  const skinC = o.skin ?? (o.player ? 0xe2a877 : SKIN[(Math.random() * SKIN.length) | 0]);
  const faceT = FACE_TEX.clone(); faceT.repeat.set(.25, .5); faceT.offset.set(0, .5); faceT.wrapS = faceT.wrapT = THREE.ClampToEdgeWrapping;
  const faceM = new THREE.MeshStandardMaterial({ map: faceT, color: skinC, roughness: .65 });
  const nm = o.name || (o.player ? 'TENDER' : ''), visorFace = { h: null, tex: faceT, name: nm, nextBlink: Math.random() * 4, fr: 0 }; FACES.push(visorFace);
  const animeParts = [], TND = AN && (o.hairStyle || 'tender') === 'tender' && !o.look ? tenderHead() : null;
  let skinT, af = null;
  if (!AN) { /* nobody under there you will ever see */ }
  else if (TND) { TND.head.scale.setScalar(FIG.head); TND.head.position.set(0, FIG.headUp - FIG.headY, FIG.headZ); headJ.add(TND.head); TND.neck.scale.setScalar(FIG.head); TND.neck.position.set(0, .022, FIG.headZ); neck.add(TND.neck); animeParts.push(TND.head, TND.neck); skinT = TND.tex; }
  else { skinT = animeFaceTex(o.look).clone(); const hold = headHold = grp(headJ, 0, .026, FIG.headZ * .5); hold.scale.setScalar(KID ? 1.16 : CIV ? .93 : .87); crewHead(lite ? { ...o, lite: true } : o, hold, animeParts, skinT); // a child's head is big for the body under it
    const nk = new THREE.Mesh(new THREE.CylinderGeometry(.04, .044, .11, 14, 1, true), skinM); nk.position.set(0, .03, -.01); neck.add(nk); animeParts.push(nk); }
  if (AN) { skinT.repeat.set(.25, .5); skinT.offset.set(0, .5); skinT.wrapS = skinT.wrapT = THREE.ClampToEdgeWrapping;
    af = { h: null, tex: skinT, name: nm, nextBlink: Math.random() * 4, fr: 0 }; FACES.push(af); }
  const wm = new THREE.MeshStandardMaterial({ color: 0x70767e, roughness: .5, metalness: .2, emissive: 0xff3a10, emissiveIntensity: 0, envMap: ENV.rt.texture, envMapIntensity: .5 });
  if (o.weapon) { const w = new THREE.Mesh(figWeapon(o.weapon), [wm, FIG_GRIP, acc]); w.castShadow = true; if (o.weapon === 'bar') w.rotation.x = .3; hand.add(w);
    if (o.weapon === 'gun') { const tip = new THREE.Mesh(boxGeo(.04, .04, .03, 1), M.stripRed); tip.position.set(0, .012, .46); w.add(tip); } }
  if (o.commander || o.glow) { // a ring of light at her feet, so she reads in a dark hold at phone size
    const ring = new THREE.Mesh(new THREE.RingGeometry(.48, .54, 40), new THREE.MeshBasicMaterial({ color: 0xffc46a, transparent: true, opacity: .45, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = .02; ring.scale.setScalar(1 / FIG.scale); root.add(ring); }
  const warn = new THREE.Mesh(new THREE.RingGeometry(.74, 1, 40), new THREE.MeshBasicMaterial({ color: 0xff3a14, transparent: true, opacity: 0, depthWrite: false }));
  warn.rotation.x = -Math.PI / 2; warn.position.y = .03; warn.visible = false; warn.scale.setScalar(1 / FIG.scale); root.add(warn);
  const sh = new THREE.Mesh(new THREE.CircleGeometry(.42, 16), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .35, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = .015; sh.scale.setScalar(1 / FIG.scale); root.add(sh);
  if (CIV && o.kit) { const KG = figCivKit(o.kit), km = [FIG_KITM[o.kitCol] || (FIG_KITM[o.kitCol] = new THREE.MeshStandardMaterial({ color: o.kitCol, roughness: .92, metalness: 0, vertexColors: true })), FIG_KITDARK];
    for (const [k, j, sx] of [['spine', spine, B.hw], ['chest', chestJ, B.cw], ['head', headHold, 1]]) if (KG[k] && j) { const m = new THREE.Mesh(KG[k], km); m.userData.small = true; if (k !== 'head') m.scale.set(sx, 1, B.cd); j.add(m); } }
  root.scale.setScalar(SC); scene.add(root); caster(root);
  if (lite) { for (const m of handMeshes) m.castShadow = false; for (const c of animeParts) c.traverse(m => { if (m.isMesh && (m.geometry.type === 'ConeGeometry' || m.userData.small)) m.castShadow = false; }); } // a crowd's fingers and loose locks don't need shadows of their own
  sh.material.opacity = renderer.shadowMap.enabled ? .22 : .35;
  const reg = { suitMat: suit, trimMat: trim, isPlayer: !!o.player, base: { suit: suit.color.clone(), sr: suit.roughness, tr: trim.roughness, se: suit.envMapIntensity, te: trim.envMapIntensity }, shadow: sh }; HUMS.push(reg);
  const parts = { ...P, spine, head: headJ, neck, chest: chestJ, lClav: clav[0], rClav: clav[1], lAnkle: ankles[0], rAnkle: ankles[1], lToe: toes[0], rToe: toes[1], hips }, cur = ZERO();
  const H_ = {
    bare: false, anime: AN, fig: style, cls: o.cls, faceMat: faceM, hairMat: null,
    reg, visGeo: () => new THREE.SphereGeometry(.155, 24, 10, -1.0, 2.0, 1.22, .42).rotateY(Math.PI / 2), root, tilt, hips, shadow: sh, visorMat: visor, weaponMat: wm, warn, cur, parts, hand, suitMat: suit, trimMat: trim, scale: SC,
    pose(tgt, k, dt) { blendPose(cur, tgt, k, dt); for (const key in parts) parts[key].rotation.set(cur[key][0], cur[key][1], cur[key][2], 'XYZ'); hips.position.y = FIG.hip - cur.crouch;
      if (POSTURE[o.cls]) { const [c, hd] = POSTURE[o.cls]; parts.chest.rotation.x += c; parts.head.rotation.x += hd; }
      for (const [key, sd] of [['l', 1], ['r', -1]]) { const gq = cur[key + 'Grip'], ch = fing[key];
        ch.forEach((chain, fi) => chain.forEach((j, i) => { j.rotation.x = gq[0] * [1.35, 1.6, 1.2][i]; if (!i && ch.length > 1) j.rotation.z = sd * (fi - 1.5) * .12 * gq[1]; }));
        const [t1, t2] = thumb[key]; t1.rotation.x = .3 + gq[2] * .7; t2.rotation.x = gq[2] * .9; } },
    // the helmet and its seal go on together; the pack with them (Tender keeps hers on in the salvage issue, as the sheet draws her)
    setHelm(on) { if (H_.rdMesh && !(H_.rd && H_.rd.on)) { scene.remove(H_.rdMesh); H_.rdMesh = null; } helm.visible = seal.visible = on; if (pack) pack.visible = !o.noPack && (on || !!(o.player && style === 'salvage')); for (const m of kit) m.visible = on; for (const c of animeParts) c.visible = !on;
      if (bareHands) for (const m of handMeshes) m.material = on ? glove : skinM; H_.face = on ? visorFace : af; H_.helmet = on; },
  };
  // knocked down, the body on the floor is still the same person: the suit itself hung on the ragdoll's points (10), not a stand-in
  H_.figRd = () => { const g = new THREE.Group(), unit = () => { const u = new THREE.Group(); u.scale.setScalar(SC); g.add(u); return u; };
    const own = (j, to, y = 0) => { for (const c of j.children) if (c.isMesh) { const m = c.clone(); m.position.y += y; to.add(m); } };
    const deep = (j, to) => { const c = j.clone(true); c.rotation.set(0, 0, 0); for (const k of c.children) if (!k.isMesh && k.children.some(q => q.isMesh && q.geometry === G.lToe || q.geometry === G.rToe)) k.rotation.set(0, 0, 0); to.add(c); return c; };
    const U = { torso: unit(), head: unit() }; own(spine, U.torso); own(chestJ, U.torso, FIG.chestY); { const nk = deep(neck, U.head); nk.position.set(0, 0, 0); for (const k of nk.children) if (!k.isMesh) k.rotation.set(0, 0, 0); }
    for (const L of ['l', 'r']) { U[L + 'Arm'] = unit(); own(P[L + 'Arm'], U[L + 'Arm']); U[L + 'Fore'] = unit(); own(P[L + 'Fore'], U[L + 'Fore']); deep(P[L + 'Wrist'], U[L + 'Fore']);
      U[L + 'Leg'] = unit(); own(P[L + 'Leg'], U[L + 'Leg']); U[L + 'Knee'] = unit(); own(P[L + 'Knee'], U[L + 'Knee']); deep(L === 'l' ? ankles[0] : ankles[1], U[L + 'Knee']); }
    const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), F = new THREE.Vector3(), TY = new THREE.Vector3(), mt = new THREE.Matrix4();
    const aim = (u, at, fwd) => { X.crossVectors(Y, fwd); if (X.lengthSq() < 1e-5) X.set(1, 0, 0); X.normalize(); Z.crossVectors(X, Y); u.quaternion.setFromRotationMatrix(mt.makeBasis(X, Y, Z)); u.position.copy(at); };
    g.fig = R => { wm.emissiveIntensity = 0; TY.subVectors(R.chest.p, R.pel.p).normalize(); X.subVectors(R.lSh.p, R.rSh.p); F.crossVectors(X, TY).normalize();
      Y.copy(TY); aim(U.torso, R.pel.p, F); F.copy(Z); // the limbs take their twist from the way the chest faces
      Y.subVectors(R.head.p, R.chest.p).normalize().lerp(TY, .35).normalize(); aim(U.head, R.pel.p, F); U.head.position.addScaledVector(TY, (FIG.chestY + FIG.neckY) * SC);
      for (const [k, a, b] of [['lArm', 'lSh', 'lEl'], ['lFore', 'lEl', 'lHa'], ['rArm', 'rSh', 'rEl'], ['rFore', 'rEl', 'rHa'], ['lLeg', 'lHip', 'lKn'], ['lKnee', 'lKn', 'lFt'], ['rLeg', 'rHip', 'rKn'], ['rKnee', 'rKn', 'rFt']]) { Y.subVectors(R[a].p, R[b].p).normalize(); aim(U[k], R[a].p, F); } };
    return g; };
  visorFace.h = H_; if (af) af.h = H_; H_.setHelm(!AN || !!o.sealed); if (AN && !CIV) H_.setHelmet = H_.setHelm; // only someone with a face can take the helmet off
  for (const m of [suit, trim, shell, glove]) figRim(m);
  return H_;
}
