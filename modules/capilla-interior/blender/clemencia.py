# Nuestra Señora de la Clemencia (Francisco Gijón, 2004) — modelo maestro (Blender, Python).
# Dolorosa de candelero: solo rostro, cuello y manos son talla; el resto es vestimenta.
# Configuración modelada: la habitual en la capilla documentada en la fotoesfera de 2018
# (a la derecha del retablo, sobre peana clara): manto azul marino con orla bordada en oro,
# saya de terciopelo granate, toca blanca de tul, pañuelo blanco en las manos unidas.
# De la fotografía de la Cofradía (rostro): mirada elevada hacia su derecha, lágrimas, cejas en
# gesto de dolor, puñal de plata en el pecho y aureola de estrellas.
# NO se modela la configuración procesional (corona y ráfaga, manto bordado de oro, paso de
# plata con San Juan y la Magdalena): es otro momento y no se mezcla con la de la capilla.
# Uso: python clemencia.py [--render] [--export]
import math
import os
import random
import sys

import bpy  # noqa: I001
import bmesh
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common as C  # noqa: E402
import hair as HR  # noqa: E402
import mh  # noqa: E402
import poly  # noqa: E402

FACE = {
    "head/head-oval": 0.6, "head/head-scale-horiz-decr": 0.1,
    "nose/nose-scale-vert-incr": 0.15, "nose/nose-point-width-decr": 0.2, "nose/nose-hump-decr": 0.3,
    "cheek/l-cheek-volume-incr": 0.2, "cheek/r-cheek-volume-incr": 0.2,
    "eyes/l-eye-scale-incr": 0.3, "eyes/r-eye-scale-incr": 0.3,
    "mouth/mouth-lowerlip-volume-incr": 0.25, "mouth/mouth-upperlip-volume-incr": 0.15,
    "chin/chin-width-decr": 0.15,
    "expression/units/caucasian/eyebrows-left-inner-up": 1.0, "expression/units/caucasian/eyebrows-right-inner-up": 1.0,
    "expression/units/caucasian/mouth-open": 0.22, "expression/units/caucasian/eye-left-opened-up": 0.25,
    "expression/units/caucasian/eye-right-opened-up": 0.25, "expression/units/caucasian/mouth-depression": 0.25,
}


def figure():
    b = mh.Base()
    b.macro(gender=0.0, age=0.47, muscle=0.45, weight=0.45, height=0.35, proportions=0.8)
    for t, w in FACE.items():
        b.target(t, w)
    obj, arm = b.build("Clemencia_Talla")
    A = arm
    eyeL, eyeR = b.group_mean("joint-l-eye"), b.group_mean("joint-r-eye")
    bpy.context.view_layer.update()
    head_rest = arm.matrix_world @ arm.data.bones["head"].matrix_local
    up, right, fwd = Vector((0, 0, 1)), Vector((1, 0, 0)), Vector((0, -1, 0))
    # cabeza: elevada y girada hacia su derecha (izquierda del espectador), leve ladeo
    mh.rotate(A, "neck01", right, -6)
    mh.rotate(A, "neck02", right, -8)
    mh.rotate(A, "head", right, -10)
    mh.rotate(A, "neck02", up, -12)
    mh.rotate(A, "head", up, -10)
    mh.rotate(A, "head", fwd, 8)
    # manos unidas ante el pecho
    sh = (mh.head_of(A, "upperarm01.L") + mh.head_of(A, "upperarm01.R")) / 2
    for s, sx in (("L", 1), ("R", -1)):
        w = sh + Vector((sx * 0.035, -0.20, -0.25))
        mh.ik2(A, f"upperarm01.{s}", f"lowerarm01.{s}", w, mh.head_of(A, f"upperarm01.{s}") + Vector((sx * 0.5, 0.4, -0.6)),
               upper2=f"upperarm02.{s}", lower2=f"lowerarm02.{s}")
        mh.aim(A, f"wrist.{s}", Vector((-sx * 0.55, -0.5, 0.45)))
        mh.finger_curl(A, s, (0, 0.35, 0.45, 0.5, 0.55), thumb=0.3)
    if "jaw" in A.pose.bones:
        mh.rotate(A, "jaw", mh.bone_dir(A, "jaw").cross(up).normalized(), 4)
    head_pose = arm.matrix_world @ arm.pose.bones["head"].matrix
    M = head_pose @ head_rest.inverted()
    land = dict(eyeL=eyeL, eyeR=eyeR)
    pb = A.pose.bones
    land["neck"] = pb["neck01"].head.copy()
    land["chest"] = pb["spine01"].head.copy()
    land["waist"] = pb["spine04"].head.copy()
    land["handL"] = pb["wrist.L"].tail.copy()
    land["handR"] = pb["wrist.R"].tail.copy()
    land["wristL"] = pb["lowerarm02.L"].tail.copy()
    land["wristR"] = pb["lowerarm02.R"].tail.copy()
    land["shL"] = pb["upperarm01.L"].head.copy()
    land["shR"] = pb["upperarm01.R"].head.copy()
    obj = mh.bake_pose(obj, A)
    land["floor"] = min(v.co.z for v in obj.data.vertices)
    land["top"] = max(v.co.z for v in obj.data.vertices)
    return obj, M, land


