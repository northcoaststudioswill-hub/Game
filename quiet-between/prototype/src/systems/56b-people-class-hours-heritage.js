// ================================================================ PEOPLE: class you can see, the hour in daily life, the Tenders' heritage
// From the Lore Bible: the Berthed hold seats, the Rowed are comfortable, the Shift works, Outworkers have no vote,
// convicts have nothing. Money is the hour, from the Tenders' watch-hours. The Tenders kept rows of about forty sleepers each.
const PPL = {};
// ---- the Floor: a few Berthed walking the promenade with a Cordon escort, some Rowed, everyone else making room
if (MF) {
  const route = (x, z0, z1) => [[x, z0, 2], [x * .8, (z0 + z1) / 2], [x, z1, 3], [x * .6, (z0 + z1) / 2]];
  for (const [x, z0, z1, c] of [[-2.5, -20, -140, 0x2a1e30], [3, -180, -300, 0x1e2a34]]) {
    walker({ suit: c, trim: 0x0c0a10, visor: 0x2a1c10, cls: 'berthed', scale: 1 }, route(x, z0, z1), { sp: .8 });
    walker({ suit: c + 0x0a0a0a, trim: 0x0c0a10, visor: 0x2a1c10, cls: 'berthed', scale: .94 }, route(x + .9, z0 - .6, z1 - .6), { sp: .8 });
    walker({ suit: 0x39485a, trim: 0x1f2630, visor: 0x7fb4ff, kind: 'cordon', stripe: 0xd8e4f0, cls: 'escort', anime: true, crowd: x < 0 ? 17 : 8 }, route(x - 1.2, z0 + 1.5, z1 + 1.5), { sp: .8 }); }
  for (let i = 0; i < (COARSE ? 3 : 6); i++) { const x = wr(-8, 8), z0 = wr(-400, 0); walker({ suit: [0x4a5a6a, 0x5a4a3a, 0x3a5a5a][i % 3], trim: 0x1a1a1e, visor: 0x2a1c10, cls: 'rowed' }, route(x, z0, z0 - wr(60, 160)), { sp: 1 }); }
  // family plates on the street doors: voyage trade surnames and the sleeper rows they kept, three hundred years on
  if (MER.fronts) { const fam = [['COLDWRIGHT', 9], ['GAUGE', 44], ['FERRIER', 71], ['QUILL', 23], ['LAMPKEEPER', 112], ['LEDGER', 37], ['SEALER', 88], ['TENDER', 58], ['GAUGE', 145], ['COLDWRIGHT', 61], ['QUILL', 130], ['FERRIER', 19]];
    const plateT = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#1a1814'; g.fillRect(0, 0, w, h); fam.forEach(([n, r], i) => { const x = (i % 4) * 256, y = ((i / 4) | 0) * 85; g.fillStyle = '#2a2620'; g.fillRect(x + 4, y + 4, 248, 77); g.strokeStyle = '#b89a60'; g.lineWidth = 3; g.strokeRect(x + 10, y + 10, 236, 65);
      g.fillStyle = '#d8c290'; g.font = 'bold 26px monospace'; g.textAlign = 'center'; g.fillText(n, x + 128, y + 42); g.font = '18px monospace'; g.fillText(`ROW ${r}`, x + 128, y + 66); }); }, false);
    MER.fronts.forEach(([s, zc, w], i) => { if (i % 2) return; const k = (i / 2 | 0) % fam.length, m = new THREE.Mesh(new THREE.PlaneGeometry(.5, .17), new THREE.MeshStandardMaterial({ map: plateT, roughness: .5, metalness: .4 }));
      const uv = m.geometry.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setXY(j, ((k % 4) + uv.getX(j)) / 4, 1 - (((k / 4) | 0) + 1 - uv.getY(j)) / 3); m.position.set(s * 13.8, 1.75, zc + (w / 2 - .32)); m.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; level.add(m);
      if (fam[k][0] === 'TENDER') USES.push({ id: 'lore-tenderdoor', x: s * 12.6, z: zc + (w / 2 - .32), r: 1.4, label: () => `${KEY.use}: look · TENDER · ROW ${fam[k][1]}`, use: () => { flushStale(0); say('TENDER · ROW 58. Not my family. There are four thousand of us; the plate just means somebody\'s great-great-grandmother turned forty sleepers in row fifty-eight and never heard one of them speak.', 'People keep the row number like a coat of arms. My mother knows ours by heart. I\'ve never asked her to tell me.'); learn('tenders'); } }); }); }
  // the watch-hours board at Spoke Seven: the day's pay, counting up
  { PPL.wt = canvasTex(512, 128, () => {}, false); const m = new THREE.Mesh(new THREE.PlaneGeometry(3.2, .8), new THREE.MeshBasicMaterial({ map: PPL.wt })); m.position.set(0, 7.9, -441.1); level.add(m); PPL.hours = 1200000 + ((Date.now() / 1000) % 86400) * 14; }
}
// stallholders: the hour, haggled over in minutes
function pplTick(dt) {
  if (PPL.wt && G.phase === 'play') { PPL.hours += dt * 14; PPL.wtT = (PPL.wtT || 0) - dt; if (PPL.wtT <= 0) { PPL.wtT = .5; const c = PPL.wt.image.getContext('2d'); c.fillStyle = '#10161a'; c.fillRect(0, 0, 512, 128); c.fillStyle = '#d9a21b'; c.font = 'bold 24px monospace'; c.fillText('WATCH-HOURS PAID TODAY', 22, 42); c.fillStyle = '#e8e0c8'; c.font = 'bold 44px monospace'; c.fillText(Math.floor(PPL.hours).toLocaleString('en-GB') + ' h', 22, 100); PPL.wt.needsUpdate = true; } }
  if (!(LM || (MF && !MED)) || G.cut || G.choosing) return; PPL.bark = (PPL.bark ?? 6) - dt; if (PPL.bark > 0 || captionsBusy()) return;
  const stalls = LM ? [[-8, -3], [-8, -10], [8, -4], [8, -11], [-4.5, -1.2], [4.5, -1.2]] : [[-7, -34], [6.5, -96], [-6.8, -228], [7, -300], [-6.5, -362]];
  if (!stalls.some(([x, z]) => Math.hypot(player.x - x, player.z - z) < 4)) return; PPL.bark = rnd(14, 26);
  const B = [['STALLHOLDER', 'Tea, six minutes. Six. I don\'t care what it was last Midwatch.'], ['CUSTOMER', 'Four minutes for that? It\'s mostly steam.'], ['STALLHOLDER', 'Filters, Structure-grade, an hour each. Two for an hour forty if you don\'t ask where from.'],
    ['CUSTOMER', 'I\'ll give you twelve minutes and my honest opinion.'], ['STALLHOLDER', 'Soup, fifteen minutes, and the bowl back or it\'s twenty.'], ['CUSTOMER', 'My whole watch, eight hours, and I\'m spending it on your kite string.']];
  const b = B[(PPL.bi = ((PPL.bi ?? (Math.random() * B.length) | 0) + 1) % B.length)]; say(L(b[0], b[1])); learn('hour', true);
}
// on the tug: last drop's pay slip, and the count book she keeps the way her family kept watch logs
if (TG) {
  USES.push({ id: 'lore-payslip', x: 1.6, z: -12.2, r: 1.3, label: () => `${KEY.use}: look · the last pay slip`, use: () => { const d = SAVE.lastDrop; flushStale(0);
    if (!d) { say('A blank Concession pay slip, waiting for its first drop. HOURS · MINUTES · DEDUCTIONS. The deductions column is wider than the others.'); return; }
    const tugS = Math.round(d.hours * .3), con = Math.round(d.hours * MKT.cut), mine = d.hours - tugS - con; say(`The last slip: ${d.hours} h hauled. Tug, ${tugS} h. Concession, ${con} h. Tender, about ${mine} h 0 m.`, 'Somebody at the Concession signs every one of these by hand. I\'ve never met them. I think about them more than they think about me.'); learn('hour'); } });
  USES.push({ id: 'lore-countbook', x: 3.4, z: 3.6, r: 1.2, label: () => `${KEY.use}: look · Tender's watch log`, use: () => { const C_ = SAVE.countLog || []; flushStale(0);
    say(C_.length ? `My watch log. ${C_.slice(-6).map(c => c.m).join('. ')}. Who was there, who walked out.` : 'My watch log. Empty, still. It won\'t stay that way.', 'Tenders kept watch logs for eight generations: who they turned, who they fed, who stopped breathing. I keep one too. Names, not numbers.'); learn('tenders'); } });
  box(.18, .03, .24, mat(null, 0x5a3a2a, .8, .1), 3.4, .93, 3.3, level);
}
