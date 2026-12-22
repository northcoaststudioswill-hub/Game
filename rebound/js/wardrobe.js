// WARDROBE: what bolts buy. Hats, shoes, paint for Moxie, trails for the board, and tapes that change the whole
// picture. All for looks, never for stats. Sold in the Galleria's shops (js/mall.js), kept in the save, and changed any time under
// Pause → Style & Records. Browsing in a shop tries each thing on straight away; leaving without buying puts it back.
import THREE from './three.js';
import { toon, outline } from './materials.js';
import { kit } from './folkparts.js';
import { glyph } from './glyphs.js';

const PI = Math.PI, box = (x, y, z) => new THREE.BoxGeometry(x, y, z), cyl = (a, b, h, n = 14, o = false) => new THREE.CylinderGeometry(a, b, h, n, 1, o), sph = (r, a = 14, b = 9) => new THREE.SphereGeometry(r, a, b), dome = (r, k = 0.5) => new THREE.SphereGeometry(r, 18, 8, 0, PI * 2, 0, PI * k), tor = (R, r, n = 18, a = PI * 2) => new THREE.TorusGeometry(R, r, 7, n, a), cone = (r, h, n = 12) => new THREE.ConeGeometry(r, h, n);
// hats: parts in head space with the crown of his head at y = 0
const HATS = {
  cap: () => [[dome(0.235).scale(1.05, 0.82, 1.05), 0x3f8fd4], [cyl(0.17, 0.17, 0.024, 16).scale(1, 1, 1.2).rotateX(0.16).translate(0, 0.02, 0.25), 0xfff3dc], [sph(0.026).translate(0, 0.195, 0), 0xfff3dc]],
  beanie: () => [[dome(0.24).scale(1.05, 1.0, 1.05), 0xe0504a], [tor(0.243, 0.042).rotateX(PI / 2).translate(0, 0.02, 0), 0xfff3dc], [sph(0.07).translate(0, 0.27, 0), 0xfff3dc]],
  bucket: () => [[cyl(0.19, 0.235, 0.17, 18), 0x5fae7b], [cyl(0.24, 0.37, 0.09, 20, true).translate(0, -0.075, 0), 0x4f9a6a], [cyl(0.232, 0.238, 0.035, 18, true).translate(0, -0.045, 0), 0xfff3dc]].map(([g, c]) => [g.translate(0, 0.09, 0), c]),
  cone: () => [[cyl(0.03, 0.19, 0.46, 14).translate(0, 0.23, 0), 0xff7a1a], [cyl(0.085, 0.127, 0.12, 14).translate(0, 0.25, 0), 0xfffaf0], [box(0.44, 0.035, 0.44).translate(0, 0.01, 0), 0xe0601a]],
  prop: () => [...[0, 1, 2, 3, 4, 5].map((i) => [new THREE.SphereGeometry(0.236, 4, 7, i * PI / 3, PI / 3 + 0.01, 0, PI / 2).scale(1.05, 0.85, 1.05), [0xe0504a, 0xffd23f, 0x3f8fd4, 0x5fae7b, 0xff8ac0, 0xf07a3a][i]]), [cyl(0.012, 0.012, 0.1, 6).translate(0, 0.24, 0), 0xc8ccd8]],
  pot: () => [[cyl(0.24, 0.225, 0.2, 18).translate(0, 0.09, 0), 0xb8bcc8], [tor(0.24, 0.018).rotateX(PI / 2).translate(0, -0.01, 0), 0xdfe3ea], [cyl(0.225, 0.225, 0.02, 18).translate(0, 0.19, 0), 0xa0a4b0], [box(0.34, 0.035, 0.06).translate(0.38, 0.05, 0), 0x2a2430]],
  phones: () => [[tor(0.262, 0.026, 18, PI).translate(0, -0.12, 0), 0x2a2430], ...[-1, 1].flatMap((s) => [[cyl(0.095, 0.095, 0.07, 16).rotateZ(PI / 2).translate(0.285 * s, -0.12, 0.02), 0xff4fa3], [cyl(0.055, 0.055, 0.075, 14).rotateZ(PI / 2).translate(0.292 * s, -0.12, 0.02), 0xfff3dc]])],
  pigeon: () => [[sph(0.12).scale(0.95, 0.9, 1.35).translate(0, 0.1, 0), 0x8a92a6], [sph(0.066).translate(0, 0.225, 0.115), 0x6a7690], [sph(0.05).scale(1.1, 0.6, 1).translate(0, 0.17, 0.115), 0x4fa08a], [cone(0.018, 0.05, 6).rotateX(PI / 2).translate(0, 0.222, 0.195), 0xe8b05a], ...[-1, 1].flatMap((s) => [[sph(0.012).translate(0.045 * s, 0.24, 0.155), 0xff7a2f], [sph(0.1).scale(0.35, 0.65, 1.25).translate(0.1 * s, 0.11, -0.03), 0x6a7288]]), [box(0.1, 0.02, 0.16).rotateX(-0.25).translate(0, 0.1, -0.22), 0x4a5264]],
  bellhop: () => [[cyl(0.17, 0.18, 0.17, 18).translate(0, 0.09, 0), 0xc8323c], [cyl(0.174, 0.182, 0.035, 18, true).translate(0, 0.03, 0), 0xffd23f], [cyl(0.172, 0.172, 0.02, 18).translate(0, 0.178, 0), 0xa82832], [sph(0.02).translate(0, 0.195, 0), 0xffd23f], [tor(0.2, 0.008, 14, PI).rotateZ(PI).translate(0, 0.0, 0.03), 0x2a2430]],
  fanears: () => [[tor(0.262, 0.022, 18, PI).translate(0, -0.12, 0), 0x2a2430], ...[-1, 1].flatMap((s) => [[sph(0.075).scale(1, 3.2, 0.5).rotateZ(-0.12 * s).translate(0.1 * s, 0.34, 0.05), 0x7a5ab0], [sph(0.045).scale(1, 3.6, 0.35).rotateZ(-0.12 * s).translate(0.1 * s, 0.34, 0.082), 0xff7a96]])],
  shift: () => [[sph(0.275).scale(1, 0.72, 1).translate(0, 0.02, 0), 0xff8a2f], [cyl(0.36, 0.36, 0.028, 20).translate(0, 0.0, 0.03), 0xff8a2f], [cyl(0.03, 0.03, 0.46, 8).rotateX(PI / 2).translate(0, 0.21, 0), 0xffb060], [cyl(0.075, 0.075, 0.07, 14).rotateX(PI / 2).translate(0, 0.1, 0.27), 0xc8ccd8], [cyl(0.058, 0.058, 0.02, 14).rotateX(PI / 2).translate(0, 0.1, 0.312), 0xfff0b0]],
  guard: () => [[cyl(0.265, 0.21, 0.1, 18).translate(0, 0.11, 0), 0x2f4a7a], [cyl(0.212, 0.222, 0.07, 18).translate(0, 0.03, 0), 0x1c2a4a], [cyl(0.17, 0.17, 0.02, 14).scale(1, 1, 0.9).rotateX(0.3).translate(0, 0.0, 0.2), 0x14161f], [cyl(0.05, 0.05, 0.015, 6).rotateX(PI / 2).translate(0, 0.1, 0.245), 0xffd23f]],
};
const cv = (f) => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; f(c.getContext('2d'), 256, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t; };
const fill = (x, c) => { x.fillStyle = c; x.fillRect(0, 0, 256, 128); }, dot = (x, a, b, r, c) => { x.fillStyle = c; for (const o of [-256, 0, 256]) { x.beginPath(); x.arc(a + o, b, r, 0, 7); x.fill(); } };
const PAINT = {
  gum: (x) => { fill(x, '#ff7ab8'); for (let i = 0; i < 26; i++) dot(x, (i * 53) % 256, 14 + (i * 37) % 100, 5 + i % 4, i % 2 ? '#ffd0e4' : '#ff4fa3'); }, eight: (x) => { fill(x, '#1c1a22'); for (const a of [64, 192]) { dot(x, a, 64, 30, '#fffaf0'); x.fillStyle = '#1c1a22'; x.font = '900 46px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('8', a, 67); } },
  melon: (x) => { fill(x, '#7ac85a'); x.strokeStyle = '#2f7a3a'; x.lineWidth = 13; for (let i = 0; i < 8; i++) { x.beginPath(); for (let y = -4; y <= 132; y += 8) x.lineTo(i * 32 + 16 + Math.sin(y / 9 + i) * 5, y); x.stroke(); } }, hoop: (x) => { fill(x, '#e8803a'); x.strokeStyle = '#2a1a1a'; x.lineWidth = 6; for (const a of [0, 64, 128, 192, 256]) { x.beginPath(); x.moveTo(a, 0); x.lineTo(a, 128); x.stroke(); } x.beginPath(); x.moveTo(0, 64); x.lineTo(256, 64); x.stroke(); },
  globe: (x) => { fill(x, '#3f8fd4'); for (const [a, b, r] of [[40, 44, 20], [58, 62, 16], [66, 90, 14], [130, 36, 26], [158, 46, 24], [140, 74, 15], [200, 90, 16], [222, 40, 18], [12, 100, 12]]) dot(x, a, b, r, '#5fae5b'); x.fillStyle = '#fffaf0'; x.fillRect(0, 0, 256, 11); x.fillRect(0, 117, 256, 11); }, disco: (x) => { fill(x, '#6a7288'); for (let a = 0; a < 256; a += 16) for (let b = 0; b < 128; b += 12) { const k = (a * 7 + b * 13) % 5; x.fillStyle = ['#e8f0ff', '#b8c4dc', '#ff9ad0', '#9af0ff', '#fff6c8'][k]; x.fillRect(a + 1, b + 1, 14, 10); } },
  tabby: (x) => { fill(x, '#f0a04a'); x.fillStyle = '#b8602a'; for (let i = 0; i < 12; i++) for (const s of [0, 1]) { x.beginPath(); x.moveTo(i * 22, s ? 128 : 0); x.lineTo(i * 22 + 13, s ? 128 : 0); x.lineTo(i * 22 + 6, s ? 78 - (i % 3) * 8 : 50 + (i % 3) * 8); x.fill(); } dot(x, 64, 74, 22, '#fff0d8'); dot(x, 192, 74, 22, '#fff0d8'); }, legend: (x) => { fill(x, '#f0b030'); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#ffd86a' : '#f29d2a'; x.fillRect(i * 32, 0, 32, 128); } for (const a of [32, 96, 160, 224]) { x.fillStyle = '#fffaf0'; x.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 9 : 21, q = k * Math.PI / 5 - Math.PI / 2; x.lineTo(a + Math.cos(q) * r, 64 + Math.sin(q) * r); } x.fill(); } }, space: (x) => { fill(x, '#1a1440'); for (const [a, b, r, c] of [[60, 50, 44, 'rgba(160,70,220,.5)'], [170, 80, 50, 'rgba(60,130,240,.5)'], [230, 30, 30, 'rgba(255,90,160,.45)']]) dot(x, a, b, r, c); for (let i = 0; i < 90; i++) dot(x, (i * 97) % 256, (i * 61) % 128, i % 9 ? 0.9 : 2.2, '#fff'); },
};
const css = (h) => '#' + h.toString(16).padStart(6, '0');
// [id, name, price, a line about it, colours for its swatch]; price 0: can't be bought, only won
export const ITEMS = {
  hat: [['cap', 'Ball Cap', 40, 'Goes with everything. Goes on everyone.', '#3f8fd4'], ['beanie', 'Bobble Hat', 50, 'Warm ears. Well, the bit between them.', '#e0504a'], ['bucket', 'Bucket Hat', 60, 'Not a bucket. We checked.', '#5fae7b'], ['phones', 'Headphones', 80, 'Not plugged into anything.', '#ff4fa3'], ['cone', 'Traffic Cone', 90, 'Found it like this, honest.', '#ff7a1a'], ['pot', 'Soup Pot', 110, 'Protective. Smells of soup.', '#b8bcc8'], ['prop', 'Propeller Cap', 140, 'It spins. That is all it does. It is enough.', 'conic-gradient(#e0504a,#ffd23f,#3f8fd4,#5fae7b,#e0504a)'], ['pigeon', 'A Pigeon', 200, 'She just sits there. We think she likes you.', '#8a92a6'], ['bellhop', 'Night Manager', 0, 'Won at Arcadia: 1,500 on Boing Hotel.', '#c8323c'], ['guard', "Penny's Spare", 0, 'For whoever brought the whole mall back.', '#2f4a7a'], ['shift', 'Night Shift Hat', 0, 'For the best noise in nine years. The lamp works.', '#ff8a2f'], ['fanears', 'Fan-Made Ears', 0, 'Ears for a boy with ears. From the fan club. It was a sofa.', '#6b4b9f']],
  shoe: [['banana', 'Bananas', 40, 'Ironically, very grippy.', '#ffd23f', 0xffd23f], ['midnight', 'Midnights', 40, 'Hides the scuffs. All of them.', '#2a2a3a', 0x2a2a3a], ['mint', 'Mints', 50, 'Fresh. Stays fresh for a day.', '#7ae0c0', 0x7ae0c0], ['grape', 'Grapes', 50, 'He matches himself now.', '#8a5ac8', 0x8a5ac8], ['odd', 'Odd Pair', 80, 'One of each. Half price would be fair. It is not half price.', 'linear-gradient(90deg,#35d6e8 50%,#ff4fa3 50%)', 0x35d6e8, 0xff4fa3], ['gold', 'Good As Gold', 220, 'Not Gilt gold. Your gold.', '#e8b030', 0xe8b030], ['locals', 'Locals Only', 0, 'You have to be from here. You are from here.', '#fff3dc', 0xfff3dc, 0x35d6e8]],
  moxie: [['gum', 'Bubblegum', 60, 'She picked it herself. She would not stop picking it.', '#ff7ab8'], ['hoop', 'Court Special', 60, 'Regulation size. Irregular attitude.', '#e8803a'], ['melon', 'Watermelon', 70, 'Please stop trying to cut her open.', '#7ac85a'], ['eight', 'Eight Ball', 80, 'Ask her anything. She says boing.', '#1c1a22'], ['tabby', 'Tabby', 90, 'The cats are very confused.', '#f0a04a'], ['globe', 'Small World', 110, 'Mostly water. Bit of cheek.', '#3f8fd4'], ['disco', 'Disco', 160, 'Saturday night, every night.', 'conic-gradient(#e8f0ff,#ff9ad0,#9af0ff,#fff6c8,#e8f0ff)'], ['space', 'Deep Space', 200, 'She came from up there. Might as well look it.', '#2a1f60'], ['legend', 'Legend', 0, 'Same as the balloon. She has seen the balloon.', 'conic-gradient(#ffd23f,#fff3dc,#ffd23f,#f29d2a,#ffd23f)']],
  trail: [['sunset', 'Sunset', 60, 'Orange, gold, pink. In that order.', 'linear-gradient(90deg,#ff7a2f,#ffd23f,#ff4fa3)', 0xff7a2f, 0xffd23f, 0xff4fa3], ['mintt', 'Spearmint', 60, 'Leaves the street smelling lovely.', '#6affc0', 0x4affb0, 0xa0ffd8, 0x3ff2d6], ['lava', 'Lava', 90, 'Do not stand behind him.', '#ff3a1a', 0xff2a10, 0xffb030, 0xff5a20], ['ghost', 'Ghost', 90, 'Pale, quiet, a bit cold.', '#c8dcff', 0xb0c8ff, 0xffffff, 0x90a8ff], ['violet', 'Ultraviolet', 110, 'You can nearly hear it.', '#9a4aff', 0x8a3aff, 0xff5aff, 0x5a5aff], ['bow', 'Rainbow', 240, 'All of them. At once. Always.', 'linear-gradient(90deg,#e0504a,#ffd23f,#5fae7b,#3f8fd4,#8a5ac8)', 'hot'], ['ember', 'Embers', 0, 'A bit of the furnace came home on his wheels.', 'linear-gradient(90deg,#3a1a10,#ff5a1f,#ffd27a)', 0xff7a2a, 0xffd27a, 0xff4a1a], ['chalk', 'Chalk Dust', 0, 'Off a mural. Somebody painted a mural.', '#fff3dc', 0xfff0d8, 0xffc080, 0xffb0d0]],
  look: [['noir', 'NOIR NIGHTS', 80, 'It was raining. It is always raining.', '#8a8a8a'], ['dream', 'SOFT FOCUS', 80, 'Everything is a flashback.', '#ffc8e0'], ['cam', 'HOME MOVIE', 100, 'Somebody\'s dad is filming.', '#5a8a6a'], ['bleach', 'ENDLESS SUMMER', 100, 'Left on the dashboard since June.', '#f0d090'], ['pop', 'SATURDAY CARTOON', 120, 'Colours turned up. Then up again.', 'linear-gradient(90deg,#ff2a6a,#2ad0ff,#ffe020)']],
};
export const KINDS = { hat: ['Hats', 'His own two ears'], shoe: ['Shoes', 'The old reds'], moxie: ["Moxie's paint", 'Her own blue'], trail: ['Trails', 'The usual'], look: ['Tapes', 'No tape in'] };
const find = (k, id) => ITEMS[k].find((q) => q[0] === id);

export class Wardrobe {
  constructor(game) { this.g = game; this.s = { own: {}, on: {} }; this.show = {}; this.mesh = {}; this.tex = {}; this.spin = 0; const o = document.createElement('div'); o.id = 'camcorder'; o.innerHTML = '<b>● REC</b><i>00:00:00</i>'; document.body.appendChild(o); this.cam = o; this.sync(); }
  owns(k, id) { return !!this.s.own[k + ':' + id]; }
  give(k, id) { this.s.own[k + ':' + id] = 1; }
  get count() { return Object.keys(this.s.own).length; }
  get total() { return Object.values(ITEMS).reduce((n, l) => n + l.length, 0); }
  serialize() { return { own: { ...this.s.own }, on: { ...this.s.on } }; }
  load(s) { this.s = { own: { ...(s?.own || {}) }, on: { ...(s?.on || {}) } }; for (const k in this.s.on) if (!find(k, this.s.on[k]) || !this.owns(k, this.s.on[k])) delete this.s.on[k]; this.sync(); }
  wear(k, id) { if (id) this.s.on[k] = id; else delete this.s.on[k]; if (k === 'hat' && id && this.g.crown) { this.g.crown.s.wear = false; this.g.kip.setCrown(false); } this.sync(); }
  // put on what's chosen, or what's being tried on: { kind: id | null }
  sync(tryOn = {}) { for (const k of Object.keys(ITEMS)) this.put(k, k in tryOn ? tryOn[k] : this.s.on[k] || null); }
  put(k, id) {
    if (this.show[k] === id) return; this.show[k] = id; const g = this.g, q = id && find(k, id);
    if (k === 'hat') { for (const m of Object.values(this.mesh)) m.visible = false; if (q) this.hat(id).visible = true; }
    else if (k === 'shoe') g.kip.setShoes(q ? q[5] : null, q ? q[6] : null);
    else if (k === 'moxie') g.moxie.paint = q ? this.tex[id] ||= cv(PAINT[id]) : null;
    else if (k === 'trail') this.trail = q ? { roll: q[5] === 'hot' ? 0xffffff : q[5], grind: q[6] || 0xffffff, air: q[7] || 0xffffff, hot: q[5] === 'hot' ? 1 : 0 } : null;
    else if (k === 'look') { for (const [i] of ITEMS.look) document.body.classList.toggle('look-' + i, i === id); }
  }
  hat(id) {
    if (this.mesh[id]) return this.mesh[id]; const geo = kit([[0, ...HATS[id]()]]), m = new THREE.Mesh(geo, this._m ||= toon(0xffffff, { cache: false, vc: true })); m.add(new THREE.Mesh(geo, outline(0.012))); m.castShadow = true; const G = new THREE.Group(); G.add(m); G.position.set(0, id === 'pigeon' ? 0.45 : 0.4, -0.02); G.rotation.set(-0.12, 0, id === 'phones' ? 0 : 0.05);
    if (id === 'pigeon') G.scale.setScalar(1.22); if (id === 'prop') { const b = new THREE.Mesh(kit([[0, [box(0.4, 0.012, 0.055), 0xe0504a], [box(0.055, 0.012, 0.4), 0xffd23f]]]), this._m); b.position.y = 0.295; m.add(b); this.blade = b; } this.g.kip.bones.head.add(G); this.mesh[id] = G; return G;
  }
  // the crown and a hat don't share a head
  update(dt) {
    const k = this.g.kip, h = this.show.hat; if (h && this.mesh[h]) this.mesh[h].visible = !k.crown?.visible; if (h === 'prop' && this.blade) { this.spin += ((3 + this.g.player.speedH * 2.6) - this.spin) * Math.min(1, dt * 2); this.blade.rotation.y += this.spin * dt; }
    if (this.show.look === 'cam') { this._c = (this._c || 0) - dt; if (this._c <= 0) { this._c = 1; const s = Math.floor(this.g.playTime || 0); this.cam.lastChild.textContent = [s / 3600, s / 60 % 60, s % 60].map((v) => String(Math.floor(v)).padStart(2, '0')).join(':'); } }
  }
  // Pause → Style & Records: everything he owns, by kind
  render() {
    const el = document.getElementById('wardrobe'); if (!el) return; const rows = Object.keys(ITEMS).map((k) => { const mine = ITEMS[k].filter((q) => this.owns(k, q[0])); if (!mine.length) return ''; const on = this.s.on[k] || ''; return `<p class="note">${KINDS[k][0]}</p><div class="wrow">${[['', KINDS[k][1], 0, '', 'transparent'], ...mine].map((q) => `<button class="sw deck wsw ${q[0] === on ? 'on' : ''}" data-k="${k}" data-i="${q[0]}" aria-label="${q[1]}"><i style="background:${q[4]}"></i><b>${q[1]}</b></button>`).join('')}</div>`; }).join('');
    el.innerHTML = rows || `<p class="note">Hats, shoes, paint, trails and tapes: ${this.g.missions.s.galleria === 'done' ? 'sold in the Galleria' : 'somebody ought to reopen that mall'}</p>`;
    el.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { this.wear(b.dataset.k, b.dataset.i || null); this.g.renderStyle(); this.g.nav.refresh(`.wsw[data-k="${b.dataset.k}"][data-i="${b.dataset.i}"]`); this.g.save(); }));
  }
}

// ------------------------------------------------------------------ the counter: a card on the right, Kip on the left trying things on
export class ShopCard {
  constructor(game) {
    this.g = game; this.on = null; const el = this.el = document.createElement('div'); el.id = 'shopCard'; el.innerHTML = '<header><b></b><span></span></header><ol></ol><p></p><small></small>'; document.body.appendChild(el);
  }
  open(unit, at) { // at: { kip, yaw, cam, look }
    const g = this.g, P = g.player; this.on = { unit, kind: unit.sells, i: 0, t: 0, at }; this.holds = true; P.vel.set(0, 0, 0); P.locked = true; P.yaw = at.yaw; g.hud.prompt(null); this.el.style.setProperty('--shop', unit.color); this.el.classList.add('on'); document.body.classList.add('shopping'); g.camRig.shot.pos.copy(at.cam); g.camRig.shot.look.copy(at.look); const W = g.wardrobe, cur = this.list().findIndex((q) => q[0] === W.s.on[unit.sells]); this.on.i = Math.max(0, cur); this.key = ''; this.render(); this.preview();
  }
  list() { return ITEMS[this.on.kind].filter((q) => q[2] || this.g.wardrobe.owns(this.on.kind, q[0])); }
  close() { if (!this.on) return; const g = this.g; this.on = null; this.el.classList.remove('on'); document.body.classList.remove('shopping'); g.wardrobe.sync(); g.player.locked = false; if (g.moxie.state === 'rest') g.moxie.state = 'follow'; g.save(); }
  preview() { const q = this.list()[this.on.i]; this.g.wardrobe.sync({ [this.on.kind]: q[0] }); }
  render() {
    const o = this.on, W = this.g.wardrobe, L = this.list(), dev = this.g.input.device, key = [o.i, this.g.boltCount, W.count, W.s.on[o.kind], dev].join('|'); if (key === this.key) return; this.key = key; const [h, ol, p, sm] = this.el.children; h.children[0].textContent = o.unit.name; h.children[1].innerHTML = `<i class="ico bolt"></i>${this.g.boltCount}`;
    ol.innerHTML = L.map((q, i) => { const own = W.owns(o.kind, q[0]), on = W.s.on[o.kind] === q[0]; return `<li data-i="${i}" class="${i === o.i ? 'cur' : ''} ${on ? 'worn' : ''} ${!own && this.g.rep.price(q[2]) > this.g.boltCount ? 'dear' : ''}"><i style="background:${q[4]}"></i><b>${q[1]}</b><span>${on ? 'ON' : own ? 'YOURS' : this.g.rep.price(q[2])}</span></li>`; }).join(''); p.textContent = L[o.i][3];
    const own = W.owns(o.kind, L[o.i][0]), on = W.s.on[o.kind] === L[o.i][0], verb = on ? 'take it off' : own ? 'put it on' : `buy for ${this.g.rep.price(L[o.i][2])}`; sm.innerHTML = dev === 'touch' ? `<button data-a="ok">${verb}</button><button data-a="no">Leave</button>` : `${glyph('jump')} ${verb} · ${glyph('grab')} leave`;
    ol.querySelectorAll('li').forEach((li) => li.addEventListener('pointerdown', (e) => { e.preventDefault(); const i = +li.dataset.i; if (i === o.i) this.pick(); else { o.i = i; this.preview(); this.render(); } })); sm.querySelectorAll('button').forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (b.dataset.a === 'ok') this.pick(); else this.close(); })); ol.children[o.i]?.scrollIntoView?.({ block: 'nearest' });
  }
  pick() {
    const o = this.on, g = this.g, W = g.wardrobe, q = this.list()[o.i], own = W.owns(o.kind, q[0]), cost = g.rep.price(q[2]);
    if (!own) { if (g.boltCount < cost) { g.audio.uiBack(); this.el.classList.remove('no'); void this.el.offsetWidth; this.el.classList.add('no'); this.el.children[2].textContent = `${cost - g.boltCount} bolts short. They're all over the city.`; return; } g.boltCount -= cost; W.give(o.kind, q[0]); W.wear(o.kind, q[0]); g.audio.bigCollect(); g.input.rumble(0.2, 0.3, 120); g.kip.squash?.kick?.(5); }
    else { W.wear(o.kind, W.s.on[o.kind] === q[0] ? null : q[0]); g.audio.ui(); } this.key = ''; this.render(); this.preview(); g.save();
  }
  update(dt) {
    const g = this.g, S = g.camRig.shot, o = this.on; if (this.holds) { S.w += ((o ? 1 : 0) - S.w) * Math.min(1, dt * 6); if (!o && S.w < 0.01) { S.w = 0; this.holds = false; } } if (!o) return; o.t += dt; const inp = g.input, m = inp.move, P = g.player; P.vel.set(0, 0, 0); P.locked = true;
    const ud = m.y < -0.6 ? -1 : m.y > 0.6 ? 1 : 0; let d = 0; if (ud !== (this._ud || 0)) { d = ud; this._rep = 0.38; } else if (ud && (this._rep -= dt) <= 0) { d = ud; this._rep = 0.13; } this._ud = ud; if (inp.take('form1', 0.1)) d = -1; if (inp.take('foot', 0.1)) d = 1;
    if (d) { const n = this.list().length; o.i = (o.i + d + n) % n; g.audio.uiMove(); this.preview(); } if (o.t > 0.25 && inp.take('jump', 0.12)) this.pick(); else if (o.t > 0.25 && inp.take('grab', 0.12)) { g.audio.uiBack(); return this.close(); } if (this.on) this.render();
    if (this.on && g.state !== 'play') this.close();
  }
}
