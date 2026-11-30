#!/usr/bin/env python3
"""Builds docs/review/index.html: the blind playtest review laid out as a magazine spread, pictures inside.
usage: python3 tools/review.py   (reads docs/review/review.md, picks.txt and shots/)"""
import base64, html, pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent / 'docs' / 'review'
md = (root / 'review.md').read_text(encoding='utf8')
picks = [l.split('|', 1) for l in (root / 'picks.txt').read_text(encoding='utf8').splitlines() if '|' in l]
def img(name):
    p = root / 'shots' / (pathlib.Path(name.strip()).stem + '.jpg')
    return 'data:image/jpeg;base64,' + base64.b64encode(p.read_bytes()).decode()
def inline(s):
    s = html.escape(s, quote=False)
    s = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', s)
    return re.sub(r'\*(.+?)\*', r'<em>\1</em>', s)
title = re.search(r'^# (.+)$', md, re.M).group(1)
stand = re.search(r'^\*\*(.+?)\*\*\s*$', md, re.M).group(1)
body_md = md.split('---')[0]
body_md = body_md[body_md.index(stand) + len(stand) + 2:]
tail = md.split('---', 1)[1]
good = re.findall(r'^- (.+)$', tail.split('**THE NOT SO GOOD**')[0], re.M)
bad = re.findall(r'^- (.+)$', tail.split('**THE NOT SO GOOD**')[1].split('**SCORE')[0], re.M)
score = re.search(r'SCORE: (\d+)/10', tail).group(1)
verdict = re.search(r'^\*(.+)\*\s*$', tail.split('SCORE')[1], re.M).group(1)
liked = re.search(r'\*\*If you liked\.\.\.\*\* (.+)', tail).group(1)
# body: paragraphs, ## heads and bullet lists, with a picture after every second section
out, fig, sec = [], 2, 0
for block in re.split(r'\n\s*\n', body_md.strip()):
    b = block.strip()
    if b.startswith('## '):
        sec += 1
        if sec > 1 and fig < len(picks):
            n, c = picks[fig]; fig += 1
            out.append(f'<figure class="inl"><img src="{img(n)}" alt="{html.escape(c.strip())}"><figcaption>{inline(c.strip())}</figcaption></figure>')
        out.append(f'<h2>{inline(b[3:])}</h2>')
    elif b.startswith('- '):
        out.append('<ul>' + ''.join(f'<li>{inline(l[2:])}</li>' for l in b.splitlines() if l.startswith('- ')) + '</ul>')
    else:
        out.append(f'<p>{inline(" ".join(b.splitlines()))}</p>')
