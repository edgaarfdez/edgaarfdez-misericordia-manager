"""Láminas comparativas de la Operación Viveiro Altimetría (0.28.0).
Uso: python3 audit/altimetria/comparar28.py   (tras vistas28.py en audit/alt28-pre y audit/alt28-post y validar.py)
Cada lámina: referencia real (MDT50cm IGN 2024, sombreado + curvas de 1 m, CC-BY 4.0 scne.es) · antes · después
· vista lateral o perfil altimétrico juego/MDT cuando el desnivel no es evidente."""
import json, math
from pathlib import Path
import numpy as np, rasterio, cv2
from PIL import Image, ImageDraw, ImageFont
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt

R = Path(__file__).resolve().parents[2]
PRE, POST = R / 'audit/alt28-pre', R / 'audit/alt28-post'
F = ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-SemiBold.otf', 22)
f = ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Regular.otf', 16)
d = rasterio.open(R / 'geo/altimetria/fuentes/MDT50CM-ETRS89-H29-0008-7-1-COB3-V1_recorte.tif')
DEM = d.read(1).astype(np.float32); DEM[DEM < -1000] = np.nan
a2u = lambda x, z: (.362 * x + .93218 * z + 612721.259, .93218 * x - .362 * z + 4835578.943)
perfiles = json.load(open(R / 'altimetria/perfiles.json'))

def referencia(x, z, r, W=550, H=350):
    E, N = a2u(x, z); inv = ~d.transform
    c, rr = inv * (E, N); k = r / .5
    c0, c1, r0, r1 = int(c - k * W / H), int(c + k * W / H), int(rr - k), int(rr + k)
    A = DEM[max(0, r0):r1, max(0, c0):c1]
    A = np.nan_to_num(A, nan=float(np.nanmin(DEM)))
    gy, gx = np.gradient(A, .5); hs = np.clip(.55 + (-gx + gy) * .35, 0, 1)
    lo, hi = np.percentile(A, 2), np.percentile(A, 98); t = np.clip((A - lo) / max(1, hi - lo), 0, 1)
    cm = plt.get_cmap('terrain')(.25 + .6 * t)[..., :3]
    img = cm * (.45 + .55 * hs[..., None])
    cont = (np.abs((A % 1.0) - .5) > .46)
    img[cont] = img[cont] * .55
    img = (np.clip(img, 0, 1) * 255).astype(np.uint8)
    im = Image.fromarray(img).resize((W, H))
    dr = ImageDraw.Draw(im); dr.rectangle([0, H - 26, W, H], fill=(0, 0, 0)); dr.text((8, H - 23), f'MDT50cm IGN 2024 · {lo:.0f}–{hi:.0f} m · curvas 1 m · N arriba', font=f, fill=(255, 255, 255))
    return im

def grafico(nombre, W=550, H=350):
    p = perfiles[nombre]; s = np.array(p['serie'])
    fig, ax = plt.subplots(figsize=(W / 100, H / 100), dpi=100)
    ax.plot(s[:, 0], s[:, 1], lw=2, color='#c0392b', label='Juego 0.28.0 (superficie dibujada)')
    ax.axhline(4.37 - 4.37, color='#2980b9', lw=1, ls=':', label='Nivel medio del mar (y = -4,37)')
    ax.set_xlabel('distancia (m)'); ax.set_ylabel('altitud (m)'); ax.grid(alpha=.3)
    ax.set_title(f"{nombre} · desnivel {p['desnivel']:+.1f} m · máx {p['pendiente_max_pct']:.0f} %", fontsize=9)
    if p.get('ref_mdt50'): ax.text(.01, .02, f"EMC frente al MDT50cm: {p['ref_mdt50']['emc_m']:.2f} m", transform=ax.transAxes, fontsize=8)
    ax.legend(fontsize=7, loc='upper left'); fig.tight_layout(); fig.canvas.draw()
    im = Image.frombuffer('RGBA', fig.canvas.get_width_height(), fig.canvas.buffer_rgba()).convert('RGB'); plt.close(fig)
    return im.resize((W, H))

def foto(carpeta, nombre, W=550, H=350):
    p = carpeta / (nombre + '.png')
    return Image.open(p).convert('RGB').resize((W, H)) if p.exists() else Image.new('RGB', (W, H), (60, 60, 60))

