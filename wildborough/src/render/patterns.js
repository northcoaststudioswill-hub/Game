// Wallpapers and floors for the homes: small canvas tiles drawn in light/dark greys, tinted by the chosen glaze
// (the material colour), and repeated at a real-world scale so a stripe is the same width on every wall.
import * as THREE from 'three';
import { col } from './materials.js';

// name, price on Borneo, and metres per tile (u, v); v: 0 means "stretch once over the wall height"
export const WALL_PATTERNS = {
  plain: { name: 'Plain glaze', price: 0 },
  stripes: { name: 'Candy stripes', price: 120, tile: [0.6, 1] },
  dots: { name: 'Polka dots', price: 120, tile: [0.5, 0.5] },
  damask: { name: 'Diamond damask', price: 180, tile: [0.7, 0.7] },
  wainscot: { name: 'Panelled wainscot', price: 220, tile: [1.2, 0] },
  tiles: { name: 'Glazed tiles', price: 160, tile: [0.4, 0.4] },
  leaves: { name: 'Fern leaves', price: 200, tile: [0.8, 0.8] },
};
export const FLOOR_PATTERNS = {
  plain: { name: 'Plain boards', price: 0 },
  planks: { name: 'Long planks', price: 150, tile: [2.4, 1.2] },
  checker: { name: 'Checkerboard', price: 180, tile: [1.2, 1.2] },
  herringbone: { name: 'Herringbone', price: 220, tile: [1.0, 1.0] },
  carpet: { name: 'Soft carpet', price: 140, tile: [2, 2] },
  terrazzo: { name: 'Terrazzo', price: 200, tile: [1.5, 1.5] },
};

const tiles = new Map();
function tile(kind, pat) {
  const k = kind + pat; if (tiles.has(k)) return tiles.get(k);
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S;
  const x = c.getContext('2d'), L = '#FFFFFF', D = 'rgba(0,0,0,.16)', D2 = 'rgba(0,0,0,.08)', H = 'rgba(255,255,255,.5)';
  x.fillStyle = L; x.fillRect(0, 0, S, S);
  const r = (a) => { let s = a; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };
  if (pat === 'stripes') { x.fillStyle = D; x.fillRect(0, 0, S / 2, S); x.fillStyle = D2; x.fillRect(S / 2 + 20, 0, 10, S); }
  else if (pat === 'dots') { x.fillStyle = D; for (const [a, b] of [[64, 64], [192, 192]]) { x.beginPath(); x.arc(a, b, 26, 0, 7); x.fill(); } }
  else if (pat === 'damask') { x.fillStyle = D2; x.beginPath(); x.moveTo(128, 8); x.lineTo(248, 128); x.lineTo(128, 248); x.lineTo(8, 128); x.fill(); x.fillStyle = D; x.beginPath(); x.moveTo(128, 70); x.lineTo(186, 128); x.lineTo(128, 186); x.lineTo(70, 128); x.fill(); x.fillStyle = D2; for (const [a, b] of [[0, 0], [256, 0], [0, 256], [256, 256]]) { x.beginPath(); x.arc(a, b, 20, 0, 7); x.fill(); } }
  else if (pat === 'wainscot') { // lower third: raised panels and a rail; the rest plain (v spans the whole wall)
    x.fillStyle = D2; x.fillRect(0, S * 0.66, S, S * 0.34); x.fillStyle = D; x.fillRect(0, S * 0.64, S, 8);
    x.fillStyle = 'rgba(0,0,0,.1)'; x.fillRect(24, S * 0.72, S - 48, S * 0.22); x.fillStyle = H; x.fillRect(28, S * 0.72, S - 56, 4); }
  else if (pat === 'tiles') { x.fillStyle = D2; x.fillRect(0, 0, S, S); x.fillStyle = L; x.fillRect(6, 6, S - 12, S - 12); x.fillStyle = H; x.fillRect(14, 14, S - 28, 10); }
  else if (pat === 'leaves') { const q = r(7); x.fillStyle = D; for (let i = 0; i < 9; i++) { const a = q() * S, b = q() * S, ang = q() * 6; x.save(); x.translate(a, b); x.rotate(ang); x.beginPath(); x.ellipse(0, 0, 30, 10, 0, 0, 7); x.fill(); x.restore(); } }
  else if (pat === 'planks') { for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? D2 : 'rgba(0,0,0,.04)'; x.fillRect(0, i * 64, S, 64); x.fillStyle = D; x.fillRect(0, i * 64, S, 3); x.fillRect(((i * 97) % 200) + 20, i * 64, 3, 64); } }
  else if (pat === 'checker') { x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(0, 0, S / 2, S / 2); x.fillRect(S / 2, S / 2, S / 2, S / 2); }
  else if (pat === 'herringbone') { x.strokeStyle = D; x.lineWidth = 3; for (let i = -4; i < 8; i++) for (let j = 0; j < 4; j++) { const ox = i * 64, oy = j * 64; x.fillStyle = (i + j) % 2 ? D2 : 'rgba(0,0,0,.03)'; x.beginPath(); x.moveTo(ox, oy); x.lineTo(ox + 64, oy + 64); x.lineTo(ox + 64, oy + 96); x.lineTo(ox, oy + 32); x.closePath(); x.fill(); x.stroke(); } }
  else if (pat === 'carpet') { const q = r(3); for (let i = 0; i < 2500; i++) { x.fillStyle = q() > 0.5 ? D2 : H; x.fillRect(q() * S, q() * S, 2, 2); } x.strokeStyle = D2; x.lineWidth = 10; x.strokeRect(5, 5, S - 10, S - 10); }
  else if (pat === 'terrazzo') { const q = r(11); for (let i = 0; i < 90; i++) { x.fillStyle = ['rgba(0,0,0,.25)', 'rgba(0,0,0,.12)', H, 'rgba(180,90,60,.35)', 'rgba(60,120,120,.35)'][i % 5]; x.beginPath(); x.ellipse(q() * S, q() * S, 3 + q() * 7, 2 + q() * 5, q() * 3, 0, 7); x.fill(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  tiles.set(k, t); return t;
}
const mats = new Map();
/** A patterned glaze for a wall or floor mesh, repeated to its size (u, v in metres). */
export function patternMat(kind, pat, color, u, v, metres = false, scale = 1) {
  const P = (kind === 'wall' ? WALL_PATTERNS : FLOOR_PATTERNS)[pat];
  // a surface already measured in metres (render/surfaces.js) takes the tile's own size; a plain one is told how often to repeat
  const rep = metres ? [scale / P.tile[0], P.tile[1] ? scale / P.tile[1] : 1 / v, P.tile[1] ? 0 : 0.5] : [u / P.tile[0], P.tile[1] ? v / P.tile[1] : 1].map((n) => Math.max(1, Math.round(n)));
  const k = [kind, pat, color, ...rep].join('|');
  let m = mats.get(k); if (m) return m;
  const map = tile(kind, pat).clone(); map.needsUpdate = true; map.repeat.set(rep[0], rep[1]); if (rep[2]) map.offset.y = rep[2];
  m = new THREE.MeshStandardMaterial({ color: col(color), map, roughness: kind === 'wall' ? 0.62 : pat === 'carpet' ? 0.95 : 0.5, metalness: 0 });
  mats.set(k, m); return m;
}
