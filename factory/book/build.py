# Assembles the factory book (one page) from the real records: roster, scorecards, interviews, pitches, chats, boss log, stats, grades.
import json,html,re,os,glob
R='/home/user/Game/factory/'
rd=lambda p:open(R+p,encoding='utf8').read() if os.path.exists(R+p) else ''
e=lambda s:html.escape(str(s),quote=True)
def md(t):
    o=[];lst=None;tbl=[]
    def inl(s):
        s=e(s);s=re.sub(r'`([^`]+)`',r'<code>\1</code>',s);s=re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',s);return re.sub(r'(?<![\w*])\*([^*\n]+)\*(?![\w*])',r'<i>\1</i>',s)
    def close():
        nonlocal lst
        if lst:o.append(f'</{lst}>');lst=None
    for l in t.split('\n'):
        if l.startswith('|'):
            if re.match(r'^\|[-| :]+\|?$',l):continue
            tbl.append([inl(c.strip()) for c in l.strip('|').split('|')]);continue
        if tbl:
            close();o.append('<div class=scroll><table>'+''.join('<tr>'+''.join(f'<{"th" if i==0 else "td"}>{c}</{"th" if i==0 else "td"}>' for c in r)+'</tr>' for i,r in enumerate(tbl))+'</table></div>');tbl=[]
        m=re.match(r'^(#{1,4}) (.*)',l)
        if m:close();o.append(f'<h5>{inl(m[2])}</h5>')
        elif re.match(r'^\s*[-*] ',l):
            if lst!='ul':close();o.append('<ul>');lst='ul'
            o.append('<li>'+inl(re.sub(r'^\s*[-*] ','',l))+'</li>')
        elif re.match(r'^\d+\. ',l):
            if lst!='ol':close();o.append('<ol>');lst='ol'
            o.append('<li>'+inl(re.sub(r'^\d+\. ','',l))+'</li>')
        elif l.startswith('>'):close();o.append(f'<blockquote>{inl(l.lstrip("> "))}</blockquote>')
        elif l.strip()=='':close()
        else:close();o.append(f'<p>{inl(l)}</p>')
    close()
    if tbl:o.append('<div class=scroll><table>'+''.join('<tr>'+''.join(f'<td>{c}</td>' for c in r)+'</tr>' for r in tbl)+'</table></div>')
    return ''.join(o)
G=json.loads(rd('book/grades.json') or '{}');S=json.loads(rd('hiring/scorecards.json'));st={r['who']:r for r in json.loads(rd('book/stats.json') or '[]')}
bk=lambda s:s['slug'].split('-',1)[1]
def chat(t):
    out=[];teamcol={}
    for m in re.split(r'\n(?=\*\*[\w]+\*\* \d\d:\d\d\n)',rd(f'teams/{t}/chat.md')):
        k=re.match(r'\*\*(\w+)\*\* (\d\d:\d\d)\n([\s\S]*)',m.strip())
        if not k:continue
        i=teamcol.setdefault(k[1],len(teamcol));out.append(f'<div class="msg w{i}"><span class=who>{e(k[1].title())}</span><time>{k[2]}</time>{md(k[3].strip())}</div>')
    return len(out),''.join(out)
games=G.get('games',[]);RUB=G.get('rubric',[]);teams=G.get('teams',[])
def gcard(g):
    return f'''<article class=game><a href="{e(g['url'])}"><img src="img/{g['key']}-1.jpg" alt="{e(g['alt'])}" width=1280 height=720></a><div class=gt><h3><a href="{e(g['url'])}">{e(g['name'])}</a></h3><b class=grade>{g['total']}</b></div><p>{e(g['hook'])}</p><p class=by>{e(g['by'])}</p></article>'''
def gdetail(g):
    bars=''.join(f'<li><span>{e(r[0])}</span><i style="--w:{100*g["scores"][k]/r[1]:.0f}%"></i><b>{g["scores"][k]}<small>/{r[1]}</small></b></li>' for k,r in enumerate(RUB))
    imgs=''.join(f'<img loading=lazy src="img/{g["key"]}-{n}.jpg" alt="{e(g["name"])} screenshot {n}">' for n in range(2,5) if os.path.exists(R+f'book/img/{g["key"]}-{n}.jpg'))
    return f'''<section class=gd id="{g['key']}"><h3>{e(g['name'])}</h3><div class=cols><div><ul class=bars>{bars}</ul></div><div>{md(g['review'])}</div></div><div class=shots>{imgs}</div></section>'''
hired=[r for r in S if r.get('hired')]
def person(r):
    p=G.get('people',{}).get(bk(r),{});k=st.get(bk(r),{})
    return f'''<article class=p><div class=ph><h4>{e(r['name'])}</h4><b>{e(p.get('grade',''))}</b></div><p class=by>{e(r['title'])}, {e(r['bio'])}</p><p>{e(p.get('note',''))}</p><dl><div><dt>Interview</dt><dd>{r['total']}</dd></div><div><dt>Tool calls</dt><dd>{k.get('calls','')}</dd></div><div><dt>Tokens written</dt><dd>{k.get('tokens',0)//1000}k</dd></div></dl><details><summary>Interview answers</summary>{md(rd('hiring/interviews/'+r['slug']+'.md'))}</details></article>'''
def pitches(t,w):
    L=[('First pitch',''),('Second round','round2-'),('No soulslike','next-'),('World first','r3-'),('Open setting','open-'),('The Rust loop','rust-')]
    return [(lab,f'teams/{t}/pitches/{p}{w}.md') for lab,p in L if os.path.exists(R+f'teams/{t}/pitches/{p}{w}.md')]
