# Ornamentación barroca por código: perfiles torneados, molduras barridas, roleos (espirales en
# C y en S), hojas de acanto, capiteles corintios, querubines y nubes. Geometría real (sin
# relieves simulados en texturas).
import math
import random

import bpy  # noqa: I001
import bmesh
from mathutils import Matrix, Vector

import common as C


class MeshBuilder:
    """Acumula vértices y caras por material y crea un único objeto al final."""

    def __init__(self, name):
        self.name = name
        self.v = []
        self.f = []
        self.m = []
        self.mats = []

    def mat_index(self, mat):
        if mat not in self.mats:
            self.mats.append(mat)
        return self.mats.index(mat)

    def add(self, verts, faces, mat):
        mi = self.mat_index(mat)
        b = len(self.v)
        self.v.extend(Vector(p) for p in verts)
        for f in faces:
            self.f.append(tuple(i + b for i in f))
            self.m.append(mi)

    def build(self, coll=None, smooth_angle=None):
        me = bpy.data.meshes.new(self.name)
        me.from_pydata([tuple(p) for p in self.v], [], self.f)
        for mt in self.mats:
            me.materials.append(mt)
        for p, mi in zip(me.polygons, self.m):
            p.material_index = mi
            p.use_smooth = True
        me.validate()
        o = bpy.data.objects.new(self.name, me)
        (coll or bpy.context.scene.collection).objects.link(o)
        if smooth_angle is not None:
            try:
                me.set_sharp_from_angle(angle=math.radians(smooth_angle))
            except Exception:
                pass
        return o


# ---------- primitivas ----------
def lathe(mb, prof, mat, center=(0, 0, 0), seg=32, scale=(1, 1), phase=0.0):
    """prof: [(r, z)] de abajo arriba. Cierra con tapas si r=0 en los extremos."""
    cx, cy, cz = center
    verts, faces = [], []
    for r, z in prof:
        for i in range(seg):
            a = 2 * math.pi * i / seg + phase
            verts.append((cx + math.cos(a) * r * scale[0], cy + math.sin(a) * r * scale[1], cz + z))
    for k in range(len(prof) - 1):
        for i in range(seg):
            a, b = k * seg + i, k * seg + (i + 1) % seg
            faces.append((a, b, b + seg, a + seg))
    faces.append(tuple(range(seg - 1, -1, -1)))
    n = len(prof) - 1
    faces.append(tuple(range(n * seg, n * seg + seg)))
    mb.add(verts, faces, mat)


def box(mb, mn, mx, mat):
    x0, y0, z0 = mn
    x1, y1, z1 = mx
    v = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    mb.add(v, f, mat)


def sweep(mb, path, prof, mat, closed=False, up=Vector((0, 0, 1)), outward=None):
    """Barre un perfil [(d, h)] (d hacia fuera, h hacia arriba) a lo largo de `path` (puntos 3D).
    outward(i, tangent) -> vector «fuera»; por defecto, perpendicular horizontal (lado derecho
    de la tangente -> hacia -Y si el camino va en +X)."""
    n = len(path)
    verts, faces = [], []
    for i, p in enumerate(path):
        if closed:
            t = (path[(i + 1) % n] - path[(i - 1) % n])
        else:
            t = path[min(i + 1, n - 1)] - path[max(i - 1, 0)]
        t.normalize()
        o = outward(i, t) if outward else t.cross(up).normalized()
        u = up if outward is None else o.cross(t).normalized() * -1
        if outward is None:
            u = up
        # inglete: escala para mantener el grosor en las esquinas
        k = 1.0
        if 0 < i < n - 1 or closed:
            t0 = (p - path[(i - 1) % n]).normalized()
            t1 = (path[(i + 1) % n] - p).normalized()
            c = t0.dot(t1)
            k = 1.0 / max(0.5, math.sqrt((1 + c) / 2))
        for d, h in prof:
            verts.append(p + o * d * k + u * h)
    m = len(prof)
    segs = n if closed else n - 1
    for i in range(segs):
        for j in range(m - 1):
            a, b = i * m + j, ((i + 1) % n) * m + j
            faces.append((a, b, b + 1, a + 1))
    if not closed:
        faces.append(tuple(range(m - 1, -1, -1)))
        faces.append(tuple(range((n - 1) * m, n * m)))
    mb.add(verts, faces, mat)


