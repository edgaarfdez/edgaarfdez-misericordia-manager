# Utilidades comunes de los scripts de Blender del módulo: escena, materiales PBR, texturas
# procedurales generadas en Python (sin fotografías de terceros), render de control y exportación.
import math
import os

import bpy
import numpy as np
from mathutils import Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
MOD = os.path.dirname(HERE)
OUT = os.path.join(MOD, "dist", "modelos")
TEX = os.path.join(MOD, "blender", "_tex")


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    try:
        import addon_utils
        addon_utils.enable("cycles", default_set=True)
    except Exception as e:  # noqa
        print("cycles:", e)
    sc = bpy.context.scene
    sc.unit_settings.system = "METRIC"
    return sc


def link(obj, coll=None):
    (coll or bpy.context.scene.collection).objects.link(obj)
    return obj


def collection(name, parent=None):
    c = bpy.data.collections.get(name) or bpy.data.collections.new(name)
    if c.name not in (parent or bpy.context.scene.collection).children:
        (parent or bpy.context.scene.collection).children.link(c)
    return c


def move_to(obj, coll):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    coll.objects.link(obj)


def mesh_obj(name, verts, faces, coll=None, smooth=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], [tuple(f) for f in faces])
    me.validate()
    for p in me.polygons:
        p.use_smooth = smooth
    obj = bpy.data.objects.new(name, me)
    link(obj, coll)
    return obj


def apply_mods(obj):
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


def apply_transform(obj):
    me = obj.data
    me.transform(obj.matrix_world)
    obj.matrix_world = Matrix()


# ---------- materiales (Principled BSDF: se exportan a glTF como PBR) ----------
def mat(name, color=(0.8, 0.8, 0.8), rough=0.5, metal=0.0, vcol=False, tex=None, normal=None, rough_tex=None, sheen=0.0, spec=0.5, alpha=1.0, emission=None):
    m = bpy.data.materials.get(name)
    if m:
        return m
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if "Sheen Weight" in b.inputs:
        b.inputs["Sheen Weight"].default_value = sheen
        if "Sheen Tint" in b.inputs and sheen:
            b.inputs["Sheen Tint"].default_value = (*[min(1, c * 1.3 + 0.04) for c in color], 1)
    if "Specular IOR Level" in b.inputs:
        b.inputs["Specular IOR Level"].default_value = spec
    if alpha < 1:
        b.inputs["Alpha"].default_value = alpha
        m.blend_method = "BLEND" if hasattr(m, "blend_method") else None
    if emission:
        b.inputs["Emission Color"].default_value = (*emission[0], 1)
        b.inputs["Emission Strength"].default_value = emission[1]
    src = None
    if tex:
        n = nt.nodes.new("ShaderNodeTexImage")
        n.image = tex if isinstance(tex, bpy.types.Image) else load_img(tex)
        src = n
    if vcol:
        a = nt.nodes.new("ShaderNodeVertexColor")
        a.layer_name = "Col"
        if src:
            mix = nt.nodes.new("ShaderNodeMix")
            mix.data_type = "RGBA"
            mix.blend_type = "MULTIPLY"
            mix.inputs[0].default_value = 1.0
            nt.links.new(src.outputs["Color"], mix.inputs[6])
            nt.links.new(a.outputs["Color"], mix.inputs[7])
            nt.links.new(mix.outputs[2], b.inputs["Base Color"])
        else:
            nt.links.new(a.outputs["Color"], b.inputs["Base Color"])
    elif src:
        nt.links.new(src.outputs["Color"], b.inputs["Base Color"])
    if rough_tex:
        n = nt.nodes.new("ShaderNodeTexImage")
        n.image = rough_tex if isinstance(rough_tex, bpy.types.Image) else load_img(rough_tex)
        n.image.colorspace_settings.name = "Non-Color"
        sep = nt.nodes.new("ShaderNodeSeparateColor")
        nt.links.new(n.outputs["Color"], sep.inputs[0])
        nt.links.new(sep.outputs[1], b.inputs["Roughness"])
    if normal:
        n = nt.nodes.new("ShaderNodeTexImage")
        n.image = normal if isinstance(normal, bpy.types.Image) else load_img(normal)
        n.image.colorspace_settings.name = "Non-Color"
        nm = nt.nodes.new("ShaderNodeNormalMap")
        nm.inputs["Strength"].default_value = 1.0
        nt.links.new(n.outputs["Color"], nm.inputs["Color"])
        nt.links.new(nm.outputs["Normal"], b.inputs["Normal"])
    return m


