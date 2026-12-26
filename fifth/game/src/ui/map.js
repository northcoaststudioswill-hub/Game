// The whole land on one sheet of paper: 3 km wide, 40 km long, hills shaded from the real height function, your line in red, a small picture at every landing. Sideways on a wide screen, upright on a phone held upright. (Echo)
const LEN = 40000, WIDE = 3000, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hash = n => { const s = Math.sin(n * 91.7) * 4375.85; return s - Math.floor(s); };
const INK = { wheat: [222, 189, 110], grass: [186, 184, 120], meadow: [178, 186, 120], forest: [104, 126, 88], rock: [178, 164, 142], ice: [226, 234, 236], snow: [232, 236, 236], water: [96, 140, 156], sea: [84, 130, 150], road: [214, 200, 168], sand: [232, 212, 164], field: [206, 176, 112], earth: [178, 140, 96], town: [196, 128, 100] };
export function createMap(G, cv, pins) {
  let relief = null, W = 0, H = 0, key = '', t = 0; const c = cv.getContext('2d');
  // where a point of the land lies on the paper: a gentle fold in the strip, so forty kilometres fit and look like a journey
  const at = (x, z) => { const u = clamp(-z / LEN, 0, 1), up = H > W, L = up ? H : W, B = up ? W : H, m = up ? .27 : .24, e = up ? .13 : .06, s = (m + u * (1 - m - e)) * L, mid = B * (up ? .56 : .56) + Math.sin(u * 5.2 + .4) * B * (up ? .1 : .13), q = mid + clamp(x / WIDE, -.6, .6) * B * (up ? .5 : .36); return up ? [q, L - s] : [s, up ? 0 : q]; };
  function paint() {
    const up = H > W, L = up ? H : W, B = up ? W : H, k = Math.max(1, Math.round(L / 560)), n = Math.ceil(L / k), b = Math.ceil(B / k), o = relief = document.createElement('canvas'); o.width = up ? b : n; o.height = up ? n : b; const q = o.getContext('2d'), im = q.createImageData(o.width, o.height), d = im.data, land = G.land, m = up ? .27 : .24, e = up ? .13 : .06, half = up ? .5 : .36;
    for (let i = 0; i < n; i++) { const s = i / n, u = (s - m) / (1 - m - e), z = -u * LEN, mid = .56 + Math.sin(clamp(u, 0, 1) * 5.2 + .4) * (up ? .1 : .13); for (let j = 0; j < b; j++) {
      const v = (j / b - mid) / half, x = v * WIDE, edge = Math.max(Math.abs(v) - .5, u < 0 ? -u * 12 : 0, u > 1 ? 0 : 0), px = up ? (n - 1 - i) * b + j : j * n + i; let r = 205, g = 191, a = 156; const sea = u > 1 || (u > .985 && Math.sin(v * 9) * .006 + u > .99);
      if (sea) { const f = .93 + .05 * Math.sin(i * .9 + Math.sin(j * .13) * 3); r = 120 * f; g = 158 * f; a = 166 * f; } else if (edge < .16) { const h = land.height(x, z), hx = land.height(x + 40, z), hz = land.height(x, z - 60), li = clamp(1 + ((h - hx) * .010 + (h - hz) * .008), .52, 1.42), I = INK[land.kind(x, z)] || INK.grass, p = .62 * (1 - Math.max(0, edge) / .16); r = (r * (1 - p) + I[0] * p) * li; g = (g * (1 - p) + I[1] * p) * li; a = (a * (1 - p) + I[2] * p) * li; if (edge > 0) { const w = 1 - edge / .16; r = 205 + (r - 205) * w; g = 191 + (g - 191) * w; a = 156 + (a - 156) * w; } }
      const gr = 1 + (hash(i * 7.1 + j * 131.7) - .5) * .045; d[px * 4] = r * gr; d[px * 4 + 1] = g * gr; d[px * 4 + 2] = a * gr; d[px * 4 + 3] = 255; } }
    q.putImageData(im, 0, 0);
  }
  const M = {
    at, draw() {
      const w = cv.clientWidth || innerWidth, h = cv.clientHeight || innerHeight, r = Math.min(2, devicePixelRatio || 1), k = w + 'x' + h; if (k !== key) { key = k; W = w; H = h; cv.width = w * r; cv.height = h * r; paint(); } c.setTransform(r, 0, 0, r, 0, 0); c.imageSmoothingEnabled = true; c.drawImage(relief, 0, 0, W, H); const S = G.save.data, L = S.line || [], up = H > W;
      // folds of the paper
      for (let i = 1; i < 6; i++) { const f = i / 6 * (up ? H : W), g = up ? c.createLinearGradient(0, f - 9, 0, f + 9) : c.createLinearGradient(f - 9, 0, f + 9, 0); g.addColorStop(0, 'rgba(28,36,44,0)'); g.addColorStop(.48, 'rgba(28,36,44,.13)'); g.addColorStop(.52, 'rgba(255,250,235,.28)'); g.addColorStop(1, 'rgba(255,250,235,0)'); c.fillStyle = g; up ? c.fillRect(0, f - 9, W, 18) : c.fillRect(f - 9, 0, 18, H); }
      c.fillStyle = 'rgba(28,36,44,.92)'; c.strokeStyle = 'rgba(214,201,168,.85)'; c.lineWidth = 5; c.lineJoin = 'round'; c.font = `500 ${Math.max(13, Math.min(W, H) * .021)}px Jos`; c.textAlign = 'center'; ['The wheat', 'The wall', 'The front', 'The coast'].forEach((n, i) => { const [x, y] = at(up ? 1050 : 1620, -(i + .5) * 10000); const X = clamp(x, 50, W - 50), Y = up ? y : Math.min(H - 12, y + 26); c.strokeText(n, X, Y); c.fillText(n, X, Y); });
      // your line: dots on foot, red in the air
      c.lineWidth = 2.5; c.lineCap = 'round'; c.strokeStyle = c.fillStyle = '#d8432b'; let p = at(0, -60); c.beginPath(); c.moveTo(...p); L.forEach((l, i) => { const e = at(l.x, l.z), q = [(p[0] + e[0]) / 2 + (hash(i) - .5) * 18, (p[1] + e[1]) / 2 - 12 * (up ? 0 : 1)]; c.quadraticCurveTo(q[0], q[1], e[0], e[1]); p = e; }); c.stroke(); for (const l of [{ x: 0, z: -60 }, ...L]) { const e = at(l.x, l.z); c.beginPath(); c.arc(e[0], e[1], 4.5, 0, 7); c.fill(); }
      M.here = p; const shown = L.map((l, i) => [l, i]).filter(q => q[0].img), pick = shown.length > 7 ? shown.filter((q, i) => i % Math.ceil(shown.length / 7) === 0 || i === shown.length - 1) : shown; pins.replaceChildren(...pick.map(([l, i]) => { const e = document.createElement('div'), [x, y] = at(l.x, l.z); e.className = 'pin'; e.style.left = clamp(x, 60, W - 60) + 'px'; e.style.top = Math.max(up ? 90 : 130, y) + 'px'; e.style.setProperty('--a', ((hash(i + 3) - .5) * 12).toFixed(1) + 'deg'); e.innerHTML = `<img alt="" src="${l.img}">Day ${l.day}`; return e; }));
    },
    frame(dt) { t += dt; const k = (cv.clientWidth || innerWidth) + 'x' + (cv.clientHeight || innerHeight); if (k !== key) M.draw(); },
  };
  return M;
}