def ring_profile(center, z, bvh, n, add, axis_up=Vector((0, 0, 1))):
    """Radios del cuerpo en un plano horizontal (raycast desde fuera) + holgura."""
    out = []
    for i in range(n):
        a = 2 * math.pi * i / n
        d = Vector((math.cos(a), math.sin(a), 0))
        o = Vector((center.x, center.y, z)) + d * 0.6
        hit, _, _, _ = bvh.ray_cast(o, -d, 0.6)
        out.append(((Vector((hit.x, hit.y)) - center.to_2d()).length if hit else 0.05) + add)
    return out


def lathe_obj(name, rings, seg, mats=None, smooth=True, close_top=False):
    verts, faces = [], []
    for k, (z, radii, cx, cy) in enumerate(rings):
        for i in range(seg):
            a = 2 * math.pi * i / seg
            r = radii[i] if isinstance(radii, (list, tuple)) else radii
            verts.append((cx + math.cos(a) * r, cy + math.sin(a) * r, z))
    for k in range(len(rings) - 1):
        for i in range(seg):
            a, b = k * seg + i, k * seg + (i + 1) % seg
            faces.append((a, b, b + seg, a + seg))
    o = C.mesh_obj(name, verts, faces, smooth=smooth)
    return o


def saya(body, land, m_velvet):
    """Saya de terciopelo: cuerpo ceñido (copia del torso) y falda acampanada con pliegues."""
    bvh = HR.body_bvh(body)
    seg = 96
    cx, cy = land["waist"].x, land["waist"].y + 0.01
    zw = land["waist"].z
    zf = land["floor"]
    rings = []
    rw = ring_profile(Vector((cx, cy)), zw, bvh, seg, 0.012)
    n = 24
    rnd = random.Random(5)
    phases = [rnd.uniform(0, 6.28) for _ in range(5)]
    for k in range(n + 1):
        t = k / n
        z = zw - (zw - zf) * t
        rr = []
        for i in range(seg):
            a = 2 * math.pi * i / seg
            base = rw[i] * (1 - t) + (0.30 + 0.03 * math.cos(a + 1.57)) * t ** 0.85 + rw[i] * 0.15 * t
            fold = 0.014 * t ** 1.2 * math.sin(a * 14 + phases[0] + 0.6 * math.sin(a * 3 + phases[1]))
            rr.append(base + fold)
        rings.append((z, rr, cx, cy - 0.02 * t))
    sk = lathe_obj("Clemencia_Saya", rings, seg)
    sk.data.materials.append(m_velvet)
    # cuerpo de la saya: torso del candelero vestido (piel desplazada) desde la cintura al escote
    me = body.data
    keep = set()
    for v in me.vertices:
        if zw - 0.02 < v.co.z < land["neck"].z - 0.03:
            # excluye brazos y manos (lejos del eje del tronco)
            near_hand = min((v.co - land["handL"]).length, (v.co - land["handR"]).length) < 0.12
            if abs(v.co.x - cx) < 0.17 and not near_hand:
                keep.add(v.index)
    bm = bmesh.new()
    bm.from_mesh(me)
    for f in list(bm.faces):
        if not all(v.index in keep for v in f.verts):
            bm.faces.remove(f)
    for v in [v for v in bm.verts if not v.link_faces]:
        bm.verts.remove(v)
    for v in bm.verts:
        v.co += v.normal * 0.012
    me2 = bpy.data.meshes.new("Clemencia_Corpino")
    bm.to_mesh(me2)
    bm.free()
    cor = bpy.data.objects.new("Clemencia_Corpino", me2)
    bpy.context.scene.collection.objects.link(cor)
    for p in me2.polygons:
        p.use_smooth = True
    me2.materials.append(m_velvet)
    # mangas: tubos holgados sobre los brazos hasta las muñecas
    return [sk, cor]


