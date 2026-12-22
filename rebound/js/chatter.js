// CHATTER: the street talks. Small speech bubbles over people's heads: passers-by say hello, comment on where the story
// has got to, chat to each other in pairs, shout when Kip nearly runs them down, and react to a big line or a bad fall.
// The named characters call out too, when Kip goes by without stopping. Never during a scene, a conversation, the
// opening or a timed run; at most two bubbles at once; nobody repeats themselves until the rest has been said.
import THREE from './three.js';
import { REP_LINES } from './rep.js';

const V3 = () => new THREE.Vector3();
// ------------------------------------------------------------------ what the street says, by where the story is
const STORY = {
  start: ['Clanks out by the junkyard again. Go round.', 'Somebody swiped Moe\'s doorbell. Who DOES that?', 'Lights flickered twice last night. Twice!', 'Is that... a face? On that ball?', 'My bus is late. My bus is always late.', 'New kid. Does that ball have a leash?'],
  moe: ['Heard the doorbell all the way down Gutter Street!', 'That\'s the kid who flattened the Bulwark!', 'They\'re stripping parts off the tower now. In daylight!', 'Lights went out in the Galleria. Nobody\'s been in since.', 'My toaster\'s gone. My TOASTER. Clanks, I bet.', 'Nice wheels, kid. Nice... ball?'],
  dark: ['Streetlamps keep dying. Something\'s eating the lights.', 'You hear footsteps? Big ones?', 'Don\'t stay out late. Lamps don\'t.', 'Carry a torch. Carry two.', 'That ball of yours glows. Handy, these days.'],
  after: ['The lights are back on! The LIGHTS!', 'You\'re Kip. You\'re THE Kip.', 'I can read on my own balcony again. Cheers, kid.', 'My granny wants to shake that ball\'s hand. It hasn\'t got one, I told her.', 'Saw that thing fall from my window. Best night of my life.', 'You got the lights back. Coffee\'s on me. Next time. I\'m broke.'],
  gold: ['They\'ve painted my bench GOLD. It\'s sticky.', '"No skating." "No sitting." No nothing!', 'It\'s very shiny. I hate it.', 'A robot asked me for my ticket. To the PAVEMENT.', 'Gold\'s coming off in the canal. Pass it on.', 'Who signed for this? I didn\'t sign for this.'],
  lost: ['Hey... where\'s your ball?', 'You all right, kid? You look half of something.', 'That white car took off north. Fast.', 'They took her? Oh, that\'s not right.', 'Whole street\'s behind you. Just say when.', 'Chin up. Balls come back. It\'s what they do.'],
  end: ['There they are. Kip AND Moxie.', 'Bench is wood again. Splinters and all. Lovely.', 'You two want anything, you ask. Anything under a fiver.', 'Skating\'s allowed. I checked. I made a sign.', 'My kid wants a ball now. A talking one. Thanks for that.', 'Best view in the city, and it\'s just... the city.'],
};
const HERE = {
  plaza: ['Best noodles are on the corner. Second best are also on the corner.', 'Watch the fountain. There\'s a robot in it.', 'I come here for the quiet. It\'s never quiet.', 'Two bolts for a tomato? Is it a GOOD tomato?', 'Nana Rivet knitted this. She knitted all of this.'],
  street: ['Mind the puddles. That one\'s deep.', 'Next bus: "soon". It\'s said "soon" since Tuesday.', 'Same van. Round and round. What\'s IN it?', 'You skate on the ROAD?', 'I walk this street every day. Someone has to.'],
  diner: ['Get the pie. Do not ask what kind.', 'Open all night, closed all minds.', 'Ladle threw a pancake at me. I caught it. Regular now.', 'Smell that? That\'s breakfast. It\'s always breakfast.'],
  yard: ['Mind the platform. No trains, but still.', 'That signal\'s been red for nine years.', 'I count boxcars. Still eleven.'],
  pier: ['Sand in my shoes. Sand in my SANDWICH.', 'Tide\'s out. Or in. One of those.', 'That pelican stared at me for an hour.', 'You smell that? Salt. And chips. Mostly chips.', 'Go off the end of the pier! Kidding. Unless...'],
  dam: ['It\'s a dry heat. It\'s all dry. There\'s no water.', 'Pool\'s empty. Brochure said "pool". It IS a pool.', 'You drove? You SKATED? Through that tunnel?', 'Biggest dam in the state. Smallest lake.'],
  hill: ['Forty steps to my door. Every day. Forty.', 'Don\'t bomb that hill. ...You\'re going to bomb that hill.', 'Hear the bell? Nobody rings it. It just goes.', 'Grapes are nearly ready. They\'ve been nearly ready a while.'],
  mall: ['Is that... MUSIC? In HERE?', 'I had my first job in this place. I had my ONLY job in this place.', 'The escalator! Going UP! Look at it GO!', 'Nine years. Same carpet smell. There isn\'t even a carpet.', 'Did you do this? Somebody said a kid did this.', 'I only came in for a pretzel. That was two hours ago.', 'Sixty shops, there used to be. Seven\'s a start.'],
  works: ['Nine years. My locker still had my sandwich in it.', 'I missed the noise. My ears didn\'t.', 'He painted the canteen GOLD. The CANTEEN.', 'Mind the slag, love. It bites.', 'Clanky waved at me. I waved back. I\'m not crying.', 'We used to do harmonies. On the hot side.', 'It\'s warm in here! I\'d forgotten warm.', 'Sal timed my tea break. To the SECOND.'],
  flats: ['Nobody comes out here. That\'s why I come out here.', 'They were going to build a road. They built a bit of one.', 'You can hear yourself think. I don\'t recommend it.', 'That car park\'s never been full. It\'s beautiful.', 'Good wind today. Kite wind.'],
  station: ['Is this the platform for... anywhere?', 'I\'ve got a ticket. It\'s older than you.', 'Ozzie says any day now. He\'s said that for years.', 'Wait here long enough and it\'s a hobby.'],
};
const KIDS = ['CAN I HOLD THE BALL', 'Do a flip! Do TWO flips!', 'My mum says you\'re a menace. Can I be a menace?', 'I\'m gonna skate too. When I\'m seven.', 'Does she bite? Does she bounce? Does she bite?', 'I named my shoe Moxie.'];
const DOING = {
  serve: ['Fresh today! Fresher than yesterday!', 'Bolts, bits, bananas! Don\'t mix them up!', 'You break it, you bought it. You buy it, you break it, whatever.'], cook: ['Hot bolts! They\'re peanuts. We just call them that.', 'Careful, hot. That\'s the name AND the warning.'],
  busk: ['This next one\'s about a bus.', 'I take requests. I don\'t know any of them, but I take them.', '...and the rails were made of raaaain...'], fish: ['Shh. I\'ve nearly got one. I\'ve nearly had one all year.', 'Caught a boot once. Good boot.'], lie: ['Mmph. Five more minutes.', 'Am I burning? Be honest.'],
  sweep: ['Just swept that. JUST swept that.', 'Wheels off the clean bit, please.'], squeegee: ['Missed a bit. It\'s always up there, the bit.'], water: ['Drink up, you lot.', 'I sing to them. Don\'t tell anyone.'], clip: ['Not on my list. Are you on my list?', 'Form says "no wheels". Form\'s from before wheels were good.'],
  film: ['Do that again! I had my thumb on the lens.', 'This is going on my wall. My actual wall.'], read: ['Says here the news is bad. Says here every day.', 'Horoscope says "beware of round things". Huh.'], surfer: ['Waves are rubbish. Beautiful, though.'], dig: ['It\'s a castle. No, a skatepark. No, a castle WITH a skatepark.'],
  wait: ['What time d\'you make it?', 'I\'ll give it five more minutes. I said that an hour ago.'], sleep: ['Zzz... mind the gap... zzz'], thumb: ['You going my way? Is that ball a two-seater?'], dance: ['I can\'t stop! Send help! No, don\'t!'],
};
// overheard: a line and the answer to it
const PAIRS = [
  ['So I said, that\'s not a bin, that\'s my HAT.', 'It did look like a bin.'], ['Did you hear about the tower?', 'Which bit fell off this time?'], ['I\'m thinking of taking up skating.', 'You fell off a kerb this morning.'], ['The rent\'s gone up again.', 'The lift hasn\'t, though.'],
  ['You ever wonder where the robots sleep?', 'I didn\'t. Now I do.'], ['She put WHAT in the soup?', 'A whole lemon. Whole!'], ['He kickflipped my shopping.', 'Did he land it?'], ['Nine years since a train.', 'I still wave at the tracks.'], ['There\'s a frog fishing in the canal.', 'There\'s no water in the canal.'],
  ['I got us tickets to the drive-in.', 'We don\'t have a car.'], ['That pigeon owes me a sandwich.', 'Let it go. It\'s been a year.'], ['Is it me or is that ball smiling?', 'It\'s you. No. No, it\'s smiling.'],
];
const REACT = {
  dodge: ['Oi!', 'WHOA!', 'Watch it!', 'My foot!', 'Pavement! PAVEMENT!', 'I\'m WALKING here!', 'Yikes!', 'So close!'],
  cheer: ['YEAH!', 'Did you SEE that?!', 'Again! AGAIN!', 'Go on, kid!', 'How?! HOW?!', 'That\'s going on the wall!', 'I believe in you! I don\'t know you!'],
  ouch: ['Ooooof.', 'That\'s going to bruise.', 'He\'s fine! ...He\'s fine?', 'I felt that.', 'Walk it off!', 'Ground: one. Kid: nil.', 'Tell people it was on purpose!'],
};
// the named characters, to Kip, as he goes past
const NAMED = {
  moe: ['Two thousand, one hundred and nine! And counting!', 'Ding dong, kid!', 'You hear a doorbell, you tell me FIRST.'],
  local_nana: ['Shoelaces, dear.', 'I\'m knitting her a hat. Balls get cold.', 'Eat something! Both of you!', 'I heard that landing from here.'],
  local_puddle: ['Any day now. I can feel a nibble.', 'Shh! You\'ll scare the fish! ...There\'s no fish. Hello!', 'Rain\'s coming. I\'ve got a bucket ready.'],
  local_glint: ['Psst. Want to buy a bolt? It\'s your bolt.', 'Ooh, shiny. I mean: hello.', 'I didn\'t take it. What is it? I didn\'t take it.'],
  local_shelly: ['Lap... four thousand... and two.', 'Don\'t... slow down... on MY account.', 'Personal best! ...Pending!'],
  local_pinch: ['Sideways, kid! It\'s the only way to travel!', 'That container\'s not going to move itself!', 'You scratched my dock! Do it again, but prettier!'],
  local_chip: ['Hard hat area! Hard head counts, I suppose.', 'Tower\'s nearly done. Been nearly done for years.', 'Nobody\'s paid me! Still building!'],
  ladle: ['ORDER UP! It\'s not yours! KEEP MOVING!', 'You! You look like someone who can carry soup!', 'Eat here or skate here, not BOTH!'],
  cal: ['Bump bump BUMP! The ditch is ALIVE!', 'This one goes out to the kid with the ball!', 'You\'re listening to Canal FM! There\'s only me!'],
  dot: ['Try the funbox to the deck! It goes!', 'I did it! Did you see? Nobody saw. I did it though!', 'Kip! Kip! What\'s a crooked grind? Never mind, got it!'],
  vex: ['Caw. A new gap. I can smell it.', 'You walked under one just now. Look up.', 'Thirty-one. Thirty-two. ...You made me lose count.'],
  penny: ['No running! ...Skating\'s fine.', 'Beep. All clear. Beep.', 'I had a dream about escalators.'],
  gully: ['MINE! ...Sorry. Habit.', 'Clear the loading zone! Or don\'t!', 'SQUAWK! That\'s hello!'],
  bramble: ['Maaa-hey. The edge is calling.', 'Look at that coping. Look at it.', 'Fell off this once. Once an hour.'],
  gus: ['Glump. Tide\'s good for skating.', 'I\'ve got a crab in here. We\'re friends.', 'Sea wall\'s dry. Go now.'],
  shelly: ['Oh, are you leaving? I\'d only just seen you.', 'Take the long way, dear.', 'I was young once. It took ages.'],
  bea: ['HILL\'S THAT WAY!', 'Hmmm. No brakes. Good.', 'I can still hear the wind. It\'s in my ears. It lives there.'],
  rivet: ['Mind the gap! It\'s nine years wide!', 'All aboard! ...Force of habit.', 'The 4:15 is running slightly late.'],
  fig: ['Ramps. Pff.', 'Flat ground never lied to anyone.', 'Nollie. Nollie. Nollie. Peace.'],
  marquee: ['Step RIGHT up! No, further right!', 'Three heats! One crown! Zero refunds!', 'My, what a round friend you have!'],
  flicker: ['It\'s so bright in here. I love it. I can\'t see.', 'Bzzt! Sorry. Static.'],
  grout: ['Still wet! Don\'t you DARE!', 'City didn\'t build it. City can\'t have it.', 'More cement! Always more cement!'],
};

