import numpy as np, cv2 as cv,json
from scipy.interpolate import RBFInterpolator
from scipy.ndimage import gaussian_filter as blur
from scipy.spatial import Delaunay
cv.setNumThreads(3)
a=np.load('E.npz');P,R,c,X,ids,labels=[a[k] for k in ['P','R','c','X','ids','labels']]
uv=X[0]
# Low confidence on moving silhouettes. Solve again without relying on contours to set camera orientation.
y,x=np.mgrid[:480,:400].astype('f')
xy=np.stack((x,y),-1)
mask=np.zeros((480,400),np.uint8)
cv.fillPoly(mask,[np.int32([[86,188],[84,126],[96,91],[121,63],[153,53],[207,33],[248,57],[276,68],[300,96],[318,143],[310,194],[308,225],[301,270],[301,303],[293,336],[274,391],[245,440],[222,465],[214,464],[207,440],[200,449],[196,465],[188,464],[164,442],[127,394],[104,355],[94,315],[94,265],[90,233]])],1)
valid=(mask>0)&(Delaunay(uv).find_simplex(xy)>=0)
# Remove areas where observations show a dark cavity with no resolved depth.
for contour in [[[174,311],[178,303],[187,298],[195,295],[205,293],[216,294],[228,297],[238,305],[244,315],[233,311],[220,307],[210,306],[199,306],[187,307]],[[188,256],[190,251],[196,247],[200,247],[200,254],[198,258],[193,259]],[[221,251],[225,248],[231,251],[234,257],[232,262],[226,263],[222,259]]]:
 cv.fillPoly(mask,[np.int32(contour)],0)
valid &= mask>0
er=np.linalg.norm(P@R.transpose(0,2,1)+c[:,None,4:]-X,axis=2)
smooth=34+np.nanmedian(er,axis=0)**2*15
smooth[np.isfinite(er).sum(0)<6]+=1400
smooth[56:79]+=450
smooth[79:85]+=1500
smooth[85:]+=35
z=np.zeros_like(x);z[valid]=RBFInterpolator(uv,P[:,2],smoothing=smooth)(xy[valid])
z=blur(z,2)/np.maximum(.00001,blur(valid.astype('f'),2))
z0=z.copy()
im=[cv.resize(cv.imread(f'E/{i}.png'),(400,480),interpolation=cv.INTER_CUBIC) for i in ids]
gray=[cv.cvtColor(p,cv.COLOR_BGR2GRAY).astype('f') for p in im]
def G(q,s):return cv.GaussianBlur(q,(0,0),s)
def project(i,z):return ((xy-c[0,4:])@R[i,:,:2].T+z[:,:,None]*R[i,:,2]+c[i,4:]).astype('f')
def sample(img,p):return cv.remap(img,p,None,cv.INTER_LINEAR)
def normalize(g,s):
 d=g-G(g,s);return d/(G(d*d,s)+16)**.5
def iterate(z,rad,steps,sigma):
 ref=normalize(gray[0],rad)
 estimates=[];supports=[]
 for i in range(1,len(ids)):
  if np.linalg.norm(R[i,:,2])<.13:continue
  p=project(i,z)
  vals=[]
  for h in steps:
   w=normalize(sample(gray[i],p+np.float32(R[i,:,2])*h),rad)
   score=G(w*ref,rad)/(G(w*w,rad)*G(ref*ref,rad)+.01)**.5
   vals.append(score)
  vals=np.stack(vals)
  b=np.argmax(vals,axis=0)
  peak=vals.max(axis=0)
  sel=lambda k:np.take_along_axis(vals,k[None],axis=0)[0]
  l=sel(np.maximum(0,b-1));r=sel(np.minimum(len(steps)-1,b+1))
  offset=steps[b]+.5*(steps[1]-steps[0])*(r-l)/np.maximum(2*peak-l-r,.0001)
  wt=np.clip((peak-.45)*2,0,1)**2*(b>0)*(b<len(steps)-1)
  estimates.append(offset);supports.append(wt)
 W=np.stack(supports);D=np.stack(estimates)
 m=(D*W).sum(0)/(W.sum(0)+.12)
 for _ in range(3):
  weights=W/(1+((D-m)/(steps[-1]*.35))**2)
  m=(D*weights).sum(0)/(weights.sum(0)+.05)
 use=valid&((weights>.045).sum(0)>=2)
 wk=use*weights.sum(0)
 print(rad,use.sum(),np.percentile(m[use],[10,50,90]))
 return z+G(m*wk,sigma)/(G(wk,sigma)+.18)*.20,use
