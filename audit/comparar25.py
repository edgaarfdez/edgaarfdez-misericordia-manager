"""Láminas «antes | después» de la 0.25.0 a partir de audit/v25-pre (0.24.0, 88d8e25) y audit/v25-post.
Uso: python audit/comparar25.py"""
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
def lamina(out, title, rows, notes=''):
    W, cw = 1500, 740
    imgs = []
    for name, label in rows:
        a = Image.open(f'audit/v25-pre/{name}.png').convert('RGB'); b = Image.open(f'audit/v25-post/{name}.png').convert('RGB')
        h = int(cw * a.height / a.width)
        imgs.append((a.resize((cw, h)), b.resize((cw, int(cw * b.height / b.width))), label, h))
    H = 90 + sum(h + 40 for *_, h in imgs) + (40 if notes else 0)
    im = Image.new('RGB', (W, H), (246, 243, 236)); d = ImageDraw.Draw(im)
    d.text((20, 18), title, fill=(40, 36, 30), font=F(30))
    d.text((20, 58), '0.24.0 (88d8e25)', fill=(120, 60, 50), font=F(18)); d.text((20 + cw, 58), '0.25.0', fill=(40, 100, 60), font=F(18))
    y = 90
    for a, b, label, h in imgs:
        d.text((20, y + 6), label, fill=(60, 55, 48), font=F(17)); y += 32
        im.paste(a, (10, y)); im.paste(b, (20 + cw, y)); y += h + 8
    if notes: d.text((20, y + 6), notes, fill=(90, 84, 74), font=F(15))
    im.save(out, quality=86)
    print(out, im.size)
lamina('Comparativa-Concepcionistas-0250.jpg', 'Iglesia y convento de las Concepcionistas', [
    ('conc_juego', 'Cámara del juego'), ('conc_juego_cerca', 'Cámara del juego, cerca: portadas gemelas y campanario'),
    ('conc_plaza', 'Placita de Lourdes desde la avenida (referencia: foto de López Lara, 2022)'),
    ('conc_portadas', 'Fachada a la avenida de Lourdes'), ('conc_cenital', 'Planta: crujías, claustro y anexo')],
    'Referencias consultadas sin redistribuir: ortofoto Google/Airbus 2026, fotos de Google Maps (López Lara 2022, sandra 2026, Javier 2024).')
lamina('Comparativa-Gruta-Lourdes-0250.jpg', 'Gruta de Lourdes', [
    ('gruta_frente', 'Frente de la gruta (referencia: Street View de Borrazás, 2018, rumbo 160°)'),
    ('gruta_lejos', 'Desde la avenida, con la imagen sobre pedestal'), ('gruta_juego2', 'Cámara isométrica del juego')],
    'Antes: la cámara de 0.24.0 queda dentro del bloque genérico del convento, que ocupaba la placita.')
lamina('Comparativa-Parque-Misericordia-0250.jpg', 'Parque infantil detrás de la capilla de la Misericordia', [
    ('parque_foto', 'A pie de césped (referencia: foto de Enrique Hernández, 2019)'), ('parque_cerca', 'Cámara del juego, cerca'),
    ('parque_juego', 'Cámara del juego'), ('parque_cenital', 'Planta')])
lamina('Comparativa-Urbano-0250.jpg', 'Errores urbanos corregidos', [
    ('aparc_detalle', 'Aparcamiento junto a la capilla: coches atravesados y sobre el césped'),
    ('colegio_calle', 'Cierre del CEIP Lois Tobío junto a Cruz Roja (referencia: Street View, julio de 2026)'),
    ('colegio_juego', 'Cierre del colegio hasta la acera de la LU-540 (malla verde sobre murete)'),
    ('valado_j2', 'Porta do Valado: muro de mampostería en lugar de la casita genérica'),
    ('capilla_fachada', 'Capilla de la Misericordia: se retira el árbol delante de la fachada'),
    ('praza_cenital', 'Praza Maior: monumento a Pastor Díaz en su sitio (Google Maps), ya no delante del Concello'),
    ('huerta_juego', 'Huerta de las Concepcionistas: muro de mampostería y sin el bucle de calzada'),
    ('paso_juego', 'Plaza baja del muelle en rampa suave junto al estribo del puente (Porta de Carlos V)'),
    ('paso_rampa', 'Rampa desde los jardines hacia el túnel, sin escaleras'),
    ('paso_juego2', 'Boca del túnel en el estribo, vista desde el suroeste'),
    ('paso_boca', 'Desde la plaza baja (referencia: Street View de Lamas, 2018)'),
    ('paso_dentro', 'Dentro del túnel, hacia la escalinata del paseo norte')])
lamina('Comparativa-Noriega-Varela-0250.jpg', 'Xardíns de Noriega Varela', [
    ('noriega_juego', 'Cámara del juego'), ('noriega_cenital', 'Planta (referencia: ortofoto Google/Airbus 2026)'),
    ('quiosco_cerca', 'Quiosco de música (referencia: fotos de fotinasdejuan 2025 y Nemio 2026)'),
    ('noriega_paseo', 'Paseo entre las franjas de césped, hacia el puente (referencia: Frattini 2022, Bellas 2019)')],
    'Antes: césped genérico y una torre octogonal de 12,6 m generada a partir de la huella OSM del quiosco.')
