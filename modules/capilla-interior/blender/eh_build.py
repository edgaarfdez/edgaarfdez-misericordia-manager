# Santísimo Ecce-Homo de la Misericordia — modelo maestro (Blender, Python).
# Uso: python eh_build.py [--render] [--fast]
# Genera la figura con su columna, peña, perizoma, cordón y potencias. Véase eh_pose.py para la
# documentación de la postura y INFORME-FIDELIDAD.md para fuentes y limitaciones.
import math
import os
import random
import sys

import bpy  # noqa: I001  (bpy antes que bmesh)
import bmesh
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common as C  # noqa: E402
import eh_pose as P  # noqa: E402
import hair as HR  # noqa: E402
import mh  # noqa: E402

FACE_TARGETS = {
    # rostro alargado y enjuto, nariz larga y recta, cejas arqueadas en gesto de dolor
    "head/head-oval": 0.7, "head/head-scale-horiz-decr": 0.25, "head/head-scale-vert-incr": 0.25,
    "head/head-age-incr": 0.2,
    "nose/nose-scale-vert-incr": 0.45, "nose/nose-point-width-decr": 0.35, "nose/nose-trans-down": 0.15,
    "nose/nose-hump-decr": 0.4, "nose/nose-scale-horiz-decr": 0.25, "nose/nose-flaring-decr": 0.2,
    "cheek/l-cheek-volume-decr": 0.6, "cheek/r-cheek-volume-decr": 0.6,
    "cheek/l-cheek-bones-incr": 0.35, "cheek/r-cheek-bones-incr": 0.35,
    "cheek/l-cheek-inner-decr": 0.4, "cheek/r-cheek-inner-decr": 0.4,
    "eyes/l-eye-scale-incr": 0.35, "eyes/r-eye-scale-incr": 0.35,
    "eyes/l-eye-height2-incr": 0.3, "eyes/r-eye-height2-incr": 0.3,
    "eyes/l-eye-corner1-down": 0.2, "eyes/r-eye-corner1-down": 0.2,
    "mouth/mouth-scale-horiz-decr": 0.15, "mouth/mouth-upperlip-volume-decr": 0.2,
    "chin/chin-height-incr": 0.3, "chin/chin-width-decr": 0.2,
    "neck/neck-scale-horiz-decr": 0.25,
    "expression/units/caucasian/eyebrows-left-inner-up": 0.85, "expression/units/caucasian/eyebrows-right-inner-up": 0.85,
    "expression/units/caucasian/mouth-open": 0.32, "expression/units/caucasian/eye-left-opened-up": 0.35,
    "expression/units/caucasian/eye-right-opened-up": 0.35,
    "torso/torso-vshape-incr": 0.2, "torso/torso-muscle-pectoral-incr": 0.25, "stomach/stomach-pregnant-decr": 0.5,
    "stomach/stomach-tone-incr": 0.0, "torso/measure-waist-circ-decr": 0.3,
}


def figure():
    b = mh.Base()
    b.macro(gender=1.0, age=0.58, muscle=0.62, weight=0.30, height=0.45, proportions=0.85)
    for t, w in FACE_TARGETS.items():
        try:
            b.target(t, w)
        except FileNotFoundError:
            print("target ausente:", t)
    obj, arm = b.build("EcceHomo_Cuerpo")
    # puntos de referencia en reposo
    eyeL, eyeR = b.group_mean("joint-l-eye"), b.group_mean("joint-r-eye")
    teeth = sum((b.pos(i) for i in _flat(b.groups["helper-upper-teeth"])), Vector()) / len(_flat(b.groups["helper-upper-teeth"]))
    rest = dict(eyeL=eyeL, eyeR=eyeR, mouth=teeth)
    bpy.context.view_layer.update()
    head_rest = arm.matrix_world @ arm.data.bones["head"].matrix_local
    P.pose(arm)
    head_pose = arm.matrix_world @ arm.pose.bones["head"].matrix
    H = P.hip_center(arm)
    M = head_pose @ head_rest.inverted()
    bpy.context.view_layer.update()
    pb = arm.pose.bones
    rest["spine"] = (arm.matrix_world @ pb["spine05"].matrix).copy()
    rest["spine_hi"] = (arm.matrix_world @ pb["spine04"].matrix).copy()
    for sd in ("L", "R"):
        rest["wrist" + sd] = pb["lowerarm02." + sd].tail.copy()
        rest["elbow" + sd] = pb["lowerarm01." + sd].head.copy()
        rest["hand" + sd] = pb["wrist." + sd].tail.copy()
        rest["knee" + sd] = pb["lowerleg01." + sd].head.copy()
    rest["shoulderR"] = pb["upperarm01.R"].head.copy()
    rest["shoulderL"] = pb["upperarm01.L"].head.copy()
    obj = mh.bake_pose(obj, arm)
    return obj, M, rest, H


def _flat(r):
    out = []
    for x in r:
        out.extend(range(x[0], x[1] + 1) if isinstance(x, list) else [x])
    return out


