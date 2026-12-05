"""Crop the key art into common store sizes (landscape only; the tall library image needs its own shot)."""
from PIL import Image
import os
here = os.path.dirname(os.path.abspath(__file__))
src = Image.open(os.path.join(here, 'keyart-1920x1080.png')).convert('RGB')
W, H = src.size
for name, (w, h) in {'header-920x430': (920, 430), 'capsule-616x353': (616, 353), 'small-462x174': (462, 174)}.items():
    # keep the full width and crop height from the top, so the logo (top left) and Kip (right) stay in
    ch = round(W * h / w)
    box = (0, 0, W, ch) if ch <= H else ((W - round(H * w / h)) // 2, 0, (W + round(H * w / h)) // 2, H)
    src.crop(box).resize((w, h), Image.LANCZOS).save(os.path.join(here, f'{name}.png'))
    print(name, box)
