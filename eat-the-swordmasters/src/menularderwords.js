// What the larder says about a blow, worked out from what the rules know about it, so that it is always true. No DOM: the tests read it in node.
const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven'];
export const num = (n) => NUM[n] || String(n);
// one step of it. s: from the tables in data.js and the rest
export function stepName(s) {
  const c = s.shape || s.show,
    who = s.echo ? ', from the other one' : s.both ? ', from both of them' : '';
  if (s.feint) return 'one that is not coming';
  let t;
  if (s.uSpray) t = 'the whole room, wet';
  else if (s.uPot) t = `${num(s.uPot)} pots, that roll`;
  else if (s.light) t = 'the dust, lit';
  else if (s.rally) t = s.rally.n ? 'a letter, that comes back' : 'a letter';
  else if (s.gallop) t = 'a gallop';
  else if (s.hind) t = 'a kick, backwards';
  else if (s.uTrail) t = 'wherever you have just been';
  else if (s.uHands != null) t = 'both hands of the clock';
  else if (s.uAcross) t = 'a line right across';
  else if (s.uSame) t = 'back along it';
  else if (s.uCross) t = 'two lines, crossed';
  else if (s.uBend) t = 'a line with corners in it';
  else if (s.uDoor) t = 'a door, opening';
  else if (s.surf) t = 'waves, all the way down';
  else if (s.march) t = 'steps, one after another';
  else if (s.seam) t = `${num(s.seam)} stitches`;
  else if (s.taut) t = 'the rope, pulled tight';
  else if (s.proj) {
    const n = s.proj.n;
    t = n > 8 ? 'a ring of them, thrown' : n > 1 ? `throws ${num(n)}` : 'throws one';
    if (s.proj.back) t += ', and back again';
  } else if (s.zones) t = `the floor, in ${num(s.zones.n)} places`;
  else if (s.ring) t = 'a ring, going out';
  else if (!c) t = 'nothing much';
  else if (s.fan) t = `${num(s.fan.n)} at once, with gaps`;
  else if (s.up) t = 'down out of the lights';
  else if (s.dig) t = 'under, and up';
  else if (s.under) t = 'up through the floor';
  else if (s.leap) t = s.across ? 'a jump, over you' : 'a jump';
  else if (s.suck) t = 'a deep breath, and then a bite';
  else if (s.pull) t = 'something long, that pulls';
  else if (s.lift) t = 'a swing, on the strings';
  else if (s.tele) t = 'beside you, suddenly';
  else if (s.burst) t = 'all of itself';
  else if (s.roll || s.tumble) t = 'rolls at you';
  else if (s.swoop) t = 'a swoop';
  else if (s.charge) t = 'a run at you';
  else if (c.t === 'line') t = c.len > 7.5 ? 'a long thrust' : 'a thrust';
  else if (c.t === 'disc') t = 'a blow all round';
  else t = c.a >= 2.6 ? 'a wide cut' : s.flip ? 'a cut back' : 'a cut';
  return t + who;
}
const cap = (s) => s[0].toUpperCase() + s.slice(1);
// all of it, in order: "A cut, a cut back, and then a thrust"
export function blowName(str) {
  const L = [];
  for (const s of str.steps) {
    const t = (s.need ? 'if it has you, ' : '') + stepName(s),
      q = L[L.length - 1];
    if (q && q.t === t) q.n++;
    else L.push({ t, n: 1 });
  }
  const W = L.map((q) => q.t + (q.n > 1 ? (q.n === 2 ? ', twice' : `, ${num(q.n)} times`) : ''));
  return cap(W.length < 2 ? W[0] : W.slice(0, -1).join(', ') + ', then ' + W[W.length - 1]);
}
// what to do about one step. [kind, words]: kind is gold, red or none
export function answer(s) {
  if (s.feint) return ['none', 'Wait for the one that glints'];
  if (s.uSpray) return ['red', 'Get behind something tall'];
  if (s.uPot) return ['gold', 'Cut the pots, or parry them'];
  if (s.uDoor) return ['gold', 'Parry. It was waiting for you to dash'];
  if (s.ring) return s.red ? ['red', 'Dash through it, towards them'] : ['gold', 'Parry it when it gets to you'];
  if (s.rally) return ['gold', 'Parry it back, as often as it comes'];
  if (s.proj) return ['gold', s.proj.back ? 'Parry, both ways' : 'Parry it, or cut it down'];
  if (s.zones || s.light) return ['red', 'Get off the red'];
  if (s.surf) return ['red', 'Dash through, one at a time'];
  if (s.uTrail || s.march) return s.red ? ['red', 'Keep moving'] : ['gold', 'Keep moving, or parry'];
  if (s.red)
    return [
      'red',
      s.shape && s.shape.t === 'line' ? 'Step to one side' : s.suck ? 'Walk against it, then dash' : 'Get out of the red',
    ];
  return ['gold', s.fan ? 'Stand between them, or parry' : 'Parry'];
}
// the whole of it, said once
export function adviceOf(str) {
  const L = [];
  for (const s of str.steps) {
    if (s.need) continue;
    const [k, w] = answer(s),
      q = L[L.length - 1];
    if (q && q.w === w) q.n++;
    else L.push({ k, w, n: 1 });
  }
  return L.map((q, i) => (i ? q.w[0].toLowerCase() + q.w.slice(1) : q.w) + (q.n > 1 ? (q.n === 2 ? ', twice' : `, ${num(q.n)} times`) : '')).join('. Then ') + '.'; // prettier-ignore
}
// how long each step takes: [wind-up, glint, after], in seconds
export const times = (str, glint) => str.steps.map((s) => [s.feint ? s.pre : s.gallop ? 0.9 : s.pre, s.feint ? 0 : glint, s.rec]);