def sleeves(body, land, m_velvet, m_lace):
    out = []
    bvh = HR.body_bvh(body)
    for s in ("L", "R"):
        sh, wr = land["sh" + s], land["wrist" + s]
        el = sh.lerp(wr, 0.5) + Vector((0.06 if s == "L" else -0.06, 0.05, -0.08))
        pts = [sh + Vector((0, 0, -0.02)), el, wr]
        from eh_build import catmull, resample
        path = resample(catmull(pts, 10), 0.015)
        locks = [HR.tube(path, 0.115, 0.105, lambda q: Vector((0, 0, 1)), taper=(1.0, 0.75), sides=16, tip_round=False)]
        o = HR.build_locks("Clemencia_Manga" + s, locks, mat=m_velvet)
        out.append(o)
        # puño de encaje
        d = (wr - el).normalized()
        cuff = [wr - d * 0.03, wr + d * 0.015]
        out.append(HR.build_locks("Clemencia_Puno" + s, [HR.tube(cuff, 0.10, 0.10, lambda q: Vector((0, 0, 1)), taper=(1, 1.3), sides=16, tip_round=False)], mat=m_lace))
    return out


def toca(body, M, land, m_toca):
    """Toca de tul: casquete sobre cabeza y cuello, con caída sobre hombros y pecho."""
    ec = (land["eyeL"] + land["eyeR"]) / 2
    Minv = M.inverted()
    C0 = ec + Vector((0, 0.07, 0.02))
    me = body.data
    keep = set()
    face_c = M @ (ec + Vector((0, -0.02, -0.04)))
    for v in me.vertices:
        r = Minv @ v.co - C0
        on_head = r.length < 0.19 and v.co.z > land["neck"].z - 0.05
        on_shoulders = v.co.z > land["chest"].z - 0.10 and abs(v.co.x - land["neck"].x) < 0.24 and v.co.z < land["neck"].z + 0.02
        if not (on_head or on_shoulders):
            continue
        # óvalo del rostro libre
        rf = Minv @ v.co - (ec + Vector((0, 0, -0.030)))
        if rf.y < 0.035 and (rf.x / 0.068) ** 2 + (rf.z / 0.098) ** 2 < 1.0:
            continue
        keep.add(v.index)
    bm = bmesh.new()
    bm.from_mesh(me)
    for f in list(bm.faces):
        if not all(v.index in keep for v in f.verts):
            bm.faces.remove(f)
    for v in [v for v in bm.verts if not v.link_faces]:
        bm.verts.remove(v)
    rnd = random.Random(2)
    for v in bm.verts:
        r = Minv @ v.co - C0
        extra = 0.014 + 0.03 * max(0, min(1, (land["neck"].z - v.co.z) / 0.12))
        v.co += v.normal * (extra + 0.003 * math.sin(v.co.x * 90 + v.co.z * 40))
    me2 = bpy.data.meshes.new("Clemencia_Toca")
    bm.to_mesh(me2)
    bm.free()
    o = bpy.data.objects.new("Clemencia_Toca", me2)
    bpy.context.scene.collection.objects.link(o)
    for p in me2.polygons:
        p.use_smooth = True
    me2.materials.append(m_toca)
    sm = o.modifiers.new("Suave", "SMOOTH")
    sm.iterations = 6
    sm.factor = 0.6
    so = o.modifiers.new("Grosor", "SOLIDIFY")
    so.thickness = 0.002
    C.apply_mods(o)
    return o


