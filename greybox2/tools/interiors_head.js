/* INTERIORS: enterable buildings (from greybox v22's 33-interiors.js; the body is ported by tools/port_interiors.py).
   An interior is a hollow building on a footprint, one or more storeys high: walls with door and window openings
   (doors swing open as she comes near), a ledge under each window outside, floor slabs with a stairwell and
   switchback stairs between storeys (and up onto the roof), partition walls with doorways, and greybox furniture.
   Inside, walls between the camera and her fade and the storeys above her are hidden, so she is always in view.

     { "type": "interior", "x0": 0, "z0": 0, "x1": 12, "z1": 9, "floors": 2, "doors": [["s", 1.6]], ... }   (fields below)
     { "type": "interior", "preset": "apartment" | "walkup" | "shop" | "subway", "at": [x, z], "floors": 4, "length": 30 }

   kit.interior(spec) builds one from code; kit.furniture(type, x, y, z, rot) places a piece on its own. */
GB.module('interiors', { needs: ['level', 'render', 'character', 'streets'] }, (gb) => {
  const L = gb.level, { scene } = gb.render;
  const { GREY, LIGHT, DARK, WARM } = L.colors;
  const levelMeshes = L.levelMeshes;
  const box = (x, y, z, w, h, d, col, climb) => L.box(x, y, z, w, h, d, col, climb);
  const ramp = (x, y, z, w, h, run, dir, col) => L.ramp(x, y, z, w, h, run, dir, col);
  const climbBox = (x, y, z, w, h, d) => L.box(x, y, z, w, h, d, L.colors.CLIMB, true);
  const CLIMB = L.colors.CLIMB;
