/**
 * The marker set: parchment tokens with a brass rim, one ink glyph each, drawn on canvas.
 *
 *   iconSprite(kind)       a world marker. Its owner moves it and sets `visible`; IconLayer.fit() gives
 *                          every marker its size on screen, so none floats huge near the lens.
 *   iconURL(kind)          the same token for the interface (edge arrows, journal, objective line)
 *   drawDial(canvas, o)    the hundred-tooth dial used by the HUD, the title, the day card and the journal
 */
import * as THREE from 'three';

const INK = '#2a1d13', PARCH = '#f0e3c8', PARCH2 = '#dcc698', BRASS = '#c1934c', BRASS_D = '#6d4a1f', BRASS_L = '#f3d68f', RUST = '#a83d26', NIGHT = '#33241a';
const S = 128, C = 56; // the token is centred a little above the middle, to leave room for its point

/** Glyphs: drawn around 0,0 in a box of about 50 units, ink on parchment. */
const GLYPH = {
  // someone with something to send: a sealed envelope
  offer(g) {
    g.strokeRect(-22, -14, 44, 29);
    line(g, [-22, -14, 0, 4, 22, -14]);
    g.fillStyle = RUST; disc(g, 0, 5, 6.5);
  },
  // the person a parcel is for: a tied parcel
  deliver(g) {
    g.save(); g.fillStyle = '#c99a55'; g.fillRect(-19, -11, 38, 29); g.strokeRect(-19, -11, 38, 29); g.restore();
    line(g, [0, -11, 0, 18]); line(g, [-19, 2, 19, 2]);
    g.beginPath(); g.ellipse(-8, -16, 7.5, 4.5, 0.5, 0, 7); g.stroke(); g.beginPath(); g.ellipse(8, -16, 7.5, 4.5, -0.5, 0, 7); g.stroke();
  },
  // a favour: a speech bubble
  bubble(g) {
    g.beginPath(); g.ellipse(0, -4, 24, 17, 0, 0.72 * Math.PI, 2.55 * Math.PI); g.lineTo(-14, 22); g.closePath(); g.stroke();
    g.fillStyle = INK; for (const x of [-10, 0, 10]) disc(g, x, -4, 3.1);
  },
  star(g) { g.fillStyle = '#d99a2b'; star(g, 0, -1, 26, 11); g.fill(); g.stroke(); },
  // run down: a winding key
  key(g) {
    g.lineWidth = 6.5; g.strokeStyle = '#ffe9cd';
    g.beginPath(); g.arc(-11, -10, 9, 0, 7); g.stroke(); g.beginPath(); g.arc(11, -10, 9, 0, 7); g.stroke();
    line(g, [0, -10, 0, 22]); line(g, [0, 13, 8, 13]); line(g, [0, 21, 8, 21]);
  },
  lamp(g) {
    g.fillStyle = '#ffb648'; flame(g, 0, 8, 11, 33); g.fill(); g.fillStyle = '#fff0b8'; flame(g, 0, 9, 5.5, 17); g.fill();
    g.strokeStyle = BRASS_L; g.lineWidth = 4; line(g, [-14, 22, 14, 22]);
  },
  // a quarrel: two bubbles, crossed
  quarrel(g) {
    for (const s of [-1, 1]) { g.save(); g.scale(s, 1); g.fillStyle = s < 0 ? PARCH : '#d8b98c'; g.beginPath(); g.ellipse(11, -7 + (s < 0 ? 0 : 6), 15, 11, 0, 0, 7); g.fill(); g.stroke(); line(g, [15, 7 + (s < 0 ? 0 : 5), 20, 17 + (s < 0 ? 0 : 5)]); g.restore(); }
    g.strokeStyle = RUST; g.lineWidth = 5; line(g, [2, -20, -4, -7, 5, -5, -2, 10]);
  },
  race(g) {
    line(g, [-15, -23, -15, 24]);
    g.save(); g.beginPath(); g.moveTo(-15, -21); g.quadraticCurveTo(-2, -27, 5, -19); g.quadraticCurveTo(14, -13, 23, -18); g.lineTo(23, 5); g.quadraticCurveTo(13, 9, 5, 3); g.quadraticCurveTo(-3, -4, -15, 2); g.closePath(); g.fillStyle = PARCH; g.fill(); g.clip();
    g.fillStyle = INK; for (let i = 0; i < 5; i++) for (let k = 0; k < 4; k++) if ((i + k) % 2) g.fillRect(-15 + i * 8, -26 + k * 9, 8, 9);
    g.restore(); g.stroke();
  },
  // the post (trade/): how a thing wants to be carried
  quest(g) { g.lineWidth = 6; g.beginPath(); g.arc(0, -9, 11, Math.PI * 1.02, Math.PI * 2.32); g.quadraticCurveTo(0, 4, 0, 10); g.stroke(); disc(g, 0, 21, 4); },
  glass(g) { g.beginPath(); g.moveTo(-15, -22); g.lineTo(15, -22); g.quadraticCurveTo(15, 1, 0, 3); g.quadraticCurveTo(-15, 1, -15, -22); g.closePath(); g.fillStyle = '#a9c6cc'; g.fill(); g.stroke(); line(g, [0, 3, 0, 20]); line(g, [-11, 21, 11, 21]); g.lineWidth = 3; line(g, [4, -22, 0, -13, 6, -8, 2, -1]); },
  heavy(g) { g.fillStyle = INK; g.beginPath(); g.moveTo(-13, -8); g.lineTo(13, -8); g.lineTo(21, 21); g.lineTo(-21, 21); g.closePath(); g.fill(); g.lineWidth = 5; g.beginPath(); g.arc(0, -15, 7, 0, 7); g.stroke(); },
  hot(g) { g.fillStyle = '#b98f56'; g.beginPath(); g.moveTo(-19, 2); g.lineTo(19, 2); g.quadraticCurveTo(17, 21, 0, 21); g.quadraticCurveTo(-17, 21, -19, 2); g.closePath(); g.fill(); g.stroke(); g.lineWidth = 3.5; for (const x of [-9, 0, 9]) { g.beginPath(); g.moveTo(x, -4); g.bezierCurveTo(x - 7, -11, x + 7, -15, x, -23); g.stroke(); } },
  cog(g) { g.fillStyle = BRASS; g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, w = 0.24; g.lineTo(Math.cos(a - w) * 17, Math.sin(a - w) * 17); g.lineTo(Math.cos(a - w * 0.7) * 24, Math.sin(a - w * 0.7) * 24); g.lineTo(Math.cos(a + w * 0.7) * 24, Math.sin(a + w * 0.7) * 24); g.lineTo(Math.cos(a + w) * 17, Math.sin(a + w) * 17); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = PARCH; disc(g, 0, 0, 7); g.beginPath(); g.arc(0, 0, 7, 0, 7); g.stroke(); },
  clock(g) { g.beginPath(); g.arc(0, 0, 21, 0, 7); g.stroke(); line(g, [0, -13, 0, 0, 9, 6]); g.fillStyle = RUST; disc(g, 0, 0, 3.4); },
  eye(g) { g.fillStyle = '#fff6df'; g.beginPath(); g.moveTo(-25, 0); g.quadraticCurveTo(0, -25, 25, 0); g.quadraticCurveTo(0, 25, -25, 0); g.closePath(); g.fill(); g.strokeStyle = '#fff6df'; g.stroke(); g.fillStyle = '#7c2a18'; disc(g, 0, 0, 9.5); g.fillStyle = '#1a0c06'; disc(g, 0, 0, 4.5); },
  shut(g) { g.beginPath(); g.moveTo(-23, -3); g.quadraticCurveTo(0, 17, 23, -3); g.stroke(); for (const [x, y, a, b] of [[-15, 5, -20, 14], [-5, 9, -7, 19], [5, 9, 7, 19], [15, 5, 20, 14]]) line(g, [x, y, a, b]); },
  sign(g) { g.save(); g.rotate(0.7); g.fillStyle = '#efe6d0'; g.beginPath(); g.moveTo(0, 20); g.quadraticCurveTo(-13, -4, 0, -27); g.quadraticCurveTo(13, -4, 0, 20); g.fill(); g.stroke(); line(g, [0, -16, 0, 26]); g.restore(); g.lineWidth = 3; g.beginPath(); g.moveTo(-22, 22); g.bezierCurveTo(-10, 12, -4, 28, 14, 20); g.stroke(); },
  // her own mark: a bit of red thread, tied in a bow (the scarf's colour, because it is hers)
  mark(g) { g.strokeStyle = '#e2603f'; g.lineWidth = 6; g.beginPath(); g.ellipse(-10, -7, 11, 7, 0.45, 0, 7); g.stroke(); g.beginPath(); g.ellipse(10, -7, 11, 7, -0.45, 0, 7); g.stroke(); g.beginPath(); g.moveTo(0, -4); g.quadraticCurveTo(-9, 8, -7, 23); g.moveTo(0, -4); g.quadraticCurveTo(8, 7, 11, 20); g.stroke(); g.fillStyle = '#e2603f'; disc(g, 0, -4, 5); },
  tick(g) { g.lineWidth = 7; line(g, [-15, 1, -4, 13, 17, -14]); },
  book(g) { g.fillStyle = '#c99a55'; g.fillRect(-20, -18, 19, 34); g.fillRect(1, -18, 19, 34); g.strokeRect(-20, -18, 19, 34); g.strokeRect(1, -18, 19, 34); g.lineWidth = 2.500; for (const y of [-9, -1, 7]) { line(g, [-15, y, -6, y]); line(g, [6, y, 15, y]); } },
  blade(g) { g.save(); g.rotate(0.75); g.lineWidth = 5; line(g, [0, -26, 0, 8]); line(g, [0, -24, 8, -24]); line(g, [0, -15, 7, -15]); g.lineWidth = 4; g.beginPath(); g.ellipse(-7, 16, 7, 6, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(7, 16, 7, 6, 0, 0, 7); g.stroke(); g.restore(); },
  still(g) { g.strokeStyle = '#4b4f54'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 21, 0, 7); g.stroke(); for (const y of [-8, 0, 8]) line(g, [-13, y, 13, y]); },
  // where the current objective is
  goal(g) { g.fillStyle = BRASS; g.beginPath(); g.moveTo(0, -23); g.lineTo(15, 0); g.lineTo(0, 23); g.lineTo(-15, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = BRASS_L; g.beginPath(); g.moveTo(0, -13); g.lineTo(8, 0); g.lineTo(0, 13); g.lineTo(-8, 0); g.closePath(); g.fill(); },
};
const FACE = { still: ['#d2d5d8', '#a3a8ad'], eye: [RUST, '#7c2a18'], key: [RUST, '#7c2a18'], lamp: ['#46301f', '#24170f'] };

function disc(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
function line(g, p) { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); }
function star(g, x, y, R, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r : R, a = (i / 10) * Math.PI * 2 - Math.PI / 2; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); }
function flame(g, x, y, r, tall) { g.beginPath(); g.moveTo(x, y - tall); g.bezierCurveTo(x + r * 0.5, y - tall * 0.55, x + r, y - r * 0.6, x + r, y); g.arc(x, y, r, 0, Math.PI); g.bezierCurveTo(x - r, y - r * 0.6, x - r * 0.35, y - tall * 0.5, x, y - tall); g.closePath(); }

