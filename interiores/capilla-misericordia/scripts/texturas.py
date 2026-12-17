"""Texturas del interior de la Capilla de la Misericordia.

Cantería y pavimento: mismo algoritmo y paleta que materials.js del juego (gen()).
Pinturas planas (cúpula, cuadro de la Divina Misericordia, óvalos, escudos):
recortes de fotografías propias de Edgar. Solo superficies pintadas planas.
"""
import glob, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = "/home/claude/cap/tex/"
UP = "/mnt/user-data/uploads/"
rng = random.Random(1897)


def photo(pid):
    return Image.open(glob.glob(UP + pid + "-image.*")[0]).convert("RGB")


def gen(name, base, rows, count, variation, mortar, irregular, N=768):
    """Réplica de gen() de materials.js (bloques con junta + ruido)."""
    img = Image.new("RGB", (N, N), mortar)
    bump = Image.new("L", (N, N), 0x33)
    d, h = ImageDraw.Draw(img), ImageDraw.Draw(bump)
    for row in range(rows):
        a = [1 + (rng.random() - 0.5) * irregular for _ in range(count)]
        tot = sum(a)
        x = (-N / count) * 0.45 if row % 2 else 0
        y0, y1 = row * N / rows, (row + 1) * N / rows - 1
        for l in a:
            w = l / tot * N
            k = (rng.random() - 0.5) * variation
            col = tuple(int(v + k + (rng.random() - 0.5) * variation * 0.26) for v in base)
            for xx in ([x, x + N] if x < 0 else [x]):
                d.rectangle([xx, y0, xx + w - 2, y1], fill=col)
                h.rectangle([xx + 1, y0 + 1, xx + w - 3, y1 - 1], fill=0xAA)
            x += w
    a = np.asarray(img).astype(np.float32)
    b = np.asarray(bump).astype(np.float32)
    yy, xx = np.mgrid[0:N, 0:N]
    nr = np.random.default_rng(7)
    k = (nr.random((N, N)) - 0.5) * 45 + (nr.random((N, N)) < 0.032) * -42 \
        + 4 * np.sin(xx * 0.14 + np.cos(yy * 0.18)) * np.sin(yy * 0.08) + 3 * np.sin(0.05 * xx + 0.07 * yy)
    a += k[..., None] * 0.6
    b += k * 0.28
    Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(OUT + name + ".png")
    Image.fromarray(np.clip(b, 0, 255).astype(np.uint8)).save(OUT + name + "_bump.png")


def noise_tex(name, base, amp, N=512, blur=1.5, streak=None):
    nr = np.random.default_rng(abs(hash(name)) % 999)
    n = nr.normal(0, 1, (N, N))
    n = np.asarray(Image.fromarray(((n + 4) * 30).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(blur))).astype(np.float32) / 30 - 4
    a = np.zeros((N, N, 3), np.float32) + np.array(base, np.float32)
    if streak is not None:  # veta de madera a lo largo de x
        yy, xx = np.mgrid[0:N, 0:N]
        v = np.sin(yy * streak + 3 * np.sin(xx * 0.02) + n * 0.8)
        a += (v * amp * 0.8)[..., None]
    a += (n * amp)[..., None]
    Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(OUT + name + ".png")


def marble(name, base, vein, N=512, seed=3, contrast=1.0):
    nr = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:N, 0:N] / N
    t = np.zeros((N, N))
    for o in range(5):
        f = 2 ** o
        ph = nr.random(2) * 6.28
        t += np.sin((xx * 3 + yy * 1.4) * f * 3.1 + ph[0] + np.sin(yy * f * 5 + ph[1]) * 1.3) / f
    v = np.abs(np.sin(t * 2.2)) ** 0.35
    a = np.array(base, np.float32) * v[..., None] + np.array(vein, np.float32) * (1 - v[..., None]) * contrast
    a += nr.normal(0, 5, (N, N))[..., None]
    Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(OUT + name + ".png")


