import pickle,numpy as np
from geo import *
from scipy.optimize import least_squares
CVp=conv(CV)
CVp['G']['eLu']=np.array([(224,453),(240,436),(259,424),(280,418),(303,415),(325,416),(345,421),(362,434),(378,449)],float)
CVp['D']['eLu']=np.array([(436.5,501),(450.6,493),(466.5,486.6),(498,480),(533,477),(552,486)],float)
CVp['G']['eRu']=np.array([(597,461),(617,452),(638,446),(665,442),(690,447),(703,455),(712,468)],float)
IR=dict(l=dict(A=(385,406),B=(445,404),C=(319,323),D=(518,505),G=(301,440)),r=dict(A=(724,451),C=(579.5,391.5),G=(669,467),H=(456,441.5),R=(449,395.5)))
def ray(v,p):
    R,s,tx,ty,k=CAM[v];a=(p[0]-tx)/s;b=(ty-p[1])/s;Ri=np.linalg.inv(R);o=np.array([0,0,1/k])@Ri.T if False else None
    f=lambda z:np.array([a*(1-z*k),b*(1-z*k),z])@Ri.T
    p0,p1=f(-1.3),f(.9);d=p1-p0;return p0,d/np.linalg.norm(d)
def hit(p0,d,c,R):   # intersección más próxima a la cámara (la cámara queda hacia +d); suave fuera de la esfera
    m=p0-c;b=m@d;q=b*b-(m@m-R*R);t=-b+np.sqrt(max(q,0));return p0+d*t,min(q,0)
def rs(q,k): s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];t=np.linspace(0,s[-1],k);return np.stack([np.interp(t,s,q[:,i]) for i in range(2)],1)
W=dict(A=1,B=.7,C=1,G=1,H=1,R=.8,D=.5)
out={};pt=dict(l=('eLu','eLl','eol','eil'),r=('eRu','eRl','eir','eor'))
for s,(ku,kl,co,ci) in pt.items():
    RY={k:{v:[ray(v,p) for p in rs(np.array(CVp[v][k],float),22)] for v in W if k in CVp.get(v,{})} for k in(ku,kl)};IRY={v:ray(v,p) for v,p in IR[s].items()};mid=(Xw[I[co]]+Xw[I[ci]])/2;Rr=12.
    def ev(c,full=False):
        o=[];info={}
        for k in RY:
            Z=[];ws=[];nm=[]
            for v in RY[k]:
                h=[hit(p0,d,c,Rr+.55) for p0,d in RY[k][v]];P=np.array([a for a,_ in h]);bad=sum(-b for _,b in h);o.append(.05*np.sqrt(bad+1e-9));Z.append(P);ws.append(W[v]);nm.append(v)
            xs=np.linspace(max(np.percentile(P[:,0],8) for P in Z),min(np.percentile(P[:,0],92) for P in Z),12);zz=np.array([np.interp(xs,P[np.argsort(P[:,0]),0],P[np.argsort(P[:,0]),2]) for P in Z]);ws=np.array(ws);m=(zz*ws[:,None]).sum(0)/ws.sum();o+=list(((zz-m)*ws[:,None]/np.sqrt(12)*1.6).ravel());info[k]={a:round(float((q-m).mean()),2) for a,q in zip(nm,zz)}
        J=np.array([hit(*IRY[v],c,Rr*.985)[0] for v in IRY]);w=np.array([W[v] for v in IRY]);mj=(J*w[:,None]).sum(0)/w.sum();o+=list(((J-mj)*w[:,None]*.9).ravel());info['iris']={v:np.round(q-mj,1).tolist() for v,q in zip(IRY,J)}
        o+=list((c-(mid+[0,8.5,1.0]))*np.array([.35,.12,.06]));return (o,mj,info) if full else np.array(o)
    best=min((least_squares(ev,mid+[0,y,z],loss='soft_l1',f_scale=.7) for y in(6,9,12) for z in(-3,1,5)),key=lambda r:r.cost);c=best.x;o,mj,info=ev(c,True);n=mj-c;n/=np.linalg.norm(n);out[s]=(c,Rr,n);print(s,'medio comisuras',mid.round(1),'centro',c.round(2),'mirada',n.round(3),'coste',round(best.cost,2));[print('   ',k,q) for k,q in info.items()]
old=pickle.load(open('eyes_v1.pkl','rb'));print({s:old[s][0].round(1).tolist() for s in old});pickle.dump(out,open('eyes.pkl','wb'));pickle.dump(CVp,open('cvp2.pkl','wb'))
