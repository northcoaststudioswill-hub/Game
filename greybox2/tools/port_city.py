# Port greybox v22's city build (greybox/src/04-city.js) into greybox 2's city content pack (src/content/city/10-build.js).
# Run from anywhere: python3 tools/port_city.py. The life (20-life.js) was adapted by hand.
import pathlib
HERE = pathlib.Path(__file__).resolve().parent.parent
src = (HERE.parent / 'greybox' / 'src' / '04-city.js').read_text()
end = src.index('  // Name the district you walk into')
s = src[:end]
start = s.index('  const CITY = {')
s = s[start:]
rep = [
  ("  COLOR_SURF[PARK] = 'grass'; COLOR_SURF[DIRT] = 'gravel';\n", "  SURF_OF[PARK] = 'grass'; SURF_OF[DIRT] = 'gravel';\n"),
  ("    BUILD_SURF = PIECE_SURF[kind] || null;\n    try { fn(); } finally { BUILD_SURF = null; }\n", "    L.withSurface(PIECE_SURF[kind] || null, fn);\n"),
  ("    if (!MOD.city) return;\n", ""),
]
for a, b in rep:
    assert a in s, a[:60]
    s = s.replace(a, b)
# The piece builders (building, car, tree ...) live in kits/streets.js so any level can use them: the city binds them.
i0 = s.index('  const CITY = { pieces: [], districts: [] };'); i1 = s.index('  (function buildCity() {')
s = s[:i0] + """  const CITY = { pieces: gb.streets.PIECES, districts: [] };
  const { piece, deco, paint, building, roofProp, fireEscape, car, lamp, trafficLight, tree, bench, TL_MAT, CAR_COLS, PAVE, ASPHALT_PAINT, PARK, DIRT, CANOPY } = gb.streets;
""" + s[i1:]
head = """  /* ---------------------------------------------------------------- THE CITY: building it (ported from greybox v22's
     04-city.js by a script; the pieces and numbers are v22's). */
"""
(HERE / 'src' / 'content' / 'city' / '10-build.js').write_text(head + s)
print(len(s.splitlines()), 'lines')
