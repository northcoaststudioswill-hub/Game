// Reactions: residents notice you. Run into someone and they stagger and say so (wave to say sorry and all is
// forgiven); tear past and they turn to watch; trail along behind someone and they'll ask what you're up to; loom
// too close and they step back with a laugh. Friends call out as you pass, strangers nod. Dance in the street and
// people join in; glide overhead or clamber over the rooftops and they point; drive at someone and they hop
// clear; get knocked flat and the nearest neighbour runs over to help you up. Everything is gentle – nobody holds
// a grudge for long. Lines appear in little speech balloons over their heads.
import * as THREE from 'three';
import { firstName } from '../core/names.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const first = firstName;

// ---- speech balloons: a rounded card with the line, a tail, and the speaker's colour on the border
const TEX = new Map();
function balloon(text) {
  if (TEX.has(text)) return TEX.get(text);
  const c = document.createElement('canvas'), x = c.getContext('2d'), F = '600 34px "Nunito","Trebuchet MS",system-ui,sans-serif';
  x.font = F; const w = Math.min(760, Math.ceil(x.measureText(text).width) + 56); c.width = w; c.height = 104;
  x.font = F; x.fillStyle = '#FAF6EE'; x.strokeStyle = '#344B68'; x.lineWidth = 5;
  x.beginPath(); x.roundRect ? x.roundRect(4, 4, w - 8, 72, 30) : x.rect(4, 4, w - 8, 72); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(w / 2 - 12, 73); x.lineTo(w / 2, 98); x.lineTo(w / 2 + 12, 73); x.closePath(); x.fill(); x.stroke();
  x.fillRect(w / 2 - 14, 66, 28, 9);
  x.fillStyle = '#344B68'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, 41, w - 40);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true });
  const v = { m, aspect: w / 104 };
  if (TEX.size > 160) { const k = TEX.keys().next().value; TEX.get(k).m.map.dispose(); TEX.get(k).m.dispose(); TEX.delete(k); }
  TEX.set(text, v); return v;
}

const BUMP = {
  energetic: ['Whoa! Race you!', 'Hey – where\'s the fire?', 'Ha! Nearly had me!'],
  bouncy: ['Boing! Hehe.', 'Oop! Wheee!', 'Whoopsie-daisy!'],
  bold: ['Oi! …ha, only joking.', 'Steady on, champ!', 'Watch it, speedy!'],
  calm: ['Easy there.', 'Slow down, friend.', 'Careful now.'],
  shy: ['Oh! S-sorry!', 'Eep! My fault, my fault.', 'Oh… hello.'],
  sly: ['Smooth moves.', 'Pickpocket, are we? Ha!', 'Nice try.'],
  elderly: ['Goodness me!', 'Mind my hip, dear!', 'In my day we walked!'],
};
const BUMP2 = ['Again?!', 'Is this a new game?', 'You again! Ha!', 'Twice in one day!'];
const BUMP3 = ['Watch where you\'re going! 😤', 'Honestly! Look up!', 'Do you mind?! 😤'];
const FORGIVE = ['Ha, no harm done!', 'Apology accepted! 😊', 'Oh, it\'s fine, really.', 'All forgiven!'];
const SPRINT = ['Where\'s the fire?', 'Zoom!', 'Somebody\'s in a hurry!', 'Slow down, you\'ll miss the view!', 'Whoosh!'];