# --- cantería y pavimento (paleta de materials.js) ---
gen("stone", (190, 165, 136), 12, 6, 32, (0x99, 0x87, 0x73), 0.94)            # paleta exacta del juego (exterior)
gen("stone_int", (160, 150, 132), 10, 5, 30, (0x6a, 0x64, 0x5a), 0.8)     # granito interior, más gris (fotos)
gen("floor", (112, 110, 106), 5, 3, 30, (0x44, 0x42, 0x40), 0.7)   # losas de granito gris (fotos)
# --- enlucido, maderas, mármoles ---
noise_tex("plaster", (236, 233, 226), 2.5, blur=3)
noise_tex("wood_dark", (58, 38, 26), 6, streak=0.9)
noise_tex("wood_pew", (92, 42, 30), 7, streak=0.8)
noise_tex("iron", (38, 36, 34), 4)
marble("marble_red", (176, 92, 86), (120, 50, 52), seed=11)       # columnas y paneles del retablo
marble("marble_black", (40, 46, 46), (150, 160, 156), seed=5, contrast=0.55)  # columna y peana del Ecce Homo
marble("jasper_green", (112, 104, 70), (64, 70, 48), seed=9)        # frontales y peanas jaspeadas
marble("blue_rococo", (152, 174, 168), (120, 140, 134), seed=21)    # aletas rococó azul verdoso

# --- bóveda de la nave: estrella ocre de ocho brazos y lunetos por tramo (fotos de Edgar) ---
W = H = 1024; ochre = (164, 136, 92); white = (238, 235, 228); bw = 22
v = Image.new("RGB", (W, H), white); d = ImageDraw.Draw(v)
cx, cy = W / 2, H / 2
for (x0, y0) in ((0, 0), (W, 0), (0, H), (W, H), (cx, 0), (cx, H), (0, cy), (W, cy)):
    d.line([(cx, cy), (x0, y0)], fill=ochre, width=bw)
d.rectangle([0, 0, bw, H], fill=ochre); d.rectangle([W - bw, 0, W, H], fill=ochre)
for yy in (0, H):  # lunetos sobre los arranques
    d.arc([W * 0.22, yy - H * 0.26, W * 0.78, yy + H * 0.26], 0, 360, fill=ochre, width=bw)
def tri(p, inset=0.62):
    q = [(cx + (x - cx) * inset + (sum(a for a, _ in p) / 3 - cx) * (1 - inset), cy + (y - cy) * inset + (sum(b for _, b in p) / 3 - cy) * (1 - inset)) for x, y in p]
    d.polygon(q, fill=ochre)
    mx, my = sum(a for a, _ in q) / 3, sum(b for _, b in q) / 3
    d.polygon([(mx - 26, my), (mx, my - 26), (mx + 26, my), (mx, my + 26)], fill=white)
for (a, b) in (((0, 0), (cx, 0)), ((cx, 0), (W, 0)), ((W, 0), (W, cy)), ((W, cy), (W, H)), ((W, H), (cx, H)), ((cx, H), (0, H)), ((0, H), (0, cy)), ((0, cy), (0, 0))):
    tri([(cx, cy), a, b])
d.ellipse([cx - 70, cy - 70, cx + 70, cy + 70], fill=white, outline=ochre, width=14)
d.ellipse([cx - 28, cy - 28, cx + 28, cy + 28], fill=ochre)
v.filter(ImageFilter.GaussianBlur(0.8)).save(OUT + "vault.png")

# --- pinturas planas desde fotos propias ---
dome = photo("29b1fd6b").crop((72, 8, 948, 722)).resize((1024, 1024), Image.LANCZOS)
m = Image.new("L", dome.size, 0); ImageDraw.Draw(m).ellipse([0, 0, 1023, 1023], fill=255)
bg = Image.new("RGB", dome.size, (176, 205, 186)); bg.paste(dome, (0, 0), m); bg.save(OUT + "dome_painting.png")

im = photo("3717fd83"); w, h = im.size
im.crop((int(.272 * w), int(.198 * h), int(.858 * w), int(.975 * h))).resize((512, 1000), Image.LANCZOS).save(OUT + "divina_misericordia.png")

