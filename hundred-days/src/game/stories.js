/**
 * Personal stories: short chains of steps that belong to one citizen each, unlocked by day and trust.
 *
 * Step types
 *   talk     an option on someone (the owner or another citizen); `accept` asks yes / not now first
 *   collect  an option on any eligible citizen, `n` different people
 *   visit    an option on each of a fixed set of people
 *   find     a glinting thing on the ground somewhere
 *   follow   the owner walks with the courier until they reach a place
 *   meet     the owner waits at a place during certain hours; the courier joins them and acts
 *   door     knock at a building's door
 * A finished story gives trust, a keepsake for the journal, and a line in the ending.
 */
import * as THREE from 'three';
import { CLIPS } from '../animation/clips.js';

const nth = (G, arch, i = 0) => G.citizens.filter((c) => c.arch === arch && c.dna.id !== 'brann' && c.dna.id !== 'casimir')[i];
const first = (c) => c.name.split(' ')[0];

const MEMORIES = [
  'Hot brass. And a hand on my shoulder, steadying me while the key turned.',
  'A window. Rain on it. I didn’t know what rain was, and I wasn’t afraid of it.',
  'Somebody singing the hour. Not a bell. A person, singing the hour.',
  'My own feet, very far away. I thought they belonged to someone else.',
  'The smell of oil and oranges. I’ve never seen an orange since.',
  'The Heartwell, from underneath. Much brighter then. It made my eyes whirr.',
  'A dog. Real, I think. It licked my porcelain and was disappointed.',
  'Being told my name, and deciding to keep it.',
  'A cold workshop and a warm voice. That’s all. It’s enough.',
  'Laughing. I don’t know at what. I was laughing before I knew anything.',
];
const DEBT = [
  'Forgiven? They said that? …I’ve been dreading the stalls for a year. Thank you. Thank them.',
  'All of it? I don’t know what to say. Tell them I’ll bring them something. Anything.',
  'Ha! The old miser has a heart after all. Don’t tell her I said miser.',
];

