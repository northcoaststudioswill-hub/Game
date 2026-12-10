// Relics: things the lampbearers before Ode carried into Halcyon and set down on a cairn when they could not carry them
// any further. One waits under a violet seal in some rooms; when the room goes quiet the seal lifts and Ode can take it.
// A relic lasts one run, like a gift, but each one costs something too. Each one comes out of a song.
import * as THREE from './three.module.min.js';

// what each relic does is applied by game.js through `f(pl)`; the hooks (mallet, button, hand) are read off pl.relic
export const RELICS = [
  { id: 'glass', n: 'Cracked Lamp Glass', song: 'Keep My Lamp Lit', d: 'Flare reaches 40% further. It recharges 15% slower.',
    t: 'The glass off a lampbearer\'s lamp, cracked right across. The crack throws the light wider.',
    f: pl => { pl.flareR *= 1.4; pl.flareMax *= 1.15; } },
  { id: 'spool', n: 'Spool of Teal Wire', song: 'Everybody Hums', d: '+1 Sparkwire charge. Each wire crackles 20% softer.',
    t: 'Somebody wound it tight and kept it in a sleeve. The wire was teal. It is the only teal thing in the district.',
    f: pl => { pl.spMax++; pl.spCh++; pl.spDmg *= .8; } },
  { id: 'envelope', n: 'The White Envelope', song: 'Everybody Hums', d: '+30 max HP and heal 30. Your strikes land 10% softer.',
    t: 'A Certificate of Contentment, never opened. It is heavier than paper should be. It makes you feel well, and slower to anger.',
    f: pl => { pl.maxhp += 30; pl.hp = Math.min(pl.maxhp, pl.hp + 30); pl.dmg *= .9; } },
  { id: 'mallet', n: 'Bell-ringer\'s Mallet', song: 'Everybody Hums', d: 'Every fourth strike that lands rings out and knocks back whatever is near.',
    t: 'Worn to the shape of one hand. Whoever held it rang the hours a little late, on purpose, for years.',
    f: pl => { pl.relic.mallet = 1; } },
  { id: 'shard', n: 'Kiln Shard', song: 'Lamplight Carry Me', d: 'Strikes land 30% harder. You take 15% more damage.',
    t: 'A sliver from the Glazeworks kiln, still warm. "Glaze my throat and steal the sound." Somebody kept the piece that did it.',
    f: pl => { pl.dmg *= 1.3; pl.dr = 1 - (1 - pl.dr) * 1.15; } },
  { id: 'button', n: 'A Coat Button', song: 'Lamplight Carry Me', d: 'Once this run, the blow that would put you down is taken by an echo instead.',
    t: 'Teal thread through it. It is off a coat like yours. It is off your coat. You have not lost a button.',
    f: pl => { pl.relic.button = 1; } },
  { id: 'shell', n: 'Salt Reach Shell', song: 'Salt Reach', d: '+1 dash charge. Dashes recharge 20% slower.',
    t: 'From the shore past the wall. Hold it up and it does not hum. It makes the other sound, the one the sea makes.',
    f: pl => { pl.dashMax++; pl.dashCh++; pl.dashCdMax *= 1.2; } },
  { id: 'hand', n: 'Porcelain Hand', song: 'Don\'t Put Me Somewhere', d: 'Heal 6 every time a room goes quiet. 10 less max HP.',
    t: 'A hand broken off at the wrist, fingers open. Please don\'t put me somewhere beautiful. Somebody carried it out anyway.',
    f: pl => { pl.relic.hand = 6; pl.maxhp -= 10; pl.hp = Math.min(pl.hp, pl.maxhp); } }
];

