import sys; sys.path.insert(0,'/home/claude/w'); from blend import *
from mathutils import Vector
reset(); bpy.ops.import_scene.gltf(filepath=W+'clem/clemencia-LOD0-geometria.glb'); C=list(bpy.data.objects)
for o in C:
    if o.name in('Corona','Aro_de_Estrellas'): o.hide_render=True
# materiales provisionales para el glb de geometria: colores planos legibles
print([ (m.name,[round(x,2) for x in m.node_tree.nodes['Principled BSDF'].inputs[0].default_value]) for m in bpy.data.materials if m.use_nodes and 'Principled BSDF' in m.node_tree.nodes])
bpy.ops.import_scene.gltf(filepath=W+'out/modelos/corona-clemencia-LOD0.glb'); K=[o for o in bpy.data.objects if o not in C]; root=[o for o in K if o.parent is None][0]
z,x,y,inc,rol=map(float,sys.argv[1].split(',')); E=bpy.data.objects.new('ANCLA_CORONA',None); bpy.context.scene.collection.objects.link(E); E.matrix_world=Matrix.Translation((x,y,z))@Matrix.Rotation(math.radians(rol),4,'Y')@Matrix.Rotation(math.radians(inc),4,'X'); root.parent=E
luces(W+'env.hdr',1.); s=bpy.context.scene; ajustes(40); s.view_settings.look='AgX - Medium High Contrast'; s.view_settings.exposure=.2
bpy.data.worlds['w'].node_tree.nodes['Background'].inputs[1].default_value=1.
for az,el,cz,d,f,n in((0,2,1.0,5.6,70,'a'),(0,2,1.58,2.6,75,'b'),(70,6,1.58,2.6,75,'c'),(150,14,1.58,2.6,75,'d')):
    c=Vector((0,0,cz)); v=Vector((math.sin(math.radians(az))*math.cos(math.radians(el)),-math.cos(math.radians(az))*math.cos(math.radians(el)),math.sin(math.radians(el)))); cd=bpy.data.cameras.new(n); cd.lens=f; o=bpy.data.objects.new(n,cd); o.location=c+v*d; o.rotation_euler=(-v).to_track_quat('-Z','Y').to_euler(); s.collection.objects.link(o); s.camera=o; s.render.resolution_x=900; s.render.resolution_y=1000; render(W+f'view/k_{n}.png')
