# Reja v2: antepechos de granito con ménsulas y lápida (1800), balaustres torneados de hierro,
# lanzas alternas, crestería de roleos en S y puerta central hasta el suelo con paneles de anillos concéntricos.
YR = (YA + YA2) / 2; ZP = 0.78            # altura del antepecho (estimada)
XG = 0.78                                 # media luz de la puerta
bm = bmesh.new()
for s in (-1, 1):
    x0, x1 = s * XG, s * 3.0; xm = (x0 + x1) / 2; L = abs(x1 - x0)
    B(bm, (xm, YR, ZP / 2), (L, 0.42, ZP - 0.06))                 # cuerpo
    B(bm, (xm, YR, ZP - 0.03), (L + 0.06, 0.5, 0.08))             # albardilla moldurada
    B(bm, (xm, YR, 0.05), (L + 0.04, 0.48, 0.1))                  # zócalo
mk("reja_antepechos_granito", bm, STONE, "INT_Reja", uv=0.9)
bm = bmesh.new()
for s in (-1, 1):                                                 # ménsulas de voluta en los extremos (fotos)
    for x in (s * (XG + 0.12), s * 2.88):
        B(bm, (x, YR - 0.22, ZP * 0.55), (0.16, 0.1, ZP * 0.75))
        T(bm, (x, YR - 0.27, ZP - 0.2), 0.07, 0.035, seg=16, arc=pi * 1.6, a0=-pi * 0.3, ry=0, rx=pi / 2, rz=pi / 2)
mk("reja_antepechos_mensulas", bm, STONE, "INT_Reja", uv=0.6)
lap = MAT("lapida_inscripcion_1800", "lapida_1800", (0.6, 0.55, 0.48), rough=0.8)
bm = bmesh.new(); lay = bm.loops.layers.uv.verify()
v = [bm.verts.new(p) for p in ((1.25, YR - 0.215, 0.16), (2.6, YR - 0.215, 0.16), (2.6, YR - 0.215, 0.66), (1.25, YR - 0.215, 0.66))]
f = bm.faces.new(v)
for l, uv in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): l[lay].uv = uv
mk("reja_lapida_1800", bm, lap, "INT_Reja", recalc=False)
bm = bmesh.new(); B(bm, (-1.9, YR - 0.215, 0.41), (1.3, 0.01, 0.48)); mk("reja_lapida_izquierda_texto_por_transcribir", bm, MARBLE_W, "INT_Reja")
# hierro
bal = [(0.016, 0), (0.03, 0.02), (0.016, 0.05), (0.016, 0.16), (0.024, 0.19), (0.016, 0.22), (0.016, 0.55), (0.03, 0.72),
       (0.016, 0.86), (0.016, 1.12), (0.024, 1.15), (0.016, 1.18), (0.016, 1.36), (0.022, 1.4)]
def balaustre(bm, x, z0, h):
    k = h / 1.4; LATHE(bm, [(r, z * k) for r, z in bal], (x, YR, z0), seg=8)
bm = bmesh.new(); ZT = 2.42
for s in (-1, 1):
    xs = [s * (XG + 0.12 + i * 0.13) for i in range(int((3.0 - XG - 0.12) / 0.13) + 1)]
    for i, x in enumerate(xs):
        balaustre(bm, x, ZP + 0.02, ZT - ZP - 0.02)
        if i % 2 == 0: C(bm, (x, YR, ZT + 0.16), 0.03, 0.32, seg=4, r2=0.002)          # lanza
        else:
            T(bm, (x - s * 0.06, YR, ZT + 0.09), 0.05, 0.008, arc=pi * 1.3, a0=-pi * 0.2, rx=pi / 2)   # roleo en S
            T(bm, (x + s * 0.06, YR, ZT + 0.09), 0.05, 0.008, arc=pi * 1.3, a0=pi * 0.8, rx=pi / 2)
    B(bm, (s * (XG + 3.0) / 2, YR, ZP + 0.04), (3.0 - XG, 0.04, 0.04))
    B(bm, (s * (XG + 3.0) / 2, YR, ZT), (3.0 - XG, 0.05, 0.05))
for x in (-3.0, -XG, XG, 3.0):                                                         # pilares con bola
    B(bm, (x, YR, 1.25), (0.06, 0.06, 2.5)); C(bm, (x, YR, 2.55), 0.04, 0.12, seg=8, r2=0.02); S(bm, (x, YR, 2.66), 0.06, seg=10)
for s in (-1, 1):                                                                      # puerta: dos hojas
    xc = s * XG / 2
    B(bm, (xc, YR, 1.1), (XG - 0.04, 0.03, 0.03)); B(bm, (xc, YR, 0.08), (XG - 0.04, 0.03, 0.03))
    for k in range(4): T(bm, (xc, YR, 0.6), 0.08 + 0.085 * k, 0.009, seg=36, rx=pi / 2)   # anillos concéntricos
    for a in range(2): B(bm, (xc, YR, 0.6), (0.18, 0.015, 0.015), ry=a * pi / 2)   # cruz central
    for i in range(5): balaustre(bm, xc - 0.28 + i * 0.14, 1.12, ZT - 1.12)
    for i in range(3): C(bm, (xc - 0.21 + i * 0.21, YR, ZT + 0.16), 0.03, 0.32, seg=4, r2=0.002)
for s in (-1, 1): T(bm, (s * 0.3, YR, ZT + 0.2), 0.22, 0.012, arc=pi * 1.2, a0=0 if s > 0 else -0.2 * pi, rx=pi / 2)
C(bm, (0, YR, ZT + 0.4), 0.17, 0.03, seg=24, rx=pi / 2); T(bm, (0, YR, ZT + 0.4), 0.17, 0.012, rx=pi / 2)
mk("reja_hierro_torneado", bm, IRON, "INT_Reja")
