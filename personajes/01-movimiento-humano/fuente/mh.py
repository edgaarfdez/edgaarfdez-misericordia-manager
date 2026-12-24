# Figura humana base para la imaginería, a partir de la malla y los «targets» de MakeHuman
# (MPFB2, recursos CC0 1.0). Carga la malla HM08, aplica modificadores anatómicos, construye el
# esqueleto estándar con sus pesos y permite posar los huesos apuntando en direcciones del mundo.
#
# Requiere la carpeta de datos de MPFB2 (https://github.com/makehumancommunity/mpfb2,
# src/mpfb/data) en la variable de entorno MH_DATA. Los recursos de MakeHuman son CC0: el
# resultado no arrastra obligaciones de licencia.
import gzip
import json
import math
import os
from collections import defaultdict

import bpy
from mathutils import Matrix, Quaternion, Vector

DATA = os.environ.get("MH_DATA", os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "ext", "mpfb2", "src", "mpfb", "data"))
KEEP_GROUPS = ("body", "helper-l-eye", "helper-r-eye", "helper-upper-teeth", "helper-lower-teeth", "helper-tongue")


def _conv(x, y, z):
    # OBJ de MakeHuman (decímetros, Y arriba) -> Blender (metros, Z arriba)
    return (x * 0.1, -z * 0.1, y * 0.1)


