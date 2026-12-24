# Montaje en Blender: materiales PBR compatibles con glTF, mallas con pesos, esqueleto y acciones.
import os
import bpy, numpy as np
from normaliza import FACT
from mathutils import Matrix, Vector
TEX = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "texturas")
lin = lambda c: tuple(((v / 255 + .055) / 1.055) ** 2.4 if v > 10 else v / 255 / 12.92 for v in c)
# material: (color o textura, normal, orm, rugosidad, metal, extras). Las texturas llevan sufijo de LOD cuando existe.
TERC = dict(sheen=.85, tinte=(255, 14, 26), srug=.36, spec=.12)
MATS = {
    "tunica": dict(col="tunica_col", nrm="tunica_nrm", orm="tunica_orm.jpg", sheen=.03, tinte=(120, 125, 150), srug=.5, spec=.2, doble=True),
    "capuz_capirote_rojo": dict(col="capuz_capirote_rojo_col", alfa=True, nrm="capuz_capirote_nrm", orm="capuz_capirote_rojo_orm.jpg", doble=True, **TERC),
    "capuz_caido_rojo": dict(col="capuz_caido_rojo_col", alfa=True, nrm="capuz_caido_nrm", orm="capuz_caido_rojo_orm.jpg", doble=True, **TERC),
    "capuz_caido_largo_rojo": dict(col="capuz_caido_largo_rojo_col", alfa=True, nrm="capuz_caido_largo_nrm", orm="capuz_caido_largo_rojo_orm.jpg", doble=True, **TERC),
    "capuz_caido_negro": dict(col="capuz_caido_negro_col", alfa=True, nrm="capuz_caido_nrm", orm="capuz_caido_negro_orm.jpg", doble=True, sheen=.10, tinte=(120, 125, 150), srug=.5),
    "capa": dict(col="capa_col", nrm="capa_nrm", orm="capa_orm.jpg", doble=True, **TERC),
    "escudo_dorado": dict(col="escudo_dorado_col", alfa=True, nrm="escudo_dorado_nrm", orm="escudo_dorado_orm"),
    "medalla": dict(col="medalla_col", alfa=True, nrm="medalla_nrm", orm="medalla_orm"),
    "cingulo": dict(col="cordon_col.jpg", mul=(136, 14, 28), nrm="cordon_nrm.jpg", rug=.66, sheen=.15, tinte=(255, 40, 60), srug=.4),
    "cordon_negro": dict(col="cordon_col.jpg", mul=(24, 23, 27), nrm="cordon_nrm.jpg", rug=.34), "cordon_rojo": dict(col="cordon_col.jpg", mul=(165, 48, 62), nrm="cordon_nrm.jpg", rug=.5),
    "vivo": dict(mul=(165, 30, 28), rug=.42), "boton": dict(mul=(150, 24, 26), rug=.32), "guante": dict(mul=(17, 16.5, 18), rug=.82), "piel": dict(mul=(196, 146, 122), rug=.52),
    "piel_sombra": dict(mul=(112, 76, 60), rug=.6),
    "zapato": dict(mul=(12, 11.5, 12), rug=.28), "pantalon": dict(mul=(15, 15, 17), rug=.88), "ojo": dict(col="ojo_col.jpg", rug=.12),
    "cera": dict(mul=(158, 14, 18), rug=.34, sss=.25), "mecha": dict(mul=(20, 16, 14), rug=.95), "llama": dict(mul=(255, 170, 70), rug=1., emi=9.),
}
HERO = False                                # True: escudos a resolución maestra en el LOD0 (renders)
SUF = {0: "", 1: "1", 2: "2"}


def imagen(n, datos=False):
    p = os.path.abspath(os.path.join(TEX, n)); i = bpy.data.images.get(n) or bpy.data.images.load(p); i.name = n
    if datos: i.colorspace_settings.name = "Non-Color"
    return i


def fichero(b, lod, ext_=(".jpg", ".png")):
    if "." in b: return b
    if b.startswith(("escudo", "medalla")): return f"{b}{lod if HERO is False or lod else ''}.png"
    if lod == 0:
        for e in ext_:
            if b + e in FACT: return b + "0" + e
    for s in (SUF[lod], ""):
        for e in ext_:
            if os.path.exists(os.path.join(TEX, b + s + e)): return b + s + e
    raise FileNotFoundError(b)


