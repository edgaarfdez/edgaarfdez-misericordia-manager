# Retablo mayor de la Capilla de la Misericordia — modelo maestro en 3D real (Blender, Python).
# Estructura documentada en las fotoesferas de la capilla (2018) vistas a través de la reja:
# sotabanco y banco con cartelas doradas, escudos y sagrario-manifestador central; cuerpo de tres
# calles con cuatro columnas de fuste jaspeado rojo, tercio inferior tallado y capitel corintio
# dorados; hornacina central de medio punto con imagen mariana sobre nubes y querubines; calles
# laterales con dos imágenes sobre peanas; orejeras de roleos; entablamento con friso jaspeado y
# cornisa con resaltes; ático semicircular con nubes, querubines y grupo central; resplandor.
# Coordenadas locales: x a la derecha del espectador, -y hacia la nave, z arriba; origen en el
# eje del retablo, a ras del pavimento del presbiterio y en el plano del muro testero.
# Uso: python retablo.py [--render] [--export]
import math
import os
import random
import sys

import bpy  # noqa: I001
import bmesh
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common as C  # noqa: E402
import orn as O  # noqa: E402

# Cotas (estimadas, ±0,2 m; véase params.js de la versión 1.0 y el informe de fidelidad)
W = 1.80            # semianchura total con orejeras
SOTA, BANCO = 1.00, 1.00
Z_COL = SOTA + BANCO
COL_X = (0.85, 1.53)
COL_R = 0.095
COL_Y = -0.50       # eje de las columnas (delante del plano de los paneles)
BASE_H, SHAFT_H, CAP_H = 0.14, 1.46, 0.34
Z_ENT = Z_COL + BASE_H + SHAFT_H + CAP_H
ARQ, FRI, COR = 0.12, 0.20, 0.20
Z_TOP = Z_ENT + ARQ + FRI + COR
ATT_R = 1.58
PANEL_Y = -0.38     # plano de los paneles del cuerpo
BANCO_Y = -0.42


def materials():
    jas, _ = C.marble(1024, 1024, (0.36, 0.055, 0.045), (0.78, 0.55, 0.45), seed=21, freq=2.6, sharp=5, scale=4)
    jas_img = C.save_png(jas, "retablo_jaspe_rojo")
    import numpy as np
    n = C.noise2(512, 512, scale=24, octaves=4, seed=5)
    gold = np.stack([0.78 + 0.1 * n, 0.60 + 0.08 * n, 0.24 + 0.05 * n], -1)
    gold_img = C.save_png(gold, "retablo_oro_bol")
    rough = np.stack([0.25 + 0.3 * n] * 3, -1)
    rough_img = C.save_png(rough, "retablo_oro_rugosidad")
    return dict(
        oro=C.mat("RET_OroFino", tex=gold_img, rough=0.3, metal=1.0, rough_tex=rough_img),
        jaspe=C.mat("RET_JaspeRojo", tex=jas_img, rough=0.28, spec=0.6),
        crema=C.mat("RET_PolicromiaCrema", (0.78, 0.74, 0.62), 0.5),
        blanco=C.mat("RET_PolicromiaBlanca", (0.90, 0.88, 0.82), 0.45),
        fondo=C.mat("RET_FondoHornacina", (0.035, 0.06, 0.075), 0.7),
        nube=C.mat("RET_NubesAzuladas", (0.36, 0.48, 0.55), 0.55),
        nube_b=C.mat("RET_NubesClaras", (0.86, 0.88, 0.88), 0.5),
        madera=C.mat("RET_MaderaTablazon", (0.22, 0.14, 0.08), 0.7),
        azul=C.mat("RET_AzulEscudo", (0.12, 0.22, 0.48), 0.4),
        rojo=C.mat("RET_RojoEscudo", (0.55, 0.06, 0.05), 0.4),
        plata=C.mat("RET_Plata", (0.88, 0.88, 0.9), 0.25, metal=1.0),
        piel=C.mat("RET_Encarnacion", (0.88, 0.70, 0.60), 0.35),
        pelo=C.mat("RET_Pelo", (0.25, 0.16, 0.08), 0.5),
        alas=C.mat("RET_AlasPolicromadas", (0.62, 0.70, 0.60), 0.45),
    )


