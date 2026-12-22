/**
 * Facial state: brows (raise, inner-end tilt, furrow), lid openness (0 closed .. 1 wide), jaw (0..1)
 * and mouth shapes (0..1). Expressions are named presets; the animator blends between them and
 * faceanim.js layers blinks, speech, gaze and each person's own resting face on top.
 * `pupil` opens the iris aperture (0.4 = rest).
 */
const E = (o) => ({ browRaise: 0, browTilt: 0, furrow: 0, lidU: 0.7, lidD: 0.2, squint: 0, jaw: 0, smile: 0, frown: 0, pucker: 0, wide: 0, sneer: 0, lipUp: 0, pupil: 0.4, ...o });
export const EXPRESSIONS = {
  neutral:  E({ smile: 0.12 }),
  content:  E({ browRaise: 0.15, browTilt: 0.08, lidU: 0.68, lidD: 0.4, squint: 0.35, smile: 0.62, pupil: 0.5 }),
  joy:      E({ browRaise: 0.6, browTilt: 0.1, lidU: 0.62, lidD: 0.72, squint: 1, jaw: 0.42, smile: 1.15, wide: 0.25, lipUp: 0.6, pupil: 0.6 }),
  tender:   E({ browRaise: 0.2, browTilt: 0.55, lidU: 0.6, lidD: 0.36, squint: 0.3, smile: 0.5, pupil: 0.85 }),
  hope:     E({ browRaise: 0.55, browTilt: 0.5, lidU: 0.86, lidD: 0.2, smile: 0.4, jaw: 0.06, pupil: 0.7 }),
  sorrow:   E({ browRaise: 0.1, browTilt: 1, furrow: 0.35, lidU: 0.5, lidD: 0.3, frown: 0.9, pucker: 0.05, pupil: 0.5 }),
  grief:    E({ browRaise: 0.15, browTilt: 1.35, furrow: 0.8, lidU: 0.3, lidD: 0.62, squint: 0.7, jaw: 0.24, frown: 1.15, wide: 0.55, lipUp: 0.2, pupil: 0.45 }),
  anger:    E({ browRaise: -0.75, browTilt: -1.15, furrow: 1, lidU: 0.72, lidD: 0.5, squint: 0.35, jaw: 0.12, frown: 0.75, wide: 0.3, sneer: 0.55, lipUp: 0.45, pupil: 0.1 }),
  fear:     E({ browRaise: 1, browTilt: 0.95, furrow: 0.45, lidU: 1, lidD: 0.02, jaw: 0.34, frown: 0.45, wide: 0.9, pupil: 0.0 }),
  surprise: E({ browRaise: 1.25, browTilt: 0.1, lidU: 1, lidD: 0, jaw: 0.55, pucker: 0.5, pupil: 0.75 }),
  thinking: E({ browRaise: 0.2, browTilt: -0.35, furrow: 0.5, lidU: 0.6, lidD: 0.35, frown: 0.12, pucker: 0.45, sneer: 0.15 }),
  disdain:  E({ browRaise: 0.45, browTilt: -0.3, lidU: 0.45, lidD: 0.32, smile: 0.1, frown: 0.35, sneer: 0.9, pupil: 0.25 }),
  weary:    E({ browRaise: 0.05, browTilt: 0.6, lidU: 0.4, lidD: 0.24, jaw: 0.03, frown: 0.4, pupil: 0.45 }),
  asleep:   E({ browTilt: 0.2, lidU: 0, lidD: 0.45, jaw: 0.03, smile: 0.08 }),
  pain:     E({ browRaise: -0.15, browTilt: 1, furrow: 1, lidU: 0.2, lidD: 0.72, squint: 1, jaw: 0.24, frown: 0.7, wide: 1, sneer: 0.4, lipUp: 0.7, pupil: 0.15 }),
};
export const FACE_KEYS = Object.keys(EXPRESSIONS.neutral);
