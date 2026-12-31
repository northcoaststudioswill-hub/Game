/* MINUTE: the rules of that street, with no picture. What is lit, what has been put out, who has been named, what lies where.
   Somebody asked twice may move: a light's "again" is what changes in it while its "when" holds.
   The player's four acts change it; "enter" closes it for the night and answers in the same voice whatever was done.
   S is all of it, plain: won out named put moved entered, and for the picture only: where (a card's place), side (who a name was written to be read by), known (which lights you have watched arrive). */
export function makeMinute(game, def) {
  const NEW = () => ({ won: [], out: [], named: {}, put: {}, moved: [], entered: false, where: {}, side: {}, known: {} }), S = NEW(), lights = def.lights.slice(), later = def.lights.map(l => l.again ? { ...l, ...l.again, id: l.id } : null), light = id => lights.find(l => l.id === id);
  const M = {
    def, S, all: lights, light,
    /* true if anybody's answer is not where it was. Nothing moves once it is entered. Who has moved is kept in the save */
    refresh() { let changed = false; if (!S.entered) for (let i = 0; i < later.length; i++) { if (!later[i]) continue; const id = later[i].id, now = game.rules.test(later[i].when), k = S.moved.indexOf(id); if (now === k >= 0) continue; changed = true; if (now) S.moved.push(id); else S.moved.splice(k, 1); } if (changed) M.place(); return changed; },
    place() { for (let i = 0; i < lights.length; i++) lights[i] = later[i] && S.moved.includes(later[i].id) ? later[i] : def.lights[i]; },
    win(id) { if (!light(id)) throw new Error('no light ' + id); if (!S.won.includes(id)) { S.won.push(id); game.bus.emit('minute.won', id); return true; } return false; },
    lights: () => lights.filter(l => S.won.includes(l.id)), isOn: id => S.won.includes(id) && !S.out.includes(id),
    putOut(id) { if (S.entered || !M.isOn(id)) return false; S.out.push(id); game.bus.emit('minute.light', id, false); return true; },
    relight(id) { const i = S.out.indexOf(id); if (S.entered || i < 0) return false; S.out.splice(i, 1); game.bus.emit('minute.light', id, true); return true; },
    /* figure is who stands there; person is the name you give him. The game does not say whether you are right */
    name(figure, person, side) { if (S.entered || !def.figures.some(f => f.id === figure && f.nameable)) return false; if (person) { S.named[figure] = person; S.side[figure] = side || 0; } else { delete S.named[figure]; delete S.side[figure]; } game.bus.emit('minute.named', figure, person || null); return true; },
    /* one thing out of your coat lies in that street, not a trail of them: a second one, and the first is back in your pocket. "road" is anywhere that has no name */
    setDown(card, mark, where) { if (S.entered || !card) return false; for (const m in S.put) if (S.put[m] === card || (def.exhibits ?? 1) === 1) { delete S.where[S.put[m]]; delete S.put[m]; } S.put[mark] = card; if (where) S.where[card] = where; game.bus.emit('minute.put', card, mark); return true; },
    pickUp(mark) { if (S.entered || !S.put[mark]) return false; const c = S.put[mark]; delete S.put[mark]; delete S.where[c]; game.bus.emit('minute.put', c, null); return true; },
    /* what a standing light shows: figures and props are only there while somebody was looking */
    seen: id => lights.some(l => M.isOn(l.id) && (l.shows || []).includes(id)),
    /* an account is struck out before anything is entered: exactly one, unless the file says otherwise */
    ready: () => !S.entered && M.enough() && S.out.length === (def.strike ?? 1), enough: () => lights.every(l => S.won.includes(l.id)),
    /* what the clerk is still waiting for, in the order he would ask: '' if nothing. The last two he can do without */
    lacks() { if (S.entered) return ''; if (!M.enough()) return 'lights'; const n = S.out.length, k = def.strike ?? 1; if (n < k) return 'none_out'; if (n > k) return 'many_out'; if (!def.figures.some(f => S.named[f.id] && M.seen(f.id))) return 'no_name'; return Object.keys(S.put).length ? '' : 'nothing_down'; },
    /* the place with a name nearest to here, or null: how he writes down where something was */
    near(x, y, z, r) { let best = null, bd = r; for (const m of def.marks || []) { const d = Math.hypot(m.at[0] - x, (m.at[1] - y) * 1.5, m.at[2] - z); if (d < bd) { bd = d; best = m; } } return best; },
    /* the entry as it stands: what the ending is made from. A name only counts on somebody an account still shows */
    entry() { const P = def.figures.filter(f => S.named[f.id] && M.seen(f.id)).map(f => { const m = M.near(...f.at, 3.2); return { figure: f.id, person: S.named[f.id], where: m ? m.id : 'road' }; }); return { minute: def.id, entered: S.entered, struck: S.out.slice(), standing: S.won.filter(id => !S.out.includes(id)), present: P, exhibit: Object.keys(S.put).map(m => ({ card: S.put[m], where: m })) }; },
    enter(quiet) { if (!M.ready()) return null; S.entered = true; const rule = (def.rules || []).find(r => game.rules.test(r.if)); if (!quiet) game.bus.emit('minute.entered', def.id); if (rule) game.rules.run(rule.then); return rule || null; },
    save: () => JSON.parse(JSON.stringify(S)), load(o) { Object.assign(S, NEW(), JSON.parse(JSON.stringify(o))); M.place(); }
  };
  return M;
}
