"""GLB y maestro de Blender de la Porta de Carlos V con su atlas. python3 fase2/fuente/porta_glb.py <temporal>  (tras exportar.mjs)"""
import bpy,json,sys,base64,os,numpy as np
R='fase2/entrega/';d=json.load(open(sys.argv[1]+'/porta.json'));p=np.array(d['p']).reshape(-1,3);u=np.array(d['u']).reshape(-1,2);O=np.array([-70.68,0,519.36]);p=p-O
j=json.load(open('fase2/porta42_atlas.json'));os.makedirs(R+'texturas',exist_ok=True);t=os.path.abspath(R+'texturas/porta_carlos_v_atlas.jpg');open(t,'wb').write(base64.b64decode(j['jpg'].split(',')[1]))
bpy.ops.wm.read_factory_settings(use_empty=True);n=len(p);m=bpy.data.meshes.new('Porta_Carlos_V');m.from_pydata([(a,-c,b) for a,b,c in p.tolist()],[],[(i,i+1,i+2) for i in range(0,n,3)])
l=m.uv_layers.new(name='UV');l.data.foreach_set('uv',u.astype(np.float32).ravel());M=bpy.data.materials.new('porta42');M.use_nodes=True;N=M.node_tree;b=next(x for x in N.nodes if x.type=='BSDF_PRINCIPLED');b.inputs['Roughness'].default_value=.9
i=N.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(t);N.links.new(i.outputs['Color'],b.inputs['Base Color']);m.materials.append(M);o=bpy.data.objects.new('Porta_Carlos_V',m);bpy.context.scene.collection.objects.link(o)
o['posicion_juego']=O.tolist();o['licencia']=j['licencia'];i.image.pack()
bpy.ops.export_scene.gltf(filepath=R+'modelos/fase2_porta_carlos_v.glb',export_yup=True,export_extras=True,export_image_format='JPEG');bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(R+'maestros/fase2_porta_carlos_v.blend'),compress=True)
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=R+'modelos/fase2_porta_carlos_v.glb');q=[x for x in bpy.data.objects if x.type=='MESH'];print('porta',n//3,'→',sum(len(x.data.polygons) for x in q),'imágenes',len(bpy.data.images))
