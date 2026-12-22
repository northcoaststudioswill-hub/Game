// CITY STORIES: Scrap City tells its own history. Seventeen things around town can be read: plaques, posters,
// murals, a memorial, a newspaper page, Cal's rules on the coop and Kip's own list behind the billboard.
// Walk or roll up to one and press the grab button to read it; an unread one has a little gold spark over
// it. The first read of each pays 5 bolts, and the pause menu's Records count them.
// Together they say where the city came from: the Ironworks and its forty-foot tin mascot Clanky, the canal
// that dried up, Moxie Cola, the Concrete Crown, the Galleria's opening day, the Clank gang, the night the
// lights started going out in the south lots, and why a kid lives behind a billboard.
import THREE from './three.js';
import { toon } from './materials.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// kind: plaque | poster | mural | memorial | paper | board.  at: the readable face (x, y of its centre, z);
// yaw: the way the face looks; stand: where a reader stands (checked by the bot) is in front of it.
export const STORIES = [
  { id: 'clanky', title: 'Clanky', kind: 'plaque', post: true, at: [9.2, 1.0, -7], yaw: -0.7,
    lines: ['CLANKY, the Tin Man of the Ironworks. He stood forty feet tall on the Ironworks roof and waved at every train into Scrap City.',
      'When the Ironworks shut, the trains stopped. The city could only afford to save his head.',
      'Locals swear his eyes still flicker when somebody lands something big in the plaza.'] },
  { id: 'founding', title: 'The Founding Stone', kind: 'plaque', at: [-12, 0.9, -25.97], yaw: 0,
    lines: ['SCRAP CITY. Built on the old rail yards by people who fix things.',
      'Motto, carved under the date that nobody can read any more: "If it\'s broke, it\'s ours."'] },
  { id: 'crown', title: 'The Concrete Crown', kind: 'poster', free: true, at: [27.4, 1.55, -32.6], yaw: 0, colors: ['#1a1030', '#ffd23f', '#ff4fa3'],
    head: 'THE CONCRETE CROWN', sub: 'THREE HEATS · ONE CROWN · NO RULES',
    lines: ['THE CONCRETE CROWN. Every summer since the Ironworks closed, the best skaters in Scrap City meet on the plaza stage.',
      'The crown is a hubcap that the first champion welded into a circle with a spoon from the Ironworks canteen.',
      'Nobody has ever won it twice in a row. Marquee says that\'s because nobody has ever wanted it badly enough.'] },
  { id: 'moxie', title: 'Moxie Cola', kind: 'mural', at: [82, 3.2, -89.93], yaw: 0, w: 11, h: 5,
    lines: ['MOXIE COLA. Bottled across the canal from 1950-something until the bottling line rusted solid.',
      'The fizz was so strong that a dropped bottle bounced. The slogan wrote itself: "It bounces back."',
      'Funny thing to find painted on a wall, the week a bouncing ball falls out of the sky.'] },
  { id: 'canal', title: 'Gutter Canal', kind: 'plaque', post: true, at: [6.2, 1.0, -59.6], yaw: Math.PI,
    lines: ['GUTTER CANAL. Dug to carry the Ironworks\' runoff out to the sea.',
      'The water went the same year the furnaces did. The skaters moved in the week after.'] },
  { id: 'galleria', title: 'Grand Opening', kind: 'poster', at: [-57.93, 1.7, 9.5], yaw: Math.PI / 2, colors: ['#3ff2d6', '#1a1030', '#ff4fa3'],
    head: 'GRAND OPENING!', sub: 'GUTTERGLOW GALLERIA · 60 SHOPS · ESCALATORS',
    lines: ['GRAND OPENING! The Gutterglow Galleria: sixty shops, an indoor fountain, and the city\'s very first escalator.',
      'Somebody has written across the bottom in marker: "closed 3 yrs later. still the best place to skate when it rains."'] },
  { id: 'clank', title: 'Clank Territory', kind: 'mural', at: [-10, 1.9, 41.93], yaw: Math.PI, w: 7, h: 2.6, tag: true,
    lines: ['Sprayed across the junkyard wall: CLANK RULES. NO BOARDS PAST THIS FENCE.',
      'The Clank gang are the Ironworks night shift\'s kids. They don\'t steal, they "recover".',
      'Moe Grubbins would like a word with them about his doorbell.'] },
  { id: 'lights', title: 'The Lights Go Out', kind: 'paper', at: [52.5, 1.35, 31.03], yaw: 0,
    head: 'LIGHTS OUT IN THE SOUTH LOTS', sub: 'LUX LIGHTWORKS SHUTS · WORKERS "JUST LEFT"',
    lines: ['A soggy front page, pasted to the fence: LIGHTS OUT IN THE SOUTH LOTS.',
      '"Residents report a tall shape walking the dirt lot after dark. Every lamp it passes goes dim. LUX Lightworks has shut its doors; staff say they \'just left\'."',
      'Someone has drawn a lamp with legs in the margin, and underneath: GRIMLAMP.'] },
  { id: 'memorial', title: 'The Ironworks Shrine', kind: 'memorial', at: [-125.6, 0, -32], yaw: Math.PI / 2, // (moved clear of the Rust Flats tunnel mouth at z -19)
    lines: ['Candles, plastic flowers and a faded photo of four hundred people in overalls, squinting at the camera.',
      'Under the photo: "For the Ironworks. The furnaces went cold, we didn\'t."',
      'Somebody keeps the candles lit. Nobody admits to it.'] },
  { id: 'cal', title: 'Pigeon Rules', kind: 'board', post: true, at: [-35.6, 9.35 + 1.0, -47.3], yaw: 0,
    lines: ['COO-COO CAL\'S PIGEON RULES. 1: Never feed them bread. 2: Rocco is in charge, not me.',
      '3: If they all go up at once, something is coming. Look up.'] },
  { id: 'lot9', title: 'Penalty Notice', kind: 'paper', at: [-59.5, 1.3, -38.97], yaw: 0, head: 'PENALTY NOTICE', sub: 'LOT 9 · BAY 3',
    lines: ['PENALTY NOTICE, LOT 9. Offence: a shopping cart left in Bay 3.',
      'Duration of offence: eleven years. Fine owed: more than the lot is worth. Cart: still there.'] },
  { id: 'engine', title: 'Ironworks No. 9', kind: 'plaque', at: [119.2, 2.3, 116.97], yaw: Math.PI,
    lines: ['IRONWORKS No. 9. The last engine to pull ore into Scrap City. Clanky waved her in every morning at six.',
      'The day the furnaces went cold she was parked here to wait for the next shift. The next shift never came.',
      'Someone has chalked on the cab, in neat capitals: STILL WAITING. -C.'] },
  { id: 'drivein', title: 'The Starlite', kind: 'poster', at: [-65.97, 1.75, 101.6], yaw: Math.PI / 2, colors: ['#1a1030', '#ffd23f', '#ff4fa3'],
    head: 'STARLITE DRIVE-IN', sub: 'TONIGHT: ATTACK OF THE 50 FT SKATER',
    lines: ['The Starlite showed two films a night for thirty years. Kids skated the rows between the cars while their parents watched the screen.',
      'The last film it ever showed was about a giant skateboarder. The projector melted halfway through the big finish.',
      'Somebody has written across the bottom: "screen\'s still up. climb round the back for the best view in town."'] },
  { id: 'reservoir', title: 'Reservoir No. 2', kind: 'plaque', post: true, base: -4, at: [98.5, -3.0, -76], yaw: Math.PI / 2,
    lines: ['SCRAP CITY WATER BOARD. RESERVOIR No. 2. Held the water for the Ironworks boilers: four million gallons, all of it hot by noon.',
      'When the Ironworks shut, nobody needed the water. The board drained it, welded the grate shut and forgot it was here.',
      'Somebody didn\'t forget. There are wheel marks on the banks, and they\'re fresh.'] },
  { id: 'kip', title: "Kip's List", kind: 'paper', at: [13.6, 9.7, -44.43], yaw: Math.PI, head: "KIP'S LIST", sub: 'DO NOT TOUCH',
    lines: ['A page of a school notebook, taped behind the billboard where the rain can\'t get it. Kip\'s handwriting.',
      '1. Find a board that doesn\'t fall apart. 2. Skate every spot in Scrap City. 3. Win the Concrete Crown.',
      '4. Find out whose hoodie this was. It was in the box with me.'] },
  { id: 'timecards', title: 'The Time Cards', kind: 'plaque', at: [3190.2, 1.35, 57.93], yaw: Math.PI,
    lines: ['IRONWORKS No. 9, NIGHT SHIFT. Clock in. Clock out. Be nice.',
      'Four hundred and six cards, all in their slots, all still clocked in on the same night nine years ago.',
      'There\'s one more, down in the bottom corner. It\'s a lot smaller than the others.'] },
  { id: 'canteen', title: 'Canteen Rules', kind: 'poster', at: [3257.92, 1.6, 10], yaw: -Math.PI / 2, colors: ['#2a1c24', '#ffb060', '#f4ead0'],
    head: 'CANTEEN RULES', sub: 'SPOONS: 405 OF 406',
    lines: ['CANTEEN RULES. One: no boots on the tables. Two: no singing with your mouth full. Three: the last one out feeds the cat.',
      'Four: whoever took the spoon, bring it BACK. We know it was for the crown. It\'s a very nice crown. BRING IT BACK.',
      'Somebody has added in marker: "Five: the baby gets first go of the custard."'] },
];