def load_img(path):
    im = bpy.data.images.load(path, check_existing=True)
    return im


def save_png(arr, name):
    """Guarda un array float [0,1] (H,W,3|4) como PNG en blender/_tex y lo devuelve como imagen."""
    from PIL import Image
    os.makedirs(TEX, exist_ok=True)
    p = os.path.join(TEX, name + ".png")
    a = np.clip(arr * 255 + 0.5, 0, 255).astype(np.uint8)
    Image.fromarray(a).save(p)
    im = bpy.data.images.load(p, check_existing=False)
    im.name = name
    return im


def noise2(h, w, scale=8, octaves=5, seed=0):
    """Ruido fractal tileable (suma de ondas de valor bilineal) en [0,1]."""
    rng = np.random.default_rng(seed)
    out = np.zeros((h, w), np.float32)
    amp, tot = 1.0, 0.0
    for o in range(octaves):
        s = int(scale * 2 ** o)
        g = rng.random((s, s)).astype(np.float32)
        ys = np.linspace(0, s, h, endpoint=False)
        xs = np.linspace(0, s, w, endpoint=False)
        y0 = np.floor(ys).astype(int); x0 = np.floor(xs).astype(int)
        fy = (ys - y0)[:, None]; fx = (xs - x0)[None, :]
        fy = fy * fy * (3 - 2 * fy); fx = fx * fx * (3 - 2 * fx)
        a = g[y0 % s][:, x0 % s]; b = g[y0 % s][:, (x0 + 1) % s]
        c = g[(y0 + 1) % s][:, x0 % s]; d = g[(y0 + 1) % s][:, (x0 + 1) % s]
        out += amp * ((a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy)
        tot += amp
        amp *= 0.5
    return out / tot


def marble(h, w, base, vein, seed=1, freq=3.0, sharp=8.0, scale=4):
    n = noise2(h, w, scale=scale, octaves=6, seed=seed)
    x = np.linspace(0, 1, w)[None, :]
    y = np.linspace(0, 1, h)[:, None]
    t = np.sin((x * 0.6 + y * 1.3 + n * 2.2) * freq * math.pi)
    v = np.clip(1 - np.abs(t) * sharp, 0, 1) ** 2
    n2 = noise2(h, w, scale=scale * 4, octaves=4, seed=seed + 7)
    v = np.maximum(v, np.clip(1 - np.abs(np.sin((x * 1.7 - y * 0.4 + n2 * 3) * freq * 2.1 * math.pi)) * sharp * 1.6, 0, 1) ** 3 * 0.6)
    col = np.array(base)[None, None, :] * (0.85 + 0.3 * n[..., None]) * (1 - v[..., None]) + np.array(vein)[None, None, :] * v[..., None]
    return np.clip(col, 0, 1), v


# ---------- vertex colors ----------
def vcol_layer(obj, name="Col"):
    me = obj.data
    a = me.color_attributes.get(name) or me.color_attributes.new(name, "FLOAT_COLOR", "POINT")
    return a


def paint_points(obj, fn, name="Col"):
    """fn(co: Vector, normal: Vector, index) -> (r,g,b)."""
    a = vcol_layer(obj, name)
    me = obj.data
    for v in me.vertices:
        c = fn(v.co, v.normal, v.index)
        a.data[v.index].color = (*c, 1.0)
    return a


# ---------- render de control (Cycles CPU) ----------
def setup_render(w=900, h=1200, samples=48, engine="CYCLES"):
    sc = bpy.context.scene
    sc.render.engine = engine
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = "JPEG"
    sc.render.image_settings.quality = 90
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "AgX - Base Contrast" if "AgX - Base Contrast" in [i.name for i in sc.view_settings.bl_rna.properties["look"].enum_items] else "None"
    if engine == "CYCLES":
        sc.cycles.device = "CPU"
        sc.cycles.samples = samples
        sc.cycles.use_denoising = True
        sc.cycles.max_bounces = 6
        try:
            sc.cycles.denoiser = "OPENIMAGEDENOISE"
        except Exception:
            pass
    if sc.world is None:
        sc.world = bpy.data.worlds.new("World")
    sc.world.use_nodes = True
    bg = sc.world.node_tree.nodes.get("Background")
    bg.inputs[0].default_value = (0.012, 0.010, 0.010, 1)
    bg.inputs[1].default_value = 1.0


def camera(name, loc, target, lens=50, coll=None):
    cd = bpy.data.cameras.new(name)
    cd.lens = lens
    cd.clip_start = 0.02
    cam = bpy.data.objects.new(name, cd)
    link(cam, coll)
    cam.location = loc
    d = Vector(target) - Vector(loc)
    cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    return cam


def light(name, kind, loc, energy, color=(1, 0.92, 0.8), size=0.5, target=None, coll=None, spot=None):
    ld = bpy.data.lights.new(name, kind)
    ld.energy = energy
    ld.color = color
    if hasattr(ld, "shadow_soft_size"):
        ld.shadow_soft_size = size
    if kind == "AREA":
        ld.size = size
    if kind == "SPOT" and spot:
        ld.spot_size = math.radians(spot)
        ld.spot_blend = 0.6
    o = bpy.data.objects.new(name, ld)
    link(o, coll)
    o.location = loc
    if target is not None:
        d = Vector(target) - Vector(loc)
        o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    return o


def render(cam, path):
    sc = bpy.context.scene
    sc.camera = cam
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    return path


# ---------- exportación ----------
def export_glb(path, objects=None, draco=False, images="AUTO"):
    bpy.ops.object.select_all(action="DESELECT")
    if objects:
        for o in objects:
            o.select_set(True)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    kw = dict(filepath=path, export_format="GLB", use_selection=bool(objects), export_apply=True,
              export_yup=True, export_image_format=images, export_vertex_color="ACTIVE" if True else "MATERIAL",
              export_extras=True, export_cameras=False, export_lights=False)
    try:
        bpy.ops.export_scene.gltf(**kw)
    except TypeError:
        kw.pop("export_vertex_color", None)
        bpy.ops.export_scene.gltf(**kw)
    return path


def tri_count(objs):
    t = 0
    dg = bpy.context.evaluated_depsgraph_get()
    for o in objs:
        if o.type != "MESH":
            continue
        me = o.evaluated_get(dg).to_mesh()
        me.calc_loop_triangles()
        t += len(me.loop_triangles)
        o.evaluated_get(dg).to_mesh_clear()
    return t


def decimated_copies(objs, target_tris, suffix="_opt", min_ratio=0.02, keep=()):
    """Copias decimadas (colapso de aristas) con un presupuesto total de triángulos."""
    total = tri_count(objs)
    ratio = min(1.0, target_tris / max(1, total))
    out = []
    for o in objs:
        if o.type != "MESH":
            continue
        c = o.copy()
        c.data = o.data.copy()
        c.name = o.name + suffix
        for col in o.users_collection:
            col.objects.link(c)
        r = 1.0 if o.name in keep else max(min_ratio, ratio)
        if r < 0.999:
            m = c.modifiers.new("Dec", "DECIMATE")
            m.ratio = r
            m.use_collapse_triangulate = True
            apply_mods(c)
        out.append(c)
    return out


def export_set(objs, path, root_name, extras=None):
    """Exporta un conjunto de objetos bajo un nodo raíz con nombre (para el visor y el juego)."""
    clash = bpy.data.objects.get(root_name)
    if clash is not None:
        clash.name = root_name + "_construccion"
    root = bpy.data.objects.new(root_name, None)
    bpy.context.scene.collection.objects.link(root)
    if extras:
        for k, v in extras.items():
            root[k] = v
    old = {}
    for o in objs:
        old[o.name] = o.parent
        mw = o.matrix_world.copy()
        o.parent = root
        o.matrix_world = mw
    export_glb(path, [root] + list(objs))
    for o in objs:
        mw = o.matrix_world.copy()
        o.parent = old[o.name]
        o.matrix_world = mw
    bpy.data.objects.remove(root)
    if clash is not None:
        clash.name = root_name
    return os.path.getsize(path)


def box_uv(obj, size=1.0):
    """UV por proyección triplanar (caja) en metros/size: imprescindible para exportar texturas."""
    me = obj.data
    uv = me.uv_layers.get("UVMap") or me.uv_layers.new(name="UVMap")
    for p in me.polygons:
        n = p.normal
        ax = max(range(3), key=lambda i: abs(n[i]))
        for li in p.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co
            if ax == 0:
                u, v = co.y, co.z
            elif ax == 1:
                u, v = co.x, co.z
            else:
                u, v = co.x, co.y
            uv.data[li].uv = (u / size, v / size)
