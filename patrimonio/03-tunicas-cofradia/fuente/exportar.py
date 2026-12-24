# Exporta BLEND maestro, GLB por talla y LOD, y animaciones. Uso: python exportar.py [tallas…]
import sys, os, json, struct, hashlib, io
import bpy, numpy as np
from PIL import Image
from pose import *; import blend, patron as pt
from cuerpo import TALLAS
AQUI = os.path.dirname(os.path.abspath(__file__)); MOD = os.path.join(AQUI, "..", "modelos"); JUE = os.path.join(MOD, "texturas-juego"); os.makedirs(JUE, exist_ok=True)

SUELTOS = {"penitente": ("penitente_medalla", "parado_hachon_izq"), "portador": ("portador", "parado"), "cruz-de-guia": ("cruz_guia", "parado"), "capuz-negro": ("capuz_negro", "parado")}      # variante y pose en la que se abre


def lee(p): b = open(p, "rb").read(); n = struct.unpack("<I", b[12:16])[0]; return json.loads(b[20:20 + n]), b[28 + n:]
def escribe(p, j, bi):
    bi += b"\0" * (-len(bi) % 4); j["buffers"] = [{"byteLength": len(bi)}] if bi else []; t = json.dumps(j, separators=(",", ":"), ensure_ascii=False).encode(); t += b" " * (-len(t) % 4)
    open(p, "wb").write(struct.pack("<III", 0x46546C67, 2, 12 + 8 + len(t) + (8 + len(bi) if bi else 0)) + struct.pack("<II", len(t), 0x4E4F534A) + t + (struct.pack("<II", len(bi), 0x004E4942) + bi if bi else b""))


def retoca(p, fuera=True):
    """Añade la oclusión (canal R del ORM), corte alfa y, si `fuera`, saca las imágenes a una carpeta compartida."""
    j, bi = lee(p)
    for m in j.get("materials", []):
        q = m.get("pbrMetallicRoughness", {}); n = m["name"].split("_LOD")[0][3:]
        if "metallicRoughnessTexture" in q and "orm" in blend.MATS.get(n, {}): m["occlusionTexture"] = dict(q["metallicRoughnessTexture"], strength=.9)
        sh = m.get("extensions", {}).get("KHR_materials_sheen")
        if sh and blend.MATS.get(n, {}).get("sheen", 1) < .5: sh["sheenColorFactor"] = [round(v * .12, 5) for v in sh["sheenColorFactor"]]      # el exportador ignora el peso y el negro salía azulado
        if blend.MATS.get(n, {}).get("alfa"):
            opaco = n.startswith("capuz") and "_LOD" in m["name"]; m["alphaMode"] = "OPAQUE" if opaco else "MASK"; m.pop("alphaCutoff", None); 
            if not opaco: m["alphaCutoff"] = .5
    if fuera and "images" in j:
        vis = {im["bufferView"] for im in j["images"] if "bufferView" in im}
        for im in j["images"]:
            v = j["bufferViews"][im.pop("bufferView")]; d = bi[v.get("byteOffset", 0):v.get("byteOffset", 0) + v["byteLength"]]; e = {"image/webp": "webp", "image/png": "png", "image/jpeg": "jpg"}[im.pop("mimeType")]; n = f"{os.path.splitext(im.get('name', 'img'))[0]}-{hashlib.sha1(d).hexdigest()[:6]}.{e}"; open(os.path.join(JUE, n), "wb").write(d); im["uri"] = "texturas-juego/" + n
        mapa, nv, nb = {}, [], b""
        for i, v in enumerate(j["bufferViews"]):
            if i in vis: continue
            d = bi[v.get("byteOffset", 0):v.get("byteOffset", 0) + v["byteLength"]]; nb += b"\0" * (-len(nb) % 4); mapa[i] = len(nv); nv.append(dict(v, byteOffset=len(nb))); nb += d
        for a in j["accessors"]:
            if "bufferView" in a: a["bufferView"] = mapa[a["bufferView"]]
        j["bufferViews"] = nv; bi = nb
    escribe(p, j, bi)


def exporta(p, objs, anim=False, **k):
    bpy.ops.object.select_all(action="DESELECT"); [o.select_set(True) for o in objs]
    bpy.ops.export_scene.gltf(filepath=p, export_format="GLB", use_selection=True, export_yup=True, export_apply=False, export_animations=anim, export_animation_mode="ACTIONS", export_force_sampling=False, export_optimize_animation_size=False, export_image_quality=88, export_tangents=False, export_skins=True, export_influence_nb=4, export_def_bones=False, export_morph=False, export_extras=True, **{"export_image_format": "WEBP", **k})


