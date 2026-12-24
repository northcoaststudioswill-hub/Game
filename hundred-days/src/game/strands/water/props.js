/**
 * What the six stories of the canal are done with, and what they leave behind. Makers as in docs/STRANDS.md: (k) => builds with the city's kit, standing
 * on y = 0 and looking along +z; or () => an Object3D, for whatever has writing on it or a light in it.
 */
import * as THREE from 'three';
import { F, tint } from '../../city/kit.js';
import { cutThing, stand } from '../../life/cut.js';

const PI = Math.PI, P = (c, r = 0.8) => tint(F.paint, c, { r }), CLOTH = (c) => tint(F.cloth, c), WOOD = (c) => tint(F.wood, c);
const kit = (name, make) => stand(cutThing(`water:${name}`, make));
const group = (...l) => { const g = new THREE.Group(); g.add(...l.filter(Boolean)); return g; };

/* ------------------------------------------------------------------ writing and light */

const sheets = new Map();
/** A drawn sheet, w by h metres, looking along +z. draw(g, W, H) in pixels; made once for each name. */
function sheet(name, w, h, draw, { px = 380, two = false, lit = 0 } = {}) {
  let m = sheets.get(name);
  if (!m) {
    const c = document.createElement('canvas'); c.width = Math.round(w * px); c.height = Math.round(h * px); draw(c.getContext('2d'), c.width, c.height);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.92, side: two ? THREE.DoubleSide : THREE.FrontSide, transparent: true, alphaTest: 0.03, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: lit }); sheets.set(name, m);
  }
  const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 1, 1), m); q.receiveShadow = true; return q;
}
const HAND = '"Cormorant Garamond", Georgia, serif';
const paper = (g, W, H, c = '#ece2c8') => { g.fillStyle = c; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(120,90,40,0.10)'; for (let i = 0; i < 40; i++) g.fillRect((i * 97) % W, (i * 61) % H, 12 + (i * 13) % 40, 2); };
const at = (m, x, y, z, ry = 0, rx = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, 0, 'YXZ'); return m; };
let halo = null;
const haloMap = () => { if (halo) return halo; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 1, 32, 32, 32); r.addColorStop(0, 'rgba(255,240,200,1)'); r.addColorStop(0.25, 'rgba(255,214,140,0.55)'); r.addColorStop(1, 'rgba(255,190,100,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return (halo = new THREE.CanvasTexture(c)); };
const flare = (s, o = 1) => { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloMap(), transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending })); q.scale.setScalar(s); return q; };

/* ------------------------------------------------------------------ even */

