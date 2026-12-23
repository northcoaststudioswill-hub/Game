/**
 * Small helpers for writing scenes about the three sides (the shape of a beat is described in script.js, and the
 * extra kinds of node in play.js).
 */
export const SIDES = ['watch', 'share', 'mend'];
export const SIDE_NAME = { watch: 'the Watch', share: 'the Same Share', mend: 'the Menders' };
export const POLICY_OF = { watch: 'list', share: 'shares', mend: 'need' };
/** Who stands where. The rest get on with everybody. */
export const MEMBERS = {
  watch: ['vesna', 'casimir', 'rosamund', 'odile', 'penwick'],
  share: ['ulric', 'corra', 'dmitri', 'marrow', 'nettle', 'osric', 'dob', 'jory', 'mina'],
  mend: ['fen', 'quill', 'brann', 'ione', 'kesh', 'hollis'],
};
export const sideOf = (key) => SIDES.find((s) => MEMBERS[s].includes(key)) || null;
export const FACE = { watch: 'vesna', share: 'ulric', mend: 'fen' };

export const on = (side) => (S) => S.side === side && !S.out;
export const knows = (C, id) => !!C.G.loop?.knows?.(id);
/** Everything the way out needs. */
export const KEYS_OUT = ['watch.ring', 'share.passing', 'mend.catch'];
export const all3 = (C) => KEYS_OUT.every((k) => knows(C, k));
export const alive = (C, k) => { const c = C.c(k); return !!c && !c.stopped; };
export const down = (S) => S.bridge === 'down';
/** What the player is told before a fight that can end a life. */
export const MORTAL = 'This one won’t stop at a yield. If you lose it, and let it stand, this life ends here, and it’s the first day again.';

/**
 * Reading people: a few of them, two looks, and then a name.
 *   ask    what is wanted        who   [{ name, look }]        then   (i) => nodes, once somebody has been named
 */
export function reading({ ask, who, looks = 2, then }) {
  const page = (left, seen, text) => () => [['-', text], { choose: [
    ...(left ? who.map((w, i) => (seen.includes(i) ? null : [`Look closely at ${w.name}`, [page(left - 1, [...seen, i], `${w.look}<br><br><small>${left - 1 ? 'One more look, before anybody notices.' : 'They’ve noticed you looking. You’ll have to say.'}</small>`)]])).filter(Boolean) : []),
    ...who.map((w, i) => [`It’s ${w.name}.`, then(i)]),
  ] }];
  return page(looks, [], `${ask}<br><br><small>You can look closely at two of them. Then you’ll have to say.</small>`);
}

/** A round: one thing to several people, each at a place, each with a scene of their own. Makes a beat for each. */
export function round(base, stops) {
  return stops.map(([key, spot, label, scene, more], i) => ({ ...base, id: `${base.id}${i + 1}`, who: key, spot, label, scene, goal: typeof base.goal === 'function' ? base.goal(key) : base.goal, short: typeof base.short === 'function' ? base.short(key) : base.short, ...more }));
}
