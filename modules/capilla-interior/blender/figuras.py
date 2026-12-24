# Imaginería secundaria del retablo (figuras de pequeño formato, vistas a ~6-8 m tras la reja):
# imagen mariana titular sobre nubes, cuatro imágenes de las calles laterales, grupo del ático y
# angelotes. Las fuentes solo permiten leer silueta, actitud y colores dominantes: son
# interpretaciones volumétricas documentadas como tales, no retratos de cada talla.
import math
import random

import bpy  # noqa: I001
import bmesh
from mathutils import Matrix, Vector

import common as C
import hair as HR
import mh
import orn as O
import poly

_BASE_CACHE = {}


def _body(key, macro, targets=None):
    b = mh.Base()
    b.macro(**macro)
    for t, w in (targets or {}).items():
        b.target(t, w)
    return b


def shell(obj, sel, offset, name, mat):
    me = obj.data
    bm = bmesh.new()
    bm.from_mesh(me)
    for f in list(bm.faces):
        if not all(sel(v.co) for v in f.verts):
            bm.faces.remove(f)
    for v in [v for v in bm.verts if not v.link_faces]:
        bm.verts.remove(v)
    for v in bm.verts:
        v.co += v.normal * (offset(v.co) if callable(offset) else offset)
    m2 = bpy.data.meshes.new(name)
    bm.to_mesh(m2)
    bm.free()
    o = bpy.data.objects.new(name, m2)
    bpy.context.scene.collection.objects.link(o)
    for p in m2.polygons:
        p.use_smooth = True
    m2.materials.append(mat)
    return o


def lathe_skirt(name, cx, cy, z0, z1, r0, r1, mat, folds=10, amp=0.01, seg=48, back=0.0):
    verts, faces = [], []
    rows = 10
    for k in range(rows + 1):
        t = k / rows
        z = z0 + (z1 - z0) * t
        for i in range(seg):
            a = 2 * math.pi * i / seg
            r = r0 + (r1 - r0) * t ** 1.2
            r += amp * t * math.sin(a * folds + t * 1.5)
            r *= 1 + back * max(0, math.sin(a)) * t
            verts.append((cx + math.cos(a) * r, cy + math.sin(a) * r, z))
    for k in range(rows):
        for i in range(seg):
            a, b = k * seg + i, k * seg + (i + 1) % seg
            faces.append((a, b, b + seg, a + seg))
    o = C.mesh_obj(name, verts, faces)
    o.data.materials.append(mat)
    return o


