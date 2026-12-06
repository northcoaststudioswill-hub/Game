import json, re, os
HERE = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(HERE, 'data.json')))
A = json.load(open(os.path.join(HERE, 'acts.json')))
NAME = D['NAME']
def nm(w):
    if w == 'narr': return 'NARRATOR'
    if w == 'patch': return 'PATCH NOTE'
    if w == 'feed': return 'THE FEED'
    return NAME.get(w) or (w or '').upper()
def is_line(x): return isinstance(x, list) and len(x) >= 2 and isinstance(x[0], str) and isinstance(x[1], str) and (x[0] in NAME or x[0] in ('narr', 'patch', 'feed'))
out = []
def P(s=''): out.append(s)
def lines(x, ind=''):
    if x is None: return
    if isinstance(x, str):
        if x.strip(): P(f'{ind}- {x}')
    elif isinstance(x, dict) and 'text' in x and x.get('who'):
        P(f'{ind}- **{nm(x["who"])}:** {x["text"]}')
    elif isinstance(x, dict) and x.get('moment'):
        P(f'{ind}- *(quick job: {x["moment"]})*')
    elif isinstance(x, dict) and x.get('goal'):
        P(f'{ind}- *(goal card)* TONIGHT\'S GOAL: {x["goal"]}')
    elif is_line(x):
        P(f'{ind}- **{nm(x[0])}:** {x[1]}')
    elif isinstance(x, list):
        for y in x: lines(y, ind)
    elif isinstance(x, dict):
        for k, v in x.items():
            if isinstance(v, (list, dict)) or (isinstance(v, str) and len(v) > 12 and ' ' in v):
                P(f'{ind}- *{k}:*'); lines(v, ind + '  ')