export const CHAINS = [
  {
    id: 'list', title: 'The list', owner: (G) => G.citizens.find((c) => c.dna.id === 'casimir'), day: 15, trust: 3,
    keepsake: 'Casimir’s plain signet ring, “so you remember who was decent”',
    ending: 'Casimir gave away his place on the list, and never said so.',
    steps: [
      { type: 'talk', who: 'owner', accept: true, label: 'You look troubled, my lord', line: 'Troubled? The council keeps a list of who is wound first, at the very end. My name is near the top. I want it given to someone else. Take this token to the drifter in the corner. Don’t tell them it’s from me.', journal: 'Give Casimir’s council token to the drifter, quietly.' },
      { type: 'talk', who: (G) => nth(G, 'outcast'), label: 'Someone wanted you to have this', line: 'A council token? This is a place on the list. Who… no. Don’t tell me. I don’t want to have to thank anyone.', journal: 'Give Casimir’s council token to the drifter, quietly.' },
      { type: 'talk', who: 'owner', label: 'It’s done', line: 'Good. Now forget it. I already have. …Here, take this. It’s the only ring I own that doesn’t have a crest on it.', journal: 'Tell Casimir it’s done.' },
    ],
  },
  {
    id: 'memories', title: 'First memories', owner: (G) => nth(G, 'scholar'), day: 6, trust: 3,
    keepsake: 'a copy of the Book of First Memories, with your name in the margin',
    ending: 'The Book of First Memories was finished, and left open on the lectern.',
    steps: [
      { type: 'talk', who: 'owner', accept: true, label: 'How is the book coming?', line: 'Slowly. I’m collecting first memories, and people tell a stranger nothing. They’d tell you. Four of them, from four different people? People who know you.', journal: 'Ask four people you know about their first memory.' },
      { type: 'collect', n: 4, label: 'What’s your first memory?', who: (G, c, owner) => c !== owner && c.trust >= 2, line: (c) => MEMORIES[(c.dna.seed || 0) % MEMORIES.length], journal: (s) => `Ask people you know about their first memory (${s.got.length} of 4).` },
      { type: 'talk', who: 'owner', label: 'I have your memories', line: 'Read them to me. …They’re all different. And every one of them smells of hot brass. Thank you. Your name goes in the margin, where the best readers write.', journal: 'Bring the memories back to the scholar.' },
    ],
  },
  {
    id: 'dance', title: 'One last dance', owner: (G) => nth(G, 'elder'), day: 18, trust: 4,
    keepsake: 'a pressed lamp-moth, from the night you danced',
    ending: 'An elder danced under a lamp one last time, with the courier.',
    steps: [
      { type: 'talk', who: 'owner', accept: true, label: 'You keep looking at the lamps', line: 'My husband danced with me under the lamps. He was terrible at it. Would you? Tonight, by the lamp nearest The Slack Spring, after the evening bell. I’ll be there.', journal: 'Meet the elder by the lamp nearest The Slack Spring, between 19:00 and 23:00.' },
      { type: 'meet', at: (G) => lampNear(G, G.world.gatherings.find((g) => g.id === 'tavern').center), hours: [19, 23], label: 'Dance', action: 'dance', line: 'There. You’re terrible at it too. Thank you, courier. Thank you.', journal: 'Meet the elder by the lamp nearest The Slack Spring, between 19:00 and 23:00.' },
    ],
  },
  {
    id: 'edge', title: 'Past the edge', owner: (G) => nth(G, 'youth'), day: 10, trust: 3,
    keepsake: 'a smooth stone from the edge of the district',
    ending: 'A youth saw where the streets run out, because you walked them there.',
    steps: [
      { type: 'talk', who: 'owner', accept: true, label: 'You look restless', line: 'Take me to the end of a street. Any street. I’ve never been allowed past the last lamp. With you I’d be on business. Courier business.', journal: 'Walk the youth to the far end of any street. They’ll follow you.' },
      { type: 'follow', test: (p) => p.length() > 40, line: 'It just… keeps going. Into the fog. I thought there’d be a wall. Thank you. I’ll find my own way back. I want to walk it slowly.', journal: 'Walk the youth to the far end of any street. They’ll follow you.' },
    ],
  },
  {
    id: 'bell', title: 'The bell pull', owner: (G) => G.citizens.find((c) => c.scheduleName === 'soldier'), day: 28, trust: 3,
    keepsake: 'a length of old bell rope, frayed at one end',
    ending: 'At the very end the bell rang, because you both knew the pull.',
    steps: [
      { type: 'talk', who: 'owner', accept: true, label: 'Who rings the bell?', line: 'I do. Dawn and dusk. When the end comes, someone should ring it, and it might not be me. Come to the Watch House after six tonight and I’ll show you the pull.', journal: 'Meet the watchman at the Watch House between 18:00 and 21:30.' },
      { type: 'meet', at: (G) => G.world.buildings.find((b) => b.name === 'Watch House').door.outside.clone(), hours: [18, 21.5], label: 'Learn the bell pull', action: 'bell', line: 'Long pull, let it swing, catch it on the rise. There. You have it. Now there are two of us.', journal: 'Meet the watchman at the Watch House between 18:00 and 21:30.' },
    ],
  },
  {
    id: 'ledger', title: 'A clean ledger', owner: (G) => nth(G, 'merchant'), day: 24, trust: 3,
    keepsake: 'the last page of a ledger, every line crossed out',
    ending: 'A merchant closed the ledger with every debt forgiven.',
    steps: [
      { type: 'talk', who: 'owner', accept: true, label: 'Doing the accounts?', line: 'Crossing them out. Three people owe me, and I want them to hear it’s forgiven before the end. I can’t say it to their faces. Would you?', journal: 'Tell three people their debts to the merchant are forgiven.' },
      { type: 'visit', who: (G, owner) => G.citizens.filter((c) => c.arch !== 'merchant' && c.dna.id !== 'brann').sort((a, b) => ((a.dna.seed * 7) % 13) - ((b.dna.seed * 7) % 13)).slice(0, 3), label: (owner) => `${first(owner)} says your debt is forgiven`, line: (c, i) => DEBT[i % DEBT.length], journal: (s, G, owner, ch) => `Tell ${ch.steps[1].who(G, owner).filter((c) => !s.got.includes(c.dna.id)).map((c) => c.name).join(', ')} their debts are forgiven.` },
      { type: 'talk', who: 'owner', label: 'They know', line: 'Then it’s done. Funny. The book is empty and I feel richer. Here, have the page. Frame it. Or light a fire with it.', journal: 'Tell the merchant it’s done.' },
    ],
  },
  {
    id: 'spanner', title: 'My mother’s spanner', owner: (G) => nth(G, 'worker'), day: 12, trust: 3,
    keepsake: 'a brass drift-pin from the spanner’s handle',
    ending: 'A worker held their mother’s spanner again.',
    steps: [
      { type: 'talk', who: 'owner', accept: true, label: 'You keep checking your tool belt', line: 'My mother’s spanner. I lent it out and it came back… it didn’t come back. Someone said they saw it at the end of the north street, in the gutter. I can’t leave the bench to look.', journal: 'Look for the spanner at the far end of the north street.' },
      { type: 'find', pos: [1.6, -38.5], item: 'a brass spanner', label: 'Pick up the spanner', journal: 'Look for the spanner at the far end of the north street.' },
      { type: 'talk', who: 'owner', label: 'Is this it?', line: 'That’s it. That’s her mark on the handle. Here, take the drift-pin. She’d want you to have a piece of it.', journal: 'Bring the spanner back.' },
    ],
  },
  {
    id: 'lantern', title: 'Lantern House', owner: (G) => nth(G, 'outcast'), day: 16, trust: 4, requires: (G) => G.quest.given.includes('key') || G.quest.have.includes('key'),
    keepsake: 'a chip of blue paint from a chair at Lantern House',
    ending: 'The drifter sat in the blue chair at Lantern House, at last.',
    steps: [
      { type: 'talk', who: 'owner', accept: true, label: 'Do you ever go back?', line: 'To Lantern House? I couldn’t knock. Not after the key. Would you knock for me? Just see who answers.', journal: 'Knock at the door of Lantern House.' },
      { type: 'door', building: 'Lantern House', label: 'Knock at Lantern House', line: 'Nobody answers. A note is tucked into the frame: “For whoever had the key. We kept the blue chair. Come and sit in it.”', journal: 'Knock at the door of Lantern House.' },
      { type: 'talk', who: 'owner', label: 'They kept the blue chair', line: 'The blue chair. My mother’s. They kept it. …I’ll go tonight. Thank you, courier. I don’t say that to people.', journal: 'Tell the drifter what the note said.' },
    ],
  },
];

