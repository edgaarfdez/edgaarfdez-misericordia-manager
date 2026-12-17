import numpy as np, cv2 as cv
from scipy.interpolate import RBFInterpolator
from scipy.spatial import Delaunay
from scipy.ndimage import gaussian_filter as gf
from PIL import Image
import json
cv.setNumThreads(2)
def run(n):
 d=np.load(n+'.npz');P,R,c,X,ids=[d[k] for k in ['P','R','c','X','ids']]
 # Se fija la imagen de referencia y se conserva la profundidad ajustada.
 uv=X[0].copy()
 hull=Delaunay(uv)
 y,x=np.mgrid[0:480,0:400]
 pts=np.c_[x.ravel(),y.ravel()]
 valid=(hull.find_simplex(pts)>=0).reshape(x.shape)
 # excluir zonas que incluyen huecos junto a orejas, patillas y barba
 if n=='E':
  cut=np.zeros(x.shape,np.uint8)
  cv.fillPoly(cut,[np.int32([[89,223],[110,92],[205,68],[279,97],[301,165],[303,232],[299,287],[276,333],[249,411],[217,461],[190,461],[154,404],[121,350],[92,283]])],1)
  valid&=cut>0
 zi=RBFInterpolator(uv,P[:,2],smoothing=90)(pts).reshape(x.shape)
 im=[cv.resize(cv.imread(f'{n}/{i}.png',0),(400,480),interpolation=cv.INTER_CUBIC) for i in ids]
 im=[cv.createCLAHE(clipLimit=2.2,tileGridSize=(8,8)).apply(t) for t in im]
 def proj(z,i):
  return (np.stack([x-c[0,4],y-c[0,5],z],-1)@R[i].T+c[i,4:]).astype('f')
 def warp(z,i):
  return cv.remap(im[i],proj(z,i),None,cv.INTER_LINEAR).astype('f')
 # Correspondencia local sobre epipolares de cámaras débiles. Normalización por ventana.
 def mean(a):return cv.GaussianBlur(a,(0,0),4)
 def norm(a):
  b=a-mean(a);return b/np.sqrt(12+mean(b*b))
 ref=norm(im[0].astype('f'))
 anchor=gf(np.histogram2d(uv[:,1],uv[:,0],bins=(480,400),range=((0,480),(0,400)))[0],6)*220
 z=zi.copy();coverage=[]
 for it in range(1):
  num=np.zeros_like(z);den=num.copy();support=den.copy()
  for i in range(1,len(ids)):
   if np.linalg.norm(R[i,:,2])<.11:continue
   offsets=np.arange(-16,17,2)
   scores=np.array([mean(ref*norm(warp(z+h,i))) for h in offsets])
   best=scores.argmax(0);peak=scores.max(0)
   weight=np.maximum(peak-.33,0)**2*((best>0)&(best<len(offsets)-1))*np.minimum(1,np.linalg.norm(R[i,:,2])/.3)
   num+=weight*offsets[best];den+=weight;support+=weight>.012
  ok=(support>=2)&valid
  z+=gf(num*ok,9)/(gf(den*ok,9)+.14+anchor)*.22
  coverage.append(int(ok.sum()))
 # Remuestreo regular solo dentro de la envolvente.
 grid=np.full_like(x,-1);sel=valid&(x%2==0)&(y%2==0)
 grid[sel]=np.arange(sel.sum())
 a,b,e,f=grid[:-2,:-2],grid[:-2,2:],grid[2:,:-2],grid[2:,2:]
 faces=np.array([np.stack(q,-1) for q in [(a,e,b),(b,e,f)]]).reshape(-1,3)
 faces=faces[(faces>=0).all(1)]
 keep,inv=np.unique(faces.ravel(),return_inverse=True)
 V=np.stack([x,y,z],-1)[sel][keep]
 # unidad de estudio, 400 píxeles por unidad, Blender Z arriba
 XYZ=(V-[200,240,0])*[1,-1,1]
 XYZ=XYZ[:,[0,2,1]]*[1,-1,1]/400
 tex=np.c_[(V[:,0]+.5)/400,1-(V[:,1]+.5)/480]
 data=dict(v=XYZ.round(6).tolist(),f=inv.reshape(-1,3).tolist(),uv=tex.round(7).tolist(),cam=[dict(id=int(i),R=r.tolist(),t=(q[4:]+r[:,:2]@([200,240]-c[0,4:])).tolist()) for i,r,q in zip(ids,R,c)])
 data['controls']=[[str(tag),float((u-200)/400),float(-z0/400),float((240-v)/400)] for tag,(u,v),z0 in zip(d['labels'],uv,P[:,2])]
 json.dump(data,open(n+'.json','w'),separators=(',',':'))
 axis=np.array([P[:,0],P[:,1],z[uv[:,1].astype(int),uv[:,0].astype(int)]]).T
 errors=np.linalg.norm((np.c_[uv-c[0,4:],axis[:,2]]@R.transpose(0,2,1)+c[:,None,4:])-X,axis=2)
 print(n,'controls',len(P),'vertices',len(V),'faces',len(faces),'optical support',coverage[-1],valid.sum(),'depth',V[:,2].min(),V[:,2].max(),'median/p90',np.nanpercentile(errors,[50,90]))
 print('per view',np.nanmedian(errors,axis=1))
 np.savetxt(n+'-error.csv',errors,delimiter=',',fmt='%.2f',header=','.join(str(q) for q in ids))
for n in 'EC':run(n)
