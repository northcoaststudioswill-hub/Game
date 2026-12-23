// Chatter: residents who meet stop to talk to each other. Little emoji bubbles bob over whoever is speaking, and a
// player standing close by overhears a line of town gossip – about the weather, the hour, the valley's mystery, and
// the newcomers at Brightwater.
import * as THREE from 'three';
import { dist, dampAngle } from '../core/util.js';
import { firstName } from '../core/names.js';
import { ANIMALS } from '../data/more.js';
import { seated, settled } from './npcs.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const TEX = new Map();
function bubbleTex(emoji) {
  if (TEX.has(emoji)) return TEX.get(emoji);
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#FAF6EE'; x.strokeStyle = '#344B68'; x.lineWidth = 6;
  x.beginPath(); x.roundRect ? x.roundRect(10, 10, 108, 84, 30) : x.rect(10, 10, 108, 84); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(48, 91); x.lineTo(60, 118); x.lineTo(74, 91); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#FAF6EE'; x.fillRect(50, 86, 22, 8);
  x.font = '52px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#344B68';
  x.fillText(emoji, 64, 54);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; TEX.set(emoji, t); return t;
}

/** Topics: [emoji list, line(game, a, b) → text]. Lines can lean on what's happening in the game. */
function topics(g) {
  const st = g.state, h = st.hour, wx = g.weather ? g.weather.now : {}, ps = g.players.filter(Boolean), you = ps.length ? ps[Math.floor(Math.random() * ps.length)].name : 'the newcomer';
  const T = [
    [['🍞', '☕'], () => pick(['Bettina\'s buns are out – I could smell them from the hall.', 'The café ran out of honey cake again.', 'One more cup and I\'ll be fit for anything.'])],
    [['🐟', '🎣'], () => pick(['Rosalind swears she saw a Moonscale off the pier.', 'Fish are biting out past the lighthouse.', 'Nothing bites at noon. Everyone knows that.'])],
    [['🏡', '🔧'], () => pick([`Have you seen what ${you} has done with Brightwater?`, `${you} fixed up Marguerite's workshop. She'd be proud.`, `I hear ${you} keeps the lights on late up at Brightwater.`])],
    [['🦌', '🐢', '🦋'], () => pick(['A herd of Glasshorns came right down to the road.', 'The Mossbacks are napping in the meadow again.', 'Driftwings were singing over the cliffs at dawn.'])],
    [['😂', '🎵'], () => pick(['…and then the goat ate the whole map!', 'Ha! You didn\'t.', 'Hum it again – how does the rest go?'])],
  ];
  // fine-weather talk only when it is fine, and daytime (nobody says 'lovely day' in a downpour or at midnight)
  if (!(wx.rain > 0.3) && h >= 7 && h < 19) T.push([['🌤️', '☀️'], () => pick(['Lovely day for it.', h < 12 ? 'Not a cloud over the ridge this morning.' : 'Not a cloud over the ridge all day.', 'Warm enough for the pier, I reckon.'])]);
  if (wx.rain > 0.3) T.push([['🌧️', '☂️'], () => pick(['Proper soaker, this.', 'The Mossbacks love it, at least.', 'My roses needed this.'])]);
  if (g.npcPets) { const L = g.npcPets.list.filter((q) => q.view.root.visible), q = L.length ? pick(L) : null; if (q) T.push([['🐾', '😂', '🐕'], () => pick(ANIMALS.pet).replace(/\{pet\}/g, q.name).replace(/\{owner\}/g, firstName(q.owner))]); T.push([['🌿', '🦌', '💧'], () => pick(ANIMALS.wild)]); }
  if (h < 10) T.push([['🌅', '🥱'], () => pick(['Too early to be this awake.', 'Morning! Off to the market?'])]);
  if (h >= 14 && h < 20 && g.evenings && g.evenings.tonight() && !(wx.rain > 0.3)) T.push([['🔥', '🌙'], () => pick(['Bonfire on the beach tonight, I heard.', 'Coming down to the beach after supper?', 'Someone said there\'s a fire on the sand tonight.'])]);
  if (h > 18) T.push([['🌙', '🏮'], () => pick(['Lanterns are lit at the inn.', 'Mind the fireflies on the way home.', 'Late one tonight.'])]);
  if (st.story < 5) T.push([['❓', '🗝️'], () => pick(['They say there\'s a sealed gate up past the ruins.', 'Old Marguerite always said the valley was humming.', 'Something under those hills, mark my words.'])]);
  else T.push([['✨', '💡'], () => pick(['The forge woke up and the whole valley feels brighter.', 'Did you see the fountain glow last night?', 'Since the Heart Lens, my lamps don\'t even flicker.'])]);
  if (st.flags && st.flags.aerie) T.push([['🪁', '🏝️'], () => pick(['An island in the sky! In our valley!', 'My nephew says there\'s an old Driftwing up on the Aerie.'])]);
  return T;
}

