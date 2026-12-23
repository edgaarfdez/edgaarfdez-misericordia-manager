import sys,bpy,glob,os,numpy as np
D='/home/claude/pkg/patrimonio/03-san-juan-magdalena/modelos/'
for f in [x for x in sys.argv[1:] if x.endswith("glb")]:
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f); bpy.context.view_layer.update()
    M=[o for o in bpy.data.objects if o.type=='MESH']; P=np.vstack([np.array([o.matrix_world@v.co for v in o.data.vertices]) for o in M]); r=[o for o in bpy.data.objects if o.parent is None]; im=[i for i in bpy.data.images if i.size[0]]
    print(os.path.basename(f),'| raiz',r[0].name,'| mallas',len(M),'| tris',sum(len(p.vertices)-2 for o in M for p in o.data.polygons),'| min',P.min(0).round(3).tolist(),'max',P.max(0).round(3).tolist(),'| sin UV',[o.name for o in M if not o.data.uv_layers],'| texturas',len(im),'max',max(max(i.size) for i in im),'| extras',r[0].get('estado'),r[0].get('lod'))
for f in [x for x in sys.argv[1:] if x.endswith("blend")]:
    bpy.ops.wm.open_mainfile(filepath=f); print(os.path.basename(f),'| objetos',len(bpy.data.objects),'| texturas perdidas',[i.name for i in bpy.data.images if i.filepath and not os.path.exists(bpy.path.abspath(i.filepath))])
