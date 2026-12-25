// The picture book. Stop anything, walk round it, choose the paper and the inks, and print it. The picture is made at its own size,
// not the window's, and shown large and clean, because a page inside a page is not allowed to hand out files.
import { clamp, G } from './gfx.js';
import { place } from './theatre.js';
import { Reel, check } from './replay.js';
const rgb = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
// paper, then inks from light to dark, and one more ink for whatever is red or gold
export const PAPERS = [
  { id: 'none', name: 'As it was' },
  { id: 'low', name: 'Low tide', L: [0xfff4dc, 0x8fe3d2, 0x0f8f92, 0x1b0d2b], spot: 0xff3b2f },
  { id: 'abbey', name: 'Abbey', L: [0xffe9c8, 0xffa98c, 0xa82f58, 0x260a26], spot: 0xffe07a },
  { id: 'weir', name: 'Weir', L: [0xeeeaff, 0xa39bf2, 0x4a35b8, 0x140a33], spot: 0xff7fb4 },
  { id: 'deep', name: 'Lantern', L: [0xbff3e2, 0x2f8f93, 0x0e3f55, 0x071a2c], spot: 0xffc93d },
  { id: 'sun', name: 'Red sun', L: [0xfff1d8, 0xffa07a, 0xe8372b, 0x3a0a1e], spot: 0xffc400 },
  { id: 'news', name: 'Newspaper', L: [0xf3ead6, 0xc6b9a2, 0x6a5f58, 0x1c1720], spot: 0xc21d3a },
];
export const BORDERS = [
  { id: 'plain', name: 'Plain edge' },
  { id: 'ticket', name: 'Ticket' },
  { id: 'tide', name: 'Tide' },
  { id: 'none', name: 'No edge' },
];
export const SHAPES = [
  { id: 'wide', name: 'Wide', w: 1600, h: 900 },
  { id: 'square', name: 'Square', w: 1200, h: 1200 },
  { id: 'tall', name: 'Tall', w: 1080, h: 1440 },
];
// the picture in three inks and a spot. Flat stays flat: tones snap to the nearest ink, with a hair of softness at the edge
export function press(d, w, h, P) {
  if (!P.L) return;
  const I = P.L.map(rgb),
    S = rgb(P.spot),
    off = Math.max(1, Math.round(w / 700)),
    src = new Uint8ClampedArray(d);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4,
        r = src[i],
        g = src[i + 1],
        b = src[i + 2],
        l = (0.32 * r + 0.55 * g + 0.13 * b) / 255,
        t = clamp((1 - l) * 3.25 - 0.18, 0, 3),
        k = Math.min(2, t | 0),
        u = clamp((t - k - 0.42) / 0.16, 0, 1);
      let R = I[k][0] + (I[k + 1][0] - I[k][0]) * u,
        G0 = I[k][1] + (I[k + 1][1] - I[k][1]) * u,
        B = I[k][2] + (I[k + 1][2] - I[k][2]) * u;
      // the extra ink never quite lines up with the others
      const j = (Math.max(0, y - off) * w + Math.max(0, x - off)) * 4,
        r2 = src[j],
        g2 = src[j + 1],
        b2 = src[j + 2],
        hot = r2 > 205 && b2 < 105 && r2 - b2 > 130 && (g2 < 95 || g2 > 165) ? 1 : 0;
      if (hot && l > 0.16) ((R = S[0]), (G0 = S[1]), (B = S[2]));
      d[i] = R;
      d[i + 1] = G0;
      d[i + 2] = B;
    }
}
// margins, edges and the name plate, in the lettering of the game
export function finish(q, w, h, o) {
  const P = PAPERS.find((p) => p.id === o.paper) || PAPERS[0],
    paper = P.L ? '#' + P.L[0].toString(16).padStart(6, '0') : '#fff4dc',
    dark = P.L ? '#' + P.L[3].toString(16).padStart(6, '0') : '#1b0d2b',
    m = Math.round(Math.min(w, h) * 0.045);
  q.save();
  if (o.border !== 'none') {
    q.fillStyle = paper;
    q.beginPath();
    q.rect(0, 0, w, h);
    const x0 = m,
      y0 = m,
      x1 = w - m,
      y1 = h - m;
    if (o.border === 'tide') {
      // the inner edge comes in and goes out
      const n = (L) => Math.max(4, Math.round(L / (m * 2.4))) * 2,
        side = (ax, ay, bx, by, nx, ny) => {
          const N = n(Math.hypot(bx - ax, by - ay));
          for (let i = 0; i < N; i++) {
            const u = (i + 0.5) / N,
              v = (i + 1) / N,
              s = i % 2 ? m * 0.42 : -m * 0.42;
            q.quadraticCurveTo(ax + (bx - ax) * u + nx * s, ay + (by - ay) * u + ny * s, ax + (bx - ax) * v, ay + (by - ay) * v);
          }
        };
      q.moveTo(x0, y0);
      side(x0, y0, x0, y1, 1, 0);
      side(x0, y1, x1, y1, 0, -1);
      side(x1, y1, x1, y0, -1, 0);
      side(x1, y0, x0, y0, 0, 1);
      q.closePath();
    } else {
      q.moveTo(x0, y0);
      q.lineTo(x0, y1);
      q.lineTo(x1, y1);
      q.lineTo(x1, y0);
      q.closePath();
    }
    q.fill('evenodd');
    q.lineWidth = Math.max(2, m * 0.13);
    q.strokeStyle = dark;
    if (o.border === 'tide') {
      q.save();
      q.clip('evenodd');
      q.restore();
    } else q.strokeRect(x0, y0, x1 - x0, y1 - y0);
    if (o.border === 'ticket') {
      // bitten all the way round
      q.fillStyle = dark;
      const r = m * 0.24,
        dots = (L) => Math.round(L / (r * 4.4));
      for (const [L, f] of [
        [w, (u) => [u * w, 0]],
        [w, (u) => [u * w, h]],
        [h, (u) => [0, u * h]],
        [h, (u) => [w, u * h]],
      ])
        // prettier-ignore
        for (let i = 0, N = dots(L); i <= N; i++) {
          const [x, y] = f(i / N);
          q.beginPath();
          q.arc(x, y, r, 0, 7);
          q.fill();
        }
    }
  }
  if (o.title) {
    let s = Math.round(Math.min(w, h) * 0.074);
    q.textBaseline = 'alphabetic';
    const set = () => (q.font = `400 ${s}px Dela, Impact, sans-serif`);
    set();
    while (q.measureText(o.title).width > w - m * 4.4 - s && s > 14) (s--, set());
    const tw = q.measureText(o.title).width,
      px = s * 0.42,
      x = m + (o.border === 'none' ? 0 : m * 0.55),
      H = s * 1.5,
      y = h - m - H - (o.border === 'none' ? 0 : m * 0.55);
    q.fillStyle = dark;
    q.fillRect(x, y, tw + px * 2, H);
    q.fillStyle = paper;
    q.fillText(o.title, x + px, y + s * 1.08);
  }
  q.restore();
}
export class Album {
  constructor(R) {
    this.R = R;
    this.on = false;
    this.k = { yaw: 0, pit: 0.4, d: 12, x: 0, y: 1, z: 0, roll: 0 };
    this.o = { paper: 'none', border: 'plain', shape: 'wide', title: '' };
  }
  get c() {
    return this.R.c;
  }
  // from a replay, or from the pause sheet in the middle of anything
  open() {
    const c = this.c,
      th = this.R.show,
      w = this.R.on && this.R.on.k === 'watch';
    this.live = null;
    if (w) th.halt(true);
    else this.paused = 1;
    const cam = c.cam,
      dir = cam.getWorldDirection(c.V()),
      t = cam.position.y / Math.max(0.12, -dir.y),
      d = clamp(t, 4, 24),
      at = cam.position.clone().addScaledVector(dir, d * 0.92);
    Object.assign(this.k, { x: at.x, y: clamp(at.y, 0.2, 2.5), z: at.z, d: d * 0.92, pit: Math.asin(clamp(-dir.y, 0.02, 0.98)), yaw: Math.atan2(-dir.x, -dir.z), roll: 0 }); // prettier-ignore
    this.home = { ...this.k };
    const sim = c.sim(),
      e = sim.enemies.find((q) => q.master);
    const name = e ? e.d.name : c.world.id === 'tide' ? 'The ring' : '';
    this.names = [name, e && e.st === 'kneel' ? `${name}, beaten` : e ? `Me and ${name}` : 'Me', 'I meant to do that', '']; // prettier-ignore
    this.o = { ...this.o, ...(this.R.g.pref.pic || {}), title: this.names[0] };
    if (innerWidth < innerHeight * 0.8 && !this.R.g.pref.pic) this.o.shape = 'tall';
    this.on = true;
    this.shot = null;
    this.dirty = 1;
    this.R.ui.photo(this);
    c.show('ph');
  }
  close() {
    this.on = false;
    this.c.resize();
    if (this.live) {
      // back to the fight that was going on, exactly as it stands
      this.c.thaw(this.live);
      this.live = null;
      this.reel = null;
    }
    if (this.paused) {
      this.paused = 0;
      this.c.freeze(true);
      return this.c.show('menu');
    }
    this.c.show(null);
    this.R.show.dirty = 1;
  }
  get aspect() {
    const s = SHAPES.find((q) => q.id === this.o.shape);
    return s.w / s.h;
  }
  camera(dt, cam) {
    if (!this.on) return false;
    if (cam.aspect !== this.aspect) {
      cam.aspect = this.aspect;
      cam.updateProjectionMatrix();
    }
    place(cam, this.k);
    return true;
  }
  move(o) {
    const k = this.k,
      s = k.d * 0.0016;
    if (o.turn) {
      k.yaw = clamp(k.yaw - o.turn[0] * 0.006, -1.3, 1.3);
      k.pit = clamp(k.pit + o.turn[1] * 0.004, 0.02, 1.45);
    }
    if (o.slide) {
      const dx = -o.slide[0] * s,
        dy = o.slide[1] * s;
      k.x = clamp(k.x + Math.cos(k.yaw) * dx, -13, 13);
      k.z = clamp(k.z - Math.sin(k.yaw) * dx, -10, 10);
      k.y = clamp(k.y + dy, 0, 7);
    }
    if (o.zoom) k.d = clamp(k.d * o.zoom, 1.8, 30);
    if (o.roll != null) k.roll = clamp(o.roll, -0.6, 0.6);
    this.dirty = 1;
  }
  keys(i, dt) {
    if (this.shot) {
      if (i.pause || i.back) this.R.ui.photoBack();
      return true;
    }
    // with a pad the right stick is a hand on the picture, and the left one goes on choosing (sofa.js)
    const b = i.raw,
      w = 460 * dt;
    if (b) {
      if (i.turn || i.look) this.move(b[4] ? { slide: [-i.turn * w, -i.look * w] } : { turn: [-i.turn * w, i.look * w] });
      if (b[6] !== b[7]) this.move({ zoom: Math.exp((b[6] ? 1.3 : -1.3) * dt) });
      i.turn = i.look = 0;
    }
    const v = 420 * dt,
      a = document.activeElement,
      typing = a && a.tagName === 'INPUT' && !b;
    if (!typing && this.c.device() === 'kb' && (Math.abs(i.mx) > 0.2 || Math.abs(i.mz) > 0.2) && !(a && a.closest && a.closest('#ph .opts'))) this.move({ turn: [-i.mx * v, i.mz * v] }); // prettier-ignore
    if (i.pause || (i.back && !typing)) this.close();
    i.pause = i.back = false;
    return true;
  }
  // one step to either side. In a replay that is what it is for. In a live fight a copy is played instead, and the fight waits
  step(n) {
    const R = this.R;
    if (R.on && R.on.k === 'watch') return (R.show.by(n), (this.dirty = 1));
    if (!this.live) {
      const T = this.c.sim().tape;
      if (!T || !T.on || !T.n) return R.ui.toast('This one is not being written down, so it only has one moment.');
      const d = clone(T.data());
      if (!check({ ...d, r: null }).ok) return R.ui.toast('This one cannot be taken back.');
      this.live = this.c.freezeFrame();
      this.reel = new Reel(d);
      this.at = d.n;
      this.max = d.n;
    }
    this.at = clamp(this.at + n, 0, this.max);
    const lead = Math.min(this.at, 30);
    this.reel.seek(this.at - lead);
    this.reel.sim.ev = [];
    this.c.stand(this.reel.sim, this.c.run(), 1);
    this.c.dress(this.reel.sim);
    for (let j = 0; j < lead; j++) {
      this.reel.step();
      this.c.sketch();
    }
    R.show.dirty = 1;
    this.dirty = 2;
  }
  // draws the scene at w by h into a canvas and prints it
  print(cv, w, h) {
    const c = this.c,
      R = c.R,
      dot = G.uDot.value,
      q = cv.getContext('2d', { willReadFrequently: true });
    if (cv.width !== w || cv.height !== h) ((cv.width = w), (cv.height = h));
    R.setPixelRatio(1);
    R.setSize(w, h, false);
    G.uDot.value = Math.max(2.2, (4.2 * h) / 760);
    c.cam.aspect = w / h;
    c.cam.updateProjectionMatrix();
    place(c.cam, this.k);
    c.cam.updateMatrixWorld();
    R.render(c.scene, c.cam);
    q.drawImage(R.domElement, 0, 0, w, h);
    G.uDot.value = dot;
    const P = PAPERS.find((p) => p.id === this.o.paper);
    if (P && P.L) {
      const im = q.getImageData(0, 0, w, h);
      press(im.data, w, h, P);
      q.putImageData(im, 0, 0);
    }
    finish(q, w, h, this.o);
    return cv;
  }
  // the little one you compose with. Only when something has changed
  preview(cv) {
    if (!this.on || this.shot || !this.dirty) return;
    this.dirty = Math.max(0, this.dirty - 1);
    const a = this.aspect,
      W = cv.parentElement.clientWidth,
      H = cv.parentElement.clientHeight,
      w = Math.min(W, H * a),
      k = Math.min(1.4, devicePixelRatio || 1, 900 / Math.max(w, w / a));
    if (w < 20) return void (this.dirty = 1);
    cv.style.width = Math.round(w) + 'px';
    cv.style.height = Math.round(w / a) + 'px';
    this.print(cv, Math.round(w * k), Math.round((w / a) * k));
  }
  take() {
    const s = SHAPES.find((q) => q.id === this.o.shape),
      cv = this.print(document.createElement('canvas'), s.w, s.h);
    this.R.set({ pref: { ...this.R.g.pref, pic: { paper: this.o.paper, border: this.o.border, shape: this.o.shape } } });
    this.shot = { cv, src: cv.toDataURL('image/png'), title: this.o.title };
    return this.shot;
  }
  // a small one, for the line on the shore
  hang() {
    const { cv, title } = this.shot,
      k = 260 / Math.max(cv.width, cv.height),
      s = document.createElement('canvas');
    s.width = Math.round(cv.width * k);
    s.height = Math.round(cv.height * k);
    const q = s.getContext('2d');
    q.imageSmoothingQuality = 'high';
    q.drawImage(cv, 0, 0, s.width, s.height);
    const B = this.R.book;
    B.pics.unshift({ src: s.toDataURL('image/jpeg', 0.86), title: String(title || '').slice(0, 40), w: s.width, h: s.height });
    B.pics.length = Math.min(B.pics.length, 6);
    return this.R.keep();
  }
}
const clone = (o) => JSON.parse(JSON.stringify(o));
// A page inside a page may not hand out files, and is usually not let near the clipboard either. What does work everywhere is the old
// way: select it and copy. For a picture that carries it into letters and documents, but not into everything.
export async function copyText(t) {
  try {
    await navigator.clipboard.writeText(t);
    return true;
  } catch (e) {}
  const a = document.createElement('textarea'),
    was = document.activeElement;
  a.value = t;
  a.setAttribute('readonly', '');
  a.style.cssText = 'position:fixed;left:0;top:0;opacity:0;user-select:text;-webkit-user-select:text';
  (document.querySelector('.panel.on') || document.body).append(a);
  a.focus();
  a.select();
  a.setSelectionRange(0, t.length);
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch (e) {}
  a.remove();
  was && was.focus && was.focus({ preventScroll: true });
  return ok;
}
// 'yes' as a picture, 'page' as part of a page, or 'no'
export async function copyPicture(cv, src) {
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': new Promise((r) => cv.toBlob(r, 'image/png')) })]);
    return 'yes';
  } catch (e) {}
  const w = document.createElement('div'),
    i = new Image();
  i.src = src;
  i.width = 640;
  w.contentEditable = 'true';
  w.style.cssText = 'position:fixed;left:-9999px;top:0;user-select:all;-webkit-user-select:all';
  w.append(i);
  document.body.append(w);
  let ok = false;
  try {
    const g = document.createRange(),
      s = getSelection();
    g.selectNodeContents(w);
    s.removeAllRanges();
    s.addRange(g);
    ok = document.execCommand('copy');
    s.removeAllRanges();
  } catch (e) {}
  w.remove();
  return ok ? 'page' : 'no';
}
