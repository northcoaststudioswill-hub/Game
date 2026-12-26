// ---------------------------------------------------------------- enemy families: each fights its own way
// Lore Bible, who you fight on Harbor: rival convict crews (they rob rivals), concession wardens (Lindqvist's enforcers,
// elite), the Landing's machines (colony automation on old power cells). So:
//   wardens   carry shields and hold a line: they come on together, slowly, and only break when the shield does
//   rivals    on a drop, grab what she's carrying and run for the edge of the site; hit them and they drop it
//   machines  don't flinch: jabs and crosses don't stagger them; heavy blows, throws and walls do. Sparks, not blood.
const MACHINES = /^(colony|loader|sentry|buried)$/;
function familyInit(e) {
  if (e.type === 'warden') { e.family = 'warden'; if (!e.T.shield) { e.T = { ...e.T, shield: true }; leagueDress(e); if (e.shieldM && e.shieldM.material && e.shieldM.material.color) e.shieldM.material.color.setHex(0x2a3a50); } }
  else if (e.type === 'rival' && HB) e.family = 'thief';
  else if (MACHINES.test(e.type)) { e.family = 'machine'; e.T = { ...e.T, noFlinch: true }; MACH.dress(e); }
  if (WARDENS.is.test(e.type)) WARDENS.dress(e); else LOT.dress(e); // everybody else's clothes (15e)
  castFor(e); // how this one stands, walks and swings (08d)
}
// movement for the families that move differently; null means "fight like anyone else"
function familyMove(e, d, toP) {
  const T = e.T;
  if (e.family === 'thief') {
    if (e.cd > 0) e.grabRoll = undefined; // a fresh coin after every swing: grab, or just hit her
    if (e.loot && FF && G.t - (e.lootAt || G.t) > 4.5) { // in a flash-forward the story needs that salvage: he doesn't get away with it. He trips on the grit.
      familyHit(e, 0, 'trip'); e.state = 'stagger'; e.st = -1.2; SFX.clang(); hint('He\'s gone down · your salvage is on the ground', 3.5); return { sp: 0, a: toP }; }
    if (e.loot) { // running for the edge with her salvage
      if (Math.hypot(e.x, e.z + 18) > 30) { const it = e.loot; e.loot = null; e.fled = true; e.alive = false; e.h.root.visible = false; if (e.bar) e.bar.g.visible = false;
        say(`Gone. ${it.name}, and the convict carrying it, into the haze.`, L('NOOR~', 'That was yours. Was.')); return { sp: 0, a: toP }; }
      return { sp: T.speed * 1.2, a: toP + Math.PI + Math.sin(G.t + e.x) * .4 }; }
    if (HBS.carried.length && d < 1.6 && e.cd <= 0 && e.state === 'idle' && attackers() < 2 && !(G.t < (e.grabCd || 0)) && !(G.t < (G.thiefCd || 0)) && (e.grabRoll = e.grabRoll ?? Math.random()) < .5) { // the grab (not again straight after one: a thief who just dropped it, or any thief for a few seconds)
      const it = HBS.carried.reduce((a, b) => (b.hours > a.hours ? b : a)); HBS.carried.splice(HBS.carried.indexOf(it), 1); HBS.load -= it.w || 0; HBS.hours -= it.hours; const gi = HBS.got.indexOf(it); if (gi >= 0) HBS.got.splice(gi, 1);
      G.thiefCd = G.t + 6; e.lootAt = G.t; e.loot = it; e.lootM = box(.6, .5, .4, M.crate, 0, 1.25, -.3, e.h.root); SFX.swing(); shake(.15); hint(`He's got your ${it.name.toLowerCase()} · hit him before he's gone`, 3.5);
      if (!G.thiefQuip) { G.thiefQuip = true; say(L('CREW!', 'Thanks, Commander!'), 'He took it off my back. Off my back. Twenty-one years in the Cordon and I\'ve just been pickpocketed by a man in a borrowed suit.'); }
      return { sp: T.speed * 1.2, a: toP + Math.PI }; }
  }
  if (e.family === 'warden' && e.shieldUp) { // the line: shoulder to shoulder, slow, facing her
    const line = enemies.filter(o => o.alive && o.family === 'warden' && o.shieldUp); if (line.length < 2 || d < T.reach * .9) return null;
    const i = line.indexOf(e), off = (i - (line.length - 1) / 2) * 1.4, px = -Math.cos(toP), pz = Math.sin(toP);
    const tx = player.x - Math.sin(toP) * 2.2 + px * off, tz = player.z - Math.cos(toP) * 2.2 + pz * off;
    return { sp: T.speed * .55, a: Math.atan2(tx - e.x, tz - e.z) }; }
  return null;
}
// when a family member is hit: the thief drops what he took; a machine just sparks
function familyHit(e, dmg, from) {
  if (e.loot && from !== 'acid') { const it = e.loot; e.loot = null; if (e.lootM) { e.lootM.parent.remove(e.lootM); e.lootM = null; }
    it.taken = false; it.x = e.x; it.z = e.z; it.g.position.set(e.x, 0, e.z); it.g.visible = true; hint(`He dropped your ${it.name.toLowerCase()}`, 3); e.grabCd = G.t + 12; G.thiefCd = G.t + 6; }
  if (e.family === 'machine') spark(e.x, 1.2 + e.y, e.z, 0x8fe8ff, 6, 4);
}