def hair_and_beard(body, M, rest, mat_hair):
    bvh = HR.body_bvh(body)
    ec = (rest["eyeL"] + rest["eyeR"]) / 2
    C0 = ec + Vector((0, 0.072, 0.03))  # centro aproximado del cráneo (reposo)
    F = HR.HeadFrame(M, C0)
    grav = Vector((0, 0, -1))
    rnd = random.Random(7)
    cw = F.w((0, 0, 0))

    def scalp(dl):
        d = F.dirw(dl)
        o = cw + d * 0.35
        hit, nor, _, _ = bvh.ray_cast(o, -d, 0.4)
        return hit, nor

    def outref(p):
        return (p - cw).normalized()

    locks = []
    # --- cabellera: raya al medio; mechones anchos que bajan por los parietales, cubren las
    #     orejas y caen sobre los hombros y la espalda ---
    for s in (1, -1):
        n = 13
        for i in range(n):
            u = i / (n - 1)
            a = math.radians(32 + u * 128)  # desde el nacimiento frontal hasta la nuca
            for layer in range(2):
                off = 0.007 + layer * 0.010
                root_l = Vector((s * 0.03, -math.cos(a), math.sin(a)))
                end_l = Vector((s * 1.0, 0.15 + 0.85 * u, -0.55 - 0.25 * u))
                pts = []
                K = 12
                for k in range(K + 1):
                    t = k / K
                    dl = root_l.lerp(end_l, t)
                    dl.x = s * (abs(root_l.x) + (abs(end_l.x) - abs(root_l.x)) * math.sin(t * math.pi / 2))
                    hit, nor = scalp(dl)
                    if hit is None:
                        continue
                    bulge = off + 0.006 * math.sin(t * math.pi)
                    pts.append(hit + nor * bulge)
                if len(pts) < 5:
                    continue
                d0 = (pts[-1] - pts[-2]).normalized()
                tail = HR.march(bvh, pts[-1], (d0 + grav * 0.8).normalized(), 22 - int(u * 6) + rnd.randint(0, 3), 0.0135,
                                grav * 0.9, off + 0.004, wave=(0.12, 0.35), side=F.dirw((0, 1, 0)),
                                seed=i * 7 + layer + (50 if s < 0 else 0), grav_ramp=0.3, offset_end=off + 0.01)
                path = pts + tail[1:]
                w = (0.034 if layer == 0 else 0.028) * (1.0 - 0.25 * u) + rnd.uniform(-0.003, 0.003)
                locks.append(HR.tube(path, w, 0.012, outref, taper=(1.0, 0.6), sides=10))
        # mechones que caen por delante de los hombros (el derecho más visible en las fotos)
        for j in range(3 if s < 0 else 2):
            root_l = Vector((s * 0.55, 0.05 + 0.15 * j, 0.55))
            end_l = Vector((s * 1.0, -0.15 + 0.1 * j, -0.6))
            pts = []
            for k in range(11):
                hit, nor = scalp(root_l.lerp(end_l, k / 10))
                if hit is not None:
                    pts.append(hit + nor * (0.02 + 0.006 * math.sin(k / 10 * math.pi)))
            tail = HR.march(bvh, pts[-1], (F.dirw((s * 0.1, -0.6, -1))).normalized(), 24, 0.0135, grav * 0.8, 0.024,
                            wave=(0.15, 0.4), side=F.dirw((1, 0, 0)), seed=90 + j + (9 if s < 0 else 0), grav_ramp=0.3)
            locks.append(HR.tube(pts + tail[1:], 0.028, 0.012, outref, taper=(1.0, 0.55), sides=10))
    hair = HR.build_locks("EcceHomo_Cabello", locks, mat=mat_hair)
    cap = scalp_cap(body, F, cw, mat_hair)
    # --- barba bífida y bigote: mechones anchos que convergen en dos puntas ---
    m_rel = rest["mouth"] - C0
    blocks = []
    bpaths = []
    tips = {s: F.w((s * 0.015, -0.112, m_rel.z - 0.085)) for s in (1, -1)}
    for zi in range(10):
        z = m_rel.z + 0.042 - zi * 0.0095
        for ai in range(-8, 9):
            az = math.radians(ai * 7.2)
            if abs(ai * 7.2) < 40 and z > m_rel.z + 0.006:
                continue  # zona del bigote y del labio superior: se tratan aparte
            if abs(ai * 7.2) < 18 and z > m_rel.z - 0.02:
                continue  # labio inferior
            if abs(ai * 7.2) > 42 and z > m_rel.z + 0.018:
                continue
            o_l = Vector((math.sin(az) * 0.3, -math.cos(az) * 0.3, z))
            o = F.M @ (F.c + o_l)
            d = (F.M @ (F.c + Vector((0, 0, z)))) - o
            hit, nor, _, _ = bvh.ray_cast(o, d.normalized(), 0.35)
            if hit is None:
                continue
            side = 1 if (ai > 0 or (ai == 0 and zi % 2)) else -1
            tip = tips[side]
            for layer in range(2):
                off = 0.003 + layer * 0.005
                pts = [hit + nor * off]
                p_ = pts[0]
                d_ = (F.dirw((0, -0.15, -1)) + nor * 0.35).normalized()
                for k in range(16):
                    pull = tip - p_
                    if pull.length < 0.01:
                        break
                    d_ = (d_ * 0.55 + pull.normalized() * (0.45 + 0.05 * k)).normalized()
                    q = p_ + d_ * 0.0095
                    loc, nn, _, _ = bvh.find_nearest(q)
                    if loc is not None and (q - loc).dot(nn) < off:
                        q = loc + nn * off
                    pts.append(q)
                    p_ = q
                if len(pts) > 2:
                    bpaths.append((pts, 0.0075 - 0.0012 * layer, 0.0035))
    for s in (1, -1):
        # bigote: del surco nasolabial a las comisuras
        for j in range(2):
            o = F.w((s * (0.007 + 0.009 * j), -0.3, m_rel.z + 0.010 + 0.002 * j))
            hit, nor, _, _ = bvh.ray_cast(o, F.dirw((0, 1, 0)), 0.35)
            if hit is None:
                continue
            pts = [hit + nor * 0.002]
            p_ = pts[0]
            d_ = F.dirw((s * 0.85, 0.1, -0.5))
            for k in range(7 + j):
                d_ = (d_ + Vector((0, 0, -0.30))).normalized()
                q = p_ + d_ * 0.0085
                loc2, n2, _, _ = bvh.find_nearest(q)
                if loc2 is not None:
                    q = loc2 + n2 * 0.003
                pts.append(q)
                p_ = q
            bpaths.append((pts, 0.006, 0.003))
    for pts, r0, r1 in bpaths:
        blocks.append(HR.tube(pts, r0 * 2.0, r0 * 1.0, outref, taper=(1.0, max(0.35, r1 / r0)), sides=10))
    beard = HR.build_locks("EcceHomo_Barba", blocks, mat=mat_hair)
    core = beard_core(body, F, m_rel, mat_hair)
    return [hair, cap, beard, core]