/** Jory's lamp, catching you in the eye. */
export const glow = () => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.2, 20), new THREE.MeshBasicMaterial({ color: '#fff3cf' })); m.rotation.y = PI / 2; return group(m, at(flare(3.2, 0.95), 0.2, 0, 0)); };
/** ...and what it throws at your feet, on this side: a round piece of light, the size of a cartwheel. */
export const patch = () => { const m = new THREE.Mesh(new THREE.CircleGeometry(1.15, 28).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: haloMap(), color: '#fff0c8', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2 })), k = m.clone(); k.scale.setScalar(0.55); k.position.y = 0.01; m.renderOrder = k.renderOrder = 5; return group(m, k); };
/** Somebody else's cap. */
export const cap = (k) => { k.use(tint(F.cloth, '#2f3532')); k.lathe([[0.125, 0], [0.135, 0.03], [0.15, 0.075], [0.12, 0.1], [0, 0.108]], 18); k.use(P('#c79a3c', 0.5)); k.lathe([[0.128, 0.0], [0.132, 0.002], [0.137, 0.024], [0.133, 0.024]], 18); k.use(F.black); k.at(0, 0.005, 0.1, 0, () => k.rbox(0, 0, 0.03, 0.19, 0.012, 0.1, 0.005, true), 0.25); };
/** A soup ladle with a piece of mirror tied to it. In a fist, along z. */
export const ladle = (k) => { k.use(tint(F.steel, '#c9cbc4', { r: 0.3, m: 0.7 })); k.tube([[0, 0, -0.12], [0, 0, 0.1], [0, 0.02, 0.34]], 0.012, 6); k.ball(0, 0.03, 0.4, 0.062, 10, 0.75); k.use(P('#8a5a3a')); k.rbox(0, 0.09, 0.4, 0.15, 0.012, 0.19, 0.004, true); k.use(tint(F.paint, '#f4f8f4', { r: 0.05, m: 0.4 })); k.with({ glow: 28, lit: 90 }, () => k.box(0, 0.099, 0.4, 0.13, 0.006, 0.17, 't')); };
export const cushion = (k) => { k.use(CLOTH('#8a4a30')); k.rbox(-0.24, 0.06, 0, 0.4, 0.12, 0.38, 0.055, true); k.use(CLOTH('#47646a')); k.rbox(0.24, 0.06, 0.03, 0.4, 0.12, 0.38, 0.055, true); };
export const ledgerDown = (k) => { k.use(P('#6d3f2a')); k.rbox(0, 0.02, 0, 0.24, 0.04, 0.32, 0.006, true); k.use(P('#ece2c8')); k.box(0.005, 0.02, 0, 0.22, 0.03, 0.3, 'lrfkt'); k.use(P('#6d3f2a')); k.box(0, 0.042, 0, 0.24, 0.006, 0.32, 'lrfkt'); k.use(WOOD('#c79332')); k.at(0.03, 0.055, 0.02, 0.7, () => k.cyl(0, 0, -0.08, 0.006, 0.006, 0.16, 6), PI / 2); };
const lampBody = (k) => { k.use(F.iron); k.lathe([[0, 0], [0.085, 0], [0.085, 0.025], [0.055, 0.04], [0.055, 0.05]], 12); k.lathe([[0.055, 0.2], [0.085, 0.215], [0.05, 0.265], [0.02, 0.29], [0, 0.29]], 12); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.4; k.tube([[Math.cos(a) * 0.066, 0.04, Math.sin(a) * 0.066], [Math.cos(a) * 0.066, 0.21, Math.sin(a) * 0.066]], 0.005, 4); } k.at(0, 0.31, 0, 0, () => k.ring(0.05, 0.007, 14, 5)); };
const flame = (y, r = 0.045, s = 0.9) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8).scale(1, 1.6, 1), new THREE.MeshBasicMaterial({ color: '#ffdf9a' })); m.position.y = y; return group(m, at(flare(s, 0.7), 0, y, 0)); };
/** A lantern put down on the stones, lit, for whoever may come. */
export const lampDown = () => group(kit('lamp', lampBody), flame(0.12));
/** Chalked on the post of the bridge: gone over a good many times. */
export const sum = () => sheet('sum', 0.72, 0.62, (g, W, H) => { g.strokeStyle = g.fillStyle = 'rgba(245,240,226,0.95)'; g.textAlign = 'right'; g.textBaseline = 'middle'; g.lineCap = 'round'; for (const [dx, dy, a] of [[0, 0, 0.95], [2, -1, 0.5], [-1, 2, 0.4]]) { g.globalAlpha = a; g.font = `600 ${H * 0.31}px ${HAND}`; g.fillText('11', W * 0.74 + dx, H * 0.17 + dy); g.fillText('+  11', W * 0.74 + dx, H * 0.45 + dy); g.fillText('22', W * 0.74 + dx, H * 0.84 + dy); g.lineWidth = 6; g.beginPath(); g.moveTo(W * 0.24 + dx, H * 0.635 + dy); g.lineTo(W * 0.8, H * 0.625 + dy); g.stroke(); } });

/* ------------------------------------------------------------------ page */