function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function tex(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function wrap(g, text, x, y, maxW, lh) {
  const words = text.split(' '); let line = '', yy = y;
  for (const w of words) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { g.fillText(line, x, yy); line = w; yy += lh; } else line = t; }
  if (line) g.fillText(line, x, yy); return yy;
}
const FONT = (s) => `900 ${s}px Impact, "Arial Black", sans-serif`;

function plaqueTex(s) {
  const c = canvas(256, 170), g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 256, 170); gr.addColorStop(0, '#b98a4a'); gr.addColorStop(0.5, '#8a5f2c'); gr.addColorStop(1, '#6e4a22');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 170);
  g.strokeStyle = '#e6c58a'; g.lineWidth = 6; g.strokeRect(8, 8, 240, 154);
  g.fillStyle = '#2a1a0c'; g.textAlign = 'center'; let ts = 26; g.font = FONT(ts); while (g.measureText(s.title.toUpperCase()).width > 216 && ts > 12) { ts -= 1; g.font = FONT(ts); } g.fillText(s.title.toUpperCase(), 128, 46);
  g.fillStyle = 'rgba(42,26,12,0.7)'; g.fillRect(40, 60, 176, 3);
  g.font = '700 14px Georgia, serif'; wrap(g, s.lines[0].replace(/^[A-Z ,.'-]+\. /, ''), 128, 86, 200, 18);
  return tex(c);
}
function posterTex(s) {
  const [bg, fg, ac] = s.colors || ['#e9e4d4', '#1d1b1a', '#b8433a'];
  const c = canvas(256, 360), g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 256, 360);
  g.fillStyle = ac; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(128, 150); g.arc(128, 150, 150, i * 0.7, i * 0.7 + 0.32); g.fill(); }
  g.fillStyle = fg; g.textAlign = 'center';
  let size = 40; g.font = FONT(size); while (g.measureText(s.head).width > 230 && size > 16) { size -= 2; g.font = FONT(size); }
  g.fillText(s.head, 128, 60);
  g.beginPath(); g.arc(128, 165, 52, 0, 7); g.fillStyle = fg; g.fill(); g.fillStyle = bg; g.font = FONT(44); g.fillText(s.id === 'crown' ? '♛' : '★', 128, 182);
  g.fillStyle = fg; g.font = FONT(17); wrap(g, s.sub, 128, 262, 220, 22);
  // weathering: a torn corner and some grime
  g.fillStyle = 'rgba(60,40,30,0.18)'; for (let i = 0; i < 30; i++) g.fillRect((i * 97) % 256, (i * 61) % 360, 6 + (i % 5) * 3, 2);
  g.clearRect(226, 0, 30, 30); g.fillStyle = 'rgba(0,0,0,0)';
  return tex(c);
}
function paperTex(s) {
  const c = canvas(220, 290), g = c.getContext('2d');
  g.fillStyle = s.id === 'kip' ? '#f3f0e6' : '#e6e0cc'; g.fillRect(0, 0, 220, 290);
  if (s.id === 'kip') { g.strokeStyle = '#9fc0e0'; g.lineWidth = 1; for (let y = 40; y < 290; y += 18) { g.beginPath(); g.moveTo(0, y); g.lineTo(220, y); g.stroke(); } g.strokeStyle = '#e09090'; g.beginPath(); g.moveTo(26, 0); g.lineTo(26, 290); g.stroke(); }
  g.fillStyle = '#1d1b1a'; g.textAlign = 'left';
  if (s.id === 'kip') {
    g.font = '700 20px "Comic Sans MS", "Segoe Print", cursive'; g.fillText("KIP'S LIST", 36, 32);
    g.font = '15px "Comic Sans MS", "Segoe Print", cursive';
    ['1. real board', '2. skate EVERY spot', '3. win the Crown'].forEach((t, i) => g.fillText(t, 34, 72 + i * 36)); g.font = '700 21px "Comic Sans MS", "Segoe Print", cursive'; g.fillText('4. whose hoodie??', 34, 186); g.strokeStyle = '#ff4fa3'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(52, 195); g.lineTo(196, 193); g.stroke();
    g.strokeStyle = '#ff4fa3'; g.lineWidth = 3; g.beginPath(); g.arc(150, 247, 22, 0, 7); g.stroke();
  } else {
    g.font = FONT(22); g.textAlign = 'center'; wrap(g, s.head, 110, 34, 200, 24);
    g.fillStyle = '#1d1b1a'; g.fillRect(14, 84, 192, 2);
    g.font = '700 12px Georgia, serif'; wrap(g, s.sub, 110, 104, 196, 15);
    g.fillStyle = '#5a5550'; for (let y = 130; y < 280; y += 10) g.fillRect(16 + (y % 3) * 4, y, 180 - (y % 4) * 14, 3);
  }
  return tex(c);
}
function muralTex(s) {
  const c = canvas(512, Math.round(512 * s.h / s.w)), g = c.getContext('2d'), W = c.width, H = c.height;
  g.clearRect(0, 0, W, H);
  if (s.tag) {
    g.save(); g.translate(W / 2, H / 2); g.rotate(-0.06);
    g.font = FONT(H * 0.42); g.textAlign = 'center'; g.lineWidth = 14; g.strokeStyle = '#1a1030'; g.strokeText('CLANK RULES', 0, -H * 0.02);
    g.fillStyle = '#b8433a'; g.fillText('CLANK RULES', 0, -H * 0.02);
    g.font = FONT(H * 0.16); g.lineWidth = 6; g.strokeText('NO BOARDS PAST THIS FENCE', 0, H * 0.32); g.fillStyle = '#f2c230'; g.fillText('NO BOARDS PAST THIS FENCE', 0, H * 0.32);
    g.restore(); return tex(c);
  }
  // a faded Moxie Cola wall ad: cream panel, pink bottle, the slogan
  g.fillStyle = 'rgba(232,216,176,0.92)'; g.fillRect(6, 6, W - 12, H - 12);
  g.strokeStyle = '#b8433a'; g.lineWidth = 10; g.strokeRect(14, 14, W - 28, H - 28);
  g.fillStyle = '#ff4fa3'; g.beginPath(); g.ellipse(100, H * 0.62, 34, 64, 0, 0, 7); g.fill(); g.fillRect(88, H * 0.18, 24, 60);
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(100, H * 0.62, 26, 12, 0, 0, 7); g.fill();
  g.beginPath(); g.arc(100, H * 0.3, 20, 0, 7); g.fillStyle = '#3ff2d6'; g.fill();
  g.fillStyle = '#b8433a'; g.textAlign = 'left'; let ms = 64; g.font = FONT(ms); while (g.measureText('MOXIE COLA').width > W - 200 && ms > 20) { ms -= 2; g.font = FONT(ms); } g.fillText('MOXIE COLA', 160, H * 0.45);
  g.fillStyle = '#2a2530'; g.font = FONT(30); g.fillText('IT BOUNCES BACK!', 164, H * 0.7);
  g.fillStyle = 'rgba(120,90,70,0.35)'; for (let i = 0; i < 60; i++) g.fillRect((i * 131) % W, (i * 71) % H, 10 + (i % 6) * 6, 3 + (i % 3)); // peeling paint
  return tex(c);
}

