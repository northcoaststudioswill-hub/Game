import subprocess,json,sys
S=sys.argv[1]
M={
'pocket-lantern':('Game','claude/adoring-shannon-825i25',['alt']),
'got-next':('Game','claude/got-next-online-multiplayer-56ic7v|claude/bold-brahmagupta-tl7v7v',['gotnext']),
'grok-fable-astra':('Game','claude/sweet-bohr-htcdk5',['grok-fable-astra']),
'lil-bottie':('Game','claude/sweet-bohr-htcdk5',['lil-bottie']),
'clankin-in-the-cloud':('Game','claude/modest-ride-rgjg4r',['bottie']),
'godmode':('Game','claude/gallant-mccarthy-trwcbc|claude/godmode-exe-handoff-syoiau',['godmode']),
'second-chance':('Game','claude/beautiful-heisenberg-98swtn',['second-chance']),
'sootborn':('Game','sootborn',['sootborn']),
'sprouts-tv-2':('Game','claude/gifted-pascal-7d963q',['sprouts-tv2']),
'rootdeep-64':('Game','claude/rootdeep64-hades-controls',['rootdeep64']),
'starhaven':('Game','claude/cool-davinci-c0m3nl',['starhaven/game']),
'starhaven-3d':('Game','claude/cool-davinci-c0m3nl',['starhaven/three']),
'guttercrown':('Game','claude/wonderful-euler-4hchee',['syndicate']),
'mistake-bay':('Game','claude/live-sitcom-game-a4qpkn',['sitcom']),
'drawerbound':('Game','claude/magical-clarke-nulh3l',['drawer']),
'outdoor-cat':('Game','claude/extraction-shooter-pve-game-pxyjj8',['outdoorcat']),
'quiet-between':('Game','claude/bold-shannon-wjw7h3',['quiet-between']),
'new-horizon':('Game','claude/hopeful-ritchie-nnk6b4',['new-horizon']),
'blind-spot':('itsforfun','claude/dreamy-hypatia-jtk5fa',['index.html','src','style.css']),
'lantern-league':('itsforfun','claude/new-session-2knnjo',['index.html']),
'hidden-kingdom':('itsforfun','claude/quirky-babbage-yfr1j5',['index.html','asset']),
'overdrive':('itsforfun','claude/relaxed-clarke-xanvq0',['overdrive']),
'front-office':('itsforfun','claude/amazing-johnson-y3y0qx',['web']),
'last-thread':('itsforfun','claude/last-thread-repo-3j1gk4',['web/lastwick']),
'teleoplex':('itsforfun','claude/autonomous-civilization-game-v6yfy2',['teleoplex']),
'reasonable-doubt':('itsforfun','claude/reasonable-doubt-vertical-slice-vnpk5e',['reasonable-doubt']),
'night-shift':('itsforfun','claude/reasonable-doubt-vertical-slice-vnpk5e',['night-shift']),
'on-two':('itsforfun','claude/quirky-lamport-64ydka',['index.html','src']),
'witch':('itsforfun','claude/modest-ritchie-1lfesz',['index.html','character']),
'oz':('oz','claude/stoic-keller-m667px',['index.html','src']),
'kira':('kira','ghost-signal-v0.1',['index.html','js','css']),
'lightswarm-64':('Game','claude/exciting-rubin-dlrm79',['lightswarm64']),
'the-seep':('Game','claude/sprouts-rpg-game-dlopz7',['seep']),
'pl-vs-mistake-bay':('Game','claude/clever-newton-q1w6tj',['lanternbay']),
'house-rules':('itsforfun','claude/saw-survival-horror-game-9t7eb2',['house-rules']),
'foger-walk':('renderit','claude/frog-vape-fractal-shaders-wsozcm',['src','index.html','play']),
'hearthside':('Game','claude/eager-carson-qio0kk',['hearthside']),
'dreamstate':('Game','claude/dreamstate-dream-simulator-8s09c4',['games/dreamstate']),
'five-hole':('Game','claude/clever-cannon-txl7q3',['fivehole']),
'hold-that-note':('Game','claude/vigilant-lovelace-ekqez0',['hold-that-note']),
'hollowkin':('Game','claude/hollowkin-game-dev-1jxj7d',['hollowkin']),
'hundred-days':('Game','claude/last-hundred-days-game-c5xd9b',['hundred-days']),
'wildborough':('Game','claude/wildborough-game-dev-8d6um0',['wildborough']),
'rebound':('Game','claude/rebound-concrete-kingdom-2m4iw0',['rebound']),
'unwritten':('Game','claude/unwritten-genesis-build-n5566u',['unwritten']),
'last-broadcast':('north-coast-kit-','claude/last-broadcast-dev-architecture-9db9yg',['the-last-broadcast']),
'paperform':('renderit','claude/paperform-3d-prototype-mcjf95',['.']),
'dreamloop':('Game','claude/dreamstate-dream-simulator-8s09c4',['games/dreamloop']),
}
out={}
for gid,(r,b,paths) in M.items():
    seen=set(); h=[]
    for bb in b.split('|'):
        log=subprocess.run(['git','-C','/home/user/'+r,'log','--no-merges','--format=%cI\t%s','origin/'+bb,'--']+paths,capture_output=True,text=True).stdout.strip().split('\n')
        for l in log:
            if '\t' not in l: continue
            d,m=l.split('\t',1)
            if m.lower().startswith('merge') or m in seen: continue
            seen.add(m); h.append([d,m])
    h.sort(key=lambda x:x[0],reverse=True)
    out[gid]={'updated':h[0][0] if h else '','count':len(h),'history':h[:60]}
    print(gid,len(h),h[0] if h else '')
open(S+'/build/out/updates.js','w').write('// Dev updates per game, read from each game\'s newest branch on GitHub (no merges). Dates are full commit times; Lighthouse shows them in the viewer\'s own time zone.\nwindow.UPDATES='+json.dumps(out,ensure_ascii=False).replace('<','\\u003c')+';\n')