export const table = (k) => { k.use(WOOD('#6d4a33')); k.rbox(0, 0.715, 0, 1.15, 0.05, 0.62, 0.012, true); k.use(WOOD('#54382a')); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.tube([[x * 0.5, 0.7, z * 0.25], [x * 0.52, 0, z * 0.27]], 0.024, 6); k.box(0, 0.64, 0, 1.02, 0.1, 0.5, 'lrfk'); };
/** The register, open at a page that is ruled all the way down, and has writing on every line but one. */
export const registerOpen = () => {
  const page = (side) => sheet(`register${side}`, 0.3, 0.42, (g, W, H) => { paper(g, W, H, '#efe6cf'); g.strokeStyle = 'rgba(90,110,130,0.5)'; g.lineWidth = 1; for (let i = 1; i < 12; i++) { const y = (i / 12) * H; g.beginPath(); g.moveTo(6, y); g.lineTo(W - 6, y); g.stroke(); if (side && i === 6) continue; g.strokeStyle = 'rgba(40,34,40,0.85)'; g.beginPath(); for (let x = 10; x < W - 14 - (i * 17) % 30; x += 3) g[x === 10 ? 'moveTo' : 'lineTo'](x, y - 5 - Math.abs(Math.sin(x * (0.6 + i * 0.07))) * 6); g.stroke(); g.strokeStyle = 'rgba(90,110,130,0.5)'; } });
  const lay = (m, x) => { m.rotation.set(-PI / 2, 0, 0); m.position.set(x, 0.052, 0); return m; };
  return group(kit('register', (k) => { k.use(P('#54302a')); k.rbox(0, 0.012, 0, 0.66, 0.024, 0.46, 0.006, true); k.use(P('#e7dcc0')); for (const s of [-1, 1]) k.rbox(s * 0.155, 0.035, 0, 0.3, 0.03, 0.42, 0.008, true); }), lay(page(0), -0.155), lay(page(1), 0.155));
};
export const inkLamp = () => group(kit('lamp', lampBody), flame(0.12, 0.045, 1.5));
const easel = (k) => { k.use(WOOD('#6d4a33')); for (const s of [-1, 1]) k.tube([[s * 0.1, 1.72, -0.02], [s * 0.36, 0, 0.12]], 0.02, 6); k.tube([[0, 1.7, -0.05], [0, 0, -0.5]], 0.018, 6); k.rbox(0, 0.86, 0.07, 0.74, 0.04, 0.08, 0.008, true); k.at(0, 1.29, 0.03, 0, () => k.rbox(0, 0, 0, 0.66, 0.84, 0.025, 0.006, true), -0.12); };
const onEasel = (m) => group(kit('easel', easel), at(m, 0, 1.29, 0.048, 0, -0.12));
/** A true copy of nothing at all. */
export const certified = () => onEasel(sheet('blank', 0.58, 0.76, (g, W, H) => { paper(g, W, H); g.fillStyle = '#2b2529'; g.textAlign = 'center'; g.font = `600 ${H * 0.062}px ${HAND}`; g.fillText('HOLLIS QUARRY', W / 2, H * 0.12); g.strokeStyle = 'rgba(80,90,110,0.45)'; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(W * 0.1, H * (0.2 + i * 0.075)); g.lineTo(W * 0.9, H * (0.2 + i * 0.075)); g.stroke(); } g.save(); g.translate(W * 0.68, H * 0.85); g.rotate(-0.16); g.strokeStyle = g.fillStyle = '#a5322a'; g.lineWidth = 5; g.beginPath(); g.ellipse(0, 0, W * 0.24, H * 0.085, 0, 0, 7); g.stroke(); g.font = `600 ${H * 0.05}px ${HAND}`; g.fillText('TRUE COPY', 0, H * 0.017); g.restore(); }));
const WRITTEN = {
  forged: (g, W, H, day) => { g.textAlign = 'center'; g.fillStyle = '#241f2b'; g.font = `600 ${H * 0.062}px ${HAND}`; g.fillText('HOLLIS QUARRY', W / 2, H * 0.13); g.font = `italic 600 ${H * 0.092}px ${HAND}`; ['A Tuesday.', 'Wet.', 'Looked', 'surprised.'].forEach((t, i) => g.fillText(t, W / 2, H * (0.32 + i * 0.125))); g.fillStyle = 'rgba(36,31,43,0.35)'; g.fillRect(W * 0.6, H * 0.655, W * 0.26, 5); g.fillRect(W * 0.5, H * 0.67, W * 0.22, 4); },
  told: (g, W, H) => { g.fillStyle = '#241f2b'; g.textAlign = 'center'; g.font = `600 ${H * 0.062}px ${HAND}`; g.fillText('HOLLIS QUARRY', W / 2, H * 0.11); g.font = `italic 600 ${H * 0.066}px ${HAND}`; g.fillText('Nobody wrote this down.', W / 2, H * 0.2); g.strokeStyle = 'rgba(36,31,43,0.8)'; g.lineWidth = 1.7; const run = (x0, x1, y, k) => { g.beginPath(); for (let x = x0; x < x1; x += 3) g[x === x0 ? 'moveTo' : 'lineTo'](x, y - Math.abs(Math.sin(x * k)) * 6); g.stroke(); }; for (let i = 0; i < 21; i++) run(W * 0.13, W * (0.87 - (i % 4) * 0.02), H * (0.255 + i * 0.034), 0.5 + (i % 5) * 0.11); for (const s of [0, 1]) { g.save(); g.translate(s ? W * 0.965 : W * 0.05, H * 0.95); g.rotate(-PI / 2); for (let i = 0; i < 2; i++) run(0, H * 0.86, i * 11, 0.6); g.restore(); } },
  present: (g, W, H, day) => { g.fillStyle = '#241f2b'; g.textAlign = 'center'; g.font = `600 ${H * 0.062}px ${HAND}`; g.fillText('HOLLIS QUARRY', W / 2, H * 0.11); g.textAlign = 'left'; g.font = `600 ${H * 0.054}px ${HAND}`; const rows = 12, from = Math.max(30, day - rows + 1); for (let i = 0; i < rows && from + i <= day; i++) { const d = from + i, y = H * (0.2 + i * 0.066); g.fillText(`Day ${d}.`, W * 0.08, y); g.fillText(d % 3 === 0 ? 'Present. Talking.' : d % 7 === 2 ? 'Present. Late.' : 'Present.', W * 0.36, y); } },
};
export const easelPage = (kind, day) => () => onEasel(sheet(`page:${kind}${kind === 'present' ? day : ''}`, 0.58, 0.76, (g, W, H) => { paper(g, W, H); WRITTEN[kind]?.(g, W, H, day); }));