def beard_core(body, F, m_rel, mat_hair):
    """Masa de la barba bajo los mechones: piel del mentón y las mandíbulas desplazada hacia fuera."""
    me = body.data
    Minv = F.M.inverted()
    keep = set()
    for v in me.vertices:
        r = Minv @ v.co - F.c
        if r.length < 0.17 and r.y < 0.0 and r.z < m_rel.z + 0.025 and r.z > m_rel.z - 0.085:
            if abs(r.x) < 0.026 and m_rel.z - 0.016 < r.z < m_rel.z + 0.006:
                continue
            if r.z > m_rel.z + 0.012 and abs(r.x) < 0.05 and r.y < -0.075:
                continue
            keep.add(v.index)
    bm = bmesh.new()
    bm.from_mesh(me)
    for f in list(bm.faces):
        if not all(v.index in keep for v in f.verts):
            bm.faces.remove(f)
    for v in [v for v in bm.verts if not v.link_faces]:
        bm.verts.remove(v)
    for v in bm.verts:
        r = Minv @ v.co - F.c
        v.co += v.normal * (0.004 + 0.012 * max(0, min(1, (m_rel.z - r.z) / 0.06)))
    me2 = bpy.data.meshes.new("EcceHomo_BarbaBase")
    bm.to_mesh(me2)
    bm.free()
    o = bpy.data.objects.new("EcceHomo_BarbaBase", me2)
    bpy.context.scene.collection.objects.link(o)
    for p in me2.polygons:
        p.use_smooth = True
    me2.materials.append(mat_hair)
    return o


def scalp_cap(body, F, cw, mat_hair):
    """Copia de la piel del cuero cabelludo desplazada hacia fuera (base de la cabellera)."""
    me = body.data
    sel = []
    Minv = F.M.inverted()
    for v in me.vertices:
        r = Minv @ v.co - F.c
        if r.length < 0.16 and r.z > -0.02 - max(0, r.y) * 0.9 and (r.y > -0.045 or r.z > 0.06) and not (r.y < -0.06 and r.z < 0.05):
            sel.append(v.index)
    bm = bmesh.new()
    bm.from_mesh(me)
    bm.verts.ensure_lookup_table()
    keep = set(sel)
    for f in list(bm.faces):
        if not all(v.index in keep for v in f.verts):
            bm.faces.remove(f)
    for v in [v for v in bm.verts if not v.link_faces]:
        bm.verts.remove(v)
    for v in bm.verts:
        v.co += v.normal * 0.006
    me2 = bpy.data.meshes.new("EcceHomo_Casquete")
    bm.to_mesh(me2)
    bm.free()
    o = bpy.data.objects.new("EcceHomo_Casquete", me2)
    bpy.context.scene.collection.objects.link(o)
    for p in me2.polygons:
        p.use_smooth = True
    me2.materials.append(mat_hair)
    return o