def escena_talla(talla, lods=(0, 1, 2), clips=True, ref=None):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.fps = FPS; R = {}
    for l in lods:
        col = bpy.data.collections.new(f"LOD{l}"); sc.collection.children.link(col); c, B, P, D = monta(talla, l, ref)
        if l == lods[0]: arm = blend.armazon(B, f"Esqueleto_{talla}")
        R[l] = []
        for n, d in D.items(): o = blend.objeto(n if l == 0 else f"{n}_LOD{l}", d, l, col); blend.viste(o, d, P, arm); o["modulo"] = n; o["lod"] = l; R[l].append(o)
        if l == lods[0] and clips:
            for k in CLIPS: a = blend.accion(arm, k, anima(c, B, P, D, k))
            arm.animation_data.action = bpy.data.actions["parado"]
    return c, arm, R


if __name__ == "__main__":
    ref = cuerpo("hombre"); tab = json.load(open(f"{MOD}/resumen.json")) if os.path.exists(f"{MOD}/resumen.json") else {}
    for t in (sys.argv[1:] or TALLAS):
        c, arm, R = escena_talla(t, ref=ref); tab[t] = dict(estatura_m=c["alt"], LOD={})
        for l, objs in R.items():
            p = f"{MOD}/tunicas-{t}-LOD{l}.glb"; exporta(p, [arm] + objs); retoca(p); tr = {o["modulo"]: sum(len(q.vertices) - 2 for q in o.data.polygons) for o in objs}; tab[t]["LOD"][l] = dict(KB=os.path.getsize(p) // 1024, triangulos=tr, variantes={v: sum(tr.get(n, 0) for n in L) for v, L in VARIANTES.items()})
        exporta(f"{MOD}/animaciones-{t}.glb", [arm], True); retoca(f"{MOD}/animaciones-{t}.glb"); tab[t]["animaciones_KB"] = os.path.getsize(f"{MOD}/animaciones-{t}.glb") // 1024
        if t == "hombre":                                          # versión autónoma con texturas y animaciones dentro, y maestro editable
            for v, (L, pose) in SUELTOS.items(): arm.animation_data.action = bpy.data.actions[pose]; bpy.context.scene.frame_set(1); p = f"{MOD}/suelto-{v}.glb"; exporta(p, [arm] + [o for o in R[0] if o["modulo"] in VARIANTES[L]], True, export_image_format="AUTO", export_rest_position_armature=False); retoca(p, False)      # una sola variante por archivo, sin WebP: cualquier visor lo abre
            m = bpy.data.collections.new("MAESTRO_simulacion"); bpy.context.scene.collection.children.link(m); pr = prendas(c, ref)
            for n, (p_, x) in pr.items():
                F = p_["F"]; u = uv_tunica(p_)(F) if n == "tunica" else uv_rejilla(F, (lambda i: ((i % (pt.NC + 1)) / pt.NC, i // (pt.NC + 1) / pt.MC)) if n == "capa" else (lambda i: (((i % pt.N + pt.N // 2) % pt.N) / pt.N, i // pt.N / pt.FC)), None if n == "capa" else 1.); V, F, _, _ = usados(x, F, np.zeros((len(x), 1))); blend.objeto("MAESTRO_" + n, dict(V=V, F=F, U=u, mat=n if n in ("tunica", "capa") else f"capuz_{n}_rojo"), 0, m)
            arm.animation_data.action = bpy.data.actions["parado"]; bpy.context.scene.frame_set(1)
            vl = bpy.context.view_layer.layer_collection.children
            for n in ("LOD1", "LOD2", "MAESTRO_simulacion"): vl[n].hide_viewport = True; bpy.data.collections[n].hide_render = True
            ver = VARIANTES["penitente_medalla"]
            for o in R[0]: o.hide_viewport = o.hide_render = o["modulo"] not in ver
            bpy.context.scene["variantes"] = json.dumps(VARIANTES); b = f"{MOD}/tunicas-cofradia-maestro.blend"; bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(b), compress=True); bpy.ops.file.make_paths_relative(); bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(b), compress=True)
        json.dump(tab, open(f"{MOD}/resumen.json", "w"), indent=1, ensure_ascii=False); print(t, {l: v["KB"] for l, v in tab[t]["LOD"].items()}, tab[t]["animaciones_KB"], flush=True)
    json.dump({"variantes": VARIANTES, "nota": "Activar solo los módulos de la lista. En LOD1 y LOD2 los nombres acaban en _LOD1/_LOD2 y los módulos que falten están pintados en la textura.", "clips": list(CLIPS)}, open(f"{MOD}/variantes.json", "w"), indent=1, ensure_ascii=False)
