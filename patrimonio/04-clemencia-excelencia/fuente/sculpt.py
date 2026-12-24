# retoques de escultura justificados por el sombreado de las fotos (labios, surco, mentón) y ajuste de párpados al globo
from views import *
z=dict(np.load('photo.npz'));X=z['X'].astype(float);N=normals(X,T);ey=np.load('eyes.npz')
adj=sp.coo_matrix((np.ones(4*len(Q)),(Q.ravel(),np.roll(Q,1,1).ravel())),(len(X),len(X))).tocsr();adj=((adj+adj.T)>0).astype(float);Gd=sp.diags(1/np.asarray(adj.sum(1)).ravel())@adj
def dense(f,m=200): P=X[f];s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];t=np.linspace(0,s[-1],m);return np.c_[[np.interp(t,s,P[:,k]) for k in range(3)]].T
Uo,Ui,Li,Lo=[dense(CH[k]) for k in('lUo','lUi','lLi','lLo')];lip=np.load('lipmask.npy')
def band(A,B): # coordenada s entre dos curvas y t a lo largo
    da,ia=cKDTree(A).query(X);db,ib=cKDTree(B).query(X);s=da/(da+db+1e-9);return s,ia/199,da,db
D=np.zeros(len(X));sm=lambda a,lo,hi:np.clip((a-lo)/(hi-lo),0,1)
inn=lip>.4;front=N[:,1]<.35
c=Lo[100];g=np.exp(-((X[:,0]-c[0])/15)**2-((X[:,2]-(np.interp(X[:,0],Lo[:,0],Lo[:,2])-5.))/4.2)**2)*(N[:,1]<0)*(~inn);D-=1.5*g
ch=np.array([float(FT_['XP']),0,-69.]);D+=1.5*np.exp(-((X[:,0]-ch[0])/13)**2-((X[:,2]-ch[2])/9)**2)*(N[:,1]<0)*(X[:,1]<30)
for _ in range(4): D=.5*D+.5*(Gd@D)
X=X+N*D[:,None]
# interior del párpado: no participa en el empuje
import collections
nb_=[[] for _ in range(len(X))]
for q_ in Q:
    for i_ in range(4): nb_[q_[i_]].append(q_[(i_+1)%4]);nb_[q_[(i_+1)%4]].append(q_[i_])
e_=np.sort(np.concatenate([Q[:,[i,(i+1)%4]] for i in range(4)]),1);u_,k_=np.unique(e_,axis=0,return_counts=True);bd=set(u_[k_==1].ravel().tolist());rg=set(fine(R1).tolist())|set(fine(m_(R1)).tolist());inn2=set()
for h_ in('i','I'):
    c_=X[np.r_[H[h_][0],H[h_][1]]].mean(0);sd=[b for b in bd if np.linalg.norm(X[b]-c_)<30 and b not in rg];dq=collections.deque(sd);inn2|=set(sd)
    while dq:
        x_=dq.popleft()
        for y_ in nb_[x_]:
            if y_ not in inn2 and y_ not in rg: inn2.add(y_);dq.append(y_)
print('interior párpados',len(inn2));IN=np.zeros(len(X),bool);IN[list(inn2)]=True
# párpados: siempre por delante del cristal
for c,r,(a,b) in zip(ey['c'],ey['r'],(H['i'],H['I'])):
    v=X-c;d_=np.linalg.norm(v,axis=1);rim=X[np.r_[a,b]];k,_=cKDTree(rim).query(X);need=np.maximum(r+.85-d_,0)*(k<16)*(v[:,1]<0)*(~IN);print('empuje párpado',need.max().round(2),(need>0).sum())
    for _ in range(6): need=np.maximum(need,.9*(Gd@need))*(k<16)*(~IN)
    X=X+v/d_[:,None]*need[:,None]
exec(open('labios.py').read())
np.savez('final.npz',**{**z,'X':X,'IN':IN})