def robed(name, height, M, *, female=False, tunic, mantle, hair=(0.18, 0.11, 0.06), beard=False, pose="praying", age=0.5,
          location=(0, 0, 0), rot_z=0.0, skin=(0.86, 0.70, 0.60), seated=False, kneel=False):
    """Figura vestida (túnica + manto). Devuelve lista de objetos ya escalados y colocados."""
    b = mh.Base()
    b.macro(gender=0.0 if female else 1.0, age=age, muscle=0.5, weight=0.45, height=0.5, proportions=0.8)
    obj, arm = b.build(name + "_cuerpo")
    A = arm
    up, right = Vector((0, 0, 1)), Vector((1, 0, 0))
    sh = (mh.head_of(A, "upperarm01.L") + mh.head_of(A, "upperarm01.R")) / 2
    if pose == "praying":
        for s, sx in (("L", 1), ("R", -1)):
            mh.ik2(A, f"upperarm01.{s}", f"lowerarm01.{s}", sh + Vector((sx * 0.02, -0.22, -0.22)), mh.head_of(A, f"upperarm01.{s}") + Vector((sx * 0.4, 0.3, -0.5)),
                   upper2=f"upperarm02.{s}", lower2=f"lowerarm02.{s}")
            mh.aim(A, f"wrist.{s}", Vector((-sx * 0.3, -0.4, 1)))
    elif pose == "open":
        for s, sx in (("L", 1), ("R", -1)):
            mh.ik2(A, f"upperarm01.{s}", f"lowerarm01.{s}", sh + Vector((sx * 0.40, -0.22, -0.18)), mh.head_of(A, f"upperarm01.{s}") + Vector((sx * 0.5, 0.4, -0.5)),
                   upper2=f"upperarm02.{s}", lower2=f"lowerarm02.{s}")
    elif pose == "palm":   # sostiene una palma en la mano derecha
        mh.ik2(A, "upperarm01.R", "lowerarm01.R", sh + Vector((-0.22, -0.22, -0.12)), mh.head_of(A, "upperarm01.R") + Vector((-0.5, 0.3, -0.6)),
               upper2="upperarm02.R", lower2="lowerarm02.R")
        mh.ik2(A, "upperarm01.L", "lowerarm01.L", sh + Vector((0.16, -0.18, -0.38)), mh.head_of(A, "upperarm01.L") + Vector((0.5, 0.3, -0.6)),
               upper2="upperarm02.L", lower2="lowerarm02.L")
    elif pose == "cross":  # abraza una cruz
        mh.ik2(A, "upperarm01.R", "lowerarm01.R", sh + Vector((-0.12, -0.25, -0.05)), mh.head_of(A, "upperarm01.R") + Vector((-0.5, 0.3, -0.6)),
               upper2="upperarm02.R", lower2="lowerarm02.R")
        mh.ik2(A, "upperarm01.L", "lowerarm01.L", sh + Vector((0.05, -0.25, -0.25)), mh.head_of(A, "upperarm01.L") + Vector((0.5, 0.3, -0.6)),
               upper2="upperarm02.L", lower2="lowerarm02.L")
    elif pose == "bless":  # bendice con la derecha, la izquierda sobre un orbe
        mh.ik2(A, "upperarm01.R", "lowerarm01.R", sh + Vector((-0.25, -0.25, 0.05)), mh.head_of(A, "upperarm01.R") + Vector((-0.5, 0.3, -0.6)),
               upper2="upperarm02.R", lower2="lowerarm02.R")
        mh.ik2(A, "upperarm01.L", "lowerarm01.L", sh + Vector((0.2, -0.25, -0.3)), mh.head_of(A, "upperarm01.L") + Vector((0.5, 0.3, -0.6)),
               upper2="upperarm02.L", lower2="lowerarm02.L")
    if seated or kneel:
        H = (mh.head_of(A, "upperleg01.L") + mh.head_of(A, "upperleg01.R")) / 2
        for s, sx in (("L", 1), ("R", -1)):
            if seated:
                foot = H + Vector((sx * 0.14, -0.45, -0.48))
                knee = H + Vector((sx * 0.14, -0.9, 0.0))
            else:
                foot = H + Vector((sx * 0.12, 0.25, -0.75)) if s == "L" else H + Vector((sx * 0.14, -0.35, -0.80))
                knee = H + Vector((sx * 0.12, -0.6, -0.4)) if s == "L" else H + Vector((sx * 0.14, -0.9, 0.1))
            mh.ik2(A, f"upperleg01.{s}", f"lowerleg01.{s}", foot, knee, upper2=f"upperleg02.{s}", lower2=f"lowerleg02.{s}")
    mh.rotate(A, "head", right, -8 if pose == "praying" else -4)
    pb = A.pose.bones
    neck_z = pb["neck01"].head.z
    waist = pb["spine04"].head.copy()
    hands = [pb["wrist.L"].tail.copy(), pb["wrist.R"].tail.copy()]
    obj = mh.bake_pose(obj, A)
    zmin = min(v.co.z for v in obj.data.vertices)
    zmax = max(v.co.z for v in obj.data.vertices)
    k = height / (zmax - zmin)
    # vestimenta
    def is_skin(co):
        return co.z > neck_z - 0.02 or min((co - hands[0]).length, (co - hands[1]).length) < 0.11
    m_skin = C.mat(f"FIG_Encarnacion_{int(skin[0]*100)}", skin, 0.35)
    m_tun = C.mat(f"FIG_{name}_Tunica", tunic, 0.5)
    m_man = C.mat(f"FIG_{name}_Manto", mantle, 0.5)
    m_gold = M["oro"]
    m_hair = C.mat(f"FIG_Pelo_{int(hair[0]*100)}", hair, 0.5)
    objs = []
    tun = shell(obj, lambda co: not is_skin(co) and co.z > zmin + 0.08, 0.012, name + "_tunica", m_tun)
    objs.append(tun)
    if not (seated or kneel):
        objs.append(lathe_skirt(name + "_falda", waist.x, waist.y, waist.z, zmin + 0.005, 0.15, 0.24, m_tun, folds=9, amp=0.012))
        man = lathe_skirt(name + "_manto", waist.x, waist.y + 0.04, neck_z - 0.04, zmin + 0.01, 0.17, 0.30, m_man, folds=7, amp=0.02, back=0.25)
        # abre el manto por delante
        bm = bmesh.new()
        bm.from_mesh(man.data)
        rm = [f for f in bm.faces if f.calc_center_median().y < waist.y - 0.02 and abs(f.calc_center_median().x - waist.x) < 0.17]
        bmesh.ops.delete(bm, geom=rm, context="FACES")
        bm.to_mesh(man.data)
        bm.free()
        objs.append(man)
    else:
        objs.append(shell(obj, lambda co: not is_skin(co) and co.z < waist.z + 0.05, 0.03, name + "_manto", m_man))
    # cabellera y barba (casquetes)
    ec = obj.data.vertices[0].co * 0
    head_top = zmax
    cap = shell(obj, lambda co: co.z > head_top - (0.12 if not female else 0.14) and co.y > min(v.co.y for v in obj.data.vertices if v.co.z > head_top - 0.15) + 0.05, 0.012, name + "_pelo", m_hair)
    objs.append(cap)
    if beard:
        chin_z = head_top - 0.22
        objs.append(shell(obj, lambda co: chin_z - 0.02 < co.z < chin_z + 0.07 and co.y < waist.y - 0.04 and abs(co.x - waist.x) < 0.06, lambda co: 0.006 + 0.02 * max(0, (chin_z + 0.04 - co.z)) * 10, name + "_barba", m_hair))
    # cuerpo: solo encarnaciones visibles
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    rm = [f for f in bm.faces if not all(is_skin(v.co) for v in f.verts)]
    bmesh.ops.delete(bm, geom=rm, context="FACES")
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.materials.clear()
    obj.data.materials.append(m_skin)
    objs.insert(0, obj)
    # orla dorada en el manto: anillo inferior
    for o in objs:
        o.data.transform(Matrix.Translation(Vector((-waist.x, -waist.y, -zmin))))
        o.data.transform(Matrix.Scale(k, 4))
        o.data.transform(Matrix.Rotation(rot_z, 4, "Z"))
        o.data.transform(Matrix.Translation(Vector(location)))
    out = HR.build_locks  # noqa
    from eh_build import join
    j = join(objs, name)
    return j, [Vector(location) + (Matrix.Rotation(rot_z, 4, "Z") @ ((h - Vector((waist.x, waist.y, zmin))) * k)) for h in hands]


