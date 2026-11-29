#!/usr/bin/env python3
"""Build the Second Chance trailer page into a folder ready to publish.

    python3 second-chance/trailer/build.py --play <game link> --arcade <arcade link> --out <dir>

The links are passed in, not kept here: this repository is public. The stills come from playtest/.
"""
import argparse, os, re
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SHOTS = os.path.join(HERE, '..', 'playtest')
HERO = ('60-ferry-street.jpg', (150, 185, 1010, 560))  # cropped clear of the HUD and its toast

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--play', required=True)
    ap.add_argument('--arcade', required=True)
    ap.add_argument('--out', required=True)
    a = ap.parse_args()
    html = open(os.path.join(HERE, 'page.html'), encoding='utf-8').read()
    html = html.replace('{{PLAY_URL}}', a.play).replace('{{ARCADE_URL}}', a.arcade)
    os.makedirs(os.path.join(a.out, 'shots'), exist_ok=True)
    for name in sorted(set(re.findall(r'shots/([\w.-]+\.jpg)', html))):
        dst = os.path.join(a.out, 'shots', name)
        if name.startswith('hero-'):
            im = Image.open(os.path.join(SHOTS, HERO[0])).convert('RGB').crop(HERO[1])
        else:
            im = Image.open(os.path.join(SHOTS, name)).convert('RGB')
            if im.width > 1280:
                im = im.resize((1280, round(im.height * 1280 / im.width)))
        im.save(dst, quality=78 if not name.startswith('hero-') else 80, optimize=True, progressive=True)
    open(os.path.join(a.out, 'second-chance-trailer.html'), 'w', encoding='utf-8').write(html)
    print('built', a.out)

if __name__ == '__main__':
    main()
