"""
生成 README 用截图：从 shots/ 取真实渲染图，缩到 1200 宽并压缩
输出目录：docs/images/
"""

from PIL import Image
import os

os.makedirs("docs/images", exist_ok=True)

# (源文件, 输出名, 目标宽度)
JOBS = [
    ("shots/qa-home-1440.png", "readme-home.png", 1200),
    ("shots/qa-brands-library-1440.png", "readme-brand-library.png", 1200),
    ("shots/qa-brands-guangsuyun-1440.png", "readme-brand-profile.png", 1200),
    ("shots/qa-clients-matrix-1440.png", "readme-matrix.png", 1200),
    ("shots/qa-brands-compare-onetime-packs-compared-1440.png", "readme-comparison.png", 1200),
    ("shots/qa-changelog-1440.png", "readme-changelog.png", 1200),
]

for src, out, width in JOBS:
    if not os.path.exists(src):
        print("skip (missing):", src)
        continue
    im = Image.open(src).convert("RGB")
    # 只保留顶部区域，避免整屏高度过大
    crop_h = min(im.height, 820)
    im = im.crop((0, 0, im.width, crop_h))
    ratio = width / im.width
    im = im.resize((width, int(im.height * ratio)), Image.LANCZOS)
    path = os.path.join("docs/images", out)
    im.save(path, "PNG", optimize=True)
    print(f"{path}  {im.size}  {os.path.getsize(path)//1024}KB")

# 标识图单独复制一份给 README
if os.path.exists("public/logo.png"):
    logo = Image.open("public/logo.png").convert("RGBA").resize((128, 128), Image.LANCZOS)
    logo.save("docs/images/readme-logo.png", "PNG", optimize=True)
    print("docs/images/readme-logo.png  128x128")
