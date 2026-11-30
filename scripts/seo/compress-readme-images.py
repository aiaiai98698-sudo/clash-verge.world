"""
在上一步基础上做调色板量化，压缩 README 截图体积
"""

from PIL import Image
import os, glob

for path in sorted(glob.glob("docs/images/readme-*.png")):
    if path.endswith("readme-logo.png"):
        continue
    before = os.path.getsize(path)
    im = Image.open(path).convert("RGB")
    q = im.quantize(colors=160, method=Image.MEDIANCUT, dither=Image.FLOYDSTEINBERG)
    q.save(path, "PNG", optimize=True)
    after = os.path.getsize(path)
    print(f"{os.path.basename(path):32s} {before//1024:4d}KB -> {after//1024:4d}KB")
