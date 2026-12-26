// Title card: the letters throw real shadows, on the real clock. Owner: Doyle.
import { G, emit } from './state.js';
import { unlock, sfx } from './sound.js';
import { clearInput } from './input.js';
export function initTitle() {
  const T = document.getElementById('title'), st = document.createElement('style');
  st.textContent = `#title{pointer-events:auto;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;background:radial-gradient(ellipse at 50% 45%,#f4ecd9f2 0,#f4ecd9c0 38%,#f4ecd900 75%);transition:opacity .7s;font-family:"Saira Condensed","Arial Narrow","Roboto Condensed",sans-serif;padding:env(safe-area-inset-top) 16px env(safe-area-inset-bottom)}
#title.off{opacity:0;pointer-events:none}#title h1{margin:0;font-family:"Saira Stencil One","Arial Black",Impact,sans-serif;text-transform:uppercase;font-weight:400;font-size:clamp(58px,15vw,176px);line-height:.88;color:#fdf8ea;letter-spacing:.01em;}
@media(orientation:portrait){#title h1{font-size:27vw;width:min-content;line-height:.92}}
#title p{margin:clamp(22px,5vh,48px) 0 0;font-size:clamp(18px,2.4vw,25px);color:#2b1f4a}#title button{margin-top:22px;pointer-events:none;border:0;border-radius:3px;background:#d8412f;color:#fdf8ea;font:inherit;font-size:22px;padding:11px 34px 13px}
#title small{margin-top:20px;font:400 17px "Saira Condensed","Arial Narrow",sans-serif;color:#54467a;max-width:min(34em,80vw);line-height:1.5}`;
  document.head.append(st);
  const mk = (t, s, p = T) => { const e = document.createElement(t); e.textContent = s; p.append(e); return e; }, h = mk('h1', 'Long Noon'), again = G.save?.seen && Object.keys(G.save.seen).length > 0;
  mk('p', G.report?.headline || G.awayLine || 'The sun does not set. It circles.'); mk('button', again ? 'Go back out' : 'Step into the shade'); mk('small', matchMedia('(pointer:coarse)').matches ? 'Left thumb walks. Right thumb cuts and dodges.' : 'WASD to walk. Click to cut, right click for heavy. Space to dodge. E to use. R to drink.');
  const cast = () => { if (G.mode !== 'title') return; const s = [], L = innerWidth < 600 ? 22 : 44; for (let i = 1; i <= L; i++) s.push(`${(G.sun.dx * i * 1.1).toFixed(1)}px ${(G.sun.dy * i * 0.75).toFixed(1)}px 0 #4a3a78`); h.style.textShadow = s.join(','); setTimeout(cast, 1000); }; setTimeout(cast, 30);
  const go = e => { if (G.mode !== 'title') return; if (e.type === 'keydown' && /^(Tab|F\d+|Alt|Control|Meta)/.test(e.key)) return; e.preventDefault?.(); unlock(); sfx('start'); G.mode = 'play'; T.className = 'off'; clearInput(); emit('play'); setTimeout(() => { T.style.display = 'none'; }, 800); removeEventListener('keydown', go); };
  T.addEventListener('pointerdown', go); addEventListener('keydown', go);
}
