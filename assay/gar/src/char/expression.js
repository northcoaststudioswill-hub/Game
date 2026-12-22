// Faces: Kael's first, and now the others' (see the end of EXPR). The drawn face is painted once per expression and the painted faces are swapped, as a
// drawn key is swapped in stepped animation: a face changes on a frame, it does not slide.
//
// Who he is, from canon, and what that means for a face:
// - Before the Gilding he was "charming, cocky, brilliant, hungry". The first game's portrait of the valve
//   tech is a smirk; the portrait of the gilded cadet is a frown. In the Assay he wears the frown.
// - "He never says he is angry; he describes what he does with it." So the anger is held: brows down and
//   drawn together, the jaw set, the mouth turned down. It is not a snarl until it is let out.
// - Among the Accredited he wears their face, level and unreadable: "THEY THINK I AM ONE OF THEM."
// - The fury is banked ("I BROUGHT IT UP THE LIFT WITH ME, AND I BANK IT"): a full reserve widens the eyes
//   and sets the jaw; it opens only in ELEVEN, where canon asks that "the hero's pain and anger must land".
// - Grief shows only in the brows and the lids (Dorian; "THEY ALL HAVE HER EYES. I CHECK. EVERY TIME.").
// - The cocky valve tech surfaces once in a while, never for long: a corner of the mouth and one brow.
// Which face goes with which moment is ours; the reading of him is canon's.
import { faceTextures } from './face.js';