export class Reactions {
  constructor(game) { this.game = game; this.t = 0; this.scanT = 0; this.dancers = []; this.helpers = []; this.lastHp = [null, null]; }
  /** Say a line in a balloon over a resident's head (replaces whatever they were saying). */
  say(n, text, secs = 2.8) {
    if (!n.say) { n.say = new THREE.Sprite(); n.say.renderOrder = 7; n.say.visible = false; n.ch.root.add(n.say); }
    const b = balloon(text); n.say.material = b.m; n.say.scale.set(0.3 * b.aspect, 0.3, 1); n.say.position.set(0, 2.42, 0); n.say.visible = true; n.sayT = secs;
  }
  /** Called just before each split-screen view is drawn: a speech balloon is hidden only in the view whose camera is
   *  right up against that resident, so it isn't in your face, while your partner's view still shows it. */
  perView(cam) {
    if (!cam) return;
    for (const n of this.game.npcs ? this.game.npcs.list : []) if (n.say && n.sayT > 0 && n.visible) n.say.visible = cam.position.distanceTo(n.pos) >= 2.6;
  }
  rx(n) { return n.rx || (n.rx = { cd: 0, bumpDay: -1, bumps: [0, 0], follow: [0, 0], close: [0, 0], greet: [-999, -999], bumpedAt: [-99, -99], phase: [0, 0] }); }
  /** A resident free to react (not mid-event, not talking, not working inside a job). */
  free(n) { return n.visible && n.loc === 'world' && !n.away && !n.talkingTo && !n.chatWith && n.lod === 0 && !n.eventDest; }
  friendship(n, p) { return this.game.npcs.rec(n.id).friendship[p.slot] || 0; }
  pers(n) { return n.def.look.animationPersonality || 'calm'; }
  /** Hold a resident on the spot (or send them somewhere) for a while; give them back to their day afterwards. */
  hold(n, x, z, faceYaw, boost) {
    const g = this.game; if (n.poi && g.townLife) g.townLife.stop(n, false);
    n.eventDest = { x, z, loc: 'world', faceYaw, react: true }; n.dest = n.eventDest; n.wpt = null; if (boost) n.boost = boost;
  }
  release(n) { if (n.eventDest && n.eventDest.react) { n.eventDest = null; n.boost = 0; this.game.npcs.resume(n); } }
  face(n, p) { return Math.atan2(p.pos.x - n.pos.x, p.pos.z - n.pos.z); }
  update(dt) {
    const g = this.game; if (!g.npcs || !g.started) return; this.t += dt;
    const P = g.players.filter((p) => p && p.loc === 'world');
    for (const n of g.npcs.list) {
      if (n.eventDest && n.eventDest.react) { n.dest = n.eventDest; if (n.companion && n.boost < 1.5) n.boost = 1.8; } // companions too (their outing steers them otherwise)
      if (n.sayT > 0) {
        n.sayT -= dt; if (n.sayT <= 0 || !n.visible) n.say.visible = false;
        else n.say.visible = true; if (n.lifeB) n.lifeB.position.y = n.sayT > 0 ? 2.98 : 2.3; // (an emoji floats above the words) hidden per view in perView() when a camera is right up against them
      }
      if (n.dodge) { // hop clear of a car
        n.dodge.t -= dt; n.pos.x += n.dodge.x * dt; n.pos.z += n.dodge.z * dt; g.world.col.resolve(n.pos, 0.35, n.pos.y, 1.7, 'world');
        n.pos.y = g.world.height(n.pos.x, n.pos.z); if (n.dodge.t <= 0) n.dodge = null;
      }
    }
    this.solid(P, dt);
    this.vehicles(P);
    this.dance(P, dt);
    this.knocked(P, dt);
    this.scanT -= dt; if (this.scanT > 0) return; const sdt = 0.2 - this.scanT; this.scanT = 0.2;
    for (const p of P) this.around(p, sdt);
  }
  // ------------------------------------------------------------------ bumping into people
  /** Residents are solid: you brush past them at a walk, and at a run you bowl into them. */
  solid(P, dt) {
    const g = this.game;
    for (const p of P) {
      if (p.mode !== 'foot' || p.emote || !p.grounded) continue;
      for (const n of g.npcs.list) {
        if (!n.visible || n.loc !== 'world' || n.lod > 0) continue;
        const dx = p.pos.x - n.pos.x, dz = p.pos.z - n.pos.z, d = Math.hypot(dx, dz);
        if (d > 0.72 || d < 0.01 || Math.abs(p.pos.y - n.pos.y) > 1.2) continue;
        const sp = Math.hypot(p.vel.x, p.vel.z);
        const ox = p.pos.x, oz = p.pos.z;
        p.pos.x += dx / d * (0.72 - d); p.pos.z += dz / d * (0.72 - d);
        // a resident with their back to a table or a wall can't pin you there: if the nudge only shoves you into something solid, you squeeze past them instead
        g.world.col.resolve(p.pos, 0.36, p.pos.y, 1.7, 'world');
        if (Math.hypot(p.pos.x - n.pos.x, p.pos.z - n.pos.z) < 0.66) { p.pos.x = ox; p.pos.z = oz; continue; }
        const into = (p.vel.x * -dx + p.vel.z * -dz) / d; // speed toward them
        if (sp > 3.4 && into > 2.4) this.bump(p, n, sp);
        if (into > 0) { p.vel.x += dx / d * into * 0.6; p.vel.z += dz / d * into * 0.6; }
      }
    }
  }
  bump(p, n, sp) {
    const g = this.game, R = this.rx(n); if (this.t - R.bumpedAt[p.slot] < 1.2) return;
    R.bumpedAt[p.slot] = this.t;
    const day = g.state.day; if (R.bumpDay !== day) { R.bumpDay = day; R.bumps = [0, 0]; }
    const k = ++R.bumps[p.slot];
    g.bus.emit('residentBumped', { p, n, k });
    // a stagger: shoved a step along your path, spun half round to look at you
    const seated = n.activity === 'sit' && !n.dest;
    if (!seated && !n.talkingTo) { const L = Math.hypot(p.vel.x, p.vel.z) || 1; n.dodge = { x: p.vel.x / L * 2.4, z: p.vel.z / L * 2.4, t: 0.25 }; n.yaw = this.face(n, p); }
    n.anim.play(k >= 3 ? 'hips' : 'shrug', 1.2); n.ch.face.expression = k >= 3 ? 'angry' : 'surprised'; n.exprT = 1.6; n.reactT = 3;
    this.say(n, k === 1 ? pick(BUMP[this.pers(n)] || BUMP.calm) : k === 2 ? pick(BUMP2) : pick(BUMP3));
    g.audio.sfx('bonk', n.pos); g.input.rumble(p.source, 0.35, 120);
    p.vel.x *= 0.3; p.vel.z *= 0.3;
    if (k >= 3) { g.npcs.befriend(n.id, p.slot, -0.05); if (k === 3) g.npcs.remember(n.id, `${p.name} kept barrelling into me`); }
    R.sorry = { slot: p.slot, until: this.t + 7 };
    if (!this.tipDone) { this.tipDone = true; g.toast(p, `Oops! Wave (emote) at ${first(n)} to say sorry.`); }
  }
  // ------------------------------------------------------------------ cars
  /** Anyone in front of a moving car you're driving hops out of the way. */
  vehicles(P) {
    const g = this.game;
    for (const p of P) {
      const v = p.mode === 'vehicle' && p.vehicle && p.vehicle.seat === 0 && p.vehicle.veh; if (!v || !isFinite(v.x) || Math.abs(v.speed) < 3) continue;
      const s = Math.sign(v.speed), fx = Math.sin(v.yaw) * s, fz = Math.cos(v.yaw) * s, reach = 3 + Math.abs(v.speed) * 0.85;
      for (const n of g.npcs.list) {
        if (!n.visible || n.loc !== 'world' || n.lod > 0 || n.dodge || (n.activity === 'sit' && !n.dest)) continue;
        const rx = n.pos.x - v.x, rz = n.pos.z - v.z, ahead = rx * fx + rz * fz, lat = rx * fz - rz * fx;
        if (ahead < 0 || ahead > reach || Math.abs(lat) > 1.9) continue;
        const side = Math.abs(lat) < 0.2 ? (Math.random() < 0.5 ? 1 : -1) : Math.sign(lat);
        n.dodge = { x: fz * side * 6.5, z: -fx * side * 6.5, t: 0.42 }; n.yaw = Math.atan2(-n.dodge.x, -n.dodge.z) + Math.PI;
        n.anim.play('celebrate', 0.5); n.ch.face.expression = 'surprised'; n.exprT = 1.4; n.reactT = 5;
        const R = this.rx(n);
        if (this.t - (R.carT || -99) > 8) { R.carT = this.t; this.say(n, pick(['Eek!', 'Whoa – mind the flowers!', 'Hey! Pavement\'s for people!', 'Yikes!', 'Beep beep yourself!'])); g.audio.sfx('gasp', n.pos); }
        if (!R.carMem || R.carMem !== g.state.day) { R.carMem = g.state.day; g.npcs.remember(n.id, `${p.name} nearly ran me over`); g.bus.emit('residentScared', { p, n }); }
      }
    }
  }
  // ------------------------------------------------------------------ the everyday stuff, a few times a second
  around(p, dt) {
    const g = this.game, h = g.state.hour, sp = Math.hypot(p.vel.x, p.vel.z), raining = g.weather && g.weather.now.rain > 0.35;
    const high = p.mode === 'foot' && p.grounded && p.pos.y - g.world.height(p.pos.x, p.pos.z) > 3;
    let gawk = 0;
    for (const n of g.npcs.list) {
      if (!this.free(n) || n.companion) continue;
      const dx = p.pos.x - n.pos.x, dz = p.pos.z - n.pos.z, d = Math.hypot(dx, dz);
      if (d > 20) continue;
      const R = this.rx(n), s = p.slot, fr = this.friendship(n, p), moving = n.speed > 0.4, seated = n.activity === 'sit' && !n.dest;
      R.cd -= dt;
      // saying sorry: wave at someone you just bumped
      if (R.sorry && R.sorry.slot === s && this.t < R.sorry.until && p.anim.action === 'wave' && d < 9) {
        R.sorry = null; R.bumps[s] = Math.max(0, R.bumps[s] - 2); n.yaw = this.face(n, p);
        n.anim.play('wave', 1.2); n.ch.face.expression = 'happy'; n.exprT = 1.5; this.say(n, pick(FORGIVE)); g.npcs.befriend(n.id, s, 0.05); g.bus.emit('residentForgave', { p, n }); R.cd = 4; continue;
      }
      if (R.cd > 0 || n.reactT > 0.5 || n.sayT > 0) continue;
      // up in the air, or up on the roofs: point and call out
      if ((p.mode === 'glide' || p.mode === 'climb' || high) && d < 16 && gawk < 2 && Math.random() < 0.5) {
        gawk++; R.cd = 40; n.yaw = this.face(n, p); n.anim.play('scan', 2); n.ch.face.expression = 'surprised'; n.exprT = 1.6;
        this.say(n, p.mode === 'glide' ? pick(['Wheee! Look at you!', 'Look – up there!', 'Show-off! 😄', 'Is it a bird?!']) : pick(['Careful up there!', 'How did you get up there?!', 'Mind the gutters!', 'Come down before you fall!']));
        continue;
      }
      if (p.mode !== 'foot' && p.mode !== 'swim') continue;
      if (p.mode === 'swim') { if (d < 10 && Math.random() < 0.06) { R.cd = 60; this.say(n, pick(['Is the water nice?', 'Rather you than me!', 'Mind the crabs!'])); n.yaw = this.face(n, p); } continue; }
      // tearing past
      if (sp > 6 && d < 2.6 && !seated && Math.random() < 0.45) {
        R.cd = 20; n.yaw = this.face(n, p); n.anim.play('turn', 1); n.ch.face.expression = 'surprised'; n.exprT = 1;
        if (Math.random() < 0.6) this.say(n, pick(SPRINT));
        continue;
      }
      // following someone about
      const behind = moving && sp > 0.6 && d > 1.1 && d < 5.5 && Math.cos(Math.atan2(dx, dz) - n.yaw) < -0.45;
      R.follow[s] = behind ? R.follow[s] + dt : Math.max(0, R.follow[s] - dt * 1.5);
      if (R.follow[s] > 8 && R.phase[s] === 0) {
        R.phase[s] = 1; n.anim.play('turn', 1.2); n.ch.face.expression = fr >= 3 ? 'happy' : 'neutral'; n.exprT = 1.2;
        this.say(n, fr >= 3 ? pick([`Oh, hi ${p.name}!`, 'Coming with me?', 'Fancy a stroll?']) : pick(['Hm? 🤨', '…Hello?', 'Can I help you?']));
        continue;
      }
      if (R.follow[s] > 18 && R.phase[s] === 1) {
        R.phase[s] = 2; R.follow[s] = 0; R.cd = 30; n.ch.face.expression = fr >= 3 ? 'laugh' : 'surprised'; n.exprT = 2;
        this.hold(n, n.pos.x, n.pos.z, this.face(n, p)); setTimeout(() => this.release(n), 3500);
        n.anim.play(fr >= 3 ? 'celebrate' : 'hips', 1.6);
        // both of you trailing along behind: they've got two shadows today
        const q = g.partnerOf ? g.partnerOf(p) : null, both = q && R.follow[q.slot] > 6;
        if (both) { R.phase[q.slot] = 2; R.follow[q.slot] = 0; }
        this.say(n, both ? (fr >= 3 ? pick(['A little parade! Come on then, both of you!', 'Two shadows today! Lovely.']) : pick(['Are you two… following me?! 😄', 'Alright, you two, what is it? Ha!']))
          : fr >= 3 ? pick(['Out for a walk together, are we? Lovely!', 'Ha! You\'re my shadow today!']) : pick(['Are you… following me?! 😄', 'Alright, what is it? Ha!', 'You\'re a funny one!']), 3.4);
        const day = g.state.day;
        if (R.walkDay !== day) for (const w of both ? [p, q] : [p]) if (this.friendship(n, w) >= 3) { R.walkDay = day; g.npcs.befriend(n.id, w.slot, 0.15); g.toast(w, `🚶 A little walk with ${first(n)}. Friendship +`); }
        continue;
      }
      if (R.follow[s] === 0) R.phase[s] = 0;
      // standing in someone's face
      const still = sp < 0.3 && !moving && !n.talkingTo, facing = Math.cos(p.yaw - Math.atan2(-dx, -dz)) > 0.75;
      R.close[s] = still && facing && d < 2.6 ? R.close[s] + dt : 0;
      if (R.close[s] > (d < 1.05 ? 2 : 5)) {
        R.close[s] = 0; R.cd = 35; n.yaw = this.face(n, p);
        if (d < 1.05 && fr < 6) {
          n.ch.face.expression = 'laugh'; n.exprT = 1.5; n.anim.play('shrug', 1.2); this.say(n, pick(['Bit close, friend! 😅', 'Personal space! Ha!', 'Hello… nose.']));
          if (!seated) { const L = d || 1; n.dodge = { x: -dx / L * 1.6, z: -dz / L * 1.6, t: 0.35 }; }
        } else if (d < 1.05) { n.ch.face.expression = 'happy'; n.exprT = 1.6; n.anim.play('highfive', 1.1); this.say(n, pick(['Come here, you! 🤗', 'My favourite person!'])); }
        else { n.anim.play(fr >= 2 ? 'wave' : 'nod', 1.2); this.say(n, fr >= 3 ? pick(['Penny for your thoughts?', 'Something on your mind?', 'Want a chat?']) : pick(['Can I help you?', 'Hello there…', 'Lost?'])); }
        continue;
      }
      // passing hellos: friends call out, strangers give a nod
      if (g.lives && g.lives.isWary(n, p)) continue; // still cross with you: no cheery hellos until you wave sorry
      if (d < 4.2 && d > 1 && sp < 6 && Math.cos(Math.atan2(dx, dz) - n.yaw) > -0.2 && this.t - R.greet[s] > 75) {
        R.greet[s] = this.t;
        // walking along together: one hello for the pair of you, not one each a few seconds apart
        const q = g.partnerOf ? g.partnerOf(p) : null;
        const two = q && q.loc === 'world' && (q.mode === 'foot' || q.mode === 'swim') && Math.hypot(q.pos.x - p.pos.x, q.pos.z - p.pos.z) < 5 && Math.hypot(q.pos.x - n.pos.x, q.pos.z - n.pos.z) < 6
          && this.t - R.greet[q.slot] > 75 && !(g.lives && g.lives.isWary(n, q)) ? q : null;
        const roll = Math.random(); if (Math.max(fr, two ? this.friendship(n, two) : 0) < 1 && roll > 0.35) continue;
        if (two) R.greet[two.slot] = this.t;
        R.cd = 6; n.yaw = moving ? n.yaw : two ? Math.atan2((p.pos.x + two.pos.x) / 2 - n.pos.x, (p.pos.z + two.pos.z) / 2 - n.pos.z) : this.face(n, p);
        const tod = h < 5 || h >= 22 ? 'late' : h < 12 ? 'Morning' : h < 17 ? 'Afternoon' : 'Evening';
        let line;
        const heard = g.lives && g.lives.heardLine(n, p); // word gets round
        const seen = !heard && g.notice && g.notice.hello(n, p, two);
        const mem = !heard && !seen && g.memory && (g.memory.hello(n, p) || (two && g.memory.hello(n, two)));
        if (heard) line = heard; else if (seen) line = seen; else if (mem) line = mem;
        else if (two && g.together) line = g.together.pairHello(n, p, two);
        else if (two) line = pick(['Hello, you two!', `Hi ${p.name}, hi ${two.name}!`]);
        else if (tod === 'late') line = pick(['Up late, aren\'t you?', 'Can\'t sleep either?', 'Lovely night for it.']);
        else if (raining && Math.random() < 0.5) line = pick(['Wet one, isn\'t it?', 'Lovely weather for ducks!', 'Keep dry!']);
        else if (p.carry) line = pick(['Need a hand? …No? Alright!', 'That looks heavy!', 'Busy busy!']);
        else if (fr >= 6) line = pick([`${p.name}! My favourite!`, `There's ${p.name}! Come by later?`, `${tod}, ${p.name}! You look well!`]);
        else if (fr >= 2) line = pick([`${tod}, ${p.name}!`, `Hi ${p.name}!`, `Hello, ${p.name}!`, 'Hey you!']);
        else line = pick([`${tod}.`, 'Hello.', 'Nice day.', 'Hi there.']);
        const warm = fr >= 2 || (two && this.friendship(n, two) >= 2);
        n.anim.play(warm ? 'wave' : 'nod', 1.2); n.ch.face.expression = warm ? 'happy' : 'neutral'; n.exprT = 1.2; this.say(n, line, two ? 2.8 : 2.4);
      }
    }
    // hurt yourself near someone (a hard landing, a bump from a critter): they wince for you
    const hp = p.rec.health, was = this.lastHp[p.slot]; this.lastHp[p.slot] = hp;
    if (was !== null && hp < was && p.mode !== 'ko') {
      const n = g.npcs.list.filter((q) => this.free(q) && Math.hypot(q.pos.x - p.pos.x, q.pos.z - p.pos.z) < 10).sort((a, b) => a.pos.distanceTo(p.pos) - b.pos.distanceTo(p.pos))[0];
      if (n) { n.yaw = this.face(n, p); n.ch.face.expression = 'surprised'; n.exprT = 1.5; this.say(n, pick(['Ooh! You alright?', 'Ouch! That looked sore.', 'Careful!'])); this.rx(n).cd = 10; }
    }
  }
  // ------------------------------------------------------------------ street dancing
  /** Dance and the street joins in: the lively ones first, friends always. Stop and they cheer. */
  dance(P, dt) {
    const g = this.game;
    for (const p of P) {
      if (p.emote !== 'dance') continue;
      p.danceT = (p.danceT || 0) + dt;
      const mine = this.dancers.filter((w) => w.p === p);
      if (mine.length >= 4 || p.danceT < 1.5) continue;
      this.danceScan = (this.danceScan || 0) - dt; if (this.danceScan > 0) continue; this.danceScan = 1.2;
      const c = g.npcs.list.filter((n) => (this.free(n) || (n.companion && !n.talkingTo && n.visible && n.loc === 'world')) && !this.dancers.some((w) => w.n === n) && !g.npcs.rec(n.id).employer && Math.hypot(n.pos.x - p.pos.x, n.pos.z - p.pos.z) < 11);
      for (const n of c) {
        const pers = this.pers(n), fr = this.friendship(n, p), want = (pers === 'bouncy' || pers === 'energetic' ? 0.45 : pers === 'shy' || pers === 'elderly' ? 0.1 : 0.22) + fr * 0.05 + (n.companion ? 0.6 : 0);
        if (Math.random() > want) continue;
        // a spot in a loose ring around you, out of the camera's way
        const a = p.yaw + (mine.length % 2 ? 1 : -1) * (1.1 + Math.random() * 0.9), r = 2.4 + Math.random() * 0.8, x = p.pos.x + Math.sin(a) * r, z = p.pos.z + Math.cos(a) * r;
        if (g.world.col.resolve({ x, z }, 0.4, g.world.height(x, z), 1.5, 'world')) continue;
        if (!n.companion) this.hold(n, x, z, Math.atan2(p.pos.x - x, p.pos.z - z));
        this.dancers.push({ n, p, t: 0, on: false });
        if (Math.random() < 0.7) this.say(n, pick(['Ooh, I love this one!', 'Make room!', 'Let\'s go! 🎶', 'Don\'t mind if I do!', 'Look at those moves!']));
        break;
      }
    }
    for (const w of this.dancers) {
      const n = w.n, p = w.p; w.t += dt;
      if (p.emote !== 'dance' || p.loc !== 'world' || Math.hypot(n.pos.x - p.pos.x, n.pos.z - p.pos.z) > 16 || n.talkingTo || (!n.companion && (!n.eventDest || !n.eventDest.react))) {
        w.gone = true; n.anim.stopAction('dance');
        if (w.on && w.t > 5 && p.emote !== 'dance') {
          n.anim.play('celebrate', 1.4); n.ch.face.expression = 'laugh'; n.exprT = 1.6; this.say(n, pick(['Bravo! 👏', 'That was fun!', 'Again sometime!', 'Phew!']));
          const R = this.rx(n), day = g.state.day; if (R.danceDay !== day) { if (g.memory) g.memory.add(n.id, 'dance', [p.slot]); R.danceDay = day; g.npcs.befriend(n.id, p.slot, 0.2); g.npcs.remember(n.id, `${p.name} got the whole street dancing`); (this.thanks || (this.thanks = {}))[p.slot] = [...((this.thanks || {})[p.slot] || []), first(n)]; }
          setTimeout(() => this.release(n), 1600);
        } else this.release(n);
        continue;
      }
      const at = n.companion || Math.hypot(n.pos.x - n.eventDest.x, n.pos.z - n.eventDest.z) < 0.8;
      if (at && !w.on) { w.on = true; n.anim.play('dance', Infinity); n.ch.face.expression = 'happy'; n.exprT = 1e9; }
      if (w.on && n.anim.action !== 'dance') n.anim.play('dance', Infinity);
    }
    for (const p of P) if (p.emote !== 'dance') { p.danceT = 0; const T = this.thanks && this.thanks[p.slot]; if (T && T.length) { g.toast(p, `💃 ${T.length > 2 ? T.slice(0, -1).join(', ') + ' and ' + T[T.length - 1] : T.join(' and ')} danced along with you! Friendship +`); this.thanks[p.slot] = []; } }
    for (const w of this.dancers) if (w.gone && w.n.exprT > 100) w.n.exprT = 0.01;
    this.dancers = this.dancers.filter((w) => !w.gone);
  }
  // ------------------------------------------------------------------ knocked flat
  /** Someone nearby runs over and helps you up (instead of you waking at the last checkpoint). */
  knocked(P, dt) {
    const g = this.game;
    for (const p of g.players) {
      if (!p) continue;
      const H = this.helpers.find((w) => w.p === p);
      if (p.mode !== 'ko' || p.loc !== 'world') { if (H) { H.gone = true; if (!H.done) this.release(H.n); } continue; }
      if (!H) {
        const n = g.npcs.list.filter((q) => (this.free(q) || q.companion) && q.visible && q.loc === 'world' && !q.talkingTo && Math.hypot(q.pos.x - p.pos.x, q.pos.z - p.pos.z) < 22).sort((a, b) => a.pos.distanceTo(p.pos) - b.pos.distanceTo(p.pos))[0];
        if (!n) continue;
        const a = Math.atan2(n.pos.x - p.pos.x, n.pos.z - p.pos.z), x = p.pos.x + Math.sin(a) * 0.9, z = p.pos.z + Math.cos(a) * 0.9;
        this.hold(n, x, z, a + Math.PI, 2); this.helpers.push({ p, n, t: 0 });
        this.say(n, pick([`${p.name}! Are you alright?!`, 'Oh no! Hold on!', 'I\'m coming!']), 2.2); n.ch.face.expression = 'surprised'; n.exprT = 2;
        continue;
      }
      H.t += dt;
      const n = H.n;
      if (H.done) continue;
      if (p.helped && p.helped !== n) { H.done = true; this.release(n); continue; } // their partner got there first
      if (H.t > 12 || !n.eventDest) { H.done = true; this.release(n); continue; }
      p.koT = Math.max(p.koT, 0.8); // stay down until they get there
      if (Math.hypot(n.pos.x - n.eventDest.x, n.pos.z - n.eventDest.z) < 0.9) {
        H.done = true; n.yaw = this.face(n, p); n.anim.play('interact', 1.4); n.ch.face.expression = 'happy'; n.exprT = 2;
        this.say(n, pick(['Up you get!', 'There we go – steady now.', 'Easy does it. Better?', 'Let\'s get you up.']), 3);
        p.helped = n; p.koT = 1.1;
        const R = this.rx(n), day = g.state.day;
        setTimeout(() => this.release(n), 2400);
        if (R.helpDay !== day) { if (g.memory) g.memory.add(n.id, 'up', [p.slot]); R.helpDay = day; g.npcs.befriend(n.id, p.slot, 0.25); g.npcs.remember(n.id, `I helped ${p.name} up when they took a tumble`); }
      }
    }
    this.helpers = this.helpers.filter((w) => !w.gone);
  }
}
