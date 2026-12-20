# Cabello y barba tallados: mechones como tubos de sección elíptica que se generan marchando
# sobre la superficie de la figura ya posada (gravedad del mundo + colisión con el cuerpo).
# Reproduce la lógica de la talla en madera: masas de mechones con surcos entre ellos.
import math
import random

import bpy  # noqa: I001  (bpy antes que bmesh)
import bmesh
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree


def body_bvh(obj):
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.transform(obj.matrix_world)
    bvh = BVHTree.FromBMesh(bm)
    bm.free()
    return bvh


def march(bvh, p0, d0, steps, step, gravity, offset, curl=0.0, wave=(0.0, 0.0), side=Vector((1, 0, 0)), bias=None, grav_ramp=1.0, seed=0, offset_end=None):
    """Devuelve una lista de puntos. gravity: vector; offset: distancia mínima a la superficie."""
    rnd = random.Random(seed)
    pts = [p0.copy()]
    p, d = p0.copy(), d0.normalized()
    ph = rnd.random() * 6.28
    for k in range(steps):
        t = k / max(1, steps - 1)
        g = gravity * (t ** grav_ramp if grav_ramp != 1 else t)
        if bias is not None:
            g = g + bias * (1 - t)
        d = (d + g).normalized()
        q = p + d * step
        # ondulación lateral
        if wave[0]:
            perp = d.cross(side).normalized()
            q += perp * math.sin(ph + k * wave[1]) * wave[0] * step
        off = offset if offset_end is None else offset + (offset_end - offset) * t
        loc, nor, idx, dist = bvh.find_nearest(q)
        if loc is not None:
            v = q - loc
            if v.dot(nor) < off:
                q = loc + nor * off
        d = (q - p).normalized()
        p = q
        pts.append(p.copy())
    return pts


def tube(pts, width, thick, normals_ref, taper=(1.0, 0.25), sides=8, tip_round=True):
    """Tubo de sección elíptica a lo largo de `pts`. normals_ref(p) -> dirección «fuera» de la
    superficie para orientar el canto ancho del mechón. Devuelve (verts, faces)."""
    verts, faces = [], []
    n = len(pts)
    prev_x = None
    for i, p in enumerate(pts):
        t = i / (n - 1)
        if i == 0:
            tg = pts[1] - pts[0]
        elif i == n - 1:
            tg = pts[-1] - pts[-2]
        else:
            tg = pts[i + 1] - pts[i - 1]
        tg.normalize()
        out = normals_ref(p)
        x = (out - tg * out.dot(tg))
        if x.length < 1e-6:
            x = prev_x or tg.orthogonal()
        x.normalize()
        if prev_x is not None and x.dot(prev_x) < 0:
            x = -x
        prev_x = x
        y = tg.cross(x).normalized()
        s = taper[0] + (taper[1] - taper[0]) * (t ** 1.4)
        if tip_round and i == n - 1:
            s *= 0.25
        if i == 0:
            s *= 0.85
        for k in range(sides):
            a = 2 * math.pi * k / sides
            verts.append(p + x * math.cos(a) * thick * 0.5 * s + y * math.sin(a) * width * 0.5 * s)
    for i in range(n - 1):
        for k in range(sides):
            a, b = i * sides + k, i * sides + (k + 1) % sides
            faces.append((a, b, b + sides, a + sides))
    # tapas
    faces.append(tuple(range(sides - 1, -1, -1)))
    faces.append(tuple(range((n - 1) * sides, n * sides)))
    return verts, faces


def build_locks(name, locks, coll=None, mat=None):
    verts, faces = [], []
    for v, f in locks:
        base = len(verts)
        verts.extend(v)
        faces.extend([tuple(i + base for i in ff) for ff in f])
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(p) for p in verts], [], faces)
    me.validate()
    for p in me.polygons:
        p.use_smooth = True
    o = bpy.data.objects.new(name, me)
    (coll or bpy.context.scene.collection).objects.link(o)
    if mat:
        me.materials.append(mat)
    return o


class HeadFrame:
    """Marco local de la cabeza: origen en el centro del cráneo, +Y hacia atrás, +Z arriba,
    +X hacia la izquierda de la figura (convención de MakeHuman en reposo)."""

    def __init__(self, M, center_rest):
        self.M = M  # matriz reposo -> pose de la cabeza
        self.c = center_rest

    def w(self, local):
        return self.M @ (self.c + Vector(local))

    def dirw(self, local):
        return (self.M.to_3x3() @ Vector(local)).normalized()


def meta_from_paths(name, paths, resolution=0.004, threshold=0.6, mat=None, every=1, flat=0.7):
    """Masa unificada (metabolas a lo largo de cada mechón) convertida en malla: los mechones se
    funden entre sí como en la talla, conservando un relieve suave en cada uno."""
    mb = bpy.data.metaballs.new(name)
    mb.resolution = resolution
    mb.render_resolution = resolution
    mb.threshold = threshold
    obj = bpy.data.objects.new(name, mb)
    bpy.context.scene.collection.objects.link(obj)
    for pts, r0, r1 in paths:
        n = len(pts)
        for i in range(0, n, every):
            t = i / max(1, n - 1)
            r = r0 + (r1 - r0) * t
            el = mb.elements.new(type="ELLIPSOID")
            el.co = pts[i]
            el.radius = r * 2.0
            el.stiffness = 2.0
            # orienta el elipsoide a lo largo del mechón
            tg = (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)])
            if tg.length > 1e-6:
                q = Vector((0, 0, 1)).rotation_difference(tg.normalized())
                el.rotation = q
            el.size_x = r * flat
            el.size_y = r
            el.size_z = r * 1.6
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(obj.evaluated_get(dg))
    bpy.data.objects.remove(obj)
    bpy.data.metaballs.remove(mb)
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    for p in me.polygons:
        p.use_smooth = True
    if mat:
        me.materials.append(mat)
    return o