P('# OOPS IN ADVANCE: the complete script')
P()
P('Every line of text in Season 1, pulled straight from the game data, in episode order. Speaker names are as they appear on screen.')
P('Lines in [square brackets] are filled in by the game from the player\'s save (deaths, swear jar, and so on). Stage directions are in (round brackets), the way the game shows them.')
P()
P('Contents: the seven episodes (booth open, cold open, every act with its in-level text, staged scenes, ending, cutaway, couch votes), then the material that runs across the season: the booth, Channel Six, quick jobs, Mort\'s wheel, Brick\'s Market, Who\'s That J?, Diane\'s notes, the town\'s chatter, post-credits, Mort\'s garden and the credits.')
P()
for i, E in enumerate(D['EPISODES']):
    P('---'); P()
    P(f'## Episode {E["n"]}: {E["title"]}')
    P()
    P(f'- **Set:** {E["theme"]} · **Hazard:** {E["hazard"]} · **Boss:** {E.get("bossName","")} · **Song:** {E["song"]}')
    P(f'- **Tonight\'s goal:** {E["goal"]} · **Did it happen?** {E["did"]}')
    if E.get('check'): P(f'- **Checkpoint line:** {nm(E["check"][0])}: "{E["check"][1]}"')
    if E.get('next'): P(f'- **Next time:** {E["next"]}')
    P()
    P('### The open (booth and cold open, as played)'); P()
    lines(D['EPCARDS'][i]); P()
    if E.get('cold'):
        P('### Cold open (source)'); P(); lines(E['cold']); P()
    P('### The acts'); P()
    for r in [r for r in A if r['ep'] == i + 1]:
        kind = ' (run)' if r['run'] else ''
        P(f'#### Act {r["act"]}: {r["title"]}{kind}')
        if r.get('start'): P(f'*Act card:* {r["start"]}')
        seen = set(); body = []
        for l in r['lines']:
            m = re.match(r'^(?:[A-Za-z0-9_]+): (.*)$', l)
            if m and m.group(1).startswith('0.47') or (m and re.match(r'^(text|note|\d+|s|t)$', l.split(':')[0])):
                t = m.group(1); key = t
                if key in seen: continue
                seen.add(key); kk = l.split(':')[0]; body.append(('PATCH NOTE' if t.startswith('0.47') else 'NETWORK NOTE' if kk == 'note' else 'SIGN', t))
            else:
                k = l.split(': ', 1); key = k[1] if len(k) > 1 else l
                if key in seen: continue
                seen.add(key); body.append((k[0], key))
        for w, t in body: P(f'- **{w}:** {t}')
        P()
    sc = D['SCENES'][i] if i < len(D['SCENES']) else None
    if sc:
        P('### Staged scenes (between acts)'); P()
        for k, v in sc.items(): P(f'**Before act {int(k) + 1}:**'); lines(v); P()
    if E.get('ending'): P('### Ending'); P(); lines(E['ending']); P()
    if i < len(D['CUTS']) and D['CUTS'][i]:
        C = D['CUTS'][i]; H = D['HEROES'].get(C['hero'], {})
        P(f'### {C["title"]} (starring {nm(C["hero"])})'); P()
        P(f'- *When:* {C.get("when","")} · *Their move:* {H.get("ability","")}'); P(f'- *Act card:* {C.get("start","")}'); P()
        P('Intro:'); lines(C.get('intro')); P(); P('Outro:'); lines(C.get('outro')); P()
    if i < len(D['COUCH']) and D['COUCH'][i]:
        P('### The couch decides'); P()
        for q in D['COUCH'][i]:
            P(f'**Before act {q[0] + 1}:** {q[1]}')
            for o in q[2:]:
                m = D['MODS'].get(o[1], {})
                P(f'- **{o[0]}** → {m.get("name","")} ({m.get("about","")})'); lines(o[2], '  ')
            P()
    P('### Channel Six and the booth, this episode'); P()
    for lab, key in [('Nigel\'s open', 'NIGEL_OPEN'), ('Tonight', 'TONIGHT'), ('Previously', 'PREVIOUSLY'), ('Channel Six', 'NEWS'), ('Hold That Note! news', 'HTN_NEWS')]:
        v = D[key][i] if D.get(key) and i < len(D[key]) else None
        if v: P(f'**{lab}:**'); lines(v); P()
    if D['DIANE_NOTES'][i]: P(f'**Diane\'s note (her stash):** {D["DIANE_NOTES"][i]}'); P()
    if D['GARY_SAYS'] and i < len(D['GARY_SAYS']): P(f'**Gary says (his one sentence):** {D["GARY_SAYS"][i]}'); P()

P('---'); P(); P('## Across the season'); P()
P('### The booth (Hal and Nigel react to how Zeke dies, and more)'); P()
for k, v in D['BOOTH'].items(): P(f'**{k}:**'); lines(v); P()
P('### Time cards (shown when Zeke dies)'); P(); lines(D['TIMECARDS']); P()
P('### Beef\'s subtitles'); P(); lines(D['BEEF_SUBS']); P()
P('### Quick jobs (games inside the cutscenes)'); P()
for k, M in D['MOMENTS'].items():
    P(f'#### {M.get("title", k)} ({nm(M.get("host",""))}, {M.get("kind")}): "{M.get("ask","")}"')
    for f in ('taunt', 'win', 'lose'):
        if M.get(f): P(f'*{f}:*'); lines(M[f]);
    P()
