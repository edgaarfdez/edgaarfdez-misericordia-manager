import bpy,sys,os
from mathutils import Vector
src,dst=sys.argv[-2:]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.abspath(src))
s=bpy.context.scene
assert len([o for o in s.objects if o.type=='MESH'])>100
assert all(bpy.data.objects.get(k) for k in ['cruz-guia','trono-ecce','trono-clemencia'])
s.name='Casa de Hermandad · propuesta jugable'
s.world=bpy.data.worlds.new('Ambiente')
s.world.color=(.36,.28,.2)
bpy.ops.object.camera_add(location=(0,-5.22,2.4))
cam=bpy.context.object
cam.data.lens=18
cam.rotation_euler=(Vector((0,1.3,1.48))-cam.location).to_track_quat('-Z','Y').to_euler()
s.camera=cam
for x,y in [(0,-2.8),(-2.8,.4),(2.8,.4),(0,5.5)]:
 bpy.ops.object.light_add(type='AREA',location=(x,y,3.55))
 a=bpy.context.object.data
 a.energy=120;a.size=3;a.color=(1,.86,.69)
s.render.engine='CYCLES';s.cycles.samples=3;s.render.resolution_x=960;s.render.resolution_y=550;s.render.resolution_percentage=100
s.cycles.use_denoising=False;s.cycles.samples=10
s.render.filepath=os.path.abspath(dst.replace('.blend','.png'))
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(dst))
bpy.ops.render.render(write_still=True)
