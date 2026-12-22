from color import *; from marcas import *; import time; T0=time.time()
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def difunde(L,x,it):
    for _ in range(it): x=L@x
    return x
d=np.load('mvs/h1.npz');V0,F0=d['V'],d['F'];q=np.load('mvs/col2.npz');Vl0,Vs0=q['Vl'],q['Vs'];L0=lap(F0,len(V0))
# 1. malla de volumen: Poisson 8 sobre la medición suavizada
S=slice(None,None,2); M,_=poisson(Vs0[S],normv(Vl0,F0)[S],8); A,B=np.asarray(M.vertices).copy(),np.asarray(M.triangles).copy(); La=lap(B,len(A)); u=np.ones(len(A)); Am=taubin(A,La,u,10); As=A.copy()
for _ in range(14): As=As+.5*(La@As-As)
As=taubin(As,La,u,70); print('volumen',A.shape,round(time.time()-T0))
# clase piel/pelo por color sobre esta malla
N=normv(As,B); tr=cKDTree(Vl0); j=tr.query(Am,k=8)[1]; y=q['alb'].mean(1)[j]; w=(q['den'][j]>.05); yy=(y*w).sum(1)/np.maximum(w.sum(1),1); has=w.sum(1)>2; g=difunde(La,np.where(has,yy,0),3)/np.maximum(difunde(La,has.astype(float),3),1e-3); ok=difunde(La,has.astype(float),3)>.3
th=np.median(yy[(Am[:,1]>-.4)&(np.abs(Am[:,0])<.8)&(Am[:,2]>-.5)&(Am[:,2]<.9)&has]); jm=cKDTree(Am).query(Am*[-1,1,1]+[.05,0,0])[1]; izq=(Am[:,0]>.85)|(~ok&(Am[:,0]>0)); g=np.where(izq&((~ok)|(g<.3*th)),np.maximum(g[jm]*ok[jm],g*ok),g*ok); piel=sm(.24,.40,g/th); piel=np.where((Am[:,1]<-1.42)|(Am[:,2]>1.55)|(Am[:,2]<-1.9),0,piel)
# islas: brillos sueltos en el pelo y motas en la piel
piel=difunde(La,piel,7); piel=sm(.35,.65,piel); piel=difunde(La,piel,2)
s=escena(As,B); P3=lambda pts,v='P1130680':toca(s,v,pts); C={'oR':P3(OJO_R['P1130680']),'oL':P3(OJO_L['P1130680']),'boca':P3(BOCA680),'nR':P3(NARIZ_R),'nL':P3(NARIZ_L)}
def dc(X,c):
    c=np.vstack([c,c[:1]]);c=np.vstack([c[i]+(c[i+1]-c[i])*t for i in range(len(c)-1) for t in np.linspace(0,1,8,endpoint=False)]);return np.minimum(cKDTree(c).query(X,distance_upper_bound=.6)[0],1)
r=np.zeros(len(A)); 
for a,b in C.items(): r=np.maximum(r,1-sm(.04,.15,dc(Am,b)))
ore=sm(0,.12,-(Am[:,1]+.78))*(np.abs(Am[:,0])>1.0)*(Am[:,2]>-1.0)*(Am[:,2]<.45); r=np.maximum(r,ore); r=difunde(La,r,3)
A3=A.copy()
for _ in range(55): A3=A3+.5*(La@A3-A3)
A3=taubin(A3,La,u,40); lisa=np.maximum(np.maximum(sm(.38,.62,Am[:,2]),sm(-1.33,-1.45,Am[:,2])),sm(.42,.62,np.abs(Am[:,0]))*sm(-.22,-.36,Am[:,2])); lisa=difunde(La,lisa,6)[:,None]; As=As*(1-lisa)+A3*lisa
A1=taubin(A,La,u,28); W=(piel*(1-r))[:,None]; W1=(piel*r)[:,None]; Ah=A.copy()
for _ in range(9): Ah=Ah+.5*(La@Ah-Ah)
Ah=taubin(Ah,La,u,10); X=As*W+A1*W1+Ah*(1-W-W1)
# 2. malla fina limpia
import open3d as o3d
M=o3d.geometry.TriangleMesh(o3d.utility.Vector3dVector(X),o3d.utility.Vector3iVector(B)); cc,nn,_=M.cluster_connected_triangles(); M.remove_triangles_by_mask(np.asarray(cc)!=np.argmax(np.asarray(nn))); M.remove_unreferenced_vertices(); M=M.subdivide_loop(1); V=np.asarray(M.vertices).copy();F=np.asarray(M.triangles).copy(); print('fina',V.shape,round(time.time()-T0)); L=lap(F,len(V)); V=taubin(V,L,np.ones(len(V)),4)
jj=cKDTree(X).query(V)[1]; pl=difunde(L,piel[jj],3); rr=difunde(L,r[jj],3); izq_=izq[jj]
np.savez('mvs/h3.npz',V=V,F=F,piel=pl,rasgo=rr,**{'c_'+a:b for a,b in C.items()}); ver(V,F,'/home/claude/ref/k.jpg',W=640,H=820,sc=175,cz=-.35,C=np.stack([90+150*pl,120+90*rr,200-60*pl],-1),az=((0,0),(45,0),(-45,0),(90,0),(-90,0),(0,-30))); print(round(time.time()-T0))