class Base:
    """Malla HM08 en memoria (todas las posiciones, incluidos los cubos de articulación)."""

    def __init__(self):
        self.v = []
        self.vt = []
        self.faces = []  # (grupo, [(vi, ti)...])
        group = None
        with open(os.path.join(DATA, "3dobjs/base.obj")) as fh:
            for line in fh:
                if line.startswith("v "):
                    _, x, y, z = line.split()[:4]
                    self.v.append([float(x), float(y), float(z)])
                elif line.startswith("vt "):
                    _, u, w = line.split()[:3]
                    self.vt.append((float(u), float(w)))
                elif line.startswith("g "):
                    group = line.split()[1]
                elif line.startswith("f "):
                    idx = []
                    for p in line.split()[1:]:
                        a = p.split("/")
                        idx.append((int(a[0]) - 1, int(a[1]) - 1 if len(a) > 1 and a[1] else -1))
                    self.faces.append((group, idx))
        self.groups = json.load(open(os.path.join(DATA, "mesh_metadata/basemesh_vertex_groups.json")))
        self.delta = [[0.0, 0.0, 0.0] for _ in self.v]

    # --- targets ---
    def target(self, rel, w):
        if abs(w) < 1e-4:
            return
        path = os.path.join(DATA, "targets", rel if rel.endswith(".gz") else rel + ".target.gz")
        with gzip.open(path, "rt") as fh:
            for line in fh:
                p = line.split()
                if len(p) < 4 or line.startswith("#"):
                    continue
                i = int(p[0])
                d = self.delta[i]
                d[0] += float(p[1]) * w
                d[1] += float(p[2]) * w
                d[2] += float(p[3]) * w

    def macro(self, gender=1.0, age=0.56, muscle=0.5, weight=0.5, height=0.5, proportions=0.5, race=("caucasian", 1.0)):
        """Modificadores macro con el mismo reparto de pesos que MakeHuman 1.x."""
        g = {"female": 1 - gender, "male": gender}
        # edad: 0 bebé, 0,1875 niño, 0,5 joven (25 años), 1 anciano (90)
        if age < 0.1875:
            a = {"baby": 1 - age / 0.1875, "child": age / 0.1875}
        elif age < 0.5:
            a = {"child": 1 - (age - 0.1875) / 0.3125, "young": (age - 0.1875) / 0.3125}
        else:
            a = {"young": 1 - (age - 0.5) / 0.5, "old": (age - 0.5) / 0.5}
        mu = {"minmuscle": max(0, 1 - muscle * 2), "averagemuscle": 1 - abs(muscle - 0.5) * 2, "maxmuscle": max(0, muscle * 2 - 1)}
        we = {"minweight": max(0, 1 - weight * 2), "averageweight": 1 - abs(weight - 0.5) * 2, "maxweight": max(0, weight * 2 - 1)}
        for gk, gw in g.items():
            for ak, aw in a.items():
                if gw * aw < 1e-4:
                    continue
                self.target(f"macrodetails/{race[0]}-{gk}-{ak}", gw * aw * race[1])
                for mk, mw in mu.items():
                    for wk, ww in we.items():
                        w = gw * aw * mw * ww
                        if w < 1e-4:
                            continue
                        self.target(f"macrodetails/universal-{gk}-{ak}-{mk}-{wk}", w)
                        hk, hw = ("maxheight", height * 2 - 1) if height > 0.5 else ("minheight", 1 - height * 2)
                        if hw > 1e-4:
                            self.target(f"macrodetails/height/{gk}-{ak}-{mk}-{wk}-{hk}", w * hw)
                        pk, pw = ("idealproportions", proportions * 2 - 1) if proportions > 0.5 else ("uncommonproportions", 1 - proportions * 2)
                        if pw > 1e-4 and ak != "baby":
                            self.target(f"macrodetails/proportions/{gk}-{ak}-{mk}-{wk}-{pk}", w * pw)

    def pos(self, i):
        v, d = self.v[i], self.delta[i]
        return Vector(_conv(v[0] + d[0], v[1] + d[1], v[2] + d[2]))

    def group_mean(self, name):
        idx = self.groups[name]
        # el JSON guarda rangos [ini, fin] o listas sueltas
        flat = []
        for r in idx:
            if isinstance(r, list):
                flat.extend(range(r[0], r[1] + 1))
            else:
                flat.append(r)
        s = Vector()
        for i in flat:
            s += self.pos(i)
        return s / len(flat)

    # --- construcción en Blender ---
    def build(self, name="Figura", rig=True, keep=KEEP_GROUPS):
        faces = [(g, f) for g, f in self.faces if g in keep]
        used = sorted({vi for _, f in faces for vi, _ in f})
        remap = {vi: k for k, vi in enumerate(used)}
        me = bpy.data.meshes.new(name)
        me.from_pydata([self.pos(i) for i in used], [], [[remap[vi] for vi, _ in f] for _, f in faces])
        uv = me.uv_layers.new(name="UVMap")
        li = 0
        for _, f in faces:
            for _, ti in f:
                uv.data[li].uv = self.vt[ti] if ti >= 0 else (0, 0)
                li += 1
        # grupos de material por parte
        part = me.attributes.new("parte", "INT", "FACE")
        codes = {g: k for k, g in enumerate(keep)}
        for k, (g, _) in enumerate(faces):
            part.data[k].value = codes[g]
        for p in me.polygons:
            p.use_smooth = True
        obj = bpy.data.objects.new(name, me)
        bpy.context.scene.collection.objects.link(obj)
        self.used, self.remap = used, remap
        if not rig:
            return obj, None
        arm = self._armature(name + "_rig")
        wts = json.load(open(os.path.join(DATA, "rigs/standard/weights.default.json")))["weights"]
        for bone, lst in wts.items():
            vg = obj.vertex_groups.new(name=bone)
            for vi, w in lst:
                if vi in remap:
                    vg.add([remap[vi]], w, "REPLACE")
        mod = obj.modifiers.new("Armature", "ARMATURE")
        mod.object = arm
        obj.parent = arm
        return obj, arm

    def _bone_point(self, spec):
        s = spec["strategy"]
        if s == "CUBE":
            return self.group_mean(spec["cube_name"])
        if s == "VERTEX":
            return self.pos(spec["vertex_index"])
        if s == "MEAN":
            vs = [self.pos(i) for i in spec["vertex_indices"]]
            return sum(vs, Vector()) / len(vs)
        raise ValueError(s)

    def _armature(self, name):
        rig = json.load(open(os.path.join(DATA, "rigs/standard/rig.default.json")))
        ad = bpy.data.armatures.new(name)
        arm = bpy.data.objects.new(name, ad)
        bpy.context.scene.collection.objects.link(arm)
        bpy.context.view_layer.objects.active = arm
        bpy.ops.object.mode_set(mode="EDIT")
        eb = {}
        for bname, b in rig.items():
            e = ad.edit_bones.new(bname)
            e.head = self._bone_point(b["head"])
            e.tail = self._bone_point(b["tail"])
            if (e.tail - e.head).length < 1e-4:
                e.tail = e.head + Vector((0, 0, 0.01))
            e.roll = b.get("roll", 0.0)
            eb[bname] = e
        for bname, b in rig.items():
            if b.get("parent"):
                eb[bname].parent = eb[b["parent"]]
                eb[bname].use_connect = False
        bpy.ops.object.mode_set(mode="OBJECT")
        return arm


