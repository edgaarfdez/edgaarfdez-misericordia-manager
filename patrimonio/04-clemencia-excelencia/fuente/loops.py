import numpy as np,os
from collections import defaultdict
d=np.load(os.environ.get('CAGE','base.npz'));V,F=d['V'],d['F']
EF=defaultdict(list);NB=defaultdict(set)
for i,f in enumerate(F):
    for a in range(4): p,q=f[a],f[(a+1)%4];EF[(min(p,q),max(p,q))].append(i);NB[p].add(q);NB[q].add(p)
def nxt(p,q):
    if len(NB[q])!=4: return None
    fs=set(EF[(min(p,q),max(p,q))]);adj=set()
    for i in fs: adj|=set(F[i])
    c=[r for r in NB[q] if r!=p and not (set(EF[(min(q,r),max(q,r))])&fs)]
    return c[0] if len(c)==1 else None
def loop(p,q,maxn=200):
    L=[p,q]
    while len(L)<maxn:
        r=nxt(L[-2],L[-1])
        if r is None or r==p: break
        L.append(r)
    closed=r==p if r is not None else False
    if not closed:
        B=[q,p]
        while len(B)<maxn:
            r=nxt(B[-2],B[-1])
            if r is None: break
            B.append(r)
        L=B[:1:-1]+L
    return [int(x) for x in L],closed
if __name__=='__main__':
    mid=[k for k in range(len(V)) if abs(V[k,0])<.01 and V[k,1]<-60]
    # columna central (frente) ordenada
    s=max((k for k in mid if 690<V[k,2]<700),key=lambda k:-V[k,1])
    c=[int(s)];
    # recorre hacia abajo por la superficie
    prev=None
    n=[r for r in NB[s] if abs(V[r,0])<.01];down=min(n,key=lambda r:V[r,2]);L,_=loop(s,down,60);
    print('columna',[(k,V[k].round(1).tolist()[1:]) for k in L[:60]])
    for k in L:
        if 640<V[k,2]<692:
            q=[r for r in NB[k] if abs(V[r,0])>.01]
            if q: R,cl=loop(k,min(q,key=lambda r:V[r,0]));print(k,V[k,1:].round(1),len(R),cl,'xmin',V[R][:,0].min().round(1),'z',V[R][:,2].min().round(1),V[R][:,2].max().round(1),'y',V[R][:,1].min().round(1),V[R][:,1].max().round(1))
    print('ojo');
    col=[0];L,_=loop(0,min((r for r in NB[0] if V[r,2]>V[0,2]+.1),key=lambda r:abs(V[r,0]-V[0,0])),30);print([(k,V[k].round(1).tolist()) for k in L])
    for k in L:
        q=[r for r in NB[k] if r not in L]
        if q and 725<V[k,2]<750: R,cl=loop(k,q[0]);print(k,V[k].round(1),len(R),cl,'x',V[R][:,0].min().round(1),V[R][:,0].max().round(1),'z',V[R][:,2].min().round(1),V[R][:,2].max().round(1),'y',V[R][:,1].min().round(1),V[R][:,1].max().round(1))
