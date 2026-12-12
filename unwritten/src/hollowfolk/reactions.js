// The living layer: how the Hollowfolk take what the stranger does, moment to moment, on top of
// their day (village.js). They hear before they see, so a hard landing startles them even from
// behind; a jump or a climb makes them wonder; a crouch, facing them, is the stone-greeting, and they
// return it; coming back after a long while away is greeted; standing too close is noticed; Oru will
// fall in and walk beside him for a while; Brann, at the bench, holds up a chamber for him to hear.
// Left alone they are not still either: they look about, tilt their heads at a sound, stretch.
//
// Each Person carries one reaction at a time (p.rx), with a priority: a startle interrupts wonder,
// nothing interrupts a startle. A reaction may set emotion, a gesture, where to look, small posture
// additions (head pitch and tilt, crouch, lean) and a few words (a bark: shown when no conversation
// is running, encounter.js).

import * as THREE from 'three';

const V = THREE.Vector3;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const pick = (a) => a[Math.floor(Math.random() * a.length)];

/** Which reactions may cut into which (higher wins). */
const PRI = { idle: 0, nod: 1, mimic: 1, wonder: 2, space: 2, peek: 2, sit: 2, hello: 3, greet: 3, strike: 3, laugh: 3, send: 3, shoo: 2, cheer: 4, mend: 4, baffled: 4, startle: 5 };
/** How each of them mends him when he comes back cracked: Oru sings a long note into him, the clay-workers press slip into the cracks. */
const MEND_G = { oru: 'sing', brann: 'offer', hann: 'tend', darra: 'chest', umu: 'offer' };