# ---------------------------------------------------------------- policromía
def paint_body(body, M, rest, eyes_fwd):
    import poly
    part = poly.face_part_vertices(body)
    cav = poly.cavity(body)
    Minv = M.inverted()
    ec = (rest["eyeL"] + rest["eyeR"]) / 2
    C0 = ec + Vector((0, 0.072, 0.03))
    m_rel = rest["mouth"] - C0
    eyeL_w, eyeR_w = M @ rest["eyeL"], M @ rest["eyeR"]
    base = (0.70, 0.575, 0.50)     # encarnación pálida, ligeramente agrisada (fotos 2026)
    shadow = (0.40, 0.29, 0.24)
    rosy = (0.72, 0.46, 0.40)
    blood = (0.36, 0.035, 0.03)
    seeds = []
    sh = rest["shoulderR"]
    down = Vector((0, 0, -1))
    seeds.append((sh + Vector((-0.02, -0.03, 0.02)), 0.018, 0.10, down))      # llaga del hombro derecho
    seeds.append((sh + Vector((0.03, -0.05, -0.02)), 0.008, 0.07, down))
    for sd in ("L", "R"):
        w = rest["wrist" + sd]
        seeds.append((w, 0.03, 0.02, down))                                    # muñecas atadas
        k = rest["knee" + sd]
        seeds.append((k + Vector((0, -0.02, 0.02)), 0.025, 0.06, down))        # rodillas (bajo el paño)
    seeds.append((rest["shoulderL"] + Vector((-0.03, 0.06, -0.05)), 0.012, 0.09, down))
    BL = poly.Blood(seeds)
    rnd = random.Random(3)
    cols = []
    for v in body.data.vertices:
        co = v.co
        pc = part.get(v.index, 0)
        if pc in (1, 2):  # ojos de cristal
            ew = eyeL_w if pc == 1 else eyeR_w
            d = (co - ew).normalized()
            a = math.degrees(d.angle(eyes_fwd))
            if a < 11:
                c = (0.015, 0.01, 0.008)
            elif a < 25:
                c = poly.mix((0.11, 0.065, 0.035), (0.05, 0.03, 0.018), (a - 11) / 14)
            elif a < 28:
                c = (0.07, 0.04, 0.03)
            else:
                c = poly.mix((0.93, 0.90, 0.86), (0.80, 0.58, 0.55), poly.smoothstep(60, 95, a))
            cols.append(c)
            continue
        if pc in (3, 4):
            cols.append((0.88, 0.84, 0.74)); continue
        if pc == 5:
            cols.append((0.55, 0.22, 0.2)); continue
        r = Minv @ co - C0
        c = poly.mix(base, shadow, max(0, cav[v.index]) * 3.2)
        c = poly.mix(c, (0.80, 0.70, 0.62), max(0, -cav[v.index]) * 1.0)
        # rubor de mejillas, nariz y orejas; labios
        if r.length < 0.16:
            if -0.11 < r.y < -0.05 and abs(r.x) > 0.025 and m_rel.z < r.z < m_rel.z + 0.06:
                c = poly.mix(c, rosy, 0.35)
            if abs(r.x) < 0.024 and m_rel.z - 0.014 < r.z < m_rel.z + 0.009 and r.y < -0.085:
                c = poly.mix(c, (0.50, 0.30, 0.27), 0.55)
            # cejas pintadas
            ez = ec.z - C0.z
            if ez + 0.012 < r.z < ez + 0.024 and 0.012 < abs(r.x) < 0.058 and r.y < -0.07:
                c = poly.mix(c, (0.10, 0.06, 0.035), 0.75)
            # ojeras y párpados
            if ez - 0.02 < r.z < ez + 0.012 and 0.015 < abs(r.x) < 0.055 and r.y < -0.06:
                c = poly.mix(c, (0.55, 0.40, 0.38), 0.25)
        # tono más rosado en manos, rodillas y codos
        for sd in ("L", "R"):
            for key, amt in (("hand", 0.25), ("knee", 0.3), ("elbow", 0.2)):
                if (co - rest[key + sd]).length < 0.07:
                    c = poly.mix(c, rosy, amt * (1 - (co - rest[key + sd]).length / 0.07))
        b = BL.amount(co)
        if b > 0:
            c = poly.mix(c, blood, min(1, b * 1.6))
        n = rnd.uniform(-0.012, 0.012)
        cols.append((c[0] + n, c[1] + n, c[2] + n))
    poly.set_colors(body, cols)


# ---------------------------------------------------------------- columna y peña
def column_and_rock(H, floor_z):
    cx, cy = H.x + P.COLUMN["center"].x, H.y + P.COLUMN["center"].y
    top = H.z + P.COLUMN["top"]
    R = P.COLUMN["radius"]
    bm = bmesh.new()
    seg, rows = 64, 24
    rnd = random.Random(11)
    rings = []
    for k in range(rows + 1):
        t = k / rows
        z = floor_z + 0.09 + (top - floor_z - 0.09) * t
        ring = []
        for i in range(seg):
            a = 2 * math.pi * i / seg
            rr = R * (1 - 0.04 * t)
            zz = z
            if k == rows:  # fractura irregular en la cara superior
                zz = z - 0.025 * (0.5 + 0.5 * math.sin(a * 3 + 1.3)) * rnd.uniform(0.6, 1.0)
            ring.append(bm.verts.new((cx + math.cos(a) * rr, cy + math.sin(a) * rr, zz)))
        rings.append(ring)
    for k in range(rows):
        for i in range(seg):
            bm.faces.new((rings[k][i], rings[k][(i + 1) % seg], rings[k + 1][(i + 1) % seg], rings[k + 1][i]))
    ctr = bm.verts.new((cx, cy, top - 0.01))
    for i in range(seg):
        bm.faces.new((rings[-1][i], rings[-1][(i + 1) % seg], ctr))
    # basa: plinto y toro
    def ring_at(z, r):
        return [bm.verts.new((cx + math.cos(2 * math.pi * i / seg) * r, cy + math.sin(2 * math.pi * i / seg) * r, z)) for i in range(seg)]
    prof = [(floor_z, R * 1.32), (floor_z + 0.045, R * 1.32), (floor_z + 0.05, R * 1.22), (floor_z + 0.065, R * 1.24),
            (floor_z + 0.08, R * 1.12), (floor_z + 0.09, R * 1.0)]
    prev = None
    for z, r in prof:
        cur = ring_at(z, r)
        if prev:
            for i in range(seg):
                bm.faces.new((prev[i], prev[(i + 1) % seg], cur[(i + 1) % seg], cur[i]))
        prev = cur
    bm.normal_update()
    me = bpy.data.meshes.new("EcceHomo_Columna")
    bm.to_mesh(me)
    bm.free()
    col = bpy.data.objects.new("EcceHomo_Columna", me)
    bpy.context.scene.collection.objects.link(col)
    for p_ in me.polygons:
        p_.use_smooth = True
    # UV cilíndrica para el veteado
    uv = me.uv_layers.new(name="UVMap")
    for poly_ in me.polygons:
        for li in poly_.loop_indices:
            v = me.vertices[me.loops[li].vertex_index].co
            a = math.atan2(v.y - cy, v.x - cx)
            uv.data[li].uv = ((a / (2 * math.pi)) % 1.0, (v.z - floor_z) / 1.0)
    arr, _ = C.marble(1024, 1024, (0.035, 0.036, 0.042), (0.62, 0.64, 0.66), seed=4, freq=2.2, sharp=10, scale=3)
    img = C.save_png(arr, "eh_marmol_negro")
    me.materials.append(C.mat("EH_MarmolNegro", tex=img, rough=0.18, spec=0.6))
    # peña bajo el asiento (casi oculta por el paño)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=1, location=(H.x, H.y + 0.06, (H.z - 0.1 + floor_z) / 2))
    rk = bpy.context.object
    rk.name = "EcceHomo_Pena"
    rk.scale = (0.30, 0.30, (H.z - 0.1 - floor_z) / 2 + 0.03)
    tex = bpy.data.textures.new("pena", "VORONOI")
    tex.noise_scale = 0.6
    d = rk.modifiers.new("D", "DISPLACE")
    d.texture = tex
    d.strength = 0.08
    C.apply_mods(rk)
    C.apply_transform(rk)
    rk.data.materials.append(C.mat("EH_Pena", (0.20, 0.17, 0.14), 0.85))
    return col, rk, top