# ---------------------------------------------------------------- estructura
def estructura(M):
    mb = O.MeshBuilder("Retablo_Estructura")
    # tablazón trasera y caja general
    O.box(mb, (-W, -0.12, 0), (W, 0, Z_TOP), M["madera"])
    # sotabanco (casi oculto por el altar) con paneles jaspeados laterales
    O.box(mb, (-W, BANCO_Y - 0.06, 0), (W, -0.12, SOTA), M["crema"])
    for s in (-1, 1):
        a_, b_ = sorted((s * 0.30, s * 1.40))
        O.box(mb, (a_, BANCO_Y - 0.065, 0.22), (b_, BANCO_Y - 0.06, 0.82), M["jaspe"])
    # banco
    O.box(mb, (-W, BANCO_Y, SOTA), (W, -0.12, Z_COL), M["crema"])
    prof_base = [(0.0, 0.0), (0.05, 0.0), (0.05, 0.03), (0.035, 0.045), (0.035, 0.07), (0.0, 0.08)]
    prof_top = [(0.0, -0.10), (0.03, -0.10), (0.03, -0.08), (0.06, -0.05), (0.07, -0.02), (0.07, 0.0), (0.0, 0.0)]
    path = [Vector((-W - 0.02, BANCO_Y, 0)), Vector((W + 0.02, BANCO_Y, 0))]
    O.sweep(mb, [p + Vector((0, 0, SOTA)) for p in path], prof_base, M["oro"])
    O.sweep(mb, [p + Vector((0, 0, Z_COL)) for p in path], prof_top, M["crema"])
    # resaltes del banco bajo las columnas (netos) con tablero jaspeado y marco dorado
    for s in (-1, 1):
        for cx in COL_X:
            x0, x1 = s * cx - 0.17, s * cx + 0.17
            O.box(mb, (min(x0, x1), COL_Y - 0.13, SOTA), (max(x0, x1), BANCO_Y, Z_COL), M["crema"])
            O.box(mb, (min(x0, x1) + 0.04, COL_Y - 0.135, SOTA + 0.16), (max(x0, x1) - 0.04, COL_Y - 0.13, Z_COL - 0.16), M["jaspe"])
            fr = [Vector((min(x0, x1) + 0.04, COL_Y - 0.13, SOTA + 0.16)), Vector((max(x0, x1) - 0.04, COL_Y - 0.13, SOTA + 0.16)),
                  Vector((max(x0, x1) - 0.04, COL_Y - 0.13, Z_COL - 0.16)), Vector((min(x0, x1) + 0.04, COL_Y - 0.13, Z_COL - 0.16))]
            O.sweep(mb, fr, [(0.0, -0.012), (0.012, -0.012), (0.016, 0.0), (0.012, 0.012), (0.0, 0.012)], M["oro"], closed=True,
                    outward=lambda i, t: Vector((0, -1, 0)))
            # cornisilla del neto
            O.box(mb, (min(x0, x1) - 0.02, COL_Y - 0.16, Z_COL - 0.06), (max(x0, x1) + 0.02, BANCO_Y, Z_COL), M["crema"])
            O.box(mb, (min(x0, x1) - 0.03, COL_Y - 0.17, Z_COL - 0.075), (max(x0, x1) + 0.03, BANCO_Y, Z_COL - 0.06), M["oro"])
    # paneles jaspeados entre columnas y fondo de las calles
    zc0, zc1 = Z_COL, Z_ENT
    for s_ in (-1, 1):
        a_, b_ = sorted((s_ * 0.50, s_ * (W - 0.1)))
        O.box(mb, (a_, PANEL_Y, zc0), (b_, -0.12, zc1), M["crema"])
    O.box(mb, (-0.5, PANEL_Y, zc0), (0.5, -0.12, zc0 + 0.08), M["crema"])
    # placa frontal de la calle central con el vano de la hornacina (medio punto)
    hw_, zs_ = 0.50, Z_ENT - 0.55
    inner, outer = [], []
    nseg = 24
    for k in range(nseg + 1):
        a = math.pi * k / nseg
        ip = Vector((math.cos(a) * hw_, PANEL_Y, zs_ + math.sin(a) * hw_))
        inner.append(ip)
        d = Vector((math.cos(a), 0, math.sin(a)))
        # proyección sobre el rectángulo exterior (x=±0.5, z=zc1)
        tz = (zc1 - zs_) / max(1e-6, d.z) if d.z > 1e-6 else 1e9
        tx = 0.5 / max(1e-6, abs(d.x)) if abs(d.x) > 1e-6 else 1e9
        t = min(tz, tx)
        outer.append(Vector((d.x * t, PANEL_Y, zs_ + d.z * t)))
    vv = inner + outer
    ff = [(k, k + 1, nseg + 2 + k, nseg + 1 + k) for k in range(nseg)]
    mb.add(vv + [v + Vector((0, 0.26, 0)) for v in vv], ff, M["crema"])
    for s in (-1, 1):
        a, b = sorted((s * (COL_X[0] + 0.12), s * (COL_X[1] - 0.12)))
        O.box(mb, (a, PANEL_Y - 0.012, zc0 + 0.06), (b, PANEL_Y, zc1 - 0.04), M["jaspe"])
        # pilastras traspuestas tras las columnas
        for cx in COL_X:
            O.box(mb, (s * cx - 0.13, PANEL_Y - 0.03, zc0), (s * cx + 0.13, PANEL_Y, zc1), M["crema"])
    # entablamento con resaltes sobre las columnas
    def ent_path(dy):
        pts = [Vector((-W - 0.03, PANEL_Y - 0.03 + dy, 0))]
        for cx in (-COL_X[1], -COL_X[0], COL_X[0], COL_X[1]):
            for xx, yy in ((cx - 0.17, PANEL_Y - 0.03), (cx - 0.17, COL_Y - 0.13), (cx + 0.17, COL_Y - 0.13), (cx + 0.17, PANEL_Y - 0.03)):
                pts.append(Vector((xx, yy + dy, 0)))
        pts.append(Vector((W + 0.03, PANEL_Y - 0.03 + dy, 0)))
        return pts
    arq = [(0.0, 0.0), (0.012, 0.0), (0.012, 0.035), (0.022, 0.04), (0.022, 0.075), (0.032, 0.08), (0.032, ARQ - 0.012), (0.045, ARQ), (0.0, ARQ)]
    O.sweep(mb, [p + Vector((0, 0, Z_ENT)) for p in ent_path(0)], arq, M["crema"])
    fri = [(0.0, 0.0), (0.02, 0.0), (0.02, FRI), (0.0, FRI)]
    O.sweep(mb, [p + Vector((0, 0, Z_ENT + ARQ)) for p in ent_path(0)], fri, M["jaspe"])
    cor = [(0.0, 0.0), (0.035, 0.0), (0.035, 0.02), (0.06, 0.045), (0.065, 0.07), (0.10, 0.095), (0.10, 0.12), (0.13, 0.14),
           (0.16, 0.165), (0.17, 0.18), (0.17, COR), (0.0, COR)]
    O.sweep(mb, [p + Vector((0, 0, Z_ENT + ARQ + FRI)) for p in ent_path(0)], cor, M["crema"])
    # filetes dorados del entablamento
    for z, prof in ((Z_ENT + ARQ, [(0.035, -0.008), (0.05, 0.0), (0.035, 0.008)]),
                    (Z_ENT + ARQ + FRI, [(0.024, -0.01), (0.045, 0.0), (0.024, 0.012)]),
                    (Z_ENT + ARQ + FRI + 0.12, [(0.10, -0.008), (0.135, 0.0), (0.10, 0.012)])):
        O.sweep(mb, [p + Vector((0, 0, z)) for p in ent_path(0)], prof, M["oro"])
    return mb.build()


