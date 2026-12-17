import bpy,math
bpy.ops.wm.open_mainfile(filepath=__import__('os').path.abspath('entrega/Ecce-Homo-Estudio-02.blend'))
o=bpy.data.objects['MM_E_FACIAL_ESTUDIO_02']
m=o.data
assert not m.validate() and len(m.vertices)==75002 and len(m.polygons)==148519 and len(m.shape_keys.key_blocks)==2
assert all(p.area>1e-10 and p.normal.y<0 for p in m.polygons)
assert all(math.isfinite(x) for kb in m.shape_keys.key_blocks for v in kb.data for x in v.co)
assert len([i for i in bpy.data.images if i.packed_file])==1
print('OK',o.name,len(m.vertices),len(m.polygons),[k.name for k in m.shape_keys.key_blocks])