# ---------------------------------------------------------------- perizoma (simulación de tela)
def perizoma(body, rock, column, rest, floor_z, frames=130):
    S = rest["spine"]
    ax_z = (S.to_3x3() @ Vector((0, 1, 0))).normalized()     # eje del hueso (arriba por la espalda)
    ctr = S.translation + ax_z * 0.06
    e1 = Vector((1, 0, 0))
    e1 = (e1 - ax_z * e1.dot(ax_z)).normalized()
    e2 = ax_z.cross(e1).normalized()
    from mathutils.bvhtree import BVHTree
    bvh = HR.body_bvh(body)
    seg, rows = 96, 52
    radii = []
    for i in range(seg):
        a = 2 * math.pi * i / seg
        d = e1 * math.cos(a) + e2 * math.sin(a)
        hit, _, _, _ = bvh.ray_cast(ctr + d * 0.4, -d, 0.5)
        radii.append(((hit - ctr).length if hit else 0.15) + 0.012)
    cbvh = HR.body_bvh(column)
    cx, cy = column.data.vertices[0].co.x, column.data.vertices[0].co.y
    ccen = sum((v.co for v in column.data.vertices), Vector()) / len(column.data.vertices)
    verts, faces = [], []
    H0 = (rest["kneeL"] + rest["kneeR"]) / 2
    ztop = max(rest["kneeL"].z, rest["kneeR"].z) + 0.11
    ecx, ecy = ctr.x + 0.03, ctr.y - 0.17
    ann, tub = 8, rows - 8
    for k in range(rows):
        for i in range(seg):
            a = 2 * math.pi * i / seg
            d = e1 * math.cos(a) + e2 * math.sin(a)
            w = ctr + d * radii[i] - ax_z * 0.02
            ang = math.atan2(d.y, d.x)
            o = Vector((ecx + math.cos(ang) * 0.50, ecy + math.sin(ang) * 0.46, ztop))
            if k < ann:
                t = k / ann
                q = w.lerp(o, t)
                q.z = w.z + (ztop - w.z) * t + 0.03 * math.sin(t * math.pi)
            else:
                t = (k - ann) / (tub - 1)
                q = o.copy()
                q.z = ztop - (ztop - floor_z - 0.03) * t
            verts.append(q)
    hole = set()
    for idx, q in enumerate(verts):
        if (Vector((q.x, q.y)) - Vector((ccen.x, ccen.y))).length < P.COLUMN["radius"] + 0.025:
            hole.add(idx)
    for k in range(rows - 1):
        for i in range(seg):
            a, b = k * seg + i, k * seg + (i + 1) % seg
            if {a, b, b + seg, a + seg} & hole:
                continue
            faces.append((a, b, b + seg, a + seg))
    cl = C.mesh_obj("EcceHomo_Perizoma", verts, faces)
    # quita los vértices sueltos del hueco de la columna (caerían sin muelles)
    bm = bmesh.new(); bm.from_mesh(cl.data)
    loose = [v for v in bm.verts if not v.link_faces]
    keep_idx = [v.index for v in bm.verts if v.link_faces]
    for v in loose:
        bm.verts.remove(v)
    bm.to_mesh(cl.data); bm.free()
    old2new = {o_: n_ for n_, o_ in enumerate(keep_idx)}
    pin = cl.vertex_groups.new(name="pin")
    pin.add([old2new[i] for i in range(seg) if i in old2new], 1.0, "REPLACE")
    # colisiones
    for o in (body, rock, column):
        m = o.modifiers.new("Colision", "COLLISION")
        o.collision.thickness_outer = 0.015
        o.collision.cloth_friction = 8
    floor = C.mesh_obj("_suelo", [(-3, -3, floor_z), (3, -3, floor_z), (3, 3, floor_z), (-3, 3, floor_z)], [(0, 1, 2, 3)])
    floor.modifiers.new("Colision", "COLLISION")
    floor.collision.thickness_outer = 0.03
    m = cl.modifiers.new("Tela", "CLOTH")
    cs = m.settings
    cs.quality = 10
    cs.mass = 0.25
    cs.tension_stiffness = 12
    cs.compression_stiffness = 12
    cs.shear_stiffness = 6
    cs.bending_stiffness = 0.25
    cs.air_damping = 3.0
    cs.vertex_group_mass = "pin"
    m.collision_settings.distance_min = 0.012
    m.collision_settings.collision_quality = 4
    m.collision_settings.use_self_collision = False
    sc = bpy.context.scene
    sc.frame_start, sc.frame_end = 1, frames
    m.point_cache.frame_start, m.point_cache.frame_end = 1, frames
    for f in range(1, frames + 1):
        sc.frame_set(f)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(cl.evaluated_get(dg))
    old = cl.data
    cl.modifiers.clear()
    cl.data = me
    bpy.data.meshes.remove(old)
    for o in (body, rock, column):
        for mm in [mm for mm in o.modifiers if mm.type == "COLLISION"]:
            o.modifiers.remove(mm)
    bpy.data.objects.remove(floor)
    sc.frame_set(1)
    # galón dorado en el ruedo y en el borde delantero (dos filas)
    gold_rows = set(range((rows - 3) * seg, rows * seg))
    me = cl.data
    me.materials.append(C.mat("EH_LinoBlanco", (0.86, 0.84, 0.79), 0.62, sheen=0.4))
    me.materials.append(C.mat("EH_GalonOro", (0.93, 0.72, 0.36), 0.32, metal=1.0))
    new2old = {n_: o_ for o_, n_ in old2new.items()}
    for poly_ in me.polygons:
        k = new2old[poly_.vertices[0]] // seg
        if k >= rows - 3:
            poly_.material_index = 1
        poly_.use_smooth = True
    s = cl.modifiers.new("Grosor", "SOLIDIFY")
    s.thickness = 0.004
    s.offset = 1
    sub = cl.modifiers.new("Sub", "SUBSURF")
    sub.levels = 1
    C.apply_mods(cl)
    return cl, (ctr, e1, e2, ax_z, radii)


