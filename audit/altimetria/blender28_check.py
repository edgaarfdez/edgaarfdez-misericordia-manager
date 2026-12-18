"""Comprueba la correspondencia Blender ↔ juego en Viveiro-Altimetria-0280.blend: la malla Terreno_MDT a la
vertical de cada punto de control coincide con la red del juego (y, por tanto, con la altitud medida)."""
import bpy, sys, json
from mathutils import Vector
bpy.ops.wm.open_mainfile(filepath=sys.argv[-1])
t = bpy.data.objects['Terreno_MDT']; dg = bpy.context.evaluated_depsgraph_get(); te = t.evaluated_get(dg)
inv = t.matrix_world.inverted(); dif = []
for o in bpy.data.collections['Puntos de control'].objects:
    if o['superficie'] in ('bajo edificio',): continue
    p = o.location; ok, loc, n, i = te.ray_cast(inv @ Vector((p.x, p.y, 500)), Vector((0, 0, -1)))
    if ok: dif.append((t.matrix_world @ loc).z + 4.37 - float(o['alt_juego']))
a = sorted(abs(d) for d in dif)
r = dict(puntos=len(dif), medio=sum(dif) / len(dif), p95=a[int(.95 * len(a))], max=a[-1], colecciones=len(bpy.data.collections), objetos=len(bpy.data.objects), crs=bpy.context.scene['crs'])
print(json.dumps(r, ensure_ascii=False)); json.dump(r, open('altimetria/blender_correspondencia.json', 'w'), ensure_ascii=False, indent=1)
