// round 21: lighter shapes for far-off residents, counted words
const ctx2d = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ({ addColorStop() {} })), set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => ctx2d, width: 0, height: 0, style: {} }) };
const W = new URL('../../src', import.meta.url).pathname;
const { createCharacter, setFar, holdProp } = await import(W + '/gen/character.js'); const { NPCS } = await import(W + '/data/npcs.js');
const { nWord } = await import(W + '/core/util.js'); const { createProp } = await import(W + '/gen/props.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS', m); } else { fail++; console.log('FAIL', m); } };
const tri = (r) => { let t = 0; r.traverse((o) => { if (o.isMesh && o.visible) { const g = o.geometry; t += (g.index ? g.index.count : g.attributes.position.count) / 3; } }); return t; };
let all = true, ratio = 0;
for (const d of NPCS) { const ch = createCharacter({ ...d.look, name: d.name }, { far: true }); if (!ch.lods) { all = false; console.log('  no far shapes for', d.id); continue; } const h = tri(ch.root); setFar(ch, true); ratio = Math.max(ratio, tri(ch.root) / h); }
ok(all, 'every resident gets far shapes (' + NPCS.length + ')');
ok(ratio < 0.45, 'far shapes are under 45% of the triangles (worst ' + ratio.toFixed(2) + ')');
const ch = createCharacter({ ...NPCS[0].look }, { far: true }); const h0 = tri(ch.root);
setFar(ch, true); setFar(ch, false); ok(tri(ch.root) === h0, 'swapping back restores the full shapes exactly');
ok(ch.face.eyes.length && ch.face.mouth.geometry, 'face parts still present for blinking and talking');
holdProp(ch, createProp('mug', {}), 'R'); setFar(ch, true); let held = false; ch.root.traverse((o) => { if (o.isMesh && !ch.lods.includes(o)) held = true; }); ok(held, 'a held prop is left alone by the swap');
const pl = createCharacter({ ...NPCS[1].look }); setFar(pl, true); ok(!pl.lods && pl.far === undefined, 'players (no far option) are never swapped');
ok(nWord(1, 'guest') === '1 guest' && nWord(3, 'guest') === '3 guests' && nWord(0, 'piece') === '0 pieces', 'counted words read right for one and many');
// the residents manager: someone far from every player is drawn light, someone near is full
const src = (await import('node:fs')).readFileSync(W + '/sim/npcs.js', 'utf8');
ok(src.includes('name: def.name }, { far: true })') && /setFar\(n\.ch, near > 28/.test(src), 'residents are made with far shapes and switched by distance');
console.log(pass, 'pass', fail, 'fail');
