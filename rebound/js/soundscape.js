// SOUNDSCAPE: what a place sounds like when you stand still. The market murmurs; a busker plays a tune you can walk up
// to and away from; gulls over the pier; crickets after dark; a far horn when the el goes by; the bell on Mission Hill.
// Everything is made on the spot like the rest of the sound (js/audio.js), quietly, under the music.
const N = (n) => 440 * Math.pow(2, (n - 69) / 12);
// two bars each, eighth notes: a tune per busker, in time with the dancers (js/townsfolk.js: beat)
const TUNES = [[64, 0, 67, 69, 0, 67, 64, 62, 60, 0, 62, 64, 0, 62, 57, 0], [60, 64, 67, 0, 72, 0, 71, 67, 65, 69, 72, 0, 71, 67, 64, 0], [69, 0, 72, 71, 69, 0, 64, 0, 65, 67, 69, 0, 64, 0, 62, 60]], BASS = [45, 45, 41, 43];
export class Soundscape {
  constructor(game) { this.g = game; this.step = -1; this.next = 4; this.chirpT = 0; this.crowd = 0; }
  update(dt) {
    const g = this.g, A = g.audio; if (!A?.ctx) return; const on = g.state === 'play' && !g.cine?.on, kp = g.player.pos, t = g.entities.time, id = g.districts?.current.id;
    if (!A.loops.crowd && A._noiseLoop) A.loops.crowd = A._noiseLoop('bandpass', 420, 1.4);
    // the murmur: how many people are near
    this.poll = (this.poll || 0) - dt; if (this.poll <= 0) { this.poll = 0.4; let k = 0; this.busker = null; let bd = 21; g.townsfolk.people.forEach((p, i) => { if (p.hid) return; const d = Math.hypot(p.x - kp.x, p.z - kp.z); if (d < 15) k += 1 - d / 15; if (p.act === 'busk' && d < bd) { bd = d; this.busker = p; this.bd = d; this.tune = i % TUNES.length; } }); this.crowd = on ? Math.min(1, k / 7) : 0; A.setLoop('crowd', this.crowd * 0.022, 380 + Math.sin(t * 0.7) * 90); }
    if (!on) return;
    // the busker: an eighth note every 0.263 s, louder as you come closer
    const s = Math.floor(t / 0.2632); if (s !== this.step) { this.step = s; if (this.busker && !(this.busker.cheer > 0)) { const v = Math.max(0, 1 - this.bd / 21) ** 1.5 * 0.085, q = s % 16, bar = Math.floor(s / 8) % 4, n = TUNES[this.tune][q]; if (v > 0.002) { if (n) { A.tone(N(n), N(n) * 0.998, 0.42, 'triangle', v); A.tone(N(n) * 2, N(n) * 2, 0.16, 'sine', v * 0.35); } if (q % 4 === 0) { A.tone(N(BASS[bar] + 12), N(BASS[bar] + 12), 0.5, 'triangle', v * 0.7); } if (q % 4 === 2) A.noise(0.03, 2600, v * 0.5, 'highpass'); } } }
    // the mall's own music, the sort nobody admits to liking: slower, softer, only indoors, and only once it's open
    const h = Math.floor(t / 0.36); if (g.player.indoor && g.mall?.count && !this.busker && h !== this.mh) { this.mh = h; const q = h % 32, M = [67, 0, 71, 0, 74, 0, 71, 72, 69, 0, 0, 0, 67, 0, 64, 0, 65, 0, 69, 0, 72, 0, 69, 71, 67, 0, 0, 0, 0, 0, 0, 0], R = [48, 45, 41, 43], v = 0.008 + g.mall.count * 0.0012; if (M[q]) { A.tone(N(M[q]), N(M[q]) * 0.999, 0.6, 'sine', v * 1.5); A.tone(N(M[q] + 12), N(M[q] + 12), 0.25, 'triangle', v * 0.3); } if (q % 8 === 0) A.tone(N(R[q / 8]), N(R[q / 8]), 1.6, 'triangle', v); if (q % 8 === 4) for (const i of [16, 19, 23]) A.tone(N(R[(q - 4) / 8] + i), N(R[(q - 4) / 8] + i), 0.9, 'sine', v * 0.45); if (q % 2) A.noise(0.03, 5200, v * 0.35, 'highpass'); }
    const night = (g.tod?.k ?? 0) > 0.6; this.chirpT -= dt; if (night && id !== 'pier' && this.chirpT <= 0) { this.chirpT = 0.9 + Math.random() * 2.2; for (let i = 0; i < 3; i++) A.tone(4300, 4200, 0.03, 'sine', 0.011, i * 0.055); }
    this.next -= dt; if (this.next <= 0) { this.next = 7 + Math.random() * 13; if (id === 'pier') { const b = 900 + Math.random() * 200; for (let i = 0; i < 2 + Math.random() * 3; i++) { A.tone(b * 1.15, b * 0.8, 0.22, 'sawtooth', 0.014, i * 0.27); A.tone(b * 1.7, b * 1.2, 0.2, 'sine', 0.012, i * 0.27); } } else if (id === 'hill') { for (const [m, k] of [[1, 0.05], [2.01, 0.022], [2.99, 0.012]]) A.tone(294 * m, 292 * m, 2.6, 'sine', k); this.next += 14; } else if (id === 'canyon') A.noise(1.8, 520, 0.03, 'bandpass', 0, 3); else if (id === 'yard') { A.tone(311, 309, 1.1, 'square', 0.009); A.tone(370, 368, 1.1, 'square', 0.009); } else if (g.skylife?.rumble > 0.15) { A.tone(277, 276, 0.8, 'square', 0.010); A.tone(349, 348, 0.8, 'square', 0.010); } }
  }
}
