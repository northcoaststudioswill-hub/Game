/* What is true in this game: flags and what is in the coat. Everything else that must be saved registers a part
   (saves.part). Flags are declared in content/flags/*.json; reading or writing an undeclared one is an error, so
   a misspelling is caught the first time a test runs it. */
export function makeStore(bus, content, strict) {
  const decl = {}, val = {}; let cards = [];
  for (const file of Object.values(content.flags || {})) for (const n in file) if (n[0] !== '_') decl[n] = file[n];
  const def = d => d.default !== undefined ? d.default : d.type === 'number' ? 0 : d.type === 'text' ? '' : false;
  const bad = n => { const e = `flag "${n}" is not declared in any content/flags file`; if (strict) throw new Error(e); console.warn(e); };
  const S = {
    decl,
    get(n) { const v = val[n]; if (v === undefined) { if (!decl[n]) bad(n); return def(decl[n] || {}); } return v; },
    set(n, v = true) { if (!decl[n]) bad(n); if (val[n] === v) return; val[n] = v; bus.emit('store.flag', n, v); },
    add(n, k = 1) { S.set(n, (S.get(n) || 0) + k); },
    cards: () => cards,
    has: id => cards.includes(id),
    give(id) { if (cards.includes(id)) return; cards = cards.concat(id); bus.emit('store.card', id, true); },
    take(id) { if (!cards.includes(id)) return; cards = cards.filter(c => c !== id); bus.emit('store.card', id, false); },
    reset() { for (const n in val) delete val[n]; cards = []; },
    save: () => ({ flags: { ...val }, cards: cards.slice() }),
    load(o) { S.reset(); for (const n in o.flags) if (decl[n]) val[n] = o.flags[n]; cards = (o.cards || []).slice(); }
  };
  return S;
}
