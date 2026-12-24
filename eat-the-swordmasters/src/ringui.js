// Every panel and strip that belongs to the ring. ringside.js decides; this draws. The styles are here too, so index.html stays small.
import { holdOn } from './input.js';
import { MASTERS, BLADES, TECHS, LESSONS, ENEMIES, HUNTER } from './data.js';
import { INKCOL } from './rigs.js';
import { phrase, match, fusesOf } from './ring.js';
import { TRIAL, shelf } from './trials.js';
import { ODDS, giftName, giftDesc, isMaster } from './table.js';
import { pack, unpack } from './replay.js';
import { PAPERS, BORDERS, SHAPES, copyText, copyPicture } from './album.js';
import { nameOf } from './ringside.js';
const NS = 'http://www.w3.org/2000/svg',
  $ = (id) => document.getElementById(id),
  hex = (n) => '#' + (n >>> 0).toString(16).padStart(6, '0'),
  cap = (s) => s[0].toUpperCase() + s.slice(1);
export const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
export const el = (t, c, s) => {
  const e = document.createElement(t);
  if (c) e.className = c;
  if (s != null) e.textContent = s;
  return e;
};
const ICON = {
  play: 'M12 6l28 18-28 18z', pause: 'M12 7h8v34h-8zM28 7h8v34h-8z', back: 'M32 8L16 24l16 16zM12 8v32', on: 'M16 8l16 16-16 16zM36 8v32',
  photo: 'M6 14h10l4-6h8l4 6h10v26H6zM24 19a8 8 0 1 0 .1 0',
  reed: 'M10 44V26q0-10 8-14l4-8 2 8q10 4 8 16l-6 8v8M24 14l18 4-18 2M20 14h1', toad: 'M6 36q-2-16 8-20 0-8 6-6 4 0 4 5 0-5 4-5 6-2 6 6 10 4 8 20zM12 28q12 8 24 0M18 15h1M30 15h1',
  abbot: 'M24 42C6 42 6 14 24 6c18 8 18 36 0 36zM24 6v36M14 14l6 26M34 14l-6 26', cook: 'M8 20h32l-3 20H11zM4 20h40M16 14q-4-4 0-8M24 14q-4-4 0-8M32 14q-4-4 0-8',
  thread: 'M16 6a6 6 0 1 0 .1 0M32 6a6 6 0 1 1-.1 0M8 42q0-20 8-22t8 22q0-22 8-22t8 22', puppet: 'M24 16a6 6 0 1 0 .1 0M14 30h20v12H14zM10 4l8 26M38 4l-8 26M24 2v12',
  lamp: 'M16 14h16l4 8-4 18H16l-4-18zM24 4v10M24 20q6 6 0 14-6-8 0-14z', moth: 'M24 10v32M24 18Q10 2 4 14t18 14M24 18Q38 2 44 14T26 28M24 30q-12 0-14 10M24 30q12 0 14 10M20 8l-4-6M28 8l4-6',
  first: 'M12 44V6h6v20h14v18M18 34h14M12 6l6-4', pell: 'M8 42L34 14M12 44l26-28M30 10l10 10M36 6l6 6', hat: 'M4 36h40M12 36V14h24v22',
}; // prettier-ignore
export function icon(k) {
  const s = document.createElementNS(NS, 'svg'),
    p = document.createElementNS(NS, 'path');
  s.setAttribute('viewBox', '0 0 48 48');
  s.setAttribute('aria-hidden', 'true');
  p.setAttribute('d', ICON[k] || ICON.hat);
  s.append(p);
  return s;
}
const PIP = { gold: 'a blow you can parry', red: 'a red one', feint: 'a pretend one', shot: 'something thrown', wave: 'a ring', zone: 'red marks on the ground' }; // prettier-ignore
const pips = (L) => {
  const b = el('span', 'phr');
  L.forEach((k) => b.append(el('i', k)));
  b.setAttribute('aria-label', L.map((k) => PIP[k]).join(', then '));
  return b;
};
const marks = (L) => {
  const b = el('span', 'mks');
  L.forEach((v) => b.append(el('i', v ? 'on' : '')));
  b.setAttribute('aria-label', `${L.filter(Boolean).length} of 3 marks`);
  return b;
};
const CSS = `
#rg,#bk,#ro,#rt{align-items:center;justify-content:center;background:color-mix(in srgb,var(--ink) 58%,transparent)}
#rg .in,#bk .in{width:min(1080px,100%);height:min(680px,100%);background:var(--cream);box-shadow:inset 0 0 0 4px var(--cream),inset 0 0 0 6px var(--ink),7px 7px 0 var(--ink);display:grid;grid-template-rows:auto minmax(0,1fr) auto;grid-template-columns:minmax(0,1fr)}
.rh{display:flex;gap:6px;align-items:stretch;padding:14px 16px 0;flex-wrap:wrap}.rh button{font:400 19px/1 Dela,Impact;padding:12px 14px 15px;min-height:46px;color:var(--ink)}.rh button[aria-pressed=true]{background:var(--ink);color:var(--cream)}.rh button:hover:not([aria-pressed=true]){background:var(--gold)}.rh .x{margin-left:auto;font:700 17px Familjen;background:none;border:3px solid var(--ink)}.rh button.nu::after{content:'new';font:700 13px Familjen;background:var(--red);color:var(--cream);padding:1px 6px;margin-left:7px;vertical-align:3px}
.rb{overflow:auto;touch-action:pan-y;padding:16px 20px;border-top:4px solid var(--ink);margin:0 16px;scrollbar-width:thin;overscroll-behavior:contain}
.rf{display:flex;gap:12px;align-items:center;padding:12px 18px 18px;border-top:4px solid var(--ink);margin:0 16px}.rf p{flex:1;font-size:16px;font-weight:600;line-height:1.3;min-width:0}.rf .btn{white-space:nowrap}
.rb h3{font:400 19px Dela,Impact;margin:0 0 8px}.rb section+section{margin-top:18px}.duo2{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:0 26px}
.whos{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px}.who{display:grid;justify-items:center;text-align:center;gap:4px;padding:8px 5px 9px;border:3px solid var(--ink);background:#fff;font-weight:700;font-size:14px;line-height:1.15;align-content:start}.who svg{width:46px;height:46px;fill:none;stroke:var(--ink);stroke-width:3.4;stroke-linejoin:round;stroke-linecap:round}.who u{text-decoration:none;font-weight:600;font-size:13px;opacity:.75}.who[aria-pressed=true]{background:var(--c)}.who:hover{background:color-mix(in srgb,var(--c) 45%,#fff)}.who[aria-pressed=true]:hover{background:var(--c)}
.chs{display:flex;flex-wrap:wrap;gap:6px}.ch{border:3px solid var(--ink);background:#fff;padding:7px 11px;min-height:44px;font-weight:650;font-size:15px;line-height:1.15}.ch[aria-pressed=true]{background:var(--ink);color:var(--cream)}.ch.f[aria-pressed=true]{background:#5b2a9d}.ch:hover:not([aria-pressed=true]){background:var(--gold)}.note{font-size:15px;line-height:1.35;opacity:.86;margin:8px 0 0}
.phr{display:inline-flex;gap:5px;align-items:center;vertical-align:middle}.phr i{width:16px;height:16px;border-radius:50%;background:var(--gold);border:3px solid var(--ink);flex:none}.phr .red{border-radius:0;background:var(--red);rotate:45deg;scale:.86;margin:0 2px}.phr .feint{background:none;border-style:dashed}.phr .shot{width:11px;height:11px}.phr .wave{background:none;border-color:#d89400;box-shadow:inset 0 0 0 3px var(--cream),0 0 0 2px var(--ink)}.phr .zone{border-radius:0;background:var(--red);height:9px;width:18px;border-width:2px}

.kv{display:inline-flex;gap:8px;align-items:center;margin-right:18px;min-height:26px}.mks{display:inline-flex;gap:4px}.mks i{width:15px;height:15px;border:3px solid var(--ink);rotate:45deg;background:#fff}.mks .on{background:var(--gold)}
.tr{display:grid;gap:7px}.tri{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:1px 12px;align-items:center;text-align:left;border:3px solid var(--ink);background:#fff;padding:8px 14px 9px;min-height:48px;width:100%}.tri b{font-size:17px}.tri span:not(.mks){font-size:14.5px;grid-column:1;line-height:1.25}.tri .mks{grid-column:2;grid-row:1/3}.tri[aria-pressed=true]{background:var(--gold)}.tri:hover:not(:disabled):not([aria-pressed=true]){background:color-mix(in srgb,var(--gold) 35%,#fff)}.tri:disabled{opacity:.62;cursor:default;background:none;border-style:dashed}.rb .lock{font-size:15px;font-weight:600;opacity:.8}
.tl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 22px}.tl section+section{margin-top:0}
.mkl{display:grid;gap:5px;font-weight:600;font-size:15px}.mkl p{display:flex;gap:11px;align-items:center;line-height:1.2}.mkl .mks i{margin:0}.mkl .nu .mks .on{background:var(--red)}.mkl .nu{background:var(--gold);padding:3px 8px 3px 0}
#ro{align-items:flex-end;background:linear-gradient(to top,color-mix(in srgb,var(--ink) 60%,transparent),transparent 70%)}#ro .in{width:min(880px,100%);background:var(--cream);box-shadow:inset 0 0 0 4px var(--cream),inset 0 0 0 6px var(--ink),7px 7px 0 var(--ink);padding:22px 26px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px 26px;align-items:start}#ro h2{font-size:clamp(28px,4.4vw,44px);background:var(--ink);color:var(--cream);width:max-content;max-width:100%;padding:.06em .36em .18em}#ro .ln{font-size:19px;font-weight:600;line-height:1.35}#ro .st{font-size:15px;font-weight:600;opacity:.8}#ro .l{display:grid;gap:10px}#ro .r{display:grid;gap:8px;min-width:210px}#ro .btn{width:100%}#ro .btn:hover,#ro .btn:focus-visible{transform:none}#ro .btn.sm{min-height:44px;font-size:16px;padding:8px 16px;background:none;color:var(--ink);border:3px solid var(--ink)}#ro .btn.sm:hover,#ro .btn.sm:focus-visible{background:var(--gold)}
#rt{align-items:center;background:linear-gradient(to bottom,transparent,color-mix(in srgb,var(--ink) 58%,transparent) 62%)}#rt .in{width:min(1080px,100%);display:grid;gap:14px;max-height:100%;overflow:auto;touch-action:pan-y;grid-template-columns:minmax(0,1fr);padding:2px 10px 10px 2px}#rt .tp{display:flex;gap:10px 16px;align-items:center;flex-wrap:wrap}#rt h2{background:var(--ink);color:var(--cream);padding:.06em .36em .18em;font-size:clamp(25px,3.8vw,42px)}#rt .tp p{background:var(--cream);padding:6px 12px;font-weight:600;font-size:15px}#rtc{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}.crs{background:var(--cream);box-shadow:inset 0 0 0 4px var(--cream),inset 0 0 0 6px var(--ink),7px 7px 0 var(--ink);padding:18px 18px 20px;display:grid;gap:9px;align-content:start;text-align:left;transition:transform .12s,background .12s}.crs:hover,.crs:focus-visible{background:#fff;transform:translateY(-6px)}.crs h3{font:400 21px/1.08 Dela,Impact}.crs .tag{font-size:13px;font-weight:700;text-transform:none;background:var(--ink);color:var(--cream);padding:2px 9px;width:max-content}.crs .tag.odd{background:var(--red)}.crs .tag.gf{background:var(--gold);color:var(--ink)}.crs b{font-size:17px;line-height:1.15}.crs p{font-size:15px;line-height:1.3}.crs .ics{display:flex;gap:8px}.crs .ics span{background:var(--c);width:58px;height:58px;display:grid;place-items:center;border:3px solid var(--ink)}.crs .ics svg{width:42px;height:42px;fill:none;stroke:var(--ink);stroke-width:3.6;stroke-linejoin:round;stroke-linecap:round}
.fgt{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 14px;align-items:center;border-bottom:3px solid var(--ink);padding:9px 0}.fgt b{font-size:17px;line-height:1.2}.fgt span{font-size:14.5px;opacity:.8;grid-column:1}.fgt .bs{grid-column:2;grid-row:1/3;display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}.sb{border:3px solid var(--ink);background:#fff;padding:6px 12px;min-height:44px;font-weight:700;font-size:15px}.sb:hover,.sb:focus-visible{background:var(--gold)}
.ths{display:flex;flex-wrap:wrap;gap:14px}.ths figure{display:grid;gap:6px;justify-items:start}.ths img{height:120px;border:3px solid var(--ink);display:block}
.code{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px}.code textarea{font:500 15px/1.35 ui-monospace,Menlo,monospace;border:3px solid var(--ink);background:#fff;color:var(--ink);padding:9px 11px;height:64px;resize:none;user-select:text;-webkit-user-select:text;width:100%;border-radius:0;touch-action:pan-y}.code .btn{min-height:44px}.msg{font-weight:700;font-size:15px;min-height:20px;margin-top:6px}.msg.bad{color:#b3142a}
#tape{position:fixed;z-index:21;left:50%;transform:translateX(-50%);bottom:clamp(8px,2vh,18px);width:min(900px,calc(100vw - 20px));background:var(--ink);color:var(--cream);padding:9px 14px 11px;display:grid;gap:5px}#tape .tp-n{position:absolute;left:0;bottom:100%;background:var(--cream);color:var(--ink);font-size:20px;padding:4px 14px 8px;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#tape.peek{width:auto;display:flex;align-items:center;gap:14px;background:none;padding:0;left:auto;right:20px;transform:none}#tape.peek .tp-n{position:static}#tape.peek .tpb{background:var(--ink);padding:0 18px}
.tp-r{display:flex;align-items:center;gap:4px;flex-wrap:wrap}.tpb{min-height:44px;min-width:44px;padding:0 11px;font-weight:700;font-size:15px;display:inline-flex;align-items:center;gap:8px;justify-content:center;color:var(--cream)}.tpb:hover,.tpb:focus-visible{background:var(--red)}.tpb svg{width:22px;height:22px;fill:currentColor;stroke:currentColor;stroke-width:3;stroke-linejoin:round}.tp-t{margin-left:auto;font-weight:700;font-size:15px;font-variant-numeric:tabular-nums;padding:0 8px}
.tp-l{position:relative;height:30px}.tp-l input{position:absolute;inset:0;width:100%;height:30px;margin:0;accent-color:var(--gold);cursor:pointer;opacity:1;background:none;-webkit-appearance:none;appearance:none}.tp-l input::-webkit-slider-runnable-track{height:6px;background:color-mix(in srgb,var(--cream) 38%,transparent)}.tp-l input::-webkit-slider-thumb{-webkit-appearance:none;width:14px;height:28px;margin-top:-11px;background:var(--cream);border:0;border-radius:0}.tp-l input::-moz-range-track{height:6px;background:color-mix(in srgb,var(--cream) 38%,transparent)}.tp-l input::-moz-range-thumb{width:14px;height:28px;background:var(--cream);border:0;border-radius:0}.tp-k{position:absolute;left:7px;right:7px;top:0;bottom:0}.tp-k i{position:absolute;width:3px;margin-left:-1px;bottom:19px;height:7px;background:var(--gold)}.tp-k .hurt{background:var(--red);bottom:auto;top:19px;height:7px}.tp-k .slip{background:#7de3ff}.tp-k .break,.tp-k .kneel,.tp-k .dead,.tp-k .phase{height:11px;width:5px;background:#fff}
body[data-tape] :is(.tb,#t-pause,#boss,#free,#nub,#prog){visibility:hidden}body[data-tape=on] #ban,body[data-panel=ph] #tape{display:none}body[data-tape]:not([data-view=fight]) :is(#hud,#floats,#chain){visibility:hidden}
#coach{position:fixed;z-index:11;left:50%;transform:translateX(-50%);bottom:clamp(10px,3vh,26px);width:min(560px,calc(100vw - 24px));pointer-events:none;display:grid;gap:4px;justify-items:center}#coach canvas{width:100%;height:58px;opacity:.97;background:var(--ink)}#coach b{font:400 20px Dela,Impact;background:var(--cream);padding:3px 13px 6px;visibility:hidden}#coach b.on{visibility:visible}#coach b.yes{background:var(--gold)}#coach b.bad{background:var(--red);color:var(--cream)}
#dril{position:fixed;z-index:12;top:clamp(10px,2.4vw,24px);left:50%;transform:translateX(-50%);display:flex;background:var(--ink);color:var(--cream);align-items:stretch;max-width:calc(100vw - 20px)}#dril button{white-space:nowrap;min-height:46px;min-width:44px;padding:0 13px;font-weight:700;font-size:15px;color:var(--cream)}#dril button:hover,#dril button:focus-visible{background:var(--red)}#dril .mid{display:flex;align-items:center;justify-content:center;gap:10px;min-width:150px;background:var(--cream);color:var(--ink);font-weight:700;font-size:15px;padding:0 12px}#dril .mid u{text-decoration:none;font-size:13px;white-space:nowrap}
body[data-panel=rt] #vit{visibility:hidden}body[data-drill] :is(#boss,#prog,#vit,#t-pause){visibility:hidden}
.bub{position:fixed;z-index:9;left:0;top:0;pointer-events:none;background:var(--cream);border:4px solid var(--ink);padding:7px 14px 9px;font-weight:650;font-size:17px;line-height:1.2;max-width:min(270px,60vw);animation:pop .16s cubic-bezier(.2,1.6,.5,1)}
#toast{position:fixed;z-index:46;left:50%;top:clamp(12px,8vh,70px);transform:translateX(-50%);background:var(--gold);color:var(--ink);padding:10px 18px 12px;font-weight:650;font-size:16.5px;line-height:1.3;max-width:min(560px,calc(100vw - 24px));box-shadow:inset 0 0 0 3px var(--gold),inset 0 0 0 5px var(--ink)}
#duo{position:fixed;z-index:10;left:0;right:0;top:clamp(12px,2.4vw,24px);display:flex;justify-content:space-between;padding:0 clamp(12px,2.4vw,30px);pointer-events:none}#duo div{width:min(400px,40vw);display:grid;gap:5px}#duo i,#duo u{display:block;height:24px;background:var(--ink);padding:4px;position:relative}#duo i::after{content:'';display:block;height:100%;background:#7a3bd0;width:calc(100%*var(--v,1))}#duo .dh1 i::after{background:#23c7c0;margin-left:auto}#duo u{height:13px;width:70%;padding:3px}#duo u::after{content:'';display:block;height:100%;background:var(--gold);width:calc(100%*var(--v,0))}#duo .dh1 u{margin-left:auto}#duo .dh1 u::after{margin-left:auto}#duo span{display:flex;gap:6px}#duo .dh1 span{justify-content:flex-end}#duo em{width:17px;height:17px;border:4px solid var(--ink);border-radius:50%;background:var(--cream)}#duo em.on{background:var(--red)}body[data-two] :is(#ouch,#vit,#boss,#prog){visibility:hidden}
#gst{position:absolute;bottom:0;height:100%;width:4px;background:#fff;top:0}
#ph{padding:0;background:#120820}#ph .in{width:100%;height:100%;display:grid;grid-template-columns:minmax(0,1fr) 330px}#ph .st{position:relative;display:grid;place-items:center;min-width:0;min-height:0;margin:18px;touch-action:none;cursor:grab}#ph .st canvas,#ph .st img{display:block;max-width:100%;max-height:100%;box-shadow:0 0 0 2px #000}#ph .st img{-webkit-touch-callout:default;user-select:auto;-webkit-user-select:auto;cursor:default;touch-action:auto;object-fit:contain}
#ph .opts{background:var(--cream);padding:18px 18px 16px;overflow:auto;touch-action:pan-y;display:grid;gap:13px;align-content:start}#ph h2{font-size:28px}#ph h3{font:400 16px Dela,Impact;margin-bottom:5px}#ph .sw{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}#ph .sw button{height:46px;border:3px solid var(--ink);padding:0;display:flex;overflow:hidden}#ph .sw button i{flex:1;height:100%}#ph .sw button[aria-pressed=true]{outline:4px solid var(--red);outline-offset:1px}#ph input[type=text]{font:700 16px Familjen;border:3px solid var(--ink);background:#fff;color:var(--ink);padding:9px 11px;width:100%;min-height:46px;border-radius:0;user-select:text;-webkit-user-select:text}#ph .say{font-size:15px;font-weight:600;line-height:1.35}#ph .row{gap:8px}#ph .btn{font-size:17px;min-height:46px;padding:9px 16px}#ph .btn:hover,#ph .btn:focus-visible{transform:none}
@media(max-width:760px){.duo2,.tl{grid-template-columns:minmax(0,1fr);gap:16px}.duo2>div+div,.tl section+section{margin-top:0}#rg,#bk{padding:8px}#rg .in,#bk .in{height:100%}.rh{padding:9px 9px 0;gap:3px}.rh button{font-size:15px;padding:10px 9px 13px}.rh .x{font-size:15px}.rb{margin:0 9px;padding:13px 8px}.rf{margin:0 9px;padding:10px 6px 12px;gap:8px}.rf p{font-size:14.5px}.whos{grid-template-columns:repeat(auto-fill,minmax(92px,1fr))}#ro{padding:10px 10px 14px}#ro .in{grid-template-columns:minmax(0,1fr);padding:18px 18px;gap:12px}#ro .r{min-width:0;grid-template-columns:repeat(2,minmax(0,1fr))}#ro .r .btn:first-child{grid-column:1/3}#rtc{grid-template-columns:minmax(0,1fr);gap:11px}.crs{padding:12px 14px;gap:5px 10px}.crs h3{font-size:18px}.crs .ics{display:none}.crs p{font-size:14.5px}.crs b{font-size:16px}.fgt{grid-template-columns:minmax(0,1fr)}.fgt .bs{grid-column:1;grid-row:auto;justify-content:flex-start;margin-top:4px}#tape{padding:7px 8px 8px}.tpb{padding:0 9px;font-size:14.5px}.tp-t{font-size:13.5px;padding:0 4px}#ph .in{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) minmax(0,auto)}#ph .st{margin:10px}#ph .opts{max-height:46vh;padding:12px;gap:10px}#ph h2{display:none}#ph .sw{grid-template-columns:repeat(7,1fr)}#dril .mid{min-width:112px;padding:0 6px}#dril button{padding:0 10px;font-size:14.5px}#coach{bottom:auto;top:74px}#coach b{font-size:17px}#coach canvas{height:48px}}
@media(max-height:480px){#rg,#bk{padding:6px 10px}#rg .in,#bk .in{height:100%}.rh{padding:7px 9px 0}.rh button{font-size:15px;padding:7px 11px 10px;min-height:44px}.rb{padding:10px 8px;margin:0 9px}.rf{margin:0 9px;padding:6px 6px 9px}.rf p{font-size:14.5px}.tl{grid-template-columns:repeat(2,minmax(0,1fr))}.duo2{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}#ro{padding:8px 12px 10px}#ro .in{padding:12px 18px;gap:6px 20px;grid-template-columns:minmax(0,1fr) auto}#ro h2{font-size:24px}#ro .ln{font-size:16px}#ro .r{min-width:0;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}#ro .l{gap:6px}#ro .btn{font-size:15px;min-height:44px;padding:6px 12px}#rt .in{gap:8px}#rtc{grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.crs{padding:11px 13px 13px;gap:4px}.crs .ics{display:none}.crs h3{font-size:16px}.crs b{font-size:15px}.crs p{font-size:14px;line-height:1.22}#rt h2{font-size:22px}#rt .tp p{font-size:14px;padding:4px 9px}#ph .in{grid-template-columns:minmax(0,1fr) 270px;grid-template-rows:minmax(0,1fr)}#ph .st{margin:8px}#ph .opts{max-height:none;padding:10px;gap:8px}#ph h2{display:none}#ph .sw{grid-template-columns:repeat(4,1fr)}#ph .sw button{height:44px}#coach{top:14px;bottom:auto;left:10px;transform:none;width:max(180px,calc(50vw - 186px))}#coach canvas{height:44px}#coach b{font:700 14.5px/1.2 Familjen;padding:4px 8px}#tape .tp-n{font-size:16px}}
@media(prefers-reduced-motion:reduce){.bub{animation:none}}
`;
export class Panels {
  constructor(R) {
    this.R = R;
    const s = el('style');
    s.textContent = CSS;
    document.head.append(s);
    for (const [id, html] of [
      ['rg', '<div class="in"><div class="rh"></div><div class="rb"></div><div class="rf"></div></div>'],
      ['bk', '<div class="in"><div class="rh"></div><div class="rb"></div><div class="rf"></div></div>'],
      ['ro', '<div class="in"><div class="l"></div><div class="r"></div></div>'],
      ['rt', '<div class="in"><div class="tp"></div><div id="rtc"></div></div>'],
      ['ph', '<div class="in"><div class="st"></div><div class="opts"></div></div>'],
    ]) {
      const p = el('section', 'panel');
      p.id = id;
      p.innerHTML = html;
      document.body.append(p);
    }
    this.tab = 'duel';
    this.pick = { foes: [], blade: null, techs: null, mut: null, lesson: {}, hard: 1, rude: 0 };
    this.pr = { who: null, str: 0, speed: 1, ph: 1 };
    this.seen = {};
  }
  get c() {
    return this.R.c;
  }
  q(id, s) {
    return $(id).querySelector(s);
  }
  btn(c, t, f, o = {}) {
    const b = el('button', c, t);
    b.onclick = (e) => {
      this.c.A.play(o.snd || 'ui');
      f(e);
    };
    if (o.on != null) b.setAttribute('aria-pressed', !!o.on);
    if (o.first) b.dataset.first = 1;
    return b;
  }
  // ------------------------------------------------------------ the ring itself
  open(tab) {
    const R = this.R,
      g = R.g;
    if (!R.met().length) return;
    if (tab) this.tab = tab;
    else if (R.isNew && ['trials', 'table', 'two'].includes(R.isNew)) this.tab = R.isNew;
    R.isNew = null;
    R.via = this.tab === 'table' ? 'longtable' : 'ring';
    if (!this.pick.foes.length) this.pick.foes = [g.pref.foe && R.met().includes(g.pref.foe) ? g.pref.foe : R.met()[0]].filter(Boolean); // prettier-ignore
    if (!R.met().includes(this.pr.who)) this.pr.who = this.pick.foes[0] || R.met()[0];
    this.ring();
    this.c.show('rg');
  }
  shut() {
    this.c.show(null);
  }
  ring() {
    const R = this.R,
      H = this.q('rg', '.rh'),
      B = this.q('rg', '.rb'),
      tabs = [['duel', 'Duel'], ['drill', 'Practice'], ['trials', 'Trials'], ['table', 'The long table'], ['two', 'Two people']].filter(([k]) => k === 'duel' || k === 'drill' || R.has(k)); // prettier-ignore
    if (!tabs.some(([k]) => k === this.tab)) this.tab = 'duel';
    H.replaceChildren(
      ...tabs.map(([k, n]) =>
        this.btn('', n, () => ((this.tab = k), this.ring(), this.focus('rg', k)), { on: k === this.tab, first: k === this.tab }),
      ),
      this.btn('x', 'Back', () => this.shut()),
    );
    H.querySelectorAll('button').forEach((b, i) => tabs[i] && (b.dataset.tab = tabs[i][0]));
    const top = this.was === this.tab ? B.scrollTop : 0;
    this.was = this.tab;
    this['tab_' + this.tab](B, this.q('rg', '.rf'));
    B.scrollTop = top;
  }
  focus(id, k) {
    const b = $(id).querySelector(`[data-tab="${k}"]`);
    if (b && this.c.device() !== 'touch') b.focus({ preventScroll: true });
  }
  // redraw without losing your place
  redo(f) {
    const a = document.activeElement,
      L = [...$('rg').querySelectorAll('button')],
      i = L.indexOf(a);
    f();
    this.ring();
    const b = $('rg').querySelectorAll('button')[i];
    if (b && this.c.device() !== 'touch') b.focus({ preventScroll: true });
  }
  whos(sel, multi, f) {
    const R = this.R,
      g = el('div', 'whos');
    for (const k of R.met()) {
      const b = this.btn('who', null, () => this.redo(() => f(k)), { on: sel.includes(k) });
      b.style.setProperty('--c', hex(INKCOL[k] ?? 0xffc400));
      b.append(icon(k), el('span', '', nameOf(k)), el('u', '', R.spared(k) ? '' : 'from memory'));
      if (R.spared(k)) b.lastChild.remove();
      g.append(b);
    }
    return g;
  }
  body() {
    const F = this.R.found(),
      P = this.pick;
    if (!F.blades.includes(P.blade)) P.blade = this.c.led().blade;
    P.techs = (P.techs || F.techs).filter((k) => F.techs.includes(k));
    if (!P.techs.includes('cut')) P.techs.unshift('cut');
    P.mut = Object.fromEntries(Object.keys(P.mut || {}).filter((k) => F.muts.some((m) => m.id === k)).map((k) => [k, 1])); // prettier-ignore
    P.lesson = Object.fromEntries(Object.keys(P.lesson || {}).filter((k) => F.lessons.includes(k)).map((k) => [k, 1])); // prettier-ignore
    const m = (this.c.led().mast || {})[P.blade] || {};
    return { blade: P.blade, know: m.lv || 0, form: m.form || 0, techs: P.techs.slice(), tech: P.techs[P.techs.length - 1], mut: { ...P.mut }, lesson: { ...P.lesson }, fork: { ...P.fork } }; // prettier-ignore
  }
  chips(L, on, f, c = '') {
    const g = el('div', 'chs');
    for (const [k, n, d] of L) {
      const b = this.btn('ch ' + c, n, () => this.redo(() => ((this.tellK = d), f(k))), { on: on(k) });
      if (d) b.title = d;
      g.append(b);
    }
    return g;
  }
  sec(t, ...k) {
    const s = el('section');
    s.append(el('h3', '', t), ...k.filter(Boolean));
    return s;
  }
  tab_duel(B, foot) {
    const R = this.R,
      P = this.pick,
      F = R.found(),
      p = this.body(),
      n = Object.keys(P.mut).length;
    const L = el('div'),
      Q = el('div'),
      duo = el('div', 'duo2');
    L.append(
      this.sec('Who', this.whos(P.foes, true, (k) => {
        const i = P.foes.indexOf(k);
        i < 0 ? P.foes.push(k) : P.foes.splice(i, 1);
        if (P.foes.length > 4) P.foes.shift();
      }), P.foes.length > 1 ? el('p', 'note', 'All of them, at once.') : null),
      this.sec('How', this.chips([[0, 'Gently'], [1, 'Properly'], [2, 'All the way']], (k) => P.hard === k, (k) => (P.hard = k)),
        P.foes.length > 1 ? this.chips([[0, 'They take turns'], [1, 'Nobody waits']], (k) => P.rude === k, (k) => (P.rude = k)) : null),
    ); // prettier-ignore
    Q.append(
      this.sec('Your sword', this.chips(F.blades.map((k) => [k, BLADES[k].name.replace(/^The /, ''), BLADES[k].desc]), (k) => P.blade === k, (k) => (P.blade = k))),
      F.techs.length > 1 ? this.sec('Your arts', this.chips(F.techs.map((k) => [k, TECHS[k].name, TECHS[k].desc]), (k) => P.techs.includes(k), (k) => {
        if (k === 'cut') return;
        P.techs = P.techs.includes(k) ? P.techs.filter((q) => q !== k) : [...P.techs, k];
      })) : null,
      F.lessons.length ? this.sec('What you were taught', this.chips(F.lessons.map((k) => [k, LESSONS[k].name, LESSONS[k].desc]), (k) => P.lesson[k], (k) => (P.lesson[k] ? delete P.lesson[k] : (P.lesson[k] = 1)))) : null,
      F.muts.length ? this.sec('What you have grown', this.chips([...F.muts.map((m) => [m.id, m.name, m.desc])], (k) => P.mut[k], (k) => (P.mut[k] ? delete P.mut[k] : (P.mut[k] = 1)), 'f')) : el('p', 'note', 'What you grow on the stair can be worn here too, once you have grown it.'),
    ); // prettier-ignore
    duo.append(L, Q);
    B.replaceChildren(duo);
    [...Q.children].forEach((q) => q === null && q.remove());
    const f = fusesOf(P.mut),
      h = match(p),
      many = P.foes.length,
      say = !many ? 'Pick somebody.' : this.tellK && this.tellK.length ? this.tellK : `${n ? `${n} grown${f ? `, ${f} of them grown together` : ''}. ` : ''}${h > 0.2 ? 'They will bring as much as you do.' : 'One sword each, and nothing else.'}`; // prettier-ignore
    this.tellK = null;
    const go = this.btn('btn', 'Step in', () => {
      if (!P.foes.length) return;
      R.set({ pref: { ...R.g.pref, foe: P.foes[0] } });
      R.duel({ foes: P.foes.slice(), p, hard: P.hard, rude: P.rude });
    }, { snd: 'ok' }); // prettier-ignore
    go.disabled = !many;
    foot.replaceChildren(el('p', '', say), go);
  }
  tab_drill(B, foot) {
    const R = this.R,
      P = this.pr,
      d = P.who === 'pell' ? HUNTER : MASTERS[P.who],
      L = this.list(P.who),
      g = el('div', 'chs');
    if (!L.some((q) => q.i === P.str)) P.str = L[0].i;
    for (const q of L) {
      const b = this.btn('ch', null, () => this.redo(() => (P.str = q.i)), { on: P.str === q.i });
      b.append(pips(phrase(q.s)));
      g.append(b);
    }
    const all = this.btn('ch', 'All of it', () => this.redo(() => (P.str = -1)), { on: P.str === -1 });
    const a = el('div'),
      b = el('div'),
      duo = el('div', 'duo2');
    a.append(
      this.sec(
        'Who',
        this.whos([P.who], false, (k) => ((P.who = k), (P.str = 0))),
      ),
    );
    b.append(
      this.sec('Which one, again and again', g, all),
      this.sec('How fast', this.chips([[0.5, 'Half'], [0.75, 'Three quarters'], [1, 'Full']], (k) => P.speed === k, (k) => (P.speed = k))),
    ); // prettier-ignore
    all.style.marginTop = '6px';
    const key = el('p', 'note');
    for (const [k, t] of [['gold', 'parry'], ['red', 'dash'], ['feint', 'pretend'], ['shot', 'thrown'], ['wave', 'a ring'], ['zone', 'leave']]) {
      const q = el('span', 'kv');
      q.append(pips([k]), t);
      key.append(q);
    } // prettier-ignore
    b.append(key);
    duo.append(a, b);
    B.replaceChildren(duo);
    foot.replaceChildren(el('p', '', 'Nobody gets hurt. You are shown when you pressed, and when you should have.'), this.btn('btn', `Ask ${d.name.replace(/^(The|Mother|Old|Little|Auntie) /, (m) => (m === 'The ' ? 'the ' : m))}`, () => R.drillWith(P.who, { ...P, p: { ...this.body(), mut: {}, lesson: {} } }), { snd: 'ok' })); // prettier-ignore
  }
  // everything they know that can be asked for by itself
  list(k) {
    const d = k === 'pell' ? HUNTER : MASTERS[k] || ENEMIES[k];
    return d.strings.map((s, i) => ({ s, i })).filter(({ s }) => !s.c && !s.opener && !s.steps.some((q) => q.light && !q.shape && s.steps.length === 1)); // prettier-ignore
  }
  tab_trials(B, foot) {
    const R = this.R,
      S = shelf(R.g.got, R.met()),
      box = el('div', 'tl'),
      cur = this.tri && S.flatMap((r) => r.L).find((q) => q.t.id === this.tri && q.open) ? this.tri : (S.flatMap((r) => r.L).find((q) => q.open && !q.marks[0]) || S[0].L[0]).t.id; // prettier-ignore
    this.tri = cur;
    for (const r of S) {
      if (!r.open) {
        const prev = S[S.indexOf(r) - 1];
        if (prev.open) box.append(this.sec(r.name, el('p', 'lock', prev.left === 1 ? `One more from ${prev.name} and this is hung up.` : `${cap(['no', 'one', 'two', 'three'][prev.left])} more from ${prev.name} and this is hung up.`))); // prettier-ignore
        continue;
      }
      const L = el('div', 'tr');
      for (const { t, marks: m, open, who } of r.L) {
        const b = this.btn('tri', null, () => this.redo(() => (this.tri = t.id)), { on: t.id === cur });
        b.disabled = !open;
        b.append(el('b', '', t.name), el('span', '', open ? t.say : `Needs ${who.map((k) => (R.met().includes(k) ? '' : 'somebody you have not met')).filter((v, i, A) => v && A.indexOf(v) === i)[0] || ''}`)); // prettier-ignore
        if (open) b.append(marks(m));
        L.append(b);
      }
      box.append(this.sec(r.name, L));
    }
    B.replaceChildren(box);
    const t = TRIAL[cur],
      m = R.g.got[cur] || [0, 0, 0],
      ml = el('div', 'mkl');
    t.marks.forEach((k, i) => {
      const p = el('p');
      p.append(marks([m[i]]), k[0]);
      ml.append(p);
    });
    const best = R.book.best[cur],
      gh = this.btn('ch', 'With your best', () => this.redo(() => R.set({ pref: { ...R.g.pref, ghost: R.g.pref.ghost === 0 ? 1 : 0 } })), { on: R.g.pref.ghost !== 0 }); // prettier-ignore
    ml.style.flex = 1;
    foot.replaceChildren(
      ml,
      ...(best ? [gh] : []),
      this.btn('btn', 'Step in', () => R.trial(cur), { snd: 'ok' }),
    );
  }
  tab_table(B, foot) {
    const R = this.R,
      T = R.meal,
      t = R.g.table,
      F = R.found();
    const P = this.pick;
    if (!F.blades.includes(P.blade)) P.blade = this.c.led().blade;
    const a = el('div');
    a.append(
      el('p', 'ln', 'It goes on until you cannot get up. Every course somebody new sits down, and something about the table is not quite right.'), // prettier-ignore
      this.sec(
        'Your best',
        el(
          'p',
          'lock',
          t.best
            ? `${t.best} ${t.best === 1 ? 'course' : 'courses'}, with ${(BLADES[t.blade] || BLADES.drowned).name}.${t.last != null && t.last !== t.best ? ` Last time, ${t.last}.` : ''}`
            : 'Nobody has laid you a place yet.',
        ),
      ),
    );
    if (T) a.append(this.sec('Where you were', el('p', 'lock', `${T.n} ${T.n === 1 ? 'course' : 'courses'} in, ${T.p.hp} of ${T.p.max} health. Your chair has been kept.`))); // prettier-ignore
    else a.append(this.sec('Bring one sword', this.chips(F.blades.map((k) => [k, BLADES[k].name.replace(/^The /, ''), BLADES[k].desc]), (k) => P.blade === k, (k) => (P.blade = k)))); // prettier-ignore
    B.replaceChildren(a);
    a.firstChild.style.cssText = 'font-size:19px;font-weight:600;margin-bottom:18px;max-width:640px';
    foot.replaceChildren(el('p', '', T ? '' : 'You start with one cut. Everything else is on the table.'));
    if (T)
      foot.append(this.btn('btn alt', 'Leave it', () => this.redo(() => R.set({ table: { ...t, at: null, best: Math.max(t.best || 0, T.n), blade: T.n > (t.best || 0) ? T.p.blade : t.blade } }))), this.btn('btn', 'Go back in', () => R.c.wipe(() => R.cards(T)), { snd: 'ok' })); // prettier-ignore
    else foot.append(this.btn('btn', 'Sit down', () => R.sitDown(P.blade), { snd: 'ok' }));
  }
  tab_two(B, foot) {
    this.R.duo.setup(B, foot, this);
  }
  // ------------------------------------------------------------ the long table, between courses
  table(T) {
    const n = T.n + 1,
      top = this.q('rt', '.tp'),
      odd = T.odd.map((q) => ODDS[q[0]].name.toLowerCase());
    top.replaceChildren(
      el('h2', '', T.n ? `Course ${n}` : 'Sit down'),
      el('p', '', `${T.p.hp} of ${T.p.max} health`),
      ...(odd.length ? [el('p', '', `Still true: ${odd.join(', ')}`)] : []),
      ...(T.gone ? [el('p', '', `Cleared away: ${ODDS[T.gone].name.toLowerCase()}`)] : []),
    );
    $('rtc').replaceChildren(
      ...T.cards.map((cd, i) => {
        const b = el('button', 'crs'),
          flat = [...new Set(cd.foes.flat())],
          M = flat.filter((k) => MASTERS[k] || k === 'pell'),
          o = ODDS[cd.odd],
          ics = el('div', 'ics');
        if (!i) b.dataset.first = 1;
        M.slice(0, 3).forEach((k) => {
          const s = el('span');
          s.style.setProperty('--c', hex(INKCOL[k] ?? 0xffc400));
          s.append(icon(k));
          ics.append(s);
        });
        const count = cd.foes.length;
        const who = M.length ? M.map(nameOf).join(' and ') : [...new Set(flat.map((k) => (ENEMIES[k.split(/[:^]/)[0]] || { name: 'Something' }).name))].join(', '); // prettier-ignore
        if (M.length) b.append(ics);
        b.append(el('h3', '', who));
        if (!M.length || !isMaster(n)) b.append(el('p', '', count === 1 ? 'All at once.' : `In ${['', 'one', 'two', 'three', 'four'][count]} lots${flat.some((k) => /:/.test(k)) ? ', and one of them wears a crown' : ''}.`)); // prettier-ignore
        if (o.id !== 'none') b.append(el('span', 'tag odd', o.once ? 'This course' : 'From now on'), el('b', '', o.name), el('p', '', o.desc)); // prettier-ignore
        b.append(el('span', 'tag gf', 'You get'), el('b', '', giftName(cd.gift)), el('p', '', giftDesc(cd.gift)));
        b.onclick = () => {
          if (!$('rt').classList.contains('on')) return;
          this.c.A.play('ok');
          this.R.takeCard(T, i);
        };
        return b;
      }),
    );
    if (T.n) {
      const q = this.btn('sb', 'Leave the table for now', () => this.R.leave());
      top.append(q);
    }
    this.c.show('rt');
  }
  // ------------------------------------------------------------ how it went
  result(o) {
    const L = this.q('ro', '.l'),
      Q = this.q('ro', '.r'),
      R = this.R,
      { f, r } = o;
    const head = o.table ? (o.table.rec && o.table.n ? 'Your longest yet' : 'You got down') : f.k === 'trial' ? f.name : f.k === 'try' ? (o.won ? (o.beat ? 'Better than they did' : 'You did it too') : 'Not this time') : o.won ? 'Yours' : 'Theirs'; // prettier-ignore
    const kids = [el('h2', 'd', head)];
    if (o.table) kids.push(el('p', 'ln', `${cap(num(o.table.n))} ${o.table.n === 1 ? 'course' : 'courses'}.${!o.table.rec ? ` Your best is ${o.table.was}.` : o.table.was ? ` It was ${o.table.was}.` : ''} Somebody puts a cloth over the rest.`)); // prettier-ignore
    if (o.line) kids.push(el('p', 'ln', o.who ? `“${o.line}”` : o.line));
    if (f.k === 'trial' && !o.won) kids.push(el('p', 'ln', R.c.sim().why === 'late' ? 'Too long.' : R.c.sim().why === 'short' ? 'They went down, but not the way it asks.' : f.sub)); // prettier-ignore
    if (o.marks) {
      const m = el('div', 'mkl');
      o.marks.forEach((q) => {
        const p = el('p', q.nu ? 'nu' : '');
        p.append(marks([q.on]), q.t);
        m.append(p);
      });
      kids.push(m);
    }
    const st = [mmss(r.t), r.hurt ? `hurt for ${Math.round(r.hurt)}` : o.won ? 'never hurt' : '', r.parry ? `${r.parry} ${r.parry === 1 ? 'parry' : 'parries'}` : '', r.streak > 2 ? `${r.streak} in a row` : ''].filter(Boolean); // prettier-ignore
    if (f.k === 'try' && f.best) st.push(`They took ${mmss(f.best.r.t / 60)} and were ${f.best.r.hurt ? `hurt for ${f.best.r.hurt}` : 'never hurt'}`); // prettier-ignore
    kids.push(el('p', 'st', cap(st.join(', ')) + '.'));
    if (o.best) kids.push(el('p', 'st', 'Your best at it so far. It will be there next time, making every move.'));
    if (o.more) kids.push(el('p', 'st', o.more));
    L.replaceChildren(...kids);
    const b = [],
      nx = f.k === 'trial' && o.won ? R.nextTrial(f.id) : null;
    if (nx) b.push(this.btn('btn', `Next: ${nx.name}`, () => R.trial(nx.id), { first: 1, snd: 'ok' }));
    if (o.table) b.push(this.btn('btn', 'Sit down again', () => R.sitDown(o.table.T.p.blade), { first: 1, snd: 'ok' }));
    else b.push(this.btn(nx ? 'btn sm' : 'btn', 'Again', () => R.again(), nx ? {} : { first: 1, snd: 'ok' }));
    if (o.d && R.has('book')) {
      b.push(this.btn('btn sm', 'Watch it', () => R.watch(o.d, { name: f.name, back: () => (R.on = f, R.c.wipe(() => R.leave())) }))); // prettier-ignore
      const k = this.btn('btn sm', 'Keep it', () => {
        k.disabled = true;
        k.textContent = this.R.album && keepIt(R, o.d, f.name) ? 'In the book' : 'Until you leave';
      });
      b.push(k);
    }
    b.push(this.btn('btn sm', 'Back', () => R.leave()));
    Q.replaceChildren(...b);
    this.c.show('ro');
    const ln = L.querySelector('.ln');
    if (o.who && ln) this.c.tale.tell([{ el: ln, who: o.who, text: ln.textContent, wait: 0.25 }], () => 0);
  }
  two(o) {
    const again = this.btn('btn', 'Again', o.again, { first: 1, snd: 'ok' });
    this.q('ro', '.l').replaceChildren(el('h2', 'd', o.head), el('p', 'ln', o.line), el('p', 'st', o.score));
    this.q('ro', '.r').replaceChildren(again, this.btn('btn sm', 'Different swords', () => (this.R.leave(), (this.R.reopen = 'two'))), this.btn('btn sm', 'Back', () => this.R.leave())); // prettier-ignore
    this.c.show('ro');
  }
  // ------------------------------------------------------------ the book
  openBook(msg) {
    this.R.via = 'fights';
    const R = this.R,
      K = R.book,
      B = this.q('bk', '.rb'),
      H = this.q('bk', '.rh'),
      F = this.q('bk', '.rf');
    const h = el('h2', 'd', 'The book of fights');
    h.style.cssText = 'font-size:clamp(22px,3vw,32px);padding:6px 4px 12px';
    H.replaceChildren(
      h,
      this.btn('x', 'Back', () => this.shut(), { first: 1 }),
    );
    const row = (f, kept) => {
      const d = el('div', 'fgt'),
        bs = el('div', 'bs');
      d.append(el('b', '', f.name), el('span', '', `${f.won ? 'Won' : 'Lost'}, ${mmss((f.t || 0) / 60)}, ${f.hurt ? `hurt for ${f.hurt}` : 'never hurt'}`)); // prettier-ignore
      const use = (g) => () => {
        const q = unpack(f.code);
        q.sorry ? this.tell(q.sorry, 1) : g(q);
      };
      bs.append(
        this.btn('sb', 'Watch', use((q) => R.watch(q, { name: f.name }))),
        this.btn('sb', 'Try it', use((q) => R.attempt(q, f.name))),
        this.btn('sb', 'Copy', async () => {
          const ok = await copyText(f.code);
          if (ok) return this.tell(`Copied. ${f.code.length} letters. Whoever pastes it into their book can watch this, or try it.`); // prettier-ignore
          ta.value = f.code;
          ta.focus();
          ta.select();
          this.tell('It would not copy by itself. It is all in the box now: copy it from there.');
        }),
        kept
          ? this.btn('sb', 'Tear out', () => (K.fights.splice(K.fights.indexOf(f), 1), R.keep(), this.openBook()))
          : this.btn('sb', 'Keep', () => (K.recent.splice(K.recent.indexOf(f), 1), K.fights.unshift(f), (K.fights.length = Math.min(K.fights.length, 30)), R.keep(), this.openBook())),
      ); // prettier-ignore
      d.append(bs);
      return d;
    };
    const none = (t) => el('p', 'note', t);
    const code = el('div', 'code'),
      ta = el('textarea');
    ta.placeholder = 'Paste a fight here';
    ta.setAttribute('aria-label', 'Paste a fight here');
    ta.spellcheck = false;
    ta.onkeydown = (e) => e.code !== 'Escape' && e.stopPropagation(); // letters here are letters
    const read = (g) => () => {
      const q = unpack(ta.value);
      if (q.sorry) return this.tell(q.sorry, 1);
      g(q);
    };
    const two = el('div');
    two.style.cssText = 'display:grid;gap:6px';
    two.append(
      this.btn(
        'sb',
        'Watch it',
        read((q) => R.watch(q, { name: titleOf(q) })),
      ),
      this.btn(
        'sb',
        'Try to beat it',
        read((q) => R.attempt(q, titleOf(q))),
      ),
    );
    code.append(ta, two);
    this.ms = el('p', 'msg');
    B.replaceChildren(
      this.sec('Somebody else’s', code, this.ms),
      this.sec(
        'Kept',
        ...(K.fights.length ? K.fights.map((f) => row(f, 1)) : [none('Nothing yet. Anything below can be kept.')]),
      ),
      ...(K.pics.length ? [this.sec('Pictures', this.thumbs(K))] : []),
      this.sec('Lately', ...(K.recent.length ? K.recent.map((f) => row(f, 0)) : [none('The next fight you have will be written down here.')])), // prettier-ignore
    );
    F.replaceChildren(el('p', '', 'A fight is kept as what was pressed, so it is short enough to send. If the rules change later, old ones may stop agreeing with themselves. You will be told.')); // prettier-ignore
    if (msg) this.tell(msg);
    this.c.show('bk');
  }
  thumbs(K) {
    const g = el('div', 'ths');
    K.pics.forEach((p) => {
      const f = el('figure'),
        i = new Image();
      i.src = p.src;
      i.alt = p.title || 'A picture';
      f.append(i, this.btn('sb', 'Take down', () => (K.pics.splice(K.pics.indexOf(p), 1), this.R.keep(), this.R.c.shore().build(), this.openBook()))); // prettier-ignore
      g.append(f);
    });
    return g;
  }
  tell(t, bad) {
    if (!this.ms) return this.toast(t);
    this.ms.className = 'msg' + (bad ? ' bad' : '');
    this.ms.textContent = t;
    this.ms.scrollIntoView({ block: 'nearest' });
    this.c.say(t);
  }
  sorry(t) {
    $('bk').classList.contains('on') ? this.tell(t, 1) : this.toast(t);
  }
  toast(t) {
    let e = $('toast');
    if (e) e.remove();
    e = el('div', '', t);
    e.id = 'toast';
    e.setAttribute('role', 'status');
    document.body.append(e);
    clearTimeout(this.tt);
    this.tt = setTimeout(() => e.remove(), 4200);
  }
  // ------------------------------------------------------------ in a fight
  clear() {
    for (const k of ['coach', 'dril', 'gst']) {
      const e = $(k);
      if (e) e.remove();
    }
    (this.bubs || []).forEach((b) => b.e.remove());
    this.bubs = [];
    delete document.body.dataset.drill;
  }
  bubble(who, text, T = 1.7) {
    if (!who || !text) return;
    this.bubs = this.bubs || [];
    const old = this.bubs.find((b) => b.who === who);
    if (old) (old.e.remove(), this.bubs.splice(this.bubs.indexOf(old), 1));
    const e = el('div', 'bub', text);
    document.body.append(e);
    this.bubs.push({ e, who, T });
  }
  drill(f) {
    const P = this.pr,
      bar = el('div'),
      strip = el('div'),
      L = this.list(f.who),
      set = () => {
        const R = f.s.tw;
        R.str = f.str;
        const sim = this.c.sim();
        sim.R.str = f.str;
        sim.R.ph = (L.find((q) => q.i === f.str) || { s: {} }).s.p || 1;
        P.str = f.str;
        P.speed = f.speed;
        mid.replaceChildren(...(f.str < 0 ? ['All of it'] : [pips(phrase(L.find((q) => q.i === f.str).s))]));
        sp.textContent = { 0.5: 'Half speed', 0.75: 'Three quarters', 1: 'Full speed' }[f.speed];
      },
      turn = (n) => {
        const O = [...L.map((q) => q.i), -1];
        f.str = O[(O.indexOf(f.str) + n + O.length) % O.length];
        set();
      },
      mid = el('div', 'mid'),
      sp = this.btn('', '', () => ((f.speed = f.speed === 1 ? 0.5 : f.speed === 0.5 ? 0.75 : 1), set())),
      x = this.btn('', 'Done', () => this.R.leave());
    bar.id = 'dril';
    strip.id = 'coach';
    const a = this.btn('', '‹', () => turn(-1)),
      b = this.btn('', '›', () => turn(1));
    a.setAttribute('aria-label', 'The one before');
    b.setAttribute('aria-label', 'The next one');
    bar.append(a, mid, b, sp, x);
    [a, b, sp, x].forEach((q) => q.addEventListener('click', () => q.blur()));
    this.dt = { turn, sp };
    const w = el('b', ''),
      cv = el('canvas');
    strip.append(w, cv);
    document.body.append(bar, strip);
    document.body.dataset.drill = 1;
    this.co = { cv, w, f };
    set();
  }
  drillKeys(i) {
    if (i.swap && this.dt) this.dt.turn(i.swap);
    i.swap = 0;
  }
  // One phrase, left to right. Gold band: when a parry works. The upright line: when it lands. Your presses are the white pegs.
  strip() {
    const { cv, w, f } = this.co,
      C = f.coach,
      sim = this.c.sim(),
      t = sim.gt,
      k = Math.min(2, devicePixelRatio || 1),
      W = Math.round(cv.clientWidth * k),
      H = Math.round(cv.clientHeight * k);
    if (!W) return;
    if (cv.width !== W || cv.height !== H) ((cv.width = W), (cv.height = H));
    const q = cv.getContext('2d'),
      from = C.L.length ? Math.min(C.from, C.L[0].seen) - 0.1 : t - 1,
      to = Math.max(from + 1.5, C.L.length ? C.L[C.L.length - 1].at + 0.35 : 0),
      X = (v) => ((v - from) / (to - from)) * W;
    q.fillStyle = '#1b0d2b';
    q.fillRect(0, 0, W, H);
    for (const b of C.L) {
      q.fillStyle = b.red ? '#ff3b2f' : '#ffc400';
      q.globalAlpha = b.how && b.how !== 'yes' ? 0.55 : 0.9;
      q.fillRect(X(b.open), H * 0.26, X(b.shut) - X(b.open), H * 0.48);
      q.globalAlpha = 1;
      q.fillStyle = '#fff4dc';
      q.fillRect(X(b.at) - k, H * 0.12, 2 * k, H * 0.76);
      q.fillStyle = b.red ? '#ff3b2f' : '#ffc400';
      q.beginPath();
      q.arc(X(b.seen), H / 2, 4 * k, 0, 7);
      q.fill();
    }
    for (const p of C.press) {
      const hit = C.L.some((b) => b.how === 'yes' && b.press === p.t),
        x = X(p.t);
      q.fillStyle = hit ? '#ffffff' : '#ff9ad0';
      q.beginPath();
      q.moveTo(x - 7 * k, 2 * k);
      q.lineTo(x + 7 * k, 2 * k);
      q.lineTo(x, 15 * k);
      q.fill();
      q.fillRect(x - 1.2 * k, 10 * k, 2.4 * k, H - 16 * k);
    }
    if (t < to) {
      q.fillStyle = 'rgba(255,244,220,.5)';
      q.fillRect(X(t), 0, k, H);
    }
    const n = C.news;
    if (n && n !== this.told) {
      this.told = n;
      w.textContent = C.say(n) + (C.n.run > 2 ? `. ${C.n.run} in a row` : '');
      w.className = 'on ' + (n.how === 'yes' ? 'yes' : n.how === 'away' ? '' : 'bad');
    }
  }
  frame(dt) {
    const f = this.R.on;
    if (f && f.k === 'drill' && this.co) this.strip();
    if (f && f.ghost) {
      let g = $('gst');
      const e = f.ghost.hp(),
        bar = $('boss-f');
      if (!g && bar) {
        g = el('div');
        g.id = 'gst';
        bar.parentElement.style.position = bar.parentElement.style.position || 'relative';
        bar.parentElement.append(g);
      }
      if (g) g.style.left = `${(e ? Math.max(0, e.hp / e.max) : 0) * 100}%`;
    }
    const B = this.bubs || [];
    for (let i = B.length - 1; i >= 0; i--) {
      const b = B[i];
      if ((b.T -= dt) <= 0 || b.who.st === 'dead') {
        b.e.remove();
        B.splice(i, 1);
        continue;
      }
      const p = this.c.proj(b.who.x, 3.7, b.who.z),
        w = b.e.offsetWidth,
        h = b.e.offsetHeight;
      b.e.style.transform = `translate(${Math.max(6, Math.min(innerWidth - w - 6, p[0] - w / 2))}px,${Math.max(6, p[1] - h)}px)`;
    }
  }
  // ------------------------------------------------------------ composing a picture
  photo(A) {
    const st = this.q('ph', '.st'),
      O = this.q('ph', '.opts'),
      cv = el('canvas');
    this.pcv = cv;
    this.A = A;
    st.replaceChildren(cv);
    const o = A.o,
      ch = () => ((A.dirty = 1), draw());
    const sw = el('div', 'sw');
    const draw = () => {
      sw.replaceChildren(
        ...PAPERS.map((p) => {
          const b = this.btn('', null, () => ((o.paper = p.id), ch()), { on: o.paper === p.id });
          b.setAttribute('aria-label', p.name);
          b.title = p.name;
          (p.L ? [...p.L, p.spot] : [0xfff0c9, 0x18b0a4, 0x5b2a9d, 0xff3b2f]).forEach((c) => {
            const i = el('i');
            i.style.background = hex(c);
            b.append(i);
          });
          return b;
        }),
      );
      const seg = (L, k) => {
        const g = el('div', 'chs');
        L.forEach((s) => g.append(this.btn('ch', s.name, () => ((o[k] = s.id), ch()), { on: o[k] === s.id })));
        return g;
      };
      bd.replaceChildren(el('h3', '', 'Edge'), seg(BORDERS, 'border'));
      sh.replaceChildren(el('h3', '', 'Shape'), seg(SHAPES, 'shape'));
    };
    const pa = el('div'),
      bd = el('div'),
      sh = el('div'),
      tt = el('div'),
      mv = el('div'),
      inp = el('input');
    pa.append(el('h3', '', 'Paper and ink'), sw);
    Object.assign(inp, { type: 'text', maxLength: 34, value: o.title, placeholder: 'No title' });
    inp.setAttribute('aria-label', 'Title');
    inp.oninput = () => ((o.title = inp.value), (A.dirty = 1));
    tt.append(el('h3', '', 'Title'), inp);
    const mr = el('div', 'chs'),
      tilt = (d) => A.move({ roll: Math.round((A.k.roll + d) * 100) / 100 });
    const ib = (t, n, f) => {
      const b = this.btn('ch', t, f);
      b.setAttribute('aria-label', n);
      return b;
    };
    mr.append(
      ib('‹ Before', 'One step back', () => A.step(-1)), ib('After ›', 'One step on', () => A.step(1)),
      ib('Nearer', 'Nearer', () => A.move({ zoom: 0.88 })), ib('Further', 'Further', () => A.move({ zoom: 1.14 })),
      ib('Tilt left', 'Tilt left', () => tilt(-0.05)), ib('Tilt right', 'Tilt right', () => tilt(0.05)),
      ib('Start over', 'Start over', () => (Object.assign(A.k, A.home), (A.dirty = 1))),
    ); // prettier-ignore
    mv.append(el('h3', '', 'The moment'), mr, el('p', 'note', this.c.device() === 'touch' ? 'Drag to walk round it. Two fingers to slide and come closer.' : 'Drag to walk round it, right drag to slide, wheel to come closer.')); // prettier-ignore
    const row = el('div', 'row');
    row.append(
      this.btn('btn', 'Print it', () => this.printed(), { first: 1, snd: 'ok' }),
      this.btn('sb', 'Back', () => A.close()),
    );
    O.replaceChildren(el('h2', 'd', 'Make a picture'), row, mv, pa, bd, sh, tt);
    O.scrollTop = 0;
    draw();
    // walking about in it
    const P = new Map();
    let pinch = 0;
    st.onpointerdown = (e) => {
      if (A.shot) return;
      holdOn(st, e.pointerId);
      P.set(e.pointerId, { x: e.clientX, y: e.clientY, b: e.button });
    };
    st.onpointermove = (e) => {
      const a = P.get(e.pointerId);
      if (!a || A.shot) return;
      const dx = e.clientX - a.x,
        dy = e.clientY - a.y;
      a.x = e.clientX;
      a.y = e.clientY;
      if (P.size > 1) {
        const [u, v] = [...P.values()],
          l = Math.hypot(u.x - v.x, u.y - v.y);
        if (pinch) A.move({ zoom: pinch / l });
        pinch = l;
        A.move({ slide: [dx / 2, dy / 2] });
      } else A.move(a.b === 2 || e.shiftKey ? { slide: [dx, dy] } : { turn: [dx, dy] });
    };
    st.onpointerup = st.onpointercancel = (e) => (P.delete(e.pointerId), (pinch = 0));
    st.onwheel = (e) => !A.shot && A.move({ zoom: Math.exp(e.deltaY * 0.001) });
    st.oncontextmenu = (e) => {
      // the finished one keeps the browser's own menu, which is how it is kept
      if (!A.shot) e.preventDefault();
      e.stopPropagation();
    };
    const go = () => A.on && (A.preview(cv), (this.pt = 1));
    this.pgo = go;
  }
  photoFrame() {
    if (this.pgo) this.pgo();
  }
  printed() {
    const A = this.A,
      s = A.take(),
      st = this.q('ph', '.st'),
      O = this.q('ph', '.opts'),
      im = new Image();
    im.src = s.src;
    im.alt = s.title || 'A picture of a fight';
    st.replaceChildren(im);
    const ms = el(
      'p',
      'say',
      this.c.device() === 'touch' ? 'Press and hold the picture to keep it.' : 'Right click the picture to save it or copy it.',
    );
    const hang = this.btn('btn', 'Hang it up', () => {
      const ok = A.hang();
      hang.disabled = true;
      hang.textContent = ok ? 'On the line' : 'Until you leave';
      ms.textContent = ok ? 'There is a small one on the line now, down on the shore.' : 'It is on the line, but this page cannot keep things once it is closed.';
    }, { first: 1, snd: 'ok' }); // prettier-ignore
    const cp = this.btn('btn alt', 'Copy it', async () => {
      const r = await copyPicture(s.cv, s.src);
      ms.textContent = r === 'yes' ? 'Copied. Paste it anywhere.' : r === 'page' ? 'Copied, the old way. It will paste into a letter or a document, but not into everything. If it does not, use the picture itself.' : 'It would not copy. Hold or right click the picture itself, and keep it from there.'; // prettier-ignore
    });
    cp.style.background = 'var(--gold)';
    const row = el('div', 'row');
    row.append(
      hang,
      cp,
      this.btn('sb', 'Change it', () => this.photoBack()),
    );
    O.replaceChildren(
      el('h2', 'd', s.title || 'Printed'),
      ms,
      row,
      el('p', 'note', 'This page is not allowed to hand you a file, so there is no save button. The picture is the real thing, full size.'), // prettier-ignore
      this.btn('sb', 'Done', () => ((A.shot = null), A.close())),
    );
    this.c.A.play('charge');
    this.c.say('Printed');
  }
  photoBack() {
    this.A.shot = null;
    this.A.dirty = 1;
    this.photo(this.A);
  }
}
export function keepIt(R, d, name) {
  const B = R.book;
  const code = pack(d);
  if (B.fights.some((f) => f.code === code)) return true;
  B.fights.unshift({ name, code, won: d.r.won, t: d.r.t, hurt: d.r.hurt });
  B.fights.length = Math.min(B.fights.length, 30);
  return R.keep();
}
export function titleOf(d) {
  const s = d.s;
  if (s.k === 'm') return MASTERS[s.a[0]] ? MASTERS[s.a[0]].name : 'Nobody';
  if (s.k === 'w') return 'A room on the stair';
  if (s.id && TRIAL[s.id]) return TRIAL[s.id].name;
  const M = s.foes.flat().filter((k) => MASTERS[k] || k === 'pell');
  return s.tw && s.tw.deep ? `The long table, course ${s.tw.deep}` : M.length ? M.map(nameOf).join(', ') : 'A fight';
}
const num = (n) => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][n] || String(n); // prettier-ignore
