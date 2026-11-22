# -*- coding: utf-8 -*-
"""
Woodtech — presentation builder (16:9, RU).
Design system is taken from styles/tokens.css of the site.

Renders two artifacts from one scene description:
  * Woodtech-presentation.pptx  — real editable PowerPoint file
  * preview/slide-*.png         — pixel preview for layout QA

Run:  python presentation/build.py
"""

import os
from PIL import Image, ImageDraw, ImageFont
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR, MSO_AUTO_SIZE
from pptx.enum.shapes import MSO_SHAPE
from pptx.oxml.ns import qn
from lxml import etree

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "presentation")
PREVIEW_DIR = os.path.join(OUT_DIR, "preview")
FONT_TTF = os.path.join(ROOT, "assets", "fonts", "Raleway-Variable.ttf")

# ---------- Design tokens (mirrors styles/tokens.css) ----------
ACCENT = "F88500"
ACCENT_HOVER = "E07A00"
DARK = "171A1A"
DARK2 = "202328"
TEXT = "333333"
MUTED = "6F7A8B"
MUTED2 = "989DA5"
LINE = "E4E6E8"
LINE_DARK = "2D3038"
WHITE = "FFFFFF"
SOFT = "FAFAFA"

FONT = "Raleway"

SW, SH = 13.333, 7.5          # slide size, inches
ML = 0.9                      # left/right margin
CW = SW - ML * 2              # content width

# =====================================================================
#  Scene primitives
# =====================================================================

def rect(x, y, w, h, color, alpha=None, line=None, line_w=0.75):
    return {"op": "rect", "x": x, "y": y, "w": w, "h": h,
            "color": color, "alpha": alpha, "line": line, "line_w": line_w}


def grad(x, y, w, h, color, a1, a2, angle=0):
    return {"op": "grad", "x": x, "y": y, "w": w, "h": h,
            "color": color, "a1": a1, "a2": a2, "angle": angle}


def image(path, x, y, w, h, trim=False, pre=None):
    return {"op": "image", "path": path, "x": x, "y": y, "w": w, "h": h,
            "trim": trim, "pre": pre}


def text(s, x, y, w, h, size=10, weight=400, color=TEXT, alpha=None,
         line=1.4, align="l", anchor="t", spc=0, caps=False):
    return {"op": "text", "s": s, "x": x, "y": y, "w": w, "h": h,
            "size": size, "weight": weight, "color": color, "alpha": alpha,
            "line": line, "align": align, "anchor": anchor,
            "spc": spc, "caps": caps}


def vline(x, y, h, color=LINE, w=0.01, alpha=None):
    return rect(x, y, w, h, color, alpha)


# =====================================================================
#  Shared blocks
# =====================================================================

def logo(mark_x, mark_y, dark_bg=True, scale=1.0):
    """Logo lockup: accent outlined square + WOODTECH / ARCHITECTURE."""
    a55 = 0.55
    m = 0.135 * scale
    return [
        rect(mark_x, mark_y, m, m, "none", line=ACCENT, line_w=1.75),
        text("Woodtech", mark_x + m + 0.10, mark_y - 0.055 * scale,
             2.2, 0.22 * scale, size=11.5 * scale, weight=800,
             color=WHITE if dark_bg else DARK, line=1.0, spc=0.02, caps=True),
        text("Architecture", mark_x + m + 0.10, mark_y + 0.135 * scale,
             2.2, 0.16 * scale, size=6.3 * scale, weight=400,
             color=WHITE if dark_bg else MUTED, alpha=a55 if dark_bg else None,
             line=1.0, spc=0.26, caps=True),
    ]


def page_mark(n, total, dark_bg=False, y=7.12):
    col = WHITE if dark_bg else MUTED2
    return [
        text("Woodtech Architecture", ML, y, 4.0, 0.2, size=6.5, weight=500,
             color=col, alpha=0.45 if dark_bg else None, line=1.0, spc=0.14,
             caps=True),
        text("%02d / %02d" % (n, total), SW - ML - 1.0, y, 1.0, 0.2,
             size=6.5, weight=700, color=col,
             alpha=0.55 if dark_bg else None, line=1.0, align="r"),
    ]


