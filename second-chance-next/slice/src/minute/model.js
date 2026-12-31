/* MINUTE: the rules of that street, with no picture. What is lit, what has been put out, who has been named, what lies where.
   The player's four acts change it; "enter" closes it for the night and answers in the same voice whatever was done. */
export function makeMinute(game, def) {
  const S = { won: [], out: [], named: {}, put: {}, entered: false }, light = id => def.lights.find(l => l.id === id);
  const M = {
    def, S,
    win(id) { if (!light(id)) throw new Error('no light ' + id); if (!S.won.includes(id)) { S.won.push(id); game.bus.emit('minute.won', id); return true; } return false; },
    lights: () => def.lights.filter(l => S.won.includes(l.id)), isOn: id => S.won.includes(id) && !S.out.includes(id),
    putOut(id) { if (S.entered || !M.isOn(id)) return false; S.out.push(id); game.bus.emit('minute.light', id, false); return true; },
    relight(id) { const i = S.out.indexOf(id); if (S.entered || i < 0) return false; S.out.splice(i, 1); game.bus.emit('minute.light', id, true); return true; },
    /* figure is who stands there; person is the name you give him. The game does not say whether you are right */
    name(figure, person) { if (S.entered) return false; if (person) S.named[figure] = person; else delete S.named[figure]; game.bus.emit('minute.named', figure, person || null); return true; },
    setDown(card, mark) { if (S.entered) return false; for (const m in S.put) if (S.put[m] === card) delete S.put[m]; S.put[mark] = card; game.bus.emit('minute.put', card, mark); return true; },
    pickUp(mark) { if (S.entered || !S.put[mark]) return false; const c = S.put[mark]; delete S.put[mark]; game.bus.emit('minute.put', c, null); return true; },
    /* what a standing light shows: figures and props are only there while somebody was looking */
    seen: id => def.lights.some(l => M.isOn(l.id) && (l.shows || []).includes(id)),
    /* an account is struck out before anything is entered: exactly one, unless the file says otherwise */
    ready: () => !S.entered && S.out.length === (def.strike ?? 1),
    enter() { if (!M.ready()) return null; S.entered = true; const rule = (def.rules || []).find(r => game.rules.test(r.if)); game.bus.emit('minute.entered', def.id); if (rule) game.rules.run(rule.then); return rule || null; },
    save: () => JSON.parse(JSON.stringify(S)), load(o) { Object.assign(S, JSON.parse(JSON.stringify(o))); }
  };
  return M;
}
