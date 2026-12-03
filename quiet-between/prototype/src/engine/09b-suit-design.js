// ---------------------------------------------------------------- suit design: the game's look lives in its suits
// Every suited figure is dressed here, on top of the basic body: a helmet with a real face to it, a ribbed neck seal,
// layered shoulder plates on a sloped yoke, a harness and chest rig, a life-support pack with canisters and vents,
// banded sleeves and shins, shaped knee and elbow guards, belt kit. Three makers, three silhouettes:
//   convict  concession salvage issue (Tender on Harbor, the tug crews): olive and orange, a narrow visor slit in a bolted
//            angular faceplate, chin grille, round ear units, a doubled orange band, yellow filter canisters on the pack
//   cordon   Meridian's soldiers: a wide clean visor under a raked brow, a low crest, smooth plates, gold piping, a slim pack
//   work     riggers and outworkers (the Ox's hijackers): a squared port in a cage of bars, a welded brow lamp, tool loops,
//            hazard chevrons, mismatched plates: suits that have been repaired by their owners
// From the reference pack (docs/reference/tender): Salvage and Helmet turnarounds.
const SUIT_GEO = {};
const sgeo = (k, make) => SUIT_GEO[k] || (SUIT_GEO[k] = make());
const SUIT_METAL = new THREE.MeshStandardMaterial({ color: 0x8a8d92, roughness: .35, metalness: .8 });
const SUIT_RUBBER = new THREE.MeshStandardMaterial({ color: 0x17181a, roughness: .85, metalness: .05 });
const SUIT_ACC = {};
function suitAccent(c) { return SUIT_ACC[c] || (SUIT_ACC[c] = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .45, roughness: .6, metalness: 0 })); }
function suitDesign(S) {
  const { o, kind, ANIME, FULL, suit, trim, spine, neck, pack, helm, lArm, rArm, lFore, rFore, lLeg, rLeg, lKnee, rKnee } = S;
  const W = ANIME ? .82 : 1, ar = ANIME ? .06 : .075, fr = ANIME ? .052 : .065, tr = ANIME ? .088 : .095, sr = ANIME ? .072 : .08, sx = ANIME ? .245 : .27;
  const accC = o.stripe || { convict: 0xe07a2a, cordon: 0xd9a441, work: 0xd8b020 }[kind] || 0xd8b020, acc = suitAccent(accC);
  const shell = S.shell = suit; // the helmet is the suit's colour; the dark is in the seal and the faceplate
  const add = (geo, m, parent, x, y, z, rx = 0, ry = 0, rz = 0) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.rotation.set(rx, ry, rz); me.castShadow = true; parent.add(me); return me; };
  const bx = (w, h, d, r) => sgeo(`b${w},${h},${d},${r}`, () => boxGeo(w, h, d, 1, Math.min(r || 0, .004))); // crisp corners
  // a band: a flat eight-sided strap round a limb or a dome, not a rubber ring
  const ring = (r, t, seg = 8) => sgeo(`r${r},${t},${seg}`, () => { let c = new THREE.CylinderGeometry(r + t * .45, r + t * .45, t * 2.2, seg > 12 ? 10 : 8, 1).rotateY(Math.PI / (seg > 12 ? 10 : 8)).toNonIndexed(); c.computeVertexNormals(); return c; });
  const cyl = (r0, r1, h, seg = 12) => sgeo(`c${r0},${r1},${h},${seg}`, () => { let c = new THREE.CylinderGeometry(r0, r1, h, Math.min(seg, 8)).toNonIndexed(); c.computeVertexNormals(); return c; });
  // a plate: a low four-sided pyramid frustum, like pressed armour
  const capG = (r) => sgeo(`cap${r}`, () => { let c = new THREE.CylinderGeometry(r * .62, r, r * .55, 4, 1).rotateY(Math.PI / 4).translate(0, r * .27, 0).toNonIndexed(); c.computeVertexNormals(); return c; });

  // ---------------- helmet (neck space; the dome is r .17 at y .12)
  helm.material = shell;
  // the neck seal: three ribs of black rubber (they stay when the helmet's off: the suit's collar ring)
  add(ring(.108, .012, 16), SUIT_RUBBER, neck, 0, -.014, 0); add(ring(.096, .008, 16), SUIT_METAL, neck, 0, .008, 0); add(ring(.104, .011, 16), SUIT_RUBBER, neck, 0, .03, 0); // a stepped locking collar
  if (kind === 'convict') {
    add(bx(.2, .1, .1, .025), trim, neck, 0, .062, .118, .22);                       // the faceplate: an angular muzzle under the slit
    add(bx(.215, .03, .05, .01), shell, neck, 0, .158, .142, -.1);                    // the slit's upper lip
    add(bx(.215, .028, .05, .01), shell, neck, 0, .098, .15, .12);                    // and its lower
    for (let i = 0; i < 5; i++) add(bx(.012, .05, .012, .003), SUIT_RUBBER, neck, -.04 + i * .02, .045, .172, .22); // chin grille
    add(bx(.15, .05, .06, .015), shell, neck, 0, .255, .085, -.55);                   // the bolted brow plate
    for (const s of [-1, 1]) { add(cyl(.008, .008, .012, 6), SUIT_METAL, neck, s * .055, .262, .112, 1.0); add(cyl(.007, .007, .01, 6), SUIT_METAL, neck, s * .085, .075, .168, 1.5); }
    add(sgeo('domeband', () => { let c = new THREE.CylinderGeometry(.146, .176, .034, 10, 1, true).rotateY(Math.PI / 10).toNonIndexed(); c.computeVertexNormals(); return c; }), acc, neck, 0, .2, 0); // the orange band, following the dome's panels
    for (const s of [-1, 1]) { const e = add(cyl(.05, .058, .04, 8), shell, neck, s * .168, .1, -.005, 0, 0, Math.PI / 2); // ear units, slatted
      for (let i = 0; i < 3; i++) add(bx(.008, .01, .06, .002), SUIT_RUBBER, neck, s * .185, .085 + i * .018, -.005); }
  } else if (kind === 'cordon') {
    add(bx(.23, .035, .09, .012), shell, neck, 0, .212, .118, -.42);                  // a raked brow over the wide plate
    add(bx(.19, .05, .07, .02), trim, neck, 0, .046, .125, .35);                       // a clean chin guard
    add(bx(.022, .035, .24, .01), shell, neck, 0, .288, -.03, -.12);                  // the low crest
    add(bx(.008, .012, .2, .003), acc, neck, 0, .307, -.03, -.12);                    // piped in gold
    add(ring(.168, .006, 16), acc, neck, 0, .045, 0);                                 // a gold line at the collar
    for (const s of [-1, 1]) add(bx(.02, .09, .1, .008), shell, neck, s * .168, .1, -.01); // flat cheek plates
  } else { // work rig
    for (const s of [-1, 0, 1]) add(bx(.014, .14, .014, .004), SUIT_METAL, neck, s * .075, .125, .178 - Math.abs(s) * .018, .08); // a cage of bars over the port
    add(bx(.2, .016, .016, .004), SUIT_METAL, neck, 0, .19, .165); add(bx(.2, .016, .016, .004), SUIT_METAL, neck, 0, .06, .168);
    add(bx(.07, .05, .06, .012), trim, neck, 0, .262, .1, -.5);                       // a lamp welded to the brow
    add(bx(.045, .028, .01, .003), suitAccent(0xfff0c0), neck, 0, .255, .135, -.5);
    add(bx(.11, .06, .08, .02), trim, neck, 0, .05, .13, .3);                         // a filter box for a chin
    add(cyl(.03, .03, .05, 10), SUIT_RUBBER, neck, -.1, .052, .1, 0, 0, Math.PI / 2 - .5);
    add(bx(.03, .08, .1, .008), trim, neck, .168, .1, -.01); add(cyl(.045, .05, .03, 12), trim, neck, -.168, .1, -.005, 0, 0, Math.PI / 2); // nothing matches
  }
  add(cyl(.006, .004, .11, 5), SUIT_METAL, neck, kind === 'cordon' ? -.13 : .125, .285, -.06, -.15, 0, kind === 'cordon' ? .12 : -.12); // aerial
  for (const s of [-1, 1]) add(cyl(.018, .018, .12, 8), SUIT_RUBBER, neck, s * .075, .055, -.145, .5, 0, s * -.25); // air hoses down into the collar

  // ---------------- shoulders: a sloped yoke, and plates layered over each shoulder (x near the arm, so they ride the collarbone)
  add(sgeo('yoke' + W, () => { let c = new THREE.CylinderGeometry(.13, .235 * W, .07, 8, 1).rotateY(Math.PI / 8).scale(1, 1, .62).toNonIndexed(); c.computeVertexNormals(); return c; }), trim, spine, 0, .612, -.005);
  for (const s of [-1, 1]) {
    const lo = add(capG(.105), trim, spine, s * sx, .56, 0, 0, 0, s * -.5); lo.scale.set(1.2 * W + .1, .7, 1.25 * W + .1);
    const hi = add(capG(.085), suit, spine, s * sx, .59, 0, 0, 0, s * -.42); hi.scale.set(1.15 * W + .1, .7, 1.15 * W + .1);
    if (kind === 'cordon') add(bx(.012, .012, .2 * W, .003), acc, spine, s * (sx + .035), .628, 0, 0, 0, s * -.42);
    if (kind === 'work' && s > 0) { add(bx(.1, .014, .1, .003), SUIT_METAL, spine, s * sx, .642, 0, 0, 0, s * -.42); } // one shoulder re-plated in bare steel
    if (kind === 'convict') add(bx(.07 * W, .008, .16 * W, .002), acc, spine, s * (sx + .01), .633, 0, 0, 0, s * -.42);
  }
  // ---------------- chest rig
  const cz = (ANIME ? .135 : .168);
  if (kind === 'convict') { // a harness: two straps over the shoulders, a chest strap with a steel buckle, two bellows pockets
    for (const s of [-1, 1]) { add(bx(.04, .36, .014, .004), SUIT_RUBBER, spine, s * .078 * W, .43, cz + .004, -.1); add(bx(.085 * W, .075, .035, .01), suit, spine, s * .09 * W, .31, cz - .012, -.05); add(bx(.09 * W, .02, .04, .006), trim, spine, s * .09 * W, .345, cz - .008, -.05); }
    add(bx(.25 * W, .03, .016, .004), SUIT_RUBBER, spine, 0, .5, cz - .004, -.1); add(bx(.05, .042, .022, .006), SUIT_METAL, spine, 0, .5, cz + .006, -.1);
    add(bx(.012, .3, .01, .002), SUIT_METAL, spine, 0, .36, cz - .006, -.08); // the zip
  } else if (kind === 'cordon') { // a smooth breastplate, a gold line across it, a rank bar
    add(bx(.3 * W, .12, .03, .004), suit, spine, 0, .47, cz - .004, -.16); add(bx(.24 * W, .1, .03, .004), suit, spine, 0, .37, cz - .012, .12); // a two-piece breastplate, creased across the middle
    add(bx(.26 * W, .01, .012, .003), acc, spine, 0, .5, cz + .012); add(bx(.05, .016, .01, .003), acc, spine, -.07 * W, .455, cz + .018);
  } else { // a tool vest: loops, a welded plate, a chevron
    add(bx(.24 * W, .2, .03, .01), trim, spine, 0, .4, cz - .012, -.06);
    for (let i = 0; i < 4; i++) add(bx(.03, .05, .02, .004), SUIT_RUBBER, spine, (-.09 + i * .06) * W, .33, cz + .01, -.06);
    add(bx(.11, .09, .012, .003), SUIT_METAL, spine, .05 * W, .45, cz + .006, -.06);
    for (const s of [-1, 1]) add(bx(.07, .016, .008, .002), acc, spine, -.055 * W + s * .022, .455, cz + .008, -.06, 0, s * .6);
  }
  // ---------------- belt kit
  const bz = ANIME ? .13 : .16; add(bx(.055, .05, .022, .006), SUIT_METAL, spine, 0, .04, bz);
  for (const [x, z] of [[-.13, .1], [.13, .1], [-.16, -.06], [.16, -.06]]) add(bx(.06, .075, .045, .012), trim, spine, x * (ANIME ? .9 : 1.05), .025, z * (ANIME ? .95 : 1.15), 0, Math.atan2(x, z));
  // ---------------- the pack: canisters, a vent grille, a status light
  if (pack.visible !== false && kind !== 'civ') {
    const can = kind === 'convict' ? suitAccent(0xd9b23a) : kind === 'cordon' ? SUIT_METAL : trim; // spare filters are yellow
    for (const s of [-1, 1]) { if (kind === 'cordon') continue; add(cyl(.045, .045, .3, 12), can, pack, s * .215, -.02, 0); add(cyl(.047, .047, .03, 12), SUIT_RUBBER, pack, s * .215, .14, 0); }
    for (let i = 0; i < 5; i++) add(bx(.2, .014, .012, .003), SUIT_RUBBER, pack, 0, .1 - i * .035, -.085);
    add(bx(.26, .05, .1, .012), trim, pack, 0, .225, -.01); add(bx(.03, .014, .008, .002), suitAccent(kind === 'cordon' ? 0x7fd0ff : 0x7dffb0), pack, .09, .175, -.085);
  }
  // ---------------- sleeves and legs: bands, guards
  const two = kind === 'convict';
  for (const [up, lo] of [[lArm, lFore], [rArm, rFore]]) {
    add(ring(ar + .008, .013, 16), acc, up, 0, -.115, 0); if (two) add(ring(ar + .008, .013, 16), acc, up, 0, -.16, 0);
    const el = add(bx(.07, .09, .02, .003), SUIT_METAL, lo, 0, -.01, -.062, .1);              // an elbow cap
    add(sgeo('gaunt' + fr, () => { let c = new THREE.CylinderGeometry(fr + .02, fr + .008, .11, 8, 1).rotateY(Math.PI / 8).toNonIndexed(); c.computeVertexNormals(); return c; }), trim, lo, 0, -.21, 0); // a gauntlet cuff
    if (kind === 'cordon') add(ring(fr + .018, .006, 16), acc, lo, 0, -.165, 0);
  }
  for (const [th, sh] of [[lLeg, lKnee], [rLeg, rKnee]]) {
    const side = th === lLeg ? 1 : -1;
    if (kind !== 'cordon') { add(bx(.035, .13, .11, .012), suit, th, side * (tr + .012), -.22, .005); add(bx(.04, .03, .115, .006), trim, th, side * (tr + .014), -.165, .005); } // a cargo pocket and its flap
    else add(bx(.012, .22, .012, .003), acc, th, side * (tr + .004), -.2, 0);                               // a gold seam down the thigh
    const kp = add(sgeo('kp', () => { let c = new THREE.CylinderGeometry(.045, .075, .14, 4, 1).rotateY(Math.PI / 4).scale(1, 1, .45).toNonIndexed(); c.computeVertexNormals(); return c; }), kind === 'work' ? SUIT_METAL : SUIT_RUBBER, sh, 0, -.005, sr + .012, .12); // a shaped knee guard
    add(bx(.085, .012, .012, .003), kind === 'work' ? SUIT_RUBBER : trim, sh, 0, .03, sr + .034, .12);
    const sy = ANIME ? -.3 : -.27; add(ring(sr + .012, .013, 16), acc, sh, 0, sy, 0); if (two) add(ring(sr + .012, .013, 16), acc, sh, 0, sy + .045, 0);
    add(sgeo('shin' + sr, () => { let c = new THREE.CylinderGeometry(sr + .012, sr + .026, .11, 8, 1).rotateY(Math.PI / 8).toNonIndexed(); c.computeVertexNormals(); return c; }), trim, sh, 0, ANIME ? -.39 : -.35, 0); // the boot's collar
  }
}
