// Unquiet · visions: short scenes between fights. When a Warden or a Cantor falls, Ode sees something of Halcyon whole:
// the night the Static lit every lamp, the city from the signal tower, the Stilled watching, the fall through the broken gate.
// Each plays once, a few seconds long, and any tap or key ends it.
import * as THREE from './three.module.min.js';
import { G } from './si-mat.js';
import { Actor } from './si-anim.js';
import { halcyon, torchbearers, marchSpots, watchers, sky } from './vista.js';

const glowMat = (col, op = .9) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
const basic = col => new THREE.MeshBasicMaterial({ color: col, fog: true });
const softTex = (() => { let t; return () => t || (t = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.4, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })()); })();
const v3 = new THREE.Vector3();

// what each vision is: a title, its lines (with when they start), how long it runs, and how its little world is built
const VISIONS = {
  lighting: { title: 'THE LIGHTING', dur: 10.5, lines: [[.8, 'Every night the Static light one lamp, on the roof of the old signal tower.'], [4, 'Once, before the Hush, they lit every lamp in Halcyon in a single night.'], [7.4, 'They walked in from the Saltreach with their torches, and nobody slept.']] },
  city: { title: 'FROM THE SIGNAL TOWER', dur: 11, lines: [[.8, 'From up here you can see all of it.'], [3.8, 'Seven seats round one Spire, and a string from every seat down into every street.'], [7.4, 'Cut one, and a whole district hears itself again.']] },
  watchers: { title: 'THE STILLED', dur: 10, lines: [[.8, 'They were people. Somewhere under the glaze, they still are.'], [4.2, "They watch the torch because it's the only thing in Halcyon that moves on its own."], [7.4, "Don't look away. They'd notice."]] },
  ward: { title: 'THE GLAZE', dur: 10, lines: [[.8, 'They tell you the glaze is peace.'], [3.8, "Hold your hand up to it. It isn't warm. It isn't anything."], [7, 'Keep it lit anyway.']] },
  book: { title: "SABLE'S FIELD BOOK", dur: 11, lines: [[.8, 'Sable writes everything down. The Hush takes whatever nobody wrote.'], [4.2, 'Seven seats round the Spire. A string from every seat. A name on every string.'], [7.6, "The last page is blank. Sable says that one's mine."]] },
  redhour: { title: 'THE RED HOUR', dur: 10.5, lines: [[.8, 'Once a year the Spire burns red, and every voice in Halcyon is counted.'], [4.2, 'Kneel, the bells say. Be counted. Be quiet.'], [7.4, "I knelt. I didn't stay down."]] },
  cell: { title: 'THE QUIET ROOM', dur: 11, lines: [[.8, 'Everyone in Halcyon has a room like this. Most of them never leave it.'], [4.2, 'The light hums on the same note as the Cantors. You stop hearing it. That is the point.'], [7.8, "Then somebody knocked, and it wasn't the light."]] },
  coat: { title: 'THE COAT', dur: 10.5, lines: [[.8, 'Pell gave me this coat the night I came over the wall.'], [4.2, 'It was too big. It still is.'], [7.4, "Pell said I'd grow into the noise."]] },
  map: { title: 'THE SALTREACH, DRAWN', dur: 11, lines: [[.8, 'Sable drew the Saltreach from memory, then walked it to check.'], [4.2, 'Camp here. The wall there. Between them, three days of nothing that wants you.'], [7.8, 'The dotted line is the way home. She redraws it every time it moves.']] },
  letters: { title: 'WHAT THE HUSH STOPPED', dur: 10.5, lines: [[.8, 'Every letter the Hush stopped is still somewhere in Halcyon.'], [4.2, 'Pages nobody finished. Names nobody was let to say.'], [7.6, "We hang the Static's sign where they fall, so they know someone is reading."]] },
  torches: { title: 'TWO TORCHES', dur: 10.5, lines: [[.8, 'Pell says two torches is the smallest army there is.'], [4.2, "Back to back, there's nothing behind you to be afraid of."], [7.6, "The Spire can count us. It can't put us out."]] },
  field: { title: 'THE GRASS PAST THE SALT', dur: 11, lines: [[.8, 'Past the salt there is grass. Nobody in Halcyon believes it.'], [4.2, "We lay in it a whole afternoon and said nothing, and it wasn't the Hush."], [7.8, 'Quiet you choose is a different thing.']] },
  walkback: { title: 'WALKED BACK', dur: 10.5, lines: [[.8, 'Every time I fall, something tall walks me back out to the salt.'], [4.2, "It never says a word. It doesn't need to. It thinks one day I'll stay out here."], [7.6, "The lamp's still lit. I go back in."]] },
  morning: { title: 'THE MORNING AFTER', dur: 11, lines: [[.8, 'The first morning with the Spire quiet, nobody at camp said a word.'], [4.2, 'Pell put another log on. Calder turned the radio up. The lamps went out one at a time.'], [7.8, 'It was the loudest quiet I ever heard.']] },
  watch: { title: "CALDER'S WATCH", dur: 11, lines: [[.8, 'Calder keeps the lamp watch himself. Every night.'], [3.8, "He says old men don't sleep. It's that the one night he did, somebody didn't come home."], [7.6, "So the lamp blinks twice on the hour, for whoever is still out there."]] },
  stair: { title: 'THE STAIR BETWEEN', dur: 10.5, lines: [[.8, 'Between one district and the next there is always a stair.'], [4, 'Halcyon was built so every way in is also a way up, towards the Spire.'], [7.4, "I count the steps out loud. That's the whole trick."]] },
  radio: { title: 'THE RADIO', dur: 11, lines: [[.8, 'Most nights the radio only has the hum on it.'], [4, 'Calder leaves it on anyway. He says a station that goes quiet is asking to be answered.'], [7.8, 'Once, for nine seconds, somebody sang back.']] },
  fall: { title: 'THROUGH THE GATE', dur: 10.5, lines: [[.8, 'The gate broke, and for a moment there was nothing under me.'], [4.2, "I wasn't afraid. I'd been falling for years. I'd just never felt the air."], [7.6, 'The inner city was waiting at the bottom. So was I.']] }
};