/* ------------------------------------------------------------------ knock */

/** Up out of the ground, up the wall, and in: a brass collar at the height of a man's chest, polished by one hand, and a little wheel that turns nothing. */
export const pipeEnd = (k) => {
  k.use(tint(F.copper, '#a8683f', { r: 0.45 })); k.tube([[0, 0, 0], [0, 2.3, 0], [0, 2.52, -0.05], [0, 2.6, -0.3]], 0.085, 10, { smooth: 2 }); k.use(F.iron); for (const y of [0.0, 0.62, 1.86]) k.cyl(0, y, 0, 0.125, 0.125, 0.07, 12); k.box(0, 0.4, -0.14, 0.05, 0.05, 0.24, 'lrtb'); k.box(0, 2.0, -0.14, 0.05, 0.05, 0.24, 'lrtb');
  k.use(F.brass); k.lathe([[0.09, 1.12], [0.13, 1.15], [0.13, 1.36], [0.09, 1.39]], 14); k.at(0, 1.62, 0.13, 0, () => { k.ring(0.12, 0.016, 18, 5); k.box(0, 0, 0, 0.23, 0.02, 0.016); k.box(0, 0, 0, 0.02, 0.23, 0.016); k.at(0, 0, -0.07, 0, () => k.cyl(0, 0, 0, 0.02, 0.02, 0.08, 6), PI / 2); });
};
export const sacking = (k) => { k.use(CLOTH('#9a8357')); k.rbox(0, 0.09, 0, 0.5, 0.18, 0.34, 0.07, true); k.rbox(0.05, 0.22, 0.02, 0.4, 0.12, 0.28, 0.05, true); k.use(CLOTH('#c9b48a')); k.at(-0.02, 0.29, 0, 0, () => k.ring(0.1, 0.014, 14, 5), PI / 2); };
/** The knock, mended: sacking and two bright bands. */
export const clamp = (k) => { k.use(CLOTH('#9a8357')); k.lathe([[0.09, 0.78], [0.19, 0.84], [0.22, 1.0], [0.195, 1.16], [0.225, 1.32], [0.2, 1.48], [0.09, 1.54]], 14); k.use(F.brass); for (const y of [0.92, 1.38]) k.lathe([[0.2, y], [0.24, y + 0.005], [0.24, y + 0.05], [0.2, y + 0.055]], 18); k.rbox(0, 0.945, 0.25, 0.07, 0.06, 0.05, 0.008, true); k.rbox(0, 1.405, 0.25, 0.07, 0.06, 0.05, 0.008, true); };
/** A small hammer, tied to it with string, where a hand would find it in the dark. */
export const tied = (k) => { k.use(CLOTH('#d8c79a')); k.tube([[0.1, 1.42, 0.07], [0.17, 1.25, 0.1], [0.18, 1.04, 0.1]], 0.007, 4); k.at(0, 1.42, 0, 0, () => k.ring(0.095, 0.009, 14, 4), PI / 2); k.use(WOOD('#8a6240')); k.cyl(0.18, 0.76, 0.1, 0.016, 0.014, 0.3, 7); k.use(F.steel); k.at(0.18, 0.77, 0.1, 0, () => k.rbox(0, 0, 0, 0.16, 0.055, 0.055, 0.01, true)); };