export class Chatter {
  constructor(game) {
    this.g = game; this.idle = 3; this.said = new Map(); this.live = []; this.log = []; this.namedCD = {}; this.queue = [];
    const box = document.createElement('div'); box.id = 'chatter'; const hud = document.getElementById('hud'); if (hud) hud.prepend(box); else document.body.appendChild(box); // first in the HUD: every card sits over it
    this.pool = [0, 1].map(() => { const el = document.createElement('div'); el.className = 'bub'; box.appendChild(el); return { el, t: 0, who: null, at: V3() }; });
    this._v = V3(); this._d = V3(); this.top = 40; this.cardR = this.cardT = this.cardB = 0;
  }
  // where the story is, as the street sees it
  get chapter() {
    const s = this.g.missions.s, a = this.g.act3?.s.step; if (a === 'done') return 'end'; if (this.g.moxie.away) return 'lost'; if (a) return a === 'gilded' || a === 'crown' ? 'gold' : 'lost';
    if (s.act >= 3 || this.g.boss?.s?.beaten) return 'after'; if (s.tower === 'done') return 'dark'; return s.moe === 'done' ? 'moe' : 'start';
  }
  get quiet() { const g = this.g; return !!(g.state !== 'play' || g.dlg || g.cine?.on || g.talking || g.opening?.hush || g.firstday?.on || g.playground?.building || g.credits?.on || g.hoops?.on); }
  get racing() { const g = this.g; return !!(g.sessions?.active || g.missions.challenge || g.runs?.active || g.crown?.active || g.skate?.active || g.deliveries?.active || g.act3?.chase || g.photos?.active); }
  // the next line of a list that hasn't been used lately
  pick(key, list) { let u = this.said.get(key); if (!u || u.length >= list.length) this.said.set(key, u = u?.length ? [u[u.length - 1]] : []); let i, n = 0; do i = Math.floor(Math.random() * list.length); while (u.includes(i) && n++ < 40 && list.length > 1); u.push(i); return list[i]; }

