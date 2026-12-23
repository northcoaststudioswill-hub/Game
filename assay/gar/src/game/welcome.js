// The first thing a playtester sees, before the desk: what this is, what is in this build, what is broken,
// what is coming, and how to hold it. It is a note from the people making the game, not a page of the
// book, so it speaks plainly and puts no new words in Kael's mouth.
import { BUILD } from './ui.js';

const TABS = ['Welcome', 'In this build', 'Known bugs', 'The road ahead', 'Controls'];

// honest, and short enough to read
const BUGS = [
  ['Faces', 'The rank and file share a handful of faces. The named people (Petra, Oswin, Thorne, Merrow, Corin, the Sisters Vey, Lucan and the rest) have their own.'],
  ['After the Ford', 'Newer and rougher than the first half. The boots (hold jump to fly, from the vent stack on) are new; the Assayer and the Auditor\'s Blade wear them too.'],
  ['After the Ford', 'Five nights are walked between the fights (the Island, the Lamp, the Dais, the Cloak, the Last Night). On the night of the Lamp he asks and looks, then names one of them at the fire; a wrong name costs him. On the two crept nights he can throw a pebble to draw a lamp off, the wheel, the pole and the page are held, and tents and crates hide him. Straight after the Keep, the Pinning: her own champion, who has the boots too.'],
  ['Loading', 'The first memory takes a few seconds to open on slower machines. Its name stays on the screen while it builds.'],
  ['Sound', 'Browsers start sound only after a key, a click or a tap. A pad press alone may not be enough: click once if the room is silent.'],
  ['Saves', 'Accounts and runs live in this browser only. A private window, or clearing site data, starts over. A run saves at the start of each day: leaving mid-fight replays that day.'],
  ['Length', 'A whole run, night one to the Pinning, is long (an hour or more). Save and leave from the pause menu, and continue from the ledger.'],
];

// the canon calendar: what is open now, then what is next and later. Nothing here is dated.
const ROAD = [
  { when: 'Now', what: 'Playable in this build', items: ['Night one: the Pairing', 'Day three: the camp, walked', 'Days four to eighteen: the war for the river', 'Day nineteen: the Ford, and Vant', 'After the Ford, in the same run: five nights walked, the Standard, the Lamp, the Assayer, the vent stack, the Valley, the Keep and the Pinning', 'Accounts on this device, and a run that saves each day', 'Eight memories from before, in the room and on the ring', 'The fourth ring remembered, and the landing behind the painted line', 'Music and sound through all of it'] },
  { when: 'Next', what: 'Finishing what is here', items: ['The camp at ease: sitting, eating, sleeping poses', 'Faces of their own for more of the cadets'] },
  { when: 'Later', what: 'The rest of the Assay', items: ['The days between the set pieces, walked and fought', 'The arrival and the sorting'] },
  { when: 'Throughout', what: 'Alongside the pages', items: ['More memories from before, each bringing a power into the runs', 'A theme of its own for each new page', 'Rebinding keys and buttons', 'Lighter settings for older machines and phones'] },
];

// the same list for thumbs
const TAPS = { Walk: 'Left thumb, slid', 'Look, talk, use': 'CUT, or tap its slip', 'Next line': 'Tap', 'Open the ledger at the desk': 'CUT at the desk', 'Move through a menu': 'Drag', 'Take, choose': 'Tap', 'Close the ledger, back': 'Tap Close', 'Leave a memory': 'Tap Leave, at the top', 'Controls list': 'Pause', 'Sound on or off': 'Pause, then Sound' };