export const EXPR = {
  // the gilded cadet's face in a fight: canon's frown
  set:    { brow: -0.0012, browIn: -0.005, knit: 0.8, arch: 0.6, lid: 0.82, low: 0.86, smile: -0.6, crease: 0.8, browOut: 0.0012 },
  // the Accredited face he wears: level, lids a little heavy, nothing given away
  mask:   { brow: 0.0004, lid: 0.74, smile: -0.1 },
  // a blow on its way: teeth together, eyes narrowed onto the man
  strike: { brow: -0.002, browIn: -0.0068, knit: 1.2, arch: 0.4, lid: 0.62, low: 0.7, smile: -0.3, open: 0.005, teeth: 'both', shape: 'rect', wide: 1.25, crease: 1, browOut: 0.0018 },
  // a heavy blow let go: the breath goes out with it
  shout:  { brow: -0.0018, browIn: -0.006, knit: 1.1, arch: 0.5, lid: 0.95, low: 0.85, smile: -0.4, open: 0.012, teeth: 'both', shape: 'oval', wide: 0.9, crease: 1, browOut: 0.0016 },
  // the roar, and the last of the eleven
  roar:   { brow: -0.0012, browIn: -0.0062, knit: 1.1, arch: 0.4, lid: 1.2, smile: -0.3, open: 0.016, jaw: 0.15, teeth: 'top', shape: 'oval', wide: 1.08, crease: 1, browOut: 0.0018 },
  // the furnace: her name, until something in his throat tears. Not the fighter's roar: the brows give, the eyes are half shut on it (OURS)
  scream: { brow: -0.0006, browIn: 0.0052, knit: 1.3, arch: 0.5, lid: 0.92, low: 0.72, smile: -0.7, open: 0.019, jaw: 0.2, teeth: 'top', shape: 'oval', wide: 1.2, crease: 1, strain: 1, browOut: -0.0008 },
  // hit: eyes screwed shut on it, the inner brows up, teeth bared
  hurt:   { brow: -0.0026, browIn: 0.0062, knit: 1.0, arch: 0.5, lid: 0.1, low: 0.5, smile: -0.9, open: 0.004, teeth: 'both', shape: 'rect', wide: 1.2, crease: 1, strain: 1, browOut: -0.001 },
  // down
  shut:   { brow: -0.0012, browIn: 0.003, knit: 0.5, lid: 0, smile: -0.3, open: 0.001, strain: 0.6 },
  // worn down (low health, getting up): the mouth open for breath, the brows giving
  strain: { brow: -0.0014, browIn: 0.004, knit: 0.6, lid: 0.66, low: 0.85, smile: -0.5, open: 0.0028, shape: 'oval', wide: 0.8, crease: 0.6, strain: 0.8 },
  // a full reserve, held: the eyes open wide on the man, the jaw set
  fury:   { brow: -0.0018, browIn: -0.0066, knit: 1.1, arch: 0.4, lid: 1.2, low: 1.04, smile: -0.45, crease: 1, browOut: 0.002 },
  // ELEVEN: it is let out
  rage:   { brow: -0.0022, browIn: -0.0075, knit: 1.3, arch: 0.3, lid: 1.22, low: 0.9, smile: -0.4, open: 0.0065, teeth: 'both', shape: 'rect', wide: 1.25, crease: 1, strain: 0.6, browOut: 0.0022 },
  // Dorian, Seren: the brows and the lids only
  grief:  { brow: -0.0024, browIn: 0.0072, knit: 0.9, arch: 0.6, lid: 0.55, low: 0.92, smile: -0.6, open: 0.0008, browOut: -0.0018 },
  // the valve tech under the gilt, for a moment
  smirk:  { browL: 0.0032, browR: -0.0008, browIn: -0.0008, lid: 0.8, smile: 0.1, asym: 1.4},

  // ---- the people from before (char/before.js). Who wears which face, and when, is ours.
  // easy among their own: the brows up a little, the corners up, the lower lids lifted by it
  warm:   { brow: 0.0008, browIn: 0.0012, lid: 0.86, low: 0.9, smile: 0.5, crease: 0.25 },
  // the fever: heavy lids, the brows giving, the mouth a little open for breath
  sick:   { brow: -0.0008, browIn: 0.0046, knit: 0.5, lid: 0.42, low: 0.92, smile: -0.35, open: 0.0016, shape: 'oval', wide: 0.75, strain: 0.4 },
  // the Authority, amused: lids lowered, one corner up, the brows level and arched
  cool:   { brow: 0.0006, browOut: 0.0008, arch: 1.2, lid: 0.66, low: 0.92, smile: 0.32, asym: 0.7 },
  // a man who expects to be obeyed: brows down and level, the mouth a flat line
  stern:  { brow: -0.0012, browIn: -0.003, knit: 0.5, arch: 0.7, lid: 0.78, low: 0.9, smile: -0.35, crease: 0.4 },
  // worry: the inner brows lifted, the mouth pressed
  worry:  { brow: 0.0002, browIn: 0.0052, knit: 0.6, arch: 0.8, lid: 0.84, smile: -0.3, browOut: -0.0012 },
  // fear: eyes wide, the brows up and drawn in, the mouth open
  fear:   { brow: 0.0022, browIn: 0.0048, knit: 0.7, lid: 1.18, low: 1.06, smile: -0.4, open: 0.0045, shape: 'oval', wide: 0.85, browOut: -0.0006 },

  // ---- Dorian, Vant and Lucan (OURS). `talk` is how far the mouth opens on a word, for a face made to be spoken with.
  // Dorian asking not to: the brows climbing in the middle, the eyes wet and wide, the mouth pulled down at the corners
  plead:  { brow: 0.0018, browIn: 0.0074, knit: 0.9, arch: 0.7, lid: 1.04, low: 1.0, smile: -0.7, open: 0.0008, wide: 0.9, shape: 'oval', browOut: -0.0018, talk: 0.0062 },
  // Dorian swinging: he half shuts his eyes on his own blow
  flinch: { brow: 0.0004, browIn: 0.0064, knit: 1.0, arch: 0.5, lid: 0.3, low: 0.7, smile: -0.8, open: 0.0036, teeth: 'both', shape: 'rect', wide: 1.05, crease: 0.5, strain: 0.7, browOut: -0.001 },
  // Vant enjoying himself: the brows up, the lower lids lifted, a grin with teeth in it
  laugh:  { brow: 0.0026, browOut: 0.0012, arch: 1.15, lid: 0.78, low: 0.62, smile: 0.95, open: 0.0036, teeth: 'top', shape: 'crescent', wide: 1.4, talk: 0.0098 },
  // Vant at another man's expense: one brow, one corner, the lids down on him
  jeer:   { browL: 0.0036, browR: -0.0006, arch: 1.2, lid: 0.6, low: 0.78, smile: 0.5, asym: 1.3, open: 0.0018, teeth: 'top', shape: 'crescent', wide: 1.25, talk: 0.0074 },
  // Vant when it has stopped being a game: "HE IS AFRAID NOW." The smile gone, the eyes too open, nothing to put in its place
  shaken: { brow: 0.001, browIn: 0.0034, knit: 1.0, arch: 0.8, lid: 1.08, low: 1.02, smile: -0.55, open: 0.0016, shape: 'oval', wide: 0.85, crease: 0.5, browOut: -0.0004, talk: 0.0055 },
  // Lucan on the ridge: he would like to understand
  curious: { browL: 0.0024, browR: 0.0008, browIn: 0.0014, knit: 0.25, lid: 0.98, smile: -0.12 },
  // ---- the camp and the stack in the Assay (which face goes with which line: game/main.js, ACT). Ours.
  // Petra: one brow up and nothing else
  dry:      { browL: 0.0034, browR: -0.0004, knit: 0.2, arch: 1.0, lid: 0.7, low: 0.94, smile: -0.12, asym: 0.5 },
  // Oswin: a smile that is sorry about it
  sheepish: { brow: 0.0006, browIn: 0.0046, knit: 0.35, arch: 0.8, lid: 0.72, low: 0.9, smile: 0.34, asym: 0.45, browOut: -0.0008 },
  // eyes gone to the ground, the mouth shut on it (the Teal cadets alone; Corin found out)
  ashamed:  { brow: -0.0006, browIn: 0.005, knit: 0.5, arch: 0.7, lid: 0.5, low: 0.94, smile: -0.4, browOut: -0.0014 },
  // Thorne: down the length of his nose
  haughty:  { brow: 0.0016, browOut: 0.001, arch: 1.35, lid: 0.5, low: 0.96, smile: -0.2, crease: 0.2 },
  // Merrow: level, the lids down on it, one corner of the mouth
  sly:      { brow: -0.0008, browOut: 0.0008, knit: 0.15, arch: 0.8, lid: 0.6, low: 0.86, smile: 0.12, asym: 1.0 },
  // the apprentice: wide awake, and wanting to know
  keen:     { brow: 0.0022, browIn: 0.001, arch: 1.15, lid: 1.04, low: 0.98, smile: 0.3 },
  // ---- the back half of the Assay (OURS)
  // Lucan: his mother's smile, the same corner of the mouth, but the eyes open and the brows easy
  gentle: { brow: 0.0012, browIn: 0.0022, lid: 0.86, low: 0.9, smile: 0.34, asym: 0.5, crease: 0.1 },
  // and when he asks: the brows up in the middle, the smile gone out of it, no edge anywhere
  wonder: { brow: 0.0018, browIn: 0.0042, knit: 0.2, lid: 0.98, low: 0.96, smile: 0.02 },
  // a judge who has been struck: the eyes wide on it, one brow up, the jaw let go
  aghast: { brow: 0.002, browL: 0.0016, browIn: -0.002, knit: 1.0, arch: 0.7, lid: 1.24, low: 1.08, smile: -0.7, open: 0.0036, teeth: 'top', shape: 'oval', wide: 0.95, crease: 0.9 },
  // ---- the people of the fourth ring (game/hub.js), and the man under Edric Sorrel. All ours.
  // eyes on the floor a pace ahead: lids down, the mouth shut on it
  lowered: { brow: -0.0004, browIn: 0.0016, knit: 0.25, lid: 0.46, low: 0.94, smile: -0.25 },
  // Sable over her counter: easy, a corner up, one brow in on the joke
  cagey:    { browL: 0.0024, browR: 0.0002, arch: 1.05, lid: 0.74, low: 0.9, smile: 0.38, asym: 0.8, crease: 0.2 },
  // low and plain, when it matters: nothing on the face but the eyes
  plain:  { brow: -0.0004, browIn: -0.0006, knit: 0.35, arch: 0.8, lid: 0.86, low: 0.94, smile: -0.12, crease: 0.15 },
  // a clerk being agreeable: the brows up, the lids down, a small tight smile that stops at the mouth
  polite: { brow: 0.0012, browOut: 0.0006, arch: 1.1, lid: 0.8, low: 0.95, smile: 0.2, wide: 0.9 },
  // the same smile with a man staring at it
  uneasy: { brow: 0.0014, browIn: 0.0034, knit: 0.5, arch: 0.9, lid: 0.98, low: 1.0, smile: 0.06, crease: 0.2, browOut: -0.0004 },
  // Kestrel, listening: quick and open, the brows a little in
  eager:   { brow: 0.0012, browIn: 0.0012, knit: 0.2, arch: 1.0, lid: 0.94, low: 0.98, smile: 0.1 },
  // the man under the clerk, for a moment: the brows give, the eyes open
  bare:   { brow: 0.0002, browIn: 0.0036, knit: 0.35, arch: 0.8, lid: 0.9, low: 0.98, smile: 0.02, browOut: -0.0008 },
};
// A line with no face written for it still gets one. This reads the words for what is in them (OURS, and rough on
// purpose: it only reaches for a face when the line plainly asks for it; otherwise the speaker keeps the face he rests in).
export function faceFor(text) {
  const t = String(text || '').toLowerCase();
  if (/\b(scream|burn|burned|burnt|kill|blood|furnace took|take their world|hate|rage)\b/.test(t)) return 'fury';
  if (/\b(dead|died|grave|buried|ash|ashes|wife|widow|mourn|carried (him|her) out|forgive|sorry|lost (him|her)|her eyes|never came|the last one was caught)\b/.test(t)) return 'grief';
  if (/\b(laugh|laughed|grin|smile|smiled|disgusting|almost funny|joke)\b/.test(t)) return 'smirk';
  if (/\b(afraid|fear|caught|looking at me|watching me|noticed|warned|careful|did not sleep|knees did not|hide|hid)\b/.test(t)) return 'worry';
  if (/\b(get up|i will|i did not come|order|never again|i kept|i counted|no\.)\b/.test(t) || /!$/.test(t.trim())) return 'set';
  return null;
}
// the faces he blinks from (a blink is the same face with the lids down)
const BLINKS = ['set', 'mask', 'fury', 'strain', 'grief', 'smirk', 'warm', 'sick', 'cool', 'stern', 'worry', 'shaken', 'curious', 'dry', 'sheepish', 'ashamed', 'haughty', 'sly', 'keen', 'gentle', 'wonder', 'lowered', 'plain', 'polite', 'uneasy', 'bare', 'cagey', 'eager'];
// where the eyes go, as a share of their travel (x across, y up)
const GAZE = { grief: [0, -0.7], strain: [0, -0.3], mask: [0, 0], hurt: [0, 0.2], sick: [0, -0.25], worry: [0, -0.15], cool: [0, -0.1], lowered: [0, -0.6], ashamed: [0, -0.6], haughty: [0, -0.35], gentle: [0, 0], wonder: [0, 0.05] };
// the faces only the people from before wear: not painted ahead for Kael in the Assay
const BEFORE_FACES = ['scream', 'warm', 'sick', 'cool', 'stern', 'worry', 'fear', 'plead', 'flinch', 'laugh', 'jeer', 'shaken', 'curious', 'dry', 'sheepish', 'ashamed', 'haughty', 'sly', 'keen', 'gentle', 'wonder', 'aghast', 'lowered', 'plain', 'polite', 'uneasy', 'bare', 'cagey', 'eager'];
// a mouth mid-word: the face it is said with, opened a little (stepped, a drawn mouth shape at a time)
const talkOf = (x) => ({ ...x, open: x.talk || Math.max(x.open || 0, 0.0032), shape: x.shape || 'oval', wide: (x.wide ?? 1) * 0.9, teeth: x.teeth || 'top' });