# ---------------------------------------------------------------- cordones dorados
def cord_path(pts, radius, name, mat, twist=True):
    """Cordón retorcido: dos hebras helicoidales alrededor de la directriz."""
    locks = []
    n = len(pts)
    frames = []
    prev = None
    for i in range(n):
        tg = (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized()
        x = prev if prev is not None else tg.orthogonal()
        x = (x - tg * x.dot(tg)).normalized()
        prev = x
        frames.append((tg, x, tg.cross(x)))
    L = 0
    for strand in range(2):
        sp = []
        L = 0.0
        for i, p in enumerate(pts):
            if i:
                L += (pts[i] - pts[i - 1]).length
            tg, x, y = frames[i]
            a = L / (radius * 5.0) * 2 * math.pi + strand * math.pi
            sp.append(p + (x * math.cos(a) + y * math.sin(a)) * radius * 0.55)
        locks.append(HR.tube(sp, radius * 1.15, radius * 1.15, lambda q: Vector((0, 0, 1)), taper=(1, 1), sides=6, tip_round=False))
    return HR.build_locks(name, locks, mat=mat)


def resample(pts, step):
    out = [pts[0]]
    acc = 0.0
    for i in range(1, len(pts)):
        a, b = pts[i - 1], pts[i]
        seg = (b - a).length
        while acc + seg >= step:
            t = (step - acc) / seg
            a = a.lerp(b, t)
            out.append(a.copy())
            seg = (b - a).length
            acc = 0.0
        acc += seg
    out.append(pts[-1])
    return out


def catmull(ctrl, per=8):
    pts = []
    c = [ctrl[0]] + list(ctrl) + [ctrl[-1]]
    for i in range(1, len(c) - 2):
        p0, p1, p2, p3 = c[i - 1], c[i], c[i + 1], c[i + 2]
        for k in range(per):
            t = k / per
            t2, t3 = t * t, t * t * t
            pts.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3))
    pts.append(ctrl[-1])
    return pts


def cords(body, rest, waist, col_top, mat):
    out = []
    ctr, e1, e2, axz, radii = waist
    seg = len(radii)
    ring = []
    for i in range(seg + 1):
        a = 2 * math.pi * (i % seg) / seg
        d = e1 * math.cos(a) + e2 * math.sin(a)
        ring.append(ctr + d * (radii[i % seg] + 0.012) - axz * 0.025)
    out.append(cord_path(resample(ring, 0.006), 0.0065, "EcceHomo_CingulOro", mat))
    # cabos y borla del cíngulo, por el lado izquierdo de la figura
    k0 = ring[int(seg * 0.84)]
    hang = catmull([k0, k0 + Vector((0.02, -0.03, -0.08)), k0 + Vector((0.035, -0.06, -0.22)), k0 + Vector((0.04, -0.08, -0.34))])
    out.append(cord_path(resample(hang, 0.006), 0.006, "EcceHomo_CingulCabo", mat))
    out.append(tassel(hang[-1], 0.05, mat, "EcceHomo_BorlaCingulo"))
    # ligadura de las muñecas (dos vueltas en ocho) y cabo que cae por delante de la columna
    wl, wr = rest["wristL"], rest["wristR"]
    mid = (wl + wr) / 2
    loops = []
    for k in range(48):
        t = k / 47 * 4 * math.pi
        c = wl if math.cos(t / 2) > 0 else wr
        ax = (wr - wl).normalized()
        o = ax.orthogonal().normalized()
        q = ax.cross(o)
        r = 0.036
        loops.append(c.lerp(mid, 0.25) + (o * math.cos(t) + q * math.sin(t)) * r + ax * (0.01 * math.sin(t * 0.5)))
    out.append(cord_path(resample(catmull(loops, 3), 0.005), 0.0055, "EcceHomo_Ligadura", mat))
    start = mid + Vector((0, -0.04, -0.03))
    drop = catmull([start, start + Vector((0.01, -0.03, -0.1)), start + Vector((0.0, -0.035, -0.28)), start + Vector((-0.01, -0.03, -0.45))])
    out.append(cord_path(resample(drop, 0.006), 0.0055, "EcceHomo_CaboLigadura", mat))
    out.append(tassel(drop[-1], 0.06, mat, "EcceHomo_BorlaLigadura"))
    return out


