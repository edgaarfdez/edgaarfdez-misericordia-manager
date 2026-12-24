"""Informa dimensiones, texel density y objetos con escala sin aplicar de un .blend.
Uso: python check-scale.py escena.blend   (sin argumento: prueba sintética)"""
import bpy, sys, json, math
def informe():
    out = []
    for o in bpy.context.scene.objects:
        if o.type != 'MESH' or not o.data.polygons: continue
        sin = any(abs(s - 1) > 1e-4 for s in o.scale)
        td = None
        if o.data.uv_layers.active:
            imgs = [n.image for m in o.data.materials if m and m.use_nodes for n in m.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image]
            if imgs:
                uv = o.data.uv_layers.active.data; au = 0; am = 0
                for p in o.data.polygons:
                    q = [uv[i].uv for i in p.loop_indices]
                    au += abs(sum(q[i].x * q[i-1].y - q[i-1].x * q[i].y for i in range(len(q)))) / 2
                    am += p.area * abs(o.scale.x * o.scale.y)
                if am: td = round(math.sqrt(au * imgs[0].size[0] * imgs[0].size[1] / am))
        out.append({'objeto': o.name, 'dim_m': [round(d, 3) for d in o.dimensions], 'escala_sin_aplicar': sin, 'px_por_m': td})
    return out
if __name__ == '__main__':
    if len(sys.argv) > 1: bpy.ops.wm.open_mainfile(filepath=sys.argv[1]); print(json.dumps(informe(), ensure_ascii=False, indent=1))
    else:
        bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.mesh.primitive_plane_add(size=2); o = bpy.context.object
        m = bpy.data.materials.new('m'); m.use_nodes = True; m.node_tree.nodes.new('ShaderNodeTexImage').image = bpy.data.images.new('t', 1024, 1024); o.data.materials.append(m)
        r = informe()[0]; assert r['px_por_m'] == 512 and not r['escala_sin_aplicar'], r; print('OK', r['px_por_m'], 'px/m')
