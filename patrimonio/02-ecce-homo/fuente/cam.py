import numpy as np,cv2,pycolmap,open3d as o3d
r=pycolmap.Reconstruction('sfm/fin'); al=np.load('mvs/nube_c.npz'); Bm,o0=al['Bm'].astype(float),al['o'].astype(float); iB=np.linalg.inv(Bm); esc=np.linalg.norm(iB[:,0])
# cámaras en coordenadas canónicas (unidad: distancia interpupilar; x izq. de la figura, y frente, z arriba)
CAM={}
for i in r.images.values():
    c=r.cameras[i.camera_id]; M=i.cam_from_world().matrix(); CAM[i.name[:-4]]=dict(K=np.array([c.params[0],c.params[0],c.params[1],c.params[2]]),R=M[:,:3]@iB/esc,t=(M[:,3]-M[:,:3]@iB@o0)/esc,wh=(c.width,c.height))
def proy(k,X): c=CAM[k]; Y=X@c['R'].T+c['t']; return Y[:,:2]/Y[:,2:]*c['K'][:2]+c['K'][2:],Y[:,2]
def centro(k): c=CAM[k]; return -np.linalg.solve(c['R'],c['t'])
def rayo(k,uv): c=CAM[k]; uv=np.atleast_2d(np.asarray(uv,float)); d=np.c_[(uv-c['K'][2:])/c['K'][:2],np.ones(len(uv))]; d=np.linalg.solve(c['R'],d.T).T; return centro(k),d/np.linalg.norm(d,axis=1,keepdims=True)
def escena(V,F): s=o3d.t.geometry.RaycastingScene(); s.add_triangles(o3d.core.Tensor(V.astype(np.float32)),o3d.core.Tensor(F.astype(np.uint32))); return s
def toca(s,k,uv,off=1e-3):
    C,d=rayo(k,uv); q=s.cast_rays(o3d.core.Tensor(np.c_[np.broadcast_to(C,d.shape),d].astype(np.float32))); return C+d*q['t_hit'].numpy()[:,None]
def triang(obs):
    """obs: [(vista,uv),...] -> punto 3D de mínima distancia a los rayos."""
    A=np.zeros((3,3));b=np.zeros(3)
    for k,uv in obs: C,d=rayo(k,uv); P=np.eye(3)-np.outer(d[0],d[0]); A+=P; b+=P@C
    return np.linalg.solve(A,b)
try:
    q=np.load('mvs/cam668.npz'); [CAM.__setitem__(k,dict(K=q[k+'K'],R=q[k+'R'],t=q[k+'t'],wh=(3456,4608))) for k in('P1130668','P1130669') if k+'K' in q]
except FileNotFoundError: pass
