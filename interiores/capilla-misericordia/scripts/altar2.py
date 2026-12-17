# Altar mayor exento v2: frontal abombado jaspeado con cartela, mantel de encaje, tarima de dos peldaños, atril de águila.
G = "INT_Altar_Mayor"
bm = bmesh.new(); B(bm, (0, 7.3, PZ + 0.075), (2.15, 1.35, 0.15)); B(bm, (0, 7.32, PZ + 0.19), (1.95, 1.05, 0.08)); mk("tarima_altar_dos_peldanos", bm, WOOD, G, uv=0.8)
ZA0 = PZ + 0.23; HZ = 0.85
bm = bmesh.new()
def fbo(u, v):      # frontal abombado (planta y alzado curvos)
    x = -0.85 + 1.7 * u; z = ZA0 + HZ * v
    bulge = 0.1 * math.cos(pi * x / 1.7) * (0.35 + 0.65 * math.sin(pi * (0.15 + 0.85 * v)))
    return (x * (0.92 + 0.08 * math.sin(pi * v)), 6.98 - bulge, z, u * 1.7 / 0.6, v * HZ / 0.6)
SURF(bm, fbo, 24, 12); mk("altar_mayor_frontal_abombado", bm, JASPER, G, recalc=False)
bm = bmesh.new(); B(bm, (0, 7.38, ZA0 + HZ / 2), (1.7, 0.78, HZ)); mk("altar_mayor_cuerpo", bm, JASPER, G, uv=0.6)
bm = bmesh.new()
T(bm, (0, 6.86, ZA0 + 0.45), 0.13, 0.015, s=(1, 1.25, 1), rx=pi / 2)
for k in (-1, 1): T(bm, (k * 0.2, 6.87, ZA0 + 0.45), 0.06, 0.012, arc=pi * 1.4, rx=pi / 2)
B(bm, (0, 6.95, ZA0 + HZ - 0.02), (1.76, 0.05, 0.04)); B(bm, (0, 6.98, ZA0 + 0.03), (1.76, 0.06, 0.06))
mk("altar_mayor_dorados", bm, GOLD, G)
bm = bmesh.new(); B(bm, (0, 7.36, ZA0 + HZ + 0.015), (1.9, 0.9, 0.03)); B(bm, (0, 6.9, ZA0 + HZ - 0.17), (1.9, 0.012, 0.34))
for s in (-1, 1): B(bm, (s * 0.95, 7.36, ZA0 + HZ - 0.25), (0.012, 0.9, 0.5))
mk("altar_mayor_mantel_encaje", bm, LINEN, G)
bm = bmesh.new(); C(bm, (0, 7.55, ZA0 + HZ + 0.06), 0.05, 0.06, seg=12); B(bm, (0, 7.55, ZA0 + HZ + 0.3), (0.025, 0.025, 0.5)); B(bm, (0, 7.55, ZA0 + HZ + 0.43), (0.22, 0.025, 0.025))
mk("altar_mayor_cruz", bm, BRASS, G)
bm = bmesh.new()                        # atril de águila dorado (foto): pie torneado + águila PROVISIONAL
LATHE(bm, [(0.0, 0), (0.22, 0), (0.2, 0.06), (0.06, 0.12), (0.05, 0.5), (0.08, 0.55), (0.04, 0.6), (0.04, 1.05), (0.09, 1.12), (0.0, 1.14)], (-1.55, 7.75, PZ), seg=16)
S(bm, (-1.55, 7.75, PZ + 1.22), 0.07, s=(0.8, 1.2, 1.1), seg=12)
for k in (-1, 1): S(bm, (-1.55 + k * 0.11, 7.75, PZ + 1.27), 0.11, s=(1.0, 0.25, 0.6), seg=12, ry=k * 0.6)
mk("atril_aguila_PROVISIONAL", bm, GOLD, G)
