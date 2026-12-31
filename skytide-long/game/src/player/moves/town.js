// THE THREE MOVES TOGETHER (Dov, Esme): the HOOK from the first second, BELL OFF as soon as Pim has shown him the hole (G.town.met('hole')) or where there is no town, PULL where something loose lies. See moves/index.js for the contract.
// Nothing about a move is decided in here: hook.js, bell.js and pull.js are the three as the client has played them, this file only asks one after the other. Whose a press is, input.js decides once, when the button goes down (settle):
//                          | THROW                  | PULL button (Y, LB, 4th)        | DROP button (B, LT), quick | DROP, held
//   on foot, in the air    | flies to what is aimed | loose thing marked: it comes    | drop, slide, as in 1.0     | leaves the bell
//                          |                        | nothing marked: quick drop      |                            |
//   a thing waits over him | flies to what is aimed,| throws it                        | as in 1.0, it stays        | leaves the bell, the thing swims home
//                          | the thing swims home   |                                 |                            |
//   he tows a thing        | throws it              | (held) let go: throws it        | on foot he slides with it, in the air it stays behind | leaves the bell, the thing stays there
//   hangs in a hoop        | held: let go and he flies; tapped: the next press | lets go (rope is taken)         | lets go                    | lets go, the bell stays on
//   without his bell       | he to the bell         | the bell to him                 | the bell to him            | the bell to him
//   L and R do nothing where nothing is marked, the wheel button looks ahead, as in 1.0; without his bell they call it like the others. Held for ever, no pull button ever leaves the bell.
export default function create(G) {
  const hook = () => G.moves.all.hook, bell = () => G.moves.all.bell, pull = () => G.moves.all.pull, may = () => bell().off || (G.game.level?.move === 'town' && G.town && G.game.levelId === 'town' ? !!G.town.met('hole') : true);
  let hung = false;   // the drop button went down while he hung: until it is let go it only lets go of the hoop, it never leaves the bell
  return {
    name: 'town', shares: true, start(l) { hung = false; hook().start(l); bell().start(l); pull().start(l); pull().shares = true; }, end() { hook().end(); bell().end(); pull().end(); },
    latch: (q, K) => hook().latch(q, K),
    step(dt, on, K) {
      const s = G.input.slam, was = hook().on, took = hook().step(dt, on, K);
      if (!s.down) hung = false; else if (was || hook().on) hung = true; if (hung) s.quick = true;
      if (took) { pull().step(dt, false, K); return true; }
      if (bell().off) pull().drop(); pull().step(dt, on && !bell().off, K); return may() ? bell().step(dt, on, K) : false;
    },
    frame(dt, real) { hook().frame?.(dt, real); bell().frame(dt, real); },
    // what others read: the pull's. The fourth round button stands only where something loose is in this place at all
    get button() { return pull().list.size ? 'pull' : undefined; }, get ready() { return !hook().on && !bell().off && pull().ready; }, get near() { return hook().on || bell().off ? null : pull().near; }, get towing() { return pull().towing; }, get list() { return pull().list; },
    // the hook's
    get on() { return hook().on; }, get angle() { return hook().angle; }, get length() { return hook().length; },
    // and the bell's
    get off() { return bell().off; }, get small() { return bell().small; }, get flying() { return bell().flying; }, get mode() { return bell().mode; }, get bellAt() { return bell().bellAt; }, get mover() { return bell().mover; }, get target() { return bell().target; }, get may() { return may(); },
    aim: () => bell().aim(), lure: p => bell().lure(p),
  };
}
