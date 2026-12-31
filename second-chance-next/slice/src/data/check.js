/* What a build can check and a person will not: a card nobody can have, a reply that leads nowhere, a misspelt flag. */
const atoms = s => (s || '').split(/\s+/).filter(Boolean).flatMap(t => t.split('|')).map(t => t.replace(/^!/, ''));
export function check(game) {
  const C = game.content, R = game.rules, out = [], say = (where, m) => out.push(`${where}: ${m}`), flags = game.store.decl, read = new Set(), set = new Set();
  const has = (kind, id) => !!(C[kind] || {})[id];
  const lamps = new Set(), marks = new Set(); for (const m of Object.values(C.maps || {})) { for (const l of m.lamps || []) lamps.add(l.id); for (const k of m.marks || []) marks.add(k.id); }
  const lights = new Set(); for (const m of Object.values(C.minutes || {})) for (const l of m.lights || []) lights.add(l.id);
  const exists = (kind, id) => kind === 'lamps' ? lamps.has(id) : kind === 'marks' ? marks.has(id) : kind === 'lights' ? lights.has(id) : kind === 'flags' ? !!flags[id] : has(kind, id);
  const cond = (where, s) => { for (const a of atoms(s)) { const c = a.indexOf(':'); if (c > 0) { const f = R.facts.get(a.slice(0, c)); if (!f) say(where, `nobody answers "${a}"`); else if (f.kind && !exists(f.kind, a.slice(c + 1).split(/[=@.]/)[0])) say(where, `"${a}": there is no ${f.kind}/${a.slice(c + 1)}`); } else { const n = a.split(/[<>=]/)[0]; if (!flags[n]) say(where, `flag "${n}" is not declared`); read.add(n); } } };
  const effs = (where, l) => { for (const e of [].concat(l || [])) { const w = R.words(e), v = R.verbs.get(w[0]); if (!v) { say(where, `no effect called "${w[0]}"`); continue; } v.kinds.forEach((k, i) => { if (k === '?') return; if (w[i + 1] === undefined) say(where, `"${e}" needs a ${k}`); else if (!exists(k, w[i + 1])) say(where, `"${e}": there is no ${k}/${w[i + 1]}`); }); if (w[0] === 'set' || w[0] === 'add') set.add(w[1]); } };
  const who = (where, id) => { if (id && !has('cast', id)) say(where, `nobody called "${id}" in the cast`); };
  for (const [id, t] of Object.entries(C.talks || {})) {
    const at = 'talks/' + id, N = t.nodes || {}, seen = new Set(), go = (n, from) => { if (!n || n === 'end') return; if (!N[n]) say(at, `${from} goes to "${n}", which does not exist`); else visit(n); };
    const visit = n => {
      if (seen.has(n)) return; seen.add(n); const x = N[n], w = `${at}#${n}`; cond(w, x.when); effs(w, x.effects); go(x.go, n); go(x.else, n);
      for (const l of x.lines || []) { if (!l.say && !l.do && !l.wait) say(w, 'a line with nothing in it'); who(w, l.who); cond(w, l.when); if (l.say && l.say.length > 170) say(w, `a line of ${l.say.length} letters is too long for a phone (170)`); }
      const V = x.verbs || {}; for (const v in V) { if (!['press', 'show', 'joke', 'letlie'].includes(v)) say(w, `"${v}" is not one of the four verbs`); const r = V[v]; cond(w, r.when); effs(w, r.effects); go(r.go, `${n}.${v}`); if (v !== 'show' && !r.go) say(w, `${v} leads nowhere`); if (v === 'show') { if (!r.other) say(w, 'show needs "other": what they say to a card that means nothing to them'); go(r.other, `${n}.show`); for (const c in r.cards || {}) { if (!has('cards', c)) say(w, `there is no cards/${c}`); go(r.cards[c], `${n}.show.${c}`); } } }
      if (!x.go && !Object.keys(V).length && !x.end) say(w, 'stops without saying so: give it verbs, "go", or "end": true');
    };
    if (!N[t.start]) say(at, `starts at "${t.start}", which does not exist`); else visit(t.start); for (const e of t.enter || []) { cond(at, e.when); go(e.go, 'enter'); }
    for (const n in N) if (!seen.has(n)) say(at, `nothing leads to "${n}"`); (t.who || []).forEach(p => who(at, p));
  }
  for (const [id, q] of Object.entries(C.quests || {})) { const ids = new Set(); for (const s of q.steps || []) { const w = `quests/${id}.${s.id}`; if (ids.has(s.id)) say(w, 'twice'); ids.add(s.id); cond(w, s.done); if (!s.done) say(w, 'has no "done"'); effs(w, s.enter); effs(w, s.leave); if (s.at && !marks.has(s.at)) say(w, `no mark called "${s.at}"`); } }
  for (const [id, b] of Object.entries(C.beats || {})) for (const s of b.steps || []) { effs('beats/' + id, s.do); cond('beats/' + id, s.until); if (s.say) who('beats/' + id, s.who); }
  for (const [id, m] of Object.entries(C.minutes || {})) { const w = 'minutes/' + id; if (!has('maps', m.map)) say(w, `no maps/${m.map}`); const f = new Set((m.figures || []).map(x => x.id)); for (const x of m.figures || []) if (x.cast) who(w, x.cast); for (const l of m.lights || []) { who(w, l.who); cond(w, l.when); if (l.again) cond(w, l.again.when); for (const s of l.shows || []) if (!f.has(s) && !(m.props || []).some(p => p.id === s)) say(w, `light "${l.id}" shows "${s}", which is not in the minute`); } for (const r of m.rules || []) { cond(w, r.if); effs(w, r.then); } }
  for (const [id, c] of Object.entries(C.checkpoints || {})) { const w = 'checkpoints/' + id; effs(w, c.effects); if (c.map && !has('maps', c.map)) say(w, `no maps/${c.map}`); if (c.quest) { const [q, s] = c.quest.split('.'); if (!has('quests', q) || (s && !C.quests[q].steps.some(x => x.id === s))) say(w, `no quest step ${c.quest}`); } }
  for (const [id, f] of Object.entries(C.fights || {})) { effs('fights/' + id, f.won); effs('fights/' + id, f.lost); for (const m of f.men || []) who('fights/' + id, m.cast); }
  for (const [id, s] of Object.entries(C.staging || {})) { const w = 'staging/' + id; if (!has('maps', s.map)) say(w, `no maps/${s.map}`); else { const here = new Set(C.maps[s.map].marks.map(k => k.id)); for (const p of s.people || []) { who(w, p.cast); cond(w, p.when); if (typeof p.at === 'string' && !here.has(p.at)) say(w, `no mark "${p.at}" on ${s.map}`); if (p.talk && !has('talks', p.talk)) say(w, `no talks/${p.talk}`); } } for (const k of ['things', 'zones']) for (const t of s[k] || []) { cond(`${w}.${t.id}`, t.when); effs(`${w}.${t.id}`, t.effects); } }
  for (const id in C.maps || {}) for (const k of ['things', 'zones']) for (const t of C.maps[id][k] || []) { cond(`maps/${id}.${t.id}`, t.when); effs(`maps/${id}.${t.id}`, t.effects); }
  /* read but never set, unless the declaration says who sets it in code */
  for (const n of read) if (flags[n] && !set.has(n) && !flags[n].by) say('flags/' + n, 'is asked about but nothing sets it. If code sets it, say which department: "by": "fight"');
  return out;
}
