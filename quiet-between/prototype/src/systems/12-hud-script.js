// ---------------------------------------------------------------- HUD + script
const capEl = $('cap'), hintEl = $('hint'), objEl = $('obj');
const queue = []; let capT = 0, capCur = null;
// who: '' = Tender's narration (italic), 'TENDER' spoken, 'NAME~' radio, 'NAME!' hostile
// lines from one say() share a group: a scene's later lines start their stale clock only when the line before them shows,
// so long scenes play out in full; separate chatter that waits too long behind them is still dropped
let sayGrp = 0;
function say(...lines) { const grp = ++sayGrp; for (const l of lines) { const o = typeof l === 'string' ? { who: '', text: l } : { ...l }; o.at = G.t; o.grp = grp; if (o.text) REC.prep(o.who, o.text); queue.push(o); } }
// a new fight starts: drop chatter that has gone stale so lines stay on the beat they belong to
function flushStale(age = 5) { for (let i = queue.length - 1; i >= 0; i--) if (!queue[i].fn && G.t - queue[i].at > age) queue.splice(i, 1); }
const L = (who, text, extra = {}) => ({ who, text, ...extra });
function updateCaptions(dt) {
  if (capCur) { capT -= dt; if (capT <= 0) { if (REC.talking) REC.hush(.12); if (G.radioOn) { G.radioOn = false; SFX.squelch(); } for (const q of queue) if (q.grp === capCur.grp) q.at = G.t; /* a long line mustn't make the one after it stale */ capCur = null; capEl.classList.remove('on'); capT = -.25; } return; }
  if (capT < 0) { capT += dt; return; }
  let n = queue.shift(); while (n && !n.fn && !n.keep && n.at !== undefined && G.t - n.at > 9) n = queue.shift(); if (!n) return;
  for (const q of queue) if (q.grp === n.grp) q.at = G.t; // the rest of this scene is still on its beat
  if (n.fn) { n.fn(); return; }
  capCur = n; capT = (n.dur || clamp(1.6 + n.text.length * .052, 2, 7)) / (1 + Math.max(0, queue.filter(q => q.grp !== n.grp && q.text).length - 1) * .35) /* hurry for a backlog of chatter; never through a conversation */ * ({ s: 1.6, n: 1, f: .72 }[(typeof SET !== 'undefined' && SET.capSpeed) || 'n'] || 1);
  { const d = REC.speak(n.who, n.text); if (d) capT = Math.max(d + .22, Math.min(capT, d + .9)); } // a recorded line keeps its caption up exactly as long as she's saying it
  const radio = n.who.endsWith('~'), hostile = n.who.endsWith('!'), who = n.who.replace(/[~!]$/, '');
  capEl.className = 'on' + (n.who ? '' : ' narr');
  capEl.innerHTML = (who ? `<span class="who ${radio ? 'radio' : hostile ? 'hostile' : ''}" style="--sc:${speakerHue(who)}">${who}${radio ? ' · RADIO' : ''}</span>` : '') + n.text;
  if (radio) SFX.radio(); G.radioOn = radio;
  if (!G.input && G.phase === 'play' && n.text) capEl.innerHTML += `<i class="go">${COARSE ? '\u25b8' : 'Enter \u25b8'}</i>`; // a scene can be read at your own speed: tap the line, or Enter
}
function capCut() { if (capCur) capT = Math.min(capT, .02); } // whoever's talking stops, now
function capNext() { if (!capCur || !capCur.text || G.paused || G.choosing || G.input || G.phase !== 'play') return false; capT = Math.min(capT, .02); return true; }
capEl.addEventListener('pointerdown', e => { if (capNext()) { e.preventDefault(); e.stopPropagation(); } });
addEventListener('keydown', e => { if (e.code === 'Enter' && !e.repeat) capNext(); });
// each speaker keeps one colour all game: the same name always hashes to the same hue (Tender's is lantern amber)
function speakerHue(w) { if (w === 'TENDER') return '#f0a840'; let h = 0; for (const c of w) h = (h * 31 + c.charCodeAt(0)) % 360; return `hsl(${h},62%,72%)`; }
const captionsBusy = () => !!capCur || queue.length > 0;
let hintTimer = 0;
function hint(text, t = 4) { hintEl.textContent = text; const ob = $('obj'); hintEl.style.top = ''; if (ob && ob.offsetHeight) hintEl.style.top = Math.max(hintEl.offsetTop, ob.offsetTop + ob.offsetHeight + 7) + 'px'; /* under the objective, however many lines it runs to */ hintEl.classList.add('on'); hintTimer = t; }
function objective(t) { objEl.textContent = t; }
function bigCount(n) { return; // (no tally on screen: Tender doesn't count)
  const words = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty'];
  const el = $('bigcount'); el.textContent = (words[n] || n) + '.'; el.classList.add('on'); clearTimeout(bigCount.t); bigCount.t = setTimeout(() => el.classList.remove('on'), 1100);
  $('cnt').textContent = n; SFX.count();
}
// choices: buttons for thumbs, number keys on a keyboard
function choose(q, opts) {
  G.input = false; G.choosing = opts; $('chq').textContent = q; const box = $('chopts'); box.innerHTML = '';
  opts.forEach((o, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'opt'; b.innerHTML = `<span>${i + 1}</span>${o.text}`;
    b.onclick = e => { e.stopPropagation(); if (G.choosing !== opts) return; $('choice').hidden = true; G.choosing = null; G.input = true; SFX.ui(); o.fn && o.fn(); }; box.appendChild(b); });
  $('choice').hidden = false;
}
addEventListener('keydown', e => { if (!G.choosing) return; const n = parseInt(e.key, 10); if (n >= 1 && n <= G.choosing.length) $('chopts').children[n - 1].click(); });
let PAD_ON = false; function GP_ON() { return PAD_ON; } // set by the controller module while a pad is in use
// the names of the controls, for whatever she's being played with; a controller swaps these in (systems/61-controller.js)
const KEY = COARSE ? { atk: 'STRIKE', lamp: 'LASER', sh: 'SHOVE', dg: 'DODGE', use: 'USE', move: 'The left thumb moves', look: 'drag the right side to look', sprint: 'SPRINT', pause: 'II', pick: 'Tap an answer', lookUp: 'Drag down to look up' }
  : { atk: 'J', lamp: 'R', sh: 'K', dg: 'Space', use: 'E', move: 'WASD moves', look: 'drag the mouse to look', sprint: 'Shift', pause: 'Esc', pick: '1–4 picks an answer', lookUp: 'Drag the mouse down to look up' };

