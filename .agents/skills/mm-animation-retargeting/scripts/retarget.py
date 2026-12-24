"""Retargeting de rotaciones por diferencia respecto al reposo. Prueba: python retarget.py
Dentro de Blender: retarget(origen, destino, {'hueso_origen':'hueso_destino'}, ini, fin)."""
import bpy, math
from mathutils import Vector, Quaternion

def retarget(src, dst, mapa, ini, fin):
    orden = sorted(mapa.items(), key=lambda kv: len(dst.pose.bones[kv[1]].parent_recursive))
    for f in range(ini, fin + 1):
        bpy.context.scene.frame_set(f)
        for s, d in orden:
            ps, pd = src.pose.bones[s], dst.pose.bones[d]
            rs, rd = ps.bone.matrix_local.to_quaternion(), pd.bone.matrix_local.to_quaternion()
            delta = ps.matrix.to_quaternion() @ rs.inverted()      # giro en espacio de armadura
            m = (delta @ rd).to_matrix().to_4x4(); m.translation = pd.matrix.translation
            pd.rotation_mode = 'QUATERNION'; pd.matrix = m
            bpy.context.view_layer.update()
            pd.keyframe_insert('rotation_quaternion', frame=f)

def _arm(nombre, cola):
    a = bpy.data.objects.new(nombre, bpy.data.armatures.new(nombre)); bpy.context.collection.objects.link(a)
    bpy.context.view_layer.objects.active = a; bpy.ops.object.mode_set(mode='EDIT')
    b = a.data.edit_bones.new('brazo'); b.head = (0, 0, 0); b.tail = cola
    bpy.ops.object.mode_set(mode='OBJECT'); return a

if __name__ == '__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = _arm('mocap', (1, 0, 0)); d = _arm('mm', (math.cos(-.7), 0, math.sin(-.7)))   # reposos distintos (T y A)
    p = s.pose.bones['brazo']; p.rotation_mode = 'QUATERNION'
    p.rotation_quaternion = p.bone.matrix_local.to_quaternion().inverted() @ Quaternion((0, 0, 1), math.pi / 2) @ p.bone.matrix_local.to_quaternion()
    bpy.context.view_layer.update()
    retarget(s, d, {'brazo': 'brazo'}, 1, 1)
    q = d.pose.bones['brazo']; v = (q.tail - q.head).normalized()
    esperado = Quaternion((0, 0, 1), math.pi / 2) @ Vector((math.cos(-.7), 0, math.sin(-.7)))
    assert (v - esperado).length < 1e-4, (v, esperado)
    print('OK conserva la diferencia de reposo, error', round((v - esperado).length, 7))
