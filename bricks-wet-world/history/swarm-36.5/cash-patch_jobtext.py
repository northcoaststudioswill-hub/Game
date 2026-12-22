#!/usr/bin/env python3
"""Optional, for the merger: the four job-progress money strings the currency patch left alone because they sit in the jobs agent's
regions (pause board job list, cellar-door prompt, phone BASEMENTS row, office JOB BOARD banner). Run it after both patches.
Each replacement is applied only if its old text is still there exactly once; anything the jobs agent already rewrote is reported
and skipped.  usage: python3 patch_jobtext.py in.html out.html"""
import sys
s=open(sys.argv[1],encoding='utf-8').read()
E=[("t.textContent=j.title+' · $'+j.pay+", "t.textContent=j.title+' · '+moneyTxt(j.pay)+"),
   ("'Take the job: '+J.title+' · $'+J.pay,", "'Take the job: '+J.title+' · '+moneyTxt(J.pay),"),
   ("row(j.title+' · $'+j.pay,", "row(j.title+' · '+moneyTxt(j.pay),"),
   ("L.slice(0,3).map(j=>j.title+' $'+j.pay)", "L.slice(0,3).map(j=>j.title+' · '+moneyTxt(j.pay))")]
for a,b in E:
    c=s.count(a)
    if c==1: s=s.replace(a,b);print('applied ',a[:60])
    else: print('skipped',c,a[:60])
open(sys.argv[2],'w',encoding='utf-8').write(s)
