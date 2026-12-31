/* DATA: the words and the facts of the night. Owner: the writer and the puzzle designer.
   ---------------------------------------------------------------------------------------------------------------
   CONTRACT
   All content is files: src/<any department>/content/<kind>/<id>.json (or .js with export default). Adding a file adds the
   thing. game.content[kind][id] is the file, untouched. The formats are in CONTRACTS.md, sections 7 to 12.
     game.data.card(id)      { id, name, line, look }              a thing in the coat
     game.data.cast(id)      { id, name, spec }                    a person
     game.data.line(id)      a short text the interface needs, from content/lines (so no other file holds English)
     game.data.check()       [] or a list of plain sentences saying what is wrong with the content. The build and the tests run it
   Emits nothing. Saves nothing. */
import { check } from './check.js';
export function install(game) {
  const C = game.content, need = (kind, id) => { const f = (C[kind] || {})[id]; if (!f) throw new Error(`no ${kind}/${id}`); return f; }, lines = Object.assign({}, ...Object.values(C.lines || {}));
  return {
    card: id => need('cards', id), cast: id => need('cast', id), line: id => lines[id] ?? id,
    check: () => check(game)
  };
}
