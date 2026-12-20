# Policromía por color de vértice (encarnaciones, sangre, cejas, ojos de cristal) y utilidades de
# malla para las tallas. Todo se genera por código: no se proyecta ninguna fotografía.
import math
import random

import bpy  # noqa: I001
import bmesh
from mathutils import Vector


def subdivide(obj, levels=2):
    m = obj.modifiers.new("Sub", "SUBSURF")
    m.levels = levels
    m.render_levels = levels
    m.uv_smooth = "PRESERVE_CORNERS"
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    ev = obj.evaluated_get(dg)
    me = bpy.data.meshes.new_from_object(ev)
    old = obj.data
    obj.modifiers.clear()
    obj.data = me
    if old.users == 0:
        bpy.data.meshes.remove(old)
    return obj


def cavity(obj):
    """Concavidad por vértice (>0 cóncavo) a partir de los vecinos; suavizada dos pasadas."""
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.verts.ensure_lookup_table()
    cav = [0.0] * len(bm.verts)
    for v in bm.verts:
        if not v.link_edges:
            continue
        acc, n = 0.0, 0
        for e in v.link_edges:
            o = e.other_vert(v)
            d = o.co - v.co
            L = d.length
            if L > 1e-7:
                acc += d.dot(v.normal) / L
                n += 1
        cav[v.index] = acc / max(1, n)
    for _ in range(2):
        nc = cav[:]
        for v in bm.verts:
            if v.link_edges:
                nc[v.index] = (cav[v.index] + sum(cav[e.other_vert(v).index] for e in v.link_edges) / len(v.link_edges)) / 2
        cav = nc
    bm.free()
    return cav


def set_colors(obj, cols, name="Col"):
    me = obj.data
    a = me.color_attributes.get(name) or me.color_attributes.new(name, "FLOAT_COLOR", "POINT")
    # los valores se escriben en sRGB (como en una paleta) y se guardan lineales
    def lin(x):
        x = max(0.0, min(1.0, x))
        return x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4
    for i, c in enumerate(cols):
        a.data[i].color = (lin(c[0]), lin(c[1]), lin(c[2]), 1.0)
    me.color_attributes.active_color = a
    try:
        me.color_attributes.render_color_index = me.color_attributes.active_color_index
    except Exception:
        pass
    return a


def mix(a, b, t):
    t = max(0.0, min(1.0, t))
    return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t)


def smoothstep(e0, e1, x):
    t = max(0.0, min(1.0, (x - e0) / (e1 - e0)))
    return t * t * (3 - 2 * t)


def face_part_vertices(obj, attr="parte"):
    me = obj.data
    a = me.attributes.get(attr)
    part = {}
    for p in me.polygons:
        code = a.data[p.index].value if a else 0
        for vi in p.vertices:
            part[vi] = code
    return part


def assign_part_materials(obj, mats_by_code, attr="parte"):
    me = obj.data
    me.materials.clear()
    codes = sorted(mats_by_code)
    for c in codes:
        me.materials.append(mats_by_code[c])
    a = me.attributes.get(attr)
    for p in me.polygons:
        code = a.data[p.index].value if a else 0
        p.material_index = codes.index(code) if code in codes else 0


class Blood:
    """Regueros de sangre: semillas con dirección de caída (gravedad sobre la superficie)."""

    def __init__(self, seeds):
        self.seeds = seeds  # (punto, radio, largo, dirección)

    def amount(self, co):
        best = 0.0
        for p, r, L, d in self.seeds:
            v = co - p
            along = v.dot(d)
            if along < -r:
                continue
            perp = (v - d * along).length
            width = r * (1.0 - 0.6 * max(0, min(1, along / max(L, 1e-4))))
            if along <= L and perp < width:
                best = max(best, 1 - perp / width)
            elif v.length < r:
                best = max(best, 1 - v.length / r)
        return best