for s,d,h,k in [(5,18,2,6),(3,12,1,5)]:
 z,support=iterate(z,s,np.arange(-d,d+1,h,dtype='f'),k)
# Estimate lighting from the low-frequency geometry. Refine gradients using cross-view differences in log luminance.
# Suppress albedo shared by all observations. Reject clipping and robustly downweight cast shadow or misregistration.
from scipy.fft import dctn,idctn
def grads(z):return np.stack(np.gradient(z)[::-1],2)
def normals(z):
 g=grads(z)
 a=np.dstack((-g,np.ones_like(z)))
 return a/np.linalg.norm(a,axis=2,keepdims=True)
def integrate(g,ref,radius):
 d=g-grads(ref)
 u,v=d[:,:,0],d[:,:,1]
 u=.5*(u[:,1:]+u[:,:-1]);v=.5*(v[1:,:]+v[:-1,:])
 rhs=np.pad(u,((0,0),(1,0)))-np.pad(u,((0,0),(0,1)))+np.pad(v,((1,0),(0,0)))-np.pad(v,((0,1),(0,0)))
 f=lambda n:2-2*np.cos(np.pi*np.arange(n)/n)
 return ref+idctn(dctn(rhs,norm='ortho')/(1/radius**2+f(480)[:,None]+f(400)),norm='ortho')
def photometric(z):
 N=normals(z)
 skin=valid&(y<287)&(y>98)&(gray[0]>92)&(gray[0]<230)
 shots=[];L=[];weights=[]
 for i in [0,1,2,3,4,6,7]:
  p=project(i,z)
  intensity=sample(gray[i],p)
  if i:
   # Correct only residual alignment for light estimation, never change the silhouette with this flow.
   def feat(a):return np.uint8(np.clip(128+normalize(a,4)*38,0,255))
   flow=cv.calcOpticalFlowFarneback(feat(gray[0]),feat(intensity),None,.5,3,17,4,7,1.5,0)
   intensity=sample(gray[i],sample(p,xy+np.clip(flow,-8,8)))
  t=np.log(6+intensity)
  ok=skin&(intensity>24)&(intensity<242)
  A=np.c_[N[ok],np.ones(ok.sum())];b=t[ok];w=np.ones(len(b))
  for j in range(5):
   l=np.linalg.lstsq(A*w[:,None],b*w,rcond=None)[0]
   w=1/(1+((A@l-b)/.20)**2)**.5
  print(ids[i],l.round(2))
  L.append(l[:3]);shots.append(t)
  weights.append(np.clip((intensity-12)/32,0,1)*np.clip((253-intensity)/30,0,1))
 L=np.array(L);T=np.stack(shots,2);W=np.stack(weights,2)
 # band-limited residuals about predicted illumination, solve a local tangent plane correction
 e=T-N@L.T
 e=G(e,.68)-G(e,12)
 den=np.sqrt(1+(grads(z)**2).sum(2))
 j1=(-L[:,0]+N[:,:,0,None]*(N@L.T))/den[:,:,None]
 j2=(-L[:,1]+N[:,:,1,None]*(N@L.T))/den[:,:,None]
 D=np.zeros_like(e)
 for _ in range(3):
  wt=W*np.array([1.6,.6,.75,1.6,.75,.7,.5])/(1+((e-D)/.34)**2)
  def center(a):return a-(a*wt).sum(2,keepdims=True)/(wt.sum(2,keepdims=True)+1e-6)
  a,b,t=map(center,[j1,j2,e])
  def dot(q,r):return (q*r*wt).sum(2)
  aa=dot(a,a)+.028;bb=dot(b,b)+.028;ab=dot(a,b);at=dot(a,t);bt=dot(b,t)
  det=aa*bb-ab*ab
  du=(bb*at-ab*bt)/det;dv=(aa*bt-ab*at)/det
  D=j1*du[:,:,None]+j2*dv[:,:,None]+((e-j1*du[:,:,None]-j2*dv[:,:,None])*wt).sum(2,keepdims=True)/(wt.sum(2,keepdims=True)+1e-6)
 # Multi-light, near-reference pair. No luminance to depth conversion.
 # Occlusion of iris, painted pupils and glints strongly bias the normal estimate.
 aperture=np.zeros_like(z)
 for contour in [[[134,198],[143,190],[155,185],[166,185],[180,190],[186,197],[167,201],[150,202]],[[231,198],[242,190],[257,188],[269,191],[279,198],[280,205],[264,206],[243,203]]]:
  cv.fillPoly(aperture,[np.int32(contour)],1)
 atten=1-.92*G(aperture,1.35)
 delta=np.dstack((du,dv))*(valid*atten)[:,:,None]
 return integrate(grads(z)+G(delta,.9),z,10).astype('f')

