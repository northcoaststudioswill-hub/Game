// ---------------------------------------------------------------- allies
function spawnAlly(name, o, x, z) {
  o.name = o.name || name;
  const h = humanoid(o); const a = { name, h, x, z, y: 0, yaw: Math.PI, state: 'idle', phase: 0, speed: 0, cd: rnd(0, 1), down: false, script: false, follow: o.follow };
  h.wk = o.weapon || null; h.root.position.set(x, 0, z); allies.push(a); return a;
}
var deryaA;
if (OX) {
spawnAlly('LEDGER', { kind: 'cordon', suit: 0x39485a, trim: 0x1f2630, visor: 0x7fb4ff, stripe: 0xd8e4f0, weapon: 'gun', follow: [1.1, 1.6] }, 1, .8 - 1.5);
spawnAlly('QUILL', { kind: 'cordon', suit: 0x3f5064, trim: 0x232b36, visor: 0x7fb4ff, stripe: 0xd8e4f0, weapon: 'bar', follow: [-1.1, 1.5] }, -1, .8 - 1.5);
deryaA = spawnAlly('DERYA', { suit: 0x1e6a6a, trim: 0x203034, visor: 0x40fff0, stripe: 0xff6a3a }, 0, -69.5); deryaA.yaw = 0; deryaA.static = true;

}
$('start').disabled = false; $('start').textContent = MD.go;
// ---- the main menu: Play or Continue, New game, Chapter select, Settings
{ const hasSave = !!(SAVE.at || SAVE.coldOpen), T = $('title');
  T.classList.toggle('first', CO && !hasSave); // a first game: no name yet. The cold open earns it, and says it at the end
  $('start').textContent = hasSave ? 'Continue' : 'Play'; $('tnew').hidden = !hasSave;
  const focus = id => { if (window.QB_GP && QB_GP.GP.on) QB_GP.setFocus($(id) || null); };
  $('tchap').onclick = () => { T.classList.add('chapters-open'); SFX.ui(); focus('tchapBack'); T.scrollTop = 0; };
  $('tchapBack').onclick = () => { T.classList.remove('chapters-open'); SFX.ui(); focus('tchap'); };
  $('tnew').onclick = () => { T.classList.add('confirming'); $('tconfirm').hidden = false; SFX.ui(); focus('tnewNo'); };
  $('tnewNo').onclick = () => { T.classList.remove('confirming'); $('tconfirm').hidden = true; focus('tnew'); };
  $('tnewYes').onclick = () => { try { localStorage.removeItem('qb-save'); localStorage.removeItem('qb-arrive'); sessionStorage.removeItem('qb-from-flash'); sessionStorage.setItem('qb-autostart', '1'); } catch (e) { }
    if (location.hash && location.hash !== '#') location.hash = ''; else location.reload(); };
  // after New game: straight into the opening, no second press
  try { if (sessionStorage.getItem('qb-autostart')) { sessionStorage.removeItem('qb-autostart'); setTimeout(() => { if (G.phase === 'title') begin(); }, 300); } } catch (e) { }
}
// title: this mission's card, plus the chapter select
document.querySelector('#count .lbl').textContent = MW ? 'BROUGHT OUT' : TG ? 'YOUR HOURS' : 'DOWN';
document.querySelector('#count .lbl').hidden = $('cnt').hidden = (!MW || HR) && !TG; // she doesn't keep a tally, so there's nothing to show
if (TG) $('cnt').textContent = SAVE.hours;
$('tkick').textContent = (() => { try { const f = sessionStorage.getItem('qb-from-flash'); if (f) { sessionStorage.removeItem('qb-from-flash'); return (f === 'coldopen' ? 'Fifty days earlier · ' : 'Back to before · ') + MD.kicker; } } catch (e) { } return MD.kicker; })(); $('tsub').textContent = MD.sub; $('tblurb').textContent = MD.blurb;
// the chapter select is a tram map: three lines, each place a stop
$('chapters').innerHTML = [['H', 'The Hero', 'Act One', '#b5483a', 'coldopen ox berth ff2 medals midwatch struck'], ['E', 'The Exile', 'Act Two · Harbor', '#d9a441', 'harbor terra outpost landing escape'], ['R', 'The Return', 'Act Three', '#7f6aa8', 'paper files hour assembly price keel keeper reckoning eight'],
  ['F', 'The Floor', 'Meridian', '#3f8f8a', 'meridian lowmarket spine hull vaults'], ['S', 'Side work', 'The tug and contracts', '#7d8a8f', 'tug orbit depot run daily outworks']].map(([b, name, sub, c, ks]) =>
  `<div class="tline" style="--lc:${c}"><div class="tname"><i>${b}</i><div>${name}<small>${sub}</small></div></div><div class="stops">` +
  ks.split(' ').map(k => {
    const m = MISSIONS[k], [top, nm] = m.label.includes(' · ') ? m.label.split(' · ') : ['', m.label], nx = exileNext(), ex = EXILE.some(c => c.k === k);
    const tag = ex ? (exileDone(k) ? 'done' : nx && nx.k === k ? 'next' : '') : '';
    return `<a href="#${k}" class="ch${k === MISSION ? ' on' : ''}${tag ? ' ' + tag : ''}${/^(coldopen|ff\d)$/.test(k) ? ' flash' : ''}"><b>${nm}</b><span>${tag === 'next' ? 'next in the story' : tag === 'done' ? 'done' : /^(The Drop|The Exile|Meridian)$/.test(top) ? '' : top}</span></a>`; }).join('') + '</div></div>').join('');