# --- posado por direcciones en el mundo ---
def aim(arm, bone, direction, twist=0.0):
    """Gira el hueso (desde su pose actual) para que apunte hacia `direction` (vector del mundo,
    sistema del armazón) y añade un giro axial opcional en grados. Respeta la jerarquía."""
    pb = arm.pose.bones[bone]
    bpy.context.view_layer.update()
    m = pb.matrix.copy()
    cur = (m.to_3x3() @ Vector((0, 1, 0))).normalized()
    d = Vector(direction).normalized()
    q = cur.rotation_difference(d)
    if twist:
        q = Quaternion(d, math.radians(twist)) @ q
    head = m.translation.copy()
    r = q.to_matrix().to_4x4() @ Matrix.Translation(-head)
    pb.matrix = Matrix.Translation(head) @ r @ m
    bpy.context.view_layer.update()


def rotate(arm, bone, axis, deg):
    """Rotación del hueso alrededor de un eje del mundo que pasa por su cabeza."""
    pb = arm.pose.bones[bone]
    bpy.context.view_layer.update()
    m = pb.matrix.copy()
    head = m.translation.copy()
    r = Matrix.Rotation(math.radians(deg), 4, Vector(axis).normalized())
    pb.matrix = Matrix.Translation(head) @ r @ Matrix.Translation(-head) @ m
    bpy.context.view_layer.update()


def bone_dir(arm, bone):
    bpy.context.view_layer.update()
    pb = arm.pose.bones[bone]
    return (pb.matrix.to_3x3() @ Vector((0, 1, 0))).normalized()


def head_of(arm, bone):
    bpy.context.view_layer.update()
    return arm.pose.bones[bone].head.copy()


def tail_of(arm, bone):
    bpy.context.view_layer.update()
    return arm.pose.bones[bone].tail.copy()


def bake_pose(obj, arm):
    """Aplica el armazón a la malla y elimina el esqueleto."""
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    ev = obj.evaluated_get(dg)
    me = bpy.data.meshes.new_from_object(ev)
    mw = obj.matrix_world.copy()
    old = obj.data
    obj.modifiers.clear()
    obj.parent = None
    obj.data = me
    obj.matrix_world = mw
    bpy.data.meshes.remove(old)
    obj.vertex_groups.clear()
    bpy.data.objects.remove(arm)
    return obj


def finger_curl(arm, side, amount=(0.3, 0.4, 0.4, 0.45, 0.5), thumb=0.2, axis=None):
    """Flexiona las falanges (grados por falange = 70·amount) alrededor del eje lateral de la mano."""
    s = "." + side
    hand = arm.pose.bones["wrist" + s] if "wrist" + s in arm.pose.bones else arm.pose.bones["hand" + s]
    for fi in range(2, 6):
        for ph in (1, 2, 3):
            b = f"finger{fi}-{ph}{s}"
            if b not in arm.pose.bones:
                continue
            pb = arm.pose.bones[b]
            bpy.context.view_layer.update()
            ax = axis if axis is not None else (pb.matrix.to_3x3() @ Vector((1, 0, 0)))
            rotate(arm, b, ax, 70 * amount[fi - 1] * (1 if side == "L" else 1))
    for ph in (2, 3):
        b = f"finger1-{ph}{s}"
        pb = arm.pose.bones[b]
        ax = pb.matrix.to_3x3() @ Vector((1, 0, 0))
        rotate(arm, b, ax, 60 * thumb)


