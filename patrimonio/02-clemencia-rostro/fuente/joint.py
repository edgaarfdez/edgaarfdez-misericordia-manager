import numpy as np
from geo import *
from prof import rs
def joint(W,T,Tm,LN,wv,fixed,face,sx,sc,zone,its=12,sig=21.,lam=.035,wsym=.35,wfix=.5,q=.7):
    rng=np.random.default_rng(1);X=W[face];C=[X[0]]
    for _ in range(400):   # centros repartidos (muestreo del más lejano)
        dd=np.min(np.linalg.norm(X[:,None]-np.array(C)[None],axis=2),1);j=dd.argmax()
        if dd[j]<15: break
        C.append(X[j])
    C=np.array(C);K=len(C);phi=lambda P:np.exp(-(np.linalg.norm(P[:,None]-C[None],axis=2)/sig)**2);mir=lambda p,o=1:p-2*((p-(sc if o else 0))@sx)[...,None]*sx
    Ph=phi(W)*zone[:,None];Pf=phi(W[fixed])*zone[fixed][:,None];mj=np.linalg.norm(mir(C)[:,None]-C[None],axis=2).argmin(1);md=np.linalg.norm(mir(C)-C[mj],axis=1)<11
    c=np.zeros((K,3));W0=W.copy();M=np.eye(3)-2*np.outer(sx,sx)
    for it in range(its):
        W=W0+Ph@c;A=[];b=[];er={}
        for v,pl in LN.items():
            p_,z,_=proj(v,W);i,_,_,_=raster(np.c_[p_,z],Tm,1100,1500);R,s,tx,ty,k=CAM[v];s_=np.linalg.norm(R[0])*s;cen=(proj(v,Xw[I['sn']][None])[0][0]+proj(v,Xw[I['irl']][None])[0][0])/2
            for po in pl:
                pp=rs(po,16)
                if len(pp)<2: continue
                tg=np.gradient(pp,axis=0);nn=np.c_[-tg[:,1],tg[:,0]];nn/=np.linalg.norm(nn,axis=1)[:,None];nn*=(np.sign(nn[:,:1]+.3*nn[:,1:]) if v in 'DE' else np.sign(((pp-cen)*nn).sum(1))[:,None])
                for p,nr in zip(pp,nn):
                    t=np.arange(-80,81);x=np.clip(np.round(p[0]+nr[0]*t).astype(int),0,1099);y=np.clip(np.round(p[1]+nr[1]*t).astype(int),0,1499);g=i[y,x]>=0
                    if not g.any() or g[-1]: continue
                    j=np.nonzero(g)[0].max();f=Tm[i[y[j],x[j]]][0];mm=-t[j]/s_;er.setdefault(v,[]).append(mm);dn=R.T@np.array([nr[0],-nr[1],0]);dn/=np.linalg.norm(dn);w=wv.get(v,1.)/(1+(mm/6)**2)/np.sqrt(len(pp)/12)
                    A.append((Ph[f][:,None]*dn[None]).ravel()*w);b.append((mm+dn@(Ph[f]@c))*w)
        if it in(0,its-1): print('conjunto',it,{v:(round(float(np.median(x)),2),round(float(np.percentile(np.abs(x),90)),1)) for v,x in er.items()},'centros',K)
        A=np.array(A);b=np.array(b);N=A.T@A+np.eye(3*K)*lam*len(b)/K;r=A.T@b
        Ff=Pf.T@Pf*wfix**2*60/len(Pf)
        for a in range(3): N[a::3,a::3]+=Ff
        for k_ in np.nonzero(md)[0]:
            for a in range(3):
                e=np.zeros(3*K);e[3*k_+a]+=1;e[3*mj[k_]:3*mj[k_]+3]-=M[a];N+=wsym**2*np.outer(e,e)
        cn=np.linalg.solve(N,r).reshape(K,3);c=c+(cn-c)*q
    return W0+Ph@c
