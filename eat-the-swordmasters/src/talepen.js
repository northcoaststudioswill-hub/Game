// Writing with one finger in wet sand. Hers is neat, leans, and presses on the last letter as if it might get away. Yours goes in all directions.
import * as THREE from 'three';
// each letter: how wide it is, then its strokes, drawn from the bottom left of a box one high. Points are joined with curves unless two are the same
const A = {
  A: [0.62, [0, 0, 0.3, 1, 0.3, 1, 0.62, 0], [0.12, 0.36, 0.5, 0.36]],
  B: [0.52, [0.02, 0, 0.02, 1], [0.02, 1, 0.5, 0.94, 0.42, 0.56, 0.04, 0.52, 0.04, 0.52, 0.56, 0.5, 0.52, 0.02, 0.02, 0]],
  C: [0.56, [0.55, 0.84, 0.3, 1.02, 0.02, 0.76, 0.02, 0.26, 0.28, -0.03, 0.56, 0.16]],
  D: [0.56, [0.03, 0, 0.03, 1], [0.03, 1, 0.5, 0.92, 0.62, 0.44, 0.42, 0.06, 0.03, 0]],
  E: [0.48, [0.48, 0.98, 0.03, 1, 0.03, 1, 0.03, 0, 0.03, 0, 0.5, 0.02], [0.03, 0.52, 0.4, 0.53]],
  F: [0.46, [0.48, 1, 0.03, 0.98, 0.03, 0.98, 0.03, 0], [0.03, 0.52, 0.38, 0.53]],
  G: [0.6, [0.56, 0.84, 0.3, 1.02, 0.02, 0.76, 0.02, 0.24, 0.3, -0.03, 0.58, 0.16, 0.58, 0.44, 0.58, 0.44, 0.34, 0.44]],
  H: [0.56, [0.03, 1, 0.03, 0], [0.55, 1, 0.55, 0], [0.03, 0.5, 0.55, 0.53]],
  I: [0.12, [0.06, 1, 0.06, 0]],
  J: [0.44, [0.42, 1, 0.42, 0.22, 0.24, -0.04, 0.0, 0.16]],
  K: [0.54, [0.03, 1, 0.03, 0], [0.52, 1, 0.06, 0.46, 0.06, 0.46, 0.56, 0]],
  L: [0.44, [0.03, 1, 0.03, 0.02, 0.03, 0.02, 0.46, 0]],
  M: [0.7, [0.02, 0, 0.1, 1, 0.1, 1, 0.36, 0.34, 0.36, 0.34, 0.62, 1, 0.62, 1, 0.7, 0]],
  N: [0.56, [0.03, 0, 0.03, 1, 0.03, 1, 0.54, 0, 0.54, 0, 0.54, 1]],
  O: [0.62, [0.3, 1, 0.02, 0.8, 0.01, 0.22, 0.32, -0.02, 0.62, 0.24, 0.6, 0.8, 0.28, 1]],
  P: [0.5, [0.03, 0, 0.03, 1], [0.03, 1, 0.52, 0.96, 0.52, 0.5, 0.03, 0.46]],
  Q: [0.64, [0.3, 1, 0.02, 0.8, 0.01, 0.22, 0.32, -0.02, 0.62, 0.24, 0.6, 0.8, 0.28, 1], [0.4, 0.24, 0.68, -0.1]],
  R: [0.56, [0.03, 0, 0.03, 1], [0.03, 1, 0.52, 0.98, 0.5, 0.52, 0.05, 0.48, 0.05, 0.48, 0.6, 0]],
  S: [0.5, [0.48, 0.86, 0.26, 1.03, 0.02, 0.8, 0.22, 0.54, 0.5, 0.3, 0.28, -0.03, 0.0, 0.14]],
  T: [0.56, [0, 0.97, 0.58, 1], [0.29, 0.98, 0.29, 0]],
  U: [0.56, [0.02, 1, 0.02, 0.24, 0.28, -0.05, 0.54, 0.24, 0.55, 1]],
  V: [0.58, [0, 1, 0.28, 0, 0.28, 0, 0.58, 1]],
  W: [0.8, [0, 1, 0.2, 0, 0.2, 0, 0.4, 0.68, 0.4, 0.68, 0.6, 0, 0.6, 0, 0.82, 1]],
  X: [0.56, [0.02, 1, 0.56, 0], [0.54, 1, 0, 0]],
  Y: [0.56, [0, 1, 0.28, 0.5], [0.58, 1, 0.24, 0]],
  Z: [0.54, [0.02, 0.98, 0.54, 1, 0.54, 1, 0, 0, 0, 0, 0.56, 0.02]],
  '.': [0.14, [0.05, 0.03, 0.1, 0.03]],
  ' ': [0.3],
}; // prettier-ignore
// no more than n letters to a line, however it was handed over
export const wrap = (L, n) =>
  L.flatMap((l) => {
    const o = [];
    for (const w of l.split(' ')) {
      const k = o.length - 1;
      if (k >= 0 && (o[k] + ' ' + w).length <= n) o[k] += ' ' + w;
      else o.push(w);
    }
    return o;
  });
