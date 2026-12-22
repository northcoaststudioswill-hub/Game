// ARCADIA: the one cabinet still worth a queue. BOING HOTEL: five beds, five guests, and a ball that can't stop bouncing.
// Left or right moves her one bed a bounce. Every landing stirs whoever's in that bed: once and they mutter, twice and
// they're awake, and an awake guest throws her out. Left alone, they drop off again. Room keys hang in the air and are worth
// extra; a DO NOT DISTURB sign means it; the Night Manager walks the corridor and mustn't be landed on. Each floor is a
// bit quicker. Three goes. 1,500 beats the Night Manager's own score, and he owes you his hat.
import { glyph } from './glyphs.js';
import { clamp } from './util.js';

const W = 256, H = 192, BX = [28, 78, 128, 178, 228], BY = 146, TOP = 62, WIN = 1500, AWAKE = 0.75; // how stirred a guest can be before landing on them again is one time too many
const PAL = { night: '#1a1440', wall: '#3a2a6a', wall2: '#443378', floor: '#7a3a4a', bed: '#fff3dc', frame: '#c8803a', ink: '#140e24', ball: '#35d6e8', gold: '#ffd23f', pink: '#ff4fa3' };
const GUEST = ['#c89a62', '#9a9aa4', '#e0743a', '#f0a8a0', '#6a9a8a'], QUILT = ['#e0504a', '#3f8fd4', '#5fae7b', '#8a5ac8', '#f07a3a'];

export class Arcade {
  constructor(game) {
    this.g = game; this.on = null; this.s = { best: 0, plays: 0, won: 0 };
    const el = this.el = document.createElement('div'); el.id = 'arcade'; el.innerHTML = `<div class="cab"><h3>BOING HOTEL</h3><canvas width="${W}" height="${H}"></canvas><small></small></div>`; document.body.appendChild(el); this.cv = el.querySelector('canvas'); this.x = this.cv.getContext('2d');
    this.cv.addEventListener('pointerdown', (e) => { e.preventDefault(); const o = this.on; if (!o) return; if (o.st !== 'play') return this.begin(); const r = this.cv.getBoundingClientRect(); this.steer(e.clientX < r.left + r.width / 2 ? -1 : 1); }); el.querySelector('small').addEventListener('pointerdown', (e) => { if (e.target.closest('button')) { e.preventDefault(); this.close(); } });
  }
  serialize() { return { ...this.s }; }
  load(s) { this.s = { best: s?.best || 0, plays: s?.plays || 0, won: s?.won || 0 }; }
  open() { const g = this.g; g.player.vel.set(0, 0, 0); g.player.locked = true; this.on = { st: 'title', t: 0 }; this.el.classList.add('on'); document.body.classList.add('arcading'); g.hud.prompt(null); this.how(); this.draw(); }
  close() { const g = this.g; if (!this.on) return; this.on = null; this.el.classList.remove('on'); document.body.classList.remove('arcading'); g.player.locked = false; g.save(); }
  how() { const d = this.g.input.device; if (d === this._d) return; this._d = d; this.el.querySelector('small').innerHTML = d === 'touch' ? 'Tap left or right of her to move <button>Leave</button>' : `${glyph('move')} one bed a bounce · ${glyph('jump')} start · ${glyph('grab')} leave`; }
  begin() { const o = this.on; Object.assign(o, { st: 'play', t: 0, u: 0, from: 2, to: 2, score: 0, lives: 3, floor: 1, bounces: 0, wake: [0, 0, 0, 0, 0], key: null, sign: null, boss: null, out: 0, pops: [], r: 7 + this.s.plays * 13 }); this.s.plays++; this.g.audio.ui(); }
  rnd() { const o = this.on; o.r = (o.r * 9301 + 49297) % 233280; return o.r / 233280; }
  get beat() { return Math.max(0.36, 0.7 - (this.on.floor - 1) * 0.045); }
  steer(d) { const o = this.on; if (o?.st === 'play' && o.out <= 0) o.to = clamp(o.from + d, 0, 4); }
  pop(x, y, s, c) { this.on.pops.push({ x, y, s, c, t: 0 }); }