def tube(mb, pts, radius, mat, sides=8, taper=(1, 1), flat=1.0, normal=None, caps=True):
    n = len(pts)
    verts, faces = [], []
    prev = None
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized()
        x = normal(p) if normal else (prev if prev is not None else t.orthogonal())
        x = (x - t * x.dot(t))
        if x.length < 1e-8:
            x = t.orthogonal()
        x.normalize()
        prev = x
        y = t.cross(x)
        s = radius(i / (n - 1)) if callable(radius) else radius * (taper[0] + (taper[1] - taper[0]) * i / (n - 1))
        for k in range(sides):
            a = 2 * math.pi * k / sides
            verts.append(p + x * math.cos(a) * s * flat + y * math.sin(a) * s)
    for i in range(n - 1):
        for k in range(sides):
            a, b = i * sides + k, i * sides + (k + 1) % sides
            faces.append((a, b, b + sides, a + sides))
    if caps:
        faces.append(tuple(range(sides - 1, -1, -1)))
        faces.append(tuple(range((n - 1) * sides, n * sides)))
    mb.add(verts, faces, mat)


# ---------- roleos ----------
def spiral2d(turns=1.25, r0=0.05, r1=0.012, n=40, start=0.0, cw=1):
    pts = []
    for i in range(n):
        t = i / (n - 1)
        a = start + cw * t * turns * 2 * math.pi
        r = r0 * (r1 / r0) ** t
        pts.append((math.cos(a) * r, math.sin(a) * r))
    return pts


def scroll_c(size=0.2, turns=1.1, curl=0.35):
    """Roleo en C: tallo que termina en dos volutas enfrentadas. Devuelve puntos 2D."""
    a = spiral2d(turns, size * curl, size * 0.06, 30, start=math.pi, cw=-1)
    a = [(x + 0.0, y + size * 0.5) for x, y in reversed(a)]
    b = spiral2d(turns, size * curl, size * 0.06, 30, start=math.pi, cw=1)
    b = [(x, y - size * 0.5) for x, y in b]
    mid = [(-size * curl * 1.0 - size * 0.12 * math.sin(math.pi * k / 10), size * 0.5 - size * k / 10) for k in range(11)]
    return a + mid[1:-1] + b


def scroll_s(size=0.3):
    a = spiral2d(1.2, size * 0.25, size * 0.04, 30, start=0, cw=1)
    a = [(x - size * 0.3, y + size * 0.25) for x, y in reversed(a)]
    b = spiral2d(1.2, size * 0.25, size * 0.04, 30, start=math.pi, cw=1)
    b = [(x + size * 0.3, y - size * 0.25) for x, y in b]
    return a + b


def place2d(pts2, origin, ax_u, ax_v, scale=1.0, flip=False):
    o = Vector(origin)
    return [o + ax_u * (x * scale * (-1 if flip else 1)) + ax_v * (y * scale) for x, y in pts2]


def scroll_tube(mb, pts, mat, r=0.012, front=Vector((0, -1, 0))):
    n = len(pts)
    tube(mb, pts, lambda t: r * (0.55 + 0.45 * math.sin(math.pi * min(1, t * 1.15))) + r * 0.25, mat, sides=8,
         normal=lambda p: front, flat=0.7)


# ---------- hojas de acanto ----------
def leaf(mb, base, up, out, width, height, mat, lobes=5, bend=0.5, cup=0.4):
    """Hoja de acanto: superficie curvada con lóbulos dentados y nervio central."""
    side = up.cross(out).normalized()
    nu, nv = 9, 12
    verts, faces = [], []
    for j in range(nv + 1):
        v = j / nv
        w = width * (math.sin(math.pi * min(1, v * 1.05)) ** 0.7) * (1 - 0.25 * v)
        w *= 1 + 0.18 * math.sin(v * lobes * math.pi * 2) ** 2  # dientes
        for i in range(nu + 1):
            u = i / nu * 2 - 1
            lift = cup * width * (u * u) + bend * height * v * v * 0.6
            p = base + up * (height * v * (1 - 0.25 * bend * v)) + side * (u * w * 0.5) + out * (lift - 0.02 * width * math.cos(u * math.pi / 2))
            verts.append(p)
    for j in range(nv):
        for i in range(nu):
            a = j * (nu + 1) + i
            faces.append((a, a + 1, a + nu + 2, a + nu + 1))
    # grosor: duplica desplazado hacia dentro
    m = len(verts)
    verts += [p - out * 0.004 for p in verts]
    faces += [tuple(i + m for i in reversed(f)) for f in faces]
    mb.add(verts, faces, mat)


