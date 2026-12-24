# recoloca los anillos interiores (párpado y boca) y calcula globos oculares e iris
from fit import *
fz=np.load('fit.npz');C={str(v):c for v,c in zip(fz['Vw'],fz['C'])};V=fz['V'].copy();XP=float(fz['XP'])
# cráneo sin datos fotográficos: óvalo anatómico de la base, con transición suave
_f=(V0[:,1]<-20)&(V0[:,2]>610)&(V0[:,2]<800)&(np.abs(V0[:,0])<78);_c=V0[_f].mean(0);_A,*_=np.linalg.lstsq(np.c_[V0[_f]-_c,np.ones(_f.sum())],V[_f],rcond=None);_sg=np.diag([_A[0,0],_A[1,1],_A[2,2]]);_m=V[_f].mean(0);Vb=(V0-_c)@_sg+_m;Vb[:,0]+=XP-((V0[:,0]*0-_c[0])@np.array([1.]*n)/n*_sg[0,0]+_m[0]) if 0 else 0
Vb[:,0]=XP+V0[:,0]*_A[0,0];_ss=lambda a,lo,hi:(lambda t:t*t*(3-2*t))(np.clip((a-lo)/(hi-lo),0,1))
from scipy.sparse import csr_matrix
import scipy.sparse.linalg as sla
_e=np.unique(np.sort(np.concatenate([F[:,[i,(i+1)%4]] for i in range(4)]),1),axis=0);_G=sp.coo_matrix((np.ones(2*len(_e)),(np.r_[_e[:,0],_e[:,1]],np.r_[_e[:,1],_e[:,0]])),(n,n)).tocsr();_G=sp.diags(1/np.asarray(_G.sum(1)).ravel())@_G
# desplazamiento biarmónico: fijo donde hay fotos, libre en sien/oreja, base en la coronilla
_d=V-Vb;_free=((V[:,2]>70)|((V[:,1]>32)&(V[:,2]>-35)))
_cr=(V[:,2]>150)|((V[:,1]>120)&(V[:,2]>-10));_wf=np.where(_cr,.02,np.where(_free,1e-4,10.));_fh=(np.abs(V[:,0]-XP)<30)&(V[:,2]>58)&(V[:,2]<72)&(V[:,1]<20);_ty=_d[_fh,1].mean();print('frente vs base',_d[_fh].mean(0).round(1));_t=np.where(_cr[:,None],np.array([0,_ty*.85,0]),_d)
_L=sp.identity(n)-_G;_M=(_L.T@_L+sp.diags(_wf)).tocsc();_d=np.c_[[sla.spsolve(_M,_wf*_t[:,k]) for k in range(3)]].T
V=np.where(_free[:,None],Vb+_d,V)
print('escala del cráneo base',np.diag(_sg).round(2))
e=np.unique(np.sort(np.concatenate([F[:,[i,(i+1)%4]] for i in range(4)]),1),axis=0);adj=[set() for _ in range(n)]
for a,b in e: adj[a].add(b);adj[b].add(a)
def layers(ring,outer,k):
    seen=set(ring);cur=list(ring);out=[]
    bad=set(outer)
    for _ in range(k):
        nx=[]
        for i in cur:
            q=[j for j in adj[i] if j not in seen and j not in bad];
            if not q: nx.append(None);continue
            nx.append(q[0])
        seen|={j for j in nx if j is not None};assert None not in nx,(k,);out.append(nx);cur=nx
    return out