function lampNear(G, p) {
  let best = null, bd = 1e9;
  for (const l of G.world.lamps) { const d = Math.hypot(l.x - p.x, l.z - p.z); if (d < bd) { bd = d; best = l; } }
  const v = new THREE.Vector3(best.x, 0, best.z), out = p.clone().sub(v).setY(0).normalize().multiplyScalar(1.1);
  return v.add(out);
}

export class Stories {
  constructor(game) {
    this.game = game;
    this.state = {}; // id -> { step, got: [], done, active }
    this.keepsakes = [];
    this.group = new THREE.Group(); game.scene.add(this.group);
    this.sprites = new Map();
  }

  st(ch) { return (this.state[ch.id] ||= { step: 0, got: [], done: false, active: false }); }
  owner(ch) { return ch.owner(this.game); }
  available(ch) {
    const G = this.game, o = this.owner(ch), s = this.st(ch);
    return o && !o.stopped && !s.done && G.day >= ch.day && o.trust >= ch.trust && (!ch.requires || ch.requires(G));
  }
  who(step, ch) { return step.who === 'owner' ? this.owner(ch) : step.who(this.game, this.owner(ch)); }

  options(c, ui) {
    const G = this.game, out = [];
    for (const ch of CHAINS) {
      if (!this.available(ch)) continue;
      const s = this.st(ch), step = ch.steps[s.step], o = this.owner(ch);
      if (!s.active && s.step > 0) continue;
      if (step.type === 'talk' && this.who(step, ch) === c) {
        out.push([step.label, () => {
          if (step.accept && !s.active) {
            ui.say(c, step.line);
            G.dialogChoice([
              ['I will', () => { s.active = true; this._advance(ch, ui, c, 'Yes. Thank you.'); }],
              ['Not now', () => { ui.say(c, 'Another time, perhaps.'); ui.refresh(); }],
            ]);
          } else { ui.say(c, step.line); this._advance(ch, ui, c); }
        }]);
      }
      if (!s.active) continue;
      if (step.type === 'collect' && c !== o && step.who(G, c, o) && !s.got.includes(c.dna.id)) out.push([step.label, () => {
        s.got.push(c.dna.id); ui.say(c, step.line(c)); c.trust++;
        if (s.got.length >= step.n) this._advance(ch, ui, c); else { ui.toast(`${s.got.length} of ${step.n} memories.`); ui.refresh(); }
      }]);
      if (step.type === 'visit') {
        const list = step.who(G, o);
        const i = list.indexOf(c);
        if (i >= 0 && !s.got.includes(c.dna.id)) out.push([step.label(o), () => {
          s.got.push(c.dna.id); ui.say(c, step.line(c, i)); c.trust += 2;
          if (s.got.length >= list.length) this._advance(ch, ui, c); else { ui.toast(`${s.got.length} of ${list.length} told.`); ui.refresh(); }
        }]);
      }
    }
    return out;
  }