def corinthian(mb, center, r, h, mat_gold, mat_bell=None):
    """Capitel corintio: campana, dos órdenes de hojas, caulículos con volutas y ábaco."""
    cx, cy, cz = center
    bell = [(r * 0.98, 0), (r * 1.0, h * 0.05), (r * 1.05, h * 0.5), (r * 1.2, h * 0.82), (r * 1.3, h * 0.86), (0, h * 0.86)]
    lathe(mb, [(0, 0)] + bell, mat_bell or mat_gold, center, seg=24)
    lathe(mb, [(0, -0.005), (r * 1.06, -0.005), (r * 1.08, 0.012), (r * 1.06, 0.024), (0, 0.024)], mat_gold, center, seg=24)
    up = Vector((0, 0, 1))
    c = Vector(center)
    for row, (hh, ww, off, n) in enumerate(((h * 0.40, r * 0.62, 0.0, 8), (h * 0.60, r * 0.62, math.pi / 8, 8))):
        for i in range(n):
            a = 2 * math.pi * i / n + off
            out = Vector((math.cos(a), math.sin(a), 0))
            leaf(mb, c + out * r * 1.0 + up * (0.01 + row * h * 0.08), up, out, ww, hh, mat_gold, bend=0.6 + 0.2 * row, cup=0.35)
    # volutas en las esquinas y caulículos centrales
    for i in range(4):
        a = math.pi / 4 + i * math.pi / 2
        out = Vector((math.cos(a), math.sin(a), 0))
        side = up.cross(out)
        sp = spiral2d(1.4, r * 0.35, r * 0.06, 22, start=-math.pi / 2, cw=1)
        base = c + out * r * 1.25 + up * h * 0.72
        pts = [base + out * x + up * y for x, y in sp]
        stem = [c + out * r * 0.9 + up * h * 0.45, c + out * r * 1.1 + up * h * 0.62, base + up * (-r * 0.35)]
        tube(mb, stem + pts, lambda t: r * 0.09 * (1 - 0.5 * t) + 0.003, mat_gold, sides=6)
    # ábaco de lados cóncavos con flor
    s = r * 1.55
    ab = []
    for i in range(4):
        a0 = math.pi / 4 + i * math.pi / 2
        for k in range(9):
            t = k / 8
            a = a0 + t * math.pi / 2
            rr = s * (1.0 - 0.18 * math.sin(math.pi * t))
            ab.append(c + Vector((math.cos(a) * rr, math.sin(a) * rr, h * 0.86)))
    prof = [(0, 0), (0.008, 0.0), (0.012, 0.03), (0.0, h * 0.14)]
    sweep(mb, ab, [(0.0, 0.0), (0.01, 0.0), (0.014, h * 0.06), (0.006, h * 0.14), (-0.02, h * 0.14)], mat_gold, closed=True,
          outward=lambda i, t: Vector((t.y, -t.x, 0)).normalized() * (1 if Vector((t.y, -t.x, 0)).dot(ab[i] - c) > 0 else -1))
    for i in range(4):
        a = i * math.pi / 2
        out = Vector((math.cos(a), math.sin(a), 0))
        lathe(mb, [(0, 0), (0.018, 0), (0.022, 0.012), (0.012, 0.024), (0, 0.026)], mat_gold,
              tuple(c + out * s * 0.85 + up * h * 0.9), seg=10)


# ---------- querubines y nubes ----------
def cloud_meta(name, centers, mat, resolution=0.03, threshold=0.6, seed=0):
    """Nubes talladas: racimos de metabolas convertidas a malla."""
    rnd = random.Random(seed)
    mb = bpy.data.metaballs.new(name)
    mb.resolution = resolution
    mb.render_resolution = resolution
    mb.threshold = threshold
    o = bpy.data.objects.new(name, mb)
    bpy.context.scene.collection.objects.link(o)
    for c, r in centers:
        for k in range(5):
            e = mb.elements.new(type="BALL")
            e.co = Vector(c) + Vector((rnd.uniform(-r, r) * 0.6, rnd.uniform(-r, r) * 0.25, rnd.uniform(-r, r) * 0.45))
            e.radius = r * rnd.uniform(0.7, 1.05) * 1.4
            e.stiffness = 2.0
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    bpy.data.objects.remove(o)
    bpy.data.metaballs.remove(mb)
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    for p in me.polygons:
        p.use_smooth = True
    me.materials.append(mat)
    return ob


def wing(mb, root, out, up, length, mat, n=6, side=1):
    """Ala de querubín: abanico de plumas (lóbulos alargados)."""
    sd = up.cross(out).normalized() * side
    for i in range(n):
        a = math.radians(-20 + i * (70 / (n - 1)))
        d = (sd * math.cos(a) + up * math.sin(a)).normalized()
        L = length * (1.0 - 0.08 * abs(i - n * 0.6))
        pts = [root + d * L * t + out * 0.01 * math.sin(t * math.pi) for t in (0, 0.33, 0.66, 1.0)]
        tube(mb, pts, lambda t: length * 0.11 * math.sin(math.pi * (0.15 + 0.85 * t)) + 0.002, mat, sides=6, flat=0.35,
             normal=lambda p: out)