/** What they say, by person and by what happened: [text, mood]. */
export const BARKS = {
  oru: {
    quiet: [['Listen. Nothing at all past it. Not even wind.', 'calm'], ['The quiet is very loud today.', 'calm']],
    scratch: [['...a scratching. Out there. Like a stylus on a dry pot.', 'question'], ['Something is drawing, past the line. Nothing there should make a sound.', 'question']],
    uneasy: [['No. Not today. It is listening back.', 'warn']],
    baffled: [['What are you striking? There is nothing there. ...Is there?', 'question'], ['You hit it. I heard you hit it. It did not ring.', 'question']],
    mend: [['Hold still. A long note holds a thing together.', 'calm'], ['You are thin at the edges. Hm. Here.', 'calm']],
    moth: [['Shh. Do not move. One has come to listen too.', 'calm']],
    sherd: [['The little rows have come to hear. Sing on, sing on.', 'happy'], ['Look at them listen. They wear our old pieces, and they listen.', 'calm']],
    startle: [['Ah—!', 'fear']],
    laugh: [['Ha. You land like a dropped pot.', 'happy'], ['Gently, walker. The ground is listening.', 'calm'], ['Every stone in the Hollow heard that.', 'happy']],
    jump: [['Up, like a note that will not stay.', 'wonder'], ['Hm. You leave the ground so easily.', 'wonder']],
    climb: [['What is up there for you, I wonder?', 'question'], ['Careful. The high stones are old.', 'calm']],
    form: [['It goes thin... and still no sound at all.', 'wonder'], ['Where do you go, when you do that?', 'question']],
    greet: [['Hm. The stone-greeting.', 'calm'], ['And to you.', 'calm']],
    hello: [['You came back.', 'happy'], ['There you are. The spire kept the day for you.', 'calm'], ['Walker. Come and sit a while.', 'calm']],
    space: [['You are very tall, up close.', 'happy'], ['Hm. Even this near, I hear nothing in you.', 'wonder']],
    walk: [['I will walk with you a while. Slowly.', 'calm'], ['Wait. I am coming too.', 'happy']],
    walkLost: [['Go on, then. My legs are older than the spire.', 'happy']],
    walkEnd: [['Here I stop. Mind the stones.', 'calm'], ['That is far enough for these old feet.', 'calm']],
    cheer: [['Ha! The whole valley heard that.', 'happy'], ['There. Now that is a thing worth a note.', 'happy']],
    sit: [['Stillness. Good. I will keep you company.', 'calm'], ['Sit, then. The Hollow is quieter with two.', 'calm']],
    line: [['A line of light, and no hand to hold the stylus. ...It does not keep, here. The ground is already said.', 'wonder'], ['You write? Hm. Our ground will not hold it long. It has been written once already.', 'wonder']],
    lineFar: [['Out there it stays. Nothing was ever written there to push it out.', 'wonder']],
  },
  brann: {
    hivsherd: [['Not that one. That one wears Hiv\'s stamp. It can stay.', 'calm'], ['Hm. You again. Mind the chips.', 'calm']],
    shoo: [['Thieves. Off.', 'warn'], ['Out from under my bench. Out.', 'warn'], ['That chip is spoken for.', 'warn']],
    baffled: [['Walker. There is nothing there.', 'warn'], ['What are you fighting? ...Do not answer. Stop.', 'warn']],
    mend: [['Cracked. Stand still while it sets.', 'calm'], ['Hm. Who did this to you? Hold still.', 'warn']],
    startle: [['—!', 'warn']],
    laugh: [['Do that by my bench and you will mend what breaks.', 'warn'], ['Hm. Loud.', 'warn']],
    jump: [['Stone does not catch, walker.', 'warn']],
    climb: [['Careful. Stone does not catch.', 'warn'], ['Hm. The walkers climbed like that, on the ridge.', 'warn']],
    form: [['What is it doing? Oru. Oru, look.', 'warn']],
    greet: [['...Walker.', 'calm']],
    hello: [['Back, then.', 'calm'], ['Hm. You again.', 'calm']],
    space: [['Space, walker.', 'warn'], ['Back. Give me room to work.', 'warn']],
    strike: [['Listen. This one wants to be a bowl.', 'calm'], ['Hear that? Not true yet. Close.', 'calm']],
    cheer: [['Hm. Not bad, walker.', 'calm']],
    line: [['Hm. A ruled line. Straight. The walkers could not rule like that.', 'warn'], ['That will not hold, here. Write on the blank, walker, not on my floor.', 'warn']],
  },
  // the Clay Shelf
  hann: {
    baffled: [['Who are you fighting, walker? There is only air.', 'question']],
    mend: [['Ho, you are cracked. A little slip, there. And there.', 'calm']],
    moth: [['Shh. A moth on me. Do not laugh, Darra.', 'happy']],
    sherd: [['There. A cracked one for you, little row. Mind the edges.', 'calm']],
    startle: [['Hoh—!', 'warn']],
    laugh: [['Ha! Down like a wet pot.', 'happy'], ['Heavy feet. You would crack a kiln floor.', 'happy']],
    jump: [['Up and down, up and down. You and Darra both.', 'happy']],
    climb: [['Mind the edge, now.', 'calm']],
    form: [['Now there is something no kiln ever fired.', 'wonder']],
    greet: [['Hm-hm. And to you, walker.', 'calm']],
    hello: [['Back on the Shelf! Sit, sit.', 'happy'], ['There is the quiet one.', 'happy']],
    space: [['Ho. You are standing in my clay.', 'happy']],
    send: [['Oru. Go down to Oru.', 'calm', ['Oru']], ['Down there, by the spire. Oru will know what you are.', 'calm', ['Oru']]],
    darra: [['Darra!', 'warn'], ['Darra. Leave the walker be.', 'warn'], ['Darra, the clay will not carry itself.', 'warn']],
    cheer: [['Ha! Hear that!', 'happy'], ['Well done, walker. Well done.', 'happy']],
    line: [['Ho! A bridge of light! ...Gone again. Do another.', 'happy']],
    sit: [['Mm. A sit by the fire. That is the best part of digging.', 'calm']],
  },
  darra: {
    baffled: [['What is it? What are you hitting? I cannot see it!', 'question']],
    mend: [['You are hurt! Hann! It is hurt!', 'warn', ['Hann']]],
    sherd: [['It went in! Come out! I will not hurt you!', 'happy'], ['I see your eyes! I see them!', 'happy']],
    moth: [['Almost! I almost had it!', 'happy'], ['Come back, moth! I only want to look!', 'happy']],
    startle: [['Eep!', 'fear']],
    laugh: [['Again! Do it again!', 'happy'], ['Boom! Like the kiln!', 'happy']],
    jump: [['Up! Me too!', 'happy']],
    climb: [['Higher! Go higher!', 'happy']],
    form: [['Wait for me! Wait!', 'happy']],
    greet: [['Hello hello hello.', 'happy']],
    hello: [['You came back! Hann! It came back!', 'happy', ['Hann']]],
    space: [['You have no sound in you at all. I listened.', 'wonder']],
    herald: [['Oru! Oru! Something came out of the Bright Door!', 'happy', ['Oru']]],
    mimic: [['Look! I am you!', 'happy'], ['Like this? Like this?', 'happy']],
    cheer: [['Again! Again!', 'happy'], ['Did you hear? Did you hear it?', 'happy']],
    line: [['Can I stand on it? Can I? ...It went!', 'happy'], ['Do one up to the top! Up to the top!', 'happy']],
    sit: [['I will sit too.', 'happy'], ['We are both being still. Shh.', 'happy']],
  },
  umu: {
    baffled: [['...', 'fear']],
    mend: [['...here. Hold still. It will not hurt.', 'calm']],
    line: [['...it is like the light inside you. Drawn out.', 'wonder']],
    moth: [['...shh. One landed.', 'calm']],
    sherd: [['...they come to the chimes. They like the low one.', 'calm']],
    startle: [['—', 'fear']],
    peek: [['...is it gone?', 'question'], ['...', 'question']],
    greet: [['...hello.', 'calm']],
    hello: [['...you again. Good.', 'calm']],
    space: [['Too close. Please.', 'warn']],
    form: [['Oh. A song with no sound.', 'wonder']],
    cheer: [['Oh—!', 'happy']],
    chimes: [['The wind knows that one.', 'calm'], ['...you touched them gently. Thank you.', 'calm']],
  },
};