  land() {
    const o = this.on, A = this.g.audio, b = o.to; o.from = b; o.to = b; o.bounces++; const bad = o.boss && Math.round(o.boss.x) === b ? 'MANAGER!' : o.wake[b] >= AWAKE ? 'GET OUT!' : null;
    if (bad) { o.lives--; o.out = 0.9; o.why = bad; o.wake[b] = 0.2; if (o.boss && bad === 'MANAGER!') o.boss.x = b < 2 ? 4 : 0; this.pop(BX[b], BY - 40, bad, PAL.pink); A.tone(300, 80, 0.4, 'sawtooth', 0.1); this.g.input.rumble(0.4, 0.5, 200); if (o.lives <= 0) this.over(); return; }
    const hush = o.sign?.b === b; o.wake[b] = Math.min(1, hush ? 1 : o.wake[b] + 0.5); if (hush) { o.sign = null; this.pop(BX[b], BY - 34, 'SHHH!', '#fff'); } const pts = 10 * o.floor; o.score += pts; A.tone(260 + b * 60, 520 + b * 60, 0.1, 'triangle', 0.1); if (o.wake[b] >= AWAKE) A.tone(140, 120, 0.12, 'square', 0.03);
    if (o.bounces % 14 === 0) { o.floor++; this.pop(W / 2, 92, `FLOOR ${o.floor}`, PAL.gold); A.trick(); A.tone(660, 990, 0.2, 'square', 0.04, 0.06); if (o.floor >= 3 && !o.boss) o.boss = { x: this.rnd() < 0.5 ? 0 : 4, d: 1, w: 2 }; }
    if (!o.key && this.rnd() < 0.42) { let k; do k = Math.floor(this.rnd() * 5); while (k === b); o.key = { b: k, t: 5.5 }; } if (!o.sign && o.floor > 1 && this.rnd() < 0.2) { let k; do k = Math.floor(this.rnd() * 5); while (k === b); o.sign = { b: k, t: 6 }; }
    if (o.boss && --o.boss.w <= 0) { o.boss.w = 2; if (o.boss.x <= 0) o.boss.d = 1; if (o.boss.x >= 4) o.boss.d = -1; o.boss.x += o.boss.d; }
  }
  over() {
    const o = this.on, g = this.g, best = o.score > this.s.best; o.st = 'over'; o.t = 0; o.best = best; if (best) this.s.best = o.score; g.audio.tone(392, 390, 0.2, 'square', 0.06); g.audio.tone(330, 328, 0.2, 'square', 0.06, 0.2); g.audio.tone(262, 260, 0.5, 'square', 0.06, 0.4);
    if (o.score >= WIN && !this.s.won) { this.s.won = 1; o.hat = true; g.wardrobe.give('hat', 'bellhop'); g.addBolts(50, g.player.pos.clone()); g.hud.toast('You beat the Night Manager! New hat, +50 bolts', 'good'); } g.save();
  }
  update(dt) {
    const o = this.on, g = this.g; if (!o) return; if (g.state !== 'play') return this.close(); const inp = g.input, m = inp.move; g.player.vel.set(0, 0, 0); g.player.locked = true; this.how(); o.t += dt;
    const lr = m.x < -0.5 ? -1 : m.x > 0.5 ? 1 : 0; let d = lr && (lr !== this._lr || o.u < 0.05) ? lr : 0; this._lr = lr; if (inp.take('form3', 0.1)) d = -1; if (inp.take('form2', 0.1)) d = 1; if (inp.take('grab', 0.12)) { g.audio.uiBack(); return this.close(); }
    if (o.st !== 'play') { if (o.t > 0.35 && inp.take('jump', 0.12)) this.begin(); } else {
      if (d) this.steer(d); if (o.out > 0) { o.out -= dt; o.u = 0; } else { o.u += dt / this.beat; if (o.key && o.u > 0.35 && o.u < 0.65 && Math.abs(this.bx() - BX[o.key.b]) < 16) { o.score += 50; this.pop(BX[o.key.b], TOP - 8, '+50', PAL.gold); o.key = null; g.audio.collect(4); } if (o.u >= 1) { o.u -= 1; this.land(); } }
      if (o.st === 'play') { for (let i = 0; i < 5; i++) o.wake[i] = Math.max(0, o.wake[i] - dt * 0.17); if (o.key && (o.key.t -= dt) <= 0) o.key = null; if (o.sign && (o.sign.t -= dt) <= 0) o.sign = null; }
    }
    for (const p of o.pops || []) p.t += dt; if (o.pops) o.pops = o.pops.filter((p) => p.t < 0.9); this.draw();
  }
  bx() { const o = this.on, k = clamp((o.u - 0.12) / 0.7, 0, 1); return BX[o.from] + (BX[o.to] - BX[o.from]) * k * k * (3 - 2 * k); }