export class Chatter {
  constructor(game) {
    this.g = game; this.t = 0; this.chats = []; this.scanT = 2; this.overT = 4;
    this.mat = new Map();
  }
  sprite(emoji) {
    let m = this.mat.get(emoji); if (!m) { m = new THREE.SpriteMaterial({ map: bubbleTex(emoji), depthWrite: false, transparent: true }); this.mat.set(emoji, m); }
    const s = new THREE.Sprite(m); s.scale.set(0.62, 0.62, 1); s.renderOrder = 5; return s;
  }
  free(n) {
    if (!(n.visible && !n.talkingTo && !n.chatWith && !(n.waitT > 0) && (n.chatCool || 0) <= 0 && n.activity !== 'work' && n.activity !== 'sleep')) return false;
    if (this.g.gatherings && !(n.job && n.job.phase === 'do') && this.g.gatherings.busy(n)) return false; // on their way to a stall or a stage: no stopping to natter
    // indoors: regulars sitting at the same table talk among themselves while you're in there with them
    if (n.loc !== 'world') return seated(n) && n.inside === n.loc && this.g.players.some((p) => p && p.loc === n.loc);
    // in the rain nobody stops in the open for a natter; neighbours waiting under the same awning do
    return !this.wet() || this.dry(n);
  }
  /** Under an awning, out of the rain. */
  dry(n) { return !!n.poi && n.poi.phase === 'do' && n.poi.s.kind === 'shelter'; }
  wet() { const w = this.g.weather; return !!(w && w.now && w.now.rain > 0.35); }
  /** Can these two talk from where they are? Someone settled on a bench or under an awning doesn't get up for it,
   *  so if both are settled they have to be within easy talking distance already. */
  reach(a, b) { if (a.loc !== b.loc) return false; const d = dist(a.pos.x, a.pos.z, b.pos.x, b.pos.z); return settled(a) && settled(b) ? d < 2.4 : d < 4.5; }
  start(a, b) {
    const bad = this.g.bonds && this.g.bonds.rivals(a.id, b.id), T = bad ? [[['😤', '🙄', '💢'], () => pick(['I am not discussing this again.', 'You would say that.', 'Some of us have work to do.', 'Hmph.'])]] : topics(this.g);
    // sometimes they talk about you: what they heard you did lately, or what's put them in a good (or bad) mood
    const news = !bad && this.g.lives && Math.random() < 0.55 ? this.g.lives.gossip(a) || this.g.lives.gossip(b) || this.g.lives.news(a) : null, tale = !bad && this.g.moods && this.g.moods.tale(a, b), topic = tale || news || pick(T);
    const c = { rivals: !!bad, a, b, t: 0, dur: ((bad ? 4 : 8) + Math.random() * 6) * (this.wet() ? 0.7 : 1), speaker: topic.speaker ? (topic.speaker === a ? b : a) : Math.random() < 0.5 ? a : b, turn: 0, topic, emoji: pick(topic[0]), heard: false, bub: this.sprite(pick(topic[0])) };
    a.chatWith = b; b.chatWith = a; this.g.scene.add(c.bub); this.chats.push(c);
  }
  end(c) {
    if (this.g.squabbles && !c.rivals && c.t > 4) setTimeout(() => this.g.squabbles.parted(c.a, c.b), 900);
    if (this.g.bonds && c.t > 4) this.g.bonds.nudge(c.a.id, c.b.id, this.g.bonds.rivals(c.a.id, c.b.id) ? -1 : 1.2);
    if (this.g.lives) this.g.lives.chatted(c.a, c.b, c.t);
    for (const n of [c.a, c.b]) { n.chatWith = null; n.chatCool = 35 + Math.random() * 50; n.chatTalk = false; }
    // a proper goodbye: friends wave each other off, rivals turn away with a shrug. If a player pulled one of them
    // aside, the other waits a moment and watches, then gets on with their day.
    const pulled = c.a.talkingTo ? c.a : c.b.talkingTo ? c.b : null;
    if (pulled) { const o = pulled === c.a ? c.b : c.a; if (o.visible) { o.waitT = 2 + Math.random() * 1.5; o.glanceAt = pulled.talkingTo; if (!o.anim.action) o.anim.play('nod', 0.9); } }
    else if (c.t > 4) for (const n of [c.a, c.b]) if (n.visible && !n.anim.action && !n.umb) { n.anim.play(c.rivals ? 'shrug' : Math.random() < 0.6 ? 'wave' : 'nod', 1); if (!c.rivals) { n.ch.face.expression = 'happy'; n.exprT = 1; } }
    if (c.bub.parent) c.bub.parent.remove(c.bub); this.chats.splice(this.chats.indexOf(c), 1);
  }
  update(dt) {
    const g = this.g; this.t += dt; this.overT -= dt;
    for (const n of g.npcs.list) if (n.chatCool > 0) n.chatCool -= dt;
    // look for two residents near each other with nothing better to do (only where a player might see)
    this.scanT -= dt;
    if (this.scanT <= 0 && this.chats.length < 4) {
      this.scanT = 1.5;
      const cand = g.npcs.list.filter((n) => this.free(n) && n.lod === 0);
      outer: for (let i = 0; i < cand.length; i++) for (let j = i + 1; j < cand.length; j++) {
        const a = cand[i], b = cand[j];
        if (this.reach(a, b) && Math.random() < (g.bonds ? Math.min(0.9, Math.max(0.06, (g.bonds.get(a.id, b.id) + 45) / 110)) : 0.5)) { this.start(a, b); break outer; }
      }
    }
    for (const c of this.chats.slice()) {
      const { a, b } = c; c.t += dt;
      if (c.t > c.dur || a.talkingTo || b.talkingTo || !a.visible || !b.visible || a.loc !== b.loc || (a.loc !== 'world' && !(seated(a) && seated(b))) || dist(a.pos.x, a.pos.z, b.pos.x, b.pos.z) > 7 || (a.loc === 'world' && this.wet() && !(this.dry(a) && this.dry(b)))) { this.end(c); continue; }
      if (g.squabbles && !c.rivals) g.squabbles.greet(c, dt); // old friends: a hug first
      // face each other; take turns talking
      if (!seated(a)) a.yaw = dampAngle(a.yaw, Math.atan2(b.pos.x - a.pos.x, b.pos.z - a.pos.z), 5, dt);
      if (!seated(b)) b.yaw = dampAngle(b.yaw, Math.atan2(a.pos.x - b.pos.x, a.pos.z - b.pos.z), 5, dt);
      c.turn -= dt;
      if (c.turn <= 0) {
        c.turn = 1.6 + Math.random() * 1.6; c.speaker = c.speaker === a ? b : a; const bad = c.rivals;
        c.bub.material = this.sprite(pick(c.topic[0])).material;
        c.turns = (c.turns || 0) + 1; if (c.topic.gasp && c.turns === 2 && g.moods) g.moods.say(c.speaker, c.topic.gasp, 2.4); if (c.topic.done) { c.topic.done(); c.topic.done = null; }
        // the talker talks with their hands; the listener nods along, laughs, or looks surprised at the juicy bits
        const o = c.speaker === a ? b : a;
        if (Math.random() < 0.45 && !c.speaker.umb) c.speaker.anim.play(pick(bad ? ['hips', 'shrug', 'gesture'] : ['gesture', 'gesture', 'shrug', 'think', 'hips']), 1.2);
        const r = Math.random();
        if (r < 0.3) o.anim.play('nod', 0.9);
        else if (r < 0.5) { o.ch.face.expression = c.topic.gossip ? 'surprised' : 'laugh'; o.exprT = 1.2; }
      }
      a.chatTalk = c.speaker === a; b.chatTalk = c.speaker === b;
      const s = c.speaker; c.bub.position.set(s.pos.x, s.pos.y + (seated(s) ? 1.95 : 2.35) + Math.sin(this.t * 3) * 0.05, s.pos.z);
      c.bub.visible = s.ch.root.visible && c.t > 0.4;
      // overhearing: a player standing close catches one line (not too often)
      if (!c.heard && c.t > 1.2 && this.overT <= 0) {
        // both of you standing there hear the same line (one line, so you can talk about it)
        const P = g.players.filter((q) => q && q.loc === s.loc && !q.dialog && !q.menuOpen && !q.photo && dist(q.pos.x, q.pos.z, s.pos.x, s.pos.z) < 6);
        if (P.length) { c.heard = true; const cap = g.state.settings.captions; this.overT = cap ? 6 : 22; const line = `${firstName(s.def)}: “${c.topic[1]()}”`; for (const p of P) { if (cap) g.caption(p, `💬 ${line}`); else g.toast(p, line); if (g.moods) g.moods.overheard(p, c.topic); } }
      }
    }
  }
}
