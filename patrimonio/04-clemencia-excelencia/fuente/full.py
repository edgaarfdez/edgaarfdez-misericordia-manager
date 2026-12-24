from scene import *
import scene
OLD='prev/patrimonio/01-altar-mayor/modelos/clemencia.blend'
def append(path,names):
    with bpy.data.libraries.load(os.path.abspath(path)) as (a,b): b.objects=[n for n in a.objects if n in names or names is None]
    r=[]
    for o in b.objects: bpy.context.scene.collection.objects.link(o);r.append(o)
    return r
def head_to_model():
    z=np.load('align.npz');k,R,t=float(z['k']),z['R'],z['t'];M=np.eye(4);M[:3,:3]=R*k*1000;M[:3,3]=t
    objs=[o for o in bpy.context.scene.objects if o.type=='MESH' and not o.name.startswith('Clemencia_')];
    for o in objs:
        A=np.empty(len(o.data.vertices)*3);o.data.vertices.foreach_get('co',A);A=A.reshape(-1,3)@M[:3,:3].T+t;o.data.vertices.foreach_set('co',A.ravel());o.data.update()
    return M
def crown():
    b='prev/patrimonio/03-corona-clemencia/modelos/'
    f=[x for x in os.listdir(b) if x.endswith('.glb') and 'LOD0' in x.upper()]
    import subprocess
    if not os.path.exists('m/corona0.glb'): subprocess.run(['node','/home/claude/tools/und.mjs',b+f[0],'m/corona0.glb'],check=True)
    bf=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=os.path.abspath('m/corona0.glb'));nw=[o for o in bpy.data.objects if o not in bf];e=bpy.data.objects.new('ANCLA_CORONA',None);bpy.context.scene.collection.objects.link(e)
    for o in nw:
        if o.parent is None: o.parent=e
    e.location=(-.01,-.05,1.56);e.rotation_euler=(0,np.radians(-3),0);return e
def lookcam(p,t,lens,name='Cam'):
    c=bpy.data.cameras.new(name);o=bpy.data.objects.new(name,c);bpy.context.scene.collection.objects.link(o);o.location=p;o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();c.lens=lens;c.sensor_width=36;c.clip_start=.02;return o
