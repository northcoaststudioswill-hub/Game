// Kael's voice: his spoken lines, recorded (ElevenLabs, from the canon words in voice/kael-lines.md, K01-K64 in order).
// Each line he says aloud plays its clip, matched by its exact words; anything else stays silent text. The files sit
// beside the page in voice/kael/, so the game still runs (silently) without them. The volume follows the sound setting.
import { Audio } from './audio.js';
const LINES = [
  ["One has not eaten it.", 1.49],
  ["And the ones who do not walk out of the Pairing?", 2.30],
  ["You do not know how to make one.", 1.70],
  ["One was taught by somebody better.", 1.88],
  ["One was cold once.", 1.33],
  ["One was taught by a careful man.", 2.09],
  ["Then watch the gauge. It will drop to two and hold.", 3.27],
  ["Somebody has to care whether it does.", 2.06],
  ["One saw nothing. Neither did you.", 2.32],
  ["Corin Ashby.", 1.15],
  ["Merrow.", 0.73],
  ["Oswin Hale.", 1.12],
  ["It is always only arithmetic.", 2.22],
  ["One added a line.", 1.36],
  ["Which do you wish you had learned first?", 1.91],
  ["It is the same cloth that hangs over Ashgate Square. I have knelt under it with everyone I knew.", 5.75],
  ["One wheel. Whoever shut it would have the island by morning. On Tier Six any child could do it. Up here they would send for somebody.", 8.28],
  ["Violet was eleventh on day three, and fourth three nights ago. It is the shift rota. They have put Houses where we have hands.", 7.81],
  ["Somebody up here does the rounds. Somebody up here knows what a seal is.", 4.28],
  ["Voss had been selling them our positions. An Assayer is paid to find for a House. He was paid by two.", 6.35],
  ["Nine floors under this grass somebody is turning a wheel so that an Assayer need not touch the ground.", 5.46],
  ["A result must be earned. One winter cloak, packed for four hundred and eighty.", 4.91],
  ["It is our air. They have been flying on our air.", 3.63],
  ["One learns it by being under it.", 1.88],
  ["No.", 0.63],
  ["One had a good teacher.", 1.28],
  ["Get up.", 0.68],
  ["One is told so.", 1.18],
  ["Eleven hundred people.", 1.72],
  ["One has not seen the order.", 1.52],
  ["One bids you good evening.", 1.44],
  ["What has one heard?", 1.07],
  ["Ta, Sable.", 1.10],
  ["One will take the sorrel.", 1.23],
  ["I'll find out.", 0.86],
  ["One will take what there is.", 1.38],
  ["Go down tonight, Sable. Take the stair.", 2.17],
  ["East manifold. A seat is lifting.", 2.09],
  ["One reads the board, Engineer.", 1.62],
  ["Ta.", 0.55],
  ["There was another man on this length.", 1.75],
  ["Who told you to kneel?", 1.31],
  ["It's not the seat. Back it a quarter, let it settle, then close.", 3.87],
  ["A careful woman.", 1.31],
  ["It's a sun.", 1.33],
  ["Seren Holloway. I can't give you the sky. But I can give you a perfectly balanced pressure seal.", 6.27],
  ["Tav. Don't look. Look at me. Look at my boots.", 4.05],
  ["She told me to breathe.", 1.57],
  ["So every breath I take now is hers.", 2.66],
  ["And every breath THEY take is mine.", 3.11],
  ["Ilse said a year.", 1.28],
  ["Aye.", 0.55],
  ["A seat knife. Every valve hand is issued one. A hooked blade the length of your palm, for cutting a seized seat out of a valve body.", 7.47],
  ["Not morning yet, Tav. Sleep. That's an order from your favorite person.", 4.88],
  ["Then we get the clinic more air.", 1.67],
  ["Not every meter. Bank Seven has a line nobody's allowed to touch. Authority seal. Fat as my arm.", 6.97],
  ["I read its gauge once. That one pipe carries more air than all of Tier 6 put together. Every night. Going somewhere.", 8.31],
  ["So we bleed it slow. A sliver, into the clinic line. And we balance the bank again before the morning audit. Nobody sees a thing.", 8.49],
  ["Then somebody had better learn the language.", 2.14],
  ["Relay, east wall. Then the bank.", 2.22],
  ["And if he sees both of us?", 1.44],
  ["Listen.", 0.81],
  ["Then I plan to be insufferable for a very long time.", 3.58],
  ["Every night. Balanced by dawn. On my breath.", 3.92],
];
const BY = new Map(LINES.map(([t, d], i) => [t, { id: 'K' + String(i + 1).padStart(2, '0'), d }]));
let el = null, cur = null, duckT = 0;
export const Voice = {
  // how long his recording of this line runs, or 0 if it has none (for holding the line up long enough)
  len(who, text) { return who === 'Kael' && BY.get(text)?.d || 0; },
  play(who, text) {
    const v = who === 'Kael' && BY.get(text); if (!v) return 0;
    if (!Audio.on || !(Audio.vol > 0)) return v.d;
    this.stop();
    try {
      el = new window.Audio('voice/kael/' + v.id + '.mp3'); el.volume = Math.min(1, Audio.vol * 1.1); cur = text;
      el.play().catch(() => {});
      // the music steps back while he speaks
      if (Audio.mus && Audio.ctx) { const g = Audio.mus.gain, t = Audio.ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(0.38, t, 0.08); g.setTargetAtTime(0.85, t + v.d, 0.35); duckT = t + v.d; }
    } catch { el = null; }
    return v.d;
  },
  // a line skipped, or the scene left: stop him mid-word, and give the music back
  stop() {
    if (el) { try { el.pause(); } catch {} el = null; cur = null; }
    if (Audio.mus && Audio.ctx && Audio.ctx.currentTime < duckT) { const g = Audio.mus.gain, t = Audio.ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(0.85, t, 0.2); duckT = 0; }
  },
  get speaking() { return cur; },
  // warm the cache for a scene's lines so the first word is not late
  preload(texts) { for (const t of texts) { const v = BY.get(t); if (v) { const a = new window.Audio(); a.preload = 'auto'; a.src = 'voice/kael/' + v.id + '.mp3'; } } },
};
