// Tiny emoji speech-bubble sprites shared by the social systems (cached by emoji).
import * as THREE from 'three';
const MATS = new Map();
function mat(emoji, tone = '') {
  const k = emoji + '|' + tone; let m = MATS.get(k); if (m) return m;
  const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = tone === 'bad' ? '#F6D9D2' : tone === 'good' ? '#DDF3D2' : '#FAF6EE'; x.strokeStyle = tone === 'bad' ? '#B24A3A' : '#344B68'; x.lineWidth = 6;
  x.beginPath(); x.roundRect ? x.roundRect(10, 10, 108, 84, 30) : x.rect(10, 10, 108, 84); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(48, 91); x.lineTo(60, 120); x.lineTo(74, 91); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = tone === 'bad' ? '#F6D9D2' : tone === 'good' ? '#DDF3D2' : '#FAF6EE'; x.fillRect(50, 86, 22, 8);
  x.font = '52px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#344B68'; x.fillText(emoji, 64, 54);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  m = new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false, toneMapped: false }); MATS.set(k, m); return m;
}
export function makeBubble(s = 0.8) { const sp = new THREE.Sprite(mat('💬')); sp.scale.set(s, s, 1); sp.renderOrder = 6; sp.visible = false; sp.userData.k = ''; return sp; }
export function setBubble(sp, emoji, tone = '') { if (!emoji) { sp.visible = false; return; } const k = emoji + tone; if (sp.userData.k !== k) { sp.userData.k = k; sp.material = mat(emoji, tone); } sp.visible = true; }