const drawn = new Map();
/** The token as a canvas. point: with the little brass point below it (world markers). */
function token(kind, point) {
  const id = kind + (point ? '+' : '');
  if (drawn.has(id)) return drawn.get(id);
  const c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d'), y = point ? C : S / 2, R = point ? 46 : 54;
  g.translate(S / 2, y); g.lineJoin = g.lineCap = 'round';
  g.shadowColor = 'rgba(12,7,4,.75)'; g.shadowBlur = 9; g.shadowOffsetY = 2;
  const rim = g.createLinearGradient(-R, -R, R, R); rim.addColorStop(0, BRASS_L); rim.addColorStop(0.45, BRASS); rim.addColorStop(1, BRASS_D);
  g.fillStyle = rim; g.beginPath(); g.arc(0, 0, R, 0, 7);
  if (point) { g.moveTo(-13, R - 6); g.lineTo(0, R + 21); g.lineTo(13, R - 6); }
  g.fill(); g.shadowColor = 'transparent';
  // a milled edge
  g.strokeStyle = 'rgba(70,42,14,.55)'; g.lineWidth = 1.6;
  for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; g.beginPath(); g.moveTo(Math.cos(a) * (R - 5), Math.sin(a) * (R - 5)); g.lineTo(Math.cos(a) * (R - 0.8), Math.sin(a) * (R - 0.8)); g.stroke(); }
  const [f0, f1] = FACE[kind] || [PARCH, PARCH2], face = g.createRadialGradient(-10, -14, 4, 0, 0, R); face.addColorStop(0, f0); face.addColorStop(1, f1);
  g.fillStyle = face; disc(g, 0, 0, R - 7); g.strokeStyle = 'rgba(60,36,14,.8)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, R - 7, 0, 7); g.stroke();
  g.strokeStyle = INK; g.fillStyle = INK; g.lineWidth = 4; if (!point) g.scale(1.16, 1.16);
  (GLYPH[kind] || GLYPH.goal)(g);
  drawn.set(id, c); return c;
}

