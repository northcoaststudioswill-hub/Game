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

/** How the last page begins. */
export const heart = (turned, days, how = 'won by hand') => (turned ? `The Heartwell didn’t stop at midnight. There were ${days} days on it, ${how}.` : 'The Heartwell stopped at midnight.');
/** How she spends the hundredth evening, if it isn’t standing at the Heartwell with everybody else (evenings.js). */
export const nightOf = (S) => (S.out ? null : S.both === 'yes' ? 'walk' : S.side === 'watch' && S.gate === 'home' ? 'home' : S.side === 'share' && S.shared === 'round' ? 'round' : S.side === 'mend' && S.stopit === 'queue' ? 'after' : !S.side && S.noneEnd === 'knock' ? 'knock' : null);
/** On the ninety-sixth, for somebody who changed sides and has been carrying things between the two of them ever since. */
export const ASK_OVER = (S) => (S.ways === 'carried' ? [`Ask ${SIDE_NAME[S.was]} what they’d do.`, [
  (S2, C) => [C.firstOf(FACE[S.side], 'tamsin'), { watch: 'Them? …They’ll only say sit down. They always say sit down. I suppose I could go as far as the lamp-post, and see if anybody was about.', share: 'I had been hoping that somebody would. I’ve had nobody to dispute with since the sixtieth. One’s own side will agree with one so.', mend: 'I’ve been wondering that for a month! I kept having to go and mend something. Go on, then. Tell them Fen says… No. Tell them I asked.' }[S.side]],
  ['-', 'It isn’t settled. You go across with a question, and come back with another, and by the evening they’re shouting them over your head.'],
], { both: 'yes' }, { stand: { watch: 1, share: 1, mend: 1 }, all: 0.5 }] : null);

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
