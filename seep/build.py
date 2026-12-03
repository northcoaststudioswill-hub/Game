#!/usr/bin/env python3
"""Builds seep/index.html (one self-contained page) from seep/src/."""
import glob, os
here = os.path.dirname(os.path.abspath(__file__))
js = "\n".join(open(f, encoding="utf-8").read() for f in sorted(glob.glob(os.path.join(here, "src", "*.js"))))
html = open(os.path.join(here, "src", "shell.html"), encoding="utf-8").read().replace("/*__JS__*/", js)
open(os.path.join(here, "index.html"), "w", encoding="utf-8").write(html)
print("built index.html:", len(html), "bytes")
