// Handcrafted-looking procedural textures painted on canvases at startup.
import * as THREE from 'three';
import { rng } from './util.js';

const cache = {};
let maxAniso = 4;
export function setAniso(a) { maxAniso = a; }

function canvas(w, h = w) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function tex(c, repeat = true, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = maxAniso;
  t.needsUpdate = true;
  return t;
}
function noise(g, w, h, r, n, a, colors) {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = a * r();
    g.fillStyle = colors[(r() * colors.length) | 0];
    const s = 1 + r() * 3;
    g.fillRect(r() * w, r() * h, s, s);
  }
  g.globalAlpha = 1;
}
function blotches(g, w, h, r, n, color, size, a) {
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, s = size * (0.3 + r());
    const gr = g.createRadialGradient(x, y, 0, x, y, s);
    gr.addColorStop(0, color.replace('A', (a * (0.4 + r() * 0.6)).toFixed(3)));
    gr.addColorStop(1, color.replace('A', '0'));
    g.fillStyle = gr; g.fillRect(x - s, y - s, s * 2, s * 2);
  }
}
function crack(g, r, x, y, len, w) {
  g.strokeStyle = 'rgba(20,16,14,0.55)'; g.lineWidth = w; g.beginPath(); g.moveTo(x, y);
  let a = r() * Math.PI * 2;
  for (let i = 0; i < len; i++) { a += (r() - 0.5) * 1.2; x += Math.cos(a) * 6; y += Math.sin(a) * 6; g.lineTo(x, y); }
  g.stroke();
}

