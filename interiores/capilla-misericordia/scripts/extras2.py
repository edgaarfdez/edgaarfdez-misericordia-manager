# Segunda revisión: lápida de 1826 (texto transcrito), lápida sur (por transcribir), sillón tallado,
# ventana alta este del presbiterio, credencia de piedra y lampadarios eléctricos tras la reja.
G = "INT_Pinturas_Lapidas"
lap26 = MAT("lapida_inscripcion_1826", "lapida_1826", (0.55, 0.5, 0.42), rough=0.8)
bm = bmesh.new(); lay = bm.loops.layers.uv.verify()
v = [bm.verts.new((XW - 0.045, y, z)) for y, z in ((3.25, 1.62), (2.45, 1.62), (2.45, 2.15), (3.25, 2.15))]
f = bm.faces.new(v)
for l, uv in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): l[lay].uv = uv
mk("lapida_1826_norte", bm, lap26, "INT_Muros_Este", recalc=False)
bm = bmesh.new(); B(bm, (XW - 0.02, 2.85, 1.885), (0.03, 0.84, 0.57)); mk("lapida_1826_norte_soporte", bm, MARBLE_W, "INT_Muros_Este")
bm = bmesh.new(); B(bm, (XW - 0.02, 0.6, 1.9), (0.03, 0.84, 0.6)); mk("lapida_sur_texto_por_transcribir", bm, MARBLE_W, "INT_Muros_Este")
bm = bmesh.new()                       # sillón tallado de madera oscura (foto junto a la puerta de la sacristía)
cx, cy = XW - 0.32, 2.85
B(bm, (cx, cy, 0.46), (0.45, 0.62, 0.05))
for dx in (-0.18, 0.18):
    for dy in (-0.27, 0.27): capsule(bm, (cx + dx, cy + dy, 0.02), (cx + dx * 0.9, cy + dy * 0.95, 0.44), 0.025)
for dy in (-0.29, 0.29): capsule(bm, (cx + 0.2, cy + dy, 0.45), (cx + 0.2, cy + dy, 0.95), 0.025); capsule(bm, (cx + 0.2, cy + dy, 0.72), (cx - 0.15, cy + dy, 0.72), 0.022)
S(bm, (cx + 0.2, cy, 0.75), 0.18, s=(0.15, 0.6, 1.4), seg=12)
T(bm, (cx + 0.2, cy, 0.9), 0.32, 0.03, s=(1, 1, 0.45), arc=pi, rx=pi / 2, rz=pi / 2)
mk("sillon_tallado", bm, WOOD, "INT_Bancos")
# ventana alta este (presbiterio) con derrame y alféizar en pendiente
w = SC.objects["muro_presbiterio_este"]
cut(w, [cutter((XW + 0.3, 5.3, 5.6), (1.4, 0.8, 1.2))])
bm = bmesh.new(); B(bm, (XW + WT - 0.1, 5.3, 5.6), (0.04, 0.8, 1.2)); mk("vidrio_ventana_presbiterio_este", bm, GLASS, "INT_Muros_Presbiterio")
bm = bmesh.new(); B(bm, (XW - 0.08, 5.3, 4.95), (0.5, 1.1, 0.12), ry=0.35); B(bm, (XW - 0.05, 5.3, 6.25), (0.2, 1.0, 0.12))
mk("ventana_presbiterio_este_alfeizar", bm, STONE, "INT_Muros_Presbiterio", uv=0.8)
bm = bmesh.new(); B(bm, (XW - 0.16, 4.55, 0.96), (0.32, 0.62, 0.1)); B(bm, (XW - 0.08, 4.55, 0.7), (0.16, 0.3, 0.42)); mk("credencia_piedra", bm, STONE, "INT_Muros_Presbiterio", uv=0.6)
# lampadarios de velas eléctricas tras los antepechos
lamp_box = MAT("lampadario_madera_roja", None, (0.28, 0.05, 0.03), rough=0.5)
for s in (-1, 1):
    bm = bmesh.new(); B(bm, (s * 1.85, 3.95, 0.98), (1.6, 0.32, 0.2)); mk(f"lampadario_{'izq' if s < 0 else 'der'}", bm, lamp_box, "INT_Altar_Mayor")
    bw = bmesh.new(); bf = bmesh.new()
    for i in range(12):
        for j in range(2):
            x = s * 1.85 - 0.7 + i * 0.127; y = 3.88 + j * 0.13
            C(bw, (x, y, 1.13), 0.022, 0.1, seg=8); C(bf, (x, y, 1.2), 0.008, 0.03, seg=5, r2=0.001)
    mk(f"lampadario_velas_{'izq' if s < 0 else 'der'}", bw, WAX_W, "INT_Altar_Mayor"); mk(f"lampadario_llamas_{'izq' if s < 0 else 'der'}", bf, FLAME, "INT_Altar_Mayor")
