// Chapter 3 – The Tidebell. After the Windsong, Rosalind hears a bell under the sea at night. The old Tidebell that
// once hung at the end of the pier was lost in a storm; its three pieces are scattered: the crown snagged on the seabed
// off the pier (fish for it), the lip buried in the south beach (dig for it at low tide, dawn or dusk), and the clapper
// kept by Kit's grandad (Kit will trade it for a glowstone sample). Oona recasts it overnight; ring it to finish the
// chapter. Afterwards it can be rung once a day: the town gathers, and the tide is kind to anglers.
import { M, glowM } from '../render/materials.js';
import { part, group, cyl, torus, lathe, roundedBox } from '../gen/geo.js';
import { dist } from '../core/util.js';
import { firstName } from '../core/names.js';

const PIER = { x: 30, z: 131.5, y: 1.08 };
const DIG = { x: -14, z: 116 };
const lowTide = (h) => (h >= 5 && h < 9) || (h >= 17 && h < 21);

export class Chapter3 {
  constructor(game) {
    this.game = game; this.t = 0;
    // the bell frame at the end of the pier (the bell itself appears once it's recast)
    const g = this.frame = group(game.scene, { p: [PIER.x, PIER.y, PIER.z] });
    for (const sx of [-1.15, 1.15]) part(g, cyl(0.09, 0.11, 3.0, 8), M('wood', 'rust'), { p: [sx, 1.5, 0] });
    part(g, roundedBox(2.6, 0.18, 0.2, 0.05), M('wood', 'rust'), { p: [0, 3.0, 0] });
    part(g, torus(0.16, 0.035, 6, 16), M('brass'), { p: [0, 2.85, 0] });
    const bell = this.bell = group(g, { p: [0, 2.75, 0] });
    part(bell, lathe([[0.001, 0], [0.18, -0.02], [0.3, -0.25], [0.36, -0.6], [0.52, -0.9], [0.56, -0.98], [0.001, -0.98]], 18, 'tidebell'), M('brass'));
    part(bell, torus(0.5, 0.035, 6, 24), M('porcelain', 'lagoon'), { p: [0, -0.86, 0], r: [Math.PI / 2, 0, 0] });
    this.clapper = part(bell, cyl(0.05, 0.08, 0.7, 8), M('metal', 'charcoal'), { p: [0, -0.62, 0] });
    bell.visible = false;
    game.world.col.add({ type: 'circle', x: PIER.x - 1.15, z: PIER.z, r: 0.2, y0: -2, y1: 5 });
    game.world.col.add({ type: 'circle', x: PIER.x + 1.15, z: PIER.z, r: 0.2, y0: -2, y1: 5 });
    game.interactions.add({ id: 'tidebell', pos: { x: PIER.x, y: PIER.y + 1, z: PIER.z - 0.6 }, r: 2.6, prio: 0.9, label: () => this.bellLabel(), act: (p) => this.ring(p) });
    // the glint in the sand
    const H = game.world.height(DIG.x, DIG.z);
    this.glint = group(game.scene, { p: [DIG.x, H + 0.05, DIG.z] });
    this.glintRing = part(this.glint, torus(0.45, 0.04, 6, 28), glowM('butter', 'glint'), { r: [Math.PI / 2, 0, 0], cast: false });
    this.glint.visible = false;
    game.interactions.add({ id: 'tide_dig', pos: { x: DIG.x, y: H, z: DIG.z }, r: 2.2, prio: 0.9, label: () => (this.digOpen() ? 'Dig in the wet sand' : null), act: (p) => this.dig(p) });
    game.bus.on('fishCaught', ({ p }) => this.fished(p));
    game.bus.on('newDay', () => this.morning());
  }
  get st() { return this.game.state; }
  get f() { return this.st.flags; }
  load() { this.bell.visible = !!this.f.c3hung; }
  stage() { return this.st.story; }
  pieces() { const f = this.f; return [f.c3crown, f.c3lip, f.c3clapper].filter(Boolean).length; }
  // ---------------------------------------------------------------- start
  onTalk(p, id) {
    if (id === 'rosalind' && this.stage() === 9 && this.f.windsong && !this.f.c3) {
      this.f.c3 = this.st.day;
      this.game.dialogue.say(p, 'Rosalind Tate', [
        'Can I tell you something daft? Last night, out on the pier, I heard a bell. Under the water.',
        'My dad used to talk about the Tidebell. Hung at the end of this pier when he was a boy. Rang itself when the tide turned, he said, and the fish came in to listen.',
        'A storm took it, forty years back. Broke it in three and threw the pieces about. But I heard it. I know I did.',
        'If anyone could find it, it\'s you two. Try my old spot off the end of the pier. And the south beach at low tide – dawn or dusk.',
      ], () => this.game.story.advance(10, p));
      return true;
    }
    return false;
  }
  // ---------------------------------------------------------------- the three pieces
  fished(p) {
    if (this.stage() !== 10 || this.f.c3crown || !p || dist(p.pos.x, p.pos.z, PIER.x, 122) > 18) return;
    this.f.c3fish = (this.f.c3fish || 0) + 1;
    if (this.f.c3fish < 2) { this.game.toast(p, 'Something heavy brushed your line under the pier… try again.'); return; }
    this.found(p, 'c3crown', 'The Bell Crown', 'Your line snagged something heavy: a barnacled brass dome with a ring on top. The top of a bell.');
  }
  digOpen() { return this.stage() === 10 && !this.f.c3lip && lowTide(this.st.hour); }
  dig(p) {
    if (!this.digOpen()) return;
    p.anim.play('tool', 1.2); this.game.audio.sfx('dig', p.pos);
    this.found(p, 'c3lip', 'The Bell Lip', 'Under a hand\'s depth of wet sand: a curved band of green brass, the bell\'s rim, with a wave pattern cast into it.');
  }
  option(p, n) {
    if (n.id !== 'kit' || this.stage() !== 10 || this.f.c3clapper) return null;
    const g = this.game;
    return { label: '🔔 Ask Kit about the Tidebell', fn: () => {
      if (!p.hasItem('glowstone')) { p.dialog.text = '“The Tidebell? Grandad kept the clapper! It\'s in my workshop. I\'ll swap you – I\'ve been dying to get my hands on a glowstone sample. The vein\'s on the north cliffs.”'; return; }
      p.give('glowstone', -1); g.dialogue.close(p);
      g.dialogue.say(p, firstName('kit'), ['“A GLOWSTONE. Okay, okay, here. Grandad\'s clapper. He polished it every Sunday and never said why.”', '“If you get that bell ringing again, I want to be there.”'], () => this.found(p, 'c3clapper', 'The Bell Clapper', 'An iron clapper, polished for forty years by Kit\'s grandad. It\'s heavier than it looks.'));
    } };
  }
  found(p, flag, name, text) {
    const g = this.game; this.f[flag] = p.slot + 1;
    g.banner(null, `🔔 ${name}`, text); g.audio.sfx('discover', p.pos);
    for (const q of g.players) if (q) q.rec.journal.unshift({ day: this.st.day, text: `Found ${name}. ${this.pieces()}/3 pieces of the Tidebell.` });
    if (this.pieces() === 3) g.toast(null, '🔔 All three pieces! Take them to Oona at the garage to recast the Tidebell.', 'big');
    else g.toast(null, `🔔 Tidebell pieces: ${this.pieces()}/3`);
  }
  oonaOption(p, n) {
    if (n.id !== 'oona' || this.stage() !== 10 || this.pieces() < 3 || this.f.c3cast) return null;
    const g = this.game;
    return { label: '🔔 Ask Oona to recast the Tidebell', fn: () => {
      this.f.c3cast = this.st.day; g.dialogue.close(p);
      g.dialogue.say(p, 'Oona Pell', ['“The Tidebell? You found ALL of it?” (She turns the crown over in her hands.) “This is proper old brass. They don\'t pour it like this any more.”', '“Give me tonight. I\'ll have it on the pier by morning – Kit can help. Don\'t ring it without me.”']);
    } };
  }
  morning() {
    if (this.f.c3cast && !this.f.c3hung && this.st.day > this.f.c3cast) {
      this.f.c3hung = true; this.bell.visible = true;
      this.game.banner(null, '🔔 The Tidebell is back', 'Oona and Kit hung the recast bell at the end of the pier overnight. Ring it!');
      if (this.game.chronicle) this.game.chronicle.note('🔔', 'The Tidebell hangs at the end of the pier again, forty years after the storm.', true);
    }
  }
  // ---------------------------------------------------------------- ringing
  bellLabel() { if (!this.f.c3hung) return null; return this.stage() === 10 ? 'Ring the Tidebell' : this.f.c3rang === this.st.day ? 'The Tidebell (rung today)' : 'Ring the Tidebell'; }
  ring(p) {
    const g = this.game; if (!this.f.c3hung) return;
    this.swing = 2.4; p.anim.play('interact', 1);
    for (let i = 0; i < 3; i++) setTimeout(() => g.audio.sfx('clockbell', { x: PIER.x, z: PIER.z }), i * 900);
    if (this.stage() === 10) return this.finish(p);
    if (this.f.c3rang === this.st.day) { g.toast(p, 'The bell hums under your hand. Once a day is enough for the tide.'); return; }
    this.f.c3rang = this.st.day;
    g.toast(null, '🔔 The Tidebell rings across the bay. The tide is kind to anglers today – fish bite sooner.');
    if (g.standing) g.standing.add(1);
    for (const n of g.npcs.list || []) if (n.loc === 'world' && dist(n.pos.x, n.pos.z, PIER.x, PIER.z) < 45) n.anim.play('wave', 1.2);
  }
  tideLuck() { return this.f.c3rang === this.st.day; }
  finish(p) {
    const g = this.game;
    g.story.advance(11, p);
    setTimeout(() => {
      g.banner(null, 'The Bellsong', 'The Tidebell rings out over the bay for the first time in forty years. Out on the water, something answers.');
      g.addFunds(600, 'The town thanks you: the Tidebell'); if (g.standing) g.standing.add(8, 'the Tidebell');
      g.npcs.rememberAll('the Tidebell rang at the end of the pier again – Rosalind cried, and she says it was the wind', () => Math.random() < 0.7);
      g.npcs.remember('rosalind', `${p.name} and the others brought my dad's Tidebell home`, { own: true, w: 3 });
      if (g.chronicle) g.chronicle.note('🔔', 'The Tidebell rang again for the first time in forty years.', true);
      if (g.mail) g.mail.send({ from: 'Rosalind Tate', npc: 'rosalind', subject: 'The bell', text: 'I\'m no good at letters. But I stood on that pier this morning and heard it ring, and my dad was there with me for a minute.\n\nThank you. Ring it whenever you like. Once a day, mind – the tide likes its rest.\n\n– Rosalind' });
      for (const q of g.players) if (q) { q.rec.journal.unshift({ day: this.st.day, text: 'Rang the Tidebell. Chapter 3 complete.' }); q.anim.play('celebrate', 1.4); }
      this.f.c3rang = this.st.day;
    }, 2800);
  }
  // ---------------------------------------------------------------- objectives
  steps(p) {
    const s = this.stage(), f = this.f, out = [];
    if (s === 9 && f.windsong && !f.c3) out.push(['a', 'Rosalind heard something strange off the pier – go and see her', [30, 114]]);
    if (s === 10) {
      if (f.c3hung) out.push(['a', 'Ring the Tidebell at the end of the pier', [PIER.x, PIER.z]]);
      else if (f.c3cast) out.push(['a', 'Oona is recasting the Tidebell overnight – check the pier tomorrow', [PIER.x, PIER.z]]);
      else if (this.pieces() === 3) out.push(['a', 'Take the three Tidebell pieces to Oona at the garage', null]);
      else {
        if (!f.c3crown) out.push(['a', 'Tidebell crown: fish off the end of the pier', [PIER.x, 124]]);
        if (!f.c3lip) out.push(['a', lowTide(this.st.hour) ? 'Tidebell lip: dig at the glint on the south beach – it\'s low tide!' : 'Tidebell lip: search the south beach at low tide (5–9 am or 5–9 pm)', [DIG.x, DIG.z]]);
        if (!f.c3clapper) out.push(['a', p.hasItem('glowstone') ? 'Tidebell clapper: Kit at the garage will swap it for your glowstone' : 'Tidebell clapper: Kit wants a glowstone sample (north cliffs) for it', null]);
      }
      if (out.length && out[out.length - 1][2] === null) { const k = this.game.npcs.byId[out[out.length - 1][1].includes('Oona') ? 'oona' : 'kit']; if (k) out[out.length - 1][2] = [k.pos.x, k.pos.z]; }
    }
    return out;
  }
  update(dt) {
    this.t += dt;
    this.glint.visible = this.digOpen();
    if (this.glint.visible) { this.glintRing.scale.setScalar(1 + Math.sin(this.t * 3) * 0.15); this.glintRing.rotation.z = this.t; }
    if (this.swing > 0) { this.swing -= dt; const a = Math.sin(this.swing * 6) * 0.35 * Math.min(1, this.swing); this.bell.rotation.z = a; this.clapper.rotation.z = -a * 1.4; }
  }
}