/* ---------- Halcyon's own marks: the Static's cipher, Sable's pages, the Red Hour ring ---------- */
// one glyph of the Static's cipher: a stem, and ticks, hooks and rings read off its number
function glyph(x, cx, cy, s, n) {
  x.beginPath(); x.moveTo(cx, cy - s); x.lineTo(cx, cy + s);
  if (n & 1) { x.moveTo(cx, cy - s); x.lineTo(cx + s * .6, cy - s * .55); }
  if (n & 2) { x.moveTo(cx - s * .55, cy); x.lineTo(cx + s * .55, cy); }
  if (n & 4) { x.moveTo(cx, cy + s); x.lineTo(cx - s * .6, cy + s * .55); }
  if (n & 8) { x.moveTo(cx + s * .32 + s * .2, cy + s * .35); x.arc(cx + s * .32, cy + s * .35, s * .2, 0, 7); }
  if (n & 16) { x.moveTo(cx - s * .55, cy - s * .7); x.lineTo(cx - s * .2, cy - s * .45); }
  x.stroke();
}
const cipherRow = (x, x0, y, w, s, seed) => { for (let i = 0, cx = x0; cx < x0 + w; i++, cx += s * 1.5) glyph(x, cx, y, s * .62, (i * 7 + seed * 13 + (i * i) % 5) % 31 + 1); };
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
// a hand that isn't a font: wavy lines that read as writing at a glance, and a few words that are really there
function scrawl(x, x0, y0, w, rows, lh, seed) {
  let r = seed; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  for (let k = 0; k < rows; k++) { const y = y0 + k * lh, len = w * (.55 + rnd() * .45); x.beginPath(); x.moveTo(x0, y);
    for (let px = x0; px < x0 + len; px += 3) x.lineTo(px, y + Math.sin(px * .45 + k) * 2.2 * rnd() + (rnd() - .5) * 2.4); x.stroke(); }
}
const pageTex = (() => { let t; return () => t || (t = canvasTex(2048, 1024, (x, W, H) => {
  x.fillStyle = '#d9ceb4'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 4000; i++) { x.fillStyle = `rgba(90,70,40,${Math.random() * .06})`; x.fillRect(Math.random() * W, Math.random() * H, 2 + Math.random() * 6, 2 + Math.random() * 6); }
  x.strokeStyle = 'rgba(70,90,120,.22)'; x.lineWidth = 2; for (let y = 90; y < H - 40; y += 44) { x.beginPath(); x.moveTo(30, y); x.lineTo(W - 30, y); x.stroke(); }
  const gut = x.createLinearGradient(W / 2 - 60, 0, W / 2 + 60, 0); gut.addColorStop(0, 'rgba(0,0,0,0)'); gut.addColorStop(.5, 'rgba(40,25,10,.45)'); gut.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gut; x.fillRect(W / 2 - 60, 0, 120, H);
  // left page: notes in pencil, a compass, the cipher down the margin, a strip of red tape over a torn corner
  x.strokeStyle = 'rgba(40,35,40,.8)'; x.lineWidth = 2.4; scrawl(x, 120, 130, 760, 6, 44, 3);
  x.fillStyle = 'rgba(35,30,35,.9)'; x.font = 'italic 44px Georgia, serif'; x.fillText('keep it lit', 150, 430); x.fillText("they can't count", 520, 560); x.fillText("what they can't hear", 540, 606);
  x.save(); x.translate(330, 700); x.strokeStyle = 'rgba(40,35,40,.85)'; x.lineWidth = 3; x.beginPath(); x.arc(0, 0, 150, 0, 7); x.stroke(); x.beginPath(); x.arc(0, 0, 112, 0, 7); x.stroke();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, L = i % 2 ? 95 : 170; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.sin(a - .12) * 22, -Math.cos(a - .12) * 22); x.lineTo(Math.sin(a) * L, -Math.cos(a) * L); x.lineTo(Math.sin(a + .12) * 22, -Math.cos(a + .12) * 22); x.closePath(); x.fillStyle = i % 2 ? 'rgba(40,35,40,.5)' : 'rgba(40,35,40,.85)'; x.fill(); }
  x.fillStyle = 'rgba(40,35,40,.9)'; x.font = 'bold 40px Georgia, serif'; x.textAlign = 'center'; [['N', 0, -192], ['E', 196, 14], ['S', 0, 222], ['W', -198, 14]].forEach(([c, a, b]) => x.fillText(c, a, b)); x.restore(); x.textAlign = 'left';
  x.strokeStyle = 'rgba(150,25,25,.85)'; x.lineWidth = 3; x.save(); x.translate(60, 90); x.rotate(Math.PI / 2); cipherRow(x, 0, 0, 860, 26, 1); x.restore();
  x.save(); x.translate(780, 830); x.rotate(-.18); x.fillStyle = '#9b1c1c'; x.fillRect(-150, -34, 300, 68); x.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 30; i++) x.fillRect(-150 + i * 10, -34, 2, 68); x.restore();
  x.save(); x.translate(130, 940); x.rotate(.05); x.fillStyle = '#a32222'; x.fillRect(0, -26, 420, 52); x.restore();
  // right page: the map Sable keeps of the Spire, seven seats and their strings out into the streets, the Static's lamp in teal
  const cx = 1530, cy = 470; x.strokeStyle = 'rgba(40,35,40,.85)'; x.lineWidth = 3; x.beginPath(); x.arc(cx, cy, 70, 0, 7); x.stroke();
  x.beginPath(); x.moveTo(cx, cy - 120); x.lineTo(cx - 26, cy - 40); x.lineTo(cx + 26, cy - 40); x.closePath(); x.stroke();
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 - Math.PI / 2, sx = cx + Math.cos(a) * 190, sy = cy + Math.sin(a) * 190;
    x.strokeStyle = 'rgba(40,35,40,.85)'; x.beginPath(); x.arc(sx, sy, 26, 0, 7); x.stroke(); x.beginPath(); x.moveTo(cx + Math.cos(a) * 70, cy + Math.sin(a) * 70); x.lineTo(sx - Math.cos(a) * 26, sy - Math.sin(a) * 26); x.stroke();
    x.strokeStyle = 'rgba(150,25,25,.8)'; x.setLineDash([10, 8]); x.beginPath(); x.moveTo(sx + Math.cos(a) * 26, sy + Math.sin(a) * 26); x.lineTo(cx + Math.cos(a + .2) * 420, cy + Math.sin(a + .2) * 340); x.stroke(); x.setLineDash([]);
    x.fillStyle = 'rgba(40,35,40,.9)'; x.font = 'bold 30px Georgia, serif'; x.textAlign = 'center'; x.fillText('VACMIEO'[i], sx, sy + 10); x.textAlign = 'left'; }
  if (i_strike()) { x.strokeStyle = 'rgba(150,25,25,.95)'; x.lineWidth = 6; const a = 3 / 7 * Math.PI * 2 - Math.PI / 2; x.beginPath(); x.moveTo(cx + Math.cos(a) * 190 - 40, cy + Math.sin(a) * 190 - 40); x.lineTo(cx + Math.cos(a) * 190 + 40, cy + Math.sin(a) * 190 + 40); x.stroke(); }
  x.fillStyle = 'rgba(40,35,40,.9)'; x.font = 'italic 40px Georgia, serif'; x.fillText('cut one string,', 1170, 860); x.fillText('a whole street hears itself', 1210, 910);
  x.fillStyle = '#2fbfb0'; x.beginPath(); x.arc(1860, 160, 20, 0, 7); x.fill(); x.strokeStyle = 'rgba(40,35,40,.8)'; x.lineWidth = 3; x.strokeRect(1846, 180, 28, 60); x.fillStyle = 'rgba(40,35,40,.9)'; x.font = '28px Georgia, serif'; x.fillText('home', 1825, 280);
  x.strokeStyle = 'rgba(150,25,25,.85)'; x.lineWidth = 3; cipherRow(x, 1080, 990, 900, 22, 4);
})); })();
function i_strike() { return true; } // one seat already crossed out: the first Cantor the Static ever cut
const ringTex = (() => { let t; return () => t || (t = canvasTex(1024, 1024, (x, W) => {
  const c = W / 2; x.clearRect(0, 0, W, W); x.strokeStyle = '#fff'; x.lineWidth = 7;
  for (const r of [470, 380, 250, 120]) { x.beginPath(); x.arc(c, c, r, 0, 7); x.stroke(); }
  for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; x.save(); x.translate(c + Math.sin(a) * 425, c - Math.cos(a) * 425); x.rotate(a); x.lineWidth = 6; glyph(x, 0, 0, 26, (i * 11 + 3) % 31 + 1); x.restore(); }
  x.lineWidth = 4; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; x.beginPath(); x.moveTo(c + Math.sin(a) * 250, c - Math.cos(a) * 250); x.lineTo(c + Math.sin(a) * 380, c - Math.cos(a) * 380); x.stroke(); }
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; x.beginPath(); x.arc(c + Math.sin(a) * 185, c - Math.cos(a) * 185, 30, 0, 7); x.stroke(); }
})); })();
// Sable's map of the Saltreach: the camp and its lamps, the cracked flats, the dunes, the trail, the wall of Halcyon and the Spire behind it
const MAP_TRAIL = [[.16, .7], [.24, .62], [.3, .66], [.38, .56], [.45, .6], [.52, .47], [.6, .5], [.67, .38], [.75, .4], [.83, .3]];
const mapTex = (() => { let t; return () => t || (t = canvasTex(2048, 1024, (x, W, H) => {
  let r = 7; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  x.fillStyle = '#cfc7a6'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 5000; i++) { x.fillStyle = `rgba(80,70,40,${rnd() * .07})`; x.fillRect(rnd() * W, rnd() * H, 3 + rnd() * 8, 3 + rnd() * 8); }
  x.strokeStyle = 'rgba(90,85,70,.35)'; x.lineWidth = 2; for (let i = 0; i < 260; i++) { const px = rnd() * W, py = rnd() * H, a = rnd() * 6.28, l = 20 + rnd() * 50; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.lineTo(px + Math.cos(a + .9) * l * 1.4, py + Math.sin(a + .9) * l * 1.4); x.stroke(); } // salt cracks
  x.strokeStyle = 'rgba(60,55,45,.7)'; x.lineWidth = 3; for (let i = 0; i < 70; i++) { const px = rnd() * W, py = rnd() * H; if (px > W * .7 && py < H * .45) continue; const w = 26 + rnd() * 40; x.beginPath(); x.moveTo(px - w, py); x.quadraticCurveTo(px, py - w * .7, px + w, py); x.stroke(); x.beginPath(); x.moveTo(px - w * .4, py - w * .12); x.lineTo(px - w * .1, py - w * .02); x.stroke(); } // dunes
  // the camp: tents, the fire, lamps on poles
  const cx = W * .14, cy = H * .72;
  for (const [dx, dy, c] of [[-60, -20, '#b08a4a'], [50, -50, '#9a4a2a'], [70, 40, '#b08a4a'], [-30, 60, '#7a8a80']]) { x.fillStyle = c; x.strokeStyle = 'rgba(40,30,20,.9)'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx + dx, cy + dy - 34); x.lineTo(cx + dx - 30, cy + dy + 14); x.lineTo(cx + dx + 30, cy + dy + 14); x.closePath(); x.fill(); x.stroke(); }
  x.fillStyle = '#e8922a'; x.beginPath(); x.arc(cx, cy, 10, 0, 7); x.fill();
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28, px = cx + Math.cos(a) * 110, py = cy + Math.sin(a) * 80; x.strokeStyle = 'rgba(40,30,20,.9)'; x.lineWidth = 3; x.beginPath(); x.moveTo(px, py); x.lineTo(px, py - 30); x.stroke(); x.fillStyle = '#2fbfb0'; x.beginPath(); x.arc(px, py - 34, 7, 0, 7); x.fill(); }
  // the wall, its towers, the Spire and its seven seats, the signal tower
  x.fillStyle = 'rgba(70,66,74,.9)'; x.fillRect(W * .8, H * .2, W * .2, 26); for (let i = 0; i < 6; i++) { x.fillRect(W * .81 + i * 66, H * .2 - 40 - (i % 2) * 18, 26, 60); }
  x.beginPath(); x.moveTo(W * .93, H * .02); x.lineTo(W * .915, H * .19); x.lineTo(W * .945, H * .19); x.closePath(); x.fill(); x.fillStyle = '#a32222'; for (let i = 0; i < 7; i++) { x.beginPath(); x.arc(W * .93 + Math.cos(i / 7 * 6.28) * 70, H * .12 + Math.sin(i / 7 * 6.28) * 34, 6, 0, 7); x.fill(); }
  x.strokeStyle = 'rgba(40,30,20,.9)'; x.lineWidth = 4; x.beginPath(); x.moveTo(W * .6, H * .2); x.lineTo(W * .6, H * .08); x.stroke(); x.fillStyle = '#2fbfb0'; x.beginPath(); x.arc(W * .6, H * .07, 9, 0, 7); x.fill();
  // green, far to the south-east: Sable has written "true" beside it
  for (let i = 0; i < 160; i++) { const px = W * .72 + rnd() * W * .26, py = H * .8 + rnd() * H * .18; x.strokeStyle = `rgba(${50 + rnd() * 40},${110 + rnd() * 50},60,.8)`; x.lineWidth = 3; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (rnd() - .5) * 8, py - 14 - rnd() * 10); x.stroke(); }
  // the way home, dotted
  x.strokeStyle = 'rgba(150,25,25,.9)'; x.lineWidth = 6; x.setLineDash([16, 14]); x.beginPath(); MAP_TRAIL.forEach(([u, v], i) => i ? x.lineTo(u * W, v * H) : x.moveTo(u * W, v * H)); x.stroke(); x.setLineDash([]);
  x.fillStyle = 'rgba(35,30,35,.92)'; x.font = 'italic 44px Georgia, serif'; x.fillText('the Static', cx - 90, cy + 150); x.fillText('Halcyon', W * .83, H * .31); x.fillText('S a l t r e a c h', W * .36, H * .86); x.font = 'italic 32px Georgia, serif'; x.fillText('signal tower', W * .545, H * .25); x.fillText('grass (true)', W * .8, H * .77); x.fillText('three days', W * .44, H * .42);
  x.save(); x.translate(W * .08, H * .16); x.strokeStyle = 'rgba(40,35,40,.85)'; x.lineWidth = 3; x.beginPath(); x.arc(0, 0, 70, 0, 7); x.stroke(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, L = i % 2 ? 46 : 84; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.sin(a - .14) * 12, -Math.cos(a - .14) * 12); x.lineTo(Math.sin(a) * L, -Math.cos(a) * L); x.lineTo(Math.sin(a + .14) * 12, -Math.cos(a + .14) * 12); x.closePath(); x.fillStyle = 'rgba(40,35,40,.8)'; x.fill(); } x.restore();
  x.strokeStyle = 'rgba(150,25,25,.8)'; x.lineWidth = 3; cipherRow(x, 60, H - 40, W - 120, 22, 9);
})); })();
const scrapTex = (() => { let t; return () => t || (t = canvasTex(256, 320, (x, W, H) => { x.fillStyle = '#e4dcc6'; x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(40,35,40,.75)'; x.lineWidth = 2; scrawl(x, 22, 40, W - 44, 9, 28, 5); x.strokeStyle = 'rgba(150,25,25,.8)'; x.beginPath(); x.moveTo(20, 150); x.lineTo(W - 30, 178); x.stroke(); })); })();
const bannerTex = (() => { let t; return () => t || (t = canvasTex(128, 1024, (x, W, H) => { x.fillStyle = '#0f3d3a'; x.fillRect(0, 0, W, H); x.fillStyle = '#165a54'; x.fillRect(8, 8, W - 16, H - 16); x.strokeStyle = '#d8f5ef'; x.lineWidth = 6; for (let i = 0; i < 9; i++) glyph(x, W / 2, 90 + i * 104, 34, (i * 9 + 5) % 31 + 1); })); })();
const grassTex = (() => { let t; return () => t || (t = canvasTex(1024, 1024, (x, W, H) => { x.fillStyle = '#2f6a3a'; x.fillRect(0, 0, W, H); for (let i = 0; i < 9000; i++) { const px = Math.random() * W, py = Math.random() * H, g = 80 + Math.random() * 90; x.strokeStyle = `rgba(${30 + Math.random() * 50},${g},${40 + Math.random() * 30},.8)`; x.lineWidth = 2 + Math.random() * 2; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (Math.random() - .5) * 14, py - 10 - Math.random() * 22); x.stroke(); } })); })();
const posterTex = (() => { let t; return () => t || (t = canvasTex(512, 768, (x, W, H) => {
  x.fillStyle = '#b9b3a3'; x.fillRect(0, 0, W, H); x.fillStyle = '#2b2b2e'; x.fillRect(30, 30, W - 60, H - 60); x.fillStyle = '#c9c2b0';
  x.beginPath(); x.moveTo(W / 2, 120); x.lineTo(W / 2 - 46, 470); x.lineTo(W / 2 + 46, 470); x.closePath(); x.fill();
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; x.beginPath(); x.arc(W / 2 + Math.cos(a) * 170, 380 + Math.sin(a) * 60, 16, 0, 7); x.fill(); }
  x.font = 'bold 46px Georgia, serif'; x.textAlign = 'center'; x.fillText('BE STILL', W / 2, 580); x.font = '30px Georgia, serif'; x.fillText('BE COUNTED', W / 2, 630);
  x.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 2000; i++) x.fillRect(Math.random() * W, Math.random() * H, 2, 2);
  x.strokeStyle = 'rgba(160,25,25,.9)'; x.lineWidth = 5; x.beginPath(); x.moveTo(60, 700); x.lineTo(W - 70, 540); x.stroke(); // somebody's been at it with a red pen
})); })();

// the ground in these scenes: one colour, but worn, with blotches, grain and a few cracks so it isn't a flat card
const floorTex = (() => { let t; return () => t || (t = (() => { const tx = canvasTex(512, 512, (x, W, H) => { x.fillStyle = '#b4b4b4'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) { const px = Math.random() * W, py = Math.random() * H, r = 30 + Math.random() * 90, g = x.createRadialGradient(px, py, 0, px, py, r), v = Math.random() < .5 ? 255 : 60; g.addColorStop(0, `rgba(${v},${v},${v},.16)`); g.addColorStop(1, `rgba(${v},${v},${v},0)`); x.fillStyle = g; for (const [ox, oy] of [[0, 0], [W, 0], [-W, 0], [0, H], [0, -H]]) { x.save(); x.translate(ox, oy); x.fillRect(px - r, py - r, r * 2, r * 2); x.restore(); } }
  for (let i = 0; i < 9000; i++) { const v = Math.random() < .5 ? 255 : 0; x.fillStyle = `rgba(${v},${v},${v},${Math.random() * .1})`; x.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
  x.strokeStyle = 'rgba(0,0,0,.28)'; x.lineWidth = 1.5; for (let i = 0; i < 14; i++) { let px = Math.random() * W, py = Math.random() * H; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (Math.random() - .5) * 70; py += (Math.random() - .5) * 70; x.lineTo(px, py); } x.stroke(); } });
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(9, 9); return tx; })()); })();
const floorM = col => { const m = new THREE.MeshBasicMaterial({ map: floorTex(), fog: true }); m.color.set(col).multiplyScalar(2.6); return m; };
// light lying on the ground: a soft pool of colour under a torch, or thrown forward from whatever is glowing behind
const pool = (scene, col, x, z, r, op = .5) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(r, r), new THREE.MeshBasicMaterial({ map: softTex(), color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, .02, z); scene.add(m); return m; };

// each scene's little world on its own, so the Stage can cut to them as B-roll
function lights(list) { const P = G.uLP.value, C = G.uLC.value; for (let i = 0; i < 8; i++) { const l = list[i]; if (l) { P[i].set(l[0], l[1], l[2], l[3]); C[i].set(l[4], l[5], l[6]); } else P[i].w = 0; } }
function ambient(sun, sky0, gnd) { G.uSunCol.value.setRGB(...sun); G.uSky.value.setRGB(...sky0); G.uGnd.value.setRGB(...gnd); G.uFogK.value = 0; G.uImpact.value = 0; }

export function visionScene(key, O) {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, .05, 1200), ode = new Actor(O.built, scene); ode.setWeapon(O.weapon || 'rattle'); ode.echoAmt = 0;
  const tipOf = () => (ode.mesh.tip ? ode.mesh.tip.getWorldPosition(v3) : v3.set(ode.x, 1.8, ode.z)).clone();
  let upd = () => { };
  if (key === 'lighting') { // a street at night; the Static walking towards us behind Ode, torches coming up as they come
    scene.background = new THREE.Color(0x0a0d13); scene.fog = new THREE.Fog(0x0a0d13, 10, 55);
    const gr = new THREE.Mesh(new THREE.PlaneGeometry(30, 120), floorM(0x121418)); gr.rotation.x = -Math.PI / 2; gr.position.z = -30; scene.add(gr);
    for (const sd of [-1, 1]) for (let i = 0; i < 12; i++) { const h = 7 + (i * 37 % 9), b = new THREE.Mesh(new THREE.BoxGeometry(5, h, 7), basic(0x161a21)); b.position.set(sd * (6.5 + (i % 2)), h / 2, 8 - i * 8); scene.add(b); }
    const S = torchbearers(marchSpots(13, 1.35)); S.position.z = -1.5; scene.add(S);
    ode.setWeapon('rattle'); ode.perform('torchMarch', 100, 0, .01);
    upd = (t, dt) => { const sp = .75; ode.z += sp * dt; S.position.z += sp * dt; const lift = Math.min(1, Math.max(0, (t - 3.5) / 2.5)); S.userData.update(t, lift);
      cam.position.set(1.4 - t * .05, .9 + t * .03, ode.z + 6.2 - t * .12); cam.lookAt(0, 1.6, ode.z - 3);
      const tp = tipOf(), L = [[tp.x, tp.y, tp.z, 4, .3, 1.1, 1]]; for (let r = 0; r < 4; r++) L.push([0, 2.2, S.position.z - 1.5 - r * 2.2, 6, .2 * (.6 + lift), .8 * (.6 + lift), .72 * (.6 + lift)]); lights(L);
      ambient([.06, .08, .13], [.02, .03, .05], [.01, .012, .016]); };
  } else if (key === 'city') { // the roof of the signal tower, Ode at the parapet, all of Halcyon out there
    scene.add(sky([.006, .01, .025], [.13, .16, .24])); scene.fog = new THREE.Fog(0x1c2538, 80, 520);
    const city = halcyon({ seed: 11 }); city.position.set(0, -55, -170); scene.add(city);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(8, .4, 6), basic(0x24262a)); roof.position.set(0, -.2, 0); scene.add(roof);
    const par = new THREE.Mesh(new THREE.BoxGeometry(8, .9, .3), basic(0x2c2e33)); par.position.set(0, .45, -2.9); scene.add(par);
    const mast = new THREE.Mesh(new THREE.BoxGeometry(.16, 6, .16), basic(0x34363a)); mast.position.set(2.8, 3, -2.2); scene.add(mast);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(.3, 14, 10), glowMat(0x3fe6d4)); lamp.position.set(2.8, 6.1, -2.2); scene.add(lamp);
    ode.x = -.3; ode.z = -2.2; ode.yaw = Math.PI; ode.setWeapon('rattle');
    upd = (t) => { city.userData.update(t); const k = Math.min(1, t / 9), e = k * k * (3 - 2 * k);
      cam.position.set(1.5 - e * .9, 2.1 - e * .25, 1.8 - e * 2.3); cam.lookAt(-4 + e * 3, -4 - e * 6, -170);
      lamp.material.opacity = .8 + Math.sin(t * 2) * .15; const tp = tipOf(); lights([[2.8, 6.1, -2.2, 7, .3, 1, .9], [tp.x, tp.y, tp.z, 3, .3, 1, .9], [0, 30, -60, 80, .25, .2, .4]]);
      ambient([.12, .14, .22], [.05, .06, .1], [.02, .02, .03]); ode.yaw = Math.PI; };
  } else if (key === 'watchers') { // Ode alone with the torch up, the Stilled standing all round in the dark, only their eyes lit
    scene.background = new THREE.Color(0x05070b); scene.fog = new THREE.Fog(0x05070b, 6, 40);
    const gr = new THREE.Mesh(new THREE.CircleGeometry(60, 48), floorM(0x0e1014)); gr.rotation.x = -Math.PI / 2; scene.add(gr);
    const W = watchers({ seed: 3, n: 340, near: 7, far: 38, arc: 2, facing: 0, cx: 0, cz: 0, eye: .3 }); scene.add(W);
    pool(scene, 0x3fe6d4, 0, 0, 9, .42);
    ode.setWeapon('rattle'); ode.perform('torchHigh', 80, 0, .01);
    upd = (t) => { const an = .6 + t * .09; cam.position.set(Math.sin(an) * 4.2, 1.35 + t * .04, Math.cos(an) * 4.2); cam.lookAt(0, 1.7, 0);
      const tp = tipOf(), fl = 1 + Math.sin(t * 17) * .06; lights([[tp.x, tp.y, tp.z, 7 * fl, .35, 1.2, 1.05], [tp.x, tp.y + 1, tp.z, 14, .06, .2, .18]]); W.userData.eyes.material.opacity = .7 + Math.sin(t * 3) * .1;
      ambient([.02, .025, .04], [.01, .012, .02], [.005, .005, .008]); };
  } else if (key === 'ward') { // a huge cold light, a hooded shape in it, and Ode with a hand up against it and the torch held high behind
    scene.background = new THREE.Color(0x0a0708); scene.fog = new THREE.Fog(0x0a0708, 14, 60);
    const disc = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ map: softTex(), color: 0xfff0c8, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); disc.position.set(1.5, 5.5, -18); scene.add(disc);
    const core = new THREE.Mesh(new THREE.CircleGeometry(4.6, 48), new THREE.MeshBasicMaterial({ color: 0xfff6e2, fog: false })); core.position.set(1.5, 5.5, -18.2); scene.add(core);
    const hood = new THREE.Group(); hood.position.set(3.2, 0, -12); scene.add(hood); const hm = basic(0x070506);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 2.6, 8, 16), hm); body.position.y = 4; hood.add(body); const head = new THREE.Mesh(new THREE.SphereGeometry(1.05, 16, 12), hm); head.position.y = 8.6; head.scale.set(1, 1.25, 1); hood.add(head);
    const eyes = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), glowMat(0xff2a1a)); eyes.position.set(-.25, 8.6, .95); const e2 = eyes.clone(); e2.position.x = .25; hood.add(eyes, e2);
    const red = new THREE.Mesh(new THREE.PlaneGeometry(40, 8), new THREE.MeshBasicMaterial({ map: softTex(), color: 0x8a1010, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); red.position.set(0, .5, -9); scene.add(red);
    const gr = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), floorM(0x0d0b0b)); gr.rotation.x = -Math.PI / 2; scene.add(gr);
    ode.setWeapon('rattle'); ode.yaw = Math.PI - .35; ode.play('pWard', { fade: .4 });
    upd = (t) => { const k = Math.min(1, t / 10); cam.position.set(-2.2 + k * .6, .55 + k * .2, 3.6 - k * .7); cam.lookAt(.8, 2.2, -6); hood.position.z = -12 + k * 1.5; disc.material.opacity = .85 + Math.sin(t * 1.3) * .1;
      const tp = tipOf(); lights([[1.5, 5, -6, 14, 1.6, 1.35, 1], [tp.x, tp.y, tp.z, 3, .3, 1.1, 1], [-1, 1, 2, 4, .5, .08, .08]]); ambient([.25, .2, .17], [.04, .03, .03], [.03, .01, .01]); ode.yaw = Math.PI - .35; };
  } else if (key === 'book') { // Sable's field book open on the camp table, the torch held over it, the camera reading across the pages
    scene.background = new THREE.Color(0x070604); scene.fog = new THREE.Fog(0x070604, 4, 14);
    const desk = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), basic(0x2a1c12)); desk.rotation.x = -Math.PI / 2; desk.position.y = .78; scene.add(desk);
    const pm = new THREE.MeshBasicMaterial({ map: pageTex(), fog: true }), bk = new THREE.Group(); bk.position.set(0, .8, .15); scene.add(bk);
    const L = new THREE.Mesh(new THREE.PlaneGeometry(.5, .5), pm), R = L.clone(); L.geometry = L.geometry.clone(); R.geometry = R.geometry.clone();
    const uv = (g, a, b) => { const U = g.attributes.uv; for (let i = 0; i < U.count; i++) U.setX(i, U.getX(i) * .5 + a); U.needsUpdate = true; }; uv(L.geometry, 0); uv(R.geometry, .5);
    L.position.set(-.25, .012, 0); L.rotation.set(-Math.PI / 2, -.06, 0); R.position.set(.25, .012, 0); R.rotation.set(-Math.PI / 2, .06, 0); bk.add(L, R);
    const cover = new THREE.Mesh(new THREE.BoxGeometry(1.06, .02, .54), basic(0x3a1512)); cover.position.y = -.002; bk.add(cover);
    const pencil = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .19, 6), basic(0x8a6a2a)); pencil.rotation.set(0, .5, Math.PI / 2); pencil.position.set(.62, .015, .12); bk.add(pencil);
    const tape = new THREE.Mesh(new THREE.BoxGeometry(.2, .002, .045), basic(0x8f1a18)); tape.position.set(-.66, .004, -.16); tape.rotation.y = .4; bk.add(tape);
    ode.setWeapon('rattle'); ode.z = -.75; ode.x = .15; ode.yaw = 0; ode.play('pWard', { fade: .3 });
    upd = (t) => { const k = Math.min(1, t / 10.5), e = k * k * (3 - 2 * k), fl = .86 + Math.sin(t * 13) * .05 + Math.sin(t * 7.3) * .04;
      pm.color.setScalar(fl); cam.up.set(0, 1, 0);
      cam.position.set(-.3 + e * .55, 1.28 + e * .55, .42 + e * .55); cam.lookAt(-.18 + e * .3, .8, .1 - e * .05);
      const tp = tipOf(); lights([[tp.x, tp.y, tp.z, 3.5, .35 * fl, 1.15 * fl, 1 * fl], [0, 2, 1.5, 5, .25, .18, .12]]); ambient([.12, .1, .08], [.03, .025, .02], [.03, .02, .015]); ode.yaw = 0; };
  } else if (key === 'redhour') { // the Red Hour: a ring of the Spire's count turning behind, red light raining, Ode on the knees and then up
    scene.background = new THREE.Color(0x07040f); scene.fog = new THREE.Fog(0x07040f, 8, 40); // Halcyon's violet night, with the Spire's red burning in it
    const gr = new THREE.Mesh(new THREE.CircleGeometry(40, 48), floorM(0x0d0918));
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshBasicMaterial({ map: softTex(), color: 0x4a22c0, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); halo.position.set(0, 5, -9); scene.add(halo); gr.rotation.x = -Math.PI / 2; scene.add(gr);
    const glowR = new THREE.Mesh(new THREE.PlaneGeometry(15, 15), new THREE.MeshBasicMaterial({ map: softTex(), color: 0x8a0e08, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); glowR.position.set(0, 3.4, -7.2); scene.add(glowR);
    const ringM = new THREE.MeshBasicMaterial({ map: ringTex(), color: 0xff4a2c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: .95 });
    const ring = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), ringM); ring.position.set(0, 3.3, -6.5); scene.add(ring);
    const ring2 = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), ringM.clone()); ring2.material.opacity = .45; ring2.material.color.set(0xb48cff); ring2.position.set(0, 3.3, -6.4); scene.add(ring2);
    const rainG = new THREE.PlaneGeometry(.03, 1), rain = []; const rm = new THREE.MeshBasicMaterial({ color: 0xff2a18, transparent: true, opacity: .7, blending: THREE.AdditiveBlending, depthWrite: false, fog: true });
    const rm2 = rm.clone(); rm2.color.set(0x8a5cff); rm2.opacity = .5; const tm = rm.clone(); tm.color.set(0x3fe6d4); tm.opacity = 0; const sparks = [];
    for (let i = 0; i < 46; i++) { const m = new THREE.Mesh(rainG, tm); m.scale.y = .25 + Math.random() * .5; m.position.set((Math.random() - .5) * 5, Math.random() * 7, -1.5 + Math.random() * 3); sparks.push([m, 1.2 + Math.random() * 2.4]); scene.add(m); }
    for (let i = 0; i < 150; i++) { const m = new THREE.Mesh(rainG, i % 3 ? rm : rm2); const s = .6 + Math.random() * 2.6; m.scale.y = s; m.position.set((Math.random() - .5) * 18, Math.random() * 12, -1 - Math.random() * 14); rain.push([m, 3 + Math.random() * 5]); scene.add(m); }
    pool(scene, 0xff3a22, 0, -3.2, 13, .4); pool(scene, 0x6a3cff, 0, 1.5, 16, .28); pool(scene, 0x3fe6d4, .3, .3, 4.5, .4);
    ode.setWeapon('rattle'); ode.yaw = 0; ode.play('kneel', { fade: .3 });
    let up = false;
    upd = (t, dt) => { ring.rotation.z = t * .08; ring2.rotation.z = -t * .14; glowR.material.opacity = .65 + Math.sin(t * 1.7) * .15;
      for (const [m, v] of rain) { m.position.y -= v * dt; if (m.position.y < -1) m.position.y += 13; m.lookAt(cam.position.x, m.position.y, cam.position.z); }
      const rise = Math.max(0, Math.min(1, (t - 7.3) / 1.6)); tm.opacity = rise * .85; for (const [m, v] of sparks) { m.position.y += v * dt * (.3 + rise); if (m.position.y > 7.5) m.position.y -= 7.5; m.lookAt(cam.position.x, m.position.y, cam.position.z); } // the Static's teal going up through the red, once Ode is standing
      if (t > 7.3 && !up) { up = true; ode.stopMoves(.5); ode.perform('torchHigh', 80, 0, .6); }
      const k = Math.min(1, t / 10.5), e = k * k * (3 - 2 * k); cam.up.set(0, 1, 0);
      cam.position.set(Math.sin(.3 - e * .3) * (6.2 - e * 2.6), .5 + e * .35, Math.cos(.3 - e * .3) * (6.2 - e * 2.6)); cam.lookAt(0, 1.4 + e * .5, -2);
      const tp = tipOf(); lights([[0, 3.3, -3, 12, 1.3, .14, .08], [tp.x, tp.y, tp.z, up ? 5.5 : 2.2, .3, 1.1, 1], [2.5, 2, 3, 8, .22, .1, .5], [-3, 1.5, 2, 7, .05, .3 + rise * .5, .28 + rise * .45]]); ambient([.16, .05, .1], [.04, .02, .08], [.03, .012, .03]); ode.yaw = 0; };
  } else if (key === 'cell') { // a Halcyon room: one strip light humming, a bench, a poster, and a teal line under the door that grows
    scene.background = new THREE.Color(0x000000);
    const room = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3, 4.4), new THREE.MeshBasicMaterial({ color: 0x2a2e2e, side: THREE.BackSide })); room.position.y = 1.5; scene.add(room);
    const wallM = room.material, strip = new THREE.Mesh(new THREE.BoxGeometry(1.4, .05, .12), new THREE.MeshBasicMaterial({ color: 0xeef6e8 })); strip.position.set(0, 2.96, 0); scene.add(strip);
    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.6, .08, .45), basic(0x3a3630)); bench.position.set(0, .45, -1.85); scene.add(bench);
    for (const sx of [-.7, .7]) { const l = new THREE.Mesh(new THREE.BoxGeometry(.06, .45, .4), basic(0x26231f)); l.position.set(sx, .225, -1.85); scene.add(l); }
    const poster = new THREE.Mesh(new THREE.PlaneGeometry(.62, .93), new THREE.MeshBasicMaterial({ map: posterTex() })); poster.position.set(1.15, 1.5, -2.19); scene.add(poster);
    const door = new THREE.Group(); door.position.set(2.19, 0, .9); scene.add(door); const dl = new THREE.Mesh(new THREE.BoxGeometry(.05, 2.1, .95), basic(0x1d201f)); dl.position.set(0, 1.05, -.475); door.add(dl);
    const seep = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.2), new THREE.MeshBasicMaterial({ map: softTex(), color: 0x3fe6d4, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); seep.rotation.x = -Math.PI / 2; seep.position.set(1.95, .012, .45); scene.add(seep);
    const slit = new THREE.Mesh(new THREE.PlaneGeometry(.95, .03), new THREE.MeshBasicMaterial({ color: 0x7ff5e8, transparent: true, opacity: 0, blending: THREE.AdditiveBlending })); slit.rotation.y = -Math.PI / 2; slit.position.set(2.18, .02, .45); scene.add(slit);
    ode.setWeapon('none'); ode.x = 0; ode.z = -1.62; ode.yaw = 0; ode.play('sitLow', { snap: true }); ode.sink = 0;
    let looked = false;
    upd = (t) => { const buzz = t > 1.5 && Math.sin(t * 41) > .93 ? .35 : 1, k = Math.min(1, t / 11), e = k * k * (3 - 2 * k), dw = Math.max(0, Math.min(1, (t - 7.6) / 1.8));
      strip.material.color.setScalar(.95 * buzz); wallM.color.setRGB(.17 * buzz + dw * .02, .19 * buzz + dw * .1, .19 * buzz + dw * .1);
      const sp = Math.min(1, Math.max(0, (t - 3) / 5)); seep.material.opacity = sp * .45 + dw * .5; slit.material.opacity = sp * .9; door.rotation.y = -dw * .7;
      if (t > 8 && !looked) { looked = true; ode.play('sitLook', { fade: .9 }); }
      cam.up.set(0, 1, 0); cam.position.set(-1.6 + e * .5, 1.9 - e * .4, 1.6 - e * .6); cam.lookAt(.1 + dw * .5, .95, -1.6 + dw * .6);
      lights([[0, 2.8, 0, 6, .95 * buzz, 1 * buzz, .88 * buzz], [2.1, .3, .45, 2 + dw * 6, .25 * (sp + dw * 2), 1 * (sp + dw * 2), .9 * (sp + dw * 2)]]); ambient([.18 * buzz, .2 * buzz, .19 * buzz], [.04, .045, .045], [.03, .03, .03]); ode.yaw = 0; };
  } else if (key === 'coat') { // the night Ode came over the wall: red light, a long shadow, Pell holding out a coat
    scene.background = new THREE.Color(0x06050f); scene.fog = new THREE.Fog(0x06050f, 9, 30); // the wall at night: violet dark, the camp's fire low and amber on one side, Pell's lamp teal on the other
    const back = new THREE.Mesh(new THREE.PlaneGeometry(30, 22), new THREE.MeshBasicMaterial({ map: softTex(), color: 0x5a2fd8, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); back.position.set(0, 4, -10); scene.add(back);
    const glo = (col, x, y, w, op) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w), new THREE.MeshBasicMaterial({ map: softTex(), color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.position.set(x, y, -9); scene.add(m); return m; };
    const fireG = glo(0xff8a3a, -7, 1.2, 12, .7), lampG = glo(0x2fd8c8, 6, 3.4, 9, .6); glo(0xc81e14, 0, 7.5, 7, .35); // and far up, small, the Spire's red
    const gr = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), floorM(0x0e0b1a)); gr.rotation.x = -Math.PI / 2; scene.add(gr);
    for (let i = 0; i < 9; i++) { const st = new THREE.Mesh(new THREE.PlaneGeometry(40, .14), new THREE.MeshBasicMaterial({ color: 0x2a1c5a, transparent: true, opacity: .6, depthWrite: false })); st.rotation.x = -Math.PI / 2; st.position.set(0, .004, -8 + i * 1.6); scene.add(st); }
    pool(scene, 0xff8a3a, -4.5, -1, 11, .4); pool(scene, 0x2fd8c8, 3.2, -1, 9, .4); pool(scene, 0x5a2fd8, 0, -5, 16, .3);
    let pell = null;
    if (O.other) { pell = new Actor(O.other, scene); pell.setWeapon('none'); pell.x = 1.05; pell.z = -.3; pell.yaw = -Math.PI / 2 - .25; pell.echoAmt = 0; pell.play('offer', { snap: true }); }
    else { const P = torchbearers([[1.05, -.3, -Math.PI / 2 - .25, 1.15]], { flame: .25 }); scene.add(P); pell = { sil: P }; }
    const coat = new THREE.Group(); scene.add(coat); const cm = basic(0x0b0b0d);
    const cb = new THREE.Mesh(new THREE.CylinderGeometry(.2, .3, 1.05, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0x0b0b0d, side: THREE.DoubleSide })); cb.scale.z = .45; cb.position.y = -.1; coat.add(cb);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(.17, .03, 6, 16), basic(0x2a9d92)); collar.rotation.x = Math.PI / 2; collar.position.y = .43; collar.scale.y = .45; coat.add(collar);
    for (const sx of [-1, 1]) { const sl = new THREE.Mesh(new THREE.CylinderGeometry(.06, .08, .8, 6), cm); sl.position.set(sx * .23, .05, 0); sl.rotation.z = sx * .12; coat.add(sl); }
    coat.position.set(.62, .95, -.18); coat.rotation.y = -.3; const hv = new THREE.Vector3();
    ode.setWeapon('rattle'); ode.x = -2.4; ode.z = .2; ode.yaw = Math.PI / 2 + .15; ode.perform('torchMarch', 70, 0, .01);
    let stopped = false;
    upd = (t, dt) => { if (!stopped) { ode.x = Math.min(-.35, ode.x + dt * .5); if (ode.x >= -.35) { stopped = true; ode.stopMoves(.4); ode.play('pWard', { fade: .5 }); } }
      if (pell && pell.sil) pell.sil.userData.update(t, 0);
      if (pell && pell.rig) { pell.rig.by.handR.getWorldPosition(hv); coat.position.set(hv.x, hv.y - .5, hv.z); coat.rotation.z = Math.sin(t * 1.3) * .03; } else coat.position.y = .95 + Math.sin(t * 1.3) * .015; back.material.opacity = .7 + Math.sin(t * .9) * .08; fireG.material.opacity = .6 + Math.sin(t * 9) * .06 + Math.sin(t * 5.3) * .05; lampG.material.opacity = .55 + Math.sin(t * 2) * .06;
      const k = Math.min(1, t / 10.5), e = k * k * (3 - 2 * k); cam.up.set(0, 1, 0); cam.position.set(-.2 - e * .3, 1.2 + e * .2, 5.6 - e * 2); cam.lookAt(.1, 1.25, -.3);
      const tp = tipOf(); lights([[-5, 1.4, -1, 10, 1.25, .6, .22], [tp.x, tp.y, tp.z, 3.5, .3, 1.1, 1], [3.5, 2.6, -1.5, 8, .15, .85, .78], [0, 4, -6, 12, .35, .2, .9]]); ambient([.14, .1, .26], [.04, .03, .09], [.03, .02, .04]); ode.yaw = Math.PI / 2 + .15; };
    const pu = upd; upd = (t, dt) => { pu(t, dt); if (pell && pell.update) { pell.vx = 0; pell.update(dt, t); pell.yaw = -Math.PI / 2 - .25; } };
  } else if (key === 'map') { // Sable's map on the camp table; a teal light walks the dotted way home across it
    scene.background = new THREE.Color(0x070604); scene.fog = new THREE.Fog(0x070604, 4, 14);
    const desk = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), basic(0x2a1c12)); desk.rotation.x = -Math.PI / 2; desk.position.y = .78; scene.add(desk);
    const mm = new THREE.MeshBasicMaterial({ map: mapTex(), fog: true }), mp = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .8), mm); mp.rotation.x = -Math.PI / 2; mp.position.set(0, .8, .1); scene.add(mp);
    const dot = new THREE.Mesh(new THREE.PlaneGeometry(.09, .09), new THREE.MeshBasicMaterial({ map: softTex(), color: 0x3fe6d4, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); dot.rotation.x = -Math.PI / 2; scene.add(dot);
    for (const [px, pz, ry] of [[-.86, -.25, .3], [.84, .42, -.4]]) { const w = new THREE.Mesh(new THREE.BoxGeometry(.09, .03, .06), basic(0x55504a)); w.position.set(px, .815, pz + .1); w.rotation.y = ry; scene.add(w); } // stones holding the corners down
    ode.setWeapon('rattle'); ode.z = -.7; ode.x = .2; ode.yaw = 0; ode.play('pWard', { fade: .3 });
    const at = k => { const f = k * (MAP_TRAIL.length - 1), i = Math.min(MAP_TRAIL.length - 2, Math.floor(f)), u = f - i, a = MAP_TRAIL[i], b = MAP_TRAIL[i + 1]; return [(a[0] + (b[0] - a[0]) * u - .5) * 1.6, (a[1] + (b[1] - a[1]) * u - .5) * .8 + .1]; };
    upd = (t) => { const k = Math.min(1, t / 10.5), e = k * k * (3 - 2 * k), fl = .86 + Math.sin(t * 13) * .05 + Math.sin(t * 7.3) * .04, [dx, dz] = at(1 - e); // home is the camp: the light walks back from the wall
      mm.color.setScalar(fl); dot.position.set(dx, .806, dz); dot.scale.setScalar(1 + Math.sin(t * 6) * .2); cam.up.set(0, 1, 0);
      cam.position.set(dx * .6 + .1, 1.25 + e * .35, dz + .55 + e * .2); cam.lookAt(dx * .75, .8, dz * .8 + .08);
      const tp = tipOf(); lights([[tp.x, tp.y, tp.z, 3.5, .35 * fl, 1.15 * fl, 1 * fl], [0, 2, 1.5, 5, .25, .18, .12]]); ambient([.12, .1, .08], [.03, .025, .02], [.03, .02, .015]); ode.yaw = 0; };
  } else if (key === 'letters') { // stopped letters coming down like snow round the Static's banner; violet behind, amber low, Ode looking up
    scene.background = new THREE.Color(0x09070f); scene.fog = new THREE.Fog(0x09070f, 9, 34);
    const gr = new THREE.Mesh(new THREE.PlaneGeometry(50, 50), floorM(0x14111c)); gr.rotation.x = -Math.PI / 2; scene.add(gr);
    const glo = (col, x, y, w, op) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w), new THREE.MeshBasicMaterial({ map: softTex(), color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.position.set(x, y, -10); scene.add(m); return m; };
    glo(0x5a2fd8, 0, 6, 26, .7); glo(0xff8a3a, -6, .5, 12, .5); glo(0x2fd8c8, 0, 4, 7, .35);
    const ban = new THREE.Mesh(new THREE.PlaneGeometry(.8, 6.4, 1, 12), new THREE.MeshBasicMaterial({ map: bannerTex(), side: THREE.DoubleSide, fog: true })); ban.position.set(0, 3.6, -3.4); scene.add(ban); const B0 = ban.geometry.attributes.position.array.slice();
    const pole = new THREE.Mesh(new THREE.BoxGeometry(1.2, .06, .06), basic(0x2a1e16)); pole.position.set(0, 6.83, -3.4); scene.add(pole);
    const pg = new THREE.PlaneGeometry(.34, .42), pm = [0xf0e8d2, 0xd8cfb4, 0xe9dcc8, 0xc9b9a0].map(c => new THREE.MeshBasicMaterial({ map: scrapTex(), color: c, side: THREE.DoubleSide, fog: true })), pages = [];
    for (let i = 0; i < 110; i++) { const m = new THREE.Mesh(pg, pm[i % 4]); m.position.set((Math.random() - .5) * 13, Math.random() * 9, -7 + Math.random() * 9); m.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6); pages.push([m, .25 + Math.random() * .5, (Math.random() - .5) * 1.6, Math.random() * 6]); scene.add(m); }
    for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(pg, pm[i % 4]); m.rotation.set(-Math.PI / 2, 0, Math.random() * 6); m.position.set((Math.random() - .5) * 12, .01 + i * .0004, -6 + Math.random() * 8); scene.add(m); }
    pool(scene, 0x5a2fd8, 0, -4, 16, .35); pool(scene, 0xff8a3a, -4.5, -2, 9, .3); pool(scene, 0x3fe6d4, 0, .2, 5, .4);
    ode.setWeapon('rattle'); ode.yaw = Math.PI; ode.z = .3; ode.perform('torchHigh', 70, 0, .01);
    upd = (t, dt) => { for (const [m, v, r, ph] of pages) { m.position.y -= v * dt; m.position.x += Math.sin(t * .8 + ph) * dt * .25; m.rotation.x += r * dt; m.rotation.z += r * dt * .6; if (m.position.y < 0) m.position.y += 9; }
      const P = ban.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const y = B0[i * 3 + 1], w = (3.2 - y) / 6.4; P.setZ(i, Math.sin(t * 1.6 + y * 1.3) * .12 * w); P.setX(i, B0[i * 3] + Math.sin(t * 1.1 + y) * .05 * w); } P.needsUpdate = true;
      const k = Math.min(1, t / 10.5), e = k * k * (3 - 2 * k); cam.up.set(0, 1, 0); cam.position.set(1.5 - e * 1.1, .6 + e * .5, 4.6 - e * 1.3); cam.lookAt(0, 2.1 + e * .5, -3);
      const tp = tipOf(); lights([[tp.x, tp.y, tp.z, 5, .3, 1.1, 1], [-4, 1, -2, 9, .8, .42, .16], [0, 5, -6, 12, .35, .2, .9]]); ambient([.14, .1, .26], [.04, .03, .09], [.03, .02, .04]); ode.yaw = Math.PI; };
  } else if (key === 'torches') { // two of the Static back to back under the black Spire, the sky burning amber into violet, embers going up
    scene.add(sky([.1, .05, .22], [.95, .5, .16], 300)); scene.fog = new THREE.Fog(0x2a1220, 30, 160);
    const gr = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), floorM(0x0c0810)); gr.rotation.x = -Math.PI / 2; scene.add(gr);
    const blk = new THREE.MeshBasicMaterial({ color: 0x06040a, fog: false });
    const sp = new THREE.Mesh(new THREE.ConeGeometry(9, 46, 5), blk); sp.position.set(0, 23, -60); scene.add(sp);
    for (const [x, h, w, z] of [[-26, 16, 16, -52], [24, 13, 18, -50], [-48, 10, 20, -46], [50, 11, 22, -48], [10, 8, 12, -44], [-12, 9, 12, -45]]) { const m = new THREE.Mesh(new THREE.ConeGeometry(w, h, 4), blk); m.position.set(x, h / 2, z); m.rotation.y = x; scene.add(m); }
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, m = new THREE.Mesh(new THREE.SphereGeometry(.5, 8, 6), glowMat(0xff3a22, .9)); m.position.set(Math.cos(a) * 6, 30 + Math.sin(a) * 2.2, -59); scene.add(m); } // the seven seats, lit
    const eg = new THREE.PlaneGeometry(.05, .05), em = glowMat(0xffb060, .9), tm = glowMat(0x3fe6d4, .9), emb = [];
    for (let i = 0; i < 120; i++) { const m = new THREE.Mesh(eg, i % 5 ? em : tm); m.position.set((Math.random() - .5) * 14, Math.random() * 8, -6 + Math.random() * 9); emb.push([m, .4 + Math.random() * 1.2, Math.random() * 6]); scene.add(m); }
    let pell = null;
    if (O.other) { pell = new Actor(O.other, scene); pell.setWeapon('none'); pell.x = .3; pell.z = 0; pell.echoAmt = 0; }
    else { const P = torchbearers([[.34, 0, Math.PI / 2 - .45, 1.15]], { flame: .9 }); scene.add(P); pell = { sil: P }; }
    pool(scene, 0xff8a3a, 0, -9, 30, .35); pool(scene, 0x3fe6d4, 0, .2, 6, .4);
    ode.setWeapon('rattle'); ode.x = -.3; ode.perform('torchHigh', 60, 0, .01);
    upd = (t, dt) => { for (const [m, v, ph] of emb) { m.position.y += v * dt; m.position.x += Math.sin(t + ph) * dt * .3; if (m.position.y > 8) m.position.y -= 8; m.lookAt(cam.position); }
      const k = Math.min(1, t / 10.5), e = k * k * (3 - 2 * k), a = -.3 + e * .6; cam.up.set(0, 1, 0); cam.position.set(Math.sin(a) * (5.4 - e), .75 + e * .25, Math.cos(a) * (5.4 - e)); cam.lookAt(0, 1.75, 0);
      ode.yaw = -Math.PI / 2 + .45; if (pell.sil) pell.sil.userData.update(t, .6); else { pell.yaw = Math.PI / 2 - .45; pell.vx = 0; pell.update(dt, t); }
      const tp = tipOf(); lights([[tp.x, tp.y, tp.z, 5, .3, 1.1, 1], [0, 2, -7, 14, 1.3, .6, .2], [3, 3, 3, 8, .3, .2, .7]]); ambient([.5, .28, .16], [.12, .07, .2], [.1, .05, .05]); };
  } else if (key === 'field') { // looking straight down at the Static lying in the grass past the salt. (Built on its side: the grass is a wall and the camera is level, turning slowly)
    scene.background = new THREE.Color(0x2f6a3a);
    const gt = grassTex(); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(5, 5);
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ map: gt })); wall.position.set(0, .9, -.16); scene.add(wall);
    const bg = new THREE.ConeGeometry(.012, .22, 3); bg.rotateX(Math.PI / 2); const blades = new THREE.InstancedMesh(bg, new THREE.MeshBasicMaterial({ color: 0xffffff }), 1400), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), cl = new THREE.Color();
    for (let i = 0; i < 1400; i++) { E.set((Math.random() - .5) * .9, (Math.random() - .5) * .9, 0); Q.setFromEuler(E); M4.compose(new THREE.Vector3((Math.random() - .5) * 9, .9 + (Math.random() - .5) * 7, -.08), Q, new THREE.Vector3(1, 1, .6 + Math.random())); blades.setMatrixAt(i, M4); cl.setRGB(.16 + Math.random() * .2, .42 + Math.random() * .3, .18 + Math.random() * .1); blades.setColorAt(i, cl); }
    scene.add(blades);
    const flw = new THREE.SphereGeometry(.022, 6, 5); for (let i = 0; i < 60; i++) { const m = new THREE.Mesh(flw, basic([0xf2ead0, 0xe8c24a, 0x9adfd6][i % 3])); m.position.set((Math.random() - .5) * 8, .9 + (Math.random() - .5) * 6, .02); scene.add(m); }
    const fr = [], cast = (O.cast && O.cast.length ? O.cast : [O.other || O.built]), lay = [[-1.25, 1.75, 1.0, 'pAntlers'], [1.3, .45, -1.25, 'sitLook'], [-.95, -.5, 2.45, 'pWard']];
    lay.slice(0, Math.max(2, cast.length)).forEach(([x, y, rz, pose], i) => { const a = new Actor(cast[i % cast.length], scene), pv = new THREE.Group(); a.setWeapon('none'); a.echoAmt = 0; scene.remove(a.group); pv.add(a.group); pv.position.set(x, y, 0); pv.rotation.z = rz; scene.add(pv);
      if (pose !== 'sitLook') a.play(pose, { snap: true }); if (a.blob) a.blob.visible = false; (a.shadow || []).forEach(m => m.visible = false); a.x = 0; a.z = 0; a.yaw = 0; fr.push(a); });
    ode.setWeapon('none'); ode.yaw = 0; ode.play('pAntlers', { snap: true }); if (ode.blob) ode.blob.visible = false; (ode.shadow || []).forEach(m => m.visible = false);
    upd = (t, dt) => { for (const a of fr) { a.vx = 0; a.yaw = 0; a.update(dt || .016, t); } const k = Math.min(1, t / 11), e = k * k * (3 - 2 * k), a = .55 - e * .5; cam.up.set(Math.sin(a), Math.cos(a), 0);
      cam.position.set(.2 - e * .2, .95, 6.4 - e * 2.4); cam.lookAt(0, .95 + e * .2, 0); blades.rotation.z = Math.sin(t * .7) * .004;
      lights([[1, 3, 5, 14, 1.1, 1.05, .9]]); ambient([.95, .92, .78], [.45, .55, .5], [.25, .34, .2]); ode.yaw = 0; };
  } else if (key === 'walkback') { // dawn on the Saltreach after a fall: Ode walking back to camp, and far behind, at the wall, the tall thing that brought them out
    scene.add(sky([.14, .18, .4], [.98, .62, .36], 300)); scene.fog = new THREE.Fog(0x7a6064, 40, 230);
    const gr = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), floorM(0x2c2a28)); gr.rotation.x = -Math.PI / 2; scene.add(gr);
    const wall = new THREE.Mesh(new THREE.BoxGeometry(320, 16, 3), basic(0x2c2a36)); wall.position.set(0, 8, -150); scene.add(wall);
    for (let i = 0; i < 9; i++) { const h = 20 + (i * 37 % 14), tw = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.6, h, 10), basic(0x262430)); tw.position.set(-120 + i * 30, h / 2, -151); scene.add(tw); }
    const sp = new THREE.Mesh(new THREE.ConeGeometry(9, 60, 5), basic(0x1c1a26)); sp.position.set(26, 30, -175); scene.add(sp);
    const sun = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshBasicMaterial({ map: softTex(), color: 0xffa860, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); sun.position.set(-70, 4, -200); scene.add(sun);
    const hood = new THREE.Group(); hood.position.set(7, 0, -62); hood.scale.setScalar(1.25); scene.add(hood); const hm = new THREE.MeshBasicMaterial({ color: 0x0c0a10, fog: false });
    const hb = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 2.6, 8, 14), hm); hb.position.y = 4; hood.add(hb); const hh = new THREE.Mesh(new THREE.SphereGeometry(1.05, 14, 10), hm); hh.position.y = 8.6; hh.scale.set(1, 1.25, 1); hood.add(hh);
    const ey = glowMat(0xb48cff, .9); for (const sx of [-.25, .25]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.14, 8, 6), ey); e.position.set(sx, 8.6, .95); hood.add(e); }
    const tp0 = pool(scene, 0x3fe6d4, 0, 0, 5, .3);
    ode.setWeapon('rattle'); ode.yaw = 0; ode.z = -6; ode.perform('torchMarch', 78, 0, .01);
    upd = (t, dt) => { ode.z += .8 * dt; tp0.position.set(ode.x, .02, ode.z + .3); ey.opacity = Math.max(0, .9 - t * .09); sun.position.y = 4 + t * .5;
      cam.up.set(0, 1, 0); cam.position.set(1.8 - t * .06, 1.0 + t * .05, ode.z + 5.4 + t * .12); cam.lookAt(.5, 1.6, ode.z - 5);
      const tp = tipOf(); lights([[tp.x, tp.y, tp.z, 4, .3, 1.1, 1], [-20, 6, -30, 60, .9, .5, .25]]); ambient([.6, .44, .36], [.2, .2, .32], [.13, .11, .11]); ode.yaw = 0; };
  } else if (key === 'morning') { // the camp at first light after the Spire went quiet: the fire low, the Static round it, the string lamps going out one by one
    scene.add(sky([.22, .38, .62], [1, .74, .44], 300)); scene.fog = new THREE.Fog(0xa88a78, 40, 220);
    const gr = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), floorM(0x3a3632)); gr.rotation.x = -Math.PI / 2; scene.add(gr);
    const sun = new THREE.Mesh(new THREE.PlaneGeometry(110, 110), new THREE.MeshBasicMaterial({ map: softTex(), color: 0xffc070, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); sun.position.set(-40, 2, -210); scene.add(sun);
    for (const [x, z, c] of [[-5, -4, 0x8a7450], [5.5, -5, 0x7a4630], [7, 1.5, 0x8a7450]]) { const tn = new THREE.Mesh(new THREE.ConeGeometry(1.5, 2, 4), basic(c)); tn.position.set(x, 1, z); tn.rotation.y = x; scene.add(tn); }
    for (let i = 0; i < 6; i++) { const lg = new THREE.Mesh(new THREE.BoxGeometry(.12, .1, .7), basic(0x2a1c12)); lg.position.set(0, .06, 0); lg.rotation.y = i * 1.05; scene.add(lg); }
    const ember = pool(scene, 0xff8a3a, 0, 0, 4, .6), eg = new THREE.Mesh(new THREE.SphereGeometry(.16, 10, 8), glowMat(0xffa050, .9)); eg.position.y = .18; scene.add(eg);
    const bulbs = []; for (let i = 0; i < 11; i++) { const u = i / 10, bl = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), glowMat(0xffd08a, .95)); bl.position.set(-5 + u * 10.5, 2.5 - Math.sin(u * Math.PI) * .6, -4 + u * 2.5); bulbs.push(bl); scene.add(bl); }
    const fr = [], cast = O.cast && O.cast.length ? O.cast : null, seats = [[-2.1, -.6, 1.3], [1.9, -1.1, -1.05], [.4, -2.3, -.15], [-1, -2.1, .45], [2.3, .6, -1.7]];
    if (cast) seats.slice(0, cast.length).forEach(([x, z, ry], i) => { const a = new Actor(cast[i], scene); a.setWeapon('none'); a.echoAmt = 0; a.x = x; a.z = z; a.yaw = ry; fr.push([a, ry]); });
    const S = torchbearers(seats.slice(cast ? cast.length : 0).map(([x, z, ry]) => [x, z, ry, 1]), { flame: .45 }); scene.add(S);
    ode.setWeapon('rattle'); ode.x = .2; ode.z = 2.3; ode.yaw = Math.PI;
    upd = (t, dt) => { S.userData.update(t, 0); for (const [a, ry] of fr) { a.vx = 0; a.yaw = ry; a.update(dt || .016, t); }
      bulbs.forEach((b, i) => { b.material.opacity = Math.max(0, Math.min(.95, (1.2 + i * .75 - t) * 2)); }); sun.position.y = 2 + t * 1.1; eg.material.opacity = .7 + Math.sin(t * 9) * .1;
      const k = Math.min(1, t / 11), e = k * k * (3 - 2 * k); cam.up.set(0, 1, 0); cam.position.set(2.6 - e * 1.2, 1.5 + e * .9, 6.4 - e * 1.4); cam.lookAt(0, 1.2 + e * .3, -1);
      const tp = tipOf(), d = .5 + e * .5; lights([[0, .5, 0, 5, 1, .55, .22], [tp.x, tp.y, tp.z, 3, .25, .9, .8], [-20, 8, -40, 80, 1 * d, .7 * d, .4 * d]]); ambient([.5 + e * .35, .42 + e * .3, .36 + e * .2], [.2 + e * .12, .26 + e * .14, .36 + e * .1], [.14, .12, .1]); ode.yaw = Math.PI; };
  } else if (key === 'watch') { // the roof of the signal tower at night: Calder at the lamp, Ode beside him, the city below, the lamp blinking twice
    scene.add(sky([.006, .01, .025], [.13, .16, .24])); scene.fog = new THREE.Fog(0x1c2538, 80, 520);
    const city = halcyon({ seed: 11 }); city.position.set(0, -55, -170); scene.add(city);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(9, .4, 7), floorM(0x1a1b1e)); roof.position.set(0, -.2, 0); scene.add(roof);
    const par = new THREE.Mesh(new THREE.BoxGeometry(9, .9, .3), basic(0x2c2e33)); par.position.set(0, .45, -3.2); scene.add(par);
    const mast = new THREE.Mesh(new THREE.BoxGeometry(.16, 4.2, .16), basic(0x34363a)); mast.position.set(1.3, 2.1, -2.6); scene.add(mast);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(.3, 14, 10), glowMat(0x3fe6d4)); lamp.position.set(1.3, 4.3, -2.6); scene.add(lamp);
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.MeshBasicMaterial({ map: softTex(), color: 0x3fe6d4, transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); halo.position.copy(lamp.position); scene.add(halo);
    const lp = pool(scene, 0x3fe6d4, 1.3, -2, 7, .35); lp.position.y = .03;
    let cal = null; const cb = O.calder || (O.cast && O.cast[1]) || O.other;
    if (cb) { cal = new Actor(cb, scene); cal.setWeapon('none'); cal.echoAmt = 0; cal.x = 2.2; cal.z = -2.3; } else { const P = torchbearers([[2.2, -2.3, Math.PI, 1.1]], { flame: .2 }); scene.add(P); }
    ode.x = -.2; ode.z = -2.3; ode.yaw = Math.PI; ode.setWeapon('rattle');
    upd = (t, dt) => { city.userData.update(t); const blink = (t > 8.3 && t < 8.6) || (t > 8.95 && t < 9.25) ? .08 : 1, k = Math.min(1, t / 10.5), e = k * k * (3 - 2 * k);
      lamp.material.opacity = (.85 + Math.sin(t * 2) * .1) * blink; halo.material.opacity = .5 * blink; lp.material.opacity = .35 * blink; halo.lookAt(cam.position);
      if (cal) { cal.vx = 0; cal.yaw = Math.PI + .25; cal.update(dt || .016, t); }
      cam.up.set(0, 1, 0); cam.position.set(1.2 - e * .5, 2.0 - e * .25, 2.8 - e * 1.6); cam.lookAt(.9, 1.4 - e * 1.2, -40);
      const tp = tipOf(); lights([[1.3, 4.3, -2.6, 8, .3 * blink, 1 * blink, .9 * blink], [tp.x, tp.y, tp.z, 3, .3, 1, .9], [0, 30, -60, 80, .25, .2, .4]]); ambient([.12, .14, .22], [.05, .06, .1], [.02, .02, .03]); ode.yaw = Math.PI; };
  } else if (key === 'stair') { // the long stair between districts: Ode climbing, lamps on the walls going by, the Spire and its seven seats straight above
    scene.background = new THREE.Color(0x0a0814); scene.fog = new THREE.Fog(0x0a0814, 14, 60);
    const G2 = new THREE.Group(); scene.add(G2); const sm = floorM(0x3c3850), wm = basic(0x221e30), nm = new THREE.MeshBasicMaterial({ color: 0x6a62a0, fog: true }), RISE = .2, RUN = .52;
    for (let i = -8; i < 64; i++) { const st = new THREE.Mesh(new THREE.BoxGeometry(4.6, RISE, RUN), sm); st.position.set(0, i * RISE - RISE / 2, -i * RUN); G2.add(st); const ns = new THREE.Mesh(new THREE.BoxGeometry(4.6, .025, .05), nm); ns.position.set(0, i * RISE + .012, -i * RUN + RUN / 2 - .025); G2.add(ns); // the worn edge of each step catches the light
      if (((i % 4) + 4) % 4 === 0) for (const sx of [-1, 1]) { const wl = new THREE.Mesh(new THREE.BoxGeometry(.5, 9, RUN * 4), wm); wl.position.set(sx * 2.55, i * RISE + 3.6, -i * RUN - RUN * 1.5); G2.add(wl);
        const lm = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), glowMat(sx > 0 ? 0x3fe6d4 : 0xffb060, .95)); lm.position.set(sx * 2.25, i * RISE + 2.1, -i * RUN); G2.add(lm); } }
    const far = new THREE.Group(); scene.add(far); const sp = new THREE.Mesh(new THREE.ConeGeometry(5, 34, 5), new THREE.MeshBasicMaterial({ color: 0x0d0a18, fog: false })); sp.position.set(0, 30, -70); far.add(sp);
    const hl = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshBasicMaterial({ map: softTex(), color: 0x4a22c0, transparent: true, opacity: .6, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); hl.position.set(0, 34, -74); far.add(hl);
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, m = new THREE.Mesh(new THREE.SphereGeometry(.45, 8, 6), glowMat(0xff3a22, .9)); m.position.set(Math.cos(a) * 4, 37 + Math.sin(a) * 1.4, -69); far.add(m); }
    const tp0 = pool(scene, 0x3fe6d4, 0, .2, 4.5, .4); tp0.position.y = .04;
    ode.setWeapon('rattle'); ode.yaw = Math.PI; ode.perform('torchMarch', 72, 0, .01);
    let p = 0;
    upd = (t, dt) => { p += .6 * (dt || .016); const q = p % (RUN * 4); G2.position.set(0, -q / RUN * RISE, q);
      const k = Math.min(1, t / 10.5), e = k * k * (3 - 2 * k); cam.up.set(0, 1, 0); cam.position.set(1.3 - e * .9, .5 + e * .5, 4.2 - e * 1.1); cam.lookAt(0, 2.4 + e * 2.2, -7);
      const tp = tipOf(); lights([[tp.x, tp.y, tp.z, 5, .3, 1.1, 1], [2.2, 2.2, -2, 5, .1, .5, .45], [-2.2, 2.2, -2, 5, .5, .3, .12], [0, 8, -10, 16, .3, .15, .6]]); ambient([.1, .08, .2], [.035, .03, .08], [.02, .02, .035]); ode.yaw = Math.PI; };
  } else if (key === 'radio') { // the radio on its crate at night, the dial lit, the hum drawn in the air above it as a flat line. Then, for a moment, it isn't flat
    scene.background = new THREE.Color(0x07070d); scene.fog = new THREE.Fog(0x07070d, 6, 26);
    const gr = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), floorM(0x24222a)); gr.rotation.x = -Math.PI / 2; scene.add(gr);
    const crate = new THREE.Mesh(new THREE.BoxGeometry(.9, .6, .7), basic(0x3a2a1c)); crate.position.set(0, .3, 0); scene.add(crate);
    const box = new THREE.Mesh(new THREE.BoxGeometry(.6, .34, .26), basic(0x1c1e22)); box.position.set(0, .77, 0); scene.add(box);
    const dial = new THREE.Mesh(new THREE.PlaneGeometry(.26, .12), new THREE.MeshBasicMaterial({ color: 0xffc070 })); dial.position.set(-.1, .8, .132); scene.add(dial);
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .03, 10), basic(0x55504a)); knob.rotation.x = Math.PI / 2; knob.position.set(.2, .76, .14); scene.add(knob);
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, 1.3, 4), basic(0x8a8a8e)); ant.position.set(.24, 1.55, -.06); ant.rotation.z = -.18; scene.add(ant);
    pool(scene, 0xffb060, 0, .6, 3.2, .45); pool(scene, 0x3fe6d4, -1.6, .9, 4, .3);
    const N = 90, wp = new Float32Array(N * 3), wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.BufferAttribute(wp, 3));
    const wave = new THREE.Line(wg, new THREE.LineBasicMaterial({ color: 0x3fe6d4, transparent: true, opacity: .9 })), wave2 = new THREE.Line(wg, new THREE.LineBasicMaterial({ color: 0xb48cff, transparent: true, opacity: .45 })); wave.position.set(0, 1.9, 0); wave2.position.set(0, 1.93, -.05); wave.frustumCulled = wave2.frustumCulled = false; scene.add(wave, wave2);
    const fr = []; (O.cast || []).slice(0, 2).forEach((b, i) => { const a = new Actor(b, scene); a.setWeapon('none'); a.echoAmt = 0; a.x = i ? 1.7 : -1.9; a.z = i ? -.5 : -.3; const ry = i ? -1.25 : 1.3; a.yaw = ry; fr.push([a, ry]); });
    ode.setWeapon('rattle'); ode.x = .5; ode.z = 1.9; ode.yaw = Math.PI + .2;
    upd = (t, dt) => { const sing = Math.max(0, 1 - Math.abs(t - 8.6) / 1.1); // nine seconds of somebody
      for (let i = 0; i < N; i++) { const u = i / (N - 1), x = (u - .5) * 3, env = Math.sin(u * Math.PI); wp[i * 3] = x; wp[i * 3 + 1] = env * (Math.sin(x * 40 + t * 9) * .012 + sing * (Math.sin(x * 7 + t * 5) * .22 + Math.sin(x * 13 - t * 7) * .1)); wp[i * 3 + 2] = 0; } wg.attributes.position.needsUpdate = true;
      dial.material.color.setRGB(1 * (.8 + sing * .4), .75 * (.8 + sing * .4), .44 + sing * .4);
      for (const [a, ry] of fr) { a.vx = 0; a.yaw = ry; a.update(dt || .016, t); }
      const k = Math.min(1, t / 11), e = k * k * (3 - 2 * k); cam.up.set(0, 1, 0); cam.position.set(2.2 - e * 1.5, 1.3 + e * .35, 4.6 - e * 1.6); cam.lookAt(0, 1.2 + e * .2, 0);
      const tp = tipOf(); lights([[0, 1.1, .5, 4, .9, .6, .3], [tp.x, tp.y, tp.z, 3.5, .3, 1.1, 1], [0, 2, 0, 5, .1 + sing * .5, .4 + sing * .7, .4 + sing * .6]]); ambient([.1, .1, .16], [.035, .035, .06], [.03, .025, .02]); ode.yaw = Math.PI + .2; };
  } else if (key === 'fall') { // the broken gate: Ode in the air, the sky all round, pieces of the gate falling with them, the inner city's fires far below
    scene.add(sky([.18, .34, .5], [.75, .62, .45], 300));
    const bits = []; const mats = [basic(0x8a8278), basic(0x5a4a3c), basic(0xb8b0a0), basic(0x6a2a20)];
    for (let i = 0; i < 26; i++) { const s = .2 + Math.random() * .9, m = new THREE.Mesh(i % 3 ? new THREE.BoxGeometry(s * .2, s * 2.4, s * .2) : new THREE.BoxGeometry(s, s * .6, s * .8), mats[i % 4]);
      m.position.set((Math.random() - .5) * 12, (Math.random() - .5) * 14, -2 - Math.random() * 10); m.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6); bits.push([m, (Math.random() - .5) * 1.4, .4 + Math.random() * 1.3]); scene.add(m); }
    const clouds = []; for (let i = 0; i < 16; i++) { const c = new THREE.Mesh(new THREE.PlaneGeometry(14, 8), new THREE.MeshBasicMaterial({ map: softTex(), color: 0xf4efe4, transparent: true, opacity: .45, depthWrite: false, fog: false }));
      c.position.set((Math.random() - .5) * 50, (Math.random() - .5) * 40, -18 - Math.random() * 30); clouds.push(c); scene.add(c); }
    const fire = new THREE.Mesh(new THREE.PlaneGeometry(60, 18), new THREE.MeshBasicMaterial({ map: softTex(), color: 0xff8a3a, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); fire.position.set(0, -16, -20); scene.add(fire);
    ode.setWeapon('rattle'); ode.perform('freefall', 90, 0, .01); ode.sink = 0;
    upd = (t, dt) => { for (const [m, r, up] of bits) { m.position.y += up * dt * 2.2; m.rotation.x += r * dt; m.rotation.z += r * dt * .7; if (m.position.y > 9) m.position.y -= 18; }
      for (const c of clouds) { c.position.y += dt * 3.2; if (c.position.y > 22) c.position.y -= 44; c.lookAt(cam.position); }
      fire.position.y = -16 + t * .35; fire.material.opacity = .55 + t * .03;
      cam.position.set(Math.sin(t * .2) * 1.5, -.6 - t * .05, 4.6 - t * .08); cam.lookAt(0, 2.1, 0); cam.up.set(Math.sin(t * .3) * .25, 1, 0).normalize();
      lights([[2, 8, 4, 30, 1.4, 1.25, 1.05], [0, -8, -6, 30, .9, .45, .2]]); ambient([.9, .85, .75], [.3, .45, .6], [.5, .3, .18]); };
  }
  return { scene, cam, ode, upd };
}

