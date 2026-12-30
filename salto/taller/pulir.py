# python pulir.py casa horno · repasa la luz por vértice de molduras y marcos: los vértices tapados por el muro salían negros y dejaban manchas
import sys,json,numpy as np
from scipy.spatial import cKDTree
nom,h=sys.argv[1:3];d=json.load(open(f'{h}/{nom}.json'));B=bytearray(open(f'{h}/{nom}.bin','rb').read())
F=lambda o,n:np.frombuffer(B,'f4',n,o).reshape(-1,3)
# Cortinas: tela de doble cara sobre la misma superficie; la luz se colaba por pliegues alternos. Se toma el nivel tapado del entorno
for p in d['piezas']:
    if p['luz']!='vert' or p['mat']!='lino':continue
    n=p['nv']*3;P=F(p['P'],n).copy();cerca=np.zeros(len(P),bool)
    for w in d['ventanas']:
        if int(w['planta'])!=p['planta']:continue
        g=np.radians(w['g']);dx,dz=P[:,0]-w['x'],-P[:,2]-w['y'];a=np.abs(dx*np.cos(g)+dz*np.sin(g));b=np.abs(-dx*np.sin(g)+dz*np.cos(g));cerca|=(a<w['w']/2+.75)&(b<.55)&(P[:,1]>w['planta']*d['alto']+.0)
    if not cerca.any():continue
    k=np.where(cerca)[0];q,i=cKDTree(P[k]).query(P[k],k=40,distance_upper_bound=.14,workers=-1);ok=np.isfinite(q);i=np.where(ok,i,0)
    for c in 'DE':
        L=F(p[c],n).copy();l=L[k];y=np.where(ok,l[i]@np.array([.21,.72,.07]),np.nan);m=np.nanpercentile(y,42,axis=1);W=(ok&(y<=m[:,None]+1e-6)).astype(float);W[:,0]+=1e-6;L[k]=(l[i]*W[...,None]).sum(1)/W.sum(1,keepdims=True)*1.25;B[p[c]:p[c]+n*4]=L.astype('f4').tobytes()
    print('cortinas',p['planta'],len(k))
for p in d['piezas']:
    if p['luz']!='vert' or p['mat'] not in('blanco','nogal','roble','metal'):continue
    n=p['nv']*3;P,N=F(p['P'],n).copy(),F(p['N'],n).copy();R=.34 if p['mat']=='blanco' else .14;C=.045
    # Se agrupa por celdas de 4,5 cm y orientación: si no, los biseles, llenos de vértices, tapan a los vecinos de verdad
    K=np.c_[np.round(P/C),np.round(N*1.6)].astype(np.int64);_,g=np.unique(K,axis=0,return_inverse=True);g=g.ravel();m=g.max()+1;c1=np.bincount(g,minlength=m)
    med=lambda A:np.stack([np.bincount(g,A[:,k],m)/c1 for k in range(3)],1)
    Q,M=med(P),med(N);M/=np.maximum(np.linalg.norm(M,axis=1,keepdims=True),1e-9);k=min(56,m);q,i=cKDTree(Q).query(Q,k=k,distance_upper_bound=R,workers=-1);ok=np.isfinite(q);i=np.where(ok,i,0);ok&=np.einsum('ijk,ik->ij',M[i],M)>.8
    for c in 'DE':
        T=med(F(p[c],n));y=np.where(ok,T[i]@np.array([.21,.72,.07]),np.nan);u=np.nanpercentile(y,65,axis=1);w=(ok&(y>=u[:,None]-1e-9))*np.exp(-(np.where(ok,q,9)/R)**2);w[:,0]+=1e-6;S=(T[i]*w[...,None]).sum(1)/w.sum(1,keepdims=True)
        # segunda pasada, ya sin valores tapados
        w=ok*np.exp(-(np.where(ok,q,9)/(R*.5))**2);w[:,0]+=1e-6;S=(S[i]*w[...,None]).sum(1)/w.sum(1,keepdims=True);B[p[c]:p[c]+n*4]=S[g].astype('f4').tobytes()
# Marcos y rodapiés anchos: en el mapa de luz ocupaban islas de dos o tres píxeles y salían a manchas. Pasan a luz por vértice, tomada de sus cantos ya limpios
def mete(a):
    while len(B)%4:B.extend(b'\0')
    o=len(B);B.extend(a.tobytes());return o
nuevas=[]
for p in d['piezas']:
    if p['luz']!='mapa' or p['mat']!='blanco':continue
    v=next(q for q in d['piezas'] if q['luz']=='vert' and q['mat']=='blanco' and q['planta']==p['planta']);n=p['nv']*3;P,N,C=(F(p[k],n).copy() for k in 'PNC');U=np.frombuffer(B,'f4',p['nv']*2,p['U']).reshape(-1,2).copy();I=np.frombuffer(B,'u4',p['ni'],p['I']).reshape(-1,3).copy();t=P[I];e=np.stack([t[:,1]-t[:,0],t[:,2]-t[:,1],t[:,0]-t[:,2]],1);alt=np.linalg.norm(np.cross(e[:,0],-e[:,2]),axis=1)/np.linalg.norm(e,axis=2).max(1);f=alt<.24
    if not f.any():continue
    I1=I[f];V=[P,N,C,U]
    for _ in range(8):                                       # tramos de 40 cm como mucho
        t=V[0][I1];l=np.stack([np.linalg.norm(t[:,(i+1)%3]-t[:,i],axis=1) for i in range(3)],1);m=l.max(1)>.4
        if not m.any():break
        g=I1[m];i=l[m].argmax(1);k=np.arange(len(g));a,b,c=g[k,i],g[k,(i+1)%3],g[k,(i+2)%3];u,j=np.unique(np.sort(np.c_[a,b],1),axis=0,return_inverse=True);j=j.ravel()+len(V[0]);V=[np.r_[A,(A[u[:,0]]+A[u[:,1]])/2] for A in V];I1=np.r_[I1[~m],np.c_[a,j,c],np.c_[j,b,c]]
    w,I2=np.unique(I1,return_inverse=True);V=[A[w].astype('f4') for A in V];I2=I2.reshape(-1,3).astype('u4');Pv,Nv=F(v['P'],v['nv']*3).copy(),F(v['N'],v['nv']*3).copy();s=np.unique(np.c_[np.round(Pv/.05),np.round(Nv)].astype(int),axis=0,return_index=True)[1];q,i=cKDTree(Pv[s]).query(V[0],k=40,distance_upper_bound=.4,workers=-1);ok=np.isfinite(q);i=np.where(ok,i,0);W=np.where(ok,np.exp(-(np.where(ok,q,9)/.15)**2),0)*(.03+np.clip(np.einsum('ijk,ik->ij',Nv[s][i],V[1]),0,1)**2)
    r=dict(planta=p['planta'],mat='blanco',luz='vert',nv=len(w),ni=I2.size,P=mete(V[0]),N=mete(V[1]),U=mete(V[3]),C=mete(V[2]),I=mete(I2))
    for c in 'DE':L=F(v[c],v['nv']*3)[s].copy();r[c]=mete(((L[i]*W[...,None]).sum(1)/np.maximum(W.sum(1,keepdims=True),1e-9)).astype('f4'))
    nuevas.append(r);I=I[~f].astype('u4');p['I']=mete(I);p['ni']=int(I.size);print('marcos',p['planta'],int(f.sum()),'triángulos')
d['piezas']=[p for p in d['piezas'] if p['ni']]+nuevas;json.dump(d,open(f'{h}/{nom}.json','w'))
open(f'{h}/{nom}.bin','wb').write(B);print('pulido',nom)
