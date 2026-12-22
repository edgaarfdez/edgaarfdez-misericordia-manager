import sys;from geo import *
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
fig,ax=plt.subplots(1,3,figsize=(17,7))
def slc(V,T,n,c):
    s=V@n-c;S=[]
    for a,b in((0,1),(1,2),(2,0)):
        i,j=T[:,a],T[:,b];m=(s[i]*s[j]<0);t=s[i]/(s[i]-s[j]+1e-12);p=V[i]+(V[j]-V[i])*t[:,None];S.append((m,p))
    m0=S[0][0]&S[1][0];m1=S[1][0]&S[2][0];m2=S[2][0]&S[0][0];return np.concatenate([np.stack([S[0][1][m0],S[1][1][m0]],1),np.stack([S[1][1][m1],S[2][1][m1]],1),np.stack([S[2][1][m2],S[0][1][m2]],1)])
from matplotlib.collections import LineCollection as LC
for f,c in zip(sys.argv[1:],('k','r','b')):
    d=np.load(f);V,T=d['V'],tri(d['F'])
    q=slc(V,T,np.array([1.,0,0]),0.);ax[0].add_collection(LC(q[:,:,[1,2]],colors=c,lw=.9))
    q=slc(V,T,np.array([1.,0,0]),-14.);ax[0].add_collection(LC(q[:,:,[1,2]],colors=c,lw=.5,alpha=.6))
    for k,z in enumerate((-20,-33,-46,-56,-66)):
        q=slc(V,T,np.array([0,0,1.]),z);q=q[(q[:,:,1]<60).all(1)];ax[1].add_collection(LC(q[:,:,[0,1]]+[0,k*22],colors=c,lw=.9))
    for k,z in enumerate((45,35,25,12,0)):
        q=slc(V,T,np.array([0,0,1.]),z);q=q[(q[:,:,1]<60).all(1)];ax[2].add_collection(LC(q[:,:,[0,1]]+[0,k*22],colors=c,lw=.9))
ax[0].set_xlim(-30,40);ax[0].set_ylim(-95,70);ax[1].set_xlim(-65,65);ax[1].set_ylim(120,-25);ax[2].set_xlim(-65,65);ax[2].set_ylim(120,-30)
for a in ax: a.set_aspect('equal');a.grid(alpha=.3)
plt.tight_layout();plt.savefig('sec.png',dpi=75)