/** Where the Hollow is, for pointing at (the gathering ring, a little above the ground). */
const HOLLOW_PT = new V(-12.0, 2.0, 8.6);

/** Per-person reaction state, added to a Person once. */
export function initReactions(p) {
  p.rx = null; p.barkT = 3; p.walkCd = 30; p.walkWith = 0; p.greetCd = 0; p.strikeCd = 40; p.closeT = 0;
  p.idleT = 2 + Math.random() * 6; p.awayT = p.rel.met ? 60 : 0; p.waveSeen = -1e9; p.hopT = 0; p.hop = new V();
  p.ex = { hp: 0, hr: 0, crouch: 0, lean: 0 };
  p._pt = new V(); p._lk = new V();
  p.sendCd = 0; p.sitCd = 20; p.sitWith = null; p.chaseT = 0; p.mimicCd = 0; p.jumpQ = -1; p.hopY = 0; p.hopV = 0;
  p.mendCd = 10; p.listenT = 0; p.scratchT = 0;
}

/** Start a reaction (unless a weightier one is under way). o: emotion, gesture, look, ex, bark... */
export function beginRx(p, kind, dur, o = {}) {
  const cur = p.rx;
  if (cur && cur.t < cur.dur && (PRI[cur.kind] ?? 0) > (PRI[kind] ?? 0)) return false;
  if (cur && cur.kind === kind && cur.t < cur.dur) return false;
  for (const n in p.ex) p.ex[n] = 0;
  p.rx = { kind, dur, t: 0, ...o };
  if (o.bark) bark(p, o.bark, kind === 'startle' || kind === 'cheer');
  return true;
}

