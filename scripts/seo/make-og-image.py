"""
生成站点默认 Open Graph 分享图 (1200x630 PNG)
--------------------------------------------------------------------------
设计与站点 DNA 一致：白底工作台 + 右侧深蓝观测面板 + 细网格 + 节点关系图。
不加载任何网络字体，使用系统可用字体。
输出：public/og-default.png
"""

from PIL import Image, ImageDraw, ImageFont
import os

W, H = 1200, 630
BG = (245, 247, 250)
SURFACE = (255, 255, 255)
INK = (15, 23, 42)
INK_SOFT = (51, 65, 85)
MUTED = (100, 116, 139)
ACCENT = (37, 99, 235)
LAB_BG = (20, 35, 56)
LAB_LINE = (42, 63, 92)
LAB_INK = (230, 238, 251)
LAB_MUTED = (139, 163, 194)
LAB_ACCENT = (86, 168, 255)
OK = (16, 185, 129)
WARN = (242, 177, 60)

SANS_CANDIDATES = [
    r"C:\Windows\Fonts\msyh.ttc",
    r"C:\Windows\Fonts\simhei.ttf",
    r"C:\Windows\Fonts\segoeui.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
]

MONO_CANDIDATES = [
    r"C:\Windows\Fonts\consola.ttf",
    r"C:\Windows\Fonts\cour.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
]


def load_font(candidates, size):
    for path in candidates:
        if os.path.exists(path):
            try:
                return ImageFont.truetype(path, size)
            except OSError:
                continue
    return ImageFont.load_default()


f_h1 = load_font(SANS_CANDIDATES, 62)
f_h2 = load_font(SANS_CANDIDATES, 30)
f_body = load_font(SANS_CANDIDATES, 22)
f_sans_small = load_font(SANS_CANDIDATES, 16)
f_label = load_font(MONO_CANDIDATES, 17)
f_num = load_font(MONO_CANDIDATES, 30)
f_small = load_font(MONO_CANDIDATES, 15)
f_stat = load_font(SANS_CANDIDATES, 18)


def has_cjk(font):
    try:
        return font.getmask("\u4e2d").getbbox() is not None
    except Exception:
        return False


CJK_OK = has_cjk(f_body)

img = Image.new("RGB", (W, H), BG)
d = ImageDraw.Draw(img)

# ---- 左侧工作台 ----
d.rectangle([0, 0, 760, H], fill=SURFACE)

# ---- 右侧观测面板 ----
panel_x0 = 760
d.rectangle([panel_x0, 0, W, H], fill=LAB_BG)
for x in range(panel_x0, W, 32):
    d.line([(x, 0), (x, H)], fill=(26, 42, 64), width=1)
for y in range(0, H, 32):
    d.line([(panel_x0, y), (W, y)], fill=(26, 42, 64), width=1)

# ---- Logo（使用站点标识图） ----
lx, ly, ls = 72, 62, 60
if os.path.exists("public/logo.png"):
    mark = Image.open("public/logo.png").convert("RGBA").resize((ls, ls), Image.LANCZOS)
    img.paste(mark, (lx, ly), mark)
else:
    # 占位：标识图缺失时的等价方块，保证脚本仍能跑通
    d.rounded_rectangle([lx, ly, lx + ls, ly + ls], radius=12, fill=INK)

d.text((lx + ls + 18, ly + 2), "Clash\u8ba2\u9605" if CJK_OK else "Clash Subscribe", font=f_h2, fill=INK)
d.text((lx + ls + 18, ly + 38), "CLASH SUBSCRIPTION LAB", font=f_label, fill=MUTED)

# ---- 标题 ----
title_y = 186
d.text((72, title_y), "Clash \u8ba2\u9605\u77e5\u8bc6\u5e93" if CJK_OK else "Clash Subscription Library", font=f_h1, fill=INK)
d.text((72, title_y + 76), "\u4e0e\u7f51\u7edc\u670d\u52a1\u51b3\u7b56\u4e2d\u5fc3" if CJK_OK else "and Network Decision Center", font=f_h1, fill=INK)

