from geo import *
from scipy.optimize import least_squares
import pickle
d=np.load('fit.npz');V,F=d['V'],d['F'];lf,cf=pickle.load(open('lm_mesh.pkl','rb'));at=lambda fb,W:(W[fb[0]]*fb[1][...,None]).sum(1)
O=obs();out={}
for s,a,b,ir in (('l','eLu','eLl','irl'),('r','eRu','eRl','irr')):
    q=np.r_[at(cf[a],V)[2:-2],at(cf[b],V)[2:-2]];X=Xw[I[ir]];print(s,'iris BA',X.round(1),'párpados',q.mean(0).round(1),'ancho',np.ptp(q,0).round(1))
    q=q[np.linalg.norm(q-np.median(q,0),axis=1)<14];m0=(at(lf["eol"],V)[0]+at(lf["eil"],V)[0])/2 if s=="l" else (at(lf["eor"],V)[0]+at(lf["eir"],V)[0])/2;print("  medio",m0.round(1))
    def f(x):
        c,r=x[:3],x[3];e=np.linalg.norm(q-c,axis=1)-r;g=np.linalg.norm(X-c)-r
        return np.r_[e*1.,(r-12.0)*20,(c-m0-[0,r*.86,3.2])*np.array([4.,.6,5.])]
    r=least_squares(f,np.r_[q.mean(0)+[0,11,0],12.],loss='soft_l1');c,R=r.x[:3],r.x[3];
    # iris: reproyección en las vistas nítidas sobre la esfera
    vs=[v for v in O if ir in O[v] and v in 'ABCGHR'];print('  vistas',vs)
    def g(x):
        n=np.array([x[0],-np.sqrt(max(1e-3,1-x[0]**2-x[1]**2)),x[1]]);p=c+n*(R*.97);return np.concatenate([(proj(v,p[None])[0][0]-O[v][ir])/ (CAM[v][1]*np.linalg.norm(CAM[v][0][0])) for v in vs])
    h=least_squares(g,[0,0],loss='soft_l1');n=np.array([h.x[0],-np.sqrt(1-h.x@h.x),h.x[1]])
    print('  centro',c.round(2),'R',R.round(2),'res mm',np.abs(np.linalg.norm(q-c,axis=1)-R).round(1).tolist());print('  mirada',n.round(3),'error iris mm',np.abs(h.fun).round(1).tolist());out[s]=(c,R,n)
out=pickle.load(open('eyes_final.pkl','rb'))
ang=np.degrees(np.arccos(out['l'][2]@out['r'][2]));print('convergencia',ang)
pickle.dump(out,open('eyes.pkl','wb'))
# párpados asentados sobre el globo
from scipy.interpolate import RBFInterpolator
from R import *
import scipy.sparse as sp,pypardiso
ou=d['ou'];n=len(V);W=V.copy()
for s,a,b in (('l','eLu','eLl'),('r','eRu','eRl')):
    c,R,_=out[s];q=np.r_[at(cf[a],W)[1:-1],at(cf[b],W)[1:-1]];q=q[np.linalg.norm(q-np.median(q,0),axis=1)<14];e=q-c;r=np.linalg.norm(e,axis=1);dv=e/r[:,None]*(R+.55-r)[:,None];print(s,'ajuste párpado mm med/máx',np.abs(R+.55-r).mean().round(2),np.abs(R+.55-r).max().round(2))
    dr=np.linalg.norm(W-c,axis=1);far=W[(dr>R+10)&(dr<R+.5)][::25];f=RBFInterpolator(np.r_[q,far],np.r_[dv,0*far],kernel='linear',smoothing=.3);m=(dr<R+.5);W[m]+=f(W[m])*np.clip((R+16-dr[m])/8,0,1)[:,None]
    # nada del exterior dentro del globo
    for _ in range(3):
        e=W-c;r=np.linalg.norm(e,axis=1);i=ou&(r<R+.5)&(e[:,1]<4);W[i]=c+e[i]/r[i][:,None]*(R+.5)
D=dict(d);D['V']=W;np.savez('fit2.npz',**D)
# globos
def ball(c,R,n,k=48):
    a=n/np.linalg.norm(n);x=np.cross([0,0,1.],a);x/=np.linalg.norm(x);z=np.cross(a,x);P_=[];Q=[]
    for i in range(k+1):
        t=np.pi*i/k
        for j in range(2*k): p=np.pi*j/k;P_.append(c+R*(np.cos(t)*a+np.sin(t)*(np.cos(p)*x+np.sin(p)*z)))
    for i in range(k):
        for j in range(2*k): Q.append((i*2*k+j,i*2*k+(j+1)%(2*k),(i+1)*2*k+(j+1)%(2*k),(i+1)*2*k+j))
    return np.array(P_),np.array(Q)
Vs,Fs=[W],[F];o=n
for s in 'lr': p,q=ball(*out[s]);Vs.append(p);Fs.append(q[:,::-1]+o);o+=len(p)
np.savez('fit2e.npz',V=np.concatenate(Vs),F=np.concatenate(Fs))