def manto(land, M, m_azul, m_orla):
    """Manto azul marino: desde la cabeza cae por la espalda y los costados hasta el suelo, abierto
    por delante; orla bordada en oro en los bordes delanteros y el ruedo."""
    ec = (land["eyeL"] + land["eyeR"]) / 2
    hc = M @ (ec + Vector((0, 0.05, 0.035)))
    top = land["top"] + 0.03
    zf = land["floor"]
    cx, cy = hc.x, hc.y + 0.01
    nu, nv = 110, 60
    rnd = random.Random(9)
    verts = []
    uvs = []
    for j in range(nv + 1):
        v = j / nv
        z = top - (top - zf) * v
        for i in range(nu + 1):
            u = i / nu
            g = math.radians(58 - 26 * v)  # semiabertura delantera (frente = 90°, hacia -Y)
            ph = math.radians(90) + g + (2 * math.pi - 2 * g) * u
            # perfil: cabeza -> hombros -> campana hasta el suelo
            zr = (top - z)
            if zr < 0.25:
                r = 0.115 + 0.05 * (zr / 0.25) ** 2
            elif zr < 0.40:
                r = 0.165 + (0.27 - 0.165) * (zr - 0.25) / 0.15
            else:
                r = 0.27 + 0.36 * ((zr - 0.40) / (top - zf - 0.40)) ** 1.1
            back = max(0.0, -math.sin(ph))  # más vuelo por detrás (cola): sin(ph)<0 es +Y
            r *= 1 + 0.10 * back * v
            fold = (0.004 + 0.03 * v ** 1.3) * math.sin(ph * 9 + 1.7 * math.sin(ph * 2 + 0.4) + v * 2)
            r += fold
            # los bordes delanteros caen planos y algo cerrados
            edge = min(u, 1 - u)
            if edge < 0.08:
                r *= 1 - 0.06 * (1 - edge / 0.08)
            x = cx + math.cos(ph) * r
            y = cy - math.sin(ph) * r
            # la cara delantera (sin(ph)>0 corresponde a -Y por el signo) se retrasa en la cabeza
            verts.append((x, y, z))
            uvs.append((u, v))
    faces = []
    for j in range(nv):
        for i in range(nu):
            a = j * (nu + 1) + i
            faces.append((a, a + 1, a + nu + 2, a + nu + 1))
    o = C.mesh_obj("Clemencia_Manto", verts, faces)
    me = o.data
    me.materials.append(m_azul)
    me.materials.append(m_orla)
    uv = me.uv_layers.new(name="UVMap")
    for p in me.polygons:
        for li in p.loop_indices:
            vi = me.loops[li].vertex_index
            u, vv = uvs[vi]
            uv.data[li].uv = (u * 16.0, vv * 9.0)
    band_u = 0.055
    for p in me.polygons:
        vi = p.vertices[0]
        u, vv = uvs[vi]
        if (min(u, 1 - u) < band_u and vv > 0.12) or vv > 0.93:
            p.material_index = 1
    so = o.modifiers.new("Grosor", "SOLIDIFY")
    so.thickness = 0.006
    so.offset = -1
    sub = o.modifiers.new("Sub", "SUBSURF")
    sub.levels = 1
    C.apply_mods(o)
    return o


