// Unquiet · Stage: faces. Every head already has bones for the jaw, both brows and both eyes; this drives them after the
// animation, so a singer can look furious, wrecked, lost in it, terrified. The brows lift, drop and knit; the eyes narrow,
// shut, go wide, blink, and find the lens in a close shot; the jaw opens on the singing with a dark mouth behind the lips.
import * as THREE from './three.module.min.js';

// by: both brows up (+) or down (-). bi: inner ends up (+, grief) or down and together (-, anger).
// sq: eyes narrowed (1 = shut). wide: eyes wider. jaw: held open. hx: head down (+) or thrown back (-). look: eyes down (+)
export const FACES = {
  calm:   { n: 'Calm',      by: .05, bi: .1,  sq: .18, wide: 0,   jaw: 0,   hx: 0,    look: .05 },
  mad:    { n: 'Mad',       by: -.75, bi: -1, sq: .42, wide: 0,   jaw: .08, hx: .14,  look: -.1 },
  sad:    { n: 'Sad',       by: .25, bi: 1,   sq: .3,  wide: 0,   jaw: .02, hx: .16,  look: .3 },
  scream: { n: 'Scream',    by: .9,  bi: .35, sq: .5,  wide: 0,   jaw: .55, hx: -.2,  look: 0 },
  fear:   { n: 'Wide-eyed', by: 1,   bi: .6,  sq: 0,   wide: .28, jaw: .12, hx: -.04, look: 0 },
  shut:   { n: 'Eyes shut', by: .35, bi: .55, sq: 1,   wide: 0,   jaw: 0,   hx: -.12, look: 0 },
  fierce: { n: 'Fierce',    by: -.35, bi: -.5, sq: .25, wide: .1, jaw: .15, hx: .06,  look: -.15 },
  lift:   { n: 'Lifted',    by: .55, bi: -.05, sq: .32, wide: 0,  jaw: .05, hx: -.14, look: -.2 }
};
export const FACE_KEYS = Object.keys(FACES);

// kept for callers: the mouth is now painted into the head (see the seam in si-build)
export function addMouth(a) { }

const _v = new THREE.Vector3(), _m = new THREE.Matrix4();
// st: what the face should be doing ({ face, sing (0..1 mouth), heat (0..1 how hard it's being sung), cam (camera position to find, or null) })
export function faceFrame(s, a, st, dt, t) {
  const F = FACES[st.face] || FACES.calm, B = a.rig.by, hs = a.K.hs, k = Math.min(1, dt * 7);
  const fx = s.fx || (s.fx = { by: 0, bi: 0, sq: 0, wide: 0, jaw: 0, hx: 0, look: 0, blinkT: 2 + Math.random() * 3, blink: 0, ey: 0, ex: 0 });
  // singing hard pulls the brows up and narrows the eyes a little, whatever the mood
  const heat = st.heat || 0;
  for (const key of ['by', 'bi', 'sq', 'wide', 'jaw', 'hx', 'look']) {
    let w = F[key]; if (key === 'by') w += heat * .25; if (key === 'sq') w = Math.min(1, w + heat * .15); if (key === 'hx') w -= heat * .05;
    fx[key] += (w - fx[key]) * k;
  }
  // blinking, now and then (not with the eyes already shut)
  fx.blinkT -= dt; if (fx.blinkT < 0) { fx.blink = 1; fx.blinkT = 2.2 + Math.random() * 4; } const bl = fx.blink > 0 ? Math.sin(fx.blink * Math.PI) : 0; fx.blink = Math.max(0, fx.blink - dt * 7);
  for (const [b, sgn] of [[B.browL, 1], [B.browR, -1]]) {
    b.position.y += fx.by * .0085 * hs; b.position.x -= sgn * Math.max(0, -fx.bi) * .0028 * hs; b.position.z += Math.max(0, -fx.bi) * .002 * hs;
    b.rotation.z += -sgn * fx.bi * .4;
  }
  const open = Math.max(0, 1 - Math.max(fx.sq, bl * .95)) * (1 + fx.wide);
  for (const e of [B.eyeL, B.eyeR]) { e.scale.set(1 + fx.wide * .3, Math.max(.06, open), 1); }
  // eye contact: in a close shot the singer finds the lens
  if (st.cam) { a.group.updateMatrixWorld(true); _m.copy(B.head.matrixWorld).invert(); _v.copy(st.cam).applyMatrix4(_m).normalize();
    fx.ey += (Math.atan2(_v.x, _v.z) - fx.ey) * k; fx.ex += (-Math.atan2(_v.y - .02, Math.hypot(_v.x, _v.z)) - fx.ex) * k; }
  else { fx.ey *= 1 - k; fx.ex *= 1 - k; }
  for (const e of [B.eyeL, B.eyeR]) { e.rotation.y = e.rotation.y * .3 + Math.max(-.5, Math.min(.5, fx.ey)); e.rotation.x = e.rotation.x * .3 + Math.max(-.4, Math.min(.4, fx.ex + fx.look * .35)); }
  B.head.rotation.x += fx.hx;
  B.jaw.rotation.x += fx.jaw * .42 + (st.sing || 0) * .46;
}

/* ---------- reading the words: what a line is about, so the face and the body can follow it ---------- */
const MOODS = [
  ['mad', /\b(fight|burn|rage|kill|break|broke|chain|liar|lie|enough|war|blood|hate|scream|no more|won't|never again|tear it|fist)\w*/i],
  ['sad', /\b(alone|lonely|lost|cold|cry|cried|tears?|gone|sorry|empty|hollow|grave|ghost|goodbye|miss|ache|hurt|bleed|fade|sleep|quiet|hush)\w*/i],
  ['fear', /\b(watch|eyes|see|afraid|fear|scared|hide|they|stilled|dark|shadow|follow)\w*/i],
  ['lift', /\b(light|lamp|lit|sing|alive|rise|sun|home|hope|free|fly|high|sky|carry|morning|together)\w*/i],
  ['shut', /\b(breathe|dream|remember|hold me|soft|slow|still|pray)\w*/i]
];
const ACTS = [
  ['jump', /\b(jump|up|rise|leap|high|sky|fly)\w*/i],
  ['runInPlace', /\b(run|running|ran|away|escape|chase|faster)\w*/i],
  ['kneelSing', /\b(fall|fell|falling|down|knees?|pray|beg|ground|floor|sink)\w*/i],
  ['dance', /\b(dance|dancing|move|sway|swing)\w*/i],
  ['scream', /\b(scream|shout|loud|hear me|cry out|call)\w*/i],
  ['crowd', /\b(hands?|arms?|reach|hold|together|everybody|all of us|we)\b/i],
  ['spin', /\b(spin|turn|around|circle|round)\w*/i],
  ['windmill', /\b(fight|break|smash|swing|burn)\w*/i],
  ['headbang', /\b(bang|beat|drum|pound|heart)\w*/i]
];
export function readLine(text) {
  let face = null, act = null; if (!text) return { face, act };
  for (const [k, re] of MOODS) if (re.test(text)) { face = k; break; }
  for (const [k, re] of ACTS) if (re.test(text)) { act = k; break; }
  if (!face && /[!]/.test(text)) face = 'fierce';
  return { face, act };
}