export function welcome(ui, { onBegin, onSound = null, again = false }) {
  let el = document.getElementById('welcome');
  if (!el) {
    const st = document.createElement('style');
    st.textContent = `
      #welcome{position:fixed;inset:0;z-index:40;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 40%,rgba(20,16,12,.62),rgba(10,8,6,.92));opacity:0;transition:opacity .5s;pointer-events:auto}
      #welcome.show{opacity:1}
      #welcome .wc{width:min(880px,94vw);height:min(640px,92vh);display:grid;grid-template-rows:auto auto 1fr auto;box-sizing:border-box;border:1px solid #8d7f62;background:linear-gradient(180deg,var(--paper),var(--paper2));color:var(--ink);box-shadow:0 18px 60px rgba(0,0,0,.7);transform:rotate(-.3deg)}
      #welcome header{padding:18px 26px 6px;display:flex;align-items:baseline;gap:14px;flex-wrap:wrap}
      #welcome header h1{margin:0;font-weight:500;letter-spacing:.22em;font-size:clamp(18px,2.6vw,26px)}
      #welcome header .b{font:600 11px ui-monospace,monospace;letter-spacing:.16em;opacity:.7}
      #welcome header .pt{margin-left:auto;font:700 11px ui-monospace,monospace;letter-spacing:.2em;color:var(--red);border:2px double var(--red);padding:2px 8px;transform:rotate(3deg)}
      #welcome nav{display:flex;gap:2px;padding:0 22px;border-bottom:1px solid rgba(29,24,18,.5);overflow-x:auto}
      #welcome nav button{background:none;border:0;border-bottom:3px solid transparent;padding:8px 10px 6px;font:600 11px ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:inherit;opacity:.6;cursor:pointer;white-space:nowrap}
      #welcome nav button.on{opacity:1;border-bottom-color:var(--gilt)}
      #welcome .body{overflow:auto;padding:14px 26px 10px;font-size:15px;line-height:1.6}
      #welcome .body p{margin:0 0 10px;max-width:68ch}
      #welcome .body h3{margin:12px 0 4px;font:600 11px ui-monospace,monospace;letter-spacing:.18em;text-transform:uppercase;opacity:.75}
      #welcome .body ul{margin:0 0 8px;padding-left:18px}#welcome .body li{margin:2px 0}
      #welcome table{border-collapse:collapse;width:100%;font-size:14px}
      #welcome td{padding:5px 8px 5px 0;border-bottom:1px dotted rgba(29,24,18,.45);vertical-align:top}
      #welcome td:first-child{white-space:nowrap;font:600 11px/1.9 ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase;opacity:.75;width:1%}
      #welcome .road{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
      #welcome .road>div{border-top:3px solid var(--ink);padding-top:6px;font-size:13.5px;line-height:1.45}
      #welcome .road>div.now{border-top-color:var(--gilt)}
      #welcome .road b{display:block;font:700 12px ui-monospace,monospace;letter-spacing:.2em;text-transform:uppercase}
      #welcome .road i{display:block;font-size:12px;opacity:.7;margin-bottom:4px}
      #welcome .road ul{padding-left:15px}
      #welcome .ctl2{display:grid;grid-template-columns:1fr auto auto;gap:10px 14px;align-items:center;font:500 12.5px/1.25 ui-monospace,Menlo,monospace;letter-spacing:.03em}
      #welcome .ctl2 .h{font-weight:700;letter-spacing:.16em;text-transform:uppercase;font-size:11px;opacity:.75;border-bottom:1px solid rgba(29,24,18,.4);padding-bottom:3px}
      #welcome footer{display:flex;align-items:center;gap:14px;padding:10px 26px 16px;border-top:1px solid rgba(29,24,18,.35);flex-wrap:wrap}
      #welcome footer .go{font-size:13px;padding:9px 18px;display:inline-flex;gap:10px;align-items:center;background:var(--ink);color:var(--paper)}
      #welcome footer .nav{font:500 11px ui-monospace,monospace;letter-spacing:.08em;opacity:.75}
      #welcome footer .snd{margin-left:auto;font:600 11px ui-monospace,monospace;letter-spacing:.1em}
      #welcome footer .snd.off{color:var(--red)}
      @media (max-height:520px){#welcome .wc{height:96vh}#welcome header{padding:10px 20px 2px}#welcome header h1{font-size:17px}#welcome nav{padding:0 16px}#welcome nav button{padding:7px 10px 6px;flex:none}#welcome .body{padding:10px 20px 14px;font-size:13.5px;line-height:1.5}#welcome .body p{max-width:none;margin-bottom:7px}#welcome footer{padding:7px 20px 9px}#welcome footer .go{padding:10px 26px}#welcome .road>div{font-size:12.5px}#welcome .ctl2{gap:7px 14px}}
      #welcome .body{-webkit-mask-image:linear-gradient(#000 calc(100% - 20px),transparent);mask-image:linear-gradient(#000 calc(100% - 20px),transparent)}
      #welcome footer .snd{cursor:pointer;padding:8px 0}
      @media (max-width:640px){#welcome .road{grid-template-columns:1fr 1fr}#welcome .ctl2{font-size:11.5px}}`;
    document.head.appendChild(st);
    el = document.createElement('div'); el.id = 'welcome'; document.body.appendChild(el);
  }
  const W = { i: 0, el, open: true, begin: onBegin, snd: null };
  const draw = () => {
    const tch = ui.mode === 'touch', K0 = tch ? 'On a phone' : 'Keyboard';
    const m = ui.mode, pad = m === 'pad', B = (a, mode) => ui.btn(a, mode);
    const go = pad ? '<span class="k pa A">A</span>' : m === 'touch' ? '' : '<span class="k m">ENTER</span>';
    const page = [
      // 0: welcome
      `<p><b>Thank you for playing.</b> This is an early, playable slice of <i>Sootborn: The Assay</i>, a fighting roguelite with a story told between the fights.</p>
       <p>The Assay is fifty days of war games in a valley, fought by the children of the Houses for rank. Kael comes from Cinderwell, the city under the rock, and he is in the Assay under another man's name: Edric Sorrel, Clerk of the Count, House Violet.</p>
       <p>You start in Sorrel's room on the fourth ring of the Spire. Walk it. Things in the room open <b>memories from before</b>, of Cinderwell and the people he left there. Each one you finish brings a power back into the fights. When you are ready, open the <b>ledger</b> on the desk and begin a run: one memory of the whole Assay, from the Pairing on night one, through Vant at the Ford on day nineteen, to the Pinning on the last day. It saves at the start of every day. If Kael falls for good, the run ends and you are back at the desk with what you unlocked.</p>
       <p>It is a playtest, so things are rough. The <b>Known bugs</b> tab lists what we already know about. Anything else you find, or any moment you were lost, is exactly what we want to hear. <code>PLAYTEST.md</code> beside the game lists what to try and what to write down.</p>`,
      // 1: scope
      `<h3>The run · night one to the last day</h3>
       <ul><li><b>Night one, the Pairing.</b> Dorian teaches the moves one at a time, then you fight him for real.</li>
       <li><b>Day three, the camp.</b> Walked, not fought: talk to House Violet, take the wood off Thorne, work the pump, light the fire.</li>
       <li><b>Days four to eighteen, the war for the river.</b> A choice of path each day: battles, raids and duels against House Teal.</li>
       <li><b>Night eighteen, the camp.</b> The fire, or the watch.</li>
       <li><b>Day nineteen, the Ford.</b> Vant, the boss duel.</li>
       <li><b>Night twenty-five, the Island.</b> Crept: the vent stack on Teal's island.</li>
       <li><b>Day twenty-six, the Standard.</b> The Sisters Vey.</li>
       <li><b>Night twenty-eight, the Lamp.</b> Ask and look round the camp, then name one of them at the fire. Corin Ashby.</li>
       <li><b>Day thirty-one, the Assayer.</b> Halden Voss, on his boots, after a night on the dais. Then the vent stack, and the boots are Kael's.</li>
       <li><b>Day forty, the Valley.</b> Flight, in the battle for the valley.</li>
       <li><b>The last day, the Keep and the Pinning.</b> Lucan Aurel, then the Auditor's Blade, with the night of the cloak and the last night before them.</li></ul>
       <h3>Saving</h3>
       <ul><li>Accounts: each person playing on this device can keep their own ledger (switch, rename or delete them from the ledger's Accounts button).</li>
       <li>The run saves at the start of every day. Pause, then <b>Save and leave</b>, and pick it up later with <b>Continue the run</b> in the ledger.</li></ul>
       <h3>Between the fights</h3>
       <ul><li>A memory to carry, which changes how Kael fights, or bread to heal. Two doors where the war can go.</li></ul>
       <h3>The room and the ring</h3>
       <ul><li>Eight memories from before, each a short played scene: the First Fire, Last Bell, the Table, No Gloves, the Seat Knife, the Line, Lift Zero, and Seren and the Line (played as Seren).</li>
       <li><b>The fourth ring, remembered.</b> Eleven doors, the bell, Sable's stall, the painted line. Eight things on it each give the nights he walked it as a clerk, one night at a time, with a choice in most of them. The ring keeps count of what it has noticed.</li>
       <li><b>Behind the painted line.</b> A door no clerk uses, and the people who turn the Spire's own valves.</li>
       <li><b>Three things to do with his hands:</b> the count at the pipe with Kestrel Dray, the seized wheel, and the Array board's copy of the Count on the table in his room.</li></ul>
       <h3>Practice · not recorded</h3>
       <ul><li>The forms (the lessons on Dorian), the Ford alone (Vant), and an endless brawl with Teal cadets.</li></ul>
       <h3>Not in this build</h3>
       <ul><li>The arrival and the sorting. See <b>The road ahead</b>.</li></ul>`,
      // 2: known bugs
      `<p>We know about these. No need to report them, unless one stops you playing.</p>
       <table>${BUGS.map(([w, t]) => `<tr><td>${w}</td><td>${t}</td></tr>`).join('')}</table>`,
      // 3: roadmap
      `<p>The Assay is fifty days long. This build covers the season from the first night to the last day, set piece by set piece. What is still to come, and what we are working on alongside it:</p>
       <div class="road">${ROAD.map((r, k) => `<div class="${k ? '' : 'now'}"><b>${r.when}</b><i>${r.what}</i><ul>${r.items.map(x => `<li>${x}</li>`).join('')}</ul></div>`).join('')}</div>
       <p style="margin-top:12px;font-size:13px;opacity:.75">Nothing here is dated, and the order can change after a playtest.</p>`,
      // 4: controls, keyboard and Xbox side by side
      `<div class="ctl2"><span class="h">In a fight</span><span class="h">${K0}</span><span class="h">Xbox pad</span>
       ${[['move', 'Move'], ['strike', 'Cut (×3 chain) · hold: heavy'], ['kick', 'Kick (×3) · hold: boot'], ['jump', 'Jump'], ['dodge', 'Dash'], ['guard', 'Tap: parry · hold: guard'], ['hook', 'Hook line · up close: ram'], ['heavy', 'Wide cut'], ['butt', 'Throw or headbutt'], ['breach', 'Breach (half reserve)'], ['eleven', 'ELEVEN (full reserve)'], ['pause', 'Pause']]
          .map(([a, l]) => `<span>${l}</span><span>${a === 'move' && tch ? 'Left thumb, slid' : B(a, tch ? 'touch' : 'keyboard')}</span><span>${B(a, 'pad')}</span>`).join('')}
       <span class="h" style="margin-top:8px">Out of a fight</span><span class="h" style="margin-top:8px">${K0}</span><span class="h" style="margin-top:8px">Xbox pad</span>
       ${[['Walk', B('move', 'keyboard'), B('move', 'pad')], ['Look, talk, use', B('strike', 'keyboard'), `${B('strike', 'pad')} or <span class="k pa A">A</span>`], ['Next line', '<span class="k m">ENTER</span>', '<span class="k pa A">A</span>'],
          ['Open the ledger at the desk', '<span class="k m">ENTER</span>', '<span class="k pa A">A</span>'], ['Move through a menu', '<span class="k w">WASD</span>', '<span class="k st">L</span>'], ['Take, choose', '<span class="k m">ENTER</span>', '<span class="k pa A">A</span>'],
          ['Close the ledger, back', '<span class="k">C</span>', '<span class="k pa B">B</span>'], ['Leave a memory', '<span class="k w">ESC</span>', '<span class="k st">☰</span>'], ['Controls list', '<span class="k w">TAB</span>', '<span class="k st">⧉</span>'], ['Sound on or off', '<span class="k">M</span>', 'Pause, then Sound']]
          .map(([l, k, p]) => `<span>${l}</span><span>${tch ? TAPS[l] || '' : k}</span><span>${p}</span>`).join('')}</div>
       <p style="margin-top:10px;font-size:13px">Checked with an Xbox pad in Chrome and Edge. Touch works on phones and tablets.</p>`,
    ][W.i];
    el.innerHTML = `<div class="wc">
      <header><h1>SOOTBORN · THE ASSAY</h1><span class="b">Build ${BUILD}</span><span class="pt">PLAYTEST</span></header>
      <nav>${TABS.map((t, k) => `<button data-i="${k}" class="${k === W.i ? 'on' : ''}">${t}</button>`).join('')}</nav>
      <div class="body">${page}</div>
      <footer><button class="btn go" id="wGo">${again ? 'Back to the room' : 'Begin'}${go}</button>
        <span class="nav">${pad ? '<span class="k st">L</span> left and right: tabs · up and down: read on' : m === 'touch' ? 'Tap a tab' : '<span class="k w">A</span><span class="k w">D</span> or the arrows: tabs · <span class="k w">W</span><span class="k w">S</span>: read on'}</span>
        <span class="snd"></span></footer></div>`;
    el.querySelectorAll('nav button').forEach(b => b.onclick = () => W.tab(+b.dataset.i));
    el.querySelector('#wGo').onclick = () => W.close(); el.querySelector('.snd').onclick = () => W.heard && onSound?.();
    W.snd = null;
  };
  W.tab = (i) => { const n = TABS.length; i = ((i % n) + n) % n; if (i === W.i) return; W.i = i; ui.sfx?.('page'); draw(); };
  W.scroll = (dy) => { const b = el.querySelector('.body'); if (b) b.scrollTop += dy; };
  W.redraw = () => { const top = el.querySelector('.body')?.scrollTop || 0; draw(); el.querySelector('.body').scrollTop = top; };
  // the sound line: on, off, or waiting for the browser's first gesture
  W.sound = (on, running) => {
    const T = ui.mode === 'touch', s = on ? (running ? (T ? 'Sound on · tap to mute' : 'Sound on · M to mute') : T ? 'Tap once for sound' : 'Press a key or click once for sound') : T ? 'Sound off · tap to turn it on' : 'Sound off · M to turn it on';
    W.heard = running; if (s === W.snd) return; W.snd = s; const e = el.querySelector('.snd'); if (e) { e.textContent = s; e.classList.toggle('off', on && !running); }
  };
  W.close = () => { if (!W.open) return; W.open = false; ui.sfx?.('ok'); el.classList.remove('show'); setTimeout(() => { el.style.display = 'none'; }, 500); W.begin?.(); };
  draw(); el.style.display = 'grid'; requestAnimationFrame(() => el.classList.add('show'));
  return W;
}