  _advance(ch, ui, c, sayNow) {
    const G = this.game, s = this.st(ch);
    if (sayNow) ui?.say(c, sayNow);
    s.step++; s.got = [];
    if (s.step >= ch.steps.length) this._finish(ch);
    else {
      const next = ch.steps[s.step];
      ui?.toast(`${ch.title}: ${typeof next.journal === 'function' ? next.journal(s, G, this.owner(ch), ch) : next.journal}`);
    }
    ui?.refresh();
  }

  _finish(ch) {
    const G = this.game, s = this.st(ch), o = this.owner(ch);
    s.done = true; s.active = false;
    o.trust += 3;
    this.keepsakes.push({ id: ch.id, text: ch.keepsake, who: o.name });
    G.remember(o, { kind: 'story' });
    G.rumble?.(0.2, 0.4, 250);
    setTimeout(() => G.toast(`${ch.title}: done. Keepsake: ${ch.keepsake}.`), 1600);
  }

  /** Interactables: things to find, doors to knock, meetings to join. */
  interactables(offer, score) {
    const G = this.game;
    for (const ch of CHAINS) {
      const s = this.st(ch);
      if (!s.active || s.done) continue;
      const step = ch.steps[s.step], o = this.owner(ch);
      if (step.type === 'find') offer(score(new THREE.Vector3(step.pos[0], 0, step.pos[1]), 1.6) + 0.3, { label: step.label, act: () => { G.sound.click(); G.toast(`Found ${step.item}.`); this._advance(ch, null); G.toast(`${ch.title}: ${ch.steps[s.step].journal}`); } });
      if (step.type === 'door') {
        const b = G.world.buildings.find((q) => q.name === step.building);
        offer(score(b.door.stand, 1.6) + 0.3, { label: step.label, act: () => {
          b.door.want = 0.15; b.door.hold = 1.2; G.sound.click(); G.rumble?.(0.3, 0, 120); setTimeout(() => G.rumble?.(0.3, 0, 120), 350);
          G.player.body.play('openDoor', { fade: 0.2 }); setTimeout(() => G.player.body.play('idle', { fade: 0.4 }), 1800);
          G.openPanel(step.building, 'At the door', step.line);
          this._advance(ch, null); G.toast(`${ch.title}: ${ch.steps[s.step].journal}`);
        } });
      }
      if (step.type === 'meet' && s.meet?.ready) offer(score(s.meet.spot, 2.4) + 0.4, { label: step.label, act: () => this._meetAction(ch, step, o) });
    }
  }

