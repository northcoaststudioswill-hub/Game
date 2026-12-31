/* Conditions and effects: the two small languages that let a night be data.
   CONDITION  "met_otis !slip_shown lights>=2 has:soup|has:bread"   spaces mean AND, | means OR, ! means not
              a plain word is a flag; name>=n compares a flag; word:rest asks whoever registered that word.
   EFFECT     "set met_otis"  "give soup"  "lamp alley 0"  a verb and its arguments. An argument with spaces: "say otis 'Sit down.'"
   Both are compiled once and remembered, so testing one every step costs nothing. */
export function makeRules(game) {
  const facts = new Map(), verbs = new Map(), conds = new Map(), effs = new Map();
  const CMP = { '>=': (a, b) => a >= b, '<=': (a, b) => a <= b, '>': (a, b) => a > b, '<': (a, b) => a < b, '=': (a, b) => String(a) === String(b) };
  function atom(tok) {
    const no = tok[0] === '!'; if (no) tok = tok.slice(1);
    let f; const c = tok.indexOf(':');
    if (c > 0) { const k = tok.slice(0, c), arg = tok.slice(c + 1), g = facts.get(k); if (!g) throw new Error(`condition: nobody answers "${k}:" in "${tok}"`); f = () => !!g.fn(arg); }
    else { const m = /^([a-z_][\w]*)(>=|<=|=|>|<)(.+)$/i.exec(tok); if (m) { const op = CMP[m[2]], v = m[2] === '=' ? m[3] : +m[3], n = m[1]; f = () => op(game.store.get(n), v); } else f = () => !!game.store.get(tok); }
    return no ? () => !f() : f;
  }
  const words = s => { const out = [], re = /'([^']*(?:'(?=\w)[^']*)*)'(?=\s|$)|(\S+)/g; let m; while ((m = re.exec(s))) out.push(m[1] ?? m[2]); return out; };
  const R = {
    facts, verbs, words,
    /* a department teaches the language a word: fact('has', id => ..., 'card'). kind names the content the argument must exist in */
    fact(word, fn, kind) { facts.set(word, { fn, kind }); },
    effect(verb, kinds, fn) { verbs.set(verb, { kinds, fn }); },
    test(src) {
      if (!src) return true; let f = conds.get(src);
      if (!f) { const all = src.trim().split(/\s+/).map(t => t.split('|').map(atom)); f = () => { for (let i = 0; i < all.length; i++) { let any = false; const g = all[i]; for (let k = 0; k < g.length; k++) if (g[k]()) { any = true; break; } if (!any) return false; } return true; }; conds.set(src, f); }
      return f();
    },
    run(list) {
      if (!list) return; if (typeof list === 'string') return R.one(list);
      for (let i = 0; i < list.length; i++) R.one(list[i]);
    },
    one(src) {
      let w = effs.get(src); if (!w) effs.set(src, w = words(src));
      const v = verbs.get(w[0]); if (!v) throw new Error(`effect: nobody knows the verb "${w[0]}" in "${src}"`);
      v.fn(w[1], w[2], w[3], w[4]);
    }
  };
  return R;
}
