import numpy as np
from geo import *
from place import put
from tex_unproj import unproj
d=np.load('fit4.npz');T=tri(d['F'])
q=[(200,960),(165,830),(150,700),(130,560),(130,450),(168,392),(212,292),(290,205),(400,145),(535,121),(640,136),(698,170),(757,233),(796,312),(797,400),(787,480)]
w=unproj('A',q,d['V'],T);b=put(w);np.save('borde_toca.npy',b);print(b.round(3).tolist())
q2=[(400,185),(520,215),(600,290),(660,400),(740,500),(800,600),(806,720)];b2=put(unproj('R',q2,d['V'],T));np.save('borde_R.npy',b2);print('R',b2.round(3).tolist())
t=np.load('toca.npz');V=t['V'];l=t['l'];G=V[l==0].reshape(22,61,3);print('banda inf',G[0,::10].round(3).tolist(),'sup',G[-1,::10].round(3).tolist())
for c in(1,3):
    q=V[l==c]
    for a,b_ in((80,34),(34,80)):
        g=q.reshape(a,b_,3);print(c,(a,b_),np.linalg.norm(np.diff(g,axis=0),axis=2).mean().round(4),np.linalg.norm(np.diff(g,axis=1),axis=2).mean().round(4))
P=put(d['V']);print('cabeza z max',P[:,2].max(),'ojos',put(np.load('fit4.npz')['V'][d['el']]).mean(0).round(3),put(np.load('fit4.npz')['V'][d['er']]).mean(0).round(3))
