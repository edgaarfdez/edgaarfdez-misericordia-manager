from toca import *
import scene,toca,bmesh,shutil,json,subprocess
from subd import uvq
from fit import S1,Q1,F as F0,n as n0
OUT=os.environ.get('OUT','entrega5');[os.makedirs(f'{OUT}/{d}',exist_ok=True) for d in('blend','modelos','texturas','renders','comparativas','docs','fuente')]
def orm():
    r=cv2.imread('Rough.png',0);o=np.dstack([np.zeros_like(r),r,np.full_like(r,255)]);cv2.imwrite('ORM.png',o)
def sizes(px):
    d=f'tx{px}';os.makedirs(d,exist_ok=True)
    for f in('BaseColor','ORM','Eye','Toca_BaseColor','Toca_ORM','Toca_Normal','Galon_BaseColor','Galon_ORM','Galon_Normal'):
        i=cv2.imread(f+'.png');k=px/2048*(1 if f in('BaseColor','ORM') else .75 if 'Toca' in f else .5);h,w=i.shape[:2];tw=int(min(w,max(2**round(np.log2(2048*k)),128)));cv2.imwrite(f'{d}/{f}.jpg' if 'Normal' not in f else f'{d}/{f}.png',cv2.resize(i,(tw,max(int(h*tw/w),1)),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_JPEG_QUALITY,92])
    return d
def manos():
    o=append(OLD,['Clemencia_Talla'])[0];b=bmesh.new();b.from_mesh(o.data);bmesh.ops.delete(b,geom=[v for v in b.verts if v.co.z>1.1],context='VERTS');b.to_mesh(o.data);b.free();o.name='Talla_Manos';o.data.materials.clear();m=mat('Encarnacion_Manos',tuple(((np.array([211,169,141])/255)**2.2)),.43,Coat_Weight=.10,Coat_Roughness=.25);o.data.materials.append(m);return o
def build_all(lv,ctx=False,cr=True):
    """lv: 'max',0,1,2"""
    P={'max':(900,6,dict(NF=56,NA=100,PS=9),(90,8),None),0:(260,4,dict(NF=56,NA=100,PS=9,sub=(2,2)),(44,5),.45),1:(110,3,dict(NF=56,NA=100,PS=9,sub=(4,3)),(22,4),.14),2:(40,3,dict(NF=56,NA=100,PS=9,sub=(8,5)),(12,3),.05)}[lv];scene.NP_,scene.NSEG=P[0],P[1];scene.NOJ={'max':(64,24),0:(48,16),1:(32,11),2:(22,8)}[lv]
    hd=build();nor=None
    if lv!='max':   # malla de menor nivel sobre las mismas posiciones, con normales de la malla maestra
        nL=S1.shape[0] if lv==0 else n0;Qn=Q1 if lv==0 else F0;uvn=uvq(np.load('uvcage.npy')) if lv==0 else np.load('uvcage.npy');uvn=uvn.reshape(-1,2)*[1,-1]+[0,1];m=hd.data.materials[0];Nf=N[:nL];bpy.data.objects.remove(hd);hd=mesh('Talla_Cabeza',X[:nL]*W,Qn,uvn,m);hd.data.normals_split_custom_set_from_vertices(Nf.tolist())
    head_to_model()
    if lv!='max':
        R=np.load('align.npz')['R'];hd.data.normals_split_custom_set_from_vertices((Nf@R.T).tolist())
    else: pass
    add_toca2(hd,**P[2]);sy=append(OLD,['Clemencia_Saya','Clemencia_Manto'] if ctx else ['Clemencia_Saya'])
    if ctx: abre_manto()
    recorta2(hd);pechera(NU=P[3][0],PS=P[3][1]);h=manos()
    if P[4]: md=h.modifiers.new('d','DECIMATE');md.ratio=P[4]*.35;bpy.context.view_layer.objects.active=h;bpy.ops.object.modifier_apply(modifier='d')
    if lv in(1,2):
        for o in [o for o in bpy.context.scene.objects if o.type=='MESH' and o.name.split('_')[0] in('Dientes','Lagrima','Boca')]:
            md=o.modifiers.new('d','DECIMATE');md.ratio={1:.4,2:.13}[lv];bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier='d')
    if not ctx: [bpy.data.objects.remove(o) for o in sy]
    if cr: e=crown()
    else: e=bpy.data.objects.new('ANCLA_CORONA',None);bpy.context.scene.collection.objects.link(e);e.location=(-.01,-.05,1.56);e.rotation_euler=(0,np.radians(-3),0)
    return hd
