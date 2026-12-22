from color import *
from scipy.optimize import minimize
CAP=['P1130680','P1130681','P1130619','P1130624','P1130625','P1130685','P1130684','DSC0285','DSC0286']
def ganancias(C,vis,peso=lambda k:1):
    """equilibrio conjunto (log) entre vistas por canal"""
    n=len(vis); G=np.ones((n,3)); 
    for ch in range(3):
        A=[];b=[]
        for i in range(n):
            for j in range(i):
                a,c=vis[i],vis[j]; m=C[a][2]&C[c][2]&(C[a][1]>.35)&(C[c][1]>.35); x,y=C[a][0][m],C[c][0][m]; g=(x.max(1)<.85)&(y.max(1)<.85)&(x.mean(1)>np.percentile(x.mean(1),55) if m.sum()>500 else False)
                if m.sum()<500 or g.sum()<300: continue
                r=np.log(np.maximum(x[g,ch],1e-5)/np.maximum(y[g,ch],1e-5)); l=np.zeros(n); w=np.sqrt(min(g.sum(),50000)/50000)/(.1+np.percentile(r,75)-np.percentile(r,25)); l[i]=w;l[j]=-w; A.append(l);b.append(-np.median(r)*w)
        # blanco: media de las tomas Panasonic de la capilla
        l=np.array([1. if k.startswith('P11306') and k!='P1130668' else 0 for k in vis]); A.append(l*3); b.append(0); G[:,ch]=np.exp(np.linalg.lstsq(np.array(A),np.array(b),rcond=None)[0])
    return {k:G[i] for i,k in enumerate(vis)}
if __name__=='__main__':
    d=np.load('mvs/h1.npz'); V,F,org=d['V'],d['F'],d['org']; L=lap(F,len(V)); Vs=taubin(V,L,np.ones(len(V)),60); Vl=taubin(Vs,L,np.ones(len(V)),250); N=normv(Vl,F); s=escena(Vl,F); C={}
    for k in VIS: LIN.clear(); C[k]=muestra(k,Vl,N,s,lineal(k))
    G=ganancias(C,VIS); [print(k,G[k].round(2)) for k in VIS]
    def mezcla(vs,p=2,rob=True):
        S_=np.stack([np.where((C[k][2]&(C[k][0].max(1)<.93))[:,None],C[k][0]*G[k],np.nan) for k in vs]); w=np.stack([np.where(C[k][2],np.clip(C[k][1],.02,1)**p,0) for k in vs]); 
        with np.errstate(all='ignore'):
            lu=np.nanmean(S_,2); md=np.nanpercentile(lu,40,axis=0); w=w*np.exp(-np.maximum(np.log(lu/md),0)**2/.05)  # rechaza brillos dependientes de la vista
        w=np.nan_to_num(w); S_=np.nan_to_num(S_); den=w.sum(0); return (S_*w[...,None]).sum(0)/np.maximum(den,1e-9)[:,None],den
    col,den=mezcla(CAP); y=col.mean(1); 
    # foco: dirección que mejor explica la piel
    piel=(den>.2)&(y>np.percentile(y[den>.2],62))&(org==0)&(V[:,1]>-.6); I=np.random.default_rng(0).choice(np.where(piel)[0],20000)
    base=(den>.2)&(org==0)&(V[:,1]>-.5)&(V[:,2]>-.6)&(V[:,2]<1.0)&(np.abs(V[:,0])<1.0); J=np.random.default_rng(1).choice(np.where(base)[0],25000)
    def sombra(l,I): 
        r=np.c_[Vl[I]+N[I]*.02,np.broadcast_to(l,(len(I),3))].astype(np.float32); return ~np.isfinite(s.cast_rays(o3d.core.Tensor(r))['t_hit'].numpy())
    best=(9,)
    for a in np.radians(np.arange(-70,71,7)):
        for e in np.radians(np.arange(-20,80,7)):
            l=np.array([np.sin(a)*np.cos(e),np.cos(a)*np.cos(e),np.sin(e)]); sh=np.clip(N[J]@l,0,1)*sombra(l,J); A=np.c_[np.ones(len(J)),sh]; w=np.ones(len(J))
            for _ in range(8): c=np.linalg.lstsq(A*w[:,None],y[J]*w,rcond=None)[0]; r=y[J]-A@c; w=1/np.sqrt(1+(r/(.15*np.median(y[J])))**2)
            q=np.mean(np.minimum(np.abs(r),.5*np.median(y[J])))/np.median(y[J]); 
            if q<best[0] and c[1]>0: best=(q,np.degrees(a),np.degrees(e),c)
    print('foco: residuo %.3f azimut %.0f elevación %.0f'%best[:3],best[3]); a,e=np.radians(best[1]),np.radians(best[2]); l=np.array([np.sin(a)*np.cos(e),np.cos(a)*np.cos(e),np.sin(e)]); sh=np.clip(N@l,0,1); vz=sombra(l,np.arange(len(V))).astype(float)
    for _ in range(6): vz=L@vz
    E=best[3][0]+best[3][1]*sh*vz; np.savez('mvs/luz.npz',l=l,c=best[3],G=np.array([G[k] for k in VIS]),k=VIS); alb=col/np.maximum(E,best[3][0]*.8)[:,None]; np.savez('mvs/col2.npz',col=col.astype(np.float32),alb=alb.astype(np.float32),den=den.astype(np.float32),E=E,Vl=Vl,Vs=Vs)
    show=np.clip(alb/np.percentile(alb[piel],80)*.75,0,1)**(1/2.2)*255; ver(Vl,F,'/home/claude/ref/k.jpg',C=show,W=640,H=820,sc=165,cz=-.35,az=((0,0),(45,0),(-45,0),(90,0),(-90,0),(0,-30)))
