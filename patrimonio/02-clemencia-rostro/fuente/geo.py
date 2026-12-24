import numpy as np
from scipy.spatial.transform import Rotation as Ro
from R import *
from curves import *
from pts import *
d=np.load('ba.npz');C,X,Vw,N=d['C'],d['X'],list(d['V']),list(d['N']);I={k:i for i,k in enumerate(N)}
u=np.array([-.023,.996,.081]);u/=np.linalg.norm(u)
# frente del cuerpo = eje de la cámara F (única toma frontal del busto completo)
fz=Ro.from_rotvec(C[Vw.index('F'),:3]).as_matrix()[2];fz=fz-u*(fz@u);fz/=np.linalg.norm(fz);xr=np.cross(u,fz)
S=.056/np.linalg.norm(X[I['irr']]-X[I['irl']])*1000  # mm por unidad (escala adoptada: 56 mm entre pupilas)
Rw=np.stack([xr,-fz,u])      # BA -> mundo (X dcha. espectador, -Y frente, Z arriba)
Xw=X@Rw.T*S
CAM={}
for v,c in zip(Vw,C):
    R=Ro.from_rotvec(c[:3]).as_matrix()@Rw.T/S;CAM[v]=(R,c[3],c[4],c[5],c[6])
def proj(v,W):
    R,s,tx,ty,k=CAM[v];P=W@R.T;q=1/(1-P[...,2]*k);return np.stack([tx+s*P[...,0]*q,ty-s*P[...,1]*q],-1),P[...,2]*1000,q
