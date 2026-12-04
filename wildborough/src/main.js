// Entry point: routes to the game, the asset gallery (?mode=gallery) or the animation inspector (?mode=anim).
const mode = new URLSearchParams(location.search).get('mode') || { '#gallery': 'gallery', '#anim': 'anim' }[location.hash];
const canvas = document.getElementById('view');
const ui = document.getElementById('ui');
if (mode === 'gallery') import('./tools/gallery.js').then((m) => m.startGallery(canvas, ui));
else if (mode === 'anim') import('./tools/inspector.js').then((m) => m.startInspector(canvas, ui));
else import('./game/game.js').then((m) => m.startGame(canvas, ui));
