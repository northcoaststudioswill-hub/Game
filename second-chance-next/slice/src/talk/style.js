/* TALK: how its words look. Everything in em, so it follows the size the interface has worked out for the screen and the player's own setting. */
export const CSS = `
#scn .tk > .col { display: none !important; }
#scn .tk-col { position: absolute; right: max(4.4%, 16px); bottom: 8%; width: min(40%, 27em); display: flex; flex-direction: column; gap: .5em; }
#scn .tk-said { background: linear-gradient(90deg, #0b0e14f2, #0b0e14d9); padding: .8em 1.1em .65em; cursor: pointer; }
#scn .tk-who { font-weight: 700; font-size: .95em; color: #b9bdc6; margin-bottom: .1em; }
#scn .tk-say { font: 500 1.42em/1.34 Newsreader, "Iowan Old Style", Georgia, serif; color: #f6f4ee; text-wrap: pretty; }
#scn .tk-said[data-who=dez] .tk-say, #scn .tk-air[data-who=vo] .tk-say { font-style: italic; }
#scn .tk-more { height: 1.6em; margin-top: .35em; text-align: right; color: #b9bdc6; font-size: .93em; }
#scn .tk-choosing .tk-more { display: none; } #scn .tk-picking .tk-said { display: none; }
#scn .tk-list { display: flex; flex-direction: column; gap: .4em; }
#scn .tk-list:empty { display: none; }
#scn .tk-head { color: #f6f4ee; font-weight: 700; padding: .2em .1em; text-shadow: 0 1px 4px #000; }
#scn .tk-slip { position: relative; display: flex; align-items: center; gap: .6em; min-height: max(2.7em, 44px); padding: .3em .85em; border: 0; border-radius: 0; background: #edeff2; color: #0b0e14; font: 700 1.08em/1.2 "Archivo Narrow", "Arial Narrow", "Helvetica Neue", Arial, sans-serif; text-align: left; cursor: pointer; overflow: hidden; animation: tk-in .16s ease-out both; }
#scn .tk-slip:nth-child(2) { animation-delay: .04s; } #scn .tk-slip:nth-child(3) { animation-delay: .08s; } #scn .tk-slip:nth-child(4) { animation-delay: .12s; }
@keyframes tk-in { from { transform: translateX(1.4em); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { #scn .tk-slip { animation: none; } }
#scn .tk-slip > * { position: relative; }
#scn .tk-key { display: inline-flex; align-items: center; justify-content: center; min-width: 1.75em; height: 1.75em; padding: 0 .4em; margin-right: .3em; box-sizing: border-box; border-radius: 1em; background: #0b0e14; color: #f6f4ee; font-weight: 700; font-size: .9em; white-space: nowrap; }
#scn .tk-more .tk-key { background: #f6f4ee; color: #0b0e14; height: 1.5em; min-width: 1.5em; font-size: .86em; }
#scn .tk-hold > i, #scn .tk-reply > i { position: absolute; left: 0; top: 0; bottom: 0; width: 0; background: #aeb4bf; }
#scn .tk-held { margin-left: auto; font-weight: 500; color: #4a505c; font-size: .9em; }
#scn .tk-card { flex-direction: column; align-items: flex-start; gap: .05em; background: #10151f; color: #f6f4ee; padding: .5em .9em; } #scn .tk-card .tk-note { font: 500 1em/1.3 Newsreader, Georgia, serif; color: #b9bdc6; } #scn .tk-card.on, #scn .tk-card:hover { background: #edeff2; color: #0b0e14; } #scn .tk-card.on .tk-note, #scn .tk-card:hover .tk-note { color: #333944; }
#scn .tk-stopping { padding-bottom: 5.2em; } #scn .tk-stop { position: absolute; left: 0; right: 0; bottom: 0; min-height: 3.1em; font-size: 1.5em; animation: none; } #scn .tk-stop.late { background: #565b66; color: #10131a; } #scn .tk-stop.late .tk-do { text-decoration: line-through; } #scn .tk-stop.late .tk-key { opacity: .5; }
#scn .tk-air { position: absolute; left: max(4.4%, 16px); bottom: 7.5%; width: min(46%, 27em); padding: .55em 1em .65em; background: #0b0e14d9; box-sizing: border-box; pointer-events: none; } #scn .tk-air .tk-say { font-size: 1.32em; } #scn .tk-air .tk-who:empty { display: none; }
#scn .tk-air[data-who=vo] { left: 50%; transform: translateX(-50%); width: min(80%, 36em); background: none; text-align: center; text-shadow: 0 1px 3px #000, 0 0 14px #000; bottom: 11%; } #scn .tk-air[data-who=vo] .tk-say { font-size: 1.6em; }
#scn .tk-reply { margin-top: .5em; pointer-events: auto; min-width: 14em; animation: none; } #scn .tk-reply > i { background: #c9cdd5; top: auto; height: .28em; background: #0b0e14; }
#scn .tk-ask { position: absolute; left: max(4.4%, 16px); bottom: 14%; width: min(22em, 80%); display: flex; flex-direction: column; gap: .4em; } #scn .tk-ask .tk-who { font-size: 1.15em; color: #f6f4ee; text-shadow: 0 1px 4px #000; }
#scn .tk-nell { position: absolute; right: 74px; top: 16px; min-width: 60px; height: 46px; border: 1.5px solid #ffffff70; border-radius: 23px; background: #0b0e1488; color: #f6f4ee; font: 600 15px sans-serif; }
@media (max-height: 640px) { #scn .tk-card .tk-note { display: none; } #scn .tk-card.on .tk-note { display: block; } #scn .tk-card { min-height: 44px; justify-content: center; } }
@media (max-width: 700px) and (orientation: portrait) { #scn .tk-col { width: auto; left: 16px; } #scn .tk-air { width: 92%; } }
@media (max-height: 480px) { #scn .tk-col { width: 46%; bottom: 4%; gap: .3em; } #scn .tk-slip { min-height: 44px; } #scn .tk-list { gap: 4px; } #scn .tk-say { font-size: 1.2em; } }
`;