d.rectangle([72, title_y + 172, 132, title_y + 176], fill=ACCENT)

sub = (
    "\u5ba2\u6237\u7aef\u517c\u5bb9\u6027 \u00b7 32 \u4e2a\u54c1\u724c\u6863\u6848 \u00b7 \u5957\u9910\u4ef7\u683c\u6bd4\u8f83 \u00b7 \u8ba2\u9605\u6545\u969c\u8bca\u65ad"
    if CJK_OK
    else "Client compatibility - 32 brand profiles - pricing - diagnostics"
)
d.text((72, title_y + 202), sub, font=f_body, fill=INK_SOFT)

# ---- 统计 ----
stats = [
    ("32", "\u54c1\u724c\u6863\u6848" if CJK_OK else "brands"),
    ("24", "\u5ba2\u6237\u7aef" if CJK_OK else "clients"),
    ("231", "\u5957\u9910\u8bb0\u5f55" if CJK_OK else "plans"),
    ("36", "\u4e8c\u7ea7\u4e13\u9898" if CJK_OK else "topics"),
]
sx = 72
for value, label in stats:
    d.text((sx, 480), value, font=f_num, fill=ACCENT)
    d.text((sx, 520), label, font=f_stat, fill=MUTED)
    sx += 152

d.text((72, 576), "clash-verge.world", font=f_small, fill=MUTED)
d.text(
    (232, 575),
    "\u00b7  \u72ec\u7acb\u7b2c\u4e09\u65b9\u5185\u5bb9\u7ad9 \u00b7 \u975e\u4efb\u4f55\u54c1\u724c\u5b98\u65b9\u7f51\u7ad9" if CJK_OK else "independent third-party site",
    font=f_sans_small,
    fill=MUTED,
)

# ---- 右侧：节点关系与测速记录 ----
px = panel_x0 + 40
d.text((px, 72), "NETWORK PATH OBSERVATORY", font=f_small, fill=LAB_MUTED)
d.line([(px, 100), (W - 40, 100)], fill=LAB_LINE, width=1)

card_y = 138
d.rounded_rectangle([px, card_y, px + 330, card_y + 100], radius=6, fill=(27, 45, 70), outline=LAB_LINE, width=1)
d.rectangle([px, card_y, px + 4, card_y + 100], fill=ACCENT)
d.text((px + 20, card_y + 14), "SUBSCRIPTION", font=f_small, fill=LAB_MUTED)
d.rounded_rectangle([px + 20, card_y + 40, px + 152, card_y + 48], radius=2, fill=LAB_ACCENT)
d.rounded_rectangle([px + 20, card_y + 58, px + 112, card_y + 66], radius=2, fill=LAB_LINE)
d.rounded_rectangle([px + 20, card_y + 76, px + 134, card_y + 84], radius=2, fill=LAB_LINE)

rows = [
    ("\u9999\u6e2f", "22ms", "529Mbps", OK),
    ("\u65b0\u52a0\u5761", "46ms", "387Mbps", OK),
    ("\u7f8e\u56fd", "143ms", "18Mbps", WARN),
]

ry = 288
d.text((px, ry - 34), "BENCHMARK RECORD  \u00b7  2026-10-19", font=f_small, fill=LAB_MUTED)
for name, lat, dl, tone in rows:
    d.line([(px, ry + 28), (W - 40, ry + 28)], fill=LAB_LINE, width=1)
    d.ellipse([px + 2, ry + 13, px + 10, ry + 21], fill=tone)
    d.text((px + 24, ry + 2), name, font=f_body, fill=LAB_INK)
    d.text((px + 150, ry + 6), lat, font=f_small, fill=LAB_MUTED)
    d.text((px + 240, ry + 2), dl, font=f_body, fill=LAB_INK)
    ry += 54

d.text((px, H - 72), "VALUES ARE USER-REPORTED, NOT INDEPENDENT TESTS", font=f_small, fill=LAB_MUTED)

os.makedirs("public", exist_ok=True)
img.save("public/og-default.png", "PNG", optimize=True)
print("wrote public/og-default.png", img.size, "CJK:", CJK_OK)
