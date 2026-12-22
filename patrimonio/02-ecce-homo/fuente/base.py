from cam import *
from casco import malla,filas,c as CC
from sup import poisson,ver,limpia
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix,diags
def lap(F,n):
    i=np.r_[F[:,0],F[:,1],F[:,2],F[:,1],F[:,2],F[:,0]];j=np.r_[F[:,1],F[:,2],F[:,0],F[:,0],F[:,1],F[:,2]]; A=coo_matrix((np.ones(len(i)),(i,j)),(n,n)).tocsr(); A.data[:]=1; return diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
def normv(V,F):
    n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); N=np.zeros_like(V); [N.__setitem__((slice(None),c),N[:,c]+np.bincount(F[:,i],n[:,c],len(V))) for i in range(3) for c in range(3)]; return N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-12)
IMG={}
def foto(k):
    if k not in IMG: IMG[k]=cv2.imread(f'ref/{k}.jpg')
    return IMG[k]
# zonas de cada foto tapadas por cordones, peana, mano o visera (leídas a mano, px de la foto)
def libre_(k,u):
    x,y=u[:,0],u[:,1]
    if k=='P1130680': return y<4030
    if k=='P1130681': return y<4100
    if k=='P1130685': return (y>np.interp(x,[0,1300,2200,2900],[1900,1930,1960,1960]))&(y<np.interp(x,[0,500,1300,1800,2300,2950],[3350,3260,3080,2960,2760,2560]))
    if k=='P1130684': return (y>np.interp(x,[0,1700,2000,2750],[2320,2350,2340,2240]))&(y<np.interp(x,[0,1000,1700,2200,2500,3000],[3650,3490,3380,3190,2980,2830]))
    return np.ones(len(u),bool)
def muestra(k,V,N,s,im=None,esf=0,tolv=.02,cosm=.15):
    """color fotográfico, coseno y visibilidad de cada punto en la vista k"""
    im=foto(k) if im is None else im; u,z=proy(k,V); C=centro(k); d=C-V; L=np.linalg.norm(d,axis=1); d/=L[:,None]; cs=(d*N).sum(1); H,W=im.shape[:2]; ok=(z>0)&(cs>cosm)&(u[:,0]>2)&(u[:,1]>2)&(u[:,0]<W-3)&(u[:,1]<H-3)&libre_(k,u); i=np.where(ok)[0]; o=V[i]+N[i]*tolv*.5+d[i]*tolv; q=s.cast_rays(o3d.core.Tensor(np.c_[o,d[i]].astype(np.float32)))['t_hit'].numpy(); ok[i[np.isfinite(q)]]=False
    col=np.zeros((len(V),im.shape[2] if im.ndim==3 else 1),np.float32); m=np.where(ok)[0]; 
    for a in range(0,len(m),30000): b=m[a:a+30000]; g=cv2.remap(im,u[b,0].astype(np.float32)[:,None],u[b,1].astype(np.float32)[:,None],cv2.INTER_LINEAR); col[b]=g.reshape(len(b),-1)
    return col,cs,ok
if __name__=='__main__':
    q=np.load('mvs/puntos5.npz'); X,n=q['X'],q['n']; r=np.load('mvs/casco.npy'); HV,HF=malla(r); hn=normv(HV,HF); hn*=np.sign(((HV-CC)*hn).sum(1))[:,None]
    # fuera los restos sueltos por debajo de la barba y los del hombro
    k=(X[:,2]>-3.05)&~((X[:,2]<-1.75)&((np.abs(X[:,0]+.05)>1.15)|(X[:,1]<-1.35)))&~((X[:,2]<-.9)&(np.abs(X[:,0])>1.35)); X,n=X[k],n[k]
    # densificar el casco
    t=[];tn=[]
    for w in ((1/3,1/3,1/3),(.6,.2,.2),(.2,.6,.2),(.2,.2,.6),(.45,.45,.1),(.1,.45,.45),(.45,.1,.45)): t.append(sum(HV[HF[:,i]]*w[i] for i in range(3))); m=sum(hn[HF[:,i]]*w[i] for i in range(3)); tn.append(m/np.linalg.norm(m,axis=1,keepdims=True))
    t,tn=np.vstack(t),np.vstack(tn); dd,_=cKDTree(X).query(t,distance_upper_bound=.3); az=np.degrees(np.abs(np.arctan2(t[:,0],t[:,1]-CC[1]))); keep=(dd>.11)&(t[:,2]>-1.35)&((az>95)|((az>62)&(t[:,2]>.55))|(t[:,2]>1.25)); 
    # no tapar el rostro: se descartan puntos del casco situados por delante de lo medido
    dm=X-CC; rm=np.linalg.norm(dm,axis=1); T2=cKDTree(dm/rm[:,None]); d_,j=T2.query((t-CC)/np.linalg.norm(t-CC,axis=1)[:,None]); keep&=~((d_<.05)&(np.linalg.norm(t-CC,axis=1)>rm[j]-.02)); print('casco',keep.sum(),'medidos',len(X))
    P=np.vstack([X,t[keep]]);Nn=np.vstack([n,tn[keep]]); M,de=poisson(P,Nn,10); c_,nn,_=M.cluster_connected_triangles(); M.remove_triangles_by_mask(np.asarray(c_)!=np.argmax(np.asarray(nn))); M.remove_unreferenced_vertices(); V=np.asarray(M.vertices).copy();F=np.asarray(M.triangles).copy(); print(V.shape)
    dist,_=cKDTree(X).query(V,distance_upper_bound=.3); np.savez('mvs/h0.npz',V=V,F=F,med=dist); ver(V,F,'/home/claude/ref/k.jpg',W=640,H=820,sc=165,cz=-.35,az=((0,0),(45,0),(-45,0),(90,0),(-90,0),(0,-30)))