def embroidery_texture():
    """Bordado de oro sobre terciopelo azul: roleos y rosetas generados por código (cairo/numpy)."""
    import numpy as np
    W, H = 512, 512
    yy, xx = np.mgrid[0:H, 0:W] / W
    img = np.zeros((H, W, 3), np.float32)
    navy = np.array([0.035, 0.045, 0.11])
    gold = np.array([0.95, 0.74, 0.36])
    img[:] = navy
    mask = np.zeros((H, W), np.float32)
    # roleos: ondas senoidales entrelazadas + rosetas periódicas
    for ph in (0.0, math.pi):
        yc = 0.5 + 0.28 * np.sin(xx * 2 * math.pi * 2 + ph)
        mask = np.maximum(mask, np.clip(1 - np.abs(yy - yc) / 0.022, 0, 1))
    for cxp in np.arange(0.125, 1.0, 0.25):
        for cyp in (0.5,):
            d = np.sqrt((xx - cxp) ** 2 + (yy - cyp) ** 2)
            ang = np.arctan2(yy - cyp, xx - cxp)
            petal = 0.06 + 0.025 * np.cos(ang * 8)
            mask = np.maximum(mask, np.clip(1 - np.abs(d - petal) / 0.012, 0, 1))
            mask = np.maximum(mask, np.clip(1 - d / 0.025, 0, 1))
    # filetes de borde
    mask = np.maximum(mask, ((yy < 0.06) | (yy > 0.94)).astype(np.float32))
    n = C.noise2(H, W, scale=32, octaves=3, seed=3)
    m = mask[..., None] * (0.8 + 0.2 * n[..., None])
    img = img * (1 - m) + gold * m
    return C.save_png(img, "clemencia_bordado")


def peana(land, m_marble, m_gold):
    seg = 64
    zf = land["floor"]
    cx, cy = land["waist"].x, land["waist"].y
    prof = [(0.0, 0.36), (0.035, 0.36), (0.045, 0.34), (0.06, 0.345), (0.08, 0.32), (0.20, 0.29), (0.22, 0.31), (0.235, 0.33), (0.25, 0.33), (0.255, 0.0)]
    rings = [(zf - 0.255 + z, r, cx, cy - 0.02) for z, r in prof]
    o = lathe_obj("Clemencia_Peana", rings, seg, smooth=False)
    o.data.materials.append(m_marble)
    return o


def dagger(land, M, m_silver):
    ec = (land["eyeL"] + land["eyeR"]) / 2
    p = Vector((land["chest"].x + 0.04, land["chest"].y - 0.15, land["chest"].z + 0.05))
    d = Vector((-0.55, 0.6, -0.35)).normalized()
    blade = [p, p + d * 0.11]
    hilt = [p - d * 0.01, p - d * 0.07]
    guard_c = p - d * 0.012
    side = d.cross(Vector((0, 0, 1))).normalized()
    parts = [HR.tube(blade, 0.018, 0.004, lambda q: side.cross(d), taper=(1, 0.1), sides=6),
             HR.tube(hilt, 0.012, 0.012, lambda q: side, taper=(1, 1.3), sides=10, tip_round=False),
             HR.tube([guard_c - side * 0.035, guard_c + side * 0.035], 0.008, 0.008, lambda q: d, taper=(1, 1), sides=8)]
    o = HR.build_locks("Clemencia_Punal", parts, mat=m_silver)
    return o