# ---------------------------------------------------------------- columnas
def columnas(M):
    mb = O.MeshBuilder("Retablo_Columnas")
    r = COL_R
    for s in (-1, 1):
        for cx in COL_X:
            c = (s * cx, COL_Y, Z_COL)
            # basa ática
            base = [(0, 0), (r * 1.55, 0), (r * 1.55, 0.035), (r * 1.5, 0.04), (r * 1.48, 0.055), (r * 1.52, 0.07), (r * 1.3, 0.085),
                    (r * 1.22, 0.095), (r * 1.3, 0.11), (r * 1.15, 0.125), (r * 1.05, BASE_H), (0, BASE_H)]
            O.lathe(mb, base, M["oro"], c, seg=40)
            # fuste: tercio inferior tallado (dorado) + dos tercios jaspeados con éntasis
            zb = Z_COL + BASE_H
            h1 = SHAFT_H * 0.32
            prof1 = [(0, 0), (r * 1.03, 0), (r * 1.04, h1), (0, h1)]
            O.lathe(mb, prof1, M["oro"], (c[0], c[1], zb), seg=40)
            prof2 = [(0, 0)] + [(r * (1.04 - 0.16 * ((t) ** 1.6)), h1 + (SHAFT_H - h1) * t) for t in [k / 12 for k in range(13)]] + [(0, SHAFT_H)]
            prof2 = [(0, h1)] + prof2[1:]
            O.lathe(mb, prof2, M["jaspe"], (c[0], c[1], zb), seg=40)
            # talla del tercio inferior: guirnalda en espiral con hojas y anillos
            for k in range(2):
                pts = []
                for i in range(60):
                    t = i / 59
                    a = t * 2.2 * math.pi + k * math.pi
                    pts.append(Vector((c[0] + math.cos(a) * r * 1.07, c[1] + math.sin(a) * r * 1.07, zb + 0.03 + t * (h1 - 0.06))))
                O.tube(mb, pts, r * 0.11, M["oro"], sides=6)
                for i in range(0, 60, 6):
                    p = pts[i]
                    out = Vector((p.x - c[0], p.y - c[1], 0)).normalized()
                    O.leaf(mb, p - Vector((0, 0, 0.02)), Vector((0, 0, 1)), out, 0.05, 0.06, M["oro"], bend=0.3, cup=0.2)
            for zz in (zb + 0.012, zb + h1 - 0.012, zb + h1 + 0.01):
                O.lathe(mb, [(0, -0.012), (r * 1.08, -0.012), (r * 1.13, 0.0), (r * 1.08, 0.012), (0, 0.012)], M["oro"], (c[0], c[1], zz), seg=40)
            # collarino y capitel corintio
            ztop = zb + SHAFT_H
            O.lathe(mb, [(0, -0.02), (r * 0.95, -0.02), (r * 1.0, -0.01), (r * 0.95, 0.0), (0, 0.0)], M["oro"], (c[0], c[1], ztop), seg=32)
            O.corinthian(mb, (c[0], c[1], ztop), r * 0.88, CAP_H, M["oro"])
    return mb.build()