export const iconCanvas = (kind) => token(kind, false);

const tex = new Map(), urls = new Map();
export function iconTexture(kind) {
  if (!tex.has(kind)) { const t = new THREE.CanvasTexture(token(kind, true)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 2; tex.set(kind, t); }
  return tex.get(kind);
}
export function iconURL(kind) { if (!urls.has(kind)) urls.set(kind, token(kind, false).toDataURL()); return urls.get(kind); }

const live = new Set();
/** A marker for the world. size is relative; opacity is owned by the layer, `userData.dim` (0..1) by the caller. */
export function iconSprite(kind, size = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: iconTexture(kind), depthTest: false, depthWrite: false, transparent: true, fog: false, toneMapped: false }));
  s.renderOrder = 10; s.center.set(0.5, 0.02); s.userData.icon = kind; s.userData.size = size; s.userData.dim = 1; s.material.opacity = 0;
  live.add(s); return s;
}

const v = new THREE.Vector3();
/**
 * Sizes every marker once the camera is placed. A marker is a real thing about 34 cm across, but on
 * screen it never drops under a readable size nor grows over a modest one; it steps back when the
 * courier is right beside it (the prompt says the rest) and when the screen belongs to something else.
 */
export function fitIcons(camera, player, viewH, { hide = false, only = null } = {}) {
  const k = Math.tan((camera.fov * Math.PI) / 360) * 2;
  for (const s of live) {
    if (!s.parent) { live.delete(s); s.material.dispose(); continue; }
    const u = s.userData;
    v.copy(s.position);
    const d = Math.max(0.1, camera.position.distanceTo(v)), px = (0.34 / (d * k)) * viewH, lo = viewH * 0.031, hi = viewH * 0.05;
    const size = Math.min(hi, Math.max(lo, px)) * u.size, near = Math.hypot(v.x - player.x, v.z - player.z);
    s.scale.setScalar(((size * S) / (2 * 54) / viewH) * d * k);
    let want = hide && u.icon !== only ? 0 : u.dim;
    if (near < 2.4 && u.icon !== 'race') want *= Math.max(0, (near - 1.5) / 0.9);
    if (d < 2.6) want *= Math.max(0, (d - 1.8) / 0.8);
    if (d > 26 && u.icon !== 'key' && u.icon !== 'race' && u.icon !== 'goal') want *= Math.max(0.0, 1 - (d - 26) / 10);
    s.material.opacity += (want - s.material.opacity) * 0.2;
    if (s.material.opacity < 0.01) s.material.opacity = 0;
  }
}