rest = ''.join(f'<figure><img src="{img(n)}" alt="{html.escape(c.strip())}"><figcaption>{inline(c.strip())}</figcaption></figure>' for n, c in picks[fig:])
lead, second = picks[0], picks[1]
page = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Outdoor Cat Review</title>
<style>
:root{{--bg:#f4efe6;--paper:#fffdf8;--ink:#17130f;--soft:#6b6157;--rule:#d9cfbf;--accent:#e2452f;--accent2:#1f6f8b;--good:#2f7d46;--bad:#b23a2a}}
@media (prefers-color-scheme:dark){{:root:not([data-theme="light"]){{--bg:#14110e;--paper:#1d1915;--ink:#f3ece1;--soft:#b3a796;--rule:#3a3229}}}}
:root[data-theme="dark"]{{--bg:#14110e;--paper:#1d1915;--ink:#f3ece1;--soft:#b3a796;--rule:#3a3229}}
*{{box-sizing:border-box}}body{{margin:0;background:var(--bg);color:var(--ink);font:17px/1.65 Georgia,"Iowan Old Style","Times New Roman",serif}}
.sheet{{max-width:1080px;margin:0 auto;background:var(--paper);padding:0 0 48px;box-shadow:0 0 40px rgba(0,0,0,.12)}}
.mast{{display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:14px 24px;border-bottom:3px solid var(--ink);font:800 13px/1 system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase}}
.mast b{{font:900 clamp(22px,4vw,34px)/1 system-ui,sans-serif;letter-spacing:-.02em;text-transform:none}}.mast b i{{color:var(--accent);font-style:normal}}
.hero{{position:relative}}.hero img{{display:block;width:100%;height:clamp(240px,48vw,520px);object-fit:cover}}
.hero .tag{{position:absolute;top:16px;left:16px;background:var(--accent);color:#fff;font:800 12px/1 system-ui,sans-serif;letter-spacing:.14em;padding:8px 10px;text-transform:uppercase}}
.score{{position:absolute;right:20px;bottom:-44px;width:112px;height:112px;border-radius:50%;background:var(--accent);color:#fff;display:grid;place-items:center;text-align:center;box-shadow:0 6px 20px rgba(0,0,0,.25);border:5px solid var(--paper)}}
.score b{{display:block;font:900 46px/1 system-ui,sans-serif}}.score span{{font:700 11px/1 system-ui,sans-serif;letter-spacing:.12em}}
.head{{padding:28px 24px 8px;max-width:820px}}
@media (max-width:600px){{.score{{width:80px;height:80px;bottom:-30px;right:14px}}.score b{{font-size:32px}}.score span{{font-size:8px}}.head{{padding-top:40px}}.mast span{{display:none}}}}
.kicker{{font:800 12px/1 system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:var(--accent2)}}
h1{{font:900 clamp(32px,6vw,62px)/1.02 system-ui,sans-serif;letter-spacing:-.02em;margin:10px 0 14px}}
.stand{{font-size:clamp(18px,2.4vw,22px);line-height:1.45;color:var(--soft);margin:0 0 12px;font-style:italic}}
.by{{font:600 13px/1.4 system-ui,sans-serif;color:var(--soft);border-top:1px solid var(--rule);padding-top:10px}}
.cols{{display:grid;grid-template-columns:1fr;gap:28px;padding:16px 24px}}
@media (min-width:900px){{.cols{{grid-template-columns:1fr 300px}}}}
article p:first-of-type::first-letter{{float:left;font:900 64px/.82 system-ui,sans-serif;margin:6px 8px 0 0;color:var(--accent)}}
article h2{{font:900 22px/1.2 system-ui,sans-serif;margin:30px 0 8px;letter-spacing:-.01em;border-top:3px solid var(--ink);padding-top:10px}}
article ul{{padding-left:20px}}article li{{margin:6px 0}}
figure{{margin:22px 0}}figure img{{display:block;width:100%;border:1px solid var(--rule)}}
figcaption{{font:500 13px/1.45 system-ui,sans-serif;color:var(--soft);margin-top:6px;border-left:3px solid var(--accent);padding-left:8px}}
aside .box{{background:var(--bg);border:1px solid var(--rule);padding:16px;margin-bottom:18px;font-family:system-ui,sans-serif;font-size:15px;line-height:1.5}}
aside h3{{margin:0 0 10px;font:900 14px/1 system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase}}
aside ul{{margin:0;padding-left:18px}}aside li{{margin:7px 0}}
.g h3{{color:var(--good)}}.b h3{{color:var(--bad)}}
.verdict{{background:var(--ink);color:var(--paper);padding:18px}}.verdict .n{{font:900 56px/1 system-ui,sans-serif;color:var(--accent)}}.verdict .n small{{font-size:22px;color:var(--paper)}}
.verdict p{{margin:8px 0 0;font:600 16px/1.45 system-ui,sans-serif}}
.gallery{{display:grid;gap:14px;padding:0 24px;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))}}
.foot{{margin:30px 24px 0;padding-top:12px;border-top:1px solid var(--rule);font:500 12px/1.5 system-ui,sans-serif;color:var(--soft)}}
</style></head><body><div class="sheet">
<div class="mast"><b>Side<i>Quest</i></b><span>Reviews · Indie · Extraction</span></div>
<div class="hero"><span class="tag">Review</span><img src="{img(lead[0])}" alt="{html.escape(lead[1].strip())}"><div class="score"><div><b>{score}</b><span>OUT OF 10</span></div></div></div>
<div class="head"><div class="kicker">Outdoor Cat · North Coast Studios · Played on controller</div><h1>{inline(title)}</h1><p class="stand">{inline(stand)}</p>
<div class="by">Reviewed blind: three raids, about 150 controller inputs, no manual</div></div>
<div class="cols"><article>
<figure class="inl"><img src="{img(second[0])}" alt="{html.escape(second[1].strip())}"><figcaption>{inline(second[1].strip())}</figcaption></figure>
{''.join(out)}</article>
<aside><div class="verdict"><div class="n">{score}<small>/10</small></div><p>{inline(verdict)}</p></div>
<div class="box g"><h3>The good</h3><ul>{''.join(f'<li>{inline(x)}</li>' for x in good)}</ul></div>
<div class="box b"><h3>The not so good</h3><ul>{''.join(f'<li>{inline(x)}</li>' for x in bad)}</ul></div>
<div class="box"><h3>If you liked</h3>{inline(liked)}</div></aside></div>
<div class="gallery">{rest}</div>
<div class="foot">An internal blind playtest for North Coast Studios, set as a magazine page. The reviewer played with a controller only and saw no code, docs or manual. Side Quest is a made-up name for this layout.</div>
</div></body></html>'''
(root / 'index.html').write_text(page, encoding='utf8'); print(root / 'index.html', len(page), 'bytes')