/** A little jump straight up (glee, or copying him). */
export function jumpUp(p, v = 2.4) { if (p.hopY <= 0.001) p.hopV = v; }

/** Say a few words (if neither they nor anyone else has just spoken). */
export function bark(p, kind, force = false) {
  const L = BARKS[p.id] && BARKS[p.id][kind];
  if (!L || (!force && (p.barkT > 0 || p.v.barkT > 0))) return;
  const [text, mood, keep] = pick(L);
  p.barkT = 9 + Math.random() * 5; p.v.barkT = 3.5;
  p.v.barks.push({ p, text, mood, keep });
}

/** A quick hop back, away from the stranger. */
function hop(p, player, pd, speed) {
  if (pd < 1e-3) return;
  p.hop.set((p.pos.x - player.pos.x) / pd * speed, 0, (p.pos.z - player.pos.z) / pd * speed);
  p.hopT = 0.28;
}

/**
 * This frame's reaction, given what the village saw (pd: distance to him, toP: bearing to him,
 * sees: whether they can perceive him). Returns null, or { emotion, intensity, gesture, look }.
 * Posture additions go straight to p.ex (eased into the animator by the caller).
 */
export function react(p, dt, player, pd, toP, sees) {
  const R = p.rel, pers = p.rec.personality, guarded = pers.caution > 0.6;
  p.barkT -= dt; p.walkCd -= dt; p.greetCd -= dt; p.strikeCd -= dt;
  p.sendCd -= dt; p.sitCd -= dt; p.chaseT -= dt; p.mimicCd -= dt; p.mendCd -= dt;
  const now = performance.now() / 1000, V0 = p.v, mimic = p.id === 'darra';
  const begin = (kind, dur, o) => beginRx(p, kind, dur, o);
  p._pt.set(player.pos.x, player.pos.y + 1.25, player.pos.z);

  // ---- what he did this frame
  for (const e of player.events) {
    if (e.type === 'land' && e.impact > 7 && pd < 9) {                       // heard, even unseen
      if (begin('startle', 1.3, { emotion: 'fear', gesture: guarded ? null : 'cover', ex: { crouch: 0.32, hp: 0.18 }, bark: R.met ? null : 'startle', after: true })) hop(p, player, pd, guarded ? 0.6 : 1.4);
    } else if (e.type === 'dodge' && sees && pd < 4.5) {
      if (begin('startle', 1.1, { emotion: 'fear', gesture: guarded ? null : 'cover', ex: { crouch: 0.25 }, after: true })) hop(p, player, pd, guarded ? 0.5 : 1.2);
    } else if (e.type === 'jump' && mimic && sees && pd < 10) {
      // Darra copies him: a hop of their own, a beat later
      p.jumpQ = 0.22 + Math.random() * 0.1;
      if (begin('mimic', 1.4, { emotion: 'happiness', ex: { hp: -0.2 }, bark: p.mimicCd <= 0 && Math.random() < 0.35 ? 'mimic' : null })) p.mimicCd = 6;
      const H = V0.person('hann');
      if (H && H.ready && Math.random() < 0.25 && H.pos.distanceTo(p.pos) < 10) bark(H, 'darra');
    } else if ((e.type === 'jump' || e.type === 'climb') && sees && pd < 11 && Math.random() < 1 - R.familiarity * 0.7) {
      begin('wonder', 2.4, { emotion: 'curiosity', ex: { hr: (Math.random() < 0.5 ? -1 : 1) * 0.3, hp: -0.14 },
        gesture: !guarded && Math.random() < 0.45 ? 'point' : null, bark: R.met && Math.random() < 0.6 ? e.type : null });
    }
  }
  // ---- the Drafts, which they cannot see. Him fighting nothing:
  if (p.unseenFight && begin('baffled', 2.6, { emotion: 'curiosity', ex: { hr: 0.34, hp: -0.12, lean: -0.06 }, look: 'up' })) {
    bark(p, 'baffled', true);
    if (!p.knows('stranger-fought-nothing')) p.remember('stranger-fought-nothing');
  }
  // and out at the Mouth, listening to the quiet: a scratching, where nothing should sound. Too much, and they go.
  if (p.task && p.task.act.listen && !p.moving) {
    const heard = V0.unseen ? V0.unseen.near(p.pos.x, p.pos.z, 12) : 0;
    p.listenT += dt;
    if (!p.saidQuiet && p.listenT > 3 && !heard) { p.saidQuiet = true; bark(p, 'quiet', true); }
    p.scratchT = heard ? p.scratchT + dt * Math.min(2, 0.5 + heard * 0.4) : Math.max(0, p.scratchT - dt * 0.5);
    if (p.scratchT > 6 && !p.heardScratch) {
      p.heardScratch = true; p.saidQuiet = true;
      begin('wonder', 3.2, { emotion: 'curiosity', ex: { hr: 0.38, hp: -0.06, lean: 0.06 }, lookAt: p._lk.set(p.pos.x, p.pos.y + 0.6, p.pos.z - 7) });
      bark(p, 'scratch', true);
      if (!p.knows('heard-scratching')) p.remember('heard-scratching');
    }
    if (p.scratchT > 34) {
      // it is listening back: not today
      p.scratchT = 0; p.avoid = { day: V0.day, act: p.task.name };
      begin('startle', 1.4, { emotion: 'fear', ex: { crouch: 0.2 }, bark: 'uneasy' });
      p.start(p.entryAt(V0.phase));
    }
  } else { p.listenT = 0; p.saidQuiet = false; p.heardScratch = false; }
  // he comes back cracked: the ones who know him mend him
  const whole = V0.hurt ? V0.hurt() : 1;
  if (whole < 0.72 && R.met && R.trust > 0.1 && sees && pd < 3.4 && p.mendCd <= 0 && !player.armed && player.speed < 2.5) {
    if (begin('mend', 4.6, { emotion: 'affection', gesture: MEND_G[p.id] || 'offer', ex: { hp: 0.1, lean: 0.12 }, heal: true })) {
      p.mendCd = 40 + Math.random() * 20; bark(p, 'mend', true);
      if (!p.knows('mended-stranger')) p.remember('mended-stranger');
      R.trust = clamp(R.trust + 0.02, -1, 1); V0.dirty = true; V0.emit('mend', p);
    }
  }
  // running hard straight past them
  if (sees && player.speed > 5 && pd < 2.3 && R.familiarity < 0.7 && !(p.rx && p.rx.kind === 'startle')) {
    if (begin('startle', 1.0, { emotion: 'fear', gesture: guarded ? null : 'cover', ex: { crouch: 0.2 }, after: true })) hop(p, player, pd, guarded ? 0.4 : 1.1);
  }
  // the waveform: he thins to a line of light, and still makes no sound
  if (player.state === 'wave' && sees && pd < 12) {
    if (now - p.waveSeen > 25) begin('wonder', 3.2, { emotion: 'curiosity', ex: { hr: 0.32, hp: -0.1, lean: 0.06 }, bark: R.met || mimic ? 'form' : null });
    p.waveSeen = now;
    if (mimic) p.chaseT = 2.5;                          // Darra runs after the light
  }
  // Darra copies his crouch, for as long as he holds it
  if (mimic && player.crouching && sees && pd < 7 && !(p.rx && p.rx.kind === 'greet')) {
    if (p.rx && p.rx.kind === 'mimic' && p.rx.t < p.rx.dur) { p.rx.dur = Math.max(p.rx.dur, p.rx.t + 0.5); p.rx.ex = { crouch: 0.5, hp: 0.15 }; }
    else begin('mimic', 0.8, { emotion: 'happiness', ex: { crouch: 0.5, hp: 0.15 } });
  }
  // and holds the pose with him, chin up, as long as he does (Ochre's memory)
  if (mimic && player.posing && sees && pd < 9 && !(p.rx && p.rx.kind === 'greet')) {
    const ex = { hr: -0.28, hp: -0.2, lean: -0.05 };
    if (p.rx && p.rx.kind === 'mimic' && p.rx.t < p.rx.dur) { p.rx.dur = Math.max(p.rx.dur, p.rx.t + 0.5); p.rx.ex = ex; }
    else begin('mimic', 1.2, { emotion: 'happiness', ex, bark: p.mimicCd <= 0 ? 'mimic' : null });
  }
  // the stone-greeting: crouched, still, facing them
  const faces = Math.cos(wrapA(player.yaw - wrapA(toP + Math.PI)));
  if (R.met && player.crouching && player.speed < 0.3 && pd < 3.8 && sees && faces > 0.6 && p.greetCd <= 0) {
    if (begin('greet', 2.8, { emotion: 'affection', gesture: guarded ? null : 'chest', ex: { crouch: 0.4, hp: 0.32 }, bark: 'greet' })) {
      p.greetCd = 40; R.trust = clamp(R.trust + 0.02, -1, 1); p.v.dirty = true;
    }
  }
  // coming back after a long while away (awayT is counted in Village.update, even when far)
  if (pd < 10 && sees) {
    if (p.awayT > 40 && R.met) begin('hello', 2.6, { emotion: guarded ? 'neutral' : 'happiness', gesture: guarded ? null : 'wave', ex: guarded ? { hp: 0.3 } : { hp: -0.08 }, bark: 'hello' });
    p.awayT = 0;
  }
  // too close, for too long
  p.closeT = pd < 1.15 && sees ? p.closeT + dt : Math.max(0, p.closeT - dt * 2);
  if (p.closeT > 1.4) {
    p.closeT = -5;
    if (guarded) { if (begin('space', 2.0, { emotion: 'suspicion', ex: { hp: -0.06, lean: -0.08 }, bark: R.met ? 'space' : null })) hop(p, player, pd, 0.7); }
    else begin('space', 2.4, { emotion: 'amusement', ex: { hp: -0.38, hr: 0.18 }, look: 'up', bark: R.met ? 'space' : null });
  }
  // before the Hollow has met him, Hann points him down the valley, to Oru
  if (p.id === 'hann' && !R.met && V0.lore.stage !== 'named' && sees && pd < 7 && p.sendCd <= 0 && player.speed < 2.5) {
    if (begin('send', 3.4, { emotion: 'neutral', gesture: 'point', target: HOLLOW_PT, look: null, bark: 'send', lookAt: HOLLOW_PT })) p.sendCd = 30 + Math.random() * 15;
  }
  // he stands still a long while: one of the easy ones comes and sits beside him
  if (!guarded && R.met && R.trust > 0.12 && !p.sitWith && p.sitCd <= 0 && V0.stillT > 8 && pd < 8 && sees && !V0.sitter
      && p.task && !p.task.act.story && !['sing', 'work', 'dig', 'fire', 'chime'].includes(p.task.name) && !player.armed) {
    p.sitWith = { t: 25 + Math.random() * 15, side: Math.random() < 0.5 ? 1 : -1, said: false }; V0.sitter = p;
  }
  if (p.sitWith) {
    p.sitWith.t -= dt;
    if (p.sitWith.t <= 0 || pd > 4.5 || (V0.stillT === 0 && player.speed > 1.2) || player.armed) {
      p.sitWith = null; p.sitCd = 120 + Math.random() * 60; if (V0.sitter === p) V0.sitter = null;
      p.start(p.entry);
    }
  }
  // Brann at the bench holds up a chamber and strikes it for him
  if (p.id === 'brann' && p.task && p.task.name === 'work' && !p.moving && R.trust > 0.3 && pd < 3.4 && sees && p.strikeCd <= 0) {
    if (begin('strike', 3.2, { emotion: 'concentration', gesture: 'offer', bark: 'strike', strike: 1.1 })) p.strikeCd = 90 + Math.random() * 60;
  }
  // Oru falls in beside him, when he walks slowly past and Oru is not busy singing
  if (!guarded && p.walkWith <= 0 && p.walkCd <= 0 && R.met && R.trust > 0.3 && pd < 4.5 && player.speed > 0.6 && player.speed < 2.2
      && p.task && ['explore', 'tend', 'rest', 'watch'].includes(p.task.name) && !player.armed) {
    p.walkWith = 28 + Math.random() * 12; bark(p, 'walk', true);
  }
  if (p.walkWith > 0) {
    p.walkWith -= dt;
    const done = p.walkWith <= 0, lost = pd > 8.5, quit = player.armed || (p.task && !['explore', 'tend', 'rest', 'watch'].includes(p.task.name));
    if (done || lost || quit) {
      p.walkWith = 0; p.walkCd = 140 + Math.random() * 60;
      if (!quit) bark(p, lost ? 'walkLost' : 'walkEnd', true);
      p.start(p.entry);
    }
  }

  // ---- left alone: small life (looking about, a head tilt, a stretch)
  const rx0 = p.rx;
  if ((!rx0 || rx0.t >= rx0.dur) && p.attn < 0.3 && !p.moving) {
    p.idleT -= dt;
    if (p.idleT <= 0) {
      p.idleT = 5 + Math.random() * 9;
      const k = Math.floor(Math.random() * 4), a = p.yaw + (Math.random() - 0.5) * 2.6;
      if (k === 0) begin('idle', 1.9, { look: p._lk.set(p.pos.x + Math.sin(a) * 5, p.pos.y + 0.3 + Math.random() * 0.9, p.pos.z + Math.cos(a) * 5) });
      else if (k === 1) begin('idle', 1.5, { ex: { hr: (Math.random() < 0.5 ? -1 : 1) * 0.22 } });
      else if (k === 2 && !p.task.act.sit) begin('idle', 1.4, { ex: { lean: -0.14, hp: -0.32 } });
      else begin('idle', 2.2, { look: p._lk.set(p.pos.x + Math.sin(a) * 3, p.pos.y + 6, p.pos.z + Math.cos(a) * 3) });
    }
  }

  // ---- advance the current reaction
  const rx = p.rx;
  let out = null;
  if (rx && rx.t < rx.dur) {
    rx.t += dt;
    const k = Math.min(1, rx.t / 0.2) * Math.min(1, (rx.dur - rx.t) / 0.4);   // ease in and out
    if (rx.ex) for (const n in rx.ex) p.ex[n] = rx.ex[n] * Math.max(0, k);
    if (rx.strike && rx.t > rx.strike) { rx.strike = 0; p.v.strikes.push(p); }
    if (rx.heal && rx.t > 0.7 && rx.t < rx.dur - 0.4 && V0.heal) V0.heal(dt * 6.5);
    out = { emotion: rx.emotion, intensity: 1, gesture: rx.gesture && rx.t < rx.dur - 0.4 ? rx.gesture : null,
      look: rx.look === 'up' ? p._lk.set(player.pos.x, player.pos.y + 1.7, player.pos.z) : rx.lookAt || rx.look || (rx.kind !== 'idle' && rx.kind !== 'mimic' ? p._pt : null), kind: rx.kind };
    if (rx.t >= rx.dur) {
      for (const n in p.ex) p.ex[n] = 0;
      // a fright from someone they know turns to amusement at themselves
      if (rx.after && R.familiarity > 0.3 && Math.random() < 0.7) begin('laugh', 1.8, { emotion: 'amusement', ex: { hp: -0.12 }, bark: 'laugh' });
    }
  }
  return out;
}