  _meetAction(ch, step, o) {
    const G = this.game, P = G.player, s = this.st(ch);
    s.meet.ready = false; s.meet.acting = true;
    if (step.action === 'dance') {
      const mid = o.pos.clone().lerp(P.pos, 0.5);
      s.meet.dance = { mid, t: 0, ang: Math.atan2(P.pos.x - mid.x, P.pos.z - mid.z) };
      P.state = 'chat'; P.body.play('dance', { fade: 0.4 }); o.body.play('dance', { fade: 0.4 });
      G.danceMusic = { pos: mid, level: 1 };
      G.toast('Down on one, rise on two and three…');
    } else if (step.action === 'bell') {
      P.state = 'chat'; P.body.play('work', { fade: 0.3 });
      G.sound.bell(2); G.rumble?.(0.6, 0.2, 700);
      setTimeout(() => { P.body.play('idle', { fade: 0.4 }); P.state = 'free'; this._endMeet(ch, step, o); }, 3500);
    }
  }
  _endMeet(ch, step, o) {
    const G = this.game, s = this.st(ch);
    o.release(); s.meet = null; G.danceMusic = null;
    G.toast(`${first(o)}: “${step.line}”`);
    G.sound.voice(o.dna.seed, 6, 0.06);
    this._advance(ch, null);
  }

  update(dt, ctx) {
    const G = this.game, P = G.player;
    for (const ch of CHAINS) {
      const s = this.st(ch);
      if (!s.active || s.done) continue;
      const step = ch.steps[s.step], o = this.owner(ch);
      if (o.stopped) continue;
      // follow: the owner walks behind the courier
      if (step.type === 'follow') {
        if (!o.awake) continue;
        o.busy = true;
        const d = o.pos.distanceTo(P.pos);
        s.repath = (s.repath || 0) - dt;
        if (d > 2.2 && (o.state !== 'walk' || s.repath <= 0)) {
          s.repath = 0.8;
          const goal = P.pos.clone().add(o.pos.clone().sub(P.pos).setY(0).normalize().multiplyScalar(1.4));
          if (d > 6) o.runTo(goal, 0.85, () => o.standFacing(P.pos)); else { o._release(); o.path = G.world.path(o.pos.clone(), goal); o.state = 'walk'; o.then = () => o.standFacing(P.pos); if (o.body.anim.base.name !== 'walk') o.body.play('walk', { fade: 0.3 }); o.speed = o.body.anim.strideLength('walk') / o.body.anim.clipDur(CLIPS.walk) * 1.15; }
        }
        if (step.test(P.pos) && d < 4.5) {
          o.release();
          G.toast(`${first(o)}: “${step.line}”`); G.sound.voice(o.dna.seed, 6, 0.06);
          this._advance(ch, null);
        }
      }
      // meet: during the hours the owner waits at the spot
      if (step.type === 'meet') {
        const inHours = ctx.hour >= step.hours[0] && ctx.hour < step.hours[1];
        // an owner already home for the night comes back out for the appointment
        if (inHours && !s.meet && o.state === 'inside' && o.home && !o.busy) { o.busy = true; o.act = { kind: 'wander', key: 'meet' }; o.actKey = 'meet'; o._exitHome(); }
        if (inHours && !s.meet && o.awake && !o.chatWith && !['rundown', 'getup', 'door-in', 'door-out', 'enter', 'exit'].includes(o.state)) {
          const spot = step.at(G); G.world.resolve(spot, 0.3);
          s.meet = { spot, ready: false };
          o.busy = true; o._release(); o.path = G.world.path(o.pos.clone(), spot.clone()); o.state = 'walk';
          o.body.play('walk', { fade: 0.3 });
          o.then = () => { o.standFacing(G.world.heart.pos); if (s.meet) s.meet.ready = true; };
        }
        if (s.meet && !s.meet.acting && !inHours) { o.release(); s.meet = null; }
        const dn = s.meet?.dance;
        if (dn) {
          // turn slowly around each other
          dn.t += dt; dn.ang += dt * 0.55;
          const r = 0.36;
          P.body.pos.set(dn.mid.x + Math.sin(dn.ang) * r, 0, dn.mid.z + Math.cos(dn.ang) * r);
          o.body.pos.set(dn.mid.x - Math.sin(dn.ang) * r, 0, dn.mid.z - Math.cos(dn.ang) * r);
          P.body.yaw = dn.ang + Math.PI; o.body.yaw = dn.ang;
          if (dn.t > 11) { P.body.play('idle', { fade: 0.5 }); P.state = 'free'; this._endMeet(ch, step, o); }
        }
      }
    }
    this._markers();
  }

