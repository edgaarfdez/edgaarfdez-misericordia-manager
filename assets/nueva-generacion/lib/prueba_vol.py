from malla import *
def vol(m): V,T=m; a,b,c=[np.asarray(V)[T[:,i]] for i in range(3)]; return (np.einsum('ij,ij->i',a,np.cross(b,c))).sum()/6
for n,m in dict(caja=caja(1,2,3),cajar=caja(1,2,3,.2,2),cil=cil(.5,1),cilx=cil(.5,1,eje='x'),cilz=cil(.5,1,eje='z'),toro=toro(1,.2),tubo=tubo([(0,0,0),(0,1,0),(1,2,0)],.1),ez=extr([(0,0),(1,0),(1,1),(0,1)],.5),ey=extr([(0,0),(1,0),(1,1),(0,1)],.5,'y'),ex=extr([(0,0),(1,0),(1,1),(0,1)],.5,'x')).items(): print(n,round(vol(m),3))
from vehiculo import rueda
for k,m in rueda(.317,.205,.21,'5dobles',0).items(): print(k,len(m[1]),round(vol(m),4))
