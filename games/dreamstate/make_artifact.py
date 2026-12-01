#!/usr/bin/env python3
"""Make artifact.html: the same game as index.html, for publishing as a single web page (a claude.ai artifact).
It loads three.js r160 from jsDelivr and dreamcore.js (a small stand-in for the parts of Greybox 2 the dream uses)
instead of the engine copy, then game.js. Run after build.py:   python3 make_artifact.py"""
import pathlib, re
root = pathlib.Path(__file__).parent
page = (root / 'index.html').read_text(encoding='utf8')
head = re.search(r'<head>(.*?)</head>', page, re.S).group(1)
body = re.search(r'<body>(.*?)</body>', page, re.S).group(1)
head = re.sub(r'<meta charset[^>]*>\s*', '', head)
head = re.sub(r'<meta name="viewport"[^>]*>\s*', '', head)
body = re.sub(r'<script src="[^"]*"[^>]*></script>\s*', '', body)
body += ('<script src="https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js"></script>\n'
         '<script src="dreamcore.js"></script>\n<script src="game.js"></script>\n')
(root / 'artifact.html').write_text(head.strip() + '\n' + body.strip() + '\n', encoding='utf8')
print('artifact.html written')
