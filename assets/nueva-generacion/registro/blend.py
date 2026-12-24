import bpy,sys,glob,os
sal,*fs=sys.argv[1:]; bpy.ops.wm.read_factory_settings(use_empty=True); x=0
for f in fs:
    n=os.path.basename(f)[:-9]; antes=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f); nu=[o for o in bpy.data.objects if o not in antes]; c=bpy.data.collections.new(n); bpy.context.scene.collection.children.link(c)
    for o in nu:
        for q in list(o.users_collection): q.objects.unlink(o)
        c.objects.link(o)
    if len(fs)>1:
        w=max([ (o.matrix_world.translation.x+o.dimensions.x) for o in nu if o.type=='MESH'] or [1]); 
        for o in nu:
            if o.parent is None: o.location.x+=x
        x+=max(1.0,min(w*2,4))+.4
bpy.ops.file.pack_all(); bpy.ops.wm.save_as_mainfile(filepath=sal,compress=True); print(sal,os.path.getsize(sal)//1048576,'MB',len(bpy.data.objects))