const makers = {
  concrete() {
    const c = canvas(512), g = c.getContext('2d'), r = rng(11);
    g.fillStyle = '#9a948a'; g.fillRect(0, 0, 512, 512);
    blotches(g, 512, 512, r, 40, 'rgba(70,64,58,A)', 60, 0.25);
    blotches(g, 512, 512, r, 30, 'rgba(190,180,165,A)', 50, 0.2);
    noise(g, 512, 512, r, 9000, 0.35, ['#6b655d', '#bdb4a6', '#857e73']);
    g.strokeStyle = 'rgba(40,36,32,0.45)'; g.lineWidth = 2;
    g.strokeRect(1, 1, 510, 510); g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 512); g.moveTo(0, 256); g.lineTo(512, 256); g.stroke();
    for (let i = 0; i < 5; i++) crack(g, r, r() * 512, r() * 512, 10 + r() * 14, 1.2);
    return tex(c);
  },
  asphalt() {
    const c = canvas(512), g = c.getContext('2d'), r = rng(12);
    g.fillStyle = '#4a4650'; g.fillRect(0, 0, 512, 512);
    blotches(g, 512, 512, r, 50, 'rgba(25,22,30,A)', 70, 0.3);
    noise(g, 512, 512, r, 16000, 0.5, ['#2c2932', '#6c6774', '#58535e', '#7b7480']);
    for (let i = 0; i < 8; i++) crack(g, r, r() * 512, r() * 512, 8 + r() * 20, 1.5);
    // tar patches
    g.fillStyle = 'rgba(20,18,24,0.35)';
    for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 40, 8 + r() * 20, r() * 3, 0, 7); g.fill(); }
    return tex(c);
  },
  brick() {
    const c = canvas(512), g = c.getContext('2d'), r = rng(13);
    g.fillStyle = '#5a3a30'; g.fillRect(0, 0, 512, 512);
    const bw = 64, bh = 28;
    for (let y = 0; y < 512 / bh + 1; y++) for (let x = -1; x < 512 / bw + 1; x++) {
      const ox = (y % 2) * bw / 2;
      const hue = 8 + r() * 14, l = 32 + r() * 14;
      g.fillStyle = `hsl(${hue},${45 + r() * 15}%,${l}%)`;
      g.fillRect(x * bw + ox + 2, y * bh + 2, bw - 4, bh - 4);
    }
    noise(g, 512, 512, r, 7000, 0.3, ['#2a1a16', '#a0705a']);
    blotches(g, 512, 512, r, 16, 'rgba(30,24,22,A)', 90, 0.35);
    return tex(c);
  },
  farwin() { return farWindows(); },
  // radial falloff for light pools and halos
  lightpool() { const c = canvas(128), g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.45)'); gr.addColorStop(0.7, 'rgba(255,255,255,0.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = '#000'; g.fillRect(0, 0, 128, 128); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return tex(c, false); },
  facade() { return facade(14, ['#c9774a', '#b25d3d', '#8f4c3a'], '#3a2a2a'); },
  facade2() { return facade(15, ['#5e7f8c', '#4d6a78', '#6b8e93'], '#283840'); },
  facade3() { return facade(16, ['#d8b25a', '#c69a44', '#e0c070'], '#4a3a20'); },
  facade4() { return facade(17, ['#8a6a9c', '#76588a', '#9a7aac'], '#2d2238'); },
  metal() {
    const c = canvas(256), g = c.getContext('2d'), r = rng(18);
    g.fillStyle = '#7a7d80'; g.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 16) {
      const gr = g.createLinearGradient(x, 0, x + 16, 0);
      gr.addColorStop(0, '#5b5e62'); gr.addColorStop(0.5, '#a3a7ab'); gr.addColorStop(1, '#5b5e62');
      g.fillStyle = gr; g.fillRect(x, 0, 16, 256);
    }
    blotches(g, 256, 256, r, 26, 'rgba(150,70,30,A)', 40, 0.55);
    noise(g, 256, 256, r, 3000, 0.4, ['#3c2a20', '#9a5a2a']);
    return tex(c);
  },
  rust() {
    const c = canvas(256), g = c.getContext('2d'), r = rng(19);
    g.fillStyle = '#7a4a2a'; g.fillRect(0, 0, 256, 256);
    blotches(g, 256, 256, r, 40, 'rgba(160,90,40,A)', 40, 0.6);
    blotches(g, 256, 256, r, 30, 'rgba(40,30,28,A)', 30, 0.5);
    noise(g, 256, 256, r, 5000, 0.5, ['#3a2216', '#c0702e', '#5a3a2a']);
    // rivets
    g.fillStyle = '#2a1d16';
    for (let y = 8; y < 256; y += 64) for (let x = 8; x < 256; x += 32) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
    return tex(c);
  },
  wood() {
    const c = canvas(256), g = c.getContext('2d'), r = rng(20);
    for (let y = 0; y < 256; y += 32) {
      g.fillStyle = `hsl(${28 + r() * 8},${40 + r() * 15}%,${38 + r() * 10}%)`; g.fillRect(0, y, 256, 32);
      g.strokeStyle = 'rgba(40,24,12,0.35)';
      for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0, y + r() * 32); g.bezierCurveTo(80, y + r() * 32, 170, y + r() * 32, 256, y + r() * 32); g.stroke(); }
      g.fillStyle = '#2a1a10'; g.fillRect(0, y, 256, 2);
      g.beginPath(); g.arc(12, y + 16, 2, 0, 7); g.arc(244, y + 16, 2, 0, 7); g.fill();
    }
    return tex(c);
  },
  plywood() {
    const c = canvas(256), g = c.getContext('2d'), r = rng(21);
    g.fillStyle = '#c9a26a'; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = 'rgba(120,80,40,0.25)';
    for (let i = 0; i < 40; i++) { g.beginPath(); const y = r() * 256; g.moveTo(0, y); g.bezierCurveTo(90, y + r() * 20 - 10, 160, y + r() * 20 - 10, 256, y); g.stroke(); }
    blotches(g, 256, 256, r, 10, 'rgba(60,40,30,A)', 40, 0.25);
    g.fillStyle = 'rgba(20,18,16,0.18)';
    for (let i = 0; i < 20; i++) g.fillRect(r() * 256, r() * 256, 30 + r() * 60, 2); // wheel scuffs
    return tex(c);
  },
  dirt() {
    const c = canvas(256), g = c.getContext('2d'), r = rng(22);
    g.fillStyle = '#6e5a3e'; g.fillRect(0, 0, 256, 256);
    blotches(g, 256, 256, r, 30, 'rgba(90,110,50,A)', 40, 0.4);
    noise(g, 256, 256, r, 6000, 0.6, ['#4a3a28', '#8e7650', '#5d6a34']);
    return tex(c);
  },
  tile() {
    const c = canvas(256), g = c.getContext('2d'), r = rng(23);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      g.fillStyle = (x + y) % 2 ? '#d9d0c0' : '#3f8a86';
      g.fillRect(x * 32, y * 32, 32, 32);
    }
    blotches(g, 256, 256, r, 20, 'rgba(60,50,40,A)', 50, 0.3);
    g.strokeStyle = 'rgba(30,30,30,0.3)';
    for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, 256); g.moveTo(0, i * 32); g.lineTo(256, i * 32); g.stroke(); }
    return tex(c);
  },
  hazard() {
    const c = canvas(128), g = c.getContext('2d');
    g.fillStyle = '#f2c230'; g.fillRect(0, 0, 128, 128);
    g.fillStyle = '#1d1b1a';
    for (let i = -4; i < 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + 16, 0); g.lineTo(i * 32 + 144, 128); g.lineTo(i * 32 + 128, 128); g.fill(); }
    return tex(c);
  },
  canal() {
    const c = canvas(512), g = c.getContext('2d'), r = rng(24);
    g.fillStyle = '#8c8f86'; g.fillRect(0, 0, 512, 512);
    noise(g, 512, 512, r, 9000, 0.4, ['#6a6d66', '#a9ab9f']);
    for (let i = 0; i < 26; i++) { // water streaks
      const x = r() * 512; const gr = g.createLinearGradient(x, 0, x, 512);
      gr.addColorStop(0, 'rgba(40,60,50,0.35)'); gr.addColorStop(1, 'rgba(40,60,50,0)');
      g.fillStyle = gr; g.fillRect(x, 0, 4 + r() * 10, 300 + r() * 200);
    }
    g.strokeStyle = 'rgba(40,40,36,0.4)'; g.lineWidth = 3; g.strokeRect(0, 0, 512, 512);
    return tex(c);
  },
  grass() {
    const c = canvas(256), g = c.getContext('2d'), r = rng(25);
    g.fillStyle = '#4f6e2e'; g.fillRect(0, 0, 256, 256);
    noise(g, 256, 256, r, 8000, 0.7, ['#3a5a20', '#6d8e3a', '#8aa44a', '#2f4a1a']);
    return tex(c);
  },
  car() {
    const c = canvas(256), g = c.getContext('2d'), r = rng(26);
    const cols = ['#b8432f', '#2f6db8', '#d4b23a', '#3a8f55', '#7a4ab0'];
    for (let y = 0; y < 4; y++) {
      g.fillStyle = cols[(r() * cols.length) | 0]; g.fillRect(0, y * 64, 256, 64);
      g.fillStyle = 'rgba(30,40,50,0.8)'; g.fillRect(40, y * 64 + 10, 70, 22); g.fillRect(130, y * 64 + 10, 70, 22);
      g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(50, y * 64 + 58, 12, 0, 7); g.arc(200, y * 64 + 58, 12, 0, 7); g.fill();
    }
    blotches(g, 256, 256, r, 40, 'rgba(120,60,30,A)', 30, 0.6);
    return tex(c);
  },
  crate() {
    const c = canvas(128), g = c.getContext('2d'), r = rng(27);
    g.fillStyle = '#a8743a'; g.fillRect(0, 0, 128, 128);
    noise(g, 128, 128, r, 1500, 0.3, ['#6e4a22', '#c08a4a']);
    g.strokeStyle = '#5a3a1a'; g.lineWidth = 10; g.strokeRect(5, 5, 118, 118);
    g.lineWidth = 8; g.beginPath(); g.moveTo(8, 8); g.lineTo(120, 120); g.stroke();
    return tex(c, false);
  },
  junkcrate() {
    const c = canvas(128), g = c.getContext('2d'), r = rng(28);
    g.fillStyle = '#4f6a7a'; g.fillRect(0, 0, 128, 128);
    blotches(g, 128, 128, r, 14, 'rgba(150,80,30,A)', 30, 0.7);
    g.strokeStyle = '#2a3a44'; g.lineWidth = 8; g.strokeRect(4, 4, 120, 120);
    g.fillStyle = '#f2c230'; g.font = 'bold 30px sans-serif'; g.textAlign = 'center'; g.fillText('HEAVY', 64, 74);
    return tex(c, false);
  },
  cracked() {
    const c = canvas(256), g = c.getContext('2d'), r = rng(29);
    g.fillStyle = '#8a8378'; g.fillRect(0, 0, 256, 256);
    noise(g, 256, 256, r, 4000, 0.4, ['#5a554e', '#b0a898']);
    g.lineWidth = 3;
    for (let i = 0; i < 14; i++) crack(g, r, 128, 128, 14 + r() * 10, 2.5);
    g.strokeStyle = '#f2c230'; g.lineWidth = 6; g.setLineDash([16, 10]); g.strokeRect(6, 6, 244, 244);
    return tex(c, false);
  },
  shutter() {
    const c = canvas(256), g = c.getContext('2d'), r = rng(30);
    for (let y = 0; y < 256; y += 12) {
      const gr = g.createLinearGradient(0, y, 0, y + 12);
      gr.addColorStop(0, '#9aa0a2'); gr.addColorStop(1, '#5d6264');
      g.fillStyle = gr; g.fillRect(0, y, 256, 12);
    }
    blotches(g, 256, 256, r, 20, 'rgba(140,70,30,A)', 30, 0.5);
    graffitiTag(g, r, 128, 120, 'GALLERIA', 34, ['#ff4fa3', '#3ff2d6']);
    return tex(c, false);
  },
};

