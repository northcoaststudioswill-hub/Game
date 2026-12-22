// The vent stack, close to (see inserts.js): the three things on it he stops to read. The lettering is the words'. OURS: how each is made
// and lit, and the date on the tag: they say one was chalked there, and that the same hand comes every nine days, so it is nine days ago.
import * as THREE from 'three';
import { watcherTexture } from './props.js';

export const STACKS = ({ std, mesh, box, tex, sheet, rnd }) => {
  const gilt = (r = 0.36) => std('#c2933c', { metalness: 0.65, roughness: r }), iron = () => std('#3b3d42', { metalness: 0.55, roughness: 0.5 });
  const cyl = (r, h, m, x, y, z, n = 20) => mesh(new THREE.CylinderGeometry(r, r, h, n), m, x, y, z);
  // the white of the stack: a wide curve, rain down it, and a gilt band
  const stack = (g, bands) => {
    const T = tex(1024, 1024, (c, w, h) => { c.fillStyle = '#e4dfd2'; c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const x = rnd() * w, y = rnd() * h, L = 60 + rnd() * 420, q = c.createLinearGradient(0, y, 0, y + L), a = rnd() * 0.09; q.addColorStop(0, `rgba(92,84,70,${a})`); q.addColorStop(1, 'rgba(92,84,70,0)'); c.fillStyle = q; c.fillRect(x, y, 1 + rnd() * 7, L); }
      for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${rnd() < 0.5 ? '70,64,54' : '255,252,244'},${rnd() * 0.12})`; c.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 3); } });
    const s = mesh(new THREE.CylinderGeometry(1.5, 1.5, 3.4, 96, 1, true, -0.9, 1.8), std('#ffffff', { map: T, roughness: 0.55 }), 0, 0.4, -1.5); s.castShadow = false; g.add(s);
    for (const y of bands) { const b = mesh(new THREE.TorusGeometry(1.51, 0.03, 12, 160), gilt(), 0, y, -1.5); b.rotation.x = Math.PI / 2; g.add(b); }
  };
  // a plate bent to it, let into a gilt frame, a rivet at each corner
  const plate = (g, w, h, y, lines) => {
    const T = tex(1536, Math.round(1536 * h / w), (c, W, H) => { c.fillStyle = '#2b2822'; c.fillRect(0, 0, W, H); for (let i = 0; i < 700; i++) { c.fillStyle = `rgba(${rnd() < 0.5 ? '0,0,0' : '214,176,106'},${rnd() * 0.07})`; c.fillRect(rnd() * W, rnd() * H, 6 + rnd() * 90, 1); } c.strokeStyle = '#d4b06a'; c.lineWidth = 7; c.strokeRect(34, 34, W - 68, H - 68); c.lineWidth = 2; c.strokeRect(50, 50, W - 100, H - 100);
      c.fillStyle = '#dcb970'; c.textAlign = 'center'; c.textBaseline = 'middle'; lines.forEach(([t, px], i) => { c.font = `600 ${px}px Georgia, serif`; c.letterSpacing = '6px'; c.fillText(t, W / 2, H / 2 + (i - (lines.length - 1) / 2) * px * 1.35); }); });
    const bend = (W, H, r, o) => new THREE.CylinderGeometry(r, r, H, 40, 1, true, -W / r / 2, W / r); const B = mesh(bend(w + 0.035, h + 0.035, 1.514), gilt(0.42), 0, y, -1.5), P = mesh(bend(w, h, 1.522), std('#ffffff', { map: T, metalness: 0.25, roughness: 0.5 }), 0, y, -1.5); P.castShadow = false; g.add(B, P);
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const a = sx * (w / 2 - 0.012) / 1.522, k = mesh(new THREE.SphereGeometry(0.0085, 14, 10), gilt(0.3), Math.sin(a) * 1.524, y + sy * (h / 2 - 0.012), Math.cos(a) * 1.524 - 1.5); k.scale.z = 0.6; g.add(k); }
  };
  return {
    // over the plate, the Watcher; the look goes up to it
    vent: ['day', (g) => { stack(g, [-0.36, 1.12]); plate(g, 0.74, 0.17, 0.06, [['AUTHORITY VENT', 112], ['SEALED BY THE COUNT', 78]]);
      const w = mesh(new THREE.CircleGeometry(0.29, 48), std('#ffffff', { map: watcherTexture(null), transparent: true, metalness: 0.35, roughness: 0.42 }), 0, 0.64, 0.014); w.castShadow = false; g.add(w);
      return [[[-0.34, -0.02, 1.2], [-0.12, 0.2, 1.72], [0, 0.17, 0], [0, 0.36, 0]]]; }],
    riser: ['day', (g) => { stack(g, [-0.3, 0.52]); plate(g, 0.78, 0.2, 0.1, [['DRAWN FROM RISER NINE', 96]]); return [[[-0.52, 0.02, 0.98], [-0.2, 0.08, 0.86], [0.02, 0.1, 0]]]; }],
    // a slate the size of a hand, wired to the rail
    tag: ['day', (g) => { const haze = tex(512, 512, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#aeb9bf'); q.addColorStop(0.5, '#9fb0a6'); q.addColorStop(1, '#5f7a55'); c.fillStyle = q; c.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const x = rnd() * w, y = h * (0.52 + rnd() * 0.5), r = 14 + rnd() * 34, d = c.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, `rgba(${rnd() < 0.5 ? '58,84,50' : '112,138,96'},.35)`); d.addColorStop(1, 'rgba(70,96,60,0)'); c.fillStyle = d; c.fillRect(x - r, y - r, r * 2, r * 2); } });
      const bk = new THREE.Mesh(new THREE.PlaneGeometry(5, 4), new THREE.MeshBasicMaterial({ map: haze })); bk.position.set(0, -0.1, -2.4); g.add(bk);
      const r = cyl(0.03, 3, iron(), 0, 0.3, 0); r.rotation.z = Math.PI / 2; g.add(r); g.add(cyl(0.032, 2, iron(), 0.42, -0.6, -0.01)); const r2 = cyl(0.02, 3, iron(), 0, -0.24, -0.01); r2.rotation.z = Math.PI / 2; g.add(r2);
      const H = new THREE.Group(); H.position.set(0, 0.3, 0); g.add(H); const wire = std('#8d8f92', { metalness: 0.7, roughness: 0.35 }); for (const [s, a] of [[-1, 0.1], [1, -0.12]]) { for (let k = 0; k < 2; k++) { const l = mesh(new THREE.TorusGeometry(0.034, 0.0016, 6, 28), wire, s * 0.055 + k * 0.004, 0, 0); l.rotation.y = Math.PI / 2 + a; H.add(l); } const d = cyl(0.0016, 0.056, wire, s * 0.055, -0.056, 0.022, 8); d.rotation.x = 0.35; H.add(d); }
      const T = tex(1024, 720, (c, w, h) => { c.fillStyle = '#3c4046'; c.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { c.fillStyle = `rgba(${rnd() < 0.5 ? '20,22,26' : '176,184,190'},${rnd() * 0.07})`; c.fillRect(rnd() * w, rnd() * h, 10 + rnd() * 160, 1 + rnd() * 3); } for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(210,216,220,${rnd() * 0.05})`; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, 40 + rnd() * 160, 10 + rnd() * 40, rnd() * 3, 0, 7); c.fill(); }
        c.fillStyle = 'rgba(236,240,242,.92)'; c.textBaseline = 'middle'; c.font = 'italic 500 168px Georgia, serif'; c.save(); c.translate(90, 190); c.rotate(-0.025); c.fillText('CHECKED', 0, 0); c.restore(); c.font = 'italic 500 128px Georgia, serif'; c.fillText('day 22', 100, 392); c.font = 'italic 600 170px Georgia, serif'; c.save(); c.translate(560, 560); c.rotate(-0.05); c.fillText('K.D.', 0, 0); c.restore(); c.fillStyle = '#23262a'; for (const x of [0.25, 0.75]) { c.beginPath(); c.arc(w * x, 44, 17, 0, 7); c.fill(); } });
      const S = new THREE.Group(); S.position.set(0, -0.16, 0.034); H.add(S); S.add(box(0.222, 0.158, 0.007, std('#2f3237', { roughness: 0.9 }), 0, 0, 0)); const f = mesh(new THREE.PlaneGeometry(0.22, 0.156), std('#ffffff', { map: T, roughness: 0.95 }), 0, 0, 0.0042); f.castShadow = false; S.add(f);
      const s = [[[-0.12, 0.2, 0.62], [-0.05, 0.17, 0.44], [0, 0.155, 0]]]; s.live = (t) => { H.rotation.x = Math.sin(t * 1.7) * 0.05 + Math.sin(t * 2.9) * 0.02; S.rotation.y = Math.sin(t * 1.3 + 1) * 0.06; }; return s; }],
  };
};
