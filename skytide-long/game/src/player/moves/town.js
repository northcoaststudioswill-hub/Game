// IN THE TOWN HE CARRIES BOTH (Dov): the HOOK from the first second, BELL OFF as soon as Pim has shown him the hole (G.town.met('hole')). See moves/index.js for the contract.
// Nothing is decided in here: hook.js and bell.js are the two as the client has played them, this file only asks one after the other. They cannot be in each other's way: without his bell he aims at nothing but his own bell, so no hoop catches him;
// and while he hangs in a hoop the slice is the hook's, so holding drop in the swing lets go (as in the field) and only counts as "leave the bell" from the slice after.
export default function create(G) {
  const hook = () => G.moves.all.hook, bell = () => G.moves.all.bell, may = () => bell().off || !!G.town?.met('hole');
  return {
    name: 'town', start(l) { hook().start(l); bell().start(l); }, end() { hook().end(); bell().end(); },
    latch: (q, K) => hook().latch(q, K),
    step(dt, on, K) { return hook().step(dt, on, K) || (may() ? bell().step(dt, on, K) : false); },
    frame(dt, real) { hook().frame?.(dt, real); bell().frame(dt, real); },
    // what others read: the hook's
    get on() { return hook().on; }, get angle() { return hook().angle; }, get length() { return hook().length; },
    // and the bell's
    get off() { return bell().off; }, get small() { return bell().small; }, get flying() { return bell().flying; }, get mode() { return bell().mode; }, get bellAt() { return bell().bellAt; }, get mover() { return bell().mover; }, get target() { return bell().target; }, get may() { return may(); },
    aim: () => bell().aim(), lure: p => bell().lure(p),
  };
}