def recorta2(hd,z=1.312,x=.088):
    A=np.array([v.co[:] for v in hd.data.vertices]);fc=np.array([p.vertices[:] for p in hd.data.polygons]);bad=(A[:,2]<z)|((A[:,2]<1.36)&(np.abs(A[:,0]+.004)>x));k=~bad[fc].any(1);u,i=np.unique(fc[k],return_inverse=True);uv=np.empty(len(fc)*8);hd.data.uv_layers[0].data.foreach_get('uv',uv);uv=uv.reshape(-1,4,2)[k];nn=np.empty(len(fc)*12,np.float32);hd.data.corner_normals.foreach_get('vector',nn);nn=nn.reshape(-1,4,3)[k];me=bpy.data.meshes.new('Talla_Cabeza');me.from_pydata(A[u].tolist(),[],i.reshape(-1,4).tolist());l=me.uv_layers.new(name='UVMap');l.data.foreach_set('uv',uv.reshape(-1));me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool));me.materials.append(hd.data.materials[0]);me.normals_split_custom_set(nn.reshape(-1,3).tolist());me.update();hd.data=me
def add_toca2(hd,**kw):
    # el tocado se apoya siempre en la talla maestra, sea cual sea el nivel
    z=np.load('align.npz');k,R,t=float(z['k']),z['R'],z['t'];A=X@R.T*k+t;tmp=mesh('tmp_talla',A,Q);tmp.data.update();add_toca(tmp,**kw);bpy.data.objects.remove(tmp)
    if len(hd.data.vertices)<60000:
        c=bpy.data.objects['Cofia'];r=len(hd.data.vertices)/65000;m=c.modifiers.new('d','DECIMATE');m.ratio=max(r,.06);bpy.context.view_layer.objects.active=c;bpy.ops.object.modifier_apply(modifier='d')
def swaptex(d):
    for im in list(bpy.data.images):
        f=os.path.splitext(os.path.basename(im.filepath))[0]
        if f=='Rough': continue
        for e in('.jpg','.png'):
            if os.path.exists(f'{d}/{f}{e}') and im.filepath and '/texturas/' not in im.filepath: im.filepath=os.path.abspath(f'{d}/{f}{e}');im.reload()
def usa_orm():
    m=bpy.data.materials['Talla_Encarnacion'];nt=m.node_tree;b=nt.nodes['Principled BSDF']
    for l in list(b.inputs['Roughness'].links): nt.links.remove(l)
    t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(os.path.abspath('ORM.png'));t.image.colorspace_settings.name='Non-Color';s=nt.nodes.new('ShaderNodeSeparateColor');nt.links.new(t.outputs[0],s.inputs[0]);nt.links.new(s.outputs[1],b.inputs['Roughness']);nt.links.new(s.outputs[2],b.inputs['Metallic'])
def tris(): 
    d={o.name:sum(len(p.vertices)-2 for p in o.data.polygons) for o in bpy.context.scene.objects if o.type=='MESH'};return d,sum(d.values())
def export(f): bpy.ops.object.select_all(action='DESELECT');bpy.ops.export_scene.gltf(filepath=os.path.abspath(f),export_format='GLB',export_apply=True,export_yup=True,export_image_format='AUTO',export_cameras=False,export_lights=False,export_tangents=False)
