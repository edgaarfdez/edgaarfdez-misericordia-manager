import bpy
from color import *; import xatlas,sys
d=np.load('mvs/h5.npz');V,F=d['V'],d['F']; T=int(sys.argv[1]); M=o3d.geometry.TriangleMesh(o3d.utility.Vector3dVector(V),o3d.utility.Vector3iVector(F)); S=M.simplify_quadric_decimation(T); S.remove_degenerate_triangles(); S.remove_unreferenced_vertices(); A,B=np.asarray(S.vertices),np.asarray(S.triangles); print(A.shape,B.shape)
La=lap(B,len(A)); P=A.copy()
M_=o3d.geometry.TriangleMesh(o3d.utility.Vector3dVector(A),o3d.utility.Vector3iVector(B)); cc,nn,_=M_.cluster_connected_triangles(); vc=np.zeros(len(A),int); vc[B[:,0]]=np.asarray(cc); ppal=(vc==np.argmax(np.asarray(nn))).astype(float)[:,None]; print('componentes',len(nn))
e=np.sort(np.vstack([B[:,[0,1]],B[:,[1,2]],B[:,[2,0]]]),1); uq,ct=np.unique(e,axis=0,return_counts=True); bv=np.zeros(len(A),bool); bv[uq[ct==1].ravel()]=True; lib=(~bv).astype(float)[:,None]
for k_ in range(400): P=P+.6*(La@P-P)*(ppal if k_>=20 else 1.)*lib
at=xatlas.Atlas(); at.add_mesh(P.astype(np.float32),B.astype(np.uint32),normv(P,B).astype(np.float32)); co=xatlas.ChartOptions(); co.max_cost=40.; co.normal_deviation_weight=.6; co.roundness_weight=.01; co.straightness_weight=2.; co.normal_seam_weight=0.; co.max_iterations=3; po=xatlas.PackOptions(); po.resolution=4096; po.padding=8; po.bilinear=True; at.generate(co,po); vm,ix,_=at[0]; print('cartas xatlas',at.chart_count)
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components as cco
g=coo_matrix((np.ones(3*len(ix)),(ix.ravel(),np.roll(ix,1,1).ravel())),(len(vm),len(vm))); _,l=cco(g,False); lb=np.unique(l[ix[:,0]],return_inverse=True)[1]
# las cartas pequeñas se funden con la vecina con la que comparten más borde
E=np.sort(np.stack([B,np.roll(B,-1,1)],-1).reshape(-1,2),1); fi=np.repeat(np.arange(len(B)),3); o=np.lexsort((E[:,1],E[:,0])); E,fi=E[o],fi[o]; s_=np.where((E[1:]==E[:-1]).all(1))[0]; fa,fb=fi[s_],fi[s_+1]; be=E[s_]
nm=ppal[B[:,0],0]<.5; Nf=np.cross(P[B[:,1]]-P[B[:,0]],P[B[:,2]]-P[B[:,0]]); Nf/=np.linalg.norm(Nf,axis=1,keepdims=True)+1e-12; lb=np.where(nm,lb.max()+1+vc[B[:,0]]*2+(Nf@np.array([0,.97,.25])>0),lb)
cvv=d['cav'][cKDTree(V).query(A)[1]]; hc=(cvv[B].mean(1)>.45); lb=np.where(hc,lb.max()+1,lb); nm=nm|hc
G_=coo_matrix((np.ones(len(fa)),(fa,fb)),(len(B),len(B))).tocsr(); mk=lb[fa]==lb[fb]; lb=cco(coo_matrix((np.ones(mk.sum()),(fa[mk],fb[mk])),(len(B),len(B))),False)[1]
MINC=int(T*.007)
for _ in range(400):
    c=np.bincount(lb); nmc=np.zeros(len(c),bool); nmc[lb[nm]]=True; pe=[i for i in np.argsort(c) if 0<c[i]<(60 if nmc[i] else MINC)]; hecho=False
    x,y=lb[fa],lb[fb]; m=x!=y; 
    if not m.any(): break
    par=coo_matrix((np.ones(2*m.sum()),(np.r_[x[m],y[m]],np.r_[y[m],x[m]])),(len(c),len(c))).tocsr(); mp_=np.arange(len(c)); toc=set()
    for i in pe:
        if i in toc: continue
        r=par[i]; 
        if r.nnz==0: continue
        j=r.indices[np.argmax(r.data)]
        if j in toc: continue
        mp_[i]=j; toc|={i,j}; hecho=True
    if not hecho: break
    lb=mp_[lb]
