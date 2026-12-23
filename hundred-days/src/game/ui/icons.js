/**
 * The marker set (docs/LOOK.md): a small ring of dark glass with one white line drawing in it, on canvas. Whoever is in danger is
 * warm yellow, and her own thread is the scarf's coral; everything else is white.
 *
 *   iconSprite(kind)       a world marker. Its owner moves it and sets `visible`; fitIcons() gives
 *                          every marker its size on screen, so none floats huge near the lens.
 *   iconURL(kind)          the same ring for the interface (edge arrows)
 *   drawDial(canvas, o)    the hundred-tooth dial
 */
import * as THREE from 'three';
import { ICONS } from './kit.js';

const INK = '#2a1d13', BRASS = '#c1934c', BRASS_D = '#6d4a1f', BRASS_L = '#f3d68f';
const S = 128, C = 56; // the ring is centred a little above the middle, to leave room for its point
/** The drawings, in kit.js's box of 24; what only a marker needs is here. */
const LINES = {
  ...ICONS, offer: ICONS.post, deliver: ICONS.post2, mark: ICONS.thread,
  goal: '<path d="M12 5.500l6.500 6.500-6.500 6.500L5.500 12z" fill="currentColor" stroke="none"/>',
  quarrel: '<path d="M3.500 6h9v6.500H8L5.500 15v-2.500h-2zM11.500 15.500H16l2.500 2.500v-2.500h2V9H15"/>',
  race: '<path d="M6 20.500V4M6 4.500c4-2 7 2 12 0v8.500c-5 2-8-2-12 0"/>',
  quest: '<path d="M8.500 9a3.600 3.600 0 1 1 5.400 3.100c-1.300.8-1.900 1.500-1.900 3M12 18.700h.01"/>',
  glass: '<path d="M7 4.500h10c0 5-1.500 8-5 8s-5-3-5-8zM12 12.500v6.500M8.500 19.500h7"/>',
  heavy: '<path d="M8.500 9.500h7l3 10h-13zM12 9.500a2.500 2.500 0 1 0-.01 0"/>',
  hot: '<path d="M5 12h14c-.5 5-3 7.500-7 7.500S5.500 17 5 12zM9 8.500c-1.500-2 1-2.500 0-4.500M14.500 8.500c-1.500-2 1-2.500 0-4.500"/>',
  cog: '<circle cx="12" cy="12" r="3"/><path d="M12 4.500v3M12 16.500v3M4.500 12h3M16.500 12h3M6.700 6.700l2.100 2.100M15.200 15.200l2.100 2.100M17.300 6.700l-2.100 2.100M8.800 15.200l-2.100 2.100"/><circle cx="12" cy="12" r="6"/>',
  eye: '<path d="M3.500 12c4.500-7 12.500-7 17 0-4.500 7-12.500 7-17 0z"/><circle cx="12" cy="12" r="2.600" fill="currentColor"/>',
  shut: '<path d="M4 10.500c4 5.500 12 5.500 16 0M7.500 14.500L6 17M12 15.500V18M16.500 14.500L18 17"/>',
  sign: '<path d="M5 19c1-7 6-13 14-14.500C18 11 13 15.500 7.500 15.500M5 19.500h13"/>',
};
/** What a ring of this kind is drawn in. */
const INKS = { key: '#ffd27d', eye: '#ffd27d', mark: '#ff7d61' };

/** One of kit.js's drawings on a canvas, in the box 0,0 to 24,24. */
function trace(g, svg, col) {
  g.strokeStyle = g.fillStyle = col; g.lineCap = g.lineJoin = 'round';
  for (const [, tag, at] of svg.matchAll(/<(path|circle)([^>]*)>/g)) {
    const a = (k) => at.match(new RegExp(`(?:^|\\s)${k}="([^"]*)"`))?.[1], p = new Path2D(tag === 'path' ? a('d') : undefined); if (tag === 'circle') p.arc(+a('cx'), +a('cy'), +a('r'), 0, 7);
    if (a('fill') === 'currentColor') g.fill(p); if (a('stroke') !== 'none') g.stroke(p);
  }
}

const drawn = new Map();
/** The ring as a canvas. point: with a small point below it (world markers). */
function token(kind, point) {
  const id = kind + (point ? '+' : '');
  if (drawn.has(id)) return drawn.get(id);
  const c = document.createElement('canvas'), k = 2; c.width = c.height = S * k; const g = c.getContext('2d'), y = point ? C : S / 2, R = 46, col = INKS[kind] || '#ffffff'; g.scale(k, k); g.translate(S / 2, y);
  const halo = g.createRadialGradient(0, 0, R * 0.8, 0, 0, R + 14); halo.addColorStop(0, 'rgba(8,14,20,.5)'); halo.addColorStop(1, 'rgba(8,14,20,0)'); g.fillStyle = halo; g.beginPath(); g.arc(0, 0, R + 14, 0, 7); g.fill();
  g.fillStyle = 'rgba(15,26,34,.62)'; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.strokeStyle = col; g.globalAlpha = 0.92; g.lineWidth = 3.6; g.stroke(); g.globalAlpha = 1;
  if (point) { g.fillStyle = col; g.beginPath(); g.arc(0, R + 13, 4, 0, 7); g.fill(); }
  const z = kind === 'goal' ? 3 : 2.5; g.save(); g.scale(z, z); g.translate(-12, -12); g.lineWidth = 1.9; trace(g, LINES[kind] || LINES.goal, col); g.restore();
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
 * Sizes every marker once the camera is placed. A marker is a real thing about 30 cm across, but on
 * screen it never drops under a readable size nor grows over a modest one; it steps back when the
 * courier is right beside it (the prompt says the rest) and when the screen belongs to something else.
 */
export function fitIcons(camera, player, viewH, { hide = false, only = null } = {}) {
  const rem = parseFloat(document.documentElement.style.fontSize) || 10;
  const k = Math.tan((camera.fov * Math.PI) / 360) * 2;
  for (const s of live) {
    if (!s.parent) { live.delete(s); s.material.dispose(); continue; }
    const u = s.userData;
    v.copy(s.position);
    const d = Math.max(0.1, camera.position.distanceTo(v)), px = (0.3 / (d * k)) * viewH, lo = rem * 2.3, hi = rem * 3.4;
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
