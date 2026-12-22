from geo import *
from scipy.interpolate import RBFInterpolator
import pickle
d=dict(np.load('fit2.npz'));V,F=d['V'],d['F'];lf,cf=pickle.load(open('lm_mesh.pkl','rb'));Ey=pickle.load(open('eyes.pkl','rb'));CVp=pickle.load(open('cvp2.pkl','rb'));Ob=obs()
at=lambda fb,W:(W[fb[0]]*fb[1][...,None]).sum(1)
def ray(v,p):
    R,s,tx,ty,k=CAM[v];a=(p[0]-tx)/s;b=(ty-p[1])/s;Ri=np.linalg.inv(R);return lambda z:np.c_[a*(1-z*k),b*(1-z*k),z]@Ri.T
zs=np.linspace(-1.3,.9,4000)
def hit(v,p,c,R):
    Q=ray(v,p)(zs);r=np.linalg.norm(Q-c,axis=1);ins=np.nonzero(r<R)[0]
    if len(ins)==0: return None
    return Q[ins.max()]   # z mayor = más cerca de la cámara
def rs(q,k): s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];t=np.linspace(0,s[-1],k);return np.stack([np.interp(t,s,q[:,i]) for i in range(q.shape[1])],1)
W=V.copy();LID={}
wv=dict(A=1,B=.7,C=1,G=1,H=1.2,R=.8,D=.5,E=.4)
for s,(a,b) in dict(l=('eLu','eLl'),r=('eRu','eRl')).items():
    c,R,n=Ey[s];R=R+.55;co=('eol','eil') if s=='l' else ('eir','eor');src=[];dst=[]
    for k in(a,b):
        cur={}
        for v in wv:
            if k not in CVp.get(v,{}) : continue
            q=[hit(v,p,c,R) for p in rs(np.array(CVp[v][k],float),30)];q=np.array([x for x in q if x is not None])
            if len(q)>8: cur[v]=q[np.argsort(q[:,0])]
        # referencia: z y y como función de x; mediana ponderada entre vistas
        x0=np.average([q[0,0] for q in cur.values()],weights=[wv[v] for v in cur]);x1=np.average([q[-1,0] for q in cur.values()],weights=[wv[v] for v in cur]);xs=np.linspace(x0,x1,30)
        zz=np.array([np.interp((xs-x0)/(x1-x0),(q[:,0]-q[0,0])/(q[-1,0]-q[0,0]),q[:,2]) for q in cur.values()]);w=np.array([wv[v] for v in cur])
        z=np.average(zz,axis=0,weights=w);print(k,'x',x0.round(1),x1.round(1),{v:(q[0,0].round(1),q[-1,0].round(1),np.abs(zz[i]-z).mean().round(2)) for i,(v,q) in enumerate(cur.items())})
        e=R*R-(xs-c[0])**2-(z-c[2])**2;y=c[1]-np.sqrt(np.maximum(e,4));LID[k]=np.c_[xs,y,z]
    # las comisuras se comparten
    for i in(0,-1): m=(LID[a][i]+LID[b][i])/2;LID[a][i]=m;LID[b][i]=m
    for k in(a,b):
        p=at(cf[k],W);p=p if p[0,0]<p[-1,0] else p;o=1 if p[0,0]<p[-1,0] else -1;t=rs(LID[k],len(p))[::o];src.append(p);dst.append(t-p)
    src=np.concatenate(src);dst=np.concatenate(dst);print(s,'corrección mm med/máx',np.linalg.norm(dst,axis=1).mean().round(2),np.linalg.norm(dst,axis=1).max().round(2))
    D_=np.linalg.norm(W-c,axis=1);far=W[(D_>R+13)&(D_<R+22)][::20]
    # dos pasadas para que la curva embebida coincida
    for it in range(3):
        if it: p=np.concatenate([at(cf[k],W) for k in(a,b)]);t=np.concatenate([rs(LID[k],len(cf[k][0]))[::(1 if at(cf[k],W)[0,0]<at(cf[k],W)[-1,0] else -1)] for k in(a,b)]);src=p;dst=t-p
        f=RBFInterpolator(np.r_[src,far],np.r_[dst,0*far],kernel='linear',smoothing=.05);m=np.linalg.norm(W-c,axis=1)<R+22;W[m]+=f(W[m])*np.clip((R+20-np.linalg.norm(W[m]-c,axis=1))/8,0,1)[:,None]
        e=W-c;r=np.linalg.norm(e,axis=1);i=d['ou']&(r<R)&(e[:,1]<5);W[i]=c+e[i]/r[i][:,None]*R
    p=np.concatenate([at(cf[k],W) for k in(a,b)]);print('   residuo final',np.linalg.norm(t-p,axis=1).mean().round(2))
d['V']=W;np.savez('fit2.npz',**d);n=len(W);e=dict(np.load('fit2e.npz'));e['V'][:n]=W;np.savez('fit2e.npz',**e);pickle.dump(LID,open('lid.pkl','wb'))
