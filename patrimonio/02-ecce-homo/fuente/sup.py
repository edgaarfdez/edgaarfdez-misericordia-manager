import numpy as np, open3d as o3d, cv2, sys
def sombra(V,F,vistas,fn,w=520,h=720,sc=170,C=None,z0=-.55):
    import moderngl
def poisson(P,N,prof,trim=None,esc=1.1):
    p=o3d.geometry.PointCloud(o3d.utility.Vector3dVector(P)); p.normals=o3d.utility.Vector3dVector(N); m,d=o3d.geometry.TriangleMesh.create_from_point_cloud_poisson(p,depth=prof,scale=esc,linear_fit=False,n_threads=2); d=np.asarray(d)
    if trim is not None: m.remove_vertices_by_mask(d<trim)
    return m,d
def limpia(P,N,vox,nb=24,sd=1.2):
    p=o3d.geometry.PointCloud(o3d.utility.Vector3dVector(P)); p.normals=o3d.utility.Vector3dVector(N); p=p.voxel_down_sample(vox); p,_=p.remove_statistical_outlier(nb,sd); 
    n=np.asarray(p.normals); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9; return np.asarray(p.points),n
def ver(V,F,fn,az=((0,0),(45,0),(-45,0),(85,0),(-85,0),(0,-30)),W=480,H=640,sc=150,cz=-.4,C=None,luz=(-.45,.65,.6)):
    """Sombreado neutro por trazado de rayos (Open3D/Embree)."""
    s=o3d.t.geometry.RaycastingScene(); s.add_triangles(o3d.core.Tensor(V.astype(np.float32)),o3d.core.Tensor(F.astype(np.uint32))); T=V[F]; n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]); vn=np.zeros_like(V); [vn.__setitem__((slice(None),c),vn[:,c]+np.bincount(F[:,i],n[:,c],len(V))) for i in range(3) for c in range(3)]; vn/=np.linalg.norm(vn,axis=1,keepdims=True)+1e-12; I=[]
    for a,e in az:
        a,e=np.radians(a),np.radians(e); f=np.array([np.sin(a)*np.cos(e),np.cos(a)*np.cos(e),np.sin(e)]); x=np.array([np.cos(a),-np.sin(a),0]); u=np.cross(f,x) if np.cross(f,x)[2]>0 else -np.cross(f,x); yy,xx=np.mgrid[:H,:W]; o=np.array([0,-.6,cz])+x*((xx-W/2)/sc)[...,None]+u*((H/2-yy)/sc)[...,None]+f*8; r=np.concatenate([o,np.broadcast_to(-f,o.shape)],-1).astype(np.float32); q=s.cast_rays(o3d.core.Tensor(r)); t=q['primitive_ids'].numpy().astype(np.int64); hit=t<len(F); b=q['primitive_uvs'].numpy(); t[~hit]=0; w=np.stack([1-b.sum(-1),b[...,0],b[...,1]],-1); m=(vn[F[t]]*w[...,None]).sum(2); m/=np.linalg.norm(m,axis=-1,keepdims=True)+1e-9; m*=np.sign((m@f))[...,None]
        l=x*luz[0]+f*luz[1]+u*luz[2]; l/=np.linalg.norm(l); sh=.22+.78*np.clip(m@l,0,1); im=np.full((H,W,3),60.); im[hit]=(sh[...,None]*np.array([200,205,210]) if C is None else (.35+.65*sh[...,None])*(C[F[t]]*w[...,None]).sum(2))[hit]; I.append(np.uint8(np.clip(im,0,255)))
    n=(len(I)+1)//2 if len(I)>4 else len(I); I+= [np.zeros_like(I[0])]*((-len(I))%n); cv2.imwrite(fn,np.vstack([np.hstack(I[i:i+n]) for i in range(0,len(I),n)])); return s
if __name__=='__main__':
    d=np.load('mvs/nube_c.npz'); P,N,q=d['P'],d['N'],d['q']; print(np.percentile(P,[1,50,99],0)); m=(np.abs(P[:,0])<2.1)&(P[:,1]>-2.6)&(P[:,1]<1.2)&(P[:,2]>-3.3)&(P[:,2]<2.3); X,n=limpia(P[m],N[m],.012); X,n=limpia(X,n,.012,40,1.); print(len(X)); M,de=poisson(X,n,8,None); M.remove_vertices_by_mask(de<np.quantile(de,.08)); V=np.asarray(M.vertices);F=np.asarray(M.triangles); print(V.shape,F.shape); np.savez('mvs/s0.npz',V=V,F=F); ver(V,F,'/home/claude/ref/k.jpg')
