import sys;from build import *;import extra,cv2;from place import put
SRC='/home/claude/clem/patrimonio/01-altar-mayor/modelos/clemencia.blend'
def assemble(tex='/home/claude/w/BaseColor2048.png',rt='/home/claude/w/Roughness2048.png',nt=None,old=False):
    bpy.ops.wm.open_mainfile(filepath=SRC)
    if old: return []
    for n in('Clemencia_Ojos','Clemencia_Lagrimas','Clemencia_Pestanas'): bpy.data.objects.remove(bpy.data.objects[n])
    o=np.load('old.npz');keep=np.isin(o['l'],(1,2));T_=bpy.data.objects['Clemencia_Talla'];import bmesh;bm=bmesh.new();bm.from_mesh(T_.data);bm.verts.ensure_lookup_table();bmesh.ops.delete(bm,geom=[v for v in bm.verts if not keep[v.index]],context='VERTS');bm.to_mesh(T_.data);bm.free();T_.name='Clemencia_Manos';T_.data.name='Clemencia_Manos'
    sk=mat('MM_Clemencia_Policromia_Rostro',rough=.33,img=tex,rimg=rt,nimg=nt);H=mesh('Clemencia_Cabeza',d['V'],d['F'],d['UV'],[sk]);new=[H,*eyes(),lashes(),extra.tears(),extra.teeth()]
    for ob in new:
        v=np.empty(len(ob.data.vertices)*3);ob.data.vertices.foreach_get('co',v);v=put(v.reshape(-1,3)*1000,True,d['old'],d['F']) if ob is H else put(v.reshape(-1,3)*1000);ob.data.vertices.foreach_set('co',v.ravel());ob.data.update()
    tc=bpy.data.objects['Clemencia_Toca'].data;tc.vertices.foreach_set('co',np.load('toca_new.npy').ravel());tc.update()
    return new
def cam2(p,t,lens,ortho=None):
    c=bpy.data.cameras.new('z');o=bpy.data.objects.new('z',c);bpy.context.scene.collection.objects.link(o);o.location=p;o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();c.lens=lens;c.clip_start=.01;return o
if __name__=='__main__':
    assemble(old='old' in sys.argv);[bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.type in('LIGHT','CAMERA')]
    world((.45,.45,.47),.55);t=(-.005,-.08,1.455);area('k',(-.6,-1.3,2.0),t,.4,24,(1,.96,.91));area('f',(1.2,-1.2,1.5),t,.9,8)
    L=[]
    for i,p in enumerate(((-.0,-1.35,1.45),(-.62,-1.12,1.27),(.62,-1.12,1.27))): render(f'dr{i}.png',cam2(p,t,85),560,740,36);L.append(cv2.imread(f'dr{i}.png'))
    cv2.imwrite('dr.jpg',np.hstack(L))