# ---------------------------------------------------------------- hornacina central
def hornacina(M):
    mb = O.MeshBuilder("Retablo_Hornacina")
    hw = 0.50
    z0 = Z_COL + 0.08
    zs = Z_ENT - 0.55          # arranque del arco
    depth = 0.23
    yb = PANEL_Y + depth      # fondo de la hornacina
    seg = 24
    # superficie interior: jambas + bóveda de cuarto de esfera (rebajada)
    verts, faces = [], []
    prof = []
    for k in range(seg + 1):
        a = math.pi * k / seg
        prof.append((math.cos(a) * hw, zs + math.sin(a) * hw))
    pts_front = [(hw, z0)] + prof + [(-hw, z0)]
    nr = 8
    for j in range(nr + 1):
        t = j / nr
        y = PANEL_Y - 0.001 + (yb - PANEL_Y) * t
        sc = 1 - 0.12 * t * t
        for x, z in pts_front:
            verts.append((x * sc, y, z0 + (z - z0) * (1 - 0.06 * t * t)))
    m = len(pts_front)
    for j in range(nr):
        for i in range(m - 1):
            a = j * m + i
            faces.append((a + 1, a, a + m, a + m + 1))
    mb.add(verts, faces, M["fondo"])
    # fondo plano
    back = [Vector((x * 0.88, yb, z0 + (z - z0) * 0.94)) for x, z in pts_front]
    bverts = [tuple(p) for p in back]
    mb.add(bverts, [tuple(range(len(bverts)))], M["fondo"])
    # rayos dorados pintados en relieve sobre el fondo (resplandor de la imagen titular)
    cz = zs - 0.25
    for i in range(23):
        a = math.radians(-100 + i * 9)
        d = Vector((math.sin(a), 0, math.cos(a)))
        p0 = Vector((0, yb - 0.004, cz)) + d * 0.32
        p1 = Vector((0, yb - 0.004, cz)) + d * (0.62 if i % 2 == 0 else 0.5)
        O.tube(mb, [p0, p1], 0.008, M["oro"], sides=4, flat=0.4, normal=lambda p: Vector((0, -1, 0)))
    # arquivolta dorada con molduras y clave
    arch = [Vector((-hw - 0.0, PANEL_Y - 0.012, z0))] + [Vector((-math.cos(math.pi * k / seg) * (hw + 0.0), PANEL_Y - 0.012, zs + math.sin(math.pi * k / seg) * hw)) for k in range(seg + 1)] + [Vector((hw, PANEL_Y - 0.012, z0))]
    O.sweep(mb, arch, [(-0.01, 0.0), (0.0, 0.03), (0.02, 0.035), (0.03, 0.06), (0.025, 0.085), (0.0, 0.09)], M["oro"],
            outward=lambda i, t: Vector((0, -1, 0)))
    # marco rectangular de la calle central con enjutas talladas
    x0, x1 = -COL_X[0] + 0.14, COL_X[0] - 0.14
    O.box(mb, (x0, PANEL_Y - 0.02, z0 - 0.08), (x1, PANEL_Y, z0), M["crema"])
    for s in (-1, 1):
        # enjutas: roleos en C dorados
        pts = O.place2d(O.scroll_c(0.22, 1.0, 0.38), (s * (hw + 0.12), PANEL_Y - 0.03, zs + 0.3), Vector((s, 0, 0)), Vector((0, 0, 1)))
        O.scroll_tube(mb, pts, M["oro"], r=0.013)
        pts = O.place2d(O.scroll_s(0.24), (s * (hw + 0.05), PANEL_Y - 0.03, zs + hw + 0.08), Vector((s, 0, 0)), Vector((0, 0, 1)))
        O.scroll_tube(mb, pts, M["oro"], r=0.011)
        # jambas con hojas superpuestas
        for k in range(10):
            z = z0 + 0.08 + k * 0.115
            O.leaf(mb, Vector((s * (hw + 0.065), PANEL_Y - 0.015, z)), Vector((0, 0, 1)), Vector((0, -1, 0)), 0.10, 0.17, M["oro"], bend=0.35, cup=0.25)
    # peana de la imagen: repisa moldurada
    O.lathe(mb, [(0, 0), (0.30, 0), (0.30, 0.02), (0.26, 0.05), (0.27, 0.08), (0.22, 0.1), (0, 0.1)], M["oro"], (0, PANEL_Y + 0.16, z0), seg=32, scale=(1, 0.55))
    return mb.build(), (Vector((0, PANEL_Y + 0.15, z0 + 0.10)), zs, hw)


