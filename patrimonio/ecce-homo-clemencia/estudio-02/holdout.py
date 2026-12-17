import json,numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation
for n,i,guide,check in [
 ('E',17,dict(raya=(238,120),cejaI2=(220,188),cejaD=(254,188),irisI=(195,220),irisD=(260,223),ojoI=(175,219),lagrimalI=(212,220),patillaI=(131,243),barbaFinI=(198,399),barbaFinD=(220,399)),dict(nariz=(237,271),alaI=(211,273),tabique=(234,282),bocaI=(198,310),bocaD=(248,313),menton=(222,331))),
 ('E',14,dict(raya=(214,38),cejaI2=(199,118),cejaD=(246,119),irisI=(164,172),irisD=(268,175),ojoI=(140,177),lagrimalI=(193,174),patillaI=(95,267),barbaFinI=(190,457),barbaFinD=(231,464)),dict(nariz=(224,212),alaI=(193,244),tabique=(220,250),bocaI=(180,300),bocaD=(257,302),menton=(219,322))),
 ]:
 data=json.load(open(n+('.json' if i==17 else 'test.json')));a=np.load(n+'.npz')
 pts=np.array(data['v'])[:,[0,2,1]]*[400,-400,-400]
 pos={}
 for tag,u,v,w in data['controls']:
  q=np.array([400*u,-400*w])
  nearest=np.argmin(((pts[:,:2]-q)**2).sum(1));pos[tag]=pts[nearest]
 def predict(x):return Rotation.from_rotvec(x[:3]).as_matrix()[:2,:]*x[3],x[4:]
 def residual(x,s):
  R,t=predict(x)
  return np.array([R@pos[q]+t-v for q,v in s.items()])
 k=2 if n=='E' else 1
 v=a['c'][k];init=np.r_[v[:4],data['cam'][k]['t']]
 x=least_squares(lambda x:residual(x,guide).flatten(),init).x
 R,t=predict(x)
 dist=np.linalg.norm(residual(x,check),axis=1)
 print(n,i,'pose',x.round(2),'error',dist.round(1),'mediana',np.median(dist))
 data['cam'].append(dict(id=i,R=R.tolist(),t=t.tolist()))
 json.dump(data,open(n+'test.json','w'))