def label(s, x, y, w=6.0):
    return text(s, x, y, w, 0.24, size=10.5, weight=800, color=ACCENT,
                line=1.2, spc=0.06, caps=True)


def pin_dot(x, y, size=0.05):
    return rect(x, y, size, size, ACCENT)


def contain_row(paths, x, y, h, gap=0.55):
    """Place images at fixed height, preserving aspect ratio, in a row."""
    ops, cx = [], x
    for p in paths:
        im = Image.open(os.path.join(ROOT, p))
        iw, ih = im.size
        w = h * iw / ih
        ops.append(image(p, cx, y, w, h))
        cx += w + gap
    return ops


# =====================================================================
#  Slides
# =====================================================================

def slide_1(total):
    ops = [image("public/images/hero-4.jpg", 0, 0, SW, SH)]
    ops.append(grad(0, 0, SW, SH, DARK, 0.92, 0.06, angle=0))
    ops.append(grad(0, 0, SW, SH, DARK, 0.02, 0.45, angle=270))

    ops += logo(ML, 0.60)
    ops.append(rect(ML, 1.19, CW, 0.008, WHITE, alpha=0.18))
    ops.append(text("Санкт-Петербург · Москва", 8.4, 0.62, CW - 7.5, 0.2,
                    size=8, weight=500, color=WHITE, alpha=0.55,
                    line=1.0, align="r", spc=0.08))

    ops.append(text("Тёплые интерьеры\nиз дерева", ML, 2.00, 7.4, 1.6,
                    size=43, weight=300, color=WHITE, line=1.16))

    ops.append(rect(ML, 3.72, 3.30, 0.44, ACCENT))
    ops.append(text("Архитектура · Дизайн · Дерево", ML, 3.86, 3.30, 0.24,
                    size=9.5, weight=500, color=WHITE, line=1.2,
                    align="c", spc=0.04))

    ops.append(rect(ML, 4.52, 5.05, 1.20, DARK2, alpha=0.90))
    ops.append(text("Проектируем и создаём экологичные интерьеры из дерева: "
                    "собственное производство, авторский надзор и монтаж под ключ.",
                    ML + 0.26, 4.52, 4.53, 1.20,
                    size=9.5, weight=400, color=WHITE, line=1.65, anchor="m"))

    # slider-style counter block (mirrors .hero__slider)
    bx, by, bw, bh = SW - 3.95, 6.85, 3.95, 0.65
    ops.append(rect(bx, by, bw, bh, DARK2, alpha=0.95))
    ops.append(text("01", bx + 0.34, by + 0.19, 0.6, 0.3, size=13, weight=800,
                    color=WHITE, line=1.0))
    ops.append(vline(bx + 0.70, by + 0.19, 0.26, WHITE, 0.01, alpha=0.30))
    ops.append(text("05", bx + 0.86, by + 0.19, 0.6, 0.3, size=13, weight=500,
                    color=WHITE, alpha=0.45, line=1.0))
    ops.append(rect(bx + 1.85, by + 0.31, 1.60, 0.035, WHITE, alpha=0.22))
    ops.append(rect(bx + 1.85, by + 0.31, 0.32, 0.035, ACCENT))
    return ops


