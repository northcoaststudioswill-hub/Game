// THE OUTWORKS DEPOT (#depot): Karaca's League, beyond the hull, no vote. Flown to from the tug's helm.
// A lifted level: it loads only when the URL says #depot, and reaches the game through the context it's given.
// Its state (DPS) stays in the game, because the debug hooks and the save read it.
import * as THREE from 'three';

export function build(ctx) {
  const { scene, hemi, G, player, level, canvasTex, box, M, blockers, humanoid, LOOKERS, walker, COARSE, wr, USES, KEY, stand, say, L, travel,
    openPanel, wallet, standHTML, GEAR, buyCard, SAVE, saveGame, standAdd, tone, MH, objective, DPS } = ctx;
  scene.background.set(0x05070a); scene.fog.color.set(0x0a0c10); scene.fog.near = 18; scene.fog.far = 90; hemi.intensity = 1.3; G.gravity = 8.8;
  player.x = 0; player.z = -2; player.yaw = Math.PI; G.checkpoint = { x: 0, z: -2 };
  const mark = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#2a2a24'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d9a21b'; g.lineWidth = 14; g.beginPath(); g.arc(w / 2, h / 2, 80, 0, 7); g.stroke(); g.beginPath(); g.moveTo(w / 2, 30); g.lineTo(w / 2, h - 30); g.stroke(); }, false);
  for (const [x, z] of [[-8.9, -6], [8.9, -12], [-8.9, -18]]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.6), new THREE.MeshBasicMaterial({ map: mark, side: THREE.DoubleSide })); b.position.set(x, 3.2, z); b.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; level.add(b); }
  for (const [x, z] of [[-6, -9], [-6, -14], [6, -6], [6.5, -17], [-3, -20]]) { box(1.6, 1.2, 1.4, M.crate, x, .6, z, level, 1); blockers.push({ x0: x - .8, x1: x + .8, z0: z - .7, z1: z + .7 }); }
  box(4, 1, 1, M.dark, 0, .5, -15, level); blockers.push({ x0: -2, x1: 2, z0: -15.5, z1: -14.5 }); // the quartermaster's counter
  const q = humanoid({ suit: 0x7a4a24, trim: 0x2e261c, visor: 0xffb030, kind: 'work', name: 'QUARTERMASTER' }); q.root.position.set(0, 0, -16.2); LOOKERS.push({ h: q, x: 0, z: -16.2, yaw: 0 });
  const dh = humanoid({ suit: 0x6a5228, trim: 0x2a2418, visor: 0xff7030, kind: 'work', name: 'DOCKHAND' }); dh.root.position.set(5.2, 0, -3.6); dh.root.rotation.y = -Math.PI / 2; LOOKERS.push({ h: dh, x: 5.2, z: -3.6, yaw: -Math.PI / 2 }); blockers.push({ x0: 4.8, x1: 5.6, z0: -4, z1: -3.2 });
  const cc = [[0x7a4a24, 0x2e261c], [0x6a5228, 0x2a2418], [0x5a6a4a, 0x22281c]];
  for (let i = 0; i < (COARSE ? 3 : 6); i++) { const c = cc[i % 3], x = wr(-4, 4); walker({ suit: c[0], trim: c[1], visor: 0xffb030, kind: 'work' }, [[x, -4], [x * .4, -12], [x, -19, wr(1, 3)], [x * .6, -8]], {}); }
  USES.push({ id: 'quartermaster', x: 0, z: -13.6, r: 1.8, label: () => `${KEY.use}: trade with the quartermaster`, use: depotPanel });
  USES.push({ id: 'dockhand', x: 5.2, z: -3.6, r: 1.8, label: () => `${KEY.use}: the dockhand`, can: () => !DPS.talked, use: () => { DPS.talked = true;
    if (stand('outworks') >= 2) say(L('DOCKHAND', 'Commander. ...Sorry. Convict.'), L('DOCKHAND', 'They say you sell to us now. Fair prices. My brother says that doesn\'t square it. I say it\'s a start.'));
    else say(L('DOCKHAND', 'I know you. Three-oh-nine. The blockade.'), L('DOCKHAND', 'My brother was on the line when you came through it. He came home. Plenty didn\'t.'), 'I don\'t say anything clever. I am learning, slowly, when not to.'); } });
  USES.push({ id: 'undock', x: 0, z: -.6, r: 1.6, label: () => `${KEY.use}: back aboard the tug`, use: () => travel('tug', 'depot', 'The League lets us go without a word. That\'s a kind of word.') });

  function depotPanel() { openPanel('The League quartermaster', body => { const ow = stand('outworks'), disc = 1 - .1 * Math.max(0, ow) - (ow < 0 ? -.1 * ow : 0) * -1, sellH = Math.round((60 + 15 * Math.min(10, SAVE.runs || 0)) * (1 + .05 * ow));
    body.innerHTML = wallet() + standHTML() + `<div class="psec">Sell</div><div class="cards" id="dsell"></div><div class="psec">Buy · League prices</div><div class="cards" id="dbuy"></div>`;
    const s = body.querySelector('#dsell'), d = document.createElement('div'); d.className = 'gc' + (DPS.traded ? ' owned' : ''); d.innerHTML = `<h4>The tug's spare salvage</h4><p>Off the Concession's books. The League doesn't ask where it came from.</p><div class="row"><span class="cost">${DPS.traded ? 'Sold' : '+' + sellH + ' h'}</span>${DPS.traded ? '' : '<button type="button">Sell</button>'}</div>`;
    if (!DPS.traded) d.querySelector('button').onclick = () => { DPS.traded = true; SAVE.hours += sellH; saveGame(); standAdd('outworks', 1, 'traded with the League'); standAdd('council', -1, 'off the books'); tone(660, .1, 'sine', .05); objective('Traded · back aboard the tug'); G.panelRender(body); }; s.appendChild(d);
    const b = body.querySelector('#dbuy'); for (const g of GEAR) { const cost = Math.round(g.cost * (ow >= 1 ? .8 : 1) * (ow < 0 ? 1.2 : 1)); b.appendChild(buyCard({ ...g, cost, desc: g.desc + (ow >= 1 ? ', at a friend\'s price' : '') }, !!SAVE[g.id], () => { SAVE[g.id] = 1; })); }
  }); }
  MH.intro = () => { objective('The League depot · trade · back aboard'); say('An Outworks depot, bolted to a rock out past the Litter. No vote, no Council, no welcome mat.', L('LEAGUE~', 'Karaca\'s word: convict tug can trade. Trade, then leave.'), 'Yusuf Karaca and I have history. I broke his blockade. He hasn\'t forgotten, and he hasn\'t said so, which is worse.'); };
}