def teamsec(t,g):
    n,c=chat(t);mem=[r for r in S if r.get('hired')==t]
    pit=''.join(f'<details><summary>{e(r["name"])}: every pitch ({len(P)})</summary>'+''.join(f'<h5>{e(lab)}</h5>{md(rd(p))}' for lab,p in P)+'</details>' for r in mem for P in [pitches(t,bk(r))])
    return f'''<section class=team><h3>{e(g['name'])} <small>{e(g['by'])}</small></h3><div class=people>{''.join(person(r) for r in mem)}</div><div class=docs>{pit}<details><summary>Design document</summary>{md(rd(f'teams/{t}/DESIGN.md'))}</details>{('<details><summary>OFF SEASON design document</summary>'+md(rd('teams/team1/DESIGN-OFFSEASON.md'))+'</details>') if t=='team1' else ''}{''.join(f'<details><summary>{lab}</summary>{md(rd(p))}</details>' for lab,p in [('Cold playtest 1',f'teams/{t}/playtest-1.md'),('Cold playtest 2',f'teams/{t}/playtest-2.md'),('OFF SEASON cold playtest','teams/team1/offseason-playtest-1.md' if t=='team1' else '-')] if rd(p))}</div><details class=chat {'open' if False else ''}><summary>Team chat, complete: {n} messages</summary>{c}</details></section>'''
def chatfile(f):
    out=[];col={}
    for m in re.split(r'\n(?=\*\*[\w]+\*\* \d\d:\d\d\n)',rd(f)):
        k=re.match(r'\*\*(\w+)\*\* (\d\d:\d\d)\n([\s\S]*)',m.strip())
        if k:i=col.setdefault(k[1],len(col));out.append(f'<div class="msg w{i}"><span class=who>{e(k[1].title())}</span><time>{k[2]}</time>{md(k[3].strip())}</div>')
    return len(out),''.join(out)
def pivotsec(n,name,who):
    c,h=chatfile(f'rooms/pivot{n}/chat.md');P=sorted(glob.glob(R+f'rooms/pivot{n}/pitches/*.md'))
    return f'<section class=team><h3>{e(name)} <small>{e(who)}</small></h3><div class=docs>'+''.join(f'<details><summary>Pitch by {e(os.path.basename(q)[:-3].title())}</summary>{md(open(q,encoding="utf8").read())}</details>' for q in P)+f'<details><summary>The plan</summary>{md(rd(f"rooms/pivot{n}/PIVOT.md"))}</details></div><details class=chat><summary>Team chat, complete: {c} messages</summary>{h}</details></section>'
pivotsec_all=lambda:''.join(pivotsec(*a) for a in G.get('pivots',[]))
rows=''.join(f'<tr class="{ "h" if r.get("hired") else "" }"><td class=name>{e(r["name"])}</td><td>{e(r["title"])}</td><td>{r["total"]}</td><td>{e(G.get("names",{}).get(r.get("hired") or "", r.get("status") or "Sidelined"))}</td><td>{e(r["note"])}</td></tr>' for r in sorted(S,key=lambda r:-r['total']))
bench=''.join(f'<details><summary>{e(r["name"])}, {e(r["title"])}</summary>{md(rd("hiring/interviews/"+r["slug"]+".md"))}</details>' for r in S if not r.get('hired'))
css=rd('book/book.css')
page=f'''<!DOCTYPE html><html lang=en><head><meta charset=utf-8><title>The factory book</title><meta name="claude:search" content="{e(G.get('search',''))}"><meta name=viewport content="width=device-width,initial-scale=1"><link rel=stylesheet href="https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@800&family=Barlow:ital,wght@0,400;0,600;0,700;1,400&display=swap"><style>{css}</style></head><body>
<header><div class=in><h1>The factory book</h1><p class=lead>{e(G.get('lead',''))}</p></div><div class="in games">{''.join(gcard(g) for g in games if not g.get('off'))}</div></header>
<nav><div class="in scroll"><a href="#verdict">Grades</a><a href="#log">Boss's log</a><a href="#pivots">Pivots</a><a href="#teams">Teams and chats</a><a href="#hiring">Hiring</a><a href="#analysis">Analysis</a></div></nav>
<main><section id=verdict class=in><h2>{e(G.get('verdict_title','Grades'))}</h2>{''.join(gdetail(g) for g in games if not g.get('off'))}<h2>Stopped along the way</h2>{''.join(gdetail(g) for g in games if g.get('off'))}</section>
<section id=log class=band><div class=in><h2>Boss's log</h2><div class=log>{md(rd('book/boss-log.md').split(chr(10),1)[1])}</div></div></section>
<section id=pivots class=in><h2>The pivots, 31 December</h2>{pivotsec_all()}</section>
<section id=teams class=band><div class=in><h2>Teams and chats, 26 December</h2>{md(G.get('teams_intro',''))}{''.join(teamsec(t['team'],t) for t in teams)}</div></section>
<section id=hiring><div class=in><h2>{e(G.get('hiring_title','Hiring'))}</h2>{md(G.get('hiring',''))}<div class=scroll><table class=roster><thead><tr><th>Candidate<th>Role<th>Score<th>Result<th>Note</tr></thead><tbody>{rows}</tbody></table></div><h3>Everyone who did not get a seat</h3><div class=bench>{bench}</div></div></section>
<section id=analysis class=in><h2>Analysis</h2><div class=ana>{md(G.get('analysis',''))}</div></section></main></body></html>'''
open(R+'book/index.html','w',encoding='utf8').write(page);print(len(page)//1024,'KB',len(games),'games')