def material(n, lod=0):
    nom = f"MM_{n}" + (f"_LOD{lod}" if lod else ""); m = bpy.data.materials.get(nom)
    if m: return m
    d = MATS[n]; m = bpy.data.materials.new(nom); m.use_nodes = True; t = m.node_tree; b = t.nodes["Principled BSDF"]; L = t.links; b.inputs["Roughness"].default_value = d.get("rug", .7); b.inputs["Specular IOR Level"].default_value = d.get("spec", .5); m.use_backface_culling = not d.get("doble", False)
    def img(f, datos): q = t.nodes.new("ShaderNodeTexImage"); q.image = imagen(f, datos); return q
    if "col" in d:
        q = img(fichero(d["col"], lod), False); s = q.outputs["Color"]
        mul = d.get("mul") or (next((FACT[d["col"] + e] for e in (".jpg", ".png") if d["col"] + e in FACT), None) if lod == 0 else None)
        if mul: x = t.nodes.new("ShaderNodeMix"); x.data_type = "RGBA"; x.blend_type = "MULTIPLY"; x.inputs[0].default_value = 1; L.new(s, x.inputs[6]); x.inputs[7].default_value = (*lin(mul), 1); s = x.outputs[2]
        L.new(s, b.inputs["Base Color"])
        if d.get("alfa") and q.image.filepath.endswith("png"): r = t.nodes.new("ShaderNodeMath"); r.operation = "ROUND"; L.new(q.outputs["Alpha"], r.inputs[0]); L.new(r.outputs[0], b.inputs["Alpha"])
    else: b.inputs["Base Color"].default_value = (*lin(d["mul"]), 1)
    if "nrm" in d: q = img(fichero(d["nrm"], lod), True); k = t.nodes.new("ShaderNodeNormalMap"); k.inputs["Strength"].default_value = 1; L.new(q.outputs["Color"], k.inputs["Color"]); L.new(k.outputs[0], b.inputs["Normal"])
    if "orm" in d: q = img(fichero(d["orm"], lod), True); s = t.nodes.new("ShaderNodeSeparateColor"); L.new(q.outputs["Color"], s.inputs[0]); L.new(s.outputs[1], b.inputs["Roughness"]); L.new(s.outputs[2], b.inputs["Metallic"])
    if d.get("sheen"): b.inputs["Sheen Weight"].default_value = d["sheen"]; b.inputs["Sheen Roughness"].default_value = d["srug"]; b.inputs["Sheen Tint"].default_value = (*lin(d["tinte"]), 1)
    if d.get("emi"): b.inputs["Emission Color"].default_value = (*lin((255, 176, 84)), 1); b.inputs["Emission Strength"].default_value = d["emi"]
    if d.get("sss") and lod == 0: b.inputs["Subsurface Weight"].default_value = d["sss"]; b.inputs["Subsurface Radius"].default_value = (.02, .003, .002); b.inputs["Subsurface Scale"].default_value = 1.
    return m


def malla(n, d, lod=0, V=None):
    me = bpy.data.meshes.new(n); V = d["V"] if V is None else V; me.from_pydata([tuple(p) for p in V], [], [tuple(f) for f in d["F"]]); me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); u = me.uv_layers.new(name="UVMap"); u.data.foreach_set("uv", np.array([(a, 1 - b) for f in d["U"] for a, b in f], np.float32).ravel()); me.materials.append(material(d["mat"], lod)); me.update(); return me


def objeto(n, d, lod=0, col=None, V=None): o = bpy.data.objects.new(n, malla(n, d, lod, V)); (col or bpy.context.scene.collection).objects.link(o); return o


def armazon(B, nombre, col=None):
    a = bpy.data.armatures.new(nombre); o = bpy.data.objects.new(nombre, a); (col or bpy.context.scene.collection).objects.link(o); bpy.context.view_layer.objects.active = o; bpy.ops.object.mode_set(mode="EDIT"); E = {}
    for n, (h, t, p) in B.items():
        e = a.edit_bones.new(n); e.head = h; e.tail = t if np.linalg.norm(t - h) > 1e-3 else h + [0, 0, .02]; E[n] = e
        if p: e.parent = E[p]
    bpy.ops.object.mode_set(mode="OBJECT"); a.display_type = "STICK"; return o


def viste(o, d, P, arm, minimo=.01):
    W = d["W"].copy(); q = np.sort(W, 1)[:, -4:-3]; W[W < np.maximum(q, minimo)] = 0; W /= W.sum(1, keepdims=True)
    for k in np.where(W.max(0) > 0)[0]:
        g = o.vertex_groups.new(name=P.n[k]); w = W[:, k]
        for i in np.where(w > 0)[0]: g.add([int(i)], float(w[i]), "REPLACE")
    m = o.modifiers.new("Esqueleto", "ARMATURE"); m.object = arm; o.parent = arm


def accion(arm, nombre, Q, bucle=True, solo=None):
    """Graba los giros globales de cada fotograma como giro local de cada hueso."""
    ac = bpy.data.actions.new(nombre); ac.use_fake_user = True; arm.animation_data_create(); arm.animation_data.action = ac; Re = {b.name: np.array(b.matrix_local.to_3x3()) for b in arm.data.bones}; F = Q + ([Q[0]] if bucle else []); ant = {}
    for b in arm.pose.bones: b.rotation_mode = "QUATERNION"
    data = {n: [] for n in Re}
    for q in F:
        for n in Re:
            p = q.B[n][2]; L = (q.R[p].T if p else np.eye(3)) @ q.R[n]; m = Matrix((Re[n].T @ L @ Re[n]).tolist()).to_quaternion(); m = -m if n in ant and ant[n].dot(m) < 0 else m; ant[n] = m; data[n].append(m)
    from bpy_extras import anim_utils
    try: cb = anim_utils.action_ensure_channelbag_for_slot(ac, ac.slots.new("OBJECT", arm.name)); arm.animation_data.action_slot = ac.slots[0]; nueva = lambda p, i, g: cb.fcurves.new(p, index=i)
    except Exception: nueva = lambda p, i, g: ac.fcurves.new(p, index=i, action_group=g)
    def curva(p, i, g, v): c = nueva(p, i, g); c.keyframe_points.add(len(v)); c.keyframe_points.foreach_set("co", np.c_[np.arange(len(v)) + 1., v].ravel()); c.keyframe_points.foreach_set("interpolation", [1] * len(v)); c.update()
    for n, qs in data.items():
        A = np.array(qs)
        if np.abs(A - [1, 0, 0, 0]).max() < 1e-5: continue
        [curva(f'pose.bones["{n}"].rotation_quaternion', i, n, A[:, i]) for i in range(4)]
    for n in ("pelvis", "objeto"):
        T = np.array([Re[n].T @ np.asarray(q.t.get(n, np.zeros(3)), float) for q in F])
        if np.abs(T).max() > 1e-6: [curva(f'pose.bones["{n}"].location', i, n, T[:, i]) for i in range(3)]
    return ac