def handkerchief(land, m_lace):
    c = (land["handL"] + land["handR"]) / 2 + Vector((0, -0.03, -0.02))
    verts, faces = [], []
    n = 14
    for j in range(n + 1):
        for i in range(n + 1):
            u, v = i / n - 0.5, j / n
            x = u * 0.16 * (1 + 0.6 * v)
            z = -v * 0.24
            y = 0.02 * math.sin(u * 14 + v * 3) * v
            verts.append(c + Vector((x, y - 0.01 * v, z)))
    for j in range(n):
        for i in range(n):
            a = j * (n + 1) + i
            faces.append((a, a + 1, a + n + 2, a + n + 1))
    o = C.mesh_obj("Clemencia_Panuelo", verts, faces)
    o.data.materials.append(m_lace)
    s = o.modifiers.new("G", "SOLIDIFY")
    s.thickness = 0.002
    C.apply_mods(o)
    return o


def aureola(land, M, m_silver):
    ec = (land["eyeL"] + land["eyeR"]) / 2
    F = HR.HeadFrame(M, ec + Vector((0, 0.11, 0.06)))
    parts = []
    arc = []
    for k in range(41):
        a = math.radians(-100 + k * 5)
        arc.append(F.w((math.sin(a) * 0.20, 0.0, math.cos(a) * 0.20)))
    parts.append(HR.tube(arc, 0.004, 0.004, lambda q: Vector((0, 0, 1)), taper=(1, 1), sides=6, tip_round=False))
    fwd = F.dirw((0, -1, 0))
    objs = [HR.build_locks("_arco", parts, mat=m_silver)]
    for k in range(12):
        a = math.radians(-95 + k * (190 / 11))
        p = F.w((math.sin(a) * 0.205, 0.0, math.cos(a) * 0.205))
        verts, faces = [p + fwd * 0.004], []
        for i in range(16):
            t = 2 * math.pi * i / 16
            r = 0.026 if i % 2 == 0 else 0.009
            up = F.dirw((math.sin(a), 0, math.cos(a)))
            side = up.cross(fwd).normalized()
            verts.append(p + (up * math.cos(t) + side * math.sin(t)) * r)
        for i in range(16):
            faces.append((0, 1 + i, 1 + (i + 1) % 16))
        st = C.mesh_obj("_estrella", verts, faces, smooth=False)
        s = st.modifiers.new("G", "SOLIDIFY")
        s.thickness = 0.003
        C.apply_mods(st)
        st.data.materials.append(m_silver)
        objs.append(st)
    from eh_build import join
    return join(objs, "Clemencia_Aureola")


def tears(body, M, land, m_glass):
    ec = (land["eyeL"] + land["eyeR"]) / 2
    bvh = HR.body_bvh(body)
    objs = []
    for s, dx, dz in ((1, 0.034, -0.035), (-1, 0.032, -0.05), (1, 0.03, -0.065)):
        o = M @ (ec + Vector((s * dx, -0.3, dz)))
        hit, nor, _, _ = bvh.ray_cast(o, (M.to_3x3() @ Vector((0, 1, 0))).normalized(), 0.4)
        if hit is None:
            continue
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.0026, location=hit + nor * 0.0008, segments=12, ring_count=8)
        t = bpy.context.object
        t.scale = (1, 1, 1.8)
        C.apply_transform(t)
        t.data.materials.append(m_glass)
        objs.append(t)
    from eh_build import join
    return join(objs, "Clemencia_Lagrimas") if objs else None


