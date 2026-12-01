#!/usr/bin/env node
/* Packs the data brought in from the owner's other games (catalogue/data/*.json) into src/kits/library.js, so the
   one-file engine carries it: courses (move lists), dungeon rooms, props, bodies, poses and creatures. Run it after
   changing a data file, then python3 build.py. */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), D = (f) => { const p = path.join(root, 'catalogue/data', f); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null; };
const L = {};
const c = D('courses.json');
if (c) L.courses = { scale: c.scale, list: c.courses.map((q) => ({ id: q.id, label: q.label, world: q.world, difficulty: q.difficulty, moves: q.moves.filter((m) => m[0] !== 'prop') })) };
const d = D('dungeons.json');
if (d) L.dungeon = { legend: d.legend, rooms: d.rooms.map((r) => ({ id: r.id, type: r.type, label: r.label, rows: r.rows, doors: r.doors })), strata: d.runs && d.runs.strata ? d.runs.strata.map((s) => ({ id: s.id, label: s.label, colors: s.colors })) : [] };
const p = D('props.json');
if (p) L.props = { list: p.props.map((q) => ({ id: q.id, label: q.label, cat: q.cat, tags: q.tags, size: q.size, parts: q.parts })), sets: p.sets || [] };
const ch = D('characters.json');
if (ch) L.characters = { bodies: ch.bodies || [], poses: ch.poses || [], shibaPoses: ch.shibaPoses || [], creatures: ch.creatures || [] };
const cs = D('cast.json');
if (cs) L.cast = { list: cs.cast.map((q) => ({ id: q.id, label: q.label, kind: q.kind, group: q.group, brief: q.brief, species: q.species, size: q.size, colors: q.colors, poses: q.poses || [], extras: q.extras || null })) };
for (const k of Object.keys(L)) for (const o of [].concat(L[k].list || [], L[k].rooms || [], L[k].bodies || [], L[k].poses || [], L[k].shibaPoses || [], L[k].creatures || [])) delete o.from;
const js = '/* LIBRARY: made by tools/import_library.js from catalogue/data/*.json; do not edit by hand.\n' +
  '   Data brought in from the owner\'s other games, described without names or stories: ' + Object.keys(L).join(', ') + '.\n' +
  '   Other kits read it: gb.library.courses, .dungeon, .props, .characters. */\n' +
  "GB.module('library', { needs: [] }, (gb) => {\n  const DATA = " + JSON.stringify(L) + ";\n  return Object.assign({ kit: { library: () => Object.keys(DATA) } }, DATA);\n});\n";
fs.writeFileSync(path.join(root, 'src/kits/library.js'), js);
console.log('library.js:', Object.keys(L).map((k) => k + ' ' + JSON.stringify(L[k]).length + ' bytes').join(', '));