im = photo("fe874d66"); w, h = im.size   # óvalo del Corazón de María (aleta derecha)
im.crop((int(.035 * w), int(.375 * h), int(.195 * w), int(.535 * h))).resize((256, 360), Image.LANCZOS).save(OUT + "oval_derecho.png")
im = photo("d60aad54")                   # óvalo izquierdo (foto general del presbiterio)
im.crop((350, 500, 392, 556)).resize((256, 360), Image.LANCZOS).save(OUT + "oval_izquierdo.png")

im = photo("8604370a"); w, h = im.size   # escudos pintados del banco del retablo
im.crop((int(.045 * w), int(.565 * h), int(.27 * w), int(.715 * h))).resize((256, 200), Image.LANCZOS).save(OUT + "escudo_izq.png")
im.crop((int(.75 * w), int(.565 * h), int(.97 * w), int(.715 * h))).resize((256, 200), Image.LANCZOS).save(OUT + "escudo_der.png")
print("ok")

# --- cielo pintado del fondo de la hornacina central (azul verdoso con nubes claras, foto frontal) ---
N = 512; yy, xx = np.mgrid[0:N, 0:N] / N
nr = np.random.default_rng(31)
cl = np.zeros((N, N))
for o in range(4):
    f = 2 ** o; ph = nr.random(4) * 6.28
    cl += (np.sin(xx * 6 * f + ph[0] + np.sin(yy * 4 * f + ph[1])) * np.sin(yy * 5 * f + ph[2])) / f
cl = np.clip((cl - 0.2) * 1.4, 0, 1)
base = np.array((40, 72, 80), np.float32) * (0.75 + 0.35 * yy[..., None]) + np.array((150, 175, 175), np.float32) * cl[..., None] * 0.55
Image.fromarray(base.clip(0, 255).astype(np.uint8)).save(OUT + "niche_sky.png")

# --- lápidas: texto transcrito de las fotografías (inscripciones de 1800 y 1826) sobre piedra ---
from PIL import ImageFont
def lapida(name, lines, size, bg=(196, 182, 156), ink=(52, 44, 36), font="/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"):
    W, H = size; im = Image.new("RGB", (W, H), bg); d = ImageDraw.Draw(im)
    n = np.random.default_rng(5).normal(0, 7, (H, W, 1))
    im = Image.fromarray(np.clip(np.asarray(im).astype(np.float32) + n, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im)
    fs = int(H / (len(lines) + 1.2)); fsz = fs
    while max(d.textlength(l, font=ImageFont.truetype(font, fsz)) for l in lines) > W * 0.92: fsz -= 1
    f2 = ImageFont.truetype(font, fsz)
    for i, l in enumerate(lines):
        w = d.textlength(l, font=f2)
        d.text(((W - w) / 2, fs * 0.55 + i * fs * 1.0), l, font=f2, fill=ink)
    im.filter(ImageFilter.GaussianBlur(0.6)).save(OUT + name + ".png")
lapida("lapida_1800", ["SE ADORNO Y ALZO ESTE TEMPLO", "EN EL AÑO 1800 POR SV PATRONO", "EL SEÑOR D. GASPAR BERMVDEZ",
                       "D. CASTRO ROGAD A DIOS POR EL"], (1024, 400), bg=(206, 198, 180))
lapida("lapida_1826", ["POSTERIORMENTE SE REEDIFICO, PINTO", "Y ADORNO EN EL AÑO 1826 SIENDO SU", "PATRONO EL SR. D. JOSE Mª BERMUDEZ DE",
                       "CASTRO Y PARDO, GONDAR, ANDRADE POSADA", "ALFEIRAN, SOTO, MARIÑO DE LOBERA,", "DOMINGUEZ, MANSILLA, ANDION Y GOMEZ",
                       "DUEÑO Y SEÑOR DE LAS CASAS,", "TORRES, FORTALEZAS Y JURISDICCIONES", "DE SAN ANDRES Y SANTA MARIA DE JEVE",
                       "SAN MARTIN DE BERDUCIDO"], (900, 600))
print("ok2")
