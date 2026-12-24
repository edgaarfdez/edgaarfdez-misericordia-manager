from final import *
from mathutils.bvhtree import BVHTree
import json
hd=build_all('max',cr=False);R={}
def ar(n):
    o=bpy.data.objects[n];A=np.empty(len(o.data.vertices)*3);o.data.vertices.foreach_get('co',A);return A.reshape(-1,3)
def bv(n): o=bpy.data.objects[n];return BVHTree.FromPolygons(ar(n).tolist(),[list(p.vertices) for p in o.data.polygons])
H=bv('Talla_Cabeza');dep={}
for n in('Ojo_D','Ojo_I','Toca_Tul','Dientes'):
    t=bv(n);ov=H.overlap(t);
    # visible: rayo frontal/oblicuo que toca la pieza antes que la talla por >0.05 mm fuera de su sitio
    dep[n]=len(ov)
R['pares_caras_cruzadas']=dep
IN=np.load('final.npz')['IN'];z=np.load('align.npz');Y=X@z['R'].T*z['k']+z['t'];ey=np.load('eyes.npz');k=float(z['k'])*1000
pk={}
for s,n in enumerate(('Ojo_D','Ojo_I')):
    t=bv(n);c=ey['c'][s]@z['R'].T*z['k']+z['t'];m=0;q=0
    for i in np.where((np.linalg.norm(Y-c,axis=1)<.022)&(~IN))[0]:
        d=Vector((c-Y[i]).tolist());h=t.ray_cast(Vector((Y[i]-(c-Y[i])).tolist()),d.normalized())
        if h[0] is not None:
            g=(np.linalg.norm(np.array(h[0])-c)-np.linalg.norm(Y[i]-c))*1000
            if g>0: q+=1;m=max(m,g)
    pk[n]=dict(vertices_dentro_del_globo=q,max_mm=round(m,3))
R['globo_sobre_parpado']=pk
A=ar('Toca_Tul');T_=[]
for p in A[::3]:
    l,nn,i,d=H.find_nearest(Vector(p.tolist()));
    if d is not None and (Vector(p.tolist())-l).dot(nn)<0 and p[1]<-.06 and d<.008 and p[2]>1.38: T_.append(d*1000)
R['tocado_dentro_de_talla']=dict(n=len(T_),max_mm=round(max(T_),2) if T_ else 0)
for n in ('Talla_Cabeza',):
    b=bmesh.new();b.from_mesh(bpy.data.objects[n].data);R['malla']=dict(vertices=len(b.verts),caras=len(b.faces),no_variedad=sum(len(e.link_faces)>2 for e in b.edges),bordes_abiertos=sum(len(e.link_faces)==1 for e in b.edges),caras_area_nula=sum(f.calc_area()<1e-12 for f in b.faces),aristas_plegadas=sum(1 for e in b.edges if len(e.link_faces)==2 and e.calc_face_angle(0)>2.6),normales_contiguas=sum(1 for e in b.edges if len(e.link_faces)==2 and not e.is_contiguous))
ob=bpy.data.objects['Talla_Cabeza'];b=bmesh.new();b.from_mesh(ob.data);from views import CH,LM as L2
el=Y[np.concatenate([CH[q] for q in CH])];kt=__import__('scipy.spatial',fromlist=['x']).cKDTree(el);pl=np.array([((e.verts[0].co+e.verts[1].co)/2)[:] for e in b.edges if len(e.link_faces)==2 and e.calc_face_angle(0)>2.6]);R['aristas_plegadas_en_piel_visible']=int((kt.query(pl)[0]>.004).sum()) if len(pl) else 0
XP=float(FT_['XP']) if 'FT_' in globals() else float(np.load('fit.npz')['XP']);from views import S,V0,cKDTree as KT
b_=S@V0;MF=KT(b_).query(b_*[-1,1,1])[1];d=np.linalg.norm(X-(X[MF]*[-1,1,1]+[2*XP,0,0]),axis=1)*k;R['asimetria_mm']=dict(max=round(float(d.max()),4))
json.dump(R,open('chk.json','w'),indent=1);print(json.dumps(R))
