import numpy as np
from scipy.spatial.transform import Rotation as Ro
from scipy.optimize import minimize
d=np.load('ba.npz');C,X,V,N=d['C'],d['X'],list(d['V']),list(d['N']);I={k:i for i,k in enumerate(N)}
# plano de simetría: dirección media de los pares
pr=[('bil','bir'),('bol','bor'),('eol','eor'),('eil','eir'),('irl','irr'),('all','alr'),('ml','mr'),('cpl','cpr'),('nol','nor')]
D=np.array([X[I[b]]-X[I[a]] for a,b in pr]);x=D.sum(0);x/=np.linalg.norm(x);print('eje lateral',x.round(3),'desv',[round(float(np.degrees(np.arccos(q@x/np.linalg.norm(q)))),1) for q in D])
def f(p):
    u=np.array([np.sin(p[0]),np.cos(p[0])*np.cos(p[1]),np.cos(p[0])*np.sin(p[1])]);return sum(np.log(1+((Ro.from_rotvec(c[:3]).as_matrix()@u)[0]/.08)**2) for c,v in zip(C,V) if v not in 'EGH')
s=min((minimize(f,[a,b],method='Nelder-Mead') for a in np.linspace(-.4,.4,5) for b in np.linspace(-.6,.6,7)),key=lambda q:q.fun);p=s.x
u=np.array([np.sin(p[0]),np.cos(p[0])*np.cos(p[1]),np.cos(p[0])*np.sin(p[1])]);print('vertical',u.round(3),s.fun)
for c,v in zip(C,V):
    q=Ro.from_rotvec(c[:3]).as_matrix()@u;print(v,'alabeo %.1f elevación cámara %.1f'%(np.degrees(np.arctan2(q[0],q[1])),-np.degrees(np.arcsin(q[2]))))
