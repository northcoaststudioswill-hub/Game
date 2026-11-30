// ---------------------------------------------------------------- allies
function spawnAlly(name, o, x, z) {
  o.name = o.name || name;
  const h = humanoid(o); const a = { name, h, x, z, y: 0, yaw: Math.PI, state: 'idle', phase: 0, speed: 0, cd: rnd(0, 1), down: false, script: false, follow: o.follow };
  h.root.position.set(x, 0, z); allies.push(a); return a;
}
var deryaA;
if (OX) {
spawnAlly('LEDGER', { suit: 0x39485a, trim: 0x1f2630, visor: 0x7fb4ff, stripe: 0xd8e4f0, weapon: 'gun', follow: [1.1, 1.6] }, 1, .8 - 1.5);
spawnAlly('QUILL', { suit: 0x3f5064, trim: 0x232b36, visor: 0x7fb4ff, stripe: 0xd8e4f0, weapon: 'bar', follow: [-1.1, 1.5] }, -1, .8 - 1.5);
deryaA = spawnAlly('DERYA', { suit: 0x1e6a6a, trim: 0x203034, visor: 0x40fff0, stripe: 0xff6a3a }, 0, -69.5); deryaA.yaw = 0; deryaA.static = true;

}
$('start').disabled = false; $('start').textContent = MD.go;
// title: this mission's card, plus the chapter select
document.querySelector('#count .lbl').textContent = MW ? 'BROUGHT OUT' : TG ? 'YOUR HOURS' : 'COUNT';
if (TG) $('cnt').textContent = SAVE.hours;
$('tkick').textContent = MD.kicker; $('tsub').textContent = MD.sub; $('tblurb').textContent = MD.blurb;
$('chapters').innerHTML = ['ox', 'berth', 'medals', 'midwatch', 'struck', 'meridian', 'lowmarket', 'spine', 'hull', 'vaults', 'tug', 'orbit', 'depot', 'harbor', 'terra', 'landing', 'outworks', 'run', 'daily'].map(k => [k, MISSIONS[k]]).map(([k, m]) => `<a href="#${k}" class="ch${k === MISSION ? ' on' : ''}">${m.label}</a>`).join('');