// Distant tower windows: 8m x 8m tile, 4x4 windows, ~third of them lit warm.
// The top row is plain wall so roofs can sample a flat colour.
function farWindows() {
  const c = canvas(256), g = c.getContext('2d'), r = rng(77);
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    const lit = r() < 0.32, px = x * 64 + 14, py = y * 64 + 18;
    g.fillStyle = lit ? (r() < 0.5 ? '#ffd27a' : '#ffb35c') : (r() < 0.5 ? '#4a4566' : '#3c3858');
    g.fillRect(px, py, 36, 34);
  }
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 14);
  return tex(c);
}

function facade(seed, walls, trim) {
  const c = canvas(512), g = c.getContext('2d'), r = rng(seed);
  // glow map: black, with only the lit windows drawn (it becomes the facade's emissive map, so they bloom)
  const ce = canvas(512), ge = ce.getContext('2d'); ge.fillStyle = '#000'; ge.fillRect(0, 0, 512, 512);
  // 4m x 4m per tile: two floors, two windows
  g.fillStyle = walls[0]; g.fillRect(0, 0, 512, 512);
  blotches(g, 512, 512, r, 30, 'rgba(40,30,30,A)', 80, 0.25);
  noise(g, 512, 512, r, 6000, 0.25, walls);
  for (let fy = 0; fy < 2; fy++) for (let fx = 0; fx < 2; fx++) {
    const x = fx * 256 + 64, y = fy * 256 + 50, w = 128, h = 150;
    g.fillStyle = trim; g.fillRect(x - 10, y - 10, w + 20, h + 26);
    const lit = r() < 0.35;
    const gr = g.createLinearGradient(0, y, 0, y + h);
    if (lit) { gr.addColorStop(0, '#ffd88a'); gr.addColorStop(1, '#f29a4a'); }
    else { gr.addColorStop(0, '#30405a'); gr.addColorStop(1, '#1c2436'); }
    g.fillStyle = gr; g.fillRect(x, y, w, h);
    if (lit) { ge.fillStyle = gr; ge.fillRect(x, y, w, h); }
    g.fillStyle = trim; g.fillRect(x + w / 2 - 4, y, 8, h); g.fillRect(x, y + h / 2 - 4, w, 8);
    ge.fillStyle = '#000'; ge.fillRect(x + w / 2 - 4, y, 8, h); ge.fillRect(x, y + h / 2 - 4, w, 8);
    if (!lit && r() < 0.5) { g.fillStyle = 'rgba(200,220,255,0.15)'; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x + w * 0.6, y); g.lineTo(x + w * 0.8, y); g.lineTo(x + w * 0.2, y + h); g.fill(); }
    if (r() < 0.3) { g.fillStyle = 'rgba(30,20,18,0.85)'; g.fillRect(x, y, w, h * 0.4); ge.fillStyle = 'rgba(0,0,0,0.85)'; ge.fillRect(x, y, w, h * 0.4); } // blinds
  }
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, 248, 512, 10); g.fillRect(0, 504, 512, 8);
  const t = tex(c); t.userData.glow = tex(ce);
  return t;
}