/** No tokens in the picture for the moment. Returns the undo. */
export function blankIcons() { const l = [...live].filter((s) => s.visible); for (const s of l) s.visible = false; return () => l.forEach((s) => (s.visible = true)); }

/**
 * The hundred-tooth dial. frac: how much is left; bonus: teeth won back, drawn beyond it in pale gold.
 * number: text in the middle. light: true for parchment backgrounds.
 */
export function drawDial(cv, { px, frac, number = '', light = false, sweep = 1, thin = false }) {
  const dpr = Math.min(3, window.devicePixelRatio || 1), n = Math.round(px * dpr);
  if (cv.width !== n) cv.width = cv.height = n;
  const g = cv.getContext('2d'), R = n / 2, TAU = Math.PI * 2;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, n, n); g.translate(R, R); g.lineCap = 'butt';
  const big = px > 90, teeth = big ? 100 : 50, left = frac * teeth * sweep;
  if (!thin) { g.fillStyle = light ? '#f7eedb' : '#17100cee'; g.beginPath(); g.arc(0, 0, R * 0.985, 0, TAU); g.fill(); }
  const rim = g.createLinearGradient(-R, -R, R, R); rim.addColorStop(0, BRASS_L); rim.addColorStop(0.5, BRASS); rim.addColorStop(1, BRASS_D);
  g.strokeStyle = rim; g.lineWidth = Math.max(1.2 * dpr, R * (big ? 0.018 : 0.05)); g.beginPath(); g.arc(0, 0, R * 0.96, 0, TAU); g.stroke();
  for (let i = 0; i < teeth; i++) {
    const a = -Math.PI / 2 + ((i + 0.5) / teeth) * TAU, on = i < left, ten = big && i % 10 === 0;
    g.strokeStyle = on ? (frac < 0.2 ? '#ff7d4d' : light ? '#b06f1c' : '#ffbd57') : light ? '#c9b489' : '#6a5438';
    g.lineWidth = (TAU * R * 0.8 / teeth) * (on ? 0.56 : 0.3);
    const r1 = R * (on ? 0.88 : 0.83), r0 = R * (ten ? 0.66 : on ? 0.71 : 0.75);
    g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); g.stroke();
  }
  if (big) { g.strokeStyle = light ? '#b08a4c' : '#8a6a3a'; g.lineWidth = dpr; g.beginPath(); g.arc(0, 0, R * 0.62, 0, TAU); g.stroke(); }
  const a = -Math.PI / 2 + (left / teeth) * TAU;
  g.strokeStyle = light ? '#8c3b2a' : '#fff0cf'; g.lineWidth = Math.max(1.5 * dpr, R * 0.035); g.lineCap = 'round';
  g.beginPath(); g.moveTo(Math.cos(a) * R * (number ? 0.6 : 0.1), Math.sin(a) * R * (number ? 0.6 : 0.1)); g.lineTo(Math.cos(a) * R * 0.9, Math.sin(a) * R * 0.9); g.stroke();
  if (number !== '') { g.fillStyle = light ? INK : '#fbf1dc'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 ${R * (big ? 0.52 : String(number).length > 2 ? 0.58 : 0.74)}px "Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif`; g.fillText(number, 0, R * 0.05); }
}

/** Is another marker already standing here? (the objective doesn't need a second one) */
export function iconNear(p, r = 1.4, not = null) { for (const s of live) if (s !== not && s.parent && s.visible && s.userData.dim > 0 && Math.hypot(s.position.x - p.x, s.position.z - p.z) < r) return true; return false; }
