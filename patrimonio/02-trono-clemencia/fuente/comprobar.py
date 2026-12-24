"""Control geométrico del maestro: normales, caras duplicadas o degeneradas, UV, escala e intersecciones con la Clemencia."""
import bpy, sys, numpy as np, json, os
import construir as K
M, C, LU = K.construye(int(sys.argv[1]) if len(sys.argv) > 1 else 0); R = {}
inv = deg = dup = uvm = 0; tot = 0; vistos = set(); det = {}
for o in bpy.data.objects:
    if o.type != "MESH" or o.data.name in vistos: continue
    me = o.data; vistos.add(me.name); n = len(me.polygons); tot += n; fn = np.empty(n * 3); me.polygons.foreach_get("normal", fn); fn = fn.reshape(-1, 3); ar = np.empty(n); me.polygons.foreach_get("area", ar); deg += int((ar < 1e-12).sum()); ce = np.empty(n * 3); me.polygons.foreach_get("center", ce); q = np.round(np.hstack([ce.reshape(-1, 3), ar[:, None] * 1e3]), 6); u = len(np.unique(q, axis=0)); dup += n - u
    if n - u: det[o.name] = n - u
    if me.has_custom_normals:
        cn = np.empty(len(me.loops) * 3, np.float32); me.corner_normals.foreach_get("vector", cn); cn = cn.reshape(-1, 3); ls = np.empty(n, np.int32); me.polygons.foreach_get("loop_start", ls); a = (fn * cn[ls]).sum(1); k = int((a < -.2).sum()); inv += k
        if k: det[o.name + "_inv"] = k
    uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers[0].data.foreach_get("uv", uv); uvm += int(~np.isfinite(uv).all())
R.update(caras=tot, caras_invertidas=inv, degeneradas=deg, duplicadas=dup, uv_invalidas=uvm, detalle=det)
print(json.dumps(R))
# encaje de la Clemencia existente
a = os.environ.get("CLEMENCIA")
if a:
    from mathutils.bvhtree import BVHTree
    dg = bpy.context.evaluated_depsgraph_get(); base = [o for o in bpy.data.objects if o.type == "MESH"]; pre = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=a); nv = [o for o in bpy.data.objects if o not in pre]; r = [o for o in nv if not o.parent][0]; r.location = bpy.data.objects["ANCLA_Clemencia"].matrix_world.translation; bpy.context.view_layer.update()
    def bvh(o): return BVHTree.FromPolygons([o.matrix_world @ v.co for v in o.data.vertices], [tuple(p.vertices) for p in o.data.polygons])
    im = [(o, bvh(o)) for o in nv if o.type == "MESH"]
    for b in base:
        B = bvh(b); h = [(o.name, len(B.overlap(t))) for o, t in im]; h = [x for x in h if x[1]]
        if h: print("contacto", b.name, h)