def ik2(arm, upper, lower, target, pole, upper2=None, lower2=None):
    """IK analítica de dos segmentos: coloca el extremo de `lower` en `target` con el codo/rodilla
    hacia `pole` (punto del mundo). upper2/lower2: segundos tramos colineales (rig de MakeHuman)."""
    bpy.context.view_layer.update()
    pu = arm.pose.bones[upper]
    S = pu.head.copy()
    end = arm.pose.bones[lower2 or lower].tail.copy()
    Eb = arm.pose.bones[lower].head.copy()
    l1 = (Eb - S).length
    l2 = (end - Eb).length
    T = Vector(target)
    d = T - S
    dist = min(d.length, (l1 + l2) * 0.999)
    d.normalize()
    cosA = (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist)
    A = math.acos(max(-1, min(1, cosA)))
    pv = Vector(pole) - S
    pv = (pv - d * pv.dot(d)).normalized()
    E = S + d * math.cos(A) * l1 + pv * math.sin(A) * l1
    aim(arm, upper, E - S)
    if upper2:
        aim(arm, upper2, E - head_of(arm, upper2))
    aim(arm, lower, T - head_of(arm, lower))
    if lower2:
        aim(arm, lower2, T - head_of(arm, lower2))
    return E


def ajustar_rostro(b, src, dst, alfa=0.0, suav=1e-4):
    """Deforma la cabeza para que los puntos `src` (malla, vista frontal ortogonal) coincidan con `dst`
    (leídos en fotografía). Coordenadas: x, z en distancias interpupilares desde el punto medio de los ojos;
    alfa = elevación de la cámara en grados (negativa: foto tomada desde abajo)."""
    import numpy as np
    from scipy.interpolate import RBFInterpolator
    P = np.array(b.v) + np.array(b.delta); g = lambda n: np.array([p for r in b.groups[n] for p in (range(r[0], r[1] + 1) if isinstance(r, list) else [r])])
    l, r = P[g("joint-l-eye")].mean(0), P[g("joint-r-eye")].mean(0); em = (l + r) / 2; ed = np.linalg.norm(l - r); Q = (P - em) / ed
    a = math.radians(alfa); c, s = math.cos(a), math.sin(a); V = np.stack([Q[:, 0], Q[:, 1] * c - Q[:, 2] * s, Q[:, 1] * s + Q[:, 2] * c], 1)
    S = np.array([q for p in src for q in ({(p[0], p[1]), (-p[0], p[1])})]); D = np.array([q for p, d in zip(src, dst) for q in ([(d[0], d[1])] if p[0] == 0 else [])]) if False else None
    S, D = [], []
    for p, d in zip(src, dst):
        for sg in ((1,) if p[0] == 0 else (1, -1)): S.append((sg * p[0], p[1])); D.append((sg * d[0] - sg * p[0], d[1] - p[1]))
    for x in (-3, -1.5, 0, 1.5, 3):
        for z in (-3.4, 3.4): S.append((x, z)); D.append((0, 0))
    f = RBFInterpolator(np.array(S), np.array(D), kernel="thin_plate_spline", smoothing=suav); w = np.clip((Q[:, 1] + 3.0) / 1.0, 0, 1); w = w * w * (3 - 2 * w); m = (w > 0) & (np.abs(Q[:, 0]) < 3) & (Q[:, 1] < 4)
    U = V.copy(); U[m, :2] += f(V[m, :2]) * w[m, None]
    for n in ("helper-l-eye", "helper-r-eye"): i = g(n); U[i, :2] = V[i, :2] + (f(V[i, :2].mean(0)[None]))
    Q2 = np.stack([U[:, 0], U[:, 1] * c + U[:, 2] * s, -U[:, 1] * s + U[:, 2] * c], 1); Q2 = np.where(m[:, None], Q2, Q)
    b.delta = (em + Q2 * ed - np.array(b.v)).tolist(); return b