def lamina(titulo, paneles, salida):
    W, H = 550, 350; cols = 2; filas = math.ceil(len(paneles) / cols)
    L = Image.new('RGB', (W * cols, 50 + filas * (H + 30)), (245, 243, 238)); dr = ImageDraw.Draw(L)
    dr.text((14, 12), titulo, font=F, fill=(30, 30, 30))
    for i, (rot, im) in enumerate(paneles):
        x, y = (i % cols) * W, 50 + (i // cols) * (H + 30)
        dr.text((x + 8, y + 4), rot, font=f, fill=(40, 40, 40)); L.paste(im, (x, y + 28))
    L.save(salida, quality=88); print(salida)

ZONAS = [
    ('Misericordia', 'misericordia', (0, 0, 60), 'misericordia_lateral', 'Rúa da Misericordia'),
    ('Puente de la Misericordia', 'puente', (-64, 400, 110), 'puente_lateral', 'Tablero del puente (eje, Misericordia → Carlos V)'),
    ('Puerta de Carlos V', 'carlosv', (-70.8, 512, 45), 'carlosv_lateral', 'Rúa María Sarmiento'),
    ('Praza Maior y casco histórico', 'praza_maior', (-51, 580, 70), 'praza_lateral', 'Rúa Pastor Díaz'),
    ('Santa María do Campo', 'santa_maria', (-88, 694, 60), 'santa_maria_lateral', 'Rúa Irmáns Vilar Ponte'),
    ('San Francisco', 'san_francisco', (79, 640, 70), None, 'Avenida de Cervantes'),
    ('Concepcionistas', 'concepcionistas', (-100, 740, 60), 'concep_lateral', 'Avenida Nicolás Cora Montenegro'),
]
out = R
for titulo, vista, (x, z, r), lat, calle in ZONAS:
    pan = [('Referencia real · MDT50cm IGN', referencia(x, z, r)), ('Antes · base 0.26.0 + 0.25.0', foto(PRE, vista)), ('Después · 0.28.0 altimetría real', foto(POST, vista))]
    if lat: pan.append(('Vista lateral · después', foto(POST, lat)))
    if calle in perfiles: pan.append(('Perfil altimétrico · ' + calle, grafico(calle)))
    if lat: pan.append(('Vista lateral · antes', foto(PRE, lat)))
    lamina(f'Operación Viveiro Altimetría 0.28.0 · {titulo}', pan, out / f"Comparativa-Altimetria-{vista.replace('_', '-').title()}-0280.jpg")
gen = [('Vista aérea · antes', foto(PRE, 'general_aerea')), ('Vista aérea · después', foto(POST, 'general_aerea')),
       ('Isométrica general · antes', foto(PRE, 'general_iso')), ('Isométrica general · después', foto(POST, 'general_iso')),
       ('Lateral del conjunto urbano (desde el sur, sin niebla) · antes', foto(PRE, 'general_lateral_sur')), ('Lateral del conjunto urbano · después', foto(POST, 'general_lateral_sur')),
       ('Casco histórico en alzado · antes', foto(PRE, 'casco_lateral')), ('Casco histórico en alzado · después', foto(POST, 'casco_lateral')),
       ('Mapa coloreado por altitud (curvas 1 y 5 m)', foto(POST, 'mapa_altitud')), ('Pendientes (verde < 2 %, rojo > 16 %)', foto(POST, 'mapa_pendiente')),
       ('Diferencia frente a la rasante anterior H(z)', foto(POST, 'mapa_diferencia')), ('Cuadrícula del atlas A1–H8 sobre el terreno', foto(POST, 'mapa_cuadricula'))]
lamina('Operación Viveiro Altimetría 0.28.0 · Vista general', gen, out / 'Comparativa-Altimetria-General-0280.jpg')
otras = [('Valado · antes', foto(PRE, 'valado')), ('Valado · después', foto(POST, 'valado')), ('Noriega Varela · antes', foto(PRE, 'noriega')), ('Noriega Varela · después', foto(POST, 'noriega')),
         ('Escalinata de San Francisco · antes', foto(PRE, 'escalinata')), ('Escalinata · después', foto(POST, 'escalinata')), ('Paso inferior · antes', foto(PRE, 'paso_juego')), ('Paso inferior · después', foto(POST, 'paso_juego')),
         ('Chamorro (H8) · antes', foto(PRE, 'chamorro')), ('Chamorro · después', foto(POST, 'chamorro')), ('Hortas (H7) · antes', foto(PRE, 'hortas')), ('Hortas · después', foto(POST, 'hortas'))]
lamina('Operación Viveiro Altimetría 0.28.0 · Resto de zonas', otras, out / 'Comparativa-Altimetria-Zonas-0280.jpg')