  draw() {
    const x = this.x, o = this.on, t = o.t, R = (c, a, b, w, h) => { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), w, h); }, C = (c, a, b, r) => { x.fillStyle = c; x.beginPath(); x.arc(Math.round(a), Math.round(b), r, 0, 7); x.fill(); }, T = (s, a, b, c, z = 10, al = 'center') => { x.font = `900 ${z}px 'Arial Black', Impact, sans-serif`; x.textAlign = al; x.lineWidth = 3; x.strokeStyle = PAL.ink; x.lineJoin = 'round'; x.strokeText(s, a, b); x.fillStyle = c; x.fillText(s, a, b); };
    R(PAL.wall, 0, 0, W, H); for (let i = 0; i < 16; i += 2) R(PAL.wall2, i * 16, 0, 16, BY + 6); R(PAL.floor, 0, BY + 22, W, 40); R('#5a2a3a', 0, BY + 22, W, 3); for (let i = 0; i < 4; i++) { const wx = 53 + i * 50; R(PAL.ink, wx - 11, 74, 22, 30); R(PAL.night, wx - 9, 76, 18, 26); C('#fff', wx - 4 + (i * 5 % 9), 82 + (i * 7 % 12), 1); if (i === 2) C('#ffe9b0', wx, 86, 4); }
    const play = o.st === 'play' || o.st === 'over', wk = o.wake || [0, 0, 0, 0, 0];
    for (let i = 0; i < 5; i++) { const b = BX[i], w = wk[i], aw = w >= AWAKE, sq = play && o.st === 'play' && o.from === i && o.u < 0.12 ? 3 : 0, y = BY + sq; R(PAL.ink, b - 21, y - 1, 42, 21); R(PAL.frame, b - 20, y, 4, 20); R(PAL.frame, b + 16, y + 4, 4, 16); R(PAL.bed, b - 16, y + 4, 32, 9); R(QUILT[i], b - 5, y + 2, 21, 12); R('rgba(255,255,255,.25)', b - 5, y + 2, 21, 2);
      const hy = aw ? y - 5 : y + 1; C(PAL.ink, b - 10, hy, 7.6); C(GUEST[i], b - 10, hy, 6.4); C(GUEST[i], b - 15, hy - 5, 2.6); C(GUEST[i], b - 5, hy - 5, 2.6); if (aw) { C('#fff', b - 12, hy - 1, 2.2); C('#fff', b - 7, hy - 1, 2.2); C(PAL.ink, b - 12, hy - 1, 1); C(PAL.ink, b - 7, hy - 1, 1); R(PAL.ink, b - 12, hy + 3, 5, 2); T('!', b + 2, hy - 6 + Math.sin(t * 14), PAL.pink, 13); } else { R(PAL.ink, b - 14, hy, 3, 1); R(PAL.ink, b - 9, hy, 3, 1); if (w > 0.12) T('...', b - 4, hy - 9, '#fff', 8); else { const z = (t * 0.7 + i * 0.37) % 1; T('z', b - 3 + z * 7, hy - 7 - z * 10, 'rgba(255,255,255,.8)', 7 + z * 3); } }
      if (o.sign?.b === i) { R(PAL.ink, b - 13, y - 26, 26, 15); R('#e0404a', b - 12, y - 25, 24, 13); T('SHH', b, y - 15, '#fff', 8); } }
    if (o.boss && play) { const b = BX[clamp(Math.round(o.boss.x), 0, 4)], y = BY - 6 + Math.sin(t * 6); R(PAL.ink, b + 1, y - 12, 14, 22); R('#c8323c', b + 2, y - 5, 12, 14); C('#5a4a48', b + 8, y - 10, 6); R('#c8323c', b + 3, y - 20, 10, 6); R(PAL.gold, b + 3, y - 15, 10, 1); C('#fff', b + 6, y - 11, 1.8); C('#fff', b + 11, y - 11, 1.8); R(PAL.ink, b + 5, y - 7, 7, 1); C(PAL.gold, b - 1, y - 2, 3.4); }
    if (o.key && play) { const b = BX[o.key.b], y = TOP + Math.sin(t * 5) * 2; if (o.key.t > 1.4 || Math.floor(t * 9) % 2) { C(PAL.ink, b, y, 6); C(PAL.gold, b, y, 4.6); C(PAL.wall, b, y, 1.8); R(PAL.gold, b - 1, y + 4, 3, 10); R(PAL.gold, b + 2, y + 9, 3, 2); R(PAL.gold, b + 2, y + 12, 3, 2); } }
    if (o.st === 'play') { const u = o.u, up = o.out > 0 ? 0 : 4 * u * (1 - u), bx = o.out > 0 ? BX[o.from] + Math.sin(o.out * 20) * 5 : this.bx(), y = o.out > 0 ? BY - 14 - Math.sin((0.9 - o.out) / 0.9 * Math.PI) * 70 : BY - 7 - up * (BY - 7 - TOP), s = o.out <= 0 && u < 0.1 ? 0.75 : 1; x.save(); x.translate(Math.round(bx), Math.round(y)); x.scale(2 - s, s); C(PAL.ink, 0, 0, 9.5); C(PAL.ball, 0, 0, 8); R('#1a4a5a', -8, 1, 16, 2); C('#fff', -3, -2, 2.6); C('#fff', 4, -2, 2.6); C(PAL.ink, -3, -2, 1.2); C(PAL.ink, 4, -2, 1.2); x.restore(); }
    if (play) { R('rgba(20,14,36,.75)', 0, 0, W, 20); T(String(o.score).padStart(5, '0'), 8, 14, PAL.gold, 12, 'left'); T(`FLOOR ${o.floor}`, W / 2, 14, '#fff', 10); for (let i = 0; i < 3; i++) C(i < o.lives ? PAL.ball : '#4a3a6a', W - 14 - i * 13, 10, 4.5); }
    for (const p of o.pops || []) T(p.s, clamp(p.x, 34, W - 34), p.y - p.t * 16, p.c, 12);
    if (o.st === 'title') { R('rgba(20,14,36,.62)', 0, 0, W, H); T('BOING HOTEL', W / 2, 62, PAL.pink, 27); T("Don't wake the guests", W / 2, 84, '#fff', 11); T(`BEST ${this.s.best}`, W / 2, 112, PAL.gold, 12); T(this.s.won ? 'NIGHT MANAGER: BEATEN' : `NIGHT MANAGER ${WIN}`, W / 2, 128, PAL.ball, 10); if (Math.floor(t * 2) % 2 === 0) T('CHECK IN', W / 2, 160, '#fff', 14); }
    if (o.st === 'over') { R('rgba(20,14,36,.7)', 0, 34, W, 98); T('CHECKED OUT', W / 2, 62, PAL.pink, 22); T(String(o.score), W / 2, 90, PAL.gold, 24); T(o.hat ? "The Night Manager's hat is yours!" : o.best ? 'Best stay yet!' : `Best ${this.s.best}`, W / 2, 110, '#fff', 11); if (Math.floor(t * 2) % 2 === 0) T('AGAIN?', W / 2, 126, PAL.ball, 11); }
  }
}
