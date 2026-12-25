import bpy,sys,re
F='/home/claude/f4/'; sys.path.insert(0,F)
bpy.ops.wm.open_mainfile(filepath=F+'mat_LOD.blend'); import luz4; luz4.monta(); luz4.estado('visita')
R=[('ARQ_Sillares_Pres',.3),('ARQ_Pavimento',.42),('CM12',.42),('CM13',.42),('CM19_Coro_Bar',.3),('CM25',.35),('ARQ_Arcos_Nave',.45),('ARQ_Pilares',.45),('ARQ_Portada',.45),('CM30',.3),('CM29',.25),('CANASTO',.35),('RAFAGA',.3),('IMPERIALES',.3),('REMATE',.35),('CM2',.6)]
for o in list(bpy.data.objects):
    if o.type in('LIGHT','CAMERA') or o.name.startswith('LLAMAS_'): bpy.data.objects.remove(o,do_unlink=True); continue
    if o.type!='MESH': continue
    r=next((v for k,v in R if o.name.startswith(k)),None)
    if r:
        n=sum(len(p.vertices)-2 for p in o.data.polygons)
        m=o.modifiers.new('d','DECIMATE'); m.ratio=r; m.use_collapse_triangulate=True
        print('DEC',o.name,n,'->',int(n*r))
bpy.ops.export_scene.gltf(filepath='/home/claude/opt/in.glb',export_format='GLB',export_extras=True,export_yup=True,export_apply=True,export_image_format='JPEG',export_jpeg_quality=92,export_vertex_color='ACTIVE',export_lights=False)