# ---------------------------------------------------------------- banco: cartelas, escudos, sagrario
def banco_talla(M):
    mb = O.MeshBuilder("Retablo_TallaBanco")
    y = BANCO_Y - 0.015
    zc = SOTA + BANCO * 0.5
    for s in (-1, 1):
        cx = s * 0.47 * (1 if True else 1)
        cx = s * ((COL_X[0] - 0.17) + 0.0) * 0.55
        cx = s * 0.42
        # tarjeta: óvalo con marco en C y concha superior
        for side in (-1, 1):
            pts = O.place2d(O.scroll_c(0.42, 1.15, 0.30), (cx + side * 0.17, y, zc), Vector((side, 0, 0)), Vector((0, 0, 1)))
            O.scroll_tube(mb, pts, M["oro"], r=0.016)
            pts = O.place2d(O.scroll_s(0.22), (cx + side * 0.2, y, zc - 0.30), Vector((side, 0, 0)), Vector((0, 0, 1)))
            O.scroll_tube(mb, pts, M["oro"], r=0.012)
        # concha (venera) superior
        for i in range(11):
            a = math.radians(-75 + i * 15)
            d = Vector((math.sin(a), 0, math.cos(a)))
            p0 = Vector((cx, y - 0.01, zc + 0.24))
            O.tube(mb, [p0, p0 + d * 0.06 + Vector((0, -0.02, 0)), p0 + d * 0.12], lambda t: 0.012 * (0.4 + t), M["oro"], sides=6, flat=0.6, normal=lambda p: Vector((0, -1, 0)))
        # escudo cuartelado
        sh = []
        for k in range(25):
            t = k / 24
            a = math.pi * t
            sh.append((math.cos(a) * 0.11, 0.12 if k in (0, 24) else 0.12))
        outline = [(-0.11, 0.13), (0.11, 0.13), (0.11, -0.02)] + [(math.cos(-math.pi * (k / 12)) * 0.11, -0.02 + math.sin(-math.pi * (k / 12)) * 0.13) for k in range(1, 12)] + [(-0.11, -0.02)]
        vv = [Vector((cx + x, y - 0.03, zc + z)) for x, z in outline]
        vb = [v + Vector((0, 0.02, 0)) for v in vv]
        n = len(vv)
        faces = [tuple(range(n))[::-1], tuple(range(n, 2 * n))]
        faces += [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
        # campos: izquierdo (espectador) rojo con cruz dorada; derecho azul con cruces blancas
        mb.add(vv + vb, faces, M["rojo"] if s < 0 else M["azul"])
        if s > 0:
            for qx, qz in ((-0.05, 0.07), (0.05, 0.07), (-0.05, -0.0), (0.05, 0.0), (0.0, -0.07)):
                for dx, dz in ((0.022, 0), (0, 0.022)):
                    O.box(mb, (cx + qx - dx - 0.006 * (dz > 0), y - 0.034, zc + qz - dz - 0.006 * (dx > 0)),
                          (cx + qx + dx + 0.006 * (dz > 0), y - 0.031, zc + qz + dz + 0.006 * (dx > 0)), M["blanco"])
        else:
            O.box(mb, (cx - 0.012, y - 0.034, zc - 0.10), (cx + 0.012, y - 0.031, zc + 0.11), M["oro"])
            O.box(mb, (cx - 0.08, y - 0.034, zc + 0.03), (cx + 0.08, y - 0.031, zc + 0.055), M["oro"])
        # bordura del escudo
        O.sweep(mb, vv, [(0.0, -0.006), (0.008, 0.0), (0.0, 0.006)], M["oro"], closed=True, outward=lambda i, t: Vector((0, -1, 0)))
        # cartelas laterales del sotabanco/banco (entre netos)
    # sagrario y manifestador
    sx = 0.30
    O.box(mb, (-sx, BANCO_Y - 0.16, SOTA + 0.02), (sx, BANCO_Y, SOTA + 0.62), M["crema"])
    O.box(mb, (-0.17, BANCO_Y - 0.165, SOTA + 0.10), (0.17, BANCO_Y - 0.16, SOTA + 0.52), M["oro"])
    O.box(mb, (-0.13, BANCO_Y - 0.17, SOTA + 0.14), (0.13, BANCO_Y - 0.165, SOTA + 0.48), M["rojo"])
    # cáliz/custodia en relieve en la portezuela
    O.lathe(mb, [(0, 0), (0.035, 0), (0.012, 0.03), (0.008, 0.1), (0.03, 0.15), (0.035, 0.2), (0, 0.2)], M["oro"], (0, BANCO_Y - 0.175, SOTA + 0.2), seg=16, scale=(1, 0.25))
    for s in (-1, 1):
        for k in range(2):
            c = (s * (0.22 + 0.05 * k), BANCO_Y - 0.2, SOTA + 0.02)
            O.lathe(mb, [(0, 0), (0.022, 0), (0.022, 0.02), (0.016, 0.03), (0.017, 0.5), (0.024, 0.54), (0.026, 0.58), (0, 0.6)], M["oro"], c, seg=16)
    # manifestador: hornacinita con arco y querubines encima
    O.box(mb, (-0.26, BANCO_Y - 0.16, SOTA + 0.62), (0.26, BANCO_Y, Z_COL + 0.02), M["crema"])
    arch = [Vector((-0.14, BANCO_Y - 0.165, SOTA + 0.66))] + [Vector((-math.cos(math.pi * k / 16) * 0.14, BANCO_Y - 0.165, SOTA + 0.84 + math.sin(math.pi * k / 16) * 0.14)) for k in range(17)] + [Vector((0.14, BANCO_Y - 0.165, SOTA + 0.66))]
    O.sweep(mb, arch, [(-0.006, 0.0), (0.0, 0.02), (0.015, 0.025), (0.0, 0.035)], M["oro"], outward=lambda i, t: Vector((0, -1, 0)))
    O.box(mb, (-0.13, BANCO_Y - 0.05, SOTA + 0.66), (0.13, BANCO_Y - 0.04, SOTA + 0.97), M["fondo"])
    return mb.build()


# ---------------------------------------------------------------- orejeras y remates
def orejeras(M):
    mb = O.MeshBuilder("Retablo_Orejeras")
    for s in (-1, 1):
        x = s * (COL_X[1] + 0.17)
        for k, (z, sz) in enumerate(((Z_COL + 0.35, 0.42), (Z_COL + 0.95, 0.40), (Z_COL + 1.5, 0.34))):
            pts = O.place2d(O.scroll_s(sz), (x + s * 0.06, PANEL_Y - 0.05, z), Vector((0, 0, 1)), Vector((s, 0, 0)), flip=(k % 2 == 1))
            O.scroll_tube(mb, pts, M["oro"], r=0.02)
            for i in range(3):
                O.leaf(mb, Vector((x + s * 0.05, PANEL_Y - 0.06, z - 0.12 + i * 0.1)), Vector((0, 0, 1)), Vector((s * 0.6, -0.8, 0)).normalized(),
                       0.10, 0.14, M["oro"], bend=0.6, cup=0.3)
    # remates sobre la cornisa (pináculos/jarrones dorados sobre las columnas exteriores)
    for s in (-1, 1):
        c = (s * COL_X[1], COL_Y - 0.03, Z_TOP)
        O.lathe(mb, [(0, 0), (0.09, 0), (0.09, 0.04), (0.06, 0.06), (0.10, 0.14), (0.11, 0.2), (0.07, 0.27), (0.04, 0.3), (0.06, 0.34), (0.02, 0.42), (0, 0.45)], M["oro"], c, seg=24)
        for i in range(6):
            a = 2 * math.pi * i / 6
            out = Vector((math.cos(a), math.sin(a), 0))
            O.leaf(mb, Vector(c) + out * 0.08 + Vector((0, 0, 0.08)), Vector((0, 0, 1)), out, 0.06, 0.12, M["oro"], bend=0.7)
    return mb.build()


# ---------------------------------------------------------------- ático
def atico(M):
    mb = O.MeshBuilder("Retablo_AticoMarco")
    zc = Z_TOP
    R = ATT_R
    y = PANEL_Y + 0.02
    # tímpano de fondo (crema) y marco dorado semicircular
    seg = 48
    verts = [(0, y + 0.01, zc)]
    for k in range(seg + 1):
        a = math.pi * k / seg
        verts.append((math.cos(a) * R, y + 0.01, zc + math.sin(a) * R))
    faces = [(0, i + 1, i + 2) for i in range(seg)]
    mb.add(verts, faces, M["crema"])
    arc = [Vector((math.cos(math.pi * k / seg) * R, y - 0.01, zc + math.sin(math.pi * k / seg) * R)) for k in range(seg + 1)]
    O.sweep(mb, arc, [(-0.02, 0.0), (0.0, 0.04), (0.035, 0.05), (0.05, 0.09), (0.04, 0.12), (0.0, 0.13), (-0.02, 0.13)], M["oro"],
            outward=lambda i, t: Vector((0, -1, 0)))
    # hojas de acanto a lo largo del marco
    for k in range(1, seg, 3):
        a = math.pi * k / seg
        p = Vector((math.cos(a) * (R + 0.08), y - 0.04, zc + math.sin(a) * (R + 0.08)))
        out = Vector((math.cos(a) * 0.4, -0.9, math.sin(a) * 0.4)).normalized()
        O.leaf(mb, p, Vector((-math.sin(a), 0, math.cos(a))), out, 0.09, 0.13, M["oro"], bend=0.6)
    # resplandor dorado con paloma en la cima
    top = Vector((0, y - 0.06, zc + R + 0.06))
    for i in range(31):
        a = math.radians(-80 + i * (160 / 30))
        d = Vector((math.sin(a), 0, math.cos(a)))
        L = 0.42 if i % 2 == 0 else 0.30
        O.tube(mb, [top + d * 0.08, top + d * L], lambda t: 0.012 * (1 - 0.8 * t) + 0.002, M["oro"], sides=5, flat=0.4, normal=lambda p: Vector((0, -1, 0)))
    # paloma del Espíritu Santo
    O.lathe(mb, [(0, 0), (0.025, 0.01), (0.035, 0.05), (0.03, 0.09), (0.015, 0.12), (0, 0.13)], M["blanco"], (0, top.y - 0.03, top.z - 0.06), seg=16, scale=(1, 0.8))
    for s in (-1, 1):
        O.wing(mb, Vector((s * 0.02, top.y - 0.04, top.z)), Vector((0, -1, 0)), Vector((0, 0, 1)), 0.11, M["blanco"], n=6, side=s)
    frame = mb.build()
    # nubes del ático (masa de nubes en relieve)
    rnd = random.Random(4)
    centers = []
    for k in range(70):
        a = rnd.uniform(0.08, math.pi - 0.08)
        rr = R * math.sqrt(rnd.uniform(0.05, 0.92))
        p = (math.cos(a) * rr, y - 0.10 - rnd.uniform(0, 0.12), zc + math.sin(a) * rr * 0.98)
        if abs(p[0]) < 0.45 and p[2] < zc + 0.95:
            continue  # hueco central para el grupo de figuras
        centers.append((p, rnd.uniform(0.09, 0.16)))
    clouds = O.cloud_meta("Retablo_AticoNubes", centers, M["nube"], resolution=0.035, seed=8)
    return frame, clouds


def querubines(M, positions, name="Retablo_Querubines", scale=1.0):
    """Cabezas de querubín con alas (talla policromada)."""
    mb = O.MeshBuilder(name)
    for p, facing in positions:
        p = Vector(p)
        f = Vector(facing).normalized()
        up = Vector((0, 0, 1))
        s = scale
        O.lathe(mb, [(0, -0.055 * s), (0.035 * s, -0.05 * s), (0.05 * s, -0.02 * s), (0.052 * s, 0.01 * s), (0.045 * s, 0.04 * s), (0.025 * s, 0.06 * s), (0, 0.065 * s)],
                M["piel"], tuple(p), seg=16, scale=(1, 0.95))
        # pelo rizado: pequeños bucles
        for i in range(9):
            a = math.radians(-120 + i * 30)
            q = p + Vector((math.cos(a) * 0.045 * s, 0.0, 0.03 * s + math.sin(a) * 0.03 * s)) + f * (-0.005)
            O.lathe(mb, [(0, -0.012 * s), (0.014 * s, -0.006 * s), (0.014 * s, 0.006 * s), (0, 0.012 * s)], M["pelo"], tuple(q), seg=8)
        for sd in (-1, 1):
            O.wing(mb, p + Vector((sd * 0.035 * s, 0.01, -0.01 * s)), -f, up, 0.09 * s, M["alas"], n=5, side=sd)
    return mb.build()


def peanas_laterales(M):
    mb = O.MeshBuilder("Retablo_PeanasCalles")
    for s in (-1, 1):
        x = s * (COL_X[0] + COL_X[1]) / 2
        for z in (Z_COL + 0.30, Z_COL + 1.12):
            O.lathe(mb, [(0, -0.16), (0.03, -0.16), (0.06, -0.12), (0.08, -0.06), (0.12, -0.02), (0.14, 0.0), (0.14, 0.03), (0, 0.03)],
                    M["oro"], (x, PANEL_Y - 0.13, z), seg=24, scale=(1, 0.7))
            O.leaf(mb, Vector((x, PANEL_Y - 0.22, z - 0.15)), Vector((0, 0, 1)), Vector((0, -1, 0)), 0.08, 0.12, M["oro"], bend=0.5)
    return mb.build()


def palma(M, hand, name):
    mb = O.MeshBuilder(name)
    stem = [hand + Vector((0, 0, -0.05)), hand + Vector((0.01, 0, 0.12)), hand + Vector((0.03, -0.01, 0.28))]
    O.tube(mb, stem, 0.005, M["oro"], sides=5)
    for i in range(10):
        t = 0.3 + 0.07 * i
        p = stem[0].lerp(stem[2], t)
        for s in (-1, 1):
            O.tube(mb, [p, p + Vector((s * 0.05, -0.01, 0.03))], 0.004, M["oro"], sides=4, flat=0.4)
    return mb.build()


def cruz(M, hand, name):
    mb = O.MeshBuilder(name)
    c = hand + Vector((0.0, -0.02, 0.0))
    O.box(mb, (c.x - 0.012, c.y - 0.012, c.z - 0.25), (c.x + 0.012, c.y + 0.012, c.z + 0.45), M["madera"])
    O.box(mb, (c.x - 0.14, c.y - 0.012, c.z + 0.25), (c.x + 0.14, c.y + 0.012, c.z + 0.28), M["madera"])
    return mb.build()


def imagineria_retablo(M, img_base):
    import figuras as FG
    out = [peanas_laterales(M)]
    # imagen titular de la hornacina sobre trono de nubes con angelotes
    nb = img_base
    out.append(O.cloud_meta("Retablo_NubesHornacina", [((nb.x + dx, nb.y - 0.02, nb.z + dz), r) for dx, dz, r in
                ((-0.15, 0.08, 0.10), (0.15, 0.08, 0.10), (0.0, 0.12, 0.12), (-0.25, 0.02, 0.07), (0.25, 0.02, 0.07), (0, 0.02, 0.09))],
                M["nube_b"], resolution=0.02, seed=3))
    v, _ = FG.robed("Retablo_ImagenTitular", 1.12, M, female=True, tunic=(0.86, 0.84, 0.78), mantle=(0.13, 0.20, 0.42),
                    hair=(0.22, 0.13, 0.07), pose="praying", location=(nb.x, nb.y - 0.03, nb.z + 0.16))
    out.append(v)
    for k, (dx, dz) in enumerate(((-0.22, 0.04), (0.22, 0.06), (0.0, -0.02))):
        out.append(FG.putto(f"Retablo_AngeloteHornacina{k}", 0.24, (nb.x + dx, nb.y - 0.12, nb.z + dz), M, pose_seed=k + 1, rot_z=math.radians(-20 + 20 * k)))
    # calles laterales (advocaciones no identificadas; colores dominantes de las fotoesferas)
    specs = [(-1, Z_COL + 0.33, 0.62, (0.80, 0.62, 0.28), (0.12, 0.22, 0.48), "open", False),
             (1, Z_COL + 0.33, 0.62, (0.74, 0.74, 0.72), (0.80, 0.62, 0.28), "palm", False),
             (-1, Z_COL + 1.15, 0.55, (0.10, 0.09, 0.09), (0.78, 0.60, 0.26), "praying", False),
             (1, Z_COL + 1.15, 0.55, (0.70, 0.70, 0.70), (0.80, 0.62, 0.28), "open", False)]
    for i, (s, z, h, tun, man, pose, fem) in enumerate(specs):
        x = s * (COL_X[0] + COL_X[1]) / 2
        fig, hands = FG.robed(f"Retablo_ImagenCalle{i + 1}", h, M, female=fem, tunic=tun, mantle=man, pose=pose, beard=(i % 2 == 1),
                              location=(x, PANEL_Y - 0.13, z), rot_z=math.radians(-12 * s))
        out.append(fig)
        if pose == "palm":
            out.append(palma(M, hands[1], f"Retablo_Palma{i + 1}"))
    # grupo del ático (posible Coronación de la Virgen por la Trinidad: lectura parcial)
    za = Z_TOP + 0.08
    ya = PANEL_Y - 0.20
    fig, hands = FG.robed("Retablo_AticoHijo", 0.78, M, tunic=(0.86, 0.80, 0.70), mantle=(0.62, 0.08, 0.06), beard=True, pose="cross",
                          location=(-0.48, ya, za + 0.18), rot_z=math.radians(18), seated=True)
    out.append(fig)
    out.append(cruz(M, hands[1], "Retablo_AticoCruz"))
    fig, _ = FG.robed("Retablo_AticoPadre", 0.80, M, tunic=(0.84, 0.82, 0.78), mantle=(0.20, 0.32, 0.55), beard=True, pose="bless",
                      hair=(0.72, 0.70, 0.66), location=(0.48, ya, za + 0.18), rot_z=math.radians(-18), seated=True, age=0.9)
    out.append(fig)
    fig, _ = FG.robed("Retablo_AticoVirgen", 0.62, M, female=True, tunic=(0.86, 0.84, 0.78), mantle=(0.13, 0.20, 0.42), pose="praying",
                      location=(0.0, ya - 0.05, za + 0.05), kneel=True)
    out.append(fig)
    out.append(O.cloud_meta("Retablo_AticoNubesGrupo", [((x, ya + 0.02, za + z), r) for x, z, r in
                ((-0.5, 0.12, 0.16), (0.5, 0.12, 0.16), (0.0, 0.02, 0.15), (-0.25, 0.0, 0.12), (0.25, 0.0, 0.12))], M["nube"], resolution=0.03, seed=9))
    for k in range(5):
        a = math.radians(30 + k * 30)
        out.append(FG.putto(f"Retablo_AngeloteAtico{k}", 0.22, (math.cos(a) * 1.15, ya - 0.05, za + math.sin(a) * 1.05), M, pose_seed=10 + k, rot_z=math.radians(-30 + 15 * k)))
    return out


def build():
    M = materials()
    objs = [estructura(M), columnas(M)]
    h, (img_base, zs, hw) = hornacina(M)
    objs.append(h)
    objs.append(banco_talla(M))
    objs.append(orejeras(M))
    fr, cl = atico(M)
    objs += [fr, cl]
    # querubines: arquivolta de la hornacina, ático y manifestador
    q = []
    for k in range(5):
        a = math.pi * (0.15 + 0.7 * k / 4)
        q.append(((math.cos(a) * (hw + 0.08), PANEL_Y - 0.06, zs + math.sin(a) * (hw + 0.08)), (0, -1, 0)))
    rnd = random.Random(2)
    for k in range(9):
        a = rnd.uniform(0.25, math.pi - 0.25)
        rr = ATT_R * rnd.uniform(0.45, 0.85)
        q.append(((math.cos(a) * rr, PANEL_Y - 0.22, Z_TOP + math.sin(a) * rr), (0, -1, 0)))
    q.append(((0, BANCO_Y - 0.18, Z_COL - 0.02), (0, -1, 0)))
    objs.append(querubines(M, q))
    objs += imagineria_retablo(M, img_base)
    for o in objs:
        C.box_uv(o, 0.6)
    return objs, M, img_base


if __name__ == "__main__":
    import time
    t0 = time.time()
    C.reset()
    objs, M, img_base = build()
    print("retablo", round(time.time() - t0, 1), "s; triángulos", C.tri_count(objs))
    if "--export" in sys.argv:
        out = os.path.join(C.OUT, "retablo")
        os.makedirs(out, exist_ok=True)
        meta = {"patrimonio": "Retablo mayor de la Capilla de la Misericordia", "estado": "reconstruido",
                "fuente": "Fotoesferas de Google Maps (2018) vistas a través de la reja; modelado propio. Cotas estimadas ±0,2 m"}
        sm = C.export_set(objs, os.path.join(out, "retablo-maestro.glb"), "Retablo_Mayor", meta)
        opt = C.decimated_copies(objs, 120000)
        so = C.export_set(opt, os.path.join(out, "retablo-optimizado.glb"), "Retablo_Mayor", meta)
        print("GLB", sm // 1024, "KiB maestro;", so // 1024, "KiB optimizado;", C.tri_count(opt), "tri opt")
        for o in opt:
            bpy.data.objects.remove(o)
        bpy.ops.file.pack_all()
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(out, "retablo.blend"), compress=True)
    if "--render" in sys.argv:
        C.setup_render(900, 1200, 32)
        tgt = Vector((0, -0.4, 3.3))
        C.light("k", "AREA", (1.5, -4.5, 5.5), 700, size=3, target=tgt)
        C.light("f", "AREA", (-2.5, -4, 2.5), 250, size=3, target=tgt)
        C.light("v", "AREA", (0, -3, 7.5), 200, size=2, target=tgt)
        C.render(C.camera("frente", (0.0, -8.6, 3.0), (0, 0, 3.35), 40), "/home/claude/work/ret_frente.jpg")
        C.render(C.camera("oblicua", (3.2, -5.6, 2.6), (0, 0, 3.0), 40), "/home/claude/work/ret_oblicua.jpg")
        C.render(C.camera("detalle", (1.1, -2.4, 3.6), (1.0, -0.5, 3.4), 45), "/home/claude/work/ret_detalle.jpg")
