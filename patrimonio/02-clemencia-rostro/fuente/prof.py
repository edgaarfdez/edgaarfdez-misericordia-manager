import numpy as np
from geo import *
from scipy.interpolate import RBFInterpolator
from scipy.spatial import cKDTree
PRO={'D':[[(662,775),(667,800),(675,822),(674,845),(667,865),(662,885)],[(657,900),(657,922),(650,940)],[(632,960),(628,980),(631,1000),(630,1030),(620,1060),(600,1085),(577,1102)]],
'E':[[(679,710),(677,727),(672,745)],[(577,870),(578,890),(574,915),(569,940),(562,960),(549,980)]]}
def rs(q,st): q=np.asarray(q,float);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];t=np.linspace(0,s[-1],max(3,int(s[-1]/st)));return np.c_[np.interp(t,s,q[:,0]),np.interp(t,s,q[:,1])]
def fitprof(W,T,anch,zone,L4=None,smooth=None,its=12,wE=.6,sx=None,sc=None,sym=.85,block=None,lines=None,weights=None,step=9,Tm=None,q_=.7):
    PR=lines or PRO;weights=weights or {}
    W=W.copy();n=len(W);Lc={k:v.copy() for k,v in (L4 or {}).items()}
    for it in range(its):
        src=[];dv=[];sm=[];er={}
        for v,pl in PR.items():
            q,z,_=proj(v,W);i,_,_,_=raster(np.c_[q,z],T if Tm is None else Tm,1100,1500);TT=T if Tm is None else Tm;cen=(proj(v,Xw[I['sn']][None])[0][0]+proj(v,Xw[I['irl']][None])[0][0])/2 if v not in 'DE' else None;R,s,tx,ty,k=CAM[v];sc_=np.linalg.norm(R[0])*s
            for po in pl:
                pp=rs(po,step);tg=np.gradient(pp,axis=0);nn=np.c_[-tg[:,1],tg[:,0]];nn/=np.linalg.norm(nn,axis=1)[:,None];nn*=(np.sign(nn[:,:1]+.3*nn[:,1:]) if v in 'DE' else np.sign(((pp-cen)*nn).sum(1))[:,None])
                for p,nr in zip(pp,nn):
                    t=np.arange(-60,61);x=np.clip(np.round(p[0]+nr[0]*t).astype(int),0,1099);y=np.clip(np.round(p[1]+nr[1]*t).astype(int),0,1499);g=i[y,x]>=0
                    if not g.any(): continue
                    j=np.nonzero(g)[0].max()
                    if j==120: continue
                    f=TT[i[y[j],x[j]]][0];mm=-t[j]/sc_
                    if block is not None and block[f]: continue
                    er.setdefault(v,[]).append(mm);dn=R.T@np.array([nr[0],-nr[1],0]);dn/=np.linalg.norm(dn);src.append(W[f]);dv.append(dn*np.clip(mm,-3,3)*q_);sm.append((.5 if v=='D' else .5/wE) if v in 'DE' else .5/weights.get(v,1.))
                    if v in 'DE' and sym>0 and abs((W[f]-sc)@sx)>9: m_=lambda q,c=0:q-2*(((q-sc) if c else q)@sx)*sx; src.append(m_(W[f],1));dv.append(m_(dn)*np.clip(mm,-3,3)*.7*sym);sm.append(1.2)
        if it in(0,its-1): print('perfil',it,{v:(round(float(np.median(x)),2),round(float(np.abs(x).max()),1)) for v,x in er.items()})
        X=np.r_[src,anch];Y=np.r_[dv,0*anch];X,ui=np.unique(X.round(2),axis=0,return_index=True);f=RBFInterpolator(X,Y[ui],kernel='linear',smoothing=np.r_[sm,np.full(len(anch),.3)][ui]);dW=np.zeros_like(W);m=zone>1e-3;dW[m]=f(W[m])*zone[m][:,None]
        # efecto simétrico en ancho: el perfil solo informa del plano medio; se atenúa hacia las comisuras
        if smooth is not None:
            for _ in range(12): dW=.4*dW+.6*(smooth@dW)
        W+=dW
    return W,Lc
