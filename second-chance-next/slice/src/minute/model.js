/* MINUTE: the rules of that street, with no picture. What is lit, what has been put out, who has been named, what lies where.
   Somebody asked twice may move: a light's "again" is what changes in it while its "when" holds.
   The player's four acts change it; "enter" closes it for the night and answers in the same voice whatever was done. */
export function makeMinute(game, def) {
  const S = { won: [], out: [], named: {}, put: {}, moved: [], entered: false }, lights = def.lights.slice(), later = def.lights.map(l => l.again ? { ...l, ...l.again, id: l.id } : null), light = id => lights.find(l => l.id === id);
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
    name(figure, person) { if (S.entered) return false; if (person) S.named[figure] = person; else delete S.named[figure]; game.bus.emit('minute.named', figure, person || null); return true; },
    setDown(card, mark) { if (S.entered) return false; for (const m in S.put) if (S.put[m] === card) delete S.put[m]; S.put[mark] = card; game.bus.emit('minute.put', card, mark); return true; },
    pickUp(mark) { if (S.entered || !S.put[mark]) return false; const c = S.put[mark]; delete S.put[mark]; game.bus.emit('minute.put', c, null); return true; },
    /* what a standing light shows: figures and props are only there while somebody was looking */
    seen: id => lights.some(l => M.isOn(l.id) && (l.shows || []).includes(id)),
    /* an account is struck out before anything is entered: exactly one, unless the file says otherwise */
    ready: () => !S.entered && S.out.length === (def.strike ?? 1),
    enter() { if (!M.ready()) return null; S.entered = true; const rule = (def.rules || []).find(r => game.rules.test(r.if)); game.bus.emit('minute.entered', def.id); if (rule) game.rules.run(rule.then); return rule || null; },
    save: () => JSON.parse(JSON.stringify(S)), load(o) { Object.assign(S, { moved: [] }, JSON.parse(JSON.stringify(o))); M.place(); }
  };
  return M;
}