  /** A small gold star over people with a story step for the courier. */
  _markers() {
    const G = this.game, want = new Map();
    for (const ch of CHAINS) {
      if (!this.available(ch)) continue;
      const s = this.st(ch), step = ch.steps[s.step];
      if (step.type === 'talk' && (s.active || s.step === 0)) { const c = this.who(step, ch); if (c?.awake && !G.courier.markers.has(c.dna.id)) want.set(c.dna.id, c); }
      if (s.meet?.ready) want.set(this.owner(ch).dna.id, this.owner(ch));
    }
    for (const [id, sp] of this.sprites) if (!want.has(id)) { this.group.remove(sp); this.sprites.delete(id); }
    const t = performance.now() / 1000;
    for (const [id, c] of want) {
      let sp = this.sprites.get(id);
      if (!sp) { sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex(), depthTest: false, transparent: true })); sp.renderOrder = 10; this.group.add(sp); this.sprites.set(id, sp); }
      sp.scale.setScalar(0.24);
      sp.position.copy(c.pos).setY(c.body.H * (c.state === 'seated' ? 0.82 : 1.08) + 0.34 + Math.sin(t * 2.2 + id.length) * 0.04);
      sp.material.rotation = Math.sin(t) * 0.2;
    }
  }

  journal() {
    const G = this.game, out = [];
    for (const ch of CHAINS) {
      const s = this.st(ch);
      if (!s.active || s.done) continue;
      const step = ch.steps[s.step];
      out.push(`<b>${ch.title}.</b> ${typeof step.journal === 'function' ? step.journal(s, G, this.owner(ch), ch) : step.journal}`);
    }
    return out;
  }
  carried() {
    const out = [];
    for (const ch of CHAINS) {
      const s = this.st(ch);
      if (!s.active || s.done) continue;
      if (ch.id === 'list' && s.step === 1) out.push('<li><b>a council token</b> for the drifter<small>Casimir’s secret</small></li>');
      if (ch.id === 'spanner' && s.step === 2) out.push(`<li><b>a brass spanner</b> for ${this.owner(ch).name}<small>${ch.title}</small></li>`);
      if (ch.id === 'memories' && s.step >= 1) out.push(`<li><b>${s.step === 2 ? 4 : s.got.length} first memories</b><small>for the Book</small></li>`);
    }
    return out.join('');
  }
  endings() { return CHAINS.filter((ch) => this.st(ch).done).map((ch) => ch.ending); }

  save() { return { state: this.state, keepsakes: this.keepsakes }; }
  load(s) { if (!s) return; this.state = s.state || {}; for (const k in this.state) { this.state[k].meet = null; } this.keepsakes = s.keepsakes || []; }
  reset() { this.state = {}; this.keepsakes = []; }
}

let _star;
function starTex() {
  if (_star) return _star;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'); g.translate(32, 32);
  g.shadowColor = '#000a'; g.shadowBlur = 6;
  g.fillStyle = '#ffd86a'; g.strokeStyle = '#6a4a12'; g.lineWidth = 2.5;
  g.beginPath();
  for (let i = 0; i < 10; i++) { const r = i % 2 ? 9 : 22, a = (i / 10) * Math.PI * 2 - Math.PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  g.closePath(); g.fill(); g.stroke();
  _star = new THREE.CanvasTexture(c); _star.colorSpace = THREE.SRGBColorSpace;
  return _star;
}