// a small model of each relic, lit like the rest of the world. Sizes are for sitting on top of the cairn
export function relicMesh(id, c) {
  const { surfMat, envU, attrs, basic } = c, g = new THREE.Group();
  const M = (col, geo, k = 7) => new THREE.Mesh(attrs(geo, k), surfMat(envU(), col));
  if (id === 'glass') { const m = M([.75, .9, .88], new THREE.CylinderGeometry(.12, .14, .26, 14, 1, true)); g.add(m); const crack = new THREE.Mesh(new THREE.PlaneGeometry(.02, .28), basic(0xffffff, .9, true)); crack.position.z = .135; crack.rotation.z = .5; g.add(crack); const fl = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), basic(0xffc070, .95, true)); g.add(fl); }
  else if (id === 'spool') { const core = M([.3, .26, .22], new THREE.CylinderGeometry(.06, .06, .2, 10)); core.rotation.z = Math.PI / 2; g.add(core); for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(.09, .025, 6, 18), basic(0x3fd6c8, 1, false)); r.rotation.y = Math.PI / 2; r.position.x = -.05 + i * .05; g.add(r); } }
  else if (id === 'envelope') { const e = M([.95, .94, .9], new THREE.BoxGeometry(.32, .02, .22)); e.rotation.x = -.6; g.add(e); const seal = new THREE.Mesh(new THREE.CircleGeometry(.04, 12), basic(0xa24cff, 1, false)); seal.position.set(0, .07, .07); seal.rotation.x = -.6 - Math.PI / 2 + Math.PI; g.add(seal); }
  else if (id === 'mallet') { const h = M([.45, .32, .2], new THREE.CylinderGeometry(.018, .022, .38, 8)); h.rotation.z = 1.1; g.add(h); const hd = M([.7, .6, .45], new THREE.CylinderGeometry(.06, .06, .13, 10)); hd.position.set(.16, .08, 0); hd.rotation.z = 1.1 - Math.PI / 2; g.add(hd); }
  else if (id === 'shard') { const s = M([.9, .88, .84], new THREE.TetrahedronGeometry(.15)); s.rotation.set(.4, .3, .8); g.add(s); const glow = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), basic(0xff8a3a, .55, true)); g.add(glow); }
  else if (id === 'button') { const b = M([.18, .3, .3], new THREE.CylinderGeometry(.08, .08, .025, 16)); b.rotation.x = 1.2; g.add(b); for (const x of [-.025, .025]) { const t = new THREE.Mesh(new THREE.BoxGeometry(.012, .012, .1), basic(0x3fd6c8, 1, false)); t.position.set(x, .02, 0); t.rotation.x = 1.2; g.add(t); } }
  else if (id === 'shell') { const s = M([.95, .85, .78], new THREE.ConeGeometry(.1, .28, 12)); s.rotation.set(1.3, 0, .4); g.add(s); }
  else if (id === 'hand') { const p = M([.92, .9, .86], new THREE.BoxGeometry(.13, .04, .14)); g.add(p); for (let i = 0; i < 4; i++) { const f = M([.92, .9, .86], new THREE.CylinderGeometry(.014, .016, .12, 6)); f.rotation.x = Math.PI / 2 - .25; f.position.set(-.045 + i * .03, .02, .12); g.add(f); } const th = M([.92, .9, .86], new THREE.CylinderGeometry(.016, .018, .09, 6)); th.rotation.set(Math.PI / 2, 0, .9); th.position.set(.08, .01, .03); g.add(th); }
  return g;
}

// the cairn: three stones stacked by hand, a stub of a candle, a seal over the top until the room is quiet
export function cairnMesh(c) {
  const { surfMat, envU, attrs, basic } = c, g = new THREE.Group(), stone = surfMat(envU(), [.42, .4, .38]);
  const S = [[.55, .22, .48, 0], [.42, .2, .36, .35], [.3, .16, .28, -.25]]; let y = 0;
  for (const [w, h, d, r] of S) { const m = new THREE.Mesh(attrs(new THREE.BoxGeometry(w, h, d), 6), stone); m.position.y = y + h / 2; m.rotation.y = r; g.add(m); y += h; }
  const candle = new THREE.Mesh(attrs(new THREE.CylinderGeometry(.03, .035, .12, 8), 6), surfMat(envU(), [.9, .86, .7])); candle.position.set(.2, .28, .12); g.add(candle);
  const flame = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 6), basic(0x9ffcf2, .9, true)); flame.scale.y = 1.7; flame.position.set(.2, .38, .12); g.add(flame);
  const seal = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .9, 24, 1, true), basic(0xa24cff, .22, true)); seal.position.y = y + .35; g.add(seal);
  g.userData = { top: y, flame, seal };
  return g;
}