def slide_2(total):
    ops = [rect(0, 0, SW, SH, WHITE)]
    # gallery-6: bright interior, keeps its subject under a portrait crop
    ops.append(image("public/images/project/gallery-6.jpg", ML, 0.85, 4.50, 5.60))

    x = 5.92
    ops.append(label("\\\\ Коротко о нас", x, 1.32))
    ops.append(text("Проектируем и создаём\nэкологичный комфорт", x, 1.68, 6.0, 1.0,
                    size=22, weight=800, color=TEXT, line=1.24))
    for i in range(3):
        ops.append(rect(x + i * 0.13, 2.78, 0.055, 0.055, ACCENT))
    ops.append(text("В работе мы используем только лучшие материалы рынка "
                    "по доступным ценам. Специалисты подберут подходящие "
                    "породы дерева, а дизайнеры разработают готовое решение.",
                    x, 3.05, 5.45, 0.8, size=9.5, weight=400, color="666666",
                    line=1.6))

    feats = [
        ("public/images/icon-leaf.png", "Безопасные\nматериалы",
         "Безопасность каждого материала подтверждена сертификатом "
         "европейского стандарта. Используем продукцию проверенных брендов."),
        ("public/images/icon-wood.png", "Качественная\nдревесина",
         "Только проверенная европейская древесина, которая служит долгие "
         "годы, сохраняя фактуру и безупречный внешний вид."),
    ]
    for i, (icon_path, title, body) in enumerate(feats):
        cx = x + i * 3.42
        ops.append(image(icon_path, cx, 3.98, 0.34, 0.34))
        ops.append(text(title, cx + 0.50, 3.96, 2.3, 0.62,
                        size=11.5, weight=700, color=TEXT, line=1.18))
        ops.append(text(body, cx, 4.86, 2.95, 1.0, size=8.5, weight=400,
                        color="666666", line=1.6))

    ops += page_mark(2, total)
    return ops


