from base import *
import time
T0=time.time(); q=np.load('mvs/puntos5.npz'); X,n=q['X'],q['n']; r=np.load('mvs/casco.npy'); HV,HF=malla(r); hn=normv(HV,HF); hn*=np.sign(((HV-CC)*hn).sum(1))[:,None]
def radio(P): d=P-CC; rr=np.linalg.norm(d,axis=1); return rr/(filas(d/rr[:,None])@r)
k=(X[:,2]>-2.95)&~((X[:,2]<-1.75)&((np.abs(X[:,0]+.02)>1.0)|(X[:,1]<-1.0)))&~((X[:,2]<-.95)&(np.abs(X[:,0])>1.3))&~((X[:,2]>1.35)&(np.abs(X[:,0])>.55)&(radio(X)>1.0))&~((X[:,2]<-2.3)&(X[:,1]<-.75)); k&=~((X[:,2]>1.38)&(np.abs(X[:,0])>.5))&~((X[:,2]<-2.55)&(X[:,1]<-.55)); X,n=X[k],n[k]
# lado izquierdo no medido: simétrico del derecho medido (oreja, pelo lateral, borde de la barba)
s=(X[:,0]<-.85)&(X[:,1]<-.35)&(X[:,2]>-1.6)&(X[:,2]<1.5); Y=X[s]*[-1,1,1]; m=n[s]*[-1,1,1]; tr=cKDTree(X[X[:,0]>.3]); 
# ajuste rígido suave de la mitad simétrica con lo poco medido a la izquierda
from scipy.optimize import least_squares
L_=X[(X[:,0]>.75)&(X[:,1]<-.2)&(X[:,2]>-1.4)&(X[:,2]<1.4)]; rng=np.random.default_rng(1); 
A=X[(X[:,0]<-.6)&(X[:,1]<-.0)&(X[:,2]>-1.4)&(X[:,2]<1.4)]*[-1,1,1]; A=A[rng.choice(len(A),8000)]; tl=cKDTree(L_)
f=lambda p:np.minimum(tl.query(A@cv2.Rodrigues(p[:3])[0].T+p[3:],distance_upper_bound=.25)[0],.25); p=least_squares(f,np.zeros(6),diff_step=1e-3,x_scale=np.r_[.03,.03,.03,.05,.05,.05],max_nfev=25).x; print('simetría',p.round(3),f(np.zeros(6)).mean().round(3),'->',f(p).mean().round(3)); Rm=cv2.Rodrigues(p[:3])[0]; Y=Y@Rm.T+p[3:]; m=m@Rm.T
dd,_=tr.query(Y,distance_upper_bound=.3); g=dd>.05; Y,m=Y[g],m[g]; X1,n1=np.vstack([X,Y]),np.vstack([n,m]); print('espejo',len(Y))
t=[];tn=[]
for w in ((1/3,1/3,1/3),(.6,.2,.2),(.2,.6,.2),(.2,.2,.6),(.45,.45,.1),(.1,.45,.45),(.45,.1,.45)): t.append(sum(HV[HF[:,i]]*w[i] for i in range(3))); q_=sum(hn[HF[:,i]]*w[i] for i in range(3)); tn.append(q_/np.linalg.norm(q_,axis=1,keepdims=True))
t,tn=np.vstack(t),np.vstack(tn); dd,_=cKDTree(X1).query(t,distance_upper_bound=.3); az=np.degrees(np.abs(np.arctan2(t[:,0],t[:,1]-CC[1]))); keep=(dd>.10)&(t[:,2]>-1.3)&((az>100)|(t[:,2]>1.1)|((az>70)&(t[:,2]>.7))); dm=X1-CC; rm=np.linalg.norm(dm,axis=1); d_,j=cKDTree(dm/rm[:,None]).query((t-CC)/np.linalg.norm(t-CC,axis=1)[:,None],distance_upper_bound=.05); keep&=~np.isfinite(d_)
P=np.vstack([X1,t[keep]]);Nn=np.vstack([n1,tn[keep]]); src=np.r_[np.zeros(len(X)),np.ones(len(Y)),np.full(keep.sum(),2)]
M,de=poisson(P,Nn,10); c_,nn,_=M.cluster_connected_triangles(); M.remove_triangles_by_mask(np.asarray(c_)!=np.argmax(np.asarray(nn))); M.remove_unreferenced_vertices(); V=np.asarray(M.vertices).copy();F=np.asarray(M.triangles).copy(); print(V.shape,round(time.time()-T0))
dist,j=cKDTree(P).query(V,distance_upper_bound=.3); org=np.where(np.isfinite(dist),src[np.minimum(j,len(src)-1)],3); np.savez('mvs/h1.npz',V=V,F=F,med=dist,org=org.astype(np.int8)); ver(V,F,'/home/claude/ref/k.jpg',W=640,H=820,sc=165,cz=-.35,az=((0,0),(45,0),(-45,0),(90,0),(-90,0),(0,-30))); print(round(time.time()-T0))