export const wide = (l) => [...l].reduce((a, c) => a + ((A[c] || A[' '])[0] + 0.2), 0);
// a transparent picture of the words: { tex, w, h } in letters
export function sand(lines, { yours = false, dark = '#a06a4c', light = '#fff6e2', px = 84 } = {}) {
  let s = [...lines.join('')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7);
  const R = () => ((s = (s * 16807) % 2147483647), s / 2147483647 - 0.5),
    j = yours ? 1 : 0.12,
    LH = yours ? 1.62 : 1.5,
    W = Math.max(1, ...lines.map(wide)) + 1.0,
    H = lines.length * LH + 0.5,
    cv = document.createElement('canvas'),
    q = cv.getContext('2d');
  cv.width = Math.ceil(W * px);
  cv.height = Math.ceil(H * px);
  q.lineCap = q.lineJoin = 'round';
  const P = [];
  lines.forEach((l, i) => {
    let x = (W - wide(l)) / 2 + 0.1 + R() * 0.3;
    const y0 = 0.35 + (i + 1) * LH - 0.42;
    [...l].forEach((c, n) => {
      const [w, ...S] = A[c] || A[' '],
        k = 1 + R() * 0.34 * j,
        rot = R() * 0.5 * j,
        dy = R() * 0.34 * j,
        end = !yours && n === l.length - 1,
        lean = yours ? R() * 0.2 : 0.14;
      for (const g of S) {
        const T = [];
        for (let t = 0; t < g.length; t += 2) {
          const u = g[t] * k + R() * 0.09 * j,
            v = g[t + 1] * k + R() * 0.09 * j,
            a = u + v * lean;
          T.push([
            (x + a * Math.cos(rot) - v * Math.sin(rot) * 0.5) * px,
            (y0 + dy - v * Math.cos(rot) - a * Math.sin(rot)) * px,
          ]);
        }
        P.push([T, (end ? 0.19 : 0.145) * (yours ? 1.15 + R() * 0.3 : 1)]);
      }
      x += w * k + 0.2;
    });
  });
  const draw = (col, dx, dy, grow) => {
    q.strokeStyle = col;
    for (const [T, w] of P) {
      q.lineWidth = (w + grow) * px;
      q.beginPath();
      q.moveTo(T[0][0] + dx, T[0][1] + dy);
      for (let i = 1; i < T.length; i++) {
        const [a, b] = T[i],
          [c, d] = T[i + 1] || T[i],
          corner = T[i + 1] && Math.hypot(a - c, b - d) < px * 0.16; // two points on top of each other are a corner
        if (corner || i === T.length - 1) q.lineTo(a + dx, b + dy);
        else q.quadraticCurveTo(a + dx, b + dy, (a + c) / 2 + dx, (b + d) / 2 + dy);
      }
      q.stroke();
    }
  };
  // the sand pushed up on the far side, then the groove
  draw(light, px * 0.05, px * 0.06, 0.07);
  draw(dark, 0, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = 8;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  return { tex, w: W, h: H };
}
// lying flat, u world units to a letter
export function decal(lines, u, o = {}) {
  const s = sand(lines, o),
    m = new THREE.Mesh(
      new THREE.PlaneGeometry(s.w * u, s.h * u * (o.tall || 1)),
      new THREE.MeshBasicMaterial({ map: s.tex, transparent: true, depthWrite: false, toneMapped: false }),
    );
  m.rotation.x = -Math.PI / 2;
  m.userData.size = [s.w * u, s.h * u * (o.tall || 1)];
  return m;
}