def tassel(p, L, mat, name):
    """Borla: perilla torneada y flecos."""
    verts, faces = [], []
    prof = [(0, 0.004), (0.006, 0.010), (0.014, 0.012), (0.02, 0.008), (0.026, 0.011), (0.03, 0.012)]
    seg = 16
    for k, (z, r) in enumerate(prof):
        for i in range(seg):
            a = 2 * math.pi * i / seg
            verts.append(p + Vector((math.cos(a) * r, math.sin(a) * r, -z)))
    for k in range(len(prof) - 1):
        for i in range(seg):
            a, b = k * seg + i, k * seg + (i + 1) % seg
            faces.append((a, b, b + seg, a + seg))
    o1 = C.mesh_obj(name, verts, faces)
    locks = []
    for i in range(18):
        a = 2 * math.pi * i / 18
        q0 = p + Vector((math.cos(a) * 0.009, math.sin(a) * 0.009, -0.03))
        q1 = q0 + Vector((math.cos(a) * 0.006, math.sin(a) * 0.006, -L))
        locks.append(HR.tube([q0, q0.lerp(q1, 0.5), q1], 0.004, 0.004, lambda q: Vector((0, 0, 1)), taper=(1, 0.7), sides=5))
    o2 = HR.build_locks(name + "_flecos", locks)
    for o in (o1, o2):
        o.data.materials.append(mat)
    return join([o1, o2], name)


def join(objs, name):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    o = bpy.context.object
    o.name = name
    o.data.name = name
    return o


# ---------------------------------------------------------------- potencias
def potencias(M, rest, mat, gem):
    ec = (rest["eyeL"] + rest["eyeR"]) / 2
    C0 = ec + Vector((0, 0.072, 0.03))
    F = HR.HeadFrame(M, C0)
    parts = []
    for ang in (0, 48, -48):
        a = math.radians(ang)
        dl = Vector((math.sin(a), 0.12, math.cos(a)))
        base = F.w(dl * 0.155)
        up = F.dirw(dl)
        side = F.dirw((math.cos(a), 0, -math.sin(a)))
        fwd = up.cross(side).normalized()
        verts, faces = [], []

        def disc(center, r, n, z, thick):
            i0 = len(verts)
            verts.append(center + fwd * (z + thick))
            for i in range(n):
                t = 2 * math.pi * i / n
                rr = r * (1 + 0.18 * (1 if i % 2 == 0 else -0.2))
                verts.append(center + (side * math.cos(t) + up * math.sin(t)) * rr + fwd * z)
            for i in range(n):
                faces.append((i0, i0 + 1 + i, i0 + 1 + (i + 1) % n))
        # roseta: tres anillos de pétalos
        disc(base, 0.030, 16, -0.002, 0.004)
        disc(base, 0.021, 12, 0.002, 0.005)
        disc(base, 0.012, 10, 0.006, 0.004)
        rot = C.mesh_obj("_roseta", verts, faces, smooth=False)
        rot.data.materials.append(mat)
        parts.append(rot)
        # rayos con remate de flor de lis
        for r_i in range(-3, 4):
            ra = math.radians(r_i * 11)
            dirr = (up * math.cos(ra) + side * math.sin(ra)).normalized()
            L = 0.085 + (0.03 if r_i == 0 else 0.012 * (3 - abs(r_i)) / 3)
            p0 = base + dirr * 0.026
            p1 = base + dirr * (0.026 + L)
            parts.append(HR.build_locks("_rayo", [HR.tube([p0, p0.lerp(p1, 0.5), p1], 0.0045, 0.003, lambda q: fwd, taper=(1, 0.55), sides=6, tip_round=False)], mat=mat))
            if r_i % 3 == 0:
                fl = []
                for k, (dx, h) in enumerate(((0, 0.022), (-0.009, 0.013), (0.009, 0.013))):
                    q0 = p1 + side * 0
                    q1 = p1 + dirr * h + (dirr.cross(fwd)) * dx
                    fl.append(HR.tube([q0, q0.lerp(q1, 0.5) + (dirr.cross(fwd)) * dx * 0.6, q1], 0.007, 0.003, lambda q: fwd, taper=(1, 0.2), sides=6))
                parts.append(HR.build_locks("_lis", fl, mat=mat))
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.006, location=base + fwd * 0.011, segments=16, ring_count=8)
        g = bpy.context.object
        g.data.materials.append(gem)
        parts.append(g)
    return join(parts, "EcceHomo_Potencias")


