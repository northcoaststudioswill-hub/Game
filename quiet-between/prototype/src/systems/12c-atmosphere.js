// ---------------------------------------------------------------- the look and feel that is The Quiet Between's own
// Amber lamps in cold steel: the grade splits every frame into cool shadows and warm lights (the post chain's `tone`).
// Places announce themselves once, quietly, in the corner: a rule, a name, and where it is.
// Story moments close the frame to a letterbox.
// And the quiet itself: stand still for a while, out of a fight, and the instruments fade until there's only her and the room.
const ATMO_WHERE = () => OX ? 'The Patient Ox · ore hauler' : TG ? 'The Second Opinion · salvage tug' : HB ? 'Harbor · the surface' : MW ? 'Lowmarket · Meridian' : BH ? 'The forward cap · Meridian' : ST ? 'Meridian' : MF ? 'The Floor · Meridian' : '';
const ATMO_UI = { seen: {}, last: '', t: 0, quiet: 0 };
function feelTick(dt) {
  if (G.phase !== 'play') { document.body.classList.remove('cutting', 'quiet'); return; }
  // letterbox for story moments
  document.body.classList.toggle('cutting', !!G.cut);
  // a place card, the first time she walks into a named room
  const key = roomKey(player.x, player.z), r = ROOMS[key];
  if (r && r.name && key !== ATMO_UI.last && !ATMO_UI.seen[key] && !G.cut) { ATMO_UI.seen[key] = 1;
    let el = $('roomCard'); if (!el) { el = document.createElement('div'); el.id = 'roomCard'; document.body.appendChild(el); }
    el.innerHTML = `<b></b><span></span>`; el.firstChild.textContent = r.name; el.lastChild.textContent = ATMO_WHERE(); el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); }
  if (key) ATMO_UI.last = key;
  // the quiet: still, safe, nobody speaking for six seconds
  const still = typeof MANNER !== 'undefined' && MANNER.still > 6 && (!G.enc || G.enc.done) && !queue.length && !capCur && !G.paused && !G.panelOpen;
  document.body.classList.toggle('quiet', !!still);
}
setTimeout(() => TICKS.push(feelTick), 0);