def putto(name, size, location, M, pose_seed=0, rot_z=0.0, wings=True):
    """Angelote (niño desnudo con alas) — malla infantil de MakeHuman posada."""
    rnd = random.Random(pose_seed)
    b = mh.Base()
    b.macro(gender=rnd.choice([0.3, 0.7]), age=0.05, muscle=0.5, weight=0.75, height=0.5, proportions=0.5)
    obj, A = b.build(name)
    right, up = Vector((1, 0, 0)), Vector((0, 0, 1))
    H = (mh.head_of(A, "upperleg01.L") + mh.head_of(A, "upperleg01.R")) / 2
    sc = (mh.tail_of(A, "head").z - H.z)
    for s, sx in (("L", 1), ("R", -1)):
        foot = H + Vector((sx * 0.08 * sc * 2, -0.25 * sc * (1 + rnd.random()), -0.15 * sc))
        mh.ik2(A, f"upperleg01.{s}", f"lowerleg01.{s}", foot, H + Vector((sx * 0.1, -1, 0.2)), upper2=f"upperleg02.{s}", lower2=f"lowerleg02.{s}")
        shp = mh.head_of(A, f"upperarm01.{s}")
        mh.ik2(A, f"upperarm01.{s}", f"lowerarm01.{s}", shp + Vector((sx * 0.25 * sc, -0.2 * sc, rnd.uniform(-0.2, 0.35) * sc)), shp + Vector((sx * 1, 0.5, -0.4)),
               upper2=f"upperarm02.{s}", lower2=f"lowerarm02.{s}")
    mh.rotate(A, "head", Vector((0, 0, 1)), rnd.uniform(-25, 25))
    mh.rotate(A, "spine03", right, rnd.uniform(-5, 15))
    obj = mh.bake_pose(obj, A)
    zmin = min(v.co.z for v in obj.data.vertices)
    zmax = max(v.co.z for v in obj.data.vertices)
    k = size / (zmax - zmin)
    obj.data.materials.clear()
    obj.data.materials.append(M["piel"])
    objs = [obj]
    if wings:
        mb = O.MeshBuilder(name + "_alas")
        back = Vector((0, 0.06, (zmax - zmin) * 0.62 + zmin))
        for s in (-1, 1):
            O.wing(mb, back + Vector((s * 0.04, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1)), (zmax - zmin) * 0.45, M["alas"], n=6, side=s)
        objs.append(mb.build())
    for o in objs:
        o.data.transform(Matrix.Translation(Vector((-H.x, -H.y, -zmin))))
        o.data.transform(Matrix.Scale(k, 4))
        o.data.transform(Matrix.Rotation(rot_z, 4, "Z"))
        o.data.transform(Matrix.Translation(Vector(location)))
    from eh_build import join
    return join(objs, name)