P('### Mort\'s Wheel of Fortune'); P()
for w in D['WHEEL']: P(f'- **{w[0]}:** {w[3] if len(w) > 3 else ""}')
P()
P('### Brick\'s Market'); P()
for m in D['MARKET']: P(f'- **{m["name"]}** ({m["cost"]} J): {m["about"]} *Brick:* "{m.get("brick","")}"')
P(); P('Brick, idle:'); lines(D['BRICK_IDLE']); P()
P('### Who\'s That J? (Brick\'s game show)'); P()
P('Brick reads a clue; pick which J it is: Zeke, Mort or Glenn.'); P()
for q in D['J_CLUES']: P(f'- "{q[0]}" → **{nm(q[1])}**')
P(); P('When you pick wrong, the J you picked:');
for k, v in D['J_HUFF'].items(): P(f'- **{nm(k)}:** {v}')
P()
P('### The Drain Daddies ad'); P(); lines(D['AD_CARDS']); P()
P('### The couch, the wheel and Volt\'s stream'); P()
P('Couch power-ups:');
for k, m in D['MODS'].items(): P(f'- **{m["name"]}:** {m["about"]}')
P(); P('Volt\'s chat, idle:'); lines(D['VOLT_IDLE']); P(); P('Volt\'s chat reacting:');
for pat, ls in D['VOLT_HEAR'] if isinstance(D['VOLT_HEAR'], list) else []: P(f'- *{pat}:* ' + ' / '.join(ls if isinstance(ls, list) else [str(ls)]))
P(); P('Chat usernames: ' + ', '.join(D['VOLT_USERS'])); P()
P('### The town in the back of the shot'); P()
LAB = {'near': 'when Zeke is near', 'die': 'when he dies', 'yay': 'when he does well', 'fast': 'when he runs past', 'idle': 'to nobody', 'talk': 'to each other'}
def person(x, ind=''):
    sign = f' (holding a sign: "{x["sign"]}")' if x.get('sign') else ''
    P(f'{ind}- **{nm(x["who"])}**{sign}')
    for k, lab in LAB.items():
        v = x.get(k)
        if not v: continue
        if k == 'talk': P(f'{ind}  - *{lab}:*'); lines(v, ind + '    ')
        else: P(f'{ind}  - *{lab}:* ' + ' / '.join(t for t in v if isinstance(t, str)))
    if x.get('with'): person(x['with'], ind + '  ')
for i, ep in enumerate(D['EXTRA']):
    P(f'**Episode {i + 1}: {D["EPISODES"][i]["title"]}**'); P()
    for x in ep: person(x)
    P()
P('Zeke, to himself:');
for k, v in D['ZQUIP'].items(): P(f'- *{k}:* ' + ' / '.join(v))
P(); P('Cheering from the side of the runs:')
for k, v in D['RCHEER'].items(): P(f'- **{nm(k)}:** ' + ' / '.join(v))
P(); P('Boss fight cheers: ' + ' / '.join(D['BCHEER'])); P()
P('Driving past in the background:')
for k, v in D['DRIVE'].items(): P(f'- *{k}* ({nm(v.get("who",""))}, {v.get("k")}): ' + ' / '.join(v.get('lines', [])))
P(); P('Vern\'s reviews: ' + ' / '.join([v for v in D['VERN_SAYS'] if v])); P()
P('Linda: ' + ' / '.join(D['LINDA'])); P()
P('June\'s chalkboard: ' + ' / '.join(D['CHALK'])); P()
P('Vern\'s receipt reviews: ' + ' / '.join(f'{a}: {b}' for a, b in D['RECEIPTS'])); P()
P('Patch-note posters: ' + ' / '.join(D['PATCHN'])); P()
P('### Gary says something (one sentence an episode)'); P()
for i, g in enumerate(D['GARY_SAYS']): P(f'- Episode {i + 1}: "{g}"')
P()
P('### After the credits'); P(); lines(D['POSTCREDITS']); P()
P('### Mort\'s garden (100%)'); P(); lines(D['TIMELINE']); P()
P('### Extras menu: the cast gallery'); P()
for g in D['GALLERY']: P(f'- **{nm(g[0])}:** {g[1]}')
P()
P('### Credits'); P()
for c in D['CREDITS']:
    if c[0] or c[1]: P(f'- **{c[0]}** {c[1]}')
P()
P('### Jukebox'); P()
for t in D['TRACKS']: P(f'- {t[1]}')
open(os.path.join(HERE, '..', 'SCRIPT.md'), 'w').write('\n'.join(out) + '\n')
print(len(out), 'lines')