export class Lore {
  constructor(g) {
    this.g = g; this.s = { read: {} }; this.list = STORIES; this.t = 0;
    const scene = g.scene, grp = new THREE.Group(); scene.add(grp);
    const bronze = toon(0x8a5f2c), post = toon(0x2a2530);
    for (const s of STORIES) {
      const [x, y, z] = s.at, n = V3(Math.sin(s.yaw), 0, Math.cos(s.yaw));
      let face;
      if (s.kind === 'plaque' || s.kind === 'board') {
        const w = s.kind === 'board' ? 1.3 : 0.9, h = s.kind === 'board' ? 0.95 : 0.6;
        const tx = s.kind === 'board' ? paperTex({ ...s, head: 'PIGEON RULES', sub: '1 NO BREAD · 2 ROCCO IS IN CHARGE · 3 IF THEY ALL GO UP, LOOK UP' }) : plaqueTex(s);
        face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tx }));
        const back = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, h + 0.08, 0.05), s.kind === 'board' ? toon(0x6b4a33) : bronze);
        back.position.set(x - n.x * 0.03, y, z - n.z * 0.03); back.rotation.y = s.yaw; grp.add(back);
        if (s.post) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, y - h / 2 - (s.kind === 'board' ? 9.35 : 0) + 0.02, 6), post); const base = s.kind === 'board' ? 9.35 : 0; p.position.set(x - n.x * 0.06, (base + y - h / 2) / 2, z - n.z * 0.06); grp.add(p); }
      } else if (s.kind === 'poster') {
        face = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.7), new THREE.MeshLambertMaterial({ map: posterTex(s), transparent: true }));
        if (s.free) { // a plywood hoarding on two legs, the poster pasted on the front
          const ply = toon(0xc8a070), back = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.1, 0.08), ply); back.position.set(x - n.x * 0.05, y, z - n.z * 0.05); back.rotation.y = s.yaw; grp.add(back);
          for (const o of [-0.7, 0.7]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, y - 1.05 + 0.02, 0.1), post); leg.position.set(x - n.x * 0.08 + Math.cos(s.yaw) * o, (y - 1.05) / 2, z - n.z * 0.08 - Math.sin(s.yaw) * o); grp.add(leg); }
        }
      } else if (s.kind === 'paper') {
        face = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.82), new THREE.MeshLambertMaterial({ map: paperTex(s) }));
        face.rotation.z = (s.id.length % 3 - 1) * 0.06;
      } else if (s.kind === 'mural') {
        face = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), new THREE.MeshLambertMaterial({ map: muralTex(s), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
      } else if (s.kind === 'memorial') {
        // a little shrine at the foot of the wall: a framed photo, candles, flowers
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.5, 0.05), toon(0x6b4a33)); frame.position.set(x + n.x * 0.05, 0.85, z + n.z * 0.05); frame.rotation.set(-0.15, s.yaw, 0, 'YXZ'); grp.add(frame);
        face = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.4), new THREE.MeshLambertMaterial({ map: (() => { const c = canvas(128, 96), q = c.getContext('2d'); q.fillStyle = '#b8a888'; q.fillRect(0, 0, 128, 96); q.fillStyle = '#5a4a3a'; for (let i = 0; i < 24; i++) { q.beginPath(); q.arc(10 + (i % 8) * 15.5, 30 + Math.floor(i / 8) * 20, 5, 0, 7); q.fill(); q.fillRect(6 + (i % 8) * 15.5, 35 + Math.floor(i / 8) * 20, 8, 10); } q.fillStyle = '#3a2e24'; q.fillRect(0, 0, 128, 14); return tex(c); })() }));
        face.position.set(x + n.x * 0.08, 0.85, z + n.z * 0.08); face.rotation.set(-0.15, s.yaw, 0, 'YXZ'); grp.add(face);
        const flame = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffb040).multiplyScalar(2.4) }), wax = toon(0xf4efe0);
        for (let i = 0; i < 7; i++) {
          const ox = (i - 3) * 0.16, oz = 0.25 + (i % 2) * 0.16, h = 0.12 + (i % 3) * 0.07;
          const px = x + n.x * oz + Math.cos(s.yaw) * ox, pz = z + n.z * oz - Math.sin(s.yaw) * ox;
          const cnd = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, h, 8), wax); cnd.position.set(px, h / 2, pz); grp.add(cnd);
          const f = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 4), flame); f.scale.y = 1.8; f.position.set(px, h + 0.03, pz); grp.add(f);
        }
        for (let i = 0; i < 5; i++) { const fl = new THREE.Mesh(new THREE.IcosahedronGeometry(0.07, 0), toon([0xff4fa3, 0xffd23f, 0xf4efe0][i % 3])); const ox = (i - 2) * 0.22; fl.position.set(x + n.x * 0.55 + Math.cos(s.yaw) * ox, 0.07, z + n.z * 0.55 - Math.sin(s.yaw) * ox); grp.add(fl); }
        s._face = face; continue;
      }
      face.position.set(x, y, z); face.rotation.y = s.yaw + (face.rotation.y || 0); grp.add(face); s._face = face;
    }
    // the gold sparks over unread stories: one instanced mesh
    this.sparks = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.13, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffd23f).multiplyScalar(2.2) }), STORIES.length);
    this.sparks.frustumCulled = false; scene.add(this.sparks);
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._s = new THREE.Vector3(); this._p = new THREE.Vector3();
  }
  // where a reader stands: 1.2 m in front of the face, on the ground below it
  stand(s) { const [x, y, z] = s.at; const base = s.base ?? (s.id === 'cal' ? 9.35 : s.id === 'kip' ? 8.35 : 0); return V3(x + Math.sin(s.yaw) * 1.2, base, z + Math.cos(s.yaw) * 1.2); }
  get found() { return STORIES.filter((s) => this.s.read[s.id]).length; }
  get total() { return STORIES.length; }

  update(dt) {
    this.t += dt;
    const g = this.g, P = g.player;
    // sparks bob and turn over each unread story
    STORIES.forEach((s, i) => {
      const read = !!this.s.read[s.id], [x, y, z] = s.at, top = s.kind === 'memorial' ? 1.5 : y + (s.kind === 'mural' ? s.h / 2 : 0.9) + 0.35;
      this._q.setFromAxisAngle(V3(0, 1, 0), this.t * 2 + i); const k = read ? 0 : 1;
      this._m.compose(this._p.set(x, top + Math.sin(this.t * 2.4 + i) * 0.08, z), this._q, this._s.set(k, k * 1.3, k)); this.sparks.setMatrixAt(i, this._m);
    });
    this.sparks.instanceMatrix.needsUpdate = true;
    if (g.dlg || P.locked) return;
    let best = null, bd = 2.6;
    for (const s of STORIES) {
      const st = this.stand(s), d = Math.hypot(P.pos.x - st.x, P.pos.z - st.z);
      if (d < bd && Math.abs(P.pos.y - st.y) < 2.2) { bd = d; best = s; }
    }
    if (best) g.prompt(true, `Read: ${best.title}`, () => this.read(best.id));
  }

  read(id) {
    const s = STORIES.find((q) => q.id === id), g = this.g; if (!s) return;
    const first = !this.s.read[id];
    g.dialog(s.lines.map((t) => ['~', t]), () => {
      if (!first) return;
      this.s.read[id] = 1; g.addBolts?.(5, V3(...s.at));
      g.hud.toast(`City Story ${this.found}/${this.total}: ${s.title}`);
      if (this.found === this.total) g.hud.toast('Every City Story read. Scrap City has a long memory.');
      g.save?.();
    });
  }
  serialize() { return { read: { ...this.s.read } }; }
  load(s) { this.s.read = { ...(s?.read || {}) }; }
}
