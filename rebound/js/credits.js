// CREDITS, twice: the fake ones (sign Gilt's contract and find out), and the real ones, which roll over a flight
// through every district the morning after. Hold jump (or tap Skip) to end them early.
import THREE from './three.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const el = (id, html) => { let e = document.getElementById(id); if (!e) { e = document.createElement('div'); e.id = id; document.body.appendChild(e); } e.innerHTML = html; return e; };

export function fakeEnding(g, done) {
  const e = el('fakeEnd', '<div><p>And so Kip signed.</p><p>He skated for Gilt Holdings forever.</p><p>In a straight line.</p><h1>THE END</h1><small>Starring KIP as Property &nbsp;·&nbsp; MOXIE as Property &nbsp;·&nbsp; Mister Gilt as Himself</small></div>');
  requestAnimationFrame(() => e.classList.add('on')); g.audio.playTrack('gilded');
  const chomp = (t) => { g.audio.noise(0.1, 900, 0.4, 'bandpass', t, 2); g.audio.tone(300, 140, 0.1, 'square', 0.1, t); };
  g.credits = { t: 0, tick(dt) { this.t += dt; if (this.t > 7.2 && !this.c) { this.c = 1; e.classList.add('chew'); for (let i = 0; i < 6; i++) chomp(i * 0.22); } if (this.t > 8.9) { g.credits = null; e.classList.remove('on', 'chew'); done(); } } };
}

// one shot in each district: where the camera glides from and to, and what it watches
const TOUR = [
  [V3(40, 20, 60), V3(0, 3, 0), V3(-6, 9, 34), V3(0, 3, 0)], [V3(972, 6, 152), V3(1060, 3, 122), V3(1012, 9, 158), V3(1090, 4, 128)], [V3(1772, 16, -96), V3(1840, 2, -140), V3(1800, 9, -112), V3(1850, 2, -160)], [V3(-972, 12, -96), V3(-1050, -6, -140), V3(-1000, 7, -108), V3(-1070, -10, -130)],
  [V3(-1782, 12, 152), V3(-1850, 2, 112), V3(-1808, 7, 146), V3(-1870, 2, 110)], [V3(-2566, 16, 130), V3(-2680, 2, 60), V3(-2600, 9, 120), V3(-2700, 2, 60)], [V3(3222, 10, 52), V3(3196, 2, -20), V3(3212, 7, 30), V3(3198, 8, -60)], [V3(26, 5, 26), V3(0, 3, 2), V3(16, 3, 18), V3(4, 1.4, 12)],
];
const SHOT = 8.5;
const ROLL = [
  ['h', 'KIP & MOXIE'], ['h2', 'CONCRETE KINGDOM'], ['gap'],
  ['h3', 'The Skaters'], ['Kip', 'everybody\'s kid'], ['Moxie', 'one spark, slightly used'], ['gap'],
  ['h3', 'The Shift'], ['Nana Rivet', 'furnace keeper, 31 years'], ['Moe Grubbins', '2,109 doorbells'], ['Chip', 'nine floors, one ramp'], ['Glint', 'found it first'], ['Pinch', 'harbour master (crab)'], ['Coo-Coo Cal', 'four hundred pigeons'], ['Puddle', 'still waiting for the water'], ['Shelly', 'the last arcade ticket'], ['Flicker', 'LUX Lightworks'], ['Grout', 'poured it himself'], ['gap'],
  ['h3', 'The Rivals'], ['Dot · Vex · Penny', ''], ['Gully · Bramble · Fig', ''], ['Marquee', 'held the rope. Is sorry'], ['gap'],
  ['h3', 'Also'], ['Clanky', 'as himself, at last'], ['The Bulwark', 'did his own stunts'], ['The Clank gang', 'never did get paid'], ['Grimlamp', 'recycled'], ['Mister Aurelius Gilt', 'appears courtesy of nobody'], ['gap'],
  ['h3', 'In memory of the night shift'], ['Scrap City Ironworks, No. 9', 'four hundred and six hoodies'], ['gap'],
  ['p', 'Built with three.js. Every texture, sound and song in this version is made by code while you play.'], ['gap'],
  ['note', 'Kip\'s notebook'], ['s', '1. Find a board that doesn\'t fall apart.'], ['s', '2. Skate every spot in Scrap City.'], ['s', '3. Win the Concrete Crown.'], ['s', '4. Find out whose hoodie this was.'], ['w', '5. Keep skating.'], ['gap'], ['gap'],
  ['h2', 'If it\'s broke, it\'s ours.'], ['p', 'Thank you for playing.'],
];
export function rollCredits(g, done) {
  const row = ([k, v]) => k === 'gap' ? '<br><br>' : k === 'h' ? `<h1>${v}</h1>` : k === 'h2' ? `<h2>${v}</h2>` : k === 'h3' ? `<h3>${v}</h3>` : k === 'p' ? `<p class="t">${v}</p>` : k === 'note' ? `<p class="nt">${v}</p>` : k === 's' ? `<p class="n"><s>${v}</s></p>` : k === 'w' ? `<p class="n new">${v}</p>` : `<p class="c"><b>${k}</b>${v ? `<span>${v}</span>` : ''}</p>`;
  const s = g.stats?.() || null, e = el('credits', `<div class="roll">${ROLL.map(row).join('')}${s ? `<p class="t">${s}</p>` : ''}</div><button>Skip</button>`), r = e.querySelector('.roll'); e.classList.add('on'); document.body.classList.add('rolling'); g.audio.playTrack('credits');
  const T = SHOT * TOUR.length, C = g.camera; let over = false;
  const end = () => { if (over) return; over = true; document.body.classList.add('fading'); setTimeout(() => { g.credits = null; e.classList.remove('on'); document.body.classList.remove('rolling'); done(); setTimeout(() => document.body.classList.remove('fading'), 80); }, g.act3._qa ? 0 : 340); };
  e.querySelector('button').onclick = end;
  g.credits = { t: 0, hold: 0, end, T, tick(dt) {
    this.t += dt; this.hold = g.input.held.jump || g.input.held.pause ? this.hold + dt : 0; e.classList.toggle('holding', this.hold > 0.1); if (this.hold > 1.2 || this.t > T) { end(); return; }
    const i = Math.min(TOUR.length - 1, Math.floor(this.t / SHOT)), k = (this.t - i * SHOT) / SHOT, [p0, l0, p1, l1] = TOUR[i], kk = k * k * (3 - 2 * k); C.position.copy(p0).lerp(p1, kk); C.lookAt(this._l ||= V3(0, 0, 0)); this._l.copy(l0).lerp(l1, kk); C.lookAt(this._l);
    e.style.setProperty('--cut', Math.max(0, 1 - Math.min(k, 1 - k) * SHOT / 0.35).toFixed(2)); g.followSun(this._l);
    const H = innerHeight, L = r.offsetHeight; r.style.transform = `translateY(${H - (H * 0.62 + L) * Math.min(1, this.t / (T - 5))}px)`;
  } };
}
