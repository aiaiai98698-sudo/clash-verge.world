"""
处理站点标识图：裁切 → 圆形透明遮罩 → 导出多尺寸
--------------------------------------------------------------------------
输入：public/_source-logo.png（用户提供的 675×675，白底圆形渐变 + 白色猫头）
输出：
  public/logo.png            512×512 主标识（圆形透明）
  public/logo-96.png         96×96  头部/页脚展示
  public/favicon-32.png      32×32
  public/favicon-192.png     192×192（Android/PWA）
  public/apple-touch-icon.png 180×180（带白底的圆角方，iOS 会自己裁圆）
  public/favicon.ico         16/32/48 多尺寸（兼容旧浏览器）

用法：python scripts/seo/make-logo.py
"""

from PIL import Image, ImageDraw
import os

SRC = "public/_source-logo.png"
OUT = "public"


def content_bbox(img: Image.Image, threshold: int = 18) -> tuple[int, int, int, int]:
    """找出非白像素的包围盒（不含投影等浅灰）"""
    rgb = img.convert("RGB")
    w, h = rgb.size
    px = rgb.load()
    minx, miny, maxx, maxy = w, h, 0, 0
    step = max(1, w // 340)
    for y in range(0, h, step):
        for x in range(0, w, step):
            r, g, b = px[x, y]
            if r < 255 - threshold or g < 255 - threshold or b < 255 - threshold:
                if x < minx:
                    minx = x
                if y < miny:
                    miny = y
                if x > maxx:
                    maxx = x
                if y > maxy:
                    maxy = y
    return minx, miny, maxx, maxy


def circular(img: Image.Image, size: int, supersample: int = 4) -> Image.Image:
    """按圆形裁切并加抗锯齿透明遮罩"""
    big = img.resize((size * supersample, size * supersample), Image.LANCZOS).convert("RGBA")
    mask = Image.new("L", (size * supersample, size * supersample), 0)
    d = ImageDraw.Draw(mask)
    d.ellipse((0, 0, size * supersample - 1, size * supersample - 1), fill=255)
    big.putalpha(mask)
    return big.resize((size, size), Image.LANCZOS)


def rounded_square(img: Image.Image, size: int, radius_ratio: float = 0.22) -> Image.Image:
    """iOS 主屏图标：不透明圆角方，避免透明区域被填黑"""
    big = img.resize((size, size), Image.LANCZOS).convert("RGBA")
    mask = Image.new("L", (size, size), 0)
    d = ImageDraw.Draw(mask)
    r = int(size * radius_ratio)
    d.rounded_rectangle((0, 0, size - 1, size - 1), radius=r, fill=255)
    big.putalpha(mask)
    return big


src = Image.open(SRC).convert("RGB")
box = content_bbox(src)
print("内容包围盒:", box, "原尺寸:", src.size)

# 正方形裁切，四周留 2% 余量
x0, y0, x1, y1 = box
cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
half = int(max(x1 - x0, y1 - y0) / 2 * 1.02)
square = src.crop((cx - half, cy - half, cx + half, cy + half))
print("方形裁切:", square.size)

os.makedirs(OUT, exist_ok=True)

master = circular(square, 512)
master.save(os.path.join(OUT, "logo.png"), "PNG", optimize=True)

circular(square, 96).save(os.path.join(OUT, "logo-96.png"), "PNG", optimize=True)
circular(square, 64).save(os.path.join(OUT, "logo-64.png"), "PNG", optimize=True)
circular(square, 192).save(os.path.join(OUT, "favicon-192.png"), "PNG", optimize=True)
circular(square, 32).save(os.path.join(OUT, "favicon-32.png"), "PNG", optimize=True)

# iOS 主屏图标：白底圆角方，猫头居中略小
ios = Image.new("RGBA", (180, 180), (255, 255, 255, 255))
inner = circular(square, 150)
ios.alpha_composite(inner, (15, 15))
rounded_square(ios.convert("RGB"), 180, 0.2).save(os.path.join(OUT, "apple-touch-icon.png"), "PNG", optimize=True)

# favicon.ico：16 / 32 / 48
ico_sizes = [16, 32, 48]
frames = [circular(square, s) for s in ico_sizes]
frames[0].save(
    os.path.join(OUT, "favicon.ico"),
    format="ICO",
    sizes=[(s, s) for s in ico_sizes],
    append_images=frames[1:],
)

print("已导出：logo.png / logo-96.png / logo-64.png / favicon-32.png / favicon-192.png / apple-touch-icon.png / favicon.ico")
