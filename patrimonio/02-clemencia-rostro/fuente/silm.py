import numpy as np,sys;from geo import *
from prof import PRO,rs
SIp=conv(SI);ALL={'A':SIp['A'],'B':SIp['B'],'C':SIp['C'],'R':SIp['R'],'G':SIp['G'],'H':SIp['H']}
def meas(W,T,neckfree=None,show=True):
    o={}
    for v,po in {**ALL,'D':PRO['D'],'E':PRO['E']}.items():
        q,z,_=proj(v,W);i,_,_,_=raster(np.c_[q,z],T if neckfree is None else T[neckfree],1100,1500);s=np.linalg.norm(CAM[v][0][0])*CAM[v][1];L=[]
        cen=(proj(v,Xw[I['sn']][None])[0][0]+proj(v,Xw[I['irl']][None])[0][0])/2 if v not in 'DE' else None
        for pl in po:
            pp=rs(pl,20)
            if len(pp)<2: continue
            tg=np.gradient(pp,axis=0);nn=np.c_[-tg[:,1],tg[:,0]];nn/=np.linalg.norm(nn,axis=1)[:,None];nn*=(np.sign(nn[:,:1]+.3*nn[:,1:]) if v in 'DE' else np.sign(((pp-cen)*nn).sum(1))[:,None])
            for p,nr in zip(pp,nn):
                t=np.arange(-90,91);x=np.clip(np.round(p[0]+nr[0]*t).astype(int),0,1099);y=np.clip(np.round(p[1]+nr[1]*t).astype(int),0,1499);g=i[y,x]>=0
                if not g.any() or g[-1]: L.append((p.round().tolist(),None));continue
                L.append((p.round().tolist(),round(float(t[np.nonzero(g)[0].max()]/s),1)))
        o[v]=L
    return o
if __name__=='__main__':
    for f in sys.argv[1:]:
        d=np.load(f);W=d['V'];F=d['F'];old=d['old'] if 'old' in d else np.arange(len(W));P=np.load('fit1.npz')['P'];py=np.where(old>=0,P[np.maximum(old,0),1],0);px=np.where(old>=0,P[np.maximum(old,0),0],0);jl=np.interp(px,[60,150,250,330,425,520,600,700,800],[740,935,1040,1095,1110,1095,1040,935,740]);nk=py>jl+25;T=tri(F);nf=~nk[T].any(1)
        print(f);[print('  ',v,[(a[0],a[1],e) for a,e in L]) for v,L in meas(W,T,nf).items()]
