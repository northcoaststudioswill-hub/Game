/**
 * How the menus look (docs/LOOK.md): white words on a real scene, a gradient of --deep under them, one bar of glass. Sizes are
 * the drawing's: 1rem is ten of its pixels. Everything here belongs to #satchel, #desk and #padSheet.
 */
const CSS = `
:root { --px: 2.8rem; --pt: 6.2rem; --bar: calc(max(2rem, env(safe-area-inset-bottom)) + 6.2rem); --sh: 0 1px 2px #0009, 0 0 1.6rem #0007; }
#satchel { color: #fff; font: 450 var(--f4)/1.4 var(--sans); overflow: hidden; }
#satchelVeil, #satchelVeil i { position: absolute; inset: 0; pointer-events: none; } #satchelVeil i { opacity: 0; transition: opacity .26s; }
#satchelVeil i { background: linear-gradient(#0c1820a8, #0c1820c4); } #satchelVeil[data-page=tasks] [data-v=tasks], #satchelVeil[data-page=map] [data-v=map], #satchelVeil[data-page=people] [data-v=people], #satchelVeil[data-page=bag] [data-v=bag], #satchelVeil[data-page=lives] [data-v=lives], #satchelVeil[data-page=settings] [data-v=settings] { opacity: 1; }
#satchelVeil [data-v=map] { background: linear-gradient(#0b141c8c 0, #0b141c0d 20%, #0b141c14 55%, #0b141cb0 100%); }
#satchelVeil [data-v=people] { background: linear-gradient(#0b141c4d 0, #0b141c00 20%, #0b141c00 calc(var(--tt, 53%) - 9%), #0b141c80 calc(var(--tt, 53%) + 6%), #0b141cd0 calc(var(--tt, 53%) + 19%), #0b141cee 100%); }
#satchelVeil [data-v=bag] { background: linear-gradient(90deg, #0b141c10 0, #0b141c8c 52%, #0b141ccc 100%), linear-gradient(#0b141c70 0, #0b141c00 22%, #0b141c00 74%, #0b141cc0 100%); }
#satchelVeil [data-v=lives] { background: linear-gradient(#0c1820a0, #0c1820c8 40%, #0c1820d4); } #satchelVeil [data-v=settings] { background: linear-gradient(#0c1820b0, #0c1820d0); }
#satchelPage { position: absolute; inset: 0; } #satchelPage h1 { margin: 0; font: 600 var(--h1)/1 var(--serif); letter-spacing: -.01em; text-shadow: var(--sh); }
.aside { font: italic 500 var(--f5)/1.35 var(--serif); text-wrap: pretty; } .dim { font-size: var(--f2); line-height: 1.45; opacity: .75; } :where(#satchel, #desk, #padSheet) p { margin: 0; }
.glass { background: var(--glass); border: 1px solid var(--hair); -webkit-backdrop-filter: blur(18px) saturate(1.25); backdrop-filter: blur(18px) saturate(1.25); }
.pill { display: inline-flex; align-items: center; gap: .6rem; min-height: 3.8rem; padding: 0 1.5rem; border-radius: 2rem; background: #fff; color: #14202a; font: 650 1.3rem/1 var(--sans); white-space: nowrap; position: relative; } .pill::after { content: ''; position: absolute; inset: -.4rem 0; } .pill.line { background: #0f1a2233; color: #fff; box-shadow: inset 0 0 0 1px #ffffff80; } .pill .gl { height: 2rem; margin-left: -.7rem; } .pill:not(.line) .gl svg { filter: invert(1); }

/* the bar of pages, and the way out */
#satchelTabs { position: absolute; left: 1.4rem; right: 1.4rem; bottom: max(2rem, env(safe-area-inset-bottom)); height: 6.2rem; max-width: 46rem; margin: 0 auto; border-radius: 3.1rem; background: #0f1a2240; border-color: #ffffff3d; -webkit-backdrop-filter: blur(16px) saturate(1.2); backdrop-filter: blur(16px) saturate(1.2); display: flex; padding: 0 1rem; z-index: 3; } .alone #satchelTabs { display: none; } body:not(.pad) #satchelTabs > .gl { display: none; } #satchelTabs > .gl { position: absolute; top: 50%; height: 2.4rem; margin-top: -1.2rem; } #satchelTabs > .gl:first-child { right: calc(100% + 1.2rem); } #satchelTabs > .gl:last-child { left: calc(100% + 1.2rem); }
#satchelTabs .tags { flex: 1; display: flex; } #satchelTabs button { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: .4rem; font: 550 1.05rem/1.15 var(--sans); color: #fff; opacity: .66; position: relative; transition: opacity .16s; } #satchelTabs button::after { content: ''; width: 1.6rem; height: 2px; border-radius: 2px; background: var(--you); margin-top: -.1rem; position: absolute; bottom: .75rem; transform: scaleX(0); transition: transform .2s var(--ease); } #satchelTabs .ic1 { width: 2.1rem; height: 2.1rem; } #satchelTabs .on { opacity: 1; } #satchelTabs .on > * { transform: translateY(-.2rem); } #satchelTabs .on::after { transform: none; } #satchelTabs button:hover { opacity: 1; }
#satchelBack { position: absolute; left: calc(1.6rem + env(safe-area-inset-left)); top: max(.6rem, env(safe-area-inset-top)); height: 4.4rem; padding: 0 1.4rem 0 .6rem; display: flex; align-items: center; gap: .3rem; font: 500 var(--f2)/1 var(--sans); color: #fff; opacity: .8; text-shadow: var(--sh); z-index: 4; } #satchelBack .ic1 { width: 1.5rem; height: 1.5rem; } #satchelBack b { font-weight: 500; } #satchelBack .gl { height: 2.1rem; margin-right: .5rem; } #satchelBack:hover { opacity: 1; }
#satchelFoot { position: absolute; right: var(--px); bottom: max(2rem, env(safe-area-inset-bottom)); height: 6.2rem; max-width: calc(50vw - 27rem - var(--px)); display: flex; flex-wrap: wrap; align-content: center; justify-content: flex-end; gap: .7rem 1.8rem; z-index: 2; font: 500 var(--f2)/1.2 var(--sans); text-shadow: var(--sh); } #satchelFoot span { display: inline-flex; align-items: center; gap: .7rem; cursor: pointer; white-space: nowrap; } #satchelFoot b { font-weight: 500; } #satchelFoot .gl { height: 2.1rem; } #satchelNote { position: absolute; left: 0; right: 0; top: max(1.6rem, env(safe-area-inset-top)); text-align: center; font: 550 var(--f2)/1.4 var(--sans); color: #fff; text-shadow: var(--sh); z-index: 4; }
#satchel [data-glyph] { font-style: normal; } #satchel .gl { vertical-align: middle; }
/* what is chosen, for hands that aren't on the glass: the winding key beside it */
#satchel .padfocus, #padSheet .padfocus, #desk .padfocus { outline: none; }
.ky { flex: none; display: block; width: 4rem; height: 1.6rem; }
.wind { animation: windk .3s var(--ease); } @keyframes windk { from { transform: rotate(-26deg); } }

/* ------------------------------------------------ the map */
.p-map h1 { position: absolute; left: 2.6rem; top: 5.2rem; font-size: 4rem !important; pointer-events: none; } .p-map .grey { position: absolute; right: 2.4rem; top: 6.2rem; text-align: right; text-shadow: var(--sh); pointer-events: none; max-width: 15rem; text-wrap: balance; }
.city { position: absolute; inset: 0; touch-action: none; cursor: grab; overflow: hidden; } .city.drag { cursor: grabbing; } .city > svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; overflow: visible; }
.city .edge { fill: none; stroke: #fff; stroke-width: 1.3; stroke-dasharray: 2 6; stroke-linecap: round; opacity: .95; } .city .way { fill: none; stroke: var(--you); stroke-width: 2.8; stroke-dasharray: .1 6.4; stroke-linecap: round; filter: drop-shadow(0 0 1.5px #0b141c); }
.pin { position: absolute; left: 0; top: 0; width: 0; height: 0; will-change: transform; pointer-events: none; } .pin > * { position: absolute; left: 0; top: 0; transform: translate(-50%, -50%); }
.pin .nm { font: 600 1.4rem/1 var(--serif); white-space: nowrap; text-align: center; text-shadow: 0 0 2px #000c, 0 1px 3px #000b, 0 0 1.2rem #0009; } .pin .nm small { display: block; margin-top: .25rem; font: 500 1.05rem/1 var(--sans); opacity: .9; } .pin.far .nm { font: italic 500 1.5rem/1 var(--serif); opacity: .9; }
.pin .who { width: 2.2rem; height: 2.2rem; border-radius: 50%; background: #0f1a22b0; border: 1.5px solid #fff; display: flex; align-items: center; justify-content: center; font: 650 1.05rem/1 var(--sans); color: #fff; } .pin.inside .who { width: 1.7rem; height: 1.7rem; font-size: .85rem; opacity: .75; border-width: 1px; } .pin.tiny .who { width: .8rem; height: .8rem; font-size: 0; border: 0; background: #ffffffd0; box-shadow: 0 0 0 1.5px #0b141c90; } .pin.care .who { color: var(--care); border-color: var(--care); } .pin.gone .who { border-style: dashed; opacity: .75; } .pin .who .ic1 { width: 1.3rem; height: 1.3rem; display: block; } .pin.spot .who { width: .7rem; height: .7rem; background: #fff; border: 0; box-shadow: 0 0 0 2px #0b141c80; }
.pin.goal i { width: 1.2rem; height: 1.2rem; border-radius: 50%; background: #fff; border: 2.5px solid var(--you); box-shadow: 0 0 8px #0008; } .pin.me i { width: 1.8rem; height: 1.8rem; border-radius: 50%; background: var(--you); border: 2.5px solid #fff; box-shadow: 0 0 0 .7rem #ff7d6140; }
.pin.on .who { background: #fff; color: #14202a; border-color: #fff; transform: translate(-50%, -50%) scale(1.18); } .pin.on .nm { font-size: 1.6rem; } .pin.ring i { width: 3.4rem; height: 3.4rem; border-radius: 50%; border: 1.5px solid #fff; box-shadow: 0 0 6px #0008, inset 0 0 6px #0006; } body.touch .pin.ring, .pin.ring.off { display: none; }
#mapSheet { position: absolute; left: 1.4rem; right: 1.4rem; bottom: calc(var(--bar) + 1.4rem); border-radius: 2.4rem; padding: 1.5rem 1.8rem 1.6rem; display: flex; align-items: center; gap: 1.4rem; max-width: 46rem; margin: 0 auto; z-index: 2; } #mapSheet > div:first-child { flex: 1; min-width: 0; } #mapSheet h3 { margin: 0; font: 600 var(--h3)/1.1 var(--serif); text-wrap: balance; } #mapSheet p { margin-top: .3rem; text-wrap: pretty; } #mapSheet .care { color: var(--care); opacity: 1; }
.p-map .fit { position: absolute; right: 1.4rem; bottom: calc(var(--bar) + 2.4rem + var(--sheet, 7.6rem)); width: 4.4rem; height: 4.4rem; border-radius: 50%; display: grid; place-items: center; -webkit-backdrop-filter: blur(9px); backdrop-filter: blur(9px); z-index: 2; } .fit .ic1 { width: 1.8rem; height: 1.8rem; }

/* ------------------------------------------------ wide: the same things beside each other instead of under */
body.touch .pill [data-glyph], body.touch .pill > .gl { display: none; } /* a finger needs no button named */ @media (orientation: portrait) { body:not(.touch) #satchelFoot, #satchelTabs > .gl, #desk .F span { display: none; } }
@media (min-aspect-ratio: 1.2) {
  :root { --px: max(6vw, 4rem, env(safe-area-inset-left)); --pt: 7.4rem; --wide: 1; }
  #satchelBack { left: calc(var(--px) - .7rem); top: max(2rem, env(safe-area-inset-top)); } .p-map h1 { left: calc(var(--px) - .2rem); top: 6.6rem; } .p-map .grey { right: var(--px); top: 2.8rem; max-width: 24rem; }
  #satchelVeil [data-v=map] { background: linear-gradient(90deg, #0b141c80, #0b141c00 34%), linear-gradient(#0b141c66 0, #0b141c00 22%, #0b141c00 62%, #0b141cb0 100%); }
  #satchelVeil [data-v=people] { background: linear-gradient(90deg, #0b141ce6 0, #0b141cb0 26%, #0b141c00 56%), linear-gradient(#0b141c40 0, #0b141c00 20%, #0b141c00 62%, #0b141cc8 100%); }
  #satchelVeil [data-v=bag] { background: linear-gradient(270deg, #0b141cd8 0, #0b141c99 40%, #0b141c10 72%), linear-gradient(#0b141c70 0, #0b141c00 22%, #0b141c00 70%, #0b141cc0 100%); }
  #mapSheet { left: var(--px); right: auto; width: min(38rem, 40vw); bottom: calc(var(--bar) + 2rem); margin: 0; } .p-map .fit { right: var(--px); bottom: calc(var(--bar) + 2rem); }
}
@media (max-height: 520px) and (min-aspect-ratio: 1.2) {
  :root { --pt: 4.4rem; --bar: calc(max(.8rem, env(safe-area-inset-bottom)) + 4.4rem); --h1: 3.4rem; } #satchelTabs { height: 4.4rem; bottom: max(.8rem, env(safe-area-inset-bottom)); max-width: 62rem; } #satchelTabs button { flex-direction: row; gap: .7rem; font-size: 1.1rem; } #satchelTabs .on > * { transform: none; } #satchelTabs button::after { bottom: .35rem; } #satchelTabs .ic1 { width: 1.8rem; height: 1.8rem; }
  #satchelBack { top: max(.2rem, env(safe-area-inset-top)); } .p-map h1 { top: 4.2rem; font-size: 3.2rem !important; } .p-map .grey { top: 1.4rem; } #mapSheet, .p-map .fit { bottom: calc(var(--bar) + 1rem); } body:not(.touch) #satchelFoot { display: none; }
}
`;
const st = document.createElement('style'); st.id = 'skin'; st.textContent = CSS; document.head.append(st);
/** Add to it: pages keep their own part beside their own code. */
export const skin = (css) => { st.textContent += css; };
