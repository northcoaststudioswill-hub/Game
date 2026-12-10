/* DOG: a companion (from greybox v22: the Shiba Inu). It follows its owner (and runs beside the mount when she
   rides), swims, sits when she stops, barks now and then, fetches a ball she throws, does tricks on command
   (V, or Dog trick: sit, down, paw, beg, roll over, play dead, spin, speak) and can be petted (interact next to it).

     { "type": "dog", "at": [x, y, z], "name": "Shiba", "species": "shiba", "size": 1, "owner": 0 }

   owner is the player it belongs to (0 = player one). Any species works: a rat that follows you, an eagle (it flies).
   With kits/enemies: a foe chasing its owner gets bitten and knocked about until it gives up ("help": false to stop
   it); a foe close by that has not noticed her yet makes it stop, point its nose and growl ("!"). It walks round walls
   and cliffs (kits/nav). Menu > Dog: stay / come; kit.dogCommand('stay' | 'come' | 'help' | 'calm').
   Events: 'dogHelp' (dog, foe), 'dogWarn' (dog, foe), 'fetched', 'petted'. */
GB.module('dog', { needs: ['level', 'character', 'creatures', 'motion', 'interact', 'input', 'sound', 'ui'], uses: ['props', 'mount', 'nav', 'enemies'] }, (gb) => {
  const DOGS = [];
  const TRICKS = ['sit', 'lie', 'paw', 'beg', 'rollover', 'dead', 'spin', 'speak'];
  const TRICK_LABEL = { sit: 'Sit', lie: 'Down', paw: 'Paw', beg: 'Beg', rollover: 'Roll over', dead: 'Play dead', spin: 'Spin', speak: 'Speak' };
  const TRICK_DUR = { paw: 2.5, beg: 3, rollover: 1.4, dead: 4, spin: 1.4, speak: 1.2 };   // sit and down hold until she walks away
  const rnd = (a, b) => a + Math.random() * (b - a);
  const ownerOf = (c) => gb.character.ALL.find((o) => o.player === c.dog.owner && !o.creature) || gb.character.ALL.find((o) => o.player === c.dog.owner);
  const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const toward = (c, x, z, mag) => {   // round walls and cliffs when kits/nav is on
    if (gb.nav && c.creature && c.creature.state !== 'fly') return gb.nav.steer(c, x, z, mag, { near: 0.05 });
    const P = c.state, dx = x - P.pos.x, dz = z - P.pos.z, d = Math.hypot(dx, dz) || 1; c.intent.wx = dx / d * mag; c.intent.wz = dz / d * mag; return d;
  };
  const act = (cr, name, dur, lock) => { cr.act = { name, t: 0, dur, lock: lock !== false }; };

  // The dog's brain: follow, fetch, bring back, tricks, and resting when its owner stops.
  function dogBrain(c, dt) {
    const I = c.intent, cr = c.creature, D = c.dog;
    I.world = true; I.wx = I.wz = 0; I.jump = I.sprint = false; I.vy = undefined;
    if (!cr) return;
    const o = ownerOf(c);
    if (!o || !o.state || D.aboard) return;   // riding behind her on the mount: content/mount holds it there
    const op = (o.riding && o.riding.creature) ? o.riding.creature.pos : o.state.pos, me = cr.pos;
    D.barkT -= dt;
    if (cr.state === 'swim') D.wet = true;
    else if (D.wet && cr.grounded) { D.wet = false; if (!D.trick) act(cr, 'shake', 1.2, true); gb.sound.sfx('splash', 0.4, cr.pos); }   // shake off the water
    // left far behind (or fell out of the world): it catches up
    if (D.mode === 'stay') {   // told to stay: it sits where it is until called
      if (me.y < -15) D.mode = 'follow';
      else { if (cr.state === 'land' && (!cr.act || cr.act.name === 'bark')) act(cr, 'sit', Infinity); return; }
    }
    if (flat(op, me) > 45 || me.y < -15) { gb.motion.teleport(c, op.x - Math.sin(o.state.yaw) * 1.5, Math.max(op.y, 0), op.z - Math.cos(o.state.yaw) * 1.5); D.mode = 'follow'; return; }
    if (D.trick) {   // a trick plays out, then it is back to following
      D.trick.t += dt;
      if (D.trick.name === 'spin') cr.yaw += dt * 9;
      if (D.trick.t > D.trick.dur || ((D.trick.name === 'sit' || D.trick.name === 'lie') && flat(op, me) > 4)) { D.trick = null; if (cr.act && cr.act.name !== 'bark') cr.act = null; }
      return;
    }
    if (D.mode === 'fetch') {
      const b = D.ball;
      if (!b || b.carried || D.fetchT > 25) { D.mode = 'follow'; D.ball = null; }
      else {
        I.sprint = true;
        const d = toward(c, b.pos.x, b.pos.z, 1);
        D.fetchT += dt;
        const slow = b.vel.length() < 5 || b.grounded;   // it waits for the ball to come down (no snatching it out of her hand)
        if (D.fetchT > 0.6 && slow && d < cr.cfg.radius + (b.r || 0.4) + 0.25 && Math.abs(b.pos.y - me.y) < 1.2) {   // got it
          b.carried = c; b.vel.set(0, 0, 0);
          if (b.solid) gb.level.solids.splice(gb.level.solids.indexOf(b.solid), 1);
          D.mode = 'return'; gb.sound.sfx('grab', 0.6, me);
        }
        return;
      }
    }
    if (D.mode === 'return') {
      const d = toward(c, op.x, op.z, 1);
      I.sprint = d > 4;
      if (d < 1.6) { dropBall(c, o); D.mode = 'follow'; act(cr, 'sit', 2.5); D.barkT = 0.3; }
      return;
    }
    // a foe on its owner: it goes for it (bites knock it about), then comes back
    if (D.mode === 'follow' && D.help) { const f = threat(c, o, op); if (f) { D.mode = 'help'; D.foe = f; D.biteT = 0.3; cr.act = null; gb.sound.sfx('bark', 1, me); gb.emit('dogHelp', c, f); } }
    if (D.mode === 'help') {
      const f = D.foe, F = f && f.enemy;
      if (!f || f.off || !F || F.dead || /patrol|guard|wander|search/.test(F.mode) || flat(f.state.pos, op) > 16) { D.mode = 'follow'; D.foe = null; return; }
      const fp = f.state.pos, d = toward(c, fp.x, fp.z, 1);
      I.sprint = true; D.biteT -= dt;
      if (d < cr.cfg.radius + 1.1 && D.biteT <= 0 && cr.grounded) {   // a lunge and a bite
        const dx = (fp.x - me.x) / (d || 1), dz = (fp.z - me.z) / (d || 1);
        cr.vel.x += dx * 5; cr.vel.z += dz * 5; cr.vel.y = 2.5; cr.grounded = false;
        gb.motion.stumble(f, 'shove', dx, dz, 1.5); gb.sound.sfx('bark', 0.9, me);
        D.biteT = 1.4; D.bites++;
      }
      return;
    }
    // a foe nearby that has not seen her yet: it stops and points its nose at it, with a low growl
    D.warnT -= dt;
    if (D.warnT <= 0 && D.mode === 'follow') {
      D.warnT = 0.5;
      const f = unaware(c, op);
      if (f) { D.warned.set(f, gb.time.t); cr.yaw = Math.atan2(f.state.pos.x - me.x, f.state.pos.z - me.z); gb.character.say(c, '!', 1.2); gb.sound.sfx('bark', 0.25, me); gb.emit('dogWarn', c, f); D.warnT = 2; return; }
    }
    // following: trot to keep up, run when far, rest when she is still
    const d = flat(op, me), near = D.near;
    if (d > near) {
      if (cr.act && (cr.act.name === 'sit' || cr.act.name === 'lie' || cr.act.name === 'bow')) cr.act = null;
      toward(c, op.x, op.z, d > 4 ? 1 : 0.6); I.sprint = d > 3.5;
      I.jump = op.y > me.y + 0.5 && cr.grounded && Math.random() < 0.05;   // hop up after her
      D.restT = 0;
    } else {
      D.restT += dt;
      const dancing = o.state && o.state.act && o.state.act.type === 'emote' && o.state.act.name === 'dance';
      if (dancing && cr.state === 'land' && (!cr.act || cr.act.name !== 'bow')) act(cr, 'bow', 1.5);   // she dances: it wants to play
      else if (D.restT > 10 && cr.state === 'land' && (!cr.act || cr.act.name === 'sit')) act(cr, 'lie', Infinity);
      else if (D.restT > 3 && !cr.act && cr.state === 'land') act(cr, 'sit', Infinity);
      if (D.barkT < 0 && cr.state === 'land') { if (!cr.act || (cr.act.name !== 'sit' && cr.act.name !== 'lie')) act(cr, 'bark', 0.6, false);   // sitting, it barks where it sits
         gb.sound.sfx('bark', 0.7, me); D.barkT = rnd(8, 20); }
    }
  }
  // Foes (kits/enemies): one after its owner, and one close by that has not noticed her.
  const foes = () => (gb.enemies ? gb.enemies.ENEMIES.filter((e) => !e.off && e.enemy && !e.enemy.dead && e.state) : []);
  function threat(c, o, op) {
    let best = null, bd = 10;
    for (const e of foes()) { const E = e.enemy, d = flat(e.state.pos, op); if (d < bd && E.target === o && (E.mode === 'chase' || E.mode === 'alert' || E.atk)) { bd = d; best = e; } }
    return best;
  }
  function unaware(c, op) {
    const D = c.dog;
    for (const e of foes()) {
      const E = e.enemy, last = D.warned.get(e);
      if (last !== undefined && gb.time.t - last < 20) continue;
      if (!/patrol|guard|wander/.test(E.mode) || E.sus > 0.3 || flat(e.state.pos, op) > 14) continue;
      return e;
    }
    return null;
  }
  function command(c, what) {
    const D = c.dog, cr = c.creature; if (!cr) return false;
    if (what === 'stay') { D.mode = 'stay'; D.trick = null; D.foe = null; act(cr, 'sit', Infinity); }
    else if (what === 'come') { D.mode = 'follow'; D.foe = null; if (cr.act && cr.act.name === 'sit') cr.act = null; }
    else if (what === 'help' || what === 'calm') D.help = what === 'help';
    else return false;
    gb.ui.toast(D.label + ': ' + { stay: 'Stay', come: 'Come', help: 'Guard me', calm: 'Easy' }[what]);
    return true;
  }
  gb.input.action('dogStay', { touch: { label: 'Dog: stay / come', menu: true }, players: 'one', hint: '', when: () => DOGS.some((d) => d.dog.owner === 0) });
  // Holding the ball in its mouth, and giving it back.
  function mouth(c) {
    const cr = c.creature, n = cr.N.jaw || cr.N.snout || cr.N.head;
    const v = new T.Vector3(); cr.root.updateMatrixWorld(true); n.getWorldPosition(v);
    return v;
  }
  function dropBall(c, o) {
    const b = c.dog.ball; if (!b) return;
    const P = o.state, cr = c.creature;
    b.carried = false; b.pos.set(cr.pos.x + Math.sin(cr.yaw) * 0.5, cr.pos.y + 0.05, cr.pos.z + Math.cos(cr.yaw) * 0.5); b.vel.set(0, 0, 0);
    if (b.solid) gb.level.solids.push(b.solid);
    if (gb.props) gb.props.syncProp(b);
    c.dog.ball = null;
    gb.emit('fetched', c, o, P);
  }
  gb.phase('pose', () => {
    for (const c of DOGS) {
      const b = c.dog.ball;
      if (!b || b.carried !== c || !c.creature) continue;
      const m = mouth(c); b.pos.set(m.x, m.y - (b.r || 0.2) * 0.8, m.z);
      if (gb.props) gb.props.syncProp(b);
    }
  });
  // A ball (or anything small) thrown by the owner: the dog runs after it.
  gb.on('thrown', (thrower, p) => {
    for (const c of DOGS) {
      if (c.off || c.dog.mode !== 'follow' || c.dog.trick || thrower.player !== c.dog.owner || !c.creature) continue;
      if (c.creature.cfg.radius * 2 < (p.r || p.hx || 0.4)) continue;   // too big for it
      c.dog.mode = 'fetch'; c.dog.ball = p; c.dog.fetchT = 0; c.creature.act = null;
      gb.sound.sfx('bark', 0.8, c.creature.pos);
    }
  });

  // Tricks on command, and petting.
  function trick(c, name) {
    const cr = c.creature; if (!cr || c.dog.mode !== 'follow') return false;
    name = name || TRICKS[c.dog.nextTrick++ % TRICKS.length];
    if (!TRICKS.includes(name)) return false;
    const dur = TRICK_DUR[name] || Infinity;
    c.dog.trick = { name, t: 0, dur };
    if (name === 'speak') { act(cr, 'bark', dur); gb.sound.sfx('bark', 1, cr.pos); }
    else if (name === 'spin') cr.act = null;
    else act(cr, name, dur);
    gb.ui.toast(c.dog.label + ': ' + TRICK_LABEL[name]);
    return true;
  }
  const dogNear = (c, r) => DOGS.filter((d) => !d.off && d.creature && flat(d.creature.pos, c.state.pos) < r).sort((a, b) => flat(a.creature.pos, c.state.pos) - flat(b.creature.pos, c.state.pos))[0];
  gb.input.action('dogTrick', { keys: ['KeyV'], hint: 'dog trick', when: (pl) => DOGS.some((d) => d.dog.owner === pl.index) });
  gb.phase('think', () => {
    for (const o of gb.character.ALL) {
      if (o.player < 0 || o.creature || !o.intent.pressed || !o.intent.pressed('dogTrick')) continue;
      const d = DOGS.find((q) => q.dog.owner === o.player && !q.off && q.creature && flat(q.creature.pos, o.state.pos) < 20);
      if (d) trick(d);
    }
    for (const o of gb.character.ALL) {
      if (o.player !== 0 || o.creature || !o.intent.pressed || !o.intent.pressed('dogStay')) continue;
      const d = DOGS.find((q) => q.dog.owner === 0 && !q.off && q.creature);
      if (d) command(d, d.dog.mode === 'stay' ? 'come' : 'stay');
    }
  });
  gb.interact.add({ name: 'pet', radius: 99, facing: false, priority: 1,
    pos: (c) => { if (c.creature || c.attached || DOGS.includes(c)) return null; const d = dogNear(c, 2.4); return d ? d.creature.pos : null; },
    prompt: (c) => { const d = dogNear(c, 2.4).dog; return d.named ? 'Pet ' + d.label : 'Pet the ' + d.label; },
    use: (c) => { const d = dogNear(c, 2.4); if (!d) return; act(d.creature, 'pet', 1.6); d.dog.restT = 0; d.dog.pets++; gb.sound.sfx('bark', 0.4, d.creature.pos); gb.ui.toast('Good ' + d.dog.label.toLowerCase() + '!'); gb.emit('petted', c, d); } });

  function makeDog(s) {
    const c = gb.character.make({ name: s.name || 'dog', body: { species: s.species || 'shiba', size: s.size || 1 }, at: s.at || [2, 0, 3], yaw: s.yaw || Math.PI, brain: dogBrain });
    const label = s.name || ((s.species || 'shiba')[0].toUpperCase() + (s.species || 'shiba').slice(1));
    c.dog = { owner: s.owner || 0, label, named: !!s.name, mode: 'follow', ball: null, trick: null, nextTrick: 0, restT: 0, barkT: rnd(6, 12), near: s.near || 1.8, pets: 0, help: s.help !== false, foe: null, biteT: 0, bites: 0, warnT: 1, warned: new Map() };
    DOGS.push(c);
    return c;
  }
  gb.on('characterGone', (c) => { const i = DOGS.indexOf(c); if (i >= 0) { if (c.dog.ball) c.dog.ball.carried = false; DOGS.splice(i, 1); } });
  gb.thing('dog', { label: 'Dog', place: (s) => makeDog(s), remove: (c) => gb.character.remove(c) });
  return { DOGS, trick,
    kit: {
      dogs: () => DOGS.slice(),
      dogTrick: (name, c) => { c = c || DOGS[0]; return c ? trick(c, name) : false; },
      dogCommand: (what, c) => { c = c || DOGS[0]; return c ? command(c, what) : false; },
      dogMode: (c) => { c = c || DOGS[0]; return c ? (c.dog.trick ? c.dog.trick.name : c.dog.mode) : null; }
    } };
});
