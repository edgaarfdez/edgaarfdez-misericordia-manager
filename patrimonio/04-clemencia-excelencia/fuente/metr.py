from views import *
import json
X=np.load('final.npz')['X'];N=normals(X,T);res={}
def cont(c):
    cen=-Rc(c)[2]/max(c[6],1e-7);s_=(N*(X-cen)).sum(1);ed=np.concatenate([np.c_[Q[:,i],Q[:,(i+1)%4]] for i in range(4)]);m=(s_[ed[:,0]]<0)!=(s_[ed[:,1]]<0);ed=ed[m];w=s_[ed[:,0]]/(s_[ed[:,0]]-s_[ed[:,1]]);return X[ed[:,0]]*(1-w[:,None])+X[ed[:,1]]*w[:,None]
K=float(np.load('align.npz')['k'])*1000
G_={'ojos':('eLu','eRu','eLl','eRl'),'boca':('lUo','lUi','lLi','lLo'),'nariz':('noL','noR')}
for v,c in C.items():
    r={}
    for g,ks in G_.items():
        d=[]
        for k in ks:
            if k in obs.CV.get(v,{}): 
                P=proj(c,X[CH[k]]);P=resamp(P,2.);d+=list(cKDTree(P).query(resamp(obs.CV[v][k],6))[0]/c[3]*K)
        if d: r[g]=[round(float(np.median(d)),2),round(float(np.percentile(d,90)),2)]
    if obs.SI.get(v): 
        k_=cKDTree(proj(c,cont(c)));d=np.concatenate([k_.query(resamp(q,6))[0] for q in obs.SI[v]])/c[3]*K;r['contorno']=[round(float(np.median(d)),2),round(float(np.percentile(d,90)),2)]
    res[v]=r;print(v,Ro.from_rotvec(c[:3]).as_euler('yxz',degrees=True).round(0),r)
json.dump(res,open('metricas.json','w'),indent=1)
# perfiles D (2012) y E (2015): solo se conserva el contorno medido sobre la foto
o=[]
for v in('D','E'):
    c=C[v];w,h=900,1200;q=np.concatenate(obs.SI[v]+list(obs.CV.get(v,{}).values()));P=proj(c,X);s=1.;a=q.min(0)-120;b=q.max(0)+120;k=min(900/(b-a)[0],1200/(b-a)[1]);cc=c.copy();cc[3]*=k;cc[4:6]=(c[4:6]-a)*k+[(900-(b-a)[0]*k)/2,0]
    g=clay(X,cc,900,1200)
    for q in obs.SI[v]: cv2.polylines(g,[np.round((q-a)*k+[(900-(b-a)[0]*k)/2,0]).astype(np.int32)],False,(0,220,255),4,cv2.LINE_AA)
    for kk,q in obs.CV.get(v,{}).items(): cv2.polylines(g,[np.round((q-a)*k+[(900-(b-a)[0]*k)/2,0]).astype(np.int32)],False,(80,255,80),3,cv2.LINE_AA)
    o.append(g)
cv2.imwrite('perfiles.png',np.hstack(o))