export function graffitiTag(g, r, cx, cy, text, size, cols) {
  g.save(); g.translate(cx, cy); g.rotate((r() - 0.5) * 0.25);
  g.font = `900 ${size}px "Arial Black", Impact, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round';
  g.lineWidth = size * 0.35; g.strokeStyle = '#141018'; g.strokeText(text, 0, 0);
  const gr = g.createLinearGradient(0, -size / 2, 0, size / 2);
  gr.addColorStop(0, cols[0]); gr.addColorStop(1, cols[1]);
  g.lineWidth = size * 0.12; g.strokeStyle = '#fff'; g.strokeText(text, 0, 0);
  g.fillStyle = gr; g.fillText(text, 0, 0);
  // drips
  g.fillStyle = cols[1];
  for (let i = 0; i < 6; i++) { const x = (r() - 0.5) * size * text.length * 0.5; g.fillRect(x, size * 0.3, 3, 6 + r() * size * 0.6); }
  g.restore();
}

const TAGS = ['KIP', 'MOXIE', 'REBOUND', 'CLANK', 'SCRAP', 'BOING!', 'GUTTER', 'RAD', 'NO BOTS', 'ROLL ON'];
export function graffiti(seed) {
  const key = 'graf' + seed;
  if (cache[key]) return cache[key];
  const c = canvas(512, 256), g = c.getContext('2d'), r = rng(seed * 7 + 3);
  g.clearRect(0, 0, 512, 256);
  const pal = [['#ff4fa3', '#ffd23f'], ['#3ff2d6', '#2f6dff'], ['#b6ff3f', '#1fa84a'], ['#ff8a2f', '#ff2f4f'], ['#c77dff', '#3ff2d6']];
  // background splats
  for (let i = 0; i < 3; i++) { g.fillStyle = pal[(r() * 5) | 0][0] + '55'; g.beginPath(); g.ellipse(80 + r() * 350, 60 + r() * 140, 60 + r() * 60, 30 + r() * 40, r(), 0, 7); g.fill(); }
  graffitiTag(g, r, 256, 120, TAGS[seed % TAGS.length], 70 + r() * 20, pal[seed % pal.length]);
  if (r() < 0.6) graffitiTag(g, r, 100 + r() * 300, 210, TAGS[(seed + 3) % TAGS.length], 30, pal[(seed + 2) % pal.length]);
  const t = tex(c, false);
  cache[key] = t;
  return t;
}

export function signTexture(text, bg, fg, w = 512, h = 128, font = 'Impact') {
  const c = canvas(w, h), g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16);
  g.fillStyle = fg; g.font = `900 ${h * 0.55}px ${font}, "Arial Black", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, w / 2, h / 2 + 4);
  return tex(c, false);
}

export function gradientMap() {
  if (cache.grad) return cache.grad;
  const data = new Uint8Array([70, 140, 200, 255]);
  const t = new THREE.DataTexture(data, 4, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true;
  cache.grad = t; return t;
}

export function get(name) {
  if (!cache[name]) cache[name] = makers[name]();
  return cache[name];
}
