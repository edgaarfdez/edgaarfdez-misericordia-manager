import numpy as np,json;from geo import *;import pickle
from scipy.spatial import cKDTree
d=np.load('fit4.npz');V,T=d['V'],tri(d['F']);L=pickle.load(open('lid.pkl','rb'));L4=pickle.load(open('lip4s.pkl','rb'));br=pickle.load(open('brow.pkl','rb'));CVp=pickle.load(open('cvp2.pkl','rb'));SIp=conv(SI);O=obs();ex=np.load('fit4e.npz');Te=tri(ex['F']);R={}
def pd(p,poly):
    a,b=poly[:-1],poly[1:];ab=b-a;t=np.clip(((p[:,None]-a)*ab).sum(2)/(ab**2).sum(1),0,1);return np.linalg.norm(p[:,None]-(a+t[...,None]*ab),axis=2).min(1)
import cv2
from silm import meas
old=d['old'];P_=np.load('fit1.npz')['P'];py=np.where(old>=0,P_[np.maximum(old,0),1],0);px=np.where(old>=0,P_[np.maximum(old,0),0],0);nk=py>np.interp(px,[60,150,250,330,425,520,600,700,800],[740,935,1040,1095,1110,1095,1040,935,740])+25;SM=meas(V,T,~nk[T].any(1))
for v in ('A','B','C','D','E','G','H','R'):
    s=np.linalg.norm(CAM[v][0][0])*CAM[v][1];r={}
    for nm,ks in(('parpados',('eLu','eLl','eRu','eRl')),('labios',('lUo','lUi','lLi','lLo')),('cejas',('bL','bR'))):
        e=[]
        for k in ks:
            if k in CVp.get(v,{}):
                C=L.get(k,L4.get(k,br.get(k)));p=proj(v,C)[0];q=np.array(CVp[v][k],float);q=np.concatenate([np.linspace(q[i],q[i+1],6) for i in range(len(q)-1)]);e.append(pd(q,p))
        if e: e=np.concatenate(e)/s;r[nm]=[round(float(np.median(e)),2),round(float(np.percentile(e,90)),2)]
    if v!='H':
        m=[x for x in SM[v] if x[1] is not None and (v!='G' or (x[0][0]>560 and x[0][1]<1040)) and (v!='E' or x[0][1]>890)];e=np.array([x[1] for x in m]);r['contorno']=[round(float(np.median(np.abs(e))),2),round(float(np.percentile(np.abs(e),90)),2)]
    R[v]=r;print(v,'px/mm',round(s,2),r)
json.dump(R,open('/home/claude/out/docs/residuos-mm.json','w'),indent=1)
