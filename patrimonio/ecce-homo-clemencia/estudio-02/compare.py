import numpy as np,json
for name in ['../../patr','.']:
 a=np.load(name+'/E.npz');d=json.load(open(name+'/E.json'))
 mesh=np.array(d['v'])[:,[0,2,1]]*[400,-400,-400]
 from scipy.spatial import cKDTree
 uv=a['X'][0,:56]
 dist,idx=cKDTree(mesh[:,:2]).query(uv-[200,240])
 v=mesh[idx]
 cams=d['cam'][1:7]
 pred=np.stack([v@np.array(k['R']).T+k['t'] for k in cams])
 err=np.linalg.norm(pred-a['X'][1:7,:56],axis=2)
 if name=='../../patr':old=err;ok=dist<2
 else:
  ok&=dist<2
  for mat in [old,err]:
   print(ok.sum(),np.isfinite(mat[:,ok]).sum(),np.nanpercentile(mat[:,ok],[50,90]),np.nanmedian(mat[:,ok],axis=1))
