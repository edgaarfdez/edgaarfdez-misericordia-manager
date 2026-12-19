"""python3 audit/juntas30.py Viveiro-0.30.0.glb. Numpy. Cotas del GLB sobre la junta real."""
import numpy as np,json,struct,sys
buf=open(sys.argv[1],'rb').read()
magic,v,total,n,t=struct.unpack_from('<5I',buf,0)
assert magic==0x46546c67 and total==len(buf) and v==2
g=json.loads(buf[20:20+n])
def arr(i):
 a=g['accessors'][i];b=g['bufferViews'][a['bufferView']]
 return np.frombuffer(buf,dtype={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[a['componentType']],count=a['count']*(1 if a['type']=='SCALAR' else 3),offset=n+28+b.get('byteOffset',0)+a.get('byteOffset',0))
tri=[]
for mesh in g['meshes']:
 for p in mesh['primitives']:
  m=arr(p['attributes']['POSITION']).reshape(-1,3)
  assert np.isfinite(m).all()
  if 'indices' in p:m=m[arr(p['indices'])]
  tri.append(m.reshape(-1,3,3))
m=np.concatenate(tri)
print(len(m),'triángulos')
for cx,cz,slope in [(-58.94,309.89,-1.34/10.95),(-65.95,490.38,-1.19/19.05)]:
 t=m[(abs(m[:,:,0]-cx).min(1)<10)&(abs(m[:,:,2]-cz).min(1)<10)].astype(float)
 a,b,c=t.transpose(1,0,2);b=b-a;c=c-a;D=b[:,0]*c[:,2]-b[:,2]*c[:,0];D[abs(D)<1e-10]=np.nan
 saltos=[]
 for d in np.arange(-5.4,5.401,.1):
  if 3.9<abs(d)<4.5:continue
  vals=[]
  for j in [-.02,.02]:
   x=cx+d+j*slope-a[:,0];z=cz-d*slope+j-a[:,2]
   u=(x*c[:,2]-z*c[:,0])/D;v=(z*b[:,0]-x*b[:,2])/D
   h=(a[:,1]+b[:,1]*u+c[:,1]*v)[(u>=0)&(v>=0)&(u+v<=1)]
   vals.append(float(max(h,default=-99)))
  saltos.append(abs(vals[0]-vals[1]) if min(vals)>-90 else np.inf)
 print(cz,len(saltos),'pares, huecos',sum(np.isinf(saltos)),'diferencia máxima',max(saltos))
 if '--referencia' not in sys.argv:assert max(saltos)<.025