def paint(body, M, land):
    part = poly.face_part_vertices(body)
    cav = poly.cavity(body)
    Minv = M.inverted()
    ec = (land["eyeL"] + land["eyeR"]) / 2
    eyeL, eyeR = M @ land["eyeL"], M @ land["eyeR"]
    fwd = (M.to_3x3() @ Vector((0.08, -1, 0.10))).normalized()  # mirada elevada (la cabeza ya está alzada)
    base, shadow, rosy = (0.83, 0.65, 0.54), (0.55, 0.39, 0.32), (0.84, 0.50, 0.44)
    cols = []
    for v in body.data.vertices:
        pc = part.get(v.index, 0)
        co = v.co
        if pc in (1, 2):
            ew = eyeL if pc == 1 else eyeR
            a = math.degrees((co - ew).normalized().angle(fwd))
            if a < 10:
                c = (0.02, 0.012, 0.01)
            elif a < 24:
                c = poly.mix((0.30, 0.17, 0.08), (0.16, 0.08, 0.035), (a - 10) / 14)
            elif a < 27:
                c = (0.08, 0.05, 0.03)
            else:
                c = poly.mix((0.95, 0.92, 0.88), (0.82, 0.6, 0.58), poly.smoothstep(60, 95, a))
            cols.append(c)
            continue
        if pc in (3, 4, 5):
            cols.append((0.9, 0.86, 0.78) if pc != 5 else (0.6, 0.25, 0.25))
            continue
        r = Minv @ co - ec
        c = poly.mix(base, shadow, max(0, cav[v.index]) * 3.0)
        if r.length < 0.15:
            if r.y < -0.04 and 0.02 < abs(r.x) < 0.06 and -0.07 < r.z < -0.01:
                c = poly.mix(c, rosy, 0.45)
            if abs(r.x) < 0.022 and -0.075 < r.z < -0.055 and r.y < -0.06:
                c = poly.mix(c, (0.62, 0.30, 0.28), 0.65)
            if 0.012 < r.z < 0.022 and 0.012 < abs(r.x) < 0.052 and r.y < -0.04:
                c = poly.mix(c, (0.25, 0.16, 0.10), 0.6)
            if -0.012 < r.z < 0.009 and 0.012 < abs(r.x) < 0.05 and r.y < -0.05:
                c = poly.mix(c, (0.66, 0.48, 0.46), 0.3)  # párpados enrojecidos por el llanto
        cols.append(c)
    poly.set_colors(body, cols)


def build():
    body, M, land = figure()
    m_skin = C.mat("CL_Encarnacion", rough=0.28, vcol=True, spec=0.55)
    m_eye = C.mat("CL_OjoCristal", rough=0.04, vcol=True, spec=0.9)
    m_teeth = C.mat("CL_Dientes", rough=0.3, vcol=True)
    m_velvet = C.mat("CL_TerciopeloGranate", (0.19, 0.008, 0.018), 0.5, sheen=0.06, spec=0.3)
    m_azul = C.mat("CL_TerciopeloAzulMarino", (0.012, 0.016, 0.05), 0.5, sheen=0.08, spec=0.3)
    m_orla = C.mat("CL_OrlaBordadaOro", tex=embroidery_texture(), rough=0.35, metal=0.6)
    m_toca = C.mat("CL_TulBlanco", (0.90, 0.89, 0.86), 0.7, sheen=0.5)
    m_lace = C.mat("CL_EncajeBlanco", (0.92, 0.91, 0.88), 0.65, sheen=0.4)
    m_silver = C.mat("CL_Plata", (0.90, 0.90, 0.92), 0.2, metal=1.0)
    m_marble = C.mat("CL_PeanaMarmol", (0.80, 0.76, 0.68), 0.25)
    m_glass = C.mat("CL_LagrimaCristal", (0.95, 0.95, 0.95), 0.02, spec=1.0)
    parts = saya(body, land, m_velvet)
    parts += sleeves(body, land, m_velvet, m_lace)
    tc = toca(body, M, land, m_toca)
    mt = manto(land, M, m_azul, m_orla)
    pe = peana(land, m_marble, None)
    dg = dagger(land, M, m_silver)
    hk = handkerchief(land, m_lace)
    au = aureola(land, M, m_silver)
    tr = tears(body, M, land, m_glass)
    # del candelero solo quedan a la vista cabeza, cuello y manos: se recorta el resto del cuerpo
    keep_body(body, land)
    poly.subdivide(body, 2)
    paint(body, M, land)
    poly.assign_part_materials(body, {0: m_skin, 1: m_eye, 2: m_eye, 3: m_teeth, 4: m_teeth, 5: m_teeth})
    objs = [body, *parts, tc, mt, pe, dg, hk, au] + ([tr] if tr else [])
    off = Vector((-land["waist"].x, -land["waist"].y, -(land["floor"] - 0.255)))
    root = bpy.data.objects.new("Nuestra_Senora_de_la_Clemencia", None)
    bpy.context.scene.collection.objects.link(root)
    for o in objs:
        C.apply_transform(o)
        o.data.transform(Matrix.Translation(off))
        o.parent = root
    root["patrimonio"] = "Nuestra Señora de la Clemencia (Francisco Gijón, 2004)"
    root["configuracion"] = "capilla (fotoesfera 2018)"
    return root, objs