def build(potencias_on=True, vest="capilla"):
    """Construye la imagen completa y devuelve el objeto raíz (Empty) con todas las piezas."""
    body, M, rest, H = figure()
    floor_z = min(v.co.z for v in body.data.vertices) - 0.004
    m_hair = C.mat("EH_Cabello", (0.017, 0.010, 0.006), 0.5, spec=0.35)
    m_gold = C.mat("EH_OroCordon", (0.95, 0.74, 0.38), 0.30, metal=1.0)
    m_plata = C.mat("EH_PlataSobredorada", (0.96, 0.80, 0.48), 0.22, metal=1.0)
    m_gem = C.mat("EH_Pedreria", (0.85, 0.88, 0.95), 0.03, spec=1.0)
    hair_parts = hair_and_beard(body, M, rest, m_hair)
    col, rock, top = column_and_rock(H, floor_z)
    cloth, waist = perizoma(body, rock, col, rest, floor_z)
    import poly
    poly.subdivide(body, 2)
    ec = (rest["eyeL"] + rest["eyeR"]) / 2
    F = HR.HeadFrame(M, ec)
    paint_body(body, M, rest, (F.dirw((0, -1, -0.10))).normalized())
    m_skin = C.mat("EH_Encarnacion", rough=0.30, vcol=True, spec=0.55)
    m_eye = C.mat("EH_OjoCristal", rough=0.04, vcol=True, spec=0.9)
    m_teeth = C.mat("EH_Dientes", rough=0.3, vcol=True)
    poly.assign_part_materials(body, {0: m_skin, 1: m_eye, 2: m_eye, 3: m_teeth, 4: m_teeth, 5: m_teeth})
    for o in hair_parts:
        sub = o.modifiers.new("Sub", "SUBSURF")
        sub.levels = 1
        C.apply_mods(o)
    cds = cords(body, rest, waist, top, m_gold)
    pot = potencias(M, rest, m_plata, m_gem) if potencias_on else None
    root = bpy.data.objects.new("Santisimo_Ecce_Homo", None)
    bpy.context.scene.collection.objects.link(root)
    off = Vector((-H.x, -H.y, -floor_z))
    names = {"EcceHomo_Cuerpo": "talla", "EcceHomo_Cabello": "talla", "EcceHomo_Casquete": "talla", "EcceHomo_Barba": "talla",
             "EcceHomo_BarbaBase": "talla", "EcceHomo_Columna": "columna", "EcceHomo_Pena": "pena", "EcceHomo_Perizoma": "vestimenta",
             "EcceHomo_Potencias": "orfebreria"}
    objs = [body, *hair_parts, col, rock, cloth, *cds] + ([pot] if pot else [])
    for o in objs:
        C.apply_transform(o)
        o.data.transform(Matrix.Translation(off))
        o.parent = root
        o["pieza"] = names.get(o.name, "orfebreria" if "Borla" in o.name or "Cingul" in o.name or "Ligadura" in o.name else "talla")
    root["patrimonio"] = "Santísimo Ecce-Homo de la Misericordia (anónimo, s. XVII)"
    root["configuracion"] = vest
    return root, objs


if __name__ == "__main__":
    import time
    t0 = time.time()
    C.reset()
    root, objs = build()
    print("construido", round(time.time() - t0, 1), "s", "triangulos", C.tri_count(objs))
    out = os.path.join(C.OUT, "ecce-homo")
    os.makedirs(out, exist_ok=True)
    if "--export" in sys.argv:
        meta = {"patrimonio": root["patrimonio"], "configuracion": "capilla (2026)", "estado": "reconstruido",
                "fuente": "Fotografías de la Cofradía (María Simón, 2026) y fotoesferas de Google Maps (2018); modelado propio"}
        objs_m = [o for o in objs]
        size_m = C.export_set(objs_m, os.path.join(out, "ecce-homo-maestro.glb"), "Santisimo_Ecce_Homo", meta)
        opt = C.decimated_copies(objs_m, 70000, keep=("EcceHomo_Potencias",))
        size_o = C.export_set(opt, os.path.join(out, "ecce-homo-optimizado.glb"), "Santisimo_Ecce_Homo", meta)
        print("GLB", size_m // 1024, "KiB maestro;", size_o // 1024, "KiB optimizado;", C.tri_count(opt), "triángulos opt.")
        for o in opt:
            bpy.data.objects.remove(o)
        bpy.ops.file.pack_all()
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(out, "ecce-homo.blend"), compress=True)
    if "--render" in sys.argv:
        C.setup_render(800, 1000, 32)
        head = [o for o in objs if o.name == "EcceHomo_Cuerpo"][0]
        zt = max(v.co.z for v in head.data.vertices)
        hc = Vector((0.02, -0.12, zt - 0.12))
        C.light("k", "AREA", hc + Vector((0.8, -1.6, 1.0)), 160, size=0.8, target=hc)
        C.light("f", "AREA", hc + Vector((-1.4, -1.0, -0.2)), 45, size=1.5, target=hc)
        C.light("r", "AREA", hc + Vector((0.4, 1.4, 0.8)), 70, size=0.8, target=hc)
        C.render(C.camera("retrato", hc + Vector((0.0, -0.85, -0.25)), hc + Vector((0, 0, -0.10)), 60), "/home/claude/work/eh_retrato.jpg")
        C.render(C.camera("gen", Vector((0.05, -3.3, 1.0)), Vector((0.08, -0.2, 0.62)), 45), "/home/claude/work/eh_gen.jpg")
        C.render(C.camera("lado", Vector((2.6, -1.6, 1.0)), Vector((0.08, -0.2, 0.62)), 45), "/home/claude/work/eh_lado.jpg")