lb=np.unique(lb,return_inverse=True)[1]; print('cartas fundidas',lb.max()+1)
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True); me=bpy.data.meshes.new('u')
P2=A.copy()
for k_ in range(45): P2=P2+.6*(La@P2-P2)
me.from_pydata(P2.tolist(),[],B.tolist()); ob=bpy.data.objects.new('u',me); bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.objects.active=ob; ob.select_set(True); print('caras',len(me.polygons),len(B))
ev=np.empty(len(me.edges)*2,np.int64); me.edges.foreach_get('vertices',ev); ev=np.sort(ev.reshape(-1,2),1); sm_=lb[fa]!=lb[fb]; key=lambda e:e[:,0].astype(np.int64)*10**7+e[:,1].astype(np.int64); me.edges.foreach_set('use_seam',np.isin(key(ev),key(be[sm_]))); me.uv_layers.new(name='UVMap')
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.unwrap(method='ANGLE_BASED',margin=.001,fill_holes=False); 
bpy.ops.object.mode_set(mode='OBJECT'); q=np.empty(len(me.loops)*2); me.uv_layers[0].data.foreach_get('uv',q); q=q.reshape(-1,3,2); lv=np.empty(len(me.loops),int); me.loops.foreach_get('vertex_index',lv); lv=lv.reshape(-1,3)
# escala por área real de cada carta y empaquetado
A3=.5*np.linalg.norm(np.cross(A[lv[:,1]]-A[lv[:,0]],A[lv[:,2]]-A[lv[:,0]]),axis=1); d1,d2=q[:,1]-q[:,0],q[:,2]-q[:,0]; sg=d1[:,0]*d2[:,1]-d1[:,1]*d2[:,0]; Au=.5*np.abs(sg); print('caras invertidas',min((sg>0).sum(),(sg<0).sum()))
cen=A[lv].mean(1); cara=(cen[:,1]>-.35)&(cen[:,2]>-1.7)&(cen[:,2]<1.25); D_=np.load('mvs/h5.npz')['dm']; peso=np.where(cara,1.7,.7)
for i in range(lb.max()+1): m=lb==i; k=np.sqrt(A3[m].sum()/max(Au[m].sum(),1e-12))*np.average(peso[m],weights=A3[m]); q[m]*=k
r3=np.sqrt(Au/np.maximum(A3,1e-14)); 
for i in range(lb.max()+1): m=lb==i; x=np.sqrt(A3[m]).sum(); print(' carta',i,m.sum(),'área',A3[m].sum().round(3),'dispersión escala',np.round(np.percentile(r3[m],[2,50,98])/np.median(r3[m]),2))
me.uv_layers[0].data.foreach_set('uv',(q/q.max()*1.0).ravel()); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True,scale=True,margin_method='FRACTION',margin=.0022,shape_method='CONCAVE'); bpy.ops.object.mode_set(mode='OBJECT'); q=np.empty(len(me.loops)*2); me.uv_layers[0].data.foreach_get('uv',q); q=q.reshape(-1,2); q=(q-q.min(0))/(q.max(0)-q.min(0)).max()*.996+.002; q[:,1]=1-q[:,1]
z,inv=np.unique(np.c_[lv.ravel(),np.round(q*2**20).astype(np.int64)],axis=0,return_inverse=True); vm=z[:,0]; uv=z[:,1:]/2**20; ix=inv.reshape(-1,3); t=uv[ix]; a_=.5*np.abs((t[:,1,0]-t[:,0,0])*(t[:,2,1]-t[:,0,1])-(t[:,1,1]-t[:,0,1])*(t[:,2,0]-t[:,0,0])); print('vértices',len(vm),'uso',a_.sum().round(3),'estiramiento p5-p95',np.percentile(np.sqrt(a_/np.maximum(A3,1e-12)),[1,5,50,95]).round(3)); np.savez('mvs/lodA.npz',V=A[vm],F=ix.astype(np.int64),uv=uv,vm=vm,V0=A,F0=B)
im=np.zeros((1400,1400,3),np.uint8); p=(uv*1400).astype(np.int32); cv2.polylines(im,[p[t] for t in ix],True,(120,200,255),1); cv2.imwrite('/home/claude/ref/k2.jpg',im)
