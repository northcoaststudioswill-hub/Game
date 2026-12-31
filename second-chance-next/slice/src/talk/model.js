/* TALK: a conversation with nothing but its rules: where it is, what is being said, what may be answered. No picture, no clock. Runs in Node.
   The same model carries a talk face to face, a call on the radio and a talk while walking; only who turns the pages is different. */
export const VERBS = ['press', 'show', 'joke', 'letlie'];
const NONE = [];
export function makeTalk(game, id, def) {
  const R = game.rules, gives = ((game.content.scenes || {})[id] || {}).gives || {}; let node = null, i = -1, way = null, before = null, ran = false;
  const T = {
    id, def, node: '', line: null, choosing: false, over: false, options: NONE,
    /* a talk with "stop": the word STOP is on the screen from the first line to the last. stop.on: pressing it still changes something.
       stop.late: it is still on the screen, and it does not */
    stop: def.stop ? { on: false, late: false, said: false } : null,
    start() { const e = (def.enter || NONE).find(x => R.test(x.when)); enter(e ? e.go : def.start); },
    /* the word on the button here, or '' for the usual one */
    label(verb) { const v = node && node.verbs && node.verbs[verb]; return v && v.label || ''; },
    /* on to the next line; after the last one, the verbs, or wherever the node goes */
    next() {
      if (T.over || T.choosing) return; const L = node.lines || NONE; do i++; while (i < L.length && !R.test(L[i].when));
      if (i < L.length) { T.line = L[i]; if (T.stop && !T.stop.said && !node.verbs && L[i].do && !L.slice(i + 1).some(l => l.do)) { T.stop.on = false; T.stop.late = true; } return; }
      T.line = null; ran = true; R.run(node.effects);
      const V = node.verbs || {}; T.options = VERBS.filter(v => V[v] && R.test(V[v].when) && (v !== 'show' || game.store.cards().length)); if (T.options.length) { T.choosing = true; return; }
      if (node.go && node.go !== 'end') { enter(node.go); return; } T.over = true;
    },
    /* one of the verbs. show needs a card that is in the coat */
    answer(verb, card) {
      if (!T.choosing || !T.options.includes(verb)) return false; const v = node.verbs[verb]; if (verb === 'show' && !game.store.has(card)) return false; T.choosing = false;
      const to = verb === 'show' ? (v.cards || {})[card] || v.other : v.go; if (T.stop && verb === 'press') { T.stop.on = false; T.stop.said = true; } R.run(v.effects); game.bus.emit('talk.answer', id, verb, card); if (to === 'end') T.over = true; else enter(to); return true;
    },
    /* STOP, in the middle of anything. "gives" in content/scenes/<id> is the line at which a beat has told you what it holds: before that,
       stopping is the stop of the beat before it; from that line on you have been told, and you stopped him after it */
    halt() {
      if (!T.stop || !T.stop.on || T.over) return false; T.stop.on = false; T.stop.said = true; T.choosing = false; T.line = null; const from = gives[T.node]; let to = way;
      if (from !== undefined && !ran) { if (i >= from) { ran = true; R.run(node.effects); } else to = before || way; } R.run(to.effects); game.bus.emit('talk.answer', id, 'press'); enter(to.go); return true;
    }
  };
  function enter(n) {
    node = def.nodes[n]; if (!node) throw new Error(`talks/${id}: no node "${n}"`); if (!R.test(node.when) && node.else) return enter(node.else);
    T.node = n; i = -1; ran = false; T.options = NONE; if (T.stop && !T.stop.said && node.verbs && node.verbs.press) { before = way; way = node.verbs.press; T.stop.on = true; } game.bus.emit('talk.node', id, n); T.next();
  }
  return T;
}