export const VISION_KEYS = Object.keys(VISIONS);
export const VISION_INFO = Object.fromEntries(Object.entries(VISIONS).map(([k, v]) => [k, { title: v.title, line: v.lines[0][1] }]));

export function createVisions(renderer, getOde) {
  const el = document.createElement('div'); el.id = 'vision';
  el.innerHTML = '<div class="vt"></div><div class="vl"></div><div class="vs">tap to go on</div>';
  const css = document.createElement('style');
  css.textContent = `#vision{position:fixed;inset:0;z-index:40;pointer-events:none;display:none}#vision.on{display:block}
    #vision .vt{position:absolute;top:9%;left:0;right:0;text-align:center;font:700 clamp(14px,2.4vw,22px) 'Courier New',monospace;letter-spacing:.5em;color:#d8f5ef;opacity:.85;text-shadow:0 0 12px rgba(63,214,200,.6)}
    #vision .vl{position:absolute;bottom:13%;left:8%;right:8%;text-align:center;font:italic clamp(16px,2.8vw,28px)/1.35 Georgia,serif;color:#efe9da;text-shadow:0 2px 6px #000,0 0 18px rgba(0,0,0,.8);min-height:2.7em}
    #vision .vs{position:absolute;bottom:4%;right:5%;font:11px system-ui;letter-spacing:.2em;text-transform:uppercase;color:#fff;opacity:.35}
    #vision:before,#vision:after{content:'';position:absolute;left:0;right:0;height:max(9%,calc(60px + env(safe-area-inset-top)));background:#000}#vision:before{top:0}#vision:after{bottom:0}`;
  document.head.appendChild(css); document.body.appendChild(el);
  let V = null, onEnd = null;
  const skip = e => { if (V && V.t > .6) { V.skip = true; if (e && e.cancelable) e.preventDefault(); } };
  addEventListener('keydown', skip, true); addEventListener('pointerdown', skip, true);

  function start(key, then) {
    const D = VISIONS[key]; if (!D) { then && then(); return false; }
    const b = visionScene(key, getOde()); V = { key, D, t: 0, li: -1, ...b }; onEnd = then;
    el.querySelector('.vt').textContent = ''; el.querySelector('.vl').textContent = ''; el.classList.add('on'); return true;
  }
  function end() { if (!V) return; V.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); }); V = null; el.classList.remove('on'); const f = onEnd; onEnd = null; f && f(); }
  // one frame of the vision; returns false when nothing is playing, so the game draws itself
  function frame(dt) {
    if (!V) return false; V.t += dt; const t = V.t, D = V.D;
    const pads = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : []; if (t > .6 && pads.some(p => p.buttons.some(b => b.pressed))) V.skip = true;
    V.upd(t, dt); V.ode.vx = V.ode.vx || 0; V.ode.update(dt, t);
    G.uTime.value = t; G.uView.value.copy(V.cam.position).sub(new THREE.Vector3(V.ode.x, 1.5, V.ode.z)).normalize();
    // the title types in, then each line in its turn
    const ti = Math.min(D.title.length, Math.floor(t * 22)); el.querySelector('.vt').textContent = D.title.slice(0, ti);
    let li = -1; for (let i = 0; i < D.lines.length; i++) if (t >= D.lines[i][0]) li = i;
    if (li >= 0) { const [s, txt] = D.lines[li], n = Math.floor((t - s) * 38); el.querySelector('.vl').textContent = txt.slice(0, n); el.querySelector('.vl').style.opacity = Math.min(1, (t - s) * 3) * (li === D.lines.length - 1 ? Math.min(1, (D.dur - t) * 1.5) : Math.min(1, ((D.lines[li + 1] || [D.dur])[0] - t) * 3)); }
    V.cam.aspect = innerWidth / innerHeight; V.cam.updateProjectionMatrix();
    renderer.setRenderTarget(null); renderer.render(V.scene, V.cam);
    if (t > D.dur || V.skip) end();
    return true;
  }
  /* ---------- signal bleed: in a run a scene can break through for a moment, torn and scrambled, the way the Hush leaves a memory ---------- */
  const bl = document.createElement('div'); bl.id = 'bleed'; bl.innerHTML = '<div class="bt"></div>'; document.body.appendChild(bl);
  const css2 = document.createElement('style');
  css2.textContent = `#bleed{position:fixed;inset:0;z-index:39;pointer-events:none;display:none}#bleed.on{display:block}
    #bleed:before{content:'';position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.34) 0 2px,transparent 2px 5px)}
    #bleed:after{content:'';position:absolute;inset:0;background:linear-gradient(100deg,rgba(63,230,212,.16),rgba(162,76,255,.2));mix-blend-mode:screen;animation:bleedF .14s steps(2) infinite}
    @keyframes bleedF{0%{opacity:.4;transform:translateX(-6px)}100%{opacity:1;transform:translateX(5px)}}
    #bleed .bt{position:absolute;left:6%;right:6%;bottom:19%;text-align:center;font:700 clamp(13px,2.2vw,20px) 'Courier New',monospace;letter-spacing:.22em;color:#bff7ef;text-shadow:2px 0 #a24cff,-2px 0 #3fe6d4,0 0 14px rgba(63,230,212,.7);z-index:2}`;
  document.head.appendChild(css2);
  let F = null; const NOISE = '▓▒░/|_-=:';
  const scramble = (txt, k) => txt.toUpperCase().split('').map(c => c === ' ' ? ' ' : Math.random() < k ? NOISE[Math.floor(Math.random() * NOISE.length)] : c).join('');
  const GK = ['uLP', 'uLC', 'uSunCol', 'uSky', 'uGnd', 'uView'], GN = ['uFogK', 'uImpact', 'uTime'];
  const snap = () => { const o = {}; for (const k of GK) { const v = G[k].value; o[k] = Array.isArray(v) ? v.map(q => q.clone()) : v.clone(); } for (const k of GN) o[k] = G[k].value; return o; };
  const put = o => { for (const k of GK) { const v = G[k].value; if (Array.isArray(v)) v.forEach((q, i) => q.copy(o[k][i])); else v.copy(o[k]); } for (const k of GN) G[k].value = o[k]; };
  function flash(key, dur = .8) {
    const D = VISIONS[key]; if (!D || V || F) return false;
    const keep = snap(), b = visionScene(key, getOde()), t0 = 1 + Math.random() * 5.5; for (let t = 0; t < t0; t += 1 / 10) { b.upd(t, 1 / 10); b.ode.update(1 / 10, t); } put(keep);
    F = { ...b, t: t0, age: 0, dur, bands: [], bt: 0, full: false, line: D.lines[Math.floor(Math.random() * D.lines.length)][1], title: D.title };
    bl.classList.add('on'); return true;
  }
  // drawn over the game's own frame: a few torn bands of the scene, re-cut many times a second, and now and then the whole of it
  function flashFrame(dt) {
    if (!F) return false; F.age += dt; const k = F.age / F.dur, keep = snap(), sz = renderer.getSize(new THREE.Vector2()), W = sz.x, H = sz.y;
    F.t += dt * .5; F.upd(F.t, dt * .5); F.ode.vx = F.ode.vx || 0; F.ode.update(dt * .5, F.t); G.uTime.value = F.t; G.uView.value.copy(F.cam.position).sub(new THREE.Vector3(F.ode.x, 1.5, F.ode.z)).normalize();
    F.bt -= dt; if (F.bt <= 0) { F.bt = .05 + Math.random() * .07; const n = 2 + Math.floor(Math.random() * 5 * Math.sin(Math.min(1, k) * Math.PI) + 1); F.bands = [];
      for (let i = 0; i < n; i++) F.bands.push([Math.random() * H, 8 + Math.random() * H * .24, (Math.random() - .5) * W * .14]);
      F.full = k > .25 && k < .8 && Math.random() < .4; bl.firstChild.textContent = scramble(Math.random() < .3 ? F.title : F.line, .25 + Math.abs(k - .5) * 1.1); }
    F.cam.aspect = W / H; F.cam.updateProjectionMatrix();
    const ac = renderer.autoClear, cc = renderer.getClearColor(new THREE.Color()); renderer.setRenderTarget(null); renderer.autoClear = false; renderer.setScissorTest(true); renderer.setClearColor(0x000000);
    for (const [y, h, x] of F.full ? [[0, H, (Math.random() - .5) * 16]] : F.bands) { renderer.setScissor(0, y, W, h); renderer.setViewport(x, 0, W, H); renderer.clear(); renderer.render(F.scene, F.cam); }
    renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H); renderer.autoClear = ac; renderer.setClearColor(cc); put(keep);
    if (F.age >= F.dur) { F.scene.traverse(o => { if (o.geometry && !o.isSkinnedMesh) o.geometry.dispose(); }); F = null; bl.classList.remove('on'); }
    return true;
  }
  return { start, frame, flash, flashFrame, get flashing() { return !!F; }, get on() { return !!V; }, get V() { return V; }, keys: Object.keys(VISIONS) };
}