def keep_body(body, land):
    me = body.data
    bm = bmesh.new()
    bm.from_mesh(me)
    kill = []
    for f in bm.faces:
        c = f.calc_center_median()
        near_hand = min((c - land["handL"]).length, (c - land["handR"]).length) < 0.13
        if c.z > land["chest"].z + 0.06 or near_hand:
            continue
        kill.append(f)
    bmesh.ops.delete(bm, geom=kill, context="FACES")
    bm.to_mesh(me)
    bm.free()


if __name__ == "__main__":
    import time
    t0 = time.time()
    C.reset()
    root, objs = build()
    print("construido", round(time.time() - t0, 1), "s; triángulos", C.tri_count(objs))
    out = os.path.join(C.OUT, "clemencia")
    os.makedirs(out, exist_ok=True)
    if "--export" in sys.argv:
        meta = {"patrimonio": root["patrimonio"], "configuracion": root["configuracion"], "estado": "reconstruido",
                "fuente": "Fotoesfera de Google Maps (2018) y fotografías de la Cofradía (María Simón, 2026); modelado propio"}
        sm = C.export_set(objs, os.path.join(out, "clemencia-maestro.glb"), "Nuestra_Senora_de_la_Clemencia", meta)
        opt = C.decimated_copies(objs, 50000, keep=("Clemencia_Aureola", "Clemencia_Punal", "Clemencia_Lagrimas"))
        so = C.export_set(opt, os.path.join(out, "clemencia-optimizado.glb"), "Nuestra_Senora_de_la_Clemencia", meta)
        print("GLB", sm // 1024, "KiB maestro;", so // 1024, "KiB optimizado;", C.tri_count(opt), "tri opt")
        for o in opt:
            bpy.data.objects.remove(o)
        bpy.ops.file.pack_all()
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(out, "clemencia.blend"), compress=True)
    if "--render" in sys.argv:
        C.setup_render(800, 1100, 32)
        body = objs[0]
        zt = max(v.co.z for v in body.data.vertices)
        hc = Vector((0, -0.03, zt - 0.10))
        C.light("k", "AREA", hc + Vector((-0.9, -1.6, 0.8)), 160, size=0.8, target=hc)
        C.light("f", "AREA", hc + Vector((1.4, -1.0, -0.4)), 50, size=1.5, target=hc)
        C.light("r", "AREA", hc + Vector((0.2, 1.5, 0.8)), 60, size=0.8, target=hc)
        C.render(C.camera("retrato", hc + Vector((-0.15, -0.75, -0.05)), hc + Vector((0, 0, -0.08)), 65), "/home/claude/work/cl_retrato.jpg")
        C.render(C.camera("gen", Vector((0.1, -3.6, 1.05)), Vector((0, 0, 0.95)), 45), "/home/claude/work/cl_gen.jpg")
        C.render(C.camera("lado", Vector((2.6, -2.2, 1.1)), Vector((0, 0, 0.95)), 45), "/home/claude/work/cl_lado.jpg")
