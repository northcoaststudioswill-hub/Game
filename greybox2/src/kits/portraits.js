/* PORTRAITS: a made-up pixel face for anyone, from a name or id (the same name always gives the same face). Skin tone,
   head shape, ten hair styles, beards, brows, eyes, a mouth with a mood, freckles or face paint, a headband, greying hair,
   and a shirt in the person's colour, shaded, 32 x 32. The talk box shows them beside each line (kits/dialogue), so
   villagers, shopkeepers and the cast each have a face.
   Kit: portrait(seed, opts) -> a data: URL (opts { skin, hair, shirt, mood: 'smile' | 'flat' | 'frown', size }),
   portraitCanvas(seed, opts). */
GB.module('portraits', { needs: [] }, (gb) => {
  const CACHE = new Map();
  const hash = (s) => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const SKIN = ['#f6d7c3', '#eac0a0', '#d9a07a', '#c48a62', '#a8714c', '#8a5a3a', '#6a4228', '#4e3020'];
  const HAIR = ['#1d1a18', '#3a2516', '#5a3a1e', '#8a5a2a', '#b88a4a', '#d8b878', '#a03a1e', '#6a6a70', '#c8c8cc', '#2a3a6a'];
  const SHIRT = ['#3d6fb0', '#b04a3a', '#3a8a5a', '#8a5ab0', '#c89a3a', '#3a8a9a', '#6a6a7a', '#a05a7a'];
  const hex = (c) => { const n = parseInt(String(c).replace('#', ''), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const shade = (c, k) => { const a = hex(c); return 'rgb(' + a.map((v) => Math.max(0, Math.min(255, Math.round(v * k)))).join(',') + ')'; };
  function draw(seed, o) {
    o = o || {}; let r = hash(seed) || 1; const R = () => { r ^= r << 13; r >>>= 0; r ^= r >>> 17; r ^= r << 5; r >>>= 0; return r / 4294967296; };
    const pick = (a) => a[Math.floor(R() * a.length)];
    const cv = document.createElement('canvas'); cv.width = cv.height = 32; const g = cv.getContext('2d');
    const px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    const skin = o.skin || pick(SKIN), hair = o.hair || (R() < 0.15 ? HAIR[7 + Math.floor(R() * 2)] : pick(HAIR)), shirt = o.shirt || pick(SHIRT);
    const wide = R() < 0.5 ? 0 : 1, jaw = Math.floor(R() * 3), style = Math.floor(R() * 10), beard = R() < 0.25, mood = o.mood || (R() < 0.6 ? 'smile' : R() < 0.5 ? 'flat' : 'frown');
    // background: a soft two-tone wash
    const bg = SHIRT[Math.floor(R() * SHIRT.length)]; px(0, 0, 32, 32, shade(bg, 0.45)); px(0, 16, 32, 16, shade(bg, 0.38));
    // long hair behind the head
    if (style === 3 || style === 7) px(8 - wide, 8, 16 + wide * 2, 17, shade(hair, 0.75));
    // shoulders and shirt
    px(5, 26, 22, 6, shirt); px(5, 26, 22, 1, shade(shirt, 1.2)); px(13, 25, 6, 2, shade(skin, 0.85)); px(14, 27, 4, 2, shade(shirt, 0.7));
    // neck, head
    px(13, 21, 6, 5, shade(skin, 0.82));
    const hx = 9 - wide, hw = 14 + wide * 2; px(hx, 7, hw, 15 - jaw, skin); px(hx + 1, 22 - jaw, hw - 2, 1 + jaw, skin); px(hx + 2, 23 - jaw + jaw, hw - 4, jaw ? 1 : 0, skin);
    px(hx + hw - 2, 8, 2, 13 - jaw, shade(skin, 0.88));   // the shaded side
    px(hx - 1, 13, 1, 4, shade(skin, 0.9)); px(hx + hw, 13, 1, 4, shade(skin, 0.85));   // ears
    // eyes, brows
    const ey = 13, el = hx + 3, er = hx + hw - 6, eye = pick(['#2a2a2a', '#3a5a8a', '#3a6a3a', '#5a3a1e']);
    px(el, ey, 3, 2, '#fff'); px(er, ey, 3, 2, '#fff'); px(el + 1, ey, 2, 2, eye); px(er + 1, ey, 2, 2, eye);
    const bt = mood === 'frown' ? 1 : 0; px(el, ey - 2 + bt, 3, 1, shade(hair, 0.8)); px(er, ey - 2, 3, 1, shade(hair, 0.8));
    // nose and mouth
    px(15, 15, 2, 3, shade(skin, 0.8));
    if (mood === 'smile') { px(13, 19, 6, 1, '#7a3a3a'); px(12, 18, 1, 1, '#7a3a3a'); px(19, 18, 1, 1, '#7a3a3a'); }
    else if (mood === 'frown') { px(13, 19, 6, 1, '#6a3a3a'); px(12, 20, 1, 1, '#6a3a3a'); px(19, 20, 1, 1, '#6a3a3a'); }
    else px(13, 19, 6, 1, '#6a3a3a');
    // marks: freckles, face paint
    const mark = R(); if (mark < 0.15) for (let i = 0; i < 5; i++) px(el + Math.floor(R() * 10), 16 + Math.floor(R() * 2), 1, 1, shade(skin, 0.7));
    else if (mark < 0.22) { px(el - 1, 16, 4, 1, pick(['#c83a3a', '#3a6ac8', '#e8e8e8'])); px(er, 16, 4, 1, pick(['#c83a3a', '#3a6ac8', '#e8e8e8'])); }
    // beard
    if (beard && style !== 3) { px(hx + 1, 18, hw - 2, 4 - jaw, shade(hair, 0.9)); px(13, 19, 6, 1, '#6a3a3a'); }
    // hair on top (ten styles)
    const H = hair, Hd = shade(hair, 0.75);
    switch (style) {
      case 0: px(hx, 5, hw, 4, H); px(hx, 9, 2, 3, H); px(hx + hw - 2, 9, 2, 3, H); break;   // short
      case 1: px(hx + 1, 6, hw - 2, 2, Hd); break;   // buzz
      case 2: px(hx - 1, 4, hw + 2, 5, H); px(hx - 1, 9, 3, 8, H); px(hx + hw - 2, 9, 3, 8, H); break;   // bob
      case 3: px(hx - 1, 4, hw + 2, 5, H); px(hx - 1, 9, 3, 15, H); px(hx + hw - 2, 9, 3, 15, H); break;   // long
      case 4: px(hx + 2, 2, hw - 4, 6, H); px(hx, 6, hw, 3, H); break;   // tall
      case 5: for (let i = 0; i < hw; i += 2) px(hx + i, 4 + (i % 4 ? 1 : 0), 2, 5, H); break;   // spiky
      case 6: px(hx, 5, hw, 3, H); px(hx + hw - 4, 4, 5, 5, H); break;   // side part
      case 7: px(hx - 2, 3, hw + 4, 7, H); px(hx - 2, 10, 3, 12, H); px(hx + hw - 1, 10, 3, 12, H); break;   // curly, big
      case 8: break;   // bald
      default: px(hx, 5, hw, 3, H); px(hx + hw / 2 - 2, 1, 4, 5, H); break;   // a bun
    }
    if (R() < 0.12) px(hx - 1, 9, hw + 2, 2, pick(['#c83a3a', '#e8e8e8', '#3a3a3a']));   // a headband
    return cv;
  }
  function portrait(seed, o) {
    const key = String(seed) + '|' + JSON.stringify(o || {});
    if (!CACHE.has(key)) { try { CACHE.set(key, draw(seed, o).toDataURL()); } catch (err) { CACHE.set(key, ''); } }
    return CACHE.get(key);
  }
  return { portrait, draw, kit: { portrait: (seed, o) => portrait(seed, o), portraitCanvas: (seed, o) => draw(seed, o) } };
});
