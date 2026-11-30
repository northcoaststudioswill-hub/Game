// Brief: a character written in layers is read into a look; a look is written back as a brief and reads the same.
module.exports = { query: '?', config: { things: [], missions: [], triggers: [] }, tests: [
  { name: 'the dock worker brief reads into the right numbers', run: async (t) => {
    const L = await t.ev(() => greybox.kit.readBrief({ name: 'Dock worker', proportions: 'man, 7 heads, shoulders 3 head-widths, short legs (inseam 3.2 heads)',
      silhouette: 'square, top-heavy', masses: 'barrel chest, thick neck, forearms as wide as upper arms, big hands',
      face: 'wide jaw, small eyes set deep under a heavy brow, nose broken to the left, angry',
      hair: 'short black hair, stubble', clothing: 'a navy work jacket open over a tight white undershirt, sleeves rolled to the elbow, jeans, boots',
      colours: 'skin tan; navy, rust, off-white', motion: 'heavy, slow to start, hard to stop' }));
    t.ok(L.body === 'man' && L.headsTall === 7 && L.legs < 1 && L.shoulders > 1.1 && L.shape === 'triangle', 'proportions and shape: ' + JSON.stringify([L.body, L.headsTall, L.legs, L.shoulders, L.shape]));
    t.ok(L.parts.chest === 1.4 && L.parts.neck > 1.1 && L.parts.hands > 1.1, 'masses ' + JSON.stringify(L.parts));
    t.ok(L.face.jaw > 1.2 && L.face.eyes < 0.9 && L.face.brow > 1.3 && L.face.expression === 'angry', 'face ' + JSON.stringify(L.face));
    t.ok(L.hair.style === 'short' && L.hair.beard === 'stubble' && L.hair.color === '#1d1d1f', 'hair ' + JSON.stringify(L.hair));
    t.ok(L.clothes.top === 'jacket' && L.clothes.sleeves === 'rolled' && L.clothes.bottom === 'pants' && L.clothes.shoes === 'boots', 'clothes ' + JSON.stringify(L.clothes));
    t.ok(L.colors.top === '#22304d' && L.colors.under === '#f2f0ea' && L.colors.skin === '#b07e55' && L.motion === 'heavy', 'colours ' + JSON.stringify(L.colors));
  } },
  { name: 'a look written as a brief reads back to the same look', run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit, a = k.readBrief({ proportions: 'woman, 1.62 m, 6.5 heads, wide hips', silhouette: 'round', masses: 'thin arms, big feet',
        face: 'big eyes, small nose, full lips, happy, green eyes', hair: 'long ginger hair', clothing: 'red dress, sneakers', colours: 'skin pale', motion: 'bouncy' });
      a.face.jaw = 0.93; a.fat = 0.37;
      const b = k.readBrief(k.writeBrief(a));
      return { a, b, brief: k.writeBrief(a) };
    });
    const same = (x, y, path) => { if (typeof x === 'number') return Math.abs(x - y) < 0.011 || path; if (typeof x !== 'object') return x === y || path; for (const k of Object.keys(x)) { const s = same(x[k], y[k], path + '.' + k); if (s !== true) return s; } return true; };
    t.ok(same(r.a, r.b, 'look') === true, 'differs at ' + same(r.a, r.b, 'look') + '\n' + JSON.stringify(r.brief));
  } },
  { name: 'the library keeps looks on the device and in files', run: async (t) => {
    const r = await t.ev(() => {
      const k = greybox.kit, L = k.readBrief({ name: 'Nell', hair: 'bun' });
      k.saveLook(L); const names = k.savedLooks(), back = k.loadLook('Nell');
      const file = k.lookFile(L), fromFile = k.readLookFile(file); k.deleteLook('Nell');
      const d = k.castLook('nell', L);
      return { names, back: back.hair.style, file: JSON.parse(file).format, fromFile: fromFile.hair.style, gone: !k.savedLooks().includes('Nell'), cast: !!greybox.gb.game.cast.nell.look, h: d.headK > 0 };
    });
    t.ok(r.names.includes('Nell') && r.back === 'bun' && r.file === 'greybox-look' && r.fromFile === 'bun' && r.gone && r.cast && r.h, JSON.stringify(r));
  } }
] };
