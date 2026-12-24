from geo import *
from scipy.optimize import brentq
def ray(v,p):
    R,s,tx,ty,k=CAM[v];a=(p[0]-tx)/s;b=(ty-p[1])/s;Ri=np.linalg.inv(R)
    return lambda z:np.array([a*(1-z*k),b*(1-z*k),z])@Ri.T
def pdist(q,poly):
    a,b=poly[:-1],poly[1:];ab=b-a;t=np.clip(((q-a)*ab).sum(1)/(ab**2).sum(1),0,1);d=np.linalg.norm(a+t[:,None]*ab-q,axis=1);return d.min()
G=np.array([(62,560),(68,680),(80,760),(90,830),(110,905),(145,985),(205,1042),(300,1085),(405,1097)],float)
A=np.array(JW['A'],float);E=np.array(JW['E'],float);out=[]
for p in resampD if False else np.array([(130,950),(165,992),(200,1030),(250,1073),(300,1110),(355,1137),(410,1155)],float):
    r=ray('D',p);zs=np.linspace(-1.2,.8,400);d=[pdist(proj('G',r(z)[None])[0][0],G)+.5*min(pdist(proj('A',r(z)[None])[0][0],A),40) for z in zs];z=zs[int(np.argmin(d))];W=r(z);out.append(W);print(p,W.round(1),'dG %.0f'%min(d),'A',proj('A',W[None])[0][0].round(),'E',proj('E',W[None])[0][0].round(),'G',proj('G',W[None])[0][0].round())
np.save('jaw.npy',np.array(out))
