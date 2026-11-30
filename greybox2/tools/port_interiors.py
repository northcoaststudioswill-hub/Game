# Port greybox v22's interiors (greybox/src/33-interiors.js) into greybox 2's kits/interiors.js. Run: python3 tools/port_interiors.py
import pathlib
HERE = pathlib.Path(__file__).resolve().parent.parent
src = (HERE.parent / 'greybox' / 'src' / '33-interiors.js').read_text()
city = (HERE.parent / 'greybox' / 'src' / '04-city.js').read_text()
start = src.index('  const INTERIORS = [], DOORS = [];')
body = src[start:]
rep = [
  ("  function updateInteriors(dt) {\n    const h = P.form !== 'human' && P.formCr ? P.formCr.pos : riding ? M.pos : P.pos;",
   "  function updateInteriors(dt) {\n    const hc = gb.character.ALL.find((c) => c.player === 0);\n    if (!hc || !hc.state) return;\n    const h = hc.riding ? hc.riding.creature.pos : hc.state.pos, camera = gb.render.camera;"),
  ("""  function addPit(x0, z0, x1, z1) {
    PITS.push({ x0: Math.floor(x0), z0: Math.floor(z0), x1: Math.ceil(x1), z1: Math.ceil(z1) });
    const old = levelMeshes.find((m) => m.userData.floor);
    if (old) { scene.remove(old); levelMeshes.splice(levelMeshes.indexOf(old), 1); old.geometry.dispose(); }
    buildFloor();
  }""", "  const addPit = (x0, z0, x1, z1) => L.pit(Math.floor(x0), Math.floor(z0), Math.ceil(x1), Math.ceil(z1));"),
]
for a, b in rep:
    assert a in body, a[:60]
    body = body.replace(a, b)
# the apartment preset's fire escape comes from kits/streets
fire = "  const fireEscape = (name, x, z, face, floors) => gb.streets.fireEscape(name, x, z, face, floors);\n"
head = (HERE / 'tools' / 'interiors_head.js').read_text()
tail = (HERE / 'tools' / 'interiors_tail.js').read_text()
(HERE / 'src' / 'kits' / 'interiors.js').write_text(head + fire + body + tail)
print('ok')