  // put a bubble over someone: who has {p or x,y,z} and a head height
  say(who, text, sec = 0, pitch = 1) {
    const b = this.pool.find((q) => q.t <= 0) || (this.pool[0].t < this.pool[1].t ? this.pool[0] : this.pool[1]); if (b.who && b.who !== who) b.who.say = 0; const other = this.pool.find((q) => q !== b && q.who === who); if (other) this.drop(other);
    b.who = who; b.t = sec || 1.5 + text.split(' ').length * 0.27; b.age = 0; b.el.textContent = text; b.el.className = 'bub' + (text.length < 14 ? ' loud' : ''); who.say = Math.min(b.t, 0.4 + text.length * 0.05); this.log.push(text); if (this.log.length > 60) this.log.shift();
    this.g.audio.babble?.(text.length, Math.min(4, Math.ceil(text.length / 12)), pitch); return b;
  }
  drop(b) { b.t = 0; b.who = null; b.el.classList.remove('on'); }
  headOf(w, out) { if (w.m || w.g) { const p = w.g?.position || w.p, bub = { shelly: 1.6, bea: 2.75, gus: 2.5, local_puddle: 2.0, local_shelly: 2.25, local_pinch: 2.0, marquee: 2.9, moe: 2.4 }[w.id] || 2.45; return out.set(p.x, p.y + bub, p.z); } return out.set(w.x + w.ox, w.hy || w.y + 1.9, w.z + w.oz); }
  pitchOf(w) { return w.m || w.g ? 1 : w.kid ? 1.75 : 0.85 + (1.1 - w.h) * 2.2; }