def slide_3(total):
    ops = [rect(0, 0, SW, SH, DARK)]
    ops.append(label("\\\\ Нам доверяют", ML, 0.95))
    ops.append(text("Цифры, которые\nговорят за нас", ML, 1.32, 6.2, 1.1,
                    size=22, weight=800, color=WHITE, line=1.24))
    ops.append(rect(ML, 2.28, 1.55, 0.012, LINE_DARK))

    stats = [
        ("860", "клиентов по всему миру"),
        ("23", "надёжных партнёра"),
        ("12", "поставщиков"),
        ("36", "лучших франчайзи"),
        ("108", "производителей мебели"),
        ("85", "сотрудников в команде"),
    ]
    gx, gy = ML, 2.92
    colw, rowh = 2.48, 1.55
    for i, (num, cap) in enumerate(stats):
        cx = gx + (i % 3) * colw
        cy = gy + (i // 3) * rowh
        ops.append(rect(cx, cy, colw - 0.30, 0.008, LINE_DARK))
        ops.append(text(num, cx, cy + 0.16, colw - 0.30, 0.6,
                        size=30, weight=800, color=WHITE, line=1.0))
        ops.append(text(cap, cx, cy + 0.74, colw - 0.42, 0.5,
                        size=9, weight=400, color=MUTED2, line=1.45))

    ax = 9.62
    ops.append(rect(ax - 0.02, 2.92, 0.008, 1.92, LINE_DARK))
    ops.append(text("Позвоните нам или оставьте заявку на сайте — "
                    "мы перезвоним в течение 10 минут.", ax + 0.32, 2.92,
                    2.45, 0.9, size=9, weight=400, color=MUTED2, line=1.6))
    ops.append(text("+7 (499) 246-75-32", ax + 0.32, 3.86, 2.50, 0.40,
                    size=18, weight=300, color=WHITE, line=1.2))
    ops.append(rect(ax + 0.32, 4.40, 2.30, 0.44, ACCENT))
    ops.append(text("Оформить заявку", ax + 0.32, 4.54, 2.30, 0.24,
                    size=8, weight=800, color=WHITE, line=1.0,
                    align="c", spc=0.06, caps=True))

    ops += contain_row(["public/images/partner-1.png", "public/images/partner-2.png",
                        "public/images/partner-3.png", "public/images/partner-4.png"],
                       ML, 6.30, 0.32, gap=0.62)

    ops += page_mark(3, total, dark_bg=True)
    return ops


def slide_4(total):
    ops = [rect(0, 0, SW, SH, SOFT)]
    ops.append(rect(0, 0, SW, 2.95, DARK2))

    ops.append(text("Представляем лучшие проекты нашей команды. Портфолио "
                    "поможет выбрать стиль, цвет дерева, фактуру и "
                    "расположение элементов.", ML, 1.52, 4.95, 1.2,
                    size=9, weight=400, color=WHITE, line=1.7, align="r"))
    ops.append(vline(6.28, 1.10, 0.95, LINE_DARK))
    ops.append(label("\\\\ Лучшие работы", 6.62, 1.14))
    ops.append(text("Создаём тёплую атмосферу\nвашего отдыха", 6.62, 1.50, 5.9, 1.0,
                    size=21, weight=800, color=WHITE, line=1.24))

    cards = [
        ("public/images/project-1.jpg", "Санкт-Петербург, Английский пр.",
         "Современная гостиная\nв древесных тонах", "128 м² · 2024", "Дуб, орех, латунь"),
        ("public/images/project-2.jpg", "Москва, Рублево-Успенское ш.",
         "Панорамная чилаут-зона\nдля чтения и отдыха", "96 м² · 2023", "Ясень, стекло, камень"),
        ("public/images/project-3.jpg", "Москва, На Якиманке",
         "Уютный лофт\nв светлых древесных тонах", "112 м² · 2024", "Дуб, лён, металл"),
    ]
    cy, cw, ch, gap = 2.50, 3.68, 4.02, 0.24
    for i, (img, addr, title, meta, mats) in enumerate(cards):
        cx = ML + i * (cw + gap)
        ops.append(rect(cx, cy, cw, ch, WHITE, line=LINE, line_w=0.75))
        ops.append(image(img, cx, cy, cw, 2.06))
        ops.append(pin_dot(cx + 0.32, cy + 2.34, 0.045))
        ops.append(text(addr, cx + 0.44, cy + 2.28, cw - 0.72, 0.24,
                        size=7.5, weight=500, color=MUTED, line=1.4))
        for d in range(3):
            ops.append(rect(cx + 0.32 + d * 0.10, cy + 2.66, 0.038, 0.038, ACCENT))
        ops.append(text(title, cx + 0.66, cy + 2.60, cw - 0.96, 0.8,
                        size=11.5, weight=800, color=TEXT, line=1.18))
        ops.append(rect(cx + 0.32, cy + 3.42, cw - 0.64, 0.008, LINE))
        ops.append(text(meta, cx + 0.32, cy + 3.56, 1.4, 0.24, size=8,
                        weight=700, color=TEXT, line=1.4))
        ops.append(text(mats, cx + 1.72, cy + 3.56, cw - 1.9, 0.24, size=8,
                        weight=400, color=MUTED, line=1.4, align="r"))
        ops.append(rect(cx, cy + ch - 0.04, 0.62, 0.04, ACCENT))

    ops += page_mark(4, total)
    return ops


def slide_5(total):
    ops = [rect(0, 0, SW, SH, WHITE)]
    ops.append(label("\\\\ Услуги", ML, 0.85))
    ops.append(text("Полный цикл — от концепта\nдо монтажа", ML, 1.20, 6.9, 1.0,
                    size=22, weight=800, color=TEXT, line=1.24))

    services = [
        ("01", "Дизайн интерьера", "Проект, 3D-визуализация, подбор материалов"),
        ("02", "Проектирование", "Рабочая документация, инженерия, сметы"),
        ("03", "Поставка дерева", "Проверенные породы и производители Европы"),
        ("04", "Ремонт", "Отделка и монтаж под ключ, авторский надзор"),
        ("05", "Концепт", "Планировки, коллажи и образ будущего дома"),
        ("06", "Выезд мастера", "Замер, консультация и оценка на объекте"),
    ]
    y0, rowh = 2.32, 1.00
    for i, (num, name, desc) in enumerate(services):
        cx = ML + (i % 2) * 3.55
        cy = y0 + (i // 2) * rowh
        ops.append(rect(cx, cy, 3.30, 0.008, LINE))
        ops.append(text(num, cx, cy + 0.16, 0.40, 0.2, size=8.5, weight=800,
                        color=ACCENT, line=1.0))
        ops.append(text(name, cx + 0.46, cy + 0.13, 2.84, 0.24,
                        size=11.5, weight=700, color=TEXT, line=1.2))
        ops.append(text(desc, cx + 0.46, cy + 0.41, 2.72, 0.5,
                        size=8, weight=400, color=MUTED, line=1.5))

    ops.append(image("public/images/project/interior.jpg", 7.90, 0.85, 4.53, 2.43))
    ops.append(rect(7.90, 3.28, 4.53, 1.84, DARK2))
    ops.append(text("32", 8.20, 3.52, 0.75, 0.5, size=26, weight=800,
                    color=ACCENT, line=1.0))
    ops.append(text("года на рынке", 9.00, 3.60, 1.9, 0.3, size=9, weight=500,
                    color=WHITE, line=1.2))
    ops.append(text("Собственное производство полного цикла "
                    "в Санкт-Петербурге и Москве.", 8.20, 4.22, 3.9, 0.6,
                    size=8.5, weight=400, color=MUTED2, line=1.55))

    # contact band (mirrors site footer)
    ops.append(rect(0, 5.30, SW, 2.20, DARK))
    ops += logo(ML, 6.18)
    ops.append(vline(4.85, 5.90, 1.15, LINE_DARK))
    ops.append(text("+7 (499) 246-75-32", 5.15, 5.92, 3.5, 0.4, size=17,
                    weight=300, color=WHITE, line=1.2))
    ops.append(text("info@woodtech.ru   ·   woodtech.ru", 5.15, 6.40, 3.6, 0.24,
                    size=8.5, weight=400, color=WHITE, alpha=0.55, line=1.4))
    ops.append(rect(9.95, 6.12, 2.48, 0.46, ACCENT))
    ops.append(text("Обсудить проект", 9.95, 6.27, 2.48, 0.24, size=8, weight=800,
                    color=WHITE, line=1.0, align="c", spc=0.06, caps=True))
    ops.append(text("05 / 05", SW - ML - 1.0, 6.85, 1.0, 0.2, size=6.5,
                    weight=700, color=WHITE, alpha=0.55, line=1.0, align="r"))
    return ops


BUILDERS = [slide_1, slide_2, slide_3, slide_4, slide_5]

# =====================================================================
#  Image helpers
# =====================================================================

_trim_cache = {}
_measured = {}


def _trim(path):
    """Cut flat white margins (about.jpg ships with a white frame)."""
    if path in _trim_cache:
        return _trim_cache[path]
    im = Image.open(os.path.join(ROOT, path)).convert("RGBA")
    w, h = im.size
    px = im.load()
    step = max(1, min(w, h) // 400)

    def is_white(p):
        return p[0] > 246 and p[1] > 246 and p[2] > 246 and p[3] > 246

    left, right, top, bottom = 0, w - 1, 0, h - 1
    while left < w - 1 and all(is_white(px[left, y]) for y in range(0, h, step)):
        left += 1
    while right > left and all(is_white(px[right, y]) for y in range(0, h, step)):
        right -= 1
    while top < h - 1 and all(is_white(px[x, top]) for x in range(0, w, step)):
        top += 1
    while bottom > top and all(is_white(px[x, bottom]) for x in range(0, w, step)):
        bottom -= 1
    im = im.crop((max(0, left - 2), max(0, top - 2), min(w, right + 3), min(h, bottom + 3)))
    _trim_cache[path] = im
    return im


def _load(path, trim, pre=None):
    im = _trim(path) if trim else Image.open(os.path.join(ROOT, path)).convert("RGBA")
    if pre:
        w, h = im.size
        l, t, r, b = pre
        im = im.crop((int(w * l), int(h * t), int(w * (1 - r)), int(h * (1 - b))))
    return im


def _cover(im, w_in, h_in):
    """Crop + resize emulating CSS object-fit: cover. Returns (img, crop fracs)."""
    iw, ih = im.size
    target = w_in / h_in
    src = iw / ih
    if src > target:                       # too wide -> crop sides
        keep = ih * target
        cl = (iw - keep) / 2 / iw
        cr = cl
        ct = cb = 0.0
    else:                                  # too tall -> crop top/bottom
        keep = iw / target
        ct = (ih - keep) / 2 / ih
        cb = ct
        cl = cr = 0.0
    return im, (cl, ct, cr, cb)


# =====================================================================
#  PPTX renderer
# =====================================================================

def _set_alpha(color_el, alpha):
    a = etree.SubElement(color_el, qn("a:alpha"))
    a.set("val", str(int(round(alpha * 100000))))


def _fill(shape, color, alpha=None):
    shape.fill.solid()
    shape.fill.fore_color.rgb = RGBColor.from_string(color)
    if alpha is not None:
        spPr = shape.fill._xPr
        srgb = spPr.find(qn("a:solidFill")).find(qn("a:srgbClr"))
        _set_alpha(srgb, alpha)


def _grad_fill(shape, color, a1, a2, angle):
    spPr = shape.fill._xPr
    for tag in ("a:solidFill", "a:noFill", "a:gradFill", "a:pattFill"):
        el = spPr.find(qn(tag))
        if el is not None:
            spPr.remove(el)
    grad = etree.SubElement(spPr, qn("a:gradFill"))
    grad.set("rotWithShape", "1")
    stops = etree.SubElement(grad, qn("a:gsLst"))
    for pos, a in ((0, a1), (100000, a2)):
        gs = etree.SubElement(stops, qn("a:gs"))
        gs.set("pos", str(pos))
        clr = etree.SubElement(gs, qn("a:srgbClr"))
        clr.set("val", color)
        _set_alpha(clr, a)
    lin = etree.SubElement(grad, qn("a:lin"))
    lin.set("ang", str(int(angle * 60000)))
    lin.set("scaled", "0")
    # gradFill must sit after a:xfrm / a:prstGeom in spPr
    geom = spPr.find(qn("a:prstGeom"))
    if geom is not None:
        geom.addnext(grad)


def _no_line(shape):
    shape.line.fill.background()


def render_pptx(scenes, out_path):
    prs = Presentation()
    prs.slide_width = Inches(SW)
    prs.slide_height = Inches(SH)
    cp = prs.core_properties
    cp.title = "Woodtech — тёплые интерьеры из дерева"
    cp.author = "Woodtech Architecture"
    cp.subject = "Презентация компании: о нас, цифры, проекты, услуги"
    cp.language = "ru-RU"
    blank = prs.slide_layouts[6]

    for ops in scenes:
        slide = prs.slides.add_slide(blank)
        for op in ops:
            kind = op["op"]
            if kind in ("rect", "grad"):
                shape = slide.shapes.add_shape(
                    MSO_SHAPE.RECTANGLE, Inches(op["x"]), Inches(op["y"]),
                    Inches(op["w"]), Inches(op["h"]))
                shape.shadow.inherit = False
                if kind == "grad":
                    _grad_fill(shape, op["color"], op["a1"], op["a2"], op["angle"])
                    _no_line(shape)
                else:
                    if op["color"] == "none":
                        shape.fill.background()
                    else:
                        _fill(shape, op["color"], op["alpha"])
                    if op["line"]:
                        shape.line.color.rgb = RGBColor.from_string(op["line"])
                        shape.line.width = Pt(op["line_w"])
                    else:
                        _no_line(shape)

            elif kind == "image":
                im = _load(op["path"], op["trim"], op["pre"])
                box_w, box_h = op["w"], op["h"]
                _, (cl, ct, cr, cb) = _cover(im, box_w, box_h)
                src = os.path.join(ROOT, op["path"])
                if op["trim"] or op["pre"]:
                    src = _dump(im, op["path"])
                pic = slide.shapes.add_picture(src, Inches(op["x"]), Inches(op["y"]),
                                               Inches(box_w), Inches(box_h))
                pic.crop_left = cl
                pic.crop_top = ct
                pic.crop_right = cr
                pic.crop_bottom = cb

            elif kind == "text":
                _add_text(slide, op)

    prs.save(out_path)


def _dump(im, src_path):
    name = os.path.splitext(os.path.basename(src_path))[0]
    path = os.path.join(OUT_DIR, "build", "trimmed-%s.png" % name)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path)
    return path


ALIGN = {"l": PP_ALIGN.LEFT, "c": PP_ALIGN.CENTER, "r": PP_ALIGN.RIGHT,
         "j": PP_ALIGN.JUSTIFY}
ANCHOR = {"t": MSO_ANCHOR.TOP, "m": MSO_ANCHOR.MIDDLE, "b": MSO_ANCHOR.BOTTOM}


def _add_text(slide, op):
    tb = slide.shapes.add_textbox(Inches(op["x"]), Inches(op["y"]),
                                  Inches(op["w"]), Inches(op["h"]))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.auto_size = MSO_AUTO_SIZE.NONE
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    tf.vertical_anchor = ANCHOR[op["anchor"]]
    p = tf.paragraphs[0]
    p.alignment = ALIGN[op["align"]]
    p.line_spacing = Pt(op["size"] * op["line"])
    run = p.add_run()
    run.text = op["s"].upper() if op["caps"] else op["s"]
    f = run.font
    f.name = FONT
    f.size = Pt(op["size"])
    f.bold = op["weight"] >= 600
    f.color.rgb = RGBColor.from_string(op["color"])
    if op["spc"]:
        f._rPr.set("spc", str(int(round(op["spc"] * op["size"] * 100))))
    if op["alpha"] is not None:
        _set_alpha(f.color._xFill.find(qn("a:srgbClr")), op["alpha"])


# =====================================================================
#  PNG preview renderer
# =====================================================================

DPI = 144
PX = lambda v: int(round(v * DPI))
WEIGHT_NAMES = {300: "Light", 400: "Regular", 500: "Medium",
                600: "SemiBold", 700: "Bold", 800: "ExtraBold", 900: "Black"}


def _pil_font(size_pt, weight):
    f = ImageFont.truetype(FONT_TTF, int(round(size_pt * DPI / 72)))
    try:
        f.set_variation_by_name(WEIGHT_NAMES.get(weight, "Regular"))
    except Exception:
        pass
    return f


def _wrap(s, font, maxw, spc_px=0.0):
    lines = []
    for para in s.split("\n"):
        words = para.split(" ")
        cur = ""
        for w in words:
            trial = (cur + " " + w) if cur else w
            width = font.getlength(trial) + spc_px * len(trial)
            if width <= maxw or not cur:
                cur = trial
            else:
                lines.append(cur)
                cur = w
        lines.append(cur)
    return lines


def _draw_text(layer, op):
    draw = ImageDraw.Draw(layer)
    s = op["s"].upper() if op["caps"] else op["s"]
    font = _pil_font(op["size"], op["weight"])
    spc_px = op["spc"] * op["size"] * DPI / 72
    maxw = PX(op["w"])
    lines = _wrap(s, font, maxw, spc_px)
    lineh = op["size"] * op["line"] * DPI / 72
    asc, desc = font.getmetrics()
    total = lineh * len(lines)
    y = PX(op["y"])
    if op["anchor"] == "m":
        y += (PX(op["h"]) - total) / 2
    elif op["anchor"] == "b":
        y += PX(op["h"]) - total
    color = _hex(op["color"], op["alpha"])
    for i, ln in enumerate(lines):
        lw = font.getlength(ln) + spc_px * len(ln)
        if op["align"] == "c":
            x = PX(op["x"]) + (maxw - lw) / 2
        elif op["align"] == "r":
            x = PX(op["x"]) + maxw - lw
        else:
            x = PX(op["x"])
        ty = y + i * lineh + (lineh - (asc + desc)) / 2
        if spc_px:
            cx = x
            for ch in ln:
                draw.text((cx, ty), ch, font=font, fill=color)
                cx += font.getlength(ch) + spc_px
        else:
            draw.text((x, ty), ln, font=font, fill=color)


def _hex(c, alpha=None):
    c = c.lstrip("#")
    rgb = tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))
    return rgb + ((int(round(alpha * 255)) if alpha is not None else 255),)


