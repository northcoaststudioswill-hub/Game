/* TALK: a conversation with nothing but its rules: where it is, what is being said, what may be answered. Runs in Node. */
export const VERBS = ['press', 'show', 'joke', 'letlie'];
export function makeTalk(game, id, def) {
  const R = game.rules; let node = null, i = -1; const T = {
    id, def, node: '', line: null, choosing: false, over: false, options: [],
    start() { const e = (def.enter || []).find(x => R.test(x.when)); enter(e ? e.go : def.start); },
    /* on to the next line; after the last one, the four verbs, or wherever the node goes */
    next() {
      if (T.over || T.choosing) return; const L = node.lines || []; do i++; while (i < L.length && !R.test(L[i].when)); if (i < L.length) { T.line = L[i]; return; } T.line = null; R.run(node.effects);
      const V = node.verbs || {}; T.options = VERBS.filter(v => V[v] && R.test(V[v].when) && (v !== 'show' || game.store.cards().length)); if (T.options.length) { T.choosing = true; return; } if (node.go && node.go !== 'end') { enter(node.go); return; } T.over = true;
    },
    /* one of the four. show needs a card */
    answer(verb, card) {
      if (!T.choosing || !T.options.includes(verb)) return false; const v = node.verbs[verb]; if (verb === 'show' && !game.store.has(card)) return false; T.choosing = false; const to = verb === 'show' ? (v.cards || {})[card] || v.other : v.go; R.run(v.effects); game.bus.emit('talk.answer', id, verb, card); if (to === 'end') T.over = true; else enter(to); return true;
    }
  };
  function enter(n) { node = def.nodes[n]; if (!node) throw new Error(`talks/${id}: no node "${n}"`); if (!R.test(node.when) && node.else) return enter(node.else); T.node = n; i = -1; T.next(); }
  return T;
}
