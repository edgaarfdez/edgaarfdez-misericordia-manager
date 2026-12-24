import numpy as np,pickle
from geo import *
from matplotlib.path import Path
import scipy.sparse as sp,pypardiso
from scipy.sparse.csgraph import connected_components as cc
from scipy.interpolate import UnivariateSpline
d=dict(np.load('fit3.npz'));V,F,UV=d['V'],d['F'],d['UV'];mp=d['mp'];ou=d['ou'].astype(bool);lf,cf=pickle.load(open('lm_mesh.pkl','rb'));n0=len(V);V1=np.load('fit2s.npz')['V']
sx=np.load('fit1.npz')['sx']
at=lambda fb,W:(W[fb[0]]*fb[1][...,None]).sum(1)
# --- curvas medidas: triangulación directa de cada curva en las vistas (la malla solo da el valor inicial)
from scipy.optimize import least_squares
CVp=conv(CV)
WV=dict(A=1,B=.8,C=1,G=1,H=1,R=.9,D=.8,E=.5)
def rs(q,k): s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];t=np.linspace(0,s[-1],k);return np.stack([np.interp(t,s,q[:,i]) for i in range(q.shape[1])],1)
def cl(q,poly):
    a,b=poly[:-1],poly[1:];ab=b-a;t=np.clip(((q[:,None]-a)*ab).sum(2)/(ab**2).sum(1),0,1);c=a+t[...,None]*ab;dd=np.linalg.norm(q[:,None]-c,axis=2);j=dd.argmin(1);k=np.arange(len(q));e=ab[j]/np.linalg.norm(ab[j],axis=1)[:,None];end=((j==0)&(t[k,0]==0))|((j==len(a)-1)&(t[k,-1]==1));return c[k,j],np.c_[-e[:,1],e[:,0]],end
K=21;Ob=obs();ini={k:rs(at(cf[k],V1),K) for k in('lUo','lUi','lLi','lLo')}
for k in ini:
    if ini[k][0,0]>ini[k][-1,0]: ini[k]=ini[k][::-1]
for k in ini:
    from scipy.signal import medfilt
    ini[k]=np.stack([medfilt(ini[k][:,i],5) for i in range(3)],1)
ini['lLi']=ini['lUi']*.62+ini['lLo']*.38;ini['lLi'][:,1]=ini['lUi'][:,1]*.6+ini['lLo'][:,1]*.4
C0,C1=Xw[I['ml']],Xw[I['mr']];print('comisuras BA',C0.round(1),C1.round(1))
for k in ini:   # extremos en las comisuras trianguladas
    q=ini[k];t=(q-q[0])@(q[-1]-q[0])/((q[-1]-q[0])@(q[-1]-q[0]));ini[k]=q+(C0-q[0])*(1-t)[:,None]+(C1-q[-1])*t[:,None]
ks=list(ini);X0=np.concatenate([ini[k] for k in ks])
for k in ks: print(k,[v for v in CVp if k in CVp[v]])
def res(x):
    X=x.reshape(4,K,3);o=[]
    for i,k in enumerate(ks):
        for v in CVp:
            if k in CVp[v]:
                p=proj(v,X[i])[0];c,nn,end=cl(p,np.array(CVp[v][k],float));sc=np.linalg.norm(CAM[v][0][0])*CAM[v][1];o.append(((p-c)*nn).sum(1)*(~end)/sc*WV[v])
        d2=X[i][:-2]-2*X[i][1:-1]+X[i][2:];d3=np.diff(d2,axis=0);o.append(d3.ravel()*(2.2 if k in('lLo','lUo') else 1.1));o.append((np.diff(X[i][:,0])-np.diff(X[i][:,0]).mean())*1.2);o.append((X[i][:,1]-X0.reshape(4,K,3)[i][:,1])*.02);o.append((X[i]-X0.reshape(4,K,3)[i])[:, [0,2]].ravel()*.01)
    for v,xm in(('D',655.),('E',672.)):
        p=proj(v,X[0])[0];sc=np.linalg.norm(CAM[v][0][0])*CAM[v][1];o.append(np.maximum(0,p[:,0]-xm)/sc*1.5)
        
    tt=np.sin(np.pi*np.linspace(0,1,K));o.append((X[0][:,1]-X[1][:,1]+1.2*tt)*.8);o.append((X[3][:,1]-X[2][:,1]-1.0*tt)*.25)
    for e,kk in((0,'ml'),(-1,'mr')):
        o.append(((X[:,e]-(C0 if e==0 else C1))*6).ravel())
    # simetría suave de profundidad
    return np.concatenate(o)
r=least_squares(res,X0.ravel(),loss='soft_l1',f_scale=1.,max_nfev=300);X=r.x.reshape(4,K,3);print('coste',r.cost.round(2));L4={k:X[i] for i,k in enumerate(ks)}
for e in(0,-1):
    m=np.mean([L4[k][e] for k in ks],0)
    for k in ks: L4[k][e]=m
for i,k in enumerate(ks):
    for v in CVp:
        if k in CVp[v]: p=proj(v,X[i])[0];c,nn,end=cl(p,np.array(CVp[v][k],float));sc=np.linalg.norm(CAM[v][0][0])*CAM[v][1];print(k,v,'mm',(np.abs(((p-c)*nn).sum(1)[~end]).mean()/sc).round(2),end=' | ')
print();print('sección central: Uo',L4['lUo'][10].round(1),'Ui',L4['lUi'][10].round(1),'Li',L4['lLi'][10].round(1),'Lo',L4['lLo'][10].round(1));print('comisuras',L4['lUo'][0].round(1),L4['lUo'][-1].round(1))
pickle.dump(L4,open('lip4.pkl','wb'))