def render_png(ops, out_path):
    base = Image.new("RGBA", (PX(SW), PX(SH)), (255, 255, 255, 255))
    for op in ops:
        kind = op["op"]
        if kind == "rect":
            layer = Image.new("RGBA", base.size, (0, 0, 0, 0))
            d = ImageDraw.Draw(layer)
            box = [PX(op["x"]), PX(op["y"]), PX(op["x"] + op["w"]) - 1,
                   PX(op["y"] + op["h"]) - 1]
            if op["color"] != "none":
                d.rectangle(box, fill=_hex(op["color"], op["alpha"]))
            if op["line"]:
                d.rectangle(box, outline=_hex(op["line"]), width=max(1, int(op["line_w"] * DPI / 72)))
            base = Image.alpha_composite(base, layer)

        elif kind == "grad":
            layer = Image.new("RGBA", base.size, (0, 0, 0, 0))
            rgb = _hex(op["color"])
            n = 256
            strip = Image.new("RGBA", (n, 1))
            for i in range(n):
                t = i / (n - 1)
                a = op["a1"] + (op["a2"] - op["a1"]) * t
                strip.putpixel((i, 0), rgb[:3] + (int(a * 255),))
            if op["angle"] in (0, 180):
                grad_img = strip.resize((PX(op["w"]), PX(op["h"])), Image.BILINEAR)
            else:
                strip = strip.resize((1, n), Image.BILINEAR)
                grad_img = strip.resize((PX(op["w"]), PX(op["h"])), Image.BILINEAR)
                if op["angle"] == 90:
                    grad_img = grad_img.transpose(Image.ROTATE_90)
            layer.paste(grad_img, (PX(op["x"]), PX(op["y"])))
            base = Image.alpha_composite(base, layer)

        elif kind == "image":
            im = _load(op["path"], op["trim"], op["pre"])
            im, _ = _cover(im, op["w"], op["h"])
            iw, ih = im.size
            target = op["w"] / op["h"]
            if iw / ih > target:
                keep = int(ih * target)
                left = (iw - keep) // 2
                im = im.crop((left, 0, left + keep, ih))
            else:
                keep = int(iw / target)
                top = (ih - keep) // 2
                im = im.crop((0, top, iw, top + keep))
            im = im.resize((PX(op["w"]), PX(op["h"])), Image.LANCZOS)
            base.alpha_composite(im, (PX(op["x"]), PX(op["y"])))

        elif kind == "text":
            layer = Image.new("RGBA", base.size, (0, 0, 0, 0))
            _draw_text(layer, op)
            base = Image.alpha_composite(base, layer)

    base.convert("RGB").save(out_path)


# =====================================================================
#  Main
# =====================================================================

def main():
    os.makedirs(PREVIEW_DIR, exist_ok=True)
    total = len(BUILDERS)
    scenes = [b(total) for b in BUILDERS]

    pptx_path = os.path.join(OUT_DIR, "Woodtech-presentation.pptx")
    render_pptx(scenes, pptx_path)
    print("pptx:", pptx_path)

    for i, ops in enumerate(scenes, 1):
        p = os.path.join(PREVIEW_DIR, "slide-%d.png" % i)
        render_png(ops, p)
        print("preview:", p)


if __name__ == "__main__":
    main()