IR={'L4':((255,485),(643,505)),'L6':((238,388),(682,405)),'L5':(None,(505,450)),'A':((368,365),(688,410)),'C':((393,217),(717,297)),'R':(None,(375,318))}
idir=lambda z:np.array([np.sin(z[0])*np.cos(z[1]),-np.cos(z[0])*np.cos(z[1]),np.sin(z[1])])
def ojos(PL,PR):   # globos simétricos, mirada conjugada
    MX=np.array([-1.,1,1]);C2=np.array([2*XP,0,0]);wt=lambda P:np.clip(np.sin(np.pi*(P[:,0]-P[:,0].min())/np.ptp(P[:,0])),0,1)**1.5
    def f(z,full=False):
        cs=[z[:3],z[:3]*MX+C2];g=[z[4:6]+[z[6],0],z[4:6]-[z[6],0]];r=[];I=[]
        for P,c in((PL,cs[0]),(PR,cs[1])): a=np.linalg.norm(P-c,axis=1)-z[3]-.35;r.append(np.where(a<0,a*3,a)*wt(P)*.8)
        for v,p in IR.items():
            for k in(0,1):
                if p[k] is not None: b=(proj(C[v],(cs[k]+z[3]*idir(g[k]))[None])[0]-p[k])/C[v][3];r.append(b*1.2);I.append((v,'DI'[k],round(float(np.linalg.norm(b)),2)))
        return I if full else np.concatenate(r+[[(z[3]-17.2)*2,z[6]*140]])
    s=least_squares(f,np.r_[PL.mean(0)+[0,16,0],19.,0,0,0],loss='soft_l1').x;print('globo',s[:4].round(2),'mirada',np.degrees(s[4:]).round(1),'iris mm',f(s,True));return s,MX,C2
# exterior del anillo 1055 = hacia el borde 0; exterior del 474 = hacia bermellón
def outer_of(ring,ref):  # vecinos del anillo más cercanos a ref por BFS
    import collections
    D={i:0 for i in ref};q=collections.deque(ref)
    while q:
        x=q.popleft()
        if D[x]>8: continue
        for y in adj[x]:
            if y not in D: D[y]=D[x]+1;q.append(y)
    rs=set(ring);return {y for i in ring for y in adj[i] if y not in rs and D.get(y,99)<D.get(i,99)}
EY=[];GZ=[];_s,_M,_C=ojos(V[R1],V[m_(R1)])
for ring,rim in((R1,R0_),(m_(R1),m_(R0_))):
    P=V[ring];k_=len(EY);GZ.append(np.degrees(_s[4:6]+np.array([_s[6],0])*(1-2*k_)))
    c=_s[:3] if k_==0 else _s[:3]*_M+_C;Rg=_s[3];EY.append((c,Rg));L=layers(ring,outer_of(ring,rim),3)
    m=P.mean(0)
    for k,l in enumerate(L):
        for i,j in zip(ring,l):
            d=V[i]-c;d/=np.linalg.norm(d);ax=(V[i]-m);ax/=np.linalg.norm(ax);ang=.10*(k+1)   # se desliza por detrás del párpado, pegado al globo
            q=d+ang*ax;q/=np.linalg.norm(q);V[j]=c+q*(Rg+.25+.15*(k==2))
RI_=list(RI);L=layers(RI_,outer_of(RI_,RV),5);P=V[RI_];mz=P.mean(0);x0,x1=P[:,0].min(),P[:,0].max()
up=set(H['m'][0].tolist())
for k,l in enumerate(L):
    for i,j in zip(RI_,l):
        t=(V[i,0]-x0)/(x1-x0);h=np.sin(np.pi*np.clip(t,0,1))**.6;sg=1 if i in up else -1
        off=np.array([-(t-.5)*.6*k*0,1.3+2.0*k,sg*h*(.15+1.1*k-.0*k)]);
        if k==0: off=np.array([0,1.2,sg*h*.0])
        V[j]=V[i]+off
for sd,(lay,c0) in enumerate(((NOS[0],395),(NOS[1],int(mir[395])))):
    rim=NRIM[sd];A_=np.c_[V0[rim],np.ones(len(rim))];Af=np.linalg.lstsq(np.r_[A_,np.c_[V0[rim]+[0,0,4],np.ones(len(rim))]],np.r_[V[rim],V[rim]+[0,1.6,3.6]],rcond=None)[0];m=V[rim].mean(0)
    dv=np.array([0,.42,.91])
    for L_,sh,dp in((lay[1],.86,2.6),(lay[0],.62,6.5),({c0},0,8.5)):
        for j in L_: q=np.r_[V0[j],1]@Af;q=q-dv*((q-m)@dv);mm_=m-dv*(m@dv)*0;p=m+(q-m+dv*((m-m)@dv))*0;r_=(np.r_[V0[j],1]@Af)-m;r_-=dv*(r_@dv);V[j]=m+r_*sh+dv*dp
np.savez('cage_post.npz',V=V,eye=np.array([np.r_[c,r] for c,r in EY]))
np.savez('eyes.npz',c=np.array([c for c,_ in EY]),r=np.array([r for _,r in EY]),g=np.array(GZ))