prior=z.copy()
z=photometric(z)
# preserve observed colour as a separate layer and compensate broad lighting only where views agree
src=im[0].astype('f')
g=np.log(gray[0]+5)
est=[]
for i in [0,1,2,3,4,6]:
 w=sample(gray[i],project(i,z))
 diff=np.log(w+5)-g;ok=valid&(w>20)&(w<245)
 a=G(ok.astype('f'),14)
 d=G(diff*ok,14)/(a+.0001)
 est.append(np.where(a>.15,d-np.median(d[a>.45]),np.nan))
est[0]=np.zeros_like(g)
corr=np.clip(np.nanmedian(np.stack(est),axis=0),-.26,.26)
corr=np.nan_to_num(corr)
# Estimate low-frequency diffuse lighting of IMG_4683 using calibration on cheek and forehead pixels.
N=normals(prior)
select=valid&(y>105)&(y<280)&(gray[0]>92)&(gray[0]<230)
L=np.linalg.lstsq(np.c_[N[select],np.ones(select.sum())],g[select],rcond=None)[0]
illum=G((N@L[:3]).astype('f'),5)
correction=np.clip(.52*corr+.48*np.clip(np.median(illum[select])-illum,-.32,.32),-.24,.24)
rgb=src*np.exp(correction[:,:,None])
print('cambio de brillo',np.percentile(correction[valid],[5,50,95]))
cv.imwrite('color.png',np.clip(rgb,0,255).astype('uint8'))
np.savez_compressed('campo.npz',z=z,z0=prior,valid=valid,soporte=support)
n='E'
grid=np.full(x.shape,-1,int);sel=valid&(x%1==0)&(y%1==0)
grid[sel]=np.arange(sel.sum())
a,b,e,f=grid[:-1,:-1],grid[:-1,1:],grid[1:,:-1],grid[1:,1:]
faces=np.array([np.stack(q,-1) for q in [(a,e,b),(b,e,f)]]).reshape(-1,3)
faces=faces[(faces>=0).all(1)]
keep,inv=np.unique(faces.ravel(),return_inverse=True)
V=np.stack([x,y,z],-1)[sel][keep]
# unidad de estudio, 400 píxeles por unidad, Blender Z arriba
XYZ=(V-[200,240,0])*[1,-1,1]
XYZ=XYZ[:,[0,2,1]]*[1,-1,1]/400
tex=np.c_[(V[:,0]+.5)/400,1-(V[:,1]+.5)/480]
data=dict(v=XYZ.round(6).tolist(),f=inv.reshape(-1,3).tolist(),uv=tex.round(7).tolist(),cam=[dict(id=int(i),R=r.tolist(),t=(q[4:]+r[:,:2]@([200,240]-c[0,4:])).tolist()) for i,r,q in zip(ids,R,c)])
data['controls']=[[str(tag),float((u-200)/400),float(-z0/400),float((240-v)/400)] for tag,(u,v),z0 in zip(labels,uv,P[:,2])]
json.dump(data,open(n+'.json','w'),separators=(',',':'))
axis=np.array([P[:,0],P[:,1],z[uv[:,1].astype(int),uv[:,0].astype(int)]]).T
errors=np.linalg.norm((np.c_[uv-c[0,4:],axis[:,2]]@R.transpose(0,2,1)+c[:,None,4:])-X,axis=2)
print(n,'controls',len(P),'vertices',len(V),'faces',len(faces),'optical support',support.sum(),valid.sum(),'depth',V[:,2].min(),V[:,2].max(),'median/p90',np.nanpercentile(errors,[50,90]))
print('per view',np.nanmedian(errors,axis=1))
np.savetxt(n+'-error.csv',errors,delimiter=',',fmt='%.2f',header=','.join(str(q) for q in ids))