/* ------------------------------------------------------------------ spoons */

/** Lying along z, bowl forward: the same in a fist as on a counter. */
export const spoon = (k) => { k.use(tint(F.steel, '#e3e4df', { r: 0.18, m: 0.8 })); k.tube([[0, 0.008, -0.13], [0, 0.014, 0], [0, 0.008, 0.09]], 0.0085, 6); k.ball(0, 0.01, 0.135, 0.034, 10, 0.4); k.use(F.brass); k.ball(0, 0.008, -0.135, 0.013, 6); };
export const grossOfSpoons = () => group(kit('gross', (k) => { k.use(WOOD('#96704a')); for (const s of [-1, 1]) { k.rbox(0, 0.32, s * 0.24, 0.8, 0.26, 0.03, 0.006, true); k.rbox(s * 0.385, 0.32, 0, 0.03, 0.26, 0.48, 0.006, true); } k.box(0, 0.22, 0, 0.74, 0.03, 0.46, 't'); for (const s of [-1, 1]) k.rbox(s * 0.3, 0.1, 0, 0.08, 0.2, 0.44, 0.01, true); k.use(tint(F.steel, '#dfe0da', { r: 0.2, m: 0.8 })); const r = k.rng; for (let i = 0; i < 46; i++) k.at(r.range(-0.33, 0.33), 0.36, r.range(-0.17, 0.17), r.next() * 6, () => { k.tube([[0, 0, 0], [0, 0.2, 0]], 0.006, 4); k.ball(0, 0.235, 0, 0.026, 6, 1.3); }, r.range(-0.4, 0.4), r.range(-0.4, 0.4)); }),
  at(sheet('gross', 0.7, 0.2, (g, W, H) => { paper(g, W, H, '#e8d9ae'); g.fillStyle = '#7a2f24'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 ${H * 0.48}px ${HAND}`; g.fillText('GUARANTEED FOR LIFE', W / 2, H * 0.53, W * 0.94); }), 0, 0.32, 0.262));
/** On Nettle's counter: the spoon there always was, and the other one. */
export const spoonJar = (k) => { k.use(P('#a5583a', 0.6)); k.lathe([[0, 0], [0.07, 0], [0.08, 0.05], [0.07, 0.15], [0.075, 0.16], [0.06, 0.16], [0.06, 0.03], [0, 0.03]], 14); for (const [a, c] of [[0.24, '#e3e4df'], [-0.24, '#b9ac86']]) { k.use(tint(F.steel, c, { r: 0.25, m: 0.7 })); k.at(a * 0.14, 0.03, 0, 0, () => { k.tube([[0, 0, 0], [0, 0.24, 0]], 0.009, 6); k.ball(0, 0.275, 0, 0.036, 9, 1.35); }, 0, -a); } };

/** Nettle's, a long way from home, on a crate. */
export const soupPot = (k) => { crateBox(k); k.at(-0.08, 0.63, 0, 0, () => potOf(k)); };
const potOf = (k) => { k.use(F.copper); k.lathe([[0.2, 0], [0.3, 0.1], [0.31, 0.34], [0.33, 0.36], [0.29, 0.36], [0.27, 0.3], [0, 0.3]], 20); k.use(P('#b08a3c', 0.4)); k.at(0, 0.3, 0, 0, () => k.lathe([[0.28, 0], [0, 0.005]], 14)); k.use(WOOD('#8a6240')); k.tube([[0.05, 0.28, 0], [0.24, 0.62, 0.05]], 0.014, 6); k.use(P('#d8cbb0', 0.4)); for (let j = 0; j < 4; j++) k.at(0.52, j * 0.05, 0.02 * j, 0, () => k.lathe([[0.05, 0], [0.1, 0.07], [0.09, 0.07], [0, 0.03]], 10)); };

/* ------------------------------------------------------------------ thanks */

const words = (name, text, w, h) => sheet(name, w, h, (g, W, H) => { paper(g, W, H, '#ded0a6'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${H * 0.52}px ${HAND}`; g.fillStyle = '#7d2f26'; g.fillText(text, W / 2, H * 0.54, W * 0.95); }, { px: 260 });
/** A dozen feet of canvas between two poles. s: how big. */
export const banner = () => group(kit('poles', (k) => { k.use(WOOD('#6a4a34')); for (const s of [-1, 1]) k.cyl(s * 1.42, 0, 0, 0.024, 0.02, 2.25, 7); }), at(words('banner', 'THANK YOU, MARROW!', 2.8, 0.66), 0, 1.84, 0.028), at(words('banner', 'THANK YOU, MARROW!', 2.8, 0.66), 0, 1.84, -0.028, PI));
export const bannerRolled = (k) => { k.use(CLOTH('#ded0a6')); k.at(0, 0.12, 0, 0, () => k.lathe([[0.02, -1.0], [0.11, -0.98], [0.12, 0], [0.11, 0.98], [0.02, 1.0]], 12), 0, PI / 2); k.use(WOOD('#6a4a34')); for (const z of [-0.03, 0.04]) k.at(0, 0.12 + z, z, 0, () => k.cyl(0, -1.2, 0, 0.022, 0.022, 2.4, 6), 0, PI / 2); k.use(CLOTH('#7d2f26')); for (const x of [-0.5, 0.45]) k.at(x, 0.12, 0, 0, () => k.lathe([[0.12, -0.02], [0.13, 0], [0.12, 0.02]], 12), 0, PI / 2); };
export const lockBar = (k) => { k.use(F.iron); k.at(0, 0.04, 0, 0, () => k.cyl(0, -0.7, 0, 0.026, 0.026, 1.4, 8), 0, PI / 2); k.use(WOOD('#8a6240')); k.at(0.62, 0.04, 0, 0, () => k.cyl(0, -0.12, 0, 0.034, 0.034, 0.24, 8), 0, PI / 2); k.use(P('#48606d', 0.4)); k.lathe([[0, 0], [0.045, 0], [0.045, 0.2], [0.028, 0.23], [0.028, 0.27], [0, 0.27]], 10); };
/** Somebody has sewn a cushion for the beam. Nobody has said who. */
export const beamCushion = (k) => { k.use(CLOTH('#7d4a34')); k.rbox(0, 0.05, 0, 0.34, 0.1, 0.8, 0.045, true); k.use(CLOTH('#c79332')); for (const z of [-0.36, 0.36]) { k.box(0, 0.05, z, 0.35, 0.105, 0.03, 'lrt'); k.tube([[0.17, 0.05, z], [0.18, -0.2, z]], 0.008, 4); k.tube([[-0.17, 0.05, z], [-0.18, -0.2, z]], 0.008, 4); } };
/** Good canvas, over the front of the eels: what can be read of it isn't much. */
export const eelCover = () => group(at(words('cover', 'ANK YOU, MAR', 2.15, 0.62), 0, 0.5, 0.02), kit('cover', (k) => { k.use(CLOTH('#ded0a6')); k.rbox(0, 0.83, -0.25, 2.2, 0.04, 0.56, 0.015, true); }));

/* ------------------------------------------------------------------ label */

/** Oiled paper, string, and one label: it's the label one sees. */
export const parcel = (k) => { k.use(P('#a98656', 0.9)); k.rbox(0, 0.075, 0, 0.32, 0.15, 0.22, 0.02, true); k.use(CLOTH('#e0cfa4')); k.box(0, 0.075, 0, 0.325, 0.155, 0.012, 'lrtbfk'); k.box(0, 0.075, 0, 0.012, 0.155, 0.225, 'lrtbfk'); k.use(P('#f6efdb')); k.at(0.07, 0.158, 0.06, 0.25, () => k.box(0, 0, 0, 0.13, 0.006, 0.08, 'lrtfk')); k.use(P('#9c3a2c')); k.at(0.07, 0.1615, 0.045, 0.25, () => k.box(0, 0, 0, 0.09, 0.002, 0.008, 't')); };
export const netPole = (k) => { k.at(0, 1.0, 0, 0, () => { k.use(WOOD('#8a6a48')); k.at(0, 0, 0, 0, () => k.cyl(0, 0, 0, 0.02, 0.016, 2.6, 7), 2.05); k.at(0, 0, 0, 0, () => { k.use(F.iron); k.at(0, 2.75, 0, 0, () => k.ring(0.2, 0.012, 16, 5), 0.4); k.use(CLOTH('#6a5a42')); k.at(0, 2.75, 0, 0, () => k.lathe([[0.2, 0], [0.16, -0.16], [0.06, -0.28], [0, -0.29]], 12)); }, 2.05); }); };
export const splash = () => { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#dfeef0', roughness: 0.2, transparent: true, opacity: 0.8 }); for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2, q = new THREE.Mesh(new THREE.SphereGeometry(0.05 + (i % 3) * 0.02, 6, 5), m); q.position.set(Math.cos(a) * (0.2 + (i % 4) * 0.07), 0.1 + (i % 5) * 0.11, Math.sin(a) * (0.2 + (i % 4) * 0.07)); g.add(q); } const r = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.46, 24).rotateX(-PI / 2), m); r.position.y = 0.03; g.add(r); return g; };
/** Folded, and never used, with a note pinned to it. */
export const towel = (k) => { k.use(CLOTH('#ece7d8')); k.rbox(0, 0.03, 0, 0.38, 0.06, 0.26, 0.025, true); k.rbox(0.01, 0.08, 0.005, 0.36, 0.05, 0.25, 0.024, true); k.rbox(0.16, -0.12, 0.02, 0.05, 0.26, 0.2, 0.012, true); k.use(CLOTH('#a8412f')); for (const z of [-0.09, -0.065]) k.box(0.01, 0.107, z, 0.36, 0.003, 0.013, 't'); k.use(P('#fbf6e6')); k.at(-0.05, 0.112, 0.05, 0.2, () => k.box(0, 0, 0, 0.13, 0.004, 0.1, 'lrtfk')); };
/** Beside the Mender's door, always damp. */
export const towelRail = (k) => { k.use(WOOD('#6a4a34')); for (const s of [-1, 1]) { k.cyl(s * 0.36, 0, 0, 0.022, 0.02, 1.12, 7); k.rbox(s * 0.36, 0.02, 0, 0.06, 0.04, 0.34, 0.01, true); } k.at(0, 1.08, 0, 0, () => k.cyl(0, -0.4, 0, 0.016, 0.016, 0.8, 7), 0, PI / 2); k.use(CLOTH('#ece7d8')); k.rbox(0, 0.78, 0.028, 0.46, 0.64, 0.02, 0.008, true); k.rbox(0, 0.86, -0.028, 0.46, 0.48, 0.02, 0.008, true); k.at(0, 1.085, 0, 0, () => k.lathe([[0.034, -0.23], [0.036, 0], [0.034, 0.23]], 10), 0, PI / 2); k.use(CLOTH('#a8412f')); for (const y of [0.52, 0.57]) k.box(0, y, 0.04, 0.462, 0.02, 0.004, 'f'); };
/** On a hook, still tied up. */
export const hookParcel = (k) => { k.use(F.iron); k.tube([[0, 0.52, 0], [0, 0.44, 0.02], [0.04, 0.4, 0.03], [0, 0.36, 0.03]], 0.01, 5); k.use(CLOTH('#e0cfa4')); k.tube([[-0.12, 0.17, 0.02], [0, 0.38, 0.03], [0.12, 0.17, 0.02]], 0.007, 4); k.at(0, 0.1, 0.02, 0, () => parcel(k), PI / 2); };
export const shelfParcel = () => group(kit('parcel', parcel), at(sheet('expected', 0.5, 0.17, (g, W, H) => { paper(g, W, H, '#f0e6c8'); g.fillStyle = '#2b2529'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 ${H * 0.46}px ${HAND}`; g.fillText('NOT FOR SALE. EXPECTED', W / 2, H * 0.53, W * 0.94); }), 0, 0.25, 0.02, 0, -0.15));
const crateBox = (k) => { k.use(WOOD('#7d4a34')); for (const z of [-1, 1]) k.rbox(0, 0.3, z * 0.25, 0.78, 0.6, 0.03, 0.006, true); for (const x of [-1, 1]) k.rbox(x * 0.375, 0.3, 0, 0.03, 0.6, 0.5, 0.006, true); k.rbox(0, 0.61, 0, 0.84, 0.04, 0.58, 0.008, true); k.use(WOOD('#5b3a2a')); for (const y of [0.12, 0.48]) k.box(0, y, 0.268, 0.78, 0.06, 0.012, 'lrtbf'); };
/** Dob's shop, when the quay has gone: one crate, and what isn't for sale. */
export const crateShop = (kept) => () => { const m = kept ? shelfParcel() : kit('parcel', parcel); m.position.y = 0.63; return group(kit('crate', crateBox), m); };
