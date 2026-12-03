// ---------------------------------------------------------------- the figure in the world: joints, materials, hands, head, helmet
// Hangs the sheet-built outfit (09d) on the same skeleton every humanoid has, so the pose language, the fidgets, the
// ragdolls and everything else that reaches into a figure's joints keep working. Returns what humanoid() returns.
const FIG_KIND = { convict: 'salvage', cordon: 'cordon' };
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
function figHumanoid(o, kind) {
  const style = FIG_KIND[kind], G = figGeo(style), HG = figGeo(style === 'cordon' ? 'helmC' : 'helm'), CT = suitTex('cloth'), SC = (o.scale || 1) * FIG.scale;
  const suit = new THREE.MeshStandardMaterial({ color: o.suit, map: CT.map, roughnessMap: CT.rough, bumpMap: CT.bump, bumpScale: .5, roughness: .95, metalness: 0, vertexColors: true, envMap: ENV.rt.texture, envMapIntensity: .1 });
  const trim = new THREE.MeshStandardMaterial({ color: o.trim, roughness: .8, metalness: .1, vertexColors: true, envMap: ENV.rt.texture, envMapIntensity: .3 });
  const glove = new THREE.MeshStandardMaterial({ color: o.trim, roughness: .8, metalness: .1 });
  const shell = new THREE.MeshStandardMaterial({ color: new THREE.Color(o.suit).multiplyScalar(style === 'cordon' ? 1 : 1.12), roughness: .55, metalness: .3, vertexColors: true, envMap: ENV.rt.texture, envMapIntensity: .5 });
  // the visor is dark glass with her lamp behind it
  const visor = new THREE.MeshStandardMaterial({ color: 0x0c0e10, emissive: o.visor, emissiveIntensity: o.commander || o.glow ? .4 : .22, roughness: .08, metalness: .9, envMap: ENV.rt.texture, envMapIntensity: 1.4 });
  const accC = o.stripe || (style === 'cordon' ? 0xd9a441 : 0xe07a2a), acc = FIG_ACC[accC] || (FIG_ACC[accC] = new THREE.MeshStandardMaterial({ color: accC, emissive: accC, emissiveIntensity: .2, roughness: .75, metalness: 0 })); // tape that holds its colour in the dark without blooming
  const skinCss = o.look && o.look.skin || (o.look ? '#f1cfb6' : TENDER_LOOK.skin), skinM = new THREE.MeshStandardMaterial({ color: new THREE.Color(skinCss).multiplyScalar(.635), roughness: .78, metalness: 0, emissive: skinCss, emissiveIntensity: .4 });
  const mats = [suit, trim, acc, SUIT_METAL, FIG_GREY, skinM, visor, shell];
  const grp = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const root = new THREE.Group(), tilt = grp(root), hips = grp(tilt, 0, FIG.hip), spine = grp(hips), chestJ = grp(spine, 0, FIG.chestY), neck = grp(chestJ, 0, FIG.neckY), headJ = grp(neck, 0, FIG.headY);
  const J = { spine, chest: chestJ, pack: chestJ, helm: headJ, seal: neck }, clav = [], ankles = [], toes = [], P = {};
  for (const [L, s] of [['l', 1], ['r', -1]]) {
    const cl = grp(chestJ, s * FIG.clavX, FIG.shY), arm = grp(cl, s * (FIG.shX - FIG.clavX)), fore = grp(arm, 0, -FIG.upper), wr = grp(fore, 0, -FIG.fore);
    const leg = grp(hips, s * FIG.legX), kn = grp(leg, 0, -FIG.thigh), an = grp(kn, 0, -FIG.shin), toe = grp(an, 0, FIG.toeY, FIG.toeZ);
    clav.push(cl); ankles.push(an); toes.push(toe); Object.assign(P, { [L + 'Arm']: arm, [L + 'Fore']: fore, [L + 'Wrist']: wr, [L + 'Leg']: leg, [L + 'Knee']: kn });
    Object.assign(J, { [L + 'Arm']: arm, [L + 'ArmKit']: arm, [L + 'Fore']: fore, [L + 'Wrist']: wr, [L + 'Leg']: leg, [L + 'Knee']: kn, [L + 'Ankle']: an, [L + 'Toe']: toe });
  }
  const kit = [], M = {}; // kit: what's only worn with the helmet
  const hang = (set, k, sc) => { const m = new THREE.Mesh(set[k], mats); m.castShadow = true; if (sc) m.scale.setScalar(sc); J[k].add(m); M[k] = m; return m; };
  for (const k in G) { const m = hang(G, k); if (k.endsWith('Kit')) kit.push(m); }
  const helm = hang(HG, 'helm', FIG.helm), seal = hang(HG, 'seal', FIG.helm); helm.position.z = FIG.headZ * .5;
  const pack = M.pack;
  // hands: gloved in the salvage issue, bare in the uniform (gloved again when the helmet goes on)
  const hl = grp(P.lWrist), hr = grp(P.rWrist); hl.scale.setScalar(.9); hr.scale.setScalar(.9);
  const FULL = !!(o.player || o.name || o.commander), bareHands = style === 'cordon', { fing, thumb } = humanHands(hl, hr, bareHands ? skinM : glove, FULL), handMeshes = [];
  for (const h of [hl, hr]) h.traverse(m => { if (m.isMesh) { m.castShadow = true; handMeshes.push(m); } });
  const hand = grp(hr, 0, -.02);
  // faces: one behind the visor (kept so the talk and blink machinery has something to drive), one of her own
  const skinC = o.skin ?? (o.player ? 0xe2a877 : SKIN[(Math.random() * SKIN.length) | 0]);
  const faceT = FACE_TEX.clone(); faceT.repeat.set(.25, .5); faceT.offset.set(0, .5); faceT.wrapS = faceT.wrapT = THREE.ClampToEdgeWrapping;
  const faceM = new THREE.MeshStandardMaterial({ map: faceT, color: skinC, roughness: .65 });
  const nm = o.name || (o.player ? 'TENDER' : ''), visorFace = { h: null, tex: faceT, name: nm, nextBlink: Math.random() * 4, fr: 0 }; FACES.push(visorFace);
  const animeParts = [], TND = (o.hairStyle || 'tender') === 'tender' && !o.look ? tenderHead() : null;
  let skinT;
  if (TND) { TND.head.scale.setScalar(FIG.head); TND.head.position.set(0, FIG.headUp - FIG.headY, FIG.headZ); headJ.add(TND.head); TND.neck.scale.setScalar(FIG.head); TND.neck.position.set(0, .022, FIG.headZ); neck.add(TND.neck); animeParts.push(TND.head, TND.neck); skinT = TND.tex; }
  else { skinT = animeFaceTex(o.look).clone(); const hold = grp(headJ, 0, .026, FIG.headZ * .5); hold.scale.setScalar(.87); crewHead(o, hold, animeParts, skinT);
    const nk = new THREE.Mesh(new THREE.CylinderGeometry(.04, .044, .11, 14, 1, true), skinM); nk.position.set(0, .03, -.01); neck.add(nk); animeParts.push(nk); }
  skinT.repeat.set(.25, .5); skinT.offset.set(0, .5); skinT.wrapS = skinT.wrapT = THREE.ClampToEdgeWrapping;
  const af = { h: null, tex: skinT, name: nm, nextBlink: Math.random() * 4, fr: 0 }; FACES.push(af);
  const wm = new THREE.MeshStandardMaterial({ color: 0x2b2f34, roughness: .5, metalness: .7, emissive: 0xff3a10, emissiveIntensity: 0 });
  if (o.commander || o.glow) { // a ring of light at her feet, so she reads in a dark hold at phone size
    const ring = new THREE.Mesh(new THREE.RingGeometry(.48, .54, 40), new THREE.MeshBasicMaterial({ color: 0xffc46a, transparent: true, opacity: .45, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = .02; ring.scale.setScalar(1 / FIG.scale); root.add(ring); }
  const warn = new THREE.Mesh(new THREE.RingGeometry(.74, 1, 40), new THREE.MeshBasicMaterial({ color: 0xff3a14, transparent: true, opacity: 0, depthWrite: false }));
  warn.rotation.x = -Math.PI / 2; warn.position.y = .03; warn.visible = false; warn.scale.setScalar(1 / FIG.scale); root.add(warn);
  const sh = new THREE.Mesh(new THREE.CircleGeometry(.42, 16), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .35, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = .015; sh.scale.setScalar(1 / FIG.scale); root.add(sh);
  root.scale.setScalar(SC); scene.add(root); caster(root); sh.material.opacity = renderer.shadowMap.enabled ? .22 : .35;
  const reg = { suitMat: suit, trimMat: trim, isPlayer: !!o.player, base: { suit: suit.color.clone(), sr: suit.roughness, tr: trim.roughness, se: suit.envMapIntensity, te: trim.envMapIntensity }, shadow: sh }; HUMS.push(reg);
  const parts = { ...P, spine, head: headJ, neck, chest: chestJ, lClav: clav[0], rClav: clav[1], lAnkle: ankles[0], rAnkle: ankles[1], lToe: toes[0], rToe: toes[1] }, cur = ZERO();
  const H_ = {
    bare: false, anime: true, fig: style, cls: o.cls, faceMat: faceM, hairMat: null,
    reg, visGeo: () => new THREE.SphereGeometry(.155, 24, 10, -1.0, 2.0, 1.22, .42).rotateY(Math.PI / 2), root, tilt, hips, shadow: sh, visorMat: visor, weaponMat: wm, warn, cur, parts, hand, suitMat: suit, trimMat: trim, scale: SC,
    pose(tgt, k, dt) { blendPose(cur, tgt, k, dt); for (const key in parts) parts[key].rotation.set(cur[key][0], cur[key][1], cur[key][2], 'XYZ'); hips.position.y = FIG.hip - cur.crouch;
      if (POSTURE[o.cls]) { const [c, hd] = POSTURE[o.cls]; parts.chest.rotation.x += c; parts.head.rotation.x += hd; }
      for (const [key, sd] of [['l', 1], ['r', -1]]) { const gq = cur[key + 'Grip'], ch = fing[key];
        ch.forEach((chain, fi) => chain.forEach((j, i) => { j.rotation.x = gq[0] * [1.35, 1.6, 1.2][i]; if (!i && ch.length > 1) j.rotation.z = sd * (fi - 1.5) * .12 * gq[1]; }));
        const [t1, t2] = thumb[key]; t1.rotation.x = .3 + gq[2] * .7; t2.rotation.x = gq[2] * .9; } },
    // the helmet and its seal go on together; the pack with them (Tender keeps hers on in the salvage issue, as the sheet draws her)
    setHelmet(on) { helm.visible = seal.visible = on; if (pack) pack.visible = !o.noPack && (on || !!(o.player && style === 'salvage')); for (const m of kit) m.visible = on; for (const c of animeParts) c.visible = !on;
      if (bareHands) for (const m of handMeshes) m.material = on ? glove : skinM; H_.face = on ? visorFace : af; H_.helmet = on; },
  };
  visorFace.h = H_; af.h = H_; H_.setHelmet(!!o.sealed);
  for (const m of [suit, trim, shell, glove]) figRim(m);
  return H_;
}
