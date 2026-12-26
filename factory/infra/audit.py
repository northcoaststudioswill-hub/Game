# Reads the agents' own transcripts: tool calls, tokens, minutes, and any path that points into another team's room.
import json,glob,re,os,sys
T='/tmp/claude-0/-home-user/68a2d6ef-1573-5246-9231-dba50572fdf6/tasks/'
TEAM=dict(hollis=1,voss=1,marchetti=1,abara=2,doyle=2,fitzgerald=2,tull=3,okafor=3,castellan=3,whitcomb=3)
R='/home/user/Game/factory/'
ros={r['no']:r for r in json.load(open(R+'hiring/roster.json'))}
out=[];leaks=[]
for f in glob.glob(T+'a*.output'):
    who=None;calls={};tok=0;seen={};ts=[];msgs=0
    for l in open(f,errors='ignore'):
        try:d=json.loads(l)
        except:continue
        m=d.get('message') or {};c=m.get('content')
        if who is None:
            s=json.dumps(c) if c else ''
            k=re.search(r'interview candidate (\d+)',s)
            if k: who=ros[int(k[1])]['slug'].split('-',1)[1]
        if d.get('timestamp') and d.get('type') in('assistant','user'):ts.append(d['timestamp'])
        if d.get('type')!='assistant':continue
        u=m.get('usage') or {};seen[m.get('id')]=u.get('output_tokens',0) or 0
        for x in c if isinstance(c,list) else []:
            if x.get('type')!='tool_use':continue
            calls[x['name']]=calls.get(x['name'],0)+1;s=json.dumps(x['input'])
            t=TEAM.get(who)
            if t:
                # 06:56: the owner merged team3 into team1, so 1 and 3 may see each other from then on
                # 06:59: the owner moved team2 across as well; from then on all rooms are open
                ok={1,2,3} if d['timestamp']>'2026-12-26T06:59' else {1,3} if t in (1,3) and d['timestamp']>'2026-12-26T06:55' else {t}
                for o in {1,2,3}-ok:
                    if re.search(rf'teams/team{o}\b|team{o}/',s):leaks.append((who,d['timestamp'],x['name'],s[:200]))
                if re.search(r'teams/\*|teams/ |ls [^"|;&]*factory/teams/?["\s\\]|factory/hiring/(?!packets/|shots/work)',s) and d['timestamp']>'2026-12-26T06:13:35':leaks.append((who,d['timestamp'],x['name'],'? '+s[:200]))
    if who:out.append(dict(who=who,team=TEAM.get(who),tokens=sum(seen.values()),calls=sum(calls.values()),kinds=calls,first=min(ts),last=max(ts)))
out.sort(key=lambda r:(r['team'] or 9,r['who']))
json.dump(out,open(R+'book/stats.json','w'),indent=1)
if len(sys.argv)>1:
    for r in out:
        if r['team']:print(r['team'],r['who'],r['tokens'],r['calls'],r['last'][11:19])
print('agents',len(out),'output tokens',sum(r['tokens'] for r in out),'tool calls',sum(r['calls'] for r in out));print('LEAKS',len(leaks));[print(l) for l in leaks[:20]]
