import bpy as b,json,os,math
from pathlib import Path
from mathutils import Vector
for n,label,src in [('E','Ecce-Homo',10)]:
 b.ops.wm.read_factory_settings(use_empty=True)
 D=json.load(open(n+'.json'))
 mesh=b.data.meshes.new('Superficie observada '+label)
 mesh.from_pydata(D['v'],[],D['f']);mesh.update()
 assert not mesh.validate() and all(p.area>1e-10 for p in mesh.polygons)
 obj=b.data.objects.new('MM_'+n+'_FACIAL_ESTUDIO_02',mesh)
 col=b.data.collections.new('01 · Región facial abierta');b.context.scene.collection.children.link(col);col.objects.link(obj)
 obj['estado']='Estudio parcial sin escala métrica. No instalar en capilla.'
 obj['origen']='Centro de cámara de referencia en el plano medio de los controles'
 obj['fuente']='IMG_4683' if n=='E' else 'IMG_4927 2'
 uv=mesh.uv_layers.new(name='Observacion')
 for l in mesh.loops:uv.data[l.index].uv=D['uv'][l.vertex_index]
 for p in mesh.polygons:p.use_smooth=True
 mat=b.data.materials.new('Color estimado · iluminación residual');mat.use_nodes=True
 node=mat.node_tree.nodes.new('ShaderNodeTexImage');node.location=(-540,320)
 node.image=b.data.images.load(os.path.abspath('color.png'));node.image.pack()
 bs=mat.node_tree.nodes.get('Principled BSDF')
 mat.node_tree.links.new(node.outputs['Color'],bs.inputs['Base Color'])
 bs.inputs['Roughness'].default_value=.86
 bs.inputs['Specular IOR Level'].default_value=.12
 mesh.materials.append(mat)
 # Confidence weights and a reversible pre-photometric shape key in the study master.
 import numpy as np
 field=dict(np.load("campo.npz"))
 group=obj.vertex_groups.new(name="Apoyo estereo fino")
 pixels=[(round(240-z*400),round(x*400+200)) for x,y,z in D["v"]]
 group.add([i for i,p in enumerate(pixels) if field["soporte"][p]],1,"REPLACE")
 obj.select_set(True);b.context.view_layer.objects.active=obj
 b.context.scene.unit_settings.system='NONE'
 b.ops.export_scene.gltf(filepath=os.path.abspath('entrega/'+label+'-Estudio-02.glb'),export_format='GLB',use_selection=True,export_yup=True,export_extras=True,export_animations=False)
 obj.shape_key_add(name="Revision 02")
 key=obj.shape_key_add(name="Antes del ajuste de normales")
 for i,p in enumerate(pixels):key.data[i].co.y=-float(field["z0"][p])/400
 key.value=0
 controls=b.data.collections.new('02 · Controles de ajuste');b.context.scene.collection.children.link(controls)
 for tag,x,y,z in D['controls']:
  ob=b.data.objects.new(tag,None);controls.objects.link(ob);ob.location=(x,y,z);ob.empty_display_type='SPHERE';ob.empty_display_size=.006
 controls.hide_viewport=True;controls.hide_render=True
 for area in b.context.screen.areas:
  if area.type=='VIEW_3D':
   v=area.spaces.active;v.region_3d.view_distance=1.6;v.region_3d.view_rotation=(.7071068,.7071068,0,0);v.region_3d.view_perspective='ORTHO';v.shading.color_type='TEXTURE';v.overlay.show_overlays=False
 path=os.path.abspath('entrega/'+label+'-Estudio-02.blend')
 b.ops.wm.save_as_mainfile(filepath=path,compress=True)
 b.ops.wm.open_mainfile(filepath=path)
 obj=b.context.view_layer.objects.active
 assert len(obj.data.polygons)==len(D['f']) and all(math.isfinite(v) for p in obj.data.vertices for v in p.co)
 assert any(i.packed_file for i in b.data.images)
 print(label,'OK',len(obj.data.polygons),obj.dimensions[:],flush=True)