  dodge(p) { if (this.quiet || (this.dodgeCD || 0) > 0) return; this.dodgeCD = 1.4; this.say(p, this.pick('dodge', REACT.dodge), 1.3, this.pitchOf(p)); }
  crowd(kind) { if (this.quiet || (this.crowdCD || 0) > 0) return; const p = this.g.townsfolk.nearest(this.g.player.pos, 14, (q) => q.act !== 'sleep'); if (!p) return; this.crowdCD = 5; this.say(p, this.pick(kind, REACT[kind]), 1.9, this.pitchOf(p)); }

  lineFor(p) {
    if (p.kid && Math.random() < 0.7) return this.pick('kids', KIDS); const r = Math.random(), do_ = DOING[p.act]; if (do_ && r < 0.45) return this.pick('do_' + p.act, do_);
    const rk = this.g.rep?.rank || 0; if (rk && Math.random() < 0.2) return this.pick('rep' + rk, REP_LINES[rk]); // they know his name (js/rep.js)
    const ch = this.chapter, far = !['plaza', 'street', 'diner', 'yard'].includes(p.area); if (HERE[p.area] && r < (far ? 0.85 : 0.65)) return this.pick('here_' + p.area, HERE[p.area]); return this.pick('st_' + ch, STORY[ch]);
  }