// how many painted faces one person keeps (phones: a few; Kael keeps all his). The oldest unused one is let go
let CAP = Infinity;
// how open a speaking mouth is, 0 to 1, from the recorded voice; null: no voice on this line, and the mouth keeps its own beat
let MOUTH = () => null;
export const setMouth = (fn) => { MOUTH = fn; };
export const setFaceCap = (n) => { CAP = n; };
export class Face {
  constructor(def, yl, uniforms, base) {
    this.def = def; this.yl = yl; this.u = uniforms; this.cache = new Map([['base', base]]); this.cap = CAP;
    this.shown = 'base'; this.want = 'set'; this.held = 0; this.blinkT = 2 + Math.random() * 3; this.blinking = 0;
    this.gaze = [0, 0];
  }
  textures(name) {
    let t = this.cache.get(name);
    if (t) { if (this.cap < Infinity && name !== 'base') { this.cache.delete(name); this.cache.set(name, t); } }   /* most recently used last */
    else {
      const blink = name.endsWith('_b'), b0 = blink ? name.slice(0, -2) : name, talk = b0.endsWith('_t');
      let x = EXPR[talk ? b0.slice(0, -2) : b0] || EXPR.set;
      if (talk) x = talkOf(x);
      const open = x.open || 0;
      t = faceTextures(this.def, this.yl, blink ? { ...x, lid: 0, open: x.open, strain: x.strain } : x);
      t.jaw = x.jaw ?? Math.max(0, open - 0.001) * 9;   // the jaw drops with the mouth
      this.cache.set(name, t);
      if (this.cache.size > this.cap) for (const [k, o] of this.cache) {
        if (k === 'base' || k === name || k === this.shown) continue;
        o.line.dispose(); o.mask.dispose(); this.cache.delete(k);
        if (this.cache.size <= this.cap) break;
      }
    }
    return t;
  }
  // paint the faces a scene will ask for (the face, mid-word, blinking) before it is shown
  ready(names) { for (const n of names) { this.textures(n); this.textures(n + '_t'); if (BLINKS.includes(n)) { this.textures(n + '_b'); this.textures(n + '_t_b'); } } }
  // paint a short list of faces (and their blinks) a step at a time: the faces a fight will ask of a man who is not Kael
  *warmSome(names, renderer) {
    for (const n of names.flatMap(n => BLINKS.includes(n) ? [n, n + '_b'] : [n])) { const t = this.textures(n); if (renderer) { renderer.initTexture(t.line); renderer.initTexture(t.mask); } yield n; }
  }
  // paint every face ahead of time, a step at a time (each is one canvas pair); `renderer` uploads them
  *warm(renderer) {
    for (const n of [...Object.keys(EXPR), ...BLINKS.map(b => b + '_b')].filter(n => !BEFORE_FACES.includes(n.replace(/_b$/, '')))) { const t = this.textures(n); if (renderer) { renderer.initTexture(t.line); renderer.initTexture(t.mask); } yield n; }
  }
  show(name) {
    if (name === this.shown) return;
    const t = this.textures(name); this.shown = name;
    this.u.uFaceLine.value = t.line; this.u.uFaceMask.value = t.mask; if (this.u.uJaw) this.u.uJaw.value = t.jaw || 0;
  }
  // want: the face this moment calls for. A face holds for at least a drawn frame or two before it changes.
  // talking: the mouth opens and closes on its own beat while a line is being said
  update(dt, want, talking = false) {
    this.held += dt; this.blinkT -= dt;
    if (want !== this.want && this.held > 0.08) { this.want = want; this.held = 0; }
    let n = this.want;
    if (talking) {
      this.flapT = (this.flapT ?? 0) - dt; const m = MOUTH();
      if (m !== null) { const o = m > (this.flap ? 0.2 : 0.34); if (o !== this.flap && this.flapT <= 0) { this.flap = o; this.flapT = 0.07; } }   /* on his words, a drawn shape at a time */
      else if (this.flapT <= 0) { this.flap = !this.flap; this.flapT = this.flap ? 0.1 + Math.random() * 0.12 : 0.07 + Math.random() * 0.1; }
      if (this.flap) n += '_t';
    } else this.flap = false;
    if (this.blinking > 0) { this.blinking -= dt; if (BLINKS.includes(this.want)) n += '_b'; }
    else if (this.blinkT <= 0) { this.blinkT = 2.2 + Math.random() * 3.6; if (BLINKS.includes(this.want)) { this.blinking = 0.11; n += '_b'; } }
    this.show(n);
    const g = GAZE[this.want] || [0, 0]; this.gaze[0] = g[0]; this.gaze[1] = g[1];
  }
}