  update(dt) {
    const g = this.g, P = g.player; this.dodgeCD = (this.dodgeCD || 0) - dt; this.crowdCD = (this.crowdCD || 0) - dt; for (const k in this.namedCD) this.namedCD[k] -= dt;
    if (this.quiet) { for (const b of this.pool) if (b.t > 0) this.drop(b); this.queue.length = 0; this.idle = Math.max(this.idle, 1.5); return; }
    for (const q of this.queue) q.in -= dt; while (this.queue.length && this.queue[0].in <= 0) { const q = this.queue.shift(); if (!q.if || q.if()) this.say(q.who, q.text, 0, this.pitchOf(q.who)); }
    this.idle -= dt; if (this.idle <= 0) { this.idle = 0.5; if (!this.racing && P.state !== 'bail' && P.speedH < 9 && !this.pool.some((b) => b.t > 0) && !this.queue.length && !g.prompts.length && !document.querySelector('#placeCard.on, #actCard.on')) this.start(); }
    for (const b of this.pool) this.place(b, dt);
  }
  // somebody near has something to say
  start() {
    const g = this.g, P = g.player, at = P.pos; let best = null, bd = 6.5;
    const list = [...g.entities.npcs]; if (g.diy?.grout?.g) list.push({ id: 'grout', name: 'Grout', g: g.diy.grout.g, p: g.diy.grout.g.position, m: g.diy.grout });
    for (const n of list) { const d = Math.hypot(n.p.x - at.x, n.p.z - at.z); if (NAMED[n.id] && d < bd && d > (n.r || 2.6) && Math.abs(n.p.y - at.y) < 4 && n.g.visible && !n.staged && !((this.namedCD[n.id] || 0) > 0)) { best = n; bd = d; } }
    if (best) { this.namedCD[best.id] = 40 + Math.random() * 25; this.idle = 5 + Math.random() * 4; return this.say(best, this.pick('n_' + best.id, NAMED[best.id]), 0, 1); }
    const p = g.townsfolk.nearest(at, 6, (q) => !(q.quietT > g.entities.time) && q.dd < 400); if (!p) return; this.idle = 4 + Math.random() * 5; p.quietT = g.entities.time + 35;
    if (p.act === 'talk') { const other = g.townsfolk.people.find((q) => q !== p && q.grp === p.grp); if (other) { const [a, b] = this.pick('pairs', PAIRS); other.quietT = p.quietT; this.say(p, a, 0, this.pitchOf(p)); this.queue.push({ in: 1.9 + a.split(' ').length * 0.27, who: other, text: b, if: () => other.dd < 500 }); this.idle += 4; return; } }
    this.say(p, this.lineFor(p), 0, this.pitchOf(p));
  }
  // where the HUD's own cards are, so a bubble never hides behind the objective bar or the controls card
  edges() { const r = (q) => { const e = document.querySelector(q); if (!e || getComputedStyle(e).opacity === '0') return null; const b = e.getBoundingClientRect(); return b.width ? b : null; }, o = r('#objective'), k = r('#ctrls'); this.top = o ? o.bottom : 40; this.cardR = k ? k.right : 0; this.cardT = k ? k.top : -1; this.cardB = k ? k.bottom : -1; }
  place(b, dt) {
    if (b.t <= 0) { if (b.who) this.drop(b); return; } b.t -= dt; b.age += dt; const g = this.g, cam = g.camera, v = this.headOf(b.who, b.at), d = this._d.copy(v).sub(cam.position), L = d.length(); if (b.t <= 0 || L > 24) return this.drop(b);
    b.chk = (b.chk || 0) - dt; if (b.chk <= 0) { b.chk = 0.25; b.h = b.el.offsetHeight; this.edges(); b.hid = (g.world.raycast?.(cam.position, d.clone().divideScalar(L), L) ?? 99) < L - 0.6; }
    this._v.copy(v).project(cam); const W = window.innerWidth, H = window.innerHeight, front = this._v.z < 1, x = (this._v.x * 0.5 + 0.5) * W, y = (-this._v.y * 0.5 + 0.5) * H, on = front && !b.hid && x > -40 && x < W + 40 && y > 30 && y < H; b.el.classList.toggle('on', on); if (!on) return;
    const s = Math.max(0.72, Math.min(1.08, 7.5 / L)), half = (b.w = b.age < dt * 2 || !b.w ? b.el.offsetWidth : b.w) * s / 2 + 10, h = (b.h || 40) * s, by = Math.max(y, this.top + h + 14), lo = by - h < this.cardB && by > this.cardT ? this.cardR + half : half, cx = Math.max(lo, Math.min(W - half, x)); b.el.style.transform = `translate(${cx.toFixed(1)}px,${by.toFixed(1)}px) translate(-50%,-100%) scale(${s.toFixed(3)})`; b.el.style.setProperty('--tail', `${((x - cx) / s).toFixed(0)}px`);
  }
}
export const CHATTER_LINES = { STORY, HERE, KIDS, DOING, PAIRS, REACT, NAMED };
